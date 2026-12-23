// Expanded Offline Generators, Zero-Reading Audio-Picture Mode, Phrase-Scoop Fluency,
// and Evidence-Highlighting Form C Capstones for the Guided Reading Pathway (Wave 5).
// Plain UMD script (window.AlloReadingPathwayExpandedModes / module.exports).
// Zero AI, zero network, pure DOM nodes only, zero grade labels on K-5 student copy.
(function (root) {
  'use strict';

  var VERSION = 'alloflow-reading-pathway-expanded-modes/1';

  function hashSeed(str) {
    var s = String(str || 'exp');
    var h = 2166136261;
    for (var i = 0; i < s.length; i += 1) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function shuffle(list, seedStr) {
    var arr = Array.isArray(list) ? list.slice() : [];
    var s = hashSeed(seedStr);
    for (var i = arr.length - 1; i > 0; i -= 1) {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      var j = s % (i + 1);
      var t = arr[i];
      arr[i] = arr[j];
      arr[j] = t;
    }
    return arr;
  }

  // ==================== 1. PURE-DATA SVG PICTURE SPECS (ZERO MARKUP STRINGS, STRICT CSP SAFE) ====================
  // Each icon is a list of pure geometric primitives rendered via document.createElementNS.
  var PICTURE_SPECS = {
    sun: { label: 'sun', bg: '#fef3c7', shapes: [['circle', { cx: 32, cy: 32, r: 12, fill: '#f59e0b' }], ['line', { x1: 32, y1: 6, x2: 32, y2: 14, stroke: '#d97706', 'stroke-width': 4 }], ['line', { x1: 32, y1: 50, x2: 32, y2: 58, stroke: '#d97706', 'stroke-width': 4 }], ['line', { x1: 6, y1: 32, x2: 14, y2: 32, stroke: '#d97706', 'stroke-width': 4 }], ['line', { x1: 50, y1: 32, x2: 58, y2: 32, stroke: '#d97706', 'stroke-width': 4 }]] },
    cat: { label: 'cat', bg: '#ffedd5', shapes: [['polygon', { points: '16,24 22,10 28,22', fill: '#ea580c' }], ['polygon', { points: '48,24 42,10 36,22', fill: '#ea580c' }], ['circle', { cx: 32, cy: 35, r: 16, fill: '#fb923c' }], ['circle', { cx: 26, cy: 32, r: 2.5, fill: '#1e293b' }], ['circle', { cx: 38, cy: 32, r: 2.5, fill: '#1e293b' }], ['polygon', { points: '30,37 34,37 32,40', fill: '#be123c' }]] },
    hat: { label: 'hat', bg: '#e0f2fe', shapes: [['rect', { x: 18, y: 18, width: 28, height: 22, rx: 6, fill: '#0284c7' }], ['rect', { x: 8, y: 38, width: 48, height: 8, rx: 4, fill: '#0369a1' }], ['rect', { x: 18, y: 32, width: 28, height: 5, fill: '#f59e0b' }]] },
    dog: { label: 'dog', bg: '#fef3c7', shapes: [['rect', { x: 11, y: 20, width: 9, height: 22, rx: 4, fill: '#92400e' }], ['rect', { x: 44, y: 20, width: 9, height: 22, rx: 4, fill: '#92400e' }], ['circle', { cx: 32, cy: 34, r: 15, fill: '#d97706' }], ['circle', { cx: 27, cy: 31, r: 2.5, fill: '#1e293b' }], ['circle', { cx: 37, cy: 31, r: 2.5, fill: '#1e293b' }], ['circle', { cx: 32, cy: 38, r: 3.5, fill: '#1e293b' }]] },
    fish: { label: 'fish', bg: '#cffafe', shapes: [['polygon', { points: '46,32 58,20 58,44', fill: '#0891b2' }], ['ellipse', { cx: 30, cy: 32, rx: 18, ry: 12, fill: '#06b6d4' }], ['circle', { cx: 21, cy: 29, r: 2.5, fill: '#0f172a' }]] },
    bus: { label: 'bus', bg: '#fef9c3', shapes: [['rect', { x: 10, y: 18, width: 44, height: 24, rx: 5, fill: '#eab308' }], ['rect', { x: 15, y: 22, width: 10, height: 9, fill: '#e0f2fe' }], ['rect', { x: 28, y: 22, width: 10, height: 9, fill: '#e0f2fe' }], ['rect', { x: 41, y: 22, width: 9, height: 9, fill: '#e0f2fe' }], ['circle', { cx: 20, cy: 44, r: 5, fill: '#1e293b' }], ['circle', { cx: 44, cy: 44, r: 5, fill: '#1e293b' }]] },
    cup: { label: 'cup', bg: '#fce7f3', shapes: [['rect', { x: 16, y: 20, width: 26, height: 26, rx: 4, fill: '#db2777' }], ['circle', { cx: 45, cy: 32, r: 7, fill: 'none', stroke: '#db2777', 'stroke-width': 4 }]] },
    bed: { label: 'bed', bg: '#ede9fe', shapes: [['rect', { x: 10, y: 30, width: 44, height: 14, rx: 3, fill: '#7c3aed' }], ['rect', { x: 10, y: 18, width: 6, height: 32, fill: '#4c1d95' }], ['rect', { x: 48, y: 28, width: 6, height: 22, fill: '#4c1d95' }], ['rect', { x: 18, y: 24, width: 12, height: 7, rx: 3, fill: '#ffffff' }]] },
    pig: { label: 'pig', bg: '#fce7f3', shapes: [['circle', { cx: 32, cy: 34, r: 16, fill: '#f472b6' }], ['ellipse', { cx: 32, cy: 38, rx: 8, ry: 5.5, fill: '#fbcfe8' }], ['circle', { cx: 29, cy: 38, r: 1.6, fill: '#9d174d' }], ['circle', { cx: 35, cy: 38, r: 1.6, fill: '#9d174d' }], ['circle', { cx: 26, cy: 29, r: 2.2, fill: '#1e293b' }], ['circle', { cx: 38, cy: 29, r: 2.2, fill: '#1e293b' }]] },
    map: { label: 'map', bg: '#dcfce7', shapes: [['polygon', { points: '10,16 25,12 25,50 10,54', fill: '#bbf7d0', stroke: '#15803d', 'stroke-width': 2 }], ['polygon', { points: '25,12 40,16 40,54 25,50', fill: '#dcfce7', stroke: '#15803d', 'stroke-width': 2 }], ['polygon', { points: '40,16 54,12 54,50 40,54', fill: '#bbf7d0', stroke: '#15803d', 'stroke-width': 2 }], ['circle', { cx: 33, cy: 31, r: 4, fill: '#dc2626' }]] },
    bug: { label: 'bug', bg: '#fee2e2', shapes: [['circle', { cx: 32, cy: 36, r: 14, fill: '#dc2626' }], ['circle', { cx: 32, cy: 20, r: 7, fill: '#1e293b' }], ['line', { x1: 32, y1: 22, x2: 32, y2: 50, stroke: '#1e293b', 'stroke-width': 2.5 }], ['circle', { cx: 25, cy: 34, r: 2.5, fill: '#1e293b' }], ['circle', { cx: 39, cy: 34, r: 2.5, fill: '#1e293b' }]] },
    net: { label: 'net', bg: '#e0e7ff', shapes: [['rect', { x: 14, y: 14, width: 36, height: 30, rx: 4, fill: '#ffffff', stroke: '#4338ca', 'stroke-width': 3 }], ['line', { x1: 26, y1: 14, x2: 26, y2: 44, stroke: '#4338ca', 'stroke-width': 2 }], ['line', { x1: 38, y1: 14, x2: 38, y2: 44, stroke: '#4338ca', 'stroke-width': 2 }], ['line', { x1: 14, y1: 24, x2: 50, y2: 24, stroke: '#4338ca', 'stroke-width': 2 }], ['line', { x1: 14, y1: 34, x2: 50, y2: 34, stroke: '#4338ca', 'stroke-width': 2 }]] },
    fan: { label: 'fan', bg: '#f1f5f9', shapes: [['circle', { cx: 32, cy: 28, r: 16, fill: '#e2e8f0', stroke: '#475569', 'stroke-width': 3 }], ['circle', { cx: 32, cy: 28, r: 5, fill: '#0f766e' }], ['rect', { x: 29, y: 44, width: 6, height: 10, fill: '#475569' }], ['rect', { x: 20, y: 52, width: 24, height: 4, rx: 2, fill: '#334155' }]] },
    log: { label: 'log', bg: '#fef3c7', shapes: [['rect', { x: 12, y: 24, width: 40, height: 18, rx: 8, fill: '#92400e' }], ['ellipse', { cx: 48, cy: 33, rx: 5, ry: 9, fill: '#fde68a', stroke: '#78350f', 'stroke-width': 2 }]] },
    pan: { label: 'pan', bg: '#e2e8f0', shapes: [['circle', { cx: 26, cy: 34, r: 15, fill: '#334155' }], ['circle', { cx: 26, cy: 34, r: 10, fill: '#64748b' }], ['rect', { x: 39, y: 30, width: 17, height: 7, rx: 3, fill: '#1e293b' }]] },
    rug: { label: 'rug', bg: '#ffedd5', shapes: [['rect', { x: 10, y: 18, width: 44, height: 28, rx: 3, fill: '#ea580c' }], ['rect', { x: 16, y: 24, width: 32, height: 16, fill: '#fed7aa' }], ['rect', { x: 24, y: 28, width: 16, height: 8, fill: '#c2410c' }]] },
  };

  // ==================== 2. TACTILE MODE #6: ZERO-READING AUDIO-PICTURE MATCH (16 ITEMS, STEPS 1-2) ====================
  // Tuple: [id, step, phonemeKey, targetWord, prompt, distractors[3], hint]
  var PICTURE_MATCH_ROWS = [
    ['pic_s1_sun', 1, 's', 'sun', 'Listen to /s/. Tap the picture that begins with /s/.', ['cat', 'bed', 'dog'], 'Stretch the first sound: sss-un.'],
    ['pic_s1_map', 1, 'm', 'map', 'Listen to /m/. Tap the picture that begins with /m/.', ['sun', 'hat', 'cup'], 'Close your lips to hum /m/ at the start of map.'],
    ['pic_s1_cat', 1, 'k', 'cat', 'Listen to /k/. Tap the picture that begins with /k/.', ['fish', 'bus', 'log'], 'Cat starts with a crisp /k/ sound.'],
    ['pic_s1_hat', 1, 'h', 'hat', 'Listen to /h/. Tap the picture that begins with /h/.', ['pig', 'net', 'bug'], 'Feel warm breath for /h/ at the start of hat.'],
    ['pic_s1_dog', 1, 'd', 'dog', 'Listen to /d/. Tap the picture that begins with /d/.', ['sun', 'fan', 'map'], 'Dog starts with a voiced /d/ tap.'],
    ['pic_s1_fish', 1, 'f', 'fish', 'Listen to /f/. Tap the picture that begins with /f/.', ['bed', 'rug', 'cat'], 'Fish starts with quiet air through teeth: fff-ish.'],
    ['pic_s1_bus', 1, 'b', 'bus', 'Listen to /b/. Tap the picture that begins with /b/.', ['pan', 'log', 'hat'], 'Bus pops open with voiced /b/.'],
    ['pic_s1_pig', 1, 'p', 'pig', 'Listen to /p/. Tap the picture that begins with /p/.', ['dog', 'sun', 'net'], 'Pig begins with a quiet puff of air /p/.'],
    ['pic_s2_rhyme_cat', 2, 'a', 'hat', 'Tap the picture that rhymes with CAT.', ['dog', 'bus', 'cup'], 'Cat and hat both end with -at.'],
    ['pic_s2_rhyme_bug', 2, 'u', 'rug', 'Tap the picture that rhymes with BUG.', ['fan', 'bed', 'fish'], 'Bug and rug both end with -ug.'],
    ['pic_s2_rhyme_pan', 2, 'a', 'fan', 'Tap the picture that rhymes with PAN.', ['pig', 'log', 'net'], 'Pan and fan both end with -an.'],
    ['pic_s2_mid_a', 2, 'a', 'map', 'Listen to short /a/. Tap the picture with short /a/ in the middle.', ['bed', 'pig', 'bus'], 'Stretch the middle vowel: m-aaa-p.'],
    ['pic_s2_mid_e', 2, 'e', 'net', 'Listen to short /e/. Tap the picture with short /e/ in the middle.', ['cat', 'dog', 'cup'], 'Stretch the middle vowel: n-eee-t.'],
    ['pic_s2_mid_i', 2, 'i', 'fish', 'Listen to short /i/. Tap the picture with short /i/ in the middle.', ['sun', 'hat', 'log'], 'Stretch the middle vowel: f-iii-sh.'],
    ['pic_s2_mid_o', 2, 'o', 'log', 'Listen to short /o/. Tap the picture with short /o/ in the middle.', ['cup', 'bed', 'map'], 'Open round short /o/ sits in the middle of log.'],
    ['pic_s2_mid_u', 2, 'u', 'cup', 'Listen to short /u/. Tap the picture with short /u/ in the middle.', ['pan', 'net', 'pig'], 'Relaxed short /u/ sits in the middle of cup.'],
  ];

  function buildPictureSoundMatchItems() {
    return PICTURE_MATCH_ROWS.map(function (r) {
      var cards = shuffle([r[3]].concat(r[5]), r[0] + ':cards');
      var answer = cards.indexOf(r[3]);
      var gCards = shuffle([r[3], r[5][0]], r[0] + ':g');
      return {
        id: r[0],
        source: 'expanded_picture_mode',
        itemType: 'picture_sound_match',
        audioFirst: true,
        phonemeKey: r[2],
        step: r[1],
        strand: r[1] === 1 ? 'phonological' : 'phonics',
        skillCode: 'pic_match_' + r[2] + '_' + r[3],
        skillName: 'Audio-Picture Sound Match (' + r[3] + ')',
        targetWord: r[3],
        prompt: r[4],
        stimulus: '/' + r[2] + '/',
        pictureChoices: cards,
        guidedPictureChoices: gCards,
        choices: cards,
        answer: answer,
        guidedChoices: gCards,
        guidedAnswer: gCards.indexOf(r[3]),
        visualCue: r[3].toUpperCase() + ' (' + r[6] + ')',
        guidedHint: r[6],
        microLesson: {
          ruleTitle: 'Listen and Match the Picture Sound',
          ruleBody: r[6],
          workedExamples: [{ word: r[3], breakdown: '/' + r[2] + '/ -> ' + r[3], cue: r[6] }],
          checkPrompt: 'Which picture matches the sound in ' + r[3].toUpperCase() + '?',
          checkStimulus: r[3],
          checkChoices: [r[3], r[5][1] || r[5][0]],
          checkAnswer: 0,
        },
      };
    });
  }

  // ==================== 3. TACTILE MODE #7: FLUENCY PHRASE-SCOOP PROSODY (16 ITEMS, STEPS 3-10) ====================
  // Tuple: [id, step, words[], correctBreakAfterIndices[], promptCue, hint]
  // Break index k means insert a phrase pause AFTER words[k] (0-indexed).
  var PHRASE_SCOOP_ROWS = [
    ['scoop_s3_1', 3, ['The', 'red', 'fox', 'sat', 'on', 'a', 'mat.'], [2, 3], 'Tap between words to scoop this sentence into 3 smooth reading phrases (Who / Action / Where).', 'Group "The red fox" | "sat" | "on a mat."'],
    ['scoop_s3_2', 3, ['My', 'big', 'pup', 'ran', 'in', 'the', 'sun.'], [2, 3], 'Scoop this sentence into 3 natural phrases.', 'Read "My big pup" | "ran" | "in the sun."'],
    ['scoop_s4_1', 4, ['The', 'thin', 'ship', 'sailed', 'past', 'the', 'dock.'], [2, 3], 'Scoop this digraph sentence into 3 smooth phrases.', 'Pause gently after "The thin ship" and "sailed".'],
    ['scoop_s4_2', 4, ['Beth', 'and', 'Chad', 'ate', 'fresh', 'fish', 'chips.'], [2, 3], 'Scoop Who / Action / What into smooth chunks.', 'Read "Beth and Chad" | "ate" | "fresh fish chips."'],
    ['scoop_s5_1', 5, ['A', 'swift', 'frog', 'jumped', 'onto', 'the', 'plant.'], [2, 3], 'Scoop this blend sentence so it sounds like smooth speech.', 'Group "A swift frog" | "jumped" | "onto the plant."'],
    ['scoop_s5_2', 5, ['Grant', 'packed', 'crisp', 'snacks', 'for', 'the', 'trip.'], [0, 3], 'Scoop into smooth phrases: Who / Did What / Why.', 'Read "Grant" | "packed crisp snacks" | "for the trip."'],
    ['scoop_s6_1', 6, ['June', 'rode', 'her', 'bike', 'beside', 'the', 'lake.'], [0, 3], 'Scoop Who / Action+What / Where for fluent reading.', 'Group "June" | "rode her bike" | "beside the lake."'],
    ['scoop_s6_2', 6, ['A', 'bright', 'kite', 'rose', 'above', 'the', 'pines.'], [2, 3], 'Mark the two natural breath pauses in this sentence.', 'Read "A bright kite" | "rose" | "above the pines."'],
    ['scoop_s7_1', 7, ['The', 'wooden', 'boat', 'steered', 'along', 'the', 'coast.'], [2, 3], 'Scoop Subject / Verb / Prepositional Phrase smoothly.', 'Group "The wooden boat" | "steered" | "along the coast."'],
    ['scoop_s7_2', 7, ['Warm', 'spring', 'rain', 'soaked', 'the', 'garden', 'soil.'], [2, 3], 'Tap where a fluent reader pauses naturally.', 'Read "Warm spring rain" | "soaked" | "the garden soil."'],
    ['scoop_s8_1', 8, ['The', 'gentle', 'osprey', 'glided', 'over', 'the', 'bridge.'], [2, 3], 'Scoop this sentence into three expressive chunks.', 'Group "The gentle osprey" | "glided" | "over the bridge."'],
    ['scoop_s8_2', 8, ['Our', 'science', 'club', 'sketched', 'shells', 'at', 'dawn.'], [2, 4], 'Mark the natural phrasing breaks (Who / What / When).', 'Read "Our science club" | "sketched shells" | "at dawn."'],
    ['scoop_s9_1', 9, ['Local', 'volunteers', 'planted', 'native', 'maple', 'trees', 'yesterday.'], [1, 5], 'Scoop this multisyllabic sentence for calm academic prosody.', 'Group "Local volunteers" | "planted native maple trees" | "yesterday."'],
    ['scoop_s9_2', 9, ['The', 'rain', 'garden', 'captures', 'storm', 'water', 'efficiently.'], [2, 5], 'Scoop Subject / Predicate / How cleanly.', 'Read "The rain garden" | "captures storm water" | "efficiently."'],
    ['scoop_s10_1', 10, ['Coastal', 'researchers', 'analyzed', 'daily', 'tide', 'records', 'carefully.'], [1, 5], 'Mark the 2 phrasing pauses in this academic sentence.', 'Group "Coastal researchers" | "analyzed daily tide records" | "carefully."'],
    ['scoop_s10_2', 10, ['Portable', 'harbor', 'sensors', 'provide', 'reliable', 'water', 'data.'], [2, 3], 'Scoop Subject / Action / Object smoothly.', 'Read "Portable harbor sensors" | "provide" | "reliable water data."'],
  ];

  function formatScooped(words, breaks) {
    var parts = [];
    var cur = [];
    words.forEach(function (w, idx) {
      cur.push(w);
      if (breaks.indexOf(idx) >= 0) {
        parts.push(cur.join(' '));
        cur = [];
      }
    });
    if (cur.length) parts.push(cur.join(' '));
    return parts.join('  /  ');
  }

  function buildPhraseScoopItems() {
    return PHRASE_SCOOP_ROWS.map(function (r) {
      var scooped = formatScooped(r[2], r[3]);
      var choppy = r[2].slice(0, 1).join(' ') + ' / ' + r[2].slice(1).join(' ');
      return {
        id: r[0],
        source: 'expanded_phrase_fluency',
        itemType: 'fluency_phrase_scoop',
        step: r[1],
        strand: 'fluency',
        skillCode: 'prosody_scoop_s' + r[1],
        skillName: 'Phrased Reading & Prosody',
        targetWord: r[2][0],
        prompt: r[4],
        stimulus: r[2].join(' '),
        phraseWords: r[2],
        expectedBreaks: r[3].slice().sort(function (a, b) { return a - b; }),
        choices: [scooped, choppy],
        answer: 0,
        guidedChoices: [scooped, choppy],
        guidedAnswer: 0,
        visualCue: scooped,
        guidedHint: r[5],
        microLesson: {
          ruleTitle: 'Scoop Meaning Chunks Together',
          ruleBody: 'Fluent readers do not read word-by-word like a robot. Group Who/What, Action, and Where/When into smooth scoops.',
          workedExamples: [{ word: 'Smooth phrasing', breakdown: scooped, cue: r[5] }],
          checkPrompt: 'Which phrasing sounds smoother when read aloud?',
          checkStimulus: r[2].join(' '),
          checkChoices: [scooped, choppy],
          checkAnswer: 0,
        },
      };
    });
  }

  // ==================== 4. FORM C CAPSTONES WITH EVIDENCE SENTENCE HIGHLIGHTING (STEPS 1-10) ====================
  var FORM_C_CAPSTONES = {
    1: {
      step: 1, form: 'C', audioFirst: true, title: 'The Big Dog in the Sun (Evidence Listening)',
      sentences: [
        'A big brown dog sat in the warm sun.',
        'A tiny red bug landed on a flat log.',
        'The dog wagged his tail and took a calm nap.',
      ],
      questions: [
        { kind: 'mc', prompt: 'Where did the tiny red bug land?', choices: ['On a flat log', 'In a blue cup', 'On a soft bed'], answer: 0 },
        { kind: 'evidence_click', prompt: 'Tap the sentence that tells what the dog did at the end.', evidenceIndex: 2 },
      ],
    },
    2: {
      step: 2, form: 'C', audioFirst: true, title: 'Pam and the Red Net (Evidence Listening)',
      sentences: [
        'Pam held a small red net beside the pond.',
        'A green frog sat on a wide wet pad.',
        'Pam smiled softly and let the frog hop away.',
      ],
      questions: [
        { kind: 'mc', prompt: 'What color was Pam\'s net?', choices: ['Red', 'Blue', 'Yellow'], answer: 0 },
        { kind: 'evidence_click', prompt: 'Tap the sentence that shows Pam was gentle with the frog.', evidenceIndex: 2 },
      ],
    },
    3: {
      step: 3, form: 'C', title: 'Dan\'s Tin Box',
      sentences: [
        'Dan kept six flat rocks inside a small tin box.',
        'He set the box on a wooden shelf by his bed.',
        'When his pal Kim visited, Dan let her pick one shiny rock.',
      ],
      questions: [
        { kind: 'mc', prompt: 'How many rocks did Dan keep inside his box?', choices: ['Six', 'Two', 'Ten'], answer: 0 },
        { kind: 'evidence_click', prompt: 'Tap the sentence that tells where Dan placed the tin box.', evidenceIndex: 1 },
      ],
    },
    4: {
      step: 4, form: 'C', title: 'Rich\'s Shell Path',
      sentences: [
        'Rich walked along a thin shell path near the fresh bay.',
        'He spotted a white crab tucked behind a flat rock.',
        'Rich kept a calm step so the crab stayed unbothered.',
      ],
      questions: [
        { kind: 'mc', prompt: 'Where was the white crab hiding?', choices: ['Behind a flat rock', 'Inside a red bucket', 'Under a ship'], answer: 0 },
        { kind: 'evidence_click', prompt: 'Tap the sentence that explains why Rich walked calmly.', evidenceIndex: 2 },
      ],
    },
    5: {
      step: 5, form: 'C', title: 'The Frosty Camp Lamp',
      sentences: [
        'At dusk, a crisp chill swept across the flat pine camp.',
        'Tessa switched on her brass camp lamp inside the green tent.',
        'The warm glow helped her sketch three animal tracks in her pad.',
      ],
      questions: [
        { kind: 'mc', prompt: 'What did Tessa do with the lamp light?', choices: ['Sketched three animal tracks', 'Cooked hot soup', 'Fixed a flat tire'], answer: 0 },
        { kind: 'evidence_click', prompt: 'Tap the sentence that describes the evening weather.', evidenceIndex: 0 },
      ],
    },
    6: {
      step: 6, form: 'C', title: 'Kate\'s Pine Frame',
      sentences: [
        'Kate measured four smooth pine strips to build a sturdy picture frame.',
        'She used pale wood glue and a tight metal clamp so each corner stayed square.',
        'When the glue dried, Kate hung her lake painting beside the wide window.',
      ],
      questions: [
        { kind: 'mc', prompt: 'Why did Kate use a metal clamp?', choices: ['To keep each corner square while the glue dried', 'To cut thicker boards', 'To paint the window frame'], answer: 0 },
        { kind: 'evidence_click', prompt: 'Tap the sentence that tells where Kate hung her finished painting.', evidenceIndex: 2 },
      ],
    },
    7: {
      step: 7, form: 'C', title: 'The Harbor Ferry Horn',
      sentences: [
        'Thick gray fog rolled across the northern bay before school began.',
        'The harbor ferry sounded two deep horn blasts to signal nearby fishing boats.',
        'Passengers stayed warm inside the bright cabin while watching buoys float past.',
      ],
      questions: [
        { kind: 'mc', prompt: 'Why did the ferry blow two deep horn blasts?', choices: ['To signal nearby fishing boats in the fog', 'To call seagulls to the pier', 'To celebrate sunny weather'], answer: 0 },
        { kind: 'evidence_click', prompt: 'Tap the sentence that tells what happened before school began.', evidenceIndex: 0 },
      ],
    },
    8: {
      step: 8, form: 'C', title: 'The Stone Arch Bridge',
      sentences: [
        'Local masons built the stone arch bridge more than a century ago.',
        'Each wedged granite block transfers weight gently downward into the riverbanks.',
        'Because the design balances pressure so well, bicycles and walkers still cross it daily.',
      ],
      questions: [
        { kind: 'mc', prompt: 'What keeps the century-old bridge strong today?', choices: ['Wedged granite blocks balance weight downward into the banks.', 'Steel cables lift the stones upward.', 'Fresh paint covers every crack.'], answer: 0 },
        { kind: 'evidence_click', prompt: 'Tap the sentence that tells how old the stone arch bridge is.', evidenceIndex: 0 },
      ],
    },
    9: {
      step: 9, form: 'C', title: 'Pollinator Corners',
      sentences: [
        'Students transformed a sunny schoolyard strip into a native pollinator corner.',
        'They planted milkweed, clover, and purple asters that bloom across three seasons.',
        'Weekly student observations revealed a steady rise in bumblebees and monarch butterflies.',
      ],
      questions: [
        { kind: 'mc', prompt: 'Why did students choose three different flowering plants?', choices: ['So nectar blooms across three seasons', 'Because asters grow only in winter', 'To shade the parking lot'], answer: 0 },
        { kind: 'evidence_click', prompt: 'Tap the sentence that gives evidence the project worked.', evidenceIndex: 2 },
      ],
    },
    10: {
      step: 10, form: 'C', title: 'Tracking Tidal Marsh Recovery',
      sentences: [
        'After a narrow culvert was replaced with a wide bridge, seawater reentered the upper marsh.',
        'Within two summers, native cordgrass reclaimed bare mudflats and stabilized the shoreline.',
        'Hydrologists confirmed that restoring natural tidal exchange improved habitat resilience during storms.',
      ],
      questions: [
        { kind: 'mc', prompt: 'What triggered the recovery of the upper marsh?', choices: ['Replacing a narrow culvert with a wide bridge restored tidal flow.', 'Pumping fresh well water onto mudflats', 'Building a taller concrete seawall'], answer: 0 },
        { kind: 'evidence_click', prompt: 'Tap the sentence that explains the long-term storm benefit.', evidenceIndex: 2 },
      ],
    },
  };

  Object.keys(FORM_C_CAPSTONES).forEach(function (k) {
    FORM_C_CAPSTONES[k].passage = FORM_C_CAPSTONES[k].sentences.join(' ');
  });

  // ==================== 5. WORD_SOUNDS_WORDLIST_EN.JS GENERATOR (~3,000+ RECORDED WORDS!) ====================

  var IRREGULAR_VCE_SKIP = { have: 1, come: 1, some: 1, done: 1, love: 1, move: 1, give: 1, live: 1, gone: 1, none: 1, one: 1, were: 1, sure: 1, lose: 1, whose: 1 };

  function classifyWordlistByStep(wordlistApi) {
    var buckets = { 3: [], 4: [], 5: [], 6: [], 7: [], 8: [] };
    if (!wordlistApi || typeof wordlistApi.rows !== 'function') return buckets;
    var rows = wordlistApi.rows();
    for (var i = 0; i < rows.length; i += 1) {
      var r = rows[i];
      if (!r || !r.hasClip || r.blocked || r.nearBlocked || r.dropBlocked || r.british) continue;
      if (Number(r.books || 0) < 20) continue;
      var w = String(r.word || '').toLowerCase();
      if (!/^[a-z]{3,8}$/.test(w)) continue;

      if (r.syllables === 1 && w.length === 3 && /^[bcdfghjklmnpqrstvwxyz][aeiou][bcdfgklmnptz]$/.test(w) && !/[aeiou][rwy]$/.test(w) && r.sounds === 3) {
        buckets[3].push(r);
      } else if (r.syllables === 1 && w.length <= 5 && /^(?:sh|ch|th|wh)[aeiou][bcdfgklmnptz]$|^[bcdfghjklmnpqrstvwxyz][aeiou](?:sh|ch|th|ck)$/.test(w)) {
        buckets[4].push(r);
      } else if (r.syllables === 1 && w.length >= 4 && w.length <= 5 && r.sounds === w.length && r.shape && /CC/.test(r.shape) && !/(sh|ch|th|wh|ck|qu|[aeiou]r)/.test(w)) {
        buckets[5].push(r);
      } else if (r.syllables === 1 && /^[bcdfghjklmnpqrstvwxyz]{1,2}[aeiou][bcdfgklmnpstvz]e$/.test(w) && !IRREGULAR_VCE_SKIP[w] && !/[aeiou]re$/.test(w)) {
        buckets[6].push(r);
      } else if (r.syllables === 1 && w.length >= 4 && w.length <= 6 && /(ai|ay|ee|ea|oa|ar|or|ir|ur)/.test(w) && !/^(are|ear|air|our)$/.test(w)) {
        buckets[7].push(r);
      } else if (r.syllables <= 2 && w.length >= 4 && w.length <= 7 && /(oi|oy|ou|ow|au|aw|dge|tch|^kn|^wr)/.test(w)) {
        buckets[8].push(r);
      }
    }
    return buckets;
  }

  function generateFromWordlist(wordlistApi, step, options) {
    var opts = options || {};
    var s = Math.round(Number(step) || 3);
    if (s < 3 || s > 8 || !wordlistApi || typeof wordlistApi.rows !== 'function') return [];
    var buckets = opts._cachedBuckets || classifyWordlistByStep(wordlistApi);
    var pool = buckets[s] || [];
    if (pool.length < 4) return [];

    var seed = String(opts.seed || 'wl') + ':step' + s;
    var limit = Math.max(1, Math.min(200, Number(opts.limit) || 36));
    var picked = shuffle(pool, seed).slice(0, limit);
    var ruleLabels = {
      3: ['Short Vowel CVC Word', 'Listen to all 3 sounds and check the middle short vowel.'],
      4: ['Consonant Digraph Word', 'Two letters (sh, ch, th, wh, ck) work as one single sound.'],
      5: ['Consonant Blend Word', 'Slide smoothly through both consonants in the blend.'],
      6: ['Silent-e Long Vowel Word', 'Final silent e tells the vowel to say its long name.'],
      7: ['Vowel Team or R-Controlled Word', 'Read the vowel team or r-controlled chunk together.'],
      8: ['Complex Spelling Pattern Word', 'Spot diphthongs, -dge/-tch, or silent letters inside the word.'],
    };
    var info = ruleLabels[s];
    var out = [];

    picked.forEach(function (row, idx) {
      var w = row.word;
      // Pick 3 distinct distractors from same step pool
      var dists = [];
      for (var d = 1; d < pool.length && dists.length < 3; d += 1) {
        var cand = pool[(idx * 7 + d * 13) % pool.length].word;
        if (cand !== w && dists.indexOf(cand) < 0) dists.push(cand);
      }
      if (dists.length < 3) return;
      var choices = shuffle([w].concat(dists), 'wl_mc:' + w);
      var gPair = shuffle([w, dists[0]], 'wl_g:' + w);
      out.push({
        id: 'wl_s' + s + '_' + w,
        source: 'wordlist_bank',
        itemType: 'mc',
        step: s,
        strand: 'phonics',
        skillCode: 'wl_step' + s + '_' + (row.shape || 'pattern').toLowerCase(),
        skillName: info[0],
        targetWord: w,
        prompt: 'Listen to the word and select the matching spelling.',
        stimulus: 'Tap "Hear word" to listen carefully.',
        choices: choices,
        answer: choices.indexOf(w),
        guidedChoices: gPair,
        guidedAnswer: gPair.indexOf(w),
        visualCue: w.toUpperCase() + ' (' + row.sounds + ' sounds)',
        guidedHint: info[1],
        microLesson: {
          ruleTitle: info[0],
          ruleBody: info[1],
          workedExamples: [{ word: w, breakdown: w.split('').join(' · '), cue: row.sounds + ' sounds in ' + w + '.' }],
          checkPrompt: 'Which spelling matches the word you heard?',
          checkStimulus: w.charAt(0) + '___' + w.charAt(w.length - 1),
          checkChoices: [w, dists[1] || dists[0]],
          checkAnswer: 0,
        },
      });
    });
    return out;
  }

  // ==================== 6. VOCAB BANK SHARD ADAPTER ====================
  function generateFromVocabBank(vocabEntries, step, options) {
    var opts = options || {};
    var s = Math.round(Number(step) || 5);
    if (!vocabEntries || typeof vocabEntries !== 'object') return [];
    var keys = Object.keys(vocabEntries);
    var raw = [];
    for (var i = 0; i < keys.length; i += 1) {
      var word = keys[i];
      var rec = vocabEntries[word];
      if (!rec || typeof rec.def !== 'string' || !Array.isArray(rec.wrong) || rec.wrong.length < 3) continue;
      if (s <= 5 && word.length > 7) continue;
      if (s >= 8 && word.length < 6) continue;
      var choices = shuffle([rec.def].concat(rec.wrong.slice(0, 3)), 'vb:' + word);
      var gPair = shuffle([rec.def, rec.wrong[0]], 'vbg:' + word);
      raw.push({
        id: 'vb_s' + s + '_' + word.toLowerCase(),
        source: 'vocab_bank',
        itemType: 'mc',
        step: s,
        strand: 'vocabulary',
        skillCode: 'vocab_bank_' + word.toLowerCase(),
        skillName: 'Word Meaning (' + word + ')',
        targetWord: word,
        prompt: 'What does ' + word.toUpperCase() + ' mean?',
        stimulus: rec.example || word,
        choices: choices,
        answer: choices.indexOf(rec.def),
        guidedChoices: gPair,
        guidedAnswer: gPair.indexOf(rec.def),
        visualCue: rec.example ? ('Context: ' + rec.example) : word.toUpperCase(),
        guidedHint: 'Test each definition inside the sentence to see which one fits.',
        microLesson: {
          ruleTitle: 'Match Meaning in Context',
          ruleBody: word + ' means: ' + rec.def,
          workedExamples: [{ word: word, breakdown: rec.def, cue: rec.example || '' }],
          checkPrompt: 'Which meaning fits ' + word.toUpperCase() + '?',
          checkStimulus: rec.example || word,
          checkChoices: [rec.def, rec.wrong[1] || rec.wrong[0]],
          checkAnswer: 0,
        },
      });
    }
    var limit = Math.max(1, Math.min(60, Number(opts.limit) || 15));
    return shuffle(raw, String(opts.seed || 'vb') + ':s' + s).slice(0, limit);
  }

  var PICTURE_SOUND_ITEMS = buildPictureSoundMatchItems();
  var PHRASE_SCOOP_ITEMS = buildPhraseScoopItems();

  function getExpandedTactileForStep(step) {
    var s = Math.round(Number(step) || 1);
    return PICTURE_SOUND_ITEMS.concat(PHRASE_SCOOP_ITEMS).filter(function (it) { return it.step === s; });
  }

  function getFormCCapstone(step) {
    var s = Math.round(Number(step) || 1);
    return FORM_C_CAPSTONES[s] || null;
  }

  var api = {
    VERSION: VERSION,
    PICTURE_SPECS: PICTURE_SPECS,
    PICTURE_SOUND_ITEMS: PICTURE_SOUND_ITEMS,
    PHRASE_SCOOP_ITEMS: PHRASE_SCOOP_ITEMS,
    FORM_C_CAPSTONES: FORM_C_CAPSTONES,
    classifyWordlistByStep: classifyWordlistByStep,
    generateFromWordlist: generateFromWordlist,
    generateFromVocabBank: generateFromVocabBank,
    getExpandedTactileForStep: getExpandedTactileForStep,
    getFormCCapstone: getFormCCapstone,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AlloReadingPathwayExpandedModes = api;
}(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this)));
