// AlloFlow Offline AAC & Home-Carryover Communication Board builder.
// One plain script for browser (window.AlloPacketAac) and Node (module.exports).
// Deterministic, offline-first, zero external URLs, zero DOM markup from strings,
// verifyPacket-clean (connect-src 'none', localService-only speechSynthesis declared in manifest).
(function (root) {
  'use strict';

  var GRID_LAYOUTS = [
    { id: '2x2', label: '2 x 2 (Large targets, 2 columns)', cols: 2 },
    { id: '3x3', label: '3 x 3 (9-grid, 3 columns)', cols: 3 },
    { id: '4x4', label: '4 x 4 (Core 16, 4 columns)', cols: 4 },
    { id: '5x4', label: '5 x 4 (20-grid, 5 columns)', cols: 5 },
    { id: '6x5', label: '6 x 5 (30-grid, 6 columns)', cols: 6 },
  ];

  var CATEGORIES = [
    { id: 'pronoun', label: 'Pronoun / People', keyColor: 'Yellow' },
    { id: 'verb', label: 'Verb / Action', keyColor: 'Green' },
    { id: 'noun', label: 'Noun / Thing', keyColor: 'Orange' },
    { id: 'descriptor', label: 'Describing / Feeling', keyColor: 'Blue' },
    { id: 'social', label: 'Social / Polite', keyColor: 'Pink' },
    { id: 'question', label: 'Question / Place / Other', keyColor: 'Purple' },
  ];

  var CAT_SET = Object.create(null);
  CATEGORIES.forEach(function (c) { CAT_SET[c.id] = true; });

  var GRID_MAP = Object.create(null);
  GRID_LAYOUTS.forEach(function (g) { GRID_MAP[g.id] = g.cols; });

  function isObj(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
  function str(v) { return v == null ? '' : String(v); }
  function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function cleanCat(v) {
    var s = str(v).trim().toLowerCase();
    if (s === 'people' || s === 'person' || s === 'pronouns') return 'pronoun';
    if (s === 'action' || s === 'verbs') return 'verb';
    if (s === 'thing' || s === 'things' || s === 'nouns') return 'noun';
    if (s === 'feeling' || s === 'feelings' || s === 'adjective' || s === 'adjectives' || s === 'describing') return 'descriptor';
    if (s === 'greeting' || s === 'polite' || s === 'interjection') return 'social';
    if (s === 'place' || s === 'other' || s === 'questions' || s === 'wh') return 'question';
    return CAT_SET[s] ? s : 'noun';
  }
  function cleanGrid(v) {
    var s = str(v).trim().toLowerCase();
    return GRID_MAP[s] ? s : '4x4';
  }
  function gridCols(layout) {
    return GRID_MAP[cleanGrid(layout)] || 4;
  }
  function slug(v) {
    var s = str(v).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32);
    return s || 'board';
  }
  function fnv1a(text) {
    var h = 2166136261, s = str(text);
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h.toString(36);
  }
  function safeJson(v) {
    return JSON.stringify(v)
      .replace(/</g, '\\u003c')
      .replace(/>/g, '\\u003e')
      .replace(/&/g, '\\u0026')
      .replace(/\u2028/g, '\\u2028')
      .replace(/\u2029/g, '\\u2029');
  }

  // ---------------------------------------------------------------------------
  // 5 Curated Offline AAC Starter Boards (Fitzgerald-key semantic roles)
  // ---------------------------------------------------------------------------
  var STARTERS = [
    {
      id: 'core_16_first_words',
      name: 'Core 16 First Words',
      audience: 'Early Communicators & Home',
      gridLayout: '4x4',
      summary: 'High-frequency Fitzgerald-key 4x4 Core board plus an 8-button Needs fringe tab.',
      title: 'Core 16 Communication Board',
      lang: 'en',
      suggestedGlossary: {
        More: { es: 'M\u00e1s', ar: '\u0627\u0644\u0645\u0632\u064a\u062f' },
        Help: { es: 'Ayuda', ar: '\u0645\u0633\u0627\u0639\u062f\u0629' },
        Stop: { es: 'Para', ar: '\u062a\u0648\u0642\u0641' },
        Want: { es: 'Quiero', ar: '\u0623\u0631\u064a\u062f' },
        Go: { es: 'Ir', ar: '\u0627\u0630\u0647\u0628' },
        Finished: { es: 'Termin\u00e9', ar: '\u0627\u0646\u062a\u0647\u064a\u062a' },
      },
      folders: [
        {
          id: 'core',
          name: 'Core Words',
          kind: 'core',
          tiles: [
            { id: 'c1', label: 'I', speak: 'I', category: 'pronoun', symbol: '\uD83D\uDC64' },
            { id: 'c2', label: 'you', speak: 'you', category: 'pronoun', symbol: '\uD83D\uDC49' },
            { id: 'c3', label: 'more', speak: 'more', category: 'descriptor', symbol: '\u2795' },
            { id: 'c4', label: 'help', speak: 'help', category: 'verb', symbol: '\uD83E\uDD1D' },
            { id: 'c5', label: 'want', speak: 'want', category: 'verb', symbol: '\uD83E\uDEF4' },
            { id: 'c6', label: 'go', speak: 'go', category: 'verb', symbol: '\u27A1\uFE0F' },
            { id: 'c7', label: 'stop', speak: 'stop', category: 'verb', symbol: '\uD83D\uDED1' },
            { id: 'c8', label: 'like', speak: 'like', category: 'verb', symbol: '\u2764\uFE0F' },
            { id: 'c9', label: 'look', speak: 'look', category: 'verb', symbol: '\uD83D\uDC40' },
            { id: 'c10', label: 'eat', speak: 'eat', category: 'verb', symbol: '\uD83C\uDF4E' },
            { id: 'c11', label: 'drink', speak: 'drink', category: 'verb', symbol: '\uD83E\uDD64' },
            { id: 'c12', label: 'what', speak: 'what', category: 'question', symbol: '\u2753' },
            { id: 'c13', label: 'all done', speak: 'all done', category: 'descriptor', symbol: '\u2705' },
            { id: 'c14', label: 'yes', speak: 'yes', category: 'social', symbol: '\uD83D\uDC4D' },
            { id: 'c15', label: 'no', speak: 'no', category: 'social', symbol: '\uD83D\uDC4E' },
            { id: 'c16', label: 'please', speak: 'please', category: 'social', symbol: '\uD83D\uDE4F' },
          ],
        },
        {
          id: 'needs',
          name: 'Quick Needs',
          kind: 'fringe',
          tiles: [
            { id: 'n1', label: 'water', speak: 'water', category: 'noun', symbol: '\uD83D\uDCA7' },
            { id: 'n2', label: 'snack', speak: 'snack', category: 'noun', symbol: '\uD83E\uDD68' },
            { id: 'n3', label: 'bathroom', speak: 'bathroom', category: 'noun', symbol: '\uD83D\uDEBB' },
            { id: 'n4', label: 'break', speak: 'break', category: 'noun', symbol: '\u23F8\uFE0F' },
            { id: 'n5', label: 'play', speak: 'play', category: 'verb', symbol: '\uD83E\uDDE9' },
            { id: 'n6', label: 'book', speak: 'book', category: 'noun', symbol: '\uD83D\uDCD6' },
            { id: 'n7', label: 'music', speak: 'music', category: 'noun', symbol: '\uD83C\uDFB5' },
            { id: 'n8', label: 'wait', speak: 'wait', category: 'verb', symbol: '\u23F3' },
          ],
        },
      ],
    },
    {
      id: 'classroom_participation',
      name: 'Classroom Participation',
      audience: 'K-12 Classroom & Inclusion',
      gridLayout: '4x4',
      summary: 'Core starters plus Classroom Participation and Sensory Breaks tabs for group lessons and partner work.',
      title: 'Classroom Communication Board',
      lang: 'en',
      suggestedGlossary: {
        Help: { es: 'Ayuda', ar: '\u0645\u0633\u0627\u0639\u062f\u0629' },
        Question: { es: 'Pregunta', ar: '\u0633\u0624\u0627\u0644' },
        Turn: { es: 'Turno', ar: '\u062f\u0648\u0631' },
        Listen: { es: 'Escuchar', ar: '\u0627\u0633\u062a\u0645\u0639' },
        Finished: { es: 'Termin\u00e9', ar: '\u0627\u0646\u062a\u0647\u064a\u062a' },
        Break: { es: 'Descanso', ar: '\u0627\u0633\u062a\u0631\u0627\u062d\u0629' },
      },
      folders: [
        {
          id: 'core',
          name: 'Core Words',
          kind: 'core',
          tiles: [
            { id: 'cl1', label: 'I', speak: 'I', category: 'pronoun', symbol: '\uD83D\uDC64' },
            { id: 'cl2', label: 'need', speak: 'need', category: 'verb', symbol: '\uD83D\uDCE2' },
            { id: 'cl3', label: 'want', speak: 'want', category: 'verb', symbol: '\uD83E\uDEF4' },
            { id: 'cl4', label: 'understand', speak: 'understand', category: 'verb', symbol: '\uD83D\uDCA1' },
            { id: 'cl5', label: 'have', speak: 'have', category: 'verb', symbol: '\u270B' },
            { id: 'cl6', label: 'question', speak: 'a question', category: 'question', symbol: '\u2753' },
            { id: 'cl7', label: 'help', speak: 'help', category: 'verb', symbol: '\uD83E\uDD1D' },
            { id: 'cl8', label: 'more', speak: 'more', category: 'descriptor', symbol: '\u2795' },
            { id: 'cl9', label: 'ready', speak: 'ready', category: 'descriptor', symbol: '\u2705' },
            { id: 'cl10', label: 'yes', speak: 'yes', category: 'social', symbol: '\uD83D\uDC4D' },
            { id: 'cl11', label: 'no', speak: 'no', category: 'social', symbol: '\uD83D\uDC4E' },
            { id: 'cl12', label: 'thank you', speak: 'thank you', category: 'social', symbol: '\uD83D\uDE4F' },
          ],
        },
        {
          id: 'classroom',
          name: 'Classroom',
          kind: 'fringe',
          tiles: [
            { id: 'cr1', label: 'my turn', speak: 'my turn', category: 'social', symbol: '\uD83D\uDE4B' },
            { id: 'cr2', label: 'I know', speak: 'I know the answer', category: 'verb', symbol: '\uD83C\uDF1F' },
            { id: 'cr3', label: 'repeat please', speak: 'please repeat that', category: 'social', symbol: '\uD83D\uDD01' },
            { id: 'cr4', label: 'slow down', speak: 'please slow down', category: 'verb', symbol: '\uD83D\uDC22' },
            { id: 'cr5', label: 'read aloud', speak: 'read aloud', category: 'verb', symbol: '\uD83D\uDD0A' },
            { id: 'cr6', label: 'partner', speak: 'partner', category: 'noun', symbol: '\uD83D\uDC65' },
            { id: 'cr7', label: 'pencil', speak: 'pencil', category: 'noun', symbol: '\u270F\uFE0F' },
            { id: 'cr8', label: 'paper', speak: 'paper', category: 'noun', symbol: '\uD83D\uDCC4' },
            { id: 'cr9', label: 'book', speak: 'book', category: 'noun', symbol: '\uD83D\uDCD6' },
            { id: 'cr10', label: 'computer', speak: 'computer', category: 'noun', symbol: '\uD83D\uDCBB' },
            { id: 'cr11', label: 'bathroom', speak: 'I need the bathroom', category: 'noun', symbol: '\uD83D\uDEBB' },
            { id: 'cr12', label: 'finished', speak: 'I am finished', category: 'descriptor', symbol: '\uD83C\uDFC1' },
          ],
        },
        {
          id: 'breaks',
          name: 'Breaks & Support',
          kind: 'fringe',
          tiles: [
            { id: 'cb1', label: 'need a break', speak: 'I need a break', category: 'verb', symbol: '\u23F8\uFE0F' },
            { id: 'cb2', label: 'too loud', speak: 'it is too loud', category: 'descriptor', symbol: '\uD83D\uDD07' },
            { id: 'cb3', label: 'confused', speak: 'I am confused', category: 'descriptor', symbol: '\uD83E\uDD14' },
            { id: 'cb4', label: 'proud', speak: 'I feel proud', category: 'descriptor', symbol: '\uD83D\uDE0A' },
            { id: 'cb5', label: 'quiet space', speak: 'quiet space', category: 'noun', symbol: '\uD83C\uDF3F' },
            { id: 'cb6', label: 'water', speak: 'water', category: 'noun', symbol: '\uD83D\uDCA7' },
            { id: 'cb7', label: 'wait', speak: 'wait a moment', category: 'verb', symbol: '\u23F3' },
            { id: 'cb8', label: 'all done', speak: 'all done', category: 'descriptor', symbol: '\u2705' },
          ],
        },
      ],
    },
    {
      id: 'home_daily_needs',
      name: 'Home & Daily Needs',
      audience: 'Family Home Carryover',
      gridLayout: '4x4',
      summary: 'Everyday routines at home: Core words, Home & Body Needs, and Food & Drink.',
      title: 'Home & Daily Needs Board',
      lang: 'en',
      suggestedGlossary: {
        Eat: { es: 'Comer', ar: '\u0623\u0643\u0644' },
        Drink: { es: 'Beber', ar: '\u0634\u0631\u0628' },
        Water: { es: 'Agua', ar: '\u0645\u0627\u0621' },
        Bathroom: { es: 'Ba\u00f1o', ar: '\u062d\u0645\u0627\u0645' },
        Sleep: { es: 'Dormir', ar: '\u0646\u0648\u0645' },
        Home: { es: 'Casa', ar: '\u0645\u0646\u0632\u0644' },
      },
      folders: [
        {
          id: 'core',
          name: 'Core Words',
          kind: 'core',
          tiles: [
            { id: 'h1', label: 'I', speak: 'I', category: 'pronoun', symbol: '\uD83D\uDC64' },
            { id: 'h2', label: 'want', speak: 'want', category: 'verb', symbol: '\uD83E\uDEF4' },
            { id: 'h3', label: 'need', speak: 'need', category: 'verb', symbol: '\uD83D\uDCE2' },
            { id: 'h4', label: 'help', speak: 'help', category: 'verb', symbol: '\uD83E\uDD1D' },
            { id: 'h5', label: 'more', speak: 'more', category: 'descriptor', symbol: '\u2795' },
            { id: 'h6', label: 'all done', speak: 'all done', category: 'descriptor', symbol: '\u2705' },
            { id: 'h7', label: 'go', speak: 'go', category: 'verb', symbol: '\u27A1\uFE0F' },
            { id: 'h8', label: 'stop', speak: 'stop', category: 'verb', symbol: '\uD83D\uDED1' },
            { id: 'h9', label: 'yes', speak: 'yes', category: 'social', symbol: '\uD83D\uDC4D' },
            { id: 'h10', label: 'no', speak: 'no', category: 'social', symbol: '\uD83D\uDC4E' },
            { id: 'h11', label: 'please', speak: 'please', category: 'social', symbol: '\uD83D\uDE4F' },
            { id: 'h12', label: 'thank you', speak: 'thank you', category: 'social', symbol: '\uD83D\uDC9B' },
          ],
        },
        {
          id: 'home',
          name: 'Home & Needs',
          kind: 'fringe',
          tiles: [
            { id: 'hn1', label: 'bathroom', speak: 'bathroom', category: 'noun', symbol: '\uD83D\uDEBB' },
            { id: 'hn2', label: 'hungry', speak: 'hungry', category: 'descriptor', symbol: '\uD83C\uDF7D\uFE0F' },
            { id: 'hn3', label: 'thirsty', speak: 'thirsty', category: 'descriptor', symbol: '\uD83E\uDD64' },
            { id: 'hn4', label: 'tired', speak: 'tired', category: 'descriptor', symbol: '\uD83D\uDE34' },
            { id: 'hn5', label: 'hurt', speak: 'something hurts', category: 'descriptor', symbol: '\uD83E\uDE79' },
            { id: 'hn6', label: 'cold', speak: 'cold', category: 'descriptor', symbol: '\u2744\uFE0F' },
            { id: 'hn7', label: 'hot', speak: 'hot', category: 'descriptor', symbol: '\u2600\uFE0F' },
            { id: 'hn8', label: 'bed', speak: 'bed', category: 'noun', symbol: '\uD83D\uDECF\uFE0F' },
            { id: 'hn9', label: 'outside', speak: 'outside', category: 'question', symbol: '\uD83C\uDF33' },
            { id: 'hn10', label: 'play', speak: 'play', category: 'verb', symbol: '\uD83E\uDDE9' },
            { id: 'hn11', label: 'music', speak: 'music', category: 'noun', symbol: '\uD83C\uDFB5' },
            { id: 'hn12', label: 'hug', speak: 'a hug', category: 'noun', symbol: '\uD83E\uDEC2' },
          ],
        },
        {
          id: 'food',
          name: 'Food & Drink',
          kind: 'fringe',
          tiles: [
            { id: 'fd1', label: 'water', speak: 'water', category: 'noun', symbol: '\uD83D\uDCA7' },
            { id: 'fd2', label: 'milk', speak: 'milk', category: 'noun', symbol: '\uD83E\uDD5B' },
            { id: 'fd3', label: 'juice', speak: 'juice', category: 'noun', symbol: '\uD83E\uDDC3' },
            { id: 'fd4', label: 'snack', speak: 'snack', category: 'noun', symbol: '\uD83E\uDD68' },
            { id: 'fd5', label: 'fruit', speak: 'fruit', category: 'noun', symbol: '\uD83C\uDF4E' },
            { id: 'fd6', label: 'bread', speak: 'bread', category: 'noun', symbol: '\uD83C\uDF5E' },
            { id: 'fd7', label: 'eat', speak: 'eat', category: 'verb', symbol: '\uD83C\uDF74' },
            { id: 'fd8', label: 'different', speak: 'something different', category: 'descriptor', symbol: '\uD83D\uDD04' },
          ],
        },
      ],
    },
    {
      id: 'feelings_sensory_breaks',
      name: 'Feelings & Sensory Breaks',
      audience: 'Self-Regulation & Large 3x3 Grid',
      gridLayout: '3x3',
      summary: 'Large 3x3 targets for naming feelings, requesting sensory tools, and building calm I-statements.',
      title: 'Feelings & Sensory Board',
      lang: 'en',
      suggestedGlossary: {
        Calm: { es: 'Calma', ar: '\u0647\u0627\u062f\u0626' },
        Quiet: { es: 'Silencio', ar: '\u0647\u062f\u0648\u0621' },
        Loud: { es: 'Fuerte', ar: '\u0635\u0648\u062a \u0639\u0627\u0644\u064d' },
        Break: { es: 'Descanso', ar: '\u0627\u0633\u062a\u0631\u0627\u062d\u0629' },
        Tired: { es: 'Cansado', ar: '\u0645\u062a\u0639\u0628' },
        Ready: { es: 'Listo', ar: '\u062c\u0627\u0647\u0632' },
      },
      folders: [
        {
          id: 'feelings',
          name: 'Feelings',
          kind: 'fringe',
          tiles: [
            { id: 'fl1', label: 'happy', speak: 'happy', category: 'descriptor', symbol: '\uD83D\uDE0A' },
            { id: 'fl2', label: 'calm', speak: 'calm', category: 'descriptor', symbol: '\uD83D\uDE0C' },
            { id: 'fl3', label: 'tired', speak: 'tired', category: 'descriptor', symbol: '\uD83D\uDE34' },
            { id: 'fl4', label: 'frustrated', speak: 'frustrated', category: 'descriptor', symbol: '\uD83D\uDE23' },
            { id: 'fl5', label: 'worried', speak: 'worried', category: 'descriptor', symbol: '\uD83D\uDE1F' },
            { id: 'fl6', label: 'sad', speak: 'sad', category: 'descriptor', symbol: '\uD83D\uDE22' },
            { id: 'fl7', label: 'overwhelmed', speak: 'overwhelmed', category: 'descriptor', symbol: '\uD83C\uDF0A' },
            { id: 'fl8', label: 'excited', speak: 'excited', category: 'descriptor', symbol: '\u2728' },
            { id: 'fl9', label: 'ready', speak: 'ready', category: 'descriptor', symbol: '\u2705' },
          ],
        },
        {
          id: 'sensory',
          name: 'Sensory & Breaks',
          kind: 'fringe',
          tiles: [
            { id: 'sn1', label: 'need a break', speak: 'I need a break', category: 'verb', symbol: '\u23F8\uFE0F' },
            { id: 'sn2', label: 'too loud', speak: 'it is too loud', category: 'descriptor', symbol: '\uD83D\uDD07' },
            { id: 'sn3', label: 'too bright', speak: 'it is too bright', category: 'descriptor', symbol: '\uD83D\uDD06' },
            { id: 'sn4', label: 'headphones', speak: 'headphones', category: 'noun', symbol: '\uD83C\uDFA7' },
            { id: 'sn5', label: 'deep breath', speak: 'take a deep breath', category: 'verb', symbol: '\uD83C\uDF2C\uFE0F' },
            { id: 'sn6', label: 'quiet space', speak: 'quiet space', category: 'noun', symbol: '\uD83C\uDF3F' },
            { id: 'sn7', label: 'walk', speak: 'take a walk', category: 'verb', symbol: '\uD83D\uDEB6' },
            { id: 'sn8', label: 'water', speak: 'drink of water', category: 'noun', symbol: '\uD83D\uDCA7' },
            { id: 'sn9', label: 'back to work', speak: 'ready to come back', category: 'verb', symbol: '\uD83D\uDD04' },
          ],
        },
        {
          id: 'core',
          name: 'Core Starters',
          kind: 'core',
          tiles: [
            { id: 'fc1', label: 'I', speak: 'I', category: 'pronoun', symbol: '\uD83D\uDC64' },
            { id: 'fc2', label: 'feel', speak: 'feel', category: 'verb', symbol: '\uD83D\uDC99' },
            { id: 'fc3', label: 'need', speak: 'need', category: 'verb', symbol: '\uD83D\uDCE2' },
            { id: 'fc4', label: 'want', speak: 'want', category: 'verb', symbol: '\uD83E\uDEF4' },
            { id: 'fc5', label: 'help', speak: 'help', category: 'verb', symbol: '\uD83E\uDD1D' },
            { id: 'fc6', label: 'stop', speak: 'stop', category: 'verb', symbol: '\uD83D\uDED1' },
            { id: 'fc7', label: 'wait', speak: 'wait', category: 'verb', symbol: '\u23F3' },
            { id: 'fc8', label: 'please', speak: 'please', category: 'social', symbol: '\uD83D\uDE4F' },
            { id: 'fc9', label: 'thank you', speak: 'thank you', category: 'social', symbol: '\uD83D\uDC9B' },
          ],
        },
      ],
    },
    {
      id: 'bilingual_core_en_es',
      name: 'Bilingual Core (EN / ES)',
      audience: 'Bilingual Home-School Carryover',
      gridLayout: '4x4',
      summary: 'Parallel English and Spanish core tabs with identical motor-plan positions and Spanish family directions.',
      title: 'Bilingual Core Board (EN / ES)',
      lang: 'en',
      defaultHomeLanguages: ['es'],
      suggestedGlossary: {
        More: { es: 'M\u00e1s', ar: '\u0627\u0644\u0645\u0632\u064a\u062f' },
        Help: { es: 'Ayuda', ar: '\u0645\u0633\u0627\u0639\u062f\u0629' },
        Stop: { es: 'Para', ar: '\u062a\u0648\u0642\u0641' },
        Want: { es: 'Quiero', ar: '\u0623\u0631\u064a\u062f' },
        Please: { es: 'Por favor', ar: '\u0645\u0646 \u0641\u0636\u0644\u0643' },
        Finished: { es: 'Termin\u00e9', ar: '\u0627\u0646\u062a\u0647\u064a\u062a' },
      },
      folders: [
        {
          id: 'core_en',
          name: 'English Core',
          kind: 'core',
          lang: 'en',
          tiles: [
            { id: 'be1', label: 'I', speak: 'I', category: 'pronoun', symbol: '\uD83D\uDC64', lang: 'en' },
            { id: 'be2', label: 'want', speak: 'want', category: 'verb', symbol: '\uD83E\uDEF4', lang: 'en' },
            { id: 'be3', label: 'more', speak: 'more', category: 'descriptor', symbol: '\u2795', lang: 'en' },
            { id: 'be4', label: 'help', speak: 'help', category: 'verb', symbol: '\uD83E\uDD1D', lang: 'en' },
            { id: 'be5', label: 'go', speak: 'go', category: 'verb', symbol: '\u27A1\uFE0F', lang: 'en' },
            { id: 'be6', label: 'stop', speak: 'stop', category: 'verb', symbol: '\uD83D\uDED1', lang: 'en' },
            { id: 'be7', label: 'eat', speak: 'eat', category: 'verb', symbol: '\uD83C\uDF4E', lang: 'en' },
            { id: 'be8', label: 'drink', speak: 'drink', category: 'verb', symbol: '\uD83E\uDD64', lang: 'en' },
            { id: 'be9', label: 'bathroom', speak: 'bathroom', category: 'noun', symbol: '\uD83D\uDEBB', lang: 'en' },
            { id: 'be10', label: 'break', speak: 'break', category: 'noun', symbol: '\u23F8\uFE0F', lang: 'en' },
            { id: 'be11', label: 'yes', speak: 'yes', category: 'social', symbol: '\uD83D\uDC4D', lang: 'en' },
            { id: 'be12', label: 'please', speak: 'please', category: 'social', symbol: '\uD83D\uDE4F', lang: 'en' },
          ],
        },
        {
          id: 'core_es',
          name: 'Espa\u00f1ol Core',
          kind: 'core',
          lang: 'es',
          tiles: [
            { id: 'bs1', label: 'yo', speak: 'yo', category: 'pronoun', symbol: '\uD83D\uDC64', lang: 'es' },
            { id: 'bs2', label: 'quiero', speak: 'quiero', category: 'verb', symbol: '\uD83E\uDEF4', lang: 'es' },
            { id: 'bs3', label: 'm\u00e1s', speak: 'm\u00e1s', category: 'descriptor', symbol: '\u2795', lang: 'es' },
            { id: 'bs4', label: 'ayuda', speak: 'ayuda', category: 'verb', symbol: '\uD83E\uDD1D', lang: 'es' },
            { id: 'bs5', label: 'ir', speak: 'ir', category: 'verb', symbol: '\u27A1\uFE0F', lang: 'es' },
            { id: 'bs6', label: 'parar', speak: 'parar', category: 'verb', symbol: '\uD83D\uDED1', lang: 'es' },
            { id: 'bs7', label: 'comer', speak: 'comer', category: 'verb', symbol: '\uD83C\uDF4E', lang: 'es' },
            { id: 'bs8', label: 'beber', speak: 'beber', category: 'verb', symbol: '\uD83E\uDD64', lang: 'es' },
            { id: 'bs9', label: 'ba\u00f1o', speak: 'ba\u00f1o', category: 'noun', symbol: '\uD83D\uDEBB', lang: 'es' },
            { id: 'bs10', label: 'descanso', speak: 'descanso', category: 'noun', symbol: '\u23F8\uFE0F', lang: 'es' },
            { id: 'bs11', label: 's\u00ed', speak: 's\u00ed', category: 'social', symbol: '\uD83D\uDC4D', lang: 'es' },
            { id: 'bs12', label: 'por favor', speak: 'por favor', category: 'social', symbol: '\uD83D\uDE4F', lang: 'es' },
          ],
        },
      ],
    },
    {
      id: 'bilingual_core_en_fr',
      name: 'Bilingual Core (EN / FR)',
      audience: 'Bilingual Home-School Carryover',
      gridLayout: '4x4',
      summary: 'Parallel English and French core tabs with identical motor-plan positions and French family directions.',
      title: 'Bilingual Core Board (EN / FR)',
      lang: 'en',
      defaultHomeLanguages: ['fr'],
      suggestedGlossary: {
        More: { es: 'M\u00e1s', ar: '\u0627\u0644\u0645\u0632\u064a\u062f', fr: 'Plus' },
        Help: { es: 'Ayuda', ar: '\u0645\u0633\u0627\u0639\u062f\u0629', fr: 'Aide' },
        Stop: { es: 'Para', ar: '\u062a\u0648\u0642\u0641', fr: 'Arr\u00eater' },
        Want: { es: 'Quiero', ar: '\u0623\u0631\u064a\u062f', fr: 'Veux' },
        Please: { es: 'Por favor', ar: '\u0645\u0646 \u0641\u0636\u0644\u0643', fr: "S'il te pla\u00eet" },
        Finished: { es: 'Termin\u00e9', ar: '\u0627\u0646\u062a\u0647\u064a\u062a', fr: 'Fini' },
      },
      folders: [
        {
          id: 'core_en',
          name: 'English Core',
          kind: 'core',
          lang: 'en',
          tiles: [
            { id: 'bf_e1', label: 'I', speak: 'I', category: 'pronoun', symbol: '\uD83D\uDC64', lang: 'en' },
            { id: 'bf_e2', label: 'want', speak: 'want', category: 'verb', symbol: '\uD83E\uDEF4', lang: 'en' },
            { id: 'bf_e3', label: 'more', speak: 'more', category: 'descriptor', symbol: '\u2795', lang: 'en' },
            { id: 'bf_e4', label: 'help', speak: 'help', category: 'verb', symbol: '\uD83E\uDD1D', lang: 'en' },
            { id: 'bf_e5', label: 'go', speak: 'go', category: 'verb', symbol: '\u27A1\uFE0F', lang: 'en' },
            { id: 'bf_e6', label: 'stop', speak: 'stop', category: 'verb', symbol: '\uD83D\uDED1', lang: 'en' },
            { id: 'bf_e7', label: 'eat', speak: 'eat', category: 'verb', symbol: '\uD83C\uDF4E', lang: 'en' },
            { id: 'bf_e8', label: 'drink', speak: 'drink', category: 'verb', symbol: '\uD83E\uDD64', lang: 'en' },
            { id: 'bf_e9', label: 'bathroom', speak: 'bathroom', category: 'noun', symbol: '\uD83D\uDEBB', lang: 'en' },
            { id: 'bf_e10', label: 'break', speak: 'break', category: 'noun', symbol: '\u23F8\uFE0F', lang: 'en' },
            { id: 'bf_e11', label: 'yes', speak: 'yes', category: 'social', symbol: '\uD83D\uDC4D', lang: 'en' },
            { id: 'bf_e12', label: 'please', speak: 'please', category: 'social', symbol: '\uD83D\uDE4F', lang: 'en' },
          ],
        },
        {
          id: 'core_fr',
          name: 'Fran\u00e7ais Core',
          kind: 'core',
          lang: 'fr',
          tiles: [
            { id: 'bf1', label: 'je', speak: 'je', category: 'pronoun', symbol: '\uD83D\uDC64', lang: 'fr' },
            { id: 'bf2', label: 'veux', speak: 'veux', category: 'verb', symbol: '\uD83E\uDEF4', lang: 'fr' },
            { id: 'bf3', label: 'plus', speak: 'plus', category: 'descriptor', symbol: '\u2795', lang: 'fr' },
            { id: 'bf4', label: 'aide', speak: 'aide', category: 'verb', symbol: '\uD83E\uDD1D', lang: 'fr' },
            { id: 'bf5', label: 'aller', speak: 'aller', category: 'verb', symbol: '\u27A1\uFE0F', lang: 'fr' },
            { id: 'bf6', label: 'arr\u00eater', speak: 'arr\u00eater', category: 'verb', symbol: '\uD83D\uDED1', lang: 'fr' },
            { id: 'bf7', label: 'manger', speak: 'manger', category: 'verb', symbol: '\uD83C\uDF4E', lang: 'fr' },
            { id: 'bf8', label: 'boire', speak: 'boire', category: 'verb', symbol: '\uD83E\uDD64', lang: 'fr' },
            { id: 'bf9', label: 'toilettes', speak: 'toilettes', category: 'noun', symbol: '\uD83D\uDEBB', lang: 'fr' },
            { id: 'bf10', label: 'pause', speak: 'pause', category: 'noun', symbol: '\u23F8\uFE0F', lang: 'fr' },
            { id: 'bf11', label: 'oui', speak: 'oui', category: 'social', symbol: '\uD83D\uDC4D', lang: 'fr' },
            { id: 'bf12', label: "s'il te pla\u00eet", speak: "s'il te pla\u00eet", category: 'social', symbol: '\uD83D\uDE4F', lang: 'fr' },
          ],
        },
      ],
    },
    {
      id: 'bilingual_core_en_pt',
      name: 'Bilingual Core (EN / PT)',
      audience: 'Bilingual Home-School Carryover',
      gridLayout: '4x4',
      summary: 'Parallel English and Portuguese core tabs with identical motor-plan positions and Portuguese family directions.',
      title: 'Bilingual Core Board (EN / PT)',
      lang: 'en',
      defaultHomeLanguages: ['pt'],
      suggestedGlossary: {
        More: { es: 'M\u00e1s', ar: '\u0627\u0644\u0645\u0632\u064a\u062f', pt: 'Mais' },
        Help: { es: 'Ayuda', ar: '\u0645\u0633\u0627\u0639\u062f\u0629', pt: 'Ajuda' },
        Stop: { es: 'Para', ar: '\u062a\u0648\u0642\u0641', pt: 'Parar' },
        Want: { es: 'Quiero', ar: '\u0623\u0631\u064a\u062f', pt: 'Quero' },
        Please: { es: 'Por favor', ar: '\u0645\u0646 \u0641\u0636\u0644\u0643', pt: 'Por favor' },
        Finished: { es: 'Termin\u00e9', ar: '\u0627\u0646\u062a\u0647\u064a\u062a', pt: 'Terminei' },
      },
      folders: [
        {
          id: 'core_en',
          name: 'English Core',
          kind: 'core',
          lang: 'en',
          tiles: [
            { id: 'bp_e1', label: 'I', speak: 'I', category: 'pronoun', symbol: '\uD83D\uDC64', lang: 'en' },
            { id: 'bp_e2', label: 'want', speak: 'want', category: 'verb', symbol: '\uD83E\uDEF4', lang: 'en' },
            { id: 'bp_e3', label: 'more', speak: 'more', category: 'descriptor', symbol: '\u2795', lang: 'en' },
            { id: 'bp_e4', label: 'help', speak: 'help', category: 'verb', symbol: '\uD83E\uDD1D', lang: 'en' },
            { id: 'bp_e5', label: 'go', speak: 'go', category: 'verb', symbol: '\u27A1\uFE0F', lang: 'en' },
            { id: 'bp_e6', label: 'stop', speak: 'stop', category: 'verb', symbol: '\uD83D\uDED1', lang: 'en' },
            { id: 'bp_e7', label: 'eat', speak: 'eat', category: 'verb', symbol: '\uD83C\uDF4E', lang: 'en' },
            { id: 'bp_e8', label: 'drink', speak: 'drink', category: 'verb', symbol: '\uD83E\uDD64', lang: 'en' },
            { id: 'bp_e9', label: 'bathroom', speak: 'bathroom', category: 'noun', symbol: '\uD83D\uDEBB', lang: 'en' },
            { id: 'bp_e10', label: 'break', speak: 'break', category: 'noun', symbol: '\u23F8\uFE0F', lang: 'en' },
            { id: 'bp_e11', label: 'yes', speak: 'yes', category: 'social', symbol: '\uD83D\uDC4D', lang: 'en' },
            { id: 'bp_e12', label: 'please', speak: 'please', category: 'social', symbol: '\uD83D\uDE4F', lang: 'en' },
          ],
        },
        {
          id: 'core_pt',
          name: 'Portugu\u00eas Core',
          kind: 'core',
          lang: 'pt',
          tiles: [
            { id: 'bp1', label: 'eu', speak: 'eu', category: 'pronoun', symbol: '\uD83D\uDC64', lang: 'pt' },
            { id: 'bp2', label: 'quero', speak: 'quero', category: 'verb', symbol: '\uD83E\uDEF4', lang: 'pt' },
            { id: 'bp3', label: 'mais', speak: 'mais', category: 'descriptor', symbol: '\u2795', lang: 'pt' },
            { id: 'bp4', label: 'ajuda', speak: 'ajuda', category: 'verb', symbol: '\uD83E\uDD1D', lang: 'pt' },
            { id: 'bp5', label: 'ir', speak: 'ir', category: 'verb', symbol: '\u27A1\uFE0F', lang: 'pt' },
            { id: 'bp6', label: 'parar', speak: 'parar', category: 'verb', symbol: '\uD83D\uDED1', lang: 'pt' },
            { id: 'bp7', label: 'comer', speak: 'comer', category: 'verb', symbol: '\uD83C\uDF4E', lang: 'pt' },
            { id: 'bp8', label: 'beber', speak: 'beber', category: 'verb', symbol: '\uD83E\uDD64', lang: 'pt' },
            { id: 'bp9', label: 'banheiro', speak: 'banheiro', category: 'noun', symbol: '\uD83D\uDEBB', lang: 'pt' },
            { id: 'bp10', label: 'pausa', speak: 'pausa', category: 'noun', symbol: '\u23F8\uFE0F', lang: 'pt' },
            { id: 'bp11', label: 'sim', speak: 'sim', category: 'social', symbol: '\uD83D\uDC4D', lang: 'pt' },
            { id: 'bp12', label: 'por favor', speak: 'por favor', category: 'social', symbol: '\uD83D\uDE4F', lang: 'pt' },
          ],
        },
      ],
    },
    {
      id: 'bilingual_core_en_ar',
      name: 'Bilingual Core (EN / AR \u00b7 RTL)',
      audience: 'Bilingual Home-School Carryover',
      gridLayout: '4x4',
      summary: 'Parallel English and Arabic core tabs with identical motor-plan positions, RTL support, and Arabic family directions.',
      title: 'Bilingual Core Board (EN / AR)',
      lang: 'en',
      defaultHomeLanguages: ['ar'],
      suggestedGlossary: {
        More: { es: 'M\u00e1s', ar: '\u0627\u0644\u0645\u0632\u064a\u062f' },
        Help: { es: 'Ayuda', ar: '\u0645\u0633\u0627\u0639\u062f\u0629' },
        Stop: { es: 'Para', ar: '\u062a\u0648\u0642\u0641' },
        Want: { es: 'Quiero', ar: '\u0623\u0631\u064a\u062f' },
        Please: { es: 'Por favor', ar: '\u0645\u0646 \u0641\u0636\u0644\u0643' },
        Finished: { es: 'Termin\u00e9', ar: '\u0627\u0646\u062a\u0647\u064a\u062a' },
      },
      folders: [
        {
          id: 'core_en',
          name: 'English Core',
          kind: 'core',
          lang: 'en',
          tiles: [
            { id: 'ba_e1', label: 'I', speak: 'I', category: 'pronoun', symbol: '\uD83D\uDC64', lang: 'en' },
            { id: 'ba_e2', label: 'want', speak: 'want', category: 'verb', symbol: '\uD83E\uDEF4', lang: 'en' },
            { id: 'ba_e3', label: 'more', speak: 'more', category: 'descriptor', symbol: '\u2795', lang: 'en' },
            { id: 'ba_e4', label: 'help', speak: 'help', category: 'verb', symbol: '\uD83E\uDD1D', lang: 'en' },
            { id: 'ba_e5', label: 'go', speak: 'go', category: 'verb', symbol: '\u27A1\uFE0F', lang: 'en' },
            { id: 'ba_e6', label: 'stop', speak: 'stop', category: 'verb', symbol: '\uD83D\uDED1', lang: 'en' },
            { id: 'ba_e7', label: 'eat', speak: 'eat', category: 'verb', symbol: '\uD83C\uDF4E', lang: 'en' },
            { id: 'ba_e8', label: 'drink', speak: 'drink', category: 'verb', symbol: '\uD83E\uDD64', lang: 'en' },
            { id: 'ba_e9', label: 'bathroom', speak: 'bathroom', category: 'noun', symbol: '\uD83D\uDEBB', lang: 'en' },
            { id: 'ba_e10', label: 'break', speak: 'break', category: 'noun', symbol: '\u23F8\uFE0F', lang: 'en' },
            { id: 'ba_e11', label: 'yes', speak: 'yes', category: 'social', symbol: '\uD83D\uDC4D', lang: 'en' },
            { id: 'ba_e12', label: 'please', speak: 'please', category: 'social', symbol: '\uD83D\uDE4F', lang: 'en' },
          ],
        },
        {
          id: 'core_ar',
          name: '\u0627\u0644\u0639\u0631\u0628\u064a\u0629 \u0627\u0644\u0623\u0633\u0627\u0633\u064a\u0629',
          kind: 'core',
          lang: 'ar',
          tiles: [
            { id: 'ba1', label: '\u0623\u0646\u0627', speak: '\u0623\u0646\u0627', category: 'pronoun', symbol: '\uD83D\uDC64', lang: 'ar' },
            { id: 'ba2', label: '\u0623\u0631\u064a\u062f', speak: '\u0623\u0631\u064a\u062f', category: 'verb', symbol: '\uD83E\uDEF4', lang: 'ar' },
            { id: 'ba3', label: '\u0627\u0644\u0645\u0632\u064a\u062f', speak: '\u0627\u0644\u0645\u0632\u064a\u062f', category: 'descriptor', symbol: '\u2795', lang: 'ar' },
            { id: 'ba4', label: '\u0645\u0633\u0627\u0639\u062f\u0629', speak: '\u0645\u0633\u0627\u0639\u062f\u0629', category: 'verb', symbol: '\uD83E\uDD1D', lang: 'ar' },
            { id: 'ba5', label: '\u0627\u0630\u0647\u0628', speak: '\u0627\u0630\u0647\u0628', category: 'verb', symbol: '\u27A1\uFE0F', lang: 'ar' },
            { id: 'ba6', label: '\u062a\u0648\u0642\u0641', speak: '\u062a\u0648\u0642\u0641', category: 'verb', symbol: '\uD83D\uDED1', lang: 'ar' },
            { id: 'ba7', label: '\u0623\u0643\u0644', speak: '\u0623\u0643\u0644', category: 'verb', symbol: '\uD83C\uDF4E', lang: 'ar' },
            { id: 'ba8', label: '\u0634\u0631\u0628', speak: '\u0634\u0631\u0628', category: 'verb', symbol: '\uD83E\uDD64', lang: 'ar' },
            { id: 'ba9', label: '\u062d\u0645\u0627\u0645', speak: '\u062d\u0645\u0627\u0645', category: 'noun', symbol: '\uD83D\uDEBB', lang: 'ar' },
            { id: 'ba10', label: '\u0627\u0633\u062a\u0631\u0627\u062d\u0629', speak: '\u0627\u0633\u062a\u0631\u0627\u062d\u0629', category: 'noun', symbol: '\u23F8\uFE0F', lang: 'ar' },
            { id: 'ba11', label: '\u0646\u0639\u0645', speak: '\u0646\u0639\u0645', category: 'social', symbol: '\uD83D\uDC4D', lang: 'ar' },
            { id: 'ba12', label: '\u0645\u0646 \u0641\u0636\u0644\u0643', speak: '\u0645\u0646 \u0641\u0636\u0644\u0643', category: 'social', symbol: '\uD83D\uDE4F', lang: 'ar' },
          ],
        },
      ],
    },
    {
      id: 'bilingual_core_en_so',
      name: 'Bilingual Core (EN / SO)',
      audience: 'Bilingual Home-School Carryover',
      gridLayout: '4x4',
      summary: 'Parallel English and Somali core tabs with identical motor-plan positions and Somali family directions.',
      title: 'Bilingual Core Board (EN / SO)',
      lang: 'en',
      defaultHomeLanguages: ['so'],
      suggestedGlossary: {
        More: { es: 'M\u00e1s', ar: '\u0627\u0644\u0645\u0632\u064a\u062f', so: 'Wax badan' },
        Help: { es: 'Ayuda', ar: '\u0645\u0633\u0627\u0639\u062f\u0629', so: 'Caawimaad' },
        Stop: { es: 'Para', ar: '\u062a\u0648\u0642\u0641', so: 'Jooji' },
        Want: { es: 'Quiero', ar: '\u0623\u0631\u064a\u062f', so: 'Waxaan rabaa' },
        Please: { es: 'Por favor', ar: '\u0645\u0646 \u0641\u0636\u0644\u0643', so: 'Fadlan' },
        Finished: { es: 'Termin\u00e9', ar: '\u0627\u0646\u062a\u0647\u064a\u062a', so: 'Waa dhammaaday' },
      },
      folders: [
        {
          id: 'core_en',
          name: 'English Core',
          kind: 'core',
          lang: 'en',
          tiles: [
            { id: 'bo_e1', label: 'I', speak: 'I', category: 'pronoun', symbol: '\uD83D\uDC64', lang: 'en' },
            { id: 'bo_e2', label: 'want', speak: 'want', category: 'verb', symbol: '\uD83E\uDEF4', lang: 'en' },
            { id: 'bo_e3', label: 'more', speak: 'more', category: 'descriptor', symbol: '\u2795', lang: 'en' },
            { id: 'bo_e4', label: 'help', speak: 'help', category: 'verb', symbol: '\uD83E\uDD1D', lang: 'en' },
            { id: 'bo_e5', label: 'go', speak: 'go', category: 'verb', symbol: '\u27A1\uFE0F', lang: 'en' },
            { id: 'bo_e6', label: 'stop', speak: 'stop', category: 'verb', symbol: '\uD83D\uDED1', lang: 'en' },
            { id: 'bo_e7', label: 'eat', speak: 'eat', category: 'verb', symbol: '\uD83C\uDF4E', lang: 'en' },
            { id: 'bo_e8', label: 'drink', speak: 'drink', category: 'verb', symbol: '\uD83E\uDD64', lang: 'en' },
            { id: 'bo_e9', label: 'bathroom', speak: 'bathroom', category: 'noun', symbol: '\uD83D\uDEBB', lang: 'en' },
            { id: 'bo_e10', label: 'break', speak: 'break', category: 'noun', symbol: '\u23F8\uFE0F', lang: 'en' },
            { id: 'bo_e11', label: 'yes', speak: 'yes', category: 'social', symbol: '\uD83D\uDC4D', lang: 'en' },
            { id: 'bo_e12', label: 'please', speak: 'please', category: 'social', symbol: '\uD83D\uDE4F', lang: 'en' },
          ],
        },
        {
          id: 'core_so',
          name: 'Soomaali Core',
          kind: 'core',
          lang: 'so',
          tiles: [
            { id: 'bo1', label: 'aniga', speak: 'aniga', category: 'pronoun', symbol: '\uD83D\uDC64', lang: 'so' },
            { id: 'bo2', label: 'waxaan rabaa', speak: 'waxaan rabaa', category: 'verb', symbol: '\uD83E\uDEF4', lang: 'so' },
            { id: 'bo3', label: 'wax badan', speak: 'wax badan', category: 'descriptor', symbol: '\u2795', lang: 'so' },
            { id: 'bo4', label: 'caawimaad', speak: 'caawimaad', category: 'verb', symbol: '\uD83E\uDD1D', lang: 'so' },
            { id: 'bo5', label: 'tag', speak: 'tag', category: 'verb', symbol: '\u27A1\uFE0F', lang: 'so' },
            { id: 'bo6', label: 'jooji', speak: 'jooji', category: 'verb', symbol: '\uD83D\uDED1', lang: 'so' },
            { id: 'bo7', label: 'cun', speak: 'cun', category: 'verb', symbol: '\uD83C\uDF4E', lang: 'so' },
            { id: 'bo8', label: 'cab', speak: 'cab', category: 'verb', symbol: '\uD83E\uDD64', lang: 'so' },
            { id: 'bo9', label: 'musqul', speak: 'musqul', category: 'noun', symbol: '\uD83D\uDEBB', lang: 'so' },
            { id: 'bo10', label: 'nasasho', speak: 'nasasho', category: 'noun', symbol: '\u23F8\uFE0F', lang: 'so' },
            { id: 'bo11', label: 'haa', speak: 'haa', category: 'social', symbol: '\uD83D\uDC4D', lang: 'so' },
            { id: 'bo12', label: 'fadlan', speak: 'fadlan', category: 'social', symbol: '\uD83D\uDE4F', lang: 'so' },
          ],
        },
      ],
    },
  ];

  function cloneFolder(f, fi) {
    var folderId = slug(f && f.id ? f.id : (f && f.name) || ('tab-' + (fi + 1)));
    var tiles = (Array.isArray(f && f.tiles) ? f.tiles : []).slice(0, 48).map(function (t, ti) {
      var label = str(t && t.label).trim().slice(0, 40);
      if (!label) return null;
      var speak = str(t && t.speak).trim().slice(0, 120) || label;
      var out = {
        id: str(t && t.id).trim().slice(0, 40) || (folderId + '-' + (ti + 1)),
        label: label,
        speak: speak,
        category: cleanCat(t && t.category),
        symbol: str(t && t.symbol).trim().slice(0, 12),
        lang: str(t && t.lang || (f && f.lang) || '').trim().slice(0, 12),
      };
      if (t && typeof t.imageId === 'string' && t.imageId.trim()) out.imageId = t.imageId.trim().slice(0, 60);
      if (t && typeof t.audioId === 'string' && t.audioId.trim()) out.audioId = t.audioId.trim().slice(0, 60);
      return out;
    }).filter(Boolean);
    return {
      id: folderId,
      name: str(f && f.name).trim().slice(0, 40) || ('Board ' + (fi + 1)),
      kind: f && f.kind === 'core' ? 'core' : 'fringe',
      lang: str(f && f.lang).trim().slice(0, 12),
      tiles: tiles,
    };
  }

  function normalizeFolders(rawFolders) {
    var src = Array.isArray(rawFolders) ? rawFolders : [];
    var seen = Object.create(null);
    var out = src.slice(0, 8).map(function (f, fi) {
      var cl = cloneFolder(f, fi);
      var base = cl.id, n = 2;
      while (seen[cl.id]) cl.id = base + '-' + (n++);
      seen[cl.id] = true;
      return cl;
    }).filter(function (f) { return f.tiles.length > 0; });
    return out;
  }

  function starters() {
    return STARTERS.map(function (s) {
      return {
        id: s.id,
        name: s.name,
        audience: s.audience,
        gridLayout: s.gridLayout,
        summary: s.summary,
        title: s.title,
        lang: s.lang || 'en',
        defaultHomeLanguages: Array.isArray(s.defaultHomeLanguages) ? s.defaultHomeLanguages.slice() : [],
        suggestedGlossary: s.suggestedGlossary && typeof s.suggestedGlossary === 'object' ? JSON.parse(JSON.stringify(s.suggestedGlossary)) : {},
        folders: normalizeFolders(s.folders),
      };
    });
  }

  var QUICK_BOARDS = [
    {
      id: 'qb_token_economy',
      quickBoard: true,
      tokenBoard: true,
      tokenTotal: 5,
      tokenPrompt: 'I am working for...',
      name: 'Token Economy ("I am working for...")',
      audience: 'Quick Board \u00b7 5-Star Reinforcement',
      gridLayout: '4x4',
      summary: '5-token star reinforcement strip paired with 8 customizable reward choice tiles for positive behavior support.',
      title: 'Token Economy \u2014 I Am Working For...',
      lang: 'en',
      defaultHomeLanguages: [],
      suggestedGlossary: {
        Star: { es: 'Estrella', ar: '\u0646\u062c\u0645\u0629' },
        Break: { es: 'Descanso', ar: '\u0627\u0633\u062a\u0631\u0627\u062d\u0629' },
        Choice: { es: 'Elecci\u00f3n', ar: '\u0627\u062e\u062a\u064a\u0627\u0631' },
        Ready: { es: 'Listo', ar: '\u062c\u0627\u0647\u0632' },
        Music: { es: 'M\u00fasica', ar: '\u0645\u0648\u0633\u064a\u0642\u0649' },
        Book: { es: 'Libro', ar: '\u0643\u062a\u0627\u0628' },
      },
      folders: [
        {
          id: 'token_choices',
          name: 'I Am Working For...',
          kind: 'fringe',
          tiles: [
            { id: 'tk1', label: 'Take a break', speak: 'I am working for take a break', category: 'verb', symbol: '\u23F8' },
            { id: 'tk2', label: 'Draw', speak: 'I am working for draw', category: 'verb', symbol: '\u270F' },
            { id: 'tk3', label: 'Read a book', speak: 'I am working for read a book', category: 'noun', symbol: '\uD83D\uDCD6' },
            { id: 'tk4', label: 'Play a game', speak: 'I am working for play a game', category: 'verb', symbol: '\uD83C\uDFB2' },
            { id: 'tk5', label: 'Music time', speak: 'I am working for music time', category: 'noun', symbol: '\u266B' },
            { id: 'tk6', label: 'Choose a seat', speak: 'I am working for choose a seat', category: 'verb', symbol: '\uD83E\uDE91' },
            { id: 'tk7', label: 'Helper job', speak: 'I am working for helper job', category: 'noun', symbol: '\u2B50' },
            { id: 'tk8', label: 'Free time', speak: 'I am working for free time', category: 'descriptor', symbol: '\u23F1' },
          ],
        },
        {
          id: 'token_stars',
          name: '5-Token Star Strip',
          kind: 'core',
          tiles: [
            { id: 'ts1', label: 'Star 1', speak: 'One star earned', category: 'descriptor', symbol: '\u2605' },
            { id: 'ts2', label: 'Star 2', speak: 'Two stars earned', category: 'descriptor', symbol: '\u2605' },
            { id: 'ts3', label: 'Star 3', speak: 'Three stars earned', category: 'descriptor', symbol: '\u2605' },
            { id: 'ts4', label: 'Star 4', speak: 'Four stars earned', category: 'descriptor', symbol: '\u2605' },
            { id: 'ts5', label: 'Star 5', speak: 'Five stars earned. Time for my choice!', category: 'descriptor', symbol: '\u2605' },
            { id: 'ts6', label: 'I am working for', speak: 'I am working for', category: 'pronoun', symbol: '\u27A1' },
            { id: 'ts7', label: 'Almost done', speak: 'I am almost done', category: 'descriptor', symbol: '\u2713' },
            { id: 'ts8', label: 'Ready', speak: 'I am ready to work', category: 'social', symbol: '\uD83D\uDC4D' },
          ],
        },
      ],
    },
    {
      id: 'qb_sensory_needs',
      quickBoard: true,
      name: 'Sensory Needs',
      audience: 'Quick Board \u00b7 Desk Reference',
      gridLayout: '5x4',
      summary: '10 concrete sensory communication buttons (noise, light, break, fidget, movement, and water) for quick non-verbal advocacy.',
      title: 'Sensory Needs Quick Board',
      lang: 'en',
      defaultHomeLanguages: [],
      suggestedGlossary: {
        Loud: { es: 'Muy fuerte', ar: '\u0635\u0648\u062a \u0639\u0627\u0644\u064d' },
        Headphones: { es: 'Aud\u00edfonos', ar: '\u0633\u0645\u0627\u0639\u0627\u062a' },
        Bright: { es: 'Muy brillante', ar: '\u0633\u0627\u0637\u0639 \u062c\u062f\u0627\u064b' },
        Break: { es: 'Descanso', ar: '\u0627\u0633\u062a\u0631\u0627\u062d\u0629' },
        Quiet: { es: 'Lugar tranquilo', ar: '\u0645\u0643\u0627\u0646 \u0647\u0627\u062f\u0626' },
        Water: { es: 'Agua', ar: '\u0645\u0627\u0621' },
      },
      folders: [
        {
          id: 'sensory_needs',
          name: 'Sensory Needs',
          kind: 'fringe',
          tiles: [
            { id: 'qsn1', label: 'Too loud', speak: 'It is too loud', category: 'descriptor', symbol: '\uD83D\uDD07' },
            { id: 'qsn2', label: 'Need headphones', speak: 'I need headphones', category: 'noun', symbol: '\uD83C\uDFA7' },
            { id: 'qsn3', label: 'Too bright', speak: 'It is too bright', category: 'descriptor', symbol: '\u2600' },
            { id: 'qsn4', label: 'Need a break', speak: 'I need a break', category: 'verb', symbol: '\u23F8' },
            { id: 'qsn5', label: 'Fidget tool', speak: 'I need a fidget tool', category: 'noun', symbol: '\u25CE' },
            { id: 'qsn6', label: 'Deep breath', speak: 'I need a deep breath', category: 'verb', symbol: '\u2248' },
            { id: 'qsn7', label: 'Quiet spot', speak: 'I need a quiet spot', category: 'noun', symbol: '\u2302' },
            { id: 'qsn8', label: 'Stand up', speak: 'I need to stand up', category: 'verb', symbol: '\u2191' },
            { id: 'qsn9', label: 'Heavy work', speak: 'I need heavy work', category: 'verb', symbol: '\u270B' },
            { id: 'qsn10', label: 'Water', speak: 'I need water', category: 'noun', symbol: '\uD83D\uDCA7' },
          ],
        },
      ],
    },
    {
      id: 'qb_communication_repair',
      quickBoard: true,
      name: 'Communication Repair',
      audience: 'Quick Board \u00b7 Self-Advocacy',
      gridLayout: '4x4',
      summary: '8 self-advocacy buttons to pause, request repetition, ask for extra processing time, or clarify meaning.',
      title: 'Communication Repair Quick Board',
      lang: 'en',
      defaultHomeLanguages: [],
      suggestedGlossary: {
        Again: { es: 'Otra vez', ar: '\u0645\u0631\u0629 \u0623\u062e\u0631\u0649' },
        Wait: { es: 'Espera', ar: '\u0627\u0646\u062a\u0638\u0631' },
        Time: { es: 'M\u00e1s tiempo', ar: '\u0648\u0642\u062a \u0623\u0643\u062b\u0631' },
        Show: { es: 'Mu\u00e9strame', ar: '\u0623\u0631\u0646\u064a' },
        Help: { es: 'Ay\u00fadame', ar: '\u0633\u0627\u0639\u062f\u0646\u064a' },
        Understand: { es: 'Entender', ar: '\u0623\u0641\u0647\u0645' },
      },
      folders: [
        {
          id: 'comm_repair',
          name: 'Communication Repair',
          kind: 'core',
          tiles: [
            { id: 'qcr1', label: 'Say that again', speak: 'Please say that again', category: 'social', symbol: '\u21BA' },
            { id: 'qcr2', label: 'Wait please', speak: 'Wait please', category: 'social', symbol: '\u23F3' },
            { id: 'qcr3', label: 'I need more time', speak: 'I need more time', category: 'verb', symbol: '\u23F1' },
            { id: 'qcr4', label: 'Show me', speak: 'Please show me', category: 'verb', symbol: '\uD83D\uDC40' },
            { id: 'qcr5', label: 'Help me', speak: 'Please help me', category: 'verb', symbol: '\uD83E\uDD1D' },
            { id: 'qcr6', label: 'Different word', speak: 'Let me try a different word', category: 'noun', symbol: '\u21C4' },
            { id: 'qcr7', label: "I don't understand", speak: "I don't understand", category: 'question', symbol: '?' },
            { id: 'qcr8', label: "That's not what I meant", speak: "That's not what I meant", category: 'social', symbol: '\u2717' },
          ],
        },
      ],
    },
  ];

  function quickBoards() {
    return QUICK_BOARDS.map(function (s) {
      return Object.assign({}, s, {
        defaultHomeLanguages: Array.isArray(s.defaultHomeLanguages) ? s.defaultHomeLanguages.slice() : [],
        suggestedGlossary: s.suggestedGlossary && typeof s.suggestedGlossary === 'object' ? JSON.parse(JSON.stringify(s.suggestedGlossary)) : {},
        folders: normalizeFolders(s.folders),
      });
    });
  }

  function starterById(id) {
    var want = str(id).trim();
    for (var i = 0; i < STARTERS.length; i++) {
      if (STARTERS[i].id === want) return starters()[i];
    }
    var qbs = quickBoards();
    for (var j = 0; j < qbs.length; j++) {
      if (qbs[j].id === want) return qbs[j];
    }
    return starters()[0];
  }

  function validateMediaDataUri(uri, kind) {
    var s = str(uri).trim();
    if (!s) return '';
    if (kind === 'image') {
      if (s.length > 600000) return '';
      if (/^data:image\/(?:png|jpeg|jpg|webp|gif)(?:;[a-z0-9._+-]+(?:=[a-z0-9._+-]+)?)*;base64,[A-Za-z0-9+/=\s]+$/i.test(s)) return s;
      // 2026-11-27 (Item 2.7) & Wave 159: accept strictly verified offline SymbolBank SVG data URIs
      // (zero scripts, namespace-prefixed active tags, quote-adjacent handlers, DOCTYPE/ENTITY, PIs, or external refs).
      if (/^data:image\/svg\+xml;charset=utf-8,/i.test(s)) {
        var decoded = '';
        try { decoded = decodeURIComponent(s.slice(s.indexOf(',') + 1)); } catch (_) { return ''; }
        var stripped = decoded.replace(/^\s*<\?xml\s[^>]*\?>/i, '').replace(/^(?:\s*<!--[\s\S]*?-->)+/, '').trim();
        if (!/^\s*<svg[\s>]/i.test(stripped) || !/<\/svg>\s*$/i.test(stripped)) return '';
        if (decoded.indexOf('\\') >= 0) return '';
        if (/<!(?:doctype|entity)/i.test(decoded)) return '';
        if (/<\?(?!xml\s)/i.test(decoded)) return '';
        var plain = decoded.replace(/&#x([0-9a-f]+);?/gi, function (_, hex) { return String.fromCharCode(parseInt(hex, 16) & 0xFFFF); })
          .replace(/&#(\d+);?/g, function (_, dec) { return String.fromCharCode(Number(dec) & 0xFFFF); })
          .replace(/&(colon|newline|tab);/gi, function (_, name) { return name.toLowerCase() === 'colon' ? ':' : ''; });
        var packed = plain.replace(/[\x00-\x20]+/g, '');
        var bareVal = function (val) { return String(val || '').replace(/[\x00-\x20]+/g, ''); };
        if (/<\s*(?:[^\s<>"'=/:]+:)?(?:script|foreignObject|iframe|object|embed|audio|video|set|animate\w*|handler|listener|use|style)\b/i.test(plain)) return '';
        if (/[\s"'\/]on[a-z]+\s*=/i.test(plain)) return '';
        if (/(?:java|vb|live)script:|data\s*:\s*text\/html/i.test(packed)) return '';
        if (/xml:base\s*=/i.test(plain)) return '';
        if (/[\s"'\/]src(?:doc)?\s*=/i.test(plain)) return '';
        if (/(?:-(?:webkit|moz)-)?image-set\s*\(/i.test(plain)) return '';
        var m, hrefRe = /(?:[\s"'\/])(?:[^\s<>"'=/:]+:)?href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]*))/gi;
        while ((m = hrefRe.exec(plain))) {
          if (bareVal(m[1] != null ? m[1] : m[2] != null ? m[2] : m[3]).charAt(0) !== '#') return '';
        }
        var urlRe = /url\s*\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))/gi;
        while ((m = urlRe.exec(plain))) {
          if (bareVal(m[1] != null ? m[1] : m[2] != null ? m[2] : m[3]).charAt(0) !== '#') return '';
        }
        if (/@import\b/i.test(plain)) return '';
        return s;
      }
      return '';
    }
    if (kind === 'audio') {
      if (!/^data:audio\/(?:mpeg|mp3|wav|x-wav|ogg|webm|mp4|aac|m4a)(?:;[a-z0-9._+-]+(?:=[a-z0-9._+-]+)?)*;base64,[A-Za-z0-9+/=\s]+$/i.test(s)) return '';
      if (s.length > 1500000) return '';
      return s;
    }
    return '';
  }

  // ---------------------------------------------------------------------------
  // Self-Contained Student Adapter: aac_board (ZERO outer closures!)
  // ---------------------------------------------------------------------------
  function renderAacBoard(item, ctx) {
    var L = ctx.L || {};
    var el = ctx.el;
    var root = ctx.root;
    var win = typeof window !== 'undefined' ? window : null;
    var doc = root && root.ownerDocument ? root.ownerDocument : (typeof document !== 'undefined' ? document : null);
    var syn = win && win.speechSynthesis ? win.speechSynthesis : null;

    var folders = Array.isArray(item.folders) && item.folders.length ? item.folders : [{ id: 'core', name: 'Core Words', kind: 'core', tiles: [] }];
    var cols = Math.max(2, Math.min(6, Number(item.cols) || 4));
    var boardLang = String(item.lang || 'en').toLowerCase();

    var activeFolderIdx = 0;
    var strip = [];
    var lastClearedStrip = [];
    var speakOnTap = item.speakOnTap !== false;
    var mobileReflow = false;
    var muted = false;
    var voiceRate = Number(item.defaultRate) > 0 ? Number(item.defaultRate) : 1;
    var coreTaps = 0;
    var fringeTaps = 0;
    var messagesSpoken = 0;
    var recentMessages = [];
    var lastSpokenEntry = null;
    var speakGen = 0;
    var disposed = false;

    var isBoardRtl = function () {
      var dirNode = root && typeof root.closest === 'function' ? root.closest('[dir]') : null;
      var rDir = dirNode && dirNode.getAttribute ? String(dirNode.getAttribute('dir') || '').toLowerCase() : '';
      if (rDir === 'rtl') return true;
      if (rDir === 'ltr') return false;
      var dDir = doc && doc.documentElement && doc.documentElement.getAttribute ? String(doc.documentElement.getAttribute('dir') || '').toLowerCase() : '';
      if (dDir === 'rtl') return true;
      return /^(ar|fa|he|iw|ur|ps|sd|yi|ckb|dv|ug|ku)(?:[-_]|$)/i.test(boardLang);
    };
    var effectiveCols = function () {
      var isNarrow = false;
      try {
        isNarrow = !!(win && typeof win.matchMedia === 'function' && win.matchMedia('(max-width: 600px)').matches);
      } catch (_) {}
      if (mobileReflow && isNarrow) {
        if (cols >= 5) return 3;
        if (cols === 4) return 2;
      }
      return cols;
    };

    // --- Local-only speechSynthesis engine (strictly localService === true) ---
    var getLocalVoices = function () {
      if (!syn || typeof syn.getVoices !== 'function') return [];
      var list = [];
      try { list = syn.getVoices() || []; } catch (_) { list = []; }
      return list.filter(function (v) { return v && v.localService === true; });
    };
    var pickLocalVoice = function (langCode) {
      var locals = getLocalVoices();
      if (!locals.length) return null;
      var norm = function (c) { return String(c || '').trim().toLowerCase().replace(/_/g, '-'); };
      var wantFull = norm(langCode || boardLang || 'en');
      var want = wantFull.split('-')[0] || 'en';
      var findMatch = function (full, base) {
        if (full && full.indexOf('-') > 0) {
          for (var e = 0; e < locals.length; e++) {
            if (norm(locals[e].lang) === full) return locals[e];
          }
        }
        for (var i = 0; i < locals.length; i++) {
          var vl = norm(locals[i].lang);
          if (vl === base || vl.indexOf(base + '-') === 0) return locals[i];
        }
        return null;
      };
      var hit = findMatch(wantFull, want);
      if (hit) return hit;
      var boardFull = norm(boardLang || 'en');
      var baseWant = boardFull.split('-')[0] || 'en';
      return findMatch(boardFull, baseWant) || locals[0] || null;
    };
    var stopSpeech = function () {
      speakGen++;
      try { if (syn && typeof syn.cancel === 'function') syn.cancel(); } catch (_) {}
      try { if (typeof ctx.stop === 'function') ctx.stop(); } catch (_) {}
    };
    var effectiveRate = function () {
      var toolSpeed = typeof ctx.speedRate === 'function' ? Number(ctx.speedRate()) || 1 : 1;
      return Math.max(0.5, Math.min(2, Math.round(voiceRate * toolSpeed * 100) / 100));
    };
    var speakText = function (text, langCode) {
      var phrase = String(text || '').trim();
      if (!phrase || muted) return false;
      var voice = pickLocalVoice(langCode);
      if (!syn || !voice || !win || typeof win.SpeechSynthesisUtterance !== 'function') {
        updateVoiceBanner();
        return false;
      }
      stopSpeech();
      speakGen++;
      var u = new win.SpeechSynthesisUtterance(phrase);
      u.voice = voice;
      u.lang = voice.lang || langCode || boardLang || 'en';
      u.rate = effectiveRate();
      try {
        syn.speak(u);
        return true;
      } catch (_) {
        return false;
      }
    };

    var hasAnyEmbeddedAudio = folders.some(function (f) {
      return Array.isArray(f.tiles) && f.tiles.some(function (t) { return !!t.audioId; });
    });

    // --- UI Containers ---
    var voiceBanner = el('p', { class: 'aac-banner', role: 'status', 'aria-live': 'polite', 'data-aac-voice-banner': '' });
    var updateVoiceBanner = function () {
      if (muted) {
        voiceBanner.hidden = false;
        voiceBanner.className = 'aac-banner is-warn';
        voiceBanner.textContent = L.aac_muted_banner || 'Speech is muted. Tap Unmute speech to hear words aloud.';
        return;
      }
      var hasLocal = !!pickLocalVoice(boardLang);
      if (!hasLocal && !hasAnyEmbeddedAudio) {
        voiceBanner.hidden = false;
        voiceBanner.className = 'aac-banner is-warn';
        voiceBanner.textContent = L.aac_no_voice_banner || 'No built-in device voice is available in this browser. Buttons still build visible sentences on screen.';
      } else if (!hasLocal && hasAnyEmbeddedAudio) {
        voiceBanner.hidden = false;
        voiceBanner.className = 'aac-banner is-info';
        voiceBanner.textContent = L.aac_clips_only_banner || 'Recorded teacher clips will play on this device. No extra device speech voice was detected.';
      } else {
        voiceBanner.hidden = true;
        voiceBanner.className = 'aac-banner';
        voiceBanner.textContent = '';
      }
    };

    var onVoicesChanged = function () { if (!disposed) updateVoiceBanner(); };
    if (syn && typeof syn.addEventListener === 'function') {
      try { syn.addEventListener('voiceschanged', onVoicesChanged); } catch (_) {}
    }

    // --- Sentence Strip ---
    var stripWrap = el('section', { class: 'aac-strip-wrap', 'aria-label': L.aac_strip_label || 'Message sentence strip' });
    var stripBox = el('div', { class: 'aac-strip', 'data-aac-strip': '', role: 'region', 'aria-label': L.aac_strip_words || 'Selected words', 'aria-live': 'polite' });
    var stripActions = el('div', { class: 'aac-strip-actions' });

    var locked = false;
    var speakSentence = function () {
      if (locked) return;
      if (!strip.length) {
        ctx.announce(L.aac_empty_strip || 'Add words to the message strip first.');
        return;
      }
      var sentence = strip.map(function (tok) { return tok.speak || tok.label; }).join(' ');
      messagesSpoken++;
      if (ctx.support) ctx.support('aac_sentence_spoken');
      recentMessages.unshift(sentence);
      if (recentMessages.length > 5) recentMessages.pop();
      var allClips = !muted && strip.every(function (tok) { return !!tok.audioId; });
      var someClips = strip.map(function (tok) { return tok.audioId; }).filter(Boolean);
      var firstLang = strip[0] && strip[0].lang ? strip[0].lang : boardLang;
      lastSpokenEntry = { text: sentence, lang: firstLang, allClips: strip.every(function (tok) { return !!tok.audioId; }), clips: someClips };
      paintStrip();
      paintStats();

      if (allClips && typeof ctx.playAll === 'function') {
        if (ctx.support) ctx.support('aac_audio_clip');
        stopSpeech();
        try { ctx.playAll(someClips); } catch (_) {}
      } else if (!speakText(sentence, firstLang) && !muted && someClips.length && typeof ctx.playAll === 'function') {
        if (ctx.support) ctx.support('aac_audio_clip');
        stopSpeech();
        try { ctx.playAll(someClips); } catch (_) {}
      }
      ctx.announce((L.aac_spoken_prefix || 'Message: ') + sentence);
    };

    var repeatLastMessage = function () {
      if (locked) return;
      var lastTxt = recentMessages[0] || (lastSpokenEntry && lastSpokenEntry.text) || '';
      if (!lastTxt) {
        ctx.announce(L.aac_no_recent || 'No previous message to repeat yet.');
        return;
      }
      messagesSpoken++;
      if (ctx.support) ctx.support('aac_repeat_last');
      paintStats();
      var entry = lastSpokenEntry || { text: lastTxt, lang: boardLang, allClips: false, clips: [] };
      if (!muted && entry.allClips && entry.clips.length && typeof ctx.playAll === 'function') {
        if (ctx.support) ctx.support('aac_audio_clip');
        stopSpeech();
        try { ctx.playAll(entry.clips); } catch (_) {}
      } else if (!speakText(lastTxt, entry.lang || boardLang) && !muted && entry.clips && entry.clips.length && typeof ctx.playAll === 'function') {
        if (ctx.support) ctx.support('aac_audio_clip');
        stopSpeech();
        try { ctx.playAll(entry.clips); } catch (_) {}
      }
      ctx.announce((L.aac_spoken_prefix || 'Message: ') + lastTxt);
    };

    var backspaceStrip = function () {
      if (locked) return;
      if (!strip.length) {
        ctx.announce(L.aac_empty_strip || 'Add words to the message strip first.');
        return;
      }
      var removed = strip.pop();
      paintStrip();
      ctx.announce((L.aac_removed_prefix || 'Removed ') + (removed ? removed.label : 'word') + '.');
    };

    var clearStrip = function () {
      if (locked) return;
      if (!strip.length) {
        ctx.announce(L.aac_empty_strip || 'Add words to the message strip first.');
        return;
      }
      lastClearedStrip = strip.slice();
      strip = [];
      stopSpeech();
      paintStrip();
      ctx.announce(L.aac_cleared || 'Message cleared. Press Undo clear to restore.');
    };

    var undoClearStrip = function () {
      if (locked || !lastClearedStrip.length) return;
      strip = lastClearedStrip.slice();
      lastClearedStrip = [];
      paintStrip();
      ctx.announce(L.aac_restored || 'Restored cleared message.');
    };

    var speakBtn = el('button', {
      type: 'button',
      class: 'primary aac-action-btn',
      'data-aac-speak': '',
      on: { click: speakSentence },
      text: L.aac_speak_sentence || 'Speak sentence',
    });
    var repeatBtn = el('button', {
      type: 'button',
      class: 'aac-action-btn',
      'data-aac-repeat': '',
      disabled: true,
      on: { click: repeatLastMessage },
      text: L.aac_repeat_last || 'Repeat last',
    });
    var backBtn = el('button', {
      type: 'button',
      class: 'aac-action-btn',
      'data-aac-backspace': '',
      on: { click: backspaceStrip },
      text: L.aac_backspace || 'Backspace',
    });
    var clearBtn = el('button', {
      type: 'button',
      class: 'aac-action-btn',
      'data-aac-clear': '',
      on: { click: clearStrip },
      text: L.aac_clear || 'Clear',
    });
    var undoClearBtn = el('button', {
      type: 'button',
      class: 'aac-action-btn',
      hidden: true,
      'data-aac-undo-clear': '',
      on: { click: undoClearStrip },
      text: L.aac_undo_clear || 'Undo clear',
    });

    stripActions.appendChild(speakBtn);
    stripActions.appendChild(repeatBtn);
    stripActions.appendChild(backBtn);
    stripActions.appendChild(clearBtn);
    stripActions.appendChild(undoClearBtn);
    stripWrap.appendChild(stripBox);
    stripWrap.appendChild(stripActions);

    // --- Interactive Offline Token / Star Strip (aac_token_strip) ---
    var tokenBoardOn = item.tokenBoard === true;
    var tokenTotal = Math.max(2, Math.min(10, Math.floor(Number(item.tokenTotal) || 5)));
    var tokenPrompt = String(item.tokenPrompt || 'I am working for...').trim() || 'I am working for...';
    var tokenReward = String(item.tokenReward || '').trim();
    var tokenEarned = [];
    for (var tiInit = 0; tiInit < tokenTotal; tiInit++) tokenEarned.push(false);
    var tokenWrap = null;
    var tokenSlotBtns = [];
    var tokenResetBtn = null;
    var tokenRewardInput = null;
    var tokenCountEl = null;
    var tokenStatusEl = null;

    var countTokenEarned = function () {
      var n = 0;
      for (var i = 0; i < tokenEarned.length; i++) if (tokenEarned[i]) n++;
      return n;
    };

    var paintTokenStrip = function (say, isReset) {
      if (!tokenBoardOn || !tokenWrap) return;
      var earned = countTokenEarned();
      var allEarned = earned === tokenTotal;
      tokenWrap.classList.toggle('is-complete', allEarned);
      tokenWrap.setAttribute('data-aac-token-earned', String(earned));
      tokenSlotBtns.forEach(function (btn, idx) {
        var on = !!tokenEarned[idx];
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        btn.setAttribute('aria-label', 'Star ' + (idx + 1) + ' of ' + tokenTotal + (on ? ', earned' : ', not earned'));
        btn.classList.toggle('is-earned', on);
        var starSpan = btn.querySelector('.aac-token-star');
        if (starSpan) starSpan.textContent = on ? '\u2605' : '\u2606';
      });
      if (tokenCountEl) {
        tokenCountEl.textContent = earned + ' of ' + tokenTotal + ' stars';
      }
      if (tokenResetBtn) tokenResetBtn.disabled = earned === 0;
      var rwd = tokenReward.trim() || 'your choice';
      var msg = allEarned
        ? ('All ' + tokenTotal + ' stars earned \u2014 time for ' + rwd + '!')
        : isReset
          ? ('Stars reset. 0 of ' + tokenTotal + ' stars earned.')
          : earned > 0
            ? (earned + ' of ' + tokenTotal + ' stars earned!')
            : ('0 of ' + tokenTotal + ' stars earned.');
      if (tokenStatusEl && (say || !tokenStatusEl.textContent)) {
        tokenStatusEl.textContent = msg;
      }
      if (say) ctx.announce(msg);
    };

    var toggleTokenSlot = function (idx) {
      if (locked || !tokenBoardOn || idx < 0 || idx >= tokenEarned.length) return;
      tokenEarned[idx] = !tokenEarned[idx];
      if (ctx.support) ctx.support('aac_token_toggle');
      paintTokenStrip(true, false);
    };

    var resetTokenStrip = function () {
      if (locked || !tokenBoardOn) return;
      for (var i = 0; i < tokenEarned.length; i++) tokenEarned[i] = false;
      paintTokenStrip(true, true);
    };

    if (tokenBoardOn) {
      var rewardInputId = 'aac-token-reward-' + String(item.id || 'b').replace(/[^a-z0-9_-]+/gi, '_');
      tokenWrap = el('section', {
        class: 'aac-token-strip',
        'data-aac-token-strip': '',
        'data-aac-token-total': String(tokenTotal),
        'aria-label': L.aac_token_strip_label || 'Interactive token star strip',
      });
      var tokenHead = el('div', { class: 'aac-token-head' });
      tokenHead.appendChild(el('label', { class: 'aac-token-prompt', for: rewardInputId, 'data-aac-token-prompt': '', text: tokenPrompt }));
      tokenRewardInput = el('input', {
        id: rewardInputId,
        type: 'text',
        class: 'aac-token-reward-input',
        'data-aac-token-reward': '',
        maxlength: '60',
        placeholder: L.aac_token_reward_placeholder || 'Tap a reward tile or type a reward',
        on: {
          input: function () {
            tokenReward = String(tokenRewardInput.value || '').trim();
            if (countTokenEarned() === tokenTotal) paintTokenStrip(true, false);
          },
        },
      });
      tokenRewardInput.value = tokenReward;
      tokenHead.appendChild(tokenRewardInput);
      tokenCountEl = el('span', { class: 'aac-token-count', 'data-aac-token-count': '', text: '0 of ' + tokenTotal + ' stars' });
      tokenHead.appendChild(tokenCountEl);
      tokenResetBtn = el('button', {
        type: 'button',
        class: 'aac-ctrl-btn aac-token-reset',
        'data-aac-token-reset': '',
        on: { click: resetTokenStrip },
        text: L.aac_token_reset || 'Reset stars',
      });
      tokenHead.appendChild(tokenResetBtn);
      tokenWrap.appendChild(tokenHead);

      var tokenSlotsRow = el('div', {
        class: 'aac-token-slots',
        role: 'group',
        'aria-label': L.aac_token_slots_label || 'Token star slots',
      });
      for (var si = 0; si < tokenTotal; si++) {
        (function (slotIdx) {
          var slotBtn = el('button', {
            type: 'button',
            class: 'aac-token-slot',
            'data-aac-token-slot': String(slotIdx + 1),
            'aria-pressed': 'false',
            'aria-label': 'Star ' + (slotIdx + 1) + ' of ' + tokenTotal + ', not earned',
            on: {
              click: function () { toggleTokenSlot(slotIdx); },
              keydown: function (ev) {
                var nextIdx = -1;
                var dirStep = isBoardRtl() ? -1 : 1;
                if (ev.key === 'ArrowRight') nextIdx = Math.max(0, Math.min(tokenSlotBtns.length - 1, slotIdx + dirStep));
                else if (ev.key === 'ArrowLeft') nextIdx = Math.max(0, Math.min(tokenSlotBtns.length - 1, slotIdx - dirStep));
                else if (ev.key === 'Home') nextIdx = 0;
                else if (ev.key === 'End') nextIdx = tokenSlotBtns.length - 1;
                else return;
                ev.preventDefault();
                if (tokenSlotBtns[nextIdx] && typeof tokenSlotBtns[nextIdx].focus === 'function') tokenSlotBtns[nextIdx].focus();
              },
            },
          }, [
            el('span', { class: 'aac-token-star', 'aria-hidden': 'true', text: '\u2606' }),
            el('span', { class: 'aac-token-num', text: 'Star ' + (slotIdx + 1) }),
          ]);
          tokenSlotBtns.push(slotBtn);
          tokenSlotsRow.appendChild(slotBtn);
        })(si);
      }
      tokenWrap.appendChild(tokenSlotsRow);
      tokenStatusEl = el('p', {
        class: 'aac-token-status',
        'data-aac-token-status': '',
        role: 'status',
        'aria-live': 'polite',
        text: '0 of ' + tokenTotal + ' stars earned.',
      });
      tokenWrap.appendChild(tokenStatusEl);
    }

    var paintStrip = function () {
      stripBox.textContent = '';
      if (!strip.length) {
        stripBox.appendChild(el('span', { class: 'aac-strip-empty', text: L.aac_strip_empty || 'Tap words below to build a message.' }));
      } else {
        strip.forEach(function (tok, ti) {
          var tokLang = String(tok.lang || boardLang || '').trim().toLowerCase();
          var tokRtl = /^(ar|fa|he|iw|ur|ps|sd|yi|ckb|dv|ug|ku)(?:-|$)/i.test(tokLang);
          var chipAttrs = {
            type: 'button',
            class: 'aac-chip aac-cat-' + (tok.category || 'noun'),
            'data-aac-chip': String(ti),
            'aria-label': (L.aac_chip_speak || 'Speak word: ') + tok.label,
            on: {
              click: function () {
                if (locked) return;
                if (tok.audioId && !muted && typeof ctx.play === 'function') {
                  if (ctx.support) ctx.support('aac_audio_clip');
                  stopSpeech();
                  ctx.play(tok.audioId);
                } else {
                  speakText(tok.speak || tok.label, tok.lang || boardLang);
                }
              },
            },
          };
          if (tokLang) chipAttrs.lang = tokLang;
          if (tokRtl) chipAttrs.dir = 'rtl';
          var chip = el('button', chipAttrs);
          if (tok.symbol) chip.appendChild(el('span', { class: 'aac-chip-sym', 'aria-hidden': 'true', text: tok.symbol }));
          var chipLblAttrs = { text: tok.label };
          if (tokLang) chipLblAttrs.lang = tokLang;
          if (tokRtl) chipLblAttrs.dir = 'rtl';
          chip.appendChild(el('span', chipLblAttrs));
          var rmBtn = el('button', {
            type: 'button',
            class: 'aac-chip-rm',
            'data-aac-chip-remove': String(ti),
            'aria-label': 'Remove ' + tok.label,
            on: {
              click: function () {
                if (locked) return;
                var removed = strip.splice(ti, 1)[0];
                paintStrip();
                var nextRm = strip.length
                  ? stripBox.querySelector('[data-aac-chip-remove="' + Math.min(ti, strip.length - 1) + '"]')
                  : (gridButtons[0] || stripBox);
                if (nextRm && typeof nextRm.focus === 'function') {
                  try { nextRm.focus(); } catch (_) {}
                }
                ctx.announce((L.aac_removed_prefix || 'Removed ') + (removed ? removed.label : 'word') + '.');
              },
            },
            text: '\u00d7',
          });
          stripBox.appendChild(el('span', { class: 'aac-chip-wrap', 'data-aac-chip-wrap': String(ti) }, [chip, rmBtn]));
        });
      }
      speakBtn.disabled = strip.length === 0;
      backBtn.disabled = strip.length === 0;
      clearBtn.disabled = strip.length === 0;
      repeatBtn.disabled = recentMessages.length === 0;
      if (recentMessages.length) repeatBtn.setAttribute('aria-label', 'Repeat last message: ' + recentMessages[0]);
      else repeatBtn.setAttribute('aria-label', L.aac_repeat_last || 'Repeat last');
      undoClearBtn.hidden = !(strip.length === 0 && lastClearedStrip.length > 0);
      if (typeof paintScan === 'function' && scan && scan.active) paintScan();
    };

    // --- Voice & Accessibility Controls Bar ---
    var ctrlBar = el('div', { class: 'aac-ctrl-bar', role: 'region', 'aria-label': L.aac_controls_label || 'Voice and switch scanning controls' });

    var tapSpeakBtn = el('button', {
      type: 'button',
      class: 'aac-ctrl-btn',
      'data-aac-speak-tap': '',
      'aria-pressed': speakOnTap ? 'true' : 'false',
      on: {
        click: function () {
          speakOnTap = !speakOnTap;
          tapSpeakBtn.setAttribute('aria-pressed', speakOnTap ? 'true' : 'false');
          tapSpeakBtn.textContent = speakOnTap ? (L.aac_tap_speak_on || 'Speak on tap: On') : (L.aac_tap_speak_off || 'Speak on tap: Off');
        },
      },
      text: speakOnTap ? (L.aac_tap_speak_on || 'Speak on tap: On') : (L.aac_tap_speak_off || 'Speak on tap: Off'),
    });

    var muteBtn = el('button', {
      type: 'button',
      class: 'aac-ctrl-btn',
      'data-aac-mute': '',
      'aria-pressed': 'false',
      on: {
        click: function () {
          muted = !muted;
          if (muted) stopSpeech();
          muteBtn.setAttribute('aria-pressed', muted ? 'true' : 'false');
          muteBtn.textContent = muted ? (L.aac_unmute || 'Unmute speech') : (L.aac_mute || 'Mute speech');
          updateVoiceBanner();
        },
      },
      text: L.aac_mute || 'Mute speech',
    });

    var rateId = 'aac-rate-' + String(item.id || 'b').replace(/[^a-z0-9_-]+/gi, '_');
    var rateSel = el('select', {
      id: rateId,
      class: 'aac-select',
      'data-aac-rate': '',
      on: {
        change: function () {
          voiceRate = Number(rateSel.value) || 1;
          ctx.announce('Voice speed set to ' + voiceRate + 'x.');
        },
      },
    }, [
      el('option', { value: '0.7', text: '0.7x (Slower)' }),
      el('option', { value: '0.85', text: '0.85x (Gentle)' }),
      el('option', { value: '1', text: '1.0x (Normal)' }),
      el('option', { value: '1.15', text: '1.15x (Faster)' }),
    ]);
    rateSel.value = String(voiceRate);

    // --- Row-Column Switch Scanning Engine (Auto-Scan & Two-Switch Step-Scan) ---
    var scan = {
      active: false,
      paused: false,
      mode: item.defaultScanMode === 'two_switch' ? 'two_switch' : 'auto',
      intervalMs: Math.max(600, Math.min(5000, Number(item.defaultScanMs) || 1500)),
      phase: 'row',
      rowIdx: 0,
      colIdx: 0,
      colPasses: 0,
      timer: 0,
    };

    var clearScanTimer = function () {
      if (scan.timer && win && win.clearInterval) {
        win.clearInterval(scan.timer);
      }
      scan.timer = 0;
    };

    var gridButtons = [];
    var tabBtns = [];
    var stripScanDefs = [
      { el: speakBtn, label: L.aac_speak_sentence || 'Speak sentence', activate: speakSentence },
      { el: repeatBtn, label: L.aac_repeat_last || 'Repeat last', activate: repeatLastMessage },
      { el: backBtn, label: L.aac_backspace || 'Backspace', activate: backspaceStrip },
      { el: clearBtn, label: L.aac_clear || 'Clear', activate: clearStrip },
      { el: undoClearBtn, label: L.aac_undo_clear || 'Undo clear', activate: undoClearStrip },
    ];
    var buildScanRows = function () {
      var rows = [];
      var folder = folders[activeFolderIdx] || folders[0];
      var tiles = Array.isArray(folder && folder.tiles) ? folder.tiles : [];
      var visCols = effectiveCols();
      var tileRowCount = Math.ceil(gridButtons.length / visCols);
      for (var r = 0; r < tileRowCount; r++) {
        var rItems = [];
        var start = r * visCols;
        for (var c = 0; c < visCols && start + c < gridButtons.length; c++) {
          (function (idx) {
            var t = tiles[idx];
            rItems.push({
              el: gridButtons[idx],
              label: t ? t.label : ('Button ' + (idx + 1)),
              activate: function () { if (t) activateTile(t, folder.kind); },
            });
          })(start + c);
        }
        if (rItems.length) rows.push({ kind: 'grid', label: 'Row ' + (r + 1), items: rItems });
      }
      var stripItems = stripScanDefs.filter(function (d) { return d.el && !d.el.hidden && !d.el.disabled; });
      if (stripItems.length) {
        rows.push({ kind: 'strip', label: 'Sentence strip', items: stripItems });
      }
      if (tokenBoardOn && tokenSlotBtns.length) {
        var tokItems = tokenSlotBtns.map(function (btn, ti) {
          return {
            el: btn,
            label: 'Star ' + (ti + 1) + (tokenEarned[ti] ? ' (earned)' : ''),
            activate: function () { toggleTokenSlot(ti); },
          };
        });
        if (tokenResetBtn && !tokenResetBtn.disabled) {
          tokItems.push({
            el: tokenResetBtn,
            label: L.aac_token_reset || 'Reset stars',
            activate: resetTokenStrip,
          });
        }
        rows.push({ kind: 'token', label: 'Token strip', items: tokItems });
      }
      if (folders.length >= 2 && tabBtns.length) {
        var tabItems = tabBtns.map(function (tb, fi) {
          return {
            el: tb,
            label: (folders[fi] && folders[fi].name) || ('Folder ' + (fi + 1)),
            activate: function () { switchFolder(fi, false); },
          };
        });
        rows.push({ kind: 'tabs', label: 'Folders', items: tabItems });
      }
      return rows;
    };

    var clearScanHighlights = function () {
      gridButtons.forEach(function (b) { b.classList.remove('is-scan-row', 'is-scan-cell'); b.removeAttribute('data-scan-current'); });
      stripScanDefs.forEach(function (d) { if (d.el) { d.el.classList.remove('is-scan-row', 'is-scan-cell'); d.el.removeAttribute('data-scan-current'); } });
      tokenSlotBtns.forEach(function (b) { b.classList.remove('is-scan-row', 'is-scan-cell'); b.removeAttribute('data-scan-current'); });
      if (tokenResetBtn) { tokenResetBtn.classList.remove('is-scan-row', 'is-scan-cell'); tokenResetBtn.removeAttribute('data-scan-current'); }
      tabBtns.forEach(function (tb) { tb.classList.remove('is-scan-row', 'is-scan-cell'); tb.removeAttribute('data-scan-current'); });
    };

    var paintScan = function () {
      clearScanHighlights();
      if (!scan.active) return;
      var rows = buildScanRows();
      if (!rows.length) return;
      if (scan.rowIdx >= rows.length) scan.rowIdx = 0;
      var row = rows[scan.rowIdx];
      row.items.forEach(function (it) { if (it.el) it.el.classList.add('is-scan-row'); });
      if (scan.phase === 'cell') {
        var ci = Math.min(scan.colIdx, row.items.length - 1);
        var target = row.items[ci];
        if (target && target.el) {
          target.el.classList.add('is-scan-cell');
          target.el.setAttribute('data-scan-current', 'cell');
        }
      } else if (row.items.length && row.items[0].el) {
        row.items[0].el.setAttribute('data-scan-current', 'row');
      }
    };

    var announceScanState = function () {
      if (!scan.active) return;
      var rows = buildScanRows();
      if (!rows.length) return;
      if (scan.rowIdx >= rows.length) scan.rowIdx = 0;
      var row = rows[scan.rowIdx];
      if (scan.phase === 'row') {
        var names = row.items.map(function (it) { return it.label; }).filter(Boolean).join(', ');
        ctx.announce(row.label + ': ' + names);
      } else {
        var ci = Math.min(scan.colIdx, row.items.length - 1);
        var itemObj = row.items[ci];
        if (itemObj) ctx.announce('Button: ' + itemObj.label);
      }
    };

    var scanAdvance = function () {
      if (!scan.active || scan.paused) return;
      var rows = buildScanRows();
      var rCount = rows.length;
      if (!rCount) return;
      if (scan.phase === 'row') {
        scan.rowIdx = (scan.rowIdx + 1) % rCount;
      } else {
        if (scan.rowIdx >= rCount) scan.rowIdx = 0;
        var rowItems = rows[scan.rowIdx].items;
        scan.colIdx++;
        if (scan.colIdx >= rowItems.length) {
          scan.colIdx = 0;
          scan.colPasses++;
          if (scan.colPasses >= 2) {
            scan.phase = 'row';
            scan.colPasses = 0;
            scan.rowIdx = (scan.rowIdx + 1) % rCount;
          }
        }
      }
      paintScan();
      announceScanState();
    };

    var scheduleAutoScan = function () {
      clearScanTimer();
      if (scan.active && !scan.paused && scan.mode === 'auto' && win && win.setInterval) {
        scan.timer = win.setInterval(scanAdvance, scan.intervalMs);
      }
    };

    var activateTile = function (tile, folderKind) {
      if (locked || !tile) return;
      if (folderKind === 'core') {
        coreTaps++;
        if (ctx.support) ctx.support('aac_core_tap');
      } else {
        fringeTaps++;
        if (ctx.support) ctx.support('aac_fringe_tap');
      }
      if (tokenBoardOn) {
        var activeF = folders[activeFolderIdx] || folders[0];
        var isRewardTile = (activeF && (activeF.id === 'token_choices' || /working\s+for/i.test(activeF.name || '')))
          || /^i am working for\s+/i.test(String(tile.speak || ''));
        if (isRewardTile && tile.label) {
          tokenReward = String(tile.label).trim();
          if (tokenRewardInput) tokenRewardInput.value = tokenReward;
          if (countTokenEarned() === tokenTotal) paintTokenStrip(false, false);
        }
      }
      strip.push({
        id: tile.id,
        label: tile.label,
        speak: tile.speak || tile.label,
        category: tile.category || 'noun',
        symbol: tile.symbol || '',
        lang: tile.lang || boardLang,
        audioId: tile.audioId || '',
      });
      paintStrip();
      paintStats();
      if (speakOnTap && !muted) {
        if (tile.audioId && typeof ctx.play === 'function') {
          if (ctx.support) ctx.support('aac_audio_clip');
          stopSpeech();
          try { ctx.play(tile.audioId); } catch (_) {}
        } else {
          speakText(tile.speak || tile.label, tile.lang || boardLang);
        }
      }
      ctx.announce('Added ' + tile.label + ' to message.');
    };

    var scanSelect = function () {
      if (!scan.active) return;
      var rows = buildScanRows();
      if (!rows.length) return;
      if (scan.paused) {
        scan.paused = false;
        syncScanControls();
        scheduleAutoScan();
      }
      if (scan.phase === 'row') {
        scan.phase = 'cell';
        scan.colIdx = 0;
        scan.colPasses = 0;
        paintScan();
        announceScanState();
        scheduleAutoScan();
      } else {
        if (scan.rowIdx >= rows.length) scan.rowIdx = 0;
        var row = rows[scan.rowIdx];
        var ci = Math.min(scan.colIdx, row.items.length - 1);
        var chosenItem = row.items[ci];
        if (chosenItem && !(chosenItem.el && chosenItem.el.disabled) && typeof chosenItem.activate === 'function') chosenItem.activate();
        scan.phase = 'row';
        scan.colIdx = 0;
        scan.colPasses = 0;
        paintScan();
        scheduleAutoScan();
      }
    };

    var scanToggleBtn = null;
    var scanPauseBtn = null;
    var scanSelectBtn = null;
    var scanNextBtn = null;
    var scanModeSel = null;
    var scanIntervalSel = null;
    var scanStatusLine = el('p', { class: 'aac-scan-status', hidden: true, 'data-aac-scan-status': '' });

    var onScanKey = function (ev) {
      if (!scan.active || disposed || ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing || ev.keyCode === 229) return;
      if (ev.key === 'Escape' || ev.key === 'Esc') {
        ev.preventDefault();
        ev.stopPropagation();
        stopScan(true);
        return;
      }
      var tgt = ev.target;
      var isGridTile = !!(tgt && tgt.closest && tgt.closest('[data-aac-tile]'));
      var isScanNext = !!(tgt && (tgt === scanNextBtn || (tgt.closest && tgt.closest('[data-aac-scan-next]'))));
      var isScanCtrl = !!(isScanNext || (tgt && (tgt === scanSelectBtn || (tgt.closest && tgt.closest('[data-aac-scan-select]')))));
      var isOtherCtrl = !!(tgt && !isGridTile && !isScanCtrl
        && ((tgt.closest && tgt.closest('button,a,summary,select,input,textarea,[role="tab"]'))
          || /^(?:BUTTON|A|SUMMARY|SELECT|INPUT|TEXTAREA)$/.test(tgt.tagName || '')));
      if (isOtherCtrl) return;
      if (ev.key === ' ' || ev.key === 'Spacebar' || ev.key === 'Enter') {
        ev.preventDefault();
        ev.stopPropagation();
        if (isScanNext && scan.mode === 'two_switch') scanAdvance();
        else scanSelect();
      } else if (scan.mode === 'two_switch' && (ev.key === 'ArrowRight' || ev.key === 'ArrowDown')) {
        ev.preventDefault();
        ev.stopPropagation();
        scanAdvance();
      }
    };

    var syncScanControls = function () {
      if (scanToggleBtn) {
        scanToggleBtn.setAttribute('aria-pressed', scan.active ? 'true' : 'false');
        scanToggleBtn.textContent = scan.active ? (L.aac_scan_stop || 'Stop switch scan') : (L.aac_scan_start || 'Start switch scan');
      }
      if (scanPauseBtn) {
        scanPauseBtn.hidden = !scan.active || scan.mode !== 'auto';
        scanPauseBtn.setAttribute('aria-pressed', scan.paused ? 'true' : 'false');
        scanPauseBtn.textContent = scan.paused ? (L.aac_scan_resume || 'Resume scan') : (L.aac_scan_pause || 'Pause scan');
      }
      if (scanSelectBtn) scanSelectBtn.hidden = !scan.active;
      if (scanNextBtn) scanNextBtn.hidden = !scan.active || scan.mode !== 'two_switch';
      if (scanStatusLine) {
        scanStatusLine.hidden = !scan.active;
        scanStatusLine.textContent = scan.mode === 'auto'
          ? (scan.paused ? 'Auto-scan paused. Press Resume scan or Select (Space/Enter).' : 'Row-column auto-scan active: press Space or Enter to select highlighted row, then button. Esc stops.')
          : 'Two-switch step-scan active: press Next (ArrowRight/Down) to move, and Select (Space/Enter) to choose. Esc stops.';
      }
    };

    var startScan = function () {
      if (locked || scan.active) return;
      scan.active = true;
      scan.paused = false;
      scan.phase = 'row';
      scan.rowIdx = 0;
      scan.colIdx = 0;
      scan.colPasses = 0;
      if (ctx.support) ctx.support('aac_scan_used');
      if (doc) doc.addEventListener('keydown', onScanKey, true);
      syncScanControls();
      paintScan();
      announceScanState();
      scheduleAutoScan();
      if (scanSelectBtn && typeof scanSelectBtn.focus === 'function') scanSelectBtn.focus();
    };

    var stopScan = function (restoreFocus) {
      if (!scan.active) return;
      scan.active = false;
      scan.paused = false;
      clearScanTimer();
      if (doc) doc.removeEventListener('keydown', onScanKey, true);
      syncScanControls();
      paintScan();
      ctx.announce('Switch scanning stopped.');
      if (restoreFocus && scanToggleBtn && typeof scanToggleBtn.focus === 'function') scanToggleBtn.focus();
    };

    scanToggleBtn = el('button', {
      type: 'button',
      class: 'aac-ctrl-btn',
      'data-aac-scan-toggle': '',
      'aria-pressed': 'false',
      on: { click: function () { if (scan.active) stopScan(false); else startScan(); } },
      text: L.aac_scan_start || 'Start switch scan',
    });

    var scanModeId = 'aac-scan-mode-' + String(item.id || 'b').replace(/[^a-z0-9_-]+/gi, '_');
    scanModeSel = el('select', {
      id: scanModeId,
      class: 'aac-select',
      'data-aac-scan-mode': '',
      on: {
        change: function () {
          scan.mode = scanModeSel.value === 'two_switch' ? 'two_switch' : 'auto';
          if (scan.active) {
            scan.paused = false;
            scan.phase = 'row';
            scan.colIdx = 0;
            syncScanControls();
            paintScan();
            scheduleAutoScan();
          }
        },
      },
    }, [
      el('option', { value: 'auto', text: 'Auto-scan (1 switch)' }),
      el('option', { value: 'two_switch', text: 'Step-scan (2 switches)' }),
    ]);
    scanModeSel.value = scan.mode;

    var scanIntId = 'aac-scan-int-' + String(item.id || 'b').replace(/[^a-z0-9_-]+/gi, '_');
    scanIntervalSel = el('select', {
      id: scanIntId,
      class: 'aac-select',
      'data-aac-scan-interval': '',
      on: {
        change: function () {
          scan.intervalMs = Math.max(600, Math.min(5000, Number(scanIntervalSel.value) || 1500));
          if (scan.active) scheduleAutoScan();
        },
      },
    }, [
      el('option', { value: '1000', text: '1.0 s' }),
      el('option', { value: '1500', text: '1.5 s' }),
      el('option', { value: '2000', text: '2.0 s' }),
      el('option', { value: '3000', text: '3.0 s' }),
    ]);
    scanIntervalSel.value = String(scan.intervalMs);

    scanPauseBtn = el('button', {
      type: 'button',
      class: 'aac-ctrl-btn',
      hidden: true,
      'data-aac-scan-pause': '',
      'aria-pressed': 'false',
      on: {
        click: function () {
          if (!scan.active) return;
          scan.paused = !scan.paused;
          syncScanControls();
          if (scan.paused) clearScanTimer(); else scheduleAutoScan();
        },
      },
      text: L.aac_scan_pause || 'Pause scan',
    });

    scanSelectBtn = el('button', {
      type: 'button',
      class: 'primary aac-ctrl-btn',
      hidden: true,
      'data-aac-scan-select': '',
      on: { click: scanSelect },
      text: L.aac_scan_select || 'Select (Switch 1)',
    });

    scanNextBtn = el('button', {
      type: 'button',
      class: 'aac-ctrl-btn',
      hidden: true,
      'data-aac-scan-next': '',
      on: { click: scanAdvance },
      text: L.aac_scan_next || 'Next (Switch 2)',
    });

    var reflowBtn = cols >= 4 ? el('button', {
      type: 'button',
      class: 'aac-ctrl-btn',
      'data-aac-reflow': '',
      'aria-pressed': 'false',
      on: {
        click: function () {
          mobileReflow = !mobileReflow;
          reflowBtn.setAttribute('aria-pressed', mobileReflow ? 'true' : 'false');
          reflowBtn.textContent = mobileReflow ? 'Small-screen reflow: On' : 'Small-screen reflow: Off';
          gridWrap.classList.toggle('aac-mobile-reflow', mobileReflow);
          if (scan.active) { scan.phase = 'row'; scan.rowIdx = 0; scan.colIdx = 0; paintScan(); }
          ctx.announce(mobileReflow ? 'Small-screen grid reflow enabled.' : 'Fixed ' + cols + '-column motor plan locked.');
        },
      },
      text: 'Small-screen reflow: Off',
    }) : null;

    ctrlBar.appendChild(tapSpeakBtn);
    ctrlBar.appendChild(muteBtn);
    ctrlBar.appendChild(el('span', { class: 'aac-ctrl-grp' }, [
      el('label', { for: rateId, class: 'aac-ctrl-lbl', text: 'Voice speed' }),
      rateSel,
    ]));
    ctrlBar.appendChild(scanToggleBtn);
    ctrlBar.appendChild(el('span', { class: 'aac-ctrl-grp' }, [
      el('label', { for: scanModeId, class: 'aac-ctrl-lbl', text: 'Scan' }),
      scanModeSel,
    ]));
    ctrlBar.appendChild(el('span', { class: 'aac-ctrl-grp' }, [
      el('label', { for: scanIntId, class: 'aac-ctrl-lbl', text: 'Pace' }),
      scanIntervalSel,
    ]));
    if (reflowBtn) ctrlBar.appendChild(reflowBtn);
    ctrlBar.appendChild(scanSelectBtn);
    ctrlBar.appendChild(scanNextBtn);
    ctrlBar.appendChild(scanPauseBtn);

    // --- Core / Fringe Folder Tabs ---
    var tabList = el('div', { class: 'aac-tabs', role: 'tablist', 'aria-label': L.aac_folders_label || 'Word folders', 'data-aac-tabs': '' });
    var panelId = 'aac-panel-' + String(item.id || 'b').replace(/[^a-z0-9_-]+/gi, '_');
    var gridWrap = el('div', {
      id: panelId,
      class: 'aac-grid aac-cols-' + cols,
      role: 'group',
      'data-aac-grid': '',
    });

    var syncTabs = function () {
      var multi = folders.length >= 2;
      tabList.hidden = !multi;
      tabBtns.forEach(function (tb, fi) {
        var selected = fi === activeFolderIdx;
        var f = folders[fi];
        tb.className = 'aac-tab' + (selected ? ' is-active' : '') + (f && f.kind === 'core' ? ' is-core' : ' is-fringe');
        tb.setAttribute('aria-selected', selected ? 'true' : 'false');
        tb.setAttribute('tabindex', selected ? '0' : '-1');
      });
      if (multi && tabBtns[activeFolderIdx]) {
        gridWrap.setAttribute('role', 'tabpanel');
        gridWrap.setAttribute('aria-labelledby', tabBtns[activeFolderIdx].id);
        gridWrap.removeAttribute('aria-label');
      } else {
        gridWrap.setAttribute('role', 'group');
        gridWrap.removeAttribute('aria-labelledby');
        gridWrap.setAttribute('aria-label', ((folders[activeFolderIdx] && folders[activeFolderIdx].name) || 'Board') + ' communication buttons');
      }
    };

    var switchFolder = function (idx, moveFocus) {
      if (locked) return;
      activeFolderIdx = Math.max(0, Math.min(folders.length - 1, idx));
      if (ctx.support) ctx.support('aac_tab_switch');
      scan.phase = 'row';
      scan.rowIdx = 0;
      scan.colIdx = 0;
      scan.colPasses = 0;
      syncTabs();
      paintGrid();
      if (scan.active) {
        paintScan();
        scheduleAutoScan();
      }
      if (moveFocus && tabBtns[activeFolderIdx] && typeof tabBtns[activeFolderIdx].focus === 'function') {
        tabBtns[activeFolderIdx].focus();
      }
      ctx.announce('Showing ' + folders[activeFolderIdx].name + ' folder.');
    };

    var paintTabs = function () {
      tabList.textContent = '';
      tabBtns = [];
      folders.forEach(function (f, fi) {
        var tb = el('button', {
          type: 'button',
          role: 'tab',
          id: panelId + '-tab-' + fi,
          class: 'aac-tab',
          'aria-selected': 'false',
          'aria-controls': panelId,
          tabindex: '-1',
          'data-aac-tab': f.id,
          on: {
            click: function () { switchFolder(fi, false); },
            keydown: function (ev) {
              var dirStep = isBoardRtl() ? -1 : 1;
              if (ev.key === 'ArrowRight') { ev.preventDefault(); switchFolder((fi + dirStep + folders.length) % folders.length, true); }
              else if (ev.key === 'ArrowLeft') { ev.preventDefault(); switchFolder((fi - dirStep + folders.length) % folders.length, true); }
              else if (ev.key === 'Home') { ev.preventDefault(); switchFolder(0, true); }
              else if (ev.key === 'End') { ev.preventDefault(); switchFolder(folders.length - 1, true); }
            },
          },
          text: f.name,
        });
        tabBtns.push(tb);
        tabList.appendChild(tb);
      });
      syncTabs();
    };

    var paintGrid = function () {
      var folder = folders[activeFolderIdx] || folders[0];
      var tiles = Array.isArray(folder.tiles) ? folder.tiles : [];
      gridWrap.textContent = '';
      if (folders.length < 2) gridWrap.setAttribute('aria-label', folder.name + ' communication buttons');
      gridButtons = [];

      tiles.forEach(function (tile, idx) {
        var r = Math.floor(idx / cols);
        var c = idx % cols;
        var cat = tile.category || 'noun';
        var tileLang = String(tile.lang || boardLang || '').trim().toLowerCase();
        var tileRtl = /^(ar|fa|he|iw|ur|ps|sd|yi|ckb|dv|ug|ku)(?:-|$)/i.test(tileLang);
        var btnAttrs = {
          type: 'button',
          class: 'aac-tile aac-cat-' + cat,
          'data-aac-tile': tile.id,
          'data-aac-cat': cat,
          'data-aac-pos': r + '-' + c,
          on: {
            click: function () { activateTile(tile, folder.kind); },
            keydown: function (ev) {
              var nextIdx = -1;
              var dirStep = isBoardRtl() ? -1 : 1;
              var visCols = effectiveCols();
              if (ev.key === 'ArrowRight') nextIdx = Math.max(0, Math.min(tiles.length - 1, idx + dirStep));
              else if (ev.key === 'ArrowLeft') nextIdx = Math.max(0, Math.min(tiles.length - 1, idx - dirStep));
              else if (ev.key === 'ArrowDown') nextIdx = idx + visCols < tiles.length ? idx + visCols : idx;
              else if (ev.key === 'ArrowUp') nextIdx = idx - visCols >= 0 ? idx - visCols : idx;
              else if (ev.key === 'Home') nextIdx = 0;
              else if (ev.key === 'End') nextIdx = tiles.length - 1;
              else return;
              ev.preventDefault();
              if (gridButtons[nextIdx] && typeof gridButtons[nextIdx].focus === 'function') gridButtons[nextIdx].focus();
            },
          },
        };
        if (tileLang) btnAttrs.lang = tileLang;
        if (tileRtl) btnAttrs.dir = 'rtl';
        var btn = el('button', btnAttrs);

        var imgUri = tile.imageId && typeof ctx.image === 'function' ? ctx.image(tile.imageId) : null;
        if (imgUri && String(imgUri).indexOf('data:image/') === 0) {
          btn.appendChild(el('img', { class: 'aac-tile-img', src: imgUri, alt: '', 'aria-hidden': 'true' }));
        } else if (tile.symbol) {
          btn.appendChild(el('span', { class: 'aac-tile-sym', 'aria-hidden': 'true', text: tile.symbol }));
        }
        var lblAttrs = { class: 'aac-tile-lbl', text: tile.label };
        if (tileLang) lblAttrs.lang = tileLang;
        if (tileRtl) lblAttrs.dir = 'rtl';
        btn.appendChild(el('span', lblAttrs));
        btn.appendChild(el('span', { class: 'aac-tile-role', 'aria-hidden': 'true', text: cat }));
        gridButtons.push(btn);
        gridWrap.appendChild(btn);
      });
    };

    // --- Optional Carryover Session Footer (Non-Scored) ---
    var sessionFooter = el('div', { class: 'aac-session-footer', 'data-aac-session-bar': '' });
    var statsLine = el('p', { class: 'aac-stats', 'data-aac-stats': '' });
    var paintStats = function () {
      statsLine.textContent = 'Session: ' + messagesSpoken + (messagesSpoken === 1 ? ' message' : ' messages') + ' spoken | '
        + coreTaps + ' core | ' + fringeTaps + ' fringe';
    };

    var printBtn = el('button', {
      type: 'button',
      class: 'aac-ctrl-btn',
      'data-aac-print': '',
      on: { click: function () { try { if (win && typeof win.print === 'function') win.print(); } catch (_) {} } },
      text: L.aac_print_board || 'Print paper backup',
    });

    var doneBtn = el('button', {
      type: 'button',
      class: 'aac-ctrl-btn',
      'data-aac-finish': '',
      on: {
        click: function () {
          if (locked) return;
          locked = true;
          stopScan(false);
          stopSpeech();
          var summary = 'Communication session complete (not scored): ' + messagesSpoken + ' messages spoken, ' + coreTaps + ' core taps, ' + fringeTaps + ' fringe taps.';
          if (typeof ctx.practice === 'function') {
            ctx.practice('communicated', summary, { advance: true });
          }
        },
      },
      text: L.aac_finish_log || 'Finish & save carryover log (optional)',
    });

    sessionFooter.appendChild(statsLine);
    sessionFooter.appendChild(el('div', { class: 'aac-footer-actions' }, [printBtn, doneBtn]));

    root.appendChild(voiceBanner);
    root.appendChild(stripWrap);
    if (tokenWrap) root.appendChild(tokenWrap);
    root.appendChild(ctrlBar);
    root.appendChild(scanStatusLine);
    root.appendChild(tabList);
    root.appendChild(gridWrap);
    root.appendChild(sessionFooter);

    paintStrip();
    paintTokenStrip(false, false);
    paintTabs();
    paintGrid();
    paintStats();
    updateVoiceBanner();

    var onPageHide = function () {
      stopScan(false);
      stopSpeech();
    };
    if (win && typeof win.addEventListener === 'function') {
      win.addEventListener('pagehide', onPageHide);
    }

    var cleanup = function () {
      disposed = true;
      stopScan(false);
      stopSpeech();
      if (win && typeof win.removeEventListener === 'function') {
        try { win.removeEventListener('pagehide', onPageHide); } catch (_) {}
      }
      if (syn && typeof syn.removeEventListener === 'function') {
        try { syn.removeEventListener('voiceschanged', onVoicesChanged); } catch (_) {}
      }
    };

    var lockUi = function () {
      locked = true;
      cleanup();
      if (root && typeof root.querySelectorAll === 'function') {
        Array.prototype.forEach.call(root.querySelectorAll('button, input, select'), function (n) { n.disabled = true; });
      }
    };

    return {
      stop: function (lock) {
        if (lock === false) { stopSpeech(); return; }
        lockUi();
      },
      reveal: lockUi,
    };
  }

  // ---------------------------------------------------------------------------
  // Student Packet CSS (Fitzgerald-Key, Switch Scan, High Contrast, Forced Colors, Print)
  // ---------------------------------------------------------------------------
  var EXTRA_CSS = [
    '.aac-banner{margin:0 0 12px;padding:10px 14px;border-radius:10px;font-size:.95rem;border:2px solid var(--line);background:var(--bg)}',
    '.aac-banner.is-warn{border-color:var(--warn);background:var(--warn-bg);color:var(--ink)}',
    '.aac-banner.is-info{border-color:var(--accent);background:var(--bg);color:var(--ink)}',
    '.aac-strip-wrap{border:2px solid var(--line);border-radius:14px;padding:12px;margin-bottom:12px;background:var(--card)}',
    '.aac-strip{min-height:56px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:8px 10px;border:2px dashed var(--line);border-radius:10px;margin-bottom:10px;background:var(--bg)}',
    '.aac-strip-empty{color:var(--muted);font-size:.95rem}',
    '.aac-strip-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
    '.aac-action-btn{min-height:44px;padding:8px 16px;font-weight:700}',
    '.aac-chip-wrap{display:inline-flex;align-items:stretch;gap:2px}',
    '.aac-chip{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:6px 12px;border-radius:10px;border:2px solid var(--line);font-weight:700;font-size:1rem;cursor:pointer}',
    '.aac-chip-rm{min-height:44px;min-width:34px;padding:4px 8px;border-radius:10px;border:2px solid var(--line);background:var(--bg);color:var(--ink);font-weight:800;font-size:1rem;cursor:pointer}',
    '.aac-chip-rm:focus-visible{outline:3px solid var(--focus);outline-offset:2px}',
    '.aac-chip-sym{font-size:1.15rem;line-height:1}',
    '.aac-ctrl-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:10px;padding:8px;border:1px solid var(--line);border-radius:12px;background:var(--bg)}',
    '.aac-ctrl-grp{display:inline-flex;align-items:center;gap:5px;white-space:nowrap}',
    '.aac-ctrl-btn{min-height:44px;padding:6px 8px;font-size:.85rem}',
    '.aac-ctrl-btn[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);font-weight:700;outline:none}',
    '.aac-ctrl-btn:focus-visible{outline:3px solid var(--focus);outline-offset:2px}',
    '.aac-ctrl-lbl{font-size:.82rem;font-weight:700;color:var(--muted)}',
    '.aac-select{min-height:44px;padding:4px 8px;border-radius:10px;border:2px solid var(--line);background:var(--card);color:var(--ink);font:inherit;font-size:.86rem}',
    '.aac-scan-status{margin:0 0 10px;padding:8px 12px;border-radius:10px;border:2px solid var(--accent);background:var(--bg);font-weight:600;font-size:.9rem}',
    '.aac-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}',
    '.aac-tab{min-height:44px;padding:8px 16px;border-radius:10px;border:2px solid var(--line);font-weight:700;background:var(--bg);color:var(--ink);cursor:pointer}',
    '.aac-tab.is-active{border-color:var(--accent);background:var(--accent);color:var(--accent-ink)}',
    '.aac-grid{display:grid;gap:10px;margin-bottom:14px}',
    '.aac-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}',
    '.aac-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}',
    '.aac-cols-4{grid-template-columns:repeat(4,minmax(0,1fr))}',
    '.aac-cols-5{grid-template-columns:repeat(5,minmax(0,1fr))}',
    '.aac-cols-6{grid-template-columns:repeat(6,minmax(0,1fr))}',
    '@media (max-width:600px){.aac-grid{gap:5px}.aac-tile{min-height:60px;padding:6px 3px}.aac-tile-sym{font-size:1.35rem}.aac-tile-lbl{font-size:.82rem}.aac-tile-role{display:none}.aac-grid.aac-mobile-reflow.aac-cols-5,.aac-grid.aac-mobile-reflow.aac-cols-6{grid-template-columns:repeat(3,minmax(0,1fr))}.aac-grid.aac-mobile-reflow.aac-cols-4{grid-template-columns:repeat(2,minmax(0,1fr))}}',
    '.aac-tile{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:76px;padding:10px 6px;border-radius:14px;border:3px solid #444;border-top-width:7px;cursor:pointer;text-align:center;color:#111;background:#fff;font-weight:700;line-height:1.2}',
    '.aac-tile:focus-visible{outline:4px solid var(--focus);outline-offset:2px}',
    '.aac-tile-sym{font-size:1.75rem;line-height:1.1}',
    '.aac-tile-img{width:46px;height:46px;object-fit:contain;border-radius:6px}',
    '.aac-tile-lbl{font-size:1.05rem;word-break:break-word}',
    '.aac-tile-role{font-size:.68rem;text-transform:uppercase;letter-spacing:.04em;opacity:.8}',
    '.aac-cat-pronoun{background:#fff8c7;border-color:#9e6c00;color:#3d2800}',
    '.aac-cat-verb{background:#e3f7e8;border-color:#1c743a;color:#0b3b1c}',
    '.aac-cat-noun{background:#ffecd9;border-color:#b85000;color:#4f2100}',
    '.aac-cat-descriptor{background:#e2f0ff;border-color:#1a5a9e;color:#0b2c52}',
    '.aac-cat-social{background:#ffe6f0;border-color:#a82460;color:#4f0f2d}',
    '.aac-cat-question{background:#f1e6ff;border-color:#663a99;color:#2f174d}',
    '.aac-tile.is-scan-row,.aac-action-btn.is-scan-row,.aac-tab.is-scan-row,.aac-token-slot.is-scan-row,.aac-token-reset.is-scan-row{box-shadow:0 0 0 4px #1d5fa7;border-style:solid}',
    '.aac-tile.is-scan-cell,.aac-action-btn.is-scan-cell,.aac-tab.is-scan-cell,.aac-token-slot.is-scan-cell,.aac-token-reset.is-scan-cell{outline:5px solid #b83200;outline-offset:2px;box-shadow:0 0 0 6px #ffd400}',
    '.aac-token-strip{border:2px solid var(--line);border-radius:14px;padding:12px;margin-bottom:12px;background:var(--card);display:grid;gap:10px}',
    '.aac-token-strip.is-complete{border-color:var(--ok);background:var(--ok-bg)}',
    '.aac-token-head{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
    '.aac-token-prompt{font-weight:800;font-size:1rem;color:var(--ink)}',
    '.aac-token-reward-input{flex:1 1 180px;min-height:44px;padding:6px 10px;border:2px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink);font:inherit;font-weight:700}',
    '.aac-token-reward-input:focus-visible{outline:3px solid var(--focus);outline-offset:2px}',
    '.aac-token-count{font-weight:800;font-size:.92rem;padding:5px 10px;border-radius:999px;border:1.5px solid var(--line);background:var(--bg);color:var(--ink);font-variant-numeric:tabular-nums}',
    '.aac-token-slots{display:flex;flex-wrap:wrap;gap:8px;align-items:stretch}',
    '.aac-token-slot{flex:1 1 64px;min-width:52px;min-height:56px;padding:8px 6px;border-radius:12px;border:2.5px dashed var(--line);background:var(--bg);color:var(--ink);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-weight:700;cursor:pointer}',
    '.aac-token-slot.is-earned{border-style:solid;border-color:#9e6c00;background:#fff8c7;color:#3d2800}',
    '.aac-token-slot:focus-visible{outline:4px solid var(--focus);outline-offset:2px}',
    '.aac-token-star{font-size:1.7rem;line-height:1}',
    '.aac-token-num{font-size:.76rem;line-height:1.1}',
    '.aac-token-status{margin:0;font-weight:700;font-size:.94rem;color:var(--ink)}',
    '.aac-session-footer{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;padding-top:12px;border-top:1px solid var(--line)}',
    '.aac-stats{margin:0;color:var(--muted);font-size:.9rem}',
    '.aac-footer-actions{display:flex;flex-wrap:wrap;gap:8px}',
    '[data-lt-colors="1"] .aac-tile,[data-lt-colors="3"] .aac-tile{background:#111;color:#fff}',
    '[data-lt-colors="1"] .aac-cat-pronoun,[data-lt-colors="3"] .aac-cat-pronoun{border-color:#ffd84d}',
    '[data-lt-colors="1"] .aac-cat-verb,[data-lt-colors="3"] .aac-cat-verb{border-color:#5ae38a}',
    '[data-lt-colors="1"] .aac-cat-noun,[data-lt-colors="3"] .aac-cat-noun{border-color:#ff9e4a}',
    '[data-lt-colors="1"] .aac-cat-descriptor,[data-lt-colors="3"] .aac-cat-descriptor{border-color:#78b7ff}',
    '[data-lt-colors="1"] .aac-cat-social,[data-lt-colors="3"] .aac-cat-social{border-color:#ff85bc}',
    '[data-lt-colors="1"] .aac-cat-question,[data-lt-colors="3"] .aac-cat-question{border-color:#c79bff}',
    '[data-lt-colors="1"] .aac-chip,[data-lt-colors="3"] .aac-chip{background:#111;color:#fff}',
    '[data-lt-colors="1"] .aac-token-slot.is-earned,[data-lt-colors="3"] .aac-token-slot.is-earned{background:#2c2400;color:#ffd84d;border-color:#ffd84d}',
    '@media (prefers-color-scheme:dark){:root:not([data-lt-colors]) .aac-tile,:root:not([data-lt-colors]) .aac-chip{background:#141824;color:#eef1f8}:root:not([data-lt-colors]) .aac-cat-pronoun{border-color:#ffd84d}:root:not([data-lt-colors]) .aac-cat-verb{border-color:#5ae38a}:root:not([data-lt-colors]) .aac-cat-noun{border-color:#ff9e4a}:root:not([data-lt-colors]) .aac-cat-descriptor{border-color:#78b7ff}:root:not([data-lt-colors]) .aac-cat-social{border-color:#ff85bc}:root:not([data-lt-colors]) .aac-cat-question{border-color:#c79bff}:root:not([data-lt-colors]) .aac-token-slot.is-earned{background:#2c2400;color:#ffd84d;border-color:#ffd84d}}',
    '@media (forced-colors: active){.aac-tile,.aac-chip,.aac-chip-rm,.aac-tab,.aac-ctrl-btn,.aac-token-slot{forced-color-adjust:none;border:2px solid ButtonText;background:ButtonFace;color:ButtonText}.aac-tab.is-active,.aac-token-slot.is-earned,.aac-ctrl-btn[aria-pressed=true]{background:Highlight;color:HighlightText;border:2px solid Highlight}.aac-tile:focus-visible,.aac-chip:focus-visible,.aac-chip-rm:focus-visible,.aac-tab:focus-visible,.aac-ctrl-btn:focus-visible,.aac-token-slot:focus-visible{outline:3px solid Highlight;outline-offset:2px}.aac-tile.is-scan-row,.aac-action-btn.is-scan-row,.aac-tab.is-scan-row,.aac-token-slot.is-scan-row,.aac-token-reset.is-scan-row{border:4px solid Highlight}.aac-tile.is-scan-cell,.aac-action-btn.is-scan-cell,.aac-tab.is-scan-cell,.aac-token-slot.is-scan-cell,.aac-token-reset.is-scan-cell{background:Highlight;color:HighlightText;outline:4px solid Highlight;outline-offset:2px}}',
    '@media (prefers-reduced-motion: reduce){.aac-tile,.aac-tab,.aac-chip,.aac-token-slot{transition:none}}',
    '@media print{.lt-bar,#lt-panel,.aac-strip-wrap,.aac-tabs,.aac-ctrl-bar,.aac-scan-status,.aac-session-footer,.aac-strip-actions,.aac-banner,.aac-token-reset,.aac-token-status,.progress{display:none!important}.card{border:0;box-shadow:none;padding:0;margin:0}.aac-token-strip{border:2px solid #000000;background:#ffffff;color:#000000;break-inside:avoid}.aac-token-slot{border:2px solid #000000;background:#ffffff;color:#000000}.aac-grid{gap:6px}.aac-tile{min-height:76px;break-inside:avoid;-webkit-print-color-adjust:exact;print-color-adjust:exact}}',
  ].join('\n');

  var ADAPTERS = {
    aac_board: {
      title: 'AAC Communication Board',
      render: renderAacBoard,
      labels: {
        aac_board_title: 'AAC Communication Board',
      },
    },
  };

  function withManifest(html, extra) {
    var openTag = '<script type="application/json" id="packet-manifest">';
    var at = html.indexOf(openTag);
    if (at < 0) return html;
    var from = at + openTag.length;
    var to = html.indexOf('</script>', from);
    if (to < 0) return html;
    var manifest;
    try {
      manifest = JSON.parse(html.slice(from, to), function (k, v) {
        return k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v;
      });
    } catch (_) {
      return html;
    }
    if (!isObj(manifest)) return html;
    Object.keys(extra || {}).forEach(function (k) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
      if (extra[k] === undefined) delete manifest[k];
      else manifest[k] = extra[k];
    });
    return html.slice(0, from) + safeJson(manifest) + html.slice(to);
  }

  function codeName(html) {
    var openTag = '<script type="application/json" id="packet-manifest">';
    var at = str(html).indexOf(openTag);
    if (at < 0) return '';
    var from = at + openTag.length;
    var to = str(html).indexOf('</script>', from);
    if (to < 0) return '';
    try {
      var m = JSON.parse(html.slice(from, to), function (k, v) {
        return k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v;
      });
      return isObj(m) && typeof m.learner === 'string' ? m.learner.trim().slice(0, 60) : '';
    } catch (_) {
      return '';
    }
  }

  function cleanLearnerCode(raw) {
    return str(raw).replace(/[\x00-\x1f\x7f]+/g, ' ').replace(/[ ]{2,}/g, ' ').trim().slice(0, 60);
  }

  function withCodeName(html, learner) {
    var clean = cleanLearnerCode(learner);
    return withManifest(html, { learner: clean || undefined });
  }

  function normalizeAudioWordKey(raw) {
    var clean = str(raw).trim().toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '');
    return /^[a-z][a-z'-]{0,30}$/.test(clean) ? clean : '';
  }

  function normalizeAudioPhraseKey(raw, lang) {
    var code = str(lang || 'en').trim().toLowerCase().split(/[-_]/)[0] || 'en';
    var clean = str(raw).replace(/\s+/g, ' ').trim().toLowerCase();
    return clean ? (code + '|' + clean) : '';
  }

  function studioClipIdForKey(phraseKey) {
    var h = 2166136261;
    var s = String(phraseKey || '');
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return 'gem_' + h.toString(16);
  }

  function hydrateTilesAudio(rawFolders, rawAudio, wordLookupMap, options) {
    var o = isObj(options) ? options : {};
    var boardLang = str(o.lang || 'en').trim().toLowerCase() || 'en';
    var overwrite = o.overwrite === true;
    var folders = normalizeFolders(rawFolders);
    var audio = Object.create(null);
    if (isObj(rawAudio)) {
      Object.keys(rawAudio).forEach(function (k) {
        if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
        var clean = validateMediaDataUri(rawAudio[k], 'audio');
        if (clean) audio[k] = clean;
      });
    }
    var studioMap = Object.create(null);
    var rawStudio = o.studioBank && isObj(o.studioBank.clips) ? o.studioBank.clips : (isObj(o.studioBank) ? o.studioBank : null);
    if (rawStudio) {
      Object.keys(rawStudio).forEach(function (k) {
        if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
        var clean = validateMediaDataUri(rawStudio[k], 'audio');
        if (clean) studioMap[k] = clean;
      });
    }
    var lookup = Object.create(null);
    if (isObj(wordLookupMap)) {
      Object.keys(wordLookupMap).forEach(function (k) {
        if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
        var norm = normalizeAudioWordKey(k);
        var clean = norm ? validateMediaDataUri(wordLookupMap[k], 'audio') : null;
        if (norm && clean) lookup[norm] = clean;
      });
    }
    var hydratedCount = 0;
    var studioHydratedCount = 0;
    var englishTileCount = 0;
    var totalTileCount = 0;
    var coveredCount = 0;
    var coveredAllCount = 0;
    var missingWords = [];
    var missingSeen = Object.create(null);
    folders.forEach(function (f) {
      var fLang = str(f.lang || boardLang).trim().toLowerCase() || 'en';
      f.tiles.forEach(function (t) {
        totalTileCount++;
        var tLang = str(t.lang || fLang).trim().toLowerCase() || 'en';
        var isEn = tLang === 'en' || tLang.indexOf('en-') === 0;
        var hasValid = !!(t.audioId && own(audio, t.audioId));
        if (isEn) englishTileCount++;
        if (hasValid && !overwrite) {
          if (isEn) coveredCount++;
          coveredAllCount++;
          return;
        }
        // 1. Prefer pre-recorded multilingual Vertex Gemini AAC studio clips (supports all 6 PPS languages & multi-word phrases)
        var spPhraseKey = normalizeAudioPhraseKey(t.speak || t.label, tLang);
        var lbPhraseKey = normalizeAudioPhraseKey(t.label, tLang);
        var studioHit = (spPhraseKey && own(studioMap, spPhraseKey)) ? spPhraseKey : ((lbPhraseKey && own(studioMap, lbPhraseKey)) ? lbPhraseKey : '');
        if (studioHit) {
          var sClipId = studioClipIdForKey(studioHit);
          audio[sClipId] = studioMap[studioHit];
          t.audioId = sClipId;
          hydratedCount++;
          studioHydratedCount++;
          if (isEn) coveredCount++;
          coveredAllCount++;
          return;
        }
        if (!isEn) return;
        // 2. Fallback to bundled single-word English Kokoro lookup for custom teacher-typed words
        var speakKey = normalizeAudioWordKey(t.speak || t.label);
        var labelKey = normalizeAudioWordKey(t.label);
        var matchKey = (speakKey && own(lookup, speakKey)) ? speakKey : ((labelKey && own(lookup, labelKey)) ? labelKey : '');
        if (matchKey) {
          var clipId = 'wb_' + matchKey;
          audio[clipId] = lookup[matchKey];
          t.audioId = clipId;
          hydratedCount++;
          coveredCount++;
          coveredAllCount++;
        } else {
          var miss = str(t.speak || t.label).trim();
          var missLow = miss.toLowerCase();
          if (miss && !missingSeen[missLow]) {
            missingSeen[missLow] = true;
            missingWords.push(miss);
          }
        }
      });
    });
    return {
      folders: folders,
      audio: audio,
      hydratedCount: hydratedCount,
      studioHydratedCount: studioHydratedCount,
      englishTileCount: englishTileCount,
      totalTileCount: totalTileCount,
      coveredCount: coveredCount,
      coveredAllCount: coveredAllCount,
      missingWords: missingWords,
    };
  }

  // ---------------------------------------------------------------------------
  // Build Offline AAC Communication Board Packet
  // ---------------------------------------------------------------------------
  function buildAacPacket(options) {
    var o = options || {};
    var loader = o.loader || (root && root.AlloWordSoundsTakeHome);
    if (!loader || typeof loader.buildHtml !== 'function') {
      throw new Error('buildAacPacket needs loader (AlloWordSoundsTakeHome)');
    }
    var title = str(o.title).trim().slice(0, 120) || 'AAC Communication Board';
    var gridLayout = cleanGrid(o.gridLayout);
    var cols = gridCols(gridLayout);
    var lang = str(o.lang).trim().toLowerCase().slice(0, 12) || 'en';
    var folders = normalizeFolders(o.folders);
    if (!folders.length) {
      throw new Error('Add at least one folder with at least one communication button.');
    }

    var images = Object.create(null);
    var rawImages = isObj(o.images) ? o.images : {};
    Object.keys(rawImages).forEach(function (k) {
      var clean = validateMediaDataUri(rawImages[k], 'image');
      if (clean) images[k] = clean;
    });

    var audio = Object.create(null);
    var rawAudio = isObj(o.audio) ? o.audio : {};
    Object.keys(rawAudio).forEach(function (k) {
      var clean = validateMediaDataUri(rawAudio[k], 'audio');
      if (clean) audio[k] = clean;
    });

    if (isObj(o.wordAudioMap)) {
      var hydrated = hydrateTilesAudio(folders, audio, o.wordAudioMap, { lang: lang });
      folders = hydrated.folders;
      audio = hydrated.audio;
    }

    // Only keep tile media IDs that exist, and prune unreferenced images/audio so packets stay lean
    var usedImages = Object.create(null);
    var usedAudio = Object.create(null);
    var totalTiles = 0;
    folders.forEach(function (f) {
      f.tiles.forEach(function (t) {
        totalTiles++;
        if (t.imageId && own(images, t.imageId)) usedImages[t.imageId] = images[t.imageId];
        else delete t.imageId;
        if (t.audioId && own(audio, t.audioId)) usedAudio[t.audioId] = audio[t.audioId];
        else delete t.audioId;
      });
    });
    images = usedImages;
    audio = usedAudio;

    var speakOnTap = o.speakOnTap !== false;
    var defaultScanMode = o.defaultScanMode === 'two_switch' ? 'two_switch' : 'auto';
    var defaultScanMs = Math.max(600, Math.min(5000, Number(o.defaultScanMs) || 1500));
    var defaultRate = Number(o.defaultRate) > 0 ? Math.max(0.5, Math.min(1.5, Number(o.defaultRate))) : 1;

    var tokenBoard = o.tokenBoard === true || (o.tokenBoard !== false && str(o.starterId).trim() === 'qb_token_economy');
    var tokenTotal = Math.max(2, Math.min(10, Math.floor(Number(o.tokenTotal) || 5)));
    var tokenPrompt = str(o.tokenPrompt).trim().slice(0, 120) || 'I am working for...';
    var tokenReward = str(o.tokenReward).trim().slice(0, 60);

    var boardItem = {
      id: 'aac-board-1',
      word: title,
      lang: lang,
      gridLayout: gridLayout,
      cols: cols,
      speakOnTap: speakOnTap,
      defaultScanMode: defaultScanMode,
      defaultScanMs: defaultScanMs,
      defaultRate: defaultRate,
      folders: folders,
    };
    if (tokenBoard) {
      boardItem.tokenBoard = true;
      boardItem.tokenTotal = tokenTotal;
      boardItem.tokenPrompt = tokenPrompt;
      if (tokenReward) boardItem.tokenReward = tokenReward;
    }

    var contentSig = fnv1a(JSON.stringify({
      title: title,
      gridLayout: gridLayout,
      lang: lang,
      folders: folders,
      tokenBoard: tokenBoard,
      tokenTotal: tokenBoard ? tokenTotal : 0,
      tokenPrompt: tokenBoard ? tokenPrompt : '',
      tokenReward: tokenBoard ? tokenReward : '',
    }));
    var lessonId = 'aac-' + slug(title) + '-' + contentSig.slice(0, 6);
    var revision = 'aac-v1-' + contentSig;

    var lesson = {
      schema: 'alloflow-take-home-lesson/v2',
      player: 'alloflow-word-sounds-take-home/2',
      lessonId: lessonId,
      revision: revision,
      title: title,
      mode: 'practice',
      language: lang,
      deviceVoice: true,
      nativeSwitchScan: true,
      skipStartScreen: o.skipStartScreen === true ? true : undefined,
      activityTitles: { aac_board: title },
      images: Object.keys(images).length ? images : undefined,
      audio: Object.keys(audio).length ? audio : undefined,
      blocks: [
        {
          activity: 'aac_board',
          items: [boardItem],
        },
      ],
    };

    var labels = {
      lang: lang,
      dir: /^(ar|fa|he|iw|ur|ps|sd|yi|ckb|dv|ug|ku)(?:-|$)/i.test(lang) ? 'rtl' : undefined,
      title: title,
      intro: 'Tap any word button to build a message and hear it spoken on this device. Works completely offline with no score and no timer.',
      learner_label: 'Name or initials (optional)',
      start: 'Open communication board',
      continue: 'Return to communication board',
      name_prompt: 'Add a name or initials if you plan to save a carryover log, or open the board right away.',
      name_prompt_add: 'Add name',
      name_prompt_skip: 'Open board now',
      item_of: '{activity}',
      finish: 'Save carryover log',
      done_title: 'Communication session summary',
      done_practice: 'Communication session completed (not scored).',
      done_last_step: 'Optional: save a simple carryover log for your teacher or SLP, or return to the board.',
      save_work: 'Save carryover log (CSV)',
      grown_ups_file: 'Save carryover log makes a simple spreadsheet file (CSV) with core/fringe tap counts. Give that file to the teacher or SLP only if requested.',
      practice_again: 'Return to communication board',
      about_what: 'This is an offline AAC communication board in one file. It works with no internet connection.',
    };

    var homeLanguages = Array.isArray(o.homeLanguages) && o.homeLanguages.length ? o.homeLanguages.slice() : undefined;
    var bilingualGlossary = isObj(o.bilingualGlossary) && Object.keys(o.bilingualGlossary).length ? o.bilingualGlossary : undefined;

    var buildOpts = {
      extraAdapters: ADAPTERS,
      extraCss: EXTRA_CSS,
      labels: labels,
      stationMode: !!o.stationMode,
      qrPublicKey: str(o.qrPublicKey).trim() || undefined,
      qrCrypto: o.qrCrypto,
      stationBilingual: o.stationBilingual || (root && root.AlloPacketStationBilingual) || undefined,
      attributions: Array.isArray(o.attributions) ? o.attributions : ['Fitzgerald Key color coding (educational convention)'],
    };
    if (homeLanguages) buildOpts.homeLanguages = homeLanguages;
    if (bilingualGlossary) buildOpts.bilingualGlossary = bilingualGlossary;

    var html = loader.buildHtml(lesson, buildOpts);

    var recipe = {
      kind: 'alloflow-aac-board',
      version: 1,
      starterId: str(o.starterId).trim() || '',
      gridLayout: gridLayout,
      lang: lang,
      speakOnTap: speakOnTap,
      defaultScanMode: defaultScanMode,
      defaultScanMs: defaultScanMs,
      defaultRate: defaultRate,
      tokenBoard: tokenBoard,
      tokenTotal: tokenBoard ? tokenTotal : undefined,
      tokenPrompt: tokenBoard ? tokenPrompt : undefined,
      tokenReward: tokenBoard && tokenReward ? tokenReward : undefined,
      folderCount: folders.length,
      tileCount: totalTiles,
      homeLanguages: homeLanguages || [],
    };

    var manifestExtra = {
      what: 'An offline AAC communication board in one file. It runs in a browser with no internet connection.',
      speech: {
        engine: 'speechSynthesis',
        when: 'only when the learner taps a communication button or presses Speak sentence',
        voices: 'a voice that runs on this device (localService); none that needs the internet',
        sends: 'nothing',
      },
      aac: recipe,
      builder: {
        name: 'AlloFlow Offline AAC Board Builder',
        ai: 'none',
        words: totalTiles,
        items: 1,
      },
    };
    var cleanLearner = cleanLearnerCode(o.learner);
    if (cleanLearner) manifestExtra.learner = cleanLearner;

    html = withManifest(html, manifestExtra);

    var block = /<script type="application\/json" id="packet-manifest">([\s\S]*?)<\/script>/.exec(html);
    var manifest = null;
    try { manifest = block ? JSON.parse(block[1], function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }) : null; } catch (_) { manifest = null; }
    var sha = typeof loader.sha256 === 'function' ? loader.sha256(html).hex : '';

    return {
      name: (slug(title) || 'aac-board') + '.html',
      html: html,
      manifest: manifest,
      sha256: sha,
      lesson: lesson,
      stats: { folders: folders.length, tiles: totalTiles, images: Object.keys(images).length, audioClips: Object.keys(audio).length },
    };
  }

  // ---------------------------------------------------------------------------
  // Reopen an existing Offline AAC Board .html file
  // ---------------------------------------------------------------------------
  function readAacPacket(html, verifyCore) {
    var vc = verifyCore || (root && root.AlloPacketVerify);
    if (!vc || typeof vc.readParts !== 'function') {
      return { ok: false, error: 'Packet reader is unavailable.' };
    }
    var parts = vc.readParts(html);
    if (!parts || !parts.ok || !isObj(parts.lesson)) {
      return { ok: false, error: 'This file is not an AlloFlow communication board packet.' };
    }
    var lesson = parts.lesson;
    var manifest = isObj(parts.manifest) ? parts.manifest : {};
    var aacMeta = isObj(manifest.aac) ? manifest.aac : null;
    var blocks = Array.isArray(lesson.blocks) ? lesson.blocks : [];
    var aacBlock = blocks.filter(function (b) { return b && b.activity === 'aac_board'; })[0];
    if (!aacBlock || !Array.isArray(aacBlock.items) || !aacBlock.items.length) {
      return { ok: false, error: 'This packet is not an AAC Communication Board file.' };
    }
    var item = aacBlock.items[0];
    var folders = normalizeFolders(item.folders);
    var homeLangs = (lesson.bilingual && Array.isArray(lesson.bilingual.codes) && lesson.bilingual.codes.length)
      ? lesson.bilingual.codes.slice()
      : (aacMeta && Array.isArray(aacMeta.homeLanguages) ? aacMeta.homeLanguages.slice() : []);
    var cleanImages = {};
    if (isObj(lesson.images)) {
      Object.keys(lesson.images).forEach(function (k) {
        if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
        var clean = validateMediaDataUri(lesson.images[k], 'image');
        if (clean) cleanImages[k] = clean;
      });
    }
    var cleanAudio = {};
    if (isObj(lesson.audio)) {
      Object.keys(lesson.audio).forEach(function (k) {
        if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
        var clean = validateMediaDataUri(lesson.audio[k], 'audio');
        if (clean) cleanAudio[k] = clean;
      });
    }
    return {
      ok: true,
      title: str(lesson.title || manifest.title || 'AAC Communication Board'),
      starterId: aacMeta ? str(aacMeta.starterId) : '',
      gridLayout: cleanGrid(item.gridLayout || (aacMeta && aacMeta.gridLayout) || '4x4'),
      lang: str(item.lang || lesson.language || 'en'),
      speakOnTap: item.speakOnTap !== false,
      defaultScanMode: item.defaultScanMode === 'two_switch' ? 'two_switch' : 'auto',
      defaultScanMs: Number(item.defaultScanMs) || 1500,
      defaultRate: Number(item.defaultRate) || 1,
      tokenBoard: item.tokenBoard === true || (aacMeta && aacMeta.tokenBoard === true) || (item.tokenBoard !== false && !(aacMeta && aacMeta.tokenBoard === false) && aacMeta && str(aacMeta.starterId) === 'qb_token_economy'),
      tokenTotal: Math.max(2, Math.min(10, Math.floor(Number(item.tokenTotal != null ? item.tokenTotal : (aacMeta && aacMeta.tokenTotal)) || 5))),
      tokenPrompt: str(item.tokenPrompt || (aacMeta && aacMeta.tokenPrompt) || 'I am working for...').trim().slice(0, 120) || 'I am working for...',
      tokenReward: str(item.tokenReward || (aacMeta && aacMeta.tokenReward) || '').trim().slice(0, 60),
      folders: folders,
      images: cleanImages,
      audio: cleanAudio,
      homeLanguages: homeLangs,
      bilingualGlossary: lesson.bilingual && isObj(lesson.bilingual.glossary) ? Object.assign({}, lesson.bilingual.glossary) : {},
      stationMode: !!(lesson.stationMode === true || manifest.stationMode === true),
      skipStartScreen: lesson.skipStartScreen === true,
      qrPublicKey: lesson.qr && typeof lesson.qr.k === 'string' ? lesson.qr.k : '',
      learner: typeof manifest.learner === 'string' ? manifest.learner : '',
    };
  }

  // ---------------------------------------------------------------------------
  // Pipe-delimited custom tile editor helpers (label | category | speak | symbol | lang)
  // ---------------------------------------------------------------------------
  function formatTilesText(tiles) {
    return (Array.isArray(tiles) ? tiles : []).map(function (t) {
      var parts = [str(t.label).trim(), cleanCat(t.category)];
      var sp = str(t.speak).trim();
      var sym = str(t.symbol).trim();
      var lg = str(t.lang).trim();
      if (sp && sp !== str(t.label).trim()) parts.push(sp);
      else if (sym || lg) parts.push(str(t.label).trim());
      if (sym) parts.push(sym);
      else if (lg) parts.push('');
      if (lg) parts.push(lg);
      return parts.join(' | ');
    }).join('\n');
  }

  function parseTilesText(text, folderId, existingTiles) {
    var prevByLabel = Object.create(null);
    (Array.isArray(existingTiles) ? existingTiles : []).forEach(function (t) {
      if (t && t.label) prevByLabel[str(t.label).trim().toLowerCase()] = t;
    });
    return str(text).split(/\r?\n/).map(function (line) { return line.trim(); }).filter(Boolean).slice(0, 48).map(function (line, i) {
      var p = line.split('|').map(function (s) { return s.trim(); });
      var label = str(p[0]).slice(0, 40);
      if (!label) return null;
      var prev = prevByLabel[label.toLowerCase()] || null;
      var out = {
        id: (prev && prev.id) || (slug(folderId || 'tab') + '-' + (i + 1)),
        label: label,
        category: cleanCat(p[1] || (prev && prev.category) || 'noun'),
        speak: str(p[2] || label).slice(0, 120),
        symbol: p.length >= 4 ? str(p[3]).slice(0, 12) : (prev && prev.symbol ? prev.symbol : ''),
        lang: p.length >= 5 ? str(p[4]).slice(0, 12) : (prev && prev.lang ? prev.lang : ''),
      };
      if (prev && prev.imageId) out.imageId = prev.imageId;
      if (prev && prev.audioId) out.audioId = prev.audioId;
      return out;
    }).filter(Boolean);
  }

  function lessonFromAac(options) {
    var o = options && typeof options === 'object' ? options : {};
    var st = (o.starterId ? starterById(o.starterId) : null) || starters()[0];
    var title = str(o.title || (st && st.title) || 'AAC Communication Board').trim().slice(0, 120) || 'AAC Communication Board';
    var gridLayout = cleanGrid(o.gridLayout || (st && st.gridLayout) || '4x4');
    var cols = gridCols(gridLayout);
    var lang = str(o.lang || (st && st.lang) || 'en').trim().toLowerCase().slice(0, 12) || 'en';
    var folders = normalizeFolders(Array.isArray(o.folders) && o.folders.length ? o.folders : (st && st.folders ? st.folders : []));
    var tokenBoard = o.tokenBoard === true || (o.tokenBoard !== false && !!(st && st.tokenBoard === true));
    var tokenTotal = Math.max(2, Math.min(10, Math.floor(Number(o.tokenTotal != null ? o.tokenTotal : (st && st.tokenTotal)) || 5)));
    var tokenPrompt = str(o.tokenPrompt || (st && st.tokenPrompt) || 'I am working for...').trim().slice(0, 120) || 'I am working for...';
    var tokenReward = str(o.tokenReward || (st && st.tokenReward) || '').trim().slice(0, 60);
    var boardItem = {
      id: 'aac-board-1',
      word: title,
      lang: lang,
      gridLayout: gridLayout,
      cols: cols,
      speakOnTap: o.speakOnTap !== false,
      defaultScanMode: o.defaultScanMode === 'two_switch' ? 'two_switch' : 'auto',
      defaultScanMs: Math.max(600, Math.min(5000, Number(o.defaultScanMs) || 1500)),
      defaultRate: Number(o.defaultRate) > 0 ? Math.max(0.5, Math.min(1.5, Number(o.defaultRate))) : 1,
      folders: folders,
    };
    if (tokenBoard) {
      boardItem.tokenBoard = true;
      boardItem.tokenTotal = tokenTotal;
      boardItem.tokenPrompt = tokenPrompt;
      if (tokenReward) boardItem.tokenReward = tokenReward;
    }
    return {
      schema: 'alloflow-take-home-lesson/v2',
      player: 'alloflow-word-sounds-take-home/2',
      lessonId: 'aac-' + slug(title),
      revision: 'aac-v1-' + fnv1a(JSON.stringify({ title: title, gridLayout: gridLayout, lang: lang, folders: folders })),
      title: title,
      mode: 'practice',
      language: lang,
      deviceVoice: true,
      nativeSwitchScan: true,
      skipStartScreen: o.skipStartScreen === true ? true : undefined,
      activityTitles: { aac_board: title },
      blocks: [{ activity: 'aac_board', items: [boardItem] }],
    };
  }

  var api = {
    GRID_LAYOUTS: GRID_LAYOUTS,
    CATEGORIES: CATEGORIES,
    EXTRA_CSS: EXTRA_CSS,
    ADAPTERS: ADAPTERS,
    starters: starters,
    quickBoards: quickBoards,
    starterById: starterById,
    normalizeFolders: normalizeFolders,
    normalizeAudioWordKey: normalizeAudioWordKey,
    normalizeAudioPhraseKey: normalizeAudioPhraseKey,
    hydrateTilesAudio: hydrateTilesAudio,
    validateMediaDataUri: validateMediaDataUri,
    formatTilesText: formatTilesText,
    parseTilesText: parseTilesText,
    lessonFromAac: lessonFromAac,
    buildAacPacket: buildAacPacket,
    readAacPacket: readAacPacket,
    codeName: codeName,
    withCodeName: withCodeName,
  };

  if (root) root.AlloPacketAac = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
