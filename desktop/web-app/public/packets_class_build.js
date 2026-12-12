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
  // Use the same parsers before the teacher waits for audio and during generation.
  function inspect(kind, value, requireFour = false) {
    if (kind === 'facts') {
      let facts;
      try { facts = w.AlloPacketMathPractice.parseFacts(value); }
      catch (e) {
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
    const options = { homeLanguages, stationBilingual: w.AlloPacketStationBilingual };
    let saved, packet, asked, sample, notes = [], meanings = [], choices = [];
    // Capture only the player data, without the roster, HTML or teacher settings.
    options.loader = Object.assign({}, loader, {
      buildHtml(lesson, opts) {
        saved = Object.assign({}, lesson, { mode: 'practice', defaultTools: kit.tools(p), homeLanguages, submit: null });
        // A fresh classroom assignment needs a separate place in the player even
        // when the teacher gives the same activity and materials again.
        if (packetId) saved.lessonId = packetId;
        const profile = loader.sha256(JSON.stringify([saved.defaultTools, homeLanguages, p.difficulty])).hex.slice(0, 10);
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
    if (id === 'math_ccc') {
      const math = w.AlloPacketMathPractice;
      const {facts} = inspect('facts', input.facts);
      const lesson = math.lessonFromMathPractice({ loader, facts: facts.slice(0, p.count), mode: 'ccc',
        recallFirst: level === 'all', teachMissed: true });
      sample = lesson.blocks[0].items.map(i => i.word).join(', ');
      packet = math.buildMathPracticePacket({ ...options, lesson });
    } else if (id === 'read_along') {
      inspect('passage', input.passage);
      const read = w.AlloPacketReadAlong;
      const audio = input.recording && w.AlloPacketClassRecordings.match(input.recording, input.passage, input.lang);
      const made = read.lessonFromReadAlong({ loader, text: input.passage, lang: input.lang, deviceVoice: true, ...audio?.options });
      sample = made.sentences + (made.sentences === 1 ? ' sentence' : ' sentences') + ' · full passage';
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
        packet = v.buildVocabPacket({ ...options, lesson, rows: ready, bank });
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
        options.loader.lessonFromPack = (rows, opts) => loader.lessonFromPack(classRows(rows, id, level, limit), opts);
        // The maker uses the easy or medium preset to set sound positions.
        // Stretch retains the medium positions with room for one more choice.
        const choices = level === 'guided' ? 'easy' : level === 'stretch' ? 'medium' : level || 'medium';
        const soundCore = id === 'isolation' && level === 'stretch'
          ? Object.create(core, { choiceLimit: { value: (_, n) => Math.min(n, limit) } }) : core;
        packet = await ws.buildPacket({ core: soundCore, dictionary, wordlist: modules.WordSoundsWordlist, loader: options.loader,
          words: asked, activities: [id], title: kit.focus[id], seed: 73, choices,
          segExtraChips: id === 'segmentation' ? limit : undefined,
          banks: await banksFor(asked), toWav, toMp3, clipsAtOnce: 3 });
      }
    }
    if (!packet.html || !saved || saved.blocks.length !== 1 || saved.blocks[0].activity !== id || !saved.blocks[0].items.length)
      throw Error('These words could not make this activity. Change the words or choose another skill.');
    const items = saved.blocks[0].items;
    if (asked) {
      const used = items.map(i => String(i.word || '').toLowerCase());
      sample = used.join(', ');
      const omitted = asked.filter(k => !used.includes(k));
      if (omitted.length) notes.push('Unavailable for this skill or missing a recording or meaning — ' + omitted.join(', '));
    }
    const rawManifest = /<script type="application\/json" id="packet-manifest">([\s\S]*?)<\/script>/.exec(packet.html);
    if (!rawManifest) throw Error('The player could not be prepared. Reload the page and try again.');
    const manifest = JSON.parse(rawManifest[1]);
    saved.classCredits = manifest.attributions || [];
    saved.classNotices = manifest.notices || [];
    return { lesson: saved, html: packet.html, total: items.length, sample, notes, meanings, choices };
  }
  function individual(variant, code) {
    if (!variant.codes.includes(code)) throw Error('Check this student’s assignment.');
    return ws.withCodeName(variant.ready.html, code);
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
  async function archive(rows, progress) {
    const zip = w.AlloPacketZip.create();
    let pending = 0;
    for (const [i,row] of rows.entries()) {
      if (progress && pending >= 4000000) {
        progress(i,rows.length);
        await new Promise(resolve => setTimeout(resolve, 1));
        pending = 0;
      }
      zip.add(row.name, individual(row.variant,row.code));
      pending += row.size;
    }
    return new Blob(zip.finish(), { type: 'application/zip' });
  }
  w.AlloPacketClassBuild = { make, downloads, archive, individual, list, inspect };
})(window);
