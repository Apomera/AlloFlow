// Deterministic L1-to-English contrastive phonology helper for AlloFlow Packets.
// Runs locally with zero network calls, zero AI, and zero student-facing labels.
// Teacher-side instructional and interpretive lens only: describes documented
// cross-linguistic sound patterns without diagnosing or judging students.
//
// Sources:
// - American Speech-Language-Hearing Association (ASHA), Phonemic Inventories
//   and Cultural and Linguistic Information Across Languages.
// - Swan, M., & Smith, B. (2001). Learner English (2nd ed.). Cambridge University Press.
// - Helman, L. A. (2004). Building on the sound system of Spanish: Insights from
//   the alphabetic spellings of English-language learners. The Reading Teacher, 57(5).
// - Linan-Thompson, S., & Vaughn, S. (2007). Research-Based Methods of Reading
//   Instruction for English Language Learners, Grades K-4. ASCD.
(function (root) {
  'use strict';

  var GUARDRAIL = 'Cross-linguistic transfer is an expected part of learning a new language, not a sign of a reading disability. Dialect and prior schooling vary widely across speakers. Use this as an instructional lens alongside other classroom evidence, never as a diagnosis.';

  var WORD_SOUNDS_ACTS = {
    rhyming: true,
    syllable_counting: true,
    syllable_blending: true,
    word_families: true,
    isolation: true,
    sound_sort: true,
    blending: true,
    segmentation: true,
    counting: true,
    manipulation: true,
    mapping: true,
    missing_letter: true,
    orthography: true,
    word_scramble: true,
    spelling_bee: true,
    decoding: true,
    read_sentence: true,
    sentence_match: true,
    read_passage: true,
    sound_check: true,
    phonemic_awareness: true,
  };

  var LANGUAGES = [
    {
      code: 'es',
      name: 'Spanish',
      nativeName: 'Espa\u00f1ol',
      summary: 'Spanish has a five-vowel system without English tense/lax pairs like /ee/ vs. /i/, and several English consonants (/v/, /z/, /sh/, /th/, /dh/) or word-initial s-clusters behave differently or do not contrast in Spanish.',
      sources: [
        'ASHA Phonemic Inventories: Spanish',
        'Helman (2004), The Reading Teacher, 57(5)',
        'Swan & Smith (2001), Learner English',
      ],
      patterns: [
        {
          id: 'es-ee-i',
          label: 'Short /i/ vs. long /ee/',
          examplePair: 'ship / sheep',
          makerSound: 'i',
          makerPosition: 'any',
          sounds: ['i', 'ee'],
          targetTokens: ['i', 'ee'],
          wordRegex: /\b[a-z]*(?:i[bcdfghjklmnpqrstvwxz]|ee|ea)[a-z]*\b/i,
          confusionPairs: [['i', 'ee'], ['ee', 'i'], ['i', 'e']],
          note: 'Spanish has /i/ (like English "ee") but no separate lax short /i/ (as in "ship"), so these two vowels frequently overlap.',
        },
        {
          id: 'es-v-b',
          label: '/v/ and /b/ contrast',
          examplePair: 'vat / bat',
          makerSound: 'v',
          makerPosition: 'any',
          sounds: ['v'],
          targetTokens: ['v'],
          wordRegex: /v/i,
          confusionPairs: [['v', 'b'], ['b', 'v']],
          note: 'In Spanish, "b" and "v" represent the same phoneme, so distinguishing English /v/ from /b/ often takes explicit practice.',
        },
        {
          id: 'es-sh-ch',
          label: '/sh/ and /ch/ contrast',
          examplePair: 'ship / chip',
          makerSound: 'sh',
          makerPosition: 'any',
          sounds: ['sh'],
          targetTokens: ['sh'],
          wordRegex: /sh/i,
          confusionPairs: [['sh', 'ch'], ['ch', 'sh']],
          note: 'Most Spanish varieties do not contrast /sh/ with /ch/, so students may substitute one for the other.',
        },
        {
          id: 'es-th-dh',
          label: 'Interdental /th/ and /dh/',
          examplePair: 'thin / this',
          makerSound: 'th',
          makerPosition: 'any',
          sounds: ['th', 'dh'],
          targetTokens: ['th', 'dh'],
          wordRegex: /th/i,
          confusionPairs: [['th', 't'], ['th', 's'], ['th', 'd'], ['dh', 'd'], ['dh', 't']],
          note: 'English voiceless /th/ and voiced /dh/ do not map directly onto Latin American Spanish consonants and may be heard as /t/, /d/, or /s/.',
        },
        {
          id: 'es-z-s',
          label: 'Voiced /z/ vs. /s/',
          examplePair: 'zip / sip',
          makerSound: 'z',
          makerPosition: 'any',
          sounds: ['z'],
          targetTokens: ['z'],
          wordRegex: /z/i,
          confusionPairs: [['z', 's']],
          note: 'Spanish does not use /z/ as a separate phoneme from /s/, so English /z/ is often devoiced to /s/.',
        },
        {
          id: 'es-s-clusters',
          label: 'Initial s-clusters (sp-, st-, sk-)',
          examplePair: 'stop / spin',
          makerSound: 's',
          makerPosition: 'first',
          makerShape: 'CCVC',
          sounds: ['s'],
          targetTokens: ['s', 'sp', 'st', 'sk', 'sm', 'sn', 'sl', 'sw'],
          wordRegex: /^s[ptkmnlw]/i,
          confusionPairs: [['st', 'est'], ['sp', 'esp'], ['sk', 'esk']],
          note: 'Spanish words do not begin with s + consonant clusters (compare "escuela" / "school"), so students may add a leading vowel or simplify the blend.',
        },
      ],
    },
    {
      code: 'ar',
      name: 'Arabic',
      nativeName: '\u0627\u0644\u0639\u0631\u0628\u064a\u0629',
      summary: 'Arabic does not contrast /p/ vs. /b/ or /v/ vs. /f/, has a smaller vowel inventory than English, and restricts consonant clusters at word boundaries.',
      sources: [
        'ASHA Phonemic Inventories: Arabic',
        'Swan & Smith (2001), Learner English',
      ],
      patterns: [
        {
          id: 'ar-p-b',
          label: '/p/ and /b/ contrast',
          examplePair: 'pat / bat',
          makerSound: 'p',
          makerPosition: 'any',
          sounds: ['p'],
          targetTokens: ['p'],
          wordRegex: /p/i,
          confusionPairs: [['p', 'b']],
          note: 'Standard Arabic has /b/ but no voiceless /p/ phoneme, so /p/ is frequently heard or spelled as /b/.',
        },
        {
          id: 'ar-v-f',
          label: '/v/ and /f/ contrast',
          examplePair: 'van / fan',
          makerSound: 'v',
          makerPosition: 'any',
          sounds: ['v'],
          targetTokens: ['v'],
          wordRegex: /v/i,
          confusionPairs: [['v', 'f']],
          note: 'Arabic has /f/ but no native /v/ phoneme, so English /v/ is often mapped to /f/.',
        },
        {
          id: 'ar-i-e',
          label: 'Short /i/ vs. short /e/',
          examplePair: 'pin / pen',
          makerSound: 'i',
          makerPosition: 'middle',
          sounds: ['i', 'e'],
          targetTokens: ['i', 'e'],
          wordRegex: /^[bcdfghjklmnpqrstvwxz]+[ie][bcdfghjklmnpqrstvwxz]+$/i,
          confusionPairs: [['i', 'e'], ['e', 'i']],
          note: 'Arabic distinguishes three core vowel qualities (with length), making English short vowel pairs like /i/ and /e/ closely overlapping.',
        },
        {
          id: 'ar-ng',
          label: 'Final /ng/ sound',
          examplePair: 'ring / sing',
          makerSound: 'ng',
          makerPosition: 'last',
          sounds: ['ng'],
          targetTokens: ['ng'],
          wordRegex: /ng\b/i,
          confusionPairs: [['ng', 'n'], ['ng', 'nk']],
          note: 'In Arabic, /ng/ occurs as a positional variant before velars rather than a standalone final phoneme.',
        },
        {
          id: 'ar-clusters',
          label: 'Consonant blends (CCVC / CVCC)',
          examplePair: 'fast / frog',
          makerSound: '',
          makerPosition: 'any',
          makerShape: 'CVCC',
          sounds: [],
          targetTokens: [],
          wordRegex: /(?:^[bcdfghjklmnpqrstvwxz]{2,}[aeiou]|[aeiou][bcdfghjklmnpqrstvwxz]{2,}$)/i,
          confusionPairs: [],
          note: 'Arabic restricts multi-consonant clusters at the start or end of syllables, so students may insert a vowel or drop a consonant in English blends.',
        },
      ],
    },
    {
      code: 'so',
      name: 'Somali',
      nativeName: 'Soomaali',
      summary: 'Somali does not have native /p/, /v/, /z/, /th/, or /dh/ phonemes, and /ch/ vs. /sh/ contrasts can also be unfamiliar in English.',
      sources: [
        'ASHA Phonemic Inventories: Somali',
        'Saeed (1999), Somali Reference Grammar',
      ],
      patterns: [
        {
          id: 'so-p-b',
          label: '/p/ and /b/ contrast',
          examplePair: 'pat / bat',
          makerSound: 'p',
          makerPosition: 'any',
          sounds: ['p'],
          targetTokens: ['p'],
          wordRegex: /p/i,
          confusionPairs: [['p', 'b']],
          note: 'Somali has /b/ but no /p/ phoneme, so English /p/ is commonly mapped to /b/.',
        },
        {
          id: 'so-v-f',
          label: '/v/ and /f/ contrast',
          examplePair: 'van / fan',
          makerSound: 'v',
          makerPosition: 'any',
          sounds: ['v'],
          targetTokens: ['v'],
          wordRegex: /v/i,
          confusionPairs: [['v', 'f'], ['v', 'b']],
          note: 'Somali has /f/ and /b/ but no /v/ phoneme.',
        },
        {
          id: 'so-th-dh',
          label: 'Interdental /th/ and /dh/',
          examplePair: 'thin / this',
          makerSound: 'th',
          makerPosition: 'any',
          sounds: ['th', 'dh'],
          targetTokens: ['th', 'dh'],
          wordRegex: /th/i,
          confusionPairs: [['th', 't'], ['th', 's'], ['dh', 'd']],
          note: 'English interdental /th/ and /dh/ are not part of the Somali consonant inventory (Somali "dh" is a retroflex stop, not English /dh/).',
        },
        {
          id: 'so-z-s',
          label: 'Voiced /z/ vs. /s/',
          examplePair: 'zip / sip',
          makerSound: 'z',
          makerPosition: 'any',
          sounds: ['z'],
          targetTokens: ['z'],
          wordRegex: /z/i,
          confusionPairs: [['z', 's']],
          note: 'Somali does not have a native /z/ phoneme, so English /z/ is often realized as /s/.',
        },
        {
          id: 'so-ch-sh',
          label: '/ch/ and /sh/ contrast',
          examplePair: 'chip / ship',
          makerSound: 'ch',
          makerPosition: 'any',
          sounds: ['ch'],
          targetTokens: ['ch'],
          wordRegex: /ch/i,
          confusionPairs: [['ch', 'sh'], ['sh', 'ch']],
          note: 'Somali has /sh/ (and /j/) but no voiceless /ch/ phoneme, so /ch/ may be mapped to /sh/ or /j/.',
        },
      ],
    },
    {
      code: 'vi',
      name: 'Vietnamese',
      nativeName: 'Ti\u1ebfng Vi\u1ec7t',
      summary: 'Vietnamese syllables do not allow consonant clusters and restrict final consonants to nasals and unreleased stops (/p, t, k, m, n, ng/), making English final fricatives, final clusters, and /th/ key focus areas.',
      sources: [
        'ASHA Phonemic Inventories: Vietnamese',
        'Swan & Smith (2001), Learner English',
        'Tang (2007), Cross-Linguistic Analysis of Vietnamese and English',
      ],
      patterns: [
        {
          id: 'vi-final-clusters',
          label: 'Final consonant clusters (CVCC)',
          examplePair: 'fast / lamp',
          makerSound: '',
          makerPosition: 'last',
          makerShape: 'CVCC',
          sounds: [],
          targetTokens: [],
          wordRegex: /[aeiou][bcdfghjklmnpqrstvwxz]{2,}$/i,
          confusionPairs: [],
          note: 'Vietnamese syllables end in at most one consonant, so English final clusters (like -st, -nd, -mp) are often simplified.',
        },
        {
          id: 'vi-final-fricatives',
          label: 'Final /s/, /z/, /sh/, /ch/, /f/, /v/',
          examplePair: 'bus / fish / buzz',
          makerSound: 's',
          makerPosition: 'last',
          sounds: ['s', 'z', 'sh', 'ch', 'f', 'v'],
          targetTokens: ['s', 'z', 'sh', 'ch', 'f', 'v'],
          wordRegex: /(?:s|z|sh|ch|f|ve?)$/i,
          confusionPairs: [['s', ''], ['z', ''], ['sh', 's'], ['ch', 't']],
          note: 'Vietnamese does not permit fricatives or affricates at the end of a syllable, so final /s/, /z/, /sh/, /ch/, /f/, or /v/ may be omitted or stopped.',
        },
        {
          id: 'vi-th-dh',
          label: 'Interdental /th/ and /dh/',
          examplePair: 'thin / this',
          makerSound: 'th',
          makerPosition: 'any',
          sounds: ['th', 'dh'],
          targetTokens: ['th', 'dh'],
          wordRegex: /th/i,
          confusionPairs: [['th', 't'], ['dh', 'd'], ['dh', 'z']],
          note: 'English interdental /th/ and /dh/ do not occur in Vietnamese (Vietnamese "th" is an aspirated /t/).',
        },
        {
          id: 'vi-initial-blends',
          label: 'Initial consonant blends (CCVC)',
          examplePair: 'stop / frog',
          makerSound: '',
          makerPosition: 'first',
          makerShape: 'CCVC',
          sounds: [],
          targetTokens: [],
          wordRegex: /^[bcdfghjklmnpqrstvwxz]{2,}[aeiou]/i,
          confusionPairs: [],
          note: 'Vietnamese does not use word-initial consonant clusters, so English blends like bl-, tr-, or st- may need explicit segmentation practice.',
        },
        {
          id: 'vi-sh-ch-j',
          label: '/sh/, /ch/, and /j/ contrasts',
          examplePair: 'ship / chip / jam',
          makerSound: 'j',
          makerPosition: 'any',
          sounds: ['j', 'ch', 'sh'],
          targetTokens: ['j', 'ch', 'sh'],
          wordRegex: /(?:^j|dge|ch|sh)/i,
          confusionPairs: [['j', 'ch'], ['j', 'z'], ['sh', 's']],
          note: 'English voiced /j/ and postalveolar /sh/ differ from Vietnamese dialectal realizations and benefit from targeted discrimination.',
        },
      ],
    },
    {
      code: 'ht',
      name: 'Haitian Creole',
      nativeName: 'Krey\u00f2l Ayisyen',
      summary: 'Haitian Creole has no interdental /th/ or /dh/, uses a different vowel space without English lax /i/ or /a/ ("cat"), and simplifies final /r/ and certain final clusters.',
      sources: [
        'ASHA Phonemic Inventories: Haitian Creole',
        'DeGraff (2007), Haitian Creole Phonology',
      ],
      patterns: [
        {
          id: 'ht-th-dh',
          label: 'Interdental /th/ and /dh/',
          examplePair: 'thin / this',
          makerSound: 'th',
          makerPosition: 'any',
          sounds: ['th', 'dh'],
          targetTokens: ['th', 'dh'],
          wordRegex: /th/i,
          confusionPairs: [['th', 't'], ['dh', 'd']],
          note: 'Haitian Creole does not have interdental /th/ or /dh/, so these sounds are frequently mapped to /t/ and /d/.',
        },
        {
          id: 'ht-ee-i',
          label: 'Short /i/ vs. long /ee/',
          examplePair: 'ship / sheep',
          makerSound: 'i',
          makerPosition: 'any',
          sounds: ['i', 'ee'],
          targetTokens: ['i', 'ee'],
          wordRegex: /\b[a-z]*(?:i[bcdfghjklmnpqrstvwxz]|ee|ea)[a-z]*\b/i,
          confusionPairs: [['i', 'ee'], ['ee', 'i']],
          note: 'Haitian Creole has tense /i/ (like English "ee") without a separate lax short /i/.',
        },
        {
          id: 'ht-short-a',
          label: 'Short /a/ (as in cat)',
          examplePair: 'cat / cap',
          makerSound: 'a',
          makerPosition: 'middle',
          sounds: ['a'],
          targetTokens: ['a'],
          wordRegex: /^[bcdfghjklmnpqrstvwxz]+a[bcdfghjklmnpqrstvwxz]+$/i,
          confusionPairs: [['a', 'o'], ['a', 'e']],
          note: 'English low-front /a/ ("cat") sits between Haitian Creole /a/ and /e/, so minimal pairs like "cat/cot" or "bat/bet" can overlap.',
        },
        {
          id: 'ht-r-controlled',
          label: 'Final and r-controlled /r/ (ar, er, or)',
          examplePair: 'car / her / fork',
          makerSound: 'ar',
          makerPosition: 'any',
          sounds: ['ar', 'er', 'ir', 'ur', 'or', 'r'],
          targetTokens: ['ar', 'er', 'ir', 'ur', 'or', 'r'],
          wordRegex: /[aeiou]r(?:[bcdfghjklmnpqrstvwxz]|$)/i,
          confusionPairs: [['r', 'w'], ['ar', 'a']],
          note: 'In Haitian Creole, /r/ does not typically appear at the end of a syllable, so English r-controlled vowels and final /r/ can be challenging.',
        },
        {
          id: 'ht-final-clusters',
          label: 'Final consonant clusters (CVCC)',
          examplePair: 'fast / hand',
          makerSound: '',
          makerPosition: 'last',
          makerShape: 'CVCC',
          sounds: [],
          targetTokens: [],
          wordRegex: /[aeiou][bcdfghjklmnpqrstvwxz]{2,}$/i,
          confusionPairs: [],
          note: 'Final consonant clusters are often simplified in Haitian Creole, so English CVCC endings may need explicit segmenting.',
        },
      ],
    },
    {
      code: 'pt',
      name: 'Portuguese (Brazil)',
      nativeName: 'Portugu\u00eas (Brasil)',
      summary: 'Brazilian Portuguese has no interdental /th/ or /dh/, contrasts /r/ and /h/ differently, vocalizes final /l/ toward /w/, and adds a brief vowel after final stops.',
      sources: [
        'ASHA Phonemic Inventories: Portuguese',
        'Swan & Smith (2001), Learner English',
      ],
      patterns: [
        {
          id: 'pt-th-dh',
          label: 'Interdental /th/ and /dh/',
          examplePair: 'thin / this',
          makerSound: 'th',
          makerPosition: 'any',
          sounds: ['th', 'dh'],
          targetTokens: ['th', 'dh'],
          wordRegex: /th/i,
          confusionPairs: [['th', 't'], ['th', 's'], ['dh', 'd'], ['dh', 'z']],
          note: 'Portuguese does not have interdental /th/ or /dh/, so they are often mapped to /t/, /d/, /s/, or /z/.',
        },
        {
          id: 'pt-h-r',
          label: 'Initial /h/ vs. /r/',
          examplePair: 'hat / rat',
          makerSound: 'h',
          makerPosition: 'first',
          sounds: ['h', 'r'],
          targetTokens: ['h', 'r'],
          wordRegex: /^[hr]/i,
          confusionPairs: [['h', 'r'], ['r', 'h']],
          note: 'In Brazilian Portuguese, word-initial "r" is pronounced much like English /h/, while letter "h" is silent, which can create /h/ vs. /r/ confusion.',
        },
        {
          id: 'pt-ee-i',
          label: 'Short /i/ vs. long /ee/',
          examplePair: 'ship / sheep',
          makerSound: 'i',
          makerPosition: 'any',
          sounds: ['i', 'ee'],
          targetTokens: ['i', 'ee'],
          wordRegex: /\b[a-z]*(?:i[bcdfghjklmnpqrstvwxz]|ee|ea)[a-z]*\b/i,
          confusionPairs: [['i', 'ee'], ['ee', 'i']],
          note: 'Portuguese has tense /i/ without a separate lax short /i/, so pairs like "ship" and "sheep" frequently overlap.',
        },
        {
          id: 'pt-final-l',
          label: 'Final /l/ sound',
          examplePair: 'ball / bell / pal',
          makerSound: 'l',
          makerPosition: 'last',
          sounds: ['l'],
          targetTokens: ['l'],
          wordRegex: /ll?$/i,
          confusionPairs: [['l', 'w'], ['l', 'oo']],
          note: 'In Brazilian Portuguese, syllable-final /l/ is vocalized toward /w/ (as in "Brasil"), so English final /l/ is often heard as a vowel or /w/.',
        },
        {
          id: 'pt-final-stops',
          label: 'Final stops (/p, b, t, d, k, g/)',
          examplePair: 'cat / map / dog',
          makerSound: 't',
          makerPosition: 'last',
          sounds: ['p', 'b', 't', 'd', 'k', 'g'],
          targetTokens: ['p', 'b', 't', 'd', 'k', 'g'],
          wordRegex: /[pbtdkg]$/i,
          confusionPairs: [],
          note: 'Brazilian Portuguese syllables rarely end in stop consonants, so learners may hear or add a short /ee/ vowel after final stops (making sound counting tricky).',
        },
      ],
    },
  ];

  var BY_CODE = Object.create(null);
  LANGUAGES.forEach(function (lang) { BY_CODE[lang.code] = lang; });

  function listLanguages() {
    return LANGUAGES.map(function (l) {
      return { code: l.code, name: l.name, nativeName: l.nativeName };
    });
  }

  function getLanguage(code) {
    var k = String(code || '').trim().toLowerCase();
    return BY_CODE[k] || null;
  }

  function normToken(s) {
    return String(s || '').trim().toLowerCase().replace(/^\/|\/$/g, '');
  }

  function isWordSoundsItem(it) {
    if (!it || typeof it !== 'object') return false;
    var act = String(it.activity || '').trim().toLowerCase();
    if (!act) return true;
    return !!WORD_SOUNDS_ACTS[act];
  }

  function matchPattern(pattern, item, lookupPhonemes) {
    var word = normToken(item.word);
    var target = normToken(item.target);
    var responses = Array.isArray(item.responses) ? item.responses.map(normToken).filter(Boolean) : [];
    var phonemes = null;
    if (typeof lookupPhonemes === 'function' && word) {
      try {
        var found = lookupPhonemes(word);
        if (Array.isArray(found) && found.length) {
          phonemes = Array.isArray(found[0]) ? found[0] : found;
        }
      } catch (_) { phonemes = null; }
    }

    var matched = false;
    var directSub = false;

    // 1. Exact phoneme-dictionary match when available.
    if (phonemes && phonemes.length && pattern.sounds && pattern.sounds.length) {
      for (var s = 0; s < pattern.sounds.length; s++) {
        var p = pattern.sounds[s];
        if (pattern.makerPosition === 'first') {
          if (phonemes[0] === p) matched = true;
        } else if (pattern.makerPosition === 'last') {
          if (phonemes[phonemes.length - 1] === p) matched = true;
        } else {
          if (phonemes.indexOf(p) >= 0) matched = true;
        }
      }
    }

    // 2. Target-sound token match (e.g. Find Sounds / Sound Sort where target is 'v', 'th', 'i', 'p').
    if (!matched && target && pattern.targetTokens && pattern.targetTokens.length) {
      if (pattern.targetTokens.indexOf(target) >= 0) matched = true;
    }

    // 3. Orthographic word/target match (deterministic fallback when phoneme dictionary is not loaded).
    if (!matched && pattern.wordRegex) {
      if ((word && pattern.wordRegex.test(word)) || (target && target.length > 1 && pattern.wordRegex.test(target))) {
        matched = true;
      }
    }

    // 4. Direct confusion-pair match on actual student responses (strongest signal).
    if (pattern.confusionPairs && pattern.confusionPairs.length && responses.length) {
      for (var c = 0; c < pattern.confusionPairs.length; c++) {
        var exp = pattern.confusionPairs[c][0];
        var sub = pattern.confusionPairs[c][1];
        for (var r = 0; r < responses.length; r++) {
          var resp = responses[r];
          if (resp === target) continue;
          if (target === exp && resp === sub) {
            matched = true;
            directSub = true;
          } else if (target && exp && target.indexOf(exp) >= 0 && sub && resp === target.replace(exp, sub)) {
            matched = true;
            directSub = true;
          }
        }
      }
    }

    return matched ? { matched: true, directSub: directSub } : null;
  }

  function analyzeItems(langCode, items, opts) {
    var lang = getLanguage(langCode);
    if (!lang) return null;
    var lookup = opts && typeof opts.lookupPhonemes === 'function' ? opts.lookupPhonemes : null;
    var list = Array.isArray(items) ? items : [];
    var checked = [];
    var matchedItems = [];
    var byPatternMap = Object.create(null);
    var directCount = 0;

    list.forEach(function (it) {
      if (!it || it.practice) return;
      if (!isWordSoundsItem(it)) return;
      // Focus on items where the student missed or needed a retry.
      var missedOrRetry = !it.correct || !it.firstTry;
      if (!missedOrRetry) return;
      checked.push(it);

      var hits = [];
      var itemDirect = false;
      lang.patterns.forEach(function (pat) {
        var m = matchPattern(pat, it, lookup);
        if (!m) return;
        hits.push({ id: pat.id, label: pat.label, directSub: m.directSub });
        if (m.directSub) itemDirect = true;
        if (!byPatternMap[pat.id]) {
          byPatternMap[pat.id] = { id: pat.id, label: pat.label, examplePair: pat.examplePair, note: pat.note, count: 0, directCount: 0, words: [] };
        }
        byPatternMap[pat.id].count++;
        if (m.directSub) byPatternMap[pat.id].directCount++;
        var wLabel = String(it.word || it.target || '').trim();
        if (wLabel && byPatternMap[pat.id].words.indexOf(wLabel) < 0 && byPatternMap[pat.id].words.length < 8) {
          byPatternMap[pat.id].words.push(wLabel);
        }
      });

      if (hits.length) {
        if (itemDirect) directCount++;
        matchedItems.push({
          word: String(it.word || ''),
          target: String(it.target || ''),
          responses: Array.isArray(it.responses) ? it.responses.slice(0, 6) : [],
          activity: String(it.activity || ''),
          patterns: hits,
          directSubstitution: itemDirect,
        });
      }
    });

    var byPattern = Object.keys(byPatternMap).map(function (k) { return byPatternMap[k]; }).sort(function (a, b) {
      return (b.directCount - a.directCount) || (b.count - a.count);
    });

    return {
      language: { code: lang.code, name: lang.name, nativeName: lang.nativeName, summary: lang.summary },
      totalChecked: checked.length,
      matchedCount: matchedItems.length,
      directSubstitutionCount: directCount,
      byPattern: byPattern,
      matchedItems: matchedItems,
      guardrail: GUARDRAIL,
      sources: lang.sources.slice(),
    };
  }

  var api = {
    GUARDRAIL: GUARDRAIL,
    LANGUAGES: LANGUAGES,
    listLanguages: listLanguages,
    getLanguage: getLanguage,
    analyzeItems: analyzeItems,
  };

  root.AlloPacketL1Phonology = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
