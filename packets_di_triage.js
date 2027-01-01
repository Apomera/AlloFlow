// AlloFlow Packets: 3-Step Intervention Pathway Triage (2026-12-18).
// Zero AI, zero accounts, zero external hosts (connect-src 'none').
// Pure teacher judgment guide (not a diagnostic test). Strict CSP: zero innerHTML,
// zero inline styles, zero inline event handlers.
(function (root) {
  'use strict';

  var SCOPE_NOTE = 'Teacher judgment guide — not a diagnostic test.';
  var DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

  var AREAS = [
    {
      id: 'reading-phonics',
      label: 'Reading & sounds',
      summary: 'Phonemic blending, decoding patterns, spelling dictation, or long words'
    },
    {
      id: 'fluency-comp',
      label: 'Fluency & comprehension',
      summary: 'Pacing, phrasing, expression, or holding onto meaning while reading'
    },
    {
      id: 'vocab-writing',
      label: 'Vocabulary & writing',
      summary: 'Word meanings, academic language, or building complete sentences'
    },
    {
      id: 'math',
      label: 'Math & pre-algebra',
      summary: 'Facts, regrouping, area models, fractions, number lines, clocks, schemas, or equations'
    }
  ];

  var INTENSITIES = [
    {
      id: 'quick-10',
      label: '10-min quick hit',
      summary: 'Tight warm-up + 1 core model (2–3 steps)'
    },
    {
      id: 'block-20',
      label: '20-min small-group block',
      summary: 'Full Direct Instruction routine with check (3–4 steps)'
    },
    {
      id: 'week-5day',
      label: '5-day Mon–Fri rotation',
      summary: 'Ready weekly schedule with spiral practice and end-of-week check'
    }
  ];

  // Studio metadata matching packets_lesson_block.js STUDIO_CATALOG and packets_week_planner.js STUDIO_MAP.
  var STUDIO_INFO = {
    phonics: { label: 'Phonics & Sounds Studio', href: 'packets-make.html#teach=1', supportsLearners: true, supportsWords: false, wordsParam: 'rehearse' },
    sound_check: { label: 'Sound Skills Check', href: 'packets-sound-check.html', supportsLearners: false, supportsWords: false },
    cat: { label: 'Word Reading Check', href: 'packets-cat.html', supportsLearners: false, supportsWords: false },
    maze: { label: 'Maze Reading', href: 'packets-maze.html', supportsLearners: false, supportsWords: false },
    comprehension: { label: 'Guided Reading Comprehension', href: 'packets-comprehension.html', supportsLearners: false, supportsWords: false },
    grammar: { label: 'Grammar & Academic Syntax', href: 'packets-grammar.html', supportsLearners: false, supportsWords: false },
    choice: { label: 'Choice, Sort & Write', href: 'packets-choice.html', supportsLearners: false, supportsWords: false },
    chain: { label: 'Word-Chain Studio', href: 'packets-chain-teach.html', supportsLearners: true, supportsWords: true },
    spelling: { label: 'Spelling & Dictation Studio', href: 'packets-spelling-teach.html', supportsLearners: true, supportsWords: true },
    morphology: { label: 'Morphology & Multisyllabic Studio', href: 'packets-morphology-teach.html', supportsLearners: true, supportsWords: true },
    vocab: { label: 'Vocabulary Studio', href: 'packets-vocab-teach.html', supportsLearners: true, supportsWords: true },
    fluency: { label: 'Fluency & Echo-Reading Studio', href: 'packets-fluency-teach.html', supportsLearners: true, supportsWords: false },
    sentence: { label: 'Sentence Building Studio', href: 'packets-sentence-teach.html', supportsLearners: true, supportsWords: false },
    math: { label: 'Math Facts Studio', href: 'packets-math-teach.html', supportsLearners: true, supportsWords: false, supportsProblems: true },
    place_value: { label: 'Place Value & Regrouping Studio', href: 'packets-place-value-teach.html', supportsLearners: true, supportsWords: false, supportsProblems: true },
    area_model: { label: 'Multiplication Area-Model Studio', href: 'packets-area-model-teach.html', supportsLearners: true, supportsWords: false, supportsProblems: true },
    time: { label: 'Analog Clock & Elapsed Time Studio', href: 'packets-time-teach.html', supportsLearners: true, supportsWords: false, supportsProblems: true },
    balance: { label: 'Balance-Scale Equations Studio', href: 'packets-balance-teach.html', supportsLearners: true, supportsWords: false, supportsProblems: true },
    number_line: { label: 'Open Number-Line & Integers Studio', href: 'packets-number-line-teach.html', supportsLearners: true, supportsWords: false, supportsProblems: true },
    word_problem: { label: 'Word-Problem Schema Studio', href: 'packets-word-problem-teach.html', supportsLearners: true, supportsWords: false, supportsProblems: true },
    fractions: { label: 'Fraction Comparison Studio', href: 'packets-fraction-teach.html', supportsLearners: true, supportsWords: false, supportsProblems: true },
    coord: { label: 'Coordinate Plane & Linear Studio', href: 'packets-coord-teach.html', supportsLearners: true, supportsWords: false, supportsProblems: true },
    ratio: { label: 'Ratios & Double Number Line Studio', href: 'packets-ratio-teach.html', supportsLearners: true, supportsWords: false, supportsProblems: true },
    geom: { label: 'Geometry, Angles & Volume Studio', href: 'packets-geom-teach.html', supportsLearners: true, supportsWords: false, supportsProblems: true },
    data: { label: 'Data, Statistics & Probability Studio', href: 'packets-data-teach.html', supportsLearners: true, supportsWords: false, supportsProblems: true },
    manipulatives: { label: 'Visual Math Manipulatives', href: 'packets-manipulatives.html', supportsLearners: false, supportsWords: false },
    visual_math: { label: 'Visual Math Lessons (20)', href: 'packets-math-routines.html', supportsLearners: true, supportsWords: false, supportsProblems: true },
    math_studio: { label: 'Math Intervention Studio', href: 'packets-math-studio.html', supportsLearners: true, supportsWords: false, supportsProblems: false },
    math_secondary: { label: 'Grades 6\u201312 Interactive Math Studio', href: 'packets-math-secondary.html', supportsLearners: true, supportsWords: false, supportsProblems: true },
    math_check: { label: '1-Minute Math Quick Check', href: 'packets-check.html', supportsLearners: true, supportsWords: false },
    read_along: { label: 'Read-Along Practice Maker', href: 'packets-read-along.html', supportsLearners: false, supportsWords: false },
    vocab_practice: { label: 'Vocabulary Practice Maker', href: 'packets-vocab.html#practice-mode', supportsLearners: false, supportsWords: false },
    orf: { label: 'Reading Fluency Check (ORF)', href: 'packets-literacy-cbm.html', supportsLearners: true, supportsWords: false },
    reading_pathway: { label: 'Guided Reading Pathway', href: 'packets-pathway.html', rosterKiosk: true, supportsLearners: false, supportsWords: false },
    math_pathway: { label: 'Guided Math Pathway', href: 'packets-math-pathway.html', rosterKiosk: true, supportsLearners: false, supportsWords: false }
  };

  var SIGNALS = [
    // Area 1: Reading & sounds (4)
    {
      id: 'sound-blending',
      areaId: 'reading-phonics',
      label: 'Guesses at sounds or struggles to blend phonemes',
      shortName: 'Sound Blending',
      groupLabel: 'Triage · Sound Blending',
      why: 'Pinpoint which sounds are shaky with a quick check, then model slow-to-fast blending and one-sound swaps.',
      contrastTip: 'Put two nearly identical words side by side (sat vs sit vs sip) and point to the single letter that changes the sound before blending.',
      suggestedWords: ['map', 'mat', 'sat', 'sit', 'sip', 'ship'],
      quick10: [
        { minutes: 4, title: 'Quick Sound Skills Check', studio: 'sound_check', note: 'Sample phoneme blending/segmenting before teaching.' },
        { minutes: 6, title: 'Phonics & Sound Blending Model', studio: 'phonics', note: 'Model continuous blending on 4–5 target words.' }
      ],
      block20: [
        { minutes: 4, title: 'Quick Sound Skills Check', studio: 'sound_check', note: 'Spot 1–2 sound gaps to target today.' },
        { minutes: 6, title: 'Phonics & Sound Blending Model', studio: 'phonics', note: 'My turn, our turn, your turn on continuous sounds.' },
        { minutes: 5, title: 'One-Sound Word Chain', studio: 'chain', note: 'Swap one grapheme at a time (map -> mat -> sat -> sit).' },
        { minutes: 5, title: 'Sound-Box Check & Dictation', studio: 'spelling', note: 'Tap boxes, cover the word, write from sound.' }
      ],
      weekDays: ['sound_check', 'phonics', 'chain', 'spelling', 'block:literacy_k3_20']
    },
    {
      id: 'single-sound-swap',
      areaId: 'reading-phonics',
      label: 'Mixes up short/long vowels, digraphs, or similar words',
      shortName: 'Vowel & Digraph Swaps',
      groupLabel: 'Triage · Sound Swaps',
      why: 'Minimal-pair word chaining forces eyes onto every letter so students stop guessing from first letters.',
      contrastTip: 'Contrast minimal pairs directly (cap vs cape, chip vs ship) and underline the exact grapheme that switches the vowel or digraph.',
      suggestedWords: ['cap', 'cape', 'tap', 'tape', 'chip', 'ship'],
      quick10: [
        { minutes: 6, title: 'Minimal-Pair Word Chaining', studio: 'chain', note: 'Change one sound/pattern per step and read aloud.' },
        { minutes: 4, title: 'Target Pattern Phonics Practice', studio: 'phonics', note: 'Blend 4 contrastive words together.' }
      ],
      block20: [
        { minutes: 4, title: 'Word Reading Check Warm-Up', studio: 'cat', note: 'Quickly sample which patterns break down.' },
        { minutes: 6, title: 'Minimal-Pair Word Chaining', studio: 'chain', note: 'Build first, underline the changed letter, read fast.' },
        { minutes: 5, title: 'Phonics Pattern Reinforcement', studio: 'phonics', note: 'Contrast target pattern against look-alike pattern.' },
        { minutes: 5, title: 'Dictation Transfer Check', studio: 'spelling', note: 'Dictate 3–4 words from the chain without peeking.' }
      ],
      weekDays: ['cat', 'chain', 'phonics', 'chain', 'spelling']
    },
    {
      id: 'encoding-dictation',
      areaId: 'reading-phonics',
      label: 'Reads words aloud okay, but drops letters when spelling',
      shortName: 'Spelling & Dictation',
      groupLabel: 'Triage · Spelling',
      why: 'Elkonin sound-box dictation links each heard sound to its exact spelling pattern before hiding the model.',
      contrastTip: 'Contrast sound count with letter count aloud (sh-i-p = 3 sounds, 4 letters; f-l-oa-t = 4 sounds, 5 letters) before students write.',
      suggestedWords: ['ship', 'shop', 'marsh', 'shine', 'float', 'train'],
      quick10: [
        { minutes: 7, title: 'Elkonin Sound-Box Dictation', studio: 'spelling', note: 'Say, tap boxes, hide model, write, check immediately.' },
        { minutes: 3, title: 'One-Sound Swap Review', studio: 'chain', note: 'Swap one spelling pattern across 3 words.' }
      ],
      block20: [
        { minutes: 4, title: 'Sound Pattern Warm-Up', studio: 'phonics', note: 'Preview today’s target digraph or vowel team.' },
        { minutes: 7, title: 'Elkonin Sound-Box Dictation', studio: 'spelling', note: 'Tap every sound, hide spelling, write on boards.' },
        { minutes: 4, title: 'Contrastive Word Chain', studio: 'chain', note: 'Change one letter team and re-read.' },
        { minutes: 5, title: 'Sort & Write Check', studio: 'choice', note: 'Sort target spellings into pattern columns.' }
      ],
      weekDays: ['spelling', 'chain', 'spelling', 'choice', 'block:rapid_firmup_10']
    },
    {
      id: 'big-words',
      areaId: 'reading-phonics',
      label: 'Stalls on multisyllabic words or skips prefixes and suffixes',
      shortName: 'Morphology & Long Words',
      groupLabel: 'Triage · Morphology',
      why: 'Peeling prefixes, roots, and suffixes turns intimidating long words into familiar, meaningful chunks.',
      contrastTip: 'Keep the base word constant while flipping only the prefix (pack -> unpack vs repack) and ask how the meaning changed.',
      suggestedWords: ['unhelpful', 'replay', 'preview', 'transport', 'comfortable', 'misread'],
      quick10: [
        { minutes: 7, title: 'Peel Prefix, Root & Suffix Tiles', studio: 'morphology', note: 'Mark affixes, scoop syllables, blend the whole word.' },
        { minutes: 3, title: 'Word Reading Quick Sample', studio: 'cat', note: 'Spot 2 long words to carry into tomorrow.' }
      ],
      block20: [
        { minutes: 7, title: 'Peel Prefix, Root & Suffix Tiles', studio: 'morphology', note: 'Build a word matrix with one shared root.' },
        { minutes: 5, title: 'Explicit Word Meaning Tie-In', studio: 'vocab', note: 'Connect affix meaning directly to context.' },
        { minutes: 4, title: 'Multisyllabic Fluency Read', studio: 'fluency', note: 'Read target words smoothly inside short sentences.' },
        { minutes: 4, title: 'Word Reading Check', studio: 'cat', note: 'Check transfer on unfamiliar multisyllabic words.' }
      ],
      weekDays: ['morphology', 'vocab', 'morphology', 'fluency', 'block:morphology_upper_20'],
      studentPacketLink: { label: 'Make Student Morphology Packet', href: 'packets-morphology.html' },
      pathwayLink: { label: 'High School Reading Pathway', href: 'packets-packs.html#path=path_912_reading' }
    },

    // Area 2: Fluency & comprehension (2)
    {
      id: 'choppy-reading',
      areaId: 'fluency-comp',
      label: 'Reads word-by-word, skips punctuation, or rushes past errors',
      shortName: 'Fluency & Phrasing',
      groupLabel: 'Triage · Fluency',
      why: 'Hearing modeled phrasing right before echo reading and a calm 60-second check builds smooth, accurate pacing.',
      contrastTip: 'Model one choppy, word-by-word read next to one phrased read that pauses at punctuation, then ask which sounded like talking.',
      suggestedWords: ['marsh', 'ripple', 'glide', 'shelter'],
      quick10: [
        { minutes: 6, title: 'Model & Echo Reading', studio: 'fluency', note: 'Model phrasing, echo read, then check 1 sentence.' },
        { minutes: 4, title: 'Read-Along Audio Support', studio: 'read_along', note: 'Track print smoothly while listening to natural pacing.' }
      ],
      block20: [
        { minutes: 7, title: 'Model, Echo & Prosody Rubric', studio: 'fluency', note: 'Model -> echo -> partner read focusing on punctuation pauses.' },
        { minutes: 5, title: 'Guided Read-Along Practice', studio: 'read_along', note: 'Re-read passage with tracked pacing support.' },
        { minutes: 4, title: 'Sticky-Word Quick Chain', studio: 'chain', note: 'Smooth out 3–4 words that caused hesitations.' },
        { minutes: 4, title: '1-Minute Fluency Check (ORF)', studio: 'orf', note: 'Record quick WCPM and accuracy snapshot.' }
      ],
      weekDays: ['fluency', 'read_along', 'fluency', 'read_along', 'orf']
    },
    {
      id: 'comprehension-drift',
      areaId: 'fluency-comp',
      label: 'Reads aloud smoothly, but loses track of meaning across sentences',
      shortName: 'Comprehension & Meaning',
      groupLabel: 'Triage · Comprehension',
      why: 'Combining chunked Read-Along support with sentence-level Maze choices keeps students monitoring meaning as they read.',
      contrastTip: 'Pair the right context word beside one look-alike distractor and have students point to the exact clue word in the sentence that proves the fit.',
      suggestedWords: ['habitat', 'adapt', 'evidence', 'migrate'],
      quick10: [
        { minutes: 5, title: 'Guided Read-Along Check', studio: 'read_along', note: 'Pause after 2–3 sentences for a quick gist check.' },
        { minutes: 5, title: 'Maze Meaning Check', studio: 'maze', note: 'Pick the word that fits the sentence context.' }
      ],
      block20: [
        { minutes: 6, title: 'Read-Along Passage With Pauses', studio: 'read_along', note: 'Read in short chunks and retell the main idea.' },
        { minutes: 5, title: 'Maze Reading Context Check', studio: 'maze', note: 'Justify why each chosen word fits the clue.' },
        { minutes: 5, title: 'Fluency & 10-Word Gist', studio: 'fluency', note: 'Re-read for expression and state a 10-word summary.' },
        { minutes: 4, title: 'Quick Fluency Snapshot (ORF)', studio: 'orf', note: 'Verify reading rate is not pulling focus off meaning.' }
      ],
      weekDays: ['read_along', 'maze', 'fluency', 'maze', 'orf'],
      studentPacketLink: { label: 'Make Guided Comprehension Packet', href: 'packets-comprehension.html' },
      pathwayLink: { label: 'High School Reading Pathway', href: 'packets-packs.html#path=path_912_reading' }
    },

    // Area 3: Vocabulary & writing (2)
    {
      id: 'word-meaning',
      areaId: 'vocab-writing',
      label: 'Reads unit words but cannot explain or use them accurately',
      shortName: 'Vocabulary Meaning',
      groupLabel: 'Triage · Vocabulary',
      why: 'Explicit say-see-talk instruction followed by examples vs. non-examples turns passive recognition into usable knowledge.',
      contrastTip: 'Place one true example next to one close non-example (e.g., adapting over time vs wearing a coat once) and ask students to explain the difference.',
      suggestedWords: ['habitat', 'adapt', 'migrate', 'shelter', 'preserve', 'scarce'],
      quick10: [
        { minutes: 6, title: 'Explicit Vocabulary Routine', studio: 'vocab', note: 'Say & see -> partner talk -> 3-second meaning check.' },
        { minutes: 4, title: 'Vocabulary Practice Set', studio: 'vocab_practice', note: 'Assign 2 quick follow-up meaning items.' }
      ],
      block20: [
        { minutes: 6, title: 'Explicit Vocabulary Routine', studio: 'vocab', note: 'Teach 3–4 words with kid-friendly meanings.' },
        { minutes: 5, title: 'Peel Word Parts (Morphology)', studio: 'morphology', note: 'Connect roots and affixes to lock in meaning.' },
        { minutes: 5, title: 'Examples Sort & Write', studio: 'choice', note: 'Sort examples vs non-examples and write 1 short clue.' },
        { minutes: 4, title: 'Independent Vocab Practice', studio: 'vocab_practice', note: 'Send offline practice or follow-up check.' }
      ],
      weekDays: ['vocab', 'vocab_practice', 'morphology', 'choice', 'block:literacy_upper_20']
    },
    {
      id: 'short-sentences',
      areaId: 'vocab-writing',
      label: 'Writes fragments, run-ons, or repetitive short sentences',
      shortName: 'Sentence Building',
      groupLabel: 'Triage · Sentences',
      why: 'Oral rehearsal with because, but, and so helps students turn brief ideas into complete, connected written sentences.',
      contrastTip: 'Keep the same starter clause three times—with because (reason), but (turn), and so (effect)—to show how one conjunction redirects the thought.',
      suggestedWords: ['because', 'but', 'so', 'although'],
      quick10: [
        { minutes: 7, title: 'Because / But / So Oral & Write', studio: 'sentence', note: 'Rehearse aloud first, then write 1–2 polished sentences.' },
        { minutes: 3, title: 'Quick Sort or Write Frame', studio: 'choice', note: 'Pick the conjunction that matches the idea.' }
      ],
      block20: [
        { minutes: 5, title: 'Anchor Unit Vocabulary', studio: 'vocab', note: 'Pull 2–3 exact words students will use in writing.' },
        { minutes: 7, title: 'Sentence Expansion & Combining', studio: 'sentence', note: 'Build complete clauses with because/but/so orally, then write.' },
        { minutes: 4, title: 'Choice, Sort & Write Prompt', studio: 'choice', note: 'Students pick a prompt and apply one target conjunction.' },
        { minutes: 4, title: 'Read Aloud for Punctuation', studio: 'fluency', note: 'Read finished sentences smoothly to check pauses.' }
      ],
      weekDays: ['vocab', 'sentence', 'choice', 'sentence', 'fluency'],
      studentPacketLink: { label: 'Make Student Grammar & Syntax Packet', href: 'packets-grammar.html' },
      pathwayLink: { label: 'High School Reading Pathway', href: 'packets-packs.html#path=path_912_reading' }
    },

    // Area 4: Math & pre-algebra (8 — covering all 8 math DI studios cleanly)
    {
      id: 'math-facts-slow',
      areaId: 'math',
      label: 'Counts on fingers or guesses basic add, subtract, multiply, or divide facts',
      shortName: 'Math Fact Strategy',
      groupLabel: 'Triage · Math Facts',
      why: 'Pairing visual strategy cues with a 3-second cover-and-ask routine moves students from counting to fast retrieval.',
      contrastTip: 'Show a hard fact directly beside its helper fact (7 + 8 next to 7 + 7, or 6 × 7 next to 5 × 7) so students name the one-step jump.',
      suggestedWords: [],
      quick10: [
        { minutes: 6, title: 'Strategy-Cue Fact Teaching', studio: 'math', note: 'Cue -> say together -> 3s cover & ask.' },
        { minutes: 4, title: '1-Minute Math Quick Check', studio: 'math_check', note: 'Sample speed and accuracy on taught facts.' }
      ],
      block20: [
        { minutes: 6, title: 'Strategy-Cue Fact Teaching', studio: 'math', note: 'Teach 4 target facts with delayed return.' },
        { minutes: 8, title: 'Visual Manipulatives Model', studio: 'manipulatives', note: 'See make-10 or equal-groups structure hands-on.' },
        { minutes: 6, title: '1-Minute Math Quick Check', studio: 'math_check', note: 'Track fluency progress on today’s set.' }
      ],
      weekDays: ['math', 'manipulatives', 'math', 'math', 'math_check'],
      studentPacketLink: { label: 'Make Math Fact Practice Packet', href: 'packets-math-practice.html' },
      pathwayLink: { label: 'Open Guided Math Pathway', href: 'packets-math-pathway.html' }
    },
    {
      id: 'regrouping-place-value',
      areaId: 'math',
      label: 'Loses track of tens/ones or skips trading when regrouping',
      shortName: 'Place Value & Regrouping',
      groupLabel: 'Triage · Place Value',
      why: 'Seeing the 10-for-1 Base-10 trade live makes carrying and borrowing concrete instead of a memorized trick.',
      contrastTip: 'Place a regrouping problem beside a non-regrouping one (34 + 8 vs 34 + 3) and ask students to spot which one fills a ten.',
      suggestedWords: [],
      quick10: [
        { minutes: 6, title: 'Base-10 Trade & Regroup Model', studio: 'place_value', note: 'Expand tens/ones (or hundreds/decimals) and step through the 10-for-1 trade beside the vertical algorithm.' },
        { minutes: 4, title: 'Hands-On Base-10 Check', studio: 'manipulatives', note: 'Students build and trade one problem.' }
      ],
      block20: [
        { minutes: 4, title: 'Make-10 Fact Warm-Up', studio: 'math', note: 'Warm up friendly-ten combinations.' },
        { minutes: 7, title: 'Base-10 Trade & Regroup Model', studio: 'place_value', note: 'Model expand -> 1- or 2-step across-zero trade -> record vertical standard algorithm.' },
        { minutes: 5, title: 'Hands-On Manipulatives Practice', studio: 'manipulatives', note: 'Build one regroup and one no-regroup pair.' },
        { minutes: 4, title: '1-Minute Math Quick Check', studio: 'math_check', note: 'Wrap with a short accuracy check.' }
      ],
      weekDays: ['place_value', 'manipulatives', 'place_value', 'number_line', 'math_check']
    },
    {
      id: 'multi-digit-multiply',
      areaId: 'math',
      label: 'Struggles with multi-digit multiplication or drops partial products',
      shortName: 'Area Models',
      groupLabel: 'Triage · Area Models',
      why: 'Proportional area boxes guarantee every tens-by-tens, tens-by-ones, and ones-by-ones product stays visible.',
      contrastTip: 'Contrast all 4 area boxes for 23 × 14 against the common shortcut error of multiplying only 20 × 10 and 3 × 4 (leaving out the middle boxes).',
      suggestedWords: [],
      quick10: [
        { minutes: 7, title: 'Multiplication Area-Model Boxes', studio: 'area_model', note: 'Decompose both factors and sum all partial products.' },
        { minutes: 3, title: '1-Minute Math Quick Check', studio: 'math_check', note: 'Verify core multiplication facts behind the boxes.' }
      ],
      block20: [
        { minutes: 4, title: '×10 & Core Fact Warm-Up', studio: 'math', note: 'Brush up on basic facts and trailing-zero patterns.' },
        { minutes: 7, title: 'Multiplication Area-Model Boxes', studio: 'area_model', note: 'Decompose -> fill proportional SVG boxes -> sum.' },
        { minutes: 5, title: 'Manipulatives / Array Verification', studio: 'manipulatives', note: 'Build a compact array to prove the box sum.' },
        { minutes: 4, title: 'Equal-Groups Story Transfer', studio: 'word_problem', note: 'Apply area thinking to one word problem.' }
      ],
      weekDays: ['area_model', 'manipulatives', 'area_model', 'word_problem', 'block:area_model_20']
    },
    {
      id: 'fractions-compare',
      areaId: 'math',
      label: 'Thinks a bigger denominator always makes a bigger fraction',
      shortName: 'Fraction Comparison',
      groupLabel: 'Triage · Fractions',
      why: 'Equal-whole strips lined up directly over a 0–1 number line replace numerator/denominator guessing with visual size.',
      contrastTip: 'Align 1/4 directly above 1/8 on identical wholes so students see more cuts create smaller pieces, not larger ones.',
      suggestedWords: [],
      quick10: [
        { minutes: 7, title: 'Equal-Whole Fraction Strips', studio: 'fractions', note: 'Estimate first, reveal aligned strips, justify with 1/2.' },
        { minutes: 3, title: 'Interactive Fraction Bars Check', studio: 'manipulatives', note: 'Build one equivalent fraction pair hands-on.' }
      ],
      block20: [
        { minutes: 8, title: 'Fraction Comparison & Benchmarks', studio: 'fractions', note: 'Estimate -> reveal equal-whole strips & 0–1 line -> explain.' },
        { minutes: 4, title: 'Number-Line Placement', studio: 'number_line', note: 'Place fractions around 0, 1/2, and 1.' },
        { minutes: 4, title: 'Hands-On Fraction Bars', studio: 'manipulatives', note: 'Prove equivalence with movable bars.' },
        { minutes: 4, title: '1-Minute Math Quick Check', studio: 'math_check', note: 'Quick fluency wrap-up.' }
      ],
      weekDays: ['fractions', 'manipulatives', 'number_line', 'fractions', 'block:fractions_mastery_20'],
      liveStudioLinks: ['ratio'],
      studentPacketLink: { label: 'Grades 6\u201312 Rational Operations Studio', href: 'packets-math-secondary.html#strand=rational_ops' },
      pathwayLink: { label: 'Guided Math Pathway (Fractions)', href: 'packets-math-pathway.html#step=7' }
    },
    {
      id: 'number-line-integers',
      areaId: 'math',
      label: 'Gets stuck jumping across 10, decimals, or negative numbers near 0',
      shortName: 'Number Lines & Integers',
      groupLabel: 'Triage · Number Lines',
      why: 'Drawing explicit landmark jumps to 10, 1, or 0 turns tricky mental hops and sign changes into clear visual steps.',
      contrastTip: 'Put -3 + 5 (crosses zero into positives) beside -3 + (-5) (moves further left) and have students predict the direction arrow first.',
      suggestedWords: [],
      quick10: [
        { minutes: 7, title: 'Open Number-Line Landmark Jumps', studio: 'number_line', note: 'Predict direction first, trace landmark hop, land.' },
        { minutes: 3, title: 'Interactive Number-Line Check', studio: 'manipulatives', note: 'Show one jump sequence hands-on.' }
      ],
      block20: [
        { minutes: 4, title: 'Friendly-Ten Fact Warm-Up', studio: 'math', note: 'Rehearse quick jumps to 10 or 0.' },
        { minutes: 7, title: 'Open Number-Line Landmark Jumps', studio: 'number_line', note: 'Bridge across 10, 1.0, or 0 with labeled arcs.' },
        { minutes: 5, title: 'Hands-On Number-Line Transfer', studio: 'manipulatives', note: 'Test two problems with student-drawn arcs.' },
        { minutes: 4, title: '1-Minute Math Quick Check', studio: 'math_check', note: 'Quick check on core add/sub fluency.' }
      ],
      weekDays: ['number_line', 'manipulatives', 'number_line', 'math', 'math_check'],
      studentPacketLink: { label: 'Grades 6\u201312 Rational Operations Practice', href: 'packets-math-secondary.html#strand=rational_ops' },
      pathwayLink: { label: 'Guided Math Pathway (Integers)', href: 'packets-math-pathway.html#step=11' }
    },
    {
      id: 'clocks-elapsed-time',
      areaId: 'math',
      label: 'Misreads near-hour hands or jumps past :60 on elapsed-time problems',
      shortName: 'Clocks & Elapsed Time',
      groupLabel: 'Triage · Clocks & Time',
      why: 'Bridging across the friendly :00 hour on a number line prevents base-100 subtraction mistakes like 4:10 − 3:45 = 65.',
      contrastTip: 'Show 3:55 (hour hand almost on 4, still in the 3 o’clock zone) next to 4:05 before jumping across :00 with hills and rocks.',
      suggestedWords: [],
      quick10: [
        { minutes: 7, title: 'Near-Hour Clocks & Elapsed Jumps', studio: 'time', note: 'Check hour zone first, then jump to friendly :00.' },
        { minutes: 3, title: 'Hands-On Clock Check', studio: 'manipulatives', note: 'Set start and end times directly on the clock.' }
      ],
      block20: [
        { minutes: 5, title: 'Analog Hour-Zone Warm-Up', studio: 'time', note: 'Contrast near-hour times (:50, :55) with :05.' },
        { minutes: 7, title: 'Elapsed Time Mountains & Hills', studio: 'time', note: 'Hop to :00, add hours, then finish minutes.' },
        { minutes: 4, title: 'Interactive Clock Manipulative', studio: 'manipulatives', note: 'Students spin and justify elapsed duration.' },
        { minutes: 4, title: 'Schedule Story Check', studio: 'word_problem', note: 'Solve one short schedule word problem.' }
      ],
      weekDays: ['time', 'manipulatives', 'time', 'word_problem', 'math_check']
    },
    {
      id: 'word-problems-schemas',
      areaId: 'math',
      label: 'Grabs random numbers and guesses which operation to use in word problems',
      shortName: 'Word-Problem Schemas',
      groupLabel: 'Triage · Schemas',
      why: 'Naming the story structure and mapping a bar diagram before computing stops keyword guessing.',
      contrastTip: 'Contrast two stories with the exact same numbers (e.g., 12 and 4): one joining total parts vs one comparing how many more.',
      suggestedWords: [],
      quick10: [
        { minutes: 7, title: 'Schema & Bar-Model Routine', studio: 'word_problem', note: 'Cover numbers first (numberless read) -> name schema -> map tape diagram -> equation + unit.' },
        { minutes: 3, title: '1-Minute Math Quick Check', studio: 'math_check', note: 'Confirm calculation fluency is ready.' }
      ],
      block20: [
        { minutes: 4, title: 'Math Fact Strategy Warm-Up', studio: 'math', note: 'Quick retrieval warm-up for story numbers.' },
        { minutes: 8, title: 'Schema & Bar-Model Routine', studio: 'word_problem', note: 'Use Cover numbers toggle, compare 2 schemas, and map SVG tape diagrams.' },
        { minutes: 4, title: 'Manipulatives Representation Check', studio: 'manipulatives', note: 'Model part-whole or comparison bars hands-on.' },
        { minutes: 4, title: '1-Minute Math Quick Check', studio: 'math_check', note: 'Wrap with fluency progress check.' }
      ],
      weekDays: ['word_problem', 'manipulatives', 'word_problem', 'block:math_schema_20', 'math_check']
    },
    {
      id: 'equations-balance',
      areaId: 'math',
      label: 'Changes only one side or misses the inverse step in equations',
      shortName: 'Balance-Scale Equations',
      groupLabel: 'Triage · Equations',
      why: 'Seeing both sides of a live balance scale tilt when an action is unequal builds true equality intuition.',
      contrastTip: 'Show removing 3 from only the left pan (scale tips) versus removing 3 from BOTH pans (stays level) before writing the inverse step.',
      suggestedWords: [],
      quick10: [
        { minutes: 7, title: 'Two-Pan Balance Equation Model', studio: 'balance', note: 'Demo the 1-sided tilt -> act on BOTH pans (undo +/- then divide) -> substitute to verify.' },
        { minutes: 3, title: 'Signed Jump Verification', studio: 'number_line', note: 'Check integer sign direction on the open line.' }
      ],
      block20: [
        { minutes: 4, title: 'Inverse Fact-Family Warm-Up', studio: 'math', note: 'Link add/sub and mult/div inverse pairs.' },
        { minutes: 8, title: 'Two-Pan Balance Equation Model', studio: 'balance', note: 'Tilt demo -> undo constant then coefficient on BOTH pans -> substitute back.' },
        { minutes: 4, title: 'Interactive Balance Scale Practice', studio: 'manipulatives', note: 'Students balance one target equation hands-on.' },
        { minutes: 4, title: 'Signed Check on Number Line', studio: 'number_line', note: 'Double-check negative solution steps visually.' }
      ],
      weekDays: ['balance', 'manipulatives', 'number_line', 'balance', 'block:algebra_balance_20'],
      liveStudioLinks: ['ratio', 'coord'],
      studentPacketLink: { label: 'Grades 6\u201312 Proportions & Algebra Practice', href: 'packets-math-secondary.html#strand=proportions_algebra' },
      pathwayLink: { label: 'Grades 6\u201312 3-Strand Math Placement Check', href: 'packets-math-placement.html' }
    },
    {
      id: 'ratios-proportions',
      areaId: 'math',
      label: 'Adds instead of scaling ratios, or loses track of unit rates and percents (Grades 6\u201312)',
      shortName: 'Ratios & Proportions',
      groupLabel: 'Triage \u00b7 Ratios & Proportions',
      why: 'Aligned double number lines make multiplicative scaling and unit-rate hops visible so students stop adding the same constant to both quantities.',
      contrastTip: 'Show scaling 2:3 by \u00d73 to get 6:9 on a double number line directly beside the additive trap (+4 to both -> 6:7) and ask which keeps the rate constant.',
      suggestedWords: [],
      quick10: [
        { minutes: 6, title: 'Ratios & Double Number Line Model', studio: 'ratio', note: 'Anchor 0:0, find the unit rate (per 1), and scale both lines together.' },
        { minutes: 4, title: '6\u201312 Proportions Practice', studio: 'math_secondary', note: 'Complete 2 parallel unit-rate or percent items.' }
      ],
      block20: [
        { minutes: 8, title: 'Ratios & Double Number Line Model', studio: 'ratio', note: 'Model equivalent ratio jumps, unit rate, and percent benchmarks on aligned lines.' },
        { minutes: 6, title: 'Visual Math Proportion Model', studio: 'visual_math', note: 'Connect double number lines to ratio tables and equations.' },
        { minutes: 6, title: '6\u201312 Proportions Transfer Check', studio: 'math_secondary', note: 'Assign Bridge or Builder proportion items independently.' }
      ],
      weekDays: ['ratio', 'visual_math', 'ratio', 'math_secondary', 'math_check'],
      liveStudioLinks: ['ratio', 'fractions', 'balance'],
      studentPacketLink: { label: 'Grades 6\u201312 Proportions & Algebra Practice', href: 'packets-math-secondary.html#strand=proportions_algebra' },
      pathwayLink: { label: 'Guided Math Pathway (Step 14 \u00b7 Ratios)', href: 'packets-math-pathway.html#step=14' }
    },
    {
      id: 'secondary-geometry-data',
      areaId: 'math',
      label: 'Inverts slope (run/rise), swaps area vs. perimeter, or misses coordinate/data steps (Grades 6\u201312)',
      shortName: 'Slope, Geometry & Data (6\u201312)',
      groupLabel: 'Triage \u00b7 6\u201312 Geometry & Data',
      why: 'Pairing visual slope triangles, labeled coordinate quadrants, and ordered dot/box plots locks formulas to meaning before symbolic practice.',
      contrastTip: 'Sketch a rise-over-run staircase triangle (vertical rise \u0394y first, horizontal run \u0394x second) beside an inverted run/rise non-example, or contrast tiles covering inside area vs. fence lengths around perimeter.',
      suggestedWords: [],
      quick10: [
        { minutes: 6, title: 'Coordinate Plane & Slope Studio', studio: 'coord', note: 'Model rise-over-run slope triangles and quadrant coordinates live on screen.' },
        { minutes: 4, title: 'Geometry, Angles & Volume Studio', studio: 'geom', note: 'Contrast inside area vs. perimeter or angle/volume formulas visually.' }
      ],
      block20: [
        { minutes: 7, title: 'Coordinate Plane & Slope Studio', studio: 'coord', note: 'Plot points, trace rise/run triangles, and connect linear rate to y = mx + b.' },
        { minutes: 7, title: 'Geometry, Angles & Volume Studio', studio: 'geom', note: 'Model area, perimeter, right triangles, and 3D volume step by step.' },
        { minutes: 6, title: '6\u201312 Geometry & Data Practice', studio: 'math_secondary', note: 'Assign Bridge or Core Builder parallel practice with Hint Ladder on.' }
      ],
      weekDays: ['coord', 'geom', 'data', 'math_secondary', 'math_studio'],
      liveStudioLinks: ['coord', 'geom', 'data'],
      studentPacketLink: { label: 'Open Grades 6\u201312 Geometry & Data Studio', href: 'packets-math-secondary.html#strand=geometry' },
      pathwayLink: { label: 'Grades 6\u201312 3-Strand Math Placement Check', href: 'packets-math-placement.html' }
    }
  ];

  function cleanStr(v, max) {
    return String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max || 200);
  }

  function cleanCodeName(raw) {
    var t = String(raw == null ? '' : raw);
    try {
      t = (t.normalize ? t.normalize('NFC') : t).replace(new RegExp('[^\\p{L}\\p{M}\\p{N} ._-]+', 'gu'), '');
    } catch (_) {
      t = t.replace(/[^\w .-]+/g, '');
    }
    return t.replace(/\s+/g, ' ').trim().slice(0, 40).trim();
  }

  function parseLearners(raw) {
    var arr = Array.isArray(raw) ? raw : String(raw || '').split(/[\r\n,;]+/);
    var out = [];
    for (var i = 0; i < arr.length && out.length < 6; i++) {
      var c = cleanCodeName(arr[i]);
      if (c && c !== 'SmallGroup' && out.indexOf(c) < 0) out.push(c);
    }
    return out;
  }

  function escHtml(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  var ACTIVITY_TO_TRIAGE = Object.create(null);
  ACTIVITY_TO_TRIAGE.manipulation = { areaId: 'reading-phonics', signalId: 'single-sound-swap', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.blending = { areaId: 'reading-phonics', signalId: 'sound-blending', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.counting = { areaId: 'reading-phonics', signalId: 'sound-blending', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.isolation = { areaId: 'reading-phonics', signalId: 'sound-blending', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.segmentation = { areaId: 'reading-phonics', signalId: 'sound-blending', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.spelling_bee = { areaId: 'reading-phonics', signalId: 'encoding-dictation', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.orthography = { areaId: 'reading-phonics', signalId: 'encoding-dictation', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.syllable_blending = { areaId: 'reading-phonics', signalId: 'big-words', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.heart_words = { areaId: 'reading-phonics', signalId: 'single-sound-swap', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.heart_words_items = { areaId: 'reading-phonics', signalId: 'single-sound-swap', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.word_chain = { areaId: 'reading-phonics', signalId: 'single-sound-swap', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.word_chain_items = { areaId: 'reading-phonics', signalId: 'single-sound-swap', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.sound_box_dictation = { areaId: 'reading-phonics', signalId: 'encoding-dictation', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.sound_box_dictation_items = { areaId: 'reading-phonics', signalId: 'encoding-dictation', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.contrast_warmup = { areaId: 'reading-phonics', signalId: 'sound-blending', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.decodable_transfer = { areaId: 'fluency-comp', signalId: 'choppy-reading', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.decodable_minibook = { areaId: 'fluency-comp', signalId: 'choppy-reading', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.cognate_match = { areaId: 'vocab-writing', signalId: 'word-meaning', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.cognate_match_items = { areaId: 'vocab-writing', signalId: 'word-meaning', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.vocab_meaning = { areaId: 'vocab-writing', signalId: 'word-meaning', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.vocab_word = { areaId: 'vocab-writing', signalId: 'word-meaning', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.vocab_blank = { areaId: 'vocab-writing', signalId: 'word-meaning', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.vocab_picture = { areaId: 'vocab-writing', signalId: 'word-meaning', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.vocab_picture_word = { areaId: 'vocab-writing', signalId: 'word-meaning', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.vocab_example_sort = { areaId: 'vocab-writing', signalId: 'word-meaning', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.vocab_context_clue = { areaId: 'vocab-writing', signalId: 'word-meaning', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.vocab_word_parts = { areaId: 'reading-phonics', signalId: 'big-words', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.vocab_own_it = { areaId: 'vocab-writing', signalId: 'short-sentences', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.tiered_writing = { areaId: 'vocab-writing', signalId: 'short-sentences', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.read_along = { areaId: 'fluency-comp', signalId: 'choppy-reading', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.maze = { areaId: 'fluency-comp', signalId: 'comprehension-drift', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.orf = { areaId: 'fluency-comp', signalId: 'choppy-reading', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.nwf = { areaId: 'reading-phonics', signalId: 'sound-blending', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.math_ccc = { areaId: 'math', signalId: 'math-facts-slow', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.math_fluency = { areaId: 'math', signalId: 'math-facts-slow', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.math_rehearsal = { areaId: 'math', signalId: 'math-facts-slow', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.math_computation = { areaId: 'math', signalId: 'math-facts-slow', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.math_comp_practice = { areaId: 'math', signalId: 'regrouping-place-value', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.missing_number = { areaId: 'math', signalId: 'equations-balance', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.quantity_discrimination = { areaId: 'math', signalId: 'number-line-integers', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.math_number_sense = { areaId: 'math', signalId: 'number-line-integers', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.manip_base_ten = { areaId: 'math', signalId: 'regrouping-place-value', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.manip_fraction_bars = { areaId: 'math', signalId: 'fractions-compare', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.manip_number_line = { areaId: 'math', signalId: 'number-line-integers', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.manip_area_model = { areaId: 'math', signalId: 'multi-digit-multiply', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.manip_balance = { areaId: 'math', signalId: 'equations-balance', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.manip_balance_scale = { areaId: 'math', signalId: 'equations-balance', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.manip_clock = { areaId: 'math', signalId: 'clocks-elapsed-time', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.word_problem = { areaId: 'math', signalId: 'word-problems-schemas', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.math_visual_routine = { areaId: 'math', signalId: 'regrouping-place-value', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.math_visual_practice = { areaId: 'math', signalId: 'regrouping-place-value', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.math_studio_worksheet = { areaId: 'math', signalId: 'regrouping-place-value', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.math_placement_item = { areaId: 'math', signalId: 'equations-balance', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.math_placement_summary = { areaId: 'math', signalId: 'equations-balance', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.hs_math_placement = { areaId: 'math', signalId: 'equations-balance', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.math_sec_rational = { areaId: 'math', signalId: 'number-line-integers', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.math_sec_algebra = { areaId: 'math', signalId: 'equations-balance', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.math_sec_geometry = { areaId: 'math', signalId: 'secondary-geometry-data', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.math_secondary = { areaId: 'math', signalId: 'equations-balance', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.coord_teach = { areaId: 'math', signalId: 'secondary-geometry-data', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.ratio_teach = { areaId: 'math', signalId: 'ratios-proportions', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.geom_teach = { areaId: 'math', signalId: 'secondary-geometry-data', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.data_teach = { areaId: 'math', signalId: 'secondary-geometry-data', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.ratio = { areaId: 'math', signalId: 'ratios-proportions', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.coord = { areaId: 'math', signalId: 'secondary-geometry-data', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.geom = { areaId: 'math', signalId: 'secondary-geometry-data', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.data = { areaId: 'math', signalId: 'secondary-geometry-data', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.sentence_teach = { areaId: 'vocab-writing', signalId: 'short-sentences', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.spelling_teach = { areaId: 'reading-phonics', signalId: 'encoding-dictation', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.chain_teach = { areaId: 'reading-phonics', signalId: 'single-sound-swap', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.vocab_teach = { areaId: 'vocab-writing', signalId: 'word-meaning', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.fluency_teach = { areaId: 'fluency-comp', signalId: 'choppy-reading', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.morphology_teach = { areaId: 'reading-phonics', signalId: 'big-words', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.comp_model = { areaId: 'fluency-comp', signalId: 'comprehension-drift', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.comp_evidence_click = { areaId: 'fluency-comp', signalId: 'comprehension-drift', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.comp_passage_item = { areaId: 'fluency-comp', signalId: 'comprehension-drift', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.comp_organizer = { areaId: 'fluency-comp', signalId: 'comprehension-drift', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.comp_reflect = { areaId: 'fluency-comp', signalId: 'comprehension-drift', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.comprehension = { areaId: 'fluency-comp', signalId: 'comprehension-drift', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.comprehension_items = { areaId: 'fluency-comp', signalId: 'comprehension-drift', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.gram_spot = { areaId: 'vocab-writing', signalId: 'short-sentences', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.gram_clause_build = { areaId: 'vocab-writing', signalId: 'short-sentences', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.gram_sort = { areaId: 'vocab-writing', signalId: 'short-sentences', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.gram_paragraph_edit = { areaId: 'vocab-writing', signalId: 'short-sentences', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.gram_clause_tag = { areaId: 'vocab-writing', signalId: 'short-sentences', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.gram_choice = { areaId: 'vocab-writing', signalId: 'short-sentences', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.gram_model = { areaId: 'vocab-writing', signalId: 'short-sentences', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.grammar = { areaId: 'vocab-writing', signalId: 'short-sentences', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.grammar_items = { areaId: 'vocab-writing', signalId: 'short-sentences', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.morph_model = { areaId: 'reading-phonics', signalId: 'big-words', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.morph_peel = { areaId: 'reading-phonics', signalId: 'big-words', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.morph_meaning = { areaId: 'reading-phonics', signalId: 'big-words', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.morph_build = { areaId: 'reading-phonics', signalId: 'big-words', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.morph_context = { areaId: 'reading-phonics', signalId: 'big-words', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.morph_syllable_sort = { areaId: 'reading-phonics', signalId: 'big-words', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.morphology = { areaId: 'reading-phonics', signalId: 'big-words', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.morphology_items = { areaId: 'reading-phonics', signalId: 'big-words', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.hs_placement_item = { areaId: 'reading-phonics', signalId: 'big-words', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.hs_placement_summary = { areaId: 'reading-phonics', signalId: 'big-words', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.hs_reading_placement = { areaId: 'reading-phonics', signalId: 'big-words', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.pathway_step = { areaId: 'reading-phonics', signalId: 'single-sound-swap', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.pathway_needs_teacher = { areaId: 'reading-phonics', signalId: 'single-sound-swap', intensityId: 'block-20' };
  ACTIVITY_TO_TRIAGE.guided_math_pathway = { areaId: 'math', signalId: 'regrouping-place-value', intensityId: 'block-20' };

  var SIGNAL_GUIDED_PATHWAY = {
    'sound-blending': { studio: 'reading_pathway', step: 1 },
    'single-sound-swap': { studio: 'reading_pathway', step: 4 },
    'encoding-dictation': { studio: 'reading_pathway', step: 5 },
    'big-words': { studio: 'reading_pathway', step: 9 },
    'choppy-reading': { studio: 'reading_pathway', step: 8 },
    'comprehension-drift': { studio: 'reading_pathway', step: 14 },
    'word-meaning': { studio: 'reading_pathway', step: 11 },
    'short-sentences': { studio: 'reading_pathway', step: 12 },
    'math-facts-slow': { studio: 'math_pathway', step: 1 },
    'regrouping-place-value': { studio: 'math_pathway', step: 2 },
    'multi-digit-multiply': { studio: 'math_pathway', step: 5 },
    'fractions-compare': { studio: 'math_pathway', step: 7 },
    'number-line-integers': { studio: 'math_pathway', step: 3 },
    'clocks-elapsed-time': { studio: 'math_pathway', step: 9 },
    'word-problems-schemas': { studio: 'math_pathway', step: 6 },
    'equations-balance': { studio: 'math_pathway', step: 10 },
    'ratios-proportions': { studio: 'math_pathway', step: 20 },
    'secondary-geometry-data': { studio: 'math_pathway', step: 18 }
  };

  function resolveReadingSignalFromContext(opts) {
    var o = opts || {};
    var hint = [cleanStr(o.topic || o.skillId || '', 80), cleanStr(o.strand || '', 60), cleanStr(o.studio || '', 60)].filter(Boolean).join(' ').toLowerCase();
    var step = Number(o.step);
    if (/spell|dictat|encod|elkonin|orthog/.test(hint)) return { areaId: 'reading-phonics', signalId: 'encoding-dictation' };
    if (/morph|prefix|suffix|root|multisyllab/.test(hint)) return { areaId: 'reading-phonics', signalId: 'big-words' };
    if (/fluen|wcpm|oral|prosod|echo/.test(hint)) return { areaId: 'fluency-comp', signalId: 'choppy-reading' };
    if (/comp|main.?idea|infer|evidenc|claim|argument/.test(hint)) return { areaId: 'fluency-comp', signalId: 'comprehension-drift' };
    if (/vocab|meaning|context.?clue/.test(hint)) return { areaId: 'vocab-writing', signalId: 'word-meaning' };
    if (/gramm|syntax|sentenc|clause|conjunct/.test(hint)) return { areaId: 'vocab-writing', signalId: 'short-sentences' };
    if (/phonem|blend|segment|rhyme|letter.?sound|initial/.test(hint)) return { areaId: 'reading-phonics', signalId: 'sound-blending' };
    if (Number.isInteger(step) && step >= 1 && step <= 16) {
      if (step <= 2) return { areaId: 'reading-phonics', signalId: 'sound-blending' };
      if (step <= 7) return { areaId: 'reading-phonics', signalId: 'single-sound-swap' };
      if (step === 8) return { areaId: 'reading-phonics', signalId: 'encoding-dictation' };
      if (step <= 10 || step === 13) return { areaId: 'reading-phonics', signalId: 'big-words' };
      if (step === 11) return { areaId: 'vocab-writing', signalId: 'word-meaning' };
      if (step === 12 || step === 15) return { areaId: 'vocab-writing', signalId: 'short-sentences' };
      return { areaId: 'fluency-comp', signalId: 'comprehension-drift' };
    }
    return null;
  }

  function buildGuidedPathwayLink(signalId, learners) {
    var cfg = Object.prototype.hasOwnProperty.call(SIGNAL_GUIDED_PATHWAY, signalId) ? SIGNAL_GUIDED_PATHWAY[signalId] : null;
    if (!cfg) return null;
    var info = STUDIO_INFO[cfg.studio];
    if (!info) return null;
    var isMath = cfg.studio === 'math_pathway';
    var list = Array.isArray(learners) ? learners : [];
    var hash;
    if (list.length > 1) {
      var rosterVal = list.map(function (c) { return encodeURIComponent(c) + ':' + cfg.step; }).join(',');
      hash = 'zen=1&' + (isMath ? 'kiosk' : 'roster') + '=' + rosterVal;
    } else if (list.length === 1) {
      hash = 'step=' + cfg.step + '&student=' + encodeURIComponent(list[0]) + '&zen=1';
    } else {
      hash = 'step=' + cfg.step + '&zen=1';
    }
    return {
      studio: cfg.studio,
      step: cfg.step,
      label: 'Launch ' + info.label + ' (Step ' + cfg.step + ')',
      href: info.href + '#' + hash
    };
  }

  function resolveMathSignalFromContext(activityKey, opts) {
    var o = opts || {};
    var form = cleanStr(o.form || '', 48).toLowerCase();
    var matKind = cleanStr(o.matKind || '', 48).toLowerCase();
    var topic = cleanStr(o.topic || o.skillId || o.strand || o.studio || '', 80).toLowerCase();
    var hint = [form, matKind, topic].filter(Boolean).join(' ');
    if (/ms_geo|geometry_data|geometry|geom|slope|pythag|coordinate|coord|volume|angle|trig|median|iqr|data.?plot/.test(hint)) {
      return 'secondary-geometry-data';
    }
    if (/ratio|proportion|unit.?rate|double.?number|percent|pct_base/.test(hint)) {
      return 'ratios-proportions';
    }
    if (form === 'wordprob-teach' || form === 'wp-practice' || matKind === 'word_problem' || /word.?prob|schema|story|bar.?model|tape/.test(hint)) {
      return 'word-problems-schemas';
    }
    if (form === 'fr-practice' || form === 'fraction-teach' || matKind === 'fraction_bars' || /fraction|strip|denom|numer|equiv/.test(hint)) {
      return 'fractions-compare';
    }
    if (form === 'pv-practice' || form === 'place-value-studio' || matKind === 'place_value' || matKind === 'digit_columns' || /place.?val|base.?ten|regroup|borrow|carry|column/.test(hint)) {
      return 'regrouping-place-value';
    }
    if (form === 'am-practice' || form === 'area-model-studio' || matKind === 'area_model' || matKind === 'equal_groups' || /area.?model|partial.?prod|multi.?digit|equal.?group|array/.test(hint)) {
      return 'multi-digit-multiply';
    }
    if (form === 'tm-practice' || form === 'time-studio' || /clock|elapsed|time/.test(hint)) {
      return 'clocks-elapsed-time';
    }
    if (form === 'bs-practice' || form === 'balance-studio' || matKind === 'balance_scale' || /balance|equation|algebra|ms_alg|prop|linear|inequal/.test(hint)) {
      return 'equations-balance';
    }
    if (form === 'nl-practice' || form === 'number-line-studio' || matKind === 'number_line' || /number.?line|jump|integer|decimal|signed|ms_rat|rational|percent/.test(hint)) {
      return 'number-line-integers';
    }
    if (matKind === 'ten_frame' || /fact|ten.?frame|make.?10|double|subit/.test(hint)) {
      return 'math-facts-slow';
    }
    var step = Number(o.step);
    if (Number.isInteger(step) && step >= 1 && step <= 20) {
      if (step === 1) return 'math-facts-slow';
      if (step === 2 || step === 4) return 'regrouping-place-value';
      if (step === 3 || step === 11) return 'number-line-integers';
      if (step === 5 || step === 6 || step === 12) return 'multi-digit-multiply';
      if (step === 7 || step === 8) return 'fractions-compare';
      if (step === 9) return 'clocks-elapsed-time';
      if (step === 10 || step === 13) return 'equations-balance';
      if (step === 20) return 'ratios-proportions';
      if (step >= 15 && step <= 17) return 'equations-balance';
      return 'secondary-geometry-data';
    }
    return '';
  }

  function parseTriageHash(hashStr) {
    var raw = String(hashStr || '').replace(/^#/, '').trim();
    if (!raw) return null;
    var parts = raw.split('&');
    var isTriage = false;
    var areaRaw = '';
    var signalRaw = '';
    var guidedStep = 0;
    var intensityRaw = '';
    var learnersRaw = '';
    var wordsRaw = '';
    for (var i = 0; i < parts.length; i++) {
      var seg = String(parts[i] || '').trim();
      if (!seg) continue;
      var eq = seg.indexOf('=');
      if (eq < 0) {
        if (seg.toLowerCase() === 'triage') isTriage = true;
        continue;
      }
      var key = seg.slice(0, eq).trim().toLowerCase();
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
      var rawVal = seg.slice(eq + 1);
      var val = '';
      try { val = decodeURIComponent(rawVal.replace(/\+/g, ' ')); } catch (_) { val = rawVal; }
      val = cleanStr(val, 240);
      if (key === 'triage') isTriage = true;
      else if (key === 'area') areaRaw = val.toLowerCase();
      else if (key === 'signal') signalRaw = val.toLowerCase();
      else if (key === 'guidedstep' && /^(?:1[4-9]|20)$/.test(val)) guidedStep = Number(val);
      else if (key === 'intensity') intensityRaw = val.toLowerCase();
      else if (key === 'learners') learnersRaw = val;
      else if (key === 'words') wordsRaw = val;
    }
    if (!isTriage) return null;
    var area = getArea(areaRaw);
    var signal = area ? getSignal(signalRaw, area.id) : getSignal(signalRaw);
    if (!area && signal) area = getArea(signal.areaId);
    var intensity = getIntensity(intensityRaw);
    return {
      guidedStep: area && area.id === 'math' ? guidedStep : 0,
      isTriage: true,
      areaId: area ? area.id : '',
      signalId: signal ? signal.id : '',
      intensityId: intensity ? intensity.id : '',
      learners: parseLearners(learnersRaw),
      words: parseWords(wordsRaw)
    };
  }

  function recommendFromActivity(activityId, opts) {
    var key = String(activityId || '').trim().toLowerCase();
    if (!key) return null;
    if (key === 'hs_rti_problem' || key === 'math_pathway') key = 'guided_math_pathway';
    var entry = Object.prototype.hasOwnProperty.call(ACTIVITY_TO_TRIAGE, key) ? ACTIVITY_TO_TRIAGE[key] : null;
    if (!entry) {
      if (key.indexOf('comp_') === 0) entry = { areaId: 'fluency-comp', signalId: 'comprehension-drift', intensityId: 'block-20' };
      else if (key.indexOf('gram_') === 0) entry = { areaId: 'vocab-writing', signalId: 'short-sentences', intensityId: 'block-20' };
      else if (key.indexOf('morph_') === 0) entry = { areaId: 'reading-phonics', signalId: 'big-words', intensityId: 'block-20' };
      else if (key.indexOf('hs_placement_') === 0) entry = { areaId: 'reading-phonics', signalId: 'big-words', intensityId: 'block-20' };
    }
    if (!entry) return null;
    var o = opts || {};
    var areaId = entry.areaId;
    var signalId = entry.signalId;
    if (areaId === 'math' && (key === 'guided_math_pathway' || key === 'math_studio_worksheet' || key === 'math_visual_routine' || key === 'math_visual_practice' || key === 'math_placement_item' || key === 'math_placement_summary' || key === 'hs_math_placement' || key === 'math_secondary' || key === 'math_sec_rational' || key === 'math_sec_algebra' || key === 'math_sec_geometry')) {
      var specific = resolveMathSignalFromContext(key, o);
      if (specific) signalId = specific;
    } else if (key === 'pathway_step' || key === 'pathway_needs_teacher' || key === 'hs_reading_placement' || key.indexOf('hs_placement_') === 0) {
      var readMatch = resolveReadingSignalFromContext(o);
      if (readMatch) {
        areaId = readMatch.areaId;
        signalId = readMatch.signalId;
      }
    }
    var inten = getIntensity(o.intensityId) ? o.intensityId : entry.intensityId;
    var learners = parseLearners(o.learners);
    var words = parseWords(o.words);
    var parts = ['triage', 'area=' + encodeURIComponent(areaId), 'signal=' + encodeURIComponent(signalId)];
    var level = Number(o.step);
    if (key === 'guided_math_pathway' && Number.isInteger(level) && level >= 14 && level <= 20) {
      parts.push('guidedStep=' + level);
    }
    if (inten && inten !== 'block-20') parts.push('intensity=' + encodeURIComponent(inten));
    if (learners.length) parts.push('learners=' + encodeURIComponent(learners.join(',')));
    if (words.length) parts.push('words=' + encodeURIComponent(words.slice(0, 12).join(',')));
    return {
      areaId: areaId,
      signalId: signalId,
      intensityId: inten,
      href: 'packets-lesson-block.html#' + parts.join('&')
    };
  }

  function buildTriageReferenceCardHtml() {
    var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; connect-src 'none'; form-action 'none'; base-uri 'none'";
    var css = [
      '@page{size:letter landscape;margin:7mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:7mm;font-family:Arial,Helvetica,sans-serif;font-size:9px;line-height:1.28;color:#142422;background:#fff}',
      'header{display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px solid #124e45;padding-bottom:3px;margin-bottom:6px}',
      'h1{margin:0;font-size:14px;color:#124e45}',
      '.scope{font-size:8.5px;color:#475569;margin:0}',
      '.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}',
      '.area{border:1px solid #b6cbc7;border-radius:4px;padding:4px 5px;break-inside:avoid}',
      '.area h2{margin:0 0 3px;font-size:10.5px;color:#124e45;border-bottom:1px solid #dce8e5;padding-bottom:1px}',
      'table{width:100%;border-collapse:collapse;font-size:8px}',
      'th,td{border:1px solid #d5e0dd;padding:2px 3px;text-align:left;vertical-align:top}',
      'th{background:#eef5f3;font-weight:700}',
      '.sig{font-weight:700;color:#142422}',
      'footer{margin-top:5px;font-size:8px;color:#475569;display:flex;justify-content:space-between}',
      '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}',
      '@media (forced-colors:active){body,header,footer,.area,table,th,td{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}',
      '@media print{body{padding:0}}'
    ].join('');

    var sections = AREAS.map(function (area) {
      var rows = getSignalsForArea(area.id).map(function (sig) {
        var b20 = sig.block20.map(function (st) {
          var info = Object.prototype.hasOwnProperty.call(STUDIO_INFO, st.studio) ? STUDIO_INFO[st.studio] : null;
          return st.minutes + 'm ' + (info ? info.label.replace(/ Studio$/, '') : st.studio);
        }).join(' → ');
        var wk = sig.weekDays.map(function (tok, i) {
          return DAY_NAMES[i] + ':' + resolveWeekTokenLabel(tok).replace(/ Studio$/, '');
        }).join(' · ');
        return '<tr>'
          + '<td><span class="sig">' + escHtml(sig.shortName) + '</span><br>' + escHtml(sig.label) + '</td>'
          + '<td>' + escHtml(b20) + '<br><em>5-day:</em> ' + escHtml(wk) + '</td>'
          + '<td>' + escHtml(sig.contrastTip) + '</td>'
          + '</tr>';
      }).join('');
      return '<section class="area">'
        + '<h2>' + escHtml(area.label) + '</h2>'
        + '<table aria-label="Direct instruction triage pathways"><thead><tr><th scope="col">Signal (What You Notice)</th><th scope="col">20-Min Block &amp; 5-Day Pathway</th><th scope="col">DI Contrast Tip</th></tr></thead>'
        + '<tbody>' + rows + '</tbody></table>'
        + '</section>';
    }).join('');

    return '<!doctype html>\n<html lang="en">\n<head>\n'
      + '<meta charset="utf-8">\n'
      + '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
      + '<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n'
      + '<meta name="referrer" content="no-referrer">\n'
      + '<title>AlloFlow — Intervention Decision-Tree &amp; DI Contrast Desk Card</title>\n'
      + '<style>' + css + '</style>\n</head>\n<body>\n'
      + '<header><h1>AlloFlow — Intervention Decision-Tree &amp; DI Contrast Desk Card</h1>'
      + '<p class="scope">' + escHtml(SCOPE_NOTE) + '</p></header>\n'
      + '<main><div class="grid">' + sections + '</div></main>\n'
      + '<footer><span>Zero AI · Zero accounts · Code names only · Print landscape on 1 sheet</span>'
      + '<span>4 areas · ' + SIGNALS.length + ' signals · Interactive triage: packets-lesson-block.html#triage</span></footer>\n'
      + '</body>\n</html>\n';
  }

  function parseWords(raw) {
    var arr = Array.isArray(raw) ? raw : String(raw || '').split(/[\r\n,;]+/);
    var out = [];
    var seen = Object.create(null);
    for (var i = 0; i < arr.length && out.length < 16; i++) {
      var w = cleanStr(arr[i], 40).replace(/[^A-Za-z'-]/g, '');
      if (!w) continue;
      var k = w.toLowerCase();
      if (!seen[k]) {
        seen[k] = true;
        out.push(w);
      }
    }
    return out;
  }

  function getArea(areaId) {
    for (var i = 0; i < AREAS.length; i++) {
      if (AREAS[i].id === areaId) return AREAS[i];
    }
    return null;
  }

  function getSignal(signalId, areaId) {
    for (var i = 0; i < SIGNALS.length; i++) {
      if (SIGNALS[i].id === signalId && (!areaId || SIGNALS[i].areaId === areaId)) return SIGNALS[i];
    }
    return null;
  }

  function getSignalsForArea(areaId) {
    return SIGNALS.filter(function (s) { return s.areaId === areaId; });
  }

  function getIntensity(intensityId) {
    for (var i = 0; i < INTENSITIES.length; i++) {
      if (INTENSITIES[i].id === intensityId) return INTENSITIES[i];
    }
    return null;
  }

  function parseProblems(raw) {
    var arr = Array.isArray(raw) ? raw : String(raw || '').split(/[\r\n;]+/);
    var out = [];
    var seen = Object.create(null);
    for (var i = 0; i < arr.length && out.length < 12; i++) {
      var p = cleanStr(arr[i], 80);
      if (!p) continue;
      var k = p.toLowerCase();
      if (!seen[k]) {
        seen[k] = true;
        out.push(p);
      }
    }
    return out;
  }

  function buildStudioHref(studioKey, learners, words, problems) {
    var key = String(studioKey || '').trim().toLowerCase();
    var info = Object.prototype.hasOwnProperty.call(STUDIO_INFO, key) ? STUDIO_INFO[key] : null;
    if (!info) return { key: key, label: 'Packets Home', href: 'packets.html' };
    var parts = [];
    if (info.rosterKiosk && learners.length) {
      parts.push('roster=' + encodeURIComponent(learners.join(',')));
    }
    if (info.wordsParam && words.length) {
      parts.push(info.wordsParam + '=' + encodeURIComponent(words.slice(0, 12).join(',')));
    }
    if (info.supportsLearners && learners.length) {
      parts.push('learners=' + encodeURIComponent(learners.join(',')));
    }
    if (info.supportsWords && words.length) {
      parts.push('words=' + encodeURIComponent(words.join(',')));
    }
    if (info.supportsProblems && Array.isArray(problems) && problems.length) {
      parts.push('problems=' + encodeURIComponent(problems.slice(0, 12).join('\n')));
    }
    var sep = info.href.indexOf('#') >= 0 ? '&' : '#';
    return {
      key: key,
      label: info.label,
      href: parts.length ? (info.href + sep + parts.join('&')) : info.href
    };
  }

  function guidedMathPlan(level, area, signal, intensity, learners) {
    var lesson = MATH_FOLLOW_UP[level];
    var short = intensity.id === 'quick-10';
    var cue = [
      'Compare rise divided by run with run divided by rise. Count both changes in the same direction.',
      'Check the intersection in both equations. A point on just one line is not a solution.',
      'Expand a power into repeated factors. Compare multiplying powers with adding their values.',
      'Multiply the factors again. Check both the middle term and the constant.',
      'Locate the side opposite the right angle. Compare finding a leg with finding the hypotenuse.',
      'Find the middle of the ordered list. Move one extreme value and compare the mean and median.',
      'Identify the original amount. Compare the amount of the change with the new total.'
    ][level - 14];
    var model = resolvePathwaySlot('math_model:' + level, learners);
    var practice = resolvePathwaySlot('math_practice:' + level, learners);
    var guided = resolvePathwaySlot('math_pathway:' + level, learners);
    var title = lesson.skill + ' · Step ' + level;
    return {
      areaId: area.id, areaLabel: area.label, signalId: signal.id, signalLabel: lesson.skill,
      intensityId: intensity.id, intensityLabel: intensity.label, title: title, groupLabel: title,
      totalMinutes: short ? 10 : 20, why: 'Model one example, solve another together, then ask for an independent explanation.',
      scopeNote: SCOPE_NOTE, contrastTip: cue, suggestedWords: [],
      steps: [
        { minutes: short ? 3 : 5, title: lesson.topic, studio: 'math_model:' + level, note: cue },
        { minutes: short ? 4 : 8, title: 'Solve together', studio: 'math_pathway:' + level, note: 'Ask the learner to explain the next move before calculating.' },
        { minutes: short ? 3 : 7, title: 'Try a new example', studio: 'math_practice:' + level, note: 'Listen for the strategy. Record whether the learner needed help.' }
      ],
      weekDays: ['math_model:' + level, 'math_pathway:' + level, 'math_practice:' + level, 'math_pathway:' + level, 'math_check:' + level],
      firstStudio: model, liveStudioLinks: [], guidedPathwayLink: { studio: 'math_pathway', step: level, href: guided.href, label: guided.label },
      studentPacketLink: practice, pathwayLink: null
    };
  }

  function recommendPathway(areaId, signalId, intensityId, opts) {
    var o = opts || {};
    var area = getArea(areaId) || AREAS[0];
    var signal = getSignal(signalId, area.id) || getSignalsForArea(area.id)[0] || SIGNALS[0];
    var intensity = getIntensity(intensityId) || INTENSITIES[1];

    var level = Number(o.guidedStep);
    if (area.id === 'math' && Number.isInteger(level) && level >= 14 && level <= 20) {
      return guidedMathPlan(level, area, signal, intensity, parseLearners(o.learners));
    }
    var rawSteps = intensity.id === 'quick-10' ? signal.quick10 : signal.block20;
    var steps = rawSteps.map(function (st) {
      return {
        minutes: st.minutes,
        title: st.title,
        studio: st.studio,
        note: st.note
      };
    });
    var totalMinutes = steps.reduce(function (sum, s) { return sum + (Number(s.minutes) || 0); }, 0);
    var learners = parseLearners(o.learners);
    var words = parseWords(o.words);
    var problems = parseProblems(o.problems);
    var effectiveWords = words.length ? words : signal.suggestedWords.slice();
    var firstStep = steps[0] || { studio: 'phonics' };
    var firstStudio = buildStudioHref(firstStep.studio, learners, effectiveWords, problems);

    var prefix = intensity.id === 'quick-10'
      ? '10-Min '
      : (intensity.id === 'week-5day' ? '5-Day ' : '20-Min ');

    return {
      areaId: area.id,
      areaLabel: area.label,
      signalId: signal.id,
      signalLabel: signal.label,
      intensityId: intensity.id,
      intensityLabel: intensity.label,
      title: prefix + signal.shortName + ' Pathway',
      groupLabel: signal.groupLabel,
      totalMinutes: totalMinutes,
      why: signal.why,
      scopeNote: SCOPE_NOTE,
      contrastTip: signal.contrastTip,
      steps: steps,
      weekDays: signal.weekDays.slice(0, 5),
      suggestedWords: signal.suggestedWords.slice(),
      firstStudio: firstStudio,
      liveStudioLinks: Array.isArray(signal.liveStudioLinks)
        ? signal.liveStudioLinks.map(function (sk) { return buildStudioHref(sk, learners, effectiveWords, problems); })
        : [],
      guidedPathwayLink: buildGuidedPathwayLink(signal.id, learners),
      studentPacketLink: signal.studentPacketLink ? { label: signal.studentPacketLink.label, href: signal.studentPacketLink.href } : null,
      pathwayLink: signal.pathwayLink ? { label: signal.pathwayLink.label, href: signal.pathwayLink.href } : null
    };
  }

  // Weekly plans and timed blocks share these small, validated destinations.
  // No arbitrary URL from a saved schedule is used as a teaching link.
  var MATH_FOLLOW_UP = {
    14: { topic: 'Find slope from two points', model: 'packets-coord-teach.html#preset=slope_two_points_g78', unit: 'ms_geo_u2', skill: 'Slope' },
    15: { topic: 'Graph the intersection of two lines', model: 'packets-coord-teach.html#preset=linear_systems_g89', unit: 'ms_alg_u9', skill: 'Linear systems' },
    16: { topic: 'Exponents and scientific notation', model: 'packets-math-secondary.html#strand=rational&unit=ms_rat_u9&mode=practice', unit: 'ms_rat_u9', skill: 'Exponents' },
    17: { topic: 'Quadratics and factoring', model: 'packets-math-secondary.html#strand=algebra&unit=ms_alg_u10&mode=practice', unit: 'ms_alg_u10', skill: 'Quadratics' },
    18: { topic: 'Use the Pythagorean theorem', model: 'packets-geom-teach.html#preset=geom_pythagorean_g89', unit: 'ms_geo_u7', skill: 'Right triangles' },
    19: { topic: 'Find the mean and median on a dot plot', model: 'packets-data-teach.html#preset=dot-center', unit: 'ms_geo_u8', skill: 'Mean and median' },
    20: { topic: 'Find a percent of a quantity', model: 'packets-ratio-teach.html#preset=percent_of_qty_g67', unit: 'ms_rat_u8', skill: 'Percent change' },
  };

  function resolvePathwaySlot(token, learners) {
    var match = /^(reading_pathway|math_pathway|math_model|math_practice|math_check):([1-9]\d?)$/.exec(String(token || ''));
    if (!match) return null;
    var key = match[1];
    var step = Number(match[2]);
    var isMath = key !== 'reading_pathway';
    if (step > (isMath ? 20 : 16)) return null;
    var codes = (Array.isArray(learners) ? learners : []).map(function (code) {
      return String(code || '').replace(/[,|:;#&=]/g, '').trim().slice(0, 40);
    }).filter(function (code) { return code && code !== 'SmallGroup'; }).slice(0, 6);
    if (key === 'math_pathway' || key === 'reading_pathway') {
      var info = STUDIO_INFO[key];
      var roster = codes.length > 1 ? '&' + (isMath ? 'kiosk' : 'roster') + '=' + codes.map(function (code) {
        return encodeURIComponent(code) + ':' + step;
      }).join(',') : (codes.length === 1 ? '&student=' + encodeURIComponent(codes[0]) : '');
      return { key: key, label: (isMath ? 'Guided Math' : 'Guided Reading') + ' · Step ' + step,
        href: info.href + '#step=' + step + '&zen=1' + roster };
    }
    var lesson = MATH_FOLLOW_UP[step];
    if (!lesson) return null;
    var group = codes.length ? '&learners=' + encodeURIComponent(codes.join(',')) : '';
    if (key === 'math_model') return { key: key, label: lesson.topic, href: lesson.model + group };
    var check = key === 'math_check';
    return { key: key, label: lesson.skill + (check ? ' · Check B' : ' · Practice A'),
      href: 'packets-math-secondary.html#unit=' + lesson.unit + (check ? '&mode=check&form=B' : '&mode=practice&form=A') + group };
  }

  function resolveWeekTokenLabel(token) {
    var tok = String(token || '').trim().toLowerCase();
    var scheduled = resolvePathwaySlot(tok);
    if (scheduled) return scheduled.label;
    if (tok.indexOf('block:') === 0) {
      return 'Block: ' + tok.slice(6).replace(/_/g, ' ');
    }
    var info = Object.prototype.hasOwnProperty.call(STUDIO_INFO, tok) ? STUDIO_INFO[tok] : null;
    return info ? info.label : tok;
  }

  function mountTriageTree(containerEl, opts) {
    if (!containerEl || !containerEl.ownerDocument) return null;
    var doc = containerEl.ownerDocument;
    var o = opts || {};
    var state = {
      step: 1, // 1=area, 2=signal, 3=intensity, 4=result
      areaId: '',
      signalId: '',
      intensityId: ''
    };
    var initSel = o.initialSelection && typeof o.initialSelection === 'object' ? o.initialSelection : null;
    if (initSel && initSel.areaId && initSel.signalId) {
      var initArea = getArea(initSel.areaId);
      var initSig = initArea ? getSignal(initSel.signalId, initArea.id) : null;
      if (initArea && initSig) {
        state.areaId = initArea.id;
        state.signalId = initSig.id;
        var initInten = getIntensity(initSel.intensityId)
          || getIntensity(o.defaultIntensity)
          || getIntensity(o.mode === 'week' ? 'week-5day' : 'block-20');
        state.intensityId = initInten ? initInten.id : 'block-20';
        state.step = 4;
      }
    }

    function selectedPlan() {
      return recommendPathway(state.areaId, state.signalId, state.intensityId, {
        learners: liveLearners(), words: liveWords(),
        guidedStep: initSel && state.signalId === initSel.signalId ? initSel.guidedStep : 0
      });
    }
    function liveLearners() {
      return typeof o.getLearners === 'function' ? o.getLearners() : '';
    }
    function liveWords() {
      return typeof o.getWords === 'function' ? o.getWords() : '';
    }

    containerEl.replaceChildren();
    var rootWrap = doc.createElement('div');
    rootWrap.className = 'tr-tree';

    var introNote = doc.createElement('p');
    introNote.className = 'tr-scope-note';
    introNote.textContent = SCOPE_NOTE + ' Pick what you notice in class to get a ready starting routine.';
    rootWrap.appendChild(introNote);

    var utilityRow = doc.createElement('div');
    utilityRow.className = 'tr-utility actions';
    var cardBtn = doc.createElement('button');
    cardBtn.type = 'button';
    cardBtn.className = 'btn btn-small';
    cardBtn.setAttribute('data-tr-action', 'download-card');
    cardBtn.textContent = 'Download 1-page decision-tree desk card (.html)';
    cardBtn.addEventListener('click', function () {
      var win = doc.defaultView || (typeof window !== 'undefined' ? window : null);
      if (!win || typeof win.Blob !== 'function' || !win.URL || typeof win.URL.createObjectURL !== 'function') {
        liveStatus.textContent = 'Download unavailable in this browser.';
        return;
      }
      var html = buildTriageReferenceCardHtml();
      var blob = new win.Blob([html], { type: 'text/html;charset=utf-8' });
      var url = win.URL.createObjectURL(blob);
      var a = doc.createElement('a');
      a.href = url;
      a.download = 'AlloFlow-Decision-Tree-Desk-Card.html';
      var okDl = false;
      try {
        doc.body.appendChild(a);
        a.click();
        okDl = true;
      } finally {
        if (a.parentNode) a.parentNode.removeChild(a);
        win.setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, okDl ? 1000 : 0);
      }
      if (okDl) liveStatus.textContent = 'Downloaded 1-page Decision-Tree & DI Contrast Desk Card (.html).';
    });
    utilityRow.appendChild(cardBtn);
    rootWrap.appendChild(utilityRow);

    var progressEl = doc.createElement('p');
    progressEl.className = 'tr-progress';
    rootWrap.appendChild(progressEl);

    var bodyEl = doc.createElement('div');
    bodyEl.className = 'tr-body';
    rootWrap.appendChild(bodyEl);

    var liveStatus = doc.createElement('p');
    liveStatus.className = 'tr-status hint';
    liveStatus.setAttribute('role', 'status');
    liveStatus.setAttribute('aria-live', 'polite');
    rootWrap.appendChild(liveStatus);

    containerEl.appendChild(rootWrap);

    function makeHeading(text) {
      var h = doc.createElement('h3');
      h.className = 'tr-heading';
      h.setAttribute('tabindex', '-1');
      h.textContent = text;
      return h;
    }

    function makeNavBar(showBack) {
      var nav = doc.createElement('div');
      nav.className = 'tr-nav actions';
      if (showBack) {
        var backBtn = doc.createElement('button');
        backBtn.type = 'button';
        backBtn.className = 'btn btn-small';
        backBtn.setAttribute('data-tr-nav', 'back');
        backBtn.textContent = 'Back';
        backBtn.addEventListener('click', function () {
          state.step = Math.max(1, state.step - 1);
          render(true);
        });
        nav.appendChild(backBtn);
      }
      var resetBtn = doc.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'btn btn-small';
      resetBtn.setAttribute('data-tr-nav', 'reset');
      resetBtn.textContent = 'Start over';
      resetBtn.addEventListener('click', function () {
        state.step = 1;
        state.areaId = '';
        state.signalId = '';
        state.intensityId = '';
        render(true);
      });
      nav.appendChild(resetBtn);
      return nav;
    }

    function makeChoiceCard(titleText, subText, pressed, attrs, onClick) {
      var btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'tr-card';
      btn.setAttribute('aria-pressed', String(!!pressed));
      if (attrs) {
        Object.keys(attrs).forEach(function (k) { btn.setAttribute(k, attrs[k]); });
      }
      var st = doc.createElement('strong');
      st.className = 'tr-card-title';
      st.textContent = titleText;
      btn.appendChild(st);
      if (subText) {
        var sp = doc.createElement('span');
        sp.className = 'tr-card-sub';
        sp.textContent = subText;
        btn.appendChild(sp);
      }
      btn.addEventListener('click', onClick);
      return btn;
    }

    function render(moveFocus) {
      bodyEl.replaceChildren();
      var heading = null;

      if (state.step === 1) {
        progressEl.textContent = 'Step 1 of 3 · Area';
        heading = makeHeading('Which area do students need support with?');
        bodyEl.appendChild(heading);

        var grid1 = doc.createElement('div');
        grid1.className = 'tr-card-grid';
        AREAS.forEach(function (area) {
          grid1.appendChild(makeChoiceCard(
            area.label,
            area.summary,
            state.areaId === area.id,
            { 'data-tr-area': area.id },
            function () {
              state.areaId = area.id;
              state.signalId = '';
              state.step = 2;
              render(true);
            }
          ));
        });
        bodyEl.appendChild(grid1);
        liveStatus.textContent = moveFocus ? 'Step 1: Choose an area.' : '';
      } else if (state.step === 2) {
        var curArea = getArea(state.areaId) || AREAS[0];
        progressEl.textContent = 'Step 2 of 3 · ' + curArea.label;
        heading = makeHeading('What are you seeing in class?');
        bodyEl.appendChild(heading);

        var grid2 = doc.createElement('div');
        grid2.className = 'tr-card-grid';
        getSignalsForArea(curArea.id).forEach(function (sig) {
          grid2.appendChild(makeChoiceCard(
            sig.label,
            sig.shortName,
            state.signalId === sig.id,
            { 'data-tr-signal': sig.id },
            function () {
              state.signalId = sig.id;
              state.step = 3;
              render(true);
            }
          ));
        });
        bodyEl.appendChild(grid2);
        bodyEl.appendChild(makeNavBar(true));
        liveStatus.textContent = 'Step 2: Choose what you notice for ' + curArea.label + '.';
      } else if (state.step === 3) {
        var curArea3 = getArea(state.areaId) || AREAS[0];
        var curSig3 = getSignal(state.signalId, curArea3.id) || getSignalsForArea(curArea3.id)[0];
        progressEl.textContent = 'Step 3 of 3 · ' + curSig3.shortName;
        heading = makeHeading('How much time do you have?');
        bodyEl.appendChild(heading);

        var grid3 = doc.createElement('div');
        grid3.className = 'tr-card-grid';
        INTENSITIES.forEach(function (inten) {
          var sub = inten.summary;
          if (o.defaultIntensity && o.defaultIntensity === inten.id) {
            sub = 'Recommended here · ' + inten.summary;
          }
          grid3.appendChild(makeChoiceCard(
            inten.label,
            sub,
            state.intensityId === inten.id,
            { 'data-tr-intensity': inten.id },
            function () {
              state.intensityId = inten.id;
              state.step = 4;
              render(true);
            }
          ));
        });
        bodyEl.appendChild(grid3);
        bodyEl.appendChild(makeNavBar(true));
        liveStatus.textContent = 'Step 3: Choose a time or schedule format.';
      } else {
        var rec = selectedPlan();
        progressEl.textContent = 'Recommended Pathway · ' + rec.areaLabel + ' · ' + rec.intensityLabel;
        var card = doc.createElement('div');
        card.className = 'tr-result-card';
        card.setAttribute('data-tr-result', rec.signalId);

        heading = makeHeading(rec.title);
        card.appendChild(heading);

        var whyP = doc.createElement('p');
        whyP.className = 'tr-why';
        whyP.textContent = rec.why;
        card.appendChild(whyP);

        var scopeP = doc.createElement('p');
        scopeP.className = 'tr-scope-badge';
        scopeP.textContent = rec.scopeNote;
        card.appendChild(scopeP);

        var stepsLabel = doc.createElement('p');
        stepsLabel.className = 'tr-subhead';
        stepsLabel.textContent = rec.intensityId === 'week-5day'
          ? 'Mon–Fri rotation'
          : ('Lesson steps (' + rec.totalMinutes + ' min total)');
        card.appendChild(stepsLabel);

        var pillWrap = doc.createElement('ul');
        pillWrap.className = 'tr-pill-list';
        if (rec.intensityId === 'week-5day') {
          rec.weekDays.forEach(function (tok, di) {
            var li = doc.createElement('li');
            li.className = 'tr-pill';
            li.textContent = DAY_NAMES[di] + ': ' + resolveWeekTokenLabel(tok);
            pillWrap.appendChild(li);
          });
        } else {
          rec.steps.forEach(function (st, idx) {
            var li = doc.createElement('li');
            li.className = 'tr-pill';
            var stInfo = Object.prototype.hasOwnProperty.call(STUDIO_INFO, st.studio) ? STUDIO_INFO[st.studio] : null;
            li.textContent = (idx + 1) + '. ' + st.minutes + 'm · ' + (stInfo ? stInfo.label : resolveWeekTokenLabel(st.studio));
            pillWrap.appendChild(li);
          });
        }
        card.appendChild(pillWrap);

        var tipBox = doc.createElement('div');
        tipBox.className = 'tr-contrast-tip';
        var tipStrong = doc.createElement('strong');
        tipStrong.textContent = 'Direct Instruction contrast tip: ';
        tipBox.appendChild(tipStrong);
        tipBox.appendChild(doc.createTextNode(rec.contrastTip));
        card.appendChild(tipBox);

        var ctaRow = doc.createElement('div');
        ctaRow.className = 'actions tr-ctas';

        if (typeof o.onApplyBlock === 'function') {
          var applyBlockBtn = doc.createElement('button');
          applyBlockBtn.type = 'button';
          applyBlockBtn.className = 'btn btn-primary';
          applyBlockBtn.setAttribute('data-tr-action', 'apply-block');
          applyBlockBtn.textContent = 'Load into my Lesson Block';
          applyBlockBtn.addEventListener('click', function () {
            var fresh = selectedPlan();
            o.onApplyBlock(fresh);
            liveStatus.textContent = 'Loaded "' + fresh.title + '" into your Lesson Block.';
          });
          ctaRow.appendChild(applyBlockBtn);
        }

        if (typeof o.onApplyWeek === 'function') {
          var applyWeekBtn = doc.createElement('button');
          applyWeekBtn.type = 'button';
          applyWeekBtn.className = 'btn btn-primary';
          applyWeekBtn.setAttribute('data-tr-action', 'apply-week');
          applyWeekBtn.textContent = 'Add Mon–Fri group';
          applyWeekBtn.addEventListener('click', function () {
            var fresh = selectedPlan();
            var ok = o.onApplyWeek(fresh);
            liveStatus.textContent = ok === false
              ? 'Could not add group — schedule is at the maximum limit.'
              : ('Added "' + fresh.groupLabel + '" to your Mon–Fri rotation.');
          });
          ctaRow.appendChild(applyWeekBtn);
        }

        var openStep1 = doc.createElement('a');
        openStep1.className = 'btn';
        openStep1.setAttribute('data-tr-action', 'open-step1');
        openStep1.target = '_blank';
        openStep1.rel = 'noopener noreferrer';
        openStep1.href = rec.firstStudio.href;
        openStep1.textContent = 'Open Step 1 Studio now (' + rec.firstStudio.label + ')';
        function refreshStep1Href() {
          var fresh = selectedPlan();
          openStep1.href = fresh.firstStudio.href;
        }
        openStep1.addEventListener('click', refreshStep1Href);
        openStep1.addEventListener('focus', refreshStep1Href);
        ctaRow.appendChild(openStep1);

        if (rec.guidedPathwayLink && rec.guidedPathwayLink.href) {
          var gpLink = doc.createElement('a');
          gpLink.className = 'btn';
          gpLink.setAttribute('data-tr-action', 'open-guided-pathway');
          gpLink.target = '_blank';
          gpLink.rel = 'noopener noreferrer';
          gpLink.href = rec.guidedPathwayLink.href;
          gpLink.textContent = rec.guidedPathwayLink.label;
          function refreshGuidedHref() {
            var fresh = selectedPlan();
            if (fresh.guidedPathwayLink && fresh.guidedPathwayLink.href) {
              gpLink.href = fresh.guidedPathwayLink.href;
            }
          }
          gpLink.addEventListener('click', refreshGuidedHref);
          gpLink.addEventListener('focus', refreshGuidedHref);
          ctaRow.appendChild(gpLink);
        }

        if (Array.isArray(rec.liveStudioLinks) && rec.liveStudioLinks.length) {
          rec.liveStudioLinks.forEach(function (ls) {
            if (!ls || !ls.href) return;
            var lsLink = doc.createElement('a');
            lsLink.className = 'btn btn-small';
            lsLink.setAttribute('data-tr-live-studio', ls.key || '');
            lsLink.target = '_blank';
            lsLink.rel = 'noopener noreferrer';
            lsLink.href = ls.href;
            lsLink.textContent = 'Open ' + ls.label;
            ctaRow.appendChild(lsLink);
          });
        }
        if (rec.studentPacketLink && rec.studentPacketLink.href) {
          var pktLink = doc.createElement('a');
          pktLink.className = 'btn';
          pktLink.setAttribute('data-tr-action', 'open-student-packet');
          pktLink.target = '_blank';
          pktLink.rel = 'noopener noreferrer';
          pktLink.href = rec.studentPacketLink.href;
          pktLink.textContent = rec.studentPacketLink.label;
          ctaRow.appendChild(pktLink);
        }
        if (rec.pathwayLink && rec.pathwayLink.href) {
          var pathLink = doc.createElement('a');
          pathLink.className = 'btn btn-small';
          pathLink.setAttribute('data-tr-action', 'open-hs-pathway');
          pathLink.target = '_blank';
          pathLink.rel = 'noopener noreferrer';
          pathLink.href = rec.pathwayLink.href;
          pathLink.textContent = rec.pathwayLink.label;
          ctaRow.appendChild(pathLink);
        }

        card.appendChild(ctaRow);
        bodyEl.appendChild(card);
        bodyEl.appendChild(makeNavBar(true));
        liveStatus.textContent = 'Ready: ' + rec.title + '.';
      }

      if (moveFocus && heading && typeof heading.focus === 'function') {
        try { heading.focus(); } catch (_) {}
      }
    }

    render(false);
    return {
      reset: function () {
        state.step = 1;
        state.areaId = '';
        state.signalId = '';
        state.intensityId = '';
        render(false);
      },
      getState: function () { return Object.assign({}, state); }
    };
  }

  function studioForMathDiag(diagCode) {
    var c = String(diagCode || '').trim().toLowerCase();
    var key = 'math_secondary';
    if (c === 'diag_slope_inverted_run_rise' || c === 'diag_slope_run_over_rise' || c === 'diag_slope_invert' || c === 'diag_coord_live_reteach') key = 'coord';
    else if (c === 'diag_ratio_scale' || c === 'diag_ratio_add' || c === 'diag_pct_base' || c === 'diag_ratio_live_reteach') key = 'ratio';
    else if (c === 'diag_area_perimeter_swap' || c === 'diag_geom_area_perim' || c === 'diag_geom_live_reteach') key = 'geom';
    else if (c === 'diag_median_unsorted' || c === 'diag_data_measure' || c === 'diag_data_live_reteach') key = 'data';
    else if (c === 'diag_one_side_only' || c === 'diag_wrong_inverse' || c === 'diag_eq_inverse' || c === 'diag_distribute_second_term' || c === 'diag_inequality_flip_sign' || c === 'diag_balance_live_reteach') key = 'balance';
    else if (c === 'diag_sign_error' || c === 'diag_wrong_direction' || c === 'diag_tick_count' || c === 'diag_lost_jump_part' || c === 'diag_number_line_live_reteach') key = 'number_line';
    else if (c === 'diag_frac_add_den' || c === 'diag_whole_num_bias' || c === 'diag_additive_equiv' || c === 'diag_fraction_live_reteach') key = 'fractions';
    else if (c === 'diag_decimal_place' || c === 'diag_regroup_carry' || c === 'diag_regroup_borrow' || c === 'diag_regroup_trade' || c === 'diag_place_value_live_reteach') key = 'place_value';
    else if (c === 'diag_area_partial' || c === 'diag_tens_zero' || c === 'diag_missed_box' || c === 'diag_like_terms' || c === 'diag_area_model_live_reteach') key = 'area_model';
    else if (c === 'diag_clock_ampm' || c === 'diag_clock_drift' || c === 'diag_clock_hand_swap' || c === 'diag_clock_numeral_min' || c === 'diag_time_live_reteach') key = 'time';
    else if (c === 'diag_keyword_trap' || c === 'diag_wrong_quantity') key = 'word_problem';
    else if (c === 'diag_group_count' || c === 'diag_zero_rule' || c === 'diag_add_not_mul') key = 'math';
    var info = Object.prototype.hasOwnProperty.call(STUDIO_INFO, key) ? STUDIO_INFO[key] : STUDIO_INFO.math_secondary;
    return Object.assign({ key: key }, info);
  }

  var api = {
    SCOPE_NOTE: SCOPE_NOTE,
    AREAS: AREAS,
    SIGNALS: SIGNALS,
    INTENSITIES: INTENSITIES,
    resolvePathwaySlot: resolvePathwaySlot,
    STUDIO_INFO: STUDIO_INFO,
    ACTIVITY_TO_TRIAGE: ACTIVITY_TO_TRIAGE,
    getSignalsForArea: getSignalsForArea,
    parseTriageHash: parseTriageHash,
    recommendFromActivity: recommendFromActivity,
    studioForMathDiag: studioForMathDiag,
    buildTriageReferenceCardHtml: buildTriageReferenceCardHtml,
    recommendPathway: recommendPathway,
    mountTriageTree: mountTriageTree
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.AlloPacketDiTriage = api;
})(typeof window !== 'undefined' ? window : globalThis);
