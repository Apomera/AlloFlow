// Deterministic L1-to-English contrastive phonology helper for AlloFlow Packets.
// Runs locally with zero network calls, zero AI, and zero student-facing labels.
// Teacher-side instructional and interpretive lens only: describes documented
// cross-linguistic sound patterns without diagnosing or judging students.
//
// Features:
// - 10 documented L1 profiles (Spanish, Arabic, Somali, Vietnamese, Haitian Creole,
//   Brazilian Portuguese, French, Swahili, Mandarin, Dari/Farsi) with citations.
// - True minimal-pair finder (findMinimalPairs) over WordSoundsPhonemes in O(N).
// - Shared-sound vs. L1-contrast accuracy + graduated-prompt modifiability split
//   (analyzeItems) with irregular-spelling guardrails.
//
// Sources:
// - American Speech-Language-Hearing Association (ASHA), Phonemic Inventories
//   and Cultural and Linguistic Information Across Languages.
// - Swan, M., & Smith, B. (2001). Learner English (2nd ed.). Cambridge University Press.
// - Helman, L. A. (2004). Building on the sound system of Spanish. The Reading Teacher, 57(5).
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
          contrastPair: ['i', 'ee'],
          sounds: ['i', 'ee'],
          targetTokens: ['i', 'ee'],
          wordRegex: /\b[a-z]*(?:i[bcdfghjklmnpqrstvwxz]|ee|ea)[a-z]*\b/i,
          confusionPairs: [['i', 'ee'], ['ee', 'i'], ['i', 'e']],
          note: 'Spanish has /i/ (like English "ee") without a separate lax short /i/ (as in "ship"), so these vowels frequently overlap.',
        },
        {
          id: 'es-v-b',
          label: '/v/ and /b/ contrast',
          examplePair: 'vat / bat',
          makerSound: 'v',
          makerPosition: 'any',
          contrastPair: ['v', 'b'],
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
          contrastPair: ['sh', 'ch'],
          sounds: ['sh'],
          targetTokens: ['sh'],
          wordRegex: /sh/i,
          confusionPairs: [['sh', 'ch'], ['ch', 'sh']],
          note: 'Most Spanish varieties do not contrast /sh/ with /ch/, so students may substitute one for the other.',
        },
        {
          id: 'es-th-dh',
          label: 'Interdental /th/ and /dh/',
          examplePair: 'thin / tin',
          makerSound: 'th',
          makerPosition: 'any',
          contrastPair: ['th', 't'],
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
          contrastPair: ['z', 's'],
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
          contrastPair: ['p', 'b'],
          sounds: ['p'],
          targetTokens: ['p'],
          wordRegex: /p/i,
          confusionPairs: [['p', 'b']],
          note: 'Standard Arabic has /b/ without voiceless /p/, so /p/ is frequently heard or spelled as /b/.',
        },
        {
          id: 'ar-v-f',
          label: '/v/ and /f/ contrast',
          examplePair: 'van / fan',
          makerSound: 'v',
          makerPosition: 'any',
          contrastPair: ['v', 'f'],
          sounds: ['v'],
          targetTokens: ['v'],
          wordRegex: /v/i,
          confusionPairs: [['v', 'f']],
          note: 'Arabic has /f/ without a native /v/ phoneme, so English /v/ is often mapped to /f/.',
        },
        {
          id: 'ar-i-e',
          label: 'Short /i/ vs. short /e/',
          examplePair: 'pin / pen',
          makerSound: 'i',
          makerPosition: 'middle',
          contrastPair: ['i', 'e'],
          sounds: ['i', 'e'],
          targetTokens: ['i', 'e'],
          wordRegex: /^[bcdfghjklmnpqrstvwxz]+[ie][bcdfghjklmnpqrstvwxz]+$/i,
          confusionPairs: [['i', 'e'], ['e', 'i']],
          note: 'Arabic distinguishes three core vowel qualities (with length), making English short vowel pairs like /i/ and /e/ closely overlapping.',
        },
        {
          id: 'ar-ng',
          label: 'Final /ng/ sound',
          examplePair: 'ring / ran',
          makerSound: 'ng',
          makerPosition: 'last',
          contrastPair: ['ng', 'n'],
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
          contrastPair: ['p', 'b'],
          sounds: ['p'],
          targetTokens: ['p'],
          wordRegex: /p/i,
          confusionPairs: [['p', 'b']],
          note: 'Somali has /b/ without /p/, so English /p/ is commonly mapped to /b/.',
        },
        {
          id: 'so-v-f',
          label: '/v/ and /f/ contrast',
          examplePair: 'van / fan',
          makerSound: 'v',
          makerPosition: 'any',
          contrastPair: ['v', 'f'],
          sounds: ['v'],
          targetTokens: ['v'],
          wordRegex: /v/i,
          confusionPairs: [['v', 'f'], ['v', 'b']],
          note: 'Somali has /f/ and /b/ without a /v/ phoneme.',
        },
        {
          id: 'so-th-dh',
          label: 'Interdental /th/ and /dh/',
          examplePair: 'thin / tin',
          makerSound: 'th',
          makerPosition: 'any',
          contrastPair: ['th', 't'],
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
          contrastPair: ['z', 's'],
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
          contrastPair: ['ch', 'sh'],
          sounds: ['ch'],
          targetTokens: ['ch'],
          wordRegex: /ch/i,
          confusionPairs: [['ch', 'sh'], ['sh', 'ch']],
          note: 'Somali has /sh/ (and /j/) without voiceless /ch/, so /ch/ may be mapped to /sh/ or /j/.',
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
          contrastPair: ['s', 't'],
          sounds: ['s', 'z', 'sh', 'ch', 'f', 'v'],
          targetTokens: ['s', 'z', 'sh', 'ch', 'f', 'v'],
          wordRegex: /(?:s|z|sh|ch|f|ve?)$/i,
          confusionPairs: [['s', ''], ['z', ''], ['sh', 's'], ['ch', 't']],
          note: 'Vietnamese does not permit fricatives or affricates at the end of a syllable, so final /s/, /z/, /sh/, /ch/, /f/, or /v/ may be omitted or stopped.',
        },
        {
          id: 'vi-th-dh',
          label: 'Interdental /th/ and /dh/',
          examplePair: 'thin / tin',
          makerSound: 'th',
          makerPosition: 'any',
          contrastPair: ['th', 't'],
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
          contrastPair: ['j', 'ch'],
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
          examplePair: 'thin / tin',
          makerSound: 'th',
          makerPosition: 'any',
          contrastPair: ['th', 't'],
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
          contrastPair: ['i', 'ee'],
          sounds: ['i', 'ee'],
          targetTokens: ['i', 'ee'],
          wordRegex: /\b[a-z]*(?:i[bcdfghjklmnpqrstvwxz]|ee|ea)[a-z]*\b/i,
          confusionPairs: [['i', 'ee'], ['ee', 'i']],
          note: 'Haitian Creole has tense /i/ (like English "ee") without a separate lax short /i/.',
        },
        {
          id: 'ht-short-a',
          label: 'Short /a/ (as in cat)',
          examplePair: 'cat / cot',
          makerSound: 'a',
          makerPosition: 'middle',
          contrastPair: ['a', 'o'],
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
          examplePair: 'thin / tin',
          makerSound: 'th',
          makerPosition: 'any',
          contrastPair: ['th', 't'],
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
          contrastPair: ['h', 'r'],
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
          contrastPair: ['i', 'ee'],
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
          note: 'Brazilian Portuguese syllables rarely end in stop consonants, so students may hear or add a short /ee/ vowel after final stops.',
        },
      ],
    },
    {
      code: 'fr',
      name: 'French',
      nativeName: 'Fran\u00e7ais',
      summary: 'French does not have interdental /th/ or /dh/, has silent initial "h" (making English /h/ contrasts unfamiliar), and lacks English lax short /i/ and affricates /ch/ and /j/ in native words.',
      sources: [
        'ASHA Phonemic Inventories: French',
        'Swan & Smith (2001), Learner English',
      ],
      patterns: [
        {
          id: 'fr-th-dh',
          label: 'Interdental /th/ and /dh/',
          examplePair: 'thin / sin',
          makerSound: 'th',
          makerPosition: 'any',
          contrastPair: ['th', 's'],
          sounds: ['th', 'dh'],
          targetTokens: ['th', 'dh'],
          wordRegex: /th/i,
          confusionPairs: [['th', 's'], ['th', 't'], ['dh', 'z'], ['dh', 'd']],
          note: 'French has no interdental /th/ or /dh/, so learners often substitute /s/, /z/, /t/, or /d/.',
        },
        {
          id: 'fr-h',
          label: 'Initial /h/ sound',
          examplePair: 'hat / at',
          makerSound: 'h',
          makerPosition: 'first',
          sounds: ['h'],
          targetTokens: ['h'],
          wordRegex: /^h[aeiou]/i,
          confusionPairs: [['h', '']],
          note: 'Letter "h" is silent in French, so discriminating or producing English word-initial /h/ often takes explicit practice.',
        },
        {
          id: 'fr-ee-i',
          label: 'Short /i/ vs. long /ee/',
          examplePair: 'ship / sheep',
          makerSound: 'i',
          makerPosition: 'any',
          contrastPair: ['i', 'ee'],
          sounds: ['i', 'ee'],
          targetTokens: ['i', 'ee'],
          wordRegex: /\b[a-z]*(?:i[bcdfghjklmnpqrstvwxz]|ee|ea)[a-z]*\b/i,
          confusionPairs: [['i', 'ee'], ['ee', 'i']],
          note: 'French has tense /i/ without a separate lax short /i/, so minimal pairs like "ship/sheep" often overlap.',
        },
        {
          id: 'fr-ch-sh',
          label: '/ch/ and /sh/ contrast',
          examplePair: 'chip / ship',
          makerSound: 'ch',
          makerPosition: 'any',
          contrastPair: ['ch', 'sh'],
          sounds: ['ch', 'sh'],
          targetTokens: ['ch', 'sh'],
          wordRegex: /(?:ch|sh)/i,
          confusionPairs: [['ch', 'sh']],
          note: 'In French, "ch" spells /sh/ rather than /ch/, so English /ch/ vs. /sh/ is a frequent decoding and listening transfer point.',
        },
        {
          id: 'fr-r-controlled',
          label: 'English /r/ and r-controlled vowels',
          examplePair: 'red / car',
          makerSound: 'r',
          makerPosition: 'any',
          sounds: ['r', 'ar', 'er', 'ir', 'ur', 'or'],
          targetTokens: ['r', 'ar', 'er', 'ir', 'ur', 'or'],
          wordRegex: /(?:^r|[aeiou]r)/i,
          confusionPairs: [['r', 'h']],
          note: 'French uvular /r/ differs sharply from English retroflex /r/ and r-controlled vowels.',
        },
      ],
    },
    {
      code: 'sw',
      name: 'Swahili',
      nativeName: 'Kiswahili',
      summary: 'Swahili uses a five-vowel system without English tense/lax vowel contrasts (like /i/ vs. /ee/ or /a/ in "cat"), has open CV syllables without final consonant clusters, and some regional varieties merge /r/ and /l/.',
      sources: [
        'ASHA Phonemic Inventories: Swahili',
        'Swan & Smith (2001), Learner English (East African English)',
      ],
      patterns: [
        {
          id: 'sw-ee-i',
          label: 'Short /i/ vs. long /ee/',
          examplePair: 'ship / sheep',
          makerSound: 'i',
          makerPosition: 'any',
          contrastPair: ['i', 'ee'],
          sounds: ['i', 'ee'],
          targetTokens: ['i', 'ee'],
          wordRegex: /\b[a-z]*(?:i[bcdfghjklmnpqrstvwxz]|ee|ea)[a-z]*\b/i,
          confusionPairs: [['i', 'ee'], ['ee', 'i']],
          note: 'Swahili has five pure vowels without English tense/lax pairs like /ee/ vs. /i/.',
        },
        {
          id: 'sw-r-l',
          label: '/r/ and /l/ contrast',
          examplePair: 'rip / lip',
          makerSound: 'r',
          makerPosition: 'first',
          contrastPair: ['r', 'l'],
          sounds: ['r', 'l'],
          targetTokens: ['r', 'l'],
          wordRegex: /^[rl]/i,
          confusionPairs: [['r', 'l'], ['l', 'r']],
          note: 'Many East African Bantu languages spoken alongside Swahili do not contrast /r/ and /l/, making minimal pairs like "rip/lip" helpful practice.',
        },
        {
          id: 'sw-short-a-u',
          label: 'Short /a/ vs. short /u/',
          examplePair: 'cat / cut',
          makerSound: 'a',
          makerPosition: 'middle',
          contrastPair: ['a', 'u'],
          sounds: ['a', 'u'],
          targetTokens: ['a', 'u'],
          wordRegex: /^[bcdfghjklmnpqrstvwxz]+[au][bcdfghjklmnpqrstvwxz]+$/i,
          confusionPairs: [['a', 'u'], ['u', 'a']],
          note: 'English short /a/ ("cat") and short /u/ ("cut") both sit near Swahili /a/, so they frequently overlap.',
        },
        {
          id: 'sw-final-clusters',
          label: 'Final consonant clusters (CVCC)',
          examplePair: 'fast / hand',
          makerSound: '',
          makerPosition: 'last',
          makerShape: 'CVCC',
          sounds: [],
          targetTokens: [],
          wordRegex: /[aeiou][bcdfghjklmnpqrstvwxz]{2,}$/i,
          confusionPairs: [],
          note: 'Swahili syllables are almost always open (ending in a vowel), so English closed syllables and final clusters often need explicit segmentation.',
        },
        {
          id: 'sw-th-dh',
          label: 'Interdental /th/ and /dh/',
          examplePair: 'thin / tin',
          makerSound: 'th',
          makerPosition: 'any',
          contrastPair: ['th', 't'],
          sounds: ['th', 'dh'],
          targetTokens: ['th', 'dh'],
          wordRegex: /th/i,
          confusionPairs: [['th', 's'], ['th', 't'], ['dh', 'z'], ['dh', 'd']],
          note: 'Although standard coastal Swahili has /th/ and /dh/ in loanwords, many interior varieties realize them as /s/, /z/, /t/, or /d/.',
        },
      ],
    },
    {
      code: 'zh',
      name: 'Mandarin',
      nativeName: '\u666e\u901a\u8bdd',
      summary: 'Mandarin has no interdental /th/ or /dh/, no voiced obstruents (/v/, /z/), no consonant clusters, and allows only /n/ and /ng/ at the end of syllables.',
      sources: [
        'ASHA Phonemic Inventories: Mandarin',
        'Swan & Smith (2001), Learner English',
      ],
      patterns: [
        {
          id: 'zh-th-dh',
          label: 'Interdental /th/ and /dh/',
          examplePair: 'thin / sin',
          makerSound: 'th',
          makerPosition: 'any',
          contrastPair: ['th', 's'],
          sounds: ['th', 'dh'],
          targetTokens: ['th', 'dh'],
          wordRegex: /th/i,
          confusionPairs: [['th', 's'], ['th', 't'], ['dh', 'z'], ['dh', 'd']],
          note: 'Mandarin does not have interdental /th/ or /dh/, so learners often map them to /s/, /z/, /t/, or /d/.',
        },
        {
          id: 'zh-v-w',
          label: '/v/ vs. /w/ or /f/',
          examplePair: 'vet / wet',
          makerSound: 'v',
          makerPosition: 'first',
          contrastPair: ['v', 'w'],
          sounds: ['v'],
          targetTokens: ['v'],
          wordRegex: /v/i,
          confusionPairs: [['v', 'w'], ['v', 'f']],
          note: 'Mandarin has /f/ and /w/ without a contrastive /v/ phoneme, so English /v/ is often mapped to /w/ or /f/.',
        },
        {
          id: 'zh-r-l',
          label: '/r/ and /l/ contrast',
          examplePair: 'rip / lip',
          makerSound: 'r',
          makerPosition: 'any',
          contrastPair: ['r', 'l'],
          sounds: ['r', 'l'],
          targetTokens: ['r', 'l'],
          wordRegex: /^[rl]/i,
          confusionPairs: [['r', 'l'], ['l', 'r']],
          note: 'English /r/ and /l/ differ in articulation from Mandarin liquids, and final /l/ does not occur in Mandarin syllables.',
        },
        {
          id: 'zh-ee-i',
          label: 'Short /i/ vs. long /ee/',
          examplePair: 'ship / sheep',
          makerSound: 'i',
          makerPosition: 'any',
          contrastPair: ['i', 'ee'],
          sounds: ['i', 'ee'],
          targetTokens: ['i', 'ee'],
          wordRegex: /\b[a-z]*(?:i[bcdfghjklmnpqrstvwxz]|ee|ea)[a-z]*\b/i,
          confusionPairs: [['i', 'ee'], ['ee', 'i']],
          note: 'Mandarin has tense /i/ without a separate lax short /i/, so minimal pairs like "ship/sheep" frequently overlap.',
        },
        {
          id: 'zh-final-clusters',
          label: 'Final consonants and clusters (CVCC)',
          examplePair: 'fast / lamp',
          makerSound: '',
          makerPosition: 'last',
          makerShape: 'CVCC',
          sounds: [],
          targetTokens: [],
          wordRegex: /[aeiou][bcdfghjklmnpqrstvwxz]{2,}$/i,
          confusionPairs: [],
          note: 'Mandarin syllables end only in a vowel, /n/, or /ng/, so English final stops, fricatives, and consonant clusters need explicit practice.',
        },
      ],
    },
    {
      code: 'fa',
      name: 'Dari / Farsi',
      nativeName: '\u062f\u0631\u06cc / \u0641\u0627\u0631\u0633\u06cc',
      summary: 'Dari and Farsi do not have interdental /th/ or /dh/, merge /w/ and /v/, lack English tense/lax vowel contrasts like /i/ vs. /ee/, and do not allow word-initial consonant clusters.',
      sources: [
        'ASHA Phonemic Inventories: Farsi / Dari',
        'Swan & Smith (2001), Learner English',
      ],
      patterns: [
        {
          id: 'fa-th-dh',
          label: 'Interdental /th/ and /dh/',
          examplePair: 'thin / sin',
          makerSound: 'th',
          makerPosition: 'any',
          contrastPair: ['th', 's'],
          sounds: ['th', 'dh'],
          targetTokens: ['th', 'dh'],
          wordRegex: /th/i,
          confusionPairs: [['th', 's'], ['th', 't'], ['dh', 'z'], ['dh', 'd']],
          note: 'Dari and Farsi do not have interdental /th/ or /dh/, so they are often realized as /s/, /z/, /t/, or /d/.',
        },
        {
          id: 'fa-v-w',
          label: '/v/ and /w/ contrast',
          examplePair: 'vet / wet',
          makerSound: 'v',
          makerPosition: 'first',
          contrastPair: ['v', 'w'],
          sounds: ['v', 'w'],
          targetTokens: ['v', 'w'],
          wordRegex: /^[vw]/i,
          confusionPairs: [['v', 'w'], ['w', 'v']],
          note: 'Dari and Farsi do not contrast /v/ and /w/ as two separate phonemes, so minimal pairs like "vet/wet" are especially useful.',
        },
        {
          id: 'fa-ee-i',
          label: 'Short /i/ vs. long /ee/',
          examplePair: 'ship / sheep',
          makerSound: 'i',
          makerPosition: 'any',
          contrastPair: ['i', 'ee'],
          sounds: ['i', 'ee'],
          targetTokens: ['i', 'ee'],
          wordRegex: /\b[a-z]*(?:i[bcdfghjklmnpqrstvwxz]|ee|ea)[a-z]*\b/i,
          confusionPairs: [['i', 'ee'], ['ee', 'i']],
          note: 'Dari/Farsi has /ee/ without a separate lax short /i/, so "ship" and "sheep" frequently overlap.',
        },
        {
          id: 'fa-initial-blends',
          label: 'Initial consonant blends (CCVC)',
          examplePair: 'stop / spin',
          makerSound: '',
          makerPosition: 'first',
          makerShape: 'CCVC',
          sounds: [],
          targetTokens: [],
          wordRegex: /^[bcdfghjklmnpqrstvwxz]{2,}[aeiou]/i,
          confusionPairs: [],
          note: 'Dari and Farsi syllables do not start with consonant clusters, so learners may insert a short vowel before or inside English initial blends.',
        },
        {
          id: 'fa-ng',
          label: 'Final /ng/ sound',
          examplePair: 'ring / ran',
          makerSound: 'ng',
          makerPosition: 'last',
          contrastPair: ['ng', 'n'],
          sounds: ['ng'],
          targetTokens: ['ng'],
          wordRegex: /ng\b/i,
          confusionPairs: [['ng', 'n'], ['ng', 'ngg']],
          note: 'Final /ng/ is often followed by a released /g/ or mapped to /n/.',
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

  // Deterministic spelling-to-sound cleanup for orthographic fallback when the full
  // phoneme dictionary is not loaded (e.g., "phone" -> "fone", "of" -> "ov", "knight" -> "nit").
  function cleanOrthography(word) {
    var w = normToken(word);
    if (!w) return '';
    if (w === 'of') return 'ov';
    w = w.replace(/ph/g, 'f');
    w = w.replace(/^(?:kn|gn)/, 'n');
    w = w.replace(/^wr/, 'r');
    w = w.replace(/mb$/, 'm');
    w = w.replace(/gh$/, '');
    return w;
  }

  function isWordSoundsItem(it) {
    if (!it || typeof it !== 'object') return false;
    var act = String(it.activity || '').trim().toLowerCase();
    if (!act) return true;
    return !!WORD_SOUNDS_ACTS[act];
  }

  function matchPattern(pattern, item, lookupPhonemes) {
    var rawWord = normToken(item.word);
    var word = cleanOrthography(rawWord);
    var target = normToken(item.target);
    var cleanTarget = target.length > 1 ? cleanOrthography(target) : target;
    var responses = Array.isArray(item.responses) ? item.responses.map(normToken).filter(Boolean) : [];
    var phonemes = null;
    if (typeof lookupPhonemes === 'function' && rawWord) {
      try {
        var found = lookupPhonemes(rawWord);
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

    // 3. Cleaned orthographic word/target match (deterministic fallback when phoneme dictionary is not loaded).
    if (!matched && pattern.wordRegex) {
      if ((word && pattern.wordRegex.test(word)) || (cleanTarget && cleanTarget.length > 1 && pattern.wordRegex.test(cleanTarget))) {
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

  // O(N) true minimal-pair finder using WordSoundsPhonemes.
  // Finds pairs of common voiced words whose phoneme sequences differ ONLY at one position (soundA vs soundB).
  // candidateWords may be an array of word strings or wordlist rows ({ word, rank, blocked, ... }).
  function findMinimalPairs(langCode, patternId, candidateWords, lookupPhonemes, maxPairs) {
    var lang = getLanguage(langCode);
    if (!lang || typeof lookupPhonemes !== 'function' || !Array.isArray(candidateWords)) return [];
    var pat = null;
    for (var i = 0; i < lang.patterns.length; i++) {
      if (lang.patterns[i].id === patternId) { pat = lang.patterns[i]; break; }
    }
    if (!pat || !Array.isArray(pat.contrastPair) || pat.contrastPair.length < 2) return [];
    var soundA = pat.contrastPair[0];
    var soundB = pat.contrastPair[1];
    var pos = pat.makerPosition || 'any';
    var limit = Math.max(1, Math.min(20, Number(maxPairs) || 6));

    // Normalize + pre-sort candidates by frequency rank (most familiar classroom words first).
    var ranked = [];
    for (var w = 0; w < candidateWords.length; w++) {
      var entry = candidateWords[w];
      var word, rank;
      if (entry && typeof entry === 'object') {
        if (entry.blocked || entry.nearBlocked || entry.dropBlocked || entry.british || entry.soft || entry.wider || entry.known === false) continue;
        word = String(entry.word || '').trim().toLowerCase();
        rank = isFinite(Number(entry.rank)) ? Number(entry.rank) : 50000 + w;
      } else {
        word = String(entry || '').trim().toLowerCase();
        rank = w;
      }
      if (!/^[a-z]{3,8}$/.test(word)) continue;
      ranked.push({ word: word, rank: rank });
    }
    ranked.sort(function (x, y) { return x.rank - y.rank; });

    var buckets = Object.create(null);
    var seenWord = Object.create(null);
    for (var r = 0; r < ranked.length; r++) {
      var word2 = ranked[r].word;
      if (seenWord[word2]) continue;
      seenWord[word2] = true;
      var looked = null;
      try { looked = lookupPhonemes(word2); } catch (_) { looked = null; }
      var ph = Array.isArray(looked) && looked.length ? (Array.isArray(looked[0]) ? looked[0] : looked) : null;
      if (!ph || ph.length < 3 || ph.length > 5) continue;
      for (var idx = 0; idx < ph.length; idx++) {
        if (pos === 'first' && idx !== 0) continue;
        if (pos === 'last' && idx !== ph.length - 1) continue;
        if (pos === 'middle' && (idx === 0 || idx === ph.length - 1)) continue;
        var cur = ph[idx];
        if (cur !== soundA && cur !== soundB) continue;
        var sig = ph.slice(0, idx).join('.') + '|*|' + ph.slice(idx + 1).join('.');
        if (!buckets[sig]) buckets[sig] = { a: null, b: null, rankA: 999999, rankB: 999999, len: ph.length };
        if (cur === soundA && !buckets[sig].a) { buckets[sig].a = word2; buckets[sig].rankA = ranked[r].rank; }
        else if (cur === soundB && !buckets[sig].b) { buckets[sig].b = word2; buckets[sig].rankB = ranked[r].rank; }
      }
    }

    var pairs = [];
    var keys = Object.keys(buckets);
    for (var k = 0; k < keys.length; k++) {
      var b = buckets[keys[k]];
      if (b.a && b.b && b.a !== b.b) {
        pairs.push({ a: b.a, b: b.b, score: Math.max(b.rankA, b.rankB) + (b.len > 3 ? 800 : 0) });
      }
    }
    pairs.sort(function (x, y) { return x.score - y.score; });
    return pairs.slice(0, limit).map(function (p) { return [p.a, p.b]; });
  }

  function analyzeItems(langCode, items, opts) {
    var lang = getLanguage(langCode);
    if (!lang) return null;
    var lookup = opts && typeof opts.lookupPhonemes === 'function' ? opts.lookupPhonemes : null;
    var list = Array.isArray(items) ? items : [];
    var allScored = 0;
    var sharedTotal = 0, sharedFirstTry = 0, sharedMissed = 0;
    var transferTotal = 0, transferFirstTry = 0, transferResolvedOnRetry = 0, transferMissed = 0;
    var transferHelpSum = 0, transferHelpCount = 0;
    var checked = [];
    var matchedItems = [];
    var byPatternMap = Object.create(null);
    var directCount = 0;

    list.forEach(function (it) {
      if (!it || it.practice) return;
      if (!isWordSoundsItem(it)) return;
      allScored++;

      // Check whether this item involves any documented L1-unfamiliar contrast (even if answered right!).
      var hits = [];
      var itemDirect = false;
      lang.patterns.forEach(function (pat) {
        var m = matchPattern(pat, it, lookup);
        if (!m) return;
        hits.push({ id: pat.id, label: pat.label, directSub: m.directSub });
        if (m.directSub) itemDirect = true;
      });

      var isTransferItem = hits.length > 0;
      var isFirstTry = !!(it.correct && it.firstTry);
      var isRetryResolved = !!(it.correct && !it.firstTry);
      var isMissed = !it.correct;

      if (isTransferItem) {
        transferTotal++;
        if (isFirstTry) transferFirstTry++;
        else if (isRetryResolved) transferResolvedOnRetry++;
        else transferMissed++;
        if (it.helpLevel != null && isFinite(Number(it.helpLevel)) && Number(it.helpLevel) > 0) {
          transferHelpSum += Number(it.helpLevel);
          transferHelpCount++;
        }
      } else {
        sharedTotal++;
        if (isFirstTry) sharedFirstTry++;
        else if (isMissed) sharedMissed++;
      }

      if (isFirstTry) return;
      checked.push(it);

      if (isTransferItem) {
        if (itemDirect) directCount++;
        hits.forEach(function (h) {
          var pat = null;
          for (var p = 0; p < lang.patterns.length; p++) {
            if (lang.patterns[p].id === h.id) { pat = lang.patterns[p]; break; }
          }
          if (!pat) return;
          if (!byPatternMap[pat.id]) {
            byPatternMap[pat.id] = { id: pat.id, label: pat.label, examplePair: pat.examplePair, makerSound: pat.makerSound || '', makerPosition: pat.makerPosition || 'any', note: pat.note, count: 0, directCount: 0, words: [] };
          }
          byPatternMap[pat.id].count++;
          if (h.directSub) byPatternMap[pat.id].directCount++;
          var wLabel = String(it.word || it.target || '').trim();
          if (wLabel && byPatternMap[pat.id].words.indexOf(wLabel) < 0 && byPatternMap[pat.id].words.length < 8) {
            byPatternMap[pat.id].words.push(wLabel);
          }
        });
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
      allScoredCount: allScored,
      split: {
        sharedTotal: sharedTotal,
        sharedFirstTry: sharedFirstTry,
        sharedPct: sharedTotal > 0 ? Math.round((sharedFirstTry / sharedTotal) * 100) : null,
        sharedMissed: sharedMissed,
        transferTotal: transferTotal,
        transferFirstTry: transferFirstTry,
        transferPct: transferTotal > 0 ? Math.round((transferFirstTry / transferTotal) * 100) : null,
        transferResolvedOnRetry: transferResolvedOnRetry,
        transferMissed: transferMissed,
        transferAvgHelpLevel: transferHelpCount > 0 ? Math.round((transferHelpSum / transferHelpCount) * 10) / 10 : null,
      },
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
    cleanOrthography: cleanOrthography,
    findMinimalPairs: findMinimalPairs,
    analyzeItems: analyzeItems,
  };

  root.AlloPacketL1Phonology = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
