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
    {
      id: 'path_68_reading',
      gradeBand: '6-8',
      label: 'Self-Paced Middle School Reading Pathway (Grades 6-8, 3 Tracks \u00d7 12 Weeks)',
      focus: 'Start with the 3-Strand Reading Placement Check (Word Study, Grammar & Syntax, Guided Comprehension), then download Semester 1 (Weeks 1-6) and Semester 2 (Weeks 7-12) offline bundles matched to your track: Foundational Bridge, Middle School Builder, or Advanced Middle School Reader. Every week combines Zone 1-2 multisyllabic morphology, sentence grammar (including paragraph editing and visual clause tagging in Semester 2), Middle School & Hi-Lo multi-genre comprehension with graphic organizers and paired-text synthesis, and Grades 6-8 Maze fluency.',
      standards: 'CCSS RL/RI.6-8.1-9 · L.6-8.1-4 · IES Reading Interventions 4-9 (2022)',
      packIds: [
        'oer_hs_reading_placement',
        'oer_ms_t1_w1', 'oer_ms_t1_w2', 'oer_ms_t1_w3', 'oer_ms_t1_w4', 'oer_ms_t1_w5', 'oer_ms_t1_w6',
        'oer_ms_t1_w7', 'oer_ms_t1_w8', 'oer_ms_t1_w9', 'oer_ms_t1_w10', 'oer_ms_t1_w11', 'oer_ms_t1_w12',
        'oer_ms_t2_w1', 'oer_ms_t2_w2', 'oer_ms_t2_w3', 'oer_ms_t2_w4', 'oer_ms_t2_w5', 'oer_ms_t2_w6',
        'oer_ms_t2_w7', 'oer_ms_t2_w8', 'oer_ms_t2_w9', 'oer_ms_t2_w10', 'oer_ms_t2_w11', 'oer_ms_t2_w12',
        'oer_ms_t3_w1', 'oer_ms_t3_w2', 'oer_ms_t3_w3', 'oer_ms_t3_w4', 'oer_ms_t3_w5', 'oer_ms_t3_w6',
        'oer_ms_t3_w7', 'oer_ms_t3_w8', 'oer_ms_t3_w9', 'oer_ms_t3_w10', 'oer_ms_t3_w11', 'oer_ms_t3_w12',
      ],
      benchmarkLink: { href: 'packets-cat.html', label: 'Word Reading Check (optional decoding screen)' },
      isMsReadingPathway: true,
    },
    {
      id: 'path_912_reading',
      gradeBand: '9-12',
      label: 'Self-Paced High School Reading Pathway (3 Tracks \u00d7 12 Weeks)',
      focus: 'Start with the 3-Strand Reading Placement Check (Word Study, Grammar & Syntax, Guided Comprehension), then download Semester 1 (Weeks 1-6) and Semester 2 (Weeks 7-12) offline bundles matched to your track: Foundational Bridge, Intermediate Builder, or Advanced Secondary Reader. Every week combines multisyllabic morphology, sentence grammar (including paragraph editing and visual clause tagging in Semester 2), multi-genre comprehension with graphic organizers and paired-text synthesis, and Maze fluency practice.',
      standards: 'CCSS RL/RI.9-12.1-9 · L.9-12.1-4 · IES Adolescent Literacy (2008) & Reading Interventions 4-9 (2022)',
      packIds: [
        'oer_hs_reading_placement',
        'oer_hs_t1_w1', 'oer_hs_t1_w2', 'oer_hs_t1_w3', 'oer_hs_t1_w4', 'oer_hs_t1_w5', 'oer_hs_t1_w6',
        'oer_hs_t1_w7', 'oer_hs_t1_w8', 'oer_hs_t1_w9', 'oer_hs_t1_w10', 'oer_hs_t1_w11', 'oer_hs_t1_w12',
        'oer_hs_t2_w1', 'oer_hs_t2_w2', 'oer_hs_t2_w3', 'oer_hs_t2_w4', 'oer_hs_t2_w5', 'oer_hs_t2_w6',
        'oer_hs_t2_w7', 'oer_hs_t2_w8', 'oer_hs_t2_w9', 'oer_hs_t2_w10', 'oer_hs_t2_w11', 'oer_hs_t2_w12',
        'oer_hs_t3_w1', 'oer_hs_t3_w2', 'oer_hs_t3_w3', 'oer_hs_t3_w4', 'oer_hs_t3_w5', 'oer_hs_t3_w6',
        'oer_hs_t3_w7', 'oer_hs_t3_w8', 'oer_hs_t3_w9', 'oer_hs_t3_w10', 'oer_hs_t3_w11', 'oer_hs_t3_w12',
      ],
      benchmarkLink: { href: 'packets-cat.html', label: 'Word Reading Check (optional decoding screen)' },
      isHsReadingPathway: true,
    },
    {
      id: 'path_35_math',
      gradeBand: '3-5',
      label: 'Self-Paced Upper Elementary Math Pathway (Grades 3-5, Visual Routines & Multi-Digit Fluency)',
      focus: 'Non-manipulative visual math lesson routines, partial-product multiplication and fraction strategy practice, multiplication fact-family rehearsal, division Cover-Copy-Compare, computation check draft, and a 4-stage Grades 3-5 Math Unit Playlist.',
      standards: 'CCSS 3.OA.C.7 · 4.NBT.B.5 · 4.NF.A.1-2 · 5.NF.A.1 · IES Assisting Students Struggling with Mathematics (2021)',
      packIds: ['oer_math_visual_routines_g35', 'oer_math_multidigit_fracs_g35', 'oer_math_rehearsal_mul6_g35', 'oer_math_facts_div4_g35', 'oer_math_check_g4_multidigit', 'oer_math_playlist_g35'],
      benchmarkLink: { href: 'packets-math-routines.html', label: 'Visual Math Lessons' },
      isMathPathway: true,
      mathBand: '3-5',
      mathTrackId: 'math_g35',
    },
    {
      id: 'path_68_math',
      gradeBand: '6-8',
      label: 'Self-Paced Middle School Math Pathway (Grades 6-8, Placement Check & 3-Strand Practice)',
      focus: 'Start with the 24-item 3-Strand Math Practice-Track Check (Rational Numbers & Integers, Proportions & Algebra, Linear/Geometry/Data), then work through signed integers, rational percents, unit rates and proportions, linear equations, and a structured Middle School Math Unit Playlist.',
      standards: 'CCSS 6.NS.C · 6.RP.A · 7.NS.A · 7.EE.B · 8.EE.C · IES Assisting Students Struggling with Mathematics (2021)',
      packIds: ['oer_math_placement_g612', 'oer_math_integers_ops_g68', 'oer_math_rational_pct_g68', 'oer_math_ratios_prop_g68', 'oer_math_linear_eq_g612', 'oer_math_playlist_g68'],
      benchmarkLink: { href: 'packets-math-placement.html', label: '3-Strand Math Placement Check' },
      isMathPathway: true,
      mathBand: '6-8',
      mathTrackId: 'math_g68',
    },
    {
      id: 'path_912_math',
      gradeBand: '9-12',
      label: 'Self-Paced High School Math Foundations Pathway (Grades 9-12, Algebra, Slope & Data)',
      focus: 'Start with the 24-item 3-Strand Math Practice-Track Check to pinpoint independent Bridge, Builder, or Stretch starting points, then practice rational percents, multi-step equations with variables on both sides, linear slope, geometry, data reasoning, and a High School Math Unit Playlist.',
      standards: 'CCSS 8.F.B · HSA-REI.B.3 · HSG-GMD · HSS-ID.A · IES Assisting Students Struggling with Mathematics (2021)',
      packIds: ['oer_math_placement_g612', 'oer_math_rational_pct_g68', 'oer_math_linear_eq_g612', 'oer_math_geo_slope_g912', 'oer_math_playlist_g912'],
      benchmarkLink: { href: 'packets-math-placement.html', label: '3-Strand Math Placement Check' },
      isMathPathway: true,
      mathBand: '9-12',
      mathTrackId: 'math_g912',
    },
  ];

  // Self-Paced High School Reading Pathway: 3-Strand Placement Check + 36 Weekly Unit Playlists (3 tracks x 12 weeks across Semesters 1 & 2).
  // Kept in HS_READING_PACKS so the core 67-pack catalog stays uncluttered while packById / buildPackFile / buildHsTrackZip serve all 37 files seamlessly.
  var HS_READING_TRACKS = [
    {
      id: 'bridge',
      trackNum: 1,
      label: 'Track 1: Foundational Bridge',
      shortLabel: 'Foundational Bridge',
      summary: 'Semesters 1 & 2 (Weeks 1-12): multisyllabic syllable division (VCCV, VCV, VCCCV, VCe, V/V, academic endings), core sentence parts, agreement, pronoun case & paragraph editing, high-interest low-barrier passages with graphic organizers, and Maze fluency.',
      sem1PackIds: ['oer_hs_t1_w1', 'oer_hs_t1_w2', 'oer_hs_t1_w3', 'oer_hs_t1_w4', 'oer_hs_t1_w5', 'oer_hs_t1_w6'],
      sem2PackIds: ['oer_hs_t1_w7', 'oer_hs_t1_w8', 'oer_hs_t1_w9', 'oer_hs_t1_w10', 'oer_hs_t1_w11', 'oer_hs_t1_w12'],
      packIds: [
        'oer_hs_t1_w1', 'oer_hs_t1_w2', 'oer_hs_t1_w3', 'oer_hs_t1_w4', 'oer_hs_t1_w5', 'oer_hs_t1_w6',
        'oer_hs_t1_w7', 'oer_hs_t1_w8', 'oer_hs_t1_w9', 'oer_hs_t1_w10', 'oer_hs_t1_w11', 'oer_hs_t1_w12',
      ],
    },
    {
      id: 'builder',
      trackNum: 2,
      label: 'Track 2: Intermediate Builder',
      shortLabel: 'Intermediate Builder',
      summary: 'Semesters 1 & 2 (Weeks 1-12): academic prefixes, derivational suffixes & base shifts, subordination, compound-complex sentences, colons/dashes, visual clause tagging & paragraph editing, bridging accessible teen texts into full high school paired-text synthesis.',
      sem1PackIds: ['oer_hs_t2_w1', 'oer_hs_t2_w2', 'oer_hs_t2_w3', 'oer_hs_t2_w4', 'oer_hs_t2_w5', 'oer_hs_t2_w6'],
      sem2PackIds: ['oer_hs_t2_w7', 'oer_hs_t2_w8', 'oer_hs_t2_w9', 'oer_hs_t2_w10', 'oer_hs_t2_w11', 'oer_hs_t2_w12'],
      packIds: [
        'oer_hs_t2_w1', 'oer_hs_t2_w2', 'oer_hs_t2_w3', 'oer_hs_t2_w4', 'oer_hs_t2_w5', 'oer_hs_t2_w6',
        'oer_hs_t2_w7', 'oer_hs_t2_w8', 'oer_hs_t2_w9', 'oer_hs_t2_w10', 'oer_hs_t2_w11', 'oer_hs_t2_w12',
      ],
    },
    {
      id: 'advanced',
      trackNum: 3,
      label: 'Track 3: Advanced Secondary Reader',
      shortLabel: 'Advanced Secondary Reader',
      summary: 'Semesters 1 & 2 (Weeks 1-12): Greek/Latin science, civics, motion & humanities roots, multi-affix synthesis, complex combining, parallelism, tone, coherence & rhetorical paragraph editing, and full Grade 9-12 informational, literary & two-passage paired-text synthesis.',
      sem1PackIds: ['oer_hs_t3_w1', 'oer_hs_t3_w2', 'oer_hs_t3_w3', 'oer_hs_t3_w4', 'oer_hs_t3_w5', 'oer_hs_t3_w6'],
      sem2PackIds: ['oer_hs_t3_w7', 'oer_hs_t3_w8', 'oer_hs_t3_w9', 'oer_hs_t3_w10', 'oer_hs_t3_w11', 'oer_hs_t3_w12'],
      packIds: [
        'oer_hs_t3_w1', 'oer_hs_t3_w2', 'oer_hs_t3_w3', 'oer_hs_t3_w4', 'oer_hs_t3_w5', 'oer_hs_t3_w6',
        'oer_hs_t3_w7', 'oer_hs_t3_w8', 'oer_hs_t3_w9', 'oer_hs_t3_w10', 'oer_hs_t3_w11', 'oer_hs_t3_w12',
      ],
    },
  ];

  var HS_READING_PLACEMENT = {
    id: 'oer_hs_reading_placement',
    title: 'Reading 3-Strand Practice Check',
    subject: 'Literacy',
    gradeBand: '9-12',
    hsTrack: 'placement',
    hsWeek: 0,
    standards: 'Informal 3-strand starting check (not a standardized test)',
    features: ['Check', 'Print-Ready'],
    summary: 'Short 24-item offline check sampling Word Study (8), Grammar & Syntax (8), and Comprehension (8) to suggest an independent starting track for each strand, with an automatic Word Reading Check nudge when foundational decoding needs support.',
    makerName: 'Starter Pack Library',
    makerHref: 'packets-packs.html#path=path_912_reading',
    directDownload: true,
    buildKind: 'hs_placement',
    buildConfig: {
      title: 'Reading 3-Strand Placement Check',
    },
  };

  function makeHsWeeklyPack(cfg) {
    var sem = cfg.semester || (cfg.week >= 7 ? 2 : 1);
    var gramCount = cfg.gramMaxItems || (sem === 2 ? 8 : 6);
    return {
      id: cfg.id,
      title: cfg.title,
      subject: 'Unit Playlist',
      gradeBand: '9-12',
      hsTrack: cfg.track,
      hsWeek: cfg.week,
      semester: sem,
      standards: cfg.standards,
      features: ['Practice', 'Print-Ready'],
      summary: cfg.summary,
      makerName: 'Unit Playlists',
      makerHref: 'packets-playlist.html',
      directDownload: true,
      buildKind: 'playlist',
      buildConfig: {
        title: cfg.packetTitle,
        weeklyPackId: cfg.id,
        adaptiveScaffold: true,
        stages: [
          { activity: 'morph_peel', starterId: cfg.morphSet, label: 'Word Study: ' + cfg.morphLabel, wordCount: 6, maxItems: 3 },
          { activity: 'gram_spot', starterId: cfg.gramUnit, label: 'Grammar: ' + cfg.gramLabel, maxItems: gramCount },
          { activity: 'comp_passage_item', starterId: cfg.compId, label: 'Reading: ' + cfg.compLabel, includeReflect: !!cfg.includeReflect, includeOrganizer: true, maxItems: 5 },
          { activity: 'maze_reading', starterId: cfg.mazeId, label: 'Fluency Maze: ' + cfg.mazeLabel, maxItems: 8 },
        ],
      },
    };
  }

  var HS_READING_UNITS = [
    // Track 1: Foundational Bridge (Weeks 1-6)
    makeHsWeeklyPack({
      id: 'oer_hs_t1_w1', track: 'bridge', week: 1,
      title: 'Bridge Week 1: Syllable Splits, Parts of Speech & First Shift',
      packetTitle: 'Reading Practice: Bridge Week 1',
      standards: 'CCSS L.9-12.1 · L.9-12.4 · RI.9-12.1',
      summary: 'VCCV syllable breaks, core parts of speech, informational reading (First Shift) with click-a-sentence evidence, and Maze context fluency.',
      morphSet: 'morph_z1_vccv', morphLabel: 'VCCV Closed Syllables',
      gramUnit: 'gram_z1_pos', gramLabel: 'Parts of Speech in Action',
      compId: 'comp_hilo_first_shift', compLabel: 'First Shift (Informational)', includeReflect: false,
      mazeId: 'hilo_first_shift', mazeLabel: 'First Shift',
    }),
    makeHsWeeklyPack({
      id: 'oer_hs_t1_w2', track: 'bridge', week: 2,
      title: 'Bridge Week 2: Open Syllables, Complete Sentences & The Night Bus',
      packetTitle: 'Reading Practice: Bridge Week 2',
      standards: 'CCSS L.9-12.1 · L.9-12.4 · RL.9-12.1-3',
      summary: 'VCV syllable flexibility, fixing fragments and run-ons, literary excerpt (The Last Bus Home) inference and craft, plus Skate Park Maze.',
      morphSet: 'morph_z1_vcv', morphLabel: 'VCV Open & Closed Splits',
      gramUnit: 'gram_z1_complete', gramLabel: 'Complete Sentences vs. Fragments',
      compId: 'comp_lit_hilo_night_bus', compLabel: 'The Last Bus Home (Literary)', includeReflect: false,
      mazeId: 'hilo_skate_park', mazeLabel: 'Skate Park',
    }),
    makeHsWeeklyPack({
      id: 'oer_hs_t1_w3', track: 'bridge', week: 3,
      title: 'Bridge Week 3: Vowel Teams, Agreement & Later Start Times',
      packetTitle: 'Reading Practice: Bridge Week 3',
      standards: 'CCSS L.9-12.1 · L.9-12.4 · RI.9-12.8',
      summary: 'Vowel teams and r-controlled syllables, subject-verb agreement across phrases, paired viewpoints on school start times, and Phone Battery Maze.',
      morphSet: 'morph_z1_vteam_r', morphLabel: 'Vowel Teams & R-Controlled',
      gramUnit: 'gram_z1_sva', gramLabel: 'Subject-Verb Agreement',
      compId: 'comp_arg_hilo_later_start', compLabel: 'Later School Start (Paired Views)', includeReflect: true,
      mazeId: 'hilo_phone_battery', mazeLabel: 'Phone Battery',
    }),
    makeHsWeeklyPack({
      id: 'oer_hs_t1_w4', track: 'bridge', week: 4,
      title: 'Bridge Week 4: Consonant-le, Verb Tense & Food Truck Shift',
      packetTitle: 'Reading Practice: Bridge Week 4',
      standards: 'CCSS L.9-12.1 · L.9-12.4 · RI.9-12.2',
      summary: 'Consonant-le and schwa endings, consistent verb tense across sentences, informational reading (Food Truck), and Maze fluency.',
      morphSet: 'morph_z1_cle_schwa', morphLabel: 'Consonant-le & Schwa',
      gramUnit: 'gram_z1_tense', gramLabel: 'Consistent Verb Tense',
      compId: 'comp_hilo_food_truck', compLabel: 'Food Truck Shift (Informational)', includeReflect: false,
      mazeId: 'hilo_food_truck', mazeLabel: 'Food Truck',
    }),
    makeHsWeeklyPack({
      id: 'oer_hs_t1_w5', track: 'bridge', week: 5,
      title: 'Bridge Week 5: Syllable Transfer, Clauses & Garage Amp',
      packetTitle: 'Reading Practice: Bridge Week 5',
      standards: 'CCSS L.9-12.1 · L.9-12.4 · RL.9-12.2',
      summary: 'Spiral review of closed-syllable decoding and complete sentence editing, literary analysis (The Borrowed Amp), and EMT Call Maze.',
      morphSet: 'morph_z1_vccv', morphLabel: 'Syllable Split Spiral',
      gramUnit: 'gram_z1_complete', gramLabel: 'Sentence Boundary Spiral',
      compId: 'comp_lit_hilo_garage_amp', compLabel: 'The Borrowed Amp (Literary)', includeReflect: true,
      mazeId: 'hilo_emt_call', mazeLabel: 'EMT Call',
    }),
    makeHsWeeklyPack({
      id: 'oer_hs_t1_w6', track: 'bridge', week: 6,
      title: 'Bridge Week 6: Word Attack Review, Agreement & Phone Pouches',
      packetTitle: 'Reading Practice: Bridge Week 6',
      standards: 'CCSS L.9-12.1 · L.9-12.4 · RI.9-12.8',
      summary: 'Capstone Bridge week pairing final-syllable decoding, agreement in longer clauses, paired viewpoints on classroom phone pouches, and Game Testing Maze.',
      morphSet: 'morph_z1_cle_schwa', morphLabel: 'Final Syllable Capstone',
      gramUnit: 'gram_z1_sva', gramLabel: 'Agreement Capstone',
      compId: 'comp_arg_hilo_phone_pouches', compLabel: 'Phone Pouches (Paired Views)', includeReflect: true,
      mazeId: 'hilo_game_testing', mazeLabel: 'Game Testing',
    }),

    // Track 2: Intermediate Builder (Weeks 1-6)
    makeHsWeeklyPack({
      id: 'oer_hs_t2_w1', track: 'builder', week: 1,
      title: 'Builder Week 1: Academic Prefixes, Because/But/So & First Race',
      packetTitle: 'Reading Practice: Builder Week 1',
      standards: 'CCSS L.9-12.1 · L.9-12.4 · RI.9-12.1-4',
      summary: 'High-utility prefixes (re-, un-, dis-, pre-, mis-, inter-), precision conjunctions (because/but/so), First Race comprehension, and Maze fluency.',
      morphSet: 'morph_z2_prefixes', morphLabel: 'Academic Prefixes',
      gramUnit: 'gram_z2_bbs', gramLabel: 'Because, But, So Clauses',
      compId: 'comp_hilo_first_race', compLabel: 'First Race (Informational)', includeReflect: false,
      mazeId: 'hilo_first_race', mazeLabel: 'First Race',
    }),
    makeHsWeeklyPack({
      id: 'oer_hs_t2_w2', track: 'builder', week: 2,
      title: 'Builder Week 2: Derivational Suffixes, Subordination & Frost Alert',
      packetTitle: 'Reading Practice: Builder Week 2',
      standards: 'CCSS L.9-12.1 · L.9-12.4 · RL.9-12.3-4',
      summary: 'Part-of-speech suffixes (-tion, -ment, -ous, -ity), subordinating conjunctions (although, unless, whereas), literary excerpt (Frost in the Greenhouse), and Goalkeeper Maze.',
      morphSet: 'morph_z2_suffixes', morphLabel: 'Derivational Suffixes',
      gramUnit: 'gram_z2_subord', gramLabel: 'Subordinating Clauses',
      compId: 'comp_lit_hilo_greenhouse_frost', compLabel: 'Greenhouse Frost (Literary)', includeReflect: true,
      mazeId: 'hilo_goalkeeper', mazeLabel: 'Goalkeeper',
    }),
    makeHsWeeklyPack({
      id: 'oer_hs_t2_w3', track: 'builder', week: 3,
      title: 'Builder Week 3: Spelling Shifts, Pronouns & Youth Transit',
      packetTitle: 'Reading Practice: Builder Week 3',
      standards: 'CCSS L.9-12.1 · L.9-12.4 · RI.9-12.8',
      summary: 'Drop-e, double-consonant, and y-to-i suffix shifts, clear pronoun reference, paired viewpoints on free youth transit, and Learning to Drive Maze.',
      morphSet: 'morph_z2_shifts', morphLabel: 'Suffix Spelling Shifts',
      gramUnit: 'gram_z2_pronouns', gramLabel: 'Clear Pronoun Reference',
      compId: 'comp_arg_hilo_youth_transit', compLabel: 'Youth Transit (Paired Views)', includeReflect: true,
      mazeId: 'hilo_learning_to_drive', mazeLabel: 'Learning to Drive',
    }),
    makeHsWeeklyPack({
      id: 'oer_hs_t2_w4', track: 'builder', week: 4,
      title: 'Builder Week 4: -able/-ible & -ance/-ence, Commas & Urban Canopy',
      packetTitle: 'Reading Practice: Builder Week 4',
      standards: 'CCSS L.9-12.2 · L.9-12.4 · RI.9-12.1-3',
      summary: 'High-frequency academic suffixes (-able/-ible, -ance/-ence), commas after openers and around nonessential clauses, transitioning to Grade 9-12 Urban Canopy text and Maze.',
      morphSet: 'morph_z2_able_ance', morphLabel: '-able/-ible & -ance/-ence',
      gramUnit: 'gram_z2_commas', gramLabel: 'Commas & Clauses',
      compId: 'comp_hs_urban_canopy', compLabel: 'Urban Tree Canopy (HS Info)', includeReflect: true,
      mazeId: 'g9_12_urban_canopy', mazeLabel: 'Urban Canopy',
    }),
    makeHsWeeklyPack({
      id: 'oer_hs_t2_w5', track: 'builder', week: 5,
      title: 'Builder Week 5: Prefix Contrast, Complex Clauses & The Mill Shift',
      packetTitle: 'Reading Practice: Builder Week 5',
      standards: 'CCSS L.9-12.1 · L.9-12.4 · RL.9-12.1-6',
      summary: 'Spiral prefix contrast and subordinating clauses paired with a high school literary excerpt (The Night Shift at the Mill) and Kelp Forests Maze.',
      morphSet: 'morph_z2_prefixes', morphLabel: 'Prefix Meaning Spiral',
      gramUnit: 'gram_z2_subord', gramLabel: 'Complex Clause Spiral',
      compId: 'comp_lit_hs_mill_shift', compLabel: 'The Mill Shift (HS Literary)', includeReflect: true,
      mazeId: 'g9_12_kelp_forests', mazeLabel: 'Kelp Forests',
    }),
    makeHsWeeklyPack({
      id: 'oer_hs_t2_w6', track: 'builder', week: 6,
      title: 'Builder Week 6: Academic Suffixes, Punctuation & Community Solar',
      packetTitle: 'Reading Practice: Builder Week 6',
      standards: 'CCSS L.9-12.2 · L.9-12.4 · RI.9-12.8',
      summary: 'Capstone Builder week combining academic suffix mastery, clause punctuation, paired HS arguments on community solar grids, and Dark Skies Maze.',
      morphSet: 'morph_z2_able_ance', morphLabel: 'Academic Suffix Capstone',
      gramUnit: 'gram_z2_commas', gramLabel: 'Clause Punctuation Capstone',
      compId: 'comp_arg_hs_community_solar', compLabel: 'Community Solar (HS Paired Views)', includeReflect: true,
      mazeId: 'g9_12_dark_skies', mazeLabel: 'Dark Skies',
    }),

    // Track 3: Advanced HS Reader (Weeks 1-6)
    makeHsWeeklyPack({
      id: 'oer_hs_t3_w1', track: 'advanced', week: 1,
      title: 'Advanced Week 1: Science Roots, Combining & Feed Algorithms',
      packetTitle: 'Reading Practice: Advanced Week 1',
      standards: 'CCSS L.9-12.1 · L.9-12.4 · RI.9-12.1-6',
      summary: 'Greek & Latin science roots (bio, geo, therm, graph, meter), appositives and relative-clause combining, Feed Algorithms analysis with reflection, and HS Maze.',
      morphSet: 'morph_z3_science_roots', morphLabel: 'Greek & Latin Science Roots',
      gramUnit: 'gram_z3_combining', gramLabel: 'Sentence Combining & Appositives',
      compId: 'comp_hs_feed_algorithms', compLabel: 'Feed Algorithms (HS Info)', includeReflect: true,
      mazeId: 'g9_12_feed_algorithms', mazeLabel: 'Feed Algorithms',
    }),
    makeHsWeeklyPack({
      id: 'oer_hs_t3_w2', track: 'advanced', week: 2,
      title: 'Advanced Week 2: Civics Roots, Modifiers & Observatory Fog',
      packetTitle: 'Reading Practice: Advanced Week 2',
      standards: 'CCSS L.9-12.1 · L.9-12.4 · RL.9-12.1-6',
      summary: 'History & civics Latin roots (dict, ject, port, struct, cred, spect), fixing dangling and misplaced modifiers, literary analysis (Fog at the Observatory), and Coral Bleaching Maze.',
      morphSet: 'morph_z3_civics_roots', morphLabel: 'Civics & History Roots',
      gramUnit: 'gram_z3_modifiers', gramLabel: 'Modifier Placement',
      compId: 'comp_lit_hs_observatory_fog', compLabel: 'Observatory Fog (HS Literary)', includeReflect: true,
      mazeId: 'g9_12_coral_bleaching', mazeLabel: 'Coral Bleaching',
    }),
    makeHsWeeklyPack({
      id: 'oer_hs_t3_w3', track: 'advanced', week: 3,
      title: 'Advanced Week 3: Assimilated Prefixes, Parallelism & AI Royalties',
      packetTitle: 'Reading Practice: Advanced Week 3',
      standards: 'CCSS L.9-12.1 · L.9-12.4 · RI.9-12.8',
      summary: 'Assimilated Latin prefixes (in-/im-/il-/ir-, con-/com-/col-), parallel structure in lists and comparisons, paired HS debate on AI creative royalties, and Supply & Demand Maze.',
      morphSet: 'morph_z3_assimilated', morphLabel: 'Assimilated Prefixes',
      gramUnit: 'gram_z3_parallel', gramLabel: 'Parallel Structure',
      compId: 'comp_arg_hs_ai_royalties', compLabel: 'AI Royalties (HS Paired Views)', includeReflect: true,
      mazeId: 'g9_12_supply_demand', mazeLabel: 'Supply & Demand',
    }),
    makeHsWeeklyPack({
      id: 'oer_hs_t3_w4', track: 'advanced', week: 4,
      title: 'Advanced Week 4: Multi-Morpheme Synthesis, Semicolons & Antibiotics',
      packetTitle: 'Reading Practice: Advanced Week 4',
      standards: 'CCSS L.9-12.2 · L.9-12.4 · RI.9-12.1-6',
      summary: '4+ morpheme academic synthesis words, semicolons, colons, and active vs. passive voice, Antibiotic Resistance scientific text analysis, and HS Maze.',
      morphSet: 'morph_z3_synthesis', morphLabel: 'Multi-Morpheme Synthesis',
      gramUnit: 'gram_z3_punct_voice', gramLabel: 'Semicolons, Colons & Voice',
      compId: 'comp_hs_antibiotic_resistance', compLabel: 'Antibiotic Resistance (HS Info)', includeReflect: true,
      mazeId: 'g9_12_antibiotic_resistance', mazeLabel: 'Antibiotic Resistance',
    }),
    makeHsWeeklyPack({
      id: 'oer_hs_t3_w5', track: 'advanced', week: 5,
      title: 'Advanced Week 5: Root Transfer, Parallelism & The Bridge Detour',
      packetTitle: 'Reading Practice: Advanced Week 5',
      standards: 'CCSS L.9-12.1 · L.9-12.4 · RL.9-12.1-6',
      summary: 'Academic root transfer and parallel argument craft paired with a literary perspective piece (The Bridge Detour) and Wind Turbines Maze.',
      morphSet: 'morph_z3_science_roots', morphLabel: 'Academic Root Transfer',
      gramUnit: 'gram_z3_parallel', gramLabel: 'Parallel Craft Spiral',
      compId: 'comp_lit_hs_bridge_detour', compLabel: 'The Bridge Detour (HS Literary)', includeReflect: true,
      mazeId: 'g9_12_wind_turbines', mazeLabel: 'Wind Turbines',
    }),
    makeHsWeeklyPack({
      id: 'oer_hs_t3_w6', track: 'advanced', week: 6,
      title: 'Advanced Week 6: Synthesis Capstone, Voice & Urban Tree Policy',
      packetTitle: 'Reading Practice: Advanced Week 6',
      standards: 'CCSS L.9-12.2 · L.9-12.4 · RI.9-12.8',
      summary: 'Final Advanced week combining multi-morpheme synthesis, rhetorical punctuation and voice, paired HS policy arguments on urban tree equity, and Persuasive Ads Maze.',
      morphSet: 'morph_z3_synthesis', morphLabel: 'Synthesis Capstone',
      gramUnit: 'gram_z3_punct_voice', gramLabel: 'Rhetorical Syntax Capstone',
      compId: 'comp_arg_hs_urban_trees', compLabel: 'Urban Tree Policy (HS Paired Views)', includeReflect: true,
      mazeId: 'g9_12_persuasive_ads', mazeLabel: 'Persuasive Ads',
    }),

    // Track 1: Foundational Bridge — Semester 2 (Weeks 7-12)
    makeHsWeeklyPack({
      id: 'oer_hs_t1_w7', track: 'bridge', week: 7, semester: 2,
      title: 'Bridge Week 7: VCCCV Blends, Irregular Verbs & Skate Park Build',
      packetTitle: 'Reading Practice: Bridge Week 7',
      standards: 'CCSS L.9-12.1 · L.9-12.4 · RI.9-12.1-2',
      summary: 'Three-consonant VCCCV syllable division, irregular verbs & question agreement with paragraph editing and clause tagging, Skate Park Build with graphic organizer, and Barber School Maze.',
      morphSet: 'morph_s2_z1_vcccv', morphLabel: 'VCCCV Blends & Division',
      gramUnit: 'gram_s2_z1_irreg_questions', gramLabel: 'Irregular Verbs & Questions',
      compId: 'comp_hilo_skate_park', compLabel: 'Skate Park Build (Informational)', includeReflect: false,
      mazeId: 'hilo_barber_school', mazeLabel: 'Barber School',
    }),
    makeHsWeeklyPack({
      id: 'oer_hs_t1_w8', track: 'bridge', week: 8, semester: 2,
      title: 'Bridge Week 8: Silent-e Syllables, Pronoun Case & Phone Battery',
      packetTitle: 'Reading Practice: Bridge Week 8',
      standards: 'CCSS L.9-12.1 · L.9-12.4 · RI.9-12.1-3',
      summary: 'Silent-e (VCe) multisyllabic words, pronoun-antecedent agreement & case with paragraph editing, Phone Battery comprehension + organizer, and First Paycheck Maze.',
      morphSet: 'morph_s2_z1_vce', morphLabel: 'Silent-e Multisyllabic Words',
      gramUnit: 'gram_s2_z1_pronoun_case', gramLabel: 'Pronoun Agreement & Case',
      compId: 'comp_hilo_phone_battery', compLabel: 'Phone Battery Care (Informational)', includeReflect: false,
      mazeId: 'hilo_first_paycheck', mazeLabel: 'First Paycheck',
    }),
    makeHsWeeklyPack({
      id: 'oer_hs_t1_w9', track: 'bridge', week: 9, semester: 2,
      title: 'Bridge Week 9: V/V Compounds, Apostrophes & EMT Call',
      packetTitle: 'Reading Practice: Bridge Week 9',
      standards: 'CCSS L.9-12.2 · L.9-12.4 · RI.9-12.1-4',
      summary: 'Vowel-vowel (V/V) & compound word division, possessives, contractions & compound hyphens with visual clause tagging, EMT Emergency Call comprehension, and Basketball Practice Maze.',
      morphSet: 'morph_s2_z1_vv_compound', morphLabel: 'V/V & Compound Division',
      gramUnit: 'gram_s2_z1_apostrophe_hyphen', gramLabel: 'Possessives & Compound Hyphens',
      compId: 'comp_hilo_emt_call', compLabel: 'EMT Emergency Call (Informational)', includeReflect: true,
      mazeId: 'hilo_basketball_practice', mazeLabel: 'Basketball Practice',
    }),
    makeHsWeeklyPack({
      id: 'oer_hs_t1_w10', track: 'bridge', week: 10, semester: 2,
      title: 'Bridge Week 10: Academic Endings, Clause Mapping & Game Testing',
      packetTitle: 'Reading Practice: Bridge Week 10',
      standards: 'CCSS L.9-12.1 · L.9-12.4 · RI.9-12.2-4',
      summary: 'Common academic endings (-tion, -ture, -tive), mapping subjects, predicates, clauses & phrases with paragraph editing, Game Level Testing + organizer, and Making a Beat Maze.',
      morphSet: 'morph_s2_z1_endings', morphLabel: 'Academic Endings (-tion/-ture)',
      gramUnit: 'gram_s2_z1_clause_foundations', gramLabel: 'Mapping Clauses & Phrases',
      compId: 'comp_hilo_game_testing', compLabel: 'Game Level Testing (Informational)', includeReflect: false,
      mazeId: 'hilo_making_a_beat', mazeLabel: 'Making a Beat',
    }),
    makeHsWeeklyPack({
      id: 'oer_hs_t1_w11', track: 'bridge', week: 11, semester: 2,
      title: 'Bridge Week 11: VCCCV Spiral, Pronouns & Greenhouse Frost',
      packetTitle: 'Reading Practice: Bridge Week 11',
      standards: 'CCSS L.9-12.1 · L.9-12.4 · RL.9-12.1-3',
      summary: 'Spiral VCCCV decoding and pronoun case editing paired with Greenhouse Frost literary analysis + plot organizer and Family Meal Maze.',
      morphSet: 'morph_s2_z1_vcccv', morphLabel: 'VCCCV Transfer Spiral',
      gramUnit: 'gram_s2_z1_pronoun_case', gramLabel: 'Pronoun Clarity Spiral',
      compId: 'comp_lit_hilo_greenhouse_frost', compLabel: 'Greenhouse Frost (Literary)', includeReflect: true,
      mazeId: 'hilo_family_meal', mazeLabel: 'Family Meal',
    }),
    makeHsWeeklyPack({
      id: 'oer_hs_t1_w12', track: 'bridge', week: 12, semester: 2,
      title: 'Bridge Week 12: Semester 2 Capstone, Clauses & Youth Transit',
      packetTitle: 'Reading Practice: Bridge Week 12',
      standards: 'CCSS L.9-12.1 · L.9-12.4 · RI.9-12.8',
      summary: 'Semester 2 Bridge capstone pairing academic endings, clause mapping & paragraph editing, paired viewpoints on free youth transit + organizer, and Animal Shelter Maze.',
      morphSet: 'morph_s2_z1_endings', morphLabel: 'Academic Endings Capstone',
      gramUnit: 'gram_s2_z1_clause_foundations', gramLabel: 'Clause Foundations Capstone',
      compId: 'comp_arg_hilo_youth_transit', compLabel: 'Youth Transit (Paired Views)', includeReflect: true,
      mazeId: 'hilo_animal_shelter', mazeLabel: 'Animal Shelter',
    }),

    // Track 2: Intermediate Builder — Semester 2 (Weeks 7-12)
    makeHsWeeklyPack({
      id: 'oer_hs_t2_w7', track: 'builder', week: 7, semester: 2,
      title: 'Builder Week 7: Directional Prefixes, Compound-Complex & Goalkeeper',
      packetTitle: 'Reading Practice: Builder Week 7',
      standards: 'CCSS L.9-12.1 · L.9-12.4 · RI.9-12.1-4',
      summary: 'Directional prefixes (de-, ex-, pro-, re-), compound-complex sentence balance with clause tagging & paragraph editing, Reading the Game comprehension, and Memory & Forgetting Maze.',
      morphSet: 'morph_s2_z2_dir_prefixes', morphLabel: 'Directional Prefixes',
      gramUnit: 'gram_s2_z2_compound_complex', gramLabel: 'Compound-Complex Sentences',
      compId: 'comp_hilo_goalkeeper', compLabel: 'Goalkeeper Vision (Informational)', includeReflect: false,
      mazeId: 'g9_12_memory_forgetting', mazeLabel: 'Memory & Forgetting',
    }),
    makeHsWeeklyPack({
      id: 'oer_hs_t2_w8', track: 'builder', week: 8, semester: 2,
      title: 'Builder Week 8: Number & Scale Prefixes, Colons/Dashes & Learning to Drive',
      packetTitle: 'Reading Practice: Builder Week 8',
      standards: 'CCSS L.9-12.2 · L.9-12.4 · RI.9-12.1-4',
      summary: 'Number and scope prefixes (uni-, bi-, multi-, over-, under-), colons, em dashes & parentheticals with paragraph editing, Learning to Drive + organizer, and Inflation Maze.',
      morphSet: 'morph_s2_z2_num_scale', morphLabel: 'Number & Scope Prefixes',
      gramUnit: 'gram_s2_z2_colon_dash', gramLabel: 'Colons, Dashes & Parentheticals',
      compId: 'comp_hilo_learning_to_drive', compLabel: 'Learning to Drive (Informational)', includeReflect: true,
      mazeId: 'g9_12_inflation', mazeLabel: 'Inflation & Prices',
    }),
    makeHsWeeklyPack({
      id: 'oer_hs_t2_w9', track: 'builder', week: 9, semester: 2,
      title: 'Builder Week 9: Verb/Noun Suffixes, Participles & Desalination Synthesis',
      packetTitle: 'Reading Practice: Builder Week 9',
      standards: 'CCSS L.9-12.1 · L.9-12.4 · RI.9-12.8-9',
      summary: 'Verb- and noun-forming suffixes (-ize, -ify, -ate, -ist, -ism), participial phrases & appositives with clause tagging, two-passage paired synthesis on coastal water supply, and Groundwater Maze.',
      morphSet: 'morph_s2_z2_verb_noun_suf', morphLabel: 'Verb & Noun Suffixes',
      gramUnit: 'gram_s2_z2_participial', gramLabel: 'Participial Phrases & Appositives',
      compId: 'comp_pair_hs_desalination_conservation', compLabel: 'Desalination vs. Recycling (Paired Texts)', includeReflect: true,
      mazeId: 'g9_12_groundwater', mazeLabel: 'Groundwater Reserves',
    }),
    makeHsWeeklyPack({
      id: 'oer_hs_t2_w10', track: 'builder', week: 10, semester: 2,
      title: 'Builder Week 10: Adjective Shifts, Concise Voice & Microplastics',
      packetTitle: 'Reading Practice: Builder Week 10',
      standards: 'CCSS L.9-12.1 · L.9-12.4 · RI.9-12.1-6',
      summary: 'Adjective suffixes & base-word shifts (-ous, -al, -ic, -ary), active voice & concise revision with paragraph editing, High School informational reading on microplastics, and Microplastics Maze.',
      morphSet: 'morph_s2_z2_adj_shifts', morphLabel: 'Adjective Suffixes & Shifts',
      gramUnit: 'gram_s2_z2_active_concise', gramLabel: 'Active Voice & Concise Revision',
      compId: 'comp_hs_microplastics', compLabel: 'Microplastics (HS Info)', includeReflect: true,
      mazeId: 'g9_12_microplastics', mazeLabel: 'Microplastics',
    }),
    makeHsWeeklyPack({
      id: 'oer_hs_t2_w11', track: 'builder', week: 11, semester: 2,
      title: 'Builder Week 11: Directional Spiral, Complex Clauses & Amber Safelight',
      packetTitle: 'Reading Practice: Builder Week 11',
      standards: 'CCSS L.9-12.1 · L.9-12.4 · RL.9-12.1-6',
      summary: 'Directional prefix spiral and compound-complex clause editing paired with High School literary narrative (Under the Amber Safelight) + plot organizer and Checking Sources Maze.',
      morphSet: 'morph_s2_z2_dir_prefixes', morphLabel: 'Directional Prefix Spiral',
      gramUnit: 'gram_s2_z2_compound_complex', gramLabel: 'Compound-Complex Spiral',
      compId: 'comp_lit_hs_darkroom_print', compLabel: 'Under the Amber Safelight (HS Literary)', includeReflect: true,
      mazeId: 'g9_12_checking_sources', mazeLabel: 'Checking Online Sources',
    }),
    makeHsWeeklyPack({
      id: 'oer_hs_t2_w12', track: 'builder', week: 12, semester: 2,
      title: 'Builder Week 12: Semester 2 Capstone, Voice & Automated Transit Synthesis',
      packetTitle: 'Reading Practice: Builder Week 12',
      standards: 'CCSS L.9-12.1 · L.9-12.4 · RI.9-12.8-9',
      summary: 'Semester 2 Builder capstone combining adjective suffix shifts, concise active paragraph editing, two-passage paired synthesis on automated shuttles vs. rapid transit, and Public Transit Maze.',
      morphSet: 'morph_s2_z2_adj_shifts', morphLabel: 'Suffix Shift Capstone',
      gramUnit: 'gram_s2_z2_active_concise', gramLabel: 'Concise Revision Capstone',
      compId: 'comp_pair_hs_automated_transit', compLabel: 'Automated Transit (Paired Texts)', includeReflect: true,
      mazeId: 'g9_12_public_transit', mazeLabel: 'City Public Transit',
    }),

    // Track 3: Advanced Secondary Reader — Semester 2 (Weeks 7-12)
    makeHsWeeklyPack({
      id: 'oer_hs_t3_w7', track: 'advanced', week: 7, semester: 2,
      title: 'Advanced Week 7: Latin Action Roots, Logical Comparisons & Microplastics',
      packetTitle: 'Reading Practice: Advanced Week 7',
      standards: 'CCSS L.9-12.1 · L.9-12.4 · RI.9-12.1-6',
      summary: 'Latin action roots (tract, ject, rupt, struct, script), elliptical & logical comparisons with paragraph editing and clause tagging, Microplastics analysis + organizer, and Ocean Acidification Maze.',
      morphSet: 'morph_s2_z3_latin_actions', morphLabel: 'Latin Action Roots',
      gramUnit: 'gram_s2_z3_elliptical', gramLabel: 'Elliptical & Logical Comparisons',
      compId: 'comp_hs_microplastics', compLabel: 'The Problem with Microplastics (HS Info)', includeReflect: true,
      mazeId: 'g9_12_ocean_acidification', mazeLabel: 'Ocean Acidification',
    }),
    makeHsWeeklyPack({
      id: 'oer_hs_t3_w8', track: 'advanced', week: 8, semester: 2,
      title: 'Advanced Week 8: Latin Motion Roots, Register & Water Supply Synthesis',
      packetTitle: 'Reading Practice: Advanced Week 8',
      standards: 'CCSS L.9-12.1 · L.9-12.4 · RI.9-12.8-9',
      summary: 'Latin motion & vision roots (port, duct, spect, vis, vent), academic tone & register editing, two-passage paired synthesis on coastal desalination vs. water recycling, and Soil Carbon Maze.',
      morphSet: 'morph_s2_z3_latin_motion', morphLabel: 'Latin Motion & Vision Roots',
      gramUnit: 'gram_s2_z3_register_tone', gramLabel: 'Academic Tone & Register',
      compId: 'comp_pair_hs_desalination_conservation', compLabel: 'Desalination vs. Recycling (Paired Texts)', includeReflect: true,
      mazeId: 'g9_12_soil_carbon', mazeLabel: 'Soil Carbon Storage',
    }),
    makeHsWeeklyPack({
      id: 'oer_hs_t3_w9', track: 'advanced', week: 9, semester: 2,
      title: 'Advanced Week 9: Greek Humanities Roots, Coherence & Grid Batteries',
      packetTitle: 'Reading Practice: Advanced Week 9',
      standards: 'CCSS L.9-12.1 · L.9-12.4 · RI.9-12.1-6',
      summary: 'Greek roots in media, language & society, multi-sentence coherence & transitional flow with paragraph editing, Storing Energy for the Power Grid + organizer, and Grid Batteries Maze.',
      morphSet: 'morph_s2_z3_greek_humanities', morphLabel: 'Greek Humanities Roots',
      gramUnit: 'gram_s2_z3_coherence', gramLabel: 'Coherence & Transitional Flow',
      compId: 'comp_hs_grid_batteries', compLabel: 'Power Grid Batteries (HS Info)', includeReflect: true,
      mazeId: 'g9_12_grid_batteries', mazeLabel: 'Grid Batteries',
    }),
    makeHsWeeklyPack({
      id: 'oer_hs_t3_w10', track: 'advanced', week: 10, semester: 2,
      title: 'Advanced Week 10: Multi-Affix Synthesis, Rhetorical Editing & Darkroom Print',
      packetTitle: 'Reading Practice: Advanced Week 10',
      standards: 'CCSS L.9-12.1 · L.9-12.4 · RL.9-12.1-6',
      summary: 'Multi-affix academic synthesis & tone words, integrated paragraph editing & rhetorical syntax with clause tagging, literary craft analysis (Under the Amber Safelight), and Language Change Maze.',
      morphSet: 'morph_s2_z3_multi_affix', morphLabel: 'Multi-Affix Academic Synthesis',
      gramUnit: 'gram_s2_z3_rhetorical_editing', gramLabel: 'Integrated Rhetorical Editing',
      compId: 'comp_lit_hs_darkroom_print', compLabel: 'Under the Amber Safelight (HS Literary)', includeReflect: true,
      mazeId: 'g9_12_language_change', mazeLabel: 'How Languages Change',
    }),
    makeHsWeeklyPack({
      id: 'oer_hs_t3_w11', track: 'advanced', week: 11, semester: 2,
      title: 'Advanced Week 11: Action Root Transfer, Coherence & Automated Transit',
      packetTitle: 'Reading Practice: Advanced Week 11',
      standards: 'CCSS L.9-12.1 · L.9-12.4 · RI.9-12.8-9',
      summary: 'Latin action-root transfer and multi-sentence coherence paired with two-passage paired synthesis on autonomous micro-shuttles vs. bus rapid transit and Volcanoes & Climate Maze.',
      morphSet: 'morph_s2_z3_latin_actions', morphLabel: 'Latin Action Root Transfer',
      gramUnit: 'gram_s2_z3_coherence', gramLabel: 'Transitional Flow Spiral',
      compId: 'comp_pair_hs_automated_transit', compLabel: 'Automated Transit (Paired Texts)', includeReflect: true,
      mazeId: 'g9_12_volcanoes_climate', mazeLabel: 'Volcanoes & Climate',
    }),
    makeHsWeeklyPack({
      id: 'oer_hs_t3_w12', track: 'advanced', week: 12, semester: 2,
      title: 'Advanced Week 12: Semester 2 Capstone, Rhetorical Editing & Open Science',
      packetTitle: 'Reading Practice: Advanced Week 12',
      standards: 'CCSS L.9-12.1 · L.9-12.4 · RI.9-12.8-9',
      summary: 'Final Semester 2 capstone pairing multi-affix synthesis, rhetorical paragraph editing & clause tagging, two-passage paired synthesis on open-access preprints vs. peer review, and Gene Editing Maze.',
      morphSet: 'morph_s2_z3_multi_affix', morphLabel: 'Multi-Affix Capstone',
      gramUnit: 'gram_s2_z3_rhetorical_editing', gramLabel: 'Rhetorical Editing Capstone',
      compId: 'comp_pair_hs_open_source_science', compLabel: 'Open Science Preprints (Paired Texts)', includeReflect: true,
      mazeId: 'g9_12_gene_editing', mazeLabel: 'Gene Editing',
    }),
  ];

  var HS_READING_PACKS = [HS_READING_PLACEMENT].concat(HS_READING_UNITS);

  // Self-Paced Middle School Reading Pathway (Grades 6-8): shared Placement Check + 36 Weekly Unit Playlists (3 tracks x 12 weeks across Semesters 1 & 2).
  // Kept in MS_READING_PACKS so PACKS stays at exact length 67 while packById / buildPackFile / buildMsTrackZip serve all 37 files seamlessly.
  var MS_READING_TRACKS = [
    {
      id: 'ms_bridge',
      trackNum: 1,
      label: 'Track 1: Foundational Bridge (Grades 6\u20138)',
      shortLabel: 'Foundational Bridge',
      summary: 'Semesters 1 & 2 (Weeks 1-12): Zone 1 syllable division (VCCV, VCV, VCCCV, VCe, V/V, academic endings), core sentence parts, agreement, pronoun case & paragraph editing, high-interest low-barrier passages with graphic organizers, and Grades 6-8 Maze fluency.',
      sem1PackIds: ['oer_ms_t1_w1', 'oer_ms_t1_w2', 'oer_ms_t1_w3', 'oer_ms_t1_w4', 'oer_ms_t1_w5', 'oer_ms_t1_w6'],
      sem2PackIds: ['oer_ms_t1_w7', 'oer_ms_t1_w8', 'oer_ms_t1_w9', 'oer_ms_t1_w10', 'oer_ms_t1_w11', 'oer_ms_t1_w12'],
      packIds: [
        'oer_ms_t1_w1', 'oer_ms_t1_w2', 'oer_ms_t1_w3', 'oer_ms_t1_w4', 'oer_ms_t1_w5', 'oer_ms_t1_w6',
        'oer_ms_t1_w7', 'oer_ms_t1_w8', 'oer_ms_t1_w9', 'oer_ms_t1_w10', 'oer_ms_t1_w11', 'oer_ms_t1_w12',
      ],
    },
    {
      id: 'ms_builder',
      trackNum: 2,
      label: 'Track 2: Middle School Builder (Grades 6\u20138)',
      shortLabel: 'Middle School Builder',
      summary: 'Semesters 1 & 2 (Weeks 1-12): Zone 2 academic prefixes, derivational suffixes & base shifts, subordination, compound-complex sentences, colons/dashes, clause tagging & paragraph editing, Middle School multi-genre & paired-text synthesis with organizers, and Grades 6-8 Maze fluency.',
      sem1PackIds: ['oer_ms_t2_w1', 'oer_ms_t2_w2', 'oer_ms_t2_w3', 'oer_ms_t2_w4', 'oer_ms_t2_w5', 'oer_ms_t2_w6'],
      sem2PackIds: ['oer_ms_t2_w7', 'oer_ms_t2_w8', 'oer_ms_t2_w9', 'oer_ms_t2_w10', 'oer_ms_t2_w11', 'oer_ms_t2_w12'],
      packIds: [
        'oer_ms_t2_w1', 'oer_ms_t2_w2', 'oer_ms_t2_w3', 'oer_ms_t2_w4', 'oer_ms_t2_w5', 'oer_ms_t2_w6',
        'oer_ms_t2_w7', 'oer_ms_t2_w8', 'oer_ms_t2_w9', 'oer_ms_t2_w10', 'oer_ms_t2_w11', 'oer_ms_t2_w12',
      ],
    },
    {
      id: 'ms_advanced',
      trackNum: 3,
      label: 'Track 3: Advanced Middle School Reader (Grades 6\u20138)',
      shortLabel: 'Advanced Middle School Reader',
      summary: 'Semesters 1 & 2 (Weeks 1-12): Zone 2 academic affix families & suffix contrasts, complex clause subordination, participial phrases, active concise revision & paragraph editing, Middle School multi-genre & two-passage paired-text synthesis with reflection, and Grades 6-8 Maze fluency.',
      sem1PackIds: ['oer_ms_t3_w1', 'oer_ms_t3_w2', 'oer_ms_t3_w3', 'oer_ms_t3_w4', 'oer_ms_t3_w5', 'oer_ms_t3_w6'],
      sem2PackIds: ['oer_ms_t3_w7', 'oer_ms_t3_w8', 'oer_ms_t3_w9', 'oer_ms_t3_w10', 'oer_ms_t3_w11', 'oer_ms_t3_w12'],
      packIds: [
        'oer_ms_t3_w1', 'oer_ms_t3_w2', 'oer_ms_t3_w3', 'oer_ms_t3_w4', 'oer_ms_t3_w5', 'oer_ms_t3_w6',
        'oer_ms_t3_w7', 'oer_ms_t3_w8', 'oer_ms_t3_w9', 'oer_ms_t3_w10', 'oer_ms_t3_w11', 'oer_ms_t3_w12',
      ],
    },
  ];

  function makeMsWeeklyPack(cfg) {
    var sem = cfg.semester || (cfg.week >= 7 ? 2 : 1);
    var gramCount = cfg.gramMaxItems || (sem === 2 ? 8 : 6);
    return {
      id: cfg.id,
      title: cfg.title,
      subject: 'Unit Playlist',
      gradeBand: '6-8',
      msTrack: cfg.track,
      msWeek: cfg.week,
      semester: sem,
      standards: cfg.standards,
      features: ['Practice', 'Print-Ready'],
      summary: cfg.summary,
      makerName: 'Unit Playlists',
      makerHref: 'packets-playlist.html',
      directDownload: true,
      buildKind: 'playlist',
      buildConfig: {
        title: cfg.packetTitle,
        weeklyPackId: cfg.id,
        adaptiveScaffold: true,
        stages: [
          { activity: 'morph_peel', starterId: cfg.morphSet, label: 'Word Study: ' + cfg.morphLabel, wordCount: 6, maxItems: 3 },
          { activity: 'gram_spot', starterId: cfg.gramUnit, label: 'Grammar: ' + cfg.gramLabel, maxItems: gramCount },
          { activity: 'comp_passage_item', starterId: cfg.compId, label: 'Reading: ' + cfg.compLabel, includeReflect: !!cfg.includeReflect, includeOrganizer: true, maxItems: 5 },
          { activity: 'maze_reading', starterId: cfg.mazeId, label: 'Fluency Maze: ' + cfg.mazeLabel, maxItems: 8 },
        ],
      },
    };
  }

  var MS_READING_UNITS = [
    // MS Track 1: Foundational Bridge (Weeks 1-6)
    makeMsWeeklyPack({
      id: 'oer_ms_t1_w1', track: 'ms_bridge', week: 1,
      title: 'MS Bridge Week 1: Syllable Splits, Parts of Speech & Skate Park',
      packetTitle: 'Reading Practice: Bridge Week 1',
      standards: 'CCSS L.6-8.1 · L.6-8.4 · RI.6-8.1',
      summary: 'VCCV closed-syllable splits, word function in context, accessible informational reading (Skate Park), and Roller Coasters Maze fluency.',
      morphSet: 'morph_z1_vccv', morphLabel: 'VCCV Closed Syllables',
      gramUnit: 'gram_z1_pos', gramLabel: 'Parts of Speech in Action',
      compId: 'comp_hilo_skate_park', compLabel: 'Skate Park Build (Informational)', includeReflect: false,
      mazeId: 'g6_8_roller_coasters', mazeLabel: 'Roller Coasters',
    }),
    makeMsWeeklyPack({
      id: 'oer_ms_t1_w2', track: 'ms_bridge', week: 2,
      title: 'MS Bridge Week 2: Open Syllables, Sentences & Elm Street Amp',
      packetTitle: 'Reading Practice: Bridge Week 2',
      standards: 'CCSS L.6-8.1 · L.6-8.4 · RL.6-8.1-3',
      summary: 'VCV syllable flexibility, fixing fragments and run-ons, accessible literary reading (Feedback on Elm Street), and Cave Ecosystems Maze.',
      morphSet: 'morph_z1_vcv', morphLabel: 'VCV Open & Closed Splits',
      gramUnit: 'gram_z1_complete', gramLabel: 'Complete Sentences vs. Fragments',
      compId: 'comp_lit_hilo_garage_amp', compLabel: 'Feedback on Elm Street (Literary)', includeReflect: false,
      mazeId: 'g6_8_cave_ecosystems', mazeLabel: 'Cave Ecosystems',
    }),
    makeMsWeeklyPack({
      id: 'oer_ms_t1_w3', track: 'ms_bridge', week: 3,
      title: 'MS Bridge Week 3: Vowel Teams, Agreement & Phone Pouches',
      packetTitle: 'Reading Practice: Bridge Week 3',
      standards: 'CCSS L.6-8.1 · L.6-8.4 · RI.6-8.8',
      summary: 'Vowel-team and r-controlled syllables, subject-verb agreement across phrases, paired viewpoints on classroom phones, and Moving Glaciers Maze.',
      morphSet: 'morph_z1_vteam_r', morphLabel: 'Vowel Teams & R-Controlled',
      gramUnit: 'gram_z1_sva', gramLabel: 'Subject-Verb Agreement',
      compId: 'comp_arg_hilo_phone_pouches', compLabel: 'Phone-Free Classrooms (Paired Views)', includeReflect: true,
      mazeId: 'g6_8_moving_glaciers', mazeLabel: 'Moving Glaciers',
    }),
    makeMsWeeklyPack({
      id: 'oer_ms_t1_w4', track: 'ms_bridge', week: 4,
      title: 'MS Bridge Week 4: Consonant-le, Verb Tense & Game Testing',
      packetTitle: 'Reading Practice: Bridge Week 4',
      standards: 'CCSS L.6-8.1 · L.6-8.4 · RI.6-8.2',
      summary: 'Consonant-le and schwa endings, consistent verb tense across sentences, informational reading (Game Level Testing), and Tardigrades Maze.',
      morphSet: 'morph_z1_cle_schwa', morphLabel: 'Consonant-le & Schwa',
      gramUnit: 'gram_z1_tense', gramLabel: 'Consistent Verb Tense',
      compId: 'comp_hilo_game_testing', compLabel: 'Testing a New Level (Informational)', includeReflect: false,
      mazeId: 'g6_8_tardigrades', mazeLabel: 'Tardigrades',
    }),
    makeMsWeeklyPack({
      id: 'oer_ms_t1_w5', track: 'ms_bridge', week: 5,
      title: 'MS Bridge Week 5: Closed Syllable Spiral, Clauses & First Freeze',
      packetTitle: 'Reading Practice: Bridge Week 5',
      standards: 'CCSS L.6-8.1 · L.6-8.4 · RL.6-8.2',
      summary: 'Spiral closed-syllable decoding and sentence-boundary editing paired with Before the First Freeze literary analysis and Ocean Currents Maze.',
      morphSet: 'morph_z1_vccv', morphLabel: 'Syllable Split Spiral',
      gramUnit: 'gram_z1_complete', gramLabel: 'Sentence Boundary Spiral',
      compId: 'comp_lit_hilo_greenhouse_frost', compLabel: 'Before the First Freeze (Literary)', includeReflect: true,
      mazeId: 'g6_8_ocean_currents', mazeLabel: 'Ocean Currents',
    }),
    makeMsWeeklyPack({
      id: 'oer_ms_t1_w6', track: 'ms_bridge', week: 6,
      title: 'MS Bridge Week 6: Word Attack Capstone, Agreement & Youth Transit',
      packetTitle: 'Reading Practice: Bridge Week 6',
      standards: 'CCSS L.6-8.1 · L.6-8.4 · RI.6-8.8',
      summary: 'Capstone Bridge week pairing final-syllable decoding, agreement in longer phrases, paired arguments on free youth transit, and Earthquakes Maze.',
      morphSet: 'morph_z1_cle_schwa', morphLabel: 'Final Syllable Capstone',
      gramUnit: 'gram_z1_sva', gramLabel: 'Agreement Capstone',
      compId: 'comp_arg_hilo_youth_transit', compLabel: 'Free Student Buses (Paired Views)', includeReflect: true,
      mazeId: 'g6_8_measuring_quakes', mazeLabel: 'Measuring Earthquakes',
    }),

    // MS Track 2: Middle School Builder (Weeks 1-6)
    makeMsWeeklyPack({
      id: 'oer_ms_t2_w1', track: 'ms_builder', week: 1,
      title: 'MS Builder Week 1: Academic Prefixes, Because/But/So & Tidal Clocks',
      packetTitle: 'Reading Practice: Builder Week 1',
      standards: 'CCSS L.6-8.1 · L.6-8.4 · RI.6-8.1-4',
      summary: 'High-utility prefixes (re-, un-, dis-, pre-, mis-, inter-), because/but/so clauses, Living by the Rhythm of the Tides, and Tidal Clocks Maze.',
      morphSet: 'morph_z2_prefixes', morphLabel: 'Academic Prefixes',
      gramUnit: 'gram_z2_bbs', gramLabel: 'Because, But, So Clauses',
      compId: 'comp_ms_tidal_clocks', compLabel: 'Rhythm of the Tides (Informational)', includeReflect: false,
      mazeId: 'g6_8_tidal_clocks', mazeLabel: 'Tidal Clocks',
    }),
    makeMsWeeklyPack({
      id: 'oer_ms_t2_w2', track: 'ms_builder', week: 2,
      title: 'MS Builder Week 2: Derivational Suffixes, Subordination & Mirror Creek',
      packetTitle: 'Reading Practice: Builder Week 2',
      standards: 'CCSS L.6-8.1 · L.6-8.4 · RL.6-8.1-4',
      summary: 'Derivational suffixes (-tion, -ment, -ous, -ity), subordinating conjunctions, literary excerpt (Drift on Mirror Creek), and Salmon Runs Maze.',
      morphSet: 'morph_z2_suffixes', morphLabel: 'Derivational Suffixes',
      gramUnit: 'gram_z2_subord', gramLabel: 'Subordinating Clauses',
      compId: 'comp_lit_ms_solar_boat', compLabel: 'Drift on Mirror Creek (Literary)', includeReflect: true,
      mazeId: 'g6_8_salmon_runs', mazeLabel: 'Salmon Runs',
    }),
    makeMsWeeklyPack({
      id: 'oer_ms_t2_w3', track: 'ms_builder', week: 3,
      title: 'MS Builder Week 3: Spelling Shifts, Pronouns & Homework Policy',
      packetTitle: 'Reading Practice: Builder Week 3',
      standards: 'CCSS L.6-8.1 · L.6-8.4 · RI.6-8.8',
      summary: 'Drop-e, doubling, and y-to-i suffix shifts, clear pronoun reference, paired viewpoints on nightly homework caps, and Teen Sleep Maze.',
      morphSet: 'morph_z2_shifts', morphLabel: 'Suffix Spelling Shifts',
      gramUnit: 'gram_z2_pronouns', gramLabel: 'Clear Pronoun Reference',
      compId: 'comp_arg_ms_homework_policy', compLabel: 'Homework Cap Debate (Paired Views)', includeReflect: true,
      mazeId: 'g6_8_teen_sleep', mazeLabel: 'Teen Sleep',
    }),
    makeMsWeeklyPack({
      id: 'oer_ms_t2_w4', track: 'ms_builder', week: 4,
      title: 'MS Builder Week 4: -able/-ible & -ance/-ence, Commas & Bridge Trusses',
      packetTitle: 'Reading Practice: Builder Week 4',
      standards: 'CCSS L.6-8.2 · L.6-8.4 · RI.6-8.1-4',
      summary: 'Academic suffixes (-able/-ible, -ance/-ence), commas after openers and appositives, Triangular Bridge Trusses comprehension, and Bridge Trusses Maze.',
      morphSet: 'morph_z2_able_ance', morphLabel: '-able/-ible & -ance/-ence',
      gramUnit: 'gram_z2_commas', gramLabel: 'Commas & Clauses',
      compId: 'comp_ms_bridge_trusses', compLabel: 'Triangular Trusses (Informational)', includeReflect: true,
      mazeId: 'g6_8_bridge_trusses', mazeLabel: 'Bridge Trusses',
    }),
    makeMsWeeklyPack({
      id: 'oer_ms_t2_w5', track: 'ms_builder', week: 5,
      title: 'MS Builder Week 5: Prefix Spiral, Complex Clauses & Map Drawer',
      packetTitle: 'Reading Practice: Builder Week 5',
      standards: 'CCSS L.6-8.1 · L.6-8.4 · RL.6-8.1-6',
      summary: 'Prefix meaning spiral and subordinating clauses paired with The Basement Map Drawer literary excerpt and Mapmaking Maze.',
      morphSet: 'morph_z2_prefixes', morphLabel: 'Prefix Meaning Spiral',
      gramUnit: 'gram_z2_subord', gramLabel: 'Complex Clause Spiral',
      compId: 'comp_lit_ms_library_archive', compLabel: 'The Basement Map Drawer (Literary)', includeReflect: true,
      mazeId: 'g6_8_mapmaking', mazeLabel: 'Mapmaking',
    }),
    makeMsWeeklyPack({
      id: 'oer_ms_t2_w6', track: 'ms_builder', week: 6,
      title: 'MS Builder Week 6: Academic Suffixes, Commas & Body Defenses',
      packetTitle: 'Reading Practice: Builder Week 6',
      standards: 'CCSS L.6-8.2 · L.6-8.4 · RI.6-8.1-6',
      summary: 'Capstone Builder week combining academic suffix mastery, clause punctuation, How the Body Defends Against Germs, and Body Defenses Maze.',
      morphSet: 'morph_z2_able_ance', morphLabel: 'Academic Suffix Capstone',
      gramUnit: 'gram_z2_commas', gramLabel: 'Clause Punctuation Capstone',
      compId: 'comp_ms_body_defenses', compLabel: 'Body Defenses (Informational)', includeReflect: true,
      mazeId: 'g6_8_body_defenses', mazeLabel: 'Body Defenses',
    }),

    // MS Track 3: Advanced Middle School Reader (Weeks 1-6)
    makeMsWeeklyPack({
      id: 'oer_ms_t3_w1', track: 'ms_advanced', week: 1,
      title: 'MS Advanced Week 1: Prefixes, Logical Clauses & Solar Panels',
      packetTitle: 'Reading Practice: Advanced Week 1',
      standards: 'CCSS L.6-8.1 · L.6-8.4 · RI.6-8.1-6',
      summary: 'Academic prefixes in science texts, precision because/but/so logic, How Solar Panels Turn Sunlight Into Electricity with reflection, and Solar Panels Maze.',
      morphSet: 'morph_z2_prefixes', morphLabel: 'Science & Academic Prefixes',
      gramUnit: 'gram_z2_bbs', gramLabel: 'Logical Conjunctions',
      compId: 'comp_ms_solar_panels', compLabel: 'Solar Panels (Informational)', includeReflect: true,
      mazeId: 'g6_8_solar_panels', mazeLabel: 'Solar Panels',
    }),
    makeMsWeeklyPack({
      id: 'oer_ms_t3_w2', track: 'ms_advanced', week: 2,
      title: 'MS Advanced Week 2: Word Families, Subordination & School Gardens',
      packetTitle: 'Reading Practice: Advanced Week 2',
      standards: 'CCSS L.6-8.1 · L.6-8.4 · RI.6-8.8',
      summary: 'Derivational suffix families, complex subordinating clauses, paired arguments on courtyard gardens vs. open turf, and Composting Maze.',
      morphSet: 'morph_z2_suffixes', morphLabel: 'Derivational Word Families',
      gramUnit: 'gram_z2_subord', gramLabel: 'Subordinating Clauses',
      compId: 'comp_arg_ms_school_gardens', compLabel: 'Gardens vs. Turf (Paired Views)', includeReflect: true,
      mazeId: 'g6_8_composting', mazeLabel: 'Composting',
    }),
    makeMsWeeklyPack({
      id: 'oer_ms_t3_w3', track: 'ms_advanced', week: 3,
      title: 'MS Advanced Week 3: Spelling Shifts, Pronouns & Printing Press',
      packetTitle: 'Reading Practice: Advanced Week 3',
      standards: 'CCSS L.6-8.1 · L.6-8.4 · RI.6-8.1-6',
      summary: 'Multisyllabic suffix spelling shifts, precise pronoun reference, How Printing Changed Reading with synthesis reflection, and Printing Press Maze.',
      morphSet: 'morph_z2_shifts', morphLabel: 'Suffix Spelling Shifts',
      gramUnit: 'gram_z2_pronouns', gramLabel: 'Pronoun Precision',
      compId: 'comp_ms_printing_press', compLabel: 'How Printing Changed Reading (Info)', includeReflect: true,
      mazeId: 'g6_8_printing_press', mazeLabel: 'Printing Press',
    }),
    makeMsWeeklyPack({
      id: 'oer_ms_t3_w4', track: 'ms_advanced', week: 4,
      title: 'MS Advanced Week 4: Suffix Contrasts, Commas & Cue Seventeen',
      packetTitle: 'Reading Practice: Advanced Week 4',
      standards: 'CCSS L.6-8.2 · L.6-8.4 · RL.6-8.1-6',
      summary: 'Contrasting -able/-ible and -ance/-ence words, introductory and appositive commas, literary craft analysis (Cue Seventeen), and 3D Printing Maze.',
      morphSet: 'morph_z2_able_ance', morphLabel: '-able/-ible & -ance/-ence',
      gramUnit: 'gram_z2_commas', gramLabel: 'Commas & Appositives',
      compId: 'comp_lit_ms_stage_cue', compLabel: 'Cue Seventeen (Literary)', includeReflect: true,
      mazeId: 'g6_8_3d_printing', mazeLabel: 'Three-Dimensional Printers',
    }),
    makeMsWeeklyPack({
      id: 'oer_ms_t3_w5', track: 'ms_advanced', week: 5,
      title: 'MS Advanced Week 5: Suffix Transfer, Pronouns & Brain Habits',
      packetTitle: 'Reading Practice: Advanced Week 5',
      standards: 'CCSS L.6-8.1 · L.6-8.4 · RI.6-8.1-6',
      summary: 'Spelling-shift transfer and pronoun-antecedent precision paired with How the Brain Builds Habits and Brain Habits Maze.',
      morphSet: 'morph_z2_shifts', morphLabel: 'Affix Transfer Review',
      gramUnit: 'gram_z2_pronouns', gramLabel: 'Pronoun Reference Review',
      compId: 'comp_ms_brain_habits', compLabel: 'How the Brain Builds Habits (Info)', includeReflect: true,
      mazeId: 'g6_8_brain_habits', mazeLabel: 'Brain Habits',
    }),
    makeMsWeeklyPack({
      id: 'oer_ms_t3_w6', track: 'ms_advanced', week: 6,
      title: 'MS Advanced Week 6: Affix Capstone, Punctuation & Esports Debate',
      packetTitle: 'Reading Practice: Advanced Week 6',
      standards: 'CCSS L.6-8.2 · L.6-8.4 · RI.6-8.8',
      summary: 'Capstone Middle School week combining academic suffixes, clause punctuation, paired viewpoints on school esports clubs, and GPS Satellites Maze.',
      morphSet: 'morph_z2_able_ance', morphLabel: 'Academic Affix Capstone',
      gramUnit: 'gram_z2_commas', gramLabel: 'Punctuation Capstone',
      compId: 'comp_arg_ms_esports_club', compLabel: 'School Esports Clubs (Paired Views)', includeReflect: true,
      mazeId: 'g6_8_gps_satellites', mazeLabel: 'GPS Satellites',
    }),

    // MS Track 1: Foundational Bridge — Semester 2 (Weeks 7-12)
    makeMsWeeklyPack({
      id: 'oer_ms_t1_w7', track: 'ms_bridge', week: 7, semester: 2,
      title: 'MS Bridge Week 7: VCCCV Blends, Irregular Verbs & First Shift',
      packetTitle: 'Reading Practice: Bridge Week 7',
      standards: 'CCSS L.6-8.1 · L.6-8.4 · RI.6-8.1-2',
      summary: 'Zone 1 VCCCV consonant-blend division, irregular verbs & question agreement with paragraph editing and clause tagging, First Shift + organizer, and Early Farming Maze.',
      morphSet: 'morph_s2_z1_vcccv', morphLabel: 'VCCCV Blends & Division',
      gramUnit: 'gram_s2_z1_irreg_questions', gramLabel: 'Irregular Verbs & Questions',
      compId: 'comp_hilo_first_shift', compLabel: 'First Shift (Informational)', includeReflect: false,
      mazeId: 'g6_8_first_farmers', mazeLabel: 'Early Farming',
    }),
    makeMsWeeklyPack({
      id: 'oer_ms_t1_w8', track: 'ms_bridge', week: 8, semester: 2,
      title: 'MS Bridge Week 8: Silent-e Syllables, Pronouns & The Night Bus',
      packetTitle: 'Reading Practice: Bridge Week 8',
      standards: 'CCSS L.6-8.1 · L.6-8.4 · RL.6-8.1-3',
      summary: 'Zone 1 silent-e multisyllabic words, pronoun-antecedent agreement & case with paragraph editing, The Last Bus Home literary analysis + organizer, and Fresh Water Maze.',
      morphSet: 'morph_s2_z1_vce', morphLabel: 'Silent-e Multisyllabic Words',
      gramUnit: 'gram_s2_z1_pronoun_case', gramLabel: 'Pronoun Agreement & Case',
      compId: 'comp_lit_hilo_night_bus', compLabel: 'The Last Bus Home (Literary)', includeReflect: false,
      mazeId: 'g6_8_fresh_water', mazeLabel: 'Fresh Water',
    }),
    makeMsWeeklyPack({
      id: 'oer_ms_t1_w9', track: 'ms_bridge', week: 9, semester: 2,
      title: 'MS Bridge Week 9: V/V Compounds, Apostrophes & Later Start Times',
      packetTitle: 'Reading Practice: Bridge Week 9',
      standards: 'CCSS L.6-8.2 · L.6-8.4 · RI.6-8.8',
      summary: 'Zone 1 V/V & academic compound division, possessives, contractions & hyphens with clause tagging, paired viewpoints on school start times, and Invasive Species Maze.',
      morphSet: 'morph_s2_z1_vv_compound', morphLabel: 'V/V & Compound Division',
      gramUnit: 'gram_s2_z1_apostrophe_hyphen', gramLabel: 'Possessives & Compound Hyphens',
      compId: 'comp_arg_hilo_later_start', compLabel: 'Later School Start (Paired Views)', includeReflect: true,
      mazeId: 'g6_8_invasive_species', mazeLabel: 'Invasive Species',
    }),
    makeMsWeeklyPack({
      id: 'oer_ms_t1_w10', track: 'ms_bridge', week: 10, semester: 2,
      title: 'MS Bridge Week 10: Academic Endings, Clause Mapping & Food Truck',
      packetTitle: 'Reading Practice: Bridge Week 10',
      standards: 'CCSS L.6-8.1 · L.6-8.4 · RI.6-8.2-4',
      summary: 'Zone 1 common academic endings (-tion, -ture, -tive), mapping subjects, predicates, clauses & phrases with paragraph editing, Food Truck Shift + organizer, and Paper Making Maze.',
      morphSet: 'morph_s2_z1_endings', morphLabel: 'Academic Endings (-tion/-ture)',
      gramUnit: 'gram_s2_z1_clause_foundations', gramLabel: 'Mapping Clauses & Phrases',
      compId: 'comp_hilo_food_truck', compLabel: 'Food Truck Shift (Informational)', includeReflect: false,
      mazeId: 'g6_8_paper_making', mazeLabel: 'How Paper Is Made',
    }),
    makeMsWeeklyPack({
      id: 'oer_ms_t1_w11', track: 'ms_bridge', week: 11, semester: 2,
      title: 'MS Bridge Week 11: VCCCV Spiral, Pronouns & EMT Emergency Call',
      packetTitle: 'Reading Practice: Bridge Week 11',
      standards: 'CCSS L.6-8.1 · L.6-8.4 · RI.6-8.1-4',
      summary: 'Zone 1 VCCCV decoding spiral and pronoun clarity editing paired with EMT Emergency Call comprehension + organizer and Airplane Flight Maze.',
      morphSet: 'morph_s2_z1_vcccv', morphLabel: 'VCCCV Transfer Spiral',
      gramUnit: 'gram_s2_z1_pronoun_case', gramLabel: 'Pronoun Clarity Spiral',
      compId: 'comp_hilo_emt_call', compLabel: 'EMT Emergency Call (Informational)', includeReflect: true,
      mazeId: 'g6_8_airplane_flight', mazeLabel: 'Airplane Flight',
    }),
    makeMsWeeklyPack({
      id: 'oer_ms_t1_w12', track: 'ms_bridge', week: 12, semester: 2,
      title: 'MS Bridge Week 12: Semester 2 Capstone, Clauses & First Race',
      packetTitle: 'Reading Practice: Bridge Week 12',
      standards: 'CCSS L.6-8.1 · L.6-8.4 · RI.6-8.1-4',
      summary: 'Semester 2 Middle School Bridge capstone combining academic endings, clause foundations & paragraph editing, Training for a First Race + organizer, and Fermentation Maze.',
      morphSet: 'morph_s2_z1_endings', morphLabel: 'Academic Endings Capstone',
      gramUnit: 'gram_s2_z1_clause_foundations', gramLabel: 'Clause Foundations Capstone',
      compId: 'comp_hilo_first_race', compLabel: 'First Race (Informational)', includeReflect: true,
      mazeId: 'g6_8_fermentation', mazeLabel: 'Fermentation Helpers',
    }),

    // MS Track 2: Middle School Builder — Semester 2 (Weeks 7-12)
    makeMsWeeklyPack({
      id: 'oer_ms_t2_w7', track: 'ms_builder', week: 7, semester: 2,
      title: 'MS Builder Week 7: Directional Prefixes, Compound-Complex & Teen Sleep',
      packetTitle: 'Reading Practice: Builder Week 7',
      standards: 'CCSS L.6-8.1 · L.6-8.4 · RI.6-8.1-4',
      summary: 'Zone 2 directional prefixes (de-, ex-, pro-, re-), compound-complex sentence balance with clause tagging & paragraph editing, Why Teenagers Need More Sleep + organizer, and Muscles & Bones Maze.',
      morphSet: 'morph_s2_z2_dir_prefixes', morphLabel: 'Directional Prefixes',
      gramUnit: 'gram_s2_z2_compound_complex', gramLabel: 'Compound-Complex Sentences',
      compId: 'comp_ms_teen_sleep', compLabel: 'Why Teenagers Need More Sleep (Info)', includeReflect: false,
      mazeId: 'g6_8_muscles_bones', mazeLabel: 'Muscles & Bones',
    }),
    makeMsWeeklyPack({
      id: 'oer_ms_t2_w8', track: 'ms_builder', week: 8, semester: 2,
      title: 'MS Builder Week 8: Number Prefixes, Colons/Dashes & Vertical Farms',
      packetTitle: 'Reading Practice: Builder Week 8',
      standards: 'CCSS L.6-8.2 · L.6-8.4 · RI.6-8.8-9',
      summary: 'Zone 2 number & scope prefixes (uni-, bi-, multi-, over-, under-), colons, em dashes & parentheticals with paragraph editing, two-passage paired synthesis on indoor vertical farms vs. sunlit soil, and River Canyons Maze.',
      morphSet: 'morph_s2_z2_num_scale', morphLabel: 'Number & Scope Prefixes',
      gramUnit: 'gram_s2_z2_colon_dash', gramLabel: 'Colons, Dashes & Parentheticals',
      compId: 'comp_pair_ms_vertical_farms', compLabel: 'Vertical Farms vs. Soil (Paired Texts)', includeReflect: true,
      mazeId: 'g6_8_river_canyons', mazeLabel: 'River Canyons',
    }),
    makeMsWeeklyPack({
      id: 'oer_ms_t2_w9', track: 'ms_builder', week: 9, semester: 2,
      title: 'MS Builder Week 9: Verb/Noun Suffixes, Participles & Earthquakes',
      packetTitle: 'Reading Practice: Builder Week 9',
      standards: 'CCSS L.6-8.1 · L.6-8.4 · RI.6-8.1-4',
      summary: 'Zone 2 verb- and noun-forming suffixes (-ize, -ify, -ate, -ist, -ism), participial phrases & appositives with clause tagging, How Scientists Measure Earthquakes + organizer, and Electric Motors Maze.',
      morphSet: 'morph_s2_z2_verb_noun_suf', morphLabel: 'Verb & Noun Suffixes',
      gramUnit: 'gram_s2_z2_participial', gramLabel: 'Participial Phrases & Appositives',
      compId: 'comp_ms_measuring_quakes', compLabel: 'Measuring Earthquakes (Info)', includeReflect: true,
      mazeId: 'g6_8_electric_motors', mazeLabel: 'Electric Motors',
    }),
    makeMsWeeklyPack({
      id: 'oer_ms_t2_w10', track: 'ms_builder', week: 10, semester: 2,
      title: 'MS Builder Week 10: Adjective Shifts, Active Voice & Payload Seven',
      packetTitle: 'Reading Practice: Builder Week 10',
      standards: 'CCSS L.6-8.1 · L.6-8.4 · RL.6-8.1-6',
      summary: 'Zone 2 adjective suffixes & base shifts (-ous, -al, -ic, -ary), active voice & concise revision with paragraph editing, Payload Seven literary analysis + plot organizer, and Weather Forecasts Maze.',
      morphSet: 'morph_s2_z2_adj_shifts', morphLabel: 'Adjective Suffixes & Shifts',
      gramUnit: 'gram_s2_z2_active_concise', gramLabel: 'Active Voice & Concise Revision',
      compId: 'comp_lit_ms_weather_balloon', compLabel: 'Payload Seven (Literary)', includeReflect: true,
      mazeId: 'g6_8_weather_forecasts', mazeLabel: 'Weather Forecasts',
    }),
    makeMsWeeklyPack({
      id: 'oer_ms_t2_w11', track: 'ms_builder', week: 11, semester: 2,
      title: 'MS Builder Week 11: Directional Spiral, Clauses & Urban Wilderness',
      packetTitle: 'Reading Practice: Builder Week 11',
      standards: 'CCSS L.6-8.1 · L.6-8.4 · RI.6-8.8-9',
      summary: 'Zone 2 directional prefix spiral and compound-complex editing paired with two-passage paired synthesis on wildlife corridors vs. forest reserves and Fire & Forest Maze.',
      morphSet: 'morph_s2_z2_dir_prefixes', morphLabel: 'Directional Prefix Spiral',
      gramUnit: 'gram_s2_z2_compound_complex', gramLabel: 'Compound-Complex Spiral',
      compId: 'comp_pair_ms_urban_wilderness', compLabel: 'Wildlife Corridors (Paired Texts)', includeReflect: true,
      mazeId: 'g6_8_forest_fire', mazeLabel: 'Fire and the Forest',
    }),
    makeMsWeeklyPack({
      id: 'oer_ms_t2_w12', track: 'ms_builder', week: 12, semester: 2,
      title: 'MS Builder Week 12: Semester 2 Capstone, Voice & School Libraries',
      packetTitle: 'Reading Practice: Builder Week 12',
      standards: 'CCSS L.6-8.1 · L.6-8.4 · RI.6-8.8-9',
      summary: 'Semester 2 Builder capstone combining adjective suffix shifts, concise active paragraph editing, two-passage paired synthesis on print vs. digital school libraries, and Camouflage Maze.',
      morphSet: 'morph_s2_z2_adj_shifts', morphLabel: 'Suffix Shift Capstone',
      gramUnit: 'gram_s2_z2_active_concise', gramLabel: 'Concise Revision Capstone',
      compId: 'comp_pair_ms_school_libraries', compLabel: 'Print vs. Digital Libraries (Paired Texts)', includeReflect: true,
      mazeId: 'g6_8_camouflage', mazeLabel: 'Hiding in Plain Sight',
    }),

    // MS Track 3: Advanced Middle School Reader — Semester 2 (Weeks 7-12)
    makeMsWeeklyPack({
      id: 'oer_ms_t3_w7', track: 'ms_advanced', week: 7, semester: 2,
      title: 'MS Advanced Week 7: Scale Prefixes, Compound-Complex & Vertical Farms',
      packetTitle: 'Reading Practice: Advanced Week 7',
      standards: 'CCSS L.6-8.1 · L.6-8.4 · RI.6-8.8-9',
      summary: 'Zone 2 number & scale prefixes, compound-complex syntax with visual clause tagging & paragraph editing, two-passage paired synthesis on vertical farming with reflection, and Fresh Water Maze.',
      morphSet: 'morph_s2_z2_num_scale', morphLabel: 'Number & Scale Prefixes',
      gramUnit: 'gram_s2_z2_compound_complex', gramLabel: 'Compound-Complex Balance',
      compId: 'comp_pair_ms_vertical_farms', compLabel: 'Vertical Farms vs. Soil (Paired Texts)', includeReflect: true,
      mazeId: 'g6_8_fresh_water', mazeLabel: 'Fresh Water',
    }),
    makeMsWeeklyPack({
      id: 'oer_ms_t3_w8', track: 'ms_advanced', week: 8, semester: 2,
      title: 'MS Advanced Week 8: Verb/Noun Suffixes, Colons/Dashes & Teen Sleep',
      packetTitle: 'Reading Practice: Advanced Week 8',
      standards: 'CCSS L.6-8.2 · L.6-8.4 · RI.6-8.1-6',
      summary: 'Zone 2 verb- and noun-forming suffixes, colons, em dashes & parenthetical punctuation with paragraph editing, Why Teenagers Need More Sleep with reflection, and Muscles & Bones Maze.',
      morphSet: 'morph_s2_z2_verb_noun_suf', morphLabel: 'Verb & Noun Suffixes',
      gramUnit: 'gram_s2_z2_colon_dash', gramLabel: 'Colons, Dashes & Parentheticals',
      compId: 'comp_ms_teen_sleep', compLabel: 'Why Teenagers Need More Sleep (Info)', includeReflect: true,
      mazeId: 'g6_8_muscles_bones', mazeLabel: 'Muscles & Bones',
    }),
    makeMsWeeklyPack({
      id: 'oer_ms_t3_w9', track: 'ms_advanced', week: 9, semester: 2,
      title: 'MS Advanced Week 9: Adjective Shifts, Participles & Urban Wilderness',
      packetTitle: 'Reading Practice: Advanced Week 9',
      standards: 'CCSS L.6-8.1 · L.6-8.4 · RI.6-8.8-9',
      summary: 'Zone 2 adjective base shifts, participial phrases & appositives with clause tagging, two-passage paired synthesis on wildlife corridors vs. forest reserves, and Invasive Species Maze.',
      morphSet: 'morph_s2_z2_adj_shifts', morphLabel: 'Adjective Suffixes & Shifts',
      gramUnit: 'gram_s2_z2_participial', gramLabel: 'Participial Phrases & Appositives',
      compId: 'comp_pair_ms_urban_wilderness', compLabel: 'Wildlife Corridors (Paired Texts)', includeReflect: true,
      mazeId: 'g6_8_invasive_species', mazeLabel: 'Invasive Species',
    }),
    makeMsWeeklyPack({
      id: 'oer_ms_t3_w10', track: 'ms_advanced', week: 10, semester: 2,
      title: 'MS Advanced Week 10: Directional Prefixes, Active Voice & Earthquakes',
      packetTitle: 'Reading Practice: Advanced Week 10',
      standards: 'CCSS L.6-8.1 · L.6-8.4 · RI.6-8.1-6',
      summary: 'Zone 2 directional prefixes, active voice & concise revision with paragraph editing, How Scientists Measure Earthquakes with synthesis reflection, and River Canyons Maze.',
      morphSet: 'morph_s2_z2_dir_prefixes', morphLabel: 'Directional Prefixes',
      gramUnit: 'gram_s2_z2_active_concise', gramLabel: 'Active Voice & Concise Revision',
      compId: 'comp_ms_measuring_quakes', compLabel: 'Measuring Earthquakes (Info)', includeReflect: true,
      mazeId: 'g6_8_river_canyons', mazeLabel: 'River Canyons',
    }),
    makeMsWeeklyPack({
      id: 'oer_ms_t3_w11', track: 'ms_advanced', week: 11, semester: 2,
      title: 'MS Advanced Week 11: Suffix Transfer, Colons/Dashes & Payload Seven',
      packetTitle: 'Reading Practice: Advanced Week 11',
      standards: 'CCSS L.6-8.2 · L.6-8.4 · RL.6-8.1-6',
      summary: 'Zone 2 verb/noun suffix transfer and rhetorical dashes paired with Payload Seven literary narrative + plot organizer and Weather Forecasts Maze.',
      morphSet: 'morph_s2_z2_verb_noun_suf', morphLabel: 'Suffix Family Transfer',
      gramUnit: 'gram_s2_z2_colon_dash', gramLabel: 'Rhetorical Punctuation Spiral',
      compId: 'comp_lit_ms_weather_balloon', compLabel: 'Payload Seven (Literary)', includeReflect: true,
      mazeId: 'g6_8_weather_forecasts', mazeLabel: 'Weather Forecasts',
    }),
    makeMsWeeklyPack({
      id: 'oer_ms_t3_w12', track: 'ms_advanced', week: 12, semester: 2,
      title: 'MS Advanced Week 12: Semester 2 Capstone, Concise Editing & Libraries',
      packetTitle: 'Reading Practice: Advanced Week 12',
      standards: 'CCSS L.6-8.1 · L.6-8.4 · RI.6-8.8-9',
      summary: 'Semester 2 Middle School capstone combining Zone 2 adjective shifts, concise active paragraph editing & clause tagging, two-passage paired synthesis on school libraries, and Paper Making Maze.',
      morphSet: 'morph_s2_z2_adj_shifts', morphLabel: 'Academic Affix Capstone',
      gramUnit: 'gram_s2_z2_active_concise', gramLabel: 'Concise Revision Capstone',
      compId: 'comp_pair_ms_school_libraries', compLabel: 'Print vs. Digital Libraries (Paired Texts)', includeReflect: true,
      mazeId: 'g6_8_paper_making', mazeLabel: 'How Paper Is Made',
    }),
  ];

  // Wave 1 (2026-12-26): Elementary Literacy Pathway (Grades 2-5, 12 structured weekly multi-stage playlists).
  // Kept in ELEM_READING_PACKS so PACKS stays at exact length 67 while packById / buildPackFile / buildElemTrackZip serve all 12 files seamlessly.
  var ELEM_READING_TRACKS = [
    {
      id: 'elem_early_bridge',
      trackNum: 1,
      label: 'Track 1: Early Readers Bridge (Grades 2\u20133)',
      shortLabel: 'Early Readers Bridge',
      summary: 'Weeks 1-6: Inflectional endings, compounds & everyday prefixes, complete sentences, vivid word jobs & compound sentences, Grades 2-3 Guided Comprehension with SWBST/Sequence/Compare-Contrast organizers & RACE/OREO writing, and Grades 2-3 Maze fluency.',
      packIds: ['oer_elem_t1_w1', 'oer_elem_t1_w2', 'oer_elem_t1_w3', 'oer_elem_t1_w4', 'oer_elem_t1_w5', 'oer_elem_t1_w6'],
    },
    {
      id: 'elem_upper_builder',
      trackNum: 2,
      label: 'Track 2: Upper Elementary Builder (Grades 4\u20135)',
      shortLabel: 'Upper Elementary Builder',
      summary: 'Weeks 7-12: Everyday suffixes, VCCV & consonant-le syllables, Because/When/If clauses, dialogue & apostrophes, subject-verb agreement & paragraph editing, Grades 4-5 Guided Comprehension with RACE/OREO/SWBST writing, and Grades 4-5 Maze fluency.',
      packIds: ['oer_elem_t2_w7', 'oer_elem_t2_w8', 'oer_elem_t2_w9', 'oer_elem_t2_w10', 'oer_elem_t2_w11', 'oer_elem_t2_w12'],
    },
  ];

  function makeElemWeeklyPack(cfg) {
    return {
      id: cfg.id,
      title: cfg.title,
      subject: 'Unit Playlist',
      gradeBand: cfg.gradeBand || '3-5',
      elemTrack: cfg.track,
      elemWeek: cfg.week,
      semester: cfg.week >= 7 ? 2 : 1,
      standards: cfg.standards,
      features: ['Practice', 'Print-Ready'],
      summary: cfg.summary,
      makerName: 'Unit Playlists',
      makerHref: 'packets-playlist.html',
      directDownload: true,
      buildKind: 'playlist',
      buildConfig: {
        title: cfg.packetTitle,
        weeklyPackId: cfg.id,
        adaptiveScaffold: true,
        stages: [
          { activity: 'morph_peel', starterId: cfg.morphSet, label: 'Word Study: ' + cfg.morphLabel, wordCount: 6, maxItems: 3 },
          { activity: 'gram_spot', starterId: cfg.gramUnit, label: 'Sentence Craft: ' + cfg.gramLabel, maxItems: 6 },
          { activity: 'comp_passage_item', starterId: cfg.compId, label: 'Reading: ' + cfg.compLabel, includeReflect: true, includeOrganizer: true, maxItems: 5 },
          { activity: 'maze_reading', starterId: cfg.mazeId, label: 'Fluency Maze: ' + cfg.mazeLabel, maxItems: 8 },
        ],
      },
    };
  }

  var ELEM_READING_UNITS = [
    makeElemWeeklyPack({
      id: 'oer_elem_t1_w1', track: 'elem_early_bridge', week: 1, gradeBand: '2-3',
      title: 'Elementary Bridge Week 1: Endings, Complete Sentences & School Pond',
      packetTitle: 'Reading Practice: Early Bridge Week 1',
      standards: 'CCSS RF.2-3.3 · L.2-3.1 · RI.2-3.1-2',
      summary: 'Inflectional endings (-ing/-ed/-es), complete sentences vs. fragments, Busy Pond comprehension with Main Idea Web & RACE writing, and Pond Helpers Maze.',
      morphSet: 'morph_elem_inflections', morphLabel: 'Inflectional Endings',
      gramUnit: 'gram_elem_complete', gramLabel: 'Complete Sentences',
      compId: 'comp_elem23_pond_helpers', compLabel: 'The Busy Pond Behind the School',
      mazeId: 'g2_3_pond_helpers', mazeLabel: 'Busy Pond',
    }),
    makeElemWeeklyPack({
      id: 'oer_elem_t1_w2', track: 'elem_early_bridge', week: 2, gradeBand: '2-3',
      title: 'Elementary Bridge Week 2: Compounds, Vivid Words & Bean Sprouts',
      packetTitle: 'Reading Practice: Early Bridge Week 2',
      standards: 'CCSS RF.2-3.3 · L.2-3.1 · RI.2-3.3',
      summary: 'Compound words, nouns/verbs/adjectives/adverbs, Bean Sprouts comprehension with Sequence Flow organizer, and Garden Pollinators Maze.',
      morphSet: 'morph_elem_compounds', morphLabel: 'Compound Words',
      gramUnit: 'gram_elem_parts_action', gramLabel: 'Word Jobs in Sentences',
      compId: 'comp_elem23_bean_sprouts', compLabel: 'Watching a Bean Seed Grow',
      mazeId: 'g2_3_garden_pollinators', mazeLabel: 'Garden Pollinators',
    }),
    makeElemWeeklyPack({
      id: 'oer_elem_t1_w3', track: 'elem_early_bridge', week: 3, gradeBand: '2-3',
      title: 'Elementary Bridge Week 3: Prefixes, Compound Sentences & Lantern Trail',
      packetTitle: 'Reading Practice: Early Bridge Week 3',
      standards: 'CCSS RF.2-3.3 · L.2-3.1 · RL.2-3.2-3',
      summary: 'Everyday prefixes (un-/re-/pre-/dis-), compound sentences (and/but/so/or), Lantern by Cedar Creek story retell (SWBST), and School Library Maze.',
      morphSet: 'morph_elem_prefixes', morphLabel: 'Everyday Prefixes',
      gramUnit: 'gram_elem_compound', gramLabel: 'Compound Sentences',
      compId: 'comp_elem23_lit_lantern_trail', compLabel: 'The Lantern by Cedar Creek (Story)',
      mazeId: 'g2_3_school_library_map', mazeLabel: 'School Library',
    }),
    makeElemWeeklyPack({
      id: 'oer_elem_t1_w4', track: 'elem_early_bridge', week: 4, gradeBand: '2-3',
      title: 'Elementary Bridge Week 4: Endings, Sentences & Bakery Bread',
      packetTitle: 'Reading Practice: Early Bridge Week 4',
      standards: 'CCSS RF.2-3.3 · L.2-3.2 · RI.2-3.3',
      summary: 'Inflectional endings review, complete sentences, How Bread Is Made with Sequence Flow & RACE writing, and Morning Bakery Maze.',
      morphSet: 'morph_elem_inflections', morphLabel: 'Inflectional Endings',
      gramUnit: 'gram_elem_complete', gramLabel: 'Complete Sentences',
      compId: 'comp_elem23_morning_bakery', compLabel: 'How Bread Is Made at the Bakery',
      mazeId: 'g2_3_morning_bakery', mazeLabel: 'Morning Bakery',
    }),
    makeElemWeeklyPack({
      id: 'oer_elem_t1_w5', track: 'elem_early_bridge', week: 5, gradeBand: '2-3',
      title: 'Elementary Bridge Week 5: Compounds, Word Jobs & Ribbon Tail Kite',
      packetTitle: 'Reading Practice: Early Bridge Week 5',
      standards: 'CCSS RF.2-3.3 · L.2-3.1 · RL.2-3.2',
      summary: 'Compound words, adjectives & adverbs in action, Ribbon Tail Fix story retell (SWBST), and Rain Snails Maze.',
      morphSet: 'morph_elem_compounds', morphLabel: 'Compound Words',
      gramUnit: 'gram_elem_parts_action', gramLabel: 'Word Jobs in Sentences',
      compId: 'comp_elem23_lit_kite_wind', compLabel: 'The Ribbon Tail Fix (Story)',
      mazeId: 'g2_3_rain_snails', mazeLabel: 'Rain Snails',
    }),
    makeElemWeeklyPack({
      id: 'oer_elem_t1_w6', track: 'elem_early_bridge', week: 6, gradeBand: '2-3',
      title: 'Elementary Bridge Week 6: Prefixes, Compound Sentences & Paired Nature',
      packetTitle: 'Reading Practice: Early Bridge Week 6',
      standards: 'CCSS RF.2-3.3 · L.2-3.1 · RI.2-3.9',
      summary: 'Everyday prefixes, compound sentences, Plant Shelf vs. Fish Tank paired texts with Compare & Contrast & OREO writing, and Falling Snow Maze.',
      morphSet: 'morph_elem_prefixes', morphLabel: 'Everyday Prefixes',
      gramUnit: 'gram_elem_compound', gramLabel: 'Compound Sentences',
      compId: 'comp_elem23_pair_pets_garden', compLabel: 'Plant Shelf vs. Fish Tank (Paired)',
      mazeId: 'g2_3_falling_snow', mazeLabel: 'Falling Snow',
    }),
    makeElemWeeklyPack({
      id: 'oer_elem_t2_w7', track: 'elem_upper_builder', week: 7, gradeBand: '4-5',
      title: 'Upper Elementary Week 7: Suffixes, Because/When/If & Monarch Journey',
      packetTitle: 'Reading Practice: Upper Elementary Week 7',
      standards: 'CCSS RF.4-5.3 · L.4-5.1 · RI.4-5.2-3',
      summary: 'Everyday suffixes (-ful/-less/-er/-est/-ly), Because/When/If clauses, Monarch Butterflies with Sequence Flow & RACE writing, and Monarch Journey Maze.',
      morphSet: 'morph_elem_suffixes', morphLabel: 'Everyday Suffixes',
      gramUnit: 'gram_elem_subord', gramLabel: 'Because, When & If Clauses',
      compId: 'comp_elem45_monarch_journey', compLabel: 'Monarch Butterflies Migration',
      mazeId: 'g4_5_monarch_journey', mazeLabel: 'Monarch Journey',
    }),
    makeElemWeeklyPack({
      id: 'oer_elem_t2_w8', track: 'elem_upper_builder', week: 8, gradeBand: '4-5',
      title: 'Upper Elementary Week 8: VCCV Splits, Dialogue & Bridge Design',
      packetTitle: 'Reading Practice: Upper Elementary Week 8',
      standards: 'CCSS RF.4-5.3 · L.4-5.2 · RL.4-5.2-3',
      summary: 'Two-syllable VCCV splits, dialogue quotation marks & apostrophes, Two Arches story retell (SWBST), and Beaver Wetlands Maze.',
      morphSet: 'morph_elem_vccv', morphLabel: 'Elementary VCCV Splits',
      gramUnit: 'gram_elem_dialogue', gramLabel: 'Dialogue & Apostrophes',
      compId: 'comp_elem45_lit_bridge_design', compLabel: 'Two Arches and a Stack of Books (Story)',
      mazeId: 'g4_5_beaver_wetlands', mazeLabel: 'Beaver Wetlands',
    }),
    makeElemWeeklyPack({
      id: 'oer_elem_t2_w9', track: 'elem_upper_builder', week: 9, gradeBand: '4-5',
      title: 'Upper Elementary Week 9: Consonant-le, Agreement & Night Owls',
      packetTitle: 'Reading Practice: Upper Elementary Week 9',
      standards: 'CCSS RF.4-5.3 · L.4-5.1 · RI.4-5.1-2',
      summary: 'Consonant-le syllables, subject-verb agreement & consistent tense, How Owls Hunt with Main Idea Web & RACE writing, and Night Owls Maze.',
      morphSet: 'morph_elem_cle', morphLabel: 'Consonant-le Syllables',
      gramUnit: 'gram_elem_tense_agree', gramLabel: 'Agreement & Verb Tense',
      compId: 'comp_elem45_night_owls', compLabel: 'How Owls Hunt in the Dark',
      mazeId: 'g4_5_night_owls', mazeLabel: 'Night Owls',
    }),
    makeElemWeeklyPack({
      id: 'oer_elem_t2_w10', track: 'elem_upper_builder', week: 10, gradeBand: '4-5',
      title: 'Upper Elementary Week 10: Suffixes, Paragraph Editing & Island Volcanoes',
      packetTitle: 'Reading Practice: Upper Elementary Week 10',
      standards: 'CCSS RF.4-5.3 · L.4-5.2 · RI.4-5.3',
      summary: 'Suffix review, capitalization & paragraph editing, Island Volcanoes with Sequence Flow & RACE writing, and Fossil Clues Maze.',
      morphSet: 'morph_elem_suffixes', morphLabel: 'Everyday Suffixes',
      gramUnit: 'gram_elem_editing_polish', gramLabel: 'Paragraph Editing & Clarity',
      compId: 'comp_elem45_island_volcanoes', compLabel: 'How Volcanoes Build New Islands',
      mazeId: 'g4_5_fossil_clues', mazeLabel: 'Fossil Clues',
    }),
    makeElemWeeklyPack({
      id: 'oer_elem_t2_w11', track: 'elem_upper_builder', week: 11, gradeBand: '4-5',
      title: 'Upper Elementary Week 11: VCCV Splits, Dialogue & Willow Creek Map',
      packetTitle: 'Reading Practice: Upper Elementary Week 11',
      standards: 'CCSS RF.4-5.3 · L.4-5.2 · RL.4-5.2',
      summary: 'VCCV splits, dialogue & apostrophes, Stone Arch Under Willow Creek story retell (SWBST), and Heart Pump Maze.',
      morphSet: 'morph_elem_vccv', morphLabel: 'Elementary VCCV Splits',
      gramUnit: 'gram_elem_dialogue', gramLabel: 'Dialogue & Apostrophes',
      compId: 'comp_elem45_lit_creek_map', compLabel: 'The Stone Arch Under Willow Creek (Story)',
      mazeId: 'g4_5_heart_pump', mazeLabel: 'Heart Pump',
    }),
    makeElemWeeklyPack({
      id: 'oer_elem_t2_w12', track: 'elem_upper_builder', week: 12, gradeBand: '4-5',
      title: 'Upper Elementary Week 12: Consonant-le, Editing & Solar vs. Wind',
      packetTitle: 'Reading Practice: Upper Elementary Week 12',
      standards: 'CCSS RF.4-5.3 · L.4-5.2 · RI.4-5.9',
      summary: 'Consonant-le syllables, paragraph editing & clarity, Solar vs. Wind paired texts with Compare & Contrast & OREO writing, and City Water Maze.',
      morphSet: 'morph_elem_cle', morphLabel: 'Consonant-le Syllables',
      gramUnit: 'gram_elem_editing_polish', gramLabel: 'Paragraph Editing & Clarity',
      compId: 'comp_elem45_pair_solar_wind', compLabel: 'Rooftop Solar vs. Coastal Wind (Paired)',
      mazeId: 'g4_5_city_water', mazeLabel: 'City Water',
    }),
  ];
  var ELEM_READING_PACKS = ELEM_READING_UNITS.slice();

  var MS_READING_PACKS = [HS_READING_PLACEMENT].concat(MS_READING_UNITS);

  // Grades 3-12 Math Expansion: 3-Strand Math Placement Check + Non-Manipulative Math Starter Packs + Structured Math Unit Playlists.
  // Kept in dedicated exports (MATH_PLACEMENT_PACK, MATH_EXPANSION_PACKS, MATH_UNIT_PLAYLISTS, MATH_PATHWAY_PACKS) so PACKS stays at 67.
  var MATH_SECONDARY_GLOSSARY = {
    Integer: { es: 'Entero', ar: '\u0639\u062f\u062f \u0635\u062d\u064a\u062d', fr: 'Entier', zh: '\u6574\u6570', vi: 'S\u1ed1 nguy\u00ean', pt: 'Inteiro' },
    Ratio: { es: 'Raz\u00f3n', ar: '\u0646\u0633\u0628\u0629', fr: 'Rapport', zh: '\u6bd4\u7387', vi: 'T\u1ec9 s\u1ed1', pt: 'Raz\u00e3o' },
    Equation: { es: 'Ecuaci\u00f3n', ar: '\u0645\u0639\u0627\u062f\u0644\u0629', fr: '\u00c9quation', zh: '\u65b9\u7a0b', vi: 'Ph\u01b0\u01a1ng tr\u00ecnh', pt: 'Equa\u00e7\u00e3o' },
    Variable: { es: 'Variable', ar: '\u0645\u062a\u063a\u064a\u0631', fr: 'Variable', zh: '\u53d8\u91cf', vi: 'Bi\u1ebfn s\u1ed1', pt: 'Vari\u00e1vel' },
    Slope: { es: 'Pendiente', ar: '\u0627\u0644\u0645\u064a\u0644', fr: 'Pente', zh: '\u659c\u7387', vi: '\u0110\u1ed9 d\u1ed1c', pt: 'Inclina\u00e7\u00e3o' },
    Percent: { es: 'Porcentaje', ar: '\u0646\u0633\u0628\u0629 \u0645\u0626\u0648\u064a\u0629', fr: 'Pourcentage', zh: '\u767e\u5206\u6bd4', vi: 'Ph\u1ea7n tr\u0103m', pt: 'Porcentagem' },
  };

  var MATH_PLACEMENT_PACK = {
    id: 'oer_math_placement_g612',
    title: 'Grades 6-12 3-Strand Math Practice-Track Check',
    subject: 'Math',
    gradeBand: '6-8',
    mathBand: '6-12',
    mathTrack: 'placement',
    standards: 'Informal 3-strand starting check (not a standardized test)',
    features: ['Check', 'Print-Ready'],
    summary: 'Short 24-item offline check sampling Rational Numbers & Integers (8), Proportions, Expressions & Equations (8), and Linear Relationships, Geometry & Data (8) to suggest an independent Bridge, Builder, or Stretch track for each strand, with an automatic foundational bridge link when Zone 1 needs extra support.',
    makerName: 'Math Practice-Track Check',
    makerHref: 'packets-math-placement.html',
    directDownload: true,
    buildKind: 'math_placement',
    buildConfig: {
      title: '3-Strand Math Practice-Track Check',
    },
  };

  var MATH_EXPANSION_PACKS = [
    // Grades 3-5 Non-Manipulative Math Starter Packs
    {
      id: 'oer_math_multidigit_fracs_g35',
      title: 'Multi-Digit Multiplication & Fraction Strategy Practice',
      subject: 'Math',
      gradeBand: '3-5',
      mathBand: '3-5',
      standards: 'CCSS 4.NBT.B.5 · 4.NF.A.1 · 5.NF.A.1',
      features: ['Practice', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Non-manipulative strategy practice covering partial products, multi-digit regrouping, division with remainders, equivalent fractions, and like-denominator sums with worked models and step hints.',
      makerName: 'Visual Math Lessons',
      makerHref: 'packets-math-routines.html',
      directDownload: true,
      buildKind: 'math_secondary_practice',
      buildConfig: {
        moduleId: 'elem_multidigit_fractions_g35',
        title: 'Multi-Digit & Fraction Strategy Practice',
        homeLanguages: ['es', 'ar'],
      },
    },
    {
      id: 'oer_math_visual_routines_g35',
      title: 'Visual Math Lesson Routines Check-In',
      subject: 'Math',
      gradeBand: '3-5',
      mathBand: '3-5',
      standards: 'CCSS 3.OA · 4.NF · 4.MD · Visual Math Routines',
      features: ['Practice', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Interactive visual-routine questions using ten-frames, area partitions, fraction comparisons, and tape-diagram relationships without requiring full manipulative mats.',
      makerName: 'Visual Math Lessons',
      makerHref: 'packets-math-routines.html',
      directDownload: true,
      buildKind: 'math_secondary_practice',
      buildConfig: {
        moduleId: 'elem_visual_routines_g35',
        activity: 'math_visual_routine',
        title: 'Visual Math Lesson Routines',
        homeLanguages: ['es', 'ar'],
      },
    },
    {
      id: 'oer_math_rehearsal_mul6_g35',
      title: 'Multiplication & Inverse Fact-Family Rehearsal (x6)',
      subject: 'Math',
      gradeBand: '3-5',
      mathBand: '3-5',
      standards: 'CCSS 3.OA.C.7 · Fact-Family Rehearsal',
      features: ['Practice', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Guided fact-family rehearsal pairing multiplication facts with friendly anchor splits (x5 + x1) and immediate offline feedback.',
      makerName: 'Math Fact Practice',
      makerHref: 'packets-math-practice.html',
      directDownload: true,
      buildKind: 'math_practice',
      buildConfig: {
        factSet: 'mul-6',
        mode: 'rehearsal',
        title: 'Multiplication Fact-Family Rehearsal',
        homeLanguages: ['es', 'ar'],
      },
    },
    {
      id: 'oer_math_facts_div4_g35',
      title: 'Division Facts Cover-Copy-Compare (div 4)',
      subject: 'Math',
      gradeBand: '3-5',
      mathBand: '3-5',
      standards: 'CCSS 3.OA.C.7 · Division Fluency',
      features: ['Practice', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Evidence-based Cover-Copy-Compare fluency routine for division by 4, linking quotients to multiplication fact families completely offline.',
      makerName: 'Math Fact Practice',
      makerHref: 'packets-math-practice.html',
      directDownload: true,
      buildKind: 'math_practice',
      buildConfig: {
        factSet: 'div-4',
        mode: 'ccc',
        title: 'Division Facts Practice',
        homeLanguages: ['es', 'ar'],
      },
    },
    {
      id: 'oer_math_check_g4_multidigit',
      title: 'Multi-Digit Computation Check Draft (Grades 3-5)',
      subject: 'Math',
      gradeBand: '3-5',
      mathBand: '3-5',
      standards: 'CCSS 4.NBT.B · Computation Progress Check',
      features: ['Check', 'Print-Ready'],
      summary: 'Ready-to-customize multi-digit computation check sampling addition, subtraction with regrouping, multi-digit multiplication, and division facts.',
      makerName: 'Math Computation Check',
      makerHref: 'packets-check.html',
      directDownload: false,
      handoffReason: 'Opens in Math Computation Check so you can choose timed or untimed settings, generate Forms A-C, and attach your class Sealed QR key.',
      draft: {
        kind: 'math_check',
        title: 'Multi-Digit Computation Check',
        mode: 'probe',
        sampleProblems: [
          { expr: '24 x 6 =', answer: '144' },
          { expr: '135 + 248 =', answer: '383' },
          { expr: '412 - 165 =', answer: '247' },
          { expr: '84 / 7 =', answer: '12' },
          { expr: '32 x 14 =', answer: '448' },
          { expr: '506 - 239 =', answer: '267' },
        ],
      },
    },
    // Grades 6-12 Non-Manipulative Math Starter Packs
    {
      id: 'oer_math_integers_ops_g68',
      title: 'Signed Integers & Order of Operations Practice',
      subject: 'Math',
      gradeBand: '6-8',
      mathBand: '6-8',
      standards: 'CCSS 6.NS.C.6 · 7.NS.A.1-2 · 6.EE.A.1',
      features: ['Practice', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Structured practice with positive and negative integer addition, subtraction, multiplication, division, absolute value, and order of operations with worked models and local read-aloud.',
      makerName: 'Math Practice-Track Check',
      makerHref: 'packets-math-placement.html',
      directDownload: true,
      buildKind: 'math_secondary_practice',
      buildConfig: {
        moduleId: 'ms_integers_order_ops',
        title: 'Signed Integers & Order of Operations',
        homeLanguages: ['es', 'ar'],
      },
    },
    {
      id: 'oer_math_rational_pct_g68',
      title: 'Rational Operations & Benchmark Percents Practice',
      subject: 'Math',
      gradeBand: '6-8',
      mathBand: '6-8',
      standards: 'CCSS 7.NS.A.1-3 · 7.RP.A.3',
      features: ['Practice', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Compute with signed fractions and decimals, convert rational equivalents, and apply benchmark percents, discounts, and markups with step-by-step hints.',
      makerName: 'Math Practice-Track Check',
      makerHref: 'packets-math-placement.html',
      directDownload: true,
      buildKind: 'math_secondary_practice',
      buildConfig: {
        moduleId: 'ms_rational_percents',
        title: 'Rational Operations & Benchmark Percents',
        homeLanguages: ['es', 'ar'],
      },
    },
    {
      id: 'oer_math_ratios_prop_g68',
      title: 'Ratios, Unit Rates & Proportions Practice',
      subject: 'Math',
      gradeBand: '6-8',
      mathBand: '6-8',
      standards: 'CCSS 6.RP.A.2-3 · 7.RP.A.1-2',
      features: ['Practice', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Solve unit-rate comparisons, recipe and map scaling, constant of proportionality tables, and real-world ratio problems offline.',
      makerName: 'Math Practice-Track Check',
      makerHref: 'packets-math-placement.html',
      directDownload: true,
      buildKind: 'math_secondary_practice',
      buildConfig: {
        moduleId: 'ms_ratios_proportions',
        title: 'Ratios, Unit Rates & Proportions',
        homeLanguages: ['es', 'ar'],
      },
    },
    {
      id: 'oer_math_linear_eq_g612',
      title: 'Linear Equations, Distribution & Inequalities Practice',
      subject: 'Math',
      gradeBand: '9-12',
      mathBand: '9-12',
      standards: 'CCSS 7.EE.B.4 · 8.EE.C.7 · HSA-REI.B.3',
      features: ['Practice', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Progressive algebra practice spanning distributive property expansion, one- and two-step equations, variables on both sides, and linear inequalities.',
      makerName: 'Math Practice-Track Check',
      makerHref: 'packets-math-placement.html',
      directDownload: true,
      buildKind: 'math_secondary_practice',
      buildConfig: {
        moduleId: 'ms_linear_equations',
        title: 'Linear Equations & Inequalities',
        homeLanguages: ['es', 'ar'],
      },
    },
    {
      id: 'oer_math_geo_slope_g912',
      title: 'Linear Slope, Geometry & Data Reasoning Practice',
      subject: 'Math',
      gradeBand: '9-12',
      mathBand: '9-12',
      standards: 'CCSS 8.EE.B.5 · 8.F.B.4 · 7.G.B.5-6 · HSS-ID.A',
      features: ['Practice', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Calculate slope and rate of change from tables and coordinates, find area, volume, and supplementary/triangle angles, and interpret mean, median, IQR, and simple probability.',
      makerName: 'Math Practice-Track Check',
      makerHref: 'packets-math-placement.html',
      directDownload: true,
      buildKind: 'math_secondary_practice',
      buildConfig: {
        moduleId: 'ms_geometry_slope_data',
        title: 'Linear Slope, Geometry & Data Reasoning',
        homeLanguages: ['es', 'ar'],
      },
    },
  ];

  var MATH_UNIT_PLAYLISTS = [
    {
      id: 'oer_math_playlist_g35',
      title: 'Grades 3-5 Visual Routines, Multi-Digit & Area Model Unit Playlist',
      subject: 'Unit Playlist',
      gradeBand: '3-5',
      mathBand: '3-5',
      standards: 'CCSS 4.NBT.B.5 · 4.NF.A.1 · Visual Math Unit',
      features: ['Practice', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Four-stage offline math unit combining Visual Math Lesson Routines, Multi-Digit & Fraction Strategy Practice, Partial-Products Area Model, and UDL Reflection.',
      makerName: 'Unit Playlists',
      makerHref: 'packets-playlist.html',
      directDownload: true,
      buildKind: 'playlist',
      buildConfig: {
        arcId: 'arc_math_fluency_routines_g35',
        title: 'Visual Math Routines & Multi-Digit Unit',
        adaptiveScaffold: true,
        homeLanguages: ['es', 'ar'],
      },
    },
    {
      id: 'oer_math_playlist_g68',
      title: 'Grades 6-8 Integers, Ratios & Linear Equations Unit Playlist',
      subject: 'Unit Playlist',
      gradeBand: '6-8',
      mathBand: '6-8',
      standards: 'CCSS 7.NS.A · 7.RP.A · 7.EE.B · Middle Math Unit',
      features: ['Practice', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Four-stage offline secondary math playlist combining Signed Integers, Ratios & Proportions, Linear Equations, and UDL Support Reflection.',
      makerName: 'Unit Playlists',
      makerHref: 'packets-playlist.html',
      directDownload: true,
      buildKind: 'playlist',
      buildConfig: {
        arcId: 'arc_math_rational_algebra_g68',
        title: 'Middle Grades Rational & Algebra Unit',
        adaptiveScaffold: true,
        homeLanguages: ['es', 'ar'],
      },
    },
    {
      id: 'oer_math_playlist_g912',
      title: 'Grades 9-12 Percents, Multi-Step Equations & Slope/Data Unit Playlist',
      subject: 'Unit Playlist',
      gradeBand: '9-12',
      mathBand: '9-12',
      standards: 'CCSS HSA-REI.B · 8.F.B · HSS-ID.A · High School Math Unit',
      features: ['Practice', 'Bilingual Family Kit', 'Print-Ready'],
      summary: 'Four-stage offline high school foundations playlist pairing Rational Percents, Multi-Step Equations & Inequalities, Linear Slope/Geometry/Data, and UDL Reflection.',
      makerName: 'Unit Playlists',
      makerHref: 'packets-playlist.html',
      directDownload: true,
      buildKind: 'playlist',
      buildConfig: {
        arcId: 'arc_math_linear_geo_data_g912',
        title: 'High School Algebra, Slope & Data Unit',
        adaptiveScaffold: true,
        homeLanguages: ['es', 'ar'],
      },
    },
  ];

  var MATH_PATHWAY_PACKS = [MATH_PLACEMENT_PACK].concat(MATH_EXPANSION_PACKS, MATH_UNIT_PLAYLISTS);

  function makeWeeklyMathPack(trackKey, trackLabel, weekNum, title, summary, standards, ratUnitId, algUnitId, geoUnitId) {
    return {
      id: 'oer_math_' + trackKey + '_w' + weekNum,
      title: 'Week ' + weekNum + ' (' + trackLabel + '): ' + title,
      subject: 'Unit Playlist',
      gradeBand: '6-12',
      mathBand: '6-12',
      mathWeeklyTrack: 'math_' + trackKey,
      week: weekNum,
      standards: standards,
      features: ['Practice', 'Bilingual Family Kit', 'Print-Ready'],
      summary: summary,
      makerName: 'Secondary Math Practice Maker',
      makerHref: 'packets-math-secondary.html#track=' + trackKey,
      directDownload: true,
      buildKind: 'playlist',
      buildConfig: {
        title: 'Week ' + weekNum + ' · ' + title,
        adaptiveScaffold: true,
        homeLanguages: ['es', 'ar'],
        stages: [
          { source: 'mathSecondary', activity: 'math_sec_rational', unitId: ratUnitId, label: 'Rational & Integers' },
          { source: 'mathSecondary', activity: 'math_sec_algebra', unitId: algUnitId, label: 'Proportions & Algebra' },
          { source: 'mathSecondary', activity: 'math_sec_geometry', unitId: geoUnitId, label: 'Linear, Geometry & Data' },
          { stageId: 'st_sel_udl_reflect' },
        ],
      },
    };
  }

  var MATH_WEEKLY_SPECS = [
    // Track 1: Foundational Bridge (8 weeks)
    ['bridge', 'Bridge', 1, 'Signed Integers, Unit Rates & Coordinate Plane', 'Build core signed integer sense on an open number line, scale unit rates in ratio tables, and plot coordinate quadrants.', 'CCSS 6.NS.C.6 · 6.RP.A.2 · 6.G.A.3', 'ms_rat_u1', 'ms_alg_u1', 'ms_geo_u1'],
    ['bridge', 'Bridge', 2, 'Integer Multiplication, Proportional k & Angles', 'Connect integer sign rules, constant of proportionality k = y/x, and supplementary or complementary angle pairs.', 'CCSS 7.NS.A.2 · 7.RP.A.2 · 7.G.B.5', 'ms_rat_u2', 'ms_alg_u2', 'ms_geo_u4'],
    ['bridge', 'Bridge', 3, 'Fraction-Decimal Benchmarks, Expressions & Area', 'Convert benchmark fractions/percents, combine like terms, and distinguish area from perimeter.', 'CCSS 6.RP.A.3c · 6.EE.A.2 · 7.G.B.4', 'ms_rat_u3', 'ms_alg_u3', 'ms_geo_u5'],
    ['bridge', 'Bridge', 4, 'Signed Operations, Distributive Box & Coordinates', 'Reinforce integer operations, expand expressions with an area-model box, and compute coordinate distances.', 'CCSS 7.NS.A.1 · 6.EE.A.3 · 6.G.A.3', 'ms_rat_u1', 'ms_alg_u4', 'ms_geo_u1'],
    ['bridge', 'Bridge', 5, 'Unlike Fractions, 2-Step Equations & Slope Triangles', 'Add and subtract unlike fractions, solve 1- and 2-step equations line by line, and measure rise over run.', 'CCSS 7.NS.A.1 · 7.EE.B.4a · 8.EE.B.6', 'ms_rat_u4', 'ms_alg_u5', 'ms_geo_u2'],
    ['bridge', 'Bridge', 6, 'Benchmark Percents, Evaluating & 3D Volume', 'Compute discounts and tax, substitute signed values into expressions, and calculate prism volume and surface area.', 'CCSS 7.RP.A.3 · 6.EE.A.2 · 7.G.B.6', 'ms_rat_u5', 'ms_alg_u3', 'ms_geo_u6'],
    ['bridge', 'Bridge', 7, 'Order of Operations, Equations & Sorting Medians', 'Practice step-by-step order of operations, fluent 2-step equations, and sorting data sets for median and IQR.', 'CCSS 6.EE.A.1 · 7.EE.B.4a · 6.SP.B.5', 'ms_rat_u6', 'ms_alg_u5', 'ms_geo_u8'],
    ['bridge', 'Bridge', 8, 'Bridge Synthesis: Rationals, Distribution & Area', 'Consolidate rational arithmetic, distributive property area boxes, and circle or triangle area applications.', 'CCSS 7.NS.A · 7.EE.A.1 · 7.G.B', 'ms_rat_u4', 'ms_alg_u4', 'ms_geo_u5'],
    // Track 2: Core Builder (8 weeks)
    ['builder', 'Builder', 1, 'Rational Ops, Area-Model Distribution & Slope', 'Operate with signed fractions and decimals, distribute cleanly across both terms, and read rise/run slope triangles.', 'CCSS 7.NS.A · 7.EE.A.1 · 8.EE.B.6', 'ms_rat_u4', 'ms_alg_u4', 'ms_geo_u2'],
    ['builder', 'Builder', 2, 'Percent Change, 2-Step Equations & y = mx + b', 'Apply multi-step percents, solve 2-step equations with inverse operations, and write slope-intercept equations.', 'CCSS 7.RP.A.3 · 7.EE.B.4a · 8.F.B.4', 'ms_rat_u5', 'ms_alg_u5', 'ms_geo_u3'],
    ['builder', 'Builder', 3, 'Order of Operations, Variables Both Sides & Area', 'Avoid left-to-right traps, collect variables on one side, and solve triangle, rectangle, and circle measures.', 'CCSS 6.EE.A.1 · 8.EE.C.7 · 7.G.B.4', 'ms_rat_u6', 'ms_alg_u6', 'ms_geo_u5'],
    ['builder', 'Builder', 4, 'Tax/Discount, Inequality Rays & 3D Geometry', 'Compute percent markups, plot open/closed inequality rays (flipping negative signs), and compute cylinder/prism volume.', 'CCSS 7.RP.A.3 · 7.EE.B.4b · 8.G.C.9', 'ms_rat_u5', 'ms_alg_u7', 'ms_geo_u6'],
    ['builder', 'Builder', 5, 'Exponents, Both-Sides Equations & Pythagorean Theorem', 'Apply integer exponent rules, solve equations with variables on both sides, and find right-triangle side lengths.', 'CCSS 8.EE.A.1 · 8.EE.C.7 · 8.G.B.7', 'ms_rat_u7', 'ms_alg_u6', 'ms_geo_u7'],
    ['builder', 'Builder', 6, 'Grouping Ops, Equation Check & Box-Plot IQR', 'Evaluate nested grouping expressions, verify 2-step solutions by substitution, and interpret dot-plots and box-plots.', 'CCSS 6.EE.A.1 · 7.EE.B.4a · 6.SP.B.5', 'ms_rat_u6', 'ms_alg_u5', 'ms_geo_u8'],
    ['builder', 'Builder', 7, 'Scientific Notation, Negative Inequalities & Lines', 'Work with powers of 10, flip signs on negative inequalities, and connect linear graphs to y = mx + b.', 'CCSS 8.EE.A.3 · 7.EE.B.4b · 8.F.B.4', 'ms_rat_u7', 'ms_alg_u7', 'ms_geo_u3'],
    ['builder', 'Builder', 8, 'Builder Synthesis: Multi-Step Mastery & Systems', 'Synthesize multi-step rational applications, linear systems by substitution, and Pythagorean distance.', 'CCSS 7.NS.A.3 · 8.EE.C.8 · 8.G.B.8', 'ms_rat_u8', 'ms_alg_u8', 'ms_geo_u7'],
    // Track 3: Stretch & Mastery (8 weeks)
    ['stretch', 'Stretch', 1, 'Complex Order of Ops, Both-Sides Equations & y = mx + b', 'Evaluate multi-step expressions, solve equations with variables on both sides, and model linear equations from data.', 'CCSS 7.NS.A.3 · 8.EE.C.7 · 8.F.B.4', 'ms_rat_u6', 'ms_alg_u6', 'ms_geo_u3'],
    ['stretch', 'Stretch', 2, 'Exponent Laws, Inequality Rays & 3D Cylinders/Prisms', 'Simplify integer exponents, graph compound-step inequalities with sign flips, and compute surface area and volume.', 'CCSS 8.EE.A.1 · HSA-REI.B.3 · 8.G.C.9', 'ms_rat_u7', 'ms_alg_u7', 'ms_geo_u6'],
    ['stretch', 'Stretch', 3, 'Multi-Step Rational Apps, Systems & Pythagorean Distance', 'Tackle multi-step rational word problems, solve 2x2 linear systems, and calculate right-triangle hypotenuses and legs.', 'CCSS 7.NS.A.3 · 8.EE.C.8 · 8.G.B.7', 'ms_rat_u8', 'ms_alg_u8', 'ms_geo_u7'],
    ['stretch', 'Stretch', 4, 'Scientific Notation, Both-Sides Equations & IQR Spread', 'Operate with powers of 10, balance variables on both sides, and analyze median, mean, and IQR spread.', 'CCSS 8.EE.A.3 · 8.EE.C.7 · HSS-ID.A', 'ms_rat_u7', 'ms_alg_u6', 'ms_geo_u8'],
    ['stretch', 'Stretch', 5, 'Rational Change, Negative Inequalities & Linear Models', 'Solve compound percent problems, flip inequality signs accurately, and compare linear rates of change.', 'CCSS 7.RP.A.3 · HSA-REI.B.3 · 8.F.B.4', 'ms_rat_u8', 'ms_alg_u7', 'ms_geo_u3'],
    ['stretch', 'Stretch', 6, 'Order of Ops Mastery, Linear Systems & Pythagorean', 'Verify order-of-ops fluency, solve intersection systems cleanly, and solve missing right-triangle legs.', 'CCSS 7.NS.A.3 · 8.EE.C.8 · 8.G.B.7', 'ms_rat_u6', 'ms_alg_u8', 'ms_geo_u7'],
    ['stretch', 'Stretch', 7, 'Multi-Step Rationals, Equations & 3D Applications', 'Connect multi-step rational problem solving, both-sides equations, and 3D volume/surface area.', 'CCSS 7.NS.A.3 · HSA-REI.B.3 · HSG-GMD', 'ms_rat_u8', 'ms_alg_u6', 'ms_geo_u6'],
    ['stretch', 'Stretch', 8, 'Stretch Capstone: Multi-Step, Systems & Data Spread', 'Capstone 3-strand secondary math playlist uniting multi-step rationals, linear systems, and statistical spread.', 'CCSS HSA-REI · HSG-GMD · HSS-ID.A', 'ms_rat_u8', 'ms_alg_u8', 'ms_geo_u8'],
  ];

  var MATH_WEEKLY_UNITS = MATH_WEEKLY_SPECS.map(function (sp) {
    return makeWeeklyMathPack(sp[0], sp[1], sp[2], sp[3], sp[4], sp[5], sp[6], sp[7], sp[8]);
  });

  var MATH_WEEKLY_TRACKS = [
    {
      id: 'math_bridge',
      trackNum: 1,
      zone: 'bridge',
      label: 'Track 1: Foundational Bridge (8 Weeks)',
      shortLabel: 'Math Bridge Track',
      summary: 'Weeks 1-8 across all 3 strands: signed integers on number lines, ratio tables, distributive area boxes, 1- & 2-step equations, coordinate plane, area/angles, and sorting medians with 3-stage adaptive step-down rescue.',
      packIds: ['oer_math_bridge_w1', 'oer_math_bridge_w2', 'oer_math_bridge_w3', 'oer_math_bridge_w4', 'oer_math_bridge_w5', 'oer_math_bridge_w6', 'oer_math_bridge_w7', 'oer_math_bridge_w8'],
    },
    {
      id: 'math_builder',
      trackNum: 2,
      zone: 'builder',
      label: 'Track 2: Core Builder (8 Weeks)',
      shortLabel: 'Math Builder Track',
      summary: 'Weeks 1-8 across all 3 strands: rational operations, percents, order of operations, distributive boxes, 2-step & both-sides equations, inequality rays, rise/run slope, y = mx + b, 3D volume, Pythagorean theorem, and IQR.',
      packIds: ['oer_math_builder_w1', 'oer_math_builder_w2', 'oer_math_builder_w3', 'oer_math_builder_w4', 'oer_math_builder_w5', 'oer_math_builder_w6', 'oer_math_builder_w7', 'oer_math_builder_w8'],
    },
    {
      id: 'math_stretch',
      trackNum: 3,
      zone: 'stretch',
      label: 'Track 3: Stretch & Mastery (8 Weeks)',
      shortLabel: 'Math Stretch Track',
      summary: 'Weeks 1-8 across all 3 strands: exponents and scientific notation, multi-step rational applications, variables on both sides, negative inequalities, 2x2 linear systems, linear models, 3D geometry, Pythagorean theorem, and data spread.',
      packIds: ['oer_math_stretch_w1', 'oer_math_stretch_w2', 'oer_math_stretch_w3', 'oer_math_stretch_w4', 'oer_math_stretch_w5', 'oer_math_stretch_w6', 'oer_math_stretch_w7', 'oer_math_stretch_w8'],
    },
  ];

  var MATH_PATHWAY_TRACKS = [
    {
      id: 'math_g35',
      band: '3-5',
      label: 'Grades 3-5 Math Fluency & Visual Routines Bundle',
      shortLabel: 'Grades 3-5 Math',
      includePlacement: false,
      summary: 'Visual Math Lesson Routines, Multi-Digit & Fraction Strategy Practice, x6 Fact-Family Rehearsal, div-4 Cover-Copy-Compare, and a 4-stage Upper Elementary Math Unit Playlist.',
      packIds: ['oer_math_visual_routines_g35', 'oer_math_multidigit_fracs_g35', 'oer_math_rehearsal_mul6_g35', 'oer_math_facts_div4_g35', 'oer_math_playlist_g35'],
      draftPackIds: ['oer_math_check_g4_multidigit'],
    },
    {
      id: 'math_g68',
      band: '6-8',
      label: 'Grades 6-8 Rational Numbers, Ratios & Pre-Algebra Bundle',
      shortLabel: 'Grades 6-8 Math',
      includePlacement: true,
      summary: 'Starts with the 24-item 3-Strand Math Practice-Track Check, then bundles Signed Integers & Order of Operations, Rational Operations & Percents, Ratios & Proportions, Linear Equations, and the Grades 6-8 Math Unit Playlist.',
      packIds: ['oer_math_integers_ops_g68', 'oer_math_rational_pct_g68', 'oer_math_ratios_prop_g68', 'oer_math_linear_eq_g612', 'oer_math_playlist_g68'],
      draftPackIds: [],
    },
    {
      id: 'math_g912',
      band: '9-12',
      label: 'Grades 9-12 Algebra Foundations, Slope & Data Bundle',
      shortLabel: 'Grades 9-12 Math',
      includePlacement: true,
      summary: 'Starts with the 24-item 3-Strand Math Practice-Track Check, then bundles Rational Percents, Multi-Step Linear Equations & Inequalities, Linear Slope/Geometry/Data Reasoning, and the Grades 9-12 Math Unit Playlist.',
      packIds: ['oer_math_rational_pct_g68', 'oer_math_linear_eq_g612', 'oer_math_geo_slope_g912', 'oer_math_playlist_g912'],
      draftPackIds: [],
    },
  ];

  function clone(v) {
    return JSON.parse(JSON.stringify(v));
  }

  function packById(id) {
    for (var i = 0; i < PACKS.length; i++) {
      if (PACKS[i].id === id) return PACKS[i];
    }
    for (var j = 0; j < HS_READING_PACKS.length; j++) {
      if (HS_READING_PACKS[j].id === id) return HS_READING_PACKS[j];
    }
    for (var k = 0; k < MS_READING_PACKS.length; k++) {
      if (MS_READING_PACKS[k].id === id) return MS_READING_PACKS[k];
    }
    for (var m = 0; m < MATH_PATHWAY_PACKS.length; m++) {
      if (MATH_PATHWAY_PACKS[m].id === id) return MATH_PATHWAY_PACKS[m];
    }
    for (var w = 0; w < MATH_WEEKLY_UNITS.length; w++) {
      if (MATH_WEEKLY_UNITS[w].id === id) return MATH_WEEKLY_UNITS[w];
    }
    for (var e = 0; e < ELEM_READING_PACKS.length; e++) {
      if (ELEM_READING_PACKS[e].id === id) return ELEM_READING_PACKS[e];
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
      morphology: g.morphology || root.AlloPacketMorphology || null,
      comprehension: g.comprehension || root.AlloPacketComprehension || null,
      grammar: g.grammar || root.AlloPacketGrammar || null,
      hsPlacement: g.hsPlacement || root.AlloPacketHsPlacement || null,
      mathPlacement: g.mathPlacement || root.AlloPacketMathPlacement || (typeof require === 'function' ? (function () { try { return require('./packet_math_placement_builder.js'); } catch (_) { return null; } })() : null),
      mathSecondary: g.mathSecondary || root.AlloPacketMathSecondary || (typeof require === 'function' ? (function () { try { return require('./packet_math_secondary_builder.js'); } catch (_) { return null; } })() : null),
      mathRender: g.mathRender || root.AlloPacketMathRender || (typeof require === 'function' ? (function () { try { return require('./packets_math_render.js'); } catch (_) { return null; } })() : null),
      docx: g.docx || root.AlloPacketDocx || (typeof require === 'function' ? (function () { try { return require('./packets_docx.js'); } catch (_) { return null; } })() : null),
      readAloudClips: g.readAloudClips || null,
      playlist: g.playlist || root.AlloPacketPlaylist || (typeof require === 'function' ? (function () { try { return require('./packet_playlist_builder.js'); } catch (_) { return null; } })() : null),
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
    } else if (kind === 'math_secondary_practice') {
      if (deps.stationBilingual && typeof deps.stationBilingual.getMathGlossary === 'function') {
        var secGloss = deps.stationBilingual.getMathGlossary('secondary', Array.isArray(cfg.homeLanguages) ? cfg.homeLanguages : ['es', 'ar']);
        if (secGloss && typeof secGloss === 'object' && Object.keys(secGloss).length) return secGloss;
      }
      return MATH_SECONDARY_GLOSSARY;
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
        deviceVoice: cfg.deviceVoice === true ? true : undefined,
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
    } else if (kind === 'hs_placement') {
      if (!deps.hsPlacement || typeof deps.hsPlacement.buildHtml !== 'function') {
        throw new Error('HS Reading Placement Check builder is not loaded.');
      }
      res = deps.hsPlacement.buildHtml(Object.assign({}, cfg, {
        loader: deps.loader,
        stationBilingual: deps.stationBilingual,
        deviceVoice: cfg.deviceVoice === true ? true : undefined,
      }));
    } else if (kind === 'math_placement') {
      if (!deps.mathPlacement || typeof deps.mathPlacement.buildHtml !== 'function') {
        throw new Error('Math Practice-Track Check builder is not loaded.');
      }
      var mpClips = deps.readAloudClips || (root && root.AlloPacketReadAloudClips && root.AlloPacketReadAloudClips.math_secondary) || undefined;
      res = deps.mathPlacement.buildHtml(Object.assign({}, cfg, {
        loader: deps.loader,
        stationBilingual: deps.stationBilingual,
        mathRender: deps.mathRender || undefined,
        readAloudClips: mpClips,
      }));
    } else if (kind === 'math_secondary_practice') {
      if (!deps.mathPlacement || typeof deps.mathPlacement.buildPracticeHtml !== 'function') {
        throw new Error('Secondary Math Practice builder is not loaded.');
      }
      var mspClips = deps.readAloudClips || (root && root.AlloPacketReadAloudClips && root.AlloPacketReadAloudClips.math_secondary) || undefined;
      res = deps.mathPlacement.buildPracticeHtml(Object.assign({}, cfg, {
        loader: deps.loader,
        bilingualGlossary: isCheckCfg ? undefined : cfg.bilingualGlossary,
        stationBilingual: deps.stationBilingual,
        mathRender: deps.mathRender || undefined,
        readAloudClips: mspClips,
      }));
    } else if (kind === 'math_secondary') {
      if (!deps.mathSecondary || typeof deps.mathSecondary.buildHtml !== 'function') {
        throw new Error('Secondary Math Interactive builder is not loaded.');
      }
      var msClips = deps.readAloudClips || (root && root.AlloPacketReadAloudClips && root.AlloPacketReadAloudClips.math_secondary) || undefined;
      res = deps.mathSecondary.buildHtml(Object.assign({}, cfg, {
        loader: deps.loader,
        bilingualGlossary: isCheckCfg ? undefined : cfg.bilingualGlossary,
        stationBilingual: deps.stationBilingual,
        mathRender: deps.mathRender || undefined,
        readAloudClips: msClips,
      }));
    } else if (kind === 'playlist') {
      if (!deps.playlist) throw new Error('Unit Playlist builder is not loaded.');
      var plClips = deps.readAloudClips || undefined;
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
          morphology: deps.morphology,
          comprehension: deps.comprehension,
          grammar: deps.grammar,
          mathPlacement: deps.mathPlacement,
          mathSecondary: deps.mathSecondary,
        },
        stationBilingual: deps.stationBilingual,
        mathRender: deps.mathRender || undefined,
        readAloudClips: plClips,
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
      lesson: res && res.lesson ? res.lesson : undefined,
      stages: res && res.stages ? res.stages : undefined,
    };
  }

  function hsTrackById(trackId) {
    var key = String(trackId || '').trim().toLowerCase();
    for (var i = 0; i < HS_READING_TRACKS.length; i++) {
      if (HS_READING_TRACKS[i].id === key) return HS_READING_TRACKS[i];
    }
    return null;
  }

  function buildHsTrackStartHere(track, fileList, semester) {
    var sem = Number(semester) === 2 ? 2 : 1;
    var wkRange = sem === 2 ? '07 through 12' : '01 through 06';
    var semLabel = sem === 2 ? 'Semester 2 (Weeks 7-12)' : 'Semester 1 (Weeks 1-6)';
    var lines = [
      'AlloFlow Packets - Self-Paced High School Reading Routine (' + semLabel + ')',
      '=========================================================================',
      '',
      'Selected Track: ' + track.label + ' - ' + semLabel,
      track.summary,
      '',
      'IMPORTANT NOTE (Informal Practice):',
      '- These files are free, offline practice and informal progress checks.',
      '- They are NOT a standardized test, diagnostic tool, or school-grade placement exam.',
      '- Zero AI, zero accounts, zero cookies, and zero internet connections inside every file.',
      '',
      'HOW TO RUN YOUR WEEKLY ROUTINE (3 to 4 sessions per week, 15-20 minutes each):',
      '1. Try 00-HS-Reading-Placement-Check.html if your teacher chooses it. Take the time you need.',
      '   This folder has Form ' + (sem === 2 ? 'B' : 'A') + '. If you have seen it, tell your teacher and ask for fresh work.',
      '   Ask your teacher to check a different example in each strand before choosing practice.',
      '   - Word Study (multisyllabic decoding & morphology)',
      '   - Grammar & Academic Syntax',
      '   - Guided Reading Comprehension',
      '   Note: If the summary card recommends a quick decoding check, visit packets-cat.html',
      '   (Word Reading Check) or ask a teacher/tutor to check foundational phonics patterns first.',
      '2. Work through one Weekly Packet per week (' + wkRange + ' below).',
      '   Each weekly HTML file contains 4 stages in one offline player:',
      '   Stage 1: Word Study & Morphology (peel word parts, build meanings, sort syllables)',
      '   Stage 2: Grammar & Academic Syntax (spot clauses, build sentences, paragraph editing & clause tagging)',
      '   Stage 3: Guided Reading Comprehension (numbered paragraphs, click-a-sentence evidence, graphic organizers)',
      '   Stage 4 uses context to choose words. For oral fluency, read new text to a listener.',
      '3. Save your results file (.csv) at the end of each week using "Save my work".',
      '   Give the file to your teacher. Confirm they received it. If you have the full site,',
      '   open your own saved CSV files on packets-my-progress.html ("My Reading Progress")',
      '   to view your own 3-strand progress bars, weekly goal ring, and next steps locally, or on',
      '   packets-results.html ("Add up results") to share progress with a teacher or family.',
      '4. Choose next steps with a teacher. A practice score alone cannot move you to another track.',
      '   - Use Read Aloud, examples and hints during practice. Tell your teacher which helped.',
      '   - Explain a new example without clues. Try a different one on a later day.',
      '   - You can work on different skills at different levels. A teacher can make a mixed plan',
      '     in Teacher reading plans. On the full Packets site, open packets-reading-plan.html.',
      '   - Without the site, ask a teacher to choose a new word, sentence or short text on paper.',
      '',
      'FILES INCLUDED IN THIS 6-WEEK BUNDLE (' + semLabel + '):',
    ];
    (fileList || []).forEach(function (entry, idx) {
      lines.push((idx + 1) + '. ' + entry.fileName + ' - ' + entry.title);
    });
    lines.push('');
    lines.push('Tip: Open any .html file directly in Chrome, Edge, Safari, or Firefox (no Wi-Fi needed).');
    lines.push('If the device cannot open the activity, ask your teacher for an accessible copy or paper.');
    return lines.join('\r\n') + '\r\n';
  }

  function buildHsTrackZip(trackId, zipApi, depsInput, opts) {
    var track = hsTrackById(trackId);
    if (!track) throw new Error('Unknown High School Reading track: ' + trackId);
    var zApi = zipApi || root.AlloPacketZip || null;
    if (!zApi || typeof zApi.create !== 'function') {
      throw new Error('ZIP bundler (AlloPacketZip) is not loaded.');
    }
    var sem = (opts && Number(opts.semester) === 2) ? 2 : 1;
    var unitIds = sem === 2
      ? (Array.isArray(track.sem2PackIds) ? track.sem2PackIds : track.packIds.slice(6, 12))
      : (Array.isArray(track.sem1PackIds) ? track.sem1PackIds : track.packIds.slice(0, 6));
    var weekOffset = sem === 2 ? 7 : 1;

    var zip = zApi.create();
    var fileList = [];

    var placeBuilt = buildPackFile(Object.assign({}, HS_READING_PLACEMENT, {
      buildConfig: Object.assign({}, HS_READING_PLACEMENT.buildConfig, { placementForm: sem === 2 ? 'B' : 'A' })
    }), depsInput);
    var placeName = '00-HS-Reading-Placement-Check.html';
    zip.add(placeName, placeBuilt.html);
    fileList.push({ fileName: placeName, packId: HS_READING_PLACEMENT.id, title: HS_READING_PLACEMENT.title });

    unitIds.forEach(function (pid, idx) {
      var pack = packById(pid);
      if (!pack) throw new Error('Missing HS Reading unit pack: ' + pid);
      var built = buildPackFile(pack, depsInput);
      var num = idx + weekOffset;
      var prefix = (num < 10 ? '0' : '') + num + '-Week-' + num + '-';
      var slug = pack.id.replace(/^oer_hs_/, '').replace(/_/g, '-');
      var fileName = prefix + slug + '.html';
      zip.add(fileName, built.html);
      fileList.push({ fileName: fileName, packId: pack.id, title: pack.title });
    });

    var startHere = buildHsTrackStartHere(track, fileList, sem);
    zip.add('START_HERE.txt', startHere);
    var parts = zip.finish();
    var zipSuffix = sem === 2 ? '-sem2-weeks-7-12.zip' : '-6-weeks.zip';
    return {
      track: track,
      semester: sem,
      zipName: 'alloflow-hs-reading-track-' + track.trackNum + '-' + track.id + zipSuffix,
      parts: parts,
      bytes: zip.bytes,
      files: fileList,
      startHere: startHere,
    };
  }

  function elemTrackById(trackId) {
    var key = String(trackId || '').trim().toLowerCase();
    for (var i = 0; i < ELEM_READING_TRACKS.length; i++) {
      if (ELEM_READING_TRACKS[i].id === key) return ELEM_READING_TRACKS[i];
    }
    return null;
  }

  function buildElemTrackZip(trackId, zipApi, depsInput) {
    var track = elemTrackById(trackId);
    if (!track) throw new Error('Unknown Elementary Reading track: ' + trackId);
    var zApi = zipApi || root.AlloPacketZip || null;
    if (!zApi || typeof zApi.create !== 'function') {
      throw new Error('ZIP bundler (AlloPacketZip) is not loaded.');
    }
    var zip = zApi.create();
    var fileList = [];
    (track.packIds || []).forEach(function (pid, idx) {
      var pack = packById(pid);
      if (!pack) throw new Error('Missing Elementary Reading unit pack: ' + pid);
      var built = buildPackFile(pack, depsInput);
      var num = String(pack.elemWeek || (idx + 1));
      if (num.length < 2) num = '0' + num;
      var fname = num + '-' + (built.fileName || (pid + '.html'));
      zip.add(fname, built.html);
      fileList.push({ fileName: fname, packId: pid, title: pack.title });
    });
    var readme = [
      'AlloFlow Packets - Elementary Literacy Pathway (' + track.label + ')',
      '========================================================================',
      '',
      track.summary,
      '',
      'Runs without AI. No accounts. Every HTML file works offline in Chrome, Edge, or Safari.',
      '',
      'INCLUDED WEEKLY PACKETS:',
    ].concat(fileList.map(function (f, i) { return (i + 1) + '. ' + f.fileName + ' - ' + f.title; })).join('\r\n') + '\r\n';
    zip.add('00-START-HERE.txt', readme);
    var parts = zip.finish();
    return {
      zipName: 'alloflow-elem-reading-' + track.id + '.zip',
      parts: parts,
      bytes: zip.bytes,
      files: fileList,
      startHere: readme,
    };
  }

  function msTrackById(trackId) {
    var key = String(trackId || '').trim().toLowerCase();
    for (var i = 0; i < MS_READING_TRACKS.length; i++) {
      if (MS_READING_TRACKS[i].id === key) return MS_READING_TRACKS[i];
    }
    return null;
  }

  function buildMsTrackStartHere(track, fileList, semester) {
    var sem = Number(semester) === 2 ? 2 : 1;
    var wkRange = sem === 2 ? '07 through 12' : '01 through 06';
    var semLabel = sem === 2 ? 'Semester 2 (Weeks 7-12)' : 'Semester 1 (Weeks 1-6)';
    var lines = [
      'AlloFlow Packets - Self-Paced Middle School Reading Routine (Grades 6-8, ' + semLabel + ')',
      '==========================================================================================',
      '',
      'Selected Track: ' + track.label + ' - ' + semLabel,
      track.summary,
      '',
      'IMPORTANT NOTE (Informal Practice):',
      '- These files are free, offline practice and informal progress checks.',
      '- They are NOT a standardized test, diagnostic tool, or school-grade placement exam.',
      '- Zero AI, zero accounts, zero cookies, and zero internet connections inside every file.',
      '',
      'HOW TO RUN YOUR WEEKLY ROUTINE (3 to 4 sessions per week, 15-20 minutes each):',
      '1. Try 00-Reading-Placement-Check.html if your teacher chooses it. Take the time you need.',
      '   This folder has Form ' + (sem === 2 ? 'B' : 'A') + '. If you have seen it, tell your teacher and ask for fresh work.',
      '   Ask your teacher to check a different example in each strand before choosing practice.',
      '   - Word Study (multisyllabic decoding & morphology)',
      '   - Grammar & Academic Syntax',
      '   - Guided Reading Comprehension',
      '   Note: If the summary card recommends a quick decoding check, visit packets-cat.html',
      '   (Word Reading Check) or ask a teacher/tutor to check foundational phonics patterns first.',
      '2. Work through one Weekly Packet per week (' + wkRange + ' below).',
      '   Each weekly HTML file contains 4 stages in one offline player:',
      '   Stage 1: Word Study & Morphology (peel word parts, build meanings, sort syllables)',
      '   Stage 2: Grammar & Academic Syntax (spot clauses, build sentences, paragraph editing & clause tagging)',
      '   Stage 3: Guided Reading Comprehension (numbered paragraphs, click-a-sentence evidence, graphic organizers)',
      '   Stage 4 uses context to choose words. For oral fluency, read new text to a listener.',
      '3. Save your results file (.csv) at the end of each week using "Save my work".',
      '   Give the file to your teacher. Confirm they received it. If you have the full site,',
      '   open your own saved CSV files on packets-my-progress.html ("My Reading Progress")',
      '   to view your own 3-strand progress bars, weekly goal ring, and next steps locally, or on',
      '   packets-results.html ("Add up results") to share progress with a teacher or family.',
      '4. Choose next steps with a teacher. A practice score alone cannot move you to another track.',
      '   - Use Read Aloud, examples and hints during practice. Tell your teacher which helped.',
      '   - Explain a new example without clues. Try a different one on a later day.',
      '   - You can work on different skills at different levels. A teacher can make a mixed plan',
      '     in Teacher reading plans. On the full Packets site, open packets-reading-plan.html.',
      '   - Without the site, ask a teacher to choose a new word, sentence or short text on paper.',
      '',
      'FILES INCLUDED IN THIS 6-WEEK BUNDLE (' + semLabel + '):',
    ];
    (fileList || []).forEach(function (entry, idx) {
      lines.push((idx + 1) + '. ' + entry.fileName + ' - ' + entry.title);
    });
    lines.push('');
    lines.push('Tip: Open any .html file directly in Chrome, Edge, Safari, or Firefox (no Wi-Fi needed).');
    lines.push('If the device cannot open the activity, ask your teacher for an accessible copy or paper.');
    return lines.join('\r\n') + '\r\n';
  }

  function buildMsTrackZip(trackId, zipApi, depsInput, opts) {
    var track = msTrackById(trackId);
    if (!track) throw new Error('Unknown Middle School Reading track: ' + trackId);
    var zApi = zipApi || root.AlloPacketZip || null;
    if (!zApi || typeof zApi.create !== 'function') {
      throw new Error('ZIP bundler (AlloPacketZip) is not loaded.');
    }
    var sem = (opts && Number(opts.semester) === 2) ? 2 : 1;
    var unitIds = sem === 2
      ? (Array.isArray(track.sem2PackIds) ? track.sem2PackIds : track.packIds.slice(6, 12))
      : (Array.isArray(track.sem1PackIds) ? track.sem1PackIds : track.packIds.slice(0, 6));
    var weekOffset = sem === 2 ? 7 : 1;

    var zip = zApi.create();
    var fileList = [];

    var placeBuilt = buildPackFile(Object.assign({}, HS_READING_PLACEMENT, {
      buildConfig: Object.assign({}, HS_READING_PLACEMENT.buildConfig, { placementForm: sem === 2 ? 'B' : 'A' })
    }), depsInput);
    var placeName = '00-Reading-Placement-Check.html';
    zip.add(placeName, placeBuilt.html);
    fileList.push({ fileName: placeName, packId: HS_READING_PLACEMENT.id, title: HS_READING_PLACEMENT.title });

    unitIds.forEach(function (pid, idx) {
      var pack = packById(pid);
      if (!pack) throw new Error('Missing MS Reading unit pack: ' + pid);
      var built = buildPackFile(pack, depsInput);
      var num = idx + weekOffset;
      var prefix = (num < 10 ? '0' : '') + num + '-Week-' + num + '-';
      var slug = pack.id.replace(/^oer_ms_/, '').replace(/_/g, '-');
      var fileName = prefix + slug + '.html';
      zip.add(fileName, built.html);
      fileList.push({ fileName: fileName, packId: pack.id, title: pack.title });
    });

    var startHere = buildMsTrackStartHere(track, fileList, sem);
    zip.add('START_HERE.txt', startHere);
    var parts = zip.finish();
    var zipSuffix = sem === 2 ? '-sem2-weeks-7-12.zip' : '-6-weeks.zip';
    return {
      track: track,
      semester: sem,
      zipName: 'alloflow-ms-reading-track-' + track.trackNum + '-' + track.id.replace(/^ms_/, '') + zipSuffix,
      parts: parts,
      bytes: zip.bytes,
      files: fileList,
      startHere: startHere,
    };
  }

  function mathTrackById(trackId) {
    var key = String(trackId || '').trim().toLowerCase();
    for (var i = 0; i < MATH_PATHWAY_TRACKS.length; i++) {
      if (MATH_PATHWAY_TRACKS[i].id === key) return MATH_PATHWAY_TRACKS[i];
    }
    return null;
  }

  function buildMathTrackStartHere(track, fileList) {
    var lines = [
      'AlloFlow Packets - Self-Paced Math Routine (' + track.label + ')',
      '==================================================================',
      '',
      track.summary,
      '',
      'IMPORTANT NOTE (Informal Practice):',
      '- These files are free, offline practice and informal progress checks.',
      '- They are NOT a standardized test, diagnostic tool, or school grade.',
      '- Zero AI, zero accounts, zero cookies, and zero internet connections inside every file.',
      '',
      'HOW TO RUN THIS MATH ROUTINE (3 to 4 sessions per week, 15-20 minutes each):',
      track.includePlacement
        ? '1. Start with 00-Math-Placement-Check.html (about 10-12 minutes) to see independent Bridge, Builder, or Stretch starting points across Rational Numbers & Integers, Proportions & Algebra, and Linear/Geometry/Data.'
        : '1. Start with Visual Math Lesson Routines to build number sense and visual models before moving to strategy practice.',
      '2. Work through the strategy practice packets and the multi-stage Math Unit Playlist at your own pace.',
      '3. Save your results file (.csv) at the end of each session using "Save my work".',
      '4. Drop your saved CSV files on packets-my-progress.html ("My Learning Progress") to view your Reading & Math strand growth sparklines and printable study plan, or on packets-results.html ("Add up results") to share with a teacher or family.',
      '',
      'FILES INCLUDED IN THIS BUNDLE:',
    ];
    (fileList || []).forEach(function (entry, idx) {
      lines.push((idx + 1) + '. ' + entry.fileName + ' - ' + entry.title);
    });
    lines.push('');
    lines.push('Tip: Open any .html file directly in Chrome, Edge, Safari, or Firefox (no Wi-Fi needed).');
    return lines.join('\r\n') + '\r\n';
  }

  function buildMathTrackZip(trackId, zipApi, depsInput) {
    var track = mathTrackById(trackId);
    if (!track) throw new Error('Unknown Math track: ' + trackId);
    var zApi = zipApi || root.AlloPacketZip || null;
    if (!zApi || typeof zApi.create !== 'function') {
      throw new Error('ZIP bundler (AlloPacketZip) is not loaded.');
    }
    var zip = zApi.create();
    var fileList = [];

    if (track.includePlacement) {
      var plBuilt = buildPackFile(MATH_PLACEMENT_PACK, depsInput);
      var plName = '00-Math-Placement-Check.html';
      zip.add(plName, plBuilt.html);
      fileList.push({ fileName: plName, packId: MATH_PLACEMENT_PACK.id, title: MATH_PLACEMENT_PACK.title });
    }

    (track.packIds || []).forEach(function (pid, idx) {
      var pack = packById(pid);
      if (!pack || !pack.directDownload) return;
      var built = buildPackFile(pack, depsInput);
      var n = idx + 1;
      var prefix = (n < 10 ? '0' : '') + n + '-';
      var slug = pack.id.replace(/^oer_math_/, '').replace(/_/g, '-');
      var fileName = prefix + slug + '.html';
      zip.add(fileName, built.html);
      fileList.push({ fileName: fileName, packId: pack.id, title: pack.title });
    });

    var startHere = buildMathTrackStartHere(track, fileList);
    zip.add('START_HERE.txt', startHere);
    var parts = zip.finish();
    return {
      track: track,
      zipName: 'alloflow-math-pathway-' + track.band.replace(/[^0-9]+/g, '-') + '.zip',
      parts: parts,
      bytes: zip.bytes,
      files: fileList,
      startHere: startHere,
    };
  }

  function mathWeeklyTrackById(trackId) {
    var key = String(trackId || '').trim().toLowerCase();
    for (var i = 0; i < MATH_WEEKLY_TRACKS.length; i++) {
      if (MATH_WEEKLY_TRACKS[i].id === key || MATH_WEEKLY_TRACKS[i].zone === key) return MATH_WEEKLY_TRACKS[i];
    }
    return null;
  }

  function escPacingHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function buildMathWeeklyPacingGuideHtml(trackOrId, opts) {
    var track = (typeof trackOrId === 'string') ? mathWeeklyTrackById(trackOrId) : trackOrId;
    if (!track) throw new Error('Unknown Secondary Math Weekly track: ' + trackOrId);
    var o = opts && typeof opts === 'object' ? opts : {};
    var deps = resolveDeps(o);
    var includeDocx = o.includeDocx !== false;
    var pageSize = String(o.pageSize || 'letter').toLowerCase() === 'a4' ? 'A4' : 'letter';
    var fontCss = String(o.fontCss || 'Arial, Helvetica, sans-serif');
    var unitTitleFor = function (uid) {
      if (!uid) return '';
      if (deps.mathSecondary && typeof deps.mathSecondary.unitById === 'function') {
        var u = deps.mathSecondary.unitById(uid);
        if (u && u.title) return u.title;
      }
      return uid;
    };
    var rows = (track.packIds || []).map(function (pid, idx) {
      var pack = packById(pid);
      if (!pack) return '';
      var wk = idx + 1;
      var stages = (pack.buildConfig && Array.isArray(pack.buildConfig.stages)) ? pack.buildConfig.stages : [];
      var strandList = stages.filter(function (st) { return st && st.source === 'mathSecondary'; }).map(function (st) {
        return '<li><strong>' + escPacingHtml(st.label || 'Math') + ':</strong> ' + escPacingHtml(unitTitleFor(st.unitId)) + '</li>';
      }).join('');
      var htmlName = '0' + wk + '-Week-' + wk + '-' + track.zone + '.html';
      var docxName = '0' + wk + '-Week-' + wk + '-' + track.zone + '-Handout.docx';
      var focusTitle = String(pack.title || '').replace(/^Week\s+\d+\s*\([^)]*\):\s*/i, '');
      return '<tr>'
        + '<td class="wk-col"><strong>Week ' + wk + '</strong></td>'
        + '<td><div class="wk-focus">' + escPacingHtml(focusTitle) + '</div>'
        + (pack.standards ? ('<div class="wk-std">' + escPacingHtml(pack.standards) + '</div>') : '')
        + (strandList ? ('<ul class="wk-strands">' + strandList + '</ul>') : '')
        + '</td>'
        + '<td class="files-col"><div><code>' + escPacingHtml(htmlName) + '</code></div>'
        + (includeDocx ? ('<div><code>' + escPacingHtml(docxName) + '</code></div>') : '')
        + '</td>'
        + '<td class="chk-col"><span class="chk">&#9744; Digital</span><span class="chk">&#9744; Handout</span><span class="chk">&#9744; CSV saved</span></td>'
        + '</tr>';
    }).filter(Boolean).join('\n');

    var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'";
    var css = [
      '@page { size: ' + pageSize + ' landscape; margin: 12mm; }',
      '* { box-sizing: border-box; }',
      'body { margin: 0; padding: 14px 18px; font-family: ' + fontCss + '; color: #111111; background: #ffffff; line-height: 1.4; font-size: 13px; }',
      'h1 { margin: 0 0 4px; font-size: 1.35rem; }',
      '.sub { margin: 0 0 8px; color: #333333; }',
      '.meta { display: flex; flex-wrap: wrap; gap: 10px 24px; border-bottom: 2px solid #111111; padding-bottom: 8px; margin-bottom: 10px; font-size: 0.92em; }',
      '.calm-note { margin: 0 0 12px; padding: 8px 10px; border: 1.5px solid #222222; border-left: 4px solid #111111; background: #f8f8f8; font-size: 0.92em; }',
      '.step0 { margin: 0 0 12px; padding: 8px 10px; border: 1px solid #444444; background: #ffffff; font-size: 0.92em; }',
      'table { width: 100%; border-collapse: collapse; margin-bottom: 10px; }',
      'th, td { border: 1px solid #222222; padding: 6px 8px; text-align: left; vertical-align: top; }',
      'th { background: #efefef; font-weight: 700; }',
      'tr { break-inside: avoid; }',
      '.wk-col { width: 8%; white-space: nowrap; }',
      '.wk-focus { font-weight: 700; margin-bottom: 2px; }',
      '.wk-std { font-size: 0.85em; color: #444444; margin-bottom: 3px; }',
      '.wk-strands { margin: 2px 0 0; padding-left: 16px; font-size: 0.88em; }',
      '.wk-strands li { margin: 1px 0; }',
      '.files-col { width: 25%; font-size: 0.86em; }',
      '.files-col code { font-family: Consolas, Menlo, monospace; font-size: 0.92em; }',
      '.chk-col { width: 17%; }',
      '.chk { display: block; margin: 2px 0; font-size: 0.88em; }',
      '.foot { margin-top: 8px; font-size: 0.85em; color: #333333; }',
      '@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; } }',
      '@media (forced-colors: active) { body, .meta, .calm-note, .step0, table, th, td { background: Canvas; color: CanvasText; border-color: CanvasText; } }',
      '@media print { body { padding: 0; } }',
    ].join('\n');

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
      + '<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n'
      + '<meta name="referrer" content="no-referrer">\n'
      + '<title>8-Week Pacing Guide \u2014 ' + escPacingHtml(track.label) + '</title>\n'
      + '<style>\n' + css + '\n</style>\n</head>\n<body>\n'
      + '<main data-math-weekly-pacing-guide="' + escPacingHtml(track.id) + '">\n'
      + '<h1>8-Week Math Pacing Guide \u2014 ' + escPacingHtml(track.label) + '</h1>\n'
      + '<p class="sub">' + escPacingHtml(track.summary) + '</p>\n'
      + '<div class="meta"><span><strong>Student code name:</strong> ________________________</span><span><strong>Start date:</strong> _______________</span><span><strong>Track:</strong> ' + escPacingHtml(track.shortLabel) + '</span></div>\n'
      + '<p class="calm-note"><strong>Calm self-paced practice note:</strong> Informal practice and self-paced checks only (not a standardized exam or school grade). Every file runs offline with zero AI, zero accounts, and zero internet connections. Work steadily, use the 3-stage worked models whenever helpful, and save your CSV at the end of each week.</p>\n'
      + '<p class="step0"><strong>Week 0 Starting Check:</strong> <code>00-Math-Placement-Check.html</code> (~10\u201312 min across Rational Numbers, Proportions &amp; Algebra, and Linear, Geometry &amp; Data) &nbsp; &#9744; Completed &nbsp; &#9744; CSV saved</p>\n'
      + '<table aria-label="Weekly 3-strand starter pack schedule"><thead><tr><th scope="col">Week</th><th scope="col">Focus &amp; 3-Strand Units</th><th scope="col">Files in Bundle</th><th scope="col">Progress</th></tr></thead><tbody>\n'
      + rows + '\n</tbody></table>\n'
      + '<p class="foot">AlloFlow Packets \u00b7 Calm printable 8-week pacing guide \u00b7 Drop weekly CSVs onto <code>packets-my-progress.html</code> or <code>packets-results.html</code> \u00b7 Zero scripts, zero AI, offline.</p>\n'
      + '</main>\n</body>\n</html>\n';
  }

  function buildMathWeeklyHandoutDocxModel(pack, weekNum, track, builtWeek, deps, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var plApi = deps && deps.playlist;
    var biLang = String(o.bilingualLang || (Array.isArray(o.homeLanguages) && o.homeLanguages[0]) || '').trim().toLowerCase();
    var homeLangs = biLang ? [biLang] : (Array.isArray(o.homeLanguages) && o.homeLanguages.length ? o.homeLanguages.slice() : []);
    var title = 'Week ' + weekNum + ' (' + track.shortLabel + '): ' + String(pack.title || '').replace(/^Week\s+\d+\s*\([^)]*\):\s*/i, '');
    var subtitle = (pack.standards ? (pack.standards + ' \u00b7 ') : '') + 'Weekly 3-Strand Companion Handout & Teacher Answer Key';
    if (plApi && typeof plApi.buildMathCompanionDocxModel === 'function' && builtWeek && builtWeek.lesson) {
      return plApi.buildMathCompanionDocxModel(builtWeek, {
        title: title,
        subtitle: subtitle,
        mode: 'practice',
        bilingualLang: biLang,
        homeLanguages: homeLangs,
        stationBilingual: deps.stationBilingual || null,
        fontFamily: o.fontFamily || undefined,
        pageSize: o.pageSize || undefined,
        answerKeyOn: true,
      });
    }
    return null;
  }

  function buildMathWeeklyStartHere(track, fileList, hasDocx, hasAudio) {
    return [
      'AlloFlow Packets - Grades 6-12 Weekly 3-Strand Math Routine (' + track.label + ')',
      '=================================================================================',
      '',
      track.summary,
      '',
      'IMPORTANT NOTE (Informal Practice):',
      '- Informal practice and self-paced checks only (not a standardized test or school grade).',
      '- Zero AI, zero accounts, zero cookies, and zero internet connections inside every file.',
      hasAudio ? '- Pre-recorded spoken-math read-aloud audio clips are embedded inside the offline HTML files (with local device speech fallback).' : '- Spoken-math read-aloud uses on-device local speech when pressed.',
      '',
      'HOW TO USE THIS 8-WEEK BUNDLE:',
      '1. Print or open 00-8-Week-Pacing-Guide.html for a calm 1-page roadmap of all 8 weeks.',
      '2. Start with 00-Math-Placement-Check.html (~10-12 minutes) to check all 3 strands.',
      '3. Complete one Weekly 3-Strand Playlist per week (Weeks 1 through 8). Each file includes interactive Order of Operations, Equation Solvers, Inequality Rays, Slope Triangles, Geometry/Data models, 3-stage adaptive step-down rescue, and UDL Reflection.',
      hasDocx ? '4. Print or edit the companion Word Weekly Handout (.docx, with workspaces and Teacher Answer Key) alongside each week.' : '4. Pair digital practice with notebook work as needed.',
      '5. Save your results (.csv) at the end of each week and drop onto packets-my-progress.html or packets-results.html.',
      '',
      'FILES INCLUDED:',
    ].concat(fileList.map(function (f, i) { return (i + 1) + '. ' + f.fileName + ' - ' + f.title; })).join('\r\n') + '\r\n';
  }

  function buildMathWeeklyTrackZip(trackId, zipApi, depsInput) {
    var track = mathWeeklyTrackById(trackId);
    if (!track) throw new Error('Unknown Secondary Math Weekly track: ' + trackId);
    var zApi = zipApi || root.AlloPacketZip || null;
    if (!zApi || typeof zApi.create !== 'function') {
      throw new Error('ZIP bundler (AlloPacketZip) is not loaded.');
    }
    var rawDeps = depsInput && typeof depsInput === 'object' ? depsInput : {};
    var deps = resolveDeps(rawDeps);
    var mathSecClips = rawDeps.readAloudClips || (root && root.AlloPacketReadAloudClips && root.AlloPacketReadAloudClips.math_secondary) || null;
    var effectiveDeps = Object.assign({}, rawDeps, {
      mathRender: deps.mathRender,
      readAloudClips: mathSecClips || undefined,
    });
    var includeDocx = rawDeps.includeDocx !== false && !!(deps.docx && typeof deps.docx.buildVisualMathDocx === 'function');
    var zip = zApi.create();
    var fileList = [];
    var docxCount = 0;

    var pacingHtml = buildMathWeeklyPacingGuideHtml(track, {
      mathSecondary: deps.mathSecondary,
      includeDocx: includeDocx,
      pageSize: rawDeps.pageSize,
      fontCss: rawDeps.fontCss,
    });
    var pacingName = '00-8-Week-Pacing-Guide.html';
    zip.add(pacingName, pacingHtml);
    fileList.push({ fileName: pacingName, packId: track.id + '_pacing', title: '8-Week Pacing Guide (' + track.shortLabel + ')' });

    var plBuilt = buildPackFile(MATH_PLACEMENT_PACK, effectiveDeps);
    var plName = '00-Math-Placement-Check.html';
    zip.add(plName, plBuilt.html);
    fileList.push({ fileName: plName, packId: MATH_PLACEMENT_PACK.id, title: MATH_PLACEMENT_PACK.title });

    (track.packIds || []).forEach(function (pid, idx) {
      var pack = packById(pid);
      if (!pack) throw new Error('Missing weekly math unit pack: ' + pid);
      var built = buildPackFile(pack, effectiveDeps);
      var wk = idx + 1;
      var fname = '0' + wk + '-Week-' + wk + '-' + track.zone + '.html';
      zip.add(fname, built.html);
      fileList.push({ fileName: fname, packId: pack.id, title: pack.title });

      if (includeDocx) {
        var docxModel = buildMathWeeklyHandoutDocxModel(pack, wk, track, built, deps, rawDeps);
        if (docxModel) {
          var docxName = '0' + wk + '-Week-' + wk + '-' + track.zone + '-Handout.docx';
          var dRes = deps.docx.buildVisualMathDocx(docxModel, {
            zip: zApi,
            filename: docxName,
            fontFamily: rawDeps.fontFamily || undefined,
            pageSize: rawDeps.pageSize || undefined,
            bilingualLang: docxModel.bilingualLang || '',
            bilingualGlossary: docxModel.bilingualGlossary || undefined,
            answerKeyOn: true,
          });
          if (dRes && dRes.bytes) {
            zip.add(docxName, dRes.bytes);
            fileList.push({ fileName: docxName, packId: pack.id + '_docx', title: pack.title + ' — Word Handout & Teacher Key' });
            docxCount++;
          }
        }
      }
    });

    var startHere = buildMathWeeklyStartHere(track, fileList, docxCount > 0, !!mathSecClips);
    zip.add('START_HERE.txt', startHere);
    var parts = zip.finish();
    return {
      track: track,
      zipName: 'alloflow-secondary-math-' + track.zone + '-8-weeks.zip',
      parts: parts,
      bytes: zip.bytes,
      files: fileList,
      startHere: startHere,
      pacingGuideHtml: pacingHtml,
      docxCount: docxCount,
      audioClipsIncluded: !!mathSecClips,
    };
  }

  function buildMathWeeklyTrackZipAsync(trackId, zipApi, depsInput) {
    var track = mathWeeklyTrackById(trackId);
    if (!track) return Promise.reject(new Error('Unknown Secondary Math Weekly track: ' + trackId));
    var zApi = zipApi || root.AlloPacketZip || null;
    if (!zApi || typeof zApi.create !== 'function') {
      return Promise.reject(new Error('ZIP bundler (AlloPacketZip) is not loaded.'));
    }
    var rawDeps = depsInput && typeof depsInput === 'object' ? depsInput : {};
    var deps = resolveDeps(rawDeps);
    var canAsyncDocx = rawDeps.includeDocx !== false && !!(deps.docx && typeof deps.docx.buildVisualMathDocxAsync === 'function');
    if (!canAsyncDocx) {
      try { return Promise.resolve(buildMathWeeklyTrackZip(trackId, zipApi, depsInput)); }
      catch (err) { return Promise.reject(err); }
    }
    var mathSecClips = rawDeps.readAloudClips || (root && root.AlloPacketReadAloudClips && root.AlloPacketReadAloudClips.math_secondary) || null;
    var effectiveDeps = Object.assign({}, rawDeps, {
      mathRender: deps.mathRender,
      readAloudClips: mathSecClips || undefined,
    });
    var zip = zApi.create();
    var fileList = [];
    var docxCount = 0;

    var pacingHtml = buildMathWeeklyPacingGuideHtml(track, {
      mathSecondary: deps.mathSecondary,
      includeDocx: true,
      pageSize: rawDeps.pageSize,
      fontCss: rawDeps.fontCss,
    });
    var pacingName = '00-8-Week-Pacing-Guide.html';
    zip.add(pacingName, pacingHtml);
    fileList.push({ fileName: pacingName, packId: track.id + '_pacing', title: '8-Week Pacing Guide (' + track.shortLabel + ')' });

    var plBuilt = buildPackFile(MATH_PLACEMENT_PACK, effectiveDeps);
    var plName = '00-Math-Placement-Check.html';
    zip.add(plName, plBuilt.html);
    fileList.push({ fileName: plName, packId: MATH_PLACEMENT_PACK.id, title: MATH_PLACEMENT_PACK.title });

    var weekEntries = (track.packIds || []).map(function (pid, idx) {
      var pack = packById(pid);
      if (!pack) throw new Error('Missing weekly math unit pack: ' + pid);
      var built = buildPackFile(pack, effectiveDeps);
      var wk = idx + 1;
      var fname = '0' + wk + '-Week-' + wk + '-' + track.zone + '.html';
      zip.add(fname, built.html);
      fileList.push({ fileName: fname, packId: pack.id, title: pack.title });
      return { pack: pack, wk: wk, built: built };
    });

    var chain = Promise.resolve();
    weekEntries.forEach(function (entry) {
      chain = chain.then(function () {
        var docxModel = buildMathWeeklyHandoutDocxModel(entry.pack, entry.wk, track, entry.built, deps, rawDeps);
        if (!docxModel) return;
        var docxName = '0' + entry.wk + '-Week-' + entry.wk + '-' + track.zone + '-Handout.docx';
        return Promise.resolve(deps.docx.buildVisualMathDocxAsync(docxModel, {
          zip: zApi,
          filename: docxName,
          fontFamily: rawDeps.fontFamily || undefined,
          pageSize: rawDeps.pageSize || undefined,
          bilingualLang: docxModel.bilingualLang || '',
          bilingualGlossary: docxModel.bilingualGlossary || undefined,
          answerKeyOn: true,
          win: rawDeps.win || (typeof window !== 'undefined' ? window : root),
          doc: rawDeps.doc || (typeof document !== 'undefined' ? document : null),
          rasterizer: rawDeps.rasterizer,
        })).then(function (dRes) {
          if (dRes && dRes.bytes) {
            zip.add(docxName, dRes.bytes);
            fileList.push({ fileName: docxName, packId: entry.pack.id + '_docx', title: entry.pack.title + ' — Word Handout & Teacher Key' });
            docxCount++;
          }
        });
      });
    });

    return chain.then(function () {
      var startHere = buildMathWeeklyStartHere(track, fileList, docxCount > 0, !!mathSecClips);
      zip.add('START_HERE.txt', startHere);
      var parts = zip.finish();
      return {
        track: track,
        zipName: 'alloflow-secondary-math-' + track.zone + '-8-weeks.zip',
        parts: parts,
        bytes: zip.bytes,
        files: fileList,
        startHere: startHere,
        pacingGuideHtml: pacingHtml,
        docxCount: docxCount,
        audioClipsIncluded: !!mathSecClips,
      };
    });
  }

  var api = {
    VERSION: VERSION,
    SUBJECTS: SUBJECTS,
    GRADE_BANDS: GRADE_BANDS,
    FEATURES: FEATURES,
    PACKS: PACKS,
    HS_READING_TRACKS: HS_READING_TRACKS,
    HS_READING_PLACEMENT: HS_READING_PLACEMENT,
    HS_READING_UNITS: HS_READING_UNITS,
    HS_READING_PACKS: HS_READING_PACKS,
    ELEM_READING_TRACKS: ELEM_READING_TRACKS,
    ELEM_READING_UNITS: ELEM_READING_UNITS,
    ELEM_READING_PACKS: ELEM_READING_PACKS,
    MS_READING_TRACKS: MS_READING_TRACKS,
    MS_READING_UNITS: MS_READING_UNITS,
    MS_READING_PACKS: MS_READING_PACKS,
    MATH_PLACEMENT_PACK: MATH_PLACEMENT_PACK,
    MATH_EXPANSION_PACKS: MATH_EXPANSION_PACKS,
    MATH_UNIT_PLAYLISTS: MATH_UNIT_PLAYLISTS,
    MATH_PATHWAY_PACKS: MATH_PATHWAY_PACKS,
    MATH_PATHWAY_TRACKS: MATH_PATHWAY_TRACKS,
    MATH_WEEKLY_UNITS: MATH_WEEKLY_UNITS,
    MATH_WEEKLY_TRACKS: MATH_WEEKLY_TRACKS,
    SCOPE_PATHWAYS: SCOPE_PATHWAYS,
    packById: packById,
    hsTrackById: hsTrackById,
    elemTrackById: elemTrackById,
    msTrackById: msTrackById,
    mathTrackById: mathTrackById,
    mathWeeklyTrackById: mathWeeklyTrackById,
    filterPacks: filterPacks,
    resolvePackGlossary: resolvePackGlossary,
    buildPackFile: buildPackFile,
    buildHsTrackZip: buildHsTrackZip,
    buildElemTrackZip: buildElemTrackZip,
    buildMsTrackZip: buildMsTrackZip,
    buildMathTrackZip: buildMathTrackZip,
    buildMathWeeklyPacingGuideHtml: buildMathWeeklyPacingGuideHtml,
    buildMathWeeklyTrackZip: buildMathWeeklyTrackZip,
    buildMathWeeklyTrackZipAsync: buildMathWeeklyTrackZipAsync,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AlloPacketStarterPacks = api;
})(typeof window !== 'undefined' ? window : globalThis);
