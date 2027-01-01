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
    // Four-item slices are also used in the compact take-home packet.
    // Keep each slice balanced while varying the order from step to step.
    if (Number.isInteger(cfg.ordinal) && choices.length === 4) {
      var block = Math.floor(cfg.ordinal / 4);
      var positions = shuffle([0, 1, 2, 3], cfg.source + '/' + cfg.step + '/' + block);
      var slot = positions[cfg.ordinal % 4];
      if (cfg.source === 'deep_vocab' && block === 2) {
        var pair = ((cfg.step - 1) % 2) * 2;
        slot = shuffle([pair, pair + 1], cfg.id.split('_').slice(0, 2).join('_'))[cfg.ordinal % 2];
      }
      choices.splice(slot, 0, choices.splice(choices.indexOf(cfg.correct), 1)[0]);
    }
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
      heartSound: cfg.heartSound || '',
      sentencePicture: cfg.sentencePicture || '',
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
  // Tuple: [step, targetWord, heartPart, [first sentence, check sentence], distractors[3], ruleBody, sound key, sentence picture]
  var FLUENCY_ROWS = [
    // Step 1
    [1, 'the', 'e', ["Look at ___ sky.","We went to ___ zoo."], ['ten', 'she', 'then'], 'Read the words “the sky” together. The first vowel is quick and quiet.', 'schwa', 'sky'],
    [1, 'to', 'o', ["I like ___ run.","We went ___ bed."], ['top', 'do', 'so'], 'These two letters make a small word. Read “to run” together.', '', 'run'],
    [1, 'of', 'f', ["I see a lot ___ stars.","I want a cup ___ milk."], ['on', 'off', 'for'], 'The f has a buzzing sound at the end of this word.', 'v', 'star'],
    [1, 'is', 's', ["The sky ___ blue.","My pet ___ a dog."], ['in', 'it', 'as'], 'The letter s buzzes at the end.', 'z', 'sky'],
    [1, 'my', 'y', ["This is ___ hat.","I can tie ___ shoes."], ['me', 'by', 'may'], 'The y at the end sounds like the vowel in fly.', 'ie', 'hat'],
    [1, 'was', 'a', ["I ___ at home yesterday.","It ___ cold last night."], ['saw', 'has', 'wet'], 'Listen to the middle of was. Say the whole sentence as if you were there.', '', 'home'],
    [1, 'for', 'or', ["Wait ___ me!","Thank you ___ helping."], ['from', 'far', 'fun'], 'Try saying for on its own. Notice the last two letters.', 'or', ''],
    [1, 'you', 'ou', ["Can ___ swim?","I will help ___."], ['yes', 'your', 'out'], 'Say you slowly. The last two letters sound like the vowel in moon.', 'oo', 'swim'],
    // Step 2
    [2, 'said', 'ai', ["She ___ hello.","He ___ it was time."], ['sad', 'sand', 'seed'], 'The middle letters in said sound like the vowel in bed.', 'e', ''],
    [2, 'are', 'are', ["We ___ ready.","The pups ___ hungry."], ['and', 'art', 'our'], 'Say are on its own. The letters work together as a group.', 'ar', ''],
    [2, 'they', 'ey', ["Can ___ come too?","What did ___ see?"], ['them', 'then', 'that'], 'The letters at the end of they sound like the vowel in day.', 'ay', ''],
    [2, 'from', 'o', ["The sun rose ___ behind a hill.","I walked home ___ school."], ['free', 'frog', 'form'], 'Listen for the middle vowel. Read from behind together.', '', 'hill'],
    [2, 'have', 've', ["We ___ two cats.","Do you ___ a pen?"], ['hat', 'hive', 'gave'], 'The word ends in ve. Only the v has a sound.', 'v', 'cat'],
    [2, 'one', 'o', ["I need just ___ more.","I can hop on ___ foot."], ['on', 'own', 'once'], 'One rhymes with sun. Listen for the first sound in one.', '', ''],
    [2, 'what', 'a', ["I know ___ time it is.","Tell me ___ color you see."], ['want', 'when', 'that'], 'Use what to ask about a thing or a time. Notice the vowel in the middle.', '', ''],
    [2, 'come', 'o', ["Will you ___ with me?","Please ___ in."], ['cone', 'some', 'camp'], 'Listen to the vowel in come. The final e is quiet.', 'u', ''],
    // Step 3
    [3, 'does', 'oe', ["What ___ a bee make?","How ___ it work?"], ['done', 'dogs', 'goes'], 'Read does with the next word. The two vowels make one quick sound.', '', 'bee'],
    [3, 'done', 'o', ["My work is ___.","Are you ___ yet?"], ['does', 'down', 'bone'], 'Done rhymes with sun. Notice the o.', 'u', ''],
    [3, 'some', 'o', ["May I have ___ soup?","I found ___ shells."], ['same', 'come', 'sum'], 'Some rhymes with come. Look at the middle vowel.', 'u', 'soup'],
    [3, 'were', 'ere', ["We ___ late.","The stars ___ bright."], ['where', 'we', 'here'], 'The last three letters in were sound like the end of her.', 'er', 'star'],
    [3, 'there', 'ere', ["Is ___ a bus here?","Look over ___!"], ['their', 'where', 'three'], 'Use there to ask if something is present. Notice how there ends.', 'air', 'bus'],
    [3, 'where', 'ere', ["Point to the spot ___ we met.","Mark the place ___ the trail ends."], ['were', 'there', 'when'], 'Where tells us about a place. Look for here inside where.', 'air', ''],
    [3, 'could', 'oul', ["At five, I ___ already swim.","By age two, she ___ count to ten."], ['cold', 'crowd', 'cloud'], 'Listen to the vowel in could. The l is silent.', 'oo_short', 'swim'],
    [3, 'would', 'oul', ["I ___ like a pear, please.","We ___ rather walk than ride."], ['wood', 'wide', 'world'], 'Would rhymes with could. The l is silent.', 'oo_short', 'pear'],
    // Step 4
    [4, 'should', 'oul', ["For safety, you ___ wear a helmet.","You ___ brush twice a day."], ['shout', 'shore', 'shell'], 'Should rhymes with would. The l is silent.', 'oo_short', 'helmet'],
    [4, 'which', 'wh', ["Tell me ___ bag is yours.","Do you know ___ way to turn?"], ['with', 'wish', 'watch'], 'Listen to the start of which. The first two letters work together.', 'w', 'bag'],
    [4, 'their', 'eir', ["The dogs wag ___ tails.","They put on ___ hats."], ['there', 'they', 'thin'], 'Their shows who the tails belong to. Look at the spelling at the end.', 'air', 'dog'],
    [4, 'both', 'o', ["I can use ___ hands.","I tied ___ shoes."], ['bath', 'booth', 'bother'], 'Both means two together. Listen for the long vowel.', 'oa', 'hand'],
    [4, 'other', 'o', ["One sock is red. The ___ is blue.","Try the ___ side."], ['otter', 'mother', 'over'], 'The first vowel in other sounds like the vowel in sun.', 'u', 'sock'],
    [4, 'many', 'a', ["How ___ seeds sprouted?","How ___ books fit?"], ['man', 'money', 'any'], 'The a in many sounds like the vowel in bed.', 'e', 'seed'],
    [4, 'every', 'e', ["I read ___ day.","We sing ___ morning."], ['ever', 'very', 'even'], 'Every means each one. Say every day smoothly.', '', ''],
    [4, 'water', 'a', ["Fill the cup with ___.","Fish live in ___."], ['waiter', 'winter', 'later'], 'Listen to the first vowel in water. Say it the way your family does.', '', 'cup'],
    // Step 5
    [5, 'friend', 'ie', ["I play with my best ___.","A good ___ listens."], ['fried', 'find', 'front'], 'The middle letters in friend make the same vowel sound as in bed.', 'e', 'friend'],
    [5, 'front', 'o', ["We stood in ___ of the gate.","She sat in the ___ row."], ['frost', 'from', 'friend'], 'Listen to the middle of front. It rhymes with hunt.', 'u', 'gate'],
    [5, 'bring', 'ng', ["Please ___ your lunch.","I will ___ a map."], ['bright', 'brag', 'ring'], 'The last two letters make one sound. Hold it at the end of bring.', 'ng', 'lunch'],
    [5, 'plant', 'nt', ["We will ___ a seed.","Each ___ needs sunlight."], ['plan', 'plate', 'plank'], 'Keep both sounds at the end of plant. Say the word slowly.', '', 'seed'],
    [5, 'trust', 'st', ["I ___ you to tell the truth.","You can ___ a good friend."], ['truth', 'trunk', 'crust'], 'Keep both sounds at the end. Say trust slowly, then say it smoothly.', '', 'friend'],
    [5, 'world', 'or', ["A globe is a model of the ___.","They sailed around the ___."], ['word', 'would', 'work'], 'The vowel and the r work together. Listen to the middle of world.', 'er', 'world'],
    [5, 'great', 'ea', ["You did a ___ job!","We had a ___ time."], ['greet', 'grate', 'green'], 'The middle letters in great sound like the vowel in day.', 'ay', ''],
    [5, 'small', 'all', ["The tiny mouse is very ___.","My shoes are too ___."], ['smell', 'smile', 'stall'], 'Read the ending as a group. Small rhymes with tall.', '', ''],
    // Step 6
    [6, 'change', 'a', ["The leaves ___ color.","Please ___ into dry socks."], ['chance', 'charge', 'chase'], 'Listen to the vowel in change. It sounds like the vowel in day.', 'ay', 'leaf'],
    [6, 'place', 'ce', ["A nest is a safe ___ to rest.","Put the book back in its ___."], ['plan', 'plate', 'pace'], 'The c sounds like the first sound in sun. The final e is silent.', 's', 'nest'],
    [6, 'write', 'wr', ["Please ___ your name.","I will ___ a letter."], ['white', 'right', 'wrist'], 'The w is silent. Start write with the same sound as red.', 'r', 'pen'],
    [6, 'whole', 'wh', ["She ate the ___ apple.","A pair of halves makes one ___."], ['hole', 'while', 'whale'], 'The w is silent. Whole begins like home.', 'h', 'apple'],
    [6, 'move', 'o', ["Can you ___ the chair?","The clouds ___ slowly."], ['more', 'mole', 'love'], 'The o sounds like the vowel in moon. Move rhymes with prove.', 'oo', 'chair'],
    [6, 'prove', 'o', ["The tracks help ___ a fox came by.","How can you ___ it is true?"], ['proud', 'probe', 'grove'], 'Listen to the vowel in prove. It rhymes with move.', 'oo', 'fox'],
    [6, 'because', 'au', ["We stayed dry ___ we wore raincoats.","She smiled ___ she won."], ['become', 'before', 'beside'], 'Because introduces a reason. Read the reason after the word.', '', 'rain'],
    [6, 'before', 'ore', ["Wash your hands ___ you eat.","Read the label ___ you open it."], ['behind', 'below', 'between'], 'Notice the ending. Before rhymes with more.', 'or', 'hand'],
    // Step 7
    [7, 'through', 'ough', ["We walked ___ the tunnel.","Sunlight shone ___ the window."], ['though', 'thought', 'threw'], 'The last four letters in through sound like the vowel in moon.', 'oo', 'tunnel'],
    [7, 'thought', 'ough', ["I ___ of a plan.","She ___ the game was over."], ['through', 'though', 'taught'], 'The letters before the final t spell one vowel sound. Thought rhymes with bought.', 'aw', ''],
    [7, 'though', 'ough', ["We went out even ___ it rained.","He kept going even ___ he was tired."], ['thought', 'through', 'tough'], 'The last four letters in though sound like the vowel in go.', 'oa', 'rain'],
    [7, 'enough', 'ough', ["We have ___ seats for everyone.","Is the soup cool ___ to eat?"], ['tough', 'early', 'energy'], 'The last four letters make two sounds. Enough rhymes with stuff.', '', 'chair'],
    [7, 'heart', 'ear', ["I can feel my ___ beat.","Your ___ pumps blood."], ['heard', 'heat', 'earth'], 'The three letters in the middle of heart sound like the end of car.', 'ar', 'heart'],
    [7, 'earth', 'ear', ["The roots grew deep into the ___.","The worm dug into the ___."], ['early', 'heart', 'each'], 'The first three letters in earth sound like the end of her.', 'er', 'soil'],
    [7, 'ocean', 'ce', ["The whale swam across the ___.","The tide pulls water back into the ___."], ['open', 'often', 'once'], 'Listen to the middle of ocean. It sounds like the start of ship.', 'sh', 'whale'],
    [7, 'people', 'eo', ["Three ___ took the bus.","Many ___ live in this city."], ['purple', 'pebble', 'paper'], 'The first two vowels work together. People begins like pea.', 'ee', 'bus'],
    // Step 8
    [8, 'answer', 'w', ["I know the ___ to that question.","Please ___ the phone."], ['always', 'another', 'anger'], 'The w is silent. Say answer without adding a sound for it.', '', ''],
    [8, 'island', 's', ["Water surrounds the ___ on all sides.","We took a ferry to the ___."], ['inland', 'instead', 'idea'], 'The s is silent. Say island in two beats.', '', 'island'],
    [8, 'listen', 't', ["Please ___ to the instructions.","Stop and ___ for the birds."], ['lesson', 'lifted', 'little'], 'The t is silent. Listen to the two beats in listen.', '', ''],
    [8, 'castle', 't', ["A moat surrounded the ___.","The king lived in a stone ___."], ['cattle', 'candle', 'coastal'], 'The t is silent in castle. Say the two beats smoothly.', '', 'castle'],
    [8, 'science', 'sc', ["We tested our idea in ___ class.","She entered a project in the ___ fair."], ['scene', 'since', 'silence'], 'The first two letters make the same sound as the start of sun.', 's', ''],
    [8, 'rhythm', 'rh', ["Clap the ___ of the song.","The drums set the ___ for the dance."], ['rhyme', 'ribbon', 'rather'], 'The h after the first letter is silent. Begin rhythm like red.', 'r', 'clap'],
    [8, 'minute', 'u', ["Sixty seconds make a ___.","One ___ passed on the timer."], ['middle', 'mirror', 'minor'], 'Here minute is a unit of time. Say it in two quick beats.', '', 'clock'],
    [8, 'certain', 'c', ["I checked twice to be ___.","Are you ___ this is our turn?"], ['curtain', 'center', 'circle'], 'The first letter has the same sound as the start of sun.', 's', ''],
    // Step 9
    [9, 'different', 'fer', ["Red and blue are ___ colors.","The twins wore ___ outfits."], ['differ', 'distance', 'directed'], 'Notice the two f letters. To be different means to be unlike something else.', '', ''],
    [9, 'important', 'por', ["It is ___ to check the facts.","The headline gives the most ___ news."], ['imported', 'impatient', 'improve'], 'Stress the middle part of important when you say it.', '', ''],
    [9, 'separate', 'par', ["Please ___ the red blocks from the blue ones.","Can you ___ the paper from the cans?"], ['several', 'sentence', 'service'], 'Here separate means to put things into groups. Look for both a letters.', '', ''],
    [9, 'calendar', 'len', ["Mark the date on your ___.","The ___ shows the days of the month."], ['calculate', 'capture', 'category'], 'Check the middle letters in calendar. Say the three beats.', '', 'calendar'],
    [9, 'continue', 'tin', ["After the pause, ___ reading.","After the break, we will ___ the game."], ['contain', 'control', 'contrast'], 'Continue means to go on. Stress the middle part.', '', ''],
    [9, 'describe', 'scrib', ["Use three adjectives to ___ the scene.","Use an adjective to ___ the fabric."], ['decide', 'design', 'discover'], 'Look for scrib in describe. Give details that help someone picture the scene.', '', ''],
    [9, 'material', 'ter', ["Cotton is a soft ___ used for shirts.","The jacket is made of waterproof ___."], ['manual', 'mineral', 'memorial'], 'Material names what something is made of. Listen for the strong beat.', '', ''],
    [9, 'schedule', 'sch', ["The bus ___ lists departure times.","Check the class ___ for meeting times."], ['school', 'scholar', 'scheme'], 'The first three letters can sound different across English accents. Keep the spelling the same.', '', 'bus'],
    // Step 10
    [10, 'evidence', 'vid', ["The tracks provided ___ of a visit.","Use ___ from the text to support the claim."], ['evident', 'everyday', 'evaluate'], 'Evidence helps show why a claim makes sense. Notice the middle letters.', '', ''],
    [10, 'analyze', 'lyz', ["We will ___ the data for patterns.","To ___ a poem, study how its parts fit."], ['announce', 'apologize', 'annual'], 'Analyze means to study parts of something. Look at the y near the end.', '', ''],
    [10, 'contrast', 'con', ["The ___ between light and dark was striking.","Put white beside black for a sharp ___."], ['contract', 'contact', 'control'], 'A contrast shows a difference. In this sentence, stress the first part.', '', ''],
    [10, 'structure', 'struct', ["The essay has a clear three-part ___.","A frame gives a tent its ___."], ['strict', 'strategy', 'stretch'], 'Look for struct, the part connected to building. Think about how the parts fit.', '', ''],
    [10, 'conclusion', 'clus', ["The final paragraph states the author's ___.","The results support our ___."], ['confusion', 'collection', 'condition'], 'A conclusion brings ideas together at the end. Notice the letters before the ending.', '', ''],
    [10, 'perspective', 'spect', ["The narrator tells the story from a child's ___.","Try seeing the issue from her ___."], ['protective', 'productive', 'preventive'], 'Look for spect, a part about seeing. Think about whose view you get.', '', ''],
    [10, 'environment', 'vir', ["Pollution can harm the ___.","A cactus survives in a dry ___."], ['equipment', 'experiment', 'enjoyment'], 'Check both n letters in environment. Think of the world around you.', '', ''],
    [10, 'phenomenon', 'ph', ["An eclipse is a natural ___.","The rainbow was a colorful optical ___."], ['photograph', 'philosophy', 'physical'], 'The first two letters in phenomenon sound like the start of fish.', 'f', 'eclipse'],
  ];

  function buildFluencyItems() {
    return FLUENCY_ROWS.map(function (r, idx) {
      var step = r[0];
      var word = r[1];
      var heart = r[2];
      var targetMs = step <= 3 ? 4500 : (step <= 7 ? 3600 : 3000);
      return makeMcItem({
        id: 'flu_s' + step + '_' + word + '_' + idx,
        source: 'deep_fluency', ordinal: idx % 8,
        heartSound: r[6], sentencePicture: r[7],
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
    [1, 'nap', 'The puppy took a short NAP on the rug.', 'a brief sleep', ['a fast run', 'a long stretch', 'a gentle pat'], 'Puppies rest on a rug when sleepy.'],
    [1, 'damp', 'The grass felt DAMP after the morning fog.', 'a little bit wet', ['dry and rough', 'frozen hard', 'warm and dusty'], 'Morning fog leaves drops of water on grass.'],
    [1, 'grin', 'Sam gave a wide GRIN when he won.', 'a big smile', ['a sad frown', 'a quiet yawn', 'a little nod'], 'People smile when they feel happy.'],
    [1, 'tug', 'Do not TUG on the dog leash too hard.', 'pull sharply', ['push back', 'tie a loop', 'let go'], 'You pull on a rope or leash when you tug.'],
    [1, 'dim', 'The lamp was DIM so the room looked dark.', 'not bright', ['very bright', 'blinking fast', 'making noise'], 'If the room looks dark, the light is weak.'],
    [1, 'hut', 'They built a tiny HUT from sticks and leaves.', 'a simple shelter', ['a low wooden fence', 'a small wagon', 'a pile of wood'], 'A hut is a small place to sit inside.'],
    [1, 'pal', 'My PAL shared her crayons with me.', 'a close friend', ['a visitor', 'a stranger', 'a rival'], 'A friend shares and plays with you.'],
    [1, 'sob', 'The toddler began to SOB after dropping his cone.', 'cry hard', ['talk loudly', 'laugh softly', 'breathe slowly'], 'Dropping ice cream makes a toddler cry.'],
    [1, 'jog', 'We JOG around the gym to warm up.', 'run at an easy pace', ['walk at a slow pace', 'run as fast as possible', 'jump on one foot'], 'Jogging is a steady, medium-speed run.'],
    [1, 'lid', 'Put the LID back on the paint jar.', 'a cover for a jar', ['a base', 'a label', 'a handle'], 'A lid covers the top so paint will not spill.'],
    // Step 2 (10)
    [2, 'snug', 'The kitten was SNUG inside the warm blanket.', 'cozy and warm', ['loose and cold', 'rough and stiff', 'damp and cool'], 'A warm blanket feels cozy and safe.'],
    [2, 'dash', 'We had to DASH inside when the rain started.', 'run very fast', ['stand very still', 'walk slowly', 'turn around'], 'Rain makes people hurry inside fast.'],
    [2, 'glum', 'Leo looked GLUM because his kite broke.', 'sad and quiet', ['calm and happy', 'proud and excited', 'busy and alert'], 'A broken kite makes someone feel sad.'],
    [2, 'mend', 'Can you MEND the rip in my backpack?', 'fix what is broken', ['fold and store', 'cut in two', 'sell or trade'], 'You repair a rip when you mend it.'],
    [2, 'brisk', 'The autumn wind felt BRISK on our cheeks.', 'cool and refreshing', ['hot and dusty', 'warm and still', 'damp and sticky'], 'Autumn air is cool and fresh.'],
    [2, 'gulp', 'She took a big GULP of cold water after soccer.', 'a big swallow', ['a slow little sip', 'a tiny bite', 'a sudden cough'], 'Thirsty players swallow water quickly.'],
    [2, 'plump', 'We picked PLUMP berries from the bush.', 'round and full in shape', ['thin and flat', 'tall and narrow', 'soft and wrinkled'], 'Ripe berries are round and full of juice.'],
    [2, 'tilt', 'TILT the pitcher slowly so the juice pours.', 'tip to one side', ['lift straight up', 'hold level', 'spin in place'], 'Tipping a pitcher lets liquid pour out.'],
    [2, 'yelp', 'The pup let out a YELP when it stepped on a burr.', 'a sharp cry', ['a low growl', 'a soft whine', 'a long howl'], 'Stepping on a prickly burr causes a quick cry.'],
    [2, 'drift', 'Watch the white clouds DRIFT across the sky.', 'float slowly', ['sink quickly', 'stop at once', 'move against the flow'], 'Clouds float gently with the wind.'],
    // Step 3 (10)
    [3, 'chomp', 'Horses CHOMP crunchy apples.', 'chew in big noisy bites', ['swallow whole', 'lick gently', 'sniff and turn away'], 'Crunchy apples take strong bites to chew.'],
    [3, 'stash', 'Squirrels STASH acorns for the winter.', 'hide for later', ['show to everyone', 'throw away', 'give to a friend'], 'Squirrels store food away for cold months.'],
    [3, 'brag', 'Maya did not BRAG even after scoring three goals.', 'boast about yourself', ['ask about someone else', 'hide a success', 'admit a mistake'], 'Boasting about winning is bragging.'],
    [3, 'clash', 'The cymbals made a loud CLASH in the parade.', 'a banging sound', ['a soft rustle', 'a low humming noise', 'a long whistle'], 'Metal cymbals bang together loudly.'],
    [3, 'drench', 'The sudden storm will DRENCH anyone without a coat.', 'soak through', ['dry completely', 'sprinkle lightly', 'wipe clean'], 'A heavy storm soaks clothes through.'],
    [3, 'flock', 'A FLOCK of geese flew south in a V shape.', 'a group of birds', ['a set of nests', 'a line of trees', 'a pile of feathers'], 'Many birds flying together form a flock.'],
    [3, 'glint', 'I saw a silver GLINT of a coin in the sand.', 'a flash of light', ['a patch of shade', 'a tiny drop of rain', 'a streak of dirt'], 'Sunlight bounces off metal in a quick flash.'],
    [3, 'prank', 'Putting a rubber spider on the desk was a silly PRANK.', 'a playful trick on someone', ['a lucky guess', 'a serious promise', 'a friendly greeting'], 'A fake spider is a playful trick.'],
    [3, 'shrub', 'A bunny hid under the leafy SHRUB by the porch.', 'a low bush', ['a tall tree', 'a patch of grass', 'a climbing vine'], 'A shrub is a low bush with leaves.'],
    [3, 'thrift', 'Showing THRIFT means spending money carefully.', 'care with money', ['a rise in prices', 'a gift of money', 'careless spending'], 'Thrift means saving and spending wisely.'],
    // Step 4 (10)
    [4, 'glaze', 'The baker brushed a sweet GLAZE over the warm buns.', 'a smooth shiny coating', ['a rough surface', 'an open crack', 'a narrow strip of color'], 'Brushing liquid sugar on buns makes a shiny coat.'],
    [4, 'stride', 'With each long STRIDE, the runner crossed the track.', 'a long step', ['a short hop', 'a quick halt', 'a steady turn'], 'Long steps carry a runner down a track.'],
    [4, 'brave', 'It takes a BRAVE helper to speak up for a classmate.', 'willing to face fear', ['unwilling to risk a mistake', 'eager to hide', 'unaware of danger'], 'Speaking up when nervous takes courage.'],
    [4, 'crave', 'After hiking all afternoon, I CRAVE a hearty soup.', 'want something very strongly', ['avoid on purpose', 'forget about', 'use only rarely'], 'Long hikes make you really want warm food.'],
    [4, 'doze', 'Grandpa began to DOZE in the porch rocker.', 'sleep lightly', ['stay wide awake', 'dream while awake', 'lie still and listen'], 'Rocking calmly often brings a light nap.'],
    [4, 'fume', 'After the unfair call, I began to FUME and had to take a calm breath.', 'feel very angry', ['feel slightly worried', 'show surprise', 'stay calm'], 'Fuming describes strong bottled-up anger.'],
    [4, 'glide', 'Hawks GLIDE smoothly on warm air currents.', 'move with ease', ['fall straight down', 'jump in place', 'move in sharp turns'], 'Spreading wings on air currents lets hawks glide.'],
    [4, 'probe', 'Scientists PROBE the tide pool to study sea stars.', 'examine closely', ['accept without checking', 'leave alone', 'hide from view'], 'Studying closely means probing for details.'],
    [4, 'scale', 'We used a kitchen SCALE to weigh the flour.', 'a tool for weighing', ['a chart for measuring height', 'a tool for timing', 'a counter for items'], 'Weighing flour requires a measuring scale.'],
    [4, 'trace', 'Use thin paper to TRACE the shape of the maple leaf.', 'copy along the lines', ['erase each mark', 'shade the whole shape', 'draw from memory'], 'Following an outline copies a shape.'],
    // Step 5 (10)
    [5, 'gleam', 'Sunlight made the calm harbor water GLEAM.', 'shine with a bright light', ['turn dark', 'fade from sight', 'flicker and go out'], 'Sunlight makes water shine.'],
    [5, 'boast', 'Even champions should stay humble and not BOAST.', 'brag about success', ['listen in silence', 'hide an achievement', 'ask for help'], 'Staying humble is the opposite of boasting.'],
    [5, 'faint', 'We heard a FAINT whistle far down the trail.', 'hard to hear', ['sharp and loud', 'steady and clear', 'close at hand'], 'A distant whistle sounds quiet and faint.'],
    [5, 'hoist', 'Sailors HOIST the canvas sail up the mast.', 'lift up', ['let drop', 'pull sideways', 'tie in place'], 'Pulling a heavy sail upward means hoisting it.'],
    [5, 'loom', 'Dark storm clouds began to LOOM over the bay.', 'appear large and close', ['disappear into the mist', 'shrink in size', 'move farther away'], 'Big clouds rising over the bay loom above.'],
    [5, 'roam', 'Moose ROAM freely through northern Maine woods.', 'wander around', ['stay in one spot', 'follow a fixed route', 'return directly'], 'Wild animals travel widely across forests.'],
    [5, 'scout', 'Let us SCOUT the trail ahead for muddy spots.', 'look ahead for clues', ['wait for a signal', 'keep a route secret', 'follow a familiar path'], 'Scouting checks what lies ahead.'],
    [5, 'strain', 'Do not STRAIN your back lifting that heavy crate.', 'put too much stress on', ['keep safe from injury', 'give a brief rest to', 'strengthen by stretching'], 'Overworking muscles causes a strain.'],
    [5, 'treaty', 'The two towns signed a TREATY to share the river.', 'a formal agreement', ['a record of events', 'a request for supplies', 'a public warning'], 'Signing an official pact creates a treaty.'],
    [5, 'yield', 'The apple orchard will YIELD fifty baskets this fall.', 'produce', ['consume', 'store away', 'sell at a loss'], 'An orchard produces fruit at harvest.'],
    // Step 6 (10)
    [6, 'scarce', 'Fresh water is SCARCE in an arid desert.', 'in short supply', ['easy to reach', 'unsafe to use', 'available everywhere'], 'Deserts have very little water.'],
    [6, 'sturdy', 'Build a STURDY shelf that can hold heavy books.', 'strong and stable', ['smooth and polished', 'tall and narrow', 'easy to move'], 'Holding heavy books requires strong construction.'],
    [6, 'swerve', 'The cyclist had to SWERVE around a fallen branch.', 'turn sharply to one side', ['stop completely', 'speed up', 'keep a straight path'], 'Avoiding a branch on the path takes a quick turn.'],
    [6, 'urgent', 'Deliver this URGENT message to the office right away.', 'requiring immediate action', ['safe to handle later', 'difficult to read', 'meant for a friend'], '"Right away" signals something urgent.'],
    [6, 'verge', 'The team was on the VERGE of solving the puzzle.', 'point just before', ['start of a search for', 'reason against', 'end of a delay after'], 'Almost finishing means being on the verge.'],
    [6, 'orbit', 'Earth takes one year to ORBIT the sun.', 'travel in a path around', ['move away from', 'crash into', 'send light toward'], 'Planets loop around the sun in an orbit.'],
    [6, 'harbor', 'Fishing boats returned to the sheltered HARBOR.', 'a sheltered place for boats', ['a stretch of open ocean', 'a narrow strip of land', 'a bridge across a river'], 'Boats anchor in calm coastal water called a harbor.'],
    [6, 'marsh', 'Herons wade through the shallow MARSH looking for frogs.', 'a grassy wetland', ['a dry field', 'a steep rocky coast', 'a deep lake'], 'Shallow grassy wetlands are marshes.'],
    [6, 'perch', 'A red cardinal chose the top branch as its PERCH.', 'a resting spot', ['a hiding place for food', 'a flight path', 'a source of seeds'], 'Birds land and sit on a branch perch.'],
    [6, 'spurt', 'A sudden SPURT of water came from the hose, then stopped.', 'a short burst', ['a gradual change', 'a long stretch', 'a sudden pause'], 'The water comes out quickly and stops.'],
    // Step 7 (10)
    [7, 'cautious', 'Be CAUTIOUS when crossing an icy sidewalk.', 'alert to danger', ['in a hurry', 'sure of success', 'indifferent to risk'], 'Ice requires careful, slow steps.'],
    [7, 'loyal', 'A LOYAL teammate encourages others even after a loss.', 'dependable and faithful', ['successful', 'popular', 'highly skilled'], 'Standing by teammates shows loyalty.'],
    [7, 'moist', 'Keep the garden soil MOIST so the seeds sprout.', 'a little wet', ['soaked through', 'dry and loose', 'firmly packed'], 'Seeds need damp soil to sprout.'],
    [7, 'brawl', 'The referee blew the whistle before a BRAWL could start.', 'a rough fight', ['a friendly debate', 'a quick break', 'a team meeting'], 'Referees step in to stop fights.'],
    [7, 'flaw', 'The inspector spotted a tiny FLAW in the glass lens.', 'a defect', ['a pattern', 'a reflection', 'a bright color'], 'Inspectors check lenses for defects.'],
    [7, 'drought', 'Months without rain caused a severe DROUGHT.', 'a long period with little rain', ['a brief heat wave', 'a season of heavy rain', 'a sudden flood'], 'Months without rain create a drought.'],
    [7, 'shroud', 'Thick sea fog seemed to SHROUD the lighthouse.', 'hide from view', ['bring into focus', 'surround with light', 'point toward'], 'Heavy fog hides a lighthouse from view.'],
    [7, 'poise', 'The violinist performed with calm POISE on stage.', 'steady self-control', ['a burst of excitement', 'a sense of fear', 'a lack of interest'], 'Calm stage presence shows poise.'],
    [7, 'launch', 'Engineers will LAUNCH the weather balloon at dawn.', 'send into the air', ['pull down to earth', 'check for leaks', 'fill with gas'], 'Releasing a balloon into the sky launches it.'],
    [7, 'boundless', 'Her BOUNDLESS curiosity led to five science projects.', 'without any limit', ['quick to fade', 'focused on one thing', 'hard to explain'], 'Bound + less literally means without limits.'],
    // Step 8 (10)
    [8, 'gentle', 'Use a GENTLE brush on the fragile fossil.', 'soft and careful', ['quick and forceful', 'firm and rough', 'loud and impatient'], 'Fragile fossils need a soft touch.'],
    [8, 'civic', 'Voting and volunteering are important CIVIC duties.', 'related to community life', ['connected to personal hobbies', 'required for a job', 'limited to family matters'], 'Soft c starts civic, meaning community-focused.'],
    [8, 'pledge', 'Students made a PLEDGE to keep the park clean.', 'a serious promise', ['a private question', 'a doubtful guess', 'a simple request'], 'Promising to act is making a pledge.'],
    [8, 'sketch', 'Draw a rough SKETCH before painting the mural.', 'a quick drawing', ['a written report', 'a finished painting', 'a list of measurements'], 'Artists draft an outline sketch first.'],
    [8, 'gnaw', 'Beavers GNAW bark and branches with sharp front teeth.', 'chew repeatedly', ['swallow at once', 'sniff carefully', 'break apart by hand'], 'Silent g starts gnaw, meaning steady chewing.'],
    [8, 'knack', 'Tariq has a real KNACK for fixing jammed printers.', 'a natural skill', ['a strong dislike', 'a lucky accident', 'a need for help'], 'Silent k starts knack, meaning a special skill.'],
    [8, 'wrestle', 'Writers sometimes WRESTLE with finding the exact word.', 'struggle', ['agree', 'feel at ease', 'finish quickly'], 'Silent w starts wrestle, meaning working through a tough problem.'],
    [8, 'fragile', 'Label the box FRAGILE so movers handle the mugs gently.', 'easy to break or damage', ['very expensive', 'hard to open', 'already damaged'], 'Items that break easily are fragile.'],
    [8, 'century', 'A CENTURY equals one hundred years.', '100 years', ['10 years', '50 years', '1,000 years'], 'Root cent means hundred.'],
    [8, 'dodge', 'Goalies leap quickly to block shots, not DODGE them.', 'move out of the way', ['move straight toward', 'wait in one spot', 'hold firmly in place'], 'Dge follows short o in dodge, meaning duck aside.'],
    // Step 9 (10)
    [9, 'abundant', 'Wild blueberries are ABUNDANT across coastal hills.', 'found in large amounts', ['limited to one small area', 'difficult to locate', 'available very rarely'], 'Abundant means plenty is available.'],
    [9, 'adapt', 'Arctic foxes ADAPT to winter by growing white fur.', 'adjust to different conditions', ['resist every change', 'repeat a familiar method', 'restore an earlier state'], 'Changing fur color helps a fox adjust to snow.'],
    [9, 'clarify', 'Could you CLARIFY step three of the lab directions?', 'make easier to understand', ['add an unrelated example', 'reduce to a few words', 'hide important details'], 'Clarify comes from clear — making something clear.'],
    [9, 'collaborate', 'Two classes will COLLABORATE to plant the rain garden.', 'work toward a shared goal', ['work alone on different tasks', 'compete for the best idea', 'hand over all the work'], 'Prefix col- (together) + labor (work).'],
    [9, 'conserve', 'Turn off hallway lights to CONSERVE electricity.', 'save or protect from waste', ['increase the supply', 'measure the amount used', 'use up quickly'], 'Conserve means use carefully without wasting.'],
    [9, 'diligent', 'A DILIGENT researcher checks every date twice.', 'careful and hardworking', ['clever but easily distracted', 'eager to finish first', 'satisfied with little effort'], 'Double-checking facts shows careful effort.'],
    [9, 'erode', 'Ocean waves slowly ERODE the sandstone cliff.', 'wear away gradually', ['build up over time', 'cover with a new layer', 'harden suddenly'], 'Waves gradually wear down rock.'],
    [9, 'habitat', 'Estuaries provide a rich HABITAT for young fish.', 'a natural home', ['a source of food', 'a seasonal journey', 'a group of animals'], 'A habitat is where an organism lives and grows.'],
    [9, 'observe', 'Use binoculars to OBSERVE ospreys without disturbing them.', 'watch closely', ['change one condition', 'record a guess', 'describe from memory'], 'Binoculars help scientists watch closely.'],
    [9, 'reliable', 'We need a RELIABLE thermometer that gives accurate readings.', 'consistently dependable', ['occasionally correct', 'difficult to verify', 'impressive at first glance'], 'Reliable data can be depended on.'],
    // Step 10 (10)
    [10, 'audible', 'The speaker adjusted the mic so her voice was AUDIBLE in the back.', 'possible to hear', ['easy to recognize', 'pleasant to hear', 'too faint to detect'], 'Root aud (hear) + -ible (able to be).'],
    [10, 'chronicle', 'Her journal is a vivid CHRONICLE of the sea voyage.', 'a record of events in time order', ['a prediction about the future', 'a list by topic', 'a collection of opinions'], 'Root chron (time) signals events in time order.'],
    [10, 'contradict', 'New measurements CONTRADICT the earlier claim.', 'state the opposite of', ['provide support for', 'repeat the details of', 'summarize the main idea of'], 'Prefix contra- (against) + dict (say).'],
    [10, 'extract', 'Chemists EXTRACT clean salt from evaporated seawater.', 'remove or separate', ['combine thoroughly', 'change the color of', 'estimate the amount of'], 'Prefix ex- (out) + tract (pull).'],
    [10, 'inscribe', 'Workers will INSCRIBE the school motto in granite.', 'mark with lasting words', ['cover with a temporary label', 'read the writing on', 'remove an earlier mark'], 'Prefix in- (into) + scrib (write).'],
    [10, 'portable', 'A PORTABLE solar charger fits inside a daypack.', 'easy to carry', ['easy to repair', 'fixed in place', 'built for rough use'], 'Root port (carry) + -able (able to be).'],
    [10, 'predictable', 'Tide charts track PREDICTABLE high and low water times.', 'easy to anticipate', ['unusual every time', 'impossible to avoid', 'quick to change'], 'Pre- (before) + dict (say) + -able.'],
    [10, 'revise', 'Good writers REVISE their draft to sharpen evidence.', 'look again and make improvements', ['copy without changes', 'read aloud', 'submit for approval'], 'Re- (again) + vis (see) = look again to improve.'],
    [10, 'telegraph', 'Before phones, a TELEGRAPH sent coded messages far away.', 'a device for sending messages by signal', ['a press for printing copies of letters', 'a device for recording sound', 'a clock for measuring travel time'], 'Tele- (far) + graph (write).'],
    [10, 'unanimous', 'The committee reached a UNANIMOUS decision with zero objections.', 'agreed on by everyone', ['supported by most', 'evenly divided', 'decided by the leader'], 'Uni- (one) + anim (mind) = of one mind.'],
  ];

  function buildVocabItems() {
    return VOCAB_ROWS.map(function (r, idx) {
      var step = r[0];
      var word = r[1];
      return makeMcItem({
        id: 'voc_s' + step + '_' + word + '_' + idx,
        source: 'deep_vocab', ordinal: idx % 10,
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
    var slots = shuffle([0, 1, 2, 3], cfg.id + ':positions');
    var guide = shuffle([0, 1, slots[0] % 2], cfg.id + ':guided');
    var chain = cfg.chain.map(function (rung, n) {
      var others = shuffle(rung.options.filter(function (word) { return word !== rung.targetWord; }), cfg.id + ':others:' + n);
      var guided = [others[0], rung.targetWord];
      if (!guide[n]) guided.reverse();
      others.splice(slots[n], 0, rung.targetWord);
      return Object.assign({}, rung, { options: others, guidedOptions: guided });
    });
    var start = chain[0].word, end = chain[chain.length - 1].targetWord;
    var model = [start].concat(chain.map(function (rung) { return rung.targetWord; })).join(' → ');
    var test = cfg.check;
    return {
      id: cfg.id,
      source: 'deep_tactile',
      itemType: 'word_chain_swap',
      step: cfg.step,
      strand: 'phonics',
      skillCode: cfg.skillCode,
      skillName: cfg.skillName,
      targetWord: end,
      prompt: 'Change one sound at a time. Which word comes next?',
      stimulus: start,
      chain: chain,
      choices: [end, 'other'],
      answer: 0,
      guidedChoices: [end, 'other'],
      guidedAnswer: 0,
      visualCue: 'Say the word. Keep the sounds that stay the same.',
      guidedHint: cfg.guidedHint,
      microLesson: {
        ruleTitle: 'Change One Sound at a Time',
        ruleBody: cfg.guidedHint,
        workedExamples: [{ word: start, breakdown: model, cue: 'Only one sound changes at each step.' }],
        checkPrompt: 'Which word do you get after this sound change?',
        checkStimulus: test[1],
        checkChange: { word: test[0], clue: test[1] },
        checkChoices: [test[2], test[3]],
        checkAnswer: 0,
        fresh: true,
      },
    };
  }

  var WORD_CHAIN_ITEMS = [
    wordChainItem({
      id: 'tac_chain_s3_cvc', step: 3, skillCode: 'chain_cvc_short', skillName: 'CVC Word Chain',
      check: ['sit', 'Change the last sound in SIT from /t/ to /p/.', 'sip', 'tip'],
      guidedHint: 'Say the word slowly. Compare the first, middle and last sounds, one at a time.',
      chain: [
        { word: 'cat', clue: 'Change /t/ at the end of CAT to /p/.', targetWord: 'cap', options: ['cap', 'cup', 'cab', 'map'] },
        { word: 'cap', clue: 'Change /k/ at the start of CAP to /t/.', targetWord: 'tap', options: ['tap', 'top', 'tip', 'nap'] },
        { word: 'tap', clue: 'Change short /a/ in TAP to short /o/.', targetWord: 'top', options: ['top', 'tip', 'tub', 'mop'] },
      ],
    }),
    wordChainItem({
      id: 'tac_chain_s3_pin', step: 3, skillCode: 'chain_cvc_vowels', skillName: 'Short-Vowel Word Chain',
      check: ['dig', 'Change the middle sound in DIG from short /i/ to short /o/.', 'dog', 'dug'],
      guidedHint: 'First listen for a change in the vowel. Then listen for a change at the start.',
      chain: [
        { word: 'pin', clue: 'Change short /i/ in PIN to short /a/.', targetWord: 'pan', options: ['pan', 'pen', 'pun', 'pat'] },
        { word: 'pan', clue: 'Change short /a/ in PAN to short /u/.', targetWord: 'pun', options: ['pun', 'pen', 'pin', 'fun'] },
        { word: 'pun', clue: 'Change /p/ at the start of PUN to /b/.', targetWord: 'bun', options: ['bun', 'bug', 'bus', 'sun'] },
      ],
    }),
    wordChainItem({
      id: 'tac_chain_s4_digraph', step: 4, skillCode: 'chain_digraphs', skillName: 'Digraph Word Chain',
      check: ['shin', 'Change the first sound in SHIN from /sh/ to /ch/.', 'chin', 'thin'],
      guidedHint: 'Keep the two letters of each digraph together. They spell one sound.',
      chain: [
        { word: 'ship', clue: 'Change short /i/ in SHIP to short /o/.', targetWord: 'shop', options: ['shop', 'shut', 'shed', 'chip'] },
        { word: 'shop', clue: 'Change /sh/ at the start of SHOP to /ch/.', targetWord: 'chop', options: ['chop', 'chip', 'chat', 'stop'] },
        { word: 'chop', clue: 'Change short /o/ in CHOP to short /i/.', targetWord: 'chip', options: ['chip', 'chop', 'chat', 'shin'] },
      ],
    }),
    wordChainItem({
      id: 'tac_chain_s4_path', step: 4, skillCode: 'chain_th_sh', skillName: 'Final Digraph Word Chain',
      check: ['much', 'Change the last sound in MUCH from /ch/ to /sh/.', 'mush', 'mash'],
      guidedHint: 'Listen to the first sound and the last sound. Change only the one you hear.',
      chain: [
        { word: 'math', clue: 'Change /m/ at the start of MATH to /p/.', targetWord: 'path', options: ['path', 'bath', 'pass', 'patch'] },
        { word: 'path', clue: 'Change /p/ at the start of PATH to /b/.', targetWord: 'bath', options: ['bath', 'bash', 'back', 'bat'] },
        { word: 'bath', clue: 'Change ending /th/ in BATH to /sh/.', targetWord: 'bash', options: ['bash', 'bush', 'cash', 'batch'] },
      ],
    }),
    wordChainItem({
      id: 'tac_chain_s5_blends', step: 5, skillCode: 'chain_blends', skillName: 'Consonant Blend Chain',
      check: ['spot', 'Change the second sound in SPOT from /p/ to /l/.', 'slot', 'slat'],
      guidedHint: 'Say both sounds in the blend. Keep the sounds that match as you make each change.',
      chain: [
        { word: 'plan', clue: 'Change /p/ at the start of PLAN to /k/.', targetWord: 'clan', options: ['clan', 'clap', 'slam', 'glad'] },
        { word: 'clan', clue: 'Change ending /n/ in CLAN to /p/.', targetWord: 'clap', options: ['clap', 'clip', 'slap', 'flap'] },
        { word: 'clap', clue: 'Change short /a/ in CLAP to short /i/.', targetWord: 'clip', options: ['clip', 'clap', 'slip', 'flip'] },
      ],
    }),
    wordChainItem({
      id: 'tac_chain_s6_vce', step: 6, skillCode: 'chain_silent_e', skillName: 'Silent-e Word Chain',
      check: ['kite', 'Change the first sound in KITE from /k/ to /b/.', 'bite', 'bit'],
      guidedHint: 'Keep the silent e at the end of these words. Listen for a long vowel.',
      chain: [
        { word: 'cape', clue: 'Change /k/ at the start of CAPE to /t/.', targetWord: 'tape', options: ['tape', 'tap', 'take', 'tame'] },
        { word: 'tape', clue: 'Change /p/ in TAPE to /m/.', targetWord: 'tame', options: ['tame', 'take', 'name', 'time'] },
        { word: 'tame', clue: 'Change long /a/ in TAME to long /i/.', targetWord: 'time', options: ['time', 'tide', 'tile', 'dime'] },
      ],
    }),
    wordChainItem({
      id: 'tac_chain_s7_teams', step: 7, skillCode: 'chain_vowel_teams', skillName: 'Vowel Team Word Chain',
      check: ['wait', 'Change the first sound in WAIT from /w/ to /b/.', 'bait', 'bat'],
      guidedHint: 'The two vowels in rain work together. Keep them together as you change the word.',
      chain: [
        { word: 'rain', clue: 'Change /r/ at the start of RAIN to /p/.', targetWord: 'pain', options: ['pain', 'pan', 'pail', 'main'] },
        { word: 'pain', clue: 'Change ending /n/ in PAIN to /l/.', targetWord: 'pail', options: ['pail', 'pal', 'paid', 'sail'] },
        { word: 'pail', clue: 'Change /p/ at the start of PAIL to /t/.', targetWord: 'tail', options: ['tail', 'tall', 'trail', 'mail'] },
      ],
    }),
    wordChainItem({
      id: 'tac_chain_s7_rctrl', step: 7, skillCode: 'chain_r_control', skillName: 'R-Controlled Word Chain',
      check: ['barn', 'Change the first sound in BARN from /b/ to /y/.', 'yarn', 'yard'],
      guidedHint: 'Keep the vowel and the letter R together, as in car.',
      chain: [
        { word: 'part', clue: 'Change /p/ at the start of PART to /k/ (spelled c).', targetWord: 'cart', options: ['cart', 'card', 'cat', 'tart'] },
        { word: 'cart', clue: 'Change ending /t/ in CART to /d/.', targetWord: 'card', options: ['card', 'car', 'cord', 'hard'] },
        { word: 'card', clue: 'Change /k/ at the start of CARD to /h/.', targetWord: 'hard', options: ['hard', 'herd', 'hand', 'harp'] },
      ],
    }),
    wordChainItem({
      id: 'tac_chain_s8_diphthong', step: 8, skillCode: 'chain_oi_oy', skillName: 'Diphthong Word Chain',
      check: ['coin', 'Change the first sound in COIN from /k/ to /j/.', 'join', 'joy'],
      guidedHint: 'Listen for the vowel sound in oil. It stays the same in every word.',
      chain: [
        { word: 'boil', clue: 'Change /b/ at the start of BOIL to /k/ (spelled c).', targetWord: 'coil', options: ['coil', 'cool', 'coin', 'coal'] },
        { word: 'coil', clue: 'Change /k/ at the start of COIL to /s/.', targetWord: 'soil', options: ['soil', 'sail', 'spoil', 'foil'] },
        { word: 'soil', clue: 'Change /s/ at the start of SOIL to /f/.', targetWord: 'foil', options: ['foil', 'fall', 'fail', 'boil'] },
      ],
    }),
    wordChainItem({
      id: 'tac_chain_s8_softcg', step: 8, skillCode: 'chain_soft_c', skillName: 'Soft c Word Chain',
      check: ['lace', 'Change the first sound in LACE from /l/ to /p/.', 'pace', 'pack'],
      guidedHint: 'The final e is silent. The letter C before it sounds like the first sound in sun.',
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
        { prompt: 'Why did Ben get a big tub?', choices: ['To wash Gus', 'To cook lunch', 'To hide his cap'], answer: 0 },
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
        { prompt: 'What did the club see in the soft bank?', choices: ['Frog prints', 'Lost keys', 'Shiny shells'], answer: 0 },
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
        { prompt: 'Where were the seals sleeping?', choices: ['In the sun near the harbor', 'Inside the captain’s boat', 'Under the lighthouse stairs'], answer: 0 },
        { prompt: 'Which word has an r-controlled /ar/ sound?', choices: ['harbor', 'boat', 'seals'], answer: 0 },
      ],
    },
    '8B': {
      step: 8, form: 'B', title: 'A Quiet Science Bridge',
      passage: 'Our class walked across the gentle arch bridge to sketch birds in the marsh. A giant osprey knew how to swoop silently over the water.',
      questions: [
        { prompt: 'Why did the class cross the arch bridge?', choices: ['To sketch birds in the marsh', 'To watch boats on the river', 'To hike along the shore'], answer: 0 },
        { prompt: 'Which word begins with a silent letter?', choices: ['knew', 'bridge', 'gentle'], answer: 0 },
      ],
    },
    '9B': {
      step: 9, form: 'B', title: 'The Community Rain Garden',
      passage: 'Volunteers gathered native pebbles and maple mulch to build a sturdy rain garden. The basin captures runoff before it reaches the harbor.',
      questions: [
        { prompt: 'What job does the rain garden perform?', choices: ['It catches runoff headed for the harbor.', 'It blocks winter wind from classrooms.', 'It dries the pebbles near the garden.'], answer: 0 },
        { prompt: 'Which word ends in a Consonant-le syllable?', choices: ['maple', 'garden', 'harbor'], answer: 0 },
      ],
    },
    '10B': {
      step: 10, form: 'B', title: 'Portable Harbor Sensors',
      passage: 'Students inspected portable water sensors anchored beside the pier. Because readings were predictable across tides, researchers could reconstruct daily salinity shifts.',
      questions: [
        { prompt: 'What does RECONSTRUCT mean in this passage?', choices: ['Build up a picture from clues', 'Cancel a scientific study', 'Sink equipment under the pier'], answer: 0 },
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
      prompt: 'Which sentence shows how the builders kept the bridge deck above floodwater?',
      passageTitle: 'The Raised Marsh Footbridge',
      sentences: [
        'Every April, snowmelt rushes down the rocky creek toward the lower marsh.',
        'Park carpenters planned a curved cedar bridge to connect the eastern meadow trail to the river path.',
        'They anchored the deck three feet above the highest flood mark on deep stone piers.',
        'Hikers pause near the railing to sketch herons and listen to frogs.',
      ],
      evidenceIndex: 2, guidedSentenceIndices: [1, 2],
      choices: ['Sentence 1', 'Sentence 2', 'Sentence 3', 'Sentence 4'], answer: 2,
      guidedChoices: ['Sentence 2', 'Sentence 3'], guidedAnswer: 1,
      visualCue: 'Look for a detail that compares two heights.',
      guidedHint: 'One sentence describes the plan. Which one tells you where the deck sits when the creek rises?',
      microLesson: {
        ruleTitle: 'Point to Exact Proof in Text',
        ruleBody: 'A detail supports a claim when it explains exactly why the claim is true.',
        workedExamples: [{ word: 'proof', breakdown: 'The deck stands three feet above the flood mark. Even at that mark, the deck would stay dry.', cue: 'Look for a link between the two heights.' }],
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
      prompt: 'Which sentence explains how the rain garden keeps grit out of the harbor?',
      passageTitle: 'Basins That Filter Storm Water',
      sentences: [
        'Heavy rain sweeps road grit across the paved school parking lots and down the hill toward the harbor.',
        'Sedge roots trap grit as the water soaks into the sandy garden bed.',
        'Students mapped the slopes around campus to find places for more rain gardens.',
        'Volunteers painted bright blue fish beside the storm drains.',
      ],
      evidenceIndex: 1, guidedSentenceIndices: [1, 2],
      choices: ['Sentence 1', 'Sentence 2', 'Sentence 3', 'Sentence 4'], answer: 1,
      guidedChoices: ['Sentence 2', 'Sentence 3'], guidedAnswer: 0,
      visualCue: 'Follow the path of the water.',
      guidedHint: 'Which sentence says what happens to the grit on its way to the harbor?',
      microLesson: {
        ruleTitle: 'Separate the Problem from the Proof',
        ruleBody: 'First find the problem. Then look for a detail that explains how the solution works.',
        workedExamples: [{ word: 'filter', breakdown: 'Roots hold on to grit as water flows past. Less grit reaches the harbor.', cue: 'Look for what changes in the garden.' }],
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
      prompt: 'Which sentence gives measured evidence that oyster reefs protect the shoreline during storms?',
      passageTitle: 'Living Breakwaters in the Bay',
      sentences: [
        'For centuries, dense clusters of oysters grew along shallow coastal shelves.',
        'Marine engineers rebuilt long rows of underwater reef ridges using bags of recycled oyster shells.',
        'Local restaurants now donate clean shells each week to expand the project.',
        'Wave gauges showed the reefs cut incoming storm wave energy nearly in half.',
      ],
      evidenceIndex: 3, guidedSentenceIndices: [1, 3],
      choices: ['Sentence 1', 'Sentence 2', 'Sentence 3', 'Sentence 4'], answer: 3,
      guidedChoices: ['Sentence 2', 'Sentence 4'], guidedAnswer: 1,
      visualCue: 'Look for a measurement of the effect of the reef.',
      guidedHint: 'Which detail reports what happened to the waves after the reef was built?',
      microLesson: {
        ruleTitle: 'Cite Measurable Evidence',
        ruleBody: 'Measurements help show whether a solution worked.',
        workedExamples: [{ word: 'evidence', breakdown: 'Gauges recorded about half as much wave energy behind the reef.', cue: 'Find the result the instruments measured.' }],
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
      prompt: 'Which sentence gives evidence that a coated roof kept the library cooler even with the fans off?',
      passageTitle: 'Cool Roofs in Dense Neighborhoods',
      sentences: [
        'Dark asphalt roofs absorb intense sunlight throughout summer afternoons.',
        'City crews brushed a white mineral coating across the flat roofs of twelve public libraries over the summer.',
        'With fans off, upstairs rooms stayed six degrees cooler than rooms under uncoated roofs.',
        'Residents voted to schedule roof inspections before winter snow arrives.',
      ],
      evidenceIndex: 2, guidedSentenceIndices: [2, 3],
      choices: ['Sentence 1', 'Sentence 2', 'Sentence 3', 'Sentence 4'], answer: 2,
      guidedChoices: ['Sentence 3', 'Sentence 4'], guidedAnswer: 0,
      visualCue: 'The evidence needs to support both parts of the claim.',
      guidedHint: 'Which sentence tells you the temperature difference and whether the fans were running?',
      microLesson: {
        ruleTitle: 'Match Every Part of the Claim',
        ruleBody: 'Check each part of the claim against the same piece of evidence.',
        workedExamples: [{ word: 'match', breakdown: 'The rooms were six degrees cooler with the fans off. Both conditions are there.', cue: 'Look for evidence about temperature and fans.' }],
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
      prompt: 'Which sentence challenges the idea that bright glare is necessary for pedestrians to see clearly?',
      passageTitle: 'Warm Shielded Streetlamps',
      sentences: [
        'In field trials, shielded lamps cut glare by 70 percent while keeping crosswalks just as visible.',
        'Many towns once mounted bright bulbs above busy intersections in downtown shopping districts.',
        'Migrating songbirds often became disoriented by the glow on foggy nights.',
        'Crews recycle aluminum lamp housings whenever older poles are replaced.',
      ],
      evidenceIndex: 0, guidedSentenceIndices: [0, 2],
      choices: ['Sentence 1', 'Sentence 2', 'Sentence 3', 'Sentence 4'], answer: 0,
      guidedChoices: ['Sentence 1', 'Sentence 3'], guidedAnswer: 0,
      visualCue: 'Look for a comparison of glare and visibility.',
      guidedHint: 'Which sentence tests the claim about people crossing the street?',
      microLesson: {
        ruleTitle: 'Locate Counter-Evidence to an Assumption',
        ruleBody: 'A single example can challenge a claim that something must always be true.',
        workedExamples: [{ word: 'counter-evidence', breakdown: 'Glare fell by 70 percent and people could still see the crosswalk.', cue: 'Check both glare and visibility.' }],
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
      prompt: 'Which sentence shows that acoustic panels helped students hear each other while the class was talking?',
      passageTitle: 'Designing Calmer Learning Spaces',
      sentences: [
        'Hard tile floors and cinderblock walls bounce voices back and forth across busy rooms.',
        'Architects suspended lightweight felt panels called baffles from the ceilings of two middle school science labs.',
        'Each gray panel was pressed from recycled plastic bottles.',
        'Echo time fell by half, and students could hear quiet partners during group work.',
      ],
      evidenceIndex: 3, guidedSentenceIndices: [1, 3],
      choices: ['Sentence 1', 'Sentence 2', 'Sentence 3', 'Sentence 4'], answer: 3,
      guidedChoices: ['Sentence 2', 'Sentence 4'], guidedAnswer: 1,
      visualCue: 'Look for the effect on the listeners.',
      guidedHint: 'Which sentence says how well students could hear one another after the panels went up?',
      microLesson: {
        ruleTitle: 'Distinguish Action from Impact',
        ruleBody: 'An action tells what someone did. An outcome tells what changed afterward.',
        workedExamples: [{ word: 'impact', breakdown: 'After crews hung the panels, echoes faded faster and students could hear their partners.', cue: 'Look for what changed for the listeners.' }],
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
      prompt: 'Which sentence limits what readers can conclude from this study?',
      passageTitle: 'Early Findings on Urban Pocket Forests',
      sentences: [
        'New trees cooled three vacant lots in two summers, according to a small study.',
        'The researchers caution that soil depth varied, so they cannot predict the effect across the city.',
        'Each neighborhood crew planted the same number of native saplings and kept a daily log of temperatures.',
        'Local art classes painted cedar signs naming each type of tree.',
      ],
      evidenceIndex: 1, guidedSentenceIndices: [0, 1],
      choices: ['Sentence 1', 'Sentence 2', 'Sentence 3', 'Sentence 4'], answer: 1,
      guidedChoices: ['Sentence 1', 'Sentence 2'], guidedAnswer: 1,
      visualCue: 'Find a reason to be cautious about applying the results elsewhere.',
      guidedHint: 'Which statement describes uncertainty about other sites?',
      microLesson: {
        ruleTitle: 'Spot Qualified Claims & Limits',
        ruleBody: 'When a study covers only a few places, ask whether other places might differ.',
        workedExamples: [{ word: 'qualify', breakdown: 'Soil depth varied between lots. The study cannot yet tell us how well the trees would work citywide.', cue: 'Find the limit on the conclusion.' }],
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
      prompt: 'Which sentence explains why the printed bus schedule misled riders on snowy mornings?',
      passageTitle: 'Real-Time Arrival Predictions',
      sentences: [
        'The printed bus schedule left out delays that built up at icy intersections.',
        'The transit office posted the same weekday timetable at every shelter along the route.',
        'Commuters waited without knowing whether a bus was two minutes away or twenty.',
        'Today, outdoor displays update arrival times every thirty seconds.',
      ],
      evidenceIndex: 0, guidedSentenceIndices: [0, 2],
      choices: ['Sentence 1', 'Sentence 2', 'Sentence 3', 'Sentence 4'], answer: 0,
      guidedChoices: ['Sentence 1', 'Sentence 3'], guidedAnswer: 0,
      visualCue: 'Look for the cause of the inaccurate predictions.',
      guidedHint: 'Which sentence explains the source of the problem, and which describes its effect on riders?',
      microLesson: {
        ruleTitle: 'Trace Causal Evidence',
        ruleBody: 'To explain why something happened, trace the result back to its cause.',
        workedExamples: [{ word: 'causal', breakdown: 'The schedule left out delays on icy roads. Riders could no longer use it to predict when the bus would come.', cue: 'Which event caused the problem?' }],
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
      prompt: 'Which sentence uses both cost and public health to support replacing pipes in stages?',
      passageTitle: 'Modernizing Aging Water Mains',
      sentences: [
        'Century-old cast-iron pipes lose treated drinking water through hairline cracks underground.',
        'Replacing all the pipes in a single year would cost more than the town can borrow.',
        'Fixing the worst leaks first reduces the risk of contaminated water while keeping annual bills manageable.',
        'Engineering interns maintain digital maps of the valves that crews inspect during the summer.',
      ],
      evidenceIndex: 2, guidedSentenceIndices: [1, 2],
      choices: ['Sentence 1', 'Sentence 2', 'Sentence 3', 'Sentence 4'], answer: 2,
      guidedChoices: ['Sentence 2', 'Sentence 3'], guidedAnswer: 1,
      visualCue: 'The sentence must address both priorities.',
      guidedHint: 'Which recommendation protects residents and keeps the work affordable?',
      microLesson: {
        ruleTitle: 'Identify Synthesis Evidence',
        ruleBody: 'A conclusion can address two concerns at once. Look for evidence for each concern.',
        workedExamples: [{ word: 'synthesis', breakdown: 'Repairing the worst leaks first protects drinking water and spreads costs across several years.', cue: 'Check the proposal against both goals.' }],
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
      prompt: 'Build the word that means “giving no useful help.”',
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
      visualCue: 'The middle part names the action someone could take.',
      guidedHint: 'A beginning can turn a helpful quality into its opposite.',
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
      prompt: 'Build the word that means “without taking care.”',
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
      visualCue: 'Start with a word for caution.',
      guidedHint: 'One ending means “without.” Another ending tells how someone acted.',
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
      prompt: 'Build the word that means “looking at something before others see it.”',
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
      visualCue: 'Find a word part for looking.',
      guidedHint: 'What beginning means “before”? A final ending can show an action in progress.',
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
      prompt: 'Build the word that means “able to be carried from place to place.”',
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
      visualCue: 'Find the root that means “carry.”',
      guidedHint: 'Think of moving across a space. Finish with an ending that means “able to be.”',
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
      prompt: 'Build the word that means “the process of building something again.”',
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
      visualCue: 'Think about the word construct.',
      guidedHint: 'Add a beginning meaning “again” and an ending that names the process.',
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
      prompt: 'Build the word that means “impossible to predict.”',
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
      visualCue: 'Which root means “tell”?',
      guidedHint: 'Put the part that reverses the meaning at the start. Use another part for “before.”',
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
      prompt: 'Build the word that means “arranged in time order.”',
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
      visualCue: 'Start with the Greek root for time.',
      guidedHint: 'Look for an ending that turns a word into a description.',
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
      prompt: 'Build the word that means “depending on one another.”',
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
      visualCue: 'Build the word depend from two parts.',
      guidedHint: 'Which beginning means “between”? Which ending makes a describing word?',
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
      prompt: 'Build the word that means “impossible to undo.”',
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
      visualCue: 'Find the root meaning “turn” and a part meaning “back.”',
      guidedHint: 'The negative prefix changes before r. Look for a double r where the parts meet.',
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
      prompt: 'Build the word that means “leaving a question unsettled.”',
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
      visualCue: 'Find a root meaning “close.”',
      guidedHint: 'Start with a part that changes the meaning to its opposite. Finish with an adjective ending.',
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
      prompt: 'Match the main idea with how it happens and what it changes.',
      passage: 'Beavers reshape forest streams into thriving wetlands. By stacking willow branches and mud into sturdy dams, they create calm ponds. Those ponds shelter frogs, dragonflies, and young trout during dry summer weeks.',
      slots: [
        { id: 'main', label: 'Main idea', expectedCardId: 'c1' },
        { id: 'detail1', label: 'How', expectedCardId: 'c2' },
        { id: 'detail2', label: 'Result', expectedCardId: 'c3' },
      ],
      cards: [
        { id: 'c2', text: 'Beavers build dams with branches and mud.' },
        { id: 'c3', text: 'Ponds shelter animals during dry weeks.' },
        { id: 'c1', text: 'Beavers turn streams into wetlands.' },
      ],
      choices: ['Main -> reshape streams | Detail 1 -> stack dams | Detail 2 -> shelter wildlife', 'Swapped Main Idea and Detail'], answer: 0,
      guidedChoices: ['Main -> reshape streams | Detail 1 -> stack dams | Detail 2 -> shelter wildlife', 'Swapped Main Idea and Detail'], guidedAnswer: 0,
      visualCue: 'Which card sums up the whole paragraph?',
      guidedHint: 'Look for one detail about building and another about what happens afterward.',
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
      prompt: 'Find the cause and its effect. One card is extra.',
      passage: 'Volunteers replaced compacted gravel beside the steep footpath with deep-rooted native grasses. When autumn storms hit, rainwater soaked cleanly into the soil instead of washing mud across the sidewalk.',
      slots: [
        { id: 'cause', label: 'Cause', expectedCardId: 'c1' },
        { id: 'effect', label: 'Effect', expectedCardId: 'c2' },
      ],
      cards: [
        { id: 'c2', text: 'Rain soaked in and kept mud off the path.' },
        { id: 'c1', text: 'Volunteers planted deep-rooted grasses.' },
        { id: 'c3', text: 'Visitors carried yellow umbrellas.', distractor: true },
      ],
      choices: ['Cause -> planted native grasses | Effect -> water soaked into soil', 'Reversed Cause and Effect'], answer: 0,
      guidedChoices: ['Cause -> planted native grasses | Effect -> water soaked into soil', 'Reversed Cause and Effect'], guidedAnswer: 0,
      visualCue: 'Find the action that changed what happened when it rained.',
      guidedHint: 'Check that the result follows from the action in the paragraph.',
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
      prompt: 'Match the claim and its supporting evidence. One card is extra.',
      passage: 'Extending library evening hours boosts neighborhood study access. In the first month after staying open until 8 p.m., teen computer checkouts rose 42 percent and homework tutoring seats filled every night.',
      slots: [
        { id: 'claim', label: 'Claim', expectedCardId: 'c1' },
        { id: 'evidence', label: 'Evidence', expectedCardId: 'c2' },
      ],
      cards: [
        { id: 'c2', text: 'Computer checkouts rose 42% and tutoring filled up.' },
        { id: 'c1', text: 'Later library hours help teens study.' },
        { id: 'c3', text: 'The library has tall brick windows.', distractor: true },
      ],
      choices: ['Claim -> evening hours boost access | Evidence -> 42% jump in checkouts', 'Swapped Claim and Evidence'], answer: 0,
      guidedChoices: ['Claim -> evening hours boost access | Evidence -> 42% jump in checkouts', 'Swapped Claim and Evidence'], guidedAnswer: 0,
      visualCue: 'What does the writer want you to believe?',
      guidedHint: 'Choose a detail you can use to check that claim.',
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
      organizerType: 'cause_effect', organizerTitle: 'Cause → Mechanism → Effect',
      prompt: 'Show how a change in the schoolyard affected the sewers.',
      passage: 'City planners replaced solid blacktop schoolyards with porous paving bricks. Rain drains rapidly through sandy joints between the bricks into gravel beds below. As a result, nearby storm sewers no longer overflow during intense cloudbursts.',
      slots: [
        { id: 'cause', label: 'Cause', expectedCardId: 'c1' },
        { id: 'mech', label: 'How it works', expectedCardId: 'c2' },
        { id: 'effect', label: 'Effect', expectedCardId: 'c3' },
      ],
      cards: [
        { id: 'c3', text: 'Storm sewers no longer overflow.' },
        { id: 'c1', text: 'Crews installed porous paving bricks.' },
        { id: 'c2', text: 'Rain flows between bricks into gravel.' },
      ],
      choices: ['Cause -> porous bricks | Mechanism -> drains to gravel | Effect -> sewers stop overflowing', 'Reordered steps'], answer: 0,
      guidedChoices: ['Cause -> porous bricks | Mechanism -> drains to gravel | Effect -> sewers stop overflowing', 'Reordered steps'], guidedAnswer: 0,
      visualCue: 'Find what changed, how it worked and what happened next.',
      guidedHint: 'Think about where rainwater goes between the first and last events.',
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
      prompt: 'Match the claim, the data and the reason the data matter.',
      passage: 'Adding community repair cafes cuts electronic waste meaningfully. Across twelve monthly sessions, volunteer technicians restored 64 percent of lamps, mixers, and radios brought in by residents. Keeping working devices in service delays landfill dumping and reduces demand for newly mined metals.',
      slots: [
        { id: 'claim', label: 'Claim', expectedCardId: 'c1' },
        { id: 'evidence', label: 'Evidence', expectedCardId: 'c2' },
        { id: 'reasoning', label: 'Reasoning', expectedCardId: 'c3' },
      ],
      cards: [
        { id: 'c3', text: 'Fixing devices keeps them out of landfills.' },
        { id: 'c1', text: 'Repair cafés reduce electronic waste.' },
        { id: 'c2', text: 'Volunteers fixed 64% of the devices.' },
      ],
      choices: ['Claim -> cut e-waste | Evidence -> 64% restored | Reasoning -> delays dumping', 'Misaligned CER slots'], answer: 0,
      guidedChoices: ['Claim -> cut e-waste | Evidence -> 64% restored | Reasoning -> delays dumping', 'Misaligned CER slots'], guidedAnswer: 0,
      visualCue: 'Start with what the author wants you to believe.',
      guidedHint: 'One card reports a measurement. Another explains its link to waste.',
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
      prompt: 'Find the main idea and the two ways trees help a neighborhood.',
      passage: 'Urban tree canopies perform double duty for city blocks. Broad leaves intercept summer heat, lowering sidewalk temperatures by up to ten degrees. Beneath the soil, root networks absorb storm water that would otherwise flood basements.',
      slots: [
        { id: 'main', label: 'Main idea', expectedCardId: 'c1' },
        { id: 'detail1', label: 'Heat', expectedCardId: 'c2' },
        { id: 'detail2', label: 'Water', expectedCardId: 'c3' },
      ],
      cards: [
        { id: 'c2', text: 'Leaves cool the sidewalk by up to ten degrees.' },
        { id: 'c1', text: 'City trees help in two ways.' },
        { id: 'c3', text: 'Roots soak up water before it floods homes.' },
      ],
      choices: ['Central -> double duty | Detail 1 -> heat | Detail 2 -> storm water', 'Swapped slots'], answer: 0,
      guidedChoices: ['Central -> double duty | Detail 1 -> heat | Detail 2 -> storm water', 'Swapped slots'], guidedAnswer: 0,
      visualCue: 'Which card covers both benefits?',
      guidedHint: 'Look for one detail about heat and one about water.',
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
      prompt: 'Match the proposal, the objection and the response.',
      passage: 'Dedicated bus lanes improve regional commuting reliability. Critics warn that removing one car lane could slow private drivers on main avenues. However, corridor traffic studies show moving forty riders per bus reduces total vehicle volume and steadies travel times for everyone.',
      slots: [
        { id: 'claim', label: 'Claim', expectedCardId: 'c1' },
        { id: 'counter', label: 'Counterclaim', expectedCardId: 'c2' },
        { id: 'rebuttal', label: 'Rebuttal', expectedCardId: 'c3' },
      ],
      cards: [
        { id: 'c2', text: 'One fewer car lane could slow drivers.' },
        { id: 'c3', text: 'Studies show buses reduce traffic overall.' },
        { id: 'c1', text: 'Bus lanes make commutes more reliable.' },
      ],
      choices: ['Claim -> reliability | Counter -> critics warn | Rebuttal -> studies show', 'Misaligned argument slots'], answer: 0,
      guidedChoices: ['Claim -> reliability | Counter -> critics warn | Rebuttal -> studies show', 'Misaligned argument slots'], guidedAnswer: 0,
      visualCue: 'Notice when the point of view changes.',
      guidedHint: 'Which card describes a concern? Which one uses evidence to answer it?',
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
      prompt: 'Show how a change in the ocean affected the fishing industry.',
      passage: 'Warmer ocean currents shifted cold-water kelp beds farther north along the coast. Without dense kelp fronds, juvenile rockfish lost sheltered nursery habitat. Over five seasons, commercial harbors recorded smaller rockfish harvests across the southern bay.',
      slots: [
        { id: 'cause', label: 'Initial cause', expectedCardId: 'c1' },
        { id: 'mid', label: 'Next effect', expectedCardId: 'c2' },
        { id: 'final', label: 'Long-term effect', expectedCardId: 'c3' },
      ],
      cards: [
        { id: 'c3', text: 'Local rockfish harvests fell over five years.' },
        { id: 'c2', text: 'Young fish lost their shelter.' },
        { id: 'c1', text: 'Warmer currents shifted kelp north.' },
      ],
      choices: ['Cause -> warmer currents | Mid -> lost nursery | Final -> smaller harvests', 'Disordered chain'], answer: 0,
      guidedChoices: ['Cause -> warmer currents | Mid -> lost nursery | Final -> smaller harvests', 'Disordered chain'], guidedAnswer: 0,
      visualCue: 'Find the first event and the one that took years.',
      guidedHint: 'What happened to young fish between the two events?',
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
      prompt: 'Match each source to its finding. Then choose a conclusion that fits both.',
      passage: 'Source A documents that geothermal heat pumps slash winter heating bills by 40 percent once installed. Source B notes that upfront drilling expenses remain steep for single homeowners. Together, the findings suggest neighborhood-scale shared loops may unlock geothermal savings while spreading installation costs.',
      slots: [
        { id: 'srcA', label: 'Source A', expectedCardId: 'c1' },
        { id: 'srcB', label: 'Source B', expectedCardId: 'c2' },
        { id: 'synth', label: 'Conclusion', expectedCardId: 'c3' },
      ],
      cards: [
        { id: 'c2', text: 'Drilling is costly for one homeowner.' },
        { id: 'c3', text: 'Sharing a system could spread the costs.' },
        { id: 'c1', text: 'Heat pumps cut heating bills by 40%.' },
      ],
      choices: ['Source A -> 40% bill cut | Source B -> drilling cost | Synthesis -> shared loops', 'Misaligned synthesis'], answer: 0,
      guidedChoices: ['Source A -> 40% bill cut | Source B -> drilling cost | Synthesis -> shared loops', 'Misaligned synthesis'], guidedAnswer: 0,
      visualCue: 'Look for one benefit and one obstacle.',
      guidedHint: 'Which card uses both findings to suggest a possible solution?',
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
      prompt: 'Say “at” slowly.',
      stimulus: 'at', modelSounds: ['a', 't'],
      boxes: ['a', 't'],
      tileBank: ['a', 't', 'm', 's', 'i'],
      guidedTileBank: ['a', 't', 'm'],
      choices: ['[a] [t]', '[t] [a]', '[i] [t]'], answer: 0,
      guidedChoices: ['[a] [t]', '[i] [t]'], guidedAnswer: 0,
      visualCue: 'Stretch the word slowly.',
      guidedHint: 'Listen for the short vowel before the last sound.',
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
      prompt: 'Say “in” slowly.',
      stimulus: 'in', modelSounds: ['i', 'n'],
      boxes: ['i', 'n'],
      tileBank: ['i', 'n', 'a', 'm', 't'],
      guidedTileBank: ['i', 'n', 'a'],
      choices: ['[i] [n]', '[n] [i]', '[a] [n]'], answer: 0,
      guidedChoices: ['[i] [n]', '[a] [n]'], guidedAnswer: 0,
      visualCue: 'Stretch the word slowly.',
      guidedHint: 'Listen for the short vowel before the last sound.',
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
      prompt: 'Say “sun” slowly.',
      stimulus: 'sun', modelSounds: ['s', 'u', 'n'],
      boxes: ['s', 'u', 'n'],
      tileBank: ['s', 'u', 'n', 'a', 'm', 't'],
      guidedTileBank: ['s', 'u', 'n', 'a'],
      choices: ['[s] [u] [n]', '[s] [a] [n]', '[n] [u] [s]'], answer: 0,
      guidedChoices: ['[s] [u] [n]', '[s] [a] [n]'], guidedAnswer: 0,
      visualCue: 'Hold the first sound, then say the rest.',
      guidedHint: 'Listen for the vowel in the middle. Say it again before you choose.',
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
      prompt: 'Say “map” slowly.',
      stimulus: 'map', modelSounds: ['m', 'a', 'p'],
      boxes: ['m', 'a', 'p'],
      tileBank: ['m', 'a', 'p', 'o', 't', 'n'],
      guidedTileBank: ['m', 'a', 'p', 'o'],
      choices: ['[m] [a] [p]', '[m] [o] [p]', '[p] [a] [m]'], answer: 0,
      guidedChoices: ['[m] [a] [p]', '[m] [o] [p]'], guidedAnswer: 0,
      visualCue: 'Hum the first sound, then say the rest.',
      guidedHint: 'Slow down and listen for the vowel between the first and last sounds.',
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
      prompt: 'Say “cat” slowly.',
      stimulus: 'cat', modelSounds: ['k', 'a', 't'],
      boxes: ['c', 'a', 't'],
      tileBank: ['c', 'a', 't', 'o', 'p', 'n'],
      guidedTileBank: ['c', 'a', 't', 'o'],
      choices: ['[c] [a] [t]', '[c] [o] [t]', '[c] [a] [p]'], answer: 0,
      guidedChoices: ['[c] [a] [t]', '[c] [o] [t]'], guidedAnswer: 0,
      visualCue: 'Say the word one sound at a time.',
      guidedHint: 'Two different letters can make the first sound. Think of the one that starts cap.',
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
      prompt: 'Say “dog” slowly.',
      stimulus: 'dog', modelSounds: ['d', 'o', 'g'],
      boxes: ['d', 'o', 'g'],
      tileBank: ['d', 'o', 'g', 'u', 't', 'b'],
      guidedTileBank: ['d', 'o', 'g', 'u'],
      choices: ['[d] [o] [g]', '[d] [u] [g]', '[b] [o] [g]'], answer: 0,
      guidedChoices: ['[d] [o] [g]', '[d] [u] [g]'], guidedAnswer: 0,
      visualCue: 'Say the word one sound at a time.',
      guidedHint: 'Listen for the middle vowel. Then say the last sound on its own.',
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
      prompt: 'Say “ship” slowly.',
      stimulus: 'ship', modelSounds: ['sh', 'i', 'p'],
      boxes: ['sh', 'i', 'p'],
      tileBank: ['sh', 'ch', 'i', 'o', 'p', 't'],
      guidedTileBank: ['sh', 'ch', 'i', 'p'],
      choices: ['[sh] [i] [p]', '[ch] [i] [p]', '[sh] [o] [p]'], answer: 0,
      guidedChoices: ['[sh] [i] [p]', '[ch] [i] [p]'], guidedAnswer: 0,
      visualCue: 'Two letters can make one sound.',
      guidedHint: 'Listen to the first sound in shoe. Look for one tile with both letters.',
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
      prompt: 'Say “chin” slowly.',
      stimulus: 'chin', modelSounds: ['ch', 'i', 'n'],
      boxes: ['ch', 'i', 'n'],
      tileBank: ['ch', 'sh', 'i', 'a', 'n', 'p'],
      guidedTileBank: ['ch', 'sh', 'i', 'n'],
      choices: ['[ch] [i] [n]', '[sh] [i] [n]', '[ch] [a] [n]'], answer: 0,
      guidedChoices: ['[ch] [i] [n]', '[sh] [i] [n]'], guidedAnswer: 0,
      visualCue: 'Two letters can make one sound.',
      guidedHint: 'Listen to the first sound in chair. Look for one tile with both letters.',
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
