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
  // Differentiated Class Teacher Script (Direct Instruction: I do, we do, you do).
  // Standalone black-and-white printable HTML combining all literacy groups in this lesson.
  const LITERACY_FOCUS_SCRIPT = {
    isolation: {
      model: w0 => 'My turn. Listen to the word "' + w0 + '". Listen for the target sound and say it cleanly without adding "uh".',
      lead: w0 => 'Together. Say "' + w0 + '" slowly with me and name the sound.',
      test: 'Your turn. Listen to each word and tell me the target sound.'
    },
    blending: {
      model: w0 => 'My turn. Listen to each sound in "' + w0 + '", then slide them together smoothly: "' + w0 + '".',
      lead: w0 => 'Together. Blend the sounds with me to say "' + w0 + '".',
      test: 'Your turn. Listen to the sounds and say the whole word.'
    },
    segmentation: {
      model: w0 => 'My turn. Say "' + w0 + '", then tap one finger for each sound you hear.',
      lead: w0 => 'Together. Say "' + w0 + '" and tap every sound with me.',
      test: 'Your turn. Say the word and break it into each single sound.'
    },
    rhyming: {
      model: w0 => 'My turn. Listen to the ending chunk of "' + w0 + '". Words that rhyme share the same ending sound.',
      lead: w0 => 'Together. Say "' + w0 + '" with me and think of a word with the same ending sound.',
      test: 'Your turn. Tell me which word rhymes with each word below.'
    },
    syllable_counting: {
      model: w0 => 'My turn. Say "' + w0 + '" and clap once for each beat.',
      lead: w0 => 'Together. Clap the beats in "' + w0 + '" with me.',
      test: 'Your turn. Say each word and tell me how many syllables you hear.'
    },
    missing_letter: {
      model: w0 => 'My turn. Say "' + w0 + '", listen for the missing sound, and match the letter that spells that sound.',
      lead: w0 => 'Together. Say "' + w0 + '" with me and name the missing letter.',
      test: 'Your turn. Listen to the word and choose the letter that completes it.'
    },
    vocab_meaning: {
      model: w0 => 'My turn. The word is "' + w0 + '". Listen to its meaning and hear how it works in a sentence.',
      lead: w0 => 'Together. Say "' + w0 + '" with me and tell what it means in plain words.',
      test: 'Your turn. Match each word below to its meaning.'
    },
    read_along: {
      model: () => 'My turn. Follow each line with your eyes while I read the opening sentence smoothly.',
      lead: () => 'Together. Read the opening sentence with me at an even pace (echo or choral reading).',
      test: 'Your turn. Follow along in your Read-Along file and replay any sentence you want to hear again.'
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
      const countTxt = p.focus === 'read_along' ? 'Full passage' : (r.total + (r.total === 1 ? ' word' : ' words'));
      const rawItems = (r.lesson && r.lesson.blocks && r.lesson.blocks[0] && Array.isArray(r.lesson.blocks[0].items)) ? r.lesson.blocks[0].items : [];
      const firstWord = (r.choices && r.choices[0] && r.choices[0].word) || (rawItems[0] && rawItems[0].word) || 'the first word';
      let items = [];
      let passage = '';
      if (p.focus === 'read_along') {
        passage = String((data && data.passage) || '').trim();
      } else if (p.focus === 'vocab_meaning' && Array.isArray(r.choices) && r.choices.length) {
        items = r.choices.map(c => ({ primary: String(c.word || '').trim(), secondary: String(c.answer || '').trim() })).filter(x => x.primary);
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
      '<p>Say: \u201cAsk again any word with a minus sign above. Nice work — now open your own practice file.\u201d</p>',
      '<p class="foot">Built offline on this device from your class settings and lesson materials. Zero network connections.</p>',
      '</main>',
      '</body>',
      '</html>'
    ].join('\n');
  }
  w.AlloPacketClassBuild = { make, downloads, archive, individual, list, inspect, hasLiteracyScript, classTeacherScriptData, classTeacherScriptText, classTeacherScriptHtml };
})(window);
