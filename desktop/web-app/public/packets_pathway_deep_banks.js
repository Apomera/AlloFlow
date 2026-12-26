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
      microLesson: {
        ruleTitle: cfg.ruleTitle,
        ruleBody: cfg.ruleBody,
        workedExamples: cfg.workedExamples || [{ word: cfg.targetWord || cfg.correct, breakdown: cfg.visualCue, cue: cfg.guidedHint }],
        checkPrompt: cfg.checkPrompt || ('Try one more: ' + cfg.prompt),
        checkStimulus: cfg.checkStimulus || cfg.stimulus,
        checkChoices: [cfg.correct, cfg.distractors[1] || cfg.distractors[0]],
        checkAnswer: 0,
      },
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
    ['pa_rhyme_cat', 'rhyme', 'Which word rhymes with CAT?', 'cat', 'hat', ['cup', 'dog', 'sun'], 'c-AT / h-AT', 'Listen to the ending chunk: -at.'],
    ['pa_rhyme_bug', 'rhyme', 'Which word rhymes with BUG?', 'bug', 'rug', ['bag', 'bat', 'top'], 'b-UG / r-UG', 'Both words end with the -ug sound.'],
    ['pa_rhyme_hop', 'rhyme', 'Which word rhymes with HOP?', 'hop', 'mop', ['hat', 'pin', 'cup'], 'h-OP / m-OP', 'Listen for the shared -op ending.'],
    ['pa_rhyme_pen', 'rhyme', 'Which word rhymes with PEN?', 'pen', 'ten', ['pan', 'pig', 'dot'], 'p-EN / t-EN', 'Both words end in -en.'],
    ['pa_rhyme_fin', 'rhyme', 'Which word rhymes with FIN?', 'fin', 'pin', ['fan', 'fun', 'fox'], 'f-IN / p-IN', 'Listen to the -in ending sound.'],
    ['pa_rhyme_log', 'rhyme', 'Which word rhymes with LOG?', 'log', 'fog', ['leg', 'lid', 'lap'], 'l-OG / f-OG', 'Both words finish with -og.'],
    ['pa_init_sun', 'initial_sound', 'Which word begins with the same /s/ sound as SUN?', 'sun', 'sock', ['mop', 'hat', 'cup'], '/s/ — sun, sock', 'Stretch the first sound: sss-un, sss-ock.'],
    ['pa_init_map', 'initial_sound', 'Which word begins with the same /m/ sound as MAP?', 'map', 'moon', ['net', 'pan', 'sun'], '/m/ — map, moon', 'Close your lips for the humming /m/ sound.'],
    ['pa_init_fish', 'initial_sound', 'Which word begins with the same /f/ sound as FISH?', 'fish', 'fan', ['van', 'pan', 'sun'], '/f/ — fish, fan', 'Top teeth touch bottom lip quietly for /f/.'],
    ['pa_init_dog', 'initial_sound', 'Which word begins with the same /d/ sound as DOG?', 'dog', 'duck', ['bug', 'top', 'pig'], '/d/ — dog, duck', 'Listen to the quick first /d/ tap.'],
    ['pa_init_bat', 'initial_sound', 'Which word begins with the same /b/ sound as BAT?', 'bat', 'bus', ['pan', 'dog', 'mat'], '/b/ — bat, bus', 'Both words pop open with a voiced /b/.'],
    ['pa_init_top', 'initial_sound', 'Which word begins with the same /t/ sound as TOP?', 'top', 'tent', ['dog', 'pen', 'cup'], '/t/ — top, tent', 'Notice the crisp quiet /t/ at the start.'],
    ['pa_syl_apple', 'syllable_count', 'Clap the beats in APPLE. How many beats?', 'ap · ple', '2 beats', ['1 beat', '3 beats', '4 beats'], 'ap - ple (2)', 'Clap once for each vowel beat: ap-ple.'],
    ['pa_syl_sun', 'syllable_count', 'Clap the beats in SUN. How many beats?', 'sun', '1 beat', ['2 beats', '3 beats', '4 beats'], 'sun (1)', 'One chin drop means 1 syllable.'],
    ['pa_syl_banana', 'syllable_count', 'Clap the beats in BANANA. How many beats?', 'ba · na · na', '3 beats', ['1 beat', '2 beats', '4 beats'], 'ba - na - na (3)', 'Count each beat: ba (1) na (2) na (3).'],
    ['pa_syl_rabbit', 'syllable_count', 'Clap the beats in RABBIT. How many beats?', 'rab · bit', '2 beats', ['1 beat', '3 beats', '4 beats'], 'rab - bit (2)', 'Feel your chin drop twice: rab-bit.'],
    ['pa_blend_sat', 'oral_blend', 'Blend these parts smoothly: /s/ + /at/.', '/s/ ... /at/', 'sat', ['sit', 'mat', 'sad'], '/s/ + /at/ = sat', 'Slide /s/ straight into /at/.'],
    ['pa_blend_pig', 'oral_blend', 'Blend these parts smoothly: /p/ + /ig/.', '/p/ ... /ig/', 'pig', ['peg', 'big', 'pin'], '/p/ + /ig/ = pig', 'Start with /p/ and add /ig/.'],
  ];

  // 16 Step 2 Phoneme Blending & Final-Sound Isolation items
  var STEP2_PA_ROWS = [
    ['s2_blend_map', 'phoneme_blend', 'Blend all 3 sounds: /m/ /a/ /p/.', '/m/ - /a/ - /p/', 'map', ['mop', 'mat', 'nap'], 'm · a · p -> map', 'Connect each sound without stopping: mmm-aaa-p.'],
    ['s2_blend_sit', 'phoneme_blend', 'Blend all 3 sounds: /s/ /i/ /t/.', '/s/ - /i/ - /t/', 'sit', ['sat', 'set', 'sip'], 's · i · t -> sit', 'Short /i/ sits in the middle: sss-iii-t.'],
    ['s2_blend_dog', 'phoneme_blend', 'Blend all 3 sounds: /d/ /o/ /g/.', '/d/ - /o/ - /g/', 'dog', ['dug', 'dig', 'dot'], 'd · o · g -> dog', 'Listen to open short /o/ in the middle.'],
    ['s2_blend_sun', 'phoneme_blend', 'Blend all 3 sounds: /s/ /u/ /n/.', '/s/ - /u/ - /n/', 'sun', ['son', 'run', 'sub'], 's · u · n -> sun', 'Short /u/ as in up connects /s/ and /n/.'],
    ['s2_blend_bed', 'phoneme_blend', 'Blend all 3 sounds: /b/ /e/ /d/.', '/b/ - /e/ - /d/', 'bed', ['bad', 'bid', 'bet'], 'b · e · d -> bed', 'Listen carefully to short /e/ as in egg.'],
    ['s2_blend_fin', 'phoneme_blend', 'Blend all 3 sounds: /f/ /i/ /n/.', '/f/ - /i/ - /n/', 'fin', ['fan', 'fun', 'fit'], 'f · i · n -> fin', 'Keep /f/ flowing into short /i/ then /n/.'],
    ['s2_blend_cup', 'phoneme_blend', 'Blend all 3 sounds: /k/ /u/ /p/.', '/k/ - /u/ - /p/', 'cup', ['cap', 'cop', 'cub'], 'c · u · p -> cup', 'Short /u/ plus final /p/ makes cup.'],
    ['s2_blend_net', 'phoneme_blend', 'Blend all 3 sounds: /n/ /e/ /t/.', '/n/ - /e/ - /t/', 'net', ['not', 'nut', 'met'], 'n · e · t -> net', 'Start with /n/, then short /e/, then /t/.'],
    ['s2_end_bus', 'final_sound', 'What is the LAST sound you hear in BUS?', 'bus', '/s/', ['/b/', '/u/', '/t/'], 'b - u - [s]', 'Stretch the very end of the word: busss.'],
    ['s2_end_ham', 'final_sound', 'What is the LAST sound you hear in HAM?', 'ham', '/m/', ['/h/', '/a/', '/n/'], 'h - a - [m]', 'Your lips close at the end for /m/.'],
    ['s2_end_lid', 'final_sound', 'What is the LAST sound you hear in LID?', 'lid', '/d/', ['/l/', '/i/', '/t/'], 'l - i - [d]', 'Listen to the final voiced /d/ sound.'],
    ['s2_end_rug', 'final_sound', 'What is the LAST sound you hear in RUG?', 'rug', '/g/', ['/r/', '/u/', '/k/'], 'r - u - [g]', 'The word ends with voiced /g/ in the back of the throat.'],
    ['s2_mid_cat', 'medial_vowel', 'What MIDDLE vowel sound do you hear in CAT?', 'cat', 'short /a/', ['short /e/', 'short /i/', 'short /o/'], 'c - [a] - t', 'Stretch the middle: c-aaaa-t.'],
    ['s2_mid_pig', 'medial_vowel', 'What MIDDLE vowel sound do you hear in PIG?', 'pig', 'short /i/', ['short /a/', 'short /e/', 'short /u/'], 'p - [i] - g', 'Stretch the middle: p-iiii-g.'],
    ['s2_mid_pot', 'medial_vowel', 'What MIDDLE vowel sound do you hear in POT?', 'pot', 'short /o/', ['short /a/', 'short /u/', 'short /i/'], 'p - [o] - t', 'Open your mouth round for short /o/.'],
    ['s2_mid_tub', 'medial_vowel', 'What MIDDLE vowel sound do you hear in TUB?', 'tub', 'short /u/', ['short /o/', 'short /a/', 'short /e/'], 't - [u] - b', 'Relax your jaw for short /u/ as in up.'],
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
        visualCue: letter.toUpperCase() + ' / ' + letter + ' -> ' + anchorWord,
        guidedHint: 'Say ' + anchorWord + ' slowly and listen to the letter sound ' + soundLabel + '.',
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
        visualCue: word.replace(heart, '[' + heart + ']') + '  (tricky part: ' + heart + ')',
        guidedHint: r[5],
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
    [2, 'plump', 'We picked PLUMP berries from the bush.', 'round and full', ['flat and dry', 'tiny and sour', 'sharp and hard'], 'Ripe berries are round and full of juice.'],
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
    [3, 'prank', 'Putting a rubber spider on the desk was a silly PRANK.', 'a playful trick', ['a math test', 'a library book', 'a fire drill'], 'A fake spider is a playful trick.'],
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
    return {
      id: cfg.id,
      source: 'deep_tactile',
      itemType: 'word_chain_swap',
      step: cfg.step,
      strand: 'phonics',
      skillCode: cfg.skillCode,
      skillName: cfg.skillName,
      targetWord: cfg.chain[cfg.chain.length - 1].word,
      prompt: cfg.prompt,
      stimulus: cfg.chain[0].word + ' -> ... -> ' + cfg.chain[cfg.chain.length - 1].word,
      chain: cfg.chain, // [{ word, clue, targetWord, options: [str...] }]
      choices: [cfg.chain[cfg.chain.length - 1].word, 'other'],
      answer: 0,
      guidedChoices: [cfg.chain[cfg.chain.length - 1].word, 'other'],
      guidedAnswer: 0,
      visualCue: cfg.chain.map(function (c) { return c.word; }).join(' -> '),
      guidedHint: cfg.guidedHint,
      microLesson: {
        ruleTitle: 'Change One Sound at a Time',
        ruleBody: cfg.guidedHint,
        workedExamples: [{ word: cfg.chain[0].word, breakdown: cfg.chain.map(function (c) { return c.word; }).join(' -> '), cue: 'Only one sound shifts at each rung.' }],
        checkPrompt: 'If you change the first letter of ' + cfg.chain[0].word.toUpperCase() + ' as shown, which word is next?',
        checkStimulus: cfg.chain[0].clue,
        checkChoices: [cfg.chain[0].targetWord, cfg.chain[0].options.find(function (o) { return o !== cfg.chain[0].targetWord; }) || 'other'],
        checkAnswer: 0,
      },
    };
  }

  var WORD_CHAIN_ITEMS = [
    wordChainItem({
      id: 'tac_chain_s3_cvc', step: 3, skillCode: 'chain_cvc_short', skillName: 'CVC Word Chain',
      prompt: 'Climb the 3-step word chain! Change one sound on each rung.',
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
      guidedHint: 'Listen closely to the middle vowel or ending consonant on each step.',
      chain: [
        { word: 'pin', clue: 'Change short /i/ in PIN to short /a/.', targetWord: 'pan', options: ['pan', 'pen', 'pun', 'pat'] },
        { word: 'pan', clue: 'Change short /a/ in PAN to short /u/.', targetWord: 'pun', options: ['pun', 'pen', 'pin', 'fun'] },
        { word: 'pun', clue: 'Change /p/ at the start of PUN to /b/.', targetWord: 'bun', options: ['bun', 'bug', 'bus', 'sun'] },
      ],
    }),
    wordChainItem({
      id: 'tac_chain_s4_digraph', step: 4, skillCode: 'chain_digraphs', skillName: 'Digraph Word Chain',
      prompt: 'Climb the digraph word ladder from SHIP to CHIN.',
      guidedHint: 'Keep digraph teams (sh, ch) glued together as one single sound.',
      chain: [
        { word: 'ship', clue: 'Change short /i/ in SHIP to short /o/.', targetWord: 'shop', options: ['shop', 'shut', 'shed', 'chip'] },
        { word: 'shop', clue: 'Change /sh/ at the start of SHOP to /ch/.', targetWord: 'chop', options: ['chop', 'chip', 'chat', 'stop'] },
        { word: 'chop', clue: 'Change /o/ and /p/ to make CHIN? First change /o/ to /i/: CHIP.', targetWord: 'chip', options: ['chip', 'chap', 'chat', 'shin'] },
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
      prompt: 'Build the blend ladder from PLAN to SLIP.',
      guidedHint: 'Say BOTH consonants inside each blend: pl, cl, sl.',
      chain: [
        { word: 'plan', clue: 'Change ending /n/ in PLAN to /p/ -> wait, change pl- to cl- and /n/ to /p/: CLAP (step 1: PLAN -> CLAN).', targetWord: 'clan', options: ['clan', 'clap', 'plan', 'slam'] },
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
      prompt: 'Climb the oi ladder from COIN to SOIL.',
      guidedHint: 'Team oi stays inside the middle of the word saying /oy/.',
      chain: [
        { word: 'coin', clue: 'Change /k/ at the start of COIN to /j/.', targetWord: 'join', options: ['join', 'joy', 'joint', 'boil'] },
        { word: 'join', clue: 'Change ending /n/ in JOIN to /l/ and start to /b/: first change /j/ to /b/ -> wait, swap /n/ to /l/ -> JOIL? Better: BOIL -> COIL -> SOIL! Let us step COIN -> COIL.', targetWord: 'coil', options: ['coil', 'cool', 'call', 'coal'] },
        { word: 'coil', clue: 'Change /k/ at the start of COIL to /s/.', targetWord: 'soil', options: ['soil', 'sail', 'spoil', 'boil'] },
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
  // Clean rung-2 clue on tac_chain_s8_diphthong so it is crisp for kids
  WORD_CHAIN_ITEMS[8].chain[0] = { word: 'boil', clue: 'Change /b/ at the start of BOIL to /k/ (spelled c).', targetWord: 'coil', options: ['coil', 'cool', 'coin', 'coal'] };
  WORD_CHAIN_ITEMS[8].chain[1] = { word: 'coil', clue: 'Change /k/ at the start of COIL to /s/.', targetWord: 'soil', options: ['soil', 'sail', 'spoil', 'foil'] };
  WORD_CHAIN_ITEMS[8].chain[2] = { word: 'soil', clue: 'Change /s/ at the start of SOIL to /f/.', targetWord: 'foil', options: ['foil', 'fall', 'fail', 'boil'] };
  WORD_CHAIN_ITEMS[8].prompt = 'Climb the oi ladder from BOIL to FOIL.';
  WORD_CHAIN_ITEMS[8].stimulus = 'boil -> ... -> foil';
  WORD_CHAIN_ITEMS[8].targetWord = 'foil';
  // Also make tac_chain_s4_digraph & tac_chain_s5_blends rung clues ultra-clean
  WORD_CHAIN_ITEMS[2].chain[2] = { word: 'chop', clue: 'Change short /o/ in CHOP to short /i/.', targetWord: 'chip', options: ['chip', 'chap', 'chat', 'shin'] };
  WORD_CHAIN_ITEMS[2].prompt = 'Climb the digraph word ladder from SHIP to CHIP.';
  WORD_CHAIN_ITEMS[2].stimulus = 'ship -> ... -> chip';
  WORD_CHAIN_ITEMS[2].targetWord = 'chip';
  WORD_CHAIN_ITEMS[4].chain[0] = { word: 'plan', clue: 'Change blend /pl/ at the start of PLAN to /cl/.', targetWord: 'clan', options: ['clan', 'clap', 'slam', 'glad'] };
  WORD_CHAIN_ITEMS[4].prompt = 'Build the blend ladder from PLAN to CLIP.';
  WORD_CHAIN_ITEMS[4].stimulus = 'plan -> ... -> clip';
  WORD_CHAIN_ITEMS[4].targetWord = 'clip';

  // 10 Sentence Cloze Builder items (Steps 3-10)
  var SENTENCE_CLOZE_ROWS = [
    [3, 'cloze_s3_pan', 'comprehension', 'We cooked warm pancakes in a flat ', ' on the stove.', 'pan', ['pin', 'pen', 'pun'], 'Check the short /a/ sound in pan.'],
    [4, 'cloze_s4_shell', 'comprehension', 'Maya found a pink sea ', ' near the wet sand.', 'shell', ['ship', 'shut', 'chin'], 'Digraph sh plus -ell spells shell.'],
    [5, 'cloze_s5_plant', 'comprehension', 'Water the small green ', ' so its leaves stay healthy.', 'plant', ['plan', 'plank', 'plate'], 'Both blends pl- and -nt fit the garden clue.'],
    [6, 'cloze_s6_glide', 'comprehension', 'Sea gulls ', ' smoothly over the waves without flapping.', 'glide', ['glad', 'glid', 'grid'], 'Silent e gives long /i/ in glide.'],
    [7, 'cloze_s7_coast', 'comprehension', 'Lighthouses guide boats along the rocky ', ' at night.', 'coast', ['cost', 'coat', 'cast'], 'Vowel team oa says long /o/ in coast.'],
    [8, 'cloze_s8_bridge', 'comprehension', 'Buses cross the tall steel ', ' over the harbor.', 'bridge', ['bright', 'brim', 'bring'], 'Trigraph -dge follows short /i/ in bridge.'],
    [9, 'cloze_s9_predict', 'vocabulary', 'Weather radars help forecasters ', ' tomorrow morning snow.', 'predict', ['prevent', 'protect', 'pretend'], 'Pre- (before) + dict (say) fits forecasting.'],
    [9, 'cloze_s9_rebuild', 'structural', 'Volunteers helped ', ' the wooden boardwalk after the tide.', 'rebuild', ['remove', 'remain', 'report'], 'Re- (again) + build means build again.'],
    [10, 'cloze_s10_evidence', 'comprehension', 'Strong reports cite clear ', ' directly from the experiment.', 'evidence', ['evening', 'envelope', 'elevator'], 'Root vid (see) = facts you can see and verify.'],
    [10, 'cloze_s10_contrast', 'vocabulary', 'The chart helps readers ', ' winter rainfall with summer rainfall.', 'contrast', ['construct', 'contain', 'contact'], 'Contrast means comparing how two things differ.'],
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
        visualCue: r[3] + '[' + r[5] + ']' + r[4],
        guidedHint: r[7],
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
      visualCue: '/m/: moon, map  |  /s/: sun, sock',
      guidedHint: 'Say the very first sound slowly: mmm-oon vs sss-un.',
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
      visualCue: '-at: hat, mat  |  -op: mop, top',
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
      stimulus: 'at',
      boxes: ['a', 't'],
      tileTray: ['a', 't', 's', 'm'],
      guidedTiles: ['a', 't', 's'],
      choices: ['a · t', 't · a'],
      answer: 0,
      guidedChoices: ['a · t', 't · a'],
      guidedAnswer: 0,
      visualCue: '[a] [t]',
      guidedHint: 'First sound is short /a/, second sound is /t/.',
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
      stimulus: 'sun',
      boxes: ['s', 'u', 'n'],
      tileTray: ['s', 'u', 'n', 'm', 'a'],
      guidedTiles: ['s', 'u', 'n', 'a'],
      choices: ['s · u · n', 's · a · n'],
      answer: 0,
      guidedChoices: ['s · u · n', 's · a · n'],
      guidedAnswer: 0,
      visualCue: '[s] [u] [n]',
      guidedHint: 'Stretch SUN slowly: /s/ — /u/ — /n/.',
      microLesson: {
        ruleTitle: 'One Sound Per Box',
        ruleBody: 'Stretch the word into 3 sounds: /s/ in Box 1, short /u/ in Box 2, /n/ in Box 3.',
        workedExamples: [{ word: 'sun', breakdown: '[s] [u] [n]', cue: '3 boxes for 3 sounds.' }],
        checkPrompt: 'Which tile goes in the middle box of SUN?',
        checkStimulus: '[s] [?] [n]',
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

  function generateFromGrammarBank(grammarBank, step, options) {
    var opts = options || {};
    var s = Math.round(Number(step) || 9);
    if (!grammarBank || !Array.isArray(grammarBank.UNITS) || s < 7 || s > 10) return [];
    var zoneWant = s <= 8 ? 'bridge' : (s === 9 ? 'builder' : 'advanced');
    var units = grammarBank.UNITS.filter(function (u) {
      return u && (u.zone === zoneWant || (s === 10 && u.zone === 'stretch'));
    });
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
              visualCue: (it.sentenceBefore || '') + '[' + right + ']' + (it.sentenceAfter || ''),
              guidedHint: it.anchorCue || u.ruleSummary || 'Read the whole sentence aloud to check clarity.',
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
              visualCue: it.segments[idx] + ' -> ' + fixRight,
              guidedHint: it.anchorCue || u.ruleSummary || 'Check tense, agreement, and modifier form.',
              ruleTitle: it.ruleTitle || 'Repair Sentence Clarity',
              ruleBody: it.ruleBody || u.ruleSummary || 'Choose the form that matches the sentence.',
            }));
          }
        }
      });
    });

    var limit = Math.max(1, Math.min(80, Number(opts.limit) || 18));
    return shuffle(raw, String(opts.seed || 'gram') + ':s' + s).slice(0, limit);
  }

  function generateFromCompBank(compBank, step, options) {
    var opts = options || {};
    var s = Math.round(Number(step) || 9);
    if (!compBank || !Array.isArray(compBank.PASSAGES) || s < 8 || s > 10) return [];
    var zoneWant = s === 8 ? 'hilo' : (s === 9 ? 'ms' : 'hs');
    var passages = compBank.PASSAGES.filter(function (p) { return p && p.zone === zoneWant; });
    if (!passages.length) passages = compBank.PASSAGES;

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

    var limit = Math.max(1, Math.min(60, Number(opts.limit) || 12));
    return shuffle(raw, String(opts.seed || 'comp') + ':s' + s).slice(0, limit);
  }

  var STEP_1_2_AUDIO_FIRST = buildStep1And2AudioFirst();
  var FLUENCY_ITEMS = buildFluencyItems();
  var VOCAB_ITEMS = buildVocabItems();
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

  function getDeepItemsForStep(step, options) {
    var opts = options || {};
    var s = Math.round(Number(step) || 1);
    var out = getReadingPairs(s);
    if (s <= 2) {
      STEP_1_2_AUDIO_FIRST.forEach(function (it) { if (it.step === s) out.push(it); });
    }
    FLUENCY_ITEMS.forEach(function (it) { if (it.step === s) out.push(it); });
    VOCAB_ITEMS.forEach(function (it) { if (it.step === s) out.push(it); });
    EXTRA_TACTILE_ITEMS.forEach(function (it) { if (it.step === s) out.push(it); });
    if (opts.grammarBank && s >= 7) {
      generateFromGrammarBank(opts.grammarBank, s, { seed: opts.seed, limit: opts.grammarLimit || 18 }).forEach(function (it) { out.push(it); });
    }
    if (opts.compBank && s >= 8) {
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
    WORD_CHAIN_ITEMS: WORD_CHAIN_ITEMS,
    SENTENCE_CLOZE_ITEMS: SENTENCE_CLOZE_ITEMS,
    EXTRA_TACTILE_ITEMS: EXTRA_TACTILE_ITEMS,
    EXTRA_CAPSTONES: EXTRA_CAPSTONES,
    getDeepItemsForStep: getDeepItemsForStep,
    getReadingPairs: getReadingPairs,
    getExtraCapstonesForStep: getExtraCapstonesForStep,
    generateFromGrammarBank: generateFromGrammarBank,
    generateFromCompBank: generateFromCompBank,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AlloReadingPathwayDeepBanks = api;
}(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this)));
