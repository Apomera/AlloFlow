// AlloFlow Guided Reading Pathway — Structured-Literacy Milestone & Item Bank.
// Plain UMD script for browser pages (window.AlloReadingPathwayBank) and Node (module.exports).
// Zero AI, zero accounts, zero network calls, zero markup strings, deterministic data.
// Grade-label-free 10-step foundational sequence bridging Sound Skills, 8 Word Reading Check steps,
// and the 3 Secondary Reading Tracks (Foundational Bridge, Intermediate Builder, Advanced Reader).
(function (root) {
  'use strict';

  var VERSION = 'alloflow-reading-pathway-bank/2';
  var wordModels = root && root.AlloPathwayWordModels;
  if (!wordModels && typeof module === 'object' && module.exports && typeof require === 'function') {
    wordModels = require('./packets_pathway_word_models.js');
  }
  var checks = root && root.AlloPathwayChecks;
  if (!checks && typeof module !== 'undefined' && module.exports && typeof require === 'function') {
    checks = require('./packets_pathway_checks.js');
  }

  var STRANDS = [
    { id: 'phonological', label: 'Hearing Sounds', shortLabel: 'Sounds', summary: 'Rhyming, syllable beats, and hearing individual sounds in spoken words.' },
    { id: 'phonics', label: 'Word Patterns', shortLabel: 'Patterns', summary: 'Matching letters and letter teams to sounds to read and spell words.' },
    { id: 'structural', label: 'Syllables & Word Parts', shortLabel: 'Word Parts', summary: 'Breaking longer words into syllables, prefixes, roots, and endings.' },
    { id: 'fluency', label: 'Smooth Reading', shortLabel: 'Smoothness', summary: 'Reading phrases and short sentences accurately with steady phrasing.' },
    { id: 'vocabulary', label: 'Word Meaning', shortLabel: 'Meaning', summary: 'Using word parts and sentence clues to understand new words.' },
    { id: 'comprehension', label: 'Making Meaning', shortLabel: 'Ideas', summary: 'Tracking key details, cause and effect, and main ideas in short texts.' },
  ];

  var SECONDARY_TRACKS = {
    bridge: {
      id: 'bridge',
      label: 'Foundational Bridge',
      summary: 'High-interest multisyllabic decoding, core prefixes/suffixes, clear clause structure, and scaffolded reading.',
      packsHref: 'packets-packs.html#path=path_68_reading',
      morphHref: 'packets-morphology.html',
      grammarHref: 'packets-grammar.html',
      compHref: 'packets-comprehension.html',
    },
    builder: {
      id: 'builder',
      label: 'Intermediate Builder',
      summary: 'Latin and Greek word roots, academic sentence combining, and evidence-based comprehension.',
      packsHref: 'packets-packs.html#path=path_912_reading',
      morphHref: 'packets-morphology.html',
      grammarHref: 'packets-grammar.html',
      compHref: 'packets-comprehension.html',
    },
    advanced: {
      id: 'advanced',
      label: 'Advanced Reader',
      summary: 'Assimilated prefixes, parallel academic syntax, and paired-text argument analysis.',
      packsHref: 'packets-packs.html#path=path_912_reading',
      morphHref: 'packets-morphology.html',
      grammarHref: 'packets-grammar.html',
      compHref: 'packets-comprehension.html',
    },
  };

  var MILESTONES = [
    {
      step: 1,
      id: 'listening_meadow',
      name: 'Listening & Rhyme',
      cottageLandmark: 'Listening Meadow',
      shortName: 'Step 1',
      catTier: null,
      strands: ['phonological', 'vocabulary'],
      targetPattern: 'Rhyme, syllable beats, and first sounds',
      description: 'Hear rhyming endings, clap syllable beats, and notice the first sound in everyday spoken words.',
      diStudioHref: 'packets-make.html#teach=1',
      diStudioLabel: 'Launch 5-min Sound Skills DI Script',
      diCue: 'I do: say two words slowly and stretch the ending rhyme (sun / fun). We do: clap syllable beats together (bas-ket = 2). You do: student taps each beat and names the first sound.',
      storyTrailHref: 'packets-story-trail.html',
      skillBuilderWords: ['sun', 'fun', 'cat', 'hat', 'mop', 'top', 'basket', 'window', 'tiger', 'pencil'],
      skillBuilderSentences: [
        'The big sun shines on the rug.',
        'Tap two beats for the word basket.',
        'Listen for the first sound in map and moon.',
      ],
    },
    {
      step: 2,
      id: 'sound_cottage',
      name: 'Sounds & Letters',
      cottageLandmark: 'Lantern Porch',
      shortName: 'Step 2',
      catTier: null,
      strands: ['phonological', 'phonics'],
      targetPattern: 'Blending 2-3 sounds and short-vowel letter sounds',
      description: 'Blend three spoken sounds into a word, break a word into sounds, and link short vowels (a, e, i, o, u) to letters.',
      diStudioHref: 'packets-make.html#teach=1',
      diStudioLabel: 'Launch 5-min Sound Blending DI Script',
      diCue: 'I do: hold continuous sounds smoothly (/m/-/a/-/p/ -> map). We do: sweep one finger across three sound boxes together. You do: student blends 4 fresh words without pausing.',
      storyTrailHref: 'packets-story-trail.html',
      skillBuilderWords: ['map', 'sit', 'peg', 'hot', 'cup', 'fan', 'fin', 'log', 'mud', 'net'],
      skillBuilderSentences: [
        'Sam has a red cup and a map.',
        'The pet pig sat in the mud.',
        'Mom got a hot pot on the top.',
      ],
    },
    {
      step: 3,
      id: 'cvc',
      name: 'Short Vowel Words',
      cottageLandmark: 'Cottage Garden',
      shortName: 'Step 3',
      catTier: 1,
      strands: ['phonics', 'fluency', 'comprehension'],
      targetPattern: 'Short vowel CVC words (cat, sun, hop, pen, pig)',
      description: 'Read, spell, and understand three-sound short-vowel words in phrases and short stories.',
      diStudioHref: 'packets-chain-teach.html',
      diStudioLabel: 'Launch 5-min Word Chaining DI Script',
      diCue: 'I do: tap each sound in cat -> change /c/ to /h/ -> hat -> change /a/ to /o/ -> hot. We do: swap one tile together. You do: student builds and reads a 5-word chain.',
      storyTrailHref: 'packets-story-trail.html',
      skillBuilderWords: ['cat', 'hat', 'hot', 'hop', 'top', 'tap', 'map', 'mop', 'pen', 'pin'],
      skillBuilderSentences: [
        'The tan dog ran to the big log.',
        'Ben had a red pen in his bag.',
        'The wet cub can nap in the sun.',
      ],
    },
    {
      step: 4,
      id: 'digraphs',
      name: 'Digraphs & Doubled Endings',
      cottageLandmark: 'Pebble Brook',
      shortName: 'Step 4',
      catTier: 2,
      strands: ['phonics', 'structural', 'vocabulary'],
      targetPattern: 'Two letters, one sound (sh, ch, th, wh, ck, ng) and ff, ll, ss',
      description: 'Recognize consonant teams that make one single sound and doubled endings after short vowels.',
      diStudioHref: 'packets-chain-teach.html',
      diStudioLabel: 'Launch 5-min Digraph Chaining DI Script',
      diCue: 'I do: frame sh in one single sound box (sh-i-p = 3 sounds, 4 letters). We do: sort ch vs sh and ck endings together. You do: student maps 6 digraph words.',
      storyTrailHref: 'packets-story-trail.html',
      skillBuilderWords: ['ship', 'shop', 'chop', 'chip', 'chin', 'thin', 'back', 'duck', 'bell', 'moss'],
      skillBuilderSentences: [
        'Beth saw a big fish by the dock.',
        'Chad will ring the brass bell on the hill.',
        'The thick shell fell on the soft moss.',
      ],
    },
    {
      step: 5,
      id: 'blends',
      name: 'Consonant Blends',
      cottageLandmark: 'Pine Ridge',
      shortName: 'Step 5',
      catTier: 3,
      strands: ['phonics', 'fluency', 'comprehension'],
      targetPattern: 'Initial and final consonant blends (frog, plant, lamp, crisp)',
      description: 'Keep every consonant sound clear inside beginning and ending blends while reading smooth phrases.',
      diStudioHref: 'packets-chain-teach.html',
      diStudioLabel: 'Launch 5-min Blend Chaining DI Script',
      diCue: 'I do: contrast lip -> slip and lap -> lamp so both blend sounds stay audible. We do: tap 4 boxes for f-r-o-g. You do: student reads and maps 6 blend words.',
      storyTrailHref: 'packets-story-trail.html',
      skillBuilderWords: ['frog', 'flag', 'clap', 'slip', 'stop', 'lamp', 'camp', 'tent', 'plant', 'crisp'],
      skillBuilderSentences: [
        'A green frog sat on the flat stump by the pond.',
        'Grant set the small lamp next to the camp tent.',
        'The crisp wind bent the tall grass on the ridge.',
      ],
    },
    {
      step: 6,
      id: 'silent_e',
      name: 'Silent-e Long Vowels',
      cottageLandmark: 'Lantern Gate',
      shortName: 'Step 6',
      catTier: 4,
      strands: ['phonics', 'vocabulary', 'comprehension'],
      targetPattern: 'Vowel-consonant-e (make, home, kite, cube, these)',
      description: 'Use final silent e to signal long vowel sounds and compare CVC vs VCe word meanings.',
      diStudioHref: 'packets-chain-teach.html',
      diStudioLabel: 'Launch 5-min Silent-e Contrast DI Script',
      diCue: 'I do: pair cap -> cape and hop -> hope, drawing an arc from final e to the vowel. We do: read 4 minimal pairs side by side. You do: student reads and spells 6 VCe words.',
      storyTrailHref: 'packets-story-trail.html',
      skillBuilderWords: ['cap', 'cape', 'kit', 'kite', 'hop', 'hope', 'cub', 'cube', 'make', 'home'],
      skillBuilderSentences: [
        'Kate will make a wide paper kite at home.',
        'Luke rode his red bike down the shady lane.',
        'The tame dove sat close to the pine stone.',
      ],
    },
    {
      step: 7,
      id: 'vowel_teams_r',
      name: 'Vowel Teams & R-Controlled',
      cottageLandmark: 'Stone Bridge',
      shortName: 'Step 7',
      catTier: 5,
      strands: ['phonics', 'fluency', 'comprehension'],
      targetPattern: 'Vowel teams (ai/ay, ee/ea, oa/oo) and r-controlled vowels (ar, or, er, ir, ur)',
      description: 'Spot two-letter vowel teams and bossy-r syllables accurately in connected text.',
      diStudioHref: 'packets-spelling-teach.html',
      diStudioLabel: 'Launch 5-min Vowel Team Spelling DI Script',
      diCue: 'I do: highlight ai in the middle (rain) vs ay at the end (play), and ar/or/er chunks. We do: underline the vowel team before reading each word. You do: student sorts and spells 6 target words.',
      storyTrailHref: 'packets-story-trail.html',
      skillBuilderWords: ['rain', 'play', 'seed', 'leaf', 'boat', 'moon', 'star', 'horn', 'fern', 'turn'],
      skillBuilderSentences: [
        'We waited by the oak boat until the rain cleared.',
        'A bright star shone over the green fern park.',
        'At noon the team heard a loud horn near the shore.',
      ],
    },
    {
      step: 8,
      id: 'complex_spellings',
      name: 'Complex Patterns & Soft C/G',
      cottageLandmark: 'Compass Overlook',
      shortName: 'Step 8',
      catTier: 6,
      strands: ['phonics', 'vocabulary', 'comprehension'],
      targetPattern: 'Diphthongs (ou/ow, oi/oy, aw), igh, -dge/-tch, kn/wr, soft c/g',
      description: 'Decode diphthongs, three-letter spelling teams, silent consonants, and soft c/g before e, i, or y.',
      diStudioHref: 'packets-spelling-teach.html',
      diStudioLabel: 'Launch 5-min Complex Patterns DI Script',
      diCue: 'I do: mark the vowel after c or g (city = /s/, gem = /j/; cat = /k/, gum = /g/) and box -tch / -dge after a short vowel. We do: test 4 words together. You do: student explains why each spelling works.',
      storyTrailHref: 'packets-story-trail.html',
      skillBuilderWords: ['cloud', 'coin', 'hawk', 'light', 'bridge', 'catch', 'knot', 'write', 'city', 'gentle'],
      skillBuilderSentences: [
        'A dark cloud moved past the bright city bridge.',
        'She tied a tight knot before the gentle breeze blew.',
        'The quiet hawk watched the shiny coin on the ledge.',
      ],
    },
    {
      step: 9,
      id: 'two_syllable',
      name: 'Two-Syllable Words',
      cottageLandmark: 'Timber Crossing',
      shortName: 'Step 9',
      catTier: 7,
      strands: ['structural', 'fluency', 'comprehension'],
      targetPattern: 'Closed, open, VCe, and consonant-le two-syllable division (rab-bit, ti-ger, can-dle)',
      description: 'Divide two-syllable words by spotting vowels and syllable types to read smoothly without guessing.',
      diStudioHref: 'packets-morphology-teach.html',
      diStudioLabel: 'Launch 5-min Syllable Split DI Script',
      diCue: 'I do: dot the two vowels, split between twin consonants (rab|bit) or count back three for C-le (can|dle). We do: scoop and read both parts together. You do: student scoops 6 two-syllable words.',
      storyTrailHref: 'packets-story-trail.html',
      skillBuilderWords: ['sunset', 'rabbit', 'basket', 'tiger', 'robot', 'music', 'candle', 'turtle', 'maple', 'magnet'],
      skillBuilderSentences: [
        'At sunset a small rabbit hopped near the maple tree.',
        'The clever robot lit a yellow candle on the table.',
        'Our science partner tested a strong magnet in the basket.',
      ],
    },
    {
      step: 10,
      id: 'multisyllable',
      name: 'Multisyllabic Words & Affixes',
      cottageLandmark: 'Word-Parts Summit',
      shortName: 'Step 10',
      catTier: 8,
      strands: ['structural', 'vocabulary', 'comprehension'],
      targetPattern: 'Prefixes (un-, re-, pre-, dis-), suffixes (-ful, -less, -tion, -ment), and 3+ syllable words',
      description: 'Peel prefixes and suffixes off longer words to unlock decoding and academic meaning, bridging into secondary reading tracks.',
      diStudioHref: 'packets-morphology-teach.html',
      diStudioLabel: 'Launch 5-min Morphology Peel DI Script',
      diCue: 'I do: peel prefix + base + suffix (un | help | ful) and read the meaning from the parts. We do: peel 3 words aloud and check the vowel sound in the base. You do: student peels and defines 5 multisyllabic words.',
      storyTrailHref: 'packets-story-trail.html',
      skillBuilderWords: ['unhelpful', 'replay', 'preview', 'disagree', 'careless', 'invention', 'movement', 'adventure', 'important', 'discover'],
      skillBuilderSentences: [
        'The student gave a helpful preview of her new invention.',
        'It was impossible to disagree after they saw the clear evidence.',
        'Every careful discovery starts with an important question.',
      ],
    },
  ];

  // Spread answer positions across a ten-item step and across placement
  // pairs. A shared ordering on screen and in the saved packet also keeps
  // read-aloud, keyboard shortcuts and returned choices in sync.
  function positionSeed(label) {
    var n = 0;
    for (var i = 0; i < label.length; i++) n = (Math.imul(n, 31) + label.charCodeAt(i)) | 0;
    n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
    n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
    return (n ^ (n >>> 16)) >>> 0;
  }

  function blockPosition(seed, offset, size, count, shift) {
    var slots = [];
    for (var i = 0; i < size; i++) slots.push((i + shift) % count);
    for (var j = size - 1; j > 0; j--) {
      var draw = Math.floor(positionSeed(seed + '-' + j) * (j + 1) / 4294967296);
      var swap = slots[j];
      slots[j] = slots[draw];
      slots[draw] = swap;
    }
    return slots[offset];
  }

  function placeKey(it, field, key, position) {
    var values = it[field];
    if (!Array.isArray(values) || position === it[key] || !Number.isInteger(position) ||
        position < 0 || position >= values.length || !Number.isInteger(it[key]) ||
        it[key] < 0 || it[key] >= values.length) return it;
    var moved = Object.assign({}, it);
    moved[field] = values.slice();
    moved[field].splice(position, 0, moved[field].splice(it[key], 1)[0]);
    moved[key] = position;
    return moved;
  }

  function orderPracticeChoices(it) {
    // Picture arrays, assembled clauses and the tactile activities have
    // their own keyed controls. Only rearrange plain multiple choice.
    if (!it || (it.itemType && it.itemType !== 'mc' && it.itemType !== 'sentence_cloze')) return it;
    var numbered = /^s\d+_(0[1-9]|10)$/.exec(it.id);
    function position(field) {
      var count = Array.isArray(it[field]) ? it[field].length : 0;
      if (count < 2) return -1;
      var seed = field + '/' + it.step + '/';
      if (numbered) return blockPosition(seed, Number(numbered[1]) - 1, 10, count, 10 * (it.step - 1));
      return Math.floor(positionSeed(seed + it.id) * count / 4294967296);
    }
    // The compact sets are already balanced in their source bank. A second
    // shuffle could turn all four choices in the download into the same key.
    if (['powerup_core', 'deep_vocab', 'deep_fluency'].indexOf(it.source) < 0)
      it = placeKey(it, 'choices', 'answer', position('choices'));
    return placeKey(it, 'guidedChoices', 'guidedAnswer', position('guidedChoices'));
  }

  function orderWordChainOptions(it) {
    if (!it || it.itemType !== 'word_chain_swap' || !Array.isArray(it.chain) || !it.chain.length) return it;
    // Authored ladders balance the target across all three rungs and pair each
    // with a two-choice retry. Shuffle only the older, unpaired format here.
    if (it.chain.every(function (rung) { return rung && Array.isArray(rung.guidedOptions) && rung.guidedOptions.length === 2; })) return it;
    var changed = false;
    var nextChain = it.chain.map(function (rung, idx) {
      if (!rung || !Array.isArray(rung.options) || rung.options.length < 2) return rung;
      var canonical = rung.options.slice().sort(function (a, b) {
        var sa = String(a);
        var sb = String(b);
        return sa < sb ? -1 : (sa > sb ? 1 : 0);
      });
      var seed = String(it.id || 'chain') + ':rung:' + idx;
      for (var j = canonical.length - 1; j > 0; j -= 1) {
        var draw = Math.floor(positionSeed(seed + ':' + j) * (j + 1) / 4294967296);
        var tmp = canonical[j];
        canonical[j] = canonical[draw];
        canonical[draw] = tmp;
      }
      var same = canonical.length === rung.options.length && canonical.every(function (v, k) {
        return v === rung.options[k];
      });
      if (same) return rung;
      changed = true;
      return Object.assign({}, rung, { options: canonical });
    });
    return changed ? Object.assign({}, it, { chain: nextChain }) : it;
  }

  // Keep answer positions stable across redraws, narration, retries and printable windows.
  // Never mutate a shared bank entry or change the word that earns credit.
  function preparePracticeItem(it) {
    // Only the rotating, published word pools use the Word Sounds map.
    // A missing or variable pronunciation keeps its whole-word replay.
    if (it && !it.soundSpelling && wordModels && it.step >= 3 && it.step <= 8 &&
        (it.source === 'cat_pool' || it.source === 'wordlist_bank') &&
        Object.prototype.hasOwnProperty.call(wordModels.spelling, it.targetWord)) {
      var map = wordModels.spelling[it.targetWord];
      var parts = map.split(' ').map(function (piece) {
        var pair = piece.split(':');
        return pair[0] + (pair[1] === '-' ? ' (silent)' : '');
      });
      var sample = { word: it.targetWord, breakdown: parts.join(' · '), cue: 'Check the spelling from left to right.' };
      it = Object.assign({}, it, { soundSpelling: map, microLesson: Object.assign({}, it.microLesson, { workedExamples: [sample] }) });
    }
    // Some punctuation questions include a literal space as a choice.
    // Name that option in the question, speech, lesson and returned evidence.
    if (it && /^syntax_/.test(it.skillCode)) {
      var withLabel = function (list) {
        return Array.isArray(list) && list.some(function (s) { return typeof s === 'string' && !s.trim(); })
          ? list.map(function (s) { return typeof s === 'string' && !s.trim() ? 'No punctuation' : s; }) : list;
      };
      var choices = withLabel(it.choices);
      var guided = withLabel(it.guidedChoices);
      var test = it.microLesson && withLabel(it.microLesson.checkChoices);
      if (choices !== it.choices || guided !== it.guidedChoices || (test && test !== it.microLesson.checkChoices)) {
        it = Object.assign({}, it, { choices: choices, guidedChoices: guided,
          microLesson: it.microLesson && Object.assign({}, it.microLesson, { checkChoices: test }) });
      }
    }
    // Keep a worked spelling out of the independent prompt. A sound-blending
    // task still needs its sounds, and a word-building task needs its parts.
    if (it && !it.guidedPreview && it.strand === 'phonics' && it.step >= 3 && (!it.itemType || it.itemType === 'mc') &&
        it.choices && !/[+_]/.test(it.stimulus) && !/\bblend (?:all|these|the sounds)\b/i.test(it.prompt)) {
      var letters = String(it.stimulus || '').toLowerCase().replace(/[^a-z]/g, '');
      if (letters && letters === String(it.choices[it.answer]).toLowerCase()) it = Object.assign({}, it, { guidedPreview: true });
    }
    it = orderPracticeChoices(it);
    it = orderWordChainOptions(it);
    if (checks) it = checks.prepare(it);
    var lesson = it && it.microLesson;
    if (!lesson || !Array.isArray(lesson.checkChoices) || lesson.checkChoices.length !== 2) return it;
    var seed = it.step + '/' + it.id;
    var h = 0;
    for (var n = 0; n < seed.length; n += 1) h = (Math.imul(h, 31) + seed.charCodeAt(n)) | 0;
    var position = (Math.imul(h, 2654435761) >>> 31);
    if (position === lesson.checkAnswer) return it;
    return Object.assign({}, it, { microLesson: Object.assign({}, lesson, {
      checkChoices: lesson.checkChoices.slice().reverse(), checkAnswer: position,
    }) });
  }

  function item(cfg) {
    return preparePracticeItem({
      id: cfg.id,
      step: cfg.step,
      strand: cfg.strand,
      skillCode: cfg.skillCode,
      skillGroup: cfg.skillGroup || '',
      skillName: cfg.skillName,
      prompt: cfg.prompt,
      stimulus: cfg.stimulus,
      choices: cfg.choices.slice(),
      answer: cfg.answer,
      guidedChoices: cfg.guidedChoices.slice(),
      guidedAnswer: cfg.guidedAnswer,
      visualCue: cfg.visualCue,
      guidedHint: cfg.guidedHint,
      guidedPreview: !!cfg.guidedPreview,
      microLesson: cfg.microLesson,
      targetWord: cfg.targetWord || '',
    });
  }

  // 100 structured-literacy items (10 per milestone across Steps 1-10) covering all 6 strands.
  var ITEMS = [
    // ==================== STEP 1: LISTENING & RHYME ====================
    item({
      id: 's1_01', step: 1, strand: 'phonological', skillCode: 'rhyme_match', skillName: 'Rhyme matching', targetWord: 'sun',
      prompt: 'Which word rhymes with SUN?', stimulus: 'sun',
      choices: ['fun', 'sit', 'cup', 'dog'], answer: 0,
      guidedChoices: ['fun', 'sit'], guidedAnswer: 0,
      visualCue: 'Listen for the same ending sound: -un.',
      guidedHint: 'Rhyming words share the same ending sound: -un.',
      microLesson: {
        ruleTitle: 'Rhymes Match at the End',
        ruleBody: 'Say the word and listen closely to the ending chunk. Words that end with the exact same vowel and ending sound rhyme.',
        workedExamples: [
          { word: 'sun / run', breakdown: 's-[un] and r-[un]', cue: 'Both end with -un.' },
          { word: 'cat / hat', breakdown: 'c-[at] and h-[at]', cue: 'Both end with -at.' },
        ],
        checkPrompt: 'Which word rhymes with MOP?', checkStimulus: 'mop',
        checkChoices: ['top', 'mat'], checkAnswer: 0,
      },
    }),
    item({
      id: 's1_02', step: 1, strand: 'phonological', skillCode: 'rhyme_match', skillName: 'Rhyme matching', targetWord: 'cake',
      prompt: 'Which word rhymes with CAKE?', stimulus: 'cake',
      choices: ['cone', 'lake', 'cup', 'kite'], answer: 1,
      guidedChoices: ['lake', 'cone'], guidedAnswer: 0,
      visualCue: 'Match the ending chunk -ake, not the starting sound.',
      guidedHint: 'Listen for the ending -ake, not the starting letter c.',
      microLesson: {
        ruleTitle: 'Ignore the First Sound for Rhymes',
        ruleBody: 'Two words that start with the same letter do not always rhyme. Check the ending part instead.',
        workedExamples: [
          { word: 'cake / bake', breakdown: 'c-[ake] and b-[ake]', cue: 'Same -ake ending.' },
          { word: 'ring / sing', breakdown: 'r-[ing] and s-[ing]', cue: 'Same -ing ending.' },
        ],
        checkPrompt: 'Which word rhymes with BELL?', checkStimulus: 'bell',
        checkChoices: ['ball', 'well'], checkAnswer: 1,
      },
    }),
    item({
      id: 's1_03', step: 1, strand: 'phonological', skillCode: 'rhyme_odd', skillName: 'Rhyme odd-one-out', targetWord: 'bug',
      prompt: 'Which word does NOT rhyme with the others?', stimulus: 'bug · rug · mug · bag',
      choices: ['bug', 'rug', 'mug', 'bag'], answer: 3,
      guidedChoices: ['mug', 'bag'], guidedAnswer: 1,
      visualCue: 'Compare the vowel + ending sound in each word to spot the one that shifts.',
      guidedHint: 'Three words end with -ug. Find the one with a different middle vowel.',
      microLesson: {
        ruleTitle: 'Spot the Different Ending',
        ruleBody: 'Say each word out loud and listen to the vowel + ending. One word changes the vowel sound.',
        workedExamples: [
          { word: 'bug / rug / mug', breakdown: 'all end in -[ug]', cue: 'These three rhyme.' },
          { word: 'bag', breakdown: 'ends in -[ag]', cue: 'Different vowel, so it does not rhyme.' },
        ],
        checkPrompt: 'Which word does NOT rhyme with PIN and FIN?', checkStimulus: 'pin · fin · ___',
        checkChoices: ['tin', 'pan'], checkAnswer: 1,
      },
    }),
    item({
      id: 's1_04', step: 1, strand: 'phonological', skillCode: 'syllable_count', skillName: 'Syllable beats', targetWord: 'basket',
      prompt: 'How many syllable beats are in BASKET?', stimulus: 'basket',
      choices: ['1 beat', '2 beats', '3 beats', '4 beats'], answer: 1,
      guidedChoices: ['2 beats', '3 beats'], guidedAnswer: 0,
      visualCue: 'Hold a hand under your chin and count each vowel beat.',
      guidedHint: 'Place your hand under your chin and say basket. Count how many times your chin drops.',
      microLesson: {
        ruleTitle: 'Count Beats with Chin Drops',
        ruleBody: 'Every syllable has one vowel sound that makes your mouth open and your chin drop once.',
        workedExamples: [
          { word: 'tiger', breakdown: '[ti] · [ger]', cue: '2 beats.' },
          { word: 'sun', breakdown: '[sun]', cue: '1 beat.' },
        ],
        checkPrompt: 'How many beats are in WINDOW?', checkStimulus: 'window',
        checkChoices: ['1 beat', '2 beats'], checkAnswer: 1,
      },
    }),
    item({
      id: 's1_05', step: 1, strand: 'phonological', skillCode: 'syllable_count', skillName: 'Syllable beats', targetWord: 'umbrella',
      prompt: 'How many syllable beats are in UMBRELLA?', stimulus: 'umbrella',
      choices: ['1 beat', '2 beats', '3 beats', '4 beats'], answer: 2,
      guidedChoices: ['2 beats', '3 beats'], guidedAnswer: 1,
      visualCue: 'Clap once for every vowel sound as you say the word slowly.',
      guidedHint: 'Place your hand under your chin and count each time your mouth opens for a vowel beat.',
      microLesson: {
        ruleTitle: 'Clap Each Vowel Beat',
        ruleBody: 'Stretch longer words into steady drumbeats: one clap for each chunk.',
        workedExamples: [
          { word: 'banana', breakdown: '[ba] · [na] · [na]', cue: '3 beats.' },
          { word: 'pencil', breakdown: '[pen] · [cil]', cue: '2 beats.' },
        ],
        checkPrompt: 'How many beats are in ELEPHANT?', checkStimulus: 'elephant',
        checkChoices: ['3 beats', '2 beats'], checkAnswer: 0,
      },
    }),
    item({
      id: 's1_06', step: 1, strand: 'phonological', skillCode: 'syllable_blend', skillName: 'Syllable blending', targetWord: 'pancake',
      prompt: 'Put these two word parts together: PAN + CAKE.', stimulus: 'pan  +  cake',
      choices: ['cupcake', 'pancake', 'paintcan', 'panhandle'], answer: 1,
      guidedChoices: ['pancake', 'cupcake'], guidedAnswer: 0,
      visualCue: 'Keep both smaller words in the exact same order without dropping letters.',
      guidedHint: 'Keep the first part pan and slide cake right behind it.',
      microLesson: {
        ruleTitle: 'Slide Two Parts Together',
        ruleBody: 'Compound words join two smaller words in order without changing either part.',
        workedExamples: [
          { word: 'sun + shine', breakdown: '[sun][shine]', cue: 'sunshine' },
          { word: 'rain + bow', breakdown: '[rain][bow]', cue: 'rainbow' },
        ],
        checkPrompt: 'Put FOOT + BALL together.', checkStimulus: 'foot + ball',
        checkChoices: ['football', 'baseball'], checkAnswer: 0,
      },
    }),
    item({
      id: 's1_07', step: 1, strand: 'phonological', skillCode: 'initial_sound', skillName: 'First sound match', targetWord: 'moon',
      prompt: 'Which word starts with the same first sound as MOON?', stimulus: 'moon  (/m/)',
      choices: ['noon', 'map', 'sun', 'boat'], answer: 1,
      guidedChoices: ['map', 'noon'], guidedAnswer: 0,
      visualCue: 'Listen to the very first humming sound with your lips closed.',
      guidedHint: 'Press your lips together for /m/. Which word starts with /m/?',
      microLesson: {
        ruleTitle: 'Feel the Very First Sound',
        ruleBody: 'Say the word slowly and stop right after the very first sound before the vowel.',
        workedExamples: [
          { word: 'moon / mittens', breakdown: '/m/ at the start', cue: 'Lips closed for /m/.' },
          { word: 'sun / sock', breakdown: '/s/ at the start', cue: 'Hissing /s/ sound.' },
        ],
        checkPrompt: 'Which word starts with the same sound as FISH?', checkStimulus: 'fish (/f/)',
        checkChoices: ['fan', 'van'], checkAnswer: 0,
      },
    }),
    item({
      id: 's1_08', step: 1, strand: 'phonological', skillCode: 'initial_sound', skillName: 'First sound match', targetWord: 'tiger',
      prompt: 'Which word starts with the same first sound as TIGER?', stimulus: 'tiger  (/t/)',
      choices: ['table', 'dog', 'kite', 'pan'], answer: 0,
      guidedChoices: ['table', 'dog'], guidedAnswer: 0,
      visualCue: 'Compare the quiet /t/ puff at the start against voiced /d/.',
      guidedHint: 'Listen for the crisp /t/ tap at the very start.',
      microLesson: {
        ruleTitle: 'Compare Quiet vs Voiced Taps',
        ruleBody: '/t/ is a quiet puff of air at the front of your mouth, while /d/ buzzes in your throat.',
        workedExamples: [
          { word: 'tiger / tent', breakdown: 'both start with /t/', cue: 'Quiet /t/.' },
          { word: 'dog / door', breakdown: 'both start with /d/', cue: 'Voiced /d/.' },
        ],
        checkPrompt: 'Which word starts with /s/ like SUN?', checkStimulus: 'sun (/s/)',
        checkChoices: ['sock', 'rock'], checkAnswer: 0,
      },
    }),
    item({
      id: 's1_09', step: 1, strand: 'vocabulary', skillCode: 'category_meaning', skillName: 'Word categories', targetWord: 'apple',
      prompt: 'Which word belongs in the same group as APPLE and BANANA?', stimulus: 'apple · banana · ___',
      choices: ['hammer', 'pear', 'jacket', 'pillow'], answer: 1,
      guidedChoices: ['pear', 'jacket'], guidedAnswer: 0,
      visualCue: 'Think of the shared category: foods that grow as fruits.',
      guidedHint: 'Apples and bananas are fruits we eat.',
      microLesson: {
        ruleTitle: 'Group Words by Meaning',
        ruleBody: 'Thinking about how words connect helps you remember and understand new words faster.',
        workedExamples: [
          { word: 'apple, banana, grape', breakdown: 'all are fruits', cue: 'Same category.' },
          { word: 'coat, hat, mittens', breakdown: 'all are clothes', cue: 'Same category.' },
        ],
        checkPrompt: 'Which word goes with BUS and TRAIN?', checkStimulus: 'bus · train · ___',
        checkChoices: ['boat', 'spoon'], checkAnswer: 0,
      },
    }),
    item({
      id: 's1_10', step: 1, strand: 'vocabulary', skillCode: 'opposites', skillName: 'Opposite meanings', targetWord: 'quiet',
      prompt: 'Which word means the opposite of LOUD?', stimulus: 'loud  <->  ___',
      choices: ['fast', 'quiet', 'bright', 'tall'], answer: 1,
      guidedChoices: ['quiet', 'fast'], guidedAnswer: 0,
      visualCue: 'Compare sound level: lots of noise <-> very little noise.',
      guidedHint: 'Think about a library voice instead of a playground voice.',
      microLesson: {
        ruleTitle: 'Opposites Tell Both Ends',
        ruleBody: 'Opposites describe two ends of the same idea, like hot and cold or loud and quiet.',
        workedExamples: [
          { word: 'hot <-> cold', breakdown: 'temperature', cue: 'Opposite ends.' },
          { word: 'open <-> closed', breakdown: 'door state', cue: 'Opposite ends.' },
        ],
        checkPrompt: 'Which word is the opposite of WET?', checkStimulus: 'wet <-> ___',
        checkChoices: ['dry', 'big'], checkAnswer: 0,
      },
    }),

    // ==================== STEP 2: SOUNDS & LETTERS ====================
    item({
      id: 's2_01', step: 2, strand: 'phonological', skillCode: 'blend_3', skillName: 'Blend 3 sounds', targetWord: 'map',
      prompt: 'Blend these three sounds into a word: /m/ · /a/ · /p/.', stimulus: '/m/  ·  /a/  ·  /p/',
      choices: ['mop', 'map', 'mat', 'nap'], answer: 1,
      guidedChoices: ['map', 'mop'], guidedAnswer: 0,
      visualCue: 'Slide the first humming sound into short /a/ (as in apple), then close with /p/.',
      guidedHint: 'Stretch the three sounds smoothly without pausing between them.',
      microLesson: {
        ruleTitle: 'Connect Sounds Without Pausing',
        ruleBody: 'Hold the first sound right into the middle vowel so your brain hears the whole word.',
        workedExamples: [
          { word: '/s/ /a/ /t/', breakdown: 'sss-aaa-t', cue: 'sat' },
          { word: '/m/ /a/ /n/', breakdown: 'mmm-aaa-n', cue: 'man' },
        ],
        checkPrompt: 'Blend /s/ · /u/ · /n/.', checkStimulus: '/s/ · /u/ · /n/',
        checkChoices: ['sun', 'sat'], checkAnswer: 0,
      },
    }),
    item({
      id: 's2_02', step: 2, strand: 'phonological', skillCode: 'blend_3', skillName: 'Blend 3 sounds', targetWord: 'sit',
      prompt: 'Blend these three sounds: /s/ · /i/ · /t/.', stimulus: '/s/  ·  /i/  ·  /t/',
      choices: ['sat', 'set', 'sit', 'sip'], answer: 2,
      guidedChoices: ['sit', 'sat'], guidedAnswer: 0,
      visualCue: 'Hold the first sound into short /i/ (as in igloo), then check the final consonant.',
      guidedHint: 'Check the middle short /i/ sound and the final /t/.',
      microLesson: {
        ruleTitle: 'Check Both Middle and End Sounds',
        ruleBody: 'Short /i/ sounds like the start of igloo or itch. Finish cleanly with the last sound.',
        workedExamples: [
          { word: '/p/ /i/ /g/', breakdown: 'p-i-g', cue: 'pig' },
          { word: '/f/ /i/ /n/', breakdown: 'f-i-n', cue: 'fin' },
        ],
        checkPrompt: 'Blend /p/ · /i/ · /n/.', checkStimulus: '/p/ · /i/ · /n/',
        checkChoices: ['pan', 'pin'], checkAnswer: 1,
      },
    }),
    item({
      id: 's2_03', step: 2, strand: 'phonological', skillCode: 'final_sound', skillName: 'Last sound isolation', targetWord: 'bug',
      prompt: 'What is the LAST sound in the word BUG?', stimulus: 'bug',
      choices: ['/b/', '/u/', '/g/', '/k/'], answer: 2,
      guidedChoices: ['/g/', '/b/'], guidedAnswer: 0,
      visualCue: 'Slide left to right and listen past the middle vowel for the very last sound.',
      guidedHint: 'Say bug slowly and notice the voiced sound at the very end.',
      microLesson: {
        ruleTitle: 'Listen for the Final Sound',
        ruleBody: 'Slide your finger from left to right as you say a word. The last tap is the ending sound.',
        workedExamples: [
          { word: 'cup', breakdown: 'c · u · [/p/]', cue: 'Ends with /p/.' },
          { word: 'hat', breakdown: 'h · a · [/t/]', cue: 'Ends with /t/.' },
        ],
        checkPrompt: 'What is the LAST sound in NET?', checkStimulus: 'net',
        checkChoices: ['/n/', '/t/'], checkAnswer: 1,
      },
    }),
    item({
      id: 's2_04', step: 2, strand: 'phonological', skillCode: 'segment_count', skillName: 'Sound counting', targetWord: 'dog',
      prompt: 'How many individual sounds are in the word DOG?', stimulus: 'dog',
      choices: ['2 sounds', '3 sounds', '4 sounds', '5 sounds'], answer: 1,
      guidedChoices: ['3 sounds', '4 sounds'], guidedAnswer: 0,
      visualCue: 'Tap one finger for each separate sound from start to finish.',
      guidedHint: 'Say the word slowly and hold up one finger for each sound you hear.',
      microLesson: {
        ruleTitle: 'Tap One Finger Per Sound',
        ruleBody: 'Break the word into single sounds from start to finish and count your fingers.',
        workedExamples: [
          { word: 'hat', breakdown: '/h/ /a/ /t/', cue: '3 sounds.' },
          { word: 'up', breakdown: '/u/ /p/', cue: '2 sounds.' },
        ],
        checkPrompt: 'How many sounds are in CUP?', checkStimulus: 'cup',
        checkChoices: ['2 sounds', '3 sounds'], checkAnswer: 1,
      },
    }),
    item({
      id: 's2_05', step: 2, strand: 'phonics', skillCode: 'short_vowel_a', skillName: 'Short vowel a', targetWord: 'fan',
      prompt: 'Which word has the short /a/ sound (like APPLE)?', stimulus: 'short /a/',
      choices: ['fin', 'fan', 'fun', 'fog'], answer: 1,
      guidedChoices: ['fan', 'fin'], guidedAnswer: 0,
      visualCue: 'Check the middle vowel letter for the open short /a/ sound (like apple).',
      guidedHint: 'Short a opens your mouth wide like apple and ant.',
      microLesson: {
        ruleTitle: 'Short a Says /a/ as in Apple',
        ruleBody: 'When a is closed in by a consonant after it, it usually makes its short /a/ sound.',
        workedExamples: [
          { word: 'cat', breakdown: 'c-[a]-t', cue: 'Short /a/.' },
          { word: 'man', breakdown: 'm-[a]-n', cue: 'Short /a/.' },
        ],
        checkPrompt: 'Which word has short /a/?', checkStimulus: 'short /a/',
        checkChoices: ['bag', 'bug'], checkAnswer: 0,
      },
    }),
    item({
      id: 's2_06', step: 2, strand: 'phonics', skillCode: 'short_vowel_e', skillName: 'Short vowel e', targetWord: 'peg',
      prompt: 'Which word has the short /e/ sound (like EDGE)?', stimulus: 'short /e/',
      choices: ['pig', 'peg', 'pug', 'pat'], answer: 1,
      guidedChoices: ['peg', 'pig'], guidedAnswer: 0,
      visualCue: 'Check the middle vowel letter for short /e/ (like edge).',
      guidedHint: 'Compare short e (edge, net) with short i (igloo, pig).',
      microLesson: {
        ruleTitle: 'Tell Short e and Short i Apart',
        ruleBody: 'Short e (edge, pet) opens slightly wider than short i (igloo, pit).',
        workedExamples: [
          { word: 'net', breakdown: 'n-[e]-t', cue: 'Short /e/ like edge.' },
          { word: 'red', breakdown: 'r-[e]-d', cue: 'Short /e/ like edge.' },
        ],
        checkPrompt: 'Which word has short /e/?', checkStimulus: 'short /e/',
        checkChoices: ['ten', 'tin'], checkAnswer: 0,
      },
    }),
    item({
      id: 's2_07', step: 2, strand: 'phonics', skillCode: 'short_vowel_o', skillName: 'Short vowel o', targetWord: 'log',
      prompt: 'Which word has the short /o/ sound (like OCTOPUS)?', stimulus: 'short /o/',
      choices: ['leg', 'lug', 'log', 'lip'], answer: 2,
      guidedChoices: ['log', 'lug'], guidedAnswer: 0,
      visualCue: 'Look for the middle vowel that makes a round O shape (like octopus).',
      guidedHint: 'Your mouth makes a round O shape for short /o/ as in hot and mop.',
      microLesson: {
        ruleTitle: 'Short o Says /o/ as in Octopus',
        ruleBody: 'Hear the open /o/ sound in hot, mop, and log.',
        workedExamples: [
          { word: 'hot', breakdown: 'h-[o]-t', cue: 'Short /o/.' },
          { word: 'pot', breakdown: 'p-[o]-t', cue: 'Short /o/.' },
        ],
        checkPrompt: 'Which word has short /o/?', checkStimulus: 'short /o/',
        checkChoices: ['box', 'bus'], checkAnswer: 0,
      },
    }),
    item({
      id: 's2_08', step: 2, strand: 'phonics', skillCode: 'short_vowel_u', skillName: 'Short vowel u', targetWord: 'mud',
      prompt: 'Which word has the short /u/ sound (like UP)?', stimulus: 'short /u/',
      choices: ['mad', 'mud', 'mid', 'mop'], answer: 1,
      guidedChoices: ['mud', 'mad'], guidedAnswer: 0,
      visualCue: 'Look for the relaxed short /u/ vowel in the middle (like up).',
      guidedHint: 'Short u sounds like the first sound in up and umbrella.',
      microLesson: {
        ruleTitle: 'Short u Says /u/ as in Up',
        ruleBody: 'Relax your jaw and say /u/ like up, cup, and mud.',
        workedExamples: [
          { word: 'cup', breakdown: 'c-[u]-p', cue: 'Short /u/.' },
          { word: 'sun', breakdown: 's-[u]-n', cue: 'Short /u/.' },
        ],
        checkPrompt: 'Which word has short /u/?', checkStimulus: 'short /u/',
        checkChoices: ['rug', 'rag'], checkAnswer: 0,
      },
    }),
    item({
      id: 's2_09', step: 2, strand: 'phonics', skillCode: 'letter_sound_match', skillName: 'Beginning letter match', targetWord: 'van',
      prompt: 'Which letter spells the first sound in VAN?', stimulus: '___an',
      choices: ['f', 'v', 'b', 'w'], answer: 1,
      guidedChoices: ['v', 'f'], guidedAnswer: 0,
      visualCue: 'Compare quiet air vs voiced vibration on your lower lip.',
      guidedHint: 'Put your hand on your throat: one sound buzzes, while the other is quiet air.',
      microLesson: {
        ruleTitle: 'Voiced /v/ vs Quiet /f/',
        ruleBody: 'Both /f/ and /v/ use your top teeth on your bottom lip, but /v/ turns your voice on.',
        workedExamples: [
          { word: 'van', breakdown: '[v]-a-n', cue: 'Throat buzzes for v.' },
          { word: 'fan', breakdown: '[f]-a-n', cue: 'Quiet air for f.' },
        ],
        checkPrompt: 'Which letter starts the word VET?', checkStimulus: '___et',
        checkChoices: ['v', 'f'], checkAnswer: 0,
      },
    }),
    item({
      id: 's2_10', step: 2, strand: 'phonological', skillCode: 'sound_swap_start', skillName: 'Swap first sound', targetWord: 'hat',
      prompt: 'Start with CAT. Change /c/ to /h/. What is the new word?', stimulus: 'cat  ->  /h/ + at',
      choices: ['hot', 'hat', 'hit', 'had'], answer: 1,
      guidedChoices: ['hat', 'hot'], guidedAnswer: 0,
      visualCue: 'Keep the -at ending steady; swap only the first sound.',
      guidedHint: 'Keep the -at ending the same; swap only the first sound.',
      microLesson: {
        ruleTitle: 'Keep the Ending, Swap the Start',
        ruleBody: 'When you swap only the first sound, the vowel and last sound stay untouched.',
        workedExamples: [
          { word: 'cat -> mat', breakdown: 'swap /c/ to /m/', cue: 'Ending -at stays.' },
          { word: 'pig -> big', breakdown: 'swap /p/ to /b/', cue: 'Ending -ig stays.' },
        ],
        checkPrompt: 'Start with MOP. Change /m/ to /h/.', checkStimulus: 'mop -> /h/ + op',
        checkChoices: ['hop', 'hip'], checkAnswer: 0,
      },
    }),

    // ==================== STEP 3: SHORT VOWEL CVC (CAT TIER 1) ====================
    item({
      id: 's3_01', step: 3, strand: 'phonics', skillCode: 'cvc_spell', skillName: 'Spell CVC words', targetWord: 'hop', guidedPreview: true,
      prompt: 'Choose the right spelling for the word meaning to jump on one foot.', stimulus: '3 sounds: consonant + short /o/ + consonant',
      choices: ['hap', 'hop', 'hip', 'hub'], answer: 1,
      guidedChoices: ['hop', 'hap'], guidedAnswer: 0,
      visualCue: 'Check all three sounds left to right: start consonant, short /o/, end consonant.',
      guidedHint: 'Listen for the middle short /o/ sound like octopus.',
      microLesson: {
        ruleTitle: 'Map Each CVC Sound Left to Right',
        ruleBody: 'In a CVC word, one letter spells each of the three sounds: consonant, short vowel, consonant.',
        workedExamples: [
          { word: 'hop', breakdown: 'h · o · p', cue: '3 letters, 3 sounds.' },
          { word: 'sun', breakdown: 's · u · n', cue: '3 letters, 3 sounds.' },
        ],
        checkPrompt: 'Which spelling matches /p/ · /e/ · /n/?', checkStimulus: '/p/ · /e/ · /n/',
        checkChoices: ['pen', 'pin'], checkAnswer: 0,
      },
    }),
    item({
      id: 's3_02', step: 3, strand: 'phonics', skillCode: 'cvc_vowel_swap', skillName: 'CVC vowel swap', targetWord: 'pin',
      prompt: 'Start with PAN. Change the vowel /a/ to /i/. What word do you get?', stimulus: 'pan (swap middle vowel /a/ -> /i/)',
      choices: ['pen', 'pin', 'pun', 'pit'], answer: 1,
      guidedChoices: ['pin', 'pen'], guidedAnswer: 0,
      visualCue: 'Keep the first and last consonants steady; swap only the middle vowel.',
      guidedHint: 'Keep p and n steady; put short i (like igloo) in the middle.',
      microLesson: {
        ruleTitle: 'Changing One Vowel Changes the Word',
        ruleBody: 'Keep the start and end consonants steady while switching just the middle vowel.',
        workedExamples: [
          { word: 'pan -> pin', breakdown: 'p-[a]-n -> p-[i]-n', cue: 'Only the vowel moved.' },
          { word: 'bug -> bag', breakdown: 'b-[u]-g -> b-[a]-g', cue: 'Only the vowel moved.' },
        ],
        checkPrompt: 'Change /o/ in HOT to /a/.', checkStimulus: 'hot (swap /o/ -> /a/)',
        checkChoices: ['hat', 'hit'], checkAnswer: 0,
      },
    }),
    item({
      id: 's3_03', step: 3, strand: 'phonics', skillCode: 'cvc_decode', skillName: 'Read CVC words', targetWord: 'cub',
      prompt: 'Which word names a young bear?', stimulus: 'Choose the matching CVC word',
      choices: ['cab', 'cob', 'cub', 'cup'], answer: 2,
      guidedChoices: ['cub', 'cup'], guidedAnswer: 0,
      visualCue: 'Read all the way through the middle vowel and the final consonant.',
      guidedHint: 'Sound out both the middle vowel /u/ and the last letter carefully.',
      microLesson: {
        ruleTitle: 'Read All the Way to the Last Letter',
        ruleBody: 'Guessing from the first two letters mixes up cub and cup. Check the ending letter every time.',
        workedExamples: [
          { word: 'cub', breakdown: 'c · u · [b]', cue: 'Ends in /b/: young bear.' },
          { word: 'cup', breakdown: 'c · u · [p]', cue: 'Ends in /p/: holds water.' },
        ],
        checkPrompt: 'Which word names a small bed?', checkStimulus: 'A small folding bed (short /o/)',
        checkChoices: ['cot', 'cod'], checkAnswer: 0,
      },
    }),
    item({
      id: 's3_04', step: 3, strand: 'phonics', skillCode: 'cvc_map', skillName: 'Word mapping CVC', targetWord: 'web',
      prompt: 'Which word has the sounds /w/ · /e/ · /b/?', stimulus: '/w/ · /e/ · /b/',
      choices: ['wet', 'web', 'wig', 'wag'], answer: 1,
      guidedChoices: ['web', 'wet'], guidedAnswer: 0,
      visualCue: 'Match box 1, box 2 (short /e/), and box 3 (voiced final consonant).',
      guidedHint: 'Check the ending sound /b/ (not /t/).',
      microLesson: {
        ruleTitle: 'Check Every Sound Box',
        ruleBody: 'Match box 1 (/w/), box 2 (/e/), and box 3 (/b/) one by one.',
        workedExamples: [
          { word: 'web', breakdown: '[w] [e] [b]', cue: 'Spider web.' },
          { word: 'jet', breakdown: '[j] [e] [t]', cue: 'Fast plane.' },
        ],
        checkPrompt: 'Which word has /r/ · /u/ · /g/?', checkStimulus: '/r/ · /u/ · /g/',
        checkChoices: ['rug', 'run'], checkAnswer: 0,
      },
    }),
    item({
      id: 's3_05', step: 3, strand: 'phonics', skillCode: 'cvc_bd_check', skillName: 'b and d clarity', targetWord: 'bed', guidedPreview: true,
      prompt: 'Which word starts with /b/ and ends with /d/?', stimulus: 'Starts with /b/, short /e/ in the middle, ends with /d/.',
      choices: ['deb', 'bed', 'bag', 'dad'], answer: 1,
      guidedChoices: ['bed', 'dad'], guidedAnswer: 0,
      visualCue: 'Check the direction of b at the start, short /e/ in the middle, and d at the end.',
      guidedHint: 'Check both the letter directions (b left, d right) and the middle short /e/ vowel.',
      microLesson: {
        ruleTitle: 'Spot b at the Start and d at the End',
        ruleBody: 'The word bed looks like a little bed: b is the headboard on the left and d is the footboard on the right.',
        workedExamples: [
          { word: 'bed', breakdown: '[b] · [e] · [d]', cue: 'Starts with b, ends with d.' },
          { word: 'bud', breakdown: '[b] · [u] · [d]', cue: 'Starts with b, ends with d.' },
        ],
        checkPrompt: 'Which word means a small flower opening?', checkStimulus: 'Starts with /b/, short /u/ in the middle, ends with /d/.',
        checkChoices: ['bud', 'dub'], checkAnswer: 0,
      },
    }),
    item({
      id: 's3_06', step: 3, strand: 'fluency', skillCode: 'cvc_phrase', skillName: 'Smooth CVC phrasing', targetWord: 'big red van',
      prompt: 'Which phrase makes sense for a trip to the park?', stimulus: 'We rode in the ___.',
      choices: ['big red van', 'wet tin pot', 'sad mud bug', 'hot fan lid'], answer: 0,
      guidedChoices: ['big red van', 'wet tin pot'], guidedAnswer: 0,
      visualCue: 'The action "rode in" needs a phrase naming a vehicle.',
      guidedHint: 'Read each phrase smoothly and ask which one you can ride in.',
      microLesson: {
        ruleTitle: 'Scoop Short Words into Phrases',
        ruleBody: 'Instead of reading word-by-word like a robot, group describing words with their noun: "big red van."',
        workedExamples: [
          { word: 'the tan dog', breakdown: 'scoop 3 words together', cue: 'One smooth picture.' },
          { word: 'a hot cup', breakdown: 'scoop 3 words together', cue: 'One smooth picture.' },
        ],
        checkPrompt: 'Finish the sentence: The dog sat on the ___.', checkStimulus: 'The dog sat on the ___.',
        checkChoices: ['soft rug', 'zip pen'], checkAnswer: 0,
      },
    }),
    item({
      id: 's3_07', step: 3, strand: 'fluency', skillCode: 'cvc_sentence_fit', skillName: 'Sentence word fit', targetWord: 'nap',
      prompt: 'Pick the word that completes the sentence accurately.', stimulus: 'The tired cat took a long ___ in the sun.',
      choices: ['map', 'nap', 'tap', 'cap'], answer: 1,
      guidedChoices: ['nap', 'map'], guidedAnswer: 0,
      visualCue: 'Match the meaning clue ("tired cat") with the starting consonant sound.',
      guidedHint: 'Check both the beginning sound and the meaning of the sentence.',
      microLesson: {
        ruleTitle: 'Decode First, Then Check Meaning',
        ruleBody: 'Sound out the letters carefully, then re-read the whole sentence to verify it makes sense.',
        workedExamples: [
          { word: 'took a nap', breakdown: 'n-a-p = short sleep', cue: 'Fits a tired cat.' },
          { word: 'read a map', breakdown: 'm-a-p = chart', cue: 'Fits finding a road.' },
        ],
        checkPrompt: 'Ben wrote his name with a blue ___.', checkStimulus: 'with a blue ___',
        checkChoices: ['pen', 'pan'], checkAnswer: 0,
      },
    }),
    item({
      id: 's3_08', step: 3, strand: 'comprehension', skillCode: 'cvc_detail', skillName: 'Short story detail', targetWord: 'log',
      prompt: 'Where did the tan dog sit?', stimulus: 'Sam has a tan dog. The dog ran to a big log and sat in the sun.',
      choices: ['On a red rug', 'On a big log', 'In a tan van', 'In a wet tub'], answer: 1,
      guidedChoices: ['On a big log', 'On a red rug'], guidedAnswer: 0,
      visualCue: 'Re-read sentence 2 to find the exact spot where the dog sat.',
      guidedHint: 'Look back at the second sentence to find where the dog stopped.',
      microLesson: {
        ruleTitle: 'Point Back to the Text',
        ruleBody: 'Good readers do not guess from memory — they look right back at the exact words in the sentence.',
        workedExamples: [
          { word: 'ran to a big log', breakdown: 'tells the exact place', cue: 'Answer is right in the sentence.' },
        ],
        checkPrompt: 'What color is Sam\'s dog?', checkStimulus: 'Sam has a tan dog.',
        checkChoices: ['tan', 'red'], checkAnswer: 0,
      },
    }),
    item({
      id: 's3_09', step: 3, strand: 'comprehension', skillCode: 'cvc_sequence', skillName: 'Story order', targetWord: 'wet',
      prompt: 'What happened FIRST in this mini-story?', stimulus: 'Meg got wet in the mud. Next, she got in a warm tub. Then she put on a dry hat.',
      choices: ['Meg got in a tub.', 'Meg put on a hat.', 'Meg got wet.', 'Meg ran to a bus.'], answer: 2,
      guidedChoices: ['Meg got wet.', 'Meg got in a tub.'], guidedAnswer: 0,
      visualCue: 'Check the very first sentence before the order word "Next".',
      guidedHint: 'Read the very first sentence before the word Next.',
      microLesson: {
        ruleTitle: 'Follow Order Words (First, Next, Then)',
        ruleBody: 'Notice order words like Next and Then to track what happened first, middle, and last.',
        workedExamples: [
          { word: 'First: got wet', breakdown: 'before Next', cue: 'Start of the story.' },
          { word: 'Last: dry hat', breakdown: 'after Then', cue: 'End of the story.' },
        ],
        checkPrompt: 'What did Meg put on LAST?', checkStimulus: 'Then she put on a dry hat.',
        checkChoices: ['a dry hat', 'a mud boot'], checkAnswer: 0,
      },
    }),
    item({
      id: 's3_10', step: 3, strand: 'vocabulary', skillCode: 'cvc_meaning', skillName: 'Word meaning in context', targetWord: 'dim',
      prompt: 'What does DIM mean in this sentence?', stimulus: 'The room was dim until Dad turned on the lamp.',
      choices: ['Very loud', 'Low on light', 'Full of water', 'Too hot'], answer: 1,
      guidedChoices: ['Low on light', 'Too hot'], guidedAnswer: 0,
      visualCue: 'Use the context clue after "until": what does turning on a lamp change?',
      guidedHint: 'Think about why Dad needed to turn on a lamp.',
      microLesson: {
        ruleTitle: 'Use Neighboring Clues',
        ruleBody: 'When a word is unfamiliar, read the rest of the sentence for hints about what changed.',
        workedExamples: [
          { word: 'dim -> turned on lamp', breakdown: 'lamp adds light', cue: 'So dim means not bright.' },
        ],
        checkPrompt: 'What does DAMP mean: The grass felt damp after the mist.', checkStimulus: 'damp after the mist',
        checkChoices: ['slightly wet', 'very dry'], checkAnswer: 0,
      },
    }),

    // ==================== STEP 4: DIGRAPHS & DOUBLED ENDINGS (CAT TIER 2) ====================
    item({
      id: 's4_01', step: 4, strand: 'phonics', skillCode: 'digraph_sh_ch', skillName: 'sh vs ch digraphs', targetWord: 'ship',
      prompt: 'Which word starts with the /sh/ sound (two letters, one sound)?', stimulus: '/sh/ · /i/ · /p/',
      choices: ['chip', 'ship', 'sip', 'skip'], answer: 1,
      guidedChoices: ['ship', 'chip'], guidedAnswer: 0,
      visualCue: 'Two letters team up for the quiet /sh/ blowing sound at the start.',
      guidedHint: 'sh makes a smooth /sh/ sound; ch makes a short /ch/ burst sound.',
      microLesson: {
        ruleTitle: 'Two Letters Make One Sound',
        ruleBody: 'In a consonant digraph (sh, ch, th, wh), two letters team up to spell ONE single sound in one box.',
        workedExamples: [
          { word: 'ship', breakdown: '[sh] · [i] · [p]', cue: '3 sounds, 4 letters.' },
          { word: 'chip', breakdown: '[ch] · [i] · [p]', cue: '3 sounds, 4 letters.' },
        ],
        checkPrompt: 'Which word begins with the sound at the start of cheese?', checkStimulus: '/ch/',
        checkChoices: ['chin', 'shin'], checkAnswer: 0,
      },
    }),
    item({
      id: 's4_02', step: 4, strand: 'phonics', skillCode: 'digraph_th', skillName: 'th digraph', targetWord: 'path', guidedPreview: true,
      prompt: 'Which word ends with the /th/ digraph?', stimulus: 'Find the word ending with two letters making /th/.',
      choices: ['pat', 'pass', 'path', 'pack'], answer: 2,
      guidedChoices: ['path', 'pass'], guidedAnswer: 0,
      visualCue: 'Check the last two letters teaming up for one /th/ sound.',
      guidedHint: 'Look for the two letters t and h teaming up at the end.',
      microLesson: {
        ruleTitle: 'Spot th at the Start or End',
        ruleBody: 'The digraph th can open a word (thin, this) or close a word (path, bath, math).',
        workedExamples: [
          { word: 'path', breakdown: 'p · a · [th]', cue: '3 sounds.' },
          { word: 'math', breakdown: 'm · a · [th]', cue: '3 sounds.' },
        ],
        checkPrompt: 'Which word has the th digraph?', checkStimulus: 'Find th',
        checkChoices: ['bath', 'bat'], checkAnswer: 0,
      },
    }),
    item({
      id: 's4_03', step: 4, strand: 'phonics', skillCode: 'digraph_ck', skillName: 'ck after short vowel', targetWord: 'duck',
      prompt: 'Spell the name of a bird that quacks. What spells /k/ after the short vowel?', stimulus: 'A bird that quacks (short vowel + /k/ ending)',
      choices: ['duk', 'duck', 'duc', 'dukk'], answer: 1,
      guidedChoices: ['duck', 'duk'], guidedAnswer: 0,
      visualCue: 'Right after one short vowel at the end of a short word, two letters spell /k/.',
      guidedHint: 'Right after one short vowel at the end of a one-syllable word, use -ck.',
      microLesson: {
        ruleTitle: 'The -ck Rule After One Short Vowel',
        ruleBody: 'At the end of a short-vowel one-syllable word, /k/ is spelled ck (back, neck, pick, rock, duck).',
        workedExamples: [
          { word: 'back', breakdown: 'b-[a]-[ck]', cue: 'Short a -> ck.' },
          { word: 'rock', breakdown: 'r-[o]-[ck]', cue: 'Short o -> ck.' },
        ],
        checkPrompt: 'Choose the right spelling for /s/ · /o/ · /k/.', checkStimulus: 'Worn on your foot (short /o/ + /k/)',
        checkChoices: ['sock', 'sok'], checkAnswer: 0,
      },
    }),
    item({
      id: 's4_04', step: 4, strand: 'phonics', skillCode: 'digraph_ng', skillName: 'ng ending sound', targetWord: 'ring', guidedPreview: true,
      prompt: 'Which word ends with the /ng/ team?', stimulus: 'Find the word with a welded /ng/ ending.',
      choices: ['rip', 'rin', 'ring', 'rig'], answer: 2,
      guidedChoices: ['ring', 'rig'], guidedAnswer: 0,
      visualCue: 'Listen for the humming nasal two-letter team at the very end.',
      guidedHint: 'Listen for the humming nasal /ng/ at the end, as in song and lung.',
      microLesson: {
        ruleTitle: 'The Welded -ng Team',
        ruleBody: 'The letters ng work together at the end of syllables (ring, king, song, long, hung).',
        workedExamples: [
          { word: 'song', breakdown: 's · o · [ng]', cue: 'Ends in ng.' },
          { word: 'wing', breakdown: 'w · i · [ng]', cue: 'Ends in ng.' },
        ],
        checkPrompt: 'Which word ends with -ng?', checkStimulus: 'Find -ng',
        checkChoices: ['long', 'log'], checkAnswer: 0,
      },
    }),
    item({
      id: 's4_05', step: 4, strand: 'phonics', skillCode: 'floss_rule', skillName: 'Doubled endings ff, ll, ss', targetWord: 'bell',
      prompt: 'Which spelling follows the doubled-ending rule after a short vowel?', stimulus: 'Short-vowel one-syllable word ending in /l/',
      choices: ['bel', 'bell', 'ble', 'beel'], answer: 1,
      guidedChoices: ['bell', 'bel'], guidedAnswer: 0,
      visualCue: 'In short one-syllable words, double final f, l, or s right after one short vowel.',
      guidedHint: 'One-syllable words with one short vowel double final f, l, or s (like puff, hill, moss).',
      microLesson: {
        ruleTitle: 'Double f, l, s After a Short Vowel',
        ruleBody: 'In a short one-syllable word ending in /f/, /l/, or /s/ right after one short vowel, double the last letter.',
        workedExamples: [
          { word: 'bell / hill', breakdown: 'short vowel + [ll]', cue: 'Doubled l.' },
          { word: 'puff / moss', breakdown: 'short vowel + [ff]/[ss]', cue: 'Doubled f or s.' },
        ],
        checkPrompt: 'Choose the right spelling for green plant on rocks.', checkStimulus: 'Soft green plant on rocks (short /o/ + /s/)',
        checkChoices: ['moss', 'mos'], checkAnswer: 0,
      },
    }),
    item({
      id: 's4_06', step: 4, strand: 'phonics', skillCode: 'digraph_wh', skillName: 'wh digraph', targetWord: 'whip', guidedPreview: true,
      prompt: 'Which word uses the wh digraph at the start?', stimulus: 'Find the word opening with the two-letter wh team.',
      choices: ['wip', 'whip', 'hip', 'chip'], answer: 1,
      guidedChoices: ['whip', 'wip'], guidedAnswer: 0,
      visualCue: 'Check the first two letters for the wh consonant team.',
      guidedHint: 'Question words (when, what) and kitchen tools like whisk open with wh.',
      microLesson: {
        ruleTitle: 'The wh Team Opens Words',
        ruleBody: 'The digraph wh appears at the start of words like when, which, whip, and whisk.',
        workedExamples: [
          { word: 'when', breakdown: '[wh] · e · n', cue: 'Starts with wh.' },
          { word: 'whisk', breakdown: '[wh] · i · s · k', cue: 'Starts with wh.' },
        ],
        checkPrompt: 'Which spelling is a kitchen mixing tool?', checkStimulus: 'Kitchen tool starting with wh',
        checkChoices: ['whisk', 'wisk'], checkAnswer: 0,
      },
    }),
    item({
      id: 's4_07', step: 4, strand: 'structural', skillCode: 'sound_count_digraph', skillName: 'Count sounds with digraphs', targetWord: 'fish',
      prompt: 'How many SOUNDS (not letters) are in FISH?', stimulus: 'fish',
      choices: ['2 sounds', '3 sounds', '4 sounds', '5 sounds'], answer: 1,
      guidedChoices: ['3 sounds', '4 sounds'], guidedAnswer: 0,
      visualCue: 'Two letters in a digraph share ONE sound box, so count sounds rather than letters.',
      guidedHint: 'Remember: s and h make ONE sound together, not two.',
      microLesson: {
        ruleTitle: 'Count Sounds, Not Just Letters',
        ruleBody: 'A 4-letter word with a digraph still has only 3 sounds because the digraph shares one sound box.',
        workedExamples: [
          { word: 'fish', breakdown: '[f] [i] [sh]', cue: '4 letters, 3 sounds.' },
          { word: 'back', breakdown: '[b] [a] [ck]', cue: '4 letters, 3 sounds.' },
        ],
        checkPrompt: 'How many sounds are in SHOP?', checkStimulus: 'shop',
        checkChoices: ['3 sounds', '4 sounds'], checkAnswer: 0,
      },
    }),
    item({
      id: 's4_08', step: 4, strand: 'structural', skillCode: 'plural_es_digraph', skillName: 'Add -es after sh/ch/ss', targetWord: 'dishes',
      prompt: 'One dish, two ___. Which ending adds a clear syllable after sh?', stimulus: 'dish + ___',
      choices: ['dishs', 'dishes', 'dishss', 'dishing'], answer: 1,
      guidedChoices: ['dishes', 'dishs'], guidedAnswer: 0,
      visualCue: 'Words ending in sh, ch, ss, x, or z add a full -es plural syllable.',
      guidedHint: 'After sh, ch, ss, x, or z, add -es so you can hear the plural ending.',
      microLesson: {
        ruleTitle: 'Add -es After Hissing Endings',
        ruleBody: 'Words ending in sh, ch, ss, x, or z take -es (dishes, lunches, classes, boxes).',
        workedExamples: [
          { word: 'dish -> dishes', breakdown: 'ends in sh -> +es', cue: 'Adds a beat.' },
          { word: 'class -> classes', breakdown: 'ends in ss -> +es', cue: 'Adds a beat.' },
        ],
        checkPrompt: 'One wish, many ___.', checkStimulus: 'wish + ___',
        checkChoices: ['wishes', 'wishs'], checkAnswer: 0,
      },
    }),
    item({
      id: 's4_09', step: 4, strand: 'vocabulary', skillCode: 'digraph_vocab', skillName: 'Digraph word meaning', targetWord: 'dock',
      prompt: 'What is a DOCK in this sentence?', stimulus: 'Beth tied the rowboat to the wooden dock by the lake.',
      choices: ['A rope for pulling a boat', 'A place to tie up boats', 'A seat inside a boat', 'A tool for steering boats'], answer: 1,
      guidedChoices: ['A place to tie up boats', 'A rope for pulling a boat'], guidedAnswer: 0,
      visualCue: 'Notice the action clue ("tied the rowboat") and place clue ("by the lake").',
      guidedHint: 'Look at what Beth tied to the wooden dock.',
      microLesson: {
        ruleTitle: 'Connect the Action to the Noun',
        ruleBody: 'Action words like "tied the rowboat" tell you what the object does.',
        workedExamples: [
          { word: 'wooden dock', breakdown: 'boats tie to it', cue: 'Platform over water.' },
        ],
        checkPrompt: 'What is a SHED: Dad put the rake inside the garden shed.', checkStimulus: 'rake inside the garden shed',
        checkChoices: ['a small storage building', 'a type of fish'], checkAnswer: 0,
      },
    }),
    item({
      id: 's4_10', step: 4, strand: 'vocabulary', skillCode: 'digraph_homophone', skillName: 'Exact word choice', targetWord: 'chop',
      prompt: 'Which word fits the sentence best?', stimulus: 'Please ___ the crisp carrots into small pieces.',
      choices: ['shop', 'chop', 'chip', 'chin'], answer: 1,
      guidedChoices: ['chop', 'shop'], guidedAnswer: 0,
      visualCue: 'Match the cutting action with the right opening digraph and middle vowel.',
      guidedHint: 'Check both the beginning digraph (ch vs sh) and the vowel (o vs i).',
      microLesson: {
        ruleTitle: 'One Letter Changes the Meaning',
        ruleBody: 'Swap sh to ch and shop (a store) becomes chop (to cut).',
        workedExamples: [
          { word: 'shop vs chop', breakdown: 'sh = store, ch = cut', cue: 'Check the digraph.' },
        ],
        checkPrompt: 'We saw a shiny ___ on the sand.', checkStimulus: 'on the sand',
        checkChoices: ['shell', 'shall'], checkAnswer: 0,
      },
    }),

    // ==================== STEP 5: CONSONANT BLENDS (CAT TIER 3) ====================
    item({
      id: 's5_01', step: 5, strand: 'phonics', skillCode: 'initial_blend', skillName: 'Beginning blends', targetWord: 'frog',
      prompt: 'Which word keeps BOTH starting sounds /f/ and /r/?', stimulus: '/f/ · /r/ · /o/ · /g/',
      choices: ['fog', 'frog', 'log', 'flat'], answer: 1,
      guidedChoices: ['frog', 'fog'], guidedAnswer: 0,
      visualCue: 'Keep BOTH opening consonant sounds clear (4 distinct sounds total).',
      guidedHint: 'In a blend, each consonant still says its own sound: /f/ then /r/.',
      microLesson: {
        ruleTitle: 'Blends Keep Every Sound',
        ruleBody: 'Unlike a digraph (two letters, one sound), a consonant blend keeps BOTH consonant sounds audible.',
        workedExamples: [
          { word: 'frog', breakdown: '[f] [r] [o] [g]', cue: 'Hear both /f/ and /r/.' },
          { word: 'slip', breakdown: '[s] [l] [i] [p]', cue: 'Hear both /s/ and /l/.' },
        ],
        checkPrompt: 'Which word has a beginning blend?', checkStimulus: '4 sounds',
        checkChoices: ['flag', 'fog'], checkAnswer: 0,
      },
    }),
    item({
      id: 's5_02', step: 5, strand: 'phonics', skillCode: 'final_blend', skillName: 'Ending blends', targetWord: 'lamp', guidedPreview: true,
      prompt: 'Choose the right spelling for /l/ · /a/ · /m/ · /p/.', stimulus: '4 sounds: /l/ · /a/ · /m/ · /p/',
      choices: ['lap', 'lamp', 'limp', 'lump'], answer: 1,
      guidedChoices: ['lamp', 'lap'], guidedAnswer: 0,
      visualCue: 'Keep BOTH consonants in the ending blend after the short /a/ vowel.',
      guidedHint: 'Do not drop the /m/ before /p/ — listen carefully for both ending sounds.',
      microLesson: {
        ruleTitle: 'Catch the Hidden Sound in Ending Blends',
        ruleBody: 'Sounds like /m/ and /n/ right before /p/, /t/, or /d/ are easy to skip. Say the word slowly to hear both.',
        workedExamples: [
          { word: 'lamp', breakdown: 'l · a · [m] · [p]', cue: 'Both m and p.' },
          { word: 'tent', breakdown: 't · e · [n] · [t]', cue: 'Both n and t.' },
        ],
        checkPrompt: 'Spell /h/ · /a/ · /n/ · /d/.', checkStimulus: '4 sounds: /h/ · /a/ · /n/ · /d/',
        checkChoices: ['hand', 'had'], checkAnswer: 0,
      },
    }),
    item({
      id: 's5_03', step: 5, strand: 'phonics', skillCode: 'both_blends', skillName: 'Start & end blends', targetWord: 'plant', guidedPreview: true,
      prompt: 'Which word has a blend at the START and at the END?', stimulus: 'Look for two consonants before the vowel AND two after it.',
      choices: ['plan', 'pant', 'plant', 'plate'], answer: 2,
      guidedChoices: ['plant', 'plan'], guidedAnswer: 0,
      visualCue: 'Count 5 distinct sounds: two consonants before the vowel and two after it.',
      guidedHint: 'Check both sides of the vowel: an opening blend at the start AND a closing blend at the end.',
      microLesson: {
        ruleTitle: 'Five-Sound Blend Words',
        ruleBody: 'Slide through all five sounds smoothly: /p/-/l/-/a/-/n/-/t/ -> plant.',
        workedExamples: [
          { word: 'plant', breakdown: '[p][l] · a · [n][t]', cue: '5 sounds.' },
          { word: 'crisp', breakdown: '[c][r] · i · [s][p]', cue: '5 sounds.' },
        ],
        checkPrompt: 'Which word has 5 sounds: /s/ /t/ /a/ /m/ /p/?', checkStimulus: '5 sounds with short /a/',
        checkChoices: ['stamp', 'stump'], checkAnswer: 0,
      },
    }),
    item({
      id: 's5_04', step: 5, strand: 'phonics', skillCode: 'three_letter_blend', skillName: '3-letter blends', targetWord: 'strap', guidedPreview: true,
      prompt: 'Which word starts with the three-letter blend STR-?', stimulus: 'Check all three starting consonants and the short /a/ vowel.',
      choices: ['trap', 'step', 'strap', 'stamp'], answer: 2,
      guidedChoices: ['strap', 'stamp'], guidedAnswer: 0,
      visualCue: 'Read all three opening consonants in order, then check the middle short /a/ vowel.',
      guidedHint: 'Check all three start letters (s-t-r) and the short /a/ vowel.',
      microLesson: {
        ruleTitle: 'Three-Letter Start Blends',
        ruleBody: 'Some words begin with three consonants in a row (str-, spl-, scr-). Read all three in order.',
        workedExamples: [
          { word: 'strap', breakdown: '[s][t][r] · a · p', cue: 'Hear s, t, and r.' },
          { word: 'split', breakdown: '[s][p][l] · i · t', cue: 'Hear s, p, and l.' },
        ],
        checkPrompt: 'Which word means to scatter water drops with a quick plop?', checkStimulus: 'Starts with a 3-letter blend and ends with /sh/.',
        checkChoices: ['splash', 'slap'], checkAnswer: 0,
      },
    }),
    item({
      id: 's5_05', step: 5, strand: 'phonics', skillCode: 'blend_vs_digraph', skillName: 'Blend with digraph', targetWord: 'bench', guidedPreview: true,
      prompt: 'Which word ends with an /n/ + /ch/ pattern?', stimulus: 'Check the short /e/ vowel and the final blend + digraph.',
      choices: ['bent', 'bench', 'best', 'belt'], answer: 1,
      guidedChoices: ['bench', 'best'], guidedAnswer: 0,
      visualCue: 'Check both the middle short /e/ vowel and the nasal + digraph ending.',
      guidedHint: 'Check the short /e/ vowel and the -nch ending.',
      microLesson: {
        ruleTitle: 'Blends Can Team Up with Digraphs',
        ruleBody: 'In bench, /n/ blends right into the digraph /ch/. Tap 4 sounds: b-e-n-ch.',
        workedExamples: [
          { word: 'bench', breakdown: 'b · e · n · [ch]', cue: '4 sounds.' },
          { word: 'lunch', breakdown: 'l · u · n · [ch]', cue: '4 sounds.' },
        ],
        checkPrompt: 'Which word names a noon meal?', checkStimulus: 'Noon meal ending in /n/ + /ch/',
        checkChoices: ['lunch', 'lump'], checkAnswer: 0,
      },
    }),
    item({
      id: 's5_06', step: 5, strand: 'fluency', skillCode: 'blend_phrasing', skillName: 'Smooth blend phrasing', targetWord: 'crisp wind',
      prompt: 'Choose the sentence that reads clearly with the right blend word.', stimulus: 'The ___ wind bent the tall grass.',
      choices: ['crib', 'crisp', 'clip', 'clasp'], answer: 1,
      guidedChoices: ['crisp', 'clip'], guidedAnswer: 0,
      visualCue: 'Read all five sounds in order to find the word meaning cool and fresh.',
      guidedHint: 'Cool autumn air or wind uses a 5-sound word with blends at both ends.',
      microLesson: {
        ruleTitle: 'Read Every Consonant, Then Check Flow',
        ruleBody: 'Slow down just enough to pronounce every blend clearly, then re-read the phrase smoothly.',
        workedExamples: [
          { word: 'crisp wind', breakdown: 'c-r-i-s-p', cue: 'Cool, brisk wind.' },
        ],
        checkPrompt: 'Grant pitched the ___ next to the pine tree.', checkStimulus: 'pitched the ___',
        checkChoices: ['tent', 'tint'], checkAnswer: 0,
      },
    }),
    item({
      id: 's5_07', step: 5, strand: 'fluency', skillCode: 'blend_minimal_pair', skillName: 'Exact blend decoding', targetWord: 'slip',
      prompt: 'Which word completes the warning accurately?', stimulus: 'Walk carefully so you do not ___ on the wet step.',
      choices: ['sip', 'slip', 'slap', 'ship'], answer: 1,
      guidedChoices: ['slip', 'sip'], guidedAnswer: 0,
      visualCue: 'Read BOTH opening consonants carefully — dropping one letter changes the meaning.',
      guidedHint: 'Keep the second consonant right after s so the word means slide by accident, not drink.',
      microLesson: {
        ruleTitle: 'Do Not Skip the Second Letter in a Blend',
        ruleBody: 'Dropping one letter turns slip into sip or clap into cap. Eyes on every letter!',
        workedExamples: [
          { word: 'slip vs sip', breakdown: '[sl]-ip vs [s]-ip', cue: 'The l changes the meaning.' },
        ],
        checkPrompt: 'We heard the crowd ___ after the song.', checkStimulus: 'crowd ___',
        checkChoices: ['clap', 'cap'], checkAnswer: 0,
      },
    }),
    item({
      id: 's5_08', step: 5, strand: 'comprehension', skillCode: 'blend_cause_effect', skillName: 'Cause and effect', targetWord: 'lamp',
      prompt: 'Why did Grant turn on the camp lamp?', stimulus: 'Dusk fell fast at camp. Because the trail grew dark, Grant lit his small lamp and checked his map.',
      choices: ['The map got wet.', 'The trail grew dark.', 'His lamp went out.', 'His friends got lost.'], answer: 1,
      guidedChoices: ['The trail grew dark.', 'The map got wet.'], guidedAnswer: 0,
      visualCue: 'Spot the cause signal word ("Because") in sentence 2 to find the reason.',
      guidedHint: 'Look right after the word "Because" to find the cause.',
      microLesson: {
        ruleTitle: 'Spot Cause Words Like Because',
        ruleBody: 'The word "because" points directly to the reason something happened.',
        workedExamples: [
          { word: 'Because it got dark -> lit lamp', breakdown: 'cause -> effect', cue: 'Why it happened.' },
        ],
        checkPrompt: 'What did Grant check after lighting the lamp?', checkStimulus: 'lit his small lamp and checked his map',
        checkChoices: ['his map', 'his flag'], checkAnswer: 0,
      },
    }),
    item({
      id: 's5_09', step: 5, strand: 'comprehension', skillCode: 'blend_detail', skillName: 'Text detail', targetWord: 'stump',
      prompt: 'Where did the frog land?', stimulus: 'A swift frog swam across the pond and hopped onto a flat stump beside a tall fern.',
      choices: ['Under a fern', 'On a stump', 'On a stone', 'Near a fence'], answer: 1,
      guidedChoices: ['On a stump', 'Under a fern'], guidedAnswer: 0,
      visualCue: 'Re-read the second half of the sentence to see where the frog landed.',
      guidedHint: 'Look back at where the frog landed after swimming.',
      microLesson: {
        ruleTitle: 'Picture the Scene as You Read',
        ruleBody: 'Turning each phrase into a quick mental picture makes details easy to recall.',
        workedExamples: [
          { word: 'swam -> hopped onto flat stump', breakdown: 'clear sequence', cue: 'See the frog on the stump.' },
        ],
        checkPrompt: 'What grew beside the stump?', checkStimulus: 'beside a tall fern',
        checkChoices: ['a tall fern', 'a brass bell'], checkAnswer: 0,
      },
    }),
    item({
      id: 's5_10', step: 5, strand: 'vocabulary', skillCode: 'blend_vocab', skillName: 'Context clues', targetWord: 'swift',
      prompt: 'What does SWIFT mean in this sentence?', stimulus: 'The swift fox dashed past the brush before anyone could blink.',
      choices: ['Careful', 'Fast', 'Quiet', 'Slow'], answer: 1,
      guidedChoices: ['Fast', 'Careful'], guidedAnswer: 0,
      visualCue: 'Use the speed clues: "dashed" and "before anyone could blink".',
      guidedHint: 'If the fox moved before anyone could blink, how fast was it?',
      microLesson: {
        ruleTitle: 'Use Action Clues to Define Describing Words',
        ruleBody: 'Words like "dashed" and "before anyone could blink" tell you swift means fast.',
        workedExamples: [
          { word: 'swift fox dashed', breakdown: 'dashed = ran fast', cue: 'swift = fast.' },
        ],
        checkPrompt: 'What does DAMP mean: The grass was damp after the mist.', checkStimulus: 'damp after mist',
        checkChoices: ['a little wet', 'bright gold'], checkAnswer: 0,
      },
    }),

    // ==================== STEP 6: SILENT-E LONG VOWELS (CAT TIER 4) ====================
    item({
      id: 's6_01', step: 6, strand: 'phonics', skillCode: 'vce_a', skillName: 'Silent-e long a', targetWord: 'cape',
      prompt: 'Add a silent e to CAP. What is the new word?', stimulus: 'cap + e  ->  ___',
      choices: ['clap', 'cape', 'cope', 'caps'], answer: 1,
      guidedChoices: ['cape', 'cope'], guidedAnswer: 0,
      visualCue: 'Keep the same base consonants and vowel, and add silent e at the end.',
      guidedHint: 'Final silent e stays quiet and makes the vowel a say its own name: /ay/.',
      microLesson: {
        ruleTitle: 'Silent e Makes the Vowel Say Its Name',
        ruleBody: 'In a VCe word, the final e is silent and signals that the vowel before the consonant is long.',
        workedExamples: [
          { word: 'cap -> cape', breakdown: 'short /a/ -> long /ay/', cue: 'Final e changes the vowel.' },
          { word: 'tap -> tape', breakdown: 'short /a/ -> long /ay/', cue: 'Final e changes the vowel.' },
        ],
        checkPrompt: 'Add silent e to MAD.', checkStimulus: 'mad + e',
        checkChoices: ['made', 'mode'], checkAnswer: 0,
      },
    }),
    item({
      id: 's6_02', step: 6, strand: 'phonics', skillCode: 'vce_i', skillName: 'Silent-e long i', targetWord: 'kite', guidedPreview: true,
      prompt: 'Which word has the long /i/ sound signaled by silent e?', stimulus: 'Find the VCe word with long /i/.',
      choices: ['kit', 'kite', 'knit', 'kitten'], answer: 1,
      guidedChoices: ['kite', 'kit'], guidedAnswer: 0,
      visualCue: 'Look for one vowel, one consonant, and a final silent e.',
      guidedHint: 'Look for the final silent e right after the single consonant t.',
      microLesson: {
        ruleTitle: 'Spot the V-C-e Pattern',
        ruleBody: 'One vowel, one consonant, then final e: kit -> kite, bit -> bite, fin -> fine.',
        workedExamples: [
          { word: 'kit -> kite', breakdown: 'short /i/ -> long /igh/', cue: 'Silent e signals long i.' },
          { word: 'pin -> pine', breakdown: 'short /i/ -> long /igh/', cue: 'Silent e signals long i.' },
        ],
        checkPrompt: 'Which word has long /i/?', checkStimulus: 'long /i/',
        checkChoices: ['ripe', 'rip'], checkAnswer: 0,
      },
    }),
    item({
      id: 's6_03', step: 6, strand: 'phonics', skillCode: 'vce_o', skillName: 'Silent-e long o', targetWord: 'hope', guidedPreview: true,
      prompt: 'Which spelling matches the long /o/ word in "We ___ it is sunny"?', stimulus: 'We ___ it is sunny.',
      choices: ['hop', 'hope', 'hoop', 'hops'], answer: 1,
      guidedChoices: ['hope', 'hop'], guidedAnswer: 0,
      visualCue: 'Compare short CVC vs long VCe: final silent e makes /o/ say its name.',
      guidedHint: 'Add final silent e to turn the short-vowel jump word into the long-vowel word that fits.',
      microLesson: {
        ruleTitle: 'Compare Short o and Long o-e',
        ruleBody: 'Check the end of the word before you read: no e = short vowel; final e = long vowel.',
        workedExamples: [
          { word: 'hop vs hope', breakdown: 'short o vs long o', cue: 'Final e changes sound and meaning.' },
          { word: 'not vs note', breakdown: 'short o vs long o', cue: 'Final e changes sound and meaning.' },
        ],
        checkPrompt: 'Choose the word meaning a written message.', checkStimulus: 'A short written message (long /o/ + silent e)',
        checkChoices: ['note', 'not'], checkAnswer: 0,
      },
    }),
    item({
      id: 's6_04', step: 6, strand: 'phonics', skillCode: 'vce_u', skillName: 'Silent-e long u', targetWord: 'cube', guidedPreview: true,
      prompt: 'Which word has a silent e making long /u/?', stimulus: 'Find the VCe word with long /u/.',
      choices: ['cub', 'cube', 'club', 'cup'], answer: 1,
      guidedChoices: ['cube', 'cub'], guidedAnswer: 0,
      visualCue: 'Look for the V-C-e pattern (one vowel, one consonant, then final silent e).',
      guidedHint: 'A 3D square box uses final silent e to signal the long /u/ sound.',
      microLesson: {
        ruleTitle: 'Long u with Silent e',
        ruleBody: 'Long u-e can say /yoo/ (cube, mule) or /oo/ (flute, June).',
        workedExamples: [
          { word: 'cub -> cube', breakdown: 'short u -> long u', cue: 'Silent e at the end.' },
          { word: 'tub -> tube', breakdown: 'short u -> long u', cue: 'Silent e at the end.' },
        ],
        checkPrompt: 'Which word names a musical instrument?', checkStimulus: 'Wind instrument with blend + silent e',
        checkChoices: ['flute', 'flub'], checkAnswer: 0,
      },
    }),
    item({
      id: 's6_05', step: 6, strand: 'phonics', skillCode: 'vce_blend', skillName: 'Blends + silent e', targetWord: 'stone', guidedPreview: true,
      prompt: 'Choose the word that starts with a blend AND ends with silent e.', stimulus: 'Check both the opening blend and the final silent e.',
      choices: ['stop', 'stone', 'tone', 'stood'], answer: 1,
      guidedChoices: ['stone', 'tone'], guidedAnswer: 0,
      visualCue: 'Verify both ends: two consonants blending at the start AND silent e at the end.',
      guidedHint: 'Look for st- at the beginning and -e at the end.',
      microLesson: {
        ruleTitle: 'Combine Blends with Silent e',
        ruleBody: 'Read the opening blend cleanly, then let the final e make the vowel say its name.',
        workedExamples: [
          { word: 'stone', breakdown: '[st] · [o] · n · [e]', cue: 'st + long o + n.' },
          { word: 'slide', breakdown: '[sl] · [i] · d · [e]', cue: 'sl + long i + d.' },
        ],
        checkPrompt: 'Which word means a tall fire light?', checkStimulus: 'Fire light with opening blend + silent e',
        checkChoices: ['flame', 'flat'], checkAnswer: 0,
      },
    }),
    item({
      id: 's6_06', step: 6, strand: 'phonics', skillCode: 'vce_drop_e', skillName: 'Drop silent e before -ing', targetWord: 'making',
      prompt: 'When you add -ING to MAKE, what happens to the silent e?', stimulus: 'make + ing  ->  ___',
      choices: ['makeing', 'making', 'makking', 'mackin'], answer: 1,
      guidedChoices: ['making', 'makeing'], guidedAnswer: 0,
      visualCue: 'Drop the final silent e before attaching a suffix that starts with a vowel.',
      guidedHint: 'Drop the silent e before adding a vowel suffix like -ing or -ed.',
      microLesson: {
        ruleTitle: 'Drop Silent e Before Vowel Endings',
        ruleBody: 'When a suffix starts with a vowel (-ing, -ed, -er), drop the silent e: make -> making, hope -> hoped.',
        workedExamples: [
          { word: 'make + ing', breakdown: 'drop e -> making', cue: 'No double vowel ei.' },
          { word: 'bike + ing', breakdown: 'drop e -> biking', cue: 'Drop e before -ing.' },
        ],
        checkPrompt: 'Combine HOPE + ING.', checkStimulus: 'hope + ing',
        checkChoices: ['hoping', 'hopeing'], checkAnswer: 0,
      },
    }),
    item({
      id: 's6_07', step: 6, strand: 'vocabulary', skillCode: 'vce_context', skillName: 'Minimal-pair meaning', targetWord: 'mane',
      prompt: 'Which word fits this sentence?', stimulus: 'The lion shook its thick golden ___.',
      choices: ['man', 'mane', 'mine', 'main'], answer: 1,
      guidedChoices: ['mane', 'man'], guidedAnswer: 0,
      visualCue: 'Match the meaning (lion\'s neck hair) to the silent-e long /a/ spelling.',
      guidedHint: 'The word for a lion\'s neck hair uses the long /a/ silent-e spelling.',
      microLesson: {
        ruleTitle: 'Spelling Locks in Meaning',
        ruleBody: 'man (person), mane (lion hair), and main (most important) all have distinct spellings and meanings.',
        workedExamples: [
          { word: 'lion\'s mane', breakdown: 'm-a-n-e', cue: 'Animal neck hair.' },
        ],
        checkPrompt: 'We rode down the quiet tree-lined ___.', checkStimulus: 'tree-lined ___',
        checkChoices: ['lane', 'land'], checkAnswer: 0,
      },
    }),
    item({
      id: 's6_08', step: 6, strand: 'vocabulary', skillCode: 'vce_meaning', skillName: 'Word meaning in context', targetWord: 'glide',
      prompt: 'What does GLIDE mean in this sentence?', stimulus: 'The paper plane began to glide smoothly across the gym without flapping.',
      choices: ['Drop at once', 'Move with ease', 'Rise in short hops', 'Spin in circles'], answer: 1,
      guidedChoices: ['Move with ease', 'Drop at once'], guidedAnswer: 0,
      visualCue: 'Read the describing clues beside the verb ("smoothly" and "without flapping").',
      guidedHint: 'Look at the word "smoothly" right after glide.',
      microLesson: {
        ruleTitle: 'Read the Adverb Right Beside the Verb',
        ruleBody: 'Describing words like "smoothly" explain how the action looks.',
        workedExamples: [
          { word: 'glide smoothly', breakdown: 'smooth, effortless motion', cue: 'No flapping needed.' },
        ],
        checkPrompt: 'What does TAME mean: The tame dove sat calmly on Kate\'s hand.', checkStimulus: 'tame dove sat calmly',
        checkChoices: ['gentle and used to people', 'wild and scared'], checkAnswer: 0,
      },
    }),
    item({
      id: 's6_09', step: 6, strand: 'comprehension', skillCode: 'vce_main_idea', skillName: 'Main idea', targetWord: 'kite',
      prompt: 'What is this short paragraph mostly about?', stimulus: 'Kate made a wide kite from thin sticks and bright paper. She tied a long string to the frame. When a steady breeze rose, the kite sailed high over the lake.',
      choices: ['Taking a walk by the lake', 'Building and flying a kite', 'Finding the best paper', 'Testing the strength of sticks'], answer: 1,
      guidedChoices: ['Building and flying a kite', 'Taking a walk by the lake'], guidedAnswer: 0,
      visualCue: 'Look for the single project that connects sentences 1, 2, and 3.',
      guidedHint: 'Ask what all three sentences talk about together.',
      microLesson: {
        ruleTitle: 'Find the Thread Connecting Every Sentence',
        ruleBody: 'The main idea is the big picture that holds all the details together.',
        workedExamples: [
          { word: 'made kite + tied string + kite sailed', breakdown: 'all about the kite', cue: 'Main idea = making and flying a kite.' },
        ],
        checkPrompt: 'What lifted Kate\'s kite into the air?', checkStimulus: 'When a steady breeze rose',
        checkChoices: ['a steady breeze', 'a tall tree'], checkAnswer: 0,
      },
    }),
    item({
      id: 's6_10', step: 6, strand: 'comprehension', skillCode: 'vce_inference', skillName: 'Simple inference', targetWord: 'shade',
      prompt: 'Why did Luke sit under the pine tree?', stimulus: 'After biking three miles in the hot sun, Luke wiped his face and rested in the cool shade of a pine tree.',
      choices: ['He needed a cool break.', 'He wanted to fix his bike.', 'He needed to read a map.', 'He wanted to pick pine cones.'], answer: 0,
      guidedChoices: ['He needed a cool break.', 'He wanted to fix his bike.'], guidedAnswer: 0,
      visualCue: 'Combine the heat clue ("hot sun") with where Luke sat ("cool shade").',
      guidedHint: 'Put the clues "hot sun" and "cool shade" together.',
      microLesson: {
        ruleTitle: 'Combine Text Clues with What You Know',
        ruleBody: 'Authors do not always state every reason directly — combine two clues in the sentence to figure it out.',
        workedExamples: [
          { word: 'hot sun + cool shade', breakdown: 'biking made him warm', cue: 'He rested to cool off.' },
        ],
        checkPrompt: 'How did Luke travel before resting?', checkStimulus: 'After biking three miles',
        checkChoices: ['by bike', 'by boat'], checkAnswer: 0,
      },
    }),

    // ==================== STEP 7: VOWEL TEAMS & R-CONTROLLED (CAT TIER 5) ====================
    item({
      id: 's7_01', step: 7, strand: 'phonics', skillCode: 'vt_ai_ay', skillName: 'Vowel team ai vs ay', targetWord: 'rain', guidedPreview: true,
      prompt: 'Which spelling uses AI inside a word for the long /a/ sound?', stimulus: 'Water falling from clouds (long /a/ inside the syllable)',
      choices: ['ran', 'rain', 'rayn', 'rane'], answer: 1,
      guidedChoices: ['rain', 'rayn'], guidedAnswer: 0,
      visualCue: 'Position rule: use ai inside a syllable before a consonant; use ay at the end.',
      guidedHint: 'Use ai in the middle of a syllable (like train, wait) and ay at the end (like play, day).',
      microLesson: {
        ruleTitle: 'Position Guides ai vs ay',
        ruleBody: 'Both ai and ay spell long /a/. Use ai when a consonant follows it (rain, wait) and ay at the end of a base word (play, stay).',
        workedExamples: [
          { word: 'rain / train', breakdown: '[ai] before n', cue: 'Middle of syllable.' },
          { word: 'play / stay', breakdown: '[ay] at the end', cue: 'End of base word.' },
        ],
        checkPrompt: 'Spell the word for moving on a track: /t/ /r/ /ay/ /n/.', checkStimulus: 'Moves on a track (long /a/ inside the syllable)',
        checkChoices: ['train', 'trayn'], checkAnswer: 0,
      },
    }),
    item({
      id: 's7_02', step: 7, strand: 'phonics', skillCode: 'vt_ee_ea', skillName: 'Vowel team ee / ea', targetWord: 'leaf', guidedPreview: true,
      prompt: 'Which word has a vowel team making the long /e/ sound?', stimulus: 'Find the word with a two-letter long /e/ vowel team.',
      choices: ['left', 'leaf', 'loft', 'laugh'], answer: 1,
      guidedChoices: ['leaf', 'left'], guidedAnswer: 0,
      visualCue: 'Spot two vowels sitting side by side to make one long /e/ sound.',
      guidedHint: 'Look for the two-letter vowel team ea inside the word.',
      microLesson: {
        ruleTitle: 'ee and ea Often Spell Long /e/',
        ruleBody: 'Spot vowel teams as one unit before sounding out: seed, tree, leaf, team, read.',
        workedExamples: [
          { word: 'leaf', breakdown: 'l · [ea] · f', cue: '3 sounds.' },
          { word: 'seed', breakdown: 's · [ee] · d', cue: '3 sounds.' },
        ],
        checkPrompt: 'Which word has long /e/?', checkStimulus: 'long /e/',
        checkChoices: ['team', 'tent'], checkAnswer: 0,
      },
    }),
    item({
      id: 's7_03', step: 7, strand: 'phonics', skillCode: 'vt_oa_ow', skillName: 'Vowel team oa', targetWord: 'boat', guidedPreview: true,
      prompt: 'Choose the right spelling for a craft that floats on water.', stimulus: 'Craft that floats on water (long /o/ vowel team)',
      choices: ['bot', 'boat', 'boot', 'bat'], answer: 1,
      guidedChoices: ['boat', 'boot'], guidedAnswer: 0,
      visualCue: 'Check the second vowel in the team: oa spells long /o/, while oo spells /oo/.',
      guidedHint: 'oa says long /o/ (like coat and road), while oo says /oo/ (like boot and moon).',
      microLesson: {
        ruleTitle: 'Compare oa (/o/) and oo (/oo/)',
        ruleBody: 'Check the second vowel in the team carefully: oa spells long /o/; oo spells /oo/.',
        workedExamples: [
          { word: 'boat / road', breakdown: '[oa] = long /o/', cue: 'Hear /o/.' },
          { word: 'moon / boot', breakdown: '[oo] = /oo/', cue: 'Hear /oo/.' },
        ],
        checkPrompt: 'Which word names a warm winter jacket?', checkStimulus: 'Warm winter jacket (long /o/ vowel team)',
        checkChoices: ['coat', 'coot'], checkAnswer: 0,
      },
    }),
    item({
      id: 's7_04', step: 7, strand: 'phonics', skillCode: 'r_ctrl_ar', skillName: 'R-controlled ar', targetWord: 'star', guidedPreview: true,
      prompt: 'Which word contains the r-controlled /ar/ chunk (like CAR)?', stimulus: 'Find the word with the /ar/ vowel-r chunk.',
      choices: ['stay', 'star', 'stir', 'store'], answer: 1,
      guidedChoices: ['star', 'stir'], guidedAnswer: 0,
      visualCue: 'Keep a + r glued together as one /ar/ sound unit.',
      guidedHint: 'When r follows a, they team up to make /ar/ as in car, park, and barn.',
      microLesson: {
        ruleTitle: 'R Changes the Vowel Sound',
        ruleBody: 'Keep the vowel and r glued together as one unit: ar (/ar/), or (/or/), er/ir/ur (/er/).',
        workedExamples: [
          { word: 'star', breakdown: 'st · [ar]', cue: 'Same /ar/ as car.' },
          { word: 'park', breakdown: 'p · [ar] · k', cue: 'Same /ar/ as car.' },
        ],
        checkPrompt: 'Which word has the /ar/ sound?', checkStimulus: '/ar/',
        checkChoices: ['barn', 'burn'], checkAnswer: 0,
      },
    }),
    item({
      id: 's7_05', step: 7, strand: 'phonics', skillCode: 'r_ctrl_or', skillName: 'R-controlled or', targetWord: 'horn', guidedPreview: true,
      prompt: 'Which word has the /or/ sound (like FORK)?', stimulus: 'Find the word with the /or/ vowel-r chunk.',
      choices: ['hard', 'horn', 'herd', 'hurt'], answer: 1,
      guidedChoices: ['horn', 'herd'], guidedAnswer: 0,
      visualCue: 'Look for the vowel o paired directly with r for /or/.',
      guidedHint: 'Look for o + r teamed together.',
      microLesson: {
        ruleTitle: 'Spot the -or Team',
        ruleBody: 'The letters o and r work as one sound /or/ in horn, storm, north, and porch.',
        workedExamples: [
          { word: 'storm', breakdown: 'st · [or] · m', cue: 'Hear /or/.' },
          { word: 'north', breakdown: 'n · [or] · th', cue: 'Hear /or/.' },
        ],
        checkPrompt: 'Which word has /or/?', checkStimulus: '/or/',
        checkChoices: ['porch', 'perch'], checkAnswer: 0,
      },
    }),
    item({
      id: 's7_06', step: 7, strand: 'phonics', skillCode: 'r_ctrl_er_ir_ur', skillName: 'er, ir, ur say /er/', targetWord: 'fern',
      prompt: 'Which three vowel-r teams share the SAME /er/ sound?', stimulus: 'fern · bird · turn',
      choices: ['ar, or, er', 'er, ir, ur', 'ai, ea, oa', 'sh, ch, th'], answer: 1,
      guidedChoices: ['er, ir, ur', 'ar, or, er'], guidedAnswer: 0,
      visualCue: 'Look at the vowel + r inside each of the three example words.',
      guidedHint: 'Say fern, bird, and turn aloud — listen to the identical middle sound.',
      microLesson: {
        ruleTitle: 'Three Ways to Spell /er/',
        ruleBody: 'The teams er, ir, and ur all make the same /er/ sound (her, first, nurse). Knowing the set helps you read all three.',
        workedExamples: [
          { word: 'fern / bird / turn', breakdown: '[er], [ir], [ur]', cue: 'All say /er/.' },
        ],
        checkPrompt: 'Which word has the /er/ sound like FERN?', checkStimulus: 'Same middle sound as fern',
        checkChoices: ['turn', 'torn'], checkAnswer: 0,
      },
    }),
    item({
      id: 's7_07', step: 7, strand: 'fluency', skillCode: 'vt_phrasing', skillName: 'Chunked reading', targetWord: 'near the shore',
      prompt: 'Which word completes the sentence with the right vowel team?', stimulus: 'At noon we heard a loud boat ___ near the shore.',
      choices: ['harm', 'horn', 'herd', 'hour'], answer: 1,
      guidedChoices: ['horn', 'harm'], guidedAnswer: 0,
      visualCue: 'Match both the vowel-r sound and the sentence clue ("loud boat ___").',
      guidedHint: 'Check the vowel-r team carefully: ar, or, and er spell different words.',
      microLesson: {
        ruleTitle: 'Underline the Vowel Team in Your Head',
        ruleBody: 'Spotting ar vs or right away keeps reading smooth and accurate.',
        workedExamples: [
          { word: 'horn vs harm', breakdown: '[or] vs [ar]', cue: 'horn fits sound.' },
        ],
        checkPrompt: 'Wait until the ___ clears before we walk.', checkStimulus: 'Wait until the ___ clears',
        checkChoices: ['rain', 'ran'], checkAnswer: 0,
      },
    }),
    item({
      id: 's7_08', step: 7, strand: 'vocabulary', skillCode: 'vt_context', skillName: 'Context vocabulary', targetWord: 'gleam',
      prompt: 'What does GLEAM mean in this sentence?', stimulus: 'After the rain stopped, sunlight made the wet oak leaves gleam.',
      choices: ['Turn brown and dry', 'Shine in the light', 'Shake in the breeze', 'Fall to the ground'], answer: 1,
      guidedChoices: ['Shine in the light', 'Turn brown and dry'], guidedAnswer: 0,
      visualCue: 'Combine the light clue ("sunlight") with the surface clue ("wet leaves").',
      guidedHint: 'Think about what wet leaves do when sunlight hits them.',
      microLesson: {
        ruleTitle: 'Combine Light and Surface Clues',
        ruleBody: 'Sunlight on a wet surface creates a bright shine — that is what gleam means.',
        workedExamples: [
          { word: 'sunlight made leaves gleam', breakdown: 'gl-[ea]-m', cue: 'Shine brightly.' },
        ],
        checkPrompt: 'What does SOAR mean: We watched the hawk soar high over the ridge.', checkStimulus: 'soar high over the ridge',
        checkChoices: ['fly high smoothly', 'dig in the dirt'], checkAnswer: 0,
      },
    }),
    item({
      id: 's7_09', step: 7, strand: 'comprehension', skillCode: 'vt_cause', skillName: 'Cause and effect', targetWord: 'storm',
      prompt: 'Why did the rowers wait under the porch roof?', stimulus: 'Dark storm clouds rolled in from the north. Because rain began to pour, the rowers waited under the porch roof until the sky cleared.',
      choices: ['The storm had passed.', 'Rain began to pour.', 'The boat had a leak.', 'Their oars were lost.'], answer: 1,
      guidedChoices: ['Rain began to pour.', 'The storm had passed.'], guidedAnswer: 0,
      visualCue: 'Find the cause signal word ("Because") in sentence 2 to trace why they stopped.',
      guidedHint: 'Look for the cause right after the word Because.',
      microLesson: {
        ruleTitle: 'Trace Weather Clues to Actions',
        ruleBody: 'Match the problem (pouring rain) to the action (waiting under a roof).',
        workedExamples: [
          { word: 'rain poured -> waited under roof', breakdown: 'cause -> action', cue: 'Direct text evidence.' },
        ],
        checkPrompt: 'When did the rowers plan to leave the porch?', checkStimulus: 'until the sky cleared',
        checkChoices: ['when the sky cleared', 'at midnight'], checkAnswer: 0,
      },
    }),
    item({
      id: 's7_10', step: 7, strand: 'comprehension', skillCode: 'vt_detail', skillName: 'Compare details', targetWord: 'oak',
      prompt: 'What detail tells us the boat is sturdy?', stimulus: 'Grandpa built the boat from thick oak planks and painted a bright green stripe along each side.',
      choices: ['The bright green paint', 'The thick oak planks', 'The stripes on each side', 'The color of the boat'], answer: 1,
      guidedChoices: ['The thick oak planks', 'The bright green paint'], guidedAnswer: 0,
      visualCue: 'Separate details about appearance (paint) from details about building strength.',
      guidedHint: 'Paint color changes how something looks, while sturdy materials make a boat strong.',
      microLesson: {
        ruleTitle: 'Match the Question to the Right Detail',
        ruleBody: 'Check which detail actually answers the question (strength vs appearance).',
        workedExamples: [
          { word: 'thick oak planks', breakdown: 'hard wood = sturdy', cue: 'Answers strength.' },
        ],
        checkPrompt: 'What color stripe did Grandpa paint?', checkStimulus: 'painted a bright green stripe',
        checkChoices: ['green', 'red'], checkAnswer: 0,
      },
    }),

    // ==================== STEP 8: COMPLEX SPELLINGS & SOFT C/G (CAT TIER 6) ====================
    item({
      id: 's8_01', step: 8, strand: 'phonics', skillCode: 'diphthong_ou_ow', skillName: 'Diphthongs ou / ow', targetWord: 'cloud', guidedPreview: true,
      prompt: 'Which word uses OU for the /ow/ sound inside a syllable?', stimulus: 'Find the word using OU inside the syllable for /ow/.',
      choices: ['cold', 'cloud', 'clown', 'clad'], answer: 1,
      guidedChoices: ['cloud', 'cold'], guidedAnswer: 0,
      visualCue: 'Look for the two-letter diphthong ou gliding through /ow/ inside the word.',
      guidedHint: 'ou spells /ow/ inside words like house, shout, and round.',
      microLesson: {
        ruleTitle: 'Diphthongs Glide Between Two Vowel Sounds',
        ruleBody: 'In ou (cloud, loud) and ow (cow, town), your mouth glides smoothly to make /ow/.',
        workedExamples: [
          { word: 'cloud / shout', breakdown: '[ou] inside the syllable', cue: 'Hear /ow/.' },
          { word: 'town / cow', breakdown: '[ow] at end or before n/l', cue: 'Hear /ow/.' },
        ],
        checkPrompt: 'Which word has the /ow/ sound like CLOUD?', checkStimulus: '/ow/',
        checkChoices: ['house', 'horse'], checkAnswer: 0,
      },
    }),
    item({
      id: 's8_02', step: 8, strand: 'phonics', skillCode: 'diphthong_oi_oy', skillName: 'Diphthongs oi / oy', targetWord: 'coin', guidedPreview: true,
      prompt: 'Which word uses OI inside the syllable for /oy/?', stimulus: 'Find the word using OI inside the syllable for /oy/.',
      choices: ['cone', 'coin', 'coyn', 'corn'], answer: 1,
      guidedChoices: ['coin', 'cone'], guidedAnswer: 0,
      visualCue: 'Position rule: oi goes inside a syllable before a consonant; oy goes at the end.',
      guidedHint: 'Use oi in the middle (like soil and boil) and oy at the end (like joy, boy, toy).',
      microLesson: {
        ruleTitle: 'Position Guides oi vs oy',
        ruleBody: 'Just like ai/ay, oi goes inside a syllable (coin, point) and oy goes at the end (joy, enjoy).',
        workedExamples: [
          { word: 'coin / soil', breakdown: '[oi] before a consonant', cue: 'Middle of syllable.' },
          { word: 'joy / toy', breakdown: '[oy] at the end', cue: 'End of syllable.' },
        ],
        checkPrompt: 'Spell the dirt where plants grow: /s/ /oy/ /l/.', checkStimulus: 'Dirt where plants grow (/oy/ inside the syllable)',
        checkChoices: ['soil', 'soyl'], checkAnswer: 0,
      },
    }),
    item({
      id: 's8_03', step: 8, strand: 'phonics', skillCode: 'pattern_igh', skillName: 'Three-letter igh', targetWord: 'light',
      prompt: 'Which three-letter team spells long /i/ in LIGHT?', stimulus: 'light',
      choices: ['ig', 'igh', 'ght', 'ie'], answer: 1,
      guidedChoices: ['igh', 'ght'], guidedAnswer: 0,
      visualCue: 'Find the three-letter team in the middle where two letters stay silent for long /i/.',
      guidedHint: 'Three letters work together as one single unit for long /i/ in words like night, high, and bright.',
      microLesson: {
        ruleTitle: 'Box igh as One Sound',
        ruleBody: 'The letters g and h stay silent inside igh, so l-igh-t has only 3 sounds: /l/-/igh/-/t/.',
        workedExamples: [
          { word: 'light', breakdown: '[l] [igh] [t]', cue: '3 sounds.' },
          { word: 'bright', breakdown: '[b][r] [igh] [t]', cue: '4 sounds.' },
        ],
        checkPrompt: 'Which word has the igh long /i/ team?', checkStimulus: 'long /i/',
        checkChoices: ['night', 'neat'], checkAnswer: 0,
      },
    }),
    item({
      id: 's8_04', step: 8, strand: 'phonics', skillCode: 'dge_tch', skillName: '-dge and -tch after short vowels', targetWord: 'bridge',
      prompt: 'Spell the word for a structure that carries a road over a river. Which ending spells /j/?', stimulus: 'Structure carrying a road over a river (short vowel + /j/ ending)',
      choices: ['brige', 'bridge', 'brij', 'bridg'], answer: 1,
      guidedChoices: ['bridge', 'brige'], guidedAnswer: 0,
      visualCue: 'Right after one short vowel, a protector letter keeps the vowel short before /j/.',
      guidedHint: 'Right after one short vowel, use -dge (as in badge and edge) to spell /j/.',
      microLesson: {
        ruleTitle: 'The Protector Letter in -dge and -tch',
        ruleBody: 'After one short vowel, d in -dge and t in -tch protect the short vowel from silent e.',
        workedExamples: [
          { word: 'bridge / ledge', breakdown: 'short vowel + [dge]', cue: 'Says /j/.' },
          { word: 'catch / sketch', breakdown: 'short vowel + [tch]', cue: 'Says /ch/.' },
        ],
        checkPrompt: 'Spell /m/ · /a/ · /ch/ (a pair that goes together).', checkStimulus: 'A pair that goes together (short vowel + /ch/)',
        checkChoices: ['match', 'mach'], checkAnswer: 0,
      },
    }),
    item({
      id: 's8_05', step: 8, strand: 'phonics', skillCode: 'silent_kn_wr', skillName: 'Silent kn- and wr-', targetWord: 'knot', guidedPreview: true,
      prompt: 'Which word has a silent first letter before /n/?', stimulus: 'Find the word with a silent consonant before /n/.',
      choices: ['not', 'knot', 'note', 'nail'], answer: 1,
      guidedChoices: ['knot', 'not'], guidedAnswer: 0,
      visualCue: 'Check the beginning for a silent consonant paired right before n.',
      guidedHint: 'In words like knee and know, the opening k stays silent while n makes /n/.',
      microLesson: {
        ruleTitle: 'Silent Starters: kn- and wr-',
        ruleBody: 'When k comes before n at the start of a word, say only /n/. When w comes before r, say only /r/.',
        workedExamples: [
          { word: 'knot / knee', breakdown: '[kn] = /n/', cue: 'Silent k.' },
          { word: 'write / wrist', breakdown: '[wr] = /r/', cue: 'Silent w.' },
        ],
        checkPrompt: 'Which word starts with a silent w?', checkStimulus: 'Silent consonant before /r/',
        checkChoices: ['write', 'white'], checkAnswer: 0,
      },
    }),
    item({
      id: 's8_06', step: 8, strand: 'phonics', skillCode: 'soft_c_g', skillName: 'Soft c and soft g', targetWord: 'city',
      prompt: 'Why does the C in CITY say /s/ instead of /k/?', stimulus: 'city',
      choices: ['Because c is followed by i', 'Because it ends in t', 'Because it has two syllables', 'Because c always says /s/'], answer: 0,
      guidedChoices: ['Because c is followed by i', 'Because c always says /s/'], guidedAnswer: 0,
      visualCue: 'Look directly at the single vowel sitting right after c or g.',
      guidedHint: 'Check the letter right after c or g: e, i, or y triggers the soft sound (as in cent, gem, giant).',
      microLesson: {
        ruleTitle: 'Look Right After c and g',
        ruleBody: 'When e, i, or y comes right after c, it says /s/ (cent, city, cycle). When e, i, or y follows g, it often says /j/ (gem, giant, gym).',
        workedExamples: [
          { word: 'city / cent', breakdown: 'c + [i/e] -> /s/', cue: 'Soft c.' },
          { word: 'gem / gentle', breakdown: 'g + [e] -> /j/', cue: 'Soft g.' },
        ],
        checkPrompt: 'In which word does g make the soft /j/ sound?', checkStimulus: 'Check the vowel right after g',
        checkChoices: ['gentle', 'garden'], checkAnswer: 0,
      },
    }),
    item({
      id: 's8_07', step: 8, strand: 'phonics', skillCode: 'diphthong_aw_au', skillName: 'Vowel team aw / au', targetWord: 'hawk', guidedPreview: true,
      prompt: 'Which word uses AW to spell the /aw/ sound?', stimulus: 'Find the word using the AW vowel team for /aw/.',
      choices: ['hack', 'hawk', 'hook', 'hike'], answer: 1,
      guidedChoices: ['hawk', 'hook'], guidedAnswer: 0,
      visualCue: 'Spot the two-letter vowel team aw spelling the /aw/ sound.',
      guidedHint: 'aw (as in draw and lawn) and au (as in launch and pause) both spell the /aw/ sound.',
      microLesson: {
        ruleTitle: 'The /aw/ Pair: aw and au',
        ruleBody: 'Use au inside a word (launch, cause) and aw at the end or before n/l/k (draw, lawn, hawk).',
        workedExamples: [
          { word: 'hawk / dawn', breakdown: '[aw] = /aw/', cue: 'Before k or n.' },
          { word: 'launch / pause', breakdown: '[au] = /aw/', cue: 'Inside syllable.' },
        ],
        checkPrompt: 'Which word has the /aw/ sound like HAWK?', checkStimulus: '/aw/',
        checkChoices: ['draw', 'drip'], checkAnswer: 0,
      },
    }),
    item({
      id: 's8_08', step: 8, strand: 'vocabulary', skillCode: 'complex_vocab', skillName: 'Word meaning in context', targetWord: 'cautious',
      prompt: 'What does CAUTIOUS mean in this sentence?', stimulus: 'Because the stone ledge was icy, the hikers took cautious, slow steps.',
      choices: ['Careless and rushed', 'Alert to danger', 'Tired from running', 'Sure of the path'], answer: 1,
      guidedChoices: ['Alert to danger', 'Careless and rushed'], guidedAnswer: 0,
      visualCue: 'Combine the hazard clue ("icy ledge") with the movement clue ("slow steps").',
      guidedHint: 'How do people walk when a rock ledge is covered in ice?',
      microLesson: {
        ruleTitle: 'Link Situation + Action Clues',
        ruleBody: 'An icy ledge calls for careful movement, so cautious means careful.',
        workedExamples: [
          { word: 'icy ledge -> cautious steps', breakdown: 'c-[au]-tious', cue: 'Careful.' },
        ],
        checkPrompt: 'What does FRAGILE mean: Pack the fragile glass bowl in soft paper.', checkStimulus: 'fragile glass bowl',
        checkChoices: ['easily broken', 'very heavy'], checkAnswer: 0,
      },
    }),
    item({
      id: 's8_09', step: 8, strand: 'comprehension', skillCode: 'complex_evidence', skillName: 'Text evidence', targetWord: 'bridge',
      prompt: 'Which detail explains why the city turned on the bridge lights early?', stimulus: 'A thick gray cloud bank drifted over the harbor at four o\'clock. Since fog hid the water below, workers switched on the bright bridge lights an hour early.',
      choices: ['The clouds drifted away.', 'Fog hid the water.', 'Traffic had stopped.', 'The water level rose.'], answer: 1,
      guidedChoices: ['Fog hid the water.', 'The clouds drifted away.'], guidedAnswer: 0,
      visualCue: 'Find the cause signal word ("Since") in sentence 2 to locate the reason.',
      guidedHint: 'Look at the clause starting with "Since".',
      microLesson: {
        ruleTitle: 'Notice Cause Words Beyond Because',
        ruleBody: 'Words like "since" and "as a result" also signal cause and effect in informational text.',
        workedExamples: [
          { word: 'Since fog hid water -> turned on lights', breakdown: 'cause -> effect', cue: 'Direct evidence.' },
        ],
        checkPrompt: 'Why did the club meet in the gym?', checkStimulus: 'Since rain had soaked the field, the club met in the gym.',
        checkChoices: ['The field was wet.', 'A game had started.'], checkAnswer: 0,
      },
    }),
    item({
      id: 's8_10', step: 8, strand: 'comprehension', skillCode: 'complex_summary', skillName: 'Best summary', targetWord: 'knot',
      prompt: 'Which sentence best sums up this paragraph?', stimulus: 'Sailors tie different knots for different jobs. A square knot joins two ropes of the same width, while a bowline makes a sturdy loop that will not slip under weight.',
      choices: ['One kind of knot works for every job.', 'Different jobs need different knots.', 'The safest knots always slip.', 'Bowlines join ropes of equal width.'], answer: 1,
      guidedChoices: ['Different jobs need different knots.', 'One kind of knot works for every job.'], guidedAnswer: 0,
      visualCue: 'Combine the opening topic sentence with BOTH examples (square knot and bowline).',
      guidedHint: 'Look for the sentence that covers BOTH examples, not just one detail.',
      microLesson: {
        ruleTitle: 'A Good Summary Covers All Examples',
        ruleBody: 'Check if your choice fits the whole paragraph rather than just one small detail.',
        workedExamples: [
          { word: 'square knot + bowline', breakdown: 'both are examples of matching knot to job', cue: 'Big idea = specific knots for specific jobs.' },
        ],
        checkPrompt: 'What does a bowline knot create?', checkStimulus: 'a sturdy loop that will not slip',
        checkChoices: ['a sturdy loop', 'a flat mat'], checkAnswer: 0,
      },
    }),

    // ==================== STEP 9: TWO-SYLLABLE WORDS (CAT TIER 7) ====================
    item({
      id: 's9_01', step: 9, strand: 'structural', skillCode: 'syllable_vccv', skillName: 'VCCV syllable split', targetWord: 'rabbit',
      prompt: 'Where should we split RABBIT into two closed syllables?', stimulus: 'rabbit',
      choices: ['ra · bbit', 'rab · bit', 'rabb · it', 'r · abbit'], answer: 1,
      guidedChoices: ['rab · bit', 'ra · bbit'], guidedAnswer: 0,
      visualCue: 'Find the two vowels, then divide right between the twin middle consonants (VC | CV).',
      guidedHint: 'When two consonants sit between two vowels, split right between the consonants.',
      microLesson: {
        ruleTitle: 'Split Between Twin or Paired Consonants (VC|CV)',
        ruleBody: 'Find the two vowels, notice the two consonants between them, and split right down the middle: rab|bit, bas|ket, sun|set.',
        workedExamples: [
          { word: 'rabbit', breakdown: '[rab] | [bit]', cue: 'Both syllables are closed (short vowels).' },
          { word: 'basket', breakdown: '[bas] | [ket]', cue: 'Split between s and k.' },
        ],
        checkPrompt: 'How do we split MAGNET?', checkStimulus: 'magnet',
        checkChoices: ['mag · net', 'ma · gnet'], checkAnswer: 0,
      },
    }),
    item({
      id: 's9_02', step: 9, strand: 'structural', skillCode: 'syllable_open', skillName: 'Open first syllable (V|CV)', targetWord: 'tiger',
      prompt: 'How does the first syllable in TIGER sound?', stimulus: 'tiger',
      choices: ['Short /i/ (tig-er)', 'Long /i/ (ti-ger)', 'Short /e/ (teg-er)', 'R-controlled (tar-ger)'], answer: 1,
      guidedChoices: ['Long /i/ (ti-ger)', 'Short /i/ (tig-er)'], guidedAnswer: 0,
      visualCue: 'When one consonant sits between two vowels, try an open first syllable (V | CV) first.',
      guidedHint: 'Split BEFORE the single middle consonant first: an open syllable ends in a vowel and says its name.',
      microLesson: {
        ruleTitle: 'Open Syllables End with a Long Vowel',
        ruleBody: 'Try V|CV first: ti|ger, ro|bot, mu|sic. The first syllable ends in a vowel, so it stays open and long!',
        workedExamples: [
          { word: 'tiger', breakdown: '[ti] | [ger]', cue: 'Open ti -> long /i/.' },
          { word: 'robot', breakdown: '[ro] | [bot]', cue: 'Open ro -> long /o/.' },
        ],
        checkPrompt: 'Where do we split ROBOT?', checkStimulus: 'robot',
        checkChoices: ['ro · bot', 'rob · ot'], checkAnswer: 0,
      },
    }),
    item({
      id: 's9_03', step: 9, strand: 'structural', skillCode: 'syllable_cle', skillName: 'Consonant-le endings', targetWord: 'candle',
      prompt: 'How do we split CANDLE using the consonant-le rule?', stimulus: 'candle',
      choices: ['cand · le', 'can · dle', 'ca · ndle', 'c · andle'], answer: 1,
      guidedChoices: ['can · dle', 'cand · le'], guidedAnswer: 0,
      visualCue: 'Count back three letters from the end so the final consonant stays glued to -le.',
      guidedHint: 'When a word ends in consonant + le, count back three letters from the end and split there.',
      microLesson: {
        ruleTitle: 'Count Back Three for Consonant-le',
        ruleBody: 'Keep the consonant glued to -le as the final syllable: can|dle, tur|tle, ma|ple, ap|ple.',
        workedExamples: [
          { word: 'candle', breakdown: '[can] | [dle]', cue: 'Closed can + dle.' },
          { word: 'maple', breakdown: '[ma] | [ple]', cue: 'Open ma (long a) + ple.' },
        ],
        checkPrompt: 'How do we split TURTLE?', checkStimulus: 'turtle',
        checkChoices: ['tur · tle', 'turt · le'], checkAnswer: 0,
      },
    }),
    item({
      id: 's9_04', step: 9, strand: 'structural', skillCode: 'syllable_flex', skillName: 'Flex V|CV to VC|V', targetWord: 'cabin',
      prompt: 'If CA-BIN (long a) does not sound like a real word, how should we flex it?', stimulus: 'cabin',
      choices: ['cab · in (short a)', 'ca · bin (long a)', 'cab · in (long a)', 'ca · bin (long i)'], answer: 0,
      guidedChoices: ['cab · in (short a)', 'ca · bin (long a)'], guidedAnswer: 0,
      visualCue: 'If an open first syllable (V | CV) does not sound right, close it after the consonant (VC | V).',
      guidedHint: 'If the long vowel does not make a real word you recognize, close the first syllable and test the short vowel.',
      microLesson: {
        ruleTitle: 'Flex Between Open and Closed',
        ruleBody: 'When one consonant sits in the middle, try open (V|CV) first. If that is not a real word, flex to closed (VC|V): cab|in, rob|in, lem|on.',
        workedExamples: [
          { word: 'cabin', breakdown: '[cab] | [in]', cue: 'Closed first syllable -> short a.' },
          { word: 'lemon', breakdown: '[lem] | [on]', cue: 'Closed first syllable -> short e.' },
        ],
        checkPrompt: 'Which split matches the real word ROBIN?', checkStimulus: 'robin',
        checkChoices: ['rob · in', 'ro · bin'], checkAnswer: 0,
      },
    }),
    item({
      id: 's9_05', step: 9, strand: 'structural', skillCode: 'syllable_vce_compound', skillName: 'Two-syllable VCe', targetWord: 'sunrise',
      prompt: 'What are the two syllables in SUNRISE?', stimulus: 'sunrise',
      choices: ['su · nrise', 'sun · rise', 'sunr · ise', 'sun · ris · e'], answer: 1,
      guidedChoices: ['sun · rise', 'su · nrise'], guidedAnswer: 0,
      visualCue: 'Spot the two smaller base words sitting side by side (closed syllable + silent-e syllable).',
      guidedHint: 'Divide cleanly between the two smaller base words that form the compound word.',
      microLesson: {
        ruleTitle: 'Spot Closed + Silent-e Pairs',
        ruleBody: 'Many two-syllable words pair a closed syllable with a silent-e syllable: sun|rise, rep|tile, mis|take.',
        workedExamples: [
          { word: 'reptile', breakdown: '[rep] | [tile]', cue: 'Short e + long i.' },
          { word: 'mistake', breakdown: '[mis] | [take]', cue: 'Short i + long a.' },
        ],
        checkPrompt: 'Split REPTILE into two syllables.', checkStimulus: 'reptile',
        checkChoices: ['rep · tile', 're · ptile'], checkAnswer: 0,
      },
    }),
    item({
      id: 's9_06', step: 9, strand: 'structural', skillCode: 'syllable_r_controlled', skillName: 'R-controlled syllables', targetWord: 'garden',
      prompt: 'Which word has an r-controlled first syllable?', stimulus: 'Check the first syllable of each choice for a vowel + r team.',
      choices: ['magnet', 'garden', 'candle', 'robot'], answer: 1,
      guidedChoices: ['garden', 'magnet'], guidedAnswer: 0,
      visualCue: 'Look for a vowel + r team (ar, or, er, ir, ur) kept intact in the first syllable.',
      guidedHint: 'Keep ar, or, er, ir, or ur together inside one syllable.',
      microLesson: {
        ruleTitle: 'Never Split a Vowel from Its Bossy r',
        ruleBody: 'Keep the vowel-r pair together: gar|den, mar|ket, tur|tle, har|bor.',
        workedExamples: [
          { word: 'garden', breakdown: '[gar] | [den]', cue: 'ar stays intact.' },
          { word: 'harbor', breakdown: '[har] | [bor]', cue: 'Two r-controlled syllables.' },
        ],
        checkPrompt: 'Split MARKET cleanly.', checkStimulus: 'market',
        checkChoices: ['mar · ket', 'ma · rket'], checkAnswer: 0,
      },
    }),
    item({
      id: 's9_07', step: 9, strand: 'fluency', skillCode: 'two_syl_phrasing', skillName: 'Read multisyllabic phrases', targetWord: 'magnet',
      prompt: 'Choose the word that completes this science note accurately.', stimulus: 'The iron paper clips clung to the bar ___.',
      choices: ['maple', 'magnet', 'muffin', 'market'], answer: 1,
      guidedChoices: ['magnet', 'market'], guidedAnswer: 0,
      visualCue: 'Use the science clue ("iron paper clips clung") and check both closed syllables.',
      guidedHint: 'Read both syllables cleanly and pick the object that pulls iron.',
      microLesson: {
        ruleTitle: 'Scoop Syllables into Smooth Words',
        ruleBody: 'Break a longer word into syllables once, then blend both beats smoothly inside the sentence.',
        workedExamples: [
          { word: 'mag · net -> magnet', breakdown: '2 clean beats', cue: 'Pulls iron metal.' },
        ],
        checkPrompt: 'A snapping ___ rested on the warm log.', checkStimulus: 'rested on the warm log',
        checkChoices: ['turtle', 'tumble'], checkAnswer: 0,
      },
    }),
    item({
      id: 's9_08', step: 9, strand: 'vocabulary', skillCode: 'two_syl_vocab', skillName: 'Context vocabulary', targetWord: 'shelter',
      prompt: 'What does SHELTER mean in this sentence?', stimulus: 'During the sudden hailstorm, hikers found shelter inside a dry wooden cabin.',
      choices: ['A path up the mountain', 'Protection from the storm', 'A warning about the weather', 'Equipment to carry supplies'], answer: 1,
      guidedChoices: ['Protection from the storm', 'A path up the mountain'], guidedAnswer: 0,
      visualCue: 'Use the weather clue ("hailstorm") and example clue ("dry wooden cabin").',
      guidedHint: 'Think about what a dry cabin gives hikers during a hailstorm.',
      microLesson: {
        ruleTitle: 'Use Example Clues Inside the Sentence',
        ruleBody: 'The cabin is an example of shelter — a protected place out of the storm.',
        workedExamples: [
          { word: 'shel · ter -> dry cabin', breakdown: 'protected place', cue: 'Context gives an example.' },
        ],
        checkPrompt: 'What does HARBOR mean: Fishing boats moored in the calm harbor away from ocean waves.', checkStimulus: 'boats in the calm harbor',
        checkChoices: ['a sheltered body of water for boats', 'a tall mountain peak'], checkAnswer: 0,
      },
    }),
    item({
      id: 's9_09', step: 9, strand: 'comprehension', skillCode: 'two_syl_compare', skillName: 'Compare and contrast', targetWord: 'maple',
      prompt: 'How are maple trees and pine trees DIFFERENT in this passage?', stimulus: 'Both maple trees and pine trees grow tall in Maine forests. However, maple trees drop their wide leaves each autumn, while pine trees keep their green needles all winter.',
      choices: ['Maples grow tall. Pines stay short.', 'Maples shed leaves. Pines keep needles.', 'Maples grow in Maine. Pines grow elsewhere.', 'Maples keep leaves. Pines shed needles.'], answer: 1,
      guidedChoices: ['Maples shed leaves. Pines keep needles.', 'Maples grow tall. Pines stay short.'], guidedAnswer: 0,
      visualCue: 'Spot the contrast words ("However" and "while") in sentence 2.',
      guidedHint: 'Look at the sentence starting with "However" to spot the difference.',
      microLesson: {
        ruleTitle: 'Contrast Signal Words',
        ruleBody: 'Words like "both" show similarities; words like "however" and "while" introduce differences.',
        workedExamples: [
          { word: 'However / while', breakdown: 'drops leaves vs keeps needles', cue: 'Exact contrast.' },
        ],
        checkPrompt: 'What do maple and pine trees have in COMMON here?', checkStimulus: 'Both maple trees and pine trees grow tall in Maine forests.',
        checkChoices: ['Both grow tall in Maine forests.', 'Both drop their leaves in autumn.'], checkAnswer: 0,
      },
    }),
    item({
      id: 's9_10', step: 9, strand: 'comprehension', skillCode: 'two_syl_main_idea', skillName: 'Main idea', targetWord: 'magnet',
      prompt: 'What is the main point of this lab note?', stimulus: 'Maya tested six classroom items with a bar magnet. The magnet pulled steel paper clips and iron nails, but it did not pull plastic rulers, wooden pencils, or brass keys.',
      choices: ['Only some metals were attracted.', 'All six objects moved toward the magnet.', 'Large objects were harder to pull.', 'Only the plastic and wooden objects moved.'], answer: 0,
      guidedChoices: ['Only some metals were attracted.', 'All six objects moved toward the magnet.'], guidedAnswer: 0,
      visualCue: 'Compare the materials that stuck against the ones (including brass) that did not.',
      guidedHint: 'Notice which materials stuck and which ones (including brass!) did not.',
      microLesson: {
        ruleTitle: 'Synthesize Both Halves of an Experiment',
        ruleBody: 'Read what worked AND what did not work to state the takeaway accurately.',
        workedExamples: [
          { word: 'pulled iron/steel, not brass/wood/plastic', breakdown: 'selective pull', cue: 'Only certain metals stick.' },
        ],
        checkPrompt: 'Did the brass keys stick to Maya\'s magnet?', checkStimulus: 'did not pull ... brass keys',
        checkChoices: ['No', 'Yes'], checkAnswer: 0,
      },
    }),

    // ==================== STEP 10: MULTISYLLABIC & AFFIXES (CAT TIER 8 -> SECONDARY BRIDGE) ====================
    item({
      id: 's10_01', step: 10, strand: 'structural', skillCode: 'prefix_un_re', skillName: 'Prefixes re- and un-', targetWord: 'replay',
      prompt: 'What does the prefix RE- add to the base word in REPLAY?', stimulus: 'replay',
      choices: ['Not', 'Again', 'Before', 'Without'], answer: 1,
      guidedChoices: ['Again', 'Before'], guidedAnswer: 0,
      visualCue: 'Peel the front prefix off the base word and compare it with reread and rewrite.',
      guidedHint: 'Think about re-read, re-write, and re-play: you do the action one more time.',
      microLesson: {
        ruleTitle: 'Peel Prefixes Off the Front',
        ruleBody: 'Prefixes attach to the front of a base word and shift its meaning reliably: re- (again), un- (not), pre- (before), dis- (not/opposite).',
        workedExamples: [
          { word: 'replay', breakdown: '[re] (again) + play', cue: 'Play again.' },
          { word: 'unfair', breakdown: '[un] (not) + fair', cue: 'Not fair.' },
        ],
        checkPrompt: 'What does PREVIEW mean?', checkStimulus: 'preview',
        checkChoices: ['look at before', 'look at never'], checkAnswer: 0,
      },
    }),
    item({
      id: 's10_02', step: 10, strand: 'structural', skillCode: 'prefix_dis_pre', skillName: 'Prefix dis-', targetWord: 'disagree',
      prompt: 'Peel the prefix off DISAGREE. What does the whole word mean?', stimulus: 'disagree',
      choices: ['Agree again', 'Not agree', 'Agree in advance', 'Agree quickly'], answer: 1,
      guidedChoices: ['Not agree', 'Agree again'], guidedAnswer: 0,
      visualCue: 'Peel the opening prefix off the base word and notice how it flips the meaning.',
      guidedHint: 'dis- reverses the base word, just like disconnect and disappear.',
      microLesson: {
        ruleTitle: 'dis- Signals Opposite or Not',
        ruleBody: 'Peel dis- off the front to see the base word clearly: dis|agree, dis|cover, dis|connect.',
        workedExamples: [
          { word: 'disconnect', breakdown: '[dis] + connect', cue: 'Undo a connection.' },
          { word: 'disagree', breakdown: '[dis] + agree', cue: 'Do not agree.' },
        ],
        checkPrompt: 'What does DISAPPEAR mean?', checkStimulus: 'disappear',
        checkChoices: ['go out of sight', 'show up early'], checkAnswer: 0,
      },
    }),
    item({
      id: 's10_03', step: 10, strand: 'structural', skillCode: 'suffix_ful_less', skillName: 'Suffixes -ful and -less', targetWord: 'careless',
      prompt: 'How does changing -FUL to -LESS change CAREFUL -> CARELESS?', stimulus: 'careful  vs  careless',
      choices: ['From having care to lacking it', 'From one instance of care to many', 'From caring now to caring later', 'From giving care to getting it'], answer: 0,
      guidedChoices: ['From having care to lacking it', 'From one instance of care to many'], guidedAnswer: 0,
      visualCue: 'Compare the two opposite endings on the same base word (like helpful vs helpless).',
      guidedHint: 'Think of helpful vs helpless: the two endings show opposite amounts of the base word.',
      microLesson: {
        ruleTitle: 'Opposite Suffix Pairs: -ful and -less',
        ruleBody: 'Spot the ending right away: -ful adds "full of," while -less adds "without."',
        workedExamples: [
          { word: 'helpful / helpless', breakdown: 'full of help / without help', cue: 'Opposite endings.' },
          { word: 'careful / careless', breakdown: 'full of care / without care', cue: 'Opposite endings.' },
        ],
        checkPrompt: 'Which word means "without fear"?', checkStimulus: 'fear + ___',
        checkChoices: ['fearless', 'fearful'], checkAnswer: 0,
      },
    }),
    item({
      id: 's10_04', step: 10, strand: 'structural', skillCode: 'suffix_tion_ment', skillName: 'Noun endings -tion and -ment', targetWord: 'invention',
      prompt: 'What is the base verb inside the word INVENTION?', stimulus: 'invention',
      choices: ['vent', 'invent', 'inven', 'mention'], answer: 1,
      guidedChoices: ['invent', 'vent'], guidedAnswer: 0,
      visualCue: 'Peel off the noun-making suffix at the end to reveal the base action word.',
      guidedHint: 'Peel off the -ion / -tion ending to uncover the action word.',
      microLesson: {
        ruleTitle: '-tion and -ment Turn Actions into Things',
        ruleBody: 'When you peel -tion or -ment off a long word, you find a familiar verb underneath: invent -> invention, move -> movement.',
        workedExamples: [
          { word: 'invention', breakdown: '[invent] + ion', cue: 'Thing invented.' },
          { word: 'movement', breakdown: '[move] + ment', cue: 'Act of moving.' },
        ],
        checkPrompt: 'What is the base word inside ENJOYMENT?', checkStimulus: 'enjoyment',
        checkChoices: ['enjoy', 'joyment'], checkAnswer: 0,
      },
    }),
    item({
      id: 's10_05', step: 10, strand: 'structural', skillCode: 'peel_three_parts', skillName: 'Peel prefix + base + suffix', targetWord: 'unhelpful',
      prompt: 'Break UNHELPFUL into its three meaningful parts.', stimulus: 'unhelpful',
      choices: ['un · help · ful', 'unh · elp · ful', 'un · hel · pful', 'unhelp · f · ul'], answer: 0,
      guidedChoices: ['un · help · ful', 'un · hel · pful'], guidedAnswer: 0,
      visualCue: 'Peel the prefix off the front and the suffix off the back so the base word stays whole.',
      guidedHint: 'Spot a 2-letter front prefix and a 3-letter ending suffix surrounding the middle base word.',
      microLesson: {
        ruleTitle: 'Peel Front, Peel Back, Read the Middle',
        ruleBody: 'Even a 9-letter word becomes easy when you peel the prefix and suffix off the base word.',
        workedExamples: [
          { word: 'unhelpful', breakdown: '[un] + [help] + [ful]', cue: 'Not full of help.' },
          { word: 'reusable', breakdown: '[re] + [use] + [able]', cue: 'Able to use again.' },
        ],
        checkPrompt: 'Peel REUSABLE into parts.', checkStimulus: 'reusable',
        checkChoices: ['re · us(e) · able', 'reu · sa · ble'], checkAnswer: 0,
      },
    }),
    item({
      id: 's10_06', step: 10, strand: 'structural', skillCode: 'three_syllable_decode', skillName: '3-syllable division', targetWord: 'important',
      prompt: 'How many syllables are in IMPORTANT?', stimulus: 'important',
      choices: ['2 syllables', '3 syllables', '4 syllables', '5 syllables'], answer: 1,
      guidedChoices: ['3 syllables', '4 syllables'], guidedAnswer: 0,
      visualCue: 'Hold a hand under your chin and count each separate vowel beat.',
      guidedHint: 'Say the word slowly and count each distinct vowel beat from start to finish.',
      microLesson: {
        ruleTitle: 'Find Each Vowel Chunk in 3+ Syllable Words',
        ruleBody: 'Every syllable centers on one vowel sound. Scoop im | por | tant and blend smoothly.',
        workedExamples: [
          { word: 'important', breakdown: '[im] | [por] | [tant]', cue: '3 syllables.' },
          { word: 'adventure', breakdown: '[ad] | [ven] | [ture]', cue: '3 syllables.' },
        ],
        checkPrompt: 'How many syllables are in ADVENTURE?', checkStimulus: 'adventure',
        checkChoices: ['3 syllables', '2 syllables'], checkAnswer: 0,
      },
    }),
    item({
      id: 's10_07', step: 10, strand: 'vocabulary', skillCode: 'root_port_spect', skillName: 'Latin root clues', targetWord: 'transport',
      prompt: 'The root PORT means "carry." What does TRANSPORT mean?', stimulus: 'transport',
      choices: ['Carry back to the starting point', 'Carry from place to place', 'Carry in a circle', 'Carry into a building'], answer: 1,
      guidedChoices: ['Carry from place to place', 'Carry back to the starting point'], guidedAnswer: 0,
      visualCue: 'Combine the front prefix (trans- = across) with the root meaning given in the question.',
      guidedHint: 'Think about what trucks and ferries do when they move goods across a distance.',
      microLesson: {
        ruleTitle: 'Word Roots Unlock Whole Word Families',
        ruleBody: 'Learning one root unlocks dozens of academic words: port (carry) appears in transport, portable, export, and import.',
        workedExamples: [
          { word: 'portable', breakdown: '[port] (carry) + able', cue: 'Able to be carried.' },
          { word: 'transport', breakdown: 'trans (across) + [port]', cue: 'Carry across.' },
        ],
        checkPrompt: 'What does PORTABLE mean?', checkStimulus: 'portable',
        checkChoices: ['easy to carry', 'too big to move'], checkAnswer: 0,
      },
    }),
    item({
      id: 's10_08', step: 10, strand: 'vocabulary', skillCode: 'context_academic', skillName: 'Academic vocabulary', targetWord: 'conserve',
      prompt: 'What does CONSERVE mean in this sentence?', stimulus: 'During the dry summer, towns asked families to conserve water by taking shorter showers.',
      choices: ['Avoid wasting it', 'Store it for later', 'Use it more quickly', 'Find another source'], answer: 0,
      guidedChoices: ['Avoid wasting it', 'Store it for later'], guidedAnswer: 0,
      visualCue: 'Pair the shortage clue ("dry summer") with the action clue ("shorter showers").',
      guidedHint: 'Shorter showers during a dry summer help save water.',
      microLesson: {
        ruleTitle: 'Pair Problem + Action to Unlock Academic Verbs',
        ruleBody: 'Dry summer (shortage) + shorter showers (saving action) proves conserve means save/protect.',
        workedExamples: [
          { word: 'conserve water', breakdown: 'save during drought', cue: 'Use without wasting.' },
        ],
        checkPrompt: 'What does PREDICTABLE mean: Because the tide follows the moon, high tide is predictable.', checkStimulus: 'pre + dict + able',
        checkChoices: ['able to be told ahead of time', 'impossible to measure'], checkAnswer: 0,
      },
    }),
    item({
      id: 's10_09', step: 10, strand: 'comprehension', skillCode: 'multi_evidence', skillName: 'Evidence-based claim', targetWord: 'reusable',
      prompt: 'Which detail from the passage best supports the claim that reusable solar lanterns help rural clinics?', stimulus: 'Solar lanterns store daytime sunlight in small batteries. Clinics without steady power lines use them for evening care without buying kerosene fuel each week.',
      choices: ['The lanterns keep sunlight in batteries for later use.', 'Clinics can give care after dark without buying fuel.', 'Some rural clinics lack a steady supply of power.', 'Clinics once had to buy kerosene every week.'], answer: 1,
      guidedChoices: ['Clinics can give care after dark without buying fuel.', 'The lanterns keep sunlight in batteries for later use.'], guidedAnswer: 0,
      visualCue: 'Find the exact sentence showing HOW clinics benefit directly.',
      guidedHint: 'Pick the sentence that directly shows HOW clinics benefit.',
      microLesson: {
        ruleTitle: 'Match Claim to Specific Evidence',
        ruleBody: 'Strong evidence quotes an actual fact from the text that proves the claim, not an unrelated detail.',
        workedExamples: [
          { word: 'claim: helps clinics', breakdown: 'evidence: evening light without fuel cost', cue: 'Directly proves help.' },
        ],
        checkPrompt: 'Where do solar lanterns store daytime energy?', checkStimulus: 'store daytime sunlight in small batteries',
        checkChoices: ['in small batteries', 'in kerosene tanks'], checkAnswer: 0,
      },
    }),
    item({
      id: 's10_10', step: 10, strand: 'comprehension', skillCode: 'multi_structure', skillName: 'Problem and solution', targetWord: 'sidewalks',
      prompt: 'How is this short passage organized?', stimulus: 'City sidewalks heat up rapidly in July because dark pavement absorbs sunlight. Planting shade trees along busy blocks lowers street temperatures and cools waiting riders.',
      choices: ['Problem and solution', 'Step-by-step recipe', 'Chronological biography', 'Poem with rhyme'], answer: 0,
      guidedChoices: ['Problem and solution', 'Step-by-step recipe'], guidedAnswer: 0,
      visualCue: 'Check the job of each sentence: Sentence 1 names an issue; Sentence 2 presents a fix.',
      guidedHint: 'Notice how Sentence 1 names an issue and Sentence 2 explains a fix.',
      microLesson: {
        ruleTitle: 'Spot Problem -> Solution Text Structure',
        ruleBody: 'Authors often introduce a difficulty first, then present an action that reduces or solves it.',
        workedExamples: [
          { word: 'hot pavement -> plant shade trees', breakdown: 'problem -> solution', cue: 'Clear fix.' },
        ],
        checkPrompt: 'According to the passage, why do sidewalks heat up in July?', checkStimulus: 'dark pavement absorbs sunlight',
        checkChoices: ['Dark pavement absorbs sunlight.', 'Shade trees block the wind.'], checkAnswer: 0,
      },
    }),
  ];

  // Quick Adaptive Placement Bank: 2 clean calibrated items per Step (1..10) = 20 items.
  var PLACEMENT_ITEMS = [
    { id: 'pl_1a', step: 1, strand: 'phonological', prompt: 'Which word rhymes with MOON?', stimulus: 'moon', choices: ['cook', 'mile', 'soon', 'rain'], answer: 2 },
    { id: 'pl_1b', step: 1, strand: 'phonological', prompt: 'How many beats do you hear in the word TOMATO?', stimulus: 'tomato', choices: ['1 beat', '2 beats', '3 beats', '4 beats'], answer: 2 },
    { id: 'pl_2a', step: 2, strand: 'phonological', prompt: 'Put these sounds together. Which word do they make?', stimulus: '/r/ · /u/ · /g/', choices: ['rag', 'run', 'rug', 'hug'], answer: 2 },
    { id: 'pl_2b', step: 2, strand: 'phonics', prompt: 'Which word has the same middle vowel sound as YES?', stimulus: 'short /e/', choices: ['bin', 'bun', 'ban', 'hen'], answer: 3 },
    { id: 'pl_3a', step: 3, strand: 'phonics', prompt: 'Choose the spelling for /j/ · /o/ · /g/.', stimulus: 'I can ___ up the hill.', choices: ['jog', 'jug', 'job', 'jet'], answer: 0 },
    { id: 'pl_3b', step: 3, strand: 'comprehension', prompt: 'Which word makes sense in the gap?', stimulus: 'The pup can wag its tail and ___ in the sun.', choices: ['pen', 'tin', 'sip', 'run'], answer: 3 },
    { id: 'pl_4a', step: 4, strand: 'phonics', prompt: 'Choose the word spelled with the /k/ sound after the short /i/.', stimulus: 'Give the ball a ___.', choices: ['kic', 'kick', 'kik', 'kikk'], answer: 1 },
    { id: 'pl_4b', step: 4, strand: 'phonics', prompt: 'Which word starts with the same sound as SHELL?', stimulus: 'Listen to the first sound.', choices: ['chin', 'sink', 'shed', 'skin'], answer: 2 },
    { id: 'pl_5a', step: 5, strand: 'phonics', prompt: 'Spell the word with these sounds in order.', stimulus: '/g/ · /l/ · /a/ · /d/', choices: ['gold', 'glad', 'lad', 'gad'], answer: 1 },
    { id: 'pl_5b', step: 5, strand: 'phonics', prompt: 'Which spelling keeps both sounds at the end of /n/ · /e/ · /s/ · /t/?', stimulus: 'The bird sat in its ___.', choices: ['net', 'nest', 'next', 'nests'], answer: 1 },
    { id: 'pl_6a', step: 6, strand: 'phonics', prompt: 'Add silent e to change the vowel sound in TAP.', stimulus: 'tap + e', choices: ['trap', 'tame', 'taps', 'tape'], answer: 3 },
    { id: 'pl_6b', step: 6, strand: 'phonics', prompt: 'Join RIDE and ING to describe an action.', stimulus: 'ride + ing', choices: ['rideing', 'ridding', 'riding', 'ridign'], answer: 2 },
    { id: 'pl_7a', step: 7, strand: 'phonics', prompt: 'Choose the usual spelling of /t/ · /r/ · /ay/ · /n/.', stimulus: 'The ___ stopped at the station.', choices: ['tran', 'trane', 'trayn', 'train'], answer: 3 },
    { id: 'pl_7b', step: 7, strand: 'phonics', prompt: 'Which word has the same vowel sound as FORK?', stimulus: 'Listen for /or/.', choices: ['corn', 'card', 'curl', 'fern'], answer: 0 },
    { id: 'pl_8a', step: 8, strand: 'phonics', prompt: 'Spell the word that ends in /j/ after a short /e/.', stimulus: 'The ___ of the desk felt rough.', choices: ['ej', 'edg', 'edge', 'ege'], answer: 2 },
    { id: 'pl_8b', step: 8, strand: 'phonics', prompt: 'In which word does the first letter sound like /s/?', stimulus: 'Say each word.', choices: ['cell', 'call', 'cost', 'cut'], answer: 0 },
    { id: 'pl_9a', step: 9, strand: 'structural', prompt: 'How does the final consonant-le rule divide BUNDLE?', stimulus: 'b u n d l e', choices: ['bund · le', 'bun · dle', 'bu · ndle', 'bundl · e'], answer: 1 },
    { id: 'pl_9b', step: 9, strand: 'structural', prompt: 'Divide MUFFIN between the two consonants to make two closed syllables.', stimulus: 'm u f f i n', choices: ['mu · ffin', 'muf · fin', 'muff · in', 'muffi · n'], answer: 1 },
    { id: 'pl_10a', step: 10, strand: 'structural', prompt: 'Separate REPLAYED into a prefix,  a base and an ending.', stimulus: 'replayed', choices: ['rep · lay · ed', 're · play · ed', 're · pla · yed', 're · playe · d'], answer: 1 },
    { id: 'pl_10b', step: 10, strand: 'vocabulary', prompt: 'The root VIS means see. What does INVISIBLE mean?', stimulus: 'in + vis + ible', choices: ['Possible to see', 'Difficult to carry', 'Unable to be seen', 'Easy to look at'], answer: 2 },
  ].map(function (question, i) {
    var slot = blockPosition('placement/' + Math.floor(i / 4), i % 4, 4, 4, 0);
    return placeKey(question, 'choices', 'answer', slot);
  });

  // The school rule is shared by the full pathway and the saved HTML reader.
  // Practice can stay open after a check. Coverage never certifies a reading level.
  function stepRule(step) {
    var s = Number(step);
    return {
      version: 'coverage-2',
      strands: s < 3 ? ['phonological', 'phonics', 'fluency', 'vocabulary']
        : [s < 9 ? 'phonics' : 'structural', 'fluency', 'vocabulary', 'comprehension'],
      perStrand: 2, target: 8, storyRequired: true
    };
  }

  // Only the compiled, reordered choices enter a learner file. An independent
  // response and its supported retry always have separate records.
  function newExample(id, source, row) {
    var key = row[2], near = row[3];
    var clue = row[6] || source.guidedHint;
    var model = row[7] || source.microLesson.ruleBody;
    var lesson = source.microLesson;
    return preparePracticeItem({
      id: id, step: source.step, skillCode: source.skillCode, strand: source.strand,
      skillName: source.skillName, targetWord: row[8] || (key.length < 26 ? key : source.skillName),
      prompt: row[0], stimulus: row[1], choices: [key, near, row[4], row[5]], answer: 0,
      guidedChoices: [key, near], guidedAnswer: 0, visualCue: clue, guidedHint: clue,
      microLesson: {
        ruleTitle: source.skillName, ruleBody: model, fresh: true,
        workedExamples: lesson.workedExamples || [],
        checkPrompt: lesson.checkPrompt, checkStimulus: lesson.checkStimulus || '',
        checkChoices: lesson.checkChoices.slice(), checkAnswer: lesson.checkAnswer
      }
    });
  }

  function schoolExample(code, step, strand, name, row, check) {
    var model = row[7];
    return newExample('school_' + code, {
      step: step, strand: strand, skillCode: code, skillName: name,
      microLesson: {
        workedExamples: [{ word: row[1], breakdown: row[2], cue: row[6] }],
        checkPrompt: check[0], checkStimulus: check[1], checkChoices: [check[2], check[3]], checkAnswer: 0
      }
    }, row);
  }

  // Extra examples for the smallest standalone window. The two-choice exit
  // checks belong to instruction and never count toward independent coverage.
  var SCHOOL_ITEMS = [
    schoolExample('letter_m', 1, 'phonics', 'First letter in mat',
      ['What letter starts the missing word that rhymes with cat?', 'A small rug at the door. It ends in –at.', 'm', 'n', 'f', 's',
        'Hold the first sound with your lips together.', 'My lips close at the start of map. I write m for that first sound.'],
      ['What letter starts milk?', 'milk', 'm', 'n']),
    schoolExample('letter_s', 1, 'phonics', 'First letter in sock',
      ['What letter starts the missing word that rhymes with rock?', 'Something you wear on a foot. It ends in –ock.', 's', 'f', 't', 'l',
        'Stretch the sound before the vowel.', 'The first sound of sun is a long hiss. We write s for that sound.'],
      ['What letter starts sand?', 'sand', 's', 'f']),
    schoolExample('letter_t', 1, 'phonics', 'First letter in tub',
      ['What letter starts the missing word that rhymes with club?', 'A deep basin for a bath. It ends in –ub.', 't', 'p', 'l', 'h',
        'Feel your tongue tap just behind your top teeth.', 'At the start of ten I hear a short tap of air. I write t.'],
      ['What letter starts top?', 'top', 't', 'p']),
    schoolExample('letter_f', 1, 'phonics', 'First letter in fish',
      ['What letter starts the missing word that rhymes with dish?', 'An animal with fins and gills. It ends in –ish.', 'f', 'v', 'l', 'm',
        'Feel the air between your teeth and lip.', 'In fin, the sound of air comes first. This sound is written f.'],
      ['What letter starts fog?', 'fog', 'f', 'm']),
    schoolExample("main_ramp", 11, "comprehension", "Central idea",
      ["Which idea connects both changes?","The library put a return bin at the bus stop. It also began taking returns at the front door before work hours.","The library made returns more convenient.","Readers could keep books for longer.","The library began running a bus route.","Readers could borrow books before work.","Find what people can do in both places.","Cover the details. A main idea must still explain each one. Both of these changes affect returning a book."],
      ["What connects these actions?","The cook sealed the flour and covered the fruit.","Keeping food protected","Buying supplies"]),
    schoolExample("main_heat", 11, "comprehension", "Central idea",
      ["Which heading fits the whole note?","Workers painted the roof white to reflect sunlight. They planted shade trees by the west wall to keep hot afternoon sun off the bricks.","Two ways to cool a building","How to choose a roof color","How to grow trees in shade","Two signs of a hot afternoon","Name the shared purpose of both jobs.","A roof color and new trees are different details. Ask why workers changed both."],
      ["What is the purpose of both actions?","I zip my coat and pull on gloves.","Staying warm","Finding a coat"]),
    schoolExample("detail_bike", 12, "comprehension", "Evidence for a claim",
      ["Which observation supports the claim that riders need more places to park?","The school counted bikes for a week. Thirty bikes arrived each day. The rack holds twenty. Most riders wore helmets.","Ten bikes a day had no space in the rack.","Most riders brought helmets each day.","The school tracked arrivals for a week.","Twenty bikes could fit into the rack.","Compare demand with available space.","A claim about a shortage needs evidence about both what is available and what people need."],
      ["Which detail shows a shortage?","There are 12 seats and 16 guests.","Four guests have no seat.","Sixteen guests arrived."]),
    schoolExample("detail_bus", 12, "comprehension", "Evidence for a claim",
      ["Which detail best supports keeping the late bus?","The debate team meets twice a week. Most members live across town. After the late bus began, nine members who had missed practice could stay every week.","Nine more members could attend regularly.","The team holds two meetings every week.","Many students live across the city.","The late bus runs after team practice.","Look for a change in attendance.","A reason to keep a service is a benefit observed after it began. Look for who could join."],
      ["Which detail supports the new schedule?","After the switch, tardiness fell. The new bell rings at nine.","Fewer students were late.","The bell rings at nine."]),
    schoolExample("infer_studio", 13, "comprehension", "Inference from actions",
      ["Why did Eva likely move the microphone?","A fan hummed beside the microphone. Eva played back the first interview, frowned, and set up the next interview at the other end of the room.","To reduce noise in the recording","To make room for a larger audience","To bring the fan closer to the guest","To finish the interviews more quickly","Link the sound with the change in location.","Infer a reason by looking for a detail that the change could fix. A noisy fan can affect a recording."],
      ["What was likely wrong?","I shaded my eyes and pulled down the blind.","The sun was too bright.","The room was too cold."]),
    schoolExample("infer_field", 13, "comprehension", "Inference from details",
      ["Why did the groundskeeper probably close the field?","No rain fell that morning. A boot left a deep print near home plate. Water rose into the print. The groundskeeper locked the gate.","The ground was still too wet to play.","The field had not had enough water.","The players had lost a pair of boots.","The rain was getting heavier again.","Use the boot print as well as the weather.","Distinguish what happened this morning from what the soil shows now. A water-filled footprint is evidence about the ground."],
      ["Why wait to paint?","Drops rolled down the wall. Ana put her brush away.","The wall was wet.","The brush was too big."]),
    schoolExample("purpose_mural", 14, "comprehension", "Author purpose",
      ["What is the notice asking readers to do?","Our underpass could become an outdoor gallery. Bring a sketch to the design meeting on Friday. Your idea could fill one of six panels.","Contribute an idea for a public mural","Buy artwork from the outdoor gallery","Find out how the underpass was built","Learn to paint a panel in six steps","Find the action the reader can take.","A notice can include details and still aim to persuade. The action verb tells us what participation looks like."],
      ["What is the aim?","Join our cleanup. Bring gloves on Saturday.","Recruit volunteers","List supplies for sale"]),
    schoolExample("purpose_lake", 14, "comprehension", "Purpose and perspective",
      ["What is the writer doing here?","A boardwalk would give more visitors access to the marsh. Yet building it could disturb nesting birds. The town will consider both effects on Tuesday.","Outlining a benefit and a concern","Arguing to close the entire marsh","Explaining how to build a walkway","Reporting a final vote by the town","Notice the turn after the first sentence.","When a writer presents two effects and leaves a decision open, describe both sides in the purpose."],
      ["What does this do?","A roof garden is costly, yet it can cool a building.","Weighs two effects","Gives planting instructions"]),
    schoolExample("evaluate_lamp", 15, "comprehension", "Evaluate a comparison",
      ["What most limits the claim that the new lamp improved accuracy?","A repair team made six errors with its old lamp on Monday. With its new lamp on Tuesday it made two. On Tuesday the team repaired half as many devices.","The number of repairs changed too.","The team recorded mistakes on both days.","The team tried the old lamp first.","The two workdays were consecutive.","Ask whether the team had equal chances to make errors.","A fair comparison uses a rate for the same amount of work. Totals alone can change with workload."],
      ["What comparison is fairer?","One driver travels twice as far as another.","Fuel per mile","Total fuel used"]),
    schoolExample("evaluate_map", 15, "comprehension", "Evaluate a comparison",
      ["Which follow-up would best test whether new signs reduce wrong turns?","A museum added arrows at two stairwells. A guide says fewer visitors seem lost. The next exhibit opens on Friday.","Compare wrong turns per 100 visits before and after.","Survey visitors about the colors used for the arrows.","Count wrong turns only on the opening day of the exhibit.","Compare the number of visitors at the two stairwells.","Look for a measure of the claim and a baseline.","Evaluate a change by measuring the same behavior before and after. Allow for differences in the size of the crowd."],
      ["Which comparison tests improvement?","A coach says practice improves aim.","Hits per ten shots before and after","Number of balls bought for practice"]),
    schoolExample("cross_train", 16, "comprehension", "Combine two sources",
      ["Which proposal uses information from both sources?","Route survey — Riders want an earlier train to reach the hospital by seven. Maintenance log — The east track is closed until eight each morning. The west track is clear by six.","Test an earlier hospital run on the west track.","Delay the hospital train until the east track opens.","Run an earlier hospital train on the east track.","Use the west track only after both tracks open.","Check the travel goal against each track schedule.","Keep the request from one source and the constraint from the other. Reject any plan that drops either."],
      ["Which plan respects both notes?","Practice needs daylight. The field is busy until noon.","Practice in the afternoon.","Practice before dawn."]),
    schoolExample("cross_seeds", 16, "comprehension", "Combine two sources",
      ["What do these records together suggest?","Seed log — Most seeds in tray A sprouted. Few in tray B sprouted. Room log — Tray A was warmer and received more light. Both trays received the same amount of water.","Either warmth or light could explain the difference.","Extra water was the main advantage for tray A.","Light alone accounts for the higher sprouting rate.","Tray B was warmer but produced fewer seedlings.","Identify what varied and what stayed the same.","When two conditions change together, their separate effects remain uncertain. Check both records before making a claim."],
      ["What remains uncertain?","Group A had extra time and a hint. Group B had neither. A finished more tasks.","Which change helped most","Which group had extra time"]),
    schoolExample("build_refix", 11, "structural", "Prefix and base",
      ["Which word means to fasten again?","The strap came loose. I had to ___ it.","refasten","unfasten","fastener","fastening","Separate the prefix from fasten.","When we rebuild something, we build it again. Try the same prefix on fasten."],
      ["Which word means wash again?","The first rinse left soap.","rewash","unwashed"]),
    schoolExample("meaning_adjust", 11, "vocabulary", "Meaning in context",
      ["What does adjust mean in this direction?","If your seat is too high, adjust it until your feet rest flat.","Change the setting","Replace the seat","Check your shoes","Stand up straight","Find the problem and the desired result.","If a seat starts too high and ends up lower, its setting has changed."],
      ["What might you adjust to read a dim screen?","The text is clear but dark.","Brightness","File name"]),
    schoolExample("build_agree", 12, "structural", "Subject and verb",
      ["Which verb agrees with the subject?","The list of missing parts ___ on the wall.","hangs","hang","hanging","have hung","Temporarily remove the phrase beginning with of.","The box of tools stays here. The singular box is the subject even when the tools are plural."],
      ["Complete the sentence.","The row of trees ___ shade.","gives","give"]),
    schoolExample("meaning_limit", 12, "vocabulary", "Constraints in context",
      ["What does constraint mean here?","We have many ideas for the trip. Our main constraint is that the bus must return by four.","A limit on the plan","A reason to travel","An idea for a stop","A change in the route","Ask which plans the time rules out.","A deadline limits what can fit. That limit is a constraint on the plan."],
      ["Which is a constraint?","We have a budget of $20 and a choice of colors.","The spending limit","The preferred color"]),
    schoolExample("build_reason", 13, "structural", "Cause and contrast",
      ["Which word signals the reason for the move?","The concert moved inside ___ lightning was nearby.","because","although","unless","before","Ask why the concert moved.","Because introduces a reason. The reason can come after the event it explains."],
      ["Which word introduces the cause?","We stopped ___ the trail ended.","because","although"]),
    schoolExample("meaning_restore", 13, "vocabulary", "Precise word meaning",
      ["What did the team do when it restored the path?","A landslide blocked the trail. Volunteers restored the path and hikers used it again.","Returned it to usable condition","Found a completely new route","Closed it during a second storm","Drew it on a more detailed map","Compare the condition before and after the work.","To restore a thing is to bring it back to an earlier condition. Hikers could use the trail again."],
      ["Which action restores a damaged bench?","The seat broke yesterday.","Repairing the seat","Posting a warning"]),
    schoolExample("build_despite", 14, "structural", "Contrast in a sentence",
      ["Which word makes clear that the second event was unexpected?","___ the hall was nearly empty, the band played an encore.","Although","Because","Before","Once","What might a band expect from a small audience?","Although connects a condition with a surprising result. The audience was small, yet the band kept playing."],
      ["Which word marks a contrast?","___ I was tired, I finished the race.","Although","Because"]),
    schoolExample("meaning_derive", 14, "vocabulary", "Reason from data",
      ["What does derive mean here?","The team used travel logs to derive an estimate of the fuel needed next month.","Work out from information","Copy without making changes","Pay for in advance","Disregard as inaccurate","Identify what the logs supply and what the team produces.","We can derive an average from daily counts. We use available information to work out a new value."],
      ["Which can you derive from five prices?","The list has only prices.","Their average","The buyers’ names"]),
    schoolExample("build_link", 15, "structural", "Link two clauses",
      ["Which punctuation fits between these complete thoughts?","The lab door was locked ___ we waited outside.","A semicolon","A comma alone","An apostrophe","A hyphen","Read each side as a complete sentence.","A semicolon can join two closely related sentences. A comma alone cannot join them."],
      ["Which joins two complete thoughts?","The bus stopped ___ we boarded.","A semicolon","A comma alone"]),
    schoolExample("meaning_claim", 15, "vocabulary", "Evaluate a source",
      ["What does tentative mean here?","The first six samples support the idea, but the conclusion is tentative until the rest arrive.","Open to revision","Independently verified","Widely accepted","Based on all the data","Notice how much evidence is still missing.","A tentative conclusion can change as new information arrives. Look for the condition that may change it."],
      ["Which date is tentative?","A trip depends on the weather.","A date that may change","A final confirmed date"]),
    schoolExample("build_list", 16, "structural", "Introducing a list",
      ["Which opening can correctly end with a colon before this list?","___ maps, boots and gloves.","We packed three things","Our equipment included","We left home with","We brought items such as","Check whether the opening can stand as a sentence.","A full statement can introduce a list. Do not separate a verb or preposition from its objects."],
      ["Which opening is complete?","A list of two materials follows.","We need two materials","Our project requires"]),
    schoolExample("meaning_scope", 16, "vocabulary", "Limit a conclusion",
      ["What is the scope of this survey most directly about?","A researcher asked all evening bus riders on Route 4 about weekend service.","Evening riders on Route 4","All residents along Route 4","Drivers on weekend routes","All users of the bus system","Identify exactly who was asked.","Scope sets the limits of a claim. The question concerns weekends, but the people sampled are evening riders on one route."],
      ["Whose views are recorded?","Only the school choir was polled.","Choir members","All students"]),
  ];

  // A review uses the same skill and strand as its source, with new material.
  // [source, prompt, stimulus, key, three distractors, clue, optional model and target]
  // Do not expose this pool during initial teaching or routine practice.
  var REVIEW_ROWS = [
    ["pu11_morph_1","What did the band do if it reformed after ten years apart?","re + form","Came together again","Split up for the first time","Changed its style of music","Released a first recording","Use the prefix to tell whether forming happened more than once."],
    ["pu11_morph_1","What does reconnect mean here?","Please reconnect the two cables.","Join them again","Take them apart","Mark their lengths","Replace both parts","What happens when a connection is restored?"],
    ["pu11_morph_1","Why would you reassemble a machine?","It came apart during shipping.","To put it together again","To disconnect its power","To send it somewhere else","To count its spare parts","Separate the meaning of re from the meaning of assemble."],
    ["pu13_gram_1","Join the ideas to show the reason.","The crew waited ___ the tracks were blocked.","because","unless","though","before","Select the word that tells why the crew waited."],
    ["pu14_gram_1","Which connector signals an unexpected outcome?","The film had a small budget. ___, the effects looked convincing.","Even so","As a result","For instance","In other words","Choose the phrase showing that the result defied expectations."],
    ["pu13_comp_1","Why is the team unlikely to announce a winner yet?","The first vote ended with 20 votes for each plan. Two unopened ballots are on the table.","Those votes could change the outcome.","The first count produced a clear winner.","Both plans have been withdrawn.","There are no remaining votes to count.","Ask whether the unopened ballots could break the tie."],
    ["s1_01","What rhymes with ROCK?","rock","sock","rice","soap","cat","Keep the vowel and the last sound. Change just the first sound."],
    ["s1_02","Which word rhymes with FEET?","feet","seat","fig","fit","seal","Listen for the long vowel and the final t together."],
    ["s1_03","Which one has a different rhyme?","Listen to the last part.","hen","hat","rat","mat","Three words end in the sounds of at."],
    ["s1_04","How many beats can you tap for MUSIC?","music","2 beats","1 beat","3 beats","4 beats","Tap once for each part you say."],
    ["s1_05","Count the syllables in POTATO.","potato","3 beats","2 beats","4 beats","1 beat","Say it slowly and tap once for each vowel sound."],
    ["s1_06","What word do these two parts make?","rain + bow","rainbow","rowboat","raincoat","elbow","Say the first part and slide right into the second."],
    ["s1_07","What starts with the same sound as LEMON?","lemon","lion","mouse","nail","sun","Hold the first sound before saying the rest."],
    ["s1_08","What begins the way PENCIL begins?","pencil","pan","tan","book","net","Listen for a quick puff of air at the start."],
    ["s1_09","What else belongs in this group?","drum · flute · ___","guitar","pillow","window","carpet","Both things are used to make music."],
    ["s1_10","Which word means the opposite of EMPTY?","empty","full","open","wide","bare","Think of a cup with water all the way to the top."],
    ["s2_01","Blend the three sounds. Which word do you get?","/f/ · /i/ · /n/","fin","fit","fun","pin","Keep the last sound as you blend."],
    ["s2_02","Join these sounds in order.","/r/ · /a/ · /t/","rat","rot","rag","sat","Listen to the middle sound and then the last."],
    ["s2_03","What sound comes last in CUP?","cup","/p/","/k/","/u/","/b/","Say cup slowly. Feel your lips close at the end."],
    ["s2_04","Count the sounds in NET.","net","3 sounds","2 sounds","4 sounds","1 sound","Move one finger for each sound, including the vowel."],
    ["s2_05","What has the middle sound of SAT?","short a","rag","rig","rug","red","Stretch the vowel in sat, then try it in each word."],
    ["s2_06","Which word has the middle sound of PEN?","short e","jet","jam","jug","jog","Listen to the sound between p and n."],
    ["s2_07","Which word has the middle vowel of TOP?","short o","rod","red","rid","rag","Say top slowly. Keep its vowel sound."],
    ["s2_08","Which word has the middle sound of BUS?","short u","nut","net","nit","nod","Hold the sound between b and s."],
    ["s2_09","Choose the first letter for the word that means very warm.","_ot","h","p","c","l","Say the word that means the opposite of cold. Listen for its first sound."],
    ["s2_10","Change the first sound in TIP to /l/. What is the new word?","tip","lip","lit","lap","sip","Keep the last two sounds together."],
    ["s3_01","How do you spell the word for a little animal you care for?","Our dog is a ___.","pet","pit","pat","pen","Say the word with a short e between p and t."],
    ["s3_02","Change the middle sound in HIT to short o.","hit","hot","hat","hut","hop","Keep the h and the t when you change the vowel."],
    ["s3_03","Which word names a container with a handle for a hot drink?","I held my ___ of tea.","mug","mud","rug","bug","Try an m at the start and keep the short u."],
    ["s3_04","Which word matches the sounds in this order?","/l/ · /i/ · /d/","lid","led","lip","did","Check the vowel and the very last sound."],
    ["s3_05","Choose the word that begins with /d/ and ends with /b/.","A small spot of paint","dab","bad","dad","bat","Find the first letter with the tall line on the right."],
    ["s3_06","Which phrase completes the sentence?","The hen sat on ___.","a red rug","a rug red","red on a","sat a hen","Try the words as one group that tells where the hen sat."],
    ["s3_07","Which word makes sense here?","The lid can ___ on the pot.","fit","fog","fin","fig","Try the word that means it is the right size."],
    ["s3_08","Where did the pup get wet?","Ben set a tub in the sun. His pup got in the tub and got wet. Ben sat on a mat.","In the tub","On the mat","In a van","On a bed","Find the place the pup got into."],
    ["s3_09","What did Kim do just after the run?","Kim had a run. She sat on a mat. Then she had a sip.","She sat on a mat.","She had a sip.","She got in a cab.","She fed a cat.","Find what comes between the run and the sip."],
    ["s3_10","What does DAMP mean here?","A bit of mist fell. It left my cap damp. I let it dry.","A little wet","Full of dust","Very hot","Too small","Notice what the mist did and why the cap had to dry."],
    ["s4_01","Which word begins with the sound at the start of CHEESE?","Listen for the short burst of air.","chat","shut","sat","hat","Compare the beginning of chair with the beginning of shoe."],
    ["s4_01","Choose the word that starts with the first sound of SHOE.","Hear the sound before the first vowel.","shop","chop","sop","stop","The smooth sound of shoe has no quick tap at its start."],
    ["s4_01","Which word starts like CHAIR?","Listen to the onset.","chest","shell","test","rest","Chair begins with a burst, then a stream of air."],
    ["s4_01","Choose the word that starts with the same sound as SHOW.","Say each choice slowly.","shade","chain","fade","said","Try the first sound of show. You can hold it without a tap."],
    ["s4_01","Which word starts with the sound you hear first in CHALK?","Listen for a quick burst.","check","shack","deck","neck","Say chalk and sheet. The first sound in chalk has a quick release."],
    ["s4_02","Which word ends with the last sound of MOUTH?","Say the end slowly.","bath","bash","back","bat","Feel the air with your tongue between your teeth."],
    ["s4_03","Which spelling names a pile of books?","A ___ of books sat on the desk.","stack","stak","stac","stakk","The final k sound follows one short vowel."],
    ["s4_04","Which word ends the same way as SONG?","Listen for the final sound.","wing","win","wig","wind","Say the end of song with the back of your tongue raised."],
    ["s4_05","How do you spell the word for a steep rock face?","We saw a ___ by the sea.","cliff","clif","cliv","clift","A single short vowel comes before the last f sound."],
    ["s4_06","Which spelling is a question about time?","___ will we go?","when","wen","then","hen","Several question words begin with w and one other letter."],
    ["s4_07","How many speech sounds are in CHIN?","chin","3 sounds","4 sounds","2 sounds","1 sound","The first two letters work together for one sound."],
    ["s4_08","Choose the plural of BRUSH.","One brush, three ___.","brushes","brushs","brushed","brushing","Say the plural aloud. Hear the extra syllable after sh."],
    ["s4_09","What is the SHED in this sentence?","We put our rakes in the shed and shut its door.","A small storage building","A tool for digging holes","A path through a garden","A patch of wet soil","Use both the door and the place where the tools went."],
    ["s4_10","Which word fits the action?","Use the cloth to ___ the wet dish.","wash","watch","wish","whisk","Look for a word that ends in the sound at the end of dish."],
    ["s5_01","Which word begins with both /b/ and /r/?","Two sounds before the vowel","brag","bag","rag","drag","Say each beginning slowly and check for both sounds."],
    ["s5_02","How do you spell the word for a small outdoor shelter?","We slept in a ___.","tent","ten","tet","tend","Listen for n followed by a quick t."],
    ["s5_03","Which word has two separate consonant sounds before and after the vowel?","Check both ends.","crust","cut","rust","crab","Tap the first two and last two sounds separately."],
    ["s5_04","Which word starts with all three sounds in /s/ · /p/ · /l/?","Three sounds before the vowel","split","spit","slit","slip","Slow down and keep the p between the other two sounds."],
    ["s5_05","Which word ends with /n/ followed by the last sound of MATCH?","Listen closely at the end.","lunch","lush","luck","lung","First feel the n, then listen for the quick release."],
    ["s5_06","Which word makes the sentence sound right?","A ___ of birds flew past.","flock","lock","flick","flag","Look for the blend at the beginning of a word that means group."],
    ["s5_07","Which word fits this direction?","Please ___ your hands after the song.","clap","lap","cap","clip","Say both beginning sounds, then check the vowel."],
    ["s5_08","Why did Brent stop the van?","A branch fell across the road. Brent stopped the van and put on the flashers.","A branch blocked the road.","The flashers stopped working.","A van came up behind him.","The sun set behind the van.","Find what changed just before the van stopped."],
    ["s5_09","Where did Fran set the drum?","Fran took a drum from the trunk, set it on the grass, then stepped onto the stage.","On the grass","In the trunk","On the stage","By the stand","Follow the drum, not the person."],
    ["s5_10","What does GRASP mean here?","Grasp the strap so the bag will not drop.","Hold firmly","Move aside","Let go slowly","Step around","Think about the action that keeps the bag from falling."],
    ["s6_01","What word do you make by adding a silent e to CAN?","can + e","cane","came","cone","can","Keep the first three letters. Add the final e to make the vowel long."],
    ["s6_02","Which word has a long i marked by a silent e?","Read the words.","five","fit","fist","fin","Look for i, one consonant and a final e."],
    ["s6_03","Which spelling completes the sentence with a long o?","Please shut the gate when you get ___.","home","hum","hom","hoe","Say the missing word slowly and listen for m after the vowel."],
    ["s6_04","Which word uses final e to make a long u?","Read each word.","mule","mud","mull","must","Check for a u followed by one consonant and a silent e."],
    ["s6_05","Which word begins with a blend and ends in silent e?","Check the first sounds and the end.","slide","side","slid","silk","The first two sounds must stay separate."],
    ["s6_06","What is the spelling after adding ING to SHINE?","shine + ing","shining","shineing","shinning","shinig","Look for a silent e before the vowel ending."],
    ["s6_07","Which word fits the sentence?","Be sure to ___ the date on the card.","write","right","white","rote","Find the verb that means put words on paper."],
    ["s6_08","What does HIDE mean here?","The cub will hide in the cave until the dog goes away.","Stay out of sight","Move in a circle","Make a loud cry","Look for a meal","Think about what the cave lets the cub do."],
    ["s6_09","What is the main idea?","Jane dug holes beside the gate. She set a pine in each hole. Then she gave each tree some water.","Jane planted trees by a gate.","Jane fixed a hole in the gate.","Jane filled a pond with water.","Jane took a walk in the pines.","Choose an idea that explains all three actions."],
    ["s6_10","Why did Mike close the window?","Mike set his notes near the window. A wind blew a page onto the floor. Mike shut the window.","To keep his papers in place","To hear a bird more clearly","To let a friend come inside","To see what was on the page","Think about what would happen to the notes if the wind kept blowing."],
    ["s7_01","Choose the spelling with a vowel team inside the word.","I will ___ here until noon.","wait","wayt","wet","wat","The long a comes before the last t. Look for the usual team inside a word."],
    ["s7_02","Which word has a vowel team making a long e?","Read the vowel in each word.","dream","bread","steak","head","Say each vowel team aloud. The same letters can make different sounds."],
    ["s7_03","Which spelling names the outer layer you wear in cold weather?","Wear a warm ___.","coat","coet","cote","cot","Listen for the long o spelled by a vowel pair inside the word."],
    ["s7_04","Which word has the vowel sound in PARK?","Check the sound before r.","shark","short","shirt","sheet","Hold the vowel and r together in park."],
    ["s7_05","Which word shares the vowel sound in STORM?","Listen to the vowel and r.","sport","start","stir","skirt","Listen for the or sound in storm."],
    ["s7_06","Which group shares the vowel sound of HER?","Different spellings can sound alike.","fern · dirt · burn","fern · barn · burn","corn · dirt · turn","farm · fork · fern","Say the middle of each word before you choose a group."],
    ["s7_07","Which word fits this instruction?","Keep the ___ out of your eyes with a hat.","rain","ran","rein","ring","Think about the weather. Look for a long a inside the word."],
    ["s7_08","What does DRIFT mean here?","With the motor off, the boat began to drift with the current.","Move along with the water","Push hard against the flow","Stay anchored in one place","Turn the engine on again","The motor is off. Think about what is moving the boat."],
    ["s7_09","Why did the coach end practice?","Thunder rolled over the park. The coach sent the team indoors even though ten minutes remained.","A storm was approaching.","The team ran out of time.","The coach lost the ball.","The indoor game was over.","Find the change in the weather just before the decision."],
    ["s7_10","Which detail shows how the crew kept the boxes dry?","A storm hit the dock. The crew covered the boxes with a sheet of plastic and waited for the rain to stop.","They spread plastic over the boxes.","They stopped working at the dock.","They watched the storm move in.","They waited for the rain to end.","Look for something that kept water off the cargo."],
    ["s8_01","Which word uses ou for the vowel in COW?","Compare the vowel sounds.","shout","soup","young","group","Try the sound in cow in the middle of each word."],
    ["s8_02","Which word has the vowel sound in TOY inside its syllable?","Listen for the vowel team.","point","paint","pout","plant","Listen for the glide from one vowel sound to another."],
    ["s8_03","Choose the usual spelling with a three-letter vowel team.","A dark sky at ___.","night","nite","neat","net","The team comes between n and t and says long i."],
    ["s8_04","Which spelling names the thing you wear to show membership?","Pin the ___ on your shirt.","badge","bage","baj","badg","The last sound follows one short vowel. Use the three-letter ending."],
    ["s8_05","Which word begins with a silent letter before n?","Read each beginning.","knee","near","keen","new","The first letter can be silent even when it usually makes a k sound."],
    ["s8_06","Why is the first sound in CENT an s sound?","cent","The c comes before e.","The c comes before n.","The word ends in t.","The vowel is short.","Look at the letter directly after c."],
    ["s8_07","Which word uses aw for its vowel?","Say the word in the gap. The dog lifted one ___.","paw","pay","pow","pan","Listen for the sound in saw."],
    ["s8_08","What does WEARY mean here?","After the long climb, Mo was too weary to take another step. She sat down.","Very tired","Very eager","Too curious","Quite calm","What might make a climber need to rest?"],
    ["s8_09","What detail best explains the delayed start?","The race was set for noon. Ice still covered the first turn. A truck brought sand. The race began an hour late.","Ice covered part of the route.","The race was set for noon.","A truck arrived with sand.","Runners started an hour late.","Find the hazard that had to be fixed."],
    ["s8_10","What sums up the whole note?","At dawn the crew checks the ropes. They look for cracks in the hull and test each light. Only then can the boat leave.","The crew checks the boat before leaving.","The crew repairs a crack after the trip.","The crew learns how to tie new knots.","The crew sails at night to test lights.","Choose the idea shared by all three jobs."],
    ["s9_01","Where do we divide SUMMER between the doubled consonants?","summer","sum · mer","su · mmer","summ · er","summe · r","Split the double consonant between the two letters."],
    ["s9_02","How does the first syllable of PILOT sound?","pilot","Long i as in pie","Short i as in pit","Long e as in see","Short e as in set","Try ending the first syllable just after the vowel."],
    ["s9_03","Split PUZZLE using the final consonant-le rule.","puzzle","puz · zle","puzz · le","pu · zzle","puzzl · e","Keep the consonant just before le with the last syllable."],
    ["s9_04","Which split keeps the short e sound in SEVEN?","seven","sev · en with short e","se · ven with long e","sev · en with long e","se · ven with long i","Listen for the first vowel in seven. Try closing the first syllable with v."],
    ["s9_05","What are the two parts in BEDTIME?","bedtime","bed · time","be · dtime","bedt · ime","bedti · me","Find two whole words. The second has silent e."],
    ["s9_06","Which first syllable contains a vowel followed by r?","Listen to the first vowel.","market","basket","picnic","sunset","Check if the vowel and r belong to the same first syllable."],
    ["s9_07","Which word best completes the lab note?","We measured the width of the leaf with a ___.","ruler","roller","river","runner","Choose the two-syllable word for a measuring tool."],
    ["s9_08","What does FRAGILE mean here?","The label read fragile, so we wrapped each glass in a towel.","Easily broken","Heavy to lift","Recently made","Difficult to see","Ask why each glass needs a soft covering."],
    ["s9_09","How do the animals differ in this report?","The beaver swims at night and rests by day. The otter hunts in the morning and rests after lunch. Both swim in the lake.","They are active at different times.","They live in different bodies of water.","Only the beaver is able to swim.","Only the otter rests during the day.","Compare when each animal moves and when it rests."],
    ["s9_10","Which claim fits both observations?","A metal spoon warmed quickly in the soup. The handle of a wooden spoon stayed cool in the same bowl.","Materials pass heat at different rates.","The entire bowl cooled at the same rate.","Wooden spoons warm faster than metal ones.","The size of the spoon controls the heat.","Both spoons are in the same soup. Compare the materials."],
    ["s10_01","How does RE change the meaning of READ in REREAD?","reread","Read again","Read aloud","Read first","Stop reading","Think about what you do when you return to a page for a second look."],
    ["s10_02","What does DIS add to the meaning of TRUST in DISTRUST?","distrust","A lack of trust","Trust in advance","Trust once more","Complete trust","Consider the negative sense of dis in dislike."],
    ["s10_03","How does the suffix change HOPEFUL to HOPELESS?","hope + ful → hope + less","From having hope to lacking it","From losing hope to finding it","From hoping once to hoping again","From hoping now to hoping later","Compare the meaning of full of and without."],
    ["s10_04","What verb is the base of PAYMENT?","payment","pay","pave","payment","meant","Remove the ending that turns the action into a noun."],
    ["s10_05","Split UNKINDNESS into its three meaningful parts.","unkindness","un · kind · ness","unk · ind · ness","un · kin · dness","unkind · ne · ss","Find the adjective in the middle before peeling off the two affixes."],
    ["s10_06","How many syllables are in FANTASTIC?","fantastic","3 syllables","2 syllables","4 syllables","5 syllables","Tap once for each vowel sound you hear."],
    ["s10_07","If PORT means carry and IM means in, what does IMPORT mean here?","Stores import fruit.","Bring goods into a country","Send goods out of a country","Sell goods below their cost","Grow goods near the store","Use the direction in the prefix to decide where the goods go."],
    ["s10_08","What does MAINTAIN mean here?","We oil the gears each month to maintain the old machine.","Keep in good condition","Take apart completely","Replace with a new one","Turn off after use","Think about the purpose of regular care."],
    ["s10_09","What is the strongest evidence that the repair saved water?","A pipe leaked behind school. A team sealed it on Monday. The meter showed 200 fewer liters used each day after the repair.","Daily use fell by 200 liters.","The team worked on Monday.","The pipe ran behind school.","The team sealed the leak.","Choose the measurement that shows the result."],
    ["s10_10","How is this paragraph organized?","One bike has thick tires for dirt. The other has thin tires for pavement. Both have hand brakes.","Comparison and contrast","Events in time order","Problem and solution","One cause and its effects","Notice the similarities and differences across the two bikes."],
    ["pu11_morph_1","If construct means build, what did the crew do when it reconstructed the pier?","re + construct","Built the pier again","Took the pier apart","Planned the first pier","Moved the pier away","Think about a structure that is built a second time."],
    ["pu11_morph_2","What does dis suggest in disassemble?","A mechanic must disassemble the motor.","Take the motor apart","Set the motor in motion","Put the motor together","Design a second motor","Consider the opposite of assembling something."],
    ["pu11_gram_1","Which choice turns this group of words into a complete statement?","The oldest bridge in town ___ the canal.","crosses","crossing","to cross","across","The subject needs a verb that tells what it does."],
    ["pu11_gram_2","Choose the version with a clear break after the opening clause.","Read it aloud or mark the pause.","When the lights dimmed, the band began.","When the lights, dimmed the band began.","When, the lights dimmed the band began.","When the lights dimmed the band, began.","Find the whole group of words telling when the band began."],
    ["pu11_comp_1","What is the main point?","The kitchen began weighing leftovers. Cooks used the totals to make smaller batches of unpopular dishes. By spring they were throwing out less food.","Tracking leftovers helped reduce waste.","The cooks replaced every unpopular dish.","Buying more scales made meals cheaper.","By spring students were eating less food.","Connect the first action to the result at the end."],
    ["pu11_comp_2","What does preserve mean here?","A dry case helps preserve delicate documents by shielding them from damp air.","Protect from damage","Put in time order","Make a copy of","Prepare for sale","Notice what the case prevents."],
    ["pu12_morph_1","What does the root tract suggest in retract?","A snail can retract its feelers.","Pull back inside","Push farther out","Turn to one side","Break into parts","Use the meaning pull with the direction given by re."],
    ["pu12_morph_2","Which word uses port to describe something easy to carry?","We need a light ___ radio for the trip.","portable","distant","powerful","reliable","Look for the root meaning carry and the ending meaning able to be."],
    ["pu12_gram_1","Which verb agrees with the subject?","The shelves above the window ___ extra jars.","hold","holds","holding","has held","Temporarily skip the words above the window and find the subject."],
    ["pu12_gram_2","Which transition shows the unexpected change?","The route was longer than usual. ___, we arrived early.","Even so","As a result","For example","In addition","The second idea runs against what the first leads you to expect."],
    ["pu12_comp_1","Which detail best supports the claim that a shelter improved access?","The bus stop gained a covered bench in May. On wet days the number of riders using the stop doubled. The shelter is painted blue.","Twice as many riders used it on wet days.","The shelter had a blue painted surface.","A covered bench was installed in May.","The bench was placed beside a bus stop.","Look for a measured change in how people used the stop."],
    ["pu12_comp_2","Which word most precisely describes a plan achievable with our resources?","The cost is within budget and we have enough staff.","Feasible","Ambitious","Familiar","Original","Ask whether the team can carry out the plan."],
    ["pu13_morph_1","What is a chronic problem?","A chronic shortage has affected the clinic for years.","One lasting a long time","One that began yesterday","One with a known solution","One confined to a single room","Use chron, meaning time, and the clue about years."],
    ["pu13_morph_2","Which field studies living things?","Choose the word with the Greek element meaning life.","Biology","Geology","Geometry","Chronology","Recall what the prefix bio refers to in a biography."],
    ["pu13_gram_1","Which opening signals the reason the game stopped?","___ the court was flooded, the referee stopped play.","Because","Although","Before","Unless","Ask which clause answers why the referee stopped play."],
    ["pu13_gram_1","Which word makes a cause explicit?","We brought a second battery ___ the first one often failed.","because","although","unless","before","The first battery explains why the group packed a spare."],
    ["pu13_gram_2","Who ran? Choose the sentence that clearly describes a runner seeing a light.","The runner, not the light, was moving.","Running uphill, Kai saw the porch light.","Running uphill, the porch light met Kai.","Running uphill, the light came into view.","Running uphill, the porch looked bright.","The person doing the opening action should appear right after the comma."],
    ["pu13_comp_1","What can you infer about the new time slot?","Last month the clinic added a Saturday session. By Tuesday every Saturday visit was booked. Staff began a waiting list.","Demand exceeded the available visits.","Most patients preferred weekday times.","The clinic had canceled its new session.","Staff had stopped accepting reservations.","Explain both the full schedule and the waiting list."],
    ["pu13_comp_1","Why might the editor ask for a new photograph?","The article describes crowded platforms every morning. The submitted picture shows an empty station at midnight.","The picture misses the time in the article.","The editor wants a different station name.","The station is closed on weekday mornings.","The article describes a quiet evening trip.","Compare the time shown with the time of the claim."],
    ["pu13_comp_1","Which inference fits both details?","A worker checked the thermometer in a parcel, added ice and chose the next flight instead of the weekly truck.","The contents need to stay cold in transit.","The contents can be kept at any temperature.","The worker is testing a new truck route.","The worker wants to reduce the shipping fee.","Connect the temperature check with the shorter journey."],
    ["pu13_comp_2","Which observation most clearly shows resilience?","The garden was hit by a late frost.","New shoots grew after the leaves died.","The plants grew taller before the frost.","No garden had been planted near the path.","Some beds had more sun than the others.","Look for recovery after a setback."],
    ["pu14_morph_1","What does the ending add to the verb when we form the noun migration?","migrate → migration","The process of moving","A person who moves","A refusal to move","The ability to move","Consider how an action can become the name of a process."],
    ["pu14_morph_2","Which meaning of significant fits this report?","The change was significant for commuters. It cut the trip from an hour to twenty minutes.","Large enough to matter","Difficult to measure","Unexpectedly expensive","Too small to notice","Compare the two travel times and the effect on commuters."],
    ["pu14_gram_1","Which connector acknowledges a difficulty while introducing a surprising result?","The team had little practice. ___, it set a new record.","Nevertheless","Consequently","For instance","In particular","The new record goes against the expectation set by the first sentence."],
    ["pu14_gram_1","Which opening keeps the contrast between effort and result?","___ the panels were cleaned twice, their output barely changed.","Even though","As soon as","Because","Whenever","Choose the expression that signals an unexpected result."],
    ["pu14_gram_2","Which ending keeps the three actions parallel?","The editor asked us to check dates, verify names and ___.","correct errors","correcting errors","errors corrected","the correction of errors","Match the form of check and verify."],
    ["pu14_comp_1","What is the main purpose of this notice?","The footbridge closes at dusk for repairs. Walkers should follow the marked route along the river until work ends Friday.","Give a temporary route during repairs","Persuade readers to fund a new bridge","Describe a permanent river crossing","Explain how workers replace the boards","Look for the action the reader should take and the time limit."],
    ["pu14_comp_2","Which statement interprets the figures instead of copying a value?","The shop served 40 people on Monday and 80 on Tuesday.","Traffic doubled in one day.","Monday brought 40 people.","Tuesday brought 80 people.","Prices were lower on Tuesday.","Explain what changed between the two numbers without inventing a cause.","Compare the quantities to describe a pattern. A pattern alone does not explain why it happened.","interpret"],
    ["pu15_morph_1","What does irreversible mean when describing a change?","ir + reverse + ible","Unable to be undone","Likely to occur twice","Simple to carry out","Already partly reversed","Combine a negative prefix with the meaning of reverse and able."],
    ["pu15_morph_2","Which evidence would independently corroborate an account of a road closure?","A driver says the street was blocked at noon.","A time-stamped photo by a shopkeeper","A second telling by the same driver","A repost of the original statement","A map of the usual route to town","Look for another source with direct evidence of the event."],
    ["pu15_gram_1","What punctuation belongs on either side of therefore?","The path flooded ___ therefore ___ we took the ridge.","Semicolon then comma","Comma then semicolon","Comma then comma","Colon then semicolon","Each side is a full clause. Set off the transition after the stronger break."],
    ["pu15_gram_2","Choose the most concise sentence that preserves the full meaning.","All eight of the samples were examined on two separate occasions.","All eight samples were examined twice.","Some samples were examined twice.","Eight samples were examined on one day.","All eight of the samples were examined two times.","Keep both numbers while removing needless words."],
    ["pu15_comp_1","Which test best supports a claim that a shade lowers classroom temperature?","One room received a new shade this week.","Compare readings at matched times and weather with and without it.","Ask the teacher how many students sit near the shaded window.","Compare a cool morning with a hot afternoon in the same room.","Count how often the shade is opened during a normal school day.","Measure the claimed outcome and control other changes."],
    ["pu15_comp_2","Which statement reports empirical evidence?","A class is comparing two fabrics.","The first fabric absorbed 12 grams of water.","The first fabric should feel more comfortable.","The second fabric looks like a better choice.","The second fabric might last longer outdoors.","Choose a result from an observation or measurement."],
    ["pu16_morph_1","Which action is a synthesis?","Two teams studied heat in the same city.","Combining both reports into one explanation","Listing the authors of the two reports","Copying the first paragraph of each report","Choosing one report and ignoring the other","The word part syn signals bringing things together."],
    ["pu16_morph_2","What is one practical implication of this forecast?","Heavy snow will close the pass during the delivery window.","Drivers may need another route.","The pass is always closed in winter.","The forecast was made too late.","Deliveries caused the road closure.","Look for a possible consequence of the forecast."],
    ["pu16_gram_1","Choose the opening that can introduce this list with a colon.","___ water, fuel and spare tools.","We checked three supplies:","The supplies we checked were:","Our inventory consisted of:","At the depot we checked:","A complete statement comes before the colon introducing a list."],
    ["pu16_gram_2","Which claim stays within the evidence?","Eight volunteers tried a new schedule. Six reported better sleep after one week. There was no comparison group.","Most of these volunteers reported sleeping better.","The schedule improves sleep for all adults.","The schedule caused lasting changes in sleep.","Every volunteer slept longer under this schedule.","Keep the sample, source and time span in view. Avoid assigning a cause."],
    ["pu16_comp_1","Which conclusion uses both reports?","A town survey found strong interest in weekend classes. A building report found only two rooms available on Saturdays.","Demand is high but Saturday space is limited.","Weekend interest is low and many rooms are free.","The survey shows that two rooms will be enough.","The building report explains why people enroll.","Keep the finding about interest and the constraint about space."],
    ["pu16_comp_2","Which set gives criteria for judging a design?","A class needs a bridge model it can test.","Cost, load capacity and span","Names of the three designers","The date and place of the meeting","A list of available team members","Identify features that can be used to evaluate the finished design."],
  ];

  // Revisit a known word in an unseen context. A new word from the same
  // list would not answer the teacher's original question.
  var REVIEW_SENTENCES = {
    the: ["Please set ___ plate on this mat."],
    to: ["We want ___ help."],
    of: ["I had a cup ___ milk."],
    is: ["The bus ___ red."],
    my: ["I put on ___ hat."],
    was: ["Last night it ___ cold."],
    for: ["I baked this cake just ___ you.","far","form","fun"],
    you: ["Can ___ help me?"],
    said: ["Dad ___ it was late."],
    are: ["The cats ___ asleep."],
    they: ["When will ___ come home?"],
    from: ["A letter arrived ___ my aunt.","free","frog","form"],
    have: ["Do you ___ any pencils?","hat","gave","hive"],
    one: ["I need just ___ more cup."],
    what: ["___ color is your coat?","that","want","when"],
    come: ["Please ___ sit by me."],
    does: ["How ___ a lock work?"],
    done: ["I am ___ with my work."],
    some: ["We saved ___ cake for later."],
    were: ["They ___ here yesterday."],
    there: ["Put the box over ___."],
    where: ["___ is the dog hiding? Look under the bed.","wear","were","there"],
    could: ["I wish I ___ fly."],
    would: ["If I had a bell, I ___ ring it."],
    should: ["What ___ we do if the lights go out?"],
    which: ["Tell me ___ bus goes to the park."],
    their: ["The kids put away ___ books."],
    both: ["The twins ___ like to swim."],
    other: ["One shoe fits but the ___ is tight."],
    many: ["How ___ cups do we need?"],
    every: ["The dog ran to us ___ time we called."],
    water: ["Pour clean ___ into the bowl."],
    friend: ["I invited my best ___ to play.","find","front","fried"],
    front: ["The driver sat at the ___ of the bus."],
    bring: ["Please ___ a towel to the pool."],
    plant: ["We will ___ a seed in this pot."],
    trust: ["I ___ you to keep my secret."],
    world: ["We drew a map of the ___."],
    great: ["The bell made a ___ deal of noise."],
    small: ["The hole is too ___ for the box.","smile","stall","smell"],
    change: ["Wet socks? Please ___ into dry ones."],
    place: ["Save a ___ for me in line."],
    write: ["Please ___ your name on the card."],
    whole: ["She ate the ___ apple, even the skin."],
    move: ["We need to ___ the chair out of the way."],
    prove: ["Can you ___ your answer is correct?"],
    because: ["I took a coat ___ the wind was cold.","below","beside","become"],
    before: ["Line up ___ the bell rings."],
    through: ["The train went ___ a long tunnel."],
    thought: ["I ___ the gate was locked, but it was open."],
    though: ["Even ___ the rain stopped, we stayed inside."],
    enough: ["There is ___ soup for everyone."],
    heart: ["After running, I could feel my ___ beating."],
    earth: ["They dug a hole in the soft ___."],
    ocean: ["The boat crossed the ___ in ten days."],
    people: ["A hundred ___ gathered to vote.","paper","pebble","purple"],
    answer: ["Can you ___ the last question?"],
    island: ["Water surrounds the entire ___."],
    listen: ["Please ___ to the sound of the rain."],
    castle: ["A moat surrounded the old stone ___."],
    science: ["We tested soil samples in ___ class."],
    rhythm: ["The drummer tapped a steady ___."],
    minute: ["There are sixty seconds in one ___."],
    certain: ["I am ___ the box is empty. I checked twice."],
    different: ["The two keys open ___ doors."],
    important: ["It is ___ to wear a helmet."],
    separate: ["Keep the two liquids in ___ jars.","separately","sentence","service"],
    calendar: ["Find the last Friday of May on the ___."],
    continue: ["After a short break, we will ___ the hike."],
    describe: ["Use three details to ___ the scene.","destroy","decide","divide"],
    material: ["This fabric is a strong ___ for tents.","memorial","manual","meadow"],
    schedule: ["The train ___ lists all departure times."],
    evidence: ["Which detail provides ___ for the claim?"],
    analyze: ["We will ___ the data to find a pattern."],
    contrast: ["Compare the poems and ___ their endings."],
    structure: ["The frame gives the tent its ___."],
    conclusion: ["What ___ follows from the results?"],
    perspective: ["Retell the event from a witness’s ___."],
    environment: ["Fish need an ___ with enough oxygen."],
    phenomenon: ["A rainbow is a natural ___ we can observe."],
    nap: ["I fell asleep for a short ___ before lunch.","trip","walk","meal"],
    damp: ["The towel is still a bit ___. Let it dry.","warm","soft","flat"],
    grin: ["I saw his wide ___ when he heard the joke.","chin","belt","coat"],
    tug: ["To ring the bell, give the rope a quick ___.","look","nod","nap"],
    dim: ["The light was too ___ to read by.","loud","fast","wet"],
    hut: ["We slept in a tiny ___ made of mud and grass.","log","jar","bag"],
    pal: ["I play tag with my best ___.","pen","pot","hat"],
    sob: ["She was so sad she began to ___ into her sleeve.","skip","grin","clap"],
    jog: ["We ___ at an easy running pace, saving energy for later.","sit","dig","nap"],
    lid: ["Put the ___ on the jar to keep the jam fresh.","leg","lip","log"],
    snug: ["The thick quilt kept us warm and ___.","sore","tired","cold"],
    dash: ["We had to ___ to catch the bus before it left.","rest","sit","wait"],
    glum: ["He looked sad and ___ when the picnic was canceled.","proud","brave","glad"],
    mend: ["A needle and thread will help me ___ this rip.","sell","open","hide"],
    brisk: ["The ___ fall air felt cool and fresh on my face.","stale","hot","humid"],
    gulp: ["In one big ___, she swallowed the last of the water.","bite","splash","jump"],
    plump: ["The round, ___ berries were full of juice.","flat","thin","dry"],
    tilt: ["If you ___ the bowl a little, the water runs out.","fill","seal","dry"],
    yelp: ["The pup let out a sharp ___ when it was startled.","wink","leap","sniff"],
    drift: ["The wind made the empty raft ___ away slowly.","dive","race","climb"],
    chomp: ["Hear the horse ___ down on a crunchy apple.","gaze","lick","smell"],
    stash: ["Where did the squirrel ___ its nuts for winter?","grow","count","chew"],
    brag: ["I won, but I will not ___ about how great I am.","whine","worry","ask"],
    clash: ["The metal pans hit each other with a loud ___.","whisper","sigh","rustle"],
    drench: ["One big wave can ___ you from head to toe.","dry","shade","warm"],
    flock: ["A ___ of birds flew in a V overhead.","herd","school","pack"],
    glint: ["I saw a tiny ___ of light on the metal ring.","loop","drop","mark"],
    prank: ["Hiding a toy bug in my shoe was a silly ___.","rule","planter","skill"],
    shrub: ["The nest is in a low, leafy ___ by the fence.","step","brick","path"],
    thrift: ["Reusing scraps to save money shows ___.","speed","haste","luck"],
    glaze: ["The baker brushed a thin sweet ___ over each bun.","grain","slice","crumb"],
    stride: ["The tall runner crossed the gap in one long ___.","pause","turn","breath"],
    brave: ["Even though she was scared, she was ___ enough to speak.","shy","late","quiet"],
    crave: ["After a long dry hike, I ___ a cold drink.","fold","skip","pour"],
    doze: ["On the warm bus I began to ___ until a bump woke me.","hide","sing","write"],
    fume: ["The unfair call made the coach ___ with anger.","cheer","smile","dance"],
    glide: ["The kite can ___ smoothly through the air.","stumble","crawl","stop"],
    probe: ["Scientists will ___ deeper to find the cause.","rest","drift","wait"],
    scale: ["Place the bag on a ___ to find its weight.","chair","shelf","bench"],
    trace: ["With thin paper over the map, ___ the path with a pencil.","erase","forget","cover"],
    gleam: ["After polishing, the silver began to ___ in the light.","fade","bend","crack"],
    boast: ["He likes to ___ that nobody can beat him.","doubt","hide","forget"],
    faint: ["The sound was so ___ that I could barely hear it.","harsh","deep","loud"],
    hoist: ["Pull the rope to ___ the flag to the top of the pole.","fold","lower","hide"],
    loom: ["Through the mist a huge ship began to ___ above us.","shrink","sink","fade"],
    roam: ["The horses ___ freely across the open land.","stand","sleep","wait"],
    scout: ["Go ahead and ___ the trail for a safe crossing.","block","flood","build"],
    strain: ["Trying to lift too much can ___ your back.","rest","cool","protect"],
    treaty: ["The countries signed a peace ___ to end the war.","speech","map","notice"],
    yield: ["One apple tree can ___ several baskets of fruit.","carry","buy","cost"],
    scarce: ["Fresh food was ___, so each family got only one apple.","plentiful","cheap","ripe"],
    sturdy: ["We need a ___ shelf that will hold these heavy books.","fragile","narrow","loose"],
    swerve: ["The rider had to ___ sharply to miss the hole.","park","brake","wait"],
    urgent: ["The message said to act now. It was ___.","ordinary","optional","outdated"],
    verge: ["The cup was on the ___ of falling off the table.","base","bottom","center"],
    orbit: ["A satellite can ___ Earth for years.","cross","touch","enter"],
    harbor: ["The boats tied up in a sheltered ___ to escape the waves.","trail","field","valley"],
    marsh: ["Reeds grow in this wet, muddy ___ near the river.","cliff","hill","desert"],
    perch: ["The top branch makes a good ___ for an owl to rest on.","pond","path","nestling"],
    spurt: ["With a sudden ___ of speed, the runner took the lead.","loss","drop","lack"],
    cautious: ["He was ___ and tested each step before crossing.","careless","reckless","eager"],
    loyal: ["A ___ friend stands by you when things get tough.","distant","casual","timid"],
    moist: ["Keep the soil slightly ___ by adding a little water.","dry","solid","empty"],
    brawl: ["The argument turned into a noisy ___ with people throwing punches.","race","debate","game"],
    flaw: ["A small crack was the only ___ in the otherwise perfect vase.","pattern","color","shape"],
    drought: ["After months without rain, the ___ dried up the lake.","flood","mist","tide"],
    shroud: ["Thick fog can ___ a tower until it disappears from view.","reveal","light","frame"],
    poise: ["The dancer kept her ___ on the narrow beam, calm and steady.","distance","promise","ticket"],
    launch: ["The team will ___ the rocket into space at dawn.","recover","weigh","assemble"],
    boundless: ["The puppy seemed to have ___ energy. It never grew tired.","limited","fading","uneven"],
    gentle: ["Use a ___ touch so the tiny pet feels safe.","rough","sudden","sharp"],
    civic: ["Voting in a town election is a ___ responsibility.","private","family","business"],
    pledge: ["We made a ___ to clean the park every week and keep our promise.","poster","guess","list"],
    sketch: ["Make a quick ___ in pencil before painting the portrait.","speech","copybook","sample"],
    gnaw: ["Rabbits ___ on hard twigs to wear down their teeth.","rest","hop","sit"],
    knack: ["Jo has a ___ for fixing radios without any training.","tool","manual","plan"],
    wrestle: ["The team had to ___ with a difficult problem for hours.","dance","rest","travel"],
    fragile: ["Pack the ___ cups carefully because they break easily.","durable","heavy","empty"],
    century: ["The clock is a ___ old. It was built a hundred years ago.","decade","season","generation"],
    dodge: ["To ___ the ball, jump out of its way.","catch","throw","hold"],
    abundant: ["The harvest was so ___ that every family had extra food.","modest","limited","uncertain"],
    adapt: ["To ___ to winter, some animals grow thicker coats.","return","object","listen"],
    clarify: ["Could you ___ that confusing sentence by giving an example?","repeat","hide","copy"],
    collaborate: ["The two groups will ___ to create a single shared report.","compete","separate","withdraw"],
    conserve: ["Turn off unused lights to ___ energy.","produce","waste","measure"],
    diligent: ["Our ___ editor carefully checked every line twice.","careless","impatient","absent"],
    erode: ["Over the years, waves ___ the cliff by wearing away rock.","raise","build","shelter"],
    habitat: ["This wet forest is the natural ___ of the frog.","enemy","diet","season"],
    observe: ["Use binoculars to ___ the birds without disturbing them.","feed","catch","scatter"],
    reliable: ["The clock is ___. It has kept perfect time for years.","decorative","expensive","unpredictable"],
    audible: ["The music was barely ___ above the noise of traffic.","visible","portable","familiar"],
    chronicle: ["The book is a ___ of events arranged by date.","prediction","diagram","sample"],
    contradict: ["The two reports ___ each other. One says yes and the other says no.","confirm","support","repeat"],
    extract: ["A tool helped us ___ a splinter from the wood.","insert","hide","measure"],
    inscribe: ["We will ___ the date into the stone with a chisel.","erase","read","estimate"],
    portable: ["The device is light and folds into a bag. It is ___.","permanent","stationary","fragile"],
    predictable: ["The same event occurs at noon every day, making its timing ___.","uncertain","irregular","random"],
    revise: ["After feedback, I will ___ my draft to strengthen the ending.","submit","discard","print"],
    telegraph: ["Operators sent coded messages over wires using a ___.","telescope","typewriter","thermometer"],
    unanimous: ["Every member voted yes. The decision was ___.","divided","disputed","delayed"],
  };

  // The review is a different sentence. Keep the new words and picture
  // together. Its model is revealed only after a reader asks for support.
  var reviewScene = {
    of: 'milk', is: 'bus', my: 'hat', for: 'cake', are: 'cat',
    come: 'sit', does: 'lock', one: 'cup', what: 'coat', some: 'cake',
    there: 'box', where: 'bed', would: 'bell', which: 'bus', their: 'book',
    both: 'swim', other: 'shoe', many: 'cup', every: 'dog', water: 'water',
    friend: 'friend', front: 'bus', bring: 'swim', plant: 'plant', trust: 'friend',
    world: 'world', great: 'bell', small: 'box', change: 'sock', write: 'pen',
    whole: 'apple', move: 'chair', before: 'bell', through: 'train', thought: 'gate',
    though: 'rain', enough: 'soup', heart: 'heart', earth: 'soil', ocean: 'boat',
    island: 'island', listen: 'rain', castle: 'castle', science: 'soil', minute: 'clock',
    certain: 'box', important: 'helmet', calendar: 'calendar', continue: 'path', schedule: 'train',
    structure: 'tent', environment: 'fish'
  };
  var reviewClue = {
    the: 'Say the words “the plate” together. Listen to the quick vowel before plate.',
    to: 'Read the two words “to help” together. Notice the vowel at the end of to.',
    there: 'There tells us where to put the box. Notice how there ends.',
    their: 'Their shows who the books belong to. Look at the spelling at the end.',
    separate: 'Here separate means kept apart. Look for both a letters.',
    contrast: 'Here contrast asks you to tell how the two endings differ. Notice the first part of the word.',
    world: 'World means the place we all live. Listen to the vowel and r together.',
    different: 'The keys open two doors. Notice the two f letters in different.'
  };

  function wordReview(it) {
    if (!it || !['deep_fluency', 'deep_vocab'].includes(it.source)) return null;
    var key = it.targetWord, spec = REVIEW_SENTENCES[key];
    if (!Array.isArray(spec)) return null;
    var distractors = spec.length > 1 ? spec.slice(1) : it.choices.filter(function (v) { return v !== key; });
    var context = it.source === 'deep_fluency' && Object.prototype.hasOwnProperty.call(reviewClue, key) && reviewClue[key];
    var ready = newExample('recheck_' + it.id, it, [
      'Read the new sentence. Which word fits?', spec[0], key,
      distractors[0], distractors[1], distractors[2],
      it.source === 'deep_vocab' ? 'Look for a word meaning ' + it.choices[it.answer] + '.' : context || it.guidedHint,
      it.source === 'deep_vocab' ? 'In the first sentence, ' + key + ' meant ' + it.choices[it.answer] + '. Try that meaning here.' : context || it.microLesson.ruleBody,
      key
    ]);
    ready.originalId = it.id;
    if (it.source === 'deep_fluency') {
      ready.heartPart = it.heartPart;
      ready.heartSound = it.heartSound;
      ready.sentencePicture = Object.prototype.hasOwnProperty.call(reviewScene, key) ? reviewScene[key] : '';
      ready.microLesson.workedExamples = [{ word: key, breakdown: key.replace(it.heartPart, '[' + it.heartPart + ']'), cue: ready.guidedHint }];
    }
    if (it.fluencyTargetMs) ready.fluencyTargetMs = it.fluencyTargetMs;
    return ready;
  }

  function matchedReviews(step, skillCode, pool) {
    var byId = Object.create(null), counts = Object.create(null), out = [];
    (pool || []).forEach(function (it) {
      if (it && it.step === step && it.skillCode === skillCode) byId[it.id] = it;
    });
    Object.keys(byId).forEach(function (id) {
      var variant = wordReview(byId[id]);
      if (variant) out.push(variant);
    });
    REVIEW_ROWS.forEach(function (row) {
      var id = row[0], original = byId[id];
      if (!original) return;
      counts[id] = (counts[id] || 0) + 1;
      var it = newExample('recheck_' + id + '_' + counts[id], original, row.slice(1));
      it.originalId = id;
      out.push(it);
    });
    return out;
  }

  // Independent alternatives stay out of placement and worked examples. Each
  // references the exact skill it checks and keeps its own sentence and hint.
  var EXTENSIONS = [
    ['s3_08', 'Where did the cat sit?', 'A cat ran up. It sat on a mat in a hut.', 'On a mat', 'On a log', 'On a bed', 'On a rug', 'Find the word just after “sat on a”.'],
    ['s3_09', 'What did Pam do first?', 'Pam fed a pet. Pam got a bag. Pam ran.', 'Fed a pet', 'Got a bag', 'Ran', 'Had a nap', 'Read the first sentence again.'],
    ['s4_reading_detail_0', 'Who got the red dish?', 'Chad has a shop. Beth got a red dish. Kim got a fish. Rick got a ship.', 'Beth', 'Chad', 'Rick', 'Kim', 'Find dish. Look back to see who got it.'],
    ['s4_reading_detail_1', 'What did Josh put in the box?', 'Josh had a shell and a chip. The chip fell in the sand. Josh put the shell in a box.', 'A shell', 'A chip', 'A fish', 'Some sand', 'Read the last sentence again.'],
    ['s5_08', 'Why did Glen stop?', 'Glen ran on the track. A strap on his bag split, so he had to stop and fix it.', 'His strap split.', 'His leg hurt.', 'The track was wet.', 'His bag got lost.', 'Look just before the word “so”.'],
    ['s5_09', 'Which plant was next to the steps?', 'Fran put a plum tree near the pond and a mint plant next to the steps. She left the grass by the fence.', 'Mint', 'Plum', 'Grass', 'Flax', 'Look for the words “next to”.'],
    ['s6_09', 'Which title fits both sentences?', 'Jade set a plate by each seat. She put a cup and a fork by each plate.', 'Setting the table', 'Choosing a plate', 'Fixing a chair', 'Sharing a snack', 'Which job includes both plates and cups?'],
    ['s6_10', 'Why might the dog be by the gate?', 'At five, the same blue van came up the lane. The dog ran to the gate with a ball as Mike got out.', 'It wanted to play.', 'It needed a drink.', 'It hid from the van.', 'It had lost its ball.', 'What could a dog do with Mike and a ball?'],
    ['s7_09', 'What caused the delay?', 'The crew was ready at noon. A thick fog hid the coast, so the boat stayed at the dock until three.', 'Poor visibility', 'A missing crew', 'A damaged boat', 'A high tide', 'Ask why the boat could not leave at noon.'],
    ['s7_10', 'What did the team measure?', 'The team set a pail under each spout. After the storm they measured how deep the rainwater was in each pail.', 'Water depth', 'Storm length', 'Spout height', 'Number of pails', 'Look for the words “how deep”.'],
    ['s8_09', 'Which fact shows that the owl was feeding?', 'We waited by the barn. An owl flew low. It swallowed a mouse, then flew to a post.', 'It swallowed a mouse.', 'It flew near the ground.', 'We waited by the barn.', 'It landed on a post.', 'Feeding means eating. Find an action that shows this.'],
    ['s8_10', 'Which summary keeps the main events?', 'A storm tore the sail. The crew rowed to shore and patched the tear. By noon the boat was back on the lake.', 'The crew fixed the sail and returned.', 'The crew tried to find a lost oar.', 'The crew stayed ashore all day.', 'The crew planned a trip before noon.', 'Include the damage and what happened after it.'],
    ['s9_09', 'How were the trips alike?', 'The morning group rode bikes to the lookout. The sunset group walked there. Both groups used the river trail.', 'They took the same trail.', 'They went at the same time.', 'They walked to the lookout.', 'They used the same bikes.', 'Read the sentence that begins with “Both”.'],
    ['s9_10', 'Which idea fits the entire notice?', 'The shelter needs blankets for the kennels. It also needs towels for wet dogs and dishes for water.', 'Supplies for a shelter', 'How to wash wet dogs', 'Water for one kennel', 'Caring for a blanket', 'Find the one idea that includes every request.'],
    ['s10_09', 'Which fact supports the claim that the update saved time?', 'The new catalog used larger print. Searches took 20 seconds instead of 50. Most users liked the colors.', 'Search time fell by 30 seconds.', 'The letters became easier to read.', 'Readers commented on the colors.', 'The catalog had a new design.', 'Look for a comparison of durations.'],
    ['s10_10', 'How does the writer organize the information?', 'The soil washed down the slope. To keep it in place, residents planted grasses with deep roots.', 'Problem and solution', 'Two competing opinions', 'Steps in a planting guide', 'Two places compared', 'What went wrong, and what did the residents do about it?'],
    ['pu11_morph_1', 'Which word means to calculate again?', 'A new price meant we had to ___ the total.', 'recalculate', 'miscalculate', 'calculation', 'calculator', 'Use the prefix that means again.'],
    ['pu11_gram_2', 'Where should the comma go after the opening clause?', 'When the doors open the first group will enter.', 'After open', 'After doors', 'After group', 'After first', 'Find the end of the part that tells when.'],
    ['pu11_comp_1', 'Which headline covers the news?', 'The pool will open an hour earlier on weekdays. On Saturdays it will stay open until nine.', 'Pool adds hours', 'Pool adds classes', 'Pool opens on Sundays', 'Pool closes early', 'What changes on weekdays and on Saturday?'],
    ['pu11_comp_2', 'What does scarce mean here?', 'Seats were scarce. Only two remained for the entire class.', 'Hard to find', 'Hard to move', 'Easy to spot', 'Easy to book', 'Compare the number of seats with the size of a class.'],
    ['pu12_morph_1', 'Which word has a root meaning pull?', 'The tractor pulls a plow. Which word uses that same root?', 'attract', 'transmit', 'transport', 'attach', 'Look for tract in the word.'],
    ['pu12_gram_2', 'Which transition signals the contrast?', 'The two bridges look alike. ___, they support very different loads.', 'However', 'Therefore', 'For example', 'In addition', 'One idea is about sameness, the other about a difference.'],
    ['pu12_comp_1', 'Which detail supports the claim that the event was accessible without a car?', 'The hall sits beside a train stop. The show ended at eight. The nearest lot charged a fee. Admission was free.', 'A train stops nearby.', 'The event ended at eight.', 'Parking had a fee.', 'Entry was free.', 'Find another way to reach the hall.'],
    ['pu12_comp_2', 'Which word most precisely describes the change?', 'The temperature went from 15 to 14 degrees over two hours.', 'dipped', 'plunged', 'soared', 'stabilized', 'Notice both the direction and the small size of the change.'],
    ['pu13_gram_1', 'Which connector makes the first clause the reason for the second?', '___ our only printer jammed, we handed in written notes.', 'Because', 'Although', 'Whenever', 'Unless', 'Supply a word that answers why.'],
    ['pu13_gram_2', 'Who should come immediately after the comma?', 'Studying the weather radar, ___', 'the pilot saw a storm.', 'a storm appeared nearby.', 'the plane began to shake.', 'a warning sounded twice.', 'Who can study radar?'],
    ['pu13_comp_1', 'What is the best inference about the floor?', 'At the entrance, a custodian put up a caution sign. Wet footprints stretched from the door to the stairs.', 'It may be slippery.', 'It was just replaced.', 'It needs fresh paint.', 'It is closed for repairs.', 'Connect a safety warning with the wet footprints.'],
    ['pu13_comp_2', 'Which action shows resilience?', 'After losing their first two matches, four players responded in different ways.', 'Training and trying again', 'Ignoring the next practice', 'Leaving the team for good', 'Refusing to play again', 'A resilient person recovers after a setback.'],
    ['pu14_morph_1', 'Which word names the quality of being active?', 'Use the suffix that changes active into a noun.', 'activity', 'activate', 'actively', 'inactive', 'The suffix -ity can name a quality.'],
    ['pu14_gram_2', 'Which phrase finishes a parallel list?', 'The job involves testing samples, labeling tubes and ___.', 'recording results', 'to record results', 'a record of results', 'results are recorded', 'Match the -ing form of both earlier actions.'],
    ['pu14_comp_1', 'What is the main purpose of the message?', 'Ask the board to restore the evening route. Sign the petition by Friday so night workers can travel safely.', 'To urge action', 'To explain a delay', 'To outline a timetable', 'To compare transit fares', 'Look at what the opening verbs ask you to do.'],
    ['pu14_comp_2', 'Which action best illustrates interpreting data?', 'The team has recorded soil temperatures for six weeks.', 'Explaining a trend', 'Copying the readings', 'Sorting by test date', 'Storing the charts', 'An interpretation explains what the numbers mean.'],
    ['pu15_morph_1', 'Which analysis keeps the base equal between a negative prefix and a noun suffix?', 'inequality', 'in- + equal + -ity', 'ine- + qual + -ity', 'ine- + quali + -ty', 'inequ- + al + -ity', 'Keep the base equal intact.'],
    ['pu15_gram_2', 'Which revision keeps the meaning with the fewest unnecessary words?', 'At this point in time, the grant is under review.', 'The grant is under review.', 'The grant has been approved.', 'The grant is now under review at present.', 'The review will start tomorrow.', 'Keep the timing and remove redundancy.'],
    ['pu15_comp_1', 'What weakens the claim?', 'A coach asked only the starting players about longer practices. She concluded that every player wanted extra time.', 'Some players had no voice.', 'The question was about time.', 'The answers came from players.', 'The coach knew the starters.', 'Compare the people asked with the people named in the claim.'],
    ['pu15_comp_2', 'Which source provides empirical evidence of a quieter room?', 'A sound panel was added to one classroom.', 'Sound readings before and after', 'A prediction from the installer', 'A sketch of the proposed design', 'A theory about sound absorption', 'Look for observations or measurements.'],
    ['pu16_gram_1', 'Which punctuation introduces the list after a complete clause?', 'We measured two factors ___ light and temperature.', 'A colon', 'A comma', 'An apostrophe', 'A semicolon', 'The list explains what the complete clause names.'],
    ['pu16_gram_2', 'Which conclusion stays within the evidence?', 'In one trial, six of ten seeds sprouted in shade.', 'Some seeds sprouted in this trial.', 'Shade always speeds germination.', 'All seeds need shade to sprout.', 'These seeds never grow in sunlight.', 'Limit the claim to this group and trial.'],
    ['pu16_comp_1', 'Which statement reconciles the two reports?', 'Report A says weekend visits rose by 60. Report B says total visits were unchanged. Both compare the same two weeks.', 'Weekday visits fell by 60.', 'Weekday visits rose by 60.', 'Total visits doubled that week.', 'Weekend visits stayed the same.', 'If the total stays fixed, what offsets a weekend increase?'],
    ['pu16_comp_2', 'Which detail identifies a selection criterion?', 'Judges score designs on durability. They meet on Thursday and announce results on Friday.', 'Resistance to wear', 'The day judges meet', 'The date of the results', 'The number of judges', 'A criterion is a standard used to judge quality.']
  ];
  function schoolAlternates(step, pool) {
    var items = Object.create(null), out = [];
    pool.forEach(function (it) { if (it.step === step) items[it.id] = it; });
    EXTENSIONS.forEach(function (row) {
      var source = items[row[0]], id = 'extend_' + row[0];
      if (source && !items[id]) out.push(newExample(id, source, row.slice(1)));
    });
    return out;
  }

  function getSchoolItems(step) {
    return SCHOOL_ITEMS.filter(function (it) { return it.step === Number(step); });
  }

  function getMilestone(step) {
    var n = Math.max(1, Math.min(MILESTONES.length, Math.round(Number(step) || 1)));
    return MILESTONES[n - 1] || MILESTONES[0];
  }

  function getItemsForStep(step) {
    var n = Math.round(Number(step) || 1);
    return ITEMS.filter(function (it) { return it.step === n; });
  }

  function getItemById(id) {
    for (var i = 0; i < ITEMS.length; i += 1) {
      if (ITEMS[i].id === id) return ITEMS[i];
    }
    return null;
  }

  // Use the actual order of presentation, including steps skipped by the
  // staircase. A stable choice ID survives a different visual position.
  function preparePlacementItem(question, seed, offset) {
    if (!question || question.choices.length !== 4) return null;
    var block = Math.floor(offset / 4);
    var base = 'pathway-3/' + seed + '/';
    var slot = blockPosition(base + block, offset % 4, 4, 4, 0);
    var order = [0, 1, 2, 3].filter(function (n) { return n !== question.answer; });
    for (var i = order.length - 1; i > 0; i--) {
      var j = positionSeed(base + question.id + '/' + i) % (i + 1);
      var t = order[i]; order[i] = order[j]; order[j] = t;
    }
    order.splice(slot, 0, question.answer);
    var ids = order.map(function (original) { return question.id + ':' + original; });
    return Object.assign({}, question, {
      formVersion: 'pathway-3',
      answer: slot, optionIds: ids, targetId: ids[slot],
      choices: order.map(function (n) { return question.choices[n]; }),
    });
  }

  function getPlacementItemsForStep(step) {
    var n = Math.round(Number(step) || 1);
    if (n >= 11) {
      var pu = root && root.AlloReadingPathwayPowerUp;
      if (!pu && typeof require === 'function') {
        try { pu = require('./packets_pathway_powerup.js'); } catch (_) {}
      }
      if (pu && typeof pu.getPlacementItemsForStep === 'function') {
        return pu.getPlacementItemsForStep(n);
      }
    }
    return PLACEMENT_ITEMS.filter(function (it) { return it.step === n; });
  }

  // Each five-minute lesson uses a separate exit question. Teacher keys stay
  // off the printable sheet and are never added to a student's results.
  function lesson(studio, goal, model, first, second, exit, key, words) {
    return { studio: studio, goal: goal, model: model, together: [first, second],
      exit: exit, key: key, words: words ? words.split(' ') : [] };
  }

  var TEACHER_LESSONS = {
    parts: lesson('sentence', 'Use a word’s job in a sentence to identify its part of speech.',
      '“The quiet dog walks quietly.” Quiet describes the dog. Quietly tells how the dog walks. I find what each word describes.',
      'Read “A bright light shines brightly.” Which word describes light? Which describes shines?',
      'Compare “We plan a trip” and “We made a plan.” Which plan is an action?',
      'In “The careful artist paints slowly,” identify the word that describes the artist and the word that describes the action.',
      'Careful is an adjective describing artist. Slowly is an adverb describing paints.'),
    tense: lesson('sentence', 'Match verb forms to the time of each action.',
      '“Last night I walked home and open the gate.” Last night places both events in the past. I change open to opened.',
      'Read “We planted seeds and water them yesterday.” Mark the time clue and repair the second verb.',
      'Change the sentence to describe a regular habit. Start with “Every week.”',
      'Revise “Last week we build a shelter and tested it.” Explain the two verb forms.',
      '“Last week we built a shelter and tested it.” Both events happened in the past. Built is the irregular past of build.'),
    participle: lesson('sentence', 'Choose the past participle that follows have, has or had.',
      '“We have seen the play.” Saw works in “we saw,” but after have I use seen. I say both sentences to check.',
      'Compare “They wrote a letter” and “They have written a letter.” Underline the helping verb.',
      'Change “She took the bus” to a sentence beginning “She has …”.',
      'Choose the form in “They had (went / gone) home before the rain.” What happened first?',
      'Had gone. They went home before the rain. Gone follows had.'),
    pronoun: lesson('sentence', 'Make it clear which person or thing a pronoun means.',
      '“Ari told Lee that he won.” I cannot tell who won. If Lee won, I write “Ari told Lee about Lee’s win.”',
      'Read “The bowl hit the table and it cracked.” Name two things that might have cracked.',
      'Rewrite the sentence so a reader knows the bowl cracked.',
      'Revise “The coach thanked the captain because she helped” so the captain clearly did the helping.',
      '“The coach thanked the captain for the captain’s help.” Accept any clear revision, such as “The captain helped, so the coach thanked her.”'),
    caseForm: lesson('sentence', 'Choose a pronoun by its job in a sentence.',
      '“They sent a note to Jo and me.” I remove Jo and hear “to me.” The pronoun is the object of to.',
      'Try “Lee and (I / me) took the train.” Cover Lee and choose the subject.',
      'Compare “for us” and “we waited.” Which pronoun follows a preposition?',
      'Choose the pronoun in “The librarian saved seats for Alex and (I / me).” Show your check.',
      'For me. Me is the object of for.'),
    commas: lesson('sentence', 'Use commas to show where an extra or opening phrase ends.',
      '“The bridge, built in May, is open.” I lift out built in May. A full sentence remains. Two commas mark the extra detail.',
      'Read “Our guide Mia, a local artist, led the tour.” Read it again without the extra description.',
      'Move “after the show ended” to the start of “We left after the show ended.” Mark the end of the opening clause.',
      'Add commas in “The moon bright against the sky lit the path.” Check by removing the description.',
      '“The moon, bright against the sky, lit the path.” Both sides of the extra phrase need punctuation.'),
    joining: lesson('sentence', 'Join two complete thoughts without running them together.',
      '“The train arrived, we boarded.” Each part could stand alone. I add a joining word. “The train arrived, and we boarded.”',
      'Find both complete thoughts in “The shop closed, but the lights stayed on.” What does but signal?',
      'Join “I was early” and “I waited” with a comma and so.',
      'Repair “The clouds cleared, we saw the stars” in two ways.',
      'Use a period between the clauses and capitalize We, or add and after the comma. Accept another grammatical join.'),
    possession: lesson('sentence', 'Use an apostrophe to show ownership or a missing letter.',
      '“The bird’s nest” belongs to one bird. “The birds’ nests” belong to several birds. I find the owner before placing the apostrophe.',
      'How would you write the bags belonging to two students? Mark the plural word first.',
      'Read “It’s in its box.” Which word expands to it is? Which shows possession?',
      'Write a phrase for the collars belonging to three dogs.',
      'The dogs’ collars. The apostrophe follows the plural s.'),
    hyphen: lesson('sentence', 'Link words that act together before a noun.',
      '“A ten-minute walk” describes the walk with a number and a unit. I connect the two words and use singular minute.',
      'Change “The test lasted two hours” into “It was a ___ test.”',
      'Compare “a well-lit hall” with “a brightly lit hall.” The -ly adverb already shows how the words fit.',
      'Rewrite “a trip lasting five days” as “a ___ trip.”',
      'A five-day trip. Keep day singular and use a hyphen.'),
    dash: lesson('sentence', 'Set off an interruption with matching punctuation.',
      '“Our last bus—the only one after dark—was late.” The extra detail sits between two dashes. The main sentence still works without it.',
      'Find the added detail in “One thing remained—the final test.” Why is one dash enough at the end?',
      'Place “a skilled sailor” in the middle of “Pat won the race.” Mark both edges of the addition.',
      'Insert dashes in “The pier our usual meeting spot was closed.” Read the main thought by itself.',
      '“The pier—our usual meeting spot—was closed.” The pier was closed is the main thought.'),
    ending: lesson('spelling', 'Listen for a final sound that takes three letters.',
      'I say “catch.” I hear three sounds. The letters tch work together for /ch/ after the short a.',
      'Map the sounds of “match.” Which letters share the last box?',
      'Do the same with “badge.” Circle the letters for the last sound.',
      'Spell “edge.” Mark the final sound and the letters that represent it.',
      'The final sound is /j/, spelled dge after short e.',
      'catch match pitch fetch badge bridge edge judge'),
    silent: lesson('spelling', 'Identify letters that are silent at the beginning of a word.',
      'In “knee,” I hear /n/ at the start. I see kn. The k is silent in this word.',
      'Read “knock” and “knot.” Underline the letter you hear at the start.',
      'Now read “write” and “wrap.” What sound starts both words?',
      'Read “wrist” and “knife.” Cross out the silent letter in each opening pair.',
      'The w in wrist and the k in knife are silent.',
      'knee know knock knot write wrap wrist knife'),
    flexible: lesson('spelling', 'Try a second vowel sound and check it against a familiar word.',
      'Read “snow” and “now.” Both have ow. The first word rhymes with go, while the second rhymes with how.',
      'Sort “show” and “cow” by the sound in snow or now. Read them aloud.',
      'Compare “saw” with “fault.” Which letters spell the vowel sound in each word?',
      'Read “grow” and “brown.” Which ow sounds like the end of snow? Use that word in a sentence.',
      'Grow rhymes with snow. The ow in brown has the sound in now.',
      'snow now show cow saw fault grow brown'),
    rhyme: lesson('sounds', 'Hear the same ending in two spoken words.',
      'Say “boat, goat.” Stretch the part after the first sound. I hear /ōt/ at the end of both.',
      'Say “sun, fun, sit.” Which two end the same way?',
      'Say “top, mop.” Change the first sound in top to /h/. Does it still rhyme?',
      'Listen to “log, leg, dog.” Point or say which two rhyme. Say the matching part.',
      'Log and dog share the ending /og/. Accept a local pronunciation or substitute a familiar rhyming pair.',
      'sun fun cat hat mop top log dog'),
    beats: lesson('sounds', 'Hear the beats in a spoken word.',
      'Say “rainbow.” Move one counter for rain and one for bow. I hear two beats.',
      'Say “sunshine” and slide a counter for each beat. Join the parts again.',
      'Compare “fish” and “banana.” Which needs more counters?',
      'Say “picnic.” Show each beat with a counter. Join the beats to say the whole word.',
      'Two counters, one for pic and one for nic.',
      'rainbow sunshine basket window tiger pencil picnic banana'),
    firstSound: lesson('sounds', 'Match a spoken sound to a letter.',
      'Stretch the first sound in “moon.” I hear /m/. I can show that sound with m.',
      'Listen to “sun” and “sock.” Find the letter for the sound they start with.',
      'Say “map” and “mat” slowly. Point to the letter for their shared first sound.',
      'Listen to “fan, fish, van.” Which two start alike? Show the letter for that sound.',
      'Fan and fish begin with /f/, spelled f.',
      'moon map mat sun sock fan fish top'),
    soundMap: lesson('sounds', 'Pull a word apart into sounds, then blend it again.',
      'Say “mat.” Move three counters as you say /m/ /ă/ /t/. Slide them together and say mat.',
      'Map the sounds in “sun.” Touch the first and last counters as you say their sounds.',
      'Change the first sound of “sun” to /r/. Blend the new word.',
      'Map the sounds of “lip.” Then change the last sound to /d/. Say the new word.',
      'Three sounds. Changing /p/ to /d/ makes lid.',
      'map sit peg hot cup fan fin log'),
    short: lesson('chain', 'Read the middle vowel when one sound changes.',
      'Read “map.” Point to the middle letter. Change a to o and blend “mop.” The first and last sounds stay in place.',
      'Build “sat.” Swap a for i. Slide through all three sounds.',
      'Change “sit” to “sip.” Did the middle sound change?',
      'Read “pin” and “pan.” Underline what changed and explain how it changed the sound.',
      'The middle changed from i to a. Listen for the two distinct short vowels.',
      'map mop top tap tip sip sit sat'),
    digraph: lesson('chain', 'Keep the two letters of a digraph together for one sound.',
      'In “ship” I move three counters. The letters sh share the first counter, then i and p each get one.',
      'Map “chip.” Compare the first counter with the one for “ship.”',
      'Change “chip” to “chop.” Touch the two letters that stay together.',
      'Say “shop.” Draw a box for each sound. Write its letters in the boxes.',
      'Three boxes. Put sh together in the first, then o, then p.',
      'ship chip chop shop shot shut hut nut'),
    doubled: lesson('spelling', 'Notice a doubled final letter after a short vowel.',
      'Say “hill.” I hear one /l/ sound at the end. In this short word I write ll after the short i.',
      'Read “miss” and “mess.” Underline the short vowels and circle the doubled endings.',
      'Say “off.” How many /f/ sounds do you hear? How many letters spell that sound?',
      'Write “bell” as in “Ring the bell.” Explain the last sound and its spelling.',
      'The final sound is /l/, written ll after the short e.',
      'hill fill bell well miss mess off puff'),
    blend: lesson('chain', 'Keep each sound in a consonant blend.',
      'Say “plan.” Tap /p/ then /l/ before the vowel. I hear four sounds in plan and three in pan.',
      'Read “lip” and “slip.” Slide in a counter for the extra sound.',
      'Read “stop.” Remove the first sound and read what remains.',
      'Read “tent” and “ten.” Show which sound disappears and where.',
      'The last /t/ disappears. Keep /n/ and /t/ separate in tent.',
      'pan plan plant pant ant at sat slat'),
    silentE: lesson('chain', 'Compare a short vowel with its long sound before silent e.',
      'Read “kit.” Add e to make “kite.” The e is silent here and the i changes to its long sound.',
      'Build “hop” and “hope.” Underline the vowel sound that changes.',
      'Read “cape.” Cover the final e and read the shorter word.',
      'Read “rid” and “ride.” What changed in the spelling and in the sound?',
      'The final e in ride is silent. The i changes from short to long.',
      'cap cape tape tap tip rip rid ride'),
    vowelTeam: lesson('spelling', 'Read a vowel team as one vowel sound.',
      'In “rain” I underline ai. It spells one long a sound. In “day” I hear the same sound spelled ay.',
      'Read “wait” and “way.” Mark which letters spell the long a.',
      'Find the teams in “seat” and “seed.” Say the vowel sound they share.',
      'Read “play” and “plain.” Underline the vowel team in each and compare the sounds.',
      'Ay in play and ai in plain both spell long a.',
      'rain train wait plain day play stay way'),
    rVowel: lesson('spelling', 'Read the vowel and r as a unit.',
      'In “farm” I see ar together. In “form” the vowel before r changes. I listen for the difference.',
      'Read “park” and “pork.” Mark the two letters in each vowel pattern.',
      'Compare “bird” and “turn.” Circle the vowel plus r in each.',
      'Read “star” and “storm.” Which letters belong with r? Explain how you know.',
      'Mark ar in star and or in storm. Accept the reader’s dialect for the vowel sounds.',
      'farm form park pork star storm bird turn'),
    glide: lesson('spelling', 'Spot two spellings of a gliding vowel sound.',
      'Read “coin” and “toy.” I hear the same sound. I see oi in coin and oy at the end of toy.',
      'Find the vowel sounds in “join” and “joy.” How are they written?',
      'Now compare “out” and “owl.” Say their shared vowel sound slowly.',
      'Read “foil” and “boy.” Mark the spelling of the shared vowel sound.',
      'Oi in foil and oy in boy spell the same vowel sound.',
      'coin join soil foil toy joy boy enjoy'),
    complex: lesson('spelling', 'Read a familiar letter group as a unit.',
      'I find igh in “light.” The three letters work together for one long i. I blend /l/ /ī/ /t/.',
      'Read “sigh” and “sight.” Which sound was added?',
      'Compare “right” and “night.” Circle the group for long i.',
      'Read “bright.” Show the letters that spell its vowel sound. Blend all the sounds.',
      'Igh spells long i. Listen for both sounds in the opening blend br.',
      'high sight sigh light right night tight bright'),
    soft: lesson('spelling', 'Test the sound of c or g by reading what comes next.',
      'Compare “cat” and “cent.” Before e, the c in cent sounds like /s/. I read the word to check.',
      'Read “cup” and “city.” Point to the letter after c each time.',
      'Compare “game” and “gem.” Which g sounds like the first sound in jam?',
      'Read “race” and “camp.” Mark the c in each and explain its sound.',
      'In race, c before e represents /s/. In camp, c before a represents /k/.',
      'cent city race ice cat cup gem game'),
    syllable: lesson('morphology', 'Read longer words in pronounceable parts.',
      'Mark the two vowel sounds in “sunset.” I see two familiar parts, sun and set. I blend them and check the meaning.',
      'Mark the beats in “rabbit.” Try reading rab, then bit, then the whole word.',
      'Read “robot.” Try the long o in the first open syllable. Say the word naturally.',
      'Divide “napkin” into two readable parts. Read each part, then read the whole word.',
      'Nap and kin. Each part has a vowel sound.',
      'sunset rabbit robot picnic napkin basket magnet cabin'),
    affixes: lesson('morphology', 'Use a base and its affixes to explain the whole word.',
      'In “reusable,” I know use. Re- means again and -able means it can be done. A reusable bag can be used again.',
      'Take apart “unhelpful.” How does each part change help?',
      'Compare “careful” with “careless.” Describe how the endings change the meaning.',
      'A label says “refillable.” Explain which parts tell you what can happen to the bottle.',
      'Re- means again, fill is the base, and -able means it can be done. The bottle can be filled again.',
      'reuse reusable helpful unhelpful careful careless refill refillable'),
    powerupAffixes: lesson('morphology', 'Decode academic prefixes and suffixes and connect them inside a complete clause.',
      'In “reconstruct,” re- (again) + con- (together) + struct (build) means build back together. Then link it in a clause: “Although storms eroded the seawall, crews will reconstruct it.”',
      'Peel apart “dependable” and “treeless.” How does each suffix change the base word’s meaning and role?',
      'Start a sentence with “Because” and use “reconstruct” or “unsteady” inside the main clause.',
      'Break “unpredictable” into prefix, base, and suffix, then use it in a complete sentence opening with “Although.”',
      'Un- (not) + predict (tell ahead) + -able (able to be) = not predictable ahead of time. Check for a comma after the opening Although clause and a complete main clause.',
      'reconstruct dependable treeless unsteady unpredictable transport disrupt illegible'),
    roots: lesson('morphology', 'Use a shared root and context to infer word meaning.',
      'Compare “transport” and “portable.” I see port in both. Transport carries things across a distance. A portable radio can be carried.',
      'Spot graph in “autograph” and “biography.” How does writing connect the two?',
      'Compare “inspect” and “spectator.” Explain how looking is involved in each.',
      'A country exports wheat. A second country imports it. Use port and the prefixes to explain the difference.',
      'Port means carry. Exports go out of a country and imports come into one.',
      'transport portable export import autograph biography inspect spectator'),
    suffix: lesson('morphology', 'Use a suffix to predict the job of a word.',
      'The team decided. Their decision surprised us. Decide is an action. Decision names its result. The suffix and the spelling change together.',
      'Compare “They inform us” with “We need information.” Which word names a thing?',
      'Turn “They prepare the room” into a sentence with “preparation.”',
      'Complete “The group acts quickly. Its quick ___ saves time.” Name the part of speech of the missing word.',
      'Action is a noun. The ending -ion changes act into a word that names what the group did.',
      'decide decision inform information prepare preparation act action'),
    vocabulary: lesson('vocab', 'Use a sentence clue to check an unfamiliar word.',
      '“We had to mend the torn net before we could fish.” Torn tells me something was broken. If I substitute fix for mend, the sentence makes sense.',
      '“The hut was tiny. Only one person fit inside.” Which words help explain tiny?',
      '“He dashed to catch the bus.” Try ran and rested. Explain which fits the situation.',
      '“My boots were damp after the light rain, so I left them to dry.” Explain damp and point to a clue.',
      'Damp means a little wet. The light rain or the need to dry the boots supports that meaning.',
      'mend tiny dash damp'),
    academic: lesson('vocab', 'Choose a precise meaning and test it in context.',
      '“Use records to verify the date.” I substitute check whether the date is accurate. Records are evidence, so that meaning fits.',
      '“Two witnesses corroborated the account by giving the same details.” Which phrase shows how they supported the account?',
      '“The result is tentative until a second trial.” Would final or provisional preserve the meaning? Why?',
      '“The policy is feasible. We have enough staff, funding and time to carry it out.” Paraphrase feasible and cite the clue.',
      'Possible to carry out. Staff, funding and time provide a reason the plan could work.',
      'verify corroborate tentative feasible'),
    interpret: lesson('vocab', 'Explain what a result means using specific data.',
      'Class trips rose from 2 in spring to 6 in fall. I interpret the figures by explaining the change. The class took three times as many trips in fall.',
      'The library lent 10 books on Monday and 15 on Tuesday. What changed? Include a number.',
      'Does this prove why borrowing changed? Explain which information is missing.',
      'Seedlings measured 4 cm in week one and 9 cm in week two. Interpret the measurements in one sentence.',
      'The seedlings grew 5 cm in one week. Accept another accurate comparison tied to both measurements.',
      'interpret compare evidence change'),
    phrase: lesson('fluency', 'Group words that belong together and reread for meaning.',
      'Listen as I group “After lunch / we sat in the sun.” I keep after lunch together because it tells when.',
      'Echo “At the gate / the dog waits.” Which part tells where?',
      'Mark a natural pause in “When the sun came out, we ran.” Read it together.',
      'Read “At the end of the day, we walked home.” Mark a helpful pause. What does the first group tell you?',
      'A pause after day separates the time phrase from what happened. Accept other phrasing that preserves the meaning.'),
    heart: lesson('fluency', 'Read a familiar word accurately across sentences.',
      'I read “The bag is here.” I point to the, say it, cover it and find it in “I see the bag.”',
      'Write the focus word. Say it slowly and mark the spellings you already know. Notice any unexpected part together.',
      'Build a new sentence with that word. Read it together, then move the word card to a new spot.',
      'Find the focus word in a different sentence your teacher writes. Read the sentence and explain what it means.',
      'Check for accurate recognition in the new sentence and a sensible explanation. Give time to read.'),
    clause: lesson('sentence', 'Find the main clause that can stand alone.',
      '“Even though it rained” leaves me waiting. I add “the team played.” The main clause has a subject and verb and gives a complete thought.',
      'Find the complete thought in “When the bell rang, the doors opened.”',
      'Finish “Although the room was crowded, …” with a subject and verb. Read it back.',
      'Rewrite “After the final train left” as a complete sentence, keeping the opening words.',
      'For example, “After the final train left, the platform emptied.” Look for a main clause and a comma after the opening clause.'),
    agreement: lesson('sentence', 'Match the verb to the subject across an intervening phrase.',
      '“The box of tools is heavy.” I cover of tools. Box is the subject, so I choose is.',
      'Read “The results of the study (show / shows) a trend.” Cover the phrase and choose the verb.',
      'Change results to result. What changes in the verb? Explain why.',
      'Choose and explain the verb in “The list of deadlines (is / are) on the wall.”',
      'Is agrees with the singular subject list. Of deadlines describes the list.',
      'collection reveals results show list is each transmits'),
    cause: lesson('sentence', 'Connect a reason with its result.',
      '“Because the trail flooded, we took the road.” I put because before the cause. Taking the road is what followed.',
      'Name the cause and effect in “The paper curled because it got wet.”',
      'Move the reason to the front. Add the comma where the opening clause ends.',
      'Join “The battery was empty” and “The lamp went out” using because. Explain the relationship.',
      'The lamp went out because the battery was empty. Also accept a correctly punctuated sentence beginning with Because.'),
    contrast: lesson('sentence', 'Connect two ideas that pull in different directions.',
      '“The route was longer. Nevertheless, we arrived early.” The second fact is surprising given the first. Nevertheless signals that contrast.',
      '“The sample was small. ___, the pattern was clear.” Choose However or Therefore. Explain the relationship.',
      'Link the same two ideas with although. Which part needs a main clause?',
      'Join “The team had little time” and “It finished early” with a transition showing an unexpected result.',
      'For example, “The team had little time. However, it finished early.” The transition must preserve the contrast.'),
    modifier: lesson('sentence', 'Put the person or thing being described next to the opening phrase.',
      '“Carrying the box, the door swung shut.” A door cannot carry a box. I write “Carrying the box, I saw the door swing shut.”',
      'In “Running for the bus, Maya dropped her keys,” who ran? Point to the word that proves it.',
      'Repair “Using a ruler, the distance was measured by Sam.” Put the person who measured first after the comma.',
      'Repair “Reading the report, a mistake caught Jo’s eye.” Name the reader in your revision.',
      '“Reading the report, Jo spotted a mistake.” Jo must be the person doing the reading.'),
    parallel: lesson('sentence', 'Keep the members of a list in the same grammatical form.',
      '“We plan, test and revising.” I compare the forms. I change the last verb to revise so all three fit after we.',
      'Complete “The job includes sorting, measuring and ___.” Try record or recording.',
      'Change “to test, to record and comparing” to three matching forms.',
      'Revise “The team collected data, made a chart and was writing a report” to describe three completed actions.',
      '“The team collected data, made a chart and wrote a report.” Each verb is in the simple past.'),
    punctuation: lesson('sentence', 'Punctuate a transition between two complete thoughts.',
      '“It was late. We stayed.” Each thought can stand alone. I link the clauses with a semicolon and put a comma after however. “It was late; however, we stayed.”',
      'Read “The road closed; therefore, we turned back.” Cover the transition and check each clause.',
      'Try a period in place of the semicolon. What else changes?',
      'Join “The gate was locked” and “we waited outside” in one sentence using therefore.',
      '“The gate was locked; therefore, we waited outside.” Check the semicolon and the comma after therefore.',
      'however therefore consequently nevertheless moreover conversely'),
    colon: lesson('sentence', 'Introduce a list or explanation after a complete thought.',
      '“I packed three things: a map, a pen and water.” The words before the colon form a full sentence. The list explains three things.',
      'Does “We need” stand alone before a list? Add “two supplies” to complete the thought.',
      'Finish “The data revealed a pattern” with a colon and an explanation.',
      'Write a sentence that introduces the list “light, water and warmth” with a colon.',
      'For example, “The seedlings need three things: light, water and warmth.” Check for a complete thought before the colon.'),
    concise: lesson('sentence', 'Cut repeated ideas while keeping important details.',
      '“At this point in time, we currently have six samples.” Now and currently repeat the time. “We have six samples” keeps the fact.',
      'Shorten “due to the fact that” to one word. Try it in a sentence.',
      'Remove the repeated meaning in “a small number of a few people.”',
      'Revise “The two teams collaborated together in order to analyze the results.” Preserve the number and the purpose.',
      'For example, “The two teams collaborated to analyze the results.”'),
    voice: lesson('sentence', 'Show who acted and what they did.',
      '“The route was drawn by a guide.” I find the actor after “by” and put the guide first. “A guide drew the route.” The action stays in the past.',
      'Find the actor in “The samples were sorted by the class.” Start with that actor and keep the same action.',
      'Rewrite “A warning was issued by the station.” Which words can disappear?',
      'Put the actor first in “The bridges were inspected by two engineers last week.” Keep the count and the time.',
      'Two engineers inspected the bridges last week. The actor, action, number and time all remain.'),
    comparison: lesson('sentence', 'Compare like things by restoring words left out of a comparison.',
      '“The east trail’s length exceeds the west trail.” I am comparing a length with a trail. “The east trail’s length exceeds that of the west trail.” Now both sides mean length.',
      'In “Our costs were lower than theirs,” what noun does “theirs” stand for?',
      'Explain two possible meanings of “Lee helped Jo more than Sam.” Supply the missing words for each.',
      'Make this a comparison of distances. “The distances in the 2020 survey were greater than the 2024 survey.”',
      'The distances in the 2020 survey were greater than those in the 2024 survey. “Those” stands for distances.'),
    degrees: lesson('sentence', 'Choose a comparison that fits the number of items.',
      'For two boxes I say “the heavier of the two.” For five I say “the heaviest of the five.” First I count the things being compared.',
      'Which fits two bridges, “longer” or “longest”? Use it in a complete sentence.',
      'Choose “more reliable” or “most reliable” for one instrument in a set of six. Explain your choice.',
      'Complete both forms. “Of the two lanes, this is the ___ (wide). Of all seven lanes, it is the ___ (wide).”',
      'Wider compares two. Widest identifies one within the full set.'),
    register: lesson('sentence', 'Replace vague or loaded wording with observable facts.',
      '“A ton of visitors loved it.” I check the notes and write “Thirty of forty visitors rated the tour highly.” Now a reader knows who, how many and what they reported.',
      'A road opened six days late. Replace “the rollout was a total disaster” with an observation.',
      'A report covers five parks. Replace “things got way better” with one fact that a visitor count could support.',
      'The mean wait fell from twelve to nine minutes at one clinic. Replace “That awesome plan fixed everything” with a precise report.',
      'For example, “The mean wait at the clinic fell by three minutes.” The observation by itself cannot establish a cause.'),
    cohesion: lesson('sentence', 'Connect sentences by naming the idea that carries forward.',
      '“The town opened a reading room. This change gave more readers a quiet space.” I name what “this” refers to and check that the second sentence adds information.',
      'A river overflowed, and the next sentence starts “This event.” Replace “event” with a precise noun.',
      'The club made fewer sales but earned more. Which connection fits, an expected result or a contrast? Supply a transition.',
      'Link these facts with a short phrase naming the change. “Buses now arrive every ten minutes instead of every thirty. ___ shortened waits.”',
      'For example, “This increase in service shortened waits.” It names the earlier change and connects it to its effect.'),
    combine: lesson('sentence', 'Combine sentences without changing who did what.',
      '“Alex found the shell. The shell was cracked.” The shell was cracked, so I write “Alex found a cracked shell.”',
      'Combine “Bea is a painter. Bea runs the gallery.” Name Bea once and keep both facts.',
      'Combine “A storm struck. The game ended.” Use “during” if you know only the timing.',
      'Combine “The team tested a motor. The motor used solar power.” Keep the motor as the thing using solar power.',
      'For example, “The team tested a motor powered by sunlight.” Both the testing and the power source are clear.'),
    qualify: lesson('sentence', 'Match the strength of a claim to the evidence.',
      'Two samples grew faster. I say “Growth was faster in these samples.” The evidence covers just those two samples.',
      'A poll asked ten riders on one bus. Which is more precise, “all riders” or “the riders surveyed”? Why?',
      'Replace “proves” with a verb that allows for another possible explanation.',
      'A trial tested one class for a week. Revise “This plan always improves attendance” to fit a small positive result.',
      'For example, “Attendance rose slightly in this class during the trial.” Limit the claim to the observation.'),
    detail: lesson('comprehension', 'Find the words that answer a question.',
      '“The pup hid in a box.” Where did the pup hide? I point to “in a box.” I use those words to answer.',
      'Read “A cat sat on a mat.” Who sat down? Point to the words.',
      'Where did the cat sit? Show how you know.',
      'Read “Ben put a red cap on the bed.” What did Ben put on the bed? Show the words that tell you.',
      'A red cap. Accept pointing to the phrase or reading it aloud.'),
    sequence: lesson('comprehension', 'Put events in order using clues in the text.',
      '“I got a cup. Then I filled it.” The word then tells me what happened second.',
      'Read “We dug a pit and put a seed in it.” What had to happen first?',
      'Add “Last, we put soil on top.” Retell the three actions in order.',
      'Read “After Sam fed the dog, he got on the bus.” What did Sam do first? Point to the clue.',
      'Sam fed the dog first. After tells how the events are ordered.'),
    inference: lesson('comprehension', 'Connect two text clues to an idea the writer leaves unstated.',
      '“Wet boots stood by the door. A coat dripped on the mat.” Both are wet. I think someone has just come in from rain or snow.',
      'Read “The lights went out. Ari reached for a torch.” What might Ari need to do?',
      'Which words support your idea? Could there be another explanation?',
      '“Kim pulled a scarf up. Her breath made little clouds in the air.” What can you infer about the weather? Give two clues.',
      'It is likely cold. The scarf and visible breath both support the inference.'),
    mainIdea: lesson('comprehension', 'Find the idea that connects the details.',
      '“Seeds travel on the wind. Some float on water.” My main idea is that seeds travel in different ways. It covers both details.',
      '“Bats eat insects. Bats also carry pollen.” What is the topic?',
      'Try the main idea “Bats help in different ways.” Check it against both details.',
      '“Roots hold soil in place. They take in water for the plant.” Give a main idea that covers both details.',
      'Roots have several jobs. Accept a response that accounts for both holding soil and taking in water.'),
    evidence: lesson('comprehension', 'Choose the evidence that directly supports a claim.',
      'The garden uses less water. A meter showed 20 fewer liters each week. The reading measures water use directly.',
      'To check whether a trail is busier, compare counts from two Saturdays. Would a photo of a new sign help as much?',
      'What would make those counts more comparable? Consider the hours observed.',
      'A class claims lunch waste fell. It recorded 12 kg before a change and 8 kg after in equal weeks. The menu also changed color. Which detail supports the claim, and why?',
      'The measured waste fell by 4 kg over comparable weeks. The color of the menu says nothing about weight.'),
    craft: lesson('comprehension', 'Connect the writer’s wording to its effect.',
      '“The last leaf clung to the branch.” Clung makes me picture a struggle to hold on. “Was on” gives less sense of effort.',
      'Compare “The crowd spoke” and “The crowd whispered.” What changed in the scene?',
      'Which verb makes a secret seem more likely? Explain the connection.',
      'Compare “Rain tapped the roof” and “Rain hammered the roof.” Which sounds more intense? Explain the word choice.',
      'Hammered suggests repeated forceful blows. Tapped suggests a lighter sound.'),
    synthesis: lesson('comprehension', 'Combine two sources while respecting the limits of each.',
      'A map shows a short route along the river. A notice says it floods in spring. Together they suggest a short route with a seasonal risk.',
      'A timetable shows an early bus. A rider says it is crowded. What can each source tell us?',
      'Would one rider’s report justify a claim about every bus? Frame a more precise statement.',
      'A survey says most students want longer library hours. A budget lists funds for one extra afternoon. Propose a change and explain how both sources support it.',
      'A trial of one extra afternoon responds to student interest and stays within the available funds. Look for both sources.',
      'corroborate qualify synthesize contrast evidence scope criteria converge'),
  };

  // Teacher-only prompts for a different day. Never ship the keys in
  // a learner packet or count these observations as online mastery.
  // [fresh prompt, what a teacher might hear or see]
  var LATER_CHECKS = {
    parts: ['“A tiny bird sang softly.” Which word describes the bird? Which word describes the singing?', 'Tiny describes the bird. Softly tells how it sang.'],
    tense: ['Revise “Yesterday I catch the ball and threw it back.” Explain your change.', 'Caught shows the completed action, as do yesterday and threw.'],
    participle: ['Complete “The mail carrier has ___ the parcel.” Choose took or taken. Explain.', 'Has taken. After has, use taken. Compare “She took the parcel.”'],
    pronoun: ['“Lee texted Sam after he left.” Show two different ways to tell the reader who left.', 'After Lee left, Lee texted Sam. After Sam left, Lee texted Sam. Accept other clear versions.'],
    caseForm: ['The guide gave a map to Ana and (I or me). Which fits? Test it by dropping Ana.', 'Me. The map went to me. The pronoun follows to.'],
    commas: ['Set off the extra information in “Mount Fuji a volcano in Japan appears in the painting.”', 'Mount Fuji, a volcano in Japan, appears in the painting. Check that the remaining sentence still works.'],
    joining: ['Repair “It was cold, I put on gloves” in two ways. Keep both thoughts.', 'It was cold. I put on gloves. Or “It was cold, so I put on gloves.” A semicolon also works.'],
    possession: ['Show that the books belong to one student. Now show that they belong to two students.', 'One student’s books. Two students’ books. Check the position of the apostrophe.'],
    hyphen: ['A play lasts twenty minutes. Write “a ___ play” using that information.', 'A twenty-minute play. The words work together before play.'],
    dash: ['Add two dashes in “My bicycle a gift from my aunt needs a new tire.” Show what you can leave out.', 'My bicycle — a gift from my aunt — needs a new tire. The main thought still works without the interruption.'],
    ending: ['Say “patch.” Have the reader spell it, then point to all the letters for the last sound.', 'Patch. The letters tch represent the last sound.'],
    silent: ['Read “knot” and “wrap.” Mark the silent first letter in each.', 'The k in knot and the w in wrap are silent.'],
    flexible: ['Read “show” and “clown.” Which word shares its vowel sound with “down”? Say a sentence with it.', 'Clown has the sound in down. Check that the sentence uses the word meaningfully.'],
    rhyme: ['Say “seed, sail, bead.” Ask which two rhyme. Ask the reader to say or show another rhyme.', 'Seed and bead rhyme. Another possibility is need. Accept a rhyme in the reader’s variety of English.'],
    beats: ['Say “tomato.” Ask the reader to tap its beats, then put the word back together.', 'Three spoken syllables. Accept different vowel pronunciations.'],
    firstSound: ['Say “leaf, lake, rake.” Which two start with the same sound? Show a letter for that sound.', 'Leaf and lake start alike. Look for L or l.'],
    soundMap: ['Say “net.” Ask for one counter per sound. Replace the last sound with the first sound in “kite.” Blend again.', 'Three counters. Replacing the final sound produces neck. Accept a point to a letter or a spoken blend.'],
    short: ['Read “cot” and “cut.” Mark the letter that changes. Say another word with the middle sound in cut.', 'The o changes to u. One example is nut. Use words that contrast in the reader’s pronunciation.'],
    digraph: ['Say “chin.” Have the reader draw a box per sound and write the letters in each box.', 'Three boxes. Ch stays together, followed by i and n.'],
    doubled: ['Dictate “hill” in “I ran up the hill.” Ask how many sounds the final two letters represent.', 'Hill ends in ll. The two letters represent one sound.'],
    blend: ['Read “stop” and “top.” Point to the missing sound. Now say the longer word again.', 'Stop starts with the sound of s, followed by t. Top starts with t.'],
    silentE: ['Read “kit” and “kite.” What happened to the middle vowel? Show which letter was added.', 'The final e is silent. The short vowel in kit changes to the long vowel in kite.'],
    vowelTeam: ['Read “trail” and “tray.” Underline the vowel spellings and compare their sounds.', 'The ai in trail and the ay in tray represent the same long vowel.'],
    rVowel: ['Read “farm” and “fork.” Show each vowel and r together. Give one more example for either spelling.', 'Ar in farm and or in fork. Examples include yard and corn. Respect local pronunciation.'],
    glide: ['Read “join” and “toy.” Which letters give the shared vowel sound?', 'Oi in join and oy in toy.'],
    complex: ['Read “flight.” Underline the letters for its vowel sound and blend the word.', 'Igh represents one long vowel. Listen for both sounds at the start and the final t.'],
    soft: ['Read “cent” and “cup.” Which c sounds like the start of “sky”? What letter follows that c?', 'Cent begins with that sound. The following letter is e. Cup starts with the sound in kite.'],
    syllable: ['Split “sunset” into two readable parts. Read each part, put them together and use the word.', 'Sun and set. Look for short vowels and a meaningful use of sunset.'],
    affixes: ['“We had to replant the garden.” Which part tells what happened before? Explain replant.', 'Re- means again here. The garden had been planted before.'],
    powerupAffixes: ['Break “unbreakable” into three parts. Use it in a sentence that begins with “Although.”', 'Un- means not, break is the base, and -able means capable of being. Look for a complete main clause, as in “Although the case looks unbreakable, I handle it carefully.”'],
    roots: ['Compare “transport” and “portable.” What shared part helps explain both words?', 'Port means carry here. To transport is to carry or move something. A portable object can be carried.'],
    suffix: ['“The two teams compete. The ___ takes place on Friday.” Make a noun from compete.', 'Competition names the event. Accept an explanation of the spelling change.'],
    vocabulary: ['“The trail was steep, so we stopped twice to rest on the climb.” What does steep mean? Give a clue.', 'It rises sharply. The climb and the stops to rest support that answer.'],
    academic: ['“Both teams reached consistent results. Each trial produced the same pattern.” Explain consistent with a clue.', 'The results were alike across trials. The repeated pattern supports this interpretation.'],
    interpret: ['A tank held 50 liters on Monday and 38 liters on Tuesday. State one conclusion the readings support and one they do not.', 'The amount fell by 12 liters. The readings alone do not tell whether water leaked or was used.'],
    phrase: ['Read “Before the storm began, the boats returned to shore.” Mark a place to pause. Explain what the opening group tells you.', 'A pause after began separates the time information from what happened. Accept other phrasing that preserves the meaning.'],
    heart: ['Embed the focus word in two new, meaningful sentences. Ask the reader to find it, read both sentences and explain one.', 'Listen for accurate recognition in both places. Note any supplied words. Keep speed separate.'],
    clause: ['Complete “Although the road was closed” without dropping the opening words. Which part can stand alone?', 'Although the road was closed, the hikers reached camp. The hikers reached camp can stand alone.'],
    agreement: ['“The windows of the cabin (need or needs) paint.” Choose a verb. Name the word that controls it.', 'Need agrees with windows. Cabin belongs to the intervening phrase.'],
    cause: ['“It froze overnight. The path was icy.” Join the ideas using because. Which part gives the reason?', 'The path was icy because it froze overnight. Freezing is the reason.'],
    contrast: ['“The line was long. It moved quickly.” Connect the thoughts using although. What is surprising?', 'Although the line was long, it moved quickly. A long line might make us expect a long wait.'],
    modifier: ['Clarify who was walking in “Walking toward the station, a bus passed Mina.”', 'Walking toward the station, Mina saw a bus pass. The opening phrase now describes Mina.'],
    parallel: ['Make this list parallel. “Our goals are reducing waste, saving water and to plant trees.”', 'Our goals are reducing waste, saving water and planting trees. All three use the same form.'],
    punctuation: ['Punctuate “The route was longer however the traffic was lighter.” Explain the connection.', 'The route was longer. However, the traffic was lighter. A semicolon before however is another option. The second idea introduces a contrast.'],
    colon: ['Introduce “a pencil, a ruler and a compass” with a colon. Show where the complete thought ends.', 'We need three tools: a pencil, a ruler and a compass. The words before the colon form a sentence.'],
    concise: ['Shorten “At the present time the east door is currently closed for repairs.” Keep the important details.', 'The east door is closed for repairs.'],
    voice: ['Put the actor first in “The last box was carried upstairs by Dev.” Keep the place and the tense.', 'Dev carried the last box upstairs.'],
    comparison: ['Revise “The roof of the school is higher than the library.” Make it clear that you are comparing roofs.', 'The roof of the school is higher than the roof of the library.'],
    degrees: ['Complete “This is the ___ of two paths. It is also the ___ in the park.” Use short. The park has five paths.', 'Shorter compares two paths. Shortest selects one from the five.'],
    register: ['One bus arrived seven minutes late. Replace “The awful buses are always late” with a statement a reporter can verify.', 'One bus arrived seven minutes late. This observation alone says nothing about the rest of the schedule.'],
    cohesion: ['“The town added a bike lane. More students cycled to school that month.” Link the facts by naming the change. Does this prove cause?', 'That month, after the new bike lane opened, more students cycled to school. The timing alone does not prove the lane caused the change.'],
    combine: ['“Rosa interviewed a nurse. The nurse works at the new clinic.” Combine the ideas without losing either fact.', 'Rosa interviewed a nurse who works at the new clinic.'],
    qualify: ['Nine volunteers tried a new reading lamp. Seven preferred it. Revise “Every reader prefers this lamp.”', 'Seven of nine volunteers preferred this lamp. Do not generalize to all readers.'],
    detail: ['“Luz left a note under the blue bowl.” Where was the note? Point to the exact words.', 'Under the blue bowl.'],
    sequence: ['“Before Jay packed the lunch, he washed the fruit.” What happened first? Which word helps?', 'Jay washed the fruit first. Before signals the order.'],
    inference: ['“Jo shook drops from a coat. A wet umbrella stood by the door.” What might the weather be like? Give two clues.', 'It may be raining. The drops on the coat and the wet umbrella support the inference. Accept another explanation that fits both clues.'],
    mainIdea: ['“Tree roots hold the riverbank together. Branches shade the water. Birds nest above the stream.” Give a title that fits all three details.', 'One possibility is “How trees help a river habitat.” Check that the reader connects more than one detail.'],
    evidence: ['The class claims the new schedule reduced waiting. The first bus is blue. Before the change, the average wait was 18 minutes. Now it is 11. Which facts support the claim?', 'The averages fell from 18 to 11 minutes. The color is unrelated. The figures alone cannot establish the cause.'],
    craft: ['Compare “A door clicked shut” with “A door slammed shut.” Which suggests a stronger emotion? Explain the word choice.', 'Slammed suggests force and may imply anger or urgency. Accept another interpretation supported by the verbs.'],
    synthesis: ['A report says 60 families asked for a Saturday class. The building schedule shows one free room with 20 seats. Propose a plan using both sources. What else must you check?', 'One possibility is three sessions of 20 with one seat per family. Verify how many seats each family needs, the time available and staffing.']
  };

  // Warm-up cards are practice only. Keep their prompts separate from
  // placement, scored questions, guided examples and follow-up forms.
  var WARM_UP = [
    // Step 1
    { prompt: "Which word rhymes?", pairs: [
      ["kite","bright"],
      ["tub","cub"],
      ["pan","van"],
      ["bell","shell"],
      ["mud","bud"],
      ["rock","sock"],
      ["gate","late"],
      ["moon","spoon"],
      ["red","bed"],
      ["nail","sail"]
    ] },
    // Step 2
    { prompt: "Which word begins with the same sound?", pairs: [
      ["peach","piano"],
      ["nest","noodle"],
      ["lime","lemon"],
      ["fox","finger"],
      ["rain","rope"],
      ["goat","gift"],
      ["dog","daisy"],
      ["worm","water"],
      ["seal","soup"],
      ["zip","zebra"]
    ] },
    // Step 3
    { prompt: "Which short-vowel word fits the clue?", pairs: [
      ["lid","It goes on a pot."],
      ["web","A bug can get in it."],
      ["rug","It covers part of a floor."],
      ["cot","A bed for a nap."],
      ["fan","It can blow cool air."],
      ["jet","A plane with a powerful engine."],
      ["bus","We ride it to school."],
      ["map","It shows a route."],
      ["pig","It can grunt in a pen."],
      ["fin","It helps a fish swim."]
    ] },
    // Step 4
    { prompt: "Which word fits the clue?", pairs: [
      ["chin","Below your mouth"],
      ["ship","A large boat"],
      ["sock","Clothing for one foot"],
      ["path","A way to walk"],
      ["hill","A small high area of land"],
      ["bell","It can ring."],
      ["brush","Use it to paint."],
      ["chick","A young chicken"],
      ["glass","You can see through it."],
      ["cliff","A steep wall of rock"]
    ] },
    // Step 5
    { prompt: "Read the blends. Which word fits the clue?", pairs: [
      ["flag","Cloth that waves on a pole"],
      ["drum","Hit it to play a beat."],
      ["crab","It has claws and walks sideways."],
      ["nest","A place for birds to lay eggs"],
      ["stamp","Stick it on a letter."],
      ["plum","A fruit with a pit"],
      ["sled","Ride it down a snowy hill."],
      ["frog","An animal that hops and croaks"],
      ["plant","It can grow from a seed."],
      ["grin","A wide smile"]
    ] },
    // Step 6
    { prompt: "Which silent-e word fits?", pairs: [
      ["tape","A sticky strip"],
      ["kite","It flies on a string."],
      ["cone","A pointed shape with a round base"],
      ["cube","A solid with six square faces"],
      ["bike","Pedal it to move."],
      ["wave","A rise in the water"],
      ["bone","Part of a skeleton"],
      ["gate","An opening in a fence"],
      ["rope","Twisted strands used for tying"],
      ["mule","An animal related to a donkey"]
    ] },
    // Step 7
    { prompt: "Read the vowel patterns and choose the word.", pairs: [
      ["train","A ride on rails"],
      ["feet","Parts of the body in shoes"],
      ["boat","Travel on water in one."],
      ["fork","Utensil with prongs"],
      ["star","A light in the night sky"],
      ["chair","A seat with a back"],
      ["beach","Sand by the sea"],
      ["corn","A crop that grows on a cob"],
      ["shirt","Clothing with sleeves"],
      ["cloud","A white or gray shape in the sky"]
    ] },
    // Step 8
    { prompt: "Choose the word that fits the clue.", pairs: [
      ["city","A large town"],
      ["gem","A precious stone"],
      ["cage","A space enclosed by bars"],
      ["cent","One hundredth of a dollar"],
      ["giant","An enormous person in a tale"],
      ["pencil","A tool with a point and an eraser"],
      ["bridge","A crossing over water"],
      ["badge","A small sign worn on clothing"],
      ["circle","A shape with no corners"],
      ["juice","A drink made from fruit"]
    ] },
    // Step 9
    { prompt: "Read both syllables. Which word fits?", pairs: [
      ["basket","A container woven from strips"],
      ["picnic","A meal eaten outdoors"],
      ["mitten","A hand covering with one space for four fingers"],
      ["napkin","Use one to wipe your mouth."],
      ["insect","An animal with six legs"],
      ["rabbit","A long-eared animal that hops"],
      ["ticket","Proof of entry to a show"],
      ["helmet","A hard covering for the head"],
      ["sunset","When the sun goes below the horizon"],
      ["goblin","A creature from a folk tale"]
    ] },
    // Step 10
    { prompt: "Use the parts to find the meaning.", pairs: [
      ["unlocked","No longer fastened with a key"],
      ["careless","Acting without enough attention"],
      ["repaint","Put on another coat of color"],
      ["preview","See before a full showing"],
      ["helpful","Giving useful support"],
      ["misread","Get the written words wrong"],
      ["builder","A person who constructs something"],
      ["darkness","An absence of light"],
      ["fearless","Showing no fear"],
      ["refill","Make full again"]
    ] },
    // Step 11
    { prompt: "Choose the word that matches the clue.", pairs: [
      ["reconsider","Think about a choice again"],
      ["unusable","Unable to serve its purpose"],
      ["miscount","Get a total wrong"],
      ["disagree","Have a different opinion"],
      ["preheat","Warm up before cooking"],
      ["friendship","A bond between people who like each other"],
      ["employment","Having paid work"],
      ["restless","Unable to settle down"],
      ["disappear","Pass out of sight"],
      ["readable","Clear enough to make out in print"]
    ] },
    // Step 12
    { prompt: "Use a root to find the best match.", pairs: [
      ["interrupt","Break into the middle of a conversation"],
      ["construct","Build from separate parts"],
      ["attract","Draw something closer"],
      ["transport","Carry from one place to another"],
      ["instruction","A direction explaining how to do a task"],
      ["rupture","A break or tear"],
      ["extract","Pull out from inside something"],
      ["portable","Easy to carry"],
      ["destruction","The act of tearing something down"],
      ["contract","A formal agreement between people"]
    ] },
    // Step 13
    { prompt: "Use the Greek word parts to find the match.", pairs: [
      ["geology","Study of rocks and Earth’s history"],
      ["biology","Study of living things"],
      ["chronology","Order of events in time"],
      ["autograph","A person’s own handwritten signature"],
      ["telescope","Tool for viewing distant objects"],
      ["microphone","Device that converts sound into a signal"],
      ["biography","A written account of another person’s life"],
      ["geography","Study of places and environments"],
      ["chronometer","An instrument for precise timekeeping"],
      ["photograph","An image recorded with light"]
    ] },
    // Step 14
    { prompt: "Choose the most precise word.", pairs: [
      ["contrast","Show how two things differ"],
      ["justify","Give reasons for a decision"],
      ["predict","Tell what is likely to happen"],
      ["define","Explain the meaning of a term"],
      ["revise","Improve an earlier draft"],
      ["nevertheless","In spite of that"],
      ["therefore","As a result"],
      ["similarly","In much the same way"],
      ["meanwhile","At the same time"],
      ["specifically","To name one exact detail"]
    ] },
    // Step 15
    { prompt: "Read the word parts. Which word fits?", pairs: [
      ["inaccurate","Containing an error"],
      ["misinterpret","Give the wrong meaning to something"],
      ["reorganization","A change in how parts are arranged"],
      ["interdependence","Reliance on each other"],
      ["unpredictable","Hard to forecast"],
      ["adaptability","Capacity to adjust to change"],
      ["counterargument","A reason offered against a claim"],
      ["disproportionate","Out of balance in size or amount"],
      ["inconclusive","Insufficient to settle the question"],
      ["redistribution","Sharing something out in a different way"]
    ] },
    // Step 16
    { prompt: "Choose the term that fits the evidence.", pairs: [
      ["corroborate","Support a finding with another source"],
      ["qualify","Limit the scope of a claim"],
      ["refute","Show with evidence that a claim is false"],
      ["synthesize","Combine ideas from several sources"],
      ["attribute","Identify who supplied the idea"],
      ["assumption","An idea taken for granted"],
      ["limitation","A boundary on what a study can show"],
      ["inference","A conclusion drawn from clues"],
      ["counterexample","A case that challenges a general rule"],
      ["citation","A reference identifying a source"]
    ] }
  ];
  function getWarmUpCards(step) {
    step = Number(step);
    var set = WARM_UP[step - 1];
    if (!set) return [];
    return set.pairs.map(function (pair, i) {
      var base = i < 5 ? 0 : 5;
      var others = set.pairs.slice(base, base + 5).map(function (option) { return option[0]; });
      others.splice(i - base, 1);
      others.splice((i + step) % 4, 1);
      var answer = ([2, 0, 3, 1, 3, 2, 1, 0, 1, 2][i] + step) % 4;
      others.splice(answer, 0, pair[0]);
      return { id: 'warm-' + step + '-' + (i + 1), step: step, skillCode: 'warmup',
        prompt: set.prompt, stimulus: pair[1], choices: others, answer: answer, practice: true };
    });
  }

  var api = {
    preparePlacementItem: preparePlacementItem,
    matchedReviews: matchedReviews,
    schoolAlternates: schoolAlternates,
    getSchoolItems: getSchoolItems,
    stepRule: stepRule,
    LATER_CHECKS: LATER_CHECKS,
    getWarmUpCards: getWarmUpCards,
    TEACHER_LESSONS: TEACHER_LESSONS,
    VERSION: VERSION,
    STRANDS: STRANDS,
    SECONDARY_TRACKS: SECONDARY_TRACKS,
    MILESTONES: MILESTONES,
    ITEMS: ITEMS,
    PLACEMENT_ITEMS: PLACEMENT_ITEMS,
    getMilestone: getMilestone,
    preparePracticeItem: preparePracticeItem,
    getItemsForStep: getItemsForStep,
    getItemById: getItemById,
    getPlacementItemsForStep: getPlacementItemsForStep,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AlloReadingPathwayBank = api;
}(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this)));
