// Remixable OER Starter Packet Library for offline student packets.
// Plain UMD script for browser pages (window.AlloPacketStarterPacks) and Node (module.exports).
// Curated catalog of 67 open-source, offline-first starter packets spanning every Packets domain.
// Zero network, zero cookies, zero markup strings, deterministic output.
(function (root) {
  'use strict';

  var VERSION = 1;

  var SUBJECTS = [
    'Literacy',
    'Math',
    'Science',
    'Social Studies',
    'STEM',
    'Life Skills',
    'AAC & Access',
    'SEL & Focus',
    'Unit Playlist',
  ];

  var GRADE_BANDS = ['K-2', '3-5', '6-8', '9-12', 'K-12'];

  var FEATURES = [
    'Practice',
    'Check',
    'Bilingual Family Kit',
    'Switch-Accessible',
    'Print-Ready',
    'UDL Choice',
    'Non-Scored Support',
  ];

  var PACKS = [
    {
      id: 'oer_phonics_cvc_k2',
      title: 'Short Vowel CVC Phonics Practice',
      subject: 'Literacy',
      gradeBand: 'K-2',
      standards: 'CCSS RF.K.2, RF.1.2, RF.K.3–RF.1.3',
      features: ['Practice', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Ten foundational short-vowel CVC words with Spanish and Arabic (RTL) directions and phonics glossary, ready to pair with classroom recordings or speech in the phonics and sound maker.',
      makerName: 'Phonics & Sounds',
      makerHref: 'packets-make.html',
      directDownload: false,
      handoffReason: 'Opens in Phonics & Sounds so you can attach spoken voice recordings and optional picture cards.',
      draft: {
        kind: 'word_sounds',
        title: 'Short Vowel CVC Phonics Practice',
        lang: 'en',
        pattern: 'Short vowel CVC',
        words: ['cat', 'map', 'bed', 'pen', 'pig', 'sit', 'dog', 'hop', 'bug', 'sun'],
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          Vowel: { es: 'Vocal', ar: '\u062d\u0631\u0641 \u0639\u0644\u0629' },
          Consonant: { es: 'Consonante', ar: '\u062d\u0631\u0641 \u0633\u0627\u0643\u0646' },
          Blend: { es: 'Combinar sonidos', ar: '\u062f\u0645\u062c \u0627\u0644\u0623\u0635\u0648\u0627\u062a' },
          Sound: { es: 'Sonido', ar: '\u0635\u0648\u062a' },
          Word: { es: 'Palabra', ar: '\u0643\u0644\u0645\u0629' },
          'Short vowel': { es: 'Vocal corta', ar: '\u062d\u0631\u0643\u0629 \u0642\u0635\u064a\u0631\u0629' },
        },
      },
    },
    {
      id: 'oer_vocab_tier2_g35',
      title: 'Tier 2 Academic Vocabulary',
      subject: 'Literacy',
      gradeBand: '3-5',
      standards: 'CCSS L.3-5.6',
      features: ['Practice', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Ten high-utility academic words (analyze, compare, contrast, evidence, infer, observe, predict, classify, summary, solution) with plain meanings, examples, and Spanish and Arabic (RTL) directions and glossary.',
      makerName: 'Vocabulary',
      makerHref: 'packets-vocab.html',
      directDownload: false,
      handoffReason: 'Opens in Vocabulary so you can add audio pronunciation, home-language notes, or custom pictures.',
      draft: {
        kind: 'vocab',
        title: 'Tier 2 Academic Vocabulary',
        lang: 'en',
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          analyze: { es: 'analizar', ar: '\u064a\u062d\u0644\u0644' },
          compare: { es: 'comparar', ar: '\u064a\u0642\u0627\u0631\u0646' },
          contrast: { es: 'contrastar', ar: '\u064a\u0628\u064a\u0646 \u0627\u0644\u0627\u062e\u062a\u0644\u0627\u0641' },
          evidence: { es: 'evidencia', ar: '\u062f\u0644\u064a\u0644' },
          infer: { es: 'inferir', ar: '\u064a\u0633\u062a\u0646\u062a\u062c' },
          predict: { es: 'predecir', ar: '\u064a\u062a\u0646\u0628\u0623' },
        },
        entries: [
          { word: 'analyze', meaning: 'Look closely at the parts of something to understand how it works.', example: 'We can analyze the chart to see which plant grew fastest.', pos: 'verb', tier: 'Tier 2' },
          { word: 'compare', meaning: 'Tell how two or more things are alike and different.', example: 'Compare the two maps before writing your answer.', pos: 'verb', tier: 'Tier 2' },
          { word: 'contrast', meaning: 'Point out the important ways two things are different.', example: 'Contrast how frogs and lizards breathe.', pos: 'verb', tier: 'Tier 2' },
          { word: 'evidence', meaning: 'Facts or details that help show an idea is true.', example: 'Underline one sentence of evidence from the passage.', pos: 'noun', tier: 'Tier 2' },
          { word: 'infer', meaning: 'Use clues and what you already know to figure out something not stated directly.', example: 'From the wet boots by the door, we can infer that it rained.', pos: 'verb', tier: 'Tier 2' },
          { word: 'observe', meaning: 'Notice details carefully using your senses or tools.', example: 'Observe what happens when warm water cools down.', pos: 'verb', tier: 'Tier 2' },
          { word: 'predict', meaning: 'Say what you think will happen next based on clues.', example: 'Predict whether the bulb will light when the switch closes.', pos: 'verb', tier: 'Tier 2' },
          { word: 'classify', meaning: 'Sort items into groups that share a common feature.', example: 'Classify each object as a solid, liquid, or gas.', pos: 'verb', tier: 'Tier 2' },
          { word: 'summary', meaning: 'A short statement of the most important ideas in order.', example: 'Write a two-sentence summary of the chapter.', pos: 'noun', tier: 'Tier 2' },
          { word: 'solution', meaning: 'A way to solve a problem or answer a question.', example: 'Check your math solution using a number line.', pos: 'noun', tier: 'Tier 2' },
        ],
      },
    },
    {
      id: 'oer_math_facts_make10_k2',
      title: 'Make 10 Addition Fact Fluency',
      subject: 'Math',
      gradeBand: 'K-2',
      standards: 'CCSS 1.OA.C.6 (within 10); 2.OA.B.2 (fluently within 20 by end of grade 2)',
      features: ['Practice', 'Print-Ready'],
      summary: 'Cover, Copy, Compare practice for Make-10 addition facts with gentle immediate feedback and zero timer pressure.',
      makerName: 'Math Fact Practice',
      makerHref: 'packets-math-practice.html',
      directDownload: true,
      buildKind: 'math_practice',
      buildConfig: {
        mode: 'ccc',
        factSet: 'add-make-10',
        title: 'Make 10 Addition Practice',
      },
    },
    {
      id: 'oer_math_facts_mul3_g35',
      title: 'Times 3 Multiplication Fact Fluency',
      subject: 'Math',
      gradeBand: '3-5',
      standards: 'CCSS 3.OA.C.7 (fluently multiply and divide within 100 by end of grade 3)',
      features: ['Practice', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Structured Cover, Copy, Compare practice for times-3 multiplication facts with Spanish and Arabic (RTL) directions and key math vocabulary, ready to run offline on any device.',
      makerName: 'Math Fact Practice',
      makerHref: 'packets-math-practice.html',
      directDownload: true,
      buildKind: 'math_practice',
      buildConfig: {
        mode: 'ccc',
        factSet: 'mul-3',
        title: 'Times 3 Math Facts Practice',
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          Multiply: { es: 'Multiplicar', ar: '\u064a\u0636\u0631\u0628' },
          Product: { es: 'Producto', ar: '\u062d\u0627\u0635\u0644 \u0627\u0644\u0636\u0631\u0628' },
          Factor: { es: 'Factor', ar: '\u0639\u0627\u0645\u0644' },
          Groups: { es: 'Grupos', ar: '\u0645\u062c\u0645\u0648\u0639\u0627\u062a' },
          Array: { es: 'Matriz', ar: '\u0645\u0635\u0641\u0648\u0641\u0629' },
          Equal: { es: 'Igual', ar: '\u0645\u062a\u0633\u0627\u0648\u064d' },
        },
      },
    },
    {
      id: 'oer_manip_fractions_g45',
      title: 'Equivalent Fractions Visual Bars',
      subject: 'Math',
      gradeBand: '3-5',
      standards: 'CCSS 4.NF.A.1',
      features: ['Practice', 'Check', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Interactive denominator strips where students shade equivalent fractions with mastery hints and a 6-term Spanish math glossary.',
      makerName: 'Visual Math Manipulatives',
      makerHref: 'packets-manipulatives.html',
      appHome: 'https://alloflow.dev/fraction-viz',
      directDownload: true,
      buildKind: 'manipulatives',
      buildConfig: {
        starterId: 'frac_equiv_g4',
        title: 'Equivalent Fractions Visual Bars',
        adaptiveScaffold: true,
        homeLanguages: ['es'],
        bilingualGlossary: {
          Fraction: { es: 'Fracci\u00f3n' },
          Equivalent: { es: 'Equivalente' },
          Numerator: { es: 'Numerador' },
          Denominator: { es: 'Denominador' },
          Half: { es: 'Mitad' },
          Whole: { es: 'Entero' },
        },
      },
    },
    {
      id: 'oer_manip_balance_g68',
      title: 'One-Step Equations Balance Scale',
      subject: 'Math',
      gradeBand: '6-8',
      standards: 'CCSS 6.EE.B.7',
      features: ['Practice', 'Check', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Two-pan algebraic balance scale where students add or remove unit tiles on both sides to isolate x, bundled with Spanish and Arabic (RTL) directions and algebra glossary.',
      makerName: 'Visual Math Manipulatives',
      makerHref: 'packets-manipulatives.html',
      appHome: 'https://alloflow.dev/scale-explorer',
      directDownload: true,
      buildKind: 'manipulatives',
      buildConfig: {
        starterId: 'bal_one_step_g6',
        title: 'One-Step Equations Balance Scale',
        adaptiveScaffold: true,
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          Equation: { es: 'Ecuaci\u00f3n', ar: '\u0645\u0639\u0627\u062f\u0644\u0629' },
          Balance: { es: 'Equilibrio', ar: '\u062a\u0648\u0627\u0632\u0646' },
          Variable: { es: 'Variable', ar: '\u0645\u062a\u063a\u064a\u0631' },
          Inverse: { es: 'Operaci\u00f3n inversa', ar: '\u0639\u0645\u0644\u064a\u0629 \u0639\u0643\u0633\u064a\u0629' },
          Isolate: { es: 'Aislar', ar: '\u0639\u0632\u0644' },
          Solution: { es: 'Soluci\u00f3n', ar: '\u062d\u0644' },
        },
      },
    },
    {
      id: 'oer_maze_reading_g45',
      title: 'Maze Reading Practice: Monarch Journey',
      subject: 'Literacy',
      gradeBand: '3-5',
      standards: 'CCSS RI.4-5 / CBM-Maze format',
      features: ['Practice', 'Check', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Deterministic 3-choice Maze reading comprehension passage about monarch migration (follows the CBM-Maze format; informal classroom check, not a normed measure), with Spanish and Arabic (RTL) directions and reading glossary in Practice mode.',
      makerName: 'Maze Reading',
      makerHref: 'packets-maze.html',
      directDownload: true,
      buildKind: 'maze',
      buildConfig: {
        passageId: 'g4_5_monarch_journey',
        mode: 'practice',
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          Migration: { es: 'Migraci\u00f3n', ar: '\u0647\u062c\u0631\u0629' },
          Monarch: { es: 'Mariposa monarca', ar: '\u0641\u0631\u0627\u0634\u0629 \u0627\u0644\u0645\u0644\u0643' },
          Passage: { es: 'pasaje', ar: '\u0646\u0635' },
          Context: { es: 'Contexto', ar: '\u0633\u064a\u0627\u0642' },
          Sentence: { es: 'Oraci\u00f3n', ar: '\u062c\u0645\u0644\u0629' },
          Meaning: { es: 'Significado', ar: '\u0645\u0639\u0646\u0649' },
        },
      },
    },
    {
      id: 'oer_maze_bench_g45_a',
      title: 'Reading Progress Check: Monarch Journey (Form A)',
      subject: 'Literacy',
      gradeBand: '3-5',
      standards: 'CCSS RI.4-5 · Forms A–C, matched set',
      canonicalBenchmark: { id: 'maze-reading-g4-5', form: 'A', band: '4-5' },
      features: ['Check', 'Print-Ready'],
      summary: '3-minute Maze reading Form A check (grade-free student title; Add up results tracks it together with Forms B and C).',
      makerName: 'Maze Reading',
      makerHref: 'packets-maze.html',
      directDownload: true,
      buildKind: 'maze',
      buildConfig: {
        passageId: 'g4_5_monarch_journey',
        mode: 'probe',
        form: 'A',
      },
    },
    {
      id: 'oer_maze_bench_g45_b',
      title: 'Reading Progress Check: Beaver Wetlands (Form B)',
      subject: 'Literacy',
      gradeBand: '3-5',
      standards: 'CCSS RI.4-5 · Forms A–C, matched set',
      canonicalBenchmark: { id: 'maze-reading-g4-5', form: 'B', band: '4-5' },
      features: ['Check', 'Print-Ready'],
      summary: 'Parallel 3-minute CBM-Maze Form B check matched to Form A so Add up results charts reading comprehension growth on one line.',
      makerName: 'Maze Reading',
      makerHref: 'packets-maze.html',
      directDownload: true,
      buildKind: 'maze',
      buildConfig: {
        passageId: 'g4_5_beaver_wetlands',
        mode: 'probe',
        form: 'B',
      },
    },
    {
      id: 'oer_maze_bench_g45_c',
      title: 'Reading Progress Check: Weather Balloons (Form C)',
      subject: 'Literacy',
      gradeBand: '3-5',
      standards: 'CCSS RI.4-5 · Forms A–C, matched set',
      canonicalBenchmark: { id: 'maze-reading-g4-5', form: 'C', band: '4-5' },
      features: ['Check', 'Print-Ready'],
      summary: 'Parallel 3-minute Maze reading Form C check completing the Fall, Winter, and Spring progress-monitoring set for tracking growth on one line.',
      makerName: 'Maze Reading',
      makerHref: 'packets-maze.html',
      directDownload: true,
      buildKind: 'maze',
      buildConfig: {
        passageId: 'g4_5_weather_balloons',
        mode: 'probe',
        form: 'C',
      },
    },
    {
      id: 'oer_choice_ecosystems_g35',
      title: 'Ecosystems UDL Choice Board',
      subject: 'Science',
      gradeBand: '3-5',
      standards: 'NGSS 5-LS2-1 · 5-PS3-1',
      features: ['Practice', 'UDL Choice', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Three equivalent UDL pathways (Sort, Sequence, or Writing Frame) with Spanish and Arabic (RTL) directions and a 6-term science glossary so students choose how to demonstrate ecosystem knowledge.',
      makerName: 'Choice, Sort & Write',
      makerHref: 'packets-choice.html',
      appHome: 'https://alloflow.dev/ecosystem',
      directDownload: true,
      buildKind: 'choice',
      buildConfig: {
        templateId: 'sci_ecosystems_choice',
        mode: 'practice',
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          Ecosystem: { es: 'Ecosistema', ar: '\u0646\u0638\u0627\u0645 \u0628\u064a\u0626\u064a' },
          Producer: { es: 'Productor', ar: '\u0645\u0646\u062a\u062c' },
          Consumer: { es: 'Consumidor', ar: '\u0645\u0633\u062a\u0647\u0644\u0643' },
          Decomposer: { es: 'Descomponedor', ar: '\u0645\u062d\u0644\u0651\u0644' },
          Energy: { es: 'Energ\u00eda', ar: '\u0637\u0627\u0642\u0629' },
          Sunlight: { es: 'Luz solar', ar: '\u0636\u0648\u0621 \u0627\u0644\u0634\u0645\u0633' },
        },
      },
    },
    {
      id: 'oer_writing_cer_g68',
      title: 'Claim, Evidence & Reasoning Writing Studio',
      subject: 'Literacy',
      gradeBand: '6-8',
      standards: 'CCSS W.6-8.1',
      features: ['Practice', 'UDL Choice', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Tiered sentence frames (High, Medium, and Open independence) with a clickable academic word bank, Spanish and Arabic (RTL) directions and writing glossary, and live word counter.',
      makerName: 'Choice, Sort & Write',
      makerHref: 'packets-choice.html',
      appHome: 'https://alloflow.dev/sourcebook',
      directDownload: true,
      buildKind: 'choice',
      buildConfig: {
        templateId: 'ela_claim_evidence_write',
        mode: 'practice',
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          Claim: { es: 'Afirmaci\u00f3n', ar: '\u0627\u062f\u0639\u0627\u0621' },
          Evidence: { es: 'Evidencia', ar: '\u062f\u0644\u064a\u0644' },
          Reasoning: { es: 'Razonamiento', ar: '\u062a\u0639\u0644\u064a\u0644' },
          Source: { es: 'Fuente', ar: '\u0645\u0635\u062f\u0631' },
          Shade: { es: 'Sombra', ar: '\u0638\u0644' },
          Temperature: { es: 'Temperatura', ar: '\u062f\u0631\u062c\u0629 \u0627\u0644\u062d\u0631\u0627\u0631\u0629' },
        },
      },
    },
    {
      id: 'oer_stem_circuits_g46',
      title: 'Series Circuit Quick Check',
      subject: 'STEM',
      gradeBand: '3-5',
      standards: 'NGSS 4-PS3-2 · 4-PS3-4',
      features: ['Practice', 'Check', 'Print-Ready'],
      summary: 'Short offline check on switches, bulbs, and series current, linked to the full Circuit Lab in AlloFlow.',
      makerName: 'STEM Quick Checks',
      makerHref: 'packets-stem-lab.html',
      goDeeper: { url: 'https://alloflow.dev/circuit', label: 'Go deeper: Circuit Lab' },
      directDownload: true,
      buildKind: 'stem_lab',
      buildConfig: {
        starterId: 'circuit_series_basics',
        adaptiveScaffold: true,
      },
    },
    {
      id: 'oer_stem_data_g68',
      title: 'Ramp Speed Data & Graph Quick Check',
      subject: 'STEM',
      gradeBand: '6-8',
      standards: 'CCSS 6.SP.B.5 · NGSS MS-PS2',
      features: ['Practice', 'Check', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Short offline check on a classroom ramp dataset with tables, charts, and mean, median, and range, with Spanish and Arabic (RTL) directions and data glossary, linked to the full Data Lab in AlloFlow.',
      makerName: 'STEM Quick Checks',
      makerHref: 'packets-stem-lab.html',
      goDeeper: { url: 'https://alloflow.dev/data-lab', label: 'Go deeper: Data Lab' },
      directDownload: true,
      buildKind: 'stem_lab',
      buildConfig: {
        starterId: 'data_ramp_speed',
        adaptiveScaffold: true,
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          Dataset: { es: 'Conjunto de datos', ar: '\u0645\u062c\u0645\u0648\u0639\u0629 \u0628\u064a\u0627\u0646\u0627\u062a' },
          Mean: { es: 'Media', ar: '\u0627\u0644\u0645\u062a\u0648\u0633\u0637 \u0627\u0644\u062d\u0633\u0627\u0628\u064a' },
          Median: { es: 'Mediana', ar: '\u0627\u0644\u0648\u0633\u064a\u0637' },
          Range: { es: 'Rango', ar: '\u0627\u0644\u0645\u062f\u0649' },
          Trial: { es: 'Prueba', ar: '\u062a\u062c\u0631\u0628\u0629' },
          Graph: { es: 'Gr\u00e1fica', ar: '\u0631\u0633\u0645 \u0628\u064a\u0627\u0646\u064a' },
        },
      },
    },
    {
      id: 'oer_life_skills_transition',
      title: 'Community & Daily Transition Simulation Pack',
      subject: 'Life Skills',
      gradeBand: '9-12',
      standards: 'IDEA Transition · Independent Living',
      features: ['Practice', 'Check', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Five practical transition simulations (US money, transit schedules, kitchen safety, laundry sorting, community signs) with Spanish and Arabic (RTL) directions and built-in bilingual glossary.',
      makerName: 'Life Skills & Transition',
      makerHref: 'packets-life-skills.html',
      appHome: 'https://alloflow.dev/life-skills',
      directDownload: true,
      buildKind: 'life_skills',
      buildConfig: {
        starterId: 'ls_community_mix',
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          Budget: { es: 'Presupuesto', ar: '\u0645\u064a\u0632\u0627\u0646\u064a\u0629' },
          Receipt: { es: 'Recibo', ar: '\u0625\u064a\u0635\u0627\u0644' },
          Schedule: { es: 'Horario', ar: '\u062c\u062f\u0648\u0644 \u0632\u0645\u0646\u064a' },
          Transfer: { es: 'Transbordo', ar: '\u062a\u062d\u0648\u064a\u0644' },
          Change: { es: 'Cambio', ar: '\u0627\u0644\u0628\u0627\u0642\u064a' },
          Caution: { es: 'Precauci\u00f3n', ar: '\u062d\u0630\u0631' },
        },
        adaptiveScaffold: true,
      },
    },
    {
      id: 'oer_aac_core_16',
      title: 'Bilingual Core AAC & Home-Carryover Board (EN / ES)',
      subject: 'AAC & Access',
      gradeBand: 'K-12',
      standards: 'UDL Access · Expressive Communication (CCSS SL.K-12)',
      features: ['Practice', 'Switch-Accessible', 'Print-Ready', 'Bilingual Family Kit', 'Non-Scored Support'],
      summary: 'Fitzgerald-key Core and Fringe communication board with 1-switch and 2-switch scanning, local-only voice, Spanish and Arabic (RTL) directions and core glossary, and printable paper backup.',
      makerName: 'AAC Boards',
      makerHref: 'packets-aac.html',
      directDownload: true,
      buildKind: 'aac',
      buildConfig: {
        starterId: 'bilingual_core_en_es',
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          More: { es: 'M\u00e1s', ar: '\u0627\u0644\u0645\u0632\u064a\u062f' },
          Help: { es: 'Ayuda', ar: '\u0645\u0633\u0627\u0639\u062f\u0629' },
          Stop: { es: 'Parar', ar: '\u062a\u0648\u0642\u0641' },
          Want: { es: 'Quiero', ar: '\u0623\u0631\u064a\u062f' },
          Finished: { es: 'Termin\u00e9', ar: '\u0627\u0646\u062a\u0647\u064a\u062a' },
          Wait: { es: 'Esperar', ar: '\u0627\u0646\u062a\u0638\u0631' },
        },
      },
    },
    {
      id: 'oer_sel_ef_toolkit',
      title: 'Private Daily Focus, First-Then & UDL Toolkit',
      subject: 'SEL & Focus',
      gradeBand: 'K-12',
      standards: 'Executive Function · CASEL Self-Management',
      features: ['Practice', 'Bilingual Family Kit', 'Switch-Accessible', 'Print-Ready', 'Non-Scored Support'],
      summary: 'Non-scored First-Then checklist, visual focus timer, calm-down cards, and UDL reflection with Spanish and Arabic (RTL) directions and focus vocabulary where notes stay private by default.',
      makerName: 'Focus & Calm-Down Tools',
      makerHref: 'packets-sel.html',
      appHome: 'https://alloflow.dev/school-behavior-toolkit',
      directDownload: true,
      buildKind: 'sel',
      buildConfig: {
        starterId: 'sel_daily_toolkit_mix',
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          Focus: { es: 'Enfoque', ar: '\u062a\u0631\u0643\u064a\u0632' },
          Checklist: { es: 'Lista de pasos', ar: '\u0642\u0627\u0626\u0645\u0629 \u0645\u0631\u0627\u062c\u0639\u0629' },
          Break: { es: 'Descanso', ar: '\u0627\u0633\u062a\u0631\u0627\u062d\u0629' },
          Calm: { es: 'Calma', ar: '\u0647\u062f\u0648\u0621' },
          Goal: { es: 'Meta', ar: '\u0647\u062f\u0641' },
          Step: { es: 'Paso', ar: '\u062e\u0637\u0648\u0629' },
        },
      },
    },
    {
      id: 'oer_multilingual_family_kit',
      title: 'Multilingual Family Home-Practice Kit (22 Languages)',
      subject: 'Science',
      gradeBand: '3-5',
      standards: 'NGSS 5-PS1-1 · WIDA ELD · Bilingual Family Access',
      features: ['Practice', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'States of Matter concept sort bundled with ready-made offline family directions and a 6-term glossary in Spanish, Portuguese, French, Arabic (RTL), Vietnamese, Simplified Chinese, Somali, Haitian Creole, Swahili, Farsi / Dari (RTL), Lingala, Kinyarwanda, Kirundi, Pashto (RTL), Ukrainian, Russian, Hindi, Bengali, Urdu (RTL), Nepali, Korean, and Tagalog.',
      makerName: 'Choice, Sort & Write',
      makerHref: 'packets-choice.html',
      appHome: 'https://alloflow.dev/packs',
      directDownload: true,
      buildKind: 'choice',
      buildConfig: {
        templateId: 'sci_states_matter_sort',
        title: 'States of Matter Family Practice Kit',
        mode: 'practice',
        homeLanguages: ['es', 'pt', 'fr', 'ar', 'vi', 'zh', 'so', 'ht', 'sw', 'fa', 'ln', 'rw', 'rn', 'ps', 'uk', 'ru', 'hi', 'bn', 'ur', 'ne', 'ko', 'tl'],
        bilingualGlossary: {
          Solid: { es: 'S\u00f3lido', pt: 'S\u00f3lido', fr: 'Solide', ar: '\u0635\u0644\u0628', vi: 'Ch\u1ea5t r\u1eafn', zh: '\u56fa\u4f53', so: 'Adke', ht: 'Solid', sw: 'Mango', fa: '\u062c\u0627\u0645\u062f', ln: 'Eloko ya makasi', rw: 'Ikintu gikomeye', rn: 'Ikintu gikomeye', ps: 'جامد', uk: "Тверде тіло", ru: "Твёрдое тело", hi: "ठोस", bn: "কঠিন", ur: "ٹھوس", ne: "ठोस", ko: "고체", tl: "Solido" },
          Liquid: { es: 'L\u00edquido', pt: 'L\u00edquido', fr: 'Liquide', ar: '\u0633\u0627\u0626\u0644', vi: 'Ch\u1ea5t l\u1ecfng', zh: '\u6db2\u4f53', so: 'Dareere', ht: 'Likid', sw: 'Kimiminika', fa: '\u0645\u0627\u06cc\u0639', ln: 'Eloko oyo etíyolaka lokola mai', rw: 'Igisukika', rn: 'Igisukika', ps: 'مایع', uk: "Рідина", ru: "Жидкость", hi: "द्रव", bn: "তরল", ur: "مائع", ne: "तरल", ko: "액체", tl: "Likido" },
          Gas: { es: 'Gas', pt: 'G\u00e1s', fr: 'Gaz', ar: '\u063a\u0627\u0632', vi: 'Ch\u1ea5t kh\u00ed', zh: '\u6c14\u4f53', so: 'Neef', ht: 'Gaz', sw: 'Gesi', fa: '\u06af\u0627\u0632', ln: 'Gaze', rw: 'Gazi', rn: 'Umwuka wa gaze', ps: 'ګاز', uk: "Газ", ru: "Газ", hi: "गैस", bn: "গ্যাস", ur: "گیس", ne: "ग्यास", ko: "기체", tl: "Gas" },
          Matter: { es: 'Materia', pt: 'Mat\u00e9ria', fr: 'Mati\u00e8re', ar: '\u0627\u0644\u0645\u0627\u062f\u0629', vi: 'V\u1eadt ch\u1ea5t', zh: '\u7269\u8d28', so: 'Maaddo', ht: 'Maty\u00e8', sw: 'Maada', fa: '\u0645\u0627\u062f\u0647', ln: 'Eloko oyo ezali na masse mpe ezwi esika', rw: 'Ikintu gifite misa kandi gifata umwanya', rn: 'Ikintu gifise misa kandi gifata ikibanza', ps: 'ماده', uk: "Речовина", ru: "Вещество", hi: "पदार्थ", bn: "পদার্থ", ur: "مادہ", ne: "पदार्थ", ko: "물질", tl: "Materya" },
          Melt: { es: 'Derretir', pt: 'Derreter', fr: 'Fondre', ar: '\u064a\u0630\u0648\u0628', vi: 'Tan ch\u1ea3y', zh: '\u878d\u5316', so: 'Dhalaali', ht: 'Fonn', sw: 'Yeyuka', fa: '\u0630\u0648\u0628 \u0634\u062f\u0646', ln: 'Konyangwa', rw: 'Gushonga', rn: 'Gushonga', ps: 'ویلې کېدل', uk: "Танути", ru: "Таять", hi: "पिघलना", bn: "গলে যাওয়া", ur: "پگھلنا", ne: "पग्लनु", ko: "녹다", tl: "Matunaw" },
          Freeze: { es: 'Congelar', pt: 'Congelar', fr: 'Geler', ar: '\u064a\u062a\u062c\u0645\u062f', vi: '\u0110\u00f4ng \u0111\u1eb7c', zh: '\u51bb\u7ed3', so: 'Barafow', ht: 'Jele', sw: 'Ganda', fa: '\u06cc\u062e \u0632\u062f\u0646', ln: 'Kokóma makasi na malili', rw: 'Gukonja bigahinduka urubura', rn: 'Gukanya bigacika ibarafu', ps: 'کنګل کېدل', uk: "Замерзати", ru: "Замерзать", hi: "जमना", bn: "জমে যাওয়া", ur: "جمنا", ne: "जम्नु", ko: "얼다", tl: "Nagyelo" },
        },
      },
    },
    {
      id: 'oer_unit_playlist_sci_lit',
      title: 'Science & Literacy 3-Stage Unit Playlist',
      subject: 'Unit Playlist',
      gradeBand: '3-5',
      standards: 'NGSS 3-5-PS1 / UDL Arc',
      features: ['Practice', 'Bilingual Family Kit', 'UDL Choice', 'Print-Ready'],
      summary: 'Multi-stage offline unit arc combining States of Matter Sort, Plant Growth Data Lab, and UDL Reflection with adaptive hints and Spanish and Arabic (RTL) directions and science glossary.',
      makerName: 'Unit Playlists',
      makerHref: 'packets-playlist.html',
      appHome: 'https://alloflow.dev/packs',
      directDownload: true,
      buildKind: 'playlist',
      buildConfig: {
        arcId: 'arc_sci_lit_g35',
        adaptiveScaffold: true,
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          Matter: { es: 'Materia', ar: '\u0627\u0644\u0645\u0627\u062f\u0629' },
          Solid: { es: 'S\u00f3lido', ar: '\u0635\u0644\u0628' },
          Liquid: { es: 'L\u00edquido', ar: '\u0633\u0627\u0626\u0644' },
          Gas: { es: 'Gas', ar: '\u063a\u0627\u0632' },
          Data: { es: 'Datos', ar: '\u0628\u064a\u0627\u0646\u0627\u062a' },
          Observe: { es: 'Observar', ar: '\u064a\u0644\u0627\u062d\u0638' },
        },
      },
      draft: {
        kind: 'playlist',
        arcId: 'arc_sci_lit_g35',
        title: 'Science & Literacy Unit Arc',
        adaptiveScaffold: true,
        homeLanguages: ['es', 'ar'],
      },
    },
    {
      id: 'oer_civics_branches_g68',
      title: 'Branches of Government UDL Choice Board',
      subject: 'Social Studies',
      gradeBand: '6-8',
      standards: 'CCSS RH.6-8.2 · Civics',
      features: ['Practice', 'UDL Choice', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Three equivalent UDL pathways (Sort, Sequence, or Writing Frame) exploring separation of powers with Spanish, Vietnamese, and Arabic (RTL) directions and civics glossary.',
      makerName: 'Choice, Sort & Write',
      makerHref: 'packets-choice.html',
      appHome: 'https://alloflow.dev/law-navigator',
      directDownload: true,
      buildKind: 'choice',
      buildConfig: {
        templateId: 'ss_civic_branches_choice',
        mode: 'practice',
        homeLanguages: ['es', 'vi', 'ar'],
        bilingualGlossary: {
          Legislative: { es: 'Legislativo', vi: 'L\u1eadp ph\u00e1p', ar: '\u062a\u0634\u0631\u064a\u0639\u064a' },
          Executive: { es: 'Ejecutivo', vi: 'H\u00e0nh ph\u00e1p', ar: '\u062a\u0646\u0641\u064a\u0630\u064a' },
          Judicial: { es: 'Judicial', vi: 'T\u01b0 ph\u00e1p', ar: '\u0642\u0636\u0627\u0626\u064a' },
          Constitution: { es: 'Constituci\u00f3n', vi: 'Hi\u1ebfn ph\u00e1p', ar: '\u062f\u0633\u062a\u0648\u0631' },
          Veto: { es: 'Veto', vi: 'Ph\u1ee7 quy\u1ebft', ar: '\u062d\u0642 \u0627\u0644\u0646\u0642\u0636' },
          Congress: { es: 'Congreso', vi: 'Qu\u1ed1c h\u1ed9i', ar: '\u0627\u0644\u0643\u0648\u0646\u063a\u0631\u0633' },
        },
      },
    },
    {
      id: 'oer_bill_to_law_g68',
      title: 'How a Bill Becomes a Law Timeline Sequence',
      subject: 'Social Studies',
      gradeBand: '6-8',
      standards: 'CCSS RH.6-8.3 · Civics',
      features: ['Practice', 'Check', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Order key legislative milestones with keyboard-friendly step cards, Spanish and Arabic (RTL) directions, civics glossary, and a matching printable timeline backup.',
      makerName: 'Choice, Sort & Write',
      makerHref: 'packets-choice.html',
      appHome: 'https://alloflow.dev/timeline-studio',
      directDownload: true,
      buildKind: 'choice',
      buildConfig: {
        templateId: 'ss_bill_to_law_seq',
        mode: 'practice',
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          Bill: { es: 'Proyecto de ley', ar: '\u0645\u0634\u0631\u0648\u0639 \u0642\u0627\u0646\u0648\u0646' },
          Committee: { es: 'Comit\u00e9', ar: '\u0644\u062c\u0646\u0629' },
          Vote: { es: 'Voto', ar: '\u062a\u0635\u0648\u064a\u062a' },
          Legislature: { es: 'Legislatura', ar: '\u0627\u0644\u0633\u0644\u0637\u0629 \u0627\u0644\u062a\u0634\u0631\u064a\u0639\u064a\u0629' },
          Veto: { es: 'Veto', ar: '\u0646\u0642\u0636 / \u0641\u064a\u062a\u0648' },
          Law: { es: 'Ley', ar: '\u0642\u0627\u0646\u0648\u0646' },
        },
      },
    },
    {
      id: 'oer_stem_geometry_g68',
      title: 'Angles & Triangles Geometry Quick Check',
      subject: 'STEM',
      gradeBand: '6-8',
      standards: 'CCSS 7.G.B.5 · Geometry',
      features: ['Practice', 'Check', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Short offline check on acute, right, obtuse, and straight angles and triangle angle sums, with Spanish and Arabic (RTL) directions and geometry glossary, linked to the full Geometry World lab in AlloFlow.',
      makerName: 'STEM Quick Checks',
      makerHref: 'packets-stem-lab.html',
      goDeeper: { url: 'https://alloflow.dev/geometry-world', label: 'Go deeper: Geometry World' },
      directDownload: true,
      buildKind: 'stem_lab',
      buildConfig: {
        starterId: 'geom_angles_triangles',
        adaptiveScaffold: true,
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          Angle: { es: '\u00c1ngulo', ar: '\u0632\u0627\u0648\u064a\u0629' },
          Acute: { es: 'Agudo', ar: '\u062d\u0627\u062f\u0629' },
          'Right angle': { es: '\u00c1ngulo recto', ar: '\u0632\u0627\u0648\u064a\u0629 \u0642\u0627\u0626\u0645\u0629' },
          Obtuse: { es: 'Obtuso', ar: '\u0645\u0646\u0641\u0631\u062c\u0629' },
          Triangle: { es: 'Tri\u00e1ngulo', ar: '\u0645\u062b\u0644\u062b' },
          Degrees: { es: 'Grados', ar: '\u062f\u0631\u062c\u0627\u062a' },
        },
      },
    },
    {
      id: 'oer_stem_parallel_g912',
      title: 'Parallel Circuits & Ohm Law Quick Check',
      subject: 'STEM',
      gradeBand: '9-12',
      standards: 'NGSS HS-PS3-3 · Physics',
      features: ['Practice', 'Check', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Short offline check on parallel branch currents, bulb switches, and equivalent resistance, with Spanish and Arabic (RTL) directions and circuits glossary in Practice mode, linked to the full Circuit Lab in AlloFlow.',
      makerName: 'STEM Quick Checks',
      makerHref: 'packets-stem-lab.html',
      goDeeper: { url: 'https://alloflow.dev/circuit', label: 'Go deeper: Circuit Lab' },
      directDownload: true,
      buildKind: 'stem_lab',
      buildConfig: {
        starterId: 'circuit_parallel_lab',
        adaptiveScaffold: true,
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          Parallel: { es: 'En paralelo', ar: '\u0639\u0644\u0649 \u0627\u0644\u062a\u0648\u0627\u0632\u064a' },
          Current: { es: 'Corriente', ar: '\u062a\u064a\u0627\u0631 \u0643\u0647\u0631\u0628\u0627\u0626\u064a' },
          Voltage: { es: 'Voltaje', ar: '\u0627\u0644\u062c\u0647\u062f \u0627\u0644\u0643\u0647\u0631\u0628\u0627\u0626\u064a' },
          Resistance: { es: 'Resistencia', ar: '\u0645\u0642\u0627\u0648\u0645\u0629' },
          Branch: { es: 'Rama', ar: '\u0641\u0631\u0639' },
          Switch: { es: 'Interruptor', ar: '\u0645\u0641\u062a\u0627\u062d \u0643\u0647\u0631\u0628\u0627\u0626\u064a' },
        },
      },
    },
    {
      id: 'oer_maze_bench_g912_a',
      title: 'Maze Reading Check: Urban Canopy (Form A)',
      subject: 'Literacy',
      gradeBand: '9-12',
      standards: 'CCSS RI.9-12 · CBM-Maze format',
      features: ['Check', 'Print-Ready'],
      summary: 'Three-minute high school Maze reading comprehension check (Form A, follows the CBM-Maze format; informal classroom check, not normed) with warm-up items, net scoring, and paper backup.',
      makerName: 'Maze Reading',
      makerHref: 'packets-maze.html',
      directDownload: true,
      buildKind: 'maze',
      buildConfig: {
        passageId: 'g9_12_urban_canopy',
        mode: 'probe',
        form: 'A',
      },
    },
    {
      id: 'oer_playlist_civics_g68',
      title: 'Evidence & Civics 3-Stage Unit Playlist',
      subject: 'Unit Playlist',
      gradeBand: '6-8',
      standards: 'CCSS W.6-8.1 · RH.6-8 · UDL Arc',
      features: ['Practice', 'Bilingual Family Kit', 'UDL Choice', 'Print-Ready'],
      summary: 'Multi-stage middle school arc pairing Bill-to-Law Sequencing, Claim-Evidence-Reasoning Writing, and UDL Reflection with Spanish and Arabic (RTL) directions.',
      makerName: 'Unit Playlists',
      makerHref: 'packets-playlist.html',
      appHome: 'https://alloflow.dev/timeline-studio',
      directDownload: true,
      buildKind: 'playlist',
      buildConfig: {
        arcId: 'arc_evidence_civics_g68',
        adaptiveScaffold: true,
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          Constitution: { es: 'Constituci\u00f3n', ar: '\u0627\u0644\u062f\u0633\u062a\u0648\u0631' },
          Congress: { es: 'Congreso', ar: '\u0627\u0644\u0643\u0648\u0646\u063a\u0631\u0633' },
          Bill: { es: 'Proyecto de ley', ar: '\u0645\u0634\u0631\u0648\u0639 \u0642\u0627\u0646\u0648\u0646' },
          Veto: { es: 'Veto', ar: '\u062d\u0642 \u0627\u0644\u0646\u0642\u0636' },
          Claim: { es: 'Afirmaci\u00f3n', ar: '\u0627\u062f\u0639\u0627\u0621' },
          Evidence: { es: 'Evidencia', ar: '\u062f\u0644\u064a\u0644' },
        },
      },
      draft: {
        kind: 'playlist',
        arcId: 'arc_evidence_civics_g68',
        title: 'Evidence & Civics Unit Arc',
        adaptiveScaffold: true,
        homeLanguages: ['es', 'ar'],
      },
    },
    {
      id: 'oer_maze_hilo_g612_a',
      title: 'Maze Reading Check: The First Shift at a New Job (Easier Reading, Form A)',
      subject: 'Literacy',
      gradeBand: '9-12',
      standards: 'CCSS RI.6-12 · Hi-Lo Easier Reading · CBM-Maze format',
      canonicalBenchmark: { id: 'maze-reading-hilo-6-12', form: 'A', band: 'hilo-6-12' },
      features: ['Check', 'Print-Ready'],
      summary: 'Three-minute Grades 6-12 easier reading Maze comprehension check about a first job shift (Form A, follows the CBM-Maze format; informal classroom check, not normed) with warm-up items, net scoring, and paper backup.',
      makerName: 'Maze Reading',
      makerHref: 'packets-maze.html',
      directDownload: true,
      buildKind: 'maze',
      buildConfig: {
        passageId: 'hilo_first_shift',
        mode: 'probe',
        form: 'A',
      },
    },
    {
      id: 'oer_vocab_el_school_g612',
      title: 'English Learners: School Words for Newcomers',
      subject: 'Literacy',
      gradeBand: '6-8',
      standards: 'WIDA ELD · CCSS L.6-12.6',
      features: ['Practice', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Twelve essential school words for older newcomers (schedule, locker, cafeteria, gym, library, office, hallway, counselor, nurse, principal, attendance, absent) with plain meanings and examples.',
      makerName: 'Vocabulary',
      makerHref: 'packets-vocab.html',
      directDownload: false,
      handoffReason: 'Opens in Vocabulary so you can add audio pronunciation, home-language notes, or custom pictures.',
      draft: {
        kind: 'vocab',
        title: 'School Words for Newcomers',
        lang: 'en',
        homeLanguages: ['es'],
        bilingualGlossary: {
          schedule: { es: 'horario' },
          cafeteria: { es: 'cafeter\u00eda' },
          library: { es: 'biblioteca' },
          counselor: { es: 'consejero' },
          attendance: { es: 'asistencia' },
          principal: { es: 'director' },
        },
        entries: [
          { word: 'schedule', meaning: 'A list of classes or events and the times they happen.', example: 'Check your schedule to find your next class.', pos: 'noun', tier: 'EL Everyday' },
          { word: 'locker', meaning: 'A small metal cabinet where you keep your things at school.', example: 'I keep my coat in my locker.', pos: 'noun', tier: 'EL Everyday' },
          { word: 'cafeteria', meaning: 'The room at school where students buy and eat lunch.', example: 'We eat lunch in the cafeteria at noon.', pos: 'noun', tier: 'EL Everyday' },
          { word: 'gym', meaning: 'A large room for sports and exercise.', example: 'We play basketball in the gym.', pos: 'noun', tier: 'EL Everyday' },
          { word: 'library', meaning: 'A place with books and computers that you can borrow or use.', example: 'You can borrow books from the library.', pos: 'noun', tier: 'EL Everyday' },
          { word: 'office', meaning: 'The room where school staff work and help students and families.', example: 'Go to the main office if you arrive late.', pos: 'noun', tier: 'EL Everyday' },
          { word: 'hallway', meaning: 'A long passage inside a building that leads to rooms.', example: 'Walk on the right side of the hallway.', pos: 'noun', tier: 'EL Everyday' },
          { word: 'counselor', meaning: 'A school worker who helps students with classes, plans and problems.', example: 'The counselor helped me change my schedule.', pos: 'noun', tier: 'EL Everyday', sense: 'nw1' },
          { word: 'nurse', meaning: 'A person who cares for students who are sick or hurt.', example: 'Go to the nurse if you feel sick.', pos: 'noun', tier: 'EL Everyday' },
          { word: 'principal', meaning: 'The person in charge of a school.', example: 'The principal welcomed the new students.', pos: 'noun', tier: 'EL Everyday', sense: 'n1' },
          { word: 'attendance', meaning: 'A record of whether a student is in class each day.', example: 'The teacher takes attendance at the start of class.', pos: 'noun', tier: 'EL Everyday' },
          { word: 'absent', meaning: 'Not at school or not in class.', example: 'He was absent on Monday because he was sick.', pos: 'adjective', tier: 'EL Everyday' },
        ],
      },
    },
    {
      id: 'oer_vocab_el_life_work_g912',
      title: 'English Learners: Work and Everyday Life Words',
      subject: 'Life Skills',
      gradeBand: '9-12',
      standards: 'WIDA ELD · IDEA Transition',
      features: ['Practice', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Twelve practical work and personal finance words (application, interview, resume, coworker, employer, employee, supervisor, shift, wage, paycheck, income, budget) with plain meanings and examples.',
      makerName: 'Vocabulary',
      makerHref: 'packets-vocab.html',
      directDownload: false,
      handoffReason: 'Opens in Vocabulary so you can add audio pronunciation, home-language notes, or custom pictures.',
      draft: {
        kind: 'vocab',
        title: 'Work and Everyday Life Words',
        lang: 'en',
        homeLanguages: ['es'],
        bilingualGlossary: {
          application: { es: 'solicitud' },
          interview: { es: 'entrevista' },
          resume: { es: 'curr\u00edculum' },
          supervisor: { es: 'supervisor' },
          paycheck: { es: 'cheque de pago' },
          budget: { es: 'presupuesto' },
        },
        entries: [
          { word: 'application', meaning: 'A form you fill out to ask for a job or a place in a program.', example: 'She filled out a job application at the store.', pos: 'noun', tier: 'EL Everyday' },
          { word: 'interview', meaning: 'A meeting where someone asks you questions, often for a job.', example: 'He wore a clean shirt to the job interview.', pos: 'noun', tier: 'EL Everyday' },
          { word: 'resume', meaning: 'A short paper that lists your work, school and skills when you apply for a job.', example: 'Bring a copy of your resume to the interview.', pos: 'noun', tier: 'EL Everyday', sense: 'nw2' },
          { word: 'coworker', meaning: 'A person who works at the same place as you.', example: 'My coworker showed me how to use the cash register.', pos: 'noun', tier: 'EL Everyday' },
          { word: 'employer', meaning: 'A person or company that pays people to work.', example: 'My employer gives us a break every four hours.', pos: 'noun', tier: 'EL Everyday' },
          { word: 'employee', meaning: 'A person who works for a person or company and gets paid.', example: 'Each employee wears a name tag.', pos: 'noun', tier: 'EL Everyday' },
          { word: 'supervisor', meaning: 'The person at work who is in charge of you and checks your work.', example: 'Ask your supervisor if you need a day off.', pos: 'noun', tier: 'EL Everyday' },
          { word: 'shift', meaning: 'The hours a person works at a job on one day.', example: 'My shift starts at four and ends at nine.', pos: 'noun', tier: 'EL Everyday', sense: 'n2' },
          { word: 'wage', meaning: 'The money you are paid for each hour or day of work.', example: 'The job pays a wage of fifteen dollars an hour.', pos: 'noun', tier: 'EL Everyday' },
          { word: 'paycheck', meaning: 'The money your employer pays you for the work you did.', example: 'I put part of my paycheck into savings.', pos: 'noun', tier: 'EL Everyday' },
          { word: 'income', meaning: 'The money a person gets, usually from working.', example: 'Her income went up when she got a second job.', pos: 'noun', tier: 'EL Everyday' },
          { word: 'budget', meaning: 'A plan for how you will spend and save your money.', example: 'Make a budget so you know how much you can spend.', pos: 'noun', tier: 'EL Everyday' },
        ],
      },
    },
    {
      id: 'oer_sound_check_k2_a',
      title: 'Sound Skills Check (Form A)',
      subject: 'Literacy',
      gradeBand: 'K-2',
      standards: 'CCSS RF.K.2, RF.1.2 · Informal Sound Skills Check',
      features: ['Check', 'Print-Ready'],
      summary: 'Three-minute adaptive phonological and phonemic awareness check across seven developmental steps (Form A) with adult-led 2-second scoring or student 4-choice mode.',
      makerName: 'Sound Skills Check',
      makerHref: 'packets-sound-check.html',
      directDownload: false,
      handoffReason: 'Opens in Sound Skills Check so you can run the live adaptive check or save a standalone offline check file.',
      draft: {
        kind: 'sound_check',
        form: 'A',
        startLevel: 3,
        mode: 'adult',
        title: 'Sound Skills Check (Form A)',
        samplePrompts: [
          { level: 'Level 1 (Syllables)', prompt: 'How many syllables are in "rainbow"?', answer: '2' },
          { level: 'Level 2 (Rhyme)', prompt: 'Which word rhymes with "cat": hat, dog, sun, or cup?', answer: 'hat' },
          { level: 'Level 3 (Beginning sound)', prompt: 'What is the first sound in "sun"?', answer: '/s/' },
          { level: 'Level 4 (Ending sound)', prompt: 'What is the last sound in "map"?', answer: '/p/' },
          { level: 'Level 5 (Blending)', prompt: 'Put these sounds together: /c/ - /a/ - /t/.', answer: 'cat' },
          { level: 'Level 6 (Blends)', prompt: 'Say "stop" without /s/.', answer: 'top' },
          { level: 'Level 7 (Sound swap)', prompt: 'Say "cat". Change /a/ to /o/.', answer: 'cot' },
        ],
      },
    },
    {
      id: 'oer_math_check_g2_a',
      title: 'Timed Math Check: Two-Digit Addition & Subtraction (Form A)',
      subject: 'Math',
      gradeBand: 'K-2',
      standards: 'CCSS 2.OA.B.2, 2.NBT.B.5 · Forms A-C',
      features: ['Check', 'Print-Ready'],
      summary: 'Two-minute addition and subtraction computation check (Form A, matched with Forms B and C) with sealed answers and optional untimed mode.',
      makerName: 'Math Check',
      makerHref: 'packets-check.html',
      directDownload: false,
      handoffReason: 'Opens in Math Check so you can pick a teacher code, switch Forms A-C, or save a class batch with sealed QR.',
      draft: {
        kind: 'math_check',
        checkId: 'math_computation',
        grade: '2',
        version: 'A',
        title: 'Two-Digit Addition & Subtraction Check (Form A)',
        sampleProblems: [
          { expr: '14 + 5 =', answer: '19' },
          { expr: '18 - 6 =', answer: '12' },
          { expr: '23 + 12 =', answer: '35' },
          { expr: '35 - 11 =', answer: '24' },
          { expr: '42 + 16 =', answer: '58' },
          { expr: '54 - 23 =', answer: '31' },
          { expr: '27 + 15 =', answer: '42' },
          { expr: '63 - 28 =', answer: '35' },
        ],
      },
    },
    {
      id: 'oer_symbol_runner_letters_k2',
      title: 'Quick Naming: Lowercase Letter Naming Fluency',
      subject: 'Literacy',
      gradeBand: 'K-2',
      standards: 'CCSS RF.K.1d · LNF / RAN format',
      features: ['Practice', 'Check', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Rapid lowercase letter naming practice and 1-minute examiner-scored check for early readers building automatic letter recognition, with Spanish and Arabic (RTL) directions and letter-naming glossary in Practice mode.',
      makerName: 'Quick Naming',
      makerHref: 'packets-symbol-runner.html',
      directDownload: false,
      handoffReason: 'Opens in Quick Naming so you can choose Practice or 1-minute Check mode and attach optional audio cues.',
      draft: {
        kind: 'cbm_lnf_ran',
        measures: ['lnf'],
        mode: 'lnf',
        title: 'Lowercase Letter Naming Practice',
        symbols: ['a', 'm', 's', 't', 'e', 'r', 'n', 'o', 'd', 'p', 'c', 'i', 'b', 'g', 'h', 'l'],
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          Letter: { es: 'Letra', ar: '\u062d\u0631\u0641' },
          Sound: { es: 'Sonido', ar: '\u0635\u0648\u062a' },
          Lowercase: { es: 'Min\u00fascula', ar: '\u062d\u0631\u0641 \u0635\u063a\u064a\u0631' },
          Vowel: { es: 'Vocal', ar: '\u062d\u0631\u0641 \u0639\u0644\u0629' },
          Consonant: { es: 'Consonante', ar: '\u062d\u0631\u0641 \u0633\u0627\u0643\u0646' },
          Practice: { es: 'Pr\u00e1ctica', ar: '\u062a\u062f\u0631\u064a\u0628' },
        },
      },
    },
    {
      id: 'oer_read_along_seasons_g23',
      title: 'Read-Along: Why Seasons Change',
      subject: 'Literacy',
      gradeBand: '3-5',
      standards: 'CCSS RF.2.4, RF.3.4 · Repeated Reading',
      features: ['Practice', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Short four-paragraph nonfiction passage about Earth\'s tilt and the seasons, ready to pair with teacher recordings, sentence-by-sentence read-along highlights, and Spanish word help.',
      makerName: 'Read-Along',
      makerHref: 'packets-read-along.html',
      directDownload: false,
      handoffReason: 'Opens in Read-Along with the passage and Spanish glossary pre-loaded so you can record your own voice sentence by sentence or add picture and word supports.',
      draft: {
        kind: 'read_along',
        lang: 'en',
        title: 'Why Seasons Change',
        homeLanguages: ['es'],
        bilingualGlossary: {
          orbit: { es: '\u00f3rbita' },
          axis: { es: 'eje' },
          seasons: { es: 'estaciones' },
          hemisphere: { es: 'hemisferio' },
          sunlight: { es: 'luz solar' },
          autumn: { es: 'oto\u00f1o' },
        },
        text: 'Earth travels in a wide orbit around the sun once every year.\n\nBecause Earth tilts slightly on its axis, different parts of the planet lean toward the sun at different times. This steady tilt is what creates the four seasons.\n\nWhen the northern hemisphere tilts toward the sun, sunlight strikes the ground more directly. Days grow longer and warmer, bringing spring and summer while plants bloom and animals raise their young.\n\nSix months later, the same half of Earth tilts away from the sun. Sunlight spreads out at a lower angle, so days become shorter and cooler, bringing autumn leaves and winter snow.',
      },
    },
    {
      id: 'oer_word_reading_cat_p01',
      title: 'Word Reading Check (Pool 1)',
      subject: 'Literacy',
      gradeBand: 'K-2',
      standards: 'CCSS RF.K.3–RF.3.3 · 8 Decoding Steps',
      features: ['Check', 'Print-Ready'],
      summary: 'Adaptive 12-to-18-word decoding check across eight skill steps (from short-vowel CVC to multisyllabic words) using real recorded words from ten pre-loaded mixed-level audio pools.',
      makerName: 'Word Reading Check',
      makerHref: 'packets-cat.html',
      directDownload: false,
      handoffReason: 'Opens in Word Reading Check so you can pre-load one audio pool, run live offline, or save a single-file offline .html check.',
      draft: {
        kind: 'word_reading_cat',
        poolId: 'pool-01',
        startTier: 3,
        mode: 'student',
        title: 'Word Reading Check (Pool 1)',
        samplePrompts: [
          { tier: 'Tier 1 (Short CVC)', word: 'big' },
          { tier: 'Tier 2 (Digraphs)', word: 'shut' },
          { tier: 'Tier 3 (Blends)', word: 'black' },
          { tier: 'Tier 4 (Silent-e)', word: 'like' },
          { tier: 'Tier 5 (Vowel teams & r)', word: 'train' },
          { tier: 'Tier 6 (Complex patterns)', word: 'house' },
          { tier: 'Tier 7 (Two syllables)', word: 'little' },
          { tier: 'Tier 8 (3+ syllables)', word: 'suddenly' },
        ],
      },
    },
    {
      id: 'oer_word_reading_cat_p02_upper',
      title: 'Multisyllabic & Advanced Decoding Check (CAT, Pool 2)',
      subject: 'Literacy',
      gradeBand: '3-5',
      standards: 'CCSS RF.3.3–RF.5.3 · Tiers 5–8 Entry',
      features: ['Check', 'Print-Ready'],
      summary: 'Upper-elementary and secondary entry point for the Word Reading Check starting at Tier 5 (vowel teams, complex spellings, and multisyllabic words) on Pool 2 while still branching down when earlier patterns need support.',
      makerName: 'Word Reading Check',
      makerHref: 'packets-cat.html',
      directDownload: false,
      handoffReason: 'Opens in Word Reading Check on Pool 2 starting at Tier 5 so you can run live offline or save a standalone offline .html check.',
      draft: {
        kind: 'word_reading_cat',
        poolId: 'pool-02',
        startTier: 5,
        mode: 'student',
        title: 'Word Reading Check (Pool 2)',
        samplePrompts: [
          { tier: 'Tier 1 (Short CVC)', word: 'had' },
          { tier: 'Tier 2 (Digraphs)', word: 'with' },
          { tier: 'Tier 3 (Blends)', word: 'think' },
          { tier: 'Tier 4 (Silent-e)', word: 'time' },
          { tier: 'Tier 5 (Vowel teams & r)', word: 'room' },
          { tier: 'Tier 6 (Complex patterns)', word: 'right' },
          { tier: 'Tier 7 (Two syllables)', word: 'little' },
          { tier: 'Tier 8 (3+ syllables)', word: 'anything' },
        ],
      },
    },
    {
      id: 'oer_word_sounds_syllable_claps_k2',
      title: 'Syllable Claps (1 to 4 Syllables)',
      subject: 'Literacy',
      gradeBand: 'K-2',
      standards: 'CCSS RF.K.2b · Phonological Awareness',
      features: ['Practice', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Ten familiar 1-, 2-, 3-, and 4-syllable words (cat through watermelon) with Spanish and Arabic (RTL) directions and syllable glossary for Syllable Claps audio practice and print cards in phonics and sound practice.',
      makerName: 'Phonics & Sounds',
      makerHref: 'packets-make.html',
      directDownload: false,
      handoffReason: 'Opens in Phonics & Sounds with Syllable Claps selected so you can attach offline speech audio and optional picture cards.',
      draft: {
        kind: 'word_sounds',
        title: 'Syllable Claps (1 to 4 Syllables)',
        lang: 'en',
        pattern: '1 to 4 syllables',
        activities: ['syllable_counting'],
        words: ['cat', 'sun', 'apple', 'rabbit', 'basket', 'banana', 'elephant', 'butterfly', 'alligator', 'watermelon'],
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          Syllable: { es: 'S\u00edlaba', ar: '\u0645\u0642\u0637\u0639 \u0644\u0641\u0638\u064a' },
          Clap: { es: 'Aplaudir', ar: '\u062a\u0635\u0641\u064a\u0642' },
          Beat: { es: 'Golpe', ar: '\u0625\u064a\u0642\u0627\u0639' },
          Part: { es: 'Parte', ar: '\u062c\u0632\u0621' },
          Listen: { es: 'Escuchar', ar: '\u0627\u0633\u062a\u0645\u0639' },
          Count: { es: 'Contar', ar: '\u0639\u062f\u0651' },
        },
      },
    },
    {
      id: 'oer_word_sounds_compound_blend_k2',
      title: 'Compound Word Syllable Blending',
      subject: 'Literacy',
      gradeBand: 'K-2',
      standards: 'CCSS RF.K.2b · Syllable Blending',
      features: ['Practice', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Ten everyday compound words (cupcake, snowball, popcorn, starfish, and more) where students hear two spoken word parts and blend them together, with Spanish and Arabic (RTL) directions and syllable-blending glossary.',
      makerName: 'Phonics & Sounds',
      makerHref: 'packets-make.html',
      directDownload: false,
      handoffReason: 'Opens in Phonics & Sounds with Syllable Blending selected so you can build an offline listening file with both word parts recorded.',
      draft: {
        kind: 'word_sounds',
        title: 'Compound Word Syllable Blending',
        lang: 'en',
        pattern: 'Compound words',
        activities: ['syllable_blending'],
        words: ['cupcake', 'snowball', 'popcorn', 'pancake', 'football', 'backpack', 'starfish', 'sunshine', 'snowman', 'raindrop'],
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          'Compound Word': { es: 'Palabra compuesta', ar: '\u0643\u0644\u0645\u0629 \u0645\u0631\u0643\u0628\u0629' },
          Syllable: { es: 'S\u00edlaba', ar: '\u0645\u0642\u0637\u0639 \u0635\u0648\u062a\u064a' },
          Blend: { es: 'Unir sonidos', ar: '\u062f\u0645\u062c \u0627\u0644\u0623\u0635\u0648\u0627\u062a' },
          'Word Part': { es: 'Parte de la palabra', ar: '\u062c\u0632\u0621 \u0645\u0646 \u0627\u0644\u0643\u0644\u0645\u0629' },
          Listen: { es: 'Escuchar', ar: '\u0627\u0633\u062a\u0645\u0639' },
          Together: { es: 'Juntos', ar: '\u0645\u0639\u064b\u0627' },
        },
      },
    },
    {
      id: 'oer_word_sounds_read_match_cvc_k2',
      title: 'Picture Read & Match (CVC Words)',
      subject: 'Literacy',
      gradeBand: 'K-2',
      standards: 'CCSS RF.K.3, RF.1.3 · Early Decoding',
      features: ['Practice', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Ten decodable short-vowel CVC words paired with built-in offline OpenMoji pictures so students read a word and tap the matching picture, with Spanish and Arabic (RTL) directions and early-decoding glossary.',
      makerName: 'Phonics & Sounds',
      makerHref: 'packets-make.html',
      directDownload: false,
      handoffReason: 'Opens in Phonics & Sounds with Read & Match and built-in offline pictures turned on so you can generate the student file right away.',
      draft: {
        kind: 'word_sounds',
        title: 'Picture Read & Match (CVC Words)',
        lang: 'en',
        pattern: 'Short vowel CVC with pictures',
        activities: ['decoding'],
        words: ['cat', 'dog', 'sun', 'pig', 'bed', 'bus', 'bug', 'bat', 'fox', 'pen'],
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          Decode: { es: 'Decodificar', ar: '\u0641\u0643 \u0627\u0644\u062a\u0631\u0645\u064a\u0632' },
          'Short Vowel': { es: 'Vocal corta', ar: '\u062d\u0631\u0641 \u0639\u0644\u0629 \u0642\u0635\u064a\u0631' },
          Picture: { es: 'Imagen', ar: '\u0635\u0648\u0631\u0629' },
          Match: { es: 'Emparejar', ar: '\u0645\u0637\u0627\u0628\u0642\u0629' },
          'Sound Out': { es: 'Pronunciar por sonidos', ar: '\u0646\u0637\u0642 \u0627\u0644\u0623\u0635\u0648\u0627\u062a' },
          Word: { es: 'Palabra', ar: '\u0643\u0644\u0645\u0629' },
        },
      },
    },
    {
      // 2026-12-07: the one starter pack that opens Word Sounds with Dynamic practice (draft.helpMode).
      id: 'oer_word_sounds_sh_ch_dynamic_k2',
      title: 'sh and ch Sounds (Dynamic check)',
      subject: 'Literacy',
      gradeBand: 'K-2',
      standards: 'CCSS RF.1.2b, RF.1.2c \u00b7 Phonemic Awareness',
      features: ['Practice', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Ten short words with sh or ch at the start or end (ship, chop, fish, much and more) for Find Sounds and Blend Sounds, set to Dynamic check: no help at first; on a miss the file gives step-by-step help, teaches the missed sound, then checks it with new words. Print the Teacher script in Phonics & Sounds to teach the words first. Spanish and Arabic (RTL) directions and glossary. Not a standardized test.',
      makerName: 'Phonics & Sounds',
      makerHref: 'packets-make.html',
      directDownload: false,
      handoffReason: 'Opens in Phonics & Sounds with Find Sounds, Blend Sounds and Dynamic check chosen, so you can print the Teacher script and make the student file.',
      draft: {
        kind: 'word_sounds',
        title: 'sh and ch Sounds (Dynamic check)',
        lang: 'en',
        pattern: 'sh and ch',
        activities: ['isolation', 'blending'],
        helpMode: 'dynamic',
        words: ['ship', 'shop', 'shed', 'shut', 'fish', 'dish', 'chip', 'chop', 'chin', 'much'],
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          Sound: { es: 'Sonido', ar: '\u0635\u0648\u062a' },
          Word: { es: 'Palabra', ar: '\u0643\u0644\u0645\u0629' },
          Blend: { es: 'Combinar sonidos', ar: '\u062f\u0645\u062c \u0627\u0644\u0623\u0635\u0648\u0627\u062a' },
          Listen: { es: 'Escuchar', ar: '\u0627\u0633\u062a\u0645\u0639' },
          Consonant: { es: 'Consonante', ar: '\u062d\u0631\u0641 \u0633\u0627\u0643\u0646' },
          Together: { es: 'Juntos', ar: '\u0645\u0639\u064b\u0627' },
        },
      },
    },
    {
      // 2026-12-07 (round 4): two Word Sounds packs for a kindergarten-level student who speaks Brazilian Portuguese.
      // Their sounds are the patterns packets_l1_phonology.js lists for 'pt'; the other words have none of them, so the
      // teacher can compare. This one: final stops and final l.
      id: 'oer_word_sounds_pt_final_sounds_k2',
      title: 'Last Sounds for Portuguese Speakers (Dynamic check)',
      subject: 'Literacy',
      gradeBand: 'K-2',
      standards: 'CCSS RF.K.2d, RF.1.2b \u00b7 Phonemic Awareness',
      features: ['Practice', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Eighteen short words for a kindergarten-level student who speaks Brazilian Portuguese, for Find Sounds and Blend Sounds. Ten end in a sound that is new for many Portuguese speakers in that place: p, t, d or g (cat, map, dog, bed, cup, bag) or l (ball, bell, doll, fall). Eight end in other sounds (sun, man, fan, pen, ten, mom, bus, jam), so you can compare the two groups. Set to Dynamic check: no help at first; on a miss the file gives step-by-step help, teaches the missed sound, then checks it with new words. Portuguese directions and glossary. Hearing English through the sounds of a first language is an expected part of learning a new language, not a sign of a reading problem.',
      makerName: 'Phonics & Sounds',
      makerHref: 'packets-make.html',
      directDownload: false,
      handoffReason: 'Opens in Phonics & Sounds with Find Sounds, Blend Sounds, Dynamic check, Portuguese as the home language and its sound bridge turned on, so you can print the Teacher script and make the student file.',
      draft: {
        kind: 'word_sounds',
        title: 'Last Sounds in Words',
        lang: 'en',
        pattern: 'Last sounds: p, t, d, g and l',
        activities: ['isolation', 'blending'],
        helpMode: 'dynamic',
        words: ['sun', 'man', 'fan', 'pen', 'ten', 'mom', 'bus', 'jam', 'cat', 'map', 'dog', 'bed', 'cup', 'bag', 'ball', 'bell', 'doll', 'fall'],
        homeLanguages: ['pt'],
        // The home-language sound bridge is on for Portuguese when the maker opens (draft.l1).
        l1: 'pt',
        bilingualGlossary: {
          Sound: { pt: 'Som' },
          Word: { pt: 'Palavra' },
          Listen: { pt: 'Escutar' },
          'Last sound': { pt: 'Som final' },
          Blend: { pt: 'Juntar os sons' },
          Together: { pt: 'Juntos' },
        },
      },
    },
    {
      // 2026-12-07 (round 4): the second pack: short i beside long e, h beside r, th beside s.
      id: 'oer_word_sounds_pt_new_sounds_k2',
      title: 'New Sounds for Portuguese Speakers (Dynamic check)',
      subject: 'Literacy',
      gradeBand: 'K-2',
      standards: 'CCSS RF.K.2d, RF.1.2b \u00b7 Phonemic Awareness',
      features: ['Practice', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Twenty-two short words for a kindergarten-level student who speaks Brazilian Portuguese, for Find Sounds and Blend Sounds. They put sounds that are new for many Portuguese speakers beside close sounds, so you can compare: short i beside long e (bin, pin, win, fish; bean, seen, see, bee), h beside r at the start of a word (ham and ram, hay and ray, hose and rose), and th beside s (thumb and sum, moth and moss). Four more words have none of the new sounds (sun, man, pen, mom). Set to Dynamic check: no help at first; on a miss the file gives step-by-step help, teaches the missed sound, then checks it with new words. Portuguese directions and glossary. Hearing English through the sounds of a first language is an expected part of learning a new language, not a sign of a reading problem.',
      makerName: 'Phonics & Sounds',
      makerHref: 'packets-make.html',
      directDownload: false,
      handoffReason: 'Opens in Phonics & Sounds with Find Sounds, Blend Sounds, Dynamic check, Portuguese as the home language and its sound bridge turned on, so you can print the Teacher script and make the student file.',
      draft: {
        kind: 'word_sounds',
        title: 'Sounds to Listen For',
        lang: 'en',
        pattern: 'Short i and long e, h and r, th and s',
        activities: ['isolation', 'blending'],
        helpMode: 'dynamic',
        words: ['sun', 'man', 'pen', 'mom', 'bin', 'pin', 'win', 'fish', 'bean', 'seen', 'see', 'bee', 'ham', 'ram', 'hay', 'ray', 'hose', 'rose', 'thumb', 'sum', 'moth', 'moss'],
        homeLanguages: ['pt'],
        l1: 'pt',
        bilingualGlossary: {
          Sound: { pt: 'Som' },
          Word: { pt: 'Palavra' },
          Listen: { pt: 'Escutar' },
          'First sound': { pt: 'Som inicial' },
          Blend: { pt: 'Juntar os sons' },
          Together: { pt: 'Juntos' },
        },
      },
    },
    {
      id: 'oer_science_water_cycle_g35',
      title: 'Water Cycle Stages Sequence',
      subject: 'Science',
      gradeBand: '3-5',
      standards: 'NGSS 3-5-ESS2 · Earth Systems',
      features: ['Practice', 'Check', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Order evaporation, condensation, precipitation, and collection using keyboard-friendly sequence cards with Spanish and Arabic (RTL) directions, science glossary, and a matching paper backup.',
      makerName: 'Choice, Sort & Write',
      makerHref: 'packets-choice.html',
      directDownload: true,
      buildKind: 'choice',
      buildConfig: {
        templateId: 'sci_water_cycle_seq',
        mode: 'practice',
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          Evaporation: { es: 'Evaporaci\u00f3n', ar: '\u0627\u0644\u062a\u0628\u062e\u0631' },
          Condensation: { es: 'Condensaci\u00f3n', ar: '\u0627\u0644\u062a\u0643\u062b\u064a\u0641' },
          Precipitation: { es: 'Precipitaci\u00f3n', ar: '\u0627\u0644\u0647\u0637\u0648\u0644' },
          Collection: { es: 'Recolecci\u00f3n', ar: '\u0627\u0644\u062a\u062c\u0645\u064a\u0639' },
          Vapor: { es: 'Vapor', ar: '\u0628\u062e\u0627\u0631' },
          Cycle: { es: 'Ciclo', ar: '\u062f\u0648\u0631\u0629' },
        },
      },
    },
    {
      id: 'oer_stem_simple_machines_g35',
      title: 'Levers & Ramps Simple Machines Check',
      subject: 'STEM',
      gradeBand: '3-5',
      standards: 'NGSS 3-5-PS2 · Forces & Motion',
      features: ['Practice', 'Check', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Interactive seesaw lever and inclined ramp quick check with adaptive hints, visual force diagrams, and Spanish and Arabic (RTL) directions and forces glossary in Practice mode.',
      makerName: 'STEM Quick Checks',
      makerHref: 'packets-stem-lab.html',
      directDownload: true,
      buildKind: 'stem_lab',
      buildConfig: {
        starterId: 'forces_simple_machines',
        adaptiveScaffold: true,
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          Lever: { es: 'Palanca', ar: '\u0631\u0627\u0641\u0639\u0629' },
          Fulcrum: { es: 'Punto de apoyo', ar: '\u0646\u0642\u0637\u0629 \u0627\u0644\u0627\u0631\u062a\u0643\u0627\u0632' },
          Ramp: { es: 'Rampa', ar: '\u0645\u0646\u062d\u062f\u0631' },
          Force: { es: 'Fuerza', ar: '\u0642\u0648\u0629' },
          Load: { es: 'Carga', ar: '\u062d\u0645\u0644' },
          Distance: { es: 'Distancia', ar: '\u0645\u0633\u0627\u0641\u0629' },
        },
      },
    },
    {
      id: 'oer_life_skills_community_signs_g612',
      title: 'Community Signs & Public Information',
      subject: 'Life Skills',
      gradeBand: '9-12',
      standards: 'IDEA Transition · Functional Reading',
      features: ['Practice', 'Check', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Everyday public signs, symbols, and action choices for community navigation with keyboard access, Spanish and Arabic (RTL) directions, safety glossary, and printable practice cards.',
      makerName: 'Life Skills & Transition',
      makerHref: 'packets-life-skills.html',
      directDownload: true,
      buildKind: 'life_skills',
      buildConfig: {
        starterId: 'ls_community_signs',
        mode: 'practice',
        adaptiveScaffold: true,
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          Exit: { es: 'Salida', ar: '\u0645\u062e\u0631\u062c' },
          Caution: { es: 'Precauci\u00f3n', ar: '\u062a\u062d\u0630\u064a\u0631' },
          Accessible: { es: 'Accesible', ar: '\u0645\u062a\u0627\u062d \u0644\u0644\u062c\u0645\u064a\u0639' },
          Crosswalk: { es: 'Cruce peatonal', ar: '\u0645\u0645\u0631 \u0645\u0634\u0627\u0629' },
          Emergency: { es: 'Emergencia', ar: '\u0637\u0648\u0627\u0631\u0626' },
          Entrance: { es: 'Entrada', ar: '\u0645\u062f\u062e\u0644' },
        },
      },
    },
    {
      id: 'oer_choice_story_elements_g35',
      title: 'Story Elements Choice Board',
      subject: 'Literacy',
      gradeBand: '3-5',
      standards: 'CCSS RL.3-5.3 · Story Structure & UDL Choice',
      features: ['Practice', 'Bilingual Family Kit', 'UDL Choice', 'Print-Ready'],
      summary: 'Students pick how to analyze characters, setting, and plot across a 3-choice UDL board with Spanish and Arabic (RTL) directions, story glossary, and printable backup.',
      makerName: 'Choice, Sort & Write',
      makerHref: 'packets-choice.html',
      directDownload: true,
      buildKind: 'choice',
      buildConfig: {
        templateId: 'ela_story_elements_choice',
        mode: 'practice',
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          Character: { es: 'Personaje', ar: '\u0634\u062e\u0635\u064a\u0629' },
          Setting: { es: 'Escenario', ar: '\u0627\u0644\u0632\u0645\u0627\u0646 \u0648\u0627\u0644\u0645\u0643\u0627\u0646' },
          Plot: { es: 'Trama', ar: '\u0627\u0644\u062d\u0628\u0643\u0629' },
          Conflict: { es: 'Conflicto', ar: '\u0635\u0631\u0627\u0639' },
          Resolution: { es: 'Resoluci\u00f3n', ar: '\u062d\u0644' },
          Theme: { es: 'Tema', ar: '\u0627\u0644\u0641\u0643\u0631\u0629 \u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629' },
        },
      },
    },
    {
      id: 'oer_manip_clock_time_k2',
      title: 'Interactive Clock & Telling Time',
      subject: 'Math',
      gradeBand: 'K-2',
      standards: 'CCSS 1.MD.B.3, 2.MD.C.7 · Telling Time',
      features: ['Practice', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Hands-on analog clock manipulative for hour, half-hour, and five-minute time reading with step hints, Spanish and Arabic (RTL) directions, and printable cards.',
      makerName: 'Visual Math Manipulatives',
      makerHref: 'packets-manipulatives.html',
      directDownload: true,
      buildKind: 'manipulatives',
      buildConfig: {
        starterId: 'clk_tell_time_g2',
        title: 'Interactive Clock & Telling Time',
        adaptiveScaffold: true,
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          Hour: { es: 'Hora', ar: '\u0633\u0627\u0639\u0629' },
          Minute: { es: 'Minuto', ar: '\u062f\u0642\u064a\u0642\u0629' },
          Clock: { es: 'Reloj', ar: '\u0633\u0627\u0639\u0629 \u062d\u0627\u0626\u0637' },
          'Half past': { es: 'Y media', ar: '\u0648\u0627\u0644\u0646\u0635\u0641' },
          Quarter: { es: 'Cuarto', ar: '\u0631\u0628\u0639' },
          Elapsed: { es: 'Transcurrido', ar: '\u0627\u0644\u0645\u0646\u0642\u0636\u064a' },
        },
      },
    },
    {
      id: 'oer_stem_area_perimeter_g35',
      title: 'Area and Perimeter Grid Lab',
      subject: 'Math',
      gradeBand: '3-5',
      standards: 'CCSS 3.MD.C.7, 4.MD.A.3 · Area & Perimeter',
      features: ['Practice', 'Check', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Interactive unit-square rectangle explorer comparing area and perimeter with visual grids, adaptive hints, Spanish and Arabic (RTL) directions and geometry glossary, and printable worksheets.',
      makerName: 'STEM Quick Checks',
      makerHref: 'packets-stem-lab.html',
      directDownload: true,
      buildKind: 'stem_lab',
      buildConfig: {
        starterId: 'geom_area_perimeter',
        adaptiveScaffold: true,
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          Area: { es: '\u00c1rea', ar: '\u0627\u0644\u0645\u0633\u0627\u062d\u0629' },
          Perimeter: { es: 'Per\u00edmetro', ar: '\u0627\u0644\u0645\u062d\u064a\u0637' },
          Length: { es: 'Longitud', ar: '\u0627\u0644\u0637\u0648\u0644' },
          Width: { es: 'Ancho', ar: '\u0627\u0644\u0639\u0631\u0636' },
          'Unit Square': { es: 'Unidad cuadrada', ar: '\u0648\u062d\u062f\u0629 \u0645\u0631\u0628\u0639\u0629' },
          Rectangle: { es: 'Rect\u00e1ngulo', ar: '\u0645\u0633\u062a\u0637\u064a\u0644' },
        },
      },
    },
    {
      id: 'oer_stem_plant_growth_g35',
      title: 'Plant Growth Data Explorer',
      subject: 'Science',
      gradeBand: '3-5',
      standards: 'NGSS 3-5-LS1 · Data & Graphing',
      features: ['Practice', 'Check', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Plot sunlight and plant-height measurements, compute simple averages, and answer evidence questions completely offline with a 6-term Spanish science glossary.',
      makerName: 'STEM Quick Checks',
      makerHref: 'packets-stem-lab.html',
      directDownload: true,
      buildKind: 'stem_lab',
      buildConfig: {
        starterId: 'data_plant_growth',
        adaptiveScaffold: true,
        homeLanguages: ['es'],
        bilingualGlossary: {
          Mean: { es: 'Media' },
          Median: { es: 'Mediana' },
          Range: { es: 'Rango' },
          Trial: { es: 'Prueba' },
          Sunlight: { es: 'Luz solar' },
          Height: { es: 'Altura' },
        },
      },
    },
    {
      id: 'oer_stem_torque_ramps_g68',
      title: 'Torque and Ramp Trade-Offs Lab',
      subject: 'STEM',
      gradeBand: '6-8',
      standards: 'NGSS MS-PS2 · Mechanical Advantage',
      features: ['Practice', 'Check', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Explore lever arm torque and inclined-plane effort trade-offs with visual balance feedback, stretch items, and Spanish and Arabic (RTL) directions and physics glossary.',
      makerName: 'STEM Quick Checks',
      makerHref: 'packets-stem-lab.html',
      directDownload: true,
      buildKind: 'stem_lab',
      buildConfig: {
        starterId: 'forces_torque_ramps',
        adaptiveScaffold: true,
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          Torque: { es: 'Torque', ar: '\u0639\u0632\u0645 \u0627\u0644\u062f\u0648\u0631\u0627\u0646' },
          Effort: { es: 'Esfuerzo', ar: '\u0627\u0644\u062c\u0647\u062f' },
          'Lever Arm': { es: 'Brazo de palanca', ar: '\u0630\u0631\u0627\u0639 \u0627\u0644\u0631\u0627\u0641\u0639\u0629' },
          'Inclined Plane': { es: 'Plano inclinado', ar: '\u0645\u0633\u062a\u0648\u0649 \u0645\u0627\u0626\u0644' },
          Balance: { es: 'Equilibrio', ar: '\u062a\u0648\u0627\u0632\u0646' },
          'Mechanical Advantage': { es: 'Ventaja mec\u00e1nica', ar: '\u0627\u0644\u0641\u0627\u0626\u062f\u0629 \u0627\u0644\u0622\u0644\u064a\u0629' },
        },
      },
    },
    {
      id: 'oer_playlist_stem_engineering_g58',
      title: 'Circuits, Levers & Angles Unit Playlist',
      subject: 'Unit Playlist',
      gradeBand: '6-8',
      standards: 'NGSS 4-PS3, MS-PS2 · CCSS 7.G.B.5 · STEM Arc',
      features: ['Practice', 'UDL Choice', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Four-stage offline STEM playlist linking Series Circuits, Simple Machine Levers, Angles & Triangles, and UDL Reflection in one student file.',
      makerName: 'Unit Playlists',
      makerHref: 'packets-playlist.html',
      directDownload: true,
      buildKind: 'playlist',
      buildConfig: {
        arcId: 'arc_stem_engineering_g58',
        adaptiveScaffold: true,
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          Circuit: { es: 'Circuito', ar: '\u062f\u0627\u0626\u0631\u0629 \u0643\u0647\u0631\u0628\u0627\u0626\u064a\u0629' },
          Switch: { es: 'Interruptor', ar: '\u0645\u0641\u062a\u0627\u062d' },
          Voltage: { es: 'Voltaje', ar: '\u0627\u0644\u062c\u0647\u062f' },
          Lever: { es: 'Palanca', ar: '\u0631\u0627\u0641\u0639\u0629' },
          Force: { es: 'Fuerza', ar: '\u0642\u0648\u0629' },
          Angle: { es: '\u00c1ngulo', ar: '\u0632\u0627\u0648\u064a\u0629' },
        },
      },
    },
    {
      id: 'oer_manip_base_ten_k2',
      title: 'Base-Ten Place Value Practice',
      subject: 'Math',
      gradeBand: 'K-2',
      standards: 'CCSS 1.NBT.B.2, 2.NBT.A.1 · Place Value',
      features: ['Practice', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Interactive hundreds, tens, and ones place-value blocks with hints, Spanish and Arabic (RTL) math glossary, and printable manipulative cards.',
      makerName: 'Visual Math Manipulatives',
      makerHref: 'packets-manipulatives.html',
      directDownload: true,
      buildKind: 'manipulatives',
      buildConfig: {
        starterId: 'b10_place_value_g2',
        title: 'Base-Ten Place Value Practice',
        adaptiveScaffold: true,
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          Ones: { es: 'Unidades', ar: '\u0622\u062d\u0627\u062f' },
          Tens: { es: 'Decenas', ar: '\u0639\u0634\u0631\u0627\u062a' },
          Hundreds: { es: 'Centenas', ar: '\u0645\u0626\u0627\u062a' },
          'Place Value': { es: 'Valor posicional', ar: '\u0627\u0644\u0642\u064a\u0645\u0629 \u0627\u0644\u0645\u0643\u0627\u0646\u064a\u0629' },
          Regroup: { es: 'Reagrupar', ar: '\u0625\u0639\u0627\u062f\u0629 \u0627\u0644\u062a\u062c\u0645\u064a\u0639' },
          Total: { es: 'Total', ar: '\u0627\u0644\u0645\u062c\u0645\u0648\u0639' },
        },
      },
    },
    {
      id: 'oer_manip_area_model_g35',
      title: 'Partial-Products Area Model',
      subject: 'Math',
      gradeBand: '3-5',
      standards: 'CCSS 4.NBT.B.5 · Multi-Digit Multiplication',
      features: ['Practice', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Visual area-model rectangles breaking multi-digit multiplication into tens and ones partial products with Spanish and Arabic (RTL) directions, math glossary, and printable practice sheets.',
      makerName: 'Visual Math Manipulatives',
      makerHref: 'packets-manipulatives.html',
      directDownload: true,
      buildKind: 'manipulatives',
      buildConfig: {
        starterId: 'am_partial_products_g4',
        title: 'Partial-Products Area Model',
        adaptiveScaffold: true,
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          Area: { es: '\u00c1rea', ar: '\u0627\u0644\u0645\u0633\u0627\u062d\u0629' },
          'Partial product': { es: 'Producto parcial', ar: '\u062d\u0627\u0635\u0644 \u0636\u0631\u0628 \u062c\u0632\u0626\u064a' },
          Factor: { es: 'Factor', ar: '\u0639\u0627\u0645\u0644' },
          Multiply: { es: 'Multiplicar', ar: '\u064a\u0636\u0631\u0628' },
          Tens: { es: 'Decenas', ar: '\u0639\u0634\u0631\u0627\u062a' },
          Ones: { es: 'Unidades', ar: '\u0622\u062d\u0627\u062f' },
        },
      },
    },
    {
      id: 'oer_life_skills_money_g912',
      title: 'Making Change & Budgeting Practice',
      subject: 'Life Skills',
      gradeBand: '9-12',
      standards: 'IDEA Transition · Consumer Math',
      features: ['Practice', 'Check', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Real-world coin, bill, and everyday budget calculations with step-by-step adaptive hints, Spanish and Arabic (RTL) money glossary, and paper backup.',
      makerName: 'Life Skills & Transition',
      makerHref: 'packets-life-skills.html',
      directDownload: true,
      buildKind: 'life_skills',
      buildConfig: {
        starterId: 'ls_money_change',
        mode: 'practice',
        adaptiveScaffold: true,
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          Change: { es: 'Cambio', ar: '\u0627\u0644\u0628\u0627\u0642\u064a' },
          Budget: { es: 'Presupuesto', ar: '\u0645\u064a\u0632\u0627\u0646\u064a\u0629' },
          Total: { es: 'Total', ar: '\u0627\u0644\u0645\u062c\u0645\u0648\u0639' },
          Receipt: { es: 'Recibo', ar: '\u0625\u064a\u0635\u0627\u0644' },
          Coins: { es: 'Monedas', ar: '\u0639\u0645\u0644\u0627\u062a \u0645\u0639\u062f\u0646\u064a\u0629' },
          Price: { es: 'Precio', ar: '\u0627\u0644\u0633\u0639\u0631' },
        },
      },
    },
    {
      id: 'oer_playlist_community_indep_g912',
      title: 'Community Independence & Focus Unit Playlist',
      subject: 'Unit Playlist',
      gradeBand: '9-12',
      standards: 'IDEA Transition · Executive Function & Functional Skills',
      features: ['Practice', 'UDL Choice', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Five-stage offline transition playlist linking Task Chunking, Community Signs, Calendar Planning, Laundry Care, and UDL Reflection.',
      makerName: 'Unit Playlists',
      makerHref: 'packets-playlist.html',
      directDownload: true,
      buildKind: 'playlist',
      buildConfig: {
        arcId: 'arc_community_indep_g912',
        adaptiveScaffold: true,
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          Schedule: { es: 'Horario', ar: '\u062c\u062f\u0648\u0644 \u0632\u0645\u0646\u064a' },
          Appointment: { es: 'Cita', ar: '\u0645\u0648\u0639\u062f' },
          Reminder: { es: 'Recordatorio', ar: '\u062a\u0630\u0643\u064a\u0631' },
          Caution: { es: 'Precauci\u00f3n', ar: '\u062d\u0630\u0631' },
          Checklist: { es: 'Lista de verificaci\u00f3n', ar: '\u0642\u0627\u0626\u0645\u0629 \u0645\u0631\u0627\u062c\u0639\u0629' },
          Priority: { es: 'Prioridad', ar: '\u0623\u0648\u0644\u0648\u064a\u0629' },
        },
      },
    },
    {
      id: 'oer_aac_classroom_board',
      title: 'Classroom Participation AAC Board',
      subject: 'AAC & Access',
      gradeBand: 'K-12',
      standards: 'IDEA AT · UDL Access · Core Vocabulary',
      features: ['Switch-Accessible', 'Non-Scored Support', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Offline classroom core communication board with Fitzgerald color coding, sentence strip, Spanish and Arabic (RTL) directions and classroom glossary, and switch scanning for turn-taking, asking for help, and group work.',
      makerName: 'AAC Boards',
      makerHref: 'packets-aac.html',
      directDownload: true,
      buildKind: 'aac',
      buildConfig: {
        starterId: 'classroom_participation',
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          Help: { es: 'Ayuda', ar: '\u0645\u0633\u0627\u0639\u062f\u0629' },
          Question: { es: 'Pregunta', ar: '\u0633\u0624\u0627\u0644' },
          Turn: { es: 'Turno', ar: '\u062f\u0648\u0631' },
          Listen: { es: 'Escuchar', ar: '\u0627\u0633\u062a\u0645\u0639' },
          Finished: { es: 'Termin\u00e9', ar: '\u0627\u0646\u062a\u0647\u064a\u062a' },
          Break: { es: 'Descanso', ar: '\u0627\u0633\u062a\u0631\u0627\u062d\u0629' },
        },
      },
    },
    {
      id: 'oer_aac_feelings_sensory',
      title: 'Feelings & Sensory Breaks AAC Board',
      subject: 'AAC & Access',
      gradeBand: 'K-12',
      standards: 'IDEA AT · UDL Self-Regulation · Core Vocabulary',
      features: ['Switch-Accessible', 'Non-Scored Support', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Switch-accessible visual communication board for naming feelings, requesting quiet sensory breaks, and communicating comfort needs with Spanish and Arabic (RTL) directions and feelings glossary without internet or accounts.',
      makerName: 'AAC Boards',
      makerHref: 'packets-aac.html',
      directDownload: true,
      buildKind: 'aac',
      buildConfig: {
        starterId: 'feelings_sensory_breaks',
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          Calm: { es: 'Calma', ar: '\u0647\u062f\u0648\u0621' },
          Quiet: { es: 'Silencio', ar: '\u0647\u0627\u062f\u0626' },
          Loud: { es: 'Fuerte', ar: '\u0639\u0627\u0644\u064d' },
          Break: { es: 'Descanso', ar: '\u0627\u0633\u062a\u0631\u0627\u062d\u0629' },
          Tired: { es: 'Cansado', ar: '\u0645\u062a\u0639\u0628' },
          Ready: { es: 'Listo', ar: '\u062c\u0627\u0647\u0632' },
        },
      },
    },
    {
      id: 'oer_sel_calm_reset',
      title: 'Calm-Down Strategy Cards Toolkit',
      subject: 'SEL & Focus',
      gradeBand: 'K-12',
      standards: 'CASEL Self-Management · UDL Engagement',
      features: ['Non-Scored Support', 'UDL Choice', 'Bilingual Family Kit', 'Switch-Accessible', 'Print-Ready'],
      summary: 'Non-scored offline regulation menu with visual breathing, grounding, and movement reset choices plus a 6-term Spanish coping glossary students can browse independently at a calm-down station.',
      makerName: 'Focus & Calm-Down Tools',
      makerHref: 'packets-sel.html',
      directDownload: true,
      buildKind: 'sel',
      buildConfig: {
        starterId: 'sel_calm_reset_cards',
        homeLanguages: ['es'],
        bilingualGlossary: {
          Calm: { es: 'Calma' },
          Breathe: { es: 'Respirar' },
          Stretch: { es: 'Estirar' },
          Break: { es: 'Descanso' },
          Quiet: { es: 'Silencio' },
          Ready: { es: 'Listo' },
        },
      },
    },
    {
      id: 'oer_sel_first_then',
      title: 'First-Then & Visual Task Checklist',
      subject: 'SEL & Focus',
      gradeBand: 'K-2',
      standards: 'Executive Function · UDL Visual Schedules',
      features: ['Non-Scored Support', 'Bilingual Family Kit', 'Switch-Accessible', 'Print-Ready'],
      summary: 'Visual First-Then board and step-by-step routine checklist with Spanish and Arabic (RTL) directions and routine vocabulary designed for smooth classroom transitions and independent starts.',
      makerName: 'Focus & Calm-Down Tools',
      makerHref: 'packets-sel.html',
      directDownload: true,
      buildKind: 'sel',
      buildConfig: {
        starterId: 'sel_first_then_routine',
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          First: { es: 'Primero', ar: '\u0623\u0648\u0644\u0627\u064b' },
          Then: { es: 'Despu\u00e9s', ar: '\u062b\u0645' },
          Checklist: { es: 'Lista de pasos', ar: '\u0642\u0627\u0626\u0645\u0629 \u0645\u0631\u0627\u062c\u0639\u0629' },
          Finished: { es: 'Terminado', ar: '\u0627\u0646\u062a\u0647\u0649' },
          Break: { es: 'Descanso', ar: '\u0627\u0633\u062a\u0631\u0627\u062d\u0629' },
          Ready: { es: 'Listo', ar: '\u062c\u0627\u0647\u0632' },
        },
      },
    },
    {
      id: 'oer_sel_focus_timer',
      title: 'Visual Focus & Break Timer Toolkit',
      subject: 'SEL & Focus',
      gradeBand: 'K-12',
      standards: 'Executive Function · UDL Self-Regulation',
      features: ['Non-Scored Support', 'Switch-Accessible', 'Print-Ready'],
      summary: 'Non-scored visual work-and-break interval timer with calm progress cues for independent work blocks, study stations, and structured transitions.',
      makerName: 'Focus & Calm-Down Tools',
      makerHref: 'packets-sel.html',
      directDownload: true,
      buildKind: 'sel',
      buildConfig: {
        starterId: 'sel_focus_break_blocks',
      },
    },
    {
      id: 'oer_life_skills_transit_g912',
      title: 'Transit & Schedule Reading Practice',
      subject: 'Life Skills',
      gradeBand: '9-12',
      standards: 'IDEA Transition · Community Navigation',
      features: ['Practice', 'Check', 'Bilingual Family Kit', 'Switch-Accessible', 'Print-Ready'],
      summary: 'Interactive bus route, stop, and departure-table reading scenarios with step-by-step adaptive hints, Spanish and Arabic (RTL) directions, transit glossary, and a printable paper backup.',
      makerName: 'Life Skills & Transition',
      makerHref: 'packets-life-skills.html',
      directDownload: true,
      buildKind: 'life_skills',
      buildConfig: {
        starterId: 'ls_transit_routes',
        mode: 'practice',
        adaptiveScaffold: true,
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          Route: { es: 'Ruta', ar: '\u0645\u0633\u0627\u0631' },
          Transfer: { es: 'Transbordo', ar: '\u062a\u062d\u0648\u064a\u0644' },
          Departure: { es: 'Salida', ar: '\u0645\u063a\u0627\u062f\u0631\u0629' },
          Arrival: { es: 'Llegada', ar: '\u0648\u0635\u0648\u0644' },
          Platform: { es: 'And\u00e9n', ar: '\u0631\u0635\u064a\u0641' },
          Schedule: { es: 'Horario', ar: '\u062c\u062f\u0648\u0644 \u0645\u0648\u0627\u0639\u064a\u062f' },
        },
      },
    },
    {
      id: 'oer_aac_core_first_words',
      title: 'Core First Words AAC Board',
      subject: 'AAC & Access',
      gradeBand: 'K-2',
      standards: 'IDEA AT · Early Communication · Core Vocabulary',
      features: ['Switch-Accessible', 'Non-Scored Support', 'Print-Ready'],
      summary: 'High-contrast 16-tile starter communication board with essential early core words (more, help, stop, want, go, finished) and switch scanning.',
      makerName: 'AAC Boards',
      makerHref: 'packets-aac.html',
      directDownload: true,
      buildKind: 'aac',
      buildConfig: {
        starterId: 'core_16_first_words',
      },
    },
    {
      id: 'oer_aac_home_daily',
      title: 'Home & Daily Needs AAC Board',
      subject: 'AAC & Access',
      gradeBand: 'K-12',
      standards: 'IDEA AT · Family Communication · Core Vocabulary',
      features: ['Switch-Accessible', 'Non-Scored Support', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Take-home visual communication board covering meals, hygiene, comfort, and daily family routines with built-in offline speech, Spanish and Arabic (RTL) directions and home-routine glossary, and paper backup.',
      makerName: 'AAC Boards',
      makerHref: 'packets-aac.html',
      directDownload: true,
      buildKind: 'aac',
      buildConfig: {
        starterId: 'home_daily_needs',
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          Hungry: { es: 'Hambre', ar: '\u062c\u0627\u0626\u0639' },
          Water: { es: 'Agua', ar: '\u0645\u0627\u0621' },
          Sleep: { es: 'Dormir', ar: '\u0646\u0648\u0645' },
          Bathroom: { es: 'Ba\u00f1o', ar: '\u062d\u0645\u0627\u0645' },
          Play: { es: 'Jugar', ar: '\u0644\u0639\u0628' },
          Home: { es: 'Casa', ar: '\u0628\u064a\u062a' },
        },
      },
    },
    {
      id: 'oer_sel_chunk_it',
      title: 'Chunk It Task Breakdown Checklist',
      subject: 'SEL & Focus',
      gradeBand: '3-5',
      standards: 'Executive Function · UDL Task Initiation',
      features: ['Non-Scored Support', 'UDL Choice', 'Switch-Accessible', 'Print-Ready'],
      summary: 'Step-by-step assignment chunker that splits multi-part classwork into bite-sized checkable milestones with calm visual progress feedback.',
      makerName: 'Focus & Calm-Down Tools',
      makerHref: 'packets-sel.html',
      directDownload: true,
      buildKind: 'sel',
      buildConfig: {
        starterId: 'sel_task_chunks_routine',
      },
    },
    {
      id: 'oer_life_skills_calendar_g912',
      title: 'Calendar & Appointment Planning Practice',
      subject: 'Life Skills',
      gradeBand: '9-12',
      standards: 'IDEA Transition · Time Management & Planning',
      features: ['Practice', 'Check', 'Bilingual Family Kit', 'Switch-Accessible', 'Print-Ready'],
      summary: 'Real-world weekly schedule, appointment confirmation, and reminder-planning practice with adaptive step hints, Spanish and Arabic (RTL) directions and planning glossary, and a printable paper backup.',
      makerName: 'Life Skills & Transition',
      makerHref: 'packets-life-skills.html',
      directDownload: true,
      buildKind: 'life_skills',
      buildConfig: {
        starterId: 'ls_calendar_planning',
        mode: 'practice',
        adaptiveScaffold: true,
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          Appointment: { es: 'Cita', ar: '\u0645\u0648\u0639\u062f' },
          Schedule: { es: 'Horario', ar: '\u062c\u062f\u0648\u0644 \u0632\u0645\u0646\u064a' },
          Reminder: { es: 'Recordatorio', ar: '\u062a\u0630\u0643\u064a\u0631' },
          Deadline: { es: 'Fecha l\u00edmite', ar: '\u0627\u0644\u0645\u0648\u0639\u062f \u0627\u0644\u0646\u0647\u0627\u0626\u064a' },
          Confirm: { es: 'Confirmar', ar: '\u062a\u0623\u0643\u064a\u062f' },
          Calendar: { es: 'Calendario', ar: '\u062a\u0642\u0648\u064a\u0645' },
        },
      },
    },
    {
      id: 'oer_manip_elapsed_time_g35',
      title: 'Elapsed Time Interactive Clock',
      subject: 'Math',
      gradeBand: '3-5',
      standards: 'CCSS 3.MD.A.1',
      features: ['Practice', 'Check', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Interactive analog clock manipulative for computing elapsed minutes and hours forward or backward with adaptive scaffolding hints and Spanish and Arabic (RTL) directions and time glossary.',
      makerName: 'Visual Math Manipulatives',
      makerHref: 'packets-manipulatives.html',
      directDownload: true,
      buildKind: 'manipulatives',
      buildConfig: {
        starterId: 'clk_elapsed_time_g3',
        title: 'Elapsed Time Interactive Clock',
        adaptiveScaffold: true,
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          'Elapsed Time': { es: 'Tiempo transcurrido', ar: '\u0627\u0644\u0648\u0642\u062a \u0627\u0644\u0645\u0646\u0642\u0636\u064a' },
          'Start Time': { es: 'Hora de inicio', ar: '\u0648\u0642\u062a \u0627\u0644\u0628\u062f\u0621' },
          'End Time': { es: 'Hora de fin', ar: '\u0648\u0642\u062a \u0627\u0644\u0627\u0646\u062a\u0647\u0627\u0621' },
          Hour: { es: 'Hora', ar: '\u0633\u0627\u0639\u0629' },
          Minute: { es: 'Minuto', ar: '\u062f\u0642\u064a\u0642\u0629' },
          Interval: { es: 'Intervalo', ar: '\u0641\u062a\u0631\u0629 \u0632\u0645\u0646\u064a\u0629' },
        },
      },
    },
    {
      id: 'oer_manip_compare_add_fracs_g35',
      title: 'Compare & Add Fractions Visual Bars',
      subject: 'Math',
      gradeBand: '3-5',
      standards: 'CCSS 4.NF.A.2 · 5.NF.A.1',
      features: ['Practice', 'Check', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Hands-on visual fraction strips for comparing unlike fractions and combining unit parts with hints, Spanish and Arabic (RTL) directions and fractions glossary, and paper backup.',
      makerName: 'Visual Math Manipulatives',
      makerHref: 'packets-manipulatives.html',
      directDownload: true,
      buildKind: 'manipulatives',
      buildConfig: {
        starterId: 'frac_compare_add_g5',
        title: 'Compare & Add Fractions Visual Bars',
        adaptiveScaffold: true,
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          Fraction: { es: 'Fracci\u00f3n', ar: '\u0643\u0633\u0631' },
          Numerator: { es: 'Numerador', ar: '\u0627\u0644\u0628\u0633\u0637' },
          Denominator: { es: 'Denominador', ar: '\u0627\u0644\u0645\u0642\u0627\u0645' },
          Equivalent: { es: 'Equivalente', ar: '\u0645\u062a\u0643\u0627\u0641\u0626' },
          Compare: { es: 'Comparar', ar: '\u0645\u0642\u0627\u0631\u0646\u0629' },
          Sum: { es: 'Suma', ar: '\u0645\u062c\u0645\u0648\u0639' },
        },
      },
    },
    {
      id: 'oer_manip_integers_line_g68',
      title: 'Integers & Fractions Number Line',
      subject: 'Math',
      gradeBand: '6-8',
      standards: 'CCSS 6.NS.C.6',
      features: ['Practice', 'Check', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Interactive number-line hops across positive and negative integers and fractional intervals with immediate visual feedback and Spanish and Arabic (RTL) directions and integer glossary.',
      makerName: 'Visual Math Manipulatives',
      makerHref: 'packets-manipulatives.html',
      directDownload: true,
      buildKind: 'manipulatives',
      buildConfig: {
        starterId: 'nl_integers_fracs_g6',
        title: 'Integers & Fractions Number Line',
        adaptiveScaffold: true,
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          Integer: { es: 'N\u00famero entero', ar: '\u0639\u062f\u062f \u0635\u062d\u064a\u062d' },
          Positive: { es: 'Positivo', ar: '\u0645\u0648\u062c\u0628' },
          Negative: { es: 'Negativo', ar: '\u0633\u0627\u0644\u0628' },
          'Number Line': { es: 'Recta num\u00e9rica', ar: '\u062e\u0637 \u0627\u0644\u0623\u0639\u062f\u0627\u062f' },
          Opposite: { es: 'Opuesto', ar: '\u0645\u0639\u0643\u0648\u0633' },
          Interval: { es: 'Intervalo', ar: '\u0641\u062a\u0631\u0629' },
        },
      },
    },
    {
      id: 'oer_manip_two_step_balance_g68',
      title: 'Two-Step Equations Balance Scale',
      subject: 'Math',
      gradeBand: '6-8',
      standards: 'CCSS 7.EE.B.4',
      features: ['Practice', 'Check', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Two-pan algebraic balance scale for solving two-step linear equations by undoing constants and dividing equal groups on both pans, with Spanish and Arabic (RTL) directions and algebra glossary.',
      makerName: 'Visual Math Manipulatives',
      makerHref: 'packets-manipulatives.html',
      appHome: 'https://alloflow.dev/scale-explorer',
      directDownload: true,
      buildKind: 'manipulatives',
      buildConfig: {
        starterId: 'bal_two_step_g7',
        title: 'Two-Step Equations Balance Scale',
        adaptiveScaffold: true,
        homeLanguages: ['es', 'ar'],
        bilingualGlossary: {
          Equation: { es: 'Ecuaci\u00f3n', ar: '\u0645\u0639\u0627\u062f\u0644\u0629' },
          Variable: { es: 'Variable', ar: '\u0645\u062a\u063a\u064a\u0631' },
          Constant: { es: 'Constante', ar: '\u062b\u0627\u0628\u062a' },
          'Inverse Operation': { es: 'Operaci\u00f3n inversa', ar: '\u0639\u0645\u0644\u064a\u0629 \u0639\u0643\u0633\u064a\u0629' },
          Coefficient: { es: 'Coeficiente', ar: '\u0645\u0639\u0627\u0645\u0644' },
          Solution: { es: 'Soluci\u00f3n', ar: '\u062d\u0644' },
        },
      },
    },
  ];

  // Teacher-facing suggested scope-and-sequence pathways (never shown as grade labels inside student files).
  var SCOPE_PATHWAYS = [
    {
      id: 'path_k2',
      gradeBand: 'K-2',
      label: 'Early Elementary (Typical K-2)',
      focus: 'Foundational phonics (CVC), Sound Skills & Word Reading Checks, lowercase letter naming, Make-10 addition fluency, base-ten place value, interactive clock time, computation checks, First-Then visual checklists, and AAC communication supports.',
      standards: 'CCSS RF.K-1 · 1.OA.C.6 · 2.NBT.A.1 · 2.MD.C.7 · UDL Access',
      packIds: ['oer_phonics_cvc_k2', 'oer_word_sounds_syllable_claps_k2', 'oer_word_sounds_compound_blend_k2', 'oer_word_sounds_read_match_cvc_k2', 'oer_word_sounds_sh_ch_dynamic_k2', 'oer_word_sounds_pt_final_sounds_k2', 'oer_word_sounds_pt_new_sounds_k2', 'oer_sound_check_k2_a', 'oer_word_reading_cat_p01', 'oer_symbol_runner_letters_k2', 'oer_math_facts_make10_k2', 'oer_manip_base_ten_k2', 'oer_manip_clock_time_k2', 'oer_math_check_g2_a', 'oer_aac_core_16', 'oer_aac_core_first_words', 'oer_aac_classroom_board', 'oer_aac_feelings_sensory', 'oer_aac_home_daily', 'oer_sel_first_then', 'oer_sel_calm_reset', 'oer_sel_ef_toolkit'],
      benchmarkLink: { href: 'packets-check.html', label: 'Math Checks (Forms A-C)' },
    },
    {
      id: 'path_35',
      gradeBand: '3-5',
      label: 'Upper Elementary (Typical 3-5)',
      focus: 'Multisyllabic Word Reading Check, Tier 2 vocabulary, repeated reading Read-Along, Story Elements UDL Choice, multiplication facts, Partial-Products Area Model, visual equivalent fractions, Area & Perimeter Grid Lab, Plant Growth Data, Series Circuits, and parallel CBM-Maze Forms A-DD.',
      standards: 'CCSS L.3-5 · RL.3-5 · 4.NBT.B.5 · 4.NF.A.1 · NGSS 4-PS3',
      packIds: ['oer_word_reading_cat_p02_upper', 'oer_vocab_tier2_g35', 'oer_read_along_seasons_g23', 'oer_choice_story_elements_g35', 'oer_math_facts_mul3_g35', 'oer_manip_area_model_g35', 'oer_manip_elapsed_time_g35', 'oer_manip_fractions_g45', 'oer_manip_compare_add_fracs_g35', 'oer_stem_area_perimeter_g35', 'oer_maze_reading_g45', 'oer_maze_bench_g45_a', 'oer_maze_bench_g45_b', 'oer_maze_bench_g45_c', 'oer_choice_ecosystems_g35', 'oer_multilingual_family_kit', 'oer_science_water_cycle_g35', 'oer_stem_plant_growth_g35', 'oer_stem_circuits_g46', 'oer_stem_simple_machines_g35', 'oer_sel_chunk_it', 'oer_unit_playlist_sci_lit'],
      benchmarkLink: { href: 'packets-maze.html', label: 'Maze Reading Checks (Forms A-DD)' },
    },
    {
      id: 'path_68',
      gradeBand: '6-8',
      label: 'Middle School (Typical 6-8)',
      focus: 'Multisyllabic Word Reading Check, Integers & Fractions Number Line, One-Step and Two-Step Balance-scale equations, Angles & Triangles Geometry, Torque & Ramp Trade-Offs, Civics Choice & Bill-to-Law sequencing, Claim-Evidence-Reasoning writing, Ramp Speed data analysis, newcomer school vocabulary, and STEM & Civics Unit Playlists.',
      standards: 'CCSS 6.NS.C.6 · 6.EE.B.7 · 7.EE.B.4 · 7.G.B.5 · W.6-8.1 · NGSS MS-PS2 · RH.6-8 · WIDA ELD',
      packIds: ['oer_word_reading_cat_p02_upper', 'oer_manip_integers_line_g68', 'oer_manip_balance_g68', 'oer_manip_two_step_balance_g68', 'oer_stem_geometry_g68', 'oer_stem_torque_ramps_g68', 'oer_civics_branches_g68', 'oer_bill_to_law_g68', 'oer_writing_cer_g68', 'oer_stem_data_g68', 'oer_vocab_el_school_g612', 'oer_playlist_civics_g68', 'oer_playlist_stem_engineering_g58'],
      benchmarkLink: { href: 'packets-maze.html', label: 'Middle School Maze Checks (Forms A-DD)' },
    },
    {
      id: 'path_912',
      gradeBand: '9-12',
      label: 'High School & Transition (Typical 9-12)',
      focus: 'Parallel Circuits & Ohm Law physics, community transition simulations, making change & budgeting, High School and easier reading Maze checks (Forms A-DD), work and everyday life vocabulary, executive function tools, and Community Independence Unit Playlist.',
      standards: 'NGSS HS-PS3 · IDEA Transition · CCSS RI.9-12 · WIDA ELD',
      packIds: ['oer_stem_parallel_g912', 'oer_maze_bench_g912_a', 'oer_maze_hilo_g612_a', 'oer_life_skills_transition', 'oer_life_skills_community_signs_g612', 'oer_life_skills_money_g912', 'oer_life_skills_transit_g912', 'oer_life_skills_calendar_g912', 'oer_playlist_community_indep_g912', 'oer_vocab_el_life_work_g912', 'oer_sel_ef_toolkit', 'oer_sel_focus_timer', 'oer_aac_core_16', 'oer_aac_home_daily'],
      benchmarkLink: { href: 'packets-maze.html', label: 'High School Maze Checks (Forms A-DD)' },
    },
  ];

  function clone(v) {
    return JSON.parse(JSON.stringify(v));
  }

  function packById(id) {
    for (var i = 0; i < PACKS.length; i++) {
      if (PACKS[i].id === id) return PACKS[i];
    }
    return null;
  }

  function foldSearchText(str) {
    var s = String(str == null ? '' : str).toLowerCase();
    try {
      if (typeof s.normalize === 'function') {
        s = s.normalize('NFD').replace(/[\u0300-\u036f\u064B-\u065F\u0670\u0640]/g, '').normalize('NFC');
      }
    } catch (_) {}
    s = s.replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي');
    return s;
  }

  var PACK_LANG_SEARCH_TERMS = {
    es: 'spanish espanol',
    fr: 'french francais',
    zh: 'chinese mandarin',
    ar: 'arabic rtl right-to-left',
    vi: 'vietnamese tieng viet',
    pt: 'portuguese portugues',
    so: 'somali af-soomaali',
    ht: 'haitian creole kreyol',
    sw: 'swahili kiswahili',
    fa: 'farsi persian dari rtl right-to-left',
    ln: 'lingala',
    rw: 'kinyarwanda ikinyarwanda rwanda',
    rn: 'kirundi ikirundi rundi burundi',
    ps: 'pashto pushto pukhto rtl right-to-left',
    uk: 'ukrainian ukrainska ukraine',
    ru: 'russian russkiy',
    hi: 'hindi',
    bn: 'bengali bangla',
    ur: 'urdu rtl right-to-left',
    ne: 'nepali',
    ko: 'korean hangul',
    tl: 'tagalog filipino',
  };

  function languageSearchText(pack) {
    var seen = Object.create(null);
    var addCode = function (c) {
      var lc = String(c || '').trim().toLowerCase();
      if (lc && !seen[lc]) seen[lc] = true;
    };
    var cfg = pack && pack.buildConfig ? pack.buildConfig : null;
    var dr = pack && pack.draft ? pack.draft : null;
    if (cfg && Array.isArray(cfg.homeLanguages)) cfg.homeLanguages.forEach(addCode);
    if (dr && Array.isArray(dr.homeLanguages)) dr.homeLanguages.forEach(addCode);
    var g = (cfg && cfg.bilingualGlossary) || (dr && dr.bilingualGlossary) || null;
    if (g && typeof g === 'object' && !Array.isArray(g)) {
      Object.keys(g).forEach(function (term) {
        var map = g[term];
        if (map && typeof map === 'object' && !Array.isArray(map)) {
          Object.keys(map).forEach(function (c) {
            if (typeof map[c] === 'string' && map[c].trim()) addCode(c);
          });
        }
      });
    }
    var parts = [];
    Object.keys(seen).forEach(function (code) {
      if (Object.prototype.hasOwnProperty.call(PACK_LANG_SEARCH_TERMS, code)) {
        parts.push(PACK_LANG_SEARCH_TERMS[code]);
      }
    });
    return parts.join(' ');
  }

  function glossarySearchText(pack) {
    var g = (pack && pack.buildConfig && pack.buildConfig.bilingualGlossary)
      || (pack && pack.draft && pack.draft.bilingualGlossary)
      || null;
    if (!g || typeof g !== 'object' || Array.isArray(g)) return '';
    var keys = Object.keys(g);
    if (!keys.length) return '';
    var parts = ['glossary'];
    for (var i = 0; i < keys.length; i++) {
      var term = keys[i];
      parts.push(term);
      var map = g[term];
      if (map && typeof map === 'object' && !Array.isArray(map)) {
        var langs = Object.keys(map);
        for (var j = 0; j < langs.length; j++) {
          var val = map[langs[j]];
          if (typeof val === 'string' && val.trim()) parts.push(val);
        }
      }
    }
    return parts.join(' ');
  }

  function filterPacks(filters) {
    var f = filters && typeof filters === 'object' ? filters : {};
    var subject = typeof f.subject === 'string' && f.subject && f.subject !== 'All' ? f.subject : '';
    var grade = typeof f.gradeBand === 'string' && f.gradeBand && f.gradeBand !== 'All' ? f.gradeBand : '';
    var reqFeatures = Array.isArray(f.features) ? f.features.filter(Boolean) : [];
    var q = typeof f.query === 'string' ? foldSearchText(f.query.trim()) : '';

    return PACKS.filter(function (p) {
      if (subject && p.subject !== subject) return false;
      if (grade && p.gradeBand !== grade && p.gradeBand !== 'K-12') return false;
      if (reqFeatures.length) {
        for (var i = 0; i < reqFeatures.length; i++) {
          if (p.features.indexOf(reqFeatures[i]) < 0) return false;
        }
      }
      if (q) {
        var glossHay = glossarySearchText(p);
        var langHay = languageSearchText(p);
        var hay = foldSearchText(p.title + ' ' + p.subject + ' ' + p.gradeBand + ' ' + (p.standards || '') + ' ' + p.summary + ' ' + p.makerName + ' ' + p.features.join(' ') + (glossHay ? (' ' + glossHay) : '') + (langHay ? (' ' + langHay) : ''));
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });
  }

  function resolveDeps(given) {
    var g = given && typeof given === 'object' ? given : {};
    return {
      loader: g.loader || root.AlloWordSoundsTakeHome || null,
      stationBilingual: g.stationBilingual || root.AlloPacketStationBilingual || null,
      mathPractice: g.mathPractice || root.AlloPacketMathPractice || null,
      sortWrite: g.sortWrite || root.AlloPacketSortWriteAdapters || null,
      choice: g.choice || root.AlloPacketChoice || null,
      maze: g.maze || root.AlloPacketMaze || null,
      manipulatives: g.manipulatives || root.AlloPacketManipulatives || null,
      stemLab: g.stemLab || root.AlloPacketStemLab || null,
      lifeSkills: g.lifeSkills || root.AlloPacketLifeSkills || null,
      aac: g.aac || root.AlloPacketAac || null,
      sel: g.sel || root.AlloPacketSel || null,
      playlist: g.playlist || root.AlloPacketPlaylist || null,
    };
  }

  var MAZE_PRACTICE_GLOSSARY = {
    Passage: { es: 'pasaje', ar: '\u0646\u0635' },
    Sentence: { es: 'oraci\u00f3n', ar: '\u062c\u0645\u0644\u0629' },
    Context: { es: 'contexto', ar: '\u0633\u064a\u0627\u0642' },
    Clue: { es: 'pista', ar: '\u062f\u0644\u064a\u0644' },
    Meaning: { es: 'significado', ar: '\u0645\u0639\u0646\u0649' },
    Choice: { es: 'opci\u00f3n', ar: '\u0627\u062e\u062a\u064a\u0627\u0631' },
  };

  var MATH_PRACTICE_ADD_SUB_GLOSSARY = {
    Add: { es: 'Sumar', ar: '\u064a\u062c\u0645\u0639', fr: 'Additionner', zh: '\u52a0', vi: 'C\u1ed9ng', pt: 'Somar', fa: '\u062c\u0645\u0639 \u06a9\u0631\u062f\u0646', so: 'Isku dar', ht: 'Ajoute', sw: 'Jumlisha', ln: 'Bakisá', rw: 'Guteranya', rn: 'Guteranya', ps: 'جمع کول', uk: "Додавати", ru: "Складывать", hi: "जोड़ना", bn: "যোগ করা", ur: "جمع کرنا", ne: "जोड्नु", ko: "더하기", tl: "Magdagdag" },
    Sum: { es: 'Suma', ar: '\u0645\u062c\u0645\u0648\u0639', fr: 'Somme', zh: '\u548c', vi: 'T\u1ed5ng', pt: 'Soma', fa: '\u0645\u062c\u0645\u0648\u0639', so: 'Wadarta', ht: 'Sòm', sw: 'Jumla', ln: 'Motángo ya nyonso', rw: 'Igiteranyo', rn: 'Igiteranyo', ps: 'ټولګه', uk: "Сума", ru: "Сумма", hi: "योगफल", bn: "যোগফল", ur: "مجموعہ", ne: "योगफल", ko: "합", tl: "Kabuuan" },
    Subtract: { es: 'Restar', ar: '\u064a\u0637\u0631\u062d', fr: 'Soustraire', zh: '\u51cf', vi: 'Tr\u1eeb', pt: 'Subtrair', fa: '\u062a\u0641\u0631\u06cc\u0642 \u06a9\u0631\u062f\u0646', so: 'Ka jar', ht: 'Retire', sw: 'Toa', ln: 'Longolá', rw: 'Gukuramo', rn: 'Gukuramwo', ps: 'منفي کول', uk: "Віднімати", ru: "Вычитать", hi: "घटाना", bn: "বিয়োগ করা", ur: "تفریق کرنا", ne: "घटाउनु", ko: "빼기", tl: "Magbawas" },
    Difference: { es: 'Diferencia', ar: '\u0627\u0644\u0641\u0631\u0642', fr: 'Diff\u00e9rence', zh: '\u5dee', vi: 'Hi\u1ec7u', pt: 'Diferen\u00e7a', fa: '\u062a\u0641\u0627\u0636\u0644', so: 'Farqiga', ht: 'Diferans', sw: 'Tofauti', ln: 'Oyo etikali nsima ya kolongola', rw: 'Ikinyuranyo', rn: 'Ikinyuranyo', ps: 'توپیر', uk: "Різниця", ru: "Разность", hi: "अंतर", bn: "বিয়োগফল", ur: "فرق", ne: "अन्तर", ko: "차", tl: "Kaibahan" },
    Equal: { es: 'Igual', ar: '\u064a\u0633\u0627\u0648\u064a', fr: '\u00c9gal', zh: '\u7b49\u4e8e', vi: 'B\u1eb1ng', pt: 'Igual', fa: '\u0645\u0633\u0627\u0648\u06cc', so: 'Isku mid ah', ht: 'Egal', sw: 'Sawa', ln: 'Ekókokana', rw: 'Bingana', rn: 'Bingana', ps: 'مساوي', uk: "Дорівнює", ru: "Равно", hi: "बराबर", bn: "সমান", ur: "برابر", ne: "बराबर", ko: "같다", tl: "Katumbas" },
    'Ten frame': { es: 'Marco de diez', ar: '\u0625\u0637\u0627\u0631 \u0627\u0644\u0639\u0634\u0631\u0629', fr: 'Cadre de dix', zh: '\u5341\u683c\u9635', vi: 'Khung m\u01b0\u1eddi', pt: 'Quadro de dez', fa: '\u0642\u0627\u0628 \u062f\u0647\u200c\u062a\u0627\u06cc\u06cc', so: 'Shax toban sanduuq leh', ht: 'Kad ki gen dis kare', sw: 'Fremu ya visanduku kumi', ln: 'Etanda ya bakare zomi', rw: 'Imbonerahamwe y’utuzu icumi', rn: 'Imbonerahamwe y’utuzu cumi', ps: 'د لسو خانو چوکاټ', uk: "Рамка з десяти клітинок", ru: "Рамка из десяти клеток", hi: "दस खानों का ढाँचा", bn: "দশ ঘরের ছক", ur: "دس خانوں کا فریم", ne: "दस कोठाको फ्रेम", ko: "십 배열판", tl: "Sampung kahon na gabay" },
  };

  var MATH_PRACTICE_MUL_DIV_GLOSSARY = {
    Multiply: { es: 'Multiplicar', ar: '\u064a\u0636\u0631\u0628', fr: 'Multiplier', zh: '\u4e58', vi: 'Nh\u00e2n', pt: 'Multiplicar', fa: '\u0636\u0631\u0628 \u06a9\u0631\u062f\u0646', so: 'Isku dhufo', ht: 'Miltipliye', sw: 'Zidisha', ln: 'Bakisá mbala mingi', rw: 'Gukuba', rn: 'Gukuba', ps: 'ضرب کول', uk: "Множити", ru: "Умножать", hi: "गुणा करना", bn: "গুণ করা", ur: "ضرب دینا", ne: "गुणन गर्नु", ko: "곱하기", tl: "Magparami" },
    Product: { es: 'Producto', ar: '\u062d\u0627\u0635\u0644 \u0627\u0644\u0636\u0631\u0628', fr: 'Produit', zh: '\u79ef', vi: 'T\u00edch', pt: 'Produto', fa: '\u062d\u0627\u0635\u0644\u200c\u0636\u0631\u0628', so: 'Natiijada isku dhufashada', ht: 'Rezilta miltiplikasyon', sw: 'Zao la kuzidisha', ln: 'Eyano ya multiplication', rw: 'Igikubo', rn: 'Igikubo', ps: 'د ضرب حاصل', uk: "Добуток", ru: "Произведение", hi: "गुणनफल", bn: "গুণফল", ur: "حاصل ضرب", ne: "गुणनफल", ko: "곱", tl: "Produkto" },
    Factor: { es: 'Factor', ar: '\u0639\u0627\u0645\u0644', fr: 'Facteur', zh: '\u56e0\u6570', vi: 'Th\u1eeba s\u1ed1', pt: 'Fator', fa: '\u0639\u0627\u0645\u0644', so: 'Tiro la isku dhufto', ht: 'Faktè', sw: 'Kizidishi', ln: 'Motángo oyo basaleli na multiplication', rw: 'Umubare ukubwa n’undi', rn: 'Igitigiri gikubishwa ikindi', ps: 'ضربي عامل', uk: "Множник", ru: "Множитель", hi: "गुणनखंड", bn: "উৎপাদক", ur: "ضربی جزو", ne: "गुणनखण्ड", ko: "인수", tl: "Salik" },
    Divide: { es: 'Dividir', ar: '\u064a\u0642\u0633\u0645', fr: 'Diviser', zh: '\u9664', vi: 'Chia', pt: 'Dividir', fa: '\u062a\u0642\u0633\u06cc\u0645 \u06a9\u0631\u062f\u0646', so: 'Qaybi', ht: 'Divize', sw: 'Gawa', ln: 'Kabólá', rw: 'Kugabanya', rn: 'Kugabura', ps: 'وېشل', uk: "Ділити", ru: "Делить", hi: "भाग देना", bn: "ভাগ করা", ur: "تقسیم کرنا", ne: "भाग गर्नु", ko: "나누기", tl: "Maghati" },
    Quotient: { es: 'Cociente', ar: '\u0646\u0627\u062a\u062c \u0627\u0644\u0642\u0633\u0645\u0629', fr: 'Quotient', zh: '\u5546', vi: 'Th\u01b0\u01a1ng', pt: 'Quociente', fa: '\u062e\u0627\u0631\u062c \u0642\u0633\u0645\u062a', so: 'Natiijada qaybinta', ht: 'Rezilta divizyon', sw: 'Jibu la kugawanya', ln: 'Eyano ya bokaboli', rw: 'Igabanyo', rn: 'Inyishu yo kugabura', ps: 'د وېش حاصل', uk: "Частка", ru: "Частное", hi: "भागफल", bn: "ভাগফল", ur: "حاصل تقسیم", ne: "भागफल", ko: "몫", tl: "Kuwosyent" },
    'Equal groups': { es: 'Grupos iguales', ar: '\u0645\u062c\u0645\u0648\u0639\u0627\u062a \u0645\u062a\u0633\u0627\u0648\u064a\u0629', fr: 'Groupes \u00e9gaux', zh: '\u76f8\u7b49\u7684\u7ec4', vi: 'C\u00e1c nh\u00f3m b\u1eb1ng nhau', pt: 'Grupos iguais', fa: '\u06af\u0631\u0648\u0647\u200c\u0647\u0627\u06cc \u0645\u0633\u0627\u0648\u06cc', so: 'Kooxo tiro isku mid ah leh', ht: 'Gwoup ki gen menm kantite', sw: 'Vikundi vyenye idadi sawa', ln: 'Bituluku ya motángo moko', rw: 'Amatsinda anganya umubare', rn: 'Imigwi inganya igitigiri', ps: 'مساوي ډلې', uk: "Рівні групи", ru: "Равные группы", hi: "बराबर समूह", bn: "সমান দল", ur: "برابر گروہ", ne: "बराबर समूहहरू", ko: "똑같은 묶음", tl: "Pantay na mga pangkat" },
  };

  function resolveSuggestedGlossary(kind, cfg, deps) {
    if (!cfg || !deps) return null;
    var src = null;
    if (kind === 'manipulatives' && deps.manipulatives && typeof deps.manipulatives.findStarter === 'function' && cfg.starterId) {
      src = deps.manipulatives.findStarter(cfg.starterId);
    } else if (kind === 'stem_lab' && deps.stemLab && typeof deps.stemLab.starterById === 'function' && cfg.starterId) {
      src = deps.stemLab.starterById(cfg.starterId);
    } else if (kind === 'choice' && deps.choice && typeof deps.choice.templateById === 'function' && cfg.templateId) {
      src = deps.choice.templateById(cfg.templateId);
    } else if (kind === 'life_skills' && deps.lifeSkills && typeof deps.lifeSkills.findStarter === 'function' && cfg.starterId) {
      src = deps.lifeSkills.findStarter(cfg.starterId);
    } else if (kind === 'aac' && deps.aac && typeof deps.aac.starterById === 'function' && cfg.starterId) {
      src = deps.aac.starterById(cfg.starterId);
    } else if (kind === 'sel' && deps.sel && typeof deps.sel.findStarter === 'function' && cfg.starterId) {
      src = deps.sel.findStarter(cfg.starterId);
    } else if (kind === 'playlist' && deps.playlist && typeof deps.playlist.arcById === 'function' && cfg.arcId) {
      src = deps.playlist.arcById(cfg.arcId);
    } else if (kind === 'maze' && (cfg.mode || 'practice') === 'practice') {
      return MAZE_PRACTICE_GLOSSARY;
    } else if (kind === 'math_practice') {
      var fs = String(cfg.factSet || '').toLowerCase();
      return /^(mul|div)/.test(fs) ? MATH_PRACTICE_MUL_DIV_GLOSSARY : MATH_PRACTICE_ADD_SUB_GLOSSARY;
    }
    return src && src.suggestedGlossary && typeof src.suggestedGlossary === 'object' ? src.suggestedGlossary : null;
  }

  function mergeSuggestedGlossaryForLangs(existing, suggested, langs) {
    var reqLangs = [];
    (Array.isArray(langs) ? langs : []).forEach(function (c) {
      var lc = String(c || '').trim().toLowerCase();
      if (/^[a-z]{2,8}$/.test(lc) && reqLangs.indexOf(lc) < 0) reqLangs.push(lc);
    });
    if (!reqLangs.length || !suggested || typeof suggested !== 'object' || Array.isArray(suggested)) {
      return existing;
    }
    var base = existing && typeof existing === 'object' && !Array.isArray(existing) ? clone(existing) : {};
    var presentCodes = Object.create(null);
    var existingKeyMap = Object.create(null);
    Object.keys(base).forEach(function (term) {
      existingKeyMap[term.toLowerCase()] = term;
      var m = base[term];
      if (m && typeof m === 'object') {
        Object.keys(m).forEach(function (c) {
          if (typeof m[c] === 'string' && m[c].trim()) presentCodes[c.toLowerCase()] = true;
        });
      }
    });
    var missingCodes = reqLangs.filter(function (c) { return !presentCodes[c]; });
    if (!missingCodes.length) return Object.keys(base).length ? base : undefined;

    var added = false;
    Object.keys(suggested).forEach(function (term) {
      var m = suggested[term];
      if (!m || typeof m !== 'object' || Array.isArray(m)) return;
      var targetTerm = existingKeyMap[term.toLowerCase()] || term;
      missingCodes.forEach(function (code) {
        var val = typeof m[code] === 'string' ? m[code].trim() : '';
        if (!val) return;
        if (!base[targetTerm]) base[targetTerm] = {};
        if (!base[targetTerm][code]) {
          base[targetTerm][code] = val;
          added = true;
        }
      });
    });
    return (added || Object.keys(base).length) ? base : undefined;
  }

  function resolvePackGlossary(packOrId, langs, depsInput) {
    var pack = typeof packOrId === 'string' ? packById(packOrId) : packOrId;
    if (!pack) return null;
    var cfg = pack.buildConfig || {};
    var draft = pack.draft || {};
    var baseGloss = (cfg.bilingualGlossary && typeof cfg.bilingualGlossary === 'object' && !Array.isArray(cfg.bilingualGlossary))
      ? cfg.bilingualGlossary
      : ((draft.bilingualGlossary && typeof draft.bilingualGlossary === 'object' && !Array.isArray(draft.bilingualGlossary)) ? draft.bilingualGlossary : null);
    var reqLangs = [];
    var addLang = function (c) {
      var lc = String(c || '').trim().toLowerCase();
      if (/^[a-z]{2,8}$/.test(lc) && reqLangs.indexOf(lc) < 0) reqLangs.push(lc);
    };
    (Array.isArray(langs) ? langs : (typeof langs === 'string' && langs ? [langs] : [])).forEach(addLang);
    (Array.isArray(cfg.homeLanguages) ? cfg.homeLanguages : []).forEach(addLang);
    (Array.isArray(draft.homeLanguages) ? draft.homeLanguages : []).forEach(addLang);
    var deps = resolveDeps(depsInput);
    var suggested = pack.buildKind ? resolveSuggestedGlossary(pack.buildKind, cfg, deps) : null;
    var merged = mergeSuggestedGlossaryForLangs(baseGloss, suggested, reqLangs);
    if (!merged || typeof merged !== 'object' || !Object.keys(merged).length) return null;
    return { glossary: merged, languages: reqLangs };
  }

  function buildPackFile(packOrId, depsInput) {
    var pack = typeof packOrId === 'string' ? packById(packOrId) : packOrId;
    if (!pack) throw new Error('Unknown starter pack.');
    if (!pack.directDownload) {
      throw new Error(pack.handoffReason || 'Open this pack in its maker page to attach audio or customize it.');
    }
    var deps = resolveDeps(depsInput);
    if (!deps.loader || typeof deps.loader.buildHtml !== 'function') {
      throw new Error('The offline packet builder did not load. Load the page again.');
    }
    var cfg = clone(pack.buildConfig || {});
    var kind = pack.buildKind;
    var isCheckCfg = (cfg.mode === 'probe' || cfg.mode === 'check')
      || (Array.isArray(pack.features) && pack.features.indexOf('Check') >= 0 && pack.features.indexOf('Practice') < 0);
    if (isCheckCfg) {
      delete cfg.bilingualGlossary;
    } else {
      var autoGloss = mergeSuggestedGlossaryForLangs(cfg.bilingualGlossary, resolveSuggestedGlossary(kind, cfg, deps), cfg.homeLanguages);
      if (autoGloss && Object.keys(autoGloss).length) cfg.bilingualGlossary = autoGloss;
    }
    var res = null;

    if (kind === 'math_practice') {
      if (!deps.mathPractice) throw new Error('Math Fact Practice builder is not loaded.');
      var mpLesson = deps.mathPractice.lessonFromMathPractice(Object.assign({}, cfg, {
        loader: deps.loader,
      }));
      res = deps.mathPractice.buildMathPracticePacket({
        loader: deps.loader,
        lesson: mpLesson,
        homeLanguages: Array.isArray(cfg.homeLanguages) && cfg.homeLanguages.length ? cfg.homeLanguages : undefined,
        bilingualGlossary: !isCheckCfg && cfg.bilingualGlossary && Object.keys(cfg.bilingualGlossary).length ? cfg.bilingualGlossary : undefined,
        stationBilingual: deps.stationBilingual,
      });
    } else if (kind === 'manipulatives') {
      if (!deps.manipulatives) throw new Error('Visual Math Manipulatives builder is not loaded.');
      res = deps.manipulatives.buildManipulativePacket(Object.assign({}, cfg, {
        loader: deps.loader,
        bilingualGlossary: isCheckCfg ? undefined : cfg.bilingualGlossary,
        stationBilingual: deps.stationBilingual,
      }));
    } else if (kind === 'maze') {
      if (!deps.maze) throw new Error('Maze Reading builder is not loaded.');
      var psg = deps.maze.passageById(cfg.passageId);
      if (!psg) throw new Error('Unknown Maze passage: ' + cfg.passageId);
      res = deps.maze.buildMazePacket({
        loader: deps.loader,
        title: cfg.title || psg.title,
        passage: psg.passage,
        everyN: psg.everyN,
        mode: cfg.mode || 'practice',
        form: cfg.form || psg.form,
        homeLanguages: cfg.homeLanguages,
        bilingualGlossary: isCheckCfg ? undefined : cfg.bilingualGlossary,
        stationBilingual: deps.stationBilingual,
      });
    } else if (kind === 'choice') {
      if (!deps.choice || !deps.sortWrite) throw new Error('Choice, Sort & Write builder is not loaded.');
      var tpl = deps.choice.templateById(cfg.templateId);
      if (!tpl) throw new Error('Unknown Choice template: ' + cfg.templateId);
      res = deps.choice.buildChoicePacket({
        loader: deps.loader,
        adapters: deps.sortWrite,
        activity: tpl.activity,
        title: cfg.title || tpl.title,
        items: [tpl.item],
        mode: cfg.mode || 'practice',
        homeLanguages: cfg.homeLanguages,
        bilingualGlossary: isCheckCfg ? undefined : cfg.bilingualGlossary,
        stationBilingual: deps.stationBilingual,
      });
    } else if (kind === 'stem_lab') {
      if (!deps.stemLab) throw new Error('STEM Lab builder is not loaded.');
      var st = deps.stemLab.starterById(cfg.starterId);
      if (!st) throw new Error('Unknown STEM starter: ' + cfg.starterId);
      res = deps.stemLab.buildStemLabPacket({
        loader: deps.loader,
        activity: st.activity,
        title: cfg.title || st.title,
        mode: cfg.mode || 'practice',
        items: st.items,
        datasetCsv: st.datasetCsv,
        datasetTitle: st.datasetTitle,
        unit: st.unit,
        stretchItems: st.stretchItems,
        adaptiveScaffold: !isCheckCfg && cfg.adaptiveScaffold !== false,
        homeLanguages: cfg.homeLanguages,
        bilingualGlossary: isCheckCfg ? undefined : cfg.bilingualGlossary,
        stationBilingual: deps.stationBilingual,
      });
    } else if (kind === 'life_skills') {
      if (!deps.lifeSkills) throw new Error('Life Skills builder is not loaded.');
      res = deps.lifeSkills.buildLifeSkillsPacket(Object.assign({}, cfg, {
        loader: deps.loader,
        bilingualGlossary: isCheckCfg ? undefined : cfg.bilingualGlossary,
        stationBilingual: deps.stationBilingual,
      }));
    } else if (kind === 'aac') {
      if (!deps.aac) throw new Error('AAC builder is not loaded.');
      var aacSt = deps.aac.starterById(cfg.starterId);
      if (!aacSt) throw new Error('Unknown AAC starter: ' + cfg.starterId);
      res = deps.aac.buildAacPacket({
        loader: deps.loader,
        starterId: cfg.starterId || aacSt.id,
        title: cfg.title || aacSt.title,
        gridLayout: cfg.gridLayout || aacSt.gridLayout,
        lang: cfg.lang || aacSt.lang,
        folders: cfg.folders || aacSt.folders,
        tokenBoard: cfg.tokenBoard !== undefined ? cfg.tokenBoard : aacSt.tokenBoard,
        tokenTotal: cfg.tokenTotal !== undefined ? cfg.tokenTotal : aacSt.tokenTotal,
        tokenPrompt: cfg.tokenPrompt !== undefined ? cfg.tokenPrompt : aacSt.tokenPrompt,
        tokenReward: cfg.tokenReward !== undefined ? cfg.tokenReward : aacSt.tokenReward,
        homeLanguages: cfg.homeLanguages || aacSt.defaultHomeLanguages,
        bilingualGlossary: cfg.bilingualGlossary,
        stationBilingual: deps.stationBilingual,
      });
    } else if (kind === 'sel') {
      if (!deps.sel) throw new Error('SEL & UDL Toolkit builder is not loaded.');
      res = deps.sel.buildSelPacket(Object.assign({}, cfg, {
        loader: deps.loader,
        stationBilingual: deps.stationBilingual,
      }));
    } else if (kind === 'playlist') {
      if (!deps.playlist) throw new Error('Unit Playlist builder is not loaded.');
      res = deps.playlist.buildPlaylistPacket(Object.assign({}, cfg, {
        loader: deps.loader,
        builders: {
          choice: deps.choice,
          sortWrite: deps.sortWrite,
          maze: deps.maze,
          manipulatives: deps.manipulatives,
          stemLab: deps.stemLab,
          lifeSkills: deps.lifeSkills,
          sel: deps.sel,
        },
        stationBilingual: deps.stationBilingual,
      }));
    } else {
      throw new Error('Unsupported starter pack kind: ' + kind);
    }

    var slugName = pack.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 44) || pack.id;
    var fname = (res && res.name) ? res.name : (slugName + '.html');
    var bytes = res && res.bytes ? res.bytes : (typeof TextEncoder === 'function' ? new TextEncoder().encode(res.html).length : res.html.length);
    return {
      packId: pack.id,
      title: pack.title,
      name: fname,
      bytes: bytes,
      html: res.html,
    };
  }

  var api = {
    VERSION: VERSION,
    SUBJECTS: SUBJECTS,
    GRADE_BANDS: GRADE_BANDS,
    FEATURES: FEATURES,
    PACKS: PACKS,
    SCOPE_PATHWAYS: SCOPE_PATHWAYS,
    packById: packById,
    filterPacks: filterPacks,
    resolvePackGlossary: resolvePackGlossary,
    buildPackFile: buildPackFile,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AlloPacketStarterPacks = api;
})(typeof window !== 'undefined' ? window : globalThis);
