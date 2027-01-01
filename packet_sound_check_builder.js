// AlloFlow Adaptive Sound Skills Check (packet_sound_check_builder.js)
// Browser-local, deterministic, zero AI, zero network. Exposes window.AlloSoundCheck / module.exports.
// Seven developmental sound-skill levels in order, three parallel Forms (A, B, C), two delivery modes:
//   - 'adult': adult reads each spoken prompt aloud and taps Quick (< 2.5 s), Slow (2.5+ s), or Missed.
//   - 'student': student hears/reads the prompt and chooses from 4 large buttons; tracks speed + accuracy.
// Saves standard alloflow-packet-result/1 CSV and schemaVersion 3 JSON that load in packets-results.html.
(function (root) {
  'use strict';

  var VERSION = 'alloflow-sound-check/1.0.0';
  var MEASURE = 'sound_skills_check';
  var SCORE_UNIT = 'items_correct';
  // 2026-11-29: one quick rule for both checks (the Word Reading Check has the same), decided here by isQuick and not
  // by the pages. Quick = answered within AUTO_MS of the END of the first saying of the prompt (in student mode the
  // page restarts the item's clock then). When no saying finished (adult-led, or the device voice failed), within
  // NO_AUDIO_MS of the item appearing. Before, 2 s with an adult and 2.5 s in student mode.
  var AUTO_MS = 2500;
  var NO_AUDIO_MS = 2500;
  // 2026-11-29: names the routing rules in force, so pilot results can be grouped by engine.
  var ENGINE_VERSION = 'sound-check-engine/2026-11-29';
  // What a student sees in place of a prompt the device is saying (the words are printed only when it cannot say them).
  var LISTEN_LINE = 'Listen. Then pick your answer.';

  // Seven developmental sound-skill levels in order, with prerequisites and Word Sounds activity matches.
  var LEVELS = Object.freeze([
    Object.freeze({
      level: 1,
      id: 'syllables',
      name: 'Words and syllables',
      shortName: 'Syllables',
      description: 'Take apart or put together compound words and two-syllable words.',
      prereq: null,
      example: 'Say "cowboy" without "boy" -> "cow".',
      activities: ['syllable_counting', 'syllable_blending'],
      activityNames: ['Syllable Claps', 'Syllable Blending'],
    }),
    Object.freeze({
      level: 2,
      id: 'rhyme_onset',
      name: 'Rhyme and word families',
      shortName: 'Rhyme',
      description: 'Hear rhyming endings and pick the word that belongs to the same word family.',
      prereq: 1,
      example: 'Which word rhymes with "cat"? -> "hat".',
      activities: ['rhyming', 'word_families'],
      activityNames: ['Rhyme Time', 'Word Families'],
    }),
    Object.freeze({
      level: 3,
      id: 'beginning_sound',
      name: 'Beginning sounds',
      shortName: 'First sound',
      description: 'Hear and match the very first sound in a short spoken word.',
      prereq: 2,
      example: 'What is the first sound in "sun"? -> /s/.',
      activities: ['isolation', 'sound_sort'],
      activityNames: ['Find Sounds', 'Sound Sort'],
    }),
    Object.freeze({
      level: 4,
      id: 'ending_middle_sound',
      name: 'Ending and middle sounds',
      shortName: 'End & middle',
      description: 'Hear the last sound or short middle vowel sound inside a three-sound word.',
      prereq: 3,
      example: 'What is the last sound in "pig"? -> /g/.',
      activities: ['isolation', 'mapping'],
      activityNames: ['Find Sounds', 'Sound Mapping'],
    }),
    Object.freeze({
      level: 5,
      id: 'cvc_blend_segment',
      name: 'Blending and breaking three sounds',
      shortName: '3-sound words',
      description: 'Blend three separate sounds into one word, or count the sounds in a short word.',
      prereq: 4,
      example: 'Put /m/ - /a/ - /p/ together -> "map".',
      activities: ['blending', 'segmentation', 'counting'],
      activityNames: ['Blend Sounds', 'Break it Down', 'Sound Counting'],
    }),
    Object.freeze({
      level: 6,
      id: 'consonant_blends',
      name: 'Consonant blends',
      shortName: 'Blends',
      description: 'Hear and pull apart two consonants together at the start or end of a word.',
      prereq: 5,
      example: 'Say "stop" without /s/ -> "top".',
      activities: ['mapping', 'missing_letter', 'segmentation'],
      activityNames: ['Sound Mapping', 'Missing Letter', 'Break it Down'],
    }),
    Object.freeze({
      level: 7,
      id: 'sound_swaps',
      name: 'Sound swaps and vowel changes',
      shortName: 'Sound swaps',
      description: 'Swap a first, middle, or last sound inside a word to make a new word automatically.',
      prereq: 6,
      example: 'Say "cat". Change /a/ to /o/ -> "cot".',
      // 2026-12-07: this level is a sound skill (swap one sound), so it points to the sound activities: find the sound,
      // break the word into its sounds, blend the new word. These are the three that teaching on a miss works with.
      // It used to point to three spelling activities. (Sound Swap itself cannot be made from a word list yet.)
      activities: ['isolation', 'segmentation', 'blending'],
      activityNames: ['Find Sounds', 'Break it Down', 'Blend Sounds'],
      helpMode: 'dynamic',
    }),
  ]);

  // Three parallel matched forms (A, B, C), 4 items per level (28 items per form, 84 total).
  // Every prompt is concrete, age-neutral, and uses familiar everyday English words.
  // 2026-11-29: in six "say it without" items of Level 6 the right answer was the only choice that is not a word
  // (rog, fass, lat, lam, rin, han), so it could be picked without the skill. Those items now use words whose answer
  // is a real word, and every choice is a real word. The six "how many sounds" items all had the answer 3; they now
  // have 2 and 3 in every form (A, B and C stay parallel), and no word has as many letters as sounds (shoe, bee, key;
  // ship, chin, fish).
  // B6-3 was "drum" without /d/ = "rum" (a drink); it is now "bring" without /b/ = "ring".
  // Sound counts were checked against the CMU dictionary (data/vendor/cmudict).
  // 2026-11-29, slot plan: a level passes with 3 of 4 right, so forms A, B and C ask the same kind of item in the same
  // slot (task, position of the sound, blend type), and a level is about equally hard on every form. Keep it when a
  // word is swapped (tests/packets_sound_check_forms_balance_2026_11_29.test.js checks it):
  //   L2: all four items are rhyme recognition (the first-sound swap is tested at L7).
  //   L5: 1-2 blend three sounds; 3 counts the sounds of a two-sound word spelled with three letters (shoe, bee,
  //       key); 4 counts the sounds of a three-sound word with a digraph (ship, chin, fish).
  //   L6 (every answer and every choice a real word): 1 = drop /s/ from a first s-blend (stop, spin, sled);
  //       2 = drop the stop from a first l-blend (clap, plot, block); 3 = drop the stop from a first r-blend (trap,
  //       bring, trip); 4 = drop the last sound of an end blend that starts with /l/ (felt, belt, shelf).
  //   L7: 1 = change the middle vowel; 2 = change the last sound; 3 = change the inner consonant of a first blend
  //       (slip, snap, spin); 4 = change the first sound of a word that ends in a nasal blend (band, pink, jump).
  var FORMS = Object.freeze({
    A: Object.freeze({
      1: [
        { id: 'A1-1', word: 'cowboy', prompt: 'Say "cowboy" without "boy".', answer: 'cow', choices: ['cow', 'boy', 'cat', 'cup'] },
        { id: 'A1-2', word: 'sunset', prompt: 'Say "sunset" without "sun".', answer: 'set', choices: ['set', 'sun', 'sit', 'net'] },
        { id: 'A1-3', word: 'raincoat', prompt: 'Say "raincoat" without "coat".', answer: 'rain', choices: ['rain', 'coat', 'boat', 'train'] },
        { id: 'A1-4', word: 'cupcake', prompt: 'Put "cup" and "cake" together.', answer: 'cupcake', choices: ['cupcake', 'pancake', 'cup', 'cake'] },
      ],
      2: [
        { id: 'A2-1', word: 'cat', prompt: 'Which word rhymes with "cat"?', answer: 'hat', choices: ['hat', 'dog', 'sun', 'bed'] },
        { id: 'A2-2', word: 'bug', prompt: 'Which word rhymes with "bug"?', answer: 'rug', choices: ['rug', 'bat', 'pig', 'fan'] },
        { id: 'A2-3', word: 'pin', prompt: 'Which word rhymes with "pin"?', answer: 'fin', choices: ['fin', 'pan', 'pot', 'cup'] },
        { id: 'A2-4', word: 'hop', prompt: 'Which word rhymes with "hop"?', answer: 'mop', choices: ['mop', 'hat', 'bed', 'fan'] },
      ],
      3: [
        { id: 'A3-1', word: 'sun', prompt: 'What is the first sound in "sun"?', answer: '/s/', choices: ['/s/', '/m/', '/t/', '/n/'] },
        { id: 'A3-2', word: 'map', prompt: 'What is the first sound in "map"?', answer: '/m/', choices: ['/m/', '/p/', '/b/', '/s/'] },
        { id: 'A3-3', word: 'fish', prompt: 'What is the first sound in "fish"?', answer: '/f/', choices: ['/f/', '/v/', '/sh/', '/p/'] },
        { id: 'A3-4', word: 'dog', prompt: 'What is the first sound in "dog"?', answer: '/d/', choices: ['/d/', '/b/', '/t/', '/g/'] },
      ],
      4: [
        { id: 'A4-1', word: 'pig', prompt: 'What is the last sound in "pig"?', answer: '/g/', choices: ['/g/', '/p/', '/k/', '/d/'] },
        { id: 'A4-2', word: 'bed', prompt: 'What is the last sound in "bed"?', answer: '/d/', choices: ['/d/', '/b/', '/t/', '/n/'] },
        { id: 'A4-3', word: 'hat', prompt: 'What is the middle sound in "hat"?', answer: '/a/', choices: ['/a/', '/e/', '/i/', '/o/'] },
        { id: 'A4-4', word: 'cup', prompt: 'What is the middle sound in "cup"?', answer: '/u/', choices: ['/u/', '/a/', '/o/', '/i/'] },
      ],
      5: [
        { id: 'A5-1', word: 'map', prompt: 'Put these sounds together: /m/ - /a/ - /p/.', answer: 'map', choices: ['map', 'mop', 'mat', 'nap'] },
        { id: 'A5-2', word: 'red', prompt: 'Put these sounds together: /r/ - /e/ - /d/.', answer: 'red', choices: ['red', 'bed', 'rod', 'fed'] },
        { id: 'A5-3', word: 'shoe', prompt: 'How many sounds are in "shoe"?', answer: '2', choices: ['2', '3', '1', '4'] },
        { id: 'A5-4', word: 'ship', prompt: 'How many sounds are in "ship"?', answer: '3', choices: ['3', '4', '2', '5'] },
      ],
      6: [
        { id: 'A6-1', word: 'stop', prompt: 'Say "stop" without /s/.', answer: 'top', choices: ['top', 'sop', 'pot', 'hop'] },
        { id: 'A6-2', word: 'clap', prompt: 'Say "clap" without /k/.', answer: 'lap', choices: ['lap', 'cap', 'map', 'nap'] },
        { id: 'A6-3', word: 'trap', prompt: 'Say "trap" without /t/.', answer: 'rap', choices: ['rap', 'tap', 'rip', 'cap'] },
        { id: 'A6-4', word: 'felt', prompt: 'Say "felt" without /t/.', answer: 'fell', choices: ['fell', 'fed', 'fill', 'left'] },
      ],
      7: [
        { id: 'A7-1', word: 'cat', prompt: 'Say "cat". Change /a/ to /o/.', answer: 'cot', choices: ['cot', 'cut', 'kit', 'dot'] },
        { id: 'A7-2', word: 'tap', prompt: 'Say "tap". Change /p/ to /g/.', answer: 'tag', choices: ['tag', 'top', 'gap', 'bag'] },
        { id: 'A7-3', word: 'slip', prompt: 'Say "slip". Change /l/ to /k/.', answer: 'skip', choices: ['skip', 'ship', 'slap', 'flip'] },
        { id: 'A7-4', word: 'band', prompt: 'Say "band". Change /b/ to /s/.', answer: 'sand', choices: ['sand', 'bend', 'hand', 'land'] },
      ],
    }),
    B: Object.freeze({
      1: [
        { id: 'B1-1', word: 'football', prompt: 'Say "football" without "ball".', answer: 'foot', choices: ['foot', 'ball', 'boot', 'fall'] },
        { id: 'B1-2', word: 'pancake', prompt: 'Say "pancake" without "pan".', answer: 'cake', choices: ['cake', 'pan', 'bake', 'lake'] },
        { id: 'B1-3', word: 'snowman', prompt: 'Say "snowman" without "man".', answer: 'snow', choices: ['snow', 'man', 'slow', 'show'] },
        { id: 'B1-4', word: 'backpack', prompt: 'Put "back" and "pack" together.', answer: 'backpack', choices: ['backpack', 'back', 'pack', 'black'] },
      ],
      2: [
        { id: 'B2-1', word: 'dog', prompt: 'Which word rhymes with "dog"?', answer: 'log', choices: ['log', 'cat', 'cup', 'pen'] },
        { id: 'B2-2', word: 'bed', prompt: 'Which word rhymes with "bed"?', answer: 'red', choices: ['red', 'bat', 'box', 'sun'] },
        { id: 'B2-3', word: 'man', prompt: 'Which word rhymes with "man"?', answer: 'fan', choices: ['fan', 'map', 'mat', 'mud'] },
        { id: 'B2-4', word: 'top', prompt: 'Which word rhymes with "top"?', answer: 'pop', choices: ['pop', 'tan', 'leg', 'bus'] },
      ],
      3: [
        { id: 'B3-1', word: 'bus', prompt: 'What is the first sound in "bus"?', answer: '/b/', choices: ['/b/', '/d/', '/p/', '/s/'] },
        { id: 'B3-2', word: 'net', prompt: 'What is the first sound in "net"?', answer: '/n/', choices: ['/n/', '/m/', '/t/', '/l/'] },
        { id: 'B3-3', word: 'rock', prompt: 'What is the first sound in "rock"?', answer: '/r/', choices: ['/r/', '/l/', '/w/', '/k/'] },
        { id: 'B3-4', word: 'tent', prompt: 'What is the first sound in "tent"?', answer: '/t/', choices: ['/t/', '/d/', '/n/', '/p/'] },
      ],
      4: [
        { id: 'B4-1', word: 'hat', prompt: 'What is the last sound in "hat"?', answer: '/t/', choices: ['/t/', '/h/', '/d/', '/p/'] },
        { id: 'B4-2', word: 'sun', prompt: 'What is the last sound in "sun"?', answer: '/n/', choices: ['/n/', '/s/', '/m/', '/t/'] },
        { id: 'B4-3', word: 'pig', prompt: 'What is the middle sound in "pig"?', answer: '/i/', choices: ['/i/', '/a/', '/e/', '/u/'] },
        { id: 'B4-4', word: 'hot', prompt: 'What is the middle sound in "hot"?', answer: '/o/', choices: ['/o/', '/a/', '/u/', '/i/'] },
      ],
      5: [
        { id: 'B5-1', word: 'sit', prompt: 'Put these sounds together: /s/ - /i/ - /t/.', answer: 'sit', choices: ['sit', 'sat', 'set', 'fit'] },
        { id: 'B5-2', word: 'mug', prompt: 'Put these sounds together: /m/ - /u/ - /g/.', answer: 'mug', choices: ['mug', 'bug', 'rug', 'mud'] },
        { id: 'B5-3', word: 'bee', prompt: 'How many sounds are in "bee"?', answer: '2', choices: ['2', '3', '1', '4'] },
        { id: 'B5-4', word: 'chin', prompt: 'How many sounds are in "chin"?', answer: '3', choices: ['3', '4', '2', '5'] },
      ],
      6: [
        { id: 'B6-1', word: 'spin', prompt: 'Say "spin" without /s/.', answer: 'pin', choices: ['pin', 'sin', 'pan', 'fin'] },
        { id: 'B6-2', word: 'plot', prompt: 'Say "plot" without /p/.', answer: 'lot', choices: ['lot', 'pot', 'hot', 'dot'] },
        { id: 'B6-3', word: 'bring', prompt: 'Say "bring" without /b/.', answer: 'ring', choices: ['ring', 'wing', 'rang', 'king'] },
        { id: 'B6-4', word: 'belt', prompt: 'Say "belt" without /t/.', answer: 'bell', choices: ['bell', 'bet', 'ball', 'melt'] },
      ],
      7: [
        { id: 'B7-1', word: 'pin', prompt: 'Say "pin". Change /i/ to /a/.', answer: 'pan', choices: ['pan', 'pen', 'pun', 'pat'] },
        { id: 'B7-2', word: 'bed', prompt: 'Say "bed". Change /d/ to /t/.', answer: 'bet', choices: ['bet', 'bad', 'bit', 'pet'] },
        { id: 'B7-3', word: 'snap', prompt: 'Say "snap". Change /n/ to /l/.', answer: 'slap', choices: ['slap', 'clap', 'snip', 'trap'] },
        { id: 'B7-4', word: 'pink', prompt: 'Say "pink". Change /p/ to /s/.', answer: 'sink', choices: ['sink', 'wink', 'link', 'rink'] },
      ],
    }),
    C: Object.freeze({
      1: [
        { id: 'C1-1', word: 'rainbow', prompt: 'Say "rainbow" without "bow".', answer: 'rain', choices: ['rain', 'bow', 'train', 'row'] },
        { id: 'C1-2', word: 'starfish', prompt: 'Say "starfish" without "star".', answer: 'fish', choices: ['fish', 'star', 'dish', 'wish'] },
        { id: 'C1-3', word: 'toothbrush', prompt: 'Say "toothbrush" without "brush".', answer: 'tooth', choices: ['tooth', 'brush', 'boot', 'bush'] },
        { id: 'C1-4', word: 'goldfish', prompt: 'Put "gold" and "fish" together.', answer: 'goldfish', choices: ['goldfish', 'starfish', 'gold', 'fish'] },
      ],
      2: [
        { id: 'C2-1', word: 'cup', prompt: 'Which word rhymes with "cup"?', answer: 'pup', choices: ['pup', 'cap', 'cut', 'sun'] },
        { id: 'C2-2', word: 'hen', prompt: 'Which word rhymes with "hen"?', answer: 'pen', choices: ['pen', 'hat', 'pig', 'dog'] },
        { id: 'C2-3', word: 'pot', prompt: 'Which word rhymes with "pot"?', answer: 'hot', choices: ['hot', 'pat', 'pit', 'pan'] },
        { id: 'C2-4', word: 'bat', prompt: 'Which word rhymes with "bat"?', answer: 'sat', choices: ['sat', 'bed', 'pig', 'sun'] },
      ],
      3: [
        { id: 'C3-1', word: 'pig', prompt: 'What is the first sound in "pig"?', answer: '/p/', choices: ['/p/', '/b/', '/g/', '/d/'] },
        { id: 'C3-2', word: 'leaf', prompt: 'What is the first sound in "leaf"?', answer: '/l/', choices: ['/l/', '/r/', '/f/', '/n/'] },
        { id: 'C3-3', word: 'web', prompt: 'What is the first sound in "web"?', answer: '/w/', choices: ['/w/', '/v/', '/b/', '/m/'] },
        { id: 'C3-4', word: 'jam', prompt: 'What is the first sound in "jam"?', answer: '/j/', choices: ['/j/', '/g/', '/m/', '/y/'] },
      ],
      4: [
        { id: 'C4-1', word: 'map', prompt: 'What is the last sound in "map"?', answer: '/p/', choices: ['/p/', '/m/', '/b/', '/t/'] },
        { id: 'C4-2', word: 'bus', prompt: 'What is the last sound in "bus"?', answer: '/s/', choices: ['/s/', '/b/', '/t/', '/k/'] },
        { id: 'C4-3', word: 'bed', prompt: 'What is the middle sound in "bed"?', answer: '/e/', choices: ['/e/', '/a/', '/i/', '/o/'] },
        { id: 'C4-4', word: 'sun', prompt: 'What is the middle sound in "sun"?', answer: '/u/', choices: ['/u/', '/a/', '/e/', '/o/'] },
      ],
      5: [
        { id: 'C5-1', word: 'hop', prompt: 'Put these sounds together: /h/ - /o/ - /p/.', answer: 'hop', choices: ['hop', 'hat', 'hip', 'top'] },
        { id: 'C5-2', word: 'fin', prompt: 'Put these sounds together: /f/ - /i/ - /n/.', answer: 'fin', choices: ['fin', 'fan', 'fun', 'pin'] },
        { id: 'C5-3', word: 'key', prompt: 'How many sounds are in "key"?', answer: '2', choices: ['2', '3', '1', '4'] },
        { id: 'C5-4', word: 'fish', prompt: 'How many sounds are in "fish"?', answer: '3', choices: ['3', '4', '2', '5'] },
      ],
      6: [
        { id: 'C6-1', word: 'sled', prompt: 'Say "sled" without /s/.', answer: 'led', choices: ['led', 'red', 'bed', 'fed'] },
        { id: 'C6-2', word: 'block', prompt: 'Say "block" without /b/.', answer: 'lock', choices: ['lock', 'rock', 'sock', 'luck'] },
        { id: 'C6-3', word: 'trip', prompt: 'Say "trip" without /t/.', answer: 'rip', choices: ['rip', 'tip', 'lip', 'dip'] },
        { id: 'C6-4', word: 'shelf', prompt: 'Say "shelf" without /f/.', answer: 'shell', choices: ['shell', 'sell', 'shed', 'elf'] },
      ],
      7: [
        { id: 'C7-1', word: 'bug', prompt: 'Say "bug". Change /u/ to /a/.', answer: 'bag', choices: ['bag', 'big', 'beg', 'rug'] },
        { id: 'C7-2', word: 'mat', prompt: 'Say "mat". Change /t/ to /p/.', answer: 'map', choices: ['map', 'mop', 'cap', 'tap'] },
        { id: 'C7-3', word: 'spin', prompt: 'Say "spin". Change /p/ to /k/.', answer: 'skin', choices: ['skin', 'spit', 'shin', 'spun'] },
        { id: 'C7-4', word: 'jump', prompt: 'Say "jump". Change /j/ to /b/.', answer: 'bump', choices: ['bump', 'lump', 'pump', 'dump'] },
      ],
    }),
  });

  function levelInfo(n) {
    for (var i = 0; i < LEVELS.length; i++) {
      if (LEVELS[i].level === Number(n)) return LEVELS[i];
    }
    return LEVELS[0];
  }

  function formItems(form, level) {
    var f = FORMS[String(form || 'A').toUpperCase()] || FORMS.A;
    return (f[Number(level)] || []).slice();
  }

  function randomFloat(rng) {
    if (typeof rng === 'function') return rng();
    try {
      if (typeof crypto !== 'undefined' && crypto && typeof crypto.getRandomValues === 'function') {
        var u = new Uint32Array(1);
        crypto.getRandomValues(u);
        return u[0] / 4294967296;
      }
    } catch (_) {}
    return Math.random();
  }

  // Fisher-Yates shuffle so the correct answer is never in a predictable slot cycle.
  function shuffleChoices(choices, rng) {
    var arr = Array.isArray(choices) ? choices.slice() : [];
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(randomFloat(rng) * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  // Strip linguist slashes so device speech never reads "slash ess slash" aloud.
  function spokenPrompt(prompt) {
    return String(prompt || '')
      .replace(/\/([^\/]+)\/\s*-\s*\/([^\/]+)\/\s*-\s*\/([^\/]+)\//g, '$1, $2, $3')
      .replace(/\/([^\/]+)\//g, 'the sound "$1"');
  }

  // 2026-11-29: the prompt as printed on the student's screen, with no slash notation a child cannot read. A run of
  // sounds "/m/ - /a/ - /p/" is printed "m · a · p", and a single sound "/s/" as: the sound "s" (as it is spoken).
  // The adult's screen keeps the notation. What is spoken and what is scored do not change.
  function printedPrompt(prompt, mode) {
    var s = String(prompt == null ? '' : prompt);
    if (mode !== 'student') return s;
    return s.replace(/\/[^\/\s]+\/(?:\s*-\s*\/[^\/\s]+\/)+/g, function (run) {
      return run.match(/\/[^\/\s]+\//g).map(function (one) { return one.slice(1, -1); }).join(' \u00b7 ');
    }).replace(/\/([^\/\s]+)\//g, 'the sound "$1"');
  }

  // In student mode, display clean letters/digraphs instead of raw slash notation.
  function formatChoiceLabel(choice, mode) {
    var s = String(choice == null ? '' : choice);
    if (mode === 'student' && /^\/[^\/]+\/$/.test(s)) return s.slice(1, -1);
    return s;
  }

  // 2026-11-30: recordings made ahead of time (packets_sound_check_audio.js, window.AlloSoundCheckAudio, made by
  // dev-tools/build_packets_sound_check_audio.cjs), so a prompt no longer depends on the device's voice, which read
  // "/m/ - /a/ - /p/" as the letter names "m, a, p". A prompt is said as a list of clips: its words (a machine voice,
  // Kokoro) and its speech sounds (the recorded sound clips of audio_bank.json, never a voice reading a letter).
  // "Say "cat". Change /a/ to /o/." is said "Say cat. Change the sound" /a/ "to the sound" /o/. The clips are found by
  // their words (say:..., sound:..., word:...), so a prompt that is changed later has no clip and falls back to the
  // device voice until it is recorded (the tool's --check fails meanwhile). SOUND_GAP_MS is the silence next to a sound,
  // counted with the silence the clips already have at their ends (bank.lead, bank.tail).
  var SOUND_GAP_MS = 250;
  var SPEAKER_GLYPH = String.fromCharCode(0xD83D, 0xDD0A);
  var NUMBER_WORDS = Object.freeze({ 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine' });
  function hasOwn(o, k) { return !!o && typeof o === 'object' && Object.prototype.hasOwnProperty.call(o, k); }

  // A prompt as the parts it is said in: { kind: 'say', text } and { kind: 'sound', sound }.
  function promptParts(prompt) {
    var pieces = String(prompt == null ? '' : prompt).split(/(\/[a-z]+\/)/);
    var out = [];
    pieces.forEach(function (piece, i) {
      var m = /^\/([a-z]+)\/$/.exec(piece);
      if (m) { out.push({ kind: 'sound', sound: m[1] }); return; }
      var t = piece.replace(/"/g, '').replace(/\s+/g, ' ').trim();
      if (!/[a-z]/i.test(t)) return; // the " - " and the full stop between sounds
      if (/:$/.test(t)) t = t.slice(0, -1) + '.';
      if (i + 1 < pieces.length && /\b(?:without|change|to)$/i.test(t)) t += ' the sound';
      out.push({ kind: 'say', text: t });
    });
    return out;
  }
  // An answer choice as the part that says it: a sound ("/s/"), or a word (numbers as words: "2" is "two").
  function choicePart(choice) {
    var s = String(choice == null ? '' : choice).trim();
    var m = /^\/([a-z]+)\/$/.exec(s);
    if (m) return { kind: 'sound', sound: m[1] };
    if (hasOwn(NUMBER_WORDS, s)) return { kind: 'word', text: NUMBER_WORDS[s] };
    return { kind: 'word', text: s.toLowerCase() };
  }
  function clipKey(part) {
    if (!part) return '';
    if (part.kind === 'sound') return 'sound:' + part.sound;
    return (part.kind === 'word' ? 'word:' : 'say:') + part.text;
  }
  function bankUri(bank, key) {
    var uri = bank && hasOwn(bank.clips, key) ? bank.clips[key] : '';
    return typeof uri === 'string' && /^data:audio\/(?:mpeg|wav|webm|ogg)(?:;[a-z0-9=;-]*)?;base64,[A-Za-z0-9+\/]/.test(uri) ? uri : '';
  }
  function bankMs(bank, field, key) {
    var n = bank && hasOwn(bank[field], key) ? Number(bank[field][key]) : 0;
    return isFinite(n) && n > 0 ? Math.round(n) : 0;
  }
  // The clips of a prompt in the order they are said: [{ key, uri, gap (ms of silence to add before it), ms }], or null
  // when one is missing (then the device voice says the prompt, as before).
  function resolvePrompt(prompt, bank) {
    var parts = promptParts(prompt);
    if (!parts.length || !bank) return null;
    var steps = [];
    for (var i = 0; i < parts.length; i++) {
      var key = clipKey(parts[i]);
      var uri = bankUri(bank, key);
      if (!uri) return null;
      var gap = 0;
      if (i > 0 && (parts[i].kind === 'sound' || parts[i - 1].kind === 'sound')) {
        gap = Math.max(0, SOUND_GAP_MS - bankMs(bank, 'tail', steps[i - 1].key) - bankMs(bank, 'lead', key));
      }
      steps.push({ key: key, uri: uri, gap: gap, ms: bankMs(bank, 'ms', key) });
    }
    return steps;
  }
  // The clip of one answer choice: { key, uri, ms }, or null.
  function resolveChoice(choice, bank) {
    var key = clipKey(choicePart(choice));
    var uri = bankUri(bank, key);
    return uri ? { key: key, uri: uri, ms: bankMs(bank, 'ms', key) } : null;
  }
  // Every clip the 84 items need, for the recording tool and the tests: { prompts: [keys], choices: [keys] }.
  function audioKeys() {
    var prompts = [], choices = [], seen = Object.create(null);
    var add = function (list, key) { if (key && !seen[key]) { seen[key] = true; list.push(key); } };
    ['A', 'B', 'C'].forEach(function (f) {
      for (var lv = 1; lv <= 7; lv++) {
        formItems(f, lv).forEach(function (it) {
          promptParts(it.prompt).forEach(function (p) { add(prompts, clipKey(p)); });
          it.choices.forEach(function (c) { add(choices, clipKey(choicePart(c))); });
        });
      }
    });
    return { prompts: prompts, choices: choices };
  }
  // What a downloaded file carries: the clips of its own form only (the prompts, and in student mode the choices),
  // each clip once. { clips: [uri], ms: [ms], prompts: { itemId: [[clip, gap], ...] }, choices: { itemId: { choice: clip } } }.
  // An item with a missing clip is left out (the file's device voice says it). null when no item has its clips.
  function formAudio(form, bank, withChoices) {
    if (!bank || !bank.clips) return null;
    var f = FORMS[String(form || 'A').toUpperCase()] ? String(form || 'A').toUpperCase() : 'A';
    var out = { clips: [], ms: [], prompts: {}, choices: {} };
    var at = Object.create(null), n = 0;
    var idx = function (key, uri) {
      if (!(key in at)) { at[key] = out.clips.length; out.clips.push(uri); out.ms.push(bankMs(bank, 'ms', key)); }
      return at[key];
    };
    for (var lv = 1; lv <= 7; lv++) {
      formItems(f, lv).forEach(function (it) {
        var steps = resolvePrompt(it.prompt, bank);
        if (steps) { out.prompts[it.id] = steps.map(function (s) { return [idx(s.key, s.uri), s.gap]; }); n++; }
        if (!withChoices) return;
        var map = {}, any = false;
        it.choices.forEach(function (c) { var r = resolveChoice(c, bank); if (r) { map[c] = idx(r.key, r.uri); any = true; } });
        if (any) { out.choices[it.id] = map; n++; }
      });
    }
    return n ? out : null;
  }

  // Plays clips one after another on one audio element (a phone lets an element that started on a tap go on playing).
  // Kept free of any name outside itself: the downloaded file carries this very function (buildOfflineHtml), so the
  // page and the file play the same way. play(steps, { start, end, fail }): steps [{ uri, gap, ms }]; end once the last
  // clip has ended; fail when a clip cannot play, or has not ended within its length and 3 s more. stop() silences it,
  // and no hook of the stopped list runs after that.
  function createClipPlayer(win) {
    var WAIT_MS = 3000;
    var audio = null, token = 0, timer = 0, active = false;
    function clear() { if (timer) { win.clearTimeout(timer); timer = 0; } }
    function element() {
      if (!audio) {
        audio = typeof win.Audio === 'function' ? new win.Audio() : win.document.createElement('audio');
        try { audio.preload = 'auto'; } catch (_) {}
      }
      return audio;
    }
    function halt() {
      clear();
      active = false;
      if (audio) {
        audio.onended = null; audio.onerror = null; audio.onplaying = null;
        try { audio.pause(); } catch (_) {}
      }
    }
    function stop() { token++; halt(); }
    function play(steps, hooks) {
      stop();
      var my = token, i = 0, started = false, on = hooks || {}, list = Array.isArray(steps) ? steps : [];
      var fail = function (why) { if (my !== token) return; stop(); if (typeof on.fail === 'function') on.fail(why); };
      var next = function () {
        if (my !== token) return;
        clear();
        if (i >= list.length) { stop(); if (typeof on.end === 'function') on.end(); return; }
        var step = list[i++] || {};
        var rate = (Number(on.rate) > 0 && Number(on.rate) <= 2) ? Number(on.rate) : 1;
        var go = function () {
          timer = 0;
          if (my !== token) return;
          var a;
          try { a = element(); } catch (_) { fail('no_audio'); return; }
          a.onplaying = function () { if (my === token && !started) { started = true; if (typeof on.start === 'function') on.start(); } };
          a.onended = function () { if (my === token) next(); };
          a.onerror = function () { fail('error'); };
          timer = win.setTimeout(function () { timer = 0; fail('timeout'); }, Math.ceil(Math.max(0, Number(step.ms) || 0) / rate) + WAIT_MS);
          var p;
          try {
            a.src = String(step.uri || '');
            try {
              if ('preservesPitch' in a) a.preservesPitch = true;
              else if ('mozPreservesPitch' in a) a.mozPreservesPitch = true;
              else if ('webkitPreservesPitch' in a) a.webkitPreservesPitch = true;
            } catch (_) {}
            try { a.defaultPlaybackRate = rate; a.playbackRate = rate; } catch (_) {}
            p = a.play();
          } catch (_) { fail('play'); return; }
          if (p && typeof p.then === 'function') p.then(null, function () { fail('play'); });
        };
        var gap = Math.max(0, Number(step.gap) || 0);
        if (gap) timer = win.setTimeout(go, gap); else go();
      };
      if (!list.length) { fail('empty'); return; }
      active = true;
      next();
    }
    return { play: play, stop: stop, isPlaying: function () { return active; } };
  }

  // Deterministic adaptive branching engine.
  // Rules:
  //   - Start at chosen level (1..7, default 3).
  //   - Within a level (4 items):
  //       * Step-down: after 3 items on the first visited level (or while searching downward), if right < 2 and level > 1, step down immediately.
  //       * Complete level (4 items):
  //           - >= 3 right -> level passed (solid if automatic >= 3, else accurate_slow). Step up to next unvisited higher level if < 7.
  //           - <= 2 right -> teaching target found! If no floor found yet and level > 1, step down to find floor; otherwise stop.
  //       * Stop after 2 consecutive levels with <= 1 right, or when floor + teaching target are both established, or Level 7 finishes.
  function createAdaptiveEngine(opts) {
    var form = ['A', 'B', 'C'].indexOf(String(opts && opts.form || 'A').toUpperCase()) >= 0
      ? String(opts.form).toUpperCase() : 'A';
    var mode = (opts && opts.mode === 'student') ? 'student' : 'adult';
    var startLevel = Math.max(1, Math.min(7, Number(opts && opts.startLevel) || 3));
    var curLevel = startLevel;
    var curIdx = 0;
    var visited = Object.create(null); // level -> { level, items: [], right, automatic, slow, missed, status }
    var history = [];
    var done = false;
    var stopReason = '';
    var consecutiveLow = 0;

    function ensureBucket(lvl) {
      if (!visited[lvl]) visited[lvl] = { level: lvl, items: [], right: 0, automatic: 0, slow: 0, missed: 0, status: 'in_progress' };
      return visited[lvl];
    }

    function currentItem() {
      if (done) return null;
      var items = formItems(form, curLevel);
      if (curIdx >= items.length) return null;
      return {
        level: curLevel,
        levelInfo: levelInfo(curLevel),
        indexInLevel: curIdx,
        ofInLevel: items.length,
        item: items[curIdx],
        itemNumber: history.length + 1,
      };
    }

    function nextUnvisitedBelow(lvl) {
      for (var l = lvl - 1; l >= 1; l--) {
        if (!visited[l]) return l;
      }
      return 0;
    }

    function nextUnvisitedAbove(lvl) {
      for (var l = lvl + 1; l <= 7; l++) {
        if (!visited[l]) return l;
      }
      return 0;
    }

    function hasFloor() {
      return Object.keys(visited).some(function (k) { return visited[k].status === 'solid' || visited[k].status === 'accurate_slow'; });
    }

    function record(entry) {
      if (done) return summary();
      var cur = currentItem();
      if (!cur) { done = true; return summary(); }
      var bucket = ensureBucket(curLevel);
      var correct = !!entry.correct;
      var ms = Math.max(0, Number(entry.ms) || 0);
      var msAfter = (entry.msAfterAudio == null || !isFinite(Number(entry.msAfterAudio))) ? null : Math.max(0, Math.round(Number(entry.msAfterAudio)));
      var automatic = correct && (entry.automatic !== undefined ? !!entry.automatic : isQuick(ms, msAfter));
      var slow = correct && !automatic;
      var response = String(entry.response != null ? entry.response : (correct ? cur.item.answer : 'missed'));

      var rec = {
        n: history.length + 1,
        level: curLevel,
        levelId: cur.levelInfo.id,
        itemId: cur.item.id,
        word: cur.item.word,
        prompt: cur.item.prompt,
        target: cur.item.answer,
        response: response,
        correct: correct,
        automatic: automatic,
        slow: slow,
        ms: ms,
        choicePositions: Array.isArray(entry.choicePositions) ? entry.choicePositions.slice() : null,
        correctSlot: Number(entry.correctSlot) || 0,
        // 2026-11-29 pilot logging: times the prompt was said again, time from the end of its first saying (0 while
        // it was still being said, null if none ended), and when it was shown.
        replays: Math.max(0, Math.round(Number(entry.replays) || 0)),
        msAfterAudio: msAfter,
        shownAt: Number(entry.shownAt) > 0 ? Number(entry.shownAt) : null,
        // 2026-11-30: times an answer choice was listened to (its Hear button); this is not an answer.
        choiceListens: Math.max(0, Math.round(Number(entry.choiceListens) || 0)),
        slowAudio: !!entry.slowAudio,
      };
      bucket.items.push(rec);
      history.push(rec);
      if (correct) {
        bucket.right++;
        if (automatic) bucket.automatic++;
        else bucket.slow++;
      } else {
        bucket.missed++;
      }

      curIdx++;
      var levelTotal = formItems(form, curLevel).length;

      // Early step-down after 3 items when struggling on a level with room below and no floor yet.
      // Always continue stepping down until a floor is found or Level 1 is reached.
      if (curIdx === 3 && bucket.right < 2 && !hasFloor() && nextUnvisitedBelow(curLevel)) {
        bucket.status = 'teach_next';
        consecutiveLow++;
        curLevel = nextUnvisitedBelow(curLevel);
        curIdx = 0;
        return summary();
      }

      if (curIdx >= levelTotal) {
        if (bucket.right >= 3) {
          bucket.status = bucket.automatic >= 3 ? 'solid' : 'accurate_slow';
          consecutiveLow = 0;
          var above = nextUnvisitedAbove(curLevel);
          // If an above level was already visited and failed, stop cleanly — we have both floor and target.
          var higherFailed = Object.keys(visited).some(function (k) { return Number(k) > curLevel && visited[k].status === 'teach_next'; });
          if (above && !higherFailed) {
            curLevel = above;
            curIdx = 0;
          } else {
            done = true;
            stopReason = higherFailed ? 'floor_and_target_found' : 'top_level_complete';
          }
        } else {
          bucket.status = 'teach_next';
          if (bucket.right <= 1) consecutiveLow++;
          else consecutiveLow = 0;
          if (!hasFloor() && nextUnvisitedBelow(curLevel)) {
            curLevel = nextUnvisitedBelow(curLevel);
            curIdx = 0;
          } else if (hasFloor() && consecutiveLow >= 2) {
            done = true;
            stopReason = 'two_low_levels';
          } else {
            done = true;
            stopReason = hasFloor() ? 'target_found' : 'level_1_target';
          }
        }
      }
      return summary();
    }

    function summary() {
      var levelsChecked = Object.keys(visited).map(Number).sort(function (a, b) { return a - b; }).map(function (l) {
        var b = visited[l];
        return {
          level: l,
          info: levelInfo(l),
          right: b.right,
          automatic: b.automatic,
          slow: b.slow,
          missed: b.missed,
          given: b.items.length,
          status: b.status,
        };
      });
      var solid = levelsChecked.filter(function (x) { return x.status === 'solid'; });
      var buildingSpeed = levelsChecked.filter(function (x) { return x.status === 'accurate_slow'; });
      var teachTargets = levelsChecked.filter(function (x) { return x.status === 'teach_next'; });
      var teachNext = teachTargets.length ? teachTargets[0] : (buildingSpeed.length ? buildingSpeed[0] : null);
      var totalRight = history.filter(function (h) { return h.correct; }).length;
      var totalAuto = history.filter(function (h) { return h.automatic; }).length;
      return {
        version: VERSION,
        form: form,
        mode: mode,
        startLevel: startLevel,
        done: done,
        stopReason: stopReason,
        engineVersion: ENGINE_VERSION,
        current: currentItem(),
        itemsGiven: history.length,
        totalRight: totalRight,
        totalAutomatic: totalAuto,
        levelsChecked: levelsChecked,
        solid: solid,
        buildingSpeed: buildingSpeed,
        teachNext: teachNext,
        history: history.slice(),
      };
    }

    function undo() {
      if (!history.length) return summary();
      var keep = history.slice(0, -1).map(function (h) {
        return { correct: h.correct, automatic: h.automatic, response: h.response, ms: h.ms, choicePositions: h.choicePositions, correctSlot: h.correctSlot, replays: h.replays, msAfterAudio: h.msAfterAudio, shownAt: h.shownAt, choiceListens: h.choiceListens, slowAudio: !!h.slowAudio };
      });
      curLevel = startLevel;
      curIdx = 0;
      visited = Object.create(null);
      history = [];
      done = false;
      stopReason = '';
      consecutiveLow = 0;
      keep.forEach(function (e) { record(e); });
      return summary();
    }

    return {
      currentItem: currentItem,
      record: record,
      undo: undo,
      summary: summary,
      finishEarly: function () { done = true; stopReason = 'stopped_early'; return summary(); },
    };
  }

  function csvCell(v) {
    var s = String(v == null ? '' : v);
    if (/^(?:[\t\r\n\v\f\u00A0\uFEFF ]*[=+\-@|]|[\t\r\n])/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }

  // The one quick rule: within AUTO_MS of the end of the first saying of the prompt; with none finished, within
  // NO_AUDIO_MS of the item appearing.
  function isQuick(ms, msAfterAudio) {
    if (msAfterAudio != null && isFinite(Number(msAfterAudio))) return Number(msAfterAudio) <= AUTO_MS;
    return Math.max(0, Number(ms) || 0) <= NO_AUDIO_MS;
  }

  function localIsoWithOffset(d) {
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var off = -d.getTimezoneOffset();
    var sign = off >= 0 ? '+' : '-';
    var abs = Math.abs(off);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
      + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds())
      + sign + pad(Math.floor(abs / 60)) + ':' + pad(abs % 60);
  }

  function buildResultsFiles(sum, meta) {
    var m = meta || {};
    var student = String(m.codeName || m.learner || '').trim();
    var now = m.now instanceof Date ? m.now : new Date();
    // 2026-11-29: the start time was the finish time, and local times used a fixed -05:00. Both now come from the device.
    var realStart = Number(m.startedAtMs) > 0 && Number(m.startedAtMs) <= now.getTime() ? Number(m.startedAtMs) : 0;
    var durationMs = realStart ? Math.max(1000, now.getTime() - realStart) : Math.max(1000, Number(m.durationMs) || 60000);
    var start = realStart ? new Date(realStart) : new Date(now.getTime() - durationMs);
    var iso = now.toISOString();
    var isoStart = start.toISOString();
    var localIso = String(m.finishedLocal || localIsoWithOffset(now));
    var startedLocal = String(m.startedLocal || localIsoWithOffset(start));
    var sid = String(m.sessionId || ('sc-' + Math.abs(now.getTime()).toString(36)));
    var durationS = Math.max(1, Math.round(durationMs / 1000));
    var form = sum.form || 'A';
    var packetId = 'sound-skills-check-' + form.toLowerCase();
    var title = 'Sound Skills Check (Form ' + form + ')';

    var items = (sum.history || []).map(function (h, i) {
      return {
        n: i + 1,
        itemId: h.itemId,
        activity: 'sound_check',
        activityTitle: 'Sound Skills Check (L' + h.level + ' ' + levelInfo(h.level).shortName + ')',
        word: h.word,
        target: h.target,
        responses: [h.response],
        attempts: 1,
        firstTry: !!h.correct,
        correct: !!h.correct,
        done: true,
        ms: h.ms || 0,
        supports: { level: h.level, automatic: h.automatic ? 1 : 0, slow: h.slow ? 1 : 0, correctSlot: h.correctSlot || 0, replays: h.replays || 0 },
        choicePositions: h.choicePositions || null,
        replays: h.replays || 0,
        msAfterAudio: h.msAfterAudio == null ? null : h.msAfterAudio,
        shownAt: h.shownAt ? new Date(h.shownAt).toISOString() : null,
        choiceListens: h.choiceListens || 0,
        slowAudio: !!h.slowAudio,
        practice: null,
        flag: h.slow ? 'slow' : '',
      };
    });

    var jsonObj = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      player: VERSION,
      engineVersion: sum.engineVersion || ENGINE_VERSION,
      sessionId: sid,
      packet: { id: packetId, version: 'v1', engine: 'alloflow-packet/1', form: form, mode: 'check' },
      lessonId: packetId,
      revision: 'v1',
      lessonTitle: title,
      activityTitles: { sound_check: 'Sound Skills Check' },
      learner: student,
      learnerName: student,
      startedAt: isoStart,
      finishedAt: iso,
      startedLocal: startedLocal,
      finishedLocal: localIso,
      durationMs: durationS * 1000,
      timesAreFromTheLearnerDevice: true,
      score: {
        measure: MEASURE,
        score: sum.totalRight,
        scoreUnit: SCORE_UNIT,
        unit: SCORE_UNIT,
        value: sum.totalRight,
        itemsCorrect: sum.totalRight,
        itemsAttempted: sum.itemsGiven,
        correct: sum.totalRight,
        attempted: sum.itemsGiven,
        automatic: sum.totalAutomatic,
        elapsedS: durationS,
        completion: sum.stopReason === 'stopped_early' ? 'ended_early' : 'complete',
        teachNextLevel: sum.teachNext ? sum.teachNext.level : null,
        deliveryMode: sum.mode || 'adult',
        startLevel: sum.startLevel || 3,
        appVersion: VERSION,
        engineVersion: sum.engineVersion || ENGINE_VERSION,
        replays: Number(m.replays) || 0,
        audioFailures: Number(m.audioFailures) || 0,
        // 2026-11-30: prompts whose recordings could not play, so the device voice was tried; and choice listens.
        voiceFallbacks: Number(m.voiceFallbacks) || 0,
        choiceListens: Number(m.choiceListens) || 0,
        slowAudioUsed: !!m.slowAudioUsed,
        homeLanguageOn: !!m.homeLanguageOn,
      },
      items: items,
    };

    var scFnvHex = function (src) {
      var h = 2166136261 >>> 0;
      for (var i = 0; i < src.length; i++) { h ^= src.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
      return ('0000000' + h.toString(16)).slice(-8);
    };
    var scWCell = function (v) {
      var s = v == null ? '' : String(v);
      if (typeof v === 'string' && /^(?:[\t\r\n\v\f\u00A0\uFEFF ]*[=+\-@|]|[\t\r\n])/.test(s)) s = "'" + s;
      return '"' + s.replace(/"/g, '""') + '"';
    };
    var scPrefix = [packetId, 'v1', form, sid].join('|').slice(0, 600);
    var jsonLines = items.map(function (it, idx) {
      var supStr = it.supports && typeof it.supports === 'object' ? Object.keys(it.supports).map(function (k) { return k + ':' + String(it.supports[k]); }).join(';') : '';
      return [
        'alloflow-packet-result/1', sid, packetId, 'v1', form, 'check', student, startedLocal, localIso, durationS,
        Number(it.n) || idx + 1, String(it.itemId || ''), 'sound_check', 'Sound Skills Check', 1, String(it.word || ''), String(it.target || ''),
        (Array.isArray(it.responses) ? it.responses : []).join(' | '), it.correct ? 1 : 0, it.firstTry ? 1 : 0, Number(it.attempts) || 0,
        Math.max(0, Math.round(Number(it.ms) || 0)), supStr, String(it.flag || ''), '', '',
      ].map(scWCell).join(',');
    });
    jsonObj.integrity = {
      method: 'fnv1a',
      value: scFnvHex(scPrefix + '\n' + jsonLines.join('\n')),
      note: 'detects accidental edits, not deliberate ones',
    };

    var header = ['format', 'session_id', 'packet_id', 'packet_version', 'form', 'mode', 'learner', 'started_local', 'finished_local', 'duration_s',
      'item_n', 'item_id', 'activity', 'activity_title', 'scored', 'word', 'target', 'responses', 'correct', 'first_try', 'tries', 'time_ms', 'supports', 'flag',
      'digits_correct', 'digits_possible'];
    var rows = [header.map(csvCell).join(',')];
    var dataRows = [];
    items.forEach(function (it) {
      var sup = 'level=' + it.supports.level + (it.supports.automatic ? ';automatic=1' : (it.supports.slow ? ';slow=1' : '')) + (it.supports.correctSlot ? ';slot=' + it.supports.correctSlot : '') +
        (it.replays ? ';replays=' + it.replays : '') + (it.msAfterAudio != null ? ';ms_after_audio=' + it.msAfterAudio : '') +
        (it.choiceListens ? ';choice_listens=' + it.choiceListens : '') + (it.slowAudio ? ';slow_audio=1' : '');
      var line = [
        'alloflow-packet-result/1', sid, packetId, 'v1', form, 'check', student, startedLocal, localIso, durationS,
        it.n, it.itemId, 'sound_check', it.activityTitle, '1', it.word, it.target, it.responses.join(' | '),
        it.correct ? '1' : '0', it.firstTry ? '1' : '0', '1', it.ms, sup, it.flag, '', '',
      ].map(csvCell).join(',');
      rows.push(line);
      dataRows.push(line);
    });
    // The two closing lines Add up results reads (packets_results_reader.js): name=value cells after the session id.
    // 2026-11-29: before this the score went out as one JSON cell in a row the reader skips, so a CSV read "No score".
    // The file made by buildOfflineHtml writes the same two lines (its own short copy, further down).
    var sc = jsonObj.score;
    var kv = function (k, v) { return k + '=' + (v == null ? '' : v); };
    rows.push(['#summary', sid, kv('title', title)].map(csvCell).join(','));
    rows.push(['#score', sid, kv('measure', sc.measure), kv('score', sc.score), kv('score_unit', sc.scoreUnit),
      kv('items_correct', sc.itemsCorrect), kv('items_attempted', sc.itemsAttempted), kv('elapsed_s', sc.elapsedS),
      kv('completion', sc.completion), kv('teach_next_level', sc.teachNextLevel), kv('automatic', sc.automatic),
      kv('delivery_mode', sc.deliveryMode), kv('start_level', sc.startLevel), kv('replays', sc.replays),
      kv('audio_failures', sc.audioFailures), kv('voice_fallbacks', sc.voiceFallbacks), kv('choice_listens', sc.choiceListens), kv('slow_audio_used', sc.slowAudioUsed ? 1 : 0), kv('home_language_on', sc.homeLanguageOn ? 1 : 0), kv('engine_version', sc.engineVersion)].map(csvCell).join(','));
    rows.push(['#integrity', 'fnv1a', scFnvHex(scPrefix + '\n' + dataRows.join('\n'))].map(csvCell).join(','));

    var safeSlug = (function(_v,_fb){var _s=String(_v||"").trim();if(!_s)return _fb;var _o="";try{_o=_s.normalize("NFKC").replace(/[^\p{L}\p{M}\p{N}_-]+/gu,"-").replace(/^-+|-+$/g,"").slice(0,48);}catch(_){_o=_s.replace(/[^a-zA-Z0-9_-]+/g,"-").replace(/^-+|-+$/g,"").slice(0,48);}if(_o&&!/^[_-]+$/.test(_o))return _o;var _h=2166136261;for(var _i=0;_i<_s.length;_i++){_h^=_s.charCodeAt(_i);_h=((_h*16777619)>>>0);}return (_fb||"id")+"-"+_h.toString(36);})(student,'student');
    var dateSlug = localIso.slice(0, 10);
    return {
      csvName: 'Sound-Skills-Check-' + form + '__' + safeSlug + '__' + dateSlug + '.csv',
      csvText: '\uFEFF' + rows.join('\r\n') + '\r\n',
      jsonName: 'Sound-Skills-Check-' + form + '__' + safeSlug + '__' + dateSlug + '.json',
      jsonText: JSON.stringify(jsonObj, null, 2),
      json: jsonObj,
    };
  }

  function escHtml(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function safeJsonEmbed(obj) {
    return JSON.stringify(obj).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  }

  function sha256OfText(text) {
    var enc = typeof TextEncoder === 'function' ? new TextEncoder().encode(String(text || '')) : (function (s) {
      var u = unescape(encodeURIComponent(String(s || '')));
      var arr = new Uint8Array(u.length);
      for (var i = 0; i < u.length; i++) arr[i] = u.charCodeAt(i);
      return arr;
    })(text);
    var K = [
      0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
      0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
      0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
      0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
      0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
      0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
      0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
      0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2,
    ];
    var H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    var bitLen = enc.length * 8;
    var padLen = ((enc.length + 9 + 63) >> 6) << 6;
    var buf = new Uint8Array(padLen);
    buf.set(enc);
    buf[enc.length] = 0x80;
    var dv = new DataView(buf.buffer);
    dv.setUint32(padLen - 8, Math.floor(bitLen / 4294967296), false);
    dv.setUint32(padLen - 4, bitLen >>> 0, false);
    var W = new Int32Array(64);
    for (var o = 0; o < padLen; o += 64) {
      for (var i = 0; i < 16; i++) W[i] = dv.getInt32(o + i * 4, false);
      for (var j = 16; j < 64; j++) {
        var s0 = ((W[j - 15] >>> 7) | (W[j - 15] << 25)) ^ ((W[j - 15] >>> 18) | (W[j - 15] << 14)) ^ (W[j - 15] >>> 3);
        var s1 = ((W[j - 2] >>> 17) | (W[j - 2] << 15)) ^ ((W[j - 2] >>> 19) | (W[j - 2] << 13)) ^ (W[j - 2] >>> 10);
        W[j] = (W[j - 16] + s0 + W[j - 7] + s1) | 0;
      }
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (var r = 0; r < 64; r++) {
        var S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        var ch = (e & f) ^ ((~e) & g);
        var t1 = (h + S1 + ch + K[r] + W[r]) | 0;
        var S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        var maj = (a & b) ^ (a & c) ^ (b & c);
        var t2 = (S0 + maj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0;
        d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    var raw = new Uint8Array(32), hex = '';
    for (var k = 0; k < 8; k++) {
      var v = H[k] >>> 0;
      hex += ('00000000' + v.toString(16)).slice(-8);
      raw[k * 4] = (v >>> 24) & 255;
      raw[k * 4 + 1] = (v >>> 16) & 255;
      raw[k * 4 + 2] = (v >>> 8) & 255;
      raw[k * 4 + 3] = v & 255;
    }
    var b64 = '';
    if (typeof Buffer !== 'undefined') b64 = Buffer.from(raw).toString('base64');
    else {
      var bin = '';
      for (var m = 0; m < raw.length; m++) bin += String.fromCharCode(raw[m]);
      b64 = btoa(bin);
    }
    return { hex: hex, base64: b64 };
  }

  var HOME_LANGUAGES = Object.freeze([
    { code: 'es', name: 'Spanish', nativeName: 'Español', dir: 'ltr' },
    { code: 'pt', name: 'Portuguese', nativeName: 'Português', dir: 'ltr' },
    { code: 'fr', name: 'French', nativeName: 'Français', dir: 'ltr' },
    { code: 'ar', name: 'Arabic', nativeName: 'العربية', dir: 'rtl' },
    { code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt', dir: 'ltr' },
    { code: 'zh', name: 'Chinese', nativeName: '中文', dir: 'ltr' },
    { code: 'so', name: 'Somali', nativeName: 'Soomaali', dir: 'ltr' },
    { code: 'ht', name: 'Haitian Creole', nativeName: 'Kreyòl Ayisyen', dir: 'ltr' },
    { code: 'sw', name: 'Swahili', nativeName: 'Kiswahili', dir: 'ltr' },
    { code: 'fa', name: 'Farsi / Dari', nativeName: 'فارسی / دری', dir: 'rtl' },
    { code: 'ln', name: 'Lingala', nativeName: 'Lingála', dir: 'ltr' },
    { code: 'rw', name: 'Kinyarwanda', nativeName: 'Ikinyarwanda', dir: 'ltr' },
    { code: 'rn', name: 'Kirundi', nativeName: 'Ikirundi', dir: 'ltr' },
    { code: 'ps', name: 'Pashto', nativeName: 'پښتو', dir: 'rtl' },
    { code: 'uk', name: 'Ukrainian', nativeName: 'Українська', dir: 'ltr' },
    { code: 'ru', name: 'Russian', nativeName: 'Русский', dir: 'ltr' },
    { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', dir: 'ltr' },
    { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', dir: 'ltr' },
    { code: 'ur', name: 'Urdu', nativeName: 'اردو', dir: 'rtl' },
    { code: 'ne', name: 'Nepali', nativeName: 'नेपाली', dir: 'ltr' },
    { code: 'ko', name: 'Korean', nativeName: '한국어', dir: 'ltr' },
    { code: 'tl', name: 'Tagalog / Filipino', nativeName: 'Tagalog', dir: 'ltr' },
  ]);

  var SC_BI_PACKS = {
    es: { code: 'es', nativeName: 'Español', dir: 'ltr', setupNote: 'Prepárate. Elige tu nombre clave y presiona Comenzar. Los sonidos y palabras se mantienen en inglés.', runNote: 'Escucha o lee la pregunta de sonidos en inglés y elige la mejor respuesta.', doneNote: '¡Terminaste! Guarda los resultados o muestra el código QR sellado al docente.', engOnly: 'Solo inglés' },
    pt: { code: 'pt', nativeName: 'Português', dir: 'ltr', setupNote: 'Prepare-se. Escolha seu codinome e toque em Começar. Os sons e palavras permanecem em inglês.', runNote: 'Ouça ou leia a pergunta de sons em inglês e escolha a melhor resposta.', doneNote: 'Concluído! Salve os resultados ou mostre o código QR selado ao professor.', engOnly: 'Somente inglês' },
    fr: { code: 'fr', nativeName: 'Français', dir: 'ltr', setupNote: 'Prépare-toi. Choisis ton nom de code et appuie sur Commencer. Les sons et les mots restent en anglais.', runNote: 'Écoute ou lis la question sur les sons en anglais et choisis la bonne réponse.', doneNote: 'Terminé ! Enregistre tes résultats ou montre le code QR scellé à l’enseignant.', engOnly: 'Anglais seulement' },
    ar: { code: 'ar', nativeName: 'العربية', dir: 'rtl', setupNote: 'استعد. اختر اسمك الرمزي ثم اضغط ابدأ. تبقى الأصوات والكلمات باللغة الإنجليزية.', runNote: 'استمع أو اقرأ سؤال الأصوات بالإنجليزية واختر الإجابة الصحيحة.', doneNote: 'انتهيت! احفظ النتائج أو اعرض رمز QR المشفّر للمعلم.', engOnly: 'الإنجليزية فقط' },
    vi: { code: 'vi', nativeName: 'Tiếng Việt', dir: 'ltr', setupNote: 'Chuẩn bị. Chọn tên mã rồi nhấn Bắt đầu. Các âm và từ giữ nguyên bằng tiếng Anh.', runNote: 'Nghe hoặc đọc câu hỏi về âm tiếng Anh và chọn đáp án đúng.', doneNote: 'Hoàn thành! Lưu kết quả hoặc đưa mã QR niêm phong cho giáo viên.', engOnly: 'Chỉ tiếng Anh' },
    zh: { code: 'zh', nativeName: '中文', dir: 'ltr', setupNote: '准备开始。选择代号后点击开始。语音和单词保持为英文。', runNote: '听或阅读英文语音提示，然后选择最合适的答案。', doneNote: '已完成！保存结果文件，或向老师展示加密二维码。', engOnly: '仅显示英文' },
    so: { code: 'so', nativeName: 'Soomaali', dir: 'ltr', setupNote: 'Diyaar garow. Dooro magacaaga sirta ah kaddibna taabo Bilow. Codadka iyo erayadu waxay ku sii jirayaan Ingiriisi.', runNote: 'Dhagayso ama akhri su’aasha codadka Ingiriisiga oo dooro jawaabta ugu fiican.', doneNote: 'Waad dhammaysay! Kaydi natiijooyinka ama tus macallinka koodhka QR ee xiran.', engOnly: 'Ingiriisi keliya' },
    ht: { code: 'ht', nativeName: 'Kreyòl Ayisyen', dir: 'ltr', setupNote: 'Prepare ou. Chwazi non kòd ou epi peze Kòmanse. Son yo ak mo yo rete an Anglè.', runNote: 'Koute oswa li kesyon son an Anglè a epi chwazi pi bon repons lan.', doneNote: 'Ou fini! Anrejistre rezilta yo oswa montre pwofesè a kòd QR sele a.', engOnly: 'Anglè sèlman' },
    sw: { code: 'sw', nativeName: 'Kiswahili', dir: 'ltr', setupNote: 'Jiandae. Chagua jina lako la msimbo kisha bonyeza Anza. Sauti na maneno yanabaki kwa Kiingereza.', runNote: 'Sikiliza au soma swali la sauti kwa Kiingereza kisha uchague jibu bora.', doneNote: 'Umemaliza! Hifadhi matokeo au mwonyeshe mwalimu msimbo wa QR uliofungwa.', engOnly: 'Kiingereza pekee' },
    fa: { code: 'fa', nativeName: 'فارسی / دری', dir: 'rtl', setupNote: 'آماده شوید. نام رمز خود را انتخاب کنید و شروع را بزنید. صداها و واژه‌ها به زبان انگلیسی می‌مانند.', runNote: 'سوال صداهای انگلیسی را گوش دهید یا بخوانید و بهترین پاسخ را انتخاب کنید.', doneNote: 'تمام شد! نتایج را ذخیره کنید یا کد QR مهروموم را به معلم نشان دهید.', engOnly: 'فقط انگلیسی' },
    ln: { code: 'ln', nativeName: 'Ling\u00e1la', dir: 'ltr', setupNote: 'Mibongisa. P\u0254n\u00e1 nkombo na yo ya kode mpe fin\u00e1 Band\u00e1. Maloba mpe ndenge oyo eyokanaka etikali na Lingelesi.', runNote: 'Yok\u00e1 to t\u00e1ng\u00e1 na Lingelesi motuna oyo etali lokito ya maloba, mpe p\u0254n\u00e1 eyano oyo eleki mal\u00e1mu.', doneNote: 'Osilisi! Bomb\u00e1 mbano na yo to lakis\u00e1 molakisi kode QR oyo ekangami.', engOnly: 'Lingelesi kaka' },
    rw: { code: 'rw', nativeName: 'Ikinyarwanda', dir: 'ltr', setupNote: 'Itegure. Hitamo izina ryawe ry\'ibanga, maze ukande kuri Tangira. Amajwi n\'amagambo biguma mu Cyongereza.', runNote: 'Umva cyangwa usome ikibazo cy\'amajwi mu Cyongereza, maze uhitemo igisubizo cyiza kurusha ibindi.', doneNote: 'Warangije! Bika uko wakoze cyangwa ereka mwarimu kode ya QR ifunze.', engOnly: 'Icyongereza gusa' },
    rn: { code: 'rn', nativeName: 'Ikirundi', dir: 'ltr', setupNote: 'Itegure. Hitamwo izina ryawe ry\'ibanga, maze ufyonde kuri Tangura. Amajwi n\'amajambo biguma mu Congereza.', runNote: 'Umviriza canke usome ikibazo c\'amajwi mu Congereza, maze uhitemo inyishu nziza kuruta izindi.', doneNote: 'Warangije! Bika uko wakoze canke ereka umwigisha kode ya QR ifunze.', engOnly: 'Icongereza gusa' },
    ps: { code: 'ps', nativeName: '\u067e\u069a\u062a\u0648', dir: 'rtl', setupNote: '\u0686\u0645\u062a\u0648 \u0634\u0626. \u062e\u067e\u0644 \u067e\u067c \u0646\u0648\u0645 \u063a\u0648\u0631\u0647 \u06a9\u0693\u0626 \u0627\u0648 \u062f \u00ab\u067e\u06cc\u0644\u00bb \u062a\u06bc\u06cd \u0648\u0648\u0647\u0626. \u063a\u0696\u0648\u0646\u0647 \u0627\u0648 \u06a9\u0644\u0645\u06d0 \u067e\u0647 \u0627\u0646\u06ab\u0644\u06cc\u0633\u064a \u0698\u0628\u0647 \u067e\u0627\u062a\u06d0 \u06a9\u06d0\u0696\u064a.', runNote: '\u062f \u063a\u0696\u0648\u0646\u0648 \u0627\u0646\u06ab\u0644\u06cc\u0633\u064a \u067e\u0648\u069a\u062a\u0646\u0647 \u0648\u0627\u0648\u0631\u0626 \u06cc\u0627 \u0648\u0644\u0648\u0644\u0626 \u0627\u0648 \u062a\u0631 \u067c\u0648\u0644\u0648 \u069a\u0647 \u0681\u0648\u0627\u0628 \u063a\u0648\u0631\u0647 \u06a9\u0693\u0626.', doneNote: '\u067e\u0627\u06cc \u062a\u0647 \u0648\u0631\u0633\u06d0\u062f! \u062e\u067e\u0644\u06d0 \u067e\u0627\u06cc\u0644\u06d0 \u062e\u0648\u0646\u062f\u064a \u06a9\u0693\u0626 \u06cc\u0627 \u062a\u0693\u0644\u06cc QR \u06a9\u0648\u0689 \u069a\u0648\u0648\u0646\u06a9\u064a \u062a\u0647 \u0648\u069a\u0627\u06cc\u0627\u0633\u062a.', engOnly: '\u06cc\u0648\u0627\u0632\u06d0 \u0627\u0646\u06ab\u0644\u06cc\u0633\u064a' },
    uk: { code: 'uk', nativeName: 'Українська', dir: 'ltr', setupNote: 'Приготуйтеся. Оберіть своє кодове ім’я та натисніть Почати. Звуки й слова залишаються англійською.', runNote: 'Послухайте або прочитайте запитання про звуки англійської та виберіть найкращу відповідь.', doneNote: 'Готово! Збережіть результати або покажіть запечатаний QR-код учителю.', engOnly: 'Лише англійською' },
    ru: { code: 'ru', nativeName: 'Русский', dir: 'ltr', setupNote: 'Приготовьтесь. Выберите своё кодовое имя и нажмите «Начать». Звуки и слова остаются на английском.', runNote: 'Прослушайте или прочитайте вопрос о звуках английского языка и выберите лучший ответ.', doneNote: 'Готово! Сохраните результаты или покажите учителю защищённый QR-код.', engOnly: 'Только английский' },
    hi: { code: 'hi', nativeName: 'हिन्दी', dir: 'ltr', setupNote: 'तैयार हो जाएँ। अपना कोड नाम चुनें और शुरू करें दबाएँ। ध्वनियाँ और शब्द अंग्रेज़ी में ही रहते हैं।', runNote: 'अंग्रेज़ी ध्वनि प्रश्न सुनें या पढ़ें और सबसे सही उत्तर चुनें।', doneNote: 'पूरा हुआ! परिणाम सहेजें या शिक्षक को सील किया गया QR कोड दिखाएँ।', engOnly: 'केवल अंग्रेज़ी' },
    bn: { code: 'bn', nativeName: 'বাংলা', dir: 'ltr', setupNote: 'প্রস্তুত হোন। আপনার কোড নাম বেছে নিন এবং শুরু করুন চাপুন। ধ্বনি এবং শব্দগুলো ইংরেজিতেই থাকে।', runNote: 'ইংরেজি ধ্বনির প্রশ্নটি শুনুন বা পড়ুন এবং সেরা উত্তরটি বেছে নিন।', doneNote: 'সম্পন্ন! ফলাফল সংরক্ষণ করুন বা শিক্ষককে সিল করা QR কোড দেখান।', engOnly: 'শুধু ইংরেজি' },
    ur: { code: 'ur', nativeName: 'اردو', dir: 'rtl', setupNote: 'تیار ہو جائیں۔ اپنا کوڈ نام منتخب کریں اور شروع کریں دبائیں۔ آوازیں اور الفاظ انگریزی میں ہی رہتے ہیں۔', runNote: 'انگریزی آوازوں کا سوال سنیں یا پڑھیں اور بہترین جواب منتخب کریں۔', doneNote: 'مکمل! نتائج محفوظ کریں یا استاد کو محفوظ QR کوڈ دکھائیں۔', engOnly: 'صرف انگریزی' },
    ne: { code: 'ne', nativeName: 'नेपाली', dir: 'ltr', setupNote: 'तयार हुनुहोस्। आफ्नो कोड नाम छान्नुहोस् र सुरु गर्नुहोस् थिच्नुहोस्। ध्वनि र शब्दहरू अङ्ग्रेजीमै रहन्छन्।', runNote: 'अङ्ग्रेजी ध्वनिको प्रश्न सुन्नुहोस् वा पढ्नुहोस् र सबैभन्दा राम्रो उत्तर छान्नुहोस्।', doneNote: 'सकियो! नतिजा सुरक्षित गर्नुहोस् वा शिक्षकलाई सिल गरिएको QR कोड देखाउनुहोस्।', engOnly: 'अङ्ग्रेजी मात्र' },
    ko: { code: 'ko', nativeName: '한국어', dir: 'ltr', setupNote: '준비하세요. 코드 이름을 고르고 시작을 누르세요. 소리와 단어는 영어로 유지됩니다.', runNote: '영어 소리 문제를 듣거나 읽고 가장 알맞은 답을 고르세요.', doneNote: '완료했습니다! 결과를 저장하거나 선생님께 봉인된 QR 코드를 보여 주세요.', engOnly: '영어만 보기' },
    tl: { code: 'tl', nativeName: 'Tagalog', dir: 'ltr', setupNote: 'Maghanda. Piliin ang iyong code name at pindutin ang Magsimula. Nananatiling nasa Ingles ang mga tunog at salita.', runNote: 'Pakinggan o basahin ang tanong tungkol sa tunog sa Ingles at piliin ang pinakamahusay na sagot.', doneNote: 'Tapos na! I-save ang resulta o ipakita sa guro ang selyadong QR code.', engOnly: 'Ingles lamang' },
  };

  function bilingualPack(lang) {
    var code = String(lang || '').trim().toLowerCase().replace(/_/g, '-').split('-')[0].slice(0, 5);
    return Object.prototype.hasOwnProperty.call(SC_BI_PACKS, code) ? SC_BI_PACKS[code] : null;
  }

  function resolveLoader(opts) {
    if (opts && opts.loader && typeof opts.loader._tools === 'function') return opts.loader;
    if (root && root.AlloWordSoundsTakeHome && typeof root.AlloWordSoundsTakeHome._tools === 'function') return root.AlloWordSoundsTakeHome;
    if (typeof globalThis !== 'undefined' && globalThis.AlloWordSoundsTakeHome && typeof globalThis.AlloWordSoundsTakeHome._tools === 'function') return globalThis.AlloWordSoundsTakeHome;
    if (typeof require === 'function') {
      try {
        require('./word_sounds_take_home_loader.js');
        var g = (typeof globalThis !== 'undefined' && globalThis.AlloWordSoundsTakeHome) || (root && root.AlloWordSoundsTakeHome) || null;
        if (g && typeof g._tools === 'function') return g;
      } catch (_) {}
    }
    return null;
  }

  function extractToolsLabels(loader) {
    var out = {};
    var src = loader && loader.DEFAULT_LABELS;
    if (src && typeof src === 'object') {
      Object.keys(src).forEach(function (k) {
        if (k.indexOf('tools_') === 0) out[k] = src[k];
      });
    }
    return out;
  }

  // Build a self-contained single-file offline HTML Adaptive Sound Skills Check.
  // Strict connect-src 'none', pinned SHA-256 script CSP, zero AI, zero network, saves standard alloflow-packet-result/1 CSV & JSON.
  function buildOfflineHtml(opts) {
    var o = opts || {};
    var loader = resolveLoader(o);
    var form = ['A', 'B', 'C'].indexOf(String(o.form || 'A').toUpperCase()) >= 0 ? String(o.form).toUpperCase() : 'A';
    var startLevel = Math.max(1, Math.min(7, Number(o.startLevel) || 3));
    var mode = o.mode === 'student' ? 'student' : 'adult';
    var autoPlayVoice = o.autoPlayVoice === undefined ? true : !!o.autoPlayVoice;
    var slowAudio = o.slowAudio === true;
    var title = String(o.title || ('Branching Sound Skills Check (Form ' + form + ')')).trim().slice(0, 120);
    var studentCode = String(o.studentCode || '').replace(/[\r\n\t]+/g, ' ').trim();
    try { studentCode = studentCode.replace(/[^\p{L}\p{M}\p{N} ._-]+/gu, ''); } catch (_) { studentCode = studentCode.replace(/[^A-Za-z0-9 ._-]+/g, ''); }
    studentCode = studentCode.replace(/\s+/g, ' ').trim().slice(0, 40);
    var biPack = bilingualPack(o.homeLang || (Array.isArray(o.homeLanguages) && o.homeLanguages[0]) || '');
    var qrCrypto = o.qrCrypto || root.AlloPacketQrCrypto || null;
    var qrPubKey = '';
    var qrFp = '';
    if (o.qrPublicKey && qrCrypto && typeof qrCrypto.parsePublicKey === 'function' && typeof qrCrypto.studentEmbedSource === 'function') {
      var parsedPk = qrCrypto.parsePublicKey(String(o.qrPublicKey));
      if (parsedPk && parsedPk.fingerprint) {
        qrPubKey = String(o.qrPublicKey).trim();
        qrFp = parsedPk.fingerprint;
      }
    }
    var stationOn = o.stationMode === true;
    var formBank = FORMS[form] || FORMS.A;
    var packetId = 'sound-skills-check-' + form.toLowerCase();
    var flatItems = [];
    for (var lv = 1; lv <= 7; lv++) {
      (formBank[lv] || []).forEach(function (it) {
        flatItems.push({ id: it.id, level: lv, word: it.word });
      });
    }
    var lessonObj = {
      schema: 'alloflow-take-home-lesson/v2',
      player: VERSION,
      lessonId: packetId,
      revision: 'v1',
      title: title,
      language: 'en',
      mode: 'probe',
      form: form,
      blocks: [{ activity: 'sound_check', items: flatItems }],
      activityTitles: { sound_check: 'Sound Skills Check' },
      soundCheck: { form: form, startLevel: startLevel, mode: mode, autoPlayVoice: autoPlayVoice, slowAudio: slowAudio, homeLang: biPack ? biPack.code : '' },
    };
    if (biPack) lessonObj.homeLanguages = [biPack.code];
    if (qrPubKey) lessonObj.qr = { k: qrPubKey, fp: qrFp };
    if (stationOn) lessonObj.stationMode = true;
    var cfg = {
      version: VERSION,
      measure: MEASURE,
      scoreUnit: SCORE_UNIT,
      autoMs: AUTO_MS,
      noAudioMs: NO_AUDIO_MS,
      engineVersion: ENGINE_VERSION,
      form: form,
      startLevel: startLevel,
      mode: mode,
      autoPlayVoice: autoPlayVoice,
      slowAudio: slowAudio,
      title: title,
      studentCode: studentCode,
      bi: biPack,
      qrPublicKey: qrPubKey,
      qrFp: qrFp,
      stationMode: stationOn,
      levels: LEVELS,
      itemsByLevel: formBank,
    };
    var toolsLabels = extractToolsLabels(loader);
    var toolsSrc = loader && typeof loader._tools === 'function' ? String(loader._tools) : '';
    var fontCss = loader && loader.FONT_CSS ? loader.FONT_CSS : '';
    var toolsCss = loader && loader.TOOLS_CSS ? loader.TOOLS_CSS : '';
    var fontCredit = loader && loader.FONT_CREDIT ? loader.FONT_CREDIT : '';
    var openAddr = loader && typeof loader.openAddress === 'function' ? loader.openAddress() : 'apomera.github.io/AlloFlow/packets-open.html';
    // 2026-11-30: the recordings of this form only (formAudio): the prompts, and in student mode the answer choices.
    // o.audio is the bank (window.AlloSoundCheckAudio by default); false or null makes a file with no recordings.
    var audioBank = o.audio !== undefined ? o.audio : (root && root.AlloSoundCheckAudio) || null;
    var aud = audioBank ? formAudio(form, audioBank, mode === 'student') : null;
    var bridge = root && root.AlloPacketStationBilingual;
    if (biPack && !bridge && typeof module !== 'undefined' && module.exports && typeof require === 'function') {
      bridge = require('./packets_station_bilingual.js');
    }
    var controls = biPack && bridge && bridge.CONTROL_CSS ? bridge.bilingualBundle([biPack.code]) : null;
    var scriptBody = [
      '(function(){',
      '"use strict";',
      'var lesson=' + safeJsonEmbed(lessonObj) + ';',
      'var labels=' + safeJsonEmbed(toolsLabels) + ';',
      'var CFG=' + safeJsonEmbed(cfg) + ';',
      controls ? 'var syncLabels=(' + String(bridge.takeHomeBilingual) + ')({doc:document,el:mk,controlsOnly:true,data:' + safeJsonEmbed(controls) + '});' : 'var syncLabels=null;',
      'var AUD=' + (aud ? safeJsonEmbed(aud) : 'null') + ',SPK=' + safeJsonEmbed(SPEAKER_GLYPH) + ';',
      '/*afqr-start*/var qrLib=' + (qrPubKey ? qrCrypto.studentEmbedSource() : 'null') + ';/*afqr-end*/',
      'var win=window;',
      "var storageKey = 'alloflow-take-home:' + lesson.lessonId + ':' + lesson.revision;",
      "function validParentOrigin(raw){if(typeof raw!=='string'||!raw)return '';try{var u=new URL(raw),h=(u.hostname||'').toLowerCase(),p=(u.protocol||'').toLowerCase(),s='ht'+'tp';if(p===s+'s:'&&u.origin&&u.origin!=='null')return u.origin;if(p===s+':'&&(h==='localhost'||h==='127.0.0.1'))return u.origin;}catch(_){}return '';}",
      "function sendParent(message){var el=document.getElementById('packet-store-snapshot');if(!el||win.parent===win)return false;try{var snap=safeJsonParse(el.textContent||'null')||{};var targetOrigin = validParentOrigin(snap.parentOrigin) || '*';win.parent.postMessage(message, targetOrigin);return true;}catch(_){}return false;}",
      "function safeJsonParse(raw){return JSON.parse(raw,function(k,v){return(k==='__proto__'||k==='constructor'||k==='prototype')?undefined:v;});}",
      "function readStore(){var s=document.getElementById('packet-store-snapshot');if(s){try{var sn=safeJsonParse(s.textContent||'null');var raw=sn&&typeof sn==='object'?(sn.items&&typeof sn.items[storageKey]==='string'?sn.items[storageKey]:(typeof sn.value==='string'?sn.value:'')):'';if(raw)return safeJsonParse(raw);}catch(_){}}try{var r=localStorage.getItem(storageKey);return r?safeJsonParse(r):null;}catch(_){return null;}}",
      "function writeStore(v){var raw=JSON.stringify(v);if(document.getElementById('packet-store-snapshot')&&win.parent!==win){sendParent({kind:'alloflow-packet-store',key:storageKey,value:raw});return;}try{localStorage.setItem(storageKey,raw);}catch(_){}}",
      "function clearStore(){if(document.getElementById('packet-store-snapshot')&&win.parent!==win){sendParent({kind:'alloflow-packet-store',key:storageKey,value:null});return;}try{localStorage.removeItem(storageKey);}catch(_){}}",
      // The same player as the page (createClipPlayer, above), carried as its own source text.
      'var player=(' + String(createClipPlayer) + ')(win);',
      'var ADJ=["Alpine","Arctic","Bold","Brave","Bright","Calm","Clever","Cool","Cosmic","Daring","Eager","Epic","Fair","Fast","Fierce","Gentle","Grand","Happy","Heroic","Hyper","Jolly","Kind","Lively","Lucky","Magic","Mighty","Neon","Noble","Proud","Quick","Rapid","Royal","Silent","Smart","Solar","Sonic","Steady","Super","Swift","Tough","Turbo","Unique","Vivid","Wild","Wise","Zealous"];',
      'var ANI=["Badger","Bear","Beaver","Bison","Cat","Cobra","Cougar","Crane","Crow","Deer","Dingo","Dolphin","Dragon","Eagle","Elk","Falcon","Ferret","Fox","Gecko","Goat","Hawk","Heron","Horse","Husky","Ibex","Jaguar","Koala","Lemur","Leopard","Lion","Lizard","Lynx","Moose","Otter","Owl","Panda","Panther","Parrot","Penguin","Puma","Rabbit","Raven","Ray","Rhino","Seal","Shark","Sloth","Snake","Spider","Swan","Tiger","Turtle","Viper","Wolf"];',
      'var $=function(id){return document.getElementById(id);};',
      'function locIso(d){var p=function(n){return(n<10?"0":"")+n;},o=-d.getTimezoneOffset(),sg=o>=0?"+":"-",a=Math.abs(o);return d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate())+"T"+p(d.getHours())+":"+p(d.getMinutes())+":"+p(d.getSeconds())+sg+p(Math.floor(a/60))+":"+p(a%60);}',
      'function mk(tag,attrs,kids){var n=document.createElement(tag);if(attrs)Object.keys(attrs).forEach(function(k){var v=attrs[k];if(k==="text")n.textContent=v==null?"":String(v);else if(k==="hidden")n.hidden=!!v;else if(k==="on"&&v)Object.keys(v).forEach(function(ev){n.addEventListener(ev,v[ev]);});else if(v!=null&&v!==false)n.setAttribute(k,v===true?"":String(v));});if(kids)kids.forEach(function(c){if(c!=null&&c!==false)n.appendChild(typeof c==="string"?document.createTextNode(c):c);});return n;}',
      'var app=$("app"),pageEl=document.querySelector("main")||app,biOn=!!CFG.bi,biEverOn=!!CFG.bi,hasQr=!!CFG.qrPublicKey,savedStore=readStore()||{},lastQrCode="",stationDeck=[],stationIdx=0,lastDeckSid="",addedToDeck=false;',
      'function sayLive(msg){var lv=$("live");if(lv)lv.textContent=msg==null?"":String(msg);}',
      'app.textContent="";',
      'var skipB=mk("button",{type:"button","class":"skip-btn",text:"Skip to check",on:{click:function(){if(pageEl&&typeof pageEl.focus==="function")pageEl.focus();}}});if(document.body)document.body.insertBefore(skipB,document.body.firstChild);',
      'var biBar=CFG.bi?mk("div",{"class":"bi-bar"},[mk("button",{id:"b-bi",type:"button","aria-pressed":"true",lang:CFG.bi.code,dir:CFG.bi.dir,text:CFG.bi.nativeName})]):null;',
      'if(biBar)app.appendChild(biBar);',
      'var sBi=CFG.bi?mk("p",{id:"s-bi","class":"bi-note",dir:CFG.bi.dir,lang:CFG.bi.code,text:CFG.bi.setupNote}):null;',
      'var rBi=CFG.bi?mk("p",{id:"r-bi","class":"bi-note",dir:CFG.bi.dir,lang:CFG.bi.code,text:CFG.bi.runNote}):null;',
      'var dBi=CFG.bi?mk("p",{id:"d-bi","class":"bi-note",dir:CFG.bi.dir,lang:CFG.bi.code,text:CFG.bi.doneNote}):null;',
      'var cAdj=mk("select",{id:"c-adj"}),cAni=mk("select",{id:"c-ani"});',
      'var whoFixed=CFG.studentCode?mk("p",{id:"c-fixed","class":"hint",text:"Student code name: "+CFG.studentCode}):null;',
      'var nameGrid=mk("div",{"class":"grid",hidden:!!CFG.studentCode},[mk("div",{},[mk("label",{"for":"c-adj",text:"Student code name (first word)"}),cAdj]),mk("div",{},[mk("label",{"for":"c-ani",text:"Student code name (second word)"}),cAni])]);',
      'var resumeBox=mk("div",{id:"s-resume","class":"resume-box",hidden:true},[mk("p",{id:"s-resume-msg","class":"hint"}),mk("div",{"class":"row"},[mk("button",{id:"b-resume",type:"button","class":"primary",text:"Continue where I left off"}),mk("button",{id:"b-reset-run",type:"button",text:"Start over"})])]);',
      'var stSetupFold=mk("details",{id:"s-station-fold","class":"qr-fallback",hidden:true},[mk("summary",{id:"s-station-sum",text:"Teacher: Review station QR deck (0)"}),mk("div",{id:"s-station-body"})]);',
      'var sSetup=mk("section",{id:"s-setup","class":"card"},[mk("h2",{text:"Get ready"}),mk("p",{id:"s-role","class":"role-note",text:CFG.mode==="student"?"Student check. Listen, then choose one of four answers. You can hear the question again.":"Adult-led check. Keep this screen with you. It shows the expected answers."}),sBi,resumeBox,whoFixed,nameGrid,mk("p",{"class":"hint",text:"Form "+CFG.form+" · Starts at Level "+CFG.startLevel+" · "+(CFG.mode==="student"?"Student 4-choice mode":"Adult-led 2.5-second mode")}),mk("p",{id:"s-note","class":"hint",role:"alert",hidden:true}),mk("div",{"class":"row"},[mk("button",{id:"b-start",type:"button","class":"primary","aria-describedby":"s-role",text:CFG.mode==="student"?"Start check":"Start adult-led check"})]),stSetupFold]);',
      'var sRun=mk("section",{id:"s-run","class":"card",hidden:true},[mk("h2",{id:"r-level",tabindex:"-1"}),mk("p",{id:"r-meta","class":"hint"}),rBi,mk("div",{"class":"prompt-box"},[mk("p",{id:"r-prompt-label","class":"prompt-label",hidden:CFG.mode==="student",text:CFG.mode==="student"?"":"Adult only · Play or read this prompt"}),mk("p",{id:"r-prompt","class":"prompt"}),mk("p",{id:"r-exp","class":"expected",hidden:true}),mk("p",{id:"r-note","class":"hint",role:"status",hidden:true}),mk("span",{id:"r-timer","class":"hint",hidden:CFG.mode==="student",text:"0.0 s"}),mk("div",{id:"r-adult","class":"row"},[mk("button",{id:"b-quick",type:"button","class":"primary",text:"Quick (< 2.5 s) [1]"}),mk("button",{id:"b-slow",type:"button",text:"Slow (2.5+ s) [2]"}),mk("button",{id:"b-miss",type:"button",text:"Missed [3]"})]),mk("div",{"class":"row"},[mk("button",{id:"b-speak",type:"button",text:CFG.mode==="student"?"Hear it again (R)":"Read prompt aloud (R)"}),mk("button",{id:"b-slow-audio",type:"button","aria-pressed":CFG.slowAudio?"true":"false",title:"Toggle 0.75\\u00d7 slower audio (L)",text:"0.75\\u00d7 Slower"}),mk("button",{id:"b-autoplay",type:"button","aria-pressed":CFG.autoPlayVoice!==false?"true":"false",hidden:CFG.mode==="student",text:CFG.autoPlayVoice!==false?"Auto-play voice: On":"Auto-play voice: Off"}),mk("button",{id:"b-timer-toggle",type:"button","aria-pressed":"false",hidden:CFG.mode==="student",text:"Start timer (T)"}),mk("button",{id:"b-timer-reset",type:"button",hidden:CFG.mode==="student",text:"Restart timer"})])]),mk("div",{id:"r-choices","class":"choices",role:"group","aria-label":"Answer choices",hidden:true}),mk("div",{"class":"row"},[mk("button",{id:"b-undo",type:"button",text:"Undo last item (Z)",hidden:true}),mk("button",{id:"b-stop",type:"button",text:"Stop check now"})])]);',
      'var qrFallback=mk("details",{id:"d-qr-fallback","class":"qr-fallback"},[mk("summary",{text:"If the scan does not work"}),mk("p",{"class":"hint",text:"Press Copy sealed code and paste it on Collect by sealed QR, or save your results file."}),mk("div",{"class":"qr-row"},[mk("button",{id:"b-qr-copy",type:"button",text:"Copy sealed code"})]),mk("pre",{id:"d-qr-code","class":"qr-code",tabindex:"0"}),mk("p",{id:"d-qr-copy-status","class":"hint",role:"status"})]);',
      'var qrWrap=mk("div",{id:"d-qr-wrap","class":"qr-box",hidden:true},[mk("p",{id:"d-qr-head","class":"hint",text:"Show this QR code to your teacher"}),mk("div",{id:"d-qr-img"}),mk("p",{id:"d-qr-note","class":"hint"}),qrFallback]);',
      'var stDoneFold=mk("details",{id:"d-station-fold","class":"qr-fallback",hidden:true},[mk("summary",{id:"d-station-sum",text:"Teacher: Review station QR deck (0)"}),mk("div",{id:"d-station-body"})]);',
      'var tDetails=mk("details",CFG.mode==="student"?{id:"d-teacher-wrap",hidden:true}:{id:"d-teacher-wrap",open:"open"},[mk("summary",{text:"Teacher summary"}),mk("p",{id:"d-lead"}),mk("div",{id:"d-levels"}),mk("p",{id:"d-next"})]);',
      'var sDone=mk("section",{id:"s-done","class":"card",hidden:true},[mk("h2",{id:"d-title",tabindex:"-1",text:CFG.mode==="student"?"All done!":"Check summary"}),dBi,mk("p",{id:"d-student-msg","class":"hint",hidden:CFG.mode!=="student",text:hasQr?"Great work! Show your teacher the QR code below. Press Save my results if it does not scan.":"Great work! Press Save my results."}),qrWrap,mk("div",{"class":"row"},[mk("button",{id:"b-json",type:"button","class":hasQr?"":"primary",text:"Save my results"}),mk("button",{id:"b-csv",type:"button",text:"Save as spreadsheet (CSV)"}),mk("button",{id:"b-print",type:"button",text:"Print summary"}),mk("button",{id:"b-again",type:"button","class":(CFG.stationMode&&hasQr)?"primary":"",text:(CFG.stationMode&&hasQr)?"Next student":"Check another student"})]),stDoneFold,tDetails,mk("p",{id:"d-said","class":"hint",role:"status"})]);',
      'app.appendChild(sSetup);app.appendChild(sRun);app.appendChild(sDone);',
      'var ltTools=null;',
      toolsSrc ? ('try{ltTools=(' + toolsSrc + ')({doc:document,win:win,L:labels,el:mk,page:pageEl,app:app,prefs:savedStore.tools||null,speed:false,choices:false,directions:false,sounds:false,onSrQuiet:function(q){if(q){quiet();try{if(win.speechSynthesis)win.speechSynthesis.cancel();}catch(_){}spOn=false;drawT();}},store:function(){if(!ltTools)return;var fn=typeof ltTools.prefs==="function"?ltTools.prefs:(typeof ltTools.save==="function"?ltTools.save:null);if(!fn)return;savedStore.tools=fn.call(ltTools);writeStore(savedStore);}});}catch(_){}') : '',
      'function isSrQuiet(){try{if(ltTools&&typeof ltTools.srQuiet==="function"&&ltTools.srQuiet())return true;var de=document.documentElement;if(de&&(de.getAttribute("data-sr-quiet")==="1"||de.getAttribute("data-udl-sr-quiet")==="1"))return true;}catch(_){}return false;}',
      'function saveRun(){if(!state||$("s-run").hidden)return;var s=state.sum();var who=CFG.studentCode||[cAdj.value,cAni.value].filter(Boolean).join(" ")||"";savedStore.run={who:who,startedAt:startedAt,replays:replays,audioFailures:audioFailures,vFall:vFall,chL:chL,sSlowUsed:sSlowUsed,history:s.history.map(function(h){return{correct:h.correct,automatic:h.automatic,response:h.response,ms:h.ms,choicePositions:h.choicePositions,correctSlot:h.correctSlot,replays:h.replays,msAfterAudio:h.msAfterAudio,shownAt:h.shownAt,choiceListens:h.choiceListens,slowAudio:!!h.slowAudio};})};writeStore(savedStore);}',
      'function clearRun(){if(savedStore&&savedStore.run){delete savedStore.run;if(savedStore.tools)writeStore(savedStore);else clearStore();}}',
      'function syncResume(){var r=savedStore&&savedStore.run;var has=!!(r&&Array.isArray(r.history)&&r.history.length&&(!CFG.studentCode||!r.who||r.who===CFG.studentCode));resumeBox.hidden=!has;if(has)$("s-resume-msg").textContent="Saved progress for "+(r.who||"Student")+" ("+r.history.length+" answers).";}',
      'function maskLbl(name,n){var parts=String(name||"").trim().split(/\\s+/).filter(Boolean).slice(0,2);return parts.length?parts.map(function(w){return w.length<=1?w+"*":w.charAt(0)+"***";}).join(" "):("Student "+n);}',
      'function copyQrText(code,statusEl){if(!code)return;var ok=function(){if(statusEl)statusEl.textContent="Copied sealed code.";};var fb=function(){try{var ta=document.createElement("textarea");ta.value=String(code);ta.setAttribute("readonly","");ta.style.cssText="position:fixed;top:0;inset-inline-start:0;width:1px;height:1px;opacity:0;clip-path:inset(50%)";document.body.appendChild(ta);ta.focus();ta.select();var c=document.execCommand&&document.execCommand("copy");document.body.removeChild(ta);if(c){ok();return;}}catch(_){}if(statusEl)statusEl.textContent="Select and copy the code above.";};try{var p=win.navigator.clipboard.writeText(code);if(p&&p.then)p.then(ok,fb);else fb();}catch(_){fb();}}',
      'function drawStationDeck(focusRole){var showIt=!!(CFG.stationMode&&hasQr&&stationDeck.length);stSetupFold.hidden=!showIt;stDoneFold.hidden=!showIt;if(!showIt){if(focusRole==="clear"){var fb=!$("s-done").hidden?$("b-again"):$("b-start");fNoScroll(fb);}return;}if(stationIdx>=stationDeck.length)stationIdx=stationDeck.length-1;if(stationIdx<0)stationIdx=0;var cur=stationDeck[stationIdx];var txt="Teacher: Review station QR deck ("+stationDeck.length+")";$("s-station-sum").textContent=txt;$("d-station-sum").textContent=txt;var activeHost=!$("s-done").hidden?$("d-station-body"):$("s-station-body");var toFocus=null;[$("s-station-body"),$("d-station-body")].forEach(function(host){host.textContent="";var stStatus=mk("p",{"class":"hint",role:"status"});var imgBox=mk("div",{"class":"qr-box"});if(qrLib&&cur.code)imgBox.appendChild(qrLib.qrImgEl(document,cur.code,"Station QR code "+(stationIdx+1)));var prevB=mk("button",{type:"button",text:"Previous",on:{click:function(){stationIdx=(stationIdx-1+stationDeck.length)%stationDeck.length;drawStationDeck("prev");}}});var nextB=mk("button",{type:"button",text:"Next",on:{click:function(){stationIdx=(stationIdx+1)%stationDeck.length;drawStationDeck("next");}}});var cpB=mk("button",{type:"button",text:"Copy code",on:{click:function(){copyQrText(cur.code,stStatus);}}});var clrB=mk("button",{type:"button",text:"Clear deck",on:{click:function(){stationDeck=[];stationIdx=0;drawStationDeck("clear");}}});host.appendChild(mk("p",{"class":"hint",text:"Student "+(stationIdx+1)+" of "+stationDeck.length+": "+cur.label+" ("+cur.time+")"}));host.appendChild(imgBox);host.appendChild(mk("div",{"class":"row"},[prevB,nextB,cpB,clrB]));host.appendChild(stStatus);if(host===activeHost){if(focusRole==="prev")toFocus=prevB;else if(focusRole==="next")toFocus=nextB;}});if(toFocus)fNoScroll(toFocus);}',
      'function syncBi(){if(!CFG.bi)return;if(syncLabels)syncLabels(biOn);if(sBi)sBi.hidden=!biOn;if(rBi)rBi.hidden=!biOn;if(dBi)dBi.hidden=!biOn;var bt=$("b-bi");if(bt){bt.setAttribute("aria-pressed",biOn?"true":"false");bt.setAttribute("lang",CFG.bi.code);bt.setAttribute("dir",CFG.bi.dir);bt.textContent="";bt.appendChild(mk("bdi",{lang:CFG.bi.code,dir:CFG.bi.dir,text:CFG.bi.nativeName}));if(biOn){bt.appendChild(document.createTextNode(" ("));bt.appendChild(mk("bdi",{lang:CFG.bi.code,dir:CFG.bi.dir,text:CFG.bi.engOnly}));bt.appendChild(document.createTextNode(")"));}}}',
      'if($("b-bi"))$("b-bi").onclick=function(){biOn=!biOn;if(biOn)biEverOn=true;syncBi();sayLive(biOn?(CFG.bi.nativeName+" directions on"):"English directions only");};',
      'function lvlInfo(n){for(var i=0;i<CFG.levels.length;i++)if(CFG.levels[i].level===Number(n))return CFG.levels[i];return CFG.levels[0];}',
      'function fill(sel,arr,ph){sel.textContent="";var o0=document.createElement("option");o0.value="";o0.textContent=ph;sel.appendChild(o0);arr.forEach(function(w){var o=document.createElement("option");o.value=w;o.textContent=w;sel.appendChild(o);});}',
      'fill(cAdj,ADJ,"Pick first word");fill(cAni,ANI,"Pick second word");',
      'var state=null,timerId=0,startedAt=0,itemAt=0,lastFiles=null,replays=0,audioFailures=0,spk=0,heardT=0,itRep=0,shownAt=0,firstEnd=0,spOn=false,vFall=0,chL=0,itChL=0,autoPlay=CFG.autoPlayVoice!==false,sSlow=CFG.slowAudio===true,sSlowUsed=false,itSlow=false,tRun=false,tAcc=0,tFrom=0,tUsed=false;',
      'var LISTEN=labels.sc_listen||' + JSON.stringify(LISTEN_LINE) + ';',
      'function showWords(){var c=state&&state.cur();if(c)$("r-prompt").textContent=prPrompt(c.item.prompt);}',
      'function cannot(why){spOn=false;audioFailures++;$("r-note").hidden=false;$("r-note").textContent=why+" An adult reads the prompt aloud.";showWords();drawT();}',
      'function itLog(e){e.replays=itRep;e.choiceListens=itChL;e.slowAudio=itSlow;e.msAfterAudio=firstEnd?Math.max(0,Date.now()-firstEnd):(spOn?0:null);e.shownAt=shownAt;return e;}',
      'function quiet(){spk++;if(heardT){clearTimeout(heardT);heardT=0;}player.stop();}',
      'function shuf(a){var r=a.slice();for(var i=r.length-1;i>0;i--){var x;try{var u=new Uint32Array(1);win.crypto.getRandomValues(u);x=u[0]/4294967296;}catch(_){x=Math.random();}var j=Math.floor(x*(i+1)),t=r[i];r[i]=r[j];r[j]=t;}return r;}',
      'function spkPrompt(p){return String(p||"").replace(/\\/([^\\/]+)\\/\\s*-\\s*\\/([^\\/]+)\\/\\s*-\\s*\\/([^\\/]+)\\//g,"$1, $2, $3").replace(/\\/([^\\/]+)\\//g,"the sound $1");}',
      'function fmtChoice(c){var s=String(c==null?"":c);return CFG.mode==="student"&&/^\\/[^\\/]+\\/$/.test(s)?s.slice(1,-1):s;}',
      'function prPrompt(p){var s=String(p==null?"":p);if(CFG.mode!=="student")return s;return s.replace(/\\/[^\\/\\s]+\\/(?:\\s*-\\s*\\/[^\\/\\s]+\\/)+/g,function(run){return run.match(/\\/[^\\/\\s]+\\//g).map(function(one){return one.slice(1,-1);}).join(" \\u00b7 ");}).replace(/\\/([^\\/\\s]+)\\//g,"the sound \\"$1\\"");}',
      'function curMs(){return tRun?(tAcc+Math.max(0,Date.now()-tFrom)):tAcc;}function recMs(){return tUsed?curMs():Math.max(0,Date.now()-itemAt);}',
      'function drawT(){var isA=CFG.mode==="adult";$("r-timer").hidden=!isA;$("b-timer-toggle").hidden=!isA;$("b-timer-reset").hidden=!isA;$("b-autoplay").hidden=!isA;if(!isA)return;var s=curMs()/1000,st=tRun?(s>=2.5?"slow":"running"):(spOn?"listening":(tAcc>0?(s>=2.5?"slow":"paused"):"ready"));$("r-timer").setAttribute("data-timer-state",st);$("r-timer").textContent=tRun?(s.toFixed(1)+" s"+(s>=2.5?" (2.5+ s)":"")):(spOn?"0.0 s \\u00b7 Listening\\u2026":(tAcc>0?(s.toFixed(1)+" s"+(s>=2.5?" (2.5+ s)":"")+" \\u00b7 Paused"):"0.0 s \\u00b7 Ready"));$("b-timer-toggle").setAttribute("aria-pressed",tRun?"true":"false");$("b-timer-toggle").textContent=tRun?"Stop timer (T)":(tAcc>0?"Resume timer (T)":"Start timer (T)");$("b-autoplay").setAttribute("aria-pressed",autoPlay?"true":"false");$("b-autoplay").textContent=autoPlay?"Auto-play voice: On":"Auto-play voice: Off";}',
      'function stopT(){if(timerId){clearInterval(timerId);timerId=0;}if(tRun){tAcc+=Math.max(0,Date.now()-tFrom);tRun=false;tFrom=0;}drawT();}',
      'function beginT(rst){if(CFG.mode!=="adult")return;if(timerId){clearInterval(timerId);timerId=0;}if(rst)tAcc=0;tFrom=Date.now();tRun=true;tUsed=true;if(rst||!itemAt)itemAt=tFrom;drawT();timerId=setInterval(drawT,100);}',
      'function startT(){if(timerId){clearInterval(timerId);timerId=0;}tRun=false;tAcc=0;tFrom=0;tUsed=false;itemAt=Date.now();shownAt=itemAt;firstEnd=0;itRep=0;itChL=0;itSlow=sSlow;spOn=false;drawT();}',
      'function speakText(txt){quiet();var my=spk,stu=CFG.mode==="student";if(!stu){if(timerId){clearInterval(timerId);timerId=0;}tRun=false;tAcc=0;tFrom=0;tUsed=false;}try{if(!win.speechSynthesis||typeof SpeechSynthesisUtterance!=="function"){cannot("This browser has no device voice.");return;}var vs=win.speechSynthesis.getVoices?win.speechSynthesis.getVoices():[];var en=vs.filter(function(v){return v&&/^en/i.test(v.lang||"");});var loc=en.filter(function(v){return v.localService===true;});var pick=loc[0]||null;if(!pick){cannot("This device has no built-in voice that works offline.");return;}win.speechSynthesis.cancel();var spoken=spkPrompt(txt);var u=new SpeechSynthesisUtterance(spoken);u.voice=pick;u.lang=pick.lang||"en-US";u.rate=sSlow?0.72:0.9;if(sSlow){itSlow=true;sSlowUsed=true;}var finishSp=function(){if(my!==spk)return;if(heardT){clearTimeout(heardT);heardT=0;}spOn=false;if(!firstEnd){firstEnd=Date.now();itemAt=firstEnd;}if(!stu)beginT(true);};u.onstart=function(){if(my!==spk)return;if(heardT){clearTimeout(heardT);heardT=0;}var lim=Math.max(5000,Math.min(25000,Math.ceil((spoken.length*95)/Math.max(0.5,u.rate))+3000));heardT=setTimeout(function(){heardT=0;if(my!==spk)return;try{if(win.speechSynthesis)win.speechSynthesis.cancel();}catch(_){}finishSp();},lim);};u.onend=finishSp;u.onerror=function(ev){if(my!==spk||(ev&&/^(interrupted|canceled)$/.test(String(ev.error||""))))return;if(heardT){clearTimeout(heardT);heardT=0;}cannot("The device voice could not say the prompt.");};heardT=setTimeout(function(){heardT=0;if(my===spk)cannot("The device voice did not start.");},4000);spOn=true;drawT();win.speechSynthesis.speak(u);}catch(_){cannot("The device voice could not say the prompt.");}}',
      'function sayIt(c){var st=AUD&&AUD.prompts[c.item.id];if(!st){speakText(c.item.prompt);return;}quiet();try{if(win.speechSynthesis)win.speechSynthesis.cancel();}catch(_){}var my=spk,stu=CFG.mode==="student";if(!stu){if(timerId){clearInterval(timerId);timerId=0;}tRun=false;tAcc=0;tFrom=0;tUsed=false;}if(sSlow){itSlow=true;sSlowUsed=true;}spOn=true;drawT();player.play(st.map(function(x){return{uri:AUD.clips[x[0]],gap:x[1],ms:AUD.ms[x[0]]};}),{rate:sSlow?0.75:1,end:function(){if(my!==spk)return;spOn=false;if(!firstEnd){firstEnd=Date.now();itemAt=firstEnd;}if(!stu)beginT(true);},fail:function(){if(my!==spk)return;spOn=false;vFall++;speakText(c.item.prompt);}});}',
      'function clipOf(c,opt){var m=AUD&&AUD.choices[c.item.id];var ix=m&&Object.prototype.hasOwnProperty.call(m,opt)?m[opt]:-1;return typeof ix==="number"&&ix>=0&&AUD.clips[ix]?ix:-1;}',
      'function hearIt(c,opt){var ix=clipOf(c,opt);if(ix<0)return;if(spOn&&!firstEnd&&CFG.mode==="student"){firstEnd=Date.now();itemAt=firstEnd;}quiet();try{if(win.speechSynthesis)win.speechSynthesis.cancel();}catch(_){}spOn=false;chL++;itChL++;if(sSlow){itSlow=true;sSlowUsed=true;}player.play([{uri:AUD.clips[ix],gap:0,ms:AUD.ms[ix]}],{rate:sSlow?0.75:1});}',
      'function show(id){["s-setup","s-run","s-done"].forEach(function(k){$(k).hidden=k!==id;});}',
      'function mkEngine(){var curLevel=CFG.startLevel,curIdx=0,visited={},history=[],done=false,stopReason="",low=0;',
      'function buck(l){if(!visited[l])visited[l]={level:l,items:[],right:0,automatic:0,slow:0,missed:0,status:"in_progress"};return visited[l];}',
      'function cur(){if(done)return null;var arr=CFG.itemsByLevel[curLevel]||[];if(curIdx>=arr.length)return null;return{level:curLevel,levelInfo:lvlInfo(curLevel),indexInLevel:curIdx,ofInLevel:arr.length,item:arr[curIdx],itemNumber:history.length+1};}',
      'function below(l){for(var x=l-1;x>=1;x--)if(!visited[x])return x;return 0;}',
      'function above(l){for(var x=l+1;x<=7;x++)if(!visited[x])return x;return 0;}',
      'function hasFloor(){return Object.keys(visited).some(function(k){return visited[k].status==="solid"||visited[k].status==="accurate_slow";});}',
      'function sum(){var lvls=Object.keys(visited).map(Number).sort(function(a,b){return a-b;}).map(function(l){var b=visited[l];return{level:l,info:lvlInfo(l),right:b.right,automatic:b.automatic,slow:b.slow,missed:b.missed,given:b.items.length,status:b.status};});',
      'var teach=lvls.filter(function(x){return x.status==="teach_next";});var slowL=lvls.filter(function(x){return x.status==="accurate_slow";});',
      'return{form:CFG.form,mode:CFG.mode,done:done,stopReason:stopReason,itemsGiven:history.length,totalRight:history.filter(function(h){return h.correct;}).length,totalAutomatic:history.filter(function(h){return h.automatic;}).length,levelsChecked:lvls,teachNext:teach[0]||slowL[0]||null,history:history.slice()};}',
      'function rec(e){if(done)return sum();var c=cur();if(!c){done=true;return sum();}var b=buck(curLevel);var ok=!!e.correct;var ms=Math.max(0,Number(e.ms)||0);var ma=(e.msAfterAudio==null||!isFinite(Number(e.msAfterAudio)))?null:Math.max(0,Math.round(Number(e.msAfterAudio)));var auto=ok&&(e.automatic!==undefined?!!e.automatic:(ma!=null?ma<=CFG.autoMs:ms<=CFG.noAudioMs));var sl=ok&&!auto;',
      'var r={n:history.length+1,level:curLevel,itemId:c.item.id,word:c.item.word,target:c.item.answer,response:String(e.response!=null?e.response:(ok?c.item.answer:"missed")),correct:ok,automatic:auto,slow:sl,ms:ms,choicePositions:Array.isArray(e.choicePositions)?e.choicePositions.slice():null,correctSlot:Number(e.correctSlot)||0,replays:Math.max(0,Math.round(Number(e.replays)||0)),msAfterAudio:ma,shownAt:Number(e.shownAt)>0?Number(e.shownAt):null,choiceListens:Math.max(0,Math.round(Number(e.choiceListens)||0)),slowAudio:!!e.slowAudio};',
      'b.items.push(r);history.push(r);if(ok){b.right++;if(auto)b.automatic++;else b.slow++;}else b.missed++;curIdx++;var tot=(CFG.itemsByLevel[curLevel]||[]).length;',
      'if(curIdx===3&&b.right<2&&!hasFloor()&&below(curLevel)){b.status="teach_next";low++;curLevel=below(curLevel);curIdx=0;return sum();}',
      'if(curIdx>=tot){if(b.right>=3){b.status=b.automatic>=3?"solid":"accurate_slow";low=0;var up=above(curLevel);var hf=Object.keys(visited).some(function(k){return Number(k)>curLevel&&visited[k].status==="teach_next";});if(up&&!hf){curLevel=up;curIdx=0;}else{done=true;stopReason=hf?"floor_and_target_found":"top_level_complete";}}else{b.status="teach_next";low=b.right<=1?low+1:0;if(!hasFloor()&&below(curLevel)){curLevel=below(curLevel);curIdx=0;}else if(hasFloor()&&low>=2){done=true;stopReason="two_low_levels";}else{done=true;stopReason=hasFloor()?"target_found":"level_1_target";}}}return sum();}',
      'function undo(){if(!history.length)return sum();var kp=history.slice(0,-1).map(function(h){return{correct:h.correct,automatic:h.automatic,response:h.response,ms:h.ms,choicePositions:h.choicePositions,correctSlot:h.correctSlot,replays:h.replays,msAfterAudio:h.msAfterAudio,shownAt:h.shownAt,choiceListens:h.choiceListens,slowAudio:!!h.slowAudio};});curLevel=CFG.startLevel;curIdx=0;visited={};history=[];done=false;stopReason="";low=0;kp.forEach(function(e){rec(e);});return sum();}',
      'return{cur:cur,rec:rec,undo:undo,sum:sum,stop:function(){done=true;stopReason="stopped_early";return sum();}};}',
      'function fnvHex(src){var h=2166136261>>>0;for(var i=0;i<src.length;i++){h^=src.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}return("0000000"+h.toString(16)).slice(-8);}',
      'function wCell(v){var s=v==null?"":String(v);if(typeof v==="string"&&/^(?:[\\t\\r\\n\\v\\f\\u00A0\\uFEFF ]*[=+\\-@|]|[\\t\\r\\n])/.test(s))s="\'"+s;return \'"\'+s.replace(/"/g,\'""\')+\'"\';}',
      'function cell(v){var s=String(v==null?"":v);if(/^(?:[\\t\\r\\n\\v\\f\\u00A0\\uFEFF ]*[=+\\-@|]|[\\t\\r\\n])/.test(s))s="\'"+s;return \'"\'+s.replace(/"/g,\'""\')+\'"\';}',
      'function buildFiles(s,who){var now=new Date(),st=new Date(Math.min(startedAt||now.getTime(),now.getTime())),dur=Math.max(1,Math.round((now.getTime()-st.getTime())/1000)),iso=now.toISOString(),isoS=st.toISOString(),loc=locIso(now),locS=locIso(st),sid="sc-"+Math.abs(now.getTime()).toString(36),pid="sound-skills-check-"+CFG.form.toLowerCase(),ttl=CFG.title||("Sound Skills Check (Form "+CFG.form+")");',
      'var items=s.history.map(function(h,i){return{n:i+1,itemId:h.itemId,activity:"sound_check",activityTitle:"Sound Skills Check (L"+h.level+" "+lvlInfo(h.level).shortName+")",word:h.word,target:h.target,responses:[h.response],attempts:1,firstTry:!!h.correct,correct:!!h.correct,done:true,ms:h.ms||0,supports:{level:h.level,automatic:h.automatic?1:0,slow:h.slow?1:0,correctSlot:h.correctSlot||0,replays:h.replays||0},choicePositions:h.choicePositions||null,replays:h.replays||0,msAfterAudio:h.msAfterAudio==null?null:h.msAfterAudio,shownAt:h.shownAt?new Date(h.shownAt).toISOString():null,choiceListens:h.choiceListens||0,slowAudio:!!h.slowAudio,practice:null,flag:h.slow?"slow":""};});',
      'var pfx=[pid,"v1",CFG.form,sid].join("|").slice(0,600);',
      'var jLines=items.map(function(it,idx){var supS=Object.keys(it.supports).map(function(k){return k+":"+String(it.supports[k]);}).join(";");return["alloflow-packet-result/1",sid,pid,"v1",CFG.form,"check",who,locS,loc,dur,Number(it.n)||idx+1,String(it.itemId||""),"sound_check","Sound Skills Check",1,String(it.word||""),String(it.target||""),it.responses.join(" | "),it.correct?1:0,it.firstTry?1:0,1,Math.max(0,Math.round(Number(it.ms)||0)),supS,String(it.flag||""),"",""].map(wCell).join(",");});',
      'var j={kind:"alloflow-take-home-result",schemaVersion:3,player:CFG.version,engineVersion:CFG.engineVersion,sessionId:sid,packet:{id:pid,version:"v1",engine:"alloflow-packet/1",form:CFG.form,mode:"check"},lessonId:pid,revision:"v1",lessonTitle:ttl,activityTitles:{sound_check:"Sound Skills Check"},learner:who,learnerName:who,startedAt:isoS,finishedAt:iso,startedLocal:locS,finishedLocal:loc,durationMs:dur*1000,timesAreFromTheLearnerDevice:true,score:{measure:CFG.measure,score:s.totalRight,scoreUnit:CFG.scoreUnit,unit:CFG.scoreUnit,value:s.totalRight,itemsCorrect:s.totalRight,itemsAttempted:s.itemsGiven,correct:s.totalRight,attempted:s.itemsGiven,automatic:s.totalAutomatic,elapsedS:dur,completion:s.stopReason==="stopped_early"?"ended_early":"complete",teachNextLevel:s.teachNext?s.teachNext.level:null,deliveryMode:CFG.mode,startLevel:CFG.startLevel,appVersion:CFG.version,engineVersion:CFG.engineVersion,replays:replays,audioFailures:audioFailures,voiceFallbacks:vFall,choiceListens:chL,slowAudioUsed:!!sSlowUsed,homeLanguageOn:!!(CFG.bi&&(biOn||biEverOn))},items:items,integrity:{method:"fnv1a",value:fnvHex(pfx+"\\n"+jLines.join("\\n")),note:"detects accidental edits, not deliberate ones"}};',
      'var hdr=["format","session_id","packet_id","packet_version","form","mode","learner","started_local","finished_local","duration_s","item_n","item_id","activity","activity_title","scored","word","target","responses","correct","first_try","tries","time_ms","supports","flag","digits_correct","digits_possible"];',
      'var rows=[hdr.map(cell).join(",")],dRows=[];items.forEach(function(it){var sup="level="+it.supports.level+(it.supports.automatic?";automatic=1":(it.supports.slow?";slow=1":""))+(it.supports.correctSlot?";slot="+it.supports.correctSlot:"")+(it.replays?";replays="+it.replays:"")+(it.msAfterAudio!=null?";ms_after_audio="+it.msAfterAudio:"")+(it.choiceListens?";choice_listens="+it.choiceListens:"")+(it.slowAudio?";slow_audio=1":"");var ln=["alloflow-packet-result/1",sid,pid,"v1",CFG.form,"check",who,locS,loc,dur,it.n,it.itemId,"sound_check",it.activityTitle,"1",it.word,it.target,it.responses.join(" | "),it.correct?"1":"0",it.firstTry?"1":"0","1",it.ms,sup,it.flag,"",""].map(cell).join(",");rows.push(ln);dRows.push(ln);});',
      'var kvS=function(k,v){return k+"="+(v==null?"":v);},scS=j.score;rows.push(["#summary",sid,kvS("title",ttl)].map(cell).join(","));rows.push(["#score",sid,kvS("measure",scS.measure),kvS("score",scS.score),kvS("score_unit",scS.scoreUnit),kvS("items_correct",scS.itemsCorrect),kvS("items_attempted",scS.itemsAttempted),kvS("elapsed_s",scS.elapsedS),kvS("completion",scS.completion),kvS("teach_next_level",scS.teachNextLevel),kvS("automatic",scS.automatic),kvS("delivery_mode",scS.deliveryMode),kvS("start_level",scS.startLevel),kvS("replays",scS.replays),kvS("audio_failures",scS.audioFailures),kvS("voice_fallbacks",scS.voiceFallbacks),kvS("choice_listens",scS.choiceListens),kvS("slow_audio_used",scS.slowAudioUsed?1:0),kvS("home_language_on",scS.homeLanguageOn?1:0),kvS("engine_version",scS.engineVersion)].map(cell).join(","));rows.push(["#integrity","fnv1a",fnvHex(pfx+"\\n"+dRows.join("\\n"))].map(cell).join(","));',
      'var slug=(function(v){var s=String(v||"").trim();if(!s)return"student";var o="";try{o=s.normalize("NFKC").replace(/[^\\p{L}\\p{M}\\p{N}_-]+/gu,"-").replace(/^-+|-+$/g,"").slice(0,48);}catch(_){o=s.replace(/[^a-z0-9]+/gi,"-").replace(/^-+|-+$/g,"").slice(0,48);}if(o)return o;var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=((h*16777619)>>>0);}return"student-"+h.toString(36);})(who),d=loc.slice(0,10);',
      'return{csvName:"Sound-Skills-Check-"+CFG.form+"__"+slug+"__"+d+".csv",csvText:"\\uFEFF"+rows.join("\\r\\n")+"\\r\\n",jsonName:"Sound-Skills-Check-"+CFG.form+"__"+slug+"__"+d+".json",jsonText:JSON.stringify(j,null,2),jsonObj:j};}',
      "function dl(name,txt,type){if(document.getElementById('packet-store-snapshot')&&sendParent({kind:'alloflow-packet-save',name:name,text:txt,type:type}))return;var b=new Blob([txt],{type:type}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){try{URL.revokeObjectURL(u);}catch(_){}},5000);}",
      'function noQrMsg(){var m=$("d-student-msg");if(m)m.textContent="Great work! Press Save my results.";}function renderQr(){if(!CFG.qrPublicKey)return;if(!qrLib||!lastFiles||!lastFiles.jsonObj){noQrMsg();return;}try{var sealed=qrLib.sealResult(lastFiles.jsonObj,CFG.qrPublicKey);lastQrCode=sealed.code;var host=$("d-qr-img");host.textContent="";host.appendChild(qrLib.qrImgEl(document,sealed.code,"Sealed results QR code for teacher"));$("d-qr-code").textContent=sealed.code;$("d-qr-copy-status").textContent="";$("d-qr-note").textContent="Your results are locked inside this code. "+(String(CFG.qrPublicKey).indexOf("AFPK2.")===0?"Your teacher opens it with their QR password.":"Your teacher opens it with their teacher key.")+" Nothing is sent over the internet. (Key "+CFG.qrFp+")";qrWrap.hidden=false;if(CFG.stationMode&&lastFiles.jsonObj.sessionId!==lastDeckSid){if(stationDeck.length<15){lastDeckSid=lastFiles.jsonObj.sessionId;stationDeck.push({label:maskLbl(lastFiles.jsonObj.learner,stationDeck.length+1),time:String(lastFiles.jsonObj.finishedLocal||"").slice(11,16),code:sealed.code,fp:CFG.qrFp});stationIdx=stationDeck.length-1;addedToDeck=true;}else{addedToDeck=false;$("d-said").textContent="Station QR deck is full (15 students). Scan or save this student\u2019s results before moving on, or clear the deck after scanning.";}drawStationDeck();}}catch(_){lastQrCode="";addedToDeck=false;$("d-qr-note").textContent="Could not create a QR code on this browser — press Save my results instead.";qrWrap.hidden=false;noQrMsg();}}',
      'function render(){syncBi();disarmStop();quiet();try{if(win.speechSynthesis)win.speechSynthesis.cancel();}catch(_){}$("r-note").hidden=true;var c=state&&state.cur();if(!c){finish();return;}$("b-undo").hidden=!(CFG.mode==="adult"&&c.itemNumber>1);$("r-level").textContent="Level "+c.level+" — "+c.levelInfo.name;$("r-meta").textContent="Item "+(c.indexInLevel+1)+" of "+c.ofInLevel+" at this level · Question "+c.itemNumber+" overall";$("r-prompt").textContent=CFG.mode==="student"?LISTEN:prPrompt(c.item.prompt);sayLive("Level "+c.level+", question "+c.itemNumber);',
      'if(CFG.mode==="adult"){$("r-exp").hidden=false;$("r-exp").textContent="Expected answer: "+c.item.answer;$("r-adult").hidden=false;$("r-choices").hidden=true;}else{$("r-exp").hidden=true;$("r-adult").hidden=true;$("r-choices").hidden=false;$("r-choices").textContent="";var ch=shuf(c.item.choices);var cSlot=ch.indexOf(c.item.answer)+1;ch.forEach(function(opt,idx){var b=document.createElement("button");b.type="button";b.textContent=fmtChoice(opt);b.setAttribute("data-key",String(idx+1));b.onclick=function(){var ms=Date.now()-itemAt;state.rec(itLog({correct:opt===c.item.answer,response:opt,ms:ms,choicePositions:ch,correctSlot:cSlot}));saveRun();render();fNoScroll($("r-level"));};if(clipOf(c,opt)<0){$("r-choices").appendChild(b);return;}var h=document.createElement("button");h.type="button";h.className="hear";h.textContent=SPK;h.setAttribute("aria-label","Hear choice: "+fmtChoice(opt));h.title="Hear this choice";h.onclick=function(){hearIt(c,opt);};var w=document.createElement("div");w.className="ch";w.appendChild(h);w.appendChild(b);$("r-choices").appendChild(w);});}startT();if(!isSrQuiet()&&(CFG.mode==="student"||(CFG.mode==="adult"&&autoPlay)))sayIt(c);}',
      'var STOPNOTE="Ending early keeps only the answers so far. An adult presses Stop again to end.",stopArmed=false,noteBefore="",stopAt=0,stopTm=0,stopLabel="";',
      'function disarmStop(){stopArmed=false;if(stopTm){clearTimeout(stopTm);stopTm=0;}var b=$("b-stop");if(b&&stopLabel)b.textContent=stopLabel;var n=$("r-note");if(n&&n.textContent===STOPNOTE){if(noteBefore){n.hidden=false;n.textContent=noteBefore;}else{n.hidden=true;n.textContent="";}}noteBefore="";}',
      'function armStop(){stopArmed=true;stopAt=Date.now();$("b-stop").textContent="Adult: press again to end";var n=$("r-note");if(!n.hidden&&n.textContent&&n.textContent!==STOPNOTE)noteBefore=n.textContent;n.hidden=false;n.textContent=STOPNOTE;if(stopTm)clearTimeout(stopTm);stopTm=setTimeout(disarmStop,6000);}',
      'var saved=true,leaveArmed=false,againLabel="";',
      'function disarmLeave(){leaveArmed=false;var b=$("b-again");if(b&&againLabel)b.textContent=againLabel;}',
      'function markSaved(){saved=true;disarmLeave();}',
      'win.addEventListener("beforeunload",function(ev){if(!(CFG.stationMode&&stationDeck.length>0)&&(!state||(lastFiles&&saved)))return;ev.preventDefault();ev.returnValue="";return "";});',
      'win.addEventListener("pagehide",function(){stopT();quiet();try{if(win.speechSynthesis)win.speechSynthesis.cancel();}catch(_){}});',
      'function fNoScroll(n){if(!n||typeof n.focus!=="function")return;try{n.focus({preventScroll:true});}catch(_){try{n.focus();}catch(_){}}}',
      'function finish(){stopT();quiet();clearRun();try{if(win.speechSynthesis)win.speechSynthesis.cancel();}catch(_){}var s=state.sum(),who=CFG.studentCode||[cAdj.value,cAni.value].filter(Boolean).join(" ")||"Student";lastFiles=buildFiles(s,who);saved=false;addedToDeck=false;disarmLeave();qrWrap.hidden=true;show("s-done");syncBi();$("d-lead").textContent=who+" · Form "+s.form+" · "+s.totalRight+" of "+s.itemsGiven+" right ("+s.totalAutomatic+" quick).";var box=$("d-levels");box.textContent="";s.levelsChecked.forEach(function(r){var d=document.createElement("div");d.className="lvl";var st=r.status==="solid"?"Solid and quick":r.status==="accurate_slow"?"Accurate, building speed":"Teach next";var s1=document.createElement("strong");s1.textContent="Level "+r.level+": "+r.info.name;var s2=document.createElement("span");s2.className="badge";s2.textContent=st;var s3=document.createElement("span");s3.className="hint";s3.textContent=r.right+"/"+r.given+" right · "+r.automatic+" quick";d.append(s1,s2,s3);box.appendChild(d);});$("d-next").textContent=s.itemsGiven===0?"No items were completed.":(s.teachNext?("Suggested next step: Level "+s.teachNext.info.level+" — "+s.teachNext.info.name+". Recommended Word Sounds activities: "+s.teachNext.info.activityNames.join(", ")+"."):"All checked levels were solid and quick.");if(CFG.qrPublicKey)renderQr();fNoScroll($("d-title"));}',
      '$("b-start").onclick=function(){var who=CFG.studentCode||((cAdj.value&&cAni.value)?(cAdj.value+" "+cAni.value):"");if(!who){$("s-note").hidden=false;$("s-note").textContent="Pick both words of the student code name before starting.";fNoScroll(cAdj.value?cAni:cAdj);return;}$("s-note").hidden=true;clearRun();replays=0;audioFailures=0;vFall=0;chL=0;sSlowUsed=sSlow;biEverOn=biOn;state=mkEngine();startedAt=Date.now();show("s-run");render();fNoScroll($("r-level"));};',
      '$("b-resume").onclick=function(){var r=savedStore&&savedStore.run;if(!r||!Array.isArray(r.history)||!r.history.length)return;if(!CFG.studentCode&&r.who){var p=r.who.split(" ");if(p[0])cAdj.value=p[0];if(p[1])cAni.value=p[1];}replays=Number(r.replays)||0;audioFailures=Number(r.audioFailures)||0;vFall=Number(r.vFall)||0;chL=Number(r.chL)||0;sSlowUsed=!!(r.sSlowUsed||sSlow);startedAt=Number(r.startedAt)||Date.now();state=mkEngine();r.history.forEach(function(e){state.rec(e);});show("s-run");render();fNoScroll($("r-level"));};',
      '$("b-reset-run").onclick=function(){clearRun();syncResume();};',
      '$("b-quick").onclick=function(){state.rec(itLog({correct:true,automatic:true,ms:recMs()}));saveRun();render();};',
      '$("b-slow").onclick=function(){state.rec(itLog({correct:true,automatic:false,ms:recMs()}));saveRun();render();};',
      '$("b-miss").onclick=function(){state.rec(itLog({correct:false,automatic:false,ms:recMs()}));saveRun();render();};',
      '$("b-speak").onclick=function(){var c=state&&state.cur();if(c){replays++;itRep++;sayIt(c);}};',
      '$("b-slow-audio").onclick=function(){sSlow=!sSlow;$("b-slow-audio").setAttribute("aria-pressed",sSlow?"true":"false");if(sSlow&&state){itSlow=true;sSlowUsed=true;}};',
      '$("b-autoplay").onclick=function(){if(CFG.mode!=="adult")return;autoPlay=!autoPlay;if(!autoPlay&&spOn){quiet();try{if(win.speechSynthesis)win.speechSynthesis.cancel();}catch(_){}spOn=false;}else if(autoPlay&&state&&!tRun&&tAcc===0&&!spOn){var c=state.cur();if(c){sayIt(c);return;}}drawT();};',
      '$("b-timer-toggle").onclick=function(){if(!state||CFG.mode!=="adult")return;if(tRun){stopT();return;}if(spOn){quiet();try{if(win.speechSynthesis)win.speechSynthesis.cancel();}catch(_){}spOn=false;}beginT(false);};',
      '$("b-timer-reset").onclick=function(){if(!state||CFG.mode!=="adult")return;if(spOn){quiet();try{if(win.speechSynthesis)win.speechSynthesis.cancel();}catch(_){}spOn=false;}beginT(true);};',
      '$("b-undo").onclick=function(){if(!state||CFG.mode!=="adult")return;state.undo();saveRun();render();$("r-note").hidden=false;$("r-note").textContent="Undid last item — re-score this prompt.";};',
      'stopLabel=$("b-stop").textContent;',
      '$("b-stop").onclick=function(){if(CFG.mode==="student"){if(!stopArmed){armStop();return;}if(Date.now()-stopAt<700)return;}disarmStop();state.stop();finish();};',
      '$("b-qr-copy").onclick=function(){copyQrText(lastQrCode,$("d-qr-copy-status"));};',
      '$("b-csv").onclick=function(){if(!lastFiles)return;dl(lastFiles.csvName,lastFiles.csvText,"text/csv;charset=utf-8");markSaved();$("d-said").textContent="Saved "+lastFiles.csvName+".";};',
      '$("b-json").onclick=function(){if(!lastFiles)return;dl(lastFiles.jsonName,lastFiles.jsonText,"application/json");markSaved();$("d-said").textContent="Saved "+lastFiles.jsonName+".";};',
      '$("b-print").onclick=function(){if(typeof win.print==="function")win.print();};',
      'againLabel=$("b-again").textContent;',
      '$("b-again").onclick=function(){var inDeck=!!(CFG.stationMode&&hasQr&&lastQrCode&&addedToDeck);if(!inDeck&&lastFiles&&!saved&&!leaveArmed){leaveArmed=true;$("b-again").textContent="Next student anyway";var w=CFG.studentCode||[cAdj.value,cAni.value].filter(Boolean).join(" ")||"This student";$("d-said").textContent=w+"\u2019s results are not saved on this device yet. Save them first, or press Next student anyway if the QR code was already scanned.";return;}disarmLeave();saved=true;addedToDeck=false;stopT();quiet();try{if(win.speechSynthesis)win.speechSynthesis.cancel();}catch(_){}state=null;lastFiles=null;lastQrCode="";qrWrap.hidden=true;if(CFG.stationMode){savedStore={};clearStore();if(ltTools&&typeof ltTools.reset==="function"){try{ltTools.reset();}catch(_){}}biOn=!!CFG.bi;biEverOn=biOn;sSlow=CFG.slowAudio===true;sSlowUsed=false;if($("b-slow-audio"))$("b-slow-audio").setAttribute("aria-pressed",sSlow?"true":"false");}else{clearRun();}if(!CFG.studentCode){cAdj.value="";cAni.value="";}show("s-setup");syncResume();drawStationDeck();syncBi();fNoScroll(CFG.studentCode?$("b-start"):cAdj);};',
      'document.addEventListener("keydown",function(ev){if(!state||$("s-run").hidden||ev.repeat||ev.isComposing||ev.keyCode===229||ev.altKey||ev.ctrlKey||ev.metaKey)return;var ltp=$("lt-panel");if(ltp&&!ltp.hidden)return;if(ev.target&&ev.target.closest&&ev.target.closest("#lt-panel,[role=\\"dialog\\"]"))return;var tg=ev.target&&ev.target.tagName;if(tg==="INPUT"||tg==="TEXTAREA"||tg==="SELECT"||(ev.target&&ev.target.isContentEditable))return;if(ev.key==="r"||ev.key==="R"){ev.preventDefault();$("b-speak").click();return;}if(ev.key==="l"||ev.key==="L"){var sb=$("b-slow-audio");if(sb&&!sb.hidden&&!sb.disabled){ev.preventDefault();sb.click();return;}}if(CFG.mode==="adult"){var k=ev.key;if(k==="t"||k==="T"){ev.preventDefault();$("b-timer-toggle").click();return;}if(k==="1"||k==="q"||k==="Q"){ev.preventDefault();$("b-quick").click();return;}if(k==="2"||k==="s"||k==="S"){ev.preventDefault();$("b-slow").click();return;}if(k==="3"||k==="m"||k==="M"){ev.preventDefault();$("b-miss").click();return;}if((k==="z"||k==="Z"||k==="Backspace")&&!$("b-undo").hidden){ev.preventDefault();$("b-undo").click();return;}}if(CFG.mode==="student"&&/^[1-4]$/.test(ev.key)){var b=document.querySelector("#r-choices button[data-key=\'"+ev.key+"\']");if(b){ev.preventDefault();b.click();}}});',
      'try{if(win.speechSynthesis&&win.speechSynthesis.getVoices)win.speechSynthesis.getVoices();}catch(_){}',
      'syncResume();syncBi();',
      '})();',
    ].filter(Boolean).join('\n');
    if (/<\/script|<!--/i.test(scriptBody)) throw new Error('The check file script would end its own script element.');
    var hash = sha256OfText(scriptBody);
    var csp = "default-src 'none'; script-src 'sha256-" + hash.base64 + "'; style-src 'unsafe-inline'; img-src data:; media-src data: blob:; font-src data:; object-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'";
    var stem = 'Sound-Skills-Check-' + form;
    var manifestObj = {
      kind: 'alloflow-packet-manifest',
      version: 1,
      engine: 'alloflow-packet/1',
      generator: VERSION,
      title: title,
      packet: { id: packetId, version: 'v1', form: form, mode: 'check' },
      what: 'A short adaptive sound-skills check in one file. It runs in a browser with no internet connection.',
      stores: [{
        where: 'localStorage',
        key: 'alloflow-take-home:' + packetId + ':v1',
        holds: 'the student code name, the place reached, each answer, timing, and the reading tool settings',
        until: 'Check another student or clearing browser storage',
      }],
      saves: [
        { file: stem + '.csv', format: 'alloflow-packet-result/1' },
        { file: stem + '.json', format: 'alloflow-take-home-result schemaVersion 3' },
      ],
      network: 'none',
      never: ['internet connection', 'microphone', 'camera', 'cookies', 'AI'],
      integrity: 'This check saves standard alloflow-packet-result/1 CSV and schemaVersion 3 JSON files on this device.',
      csp: csp,
      scriptSha256: hash.hex,
      licence: 'AGPL-3.0',
      licenceUrl: 'gnu.org/licenses/agpl-3.0.html',
      source: 'github.com/Apomera/AlloFlow',
      attributions: [],
      speech: { engine: 'speechSynthesis', localOnly: true, scope: 'local-only', when: 'only when a recorded prompt clip is missing or cannot play' },
    };
    if (fontCredit) manifestObj.fonts = fontCredit;
    if (biPack) manifestObj.homeLanguages = [biPack.code];
    // 2026-11-30: the recordings it carries; the device voice above is used only when one cannot play.
    if (aud) manifestObj.recordings = { clips: aud.clips.length, prompts: Object.keys(aud.prompts).length, choices: Object.keys(aud.choices).length, words: String(audioBank.voice || 'a machine voice').slice(0, 160), sounds: String(audioBank.sounds || 'recorded speech-sound clips').slice(0, 160), humanReviewed: audioBank.humanReviewed === true };
    if (qrPubKey) manifestObj.qr = { keyFingerprint: qrFp, algorithm: 'X25519+HKDF-SHA256+ChaCha20-Poly1305', network: 'none' };
    if (stationOn) manifestObj.stationMode = true;
    if (studentCode) manifestObj.learner = studentCode;
    var includeAttribution = o.includeAttribution !== false;
    if (!includeAttribution) manifestObj.attributionHidden = true;
    var codeSlug = studentCode ? ('__' + (function(_v,_fb){var _s=String(_v||"").trim();if(!_s)return _fb;var _o="";try{_o=_s.normalize("NFKC").replace(/[^\p{L}\p{M}\p{N}_-]+/gu,"-").replace(/^-+|-+$/g,"").slice(0,48);}catch(_){_o=_s.replace(/[^a-zA-Z0-9_-]+/g,"-").replace(/^-+|-+$/g,"").slice(0,48);}if(_o&&!/^[_-]+$/.test(_o))return _o;var _h=2166136261;for(var _i=0;_i<_s.length;_i++){_h^=_s.charCodeAt(_i);_h=((_h*16777619)>>>0);}return (_fb||"id")+"-"+_h.toString(36);})(studentCode,'student')) : '';
    var filename = 'Sound-Skills-Check-Form-' + form + '-' + mode + codeSlug + '.html';
    var html = [
      '<!doctype html>',
      '<html lang="en">',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + csp + '">',
      '<meta name="referrer" content="no-referrer">',
      '<meta name="generator" content="' + escHtml(VERSION) + '">',
      '<title>' + escHtml(title) + ' — AlloFlow Packets</title>',
      '<style>',
      fontCss,
      ':root{color-scheme:light dark;--bg:#fafaf9;--card:#ffffff;--surface:var(--card);--ink:#1c1917;--muted:#57534e;--line:#d6d3d1;--accent:#0f766e;--accent-ink:#ffffff;--focus:#b54700;--soft:#f3f4f6;--hover:#00000012;--ok:#1d6b3a;--ok-bg:#e3f4e9;--warn:#8a4b00;--warn-bg:#fff1dc;--radius:10px;}',
      '@media(prefers-color-scheme:dark){:root{--bg:#0f172a;--card:#1e293b;--ink:#f8fafc;--muted:#cbd5e1;--line:#334155;--accent:#14b8a6;--accent-ink:#042f2e;--focus:#ffb070;--soft:#283449;--hover:#ffffff1c;}}',
      '*{box-sizing:border-box;}body{margin:0;font:16px/1.55 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:var(--bg);color:var(--ink);}',
      'main{max-width:44rem;margin:0 auto;padding:1.25rem;}h1{margin:0 0 0.35rem;font-size:1.6rem;}h2{margin:0 0 0.75rem;font-size:1.25rem;}',
      '.card{background:var(--card);border:1px solid var(--line);border-radius:var(--radius);padding:1.25rem;margin-top:1rem;}',
      '.hint,.muted{color:var(--muted);font-size:0.92rem;}.sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0;}',
      '.skip-btn{position:absolute;width:1px;height:1px;min-height:0;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0;}.skip-btn:focus,.skip-btn:focus-visible{position:static;display:inline-block;width:auto;height:auto;min-height:44px;margin:0.5rem 0 0 1.25rem;padding:0.5rem 0.9rem;overflow:visible;clip-path:none;white-space:normal;background:var(--accent);color:var(--accent-ink);border:2px solid var(--accent);}',
      '.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(13rem,1fr));gap:0.85rem;margin:0.85rem 0;}',
      'label{display:block;font-weight:700;margin-bottom:0.25rem;}select,button{font:inherit;min-height:44px;border-radius:8px;}',
      'select{width:100%;padding:0.5rem 0.65rem;border:1px solid var(--line);background:var(--card);color:var(--ink);}',
      'button{padding:0.65rem 1rem;border:1px solid var(--line);background:var(--card);color:var(--ink);font-weight:700;cursor:pointer;}',
      'button.primary,button[aria-pressed="true"]{background:var(--accent);border-color:var(--accent);color:var(--accent-ink);}',
      'button:focus-visible,select:focus-visible,input:focus-visible,summary:focus-visible,a:focus-visible,[tabindex]:focus-visible{outline:3px solid var(--focus,var(--accent));outline-offset:2px;}',
      '.scan-focus{outline:4px solid var(--focus,var(--accent))!important;outline-offset:3px!important;position:relative;z-index:2;}',
      '[data-lt-motion="1"] *{transition:none!important;animation:none!important;}',
      '@media(prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important;}}',
      '@media(forced-colors:active){button,select,input,.card,.prompt-box,.badge,.resume-box,.qr-box,.lvl,.qr-code{border:1px solid CanvasText;}button.primary,button[aria-pressed="true"]{background:Highlight;color:HighlightText;border-color:Highlight;forced-color-adjust:none;}button:focus-visible,select:focus-visible,input:focus-visible,summary:focus-visible,a:focus-visible,[tabindex]:focus-visible,.scan-focus{outline:3px solid Highlight!important;}}',
      '.bi-bar{display:flex;justify-content:flex-end;margin:0.5rem 0;}#b-bi{min-height:44px;max-width:100%;white-space:normal;overflow-wrap:anywhere;font-size:max(1rem,1em);line-height:1.5}.bi-note{margin:0 0 0.75rem;padding:0.65rem 0.85rem;border-inline-start:4px solid var(--accent);background:var(--bg);border-radius:8px;font-size:max(1.125rem,1em);line-height:1.6;overflow-wrap:anywhere;}.bi-note[dir="rtl"]{text-align:right;}',
      '.resume-box{margin:0 0 0.85rem;padding:0.85rem;border:1px solid var(--accent);border-radius:8px;background:var(--soft);}',
      '.qr-box{margin:1rem 0;padding:1rem;border:1px solid var(--line);border-radius:var(--radius);text-align:center;}.qr-box img{width:min(480px,86vw);max-width:100%;height:auto;background:#fff;padding:24px;border-radius:8px;image-rendering:pixelated;}#d-qr-head{font-size:1.15em;font-weight:700;}',
      '.qr-fallback{margin-top:0.85rem;text-align:start;}.qr-fallback summary{cursor:pointer;font-weight:700;padding:0.35rem 0;}.qr-code{margin:0.5rem 0;padding:0.6rem;border:1px solid var(--line);border-radius:8px;background:var(--bg);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:0.8rem;word-break:break-all;max-height:78px;overflow:auto;user-select:all;}',
      '@media print{:root,body{color-scheme:light;--bg:#ffffff;--card:#ffffff;--surface:#ffffff;--ink:#000000;--muted:#000000;--line:#000000;--accent:#000000;--accent-ink:#ffffff;--soft:#ffffff;background:#ffffff!important;color:#000000!important;}.skip-btn,.row,#d-said,.bi-bar,.lt-bar,.lt-panel,.lt-lens,.lt-ruler,.qr-fallback{display:none!important;}.card{border:0;padding:0;background:#ffffff!important;color:#000000!important;}}',
      '.prompt-box{padding:1.1rem;border:2px solid var(--line);border-radius:var(--radius);margin:0.85rem 0;}',
      '.prompt{font-size:1.3rem;font-weight:700;margin:0 0 0.4rem;}.expected{color:var(--ink);font-weight:600;margin:0.8rem 0;padding-block-start:0.65rem;border-block-start:2px dashed var(--line);}.role-note{padding:0.65rem 0.85rem;border-inline-start:4px solid var(--accent);font-weight:600;}.prompt-label{margin:0 0 0.35rem;font-size:0.95rem;color:var(--muted);font-weight:600;}.prompt,.expected,.role-note,.row button{overflow-wrap:anywhere;}.row button{white-space:normal;max-width:100%;}',
      '.row,.qr-row{display:flex;flex-wrap:wrap;gap:0.65rem;align-items:center;margin-top:0.85rem;}.row button,.qr-row button{flex:1 1 8.5rem;}',
      '#r-timer{display:inline-flex;align-items:center;padding:0.25rem 0.65rem;border-radius:999px;border:1px solid var(--line);background:var(--card);font-variant-numeric:tabular-nums;font-weight:700;}#r-timer[data-timer-state="listening"]{background:var(--soft);border-color:var(--accent);color:var(--ink);}#r-timer[data-timer-state="running"]{border-color:var(--accent);color:var(--ink);}#r-timer[data-timer-state="slow"]{background:var(--warn-bg);border-color:var(--warn);color:var(--warn);}',
      '.choices{display:grid;grid-template-columns:repeat(auto-fit,minmax(9rem,1fr));gap:0.65rem;margin-top:0.85rem;}',
      '.ch{display:flex;gap:0.4rem;align-items:stretch;}.ch>button:last-child{flex:1 1 auto;}.ch>button.hear{flex:0 0 auto;min-width:48px;min-height:48px;padding:0.4rem 0.55rem;font-size:1.3rem;line-height:1;}',
      '.lvl{display:flex;flex-wrap:wrap;justify-content:space-between;gap:0.4rem 0.85rem;padding:0.65rem 0.85rem;border:1px solid var(--line);border-radius:8px;margin-bottom:0.5rem;}',
      '.badge{padding:0.15rem 0.6rem;border-radius:999px;border:1px solid var(--line);font-size:0.85rem;font-weight:700;}',
      '.af-credit{max-width:44rem;margin:1rem auto 1.25rem;padding:0.75rem 1.25rem 0;border-top:1px solid var(--line);text-align:center;font-size:0.82rem;color:var(--muted);}',
      'main:has(#s-run:not([hidden]))>h1{font-size:1.1rem;}main:has(#s-run:not([hidden]))>h1+.hint{display:none;}',
      '#r-adult{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));align-items:stretch;gap:.4rem;margin-top:.6rem;}#r-adult button{min-width:0;min-height:3.25rem;padding:.55rem .25rem;line-height:1.4;}',
      '@media(max-width:30rem){main{padding:.8rem;}.card,.prompt-box{padding:.8rem;}.row{gap:.5rem;}#r-meta{margin:.4rem 0;}}',
      '.prompt-box{container-type:inline-size;}@container(max-width:14.5em){#r-adult{grid-template-columns:1fr;}}',
      '[hidden]{display:none!important;}',
      toolsCss,
      controls ? bridge.CONTROL_CSS : '',
      '</style>',
      '</head>',
      '<body>',
      '<main id="main" tabindex="-1">',
      '<h1>' + escHtml(title) + '</h1>',
      '<p class="hint">Runs without AI. No account. Works offline and saves a results file for Add up results.</p>',
      '<div id="app">',
      '<p data-no-script>This check did not open here. Save it to your device and open it in Chrome, Safari, Edge or Firefox. It works with no internet connection.</p>',
      '<p data-no-script data-open-here>Phone or tablet? Open this file at ' + escHtml(openAddr) + '</p>',
      '</div>',
      '<p id="live" class="sr" aria-live="polite"></p>',
      includeAttribution ? '<p class="af-credit" data-af-credit>Made free with AlloFlow &middot; make your own at alloflow.dev</p>' : '',
      '</main>',
      '<script type="application/json" id="packet-manifest">' + safeJsonEmbed(manifestObj) + '</script>',
      '<script>' + scriptBody + '</script>',
      '</body>',
      '</html>',
    ].filter(Boolean).join('\n');
    return { filename: filename, html: html, bytes: html.length };
  }

  var api = Object.freeze({
    VERSION: VERSION,
    MEASURE: MEASURE,
    AUTO_MS: AUTO_MS,
    NO_AUDIO_MS: NO_AUDIO_MS,
    ENGINE_VERSION: ENGINE_VERSION,
    isQuick: isQuick,
    printedPrompt: printedPrompt,
    LISTEN_LINE: LISTEN_LINE,
    LEVELS: LEVELS,
    FORMS: FORMS,
    HOME_LANGUAGES: HOME_LANGUAGES,
    bilingualPack: bilingualPack,
    levelInfo: levelInfo,
    formItems: formItems,
    shuffleChoices: shuffleChoices,
    spokenPrompt: spokenPrompt,
    formatChoiceLabel: formatChoiceLabel,
    SOUND_GAP_MS: SOUND_GAP_MS,
    SPEAKER_GLYPH: SPEAKER_GLYPH,
    promptParts: promptParts,
    choicePart: choicePart,
    clipKey: clipKey,
    resolvePrompt: resolvePrompt,
    resolveChoice: resolveChoice,
    audioKeys: audioKeys,
    formAudio: formAudio,
    createClipPlayer: createClipPlayer,
    createAdaptiveEngine: createAdaptiveEngine,
    buildResultsFiles: buildResultsFiles,
    buildOfflineHtml: buildOfflineHtml,
  });

  if (root) {
    root.AlloSoundCheck = api;
    root.AlloModules = root.AlloModules || {};
    root.AlloModules.SoundCheck = api;
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
