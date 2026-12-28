// AlloFlow Guided Reading Pathway — Deterministic Multi-Bank Generators, Tactile Items & Capstones.
// Plain UMD script for browser pages (window.AlloReadingPathwayGenerators) and Node (module.exports).
// Multiplies Guided Reading Pathway beyond its 100 core items using existing offline banks:
//   - packets_cat_pools/pool-01..10.json (960 pre-recorded words across Steps 3-10)
//   - packets_morphology_bank.js (288 multisyllabic words with syllables, morphemes, and context)
//   - Built-in tactile items: Elkonin sound_box_map, syllable_tap_split, pattern_sort_2bin
//   - Connected-reading Milestone Capstones for Steps 3-10
// Zero AI, zero accounts, zero external network calls, pure deterministic rules.
(function (root) {
  'use strict';

  var VERSION = 'alloflow-reading-pathway-generators/1';

  var GRAPHEME_TEAMS = ['igh', 'tch', 'dge', 'sh', 'ch', 'th', 'wh', 'ck', 'ng', 'ph', 'kn', 'wr', 'ai', 'ay', 'ee', 'ea', 'oa', 'oo', 'ou', 'ow', 'oi', 'oy', 'aw', 'au', 'ar', 'or', 'er', 'ir', 'ur', 'ff', 'll', 'ss', 'zz'];

  var STEP_RULE_INFO = {
    3: { title: 'Short Vowel CVC Mapping', body: 'Listen for three sounds. Check the short vowel in the middle.', strand: 'phonics', skillCode: 'cat_cvc', skillName: 'Short vowel CVC words' },
    4: { title: 'Digraphs & Doubled Endings', body: 'Look for two letters that work together to spell one consonant sound.', strand: 'phonics', skillCode: 'cat_digraph', skillName: 'Digraphs and doubled endings' },
    5: { title: 'Consonant Blends', body: 'Listen for the consonants next to each other. Keep each sound as you blend.', strand: 'phonics', skillCode: 'cat_blend', skillName: 'Consonant blends' },
    6: { title: 'Silent-e Long Vowels', body: 'Check the vowel sound. Look at the end of the word for a silent letter.', strand: 'phonics', skillCode: 'cat_vce', skillName: 'Silent-e long vowels' },
    7: { title: 'Vowel Teams & R-Controlled', body: 'Find the vowel and the letter beside it. Listen to how they sound together.', strand: 'phonics', skillCode: 'cat_vteam', skillName: 'Vowel teams and r-controlled' },
    8: { title: 'Complex Patterns & Soft C/G', body: 'Listen to the whole word. Look for a group of letters that spells one sound.', strand: 'phonics', skillCode: 'cat_complex', skillName: 'Complex spellings' },
    9: { title: 'Two-Syllable Division', body: 'Say the word slowly. Tap the two beats. Check the spelling of each part before putting them together.', strand: 'structural', skillCode: 'cat_two_syl', skillName: 'Two-syllable words' },
    10: { title: 'Multisyllabic Words & Affixes', body: 'Peel prefixes off the front and suffixes off the back to decode and understand longer words.', strand: 'structural', skillCode: 'cat_multi', skillName: 'Multisyllabic affixes' },
  };

  function hashSeed(str) {
    var h = 2166136261;
    var s = String(str || 'seed');
    for (var i = 0; i < s.length; i += 1) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function deterministicShuffle(arr, seedStr) {
    var out = arr.slice();
    var s = hashSeed(seedStr);
    for (var i = out.length - 1; i > 0; i -= 1) {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      var j = s % (i + 1);
      var tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function splitGraphemes(word) {
    var w = String(word || '').toLowerCase().replace(/[^a-z]/g, '');
    var out = [];
    var i = 0;
    while (i < w.length) {
      var matched = '';
      for (var t = 0; t < GRAPHEME_TEAMS.length; t += 1) {
        var team = GRAPHEME_TEAMS[t];
        if (w.slice(i, i + team.length) === team) {
          matched = team;
          break;
        }
      }
      if (matched) {
        out.push(matched);
        i += matched.length;
      } else {
        out.push(w.charAt(i));
        i += 1;
      }
    }
    return out;
  }

  function computeSplitIndices(syllables) {
    var parts = Array.isArray(syllables) ? syllables : [];
    var indices = [];
    var pos = 0;
    for (var i = 0; i < parts.length - 1; i += 1) {
      pos += String(parts[i] || '').length;
      if (pos > 0) indices.push(pos);
    }
    return indices;
  }

  // ==================== BUILT-IN TACTILE ITEMS (ALL STEPS 2-10) ====================

  function soundBoxItem(cfg) {
    var boxes = cfg.boxes.slice();
    var distractorTiles = (cfg.distractors || []).slice();
    var tray = deterministicShuffle(boxes.concat(distractorTiles), cfg.id + ':tray');
    return {
      id: cfg.id,
      itemType: 'sound_box_map',
      step: cfg.step,
      strand: cfg.strand || 'phonics',
      skillCode: cfg.skillCode,
      skillName: cfg.skillName,
      targetWord: cfg.word,
      prompt: cfg.prompt || ('Tap the sound tiles in order to build ' + cfg.word.toUpperCase() + '.'),
      stimulus: cfg.stimulus || (boxes.length + ' sound boxes'),
      boxes: boxes,
      tileTray: tray,
      guidedTiles: deterministicShuffle(boxes.concat(distractorTiles.slice(0, 1)), cfg.id + ':guided'),
      visualCue: boxes.map(function (b) { return '[' + b + ']'; }).join(' · '),
      guidedHint: cfg.guidedHint,
      choices: [cfg.word, cfg.alt1 || (cfg.word + 's'), cfg.alt2 || 'skip', cfg.alt3 || 'other'],
      answer: 0,
      guidedChoices: [cfg.word, cfg.alt1 || (cfg.word + 's')],
      guidedAnswer: 0,
      microLesson: cfg.microLesson,
    };
  }

  function patternSortItem(cfg) {
    return {
      id: cfg.id,
      itemType: 'pattern_sort_2bin',
      step: cfg.step,
      strand: cfg.strand || 'phonics',
      skillCode: cfg.skillCode,
      skillName: cfg.skillName,
      targetWord: cfg.sortCards[0] ? cfg.sortCards[0].word : cfg.id,
      prompt: cfg.prompt,
      stimulus: cfg.bins[0] + '   vs   ' + cfg.bins[1],
      bins: cfg.bins.slice(),
      sortCards: cfg.sortCards.slice(),
      visualCue: cfg.visualCue,
      guidedHint: cfg.guidedHint,
      choices: [cfg.bins[0], cfg.bins[1], 'Both', 'Neither'],
      answer: 0,
      guidedChoices: [cfg.bins[0], cfg.bins[1]],
      guidedAnswer: 0,
      microLesson: cfg.microLesson,
    };
  }

  function syllableSplitItem(cfg) {
    var word = cfg.syllables.join('');
    var splits = computeSplitIndices(cfg.syllables);
    return {
      id: cfg.id,
      itemType: 'syllable_tap_split',
      step: cfg.step,
      strand: cfg.strand || 'structural',
      skillCode: cfg.skillCode,
      skillName: cfg.skillName,
      targetWord: word,
      prompt: cfg.prompt || ('Tap between the letters to split ' + word.toUpperCase() + ' into parts.'),
      stimulus: word,
      word: word,
      syllables: cfg.syllables.slice(),
      splitIndices: splits,
      visualCue: cfg.syllables.map(function (p) { return '[' + p + ']'; }).join(' | '),
      guidedHint: cfg.guidedHint,
      choices: [cfg.syllables.join(' · '), word, word.slice(0, 1) + ' · ' + word.slice(1), word.slice(0, -1) + ' · ' + word.slice(-1)],
      answer: 0,
      guidedChoices: [cfg.syllables.join(' · '), word.slice(0, 1) + ' · ' + word.slice(1)],
      guidedAnswer: 0,
      microLesson: cfg.microLesson,
    };
  }

  var BUILTIN_TACTILE_ITEMS = [
    // Step 2: Sound boxes (short vowels)
    soundBoxItem({
      id: 'tac_s2_map', step: 2, skillCode: 'box_cvc_short', skillName: 'Sound-box mapping', word: 'map',
      boxes: ['m', 'a', 'p'], distractors: ['o', 'n'],
      guidedHint: 'Tap each box left to right: /m/, short /a/, /p/.',
      microLesson: {
        ruleTitle: 'One Sound Per Box',
        ruleBody: 'Say the word slowly and drop one letter into each sound box from left to right.',
        workedExamples: [{ word: 'map', breakdown: '[m] [a] [p]', cue: '3 boxes, 3 sounds.' }],
        checkPrompt: 'Which boxes match SUN?', checkStimulus: 'sun', checkChoices: ['[s] [u] [n]', '[s] [a] [n]'], checkAnswer: 0,
      },
    }),
    soundBoxItem({
      id: 'tac_s2_sit', step: 2, skillCode: 'box_cvc_short', skillName: 'Sound-box mapping', word: 'sit',
      boxes: ['s', 'i', 't'], distractors: ['a', 'p'],
      guidedHint: 'Short /i/ goes in the middle box between s and t.',
      microLesson: {
        ruleTitle: 'Hear the Middle Vowel',
        ruleBody: 'Stretch /sss-iii-t/ to hear short /i/ in box 2.',
        workedExamples: [{ word: 'sit', breakdown: '[s] [i] [t]', cue: 'Short /i/ in the middle.' }],
        checkPrompt: 'Which boxes match PIN?', checkStimulus: 'pin', checkChoices: ['[p] [i] [n]', '[p] [e] [n]'], checkAnswer: 0,
      },
    }),
    // Step 3: Sound boxes (CVC)
    soundBoxItem({
      id: 'tac_s3_hop', step: 3, skillCode: 'box_cvc', skillName: 'CVC sound boxes', word: 'hop',
      boxes: ['h', 'o', 'p'], distractors: ['a', 't'],
      guidedHint: 'Place /h/, short /o/, then /p/ into the three boxes.',
      microLesson: {
        ruleTitle: 'Three Sounds in CVC Words',
        ruleBody: 'Every CVC word fills three sound boxes: start consonant, short vowel, end consonant.',
        workedExamples: [{ word: 'hop', breakdown: '[h] [o] [p]', cue: 'Short o in box 2.' }],
        checkPrompt: 'Which spelling matches [c] [u] [b]?', checkStimulus: '[c] [u] [b]', checkChoices: ['cub', 'cab'], checkAnswer: 0,
      },
    }),
    soundBoxItem({
      id: 'tac_s3_web', step: 3, skillCode: 'box_cvc', skillName: 'CVC sound boxes', word: 'web',
      boxes: ['w', 'e', 'b'], distractors: ['i', 't'],
      guidedHint: 'Check the short /e/ vowel and the final /b/ sound.',
      microLesson: {
        ruleTitle: 'Check Box 2 and Box 3',
        ruleBody: 'Listen for short /e/ (edge) in box 2 and /b/ at the end.',
        workedExamples: [{ word: 'web', breakdown: '[w] [e] [b]', cue: '3 clear sounds.' }],
        checkPrompt: 'Which boxes match PEN?', checkStimulus: 'pen', checkChoices: ['[p] [e] [n]', '[p] [i] [n]'], checkAnswer: 0,
      },
    }),
    // Step 4: Sound boxes (digraph shares 1 box!) + 2-bin sort
    soundBoxItem({
      id: 'tac_s4_ship', step: 4, skillCode: 'box_digraph', skillName: 'Digraph sound boxes', word: 'ship',
      boxes: ['sh', 'i', 'p'], distractors: ['ch', 'a'],
      guidedHint: 'Two letters (sh) make ONE sound, so sh goes together inside box 1.',
      microLesson: {
        ruleTitle: 'Digraphs Share One Sound Box',
        ruleBody: 'sh, ch, th, and ck are two letters spelling ONE sound — put both letters in a single box.',
        workedExamples: [{ word: 'ship', breakdown: '[sh] [i] [p]', cue: '3 boxes, 4 letters.' }],
        checkPrompt: 'How do we map DUCK into 3 sound boxes?', checkStimulus: 'duck', checkChoices: ['[d] [u] [ck]', '[d] [u] [c] [k]'], checkAnswer: 0,
      },
    }),
    patternSortItem({
      id: 'tac_s4_sort', step: 4, skillCode: 'sort_sh_ch', skillName: 'Sort sh vs ch digraphs',
      prompt: 'Sort each word into the right digraph bucket (press 1 or 2).',
      bins: ['Starts or ends with SH', 'Starts or ends with CH'],
      sortCards: [
        { word: 'ship', bin: 0 },
        { word: 'chop', bin: 1 },
        { word: 'fish', bin: 0 },
        { word: 'chin', bin: 1 },
      ],
      visualCue: '[sh] = quiet blowing sound  ·  [ch] = crisp burst',
      guidedHint: 'Look at the two-letter consonant team in each word: sh or ch.',
      microLesson: {
        ruleTitle: 'Spot sh vs ch',
        ruleBody: 'Check whether s+h or c+h appears at the start or end of the word.',
        workedExamples: [{ word: 'ship / fish -> SH', breakdown: 'sh team', cue: 'Bucket 1' }, { word: 'chop / chin -> CH', breakdown: 'ch team', cue: 'Bucket 2' }],
        checkPrompt: 'Which bucket holds SHELL?', checkStimulus: 'shell', checkChoices: ['SH bucket', 'CH bucket'], checkAnswer: 0,
      },
    }),
    // Step 5: Sound boxes (4-sound blends) + 2-bin sort
    soundBoxItem({
      id: 'tac_s5_frog', step: 5, skillCode: 'box_blend', skillName: 'Blend sound boxes', word: 'frog',
      boxes: ['f', 'r', 'o', 'g'], distractors: ['l', 'a'],
      guidedHint: 'Each consonant in a blend gets its OWN sound box: [f] then [r].',
      microLesson: {
        ruleTitle: 'Blends Get Separate Sound Boxes',
        ruleBody: 'Unlike digraphs, each consonant in a blend keeps its own sound, so frog needs 4 boxes.',
        workedExamples: [{ word: 'frog', breakdown: '[f] [r] [o] [g]', cue: '4 sounds, 4 boxes.' }],
        checkPrompt: 'How many sound boxes does LAMP need?', checkStimulus: 'l · a · m · p', checkChoices: ['4 boxes: [l][a][m][p]', '3 boxes: [l][a][p]'], checkAnswer: 0,
      },
    }),
    patternSortItem({
      id: 'tac_s5_sort', step: 5, skillCode: 'sort_blend_pos', skillName: 'Beginning vs ending blend sort',
      prompt: 'Sort each word by where the consonant blend sits (press 1 or 2).',
      bins: ['Blend at the START', 'Blend at the END'],
      sortCards: [
        { word: 'frog', bin: 0 },
        { word: 'lamp', bin: 1 },
        { word: 'slip', bin: 0 },
        { word: 'tent', bin: 1 },
      ],
      visualCue: 'Start: [fr]og, [sl]ip  ·  End: la[mp], te[nt]',
      guidedHint: 'Find the two consonants sitting side by side: before the vowel or after the vowel?',
      microLesson: {
        ruleTitle: 'Find Where the Two Consonants Sit',
        ruleBody: 'Check left of the vowel for beginning blends (fr-, sl-) and right of the vowel for ending blends (-mp, -nt).',
        workedExamples: [{ word: 'frog -> start', breakdown: '[fr]-o-g', cue: 'Before vowel.' }, { word: 'lamp -> end', breakdown: 'l-a-[mp]', cue: 'After vowel.' }],
        checkPrompt: 'Where is the blend in HAND?', checkStimulus: 'h a n d', checkChoices: ['At the END (-nd)', 'At the START'], checkAnswer: 0,
      },
    }),
    // Step 6: 2-bin sort (Short CVC vs Silent-e)
    patternSortItem({
      id: 'tac_s6_sort', step: 6, skillCode: 'sort_cvc_vce', skillName: 'Short vowel vs Silent-e sort',
      prompt: 'Sort each word into Short Vowel (CVC) or Long Vowel (Silent-e).',
      bins: ['Short Vowel (no silent e)', 'Long Vowel (final silent e)'],
      sortCards: [
        { word: 'cap', bin: 0 },
        { word: 'cape', bin: 1 },
        { word: 'kit', bin: 0 },
        { word: 'kite', bin: 1 },
      ],
      visualCue: 'Short: c-[a]-p  ·  Long: c-[a]-p-[e]',
      guidedHint: 'Look at the end of the word: a final silent e signals a long vowel.',
      microLesson: {
        ruleTitle: 'Check the Final Letter First',
        ruleBody: 'Final silent e turns short CVC words into long VCe words (cap -> cape, hop -> hope).',
        workedExamples: [{ word: 'cap vs cape', breakdown: 'short /a/ vs long /ay/', cue: 'Final e is the signal.' }],
        checkPrompt: 'Which bucket holds HOPE?', checkStimulus: 'hope', checkChoices: ['Long Vowel (final silent e)', 'Short Vowel (no silent e)'], checkAnswer: 0,
      },
    }),
    // Step 7: 2-bin sort (Vowel team vs R-controlled)
    patternSortItem({
      id: 'tac_s7_sort', step: 7, skillCode: 'sort_vt_rctrl', skillName: 'Vowel team vs R-controlled sort',
      prompt: 'Sort each word into Vowel Team or R-Controlled Vowel.',
      bins: ['Vowel Team (ai, ea, oa, ee)', 'R-Controlled (ar, or, er, ur)'],
      sortCards: [
        { word: 'rain', bin: 0 },
        { word: 'star', bin: 1 },
        { word: 'boat', bin: 0 },
        { word: 'horn', bin: 1 },
      ],
      visualCue: 'Vowel Team: r-[ai]-n, b-[oa]-t  ·  R-Controlled: st-[ar], h-[or]-n',
      guidedHint: 'Check whether the vowel teams up with another vowel OR with the letter r.',
      microLesson: {
        ruleTitle: 'Spot the Vowel Partner',
        ruleBody: 'Two vowels side by side form a vowel team (ai, ea, oa); a vowel + r forms an r-controlled chunk (ar, or, er).',
        workedExamples: [{ word: 'leaf -> Vowel Team', breakdown: 'l-[ea]-f', cue: 'Two vowels.' }, { word: 'fern -> R-Controlled', breakdown: 'f-[er]-n', cue: 'Vowel + r.' }],
        checkPrompt: 'Which bucket holds SEED?', checkStimulus: 'seed', checkChoices: ['Vowel Team', 'R-Controlled'], checkAnswer: 0,
      },
    }),
    // Step 8: 2-bin sort (Soft c/g vs Hard c/g)
    patternSortItem({
      id: 'tac_s8_sort', step: 8, skillCode: 'sort_soft_hard_cg', skillName: 'Soft vs hard c and g sort',
      prompt: 'Sort each word: does C or G make its SOFT sound (/s/ or /j/) or HARD sound (/k/ or /g/)?',
      bins: ['Soft C/G (before e, i, y)', 'Hard C/G (before a, o, u)'],
      sortCards: [
        { word: 'city', bin: 0 },
        { word: 'cabin', bin: 1 },
        { word: 'gentle', bin: 0 },
        { word: 'garden', bin: 1 },
      ],
      visualCue: 'c/g + [e, i, y] -> soft (/s/, /j/)  ·  c/g + [a, o, u] -> hard (/k/, /g/)',
      guidedHint: 'Look at the single vowel right after c or g.',
      microLesson: {
        ruleTitle: 'The Next Vowel Decides Soft vs Hard',
        ruleBody: 'e, i, or y right after c or g makes it soft (city, gem); a, o, or u keeps it hard (cabin, garden).',
        workedExamples: [{ word: 'city -> Soft', breakdown: 'c + [i] -> /s/', cue: 'Followed by i.' }, { word: 'garden -> Hard', breakdown: 'g + [a] -> /g/', cue: 'Followed by a.' }],
        checkPrompt: 'Which bucket holds CENT?', checkStimulus: 'cent', checkChoices: ['Soft C/G', 'Hard C/G'], checkAnswer: 0,
      },
    }),
    // Step 9: Tap-to-split syllables
    syllableSplitItem({
      id: 'tac_s9_rabbit', step: 9, skillCode: 'split_vccv', skillName: 'Tap-to-split VCCV syllables',
      syllables: ['rab', 'bit'],
      guidedHint: 'Spot the twin consonants bb between the vowels and tap right between them.',
      microLesson: {
        ruleTitle: 'Divide Between Paired Consonants (VC|CV)',
        ruleBody: 'Tap the slot between the two middle consonants so both syllables stay closed with short vowels.',
        workedExamples: [{ word: 'rabbit', breakdown: 'rab | bit', cue: 'Split between b and b.' }],
        checkPrompt: 'Where do we split BASKET?', checkStimulus: 'basket', checkChoices: ['bas | ket', 'ba | sket'], checkAnswer: 0,
      },
    }),
    syllableSplitItem({
      id: 'tac_s9_candle', step: 9, skillCode: 'split_cle', skillName: 'Tap-to-split consonant-le',
      syllables: ['can', 'dle'],
      guidedHint: 'Count back three letters from the end (d-l-e) and tap right before the d.',
      microLesson: {
        ruleTitle: 'Count Back Three for Consonant-le',
        ruleBody: 'Keep the consonant glued to -le as the last syllable: can | dle, tur | tle, ma | ple.',
        workedExamples: [{ word: 'candle', breakdown: 'can | dle', cue: 'd-l-e stays together.' }],
        checkPrompt: 'Where do we split MAPLE?', checkStimulus: 'maple', checkChoices: ['ma | ple', 'map | le'], checkAnswer: 0,
      },
    }),
    // Step 10: Tap-to-split multisyllabic affixes
    syllableSplitItem({
      id: 'tac_s10_unhelpful', step: 10, skillCode: 'split_affixes', skillName: 'Tap-to-split prefix + base + suffix',
      syllables: ['un', 'help', 'ful'],
      prompt: 'Tap TWO divider slots to peel prefix + base + suffix in UNHELPFUL.',
      guidedHint: 'Peel un- off the front AND -ful off the back to isolate the base word help.',
      microLesson: {
        ruleTitle: 'Peel Front and Back to Reveal the Base',
        ruleBody: 'Tap after the prefix (un|) and before the suffix (|ful) to break long words into meaningful parts.',
        workedExamples: [{ word: 'unhelpful', breakdown: 'un | help | ful', cue: '3 clear parts.' }],
        checkPrompt: 'How do we peel DISAGREE?', checkStimulus: 'disagree', checkChoices: ['dis | agree', 'di | sagree'], checkAnswer: 0,
      },
    }),
  ];

  // ==================== CONNECTED-READING MILESTONE CAPSTONES (STEPS 3-10) ====================

  var MILESTONE_CAPSTONES = {
    3: {
      step: 3, title: 'Cottage Garden Mini-Story',
      passage: 'Ben had a tan pup named Gus. Gus ran to a big log by the sun-lit pond and sat on a red mat. When Ben held up a tin cup, Gus gave a quick hop and sat still.',
      questions: [
        { prompt: 'Where did Gus run first?', choices: ['To a big log', 'Into a dark van', 'Up a tall hill', 'Under a bed'], answer: 0 },
        { prompt: 'What made Gus give a quick hop?', choices: ['Ben held up a tin cup.', 'A bug bit his leg.', 'Rain fell on the mat.', 'A fish jumped in the pond.'], answer: 0 },
      ],
    },
    4: {
      step: 4, title: 'Pebble Brook Mini-Story',
      passage: 'Beth walked down the thin path to Pebble Brook with a small mesh net. Near the flat rock, she spotted a bright silver fish dart past a thick shell. Beth did not rush; she sat still on the soft moss and sketched the fish in her pad.',
      questions: [
        { prompt: 'What did Beth do instead of rushing?', choices: ['She sat and sketched the fish.', 'She threw a shell into the brook.', 'She ran back to the shop.', 'She put the fish in her net.'], answer: 0 },
        { prompt: 'Where did the silver fish dart?', choices: ['Past a thick shell', 'Into the small mesh net', 'Across the thin path', 'Over the soft moss'], answer: 0 },
      ],
    },
    5: {
      step: 5, title: 'Pine Ridge Camp Story',
      passage: 'Grant and Lin set up their small tent beside a flat stump on Pine Ridge. Before dusk fell, a crisp wind swept through the tall grass and bent the young ferns. Grant lit the camp lamp so they could check their trail map before supper.',
      questions: [
        { prompt: 'Why did Grant light the camp lamp?', choices: ['To check their trail map', 'To dry out a wet flag', 'To look for a lost tent peg', 'To signal another camper'], answer: 0 },
        { prompt: 'What did the crisp wind bend?', choices: ['The young ferns', 'The metal tent stakes', 'The wooden camp bench', 'The flat stump'], answer: 0 },
      ],
    },
    6: {
      step: 6, title: 'Lantern Gate Kite Day',
      passage: 'Kate built a wide kite from thin pine sticks, tape, and bright paper. She tied a long twine line to the frame and walked out to the open slope by the lake. Once a steady breeze rose, the kite began to glide high above the water.',
      questions: [
        { prompt: 'What materials did Kate use for her kite frame and body?', choices: ['Pine sticks, tape and paper', 'Wide reeds, wire and cloth', 'Thick oak planks and rope', 'Twine, glass beads and cloth'], answer: 0 },
        { prompt: 'When did the kite begin to glide high?', choices: ['Once a steady breeze rose', 'After the sun went down', 'While Kate stayed indoors', 'Before she tied the twine'], answer: 0 },
      ],
    },
    7: {
      step: 7, title: 'Stone Bridge Harbor Morning',
      passage: 'Early in the morning, gray clouds drifted north over the harbor. Grandpa checked the sturdy oak boat while Maya coiled the wet anchor rope. When the rain cleared at noon, a bright gleam shone across the water and the distant ferry sounded its low horn.',
      questions: [
        { prompt: 'When did the rain clear over the harbor?', choices: ['At noon', 'At midnight', 'Before sunrise', 'The next week'], answer: 0 },
        { prompt: 'What sound did Maya and Grandpa hear once the sky cleared?', choices: ['A ferry horn in the distance', 'Thunder rolling over the barn', 'A bird chirping in a fern', 'A bell ringing at the farm'], answer: 0 },
      ],
    },
    8: {
      step: 8, title: 'Compass Overlook Crossing',
      passage: 'Because damp fog lingered over the city river, engineers switched on the bright bridge lights an hour early. On the stone overlook, a cautious hawk watched the quiet water below while commuters crossed smoothly over the steel span.',
      questions: [
        { prompt: 'Why were the bridge lights switched on an hour early?', choices: ['Fog lingered over the river.', 'A storm broke a power line.', 'A hawk perched on the bridge.', 'Traffic stopped for repairs.'], answer: 0 },
        { prompt: 'Which word in the passage shows the hawk was watchful and careful?', choices: ['cautious', 'bright', 'steel', 'damp'], answer: 0 },
      ],
    },
    9: {
      step: 9, title: 'Timber Crossing Field Notes',
      passage: 'During autumn science walk, two students compared maple and pine trees along Timber Crossing. Both trees shelter small forest animals like rabbits and squirrels. However, maple trees drop their wide leaves before winter frost arrives, while pine trees hold onto their slender green needles all season.',
      questions: [
        { prompt: 'How do both maple and pine trees help forest animals?', choices: ['Both offer shelter to small animals.', 'Both trees drop needles for warm beds.', 'Both trees feed rabbits in every season.', 'Both trees offer high nests for birds.'], answer: 0 },
        { prompt: 'What is the main difference between maple and pine trees described here?', choices: ['Maples drop leaves while pines keep their green needles.', 'Maples grow along coasts while pines grow only in big cities.', 'Maples stay green all winter while pines drop needles.', 'Maples grow tall while pines stay as short as shrubs.'], answer: 0 },
      ],
    },
    10: {
      step: 10, title: 'Word-Parts Summit Innovation Brief',
      passage: 'Portable solar lanterns have become a helpful invention for clinics far from reliable power lines. Each lantern collects daytime sunlight in a compact battery and provides steady evening light without burning kerosene fuel. Because the units are reusable and predictable to maintain, local health workers can conserve money while keeping exam rooms bright after sunset.',
      questions: [
        { prompt: 'Which detail best explains how solar lanterns help clinics save money?', choices: ['They provide light without fuel costs.', 'They light the rooms only during winter.', 'They lower the cost of new power lines.', 'They deliver fuel to remote clinics.'], answer: 0 },
        { prompt: 'Using word parts (port = carry, -able = able to), what does PORTABLE tell us about the lanterns?', choices: ['They can be carried between rooms.', 'They must stay fixed to a stone wall.', 'They cannot be used indoors.', 'They light up only near a harbor.'], answer: 0 },
      ],
    },
  };

  // ==================== MULTI-BANK ITEM GENERATORS ====================

  function generateFromCatPool(poolJson, step, options) {
    var opts = options || {};
    var s = Math.round(Number(step) || 3);
    var tier = s - 2;
    if (!poolJson || !Array.isArray(poolJson.items) || tier < 1 || tier > 8) return [];
    var rule = STEP_RULE_INFO[s] || STEP_RULE_INFO[3];
    var seed = String(opts.seed || poolJson.poolId || 'pool') + ':step' + s;
    var matching = poolJson.items.filter(function (row) { return Number(row.tier) === tier; });
    var ordered = deterministicShuffle(matching, seed);

    return ordered.map(function (row, idx) {
      var word = String(row.word || '').trim();
      var choices = Array.isArray(row.choices) && row.choices.length >= 4
        ? row.choices.slice(0, 4)
        : [word, word + 's', word + 'ed', word + 'ing'];
      var shuffled = deterministicShuffle(choices, seed + ':' + row.id);
      var answer = shuffled.indexOf(word);
      if (answer < 0) {
        shuffled[0] = word;
        answer = 0;
      }
      var wrongAlt = shuffled.find(function (c) { return c !== word; }) || choices[1] || (word + 's');
      var guidedPair = deterministicShuffle([word, wrongAlt], seed + ':g:' + row.id);
      var guidedAnswer = guidedPair.indexOf(word);
      var graphemes = splitGraphemes(word);
      // Let the teacher model this word, then check a different recording
      // at the same level. Neither new option was on the preceding card.
      var fresh = null;
      for (var j = 1; j < ordered.length; j += 1) {
        var next = ordered[(idx + j) % ordered.length];
        if (!next.word || shuffled.indexOf(next.word) >= 0 || !Array.isArray(next.choices)) continue;
        var other = next.choices.find(function (c) { return c && c !== next.word && shuffled.indexOf(c) < 0; });
        if (other) { fresh = [next.word, other]; break; }
      }
      // A short custom pool can still provide a listening check.
      if (!fresh) fresh = shuffled.filter(function (c) { return c && c !== word; }).slice(0, 2);
      if (fresh.length !== 2) return null;
      var test = deterministicShuffle(fresh, seed + ':listen:' + row.id);

      // Every 4th CAT item on Steps 3-5 with 3-5 graphemes becomes an interactive Elkonin sound-box builder!
      if (s >= 3 && s <= 5 && idx % 4 === 2 && graphemes.length >= 3 && graphemes.length <= 5) {
        var extraTiles = deterministicShuffle(['a', 'e', 'i', 'o', 'u', 't', 'n', 's', 'r'].filter(function (ch) {
          return graphemes.indexOf(ch) < 0;
        }), seed + ':ex:' + row.id).slice(0, 2);
        return {
          id: 'cat_' + row.id,
          source: 'cat_pool',
          poolId: poolJson.poolId || 'pool',
          itemType: 'sound_box_map',
          step: s,
          strand: rule.strand,
          skillCode: rule.skillCode,
          skillName: rule.skillName,
          targetWord: word,
          audioDataUri: typeof row.audio === 'string' ? row.audio : '',
          prompt: 'Tap the sound tiles in order to spell the spoken word.',
          stimulus: graphemes.length + ' sound boxes (click Hear word)',
          boxes: graphemes,
          tileTray: deterministicShuffle(graphemes.concat(extraTiles), seed + ':tray:' + row.id),
          guidedTiles: deterministicShuffle(graphemes.concat(extraTiles.slice(0, 1)), seed + ':gt:' + row.id),
          visualCue: graphemes.map(function (g) { return '[' + g + ']'; }).join(' · '),
          guidedHint: rule.body,
          choices: shuffled,
          answer: answer,
          guidedChoices: guidedPair,
          guidedAnswer: guidedAnswer,
          microLesson: {
            ruleTitle: rule.title,
            ruleBody: rule.body,
            workedExamples: [{ word: word, breakdown: graphemes.map(function (g) { return '[' + g + ']'; }).join(' '), cue: graphemes.length + ' sound boxes.' }],
            checkPrompt: 'Listen for a new word. Which spelling matches?',
            checkAudioWord: fresh[0],
            checkStimulus: 'Hear the new word.',
            checkChoices: test,
            checkAnswer: test.indexOf(fresh[0]),
          },
        };
      }

      return {
        id: 'cat_' + row.id,
        source: 'cat_pool',
        poolId: poolJson.poolId || 'pool',
        itemType: 'mc',
        step: s,
        strand: rule.strand,
        skillCode: rule.skillCode,
        skillName: rule.skillName,
        targetWord: word,
        audioDataUri: typeof row.audio === 'string' ? row.audio : '',
        prompt: 'Listen to the word and pick the exact spelling.',
        stimulus: 'Tap "Hear word" to listen carefully.',
        choices: shuffled,
        answer: answer,
        guidedChoices: guidedPair,
        guidedAnswer: guidedAnswer,
        visualCue: graphemes.map(function (g) { return '[' + g + ']'; }).join(' · '),
        guidedHint: rule.body,
        microLesson: {
          ruleTitle: rule.title,
          ruleBody: rule.body,
          workedExamples: [
            { word: word, breakdown: graphemes.map(function (g) { return '[' + g + ']'; }).join(' '), cue: 'Check the spelling of the whole word.' },
          ],
          checkPrompt: 'Listen for a new word. Which spelling matches?',
          checkAudioWord: fresh[0],
          checkStimulus: 'Hear the new word.',
          checkChoices: test,
          checkAnswer: test.indexOf(fresh[0]),
        },
      };
    }).filter(Boolean);
  }

  function generateFromMorphologyBank(morphBank, step, options) {
    return morphologyActivities(morphBank, step, options, false);
  }

  // Voice preparation needs every source word in both valid activities.
  // Keep randomization, limits and alternation on the learner's route.
  function morphologyPracticeCatalog(morphBank, step, zone) {
    return morphologyActivities(morphBank, step, { zone: zone }, true);
  }

  function morphologyActivities(morphBank, step, options, catalog) {
    var opts = options || {};
    var s = Math.round(Number(step) || 10);
    if (!morphBank || typeof morphBank.allWords !== 'function' || (s !== 9 && s !== 10)) return [];
    var all = morphBank.allWords();
    var byWord = Object.create(null);
    all.forEach(function (entry) { byWord[entry.word] = entry; });
    var filtered = all.filter(function (entry) {
      var syls = Array.isArray(entry.syllables) ? entry.syllables : [];
      if (opts.zone) return entry.zone === opts.zone && syls.length >= 2;
      if (s === 9) return syls.length === 2;
      return syls.length >= 3;
    });
    var limit = Math.max(1, Math.min(60, Number(opts.limit) || 24));
    var picked = catalog ? filtered : deterministicShuffle(filtered, String(opts.seed || 'morph') + ':step' + s).slice(0, limit);
    var out = [];

    picked.forEach(function (entry, idx) {
      var word = String(entry.word || '').trim();
      var syls = Array.isArray(entry.syllables) ? entry.syllables : [];
      if (!word || syls.length < 2) return;
      var tip = entry.ruleTip || ('Break ' + word + ' into clear chunks: ' + syls.join(' · ') + '.');
      // The morphology bank pairs each entry with a transfer word.
      var partner = byWord[entry.transferWord];
      if (!partner || partner.word === word || (opts.zone && partner.zone !== opts.zone)) {
        partner = filtered.find(function (w) { return w.word !== word && w.setId === entry.setId; }) ||
          filtered.find(function (w) { return w.word !== word; });
      }
      var fresh = partner || entry;
      var parts = fresh.syllables.slice();
      var foil = parts.slice();
      var splitAt = parts.findIndex(function (p) { return /^[^aeiouy].+/i.test(p); });
      if (splitAt >= 0 && splitAt < parts.length - 1) {
        foil[splitAt + 1] = parts[splitAt].slice(1) + parts[splitAt + 1];
        foil[splitAt] = parts[splitAt].slice(0, 1);
      } else {
        foil.splice(0, 2, parts[0] + parts[1]);
      }

      // Alternate between tactile syllable_tap_split and academic meaning MC items!
      if ((catalog || idx % 2 === 0) && syls.join('').toLowerCase() === word.toLowerCase()) {
        out.push(syllableSplitItem({
          id: 'morph_split_' + word.toLowerCase(),
          step: s,
          strand: 'structural',
          skillCode: 'morph_' + String(entry.pattern || 'split').toLowerCase().replace(/[^a-z0-9]+/g, '_'),
          skillName: 'Syllable & word-part split (' + (entry.pattern || 'multisyllabic') + ')',
          syllables: syls,
          prompt: 'Tap between the letters to split ' + word.toUpperCase() + ' into ' + syls.length + ' syllables.',
          guidedHint: tip,
          microLesson: {
            ruleTitle: 'Break Long Words by Syllable Clues',
            ruleBody: tip,
            workedExamples: [{ word: word, breakdown: syls.join(' | '), cue: syls.length + ' parts.' }],
            checkPrompt: 'Which split matches the spoken syllables in this new word?',
            checkStimulus: fresh.word,
            checkAudioWord: fresh.word,
            checkChoices: [parts.join(' · '), foil.join(' · ')],
            checkAnswer: 0,
          },
        }));
        if (!catalog) return;
      }
      if (entry.meaning && Array.isArray(entry.distractors) && entry.distractors.length >= 3) {
        var choices = deterministicShuffle([entry.meaning].concat(entry.distractors.slice(0, 3)), 'morph_mc:' + word);
        var answer = choices.indexOf(entry.meaning);
        var alt = entry.distractors[0];
        var gPair = deterministicShuffle([entry.meaning, alt], 'morph_g:' + word);
        out.push({
          id: 'morph_mean_' + word.toLowerCase(),
          source: 'morphology_bank',
          itemType: 'mc',
          step: s,
          strand: 'vocabulary',
          skillCode: 'morph_meaning_' + String(entry.zone || 'bridge'),
          skillName: 'Meaning from word parts',
          targetWord: word,
          prompt: 'What does ' + word.toUpperCase() + ' mean in this sentence?',
          stimulus: entry.sentence || word,
          choices: choices,
          answer: answer,
          guidedChoices: gPair,
          guidedAnswer: gPair.indexOf(entry.meaning),
          visualCue: syls.map(function (p) { return '[' + p + ']'; }).join(' · '),
          guidedHint: tip,
          microLesson: {
            ruleTitle: 'Use Word Parts + Sentence Clues',
            ruleBody: tip,
            workedExamples: [{ word: word, breakdown: syls.join(' + '), cue: entry.meaning }],
            checkPrompt: 'Use the word parts and context. What does ' + fresh.word.toUpperCase() + ' mean?',
            checkStimulus: fresh.sentence || fresh.word,
            checkChoices: [fresh.meaning, (fresh.distractors && fresh.distractors[0]) || entry.meaning],
            checkAnswer: 0,
          },
        });
      }
    });
    return out;
  }

  function getDeepBanks() {
    if (root && root.AlloReadingPathwayDeepBanks) return root.AlloReadingPathwayDeepBanks;
    if (typeof require === 'function') {
      try { return require('./packets_pathway_deep_banks.js'); } catch (_) {}
    }
    return null;
  }

  function getExpandedModes() {
    if (root && root.AlloReadingPathwayExpandedModes) return root.AlloReadingPathwayExpandedModes;
    if (typeof require === 'function') {
      try { return require('./packets_pathway_expanded_modes.js'); } catch (_) {}
    }
    return null;
  }

  function getMiniBooks() {
    if (root && root.AlloReadingPathwayMiniBooks) return root.AlloReadingPathwayMiniBooks;
    if (typeof require === 'function') {
      try { return require('./packets_pathway_minibooks.js'); } catch (_) {}
    }
    return null;
  }

  function getTactileItemsForStep(step) {
    var s = Math.round(Number(step) || 1);
    var base = BUILTIN_TACTILE_ITEMS.filter(function (it) { return it.step === s; });
    var deep = getDeepBanks();
    if (deep && Array.isArray(deep.EXTRA_TACTILE_ITEMS)) {
      deep.EXTRA_TACTILE_ITEMS.forEach(function (it) {
        if (it.step === s) base.push(it);
      });
    }
    var exp = getExpandedModes();
    if (exp && typeof exp.getExpandedTactileForStep === 'function') {
      exp.getExpandedTactileForStep(s).forEach(function (it) { base.push(it); });
    }
    var mb = getMiniBooks();
    if (mb && typeof mb.getDictationItemsForStep === 'function') {
      mb.getDictationItemsForStep(s).forEach(function (it) { base.push(it); });
    }
    if (mb && typeof mb.getClauseItemsForStep === 'function') {
      mb.getClauseItemsForStep(s).forEach(function (it) { base.push(it); });
    }
    return base;
  }

  function getPowerUp() {
    if (root && root.AlloReadingPathwayPowerUp) return root.AlloReadingPathwayPowerUp;
    if (typeof require === 'function') {
      try { return require('./packets_pathway_powerup.js'); } catch (_) {}
    }
    return null;
  }

  var LISTENING_STORIES = {
    1: {
      step: 1, form: 'B', audioFirst: true, title: 'A Bell for Nell',
      sentences: ['Nell had a bell on her red sled.', 'The bell fell off in the snow.', 'Her pup dug it out.'],
      questions: [
        { prompt: 'Who found the bell?', choices: ['Her pup', 'Nell', 'A small bird'], answer: 0 },
        { kind: 'evidence_click', prompt: 'Which sentence tells where the bell fell?', evidenceIndex: 1 }
      ]
    },
    2: {
      step: 2, form: 'B', audioFirst: true, title: 'The Wet Cap',
      sentences: ['Max set his cap on the deck.', 'A big drop hit the cap.', 'Max hung the wet cap on a peg.'],
      questions: [
        { prompt: 'What did Max do last?', choices: ['He hung up his cap.', 'He set his cap on the deck.', 'He put on his cap.'], answer: 0 },
        { kind: 'evidence_click', prompt: 'Which sentence tells how the cap got wet?', evidenceIndex: 1 }
      ]
    }
  };

  // Keep passage order intact for evidence questions. The other choices
  // have a stable order per story. A repeated tap on the same button
  // cannot pass a two-question check, even on a redraw or offline.
  function prepareStory(cap) {
    var form = cap.form || 'A';
    var avoid = cap.questions.find(function (q) { return q.kind === 'evidence_click'; });
    var prior = avoid ? avoid.evidenceIndex : -1;
    var questions = cap.questions.map(function (q, index) {
      if (!Array.isArray(q.choices) || q.choices.length < 2) return q;
      var seed = cap.step + '/' + form + '/' + index + '/' + cap.title;
      var slots = q.choices.map(function (_, n) { return n; }).filter(function (n) { return n !== prior; });
      var key = slots[hashSeed(seed) % slots.length];
      if (!avoid && q.choices.length === 4 && cap.questions.length === 2) {
        // Consecutive pairs of four-way stories use every position once.
        var number = cap.step - 1;
        var order = deterministicShuffle([0, 1, 2, 3], 'story/' + Math.floor(number / 2));
        key = order[(number % 2) * 2 + index];
      }
      var choices = q.choices.slice();
      var correct = choices.splice(q.answer, 1)[0];
      choices = deterministicShuffle(choices, seed);
      choices.splice(key, 0, correct);
      prior = key;
      return Object.assign({}, q, { choices: choices, answer: key });
    });
    return Object.assign({}, cap, {
      form: form, passage: cap.passage || cap.sentences.join(' '),
      sentences: cap.sentences || cap.passage.match(/[^.!?]+[.!?]+|[^.!?]+$/g).map(function (line) { return line.trim(); }),
      questions: questions
    });
  }

  function getCapstonesForStep(step) {
    var s = Math.round(Number(step) || 1);
    var out = [];
    if (MILESTONE_CAPSTONES[s]) out.push(MILESTONE_CAPSTONES[s]);
    var deep = getDeepBanks();
    if (deep && typeof deep.getExtraCapstonesForStep === 'function') {
      deep.getExtraCapstonesForStep(s).forEach(function (c) { out.push(c); });
    }
    if (LISTENING_STORIES[s]) out.push(LISTENING_STORIES[s]);
    var exp = getExpandedModes();
    if (exp && typeof exp.getFormCCapstone === 'function') {
      var fc = exp.getFormCCapstone(s);
      if (fc) out.push(fc);
    }
    var pu = getPowerUp();
    if (pu && typeof pu.getPowerUpCapstones === 'function') {
      out = out.concat(pu.getPowerUpCapstones(s));
    } else if (pu && typeof pu.getPowerUpCapstone === 'function') {
      var pc = pu.getPowerUpCapstone(s);
      if (pc) out.push(pc);
    }
    return out.map(prepareStory);
  }

  function getCapstoneForStep(step, formIndex) {
    var list = getCapstonesForStep(step);
    if (!list.length) return null;
    var idx = Math.max(0, Math.round(Number(formIndex) || 0)) % list.length;
    return list[idx];
  }

  var api = {
    VERSION: VERSION,
    BUILTIN_TACTILE_ITEMS: BUILTIN_TACTILE_ITEMS,
    MILESTONE_CAPSTONES: MILESTONE_CAPSTONES,
    splitGraphemes: splitGraphemes,
    computeSplitIndices: computeSplitIndices,
    generateFromCatPool: generateFromCatPool,
    generateFromMorphologyBank: generateFromMorphologyBank,
    morphologyPracticeCatalog: morphologyPracticeCatalog,
    getTactileItemsForStep: getTactileItemsForStep,
    getCapstoneForStep: getCapstoneForStep,
    getCapstonesForStep: getCapstonesForStep,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AlloReadingPathwayGenerators = api;
}(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this)));
