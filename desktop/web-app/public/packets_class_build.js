// Build once for each distinct combination, using the same makers as individual packets.
(function (w) {
  'use strict';
  const kit = w.AlloPacketClass, loader = w.AlloWordSoundsTakeHome;
  const ws = w.AlloPacketBuilder, levels = w.AlloPacketClassLevels;
  let soundFiles, core;
  const audio = w.AlloPacketAudioKit;
  // Opening a class, reviewing returns and making math or passage lessons need
  // none of the large English dictionaries. Load each once on first use.
  const scripts = new Map();
  function dictionaryFile(src, name) {
    if (w.AlloModules?.[name]) return Promise.resolve();
    if (scripts.has(name)) return scripts.get(name);
    const ready = new Promise((resolve, reject) => {
      const tag = w.document.createElement('script');
      tag.src = src;
      tag.async = false;
      tag.onerror = () => {
        scripts.delete(name);
        tag.remove();
        reject(Error('The English word list could not open. Check your connection and try Review lessons again.'));
      };
      tag.onload = () => w.AlloModules?.[name] ? resolve() : tag.onerror();
      w.document.head.appendChild(tag);
    });
    scripts.set(name, ready);
    return ready;
  }
  async function soundTools() {
    if (core) return;
    if (w.document) await Promise.all([
      dictionaryFile('word_sounds_phonemes_en.js', 'WordSoundsPhonemes'),
      dictionaryFile('word_sounds_pronunciations.js', 'WordSoundsPronunciations'),
      dictionaryFile('word_sounds_wordlist_en.js', 'WordSoundsWordlist')
    ]);
    core = w.createWordSoundsCore({phonemes:w.AlloModules.WordSoundsPhonemes,
      pronunciations:w.AlloModules.WordSoundsPronunciations});
  }
  const data = async path => {
    const reply = await fetch(path, { credentials: 'omit', referrerPolicy: 'no-referrer' });
    if (!reply.ok) throw Error('A recording bank could not be opened. Check the connection and try again.');
    return reply.json();
  };
  async function banksFor(words) {
    if (!soundFiles) {
      soundFiles = Promise.all([data('audio_bank/phonemes.json'), data('audio_bank/isolation.json'),
        data('audio_bank/instructions.json'), data('word_audio_kokoro_bank.json'), data('audio_bank_kokoro.json'),
        audio.getMp3()]).catch(e => { soundFiles = null; throw e; });
    }
    const [phonemes, isolation, instructions, recorded, gapFill] = await soundFiles;
    const kokoroWords = recorded.words || recorded;
    const missing = words.filter(word => !Object.prototype.hasOwnProperty.call(kokoroWords, word));
    const clips = missing.length ? await w.AlloVocabMedia.clips(missing, loader).catch(() => ({})) : {};
    return { phonemes, isolation, instructions, gapFill, kokoroWords: Object.assign({}, clips, kokoroWords) };
  }
  async function toWav(uri) {
    const item = { audio: { clip: uri } };
    function DecodeContext() { return new (w.OfflineAudioContext || w.webkitOfflineAudioContext)(1, 1, 22050); }
    const report = await loader.portableAudio(item, { AudioContext: DecodeContext });
    if (report.converted !== 1) throw Error('This device could not convert a recording. Try another browser.');
    return item.audio.clip;
  }
  const toMp3 = uri => audio.wavUriToMp3Uri(uri, 48);
  function list(text) {
    const words = new Set();
    for (const match of text.matchAll(/[^\s,;]+/g)) {
      const word = match[0].toLowerCase().replace(/’/g, "'");
      words.add(word);
      const reason = word.length > 40 ? 'Use words with up to 40 letters.' :
        !/^[a-z]+(?:['-][a-z]+)*$/.test(word) ? 'Use English letters, with spaces or commas between words.' :
          words.size > 40 ? 'Use up to 40 different words at a time.' : '';
      if (reason) throw Object.assign(Error('Check “' + match[0].slice(0, 40) + '”. ' + reason),
        {start: match.index, end: match.index + match[0].length});
    }
    if (!words.size) throw Error('Add the English words to practice.');
    return [...words];
  }
  const isMathFocus = id => id === 'math_ccc' || id === 'math_rehearsal' || id === 'math_comp_practice' || id === 'missing_number';
  const activityForFocus = id => id === 'math_comp_practice' ? 'math_computation' : id;
  function parseMissingNumberItems(value) {
    const parts = [...String(value || '').matchAll(/[^,;\n]+/g)].filter(m => m[0].trim());
    if (!parts.length || parts.length > 40) throw Error('Enter 1 to 40 equations, for example __ + 8 = 14, 15 - __ = 9.');
    const sym = { '+': '+', '-': '−', '−': '−', '–': '−', '—': '−', '×': '×', 'x': '×', 'X': '×', '*': '×', '÷': '÷', '/': '÷', ':': '÷' };
    const out = [];
    for (let i = 0; i < parts.length; i++) {
      const m = parts[i];
      const raw = m[0].trim().replace(/^\d+[.)]\s+/, '');
      let display = '', answer = NaN;
      const fail = msg => { throw Object.assign(Error('Item ' + (i + 1) + ': ' + msg), { start: m.index, end: m.index + m[0].length }); };
      let eq;
      if ((eq = /^(?:_{1,4}|\?)\s*([+\-\u2212\u2013\u2014\u00D7xX*\u00F7/:])\s*(-?\d{1,6})\s*=\s*(-?\d{1,6})$/.exec(raw))) {
        const op = sym[eq[1]], b = Number(eq[2]), c = Number(eq[3]);
        if (op === '+') answer = c - b;
        else if (op === '−') answer = c + b;
        else if (op === '×') { if (b === 0 || c % b !== 0) fail('use an exact whole-number product.'); answer = c / b; }
        else { if (b === 0) fail('division by 0 is not allowed.'); answer = c * b; }
        display = '__ ' + op + ' ' + b + ' = ' + c;
      } else if ((eq = /^(-?\d{1,6})\s*([+\-\u2212\u2013\u2014\u00D7xX*\u00F7/:])\s*(?:_{1,4}|\?)\s*=\s*(-?\d{1,6})$/.exec(raw))) {
        const a = Number(eq[1]), op = sym[eq[2]], c = Number(eq[3]);
        if (op === '+') answer = c - a;
        else if (op === '−') answer = a - c;
        else if (op === '×') { if (a === 0 || c % a !== 0) fail('use an exact whole-number factor.'); answer = c / a; }
        else { if (c === 0 || a % c !== 0) fail('use an exact whole-number divisor.'); answer = a / c; }
        display = a + ' ' + op + ' __ = ' + c;
      } else if ((eq = /^(-?\d{1,6})\s*([+\-\u2212\u2013\u2014\u00D7xX*\u00F7/:])\s*(-?\d{1,6})\s*=\s*(?:_{1,4}|\?)$/.exec(raw))) {
        const a = Number(eq[1]), op = sym[eq[2]], b = Number(eq[3]);
        if (op === '+') answer = a + b;
        else if (op === '−') answer = a - b;
        else if (op === '×') answer = a * b;
        else { if (b === 0 || a % b !== 0) fail('use a division with no remainder.'); answer = a / b; }
        display = a + ' ' + op + ' ' + b + ' = __';
      } else {
        fail('write a missing-number equation like __ + 8 = 14 or 15 - __ = 9.');
      }
      if (!Number.isSafeInteger(answer) || Math.abs(answer) > 99999999) fail('answer must be a whole number.');
      out.push({ display, answer, word: display });
    }
    return out;
  }
  function parseWideComputationItems(value) {
    const parts = [...String(value || '').matchAll(/[^,;\n]+/g)].filter(m => m[0].trim());
    if (!parts.length || parts.length > 40) return null;
    const opMap = { '+': 'add', '-': 'sub', '−': 'sub', '–': 'sub', '—': 'sub', '×': 'mul', 'x': 'mul', 'X': 'mul', '*': 'mul', '÷': 'div', '/': 'div', ':': 'div' };
    const out = [];
    for (let i = 0; i < parts.length; i++) {
      const raw = parts[i][0].trim().replace(/^\d+[.)]\s+/, '').replace(/\s*=\s*(?:\?|-?\d+)?\s*$/, '');
      const m = /^(-?\d{1,6})\s*([+\-\u2212\u2013\u2014\u00D7xX*\u00F7/:])\s*(-?\d{1,6})$/.exec(raw);
      if (!m) return null;
      const a = Number(m[1]), op = opMap[m[2]], b = Number(m[3]);
      if (!op || !Number.isSafeInteger(a) || !Number.isSafeInteger(b)) return null;
      if (op === 'div' && (b === 0 || a % b !== 0)) return null;
      const ans = op === 'add' ? a + b : op === 'sub' ? a - b : op === 'mul' ? a * b : a / b;
      if (!Number.isSafeInteger(ans) || Math.abs(ans) > 99999999) return null;
      out.push({ a, b, op });
    }
    return out.length ? out : null;
  }
  // Use the same parsers before the teacher waits for audio and during generation.
  function inspect(kind, value, requireFour = false) {
    if (kind === 'facts') {
      if (/(?:_{2,}|\?\s*[+\-\u2212\u00D7xX*\u00F7/=])/.test(String(value || ''))) {
        const missingItems = parseMissingNumberItems(value);
        return { count: missingItems.length, facts: missingItems, missingItems };
      }
      let facts;
      try { facts = w.AlloPacketMathPractice.parseFacts(value); }
      catch (e) {
        const wide = parseWideComputationItems(value);
        if (wide) return { count: wide.length, facts: wide, wideComputation: true };
        const n = /^Fact (\d+):/.exec(e.message);
        const part = n && [...value.matchAll(/[^,;\n]+/g)].filter(m => m[0].trim())[Number(n[1]) - 1];
        if (part) { e.start = part.index; e.end = part.index + part[0].length; }
        throw e;
      }
      if (!facts.length || facts.length > 40) throw Error('Enter 1 to 40 math facts, for example 2 + 3, 6 − 4.');
      return { count: facts.length, facts };
    }
    if (kind === 'passage') {
      const read = w.AlloPacketReadAlong;
      const count = read.sentenceCount(value);
      if (!count) throw Error('Add a passage to read.');
      if (value.length > read.MAX_CHARS || count > read.MAX_SENTENCES)
        throw Error('Use up to ' + read.MAX_SENTENCES + ' sentences and ' + read.MAX_CHARS + ' characters.');
      return { count };
    }
    const words = list(value);
    if (requireFour && words.length < 4) throw Error('Vocabulary needs four different words for the answer choices. Add ' +
      (4 - words.length) + ' more.');
    return { count: words.length, words, repeated: value.split(/[\s,;]+/).filter(Boolean).length - words.length };
  }
  // Both audio discovery and the final adapter must see the same choices. Work
  // from the maker's checked boards so a removed choice cannot reappear.
  function classRows(rows, id, level, limit) {
    if (limit == null) return rows;
    return rows.map(row => {
      const board = row.activityItems && row.activityItems[id];
      if (!board) return row;
      let changed;
      if (id === 'segmentation' && limit === 0 && Array.isArray(board.chips)) {
        changed = { chips: board.chips.filter(c => !c.isDistractor && c.type !== 'distractor') };
      } else if (Array.isArray(board.options)) {
        const answer = board.correctSound || board.correctLetter || board.answer;
        if (!answer || !board.options.includes(answer)) return row;
        const options = core.trimChoices({ options: board.options, answer, count: limit,
          difficulty: level === 'guided' ? 'easy' : level,
          closeness: id === 'isolation' ? core.soundCloseness : core.wordCloseness });
        // A short list of the first distractors tends to put the answer last.
        // Give the answer a repeatable position independent of their order.
        const hash = loader.sha256([id, row.word, level].join('|')).hex;
        const at = options.indexOf(answer), slot = parseInt(hash.slice(0, 8), 16) % options.length;
        if (at < 0) return row;
        [options[slot], options[at]] = [options[at], options[slot]];
        changed = { options };
      } else return row;
      return { ...row, activityItems: { ...row.activityItems, [id]: { ...board, ...changed } } };
    });
  }
  // Keep the bank's normal validation of a full row. For a guided question,
  // pass one alternative and the answer to the existing vocabulary player.
  function guidedVocabulary() {
    const original = loader.CHECK_ADAPTERS.vocab_meaning;
    const adapter = { ...original, prepare(raw) {
      const index = raw.choices.indexOf(raw.answer);
      if (index < 0) return original.prepare(raw);
      const pair = [index, (index + 1) % raw.choices.length];
      if (parseInt(loader.sha256(raw.word).hex.slice(0, 8), 16) % 2) pair.reverse();
      return original.prepare({ ...raw, choices: pair.map(i => raw.choices[i]),
        choiceAudio: raw.choiceAudio && pair.map(i => raw.choiceAudio[i]) });
    } };
    return { ...loader, CHECK_ADAPTERS: { ...loader.CHECK_ADAPTERS, vocab_meaning: adapter } };
  }
  // Only prefer choices the standard vocabulary builder already screened for
  // this question. Keep its own balanced alternatives for any unfilled slots.
  function preferChoices(row, extras, vocab, bank) {
    const selected = [];
    for (const word of extras) {
      const match = row.pool.find(c => vocab.keyOf(c.word) === vocab.keyOf(word));
      if (match && !selected.includes(match) && !vocab.wrongProblem(row,match,bank,selected)) selected.push(match);
      if (selected.length === row.wrong.length) break;
    }
    if (!selected.length) return;
    for (const original of row.wrong) {
      if (selected.length >= row.wrong.length) break;
      if (!selected.includes(original) && !vocab.wrongProblem(row,original,bank,selected)) selected.push(original);
    }
    if (selected.length === row.wrong.length) row.wrong = selected;
  }
  function meaningHelp(items) {
    // The word is already on screen. Lead with the builder's checked context
    // clue, not its letter count. Model the strategy with a different word.
    const targets = new Set(items.map(item => item.word.toLowerCase()));
    const models = [
      ['kite', 'For “kite,” I picture something flying on a string. I choose the meaning that fits that picture.'],
      ['bell', 'For “bell,” I imagine a ringing sound. I look for something that makes that sound.'],
      ['jump', 'For “jump,” I picture my feet leaving the ground. I look for a meaning that describes that action.']
    ];
    const model = models.find(([word]) => !targets.has(word));
    for (const item of items) {
      const clue = item.hints?.[1];
      item.hints = [clue ? clue.replace(/^[^·]+·\s*In context:\s*/, '') :
        'Picture the word. Which meaning fits the picture in your mind?'];
      item.workedExample = (model || models.find(([word]) => word !== item.word.toLowerCase()))[1];
    }
  }
  async function make(p, input, packetId, targeted = false, trial = false) {
    const id = p.focus;
    const level = levels.effective(id, p.difficulty), limit = levels.limit(id, level);
    const homeLanguages = p.language === 'en' ? [] : [p.language];
    const wantGuidedVocabPreview = !!(input && input.guidedDi === true && level === 'guided' && id === 'vocab_meaning');
    const wantGuidedSoundFade = !!(input && input.guidedDi === true && level === 'guided' && (id === 'isolation' || id === 'blending' || id === 'segmentation'));
    const wantGuidedMathRepeat = !!(input && input.guidedDi === true && ((id === 'math_rehearsal' && level === 'guided') || (id === 'math_ccc' && level !== 'all')));
    const guidedDiWarmup = wantGuidedVocabPreview ? 'preview' : (wantGuidedSoundFade ? 'fade2' : (wantGuidedMathRepeat ? 'repeat_missed' : ''));
    const options = { homeLanguages, stationBilingual: w.AlloPacketStationBilingual };
    let saved, packet, asked, sample, notes = [], meanings = [], choices = [];
    // Capture only the player data, without the roster, HTML or teacher settings.
    options.loader = Object.assign({}, loader, {
      buildHtml(lesson, opts) {
        saved = Object.assign({}, lesson, { mode: 'practice', defaultTools: kit.tools(p), homeLanguages, submit: null });
        // A fresh classroom assignment needs a separate place in the player even
        // when the teacher gives the same activity and materials again.
        if (packetId) saved.lessonId = packetId;
        const profileParts = [saved.defaultTools, homeLanguages, p.difficulty];
        if (guidedDiWarmup) profileParts.push(guidedDiWarmup);
        const profile = loader.sha256(JSON.stringify(profileParts)).hex.slice(0, 10);
        const marker = loader.sha256(id + '|' + level).hex.slice(0, 8);
        // A list of past retries is useful for item review, but is a biased
        // sample for changing difficulty. Preserve this distinction in CSV and JSON.
        // Identify a deliberate one-lesson trial without sending the student's
        // previous setting, recommendation or history with the lesson.
        const reason = targeted ? '-t1' : trial ? '-x1' : '';
        saved.revision = saved.revision.slice(0, 19 - reason.length) + '-' + profile + reason + '-p' + marker;
        // Only an individual copy gets the fixed code. The shared preview has no learner.
        return loader.buildHtml(saved, Object.assign({}, opts, { assignedPractice: true, homeLanguages, stationBilingual: options.stationBilingual }));
      }
    });
    if (id === 'math_ccc' || id === 'math_rehearsal') {
      const math = w.AlloPacketMathPractice;
      const parsed = inspect('facts', input.facts);
      if (parsed.missingItems) throw Error('Switch to "Solve missing-number & algebra equations" for equations with blanks (__), or enter standard math facts like 7 + 5.');
      const mathMode = id === 'math_rehearsal' ? 'rehearsal' : 'ccc';
      const lesson = math.lessonFromMathPractice({ loader, facts: parsed.facts.slice(0, p.count), mode: mathMode,
        recallFirst: id === 'math_ccc' && level === 'all', teachMissed: true });
      sample = lesson.blocks[0].items.map(i => i.word).join(', ');
      packet = math.buildMathPracticePacket({ ...options, lesson, repeatMissed: wantGuidedMathRepeat });
    } else if (id === 'math_comp_practice') {
      const parsed = inspect('facts', input.facts);
      if (parsed.missingItems) throw Error('Switch to "Solve missing-number & algebra equations" for equations with blanks (__), or enter computation problems like 48 + 37.');
      const compAdapter = loader.CHECK_ADAPTERS && loader.CHECK_ADAPTERS.math_computation;
      if (!compAdapter || typeof compAdapter.prepare !== 'function') throw Error('Math computation practice is unavailable on this page.');
      const preparedItems = parsed.facts.slice(0, p.count).map((f, idx) => {
        const prep = compAdapter.prepare(f);
        if (!prep || !prep.item) throw Error('Check math item ' + (idx + 1) + ': ' + ((prep && prep.missing && prep.missing.join(', ')) || 'invalid problem'));
        return Object.assign({ id: 'math_computation-' + idx, target: prep.item.answer }, prep.item);
      });
      const revSeed = loader.sha256('math_comp_practice|' + preparedItems.map(i => i.word).join('|')).hex.slice(0, 10);
      const lesson = {
        schemaVersion: 'alloflow-take-home-lesson/v2',
        lessonId: packetId || ('math-comp-' + revSeed),
        revision: 'r' + revSeed,
        title: kit.focus[id] || 'Math Computation Practice',
        mode: 'practice',
        activityTitles: { math_computation: 'Math Computation' },
        blocks: [{ id: 'b1', activity: 'math_computation', title: 'Math Computation', items: preparedItems }],
        audio: {}
      };
      sample = preparedItems.map(i => i.word).join(', ');
      packet = { html: options.loader.buildHtml(lesson, { assignedPractice: true, homeLanguages, stationBilingual: options.stationBilingual }) };
    } else if (id === 'missing_number') {
      const parsed = inspect('facts', input.facts);
      const mnAdapter = loader.CHECK_ADAPTERS && loader.CHECK_ADAPTERS.missing_number;
      if (!mnAdapter || typeof mnAdapter.prepare !== 'function') throw Error('Missing-number practice is unavailable on this page.');
      const rawPairs = parsed.missingItems
        ? parsed.missingItems.slice(0, p.count)
        : parsed.facts.slice(0, p.count).map((f, idx) => {
            const sym = f.op === 'add' ? '+' : f.op === 'sub' ? '−' : f.op === 'mul' ? '×' : '÷';
            const res = f.op === 'add' ? (f.a + f.b) : f.op === 'sub' ? (f.a - f.b) : f.op === 'mul' ? (f.a * f.b) : (f.a / f.b);
            const hideFirst = level !== 'guided' && (idx % 2 === 0 || (f.op === 'mul' && f.a === 0) || (f.op === 'div' && res === 0));
            return hideFirst
              ? { display: '__ ' + sym + ' ' + f.b + ' = ' + res, answer: f.a }
              : { display: f.a + ' ' + sym + ' __ = ' + res, answer: f.b };
          });
      const preparedItems = rawPairs.map((item, idx) => {
        const prep = mnAdapter.prepare(item);
        if (!prep || !prep.item) throw Error('Check equation ' + (idx + 1) + ': ' + ((prep && prep.missing && prep.missing.join(', ')) || 'invalid equation'));
        return Object.assign({ id: 'missing_number-' + idx, target: prep.item.answer }, prep.item);
      });
      const revSeed = loader.sha256('missing_number|' + preparedItems.map(i => i.word).join('|')).hex.slice(0, 10);
      const lesson = {
        schemaVersion: 'alloflow-take-home-lesson/v2',
        lessonId: packetId || ('math-missing-' + revSeed),
        revision: 'r' + revSeed,
        title: kit.focus[id] || 'Missing-Number Practice',
        mode: 'practice',
        activityTitles: { missing_number: 'Missing Number' },
        blocks: [{ id: 'b1', activity: 'missing_number', title: 'Missing Number', items: preparedItems }],
        audio: {}
      };
      sample = preparedItems.map(i => i.word).join(', ');
      packet = { html: options.loader.buildHtml(lesson, { assignedPractice: true, homeLanguages, stationBilingual: options.stationBilingual }) };
    } else if (id === 'read_along') {
      inspect('passage', input.passage);
      const read = w.AlloPacketReadAlong;
      const audio = input.recording && w.AlloPacketClassRecordings.match(input.recording, input.passage, input.lang);
      let previewWords = [];
      if (input.lang === 'en' && input.words && String(input.words).trim() && w.AlloPacketVocab && w.AlloVocabBank) {
        try {
          const parsedWords = inspect('words', input.words).words.slice(0, 12);
          if (parsedWords.length) {
            await w.AlloVocabBank.load();
            await w.AlloVocabBank.ensureForWords(parsedWords).catch(() => {});
            const passageLower = String(input.passage || '').toLowerCase();
            const matchedFirst = parsedWords.filter(wd => passageLower.includes(wd)).concat(parsedWords.filter(wd => !passageLower.includes(wd)));
            const rows = w.AlloPacketVocab.draftRows({ words: matchedFirst.slice(0, 8), bank: w.AlloVocabBank }) || [];
            previewWords = rows.filter(r => r && r.word && r.def).slice(0, 5).map(r => ({ w: r.word, d: r.def }));
          }
        } catch (_) { previewWords = []; }
      }
      const made = read.lessonFromReadAlong({
        loader, text: input.passage, lang: input.lang, deviceVoice: true,
        fluencyPath: true,
        ...(previewWords.length ? { previewWords } : {}),
        ...audio?.options
      });
      sample = made.sentences + (made.sentences === 1 ? ' sentence' : ' sentences') + ' · full passage' +
        (previewWords.length ? ' · ' + previewWords.length + ' preview ' + (previewWords.length === 1 ? 'word' : 'words') : '');
      packet = read.buildReadAlongPacket({ ...options, made });
      if (made.recorded) {
        saved.classReading = { voice: made.computerRecorded ? made.voice : '', teacherClips: made.teacherClips };
        sample += ' · ' + audio.label + ' · ' + made.recorded + ' of ' + made.sentences + ' recorded';
      }
      if (input.recording && made.missing) {
        notes.push(made.recorded ? 'Changed or unrecorded sentences need a matching device voice.' :
          'No recording matches this passage and language. Reading aloud needs a matching device voice.');
      }
    } else {
      const {words} = inspect('words', input.words);
      asked = words.slice(0, p.count);
      if (id === 'vocab_meaning') {
        const v = w.AlloPacketVocab, bank = w.AlloVocabBank;
        await bank.load();
        await bank.ensureForWords(words).catch(() => {});
        // Start with the teacher's targets. The vocabulary bank can supply
        // alternatives for a single known word, even on a one-item retry.
        const n = input.choiceCount ?? 0;
        if (!Number.isInteger(n) || n < 0 || (n && p.count + n > words.length))
          throw Error('Check the practice words and extra answer choices.');
        const extras = n ? words.slice(-n) : [];
        const rows = v.draftRows({ words, bank }).slice(0, p.count);
        rows.forEach(row => {
          if (extras.length) preferChoices(row,extras,v,bank);
          if (limit < 4 && row.wrong.length >= 2) {
            row.wrong = row.wrong.slice(0, 2);
            row.customWrong = true;
          }
        });
        const ready = rows.filter(row => !v.rowStop(row, 'meaning'));
        if (!ready.length) throw Error(rows.some(row=>row.def) ?
          'These words need more possible answers. Add familiar words with different meanings or change the practice words.' :
          'No matching meanings. Check the spelling or choose other words to practice.');
        meanings = ready.map(row => row.word + ' — ' + row.def);
        const lesson = v.lessonFromVocab({ loader: limit === 2 ? guidedVocabulary() : loader,
          rows: ready, types: ['meaning'], readAloud: true });
        meaningHelp(lesson.blocks[0].items);
        packet = v.buildVocabPacket(wantGuidedVocabPreview
          ? { ...options, lesson, rows: ready, bank, previewWords: true }
          : { ...options, lesson, rows: ready, bank });
        // The guided adapter keeps only one alternative. Preview what made
        // it into the student lesson, in the order the builder supplied it.
        choices = lesson.blocks[0].items.map(item => {
          const row = ready.find(r => v.keyOf(r.word) === v.keyOf(item.word));
          const alternatives = item.choices.filter(c => c.text !== row.def).map(c => {
            const source = row.wrong.find(other => other.def === c.text);
            return source ? source.word + ' — ' + c.text : c.text;
          });
          return {word:row.word, answer:row.def, alternatives, hint:item.hints[0], example:item.workedExample};
        });
      } else {
        await soundTools();
        const modules = w.AlloModules, dictionary = modules.WordSoundsPhonemes;
        const soundFocusSet = new Set(['isolation', 'blending', 'segmentation', 'rhyming', 'syllable_counting', 'missing_letter', 'mapping', 'spelling_bee']);
        const extraList = Array.isArray(input.extraActivities)
          ? [...new Set(input.extraActivities.filter(a => a !== id && soundFocusSet.has(a)))] : [];
        const activityList = [id].concat(extraList);
        options.loader.lessonFromPack = (rows, opts) => {
          const shaped = activityList.reduce((acc, actId) => {
            const actLevel = levels.effective(actId, p.difficulty);
            return classRows(acc, actId, actLevel, levels.limit(actId, actLevel));
          }, rows);
          return loader.lessonFromPack(shaped, opts);
        };
        // The maker uses the easy or medium preset to set sound positions.
        // Stretch retains the medium positions with room for one more choice.
        const choices = level === 'guided' ? 'easy' : level === 'stretch' ? 'medium' : level || 'medium';
        const soundCore = activityList.includes('isolation') && levels.effective('isolation', p.difficulty) === 'stretch'
          ? Object.create(core, { choiceLimit: { value: (_, n) => Math.min(n, levels.limit('isolation', 'stretch')) } }) : core;
        const segLimit = activityList.includes('segmentation')
          ? levels.limit('segmentation', levels.effective('segmentation', p.difficulty)) : undefined;
        packet = await ws.buildPacket({ core: soundCore, dictionary, wordlist: modules.WordSoundsWordlist, loader: options.loader,
          words: asked, activities: activityList, title: activityList.map(a => kit.focus[a] || a).join(' + '), seed: 73, choices,
          segExtraChips: segLimit,
          helpPlan: wantGuidedSoundFade ? { mode: 'practice', fadeAfter: 2 } : undefined,
          banks: await banksFor(asked), toWav, toMp3, clipsAtOnce: 3 });
      }
    }
    const expectedBlocks = (Array.isArray(input.extraActivities) && input.extraActivities.length && id !== 'vocab_meaning' && id !== 'read_along' && !isMathFocus(id))
      ? 1 + [...new Set(input.extraActivities.filter(a => a !== id))].length : 1;
    const expectedAct = activityForFocus(id);
    if (!packet.html || !saved || saved.blocks.length < 1 || saved.blocks.length > expectedBlocks || saved.blocks[0].activity !== expectedAct || !saved.blocks.every(b => b.items && b.items.length))
      throw Error('These words could not make this activity. Change the words or choose another skill.');
    const items = saved.blocks.length === 1 ? saved.blocks[0].items : saved.blocks.flatMap(b => b.items);
    if (asked) {
      const used = [...new Set(items.map(i => String(i.word || '').toLowerCase()))];
      sample = used.join(', ');
      const omitted = asked.filter(k => !used.includes(k));
      if (omitted.length) notes.push('Unavailable for this skill or missing a recording or meaning — ' + omitted.join(', '));
    }
    const rawManifest = /<script type="application\/json" id="packet-manifest">([\s\S]*?)<\/script>/.exec(packet.html);
    if (!rawManifest) throw Error('The player could not be prepared. Reload the page and try again.');
    const manifest = JSON.parse(rawManifest[1], (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v);
    saved.classCredits = manifest.attributions || [];
    saved.classNotices = manifest.notices || [];
    return { lesson: saved, html: packet.html, total: items.length, sample, notes, meanings, choices, guidedDiWarmup };
  }
  function individual(variant, code, qrOpts) {
    if (!variant.codes.includes(code)) throw Error('Check this student’s assignment.');
    let html = ws.withCodeName(variant.ready.html, code);
    if (qrOpts && qrOpts.publicKey && loader && typeof loader.attachQrKey === 'function') {
      const attached = loader.attachQrKey(html, qrOpts.publicKey, { qrCrypto: qrOpts.qrCrypto || w.AlloPacketQrCrypto });
      if (!attached || !attached.ok || !attached.html) {
        throw Error((attached && attached.message) || 'Could not attach the sealed QR key to this student file.');
      }
      html = attached.html;
    }
    return html;
  }
  // ZIP files use STORE. Measure each generic version once, then allow a little
  // extra for the personalized name, manifest and file headers. No duplicate
  // student HTML has to be built just to decide where the groups should split.
  function downloads(variants, limit = 20000000) {
    const rows = [], parts = [];
    let bytes = 0, part;
    for (const variant of variants) {
      const size = new Blob([variant.ready.html]).size + 1024;
      for (const code of variant.codes) {
        if (!part || part.bytes + size > limit) {
          part = {bytes:0,rows:[]};
          parts.push(part);
        }
        const name = String(rows.length + 1).padStart(2, '0') + '-' + code + '.html';
        const row = {variant,code,name,size};
        bytes += size;
        part.bytes += size;
        part.rows.push(row);
        rows.push(row);
      }
    }
    return {bytes, rows, parts};
  }
  async function archive(rows, progress, qrOpts, extraFiles) {
    const zip = w.AlloPacketZip.create();
    let pending = 0;
    if (Array.isArray(extraFiles)) {
      for (const extra of extraFiles) {
        if (extra && extra.name && extra.data !== undefined && extra.data !== null) {
          zip.add(extra.name, extra.data);
        }
      }
    }
    for (const [i,row] of rows.entries()) {
      if (progress && pending >= 4000000) {
        progress(i,rows.length);
        await new Promise(resolve => setTimeout(resolve, 1));
        pending = 0;
      }
      zip.add(row.name, individual(row.variant,row.code,qrOpts));
      pending += row.size;
    }
    return new Blob(zip.finish(), { type: 'application/zip' });
  }
  // Differentiated Class Teacher Script (Direct Instruction: I do, we do, you do).
  // Standalone black-and-white printable HTML combining all literacy groups in this lesson.
  const LITERACY_FOCUS_SCRIPT = {
    isolation: {
      model: w0 => 'My turn. Listen to the word "' + w0 + '". Listen for the target sound and say it cleanly without adding "uh".',
      lead: w0 => 'Together. Say "' + w0 + '" slowly with me and name the sound.',
      test: 'Your turn. Listen to each word and tell me the target sound.',
      fix: 'Watch for schwa ("tuh") or naming the letter instead of its sound. Clip the sound cleanly, say it together, and test once more.'
    },
    blending: {
      model: w0 => 'My turn. Listen to each sound in "' + w0 + '", then slide them together smoothly: "' + w0 + '".',
      lead: w0 => 'Together. Blend the sounds with me to say "' + w0 + '".',
      test: 'Your turn. Listen to the sounds and say the whole word.',
      fix: 'Watch for pausing between sounds or guessing from the first sound. Stretch continuous sounds together without stopping, then say it fast.'
    },
    segmentation: {
      model: w0 => 'My turn. Say "' + w0 + '", then tap one finger for each sound you hear.',
      lead: w0 => 'Together. Say "' + w0 + '" and tap every sound with me.',
      test: 'Your turn. Say the word and break it into each single sound.',
      fix: 'Watch for counting letters instead of sounds (e.g., splitting digraphs like sh/ch) or dropping the second consonant in a blend. Tap one finger per sound slowly.'
    },
    rhyming: {
      model: w0 => 'My turn. Listen to the ending chunk of "' + w0 + '". Words that rhyme share the same ending sound.',
      lead: w0 => 'Together. Say "' + w0 + '" with me and think of a word with the same ending sound.',
      test: 'Your turn. Tell me which word rhymes with each word below.',
      fix: 'Watch for matching the starting sound instead of the ending rime. Isolate the ending chunk aloud and contrast it with a non-rhyme.'
    },
    syllable_counting: {
      model: w0 => 'My turn. Say "' + w0 + '" and clap once for each beat.',
      lead: w0 => 'Together. Clap the beats in "' + w0 + '" with me.',
      test: 'Your turn. Say each word and tell me how many syllables you hear.',
      fix: 'Watch for clapping individual sounds instead of vowel beats. Place a hand under the chin and count each time the chin drops.'
    },
    missing_letter: {
      model: w0 => 'My turn. Say "' + w0 + '", listen for the missing sound, and match the letter that spells that sound.',
      lead: w0 => 'Together. Say "' + w0 + '" with me and name the missing letter.',
      test: 'Your turn. Listen to the word and choose the letter that completes it.',
      fix: 'Watch for vowel confusions (e/i, a/u) or letter-position slips. Say the word slowly while pointing to the blank slot position.'
    },
    mapping: {
      model: w0 => 'My turn. Say "' + w0 + '" slowly, tap each sound box left to right, and place the spelling tile for each sound.',
      lead: w0 => 'Together. Tap each sound in "' + w0 + '" and place the matching spelling tiles with me.',
      test: 'Your turn. Listen to each word and map every sound to its spelling left to right.',
      fix: 'Watch for placing tiles out of order or splitting two-letter spellings (sh, ch, th, ck). Tap each sound tile to hear it before placing.'
    },
    spelling_bee: {
      model: w0 => 'My turn. Say "' + w0 + '", stretch every sound into letter boxes, and write each letter in order.',
      lead: w0 => 'Together. Stretch "' + w0 + '" with me and spell it letter by letter.',
      test: 'Your turn. Listen to each word, tap Hear it slowly if needed, and spell it.',
      fix: 'Watch for omitted medial vowels or reversed letters. Use Copy-and-Compare: read the correct spelling aloud letter by letter, cover, and rewrite.'
    },
    vocab_meaning: {
      model: w0 => 'My turn. The word is "' + w0 + '". Listen to its meaning and hear how it works in a sentence.',
      lead: w0 => 'Together. Say "' + w0 + '" with me and tell what it means in plain words.',
      test: 'Your turn. Match each word below to its meaning.',
      fix: 'Watch for surface word-sound matches instead of meaning. Give one clear example and one non-example, then recheck.'
    },
    read_along: {
      model: () => 'My turn. Follow each line with your eyes while I read the opening sentence smoothly.',
      lead: () => 'Together. Read the opening sentence with me at an even pace (echo or choral reading).',
      test: 'Your turn. Follow along in your Read-Along file and replay any sentence you want to hear again.',
      fix: 'Watch for word-by-word choppy pacing or skipping punctuation pauses. Use Echo Reading: model one sentence smoothly, pause for the student echo.'
    },
    math_ccc: {
      model: w0 => 'My turn. Look at "' + w0 + '". I think through the strategy and say the whole fact with its answer clearly.',
      lead: w0 => 'Together. Say "' + w0 + '" and its answer with me cleanly.',
      test: 'Your turn. Read each fact, think of the strategy, and give the answer without guessing.',
      fix: 'Watch for finger-counting guesses or sign confusion (+/-). Show the strategy (Make-10, Doubles, Think-Addition, or Skip-Count), say the whole fact, and recheck.'
    },
    math_rehearsal: {
      model: w0 => 'My turn. Study the new fact "' + w0 + '" with its answer, say the full equation aloud, then practice it mixed with known facts.',
      lead: w0 => 'Together. Say "' + w0 + '" and its strategy aloud with me before we mix it with known facts.',
      test: 'Your turn. Work through the interleaved known and new facts — say the whole fact when a study card appears.',
      fix: 'Watch for rushing past study cards or losing a new fact after 2 known items. Pause 3 seconds on the study card, model the strategy, and test again.'
    },
    math_comp_practice: {
      model: w0 => 'My turn. Look at "' + w0 + '". Line up place values (or check signs first), estimate the size of the answer, and compute step by step.',
      lead: w0 => 'Together. Work through "' + w0 + '" column by column (or step by step) with me.',
      test: 'Your turn. Solve each computation problem carefully and check whether your answer is reasonable.',
      fix: 'Watch for regrouping slips, subtracting smaller digit from larger, or sign flips. Step back to Place Value blocks, Area Model, or an Open Number Line.'
    },
    missing_number: {
      model: w0 => 'My turn. Read "' + w0 + '" as a balanced equation: both sides have the same value. Use the inverse operation to find the missing number.',
      lead: w0 => 'Together. Name what both sides must equal in "' + w0 + '" and check the missing number by substituting it back.',
      test: 'Your turn. Find each missing number and plug it back in to make sure both sides match.',
      fix: 'Watch for combining the two visible numbers instead of balancing both sides (relational "="). Model one parallel item on the Balance Scale.'
    }
  };
  const escHtml = v => String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  function hasLiteracyScript(variants) {
    return Array.isArray(variants) && variants.some(v => v && v.ready && v.profile && Object.prototype.hasOwnProperty.call(LITERACY_FOCUS_SCRIPT, v.profile.focus));
  }
  function classTeacherScriptData(variants, data) {
    const readyList = (Array.isArray(variants) ? variants : []).filter(v => v && v.ready && v.profile && Object.prototype.hasOwnProperty.call(LITERACY_FOCUS_SCRIPT, v.profile.focus));
    if (!readyList.length) return null;
    const groups = readyList.map((v, idx) => {
      const p = v.profile;
      const r = v.ready;
      const eff = levels && typeof levels.effective === 'function' ? levels.effective(p.focus, p.difficulty) : p.difficulty;
      const focusName = (kit && kit.focus && kit.focus[p.focus]) || p.focus;
      const diffName = (kit && kit.difficulty && kit.difficulty[eff]) || eff || '';
      const desc = levels && typeof levels.describe === 'function' ? levels.describe(p.focus, p.difficulty) : '';
      const script = LITERACY_FOCUS_SCRIPT[p.focus];
      const countTxt = p.focus === 'read_along' ? 'Full passage'
        : isMathFocus(p.focus) ? (r.total + (r.total === 1 ? ' fact' : ' facts'))
          : (r.total + (r.total === 1 ? ' word' : ' words'));
      const rawItems = (r.lesson && r.lesson.blocks && r.lesson.blocks[0] && Array.isArray(r.lesson.blocks[0].items)) ? r.lesson.blocks[0].items : [];
      const firstWord = (r.choices && r.choices[0] && r.choices[0].word) || (rawItems[0] && (rawItems[0].word || rawItems[0].display)) || (isMathFocus(p.focus) ? 'the first fact' : 'the first word');
      let items = [];
      let passage = '';
      if (p.focus === 'read_along') {
        passage = String((data && data.passage) || '').trim();
      } else if (p.focus === 'vocab_meaning' && Array.isArray(r.choices) && r.choices.length) {
        items = r.choices.map(c => ({ primary: String(c.word || '').trim(), secondary: String(c.answer || '').trim() })).filter(x => x.primary);
      } else if (isMathFocus(p.focus)) {
        items = rawItems.map(it => ({ primary: String((it && (it.word || it.display)) || '').trim(), secondary: it && it.target != null ? '= ' + String(it.target) : '' })).filter(x => x.primary);
      } else {
        items = rawItems.map(it => ({ primary: String(it && it.word || '').trim(), secondary: '' })).filter(x => x.primary);
      }
      return {
        index: idx + 1,
        focus: p.focus,
        focusName,
        diffName,
        desc,
        codes: Array.isArray(v.codes) ? v.codes.slice() : [],
        countTxt,
        model: script.model(firstWord),
        lead: script.lead(firstWord),
        test: script.test,
        fix: script.fix || '',
        items,
        passage
      };
    });
    return { groups };
  }
  function classTeacherScriptText(variants, data) {
    const model = classTeacherScriptData(variants, data);
    if (!model) return '';
    const out = [
      'CLASS TEACHER SCRIPT (I do, we do, you do)',
      'For the teacher — keep apart from student copies.',
      '',
      '1. GROUP ROUTING OVERVIEW'
    ];
    model.groups.forEach(g => {
      out.push('  Group ' + g.index + ': ' + g.focusName + (g.diffName ? ' · ' + g.diffName : '') + ' | Students: ' + g.codes.join(', ') + ' | ' + g.countTxt);
    });
    out.push('', '2. GROUP-BY-GROUP PROMPTS');
    model.groups.forEach(g => {
      out.push('', '--- Group ' + g.index + ': ' + g.focusName + (g.diffName ? ' · ' + g.diffName : '') + ' (' + g.codes.join(', ') + ') ---');
      out.push('  My turn: "' + g.model + '"');
      out.push('  Together: "' + g.lead + '"');
      out.push('  Your turn: "' + g.test + '"');
      if (g.fix) out.push('  Watch for & fix: ' + g.fix);
      if (g.passage) out.push('  Passage: ' + g.passage.slice(0, 600) + (g.passage.length > 600 ? '...' : ''));
      g.items.forEach(it => {
        out.push('  - ' + it.primary + (it.secondary ? (': ' + it.secondary) : '') + '   [ + ] [ - ]');
      });
    });
    out.push('', '3. FIX A MISS RIGHT AWAY (4 STEPS)',
      '  1. My turn: Give the exact sound, word, or meaning clearly right away.',
      '  2. Together: Say or read it together once or twice until firm.',
      '  3. Your turn: Ask the student to try the same item independently.',
      '  4. Come back later: Move on for two items, then return to every item with a minus sign before closing.',
      '',
      '4. CLOSE AND HAND OFF TO STUDENT FILES',
      '  Say: "Ask again any word with a minus sign above. Nice work — now open your own practice file."');
    return out.join('\n');
  }
  function classTeacherScriptHtml(variants, data) {
    const model = classTeacherScriptData(variants, data);
    if (!model) return '';
    const csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'";
    const css = [
      '@page{size:letter;margin:12mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:12mm;font-family:Arial,Helvetica,sans-serif;font-size:13.5px;line-height:1.55;color:#111;background:#fff}',
      'h1{margin:0 0 4px;font-size:1.45em}',
      'h2{margin:16px 0 6px;font-size:1.15em;border-bottom:1.5px solid #222;padding-bottom:3px}',
      'h3{margin:10px 0 4px;font-size:1em}',
      '.notice{margin:6px 0 12px;padding:6px 10px;border:1.5px solid #222;font-weight:700}',
      '.meta{margin:0 0 10px;color:#333}',
      'table{width:100%;border-collapse:collapse;margin:8px 0 14px}',
      'th,td{border:1px solid #444;padding:6px 8px;text-align:left;vertical-align:top}',
      'th{background:#f2f2f2}',
      '.group{border:1px solid #333;border-radius:6px;padding:10px 12px;margin:12px 0;page-break-inside:avoid}',
      '.turns{margin:6px 0 8px;padding-left:18px}',
      '.items{list-style:none;margin:6px 0;padding:0}',
      '.items li{display:flex;justify-content:space-between;gap:10px;padding:4px 0;border-bottom:1px dotted #999}',
      '.tally{white-space:nowrap;font-family:monospace}',
      '.passage{margin:6px 0;padding:8px 10px;border-left:3px solid #333;white-space:pre-wrap}',
      '.box{border:1px solid #333;border-radius:6px;padding:8px 10px;margin:10px 0;page-break-inside:avoid}',
      '.di-paper-log{border:1px solid #333;border-radius:6px;padding:7px 10px;margin:10px 0 6px;font-size:.92em;page-break-inside:avoid}',
      '.foot{margin-top:14px;padding-top:8px;border-top:1px solid #666;font-size:.9em;color:#333}'
    ].join('\n');
    const summaryRows = model.groups.map(g =>
      '<tr><td>Group ' + g.index + '</td><td>' + escHtml(g.focusName + (g.diffName ? ' · ' + g.diffName : '')) + '</td><td>' + escHtml(g.codes.join(', ')) + '</td><td>' + escHtml(g.countTxt) + '</td></tr>'
    ).join('\n');
    const groupsHtml = model.groups.map(g => {
      let body = '';
      if (g.focus === 'read_along') {
        body = g.passage ? ('<div class="passage">' + escHtml(g.passage.slice(0, 1200)) + (g.passage.length > 1200 ? '\u2026' : '') + '</div>') : '';
      } else if (g.items.length) {
        body = '<ul class="items">' + g.items.map(it =>
          '<li><span><strong>' + escHtml(it.primary) + '</strong>' + (it.secondary ? (': ' + escHtml(it.secondary)) : '') + '</span><span class="tally">[ ] + &nbsp; [ ] \u2212</span></li>'
        ).join('') + '</ul>';
      }
      return [
        '<section class="group">',
        '<h3>Group ' + g.index + ': ' + escHtml(g.focusName + (g.diffName ? ' · ' + g.diffName : '')) + '</h3>',
        '<p class="meta"><strong>Students:</strong> ' + escHtml(g.codes.join(', ')) + (g.desc ? (' · ' + escHtml(g.desc)) : '') + '</p>',
        '<ul class="turns">',
        '<li><strong>My turn:</strong> \u201c' + escHtml(g.model) + '\u201d</li>',
        '<li><strong>Together:</strong> \u201c' + escHtml(g.lead) + '\u201d</li>',
        '<li><strong>Your turn:</strong> \u201c' + escHtml(g.test) + '\u201d</li>',
        g.fix ? ('<li data-class-di-fix="1"><strong>Watch for &amp; fix:</strong> ' + escHtml(g.fix) + '</li>') : '',
        '</ul>',
        body,
        '</section>'
      ].join('\n');
    }).join('\n');
    return [
      '<!doctype html>',
      '<html lang="en">',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + csp + '">',
      '<meta name="referrer" content="no-referrer">',
      '<title>Class Teacher Script — Direct Instruction</title>',
      '<style>\n' + css + '\n</style>',
      '</head>',
      '<body>',
      '<main>',
      '<h1>Class Teacher Script (I do, we do, you do)</h1>',
      '<p class="meta">Differentiated literacy launch and small-group prompts · ' + model.groups.length + (model.groups.length === 1 ? ' group' : ' groups') + '</p>',
      '<p class="notice" data-class-di-pacing="1">Suggested 10-minute huddle pacing: 2 min Model (I Do) &middot; 3 min Guided (We Do) &middot; 3 min Independent (You Do) &middot; 2 min Ask-Again Review.</p>',
      '<p class="notice">For the teacher — keep apart from student copies.</p>',
      '<h2>1. Group routing overview</h2>',
      '<table><thead><tr><th>Group</th><th>Focus &amp; level</th><th>Code names</th><th>Items</th></tr></thead><tbody>',
      summaryRows,
      '</tbody></table>',
      '<h2>2. Group-by-group prompts</h2>',
      '<p>Use the tally boxes beside each item: record <strong>+</strong> for right on the first try, or <strong>\u2212</strong> to ask again before closing.</p>',
      groupsHtml,
      '<h2>3. Fix a miss right away (4 steps)</h2>',
      '<ol>',
      '<li><strong>My turn:</strong> Give the exact sound, word, or meaning clearly right away.</li>',
      '<li><strong>Together:</strong> Say or read it together once or twice until firm.</li>',
      '<li><strong>Your turn:</strong> Ask the student to try the same item independently.</li>',
      '<li><strong>Come back later:</strong> Move on for two items, then return to every item with a minus sign before closing.</li>',
      '</ol>',
      '<h2>4. Close and hand off to student files</h2>',
      '<p>Say: \u201cAsk again any item with a minus sign above. Nice work — now open your own practice file.\u201d</p>',
      (function () {
        const classLangs = [];
        (Array.isArray(variants) ? variants : []).forEach(v => {
          const lang = v && v.profile && v.profile.language;
          if (lang && lang !== 'en' && classLangs.indexOf(lang) < 0) classLangs.push(lang);
        });
        if (!classLangs.length || !w.AlloPacketHandoff || typeof w.AlloPacketHandoff.buildBilingualFamilyDiCueBlock !== 'function') return '';
        const hasMathOnly = model.groups.every(g => isMathFocus(g.focus));
        return w.AlloPacketHandoff.buildBilingualFamilyDiCueBlock(classLangs, hasMathOnly ? 'math' : 'general');
      })(),
      '<div class="di-paper-log" data-di-paper-log="1"><p><strong>Quick session log</strong> &mdash; Date: ____________ &nbsp; Group / code: ________________ &nbsp; Got it (+): ____ / ____</p><p>Ask again next session: ___________________________________________________________</p></div>',
      '<p class="foot">Built offline on this device from your class settings and lesson materials. Zero network connections.</p>',
      '</main>',
      '</body>',
      '</html>'
    ].join('\n');
  }
  function studentQuickStartCardsHtml(variants, rows, opts) {
    const list = Array.isArray(variants) ? variants : [];
    const entries = Array.isArray(rows) && rows.length ? rows : downloads(list).rows;
    if (!entries.length) return '';
    const options = opts && typeof opts === 'object' ? opts : {};
    const qrMode = options.qrMode === true;
    const deliveryMode = options.deliveryMode === 'link' ? 'link' : 'file';
    const bi = w.AlloPacketStationBilingual;
    const langPackFor = code => {
      if (!code || code === 'en' || !bi) return null;
      if (typeof bi.getLanguagePack === 'function') {
        const got = bi.getLanguagePack(code);
        if (got && got.strings) return got;
      }
      return (bi.LANGUAGES && bi.LANGUAGES[code]) || (bi.WORD_SOUND_TEXT_PACKS && bi.WORD_SOUND_TEXT_PACKS[code]) || null;
    };
    const csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'";
    const css = [
      '@page{size:letter;margin:10mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:10mm;font-family:Arial,Helvetica,sans-serif;font-size:12.5px;line-height:1.45;color:#111;background:#fff}',
      '.sheet-head{margin:0 0 8mm;padding-bottom:4mm;border-bottom:1.5px solid #222;display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px;align-items:baseline}',
      '.sheet-head h1{margin:0;font-size:1.25em}',
      '.sheet-head p{margin:0;font-size:.9em;color:#333}',
      '.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6mm}',
      '.card{border:1.5px dashed #222;border-radius:8px;padding:9px 11px;page-break-inside:avoid;break-inside:avoid;display:flex;flex-direction:column;gap:6px}',
      '.card-top{display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:.82em;color:#333;border-bottom:1px solid #bbb;padding-bottom:4px}',
      '.badge{font-weight:700;padding:1px 6px;border:1px solid #333;border-radius:999px}',
      '.code-row{display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap}',
      '.code-name{font-size:1.45em;font-weight:700;letter-spacing:.01em}',
      '.file-name{font-family:monospace;font-size:.9em;background:#f2f2f2;padding:2px 6px;border-radius:4px;word-break:break-all}',
      '.steps{margin:2px 0;padding-left:18px}',
      '.steps li{margin:2px 0}',
      '.family{margin-top:2px;padding:6px 8px;border:1px solid #888;border-radius:6px;background:#fafafa;font-size:.92em}',
      '.family[dir=rtl]{text-align:right}',
      '.family-head{margin:0 0 3px;font-weight:700}',
      '.family-keys{margin:3px 0;font-size:.88em;color:#222}',
      '.family-note{margin:3px 0 0}',
      '@media print{body{padding:0}.sheet-head{margin-bottom:5mm}}',
      '@media (max-width:640px){.grid{grid-template-columns:1fr}}'
    ].join('\n');

    const langNames = new Set();
    const cardsHtml = entries.map(row => {
      const p = (row.variant && row.variant.profile) || {};
      const focusName = (kit && kit.focus && kit.focus[p.focus]) || p.focus || 'Practice';
      const langCode = String(p.language || 'en').toLowerCase();
      const pack = langPackFor(langCode);
      if (pack) langNames.add(pack.name || pack.nativeName || langCode);
      const step1 = deliveryMode === 'link'
        ? 'Open your private practice link from your teacher.'
        : ('Open <strong>' + escHtml(row.name) + '</strong> on your Chromebook, tablet, or computer (works offline — no login).');
      const step3 = qrMode
        ? 'When done, show the <strong>Sealed QR code</strong> on your screen to your teacher.'
        : 'When done, tap <strong>Save my work</strong> and turn in the saved results file to your teacher.';
      let familyHtml = '';
      if (pack && pack.strings) {
        const s = pack.strings;
        const dirAttr = pack.dir === 'rtl' ? 'rtl' : 'ltr';
        const keys = [
          s.start ? ('Start: ' + s.start) : '',
          s.reading_tools ? ('Aa: ' + s.reading_tools) : '',
          qrMode
            ? (s.show_teacher ? ('Show teacher: ' + s.show_teacher) : (s.save_work ? ('Save: ' + s.save_work) : ''))
            : (s.save_work ? ('Save: ' + s.save_work) : '')
        ].filter(Boolean).join(' · ');
        const noteText = s.family_note || s.done_last_step || s.intro || '';
        const headText = (s.family_note_heading || 'Family note') + ' · ' + (pack.nativeName || pack.name || langCode);
        familyHtml = [
          '<div class="family" lang="' + escHtml(pack.code || langCode) + '" dir="' + dirAttr + '">',
          '<p class="family-head">' + escHtml(headText) + (s.offline_badge ? (' — ' + escHtml(s.offline_badge)) : '') + '</p>',
          keys ? ('<p class="family-keys">' + escHtml(keys) + '</p>') : '',
          s.done_last_step ? ('<p class="family-note"><strong>' + escHtml(s.done_last_step) + '</strong></p>') : '',
          noteText ? ('<p class="family-note">' + escHtml(noteText) + '</p>') : '',
          '</div>'
        ].filter(Boolean).join('\n');
      } else {
        familyHtml = [
          '<div class="family" lang="en" dir="ltr">',
          '<p class="family-head">Family note — Offline · No account · No AI</p>',
          '<p class="family-note">This practice file works completely offline without an account or AI. Students can take their time and tap <strong>Aa</strong> for larger text, calm colors, or a reading guide.</p>',
          '</div>'
        ].join('\n');
      }
      return [
        '<article class="card" data-code="' + escHtml(row.code) + '" data-lang="' + escHtml(pack ? (pack.code || langCode) : 'en') + '">',
        '<div class="card-top"><span class="badge">Offline · No login · No AI</span><span>' + escHtml(focusName) + '</span></div>',
        '<div class="code-row"><span class="code-name"><bdi>' + escHtml(row.code) + '</bdi></span>' +
          (deliveryMode === 'file' ? ('<span class="file-name">' + escHtml(row.name) + '</span>') : '') + '</div>',
        '<ol class="steps">',
        '<li>' + step1 + '</li>',
        '<li>Tap <strong>Start</strong>. Use <strong>Aa</strong> anytime for larger text, calm colors, or a reading guide.</li>',
        '<li>' + step3 + '</li>',
        '</ol>',
        familyHtml,
        '</article>'
      ].join('\n');
    }).join('\n');

    const langSummary = langNames.size
      ? ('English + ' + Array.from(langNames).join(', '))
      : 'English';
    return [
      '<!doctype html>',
      '<html lang="en">',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + csp + '">',
      '<meta name="referrer" content="no-referrer">',
      '<title>Student &amp; Family Quick-Start Cards — AlloFlow Packets</title>',
      '<style>\n' + css + '\n</style>',
      '</head>',
      '<body>',
      '<header class="sheet-head">',
      '<h1>Student &amp; Family Quick-Start Cards</h1>',
      '<p>' + entries.length + (entries.length === 1 ? ' card' : ' cards') + ' · Cut along dashed lines · Code names only · Languages: ' + escHtml(langSummary) + '</p>',
      '</header>',
      '<main class="grid">',
      cardsHtml,
      '</main>',
      '</body>',
      '</html>'
    ].join('\n');
  }
  function classroomStationPosterHtml(variants, opts) {
    const list = Array.isArray(variants) ? variants : [];
    const options = opts && typeof opts === 'object' ? opts : {};
    const qrMode = options.qrMode === true;
    const bi = w.AlloPacketStationBilingual;
    const langPackFor = code => {
      if (!code || code === 'en' || !bi) return null;
      if (typeof bi.getLanguagePack === 'function') {
        const got = bi.getLanguagePack(code);
        if (got && got.strings) return got;
      }
      return (bi.LANGUAGES && bi.LANGUAGES[code]) || (bi.WORD_SOUND_TEXT_PACKS && bi.WORD_SOUND_TEXT_PACKS[code]) || null;
    };
    const langCodes = [];
    const seenLang = new Set();
    const explicitLangs = Array.isArray(options.languages) ? options.languages : [];
    for (const lc of explicitLangs) {
      const k = String(lc || '').toLowerCase();
      if (k && k !== 'en' && !seenLang.has(k)) { seenLang.add(k); langCodes.push(k); }
    }
    for (const v of list) {
      const k = String((v && v.profile && v.profile.language) || '').toLowerCase();
      if (k && k !== 'en' && !seenLang.has(k)) { seenLang.add(k); langCodes.push(k); }
    }
    const langRows = langCodes.map(lc => langPackFor(lc)).filter(Boolean).slice(0, 6);
    const csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'";
    const css = [
      '@page{size:letter portrait;margin:12mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:12mm;font-family:Arial,Helvetica,sans-serif;color:#111;background:#fff;line-height:1.45}',
      '.poster{max-width:740px;margin:0 auto;border:3px solid #111;border-radius:14px;padding:18px 22px}',
      '.top{text-align:center;border-bottom:2px solid #111;padding-bottom:12px;margin-bottom:14px}',
      '.top h1{margin:0 0 6px;font-size:2em;letter-spacing:-.01em}',
      '.pill{display:inline-block;padding:4px 12px;border:2px solid #111;border-radius:999px;font-weight:700;font-size:.95em}',
      '.steps{list-style:none;margin:0;padding:0;display:grid;gap:12px}',
      '.step{display:flex;gap:14px;align-items:flex-start;padding:12px 14px;border:1.5px solid #222;border-radius:10px;page-break-inside:avoid}',
      '.num{flex:0 0 42px;height:42px;border-radius:999px;border:2.5px solid #111;display:flex;align-items:center;justify-content:center;font-size:1.5em;font-weight:700}',
      '.step h2{margin:0 0 4px;font-size:1.25em}',
      '.step p{margin:0;font-size:1.05em}',
      '.shared{margin-top:14px;padding:10px 14px;border:2px dashed #222;border-radius:10px;font-size:1em}',
      '.langs{margin-top:14px;padding-top:12px;border-top:1.5px solid #444;display:grid;gap:8px}',
      '.lang-row{padding:8px 10px;border:1px solid #888;border-radius:8px;background:#fafafa;font-size:.96em}',
      '.lang-row[dir=rtl]{text-align:right}',
      '.foot{margin-top:12px;text-align:center;font-size:.85em;color:#333}',
      '@media print{body{padding:0}}'
    ].join('\n');
    const step4Text = qrMode
      ? 'When you see the finish screen, show the <strong>Sealed QR code</strong> to your teacher to scan.'
      : 'When you see the finish screen, tap <strong>Save my work</strong> and give your saved results file to your teacher.';
    const langHtml = langRows.length ? ('<section class="langs" aria-label="Home-language reminders">' + langRows.map(pack => {
      const s = pack.strings || {};
      const dir = pack.dir === 'rtl' ? 'rtl' : 'ltr';
      const parts = [
        s.offline_badge || '',
        s.start ? ('Start = ' + s.start) : '',
        s.reading_tools ? ('Aa = ' + s.reading_tools) : '',
        s.done_last_step || (s.save_work ? ('Save = ' + s.save_work) : '')
      ].filter(Boolean).join(' · ');
      return '<div class="lang-row" lang="' + escHtml(pack.code) + '" dir="' + dir + '"><strong>' +
        escHtml(pack.nativeName || pack.name || pack.code) + ':</strong> ' + escHtml(parts) + '</div>';
    }).join('\n') + '</section>') : '';
    return [
      '<!doctype html>',
      '<html lang="en">',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + csp + '">',
      '<meta name="referrer" content="no-referrer">',
      '<title>Classroom Practice Station Poster — AlloFlow Packets</title>',
      '<style>\n' + css + '\n</style>',
      '</head>',
      '<body>',
      '<main class="poster">',
      '<header class="top">',
      '<h1>Practice Station: How to Start &amp; Turn In</h1>',
      '<span class="pill">Offline · No Login · No Account · No AI</span>',
      '</header>',
      '<ol class="steps">',
      '<li class="step"><div class="num" aria-hidden="true">1</div><div><h2>Open your own code-name file</h2><p>Find the file with <strong>your code name</strong> (or tap <strong>Choose a folder</strong> on <em>Open a practice file</em>). Only open your own code name.</p></div></li>',
      '<li class="step"><div class="num" aria-hidden="true">2</div><div><h2>Put on headphones &amp; tap Start</h2><p>Tap <strong>Aa</strong> at the top anytime for larger print, calm colors, extra spacing, or a reading guide.</p></div></li>',
      '<li class="step"><div class="num" aria-hidden="true">3</div><div><h2>Take your time &amp; listen again</h2><p>Replay any word, sentence, or hint as many times as you need. Finish every item before closing.</p></div></li>',
      '<li class="step"><div class="num" aria-hidden="true">4</div><div><h2>Turn in your work</h2><p>' + step4Text + '</p></div></li>',
      '</ol>',
      '<p class="shared"><strong>Sharing a Chromebook or tablet?</strong> After saving or scanning, tap <strong>Ready for next student</strong> so your answers clear from the screen before the next classmate sits down.</p>',
      langHtml,
      '<p class="foot">AlloFlow Packets · Printable classroom station poster · Works offline with zero student tracking.</p>',
      '</main>',
      '</body>',
      '</html>'
    ].join('\n');
  }
  async function pickStageWords(stageId, count, seed) {
    if (!stageId || !kit.wordStage || !Object.prototype.hasOwnProperty.call(kit.wordStage, stageId)) {
      throw Error('Choose a valid word stage first.');
    }
    await soundTools();
    const packetMod = ws || w.AlloPacketBuilder;
    const wl = w.AlloModules && w.AlloModules.WordSoundsWordlist;
    const dict = w.AlloModules && w.AlloModules.WordSoundsPhonemes;
    if (!packetMod || typeof packetMod.pickWords !== 'function' || !wl || !dict) {
      throw Error('The phonics word picker is not ready on this page.');
    }
    const want = Math.max(4, Math.min(40, Math.floor(Number(count) || 12)));
    const picked = packetMod.pickWords({ stage: stageId, count: want }, { wordlist: wl, core, dictionary: dict, seed: seed || Date.now() });
    return Array.isArray(picked && picked.words) ? picked.words : [];
  }
  w.AlloPacketClassBuild = { make, downloads, archive, individual, list, inspect, pickStageWords, hasLiteracyScript, classTeacherScriptData, classTeacherScriptText, classTeacherScriptHtml, studentQuickStartCardsHtml, classroomStationPosterHtml };
})(window);
