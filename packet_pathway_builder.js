// Offline Window Compiler for Guided Reading Pathway (Current Milestone +/- 1).
// Plain UMD script for browser pages (window.AlloPacketPathwayBuilder) and Node (module.exports).
// Produces a single self-contained offline HTML file with zero network requests, zero AI,
// zero accounts, full 3-step adaptive branching, anti-frustration teacher flag, UDL display
// controls, and standard alloflow-packet-result/1 CSV + schemaVersion 3 JSON export.
(function (root) {
  'use strict';

  var VERSION = 'alloflow-pathway-window-builder/1';

  function getBank() {
    if (root && root.AlloReadingPathwayBank) return root.AlloReadingPathwayBank;
    if (typeof require === 'function') {
      try { return require('./packets_pathway_bank.js'); } catch (_) {}
    }
    return null;
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeJsonForScript(obj) {
    return JSON.stringify(obj)
      .replace(/</g, '\\u003c')
      .replace(/>/g, '\\u003e')
      .replace(/&/g, '\\u0026')
      .replace(/\u2028/g, '\\u2028')
      .replace(/\u2029/g, '\\u2029');
  }

  function cleanCode(value) {
    var s = String(value == null ? '' : value).replace(/[^\w .-]+/g, ' ').replace(/\s+/g, ' ').trim();
    return (s || 'Reader1').slice(0, 40);
  }

  function computeWindowSteps(currentStep, radius, maxStep) {
    var maxS = maxStep || (getPowerUp() ? 16 : 10);
    var r = Math.max(0, Math.min(2, Math.round(Number(radius == null ? 1 : radius) || 0)));
    var cur = Math.max(1, Math.min(maxS, Math.round(Number(currentStep) || 1)));
    var lo = Math.max(1, cur - r);
    var hi = Math.min(maxS, cur + r);
    if (hi - lo < r * 2) {
      if (lo === 1) hi = Math.min(maxS, 1 + r * 2);
      else if (hi === maxS) lo = Math.max(1, maxS - r * 2);
    }
    var out = [];
    for (var s = lo; s <= hi; s += 1) out.push(s);
    return out;
  }

  function getPowerUp() {
    if (root && root.AlloReadingPathwayPowerUp) return root.AlloReadingPathwayPowerUp;
    if (typeof require === 'function') {
      try { return require('./packets_pathway_powerup.js'); } catch (_) {}
    }
    return null;
  }

  function getDeepBanks() {
    if (root && root.AlloReadingPathwayDeepBanks) return root.AlloReadingPathwayDeepBanks;
    if (typeof require === 'function') {
      try { return require('./packets_pathway_deep_banks.js'); } catch (_) {}
    }
    return null;
  }

  function getGenerators() {
    if (root && root.AlloReadingPathwayGenerators) return root.AlloReadingPathwayGenerators;
    if (typeof require === 'function') {
      try { return require('./packets_pathway_generators.js'); } catch (_) {}
    }
    return null;
  }

  function bookWord(token) {
    return String(token || '').replace(/[^a-zA-Z'-]/g, '').toLowerCase();
  }

  // A download is a snapshot of this learner's steps only. Never include a
  // whole four-book recording group, unrelated words or an external media URL.
  function collectReadingActivities(steps, opts) {
    var library = root && root.AlloReadingPathwayMiniBooks;
    var expanded = root && root.AlloReadingPathwayExpandedModes;
    if (typeof require === 'function') {
      if (!library) { try { library = require('./packets_pathway_minibooks.js'); } catch (_) {} }
      if (!expanded) { try { expanded = require('./packets_pathway_expanded_modes.js'); } catch (_) {} }
    }
    var books = {}, pictures = {}, illustrations = {}, words = Object.create(null);
    var pictureAudio = { words: {}, lines: {}, sounds: {} };
    var requireAudio = !!opts.requireActivityAudio;
    function recording(uri) {
      if (typeof uri === 'string' && /^data:audio\/mpeg;base64,[a-zA-Z0-9+/]+=*$/.test(uri)) return uri;
      if (requireAudio) throw new Error('Reading activity audio is incomplete.');
      return '';
    }
    function pictureClip(group, key) {
      if (!key || pictureAudio[group][key]) return;
      var bank = opts.pictureAudio && opts.pictureAudio[group];
      var uri = recording(bank && bank[key]);
      if (uri) pictureAudio[group][key] = uri;
    }
    steps.forEach(function (step) {
      var book = library && library.getMiniBook(step);
      if (requireAudio && (!book || (step <= 2 && !expanded))) throw new Error('Reading activities are incomplete.');
      if (book) {
        var range = 1 + 4 * Math.floor((step - 1) / 4);
        var group = opts.bookAudio && opts.bookAudio[range];
        var takes = group && group.books && group.books[step];
        books[step] = { title: book.title, focus: book.patternFocus,
          guide: library.getReadingGuide ? library.getReadingGuide(step) : null, pages: book.pages.map(function (page, index) {
          var item = { text: page.text, scene: page.scene, focusWords: page.focusWords || [] };
          illustrations[page.scene] = library.BOOK_SCENES[page.scene];
          var tokens = page.text.split(/\s+/).filter(Boolean);
          var take = takes && takes[index];
          var valid = take && take.text === page.text && Array.isArray(take.marks) && take.marks.length === tokens.length &&
            take.marks.every(function (t, n) { return Number.isFinite(t) && t >= 0 && (!n || t >= take.marks[n - 1]); });
          var src = recording(valid && take.src);
          if (src) { item.src = src; item.marks = take.marks.slice(); }
          tokens.forEach(function (token) {
            var word = bookWord(token);
            if (!word || words[word]) return;
            var clip = recording(group && group.words && group.words[word]);
            if (clip) words[word] = clip;
          });
          return item;
        }) };
      }
      pictures[step] = expanded ? expanded.PICTURE_SOUND_ITEMS.filter(function (it) { return it.step === step; }) : [];
      pictures[step].forEach(function (it) {
        var cues = it.listening;
        [it.prompt, it.microLesson.checkPrompt].forEach(function (line) { pictureClip('lines', line); });
        [cues.model, cues.example, cues.check, cues.transfer].concat(Object.keys(cues.compare).map(function (word) {
          return cues.compare[word];
        })).forEach(function (parts) {
          parts.forEach(function (part) { pictureClip(part[0], part[1]); });
        });
        it.pictureChoices.concat(it.guidedPictureChoices, it.microLesson.checkChoices, [it.anchorWord, it.microLesson.checkStimulus]).forEach(function (word) {
          illustrations[word] = expanded.PICTURE_SPECS[word];
          pictureClip('words', word);
        });
      });
    });
    return { books: books, bookWords: words, illustrations: illustrations, pictures: pictures, pictureAudio: pictureAudio };
  }

  // Shared by the teacher kit, the planner and Guided Reading. A step
  // number is the only input that can determine the name of an audio file.
  function stepMedia(step) {
    if (!Number.isInteger(step) || step < 1 || step > 16) throw Error('Choose a Guided Reading step.');
    function two(n) { return String(n).padStart(2, '0'); }
    var folder = 'packets_pathway_book_audio/', group = 1 + 4 * Math.floor((step - 1) / 4);
    var lesson = 'lesson_' + two(step);
    return {
      group: group, lesson: lesson,
      practiceFile: folder + lesson + '.js',
      checkFile: folder + 'checks_' + two(step) + '.js',
      bookFile: folder + 'steps_' + two(group) + '_' + two(group + 3) + '.js',
      pictureFile: step <= 2 ? 'packets_pathway_picture_audio.js' : ''
    };
  }

  function practiceTracks(items, warmup, options) {
    var clips = Object.create(null);
    if (!options.practiceAudio && !options.requirePracticeAudio) return clips;
    function include(it, step) {
      if (!it || it.pictureChoices) return;
      var bank = options.practiceAudio && options.practiceAudio[step];
      narration.clips(it, true).forEach(function (part) {
        var id = narration.id(part);
        if (clips[id]) return;
        var src = bank && bank[id];
        if (typeof src === 'string' && /^data:audio\/mpeg;base64,[a-zA-Z0-9+/]+=*$/.test(src)) clips[id] = src;
        else if (options.requirePracticeAudio) throw Error('Question audio is incomplete for Step ' + step + '.');
      });
    }
    items.forEach(function (it) { include(it, it.step); });
    Object.keys(warmup).forEach(function (s) { warmup[s].forEach(function (it) { include(it, s); }); });
    return clips;
  }

  function buildPayload(options) {
    var opts = options || {};
    var bank = getBank();
    if (!bank) throw new Error('AlloReadingPathwayBank is required.');
    var deep = getDeepBanks();
    var gen = getGenerators();
    var pu = getPowerUp();
    if (!pu && Number(opts.currentStep) > bank.MILESTONES.length) throw new Error('Load the upper reading steps before making this packet.');
    var all = bank.MILESTONES.concat(pu ? pu.POWERUP_MILESTONES : []);
    var steps = computeWindowSteps(opts.currentStep || 1, opts.radius == null ? 1 : opts.radius, all.length);
    var milestones = steps.map(function (s) { return all[s - 1]; });
    var items = [];
    var capstones = [];
    var storyForms = {};
    var checkAudio = {};
    var reading = collectReadingActivities(steps, opts);
    var rules = {};
    var schoolMode = opts.schoolMode !== false;
    steps.forEach(function (s) { rules[s] = bank.stepRule(s); });
    steps.forEach(function (s) {
      var anchors = s <= bank.MILESTONES.length ? bank.getItemsForStep(s) :
        pu.POWERUP_ITEMS.filter(function (it) { return it.step === s; });
      // Start with a listening task in the first two steps. Vary the skill
      // before the next picture so a step cannot finish on picture matches alone.
      var pictures = reading.pictures[s];
      for (var i = 0; i < Math.max(pictures.length, anchors.length); ++i) {
        if (pictures[i]) items.push(pictures[i]);
        if (anchors[i]) items.push(anchors[i]);
      }
      if (deep) {
        if (deep.getReadingPairs) items = items.concat(deep.getReadingPairs(s));
        (deep.FLUENCY_ITEMS || []).filter(function (it) { return it.step === s; }).slice(0, 4).forEach(function (it) { items.push(it); });
        (deep.VOCAB_ITEMS || []).filter(function (it) { return it.step === s; }).slice(0, 4).forEach(function (it) { items.push(it); });
      }
      items = items.concat(bank.getSchoolItems(s));
      if (schoolMode) items = items.concat(bank.schoolAlternates(s, items));
      if (gen && typeof gen.getCapstonesForStep === 'function') {
        var forms = gen.getCapstonesForStep(s).filter(function (cap) { return cap.step === s; });
        if (!forms.length) return;
        capstones.push(forms[0]);
        storyForms[s] = forms;
        var source = opts.checkAudio && opts.checkAudio[s];
        if (!source) return;
        var clips = {};
        var complete = true;
        function include(line) {
          var takes = source[line];
          if (!Array.isArray(takes) || !takes.length || !takes.every(function (v) {
            return typeof v === 'string' && /^data:audio\/mpeg;base64,[a-zA-Z0-9+/]+=*$/.test(v);
          })) complete = false;
          else clips[line] = takes.slice();
        }
        forms.forEach(function (cap) {
          cap.sentences.forEach(include);
          cap.questions.forEach(function (q) {
            include(q.prompt);
            (q.choices || []).forEach(include);
          });
        });
        if (complete) checkAudio[s] = clips;
      }
    });
    if (schoolMode) steps.forEach(function (s) {
      if (!storyForms[s] || !rules[s].strands.every(function (key) {
        return items.filter(function (it) { return it.step === s && it.strand === key; }).length >= rules[s].perStrand;
      })) throw new Error('The reading or Story Check materials for Step ' + s + ' are missing. Reload the full page to make a school packet.');
    });
    var prepared = items.map(bank.preparePracticeItem);
    var artBank = root && root.AlloReadingPathwayExpandedModes;
    if (!artBank && typeof require === 'function') {
      try { artBank = require('./packets_pathway_expanded_modes.js'); } catch (_) {}
    }
    if (artBank && artBank.PICTURE_SPECS) prepared.forEach(function (it) {
      var m = narration.model(it);
      var illustration = m && (m.context ? m.picture : m.word);
      if (illustration && artBank.PICTURE_SPECS[illustration]) reading.illustrations[illustration] = artBank.PICTURE_SPECS[illustration];
      if (!it.pictureChoices && narration.listeningTask(it) && it.choices.every(function (w) { return artBank.PICTURE_SPECS[w]; })) {
        it.choices.forEach(function (w) { reading.illustrations[w] = artBank.PICTURE_SPECS[w]; });
      }
    });
    var warmup = steps.reduce(function (map, step) { map[step] = bank.getWarmUpCards(step); return map; }, {});
    return {
      format: 'alloflow-pathway-window/1',
      contentVersion: bank.VERSION, schoolMode: schoolMode, rules: rules,
      learnerCode: cleanCode(opts.learnerCode),
      startStep: Math.max(steps[0], Math.min(steps[steps.length - 1], Math.round(Number(opts.currentStep) || steps[0]))),
      windowSteps: steps,
      skin: opts.skin === 'cards' ? 'cards' : 'cottage',
      zenMode: Boolean(opts.zenMode),
      untimedMode: Boolean(opts.untimedMode),
      milestones: milestones,
      strands: bank.STRANDS,
      items: prepared,
      warmUpCards: warmup,
      practiceAudio: practiceTracks(prepared, warmup, opts),
      capstones: capstones,
      storyForms: storyForms,
      checkAudio: checkAudio,
      books: reading.books,
      bookWords: reading.bookWords,
      illustrations: reading.illustrations,
      pictureAudio: reading.pictureAudio,
      maxMicroLessonCycles: 2,
      disclaimer: 'Informal reading practice file — not a standardized test or school grade. Works completely offline with no account.',
    };
  }

  // Shared between the live pathway and standalone files. Keep this
  // function self-contained so the same controls work without a network.
  // The online lesson, the single-file player and the audio builder share
  // these recipes. A displayed symbol is never a text-to-speech instruction.
  function readingNarration() {
    var story = {
      "Which word in the story has 3 sounds: /b/ /u/ /g/?": [
        "Which word in the story has these three sounds?",
        "b",
        "u",
        "g"
      ],
      "Which word from the story has short /u/?": [
        "Which word from the story has the short vowel sound in sun?",
        "u"
      ],
      "Which word from the story starts with digraph /sh/?": [
        "Which word from the story starts with the same sound as shell?",
        "sh"
      ],
      "Which word uses silent e to make long /i/?": [
        "Which word uses silent e to make the long vowel sound in kite?",
        "ie"
      ],
      "Which word has an r-controlled /ar/ sound?": [
        "Which word has the same vowel sound as car?",
        "ar"
      ],
      "Using word parts (port = carry, -able = able to), what does PORTABLE tell us about the lanterns?": [
        "Port means carry, and able means able to. What does portable tell us about the lanterns?"
      ]
    };
    var vowels = { a: 'ay', e: 'ee', i: 'ie', o: 'oa', u: 'ue' };
    var mapped = {
      c: ['k'], igh: ['ie'], uh: ['schwa'], wood: ['oo_short'], yoo: ['ue'],
      kw: ['k','w'], ks: ['k','s'], pl: ['p','l'], cl: ['k','l'],
      ot: ['o','t'], ag: ['a','g'], ul: ['schwa','l'], at: ['a','t'], ig: ['i','g'], op: ['o','p'], awl: ['aw','l'], uf: ['u','f']
    };
    function soundKeys(raw) {
      var keys = [];
      String(raw || '').replace(/(^|[^a-zA-Z])\/([a-z]{1,8})\//gi, function (_, lead, code, offset, text) {
        code = code.toLowerCase();
        var prefix = text.slice(Math.max(0, offset - 10), offset);
        if (/\blong\s*$/i.test(prefix) && vowels[code]) code = vowels[code];
        if (code === 'oo' && /short|book|foot|wood/i.test(raw)) code = 'oo_short';
        keys = keys.concat(mapped[code] || [code]);
        return _;
      });
      return keys;
    }
    function display(text) {
      return String(text || '')
        .replace(/([A-Z])\s+\/\s+([a-z])\s+->/g, '$1 $2 →')
        .replace(/\/mmm-aaa-p\//gi, 'the sounds in map')
        .replace(/\/sss-iii-t\//gi, 'the sounds in sit')
        .replace(/([a-z]+)\s+\(\/[a-z]+\/\)/gi, '$1')
        .replace(/(^|[^a-zA-Z])\/([a-z]{1,8})\//gi, '$1$2');
    }
    function soundOption(text) {
      return /^(?:short |long )?\/[a-z]+\/$/i.test(String(text || '').trim());
    }
    function line(raw) {
      var text = display(raw).replace(/\s*<->\s*/g, ' is the opposite of ').replace(/\/mmm-aaa-p\//gi, 'the three sounds').replace(/\[([^\]]+)\]/g, '$1')
        .replace(/[“”"]/g, '').replace(/’/g, "'")
        .replace(/\b[A-Z]{2,}\b/g, function (s) { return s.toLowerCase(); })
        .replace(/_+/g, ' blank ').replace(/\s*[·|]\s*/g, ', ')
        .replace(/(^|[a-z])\/(?=[a-z])/ig, '$1 or ').replace(/\s+\/\s+/g, ', ')
        .replace(/\s*(?:->|→)\s*/g, ' becomes ').replace(/\s*\+\s*/g, ' plus ')
        .replace(/\s+([.,!?])/g, '$1').replace(/\s+/g, ' ').trim();
      return text;
    }
    function parts(keys) { return keys.map(function (key) { return ['sounds', key]; }); }
    function say(t) { return ['lines', line(t)]; }
    function word(t) { return ['words', t.toLowerCase().trim()]; }
    function label(t) {
      var text = String(t || '').trim();
      if (!text) return [];
      var punctuation = { ',': 'Comma', '.': 'Period', '!': 'Exclamation point', '?': 'Question mark', ';': 'Semicolon', ':': 'Colon', '-': 'Hyphen', '—': 'Dash', "'": 'Apostrophe', '’': 'Apostrophe' };
      if (Object.prototype.hasOwnProperty.call(punctuation, text)) return [say(punctuation[text])];
      if (soundOption(text)) return parts(soundKeys(text));
      if (/^[a-z]$/i.test(text)) return [['letters', text.toLowerCase()]];
      if (/^[a-z]{2,25}$/i.test(text)) return [word(text)];
      return [say(text)].concat(parts(soundKeys(text)));

    }
    function question(raw) {
      var t = String(raw || '').trim(), keys = soundKeys(t), match;
      if (!t) return [];
      if (Object.prototype.hasOwnProperty.call(story, t)) return [say(story[t][0])].concat(parts(story[t].slice(1)));
      if ((match = /^Tap between the letters to split ([A-Z]+) into (\d+) syllables\.$/.exec(t))) {
        return [say('Listen to the word.'), word(match[1]), say('Tap between the letters to split it into ' + match[2] + ' syllables.')];
      }
      if ((match = /^What does ([A-Z]+) mean in this sentence\?$/.exec(t))) {
        return [say('Listen to the word.'), word(match[1]), say('What does it mean in this sentence?')];
      }
      if (!keys.length) return [say(t)];
      if (/^Blend/i.test(t)) return [say('Listen to the sounds. Blend them into a word.')].concat(parts(keys));
      if (/^Which word (?:has|starts with all) (?:the |5 |three )?sounds?[: ]*\//.test(t) || /^Which word has \//.test(t) && keys.length >= 3) {
        return [say('Which word has these sounds?')].concat(parts(keys));
      }
      if (/^Which spelling keeps both sounds/.test(t)) return [say('Which spelling keeps both sounds at the end of this word?')].concat(parts(keys));
      if (/^Spell the word for moving/.test(t)) return [say('Spell the word for moving on a track.')].concat(parts(keys));
      if (/^Spell the dirt/.test(t)) return [say('Spell the dirt where plants grow.')].concat(parts(keys));
      if (/^Spell .*a pair/.test(t)) return [say('Spell the word for a pair that goes together.')].concat(parts(keys));
      if (/^(Choose the (usual |right )?spelling (for|of)|Which spelling matches|Spell) \//.test(t)) {
        return [say('Choose the spelling that matches these sounds.')].concat(parts(keys));
      }
      if ((match = /^(?:Start with (\w+)\. Change (?:the vowel )?\/\w+\/ to|Change \/\w+\/ in (\w+) to)/.exec(t))) {
        return [say('Start with ' + (match[1] || match[2]) + '. Change this sound.'), ['sounds', keys[0]],
          say('To this sound.'), ['sounds', keys[1]], say('What is the new word?')];
      }
      if (/^Change the first sound in TIP/.test(t)) return [say('Change the first sound in tip to this sound.')].concat(parts(keys));
      if (/^Which word begins with the same \//.test(t)) {
        return [say(t.replace(/same \/\w+\/ sound/, 'same sound'))].concat(parts(keys));
      }
      if (/starts with .* and ends with|begins with .* and ends with/.test(t)) {
        return [say('Which word starts with this sound?'), ['sounds', keys[0]],
          say('And ends with this sound?'), ['sounds', keys[1]]];
      }
      if (/^Sort each word into its starting sound/.test(t)) return [say('Sort each word by its first sound. Listen to both sounds.')].concat(parts(keys));
      if (/^Sort each word: does C or G/.test(t)) return [say('Is the sound soft?'), ['sounds','s'], ['sounds','j'], say('Or hard?'), ['sounds','k'], ['sounds','g']];
      if (/^Why does the C in CITY/.test(t)) return [say('Why does the first letter in city make this sound?'), ['sounds','s'], say('Instead of this sound?'), ['sounds','k']];
      if (/^Which word (begins|starts) with both|^Which word keeps BOTH/.test(t)) return [say('Which word starts with both of these sounds?')].concat(parts(keys));
      if (/^Which word ends with an \//.test(t)) return [say('Which word ends with these two sounds?')].concat(parts(keys));
      if (/^Which word starts with all three/.test(t)) return [say('Which word starts with these three sounds?')].concat(parts(keys));
      if (/^Which word contains the r-controlled/.test(t)) return [say('Which word has the same vowel sound as car?')].concat(parts(keys));
      if (/^Which three vowel-r/.test(t)) return [say('Which three vowel and R teams share this sound?')].concat(parts(keys));
      if (/^Choose the word spelled with/.test(t)) return [say('Which word has this sound after a short i?'), ['sounds','k']];
      if (/^Spell the word that ends in/.test(t)) return [say('Spell the word ending in this sound after a short e.'), ['sounds','j']];
      if (/^In which word does the first letter/.test(t)) return [say('In which word does the first letter make this sound?')].concat(parts(keys));
      // A known anchor protects the meaning of a short or long vowel. The
      // actual target sound follows even when the spelling has many readings.
      var focus = t.replace(/short \/(.)\//ig, 'short $1').replace(/long \/(.)\//ig, 'long $1')
        .replace(/\bAI\b/g, 'A I').replace(/\bOU\b/g, 'O U').replace(/\bOI\b/g, 'O I').replace(/\bAW\b/g, 'A W')
        .replace(/the \/\w+\/ (sound|team|chunk)/g, 'this sound')
        .replace(/digraph \/\w+\//g, 'this two-letter sound')
        .replace(/an \/\w+\/ sound/g, 'this sound')
        .replace(/the \/\w+\/ digraph/g, 'this two-letter sound')
        .replace(/soft \/\w+\/ sound/g, 'soft sound')
        .replace(/\/[a-z]+\//g, 'this sound');
      return [say(focus)].concat(parts(keys));
    }
    function printed(raw) {
      var keys = soundKeys(raw);
      if (keys.length >= 3 && /^(?:Which|Choose|Blend|Spell)/.test(raw)) return question(raw)[0][1];
      if (Object.prototype.hasOwnProperty.call(story, raw) && keys.length) return story[raw][0];
      return display(raw);
    }
    function evidence(task) {
      return question(task.prompt).concat([say(task.lines.join(' '))]);
    }
    function change(rung) {
      // Use the same two cues for consonants, short/long vowels and blends.
      // A blend has two clips on each side of the change.
      if (!rung || !rung.word) return [];
      var pair = String(rung.clue || '').split(/\s+to\s+/i);
      if (pair.length !== 2) return [];
      var from = soundKeys(pair[0]), to = soundKeys(pair[1]);
      if (!from.length || !to.length) return [];
      return [say('Start with this word.'), word(rung.word), say('Change this sound.')]
        .concat(parts(from), [say('To this sound.')], parts(to));
    }
    function correctChange(rung, choice) {
      if (!rung || !rung.options || rung.options.indexOf(choice) < 0 || choice === rung.targetWord) return [];
      return [say('You chose this word.'), word(choice)].concat(change(rung), [say('Blend it together.'), word(rung.targetWord)]);
    }
    // Spelling groups are instructional examples, never a pronunciation
    // guess. Each group points to a sound-bank key. A dash means silent.
    var spellings = {
      cat: 'c:k a t',
      fin: 'f i n',
      pen: 'p e n',
      fish: 'f i sh',
      bat: 'b a t',
      top: 't o p',
      sat: 's a t',
      net: 'n e t',
      bus: 'b u s',
      ham: 'h a m',
      lid: 'l i d',
      rug: 'r u g',
      pot: 'p o t',
      tub: 't u b',
      sun: 's u n',
      cake: 'c:k a:ay k e:-',
      bug: 'b u g',
      moon: 'm oo n',
      tiger: 't i:ie g er',
      map: 'm a p',
      sit: 's i t',
      dog: 'd o g',
      fan: 'f a n',
      peg: 'p e g',
      log: 'l o g',
      mud: 'm u d',
      van: 'v a n',
      hat: 'h a t',
      hop: 'h o p',
      pin: 'p i n',
      cub: 'c:k u b',
      web: 'w e b',
      bed: 'b e d',
      ship: 'sh i p',
      path: 'p a th',
      duck: 'd u ck:k',
      ring: 'r i ng',
      bell: 'b e ll:l',
      whale: 'wh a:ay l e:-',
      frog: 'f r o g',
      lamp: 'l a m p',
      plant: 'p l a n t',
      strap: 's t r a p',
      bench: 'b e n ch',
      cape: 'c:k a:ay p e:-',
      kite: 'k i:ie t e:-',
      rope: 'r o:oa p e:-',
      cube: 'c:k u:ue b e:-',
      stone: 's t o:oa n e:-',
      make: 'm a:ay k e:-',
      rain: 'r ai:ay n',
      leaf: 'l ea:ee f',
      boat: 'b oa t',
      star: 's t ar',
      horn: 'h or n',
      fern: 'f er n',
      cloud: 'c:k l ou:ow d',
      coin: 'c:k oi:oy n',
      light: 'l igh:ie t',
      bridge: 'b r i dge:j',
      knot: 'k:- n o t',
      city: 'c:s i t y:ee',
      hawk: 'h aw k',
      pig: 'p i g',
      cup: 'c:k u p',
      chat: 'ch a t',
      thin: 'th i n',
      clap: 'c:k l a p',
      spin: 's p i n',
      stop: 's t o p',
      home: 'h o:oa m e:-',
      flute: 'f l u:oo t e:-',
      play: 'p l ay',
      seed: 's ee d',
      fork: 'f or k'
    };
    var examples = {
      pa_rhyme_cat: ['cat', 'Listen to the two words. Which sounds match at the end?', 'hat'],
      pa_rhyme_bug: ['bug', 'Listen to the two words. Which sounds match at the end?', 'rug'],
      pa_rhyme_hop: ['hop', 'Listen to the two words. Which sounds match at the end?', 'mop'],
      pa_rhyme_pen: ['pen', 'Listen to the two words. Which sounds match at the end?', 'ten'],
      pa_rhyme_fin: ['fin', 'Listen to the two words. Which sounds match at the end?', 'pin'],
      pa_rhyme_log: ['log', 'Listen to the two words. Which sounds match at the end?', 'fog'],
      pa_init_sun: ['sun', 'Listen to the first sound.', 0],
      pa_init_map: ['map', 'Listen to the first sound.', 0],
      pa_init_fish: ['fish', 'Listen to the first sound.', 0],
      pa_init_dog: ['dog', 'Listen to the first sound.', 0],
      pa_init_bat: ['bat', 'Listen to the first sound.', 0],
      pa_init_top: ['top', 'Listen to the first sound.', 0],
      pa_blend_sat: ['sat', 'Listen to the sounds. Then put them together.'],
      pa_blend_pig: ['pig', 'Listen to the sounds. Then put them together.'],
      s2_blend_map: ['map', 'Listen to the sounds. Then put them together.'],
      s2_blend_sit: ['sit', 'Listen to the sounds. Then put them together.'],
      s2_blend_dog: ['dog', 'Listen to the sounds. Then put them together.'],
      s2_blend_sun: ['sun', 'Listen to the sounds. Then put them together.'],
      s2_blend_bed: ['bed', 'Listen to the sounds. Then put them together.'],
      s2_blend_fin: ['fin', 'Listen to the sounds. Then put them together.'],
      s2_blend_cup: ['cup', 'Listen to the sounds. Then put them together.'],
      s2_blend_net: ['net', 'Listen to the sounds. Then put them together.'],
      s2_end_bus: ['bus', 'Listen to the end.', 2],
      s2_end_ham: ['ham', 'Listen to the end.', 2],
      s2_end_lid: ['lid', 'Listen to the end.', 2],
      s2_end_rug: ['rug', 'Listen to the end.', 2],
      s2_mid_cat: ['cat', 'Listen to the middle sound.', 1],
      s2_mid_pig: ['pig', 'Listen to the middle sound.', 1],
      s2_mid_pot: ['pot', 'Listen to the middle sound.', 1],
      s2_mid_tub: ['tub', 'Listen to the middle sound.', 1],
      s1_01: ['sun', 'Say sun, then fun. Listen to the part that rhymes.', 'fun'],
      s1_02: ['cake', 'Say cake, then lake. Listen for the matching ending.', 'lake'],
      s1_03: ['bug', 'Listen to the middle of bug and bag. Their vowels are different.', 'bag'],
      s1_07: ['moon', 'Put your lips together and hum the first sound in moon.', 0],
      s1_08: ['tiger', 'Feel the quick first sound in tiger.', 0],
      s2_01: ['map', 'Slide these three sounds together.'],
      s2_02: ['sit', 'Listen for the short vowel in the middle. Blend all three sounds.'],
      s2_03: ['bug', 'Say bug slowly. Listen to the very last sound.', 2],
      s2_04: ['dog', 'Tap once for each sound you hear.'],
      s2_05: ['fan', 'Listen to the middle of fan. It has the first sound in apple.', 1],
      s2_06: ['peg', 'Listen to the middle of peg. It has the first sound in egg.', 1],
      s2_07: ['log', 'Listen to the middle sound in log.', 1],
      s2_08: ['mud', 'Listen to the middle of mud. It has the first sound in up.', 1],
      s2_09: ['van', 'Feel the buzz at the start of van.', 0],
      s2_10: ['hat', 'Keep the ending of cat. Change only the first sound.'],
      s3_01: ['hop', 'Listen for the middle sound in hop.', 1],
      s3_02: ['pin', 'Keep the first and last sounds in pan. Only the vowel changes.'],
      s3_03: ['cub', 'Touch each spelling as you say the sound.'],
      s3_04: ['web', 'Blend the three sounds. Listen closely to the last one.'],
      s3_05: ['bed', 'Say the first sound. Blend to the last sound.'],
      s4_01: ['ship', 'Two letters work together at the start of ship.', 0],
      s4_02: ['path', 'Two letters spell the last sound in path.', 2],
      s4_03: ['duck', 'The last two letters in duck spell one sound.', 2],
      s4_04: ['ring', 'Hum the last sound in ring.', 2],
      s4_05: ['bell', 'Listen for just one sound at the end of bell, even with two letters.', 2],
      s4_06: ['whale', 'Listen for the first sound in whale. Two letters spell it.', 0],
      s5_01: ['frog', 'Keep both sounds at the start of frog.'],
      s5_02: ['lamp', 'Keep both sounds at the end of lamp.'],
      s5_03: ['plant', 'Listen for two sounds before the vowel and two after it.'],
      s5_04: ['strap', 'Hear all three sounds before the vowel.'],
      s5_05: ['bench', 'Listen for both sounds after the vowel.'],
      s6_01: ['cape', 'The final letter is silent. Listen to the long vowel in cape.', 1],
      s6_02: ['kite', 'The final letter is silent. Listen to the long vowel in kite.', 1],
      s6_03: ['rope', 'Listen for the vowel in rope. The final letter is silent.', 1],
      s6_04: ['cube', 'The final letter is silent. Listen to the vowel in cube.', 1],
      s6_05: ['stone', 'Keep both sounds at the start. Leave the last letter quiet.'],
      s6_06: ['make', 'Find the silent letter at the end. Drop it before adding a vowel ending.'],
      s7_01: ['rain', 'Two vowels work together in rain.', 1],
      s7_02: ['leaf', 'Listen to the vowel team in leaf.', 1],
      s7_03: ['boat', 'Listen to the vowel team in boat.', 1],
      s7_04: ['star', 'Listen for the last sound in star.', 2],
      s7_05: ['horn', 'Listen for the vowel and the letter R together.', 1],
      s7_06: ['fern', 'Listen for the vowel sound that fern, bird and turn share.', 1],
      s8_01: ['cloud', 'Listen to the vowel team inside cloud.', 2],
      s8_02: ['coin', 'Listen to the vowel team in coin.', 1],
      s8_03: ['light', 'Three letters spell the middle sound in light.', 1],
      s8_04: ['bridge', 'The last three letters spell one sound in bridge.', 3],
      s8_05: ['knot', 'Skip the first letter in knot. Listen for the first sound you can hear.', 1],
      s8_06: ['city', 'Notice the first sound in city. Look at the letter that follows it.', 0],
      s8_07: ['hawk', 'Two letters spell the vowel sound in hawk.', 1]
    };
    var wordParts = {
      apple: ['ap ple', 'Say apple slowly. Clap two beats.'],
      sun: ['sun', 'Say sun. Clap one beat.'],
      banana: ['ba na na', 'Say banana slowly. Clap three beats.'],
      rabbit: ['rab bit', 'Say rabbit slowly. Clap two beats.'],
      basket: ['bas ket', 'Clap each beat as you say basket.'],
      umbrella: ['um brel la', 'Say umbrella slowly. Clap three beats.'],
      pancake: ['pan cake', 'Say the first word and the second word. Then put them together.'],
      sunset: ['sun set', 'Say the two small words in sunset. Spell each part.'],
      table: ['ta ble', 'Listen for two beats in table. The last three letters stay together.'],
      replay: ['re play', 'In replay, the first part means again. Add it to play.'],
      helpful: ['help ful', 'Find the base word help. The ending has just one final letter L.']
    };
    var firstWords = { s1_04: 'basket', s1_05: 'umbrella', s1_06: 'pancake',
      pa_syl_apple: 'apple', pa_syl_sun: 'sun', pa_syl_banana: 'banana', pa_syl_rabbit: 'rabbit' };
    function model(it) {
      if (!it) return null;
      // The first pass still says "blank". Only a worked example may
      // restore the word. Model it in a sentence, since stress varies in
      // words like "separate", "contrast", "minute" and "does".
      if ((it.source === 'deep_fluency' || /^flu_s/.test(it.originalId || '')) &&
          it.heartPart && it.targetWord && it.stimulus) {
        var phrase = it.stimulus.split('___');
        var pos = it.targetWord.indexOf(it.heartPart);
        if (phrase.length === 2 && pos !== -1) {
          var printedWord = phrase[0] ? it.targetWord : it.targetWord.charAt(0).toUpperCase() + it.targetWord.slice(1);
          return { word: it.targetWord, printedWord: printedWord, tiles: [], cue: it.guidedHint,
            context: phrase, picture: it.sentencePicture || '', start: pos,
            heart: printedWord.slice(pos, pos + it.heartPart.length), sound: it.heartSound || '',
            sentence: line(phrase[0] + printedWord + phrase[1]) };
        }
      }
      var example = Object.prototype.hasOwnProperty.call(examples, it.id) ? examples[it.id] : null;
      var isSpelling = it.itemType === 'audio_dictation_spell';
      var rotating = (it.source === 'cat_pool' || it.source === 'wordlist_bank') && typeof it.soundSpelling === 'string' && it.soundSpelling;
      var text = isSpelling || rotating ? it.targetWord : example ? example[0] : firstWords[it.id];
      if (!text || typeof text !== 'string') return null;
      var chunks = (firstWords[it.id] || (isSpelling && it.step >= 9)) ? wordParts[text] : null;
      if (Array.isArray(chunks)) return { word: text, cue: chunks[1], parts: chunks[0].split(' '), tiles: [] };
      if (!rotating && !Object.prototype.hasOwnProperty.call(spellings, text)) return null;
      var tiles = (rotating || spellings[text]).split(' ').map(function (piece) {
        var pair = piece.split(':');
        return { spelling: pair[0], key: pair[1] === '-' ? '' : (pair[1] || pair[0]) };
      });
      var help = example ? example[1] : it.step === 6
        ? 'Match the sounds to the letters. Add the silent letter last.'
        : 'Listen to each sound. Spell the word from left to right.';
      return { word: text, cue: help, tiles: tiles, focus: example ? example[2] : null };
    }
    function soundSequence(m) {
      return m.tiles.filter(function (t) { return !!t.key; }).map(function (t) { return ['sounds', t.key]; });
    }
    function hearModel(m) {
      if (m.context) {
        var spoken = [say(m.sentence)];
        if (m.sound) spoken.push(say('Now listen for this sound.'), ['sounds', m.sound]);
        return spoken;
      }
      var parts = [say(m.cue)];
      if (m.parts) {
        if (m.word === 'pancake' || m.word === 'sunset') parts.push(word(m.parts[0]), word(m.parts[1]));
        return parts.concat([word(m.word)]);
      }
      if (typeof m.focus === 'string') return parts.concat([word(m.word), word(m.focus)]);
      if (typeof m.focus === 'number') return parts.concat([word(m.word), ['sounds', m.tiles[m.focus].key]]);
      return parts.concat(soundSequence(m), [word(m.word)]);
    }
    // Directions can supply a sound. Do not supply it when identifying
    // that sound, counting the beats or choosing the spelling IS the task.
    function auditory(it, phase) {
      if (!it) return false;
      var check = phase === 'micro_lesson';
      if (check) {
        var ml = it.microLesson || {};
        return !ml.checkChange && (/^How many (?:syllable )?(beats|sounds)/i.test(ml.checkPrompt) ||
          /^(?:change|start with|spell|blend|put .*together)/i.test(ml.checkPrompt) ||
          /^(?:[a-z]+\s*)?\(\/[a-z]+\/\)$/i.test(ml.checkStimulus) || soundKeys(ml.checkPrompt).length >= 2 ||
          /^(?:what is the last sound|which letter starts)/i.test(ml.checkPrompt));
      }
      return /^(?:pl_2a|pl_2b|pl_5a|pl_7b|s1_0[4-8]|s2_0[1-4]|s2_09|s2_10|s3_02|s8_03|s8_06|pa_syl_.+|pa_blend_.+|s2_(?:blend|mid|end)_.+)$/.test(it.id) ||
        (/^recheck_|^extend_/.test(it.id) && /^(?:how many .*beats|blend|join these sounds)/i.test(it.prompt));
    }
    // Only independent listening activities can hide print. Spelling,
    // letter selection, reading passages and worked examples need their text.
    function listeningTask(it) {
      if (!it || it.step > 2 || !Array.isArray(it.choices)) return '';
      if (it.pictureChoices) return it.soundTask === 'rhyme' ? 'Which picture rhymes?' :
        it.soundTask === 'middle' ? 'Which picture has the same middle sound?' : 'Which picture starts with the same sound?';
      if (it.itemType && it.itemType !== 'mc') return '';
      if (it.strand !== 'phonological' && !/^short_vowel_[aeiou]$/.test(it.skillCode)) return '';
      if (it.skillCode === 'rhyme_odd') return 'Which word does not rhyme?';
      if (/^rhyme/.test(it.skillCode)) return 'Which word rhymes?';
      if (it.skillCode === 'syllable_count') return 'How many beats do you hear?';
      if (it.skillCode === 'segment_count') return 'How many sounds do you hear?';
      if (it.skillCode === 'initial_sound') return 'Which word starts with the same sound?';
      if (it.skillCode === 'final_sound') return 'What sound comes last?';
      if (it.skillCode === 'sound_swap_start') return 'Change the first sound. What word do you hear?';
      if (/^short_vowel_/.test(it.skillCode)) return 'Which word has the same vowel sound?';
      if (/blend/.test(it.skillCode)) return 'Put the sounds together. Which word do you hear?';
      return 'Listen to the question and choose an answer.';
    }
    function shown(it, phase, audio) {
      var check = phase === 'micro_lesson';
      if (!check && phase !== 'guided' && it.guidedPreview) return '';
      if (check && it.microLesson.checkAudioWord && (it.source === 'wordlist_bank' || it.source === 'cat_pool')) return '';
      var context = check ? it.microLesson.checkStimulus : it.stimulus;
      if (phase !== 'guided' && auditory(it, phase)) {
        if (/^how many|^clap/i.test(check ? it.microLesson.checkPrompt : it.prompt)) {
          return String(context || '').replace(/\s*·\s*/g, '');
        }
        if (audio || !soundKeys(context).length) return '';
      }
      return display(context);
    }
    function soundClue(it) {
      if (it.letterKey === 'x') return parts(['k', 's']);
      if (it.phonemeKey) return parts([it.phonemeKey]);
      return parts(soundKeys(it.guidedHint));
    }
    function prompt(it, phase, rung) {
      var check = phase === 'micro_lesson', lesson = it.microLesson || {};
      var ask = check ? lesson.checkPrompt : it.prompt;
      var context = check ? lesson.checkStimulus : it.stimulus;
      var extra = check ? (lesson.checkAudioWord || (it.source === 'cat_pool' && it.targetWord)) :
        (it.letterKey || it.itemType === 'audio_dictation_spell' || it.source === 'cat_pool' || it.source === 'wordlist_bank') ? it.targetWord : '';
      var result = question(ask);
      // The choices are read in display order. The original stimulus lists
      // these same words in another order, which would give two sets of cues.
      if (!check && it.skillCode === 'rhyme_odd') return result;
      if (check && lesson.checkChange) return result.concat(change(lesson.checkChange));
      if (!check && it.chain) return result.concat(change(it.chain[rung || 0]));
      if (extra && /^[a-z]+$/i.test(extra)) return result.concat([word(extra)]);
      if (!context || it.itemType === 'pattern_sort_2bin') return result;
      if (auditory(it, phase)) {
        if (!soundKeys(ask).length && soundKeys(context).length >= 2) return result.concat(parts(soundKeys(context)));
        return result;
      }
      if (soundKeys(context).length && !soundKeys(ask).length && (check || !it.guidedPreview || /matches the sounds in this order/i.test(ask))) {
        return result.concat(parts(soundKeys(context)));
      }
      if (!check && it.guidedPreview) return result;
      if (soundKeys(context).length || /^\d+ sound boxes/i.test(context) || /^tap .hear/i.test(context)) return result;
      if (String(ask).toLowerCase().indexOf(String(context).toLowerCase()) >= 0) return result;
      if (it.itemType === 'syllable_tap_split' && !check) return result;
      return result.concat(label(context));
    }
    function hint(it) {
      var m = model(it);
      if (m) return hearModel(m);
      var text = it.guidedHint || it.visualCue;
      if (it.letterKey && it.targetWord) {
        var focusWord = /comes last/i.test(it.prompt) ? 'Listen to the end.' : 'Listen to the first sound.';
        return [say(focusWord), word(it.targetWord)].concat(soundClue(it));
      }
      if (!text) return [];
      var keys = soundKeys(text);
      if (/\/mmm-aaa-p\//i.test(text)) keys = ['m', 'a', 'p'];
      if (/\/sss-iii-t\//i.test(text)) keys = ['s', 'i', 't'];
      if (!keys.length && it.skillCode === 'initial_sound') keys = soundKeys(it.visualCue);
      if (!keys.length && (it.skillCode === 'final_sound' || it.skillCode === 'medial_vowel') && it.choices) {
        keys = soundKeys(it.choices[it.answer]);
      }
      if (keys.length) {
        var focus = keys.length > 1 ? 'Listen to the sounds.' : it.skillCode === 'final_sound' ? 'Listen to the end.' :
          it.skillCode === 'medial_vowel' || /middle|short vowel|long vowel/i.test(text) ? 'Listen to the middle sound.' :
          it.skillCode === 'initial_sound' || /at the (start|beginning)|first sound|starts? with/i.test(text) ? 'Listen to the first sound.' : 'Listen to the sounds.';
        return [say(focus)].concat(parts(keys));
      }
      return [say(text)];
    }
    function lesson(it) {
      var ml = it.microLesson || {}, keys = soundKeys(ml.ruleBody);
      var instruction = model(it) || keys.length ? hint(it) : ml.ruleBody ? [say(ml.ruleBody)] : [];
      return instruction.concat([say('Now you try.')], prompt(it, 'micro_lesson'));
    }
    function plan(it, turn, rung) {
      if (turn === 'mini') return lesson(it);
      if (turn === 'tip') return hint(it);
      var questionParts = prompt(it, 'standard', rung);
      if (turn === 'guided') return hint(it).concat(questionParts);
      return questionParts;
    }
    function option(answer, item, phase) {
      var ask = phase === 'micro_lesson' ? item.microLesson && item.microLesson.checkPrompt : item.prompt;
      var text = String(answer || '').trim();
      // A spelling choice such as "sok" and "sock" can sound identical.
      // Replay the letters, in order, without declaring either one correct.
      var spell = /\bspell(?:s|ed|ing)?\b|^Join RIDE and ING/i.test(ask) ||
        /^(?:plural_es_digraph|vce_drop_e|digraph_wh|diphthong_oi_oy|silent_kn_wr|pattern_igh|vce_context)$/.test(item.skillCode) ||
        item.id === 'recheck_s7_07_1';
      if (/^(?:[a-z]{2}, ){2}[a-z]{2}$/i.test(text)) {
        return text.replace(/, /g, '').toLowerCase().split('').map(function (c) { return ['letters', c]; });
      }
      if (spell && /^[a-z]{2,20}$/i.test(text)) {
        return text.toLowerCase().split('').map(function (c) { return ['letters', c]; });
      }
      return label(text);
    }
    function clips(it, includeChoices) {
      var list = prompt(it), m = model(it);
      if (m) list = list.concat(soundSequence(m));
      if (it.microLesson) list = list.concat(hint(it), lesson(it));
      if (includeChoices) {
        [it.choices, it.guidedChoices, it.microLesson && it.microLesson.checkChoices].forEach(function (options, group) {
          (options || []).forEach(function (answer) {
            if (typeof answer === 'string') list = list.concat(option(answer, it, group === 2 ? 'micro_lesson' : 'standard'));
          });
        });
      }
      return list;
    }
    function id(part) { return part[0] + ':' + part[1]; }
    function bucket(text) {
      var h = 0;
      for (var i = 0; i < text.length; i++) h = (Math.imul(h, 31) + text.charCodeAt(i)) >>> 0;
      return 1 + h % 128;
    }
    return { option: option, plan: plan, clips: clips, id: id, bucket: bucket, display: display, printed: printed, soundKeys: soundKeys, soundOption: soundOption,
      evidence: evidence, change: change, correctChange: correctChange, soundClue: soundClue,
      model: model, soundSequence: soundSequence, hearModel: hearModel, shown: shown, listeningTask: listeningTask,
      question: question, label: label, prompt: prompt, hint: hint, lesson: lesson, line: line };
  }
  var narration = readingNarration();

  function storyPanel(host, cap, index, options) {
    var doc = host.ownerDocument;
    var q = cap.questions[index];
    var evidence = q.kind === 'evidence_click';
    var wrap = add(host, 'div', 'pw-story-panel');
    wrap.setAttribute('data-capstone-step', cap.step);
    wrap.setAttribute('data-story-form', cap.form);
    var tools = add(wrap, 'div', 'pw-audio-row pw-bar');
    var story = control('Listen to story', 'prompt', function () { read(passageParts, 'story'); });
    control('Hear question', 'question', function () { read([question], 'question'); });
    if (!evidence) control('Hear choices', 'choices', function () { read(answerParts, 'choices'); });
    var pause = control('Pause', 'pause', toggle);
    var stop = control('Stop', 'stop', function () { cancel(); story.focus(); });
    pause.hidden = stop.hidden = true;
    var notice = add(wrap, 'div', 'hint pw-meta');
    notice.setAttribute('role', 'status');
    var question = add(wrap, 'h3', 'pw-story-question', narration.printed(q.prompt));
    question.tabIndex = -1;
    var passage = add(wrap, 'div', 'pw-capstone-passage');
    var passageParts = [], answerParts = [];
    if (evidence) {
      passage.classList.add('pw-evidence');
      passage.setAttribute('role', 'group');
      passage.setAttribute('aria-label', 'Choose the sentence that supports your answer');
    }
    cap.sentences.forEach(function (text, n) {
      if (evidence) {
        var button = choice(passage, text, n, 'pw-evidence-sentence');
        button.setAttribute('data-evidence-sentence', n);
        passageParts.push(button);
      } else {
        if (n) passage.appendChild(doc.createTextNode(' '));
        passageParts.push(add(passage, 'span', 'pw-story-line', text));
      }
    });
    if (!evidence) {
      var grid = add(wrap, 'div', 'pw-choices-grid pw-choices');
      q.choices.forEach(function (text, n) {
        answerParts.push(choice(grid, text, n, 'pw-choice-btn'));
      });
    }
    var ticket = 0, selected = false, queue = null, audio = null, current = null;
    function add(to, tag, cls, text) {
      var node = doc.createElement(tag);
      node.className = cls;
      if (text) node.textContent = text;
      to.appendChild(node);
      return node;
    }
    function control(label, id, fn) {
      var button = add(tools, 'button', 'pw-btn pw-btn-quiet pw-btn-listen', label);
      button.type = 'button';
      button.setAttribute('data-pw-listen', id);
      button.addEventListener('click', fn);
      return button;
    }
    function choice(to, text, n, cls) {
      var button = add(to, 'button', cls + ' pw-choice', text);
      button.type = 'button';
      button.setAttribute('data-pw-choice', n);
      button.setAttribute('aria-keyshortcuts', String(n + 1));
      button.addEventListener('click', function () {
        if (selected || !wrap.isConnected) return;
        selected = true;
        cancel();
        options.answer(n);
      });
      return button;
    }

    function cancel(message) {
      ticket++;
      if (audio) {
        audio.onended = audio.onerror = null;
        try { audio.pause(); } catch (_) {}
        audio = null;
      }
      if (queue) options.stopSpeech();
      if (current) current.classList.remove('is-speaking');
      current = queue = null;
      pause.hidden = stop.hidden = true;
      pause.textContent = 'Pause';
      notice.textContent = message || '';
    }
    function toggle() {
      if (!queue || !current) return;
      queue.paused = !queue.paused;
      pause.textContent = queue.paused ? 'Resume' : 'Pause';
      if (queue.paused) {
        if (audio) audio.pause();
        else options.stopSpeech();
        notice.textContent = 'Paused.';
      } else if (audio) startAudio(audio);
      else next();
    }
    function read(parts, kind) {
      if (selected || !wrap.isConnected) return;
      options.before();
      cancel();
      var id = ticket;
      options.listen(kind);
      queue = { list: parts, kind: kind, n: 0, part: 0, paused: false };
      stop.hidden = false;
      notice.textContent = 'Loading audio…';
      function start(bank) {
        if (id !== ticket || !wrap.isConnected) return;
        queue.bank = bank || {};
        next();
      }
      Promise.resolve().then(options.load).then(start, function () { start(null); });
    }
    function status() {
      var count = queue.list.length;
      var kind = queue.kind === 'choices' ? 'Choice' : 'Sentence';
      notice.textContent = count > 1 ? kind + ' ' + (queue.n + 1) + ' of ' + count : 'Reading the question.';
    }
    function advance(id, wholeLine) {
      if (id !== ticket || !queue || queue.paused) return;
      audio = null;
      if (!wholeLine && ++queue.part < queue.clips.length) { next(); return; }
      current.classList.remove('is-speaking');
      queue.part = 0;
      queue.n++;
      next();
    }
    function device() {
      var id = ++ticket;
      function failed() {
        if (id === ticket) cancel('Audio is unavailable. Read along or ask someone to read with you.');
      }
      if (current === question && narration.soundKeys(q.prompt).length) { failed(); return; }
      if (!options.speak(current.textContent, function () { advance(id, true); }, failed)) failed();
    }
    function startAudio(clip) {
      var id = ++ticket;
      status();
      function failed() {
        if (id !== ticket || audio !== clip || queue.paused) return;
        clip.onended = clip.onerror = null;
        audio = null;
        device();
      }
      clip.onerror = failed;
      clip.onended = function () { advance(id, false); };
      try {
        var result = clip.play();
        if (result && result.catch) result.catch(failed);
      } catch (_) { failed(); }
    }
    function next() {
      if (!queue || !wrap.isConnected) { cancel(); return; }
      current = queue.list[queue.n];
      if (!current) { cancel('Finished reading.'); return; }
      current.classList.add('is-speaking');
      pause.hidden = false;
      status();
      // Keep the authored question as the key even when a sound is heard instead of printed.
      var clips = queue.bank[current === question ? q.prompt : current.textContent];
      queue.clips = Array.isArray(clips) ? clips : [];
      var src = queue.clips[queue.part];
      if (typeof src === 'string' && /^data:audio\/mpeg;base64,/.test(src)) {
        try {
          audio = new doc.defaultView.Audio(src);
          audio.playbackRate = options.rate || 1;
          startAudio(audio);
          return;
        } catch (_) { audio = null; }
      }
      device();
    }
    return { stop: cancel, listen: function () { story.click(); }, heading: question };
  }

  // This function also runs in the generated file. All media is passed as
  // data or read by an installed local voice. A replay is never a response.
  // Shared by the browser and a saved file. Plain text, no scoring, and no
  // transfer of narration timestamps from the illustrated book to a new text.
  function readingGuide(host, guide, index, printReading) {
    if (!guide || !guide.pages[index]) return;
    function add(parent, tag, text, cls) {
      var el = host.ownerDocument.createElement(tag);
      if (cls) el.className = cls;
      if (text) el.textContent = text;
      parent.appendChild(el);
      return el;
    }
    function mapWords(box, words) {
      [['taught', 'Sound out'], ['exception', 'Review these words first'], ['together', 'Read together']].forEach(function (set) {
        if (!words[set[0]].length) return;
        var line = add(box, 'p');
        add(line, 'strong', set[1] + ' · ');
        add(line, 'span', words[set[0]].join(', '));
      });
    }
    var panel = add(host, 'div', '', 'pw-reading-guide');
    var help = add(panel, 'details');
    add(help, 'summary', 'Reading together · Word guide for this page');
    add(help, 'p', guide.before);
    mapWords(help, guide.pages[index]);
    add(help, 'p', 'Check which sounds and words have been taught. Supply any unfamiliar word.');
    add(help, 'strong', 'Try it by ear');
    add(help, 'p', guide.sounds);
    add(help, 'strong', 'Talk about the book');
    add(help, 'p', guide.retell);
    if (!guide.readings.length) return;
    var short = add(panel, 'details');
    add(short, 'summary', 'Short readings with these patterns');
    add(short, 'p', 'Try one new text each day. Ask an adult to read the question. Retell in your own way.');
    guide.readings.forEach(function (r, i) {
      var block = add(short, 'details');
      block.setAttribute('data-pattern-text', r.id);
      add(block, 'summary', 'Day ' + (i + 1) + ' · ' + r.title);
      add(block, 'p', r.text, 'pw-pattern-copy');
      add(block, 'p', r.retell);
      var list = add(block, 'details');
      add(list, 'summary', 'Check the words');
      mapWords(list, r.words);
      if (printReading) {
        var print = add(block, 'button', 'Print this short reading', 'pw-btn');
        print.type = 'button';
        print.addEventListener('click', function () { printReading(r); });
      }
    });
  }

  // Shared with the downloaded lesson. Replay controls are separate from
  // responses. Silent letters are visible but have no sound button.
  function soundModelPanel(host, it, art, play, available) {
    var m = narration.model(it);
    if (!m) return false;
    var doc = host.ownerDocument;
    function add(to, tag, cls, text) {
      var n = doc.createElement(tag);
      if (cls) n.className = cls;
      if (text) n.textContent = text;
      to.appendChild(n);
      return n;
    }
    function control(to, cls, name, parts) {
      var b = add(to, 'button', cls);
      b.type = 'button';
      b.setAttribute('aria-label', name);
      b.addEventListener('click', function () { if (b.isConnected) play(parts, b); });
      return b;
    }
    var card = add(host, 'div', 'pw-word-model');
    card.setAttribute('data-sound-model', m.word);
    card.setAttribute('role', 'group');
    card.setAttribute('aria-label', 'Worked example for ' + m.word);
    var top = add(card, 'div', 'pw-model-top');
    if (m.context) {
      var sentence = control(top, 'pw-anchor', 'Hear sentence', [['lines', m.sentence]]);
      sentence.setAttribute('data-model-sentence', m.sentence);
      if (m.picture) art(sentence, m.picture);
      add(sentence, 'span', '', 'Hear sentence');
      var example = add(top, 'p', 'pw-context');
      example.appendChild(doc.createTextNode(m.context[0]));
      var word = add(example, 'strong', 'pw-marked-word');
      word.appendChild(doc.createTextNode(m.printedWord.slice(0, m.start)));
      add(word, 'u', '', m.heart);
      word.appendChild(doc.createTextNode(m.printedWord.slice(m.start + m.heart.length)));
      example.appendChild(doc.createTextNode(m.context[1]));
      add(card, 'p', 'pw-word-note', m.cue);
      if (m.sound && available(m.sound)) {
        var partLabel = 'Hear the underlined part';
        var part = control(card, 'pw-blend', partLabel, [['sounds', m.sound]]);
        part.setAttribute('data-sound-key', m.sound);
        part.setAttribute('data-pw-listen', 'marked');
        part.textContent = partLabel;
      }
      return true;
    }
    var anchor = control(top, 'pw-anchor', 'Hear ' + m.word, [['words', m.word]]);
    anchor.setAttribute('data-model-word', m.word);
    art(anchor, m.word);
    add(anchor, 'strong', '', m.word);
    add(top, 'p', '', m.cue);
    var tiles = add(card, 'div', 'pw-sound-parts');
    if (m.parts) {
      m.parts.forEach(function (part) { add(tiles, 'span', 'pw-part', part); });
      return true;
    }
    var count = 0;
    m.tiles.forEach(function (t, index) {
      var key = t.key;
      var cls = 'pw-part' + (index === m.focus ? ' is-focus' : '');
      var box;
      if (key && available(key)) {
        count += 1;
        box = control(tiles, cls, 'Hear sound ' + count + ' in ' + m.word, [['sounds', key]]);
        box.setAttribute('data-sound-index', String(index));
        box.setAttribute('data-sound-key', key);
      } else box = add(tiles, 'span', cls);
      add(box, 'strong', '', t.spelling);
      if (!key) add(box, 'small', '', 'silent');
      else if (box.tagName === 'BUTTON') add(box, 'small', '', 'Hear');
    });
    if (count > 1) {
      var listen = control(card, 'pw-blend', 'Hear the sounds together', narration.soundSequence(m).concat([['words', m.word]]));
      listen.textContent = 'Hear the sounds together';
      listen.setAttribute('data-pw-listen', 'blend');
    }
    return true;
  }

  // Highlight each tile in order, including two different tiles that
  // share a sound (for example, the first and third letters of cake).
  function soundTargets(host, parts, pressed) {
    if (pressed && parts.length === 1) return [pressed];
    var card = host.querySelector('[data-sound-model]');
    if (!card) return [];
    var tiles = Array.prototype.slice.call(card.querySelectorAll('[data-sound-key]'));
    var at = 0, ended = false;
    return parts.map(function (part) {
      if (part[0] === 'lines' && part[1] === 'Now you try.') ended = true;
      if (ended) return null;
      if (part[0] === 'lines') {
        var phrase = card.querySelector('[data-model-sentence]');
        if (phrase && part[1] === phrase.getAttribute('data-model-sentence')) return phrase;
      }
      if (part[0] === 'words' && part[1] === card.getAttribute('data-sound-model')) return card.querySelector('[data-model-word]');
      if (part[0] !== 'sounds') return null;
      for (var i = at; i < tiles.length; i++) {
        if (tiles[i].getAttribute('data-sound-key') === part[1]) { at = i + 1; return tiles[i]; }
      }
      return null;
    });
  }

  // Both players keep the original answer buttons and their scoring handlers.
  // A replay is a separate button, including when the word has no illustration.
  function listeningView(host, it, opts) {
    var direction = narration.listeningTask(it);
    if (!direction) return null;
    var doc = host.ownerDocument;
    var title = host.querySelector('h2, h3');
    var buttons = Array.prototype.slice.call(host.querySelectorAll('[data-pw-choice]'));
    if (!title || buttons.length !== it.choices.length) return null;
    // The normal blend prompt omits the sounds. Include them in the optional
    // transcript so a reader can still model the question without audio.
    var full = narration.display(it.prompt);
    var stimulus = host.querySelector('.pw-stim, .pw-stimulus');
    var anchor = host.querySelector('[data-model-word] strong');
    var captions = [], labels = [];
    var tools = doc.createElement('div');
    tools.className = 'pw-listening-tools';
    tools.setAttribute('role', 'group');
    tools.setAttribute('aria-label', 'Listening options');
    if (opts.playback) tools.appendChild(opts.playback);
    function action(parent, name, run) {
      var btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'pw-btn pw-btn-quiet';
      btn.textContent = name;
      btn.addEventListener('click', function () { if (btn.isConnected) run(); });
      parent.appendChild(btn);
      return btn;
    }
    if (opts.stopHere) action(tools, 'Stop', opts.stop).setAttribute('aria-label', 'Stop audio');
    var auto = action(tools, '', function () {
      waitingForTap = false;
      opts.prefs.auto = !opts.prefs.auto;
      syncAuto();
      if (opts.prefs.auto) opts.listen(true);
      else opts.stop();
    });
    auto.setAttribute('data-pw-auto', '');
    auto.setAttribute('aria-label', 'Auto-play');
    function syncAuto() {
      auto.textContent = opts.prefs.auto ? 'Auto-play on' : 'Auto-play off';
      auto.setAttribute('aria-pressed', String(opts.prefs.auto));
    }
    syncAuto();
    var words = action(tools, '', function () {
      opts.prefs.words = !showing;
      display(opts.prefs.words);
    });
    words.setAttribute('data-pw-words', '');
    title.insertAdjacentElement('afterend', tools);
    // Use pictures only if every option has one. A lone picture can cue the answer.
    var draw = !it.pictureChoices && it.choices.every(function (v) { return opts.pictures && opts.pictures[v]; });
    buttons.forEach(function (b, i) {
      var word = it.choices[i], number = String(i + 1);
      if (!it.pictureChoices) {
        var pair = b.parentNode;
        var count = /^(\d+) (?:beats?|sounds?)$/.exec(word);
        if (!b.previousElementSibling || !b.previousElementSibling.hasAttribute('data-replay-sound')) {
          pair = doc.createElement('div');
          b.parentNode.insertBefore(pair, b);
          pair.appendChild(b);
          var replay = action(pair, count || draw ? 'Hear' : 'Hear ' + number, function () { opts.replay(word, b); });
          replay.classList.add('pw-replay');
          replay.prepend(opts.speaker());
          replay.setAttribute('aria-label', 'Hear choice ' + number + ', ' + word);
          replay.setAttribute('data-replay-choice', String(i));
        }
        pair.classList.add('pw-listening-pair');
        b.textContent = '';
        b.setAttribute('aria-label', count ? word : 'Choose ' + number + ', ' + word);
        if (draw) opts.draw(b, word);
        else {
          var short = doc.createElement('span');
          short.textContent = count ? count[1] : 'Choose ' + number;
          labels.push(short);
          b.appendChild(short);
        }
      }
      var caption = doc.createElement('span');
      caption.setAttribute('data-pw-caption', '');
      caption.textContent = narration.display(word);
      captions.push(caption);
      b.appendChild(caption);
    });
    var showing;
    function display(on) {
      showing = on;
      title.textContent = on ? full : direction;
      if (anchor) anchor.hidden = !on;
      if (stimulus) stimulus.hidden = !on || it.skillCode === 'rhyme_odd' ||
        full.toLowerCase().indexOf(stimulus.textContent.toLowerCase()) !== -1;
      words.textContent = on ? 'Hide words' : 'Show words';
      captions.forEach(function (c) { c.hidden = !on; });
      labels.forEach(function (c) { c.hidden = on; });
    }
    display(opts.prefs.words);
    // Browsers may require one intentional tap. Keep the first attempt oral
    // and reveal the text if playback still fails after that tap.
    var blockedOnce = false, waitingForTap = false;
    return {
      reveal: function (blocked) {
        waitingForTap = blocked === true && !blockedOnce && opts.prefs.auto;
        if (!waitingForTap) display(true);
        blockedOnce = true;
      },
      // Starting blocked automatic audio is still the first presentation.
      resumeAuto: function () {
        var first = waitingForTap;
        waitingForTap = false;
        return first;
      }
    };
  }

  function illustratedReading(data, controls) {
    var doc = controls.document;
    var stopButton = doc.getElementById('pw-stop');
    var playback = doc.getElementById('pw-playback');
    var header = playback.parentNode;
    function speaker() { return doc.getElementById('pw-speaker').content.firstElementChild.cloneNode(true); }
    doc.getElementById('pw-listen').prepend(speaker());
    var status = doc.getElementById('pw-audio-status');
    var pauseButton, playing, timer, current, serial = 0;
    var pageAt = controls.pageAt || {};
    var listen = null;
    var prefs = { auto: true, words: false }, listening, lastRound;
    function add(to, tag, cls, text) {
      var n = doc.createElement(tag);
      if (cls) n.className = cls;
      if (text != null) n.textContent = text;
      to.appendChild(n);
      return n;
    }
    function button(to, name, fn, cls) {
      var b = add(to, 'button', cls || '', name);
      b.type = 'button';
      b.addEventListener('click', function () { if (b.isConnected !== false) fn(); });
      return b;
    }
    function art(to, key, book) {
      var spec = data.illustrations[key];
      if (!spec || !Array.isArray(spec.shapes)) return false;
      var svg = doc.getElementById('pw-vector').content.firstElementChild.cloneNode(false);
      var w = book ? 180 : 64, h = book ? 100 : 64;
      svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
      function shape(type, attrs) {
        if (!/^(circle|rect|path|line|ellipse|polygon)$/.test(type)) return;
        var s = doc.createElementNS(svg.namespaceURI, type);
        Object.keys(attrs).forEach(function (a) {
          if (/^(x[12]?|y[12]?|width|height|cx|cy|r|rx|ry|d|points|fill|opacity|stroke|stroke-width|stroke-linecap)$/.test(a) &&
              /^[\w# .,\-]+$/.test(attrs[a])) s.setAttribute(a, String(attrs[a]));
        });
        svg.appendChild(s);
      }
      shape('rect', { width: w, height: h, fill: spec.bg || '#eef4f5', rx: 12 });
      spec.shapes.forEach(function (s) { shape(s[0], s[1] || {}); });
      to.appendChild(svg);
      return true;
    }
    function mark(node) {
      if (node === current) return;
      if (current) current.classList.remove('is-speaking');
      current = node;
      if (node) node.classList.add('is-speaking');
    }
    function release() {
      if (timer != null) clearInterval(timer);
      timer = null;
      mark(null);
      if (playing) {
        playing.onended = playing.onerror = null;
        try { playing.pause(); } catch (_) {}
        playing = null;
      }
      if (pauseButton) { pauseButton.hidden = true; pauseButton.textContent = 'Pause'; }
    }
    function stop() {
      serial++;
      release();
      stopButton.hidden = true;
    }
    function play(parts) {
      controls.stop();
      var id = serial;
      var at = 0;
      stopButton.hidden = false;
      function unavailable(blocked) {
        if (id !== serial) return;
        stop();
        if (listening) listening.reveal(blocked === true);
        status.textContent = blocked === true ? 'Press Listen to start the sound.' :
          'Audio is unavailable here. Read along or ask someone to read with you.';
      }
      function next() {
        if (id !== serial) return;
        release();
        var part = parts[at++];
        if (!part) { stop(); return; }
        mark(part.node);
        function fallback() {
          if (id !== serial) return;
          release();
          mark(part.node);
          if (!part.text || !controls.speak(part.text, next, unavailable)) unavailable();
        }
        if (!part.src) { fallback(); return; }
        try {
          var audio = playing = new doc.defaultView.Audio(part.src);
          audio.onended = function () { if (audio === playing) next(); };
          function failed() { if (audio === playing) fallback(); }
          audio.onerror = failed;
          if (part.marks && pauseButton) {
            pauseButton.hidden = false;
            function follow() {
              if (id !== serial || audio !== playing) return;
              var pos = audio.currentTime * 1000, word = 0;
              while (word + 1 < part.marks.length && part.marks[word + 1] <= pos) word++;
              mark(part.words[word]);
            }
            follow();
            timer = setInterval(follow, 55);
          }
          var started = audio.play();
          if (started && started.catch) started.catch(function (err) {
            if (audio !== playing || id !== serial) return;
            if (err && err.name === 'NotAllowedError') { unavailable(true); return; }
            if (!pauseButton || pauseButton.textContent !== 'Resume') failed();
          });
        } catch (_) { fallback(); }
      }
      next();
    }
    function pause() {
      if (!playing) return;
      if (pauseButton.textContent !== 'Resume') {
        playing.pause();
        pauseButton.textContent = 'Resume';
        return;
      }
      var clip = playing;
      function failed() {
        if (clip === playing) { stop(); status.textContent = 'Choose Listen to page to start again.'; }
      }
      try {
        pauseButton.textContent = 'Pause';
        var resumed = clip.play();
        if (resumed && resumed.catch) resumed.catch(failed);
      } catch (_) { failed(); }
    }
    function showPage(host, step) {
      var book = data.books[step], index = pageAt[step] || 0;
      var page = book.pages[index];
      var box = add(host, 'section', 'pw-reader');
      var heading = add(box, 'h2', '', book.title);
      heading.tabIndex = -1;
      add(box, 'p', 'pw-meta', 'Page ' + (index + 1) + ' of ' + book.pages.length + ' · Read for practice');
      art(box, page.scene, true);
      var words = add(box, 'div', 'pw-book-words');
      var focus = page.focusWords.map(bookWord);
      var buttons = page.text.split(/\s+/).filter(Boolean).map(function (token, i) {
        var key = bookWord(token);
        var b = button(words, token, function () {
          play([{ text: token, src: data.bookWords[key], node: b }]);
        }, focus.indexOf(key) < 0 ? 'pw-book-word' : 'pw-book-word pw-key-word');
        b.setAttribute('data-book-word-idx', String(i));
        b.setAttribute('aria-label', 'Hear ' + token);
        return b;
      });
      var bar = add(box, 'div', 'pw-bar');
      listen = function () { play([{ text: page.text, src: page.src, marks: page.marks, words: buttons }]); };
      button(bar, 'Listen to page', listen, 'pw-primary').id = 'pw-book-read-aloud';
      pauseButton = button(bar, 'Pause', pause);
      pauseButton.id = 'pw-book-pause';
      pauseButton.hidden = true;
      button(bar, 'Previous page', function () {
        pageAt[step] = Math.max(0, index - 1);
        controls.render();
      }).disabled = index === 0;
      var last = index + 1 === book.pages.length;
      button(bar, last ? 'Finish book' : 'Next page', function () {
        pageAt[step] = last ? 0 : index + 1;
        if (last) controls.closeBook();
        else controls.render();
      }).id = 'pw-book-next';
      add(box, 'p', 'pw-hint', 'Tap a word to hear it. Look for the underlined words.');
      add(box, 'p', 'pw-meta', book.focus);
      readingGuide(box, book.guide, index);
      heading.focus();
    }
    function showPractice(host, it, phase, heard) {
      var lesson = phase === 'micro_lesson';
      var list = lesson ? it.microLesson.checkChoices : phase === 'guided' ? it.guidedChoices : it.choices;
      function read(entries, pressed, automatic, withChoices) {
        if (!automatic) heard();
        var targets = soundTargets(host, entries, pressed);
        var tracks = entries.map(function (part, n) {
          var src = data.practiceAudio && data.practiceAudio[narration.id(part)];
          return { src: src, text: part[0] === 'sounds' ? '' : part[1], node: targets[n] || host.querySelector('h2') };
        });
        if (withChoices) list.forEach(function (value, i) {
          var choice = host.querySelector('[data-pw-choice="' + i + '"]');
          narration.option(value, it, phase).forEach(function (part) {
            tracks.push({ src: data.practiceAudio[narration.id(part)], text: part[0] === 'sounds' ? '' : part[1], node: choice });
          });
        });
        play(tracks);
      }
      if (phase === 'guided') {
        soundModelPanel(host, it, function (node, word) { art(node, word, false); }, read,
          function (key) { return !!data.practiceAudio['sounds:' + key]; });
      }
      var hearing = narration.listeningTask(it);
      listen = function (automatic) { read(narration.plan(it, lesson ? 'mini' : phase), null, automatic === true, !!hearing); };
      if (hearing && phase === 'standard') return;
      var controls = add(host, 'div', 'pw-bar');
      button(controls, lesson ? 'Hear lesson' : hearing ? 'Hear question and choices' : 'Hear question', listen).setAttribute('data-pw-listen', 'prompt');
      if (phase !== 'warmup' && list && list.length) {
        button(controls, 'Hear choices', function () {
          read([], null, false, true);
        }).setAttribute('data-pw-listen', 'choices');
      }
      if (phase === 'guided') {
        button(controls, 'Hear the tip', function () { read(narration.hint(it)); }).setAttribute('data-pw-listen', 'extra');
      }
    }
    function choices(host, it, phase, choose, heard) {
      var options = phase === 'micro_lesson' ? it.microLesson.checkChoices : phase === 'guided' ? it.guidedChoices : it.choices;
      var grid = add(host, 'div', 'pw-choices');
      options.forEach(function (value, i) {
        var sound = narration.soundOption(value) && narration.label(value).every(function (part) {
          return !!(data.practiceAudio && data.practiceAudio[narration.id(part)]);
        });
        var pair = sound ? add(grid, 'div', 'pw-picture-pair') : grid;
        if (sound) button(pair, 'Hear sound ' + (i + 1), function () {
          heard();
          play(narration.label(value).map(function (part) { return { src: data.practiceAudio[narration.id(part)] }; }));
        }).setAttribute('data-replay-sound', String(i));
        var b = button(pair, sound ? 'Choose ' + (i + 1) : narration.display(value), function () { choose(i); }, 'pw-choice');
        b.setAttribute('data-pw-choice', String(i));
        b.setAttribute('aria-keyshortcuts', String(i + 1));
      });
    }
    function showPictures(host, it, phase, choose, heard, first) {
      var guided = phase === 'guided', lesson = phase === 'micro_lesson';
      var audio = data.pictureAudio, check = it.microLesson;
      var labels = lesson ? check.checkChoices : guided ? it.guidedPictureChoices : it.pictureChoices;
      var box = add(host, 'section', 'pw-pictures');
      var prompt = add(box, 'h2', '', lesson ? check.checkPrompt : it.prompt);
      var cues = it.listening, anchor = lesson ? check.checkStimulus : it.anchorWord;
      var hint = lesson ? add(box, 'p', 'pw-cue', it.guidedHint) :
        guided ? add(box, 'p', 'pw-cue', cues.focus) : null;
      var bar = add(box, 'div', 'pw-bar');
      var models = add(box, 'div', 'pw-picture-model');
      var references = {};
      var compare = guided && cues.compare[first];
      function partsFor(entries) {
        var active;
        return entries.map(function (part) {
          var group = part[0], key = part[1];
          if (group === 'words') active = references[key];
          if (group === 'lines') active = key === questionText ? prompt : hint;
          // No device voice can substitute for a missing phoneme recording.
          return { src: audio[group][key], text: group === 'sounds' ? '' : key, node: active };
        });
      }
      function example(label, word, parts) {
        var b = references[word] = button(models, '', function () { heard(); play(partsFor(parts)); }, 'pw-model-word');
        b.setAttribute('aria-label', label + '. Hear ' + word);
        b.setAttribute('data-model-word', word);
        art(b, word, false);
        var text = add(b, 'span');
        add(text, 'small', '', label);
        add(text, 'strong', '', word);
      }
      if (compare) example('Your choice', first, compare.slice(1, it.phonemeKey ? 3 : 2));
      example(lesson ? 'New word' : (compare ? 'Listen for' : 'Hear the word'), anchor,
        lesson ? cues.transfer : guided ? cues.model.slice(1) : [['words', anchor]]);
      var grid = add(box, 'div', 'pw-picture-grid');
      var clips = labels.map(function (word, n) {
        var pair = add(grid, 'div', 'pw-picture-pair');
        var b = button(pair, '', function () { choose(n); }, 'pw-choice pw-picture');
        b.setAttribute('data-picture-word', word);
        b.setAttribute('data-pw-choice', String(n));
        b.setAttribute('aria-keyshortcuts', String(n + 1));
        b.setAttribute('aria-label', word);
        if (!art(b, word, false)) b.textContent = word;
        var clip = { src: audio.words[word], text: word, node: b };
        var replay = button(pair, 'Hear', function () { heard(); play([clip]); }, 'pw-replay');
        replay.prepend(speaker());
        replay.setAttribute('data-replay-picture', word);
        replay.setAttribute('aria-label', 'Hear ' + word);
        return clip;
      });
      var questionText = prompt.textContent;
      listen = function (automatic) {
        var plan = lesson ? cues.check : guided ? (compare || cues.model) : [];
        if (automatic !== true) heard();
        play(partsFor(plan.concat([['lines', questionText]])).concat(clips));
      };
      if (guided || lesson || !narration.listeningTask(it)) button(bar, 'Hear question and pictures', listen, 'pw-primary');
      if (guided || (lesson && it.phonemeKey)) {
        button(bar, it.phonemeKey ? 'Hear the sound' : 'Hear a rhyme', function () {
          heard();
          play(partsFor(lesson ? cues.transfer : cues.example));
        }).setAttribute('data-pw-listen', 'phoneme');
      }
    }
    function beginListening(host, it, br, heard) {
      if (br.phase !== 'standard' || !narration.listeningTask(it)) return;
      listening = listeningView(host, it, {
        prefs: prefs, pictures: data.illustrations, draw: art, stop: controls.stop, listen: listen,
        playback: playback, speaker: speaker,
        replay: function (value, b) {
          heard();
          play(narration.option(value, it, 'standard').map(function (part) {
            return { src: data.practiceAudio[narration.id(part)], text: part[0] === 'sounds' ? '' : part[1], node: b };
          }));
        }
      });
      // Returning from a book or closing a panel must not restart a stopped question.
      if (br !== lastRound && prefs.auto && !doc.hidden) listen(true);
      lastRound = br;
    }
    return {
      stop: stop,
      reset: function () {
        if (listening) header.prepend(playback);
        listen = null; pauseButton = null; listening = null;
      },
      beginListening: beginListening,
      auto: function () { if (prefs.auto && listen) listen(true); },
      listen: function () { if (!listen) return false; listen(listening && listening.resumeAuto()); return true; },
      page: showPage,
      practice: showPractice,
      choices: choices,
      pictures: showPictures
    };
  }

  // Rebuild the same offline document from its original parts. Never copy the
  // live DOM, other page scripts, a file path, or a previously saved document.
  function offlineDocument(header, data, program, place) {
    var open = '<' + 'script', end = '<' + '/script>';
    return [
      data.programHash ? header.replace("script-src 'unsafe-inline'", "script-src 'sha256-" + data.programHash + "'") : header,
      open + ' type="application/json" id="pw-data">' + safeJsonForScript(data) + end,
      open + ' type="application/json" id="pw-place">' + safeJsonForScript(place) + end,
      open + '>' + program + end,
      '</body>',
      '</html>'
    ].join('\n');
  }

  function keepPlace(state, storyProgress) {
    var pending = {};
    Object.keys(state.pending).forEach(function (step) {
      var value = state.pending[step];
      pending[step] = { itemId: value.item.id, branch: value.branch };
    });
    // Use item IDs and relink pending branches and story questions on load.
    // Opening the file must not give a new first attempt after seeing a hint.
    var progress = Object.assign({}, state, {
      pending: pending, activeItem: null, branch: null, story: !!state.story,
      warmUp: state.warmUp && Object.assign({}, state.warmUp, { cards: null, interrupted: true })
    });
    return {
      state: progress, storyProgress: storyProgress,
      big: document.body.classList.contains('is-big'),
      contrast: document.body.classList.contains('is-hc')
    };
  }

  function resumePlace(place, data) {
    var progress = place.state;
    Object.keys(progress.pending).forEach(function (step) {
      var pending = progress.pending[step];
      pending.item = data.items.find(function (q) { return q.id === pending.itemId && q.step === Number(step); });
    });
    progress.lastActive = Date.now();
    progress.story = progress.story ? place.storyProgress[progress.step].current : null;
    if (progress.warmUp) {
      progress.warmUp.cards = data.warmUpCards[progress.step];
      progress.warmUp.shownAt = progress.lastActive;
    }
    document.body.classList.toggle('is-big', place.big);
    document.body.classList.toggle('is-hc', place.contrast);
    document.getElementById('pw-big').setAttribute('aria-pressed', String(place.big));
    document.getElementById('pw-hc').setAttribute('aria-pressed', String(place.contrast));
    document.getElementById('pw-save-status').textContent =
      'Continuing your work, ' + progress.learner + '. Use Save work to make a results file for your teacher.';
    return progress;
  }

  // This helper is shipped inside the one-step document. A Continue copy
  // can restore its own work, never replace a running turn or submit it.
  function guidedPause(options) {
    var doc = document, win = window;
    var $ = function (id) { return doc.getElementById(id); };
    var kind = 'alloflow-guided-pause/2';
    var main = $('pw-work'), prompt = $('pw-unlock'), hold = $('pw-opening');
    var note = $('pw-private-status'), opening = $('pw-opening-status');
    var data = options.data;
    var files = options.makePause && options.makePause(win, doc, parse);
    var live = false, ended = false, sync = true, initial = '';
    function parse(raw) {
      return JSON.parse(raw, function (k, v) { return k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v; });
    }
    function signature() {
      return JSON.stringify([data.format, data.contentVersion, data.schoolMode, data.windowSteps, data.items.map(function (q) { return q.id; })]);
    }
    function valid(place) {
      if (place.kind != null && (place.kind !== kind || place.edition !== signature())) return false;
      var s = place.state;
      if (!s || typeof s.learner !== 'string' || !s.learner || (data.learnerCode && s.learner !== data.learnerCode) ||
          data.windowSteps.indexOf(s.step) < 0 || !s.pending || !s.pageAt || !place.storyProgress ||
          !Array.isArray(s.history) || !Array.isArray(s.doneIds) || !Array.isArray(s.alerts) ||
          !Array.isArray(s.independent) || !Array.isArray(s.completedSteps) || !s.turns || !s.review || !s.cycles ||
          !s.storyPassed || !s.listened || !s.sessionId || !Number.isFinite(s.activeMs) || s.activeMs < 0) return false;
      if (s.book && !data.books[s.step]) return false;
      if (s.warmUp && (!data.warmUpCards[s.step] || !Number.isInteger(s.warmUp.idx) || s.warmUp.idx < 0 ||
          s.warmUp.idx >= data.warmUpCards[s.step].length + (s.warmUp.done ? 1 : 0))) return false;
      if (s.story && !(place.storyProgress[s.step] && place.storyProgress[s.step].current)) return false;
      if (!Object.keys(place.storyProgress).every(function (step) {
        var progress = place.storyProgress[step], forms = data.storyForms[step], current = progress && progress.current;
        if (!progress || !forms || !progress.days || !Number.isInteger(progress.round) || progress.round < 0) return false;
        if (!current) return true;
        var cap = forms[progress.round % forms.length];
        if (!cap || !current.cap || current.cap.form !== cap.form || !Number.isInteger(current.index) ||
            current.index < 0 || current.index >= cap.questions.length) return false;
        current.cap = cap;
        return true;
      })) return false;
      return Object.keys(s.pending).every(function (step) {
        var p = s.pending[step];
        return p && p.branch && Array.isArray(p.branch.responses) && Array.isArray(p.branch.phases) &&
          data.items.some(function (item) { return item.step === Number(step) && item.id === p.itemId; });
      });
    }
    function stamp() {
      var current = options.place(false);
      delete current.state.lastActive;
      delete current.state.activeMs;
      return JSON.stringify(current);
    }
    function end() {
      if (ended) return;
      ended = true;
      live = false;
      options.stop();
      doc.documentElement.removeAttribute('data-sr-quiet');
      if (files) files.reset();
      doc.body.textContent = '';
      var done = doc.createElement('h1');
      done.tabIndex = -1;
      done.textContent = 'Turn cleared. Close this tab. The next reader should open their own activity. Downloaded files stay on this device.';
      doc.body.appendChild(done);
      done.focus();
    }
    function bad() {
      main.hidden = true;
      hold.hidden = false;
      opening.textContent = 'This Continue copy could not be restored. Keep it and try another copy or ask your teacher. No answers were submitted.';
      opening.focus();
    }
    function begin(place) {
      if (ended) return;
      try {
        if (place !== null && !valid(place)) { bad(); return; }
        options.resume(place);
        live = true;
        hold.hidden = true;
        main.hidden = false;
        $('pw-learner').textContent = options.learner();
        if (files) {
          var panel = files.panel({
            save: $('pw-pause'), note: note, kind: kind, stamp: stamp,
            extension: '.html', mime: 'text/html;charset=utf-8', limit: 60 * 1024 * 1024,
            learner: options.learner,
            name: function () {
              var label = main.querySelector('[data-pause-protect]').checked ? '' : options.learner() + '-';
              return 'Continue-' + label + 'step-' + options.step() + '.html';
            },
            capture: function () {
              var copy = options.place(true);
              copy.kind = kind;
              copy.edition = signature();
              return copy;
            },
            serialize: options.serialize
          });
          $('pw-protection').appendChild(panel);
        } else {
          $('pw-protection').textContent = 'Password protection is unavailable in this older builder. Save only to your private folder or ask for an updated activity.';
          $('pw-pause').addEventListener('click', options.legacy);
        }
        initial = stamp();
        if (!sync) options.start();
      } catch (_) { live = false; bad(); }
    }
    $('pw-end').onclick = function () { $('pw-end-choice').hidden = false; $('pw-keep').focus(); };
    $('pw-keep').onclick = function () { $('pw-end-choice').hidden = true; $('pw-end').focus(); };
    $('pw-end-confirm').onclick = end;
    $('pw-opening-close').onclick = end;
    win.addEventListener('pagehide', end);
    win.addEventListener('pageshow', function (event) { if (event.persisted) end(); });
    win.addEventListener('beforeunload', function (event) {
      if (!live || !files) return;
      var now = stamp();
      if (now !== initial && !files.verified(now)) { event.preventDefault(); event.returnValue = ''; }
    });
    doc.addEventListener('click', function () { if (live && files) files.changed(); });
    var raw = $('pw-place').textContent;
    $('pw-place').textContent = 'null';
    try {
      var saved = parse(raw);
      raw = '';
      if (saved && saved.protection) {
        main.hidden = true;
        hold.hidden = false;
        if (files) files.readCopy(saved, kind, prompt, opening, begin, function () { return !ended && !live; });
        else bad();
      } else begin(saved);
    } catch (_) { bad(); }
    sync = false;
    return live;
  }

  function readingLoader() {
    if (root && root.AlloWordSoundsTakeHome) return root.AlloWordSoundsTakeHome;
    if (typeof require === 'function') {
      try {
        require('./word_sounds_take_home_loader.js');
        return root.AlloWordSoundsTakeHome;
      } catch (_) {}
    }
    return null;
  }

  function buildRuntimeScript(header, loader) {
    return [
      '(function pathwaySession(){',
      '"use strict";',
      'var header = ' + safeJsonForScript(header) + ';',
      safeJsonForScript.toString(),
      offlineDocument.toString(),
      keepPlace.toString(),
      resumePlace.toString(),
      guidedPause.toString(),
      'var makePause=' + (loader && loader._studentPause ? loader._studentPause.toString() : 'null') + ';',
      readingNarration.toString(),
      soundModelPanel.toString(),
      soundTargets.toString(),
      'var narration = readingNarration();',
      storyPanel.toString(),
      bookWord.toString(),
      readingGuide.toString(),
      listeningView.toString(),
      illustratedReading.toString(),
      'var DATA = JSON.parse(document.getElementById("pw-data").textContent);',
      'var state = {',
      '  learner: DATA.learnerCode,',
      '  step: DATA.startStep,',
      '  skin: DATA.skin,',
      '  zenMode: !!DATA.zenMode,',
      '  srQuiet: false,',
      '  celebration: null,',
      '  warmUp: null,',
      '  story: null,',
      '  book: false, pageAt: {},',
      '  independent: [], storyPassed: {}, listened: {}, sequence: 0,',
      '  completedSteps: [],',
      '  doneIds: [],',
      '  pending: {},',
      '  turns: {},',
      '  review: {},',
      '  cycles: {},',
      '  alerts: [],',
      '  history: [],',
      '  sessionId: newId(), saved: false, activeMs: 0, lastActive: Date.now(),',
      '  activeItem: null,',
      '  branch: null,',
      '  feedback: "",',
      '  startedAt: localStamp(Date.now())',
      '};',
      'function newId(){ return "pw-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2); }',
      'function $(id){ return document.getElementById(id); }',
      'function localStamp(ms){',
      '  var day=new Date(ms); return new Date(ms-day.getTimezoneOffset()*60000).toISOString().slice(0,19);',
      '}',
      'function rememberAnswer(entry){',
      '  if(state.saved){ state.sessionId=newId(); state.saved=false; state.history=[]; state.activeMs=0; state.startedAt=localStamp(state.lastActive); }',
      '  var now=Date.now(); state.activeMs+=Math.min(60000,Math.max(0,now-state.lastActive)); state.lastActive=now;',
      '  entry.timestamp=localStamp(now); entry.sequence=++state.sequence;',
      '  entry.rule=DATA.schoolMode?DATA.rules[state.step].version:"practice-2";',
      '  entry.newItem=!entry.practice;',
      '  if(entry.supports && entry.supports.listen_requested) state.listened[state.step]=true;',
      '  state.returnStep=state.step; state.history.push(entry); $("pw-save-status").textContent="";',
      '}',
      'document.addEventListener("visibilitychange",function(){ state.lastActive=Date.now(); });',
      'function el(tag, cls, text){ var n = document.createElement(tag); if(cls) n.className = cls; if(text != null) n.textContent = String(text); return n; }',
      'function clear(node){ while(node && node.firstChild) node.removeChild(node.firstChild); }',
      'function stepItems(s){ return DATA.items.filter(function(it){ return it.step === s; }); }',
      'function milestoneInfo(s){ for(var i=0;i<DATA.milestones.length;i++){ if(DATA.milestones[i].step===s) return DATA.milestones[i]; } return DATA.milestones[0]; }',
      'function isFlagged(it){ var key="step"+it.step+":"+it.skillCode; return state.alerts.some(function(a){ return a.id===key; }); }',
      'function coverage(step){',
      '  var rule=DATA.rules[step], counts={}, total=0;',
      '  rule.strands.forEach(function(st){counts[st]=0;});',
      '  stepItems(step).forEach(function(it){',
      '    if(state.independent.indexOf(it.id)<0) return;',
      '    if(rule.strands.indexOf(it.strand)>=0) counts[it.strand]++;',
      '    if(!DATA.schoolMode || (counts[it.strand] && counts[it.strand]<=rule.perStrand)) total++;',
      '  });',
      '  var story=!!state.storyPassed[step], pending=state.alerts.some(function(a){return a.step===step;});',
      '  return {step:step, rule:DATA.schoolMode?rule.version:"practice-2", counts:counts, count:total,',
      '    story:story, listened:!!state.listened[step], pendingLesson:pending,',
      '    complete:total>=rule.target && (!DATA.schoolMode || story) && !pending};',
      '}',
      'function pickNext(excludeId, avoidStrand){',
      '  var list = stepItems(state.step);',
      '  var open = list.filter(function(it){ return it.id!==excludeId && state.doneIds.indexOf(it.id)<0 && !isFlagged(it); });',
      '  var reviews = list.filter(function(it){ return state.review[it.id] && !isFlagged(it); });',
      '  reviews.sort(function(a,b){ return state.review[a.id]-state.review[b.id]; });',
      '  if(reviews.length && state.review[reviews[0].id] <= (state.turns[state.step] || 0)) return reviews[0];',
      '  if(avoidStrand){ var sib = open.filter(function(it){ return it.strand!==avoidStrand; }); if(sib.length) return sib[0]; }',
      '  if(DATA.schoolMode){',
      '    var rule=DATA.rules[state.step], progress=coverage(state.step);',
      '    for(var count=0;count<rule.perStrand;count++){',
      '      var next=open.find(function(it){return progress.counts[it.strand]===count;});',
      '      if(next) return next;',
      '    }',
      '    return reviews[0] || null;',
      '  }',
      '  return open[0] || reviews[0] || null;',
      '}',
      'function startItem(it){',
      '  var pending=state.pending[state.step];',
      '  state.activeItem = pending ? pending.item : it;',
      '  state.branch = pending ? pending.branch : it ? { phase:"standard", helpLevel:0, stepsSeen:1, responses:[], phases:[], practice:state.doneIds.indexOf(it.id)>=0 } : null;',
      '  if(state.activeItem) state.pending[state.step]={item:state.activeItem,branch:state.branch};',
      '  render();',
      '}',
      'function focusQuestion(){',
      '  var node=$("pw-stage").querySelector(".pw-celebration button") || $("pw-stage").querySelector("h2");',
      '  if(!node) return;',
      '  if(node.tagName==="H2") node.tabIndex=-1;',
      '  node.focus();',
      '}',
      'function handleChoice(idx, expected, phase){',
      '  var it=state.activeItem, br=state.branch;',
      '  if(!it || !br || br!==expected || br.phase!==phase || state.book || state.story || state.warmUp || state.celebration) return;',
      '  answerPractice(it,br,idx);',
      '  focusQuestion();',
      '  if(!state.srQuiet && br===state.branch && br.phase!==phase && (it.pictureChoices ? DATA.pictureAudio.lines[it.prompt] : DATA.practiceAudio[narration.id(narration.question(it.prompt)[0])])) reader.auto();',
      '}',
      'function answerPractice(it,br,idx){',
      '  var options = br.phase==="micro_lesson" ? it.microLesson.checkChoices : (br.phase==="guided" ? it.guidedChoices : it.choices);',
      '  if(!options || typeof options[idx]!=="string") return;',
      '  br.responses.push(options[idx].replace(/\\s*\\|\\s*/g, " / ").slice(0,200)); br.phases.push(br.phase);',
      '  var key = "step"+it.step+":"+it.skillCode;',
      '  if(br.phase === "standard"){',
      '    if(idx === it.answer){',
      '      finishItem(it, true, "standard", 0, 1, "", "Nice work — right on the first try.");',
      '    } else {',
      '      br.phase = "guided"; br.helpLevel = 1; br.stepsSeen = 2;',
      '      state.feedback = it.pictureChoices ? "Listen again. Try one of these two pictures." : "Use the clue and try again.";',
      '      render();',
      '    }',
      '    return;',
      '  }',
      '  if(br.phase === "guided"){',
      '    if(idx === it.guidedAnswer){',
      '      finishItem(it, true, "guided", 1, 2, "", "Good catch using the clue.");',
      '    } else {',
      '      br.phase = "micro_lesson"; br.helpLevel = 2; br.stepsSeen = 3;',
      '      state.feedback = "Try the same idea with a new example.";',
      '      render();',
      '    }',
      '    return;',
      '  }',
      '  if(br.phase === "micro_lesson"){',
      '    if(idx === it.microLesson.checkAnswer){',
      '      finishItem(it, true, "micro_lesson", 2, 3, "", "You applied the rule on the fresh check.");',
      '    } else {',
      '      var cyc = (state.cycles[key] || 0) + 1; state.cycles[key] = cyc;',
      '      if(cyc >= DATA.maxMicroLessonCycles){',
      '        if(!isFlagged(it)) state.alerts.push({ id:key, step:it.step, skillCode:it.skillCode, skillName:it.skillName, word:it.targetWord || it.id });',
      '        finishItem(it, false, "micro_lesson", 2, 3, "needs_teacher", "Good effort — your teacher has a quick 5-minute tip for this pattern. Let us switch to a skill you are ready for now.", true);',
      '      } else {',
      '        finishItem(it, false, "micro_lesson", 2, 3, "", "No worries — we will take a quick breather and try this pattern once more later.", false);',
      '      }',
      '    }',
      '  }',
      '}',
      'function finishItem(it, ok, mode, lvl, seen, teachKind, msg, pivot){',
      '  var review=state.branch.practice;',
      '  delete state.pending[it.step];',
      '  if(!review) state.doneIds.push(it.id);',
      '  var first = !review && !!ok && lvl===0 && seen===1;',
      '  state.turns[it.step]=(state.turns[it.step]||0)+1;',
      '  delete state.review[it.id];',
      '  if((!review && !first || !ok) && !isFlagged(it)) state.review[it.id]=state.turns[it.step]+2;',
      '  if(first && state.independent.indexOf(it.id)<0) state.independent.push(it.id);',
      '  if(ok) state.cycles["step"+it.step+":"+it.skillCode]=0;',
      '  rememberAnswer({itemId:it.id, activity:teachKind==="needs_teacher"?"pathway_needs_teacher":"pathway_step", word:it.targetWord||it.id, target:"step_"+it.step+":"+it.skillCode,',
      '    responses:state.branch.responses.slice(), responsePhases:state.branch.phases.slice(),',
      '    practice:review, scored:!review, prompt:it.prompt, stimulus:it.stimulus,',
      '    supports:Object.assign({},state.branch.phases[0]==="guided"?{clue_requested:1}:{},state.branch.listenRequested?{listen_requested:1}:{}),',
      '    done:true, correct:!!ok, firstTry:first, attempts:state.branch.responses.length, helpMode:mode, helpLevel:lvl, stepsSeen:["standard","guided","micro_lesson"].slice(0,seen),',
      '    missedSound:ok?"":("step_"+it.step+":"+it.skillCode), teachKind:teachKind, taughtFrom:it.strand});',
      '  state.feedback = review && ok ? "Practice complete. Your first answer stays in your results." : msg;',
      '  maybeAdvance();',
      '  startItem(pickNext(it.id, pivot ? it.strand : ""));',
      '}',
      'function goal(step){ return DATA.rules[step].target; }',
      'function maybeAdvance(){',
      '  var step=state.step, progress=coverage(step);',
      '  if(!progress.complete || state.completedSteps.indexOf(step)>=0) return false;',
      '  state.completedSteps.push(step);',
      '  var idx=DATA.windowSteps.indexOf(step);',
      '  var last=idx<0 || idx+1>=DATA.windowSteps.length;',
      '  if(!last) state.step=DATA.windowSteps[idx+1];',
      '  state.celebration={title:"Step "+step+(DATA.schoolMode?" check complete":" practice complete"),',
      '    body:(DATA.schoolMode?"You covered all four strands and completed a Story Check. ":"You completed eight different practice items. ")+',
      '      (last?"You reached the last step in this packet. Save your results.":"Step "+state.step+" is ready.")};',
      '  return true;',
      '}',
      'function startWarmUp(){',
      '  $("pw-tools").open=false;',
      '  state.story=null; state.book=false; state.celebration=null;',
      '  if(DATA.untimedMode){ state.feedback = "Automaticity Warm-Up is skipped while Untimed fluency is active."; render(); return; }',
      '  var pool = DATA.warmUpCards[state.step] || [];',
      '  if(!pool.length){ state.feedback = "No warm-up cards available on this step."; render(); return; }',
      '  state.warmUp = { cards: pool, idx: 0, right: 0, automatic: 0, shownAt: Date.now(), done: false };',
      '  state.feedback = "Calm pattern warm-up ready. No ticking clock — take a smooth steady pace.";',
      '  render();',
      '}',
      'function answerWarmUp(choiceIdx){',
      '  var wu = state.warmUp; if(!wu || wu.done) return;',
      '  var card = wu.cards[wu.idx]; if(!card) return;',
      '  var ms = Math.max(100, Date.now() - wu.shownAt);',
      '  var ok = choiceIdx === card.answer;',
      '  if(ok){ wu.right += 1; if(!wu.interrupted && ms <= 2500) wu.automatic += 1; }',
      '  wu.interrupted=false;',
      '  rememberAnswer({itemId:card.id, activity:"pathway_warmup", word:card.choices[card.answer], prompt:card.prompt, stimulus:card.stimulus, target:"step_"+card.step+":"+card.skillCode, responses:[card.choices[choiceIdx]], correct:ok, attempts:1, firstTry:false, done:true, practice:true, scored:false});',
      '  wu.idx += 1;',
      '  if(wu.idx >= wu.cards.length){ wu.done = true; } else { wu.shownAt = Date.now(); }',
      '  render();',
      '}',
      'function applyZen(){',
      '  document.body.classList.toggle("is-zen", !!state.zenMode);',
      '  var zb = $("pw-zen"); if(zb){ zb.setAttribute("aria-pressed", state.zenMode ? "true" : "false"); zb.textContent = state.zenMode ? "Teacher tools" : "Focus mode"; }',
      '}',
      'function applySrQuiet(announce){',
      '  var on = !!state.srQuiet;',
      '  if(on) document.documentElement.setAttribute("data-sr-quiet", "1");',
      '  else document.documentElement.removeAttribute("data-sr-quiet");',
      '  var sb = $("pw-sr-quiet"); if(sb) sb.setAttribute("aria-pressed", on ? "true" : "false");',
      '  if(on) stopPlayback();',
      '  if(announce){ $("pw-audio-status").textContent = on ? "Screen reader mode on. Automatic audio silenced." : "Screen reader mode off."; }',
      '}',
      'function csvCell(v){ var s=String(v==null?"":v); if(/^[=+@\\t\\r]|^-(?!\\d+(?:\\.\\d+)?$)/.test(s)) s="\'"+s; return /[",\\r\\n]/.test(s) ? \'"\'+s.replace(/"/g,\'""\')+\'"\' : s; }',
      'function buildResultObj(){',
      '  var now = localStamp(Date.now());',
      '  var graded=state.history.filter(function(a){return !a.practice;});',
      '  var step=state.returnStep || state.step;',
      '  return {kind:"alloflow-take-home-result", schemaVersion:3, player:"alloflow-reading-pathway-window/1", sessionId:state.sessionId,',
      '    packet:{id:"guided-pathway-window-step-"+step, version:"v2", engine:"alloflow-packet/1", mode:"practice", measure:"guided_pathway", pathwayStep:step},',
      '    pathwayEvidence:{route:"offline",contentVersion:DATA.contentVersion,rule:DATA.schoolMode?DATA.rules[step].version:"practice-2",coverage:DATA.schoolMode?DATA.windowSteps.map(coverage):[]},',
      '    lessonId:"guided-pathway-window", revision:"v2", lessonTitle:"Guided Reading Pathway Offline Window · Step "+step,',
      '    activityTitles:{pathway_step:"Guided Reading Pathway",pathway_needs_teacher:"Needs 5-Min Teacher Lesson"},',
      '    score:{measure:"guided_pathway",unit:"milestone_1_to_16",value:step,total:graded.length,right:graded.filter(function(a){return a.correct;}).length},',
      '    learner:state.learner,learnerName:state.learner, startedLocal:state.startedAt, finishedLocal:now, durationMs:state.activeMs, activeMs:state.activeMs, items:state.history.slice()};',
      '}',
      'function downloadFile(name, text, mime, pause){',
      '  var url = "", a = null;',
      '  try {',
      '    var blob = new Blob([text], { type: mime });',
      '    url = URL.createObjectURL(blob);',
      '    a = document.createElement("a"); a.href = url; a.download = name; document.body.appendChild(a);',
      '    try { a.click(); } finally { a.remove(); }',
      '    if(pause){',
      '      $("pw-tools").open=false;',
      '      $("pw-save-status").textContent="Check your downloads for Continue. Open the newest copy next time. Keep it private. Use Save work for your teacher.";',
      '    }else{',
      '      state.saved=true; state.lastActive=Date.now(); $("pw-save-status").textContent="Download started. New answers will go in a separate return.";',
      '    }',
      '    var rev = url; url = "";',
      '    setTimeout(function(){ try { URL.revokeObjectURL(rev); } catch (_) {} }, 2000);',
      '  } catch (_) {',
      '    if (a && a.parentNode) { try { a.parentNode.removeChild(a); } catch (__) {} }',
      '    if (url) { try { URL.revokeObjectURL(url); } catch (__) {} }',
      '    $("pw-save-status").textContent="Download did not start. Please try saving again.";',
      '  }',
      '}',
      'function exportJson(){ var r = buildResultObj(); downloadFile("pathway-results-"+state.learner+".json", JSON.stringify(r, null, 2), "application/json"); }',
      'function exportCsv(){',
      '  var r = buildResultObj();',
      '  var head = ["format","session_id","learner","packet_id","packet_version","started_local","finished_local","duration_s","item_id","activity","word","target","scored","correct","first_try","tries","help_mode","help_level","steps_seen","missed_sound","teach_kind","taught_from","responses","supports","route","content_version","scoring_rule","attempted_at","new_item","story_form","story_passed","attempt_number","review_key","item_prompt","item_stimulus","step_coverage"];',
      '  var rows = [head.join(",")];',
      '  r.items.forEach(function(it,i){ rows.push(["alloflow-packet-result/1",r.sessionId,r.learner,r.packet.id,r.packet.version,r.startedLocal,r.finishedLocal,Math.round(r.durationMs/1000),',
      '    it.itemId,it.activity,it.word,it.target,it.practice?0:1,it.correct?1:0,it.firstTry?1:0,it.attempts,it.helpMode,it.helpLevel,(it.stepsSeen||[]).join(">"),it.missedSound,it.teachKind,it.taughtFrom,',
      '    (it.responses||[]).join(" | "),Object.keys(it.supports||{}).map(function(k){return k+":"+it.supports[k];}).join(";"),"offline",DATA.contentVersion,it.rule,it.timestamp,it.newItem?1:0,it.storyForm||"",it.storyPassed?1:0,it.sequence,"",it.prompt,it.stimulus,i===0?JSON.stringify(r.pathwayEvidence.coverage):""].map(csvCell).join(",")); });',
      '  rows.push(["#summary",r.sessionId,"title="+r.lessonTitle,"active_s="+Math.round(r.activeMs/1000)].map(csvCell).join(","));',
      '  downloadFile("pathway-results-"+state.learner+".csv", rows.join("\\n")+"\\n", "text/csv");',
      '}',
      'var storyReader=null, voiceTicket=0, storyProgress={};',
      'var reader;',
      'function continueWork(place){',
      '  if(place){ state=resumePlace(place,DATA); storyProgress=place.storyProgress; }',
      '  reader=illustratedReading(DATA,{document:document,pageAt:state.pageAt,stop:stopPlayback,speak:readLocal,render:render,closeBook:closeBook});',
      '}',
      'function snapshot(save){',
      '  if(save){',
      '    stopPlayback();',
      '    var now=Date.now();',
      '    if(!state.saved) state.activeMs+=Math.min(60000,Math.max(0,now-state.lastActive));',
      '    state.lastActive=now;',
      '  }',
      '  return keepPlace(state,storyProgress);',
      '}',
      'function continueFile(place){',
      '  var program="("+pathwaySession.toString()+")();";',
      '  var lesson=Object.assign({},DATA,{learnerCode:place.protection?"":state.learner});',
      '  return offlineDocument(header,lesson,program,place);',
      '}',
      'function pauseWork(){',
      '  try{',
      '    var copy=continueFile(snapshot(true));',
      '    downloadFile("Continue-"+state.learner+"-step-"+state.step+".html",copy,"text/html;charset=utf-8",true);',
      '  }catch(_){ $("pw-save-status").textContent="Could not make a copy. Keep this page open and try again."; }',
      '}',
      'function closeBook(){ state.book=false; render(); $("pw-book").focus(); }',
      'function stopVoice(){',
      '  voiceTicket++;',
      '  try { if(window.speechSynthesis) window.speechSynthesis.cancel(); } catch(_) {}',
      '}',
      'function stopPlayback(){',
      '  if(storyReader) storyReader.stop();',
      '  if(reader) reader.stop();',
      '  stopVoice();',
      '  var media=document.querySelectorAll("audio");',
      '  for(var mi=0;mi<media.length;mi++){ try{ media[mi].pause(); media[mi].currentTime=0; }catch(_){} }',
      '  $("pw-stop").hidden=true;',
      '  $("pw-audio-status").textContent="";',
      '}',
      'function readLocal(text, done, failed){',
      '  stopVoice();',
      '  var ticket=voiceTicket, synth=window.speechSynthesis;',
      '  function unavailable(){',
      '    if(ticket!==voiceTicket) return;',
      '    voiceTicket++;',
      '    if(failed) failed();',
      '  }',
      '  try {',
      '    var voice=synth && synth.getVoices && synth.getVoices().find(function(v){return v.localService===true && /^en([-_]|$)/i.test(v.lang);});',
      '    if(!voice || typeof window.SpeechSynthesisUtterance!=="function") return false;',
      '    var u=new window.SpeechSynthesisUtterance(text);',
      '    u.lang=voice.lang; u.voice=voice; u.rate=0.92;',
      '    u.onend=function(){if(ticket===voiceTicket && done) done();};',
      '    u.onerror=unavailable;',
      '    synth.speak(u);',
      '    return true;',
      '  } catch(_) { return false; }',
      '}',
      'function storySession(step){',
      '  var list=DATA.storyForms[step];',
      '  if(!list || !list.length) return null;',
      '  var progress=storyProgress[step] || (storyProgress[step]={round:0, current:null, days:{}});',
      '  if(progress.current) return progress.current;',
      '  var cap=list[progress.round%list.length];',
      '  var day=new Date().toDateString();',
      '  return progress.current={cap:cap,index:0,right:0,listenRequested:false,practice:DATA.schoolMode?!!progress.days[cap.form]:progress.days[cap.form]===day};',
      '}',
      'function renderStory(stage,story){',
      '  var cap=story.cap, q=cap.questions[story.index], evidence=q.kind==="evidence_click";',
      '  stage.appendChild(el("h2","",cap.title));',
      '  stage.appendChild(el("p","pw-meta",(story.practice?"Story practice · no new score":"Story Check")+" · Question "+(story.index+1)+" of "+cap.questions.length));',
      '  var access=DATA.schoolMode && cap.step>2 ? el("p","pw-meta",story.readAloud?"Listening practice. Use a new text for an independent check.":"You can hear the question and choices. Listening to the passage makes this a practice reading. Use a new text for an independent check.") : null;',
      '  if(access){access.setAttribute("role","status");stage.appendChild(access);}',
      '  storyReader=storyPanel(stage,cap,story.index,{',
      '    before:stopPlayback, stopSpeech:stopVoice, speak:readLocal,',
      '    load:function(){return DATA.checkAudio[cap.step];},',
      '    listen:function(kind){',
      '      story.listenRequested=true;',
      '      if(kind==="story" && access){story.readAloud=true;story.practice=true;access.textContent="Listening practice. Use a new text for an independent check."; }',
      '    },',
      '    answer:function(n){',
      '      if(story!==state.story || q!==cap.questions[story.index]) return;',
      '      var ok=n===(evidence?q.evidenceIndex:q.answer);',
      '      var text=(evidence?cap.sentences:q.choices)[n];',
      '      var supports=story.listenRequested?{listen_requested:1}:{};',
      '      if(story.readAloud) supports.passage_audio=1;else if(story.practice) supports.story_review=1;',
      '      rememberAnswer({itemId:"story_"+cap.step+"_"+cap.form+"_"+story.index, activity:"pathway_step", word:q.prompt, target:"step_"+cap.step+":"+(evidence?"text_evidence":"story_check"),',
      '        storyForm:cap.form,responses:[text],responsePhases:["standard"],supports:supports,practice:story.practice,scored:!story.practice,',
      '        attempts:1,correct:ok,firstTry:ok&&!story.practice,done:true,helpMode:"standard",helpLevel:0,stepsSeen:["standard"],taughtFrom:"comprehension"});',
      '      story.listenRequested=false;',
      '      if(ok) story.right++;',
      '      if(++story.index===cap.questions.length){',
      '        var progress=storyProgress[cap.step];',
      '        progress.days[cap.form]=new Date().toDateString();',
      '        if(!story.practice && story.right/cap.questions.length>=0.8){',
      '          state.storyPassed[cap.step]=true;',
      '          state.history[state.history.length-1].storyPassed=true;',
      '        }',
      '        progress.round++;',
      '        progress.current=null;',
      '        state.story=null;',
      '        state.feedback=(story.practice?"Story practice · ":"Story Check · ")+story.right+" of "+cap.questions.length+" right. "+(story.readAloud?"Listening practice saved. Choose a new text for an independent check.":story.practice?"Your earlier score stays the same.":(story.right===cap.questions.length?"You found the details.":"Look for the sentence that supports your answer."));',
      '        if(maybeAdvance()){',
      '          startItem(pickNext("","")); focusQuestion(); return;',
      '        }',
      '      }else state.feedback=ok?"Check the next question.":"Look back at the story for the next question.";',
      '      render();',
      '      if(storyReader) storyReader.heading.focus();',
      '      else $("pw-story").focus();',
      '    }',
      '  });',
      '}',
      'function render(){',
      '  stopPlayback(); storyReader=null; reader.reset();',
      '  applyZen();',
      '  $("pw-book").hidden=!DATA.books[state.step];',
      '  $("pw-book").textContent=state.book?"Close book":"Mini-book";',
      '  $("pw-csv").disabled=$("pw-json").disabled=!state.history.length;',
      '  $("pw-story").hidden=!DATA.capstones.some(function(c){return c.step===state.step;});',
      '  $("pw-story").textContent=state.story?"Back to practice":"Story Check";',
      '  var map = $("pw-map"); clear(map);',
      '  DATA.milestones.forEach(function(m){',
      '    var done = coverage(m.step).count;',
      '    var tot = goal(m.step);',
      '    var b = el("button", "pw-step" + (m.step===state.step ? " is-active" : ""), "Step "+m.step+" · "+(state.skin==="cottage" && m.cottageLandmark ? m.cottageLandmark : m.name)+" ("+Math.min(done,tot)+"/"+tot+(DATA.schoolMode?(state.storyPassed[m.step]?" + Story done":" + Story due"):" practice")+")");',
      '    b.type = "button";',
      '    if(m.step===state.step) b.setAttribute("aria-current","step");',
      '    b.addEventListener("click", function(){',
      '      $("pw-tools").open=false; state.story=null; state.book=false; state.celebration=null; state.feedback="";',
      '      state.warmUp=null; state.step=m.step; startItem(pickNext("", "")); focusQuestion();',
      '    });',
      '    map.appendChild(b);',
      '  });',
      '  var stage = $("pw-stage"); clear(stage);',
      '  var alertBox = $("pw-alerts"); clear(alertBox);',
      '  if(state.alerts.length){',
      '    alertBox.appendChild(el("h3", "", "Teacher check-in queue (" + state.alerts.length + ")"));',
      '    state.alerts.forEach(function(a){ alertBox.appendChild(el("p", "", "Step " + a.step + " — " + a.skillName + " (" + a.word + ")")); });',
      '  }',
      '  if(state.celebration){',
      '    var cel = el("div", "pw-celebration"); cel.setAttribute("data-pw-celebration", "1");',
      '    cel.appendChild(el("h2", "", state.celebration.title));',
      '    cel.appendChild(el("p", "", state.celebration.body));',
      '    var cont = el("button", "pw-step is-active", "Continue"); cont.type = "button";',
      '    cont.addEventListener("click", function(){ state.celebration=null; state.feedback=""; render(); focusQuestion(); });',
      '    cel.appendChild(cont); stage.appendChild(cel); return;',
      '  }',
      '  var ms = milestoneInfo(state.step);',
      '  var progress=coverage(ms.step), complete=progress.count;',
      '  var progressLabel="Step "+ms.step+" · "+complete+(complete<goal(ms.step)?" of "+goal(ms.step):"")+" on your own";',
      '  if(DATA.schoolMode && !state.story && !state.book && !state.warmUp){',
      '    var needed=DATA.rules[ms.step].strands.filter(function(s){return progress.counts[s]<DATA.rules[ms.step].perStrand;});',
      '    var labels=DATA.strands.filter(function(s){return needed.indexOf(s.id)>=0;}).map(function(s){return s.label;});',
      '    var note=labels.length?"Answer two new questions on your own in each area. Keep practicing "+labels.join(", ")+".":"All four areas covered.";',
      '    if(progress.pendingLesson) note+=" Review your teacher check-in before moving on.";',
      '    if(!progress.story) note+=" Choose Story Check for a new text.";',
      '    else note+=" Story Check complete.";',
      '    var tracker=el("details","pw-goal");',
      '    tracker.appendChild(el("summary","pw-meta",progressLabel));',
      '    tracker.appendChild(el("p","pw-meta",note));',
      '    if(progress.pendingLesson || (labels.length===0 && !progress.story)) tracker.open=true;',
      '    stage.appendChild(tracker);',
      '  }else stage.appendChild(el("p","pw-meta",progressLabel));',
      '  if(state.feedback) stage.appendChild(el("p", "pw-status", state.feedback));',
      '  if(state.book){ reader.page(stage,state.step); return; }',
      '  if(state.story){ renderStory(stage,state.story); return; }',
      '  if(state.warmUp){',
      '    var wu = state.warmUp;',
      '    var wbox = el("section", "pw-lesson"); wbox.setAttribute("data-pw-warmup", wu.done ? "done" : "active");',
      '    if(wu.done){',
      '      wbox.appendChild(el("h2", "", "Warm-Up Complete"));',
      '      wbox.appendChild(el("p", "", wu.right + " of " + wu.cards.length + " accurate · " + wu.automatic + " correct within 2.5 seconds · " + Math.max(0, wu.right - wu.automatic) + " correct with more time or a pause. This measures time to choose. Check oral reading separately."));',
      '      var doneBtn = el("button", "pw-step is-active", "Back to Guided Practice"); doneBtn.type = "button";',
      '      doneBtn.addEventListener("click", function(){ state.warmUp = null; render(); });',
      '      wbox.appendChild(doneBtn);',
      '    } else {',
      '      var wc = wu.cards[wu.idx];',
      '      wbox.appendChild(el("p", "pw-meta", "Calm Warm-Up · Card " + (wu.idx + 1) + " of " + wu.cards.length + " (no time limit)"));',
      '      wbox.appendChild(el("h2", "", narration.printed(wc.prompt)));',
      '      wbox.appendChild(el("div", "pw-stim", narration.display(wc.stimulus)));',
      '      reader.practice(wbox,wc,"warmup",function(){});',
      '      var wrow = el("div", "pw-choices");',
      '      wc.choices.forEach(function(c, i){ var wb = el("button", "pw-choice", c); wb.type="button"; wb.setAttribute("data-wu-choice", String(i)); wb.addEventListener("click", function(){ answerWarmUp(i); }); wrow.appendChild(wb); });',
      '      wbox.appendChild(wrow);',
      '      var exitW = el("button", "", "Return to Practice"); exitW.type = "button"; exitW.addEventListener("click", function(){ state.warmUp = null; render(); });',
      '      wbox.appendChild(exitW);',
      '    }',
      '    stage.appendChild(wbox); return;',
      '  }',
      '  var it = state.activeItem, br = state.branch;',
      '  if(!it || !br){',
      '    if(DATA.schoolMode){',
      '      var ready=progress.count>=goal(ms.step);',
      '      var allStories=DATA.storyForms[ms.step].every(function(cap){var p=storyProgress[ms.step];return p && p.days[cap.form];});',
      '      var canRead=ready && !progress.story && !allStories;',
      '      stage.appendChild(el("h2","",progress.complete?"Step check complete":canRead?"Ready for your Story Check":"Time for a teacher check-in"));',
      '      if(canRead){',
      '        var openStory=el("button","pw-primary","Start Story Check");',
      '        openStory.type="button"; openStory.onclick=function(){ $("pw-story").click(); }; stage.appendChild(openStory);',
      '      }else if(!progress.complete){',
      '        stage.appendChild(el("p","","Save your results. Ask a teacher for a new example or a lesson. Repeating a question is practice."));',
      '      }',
      '      return;',
      '    }',
      '    stage.appendChild(el("h2","","You have tried all the available questions on this step."));',
      '    stage.appendChild(el("p","","Save your results. You can read a mini-book, try a Story Check or choose another step in Reading tools.")); return;',
      '  }',
      '  if(br.practice) stage.appendChild(el("p","pw-hint","Try again for practice. Your score stays the same.")).setAttribute("data-pw-retry","1");',
      '  var shown=br.phase;',
      '  function heard(){ br.listenRequested=true; }',
      '  function answer(i){ handleChoice(i,br,shown); }',
      '  if(it.pictureChoices){',
      '    reader.pictures(stage,it,shown,function(n){ handleChoice(n,br,shown); },function(){ br.listenRequested=true; },br.phases[0]==="standard"?br.responses[0]:"");',
      '  } else if(br.phase === "micro_lesson"){',
      '    var ml = it.microLesson;',
      '    var box = el("section", "pw-lesson");',
      '    box.appendChild(el("h2", "", "30-Second Mini-Lesson: " + narration.display(ml.ruleTitle)));',
      '    box.appendChild(el("p", "", narration.display(ml.ruleBody)));',
      '    ml.workedExamples.forEach(function(ex){ box.appendChild(el("p", "pw-ex", narration.display(ex.word + " -> " + ex.breakdown + " (" + ex.cue + ")"))); });',
      '    box.appendChild(el("h3", "", "Try one more: " + narration.printed(ml.checkPrompt)));',
      '    var cue=narration.shown(it,shown,!!Object.keys(DATA.practiceAudio).length);',
      '    if(cue) box.appendChild(el("div", "pw-stim", cue));',
      '    reader.practice(box,it,shown,heard);',
      '    reader.choices(box,it,shown,answer,heard);',
      '    stage.appendChild(box);',
      '  } else {',
      '    stage.appendChild(el("h2", "", narration.printed(it.prompt)));',
      '    var stimulus=narration.shown(it,shown,!!Object.keys(DATA.practiceAudio).length);',
      '    if(stimulus && !(br.phase==="guided" && narration.model(it))) stage.appendChild(el("div", "pw-stim", stimulus));',
      '    if(br.phase === "guided" && !narration.model(it)){',
      '      stage.appendChild(el("p", "pw-cue", "Visual clue: " + narration.display(it.visualCue)));',
      '      stage.appendChild(el("p", "pw-hint", "Tip: " + narration.display(it.guidedHint)));',
      '    }',
      '    reader.practice(stage,it,shown,heard);',
      '    reader.choices(stage,it,shown,answer,heard);',
      '  }',
      '  if(br.phase==="standard"){',
      '      reader.beginListening(stage,it,br,heard);',
      '      var help=el("button","pw-btn",it.pictureChoices?(it.phonemeKey?"Hear the sound (clue)":"Hear a rhyme (clue)"):"Show a clue"); help.type="button"; help.setAttribute("data-pw-help","1");',
      '      help.addEventListener("click",function(){',
      '        if(state.branch!==br || br.phase!=="standard") return;',
      '        br.phase="guided"; br.helpLevel=1; br.stepsSeen=2;',
      '        state.feedback="Use the clue, then try the question. This counts as guided practice."; render();',
      '        var hint=stage.querySelector(".pw-word-model, .pw-cue, .pw-picture-model"); if(hint){ hint.tabIndex=-1; hint.focus(); }',
      '        if(!state.srQuiet && it.pictureChoices) reader.listen();',
      '        else if(!state.srQuiet && DATA.practiceAudio[narration.id(narration.question(it.prompt)[0])]) reader.auto();',
      '      }); stage.appendChild(help);',
      '  }',
      '}',
      'function speakNow(){',
      '  if(storyReader){storyReader.listen();return;}',
      '  if(reader.listen()) return;',
      '  stopPlayback();',
      '  var txt=state.celebration ? state.celebration.title+". "+state.celebration.body : "";',
      '  if(!txt) return;',
      '  function unavailable(){',
      '    $("pw-stop").hidden=true;',
      '    $("pw-audio-status").textContent="This question needs an installed English voice. Read along or ask someone to read with you.";',
      '  }',
      '  $("pw-stop").hidden=false;',
      '  if(!readLocal(txt,function(){$("pw-stop").hidden=true;},unavailable)) unavailable();',
      '}',
      '$("pw-stop").addEventListener("click",stopPlayback);',
      'document.addEventListener("visibilitychange",function(){ if(document.hidden && reader && $("pw-work")) stopPlayback(); });',
      '$("pw-listen").addEventListener("click", speakNow);',
      '$("pw-zen").addEventListener("click", function(){ state.zenMode = !state.zenMode; applyZen(); });',
      '$("pw-warmup").addEventListener("click", startWarmUp);',
      '$("pw-book").addEventListener("click",function(){',
      '  if(state.book) { closeBook(); return; }',
      '  if(!DATA.books[state.step]) return;',
      '  state.book=true; state.story=null; state.warmUp=null; state.celebration=null; state.feedback=""; render();',
      '});',
      '$("pw-story").addEventListener("click",function(){',
      '  state.book=false;',
      '  state.story=state.story?null:storySession(state.step);',
      '  state.warmUp=null; state.celebration=null; state.feedback=""; render();',
      '  if(storyReader) storyReader.heading.focus();',
      '});',
      '$("pw-big").addEventListener("click", function(){ this.setAttribute("aria-pressed",String(document.body.classList.toggle("is-big"))); });',
      '$("pw-hc").addEventListener("click", function(){ this.setAttribute("aria-pressed",String(document.body.classList.toggle("is-hc"))); });',
      '$("pw-sr-quiet").addEventListener("click", function(){ state.srQuiet = !state.srQuiet; applySrQuiet(true); });',
      '$("pw-csv").addEventListener("click", exportCsv);',
      '$("pw-json").addEventListener("click", exportJson);',
      'document.addEventListener("keydown", function(e){',
      '  if(!$("pw-work") || $("pw-work").hidden || (e.target && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName))) return;',
      '  if(e.defaultPrevented || e.repeat || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;',
      '  if(e.key === "Escape" && state.celebration){ state.celebration = null; render(); }',
      '  else if(e.key === "Escape"){ stopPlayback(); }',
      '  else if(e.key === "r" || e.key === "R" || e.key === "h" || e.key === "H"){ speakNow(); }',
      '  else if(/^[1-4]$/.test(e.key) && state.warmUp && !state.warmUp.done){ var wb = document.querySelector("[data-wu-choice=\\""+(Number(e.key)-1)+"\\"]"); if(wb) wb.click(); }',
      '  else if(/^[1-4]$/.test(e.key) && !state.celebration && !state.warmUp){ var pb = document.querySelector("[data-pw-choice=\\""+(Number(e.key)-1)+"\\"]"); if(pb) pb.click(); }',
      '});',
      'if(!guidedPause({makePause:makePause, data:DATA, legacy:pauseWork, place:snapshot, serialize:continueFile, resume:continueWork,',
      '  learner:function(){return state.learner;}, step:function(){return state.step;}, stop:function(){if(reader) stopPlayback();},',
      '  start:function(){startItem(pickNext("",""));focusQuestion();}})) return;',
      'startItem(pickNext("", ""));',
      '})();',
    ].join('\n');
  }

  function buildOfflineWindowHtml(options) {
    var payload = buildPayload(options);
    if (options && options.requireCheckAudio && payload.windowSteps.some(function (step) { return !payload.checkAudio[step]; })) {
      throw new Error('Story Check audio is incomplete. Try again or clear the recording option for a smaller file.');
    }
    var title = 'Guided Reading Pathway — Steps ' + payload.windowSteps[0] + ' to ' + payload.windowSteps[payload.windowSteps.length - 1];
    var css = [
      '*{box-sizing:border-box}',
      'body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#faf8f3;color:#1f2933;line-height:1.5;padding:1rem}',
      'body.is-big{font-size:1.25rem}',
      'body.is-hc{background:#000;color:#fff}',
      'body.is-hc .pw-card,body.is-hc .pw-choice,body.is-hc .pw-step{background:#000;color:#fff;border-color:#ff0}',
      '.pw-wrap{max-width:48rem;margin:0 auto}',
      '.pw-top{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;justify-content:space-between;margin-bottom:1rem}',
      '.pw-bar{display:flex;flex-wrap:wrap;gap:.5rem}',
      'button{font:inherit;cursor:pointer;min-height:44px;padding:.55rem .9rem;border-radius:10px;border:2px solid #cbd5e1;background:#fff;color:#1f2933;font-weight:600}',
      'button:focus-visible{outline:3px solid #0f766e;outline-offset:2px}',
      '.pw-step.is-active{background:#0f766e;color:#fff;border-color:#0f766e}',
      '.pw-card{background:#fff;border:2px solid #d6d3cd;border-radius:16px;padding:1.25rem;margin:1rem 0}',
      '.pw-stim{font-size:1.5rem;font-weight:700;letter-spacing:.02em;padding:.9rem 1rem;border-radius:12px;background:#f3f0e8;margin:.75rem 0;text-align:center}',
      'body.is-hc .pw-stim{background:#111;border:2px solid #ff0}',
      '.pw-choices{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(12rem,100%),1fr));gap:.75rem;margin-top:1rem}',
      '.pw-choice{text-align:left;padding:.85rem 1rem;font-size:1.05rem}',
      '.pw-listening-tools{display:flex;gap:.4rem;flex-wrap:wrap;margin:.5rem 0}.pw-listening-tools button{padding:.4rem .65rem}.pw-listening-tools button[aria-pressed=true]{background:#ddf5ec;color:#105343;border-color:#257663}',
      '.pw-listening-tools #pw-playback button{background:#0f625c;color:white;border-color:#0f625c}.pw-listening-pair{display:grid;gap:.35rem;min-width:0}.pw-listening-pair button{padding:.5rem;overflow-wrap:anywhere}.pw-listening-pair .pw-choice{text-align:center}.pw-listening-pair .pw-choice svg{display:block;margin:auto;width:min(100%,6rem);max-height:13vh}',
      '@media(max-width:36rem){.pw-listening-tools button{font-size:.93em;padding-inline:.42rem}.pw-listening-tools button:only-child{width:100%}}',
      '.pw-choices:has(.pw-listening-pair){grid-template-columns:repeat(4,minmax(0,1fr));margin-bottom:1rem}@media(max-width:36rem){.pw-choices:has(.pw-listening-pair){grid-template-columns:repeat(2,minmax(0,1fr))}}',
      '.pw-card [hidden]{display:none!important}.pw-picture [data-pw-caption]{display:block}.pw-card .pw-picture-grid .pw-picture span{overflow-wrap:anywhere}',
      '.pw-wrap{overflow-wrap:anywhere}button:disabled{opacity:.65;cursor:default}',
      '.pw-capstone-passage{line-height:1.75;margin:1rem 0}.pw-evidence-sentence{display:block;width:100%;text-align:left;margin:.55rem 0}',
      '.pw-story-panel button{min-height:44px}.pw-story-panel .pw-choices{margin-top:1rem}.pw-story-panel .is-speaking{outline:3px solid #ac640c;background:#ffebae;color:#241502}',
      'button[hidden]{display:none}.pw-story-panel .pw-choice:focus-visible{outline:3px solid currentColor;outline-offset:2px}',
      'body.is-hc .pw-lesson,body.is-hc .pw-cue,body.is-hc .pw-status,body.is-hc .pw-celebration{background:#111;color:#fff}body.is-hc .pw-meta,body.is-hc .pw-note,body.is-hc .pw-hint{color:#eee}',
      'body.is-hc .pw-book-word,body.is-hc .pw-listening-tools button[aria-pressed=true],body.is-hc .pw-primary{background:#000;color:#fff;border-color:#ff0}body.is-hc .pw-key-word{color:#ff0}body.is-hc .pw-choice:hover{background:#111;color:#fff;border-color:#ff0}body.is-hc .pw-top summary{color:#ff0}',
      '.pw-choice:hover{border-color:#0f766e;background:#f0fdfa}',
      '.pw-cue{background:#fef3c7;border-left:4px solid #b45309;padding:.6rem .85rem;border-radius:8px;font-weight:700}',
      '.pw-hint{color:#334155}',
      '.pw-lesson{background:#eef7f5;border:2px solid #0f766e;border-radius:12px;padding:1rem}',
      '.pw-ex{font-weight:600;margin:.35rem 0}',
      '.pw-status{padding:.6rem .85rem;border-radius:8px;background:#f1f5f9;font-weight:600}',
      '.pw-meta{font-size:.9rem;color:#475569;margin-top:0}',
      '.pw-note{font-size:.85rem;color:#475569;margin-top:1.5rem}',
      '.pw-celebration{background:#fefce8;border:2px solid #ca8a04;border-radius:14px;padding:1rem;margin-bottom:1rem}',
      'body.is-zen .pw-teacher-only,body.is-zen #pw-map,body.is-zen #pw-alerts{display:none}',
      '.pw-wrap{font-variant-numeric:tabular-nums}.pw-top{gap:.45rem;margin-bottom:.35rem}.pw-top h1{font-size:1.24em;line-height:1.2;margin:0}.pw-top p{margin:.2rem 0 0}',
      '.pw-top button,.pw-top summary{padding:.4rem .7rem;font-size:.96em}.pw-top summary{min-height:44px;cursor:pointer;color:#0f5a55;font-weight:700;text-decoration:underline;text-underline-offset:.24em}',
      '.pw-top details[open]{width:100%}#pw-map{margin-top:.6rem}.pw-wrap p:empty,#pw-alerts:empty{display:none}',
      '#pw-playback{display:contents}#pw-stop,#pw-listen{min-width:5.5em}#pw-stop:not([hidden])+#pw-listen{display:none}.pw-top>.pw-bar{width:100%;align-items:baseline}',
      '.pw-replay{display:flex;align-items:center;justify-content:center;gap:.45rem}.pw-replay svg{width:1.2em;height:1.2em}.pw-top button{max-width:100%}',
      '.pw-word-model{display:grid;gap:.65rem;max-width:34rem;margin:.4rem auto .85rem;}',
      '.pw-word-model .pw-context{font-size:1.15em;line-height:1.6;overflow-wrap:anywhere;}',
      '.pw-word-model .pw-marked-word{white-space:nowrap;}',
      '.pw-word-model .pw-marked-word u{text-decoration:underline;text-decoration-thickness:.15em;text-underline-offset:.18em;}',
      '.pw-word-model .pw-word-note{margin:0;line-height:1.45;}',
      '.pw-model-top{display:flex;flex-wrap:wrap;gap:.75rem;align-items:center;}',
      '.pw-model-top p{margin:0;line-height:1.35;flex:1 1 9.5em;}',
      '.pw-sound-parts{display:flex;gap:.35rem;justify-content:center;flex-wrap:wrap;}',
      '.pw-word-model button, .pw-word-model .pw-part{box-sizing:border-box;font:inherit;border-radius:.65rem;min-height:44px;border:1px solid currentColor;background:var(--surface, #fff);color:inherit;}',
      '.pw-word-model button{cursor:pointer;}',
      '.pw-word-model .pw-part{min-width:44px;padding:.35rem .22rem;display:grid;gap:.125rem;place-content:center;text-align:center;flex:1 0 auto;max-width:6em;}',
      '.pw-word-model .pw-part strong{font-size:1.45em;line-height:1.12;}',
      '.pw-word-model .pw-part.is-focus{box-shadow:inset 0 -5px var(--accent, #0f625c);}',
      '.pw-word-model span.pw-part{border-style:dashed;}',
      '.pw-word-model .pw-anchor{display:grid;gap:.2rem;padding:.35rem .55rem;justify-items:center;}',
      '.pw-word-model .pw-anchor svg{width:4rem;height:4rem;forced-color-adjust:none;}',
      '.pw-word-model .pw-blend{justify-self:center;padding:.45rem .85rem;font-weight:600;}',
      '.pw-word-model button:focus-visible{outline:3px solid var(--accent, #0f625c);outline-offset:2px;}',
      '.pw-word-model button:hover{text-decoration:underline;}',
      '.pw-word-model button.is-speaking{background:#ffebae;color:#241502;outline:3px solid #ac640c;outline-offset:1px;}',
      '.pw-word-model button:focus-visible.is-speaking{outline-style:double;outline-width:5px;}',
      'body.is-hc .pw-word-model{--surface:#000;--accent:#ff0;color:#fff}',
      '.pw-goal summary{min-height:32px;cursor:pointer;padding:.25rem 0;text-decoration:underline;text-underline-offset:.2em}.pw-goal summary:focus-visible{outline:3px solid currentColor;outline-offset:2px}',
      '.pw-card h2{font-size:1.28em;line-height:1.3;margin:.35rem 0 .65rem}.pw-meta{margin-bottom:.45rem}.pw-primary{background:#0f625c;color:white;border-color:#0f625c}',
      '.pw-reader>svg{width:min(100%,21rem);max-height:23vh;display:block;margin:.4rem auto}.pw-reader>.pw-bar{margin-top:1rem}.pw-reader .pw-hint{font-size:.9em;margin-bottom:.2rem}',
      '.pw-book-words{display:flex;flex-wrap:wrap;justify-content:center;gap:.23rem}.pw-book-word{max-width:100%;font-size:1.26em;padding:.25em .32em;background:#f7fafc;border:1px solid #cbd5e1;font-weight:500}',
      '.pw-reading-guide{max-width:43rem;margin:.9rem auto;text-align:left;line-height:1.5;overflow-wrap:anywhere}.pw-reading-guide details{border-top:1px solid currentColor;padding-block:.12rem}.pw-reading-guide details details{margin-inline-start:.6em}.pw-reading-guide summary{cursor:pointer;font-weight:700;padding:.7em .15em}.pw-reading-guide summary:focus-visible{outline:3px solid currentColor;outline-offset:1px}.pw-reading-guide .pw-pattern-copy{font-size:1.3em;line-height:1.75;letter-spacing:.025em}',
      '.pw-key-word{color:#3e3b91;text-decoration:underline;text-decoration-thickness:.12em;text-underline-offset:.22em;font-weight:700}',
      '.pw-picture-model{display:flex;flex-wrap:wrap;gap:.45rem;justify-content:center;margin:.65rem 0}.pw-model-word{display:flex;align-items:center;justify-content:center;min-width:0;gap:.42rem;flex:1 1 7rem;max-width:16rem;padding:.35rem}.pw-model-word svg{width:clamp(2.1rem,10vw,3.6rem);height:auto}.pw-model-word span{display:grid;text-align:start;gap:.1em}.pw-picture-model .is-speaking svg{forced-color-adjust:none}',
      '.pw-picture-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.75rem;margin:.85rem 0}.pw-picture-pair{display:grid;gap:.28rem}.pw-picture{text-align:center;min-width:0;padding:.35rem}',
      '.pw-picture svg{display:block;margin:auto;width:min(100%,8rem);max-height:16vh}.pw-replay{font-size:.95em;padding:.3rem}.pw-pictures .pw-bar button{min-width:0}',
      'body.is-hc button,body.is-hc summary{background:black;color:white;border-color:#ff0}body.is-hc button:focus-visible,body.is-hc summary:focus-visible{outline:3px solid #fff;outline-offset:2px}',
      'body.is-hc .pw-step.is-active,body .pw-card .is-speaking,body.is-hc .pw-card .is-speaking{background:#ffebae;color:#241502;outline:3px solid #ac640c;outline-offset:1px}',
      'body.is-hc .pw-card .is-speaking{outline-color:white}body.is-hc .pw-step.is-active:focus-visible{outline:5px double #fff;outline-offset:2px}body.is-hc .pw-skip:focus-visible{background:#000;color:#ff0;outline:3px solid #fff;outline-offset:2px}button{touch-action:manipulation}button:focus-visible.is-speaking{outline-style:double;outline-width:5px}',
      '@media(max-width:36rem){body{padding:.6rem}.pw-card{padding:.75rem;margin:.65rem 0}.pw-top h1{font-size:1.08em}.pw-bar{gap:.35rem}.pw-top button,.pw-top summary{padding:.36rem .55rem}.pw-picture-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:.55rem}.pw-picture svg{max-height:13vh}.pw-card h2{font-size:1.16em}.pw-stim{font-size:1.25em}.pw-pictures .pw-primary{width:100%}}',
      '@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}',
      '.pw-skip{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}.pw-skip:focus,.pw-skip:focus-visible{position:static;display:inline-block;width:auto;height:auto;margin:0 0 .6rem;overflow:visible;clip-path:none;white-space:normal;padding:.5rem .9rem;border-radius:10px;background:#0f625c;color:#fff;font-weight:700;text-decoration:none;outline:3px solid #0f766e;outline-offset:2px}',
      '@media (prefers-color-scheme:dark){body:not(.is-hc){background:#0f172a;color:#f1f5f9}body:not(.is-hc) button{background:#1e293b;color:#f1f5f9;border-color:#475569}body:not(.is-hc) button:focus-visible{outline-color:#38bdf8}body:not(.is-hc) .pw-card{background:#1e293b;border-color:#475569}body:not(.is-hc) .pw-stim,body:not(.is-hc) .pw-status{background:#0f172a;color:#f1f5f9}body:not(.is-hc) .pw-choice:hover{background:#334155;border-color:#38bdf8}body:not(.is-hc) .pw-cue{background:#451a03;color:#fef3c7;border-left-color:#f59e0b}body:not(.is-hc) .pw-lesson{background:#042f2e;color:#f0fdfa;border-color:#2dd4bf}body:not(.is-hc) .pw-celebration{background:#422006;color:#fef9c3;border-color:#eab308}body:not(.is-hc) .pw-meta,body:not(.is-hc) .pw-note,body:not(.is-hc) .pw-hint{color:#cbd5e1}body:not(.is-hc) .pw-top summary{color:#7dd3fc}body:not(.is-hc) .pw-book-word{background:#0f172a;color:#f8fafc;border-color:#475569}body:not(.is-hc) .pw-key-word{color:#a5b4fc}body:not(.is-hc) .pw-listening-tools button[aria-pressed=true]{background:#064e3b;color:#ecfdf5;border-color:#34d399}body:not(.is-hc) .pw-word-model{--surface:#1e293b;--accent:#38bdf8}}',
      '@media (forced-colors:active){body,.pw-card,.pw-stim,.pw-cue,.pw-lesson,.pw-status,.pw-celebration,.pw-book-word{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}button,summary{background:ButtonFace!important;color:ButtonText!important;border-color:ButtonText!important}.pw-step.is-active,.pw-primary,.pw-listening-tools button[aria-pressed=true],.is-speaking{forced-color-adjust:none;background:Highlight!important;color:HighlightText!important;border-color:Highlight!important}button:focus-visible,summary:focus-visible,.pw-skip:focus-visible{outline:3px solid Highlight!important;outline-offset:2px}}',
    ].join('');

    var header = [
      '<!doctype html>',
      '<html lang="en">',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width,initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data:; media-src data:; object-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">',
      '<title>' + escapeHtml(title) + '</title>',
      '<style>' + css + '</style>',
      '</head>',
      '<body>',
      '<a class="pw-skip" href="#pw-stage">Skip to reading activity</a>',
      '<template id="pw-vector"><svg aria-hidden="true" focusable="false"></svg></template>',
      '<template id="pw-speaker"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 9h4l5-5v16l-5-5H3zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14"/></svg></template>',
      '<section class="pw-wrap" id="pw-opening" hidden><h1>Continue your reading</h1><div id="pw-unlock"></div><p id="pw-opening-status" role="status" tabindex="-1"></p><button type="button" id="pw-opening-close">Close this turn</button></section>',
      '<main class="pw-wrap" id="pw-work">',
      '<header class="pw-top">',
      '<div><h1>' + escapeHtml(title) + '</h1><p class="pw-meta"><span id="pw-learner"></span> · Offline practice</p></div>',
      '<div class="pw-bar">',
      '<span id="pw-playback"><button type="button" id="pw-stop" aria-label="Stop reading" hidden>Stop</button>',
      '<button type="button" id="pw-listen" class="pw-replay">Listen</button></span>',
      '<button type="button" id="pw-book">Mini-book</button>',
      '<button type="button" id="pw-story">Story Check</button>',
      '<button type="button" id="pw-json" class="pw-primary" aria-label="Save work as a JSON results file" disabled>Save work</button>',
      '<details id="pw-tools"><summary>Reading tools</summary><div class="pw-bar">',
      '<button type="button" id="pw-zen" aria-pressed="' + (payload.zenMode ? 'true' : 'false') + '">' + (payload.zenMode ? 'Teacher tools' : 'Focus mode') + '</button>',
      '<button type="button" id="pw-warmup">Warm-Up</button>',
      '<button type="button" id="pw-end">Clear this turn</button>',
      '<button type="button" id="pw-big" aria-pressed="false">Larger text</button>',
      '<button type="button" id="pw-hc" aria-pressed="false">High contrast</button>',
      '<button type="button" id="pw-sr-quiet" aria-pressed="false">Screen reader mode (quiet audio)</button>',
      '<button type="button" id="pw-csv" class="pw-teacher-only" disabled>Save results (.csv)</button>',
      '</div>',
      '<div id="pw-end-choice" role="group" aria-label="Clear this turn" hidden><p>Unsaved answers will be lost. Verify your file first. Downloads stay on the device.</p><button type="button" id="pw-keep">Keep working</button> <button type="button" id="pw-end-confirm">Clear and end this turn</button></div>',
      '<details id="pw-save-later"><summary>Save and Continue Later</summary>',
      '<p id="pw-private" class="pw-meta">Open your newest Continue file to pick up here. Anyone with an unprotected copy can read your answers. Save only in your private folder. If Downloads is shared, use a password or ask your teacher for help. Earlier copies stay as they were.</p>',
      '<div id="pw-protection"></div><button type="button" id="pw-pause" aria-describedby="pw-private">Pause and save a copy</button>',
      '<p id="pw-private-status" role="status" tabindex="-1"></p></details>',
      '<nav id="pw-map" class="pw-bar" aria-label="Included milestones"></nav></details></div>',
      '</header>',
      '<p id="pw-save-status" role="status"></p>',
      '<p id="pw-audio-status" role="status"></p>',
      '<section id="pw-stage" class="pw-card" aria-live="polite" tabindex="-1"></section>',
      '<section id="pw-alerts" class="pw-card" aria-live="polite"></section>',
      '<p class="pw-note">' + escapeHtml(payload.disclaimer) + '</p>',
      '</main>',
    ].join('\n');
    var loader = readingLoader();
    var program = buildRuntimeScript(header, loader);
    var pin = loader && loader.sha256 && loader.sha256(program);
    if (pin) payload.programHash = pin.base64;
    return offlineDocument(header, payload, program, null);
  }

  var api = {
    VERSION: VERSION,
    computeWindowSteps: computeWindowSteps,
    stepMedia: stepMedia,
    buildPayload: buildPayload,
    narration: narration,
    listeningView: listeningView,
    soundModelPanel: soundModelPanel,
    soundTargets: soundTargets,
    storyPanel: storyPanel,
    readingGuide: readingGuide,
    buildOfflineWindowHtml: buildOfflineWindowHtml,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AlloPacketPathwayBuilder = api;
}(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this)));
