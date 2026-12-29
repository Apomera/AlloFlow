// Deep Multi-Strand Offline Banks & Existing-Bank Adapters for the Guided Reading Pathway.
// Plain UMD script for browser pages (window.AlloReadingPathwayDeepBanks) and Node (module.exports).
// Zero AI, zero network, 100% deterministic, zero grade labels on K-5 student-facing copy.
// Expands the Pathway across ALL 10 steps & ALL 6 strands:
//   - 60 Audio-First Step 1-2 Phonological Awareness & Letter-Sound items (using audio_bank/phonemes & letters)
//   - 80 Heart-Word & Automaticity Fluency items (Steps 1-10, 8/step, with optional fluencyTargetMs)
//   - 100 Tiered Vocabulary & Context-Clue items (Steps 1-10, 10/step)
//   - 24 Extra Tactile items across Steps 1-10: Word Chaining (word_chain_swap), Sentence Cloze (sentence_cloze),
//     plus Step 1-2 Sound Boxes & Pattern Sorts
//   - 12 Additional Connected-Reading Capstones (Steps 1-2 Listening Stories + Form B stories for Steps 3-10)
//   - Live adapters for packets_grammar_bank.js (264+ syntax items) and packets_comp_passages.js (150+ comp items)
(function (root) {
  'use strict';

  var VERSION = 'alloflow-reading-pathway-deep-banks/1';

  function hashSeed(str) {
    var s = String(str || 'deep');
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

  function makeMcItem(cfg) {
    var choices = shuffle([cfg.correct].concat(cfg.distractors.slice(0, 3)), cfg.id + ':mc');
    var answer = choices.indexOf(cfg.correct);
    var gPair = shuffle([cfg.correct, cfg.distractors[0]], cfg.id + ':g');
    var ml = {
      ruleTitle: cfg.ruleTitle,
      ruleBody: cfg.ruleBody,
      workedExamples: cfg.workedExamples || [{ word: cfg.targetWord || cfg.correct, breakdown: cfg.visualCue, cue: cfg.guidedHint }],
      checkPrompt: cfg.checkPrompt || ('Try one more: ' + cfg.prompt),
      checkStimulus: cfg.checkStimulus || cfg.stimulus,
      checkChoices: Array.isArray(cfg.checkChoices) && cfg.checkChoices.length === 2
        ? cfg.checkChoices.slice()
        : [cfg.correct, cfg.distractors[1] || cfg.distractors[0]],
      checkAnswer: 0,
    };
    if (cfg.fresh) ml.fresh = true;
    return {
      id: cfg.id,
      source: cfg.source || 'deep_bank',
      itemType: cfg.itemType || 'mc',
      audioFirst: Boolean(cfg.audioFirst),
      phonemeKey: cfg.phonemeKey || '',
      letterKey: cfg.letterKey || '',
      visualIcon: cfg.visualIcon || '',
      heartPart: cfg.heartPart || '',
      fluencyTargetMs: cfg.fluencyTargetMs || 0,
      step: cfg.step,
      strand: cfg.strand,
      skillCode: cfg.skillCode,
      skillGroup: cfg.skillGroup || '',
      skillName: cfg.skillName,
      targetWord: cfg.targetWord || '',
      prompt: cfg.prompt,
      stimulus: cfg.stimulus,
      passage: cfg.passage || null,
      sentenceBefore: cfg.sentenceBefore || '',
      sentenceAfter: cfg.sentenceAfter || '',
      choices: choices,
      answer: answer,
      guidedChoices: gPair,
      guidedAnswer: gPair.indexOf(cfg.correct),
      visualCue: cfg.visualCue,
      guidedHint: cfg.guidedHint,
      microLesson: ml,
    };
  }

  // ==================== 1. AUDIO-FIRST STEP 1 & STEP 2 BANK (60 ITEMS) ====================

  // 26 letter-sound recognition drills mapped directly to audio_bank/phonemes.json & letters.json
  var LETTER_SOUND_ROWS = [
    ['m', 'm', 'moon', 's', 'n', 't', 1],
    ['s', 's', 'sun', 'm', 'f', 'z', 1],
    ['t', 't', 'top', 'd', 'p', 'k', 1],
    ['a', 'a', 'apple', 'e', 'i', 'o', 1],
    ['p', 'p', 'pan', 'b', 't', 'd', 1],
    ['n', 'n', 'net', 'm', 'l', 'r', 1],
    ['f', 'f', 'fan', 'v', 's', 'h', 1],
    ['c', 'k', 'cat', 'g', 't', 's', 1],
    ['b', 'b', 'bat', 'd', 'p', 'm', 1],
    ['i', 'i', 'igloo', 'e', 'a', 'u', 1],
    ['d', 'd', 'dog', 'b', 't', 'g', 1],
    ['r', 'r', 'rug', 'l', 'w', 'n', 1],
    ['o', 'o', 'otter', 'a', 'u', 'e', 1],
    ['g', 'g', 'goat', 'c', 'd', 'b', 1],
    ['h', 'h', 'hat', 'f', 'w', 'n', 1],
    ['l', 'l', 'log', 'r', 't', 'n', 2],
    ['u', 'u', 'umbrella', 'o', 'a', 'e', 2],
    ['e', 'e', 'egg', 'i', 'a', 'o', 2],
    ['k', 'k', 'kite', 'g', 't', 'p', 2],
    ['w', 'w', 'web', 'v', 'r', 'm', 2],
    ['v', 'v', 'van', 'f', 'w', 'b', 2],
    ['j', 'j', 'jam', 'g', 'y', 'd', 2],
    ['y', 'y', 'yarn', 'w', 'j', 'l', 2],
    ['z', 'z', 'zip', 's', 'v', 'f', 2],
    ['q', 'q', 'quilt', 'k', 'w', 'p', 2],
    ['x', '', 'box', 's', 'k', 'z', 2],
  ];

  // 18 Step 1 Phonological Awareness items (rhyme, onset isolation, syllable count, oral blend)
  var STEP1_PA_ROWS = [
    ['pa_rhyme_cat', 'rhyme', 'Which word rhymes with CAT?', 'cat', 'hat', ['cup', 'dog', 'sun'], 'Listen for the same ending chunk: -at.', 'Listen to the ending chunk: -at.'],
    ['pa_rhyme_bug', 'rhyme', 'Which word rhymes with BUG?', 'bug', 'rug', ['bag', 'bat', 'top'], 'Listen for the same ending chunk: -ug.', 'Both words end with the -ug sound.'],
    ['pa_rhyme_hop', 'rhyme', 'Which word rhymes with HOP?', 'hop', 'mop', ['hat', 'pin', 'cup'], 'Listen for the same ending chunk: -op.', 'Listen for the shared -op ending.'],
    ['pa_rhyme_pen', 'rhyme', 'Which word rhymes with PEN?', 'pen', 'ten', ['pan', 'pig', 'dot'], 'Listen for the same ending chunk: -en.', 'Both words end in -en.'],
    ['pa_rhyme_fin', 'rhyme', 'Which word rhymes with FIN?', 'fin', 'pin', ['fan', 'fun', 'fox'], 'Listen for the same ending chunk: -in.', 'Listen to the -in ending sound.'],
    ['pa_rhyme_log', 'rhyme', 'Which word rhymes with LOG?', 'log', 'fog', ['leg', 'lid', 'lap'], 'Listen for the same ending chunk: -og.', 'Both words finish with -og.'],
    ['pa_init_sun', 'initial_sound', 'Which word begins with the same /s/ sound as SUN?', 'sun', 'sock', ['mop', 'hat', 'cup'], 'Stretch the very first hissing /s/ sound.', 'Stretch the first sound: sss-un. Which choice starts with /s/?'],
    ['pa_init_map', 'initial_sound', 'Which word begins with the same /m/ sound as MAP?', 'map', 'moon', ['net', 'pan', 'sun'], 'Close your lips and feel the humming /m/ at the start.', 'Close your lips for the humming /m/ sound.'],
    ['pa_init_fish', 'initial_sound', 'Which word begins with the same /f/ sound as FISH?', 'fish', 'fan', ['van', 'pan', 'sun'], 'Top teeth touch bottom lip quietly for /f/.', 'Top teeth touch bottom lip quietly for /f/.'],
    ['pa_init_dog', 'initial_sound', 'Which word begins with the same /d/ sound as DOG?', 'dog', 'duck', ['bug', 'top', 'pig'], 'Listen for the quick voiced /d/ tap at the start.', 'Listen to the quick first /d/ tap.'],
    ['pa_init_bat', 'initial_sound', 'Which word begins with the same /b/ sound as BAT?', 'bat', 'bus', ['pan', 'dog', 'mat'], 'Feel your lips pop open with voiced /b/.', 'Both words pop open with a voiced /b/.'],
    ['pa_init_top', 'initial_sound', 'Which word begins with the same /t/ sound as TOP?', 'top', 'tent', ['dog', 'pen', 'cup'], 'Notice the crisp quiet /t/ puff at the very start.', 'Notice the crisp quiet /t/ at the start.'],
    ['pa_syl_apple', 'syllable_count', 'Clap the beats in APPLE. How many beats?', 'apple', '2 beats', ['1 beat', '3 beats', '4 beats'], 'Hold a hand under your chin and count each vowel beat.', 'Place your hand under your chin and count how many times it drops.'],
    ['pa_syl_sun', 'syllable_count', 'Clap the beats in SUN. How many beats?', 'sun', '1 beat', ['2 beats', '3 beats', '4 beats'], 'Hold a hand under your chin and count each vowel beat.', 'Count how many times your mouth opens for a vowel sound.'],
    ['pa_syl_banana', 'syllable_count', 'Clap the beats in BANANA. How many beats?', 'banana', '3 beats', ['1 beat', '2 beats', '4 beats'], 'Clap slowly once for each vowel beat.', 'Say the word slowly and count every time your chin drops.'],
    ['pa_syl_rabbit', 'syllable_count', 'Clap the beats in RABBIT. How many beats?', 'rabbit', '2 beats', ['1 beat', '3 beats', '4 beats'], 'Hold a hand under your chin and count each vowel beat.', 'Say the word slowly and feel how many vowel beats you hear.'],
    ['pa_blend_sat', 'oral_blend', 'Blend these parts smoothly: /s/ + /at/.', '/s/ ... /at/', 'sat', ['sit', 'mat', 'sad'], 'Slide the starting /s/ right into the ending /at/.', 'Slide /s/ straight into /at/.'],
    ['pa_blend_pig', 'oral_blend', 'Blend these parts smoothly: /p/ + /ig/.', '/p/ ... /ig/', 'pig', ['peg', 'big', 'pin'], 'Slide the starting /p/ right into the ending /ig/.', 'Start with /p/ and add /ig/.'],
  ];

  // 16 Step 2 Phoneme Blending & Final-Sound Isolation items
  var STEP2_PA_ROWS = [
    ['s2_blend_map', 'phoneme_blend', 'Blend all 3 sounds: /m/ /a/ /p/.', '/m/ - /a/ - /p/', 'map', ['mop', 'mat', 'nap'], 'Slide all 3 sounds smoothly from left to right.', 'Connect each sound without stopping: hold the first sound into short /a/.'],
    ['s2_blend_sit', 'phoneme_blend', 'Blend all 3 sounds: /s/ /i/ /t/.', '/s/ - /i/ - /t/', 'sit', ['sat', 'set', 'sip'], 'Hold the opening sound into short /i/, then check the end.', 'Listen for short /i/ in the middle and /t/ at the end.'],
    ['s2_blend_dog', 'phoneme_blend', 'Blend all 3 sounds: /d/ /o/ /g/.', '/d/ - /o/ - /g/', 'dog', ['dug', 'dig', 'dot'], 'Check the open short /o/ in the middle and the ending sound.', 'Listen to open short /o/ in the middle.'],
    ['s2_blend_sun', 'phoneme_blend', 'Blend all 3 sounds: /s/ /u/ /n/.', '/s/ - /u/ - /n/', 'sun', ['son', 'run', 'sub'], 'Hold /s/ into short /u/ (as in up), then close with /n/.', 'Short /u/ as in up connects /s/ and /n/.'],
    ['s2_blend_bed', 'phoneme_blend', 'Blend all 3 sounds: /b/ /e/ /d/.', '/b/ - /e/ - /d/', 'bed', ['bad', 'bid', 'bet'], 'Listen carefully to short /e/ (as in egg) in the middle.', 'Listen carefully to short /e/ as in egg.'],
    ['s2_blend_fin', 'phoneme_blend', 'Blend all 3 sounds: /f/ /i/ /n/.', '/f/ - /i/ - /n/', 'fin', ['fan', 'fun', 'fit'], 'Keep /f/ flowing into short /i/ and finish with /n/.', 'Keep /f/ flowing into short /i/ then /n/.'],
    ['s2_blend_cup', 'phoneme_blend', 'Blend all 3 sounds: /k/ /u/ /p/.', '/k/ - /u/ - /p/', 'cup', ['cap', 'cop', 'cub'], 'Check short /u/ in the middle and /p/ at the end.', 'Listen for short /u/ plus final /p/.'],
    ['s2_blend_net', 'phoneme_blend', 'Blend all 3 sounds: /n/ /e/ /t/.', '/n/ - /e/ - /t/', 'net', ['not', 'nut', 'met'], 'Blend /n/ into short /e/ and close with /t/.', 'Start with /n/, then short /e/, then /t/.'],
    ['s2_end_bus', 'final_sound', 'What is the LAST sound you hear in BUS?', 'bus', '/s/', ['/b/', '/u/', '/t/'], 'Slide left to right and stretch the very end of the word.', 'Stretch the very end of the word and listen for the hissing sound.'],
    ['s2_end_ham', 'final_sound', 'What is the LAST sound you hear in HAM?', 'ham', '/m/', ['/h/', '/a/', '/n/'], 'Notice what your lips do on the very last sound.', 'Your lips close together at the end for a humming sound.'],
    ['s2_end_lid', 'final_sound', 'What is the LAST sound you hear in LID?', 'lid', '/d/', ['/l/', '/i/', '/t/'], 'Listen past the first two sounds to the voiced tap at the end.', 'Listen for the voiced sound at the very end.'],
    ['s2_end_rug', 'final_sound', 'What is the LAST sound you hear in RUG?', 'rug', '/g/', ['/r/', '/u/', '/k/'], 'Listen to the voiced sound at the back of your throat at the end.', 'The word ends with a voiced sound in the back of the throat.'],
    ['s2_mid_cat', 'medial_vowel', 'What MIDDLE vowel sound do you hear in CAT?', 'cat', 'short /a/', ['short /e/', 'short /i/', 'short /o/'], 'Stretch the middle sound slowly between the two consonants.', 'Open your mouth wide like apple as you stretch the middle vowel.'],
    ['s2_mid_pig', 'medial_vowel', 'What MIDDLE vowel sound do you hear in PIG?', 'pig', 'short /i/', ['short /a/', 'short /e/', 'short /u/'], 'Stretch the middle sound slowly between the two consonants.', 'Listen for the quick middle vowel sound like igloo.'],
    ['s2_mid_pot', 'medial_vowel', 'What MIDDLE vowel sound do you hear in POT?', 'pot', 'short /o/', ['short /a/', 'short /u/', 'short /i/'], 'Stretch the middle sound slowly between the two consonants.', 'Open your mouth round like octopus for the middle vowel.'],
    ['s2_mid_tub', 'medial_vowel', 'What MIDDLE vowel sound do you hear in TUB?', 'tub', 'short /u/', ['short /o/', 'short /a/', 'short /e/'], 'Stretch the middle sound slowly between the two consonants.', 'Relax your jaw like up as you stretch the middle vowel.'],
  ];

  function buildStep1And2AudioFirst() {
    var out = [];
    LETTER_SOUND_ROWS.forEach(function (r) {
      var letter = r[0];
      var phKey = r[1];
      var anchorWord = r[2];
      var step = r[6];
      var soundLabel = letter === 'q' ? '/kw/' : (phKey ? ('/' + phKey + '/') : '/ks/');
      out.push(makeMcItem({
        id: 'af_letter_' + letter,
        source: 'deep_audio_first',
        audioFirst: true,
        phonemeKey: phKey,
        letterKey: letter,
        step: step,
        strand: 'phonics',
        skillCode: 'letter_sound_' + letter,
        skillName: 'Letter sound ' + letter.toUpperCase(),
        targetWord: anchorWord,
        prompt: letter === 'x' ? 'Hear the word. Which letter comes last?' : 'Hear the word. Which letter comes first?',
        stimulus: letter === 'x' ? anchorWord.slice(0, -1) + '_' : '_' + anchorWord.slice(1),
        correct: letter,
        distractors: [r[3], r[4], r[5]],
        visualCue: letter === 'x' ? 'Listen closely to the ending sound of the word you hear.' : 'Listen closely to the very first sound of the word you hear.',
        guidedHint: 'Tap Hear again, say the spoken word slowly, and match the sound to its letter.',
        workedExamples: [{ word: anchorWord, breakdown: letter.toUpperCase() + ' / ' + letter + ' -> ' + soundLabel, cue: 'In ' + anchorWord + ', ' + letter + ' spells ' + soundLabel + '.' }],
        ruleTitle: 'Match Letter to Sound',
        ruleBody: letter === 'q' ? 'The letters qu work together for /kw/ in quilt.' :
          (letter === 'x' ? 'The letter X spells two sounds, /k/ and /s/, at the end of box.' :
          'The letter ' + letter.toUpperCase() + ' spells the ' + soundLabel + ' sound, as in ' + anchorWord + '.'),
      }));
    });

    STEP1_PA_ROWS.forEach(function (r) {
      out.push(makeMcItem({
        id: r[0],
        source: 'deep_audio_first',
        audioFirst: true,
        step: 1,
        strand: 'phonological',
        skillCode: r[1],
        skillName: r[1].replace(/_/g, ' '),
        targetWord: r[4],
        prompt: r[2],
        stimulus: r[3],
        correct: r[4],
        distractors: r[5],
        visualCue: r[6],
        guidedHint: r[7],
        ruleTitle: 'Listen to Word Sounds',
        ruleBody: r[7],
      }));
    });

    STEP2_PA_ROWS.forEach(function (r) {
      out.push(makeMcItem({
        id: r[0],
        source: 'deep_audio_first',
        audioFirst: true,
        step: 2,
        strand: 'phonological',
        skillCode: r[1],
        skillName: r[1].replace(/_/g, ' '),
        targetWord: r[4].replace(/[^a-z]/gi, '') || r[3],
        prompt: r[2],
        stimulus: r[3],
        correct: r[4],
        distractors: r[5],
        visualCue: r[6],
        guidedHint: r[7],
        ruleTitle: 'Blend and Spot Every Sound',
        ruleBody: r[7],
      }));
    });

    return out;
  }

  // ==================== 2. HEART-WORD & AUTOMATICITY FLUENCY BANK (80 ITEMS, 8/STEP) ====================
  // Tuple: [step, targetWord, heartPart, [first sentence, check sentence], distractors[3], ruleBody]
  var FLUENCY_ROWS = [
    // Step 1
    [1, 'the', 'e', ["Look at ___ sky.","We went to ___ zoo."], ['ten', 'she', 'then'], 'In THE, th makes a steady sound and e says /uh/.'],
    [1, 'to', 'o', ["I like ___ run.","We went ___ bed."], ['top', 'do', 'so'], 'In TO, the letter o says /oo/.'],
    [1, 'of', 'f', ["I see a lot ___ stars.","I want a cup ___ milk."], ['on', 'off', 'for'], 'In OF, the letter f sounds like /v/.'],
    [1, 'is', 's', ["The sky ___ blue.","My pet ___ a dog."], ['in', 'it', 'as'], 'In IS, the s buzzes like /z/.'],
    [1, 'my', 'y', ["This is ___ hat.","I can tie ___ shoes."], ['me', 'by', 'may'], 'In MY, y says long /i/.'],
    [1, 'was', 'a', ["I ___ at home yesterday.","It ___ cold last night."], ['saw', 'has', 'wet'], 'In WAS, a says /u/ and s says /z/.'],
    [1, 'for', 'or', ["Wait ___ me!","Thank you ___ helping."], ['from', 'far', 'fun'], 'In FOR, f is regular and or says /or/.'],
    [1, 'you', 'ou', ["Can ___ swim?","I will help ___."], ['yes', 'your', 'out'], 'In YOU, ou spells the /oo/ sound.'],
    // Step 2
    [2, 'said', 'ai', ["She ___ hello.","He ___ it was time."], ['sad', 'sand', 'seed'], 'In SAID, s and d are regular; ai surprises us with short /e/.'],
    [2, 'are', 'are', ["We ___ ready.","The pups ___ hungry."], ['and', 'art', 'our'], 'In ARE, the whole chunk says /ar/.'],
    [2, 'they', 'ey', ["Can ___ come too?","What did ___ see?"], ['them', 'then', 'that'], 'In THEY, ey says long /a/.'],
    [2, 'from', 'o', ["The sun rose ___ behind a hill.","I walked home ___ school."], ['free', 'frog', 'form'], 'In FROM, o says short /u/.'],
    [2, 'have', 've', ["We ___ two cats.","Do you ___ a pen?"], ['hat', 'hive', 'gave'], 'In HAVE, the silent e keeps v from standing at the end, leaving short /a/.'],
    [2, 'one', 'o', ["I need just ___ more.","I can hop on ___ foot."], ['on', 'own', 'once'], 'ONE starts with a hidden /w/ sound and short /u/.'],
    [2, 'what', 'a', ["I know ___ time it is.","Tell me ___ color you see."], ['want', 'when', 'that'], 'In WHAT, wh says /w/ and a says short /u/.'],
    [2, 'come', 'o', ["Will you ___ with me?","Please ___ in."], ['cone', 'some', 'camp'], 'In COME, o says short /u/ and e is silent.'],
    // Step 3
    [3, 'does', 'oe', ["What ___ a bee make?","How ___ it work?"], ['done', 'dogs', 'goes'], 'In DOES, oe spells short /u/ and s says /z/.'],
    [3, 'done', 'o', ["My work is ___.","Are you ___ yet?"], ['does', 'down', 'bone'], 'In DONE, o spells short /u/ with a silent e.'],
    [3, 'some', 'o', ["May I have ___ soup?","I found ___ shells."], ['same', 'come', 'sum'], 'SOME rhymes with come — o spells short /u/.'],
    [3, 'were', 'ere', ["We ___ late.","The stars ___ bright."], ['where', 'we', 'here'], 'In WERE, ere spells /er/.'],
    [3, 'there', 'ere', ["Is ___ a bus here?","Look over ___!"], ['their', 'where', 'three'], 'THERE names a place (notice HERE inside THERE).'],
    [3, 'where', 'ere', ["Point to the spot ___ we met.","Mark the place ___ the trail ends."], ['were', 'there', 'when'], 'WHERE asks about a place (notice HERE inside WHERE).'],
    [3, 'could', 'oul', ["At five, I ___ already swim.","By age two, she ___ count to ten."], ['cold', 'crowd', 'cloud'], 'COULD, WOULD, and SHOULD share the silent-l heart chunk -ould.'],
    [3, 'would', 'oul', ["I ___ like a pear, please.","We ___ rather walk than ride."], ['wood', 'wide', 'world'], 'WOULD shares the -ould heart chunk with could and should.'],
    // Step 4
    [4, 'should', 'oul', ["For safety, you ___ wear a helmet.","You ___ brush twice a day."], ['shout', 'shore', 'shell'], 'SHOULD starts with digraph sh and uses heart chunk -ould.'],
    [4, 'which', 'wh', ["Tell me ___ bag is yours.","Do you know ___ way to turn?"], ['with', 'wish', 'watch'], 'WHICH begins with wh and ends with ch.'],
    [4, 'their', 'eir', ["The dogs wag ___ tails.","They put on ___ hats."], ['there', 'they', 'thin'], 'THEIR shows belonging (their books).'],
    [4, 'both', 'o', ["I can use ___ hands.","I tied ___ shoes."], ['bath', 'booth', 'bother'], 'In BOTH, o says its long name before th.'],
    [4, 'other', 'o', ["One sock is red. The ___ is blue.","Try the ___ side."], ['otter', 'mother', 'over'], 'In OTHER, o says short /u/ before th-er.'],
    [4, 'many', 'a', ["How ___ seeds sprouted?","How ___ books fit?"], ['man', 'money', 'any'], 'In MANY, the letter a says short /e/.'],
    [4, 'every', 'e', ["I read ___ day.","We sing ___ morning."], ['ever', 'very', 'even'], 'EVERY means each one without exception.'],
    [4, 'water', 'a', ["Fill the cup with ___.","Fish live in ___."], ['waiter', 'winter', 'later'], 'In WATER, the a after w says /aw/.'],
    // Step 5
    [5, 'friend', 'ie', ["I play with my best ___.","A good ___ listens."], ['fried', 'find', 'front'], 'In FRIEND, ie spells short /e/.'],
    [5, 'front', 'o', ["We stood in ___ of the gate.","She sat in the ___ row."], ['frost', 'from', 'friend'], 'In FRONT, o says short /u/ after blend fr-.'],
    [5, 'bring', 'ng', ["Please ___ your lunch.","I will ___ a map."], ['bright', 'brag', 'ring'], 'BRING pairs initial blend br- with welded -ing.'],
    [5, 'plant', 'nt', ["We will ___ a seed.","Each ___ needs sunlight."], ['plan', 'plate', 'plank'], 'Read both blends smoothly: pl-a-nt.'],
    [5, 'trust', 'st', ["I ___ you to tell the truth.","You can ___ a good friend."], ['truth', 'trunk', 'crust'], 'Initial tr- and final -st frame short /u/.'],
    [5, 'world', 'or', ["A globe is a model of the ___.","They sailed around the ___."], ['word', 'would', 'work'], 'After w, or often says /er/ as in world and work.'],
    [5, 'great', 'ea', ["You did a ___ job!","We had a ___ time."], ['greet', 'grate', 'green'], 'In GREAT, ea makes a surprise long /a/ sound.'],
    [5, 'small', 'all', ["The tiny mouse is very ___.","My shoes are too ___."], ['smell', 'smile', 'stall'], 'Welded chunk -all says /awl/ in small.'],
    // Step 6
    [6, 'change', 'a', ["The leaves ___ color.","Please ___ into dry socks."], ['chance', 'charge', 'chase'], 'Silent e makes g soft /j/ and stretches a to long /a/.'],
    [6, 'place', 'ce', ["A nest is a safe ___ to rest.","Put the book back in its ___."], ['plan', 'plate', 'pace'], 'Silent e gives a its long sound and makes c soft /s/.'],
    [6, 'write', 'wr', ["Please ___ your name.","I will ___ a letter."], ['white', 'right', 'wrist'], 'Silent w in wr- plus long i from silent e.'],
    [6, 'whole', 'wh', ["She ate the ___ apple.","A pair of halves makes one ___."], ['hole', 'while', 'whale'], 'In WHOLE, w is silent and o says long /o/.'],
    [6, 'move', 'o', ["Can you ___ the chair?","The clouds ___ slowly."], ['more', 'mole', 'love'], 'In MOVE, o says /oo/ even with silent e.'],
    [6, 'prove', 'o', ["The tracks help ___ a fox came by.","How can you ___ it is true?"], ['proud', 'probe', 'grove'], 'PROVE rhymes with move — o says /oo/.'],
    [6, 'because', 'au', ["We stayed dry ___ we wore raincoats.","She smiled ___ she won."], ['become', 'before', 'beside'], 'BECAUSE links an effect to its reason (be-cause).'],
    [6, 'before', 'ore', ["Wash your hands ___ you eat.","Read the label ___ you open it."], ['behind', 'below', 'between'], 'Read two smooth chunks: be-fore.'],
    // Step 7
    [7, 'through', 'ough', ["We walked ___ the tunnel.","Sunlight shone ___ the window."], ['though', 'thought', 'threw'], 'THROUGH means moving from one side to the other (ough = /oo/).'],
    [7, 'thought', 'ough', ["I ___ of a plan.","She ___ the game was over."], ['through', 'though', 'taught'], 'THOUGHT ends in t and spells /aw/ with ough.'],
    [7, 'though', 'ough', ["We went out even ___ it rained.","He kept going even ___ he was tired."], ['thought', 'through', 'tough'], 'In THOUGH, ough spells long /o/.'],
    [7, 'enough', 'ough', ["We have ___ seats for everyone.","Is the soup cool ___ to eat?"], ['tough', 'early', 'energy'], 'In ENOUGH, ough spells /uf/.'],
    [7, 'heart', 'ear', ["I can feel my ___ beat.","Your ___ pumps blood."], ['heard', 'heat', 'earth'], 'In HEART, ear spells /ar/.'],
    [7, 'earth', 'ear', ["The roots grew deep into the ___.","The worm dug into the ___."], ['early', 'heart', 'each'], 'In EARTH and EARLY, ear spells /er/.'],
    [7, 'ocean', 'ce', ["The whale swam across the ___.","The tide pulls water back into the ___."], ['open', 'often', 'once'], 'In OCEAN, ce says /sh/ before -an.'],
    [7, 'people', 'eo', ["Three ___ took the bus.","Many ___ live in this city."], ['purple', 'pebble', 'paper'], 'In PEOPLE, eo spells long /e/ before -ple.'],
    // Step 8
    [8, 'answer', 'w', ["I know the ___ to that question.","Please ___ the phone."], ['always', 'another', 'anger'], 'ANSWER has a silent w in the middle: an-ser.'],
    [8, 'island', 's', ["Water surrounds the ___ on all sides.","We took a ferry to the ___."], ['inland', 'instead', 'idea'], 'ISLAND has a silent s: eye-land.'],
    [8, 'listen', 't', ["Please ___ to the instructions.","Stop and ___ for the birds."], ['lesson', 'lifted', 'little'], 'LISTEN has a silent t before -en.'],
    [8, 'castle', 't', ["A moat surrounded the ___.","The king lived in a stone ___."], ['cattle', 'candle', 'coastal'], 'CASTLE has a silent t inside -stle.'],
    [8, 'science', 'sc', ["We tested our idea in ___ class.","She entered a project in the ___ fair."], ['scene', 'since', 'silence'], 'In SCIENCE, sc spells /s/ before i.'],
    [8, 'rhythm', 'rh', ["Clap the ___ of the song.","The drums set the ___ for the dance."], ['rhyme', 'ribbon', 'rather'], 'In RHYTHM, rh spells /r/ and y spells short /i/.'],
    [8, 'minute', 'u', ["Sixty seconds make a ___.","One ___ passed on the timer."], ['middle', 'mirror', 'minor'], 'As a unit of time, MINUTE says min-it.'],
    [8, 'certain', 'c', ["I checked twice to be ___.","Are you ___ this is our turn?"], ['curtain', 'center', 'circle'], 'Soft c before e plus r-controlled er: cer-tain.'],
    // Step 9
    [9, 'different', 'fer', ["Red and blue are ___ colors.","The twins wore ___ outfits."], ['differ', 'distance', 'directed'], 'Break into syllables: dif-fer-ent.'],
    [9, 'important', 'por', ["It is ___ to check the facts.","The headline gives the most ___ news."], ['imported', 'impatient', 'improve'], 'Chunk by vowel beats: im-por-tant.'],
    [9, 'separate', 'par', ["Please ___ the red blocks from the blue ones.","Can you ___ the paper from the cans?"], ['several', 'sentence', 'service'], 'Spot a RAT inside sep-a-rate.'],
    [9, 'calendar', 'len', ["Mark the date on your ___.","The ___ shows the days of the month."], ['calculate', 'capture', 'category'], 'Break smoothly: cal-en-dar.'],
    [9, 'continue', 'tin', ["After the pause, ___ reading.","After the break, we will ___ the game."], ['contain', 'control', 'contrast'], 'Three smooth chunks: con-tin-ue.'],
    [9, 'describe', 'scrib', ["Use three adjectives to ___ the scene.","Use an adjective to ___ the fabric."], ['decide', 'design', 'discover'], 'Prefix de- plus root scrib (write).'],
    [9, 'material', 'ter', ["Cotton is a soft ___ used for shirts.","The jacket is made of waterproof ___."], ['manual', 'mineral', 'memorial'], 'Read four clear beats: ma-te-ri-al.'],
    [9, 'schedule', 'sch', ["The bus ___ lists departure times.","Check the class ___ for meeting times."], ['school', 'scholar', 'scheme'], 'Try saying schedule in two beats. Look closely at the sch spelling.'],
    // Step 10
    [10, 'evidence', 'vid', ["The tracks provided ___ of a visit.","Use ___ from the text to support the claim."], ['evident', 'everyday', 'evaluate'], 'Prefix e- + root vid (see) + suffix -ence.'],
    [10, 'analyze', 'lyz', ["We will ___ the data for patterns.","To ___ a poem, study how its parts fit."], ['announce', 'apologize', 'annual'], 'Chunk cleanly: an-a-lyze.'],
    [10, 'contrast', 'con', ["The ___ between light and dark was striking.","Put white beside black for a sharp ___."], ['contract', 'contact', 'control'], 'Read con and trast together. A contrast shows a difference.'],
    [10, 'structure', 'struct', ["The essay has a clear three-part ___.","A frame gives a tent its ___."], ['strict', 'strategy', 'stretch'], 'Root struct (build) + suffix -ure.'],
    [10, 'conclusion', 'clus', ["The final paragraph states the author's ___.","The results support our ___."], ['confusion', 'collection', 'condition'], 'Prefix con- + root clus (close) + -ion.'],
    [10, 'perspective', 'spect', ["The narrator tells the story from a child's ___.","Try seeing the issue from her ___."], ['protective', 'productive', 'preventive'], 'Prefix per- + root spect (look) + -ive.'],
    [10, 'environment', 'vir', ["Pollution can harm the ___.","A cactus survives in a dry ___."], ['equipment', 'experiment', 'enjoyment'], 'Look for both n letters in en-vi-ron-ment.'],
    [10, 'phenomenon', 'ph', ["An eclipse is a natural ___.","The rainbow was a colorful optical ___."], ['photograph', 'philosophy', 'physical'], 'Greek ph says /f/: phe-nom-e-non.'],
  ];

  function buildFluencyItems() {
    return FLUENCY_ROWS.map(function (r, idx) {
      var step = r[0];
      var word = r[1];
      var heart = r[2];
      var targetMs = step <= 3 ? 4500 : (step <= 7 ? 3600 : 3000);
      return makeMcItem({
        id: 'flu_s' + step + '_' + word + '_' + idx,
        source: 'deep_fluency',
        step: step,
        strand: 'fluency',
        skillCode: 'heart_fluency_' + word,
        skillName: 'Automaticity & Heart Word (' + word + ')',
        targetWord: word,
        heartPart: heart,
        fluencyTargetMs: targetMs,
        prompt: 'Which word completes the sentence?',
        stimulus: r[3][0],
        checkPrompt: 'Read a new sentence. Which word fits?',
        checkStimulus: r[3][1],
        correct: word,
        distractors: r[4],
        visualCue: 'Re-read the full sentence and test which choice fits both sound and meaning.',
        guidedHint: 'Try each remaining word inside the blank and read the whole sentence aloud.',
        workedExamples: [{ word: word, breakdown: word.replace(heart, '[' + heart + ']'), cue: r[5] }],
        ruleTitle: 'Read the whole word in context',
        ruleBody: r[5],
      });
    });
  }

  // ==================== 3. TIERED VOCABULARY & CONTEXT BANK (100 ITEMS, 10/STEP) ====================
  // Tuple: [step, word, stimulusSentence, correctMeaning, distractors[3], hint]
  var VOCAB_ROWS = [
    // Step 1 (10)
    [1, 'nap', 'The puppy took a short NAP on the rug.', 'a quick sleep', ['a big snack', 'a loud bark', 'a fast run'], 'Puppies rest on a rug when sleepy.'],
    [1, 'damp', 'The grass felt DAMP after the morning fog.', 'a little bit wet', ['very dry and hot', 'loud and bright', 'hard like a rock'], 'Morning fog leaves drops of water on grass.'],
    [1, 'grin', 'Sam gave a wide GRIN when he won.', 'a big smile', ['a sad frown', 'a quiet yawn', 'a heavy stomp'], 'People smile when they feel happy.'],
    [1, 'tug', 'Do not TUG on the dog leash too hard.', 'pull sharply', ['push away', 'paint red', 'fold up'], 'You pull on a rope or leash when you tug.'],
    [1, 'dim', 'The lamp was DIM so the room looked dark.', 'not very bright', ['super sunny', 'very noisy', 'cold and icy'], 'If the room looks dark, the light is weak.'],
    [1, 'hut', 'They built a tiny HUT from sticks and leaves.', 'a small simple shelter', ['a tall bridge', 'a fast boat', 'a round wheel'], 'A hut is a small place to sit inside.'],
    [1, 'pal', 'My PAL shared her crayons with me.', 'a good friend', ['a big hat', 'a tall tree', 'a winter coat'], 'A friend shares and plays with you.'],
    [1, 'sob', 'The toddler began to SOB after dropping his cone.', 'cry hard', ['laugh loudly', 'jump high', 'sing softly'], 'Dropping ice cream makes a toddler cry.'],
    [1, 'jog', 'We JOG around the gym to warm up.', 'run at a steady easy pace', ['sit very still', 'whisper quietly', 'draw a map'], 'Jogging is a steady, medium-speed run.'],
    [1, 'lid', 'Put the LID back on the paint jar.', 'a cover for a jar or box', ['a long spoon', 'a thick rug', 'a bright light'], 'A lid covers the top so paint will not spill.'],
    // Step 2 (10)
    [2, 'snug', 'The kitten was SNUG inside the warm blanket.', 'cozy and warm', ['lost in the rain', 'wide awake', 'fast and bumpy'], 'A warm blanket feels cozy and safe.'],
    [2, 'dash', 'We had to DASH inside when the rain started.', 'run very fast', ['walk slowly', 'sit down', 'sleep deeply'], 'Rain makes people hurry inside fast.'],
    [2, 'glum', 'Leo looked GLUM because his kite broke.', 'sad and gloomy', ['excited and loud', 'sleepy and calm', 'proud and tall'], 'A broken kite makes someone feel sad.'],
    [2, 'mend', 'Can you MEND the rip in my backpack?', 'fix or repair', ['hide under a bed', 'throw far away', 'wash with soap'], 'You repair a rip when you mend it.'],
    [2, 'brisk', 'The autumn wind felt BRISK on our cheeks.', 'cool and crisp', ['hot and sticky', 'slow and sleepy', 'soft and muddy'], 'Autumn air is cool and fresh.'],
    [2, 'gulp', 'She took a big GULP of cold water after soccer.', 'a large fast swallow', ['a tiny crumb', 'a slow wave', 'a long nap'], 'Thirsty players swallow water quickly.'],
    [2, 'plump', 'We picked PLUMP berries from the bush.', 'round and full', ['flat and dry', 'tiny and sour', 'sharp and hard'], 'Think about how juicy, ripe berries look when they are ready to pick from the bush.'],
    [2, 'tilt', 'TILT the pitcher slowly so the juice pours.', 'tip to one side', ['drop on the floor', 'shake hard', 'freeze solid'], 'Tipping a pitcher lets liquid pour out.'],
    [2, 'yelp', 'The pup let out a YELP when it stepped on a burr.', 'a short sharp cry', ['a soft purr', 'a deep snore', 'a slow hum'], 'Stepping on a prickly burr causes a quick cry.'],
    [2, 'drift', 'Watch the white clouds DRIFT across the sky.', 'float slowly along', ['crash to the ground', 'spin in a circle', 'blink on and off'], 'Clouds float gently with the wind.'],
    // Step 3 (10)
    [3, 'chomp', 'Horses CHOMP crunchy apples.', 'chew with loud bites', ['hide in the barn', 'paint with a brush', 'swim across'], 'Crunchy apples take strong bites to chew.'],
    [3, 'stash', 'Squirrels STASH acorns for the winter.', 'hide and save for later', ['throw in a river', 'eat all at once', 'paint bright blue'], 'Squirrels store food away for cold months.'],
    [3, 'brag', 'Maya did not BRAG even after scoring three goals.', 'boast proudly about yourself', ['tie your shoes', 'ask for help', 'read quietly'], 'Boasting about winning is bragging.'],
    [3, 'clash', 'The cymbals made a loud CLASH in the parade.', 'a sharp banging sound', ['a tiny whisper', 'a soft breeze', 'a slow melody'], 'Metal cymbals bang together loudly.'],
    [3, 'drench', 'The sudden storm will DRENCH anyone without a coat.', 'soak completely wet', ['dry in the sun', 'lift in the air', 'warm by a fire'], 'A heavy storm soaks clothes through.'],
    [3, 'flock', 'A FLOCK of geese flew south in a V shape.', 'a group of birds together', ['a single feather', 'a wooden nest', 'a deep pond'], 'Many birds flying together form a flock.'],
    [3, 'glint', 'I saw a silver GLINT of a coin in the sand.', 'a tiny flash of light', ['a heavy shadow', 'a loud splash', 'a soft footprint'], 'Sunlight bounces off metal in a quick flash.'],
    [3, 'prank', 'Putting a rubber spider on the desk was a silly PRANK.', 'a playful trick', ['a math test', 'a library book', 'a fire drill'], 'Notice the clue words "rubber spider" and "silly" — why would someone leave a fake spider on a desk?'],
    [3, 'shrub', 'A bunny hid under the leafy SHRUB by the porch.', 'a low woody bush', ['a tall chimney', 'a glass window', 'a gravel road'], 'A shrub is a low bush with leaves.'],
    [3, 'thrift', 'Showing THRIFT means spending money carefully.', 'careful use of money', ['buying every toy', 'losing a wallet', 'running a race'], 'Thrift means saving and spending wisely.'],
    // Step 4 (10)
    [4, 'glaze', 'The baker brushed a sweet GLAZE over the warm buns.', 'a smooth shiny coating', ['a heavy metal pan', 'a sharp kitchen knife', 'a dry paper bag'], 'Brushing liquid sugar on buns makes a shiny coat.'],
    [4, 'stride', 'With each long STRIDE, the runner crossed the track.', 'a big confident step', ['a short rest', 'a quiet breath', 'a gentle wave'], 'Long steps carry a runner down a track.'],
    [4, 'brave', 'It takes a BRAVE helper to speak up for a classmate.', 'willing to face fear', ['afraid to try', 'asleep at a desk', 'too busy to look'], 'Speaking up when nervous takes courage.'],
    [4, 'crave', 'After hiking all afternoon, I CRAVE a hearty soup.', 'want very strongly', ['push far away', 'forget completely', 'spill on purpose'], 'Long hikes make you really want warm food.'],
    [4, 'doze', 'Grandpa began to DOZE in the porch rocker.', 'fall into a light sleep', ['build a birdhouse', 'bake a pie', 'mow the lawn'], 'Rocking calmly often brings a light nap.'],
    [4, 'fume', 'Wait a moment instead of letting anger FUME inside.', 'boil up with strong frustration', ['laugh at a joke', 'cool off quickly', 'sing a tune'], 'Fuming describes strong bottled-up anger.'],
    [4, 'glide', 'Hawks GLIDE smoothly on warm air currents.', 'move effortlessly through air', ['stomp on gravel', 'dig underground', 'splash in mud'], 'Spreading wings on air currents lets hawks glide.'],
    [4, 'probe', 'Scientists PROBE the tide pool to study sea stars.', 'examine closely', ['ignore completely', 'cover with sand', 'swim away from'], 'Studying closely means probing for details.'],
    [4, 'scale', 'We used a kitchen SCALE to weigh the flour.', 'a tool for measuring weight', ['a song on piano', 'a tall ladder', 'a sharp pencil'], 'Weighing flour requires a measuring scale.'],
    [4, 'trace', 'Use thin paper to TRACE the shape of the maple leaf.', 'copy by drawing along the lines', ['crumple into a ball', 'glue to a wall', 'cut into confetti'], 'Following an outline copies a shape.'],
    // Step 5 (10)
    [5, 'gleam', 'Sunlight made the calm harbor water GLEAM.', 'shine brightly', ['turn pitch black', 'freeze overnight', 'bubble loudly'], 'Sunlight makes water shine.'],
    [5, 'boast', 'Even champions should stay humble and not BOAST.', 'brag loudly', ['help a teammate', 'practice daily', 'stretch carefully'], 'Staying humble is the opposite of boasting.'],
    [5, 'faint', 'We heard a FAINT whistle far down the trail.', 'very soft and hard to hear', ['booming and close', 'fast and bumpy', 'bright and colorful'], 'A distant whistle sounds quiet and faint.'],
    [5, 'hoist', 'Sailors HOIST the canvas sail up the mast.', 'lift up with ropes or effort', ['fold in a drawer', 'drop in the sea', 'stitch with thread'], 'Pulling a heavy sail upward means hoisting it.'],
    [5, 'loom', 'Dark storm clouds began to LOOM over the bay.', 'appear large and close', ['shrink out of sight', 'sparkle like stars', 'turn into snow'], 'Big clouds rising over the bay loom above.'],
    [5, 'roam', 'Moose ROAM freely through northern Maine woods.', 'wander over a wide area', ['stay in one tiny box', 'fly across oceans', 'dig deep tunnels'], 'Wild animals travel widely across forests.'],
    [5, 'scout', 'Let us SCOUT the trail ahead for muddy spots.', 'look ahead to gather information', ['forget the map', 'pack up camp', 'close the gate'], 'Scouting checks what lies ahead.'],
    [5, 'strain', 'Do not STRAIN your back lifting that heavy crate.', 'stretch or work too hard', ['rest on a bench', 'measure with tape', 'paint a label'], 'Overworking muscles causes a strain.'],
    [5, 'treaty', 'The two towns signed a TREATY to share the river.', 'a formal written agreement', ['a wooden bridge', 'a fishing boat', 'a winter storm'], 'Signing an official pact creates a treaty.'],
    [5, 'yield', 'The apple orchard will YIELD fifty baskets this fall.', 'produce or supply', ['hide in a barn', 'lose in the wind', 'freeze into ice'], 'An orchard produces fruit at harvest.'],
    // Step 6 (10)
    [6, 'scarce', 'Fresh water is SCARCE in an arid desert.', 'hard to find; in short supply', ['found everywhere', 'cold and deep', 'bright and noisy'], 'Deserts have very little water.'],
    [6, 'sturdy', 'Build a STURDY shelf that can hold heavy books.', 'strong and well-made', ['thin and wobbly', 'tiny and round', 'painted bright pink'], 'Holding heavy books requires strong construction.'],
    [6, 'swerve', 'The cyclist had to SWERVE around a fallen branch.', 'turn sharply aside', ['pedal straight into it', 'stop for lunch', 'ring a tiny bell'], 'Avoiding a branch on the path takes a quick turn.'],
    [6, 'urgent', 'Deliver this URGENT message to the office right away.', 'needing fast action', ['able to wait a month', 'written in crayon', 'funny and silly'], '"Right away" signals something urgent.'],
    [6, 'verge', 'The team was on the VERGE of solving the puzzle.', 'very close to the edge or point', ['far behind the start', 'tired of playing', 'unable to look'], 'Almost finishing means being on the verge.'],
    [6, 'orbit', 'Earth takes one year to ORBIT the sun.', 'travel in a curved path around', ['bounce straight off', 'hide behind', 'stand completely still'], 'Planets loop around the sun in an orbit.'],
    [6, 'harbor', 'Fishing boats returned to the sheltered HARBOR.', 'a protected body of water near shore', ['a dry mountain peak', 'a crowded highway', 'a windy desert'], 'Boats anchor in calm coastal water called a harbor.'],
    [6, 'marsh', 'Herons wade through the shallow MARSH looking for frogs.', 'soft wetland with tall grass', ['paved parking lot', 'steep granite cliff', 'deep ocean trench'], 'Shallow grassy wetlands are marshes.'],
    [6, 'perch', 'A red cardinal chose the top branch as its PERCH.', 'a resting spot up high', ['a warm underground den', 'a flat pond lily', 'a woven basket'], 'Birds land and sit on a branch perch.'],
    [6, 'spurt', 'A sudden SPURT of wind sent autumn leaves swirling.', 'a short burst of energy or speed', ['a quiet calm evening', 'a steady slow drizzle', 'a frozen pond'], 'A sudden gust is a short burst.'],
    // Step 7 (10)
    [7, 'cautious', 'Be CAUTIOUS when crossing an icy sidewalk.', 'careful to avoid trouble', ['rushing without looking', 'loud and playful', 'bored and sleepy'], 'Ice requires careful, slow steps.'],
    [7, 'loyal', 'A LOYAL teammate encourages others even after a loss.', 'steady and faithful', ['quick to quit', 'always late', 'afraid of crowds'], 'Standing by teammates shows loyalty.'],
    [7, 'moist', 'Keep the garden soil MOIST so the seeds sprout.', 'slightly damp', ['baked bone dry', 'frozen solid', 'covered in gravel'], 'Seeds need damp soil to sprout.'],
    [7, 'brawl', 'The referee blew the whistle before a BRAWL could start.', 'a noisy rough fight', ['a quiet handshake', 'a water break', 'a halftime song'], 'Referees step in to stop fights.'],
    [7, 'flaw', 'The inspector spotted a tiny FLAW in the glass lens.', 'a small crack or imperfection', ['a bright rainbow', 'a sturdy frame', 'a clean cloth'], 'Inspectors check lenses for defects.'],
    [7, 'drought', 'Months without rain caused a severe DROUGHT.', 'a long period with very little rain', ['a heavy blizzard', 'a springtime flood', 'a calm summer breeze'], 'Months without rain create a drought.'],
    [7, 'shroud', 'Thick sea fog seemed to SHROUD the lighthouse.', 'wrap or cover from view', ['paint bright red', 'rebuild with brick', 'measure with rope'], 'Heavy fog hides a lighthouse from view.'],
    [7, 'poise', 'The violinist performed with calm POISE on stage.', 'steady grace and self-control', ['loud panic', 'clumsy tripping', 'angry shouting'], 'Calm stage presence shows poise.'],
    [7, 'launch', 'Engineers will LAUNCH the weather balloon at dawn.', 'send upward or begin', ['pack inside a crate', 'bury underground', 'paint white'], 'Releasing a balloon into the sky launches it.'],
    [7, 'boundless', 'Her BOUNDLESS curiosity led to five science projects.', 'having no limits', ['very tiny', 'easy to forget', 'strictly timed'], 'Bound + less literally means without limits.'],
    // Step 8 (10)
    [8, 'gentle', 'Use a GENTLE brush on the fragile fossil.', 'soft and careful', ['heavy and rough', 'fast and careless', 'wet and muddy'], 'Fragile fossils need a soft touch.'],
    [8, 'civic', 'Voting and volunteering are important CIVIC duties.', 'related to a city or community', ['related to outer space', 'about cooking soup', 'about wild animals'], 'Soft c starts civic, meaning community-focused.'],
    [8, 'pledge', 'Students made a PLEDGE to keep the park clean.', 'a serious promise', ['a plastic shovel', 'a short poem', 'a wooden bench'], 'Promising to act is making a pledge.'],
    [8, 'sketch', 'Draw a rough SKETCH before painting the mural.', 'a quick outline drawing', ['a finished bronze statue', 'a loud announcement', 'a heavy curtain'], 'Artists draft an outline sketch first.'],
    [8, 'gnaw', 'Beavers GNAW bark and branches with sharp front teeth.', 'chew steadily on something tough', ['swallow whole', 'stack in boxes', 'wash in cold water'], 'Silent g starts gnaw, meaning steady chewing.'],
    [8, 'knack', 'Tariq has a real KNACK for fixing jammed printers.', 'a natural skill or talent', ['a loud complaint', 'a metal wrench', 'a long vacation'], 'Silent k starts knack, meaning a special skill.'],
    [8, 'wrestle', 'Writers sometimes WRESTLE with finding the exact word.', 'struggle hard to solve', ['ignore with ease', 'type without reading', 'erase every page'], 'Silent w starts wrestle, meaning working through a tough problem.'],
    [8, 'fragile', 'Label the box FRAGILE so movers handle the mugs gently.', 'easily broken', ['made of solid steel', 'too heavy to lift', 'waterproof'], 'Items that break easily are fragile.'],
    [8, 'century', 'A CENTURY equals one hundred years.', '100 years', ['10 years', '12 months', '50 weeks'], 'Root cent means hundred.'],
    [8, 'dodge', 'Goalies leap quickly to block shots, not DODGE them.', 'move quickly out of the way', ['stand still in place', 'count out loud', 'blow a whistle'], 'Dge follows short o in dodge, meaning duck aside.'],
    // Step 9 (10)
    [9, 'abundant', 'Wild blueberries are ABUNDANT across coastal hills.', 'plentiful; existing in large amounts', ['almost extinct', 'impossible to eat', 'bitter and dry'], 'Abundant means plenty is available.'],
    [9, 'adapt', 'Arctic foxes ADAPT to winter by growing white fur.', 'adjust to fit new conditions', ['leave forever', 'sleep for five years', 'shrink to half size'], 'Changing fur color helps a fox adjust to snow.'],
    [9, 'clarify', 'Could you CLARIFY step three of the lab directions?', 'make easier to understand', ['erase from the board', 'hide in a binder', 'skip completely'], 'Clarify comes from clear — making something clear.'],
    [9, 'collaborate', 'Two classes will COLLABORATE to plant the rain garden.', 'work together toward a shared goal', ['compete for one trophy', 'work alone in silence', 'cancel the event'], 'Prefix col- (together) + labor (work).'],
    [9, 'conserve', 'Turn off hallway lights to CONSERVE electricity.', 'save and protect from waste', ['use up rapidly', 'measure with a ruler', 'paint bright green'], 'Conserve means use carefully without wasting.'],
    [9, 'diligent', 'A DILIGENT researcher checks every date twice.', 'careful, steady, and hardworking', ['rushed and careless', 'confused and lost', 'noisy and distracted'], 'Double-checking facts shows careful effort.'],
    [9, 'erode', 'Ocean waves slowly ERODE the sandstone cliff.', 'wear away bit by bit', ['build up higher', 'freeze into glass', 'shine light onto'], 'Waves gradually wear down rock.'],
    [9, 'habitat', 'Estuaries provide a rich HABITAT for young fish.', 'the natural home of a living thing', ['a laboratory microscope', 'a weather forecast', 'a cargo ship'], 'A habitat is where an organism lives and grows.'],
    [9, 'observe', 'Use binoculars to OBSERVE ospreys without disturbing them.', 'watch closely and notice details', ['chase across the field', 'feed by hand', 'sketch from memory'], 'Binoculars help scientists watch closely.'],
    [9, 'reliable', 'We need a RELIABLE thermometer that gives accurate readings.', 'able to be counted on consistently', ['brand new and shiny', 'very expensive', 'made of plastic'], 'Reliable data can be depended on.'],
    // Step 10 (10)
    [10, 'audible', 'The speaker adjusted the mic so her voice was AUDIBLE in the back.', 'loud enough to be heard', ['easy to read on paper', 'too quiet to notice', 'written in bright ink'], 'Root aud (hear) + -ible (able to be).'],
    [10, 'chronicle', 'Her journal is a vivid CHRONICLE of the sea voyage.', 'a record of events in time order', ['a map of ocean depth', 'a drawing of sails', 'a list of food supplies'], 'Root chron (time) signals events in time order.'],
    [10, 'contradict', 'New measurements CONTRADICT the earlier claim.', 'say or show the opposite of', ['repeat word for word', 'celebrate loudly', 'postpone until spring'], 'Prefix contra- (against) + dict (say).'],
    [10, 'extract', 'Chemists EXTRACT clean salt from evaporated seawater.', 'draw or pull out from', ['pour back into', 'stir rapidly', 'label with ink'], 'Prefix ex- (out) + tract (pull).'],
    [10, 'inscribe', 'Workers will INSCRIBE the school motto in granite.', 'carve or write permanently into', ['wash off with water', 'read aloud once', 'wrap in canvas'], 'Prefix in- (into) + scrib (write).'],
    [10, 'portable', 'A PORTABLE solar charger fits inside a daypack.', 'easy to carry from place to place', ['bolted to concrete', 'weighing a ton', 'broken into pieces'], 'Root port (carry) + -able (able to be).'],
    [10, 'predictable', 'Tide charts track PREDICTABLE high and low water times.', 'able to be forecast ahead of time', ['completely random', 'impossible to measure', 'hidden underground'], 'Pre- (before) + dict (say) + -able.'],
    [10, 'revise', 'Good writers REVISE their draft to sharpen evidence.', 'look again and improve', ['throw away unread', 'copy without checking', 'hand in blank'], 'Re- (again) + vis (see) = look again to improve.'],
    [10, 'telegraph', 'Before phones, a TELEGRAPH sent coded messages far away.', 'a device sending writing across distance', ['a hand lens for rocks', 'a boat powered by steam', 'a printed atlas'], 'Tele- (far) + graph (write).'],
    [10, 'unanimous', 'The committee reached a UNANIMOUS decision with zero objections.', 'agreed upon by every single member', ['decided by a coin toss', 'delayed until next year', 'split down the middle'], 'Uni- (one) + anim (mind) = of one mind.'],
  ];

  function buildVocabItems() {
    return VOCAB_ROWS.map(function (r, idx) {
      var step = r[0];
      var word = r[1];
      return makeMcItem({
        id: 'voc_s' + step + '_' + word + '_' + idx,
        source: 'deep_vocab',
        step: step,
        strand: 'vocabulary',
        skillCode: 'vocab_context_' + word,
        skillName: 'Vocabulary in context (' + word + ')',
        targetWord: word,
        prompt: 'What does ' + word.toUpperCase() + ' mean in this sentence?',
        stimulus: r[2],
        correct: r[3],
        distractors: r[4],
        visualCue: 'Context clue -> ' + r[5],
        guidedHint: r[5],
        ruleTitle: 'Use Sentence Clues for Meaning',
        ruleBody: r[5],
      });
    });
  }

  // ==================== 4. NEW TACTILE MODALITIES (WORD CHAINING + SENTENCE CLOZE + STEP 1-2 TACTILE) ====================

  function wordChainItem(cfg) {
    var firstWord = cfg.chain[0].word;
    var lastWord = cfg.chain[cfg.chain.length - 1].targetWord;
    var fullLadder = [firstWord].concat(cfg.chain.map(function (c) { return c.targetWord; })).join(' -> ');
    var checkPrompt = cfg.checkPrompt || ('Follow the sound-swap clue for ' + firstWord.toUpperCase() + '. Which word comes next?');
    var checkStimulus = cfg.checkStimulus || cfg.chain[0].clue;
    var checkChoices = Array.isArray(cfg.checkChoices) && cfg.checkChoices.length === 2
      ? cfg.checkChoices.slice()
      : [cfg.chain[0].targetWord, cfg.chain[0].options.find(function (o) { return o !== cfg.chain[0].targetWord; }) || 'other'];
    return {
      id: cfg.id,
      source: 'deep_tactile',
      itemType: 'word_chain_swap',
      step: cfg.step,
      strand: 'phonics',
      skillCode: cfg.skillCode,
      skillGroup: cfg.skillGroup || '',
      skillName: cfg.skillName,
      targetWord: lastWord,
      prompt: cfg.prompt,
      stimulus: firstWord + ' -> ... -> ' + lastWord,
      chain: cfg.chain, // [{ word, clue, targetWord, options: [str...] }]
      choices: [lastWord, 'other'],
      answer: 0,
      guidedChoices: [lastWord, 'other'],
      guidedAnswer: 0,
      visualCue: 'Start at ' + firstWord.toUpperCase() + ' and swap exactly ONE sound on each rung (' + cfg.chain.length + ' rungs).',
      guidedHint: cfg.guidedHint,
      microLesson: {
        ruleTitle: 'Change One Sound at a Time',
        ruleBody: cfg.guidedHint,
        workedExamples: [{ word: firstWord + ' -> ' + lastWord, breakdown: fullLadder, cue: 'Only one sound shifts at each rung.' }],
        checkPrompt: checkPrompt,
        checkStimulus: checkStimulus,
        checkChoices: checkChoices,
        checkAnswer: 0,
      },
    };
  }

  var WORD_CHAIN_ITEMS = [
    wordChainItem({
      id: 'tac_chain_s3_cvc', step: 3, skillCode: 'chain_cvc_short', skillName: 'CVC Word Chain',
      prompt: 'Climb the 3-step word chain from CAT to TOP! Change one sound on each rung.',
      guidedHint: 'Keep the letters that stay the same and swap only the one sound that changes.',
      chain: [
        { word: 'cat', clue: 'Change /t/ at the end of CAT to /p/.', targetWord: 'cap', options: ['cap', 'cup', 'cab', 'map'] },
        { word: 'cap', clue: 'Change /k/ at the start of CAP to /t/.', targetWord: 'tap', options: ['tap', 'top', 'tip', 'nap'] },
        { word: 'tap', clue: 'Change short /a/ in TAP to short /o/.', targetWord: 'top', options: ['top', 'tip', 'tub', 'mop'] },
      ],
    }),
    wordChainItem({
      id: 'tac_chain_s3_pin', step: 3, skillCode: 'chain_cvc_vowels', skillName: 'Short-Vowel Word Chain',
      prompt: 'Swap one sound per rung to climb from PIN to BUN.',
      guidedHint: 'Listen closely to the middle vowel or opening consonant on each step.',
      chain: [
        { word: 'pin', clue: 'Change short /i/ in PIN to short /a/.', targetWord: 'pan', options: ['pan', 'pen', 'pun', 'pat'] },
        { word: 'pan', clue: 'Change short /a/ in PAN to short /u/.', targetWord: 'pun', options: ['pun', 'pen', 'pin', 'fun'] },
        { word: 'pun', clue: 'Change /p/ at the start of PUN to /b/.', targetWord: 'bun', options: ['bun', 'bug', 'bus', 'sun'] },
      ],
    }),
    wordChainItem({
      id: 'tac_chain_s4_digraph', step: 4, skillCode: 'chain_digraphs', skillName: 'Digraph Word Chain',
      prompt: 'Climb the digraph word ladder from SHIP to CHIP.',
      guidedHint: 'Keep digraph teams (sh, ch) glued together as one single sound.',
      chain: [
        { word: 'ship', clue: 'Change short /i/ in SHIP to short /o/.', targetWord: 'shop', options: ['shop', 'shut', 'shed', 'chip'] },
        { word: 'shop', clue: 'Change /sh/ at the start of SHOP to /ch/.', targetWord: 'chop', options: ['chop', 'chip', 'chat', 'stop'] },
        { word: 'chop', clue: 'Change short /o/ in CHOP to short /i/.', targetWord: 'chip', options: ['chip', 'chap', 'chat', 'shin'] },
      ],
    }),
    wordChainItem({
      id: 'tac_chain_s4_path', step: 4, skillCode: 'chain_th_sh', skillName: 'Final Digraph Word Chain',
      prompt: 'Swap one sound per rung from MATH to BASH.',
      guidedHint: 'Check both the starting consonant and the ending digraph.',
      chain: [
        { word: 'math', clue: 'Change /m/ at the start of MATH to /p/.', targetWord: 'path', options: ['path', 'bath', 'pass', 'patch'] },
        { word: 'path', clue: 'Change /p/ at the start of PATH to /b/.', targetWord: 'bath', options: ['bath', 'bash', 'back', 'bat'] },
        { word: 'bath', clue: 'Change ending /th/ in BATH to /sh/.', targetWord: 'bash', options: ['bash', 'bush', 'cash', 'batch'] },
      ],
    }),
    wordChainItem({
      id: 'tac_chain_s5_blends', step: 5, skillCode: 'chain_blends', skillName: 'Consonant Blend Chain',
      prompt: 'Build the blend ladder from PLAN to CLIP.',
      guidedHint: 'Say BOTH consonants inside each opening blend cleanly.',
      chain: [
        { word: 'plan', clue: 'Change blend /pl/ at the start of PLAN to /cl/.', targetWord: 'clan', options: ['clan', 'clap', 'slam', 'glad'] },
        { word: 'clan', clue: 'Change ending /n/ in CLAN to /p/.', targetWord: 'clap', options: ['clap', 'clip', 'slap', 'flap'] },
        { word: 'clap', clue: 'Change short /a/ in CLAP to short /i/.', targetWord: 'clip', options: ['clip', 'clap', 'slip', 'flip'] },
      ],
    }),
    wordChainItem({
      id: 'tac_chain_s6_vce', step: 6, skillCode: 'chain_silent_e', skillName: 'Silent-e Word Chain',
      prompt: 'Climb the silent-e word ladder from CAPE to TIME.',
      guidedHint: 'Keep silent e at the end so every vowel says its long name.',
      chain: [
        { word: 'cape', clue: 'Change /k/ at the start of CAPE to /t/.', targetWord: 'tape', options: ['tape', 'tap', 'take', 'tame'] },
        { word: 'tape', clue: 'Change /p/ in TAPE to /m/.', targetWord: 'tame', options: ['tame', 'take', 'name', 'time'] },
        { word: 'tame', clue: 'Change long /a/ in TAME to long /i/.', targetWord: 'time', options: ['time', 'tim', 'tome', 'dime'] },
      ],
    }),
    wordChainItem({
      id: 'tac_chain_s7_teams', step: 7, skillCode: 'chain_vowel_teams', skillName: 'Vowel Team Word Chain',
      prompt: 'Climb the ai vowel-team ladder from RAIN to TAIL.',
      guidedHint: 'Keep the vowel team ai together saying long /a/.',
      chain: [
        { word: 'rain', clue: 'Change /r/ at the start of RAIN to /p/.', targetWord: 'pain', options: ['pain', 'pan', 'pail', 'main'] },
        { word: 'pain', clue: 'Change ending /n/ in PAIN to /l/.', targetWord: 'pail', options: ['pail', 'pal', 'paid', 'sail'] },
        { word: 'pail', clue: 'Change /p/ at the start of PAIL to /t/.', targetWord: 'tail', options: ['tail', 'tall', 'trail', 'mail'] },
      ],
    }),
    wordChainItem({
      id: 'tac_chain_s7_rctrl', step: 7, skillCode: 'chain_r_control', skillName: 'R-Controlled Word Chain',
      prompt: 'Climb the r-controlled ar ladder from PART to HARD.',
      guidedHint: 'Keep ar glued together saying /ar/.',
      chain: [
        { word: 'part', clue: 'Change /p/ at the start of PART to /k/ (spelled c).', targetWord: 'cart', options: ['cart', 'card', 'cat', 'tart'] },
        { word: 'cart', clue: 'Change ending /t/ in CART to /d/.', targetWord: 'card', options: ['card', 'car', 'cord', 'hard'] },
        { word: 'card', clue: 'Change /k/ at the start of CARD to /h/.', targetWord: 'hard', options: ['hard', 'herd', 'hand', 'harp'] },
      ],
    }),
    wordChainItem({
      id: 'tac_chain_s8_diphthong', step: 8, skillCode: 'chain_oi_oy', skillName: 'Diphthong Word Chain',
      prompt: 'Climb the oi ladder from BOIL to FOIL.',
      guidedHint: 'Team oi stays inside the middle of the word saying /oy/.',
      chain: [
        { word: 'boil', clue: 'Change /b/ at the start of BOIL to /k/ (spelled c).', targetWord: 'coil', options: ['coil', 'cool', 'coin', 'coal'] },
        { word: 'coil', clue: 'Change /k/ at the start of COIL to /s/.', targetWord: 'soil', options: ['soil', 'sail', 'spoil', 'foil'] },
        { word: 'soil', clue: 'Change /s/ at the start of SOIL to /f/.', targetWord: 'foil', options: ['foil', 'fall', 'fail', 'boil'] },
      ],
    }),
    wordChainItem({
      id: 'tac_chain_s8_softcg', step: 8, skillCode: 'chain_soft_c', skillName: 'Soft c Word Chain',
      prompt: 'Climb the soft-c word ladder from FACE to MICE.',
      guidedHint: 'Silent e makes c say soft /s/ AND makes the vowel say its long name.',
      chain: [
        { word: 'face', clue: 'Change /f/ at the start of FACE to /r/.', targetWord: 'race', options: ['race', 'rack', 'rice', 'lace'] },
        { word: 'race', clue: 'Change long /a/ in RACE to long /i/.', targetWord: 'rice', options: ['rice', 'rich', 'mice', 'rise'] },
        { word: 'rice', clue: 'Change /r/ at the start of RICE to /m/.', targetWord: 'mice', options: ['mice', 'miss', 'nice', 'mine'] },
      ],
    }),
  ];

  // 10 Sentence Cloze Builder items (Steps 3-10)
  var SENTENCE_CLOZE_ROWS = [
    [3, 'cloze_s3_pan', 'comprehension', 'We cooked warm pancakes in a flat ', ' on the stove.', 'pan', ['pin', 'pen', 'pun'], 'Check the middle short vowel and pick what cooks pancakes on a stove.'],
    [4, 'cloze_s4_shell', 'comprehension', 'Maya found a pink sea ', ' near the wet sand.', 'shell', ['ship', 'shut', 'chin'], 'Match the beach clue ("pink sea ___") with an opening /sh/ digraph and doubled ending.'],
    [5, 'cloze_s5_plant', 'comprehension', 'Water the small green ', ' so its leaves stay healthy.', 'plant', ['plan', 'plank', 'plate'], 'Use the garden clue ("leaves") and check BOTH opening and ending consonant blends.'],
    [6, 'cloze_s6_glide', 'comprehension', 'Sea gulls ', ' smoothly over the waves without flapping.', 'glide', ['glad', 'glid', 'grid'], 'Look for a silent-e long /i/ verb matching smooth motion without flapping.'],
    [7, 'cloze_s7_coast', 'comprehension', 'Lighthouses guide boats along the rocky ', ' at night.', 'coast', ['cost', 'coat', 'cast'], 'Look for the long /o/ vowel team naming the land along the ocean.'],
    [8, 'cloze_s8_bridge', 'comprehension', 'Buses cross the tall steel ', ' over the harbor.', 'bridge', ['bright', 'brim', 'bring'], 'Look for the short-vowel + -dge ending naming a structure spanning water.'],
    [9, 'cloze_s9_predict', 'vocabulary', 'Weather radars help forecasters ', ' tomorrow morning snow.', 'predict', ['prevent', 'protect', 'pretend'], 'Combine prefix pre- (before) + root dict (say) to match forecasting.'],
    [9, 'cloze_s9_rebuild', 'structural', 'Volunteers helped ', ' the wooden boardwalk after the tide.', 'rebuild', ['remove', 'remain', 'report'], 'Combine prefix re- (again) with a base verb meaning construct.'],
    [10, 'cloze_s10_evidence', 'comprehension', 'Strong reports cite clear ', ' directly from the experiment.', 'evidence', ['evening', 'envelope', 'elevator'], 'Look for the academic word built on root vid (see) meaning facts that support a claim.'],
    [10, 'cloze_s10_contrast', 'vocabulary', 'The chart helps readers ', ' winter rainfall with summer rainfall.', 'contrast', ['construct', 'contain', 'contact'], 'Pick the academic verb meaning compare how two things differ.'],
  ];

  function buildSentenceClozeItems() {
    return SENTENCE_CLOZE_ROWS.map(function (r) {
      return makeMcItem({
        id: 'tac_' + r[1],
        source: 'deep_tactile',
        itemType: 'sentence_cloze',
        step: r[0],
        strand: r[2],
        skillCode: r[1],
        skillName: 'Sentence Cloze Builder',
        targetWord: r[5],
        prompt: 'Tap the word tile that completes the sentence.',
        stimulus: r[3] + '_____' + r[4],
        sentenceBefore: r[3],
        sentenceAfter: r[4],
        correct: r[5],
        distractors: r[6],
        visualCue: 'Read the clues before and after the blank, then check each choice\'s spelling pattern.',
        guidedHint: r[7],
        workedExamples: [{ word: r[5], breakdown: r[3] + '[' + r[5] + ']' + r[4], cue: r[7] }],
        ruleTitle: 'Check Meaning and Spelling Together',
        ruleBody: r[7],
      });
    });
  }

  // 4 Step 1-2 Tactile Sound-Box & Pattern-Sort items (so Step 1 is no longer 0 tactile!)
  var STEP_1_2_TACTILE = [
    {
      id: 'tac_s1_sort_ms',
      source: 'deep_tactile',
      itemType: 'pattern_sort_2bin',
      step: 1,
      strand: 'phonological',
      skillCode: 'sort_initial_m_s',
      skillName: 'Sort Starting Sounds: /m/ vs /s/',
      targetWord: 'moon',
      prompt: 'Sort each word into its starting sound bucket: /m/ or /s/.',
      stimulus: '/m/ vs /s/',
      bins: ['Starts with /m/', 'Starts with /s/'],
      sortCards: [
        { word: 'moon', bin: 0 },
        { word: 'sun', bin: 1 },
        { word: 'map', bin: 0 },
        { word: 'sock', bin: 1 },
      ],
      choices: ['Sorted all 4', 'Need another try'],
      answer: 0,
      guidedChoices: ['Sorted all 4', 'Need another try'],
      guidedAnswer: 0,
      visualCue: 'Check the very first sound: /m/ hums with closed lips; /s/ hisses quietly.',
      guidedHint: 'Say the very first sound slowly before the vowel to sort each card.',
      microLesson: {
        ruleTitle: 'Listen to the First Sound',
        ruleBody: '/m/ hums with closed lips; /s/ hisses quietly through teeth.',
        workedExamples: [{ word: 'moon', breakdown: '[m] + oon', cue: 'Starts with /m/.' }],
        checkPrompt: 'Which bucket holds MOP?',
        checkStimulus: 'mop',
        checkChoices: ['Starts with /m/', 'Starts with /s/'],
        checkAnswer: 0,
      },
    },
    {
      id: 'tac_s1_sort_rhyme',
      source: 'deep_tactile',
      itemType: 'pattern_sort_2bin',
      step: 1,
      strand: 'phonological',
      skillCode: 'sort_rhyme_at_op',
      skillName: 'Sort Rhyming Families: -at vs -op',
      targetWord: 'cat',
      prompt: 'Sort each word into its rhyming family: -at or -op.',
      stimulus: '-at vs -op',
      bins: ['Rhymes with CAT (-at)', 'Rhymes with HOP (-op)'],
      sortCards: [
        { word: 'hat', bin: 0 },
        { word: 'mop', bin: 1 },
        { word: 'mat', bin: 0 },
        { word: 'top', bin: 1 },
      ],
      choices: ['Sorted all 4', 'Need another try'],
      answer: 0,
      guidedChoices: ['Sorted all 4', 'Need another try'],
      guidedAnswer: 0,
      visualCue: 'Ignore the first letter and check the ending chunk (-at vs -op).',
      guidedHint: 'Listen to the ending chunk of each word.',
      microLesson: {
        ruleTitle: 'Rhyming Words Share the Ending Chunk',
        ruleBody: 'Words in the -at family all end with /at/; -op words end with /op/.',
        workedExamples: [{ word: 'hat', breakdown: 'h + [at]', cue: 'Rhymes with cat.' }],
        checkPrompt: 'Which family does SAT belong to?',
        checkStimulus: 'sat',
        checkChoices: ['Rhymes with CAT (-at)', 'Rhymes with HOP (-op)'],
        checkAnswer: 0,
      },
    },
    {
      id: 'tac_s1_box_at',
      source: 'deep_tactile',
      itemType: 'sound_box_map',
      step: 1,
      strand: 'phonics',
      skillCode: 'box_vc_at',
      skillName: '2-Box Sound Map (at)',
      targetWord: 'at',
      prompt: 'Tap 2 sound tiles to map the word AT.',
      stimulus: '2 sound boxes',
      boxes: ['a', 't'],
      tileTray: ['a', 't', 's', 'm'],
      guidedTiles: ['a', 't', 's'],
      choices: ['a · t', 't · a'],
      answer: 0,
      guidedChoices: ['a · t', 't · a'],
      guidedAnswer: 0,
      visualCue: 'Listen left to right: 1 vowel sound in Box 1, 1 consonant sound in Box 2.',
      guidedHint: 'Put the first short vowel sound in Box 1 and the ending sound in Box 2.',
      microLesson: {
        ruleTitle: 'Map Sounds Left to Right',
        ruleBody: 'Put the first sound in Box 1 and the next sound in Box 2.',
        workedExamples: [{ word: 'at', breakdown: '[a] [t]', cue: 'Two sounds: /a/ then /t/.' }],
        checkPrompt: 'Which box order spells AT?',
        checkStimulus: 'at',
        checkChoices: ['[a] [t]', '[t] [a]'],
        checkAnswer: 0,
      },
    },
    {
      id: 'tac_s2_box_sun',
      source: 'deep_tactile',
      itemType: 'sound_box_map',
      step: 2,
      strand: 'phonics',
      skillCode: 'box_cvc_sun',
      skillName: '3-Box Sound Map (sun)',
      targetWord: 'sun',
      prompt: 'Tap 3 sound tiles to map the word SUN.',
      stimulus: '3 sound boxes',
      boxes: ['s', 'u', 'n'],
      tileTray: ['s', 'u', 'n', 'm', 'a'],
      guidedTiles: ['s', 'u', 'n', 'a'],
      choices: ['s · u · n', 's · a · n'],
      answer: 0,
      guidedChoices: ['s · u · n', 's · a · n'],
      guidedAnswer: 0,
      visualCue: 'Listen left to right: 1 sound per box (start consonant, short vowel, end consonant).',
      guidedHint: 'Stretch the spoken word slowly into 3 separate sounds from left to right.',
      microLesson: {
        ruleTitle: 'One Sound Per Box',
        ruleBody: 'Stretch the word into 3 sounds: /s/ in Box 1, short /u/ in Box 2, /n/ in Box 3.',
        workedExamples: [{ word: 'sun', breakdown: '[s] [u] [n]', cue: '3 boxes for 3 sounds.' }],
        checkPrompt: 'Which tile goes in the middle box of RUG?',
        checkStimulus: '[r] [?] [g]',
        checkChoices: ['u', 'a'],
        checkAnswer: 0,
      },
    },
  ];

  // ==================== 5. EXTRA CONNECTED-READING CAPSTONES (STEPS 1-2 + FORM B STEPS 3-10) ====================

  var EXTRA_CAPSTONES = {
    1: {
      step: 1,
      form: 'A',
      audioFirst: true,
      title: 'Sam and the Sun Hat (Listening Story)',
      passage: 'Sam sat on a soft mat in the sun. A red hat sat next to Sam. Sam put on the red hat and smiled at his pup.',
      questions: [
        { prompt: 'Where did Sam sit?', choices: ['On a soft mat', 'In a tall tree', 'On a wet boat'], answer: 0 },
        { prompt: 'Which word from the story rhymes with MAT?', choices: ['hat', 'pup', 'red'], answer: 0 },
      ],
    },
    2: {
      step: 2,
      form: 'A',
      audioFirst: true,
      title: 'The Red Fox and the Log (Listening Story)',
      passage: 'A red fox ran up a hill and hid by a big log. A bug sat on top of the log. The fox had a nap in the sun.',
      questions: [
        { prompt: 'Where did the fox hide?', choices: ['By a big log', 'In a deep pond', 'Inside a red tent'], answer: 0 },
        { prompt: 'Which word in the story has 3 sounds: /b/ /u/ /g/?', choices: ['bug', 'log', 'nap'], answer: 0 },
      ],
    },
    '3B': {
      step: 3, form: 'B', title: 'Ben and the Mud Hut',
      passage: 'Ben dug in wet mud by the shed. His pup Gus ran up and sat in the mud. Ben got a mop and a big tub to wash Gus.',
      questions: [
        { prompt: 'Why did Ben get a big tub?', choices: ['To wash his muddy pup Gus', 'To cook lunch', 'To hide his cap'], answer: 0 },
        { prompt: 'Which word from the story has short /u/?', choices: ['tub', 'wet', 'sat'], answer: 0 },
      ],
    },
    '4B': {
      step: 4, form: 'B', title: 'Beth at the Fish Shop',
      passage: 'Beth went with Mom to the fresh fish shop by the dock. A white gull sat on a thin wooden post and watched the ships.',
      questions: [
        { prompt: 'Where was the shop Beth visited?', choices: ['By the dock', 'On a steep hill', 'Inside a barn'], answer: 0 },
        { prompt: 'Which word from the story starts with digraph /sh/?', choices: ['shop', 'thin', 'dock'], answer: 0 },
      ],
    },
    '5B': {
      step: 5, form: 'B', title: 'The Crisp Camp Track',
      passage: 'Grant packed a lamp and a warm vest for camp. On the crisp flat track, his club saw frog prints in the soft bank.',
      questions: [
        { prompt: 'What did the club see in the soft bank?', choices: ['Frog prints', 'Lost keys', 'Red shells'], answer: 0 },
        { prompt: 'Which word has a blend at BOTH the start and end?', choices: ['crisp', 'lamp', 'frog'], answer: 0 },
      ],
    },
    '6B': {
      step: 6, form: 'B', title: 'Kites by the Lake',
      passage: 'Dave and June rode bikes down the wide lane to the lake. A fine breeze made their lime kite rise high above the pine trees.',
      questions: [
        { prompt: 'What made the lime kite rise high?', choices: ['A fine breeze by the lake', 'A long string from a boat', 'A loud storm'], answer: 0 },
        { prompt: 'Which word uses silent e to make long /i/?', choices: ['pine', 'lane', 'rode'], answer: 0 },
      ],
    },
    '7B': {
      step: 7, form: 'B', title: 'The Boat on the Coast',
      passage: 'On a clear morning, Captain Pearl steered her wooden boat past the steep rocky coast. Seals slept in bright sunbeams near the harbor.',
      questions: [
        { prompt: 'Where were the seals sleeping?', choices: ['In sunbeams near the harbor', 'Inside the wooden boat', 'Under the lighthouse stairs'], answer: 0 },
        { prompt: 'Which word has an r-controlled /ar/ sound?', choices: ['harbor', 'boat', 'seals'], answer: 0 },
      ],
    },
    '8B': {
      step: 8, form: 'B', title: 'A Quiet Science Bridge',
      passage: 'Our class walked across the gentle arch bridge to sketch birds in the marsh. A giant osprey knew how to swoop silently over the water.',
      questions: [
        { prompt: 'Why did the class cross the arch bridge?', choices: ['To sketch birds in the marsh', 'To collect seashells', 'To race bicycles'], answer: 0 },
        { prompt: 'Which word begins with a silent letter?', choices: ['knew', 'bridge', 'gentle'], answer: 0 },
      ],
    },
    '9B': {
      step: 9, form: 'B', title: 'The Community Rain Garden',
      passage: 'Volunteers gathered native pebbles and maple mulch to build a sturdy rain garden. The basin captures runoff before it reaches the harbor.',
      questions: [
        { prompt: 'What job does the rain garden perform?', choices: ['It captures runoff before it reaches the harbor.', 'It blocks winter wind from classrooms.', 'It dries out wet pebbles.'], answer: 0 },
        { prompt: 'Which word ends in a Consonant-le syllable?', choices: ['maple', 'garden', 'harbor'], answer: 0 },
      ],
    },
    '10B': {
      step: 10, form: 'B', title: 'Portable Harbor Sensors',
      passage: 'Students inspected portable water sensors anchored beside the pier. Because readings were predictable across tides, researchers could reconstruct daily salinity shifts.',
      questions: [
        { prompt: 'What does RECONSTRUCT mean in this passage?', choices: ['Build a model of something again from clues', 'Cancel a scientific study', 'Sink equipment under the pier'], answer: 0 },
        { prompt: 'Which word contains the root PORT meaning carry?', choices: ['portable', 'predictable', 'inspected'], answer: 0 },
      ],
    },
  };

  // ==================== 6. LIVE ADAPTERS FOR PACKETS GRAMMAR & COMPREHENSION BANKS ====================

  var ELEM_GRAMMAR_STEP_MAP = {
    6: { gram_elem_complete: true, gram_elem_parts_action: true },
    7: { gram_elem_compound: true, gram_elem_subord: true },
    8: { gram_elem_dialogue: true, gram_elem_tense_agree: true, gram_elem_editing_polish: true },
  };

  function generateFromGrammarBank(grammarBank, step, options) {
    var opts = options || {};
    var s = Math.round(Number(step) || 9);
    if (!grammarBank || !Array.isArray(grammarBank.UNITS) || s < 6 || s > (opts.zone ? 16 : 10)) return [];
    var units = [];
    if (opts.zone) {
      var wantZones = Array.isArray(opts.zone) ? opts.zone : [opts.zone];
      units = grammarBank.UNITS.filter(function (u) {
        return u && wantZones.indexOf(u.zone) >= 0;
      });
    } else if (s >= 6 && s <= 8) {
      var stepMap = ELEM_GRAMMAR_STEP_MAP[s] || {};
      var allElem = grammarBank.UNITS.filter(function (u) { return u && u.zone === 'elem'; });
      units = allElem.filter(function (u) {
        if (stepMap[u.id]) return true;
        // Fallback: any additional elem unit not in the explicit map routes to Step 8
        return s === 8 && !ELEM_GRAMMAR_STEP_MAP[6][u.id] && !ELEM_GRAMMAR_STEP_MAP[7][u.id];
      });
    } else if (s === 9) {
      units = grammarBank.UNITS.filter(function (u) {
        return u && (u.zone === 'bridge' || u.zone === 'builder');
      });
    } else {
      units = grammarBank.UNITS.filter(function (u) {
        return u && (u.zone === 'advanced' || u.zone === 'stretch');
      });
    }
    if (!units.length) return [];

    var raw = [];
    units.forEach(function (u) {
      (u.items || []).forEach(function (it) {
        if (!it || !it.id) return;
        if (it.type === 'gram_clause_build' && Array.isArray(it.options) && it.options.length >= 3 && Array.isArray(it.validAnswers) && it.validAnswers.length) {
          var right = it.validAnswers[0];
          var wrong = it.options.filter(function (o) { return o !== right; });
          if (wrong.length >= 2) {
            raw.push(makeMcItem({
              id: 'gram_cloze_' + it.id,
              source: 'grammar_bank',
              itemType: 'sentence_cloze',
              step: s,
              strand: 'structural',
              skillCode: 'syntax_' + String(u.id || 'clause'),
              skillName: u.skillLabel || u.title || 'Academic Syntax',
              targetWord: right,
              prompt: it.prompt || 'Choose the word or phrase that completes the sentence clearly.',
              stimulus: (it.sentenceBefore || '') + '_____' + (it.sentenceAfter || ''),
              sentenceBefore: it.sentenceBefore || '',
              sentenceAfter: it.sentenceAfter || '',
              correct: right,
              distractors: wrong,
              visualCue: it.ruleTitle || u.skillLabel || 'Check how the word functions inside the clause.',
              guidedHint: it.anchorCue || u.ruleSummary || 'Read the whole sentence aloud to check clarity.',
              workedExamples: [{ word: right, breakdown: (it.sentenceBefore || '') + '[' + right + ']' + (it.sentenceAfter || ''), cue: it.anchorCue || u.ruleSummary || 'Check clause fit.' }],
              ruleTitle: it.ruleTitle || u.skillLabel || 'Academic Sentence Structure',
              ruleBody: it.ruleBody || u.ruleSummary || 'Check how the word functions inside the clause.',
            }));
          }
        } else if (it.type === 'gram_choice' && Array.isArray(it.choices) && it.choices.length >= 3 && typeof it.answerIndex === 'number') {
          var corr = it.choices[it.answerIndex];
          var d = it.choices.filter(function (_, i) { return i !== it.answerIndex; });
          if (corr && d.length >= 2) {
            raw.push(makeMcItem({
              id: 'gram_mc_' + it.id,
              source: 'grammar_bank',
              itemType: 'mc',
              step: s,
              strand: 'structural',
              skillCode: 'syntax_' + String(u.id || 'choice'),
              skillName: u.skillLabel || u.title || 'Academic Syntax',
              targetWord: '',
              prompt: it.prompt || 'Choose the best sentence structure.',
              stimulus: it.original || it.prompt || '',
              correct: corr,
              distractors: d,
              visualCue: it.ruleTitle || u.skillLabel || 'Sentence Structure',
              guidedHint: it.anchorCue || u.ruleSummary || 'Check subject, verb, and modifier roles.',
              ruleTitle: it.ruleTitle || u.skillLabel || 'Academic Syntax Rule',
              ruleBody: it.ruleBody || u.ruleSummary || 'Match each word form to its job in the sentence.',
            }));
          }
        } else if (it.type === 'gram_spot' && Array.isArray(it.segments) && Array.isArray(it.fixChoices) && typeof it.correctFixIndex === 'number') {
          var fixRight = it.fixChoices[it.correctFixIndex];
          var fixWrong = it.fixChoices.filter(function (_, i) { return i !== it.correctFixIndex; });
          var idx = Number(it.errorIndex);
          if (fixRight && fixWrong.length >= 2 && idx >= 0 && idx < it.segments.length) {
            var before = it.segments.slice(0, idx).join(' ') + (idx > 0 ? ' ' : '');
            var after = (idx < it.segments.length - 1 ? ' ' : '') + it.segments.slice(idx + 1).join(' ');
            raw.push(makeMcItem({
              id: 'gram_spot_' + it.id,
              source: 'grammar_bank',
              itemType: 'sentence_cloze',
              step: s,
              strand: 'structural',
              skillCode: 'syntax_edit_' + String(u.id || 'spot'),
              skillName: (u.skillLabel || 'Sentence Edit'),
              targetWord: fixRight,
              prompt: 'Replace "' + it.segments[idx] + '" with the clearest form.',
              stimulus: before + '_____' + after,
              sentenceBefore: before,
              sentenceAfter: after,
              correct: fixRight,
              distractors: fixWrong,
              visualCue: 'Check the highlighted wording ("' + it.segments[idx] + '") against the rest of the sentence.',
              guidedHint: it.anchorCue || u.ruleSummary || 'Check tense, agreement, and modifier form.',
              workedExamples: [{ word: fixRight, breakdown: it.segments[idx] + ' -> ' + fixRight, cue: it.anchorCue || u.ruleSummary || 'Check form.' }],
              ruleTitle: it.ruleTitle || 'Repair Sentence Clarity',
              ruleBody: it.ruleBody || u.ruleSummary || 'Choose the form that matches the sentence.',
            }));
          }
        }
      });
    });

    var limit = Math.max(1, Math.min(200, Number(opts.limit) || 18));
    return shuffle(raw, String(opts.seed || 'gram') + ':s' + s).slice(0, limit);
  }

  function generateFromCompBank(compBank, step, options) {
    var opts = options || {};
    var s = Math.round(Number(step) || 9);
    if (!compBank || !Array.isArray(compBank.PASSAGES) || s < 6 || s > (opts.zone ? 16 : 10)) return [];
    var passages = [];
    if (opts.zone) {
      var wantCompZones = Array.isArray(opts.zone) ? opts.zone : [opts.zone];
      passages = compBank.PASSAGES.filter(function (p) { return p && wantCompZones.indexOf(p.zone) >= 0; });
    } else if (s >= 6 && s <= 8) {
      var elem23 = compBank.PASSAGES.filter(function (p) { return p && p.zone === 'elem_23'; });
      var elem45 = compBank.PASSAGES.filter(function (p) { return p && p.zone === 'elem_45'; });
      if (s === 6) passages = elem23.slice(0, 8);
      else if (s === 7) passages = elem23.slice(8).concat(elem45.slice(0, 4));
      else passages = elem45.slice(4);
    } else if (s === 9) {
      passages = compBank.PASSAGES.filter(function (p) { return p && (p.zone === 'hilo' || p.zone === 'ms'); });
    } else {
      passages = compBank.PASSAGES.filter(function (p) { return p && p.zone === 'hs'; });
    }
    if (!passages.length) return [];

    var raw = [];
    passages.forEach(function (p) {
      // A summary cannot support a question about a specific paragraph.
      // Resolve the source text, including paired texts and Maze passages.
      var resolved = typeof compBank.resolvePassage === 'function' ? compBank.resolvePassage(p) : p;
      if (!resolved || !Array.isArray(resolved.paragraphs) || !resolved.paragraphs.length) return;
      (p.items || []).forEach(function (q) {
        if (!q || q.kind !== 'mc' || !Array.isArray(q.choices) || q.choices.length < 3 || typeof q.answerIndex !== 'number') return;
        var corr = q.choices[q.answerIndex];
        var wrong = q.choices.filter(function (_, i) { return i !== q.answerIndex; });
        if (!corr || wrong.length < 2) return;
        raw.push(makeMcItem({
          id: 'comp_bank_' + p.id + '_' + q.id,
          source: 'comp_passages',
          itemType: 'mc',
          step: s,
          strand: 'comprehension',
          skillCode: q.skill || 'comp_main_idea',
          skillName: q.skillLabel || 'Reading Comprehension',
          targetWord: '',
          prompt: q.prompt,
          stimulus: p.title,
          passage: {
            id: p.id, title: p.title, paragraphs: resolved.paragraphs,
            sources: resolved.paragraphSources || [],
            evidenceParagraph: q.evidenceParagraph, evidenceSentence: q.evidenceSentence,
          },
          correct: corr,
          distractors: wrong,
          visualCue: q.skillLabel || 'Comprehension Focus',
          guidedHint: q.strategyCue || 'Read the marked paragraph again. Which words support your choice?',
          ruleTitle: q.skillLabel || 'Comprehension Strategy',
          ruleBody: q.workedExplanation || q.strategyCue || 'Match the answer directly to text evidence.',
        }));
      });
    });

    var limit = Math.max(1, Math.min(200, Number(opts.limit) || 12));
    return shuffle(raw, String(opts.seed || 'comp') + ':s' + s).slice(0, limit);
  }

  // ==================== 7. EXPANDED STEPS 3-7 COMPREHENSION POOL (20 ITEMS, 4/STEP) ====================
  // Ensures every step 3-7 has >= 7 unique Comprehension items so strictUnitGates can never hard-lock same-day.
  // Tuple: [id, step, skillCode, skillName, targetWord, prompt, stimulus, correct, distractors[3], visualCue, guidedHint, ruleTitle, ruleBody, checkPrompt, checkStimulus, checkChoices[2]]
  var STEP_3_7_COMP_ROWS = [
    // Step 3 (Short-vowel CVC comprehension: detail, sequence, cause, main idea)
    ['comp_s3_1', 3, 'comp_s3_detail', 'Key detail', 'mat',
      'What did Pip put inside the red bag?',
      'Pip packed a tin cup and a warm bun in a red bag. Then Pip sat on a flat mat by the sun.',
      'A tin cup and a warm bun', ['A big wet log', 'A tan pup and a mop', 'A blue cap and a pan'],
      'Look back at sentence 1 to check what went inside the bag.',
      'Re-read the opening sentence right after the word "packed".',
      'Point Back to Exact Details', 'Return to the sentence with the matching action word to verify the exact items.',
      'What did Max drop into the wooden box?', 'Max put a small peg and a red pen into the wooden box.', ['A peg and a pen', 'A wet mop']],
    ['comp_s3_2', 3, 'comp_s3_sequence', 'Story order', 'tub',
      'What did Gus do LAST in this short story?',
      'Gus dug a pit in the mud. Next, Ben filled a big tub. Last, Gus hopped in for a warm wash.',
      'He hopped into the tub for a wash.', ['He dug a pit in the mud.', 'He ran into a red van.', 'He took a nap on a rug.'],
      'Find the order word "Last" at the end of the story.',
      'Check the final sentence right after the signal word "Last".',
      'Track Order Words', 'Order words like Next and Last map the exact step-by-step sequence of events.',
      'What happened FIRST in this note?', 'First, Jen fed the hen. Next, she shut the pen gate.', ['Jen fed the hen.', 'Jen shut the gate.']],
    ['comp_s3_3', 3, 'comp_s3_cause', 'Simple cause and effect', 'fan',
      'Why did Mom plug in the fan?',
      'The sun made the small den very hot. Mom plugged in a box fan so the den felt cool.',
      'Because the den grew very hot', ['Because a bug bit the cat', 'Because the lamp went dim', 'Because rain hit the rug'],
      'Look at sentence 1 to find the problem that made Mom act.',
      'Connect the problem in sentence 1 to the fix in sentence 2.',
      'Link Problem to Action', 'Ask what happened right before a character made a choice to find the cause.',
      'Why did Sam grab a mop?', 'A full jug tipped and spilled on the rug. Sam ran to get a mop.', ['A jug spilled on the rug.', 'The sun came out.']],
    ['comp_s3_4', 3, 'comp_s3_main_idea', 'Main idea', 'pup',
      'What is this short paragraph mostly about?',
      'Dot has a small tan pup. Dot fills his dish, walks him past the pond, and rubs his fur dry when he gets wet.',
      'How Dot takes care of her pup', ['How to build a wooden hut', 'A trip on a fast bus', 'Baking buns in a hot pan'],
      'Ask what single job connects feeding, walking, and drying.',
      'Look for the big idea that covers ALL three actions Dot does.',
      'Unite All Details into One Big Idea', 'A main idea covers every action in the paragraph rather than just one detail.',
      'What is this note mostly about?', 'Ben sweeps the deck, sets the mats, and wipes the tin cups.', ['Ben cleans up the deck.', 'Ben rides a red bus.']],

    // Step 4 (Digraphs & doubled endings comprehension)
    ['comp_s4_1', 4, 'comp_s4_detail', 'Key detail', 'shell',
      'Where did Chad place the shiny pink shell?',
      'Chad spotted a shiny pink shell beside a flat dock. He rinsed the sand off and set it on a wood shelf inside his shed.',
      'On a wood shelf inside his shed', ['Inside a mesh fishing net', 'On top of a brass bell', 'Under the damp moss'],
      'Check the final sentence to see where Chad put the shell.',
      'Read past the rinsing step to find the exact resting place.',
      'Follow the Action to the End', 'Read every step in order so you do not mix up where an item was found and where it was stored.',
      'Where did Beth store her sketch pad?', 'Beth drew a fish by the brook and tucked her pad inside a cloth pack.', ['Inside a cloth pack', 'On a wet rock']],
    ['comp_s4_2', 4, 'comp_s4_cause', 'Cause and effect', 'bell',
      'Why did the shoppers hurry inside the fish shop?',
      'A chill wind blew thick mist across the dock. Because the chill wind stung their cheeks, the shoppers stepped into the warm shop.',
      'Because the chill wind stung their cheeks', ['Because the brass bell broke', 'Because a duck ran past them', 'Because the path was closed'],
      'Spot the cause word "Because" in sentence 2.',
      'Look directly after "Because" to see what pushed the shoppers inside.',
      'Spot Cause Words in Text', 'The word "because" points directly to the reason behind a character\'s action.',
      'Why did Josh shut the shed latch?', 'Because a gust rattled the door, Josh pushed the latch shut.', ['A gust rattled the door.', 'The shop ran out of fish.']],
    ['comp_s4_3', 4, 'comp_s4_sequence', 'Story sequence', 'dish',
      'What happened RIGHT AFTER Tess washed the fresh radishes?',
      'First, Tess picked fresh radishes along the path. Next, she washed the dirt off in a dish. Then she chopped them for lunch.',
      'She chopped them for lunch.', ['She planted seeds by the hill.', 'She rang the porch bell.', 'She packed her backpack.'],
      'Find the washing step, then read the very next sentence.',
      'Check what follows the word "Then" right after washing.',
      'Check What Follows Each Step', 'Locate the exact event named in the question, then look immediately after it.',
      'What did Ben do RIGHT AFTER ringing the bell?', 'Ben rang the brass bell. Next, he waved to the deck crew.', ['He waved to the deck crew.', 'He washed a dish.']],
    ['comp_s4_4', 4, 'comp_s4_inference', 'Simple inference', 'moss',
      'What can you infer about the rock path by Pebble Brook?',
      'Thick wet moss covered the smooth stones beside Pebble Brook. Beth walked slowly and held onto a low branch with each step.',
      'The wet stones were slippery to walk on.', ['The brook had dried up completely.', 'Beth was racing to catch a ship.', 'The sun had baked the moss dry.'],
      'Put two clues together: "thick wet moss" + "walked slowly and held onto a branch".',
      'Ask why someone needs to move slowly and hold a branch on wet moss.',
      'Connect Two Clues for an Inference', 'Combine setting clues with how a character moves to figure out what is unstated.',
      'What can you infer about the soup?', 'Chad blew softly on his spoon and waited a minute before taking a sip.', ['The soup was very hot.', 'The soup was frozen solid.']],

    // Step 5 (Consonant blends comprehension)
    ['comp_s5_1', 5, 'comp_s5_detail', 'Key detail', 'tent',
      'What did Grant check before setting up the camp tent?',
      'Before pitching the green tent on Pine Ridge, Grant checked the flat ground for sharp sticks and damp spots.',
      'He checked the ground for sharp sticks and damp spots.', ['He counted frogs across the pond.', 'He painted stripes on the flagpole.', 'He hung snacks from a tree stump.'],
      'Re-read the opening sentence to see what Grant looked for first.',
      'Look right after the words "Grant checked" for the exact items.',
      'Match Question Words to Text Phrases', 'Scan for the key action verb in the question ("checked") to pinpoint the detail.',
      'What did Lin pack inside the front pocket?', 'Lin slipped a small compass and trail map into the front pocket.', ['A compass and trail map', 'A brass bell and mop']],
    ['comp_s5_2', 5, 'comp_s5_main_idea', 'Main idea', 'fern',
      'What is this short nature note mostly about?',
      'Forest ferns grow well in damp, shady spots under tall pines. Their wide fronds catch soft light while their roots help hold loose soil in place.',
      'Where ferns grow and how their parts help them thrive', ['How to build a camp stove on a ridge', 'Why frogs swim faster than fish', 'How to mend a torn tent strap'],
      'Find the one topic connecting location, fronds, and roots.',
      'Choose the statement that covers BOTH sentences instead of inventing outside topics.',
      'Connect Every Sentence to One Topic', 'The best main idea brings together the setting and functions described across all sentences.',
      'What is this note mostly about?', 'Tree frogs have sticky pads on their toes that help them grip wet bark and climb high stems.', ['How tree frogs grip and climb', 'Where to pitch a tent']],
    ['comp_s5_3', 5, 'comp_s5_sequence', 'Event order', 'lamp',
      'Which step came SECOND while preparing camp?',
      'First, Lin swept twigs off the flat bank. Next, Grant snapped the tent poles into place. Finally, they hung a small lamp inside.',
      'Snapping the tent poles into place', ['Sweeping twigs off the bank', 'Hanging the small lamp inside', 'Walking back to the bus'],
      'Match the order words: First (1), Next (2), Finally (3).',
      'Look at the sentence starting with "Next" to find step two.',
      'Use Order Signals to Number Events', 'First, Next, and Finally clearly mark steps 1, 2, and 3 in procedural text.',
      'Which step comes LAST in planting seeds?', 'First, press a small hole in damp soil. Next, drop in two seeds. Last, mist with water.', ['Mist the soil with water.', 'Press a small hole in soil.']],
    ['comp_s5_4', 5, 'comp_s5_inference', 'Simple inference', 'crisp',
      'What season is most likely starting in this passage?',
      'A crisp breeze shook dry red leaves off the oak trees. Geese flew south in a long V while campers zipped up thick wool vests.',
      'Autumn (fall)', ['Mid-summer', 'A warm spring morning', 'A tropical rainstorm'],
      'Combine three clues: crisp breeze + red leaves falling + geese flying south.',
      'Think about which season brings falling red leaves and geese heading south.',
      'Combine Multiple Setting Clues', 'Authors show the season through weather, wildlife, and clothing clues.',
      'What time of day is it in this scene?', 'Long orange shadows stretched across the grass as bats flitted out and porch lamps flicked on.', ['Dusk (early evening)', 'High noon']],

    // Step 6 (Silent-e long vowels comprehension)
    ['comp_s6_1', 6, 'comp_s6_cause', 'Cause and effect', 'frame',
      'Why did Kate tape thin pine strips across the back of her kite?',
      'Kate noticed her paper kite bent whenever a strong gust rose. She taped two light pine strips across the back so the frame stayed wide and steady.',
      'So the kite frame stayed wide and steady in strong gusts', ['Because she ran out of bright string', 'To make the kite sink into the lake', 'Because she wanted to trade bikes with Luke'],
      'Look at the second sentence after the word "so" to find her purpose.',
      'Connect the bending problem in sentence 1 to the strengthening fix in sentence 2.',
      'Trace Problem to Design Fix', 'Notice words like "so" and "in order to" that explain why someone improved a design.',
      'Why did Dave add reflective tape to his bike frame?', 'Dave taped bright silver strips on his bike frame so drivers could spot him at dusk.', ['So drivers could spot him at dusk', 'To make the tires spin faster']],
    ['comp_s6_2', 6, 'comp_s6_compare', 'Compare details', 'lake',
      'How did the morning bike ride DIFFER from the ride home?',
      'At nine, June and Dave biked down the smooth lane beside the lake with a cool breeze at their backs. On the ride home at noon, they pedaled uphill into a warm headwind.',
      'The morning ride had a cool tailwind on a smooth lane, while the ride home went uphill into a warm headwind.',
      ['They rode bikes in the morning and took a bus home.', 'The lake was frozen in the morning and melted by noon.', 'Both rides went downhill in cool shade.'],
      'Compare sentence 1 (at nine) directly against sentence 2 (at noon).',
      'Check how wind direction, temperature, and slope changed between nine and noon.',
      'Compare Two Moments Side by Side', 'Line up matching details (wind, slope, temperature) from sentence 1 and sentence 2.',
      'How do the two trails differ?', 'The pine trail stays flat and shaded, while the stone ridge climbs steeply in full sun.', ['One is flat and shaded; the other is steep and sunny.', 'Both trails cross the same lake.']],
    ['comp_s6_3', 6, 'comp_s6_detail', 'Supporting detail', 'vine',
      'Which detail shows the garden gate was old?',
      'A thick green vine wrapped around the wooden gate, and its iron latch was worn smooth from decades of hands opening it.',
      'Its iron latch was worn smooth from decades of hands.', ['A bright kite floated above the yard.', 'Fresh paint shone on the new fence.', 'The gate stood beside a stone path.'],
      'Look for a clue directly linked to time passing ("decades").',
      'Check which detail proves many years had gone by.',
      'Match the Detail to the Exact Trait', 'Choose the detail that directly proves age rather than just describing appearance.',
      'Which detail shows the trail is popular?', 'Deep footprints packed the dirt lane flat from hundreds of hikers each week.', ['Footprints packed the dirt from hundreds of hikers.', 'Tall pines lined both sides.']],
    ['comp_s6_4', 6, 'comp_s6_inference', 'Character inference', 'note',
      'What can you infer about how Maya prepared for her music recital?',
      'Maya practiced her flute scales every evening for six weeks and taped a calm reminder note to her music stand. When she stepped onto the stage, her hands stayed steady.',
      'Her steady daily practice helped her feel prepared and calm on stage.',
      ['She borrowed a flute five minutes before walking on stage.', 'She forgot how to read the notes on her stand.', 'She decided not to play at the recital.'],
      'Link six weeks of daily practice to her steady hands on stage.',
      'Ask what connection links her preparation habits to her calm stage presence.',
      'Connect Habits to Outcomes', 'Look at the actions a character repeats over time to infer why the outcome happened.',
      'What can you infer about Leo\'s garden?', 'Leo checked the soil each morning, pulled weeds, and watered dry roots. By July, tall vines held dozens of ripe tomatoes.', ['Careful daily care helped his plants thrive.', 'Tomatoes grew overnight without water.']],

    // Step 7 (Vowel teams & r-controlled comprehension)
    ['comp_s7_1', 7, 'comp_s7_main_idea', 'Main idea', 'harbor',
      'What is the main idea of this coastal report?',
      'Stone breakwaters stretch across the harbor mouth to calm steep ocean waves. Inside the sheltered bay, fishing boats can tie up at wooden piers even during autumn storms.',
      'Breakwaters block steep waves so boats can moor in calm harbor water.',
      ['Wooden piers are painted every spring.', 'Autumn storms never reach coastal towns.', 'Fishing boats prefer sailing in steep waves.'],
      'Combine what breakwaters do (sentence 1) with how boats benefit (sentence 2).',
      'Pick the statement that connects the stone wall to the sheltered bay.',
      'Link Structure to Function for Main Idea', 'When a passage describes a structure and its result, unite both in the main idea.',
      'What is this short report mostly about?', 'Lighthouses flash timed beams across rocky reefs so ship crews can steer clear of shallow ledges at night.', ['Lighthouse beams help ships avoid rocky ledges.', 'Reefs grow taller during winter.']],
    ['comp_s7_2', 7, 'comp_s7_compare', 'Compare and contrast', 'marsh',
      'How do salt marshes and sandy beaches respond differently to storm waves?',
      'During heavy coastal storms, open sandy beaches often lose wide strips of loose sand to crashing surf. Salt marshes, however, trap silt inside dense cordgrass roots that slow waves before they reach shore roads.',
      'Beaches lose loose sand easily, whereas salt marsh roots slow waves and hold silt in place.',
      ['Both beaches and marshes wash away completely in every storm.', 'Sandy beaches grow dense cordgrass across highway lanes.', 'Salt marshes create louder surf than open beaches.'],
      'Spot the contrast word "however" separating sentence 1 from sentence 2.',
      'Compare what happens to loose sand versus cordgrass roots during storm surf.',
      'Use Contrast Signals (However, Whereas)', 'Track what each sentence says about the two habitats on either side of "however".',
      'How do two bird beaks differ here?', 'Herons use long pointed bills to spear fish, while sparrows use short sturdy beaks to crack seeds.', ['Each bill shape fits a different food source.', 'Both birds crack seeds with long spears.']],
    ['comp_s7_3', 7, 'comp_s7_inference', 'Text inference', 'orchard',
      'What can a reader reasonably infer about the apple orchard team?',
      'Before frost hit the northern ridge, orchard workers checked weather charts at dawn, wheeled out tall ladders, and filled forty wooden crates before sunset.',
      'They hurried to harvest the ripe apples before freezing temperatures could damage the crop.',
      ['They wanted to leave the apples on the branches until snow fell.', 'They forgot to check the forecast before climbing ladders.', 'The ladders were too short to reach any branches.'],
      'Connect "Before frost hit" with filling forty crates "before sunset".',
      'Ask why workers rushed to pick forty crates ahead of a frost.',
      'Infer Goals from Timing Clues', 'When people act urgently right before a weather event, infer what they are protecting.',
      'What can you infer about the ferry crew?', 'Seeing dark squalls build on the radar, the captain sounded the horn early and cleared the pier ten minutes ahead of schedule.', ['The crew left early to reach shelter before the storm arrived.', 'The radar stopped working at noon.']],
    ['comp_s7_4', 7, 'comp_s7_evidence', 'Supporting evidence', 'fern',
      'Which detail best supports the claim that vernal pools are temporary habitats?',
      'Woodland vernal pools fill with melted snow and spring rain in April. Frogs and salamanders lay eggs in the fish-free water before warm summer sun dries the shallow basins completely by August.',
      'Warm summer sun dries the shallow basins completely by August.',
      ['Woodland pools sit beneath tall oak and maple trees.', 'Frogs and salamanders visit the pools in April.', 'Spring rain sounds soft on forest leaves.'],
      'Look for the exact fact proving the pools do not last all year.',
      'Match the word "temporary" (lasting only a limited time) to the sentence about August.',
      'Pick Evidence That Proves the Exact Claim', 'Check which detail proves the specific word in the claim ("temporary"), not just a true background detail.',
      'Which detail proves a barn owl hunts silently?', 'Soft fringed wing feathers muffle airflow so barn owls swoop over fields without making a rustle.', ['Fringed feathers muffle airflow during flight.', 'Barn owls nest inside old wooden barns.']],
  ];

  // ==================== 8. EXPANDED STEPS 8-10 COMPREHENSION POOL (12 ITEMS, 4/STEP) ====================
  // Covers detail, compare/contrast, inference, and evidence across Steps 8-10 with fresh transfer checks.
  var STEP_8_10_COMP_ROWS = [
    // Step 8 (Complex patterns comprehension: detail, compare/contrast, inference, evidence)
    ['comp_s8_1', 8, 'comp_s8_detail', 'Key detail', 'bridge',
      'Why did town engineers add steel plates beneath the wooden footbridge?',
      'Heavy spring meltwater rattled the old wooden footbridge beside Elm Creek. Engineers bolted wide steel plates beneath the oak beams so the crossing stayed steady for walkers and bicycles.',
      'To keep the crossing steady for walkers and bicycles',
      ['To paint the creek railings bright silver', 'To block spring meltwater from entering Elm Creek', 'To turn the footbridge into a highway lane'],
      'Look at the second sentence right after the word "so" to verify the goal.',
      'Connect the rattling problem in sentence 1 to the repair purpose in sentence 2.',
      'Verify Specific Cause-and-Purpose Details', 'Signal words like "so" point directly to the purpose behind an action in informational text.',
      'Why did the shop owner hang thick wool curtains inside the doorway?',
      'Cold winter drafts rushed through the front entrance every time customers opened the door. The owner hung heavy wool curtains inside the frame so the lobby stayed warm.',
      ['To keep the lobby warm when the door opened', 'To block bright summer sunlight from windows']],
    ['comp_s8_2', 8, 'comp_s8_compare', 'Compare and contrast', 'compass',
      'How do a magnetic compass and a sundial differ in this passage?',
      'A magnetic compass points north even beneath dense clouds or forest shade. In contrast, a garden sundial needs direct sunlight to cast a shadow that shows the hour of day.',
      'A compass works in clouds or shade, whereas a sundial requires direct sunlight.',
      ['Both instruments need direct afternoon sun to function.', 'A sundial points north under clouds, while a compass tells the hour.', 'Neither tool can be used outdoors near trees.'],
      'Spot the contrast signal "In contrast" separating the two tools.',
      'Line up what sentence 1 says about clouds against what sentence 2 says about direct sunlight.',
      'Compare Two Subjects Across a Contrast Signal', 'Phrases like "In contrast" highlight the exact condition where two subjects behave differently.',
      'How do deciduous maples and evergreen spruces differ in winter?',
      'Sugar maples drop their wide leaves before November snow arrives. In contrast, red spruces keep thin waxy needles on their branches all winter.',
      ['Maples shed leaves while spruces keep needles.', 'Both trees lose all needles in November.']],
    ['comp_s8_3', 8, 'comp_s8_inference', 'Text inference', 'lantern',
      'What can a reader reasonably infer about the lighthouse keeper?',
      'At twilight, the keeper trimmed the wick twice, polished the curved glass lens until zero smudges remained, and logged the barometric drop in her coastal ledger before fog hid the outer buoys.',
      'She prepared carefully so the beacon would stay bright through approaching fog.',
      ['She forgot to check the weather before dusk fell.', 'She planned to turn off the lantern as soon as fog arrived.', 'She worked only during clear midday hours.'],
      'Combine three clues: trimmed wick + polished lens + logged dropping pressure.',
      'Ask what goal connects polishing the glass and checking the barometer right before fog rolls in.',
      'Infer Motivation from Careful Actions', 'Specific preparation steps reveal a person\'s goal even when the author never states it directly.',
      'What can you infer about the baker before the morning rush?',
      'An hour before dawn, the baker lined up six trays of risen dough, checked the oven dial twice, and stacked paper bags beside the counter.',
      ['The baker expected a busy morning of customers.', 'The bakery planned to stay closed until noon.']],
    ['comp_s8_4', 8, 'comp_s8_evidence', 'Supporting evidence', 'oyster',
      'Which detail best supports the claim that oysters help clarify bay water?',
      'Oyster reefs grow along shallow estuaries where freshwater meets ocean tides. A single adult oyster pumps up to fifty gallons of bay water daily, trapping tiny algae and silt particles inside its gills.',
      'A single adult oyster pumps up to fifty gallons daily, trapping algae and silt.',
      ['Oyster reefs grow where freshwater meets ocean tides.', 'Estuaries have shallow mudflats along the shoreline.', 'Ocean tides rise and fall twice each day.'],
      'Match the word "clarify" (make clearer) to the exact filtering mechanism.',
      'Reject true background facts about location and pick the detail proving how water becomes clearer.',
      'Select Evidence Matching the Claim Mechanism', 'Strong supporting evidence explains HOW or WHY the claim happens, not merely where the subject lives.',
      'Which fact supports the claim that beaver ponds slow spring runoff?',
      'Beavers stack willow branches and mud across narrow mountain creeks. The wide pools behind each dam hold back melting snow and release water gradually over weeks.',
      ['Pools behind each dam hold meltwater and release it gradually.', 'Beavers build dams using willow branches and mud.']],

    // Step 9 (Multisyllabic comprehension: detail, compare/contrast, inference, evidence)
    ['comp_s9_1', 9, 'comp_s9_detail', 'Key detail', 'calendar',
      'According to the note, what problem did the shared lab calendar solve?',
      'Two science classes previously tried to borrow the same microscope cart during third period. After teachers posted a shared hallway calendar, each lab group reserved the cart a week ahead and zero scheduling clashes occurred.',
      'Two classes no longer tried to use the same microscope cart at the same time.',
      ['Students bought extra microscopes for every classroom.', 'Third-period science classes moved to the afternoon.', 'Hallway bulletin boards were replaced with glass shelves.'],
      'Connect the earlier conflict in sentence 1 to the outcome in sentence 2.',
      'Check what happened before the calendar was posted compared with what stopped happening afterward.',
      'Trace Problem-to-Solution Details', 'Match the exact conflict stated in the opening sentence to the verified outcome at the end.',
      'What problem did adding numbered hooks solve in the art room?',
      'Paint aprons used to pile up on a single bench until damp sleeves tangled together. Numbered wall hooks let every student hang an apron flat to dry.',
      ['Aprons stopped piling up and tangling on the bench.', 'Students began painting outdoors instead of indoors.']],
    ['comp_s9_2', 9, 'comp_s9_compare', 'Compare and contrast', 'separate',
      'How does passive solar heating differ from a mechanical furnace in this brief?',
      'A mechanical furnace burns fuel or draws grid power whenever a thermostat calls for heat. Passive solar design, however, uses south-facing windows and dense stone floors to store daytime sun warmth without moving parts.',
      'A furnace uses fuel or grid power, whereas passive solar stores sunlight with windows and stone.',
      ['Both systems rely on south-facing stone floors and zero electricity.', 'Passive solar heating burns fuel whenever a thermostat drops.', 'Mechanical furnaces operate without thermostats or moving parts.'],
      'Use "however" to separate how each system collects or generates heat.',
      'Compare the energy source and parts described in sentence 1 with those in sentence 2.',
      'Contrast Energy Sources and Mechanisms', 'Line up matching attributes (energy source, equipment) on both sides of the contrast signal.',
      'How do freight trains and cargo barges compare in this summary?',
      'Freight trains haul grain rapidly across inland mountain passes on steel tracks. Cargo barges move more slowly along wide rivers yet carry heavier bulk loads per trip.',
      ['Trains travel faster overland, while barges carry heavier bulk loads on rivers.', 'Barges travel faster across mountain passes than freight trains.']],
    ['comp_s9_3', 9, 'comp_s9_inference', 'Text inference', 'habitat',
      'What can a reader reasonably infer from the school courtyard log?',
      'Two weeks after afternoon biology students replaced gravel border beds with blooming clover and shallow stone water dishes, daily pollinator counts climbed from four bees an hour to thirty-seven.',
      'Adding blooming plants and water attracted far more pollinators to the courtyard.',
      ['Gravel beds attracted more bees than blooming clover.', 'Pollinators visited the courtyard only during winter snowstorms.', 'Students removed all plants from the courtyard after two weeks.'],
      'Link the habitat change (clover + water) to the jump from 4 to 37 bees an hour.',
      'Ask what changed in the courtyard right before pollinator counts jumped sharply.',
      'Infer Impact from Before-and-After Counts', 'Comparing measurements before and after an environmental change supports a grounded inference.',
      'What can you infer from this town library note?',
      'After the branch set up a bright display table of graphic novels near the front doors, weekly checkout totals for those titles tripled.',
      ['Placing the books in a visible spot drew more readers to check them out.', 'Readers stopped borrowing graphic novels once they moved near the doors.']],
    ['comp_s9_4', 9, 'comp_s9_evidence', 'Supporting evidence', 'conserve',
      'Which detail best supports the claim that drip irrigation conserves garden water?',
      'Community plots previously used overhead sprinklers that sprayed mist across gravel paths in hot midday wind. Switching to low drip hoses placed water directly beside plant roots and cut monthly meter usage by 45 percent.',
      'Switching to low drip hoses cut monthly water meter usage by 45 percent.',
      ['Community garden plots sit beside gravel walkways.', 'Overhead sprinklers ran during sunny afternoons.', 'Garden volunteers planted tomatoes and basil in May.'],
      'Look for the exact measured reduction that proves water conservation.',
      'Find the concrete figure showing less water was used after the switch.',
      'Choose Quantitative Evidence for Claims', 'Measured reductions (like a 45 percent drop on water meters) directly substantiate resource claims.',
      'Which fact supports the claim that classroom recycling bins cut hallway trash?',
      'Custodians placed blue paper bins beside every classroom printer. Over one month, landfill paper bags hauled from the wing dropped from twelve per week to four.',
      ['Landfill paper bags dropped from twelve per week to four.', 'The new recycling bins were colored bright blue.']],

    // Step 10 (Morphology & academic comprehension: detail, compare/contrast, inference, evidence)
    ['comp_s10_1', 10, 'comp_s10_detail', 'Key detail', 'chronicle',
      'Why did harbor historians examine nineteenth-century customs ledgers alongside diaries?',
      'Personal ship diaries captured vivid storm stories, yet entries often skipped exact cargo weights. Harbor historians cross-checked nineteenth-century customs ledgers because clerks recorded tonnage, port dates, and vessel names consistently.',
      'Customs ledgers recorded consistent cargo tonnage, port dates, and vessel names.',
      ['Ship diaries never described ocean storms or daily weather.', 'Customs clerks painted detailed watercolor charts of every ship.', 'Historians wanted to replace all diaries with modern novels.'],
      'Scan sentence 2 after "because" to verify what information the ledgers added.',
      'Look at the exact types of facts clerks recorded that personal diaries often skipped.',
      'Pinpoint Supporting Facts Across Two Sources', 'When a passage explains why researchers pair two document types, locate the exact gap the second source fills.',
      'Why did botanists compare old pressed plant sheets with modern field notebooks?',
      'Museum sheets preserved exact flower shapes from 1890, while modern field notebooks logged earlier spring bloom dates across the same hillside.',
      ['Together they reveal how bloom timing shifted compared with 1890.', 'Museum sheets contained zero dried plant specimens.']],
    ['comp_s10_2', 10, 'comp_s10_compare', 'Compare and contrast', 'contrast',
      'How do primary weather-station logs and secondary news summaries differ here?',
      'Primary weather-station logs list raw hourly rainfall, barometric pressure, and wind gusts directly from calibrated sensors. Secondary news summaries, by contrast, interpret those figures for general readers and highlight neighborhood impacts.',
      'Primary logs supply raw sensor measurements, whereas secondary summaries interpret them for general readers.',
      ['Secondary news summaries collect raw pressure readings directly from sensors.', 'Primary logs interpret neighborhood stories without listing rainfall figures.', 'Both primary logs and news summaries avoid reporting wind speed.'],
      'Spot "by contrast" separating raw sensor data from general-reader interpretation.',
      'Match what each sentence says about the purpose and content of primary logs vs secondary summaries.',
      'Distinguish Primary Records from Secondary Summaries', 'Primary sources provide direct measurements or firsthand accounts; secondary sources interpret and synthesize them.',
      'How do an eyewitness letter and a modern textbook chapter differ?',
      'An 1848 traveler\'s letter describes crossing a swollen river firsthand, while a modern history chapter compares ten travelers\' letters to explain regional trade.',
      ['The letter offers one firsthand view; the chapter synthesizes multiple accounts.', 'The textbook was written during the 1848 river crossing.']],
    ['comp_s10_3', 10, 'comp_s10_inference', 'Text inference', 'perspective',
      'What can a reader reasonably infer about the town\'s bridge-repair survey?',
      'Before closing the Elm Street span for summer repairs, town planners hosted evening listening sessions in three neighborhood languages and adjusted bus detours around shift changes at the riverfront clinic.',
      'Planners sought input from diverse residents and timed detours to protect daily commuters.',
      ['Planners canceled the bridge repairs after hearing from clinic workers.', 'Evening sessions were held in only one language at noon.', 'Clinic workers no longer needed bus service during summer months.'],
      'Combine two design choices: multilingual evening sessions + clinic-shift bus detours.',
      'Ask what priority explains BOTH hosting multilingual evening meetings and matching clinic shift times.',
      'Synthesize Clues to Infer Institutional Priorities', 'Multiple operational details together point clearly to the goals guiding a real-world plan.',
      'What can you infer about the robotics mentor\'s coaching approach?',
      'When the drive gear slipped during practice, the mentor handed students a caliper, asked them to measure axle spacing, and waited patiently while they sketched a bracket fix.',
      ['The mentor guided students to diagnose and solve the flaw themselves.', 'The mentor rebuilt the entire robot alone without telling students.']],
    ['comp_s10_4', 10, 'comp_s10_evidence', 'Supporting evidence', 'evidence',
      'Which detail most directly supports the claim that porous pavers reduce winter ice patches?',
      'Downtown sidewalks used to pool melted snow every afternoon before refreezing into slick glaze overnight. After crews installed porous stone pavers along Oak Plaza, snowmelt drained downward into gravel sublayers and winter slip reports fell by 70 percent.',
      'Snowmelt drained downward into gravel sublayers and winter slip reports fell by 70 percent.',
      ['Oak Plaza sits near downtown shops and bus stops.', 'Crews completed the stone paver installation during October.', 'Pedestrians wear insulated winter boots along Oak Plaza.'],
      'Pick the fact linking drainage mechanism to the measured 70% drop in slip reports.',
      'Focus on the sentence proving both HOW standing meltwater vanished and the measurable winter result.',
      'Pair Mechanism and Outcome as Strong Evidence', 'The strongest evidence explains the physical mechanism AND provides measurable confirmation.',
      'Which detail best supports the claim that shade awnings cool south-facing classrooms?',
      'Canvas awnings mounted above south windows blocked direct midday sun, keeping afternoon indoor thermometers six degrees cooler than unshaded rooms next door.',
      ['Shaded rooms stayed six degrees cooler than unshaded rooms next door.', 'The canvas awnings were dyed navy blue to match school banners.']],
  ];

  function buildCompRows(rows) {
    return rows.map(function (r) {
      return makeMcItem({
        id: r[0],
        source: 'deep_comp',
        step: r[1],
        strand: 'comprehension',
        skillCode: r[2],
        skillName: r[3],
        targetWord: r[4],
        prompt: r[5],
        stimulus: r[6],
        correct: r[7],
        distractors: r[8],
        visualCue: r[9],
        guidedHint: r[10],
        workedExamples: [{ word: r[3], breakdown: r[9], cue: r[10] }],
        ruleTitle: r[11],
        ruleBody: r[12],
        checkPrompt: r[13],
        checkStimulus: r[14],
        checkChoices: r[15],
        fresh: true,
      });
    });
  }

  function buildStep3To7CompItems() {
    return buildCompRows(STEP_3_7_COMP_ROWS);
  }

  function buildStep8To10CompItems() {
    return buildCompRows(STEP_8_10_COMP_ROWS);
  }

  var STEP_1_2_AUDIO_FIRST = buildStep1And2AudioFirst();
  var FLUENCY_ITEMS = buildFluencyItems();
  var VOCAB_ITEMS = buildVocabItems();
  var STEP_3_7_COMP_ITEMS = buildStep3To7CompItems();
  var STEP_8_10_COMP_ITEMS = buildStep8To10CompItems();
  var SENTENCE_CLOZE_ITEMS = buildSentenceClozeItems();
  var EXTRA_TACTILE_ITEMS = STEP_1_2_TACTILE.concat(WORD_CHAIN_ITEMS).concat(SENTENCE_CLOZE_ITEMS);

  // Two independent examples per required strand must remain possible even if a
  // class has no optional language bank. Slashes show phrasing, never speed.
  var READING_PAIRS = [
    [4, 'detail', 'Which detail answers the question?', 'Reread the action. Point to the person or thing that did it.',
      ['A chick hid in a shed. A fish swam in a dish. What hid in the shed?', 'The chick', 'The fish'],
      ['Beth shut the shop. Josh fed the cat. Who fed the cat?', 'Josh', 'Beth']],
    [11, 'boundary', 'Which reading keeps the opening clause together?', 'Read to the end of the opening idea before pausing.',
      ['When the tide turned, the boats returned.', 'When the tide turned / the boats returned.', 'When the tide / turned the boats returned.'],
      ['After the signal changed, the riders crossed.', 'After the signal changed / the riders crossed.', 'After the / signal changed the riders crossed.']],
    [12, 'contrast', 'Which transition makes the change in direction clear?', 'Read the two ideas aloud. Signal an unexpected turn with a contrast word.',
      ['The ground looked dry. ___, water pooled beneath the surface.', 'Yet', 'Therefore'],
      ['The bag looked light. ___, it weighed as much as a suitcase.', 'However', 'For example']],
    [13, 'modifier', 'Which reading makes the action clear?', 'Keep an opening phrase together. The noun that follows should name the person doing the action.',
      ['Who was taking notes?', 'Taking notes, / the guide watched the birds.', 'Taking notes, / the birds flew past the guide.'],
      ['Who held the camera?', 'Holding the camera, / Anya watched the waves.', 'Holding the camera, / the waves approached Anya.']],
    [14, 'parallel', 'Which list has a steady parallel rhythm?', 'Listen for matching verb forms. Keep each action and its object together.',
      ['The volunteers had three tasks.', 'They cleared paths, / moved rocks, / and planted trees.', 'They cleared paths, / moving rocks, / and planted trees.'],
      ['The scientists described their routine.', 'We weigh seeds, / record results, / and compare samples.', 'We weigh seeds, / recording results, / and compare samples.']],
    [15, 'concise', 'Read both aloud. Which version removes repetition without losing meaning?', 'Keep each detail once. Listen for words that repeat an earlier idea.',
      ['Editing a report on migration', 'The flock returned in April.', 'The flock returned back in April.'],
      ['Editing a report on rainfall', 'The gauges agreed.', 'The gauges were in agreement with one another.']],
    [16, 'qualified', 'Which phrasing keeps the limit on the claim clear?', 'Read the scope as one group. Keep the qualifier beside the verb it changes.',
      ['In this sample, practice may reduce errors.', 'In this sample / practice may reduce errors.', 'In this / sample practice may / reduce errors.'],
      ['Over this month, daily walks appeared to improve sleep.', 'Over this month / daily walks appeared to improve sleep.', 'Over this / month daily walks appeared / to improve sleep.']],
  ];

  function getReadingPairs(step) {
    var row = READING_PAIRS.find(function (entry) { return entry[0] === step; });
    if (!row) return [];
    return [0, 1].map(function (index) {
      var example = row[4 + index];
      var check = row[5 - index];
      var skill = 'reading_' + row[1];
      var item = makeMcItem({
        id: 's' + step + '_' + skill + '_' + index, step: step, source: 'reading_pair',
        strand: step === 4 ? 'comprehension' : 'fluency',
        skillCode: skill, skillName: row[2], targetWord: example[0],
        prompt: row[2], stimulus: example[0], correct: example[1], distractors: [example[2]],
        visualCue: example[0], guidedHint: row[3], ruleTitle: row[2], ruleBody: row[3],
        checkPrompt: row[2], checkStimulus: check[0],
      });
      item.microLesson.checkChoices = [check[1], check[2]];
      return item;
    });
  }

  // ==================== 8. INTERACTIVE NON-MC ROUND BANKS (STEPS 7-16) ====================

  // 8A. Click-a-Sentence Text Evidence (Comprehension Steps 8-16)
  var TEXT_EVIDENCE_ITEMS = [
    {
      id: 'te_s8_1', itemType: 'text_evidence_click', source: 'interactive_evidence',
      step: 8, strand: 'comprehension', powerUpStrand: 'comprehension',
      skillCode: 'text_evidence_click_s8', skillGroup: 'text_evidence_click', skillName: 'Text Evidence Selection',
      targetWord: 'evidence',
      prompt: 'Tap the exact sentence in the passage that proves the wooden footbridge stayed safe during spring floods.',
      passageTitle: 'The Raised Marsh Footbridge',
      sentences: [
        'Every April, snowmelt rushes down the rocky creek toward the lower marsh.',
        'Park carpenters planned a curved cedar bridge along the eastern meadow trail.',
        'They anchored the deck three feet above the highest flood mark on deep stone piers.',
        'Hikers pause near the railing to sketch herons and listen to frogs.',
      ],
      evidenceIndex: 2, guidedSentenceIndices: [1, 2],
      choices: ['Sentence 1', 'Sentence 2', 'Sentence 3', 'Sentence 4'], answer: 2,
      guidedChoices: ['Sentence 2', 'Sentence 3'], guidedAnswer: 1,
      visualCue: 'Find the sentence with a specific engineering detail about flood height.',
      guidedHint: 'Compare Sentences 2 and 3: which one explains HOW the bridge avoids high floodwater?',
      microLesson: {
        ruleTitle: 'Point to Exact Proof in Text',
        ruleBody: 'Strong text evidence directly proves the claim with a concrete fact rather than setting the scene.',
        workedExamples: [{ word: 'proof', breakdown: 'Claim: bridge stays dry -> Proof: anchored 3 feet above the highest flood mark.', cue: 'Match the claim to the concrete detail.' }],
        checkPrompt: 'Which sentence proves a rooftop garden cools the classroom below?',
        checkStimulus: 'Compare the two details.',
        checkChoices: ['Sensors recorded indoor ceiling temperatures five degrees lower beneath the planted soil.', 'Students chose yellow marigolds for the sunny rooftop beds.'],
        checkAnswer: 0,
      },
    },
    {
      id: 'te_s9_1', itemType: 'text_evidence_click', source: 'interactive_evidence',
      step: 9, strand: 'comprehension', powerUpStrand: 'comprehension',
      skillCode: 'text_evidence_click_s9', skillGroup: 'text_evidence_click', skillName: 'Text Evidence Selection',
      targetWord: 'evidence',
      prompt: 'Tap the sentence that proves the rain garden reduces polluted runoff before it enters the harbor.',
      passageTitle: 'Basins That Filter Storm Water',
      sentences: [
        'Heavy rain sweeps motor oil and road grit across paved school parking lots.',
        'Students mapped slopes around the campus to locate where puddles gathered fastest.',
        'Deep native sedge roots trap grit and let storm water soak slowly through sand before reaching harbor drains.',
        'Volunteers painted bright blue fish markers beside the sidewalk curbs.',
      ],
      evidenceIndex: 2, guidedSentenceIndices: [0, 2],
      choices: ['Sentence 1', 'Sentence 2', 'Sentence 3', 'Sentence 4'], answer: 2,
      guidedChoices: ['Sentence 1', 'Sentence 3'], guidedAnswer: 1,
      visualCue: 'Look for the sentence showing the filtering mechanism in action.',
      guidedHint: 'Sentence 1 names the problem; Sentence 3 explains how the garden filters runoff.',
      microLesson: {
        ruleTitle: 'Separate the Problem from the Proof',
        ruleBody: 'Check whether a sentence only introduces a problem or actually proves how the solution works.',
        workedExamples: [{ word: 'filter', breakdown: 'Proof sentence shows roots trapping grit and slowing water.', cue: 'Look for the direct mechanism.' }],
        checkPrompt: 'Which sentence proves shade trees save summer electricity?',
        checkStimulus: 'Pick the sentence with measurable proof.',
        checkChoices: ['Homes shaded by tall maples used 18 percent less air-conditioning in July.', 'Maples drop red and gold leaves across the sidewalk every October.'],
        checkAnswer: 0,
      },
    },
    {
      id: 'te_s10_1', itemType: 'text_evidence_click', source: 'interactive_evidence',
      step: 10, strand: 'comprehension', powerUpStrand: 'comprehension',
      skillCode: 'text_evidence_click_s10', skillGroup: 'text_evidence_click', skillName: 'Text Evidence Selection',
      targetWord: 'evidence',
      prompt: 'Tap the sentence that proves oyster reefs protect coastal shorelines during strong storms.',
      passageTitle: 'Living Breakwaters in the Bay',
      sentences: [
        'For centuries, dense clusters of oysters grew along shallow coastal shelves.',
        'Marine engineers recently rebuilt submerged reef ridges using recycled shell bags.',
        'Wave gauges showed the uneven reef crests cut incoming storm wave energy nearly in half before water hit the marsh bank.',
        'Local restaurants now donate clean shells each week to expand the project.',
      ],
      evidenceIndex: 2, guidedSentenceIndices: [1, 2],
      choices: ['Sentence 1', 'Sentence 2', 'Sentence 3', 'Sentence 4'], answer: 2,
      guidedChoices: ['Sentence 2', 'Sentence 3'], guidedAnswer: 1,
      visualCue: 'Find the sentence citing measured wave-energy reduction.',
      guidedHint: 'Sentence 2 tells how reefs were built; Sentence 3 gives measured evidence of protection.',
      microLesson: {
        ruleTitle: 'Cite Measurable Evidence',
        ruleBody: 'When asked what proves a scientific claim, look for observations, measurements, or recorded outcomes.',
        workedExamples: [{ word: 'evidence', breakdown: 'Wave gauges showed reef crests cut storm wave energy nearly in half.', cue: 'Direct measured outcome.' }],
        checkPrompt: 'Which sentence provides measured proof for a claim about bike lanes?',
        checkStimulus: 'Compare both sentences.',
        checkChoices: ['Traffic counters recorded a 34 percent drop in near-miss collisions after barriers were added.', 'Cyclists often carry rain jackets in their backpacks during spring.'],
        checkAnswer: 0,
      },
    },
    {
      id: 'te_s11_1', itemType: 'text_evidence_click', source: 'interactive_evidence',
      step: 11, strand: 'comprehension', powerUpStrand: 'comprehension',
      skillCode: 'text_evidence_click_s11', skillGroup: 'text_evidence_click', skillName: 'Text Evidence Selection',
      targetWord: 'evidence',
      prompt: 'Tap the sentence that proves reflective roof coatings lower indoor temperatures without extra power.',
      passageTitle: 'Cool Roofs in Dense Neighborhoods',
      sentences: [
        'Dark asphalt roofs absorb intense sunlight throughout summer afternoons.',
        'City crews brushed a white mineral coating across twelve flat library roofs.',
        'Even with cooling fans switched off, upper reading rooms stayed six degrees cooler than uncoated buildings nearby.',
        'Residents voted to schedule roof inspections before winter snow arrives.',
      ],
      evidenceIndex: 2, guidedSentenceIndices: [0, 2],
      choices: ['Sentence 1', 'Sentence 2', 'Sentence 3', 'Sentence 4'], answer: 2,
      guidedChoices: ['Sentence 1', 'Sentence 3'], guidedAnswer: 1,
      visualCue: 'Look for the sentence proving cooler indoor rooms with fans off.',
      guidedHint: 'Check which sentence mentions BOTH lower indoor temperatures AND no extra power.',
      microLesson: {
        ruleTitle: 'Match Every Part of the Claim',
        ruleBody: 'Verify that the sentence you pick supports all parts of the claim — not just one keyword.',
        workedExamples: [{ word: 'match', breakdown: '"fans switched off" + "six degrees cooler" proves both parts.', cue: 'Check every condition in the prompt.' }],
        checkPrompt: 'Which sentence proves a transit pass increased student attendance?',
        checkStimulus: 'Check both parts of the claim.',
        checkChoices: ['Schools issuing free bus passes saw on-time winter attendance climb by nine percentage points.', 'Bus drivers inspect mirrors and brakes before starting morning routes.'],
        checkAnswer: 0,
      },
    },
    {
      id: 'te_s12_1', itemType: 'text_evidence_click', source: 'interactive_evidence',
      step: 12, strand: 'comprehension', powerUpStrand: 'comprehension',
      skillCode: 'text_evidence_click_s12', skillGroup: 'text_evidence_click', skillName: 'Text Evidence Selection',
      targetWord: 'evidence',
      prompt: 'Tap the sentence that directly challenges the assumption that night lighting must stay glaring to keep sidewalks safe.',
      passageTitle: 'Warm Shielded Streetlamps',
      sentences: [
        'Many towns once mounted unshielded blue-white bulbs high above downtown blocks.',
        'Migrating songbirds often became disoriented by upward skyglow on foggy nights.',
        'Field trials revealed that downward-shielded amber fixtures kept crosswalk visibility equally sharp while cutting upward glare by 70 percent.',
        'Utility crews recycle aluminum lamp housings whenever older poles are replaced.',
      ],
      evidenceIndex: 2, guidedSentenceIndices: [1, 2],
      choices: ['Sentence 1', 'Sentence 2', 'Sentence 3', 'Sentence 4'], answer: 2,
      guidedChoices: ['Sentence 2', 'Sentence 3'], guidedAnswer: 1,
      visualCue: 'Find the sentence showing visibility stayed sharp even with lower glare.',
      guidedHint: 'Sentence 2 shows harm to birds; Sentence 3 disproves the glare-equals-safety assumption.',
      microLesson: {
        ruleTitle: 'Locate Counter-Evidence to an Assumption',
        ruleBody: 'Counter-evidence directly tests an old assumption and demonstrates an alternative outcome.',
        workedExamples: [{ word: 'counter-evidence', breakdown: 'Crosswalk visibility stayed sharp while upward glare dropped 70%.', cue: 'Directly refutes the trade-off myth.' }],
        checkPrompt: 'Which sentence challenges the assumption that paper repair takes too long?',
        checkStimulus: 'Compare both sentences.',
        checkChoices: ['Volunteers mended forty library books in one hour using archival tape.', 'Hardcover novels are shelved alphabetically by author last name.'],
        checkAnswer: 0,
      },
    },
    {
      id: 'te_s13_1', itemType: 'text_evidence_click', source: 'interactive_evidence',
      step: 13, strand: 'comprehension', powerUpStrand: 'comprehension',
      skillCode: 'text_evidence_click_s13', skillGroup: 'text_evidence_click', skillName: 'Text Evidence Selection',
      targetWord: 'evidence',
      prompt: 'Tap the sentence that proves acoustic baffles improve speech clarity without making classrooms silent.',
      passageTitle: 'Designing Calmer Learning Spaces',
      sentences: [
        'Hard tile floors and cinderblock walls bounce voices back and forth across busy rooms.',
        'Architects suspended lightweight felt baffles across two middle-school science labs.',
        'Sound meters showed reverberation time dropped by half, letting students hear quiet partners clearly during active group work.',
        'Each felt panel was pressed from recycled plastic bottles in neutral gray tones.',
      ],
      evidenceIndex: 2, guidedSentenceIndices: [1, 2],
      choices: ['Sentence 1', 'Sentence 2', 'Sentence 3', 'Sentence 4'], answer: 2,
      guidedChoices: ['Sentence 2', 'Sentence 3'], guidedAnswer: 1,
      visualCue: 'Look for clearer speech during active group discussion.',
      guidedHint: 'Sentence 3 connects reduced echo directly to hearing partners during active work.',
      microLesson: {
        ruleTitle: 'Distinguish Action from Impact',
        ruleBody: 'An action sentence tells what people installed; an evidence sentence proves the resulting impact.',
        workedExamples: [{ word: 'impact', breakdown: 'Action: hung baffles -> Impact: reverberation dropped by half, clarifying speech.', cue: 'Choose the impact sentence.' }],
        checkPrompt: 'Which sentence shows the impact of community tool libraries?',
        checkStimulus: 'Identify impact vs. setup.',
        checkChoices: ['Households sharing drills and saws saved an average of $190 per year and cut landfill waste.', 'The tool library opens every Saturday morning beside the farmers market.'],
        checkAnswer: 0,
      },
    },
    {
      id: 'te_s14_1', itemType: 'text_evidence_click', source: 'interactive_evidence',
      step: 14, strand: 'comprehension', powerUpStrand: 'comprehension',
      skillCode: 'text_evidence_click_s14', skillGroup: 'text_evidence_click', skillName: 'Text Evidence Selection',
      targetWord: 'evidence',
      prompt: 'Tap the sentence that proves the author qualifies the study instead of claiming certainty.',
      passageTitle: 'Early Findings on Urban Pocket Forests',
      sentences: [
        'Neighborhood crews planted dense clusters of native saplings inside three vacant city lots.',
        'Temperature probes logged cooler midday air inside every shaded thicket by the second summer.',
        'Because soil depth varied across the three parcels, researchers caution that multi-year tracking is needed before forecasting citywide cooling.',
        'Local art classes painted cedar trail signs naming each native shrub.',
      ],
      evidenceIndex: 2, guidedSentenceIndices: [1, 2],
      choices: ['Sentence 1', 'Sentence 2', 'Sentence 3', 'Sentence 4'], answer: 2,
      guidedChoices: ['Sentence 2', 'Sentence 3'], guidedAnswer: 1,
      visualCue: 'Look for hedging/qualification language such as "caution" and "needed before".',
      guidedHint: 'Sentence 3 explains a limit in the data and avoids overclaiming.',
      microLesson: {
        ruleTitle: 'Spot Qualified Claims & Limits',
        ruleBody: 'Careful researchers signal limits using words like "caution," "preliminary," or "further tracking is needed."',
        workedExamples: [{ word: 'qualify', breakdown: 'Soil depth varied -> researchers caution multi-year tracking is needed.', cue: 'Names the boundary of the claim.' }],
        checkPrompt: 'Which sentence properly qualifies an early conclusion?',
        checkStimulus: 'Compare tone and scope.',
        checkChoices: ['While initial trials are promising, larger samples across winter months are needed to confirm durability.', 'This prototype permanently solves every highway maintenance problem worldwide.'],
        checkAnswer: 0,
      },
    },
    {
      id: 'te_s15_1', itemType: 'text_evidence_click', source: 'interactive_evidence',
      step: 15, strand: 'comprehension', powerUpStrand: 'comprehension',
      skillCode: 'text_evidence_click_s15', skillGroup: 'text_evidence_click', skillName: 'Text Evidence Selection',
      targetWord: 'evidence',
      prompt: 'Tap the sentence that best explains WHY older transit schedules misled riders on snowy mornings.',
      passageTitle: 'Real-Time Arrival Predictions',
      sentences: [
        'Printed bus timetables assume vehicles maintain steady speeds along dry avenues.',
        'Commuters once waited beside icy stops without knowing whether a bus was two or twenty minutes away.',
        'Because static schedules ignored live intersection bottlenecks, minor delays compounded into unpredictable gaps between buses.',
        'Today, low-power e-ink displays update arrival times every thirty seconds.',
      ],
      evidenceIndex: 2, guidedSentenceIndices: [0, 2],
      choices: ['Sentence 1', 'Sentence 2', 'Sentence 3', 'Sentence 4'], answer: 2,
      guidedChoices: ['Sentence 1', 'Sentence 3'], guidedAnswer: 1,
      visualCue: 'Look for the causal connector ("Because...") explaining how delays compounded.',
      guidedHint: 'Sentence 3 directly explains the causal mechanism behind misleading arrival times.',
      microLesson: {
        ruleTitle: 'Trace Causal Evidence',
        ruleBody: 'When a question asks WHY something happened, find the sentence that states the cause-to-effect link.',
        workedExamples: [{ word: 'causal', breakdown: 'Because static schedules ignored bottlenecks -> delays compounded.', cue: 'Cause directly produces effect.' }],
        checkPrompt: 'Which sentence explains WHY coastal fog preserves redwood needles?',
        checkStimulus: 'Look for the causal explanation.',
        checkChoices: ['Because needles absorb fog droplets directly through pores, trees stay hydrated through dry summers.', 'Coastal redwoods can grow taller than thirty-story towers in northern California.'],
        checkAnswer: 0,
      },
    },
    {
      id: 'te_s16_1', itemType: 'text_evidence_click', source: 'interactive_evidence',
      step: 16, strand: 'comprehension', powerUpStrand: 'comprehension',
      skillCode: 'text_evidence_click_s16', skillGroup: 'text_evidence_click', skillName: 'Text Evidence Selection',
      targetWord: 'evidence',
      prompt: 'Tap the sentence that synthesizes BOTH budget constraints and public-health benefits to justify phased upgrades.',
      passageTitle: 'Modernizing Aging Water Mains',
      sentences: [
        'Century-old cast-iron pipes lose treated drinking water through hairline cracks underground.',
        'Replacing every mile of pipe in a single fiscal year would overwhelm most municipal bond limits.',
        'Prioritizing high-leak corridors first cuts water loss and contamination risk immediately while keeping annual utility rates manageable for residents.',
        'Engineering interns archive digital maps of every valve inspected during summer.',
      ],
      evidenceIndex: 2, guidedSentenceIndices: [1, 2],
      choices: ['Sentence 1', 'Sentence 2', 'Sentence 3', 'Sentence 4'], answer: 2,
      guidedChoices: ['Sentence 2', 'Sentence 3'], guidedAnswer: 1,
      visualCue: 'Find the sentence balancing BOTH health/water gains AND manageable budgets.',
      guidedHint: 'Sentence 2 states only the budget barrier; Sentence 3 integrates both criteria.',
      microLesson: {
        ruleTitle: 'Identify Synthesis Evidence',
        ruleBody: 'A synthesis sentence integrates two competing concerns (such as cost and safety) into one balanced rationale.',
        workedExamples: [{ word: 'synthesis', breakdown: 'Cuts contamination risk + keeps rates manageable = dual criteria.', cue: 'Both sides appear in one sentence.' }],
        checkPrompt: 'Which sentence synthesizes speed and accuracy in a research plan?',
        checkStimulus: 'Look for balanced integration.',
        checkChoices: ['Sampling twenty high-traffic blocks first delivers timely findings without sacrificing statistical precision.', 'The research committee meets on the third Tuesday of each month.'],
        checkAnswer: 0,
      },
    },
  ];

  // 8B. Morpheme Tile Builder (Morphology / PowerUp Word Study Steps 7-16)
  var MORPHEME_BUILDER_ITEMS = [
    {
      id: 'mb_s7_1', itemType: 'morpheme_tile_build', source: 'interactive_morpheme',
      step: 7, strand: 'structural', powerUpStrand: 'word_study',
      skillCode: 'morpheme_tile_build_s7', skillGroup: 'morpheme_tile_build', skillName: 'Morpheme Word Builder',
      targetWord: 'unhelpful',
      prompt: 'Assemble the morpheme tiles to build the word meaning "not giving aid or support."',
      stimulus: 'Prefix + Root + Suffix',
      expectedMorphemes: [
        { text: 'un', role: 'prefix', meaning: 'not' },
        { text: 'help', role: 'root', meaning: 'give aid' },
        { text: 'ful', role: 'suffix', meaning: 'full of' },
      ],
      tileBank: [
        { text: 'un', role: 'prefix', meaning: 'not' },
        { text: 're', role: 'prefix', meaning: 'again' },
        { text: 'help', role: 'root', meaning: 'give aid' },
        { text: 'play', role: 'root', meaning: 'act / game' },
        { text: 'ful', role: 'suffix', meaning: 'full of' },
        { text: 'ed', role: 'suffix', meaning: 'past tense' },
      ],
      guidedTileBank: [
        { text: 'un', role: 'prefix', meaning: 'not' },
        { text: 'help', role: 'root', meaning: 'give aid' },
        { text: 'ful', role: 'suffix', meaning: 'full of' },
        { text: 're', role: 'prefix', meaning: 'again' },
      ],
      choices: ['un + help + ful', 're + help + ful', 'un + play + ful', 'un + help + ed'], answer: 0,
      guidedChoices: ['un + help + ful', 're + help + ful'], guidedAnswer: 0,
      visualCue: 'un- (not) + help (aid) + -ful (full of)',
      guidedHint: 'Start with the prefix meaning "not" (un-), add the root (help), and finish with -ful.',
      microLesson: {
        ruleTitle: 'Build Words from Prefix + Root + Suffix',
        ruleBody: 'Prefixes attach to the front to shift meaning, roots hold the core idea, and suffixes attach to the end.',
        workedExamples: [{ word: 'unhelpful', breakdown: '[un- not] + [help aid] + [-ful full of]', cue: 'Read parts in left-to-right order.' }],
        checkPrompt: 'Which tile order builds the word meaning "read again"?',
        checkStimulus: 'Prefix re- (again) + root read',
        checkChoices: ['re + read', 'un + read'], checkAnswer: 0,
      },
    },
    {
      id: 'mb_s8_1', itemType: 'morpheme_tile_build', source: 'interactive_morpheme',
      step: 8, strand: 'structural', powerUpStrand: 'word_study',
      skillCode: 'morpheme_tile_build_s8', skillGroup: 'morpheme_tile_build', skillName: 'Morpheme Word Builder',
      targetWord: 'carelessly',
      prompt: 'Assemble the morpheme tiles to build the word meaning "in a manner without caution."',
      stimulus: 'Root + Suffix + Suffix',
      expectedMorphemes: [
        { text: 'care', role: 'root', meaning: 'caution / attention' },
        { text: 'less', role: 'suffix', meaning: 'without' },
        { text: 'ly', role: 'suffix', meaning: 'in a way' },
      ],
      tileBank: [
        { text: 'care', role: 'root', meaning: 'caution' },
        { text: 'hope', role: 'root', meaning: 'wish' },
        { text: 'less', role: 'suffix', meaning: 'without' },
        { text: 'ful', role: 'suffix', meaning: 'full of' },
        { text: 'ly', role: 'suffix', meaning: 'in a way' },
        { text: 'ness', role: 'suffix', meaning: 'state of' },
      ],
      guidedTileBank: [
        { text: 'care', role: 'root', meaning: 'caution' },
        { text: 'less', role: 'suffix', meaning: 'without' },
        { text: 'ly', role: 'suffix', meaning: 'in a way' },
        { text: 'ful', role: 'suffix', meaning: 'full of' },
      ],
      choices: ['care + less + ly', 'care + ful + ly', 'care + less + ness', 'hope + less + ly'], answer: 0,
      guidedChoices: ['care + less + ly', 'care + ful + ly'], guidedAnswer: 0,
      visualCue: 'care (caution) + -less (without) + -ly (in a way)',
      guidedHint: 'Pick the root care, then -less ("without"), then -ly ("in a manner").',
      microLesson: {
        ruleTitle: 'Stack Two Suffixes in Order',
        ruleBody: 'Adjectives ending in -less or -ful can add -ly to show HOW an action was done.',
        workedExamples: [{ word: 'carelessly', breakdown: '[care] + [-less without] + [-ly in a way]', cue: 'Without care -> in a careless way.' }],
        checkPrompt: 'Which suffix stack means "in a manner full of hope"?',
        checkStimulus: 'hope + full of + in a way',
        checkChoices: ['hope + ful + ly', 'hope + less + ly'], checkAnswer: 0,
      },
    },
    {
      id: 'mb_s9_1', itemType: 'morpheme_tile_build', source: 'interactive_morpheme',
      step: 9, strand: 'structural', powerUpStrand: 'word_study',
      skillCode: 'morpheme_tile_build_s9', skillGroup: 'morpheme_tile_build', skillName: 'Morpheme Word Builder',
      targetWord: 'previewing',
      prompt: 'Assemble the morpheme tiles to build the word meaning "looking at something beforehand right now."',
      stimulus: 'Prefix + Root + Suffix',
      expectedMorphemes: [
        { text: 'pre', role: 'prefix', meaning: 'before' },
        { text: 'view', role: 'root', meaning: 'see / look' },
        { text: 'ing', role: 'suffix', meaning: 'happening now' },
      ],
      tileBank: [
        { text: 'pre', role: 'prefix', meaning: 'before' },
        { text: 're', role: 'prefix', meaning: 'again' },
        { text: 'view', role: 'root', meaning: 'see / look' },
        { text: 'port', role: 'root', meaning: 'carry' },
        { text: 'ing', role: 'suffix', meaning: 'happening now' },
        { text: 'ed', role: 'suffix', meaning: 'past tense' },
      ],
      guidedTileBank: [
        { text: 'pre', role: 'prefix', meaning: 'before' },
        { text: 'view', role: 'root', meaning: 'see / look' },
        { text: 'ing', role: 'suffix', meaning: 'happening now' },
        { text: 're', role: 'prefix', meaning: 'again' },
      ],
      choices: ['pre + view + ing', 're + view + ing', 'pre + view + ed', 'pre + port + ing'], answer: 0,
      guidedChoices: ['pre + view + ing', 're + view + ing'], guidedAnswer: 0,
      visualCue: 'pre- (before) + view (look) + -ing (now)',
      guidedHint: '"Beforehand" points to pre-, "looking" is view, and "right now" is -ing.',
      microLesson: {
        ruleTitle: 'Contrast pre- (Before) vs. re- (Again)',
        ruleBody: 'Use pre- when something happens BEFORE the main event, and re- when it happens AGAIN.',
        workedExamples: [{ word: 'previewing', breakdown: '[pre- before] + [view look] + [-ing now]', cue: 'Looking ahead before starting.' }],
        checkPrompt: 'Which prefix builds the word meaning "heat the oven beforehand"?',
        checkStimulus: '___ + heat',
        checkChoices: ['pre + heat', 're + heat'], checkAnswer: 0,
      },
    },
    {
      id: 'mb_s10_1', itemType: 'morpheme_tile_build', source: 'interactive_morpheme',
      step: 10, strand: 'structural', powerUpStrand: 'word_study',
      skillCode: 'morpheme_tile_build_s10', skillGroup: 'morpheme_tile_build', skillName: 'Morpheme Word Builder',
      targetWord: 'transportable',
      prompt: 'Assemble the morpheme tiles to build the word meaning "capable of being carried across."',
      stimulus: 'Prefix + Root + Suffix',
      expectedMorphemes: [
        { text: 'trans', role: 'prefix', meaning: 'across' },
        { text: 'port', role: 'root', meaning: 'carry' },
        { text: 'able', role: 'suffix', meaning: 'capable of' },
      ],
      tileBank: [
        { text: 'trans', role: 'prefix', meaning: 'across' },
        { text: 'sub', role: 'prefix', meaning: 'under' },
        { text: 'port', role: 'root', meaning: 'carry' },
        { text: 'struct', role: 'root', meaning: 'build' },
        { text: 'able', role: 'suffix', meaning: 'capable of' },
        { text: 'tion', role: 'suffix', meaning: 'act / result' },
      ],
      guidedTileBank: [
        { text: 'trans', role: 'prefix', meaning: 'across' },
        { text: 'port', role: 'root', meaning: 'carry' },
        { text: 'able', role: 'suffix', meaning: 'capable of' },
        { text: 'struct', role: 'root', meaning: 'build' },
      ],
      choices: ['trans + port + able', 'sub + port + able', 'trans + struct + able', 'trans + port + tion'], answer: 0,
      guidedChoices: ['trans + port + able', 'trans + struct + able'], guidedAnswer: 0,
      visualCue: 'trans- (across) + port (carry) + -able (capable of)',
      guidedHint: 'Match "across" -> trans-, "carry" -> port, and "capable of" -> -able.',
      microLesson: {
        ruleTitle: 'Decode Latin Roots with Prefix + Suffix',
        ruleBody: 'Latin roots like port (carry) combine with prefixes (trans-, im-, ex-) and suffixes (-able, -ation).',
        workedExamples: [{ word: 'transportable', breakdown: '[trans- across] + [port carry] + [-able able to be]', cue: 'Able to be carried across.' }],
        checkPrompt: 'Which tiles build "a carry-out record written down"?',
        checkStimulus: 're- (back) + port (carry)',
        checkChoices: ['re + port', 'sub + struct'], checkAnswer: 0,
      },
    },
    {
      id: 'mb_s11_1', itemType: 'morpheme_tile_build', source: 'interactive_morpheme',
      step: 11, strand: 'structural', powerUpStrand: 'word_study',
      skillCode: 'morpheme_tile_build_s11', skillGroup: 'morpheme_tile_build', skillName: 'Morpheme Word Builder',
      targetWord: 'reconstruction',
      prompt: 'Assemble the morpheme tiles to build the word meaning "the process of building together again."',
      stimulus: 'Prefix + Prefix + Root + Suffix',
      expectedMorphemes: [
        { text: 're', role: 'prefix', meaning: 'again' },
        { text: 'con', role: 'prefix', meaning: 'together' },
        { text: 'struct', role: 'root', meaning: 'build' },
        { text: 'ion', role: 'suffix', meaning: 'process / result' },
      ],
      tileBank: [
        { text: 're', role: 'prefix', meaning: 'again' },
        { text: 'con', role: 'prefix', meaning: 'together' },
        { text: 'de', role: 'prefix', meaning: 'down / away' },
        { text: 'struct', role: 'root', meaning: 'build' },
        { text: 'spect', role: 'root', meaning: 'look' },
        { text: 'ion', role: 'suffix', meaning: 'process' },
      ],
      guidedTileBank: [
        { text: 're', role: 'prefix', meaning: 'again' },
        { text: 'con', role: 'prefix', meaning: 'together' },
        { text: 'struct', role: 'root', meaning: 'build' },
        { text: 'ion', role: 'suffix', meaning: 'process' },
        { text: 'de', role: 'prefix', meaning: 'down' },
      ],
      choices: ['re + con + struct + ion', 'de + con + struct + ion', 're + con + spect + ion'], answer: 0,
      guidedChoices: ['re + con + struct + ion', 'de + con + struct + ion'], guidedAnswer: 0,
      visualCue: 're- (again) + con- (together) + struct (build) + -ion (process)',
      guidedHint: 'Pair re- ("again") + con- ("together") before root struct ("build") and noun suffix -ion.',
      microLesson: {
        ruleTitle: 'Stacked Prefixes in Academic Words',
        ruleBody: 'Academic nouns often stack two prefixes before a Latin root: re- (again) + con- (together) + struct (build) + -ion.',
        workedExamples: [{ word: 'reconstruction', breakdown: '[re-] + [con-] + [struct] + [-ion]', cue: 'Process of building back together.' }],
        checkPrompt: 'Which tiles mean "the act of looking closely into"?',
        checkStimulus: 'in- (into) + spect (look) + -ion (act)',
        checkChoices: ['in + spect + ion', 're + struct + ion'], checkAnswer: 0,
      },
    },
    {
      id: 'mb_s12_1', itemType: 'morpheme_tile_build', source: 'interactive_morpheme',
      step: 12, strand: 'structural', powerUpStrand: 'word_study',
      skillCode: 'morpheme_tile_build_s12', skillGroup: 'morpheme_tile_build', skillName: 'Morpheme Word Builder',
      targetWord: 'unpredictable',
      prompt: 'Assemble the morpheme tiles to build the word meaning "not able to be told beforehand."',
      stimulus: 'Prefix + Prefix + Root + Suffix',
      expectedMorphemes: [
        { text: 'un', role: 'prefix', meaning: 'not' },
        { text: 'pre', role: 'prefix', meaning: 'before' },
        { text: 'dict', role: 'root', meaning: 'say / tell' },
        { text: 'able', role: 'suffix', meaning: 'able to be' },
      ],
      tileBank: [
        { text: 'un', role: 'prefix', meaning: 'not' },
        { text: 'pre', role: 'prefix', meaning: 'before' },
        { text: 'inter', role: 'prefix', meaning: 'between' },
        { text: 'dict', role: 'root', meaning: 'say / tell' },
        { text: 'tract', role: 'root', meaning: 'pull' },
        { text: 'able', role: 'suffix', meaning: 'able to be' },
      ],
      guidedTileBank: [
        { text: 'un', role: 'prefix', meaning: 'not' },
        { text: 'pre', role: 'prefix', meaning: 'before' },
        { text: 'dict', role: 'root', meaning: 'say / tell' },
        { text: 'able', role: 'suffix', meaning: 'able to be' },
        { text: 'tract', role: 'root', meaning: 'pull' },
      ],
      choices: ['un + pre + dict + able', 'un + pre + tract + able', 'inter + pre + dict + able'], answer: 0,
      guidedChoices: ['un + pre + dict + able', 'un + pre + tract + able'], guidedAnswer: 0,
      visualCue: 'un- (not) + pre- (before) + dict (tell) + -able (able)',
      guidedHint: 'Use dict ("say/tell") after un- + pre-, then end with -able.',
      microLesson: {
        ruleTitle: 'Root dict = Say or Tell',
        ruleBody: 'The Latin root dict appears in predict, contradict, and verdict — always linked to speaking or declaring.',
        workedExamples: [{ word: 'unpredictable', breakdown: '[un- not] + [pre- before] + [dict tell] + [-able able]', cue: 'Cannot be told ahead of time.' }],
        checkPrompt: 'Which tiles build "to speak against a claim"?',
        checkStimulus: 'contra- (against) + dict (speak)',
        checkChoices: ['contra + dict', 'pre + tract'], checkAnswer: 0,
      },
    },
    {
      id: 'mb_s13_1', itemType: 'morpheme_tile_build', source: 'interactive_morpheme',
      step: 13, strand: 'structural', powerUpStrand: 'word_study',
      skillCode: 'morpheme_tile_build_s13', skillGroup: 'morpheme_tile_build', skillName: 'Morpheme Word Builder',
      targetWord: 'chronological',
      prompt: 'Assemble the morpheme tiles to build the word meaning "arranged according to time order."',
      stimulus: 'Root + Root + Suffix',
      expectedMorphemes: [
        { text: 'chrono', role: 'root', meaning: 'time' },
        { text: 'log', role: 'root', meaning: 'word / order / study' },
        { text: 'ical', role: 'suffix', meaning: 'relating to' },
      ],
      tileBank: [
        { text: 'chrono', role: 'root', meaning: 'time' },
        { text: 'geo', role: 'root', meaning: 'earth' },
        { text: 'log', role: 'root', meaning: 'order / study' },
        { text: 'graph', role: 'root', meaning: 'write' },
        { text: 'ical', role: 'suffix', meaning: 'relating to' },
        { text: 'ist', role: 'suffix', meaning: 'person who' },
      ],
      guidedTileBank: [
        { text: 'chrono', role: 'root', meaning: 'time' },
        { text: 'log', role: 'root', meaning: 'order / study' },
        { text: 'ical', role: 'suffix', meaning: 'relating to' },
        { text: 'geo', role: 'root', meaning: 'earth' },
      ],
      choices: ['chrono + log + ical', 'geo + log + ical', 'chrono + graph + ical'], answer: 0,
      guidedChoices: ['chrono + log + ical', 'geo + log + ical'], guidedAnswer: 0,
      visualCue: 'chrono (time) + log (order/account) + -ical (relating to)',
      guidedHint: 'Start with the Greek root for time (chrono), then log, then adjective ending -ical.',
      microLesson: {
        ruleTitle: 'Greek Combining Forms',
        ruleBody: 'Greek roots like chrono (time), bio (life), and geo (earth) combine directly with log (study/order) and graph (write).',
        workedExamples: [{ word: 'chronological', breakdown: '[chrono time] + [log order] + [-ical relating to]', cue: 'In time order.' }],
        checkPrompt: 'Which Greek parts mean "relating to earth study"?',
        checkStimulus: 'geo (earth) + log (study) + -ical',
        checkChoices: ['geo + log + ical', 'chrono + log + ical'], checkAnswer: 0,
      },
    },
    {
      id: 'mb_s14_1', itemType: 'morpheme_tile_build', source: 'interactive_morpheme',
      step: 14, strand: 'structural', powerUpStrand: 'word_study',
      skillCode: 'morpheme_tile_build_s14', skillGroup: 'morpheme_tile_build', skillName: 'Morpheme Word Builder',
      targetWord: 'interdependent',
      prompt: 'Assemble the morpheme tiles to build the word meaning "relying mutually between one another."',
      stimulus: 'Prefix + Prefix + Root + Suffix',
      expectedMorphemes: [
        { text: 'inter', role: 'prefix', meaning: 'between / mutual' },
        { text: 'de', role: 'prefix', meaning: 'from / down' },
        { text: 'pend', role: 'root', meaning: 'hang / rely' },
        { text: 'ent', role: 'suffix', meaning: 'characterized by' },
      ],
      tileBank: [
        { text: 'inter', role: 'prefix', meaning: 'between' },
        { text: 'sub', role: 'prefix', meaning: 'under' },
        { text: 'de', role: 'prefix', meaning: 'from' },
        { text: 'pend', role: 'root', meaning: 'hang / rely' },
        { text: 'cred', role: 'root', meaning: 'believe' },
        { text: 'ent', role: 'suffix', meaning: 'state / quality' },
      ],
      guidedTileBank: [
        { text: 'inter', role: 'prefix', meaning: 'between' },
        { text: 'de', role: 'prefix', meaning: 'from' },
        { text: 'pend', role: 'root', meaning: 'hang / rely' },
        { text: 'ent', role: 'suffix', meaning: 'quality' },
        { text: 'sub', role: 'prefix', meaning: 'under' },
      ],
      choices: ['inter + de + pend + ent', 'sub + de + pend + ent', 'inter + de + cred + ent'], answer: 0,
      guidedChoices: ['inter + de + pend + ent', 'sub + de + pend + ent'], guidedAnswer: 0,
      visualCue: 'inter- (between) + de- (from) + pend (rely/hang) + -ent',
      guidedHint: '"Between" = inter-, followed by depend (de + pend) and adjective suffix -ent.',
      microLesson: {
        ruleTitle: 'Prefix inter- (Between / Mutual)',
        ruleBody: 'inter- signals connection across two or more parts (interdependent, interact, international).',
        workedExamples: [{ word: 'interdependent', breakdown: '[inter- mutual] + [de- from] + [pend rely] + [-ent]', cue: 'Relying on each other.' }],
        checkPrompt: 'Which prefix means "between nations"?',
        checkStimulus: '___ + national',
        checkChoices: ['inter + national', 'sub + national'], checkAnswer: 0,
      },
    },
    {
      id: 'mb_s15_1', itemType: 'morpheme_tile_build', source: 'interactive_morpheme',
      step: 15, strand: 'structural', powerUpStrand: 'word_study',
      skillCode: 'morpheme_tile_build_s15', skillGroup: 'morpheme_tile_build', skillName: 'Morpheme Word Builder',
      targetWord: 'irreversible',
      prompt: 'Assemble the morpheme tiles to build the word meaning "not capable of being turned back."',
      stimulus: 'Assimilated Prefix + Prefix + Root + Suffix',
      expectedMorphemes: [
        { text: 'ir', role: 'prefix', meaning: 'not (in- before r)' },
        { text: 're', role: 'prefix', meaning: 'back' },
        { text: 'vers', role: 'root', meaning: 'turn' },
        { text: 'ible', role: 'suffix', meaning: 'capable of' },
      ],
      tileBank: [
        { text: 'ir', role: 'prefix', meaning: 'not (before r)' },
        { text: 'il', role: 'prefix', meaning: 'not (before l)' },
        { text: 're', role: 'prefix', meaning: 'back' },
        { text: 'vers', role: 'root', meaning: 'turn' },
        { text: 'rupt', role: 'root', meaning: 'break' },
        { text: 'ible', role: 'suffix', meaning: 'capable of' },
      ],
      guidedTileBank: [
        { text: 'ir', role: 'prefix', meaning: 'not (before r)' },
        { text: 're', role: 'prefix', meaning: 'back' },
        { text: 'vers', role: 'root', meaning: 'turn' },
        { text: 'ible', role: 'suffix', meaning: 'capable of' },
        { text: 'il', role: 'prefix', meaning: 'not (before l)' },
      ],
      choices: ['ir + re + vers + ible', 'il + re + vers + ible', 'ir + re + rupt + ible'], answer: 0,
      guidedChoices: ['ir + re + vers + ible', 'il + re + vers + ible'], guidedAnswer: 0,
      visualCue: 'ir- (not, assimilates before r) + re- (back) + vers (turn) + -ible',
      guidedHint: 'Before the letter r, negative prefix in- changes to ir- (creating double r in irreversible).',
      microLesson: {
        ruleTitle: 'Assimilated Prefixes (in- -> ir-, il-, im-)',
        ruleBody: 'The prefix in- ("not") matches the next consonant for smoother pronunciation: ir- before r, il- before l, im- before m/p/b.',
        workedExamples: [{ word: 'irreversible', breakdown: '[ir- not] + [re- back] + [vers turn] + [-ible able]', cue: 'Double r marks ir- + re-.' }],
        checkPrompt: 'Which assimilated prefix attaches to "logical"?',
        checkStimulus: 'not + logical',
        checkChoices: ['il + logical', 'ir + logical'], checkAnswer: 0,
      },
    },
    {
      id: 'mb_s16_1', itemType: 'morpheme_tile_build', source: 'interactive_morpheme',
      step: 16, strand: 'structural', powerUpStrand: 'word_study',
      skillCode: 'morpheme_tile_build_s16', skillGroup: 'morpheme_tile_build', skillName: 'Morpheme Word Builder',
      targetWord: 'inconclusive',
      prompt: 'Assemble the morpheme tiles to build the word meaning "not bringing an argument to a firm close."',
      stimulus: 'Prefix + Prefix + Root + Suffix',
      expectedMorphemes: [
        { text: 'in', role: 'prefix', meaning: 'not' },
        { text: 'con', role: 'prefix', meaning: 'completely / together' },
        { text: 'clus', role: 'root', meaning: 'shut / close' },
        { text: 'ive', role: 'suffix', meaning: 'tending to' },
      ],
      tileBank: [
        { text: 'in', role: 'prefix', meaning: 'not' },
        { text: 'con', role: 'prefix', meaning: 'completely' },
        { text: 'ex', role: 'prefix', meaning: 'out' },
        { text: 'clus', role: 'root', meaning: 'close / shut' },
        { text: 'duct', role: 'root', meaning: 'lead' },
        { text: 'ive', role: 'suffix', meaning: 'tending to' },
      ],
      guidedTileBank: [
        { text: 'in', role: 'prefix', meaning: 'not' },
        { text: 'con', role: 'prefix', meaning: 'completely' },
        { text: 'clus', role: 'root', meaning: 'close / shut' },
        { text: 'ive', role: 'suffix', meaning: 'tending to' },
        { text: 'ex', role: 'prefix', meaning: 'out' },
      ],
      choices: ['in + con + clus + ive', 'in + ex + clus + ive', 'in + con + duct + ive'], answer: 0,
      guidedChoices: ['in + con + clus + ive', 'in + ex + clus + ive'], guidedAnswer: 0,
      visualCue: 'in- (not) + con- (completely) + clus (close) + -ive',
      guidedHint: 'Combine in- ("not") + con- ("completely") + clus ("close") + -ive.',
      microLesson: {
        ruleTitle: 'Root clud/clus = Close or Shut',
        ruleBody: 'The Latin root clud/clus builds conclude, exclude, include, and inconclusive.',
        workedExamples: [{ word: 'inconclusive', breakdown: '[in- not] + [con- completely] + [clus close] + [-ive]', cue: 'Not closing the question decisively.' }],
        checkPrompt: 'Which tiles build "leaving something shut out"?',
        checkStimulus: 'ex- (out) + clus (shut) + -ive',
        checkChoices: ['ex + clus + ive', 'in + duct + ive'], checkAnswer: 0,
      },
    },
  ];

  // 8C. Mini Graphic-Organizer Slot Match (Comprehension Steps 8-16)
  var ORGANIZER_SLOT_ITEMS = [
    {
      id: 'org_s8_1', itemType: 'organizer_slot_match', source: 'interactive_organizer',
      step: 8, strand: 'comprehension', powerUpStrand: 'comprehension',
      skillCode: 'organizer_slot_match_s8', skillGroup: 'organizer_slot_match', skillName: 'Graphic Organizer Mapping',
      targetWord: 'organizer',
      organizerType: 'main_idea', organizerTitle: 'Main Idea & Key Details',
      prompt: 'Read the paragraph, then place each detail card into its matching Main Idea or Supporting Detail slot.',
      passage: 'Beavers reshape forest streams into thriving wetlands. By stacking willow branches and mud into sturdy dams, they create calm ponds. Those ponds shelter frogs, dragonflies, and young trout during dry summer weeks.',
      slots: [
        { id: 'main', label: 'Main Idea (Big Point)', expectedCardId: 'c1' },
        { id: 'detail1', label: 'Supporting Detail 1 (How)', expectedCardId: 'c2' },
        { id: 'detail2', label: 'Supporting Detail 2 (Result)', expectedCardId: 'c3' },
      ],
      cards: [
        { id: 'c2', text: 'Beavers stack willow branches and mud into sturdy dams.' },
        { id: 'c3', text: 'Calm ponds shelter frogs, dragonflies, and young trout in dry weeks.' },
        { id: 'c1', text: 'Beavers reshape forest streams into thriving wetlands.' },
      ],
      choices: ['Main -> reshape streams | Detail 1 -> stack dams | Detail 2 -> shelter wildlife', 'Swapped Main Idea and Detail'], answer: 0,
      guidedChoices: ['Main -> reshape streams | Detail 1 -> stack dams | Detail 2 -> shelter wildlife', 'Swapped Main Idea and Detail'], guidedAnswer: 0,
      visualCue: 'The Main Idea covers the whole paragraph; details explain HOW and WHAT happens.',
      guidedHint: 'Put the broad summary sentence in Main Idea, then match "How" (dams) and "Result" (ponds shelter wildlife).',
      microLesson: {
        ruleTitle: 'Distinguish Main Idea from Supporting Details',
        ruleBody: 'The main idea states the overall point of the whole paragraph; supporting details prove or explain that point.',
        workedExamples: [{ word: 'Main Idea', breakdown: 'Big umbrella claim -> backed by specific how/result details.', cue: 'Check which card covers all other cards.' }],
        checkPrompt: 'Which statement is a Main Idea rather than one single detail?',
        checkStimulus: 'Compare scope.',
        checkChoices: ['School gardens give students hands-on science and math practice.', 'Third graders measured radish sprouts with wooden rulers on Friday.'],
        checkAnswer: 0,
      },
    },
    {
      id: 'org_s9_1', itemType: 'organizer_slot_match', source: 'interactive_organizer',
      step: 9, strand: 'comprehension', powerUpStrand: 'comprehension',
      skillCode: 'organizer_slot_match_s9', skillGroup: 'organizer_slot_match', skillName: 'Graphic Organizer Mapping',
      targetWord: 'organizer',
      organizerType: 'cause_effect', organizerTitle: 'Cause & Effect Map',
      prompt: 'Map the triggering Cause and the resulting Effect into the organizer slots.',
      passage: 'Volunteers replaced compacted gravel beside the steep footpath with deep-rooted native grasses. When autumn storms hit, rainwater soaked cleanly into the soil instead of washing mud across the sidewalk.',
      slots: [
        { id: 'cause', label: 'Cause (Triggering Action)', expectedCardId: 'c1' },
        { id: 'effect', label: 'Effect (Measurable Result)', expectedCardId: 'c2' },
      ],
      cards: [
        { id: 'c2', text: 'Rainwater soaked into the soil instead of washing mud onto the sidewalk.' },
        { id: 'c1', text: 'Volunteers planted deep-rooted native grasses beside the sloped footpath.' },
        { id: 'c3', text: 'Park visitors carried yellow umbrellas on windy mornings.', distractor: true },
      ],
      choices: ['Cause -> planted native grasses | Effect -> water soaked into soil', 'Reversed Cause and Effect'], answer: 0,
      guidedChoices: ['Cause -> planted native grasses | Effect -> water soaked into soil', 'Reversed Cause and Effect'], guidedAnswer: 0,
      visualCue: 'Cause happens FIRST and triggers the change; Effect is the outcome.',
      guidedHint: 'Ask: what action did volunteers take first? Place that in Cause and the storm result in Effect.',
      microLesson: {
        ruleTitle: 'Trace Cause -> Effect Direction',
        ruleBody: 'Test your slots with "BECAUSE [Cause], [Effect] happened." If it sounds backwards, swap them.',
        workedExamples: [{ word: 'Because', breakdown: 'Because grasses were planted -> rainwater soaked in cleanly.', cue: 'Cause precedes Effect.' }],
        checkPrompt: 'In "Because frost cracked the pipes, crews shut off water," which is the Cause?',
        checkStimulus: 'Find the trigger.',
        checkChoices: ['Frost cracked the pipes', 'Crews shut off water'], checkAnswer: 0,
      },
    },
    {
      id: 'org_s10_1', itemType: 'organizer_slot_match', source: 'interactive_organizer',
      step: 10, strand: 'comprehension', powerUpStrand: 'comprehension',
      skillCode: 'organizer_slot_match_s10', skillGroup: 'organizer_slot_match', skillName: 'Graphic Organizer Mapping',
      targetWord: 'organizer',
      organizerType: 'claim_evidence', organizerTitle: 'Claim & Evidence Frame',
      prompt: 'Sort each card into the author\'s Claim and the specific Evidence that backs it up.',
      passage: 'Extending library evening hours boosts neighborhood study access. In the first month after staying open until 8 p.m., teen computer checkouts rose 42 percent and homework tutoring seats filled every night.',
      slots: [
        { id: 'claim', label: 'Author Claim', expectedCardId: 'c1' },
        { id: 'evidence', label: 'Supporting Evidence', expectedCardId: 'c2' },
      ],
      cards: [
        { id: 'c2', text: 'Teen computer checkouts rose 42% and tutoring seats filled nightly after 8 p.m. hours began.' },
        { id: 'c1', text: 'Extending evening library hours boosts neighborhood study access.' },
        { id: 'c3', text: 'The library building features tall brick windows facing Main Street.', distractor: true },
      ],
      choices: ['Claim -> evening hours boost access | Evidence -> 42% jump in checkouts', 'Swapped Claim and Evidence'], answer: 0,
      guidedChoices: ['Claim -> evening hours boost access | Evidence -> 42% jump in checkouts', 'Swapped Claim and Evidence'], guidedAnswer: 0,
      visualCue: 'Claim = debatable conclusion; Evidence = data/facts proving it.',
      guidedHint: 'Put the general conclusion in Claim and the 42% figure in Supporting Evidence.',
      microLesson: {
        ruleTitle: 'Separate Claim from Evidence',
        ruleBody: 'A claim states the author\'s position; evidence supplies concrete numbers, examples, or observations that support it.',
        workedExamples: [{ word: 'Evidence', breakdown: 'Claim: boosts access -> Evidence: checkouts rose 42%.', cue: 'Numbers & observations = evidence.' }],
        checkPrompt: 'Which statement functions as Evidence rather than a Claim?',
        checkStimulus: 'Compare position vs. data.',
        checkChoices: ['Survey logs showed 85% of cyclists used the new bike rack.', 'Safe bike parking improves daily commutes.'], checkAnswer: 0,
      },
    },
    {
      id: 'org_s11_1', itemType: 'organizer_slot_match', source: 'interactive_organizer',
      step: 11, strand: 'comprehension', powerUpStrand: 'comprehension',
      skillCode: 'organizer_slot_match_s11', skillGroup: 'organizer_slot_match', skillName: 'Graphic Organizer Mapping',
      targetWord: 'organizer',
      organizerType: 'cause_effect', organizerTitle: 'Cause -> Mechanism -> Effect',
      prompt: 'Map the Cause, Mechanism, and Effect from this environmental engineering summary.',
      passage: 'City planners replaced solid blacktop schoolyards with porous paving bricks. Rain drains rapidly through sandy joints between the bricks into gravel beds below. As a result, nearby storm sewers no longer overflow during intense cloudbursts.',
      slots: [
        { id: 'cause', label: 'Cause (Change Made)', expectedCardId: 'c1' },
        { id: 'mech', label: 'Mechanism (How It Works)', expectedCardId: 'c2' },
        { id: 'effect', label: 'Effect (Outcome)', expectedCardId: 'c3' },
      ],
      cards: [
        { id: 'c3', text: 'Nearby storm sewers stop overflowing during intense cloudbursts.' },
        { id: 'c1', text: 'Planners replaced solid blacktop with porous paving bricks.' },
        { id: 'c2', text: 'Rain drains through sandy joints into underground gravel beds.' },
      ],
      choices: ['Cause -> porous bricks | Mechanism -> drains to gravel | Effect -> sewers stop overflowing', 'Reordered steps'], answer: 0,
      guidedChoices: ['Cause -> porous bricks | Mechanism -> drains to gravel | Effect -> sewers stop overflowing', 'Reordered steps'], guidedAnswer: 0,
      visualCue: 'Follow the chain: Change Made -> How It Works -> Resulting Outcome.',
      guidedHint: 'Start with installing porous bricks, place drainage into gravel in the middle, and sewer protection last.',
      microLesson: {
        ruleTitle: 'Chain Cause -> Mechanism -> Effect',
        ruleBody: 'Informational texts explain not just what changed, but HOW the change physically produces the final result.',
        workedExamples: [{ word: 'Mechanism', breakdown: 'Porous bricks -> water drains into gravel -> no sewer overflow.', cue: 'Middle link connects start to outcome.' }],
        checkPrompt: 'In "Insulation traps pockets of still air, reducing heat loss," what is the Mechanism?',
        checkStimulus: 'Find the "how" link.',
        checkChoices: ['Trapping pockets of still air', 'Reducing winter heat loss'], checkAnswer: 0,
      },
    },
    {
      id: 'org_s12_1', itemType: 'organizer_slot_match', source: 'interactive_organizer',
      step: 12, strand: 'comprehension', powerUpStrand: 'comprehension',
      skillCode: 'organizer_slot_match_s12', skillGroup: 'organizer_slot_match', skillName: 'Graphic Organizer Mapping',
      targetWord: 'organizer',
      organizerType: 'claim_evidence', organizerTitle: 'Claim, Evidence & Reasoning',
      prompt: 'Map the Claim, Evidence, and Reasoning cards into the three organizer slots.',
      passage: 'Adding community repair cafes cuts electronic waste meaningfully. Across twelve monthly sessions, volunteer technicians restored 64 percent of lamps, mixers, and radios brought in by residents. Keeping working devices in service delays landfill dumping and reduces demand for newly mined metals.',
      slots: [
        { id: 'claim', label: 'Claim', expectedCardId: 'c1' },
        { id: 'evidence', label: 'Evidence (Data)', expectedCardId: 'c2' },
        { id: 'reasoning', label: 'Reasoning (Why It Matters)', expectedCardId: 'c3' },
      ],
      cards: [
        { id: 'c3', text: 'Keeping devices in service delays landfill dumping and reduces mining demand.' },
        { id: 'c1', text: 'Community repair cafes cut electronic waste meaningfully.' },
        { id: 'c2', text: 'Volunteers restored 64% of lamps, mixers, and radios across twelve sessions.' },
      ],
      choices: ['Claim -> cut e-waste | Evidence -> 64% restored | Reasoning -> delays dumping', 'Misaligned CER slots'], answer: 0,
      guidedChoices: ['Claim -> cut e-waste | Evidence -> 64% restored | Reasoning -> delays dumping', 'Misaligned CER slots'], guidedAnswer: 0,
      visualCue: 'Claim = argument; Evidence = 64% statistic; Reasoning = link to reduced waste.',
      guidedHint: 'Match the 64% data to Evidence, then place the explanation of WHY repair lowers waste in Reasoning.',
      microLesson: {
        ruleTitle: 'Claim -> Evidence -> Reasoning (CER)',
        ruleBody: 'Reasoning bridges the evidence back to the claim by explaining WHY the data proves the point.',
        workedExamples: [{ word: 'Reasoning', breakdown: '64% restored (Evidence) -> delays dumping & mining (Reasoning).', cue: 'Explains the logical link.' }],
        checkPrompt: 'Which card plays the role of Reasoning?',
        checkStimulus: 'Compare data vs. explanation.',
        checkChoices: ['Slower traffic speeds give drivers extra braking distance to prevent injuries.', 'Average speeds dropped from 35 mph to 24 mph on Elm Street.'],
        checkAnswer: 0,
      },
    },
    {
      id: 'org_s13_1', itemType: 'organizer_slot_match', source: 'interactive_organizer',
      step: 13, strand: 'comprehension', powerUpStrand: 'comprehension',
      skillCode: 'organizer_slot_match_s13', skillGroup: 'organizer_slot_match', skillName: 'Graphic Organizer Mapping',
      targetWord: 'organizer',
      organizerType: 'main_idea', organizerTitle: 'Central Idea & Cross-Evidence',
      prompt: 'Place the Central Idea and both supporting details into the graphic organizer.',
      passage: 'Urban tree canopies perform double duty for city blocks. Broad leaves intercept summer heat, lowering sidewalk temperatures by up to ten degrees. Beneath the soil, root networks absorb storm water that would otherwise flood basements.',
      slots: [
        { id: 'main', label: 'Central Idea', expectedCardId: 'c1' },
        { id: 'detail1', label: 'Detail 1 (Heat Benefit)', expectedCardId: 'c2' },
        { id: 'detail2', label: 'Detail 2 (Water Benefit)', expectedCardId: 'c3' },
      ],
      cards: [
        { id: 'c2', text: 'Broad leaves cool summer sidewalks by up to ten degrees.' },
        { id: 'c1', text: 'Urban tree canopies perform double duty for city blocks.' },
        { id: 'c3', text: 'Root networks absorb storm water before it floods basements.' },
      ],
      choices: ['Central -> double duty | Detail 1 -> heat | Detail 2 -> storm water', 'Swapped slots'], answer: 0,
      guidedChoices: ['Central -> double duty | Detail 1 -> heat | Detail 2 -> storm water', 'Swapped slots'], guidedAnswer: 0,
      visualCue: 'Look for the umbrella idea ("double duty") supported by two distinct functions.',
      guidedHint: 'Match "double duty" to Central Idea, leaves/heat to Detail 1, and roots/water to Detail 2.',
      microLesson: {
        ruleTitle: 'Map Two Branches Under One Central Idea',
        ruleBody: 'When an author signals "double duty" or "two ways," expect two distinct supporting branches under the central idea.',
        workedExamples: [{ word: 'Structure', breakdown: 'Double duty -> Branch 1 (cooling) + Branch 2 (flood control).', cue: 'Track the signal phrase.' }],
        checkPrompt: 'Which phrase signals a two-branch central idea?',
        checkStimulus: 'Spot structural cues.',
        checkChoices: ['Wetlands protect coastal towns in two major ways.', 'A heron stood quietly beside the cattails.'], checkAnswer: 0,
      },
    },
    {
      id: 'org_s14_1', itemType: 'organizer_slot_match', source: 'interactive_organizer',
      step: 14, strand: 'comprehension', powerUpStrand: 'comprehension',
      skillCode: 'organizer_slot_match_s14', skillGroup: 'organizer_slot_match', skillName: 'Graphic Organizer Mapping',
      targetWord: 'organizer',
      organizerType: 'claim_evidence', organizerTitle: 'Claim, Counterclaim & Rebuttal',
      prompt: 'Map the Claim, Counterclaim, and Rebuttal from this civic policy excerpt.',
      passage: 'Dedicated bus lanes improve regional commuting reliability. Critics warn that removing one car lane could slow private drivers on main avenues. However, corridor traffic studies show moving forty riders per bus reduces total vehicle volume and steadies travel times for everyone.',
      slots: [
        { id: 'claim', label: 'Main Claim', expectedCardId: 'c1' },
        { id: 'counter', label: 'Counterclaim (Objection)', expectedCardId: 'c2' },
        { id: 'rebuttal', label: 'Rebuttal (Evidence Response)', expectedCardId: 'c3' },
      ],
      cards: [
        { id: 'c2', text: 'Critics warn removing one car lane could slow private drivers.' },
        { id: 'c3', text: 'Studies show buses cut total vehicle volume and steady travel times overall.' },
        { id: 'c1', text: 'Dedicated bus lanes improve regional commuting reliability.' },
      ],
      choices: ['Claim -> reliability | Counter -> critics warn | Rebuttal -> studies show', 'Misaligned argument slots'], answer: 0,
      guidedChoices: ['Claim -> reliability | Counter -> critics warn | Rebuttal -> studies show', 'Misaligned argument slots'], guidedAnswer: 0,
      visualCue: '"Critics warn" signals the Counterclaim; "However, studies show" signals the Rebuttal.',
      guidedHint: 'Spot attribution cues: "Critics warn" -> Counterclaim; "However..." -> Rebuttal.',
      microLesson: {
        ruleTitle: 'Track Claim -> Counterclaim -> Rebuttal',
        ruleBody: 'Strong arguments acknowledge an objection ("Critics warn...") and answer it with evidence ("However, studies show...").',
        workedExamples: [{ word: 'Rebuttal', breakdown: 'Objection: slows cars -> Rebuttal: reduces total volume.', cue: '"However" pivots to the rebuttal.' }],
        checkPrompt: 'Which cue phrase introduces a Counterclaim?',
        checkStimulus: 'Compare transitions.',
        checkChoices: ['Skeptics argue that startup costs may strain budgets.', 'Therefore, the data confirms the main thesis.'], checkAnswer: 0,
      },
    },
    {
      id: 'org_s15_1', itemType: 'organizer_slot_match', source: 'interactive_organizer',
      step: 15, strand: 'comprehension', powerUpStrand: 'comprehension',
      skillCode: 'organizer_slot_match_s15', skillGroup: 'organizer_slot_match', skillName: 'Graphic Organizer Mapping',
      targetWord: 'organizer',
      organizerType: 'cause_effect', organizerTitle: 'Multi-Step Cause & Effect',
      prompt: 'Map the Initial Cause, Intermediate Effect, and Long-Term Effect from this marine ecology note.',
      passage: 'Warmer ocean currents shifted cold-water kelp beds farther north along the coast. Without dense kelp fronds, juvenile rockfish lost sheltered nursery habitat. Over five seasons, commercial harbors recorded smaller rockfish harvests across the southern bay.',
      slots: [
        { id: 'cause', label: 'Initial Cause', expectedCardId: 'c1' },
        { id: 'mid', label: 'Intermediate Effect', expectedCardId: 'c2' },
        { id: 'final', label: 'Long-Term Effect', expectedCardId: 'c3' },
      ],
      cards: [
        { id: 'c3', text: 'Southern harbors recorded smaller rockfish harvests over five seasons.' },
        { id: 'c2', text: 'Juvenile rockfish lost sheltered kelp nursery habitat.' },
        { id: 'c1', text: 'Warmer currents shifted cold-water kelp beds farther north.' },
      ],
      choices: ['Cause -> warmer currents | Mid -> lost nursery | Final -> smaller harvests', 'Disordered chain'], answer: 0,
      guidedChoices: ['Cause -> warmer currents | Mid -> lost nursery | Final -> smaller harvests', 'Disordered chain'], guidedAnswer: 0,
      visualCue: 'Follow ecological dominoes: Currents/Kelp -> Fish Habitat -> Harbor Harvest.',
      guidedHint: 'Start with warmer currents shifting kelp, place habitat loss second, and 5-season harvest change last.',
      microLesson: {
        ruleTitle: 'Trace Cascading Cause-Effect Chains',
        ruleBody: 'In science writing, an early effect becomes the cause of the next event — verify the chronological order.',
        workedExamples: [{ word: 'Cascade', breakdown: 'Warm currents -> kelp recedes -> habitat shrinks -> smaller harvest.', cue: 'Each step unlocks the next.' }],
        checkPrompt: 'Which event belongs FIRST in a causal chain?',
        checkStimulus: 'Find the initiating trigger.',
        checkChoices: ['Prolonged drought lowered reservoir levels.', 'Towns restricted lawn watering in August.'], checkAnswer: 0,
      },
    },
    {
      id: 'org_s16_1', itemType: 'organizer_slot_match', source: 'interactive_organizer',
      step: 16, strand: 'comprehension', powerUpStrand: 'comprehension',
      skillCode: 'organizer_slot_match_s16', skillGroup: 'organizer_slot_match', skillName: 'Graphic Organizer Mapping',
      targetWord: 'organizer',
      organizerType: 'claim_evidence', organizerTitle: 'Paired-Source Synthesis Map',
      prompt: 'Synthesize Source A, Source B, and the Qualified Conclusion into the organizer slots.',
      passage: 'Source A documents that geothermal heat pumps slash winter heating bills by 40 percent once installed. Source B notes that upfront drilling expenses remain steep for single homeowners. Together, the findings suggest neighborhood-scale shared loops may unlock geothermal savings while spreading installation costs.',
      slots: [
        { id: 'srcA', label: 'Source A (Benefit Evidence)', expectedCardId: 'c1' },
        { id: 'srcB', label: 'Source B (Constraint)', expectedCardId: 'c2' },
        { id: 'synth', label: 'Qualified Synthesis', expectedCardId: 'c3' },
      ],
      cards: [
        { id: 'c2', text: 'Upfront drilling expenses remain steep for single homeowners.' },
        { id: 'c3', text: 'Shared neighborhood loops may unlock savings while spreading installation costs.' },
        { id: 'c1', text: 'Geothermal heat pumps cut winter heating bills by 40% once installed.' },
      ],
      choices: ['Source A -> 40% bill cut | Source B -> drilling cost | Synthesis -> shared loops', 'Misaligned synthesis'], answer: 0,
      guidedChoices: ['Source A -> 40% bill cut | Source B -> drilling cost | Synthesis -> shared loops', 'Misaligned synthesis'], guidedAnswer: 0,
      visualCue: 'Combine Source A (savings) + Source B (cost barrier) -> Qualified Synthesis ("may unlock...").',
      guidedHint: 'Match 40% savings to Source A, steep drilling cost to Source B, and shared loops to Synthesis.',
      microLesson: {
        ruleTitle: 'Build a Qualified Synthesis Across Two Sources',
        ruleBody: 'Synthesis does not ignore constraints; it integrates benefits and barriers into a realistic, qualified conclusion.',
        workedExamples: [{ word: 'Synthesis', breakdown: 'Benefit (40% savings) + Barrier (upfront cost) -> Solution (shared loops).', cue: 'Bridges both sources.' }],
        checkPrompt: 'Which statement synthesizes both speed and safety from two reports?',
        checkStimulus: 'Find the integrated claim.',
        checkChoices: ['Phased testing can accelerate delivery while maintaining strict safety inspections.', 'Safety inspections take time.'], checkAnswer: 0,
      },
    },
  ];

  // 8D. K-2 Elkonin Sound-Box Tap & Map Manipulative (Steps 1-4)
  var ELKONIN_SOUND_TAP_ITEMS = [
    {
      id: 'elk_s1_at', itemType: 'elkonin_sound_tap', source: 'interactive_elkonin',
      step: 1, strand: 'phonological', skillCode: 'elkonin_tap_s1', skillGroup: 'elkonin_sound_tap',
      skillName: 'Elkonin Sound-Box Tap & Map', targetWord: 'at',
      prompt: 'Tap each sound box as you say AT slowly, then place the matching letter tiles.',
      stimulus: 'Say /a/ — /t/ (2 sounds).',
      boxes: ['a', 't'],
      tileBank: ['a', 't', 'm', 's', 'i'],
      guidedTileBank: ['a', 't', 'm'],
      choices: ['[a] [t]', '[t] [a]', '[i] [t]'], answer: 0,
      guidedChoices: ['[a] [t]', '[i] [t]'], guidedAnswer: 0,
      visualCue: 'Tap 2 boxes: /a/ first, /t/ second.',
      guidedHint: 'Box 1 is short /a/ (a). Box 2 is /t/ (t).',
      microLesson: {
        ruleTitle: 'Tap One Box for Each Spoken Sound',
        ruleBody: 'Stretch the word slowly and tap one Elkonin box for every sound you hear from left to right.',
        workedExamples: [{ word: 'at', breakdown: '[a] [t] (2 sounds)', cue: 'One tile per box.' }],
        checkPrompt: 'Which two boxes spell UP?',
        checkStimulus: 'Say /u/ — /p/.',
        checkChoices: ['[u] [p]', '[p] [u]'], checkAnswer: 0, fresh: true,
      },
    },
    {
      id: 'elk_s1_in', itemType: 'elkonin_sound_tap', source: 'interactive_elkonin',
      step: 1, strand: 'phonological', skillCode: 'elkonin_tap_s1', skillGroup: 'elkonin_sound_tap',
      skillName: 'Elkonin Sound-Box Tap & Map', targetWord: 'in',
      prompt: 'Tap each sound box as you say IN slowly, then place the matching letter tiles.',
      stimulus: 'Say /i/ — /n/ (2 sounds).',
      boxes: ['i', 'n'],
      tileBank: ['i', 'n', 'a', 'm', 't'],
      guidedTileBank: ['i', 'n', 'a'],
      choices: ['[i] [n]', '[n] [i]', '[a] [n]'], answer: 0,
      guidedChoices: ['[i] [n]', '[a] [n]'], guidedAnswer: 0,
      visualCue: 'Tap 2 boxes: /i/ first, /n/ second.',
      guidedHint: 'Box 1 is short /i/ (i). Box 2 is /n/ (n).',
      microLesson: {
        ruleTitle: 'Tap One Box for Each Spoken Sound',
        ruleBody: 'Listen for the first sound and ending sound in order as you tap each box.',
        workedExamples: [{ word: 'in', breakdown: '[i] [n] (2 sounds)', cue: 'Match each sound to its letter.' }],
        checkPrompt: 'Which two boxes spell ON?',
        checkStimulus: 'Say /o/ — /n/.',
        checkChoices: ['[o] [n]', '[n] [o]'], checkAnswer: 0, fresh: true,
      },
    },
    {
      id: 'elk_s2_sun', itemType: 'elkonin_sound_tap', source: 'interactive_elkonin',
      step: 2, strand: 'phonics', skillCode: 'elkonin_tap_s2', skillGroup: 'elkonin_sound_tap',
      skillName: 'Elkonin Sound-Box Tap & Map', targetWord: 'sun',
      prompt: 'Tap 3 Elkonin boxes for SUN, then place one letter tile in each box.',
      stimulus: 'Say /s/ — /u/ — /n/ (3 sounds).',
      boxes: ['s', 'u', 'n'],
      tileBank: ['s', 'u', 'n', 'a', 'm', 't'],
      guidedTileBank: ['s', 'u', 'n', 'a'],
      choices: ['[s] [u] [n]', '[s] [a] [n]', '[n] [u] [s]'], answer: 0,
      guidedChoices: ['[s] [u] [n]', '[s] [a] [n]'], guidedAnswer: 0,
      visualCue: '3 boxes: /s/ + short /u/ + /n/.',
      guidedHint: 'Start with s, listen for middle short /u/ (u), and finish with n.',
      microLesson: {
        ruleTitle: 'Map 3 Sounds in Left-to-Right Order',
        ruleBody: 'Every CVC word has 3 sound boxes: beginning consonant, middle short vowel, and ending consonant.',
        workedExamples: [{ word: 'sun', breakdown: '[s] [u] [n]', cue: 'Tap all 3 boxes first.' }],
        checkPrompt: 'Which 3 boxes spell RUN?',
        checkStimulus: 'Say /r/ — /u/ — /n/.',
        checkChoices: ['[r] [u] [n]', '[r] [a] [n]'], checkAnswer: 0, fresh: true,
      },
    },
    {
      id: 'elk_s2_map', itemType: 'elkonin_sound_tap', source: 'interactive_elkonin',
      step: 2, strand: 'phonics', skillCode: 'elkonin_tap_s2', skillGroup: 'elkonin_sound_tap',
      skillName: 'Elkonin Sound-Box Tap & Map', targetWord: 'map',
      prompt: 'Tap 3 Elkonin boxes for MAP, then place one letter tile in each box.',
      stimulus: 'Say /m/ — /a/ — /p/ (3 sounds).',
      boxes: ['m', 'a', 'p'],
      tileBank: ['m', 'a', 'p', 'o', 't', 'n'],
      guidedTileBank: ['m', 'a', 'p', 'o'],
      choices: ['[m] [a] [p]', '[m] [o] [p]', '[p] [a] [m]'], answer: 0,
      guidedChoices: ['[m] [a] [p]', '[m] [o] [p]'], guidedAnswer: 0,
      visualCue: '3 boxes: /m/ + short /a/ + /p/.',
      guidedHint: 'Box 1 is m, Box 2 is short /a/ (a), Box 3 is p.',
      microLesson: {
        ruleTitle: 'Check the Middle Short Vowel Box',
        ruleBody: 'Stretch the middle sound carefully so short /a/ (map) does not swap with short /o/ (mop).',
        workedExamples: [{ word: 'map', breakdown: '[m] [a] [p]', cue: 'Middle box holds short /a/.' }],
        checkPrompt: 'Which 3 boxes spell TAP?',
        checkStimulus: 'Say /t/ — /a/ — /p/.',
        checkChoices: ['[t] [a] [p]', '[t] [o] [p]'], checkAnswer: 0, fresh: true,
      },
    },
    {
      id: 'elk_s3_cat', itemType: 'elkonin_sound_tap', source: 'interactive_elkonin',
      step: 3, strand: 'phonics', skillCode: 'elkonin_tap_s3', skillGroup: 'elkonin_sound_tap',
      skillName: 'Elkonin Sound-Box Tap & Map', targetWord: 'cat',
      prompt: 'Tap 3 sound boxes for CAT, then place the matching tiles in order.',
      stimulus: 'Say /k/ — /a/ — /t/ (3 sounds).',
      boxes: ['c', 'a', 't'],
      tileBank: ['c', 'a', 't', 'o', 'p', 'n'],
      guidedTileBank: ['c', 'a', 't', 'o'],
      choices: ['[c] [a] [t]', '[c] [o] [t]', '[c] [a] [p]'], answer: 0,
      guidedChoices: ['[c] [a] [t]', '[c] [o] [t]'], guidedAnswer: 0,
      visualCue: '3 boxes: c + short a + t.',
      guidedHint: 'Use c before a for /k/, then short a, then ending t.',
      microLesson: {
        ruleTitle: 'Tap & Map Short-Vowel CVC Words',
        ruleBody: 'Tap one box for each phoneme (/k/ /a/ /t/) before placing each tile.',
        workedExamples: [{ word: 'cat', breakdown: '[c] [a] [t]', cue: '3 sounds = 3 boxes.' }],
        checkPrompt: 'Which 3 boxes spell HAT?',
        checkStimulus: 'Say /h/ — /a/ — /t/.',
        checkChoices: ['[h] [a] [t]', '[h] [o] [t]'], checkAnswer: 0, fresh: true,
      },
    },
    {
      id: 'elk_s3_dog', itemType: 'elkonin_sound_tap', source: 'interactive_elkonin',
      step: 3, strand: 'phonics', skillCode: 'elkonin_tap_s3', skillGroup: 'elkonin_sound_tap',
      skillName: 'Elkonin Sound-Box Tap & Map', targetWord: 'dog',
      prompt: 'Tap 3 sound boxes for DOG, then place the matching tiles in order.',
      stimulus: 'Say /d/ — /o/ — /g/ (3 sounds).',
      boxes: ['d', 'o', 'g'],
      tileBank: ['d', 'o', 'g', 'u', 't', 'b'],
      guidedTileBank: ['d', 'o', 'g', 'u'],
      choices: ['[d] [o] [g]', '[d] [u] [g]', '[b] [o] [g]'], answer: 0,
      guidedChoices: ['[d] [o] [g]', '[d] [u] [g]'], guidedAnswer: 0,
      visualCue: '3 boxes: /d/ + short /o/ + /g/.',
      guidedHint: 'Listen closely to middle short /o/ (o) and ending /g/ (g).',
      microLesson: {
        ruleTitle: 'Hear Short /o/ vs. Short /u/',
        ruleBody: 'Say the middle vowel aloud: /o/ opens wide (dog), while /u/ is relaxed (dug).',
        workedExamples: [{ word: 'dog', breakdown: '[d] [o] [g]', cue: 'Middle box = o.' }],
        checkPrompt: 'Which 3 boxes spell LOG?',
        checkStimulus: 'Say /l/ — /o/ — /g/.',
        checkChoices: ['[l] [o] [g]', '[l] [u] [g]'], checkAnswer: 0, fresh: true,
      },
    },
    {
      id: 'elk_s4_ship', itemType: 'elkonin_sound_tap', source: 'interactive_elkonin',
      step: 4, strand: 'phonics', skillCode: 'elkonin_tap_s4', skillGroup: 'elkonin_sound_tap',
      skillName: 'Elkonin Sound-Box Tap & Map', targetWord: 'ship',
      prompt: 'Tap 3 Elkonin boxes for SHIP — remember digraph SH shares ONE sound box!',
      stimulus: 'Say /sh/ — /i/ — /p/ (3 sounds, 4 letters).',
      boxes: ['sh', 'i', 'p'],
      tileBank: ['sh', 'ch', 'i', 'o', 'p', 't'],
      guidedTileBank: ['sh', 'ch', 'i', 'p'],
      choices: ['[sh] [i] [p]', '[ch] [i] [p]', '[sh] [o] [p]'], answer: 0,
      guidedChoices: ['[sh] [i] [p]', '[ch] [i] [p]'], guidedAnswer: 0,
      visualCue: 'Digraph sh = 1 box, short i = 1 box, p = 1 box.',
      guidedHint: 'Put the whole digraph tile sh in Box 1, then i, then p.',
      microLesson: {
        ruleTitle: 'Two-Letter Digraphs Share ONE Sound Box',
        ruleBody: 'Because sh, ch, th, and ck make one single sound, both letters sit together inside one Elkonin box.',
        workedExamples: [{ word: 'ship', breakdown: '[sh] [i] [p] (3 sounds)', cue: 'sh fits in 1 box.' }],
        checkPrompt: 'Which 3 boxes map FISH?',
        checkStimulus: 'Say /f/ — /i/ — /sh/.',
        checkChoices: ['[f] [i] [sh]', '[f] [i] [ch]'], checkAnswer: 0, fresh: true,
      },
    },
    {
      id: 'elk_s4_chin', itemType: 'elkonin_sound_tap', source: 'interactive_elkonin',
      step: 4, strand: 'phonics', skillCode: 'elkonin_tap_s4', skillGroup: 'elkonin_sound_tap',
      skillName: 'Elkonin Sound-Box Tap & Map', targetWord: 'chin',
      prompt: 'Tap 3 Elkonin boxes for CHIN — place digraph CH together in Box 1.',
      stimulus: 'Say /ch/ — /i/ — /n/ (3 sounds, 4 letters).',
      boxes: ['ch', 'i', 'n'],
      tileBank: ['ch', 'sh', 'i', 'a', 'n', 'p'],
      guidedTileBank: ['ch', 'sh', 'i', 'n'],
      choices: ['[ch] [i] [n]', '[sh] [i] [n]', '[ch] [a] [n]'], answer: 0,
      guidedChoices: ['[ch] [i] [n]', '[sh] [i] [n]'], guidedAnswer: 0,
      visualCue: 'Digraph ch = 1 box, short i = 1 box, n = 1 box.',
      guidedHint: 'Put ch in Box 1 for the crisp /ch/ burst, then i, then n.',
      microLesson: {
        ruleTitle: 'Contrast /ch/ vs. /sh/ in Box 1',
        ruleBody: '/ch/ starts with a crisp tongue tap (chin), while /sh/ flows smoothly (shin). Both fit inside one box.',
        workedExamples: [{ word: 'chin', breakdown: '[ch] [i] [n] (3 sounds)', cue: 'ch sits together in Box 1.' }],
        checkPrompt: 'Which 3 boxes map CHAT?',
        checkStimulus: 'Say /ch/ — /a/ — /t/.',
        checkChoices: ['[ch] [a] [t]', '[sh] [a] [t]'], checkAnswer: 0, fresh: true,
      },
    },
  ];

  function getElkoninItemsForStep(step) {
    var s = Math.round(Number(step) || 1);
    return ELKONIN_SOUND_TAP_ITEMS.filter(function (it) { return it.step === s; });
  }

  function getInteractiveNonMcForStep(step) {
    var s = Math.round(Number(step) || 1);
    var out = [];
    var markFresh = function (it) {
      if (it && it.microLesson && !it.microLesson.fresh) {
        return Object.assign({}, it, { microLesson: Object.assign({}, it.microLesson, { fresh: true }) });
      }
      return it;
    };
    TEXT_EVIDENCE_ITEMS.forEach(function (it) { if (it.step === s) out.push(markFresh(it)); });
    MORPHEME_BUILDER_ITEMS.forEach(function (it) { if (it.step === s) out.push(markFresh(it)); });
    ORGANIZER_SLOT_ITEMS.forEach(function (it) { if (it.step === s) out.push(markFresh(it)); });
    return out;
  }

  // ==================== 9. BONUS DECODABLE & FLUENCY LIBRARY (16 STEP 1-16 BONUS READS = 32 TOTAL) ====================
  // Stored cleanly alongside the 16 primary MINI_BOOKS without disturbing mb:<step>:<pageIdx> audio shard indices.
  var BONUS_MINI_BOOKS = {
    1: {
      step: 1, id: 'bonus_step_1', bookVariant: 'bonus',
      title: 'Sun, Bug, and the Red Rug', patternFocus: 'Rhyme & first sounds',
      focusWords: ['sun', 'bug', 'rug', 'hat', 'cat', 'map'],
      pages: [
        { scene: 'meadow', text: 'A small bug sits on a warm red rug.', focusWords: ['bug', 'rug'] },
        { scene: 'meadow', text: 'The bright sun shines on a big tan hat.', focusWords: ['sun', 'hat'] },
        { scene: 'pond', text: 'A soft cat taps the map by the pond.', focusWords: ['cat', 'map'] },
        { scene: 'cottage', text: 'Bug, cat, and hat rest in the sun!', focusWords: ['Bug', 'cat', 'hat', 'sun'] },
      ],
      checkQuestions: [
        { prompt: 'Where did the small bug sit?', choices: ['On a warm red rug', 'Inside a wet boat', 'Up in a tall pine'], answer: 0, feedback: 'Page 1 says the small bug sits on a warm red rug.' },
        { prompt: 'Which two words in the book rhyme?', choices: ['bug and rug', 'sun and map', 'cat and pond'], answer: 0, feedback: 'Bug and rug share the same -ug ending sound.' },
      ],
    },
    2: {
      step: 2, id: 'bonus_step_2', bookVariant: 'bonus',
      title: 'Meg and the Tin Cup', patternFocus: 'Sound blending & short vowels',
      focusWords: ['Meg', 'tin', 'cup', 'pup', 'mud', 'net'],
      pages: [
        { scene: 'cottage', text: 'Meg set a shiny tin cup on the log.', focusWords: ['Meg', 'tin', 'cup'] },
        { scene: 'pond', text: 'A wet pup ran up from the soft mud.', focusWords: ['pup', 'mud'] },
        { scene: 'pond', text: 'Meg held a net to lift the cup up.', focusWords: ['Meg', 'net', 'cup'] },
        { scene: 'meadow', text: 'Meg and the pup sit and sip in the sun.', focusWords: ['Meg', 'pup'] },
      ],
      checkQuestions: [
        { prompt: 'What did Meg use to lift the cup?', choices: ['A net', 'A stick', 'A box'], answer: 0, feedback: 'Page 3 says Meg held a net to lift the cup up.' },
        { prompt: 'Where did the wet pup run from?', choices: ['The soft mud', 'The dark cave', 'The steep hill'], answer: 0, feedback: 'Page 2 says the wet pup ran up from the soft mud.' },
      ],
    },
    3: {
      step: 3, id: 'bonus_step_3', bookVariant: 'bonus',
      title: 'Gus and the Red Van', patternFocus: 'Short-vowel CVC fluency',
      focusWords: ['Gus', 'van', 'bag', 'map', 'hop', 'top'],
      pages: [
        { scene: 'cottage', text: 'Gus packed a tan bag and a big map in the red van.', focusWords: ['Gus', 'bag', 'map', 'van'] },
        { scene: 'forest', text: 'The van went up to the top of the sunlit hill.', focusWords: ['van', 'top'] },
        { scene: 'meadow', text: 'Gus saw a fat frog hop past a flat log.', focusWords: ['Gus', 'hop'] },
        { scene: 'cottage', text: 'Gus sat on the mat and had a warm bun.', focusWords: ['Gus'] },
      ],
      checkQuestions: [
        { prompt: 'What two things did Gus pack in the red van?', choices: ['A tan bag and a big map', 'A tin cup and a bell', 'A red sled and a kite'], answer: 0, feedback: 'Page 1 says Gus packed a tan bag and a big map.' },
        { prompt: 'What hopped past the flat log?', choices: ['A fat frog', 'A red hen', 'A tan pup'], answer: 0, feedback: 'Page 3 says Gus saw a fat frog hop past a flat log.' },
      ],
    },
    4: {
      step: 4, id: 'bonus_step_4', bookVariant: 'bonus',
      title: 'Seth and the Duck Dock', patternFocus: 'Digraphs (sh, ch, th, ck) & doubled endings',
      focusWords: ['Seth', 'duck', 'dock', 'shell', 'bell', 'path'],
      pages: [
        { scene: 'pond', text: 'Seth walked down the back path to the wooden duck dock.', focusWords: ['Seth', 'path', 'duck', 'dock'] },
        { scene: 'harbor', text: 'A thick white shell sat by a brass bell on the plank.', focusWords: ['shell', 'bell'] },
        { scene: 'pond', text: 'Three quick ducks splashed and chased a bit of crust.', focusWords: ['ducks'] },
        { scene: 'cottage', text: 'Seth rang the bell and headed back up the grass path.', focusWords: ['Seth', 'bell', 'path'] },
      ],
      checkQuestions: [
        { prompt: 'What sat beside the brass bell on the plank?', choices: ['A thick white shell', 'A green frog', 'A red lantern'], answer: 0, feedback: 'Page 2 says a thick white shell sat by a brass bell.' },
        { prompt: 'Which word in the story has the digraph th?', choices: ['path', 'dock', 'bell'], answer: 0, feedback: 'Path ends with the two-letter digraph th.' },
      ],
    },
    5: {
      step: 5, id: 'bonus_step_5', bookVariant: 'bonus',
      title: 'Camp Lantern on Pine Ridge', patternFocus: 'Beginning & ending consonant blends',
      focusWords: ['camp', 'tent', 'lamp', 'crisp', 'plant', 'trail'],
      pages: [
        { scene: 'forest', text: 'Grant set up a green camp tent along the flat pine trail.', focusWords: ['camp', 'tent', 'trail'] },
        { scene: 'forest', text: 'A crisp gust swept past a small fern plant by the stump.', focusWords: ['crisp', 'plant'] },
        { scene: 'cottage', text: 'At dusk, Grant clicked on a bright brass lamp by the tent flap.', focusWords: ['lamp', 'tent'] },
        { scene: 'meadow', text: 'Soft crickets sang as stars crept across the dark sky.', focusWords: ['stars'] },
      ],
      checkQuestions: [
        { prompt: 'Where did Grant set up the green camp tent?', choices: ['Along the flat pine trail', 'Next to the stone harbor', 'Inside the library dome'], answer: 0, feedback: 'Page 1 says Grant set up a green camp tent along the flat pine trail.' },
        { prompt: 'What did Grant switch on at dusk?', choices: ['A bright brass lamp', 'A radio speaker', 'A garden hose'], answer: 0, feedback: 'Page 3 says Grant clicked on a bright brass lamp.' },
      ],
    },
    6: {
      step: 6, id: 'bonus_step_6', bookVariant: 'bonus',
      title: 'Luke and the Pine Lake Kite', patternFocus: 'Silent-e long vowels (VCe)',
      focusWords: ['Luke', 'lake', 'kite', 'line', 'shade', 'smile'],
      pages: [
        { scene: 'pond', text: 'Luke rode his blue bike down a wide lane to Pine Lake.', focusWords: ['Luke', 'lake'] },
        { scene: 'meadow', text: 'He tied a white string line onto a bright lime paper kite.', focusWords: ['line', 'kite'] },
        { scene: 'pond', text: 'A gentle breeze lifted the kite high above the sunlit waves.', focusWords: ['kite'] },
        { scene: 'cottage', text: 'Luke rested in the cool shade with a proud smile.', focusWords: ['Luke', 'shade', 'smile'] },
      ],
      checkQuestions: [
        { prompt: 'How did Luke travel to Pine Lake?', choices: ['He rode his blue bike down a wide lane.', 'He sailed a red wooden boat.', 'He walked across a stone bridge.'], answer: 0, feedback: 'Page 1 says Luke rode his blue bike down a wide lane.' },
        { prompt: 'Why does the i in kite say its long name?', choices: ['The final silent e signals the long vowel sound.', 'The letter k makes vowels long.', 'It has two t letters at the end.'], answer: 0, feedback: 'Final silent e in VCe words like kite signals a long vowel sound.' },
      ],
    },
    7: {
      step: 7, id: 'bonus_step_7', bookVariant: 'bonus',
      title: 'Sailboat Morning at Oak Bay', patternFocus: 'Vowel teams & r-controlled vowels',
      focusWords: ['sail', 'rain', 'boat', 'harbor', 'fern', 'star'],
      pages: [
        { scene: 'harbor', text: 'Cool rain cleared just before dawn over quiet Oak Bay harbor.', focusWords: ['rain', 'harbor'] },
        { scene: 'harbor', text: 'Nora hoisted a cream canvas sail on the cedar sailboat.', focusWords: ['sail', 'boat'] },
        { scene: 'lighthouse', text: 'Near the rocky point, green fern fronds dipped toward the tide.', focusWords: ['fern'] },
        { scene: 'harbor', text: 'By dusk, the first silver star gleamed above the calm bay.', focusWords: ['star'] },
      ],
      checkQuestions: [
        { prompt: 'When did the cool rain clear?', choices: ['Just before dawn', 'Right after midnight', 'During afternoon lunch'], answer: 0, feedback: 'Page 1 says cool rain cleared just before dawn.' },
        { prompt: 'Which word contains an r-controlled vowel chunk?', choices: ['fern', 'sail', 'boat'], answer: 0, feedback: 'Fern contains the r-controlled er chunk.' },
      ],
    },
    8: {
      step: 8, id: 'bonus_step_8', bookVariant: 'bonus',
      title: 'The Gentle Bridge Lanterns', patternFocus: 'Diphthongs, soft c/g & -dge/-tch',
      focusWords: ['cloud', 'bridge', 'gentle', 'city', 'bright', 'watch'],
      pages: [
        { scene: 'lighthouse', text: 'A dark rain cloud drifted over the old stone city bridge.', focusWords: ['cloud', 'city', 'bridge'] },
        { scene: 'harbor', text: 'A gentle breeze swayed each bright brass lantern along the rail.', focusWords: ['gentle', 'bright'] },
        { scene: 'harbor', text: 'Two cyclists paused to watch white gulls swoop above the ledge.', focusWords: ['watch'] },
        { scene: 'lighthouse', text: 'Soon the sky cleared and warm light shimmered across the water.', focusWords: ['light'] },
      ],
      checkQuestions: [
        { prompt: 'What did the two cyclists pause to watch?', choices: ['White gulls swooping above the ledge', 'A freight train crossing a tunnel', 'Swimmers racing toward the dock'], answer: 0, feedback: 'Page 3 says they paused to watch white gulls swoop above the ledge.' },
        { prompt: 'Why is the c in city pronounced /s/?', choices: ['c makes its soft /s/ sound before i, e, or y.', 'c is always pronounced /s/ in every word.', 'The letter t changes the c sound.'], answer: 0, feedback: 'Soft c sounds like /s/ when followed by e, i, or y.' },
      ],
    },
    9: {
      step: 9, id: 'bonus_step_9', bookVariant: 'bonus',
      title: 'Maple Seeds in the Garden', patternFocus: 'Two-syllable VCCV, VCV & C-le words',
      focusWords: ['maple', 'garden', 'basket', 'pebble', 'sunset', 'gentle'],
      pages: [
        { scene: 'meadow', text: 'Before sunset, Carmen carried a woven basket across the maple garden.', focusWords: ['sunset', 'basket', 'maple', 'garden'] },
        { scene: 'forest', text: 'Twin maple seeds spun like tiny helicopters beside a smooth pebble path.', focusWords: ['maple', 'pebble'] },
        { scene: 'cottage', text: 'She sketched each seed wing in her yellow notebook under a gentle breeze.', focusWords: ['gentle'] },
        { scene: 'meadow', text: 'Tomorrow her class would test which paper seed glided farthest.', focusWords: ['paper'] },
      ],
      checkQuestions: [
        { prompt: 'What did Carmen sketch in her yellow notebook?', choices: ['The spinning maple seed wings', 'A map of downtown bus routes', 'A chart of ocean tides'], answer: 0, feedback: 'Page 3 says she sketched each seed wing in her yellow notebook.' },
        { prompt: 'Which word ends in a Consonant-le syllable?', choices: ['pebble', 'sunset', 'basket'], answer: 0, feedback: 'Pebble divides into peb-ble with a final Consonant-le syllable.' },
      ],
    },
    10: {
      step: 10, id: 'bonus_step_10', bookVariant: 'bonus',
      title: 'Portable Weather Stations', patternFocus: 'Multisyllabic prefixes, roots & suffixes',
      focusWords: ['portable', 'predictable', 'inspect', 'reconstruct', 'conserve', 'discover'],
      pages: [
        { scene: 'observatory', text: 'Sixth-grade teams placed portable weather sensors beside the hilltop trail.', focusWords: ['portable'] },
        { scene: 'observatory', text: 'Students returned weekly to inspect solar panels and download temperature logs.', focusWords: ['inspect'] },
        { scene: 'meadow', text: 'Their predictable morning readings helped them reconstruct how fog cooled the valley.', focusWords: ['predictable', 'reconstruct'] },
        { scene: 'cottage', text: 'The club shared their charts so gardeners could conserve water in dry weeks.', focusWords: ['conserve'] },
      ],
      checkQuestions: [
        { prompt: 'How did the temperature charts help neighborhood gardeners?', choices: ['They helped gardeners conserve water during dry weeks.', 'They told gardeners which paint colors to buy.', 'They replaced the need for rainfall altogether.'], answer: 0, feedback: 'Page 4 explains the charts helped gardeners conserve water in dry weeks.' },
        { prompt: 'What does the root port mean in portable?', choices: ['Carry', 'Write', 'Break'], answer: 0, feedback: 'The Latin root port means carry (able to be carried).' },
      ],
    },
    11: {
      step: 11, id: 'bonus_step_11', bookVariant: 'bonus',
      title: 'Bridging the Creek With Native Willow', patternFocus: 'PowerUp Bridge I · Academic prefixes & clauses',
      focusWords: ['stabilize', 'erosion', 'submerged', 'reconstruct', 'benefit', 'network'],
      pages: [
        { scene: 'pond', text: 'After winter floods undercut the muddy bank, volunteers worked to stabilize the creek edge.', focusWords: ['stabilize'] },
        { scene: 'forest', text: 'Instead of pouring concrete, they wove live willow stakes to slow erosion naturally.', focusWords: ['erosion'] },
        { scene: 'pond', text: 'Within two springs, a dense root network held submerged gravel firmly in place.', focusWords: ['network', 'submerged'] },
        { scene: 'meadow', text: 'Because cool shade returned along the bend, trout and songbirds shared the lasting benefit.', focusWords: ['benefit'] },
      ],
      checkQuestions: [
        { prompt: 'Why did volunteers weave live willow stakes instead of pouring concrete?', choices: ['Growing root networks stabilize soil and slow erosion naturally.', 'Willow branches weigh more than steel beams.', 'Concrete cannot touch fresh water.'], answer: 0, feedback: 'Pages 2-3 show live willow roots held gravel in place and slowed erosion naturally.' },
        { prompt: 'In submerged, what does the prefix sub- mean?', choices: ['Under or beneath', 'Before in time', 'Across or through'], answer: 0, feedback: 'Sub- means under or beneath (under the water surface).' },
      ],
    },
    12: {
      step: 12, id: 'bonus_step_12', bookVariant: 'bonus',
      title: 'Quiet Acoustic Panels in the Media Room', patternFocus: 'PowerUp Bridge II · Transitions & precision',
      focusWords: ['reverberation', 'clarity', 'contrast', 'however', 'material', 'measure'],
      pages: [
        { scene: 'cottage', text: 'Tall glass windows filled the school media room with daylight; however, voices echoed sharply off bare walls.', focusWords: ['however'] },
        { scene: 'cottage', text: 'Students used simple decibel apps to measure how long reverberation lingered after a hand clap.', focusWords: ['measure', 'reverberation'] },
        { scene: 'observatory', text: 'After installing recycled felt panels along one wall, speech clarity improved noticeably across study tables.', focusWords: ['clarity', 'material'] },
        { scene: 'cottage', text: 'In contrast to costly renovations, modest acoustic tuning transformed daily group discussions.', focusWords: ['contrast'] },
      ],
      checkQuestions: [
        { prompt: 'How did students test whether echoes were a problem?', choices: ['They measured reverberation time after a hand clap using decibel apps.', 'They removed every glass window from the room.', 'They banned group discussion for a semester.'], answer: 0, feedback: 'Page 2 explains students measured reverberation with decibel apps.' },
        { prompt: 'What relationship does the transition "however" signal on page 1?', choices: ['A contrast between bright daylight and sharp echoes', 'A chronological list of library hours', 'A definition of glass windows'], answer: 0, feedback: 'However introduces a contrast between the benefit of daylight and the problem of echoes.' },
      ],
    },
    13: {
      step: 13, id: 'bonus_step_13', bookVariant: 'bonus',
      title: 'Mapping Pollinator Corridors Across Town', patternFocus: 'PowerUp Builder I · Greek/Latin roots & modifiers',
      focusWords: ['corridor', 'chronology', 'migrate', 'fragmented', 'sustain', 'biodiversity'],
      pages: [
        { scene: 'meadow', text: 'Tracking spring monarch arrivals, citizen scientists logged a detailed chronology of blooming milkweed patches.', focusWords: ['chronology'] },
        { scene: 'forest', text: 'Paved avenues had left meadows fragmented, forcing butterflies to cross wide stretches without nectar.', focusWords: ['fragmented'] },
        { scene: 'meadow', text: 'By planting narrow pollinator strips beside bike paths, residents linked isolated parks into one corridor.', focusWords: ['corridor'] },
        { scene: 'meadow', text: 'Over three summers, those linked strips helped sustain richer native bee and butterfly biodiversity.', focusWords: ['sustain', 'biodiversity'] },
      ],
      checkQuestions: [
        { prompt: 'What problem did fragmented meadows cause for migrating butterflies?', choices: ['Butterflies had to cross wide paved gaps without nectar stops.', 'Milkweed plants grew too tall for bike paths.', 'Winter snow melted too slowly in city parks.'], answer: 0, feedback: 'Page 2 explains fragmented meadows forced butterflies across wide stretches without nectar.' },
        { prompt: 'In biodiversity, what does the Greek root bio mean?', choices: ['Life or living organisms', 'Water or tide', 'Sound or voice'], answer: 0, feedback: 'Bio is the Greek root meaning life.' },
      ],
    },
    14: {
      step: 14, id: 'bonus_step_14', bookVariant: 'bonus',
      title: 'How Tidal Clocks Guided Early Harbors', patternFocus: 'PowerUp Builder II · Parallelism & evidence',
      focusWords: ['predict', 'gravitational', 'interdependent', 'chart', 'calibrate', 'interval'],
      pages: [
        { scene: 'harbor', text: 'Long before satellites, harbor masters studied lunar cycles to predict safe docking windows.', focusWords: ['predict'] },
        { scene: 'lighthouse', text: 'Gravitational pull from the moon and sun works in interdependent rhythms that shift tide heights daily.', focusWords: ['gravitational', 'interdependent'] },
        { scene: 'harbor', text: 'Navigators logged depths, calibrated brass tide gauges, and published printed charts for local crews.', focusWords: ['calibrate', 'chart'] },
        { scene: 'lighthouse', text: 'Even today, digital harbor monitors verify those same six-hour intervals before heavy vessels depart.', focusWords: ['interval'] },
      ],
      checkQuestions: [
        { prompt: 'Why did early harbor masters track lunar cycles?', choices: ['To predict tide heights and safe docking windows', 'To change the temperature of ocean currents', 'To shorten the length of winter nights'], answer: 0, feedback: 'Page 1 explains harbor masters studied lunar cycles to predict safe docking windows.' },
        { prompt: 'What does interdependent mean on page 2?', choices: ['Relying on and affecting one another mutually', 'Completely separate from each other', 'Impossible to measure accurately'], answer: 0, feedback: 'Inter- (mutual) + dependent means relying on and interacting with each other.' },
      ],
    },
    15: {
      step: 15, id: 'bonus_step_15', bookVariant: 'bonus',
      title: 'Evaluating Microgrid Resilience After Storms', patternFocus: 'PowerUp Advanced I · Concision & calibrated claims',
      focusWords: ['resilient', 'outage', 'preliminary', 'storage', 'irreversible', 'localize'],
      pages: [
        { scene: 'observatory', text: 'When ice storms topple distant transmission lines, neighborhood microgrids can localize power for clinics and shelters.', focusWords: ['localize'] },
        { scene: 'lighthouse', text: 'Solar arrays paired with battery storage keep essential refrigeration running throughout a multi-day outage.', focusWords: ['storage', 'outage'] },
        { scene: 'observatory', text: 'Preliminary audit data suggests resilient circuits lower emergency generator fuel expenses significantly.', focusWords: ['preliminary', 'resilient'] },
        { scene: 'cottage', text: 'Planners still weigh battery replacement cycles carefully so communities avoid irreversible budget strain.', focusWords: ['irreversible'] },
      ],
      checkQuestions: [
        { prompt: 'Why does page 3 describe the audit data as "preliminary"?', choices: ['To calibrate the claim honestly while longer performance tracking continues', 'To prove microgrids fail in every winter storm', 'To argue clinics do not need backup electricity'], answer: 0, feedback: 'Preliminary keeps the financial claim calibrated until longer-term records confirm it.' },
        { prompt: 'How do microgrids help during distant power-line outages?', choices: ['They localize power using nearby solar arrays and battery storage.', 'They prevent ice from forming on utility poles.', 'They eliminate the need for any electrical wiring.'], answer: 0, feedback: 'Pages 1-2 show solar arrays and batteries keep local essential power running.' },
      ],
    },
    16: {
      step: 16, id: 'bonus_step_16', bookVariant: 'bonus',
      title: 'Synthesizing Urban Heat & Shade Equity', patternFocus: 'PowerUp Advanced II · Paired synthesis & nuance',
      focusWords: ['synthesize', 'disparity', 'mitigate', 'inconclusive', 'equitable', 'longitudinal'],
      pages: [
        { scene: 'observatory', text: 'Thermal satellite scans reveal sharp summer heat disparities between shaded blocks and treeless industrial corridors.', focusWords: ['disparity'] },
        { scene: 'meadow', text: 'Cooling roofs and bus-stop canopies mitigate peak heat rapidly, whereas young street trees require a decade to mature.', focusWords: ['mitigate'] },
        { scene: 'observatory', text: 'Single-season snapshots remain inconclusive on their own; longitudinal temperature logs clarify which upgrades last.', focusWords: ['inconclusive', 'longitudinal'] },
        { scene: 'meadow', text: 'By synthesizing immediate shade structures with long-term tree planting, cities pursue more equitable summer relief.', focusWords: ['synthesize', 'equitable'] },
      ],
      checkQuestions: [
        { prompt: 'Why does the passage recommend combining shade canopies with tree planting?', choices: ['Canopies provide immediate cooling while newly planted trees mature for long-term relief.', 'Trees cannot grow in urban soil under any conditions.', 'Shade canopies cost nothing to build or maintain.'], answer: 0, feedback: 'Pages 2 and 4 synthesize fast canopy relief with longer-term tree maturity.' },
        { prompt: 'What does longitudinal mean on page 3?', choices: ['Tracked continuously across a long span of time', 'Measured only once on a single afternoon', 'Limited strictly to coastal harbors'], answer: 0, feedback: 'Longitudinal logs track measurements across multiple seasons or years.' },
      ],
    },
  };

  function getBonusMiniBook(step) {
    var s = Math.max(1, Math.min(16, Math.round(Number(step) || 1)));
    return BONUS_MINI_BOOKS[s] || BONUS_MINI_BOOKS[1];
  }

  function listBonusMiniBooks() {
    var out = [];
    for (var s = 1; s <= 16; s += 1) {
      if (BONUS_MINI_BOOKS[s]) out.push(BONUS_MINI_BOOKS[s]);
    }
    return out;
  }

  function getDeepItemsForStep(step, options) {
    var opts = options || {};
    var s = Math.round(Number(step) || 1);
    var out = getReadingPairs(s);
    if (s <= 2) {
      STEP_1_2_AUDIO_FIRST.forEach(function (it) { if (it.step === s) out.push(it); });
    }
    FLUENCY_ITEMS.forEach(function (it) { if (it.step === s) out.push(it); });
    VOCAB_ITEMS.forEach(function (it) { if (it.step === s) out.push(it); });
    STEP_3_7_COMP_ITEMS.forEach(function (it) { if (it.step === s) out.push(it); });
    STEP_8_10_COMP_ITEMS.forEach(function (it) { if (it.step === s) out.push(it); });
    EXTRA_TACTILE_ITEMS.forEach(function (it) { if (it.step === s) out.push(it); });
    if (s >= 1 && s <= 4) {
      getElkoninItemsForStep(s).forEach(function (it) { out.push(it); });
    }
    if (s >= 7 && s <= 10) {
      getInteractiveNonMcForStep(s).forEach(function (it) { out.push(it); });
    }
    if (opts.grammarBank && s >= 6) {
      generateFromGrammarBank(opts.grammarBank, s, { seed: opts.seed, limit: opts.grammarLimit || 18 }).forEach(function (it) { out.push(it); });
    }
    if (opts.compBank && s >= 6) {
      generateFromCompBank(opts.compBank, s, { seed: opts.seed, limit: opts.compLimit || 12 }).forEach(function (it) { out.push(it); });
    }
    return out;
  }

  function getExtraCapstonesForStep(step) {
    var s = Math.round(Number(step) || 1);
    var out = [];
    if (EXTRA_CAPSTONES[s]) out.push(EXTRA_CAPSTONES[s]);
    if (EXTRA_CAPSTONES[s + 'B']) out.push(EXTRA_CAPSTONES[s + 'B']);
    return out;
  }

  var api = {
    VERSION: VERSION,
    STEP_1_2_AUDIO_FIRST: STEP_1_2_AUDIO_FIRST,
    FLUENCY_ITEMS: FLUENCY_ITEMS,
    VOCAB_ITEMS: VOCAB_ITEMS,
    STEP_3_7_COMP_ITEMS: STEP_3_7_COMP_ITEMS,
    STEP_8_10_COMP_ITEMS: STEP_8_10_COMP_ITEMS,
    WORD_CHAIN_ITEMS: WORD_CHAIN_ITEMS,
    SENTENCE_CLOZE_ITEMS: SENTENCE_CLOZE_ITEMS,
    EXTRA_TACTILE_ITEMS: EXTRA_TACTILE_ITEMS,
    TEXT_EVIDENCE_ITEMS: TEXT_EVIDENCE_ITEMS,
    MORPHEME_BUILDER_ITEMS: MORPHEME_BUILDER_ITEMS,
    ORGANIZER_SLOT_ITEMS: ORGANIZER_SLOT_ITEMS,
    ELKONIN_SOUND_TAP_ITEMS: ELKONIN_SOUND_TAP_ITEMS,
    BONUS_MINI_BOOKS: BONUS_MINI_BOOKS,
    EXTRA_CAPSTONES: EXTRA_CAPSTONES,
    getDeepItemsForStep: getDeepItemsForStep,
    getElkoninItemsForStep: getElkoninItemsForStep,
    getInteractiveNonMcForStep: getInteractiveNonMcForStep,
    getBonusMiniBook: getBonusMiniBook,
    listBonusMiniBooks: listBonusMiniBooks,
    getReadingPairs: getReadingPairs,
    getExtraCapstonesForStep: getExtraCapstonesForStep,
    generateFromGrammarBank: generateFromGrammarBank,
    generateFromCompBank: generateFromCompBank,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AlloReadingPathwayDeepBanks = api;
}(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this)));
