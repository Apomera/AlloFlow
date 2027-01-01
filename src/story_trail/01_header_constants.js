// Wordwright's Cottage & Story Trail (packets_story_trail.js)
// Standalone, deterministic, zero-AI, zero-network cozy 90s storybook adventure engine
// for AlloFlow Packets (Practice mode only) and the AlloFlow App.
// Built strictly with DOM createElement / createElementNS and strict-CSP HTML exports.
function storyTrailModule(root) {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var STORE_KEY = 'alloflow-story-trail-cottage/1';
  var UDL_STORE_KEY = 'alloflow-story-trail-udl/1';
  var MAX_UNLOCKED = 40;
  var MAX_JOURNAL = 20;
  var MAX_IMPORT_BYTES = 2 * 1024 * 1024;
  // Includes 26 keepsakes with custom vocabulary, their illustrated stories,
  // up to 200 progress summaries and recent item-by-item evidence.
  var MAX_BACKUP_BYTES = 2 * 1024 * 1024;
  var PROTO_BLOCK = { __proto__: 1, constructor: 1, prototype: 1 };
  var BAD_ONSET_RE = /^(?:mh|nh|dh|bh|fh|lh|rh|vh|zh|jh|kh)/i;
  var STOP1_IDS = ['brook', 'train', 'bridge'];
  var STOP2_IDS = ['crates', 'garden', 'meadow'];
  var STOP3_IDS = ['lantern', 'lighthouse'];
  var SCENE_ARCHETYPES = ['brook', 'train', 'bridge', 'crates', 'garden', 'meadow', 'lantern', 'lighthouse'];
  var PATHWAY_CYCLE = [
    'brook-crates-lantern',
    'train-garden-lantern',
    'bridge-meadow-lighthouse',
    'train-crates-lantern',
    'brook-garden-lantern',
    'bridge-meadow-lantern',
    'brook-crates-lighthouse',
    'train-meadow-lantern',
    'bridge-garden-lighthouse',
    'brook-meadow-lantern',
    'train-crates-lighthouse',
    'bridge-garden-lantern',
    'brook-meadow-lighthouse',
    'train-garden-lighthouse',
    'bridge-crates-lantern',
    'brook-garden-lighthouse',
    'train-meadow-lighthouse',
    'bridge-crates-lighthouse'
  ];
  var PATHWAY_NAMES = {
    'brook-crates-lantern': 'Stepping Stones & Harbor Lantern Trail',
    'train-garden-lantern': 'Valley Express & Orchard Glow',
    'bridge-meadow-lighthouse': 'Mill Creek & Clover Starlight Run',
    'train-crates-lantern': 'Steam Whistle & Pier Lantern Run',
    'brook-garden-lantern': 'River Reed & Apple Blossom Path',
    'bridge-meadow-lantern': 'Cedar Mill & Honeybee Lantern Walk',
    'brook-crates-lighthouse': 'Brook Bend & Harbor Beacon Way',
    'train-meadow-lantern': 'Pine Ridge Express & Wildflower Way',
    'bridge-garden-lighthouse': 'Cedar Arch & Orchard Cliff Trail',
    'brook-meadow-lantern': 'Mossy Brook & Clover Field Trail',
    'train-crates-lighthouse': 'Coastline Express & Beacon Pier',
    'bridge-garden-lantern': 'Waterwheel & Sunlit Orchard Road',
    'brook-meadow-lighthouse': 'Stream Crossing & Starlit Meadow',
    'train-garden-lighthouse': 'Apple Valley Express to the Cliffs',
    'bridge-crates-lantern': 'Timber Creek & Ferry Pier Path',
    'brook-garden-lighthouse': 'Willow Brook & Twilight Orchard Run',
    'train-meadow-lighthouse': 'Wildflower Express & Starlight Cove',
    'bridge-crates-lighthouse': 'Mill Bridge & Harbor Beacon Run'
  };
  function isStop3(id) { return id === 'lantern' || id === 'lighthouse'; }
  function isDecodeStop(id) { return id === 'brook' || id === 'bridge' || id === 'garden' || id === 'meadow'; }
  function normalizeRouteKey(routeOrKey) {
    var parts = null;
    if (Array.isArray(routeOrKey)) parts = routeOrKey.slice();
    else if (typeof routeOrKey === 'string' && routeOrKey.trim()) parts = routeOrKey.trim().toLowerCase().split('-');
    if (!parts || parts.length < 2) return '';
    var s1 = parts[0], s2 = parts[1], s3 = parts[2] || 'lantern';
    if (STOP1_IDS.indexOf(s1) < 0 || STOP2_IDS.indexOf(s2) < 0 || STOP3_IDS.indexOf(s3) < 0) return '';
    return s1 + '-' + s2 + '-' + s3;
  }
  function getPathwayName(routeOrKey) {
    var key = normalizeRouteKey(routeOrKey);
    if (key && Object.prototype.hasOwnProperty.call(PATHWAY_NAMES, key)) return PATHWAY_NAMES[key];
    if (!key) return 'Valley Trail';
    return key.split('-').map(function (id) { return SCENE_SHORT_LABELS[id] || id; }).join(' \u2192 ');
  }
  function stop3Noun(runOrStopId) {
    var world = runOrStopId && runOrStopId.adventure && trailWorld(runOrStopId.adventure.world);
    if (world) return world.jobs[2];
    var s3 = '';
    if (typeof runOrStopId === 'string') s3 = runOrStopId;
    else if (runOrStopId && Array.isArray(runOrStopId.route)) s3 = runOrStopId.route[2] || '';
    else if (runOrStopId && typeof runOrStopId.id === 'string') s3 = runOrStopId.id;
    return s3 === 'lighthouse' ? 'lighthouse' : 'campfire';
  }
  function stop3Copy(runOrStopId) {
    var place = stop3Noun(runOrStopId);
    if (place !== 'campfire' && place !== 'lighthouse') {
      // Leave the original question intact for trailPrompt. Its directions
      // depend on the activity, including when a saved review is resumed.
      return {
        noun: place, locationPhrase: 'at ' + place, firmUpPrefix: '',
        rematchRibbon: place + ' explorer',
        satchelHint: 'At ' + place + ', you can try saved questions again. These extra tries do not count toward your score.',
        retrySavedSuffix: ' We saved this for another try at ' + place + '.',
        firmUpButtonLabel: runOrStopId.subject === 'math' ? 'Practice these problems again' : 'Practice these words again'
      };
    }
    var isLight = place === 'lighthouse';
    return {
      noun: isLight ? 'lighthouse' : 'campfire',
      locationPhrase: isLight ? 'at the lighthouse' : 'at the campfire',
      firmUpPrefix: isLight ? 'Beacon firm-up: ' : 'Campfire firm-up: ',
      rematchRibbon: isLight ? 'Beacon Rematch Hero' : 'Campfire Rematch Hero',
      satchelHint: isLight ? 'You can try the items in your satchel again at the lighthouse.' : 'You can try the items in your satchel again at the campfire.',
      retrySavedSuffix: isLight ? ' We\u2019ll try this again at the lighthouse.' : ' We\u2019ll try this again at the campfire.',
      firmUpButtonLabel: isLight ? 'Practice beacon words next' : 'Practice campfire words next'
    };
  }
  var BIOME_ACTIVITY_TITLES = {
    phonics: { plank_build: 'Build the Bridge Plank', pattern_match: 'Meadow Pattern Match', star_spell: 'Starlight Spelling Check' },
    vocab: { vocab_build: 'Word-Parts Bridge', vocab_context: 'Meadow Sentence Fit', vocab_apply: 'Trail Note Accuracy' },
    math: { math_bridge: 'Bridge-to-Ten Math', math_family: 'Honeybee Fact Family', math_missing: 'Missing-Number Beacon' }
  };

  var DEFAULT_PHONICS_WORDS = ['ship', 'chip', 'chin', 'shin', 'shop', 'chop', 'chat', 'shut'];
  var DEFAULT_MATH_FACTS = ['6 + 4', '7 + 3', '8 + 2', '5 + 5', '9 + 3', '4 + 3', '8 + 4', '6 + 2'];
  var REAL_WORD_BANK = [
    'cat', 'hat', 'mat', 'sat', 'rat', 'bat', 'pat', 'map', 'tap', 'cap', 'nap', 'lap',
    'cup', 'pup', 'sun', 'run', 'bun', 'fun', 'bug', 'rug', 'hug', 'mug', 'dog', 'log', 'fog', 'hog',
    'pig', 'dig', 'wig', 'big', 'pin', 'tin', 'fin', 'win', 'bin', 'bit', 'hit', 'sit', 'kit', 'fit',
    'hop', 'top', 'pop', 'mop', 'hot', 'pot', 'cot', 'dot', 'bed', 'red', 'fed', 'pen', 'hen', 'ten', 'men',
    'ship', 'chip', 'shin', 'chin', 'shop', 'chop', 'shut', 'chat', 'shed', 'shell', 'shun', 'chug', 'chum',
    'thin', 'this', 'that', 'them', 'then', 'with', 'path', 'bath', 'math', 'moth', 'fish', 'dish', 'wish', 'rush', 'push',
    'when', 'whip', 'whiz', 'cape', 'tape', 'kite', 'bite', 'hope', 'rope', 'cone', 'bone', 'cake', 'lake', 'make', 'bake',
    'plan', 'clap', 'flip', 'slip', 'stop', 'step', 'spot', 'spin', 'trip', 'trap', 'frog', 'flag', 'drum', 'plum',
    'basket', 'picnic', 'magnet', 'sunset', 'cabin', 'river', 'garden', 'lantern', 'market', 'rabbit', 'silver', 'velvet', 'pocket', 'ticket', 'helmet', 'napkin'
  ];

  var DEFAULT_VOCAB_ENTRIES = [
    { word: 'habitat', def: 'the natural home where a plant or animal lives', blank: 'A pond is a ___ for frogs and water lilies.', group: 'place' },
    { word: 'predator', def: 'an animal that hunts other animals for food', blank: 'An owl is a quiet night ___ that hunts mice.', group: 'thing' },
    { word: 'evaporate', def: 'to change from a liquid to a gas at the surface', blank: 'Warm sun helps a shallow puddle ___ into the air.', group: 'action' },
    { word: 'gravity', def: 'a force that pulls objects toward each other', blank: 'A dropped apple falls to the grass because of ___.', group: 'process' },
    { word: 'magnet', def: 'an object that pulls iron and some other metals', blank: 'We tested paper clips using a small bar ___.', group: 'thing' },
    { word: 'solid', def: 'a state of matter that holds its own shape', blank: 'Ice is a ___ that keeps its shape until it melts.', group: 'thing' },
    { word: 'liquid', def: 'a state of matter that flows and takes the shape of its container', blank: 'Milk is a ___ that pours smoothly into a bowl.', group: 'thing' },
    { word: 'weather', def: 'what the air and sky are like day by day', blank: 'Rain, sun, and wind are all parts of the ___.', group: 'process' }
  ];
  var ACADEMIC_VOCAB_ENTRIES = [
    { word: 'adapt', def: 'to change in a way that helps you live in a new place', blank: 'Desert plants ___ by storing water inside their stems.', group: 'action' },
    { word: 'shelter', def: 'a safe place that protects you from weather or danger', blank: 'The rabbit ran into a burrow for ___ from the rain.', group: 'place' },
    { word: 'observe', def: 'to watch and notice details carefully', blank: 'We ___ how the seeds sprout each morning.', group: 'action' },
    { word: 'survive', def: 'to stay alive even when conditions are hard', blank: 'Thick fur helps arctic foxes ___ freezing winters.', group: 'action' },
    { word: 'predict', def: 'to use clues to say what might happen next', blank: 'Look at the dark clouds and ___ what will happen.', group: 'action' },
    { word: 'compare', def: 'to look at two things to see how they are alike and different', blank: '___ the two main characters in the story.', group: 'action' },
    { word: 'evidence', def: 'facts or lines from a text that prove an idea', blank: 'Point to ___ in the paragraph that supports your answer.', group: 'thing' },
    { word: 'cautious', def: 'careful so you avoid mistakes or danger', blank: 'The ___ hiker tested the icy bridge before stepping on it.', group: 'process' },
    { word: 'resolve', def: 'to solve a problem or settle a disagreement', blank: 'The friends talked calmly to ___ the argument.', group: 'action' },
    { word: 'analyze', def: 'to study the parts of something closely to understand how it works', blank: '___ the graph to see which month had the most rain.', group: 'action' },
    { word: 'summarize', def: 'to tell the most important ideas briefly in your own words', blank: '___ the chapter in three clear sentences.', group: 'action' },
    { word: 'justify', def: 'to give clear reasons or proof for your answer', blank: '___ your math strategy using a diagram.', group: 'action' },
    { word: 'contrast', def: 'to show clear differences between two ideas or things', blank: '___ how the two authors describe the same event.', group: 'action' },
    { word: 'evaluate', def: 'to judge how strong, fair, or accurate something is', blank: '___ whether the claim is backed by reliable data.', group: 'action' }
  ];
  var MORPH_VOCAB_ENTRIES = [
    { word: 'unhappy', parts: ['un-', 'happy'], def: 'feeling sad or upset', blank: 'We felt ___ when the picnic had to end early.', group: 'state' },
    { word: 'careful', parts: ['care', '-ful'], def: 'paying close attention to avoid a mistake', blank: 'Be ___ when carrying the glass jar.', group: 'state' },
    { word: 'hopeless', parts: ['hope', '-less'], def: 'without hope of success', blank: 'The puzzle looked ___ until we sorted the edges.', group: 'state' },
    { word: 'preview', parts: ['pre-', 'view'], def: 'to look at or see before the main part', blank: 'We will ___ the chapter headings before reading.', group: 'action' },
    { word: 'disagree', parts: ['dis-', 'agree'], def: 'to have a different opinion', blank: 'Friends can ___ politely and share reasons.', group: 'action' },
    { word: 'invisible', parts: ['in-', 'vis', '-ible'], def: 'not able to be seen', blank: 'Air is ___, yet we can feel the wind move.', group: 'state' },
    { word: 'renewable', parts: ['re-', 'new', '-able'], def: 'able to be made new or replaced naturally', blank: 'Solar and wind power are ___ energy sources.', group: 'state' },
    { word: 'microscope', parts: ['micro', 'scope'], def: 'a tool that makes very small things look larger', blank: 'We viewed pond cells through the lab ___.', group: 'thing' }
  ];
  var ROOT_VOCAB_ENTRIES = [
    { word: 'unpredictable', parts: ['un-', 'predict', '-able'], def: 'hard to tell in advance', blank: 'The wind kept changing direction. It was ___.', group: 'state' },
    { word: 'reconstruction', parts: ['re-', 'construct', '-ion'], def: 'the work of building something again', blank: 'After the flood, ___ of the bridge took a month.', group: 'process' },
    { word: 'transportation', parts: ['trans-', 'port', '-ation'], def: 'a way to move people or things from place to place', blank: 'A train is one kind of ___.', group: 'thing' },
    { word: 'disagreement', parts: ['dis-', 'agree', '-ment'], def: 'a difference of opinion', blank: 'We had a ___ about which path to take.', group: 'thing' },
    { word: 'autobiography', parts: ['auto-', 'bio', 'graph', '-y'], def: 'a story someone writes about their own life', blank: 'The baker wrote an ___ about growing up in the village.', group: 'thing' },
    { word: 'thermometer', parts: ['thermo', 'meter'], def: 'a tool that measures temperature', blank: 'The ___ showed how warm the brook was.', group: 'thing' },
    { word: 'chronological', parts: ['chrono', 'log', '-ical'], def: 'arranged in the order events happened', blank: 'The journal lists our trips in ___ order, earliest first.', group: 'state' },
    { word: 'beneficial', parts: ['bene', 'fic', '-ial'], def: 'helpful or good for someone or something', blank: 'Rain is ___ to young plants in a dry garden.', group: 'state' },
    { word: 'contradict', parts: ['contra-', 'dict'], def: 'to say the opposite of a statement', blank: 'The two signs ___ each other. One says left and one says right.', group: 'action' }
  ];
  var MORPH_PARTS_BY_WORD = Object.create(null);
  var MORPH_AUDIO_WORDS = Object.create(null);
  MORPH_VOCAB_ENTRIES.concat(ROOT_VOCAB_ENTRIES).forEach(function (e) { MORPH_PARTS_BY_WORD[e.word] = e.parts.slice(); MORPH_AUDIO_WORDS[e.word] = 1; });
  function getMorphParts(word) {
    var key = String(word || '').trim().toLowerCase();
    return (!key || PROTO_BLOCK[key] || !MORPH_PARTS_BY_WORD[key]) ? null : MORPH_PARTS_BY_WORD[key].slice();
  }
  // Built-in theme metadata for dock sorting without registering unrecorded readback sentences.
  var THEME_VOCAB_GROUPS = {
    community: 'place', citizen: 'person', coast: 'place', canyon: 'place',
    country: 'place', capital: 'place', county: 'place', compass: 'tool',
    product: 'thing', difference: 'thing', measure: 'action', equal: 'state',
    total: 'thing', shape: 'thing', double: 'thing', circle: 'thing',
    honest: 'state', grateful: 'state', generous: 'state', forgive: 'action',
    include: 'action', focus: 'action', helper: 'person', goal: 'thing'
  };
  var VOCAB_BY_WORD = Object.create(null);
  DEFAULT_VOCAB_ENTRIES.concat(ACADEMIC_VOCAB_ENTRIES, MORPH_VOCAB_ENTRIES, ROOT_VOCAB_ENTRIES).forEach(function (e) { VOCAB_BY_WORD[e.word] = e; });

  var VOCAB_COGNATES = {
    habitat: { es: 'hábitat', fr: 'habitat', pt: 'habitat' },
    predator: { es: 'depredador', fr: 'prédateur', pt: 'predador' },
    evaporate: { es: 'evaporar', fr: 'évaporer', pt: 'evaporar' },
    gravity: { es: 'gravedad', fr: 'gravité', pt: 'gravidade' },
    solid: { es: 'sólido', fr: 'solide', pt: 'sólido' },
    liquid: { es: 'líquido', fr: 'liquide', pt: 'líquido' },
    adapt: { es: 'adaptar', fr: 'adapter', pt: 'adaptar' },
    observe: { es: 'observar', fr: 'observer', pt: 'observar' },
    survive: { es: 'sobrevivir', fr: 'survivre', pt: 'sobreviver' },
    predict: { es: 'predecir', fr: 'prédire', pt: 'predizer' },
    compare: { es: 'comparar', fr: 'comparer', pt: 'comparar' },
    evidence: { es: 'evidencia', pt: 'evidência' },
    cautious: { es: 'cauteloso', pt: 'cauteloso' },
    resolve: { es: 'resolver', fr: 'résoudre', pt: 'resolver' },
    analyze: { es: 'analizar', fr: 'analyser', pt: 'analisar' },
    justify: { es: 'justificar', fr: 'justifier', pt: 'justificar' },
    contrast: { es: 'contrastar', fr: 'contraster', pt: 'contrastar' },
    evaluate: { es: 'evaluar', fr: 'évaluer', pt: 'avaliar' },
    invisible: { es: 'invisible', fr: 'invisible', pt: 'invisível' },
    renewable: { es: 'renovable', fr: 'renouvelable', pt: 'renovável' },
    microscope: { es: 'microscopio', fr: 'microscope', pt: 'microscópio' },
    reconstruction: { es: 'reconstrucción', fr: 'reconstruction', pt: 'reconstrução' },
    transportation: { es: 'transporte', fr: 'transport', pt: 'transporte' },
    autobiography: { es: 'autobiografía', fr: 'autobiographie', pt: 'autobiografia' },
    thermometer: { es: 'termómetro', fr: 'thermomètre', pt: 'termômetro' },
    chronological: { es: 'cronológico', fr: 'chronologique', pt: 'cronológico' },
    beneficial: { es: 'beneficioso', fr: 'bénéfique', pt: 'benéfico' },
    contradict: { es: 'contradecir', fr: 'contredire', pt: 'contradizer' },
    community: { es: 'comunidad', fr: 'communauté', pt: 'comunidade' },
    equal: { es: 'igual', fr: 'égal', pt: 'igual' },
    total: { es: 'total', fr: 'total', pt: 'total' },
    circle: { es: 'círculo', fr: 'cercle', pt: 'círculo' },
    double: { es: 'doble', fr: 'double', pt: 'dobro' },
    product: { es: 'producto', fr: 'produit', pt: 'produto' },
    difference: { es: 'diferencia', fr: 'différence', pt: 'diferença' },
    honest: { es: 'honesto', fr: 'honnête', pt: 'honesto' },
    generous: { es: 'generoso', fr: 'généreux', pt: 'generoso' },
    capital: { es: 'capital', fr: 'capitale', pt: 'capital' },
    coast: { es: 'costa', fr: 'côte', pt: 'costa' },
    compass: { es: 'compás', fr: 'compas', pt: 'compasso' }
  };
  function lookupVocabCognate(word, homeLang) {
    var wk = String(word || '').trim().toLowerCase();
    var lang = String(homeLang || '').trim().toLowerCase();
    if (!wk || !lang || PROTO_BLOCK[wk] || PROTO_BLOCK[lang]) return null;
    var row = Object.prototype.hasOwnProperty.call(VOCAB_COGNATES, wk) ? VOCAB_COGNATES[wk] : null;
    if (!row || !Object.prototype.hasOwnProperty.call(row, lang) || !row[lang]) return null;
    var pack = HOME_ENCOURAGEMENT[lang];
    return { lang: lang, label: (pack && pack.label) || lang.toUpperCase(), cognate: row[lang] };
  }

  var COMPANION_ACCESSORIES = [
    { id: 'none', label: 'Classic', desc: 'Original cozy travel scarf' },
    { id: 'glasses', label: 'Reading glasses', desc: 'Round brass-rim reading glasses' },
    { id: 'hat', label: 'Explorer cap', desc: 'Warm sage and ochre valley cap' },
    { id: 'bow', label: 'Meadow flower', desc: 'Sunlit daisy tucked by the ear' },
    { id: 'crown', label: 'Starlight crown', desc: 'Golden three-star harbor circlet' }
  ];
  var ACCESSORY_BY_ID = Object.create(null);
  COMPANION_ACCESSORIES.forEach(function (a) { ACCESSORY_BY_ID[a.id] = a; });
  var activeCompanionAccessory = 'none';

  var COMPANIONS = [
    { id: 'pip', name: 'Pip the Fox', color: '#D67C46', accent: '#3F6E54' },
    { id: 'bramble', name: 'Bramble the Owl', color: '#7D5B3E', accent: '#4C728A' },
    { id: 'clover', name: 'Clover the Rabbit', color: '#E8DCC8', accent: '#B66348' },
    { id: 'barnaby', name: 'Barnaby the Otter', color: '#6E503B', accent: '#5A8198' }
  ];
  var COMPANION_BY_ID = Object.create(null);
  COMPANIONS.forEach(function (c) { COMPANION_BY_ID[c.id] = c; });

  var COMPANION_QUIPS = {
    pip: [
      'My scarf is packed — shall we check the brook stones?',
      'Every little sound helps build a cozy cottage!',
      'Notice the weather outside the window today?',
      'Take your time — the trail never hurries us.',
      'The cedar waterwheel at Timber Mill Bridge sounds cozy today!',
      'Shall we climb up to Starlight Lighthouse before the stars wake up?',
      'Linden waved from Honeybee Meadow with a fresh jar of golden clover honey!',
      'Cora says the lighthouse lens sparkles all the way to our cottage window tonight.'
    ],
    bramble: [
      'From the rafters I spot three calm stops ahead.',
      'Listening closely makes tricky letters easy to spot.',
      'Our lantern glows brighter with every word we check.',
      'Steady eyes and calm breaths make great adventures.',
      'From high above, the Starlight Lighthouse beam guides the whole coast.',
      'Listen closely by the mill bridge — even the creek hums in rhythm.',
      'Linden\u2019s bees follow the sunlit clover as steadily as owls follow the stars.',
      'Cora invited us up to Starlight Lighthouse whenever the coastal sky is clear.'
    ],
    clover: [
      'Hop whenever you are ready — the meadow waits for us!',
      'I tucked an extra ribbon inside our satchel.',
      'Orchard baskets look cheerful this morning.',
      'Small steps add up to a warm, handmade home.',
      'Honeybee Meadow is bursting with bright wildflowers this morning!',
      'I love choosing our next turn when the trail forks ahead.',
      'Linden taught me how honeybees dance to share where the sweetest clover blooms!',
      'Cora\u2019s brass foghorn sounds warm and friendly when sea mist rolls past the cliffs.'
    ],
    barnaby: [
      'The harbor tide is gentle and ready for sorting.',
      'Let\'s float down the trail at our own cozy pace.',
      'A careful check saves us from soggy crates!',
      'I love seeing which piece we craft next.',
      'The creek under Timber Mill Bridge rushes right down to our bay!',
      'Up on the lighthouse cliffs, you can spot every lantern in the valley.',
      'Cora keeps the cleanest lighthouse glass on the whole coast \u2014 boats love her beam!',
      'Linden saved us a tiny spoonful of clover honey for our afternoon tea.'
    ]
  };
  var COMPANION_BIOME_NOTES = {
    pip: {
      brook: 'My favorite stepping stones! Listen to the minnows splash beneath us.',
      train: 'All aboard! I love waving to the engine from the front car.',
      bridge: 'Look at that giant cedar waterwheel turning beneath our paws!',
      crates: 'Sniff, sniff \u2014 I smell berry jam tucked in those harbor crates!',
      garden: 'Shady apple boughs make the coziest walking trail in the valley.',
      meadow: 'Careful paws through the clover \u2014 the honeybees are hard at work!',
      lantern: 'Every lit lantern feels like a warm hug at the end of our walk.',
      lighthouse: 'Whoa, we can see all the way from the pine cliffs to our cottage chimney!'
    },
    bramble: {
      brook: 'Clear creek water mirrors the sky cleanly between every stone.',
      train: 'Steady wheels and steady focus keep the express right on time.',
      bridge: 'The timber mill wheel turns in a calm, rhythmic beat.',
      crates: 'From the pier posts, every harbor crate lines up neat and square.',
      garden: 'Tall orchard branches offer the finest view of the valley hills.',
      meadow: 'Even the meadow bees follow tidy flight paths home to their hives.',
      lantern: 'My favorite perch! Twilight lanterns shine brightest when we work calmly.',
      lighthouse: 'A grand stone tower for stargazing \u2014 every constellation stands out clear!'
    },
    clover: {
      brook: 'Hop, hop! Each flat stone keeps our boots dry across the stream.',
      train: 'The brass whistle makes me want to bounce along the meadow track!',
      bridge: 'Warm cedar planks smell just like fresh woodland shavings!',
      crates: 'Look how tidy the harbor dock looks once every crate is sorted!',
      garden: 'My favorite stop! Crisp apples and shady grass all down the orchard lane.',
      meadow: 'Honeybee Meadow is my happy place \u2014 clover, daisies, and gentle buzzing everywhere!',
      lantern: 'Crackling campfire embers mean cozy cocoa is waiting back home.',
      lighthouse: 'Up where the pine needles meet the stars \u2014 what a sparkling view!'
    },
    barnaby: {
      brook: 'Cool rushing water! Almost makes me want to float downstream on my back.',
      train: 'Chugga-chugga! Faster than swimming, and our parcels stay dry too.',
      bridge: 'This rushing creek feeds straight into my favorite harbor cove!',
      crates: 'Right at home on the pier! Nothing beats sorting crates beside the tide.',
      garden: 'Orchard apples make the best crunchy snack for a harbor watch.',
      meadow: 'Sweet meadow breeze all the way up here \u2014 not a drop of sea spray!',
      lantern: 'Warm campfire glow feels extra cozy after a breezy day by the water.',
      lighthouse: 'Every boat in the bay loves seeing this starlight beam sweep the cliffs!'
    }
  };

  var WALL_PALETTES = [
    { id: 'parchment', label: 'Warm Parchment', wall: '#F1E4C9', attic: '#E8DAC0', beam: '#6E4A2E', trim: '#7D5434' },
    { id: 'sage', label: 'Sage Meadow', wall: '#D7E3D4', attic: '#CBD9C7', beam: '#4B5E48', trim: '#5B7057' },
    { id: 'harbor', label: 'Harbor Mist', wall: '#D5E1E8', attic: '#C8D6DE', beam: '#3F5666', trim: '#4F697B' },
    { id: 'cedar', label: 'Honey Cedar', wall: '#EBD3AE', attic: '#E0C59B', beam: '#6B4426', trim: '#845531' }
  ];
  var WALL_BY_ID = Object.create(null);
  WALL_PALETTES.forEach(function (w) { WALL_BY_ID[w.id] = w; });

  var HOME_ENCOURAGEMENT = {
    es: { label: 'Español', dir: 'ltr', greet: '¡Buen día! ¿Listo para el paseo?', retry: 'Buen intento — revisemos las letras juntos.', retryMath: 'Buen intento — revisemos los números juntos.', praise: '¡Muy bien! Seguimos adelante.', taskSwap: 'Cambia un sonido para formar una nueva palabra.', taskBlend: 'Une los sonidos para leer la palabra.', taskSort: 'Clasifica la palabra en el grupo correcto.', taskSpell: 'Construye o completa la ortografía de la palabra.', taskMeaning: 'Elige el significado o la oración que encaja con la palabra.', taskMath: 'Resuelve la operación matemática o el modelo.', actions: { listen: 'Escuchar', check: 'Revisar', next: 'Siguiente', back: 'Atrás', home: 'Inicio' } },
    pt: { label: 'Português', dir: 'ltr', greet: 'Bom dia! Pronto para a trilha?', retry: 'Boa tentativa — vamos olhar as letras juntos.', retryMath: 'Boa tentativa — vamos conferir os números juntos.', praise: 'Muito bem! Vamos seguir.', taskSwap: 'Troque um som para formar uma nova palavra.', taskBlend: 'Junte os sons para ler a palavra.', taskSort: 'Classifique a palavra no grupo certo.', taskSpell: 'Monte ou complete a grafia da palavra.', taskMeaning: 'Escolha o significado ou a frase que combina com a palavra.', taskMath: 'Resolva a conta ou o modelo matemático.', actions: { listen: 'Ouvir', check: 'Conferir', next: 'Próximo', back: 'Voltar', home: 'Início' } },
    fr: { label: 'Français', dir: 'ltr', greet: 'Bonjour ! Prêt pour la promenade ?', retry: 'Bel essai — regardons les lettres ensemble.', retryMath: 'Bel essai — regardons les nombres ensemble.', praise: 'Bravo ! On continue.', taskSwap: 'Change un son pour former un nouveau mot.', taskBlend: 'Assemble les sons pour lire le mot.', taskSort: 'Classe le mot dans le bon groupe.', taskSpell: 'Construis ou complète l’orthographe du mot.', taskMeaning: 'Choisis le sens ou la phrase qui correspond au mot.', taskMath: 'Résous l’opération ou le modèle de maths.', actions: { listen: 'Écouter', check: 'Vérifier', next: 'Suivant', back: 'Retour', home: 'Accueil' } },
    ar: { label: 'العربية', dir: 'rtl', greet: 'صباح الخير! هل أنت مستعد للرحلة؟', retry: 'محاولة جميلة — لننظر إلى الحروف معًا.', retryMath: 'محاولة جميلة — لنراجع الأرقام معًا.', praise: 'عمل رائع! هيا نواصل.', taskSwap: 'بدّل صوتًا واحدًا لتكوين كلمة جديدة.', taskBlend: 'ادمج الأصوات لقراءة الكلمة.', taskSort: 'صنّف الكلمة في المجموعة الصحيحة.', taskSpell: 'كوّن الكلمة أو أكمل تهجئتها.', taskMeaning: 'اختر المعنى أو الجملة المناسبة للكلمة.', taskMath: 'حل المسألة الحسابية أو النموذج.', actions: { listen: 'استمع', check: 'تحقق', next: 'التالي', back: 'رجوع', home: 'الرئيسية' } },
    vi: { label: 'Tiếng Việt', dir: 'ltr', greet: 'Chào buổi sáng! Sẵn sàng đi dạo chưa?', retry: 'Thử lại nhẹ nhàng — mình cùng xem chữ nhé.', retryMath: 'Thử lại nhẹ nhàng — mình cùng xem các số nhé.', praise: 'Làm tốt lắm! Tiếp tục nào.', taskSwap: 'Đổi một âm để tạo thành từ mới.', taskBlend: 'Ghép các âm lại để đọc từ.', taskSort: 'Xếp từ vào đúng nhóm.', taskSpell: 'Ghép hoặc hoàn thành cách viết của từ.', taskMeaning: 'Chọn nghĩa hoặc câu phù hợp với từ.', taskMath: 'Giải phép tính hoặc mô hình toán.', actions: { listen: 'Nghe', check: 'Kiểm tra', next: 'Tiếp theo', back: 'Quay lại', home: 'Trang chính' } },
    zh: { label: '中文', dir: 'ltr', greet: '早上好！准备好出发了吗？', retry: '再试一次 — 我们一起看看字母。', retryMath: '再试一次 — 我们一起看看数字。', praise: '做得好！继续前进。', taskSwap: '换一个音组成新词。', taskBlend: '拼读每个音，读出这个词。', taskSort: '把这个词分到正确的组里。', taskSpell: '拼出或补全这个词的拼写。', taskMeaning: '选出符合这个词的意思或句子。', taskMath: '算一算这道数学题或模型。', actions: { listen: '听一听', check: '检查', next: '下一个', back: '返回', home: '主页' } },
    so: { label: 'Soomaali', dir: 'ltr', greet: 'Subax wanaagsan! Diyaar ma u tahay socdaalka?', retry: 'Isku day fiican — aan wada eegno xarfaha.', retryMath: 'Isku day fiican — aan wada eegno tirooyinka.', praise: 'Shaqo wanaagsan! Aan sii wadno.', taskSwap: 'Beddel hal dhawaaq si aad u samayso eray cusub.', taskBlend: 'Isku dar dhawaaqyada si aad u akhrido erayga.', taskSort: 'U kala sooc erayga kooxda saxda ah.', taskSpell: 'Dhis ama dhammaystir higgaadda erayga.', taskMeaning: 'Dooro macnaha ama weedha ku habboon erayga.', taskMath: 'Xalli xisaabta ama qaabka tirada.', actions: { listen: 'Dhagayso', check: 'Hubi', next: 'Xiga', back: 'Dib u noqo', home: 'Bogga hore' } },
    ht: { label: 'Kreyòl Ayisyen', dir: 'ltr', greet: 'Bonjou! Èske ou pare pou ti pwomnad la?', retry: 'Bon esè — ann gade lèt yo ansanm.', retryMath: 'Bon esè — ann gade chif yo ansanm.', praise: 'Trè byen! Ann kontinye.', actions: { listen: 'Koute', check: 'Verifye', next: 'Pwochen', back: 'Tounen', home: 'Akèy' } },
    sw: { label: 'Kiswahili', dir: 'ltr', greet: 'Habari za asubuhi! Uko tayari kwa safari?', retry: 'Jaribio zuri — tutazame herufi pamoja.', retryMath: 'Jaribio zuri — tutazame nambari pamoja.', praise: 'Kazi nzuri! Tuendelee mbele.', actions: { listen: 'Sikiliza', check: 'Angalia', next: 'Inayofuata', back: 'Rudi', home: 'Nyumbani' } },
    fa: { label: 'فارسی / دری', dir: 'rtl', greet: 'سلام! برای شروع سفر آماده‌ای؟', retry: 'تلاش خوبی بود — بیایید حروف را با هم ببینیم.', retryMath: 'تلاش خوبی بود — بیایید عددها را با هم ببینیم.', praise: 'آفرین! بیایید ادامه بدهیم.', actions: { listen: 'گوش بده', check: 'بررسی کن', next: 'بعدی', back: 'بازگشت', home: 'خانه' } },
    ln: { label: 'Lingála', dir: 'ltr', greet: 'Mbɔ́tɛ! Ozalí ya kobongama mpo na mobembo?', retry: 'Omɛkí malámu — tótalá balɛ́tɛlɛ elɔngɔ́.', retryMath: 'Omɛkí malámu — tótalá mitúya elɔngɔ́.', praise: 'Mosálá malámu! Tókoba.', actions: { listen: 'Yoka', check: 'Talá', next: 'Elandi', back: 'Zonga', home: 'Ndako' } },
    rw: { label: 'Ikinyarwanda', dir: 'ltr', greet: 'Mwaramutse! Witeguye gutangira urugendo?', retry: 'Wagerageje neza — turebere hamwe inyuguti.', retryMath: 'Wagerageje neza — turebere hamwe imibare.', praise: 'Wakoze neza! Dukomeze.', actions: { listen: 'Tega amatwi', check: 'Genzura', next: 'Ibikurikira', back: 'Subira inyuma', home: 'Ahabanza' } },
    rn: { label: 'Ikirundi', dir: 'ltr', greet: 'Bwakeye! Witeguriye gutangura urugendo?', retry: 'Wagerageje neza — turabire hamwe indome.', retryMath: 'Wagerageje neza — turabire hamwe ibiharuro.', praise: 'Wakoze neza! Tubandanye.', actions: { listen: 'Umviriza', check: 'Suzuma', next: 'Ibikurikira', back: 'Subira inyuma', home: 'Itanguriro' } },
    ps: { label: 'پښتو', dir: 'rtl', greet: 'سهار مو پخیر! آیا د سفر لپاره چمتو یاست؟', retry: 'ښه هڅه — راځئ توري یوځای وګورو.', retryMath: 'ښه هڅه — راځئ شمېرې یوځای وګورو.', praise: 'آفرین! راځئ مخکې لاړ شو.', actions: { listen: 'غوږ ونیسئ', check: 'وګورئ', next: 'بل', back: 'شاته', home: 'کور' } },
    uk: { label: 'Українська', dir: 'ltr', greet: 'Доброго ранку! Готові до прогулянки?', retry: 'Гарна спроба — подивімося на літери разом.', retryMath: 'Гарна спроба — перевірмо числа разом.', praise: 'Чудова робота! Йдемо далі.', taskSwap: 'Зміни один звук, щоб утворити нове слово.', taskBlend: 'Поєднай звуки, щоб прочитати слово.', taskSort: 'Розподіли слово у правильну групу.', taskSpell: 'Склади або доповни написання слова.', taskMeaning: 'Обери значення або речення, що підходить до слова.', taskMath: 'Розв’яжи приклад або математичну модель.', actions: { listen: 'Послухати', check: 'Перевірити', next: 'Далі', back: 'Назад', home: 'На головну' } },
    ru: { label: 'Русский', dir: 'ltr', greet: 'Доброе утро! Готовы к прогулке?', retry: 'Хорошая попытка — давай посмотрим на буквы вместе.', retryMath: 'Хорошая попытка — давай проверим числа вместе.', praise: 'Отличная работа! Идём дальше.', actions: { listen: 'Послушать', check: 'Проверить', next: 'Далее', back: 'Назад', home: 'Домой' } },
    hi: { label: 'हिन्दी', dir: 'ltr', greet: 'सुप्रभात! क्या आप यात्रा के लिए तैयार हैं?', retry: 'अच्छा प्रयास — आइए अक्षरों को साथ देखें।', retryMath: 'अच्छा प्रयास — आइए संख्याओं को साथ देखें।', praise: 'शाबाश! आगे बढ़ते हैं।', taskSwap: 'नया शब्द बनाने के लिए एक ध्वनि बदलें।', taskBlend: 'शब्द पढ़ने के लिए ध्वनियों को मिलाएँ।', taskSort: 'शब्द को सही समूह में छाँटें।', taskSpell: 'शब्द की वर्तनी बनाएँ या पूरी करें।', taskMeaning: 'शब्द के सही अर्थ या वाक्य को चुनें।', taskMath: 'गणित का सवाल या मॉडल हल करें।', actions: { listen: 'सुनें', check: 'जाँचें', next: 'अगला', back: 'पीछे', home: 'मुख्य पृष्ठ' } },
    bn: { label: 'বাংলা', dir: 'ltr', greet: 'সুপ্রভাত! তুমি কি যাত্রার জন্য প্রস্তুত?', retry: 'ভালো চেষ্টা — চলো অক্ষরগুলো একসাথে দেখি।', retryMath: 'ভালো চেষ্টা — চলো সংখ্যাগুলো একসাথে দেখি।', praise: 'দারুণ কাজ! চলো এগিয়ে যাই।', actions: { listen: 'শোনো', check: 'যাচাই করো', next: 'পরবর্তী', back: 'ফিরে যাও', home: 'হোম' } },
    ur: { label: 'اردو', dir: 'rtl', greet: 'صبح بخیر! کیا آپ سفر کے لیے تیار ہیں؟', retry: 'اچھی کوشش — آئیے حروف کو ساتھ دیکھیں۔', retryMath: 'اچھی کوشش — آئیے اعداد کو ساتھ دیکھیں۔', praise: 'شاباش! آگے بڑھتے ہیں۔', actions: { listen: 'سنیں', check: 'جانچیں', next: 'اگلا', back: 'واپس', home: 'ہوم' } },
    ne: { label: 'नेपाली', dir: 'ltr', greet: 'शुभ प्रभात! के तपाईं यात्राको लागि तयार हुनुहुन्छ?', retry: 'राम्रो प्रयास — अक्षरहरू सँगै हेरौं।', retryMath: 'राम्रो प्रयास — संख्याहरू सँगै हेरौं।', praise: 'स्याबास! अगाडि बढौं।', actions: { listen: 'सुन्नुहोस्', check: 'जाँच्नुहोस्', next: 'अर्को', back: 'पछाडि', home: 'गृहपृष्ठ' } },
    ko: { label: '한국어', dir: 'ltr', greet: '좋은 아침이에요! 여행을 시작할 준비가 되었나요?', retry: '좋은 시도예요 — 글자를 함께 살펴봐요.', retryMath: '좋은 시도예요 — 숫자를 함께 살펴봐요.', praise: '잘했어요! 계속 나아가요.', actions: { listen: '듣기', check: '확인', next: '다음', back: '뒤로', home: '홈' } },
    tl: { label: 'Tagalog', dir: 'ltr', greet: 'Magandang umaga! Handa ka na ba sa paglalakbay?', retry: 'Magandang subok — tingnan nating sabay ang mga letra.', retryMath: 'Magandang subok — tingnan nating sabay ang mga numero.', praise: 'Mahusay! Magpatuloy tayo.', actions: { listen: 'Makinig', check: 'Suriin', next: 'Susunod', back: 'Bumalik', home: 'Tahanan' } }
  };

  // Two fixed actions on a packet cover. The readings, questions and audio stay in English.
  var PACKET_DIRECTIONS = {
    es: 'Lee o escucha. Para cada pregunta, elige una línea del texto que te ayude a responder.',
    pt: 'Leia ou escute. Para cada pergunta, escolha uma linha do texto que ajude você a responder.',
    fr: 'Lis ou écoute. Pour chaque question, choisis une ligne du texte qui t’aide à répondre.',
    ar: 'اقرأ أو استمع. لكل سؤال، اختر سطرًا من النص يساعدك على الإجابة.',
    vi: 'Đọc hoặc nghe. Với mỗi câu hỏi, hãy chọn một dòng trong bài giúp em trả lời.',
    zh: '读一读，或者听一听。每道题都从文中选出能帮你回答问题的一行。',
    so: 'Akhri ama dhegayso. Su’aal kasta, dooro sadar qoraalka ka mid ah oo kaa caawinaya inaad ka jawaabto.',
    ht: 'Li oswa koute. Pou chak kesyon, chwazi yon liy nan tèks la ki ede w reponn.',
    sw: 'Soma au sikiliza. Kwa kila swali, chagua mstari wa maandishi unaokusaidia kujibu.',
    fa: 'بخوان یا گوش بده. برای هر پرسش، سطری از متن را انتخاب کن که به تو کمک کند پاسخ بدهی.',
    ln: 'Tángá to yoká. Mpo na motuna mokomoko, poná molɔngɔ moko na makomi oyo ekosalisa yo oyánola.',
    rw: 'Soma cyangwa utege amatwi. Kuri buri kibazo, hitamo umurongo wo mu mwandiko ugufasha gusubiza.',
    rn: 'Soma canke wumvirize. Ku kibazo cose, hitamwo umurongo wo mu gisomwa ugufasha kwishura.',
    ps: 'ولوله یا یې واوره. د هرې پوښتنې لپاره په متن کې داسې یوه کرښه غوره کړه چې له تا سره په ځواب ورکولو کې مرسته وکړي.',
    uk: 'Прочитай або послухай. Для кожного запитання вибери рядок тексту, який допоможе тобі відповісти.',
    ru: 'Прочитай или послушай. Для каждого вопроса выбери строчку текста, которая поможет тебе ответить.',
    hi: 'पढ़ो या सुनो। हर सवाल के लिए पाठ की एक ऐसी पंक्ति चुनो जो जवाब देने में तुम्हारी मदद करे।',
    bn: 'পড়ো বা শোনো। প্রতিটি প্রশ্নের জন্য লেখা থেকে এমন একটি লাইন বেছে নাও যা তোমাকে উত্তর দিতে সাহায্য করবে।',
    ur: 'پڑھو یا سنو۔ ہر سوال کے لیے عبارت میں سے ایک ایسی سطر چنو جو جواب دینے میں تمہاری مدد کرے۔',
    ne: 'पढ वा सुन। हरेक प्रश्नका लागि पाठबाट उत्तर दिन मद्दत गर्ने एउटा हरफ छान।',
    ko: '읽거나 들어 보세요. 질문마다 답을 찾는 데 도움이 되는 줄을 글에서 하나 고르세요.',
    tl: 'Magbasa o makinig. Sa bawat tanong, pumili ng isang linya sa teksto na makatutulong sa iyo na sumagot.'
  };

  var WEATHER_MOODS = [
    { id: 'sunny-meadow', label: 'Sunny Meadow', skyTop: '#CFE8F3', skyBot: '#F7F1DC', hillFar: '#B8CFA4', hillNear: '#8FB37C', sunColor: '#F3CF7A', accent: '#3F6E54' },
    { id: 'golden-hour', label: 'Golden Hour', skyTop: '#EED3B3', skyBot: '#FBF0D9', hillFar: '#C8B08A', hillNear: '#9B9F70', sunColor: '#E99F54', accent: '#9B5630' },
    { id: 'misty-morning', label: 'Misty Morning', skyTop: '#D4DFE3', skyBot: '#EEF3F0', hillFar: '#AABCB7', hillNear: '#7E9990', sunColor: '#F3E5BE', accent: '#3E5F63' },
    { id: 'autumn-breeze', label: 'Autumn Breeze', skyTop: '#E4D8C7', skyBot: '#F8ECDA', hillFar: '#C79B74', hillNear: '#8E885F', sunColor: '#EBB96B', accent: '#8C4D2C' },
    { id: 'rainy-window', label: 'Rainy Window', skyTop: '#7D95A5', skyBot: '#CFD9DD', hillFar: '#6C8482', hillNear: '#4E6B64', sunColor: '#DCE6EA', accent: '#36586A' },
    { id: 'snowy-evening', label: 'Snowy Evening', skyTop: '#334663', skyBot: '#DCE4EC', hillFar: '#93A5B8', hillNear: '#C8D6E3', sunColor: '#F6E8BD', accent: '#3C5473' }
  ];

  var VALLEY_WEATHER_CHOICES = [
    { id: 'auto', label: 'Season default', moodId: '' },
    { id: 'sunny', label: 'Sunny Breeze', moodId: 'sunny-meadow' },
    { id: 'rainy', label: 'Cozy Rain', moodId: 'rainy-window' },
    { id: 'snowy', label: 'Gentle Snow', moodId: 'snowy-evening' },
    { id: 'starry', label: 'Starry Dusk', moodId: 'golden-hour' }
  ];
  var VALLEY_WEATHER_BY_ID = Object.create(null);
  VALLEY_WEATHER_CHOICES.forEach(function (w) { VALLEY_WEATHER_BY_ID[w.id] = w; });

  function getEffectiveValleyWeather(cottageState, defaultWeather) {
    var st = normalizeCottageObj(cottageState);
    var pref = st.weatherPref || 'auto';
    if (pref !== 'auto') {
      if (VALLEY_WEATHER_BY_ID[pref]) {
        var choice = VALLEY_WEATHER_BY_ID[pref];
        var mappedMood = WEATHER_MOODS.find(function (m) { return m.id === choice.moodId; }) || WEATHER_MOODS[0];
        return Object.assign({}, mappedMood, { id: choice.id, label: choice.label, moodId: mappedMood.id });
      }
      var directMood = WEATHER_MOODS.find(function (m) { return m.id === pref; });
      if (directMood) return Object.assign({}, directMood, { moodId: directMood.id });
    }
    if (defaultWeather && typeof defaultWeather === 'object' && defaultWeather.label) {
      return Object.assign({}, defaultWeather, { moodId: defaultWeather.moodId || defaultWeather.id || WEATHER_MOODS[0].id });
    }
    if (typeof defaultWeather === 'string' && defaultWeather) {
      if (VALLEY_WEATHER_BY_ID[defaultWeather] && defaultWeather !== 'auto') {
        var dc = VALLEY_WEATHER_BY_ID[defaultWeather];
        var dm = WEATHER_MOODS.find(function (m) { return m.id === dc.moodId; }) || WEATHER_MOODS[0];
        return Object.assign({}, dm, { id: dc.id, label: dc.label, moodId: dm.id });
      }
      var byStr = WEATHER_MOODS.find(function (m) { return m.id === defaultWeather; });
      if (byStr) return Object.assign({}, byStr, { moodId: byStr.id });
    }
    return Object.assign({}, WEATHER_MOODS[0], { moodId: WEATHER_MOODS[0].id });
  }

  var RECORDED_BOOK_IDS = ['oren', 'mina', 'bram', 'tessa'];
  var RECORDED_READ_IDS = ['read1', 'read2', 'read3'];
  var ALL_READ_IDS = ['read1', 'read2', 'read3', 'read4', 'read5', 'read6', 'read7', 'read8', 'read9',
    'read10', 'read11', 'read12', 'read13', 'read14', 'read15', 'read16', 'read17', 'read18', 'read19', 'read20',
    'read21', 'read22', 'read23', 'read24', 'read25',
    'read26', 'read27', 'read28', 'read29', 'read30',
    'read31', 'read32', 'read33', 'read34', 'read35',
    'read36', 'read37', 'read38', 'read39', 'read40',
    'read41', 'read42', 'read43', 'read44', 'read45'];
  var EARLY_READ_IDS = ['read1', 'read4', 'read5', 'read10', 'read11', 'read12', 'read13', 'read21', 'read22', 'read23', 'read31', 'read32', 'read33', 'read34', 'read35'];
  var GROWING_READ_IDS = ['read2', 'read3', 'read6', 'read14', 'read15', 'read26', 'read27', 'read28', 'read29', 'read30', 'read36', 'read37', 'read38', 'read39', 'read40'];
  var FLUENT_READ_IDS = ['read7', 'read8', 'read9', 'read16', 'read17', 'read18', 'read19', 'read20', 'read24', 'read25', 'read41', 'read42', 'read43', 'read44', 'read45'];
  var ALL_MATH_IDS = ['math1', 'math2', 'math3', 'math4', 'math5', 'math6', 'math7', 'math8', 'math9', 'math10', 'math11', 'math12', 'math13', 'math14', 'math15', 'math16', 'math17', 'math18'];
  var MATH_COMBINE_IDS = ['math1', 'math4', 'math11'];
  var MATH_CHANGE_IDS = ['math2', 'math8', 'math12'];
  var MATH_COMPARE_IDS = ['math3', 'math7', 'math10'];
  var MATH_EQUAL_IDS = ['math5', 'math6', 'math9'];
  var MATH_MULTISTEP_IDS = ['math13', 'math14', 'math15', 'math16', 'math17', 'math18'];
  var ALL_SENTENCE_IDS = ['sentence1', 'sentence2', 'sentence3', 'sentence4', 'sentence5', 'sentence6', 'sentence7', 'sentence8', 'sentence9', 'sentence10', 'sentence11', 'sentence12', 'sentence13', 'sentence14', 'sentence15'];
  var SENTENCE_EVIDENCE_IDS = ['sentence10', 'sentence11', 'sentence12', 'sentence13', 'sentence14', 'sentence15'];
  var MATH_SCHEMA_LABELS = {
    combine: 'Combine',
    change: 'Change',
    compare: 'Compare',
    equal_groups: 'Equal groups',
    multistep: 'Two-step'
  };
  var MATH_BUNDLE_BY_SCHEMA = {
    all: 'math-all',
    combine: 'math-combine',
    change: 'math-change',
    compare: 'math-compare',
    equal_groups: 'math-equal',
    multistep: 'math-multistep'
  };
  var VILLAGE_SEASONS = [
    { id: 'spring', label: 'Spring Blossom', short: 'Spring', icon: '🌸', tagline: 'Clover sprouts and warm morning rain along the brook.', keepsake: 'Pressed Clover Ribbon' },
    { id: 'summer', label: 'Summer Sun', short: 'Summer', icon: '🌻', tagline: 'Fireflies at dusk and tall meadow grass by the lane.', keepsake: 'Sunbeam Meadow Pin' },
    { id: 'autumn', label: 'Autumn Harvest', short: 'Autumn', icon: '🍁', tagline: 'Golden maple leaves and lantern light across the bridge.', keepsake: 'Maple Lantern Seal' },
    { id: 'winter', label: 'Winter Hearth', short: 'Winter', icon: '❄️', tagline: 'Crisp frost on the panes and glowing birch logs inside.', keepsake: 'Hearthside Snowflake Stamp' }
  ];
  var SEASON_BY_ID = Object.create(null);
  VILLAGE_SEASONS.forEach(function (s) { SEASON_BY_ID[s.id] = s; });
  function getActiveSeason(pref, optDate) {
    if (pref && pref !== 'auto' && SEASON_BY_ID[pref]) return SEASON_BY_ID[pref];
    var dt = (optDate && typeof optDate.getMonth === 'function' && typeof optDate.getTime === 'function' && !isNaN(optDate.getTime())) ? optDate : new Date();
    var m = dt.getMonth();
    if (m >= 2 && m <= 4) return SEASON_BY_ID.spring;
    if (m >= 5 && m <= 7) return SEASON_BY_ID.summer;
    if (m >= 8 && m <= 10) return SEASON_BY_ID.autumn;
    return SEASON_BY_ID.winter;
  }
  var CROSSOVER_QUESTS = [
    {
      id: 'oren_cora',
      title: 'Lantern Scones for the Tower',
      pair: ['oren', 'cora'],
      pairLabel: 'Oren + Cora',
      scene: 'lighthouse',
      stamp: 'Beacon Bread Stamp',
      intro: 'Thick sea mist is rolling toward the point. Oren packed warm oat scones in waxed linen, and Cora needs help carrying them up the winding tower stairs while checking the lantern signal log.',
      questions: [
        ['Why did Oren wrap the oat scones in waxed linen before walking to Cora\'s tower?', 'To keep the scones warm and dry in the sea mist', ['To make the basket heavier', 'To hide the scones from Pip'], 'Think about what sea mist does to warm bread.', 'Waxed linen keeps damp sea air out so Cora\'s scones stay warm.'],
        ['Cora reads the lamp log: "Three steady flashes mean clear channel." Which word names a safe path for boats?', 'channel', ['lantern', 'linen'], 'Look for the water path word in Cora\'s log.', 'A channel is the clear water path ships follow safely.'],
        ['Oren brought 24 scones and shared 9 with the pier crew before climbing the stairs. How many scones reach the tower?', '15 scones', ['33 scones', '14 scones'], 'Start at 24 and count back 9 (or subtract 10 and add 1).', '24 − 9 = 15 warm scones reach Cora at the top.']
      ],
      evidence: ['Which clue proves Oren and Cora worked as a team?', 'Oren baked and wrapped supplies while Cora kept the fog watch running.', ['Both neighbors stayed indoors until noon.', 'Only one neighbor knew where the lighthouse stood.'], 'Each neighbor contributed a needed craft: baking and keeping the beam steady.'],
      keepsakeNote: 'Shared oat scones by the lighthouse lantern during a misty watch.'
    },
    {
      id: 'bram_tessa',
      title: 'Sundial in the Meadow',
      pair: ['bram', 'tessa'],
      pairLabel: 'Bram + Tessa',
      scene: 'seed',
      stamp: 'Meadow Sundial Stamp',
      intro: 'Bram set a brass pointer in Tessa\'s sunny herb patch to compare the moving shadow with his pocket watch. Together they record which blooms open at noon.',
      questions: [
        ['How does a sundial show the passing hours on a bright day?', 'Its shadow moves steadily as the sun crosses the sky', ['Its brass gears wind themselves up', 'The flowers push the pointer around'], 'Think about what light casts behind a standing pointer.', 'Sunlight casts a shadow that shifts steadily across the dial.'],
        ['Tessa noted that noon-flowers opened at 11:30 and closed at 2:30. How many hours did they stay open?', '3 hours', ['2 hours', '5 hours'], 'Count forward from 11:30 → 12:30 → 1:30 → 2:30.', 'From 11:30 to 2:30 is exactly 3 full hours.'],
        ['Which pair of words shares the same root meaning "measure"?', 'meter and thermometer', ['shadow and meadow', 'petal and brass'], 'Listen for the shared root "meter".', 'Both meter and thermometer build from the root meaning measure.']
      ],
      evidence: ['What observation links Bram\'s clockwork with Tessa\'s botany notes?', 'Matching watch times to shadow marks showed exactly when the blooms opened.', ['The shadow vanished whenever rainclouds cleared.', 'The brass pointer grew roots in the soil.'], 'Comparing clock time and sunlight patterns connected both neighbors\' notebooks.'],
      keepsakeNote: 'Marked noon shadows alongside blooming meadow herbs with Bram and Tessa.'
    },
    {
      id: 'linden_tessa',
      title: 'Clover Hive Survey',
      pair: ['linden', 'tessa'],
      pairLabel: 'Linden + Tessa',
      scene: 'bee',
      stamp: 'Clover Pollinator Stamp',
      intro: 'Linden\'s scout bees have been returning with bright yellow pollen. Tessa walks the meadow edge with Linden to map which flower beds draw the busiest visitors.',
      questions: [
        ['What clue on a returning bee\'s legs tells Linden she found rich blossoms?', 'Bright yellow pollen dusted along her legs', ['Drops of cold seawater', 'Small pebbles from the brook'], 'Look at what the intro says the scout bees carry back.', 'Bees gather yellow pollen on their legs while sipping sweet nectar.'],
        ['Tessa counted 4 clover patches with 7 bees resting on each patch. How many bees did she count?', '28 bees', ['11 bees', '24 bees'], 'Four equal groups of 7: double 7 is 14, then double again.', '4 × 7 = 28 busy bees across the clover patches.'],
        ['Why do flowers benefit when bees carry pollen from one bloom to another?', 'Pollination helps the plants make seeds and fruit', ['It makes the petals turn grey', 'It stops rain from reaching the soil'], 'Think about what pollen helps a plant produce next.', 'Moving pollen between blooms lets plants grow new seeds.']
      ],
      evidence: ['Which evidence best supports planting more clover near the orchard?', 'Scout bees consistently returned from clover beds carrying heavy pollen loads.', ['Clover leaves stay buried underground all summer.', 'Bees only fly when the meadow is completely dark.'], 'Direct counts of returning pollen-dusted bees prove clover feeds the hives.'],
      keepsakeNote: 'Mapped clover patches and pollinator flights across the valley meadow.'
    },
    {
      id: 'cora_mina',
      title: 'Harbor Fog Signals',
      pair: ['cora', 'mina'],
      pairLabel: 'Cora + Mina',
      scene: 'rainbay',
      stamp: 'Harbor Signal Stamp',
      intro: 'When low clouds blanket the bay, Cora\'s tower light and Mina\'s pier bell answer each other in a steady rhythm so the evening ferry docks right on time.',
      questions: [
        ['Why does the ferry crew listen for Mina\'s pier bell as well as watching for Cora\'s light?', 'Thick fog can dim light, so sound gives a second reliable cue', ['Bells make the wind stop blowing', 'The ferry has no steering wheel'], 'Think about having two senses working together in fog.', 'Combining light flashes with bell tones keeps navigation safe in heavy mist.'],
        ['Mina logged 3 ferry crossings carrying 16 passengers each. How many passengers crossed the bay?', '48 passengers', ['19 passengers', '36 passengers'], 'Split 16 into 10 + 6: three 10s (30) plus three 6s (18).', '3 × 16 = 48 passengers safely crossed the bay.'],
        ['In the sentence "The fog thickened; consequently, Cora switched on the stronger beam," what does "consequently" signal?', 'A result caused by the first idea', ['A list of unrelated snacks', 'A time long in the past'], 'Ask: what happened because the fog thickened?', 'Consequently signals an effect or result.']
      ],
      evidence: ['Which detail from the log proves the harbor signals worked?', 'Every scheduled ferry reached the pier smoothly despite low visibility.', ['No boats left the shore all month.', 'The pier bell was stored in the attic.'], 'Timely, safe arrivals in fog show the tower-and-pier signals succeeded.'],
      keepsakeNote: 'Coordinated lighthouse flashes and pier bells across the misty harbor.'
    },
    {
      id: 'oren_linden',
      title: 'Honey-Oat Festival Loaves',
      pair: ['oren', 'linden'],
      pairLabel: 'Oren + Linden',
      scene: 'foodtruck',
      stamp: 'Harvest Loaf Stamp',
      intro: 'Village festival morning is here! Linden delivers jars of golden clover honey to Oren\'s warm bakery so every neighbor can share a fresh slice at the square.',
      questions: [
        ['Oren baked 18 loaves in the first batch and 14 loaves in the second batch, then set aside 6 for the ferry crew. How many loaves go to the square?', '26 loaves', ['38 loaves', '20 loaves'], 'First add 18 + 14 = 32, then subtract 6.', '32 − 6 = 26 warm honey-oat loaves reach the square.'],
        ['Which word best describes Linden\'s honey when it pours slowly in a thick golden ribbon?', 'viscous', ['brittle', 'hollow'], 'Think of a science word for thick, slow-flowing liquid.', 'Viscous describes a liquid that flows thickly and slowly, like honey.'],
        ['Choose the best transition to combine these ideas: "Oren checked the oven timer early, ___ the crusts turned golden instead of burning."', 'so', ['although', 'unless'], 'One action caused a good result.', 'Using "so" clearly connects the careful check to the golden crusts.']
      ],
      evidence: ['How did Oren and Linden make sure the festival table had enough for everyone?', 'They combined Linden\'s honey jars with two planned baking batches and counted portions.', ['They guessed the oven temperature without a timer.', 'They left the loaves cooling in the rain.'], 'Careful batch planning and counting ensured every neighbor got a warm slice.'],
      keepsakeNote: 'Baked golden honey-oat festival loaves with Oren and Linden.'
    }
  ];
  var CROSSOVER_BY_ID = Object.create(null);
  CROSSOVER_QUESTS.forEach(function (q) { CROSSOVER_BY_ID[q.id] = q; });
  var CUSTOM_READ_IDS = ['custom-read', 'custom-read-2', 'custom-read-3', 'custom-read-4', 'custom-read-5'];
  var MAX_CUSTOM_PASSAGES = 5;
  function isCustomReadId(id) {
    return CUSTOM_READ_IDS.indexOf(String(id || '')) >= 0;
  }
  var VALID_PASSAGE_SCENES = ['pond', 'bee', 'ice', 'seed', 'firefly', 'tidepool', 'beaver', 'watercycle', 'owl',
    'redhen', 'pinetrail', 'kite', 'rainbay', 'lighthouse', 'observatory', 'trailcrew', 'cityblocks', 'alewife', 'treerings', 'oysterreef',
    'sunnymat', 'treasuremap', 'shipshop', 'quietroom', 'library',
    'skatepark', 'foodtruck', 'goalkeeper', 'gamelevel', 'firstrun',
    'starbarn', 'lostcoins', 'citystage', 'rainkitchen', 'waterfall', 'nightgarden', 'canyon', 'harborbridge', 'pocketgarden', 'monarch', 'whales', 'seaclock', 'spongepark', 'forestroots', 'curbcut'];
  var SCENE_LABELS = {
    pond: 'Pond & frog',
    bee: 'Meadow & bee',
    ice: 'Mountain glacier',
    seed: 'Sprouting seed',
    firefly: 'Firefly night',
    tidepool: 'Coastal tide pool',
    beaver: 'Forest stream & beaver',
    watercycle: 'Cloud & water cycle',
    owl: 'Pine woods & owl',
    redhen: 'Farm pond & red hen',
    pinetrail: 'Pine trail & frog',
    kite: 'Lake & kite',
    rainbay: 'Boat bay in the rain',
    lighthouse: 'Harbor lighthouse',
    observatory: 'Observatory at sunset',
    trailcrew: 'Mountain trail crew',
    cityblocks: 'City street trees',
    alewife: 'River fish run',
    treerings: 'Tree ring archive',
    oysterreef: 'Oyster reef shoreline',
    sunnymat: 'Sunny mat & cat',
    treasuremap: 'Treasure map & pond',
    shipshop: 'Ship shop & dock',
    quietroom: 'Quiet classroom',
    library: 'Town libraries',
    skatepark: 'Building a skate park',
    foodtruck: 'Busy food truck',
    goalkeeper: 'Keeper on the field',
    gamelevel: 'Making a game level',
    firstrun: 'First race training',
    starbarn: 'Star barn at dusk',
    lostcoins: 'Pouch & three coins',
    citystage: 'Giraffe puppet show',
    rainkitchen: 'Rainy kitchen',
    waterfall: 'Waterfall & rainbow',
    nightgarden: 'Moth & bat garden',
    canyon: 'Layered canyon',
    harborbridge: 'Bridge across the harbor',
    pocketgarden: 'Neighborhood garden',
    monarch: 'Monarch migration',
    whales: 'Whales & sound waves',
    seaclock: 'Stars & sea clocks',
    spongepark: 'Rain gardens & paths',
    forestroots: 'Forest root networks',
    curbcut: 'Sidewalk ramps'
  };
  var READ_BAND_BY_ID = {
    read1: 'early', read2: 'growing', read3: 'growing',
    read4: 'early', read5: 'early', read6: 'growing',
    read7: 'fluent', read8: 'fluent', read9: 'fluent',
    read10: 'early',
    read11: 'early',
    read12: 'early',
    read13: 'early',
    read14: 'growing',
    read15: 'growing',
    read16: 'fluent',
    read17: 'fluent',
    read18: 'fluent',
    read19: 'fluent',
    read20: 'fluent',
    read21: 'early',
    read22: 'early',
    read23: 'early',
    read24: 'fluent',
    read25: 'fluent',
    read26: 'growing',
    read27: 'growing',
    read28: 'growing',
    read29: 'growing',
    read30: 'growing',
    read31: 'early',
    read32: 'early',
    read33: 'early',
    read34: 'early',
    read35: 'early',
    read36: 'growing',
    read37: 'growing',
    read38: 'growing',
    read39: 'growing',
    read40: 'growing',
    read41: 'fluent',
    read42: 'fluent',
    read43: 'fluent',
    read44: 'fluent',
    read45: 'fluent'
  };
  var READ_PASSAGE_META = {
    read1: { band: 'early', bandLabel: 'Early \u00b7 Gr 1\u20132', sub: 'Frog at the pond \u00b7 6 sentences', sceneLabel: 'Pond & frog', picture: 'pond', animLabel: 'Pond ripple animation \u00b7 6 sentences' },
    read2: { band: 'growing', bandLabel: 'Growing \u00b7 Gr 3\u20135', sub: 'Honeybee waggle dance \u00b7 4 sentences', sceneLabel: 'Meadow & bee', picture: 'bee', animLabel: 'Scout bee dance animation \u00b7 4 sentences' },
    read3: { band: 'growing', bandLabel: 'Growing \u00b7 Gr 3\u20135', sub: 'Moving mountain glacier \u00b7 6 sentences', sceneLabel: 'Mountain glacier', picture: 'ice', animLabel: 'Glacier valley animation \u00b7 6 sentences' },
    read4: { band: 'early', bandLabel: 'Early \u00b7 Gr 1\u20132', sub: 'Seed to golden sunflower \u00b7 6 sentences', sceneLabel: 'Sprouting seed', picture: 'seed', animLabel: 'Sprouting seed animation \u00b7 6 sentences' },
    read5: { band: 'early', bandLabel: 'Early \u00b7 Gr 1\u20132', sub: 'Glowing fireflies at dusk \u00b7 6 sentences', sceneLabel: 'Firefly night', picture: 'firefly', animLabel: 'Firefly meadow animation \u00b7 6 sentences' },
    read6: { band: 'growing', bandLabel: 'Growing \u00b7 Gr 3\u20135', sub: 'Life inside a coastal rock pool \u00b7 6 sentences', sceneLabel: 'Coastal tide pool', picture: 'tidepool', animLabel: 'Tide pool animation \u00b7 6 sentences' },
    read7: { band: 'fluent', bandLabel: 'Fluent \u00b7 Gr 4\u20136', sub: 'Dam & wetland builders \u00b7 6 sentences', sceneLabel: 'Forest stream & beaver', picture: 'beaver', animLabel: 'Forest stream & beaver animation \u00b7 6 sentences' },
    read8: { band: 'fluent', bandLabel: 'Fluent \u00b7 Gr 4\u20136', sub: 'Lake to cloud & back \u00b7 6 sentences', sceneLabel: 'Cloud & water cycle', picture: 'watercycle', animLabel: 'Cloud & water cycle animation \u00b7 6 sentences' },
    read9: { band: 'fluent', bandLabel: 'Fluent \u00b7 Gr 4\u20136', sub: 'Silent twilight flight \u00b7 6 sentences', sceneLabel: 'Pine woods & owl', picture: 'owl', animLabel: 'Pine woods & owl animation \u00b7 6 sentences' },
    read10: { band: 'early', bandLabel: 'Early \u00b7 Gr 1\u20132', sub: 'A kind hen and a lucky bug \u00b7 4 sentences', sceneLabel: 'Farm pond & red hen', picture: 'redhen', animLabel: 'Farm pond & red hen animation \u00b7 4 sentences' },
    read11: { band: 'early', bandLabel: 'Early \u00b7 Gr 1\u20132', sub: 'A frog from splash to sleep \u00b7 4 sentences', sceneLabel: 'Pine trail & frog', picture: 'pinetrail', animLabel: 'Pine trail & frog animation \u00b7 4 sentences' },
    read12: { band: 'early', bandLabel: 'Early \u00b7 Gr 1\u20132', sub: 'A windy day with two friends \u00b7 4 sentences', sceneLabel: 'Lake & kite', picture: 'kite', animLabel: 'Lake & kite animation \u00b7 4 sentences' },
    read13: { band: 'early', bandLabel: 'Early \u00b7 Gr 1\u20132', sub: 'Yellow coats and a sailboat \u00b7 4 sentences', sceneLabel: 'Boat bay in the rain', picture: 'rainbay', animLabel: 'Boat bay in the rain animation \u00b7 4 sentences' },
    read14: { band: 'growing', bandLabel: 'Growing \u00b7 Gr 3\u20135', sub: 'Light and sound guide the boats \u00b7 4 sentences', sceneLabel: 'Harbor lighthouse', picture: 'lighthouse', animLabel: 'Harbor lighthouse animation \u00b7 4 sentences' },
    read15: { band: 'growing', bandLabel: 'Growing \u00b7 Gr 3\u20135', sub: 'A hilltop evening with the planets \u00b7 4 sentences', sceneLabel: 'Observatory at sunset', picture: 'observatory', animLabel: 'Observatory at sunset animation \u00b7 4 sentences' },
    read16: { band: 'fluent', bandLabel: 'Fluent \u00b7 Gr 4\u20136', sub: 'A crew repairs a mountain path \u00b7 4 sentences', sceneLabel: 'Mountain trail crew', picture: 'trailcrew', animLabel: 'Mountain trail crew animation \u00b7 4 sentences' },
    read17: { band: 'fluent', bandLabel: 'Fluent \u00b7 Challenge', sub: 'Trees that cool a hot street \u00b7 4 sentences', sceneLabel: 'City street trees', picture: 'cityblocks', animLabel: 'City street trees animation \u00b7 4 sentences' },
    read18: { band: 'fluent', bandLabel: 'Fluent \u00b7 Challenge', sub: 'Silver fish return to the ponds \u00b7 4 sentences', sceneLabel: 'River fish run', picture: 'alewife', animLabel: 'River fish run animation \u00b7 4 sentences' },
    read19: { band: 'fluent', bandLabel: 'Fluent \u00b7 Challenge', sub: 'Weather stories saved in wood \u00b7 4 sentences', sceneLabel: 'Tree ring archive', picture: 'treerings', animLabel: 'Tree ring archive animation \u00b7 4 sentences' },
    read20: { band: 'fluent', bandLabel: 'Fluent \u00b7 Challenge', sub: 'A fair test beside the sea \u00b7 4 sentences', sceneLabel: 'Oyster reef shoreline', picture: 'oysterreef', animLabel: 'Oyster reef shoreline animation \u00b7 4 sentences' },
    read21: { band: 'early', bandLabel: 'Early \u00b7 Easy start', sub: 'An easy first story \u00b7 4 sentences', sceneLabel: 'Sunny mat & cat', picture: 'sunnymat', animLabel: 'Sunny mat & cat animation \u00b7 4 sentences' },
    read22: { band: 'early', bandLabel: 'Early \u00b7 Easy start', sub: 'Two friends look for something \u00b7 4 sentences', sceneLabel: 'Treasure map & pond', picture: 'treasuremap', animLabel: 'Treasure map & pond animation \u00b7 4 sentences' },
    read23: { band: 'early', bandLabel: 'Early \u00b7 Gr 1\u20132', sub: 'A day by the dock \u00b7 4 sentences', sceneLabel: 'Ship shop & dock', picture: 'shipshop', animLabel: 'Ship shop & dock animation \u00b7 4 sentences' },
    read24: { band: 'fluent', bandLabel: 'Fluent \u00b7 Challenge', sub: 'How a room can help you hear \u00b7 4 sentences', sceneLabel: 'Quiet classroom', picture: 'quietroom', animLabel: 'Quiet classroom animation \u00b7 4 sentences' },
    read25: { band: 'fluent', bandLabel: 'Fluent \u00b7 Challenge', sub: 'Two studies, one good plan \u00b7 4 sentences', sceneLabel: 'Town libraries', picture: 'library', animLabel: 'Town libraries animation \u00b7 4 sentences' },
    read26: { band: 'growing', bandLabel: 'Growing \u00b7 Gr 3\u20135', sub: 'From an idea to a party \u00b7 6 sentences', sceneLabel: 'Building a skate park', picture: 'skatepark', animLabel: 'Building a skate park animation \u00b7 6 sentences' },
    read27: { band: 'growing', bandLabel: 'Growing \u00b7 Gr 3\u20135', sub: 'A small kitchen on wheels \u00b7 6 sentences', sceneLabel: 'Busy food truck', picture: 'foodtruck', animLabel: 'Busy food truck animation \u00b7 6 sentences' },
    read28: { band: 'growing', bandLabel: 'Growing \u00b7 Gr 3\u20135', sub: 'Eyes, feet, and hands \u00b7 6 sentences', sceneLabel: 'Keeper on the field', picture: 'goalkeeper', animLabel: 'Keeper on the field animation \u00b7 6 sentences' },
    read29: { band: 'growing', bandLabel: 'Growing \u00b7 Gr 3\u20135', sub: 'Plan it, play it, fix it \u00b7 6 sentences', sceneLabel: 'Making a game level', picture: 'gamelevel', animLabel: 'Making a game level animation \u00b7 6 sentences' },
    read30: { band: 'growing', bandLabel: 'Growing \u00b7 Gr 3\u20135', sub: 'A little more each week \u00b7 6 sentences', sceneLabel: 'First race training', picture: 'firstrun', animLabel: 'First race training animation \u00b7 6 sentences' },
    read31: { band: 'early', bandLabel: 'Early \u00b7 Gr 1\u20132', sub: 'R-controlled vowels decodable \u00b7 6 sentences', sceneLabel: 'Star barn at dusk', picture: 'starbarn', animLabel: 'Star barn animation \u00b7 6 sentences' },
    read32: { band: 'early', bandLabel: 'Early \u00b7 Gr 1\u20132', sub: 'Diphthongs ou / oi / oy / ow \u00b7 6 sentences', sceneLabel: 'Pouch & three coins', picture: 'lostcoins', animLabel: 'Coins in the soil animation \u00b7 6 sentences' },
    read33: { band: 'early', bandLabel: 'Early \u00b7 Gr 1\u20132', sub: 'Soft c and soft g decodable \u00b7 6 sentences', sceneLabel: 'Giraffe puppet show', picture: 'citystage', animLabel: 'City stage animation \u00b7 6 sentences' },
    read34: { band: 'early', bandLabel: 'Early \u00b7 Gr 1\u20132', sub: 'Inflections -ed and -ing \u00b7 6 sentences', sceneLabel: 'Rainy kitchen', picture: 'rainkitchen', animLabel: 'Rainy kitchen animation \u00b7 6 sentences' },
    read35: { band: 'early', bandLabel: 'Early \u00b7 Gr 1\u20132', sub: 'Compound & two-syllable words \u00b7 6 sentences', sceneLabel: 'Waterfall & rainbow', picture: 'waterfall', animLabel: 'Waterfall hike animation \u00b7 6 sentences' },
    read36: { band: 'growing', bandLabel: 'Growing \u00b7 Gr 3\u20135', sub: 'Night pollinators \u00b7 2 paragraphs', sceneLabel: 'Moth & bat garden', picture: 'nightgarden', animLabel: 'Night garden animation \u00b7 8 sentences' },
    read37: { band: 'growing', bandLabel: 'Growing \u00b7 Gr 3\u20135', sub: 'Weathering & canyons \u00b7 2 paragraphs', sceneLabel: 'Layered canyon', picture: 'canyon', animLabel: 'Canyon river animation \u00b7 8 sentences' },
    read38: { band: 'growing', bandLabel: 'Growing \u00b7 Gr 3\u20135', sub: 'Bridge engineering \u00b7 2 paragraphs', sceneLabel: 'Bridge across the harbor', picture: 'harborbridge', animLabel: 'Harbor bridge animation \u00b7 8 sentences' },
    read39: { band: 'growing', bandLabel: 'Growing \u00b7 Gr 3\u20135', sub: 'Community pocket garden \u00b7 2 paragraphs', sceneLabel: 'Neighborhood garden', picture: 'pocketgarden', animLabel: 'Pocket garden animation \u00b7 8 sentences' },
    read40: { band: 'growing', bandLabel: 'Growing \u00b7 Gr 3\u20135', sub: 'Monarch migration \u00b7 2 paragraphs', sceneLabel: 'Monarch migration', picture: 'monarch', animLabel: 'Monarch meadow animation \u00b7 8 sentences' },
    read41: { band: 'fluent', bandLabel: 'Fluent \u00b7 Gr 4\u20136', sub: 'Whale acoustics & ocean corridors \u00b7 3 paragraphs', sceneLabel: 'Whales & sound waves', picture: 'whales', animLabel: 'Ocean acoustics animation \u00b7 9 sentences' },
    read42: { band: 'fluent', bandLabel: 'Fluent \u00b7 Gr 4\u20136', sub: 'Stars, longitude & sea clocks \u00b7 3 paragraphs', sceneLabel: 'Stars & sea clocks', picture: 'seaclock', animLabel: 'Sea navigation animation \u00b7 9 sentences' },
    read43: { band: 'fluent', bandLabel: 'Fluent \u00b7 Gr 4\u20136', sub: 'Urban sponge parks & storms \u00b7 3 paragraphs', sceneLabel: 'Rain gardens & paths', picture: 'spongepark', animLabel: 'Sponge park animation \u00b7 9 sentences' },
    read44: { band: 'fluent', bandLabel: 'Fluent \u00b7 Gr 4\u20136', sub: 'Forest root networks \u00b7 3 paragraphs', sceneLabel: 'Forest root networks', picture: 'forestroots', animLabel: 'Forest roots animation \u00b7 9 sentences' },
    read45: { band: 'fluent', bandLabel: 'Fluent \u00b7 Gr 4\u20136', sub: 'Curb cuts & universal design \u00b7 3 paragraphs', sceneLabel: 'Sidewalk ramps', picture: 'curbcut', animLabel: 'Universal sidewalks animation \u00b7 9 sentences' }
  };
  var SCENE_BEAT_LABELS = {
    read1: ['Narrow path', 'Green grass', 'Quiet frog', 'Big splash', 'Water rings', 'Under the leaf'],
    read2: ['Flower patch', 'Flight home', 'Waggle dance', 'Loop & repeat'],
    read3: ['Mountain snow', 'Heavy ice', 'Slow slide', 'Carved valley', 'Blue meltwater', 'Downstream life'],
    read4: ['Rain on soil', 'Seed sips', 'Pale root', 'Green sprout', 'Open leaves', 'Golden bloom'],
    read5: ['Sunset grass', 'Dusk climb', 'First flash', 'Answer glow', 'Floating sparks', 'Night signals'],
    read6: ['Low tide', 'Sea stars', 'Shell crab', 'Kelp & fish', 'Waves return', 'Fresh shelter'],
    read7: ['Swift creek', 'Branch pull', 'Stacked dam', 'Rising pond', 'Dome lodge', 'New wetland'],
    read8: ['Warm lake', 'Rising vapor', 'Silver cloud', 'Mountain wind', 'Cool rain', 'Creeks refill'],
    read9: ['Purple dusk', 'Hollow oak', 'Silent wings', 'Faint rustle', 'Fence perch', 'Moonlit valley'],
    read10: ['Wet log', 'Bug in the cup', 'Hop free', 'Warm hut'],
    read11: ['Pine trail', 'Slick rock', 'Ten stars', 'Soft grass'],
    read12: ['Pine lane', 'A wide kite', 'Huge waves', 'Warm cake'],
    read13: ['Gray clouds', 'Green pier', 'Yellow coats', 'Peach toast'],
    read14: ['Dark rocks', 'Loud horn', 'Lantern beam', 'Calm port'],
    read15: ['Notebook packed', 'Maple breeze', 'Silver dome', 'Saturn sketch'],
    read16: ['Before sunrise', 'Shaky bridge', 'Stone steps', 'The overlook'],
    read17: ['Heat map', 'Tree pits', 'Weekly rain', 'Leafy walk'],
    read18: ['Spring migration', 'Old dam', 'Rock fishway', 'Fish count'],
    read19: ['Rings grow', 'Wet & dry', 'Patterns match', 'Old rafters'],
    read20: ['Storm question', 'Two sensor sites', 'Wave energy', 'Living shoreline'],
    read21: ['Warm sun', 'Small map', 'Tap, tap, tap', 'Sam and the cat'],
    read22: ['Big tan map', 'Run to the pond', 'Dig in the mud', 'A fun jig'],
    read23: ['The ship shop', 'A thick shell', 'The big rock', 'Fish snacks'],
    read24: ['Clear speech', 'Echoes', 'Soft panels', 'Calm reading'],
    read25: ['Twelve towns', 'More library cards', 'Lost books', 'Open doors'],
    read26: ['A safe place', 'Easy to reach', 'Dig the ground', 'Steel bars', 'Lights and benches', 'Opening day'],
    read27: ['Plan the menu', 'Only a few meals', 'A place for every tool', 'The lunch line', 'Orders and cooking', 'Count the money'],
    read28: ['Watch the field', 'Step toward the ball', 'Hands up high', 'Hold it tight', 'Dive or jump', 'Keep getting better'],
    read29: ['Start with a goal', 'Check the path', 'Other people play', 'Find the bugs', 'Write it down', 'Color, light, and sound'],
    read30: ['Jog, then walk', 'A little longer', 'Run with a friend', 'Race morning', 'Cups of water', 'Cheer for every runner'],
    read31: ['Dirt path', 'Bird on fork', 'North storm', 'Thirsty horse', 'Market crops', 'Barn star'],
    read32: ['Brown pouch', 'Coins in soil', 'Loud owl', 'Count coins', 'Return the pouch', 'Porch chowder'],
    read33: ['City ride', 'Giraffe puppet', 'Silver pencil', 'Dancing mice', 'Thank-you card', 'Cedar ride'],
    read34: ['Rainy kitchen', 'Mixing batter', 'Sliced apples', 'Warm steam', 'Tasting crust', 'Bright afternoon'],
    read35: ['Blue backpack', 'Brook trail', 'Mist rainbow', 'Sketchbook', 'Signpost rabbit', 'Bedroom wall'],
    read36: ['Afternoon bees', 'Night shift', 'Pale petals', 'Hovering moths', 'Nectar bats', 'Fruit & seeds', 'Porch lights', 'Shielded lamps'],
    read37: ['Winding river', 'Melting snow', 'Sand & pebbles', 'Deep canyon', 'Rock layers', 'Ancient fossils', 'Winter frost', 'Slow change'],
    read38: ['Harbor strait', 'Coastal gusts', 'Rigid deck', 'Flexible cables', 'Scale models', 'Wind tunnel', 'Deck edge', 'Built to bend'],
    read39: ['Weedy corner', 'Garden sketch', 'Soil check', 'Cedar beds', 'Rain barrels', 'Bean vines', 'Shady bench', 'Shared harvest'],
    read40: ['Autumn flight', 'Long journey', 'Sun compass', 'Changing sky', 'Flower stops', 'Milkweed eggs', 'Spring relay', 'Growing a route'],
    read41: ['Deep waters', 'Low notes', 'Mother & calf', 'Ship engines', 'Hydrophones', 'Masked calls', 'Slower routes', 'Quieter waters', 'Shared ocean'],
    read42: ['Latitude', 'Longitude', 'Lost at sea', 'Solar noon', 'Pendulum swings', 'Marine timepiece', 'Trial voyage', 'Safer routes', 'Satellites'],
    read43: ['Forest soil', 'Paved streets', 'Cloudburst', 'Sponge parks', 'Permeable paths', 'Garden bowls', 'Filtering roots', 'Stored moisture', 'Working park'],
    read44: ['Tall trees', 'Fungal threads', 'Partnership', 'Water & minerals', 'Leaf sugars', 'Carbon transfer', 'Shaded sapling', 'Warning signals', 'Resilient woods'],
    read45: ['High curbs', 'Blocked route', 'Student advocates', 'Skeptics', 'Smooth ramps', 'Wheels & carts', 'Curb-cut effect', 'More examples', 'Design for all']
  };
  var SENTENCE_TOPIC_MAP = ['pond', 'pond', 'pond', 'cave', 'cheer', 'seed', 'bee', 'watercycle', 'ice', 'quietroom', 'library', 'skatepark', 'oysterreef', 'foodtruck', 'firstrun'];
  // The painted moment that fits each sentence, such as a frog on dry land.
  var SENTENCE_SCENE_LINES = [5, 2, 3, 0, 0, 3, 1, 4, 2, 2, 3, 3, 2, 4, 5];
  function isRecordedReadId(id) { return RECORDED_READ_IDS.indexOf(id) >= 0; }
  function isExtendedReadId(id) { return /^read[4-9]$/.test(String(id || '')); }
  function isPassagesExtReadId(id) { return /^read(?:3[1-9]|4[0-5])$/.test(String(id || '')); }
  function isExtendedMathSentId(id) { return /^(?:math1[3-8]|sentence1[0-5])$/.test(String(id || '')); }
  // These passages come from other Packets pages, and they play the same
  // recordings. A number is a Pathway mini-book step. A name is a comprehension
  // passage, whose chosen sentences are in packets_story_trail_comp_reads.js.
  var MINIBOOK_READS = { read10: 3, read11: 5, read12: 6, read13: 7, read14: 8, read15: 9, read16: 10, read17: 11, read18: 12, read19: 13, read20: 15,
    read21: 1, read22: 2, read23: 4, read24: 14, read25: 16,
    read26: 'comp_hilo_skate_park', read27: 'comp_hilo_food_truck', read28: 'comp_hilo_goalkeeper', read29: 'comp_hilo_game_testing', read30: 'comp_hilo_first_race' };
  function isMinibookReadId(id) { return Object.prototype.hasOwnProperty.call(MINIBOOK_READS, String(id)); }
  function minibookPack(id) {
    if (!isMinibookReadId(id)) return '';
    return typeof MINIBOOK_READS[id] === 'string' ? 'comp_reads' : 'pathway_' + (Math.floor((MINIBOOK_READS[id] - 1) / 4) * 4 + 1);
  }
  // One alternate per numbered line. Keep question references, previews,
  // narration and paper editions aligned with the original text.
  var SIMPLE_READ_SENTENCES = {
    read1: [
      "Sam walked down a path to the pond.",
      "Grass grew in the muddy marsh.",
      "A green frog sat on a flat stone by the water.",
      "Sam came closer and heard a splash.",
      "Little rings spread across the water.",
      "Two ducks saw the frog swim under a leaf."
    ],
    read2: [
      "At the flowers, a scout bee drinks nectar and gets yellow pollen on her legs.",
      "She flies home to tell the other bees where to go.",
      "She uses a waggle dance to share the news.",
      "She moves forward, shakes her body and loops back to start again."
    ],
    read3: [
      "High in the mountains, some snow stays all summer.",
      "Over many years, new snow presses old snow into a thick mass of ice called a glacier.",
      "Gravity pulls the ice slowly downhill.",
      "Rocks in the ice scrape the ground and cut deep, U-shaped valleys.",
      "In warm months, streams run from the melting ice.",
      "This water feeds rivers, fills lakes used for drinking water and helps animals far away."
    ],
    read4: [
      "Rain falls on dark soil by a seed.",
      "The seed sips water and grows bigger.",
      "A root grows down to hold it in place.",
      "A green sprout grows up to the sun.",
      "Two leaves open in the light.",
      "A tall sunflower bud opens its gold petals."
    ],
    read5: [
      "The sun sinks behind the grass.",
      "Small brown beetles climb green stems at dusk.",
      "One firefly flashes a gold light.",
      "A second beetle flashes back across the field.",
      "Lights dance like floating lanterns over the grass.",
      "The flashes help fireflies find each other in the dark."
    ],
    read6: [
      "When the sea pulls back, water stays in a pool in the rocks.",
      "Orange sea stars hold on to wet rocks.",
      "A small crab hides in an empty shell to stay safe.",
      "Green plants sway as little fish swim by.",
      "Soon waves fill the pool again.",
      "A fresh wave of salty water brings food and shelter to the animals."
    ],
    read7: [
      "A fast creek runs past tall trees.",
      "A beaver bites through a branch and pulls it into the water.",
      "It piles branches, stones and mud across the creek to make a dam.",
      "The dam holds back the water, making a calm pond.",
      "The beaver builds a home with a hidden door under water.",
      "Ducks, frogs and fish find food and shelter in the new pond."
    ],
    read8: [
      "The sun warms the top of a lake.",
      "Water rises into the sky as vapor we cannot see.",
      "High in the cool air, tiny drops form a fluffy silver cloud.",
      "Wind pushes the cloud over the mountains.",
      "Rain falls on hills, moss and trees.",
      "Creeks carry the water back down to the lake."
    ],
    read9: [
      "Long shadows stretch across the woods at dusk.",
      "An owl opens its eyes inside a hollow oak.",
      "Soft feathers help its wings move without a sound.",
      "The owl hears a rustle in the tall grass and turns its head.",
      "It flies over the field and lands on a wooden fence post.",
      "A bright moon shines over the woods."
    ],
    read10: [
      "A red hen sat on a wet log by the pond.",
      "A big bug fell in a cup in the mud.",
      "The hen let the bug hop away without a peck.",
      "She ran back to her hut."
    ],
    read11: [
      "A green frog hopped on the pine trail.",
      "It slid off a slick rock with a splash.",
      "Trent saw ten stars past a stump.",
      "The frog slept on soft grass."
    ],
    read12: [
      "Kate rode her bike to the lake.",
      "Dave gave Kate a wide kite with a long white rope.",
      "At noon, it flew high over the waves.",
      "At home, Kate and Dave ate cake and smiled."
    ],
    read13: [
      "Rain clouds drifted over the bay.",
      "Dean waited by the pier to see a sailboat.",
      "Each team member wore a yellow coat and waved from the bow.",
      "They ate peach toast as rain tapped the window."
    ],
    read14: [
      "A tall lighthouse stood by dark rocks past the harbor.",
      "In the storm, Roy heard a loud horn warn boats.",
      "The keeper aimed her lantern beam south.",
      "By morning, happy gulls circled a calm port."
    ],
    read15: [
      "Before sunset, Maya packed a notebook in her basket.",
      "Wind stirred the maple leaves on the hill.",
      "Inside the silver dome, planets looked like tiny lanterns.",
      "Maya sketched Saturn and smiled at the fall sky."
    ],
    read16: [
      "Before sunrise, a crew checked a steep, rocky path.",
      "Rushing spring water had left the wooden bridges shaky and uneven.",
      "The crew rebuilt stone steps across the brook.",
      "Hikers were thankful for a safe trail to the lookout."
    ],
    read17: [
      "Maps show that city blocks with no trees stay hot long after sunset.",
      "In this example, new trees shade the sidewalk and cool it by ten degrees.",
      "Students check the rain each week because new trees need water.",
      "Trees help save energy and make walks cooler."
    ],
    read18: [
      "In spring, fish called alewives swim from the sea to ponds to lay eggs.",
      "Old concrete dams blocked rivers, so fewer fish got through.",
      "Engineers removed broken pipes and built gently sloping rock paths for fish.",
      "In five seasons, volunteers counted hundreds of thousands of returning fish."
    ],
    read19: [
      "A tree trunk is a nature diary with a ring for each growing season.",
      "Wide rings can mean rain and narrow rings can mean long dry spells.",
      "Scientists match rings to work out dates.",
      "Roof beams can last for centuries, so their rings give weather clues from before weather stations."
    ],
    read20: [
      "Engineers asked if rebuilt oyster reefs could weaken storm waves.",
      "Teams put sensors behind reefs and by muddy banks with no reef.",
      "In this test, oyster beds took in nearly forty percent of the wave energy.",
      "Reefs need the right salt levels to grow and help protect the shore."
    ],
    read21: [
      "Sam sits in the warm sun.",
      "Sam sees a small map on a mat.",
      "A cat naps by Sam.",
      "They sit in the sun."
    ],
    read22: [
      "Pip had a big tan map.",
      "Ben ran to the pond with Pip.",
      "Ben dug in the mud and found a tin pin.",
      "They did a jig!"
    ],
    read23: [
      "Chip ran down the dock to the ship shop.",
      "Beth held a shell with a shiny spot.",
      "Can a red ship get past the rock?",
      "Chip and Beth ate fish snacks on a bench."
    ],
    read24: [
      "Clear speech matters most at school, especially when students read new words.",
      "Sound bounces off hard floors and bare walls, so soft sounds blur.",
      "Felt on the ceiling cuts echoes, and tennis balls on chair legs soften scrapes.",
      "A quiet room can help new readers and children who speak several languages focus longer."
    ],
    read25: [
      "Source A studied twelve towns where libraries stopped charging fines for late books.",
      "Family card renewals rose twenty-two percent in a year, and late books kept coming back.",
      "Source B said small branches needed clear rules for replacing lost books.",
      "More families can borrow books, and the rules protect the collection."
    ],
    read26: [
      "Young people ask their town for a safe place to ride.",
      "It should be easy to walk or bike there.",
      "A crew digs and shapes the dirt.",
      "The crew adds steel bars to make the concrete strong.",
      "Near the end, workers add lights, benches, trash cans and water fountains.",
      "Many towns open the park with music and food."
    ],
    read27: [
      "The owner plans a menu before the truck opens.",
      "The kitchen is tiny, so the truck sells just a few meals.",
      "Space is tight, so each tool has a set place.",
      "The lunch line grows fast.",
      "One person takes orders and money while others cook.",
      "At the end, they count the money and write down which meals sold best."
    ],
    read28: [
      "The keeper watches the whole field.",
      "Stepping toward the ball leaves less open space in the goal.",
      "The keeper spreads both hands for a high ball.",
      "The keeper holds it tight so it will not bounce away.",
      "The keeper may dive at a runner’s feet or jump into a crowd of players.",
      "Each game helps the keeper learn."
    ],
    read29: [
      "A game level starts with a goal.",
      "The designer tries the path and the jumps.",
      "As other people play, the designer watches.",
      "Players might fall through the floor or get stuck.",
      "The team lists each bug so they can fix it.",
      "Artists add color, light and sound when the level works."
    ],
    read30: [
      "In week one, a runner might jog for one minute and walk for two minutes.",
      "Each week, the runner jogs more and walks less.",
      "A friend makes it easier to stick to the plan.",
      "On race day, the runner eats a light breakfast they have tried before.",
      "Volunteers hand out water along the way.",
      "Fans cheer for all the runners."
    ],
    read31: [
      "Bart walked to the red star barn.",
      "A smart bird sat on a fork by the corn cart.",
      "Ferns grew by the porch as the storm moved north.",
      "Fern gave cool water to a thirsty horse.",
      "Bart and Fern sorted crisp carrots and sweet corn for the market.",
      "A star shone over the barn."
    ],
    read32: [
      "Joy and Roy found a brown pouch by the south fence.",
      "Three shiny coins stuck out of damp soil by a sprout.",
      "An owl called from a branch.",
      "Joy counted the coins quietly.",
      "They gave the pouch back to the boy who lost it.",
      "Everyone cheered and ate warm chowder on the porch."
    ],
    read33: [
      "Grace rode her bike to a puppet show.",
      "A huge cardboard giraffe stood in the center of the stage.",
      "A magician drew a circle in the air with a pencil.",
      "People cheered as mice danced by a cage.",
      "After the show, Grace left a thank-you card by the stage.",
      "She pictured the show again on her way home."
    ],
    read34: [
      "Rain fell as Sam hopped on the kitchen rug.",
      "Sam washed his hands, mixed the batter and started baking.",
      "His sister cut apples and set them out on the table.",
      "The timer buzzed and steam filled the room.",
      "They tasted the bread, clapped and thanked each other for helping.",
      "Baking made the rainy day feel bright."
    ],
    read35: [
      "At sunrise, Maya put a notebook, raincoat and snack in her blue backpack.",
      "She took a footpath past sunflowers and a turtle.",
      "A rainbow curved over the mist of a waterfall.",
      "Maya sat on a rock and drew the drops of water.",
      "She saw a rabbit by a signpost on her way back.",
      "She hung the drawing by her bedroom window."
    ],
    read36: [
      "People see bees and butterflies visit flowers by day.",
      "After sunset, other pollinators visit the garden.",
      "Pale petals reflect moonlight, and sweet smells help visitors find the flowers.",
      "Hawk moths hover and sip nectar as pollen sticks to their wings.",
      "Some bats carry pollen between cactus flowers.",
      "Without these night visitors, many desert plants could not make seeds.",
      "Bright porch lights can lead moths away from flowers.",
      "Families can shield yard lights and plant pale flowers that open at night."
    ],
    read37: [
      "A river can look calm and still shape rock.",
      "Melting snow sends sand and pebbles rolling along the bottom.",
      "Like liquid sandpaper, the grains scrape off bits of rock.",
      "Over millions of years, the river cuts a deep canyon.",
      "Layers of rock show on the canyon walls.",
      "Geologists find ancient seashells and fern fossils in the layers.",
      "In winter, water freezes and expands, pushing cracks wider.",
      "Water and grit slowly uncover the story of the land."
    ],
    read38: [
      "A bridge across a harbor needs more than strong posts.",
      "Wind pushes it sideways while trucks push down.",
      "Strong storm winds could snap stiff bridge beams like a dry twig.",
      "Steel cables and triangle frames let the road bend a little.",
      "Before building, engineers test a small model in a wind tunnel.",
      "Fans blow air across it, and sensors measure how it moves.",
      "If it wobbles, engineers change the edge of the deck so air flows past.",
      "The right shape and a little bend can help keep the bridge safe."
    ],
    read39: [
      "An empty lot on Oak Street had cracked concrete and weeds.",
      "Students and neighbors drew a plan for a small garden.",
      "They tested the soil and got forty people to sign the plan.",
      "Volunteers filled raised beds with clean compost so they could grow food safely.",
      "With no outdoor faucet, two carpenters linked rain barrels to the roof gutter next door.",
      "By June, beans climbed poles and flowers lined the paths.",
      "Families put a bench in the shade for neighbors to rest and read together.",
      "Neighbors turned an empty lot into a garden where they meet each week and share herbs."
    ],
    read40: [
      "In fall, monarch butterflies leave northern fields.",
      "One tiny butterfly can fly over two thousand miles to mountain forests.",
      "Monarchs use a sun compass and tiny clocks in their antennae.",
      "The clocks help them fly southwest even as the sun moves.",
      "They stop to drink nectar from flowers along the way.",
      "In spring, monarchs fly north and lay eggs on milkweed, the only food their caterpillars eat.",
      "The trip takes several generations, so great-grandchildren can finish the flight north.",
      "Native milkweed and late flowers give monarchs places to stop and feed."
    ],
    read41: [
      "Deep water gets dark, so many whales count on sound.",
      "Blue and fin whales make low calls that resonate through cold water for hundreds of miles.",
      "Calls help whales find their young, warn of danger and find food.",
      "Big ships fill busy sea routes with a steady hum.",
      "Scientists use underwater microphones called hydrophones to measure the noise.",
      "Ship noise makes it hard for whales to hear distant calls, like trying to whisper beside a highway.",
      "Scientists asked ships to slow down when whales passed through.",
      "In this example, slower ships made nearly half as much noise and used less fuel.",
      "A small change in ship speed can make the sea quieter for whales."
    ],
    read42: [
      "Sailors used the sun or stars to find latitude, their distance north or south of the equator.",
      "Finding longitude, or how far east or west they were, was harder.",
      "Ships could hit reefs or drift far off course.",
      "To find longitude, sailors compared noon at sea with the exact time at their home port.",
      "Rocking decks upset the swing of pendulum clocks, and damp air bent their springs.",
      "John Harrison built a sea clock called a chronometer that kept time in rough weather.",
      "On a trip in 1761, his small clock lost just five seconds in two months.",
      "The clock helped sailors find their position and draw better maps.",
      "Like Harrison’s clock, satellite systems use exact time to find a place on Earth."
    ],
    read43: [
      "In a forest, leaves and soil soak up rain and slowly let it flow to streams.",
      "City roofs and roads keep rain out of the soil.",
      "In a sudden storm, too much water can fill the pipes and flood homes.",
      "Some cities build sponge parks to catch the rain.",
      "Paths are permeable, so rain slips through small gaps in the gravel into stone beds below.",
      "Low gardens called bioswales guide water through plants with deep roots.",
      "Roots, sand and tiny living things called microbes help trap oil and grit before water reaches the river.",
      "On dry days, stored water helps trees grow and keeps streets cool.",
      "Like forests, sponge parks soak up rain during storms and give people green space on sunny days."
    ],
    read44: [
      "Each tree looks as if it grows on its own.",
      "Below the ground, thin threads of fungi wrap around tree roots.",
      "The link is symbiotic because the trees and the fungi both get something they need.",
      "Fungi reach tiny spaces in the soil to get water and minerals for trees.",
      "Leaves use sunlight to make sugar, and trees feed some of it to the fungi.",
      "In some tests, young trees in shade seemed to get sugar from taller trees through these threads.",
      "Scientists are studying how much this helps young trees survive.",
      "When beetles attack a pine, signals near its roots may warn nearby trees to defend themselves.",
      "Keeping old trees can help a forest stay strong."
    ],
    read45: [
      "Many sidewalks used to end in a high drop to the street.",
      "High curbs could block a wheelchair user’s way to school, a shop or the library.",
      "In the early 1970s, student disability rights groups in Berkeley, California, called for sloped ramps at corners.",
      "Some people thought the ramps would help very few people.",
      "City planners were surprised by how popular the ramps became.",
      "Parents with strollers, travelers with rolling bags, delivery workers and cyclists all used them.",
      "The curb-cut effect means that removing a barrier for people with disabilities can help many others too.",
      "Other examples are video captions, crosswalk sounds and letters you can make bigger.",
      "Listening to people left out of a plan can make a place work better for everyone."
    ]
  };
  var MORPH_BENCH_ITEMS = [
    { id: 'rebuild', prefix: 're-', root: 'build', suffix: '', word: 'rebuild', clue: 'Build something again after a storm.', parts: ['re', 'build'], options: ['re-', 'un-', 'pre-'], slot: 'prefix' },
    { id: 'unkind', prefix: 'un-', root: 'kind', suffix: '', word: 'unkind', clue: 'Not kind or gentle.', parts: ['un', 'kind'], options: ['un-', 're-', 'sub-'], slot: 'prefix' },
    { id: 'preview', prefix: 'pre-', root: 'view', suffix: '', word: 'preview', clue: 'Look at a book or film before it starts.', parts: ['pre', 'view'], options: ['pre-', 'dis-', 're-'], slot: 'prefix' },
    { id: 'careful', prefix: '', root: 'care', suffix: '-ful', word: 'careful', clue: 'Full of care and attention.', parts: ['care', 'ful'], options: ['-ful', '-less', '-er'], slot: 'suffix' },
    { id: 'helpless', prefix: '', root: 'help', suffix: '-less', word: 'helpless', clue: 'Without help.', parts: ['help', 'less'], options: ['-less', '-ful', '-ing'], slot: 'suffix' },
    { id: 'teacher', prefix: '', root: 'teach', suffix: '-er', word: 'teacher', clue: 'A person who teaches others.', parts: ['teach', 'er'], options: ['-er', '-less', '-est'], slot: 'suffix' },
    { id: 'reread', prefix: 're-', root: 'read', suffix: '', word: 'reread', clue: 'Read a favorite page one more time.', parts: ['re', 'read'], options: ['re-', 'un-', 'mis-'], slot: 'prefix' },
    { id: 'submarine', prefix: 'sub-', root: 'marine', suffix: '', word: 'submarine', clue: 'A vessel that travels under the sea.', parts: ['sub', 'marine'], options: ['sub-', 'pre-', 're-'], slot: 'prefix' },
    { id: 'joyful', prefix: '', root: 'joy', suffix: '-ful', word: 'joyful', clue: 'Full of joy and cheer.', parts: ['joy', 'ful'], options: ['-ful', '-less', '-ly'], slot: 'suffix' },
    { id: 'misplace', prefix: 'mis-', root: 'place', suffix: '', word: 'misplace', clue: 'Put something in the wrong place.', parts: ['mis', 'place'], options: ['mis-', 'pre-', 're-'], slot: 'prefix' },
    { id: 'brightest', prefix: '', root: 'bright', suffix: '-est', word: 'brightest', clue: 'The most bright of all the lanterns.', parts: ['bright', 'est'], options: ['-est', '-less', '-ful'], slot: 'suffix' },
    { id: 'disagree', prefix: 'dis-', root: 'agree', suffix: '', word: 'disagree', clue: 'Not agree on the same idea.', parts: ['dis', 'agree'], options: ['dis-', 're-', 'pre-'], slot: 'prefix' }
  ];
  var MORPH_BENCH_BY_ID = Object.create(null);
  MORPH_BENCH_ITEMS.forEach(function (it) { MORPH_BENCH_BY_ID[it.id] = it; });
  var LANTERN_FESTIVAL_WISHES = [
    { id: 'oren', neighbor: 'Oren the Baker', color: '#f3b749', wish: 'May your table always hold warm bread and patient words!' },
    { id: 'mina', neighbor: 'Mina the Harbor Master', color: '#4f9bb8', wish: 'Fair winds and clear charts for every chapter you sail next!' },
    { id: 'bram', neighbor: 'Bram the Clockmaker', color: '#e5864c', wish: 'Every tiny gear you practiced made this whole valley glow!' },
    { id: 'tessa', neighbor: 'Tessa the Botanist', color: '#5fa06c', wish: 'Like wild clover after rain, your vocabulary keeps growing stronger!' },
    { id: 'linden', neighbor: 'Linden & Cora', color: '#c483d9', wish: 'From honey meadow to starlight tower, the whole valley cheers for you!' }
  ];
  var SEASON_GREETINGS = {
    spring: 'Clover is sprouting by the brook — a bright spring day for a fresh trail!',
    summer: 'Warm sunbeams and meadow fireflies await along today\'s summer trail!',
    autumn: 'Crisp maple leaves are drifting past the porch — cozy autumn reading weather!',
    winter: 'The birch hearth is glowing inside — a calm winter afternoon for stories!'
  };
  var VILLAGE_VISITORS = [
    { id: 'oren', name: 'Oren the Baker', note: 'dropped off warm oat scones and asked for help checking today\'s trail signs.' },
    { id: 'mina', name: 'Mina the Harbor Master', note: 'left a twine-wrapped manifest of crates ready to sort down at the dock.' },
    { id: 'bram', name: 'Bram the Clockmaker', note: 'needs a sturdy lantern beam lit before the evening ferry bell.' },
    { id: 'tessa', name: 'Tessa the Botanist', note: 'brought pressed meadow notes to keep inside the cottage shelf.' },
    { id: 'linden', name: 'Linden the Beekeeper', note: 'brought a warm jar of clover honey and asked for help tending the meadow trail.' },
    { id: 'cora', name: 'Cora the Lighthouse Keeper', note: 'needs help carrying soft cloths and signal notes up to the coastal tower.' }
  ];
  var VISITOR_TIPS = {
    oren: {
      phonics: 'Tap each sound tile slowly like kneading dough \u2014 one sound at a time!',
      vocab: 'Picture the word in a village story before picking your stone.',
      math: 'Use the ten-frame dots to count on calmly whenever you need a check.'
    },
    mina: {
      phonics: 'Watch the first and last letters on every harbor crate before sorting.',
      vocab: 'Check whether each word names an action/process or a thing/place.',
      math: 'Work out the fact first, then check which harbor bin matches.'
    },
    bram: {
      phonics: 'Listen carefully at the lantern post and check what your letters spell.',
      vocab: 'Read the whole signpost sentence aloud to hear which word fits best.',
      math: 'Every gear fits in order \u2014 check your rows or equal shares carefully.'
    },
    tessa: {
      phonics: 'Compare two nearby words to spot the one sound that changed.',
      vocab: 'Use Hear meaning and Hear example after solving to grow your word notebook.',
      math: 'Notice patterns across related facts \u2014 they connect like orchard branches.'
    },
    linden: {
      phonics: 'Listen for each buzzing sound part slowly \u2014 one clear sound at a time!',
      vocab: 'Look at the whole trail sentence like a bee scouting a sunny patch of clover.',
      math: 'Group numbers into neat little hives of ten whenever you want a quick check.'
    },
    cora: {
      phonics: 'Spot the true letters clearly like a lighthouse beam sweeping across the bay.',
      vocab: 'Test each word in a real harbor sentence to see which one shines brightest.',
      math: 'Check both sides of the equation like balancing a lantern lens on its brass ring.'
    }
  };

  var COTTAGE_CHAPTERS = [
    { num: 1, min: 0, title: 'Chapter 1: Moving In', note: 'Place your first handmade piece to warm the cottage.' },
    { num: 2, min: 1, title: 'Chapter 2: Warming the Hearth', note: 'Reach 3 indoor pieces to open the Front Porch.' },
    { num: 3, min: 3, title: 'Chapter 3: Opening the Front Porch', note: 'Reach 6 total pieces to unlock the Attic Observatory.' },
    { num: 4, min: 6, title: 'Chapter 4: Attic Observatory', note: 'Collect 10 pieces across your rooms for the Harbor Festival.' },
    { num: 5, min: 10, title: 'Chapter 5: Harbor Festival', note: 'Your cottage, porch, and observatory glow for the whole village!' },
    { num: 6, min: 14, minLandmarks: 5, title: 'Chapter 6: Valley Cartographer', note: 'Place 14 pieces or explore 5 valley landmarks to map the whole coast.' },
    { num: 7, min: 18, minLandmarks: 8, title: 'Chapter 7: Starlight Grand Festival', note: 'Place 18 pieces or explore all 8 valley landmarks for the Starlight Grand Festival!' }
  ];

  var SCENE_SHORT_LABELS = { brook: 'Brook', train: 'Express', bridge: 'Mill Bridge', crates: 'Dock', garden: 'Orchard', meadow: 'Meadow', lantern: 'Lantern', lighthouse: 'Lighthouse' };
  var NEW_STOP_META = {
    bridge: {
      id: 'bridge', slot: 1, shortLabel: 'Mill Bridge', title: 'Timber Mill Bridge', ctaLabel: 'Cross the bridge', clueNoun: 'plank',
      subtitles: {
        phonics: 'Read the sound clue first, then tap the matching bridge plank. Pictures appear after you solve it.',
        vocab: 'Match each word to its meaning plank across the creek.',
        math: 'Cross the cedar bridge by choosing the matching answer plank.'
      },
      arrivalNarration: 'The old waterwheel hums over the rushing creek, and warm cedar planks wait for your footsteps.',
      celebrationLine: 'Every cedar plank glowed beneath your feet as the timber mill wheel spun smoothly on.'
    },
    meadow: {
      id: 'meadow', slot: 2, shortLabel: 'Meadow', title: 'Honeybee Meadow', ctaLabel: 'Walk the meadow', clueNoun: 'blossom',
      subtitles: {
        phonics: 'Use the sound clue to pick the matching meadow blossom.',
        vocab: 'Gather the matching meaning blossom across the sunlit meadow.',
        math: 'Pick the meadow blossom matching each math total.'
      },
      arrivalNarration: 'Golden clover sways on the hillside while friendly bees hum softly around woven hives.',
      celebrationLine: 'Wildflowers opened all along the ridge as the honeybees danced home to their hives.'
    },
    lighthouse: {
      id: 'lighthouse', slot: 3, shortLabel: 'Lighthouse', title: 'Starlight Lighthouse', ctaLabel: 'Light the beacon', clueNoun: 'beacon',
      subtitles: {
        phonics: 'Complete the coastal signs and listen for matching sounds under the twilight sky.',
        vocab: 'Choose the best word to shine each lighthouse beacon sentence.',
        math: 'Finish the final lighthouse beacons (plus any satchel firm-up items).'
      },
      arrivalNarration: 'Cool sea air drifts through the cliffside pines as the tall stone tower waits for its evening beam.',
      celebrationLine: 'Starlight beams swept brightly across the bay, guiding every neighbor safely home.'
    }
  };
  var FORK_PROMPTS = {
    slot2Title: 'Fork in the Path \u2014 Choose Your Next Stop',
    slot2Hint: 'Pick which valley landmark to visit next, or stay on today\u2019s trail.',
    slot3Title: 'Fork in the Path \u2014 Choose Tonight\u2019s Destination',
    slot3Hint: 'Decide where to finish tonight\u2019s errand before heading back to the cottage.',
    choices: {
      crates: { tagline: 'Sort harbor crates by the tide', flavor: 'Walk down to the salty pier and line up sturdy wooden crates beside the gentle harbor waves.' },
      garden: { tagline: 'Pick crisp apples under sunny trees', flavor: 'Stroll beneath shady apple boughs and fill wicker baskets along the warm orchard lane.' },
      meadow: { tagline: 'Wander wildflower hills with friendly bees', flavor: 'Follow the gentle hum of honeybees up a sunny clover hillside bright with blooming flowers.' },
      lantern: { tagline: 'Glow by the cozy village campfire', flavor: 'Light the wooden lantern posts along the evening path and warm up beside the village campfire.' },
      lighthouse: { tagline: 'Shine the starlight beam over the sea', flavor: 'Climb the pine-topped coastal cliff to ignite the stone lighthouse beacon beneath the evening stars.' }
    }
  };
  var LANDMARK_LORE = {
    brook: { title: 'Stepping-Stone Brook', shortLabel: 'Brook', slot: 1, biome: 'Woodland Stream', lore: 'Smooth river stones cross a clear woodland stream just beyond Wordwright\u2019s Cottage. Minnows dart beneath mossy banks while travelers hop dry-footed toward the valley.', funDetail: 'Pip loves counting the flattest skipping stones along the shady bend.' },
    train: { title: 'Meadow Word Express', shortLabel: 'Express', slot: 1, biome: 'Valley Railway', lore: 'A cheerful brass-belled little steam train chugs along the green valley ridge, carrying picnic baskets, mail satchels, and shiny parcels between village stops.', funDetail: 'Its brass whistle puffs two gentle notes before every hillside curve.' },
    bridge: { title: 'Timber Mill Bridge', shortLabel: 'Mill Bridge', slot: 1, biome: 'Cedar Creek Crossing', lore: 'An arched cedar bridge spans the tumbling creek right beside the village waterwheel. Warm lantern posts line the railings and glow as each plank is crossed.', funDetail: 'Bram oils the cedar waterwheel every spring so it hums a steady creekside lullaby.' },
    crates: { title: 'Harbor Crate Dock', shortLabel: 'Dock', slot: 2, biome: 'Harbor Pier', lore: 'Sturdy timber pilings reach into the calm harbor where wooden crates of berry jam, lamp oil, and brass gears arrive on the morning tide.', funDetail: 'Barnaby knows every rope knot along the pier and waves at every passing ferry.' },
    garden: { title: 'Orchard Basket Harvest', shortLabel: 'Orchard', slot: 2, biome: 'Apple Orchard', lore: 'Rows of sunlit apple trees arch over a leafy hillside lane, dropping sweet crimson fruit into woven harvest baskets for neighbors all across the valley.', funDetail: 'Oren bakes his famous spiced orchard hand pies from the very first autumn picking.' },
    meadow: { title: 'Honeybee Meadow', shortLabel: 'Meadow', slot: 2, biome: 'Wildflower Hillside', lore: 'Rolling hills of clover, daisies, and lavender hum with friendly bees tending coiled straw hives. Fresh wildflowers pop open with every careful step along the ridge.', funDetail: 'Tessa sketches a new meadow blossom in her field notebook after every sunny visit.' },
    lantern: { title: 'Lantern Signpost & Campfire', shortLabel: 'Lantern', slot: 3, biome: 'Twilight Clearing', lore: 'At the edge of the village woods, carved wooden signposts and a crackling stone campfire welcome travelers home when dusk settles over the valley.', funDetail: 'Bramble perches on the highest lantern beam to greet every companion returning at twilight.' },
    lighthouse: { title: 'Starlight Lighthouse', shortLabel: 'Lighthouse', slot: 3, biome: 'Coastal Pine Cliffs', lore: 'Standing tall on pine-scented cliffs above the bay, this stone lighthouse sweeps warm starlight rings across the water to guide every boat safely to shore.', funDetail: 'On clear nights, seven bright constellations shimmer right above the lantern dome.' }
  };
  // A visitor has the same errand on all eighteen possible pathways. Each pair of
  // lines describes a small action and its consequence at that landmark.
  var TRAIL_STORIES = {
    oren: {
      title: 'The twilight picnic',
      invite: '“Can you bring a picnic to the hill before the stars come out?”',
      brook: ['Carry the fresh bread across the brook.', 'One step closer. The bread is safe and dry.'],
      train: ['The picnic train needs a car for each basket.', 'Another basket is aboard the picnic train.'],
      bridge: ['Carry the warm bread across the timber mill bridge.', 'Another plank glows dry above the splashing creek.'],
      crates: ['Pick up jars of berry jam at the dock.', 'Another jar is packed beside the bread.'],
      garden: ['Gather apples for the picnic on the hill.', 'An apple lands beside the fresh bread.'],
      meadow: ['Gather clover honey beside the buzzing meadow hives.', 'A golden jar of meadow honey joins the picnic basket.'],
      lantern: ['Light the path so everyone can find the picnic.', 'More neighbors can see the way up the hill.'],
      lighthouse: ['Shine the cliffside beacon so everyone spots the twilight picnic.', 'Starlight beams stretch across the bay toward the picnic hill.'],
      turns: ['The bread came safely across the brook.', 'The picnic train has reached the village.',
        'The last jar of jam is packed.', 'The picnic basket is full of apples.'],
      turnsByStop: {
        brook: 'The bread came safely across the brook.',
        train: 'The picnic train has reached the village.',
        bridge: 'The warm bread crossed the cedar bridge without a splash.',
        crates: 'The last jar of jam is packed.',
        garden: 'The picnic basket is full of apples.',
        meadow: 'Fresh clover honey is tucked right beside the warm bread.'
      },
      endingsByStop3: {
        lantern: 'Everyone found the picnic. Oren saves you the first slice of warm bread.',
        lighthouse: 'Neighbors gather beneath the glowing lighthouse beam, and Oren shares the warmest slice of bread with you.'
      },
      ending: 'Everyone found the picnic. Oren saves you the first slice of warm bread.'
    },
    mina: {
      title: 'The little ferry',
      invite: '“Fog is rolling in. Will you help the last ferry find its way home?”',
      brook: ['Bring the signal flags across the brook.', 'Keep the flags high above the water.'],
      train: ['Pack signal flags for the harbor crew.', 'Another flag is on its way to the coast.'],
      bridge: ['Carry the folded signal flags across the mill bridge.', 'The flags stay crisp and bright above the rushing creek.'],
      crates: ['Sort the crates of oil for the lamps.', 'One more lamp has enough oil for tonight.'],
      garden: ['Gather apples for the hungry ferry crew.', 'The crew will have a snack when they land.'],
      meadow: ['Pick sweet clover sprigs for the ferry crew\u2019s evening tea.', 'Another bright bunch of meadow clover is tied with twine.'],
      lantern: ['Light the pier so the ferry can spot the shore.', 'A light shines across the water.'],
      lighthouse: ['Light the starlight beacon to guide the ferry past the cliffs.', 'A steady golden ring shines far across the evening bay.'],
      turns: ['The signal flags are safe on the far bank.', 'The harbor crew has the signal flags.',
        'The pier lamps have plenty of oil.', 'A basket of apples awaits the crew.'],
      turnsByStop: {
        brook: 'The signal flags are safe on the far bank.',
        train: 'The harbor crew has the signal flags.',
        bridge: 'The signal flags made it cleanly across Timber Mill Bridge.',
        crates: 'The pier lamps have plenty of oil.',
        garden: 'A basket of apples awaits the crew.',
        meadow: 'Warm clover tea is bundled and ready for the harbor crew.'
      },
      endingsByStop3: {
        lantern: 'The little ferry glides into port. Mina waves as the last passengers step ashore.',
        lighthouse: 'Guided by the Starlight Lighthouse beam, the little ferry glides smoothly home while Mina rings a cheerful welcome bell.'
      },
      ending: 'The little ferry glides into port. Mina waves as the last passengers step ashore.'
    },
    bram: {
      title: 'The silent bell',
      invite: '“The clock tower has gone quiet. Help me bring back the evening chime.”',
      brook: ['Carry the clockmaker’s tools over the stones.', 'Bram keeps the tools high and dry.'],
      train: ['Load the little train with clock parts.', 'One more box of gears is on board.'],
      bridge: ['Carry the clockmaker\u2019s satchel across the creaking cedar bridge.', 'Every brass tool stays safe above the turning waterwheel.'],
      crates: ['Find the crates of spare gears on the pier.', 'Another set of gears is ready for Bram.'],
      garden: ['Pick apples for the clock tower crew.', 'A fresh snack for another helper.'],
      meadow: ['Gather beeswax from the meadow hives to polish the clock gears.', 'Smooth golden beeswax is packed for the evening chimes.'],
      lantern: ['Light the steps to the bell at the top.', 'Bram can see another step up the tower.'],
      lighthouse: ['Turn the starlight lantern lens right on the evening chime.', 'The cliffside lens glides smoothly and sends out a clear beam.'],
      turns: ['Bram has the tools he needs.', 'The clock parts have arrived.',
        'The gears are turning again.', 'The crew shares the apples and finishes the repair.'],
      turnsByStop: {
        brook: 'Bram has the tools he needs.',
        train: 'The clock parts have arrived.',
        bridge: 'Bram\u2019s brass tools crossed the mill bridge safe and dry.',
        crates: 'The gears are turning again.',
        garden: 'The crew shares the apples and finishes the repair.',
        meadow: 'With fresh meadow beeswax, every tiny gear will glide smoothly.'
      },
      endingsByStop3: {
        lantern: 'The bell rings across the rooftops. Bram taps along as the village clock ticks again.',
        lighthouse: 'The lighthouse lens turns in steady time with the evening bell, and Bram beams proudly from the stone balcony.'
      },
      ending: 'The bell rings across the rooftops. Bram taps along as the village clock ticks again.'
    },
    tessa: {
      title: 'The moonflower garden',
      invite: '“My moonflowers bloom for just one night. Can you help the village see them?”',
      brook: ['Carry the tiny flowerpots across the brook.', 'The buds are still tucked safely inside.'],
      train: ['Make room for Tessa’s flowerpots on the train.', 'One more pot is rolling toward the garden.'],
      bridge: ['Carry the tiny flowerpots across the timber mill bridge.', 'The folded buds sway gently above the humming waterwheel.'],
      crates: ['Sort the pots on the pier for Tessa.', 'Another pot is ready for the garden.'],
      garden: ['Pick ripe apples to let light reach the buds.', 'A little more light reaches the moonflowers.'],
      meadow: ['Let the honeybees visit Tessa\u2019s pots in the sunny meadow.', 'Busy bees dust the petals with golden meadow pollen.'],
      lantern: ['Light the way to the moonflower garden.', 'More of the garden path comes into view.'],
      lighthouse: ['Set the moonflowers by the lighthouse so the whole coast sees them glow.', 'Silver petals shimmer softly beneath the coastal stars.'],
      turns: ['The pots made it across the water.', 'The moonflowers are off the train.',
        'Tessa has planted the last bud.', 'The buds have room to open under the apple trees.'],
      turnsByStop: {
        brook: 'The pots made it across the water.',
        train: 'The moonflowers are off the train.',
        bridge: 'Every flowerpot crossed Timber Mill Bridge without a wobble.',
        crates: 'Tessa has planted the last bud.',
        garden: 'The buds have room to open under the apple trees.',
        meadow: 'The meadow bees have helped every moonflower bud wake up.'
      },
      endingsByStop3: {
        lantern: 'The moonflowers open under the stars. Tessa shows you the very first bloom.',
        lighthouse: 'High on the lighthouse cliffs, Tessa\u2019s moonflowers glow beside the starlight beacon as neighbors watch from the shore.'
      },
      ending: 'The moonflowers open under the stars. Tessa shows you the very first bloom.'
    },
    linden: {
      title: 'The clover harvest',
      invite: '\u201cThe meadow clover is bursting with nectar! Can you help gather sweet honey jars before dusk?\u201d',
      brook: ['Carry the empty honey jars across the brook.', 'Safe and dry! Not a single jar rattled on the stones.'],
      train: ['Load the little valley train with wooden hive trays.', 'Another neat tray of honeycomb is aboard the express.'],
      bridge: ['Walk the warm honey jars across the timber mill bridge.', 'Another cedar plank glows dry above the splashing creek.'],
      crates: ['Sort the crates of clean glass lids down at the dock.', 'One more stack of shiny lids is ready for the harvest.'],
      garden: ['Gather sweet orchard blossoms near the shady apple trees.', 'Busy bees follow the bright orchard petals down the lane.'],
      meadow: ['Fill golden honey jars beside the buzzing straw hives.', 'Another jar glows warm with fresh clover honey.'],
      lantern: ['Light the trail lanterns so neighbors can taste the harvest.', 'Warm light guides friends toward the clover honey table.'],
      lighthouse: ['Shine the cliffside beacon to share the meadow harvest with the coast.', 'Golden beams sweep the bay as sweet clover honey awaits below.'],
      turns: ['The honey jars came safely across the brook.', 'The hive trays arrived on the valley train.', 'The clean glass lids are sorted at the dock.', 'The orchard baskets are humming with blossoms.'],
      turnsByStop: {
        brook: 'The honey jars came safely across the brook.',
        train: 'The hive trays arrived on the valley train.',
        bridge: 'Every jar crossed Timber Mill Bridge without a wobble.',
        crates: 'The clean glass lids are sorted and packed at the dock.',
        garden: 'The orchard baskets are brimming with sweet blossoms.',
        meadow: 'Warm jars of golden clover honey are sealed and ready.'
      },
      endingsByStop3: {
        lantern: 'Neighbors gather by the campfire to taste the clover harvest. Linden saves the brightest honey jar for you.',
        lighthouse: 'Under the glowing lighthouse beam, the whole coast shares the clover harvest, and Linden hands you a warm jar of honey.'
      },
      ending: 'Neighbors gather by the campfire to taste the clover harvest. Linden saves the brightest honey jar for you.'
    },
    cora: {
      title: 'The salt-spray lens',
      invite: '\u201cStorm spray clouded the tall lighthouse lens! Will you help bring clean cloths and shine the beam before nightfall?\u201d',
      brook: ['Carry the soft polish cloths across the stepping stones.', 'The clean cloths stay crisp and dry above the brook.'],
      train: ['Pack spare lamp wicks and soft cloths onto the express.', 'Another tidy bundle rides smoothly toward the coast.'],
      bridge: ['Cross Timber Mill Bridge with the brass lamp box.', 'Every brass clip stays bright above the humming waterwheel.'],
      crates: ['Find the crates of clear lamp oil along the harbor pier.', 'Another sturdy tin of lamp oil is ready for the tower.'],
      garden: ['Pick crisp orchard apples for the long evening watch.', 'A bright red apple tucks neatly into Cora\u2019s watch satchel.'],
      meadow: ['Gather golden beeswax in the meadow to seal the lantern rim.', 'Smooth meadow beeswax keeps the salt spray off the brass.'],
      lantern: ['Light the woodland lanterns to signal the cliffside tower.', 'One more shore light winks back toward the harbor.'],
      lighthouse: ['Wipe the salt spray off the glass lens and spark the beacon.', 'A clear starlight beam cuts brightly across the evening sea.'],
      turns: ['The clean cloths crossed the brook dry and soft.', 'The lighthouse supplies rolled in on the express.', 'The clear lamp oil is packed at the dock.', 'Fresh apples are packed for the evening watch.'],
      turnsByStop: {
        brook: 'The clean cloths crossed the brook dry and soft.',
        train: 'The lighthouse supplies rolled in on the express.',
        bridge: 'The brass lamp box crossed Timber Mill Bridge safe and sound.',
        crates: 'The clear lamp oil is sorted and ready at the dock.',
        garden: 'Crisp apples are packed for the cliffside watch.',
        meadow: 'Golden beeswax from the meadow is tucked into the satchel.'
      },
      endingsByStop3: {
        lantern: 'The shore lanterns twinkle cleanly across the bay. Cora rings the watch bell in thanks.',
        lighthouse: 'The clean glass lens sends a bright starlight beam far over the waves. Cora smiles as every boat glides safely home.'
      },
      ending: 'The clean glass lens sends a bright starlight beam far over the waves. Cora smiles as every boat glides safely home.'
    }
  };

  // Each selection uses a sentence from the page as evidence. The final
  // retell uses shorter paraphrases so it also works as an oral prompt.
  var TRAIL_BOOKS = {
    oren: [
      {
        name: 'Up the hill', event: 'We packed the picnic.',
        picture: 'Bread and a jar of jam sit in a basket on a hill above the town.',
        lines: ['We packed bread and jam.', 'Then we went up the hill.', 'Our friends were still in town.'],
        ask: 'Which line tells you who was still in town?', answer: 2,
        hint: 'We are on the hill. Who is still in town?',
        why: 'Our friends are still in town. They need to find us on the hill.'
      },
      {
        name: 'A dark path', event: 'We lit the path.',
        picture: 'Lamps line a winding path from the houses to the top of the hill.',
        lines: ['Our friends could not see the path.', 'We put lights along it.', 'One light was at the top of the hill.'],
        ask: 'Which line explains why the lights were needed?', answer: 0,
        hint: 'Look for the problem that made it hard to reach us.',
        why: 'The path was hard to see. The lights showed our friends which way to go.'
      },
      {
        name: 'Under the stars', event: 'We shared our food.',
        picture: 'Friends gather around a picnic blanket under a string of glowing lights.',
        lines: ['The stars came out.', 'Our friends saw the lights and found us.', 'We all sat down to share the bread and jam.'],
        ask: 'Which line shows that the lights worked?', answer: 1,
        hint: 'Look for what happened when the friends saw the lights.',
        why: 'The lights led our friends to the picnic. Now everyone can eat together.'
      }
    ],
    mina: [
      {
        name: 'Lost in the fog', event: 'Fog hid the dock.',
        picture: 'Strips of mist drift in front of a boat and a wooden dock.',
        lines: ['The ferry was coming home.', 'Fog rolled over the water.', 'The crew could not see the dock.'],
        ask: 'Which line tells you what blocked the view?', answer: 1,
        hint: 'What moved over the water and hid the dock?',
        why: 'Fog made the dock hard to see. The crew needed a signal from the shore.'
      },
      {
        name: 'A signal', event: 'We lit the lamp.',
        picture: 'A yellow beam shines from a tall lighthouse toward a boat on the water.',
        lines: ['We ran up the steps.', 'We lit the lamp in the tower.', 'A bright light crossed the water.'],
        ask: 'Which line tells you how far the light reached?', answer: 2,
        hint: 'Track the light after it leaves the lamp.',
        why: 'The light reached across the water, where the crew could see it.'
      },
      {
        name: 'Safe at the dock', event: 'The ferry arrived.',
        picture: 'The ferry rests beside the pier as the passengers come ashore.',
        lines: ['The crew saw the light.', 'The ferry came to the dock.', 'We waved to the people on the boat.'],
        ask: 'Which line proves the ferry reached land?', answer: 1,
        hint: 'Find the place where the ferry stopped.',
        why: 'The boat made it to the dock. The lamp helped the crew find the way home.'
      }
    ],
    bram: [
      {
        name: 'A quiet town', event: 'The bell was quiet.',
        picture: 'A clock tower rises above the roofs of the town.',
        lines: ['It was time to go home.', 'We looked up at the clock.', 'The bell did not ring.'],
        ask: 'Which line tells you what went wrong?', answer: 2,
        hint: 'Listen for the sound that was missing.',
        why: 'At this time of day the bell usually rings, but today it was silent.'
      },
      {
        name: 'Inside the clock', event: 'We pulled out the stick.',
        picture: 'A leafy twig sits between two wheels inside the clock.',
        lines: ['A stick was stuck in the gears.', 'One end was easy to see.', 'We pulled it out.'],
        ask: 'Which line explains why the gears could not turn?', answer: 0,
        hint: 'Look for something that got in the way of the moving parts.',
        why: 'A stick between the gears kept the clock from moving.'
      },
      {
        name: 'An evening song', event: 'The bell rang.',
        picture: 'The bell swings at the top of a tower above the town.',
        lines: ['The gears began to turn.', 'The bell rang across the town.', 'We went home for supper.'],
        ask: 'Which line tells you how people far away knew the clock worked?', answer: 1,
        hint: 'What could someone hear from another street?',
        why: 'The sound traveled across town. People could hear the bell even if they could not see it.'
      }
    ],
    tessa: [
      {
        name: 'The quiet garden', event: 'We found closed flowers.',
        picture: 'Tightly folded buds stand by a garden gate under a high sun.',
        lines: ['We went into the garden.', 'The sun was high in the sky.', 'Every flower was closed.'],
        ask: 'Which line tells you it was daytime?', answer: 1,
        hint: 'Look above the garden. What was in the sky?',
        why: 'The high sun tells us it is day. The flowers are still closed.'
      },
      {
        name: 'Waiting at the gate', event: 'We waited for the moon.',
        picture: 'A pale moon appears above the trees while we wait beside the gate.',
        lines: ['We waited by the gate.', 'The sun went down.', 'The moon came up over the trees.'],
        ask: 'Which line tells you where we waited?', answer: 0,
        hint: 'Find the place where we stood to watch.',
        why: 'We stayed by the gate as daylight faded. What might the flowers do next?'
      },
      {
        name: 'One night in bloom', event: 'The flowers opened.',
        picture: 'White flowers spread open by the light of the moon.',
        lines: ['A moth came to visit.', 'We sat and watched.', 'The white flowers opened in the moonlight.'],
        ask: 'Which line explains the name “moonflower”?', answer: 2,
        hint: 'Look for when the flowers opened.',
        why: 'These flowers stayed closed in the sun and opened in the light of the moon.'
      }
    ],
    linden: [
      {
        name: 'A quiet hive', event: 'The meadow hive was quiet.',
        picture: 'A woven straw hive sits on a shady hill behind tall grass while no bees fly.',
        lines: ['We walked up to the meadow hive.', 'The tall grass blocked the warm sun.', 'The bees stayed still inside the hive.'],
        ask: 'Which line tells you what blocked the sun?', answer: 1,
        hint: 'Look for what was in the way of the warm sun.',
        why: 'Tall grass shaded the hive. Without warm sunlight, the bees stayed still.'
      },
      {
        name: 'Sun on the clover', event: 'We cleared the tall grass.',
        picture: 'Bright sunlight shines on blooming clover flowers beside the woven hive as the grass is moved aside.',
        lines: ['We pushed the tall grass out of the way.', 'Warm sun shone on the clover flowers.', 'Soon one bee flew out to look.'],
        ask: 'Which line shows what happened right after the grass moved?', answer: 1,
        hint: 'What reached the clover once the tall grass was gone?',
        why: 'Moving the grass let warm sun shine directly onto the clover flowers.'
      },
      {
        name: 'Golden jars', event: 'The bees made honey.',
        picture: 'Honeybees dance over blooming clover while bright jars of golden honey sit on a meadow bench.',
        lines: ['More bees danced from flower to flower.', 'They carried sweet pollen back to the hive.', 'We filled warm jars with golden honey.'],
        ask: 'Which line tells you what the bees carried home?', answer: 1,
        hint: 'Look for what the bees brought back to the hive.',
        why: 'The bees carried sweet pollen from the clover flowers back to the hive.'
      }
    ],
    cora: [
      {
        name: 'After the storm', event: 'Salt covered the lens.',
        picture: 'White salt spots cloud a round glass lighthouse lens while dark waves roll outside the tower window.',
        lines: ['A big storm blew across the bay.', 'Salt spray left white spots on the glass lens.', 'The tower light looked dim from the sea.'],
        ask: 'Which line tells you why the light looked dim?', answer: 1,
        hint: 'Look for what the storm left on the glass lens.',
        why: 'White spots of salt spray covered the glass lens and blocked the bright beam.'
      },
      {
        name: 'A clean shine', event: 'We wiped the glass lens.',
        picture: 'A soft cloth wipes away salt spots so the round lighthouse lens sparkles cleanly in the lantern room.',
        lines: ['We climbed the tall tower steps.', 'We wiped the salt off with a soft cloth.', 'The clean glass lens began to shine.'],
        ask: 'Which line tells you how we cleaned the lens?', answer: 1,
        hint: 'Look for the tool we used to wipe away the salt.',
        why: 'We used a soft cloth to wipe the salt spots right off the glass.'
      },
      {
        name: 'Bright over the bay', event: 'The boats came home.',
        picture: 'A bright golden lighthouse beam stretches across starry water while small boats glide safely toward the harbor shore.',
        lines: ['A bright beam shone far over the waves.', 'Two small boats saw the clear light.', 'They sailed safely home to the harbor shore.'],
        ask: 'Which line proves the clean lens helped the boats?', answer: 2,
        hint: 'Look for where the two small boats arrived at the end.',
        why: 'The boats followed the clear beam and sailed safely home to the harbor shore.'
      }
    ]
  };
  // The learner changes a scene, then checks an explanation against the
  // actual lines of the story. A time relationship need not imply a cause.
  var STORY_MOMENTS = {
    oren: {
      title: 'A way up the hill',
      before: [1, 0], after: [2, 1], action: 'Light the path',
      predict: 'The path is dark. What might change if we light it?',
      describe: ['Two friends wait by the dark path.', 'Five lamps shine along the path. The friends walk up to the picnic.'],
      ask: 'How did the lights help?',
      answers: ['They showed where to walk.', 'They showed what we packed.'], answer: 0,
      hint: 'The friends already knew about the picnic. What was hard to see?',
      why: 'The lights marked the path from town to the picnic.',
      say: 'Our friends found us because …',
      tryIt: 'Imagine only the very last lamp is lit. Where might a friend get lost?'
    },
    mina: {
      title: 'A light through the fog',
      before: [0, 2], after: [2, 1], action: 'Light the tower lamp',
      predict: 'The ferry is in the fog. What might the crew see if we light the lamp?',
      describe: ['Fog hangs between a ferry and the dark tower by the dock.', 'The beam reaches the ferry. The boat comes to the dock. Some fog remains.'],
      ask: 'What helped the crew find the dock?',
      answers: ['The fog went away.', 'The light showed the way.'], answer: 1,
      hint: 'Look across the water. Can you still see fog? What else can the crew see now?',
      why: 'The crew saw the light through the fog and knew which way to go.',
      say: 'We lit the tower lamp, so …',
      tryIt: 'Imagine the lamp points away from the water. What might change for the crew?'
    },
    bram: {
      title: 'Bram’s clock',
      before: [1, 0], after: [2, 1], action: 'Pull out the stick',
      predict: 'The stick is in the way. What might move when we take it out?',
      describe: ['A stick is wedged between two gears. The bell is still.', 'The stick comes out, the gears turn and the bell swings.'],
      ask: 'Why could the bell ring again?',
      answers: ['It was time for supper.', 'The gears were free to turn.'], answer: 1,
      hint: 'Look at the space between the two big gears. What is different there?',
      why: 'The stick blocked the gears. Removing it let the clock turn and ring the bell.',
      say: 'The clock was quiet because …',
      tryIt: 'Imagine a second stick is still between the gears. What would you check next?'
    },
    tessa: {
      title: 'A flower at night',
      before: [0, 2], after: [2, 2], action: 'Wait until night',
      predict: 'The flowers are closed in the sunshine. What might we see after sunset?',
      describe: ['Closed buds stand by the gate in daylight.', 'The sun sets, the moon rises and the white flowers open. A moth flies near a flower.'],
      ask: 'What does the story tell us about these flowers?',
      answers: ['They opened at night.', 'A moth opened them.'], answer: 0,
      hint: 'Look at the sky. The story tells us when the flowers opened. What did the moth do?',
      why: 'We saw the flowers open at night. The moth came to visit.',
      say: 'The flowers were closed when … and open when …',
      tryIt: 'Imagine visiting the garden at noon. Use a detail from the story to predict what you might see.'
    },
    linden: {
      title: 'Sunlight on the meadow',
      before: [0, 2], after: [1, 2], action: 'Clear the tall grass',
      predict: 'The tall grass shades the clover. What might change if we clear it?',
      describe: ['Tall grass shades the woven hive and clover flowers. The bees rest quietly inside.', 'The tall grass is cleared away. Warm sunlight hits the blooming clover and honeybees fly out to visit the flowers.'],
      ask: 'Why did the bees fly out to the clover?',
      answers: ['Warm sun reached the clover flowers.', 'We filled a jar with water.'], answer: 0,
      hint: 'Look at the clover flowers now. What reaches them after the tall grass moves?',
      why: 'Clearing the tall grass let warm sunlight shine on the clover, so the bees flew out.',
      say: 'The bees flew out to the clover because \u2026',
      tryIt: 'Imagine a thick rain cloud covers the sun again. Where might the bees go next?'
    },
    cora: {
      title: 'Wiping the salt spray',
      before: [0, 2], after: [2, 0], action: 'Wipe the glass lens',
      predict: 'Salt spots cloud the glass lens. What might happen if we wipe it clean?',
      describe: ['White salt spots coat the glass lens inside the lighthouse. A dim glow barely leaves the window while boats wait in the dark bay.', 'The glass lens sparkles clean. A bright golden beam stretches across the dark water toward the boats.'],
      ask: 'Why did the beam shine farther across the bay?',
      answers: ['The storm waves stopped moving.', 'Wiping off the salt let the light shine clearly.'], answer: 1,
      hint: 'Look at the glass lens and the waves. What changed when we used the soft cloth?',
      why: 'Wiping the salt spots off the glass let the lighthouse beam shine brightly across the water.',
      say: 'The beam shone far over the waves because \u2026',
      tryIt: 'Imagine only half of the glass lens is wiped clean. Which side of the bay would stay dim?'
    }
  };
  var STORY_BRANCH_CHOICES = {
    oren: {
      prompt: 'Oren holds up two warm treats from the bakery oven. Which should we pack for the hill?',
      options: [
        { id: 'blackberry-jam', label: 'Pack blackberry jam', detail: 'Tuck sweet purple berry jam beside the warm bread.', stop3Echo: 'The sweet scent of blackberry jam drifts from your satchel as twilight settles in.', endingEcho: 'Everyone spreads purple blackberry jam thick across Oren\u2019s warm bread.', journalTag: 'Packed blackberry jam' },
        { id: 'cinnamon-scones', label: 'Pack warm oat scones', detail: 'Wrap a cloth bundle of crumbly cinnamon oat scones.', stop3Echo: 'Your cloth satchel still feels toasty from the cinnamon oat scones inside.', endingEcho: 'Neighbors cheer as Oren opens the warm bundle of cinnamon oat scones.', journalTag: 'Packed warm oat scones' }
      ]
    },
    mina: {
      prompt: 'Mina opens her harbor signal locker. Which signal should we carry to the shore?',
      options: [
        { id: 'gold-pennant', label: 'Fly the gold pennant', detail: 'Tie a bright golden harbor pennant to your walking staff.', stop3Echo: 'Your golden pennant flutters high in the evening sea breeze.', endingEcho: 'The ferry captain spots your golden pennant first and gives two happy horn toots.', journalTag: 'Flew the gold pennant' },
        { id: 'brass-whistle', label: 'Bring the harbor whistle', detail: 'Slip Mina\u2019s shiny brass signal whistle into your pocket.', stop3Echo: 'A cheerful trill from the brass whistle carries clearly toward the water.', endingEcho: 'Mina and the ferry crew answer your brass whistle with cheers along the pier.', journalTag: 'Brought the harbor whistle' }
      ]
    },
    bram: {
      prompt: 'Bram opens his velvet clockmaker case. Which chime should the village tower play tonight?',
      options: [
        { id: 'meadow-chime', label: 'Tune the gentle meadow chime', detail: 'Set three warm bronze bells for a calm evening melody.', stop3Echo: 'The three bronze bell pins hum softly inside Bram\u2019s satchel.', endingEcho: 'A calm, gentle meadow melody rings cleanly over every cozy rooftop.', journalTag: 'Tuned the meadow chime' },
        { id: 'harbor-bell', label: 'Tune the bright harbor bell', detail: 'Shine the tall brass bell so it rings out across the bay.', stop3Echo: 'Bram\u2019s bright brass bell catches the very last glow of sunset.', endingEcho: 'Clear, joyful harbor chimes roll all the way across the sparkling water.', journalTag: 'Tuned the harbor bell' }
      ]
    },
    tessa: {
      prompt: 'Tessa opens her botanical satchel. What should we tuck beside the moonflower buds?',
      options: [
        { id: 'moss-ribbon', label: 'Tie soft moss ribbons', detail: 'Wrap each clay flowerpot in green velvet ribbon.', stop3Echo: 'Green velvet ribbons sway gently around every flowerpot in your basket.', endingEcho: 'The glowing white moonflowers look extra festive in their soft moss ribbons.', journalTag: 'Tied moss ribbons' },
        { id: 'sketch-tags', label: 'Write flower sketch tags', detail: 'Draw tiny moons on parchment tags for every neighbor to read.', stop3Echo: 'Tessa\u2019s little moon sketch tags flutter beside each opening bud.', endingEcho: 'Neighbors lean in to read your neat moonflower sketch tags under the stars.', journalTag: 'Made flower sketch tags' }
      ]
    },
    linden: {
      prompt: 'Linden sets two bundles beside the clover hives. How should we wrap tonight\u2019s honey?',
      options: [
        { id: 'clover-crowns', label: 'Add clover blossom tags', detail: 'Tie tiny dried clover sprigs around each golden jar.', stop3Echo: 'Sweet clover sprigs scent the evening air around your satchel.', endingEcho: 'Every neighbor admires the tidy clover sprigs tied onto Linden\u2019s honey jars.', journalTag: 'Tied clover tags' },
        { id: 'beeswax-wraps', label: 'Seal with beeswax cloth', detail: 'Cover each honey jar with golden cloth stamped with honeycomb.', stop3Echo: 'Golden beeswax caps keep every drop of meadow honey neat and snug.', endingEcho: 'Linden grins as neighbors lift the sunny beeswax cloths off the honey jars.', journalTag: 'Sealed with beeswax cloth' }
      ]
    },
    cora: {
      prompt: 'Cora checks the watch log at the cliff path. Which signal pattern should we shine tonight?',
      options: [
        { id: 'three-winks', label: 'Three friendly winks', detail: 'Flash three steady golden winks to greet returning boats.', stop3Echo: 'Cora counts one, two, three steady beats as the evening breeze rises.', endingEcho: 'Three bright winks sweep across the waves, and every harbor boat blinks back!', journalTag: 'Shone three friendly winks' },
        { id: 'steady-sweep', label: 'Long starlight sweep', detail: 'Send one slow, glowing ring around the entire pine coast.', stop3Echo: 'The stone cliff glows softly as the lighthouse lens readies its long sweep.', endingEcho: 'A calm, steady starlight ring glides over the whole bay from cliff to shore.', journalTag: 'Sent a starlight sweep' }
      ]
    }
  };
  var BIOME_REWARD_AFFINITY = {
    bridge: ['mill-clock', 'bridge-bell'],
    meadow: ['honey-pot', 'bee-skep'],
    lighthouse: ['beacon-prism', 'star-spyglass']
  };
  function pickBiomeWeightedRewards(eligiblePool, route, rng) {
    var pool = Array.isArray(eligiblePool) ? eligiblePool : [];
    if (!pool.length) return [];
    var rand = typeof rng === 'function' ? rng : function () { return 0; };
    var stops = Array.isArray(route) ? route : [];
    var affinityIds = Object.create(null);
    var hasAffinity = false;
    stops.forEach(function (stopId) {
      var ids = BIOME_REWARD_AFFINITY[stopId];
      if (Array.isArray(ids)) {
        ids.forEach(function (itemId) { affinityIds[itemId] = true; hasAffinity = true; });
      }
    });
    var themed = hasAffinity ? pool.filter(function (it) { return it && affinityIds[it.id]; }) : [];
    if (themed.length) {
      var primary = themed[Math.floor(rand() * themed.length)];
      var altPool = pool.filter(function (it) { return it && it.id !== primary.id && !affinityIds[it.id]; });
      if (!altPool.length) altPool = pool.filter(function (it) { return it && it.id !== primary.id; });
      if (!altPool.length) return [primary];
      var alt = altPool[Math.floor(rand() * altPool.length)];
      return [primary, alt];
    }
    var idx = Math.floor(rand() * pool.length);
    var classicPrimary = pool[idx];
    if (pool.length === 1) return [classicPrimary];
    return [classicPrimary, pool[(idx + 1) % pool.length]];
  }

  // A sketch can change one sound at a time. Keep the spoken lines together
  // with their pictures, two possible endings and a new pair for transfer.
  var SOUND_STORIES = {
    pup: {
      example:'log dog',
      title: 'A wet pup', color: '#963f31', skill: 'Short vowels', lesson: 'Listen for the first sound and the vowel in the middle.',
      pages: [
        { pair: 'bug rug mug', start: 'A wet pup sat on my step. My magic pencil drew a bug.',
          need: 'Can we make a dry spot for the pup?', end: 'One sound changed. The bug became a rug! The pup sat on it.',
          before: 'A wet puppy waits on a porch. A little spotted bug crawls on the step.',
          after: 'The puppy sits on a warm striped rug under the porch roof.' },
        { pair: 'cap cup cop', start: 'Now the pup was thirsty. I drew a cap.',
          need: 'What could hold a drink of water?', end: 'I made it a cup and filled it with water. The pup had a drink.',
          before: 'The puppy sits on the rug next to a red cap.',
          after: 'Water splashes into a blue cup beside the puppy.' }
      ],
      choice: 'Who will sit with the pup?',
      endings: [
        { label: 'Soft paws', pair: 'hat cat mat', start: 'The pup needed a friend. I drew a hat.',
          need: 'Make a friend with soft paws.', end: 'The hat became a cat! The cat curled up with the pup. They fell asleep on the rug.',
          before: 'The puppy looks at a wool hat on the rug.',
          after: 'A ginger cat and the puppy nap together as it rains.' },
        { label: 'Red feathers', pair: 'pen hen ten', start: 'The pup needed a friend. I drew a pen.',
          need: 'Make a friend with red feathers.', end: 'The pen became a hen! The hen sat by the pup. They watched the rain together.',
          before: 'A blue pen lies on the rug next to the puppy.',
          after: 'The puppy and a red hen sit side by side watching the rain.' }
      ],
      ask: 'Why did the pup need a cup?', answers: ['To get a drink.', 'To keep the rug dry.', 'To get up the step.'],
      clue: 'Think about what the pup needed after it had a dry spot.',
      why: 'The pup was thirsty. The cup held water for the pup.',
      retell: 'What did the pup need first? What did it need next? Who came to stay?',
      transfer: 'pet pat pot', read: 'I pat the pup on the back.'
    },
    kite: {
      example:'hat ham',
      title: 'The kite hunt', color: '#176153', skill: 'Middle and last sounds', lesson: 'Keep the first sound. Check the middle and the end.',
      pages: [
        { pair: 'mat map man', start: 'The wind took my kite over the hill. My magic pencil drew a mat.',
          need: 'What could show the way over the hill?', end: 'One sound changed. The mat became a map! The path led to my kite in a tree.',
          before: 'A red kite vanishes over a hill. A woven mat lies on the grass.',
          after: 'A map shows a dotted path over the hill to a kite in a tree.' },
        { pair: 'nut net not', start: 'The kite fell from the tree. I drew a nut.',
          need: 'Can we catch the kite?', end: 'I made it a net. I caught my kite, but it had a rip.',
          before: 'The wind shakes a torn kite loose. A nut sits in the grass.',
          after: 'A round net catches the red kite. A small tear shows in the paper.' }
      ],
      choice: 'Which patch will fix the kite?',
      endings: [
        { label: 'Wings', pair: 'bag bat bad', start: 'I drew a bag on a patch.',
          need: 'Put a flying animal on the patch.', end: 'I changed the bag to a bat. The patch fit! Up went my kite!',
          before: 'A paper patch with a picture of a bag lies beside the torn kite.',
          after: 'A bat patch covers the rip. The kite flies above the tree.' },
        { label: 'A curly tail', pair: 'pin pig pit', start: 'I drew a pin on a patch.',
          need: 'Put an animal with a curly tail on the patch.', end: 'I changed the pin to a pig. The patch fit! Up went my kite!',
          before: 'A paper patch with a picture of a pin lies beside the torn kite.',
          after: 'A pink pig patch covers the rip. The kite flies above the tree.' }
      ],
      ask: 'Why did the kite need a patch?', answers: ['To cover a rip.', 'To show the path.', 'To catch the wind in the net.'],
      clue: 'What did the net catch? What was wrong with it?',
      why: 'The net caught the kite, but the paper was torn. The patch covered the rip.',
      retell: 'Explain how the map, the net and your patch each helped.',
      transfer: 'sun sum sub', read: 'The sum of two and two is four.'
    },
    chick: {
      example:'shop chop',
      title: 'The chick on the rock', color: '#225574', skill: 'Digraphs', lesson: 'Listen for sh and ch. Two letters can spell one sound.',
      pages: [
        { pair: 'chip ship lip', start: 'A chick was stuck on a rock in the bay. My magic pencil drew a chip of wood.',
          need: 'What could carry the chick to shore?', end: 'One sound changed. The chip grew into a ship! The chick got on.',
          before: 'A yellow chick looks out from a rock in the bay. A wood chip floats by.',
          after: 'The chick rides on the deck of a little red ship.' },
        { pair: 'shell bell well', start: 'Fog hid the dock. I drew a shell.',
          need: 'How can the chick call for help?', end: 'The shell became a bell! The chick rang it. A friend heard the bell in the fog.',
          before: 'Fog drifts around the ship. A pink shell sits on deck.',
          after: 'A brass bell swings on the ship. The sound travels over the water.' }
      ],
      choice: 'Who heard the bell?',
      endings: [
        { label: 'Fins', pair: 'dish fish wish', start: 'I drew a dish by the ship.',
          need: 'Make a guide with fins.', end: 'My dish became a fish! The fish led the ship to the dock.',
          before: 'A little dish floats beside the ship in the fog.',
          after: 'An orange fish leaps ahead of the ship toward the wooden dock.' },
        { label: 'A beak', pair: 'deck duck dock', start: 'I drew one more deck.',
          need: 'Make a guide with a beak.', end: 'I changed the deck to a duck. The duck led the ship to the dock.',
          before: 'The ship has an extra deck in the fog.',
          after: 'A duck paddles ahead of the ship toward the wooden dock.' }
      ],
      ask: 'How did the friend know where to go?', answers: ['It heard the bell.', 'It saw a map.', 'It saw a light.'],
      clue: 'The dock was hidden in fog. Which sense could the friend use?',
      why: 'The bell could be heard through the fog. The friend followed the sound.',
      retell: 'How did the chick leave the rock? What made it hard to find the dock? Who helped?',
      transfer: 'shin chin fin', read: 'A drop of rain fell on my chin.'
    },
    stage: {
      example:'seed feed',
      title: 'Shadow play', color: '#66406b', skill: 'Vowel teams', lesson: 'Keep the vowel team together while the first or last sound changes.',
      pages: [
        { pair: 'night light right', start: 'It was time for our shadow show. My magic pencil drew the night.',
          need: 'What will help us make shadows?', end: 'One sound changed. A light came on! It lit up the screen.',
          before: 'A deep blue sky and stars fill the stage between closed curtains.',
          after: 'The curtains open. A lamp shines onto a golden screen.' },
        { pair: 'seat seal seam', start: 'I drew a seat on the screen. The crowd waited.',
          need: 'Can we make a star for the show?', end: 'The seat became a seal! It put a ball on its nose. The crowd clapped.',
          before: 'An empty chair casts a shadow in the middle of the screen.',
          after: 'The shadow of a seal balances a ball on its nose.' }
      ],
      choice: 'Who will play with the seal?',
      endings: [
        { label: 'Soft wool', pair: 'sheet sheep sheen', start: 'I drew a sheet by the seal.',
          need: 'Make a friend with soft wool.', end: 'The sheet became a sheep! The seal tossed the ball to the sheep. The sheep sent it back!',
          before: 'A sheet hangs next to the seal on the lit stage.',
          after: 'A woolly sheep and the seal toss the ball back and forth.' },
        { label: 'Curved horns', pair: 'coat goat boat', start: 'I drew a coat by the seal.',
          need: 'Make a friend with curved horns.', end: 'The coat became a goat! The seal tossed the ball to the goat. The goat sent it back!',
          before: 'A coat hangs next to the seal on the lit stage.',
          after: 'A goat with curved horns and the seal toss the ball back and forth.' }
      ],
      ask: 'What changed so the crowd could see shadows?', answers: ['A light came on.', 'The ball came back.', 'The crowd clapped.'],
      clue: 'Picture the stage at night. What happened before the seal came on?',
      why: 'The lamp lit the screen. The puppets blocked some light and made shadows.',
      retell: 'How did the show begin? Describe the first act. Tell how your second star joined in.',
      transfer: 'road toad load', read: 'A toad sat on the path.'
    },
    train: {
      example:'top stop',
      title: 'The last train home', color: '#963a4c', skill: 'Build a blend',
      lesson: 'Add one sound to make a blend at the start. Keep the sounds of the shorter word in order.',
      pages: [
        { pair: 'rain train', start: 'A panda had a ticket home. My magic pencil drew rain.',
          need: 'How can the panda get home?', end: 'I added one sound. A red train rolled in! The panda got on.',
          before: 'A little panda in a blue scarf holds a ticket on a rainy mountain platform.',
          after: 'A red engine pulls up by the platform. The panda peeks out of a window.' },
        { pair: 'tack track', start: 'The rails stopped at a hill. I drew a brass tack.',
          need: 'What could take the train over the hill?', end: 'The tack became a track! The wheels turned and we went up the hill.',
          before: 'The rails end in front of the engine. A brass tack shines in the gap.',
          after: 'Two rails cross the hillside. The engine climbs with a trail of steam.' }
      ],
      choice: 'Who will meet the panda at home?',
      endings: [
        { label: 'A spiral shell', pair: 'nail snail', start: 'At the last stop I drew a nail.',
          need: 'Can you make a friend with a shell?', end: 'The nail became a snail. It slid up to the panda. What a slow hug!',
          before: 'A silver nail lies on the platform under the station lamps.',
          after: 'The panda hugs a little green snail with a round striped shell.' },
        { label: 'Tall antlers', pair: 'tag stag', start: 'At the last stop I drew a tag.',
          need: 'Can you make a friend with antlers?', end: 'The tag became a stag. He bent down to greet the panda. What a tall friend!',
          before: 'A red luggage tag hangs from a suitcase next to the panda.',
          after: 'A brown deer with branching antlers bends his head to greet the panda.' }
      ],
      ask: 'Why did the train stop at the hill?', answers: ['The rails ended.', 'The rain stopped.', 'The panda lost the ticket.'],
      clue: 'Look in front of the wheels. What was missing?',
      why: 'The rails ended at the hill. The new track gave the wheels a path to follow.',
      retell: 'What did the panda need? How did the train cross the hill? Who was waiting at home?',
      transfer: 'sack snack', read: 'I packed a snack for the trip.'
    },
    bay: {
      example:'plan pan',
      title: 'Sail across the bay', color: '#18566d', skill: 'Take out a sound',
      lesson: 'Remove one sound from a starting blend. Slide the other sounds together and read the shorter word.',
      pages: [
        { pair: 'crab cab', start: 'A fox had to get to the dock by noon. My pencil drew a crab.',
          need: 'What could give the fox a ride?', end: 'I took out a sound. The crab became a cab at once! It drove the fox to the dock.',
          before: 'A fox in a life jacket and a bright red crab wait on the road above the bay.',
          after: 'The fox rides in a yellow cab past the boats at the dock.' },
        { pair: 'snail sail', start: 'The little boat sat still. I drew a snail.',
          need: 'What could catch the wind?', end: 'The snail became a sail. The wind filled it. Off we went!',
          before: 'A snail crawls on a boat with a bare mast. The fox looks up.',
          after: 'A striped sail billows. Spray curls from the bow as the boat crosses the bay.' }
      ],
      choice: 'Who wants a ride back with the fox?',
      endings: [
        { label: 'Round ears', pair: 'club cub', start: 'On the far shore I drew a golf club.',
          need: 'Who has two round ears?', end: 'The club became a cub on the sand! The little bear waved. The fox took the cub home.',
          before: 'The boat waits by a small island. A golf club leans against a rock.',
          after: 'A brown bear cub with round ears waves from the bow beside the fox.' },
        { label: 'A curly tail', pair: 'plug pug', start: 'On the far shore I drew a plug for a tub.',
          need: 'Who has a curly tail?', end: 'The plug became a pug! The little dog wagged its tail. The fox took the pug home.',
          before: 'A blue bath plug with a loop rests on a rock by the boat.',
          after: 'A tan dog with a dark muzzle wags a curly tail beside the fox.' }
      ],
      ask: 'What made the boat move?', answers: ['Wind pushed the sail.', 'The fox waved.', 'The cab got to the dock.'],
      clue: 'Look at the mast. What filled up when the wind blew?',
      why: 'The boat sat still until the wind filled the sail. Then it moved across the bay.',
      retell: 'How did the fox get to the dock? How did the boat move? Who came back with the fox?',
      transfer: 'clap cap', read: 'My red cap blew off in the wind.'
    },
    camp: {
      example:'bed bend',
      title: 'A peep in the dark', color: '#505287', skill: 'Ending blends',
      lesson: 'Listen for two sounds together at the end. Find the sound added just before or just after the old last sound.',
      pages: [
        { pair: 'ten tent', start: 'Two rabbits needed a place to sleep. I drew the number ten.',
          need: 'Can we make a shelter for the night?', end: 'I added a sound. Up went a tent! The rabbits hopped inside.',
          before: 'Two rabbits sit in a clearing beside a glowing number ten as the sun sets.',
          after: 'The rabbits peek through the open flap of an orange tent under a pine tree.' },
        { pair: 'lap lamp', start: 'It got dark. I had a book on my lap.',
          need: 'What would help us see?', end: 'One more sound made a lamp. It lit up the page. Then we heard a peep!',
          before: 'Inside the tent a book lies open on a quilt across the reader’s lap. The rabbits can barely see.',
          after: 'A camping lamp lights the book and the rabbits turn toward a sound outside.' }
      ],
      choice: 'Where did the peep come from?',
      endings: [
        { label: 'Up in a tree', pair: 'net nest', start: 'I held up the lamp. I drew a net in a tree.',
          need: 'Can you make a home for baby birds?', end: 'The net became a nest. Three little birds opened their beaks. Peep, peep, peep!',
          before: 'A round net hangs between two branches in the light of the lamp.',
          after: 'Three baby birds in a woven nest lift their heads and open their beaks.' },
        { label: 'Down by the reeds', pair: 'pod pond', start: 'I held up the lamp. I drew a pea pod.',
          need: 'Can you make a home for a frog?', end: 'The pod became a pond. A tiny frog jumped onto a leaf. Peep, peep, peep!',
          before: 'A pea pod lies between the reeds at the edge of the clearing.',
          after: 'A small green frog sits on a lily pad in a pond full of moonlight.' }
      ],
      ask: 'Why did we need a lamp?', answers: ['It was too dark to see.', 'We needed a tent.', 'It was time for lunch.'],
      clue: 'Think about the book on my lap. What happened to the light?',
      why: 'It got dark. The lamp helped us see the page and look for the sound.',
      retell: 'Where did the rabbits sleep? What lit up the book? Who made the sound?',
      transfer: 'vet vest', read: 'The vet wore a blue vest.'
    },
    parade: {
      example:'cat cats',
      title: 'The moon parade', color: '#80425e', skill: 'One and more',
      lesson: 'Add s to name more than one. Listen for the hiss at the end of boots and the buzz at the end of bells.',
      pages: [
        { pair: 'boot boots', start: 'The moon was up. It was time to march. I drew one boot.',
          need: 'How can we make a pair?', end: 'One more sound made two boots. I marched to the beat!',
          before: 'A little red fox stands next to one green boot under strings of lights.',
          after: 'The fox marches down the street in two green boots as lanterns sway.' },
        { pair: 'bell bells', start: 'I wanted music for the parade. I drew one bell.',
          need: 'Can you make more than one?', end: 'I made three bells. I rang them as I went. The whole street sang along!',
          before: 'One golden bell hangs from a blue ribbon over the street.',
          after: 'Three golden bells swing on bright ribbons above the marching fox.' }
      ],
      choice: 'Who will follow the music?',
      endings: [
        { label: 'Webbed feet', pair: 'duck ducks', start: 'I drew one duck by the fountain.',
          need: 'Can you make a line of ducks?', end: 'Now there were ducks! They walked in a line. We all marched home.',
          before: 'A yellow duck stands at the edge of the fountain in the town square.',
          after: 'Three yellow ducks waddle behind the fox in a parade of lanterns.' },
        { label: 'Wagging tails', pair: 'dog dogs', start: 'I drew one dog by the fountain.',
          need: 'Can you make a pack of dogs?', end: 'Now there were dogs! They wagged their tails to the beat. We all marched home.',
          before: 'One spotted dog sits by the fountain in the town square.',
          after: 'Three dogs wag their tails and follow the fox through the town square.' }
      ],
      ask: 'What made the music for the parade?', answers: ['The bells rang.', 'The moon came up.', 'The street lights came on.'],
      clue: 'What did the fox ring while marching?',
      why: 'The bells made music. The fox rang them and the street sang along.',
      retell: 'What did the fox put on? What made the music? Who joined the parade?',
      transfer: 'bug bugs', read: 'Two bugs sat on a leaf.'
    }
  };

  // Demonstrate the operation on a different pair. The model, teacher
  // plan and partner sheet share the same example for a selected book.
  var SOUND_MODELS = {
    pup: 'Say log out loud. I change the first sound and keep the other two. Now I hear dog.',
    kite: 'Say hat. I keep the first two sounds and change the last one. Now I hear ham.',
    chick: 'Say shop. Two letters spell the first sound. I change that sound and blend the word chop.',
    stage: 'Say seed. I change the first sound to make feed. The two vowels stay together in one box.',
    train: 'Say top. I put the first sound of sun before top. I blend all four sounds to make stop.',
    bay: 'Say plan. I take out the second sound. I slide the other three together to make pan.',
    camp: 'Say bed. I put the first sound of net just before the last sound in bed. Now I hear bend.',
    parade: 'One cat. Two cats. I add a hiss at the end. Listen for a buzz in pigs.'
  };
  function bookSoundModel(id) {
    if (!Object.prototype.hasOwnProperty.call(SOUND_MODELS,id)) id='pup';
    var example=SOUND_STORIES[id].example.split(' ');
    return {pair:soundMove(example[0],example[1])||soundSwap(example[0],example[1]),script:SOUND_MODELS[id]};
  }

  function soundBookChoice(id) {
    return typeof id === 'string' && (id === 'all' || Object.prototype.hasOwnProperty.call(SOUND_STORIES, id)) ? id : '';
  }
  function soundBookIds(id) {
    return soundBookChoice(id) ? (id === 'all' ? Object.keys(SOUND_STORIES) : [id]) : [];
  }
  function soundStoryWords(id) {
    var words = [];
    function line(text) { words = words.concat(text.toLowerCase().match(/[a-z]+/g) || []); }
    soundBookIds(id).forEach(function (key) {
      var story = SOUND_STORIES[key];
      story.pages.concat(story.endings).forEach(function (p) { line(p.pair); line(p.start); line(p.end); });
      line(story.transfer); line(story.read);
    });
    if (words.length) words=words.concat(['log','dog']);
    soundBookIds(id).forEach(function (key) {
      line(SOUND_STORIES[key].example);
      if (key==='parade') line('pig pigs');
    });
    return Array.from(new Set(words));
  }

  function sentencesIn(text) {
    return (String(text || '').match(/[^.!?]+[.!?]+[”"']?/g) || []).map(function (part) { return part.trim(); });
  }

  // Use exact printed text for these recordings. A revised story can
  // never play an older line just because its page number is the same.
  function bookSentences(soundBook) {
    var result = [];
    RECORDED_BOOK_IDS.forEach(function (key) {
      if (TRAIL_BOOKS[key]) TRAIL_BOOKS[key].forEach(function (page) { result = result.concat(page.lines); });
    });
    soundBookIds(soundBook).forEach(function (key) {
      var book = SOUND_STORIES[key];
      book.pages.concat(book.endings).forEach(function (page) {
        result = result.concat(sentencesIn(page.start), sentencesIn(page.end));
      });
      result.push(book.read);
    });
    return Array.from(new Set(result));
  }

  function readBackLines(words) {
    var result = [];
    words.forEach(function (word) {
      var reading = vocabularyReading(word);
      if (TRAIL_LINES[word]) result.push(TRAIL_LINES[word]);
      if (reading) result.push(reading.meaning, reading.sentence);
    });
    return Array.from(new Set(result));
  }

  // Listen to questions, hints and answer choices independently of
  // reading the book. The spoken prompts use the displayed order.
  // Exact sentences let the reader go back to the same words and audio.
  // Use a real event from each page, including the ending just chosen.
  var STORY_EVIDENCE = {
    pup:'Now the pup was thirsty.',
    kite:'I caught my kite, but it had a rip.',
    chick:'A friend heard the bell in the fog.',
    stage:'A light came on!',
    train:'The rails stopped at a hill.',
    bay:'The wind filled it.',
    camp:'It got dark.',
    parade:'I rang them as I went.'
  };
  function changeSentence(part) {
    var word=storyChallenge(part.pair).to;
    return sentencesIn(part.end).filter(function (sentence) {
      return sentence.toLowerCase().match(/[a-z]+/g).indexOf(word)>=0;
    })[0]||part.end;
  }
  function storyEvidence(id,ending) {
    if (!Object.prototype.hasOwnProperty.call(STORY_EVIDENCE,id) || (ending!==0 && ending!==1)) return null;
    var story=SOUND_STORIES[id], selected=story.endings[ending], target=STORY_EVIDENCE[id];
    var lines=story.pages.concat([selected]).map(function (p) {
      var items=sentencesIn(p.start+' '+p.end);
      return items.indexOf(target)>=0 ? target : changeSentence(p);
    });
    return {lines:lines,answer:lines.indexOf(target)};
  }

  var RETELL_CUES = ['What happened first?', 'What happened next?', 'What happened last?', 'You told the whole story!'];
  var SOUND_TASK_PROMPTS = [
    'Listen to both words.', 'Which sound changes?', 'Which sound did we add?', 'Which sound did we take out?',
    'Which spelling makes the new word?', 'Which spelling goes in the gap?', 'Which spelling comes out?',
    'First, tap the picture that starts the story.', 'Which sentence gives the best clue?',
    'Use the pictures to tell the story in your own words.', 'Tell what stayed the same and what changed.'
  ];
  function rhymeDirection(word) { return 'Which label rhymes with '+word+'?'; }
  var SENTENCE_RETELL_ASKS = {
    where: 'Add a different place to “The bear slept.”',
    when: 'Tell when you last cheered.',
    why: 'Name another thing that helps a seed sprout. Say why.',
    'while': 'Use “while” to show two good ideas happening together.',
    before: 'Use “before” to explain two steps in the right order.',
    'for example': 'Use “for example” to give one real detail that proves a point.',
    however: 'Use “however” to add a surprising twist to your first sentence.',
    therefore: 'Use “therefore” to show the result of practicing something steady.'
  };
  function sentenceRetellPrompt(focus) {
    return SENTENCE_RETELL_ASKS[focus] || ('Use “' + focus + '” to connect two new ideas of your own.');
  }
  function isRecordedListeningTask(lt) {
    if (!lt) return false;
    if (lt.kind === 'read') return isRecordedReadId(lt.id);
    if (lt.kind === 'math') return MATH_MULTISTEP_IDS.indexOf(lt.id) < 0;
    if (lt.kind === 'sentence') return SENTENCE_EVIDENCE_IDS.indexOf(lt.id) < 0;
    return false;
  }
  function listeningQuestionScripts(listeningId) {
    var result = [];
    function add(text) {
      var clean = String(text || '').trim();
      if (!clean) return;
      if (!/[.?!][”"']?$/.test(clean)) clean += '.';
      result = result.concat(sentencesIn(clean));
    }
    var listenList = [];
    if (listeningId === 'all') {
      listenList = LISTENING_TASKS.filter(isRecordedListeningTask);
    } else if (isMultiPassageBundle(listeningId)) {
      listenList = listeningIds(listeningId).map(listeningTask).filter(isRecordedListeningTask);
    } else {
      var singleLt = listeningTask(listeningId);
      if (isRecordedListeningTask(singleLt)) listenList = [singleLt];
    }
    listenList.forEach(function (lt) {
      if (lt.kind === 'read') {
        add('Tell it in your own words.');
        add('Try another sentence.');
        lt.data.questions.forEach(function (q) { add(q[1]); add(q[2]); add(q[3]); });
        add(lt.data.retell);
      } else if (lt.kind === 'sentence') {
        var sd = lt.data;
        add(sd[2]); add(sd[3]); add(sd[4]); add(sd[5]); add('Read the choices again.'); add(sd[6]);
        add(sentenceRetellPrompt(sd[1]));
      } else if (lt.kind === 'math') {
        var md = lt.data, mk = md[1], ma = md[2], mop = md[3], mb = md[4], mu = md[5];
        var mt = mop === '×' ? ma * mb : mop === '+' ? ma + mb : ma - mb;
        add('Which calculation finds the missing amount?');
        add(md[8]);
        if (mk === 'equal_groups') {
          add('Draw one group with ' + mb + ' ' + mu + '. How many times do you need that group?');
        } else {
          add('Are there equal groups? ' + md[8] + ' Try a different calculation.');
          add(md[8] + (mop === '+' ? ' The result must be more than ' : ' The missing amount is less than ') + ma + '.');
        }
        add(md[9]);
        add('Check the number again.');
        add('Enter a whole number.');
        add('Point to the missing part on the bars. Explain what ' + mt + ' ' + mu + ' means in this story.');
      }
    });
    return Array.from(new Set(result));
  }
  function questionScripts(soundBook,study,listeningId,directionsOnly) {
    var result=directionsOnly ? [] : RETELL_CUES.slice();
    function add(text) {
      var clean = String(text || '').trim();
      if (!clean) return;
      if (!/[.?!][”"']?$/.test(clean)) clean += '.';
      result=result.concat(sentencesIn(clean));
    }
    if (!directionsOnly) RECORDED_BOOK_IDS.forEach(function (id) {
      if (TRAIL_BOOKS[id]) TRAIL_BOOKS[id].forEach(function (p) { [p.ask,p.hint,p.why,p.event].forEach(add); });
    });
    soundBookIds(soundBook).forEach(function (id) {
      var book=SOUND_STORIES[id];
      [SOUND_MODELS[id],book.choice,book.ask,book.clue,book.why,book.retell].concat(book.answers).forEach(add);
      book.pages.concat(book.endings).forEach(function (p) { add(p.need); });
      book.endings.forEach(function (p) { add(p.label+'.'); });
    });
    (study==='all'?Object.keys(LISTEN_MATCHES):[study]).forEach(function (id) {
      if (!LISTEN_MATCHES[id]) return;
      add(LISTEN_MATCHES[id].ask);
      if (PHONICS_STUDIES[id].rhyme) PHONICS_STUDIES[id].groups.forEach(function (g) {
        g[2].split(' ').forEach(function (word) { add(rhymeDirection(word)); });
      });
    });
    if (soundBookIds(soundBook).length) {
      add('Try again.');
      add('Look at the pictures and remember what happened.');
      add('Read each sentence again. Which one helps answer the question?');
      SOUND_TASK_PROMPTS.forEach(add);
    }
    if (listeningId) result = result.concat(listeningQuestionScripts(listeningId));
    return Array.from(new Set(result));
  }

  function momentScripts(soundBook) {
    var result = [];
    function add(text) {
      var clean = String(text || '').trim();
      if (!clean) return;
      if (!/[.?!][”"']?$/.test(clean)) clean += '.';
      result = result.concat(sentencesIn(clean));
    }
    RECORDED_BOOK_IDS.forEach(function (id) {
      var m = STORY_MOMENTS[id];
      if (!m) return;
      add(m.predict); add(m.ask);
      m.answers.forEach(add);
      add(m.hint); add(m.why); add(m.tryIt);
    });
    add('Think about the problem at the start.');
    add('That comes later. Find the picture from before we helped.');
    add('That is the ending. Which action helped solve the problem?');
    add('You found the middle. Look for the ending.');
    add('Tell the story in your own words. Use first, next and last.');
    RECORDED_BOOK_IDS.forEach(function (id) {
      if (!TRAIL_BOOKS[id]) return;
      var firstEvent = TRAIL_BOOKS[id][0].event;
      add('First, ' + firstEvent.charAt(0).toLowerCase() + firstEvent.slice(1) + ' Now find the next event.');
    });
    var books = soundBookIds(soundBook);
    if (books.length) {
      add('Which ending would you choose now? Use a detail from the story to explain why.');
      add('Read it again. What problem did you solve?');
      add('Explain why the new object helped.');
      add('Tell someone how your story ended.');
      add('That happens later. Listen to another picture and try again.');
      books.forEach(function (id) {
        var story = SOUND_STORIES[id];
        story.pages.concat(story.endings).forEach(function (p) {
          add('Find the picture where you hear “' + storyChallenge(p.pair).to + '”.');
        });
      });
    }
    return Array.from(new Set(result));
  }
  function narrationScripts() {
    var scripts = {
      books: bookSentences('all'),
      readback: readBackLines(Object.keys(TRAIL_LINES).concat(Object.keys(VOCAB_BY_WORD))),
      questions: questionScripts('all','all',''),
      listeningQuestions: listeningQuestionScripts('all'),
      moments: momentScripts('all'),
      harbor: harborScripts(),
      worlds: worldScripts()
    };
    VILLAGE_VOICES.forEach(function (id) { scripts[id] = villageScripts(id); });
    return scripts;
  }

  // Use the spoken action in a sound story as the cue. A visual change
  // (shell to bell) and its consequence (ringing) occur in different lines.
  // A later sentence starts at the completed pose even when read on its own.
  function storyActions(part) {
    var verbs={cup:['filled'],cat:['asleep'],bat:['up'],pig:['up'],bell:['rang'],
      train:['rolled','got'],track:['turned'],snail:['slid'],stag:['bent'],
      cab:['drove'],sail:['filled','went'],cub:['waved'],pug:['wagged'],
      tent:['hopped'],lamp:['lit','heard'],nest:['opened'],pond:['jumped'],
      boots:['marched'],bells:['rang'],ducks:['walked'],dogs:['wagged'],
      seal:['put'],sheep:['tossed','sent'],goat:['tossed','sent']};
    var actions=verbs[storyChallenge(part.pair).to];
    if (!actions) return [];
    var index=0;
    return sentencesIn(part.end).map(function (line) {
      var word=index<actions.length?line.toLowerCase().match(/[a-z'-]+/g).indexOf(actions[index]):-1;
      var phase=index;
      if (word>=0) index++;
      return {phase:phase,at:word};
    });
  }

  function storyTokens(id) {
    var words = [];
    TRAIL_BOOKS[id].forEach(function (page) {
      page.lines.forEach(function (line) { words = words.concat(line.toLowerCase().match(/[a-z'-]+/g)); });
    });
    return words;
  }

  // A setting changes the story, never the lesson RNG, route or answer key.
  // Keep this inside storyTrailModule so the same worlds travel in one file.
  var TRAIL_WORLDS = {
    beach: {
      label: 'Beach', place: 'the beach', title: 'The wobbly kite', guide: 'Dot the crab',
      jobs: ['Sandy shore', 'Kite shop', 'Windy dunes'],
      setup: 'Dot the crab has made a kite. Up it goes, then down it spins! Can you help it fly?',
      notice: 'Look at the kite. What might be missing?',
      search: 'Dot finds a loose string where the tail should be.',
      turn: 'A tail could help the kite balance. Dot has two kinds of cloth.',
      question: 'Which tail will you make for Dot?',
      choices: [['bows', 'Tie ribbon bows', 'Knot the ribbons along the string.'],
        ['flags', 'Sew little flags', 'Join the scraps with a stitch.']],
      tryIt: ['Look at the loops on each side of the knot.', 'Look at the points along the string.'],
      evidence: ['The kite tail', 'Pairs of loops', 'Little triangles'],
      clue: ['Two loops make each bow.', 'Each flag has three sides.'],
      effects: ['The row of bows keeps the kite steady.', 'The little flags stretch out behind the kite and steady it.'],
      carry: 'The wind lifts the tail. Dot lets out more string.',
      lastStep: 'A gust blows over the dunes. Will the kite stay up?',
      finale: 'The kite sails over the dunes without a wobble. Dot dances sideways on the sand!',
      retell: 'Why did the kite spin at first? Show or tell how you helped Dot.',
      scenes: ['A red crab holds the string of a striped kite with no tail by the surf.',
        'The crab tries a new kite tail on the beach.', 'The kite rises above the dunes.', 'The crab flies the kite high above a beach full of kites.']
    },
    ocean: {
      label: 'Ocean', place: 'the ocean', title: 'The reef reunion', guide: 'Nori the turtle',
      jobs: ['Kelp forest', 'Coral arch', 'Turtle cove'],
      setup: 'Nori the sea turtle is meeting friends at the reef. A swirl of sand has hidden the path. Can you find a way through?',
      notice: 'Where could a small turtle slip through the kelp?',
      search: 'Nori spots a coral arch. Something moves on the other side.',
      turn: 'Two trails lead through the arch. Both point toward the cove.',
      question: 'Which trail will you follow?',
      choices: [['bubbles', 'Follow the bubbles', 'Swim up along the bright trail.'],
        ['fish', 'Follow the fish', 'Swim beside the little school.']],
      tryIt: ['Watch what floats up from the arch.', 'Watch what moves past the coral.'],
      evidence: ['The trail', 'Shiny circles', 'Striped tails'],
      clue: ['The bubbles look like shiny circles.', 'The little fish have striped tails.'],
      effects: ['The bubbles lead Nori up through a gap in the coral.', 'The striped fish lead Nori around the coral.'],
      carry: 'A pair of flippers waves from the far side of the arch.',
      lastStep: 'Nori swims closer. More flippers wave back!',
      finale: 'Nori and the other turtles glide into the sunny cove together.',
      retell: 'What hid the path? Which clue helped Nori find the other turtles?',
      scenes: ['A small green sea turtle swims past tall kelp and fan coral.',
        'The turtle reaches a coral arch.', 'Another turtle peeks out beyond the arch.', 'Three turtles swim together in the sunlit cove.']
    },
    space: {
      label: 'Space', place: 'outer space', title: 'A light for Luma', guide: 'Orbit the rover',
      jobs: ['Moon ridge', 'Signal tower', 'Landing pad'],
      setup: 'Luma is ready to land on the moon. From space, every crater looks the same. Can you help Orbit guide the ship home?',
      notice: 'Which part of the rover could send a signal?',
      search: 'Orbit points its antenna at the ship. The pad is still dark.',
      turn: 'Orbit can send a bright shape above the landing pad.',
      question: 'Which signal will you send to Luma?',
      choices: [['star', 'Send a star', 'Light up the star lamp.'],
        ['rings', 'Send rings', 'Turn on the round lights.']],
      tryIt: ['Look at the edges of the light.', 'Look at the shape around the antenna.'],
      evidence: ['The signal', 'Five bright points', 'Circles inside circles'],
      clue: ['Five points shine above Orbit.', 'A small ring glows inside a bigger ring.'],
      effects: ['Luma steers toward the five points of light.', 'Luma steers toward the glowing rings.'],
      carry: 'Luma turns toward the pad and slows down.',
      lastStep: 'Moon dust swirls under the ship.',
      finale: 'The ship touches down beside Orbit. A tiny flag pops up. Welcome home, Luma!',
      retell: 'Why was the pad hard to find? Draw or describe the signal that helped the ship land.',
      scenes: ['A wheeled rover waits on a cratered moon. A tiny ship passes a ringed planet.',
        'The rover aims its antenna up from the moon.', 'The ship turns toward the landing pad.', 'The ship rests on the pad beside the rover and a flag.']
    },
    cave: {
      label: 'Cave', place: 'the cave', title: 'The crystal song', guide: 'Echo the bat',
      jobs: ['Cave mouth', 'Crystal hall', 'Music pool'],
      setup: 'Plink, plonk, plink! Echo the bat hears a tune deep in a cave. Come spelunking and find out what makes the music.',
      notice: 'Which way could the sound be coming from?',
      search: 'Echo flies deeper. The tune grows louder near a fork.',
      turn: 'One tunnel sparkles. A stream flows through the other. The tune echoes in both.',
      question: 'Which tunnel will you explore with Echo?',
      choices: [['crystals', 'Take the crystal tunnel', 'Fly past the purple crystals.'],
        ['stream', 'Trace the stream', 'Follow the blue water.']],
      tryIt: ['Look at the tips of the purple crystals.', 'Look at the bends in the blue stream.'],
      evidence: ['The passage', 'Pointed peaks', 'A winding ribbon'],
      clue: ['The crystals stick up like pointed peaks.', 'The stream curves like a ribbon.'],
      effects: ['Past the crystals, Echo finds a quiet pool.', 'The winding stream leads Echo to a quiet pool.'],
      carry: 'A drop hangs from the cave roof. Echo waits.',
      lastStep: 'A drop falls. A ring spreads across the pool. Plink!',
      finale: 'Drops of water play the tune as they hit the pool. Echo flaps along to the beat!',
      retell: 'What made the music? Tap the beat or tell how you found out.',
      scenes: ['A little bat flies under a rocky arch at the mouth of a cave.',
        'The bat explores a tunnel deep underground.', 'A drop hangs over a still pool.', 'Drops fall from the roof into the pool and make ripples beside the bat.']
    },
    dino: {
      label: 'Dinosaurs', place: 'Dino Valley', title: 'The shrinking tracks', guide: 'Moss the dinosaur',
      jobs: ['Fern bank', 'Muddy bend', 'Lake shore'],
      setup: 'Moss the dinosaur finds huge tracks in the mud. Then the tracks get tiny. Did a dinosaur shrink?',
      notice: 'How are the big prints and the little prints different?',
      search: 'Moss clears away a fern. Two sets of prints cross in the mud.',
      turn: 'One trail curves around a rock. The other goes under a low branch.',
      question: 'Which tracks will you follow with Moss?',
      choices: [['big', 'Follow the big prints', 'Walk around the rock.'],
        ['small', 'Follow the tiny prints', 'Duck under the branch.']],
      tryIt: ['Trace the edge of one big print.', 'Count the toes on a tiny print.'],
      evidence: ['The footprints', 'Round edges', 'Three long toes'],
      clue: ['The big prints are round like bowls.', 'Each tiny print has three long toes.'],
      effects: ['The round prints lead Moss to a wide lake.', 'The tiny toes point to a path down to the lake.'],
      carry: 'Reeds hide the edge of the lake. Moss hears a splash.',
      lastStep: 'Two heads pop up. One is high above the reeds!',
      finale: 'A big dinosaur and a little one step out side by side. Two sets of feet made the tracks. Nobody shrank!',
      retell: 'Why did the tracks seem to shrink? Show the two walks with your hands.',
      scenes: ['A green dinosaur with three horns studies big and small tracks by a fern.',
        'A trail of footprints curves through the valley.', 'Tall reeds grow by a lake.', 'A long neck rises above a much smaller dinosaur at the lake.']
    },
    forest: {
      label: 'Rainforest', place: 'the rainforest', title: 'The hidden drummer', guide: 'Sunny the toucan',
      jobs: ['Tree tops', 'Vine bridge', 'Hollow tree'],
      setup: 'Tap, tap, tap! Sunny the toucan feels a branch shake. Who is drumming in the rainforest?',
      notice: 'What else might move when the branch shakes?',
      search: 'Sunny spots a shaking vine and a row of bouncing leaves.',
      turn: 'Each time the tapping stops, the vine and leaves are still.',
      question: 'Where will you look for the drummer?',
      choices: [['vine', 'Swing on the vine', 'Follow the vine around the tree.'],
        ['leaves', 'Hop along the leaves', 'Follow the leaves up the branch.']],
      tryIt: ['Trace the shape of the hanging vine.', 'Check the edges of the bouncing leaves.'],
      evidence: ['Moving plants', 'A curly loop', 'Pointed tips'],
      clue: ['The vine curls into a loop.', 'Each leaf ends in a sharp point.'],
      effects: ['The loop swings Sunny toward a hollow tree.', 'The leaves bounce all the way to a hollow tree.'],
      carry: 'Tap, tap! The hollow tree shakes.',
      lastStep: 'A red crest peeks around the trunk.',
      finale: 'A woodpecker drums on the tree with its beak! Sunny taps back. Now two drummers play together.',
      retell: 'How did Sunny find the drummer? Show the branch moving or tap out the beat.',
      scenes: ['A toucan with a bright striped bill perches near a vine in a green forest.',
        'The toucan follows the shaking plants.', 'A round hole opens in a tall tree.', 'A woodpecker with a red crest taps the tree beside the toucan.']
    },
    arctic: {
      label: 'Arctic', place: 'the Arctic', title: 'The lights below', guide: 'Frost the fox',
      jobs: ['Snow bank', 'Ice arch', 'Still bay'],
      setup: 'Frost the fox spots a green glow in the dark water. Is there a light under the sea?',
      notice: 'Where else could the green light be coming from?',
      search: 'Frost looks up. Clouds hide most of the sky.',
      turn: 'Two gaps open in the clouds. The light shines through both.',
      question: 'Where will you watch the sky with Frost?',
      choices: [['arch', 'Peek through the arch', 'Look through a window in the ice.'],
        ['ridge', 'Climb the ridge', 'Look over the snowy peaks.']],
      tryIt: ['Trace the top of the ice window.', 'Trace the top of the ridge.'],
      evidence: ['The skyline', 'One smooth curve', 'A zigzag line'],
      clue: ['The arch makes one smooth curve.', 'The snowy peaks make a zigzag line.'],
      effects: ['Frost sees green light dance through the arch.', 'Frost sees green light dance over the peaks.'],
      carry: 'The clouds drift away. Green ribbons stretch across the sky and the water.',
      lastStep: 'A breeze ruffles the water. Only the lower lights wobble.',
      finale: 'The northern lights dance in the sky. The sea reflects them like a mirror. Frost waves at a fox in the water!',
      retell: 'Why did Frost see two sets of lights? Show how a mirror works with your hands.',
      scenes: ['A white fox watches a ribbon of green light in the water below snowy mountains.',
        'The fox looks up at a gap in the clouds.', 'Green ribbons cross the sky above the bay.', 'The northern lights and the white fox both appear again in the water.']
    },
    castle: {
      label: 'Castle', place: 'the castle', title: 'A giant at the party', guide: 'Ruby the dragon',
      jobs: ['Castle gate', 'Party hall', 'Lantern tower'],
      setup: 'Ruby the dragon sees a giant shadow on the castle wall. Who came early to the party?',
      notice: 'Which parts of the shadow might help you guess?',
      search: 'Near the wall, Ruby finds crumbs and a loose ribbon.',
      turn: 'A cake is missing a bite. A gift is missing its bow.',
      question: 'Which clue will you follow with Ruby?',
      choices: [['crumbs', 'Follow the crumbs', 'Look beside the cake.'],
        ['bow', 'Follow the ribbon', 'Look behind the gift.']],
      tryIt: ['Check the shapes on the floor near the cake.', 'Follow the ribbon from the gift.'],
      evidence: ['The trail', 'A row of dots', 'A row of loops'],
      clue: ['The crumbs make a row of dots.', 'The ribbon makes a row of loops.'],
      effects: ['The last crumb sits by a bright lantern.', 'The last loop curls around a bright lantern.'],
      carry: 'The shadow waves. Ruby hears a tiny squeak near the lantern.',
      lastStep: 'Something steps away from the light. The shadow gets smaller.',
      finale: 'A little mouse steps out with a gift! The lantern made a giant shadow. Ruby welcomes the first guest.',
      retell: 'Who made the giant shadow? Which clue helped you guess?',
      scenes: ['A red dragon looks at a huge shadow with round ears on a castle wall.',
        'The dragon searches the party hall.', 'A lantern shines toward the wall.', 'A small mouse with a gift stands between the lantern and a much larger shadow.']
    }
  };
  function trailWorld(id) {
    return typeof id === 'string' && Object.prototype.hasOwnProperty.call(TRAIL_WORLDS, id) ? TRAIL_WORLDS[id] : null;
  }
  function worldPlan(vid, number, custom) {
    var id = custom.world, world = trailWorld(id);
    var authored = !!(custom.setup || custom.question || custom.options || custom.finale);
    var options = world.choices.map(function (option, i) {
      var edit = custom.options && custom.options[i] || {};
      var effect = edit.effect || (edit.label ? 'We chose “' + edit.label + '.”' : world.effects[i]);
      return { id: id + '-' + option[0], label: edit.label || option[1], detail: edit.label ? '' : option[2],
        effect: effect, endingEcho: effect, stop3Echo: effect, journalTag: edit.label || option[1], custom: authored };
    });
    return { world: id, visitorId: vid, episode: number, title: world.title, jobs: world.jobs.slice(),
      setup: custom.setup || world.setup, question: custom.question || world.question, options: options,
      finale: custom.finale || world.finale, retell: custom.retell || world.retell, custom: authored };
  }
  function worldLine(plan, stop, n, count, choice) {
    var world = trailWorld(plan.world), slot = villageSlot(plan, choice);
    if (plan.custom) return stop === 0 ? plan.setup : stop === 1 && choice ? (n ? choice.effect : choice.label) : plan.finale;
    if (stop === 0) return n >= count ? world.turn : n ? world.search : world.notice;
    if (stop === 1 && slot >= 0) return n >= count ? choice.effect : n ? world.clue[slot] : world.tryIt[slot];
    return n >= count ? plan.finale : n && n === count - 1 ? world.lastStep : world.carry;
  }
  // Only change fixed directions. Preserve the spelling, punctuation and
  // meaning of lesson words, passages, math problems and quoted examples.
  function trailPrompt(trial, worldId) {
    var prompt = trial.prompt || '';
    if (!trailWorld(worldId) || trial.village || trial.harborLabel || trial.harborMeaning || trial.fraction) return prompt;
    switch (trial.activity) {
      case 'decoding':
        return prompt.replace(/(which |matching |tap the )(stone|apple|plank|blossom)\b(?= do you get\?|[.?]$)/i,'$1word');
      case 'plank_build': return prompt.replace(/^Lay the planks in order:/, 'Build the word in order.');
      case 'sound_sort': return prompt.replace(/into the matching crate bin\.$/,'by its sound.');
      case 'blending': return prompt.replace(/matching word car\.$/,'matching word.');
      case 'missing_letter':
        return prompt.replace(/^(Light the lantern|Shine the beacon): /,'Complete the word. Clue — ')
          .replace(/^Complete the (beacon )?sign\. /,'Complete the word. ')
          .replace(/^Listen and choose the missing letters to (shine the beacon|light the lantern) /,'Listen and choose the missing letters ')
          .replace(/ to shine the beacon\?$/,'?');
      case 'star_spell': return prompt.replace('spot the true star spelling to shine the beacon.','choose the correct spelling.')
        .replace(/^Spot the true star spelling to shine the beacon\.$/,'Choose the correct spelling.')
        .replace(/^Spot the true star spelling: /,'Choose the correct spelling. Clue — ');
      case 'pattern_match': return prompt.replace(/^Which meadow blossom /,'Which word ');
      case 'vocab_build': return prompt.replace(/^Build the word plank by plank for:/,'Build the word that means');
      case 'vocab_meaning': return prompt.replace(/^(Harvest the meaning|Gather the meaning blossom) for /,'Choose the meaning of ');
      case 'vocab_word': return prompt.replace(/^Which rail car /,'Which word ');
      case 'vocab_context': return prompt.replace(/^Which meadow blossom word /,'Which word ');
      case 'vocab_blank': return prompt.replace(/^Which word fits the (signpost|lighthouse) blank/,'Which word fits the blank');
      case 'math_missing': return prompt.replace(/^Shine the beacon: what number fits /,'What number fits ');
      case 'math_family': return prompt.replace(/^Which blossom /,'Which equation ');
      case 'math_rehearsal':
        return prompt.replace(/^(Tap the stone|Tap the plank|Pick the harvest apple|Pick the meadow blossom) that /,'Choose the answer that ')
          .replace(/^Which rail car /,'Which expression ').replace(/^Light the (lantern|beacon): /,'')
          .replace(/^Sort crate "(.*)" into the matching bin\.$/,/^a-/.test(trial.target) ?
            'Choose the group for the first number in $1.' : 'Which group does the answer to $1 belong in?');
      default: return prompt;
    }
  }
  // Crop the very same illustration, so the spoken clues and the details
  // remain in agreement at high zoom. Coordinates use the 800 by 254 view.
  var WORLD_DETAILS = {
    beach:[
      ['Dot',97,118,256,'Dot has two big claws. Which one holds the string?','On the right side of the picture, a thin string comes out of a red claw.'],
      ['Kite',225,15,348,'Two sticks cross in the kite. Trace the string down to Dot.','The string curves down and left from the red and yellow kite to a claw.'],
      ['On the sand',498,152,202,'A shell lies beside a sea star. Which one has five points?','The shell is round on top, and the orange sea star has five long points.']
    ],
    ocean:[
      ['Nori',36,62,334,'Nori has a hard shell and long flippers. Which way is Nori swimming?','The green turtle faces right, with its flippers stretched out under its shell.'],
      ['Bubbles',196,68,176,'Two bubbles float near the turtle. Which one is higher?','The small bubble floats above the big bubble beside the nose of the turtle.'],
      ['Coral',548,104,252,'Pink coral grows in branches. What does it remind you of?','Curved pink branches spread out like fingers on a hand.']
    ],
    space:[
      ['Orbit',53,64,350,'Orbit has wheels and an antenna. What might each part do?','Three wheels touch the ground and a small dish points up at the sky.'],
      ['Planet',0,17,288,'A bright ring wraps around the planet. Can you trace its curve?','The ring makes a long oval that tilts up to the right.'],
      ['Luma',570,0,196,'A flame glows behind the ship. Which way does the nose point?','The red tip points up and right, away from the yellow flame.']
    ],
    cave:[
      ['Echo',65,55,312,'Echo spreads two wings. What shape can you trace along the edges?','The purple wings curve up and down in a row of little arches.'],
      ['Opening',377,50,280,'Light shines through the opening. What can you see outside the cave?','The round sun peeks over green mountain peaks.'],
      ['Crystals',0,78,346,'Blue crystals rise from the floor. Can you find the tallest one?','The middle crystal is taller than the ones on either side.']
    ],
    dino:[
      ['Moss',56,41,300,'Moss has a crown of horns. How many can you find?','Two long horns point up. A short horn sticks up from the nose.'],
      ['Tracks',313,74,350,'Look at the marks in the mud. Which are smaller?','The prints with long toes are smaller than the round prints.'],
      ['Volcano',426,0,301,'What floats above the flat top of the volcano?','A little cloud of steam curls up into the sky.']
    ],
    forest:[
      ['Sunny',57,27,299,'Follow the stripes across the bill. What color is the tip?','The bill ends in a dark tip beyond the bright stripes.'],
      ['Vine',332,0,259,'What shape does the vine make as it hangs from the tree?','The vine curls around to make an open loop.'],
      ['Butterfly',526,69,239,'A blue butterfly rests by the tree. Look at its wings.','One big wing and one small wing spread out on each side.']
    ],
    arctic:[
      ['Frost',65,34,278,'Look for dark tips on the white fox. Where are they?','Both pointed ears have dark tips.'],
      ['Peaks',347,0,317,'How many high points can you trace along the snowy ridge?','Three peaks rise above the water. The middle peak is highest.'],
      ['Glow',377,136,324,'Follow the green light from side to side. Where does it bend?','A green ribbon dips down in the middle of the dark water.']
    ],
    castle:[
      ['Ruby',57,35,312,'Find the little wing on the back of the dragon. What shape does it make?','The golden wing spreads out like a fan.'],
      ['Shadow',413,35,299,'Look along the top of the shadow. What sticks out?','Two round ears rise above a round head.'],
      ['Tower',0,0,230,'Look at the very top of the tower. What moves in the wind?','A red flag flies from the point of the roof.']
    ]
  };
  // Use the same invitation on the choice board, in the narrated browser
  // and in the teacher preview. These are story hooks, never lesson text.
  var WORLD_INVITATIONS = {
    village: 'Meet a neighbor and help with a job near the cottage.',
    beach: 'Dot the crab has a wobbly kite. Can you help it fly?',
    ocean: 'Swim with Nori the turtle to find friends beyond the reef.',
    space: 'Help Orbit the rover guide a spaceship to the moon.',
    cave: 'Explore a cave with Echo the bat and discover a mysterious tune.',
    dino: 'Follow dinosaur tracks with Moss. Why do the prints get smaller?',
    forest: 'Help Sunny the toucan find a hidden drummer in the trees.',
    arctic: 'Find out why Frost the fox sees green lights in the water.',
    castle: 'Join Ruby the dragon to find out who cast a giant shadow.'
  };
  function storySettings() {
    return Object.keys(WORLD_INVITATIONS).map(function (id) {
      var world = trailWorld(id);
      return {id:id, label:world ? world.label : 'Village', invitation:WORLD_INVITATIONS[id]};
    });
  }
  function worldScripts(onlySetting) {
    if (typeof onlySetting !== 'string') onlySetting = '';
    var lines = new Set();
    function add(text) { harborSentences(text).forEach(function (line) { lines.add(line); }); }
    ['What do you think you will notice?', 'Which clue did you find?', 'One more look at a question from the trail.'].forEach(add);
    Object.keys(TRAIL_WORLDS).forEach(function (id) {
      if (onlySetting && onlySetting !== id) return;
      var world = TRAIL_WORLDS[id];
      [world.setup, world.notice, world.search, world.turn, world.question, world.carry,
        world.lastStep, world.finale, world.retell].forEach(add);
      world.choices.forEach(function (choice) { add(choice[1] + '.'); add(choice[2]); });
      world.tryIt.concat(world.clue,world.effects).forEach(add);
      add(world.evidence.slice(1).join('. ') + '.');
      WORLD_DETAILS[id].forEach(function (part) { add(part[4]); add(part[5]); });
      world.scenes.forEach(add);
      var studio=WORLD_STUDIOS[id];
      add(studio.task); add(studio.example); add(studio.items.join('. ')+'.');
      add(studio.action+'.');
    });
    storySettings().forEach(function (setting) {
      if (!onlySetting || setting.id === onlySetting) { add(setting.label+'.'); add(setting.invitation); }
    });
    return Array.from(lines);
  }
  function normalizeAdventure(value) {
    var raw = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    var result = {}, limits = { goal: 140, setup: 180, question: 120, finale: 160, retell: 140 };
    Object.keys(limits).forEach(function (field) {
      var text = typeof raw[field] === 'string' && cleanStr(raw[field], limits[field]);
      if (text) result[field] = text;
    });
    if (trailWorld(raw.world)) result.world = raw.world;
    if (raw.routePolicy === 'choice' || raw.routePolicy === 'fixed') result.routePolicy = raw.routePolicy;
    if (raw.style === 'field' || raw.style === 'classic') result.style = raw.style;
    if (Array.isArray(raw.options)) {
      var options = [0, 1].map(function (i) {
        var v = raw.options[i] || {}, o = {};
        if (typeof v.label === 'string' && v.label.trim()) o.label = cleanStr(v.label, 42);
        if (typeof v.effect === 'string' && v.effect.trim()) o.effect = cleanStr(v.effect, 150);
        return o;
      });
      if (options.some(function (opt) { return opt.label || opt.effect; })) result.options = options;
    }
    if (raw.support && typeof raw.support === 'object') {
      var support = {};
      ['largePrint', 'calm', 'reducedMotion', 'readAloud', 'wideSpacing'].forEach(function (key) {
        if (raw.support[key] === true) support[key] = true;
      });
      if (Object.keys(support).length) result.support = support;
    }
    return result;
  }
  function lessonSupport(config, defaults) {
    var s = normalizeAdventure(config && config.adventure).support;
    if (!s) return sanitizeDefaultUdl(defaults);
    var out = Object.assign({}, defaults, s);
    if (s.wideSpacing) out.textSpacing = true;
    return sanitizeDefaultUdl(out);
  }

  function storyChoice(id) {
    return VILLAGE_VISITORS.some(function (visitor) { return visitor.id === id; }) ? id : '';
  }

  var VISITOR_RETURN_TITLES = {
    oren: ['The oat-scone market', 'Festival hearth bread'],
    mina: ['The drifting bell buoy', 'Harbor lantern parade'],
    bram: ['The garden sundial', 'Festival midnight chime'],
    tessa: ['The river reed notebook', 'The glowing conservatory'],
    linden: ['The wandering swarm', 'Honeycomb lantern fair'],
    cora: ['The harbor foghorn', 'Constellation signal night']
  };

  var VISITOR_KEEPSAKE_NOTES = {
    oren: [
      { itemId: 'copper-kettle', line: 'Oren smiles at the Copper Tea Kettle singing by the hearth.' },
      { itemId: 'tea-set', line: 'Oren admires your Painted Tea Set — perfect for warm oat scones.' },
      { itemId: 'honey-pot', line: 'Oren grins at your Clover Honey Pot \u2014 the sweetest pairing for warm scones.' }
    ],
    mina: [
      { itemId: 'porch-lantern', line: 'Mina spots your Harbor Porch Lantern shining like a pier beacon.' },
      { itemId: 'star-map', line: 'Mina traces the harbor ferry channel on your Star Map.' },
      { itemId: 'bridge-bell', line: 'Mina taps your Timber Bridge Brass Bell and smiles at its clear harbor ring.' },
      { itemId: 'star-spyglass', line: 'Mina traces the headland cove on your Lighthouse Star Chart.' }
    ],
    bram: [
      { itemId: 'brass-telescope', line: 'Bram nods proudly at the Harbor Brass Telescope up in the loft.' },
      { itemId: 'drafting-compass', line: 'Bram approves of your Navigator Chart Set on the drafting table.' },
      { itemId: 'mill-clock', line: 'Bram listens happily to the steady cedar tick of your Millwheel Wall Clock.' },
      { itemId: 'beacon-prism', line: 'Bram admires how cleanly your Starlight Beacon Prism catches the light.' }
    ],
    tessa: [
      { itemId: 'moss-terrarium', line: 'Tessa leans in to admire the ferns inside your Moss Terrarium.' },
      { itemId: 'herb-box', line: 'Tessa smiles at the fresh mint sprouting in your Window Herb Box.' },
      { itemId: 'bee-skep', line: 'Tessa whispers happily as meadow bees visit your Woven Meadow Bee Skep.' }
    ],
    linden: [
      { itemId: 'honey-pot', line: 'Linden grins at your Clover Honey Pot \u2014 golden and fresh from the sunny ridge.' },
      { itemId: 'bee-skep', line: 'Linden listens happily to the soft hum around your Woven Meadow Bee Skep.' },
      { itemId: 'herb-box', line: 'Linden admires the blooming mint and thyme in your Window Herb Box \u2014 a favorite for meadow bees!' },
      { itemId: 'sunflower-box', line: 'Linden smiles at your tall Sunflower Planter nodding cheerfully by the porch steps.' }
    ],
    cora: [
      { itemId: 'beacon-prism', line: 'Cora marvels at your Starlight Beacon Prism scattering silver harbor light across the loft.' },
      { itemId: 'star-spyglass', line: 'Cora traces the cliffside cove and beacon bearings on your Lighthouse Star Chart.' },
      { itemId: 'star-map', line: 'Cora points out the northern coastal stars pinned on your Harbor Star Map.' },
      { itemId: 'brass-telescope', line: 'Cora peers through your Harbor Brass Telescope to check the evening tide.' }
    ]
  };

  function getVisitorKeepsakeNote(visitorId, cottageState) {
    var vid = storyChoice(visitorId);
    if (!vid || !cottageState || !cottageState.placed) return '';
    var list = VISITOR_KEEPSAKE_NOTES[vid] || [];
    var placedIds = Object.create(null);
    Object.keys(cottageState.placed).forEach(function (zk) {
      var rec = cottageState.placed[zk];
      if (rec && rec.itemId) placedIds[rec.itemId] = true;
    });
    for (var i = 0; i < list.length; i++) {
      if (placedIds[list[i].itemId]) return list[i].line;
    }
    return '';
  }

  function getVisitorEpisode(visitorId, cottageState) {
    var vid = storyChoice(visitorId) || 'oren';
    var base = TRAIL_STORIES[vid] || TRAIL_STORIES.oren;
    var logs = (cottageState && Array.isArray(cottageState.log)) ? cottageState.log : [];
    var priorVisits = logs.filter(function (e) { return e && e.visitorId === vid; }).length;
    var saved = cottageState && cottageState.neighbors && cottageState.neighbors[vid];
    if (saved) priorVisits = Math.max(priorVisits, trailCount(saved.visits, 99999));
    // The route preview, lesson sheets and journal should tell the same
    // story as the current mission, including on the second and third visit.
    var n = Math.min(3, priorVisits + 1);
    var chapter = (vid === 'mina' ? MINA_VOYAGES : VILLAGE_CHAPTERS[vid])[n - 1];
    return { episode:n, count:priorVisits, title:n > 1 ? VISITOR_RETURN_TITLES[vid][n - 2] : base.title,
      invite:chapter.setup, note:chapter.turn, ending:chapter.finale, isReturnVisit:n > 1, isRegular:priorVisits >= 3 };
  }

  function episodeAt(vid, number) {
    var visitors = Object.create(null);
    visitors[vid] = { visits: Math.max(0, number - 1) };
    return getVisitorEpisode(vid, { neighbors: visitors });
  }
  function trailStory(run) {
    return TRAIL_STORIES[run.visitor && run.visitor.id] || TRAIL_STORIES.oren;
  }

  var MINA_VOYAGES = [
    {
      turn: 'We know where the ferry is. Now the crew needs to find us.',
      setup: 'A low fog hides the pier. A bell rings out on the water. “That’s the last ferry,” says Mina. “Its captain can’t see our light.”',
      question: 'The lamp is still dark. How can we tell the ferry where we are?',
      options: [
        ['Fly the gold pennant', 'Climb the steps to hold it above the fog.', 'A white flag lifts above the ferry roof. The captain saw our gold pennant.'],
        ['Blow the brass whistle', 'Send a long note across the water.', 'Two short toots come back through the fog. The captain heard our whistle.']
      ],
      finale: 'The last lamp shines. The ferry glides up to the pier. A little dog is first down the ramp, tugging a very tired sailor behind it.',
      retell: 'How did you know the captain had found you? What helped the ferry reach the pier?'
    },
    {
      turn: 'The bell rings behind the rocks. The tug crew is waiting for our call.',
      setup: 'Clang, clang. The bell buoy should be out in the channel. Why is it ringing beside the rocks? “Its line came loose,” says Mina.',
      question: 'Mina spots the drifting buoy. How will you call the tug crew over?',
      jobs: ['Locate the drifting bell', 'Call the tug crew', 'Mark the channel'],
      options: [
        ['Wave the gold pennant', 'Mark the spot from the high rail.', 'A white flag waves from the tug. The crew follows the gold pennant straight to the buoy.'],
        ['Sound the brass whistle', 'Give one long blast from the pier.', 'Two short toots answer our whistle. The tug turns toward us and the crew spots the buoy.']
      ],
      finale: 'The tug eases the buoy back to its mark. Mina clips on a new line. Clang! Now the bell rings in the channel, just where the ferry needs it.',
      retell: 'Where was the bell at first? What did you do, and how did the crew put it back?'
    },
    {
      turn: 'The pairs have drifted apart. The lead boat is watching us.',
      setup: 'Lanterns bob all over the bay. The little boats have practiced in pairs, but the wind has scattered them. Mina hands you the signal box.',
      question: 'The lead boat needs a cue. How will you bring the pairs together?',
      jobs: ['Look for the missing pairs', 'Signal the lead boat', 'Light the parade'],
      options: [
        ['Lift the gold pennant', 'Hold the flag high for the lead boat.', 'A white flag rises on the lead boat. The first two boats draw together beneath the pennant.'],
        ['Play the brass whistle', 'Give the lead boat one long note.', 'The lead boat answers the whistle with two toots. Two boats slip into place side by side.']
      ],
      finale: 'One by one, the lanterns glow. The pairs sail past the bell buoy. From the last ferry, a sailor waves and a little dog barks twice.',
      retell: 'How did the boats get back into pairs? Find two things that came back from the earlier adventures.'
    }
  ];

  // A returning neighbor has a new problem. The two slots keep their
  // original IDs for saved links, with the episode identifying the event.
  var VILLAGE_RETURNS = {
    oren: [
      {
        jobs: ['Read the market orders', 'Keep the scones warm', 'Mark the bakery stall'],
        question: 'The first customers arrive in a drizzle. How will you keep the oat scones dry?',
        options: [
          ['Use the jam crate', 'Turn its lid into a roof.', 'Drops patter on the wooden roof. Oren slides a dry tray out underneath.'],
          ['Wrap the basket', 'Tuck the corners of a cloth under the rim.', 'Water runs down the folded cloth. The scones in the middle are still warm.']
        ],
        retell: 'Where did the rain land? Show how your choice protected the scones.'
      },
      {
        jobs: ['Read the festival list', 'Mark the braided loaves', 'Lead the bread cart'],
        question: 'In the dusk all the stalls look alike. How can the bread cart find its way?',
        options: [
          ['Hang purple jar signs', 'Use the shape of a jam jar at each turn.', 'A child spots the last purple jar sign and waves the cart into the square.'],
          ['Mark the path with oats', 'Draw a golden oat stalk on each sign.', 'The driver follows the golden stalks past the fountain to the waiting tables.']
        ],
        retell: 'Draw the sign that guided the cart. Where would you put the next sign?'
      }
    ],
    bram: [
      {
        jobs: ['Check the sundial marks', 'Track the moving shadow', 'Find noon'],
        question: 'Bram blinks and loses the end of the shadow. How will you mark it?',
        options: [
          ['Lay a meadow pebble', 'Set the stone at the tip.', 'The shadow slips past the pebble. Now Bram can see how far it moved.'],
          ['Make a chalk mark', 'Trace the tip with blue chalk.', 'The shadow moves off the blue line. Bram draws the next mark beside it.']
        ],
        retell: 'What stayed still? What moved? Show how you could tell.'
      },
      {
        jobs: ['Check the clock face', 'Arrange the bell notes', 'Start the festival chime'],
        question: 'Two bells are waiting for midnight. How should the tune begin?',
        options: [
          ['Start with the low bell', 'Leave a breath before the higher note.', 'A low note rolls over the meadow. The high bell answers from the tower.'],
          ['Start with the high bell', 'Let the lower note answer.', 'A high note rings out toward the harbor. The low bell answers across the water.']
        ],
        retell: 'Hum or tap the tune for a friend. Which sound came first?'
      }
    ],
    tessa: [
      {
        jobs: ['Check the reed samples', 'Label the riverbank', 'Finish the field guide'],
        question: 'The reeds look alike when pressed flat. How can we remember where they grew?',
        options: [
          ['Tie two colored ribbons', 'Use green for the bank and blue for the water.', 'A blue ribbon peeks out. Tessa opens the guide straight to the reeds from the water.'],
          ['Sketch the river bend', 'Put a dot where you found each reed.', 'Tessa points to the dot beside the bend. It matches the reed on that page.']
        ],
        retell: 'A classmate finds one page. What clue tells them where to look for that reed?'
      },
      {
        jobs: ['Read the bloom chart', 'Mark the glasshouse path', 'Lead the evening tour'],
        question: 'The glasshouse has two doors. How will you help neighbors find the open flowers?',
        options: [
          ['Tie a path of ribbons', 'Hang them along the path to the glass door.', 'The ribbons stir in the breeze. The first visitors follow them to the open door.'],
          ['Post a flower sketch', 'Match the petals to the ones behind the door.', 'A visitor points from the sketch to a silver bloom. Everyone turns toward the right door.']
        ],
        retell: 'How did the first visitor know which door to choose?'
      }
    ],
    linden: [
      {
        jobs: ['Read the meadow map', 'Mark the creek from afar', 'Guide Linden to the skep'],
        question: 'Stay with the group on the path. Which landmark can you point out to Linden?',
        options: [
          ['Point to the clover patch', 'The white flowers grow beside the creek.', 'Linden follows the white patch to the far bank and spots the swarm in a willow.'],
          ['Point to the yellow gate', 'The gate is the color of beeswax.', 'Linden looks beyond the yellow gate and spots the willow where the swarm landed.']
        ],
        retell: 'Imagine Linden cannot see you. How would you describe the landmark?'
      },
      {
        jobs: ['Read the fair map', 'Arrange the lanterns', 'Guide the evening walk'],
        question: 'Two paths cross at the fair. Which lantern pattern will lead people to the meadow?',
        options: [
          ['Choose clover shapes', 'Mark each turn with a three-leaf outline.', 'Three green leaves glow at each turn. Visitors follow the clover lights to the meadow.'],
          ['Choose honeycomb shapes', 'Put a six-sided outline at each turn.', 'Visitors count six sides on the next lantern and take the turn toward the meadow.']
        ],
        retell: 'What pattern should a visitor look for at the next turn?'
      }
    ],
    cora: [
      {
        jobs: ['Read the fog report', 'Test the foghorn', 'Listen for an answer'],
        question: 'Mist wraps around the lighthouse. How will Cora know her two notes reached the ferry?',
        options: [
          ['Watch for three winks', 'Look through a break in the mist.', 'The mist parts. Three quick winks shine from the ferry window.'],
          ['Watch for a moving light', 'Follow the rail from end to end.', 'A sailor walks the length of the deck with a lantern. Cora traces the moving light.']
        ],
        retell: 'Which sound went out? Which light came back?'
      },
      {
        jobs: ['Check the sky chart', 'Aim the prism', 'Send the star signal'],
        question: 'The village is waiting for the first constellation. How will you point it out?',
        options: [
          ['Make three points of light', 'Match the triangle of stars.', 'Three spots of light form a triangle on the wall. The children find the same shape in the sky.'],
          ['Trace a line of light', 'Join the stars in one long sweep.', 'A line of light sweeps along the wall. The children trace the same line between the stars.']
        ],
        retell: 'What pattern helped the children find the stars? Show it with your hands.'
      }
    ]
  };

  // Each visit has a problem, a visible test of the child's choice and a
  // second point of view. The two parallel entries in tryIt, clue, evidence,
  // next and memory always refer to the two saved choice slots, in order.
  // The last question in each role asks the player to apply what they saw.
  var VILLAGE_CHAPTERS = {
    oren: [
      {
        setup: 'Oren counts the names on a picnic cloth. “One more guest! I forgot the baker.” He grins. “That’s me.”',
        notice: 'The hill is turning pink. There is room for one more bundle in the picnic basket.',
        invitation: { phonics:'Find the cards for the bakery labels.', vocab:'Oren opens the recipe book at the picnic list.', math:'Help Oren make a full tray for the picnic.' },
        search: ['Six places on the cloth, six names on the list. Oren counts himself twice and laughs.', 'A basket handle creaks. We can fit one last treat inside.'],
        lastStep: 'Someone passes a plate from hand to hand. It stops in front of the baker.',
        turn: 'Everyone has a place now. What will Oren share?',
        tryIt: ['You slip a little jar between the loaves.', 'You fold a cloth around the warm scones.'],
        watch: 'A corner of the picnic cloth lifts. A little hand reaches under it.',
        clue: ['A thumb comes out purple!', 'A puff of cinnamon escapes.'],
        carry: 'Oren is still handing out plates. Save a place for him on the blanket.',
        finale: 'You pat the last empty spot. Oren puts down his tray and sits beside you just as the first star comes out over the picnic.',
        retell: 'How could you tell what was in the basket before Oren opened it?',
        role: 'Take a picnic plate', view: 'You are the last guest on the hill.',
        evidence: ['What clue did the little hand give you?', 'A purple stain.', 'A smell of cinnamon.'],
        next: ['What will you pass to Oren?', 'A spoon to spread the jam.', 'A warm scone from the cloth.'],
        apply: ['Another guest comes up the hill. How could you include them?', 'Make space and split my share.', 'Pack up the last plate.', 'Make a place for the new guest just as you did for Oren.'],
        memory: ['Oren shows you a purple thumbprint on the picnic cloth. “I kept it!”', 'Oren shakes a few oat crumbs out of the picnic cloth. “Remember our hill?”'],
        art: 'A bakery basket, bread and a picnic blanket on a hill at dusk.'
      },
      {
        setup: 'A raindrop lands on Oren’s nose. Another lands on the price list. “Quick! The oat scones are next.”',
        notice: 'The market awning ends just above the counter. The tray sticks out past the edge.',
        invitation: { phonics:'Rescue the labels before the ink runs.', vocab:'Read the delivery notes that are still dry.', math:'Fill the trays before we cover them.' },
        search: ['One wet dot spreads across the price of a scone.', 'Oren slides the list under the awning. The tray is too wide to follow.'],
        lastStep: 'Oren lifts the corner of the paper. Is there a wet spot?',
        turn: 'Here comes a whole row of drops. We need a cover.',
        tryIt: ['You prop the crate lid up at one end.', 'You tuck the cloth tight under the rim.'],
        watch: 'The rain comes down harder. Oren puts a dry scrap of paper next to a scone.',
        clue: ['A stream runs off the low end of the lid.', 'Beads of water roll over the basket rim.'],
        carry: 'A customer shakes out an umbrella. Slide out a dry scone for the first order.',
        finale: 'Oren holds up the test paper. It is still dry! On the back he writes “Sold out” and props it in the window.',
        role: 'Serve the first customer', view: 'You are behind the market counter.',
        evidence: ['Where did the rain go?', 'Off the sloping wood.', 'Over the folds of cloth.'],
        next: ['How do you get just one scone out?', 'Slide the tray out a little way.', 'Lift one corner of the wrap.'],
        apply: ['Why put paper next to a scone?', 'A wet spot would show a leak.', 'Paper makes the scone warmer.', 'Think about the drops on the price list. A leak leaves a mark.'],
        memory: ['Oren has painted “Market” on the crate lid that kept the rain off.', 'The folded cloth from the rainy market now lines Oren’s bread cart.'],
        art: 'Rain falls past a market awning onto a counter with fresh oat scones.'
      },
      {
        setup: 'A wheel squeaks outside the bakery. Oren has piled the cart so high with festival bread that a driver can hardly see the square.',
        notice: 'Three lanes lead away from the fountain. Every stall has the same striped roof.',
        invitation: { phonics:'Check the labels for the festival bags.', vocab:'Read the orders so each bag reaches the right table.', math:'Pack each tray of ten before the cart leaves.' },
        search: ['From the seat of the cart, the bread hides the sign on the wall.', 'A sparrow lands on a post. “I can see that!” calls the driver.'],
        lastStep: 'The wheel squeaks to a stop. Now everyone is listening for the bread to crackle.',
        turn: 'The driver can see the tops of the posts. Put a clue up high.',
        tryIt: ['You paint a purple jar above each turn.', 'You tie golden oat stalks high on the posts.'],
        watch: 'The wheel squeaks once, twice, then stops at the fountain.',
        clue: ['The driver points up at a purple jar.', 'A golden stalk bends in the breeze.'],
        carry: 'The first row of tables is ready. Leave a sign where the next cart can see it.',
        finale: 'The last braid of bread comes apart in six warm twists. Oren passes one to each neighbor. Then comes a squeak. A second cart brings the soup!',
        role: 'Drive the bread cart', view: 'You are steering past the fountain.',
        evidence: ['What do you see over the loaves?', 'The outline of a jam jar.', 'A bundle of golden stalks.'],
        next: ['Which clue tells you where to turn now?', 'Another purple jar over the lane.', 'More oats tied to a post.'],
        apply: ['The next cart is even taller. Where should its last sign go?', 'High above the tables.', 'Under a wheel.', 'Find a spot you could see over a tall load.'],
        memory: ['A little purple jar is painted on the wheel of the festival cart.', 'Oren has tucked one festival oat stalk into his hat.'],
        art: 'A cart of braided bread stands near a fountain between festival stalls.'
      }
    ],
    bram: [
      {
        setup: 'The clock says six. A flock of birds lifts off the roof right on time. But the village waits and waits for the bell.',
        notice: 'Tick, tick, tick. The hands can move. Bram opens a case full of spare bells.',
        invitation: { phonics:'Find the tower labels with two letters at the end.', vocab:'Read the notes in the book of clock parts.', math:'Read the dial while Bram checks the bells.' },
        search: ['The minute hand moves again, but the hammer strikes empty air.', 'The old bell is down in the workshop. One hook is still free.'],
        lastStep: 'Bram drops his hand. The village holds its breath.',
        turn: 'The clock can tell the time. Now it needs a voice.',
        tryIt: ['Bram hangs three bronze bells in a row.', 'Bram fits one tall brass bell to the frame.'],
        watch: 'The hammer lifts. Even the birds go quiet.',
        clue: ['Three soft notes step up over the roofs.', 'One bright note sails across the bay.'],
        carry: 'The test worked. Help Bram set the first full evening chime.',
        finale: 'A window opens. Someone whistles the tune back. Bram laughs and rings the bell once more, just for them.',
        retell: 'How did you know the clock was working even before the bell rang?',
        role: 'Listen from the rooftops', view: 'You are waiting at an open attic window.',
        evidence: ['What sound reaches you?', 'Three soft notes.', 'One bright note.'],
        next: ['How do you echo that chime?', 'Whistle three steps up.', 'Hold one clear note.'],
        apply: ['The chime stops. What would tell you the clock is still running?', 'The hands keep moving.', 'The case is open.', 'Watch the hands for a minute. Moving hands tell you the clock is still running.'],
        memory: ['Bram taps the three notes from the tower on a garden bench.', 'Bram hums the long harbor note as he opens his watch.'],
        art: 'A tower clock rises above red roofs. A bell frame hangs beside its face.'
      },
      {
        setup: '“This clock has no hands,” says Bram. A thin shadow lies across a stone circle in the garden. “Can we catch it moving?”',
        notice: 'A patch of sun slips between the trees. Look for the tip of the shadow.',
        invitation: { phonics:'Read the last two letters of the words in the garden notebook.', vocab:'Read how the sun can help us tell time.', math:'Read the times Bram wrote down beside the dial.' },
        search: ['“It moved!” says Bram. “Or did I?”', 'A tiny ant walks past the tip. We need something that stays put.'],
        lastStep: 'The tip is almost at twelve. Can you still see the first place?',
        turn: 'Fix the starting place before the sun slips behind a cloud.',
        tryIt: ['You set a flat pebble at the tip of the shadow.', 'You draw a short blue line across the tip.'],
        watch: 'Bram checks his watch. A beetle walks all the way around the dial.',
        clue: ['There is light between the pebble and the shadow.', 'The blue line is in the sun now.'],
        carry: 'Keep the first mark in place. Compare the new shadow with the noon mark.',
        finale: 'The tip reaches twelve on the sundial. Bram sketches the gap in his notebook. “We caught a shadow without even touching it.”',
        role: 'Keep the garden notebook', view: 'You are looking straight down at the sundial.',
        evidence: ['What marks the shadow’s old place?', 'A flat stone.', 'A stroke of blue chalk.'],
        next: ['How will you show the new place too?', 'Add a second pebble.', 'Draw a second line.'],
        apply: ['Why leave the first mark alone?', 'To measure the change.', 'To stop the shadow.', 'You need both places to see how far the shadow moved.'],
        memory: ['The pebble from the sundial holds Bram’s music down in the wind.', 'Bram uses the blue chalk from the sundial to mark a new tune.'],
        art: 'Sunlight crosses a round stone dial. A narrow shadow points toward the hour marks.'
      },
      {
        setup: 'Bram unfolds a music sheet. “The wind took the first two notes!” A big bell and a little bell wait above the festival crowd.',
        notice: 'The big bell makes a low sound. The little one rings high. We get to write the missing pair.',
        invitation: { phonics:'Find the cards that end like bell and clock.', vocab:'Help the singers read Bram’s music notes.', math:'Check the rehearsal times for the singers.' },
        search: ['Two blank spaces stare back from the music sheet.', 'Bram hums the notes both ways. A child in the front row hums along.'],
        lastStep: 'The child in the front row has both hands up, ready to begin.',
        turn: 'Midnight is near. Decide which sound the crowd will hear first.',
        tryIt: ['You write a big bell first, then a little bell.', 'You write a little bell first, then a big bell.'],
        watch: 'Bram lifts both hands. The crowd lifts theirs too.',
        clue: ['Deep, then bright. Hands rise in the air.', 'Bright, then deep. Hands dip toward the ground.'],
        carry: 'The crowd has the first pair. Help everyone repeat it together.',
        finale: 'Two notes roll over the harbor at midnight. Then a hundred voices sing them back. Bram writes “by the whole village” on the sheet.',
        role: 'Lead the festival singers', view: 'You are in the crowd below the bells.',
        evidence: ['Which way does the tune go?', 'From low to high.', 'From high to low.'],
        next: ['Show a friend the tune with your hands.', 'Start low and lift them.', 'Start high and lower them.'],
        apply: ['How can a friend who cannot hear the notes join in?', 'Show the order with two bell pictures.', 'Hide the music sheet.', 'A picture can show the order even when the bells are quiet.'],
        memory: ['Bram remembers the low note you chose to open the festival song.', 'Bram remembers how the festival song began on a high note.'],
        art: 'Festival lights surround two tower bells. The big bell rings low and the little one rings high.'
      }
    ],
    tessa: [
      {
        setup: '“One night,” whispers Tessa. “That’s how long a moonflower stays open.” A row of closed buds nods in the last bit of sunlight.',
        notice: 'By day, every clay pot looks alike. By dark, the garden will be full of visitors.',
        invitation: { phonics:'Read the plant labels before the light fades.', vocab:'Read the field notes for tonight’s visitors.', math:'Measure the samples on Tessa’s garden table.' },
        search: ['One tiny bud is as tight as a fist. Another shows a white seam.', 'A visitor leans in. “How will I know which pot to watch?”'],
        lastStep: 'The smallest visitor curls both hands into a ball.',
        turn: 'Pick a sign visitors can find without touching a bud.',
        tryIt: ['You loop soft green bows around the pots.', 'You draw a crescent moon on each tag.'],
        watch: 'A white tip pushes through. The first visitor pauses at the path.',
        clue: ['A green loop stirs beside the opening flower.', 'A paper moon peeks out under a white petal.'],
        carry: 'More petals are unfolding. Show the visitors where to watch from the path.',
        finale: 'One by one the moonflowers open. The smallest visitor holds both hands like a bud and slowly spreads ten little petals.',
        retell: 'How did a visitor find a moonflower without touching it?',
        role: 'Visit the night garden', view: 'You are the first visitor on the path.',
        evidence: ['What do you spot beside the bloom?', 'A soft green bow.', 'A little paper moon.'],
        next: ['Which pot will you watch next?', 'One with another ribbon.', 'One with another crescent tag.'],
        apply: ['How could you show someone the bloom tomorrow?', 'Draw the open petals tonight.', 'Wait to draw it in the morning.', 'Remember how long the flower stays open.'],
        memory: ['The green ribbon from moonflower night is keeping a place in Tessa’s book.', 'Tessa has saved one little moon tag inside her book.'],
        art: 'Clay pots line a garden path. Pale moonflower buds are opening in the evening light.'
      },
      {
        setup: 'Tessa opens her field guide. Two flat reeds slide out! One grew in water. One grew on the bank. “They look like twins now.”',
        notice: 'Tessa knows where each came from. A reader who was not there will need a clue.',
        invitation: { phonics:'Find the vowel teams in the labels that fell out of the guide.', vocab:'Read the field notes from the river trip.', math:'Measure the samples before they go back in the book.' },
        search: ['The two stems lie side by side. Even the tips look alike.', 'Tessa remembers water around her boots on one side of the bend.'],
        lastStep: 'Tessa puts a sheet of drawing paper in the book before she sends it away.',
        turn: 'The reeds are back on their pages. How will we save their places by the river?',
        tryIt: ['You slip a blue ribbon into the water page and a green one into the bank page.', 'You draw the bend and place a dot where the water reed grew.'],
        watch: 'Tessa shuts the guide and hands it to a reader who has never seen the river.',
        clue: ['A finger finds the blue ribbon first.', 'A finger traces the curve as far as the dot.'],
        carry: 'The reader found the right reed. Add the last field notes before the pages close.',
        finale: 'A new drawing arrives in the mail. It shows one reed on land and one in the river, just as Tessa remembers them.',
        role: 'Borrow the field guide', view: 'You are reading Tessa’s book far from the river.',
        evidence: ['What clue did you use?', 'A blue bookmark.', 'A dot beside a bend.'],
        next: ['How would you show the reed from the bank?', 'Open the green ribbon page.', 'Mark a spot on land on the other page.'],
        apply: ['A third reed arrives with no note. Can you tell where it grew?', 'Ask for its location first.', 'Call it a water reed because it is flat.', 'Both reeds look flat after pressing. You need a record of the place.'],
        memory: ['Tessa opens the reed guide. The blue and green ribbons are still there.', 'Tessa traces the bend in your little river map. “I can find that spot again.”'],
        art: 'An open field guide holds pressed reeds beside a river that curves around a grassy bank.'
      },
      {
        setup: 'Someone taps the glass from inside the conservatory. “Over here!” calls Tessa. The waiting visitors see two doors and two reflections of the moon.',
        notice: 'One room has silver flowers in bloom. The other holds trays of sleeping seeds.',
        invitation: { phonics:'Find the labels for the two glass rooms.', vocab:'Read the guide to the rooms in the conservatory.', math:'Measure the samples for the door signs.' },
        search: ['A visitor waves at the wrong door. Only a reflection waves back.', 'A silver flower opens on one side of the glass. That is where Tessa is.'],
        lastStep: 'A little light is still on in the quiet room. Something is stirring in the soil.',
        turn: 'Tessa can see out. How will the people outside find her room?',
        tryIt: ['You tie ribbons at each turn up to the open door.', 'You sketch a silver flower and post it by the blooming room.'],
        watch: 'A visitor stops between the doors and tilts her head.',
        clue: ['Her eyes follow the ribbons along the path.', 'She counts the petals on the sign and on the flower.'],
        carry: 'Someone has found Tessa. Leave the clue in place for the late arrivals.',
        finale: 'The last visitor comes through the right door. In the quiet seed room next door, one green tip pokes up. Tessa draws it for tomorrow.',
        role: 'Welcome the evening tour', view: 'You are inside the room with the silver flowers.',
        evidence: ['What brought the first visitor to your door?', 'A trail of ribbons.', 'A matching flower drawing.'],
        next: ['A visitor is still at the gate. What will you point out?', 'The first ribbon along the path.', 'The silver petals on the sign.'],
        apply: ['Tomorrow the open room changes. What needs to change too?', 'Move the clue to the new room.', 'Leave the directions as they are.', 'The clue should lead to the room that is open today.'],
        memory: ['Tessa saved a long ribbon from the glasshouse walk for your next tour.', 'The flower sketch from the glasshouse is on the cover of Tessa’s new guide.'],
        art: 'Two tall glass doors reflect the moon. Silver blossoms fill the room on the right.'
      }
    ],
    linden: [
      {
        setup: '“Taste this in winter,” says Linden. “I want you to remember our meadow.” On the table, a row of sealed honey jars catches the sun.',
        notice: 'Each jar looks just like the next one. What could tell the story of this honey?',
        invitation: { phonics:'Read the first two letters on the meadow cards.', vocab:'Read the notes about the bees that made the honey.', math:'Count the labels in equal rows.' },
        search: ['Linden lifts a jar. The sun shines right through it.', '“Will you remember the flowers in January?” asks a neighbor.'],
        lastStep: 'One jar goes onto the highest shelf. There it waits for the first snow.',
        turn: 'There is room around every lid for a tiny piece of the meadow.',
        tryIt: ['You tie a dried clover sprig around each lid.', 'You fit golden cloth stamped with honeycomb over each lid.'],
        watch: 'A neighbor turns a jar in the light. “I know where this came from!”',
        clue: ['Three little leaves brush a sleeve.', 'A pattern of six-sided cells shows on the cloth.'],
        carry: 'The last jar is for winter. Mark it and send the others out to the neighbors.',
        finale: 'Months later a jar opens at breakfast. Snow is falling, but for one spoonful the whole table is back in the clover meadow.',
        retell: 'What part of the meadow did your wrapping help a neighbor remember?',
        role: 'Unwrap the winter jar', view: 'You are opening a gift at the breakfast table.',
        evidence: ['What did you take off the lid?', 'A little dried plant.', 'A piece of stamped cloth.'],
        next: ['What does the wrapping remind you of?', 'The clover that fed the bees.', 'The cells where bees store honey.'],
        apply: ['What can you keep after you finish the honey?', 'The little clue from the lid.', 'A spoonful I already ate.', 'The wrapping can still tell the story of the jar.'],
        memory: ['Linden finds a dried sprig from the winter jar pressed in a card.', 'A square of honeycomb cloth from the winter jar peeks out of Linden’s pocket.'],
        art: 'Sealed jars stand on a wooden table beside a meadow of clover.'
      },
      {
        setup: 'From the path you see a dark bunch in a willow across the creek. It hums. “A swarm,” says Linden. “Stay here with the group. I’ll take a look.”',
        notice: 'There are four willows on the far bank. Linden needs to know which one you mean.',
        invitation: { phonics:'Read the meadow labels from the path.', vocab:'Read the beekeeper’s notes about the swarm.', math:'Count the rows in the hive plan with Linden.' },
        search: ['“The tall one!” someone calls. From across the creek they all look tall.', 'A patch of white and a flash of yellow stand out below the trees.'],
        lastStep: 'The branch lifts a little as the humming grows softer.',
        turn: 'Stay on the path. Find a landmark you can both see.',
        tryIt: ['You point to a white patch of clover across the creek.', 'You point out the yellow gate across the creek.'],
        watch: 'Linden looks along your pointing arm. A branch dips under the humming bunch.',
        clue: ['The branch hangs above the white clover.', 'The branch hangs just beyond the gate.'],
        carry: 'Linden, the beekeeper, tends to the swarm. Watch from the path as the humming moves to a straw hive.',
        finale: 'From the path you can see the empty branch spring up. Linden waves from the far bank. The bees have a new home.',
        role: 'Look through Linden’s field glasses', view: 'You are Linden, the beekeeper, looking across the creek.',
        evidence: ['What landmark did the group show you?', 'A patch of white clover.', 'A yellow gate.'],
        next: ['Which tree do you check with your field glasses?', 'The willow over the clover.', 'The willow just past the gate.'],
        apply: ['Where should the group wait while you work?', 'Together on the path.', 'Under the humming branch.', 'The beekeeper takes care of the swarm. Everyone else stays back on the path.'],
        memory: ['Linden points out the patch of white clover that helped you find the willow.', 'On the map Linden has drawn a yellow gate beside the willow you found.'],
        art: 'The path stays on the near bank. A cluster of bees hangs in a willow across the creek.'
      },
      {
        setup: 'Two lines of lanterns meet at a fork. “I went round twice,” says a child, laughing. “Where is the meadow fair?”',
        notice: 'The paths look the same after dark. One turns back to the village.',
        invitation: { phonics:'Read the two starting sounds on the lantern cards.', vocab:'Read the map notes before the lanterns come on.', math:'Count the lanterns in equal rows.' },
        search: ['A child points to a bent branch. “I passed that branch before.”', 'Two lanterns shine the same color in the dark. Their shapes are different.'],
        lastStep: 'The child stops at the fork, looks up once, and goes straight on.',
        turn: 'Choose one shape to repeat at every turn toward the meadow.',
        tryIt: ['You set out green lanterns with three round leaves.', 'You set out golden lanterns with six straight sides.'],
        watch: 'The child takes a few steps, then looks up at the next turn.',
        clue: ['The three green leaves glow again.', 'Six bright edges meet in a honeycomb cell.'],
        carry: 'The path bends behind a tree. Put the last light where it can be seen from the fork.',
        finale: 'The child reaches the fair in one try, then turns around. “I’ll show the next family!” All across the meadow, little lights are coming closer.',
        role: 'Find the fair after dark', view: 'You are a visitor walking up to the fork.',
        evidence: ['What do you see in the lantern?', 'Three leaves.', 'Six straight sides.'],
        next: ['Which light do you follow around the bend?', 'Another clover shape.', 'Another honeycomb shape.'],
        apply: ['One lantern goes dark. Where will its replacement help most?', 'Before people choose a path.', 'Behind the last tent.', 'People need the clue when they are deciding which way to go.'],
        memory: ['Linden kept one three-leaf lantern from the walk to the meadow.', 'A six-sided lantern from the fair hangs by Linden’s door.'],
        art: 'Two lantern paths meet under a tree, with the meadow fair in the distance.'
      }
    ],
    cora: [
      {
        setup: '“The lamp is lit,” says Cora. “So why is the sea so dark?” She wipes one tiny circle in the salty glass. A pencil of light reaches the water.',
        notice: 'Salt from the storm has dried on the lens. Cora polishes one glass ring at a time.',
        invitation: { phonics:'Read the signal cards by the light of the lamp.', vocab:'Read the notes in the keeper’s log.', math:'Find the number patterns on the signal cards.' },
        search: ['A stripe of clear glass lets a little more light through.', 'One last crust of salt hides the edge of the lens. Cora wipes it away.'],
        lastStep: 'A rope slips over a post on the pier. Someone at a window waves.',
        turn: 'Clear glass at last. The boats are waiting for a greeting.',
        tryIt: ['Cora counts three short beats at the lamp.', 'Cora sets the clean lens turning in one long sweep.'],
        watch: 'A boat comes out from behind the rocks. A face appears at the window.',
        clue: ['Three separate dots of light shine in the spray.', 'One band of light travels across the waves.'],
        carry: 'The sailors have seen the greeting. Keep the glass clear for the last boat.',
        finale: 'The last boat ties up. In the morning a thank-you picture arrives. In one corner someone drew a tiny clear circle in a salty window.',
        retell: 'The lamp was lit all along. What stopped its light from reaching the sea?',
        role: 'Watch from a boat', view: 'You are at the window of the last boat.',
        evidence: ['What greeting reaches you?', 'Three separate winks.', 'One long sweep.'],
        next: ['How will you draw it for Cora?', 'Leave a gap between three dots.', 'Draw one unbroken curve.'],
        apply: ['What did the clear spot in the glass prove?', 'Salt was blocking the light.', 'The lamp was out.', 'Light came through as soon as Cora cleaned a little spot.'],
        memory: ['Cora has pinned up a drawing of three winks from the last boat.', 'A sailor’s drawing of one bright sweep hangs in Cora’s window.'],
        art: 'A lighthouse lens overlooks the bay. A small boat rounds the rocks below.'
      },
      {
        setup: 'A ferry disappears into a bank of fog. Cora sounds two low notes on the horn. “I can hear my own echo. But can they hear me?”',
        notice: 'An echo can sound like a reply. Watch for a gap in the mist.',
        invitation: { phonics:'Find the vowel teams in the ferry messages.', vocab:'Read the last page of the fog log.', math:'Look for the next number in each row of the fog log.' },
        search: ['Two notes come back. Cora points to the cliffs. “The rocks can do that.”', 'A pale square appears where the ferry vanished. The rocks cannot make a light.'],
        lastStep: 'Cora leaves one page empty and passes the book to Mina.',
        turn: 'Mina is on the ferry. What light did she and Cora agree to look for?',
        tryIt: ['You watch the square window at the front of the ferry.', 'You watch the whole rail from one end to the other.'],
        watch: 'Two more notes go out. For a moment the fog lifts.',
        clue: ['One, two, three! A window winks back.', 'A single lantern moves along the deck.'],
        carry: 'Now Cora has more than an echo. Write down what went out and what came back.',
        finale: 'Cora closes the fog log. On the next page, Mina has drawn a ferry window. “My turn to listen tomorrow.”',
        role: 'Answer from the ferry', view: 'You are on Mina’s ferry, sending word back to Cora.',
        evidence: ['What can Cora see through the mist?', 'Three winks at a window.', 'A light traveling along the rail.'],
        next: ['What will you put in the reply column?', 'Three marks in one place.', 'An arrow along the deck.'],
        apply: ['Why is a light a better clue than two more sounds?', 'The horn’s own echo could sound like a reply.', 'The fog makes the horn silent.', 'An echo repeats your own sound. It cannot send a light back.'],
        memory: ['Three little marks in the fog log remind Cora of Mina’s window.', 'An arrow in the fog log follows the path of Mina’s lantern.'],
        art: 'A brass foghorn points toward a ferry in the mist. Two curves stand for two low notes.'
      },
      {
        setup: '“I see a hundred stars,” says a child on the balcony. “Which ones go together?” Cora opens a little star projector beside a blank wall.',
        notice: 'Pick a group of stars close together on the sky chart. Leave the lighthouse beam on its usual course.',
        invitation: { phonics:'Read the labels for the sky chart.', vocab:'Read the notes beside the stars on the chart.', math:'Follow the numbers across the sky chart.' },
        search: ['Light spills onto the wall. For a moment it looks as crowded as the sky.', 'Cora covers most of the little holes. Just a few dots shine through.'],
        lastStep: 'Cora rests a hand on the switch. Can the children find the stars in the dark?',
        turn: 'A shape on the wall can give the children a smaller sky to search.',
        tryIt: ['You put three lights at the corners of a triangle.', 'You join the lights in one straight line.'],
        watch: 'A child traces the shape in the air, then turns around.',
        clue: ['Three stars make the same three corners.', 'A row of stars follows the line of a pointing finger.'],
        carry: 'The group has found its stars. Mark the shape so a late arrival can find it too.',
        finale: 'The projector goes dark. The children can still find their stars. “Look,” says the smallest, handing the chart to Cora. “Now I can show you.”',
        role: 'Search the night sky', view: 'You are a child standing on the balcony.',
        evidence: ['What did you trace on the wall?', 'A triangle of light.', 'A straight line.'],
        next: ['What will you search for in the sky?', 'Three stars making three corners.', 'Stars in a row.'],
        apply: ['The projector is off. How can you help the next child?', 'Trace the shape in the air.', 'Point to every star at once.', 'A small pattern helps someone pick out just the stars they need.'],
        memory: ['Cora folds a paper star chart into the triangle you found.', 'Cora still follows your row of stars from the balcony.'],
        art: 'A star projector faces a wall beneath an open sky on the lighthouse balcony.'
      }
    ]
  };
  function villageChapter(plan) {
    var chapters = plan && !plan.world && !plan.custom && VILLAGE_CHAPTERS[plan.visitorId];
    return chapters && chapters[plan.episode - 1] || null;
  }
  function villageSlot(plan, selected) {
    if (selected && !selected.custom && plan && !plan.custom) {
      if (plan.options[0].id === selected.id) return 0;
      if (plan.options[1].id === selected.id) return 1;
    }
    return -1;
  }
  function villageLine(plan, sceneIdx, n, total, selected, review, subject) {
    if (review) return n ? 'One more look at the notes.' : 'Check your notes. This part is practice.';
    var c = villageChapter(plan), slot = villageSlot(plan, selected);
    if (!c) return sceneIdx === 0 ? plan.setup : sceneIdx === 1 && selected ?
      (n < Math.min(total, 2) ? selected.label : selected.effect) : plan.finale;
    if (sceneIdx === 0) {
      if (n >= total) return c.turn;
      if (n === 1 && subject) return c.invitation[subject];
      if (n > 0) return c.search[n < (subject ? 3 : 2) ? 0 : 1];
      return c.notice;
    }
    if (sceneIdx === 1 && slot >= 0) {
      if (!n) return c.tryIt[slot];
      if (n < Math.min(2, total)) return c.watch;
      if (n === Math.min(2, total)) return c.clue[slot];
      return selected.effect;
    }
    return n >= total ? c.finale : n && n === total - 1 ? c.lastStep : c.carry;
  }

  function resolveStoryPlan(visitorId, episode, value) {
    var vid = storyChoice(visitorId) || 'oren', number = trailCount(episode, 3) || 1;
    var arc = episodeAt(vid, number), spec = STORY_BRANCH_CHOICES[vid], custom = normalizeAdventure(value);
    if (custom.world) return worldPlan(vid, number, custom);
    var chapter = VILLAGE_CHAPTERS[vid] && VILLAGE_CHAPTERS[vid][number - 1];
    var m = vid === 'mina' ? MINA_VOYAGES[number - 1] :
      number > 1 && VILLAGE_RETURNS[vid] ? VILLAGE_RETURNS[vid][number - 2] : null;
    var branch = spec.options.map(function (opt, i) {
      var change = custom.options && custom.options[i] || {}, built = m && m.options[i];
      var label = change.label || (built ? built[0] : opt.label);
      var effect = change.effect || (change.label ? 'We chose “' + change.label + '.” What happened next?' : (built ? built[2] : opt.endingEcho));
      var tailored = !!(change.effect || change.label);
      return { id: opt.id, label: label, detail: tailored ? '' : (built ? built[1] : opt.detail),
        effect: effect, endingEcho: effect, stop3Echo: tailored || m ? effect : opt.stop3Echo,
        journalTag: change.label || (number > 1 && built ? built[0] : opt.journalTag), custom: tailored };
    });
    return { visitorId: vid, episode: number, title: arc.title, setup: custom.setup || (chapter && chapter.setup) || (m && m.setup) || arc.invite,
      jobs: m && m.jobs || TRAIL_JOBS[vid],
      question: custom.question || (m ? m.question : spec.prompt), options: branch,
      finale: custom.finale || (chapter && chapter.finale) || (m && m.finale) || arc.ending,
      retell: custom.retell || (chapter && chapter.retell) || (m ? m.retell : 'What did you decide? Use a detail from the ending to tell how it helped.'),
      custom: !!(custom.setup || custom.options || custom.question || custom.finale) };
  }

  var HELM_STEPS = [
    ['You are steering the ferry. What message came from the pier?', 'The crew has answered. What will help you find the landing?', 'Look for the lamp at the berth.', 'Head for the sound of the bell.', 'The signal tells you where Mina is. The lamp marks the place to land.'],
    ['You are steering the tug. What message came from the pier?', 'You have answered Mina. Where should the crew look for the bell buoy?', 'Near the rocks beside the pier.', 'At its usual place in the channel.', 'Mina called you over because the buoy drifted. You can tow it back to its mark.'],
    ['You are steering the lead boat. What message came from the pier?', 'You have answered Mina. What will help the parade form again?', 'Line up alongside another boat.', 'Sail ahead on your own.', 'The other boats follow your example. Each boat has a partner again.']
  ];
  var HELM_SIGNALS = [
    ['A gold pennant above the rail.', 'Wave the white flag.', 'Look high above the pier. Mina is holding a flag.'],
    ['One long whistle.', 'Give two short toots.', 'Look for the curved lines by Mina. They stand for one long sound.']
  ];
  var HELM_REPLY = 'How can you tell Mina you got the message?';
  var HELM_HINT = 'Think back to the message you sent and the reply you got.';
  var HELM_NEXT = 'What did Mina still need help with?';
  var HARBOR_MEMORY = {
    'brass-whistle': '“I still remember those two reply toots,” Mina says. “I brought the whistle again.”',
    'gold-pennant': '“Remember the white flag waving back?” Mina has sewn a silver star on your gold pennant.'
  };
  var HARBOR_CLUES = {
    'brass-whistle': 'One long whistle. The crew blows two short toots.',
    'gold-pennant': 'A white flag waves above the boat.'
  };
  var HARBOR_TRY = {
    'brass-whistle': 'Mina holds the brass whistle out to you. Even in thick fog, a sound can reach the boat.',
    'gold-pennant': 'Down at the rail, the fog hides the flag. Mina points up the steps.'
  };
  function harborLine(plan, sceneIdx, n, total, selected, skill) {
    var ep = plan.episode;
    if (skill === 'review') return n ? 'The logbook is ready. Every correction counts.' : 'One more check in Mina’s logbook. This is practice.';
    if (plan.custom) {
      if (sceneIdx === 0) return plan.setup;
      if (selected && selected.custom) return n < Math.min(2, total) && sceneIdx === 1 ? selected.label :
        (sceneIdx === 2 && n >= total ? plan.finale : selected.effect);
    }
    if (sceneIdx === 0) {
      if (n === 0) {
        if (skill === 'initial-sh-ch') return ['The dock labels blew off. Find the one that puts the ferry on our chart.',
          'The ferry crew saw the buoy drift. Mark their boat on the chart.', 'The ferry leads tonight’s parade. Mark its place on the chart.'][ep - 1];
        if (skill === 'signal-in-context') return 'The captain cannot see Mina. Can a sound or a flag carry a message instead?';
        if (skill === 'equivalent-fractions') return 'Mina needs the tide reading before the boats can move.';
        return ['The ferry is somewhere beyond the pier. Help Mina read the harbor chart.', 'The bell is ringing near the rocks. Help find the buoy on the chart.', 'Find the name of each boat before the lantern parade starts.'][ep - 1];
      }
      if (n === 1 && skill === 'signal-in-context') return 'A signal carries a message. Mina sketches a whistle and a little flag in the margin.';
      if (n === 1 && skill === 'initial-sh-ch') return 'Ship! Mina pins the ferry to the chart. Now we can find its landing.';
      return n >= total ? 'The chart is ready. Mina opens her signal box.' :
        ['Follow the markings from the ferry to the pier.', 'Trace the buoy’s path from the channel to the rocks.', 'Check the order of the boats along the parade route.'][ep - 1];
    }
    if (sceneIdx === 1) {
      if (n === 0 && selected) return selected.id === 'gold-pennant' ? 'You lift the gold pennant high. Its forked tail flicks above the mist.' : 'One long note carries across the water. Mina holds her breath.';
      if (n === Math.min(2, total) && selected) return selected.effect;
      if (n === 1) return 'Mina watches the water. Will the crew notice?';
      return ['The captain knows where we are. Which berth is ready?', 'The tug is beside the buoy. Now find the right channel marker.', 'The lead boat is in place. Help the next pair line up.'][ep - 1];
    }
    if (n >= total) return ['The berth lamp shines. The ferry can see where to land.', 'The channel lights line up. The tug has found the buoy’s mark.', 'The last pair is in place. The lanterns glow all the way to the pier.'][ep - 1];
    return ['The crew found us. Mark the safe berth with a light.', 'Mark the channel so the tug can tow the buoy back.', 'Light the parade route one pair at a time.'][ep - 1];
  }
  // Compare complete sentences, never pronounce just the known words of a
  // message. The corresponding takes are authored with the local book voice.
  function harborSentences(text) {
    var clean = String(text || '').replace(/[“”"]/g, '').replace(/[’]/g, "'").replace(/\s+/g, ' ').trim();
    return (clean.match(/[^.!?]+[.!?]?/g) || []).map(function (s) { return s.trim(); }).filter(Boolean);
  }
  function readFractionNames(text) {
    var unit = ['', '', 'half', 'third', 'quarter', 'fifth', 'sixth', 'seventh', 'eighth',
      'ninth', 'tenth', 'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth'];
    var count = ['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen'];
    return String(text).replace(/\b(\d{1,2})\/(\d{1,2})\b/g, function (match, n, d) {
      if (!unit[d] || !count[n]) return match;
      return count[n] + ' ' + (+n === 1 ? unit[d] : +d === 2 ? 'halves' : unit[d] + 's');
    });
  }

  // Keep the assigned item and answer key stable. The selected signal
  // changes what the learner reads, builds and records after the fork.
  function signalTask(trial, branch) {
    if (!trial || !branch || branch.custom || trial.signalTask === branch.id) return trial;
    var flag = branch.id === 'gold-pennant';
    if (!flag && branch.id !== 'brass-whistle') return trial;
    var t = Object.assign({}, trial, { signalTask: branch.id });
    if (t.harborLabel && t.activity === 'sound_sort') {
      t.prompt = flag ? 'Read the pennant. Which letters begin the word?' :
        'Listen to the message. Which sound comes first?';
      t.taskTitle = flag ? 'Sort the pennants' : 'Check the sound log';
    } else if (t.fraction && t.fraction.slot === 1) {
      t.taskTitle = flag ? 'Mend the signal flags' : 'Time the whistle';
      t.prompt = (flag ? 'Mend the flag.' : 'Copy the length of the whistle note.') +
        ' Match ' + t.word + ' using ' + t.fraction.parts + ' equal parts.';
    } else if (t.harborMeaning && t.activity === 'vocab_context') {
      var blanks = {
        crew: ['Two members of the ___ watch for our flag.', 'Two members of the ___ listen for our whistle.'],
        pennant: ['Mina ties the gold ___ to a pole and lifts it high.', 'The gold ___ stays folded while Mina blows the whistle.'],
        pier: ['We wave from the end of the wooden ___.', 'Two short blasts echo under the wooden ___.'],
        signal: ['The white flag is a ___ that means “We see you.”', 'Two short toots are a ___ that means “We hear you.”']
      };
      if (!blanks[t.word]) return trial;
      t.masked = t.vocabBlank = blanks[t.word][flag ? 0 : 1];
      if (t.word === 'signal') {
        // A pennant is itself a signal, so avoid two defensible choices.
        var wrong = ['berth', 'channel'];
        t.choices = t.choices.map(function (v) { return v === t.target ? v : wrong.shift(); });
      }
    } else return trial;
    return t;
  }

  function harborTask(trial) {
    if (trial.fraction) return readFractionNames(trial.prompt);
    var line = trial.prompt;
    if (trial.harborMeaning) {
      if (trial.masked) line += ' ' + trial.masked.replace(/___+/g, 'blank');
      line += ' ' + trial.choices.join('. ') + '.';
    }
    return line;
  }

  function addHarborStudyScripts(add) {
    function task(t) {
      add(harborTask(t));
      ['gold-pennant', 'brass-whistle'].forEach(function (id) {
        var variation = signalTask(t, { id: id });
        if (variation !== t) add(harborTask(variation));
      });
      if (!t.fraction || t.fraction.n === 1) add(t.hint);
    }
    var route = ['brook', 'crates', 'lantern'];
    // Cover the assigned lesson and both ways to signal the crew.
    // Enumerate the label jobs directly so every shuffle is covered.
    Object.keys(HARBOR_LABELS).forEach(function (word) {
      add('Find the label. ' + HARBOR_LABELS[word][0]);
      add('Which signal card matches the first sound in “' + word + '”?');
      add('Finish the pier sign. ' + HARBOR_LABELS[word][0]);
    });
    var labels = harborLabelScenes(route, Object.keys(HARBOR_LABELS), 'ferry-rescue-1', {}, {});
    labels.forEach(function (scene) { scene.trials.forEach(task); });
    add('Identify the boat that saw the buoy drift. Finish its label.');
    add('The ferry leads the parade. Finish the label for this large boat.');
    HARBOR_VOCAB.forEach(function (row) { add(row[0] + '.'); add(row[1] + '.'); });
    var vocab = harborVocabScenes(route, 'ferry-signal-1', {}, {});
    vocab.forEach(function (scene) { scene.trials.forEach(task); });
    var fractions = [];
    for (var d = 2; d <= 8; d++) for (var n = 1; n < d; n++) fractions.push(n + '/' + d);
    var math;
    route.forEach(function (id, slot) {
      math = fractionScene(id, slot, fractions, mulberry32(hashSeed('fraction')));
      math.trials.forEach(task);
    });
    [labels[0].trials[0], vocab[0].trials[0], math.trials[0], math.trials[1]].forEach(function (trial) {
      var example = modelForTrial(trial);
      add(example.text);
    });
    ['signal', 'digraphs', 'fractions'].forEach(function (kind) {
      for (var i = 0; i < 5; i++) {
        var check = reviewChallenge({ checks: i, kind: kind, word: '1/2', id: kind });
        add(readFractionNames(check.prompt));
        if (check.choices) add(check.choices.join('. ').replace(/[.!?]\./g, '.') + '.');
      }
    });
  }

  var VILLAGE_VOICES = ['oren','bram','tessa','linden','cora'];
  // A carrier phrase keeps the initial and final sounds of short labels
  // clear. Use the same form for each option so it gives no answer cues.
  function villageReviewOption(value,subject) {
    var clock = trailClock(value);
    if (clock) return clockName(clock.step) + '.';
    return subject === 'vocab' ? value + '.' : 'Is it ' + value + '?';
  }
  function villageScripts(id,only) {
    var lines = new Set(), study = VILLAGE_STUDIES[id];
    function add(text) {
      harborSentences(String(text || '').replace(/___+/g,'blank')).forEach(function (s) { lines.add(s); });
    }
    var plans = [1,2,3].map(function (n) { return resolveStoryPlan(id,n); });
    plans.forEach(function (plan) {
      var c = villageChapter(plan);
      [plan.setup,plan.question,plan.finale,plan.retell,c.notice,c.turn,c.watch,c.carry,c.view,c.lastStep].forEach(add);
      c.search.forEach(add);
      Object.keys(c.invitation).forEach(function (key) { if (!only || key === only) add(c.invitation[key]); });
      [c.tryIt,c.clue,c.evidence,c.next,c.apply,c.memory].forEach(function (parts) { parts.forEach(add); });
      plan.options.forEach(function (o) { add(o.label + '.'); add(o.detail); add(o.effect); });
    });
    ['What do you think you will notice?','Which clue did you find?','One more look at the notes.','Check your notes. This part is practice.'].forEach(add);
    ['phonics','vocab','math'].forEach(function (subject) {
      if (only && only !== subject) return;
      var u = study[subject], lesson = villageLesson(id,subject);
      var scenes = villageScenes(id,subject,study.route,lessonItems(subject,lesson.words),lesson.seed,{},{});
      if (subject === 'phonics') add(VILLAGE_LINES[id]);
      // A teacher may select any subset of the half hours. Include their
      // names and hand positions in the class copy and in later word games.
      if (subject === 'math' && id === 'bram') {
        for (var tick = 0; tick < 24; tick++) {
          add(clockName(tick) + '.'); add(clockClue(tick));
          add('It is ' + clockName(tick) + '.');
          add('Set the clock for ' + clockName(tick) + '.');
        }
      }
      add(u.example[1]);
      u.transfer.forEach(add);
      for (var check = 0; check < 3; check++) {
        var test = reviewChallenge({ village:id, checks:check, subject:subject, id:id + '-' + subject });
        add(test.prompt); add(test.explain); add(test.hint);
        test.choices.forEach(function (value) { add(villageReviewOption(value,subject)); });
      }
      if (subject === 'vocab') u.words.forEach(function (row) {
        add(row[0] + '.'); add(row[1] + '.'); add(row[2].replace('___',row[0]));
      });
      scenes.forEach(function (scene) {
        scene.trials.forEach(function (t) {
          add(villageQuestion(t)); add(t.hint);
          if ((t.board && id !== 'linden') || t.strand === 'vocab') add(t.explain);
          if (!t.stop) return;
          plans.forEach(function (plan) {
            plan.options.forEach(function (choice) {
              var task = villageTask(t,plan,choice);
              add(villageQuestion(task));
              if (task.strand === 'vocab') add(task.explain);
            });
          });
        });
      });
    });
    return Array.from(lines);
  }
  // Keep common scenes and cross-subject lines in one file per neighbor.
  // The authoring tool, browser loader and student export share this map.
  var villageVoiceIndex = Object.create(null);
  function villageVoiceMap(id) {
    if (VILLAGE_VOICES.indexOf(id) < 0) return null;
    if (!villageVoiceIndex[id]) {
      var index = Object.create(null);
      ['phonics','vocab','math'].forEach(function (subject) {
        villageScripts(id,subject).forEach(function (line) {
          index[line] = index[line] ? id : id + '_' + subject;
        });
      });
      villageVoiceIndex[id] = Object.freeze(index);
    }
    return villageVoiceIndex[id];
  }
  var recordingTextSets = Object.create(null);
  function recordedStorySection(lines,preferred) {
    if (!lines.length) return '';
    var order = ['harbor'].concat(VILLAGE_VOICES, 'worlds');
    if (order.indexOf(preferred) > 0) order.unshift(order.splice(order.indexOf(preferred),1)[0]);
    return order.find(function (id) {
      if (!recordingTextSets[id]) recordingTextSets[id] = new Set(id === 'worlds' ? worldScripts() :
        id === 'harbor' ? harborScripts() : Object.keys(villageVoiceMap(id)));
      return lines.every(function (line) { return recordingTextSets[id].has(line); });
    }) || '';
  }

  function harborScripts(episodeNum, opts) {
    var lines = new Set();
    function add(text) { harborSentences(text).forEach(function (line) { lines.add(line); }); }
    MINA_VOYAGES.forEach(function (_, i) {
      if (episodeNum && (i + 1) !== episodeNum) return;
      var plan = resolveStoryPlan('mina', i + 1);
      [plan.setup, plan.question, plan.finale, plan.retell].forEach(add);
      plan.options.forEach(function (o) {
        [o.label + '.', o.detail, o.effect, HARBOR_CLUES[o.id], HARBOR_MEMORY[o.id], HARBOR_TRY[o.id]].forEach(add);
        for (var slot = 0; slot < 3; slot++) {
          for (var n = 0; n <= 4; n++) add(harborLine(plan, slot, n, 4, o, ''));
        }
      });
      ['initial-sh-ch', 'equivalent-fractions', 'signal-in-context', 'review'].forEach(function (skill) {
        [0, 1].forEach(function (n) { add(harborLine(plan, 0, n, 4, null, skill)); });
      });
    });
    add('How did you know the crew noticed you?');
    add('What could tell us it worked?');
    add('The ship is at the dock.');
    if (!opts || opts.fractions) {
      HELM_STEPS.concat(HELM_SIGNALS).forEach(function (lines) { lines.forEach(add); });
      [HELM_REPLY, HELM_HINT, HELM_NEXT].forEach(add);
    }
    if (!opts || opts.harborStudy) addHarborStudyScripts(add);
    if (!opts || opts.harborVocab) HARBOR_VOCAB.forEach(function (r) { add(r[2].replace('___', r[0])); });
    return Array.from(lines);
  }

  function shareAdventure(cfg) {
    var plan = normalizeAdventure(cfg && cfg.adventure);
    if (!plan.routePolicy) plan.routePolicy = cfg && (cfg.route || cfg.stop2 || cfg.stop3) ? 'fixed' : 'choice';
    return plan;
  }

  function trailTransition(run, index) {
    var story = trailStory(run);
    var prevStopId = run.route[index - 1];
    var nextStopId = run.route[index];
    var turnLine = (story.turnsByStop && story.turnsByStop[prevStopId]) || '';
    if (!turnLine && Array.isArray(story.turns)) {
      var legacyIdx = ['brook', 'train', 'crates', 'garden'].indexOf(prevStopId);
      if (legacyIdx >= 0 && story.turns[legacyIdx]) turnLine = story.turns[legacyIdx];
    }
    var nextPair = story[nextStopId];
    var nextLine = (Array.isArray(nextPair) && nextPair[0]) ? nextPair[0] : '';
    if (turnLine && nextLine) return turnLine + ' ' + nextLine;
    return turnLine || nextLine;
  }

  var WORD_CLUES = {
    ship: 'a big boat that sails across the bay',
    chip: 'a tiny crisp flake or wood sliver',
    chin: 'the lower front part of your face below the mouth',
    shin: 'the front part of your lower leg',
    shop: 'a small village store',
    chop: 'cut firewood neatly with quick strokes',
    chat: 'have a friendly talk',
    shut: 'close a door or window gently',
    cat: 'a small whiskered pet that purrs',
    hat: 'something you wear on your head',
    map: 'a drawing that shows paths and places',
    sun: 'the bright daytime star that warms the meadow',
    cup: 'a small mug for tea or water',
    bug: 'a tiny garden insect',
    dog: 'a friendly pet that wags its tail',
    log: 'a thick round piece of firewood',
    cap: 'a soft head covering with a brim',
    cape: 'a flowing cloak tied at the shoulders',
    hop: 'jump lightly on one foot',
    hope: 'wish warmly for something good',
    kit: 'a neat box of tools or supplies',
    kite: 'a bright paper flyer lifted by the wind',
    tap: 'knock lightly with one finger',
    tape: 'a sticky ribbon used to mend paper',
    basket: 'a woven carrier for fruit or bread',
    picnic: 'a meal spread on a blanket outdoors',
    magnet: 'a tool that pulls iron clips toward it',
    sunset: 'warm evening colors as day fades',
    cabin: 'a snug wooden house in the woods',
    river: 'a wide flowing ribbon of water',
    garden: 'beds of flowers, herbs, and greens',
    lantern: 'a carrying light with a glowing wick',
    mat: 'a flat woven pad by the door',
    sat: 'rested down on a chair or bench',
    rat: 'a small long-tailed rodent',
    bat: 'a flying mammal active at dusk',
    pat: 'touch softly with a flat hand',
    nap: 'a short cozy afternoon rest',
    lap: 'where a book rests while you sit',
    pup: 'a playful young hound',
    run: 'move quickly on both feet',
    bun: 'a small soft baked roll',
    fun: 'a joyful, happy time',
    rug: 'a woven floor covering',
    hug: 'a warm squeeze between friends',
    mug: 'a thick handle-sided drinking cup',
    fog: 'a low cloud resting near the water',
    pig: 'a pink farm animal with a curly tail',
    dig: 'scoop soil with a garden spade',
    wig: 'pretend hair worn for a play',
    big: 'very large in size',
    pin: 'a tiny sharp fastener for cloth',
    tin: 'a shiny metal storage box',
    fin: 'what guides a swimmer through water',
    win: 'come out ahead in a friendly game',
    bin: 'a tidy sorting crate or tub',
    bit: 'a very small piece of something',
    hit: 'gently tap a ball with a paddle',
    sit: 'take a seat on the bench',
    fit: 'be just the right size',
    top: 'the highest point or spinning toy',
    pop: 'a quick light snapping sound',
    mop: 'a soft tool for cleaning floors',
    hot: 'very warm, like fresh soup',
    pot: 'a round vessel for cooking stew',
    bed: 'a cozy place to sleep at night',
    red: 'the color of a ripe orchard apple',
    pen: 'a writing tool filled with ink',
    hen: 'a feathered farm bird that lays eggs',
    ten: 'the number that comes after nine',
    shed: 'a small yard building for tools',
    shell: 'a hard smooth home found on the shore',
    shot: 'a quick toss toward the hoop',
    thin: 'narrow and not thick',
    path: 'a winding trail through the woods',
    bath: 'a warm tub soak with bubbles',
    math: 'working with numbers and patterns',
    moth: 'a soft-winged flyer near porch lights',
    fish: 'a scaly swimmer in the stream',
    dish: 'a plate or bowl for dinner',
    wish: 'a gentle dream you hope comes true',
    rush: 'hurry quickly down the hall',
    push: 'press gently forward on a door',
    whip: 'stir cream lightly until fluffy',
    cake: 'a sweet frosted birthday treat',
    lake: 'a calm wide body of fresh water',
    make: 'build or craft something new',
    bake: 'cook bread inside a warm oven',
    bone: 'a hard frame piece inside a body',
    cone: 'a pointed scoop holder or pine seed',
    rope: 'strong twisted cord for tying knots',
    frog: 'a green pond jumper that croaks',
    flag: 'bright cloth fluttering on a pole',
    drum: 'a round instrument you tap for rhythm',
    plum: 'a sweet purple orchard fruit',
    market: 'a busy square of village stalls',
    rabbit: 'a soft long-eared meadow hopper',
    backpack: 'a sturdy bag worn over both shoulders for school supplies',
    bedroom: 'the cozy place in a house where you sleep',
    flowerpot: 'a clay dish filled with soil for a houseplant',
    football: 'an outdoor sport played on a grassy field with a leather oval',
    moonlight: 'soft silver glow shining down on a clear night',
    notebook: 'bound sheets of lined pages kept for notes and sketches',
    playground: 'a sunny park area with swings and slides for recess',
    sunflower: 'a tall yellow garden bloom that turns to face the sky',
    apple: 'a crisp round orchard fruit, often red or green',
    paper: 'a thin flat sheet used for drawing or writing',
    pencil: 'a slim writing tool with a wooden barrel and eraser',
    table: 'a flat piece of furniture on legs where people sit to eat or work',
    teacher: 'the grown-up who guides lessons and helps learners grow',
    turtle: 'a calm reptile that carries a hard curved shell on its back',
    window: 'a framed glass opening in a wall that lets in fresh air and light',
    bend: 'curve a flexible straw or fold smoothly at the knee',
    sack: 'a sturdy woven bag used to carry flour or potatoes',
    snack: 'a small healthy bite to eat between meals',
    vet: 'a caring animal doctor who checks pets and farm creatures',
    vest: 'a cozy sleeveless layer worn over a shirt',
    silver: 'a bright pale shiny metal',
    pocket: 'a small sewn pouch on a coat',
    ticket: 'a paper pass to board the express',
    helmet: 'a sturdy protective riding shell',
    napkin: 'a folded cloth kept beside a plate',
    plan: 'map out steps before you begin',
    clap: 'tap both hands together in cheer',
    flip: 'turn a pancake neatly over',
    slip: 'slide lightly on a wet stone',
    stop: 'come gently to a full halt',
    step: 'lift one foot forward along the path',
    spot: 'a small round mark or cozy place',
    spin: 'turn smoothly round and round',
    trip: 'a short outing away from home',
    trap: 'a clever wooden snap cage for field mice',
    rain: 'gentle drops falling from gray clouds',
    boat: 'a wooden vessel that crosses the bay',
    team: 'friends working together on one task',
    seed: 'a tiny speck that sprouts into a plant',
    snow: 'soft white flakes drifting down in winter',
    moon: 'the bright pale circle in the night sky',
    play: 'enjoy a calm game with friends',
    float: 'drift smoothly on top of the water',
    star: 'a tiny twinkling light high above at night',
    farm: 'fields and a red barn where crops grow',
    bird: 'a feathered friend perched on a branch',
    fern: 'a feathery green woodland plant',
    horn: 'a brass instrument that calls from the dock',
    turn: 'curve smoothly down the forest bend',
    storm: 'wind, thunder, and heavy meadow showers',
    park: 'a grassy open place with shade trees',
    coin: 'a shiny round piece saved in a purse',
    soil: 'rich dark earth where garden roots drink',
    cloud: 'a fluffy white puff drifting overhead',
    house: 'a cozy dwelling with a roof and door',
    owl: 'a quiet feathered watcher perched in a pine',
    town: 'a small village of shops and lanterns',
    boy: 'a young neighbor walking down the lane',
    toy: 'a carved wooden plaything on the shelf',
    badge: 'a small pinned emblem worn on a jacket',
    bag: 'a soft sack or tote for carrying things',
    bell: 'a metal chime that rings when swung',
    blue: 'the calm color of a clear noon sky',
    book: 'pages bound together to read and enjoy',
    boot: 'a tall sturdy shoe for mud or puddles',
    bowl: 'a deep round dish for soup or berries',
    box: 'a square container with a lid',
    bread: 'a warm baked loaf sliced for meals',
    bridge: 'a crossing built over water or a valley',
    brown: 'the earthy color of tree bark and soil',
    butterfly: 'a fluttering garden flyer with painted wings',
    cab: 'a hired car that carries riders across town',
    catch: 'reach out and hold something thrown to you',
    cent: 'one copper penny worth a hundredth of a dollar',
    city: 'a bustling place with tall towers and streets',
    club: 'a friendly group sharing a hobby together',
    coat: 'a warm outer jacket worn in chilly air',
    cook: 'prepare a warm meal in the kitchen',
    corn: 'tall summer stalks carrying sweet yellow kernels',
    cow: 'a gentle pasture grazer that gives milk',
    crab: 'a sideways-walking shore creature with claws',
    cub: 'a young bear learning beside its mother',
    deck: 'a flat wooden porch or planked floor outdoors',
    duck: 'a webbed-foot pond swimmer that quacks',
    edge: 'the outer border or rim of a table',
    face: 'the front of your head with eyes and smile',
    fetch: 'go bring something back kindly',
    food: 'wholesome meals that give your body energy',
    foot: 'the part at the end of your leg inside a shoe',
    fox: 'a clever bushy-tailed woodland runner',
    game: 'a playful contest with fair rules',
    gate: 'a swinging door set into a garden fence',
    gem: 'a sparkling cut stone found in earth',
    gentle: 'kind, soft, and careful with your hands',
    giant: 'enormously tall and grand in size',
    goat: 'a sure-footed horned farm climber',
    great: 'wonderful, grand, or very large',
    grow: 'get taller and stronger over time',
    gum: 'chewy mint-flavored treat or soft pine sap',
    gym: 'an indoor hall for sports and stretching',
    head: 'the top part of your body holding your brain',
    ice: 'hard frozen water that melts in warmth',
    judge: 'a fair leader who listens before deciding',
    knee: 'the bending hinge midway down your leg',
    knit: 'loop yarn with two needles into a scarf',
    knight: 'a storybook protector wearing shining armor',
    knock: 'tap politely on a wooden door',
    lamb: 'a woolly young sheep in the meadow',
    lamp: 'a glowing table light that brightens a desk',
    leaf: 'a flat green blade growing on a branch',
    light: 'bright beams that chase away the dark',
    look: 'turn your eyes carefully toward something',
    magnetic: 'able to pull iron clips closer without touch',
    match: 'two things that go together or look alike',
    mix: 'stir different parts together evenly',
    nail: 'a slim metal spike tapped in with a hammer',
    nest: 'a woven twig cup built high for eggs',
    net: 'woven mesh used to scoop fish or butterflies',
    night: 'the quiet dark hours when stars shine',
    nut: 'a crisp seed tucked inside a hard shell',
    octopus: 'an eight-armed sea animal that squirts ink',
    peach: 'a fuzzy sweet orange-pink orchard fruit',
    pitch: 'toss carefully toward a waiting mitt',
    plug: 'a small stopper that seals a drain or hole',
    pod: 'a crisp green shell cradling tiny peas',
    pond: 'a quiet small pool ringed with reeds',
    pool: 'a calm basin filled for wading or swimming',
    pug: 'a small wrinkly-faced companion dog',
    queen: 'a royal ruler wearing a jeweled crown',
    quick: 'fast and nimble in motion',
    quilt: 'a cozy stitched blanket of colored patches',
    quiz: 'a short friendly check of what you practiced',
    rainbow: 'a curved arc of colors arching after drizzle',
    raincoat: 'a sleek slicker that keeps droplets off',
    raindrop: 'one tiny sparkling bead falling from a cloud',
    ready: 'all packed, prepared, and set to begin',
    sail: 'broad canvas cloth that catches harbor breeze',
    sea: 'vast salty ocean waves stretching to the horizon',
    seal: 'a sleek barking swimmer balancing near rocks',
    seat: 'a sturdy spot where you can rest and sit',
    sheep: 'a fluffy woolly flock animal on the hillside',
    sheet: 'a crisp flat linen spread across a mattress',
    show: 'display something proudly on a stage',
    six: 'the number right between five and seven',
    snail: 'a slow spiral-shelled garden crawler',
    snowball: 'a packed round winter sphere tossed in fun',
    snowflake: 'a lacy frozen six-sided crystal from above',
    snowman: 'a tall frosty stacked figure with a carrot nose',
    stag: 'a graceful antlered forest deer',
    stitch: 'join two cloth pieces neatly with thread',
    sunlight: 'warm golden rays pouring through a window',
    sunrise: 'early pastel glow lifting above the hills',
    tack: 'a short flat-headed pin for a bulletin board',
    tag: 'a small paper label tied onto a parcel',
    tent: 'a fabric shelter staked flat for camping',
    thumb: 'the short wide finger opposite the other four',
    track: 'twin steel rails guiding a steam engine',
    train: 'linked rail cars rolling down the valley',
    tree: 'a tall woody plant crowned with branches',
    wait: 'pause patiently until it is time',
    wrap: 'fold paper neatly around a gift',
    wren: 'a tiny lively songbird with an upturned tail',
    zoo: 'a large park where visitors learn about animals',
    comb: 'a toothed tool that untangles neat hair',
    fudge: 'a rich square sweet treat made with cocoa',
    basketball: 'a lively hoop sport bounced on a smooth court',
    bees: 'striped buzzy flyers visiting sweet blossoms',
    bells: 'metal chimes swinging inside a village steeple',
    birds: 'feathered singers perched along orchard limbs',
    books: 'bound printed tales lining cozy library shelves',
    boots: 'tall sturdy rain shoes worn through muddy lanes',
    boxes: 'cardboard cartons stacked neatly for packing',
    break: 'a short restful pause between lessons',
    called: 'shouted warmly across the yard earlier',
    cats: 'whiskered sleepy pets purring by the hearth',
    cups: 'small handled mugs set out for warm cocoa',
    dishes: 'plates and bowls stacked beside the sink',
    dogs: 'tail-wagging furry companions trotting beside you',
    down: 'the opposite direction from straight up',
    ducks: 'quacking webbed-foot swimmers gliding across ponds',
    helped: 'lent a kind hand to finish a chore earlier',
    helping: 'lending a kind hand to a friend right now',
    hoping: 'wishing warmly that good news arrives soon',
    hopping: 'bouncing lightly forward on one foot now',
    jumped: 'leaped high off the ground a moment ago',
    jumping: 'leaping cleanly over a puddle right now',
    needed: 'required something important earlier',
    packed: 'tucked folded clothes neatly into a bag',
    planted: 'pressed tiny seeds gently into damp soil',
    planting: 'tucking young sprouts into garden beds now',
    played: 'enjoyed a fun game together earlier',
    playing: 'enjoying a fun game outdoors right now',
    riding: 'coasting smoothly along a trail on two wheels',
    running: 'moving swiftly along the path right now',
    swimming: 'gliding smoothly across cool pool water',
    turned: 'rotated cleanly toward the right corner',
    tying: 'looping laces snugly into a neat bow',
    waited: 'paused patiently beside the dock earlier',
    waiting: 'pausing patiently until the ferry arrives',
    wanted: 'wished eagerly to have or try something',
    watches: 'observes closely with careful eyes',
    waved: 'lifted one hand side to side to say hello',
    waving: 'lifting a friendly hand in greeting right now',
    eight: 'the even counting number just before nine',
    ate: 'chewed and swallowed a meal earlier',
    one: 'a single thing, counted first of all',
    two: 'a matching pair, counted just after one',
    too: 'also, or more than enough',
    four: 'how many legs a chair or table has',
    for: 'meant to be given to someone, like a gift',
    flower: 'a colorful blooming blossom in a garden',
    flour: 'soft ground grain used to bake bread',
    deer: 'a gentle forest animal with tall antlers',
    dear: 'a warm greeting at the start of a letter, or someone you love',
    this: 'pointing to the one right beside you right now',
    see: 'notice something using both eyes',
    hear: 'catch a sound with your ears',
    here: 'in this exact spot right beside you',
    weight: 'how heavy an object feels on a scale'
  };

  var WORD_CLUES_AUDIO_LINES = {};
  Object.keys(WORD_CLUES).forEach(function (wk) {
    var clue = String(WORD_CLUES[wk] || '').trim();
    if (!clue || PROTO_BLOCK[wk]) return;
    var tail = /[.!?]$/.test(clue) ? '' : '.';
    WORD_CLUES_AUDIO_LINES['rd:' + wk] = 'Riddle: ' + clue + tail;
  });
  function getWordClueAudioKey(word) {
    var wk = cleanStr(word || '', 32).toLowerCase();
    if (!wk || PROTO_BLOCK[wk]) return '';
    var k = 'rd:' + wk;
    return Object.prototype.hasOwnProperty.call(WORD_CLUES_AUDIO_LINES, k) ? k : '';
  }

  // Short, original read-backs. They are revealed only after the response.
  var TRAIL_LINES = {
    sack:'I put the apples in a sack.',
    snack:'We ate a snack by the pond.',
    vest:'The vest has a big pocket.',
    vet:'The vet gave the dog a treat.',
    bugs:'Tiny bugs hid in the grass.',
    pan:'The pan is on the stove.',
    bed:'The dog curled up on the bed.',
    bend:'The road has a sharp bend.',
    hats:'We put on our hats.',
    pigs:'The pigs ran to the mud.',
    hand:'I held a seed in my hand.',
    flag:'A flag waved in the wind.',
    spot:'The pup has a white spot.',
    pot:'The seeds grew in a pot.',
    stay:'Can you stay for lunch?',
    train:'The train ran up a hill.',
    tack:'One red tack held the map in place.',
    track:'We ran around the track.',
    nail:'The nail went into the wood.',
    snail:'The snail left a thin trail.',
    tag:'I put my name on the tag.',
    stag:'A stag stood by a tree.',
    crab:'The crab hid under a rock.',
    cab:'We took a cab to the dock.',
    sail:'The wind filled our sail.',
    club:'The golf club hit the ball.',
    cub:'The cub sat by the bear.',
    plug:'The plug kept water in the tub.',
    pug:'Our pug can sit and stay.',
    ten:'I can count to ten.',
    tent:'We slept in a tent.',
    lap:'The book is on my lap.',
    lamp:'A lamp lit the room.',
    nest:'The bird made a nest.',
    pod:'A pea grew in the pod.',
    pond:'A frog jumped into the pond.',
    boots:'My boots kept my feet dry.',
    bells:'We rang the bells at noon.',
    ducks:'Three ducks swam to shore.',
    rug:'The pup sat on a soft rug.', pen:'I drew a hat with my pen.', hen:'The red hen sat by the pup.',
    mat:'I put a mat by the door.', nut:'The nut fell from the tree.', bag:'My kite is in the bag.',
    bat:'A bat flew in the dark.', pin:'The pin held the patch in place.', shell:'I found a shell by the sea.',
    dish:'The dish is on the table.', deck:'The chick sat on the deck.', duck:'A duck swam to the dock.',
    seat:'There is a seat by the stage.', seal:'The seal can catch a ball.',
    sheet:'The light lit up the sheet.', sheep:'The sheep sent the ball back.', coat:'I hung up my coat.',
    jumped: 'The frog jumped into the pond.',
    packed: 'We packed a lunch for the trip.',
    helped: 'I helped a friend cross the road.',
    played: 'We played a game in the park.',
    called: 'I called the dog back.',
    turned: 'The little boat turned around.',
    wanted: 'The cat wanted a drink.',
    needed: 'The plant needed more light.',
    planted: 'We planted a seed in a cup.',
    playing: 'We are playing a game in the park.',
    helping: 'I am helping a friend cross the road.',
    waiting: 'We are waiting by the gate.',
    running: 'The dog is running after the ball.',
    swimming: 'A frog is swimming in the pond.',
    hopping: 'A frog is hopping from rock to rock.',
    hoping: 'I am hoping to see a frog.',
    waving: 'We are waving at the boat.',
    riding: 'We are riding on the train.',
    tying: 'I am tying a knot in the string.',
    jumping: 'The frog is jumping into the pond.',
    planting: 'We are planting a seed in a cup.',
    waited: 'We waited by the gate.',
    waved: 'We waved at the boat.',
    cats: 'Two cats sat in the sun.',
    books: 'The books are on the desk.',
    cups: 'We need six cups for the picnic.',
    dogs: 'The dogs ran to the gate.',
    bees: 'The bees like the flowers.',
    birds: 'Two birds made a nest.',
    boxes: 'The boxes are on the ship.',
    dishes: 'We wash the dishes after lunch.',
    watches: 'Both watches tell the same time.',
    cake: 'We made a cake for the party.',
    corn: 'The farmer grows corn.',
    city: 'The train went to the city.',
    cent: 'A penny is worth one cent.',
    face: 'I can see my face in the pond.',
    ice: 'The sun can melt the ice.',
    gum: 'The gum is in a pack.',
    gate: 'Please shut the gate.',
    goat: 'A goat stood on the hill.',
    game: 'We can play a game.',
    gem: 'The gem is in a box.',
    giant: 'A giant tree fell in the storm.',
    gentle: 'Be gentle with the little bird.',
    gym: 'We play ball in the gym.',
    grow: 'Seeds need water to grow.',
    bowl: 'The fruit is in a bowl.',
    show: 'Can you show me the way?',
    cow: 'The cow stood in the grass.',
    down: 'The sun went down.',
    brown: 'The dog has brown spots.',
    leaf: 'A leaf fell from the tree.',
    peach: 'I ate a peach for lunch.',
    bread: 'We had bread with our soup.',
    head: 'The hat is on my head.',
    ready: 'We are ready for the trip.',
    great: 'It was a great day for a picnic.',
    break: 'Let us take a short break.',
    box: 'The box is full of books.',
    fox: 'A red fox ran up the hill.',
    mix: 'Mix the milk and the eggs.',
    six: 'I can see six stars.',
    quilt: 'The quilt is on my bed.',
    queen: 'The queen wore a crown.',
    quick: 'A quick rabbit ran past me.',
    quiz: 'The last quiz had six questions.',
    rainbow: 'A rainbow came out after the rain.',
    raincoat: 'I put on my raincoat.',
    raindrop: 'A raindrop fell on my nose.',
    snowman: 'We gave the snowman a hat.',
    snowball: 'I made a snowball in my hands.',
    snowflake: 'A snowflake fell on my coat.',
    sunrise: 'The sky was pink at sunrise.',
    sunlight: 'The plant needs sunlight.',
    apple: 'An apple fell into the basket.',
    egg: 'An egg is in the nest.',
    igloo: 'We made an igloo in the snow.',
    octopus: 'An octopus has eight arms.',
    up: 'Look up at the sky.',
    tree: 'A bird sat in the tree.',
    saw: 'A saw can cut wood.',
    sofa: 'The cat is on the sofa.',
    car: 'The car went over the bridge.',
    her: 'She put on her red hat.',
    chair: 'I sat on the chair.',
    ear: 'The dog has one black ear.',
    ball: 'Can you catch the ball?',
    fish: 'A fish swam under the boat.',
    jam: 'We put jam on the bread.',
    leg: 'The dog shook one leg.',
    net: 'The ball went in the net.',
    ring: 'I can hear the bell ring.',
    pig: 'The pig likes the mud.',
    red: 'The flag is red.',
    top: 'Can you spin the top?',
    van: 'The van is full of boxes.',
    web: 'A spider made a web.',
    yes: 'I said yes to the trip.',
    zoo: 'We saw a bear at the zoo.',
    treasure: 'The map shows the way to the treasure.',
    ferry: 'The ferry came back to the dock.',
    clock: 'The clock is on the wall.',
    bell: 'The bell rang at the end of the day.',
    cottage: 'A little cottage stood by the river.',
    flower: 'The flower opens in the sun.',
    stars: 'The stars came out at night.',
    moonlight: 'We can see the path in the moonlight.',
    light: 'Turn on the light.',
    fog: 'The ship was lost in the fog.',
    dock: 'The boat is at the dock.',
    gears: 'The gears turn the hands of a clock.',
    basketball: 'We play basketball after school.',
    playground: 'We went to the playground at lunch.',
    notebook: 'I write in my notebook.',
    football: 'We play football in the park.',
    bedroom: 'The light is on in my bedroom.',
    sunflower: 'The sunflower is taller than me.',
    backpack: 'I put my books in my backpack.',
    butterfly: 'A butterfly sat on the flower.',
    pencil: 'My pencil is on the desk.',
    school: 'We walk to school together.',
    teacher: 'Our teacher can tell a story.',
    library: 'We found a book at the library.',
    friend: 'A friend sat with me.',
    family: 'My family went to the park.',
    together: 'We can do it together.',
    share: 'We share our lunch.',
    thank: 'I want to thank you for your help.',
    help: 'Can you help me with the box?',
    please: 'Please help me find the keys.',
    table: 'The food is on the table.',
    turtle: 'A turtle sat on a log.',
    kitten: 'The kitten is under the chair.',
    rabbit: 'A rabbit ran into the garden.',
    pocket: 'The key was in my pocket.',
    magnetic: 'A magnetic toy can pick up a nail.',
    hills: 'We walked over the hills.',
    weather: 'What is the weather like today?',
    plant: 'We gave the plant some water.',
    milk: 'I put milk in my cup.',
    window: 'We saw the moon from the window.',
    flowerpot: 'Put the seeds in a flowerpot.',
    starfish: 'I saw a starfish at the beach.',
    night: 'We can see the stars at night.',
    sunshine: 'The dog sat in the sunshine.',
    blue: 'The sky is blue.',
    green: 'A green frog sat on a rock.',
    black: 'The black cat ran out.',
    white: 'The little boat has a white sail.',
    rainy: 'It was a rainy day.',
    paper: 'I drew a map on the paper.',
    writing: 'I am writing a story.',
    ship: 'The ship is at the dock.', chip: 'A chip fell off the log.', chin: 'A drop ran down my chin.',
    shin: 'I got mud on my shin.', shop: 'We stop at the shop.', chop: 'We chop a log for the fire.',
    chat: 'We sit and chat.', shut: 'The gate is shut.', cat: 'The cat sat on the mat.',
    hat: 'My hat is in the bag.', map: 'The map got wet.', sun: 'We sit in the sun.',
    cup: 'Fill the cup to the top.', bug: 'A bug is on the rug.', dog: 'The dog can dig.',
    log: 'The frog sat on a log.', cap: 'I put on my cap.', cape: 'I ran in a red cape.',
    hop: 'Can you hop on a rock?', hope: 'I hope the sun comes out.', kit: 'The kit is in the bag.',
    kite: 'My kite is up high.', tap: 'Tap on the tin.', tape: 'Fix the rip with tape.',
    plan: 'We made a plan to cross.', clap: 'I clap to the beat.', flip: 'Flip the map over.',
    slip: 'Do not slip on the wet rock.', stop: 'We stop at the gate.', step: 'Step up on the dock.',
    frog: 'A frog can swim and hop.', drum: 'Tap the drum with a stick.',
    basket: 'A red apple fell into the basket.', picnic: 'We had a picnic by the brook.',
    magnet: 'The magnet picked up a pin.', sunset: 'The clouds glow at sunset.',
    cabin: 'We can see the cabin.', river: 'The river runs past the farm.',
    garden: 'We plant seeds in the garden.', lantern: 'We lit the lantern at dusk.',
    rain: 'The rain taps on the roof.', boat: 'The boat is tied to the dock.',
    team: 'We work as a team.', seed: 'A seed can grow into a tree.', snow: 'The snow is deep.',
    moon: 'The moon is bright.', play: 'We play in the hay.', float: 'The logs float past us.',
    star: 'A star twinkles above us.', farm: 'We walk to the farm.', bird: 'A bird sings in the tree.',
    fern: 'A fern grows by the brook.', horn: 'We hear the train horn.', turn: 'Turn left at the gate.',
    storm: 'We got home before the storm.', park: 'We took a walk in the park.',
    coin: 'A coin fell into the pond.', soil: 'We put the seeds in the soil.',
    cloud: 'One cloud hid the sun.', house: 'Our house is on a hill.', owl: 'An owl calls at dusk.',
    town: 'We walk back to town.', boy: 'The boy waves from the dock.', toy: 'My toy boat can float.',
    book: 'We read a book by the fire.', food: 'We pack food for the trip.', look: 'Look at the tracks!',
    boot: 'My boot is full of mud.', foot: 'One foot is wet.', pool: 'The pool is cool.',
    cook: 'We cook the soup in a pot.', thin: 'A thin twig snapped.', this: 'Is this the path?',
    bath: 'The dog needs a bath.', then: 'First we pack, then we go.', moth: 'A moth lands on the lamp.',
    them: 'I can see them on the hill.', path: 'The path goes up the hill.', that: 'What is that sound?',
    knock: 'I knock on the door.', write: 'I write a note.', knee: 'Mud splashed on my knee.',
    wrap: 'We wrap the gift.', lamb: 'The lamb runs home.', thumb: 'My thumb is on the map.',
    knit: 'Can you knit a scarf?', wren: 'A wren sang in the tree.', catch: 'Can you catch the ball?',
    badge: 'I pin the badge on my bag.', match: 'The two socks match.', edge: 'We stood at the edge of the pond.',
    pitch: 'We pitch a tent.', bridge: 'We cross the bridge.', stitch: 'One stitch will fix the rip.',
    judge: 'The judge picked a winner.'
  };
  var SYLLABLE_PARTS = {
    basket: ['bas', 'ket'], picnic: ['pic', 'nic'], magnet: ['mag', 'net'], sunset: ['sun', 'set'],
    cabin: ['cab', 'in'], river: ['riv', 'er'], garden: ['gar', 'den'], lantern: ['lan', 'tern'],
    market: ['mar', 'ket'], rabbit: ['rab', 'bit'], silver: ['sil', 'ver'], pocket: ['pock', 'et'],
    ticket: ['tick', 'et'], helmet: ['hel', 'met'], napkin: ['nap', 'kin'], cottage: ['cot', 'tage'],
    harbor: ['har', 'bor'], meadow: ['mead', 'ow'], forest: ['for', 'est'], window: ['win', 'dow'],
    pillow: ['pil', 'low'], kettle: ['ket', 'tle'], teapot: ['tea', 'pot'], candle: ['can', 'dle'],
    blanket: ['blan', 'ket'], feather: ['feath', 'er'], pebble: ['peb', 'ble'], acorn: ['a', 'corn'],
    honey: ['hon', 'ey'], butter: ['but', 'ter'], berry: ['ber', 'ry'], cherry: ['cher', 'ry'],
    copper: ['cop', 'per'], golden: ['gold', 'en'], autumn: ['au', 'tumn'], summer: ['sum', 'mer'],
    winter: ['win', 'ter'], morning: ['morn', 'ing'], evening: ['eve', 'ning'], shadow: ['shad', 'ow'],
    apple: ['ap', 'ple'], water: ['wa', 'ter'], ocean: ['o', 'cean'], coral: ['cor', 'al'],
    weather: ['weath', 'er'], liquid: ['liq', 'uid'], solid: ['sol', 'id'],
    unhappy: ['un', 'hap', 'py'], careful: ['care', 'ful'], hopeless: ['hope', 'less'],
    preview: ['pre', 'view'], disagree: ['dis', 'a', 'gree'], invisible: ['in', 'vis', 'i', 'ble'],
    renewable: ['re', 'new', 'a', 'ble'], microscope: ['mi', 'cro', 'scope'], adapt: ['a', 'dapt'],
    shelter: ['shel', 'ter'], observe: ['ob', 'serve'], survive: ['sur', 'vive'],
    predict: ['pre', 'dict'], compare: ['com', 'pare'], evidence: ['ev', 'i', 'dence'],
    resolve: ['re', 'solve'], habitat: ['hab', 'i', 'tat'], predator: ['pred', 'a', 'tor'],
    gravity: ['grav', 'i', 'ty'], evaporate: ['e', 'vap', 'or', 'ate'], cautious: ['cau', 'tious'],
    analyze: ['an', 'a', 'lyze'], summarize: ['sum', 'mar', 'ize'], justify: ['jus', 'ti', 'fy'],
    contrast: ['con', 'trast'], evaluate: ['e', 'val', 'u', 'ate'],
    unpredictable: ['un', 'pre', 'dict', 'a', 'ble'], reconstruction: ['re', 'con', 'struc', 'tion'],
    transportation: ['trans', 'por', 'ta', 'tion'], disagreement: ['dis', 'a', 'gree', 'ment'],
    autobiography: ['au', 'to', 'bi', 'og', 'ra', 'phy'], thermometer: ['ther', 'mom', 'e', 'ter'],
    chronological: ['chron', 'o', 'log', 'i', 'cal'], beneficial: ['ben', 'e', 'fi', 'cial'], contradict: ['con', 'tra', 'dict']
  };

  // The passage marks are at sentence boundaries in the local narration.
  // They let a child track the line while listening at normal or slower speed.
  // First cues model how to look for evidence. The recorded hints in questions stay available on request.
  var READING_SKILLS = {
    detail: 'Key details', sequence: 'Time and sequence', cause: 'Cause and effect',
    infer: 'Inference', meaning: 'Meaning in context', main: 'Main idea', evidence: 'Supporting evidence'
  };
  var READING_TASKS = [
    {
      title: 'A splash at the pond', picture: 'pond', marks: [0,3.77,7.12,11.55,14.92,18.32],
      packetWords: ['narrow', 'marsh', 'ripple', 'glide', 'shady'],
      shorterWords: ['marsh', 'rings', 'spread'],
      teacherPrompts: ['Imagine a quiet pond. What could make the water move?', 'Retell the splash from a duck’s point of view. Which part did the duck actually see?'],
      wordMeanings: { glide: 'To move smoothly through the water.', spread: 'Moved out from the splash in wider and wider circles.', rings: 'Circles on the surface of the pond.' },
      bigIdea: 'What do you think made the splash? Show what changed before and after it.',
      ideaModel: [3, 6, 'The frog may have jumped. It was sitting still on a stone. Later the ducks saw it glide under a leaf.'],
      packetClues: {
        3: { also: [3] }
      },
      coaching: [
        ['detail', 'Find the frog while it is still sitting. What is under it?'],
        ['cause', 'Picture the top of the water just after the splash. What changes?'],
        ['infer', 'Compare where the frog sat with where the ducks saw it next.']
      ],
      questions: [
        [2, 'Where was the frog before the splash?', 'Look for a place to sit near the shore.', 'The frog sat on a flat stone before Sam stepped closer.'],
        [4, 'Which sentence describes what the splash did to the surface of the pond?', 'Look for the change in the water.', 'Rings spread across the water. The writer shows the splash through its effects.'],
        [5, 'What clue suggests that the frog made the splash?', 'Where did the ducks see the frog next?', 'First the frog was on a stone. Later it swam under a leaf. Those clues suggest it jumped in.']
      ],
      retell: 'Read it again. Pause after “splash.” Show a partner how the frog moved from the stone to the leaf.'
    },
    {
      title: 'The dancing scout', picture: 'bee', marks: [0,7.3,12.05,19.58],
      packetWords: ['scout', 'nectar', 'hive', 'waggle'],
      shorterWords: ['scout', 'nectar', 'pollen', 'waggle'],
      teacherPrompts: ['How could you give directions without speaking or pointing?', 'Trace the scout’s trip, then trace the dance. How do those movements differ?'],
      bigIdea: 'How does one bee help the whole hive after a trip?',
      ideaModel: [2, 3, 'The scout returns to tell the other bees where to go. She uses a dance to show them the way.'],
      packetClues: {
        3: { answer: 'Move forward, shake your body and loop back to start again. Those action words show the dance.' }
      },
      coaching: [
        ['detail', 'The bee drinks one thing and carries another. What stays on her legs?'],
        ['cause', 'Think about the bees waiting at home. What do they need to learn?'],
        ['detail', 'Find the words that tell you how to move your body like the bee.']
      ],
      questions: [
        [0, 'What does the scout collect on her legs?', 'Find the yellow material at the flowers.', 'The scout collects pollen on her legs. She drinks the nectar.'],
        [1, 'Which sentence gives the reason for the flight home?', 'Look for someone who needs information.', 'She returns to tell the other bees where to go.'],
        [3, 'Which line could you use to act out the dance?', 'Look for movement words.', 'The bee shakes, moves forward and loops back. The direction of the dance tells other bees which way to fly relative to the sun.']
      ],
      retell: 'Retell the trip from the flowers to the hive. Explain how a bee can share information without words.'
    },
    {
      title: 'A river of ice', picture: 'ice', marks: [0,6.18,14.16,22.25,31.02,36.25],
      packetWords: ['glacier', 'gravity', 'boulders', 'carve', 'reservoirs'],
      shorterWords: ['glacier', 'gravity', 'valleys'],
      teacherPrompts: ['What could a block of ice leave behind as it slides over dirt?', 'Sketch the valley before and after the ice passes. Label one change you can explain.'],
      wordMeanings: { solid: 'Hard and firm all the way through.' },
      bigIdea: 'How can something that looks still change a whole valley?',
      ideaModel: [3, 4, 'Gravity moves the ice slowly. Rocks in the moving ice scrape a path through the valley.'],
      packetClues: {
        3: { answer: 'Rocks in the moving ice scrape the ground. The shape of the valley is a clue to what the ice did.' }
      },
      coaching: [
        ['cause', 'Follow the snow at the bottom as more layers pile on top.'],
        ['cause', 'What could pull something as heavy as ice down a slope?'],
        ['evidence', 'Imagine looking at the ground after the ice has passed. What marks remain?']
      ],
      questions: [
        [1, 'Which sentence explains how layers of snow become a glacier?', 'Look for pressure on old snow.', 'Fresh snow presses down over many years. The older layers turn into heavy ice.'],
        [2, 'What makes a glacier move even though it looks still?', 'Find the force that pulls the ice downhill.', 'Gravity pulls the ice downhill. Its movement can be hard to see.'],
        [3, 'What evidence shows that ice can change the shape of land?', 'Look for marks left behind in solid rock.', 'Rocks carried in the moving ice scrape the ground and help form wide valleys.']
      ],
      retell: 'Explain one way a glacier can affect a place far downstream. Find two details that support your explanation.'
    },
    {
      title: 'A seed wakes up', picture: 'seed', band: 'early', bandLabel: 'Early \u00b7 Gr 1\u20132', animLabel: 'Sprouting seed animation \u00b7 6 sentences',
      packetWords: ['soil', 'root', 'sprout', 'petals'],
      teacherPrompts: ['What could be happening under the soil before you see a leaf?', 'Draw the seed growing in two directions. What would you miss if you looked only above the ground?'],
      bigIdea: 'How does a tiny seed grow both up and down?',
      ideaModel: [3, 4, 'A root grows down to hold the plant. A sprout grows up toward the light.'],
      packetClues: {
        1: { also: [1], answer: 'Rain brings water to the seed. The seed takes it in and gets bigger.' },
        2: { answer: 'The root grows down into the soil and holds the plant in place.' },
        3: { answer: 'A sunflower opens its gold petals.' }
      },
      coaching: [
        ['cause', 'Think about what a seed can take in while it is still in the dirt.'],
        ['cause', 'Which part of the plant grows down like an anchor?'],
        ['detail', 'Picture the open petals. Find the name of that plant.']
      ],
      marks: [0, 3.6, 7.2, 10.8, 14.4, 18.0], duration: 21.8,
      sentences: [
        'Soft rain falls on dark soil around a tiny seed.',
        'The little seed sips cool water and grows bigger underground.',
        'A pale root grows down to anchor in the earth.',
        'A green sprout climbs through the mud toward the sun.',
        'Two fresh leaves open wide in the warm bright light.',
        'A tall sunflower bud opens its bright golden petals.'
      ],
      questions: [
        [1, 'What helps the tiny seed grow bigger underground?', 'Look for what the little seed sips in the dark soil.', 'The little seed sips cool water, which helps it grow bigger underground.'],
        [2, 'Which sentence tells how the plant holds steady in the earth?', 'Find the part that grows down beneath the soil.', 'A pale root grows down to anchor the sprouting plant in the earth.'],
        [5, 'What kind of flower blooms at the end of the passage?', 'Look at the last sentence for the tall bud that opens.', 'A tall sunflower bud opens its bright golden petals at the end.']
      ],
      retell: 'Retell how the seed wakes up in order. Tell a partner what happens underground first and what opens in the sunlight last.'
    },
    {
      title: 'Lanterns in the night', picture: 'firefly', band: 'early', bandLabel: 'Early \u00b7 Gr 1\u20132', animLabel: 'Firefly meadow animation \u00b7 6 sentences',
      packetWords: ['meadow', 'dusk', 'firefly', 'lanterns'],
      shorterWords: ['beetles', 'dusk', 'lanterns'],
      teacherPrompts: ['Imagine you can only send a flash of light. How could someone answer?', 'Read “bright sparks” and “floating lanterns” again. Why might the writer use both pictures?'],
      wordMeanings: { lanterns: 'Lamps that give off light. The fireflies look like tiny lamps.' },
      bigIdea: 'What message might one firefly send to another? Show how you know.',
      ideaModel: [4, 6, 'One might be saying “Here I am.” Another beetle flashes back, and the light helps them meet.'],
      packetClues: {
        2: { answer: 'A second beetle flashes back. The word “back” shows that it is a reply.' }
      },
      coaching: [
        ['sequence', 'Think about how light the sky is as the beetles start to climb.'],
        ['evidence', 'A reply takes two. Find the flash that comes back.'],
        ['cause', 'Imagine one beetle trying to spot another in the dark. How can a flash help?']
      ],
      marks: [0, 3.6, 7.2, 10.8, 14.4, 18.0], duration: 21.8,
      sentences: [
        'The warm sun sinks low behind the tall meadow grass.',
        'Small brown beetles climb up the green stems at dusk.',
        'One firefly lifts off and flashes a soft gold light.',
        'A second beetle flashes back from across the quiet field.',
        'Dozens of bright sparks dance like floating lanterns over the grass.',
        'Their quiet light helps them find each other in the dark.'
      ],
      questions: [
        [1, 'When do the small brown beetles climb up the green stems?', 'Look at the end of the second sentence for the time of day.', 'The small brown beetles climb up the green stems at dusk, right after the sun sinks low.'],
        [3, 'Which sentence shows that another firefly answered the first light?', 'Look for a second beetle sending a light back across the field.', 'A second beetle flashes back from across the quiet field to answer the first firefly.'],
        [5, 'Why do the fireflies flash their soft gold lights at night?', 'Check the last sentence for how their light helps them.', 'Their quiet light helps the fireflies find each other in the dark.']
      ],
      retell: 'Tell a partner what happens in the meadow as dusk turns to night. Explain why the writer compares fireflies to floating lanterns.'
    },
    {
      title: 'Tide pool neighbors', picture: 'tidepool', band: 'growing', bandLabel: 'Growing \u00b7 Gr 3\u20135', animLabel: 'Tide pool animation \u00b7 6 sentences',
      packetWords: ['cling', 'spiral', 'dart', 'shelter'],
      shorterWords: ['shell', 'sway', 'shelter'],
      teacherPrompts: ['If you were as small as a snail, where might you hide near the ocean?', 'Choose one tide pool neighbor. Describe a change to the pool that might make life harder for it.'],
      sourceNote: 'Here “fresh” means more water from the sea. It is still salty.',
      bigIdea: 'What makes this little pool a good home? Show two things its neighbors need.',
      ideaModel: [3, 6, 'A shell gives the crab a safe hiding place. The water brings food to the pool.'],
      packetClues: {
        2: { related: { 2: 'The sea stars hold on to the rocks. Which animal finds a place to hide?' } },
        3: { also: [5], hint: 'Read the last two sentences. What comes in with the waves?', answer: 'Waves fill the pool with seawater again. The text says the animals get food and shelter.' }
      },
      coaching: [
        ['cause', 'Picture the shore as the waves move away. What stays behind?'],
        ['evidence', 'Look for a small animal using something as a hiding place.'],
        ['cause', 'Follow the water back to the pool. What do the animals gain?']
      ],
      marks: [0, 3.8, 7.6, 11.4, 15.2, 19.0], duration: 23.0,
      sentences: [
        'Ocean waves pull far back and leave a clear rocky pool behind.',
        'Bright orange sea stars cling tightly to damp stone walls.',
        'A small crab hides inside an empty spiral shell for safety.',
        'Green sea plants sway gently as tiny fish dart past the rocks.',
        'Soon cool waves roll back up the shore and fill the pool.',
        'Fresh water brings food and shelter to every neighbor in the rock pool.'
      ],
      questions: [
        [0, 'How does the rocky tide pool form along the shore?', 'Look at what the ocean waves leave behind when they pull back.', 'When ocean waves pull far back, they leave a clear rocky pool trapped along the shore.'],
        [2, 'Which sentence shows how one tide pool animal stays safe?', 'Find the animal using an empty shell in the rock pool.', 'A small crab hides inside an empty spiral shell for safety.'],
        [5, 'Why are returning ocean waves important for tide pool neighbors?', 'Check the last sentence for two things fresh water brings.', 'Returning waves bring fresh water, food, and shelter to every neighbor living in the rock pool.']
      ],
      retell: 'Explain how the tide pool changes from low water to high water. Name three neighbors that share the rock pool.'
    },
    {
      title: 'Beavers build a dam', picture: 'beaver', band: 'fluent', bandLabel: 'Fluent \u00b7 Gr 4\u20136', animLabel: 'Forest stream & beaver animation \u00b7 6 sentences',
      packetWords: ['creek', 'dam', 'lodge', 'wetland'],
      shorterWords: ['creek', 'dam', 'shelter'],
      teacherPrompts: ['What might happen if something blocked a fast stream?', 'Trace the creek before and after the dam. Where might a duck settle? Why?'],
      wordMeanings: { branch: 'A woody part that grows out from the trunk of a tree.', branches: 'Woody parts that grow out from the trunk of a tree.', solid: 'Strong enough to hold back the water.' },
      bigIdea: 'How could one builder change the lives of other animals?',
      ideaModel: [4, 6, 'The dam slows the creek into a pond where other animals find food and shelter.'],
      packetClues: {
        1: { answer: 'The beaver piles up branches, stones and mud.' },
        2: { hint: 'Look for what happens to the water behind the dam.', answer: 'The dam slows the creek. Water gathers behind it and makes a calm pond.' },
        3: { answer: 'The new pond gives ducks, frogs and fish food and shelter.' }
      },
      coaching: [
        ['detail', 'Find a list of things the beaver could move and pile up.'],
        ['cause', 'Picture the water on the upstream side of the wall. How has its speed changed?'],
        ['evidence', 'Look for other animals arriving. What can they get in their new home?']
      ],
      marks: [0, 3.9, 7.8, 11.7, 15.6, 19.5], duration: 23.6,
      sentences: [
        'A swift mountain creek flows past tall maple and pine trees along rocky banks.',
        'A busy brown builder with a flat tail chews through a strong branch and pulls it into the water.',
        'It stacks heavy branches, wet stones, and thick mud across the narrow stream to form a dam.',
        'The solid wall traps the rushing creek, and rising water pools behind it into a calm wide pond.',
        'Inside the deep pond, this furry swimmer makes a safe dome lodge with a hidden underwater door.',
        'Soon ducks, frogs, and tiny fish find fresh food and steady shelter inside the new wetland.'
      ],
      questions: [
        [2, 'Which three materials are stacked together to form the dam?', 'Look at the third sentence for the list stacked across the narrow stream.', 'The builder stacks heavy branches, wet stones, and thick mud across the narrow stream.'],
        [3, 'How does the dam change the fast mountain creek?', 'Check what happens to the rushing water behind the solid wall.', 'The solid wall traps the rushing creek so rising water pools behind it into a calm wide pond.'],
        [5, 'Which sentence explains how other wetland neighbors benefit from the new pond?', 'Look at the final sentence for three animals that move in.', 'Ducks, frogs, and tiny fish find fresh food and steady shelter inside the new wetland.']
      ],
      retell: 'Explain how a beaver dam changes a fast creek into a wetland habitat. Include two materials used in the dam and two neighbors that benefit.'
    },
    {
      title: 'Journey of a raindrop', picture: 'watercycle', band: 'fluent', bandLabel: 'Fluent \u00b7 Gr 4\u20136', animLabel: 'Cloud & water cycle animation \u00b7 6 sentences',
      packetWords: ['vapor', 'peaks', 'breeze', 'creeks'],
      shorterWords: ['vapor', 'moss', 'creeks'],
      teacherPrompts: ['If a puddle dries up, where could its water go?', 'Start at a different point in the journey. Can you still get back to where you started?'],
      bigIdea: 'Why could you tell this story in a circle? Show where two parts of the journey meet.',
      ideaModel: [2, 6, 'Water rises from the lake and later flows back into it. The trip can begin again.'],
      packetClues: {
        1: { answer: 'Some water rises as vapor. It is still water even though you cannot see it.' },
        3: { answer: 'Creeks carry the water back to the lake where the trip began.' }
      },
      coaching: [
        ['sequence', 'Follow a drop as it leaves the warm surface. Which way does it go?'],
        ['detail', 'Picture the air where the drops meet. How does it feel?'],
        ['sequence', 'Remember where the water started. Find the words that bring it back.']
      ],
      marks: [0, 3.9, 7.8, 11.7, 15.6, 19.5], duration: 23.6,
      sentences: [
        'The bright summer sun shines down, warming the blue surface of a wide lake.',
        'Invisible water vapor floats softly up from the warm lake into the open sky.',
        'High in the cool air, tiny water drops gather together to form a fluffy silver cloud.',
        'A steady mountain wind moves the heavy gray cloud across the sky and over tall rocky peaks.',
        'Soon cool raindrops tumble down through the breeze onto green hills, soft moss, and pine trees.',
        'Clear mountain creeks join together, rushing back downhill to fill the wide blue lake again.'
      ],
      questions: [
        [1, 'What happens to lake water right after the summer sun warms the surface?', 'Look at the second sentence for what floats softly up into the open sky.', 'Warm lake water turns into invisible water vapor that floats softly up into the open sky.'],
        [2, 'Where do tiny water drops gather to form a fluffy silver cloud?', 'Check the start of the third sentence for the temperature of the air.', 'High in the cool air, tiny water drops gather together to form a fluffy silver cloud.'],
        [5, 'Which sentence completes the full circle back to where the journey began?', 'Look at the final sentence to see how rainwater returns to the lake.', 'Clear mountain creeks join together and rush back downhill to fill the wide blue lake again.']
      ],
      retell: 'Trace the full journey of a raindrop from the lake to the clouds and back again. Name each step in order.'
    },
    {
      title: 'The owl at twilight', picture: 'owl', band: 'fluent', bandLabel: 'Fluent \u00b7 Gr 4\u20136', animLabel: 'Pine woods & owl animation \u00b7 6 sentences',
      packetWords: ['twilight', 'hollow', 'rustle', 'feathers'],
      shorterWords: ['dusk', 'hollow', 'rustle'],
      teacherPrompts: ['What could help an animal find its way when the light fades?', 'Tell the flight as a series of sounds. Where would you leave a pause for silence?'],
      sourceNote: 'This is a story owl. The tufts on some owls are feathers.',
      bigIdea: 'How do two parts of the body help an owl fly at night?',
      ideaModel: [3, 4, 'Soft feathers help the owl fly quietly. Its ears can pick up a faint rustle in the grass.'],
      packetClues: {
        2: { answer: 'The owl hears a rustle in the grass. The sound is the clue.' },
        3: { answer: 'The flight ends on a wooden fence post.' }
      },
      coaching: [
        ['cause', 'Which part of the owl changes the sound its wings make?'],
        ['infer', 'Imagine being the owl. What tiny sign of movement could you sense in the dark?'],
        ['detail', 'Follow the flight. What do the feet of the owl touch at the end?']
      ],
      marks: [0, 3.9, 7.8, 11.7, 15.6, 19.5], duration: 23.6,
      sentences: [
        'Long purple shadows stretch slowly across the quiet pine woods at twilight.',
        'Inside a hollow oak tree, a snowy brown owl opens its wide golden eyes.',
        'Soft feathers help its wide wings lift smoothly into the cool night air without a sound.',
        'Sharp ears turn quickly toward a faint rustle hidden in the tall meadow grass.',
        'The owl flies silently across the silver field and lands gently on a wooden fence post.',
        'High above the calm dark valley, a bright round moon watches over the quiet woods below.'
      ],
      questions: [
        [2, 'What detail explains how the owl moves through the night air without a sound?', 'Look at the first two words of the third sentence.', 'Soft feathers help the owl\u2019s wide wings lift smoothly without making a sound.'],
        [3, 'How does the owl notice something moving in the tall meadow grass?', 'Find which sense the owl uses in the fourth sentence.', 'Sharp ears turn quickly toward a faint rustle hidden in the tall meadow grass.'],
        [4, 'Where does the owl land after flying silently across the silver field?', 'Check the end of the fifth sentence for the owl\u2019s resting spot.', 'The owl lands gently on a wooden fence post beside the silver field.']
      ],
      retell: 'Retell the owl\u2019s twilight flight from the hollow oak to the wooden fence post. Name two special traits that help the owl at night.'
    },
    {
      title: 'The red hen at the pond', picture: 'redhen', band: 'early', bandLabel: 'Early \u00b7 Gr 1\u20132', animLabel: 'Farm pond & red hen animation \u00b7 4 sentences',
      packetWords: ['hen', 'peck', 'hut'],
      teacherPrompts: ['What might a hen find on a trip to a pond?', 'Use one word for how the bug might feel. Show which part of the story gave you that idea.'],
      wordMeanings: { hen: 'A female chicken.' },
      bigIdea: 'What would the bug tell a friend about the hen?',
      ideaModel: [2, 3, '“I fell in a cup. The hen let me hop away!”'],
      packetClues: {
        2: { also: [3], answer: 'The bug falls into a cup in the mud. Then the hen lets it hop away.' },
        3: { answer: 'The hen lets the bug hop away without a peck.' }
      },
      coaching: [
        ['detail', 'Find the hen sitting still. What is under her?'],
        ['sequence', 'Find the bug in the mud. How did it get there?'],
        ['infer', 'Look at what the hen does. Can the bug still hop away?']
      ],
      marks: [0, 3.814, 7.393, 11.703], duration: 14.838,
      wordMarks: [
        [0, 294, 607, 909, 1339, 1536, 1652, 1919, 2465, 2697, 2813],
        [0, 314, 686, 1081, 1568, 1963, 2079, 2439, 2590, 2695],
        [0, 366, 679, 981, 1155, 1469, 1782, 1898, 2736, 3050, 3305, 3444],
        [0, 440, 591, 823, 1125, 1462, 1856, 2019, 2216, 2576]
      ],
      sentences: [
        'A red hen sat on a wet log by the pond.',
        'A big bug fell into a cup in the mud.',
        'The red hen did not peck the bug. She let it hop!',
        'Then the red hen ran back to her warm hut.'
      ],
      questions: [
        [0, 'Where does the red hen sit?', 'Look at the first sentence for a place by the pond.', 'The red hen sits on a wet log by the pond.'],
        [1, 'What happens to the big bug?', 'Look for what the bug fell into.', 'The big bug falls into a cup in the mud.'],
        [2, 'How is the red hen kind to the bug?', 'Check what the hen does not do.', 'She does not peck the bug. The bug can hop out.']
      ],
      retell: 'Tell what happens to the bug. Then tell where the red hen goes at the end.'
    },
    {
      title: 'Frog on the pine trail', picture: 'pinetrail', band: 'early', bandLabel: 'Early \u00b7 Gr 1\u20132', animLabel: 'Pine trail & frog animation \u00b7 4 sentences',
      packetWords: ['slick', 'stump', 'clump'],
      shorterWords: ['trail', 'slick', 'stump'],
      wordMeanings: { trail: 'A path across the land.' },
      teacherPrompts: ['Show two different ways a frog might move.', 'Read the busiest part and the quietest part aloud or point to each. Which words set the pace?'],
      bigIdea: 'How does a busy trip turn into a quiet one for the frog?',
      ideaModel: [2, 4, 'The frog slips with a splash, then rests on the grass.'],
      packetClues: {
        1: { answer: 'The frog hops on the pine trail.' },
        2: { answer: 'The rock is slick, so the frog slips off it.' },
        3: { answer: 'The frog sleeps on soft grass.' }
      },
      coaching: [
        ['detail', 'Follow the first hop. Where does the frog land?'],
        ['cause', 'What was under the frog when it slipped?'],
        ['detail', 'Where does the frog stop moving and rest?']
      ],
      marks: [0, 4.023, 9.822, 15.282], duration: 19.252,
      wordMarks: [
        [0, 268, 767, 1255, 1766, 2184, 2555, 2683, 3043],
        [0, 1032, 2320, 2482, 3144, 3492, 3852, 3992, 4375, 4851],
        [0, 584, 1496, 1867, 2460, 2831, 3179, 3795, 4387, 4549],
        [0, 257, 791, 1395, 1871, 2045, 2150, 2637, 3020, 3160]
      ],
      sentences: [
        'A brisk green frog hopped onto the pine trail.',
        'Plop! Splash! The frog slid off a slick flat rock.',
        'Clap, clap! Trent spotted ten bright stars past the stump.',
        'The glad frog slept on a soft clump of grass.'
      ],
      questions: [
        [0, 'Where does the frog hop at the start?', 'Look for a place in the first sentence.', 'The brisk green frog hops onto the pine trail.'],
        [1, 'Why does the frog fall in with a splash?', 'Find what the frog slid off.', 'The frog slides off a slick flat rock and lands with a splash.'],
        [3, 'Where does the frog sleep?', 'Look for a soft place in the last sentence.', 'The glad frog slept on a soft clump of grass.']
      ],
      retell: 'Tell the story of the frog from the trail to the grass. What does Trent see?'
    },
    {
      title: 'Kate and the kite', picture: 'kite', band: 'early', bandLabel: 'Early \u00b7 Gr 1\u20132', animLabel: 'Lake & kite animation \u00b7 4 sentences',
      packetWords: ['lane', 'kite'],
      shorterWords: ['kite', 'rope', 'waves'],
      wordMeanings: { rope: 'Thick cord made of strands twisted together.', waves: 'Moving ridges of water on the lake.' },
      teacherPrompts: ['What do you need to fly a kite?', 'Find a word that rhymes with “lake.” How does it help you tell the end of the story?'],
      bigIdea: 'What would you draw to show the friends had a good day?',
      ideaModel: [2, 4, 'Dave gives Kate a kite. They share cake and smile back home.'],
      packetClues: {
        2: { answer: 'The kite flies high at noon.' },
        3: { answer: 'At home they eat cake and smile. Their smiles are a clue to how they feel.' }
      },
      coaching: [
        ['detail', 'Two people are there. Which one hands something to the other?'],
        ['sequence', 'Find the kite up in the sky. Which word tells the time?'],
        ['infer', 'How do their faces show how they feel back home?']
      ],
      marks: [0, 4.023, 8.202, 12.016], duration: 16.144,
      wordMarks: [
        [0, 456, 793, 967, 1350, 1734, 2001, 2128, 2488, 2953, 3092, 3220],
        [0, 561, 967, 1350, 1467, 1838, 2268, 2430, 2558, 2895, 3231],
        [0, 315, 664, 1058, 1465, 1767, 1883, 2347, 2753, 2928],
        [0, 507, 1180, 1551, 1726, 2085, 2376, 2817, 3119, 3339]
      ],
      sentences: [
        'Kate rode her fine bike down the pine lane to the lake.',
        'Dave gave Kate a wide kite with a long white rope.',
        'The kite rose high above the huge waves at noon.',
        'Back home, Kate and Dave ate warm cake and smiled.'
      ],
      questions: [
        [1, 'Who gives Kate the kite?', 'Look for the name of a friend.', 'Dave gives Kate a wide kite with a long white rope.'],
        [2, 'When does the kite go high above the waves?', 'Look for a time of day.', 'The kite rose high above the huge waves at noon.'],
        [3, 'Which sentence shows that Kate and Dave had a good day?', 'Check what they do back home.', 'Back home, Kate and Dave eat warm cake and smile.']
      ],
      retell: 'Tell what Kate does first, next and last. Why do you think she smiled?'
    },
    {
      title: 'Rain day at the boat bay', picture: 'rainbay', band: 'early', bandLabel: 'Early \u00b7 Gr 1\u20132', animLabel: 'Boat bay in the rain animation \u00b7 4 sentences',
      packetWords: ['bay', 'pier', 'pane'],
      shorterWords: ['bay', 'pier', 'bow'],
      wordMeanings: { bow: 'The front of a boat.' },
      teacherPrompts: ['Where might you watch the rain and stay dry?', 'Which sounds or sights would you notice from each spot? Act out the change of place.'],
      bigIdea: 'What would you draw in two pictures of this rainy day, one by the bay and one indoors?',
      ideaModel: [2, 4, 'Dean waits at the pier. Later the group eats toast as rain taps the window.'],
      packetClues: {
        1: { answer: 'Dean waits by the pier to see a sailboat.' },
        3: { answer: 'They eat peach toast while the rain taps on the window.' }
      },
      coaching: [
        ['cause', 'What does Dean hope will come into view?'],
        ['detail', 'Picture the people waving. What color can you see on them?'],
        ['detail', 'Listen for rain on the window. What food goes with that sound?']
      ],
      marks: [0, 4.206, 8.411, 12.852], duration: 17.189,
      wordMarks: [
        [0, 467, 839, 1384, 1942, 2534, 2859, 2986, 3358],
        [0, 568, 940, 1253, 1346, 1811, 2171, 2472, 2647, 2914, 3053],
        [0, 445, 770, 1141, 1548, 1676, 2093, 2558, 2767, 3196, 3440, 3568],
        [0, 515, 712, 1060, 1385, 1815, 2256, 2546, 2686, 3127, 3580, 3696]
      ],
      sentences: [
        'Gray rain clouds floated slowly over the calm bay.',
        'Dean waited near the green oak pier to see the sailboat.',
        'Each team member wore a yellow coat and waved from the bow.',
        'Later they ate sweet peach toast while the rain tapped the pane.'
      ],
      questions: [
        [1, 'Why does Dean wait near the pier?', 'Look for what Dean wants to see.', 'Dean waits near the green oak pier to see the sailboat.'],
        [2, 'What does each team member wear?', 'Look for a color and something to wear.', 'Each team member wears a yellow coat and waves from the bow.'],
        [3, 'What do they eat while it rains?', 'Look for the food in the last sentence.', 'They eat sweet peach toast while the rain taps the pane.']
      ],
      retell: 'Tell what happens on the bay in the rain. Then tell what they do inside.'
    },
    {
      title: 'The star lighthouse', picture: 'lighthouse', band: 'growing', bandLabel: 'Growing \u00b7 Gr 3\u20135', animLabel: 'Harbor lighthouse animation \u00b7 4 sentences',
      packetWords: ['harbor', 'beam', 'keeper'],
      shorterWords: ['harbor', 'keeper', 'beam'],
      teacherPrompts: ['What could help a boat come home when the coast is hard to see?', 'Give the keeper two jobs for the night. Explain which line makes each job important.'],
      wordMeanings: { beam: 'A line of light from the lantern.', keeper: 'The person who looks after the lighthouse.' },
      bigIdea: 'How could a boat find its way in the storm? Use what someone could hear and see.',
      ideaModel: [2, 3, 'The horn warns the boats. The keeper points the lantern beam south.'],
      packetClues: {
        2: { answer: 'The keeper points the beam south.' },
        3: { answer: 'The port is calm by morning. That is a change from the storm.' }
      },
      coaching: [
        ['detail', 'Imagine closing your eyes in the storm. What warning can you hear?'],
        ['detail', 'Trace the light from the lantern. Which way does it go?'],
        ['infer', 'Compare the port at night and in the morning. What has changed?']
      ],
      marks: [0, 4.859, 8.829, 12.957], duration: 17.058,
      wordMarks: [
        [0, 422, 932, 1060, 1676, 1815, 2152, 2895, 3301, 3533, 3847],
        [0, 503, 898, 1014, 1362, 1722, 2105, 2523, 2790, 2906],
        [0, 294, 515, 863, 1420, 1966, 2163, 2535, 3034],
        [0, 306, 1072, 1559, 2105, 2651, 2976, 3104, 3440]
      ],
      sentences: [
        'Far past the harbor, a tall lighthouse stood near dark rocks.',
        'Roy heard the loud horn warn boats through the storm.',
        'With her sharp lantern beam, the keeper pointed south.',
        'At morning, joyful gulls circled over the calm port.'
      ],
      questions: [
        [1, 'What sound helps warn the boats?', 'Look for something loud in the storm.', 'A loud horn can warn boats through the storm.'],
        [2, 'What does the keeper do with the light?', 'Find the way the keeper points the beam.', 'The keeper points the sharp lantern beam south.'],
        [3, 'Which sentence shows that the storm is over?', 'Look for a new time of day and a calm place.', 'By morning, joyful gulls circle over the calm port.']
      ],
      retell: 'Explain two ways the lighthouse helps boats. Then tell how the port changes by morning.'
    },
    {
      title: 'Sunset at the observatory', picture: 'observatory', band: 'growing', bandLabel: 'Growing \u00b7 Gr 3\u20135', animLabel: 'Observatory at sunset animation \u00b7 4 sentences',
      packetWords: ['dome', 'planets', 'sketched'],
      teacherPrompts: ['What would you pack for a trip to look at the night sky?', 'Add a caption to Maya’s sketch. Which details come from the text and which did you imagine?'],
      wordMeanings: { rustled: 'Made a soft sound as the leaves moved.' },
      bigIdea: 'How could an object in the basket help someone remember the night sky?',
      ideaModel: [1, 4, 'Maya packed a notebook and drew Saturn. She could look at her sketch to remember the night.'],
      packetClues: {
        1: { answer: 'Maya packs a notebook in her basket.' },
        3: { answer: 'Maya draws Saturn. To sketch is to draw.' }
      },
      coaching: [
        ['sequence', 'Picture the moment before sunset. What goes into the basket?'],
        ['meaning', 'Find the comparison. What does the word “like” help you picture?'],
        ['detail', 'Look for a word that means “drew.” What went on the paper?']
      ],
      marks: [0, 4.859, 9.561, 14.629], duration: 18.704,
      wordMarks: [
        [0, 584, 1316, 1652, 2082, 2152, 2674, 3138, 3301, 3777],
        [0, 224, 712, 1223, 1734, 1861, 2244, 2697, 3115, 3243, 3730],
        [0, 689, 840, 1281, 1919, 2535, 2964, 3347, 3754],
        [0, 538, 1083, 1606, 1803, 2384, 2523, 2616, 3057, 3417]
      ],
      sentences: [
        'Before sunset, Maya packed a notebook inside her canvas basket.',
        'A gentle breeze rustled the maple leaves along the hilltop garden.',
        'Inside the silver dome, planets appeared like tiny lanterns.',
        'Maya sketched Saturn and smiled at the quiet autumn sky.'
      ],
      questions: [
        [0, 'How does Maya get ready before sunset?', 'Look for what she packs.', 'Maya packs a notebook inside her canvas basket.'],
        [2, 'What do the planets look like from inside the dome?', 'Look for the word like.', 'Inside the silver dome, the planets look like tiny lanterns.'],
        [3, 'What does Maya draw?', 'Check the last sentence for the name of a planet.', 'Maya draws Saturn and smiles at the quiet autumn sky.']
      ],
      retell: 'Describe the evening from sunset to night. What does Maya see, and what does she draw?'
    },
    {
      title: 'The trail builders', picture: 'trailcrew', band: 'fluent', bandLabel: 'Fluent \u00b7 Gr 4\u20136', animLabel: 'Mountain trail crew animation \u00b7 4 sentences',
      packetWords: ['runoff', 'unsteady', 'reconstructed', 'dependable'],
      shorterWords: ['steep', 'uneven', 'brook'],
      teacherPrompts: ['Picture a trail after heavy rain. What would you check before a hike?', 'Give a new volunteer a reason for each change. Which problem might return after another storm?'],
      wordMeanings: { solid: 'Strong and steady under your feet.', uneven: 'Higher in some places and lower in others.', steep: 'Going up or down sharply.' },
      bigIdea: 'What made the new crossing a better choice for people on foot?',
      ideaModel: [2, 3, 'Water had left the wooden bridges unsteady. Stone steps gave people a solid place to put their feet.'],
      packetClues: {
        1: { answer: 'Water made the wooden bridges shaky and uneven.' },
        2: { answer: 'The crew built stone steps across the brook.' },
        3: { answer: 'The hikers feel thankful because they can walk safely.' }
      },
      coaching: [
        ['cause', 'Find what the rushing water changed. Would the bridges feel safe to walk on?'],
        ['detail', 'Picture the new way across the water. What would your feet touch?'],
        ['infer', 'Imagine walking on the new trail. Which words show a feeling?']
      ],
      marks: [0, 5.381, 10.083, 15.595], duration: 20.584,
      wordMarks: [
        [0, 213, 712, 1385, 1734, 2233, 2372, 2686, 3092, 3742, 4183],
        [0, 491, 967, 1408, 1606, 1943, 2291, 2767, 3405, 3661],
        [0, 549, 1373, 1524, 1884, 2743, 3184, 3672, 4113, 4519, 4624],
        [0, 607, 979, 1617, 1792, 1908, 2453, 3162, 3568, 3835, 3951, 4125]
      ],
      sentences: [
        'A helpful volunteer crew previewed the steep rocky footpath before sunrise.',
        'Heavy spring runoff had made wooden bridges unsteady and uneven.',
        'Working carefully, the team reconstructed solid stone steps across the brook.',
        'Hikers felt thankful for a clear, dependable trail up to the overlook.'
      ],
      questions: [
        [1, 'What was wrong with the wooden bridges?', 'Look for what heavy spring water did.', 'Heavy spring runoff made the wooden bridges unsteady and uneven.'],
        [2, 'What did the team make across the brook?', 'Find something made of stone.', 'The team made solid stone steps across the brook.'],
        [3, 'How do the hikers feel about the new trail?', 'Look for the word that tells how they felt.', 'The hikers feel thankful for a clear trail they can trust.']
      ],
      retell: 'Explain the problem on the trail. Then tell how the crew fixed it.'
    },
    {
      title: 'Cooler city blocks', picture: 'cityblocks', band: 'fluent', bandLabel: 'Fluent \u00b7 Challenge', animLabel: 'City street trees animation \u00b7 4 sentences',
      packetWords: ['asphalt', 'saplings', 'moisture', 'urban'],
      shorterWords: ['shade', 'degrees', 'energy'],
      teacherPrompts: ['Compare two places on a hot day, one in shade and one in sun. What would you measure?', 'The passage says “ten degrees.” What would you need to know before comparing it with a thermometer reading?'],
      sourceNote: 'Practice example. The text does not give a temperature scale.',
      wordMeanings: { dependable: 'Available when it is needed.', shade: 'To block sunlight from reaching a place.', degrees: 'Units that tell how hot or cold something is.', energy: 'What makes things run, like electricity for fans.' },
      bigIdea: 'Why does the plan for a cooler block need people as well as trees?',
      ideaModel: [2, 3, 'Tree shade cools the sidewalk. Students monitor rainfall to help the new trees survive.'],
      packetRetell: 'In this example, how do trees change a city block? Use two details. What would you ask about the temperature measurement?',
      packetClues: {
        1: { answer: 'The maps show that blocks with no trees stay hot after sunset.' },
        2: { also: [4], answer: 'In this example, shade cools the sidewalk by ten degrees. The trees also help save energy.' },
        3: { answer: 'New trees need water. Knowing how much rain fell can help the team decide when to water them.' }
      },
      coaching: [
        ['evidence', 'Picture the street once the sun goes down. What do the maps reveal?'],
        ['cause', 'Look for a measurement that changes once a sidewalk has shade.'],
        ['cause', 'Think like the watering team. What do new trees need, and how can rain help?']
      ],
      marks: [0, 6.322, 13.584, 20.767], duration: 26.984,
      wordMarks: [
        [0, 549, 1176, 1559, 2070, 2268, 2755, 3359, 3812, 4206, 4485, 4845, 5228],
        [0, 360, 929, 1718, 2032, 2496, 2763, 3274, 3541, 4214, 4621, 5410, 5851, 6107],
        [0, 482, 888, 1399, 2061, 2363, 3025, 3744, 4255, 4789, 5196, 5614, 6078],
        [0, 573, 944, 1571, 2047, 2453, 2895, 3417, 3730, 4148, 4787, 5182, 5426]
      ],
      sentences: [
        'Summer satellite maps reveal that treeless asphalt blocks trap heat long after sunset.',
        'When crews reconstruct bare curbs into planted tree pits, shaded sidewalks drop ten degrees.',
        'Because newly planted saplings need dependable moisture, student watering teams track weekly rainfall.',
        'Simple urban forestry plans lower energy demand while making neighborhood walks more comfortable.'
      ],
      questions: [
        [0, 'What do the maps show about blocks with no trees?', 'Look for what the blocks trap after sunset.', 'City blocks with no trees trap heat long after sunset.'],
        [1, 'What changes when crews plant trees along bare curbs?', 'Look for a number of degrees.', 'The shaded sidewalks drop ten degrees.'],
        [2, 'Why do student teams track the rain each week?', 'Find what new trees need.', 'New trees need water, so student teams track how much rain falls each week.']
      ],
      retell: 'Explain how new trees cool a city block. Use two facts from the passage.'
    },
    {
      title: 'Bringing back the river fish', picture: 'alewife', band: 'fluent', bandLabel: 'Fluent \u00b7 Challenge', animLabel: 'River fish run animation \u00b7 4 sentences',
      packetWords: ['alewives', 'migrate', 'obstructed', 'fishways'],
      shorterWords: ['alewives', 'dams', 'volunteers'],
      wordMeanings: { dams: 'Walls built across rivers to hold back water.' },
      teacherPrompts: ['Trace a path from the ocean to a pond. What could interrupt a fish’s trip?', 'What would you ask the fish counters about the years before the project? Why would that help?'],
      sourceNote: 'Practice example. The text does not name a river or give the original count.',
      bigIdea: 'What makes a convincing case that the river project worked?',
      ideaModel: [3, 4, 'Volunteers counted many fish returning after the new route opened. I would also ask how many came back before the work.'],
      packetClues: {
        2: { answer: 'The engineers built a gently sloping path of rocks for fish.' },
        3: { answer: 'In this example, volunteers counted hundreds of thousands of returning fish. What earlier count would help you compare?' }
      },
      coaching: [
        ['cause', 'Imagine a fish trying to swim up the river. What stood in its way?'],
        ['detail', 'Look for what the crew put in place to give fish a way through.'],
        ['evidence', 'How could volunteers tell whether more fish were making the trip?']
      ],
      marks: [0, 6.374, 13.087, 19.252], duration: 25.13,
      wordMarks: [
        [0, 422, 1072, 1571, 2314, 2883, 3127, 3545, 3881, 4137, 4799, 5240, 5367],
        [0, 526, 1141, 1594, 1896, 2523, 3371, 3730, 4288, 4624, 5077, 5437, 5553, 5635],
        [0, 909, 1641, 2198, 2778, 2987, 3684, 4183, 4682, 4984],
        [0, 451, 927, 1693, 2274, 2819, 3481, 3911, 4015, 4538, 4677, 5153]
      ],
      sentences: [
        'Each spring, silver alewives migrate from ocean bays into freshwater ponds to spawn.',
        'Old concrete dams once obstructed rivers, cutting historic fish runs down to a fraction.',
        'Engineers extracted collapsed culverts and constructed gently sloped rock fishways.',
        'Within five seasons, volunteer counters documented hundreds of thousands of returning fish.'
      ],
      questions: [
        [1, 'What blocked the rivers and cut the fish runs?', 'Look for something old and hard.', 'Old concrete dams blocked the rivers and cut the fish runs.'],
        [2, 'What did the engineers build to help the fish?', 'Find something made of rock.', 'The engineers built rock fishways with a gentle slope.'],
        [3, 'Which sentence shows that the work helped?', 'Look for how many fish came back.', 'Within five seasons, hundreds of thousands of fish came back.']
      ],
      retell: 'Explain the problem, the change and the result for the river fish.'
    },
    {
      title: 'Stories inside tree rings', picture: 'treerings', band: 'fluent', bandLabel: 'Fluent \u00b7 Challenge', animLabel: 'Tree ring archive animation \u00b7 4 sentences',
      packetWords: ['archive', 'drought', 'beams', 'dendrochronology'],
      shorterWords: ['rings', 'beams', 'centuries'],
      teacherPrompts: ['Think of something old that might hold a record of the weather. What could you look for?', 'The text links narrow rings to dry years. What else would a scientist check before drawing that conclusion?'],
      sourceNote: 'Cold can also slow the growth of a tree. What was the weather like?',
      wordMeanings: { beams: 'Long pieces of wood that hold up part of a building.', survive: 'To last for a long time without falling apart.', centuries: 'Periods of a hundred years each.', rings: 'Circles of wood that show how a tree grew over time.' },
      bigIdea: 'How can a piece of an old building tell a weather story?',
      ideaModel: [2, 4, 'In this example, dry years can leave narrow rings. Old rafters preserve these clues long after the tree was cut.'],
      packetRetell: 'What might wide and narrow tree rings tell us? What else could help us check the weather long ago?',
      packetClues: {
        2: { hint: 'Look in the second sentence for the kind of ring the author links to dry weather.', answer: 'A narrow ring can be a clue to a dry year. Cold can slow growth too.' },
        3: { answer: 'The wood can last for centuries. Its rings give clues about weather before people had weather stations.' }
      },
      coaching: [
        ['detail', 'Picture a cut across the trunk. Which mark comes back each growing season?'],
        ['meaning', 'Compare wide and narrow rings. What change in rainfall goes with each?'],
        ['cause', 'Compare the age of the wood with the time people have kept weather records.']
      ],
      marks: [0, 6.949, 13.244, 20.506], duration: 28.317,
      wordMarks: [
        [0, 526, 967, 1420, 1861, 1954, 2511, 2813, 3382, 3463, 3754, 4346, 4880, 4984, 5820],
        [0, 445, 886, 1490, 1989, 2801, 3208, 3603, 3974, 4450, 4973, 5321],
        [0, 343, 935, 1666, 1910, 2490, 2978, 3315, 4023, 4882, 5265, 5869],
        [0, 549, 898, 1559, 2047, 2244, 3092, 4276, 4926, 5344, 5878, 6168, 6633, 6923]
      ],
      sentences: [
        'Every growth season leaves a distinct ring inside a tree trunk, forming a biological archive.',
        'Wide rings indicate abundant rainfall, whereas narrow rings record prolonged drought years.',
        'By matching overlapping ring patterns across timber beams, scientists build precise chronologies.',
        'Because wooden rafters survive for centuries, dendrochronology extends climate records far beyond weather stations.'
      ],
      questions: [
        [0, 'What does every growth season leave inside a tree?', 'Look for a shape inside the trunk.', 'Every growth season leaves a ring inside the tree trunk.'],
        [1, 'What do narrow rings tell us about the weather?', 'Look at the second half of the sentence.', 'Narrow rings tell us about long dry years.'],
        [3, 'Why do old wooden rafters help us learn about past weather?', 'Look for how long the wood can last.', 'Wooden rafters last for hundreds of years, so their rings are older than weather stations.']
      ],
      retell: 'Explain how tree rings help us learn about the past. Tell what wide and narrow rings mean.'
    },
    {
      title: 'Testing an oyster reef', picture: 'oysterreef', band: 'fluent', bandLabel: 'Fluent \u00b7 Challenge', animLabel: 'Oyster reef shoreline animation \u00b7 4 sentences',
      packetWords: ['empirical', 'sensors', 'corroborated', 'salinity'],
      shorterWords: ['reefs', 'sensors', 'levels'],
      teacherPrompts: ['How could you tell whether a barrier changes the size of a wave?', 'Which two places would you compare? What would you need to know before applying the percentage to a different coast?'],
      sourceNote: 'Practice example. Wave height and wave energy are different measures.',
      wordMeanings: { evidence: 'Measurements that help answer a question.', corroborated: 'Gave more support to an idea.', levels: 'Here, how much salt is in the water.' },
      bigIdea: 'Why did the team need readings from two different places?',
      ideaModel: [2, 3, 'The team compared banks with and without shelter. The wave readings helped them judge the effect of the reef.'],
      packetClues: {
        2: { answer: 'The teams compared two places. They put sensors behind reefs and by muddy banks with no reef.' },
        3: { answer: 'In this test, the oyster beds took in nearly forty percent of the incoming wave energy.' }
      },
      coaching: [
        ['detail', 'What question did the team need to answer before it could draw a conclusion?'],
        ['detail', 'Find the two places the team would need to compare.'],
        ['evidence', 'Look for a measurement of how much energy the reef took out of a wave.']
      ],
      marks: [0, 7.027, 13.819, 21.891], duration: 29.257,
      wordMarks: [
        [0, 607, 1269, 1803, 2453, 3022, 3394, 3672, 4206, 4682, 5124, 5588, 6006],
        [0, 712, 1200, 1617, 2070, 2697, 3069, 3661, 4125, 4299, 4810, 5449, 5751],
        [0, 786, 1389, 2167, 2701, 3398, 3746, 4187, 4571, 5139, 5581, 5917, 6393, 6556, 7078],
        [0, 515, 909, 1536, 1884, 2465, 3034, 3150, 4102, 4497, 5147, 5460, 6087, 6482, 6807]
      ],
      sentences: [
        'Coastal engineers wanted empirical evidence showing whether restored oyster reefs soften storm waves.',
        'Research teams placed pressure sensors behind natural reefs and beside unprotected muddy banks.',
        'Wave-height readings corroborated computer models: dense oyster beds absorbed nearly forty percent of incoming energy.',
        'Although reefs require calm salinity ranges to establish, living shorelines grow stronger after each tide.'
      ],
      questions: [
        [0, 'What did the engineers want to find out?', 'Look for what reefs might do to storm waves.', 'They wanted to find out if oyster reefs can soften storm waves.'],
        [1, 'Where did the teams put the sensors?', 'Find two different places in the sentence.', 'They put sensors behind natural reefs and beside muddy banks with no reef.'],
        [2, 'Which sentence gives the result as a number?', 'Look for how much energy the oyster beds took in.', 'The oyster beds took in nearly forty percent of the wave energy.']
      ],
      retell: 'Explain what the team wanted to test. Then tell where they measured and what they found.'
    },
    {
      title: 'Sam and the cat in the sun', picture: 'sunnymat', band: 'early', bandLabel: 'Early \u00b7 Easy start', animLabel: 'Sunny mat & cat animation \u00b7 4 sentences',
      packetWords: ['map', 'mat', 'naps'],
      teacherPrompts: ['Imagine a warm spot to sit. Who might come and join you?', 'Point to “map” and “mat.” Change one sound. Which word names something you could sit on?'],
      bigIdea: 'How does a quiet spot for one become a spot for two?',
      ideaModel: [1, 4, 'Sam sits in the sun. By the end the cat is there too.'],
      packetClues: {
        1: { also: [4], answer: 'Sam sits in the sun. The cat joins Sam there.' }
      },
      coaching: [
        ['detail', 'Look for the word “sits.” What makes that spot warm?'],
        ['detail', 'Look for a small thing on top of the mat. The last sound can help.'],
        ['detail', 'Look for a nap. Who takes it?']
      ],
      marks: [0, 2.717, 5.851, 10.24], duration: 12.852,
      wordMarks: [
        [0, 607, 991, 1118, 1281, 1792],
        [0, 596, 909, 1025, 1408, 1826, 2035, 2152],
        [0, 654, 1258, 2168, 2307, 2679, 3155, 3375],
        [0, 665, 805, 932, 1362, 1676, 1826, 1966]
      ],
      sentences: [
        'Sam sits in the warm sun.',
        'Sam sees a small map on a mat.',
        'Tap, tap, tap! A cat naps by Sam.',
        'Sam and the cat sit in the sun.'
      ],
      questions: [
        [0, 'Where does Sam sit?', 'Look at the end of the first sentence.', 'Sam sits in the warm sun.'],
        [1, 'What does Sam see on the mat?', 'Look for a small thing.', 'Sam sees a small map on the mat.'],
        [2, 'Who naps by Sam?', 'Look for an animal.', 'A cat naps by Sam.']
      ],
      retell: 'Tell what Sam sees on the mat. Then tell who sits with Sam at the end.'
    },
    {
      title: 'Pip and the big tan map', picture: 'treasuremap', band: 'early', bandLabel: 'Early \u00b7 Easy start', animLabel: 'Treasure map & pond animation \u00b7 4 sentences',
      packetWords: ['tan', 'map', 'jig'],
      teacherPrompts: ['What could two friends do with a map?', 'Change “tin” to “pin.” Point to the letter you changed, then tell how both words fit the story.'],
      bigIdea: 'What would make a good new title for this trip? Show how two things fit your title.',
      ideaModel: [2, 3, '“A Find at the Pond” fits because the friends run there and Ben finds a pin.'],
      coaching: [
        ['detail', 'Look for the big tan thing. Can you name it?'],
        ['detail', 'Follow the run to the pond. Who goes along?'],
        ['detail', 'What does Ben have after he digs?']
      ],
      marks: [0, 2.638, 5.486, 9.169], duration: 11.494,
      wordMarks: [
        [0, 433, 677, 793, 1176, 1641],
        [0, 433, 863, 1002, 1130, 1594, 1884],
        [0, 515, 979, 1107, 1223, 1606, 1803, 2268, 2372, 2744],
        [0, 422, 642, 991, 1223, 1327, 1734]
      ],
      sentences: [
        'Pip had a big tan map.',
        'Pip ran to the pond with Ben.',
        'Ben dug in the mud and found a tin pin.',
        'Pip and Ben did a fun jig!'
      ],
      questions: [
        [0, 'What did Pip have?', 'Look for something big and tan.', 'Pip had a big tan map.'],
        [1, 'Who ran to the pond with Pip?', 'Look for the name of a friend.', 'Ben ran to the pond with Pip.'],
        [2, 'What did Ben find in the mud?', 'Look at the end of the sentence.', 'Ben found a tin pin in the mud.']
      ],
      retell: 'Tell what Pip and Ben did first, next and last.'
    },
    {
      title: 'Chip and Beth at the ship shop', picture: 'shipshop', band: 'early', bandLabel: 'Early \u00b7 Gr 1\u20132', animLabel: 'Ship shop & dock animation \u00b7 4 sentences',
      packetWords: ['dock', 'shell', 'bench'],
      teacherPrompts: ['What might you see or hear as you walk along a dock?', 'Find “ship,” “shop” and “shell.” What sound starts all three? Find the same sound at the end of a word.'],
      bigIdea: 'What two things could you draw to show where the friends spent their day?',
      ideaModel: [1, 2, 'I would draw the dock and a shell with a shiny spot. Both make me think of a place near water.'],
      packetClues: {
        2: { answer: 'Beth holds a shell with a shiny spot.' },
        3: { answer: 'Chip and Beth eat fish snacks.' }
      },
      coaching: [
        ['detail', 'Follow Chip down the dock. Where does he go?'],
        ['detail', 'Look for the shiny spot. What is it on?'],
        ['detail', 'Find the two friends sitting down. Which words name their food?']
      ],
      marks: [0, 3.866, 7.784, 11.468], duration: 15.412,
      wordMarks: [
        [0, 480, 909, 1292, 1385, 1826, 1966, 2082, 2500, 2825],
        [0, 526, 956, 1118, 1455, 1966, 2163, 2279, 2837],
        [0, 390, 704, 1087, 1284, 1725, 2282, 2410, 2689],
        [0, 549, 805, 1223, 1467, 1966, 2372, 2964, 3127, 3254]
      ],
      sentences: [
        'Chip ran down the dock to the bright ship shop.',
        'Beth held a thick shell with a shiny spot.',
        'Which red ship can rush past the big rock?',
        'Chip and Beth had fresh fish snacks on the bench.'
      ],
      questions: [
        [0, 'Where does Chip run?', 'Look for the name of a shop.', 'Chip runs down the dock to the ship shop.'],
        [1, 'What does Beth hold?', 'Look for something with a shiny spot.', 'Beth holds a thick shell with a shiny spot.'],
        [3, 'What do Chip and Beth eat on the bench?', 'Look for the food in the last sentence.', 'They eat fresh fish snacks on the bench.']
      ],
      retell: 'Tell what Chip and Beth see by the dock. Then tell what they eat.'
    },
    {
      title: 'A quieter classroom', picture: 'quietroom', band: 'fluent', bandLabel: 'Fluent \u00b7 Challenge', animLabel: 'Quiet classroom animation \u00b7 4 sentences',
      packetWords: ['decoding', 'consonant', 'glides', 'reverberation'],
      shorterWords: ['bounces', 'blur', 'echoes'],
      teacherPrompts: ['Picture a voice in a room with bare walls. What might make quiet sounds hard to hear?', 'Use the word “nevertheless” to find a turning point. What changes after it?'],
      sourceNote: 'A scrape and an echo are different. Think about what makes each sound.',
      wordMeanings: { glides: 'Pads on chair legs that help the chairs slide quietly.', echoes: 'Sounds that bounce back from a wall or floor.' },
      bigIdea: 'Why might a change to the room help a reader learn a new word?',
      ideaModel: [1, 2, 'Echoes can blur quiet sounds. With less echo, a listener might hear the sounds of an unfamiliar word more clearly.'],
      packetClues: {
        1: { answer: 'Clear speech helps when readers need to hear the sounds in a new word.' },
        3: { answer: 'Felt on the ceiling cuts echoes. Tennis balls on chair legs soften the sound of chairs moving.' }
      },
      coaching: [
        ['cause', 'Think of a time when hearing every sound of a new word would matter.'],
        ['cause', 'Follow a sound after it hits the hard surfaces of the room.'],
        ['detail', 'Find two changes. One goes up high and one goes near the floor.']
      ],
      marks: [0, 7.184, 14.916, 23.536], duration: 30.459,
      wordMarks: [
        [0, 561, 1014, 1617, 2082, 2860, 3092, 3672, 3835, 4404, 5112, 5727],
        [0, 456, 828, 1350, 1559, 1884, 2302, 2651, 3011, 3487, 3626, 4276, 5333, 5785, 6378, 6854],
        [0, 1060, 1559, 2267, 2662, 2813, 3266, 3707, 4276, 4473, 5147, 5518, 5913, 6377, 7271],
        [0, 863, 1153, 1339, 1757, 2070, 2720, 3045, 3881, 4439, 4636, 5031, 5542, 6238]
      ],
      sentences: [
        'Clear speech perception matters especially when students are decoding unfamiliar academic vocabulary.',
        'Hard tile floors and bare walls bounce echoes across the room; consequently, soft consonant sounds blur.',
        'Nevertheless, modest upgrades such as felt ceiling panels and tennis-ball chair glides reduce reverberation significantly.',
        'Educators note that calmer room acoustics help multilingual learners and early readers concentrate longer.'
      ],
      questions: [
        [0, 'When does clear speech help students the most?', 'Look for the words after \u201cespecially when.\u201d', 'It helps the most when students read new school words.'],
        [1, 'Why do soft sounds blur in some rooms?', 'Look for what hard floors and bare walls do.', 'Hard floors and bare walls bounce echoes across the room, so soft sounds blur.'],
        [2, 'What two changes make a room quieter?', 'Look for one change up high and one on the chairs.', 'Felt ceiling panels and soft chair glides make a room quieter.']
      ],
      retell: 'Explain what makes a room hard to hear in. Then tell two ways to fix it.'
    },
    {
      title: 'Libraries without late fines', picture: 'library', band: 'fluent', bandLabel: 'Fluent \u00b7 Challenge', animLabel: 'Town libraries animation \u00b7 4 sentences',
      packetWords: ['overdue', 'renewals', 'branch', 'synthesizing'],
      shorterWords: ['fines', 'renewals', 'branches'],
      teacherPrompts: ['What should a library do when a book comes back late? What if it never comes back?', 'Which question can Source A answer? Which needs Source B? What is still missing from the two accounts?'],
      sourceNote: 'Practice example. The text gives labels for the sources but no names.',
      wordMeanings: { branch: 'One library that is part of a larger library system.', observed: 'Found by looking closely at what happened.', branches: 'Local libraries that belong to a larger library system.' },
      bigIdea: 'In this example, how could one library rule help readers and another protect the books?',
      ideaModel: [2, 3, 'More family cards were renewed after fines ended. A separate rule could help replace books that never came back.'],
      packetClues: {
        1: { hint: 'Look for what families used to pay when they brought a book back late.' },
        2: { hint: 'Find the change in renewals. The number of towns answers a different question.', answer: 'The example reports a rise of twenty-two percent in family card renewals.' },
        3: { answer: 'Source B says the small libraries needed rules for replacing lost books.' }
      },
      coaching: [
        ['detail', 'What happened to a library rule before the study began?'],
        ['evidence', 'Find the words “family card.” Look for a number and its unit.'],
        ['detail', 'What decision still had to be made when a book never came back?']
      ],
      marks: [0, 7.654, 15.308, 23.144], duration: 31.765,
      wordMarks: [
        [0, 631, 1176, 1676, 2384, 2813, 3301, 3672, 4125, 4474, 5135, 5774, 6285, 6552],
        [0, 480, 723, 1339, 1826, 2163, 2825, 3220, 3812, 4532, 4706, 5576, 6064, 6575],
        [0, 607, 863, 1420, 1606, 1977, 2442, 2918, 3301, 3881, 4195, 4857, 5553, 5843, 6436, 6842],
        [0, 979, 1327, 1780, 2395, 3092, 3661, 4090, 4439, 5077, 5379, 6099, 6761, 7155, 7724]
      ],
      sentences: [
        'Source A tracked elementary borrowing across twelve towns after libraries eliminated overdue book fines.',
        'Within one year, family card renewals rose twenty-two percent, and long-overdue titles returned steadily.',
        'Source B observed that small branch budgets still required clear replacement criteria for permanently lost copies.',
        'Synthesizing both studies suggests fine-free policies widen reading access while transparent replacement rules sustain collections.'
      ],
      questions: [
        [0, 'What did the libraries stop doing?', 'Look for what the libraries eliminated.', 'The libraries stopped charging fines for late books.'],
        [1, 'How much did family card renewals rise?', 'Look for a number.', 'Family card renewals rose twenty-two percent.'],
        [2, 'What did small libraries still need?', 'Look for what Source B says about lost books.', 'They still needed clear rules for lost books.']
      ],
      retell: 'Explain what each study found. Then tell how both ideas can work together.'
    },
    {
      title: 'How a skate park gets built', picture: 'skatepark', band: 'growing', bandLabel: 'Growing \u00b7 Gr 3\u20135', animLabel: 'Building a skate park animation \u00b7 6 sentences',
      packetWords: ['steel', 'concrete', 'fountains'],
      teacherPrompts: ['Who might use a skate park on opening day?', 'Choose one feature to keep if the budget is tight. Defend the choice with a detail about who will use it.'],
      bigIdea: 'What makes a skate park work for people who ride and people who come to watch?',
      ideaModel: [2, 5, 'A place people can reach by bike or on foot helps visitors arrive. Benches give people a place to watch or rest.'],
      packetClues: {
        2: { answer: 'The steel bars make the concrete strong.' }
      },
      coaching: [
        ['detail', 'Find the people who speak up before the plans are drawn.'],
        ['cause', 'What job do the bars do once the concrete is poured?'],
        ['sequence', 'Look for finishing touches that make the park useful for visitors.']
      ],
      marks: [0, 5.856, 9.792, 13.704, 18.24, 24.504], duration: 29.592,
      wordMarks: [
        [0, 686, 1056, 1396, 1656, 1816, 1866, 2126, 2276, 2536, 3186, 3286, 3506, 3656, 4026, 4196, 4276, 4646, 4886, 4986],
        [0, 496, 686, 1006, 1096, 1316, 1416, 1866, 2016, 2576, 2756, 2926],
        [0, 906, 986, 1346, 1736, 1846, 2356, 2536, 2886, 2966],
        [0, 506, 776, 1186, 1536, 1706, 2196, 2326, 2516, 2626, 3236],
        [0, 556, 636, 1176, 1686, 1906, 2766, 3666, 4066, 4696, 4846, 5076],
        [0, 526, 606, 926, 1256, 1696, 2066, 2416, 2456, 2816, 3396, 3796, 4226, 4376]
      ],
      sentences: [
        'Many skate parks start with a group of young people who ask their town for a safe place to ride.',
        'The park should be easy to reach by foot or by bike.',
        'Next, a crew digs the ground and shapes the dirt.',
        'They set steel bars in place to make the concrete strong.',
        'Near the end, workers add lights, benches, trash cans, and water fountains.',
        'On the first day, many towns hold a big party with music and food.'
      ],
      questions: [
        [0, 'Who asks the town for a safe place to ride?', 'Look for a group of people.', 'A group of young people asks the town.'],
        [3, 'Why do they set steel bars in place?', 'Look for what happens to the concrete.', 'The bars make the concrete strong.'],
        [4, 'What do workers add near the end?', 'Look for a list of things.', 'They add lights, benches, trash cans, and water fountains.']
      ],
      retell: 'Tell how a skate park gets built. Tell what happens first, next, and near the end.'
    },
    {
      title: 'Inside a food truck', picture: 'foodtruck', band: 'growing', bandLabel: 'Growing \u00b7 Gr 3\u20135', animLabel: 'Busy food truck animation \u00b7 6 sentences',
      packetWords: ['menu', 'orders', 'owner'],
      shorterWords: ['menu', 'tight', 'orders'],
      wordMeanings: { tight: 'Here, there is very little room to move or work.' },
      teacherPrompts: ['Imagine three people preparing lunch in a tiny kitchen. What could get in their way?', 'Plan a menu for the next day. What information from the end of the shift would you use?'],
      bigIdea: 'How does planning ahead help the team get through a rush?',
      ideaModel: [2, 5, 'A short menu keeps the cooking manageable. Splitting the jobs lets people cook and take orders at the same time.'],
      packetClues: {
        1: { also: [3], answer: 'There is too little room in the kitchen to make many different meals.' },
        2: { also: [2], hint: 'Think about how much room the cooks have for tools.', answer: 'There is little room to work. A spot for each tool helps the cooks find it.' }
      },
      coaching: [
        ['cause', 'Picture the cooking space. How could its size shape the menu?'],
        ['cause', 'Imagine looking for a tool during a rush. How much space is available?'],
        ['detail', 'Follow the team as they count the money. What do they want to remember?']
      ],
      marks: [0, 4.536, 10.392, 15.216, 19.608, 23.712], duration: 27.72,
      wordMarks: [
        [0, 556, 726, 1196, 1596, 2276, 2476, 2886, 3436, 3516],
        [0, 376, 796, 1296, 1806, 2116, 3056, 3306, 3676, 3956, 4236, 4456, 4566, 4786],
        [0, 376, 656, 1026, 1316, 1726, 2136, 2456, 2916, 3076, 3356, 3626],
        [0, 506, 1166, 1306, 1596, 1816, 1976, 2746, 3196],
        [0, 576, 1006, 1336, 1736, 2386, 2616, 2746, 2826, 3156],
        [0, 436, 826, 926, 1156, 1436, 1876, 2106, 2456, 2936, 3256]
      ],
      sentences: [
        'Before a truck ever opens, the owner plans the menu.',
        'A tiny kitchen cannot make everything, so most trucks sell only a few meals.',
        'There is not much room, so every tool has its own place.',
        'At lunch, the line can get long very fast.',
        'One person takes orders and money while the others cook.',
        'They count the money and write down which meals sold best.'
      ],
      questions: [
        [1, 'Why do most trucks sell only a few meals?', 'Look for the words about the kitchen.', 'A tiny kitchen cannot make everything.'],
        [2, 'Why does every tool have its own place?', 'Look at the start of the sentence.', 'There is not much room in the truck.'],
        [5, 'What do they write down?', 'Look for the words after \u201cwrite down.\u201d', 'They write down which meals sold best.']
      ],
      retell: 'Tell what the owner does before the truck opens. Then tell what happens at lunch and at the end.'
    },
    {
      title: 'How a keeper guards the goal', picture: 'goalkeeper', band: 'growing', bandLabel: 'Growing \u00b7 Gr 3\u20135', animLabel: 'Keeper on the field animation \u00b7 6 sentences',
      packetWords: ['keeper', 'spread', 'dive'],
      shorterWords: ['keeper', 'spreads', 'dive'],
      teacherPrompts: ['From a goal, where would you look before the ball comes close?', 'Freeze the action just before a save. Show where the keeper stands and explain that choice.'],
      wordMeanings: { keeper: 'The player who guards the goal.' },
      bigIdea: 'What does a good save take besides catching the ball?',
      ideaModel: [1, 2, 'A keeper watches the field and steps toward the ball to leave less room for a shot.'],
      packetClues: {
        1: { answer: 'Moving closer to the ball leaves less of the goal open for a shot.' },
        2: { answer: 'Holding the ball tight keeps it from bouncing away.' },
        3: { answer: 'The keeper may dive at the feet of a runner or jump into a crowd of players.' }
      },
      coaching: [
        ['cause', 'Imagine taking a shot. What happens to your view as the keeper comes closer?'],
        ['cause', 'If the keeper let go too soon, what might the ball do?'],
        ['detail', 'Look for two moves joined by “or.” You could act them out.']
      ],
      marks: [0, 3.552, 11.448, 15.504, 19.608, 25.08], duration: 28.344,
      wordMarks: [
        [0, 396, 856, 1386, 1566, 1876, 2306, 2516],
        [0, 586, 736, 1086, 1386, 1836, 2556, 2786, 3116, 3726, 4016, 4096, 4206, 4306, 4916, 4996, 5316, 5536, 5756, 5986, 6726],
        [0, 446, 596, 876, 1546, 1656, 1976, 2156, 2636, 2926, 2986],
        [0, 576, 746, 1016, 1136, 1316, 1826, 1966, 2196, 2446, 2936, 3156],
        [0, 506, 656, 896, 1036, 1486, 1616, 1726, 1926, 2046, 2096, 2776, 3016, 3396, 3636, 3726, 4086, 4226],
        [0, 486, 726, 1056, 1376, 1816, 1986, 2266, 2526]
      ],
      sentences: [
        'A keeper watches the whole field at once.',
        'When the other team moves forward, the keeper steps toward the ball to make the open part of the goal smaller.',
        'For a high ball, they spread their hands into a shape.',
        'Then they pull it in tight so it does not bounce away.',
        'They may need to dive at the feet of a runner or jump into a crowd of players.',
        'They learn from each game and keep getting better.'
      ],
      questions: [
        [1, 'Why does the keeper step toward the ball?', 'Look for what happens to the open part of the goal.', 'It makes the open part of the goal smaller.'],
        [3, 'Why does the keeper pull the ball in tight?', 'Look for the words after \u201cso.\u201d', 'The ball does not bounce away.'],
        [4, 'What two things may a keeper need to do?', 'Look for the words before and after \u201cor.\u201d', 'Dive at the feet of a runner or jump into a crowd of players.']
      ],
      retell: 'Tell how a keeper stops the ball. Tell what the keeper does with eyes, feet, and hands.'
    },
    {
      title: 'How a game level is made', picture: 'gamelevel', band: 'growing', bandLabel: 'Growing \u00b7 Gr 3\u20135', animLabel: 'Making a game level animation \u00b7 6 sentences',
      packetWords: ['level', 'designer', 'artists'],
      teacherPrompts: ['Imagine a game where the next move is hard to find. What would you tell its designer?', 'Write or dictate a short report about one problem in the level. What should a tester try after the fix?'],
      bigIdea: 'Why would a designer invite players to try an unfinished game?',
      ideaModel: [3, 5, 'Watching other people play can reveal problems. Writing them down helps the team fix them.'],
      packetClues: {
        2: { answer: 'The designer watches other people play the level.' },
        3: { answer: 'The list helps the team remember which problems to fix.' }
      },
      coaching: [
        ['sequence', 'Look for what has to be decided before the level takes shape.'],
        ['detail', 'Keep the players and the designer in mind. Which action belongs to the designer?'],
        ['cause', 'Once the team knows about a problem, what can they do about it?']
      ],
      marks: [0, 3.144, 8.4, 13.272, 17.544, 21.216], duration: 26.4,
      wordMarks: [
        [0, 906, 1256, 1876, 2076, 2136],
        [0, 396, 846, 1276, 1446, 1546, 1736, 1976, 2076, 2456, 2726, 3206, 3446, 3596, 3686, 4056, 4266],
        [0, 1076, 1366, 1866, 2036, 2116, 2696, 2906, 3036, 3576],
        [0, 416, 866, 1176, 1406, 1576, 1726, 1926, 2156, 2486, 2676, 3156, 3226],
        [0, 616, 1006, 1126, 1536, 2006, 2136, 2296, 2436, 2516],
        [0, 976, 1226, 1906, 2526, 2726, 3456, 3746, 3856, 4136, 4536]
      ],
      sentences: [
        'Every level begins with a goal.',
        'The designer plays it to see if the path makes sense and if the jumps feel right.',
        'Next, other people play the level while the designer watches.',
        'A player might fall through the floor or get stuck behind a wall.',
        'Each bug is written down so it can be fixed.',
        'Artists add color, light, and sound once the plan works well.'
      ],
      questions: [
        [0, 'What does every level begin with?', 'Look at the last word.', 'Every level begins with a goal.'],
        [2, 'What does the designer do while other people play?', 'Look at the end of the sentence.', 'The designer watches.'],
        [4, 'Why is each bug written down?', 'Look for the words after \u201cso.\u201d', 'It is written down so it can be fixed.']
      ],
      retell: 'Tell how a game level is made. Start with the goal. End with color, light, and sound.'
    },
    {
      title: 'Getting ready for a first race', picture: 'firstrun', band: 'growing', bandLabel: 'Growing \u00b7 Gr 3\u20135', animLabel: 'First race training animation \u00b7 6 sentences',
      packetWords: ['jog', 'training', 'route'],
      shorterWords: ['jog', 'volunteers', 'cheer'],
      teacherPrompts: ['What could help someone keep working toward a goal for several weeks?', 'Sort the support into two groups, training days and race day. Where might a friend fit in both groups?'],
      bigIdea: 'How could you explain this training plan to a new runner?',
      ideaModel: [1, 2, 'The plan starts with a short jog and a longer walk. The jogging time grows a little each week.'],
      packetClues: {
        1: { answer: 'In the first week a runner might jog for one minute and walk for two.' }
      },
      coaching: [
        ['sequence', 'Find the starter plan. Which two activities does the runner take turns doing?'],
        ['cause', 'Think about a day when training feels hard. How might a partner help?'],
        ['sequence', 'Find the meal just before the race. Has the runner eaten it before?']
      ],
      marks: [0, 6.336, 11.448, 15.624, 20.28, 24.912], duration: 28.848,
      wordMarks: [
        [0, 536, 616, 996, 1446, 1526, 1926, 2266, 2596, 2756, 2826, 3976, 4086, 4216, 4786, 5026, 5196],
        [0, 616, 916, 1206, 1676, 2096, 2206, 2676, 3026, 3336, 3806, 3856, 4096],
        [0, 686, 866, 926, 1446, 1726, 1966, 2506, 2606, 3006, 3206, 3306],
        [0, 456, 746, 1086, 1176, 1696, 1926, 1996, 2366, 2906, 3076, 3286, 3596],
        [0, 1176, 1906, 2286, 2466, 2566, 2666, 2906, 3136, 3426, 3536],
        [0, 846, 1306, 1386, 1946, 2126, 2426, 2816, 3246]
      ],
      sentences: [
        'In the first week, a runner might jog for one minute and then walk for two minutes.',
        'Each week, the runner jogs a little longer and walks a little less.',
        'Training with a friend makes it easier to stick with the plan.',
        'On race morning, the runner eats a light breakfast they have tried before.',
        'Volunteers stand along the route and hand out cups of water.',
        'Fans line the streets and cheer for every runner.'
      ],
      questions: [
        [0, 'What might a runner do in the first week?', 'Look for two things and how long they take.', 'Jog for one minute and then walk for two minutes.'],
        [2, 'How does a friend help?', 'Look for what gets easier.', 'A friend makes it easier to stick with the plan.'],
        [3, 'What does the runner eat on race morning?', 'Look for a word that names a meal.', 'The runner eats a light breakfast they have tried before.']
      ],
      retell: 'Tell how a runner gets ready for a first race. Then tell what happens on race morning.'
    },
    {
      title: 'Star barn on the farm', picture: 'starbarn', band: 'early', bandLabel: 'Early \u00b7 Gr 1\u20132', animLabel: 'Star barn animation \u00b7 6 sentences',
      packetWords: ['perched', 'ferns'],
      shorterWords: ['ferns', 'porch', 'sorted'],
      teacherPrompts: ['A farm is waking up. What jobs might need doing?', 'Find “ferns” and “Fern.” How do the capital letter and the nearby words change what you picture?'],
      wordMeanings: { fern: null, sorted: 'Put things into groups.', porch: 'A covered area just outside a door.' },
      bigIdea: 'What two jobs show that the farm needs care?',
      ideaModel: [4, 5, 'Fern gives a thirsty horse water. Then the friends get vegetables ready for market.'],
      packetClues: {
        1: { answer: 'The bird sits on a fork by the corn cart.' },
        2: { answer: 'Fern gives a thirsty horse a drink.' }
      },
      coaching: [
        ['detail', 'Picture the bird at rest. What are its feet on?'],
        ['detail', 'Look for a thirsty animal. Who gets a drink?'],
        ['detail', 'Find two foods together. One is crisp and one is sweet.']
      ],
      marks: [0, 4.0, 8.0, 12.0, 16.0, 20.0], duration: 24.0,
      sentences: [
        'Bart walked down the dark dirt path toward the red star barn.',
        'A smart bird perched on a short fork by the corn cart.',
        'Soft ferns curled near the warm porch while the storm turned north.',
        'His friend Fern poured cool water for a thirsty horse.',
        'Together they sorted crisp carrots and sweet corn for the market.',
        'By dark, a bright star sparkled over the quiet barn.'
      ],
      questions: [
        [1, 'Where did the smart bird perch?', 'Check the second sentence for the tool by the corn cart.', 'The smart bird perched on a short fork by the corn cart.'],
        [3, 'Who did Fern help with cool water?', 'Look at the end of the fourth sentence.', 'Fern poured cool water for a thirsty horse.'],
        [4, 'What two crops did Bart and Fern sort for the market?', 'Read the fifth sentence carefully.', 'They sorted crisp carrots and sweet corn for the market.']
      ],
      retell: 'Retell Bart and Fern\u2019s visit to the star barn. Name three r-controlled words you read.'
    },
    {
      title: 'Coins in the soil', picture: 'lostcoins', band: 'early', bandLabel: 'Early \u00b7 Gr 1\u20132', animLabel: 'Coins in the soil animation \u00b7 6 sentences',
      packetWords: ['pouch', 'sprout', 'bough'],
      shorterWords: ['pouch', 'sprout', 'branch'],
      wordMeanings: { branch: 'A woody part that grows out from the trunk of a tree.' },
      teacherPrompts: ['Imagine finding a pouch by a fence. What would you want to know?', 'The story says “proudly.” Which action fits that word? What could the boy say in reply?'],
      bigIdea: 'How does the choice about the pouch change the ending?',
      ideaModel: [5, 6, 'They return the pouch, and everyone celebrates together on the porch.'],
      packetClues: {
        1: { answer: 'They found the pouch by the south fence.' },
        3: { answer: 'They gave the pouch back to the boy who lost it.' }
      },
      coaching: [
        ['detail', 'Which words tell where the pouch was lying when the children found it?'],
        ['detail', 'Think about what would shine against dark dirt.'],
        ['infer', 'Who would be glad to see the lost pouch again? Look for what the children did.']
      ],
      marks: [0, 4.0, 8.0, 12.0, 16.0, 20.0], duration: 24.0,
      sentences: [
        'Joy and Roy found a round brown pouch beside the south fence.',
        'Inside the moist soil, three shiny coins poked out near a sprout.',
        'A loud owl called from the bough as soft clouds rolled over town.',
        'Joy pointed down and counted each coin without making a sound.',
        'They proudly brought the pouch back to the boy who lost it.',
        'Everyone shouted with joy and shared warm chowder on the porch.'
      ],
      questions: [
        [0, 'Where did Joy and Roy find the brown pouch?', 'Look at the end of the first sentence.', 'They found the round brown pouch beside the south fence.'],
        [1, 'What poked out of the moist soil near a sprout?', 'Check the second sentence for what they spotted.', 'Three shiny coins poked out of the moist soil near a sprout.'],
        [4, 'What kind choice did Joy and Roy make with the pouch?', 'Read the fifth sentence to see who received the pouch.', 'They proudly brought the pouch back to the boy who lost it.']
      ],
      retell: 'Retell what Joy and Roy discovered by the fence and how the story ended on the porch.'
    },
    {
      title: 'A gentle giant at the city stage', picture: 'citystage', band: 'early', bandLabel: 'Early \u00b7 Gr 1\u20132', animLabel: 'City stage animation \u00b7 6 sentences',
      packetWords: ['magician', 'finale', 'cedar'],
      shorterWords: ['puppet', 'stage', 'magician'],
      wordMeanings: { stage: 'The place where people put on a show.', puppet: 'A figure that someone moves to tell a story.' },
      teacherPrompts: ['How might an audience let performers know that something surprised them?', 'Write or sign one line for Grace’s thank-you card. Name a moment from the stage.'],
      bigIdea: 'How can you tell that Grace still thinks about the show on her way home?',
      ideaModel: [3, 6, 'The magician drew a shape in the air. On her way home Grace traced scenes in her mind.'],
      packetClues: {
        1: { answer: 'A big cardboard giraffe stood in the center of the stage.' },
        2: { answer: 'The magician drew a circle in the air.' },
        3: { answer: 'Grace left a thank-you card by the stage.' }
      },
      coaching: [
        ['detail', 'Imagine looking right at the middle of the stage. What big shape do you see?'],
        ['detail', 'Trace the path of the pencil with your finger. What shape does it make?'],
        ['sequence', 'Follow Grace after the show ends. What does she leave behind?']
      ],
      marks: [0, 4.0, 8.0, 12.0, 16.0, 20.0], duration: 24.0,
      sentences: [
        'Grace cycled past the city fence to see a gentle giant puppet show.',
        'In the center of the stage stood a huge cardboard giraffe with shiny gems.',
        'A clever magician held a silver pencil and drew a circle in the air.',
        'Twice the audience cheered as ginger mice danced beside a large cage.',
        'After the finale, Grace placed a nice thank-you card by the stage edge.',
        'Riding home past the cedar trees, she traced every scene in her mind.'
      ],
      questions: [
        [1, 'What stood in the center of the stage?', 'Look at the second sentence for the tall animal.', 'A huge cardboard giraffe with shiny gems stood in the center of the stage.'],
        [2, 'What did the magician draw in the air?', 'Check the third sentence for the shape.', 'The magician drew a circle in the air with a silver pencil.'],
        [4, 'How did Grace thank the performers after the show?', 'Read the fifth sentence carefully.', 'Grace placed a nice thank-you card by the stage edge.']
      ],
      retell: 'Tell what Grace saw at the city stage and what she left behind after the finale.'
    },
    {
      title: 'Baking and hopping on rain day', picture: 'rainkitchen', band: 'early', bandLabel: 'Early \u00b7 Gr 1\u20132', animLabel: 'Rainy kitchen animation \u00b7 6 sentences',
      packetWords: ['batter', 'crust'],
      shorterWords: ['batter', 'timer', 'steam'],
      wordMeanings: { steam: 'A mist of tiny drops that forms when hot water vapor cools.', timer: 'A tool that tells you when a set amount of time has passed.' },
      teacherPrompts: ['What can two people do together when rain keeps them indoors?', 'Find one word about the weather and one about how the day felt. Why can both be true?'],
      bigIdea: 'What turns this rainy day into a good day for the children?',
      ideaModel: [2, 5, 'The children share the work, taste what they made and thank each other.'],
      packetClues: {
        2: { answer: 'She cut apples and set them out on the table.' },
        3: { answer: 'The children clapped and thanked each other. Those actions show how they felt about working together.', related: { 6: 'The day felt brighter. Find what the children did to show they were happy to help each other.' } }
      },
      coaching: [
        ['sequence', 'Find the actions in the kitchen. Act them out in order, stopping just before the mixing.'],
        ['detail', 'Watch the hands at the table. How does the sister get food ready?'],
        ['infer', 'What do the children do that shows how they feel about helping each other?']
      ],
      marks: [0, 4.0, 8.0, 12.0, 16.0, 20.0], duration: 24.0,
      sentences: [
        'Rain tapped the roof while Sam was hopping along the warm kitchen rug.',
        'He washed his hands, mixed the batter, and smiled as the loaves started baking.',
        'His sister waved from the table while slicing crisp apples and placing them neatly.',
        'When the timer buzzed, warm steam drifted upward and filled the cozy room.',
        'They tasted the crust, clapped their hands, and thanked each other for helping.',
        'Even a soaked afternoon felt bright once the baking finished.'
      ],
      questions: [
        [1, 'What did Sam do right before mixing the batter?', 'Look at the start of the second sentence.', 'Sam washed his hands before mixing the batter.'],
        [2, 'How did Sam\u2019s sister help at the table?', 'Read the third sentence for what she prepared.', 'She was slicing crisp apples and placing them neatly.'],
        [4, 'Which sentence shows that both children enjoyed working together?', 'Check the fifth sentence for how they celebrated.', 'They tasted the crust, clapped their hands, and thanked each other for helping.']
      ],
      retell: 'Retell the steps Sam and his sister followed to bake on a rainy afternoon.'
    },
    {
      title: 'Backpack hike to the waterfall', picture: 'waterfall', band: 'early', bandLabel: 'Early \u00b7 Gr 1\u20132', animLabel: 'Waterfall hike animation \u00b7 6 sentences',
      packetWords: ['footpath', 'boulder', 'sketched'],
      shorterWords: ['footpath', 'sunflowers', 'signpost'],
      teacherPrompts: ['What could help you remember a place long after you leave?', 'Describe what Maya passes on the way to the falls. Which detail would help someone recognize the path?'],
      bigIdea: 'How does a piece of the hike end up in the bedroom?',
      ideaModel: [4, 6, 'Maya sketches the waterfall outdoors. Her drawing by the window brings the memory into her room.'],
      packetRetell: 'Retell the hike from sunrise to the picture by the window. Name two compound words from the story.',
      packetClues: {
        3: { answer: 'Maya hung her picture by her bedroom window.' }
      },
      coaching: [
        ['detail', 'Find the list of things in the pack. Count them on your fingers.'],
        ['detail', 'Imagine looking up through the spray. What shape stretches across it?'],
        ['sequence', 'Follow the trip back indoors. What is the picture hanging next to?']
      ],
      marks: [0, 4.0, 8.0, 12.0, 16.0, 20.0], duration: 24.0,
      sentences: [
        'At sunrise, Maya packed her blue backpack with a notebook, raincoat, and snack.',
        'She followed the footpath past blooming sunflowers and a sleepy turtle by the brook.',
        'Halfway up the hillside, a bright rainbow arched across the mist of a tall waterfall.',
        'Maya sat on a flat boulder and sketched the silver droplets in her sketchbook.',
        'On the downhill walk, a cheerful rabbit hopped right beside the wooden signpost.',
        'Back inside her bedroom, she hung her waterfall drawing beside the window.'
      ],
      questions: [
        [0, 'What three items did Maya pack inside her blue backpack?', 'Look at the first sentence.', 'Maya packed a notebook, a raincoat, and a snack.'],
        [2, 'What appeared across the mist of the waterfall?', 'Check the third sentence for something colorful.', 'A bright rainbow arched across the mist of the tall waterfall.'],
        [5, 'Where did Maya display her drawing when she returned home?', 'Look at the last sentence.', 'She hung her waterfall drawing beside her bedroom window.']
      ],
      retell: 'Retell Maya\u2019s hike from sunrise to her bedroom wall. Name two compound words from the story.'
    },
    {
      title: 'How moths and bats help night gardens', picture: 'nightgarden', band: 'growing', bandLabel: 'Growing \u00b7 Gr 3\u20135', animLabel: 'Night garden animation \u00b7 8 sentences',
      packetWords: ['pollinators', 'nectar', 'pollen', 'nocturnal'],
      shorterWords: ['pollinators', 'nectar', 'pollen'],
      teacherPrompts: ['What might visit a garden while people are asleep?', 'Design a sign for a night garden. Which detail about light or scent explains your advice?'],
      bigIdea: 'Why might a gardener pay attention to what happens after dark?',
      ideaModel: [4, 6, 'A moth can pick up pollen on its wings. Night visits like this help some plants make seeds.'],
      packetClues: {
        1: { answer: 'Pale petals reflect moonlight. The light and the sweet smell help night visitors find the flowers.' },
        2: { answer: 'Many desert plants could not make seeds without those night visitors.' },
        3: { related: { 7: 'That light can pull moths off course. Find a change a family could make in the yard.' }, answer: 'A family can shield yard lights or plant pale flowers that open at night.' }
      },
      coaching: [
        ['cause', 'Imagine finding a flower in low light. Which two senses could help?'],
        ['cause', 'Think about what comes after a flower is visited. What would the plant be unable to make?'],
        ['detail', 'Look for changes a family could make in its own yard after sunset.']
      ],
      paraBreaks: [4],
      marks: [0, 4.2, 8.4, 12.6, 16.8, 21.0, 25.2, 29.4], duration: 33.8,
      sentences: [
        'Most people watch bees and butterflies visit bright flowers in the afternoon sun.',
        'After sunset, however, a quiet second shift of pollinators wakes up across the garden.',
        'Night-blooming plants open pale white petals that reflect faint moonlight and release sweet scents.',
        'Hawk moths hover like tiny helicopters, uncurling long tongues to sip deep nectar while dusting their wings with pollen.',
        'In warm deserts and valleys, nectar-feeding bats visit cactus blossoms and carry heavy pollen from ridge to ridge.',
        'Without these nocturnal visitors, dozens of wild fruits and desert plants could not form new seeds.',
        'Bright outdoor porch lights can confuse night moths and pull them away from blooming beds.',
        'Shielding yard lamps and planting pale evening flowers helps keep the whole night food web thriving.'
      ],
      questions: [
        [2, 'Why do night-blooming plants have pale white petals and strong scents?', 'Look at the third sentence for how plants help pollinators find them in the dark.', 'Pale petals reflect faint moonlight and sweet scents guide night pollinators to the blooms.'],
        [5, 'What would happen to many desert plants without nocturnal pollinators?', 'Read the second paragraph to find the effect on seeds.', 'Dozens of wild fruits and desert plants could not form new seeds.'],
        [7, 'What practical action can families take to help night gardens thrive?', 'Check the last sentence for two helpful choices.', 'Shielding yard lamps and planting pale evening flowers helps protect night pollinators.']
      ],
      retell: 'Explain how moths and bats pollinate flowers at night and one way people can help protect them.'
    },
    {
      title: 'How slow rivers shape canyon stone', picture: 'canyon', band: 'growing', bandLabel: 'Growing \u00b7 Gr 3\u20135', animLabel: 'Canyon river animation \u00b7 8 sentences',
      packetWords: ['erosion', 'fossils', 'plateau', 'carves'],
      shorterWords: ['grains', 'canyon', 'fossils'],
      teacherPrompts: ['Imagine rubbing one small stone against another every day. What might change?', 'Why does the writer call moving grains “liquid sandpaper”? Find where that comparison stops working.'],
      wordMeanings: { map: 'Here the rock layers show what the land was like long ago.', canyon: 'A deep valley with steep sides.', grains: 'Tiny pieces of rock or sand.' },
      bigIdea: 'Why might a scientist call a canyon both a sculpture and a history book?',
      ideaModel: [3, 6, 'Moving grains carve away rock. The exposed layers hold signs of ancient plants and animals.'],
      packetClues: {
        1: { answer: 'Sandpaper scrapes a surface. The moving grains scrape tiny bits off the rock.' },
        2: { answer: 'Fossils in the rock layers show what once lived there. Shells and ferns are two clues.' },
        3: { answer: 'Water expands as it freezes. The ice pushes the cracks wider.' }
      },
      coaching: [
        ['meaning', 'Picture a rough surface rubbed smooth. How could moving grains do that?'],
        ['evidence', 'What could be trapped in the rock that once belonged to a living thing?'],
        ['cause', 'Follow a drop into a crack on a very cold day. How might its size change?']
      ],
      paraBreaks: [4],
      marks: [0, 4.2, 8.4, 12.6, 16.8, 21.0, 25.2, 29.4], duration: 33.8,
      sentences: [
        'A winding river may look gentle from a cliff overlook, yet moving water is one of Earth\u2019s strongest sculptors.',
        'Whenever snow melts in the mountains, rushing currents tumble sand, grit, and smooth pebbles along the riverbed.',
        'Those tumbling grains act like liquid sandpaper, scraping tiny flakes off solid rock day after day.',
        'Over millions of years, that steady erosion carves a shallow stream valley into a steep, towering canyon.',
        'As the canyon deepens, striped rock bands appear along the cliffs like pages in a giant stone book.',
        'Geologists read these layers from bottom to top, spotting ancient sea shells and fern fossils pressed inside.',
        'Winter frost also widens cracks whenever trapped rainwater freezes and expands inside the ledges.',
        'Together, water, grit, and patience turn a flat plateau into a living map of Earth\u2019s deep history.'
      ],
      questions: [
        [2, 'Why does the author compare tumbling sand and pebbles to "liquid sandpaper"?', 'Look at the third sentence for what the grains do to solid rock.', 'The tumbling grains scrape tiny flakes off solid rock day after day, wearing it down.'],
        [5, 'How do geologists learn about ancient life from canyon cliffs?', 'Check the sixth sentence for clues preserved in the rock layers.', 'Geologists read the striped layers and find ancient sea shells and fern fossils pressed inside.'],
        [6, 'Besides flowing water, what winter force helps widen canyon cracks?', 'Read the seventh sentence carefully.', 'Trapped rainwater freezes and expands during winter frost, widening cracks in the ledges.']
      ],
      retell: 'Explain how a river carves a canyon over time and what scientists can learn by studying the cliff layers.'
    },
    {
      title: 'Bridges that bend with the wind', picture: 'harborbridge', band: 'growing', bandLabel: 'Growing \u00b7 Gr 3\u20135', animLabel: 'Harbor bridge animation \u00b7 8 sentences',
      packetWords: ['truss', 'beams', 'sensors', 'vibration'],
      shorterWords: ['beams', 'tunnel', 'sensors'],
      teacherPrompts: ['Think about a tall tree in a strong wind. What might a bridge designer notice?', 'Show the two directions of force with arrows. What do the tests tell engineers about the wind?'],
      sourceNote: 'For a real bridge, the shape of the deck and the way air moves also matter.',
      wordMeanings: { beams: 'Long pieces that hold up part of the bridge.', tunnel: 'Here, a passage where fans blow air past a model.' },
      bigIdea: 'What could engineers learn from a bridge that shakes during a test?',
      ideaModel: [6, 7, 'Sensors reveal movement caused by the wind. The team can use that evidence to change the shape of the deck.'],
      packetClues: {
        1: { answer: 'Strong winds could snap a stiff beam. Picture a dry twig breaking.' },
        2: { also: [6], answer: 'Engineers test a small model in a wind tunnel. Fans blow air across it while sensors measure how it moves.' },
        3: { answer: 'They change the edge of the deck so air flows past it.' }
      },
      coaching: [
        ['cause', 'Picture a dry twig in a gust. Why would the writer compare it to a rigid beam?'],
        ['sequence', 'Find a way to test the wind on a smaller version of the bridge.'],
        ['cause', 'Follow the air around the model. What part could be shaped differently?']
      ],
      paraBreaks: [4],
      marks: [0, 4.2, 8.4, 12.6, 16.8, 21.0, 25.2, 29.4], duration: 33.8,
      sentences: [
        'Crossing a wide harbor strait takes more than stacking heavy concrete pillars into the water.',
        'Strong coastal gusts push sideways against a bridge deck just as heavy trucks press downward from above.',
        'If a long bridge were built completely stiff, fierce storm winds could crack its beams like a dry twig.',
        'Instead, engineers weave steel cables and triangular truss frames that let the roadway flex gently without snapping.',
        'Before a single tower rises in the bay, designers test scale models inside giant wind tunnels.',
        'High-speed fans blow steady blasts across the miniature deck while sensors record every tiny vibration.',
        'When engineers spot a wobble, they reshape the deck edge so air slices smoothly around the steel.',
        'By designing a bridge to bend a little with nature, builders make the crossing far stronger and safer.'
      ],
      questions: [
        [2, 'Why could a completely stiff bridge be dangerous in a coastal storm?', 'Look at the third sentence for the simile comparing beams to a twig.', 'Fierce storm winds could crack a completely stiff bridge like a dry twig.'],
        [4, 'How do engineers test a bridge design before building full-size towers?', 'Read the start of the second paragraph.', 'Designers test scale models inside giant wind tunnels with sensors.'],
        [6, 'What do engineers change if the scale model wobbles in the wind tunnel?', 'Check the seventh sentence.', 'They reshape the deck edge so air slices smoothly around the steel.']
      ],
      retell: 'Explain why bridges are designed to flex and how engineers use wind tunnels to make them safer.'
    },
    {
      title: 'Turning an empty lot into a pocket garden', picture: 'pocketgarden', band: 'growing', bandLabel: 'Growing \u00b7 Gr 3\u20135', animLabel: 'Pocket garden animation \u00b7 8 sentences',
      packetWords: ['soil', 'compost', 'marigolds', 'volunteers'],
      shorterWords: ['soil', 'compost', 'volunteers'],
      teacherPrompts: ['If your neighborhood had an empty lot, whose ideas would you want to hear?', 'Make a two-step plan for a new lot. Which step needs the community, and which needs information about the soil?'],
      wordMeanings: { oak: null, sketch: 'A quick drawing of a plan.' },
      bigIdea: 'How did the garden give neighbors more than fresh food?',
      ideaModel: [7, 8, 'The bench gives different generations a place to read together. Neighbors now meet there each week.'],
      packetClues: {
        1: { answer: 'The volunteers wanted clean soil so they could grow food safely.' },
        3: { answer: 'Students and neighbors turned an empty lot into a garden where people grow food and spend time together.' }
      },
      coaching: [
        ['cause', 'Find the reason for using clean soil. How might it affect the food?'],
        ['cause', 'Trace a raindrop from the roof. How could it reach the garden?'],
        ['main', 'Picture the lot before and after. Which line brings both pictures together?']
      ],
      paraBreaks: [4],
      marks: [0, 4.2, 8.4, 12.6, 16.8, 21.0, 25.2, 29.4], duration: 33.8,
      sentences: [
        'For five summers, the corner lot beside Oak Street held nothing but cracked concrete and dusty weeds.',
        'One spring, a group of students and neighbors drafted a sketch to transform the space into a pocket garden.',
        'First they tested soil samples and collected forty signatures to share their plan with the town council.',
        'Once approved, volunteers built raised cedar beds filled with clean compost so vegetables would grow safely.',
        'Because the corner lacked an outdoor faucet, two carpenters linked rain barrels to the next-door roof gutter.',
        'By June, green bean vines climbed wooden stakes while bright marigolds bordered every walkway.',
        'Families added a shaded wooden bench where older neighbors could rest and read with younger children.',
        'What began as an empty corner soon became a weekly gathering spot with fresh baskets of herbs for everyone.'
      ],
      questions: [
        [3, 'Why did volunteers build raised beds filled with clean compost?', 'Look at the fourth sentence for the reason after "so".', 'Raised beds with clean compost ensured vegetables would grow safely above the old lot.'],
        [4, 'How did the neighborhood solve the problem of having no outdoor faucet?', 'Read the first sentence of the second paragraph.', 'Two carpenters linked rain barrels to the next-door roof gutter to collect rainwater.'],
        [7, 'What is the main idea of this passage?', 'Check the final sentence to sum up the whole transformation.', 'Neighbors worked together to turn an unused corner lot into a thriving community garden.']
      ],
      retell: 'Summarize the steps the neighbors took to plan, build, and water their pocket garden.'
    },
    {
      title: 'How monarch butterflies navigate south', picture: 'monarch', band: 'growing', bandLabel: 'Growing \u00b7 Gr 3\u20135', animLabel: 'Monarch meadow animation \u00b7 8 sentences',
      packetWords: ['monarch', 'compass', 'antennae', 'milkweed'],
      shorterWords: ['compass', 'antennae', 'milkweed'],
      teacherPrompts: ['What would a traveler need on a long trip without a map?', 'A class wants to help butterflies at one stop. Which plants would you choose, and how would each help?'],
      sourceNote: 'Follow one route. Some other monarchs spend the winter in a different place.',
      bigIdea: 'Why would a garden along the migration route need more than one kind of plant?',
      ideaModel: [5, 6, 'Traveling adults use flowers for nectar. Caterpillars need milkweed as they grow.'],
      packetClues: {
        2: { related: { 8: 'A rest stop helps a butterfly on its way. What do the young need after they hatch?' } },
        3: { answer: 'Several generations make the trip. A butterfly that reaches the north may be the great-grandchild of one that set out.' }
      },
      coaching: [
        ['detail', 'Look for a pair of built-in tools. One tells direction and one tracks time.'],
        ['cause', 'Think about the eggs after they hatch. What will the young need?'],
        ['infer', 'Compare the butterflies that leave with the ones that arrive. How are they related?']
      ],
      paraBreaks: [4],
      marks: [0, 4.2, 8.4, 12.6, 16.8, 21.0, 25.2, 29.4], duration: 33.8,
      sentences: [
        'Every autumn, orange-and-black monarch butterflies lift off from northern meadows on an extraordinary journey.',
        'Weighing less than a paper clip, a single butterfly can glide more than two thousand miles to cool mountain forests.',
        'Scientists discovered that monarchs use a built-in sun compass paired with tiny clocks inside their antennae.',
        'Even as the sun shifts across the sky each hour, their internal clocks adjust so they keep flying southwest.',
        'Along the route, monarchs stop at blooming asters and goldenrod to fuel up on sweet nectar.',
        'In spring, the survivors head north and lay eggs exclusively on milkweed leaves, the only food monarch caterpillars eat.',
        'Because the return trip takes several generations, the butterflies arriving in summer are great-grandchildren of the autumn travelers.',
        'Planting native milkweed and late-blooming wildflowers creates vital rest stops along this remarkable highway.'
      ],
      questions: [
        [2, 'What two tools inside a monarch\u2019s body help it steer southwest?', 'Look at the third sentence for what scientists discovered.', 'Monarchs use a built-in sun compass paired with tiny clocks inside their antennae.'],
        [5, 'Why is milkweed essential to the monarch life cycle?', 'Check the sixth sentence for what caterpillars need.', 'Milkweed leaves are the only food monarch caterpillars eat.'],
        [6, 'What surprising fact explains how monarchs complete the spring return trip?', 'Read the seventh sentence carefully.', 'The return trip takes several generations, so great-grandchildren finish the journey north.']
      ],
      retell: 'Explain how monarch butterflies navigate south and why milkweed and wildflowers matter along their route.'
    },
    {
      title: 'Listening to whales across an ocean basin', picture: 'whales', band: 'fluent', bandLabel: 'Fluent \u00b7 Gr 4\u20136', animLabel: 'Ocean acoustics animation \u00b7 9 sentences',
      packetWords: ['resonate', 'hydrophones', 'lanes', 'peak'],
      shorterWords: ['resonate', 'routes', 'hydrophones'],
      teacherPrompts: ['What could you learn about a busy place just by listening?', 'Name one sign that slower ships helped. What else could have changed the recordings?'],
      sourceNote: 'Practice example. Which measure of sound did the team use?',
      wordMeanings: { map: 'To work out where to find food.', lanes: 'Routes that ships follow.', peak: 'The time when the most whales travel.', routes: 'Paths that ships follow through the sea.' },
      bigIdea: 'How does listening help both the whales and the people studying them?',
      ideaModel: [3, 5, 'Whales use calls to find one another. Researchers listen underwater to measure noise along shipping lanes.'],
      packetClues: {
        1: { answer: 'Here, resonate means to make a deep sound that carries. The calls travel a long way through water.' },
        2: { related: { 4: 'You found the sound of the ships. What happens to the calls the whales are trying to hear?' }, answer: 'Traffic makes a whisper hard to hear. In the same way, ship noise can cover up a faraway call.' },
        3: { answer: 'In this example, slower ships saved fuel and made less noise. A quieter sea can help whales hear calls.' }
      },
      coaching: [
        ['meaning', 'Follow the sound through the water. How far does the note travel?'],
        ['meaning', 'Imagine a quiet voice beside loud traffic. Which sound would be harder to hear?'],
        ['evidence', 'Look for a measured change in sound and a saving for the ships in the same result.']
      ],
      paraBreaks: [3, 6],
      marks: [0, 4.4, 8.8, 13.2, 17.6, 22.0, 26.4, 30.8, 35.2], duration: 39.8,
      sentences: [
        'In the open ocean, sunlight fades quickly below the surface, so marine mammals rely heavily on sound rather than sight.',
        'Blue and fin whales produce deep, low-frequency notes that resonate through cold water layers for hundreds of miles.',
        'These steady acoustic calls help mothers locate calves, warn groups about hazards, and map rich feeding grounds.',
        'Over the past fifty years, however, busy container ships have filled coastal corridors with a constant mechanical hum.',
        'Marine acousticians lower moored listening devices called hydrophones onto the seabed to measure how loud shipping lanes become.',
        'Their recordings revealed that overlapping engine noise shrinks a whale\u2019s listening range dramatically, like trying to whisper beside a highway.',
        'Working with port captains, researchers tested voluntary slowdown zones during peak whale migration months.',
        'When cargo vessels reduced speed by just a few knots, underwater engine roar dropped by nearly half while saving fuel too.',
        'Listening carefully to the sea proved that small shifts in human travel can restore a quiet, navigable corridor for ocean wildlife.'
      ],
      questions: [
        [1, 'What does the word "resonate" mean as used in the second sentence?', 'Use the context clues about deep notes traveling through cold water for hundreds of miles.', 'Resonate means to carry and vibrate richly over long distances through the water.'],
        [5, 'Why does the author compare ship noise to "trying to whisper beside a highway"?', 'Check the sixth sentence to see how engine hum affects a whale\u2019s calls.', 'The comparison shows how loud background engine noise shrinks how far whales can hear one another.'],
        [7, 'Which evidence best supports the main idea that slowdown zones benefit both people and whales?', 'Look at the eighth sentence for two positive results.', 'Slowing cargo ships cut underwater noise nearly in half while also saving fuel.']
      ],
      retell: 'Summarize why whales depend on low-frequency sound, how shipping noise interferes, and how slowdown zones help.'
    },
    {
      title: 'Maps drawn from stars and pocket clocks', picture: 'seaclock', band: 'fluent', bandLabel: 'Fluent \u00b7 Gr 4\u20136', animLabel: 'Sea navigation animation \u00b7 9 sentences',
      packetWords: ['latitude', 'longitude', 'chronometer', 'nautical'],
      shorterWords: ['latitude', 'longitude', 'chronometer'],
      teacherPrompts: ['Would a clock set to the time back home be useful on a ship? Explain your first guess.', 'Draw two clocks at local noon. What could the navigator learn from a difference between them?'],
      sourceNote: 'Lines of longitude are closer together near the poles.',
      bigIdea: 'Why did keeping a clock steady matter to someone steering a ship?',
      ideaModel: [4, 8, 'Sailors compared noon on the ship with the time back home. A reliable clock helped them find their longitude and chart a course.'],
      packetClues: {
        1: { answer: 'Sailors compared noon at sea with the time at their home port. A wrong time would give them the wrong longitude.', related: { 8: 'Finding a position was the result. Which two times did sailors have to compare?' } },
        2: { answer: 'The moving ship upset the swing of the pendulum. Damp air could also bend the springs.' },
        3: { answer: 'Both the sea clock and satellite systems use accurate time to work out a position.' }
      },
      coaching: [
        ['cause', 'Picture two clocks showing different times. What places are being compared?'],
        ['cause', 'Imagine taking a clock from a steady room onto a moving, damp deck. What changes?'],
        ['main', 'Look for one idea that both the old clock and a modern navigation system use.']
      ],
      paraBreaks: [3, 6],
      marks: [0, 4.4, 8.8, 13.2, 17.6, 22.0, 26.4, 30.8, 35.2], duration: 39.8,
      sentences: [
        'For centuries, ocean navigators could measure latitude\u2014their distance north or south of the equator\u2014by sighting the midday sun or North Star.',
        'Measuring longitude, or position east and west, was far harder because Earth rotates steadily beneath the stars.',
        'Without knowing their exact east-west location, ships frequently misjudged reefs and drifted hundreds of miles off course.',
        'Astronomers realized that comparing local solar noon with the exact time at a home port would solve longitude immediately.',
        'Yet ordinary pendulum clocks swung wildly on rolling wooden decks, and humid sea air warped metal springs.',
        'A self-taught carpenter named John Harrison spent three decades inventing a compact marine chronometer that stayed steady through gales and temperature swings.',
        'On a famous Atlantic trial voyage in 1761, Harrison\u2019s pocket-sized timepiece lost only five seconds over two stormy months.',
        'That breakthrough meant crews could calculate their longitude within a single nautical mile and chart coastlines accurately.',
        'Today, satellite navigation still relies on Harrison\u2019s core insight: turning precise time into an exact place on Earth.'
      ],
      questions: [
        [3, 'Why did solving longitude depend on keeping accurate time at sea?', 'Check the fourth sentence for the comparison navigators needed to make.', 'Comparing local solar noon to the exact time at a home port revealed how far east or west a ship had sailed.'],
        [4, 'Why did ordinary pendulum clocks fail aboard ocean ships?', 'Look at the fifth sentence for two shipboard challenges.', 'Rolling decks threw pendulums off rhythm and humid sea air warped metal springs.'],
        [8, 'What lasting idea connects John Harrison\u2019s chronometer to modern satellite navigation?', 'Read the final sentence carefully.', 'Both systems turn precise time measurement into an exact location on Earth.']
      ],
      retell: 'Explain the difference between latitude and longitude, why sea clocks were hard to build, and how Harrison solved the problem.'
    },
    {
      title: 'Sponge parks that soak up cloudbursts', picture: 'spongepark', band: 'fluent', bandLabel: 'Fluent \u00b7 Gr 4\u20136', animLabel: 'Sponge park animation \u00b7 9 sentences',
      packetWords: ['absorb', 'permeable', 'bioswales', 'watershed'],
      shorterWords: ['permeable', 'bioswales', 'microbes'],
      wordMeanings: { microbes: 'Living things too small to see without a microscope.' },
      teacherPrompts: ['Imagine rain landing on pavement and on a garden bed. Where could it go next?', 'Follow one drop through the park. Where does it slow down? When could stored water matter again?'],
      sourceNote: 'How much a park can help depends on the soil and the storm.',
      bigIdea: 'How can the same park help a neighborhood during a storm and weeks later?',
      ideaModel: [5, 8, 'Water can drain through paths into storage. In dry weather that water helps trees stay green.'],
      packetClues: {
        1: { answer: 'A permeable path lets water pass through. The gaps in the gravel show how.' },
        2: { answer: 'The soil, roots and microbes trap oil and grit. Less of it reaches the river.' },
        3: { also: [4], answer: 'Sponge parks give rain a place to soak in during a storm. On dry days people can enjoy the green space.' }
      },
      coaching: [
        ['meaning', 'Trace a raindrop as it hits a gap in the path. Where can it go?'],
        ['cause', 'Follow runoff through the soil. What gets left behind before it reaches the river?'],
        ['main', 'Which sentence connects what people see on a sunny day with what the park does in a storm?']
      ],
      paraBreaks: [3, 6],
      marks: [0, 4.4, 8.8, 13.2, 17.6, 22.0, 26.4, 30.8, 35.2], duration: 39.8,
      sentences: [
        'In a forest, fallen leaves and spongy soil absorb most rainfall right where it lands, feeding streams slowly over weeks.',
        'In densely paved neighborhoods, however, asphalt streets and rooftops seal the ground like an upside-down raincoat.',
        'During a sudden cloudburst, millions of gallons race down storm drains at once, overwhelming pipes and flooding basements.',
        'To break this cycle, urban planners are building "sponge parks" designed to welcome rainwater instead of fighting it.',
        'Walkways use permeable pavers with tiny gravel gaps that let rainwater seep straight through into underground stone basins.',
        'Along street edges, sunken garden bowls called bioswales capture runoff and guide it across deep-rooted native sedges and wildflowers.',
        'As stormwater trickles through roots and sandy soil, microbes naturally trap oil and road grit before clean water reaches the river.',
        'During dry summer weeks, the stored moisture keeps park trees lush and cools surrounding blocks by several degrees.',
        'On sunny mornings a sponge park looks like an ordinary neighborhood green, yet in a downpour it quietly shields the entire watershed.'
      ],
      questions: [
        [4, 'What does the word "permeable" mean in the fifth sentence?', 'Look at the context clue describing tiny gravel gaps that let rainwater seep straight through.', 'Permeable means allowing water or liquid to pass through tiny openings instead of pooling on top.'],
        [6, 'Besides preventing floods, how do bioswales protect nearby rivers?', 'Check the seventh sentence for what roots, sand, and microbes do to runoff.', 'Roots and microbes filter out oil and road grit so cleaner water reaches the river.'],
        [8, 'What is the central idea of this three-paragraph passage?', 'Connect the problem in paragraph 1 with the solution described in paragraphs 2 and 3.', 'Sponge parks copy natural forests to absorb, filter, and store urban stormwater while serving as neighborhood greens.']
      ],
      retell: 'Compare what happens to rain in a paved city versus a sponge park, and explain two benefits of bioswales.'
    },
    {
      title: 'How forest roots trade nutrients underground', picture: 'forestroots', band: 'fluent', bandLabel: 'Fluent \u00b7 Gr 4\u20136', animLabel: 'Forest roots animation \u00b7 9 sentences',
      packetWords: ['filaments', 'symbiotic', 'saplings', 'resilient'],
      shorterWords: ['threads', 'fungi', 'symbiotic'],
      teacherPrompts: ['Two trees look separate above ground. What might you find if you could look under the moss?', 'What would show that a sapling benefited from a link? Distinguish finding carbon from showing that a tree survived.'],
      sourceNote: 'Scientists still debate how often these links help young trees survive.',
      wordMeanings: { neighboring: 'Growing close by.', spreading: 'Reaching out in many directions.', fungi: 'Living things such as mushrooms and molds.', threads: 'Thin strands of fungi that grow near the roots.' },
      bigIdea: 'What details support the idea that one tree depends on other living things?',
      ideaModel: [4, 5, 'Fungi gather materials that roots have trouble reaching. In return, leaves produce sugars that feed the fungi.'],
      packetRetell: 'Explain what trees and fungi exchange. Which other claims about connected trees would you want to check?',
      packetClues: {
        1: { answer: 'The word “because” introduces the clue. Each partner gets something it needs.' },
        2: { related: { 7: 'You found the part about survival. Look for what might reach a young tree in the shade.' }, answer: 'Sugar from taller trees might help a young tree in the shade. Finding sugar alone cannot prove the tree will survive.' },
        3: { also: [6, 9], answer: 'In the text, a link might carry sugar or a warning. The author thinks such links could help a forest stay strong.' }
      },
      coaching: [
        ['meaning', 'Look for an explanation of how each partner benefits.'],
        ['cause', 'Trace what travels from a sunlit tree to a smaller tree in the shade.'],
        ['infer', 'Think about what one tree can warn its neighbors about. How could that help the whole forest?']
      ],
      paraBreaks: [3, 6],
      marks: [0, 4.4, 8.8, 13.2, 17.6, 22.0, 26.4, 30.8, 35.2], duration: 39.8,
      sentences: [
        'Walking through an old pine and birch woodland, each tree trunk looks like an independent tower competing for sun.',
        'Beneath the mossy soil, though, tree roots intertwine with miles of microscopic fungal filaments finer than spider silk.',
        'Biologists call this underground partnership a symbiotic network because both trees and fungi gain something vital.',
        'The spreading fungal threads reach tiny soil pores to collect water, nitrogen, and phosphorus that thick tree roots cannot grasp alone.',
        'In exchange, sunlit leaves convert carbon dioxide into sweet sugars and pump a generous share downward to feed the fungi.',
        'Careful isotope experiments showed that tall canopy trees can even transfer extra carbon sugars through these fungal bridges to shaded saplings nearby.',
        'That quiet boost helps young seedlings survive under dense branches until an opening in the canopy lets direct sunlight through.',
        'When beetles attack one pine, chemical distress signals can also travel through the shared root zone, prompting neighboring trees to raise bitter defenses.',
        'Understanding this hidden economy reminds foresters that protecting old mother trees helps keep the entire woodland resilient.'
      ],
      questions: [
        [2, 'What context clue in the third sentence defines the word "symbiotic"?', 'Look right after the word "because" in sentence three.', 'A symbiotic network is a partnership where both trees and fungi gain something vital.'],
        [5, 'How can a shaded sapling survive even when tall canopy trees block its sunlight?', 'Check the sixth and seventh sentences for what travels through the fungal bridges.', 'Tall canopy trees can share extra carbon sugars through underground fungal bridges to sustain shaded saplings.'],
        [7, 'What inference can you make about why foresters value keeping old trees standing?', 'Combine sentence eight and sentence nine.', 'Old trees supply nutrients and warning connections through the root network that strengthen younger trees around them.']
      ],
      retell: 'Explain the underground exchange between tree roots and fungi and two ways connected trees support one another.'
    },
    {
      title: 'How curb cuts redesigned sidewalks for everyone', picture: 'curbcut', band: 'fluent', bandLabel: 'Fluent \u00b7 Gr 4\u20136', animLabel: 'Universal sidewalks animation \u00b7 9 sentences',
      packetWords: ['curbs', 'advocates', 'skeptics', 'signals'],
      shorterWords: ['ramps', 'barrier', 'captions'],
      teacherPrompts: ['Picture a street corner. Whose route might be interrupted by the way it is built?', 'Pick another barrier in a shared place. Who should help design a change? How does the reading support that choice?'],
      sourceNote: 'This is one part of a longer history. Work on access began years earlier.',
      wordMeanings: { pattern: 'Something that happens in a similar way again and again.', ramps: 'Sloping paths between higher and lower places.', barrier: 'Something that makes it hard to get through or take part.', captions: 'Words on a screen that tell what people say and what sounds you hear.' },
      bigIdea: 'How might a change designed for one group improve life for other people?',
      ideaModel: [3, 6, 'Students called for sloped ramps at street corners. The ramps also helped people pushing strollers or moving goods.'],
      packetClues: {
        1: { answer: 'Student disability rights groups in Berkeley called for ramps at street corners.' },
        2: { related: { 5: 'The ramps became popular. Which line names the different people who used them?' }, answer: 'Parents with strollers, travelers with rolling bags, delivery workers and cyclists all used the ramps. The list shows how many groups benefited.' },
        3: { related: { 9: 'You found a lesson about listening. Look for the line that explains what happens when a barrier is removed.' }, answer: 'A change that removes a barrier for people with disabilities can help many other people too.' }
      },
      coaching: [
        ['detail', 'Find the people taking action. Who did the work of campaigning?'],
        ['evidence', 'Which line shows many different people using the very same change?'],
        ['meaning', 'Look for the idea that ties all the examples together. Who else gains when a barrier is removed?']
      ],
      paraBreaks: [3, 6],
      marks: [0, 4.4, 8.8, 13.2, 17.6, 22.0, 26.4, 30.8, 35.2], duration: 39.8,
      sentences: [
        'Fifty years ago, almost every city sidewalk ended in a sharp six-inch concrete drop down to the street.',
        'For people using wheelchairs, those steep curbs turned an ordinary trip to the library, market, or classroom into a daily barrier.',
        'In the early 1970s, student disability advocates in Berkeley, California campaigned persistently for sloped ramps cut right into street corners.',
        'Some skeptics first argued that pouring curb cuts on every block would serve only a tiny fraction of residents.',
        'Once cities began installing the smooth ramps, however, planners witnessed an unexpected wave of everyday enthusiasm.',
        'Parents pushing baby strollers, travelers pulling rolling suitcases, delivery workers steering hand trucks, and cyclists all rolled effortlessly across the corners.',
        'Today, designers call this pattern the "curb-cut effect": removing a barrier for people with disabilities often improves daily life for the whole community.',
        'The same universal-design mindset inspired closed captions on videos, audio crosswalk signals, and flexible font controls in reading tools.',
        'History shows that when communities listen to excluded voices first, they build smarter, fairer spaces where everyone belongs.'
      ],
      questions: [
        [2, 'Who led the push for sloped sidewalk ramps in Berkeley during the early 1970s?', 'Check the third sentence for the group who campaigned.', 'Student disability advocates in Berkeley, California campaigned for sloped curb cuts.'],
        [5, 'Which evidence disproved the skeptics who thought curb cuts would help only a few people?', 'Look at the sixth sentence listing other everyday users.', 'Parents with strollers, travelers with suitcases, delivery workers, and cyclists all benefited from the ramps.'],
        [6, 'How does the passage define the "curb-cut effect"?', 'Read the seventh sentence right after the colon.', 'The curb-cut effect means that removing a barrier for people with disabilities often improves life for the whole community.']
      ],
      retell: 'Explain why curb cuts were first created, what the "curb-cut effect" means, and give one modern example of universal design.'
    }
  ];
  var MATH_STORIES = [
    ['Picnic apples','combine',8,'+',6,'apples','Red','Green','Both colors belong in one total.','Move 2 from 6 to 8 to make 10. Add what is left.'],
    ['Birds on the fence','change',15,'−',7,'birds','Flew away','Still there','Start with the whole flock. Some fly away.','Take away 5 to reach 10. How many more must you take away?'],
    ['Two readers','compare',14,'−',9,'pages','Devon','Leo','Match one page for each reader. Count the extra pages.','Count up from 9 to 10, then from 10 to 14.'],
    ['A basket of markers','combine',12,'−',5,'markers','Blue','Yellow','You know the whole basket and one part. Find the missing part.','Start with 5 blue markers. Count up until you reach 12.'],
    ['Science kits','equal_groups',4,'×',6,'kits','Table','Kits','Each table has the same number of kits.','Find the number on two tables, then double that amount.'],
    ['Bakery boxes','equal_groups',5,'×',8,'muffins','Box','Muffins','Each box is one equal group of muffins.','Count by eights or find half of ten groups of eight.'],
    ['Two trees','compare',32,'−',18,'feet','Maple','Pine','Find the difference between the two heights.','Count from 18 to 20 and then up to 32. Join the two jumps.'],
    ['The book fair','change',46,'+',19,'graphic novels','Before','Added','The collection grows. Find the new amount.','Add 20 to 46. That is one too many, so take 1 away.'],
    ['Food drive','equal_groups',6,'×',15,'cans','Team','Cans','Each team collects the same amount.','Split 15 into 10 and 5. Find six groups of each and combine them.'],
    ['The final score','compare',84,'−',67,'points','North','South','A winning margin is the gap between the scores.','Count up from 67 to 70. Then count up to 84. Add those two jumps.'],
    ['Two garden beds','combine',125,'−',78,'tulips','Bed A','Bed B','Both beds together make 125. One part is missing.','Start at 78 and count to 80, then 100, then 125. Add the jumps.'],
    ['Water for the field','change',240,'−',85,'liters','Used','Left','The starting amount decreases when water leaves the tank.','Subtract 80 first. Then take away 5 more.'],
    ['Library cart','multistep',35,'−',12,'books','Checked out','On cart','Step 1: 20 + 15 = 35 books on the cart. Step 2: take away the 12 books checked out.','Subtract 10 from 35 to get 25, then subtract 2 more.','Step 1 total: 20 + 15 = 35 books'],
    ['Oren\'s bakery trays','multistep',24,'+',18,'rolls','First 3 trays','Extra rolls','Step 1: 3 trays × 8 = 24 rolls. Step 2: add the 18 cinnamon rolls baked next.','Add 20 to 24 to make 44, then subtract 2.','Step 1 total: 3 × 8 = 24 rolls'],
    ['Trail water bottles','multistep',48,'−',19,'bottles','Handed out','Left in pack','Step 1: 6 crates × 8 = 48 bottles. Step 2: subtract the 19 bottles handed out on the ridge.','Subtract 20 from 48 to get 28, then add 1 back.','Step 1 total: 6 × 8 = 48 bottles'],
    ['Skate park planks','multistep',54,'+',26,'planks','Mon + Tue','Ramp planks','Step 1: 30 + 24 = 54 planks already placed. Step 2: combine with 26 more planks for the ramp.','Add 50 + 20 = 70, then add 4 + 6 = 10 to reach 80.','Step 1 total: 30 + 24 = 54 planks'],
    ['Harbor cargo crates','multistep',64,'−',28,'crates','Hauled away','Still on pier','Step 1: 36 + 28 = 64 crates unloaded from two boats. Step 2: subtract 28 hauled away by truck.','Notice 36 + 28 − 28 leaves the first boat\'s 36 crates!','Step 1 total: 36 + 28 = 64 crates'],
    ['Tessa\'s seed boxes','multistep',4,'×',12,'packets','Box','Packets','Step 1: 19 − 7 = 12 good packets per box. Step 2: find 4 equal boxes of 12 packets.','Split 12 into 10 + 2: four 10s (40) plus four 2s (8).','Step 1 per box: 19 − 7 = 12 packets']
  ];
  var SENTENCE_TASKS = [
    ['Give a reason','because','Choose a reason frogs live near ponds.','they need water','the sun is a star','A reason tells why something happens. Both ideas can be true, but only one explains the first idea.','Frogs live near ponds because they need water.'],
    ['Show a contrast','but','Choose an idea that changes what you might expect.','some spend time on dry land','they live close to water','A contrast adds a different idea. Repeating the first idea does not change what we expect.','Frogs live near ponds, but some spend time on dry land.'],
    ['Show a result','so','Which ending shows a result?','we look for them by the water','the pond is full of water','A result tells what happens next because of the first idea.','Frogs live near ponds, so we look for them by the water.'],
    ['Add a place','where','Which detail tells where the bear slept?','in a quiet cave','all winter','A place answers where. A length of time answers how long.','The bear slept in a quiet cave.'],
    ['Add a time','when','Which detail tells when the students cheered?','when the ball went in','with loud voices','Listen for an event that tells when it happened.','The students cheered when the ball went in.'],
    ['Add a cause','why','Which detail gives a reason for the change?','because they got water and warmth','in three little pots','A reason answers why. A pot tells us where.','The seeds sprouted because they got water and warmth.'],
    ['Join related ideas','and','Which sentence keeps all three ideas?','Bees collect nectar, make honey and store the honey in the hive.','Bees collect honey and store flowers in the hive.','Check what the bees collect, what they make and what they store.','Honeybees collect nectar, make honey and store it in the hive.'],
    ['Cause and effect','because','Which sentence gives the cause after “because”?','The river rose because heavy rain fell.','Heavy rain fell because the river rose.','Decide which event helps explain the other.','The river rose quickly because heavy rain fell all night.'],
    ['A surprising fact','although','Which sentence shows a contrast and keeps both facts?','Glaciers move slowly although they look frozen solid.','Glaciers move so fast that the ice melts.','Look for a surprising difference between how the ice looks and what it does.','Although glaciers look frozen solid, they slowly move downhill.'],
    ['Explain a classroom fix','because','Which ending gives the real reason felt panels help students hear?', 'because soft panels absorb bouncing echoes', 'because soft panels are always bright blue', 'A cause explains how the panels change sound in the room.', 'Felt ceiling panels help students hear clearly because soft panels absorb bouncing echoes.'],
    ['Compare two studies','while','Which sentence combines both library studies fairly?', 'Fine-free rules bring more families in while clear replacement rules protect small branches.', 'Fine-free rules close libraries while replacement rules lose more books.', 'Look for both positive findings working side by side.', 'Fine-free rules bring more families in while clear replacement rules protect small branches.'],
    ['Put build steps in order','before','Which sentence puts the skate park build steps in the right order?', 'The crew pours smooth concrete before skaters test the ramps.', 'Skaters test the ramps before the crew checks the ground.', 'Think about what must be finished first for safety.', 'The crew pours smooth concrete before skaters test the ramps.'],
    ['Cite text evidence','for example','Which detail gives solid evidence that oyster reefs calm waves?', 'for example, wave-height readings dropped behind the reef', 'for example, oysters live in the ocean', 'Evidence uses a measured observation that proves the claim.', 'Oyster reefs protect marshes; for example, wave-height readings dropped behind the reef.'],
    ['Show a careful contrast','however','Which sentence shows a thoughtful contrast at the food truck?', 'The lunch line moves quickly; however, the crew still cleans every pan after closing.', 'The lunch line moves quickly; however, people like eating lunch.', 'However introduces a balancing detail that contrasts with rushing.', 'The lunch line moves quickly; however, the crew still cleans every pan after closing.'],
    ['Connect training to result','therefore','Which sentence shows a result caused by steady race training?', 'She trained a little longer each week; therefore, she finished her first race calmly.', 'She finished her first race calmly; therefore, she never practiced at all.', 'Therefore introduces the outcome that followed the training.', 'She trained a little longer each week; therefore, she finished her first race calmly.']
  ];
  var LISTENING_GROUPS = [
    ['read','Read together',READING_TASKS],
    ['math','Math stories',MATH_STORIES],
    ['sentence','Sentences',SENTENCE_TASKS]
  ];
  var LISTENING_TASKS = [];
  LISTENING_GROUPS.forEach(function (group) {
    group[2].forEach(function (data, i) {
      LISTENING_TASKS.push({ id: group[0] + (i + 1), kind: group[0], group: group[1], title: data.title || data[0], data: data });
    });
  });
  function listeningTask(id, customPassage, customPassages) {
    if (isCustomReadId(id)) {
      var customTasks = buildCustomPassageTasks(customPassages, customPassage);
      for (var ci = 0; ci < customTasks.length; ci++) {
        if (customTasks[ci].id === id) return customTasks[ci];
      }
      return null;
    }
    return LISTENING_TASKS.find(function (task) { return id === task.id; });
  }
  function inspectCustomPassageText(rawText) {
    var raw = String(rawText == null ? '' : rawText).replace(/<[^>]*>/g, ' ');
    var sentences = [], error = '';
    if (raw.length > 1400) return { sentences: [], error: 'Shorten the passage to 700 characters.' };
    raw.split(/[\r\n]+/).forEach(function (line) {
      // Split before applying limits. Saved passages join all sentences onto one line.
      var text = cleanStr(line), start = 0, end = /[.!?]+["'\u201d\u2019)]*(?=\s|$)/g, match;
      while ((match = end.exec(text))) {
        var sentence = text.slice(start, end.lastIndex).trim();
        if (end.lastIndex < text.length && /\b(?:Mr|Ms|Mrs|Dr|Prof|St)\.$/i.test(sentence)) continue;
        sentences.push(sentence);
        start = end.lastIndex;
      }
      var tail = text.slice(start).trim();
      if (tail) sentences.push(tail + '.');
    });
    var longLine = sentences.findIndex(function (s) { return s.length > 220; });
    if (sentences.length > 6) error = 'There are ' + sentences.length + ' sentences. Use up to 6 per passage.';
    else if (longLine >= 0) error = 'Shorten sentence ' + (longLine + 1) + ' to 220 characters or split it on a new line.';
    else if (sentences.join(' ').length > 700) error = 'Shorten the passage to 700 characters including punctuation.';
    return { sentences: error ? [] : sentences, error: error };
  }
  function sanitizeCustomPassage(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    var sentences = inspectCustomPassageText(raw.text).sentences;
    if (!sentences.length) return null;
    var title = cleanStr(String(raw.title == null ? '' : raw.title).replace(/<[^>]*>/g, ' ') || 'Class Reading Passage', 60) || 'Class Reading Passage';
    var scene = VALID_PASSAGE_SCENES.indexOf(raw.scene) >= 0 ? raw.scene : 'pond';
    var question = cleanStr(String(raw.question == null ? '' : raw.question).replace(/<[^>]*>/g, ' '), 140);
    var parsedAns = typeof raw.answerLine === 'number'
      ? Math.floor(raw.answerLine)
      : parseInt(String(raw.answerLine == null ? '' : raw.answerLine), 10);
    var answerLine = (isFinite(parsedAns) && !isNaN(parsedAns))
      ? Math.max(0, Math.min(sentences.length - 1, parsedAns))
      : 0;
    var audioDataUri = (typeof raw.audioDataUri === 'string' && raw.audioDataUri.length <= 520000) ? safeAudioUri(raw.audioDataUri) : '';
    var outObj = { title: title, scene: scene, text: sentences.join(' '), sentences: sentences, question: question, answerLine: answerLine };
    if (audioDataUri) outObj.audioDataUri = audioDataUri;
    return outObj;
  }
  function sanitizeCustomPassagesList(rawList, fallbackSingle) {
    var out = [], seenTitles = Object.create(null);
    function addCandidate(raw) {
      if (out.length >= MAX_CUSTOM_PASSAGES) return;
      var clean = sanitizeCustomPassage(raw);
      if (!clean) return;
      var key = clean.title.toLowerCase();
      if (seenTitles[key]) return;
      seenTitles[key] = true;
      out.push(clean);
    }
    if (Array.isArray(rawList)) {
      for (var i = 0; i < rawList.length; i++) addCandidate(rawList[i]);
    }
    if (fallbackSingle) addCandidate(fallbackSingle);
    return out;
  }
  function buildCustomPassageTask(rawCustom, optIndex) {
    var clean = sanitizeCustomPassage(rawCustom);
    if (!clean) return null;
    var idx = (typeof optIndex === 'number' && isFinite(optIndex) && optIndex >= 0 && optIndex < CUSTOM_READ_IDS.length) ? Math.floor(optIndex) : 0;
    var taskId = CUSTOM_READ_IDS[idx] || 'custom-read';
    var count = clean.sentences.length, stepSec = 3.6, marks = [];
    for (var i = 0; i < count; i++) marks.push(Number((i * stepSec).toFixed(2)));
    var duration = Number((count * stepSec + 0.4).toFixed(2));
    var sceneLabel = SCENE_LABELS[clean.scene] || 'Animated scene';
    var firstIdx = 0, midIdx = Math.min(count - 1, Math.floor(count / 2)), lastIdx = count - 1;
    var startCheck = [firstIdx, 'Which sentence starts the passage and sets the scene?', 'Check the very first sentence at the top.', 'Sentence 1 introduces what is happening first.'];
    var midCheck = [midIdx, 'Which sentence tells what happens in the middle?', 'Read the middle sentences to find the key detail.', 'The middle sentence connects the beginning and the ending.'];
    var endCheck = [lastIdx, 'Which sentence wraps up the passage at the end?', 'Look at the final sentence of the passage.', 'The last sentence shows how the passage finishes.'];
    var questions = [];
    if (clean.question) {
      questions.push([clean.answerLine, clean.question, 'Look back at each sentence to find the clue.', 'Sentence ' + (clean.answerLine + 1) + ' gives the key detail.']);
      if (count >= 2) {
        var cands = (count >= 3 && midIdx !== firstIdx && midIdx !== lastIdx) ? [startCheck, midCheck, endCheck] : [startCheck, endCheck];
        var extras = cands.filter(function (c) { return c[0] !== clean.answerLine; }).slice(0, 2);
        questions = questions.concat(extras.slice(0, 2));
      }
    } else {
      questions.push(startCheck);
      if (count >= 2) questions.push(endCheck);
      if (count >= 3 && midIdx !== firstIdx && midIdx !== lastIdx) questions.splice(1, 0, midCheck);
    }
    return {
      id: taskId, kind: 'read', group: 'Read together', title: clean.title,
      data: {
        title: clean.title, picture: clean.scene, band: 'custom', bandLabel: 'Teacher passage',
        animLabel: sceneLabel + ' \u00b7 ' + count + ' sentence' + (count === 1 ? '' : 's'),
        sentences: clean.sentences.slice(), marks: marks, duration: duration, questions: questions,
        retell: 'Retell "' + clean.title + '" in your own words. Share one detail you pictured in the scene.',
        isCustom: true, customIndex: idx, customQuestion: clean.question, customAnswerLine: clean.answerLine,
        audioDataUri: clean.audioDataUri || ''
      }
    };
  }
  function buildCustomPassageTasks(rawList, fallbackSingle) {
    var list = sanitizeCustomPassagesList(rawList, fallbackSingle);
    return list.map(function (clean, idx) {
      return buildCustomPassageTask(clean, idx);
    }).filter(Boolean);
  }
  function passageSentencesOf(task) {
    if (!task) return [];
    if (task.data && Array.isArray(task.data.sentences) && task.data.sentences.length) {
      return task.data.sentences.map(function (s) { return cleanStr(s, 220); }).filter(Boolean);
    }
    var raw = (LISTENING_TEXT && typeof LISTENING_TEXT[task.id] === 'string') ? LISTENING_TEXT[task.id] : '';
    if (!raw) return [];
    var parts = raw.match(/[^.!?]+[.!?]+/g);
    if (!parts || !parts.length) return [raw.trim()].filter(Boolean);
    return parts.map(function (p) { return p.trim(); }).filter(Boolean);
  }
  // The same short, ordered selection travels in station links, drafts and offline files.
  var MAX_PACKET_READS = 5;
  // Stable print references survive an edited title or a change to the word count.
  // Keep these numbers with the metadata in a pruned offline file too.
  [
    [22, 21, 23, 11, 12, 10, 13, 4, 1, 5, 31, 32, 34, 33, 35],
    [14, 15, 27, 29, 2, 6, 30, 28, 26, 3, 36, 38, 37, 39, 40],
    [16, 18, 17, 19, 20, 24, 25, 9, 8, 7, 41, 42, 43, 45, 44]
  ].forEach(function (order, book) {
    order.forEach(function (n, i) {
      var meta = READ_PASSAGE_META['read' + n];
      meta.bookNumber = book + 1;
      meta.readingNumber = i + 1;
    });
  });
  function packetBookPart(ids) {
    if (ids.length !== MAX_PACKET_READS) return null;
    var first = READ_PASSAGE_META[ids[0]], start = first.readingNumber;
    if (!start || (start - 1) % MAX_PACKET_READS) return null;
    if (!ids.every(function (id, i) {
      var meta = READ_PASSAGE_META[id];
      return meta.bookNumber === first.bookNumber && meta.readingNumber === start + i;
    })) return null;
    return { book: first.bookNumber, part: 1 + (start - 1) / MAX_PACKET_READS, start: start };
  }
  var STORY_PACKET_STARTERS = [
    { key: 'read-set-10-1-11', title: 'Pond adventures', prompt: 'Pick two animals. Where do they go? Show how they move.' },
    { key: 'read-set-26-39-38', title: 'From plan to place', prompt: 'Choose two projects. How did the builders solve a problem in each one?' },
    { key: 'read-set-24-43-45', title: 'Design for everyone', prompt: 'Compare two places. What changed, and who benefited from the change?' },
    { key: 'read-set-5-36-9', title: 'After dark', prompt: 'How do animals use the night in different ways? Find a clue in two readings.' }
  ];
  // Every reading has a companion text. Both reading orders share the same question.
  var READING_PAIRS = [
    { key: 'read-set-1-11', title: 'Two frogs on the move', prompt: 'What happens just before and after each splash? Look for places where the frogs come to rest.' },
    { key: 'read-set-2-5', title: 'Messages without words', prompt: 'How do a bee and a firefly send a message without words? Show what each animal does.' },
    { key: 'read-set-2-36', title: 'Visitors to flowers', prompt: 'What do a bee and a moth pick up when they visit flowers? Look at how each one carries it.' },
    { key: 'read-set-3-37', title: 'Ice and water carve rock', prompt: 'How can ice and water each use smaller rocks to change the shape of a valley?' },
    { key: 'read-set-4-39', title: 'A place to grow', prompt: 'What helps the seed grow? How do the neighbors make sure their plants get what they need?' },
    { key: 'read-set-6-7', title: 'Homes by the water', prompt: 'How does water create a home for different animals in these two places?' },
    { key: 'read-set-8-43', title: 'Where the rain goes', prompt: 'Trace the water after it rains. Where does it go in the mountains and in the park?' },
    { key: 'read-set-9-28', title: 'Ready to move', prompt: 'What does an owl notice? What does the keeper notice on the field? How does that help each one move?' },
    { key: 'read-set-10-32', title: 'A choice to help', prompt: 'How do the hen and the two friends help someone else?' },
    { key: 'read-set-12-34', title: 'A day to share', prompt: 'What do the people share? Show how you can tell they enjoyed their day together.' },
    { key: 'read-set-13-14', title: 'Boats in bad weather', prompt: 'Imagine standing by the water in each story. What could you see or hear near the boats?' },
    { key: 'read-set-15-35', title: 'Maya’s sketchbook', prompt: 'What does the artist draw on each trip? What might those two drawings help her remember?' },
    { key: 'read-set-16-38', title: 'A safer crossing', prompt: 'How does each team build a crossing that can stand up to the weather?' },
    { key: 'read-set-17-39', title: 'Greener city spaces', prompt: 'How do people bring plants to a city block? Show how they help those plants get enough water.' },
    { key: 'read-set-18-40', title: 'Helping travelers', prompt: 'What could people do to help fish and butterflies along the way?' },
    { key: 'read-set-19-44', title: 'What a tree can tell us', prompt: 'What can the rings of a tree tell us about water? How do roots get water with help from other living things?' },
    { key: 'read-set-20-41', title: 'Measuring the sea', prompt: 'What tools do the teams put in the water? Explain what each team hopes to learn.' },
    { key: 'read-set-21-22', title: 'A mat and a map', prompt: 'A map appears in each story. What do the friends do at the end of each one?' },
    { key: 'read-set-23-42', title: 'By the dock and out at sea', prompt: 'What can you see from the dock? Far from land, what could help you find your way?' },
    { key: 'read-set-24-45', title: 'Removing barriers', prompt: 'What can get in the way of learning or getting around? Show how a design change can help in each place.' },
    { key: 'read-set-25-26', title: 'Places for more people', prompt: 'How could a library rule and a park design help more people use those places?' },
    { key: 'read-set-27-31', title: 'Getting food ready', prompt: 'What jobs do people share to get food ready at the farm and in the truck?' },
    { key: 'read-set-29-33', title: 'Making a show or a game', prompt: 'How do people react to a game or a show? What might the creators learn by watching them?' },
    { key: 'read-set-28-30', title: 'Learning from practice', prompt: 'What can a keeper and a runner do over time to get better at their sport?' }
  ];
  function readingPacketIds(key) {
    if (typeof key !== 'string' || key.length > 8 + MAX_PACKET_READS * 3 || !/^read-set-[1-9]\d?(?:-[1-9]\d?)*$/.test(key)) return [];
    var ids = key.slice(9).split('-').map(function (n) { return 'read' + n; });
    if (ids.length > MAX_PACKET_READS || !ids.every(function (id, i) {
      return ALL_READ_IDS.indexOf(id) >= 0 && ids.indexOf(id) === i;
    })) return [];
    return ids;
  }
  function readingPacketChoice(ids) {
    if (!Array.isArray(ids) || !ids.length || ids.length > MAX_PACKET_READS ||
        !ids.every(function (id) { return ALL_READ_IDS.indexOf(id) >= 0; })) return '';
    var key = 'read-set-' + ids.map(function (id) { return id.slice(4); }).join('-');
    return readingPacketIds(key).length === ids.length ? key : '';
  }
  // Keep hyphenated terms and dates together. A dash separating two
  // clauses can also separate words without any intervening spaces.
  function passageWordCount(lines) {
    var text = Array.isArray(lines) ? lines.join(' ') : String(lines || '');
    return text.split(/[\s\u2013\u2014]+/).filter(Boolean).length;
  }
  function readingPacketPlan(key, shorter) {
    var ids = readingPacketIds(key);
    if (!ids.length) return null;
    // Moving a story changes the reading order, but the discussion still fits.
    var match = (ids.length === 2 ? READING_PAIRS : STORY_PACKET_STARTERS).find(function (s) {
      var included = readingPacketIds(s.key);
      return included.length === ids.length && included.every(function (id) { return ids.indexOf(id) >= 0; });
    });
    var words = 0, questions = 0;
    var readings = ids.map(function (id) {
      var task = listeningTask(id);
      var sentences = shorter === true && SIMPLE_READ_SENTENCES[id] || passageSentencesOf(task);
      var count = passageWordCount(sentences);
      words += count;
      questions += task.data.questions.length;
      return { id: id, title: task.title, words: count, band: READ_PASSAGE_META[id].band, questions: task.data.questions.length };
    });
    var bookPart = packetBookPart(ids);
    return { key: key, starterKey: match && ids.length !== 2 ? match.key : '', pairKey: match && ids.length === 2 ? match.key : '',
      bookPart: bookPart,
      readings: readings, words: words, questions: questions,
      title: match ? match.title : bookPart ? 'Book ' + bookPart.book + ' · Part ' + bookPart.part :
        (ids.length === 1 ? readings[0].title : 'My story packet'),
      prompt: match ? match.prompt : (ids.length === 1 ? listeningTask(ids[0]).data.bigIdea || 'Which detail would you share with a friend? Why?' :
        'What is alike or different in two readings? Use one detail from each.') };
  }
  // The teacher download and the offline player need the same set of clips.
  // Only count words from prompts visible to a learner in this packet.
  // A punctuation clue from the full text does not transfer to both editions.
  function readingHint(question) {
    return question[2] === 'Read the seventh sentence right after the colon.'
      ? 'Read the seventh sentence carefully.' : question[2];
  }
  // The original question and audio stay available in the full library.
  // Packet notes use the printed numbers for both questions and lines.
  function packetClue(data, index, unit) {
    var q = data.questions[index], note = data.packetClues && data.packetClues[index + 1] || {};
    var also = note.also || [];
    return {
      lines: [q[0] + 1].concat(also),
      other: also.length ? 'Also accept ' + (unit || 'sentence').toLowerCase() + ' ' + also.join(' or ') + '.' : '',
      answer: note.answer || q[3], hint: note.hint || readingHint(q), related: note.related
    };
  }
  // Validate and ship the same sentence boundaries the audio buttons use.
  function packetResponseLines(data) {
    var lines = [];
    function add(text) {
      if (text) Array.prototype.push.apply(lines, sentencesIn(text));
    }
    add(data.packetRetell);
    Object.keys(data.packetClues || {}).forEach(function (n) {
      var note = data.packetClues[n];
      add(note.hint);
      add(note.answer);
      Object.keys(note.related || {}).forEach(function (line) { add(note.related[line]); });
    });
    return lines;
  }
  function packetPrompts(key) {
    var plan = readingPacketPlan(key);
    if (!plan) return [];
    var prompts = [plan.prompt];
    plan.readings.forEach(function (item) {
      var data = listeningTask(item.id).data;
      (data.coaching || []).forEach(function (cue) { prompts.push(cue[1]); });
      if (data.bigIdea) prompts.push(data.bigIdea);
      if (data.sourceNote) prompts.push(data.sourceNote);
      Array.prototype.push.apply(prompts, packetResponseLines(data));
    });
    return prompts;
  }
  function packetPromptWords(key) {
    return Array.from(new Set(tokenizeSpokenWords(packetPrompts(key).join(' '))));
  }
  // Save only the position and which clues needed another look. Never store responses.
  function normalizeReadingPackets(raw) {
    var packets = [], byKey = Object.create(null);
    if (!Array.isArray(raw)) return packets;
    raw.slice(0, 40).forEach(function (p) {
      var ids = readingPacketIds(p && p.key);
      if (!ids.length || !Array.isArray(p.steps)) return;
      var saved = byKey[p.key];
      if (!saved) {
        if (packets.length >= 20) return;
        saved = { key: p.key, steps: ids.map(function () { return { found: 0, review: [], finished: false }; }) };
        packets.push(saved);
        byKey[p.key] = saved;
      }
      saved.steps.forEach(function (step, i) {
        var row = p.steps[i];
        if (!row || typeof row !== 'object') return;
        // A pruned offline file may not contain other packets' passage text.
        var count = listeningTask(ids[i]).data.questions.length || 3;
        var found = Number.isInteger(row.found) && row.found >= 0 && row.found <= count ? row.found : 0;
        step.found = Math.max(step.found, found);
        if (row.finished === true && found === count) step.finished = true;
        if (Array.isArray(row.review)) {
          for (var q = 0; q < count && q <= found; q++) {
            if (row.review.indexOf(q) >= 0 && step.review.indexOf(q) < 0) step.review.push(q);
          }
        }
      });
    });
    return packets;
  }
  function readingPacketProgress(cottage, key) {
    var packets = normalizeReadingPackets(cottage && cottage.readingPackets);
    return packets.find(function (p) { return p.key === key; }) || normalizeReadingPackets([{ key: key, steps: [] }])[0];
  }
  // A reading log can travel on a USB drive. Read only the small, versioned
  // bookmark as text. Never open the submitted document or parse its markup.
  var MAX_READING_LOG_BYTES = 32768;
  function readPacketBookmark(text, key) {
    if (typeof text !== 'string' || text.length > MAX_READING_LOG_BYTES) return null;
    var marker = '<meta name="story-packet-bookmark-v1" content="';
    var pos = text.indexOf(marker);
    if (pos < 0 || pos !== text.lastIndexOf(marker)) return null;
    pos += marker.length;
    var end = text.indexOf('">', pos);
    if (end <= pos || end - pos > 2048) return null;
    try {
      var raw = decodeURIComponent(text.slice(pos, end));
      var packet = normalizeReadingPackets([JSON.parse(raw)])[0];
      // Reject truncated steps, unexpected fields and out-of-range questions.
      if (!packet || JSON.stringify(packet) !== raw) return null;
      return packet.key === key ? packet : { mismatch: true };
    } catch (_) { return null; }
  }
  function listeningChoice(val, customPassage, customPassages) {
    if (readingPacketIds(val).length) return val;
    var customTasks = buildCustomPassageTasks(customPassages, customPassage);
    if (val === 'read-all' || val === 'read-early' || val === 'read-growing' || val === 'read-fluent' ||
        val === 'math-all' || val === 'math-combine' || val === 'math-change' || val === 'math-compare' || val === 'math-equal' || val === 'math-multistep' ||
        val === 'sentence-all' || val === 'sentence-evidence') return val;
    if (val === 'custom-all') return customTasks.length ? 'custom-all' : '';
    if (isCustomReadId(val)) {
      for (var i = 0; i < customTasks.length; i++) if (customTasks[i].id === val) return val;
      return '';
    }
    return listeningTask(val) ? val : '';
  }
  function listeningIds(val, customPassage, customPassages) {
    var packet = readingPacketIds(val);
    if (packet.length) return packet;
    var customTasks = buildCustomPassageTasks(customPassages, customPassage);
    var customIds = customTasks.map(function (t) { return t.id; });
    if (val === 'read-all') return ALL_READ_IDS.concat(customIds);
    if (val === 'read-early') return EARLY_READ_IDS.slice();
    if (val === 'read-growing') return GROWING_READ_IDS.slice();
    if (val === 'read-fluent') return FLUENT_READ_IDS.slice();
    if (val === 'math-all') return ALL_MATH_IDS.slice();
    if (val === 'math-combine') return MATH_COMBINE_IDS.slice();
    if (val === 'math-change') return MATH_CHANGE_IDS.slice();
    if (val === 'math-compare') return MATH_COMPARE_IDS.slice();
    if (val === 'math-equal') return MATH_EQUAL_IDS.slice();
    if (val === 'math-multistep') return MATH_MULTISTEP_IDS.slice();
    if (val === 'sentence-all') return ALL_SENTENCE_IDS.slice();
    if (val === 'sentence-evidence') return SENTENCE_EVIDENCE_IDS.slice();
    if (val === 'custom-all') return customIds;
    if (isCustomReadId(val)) return customIds.indexOf(val) >= 0 ? [val] : [];
    return listeningTask(val) ? [val] : [];
  }
  function isMultiPassageBundle(val) {
    return readingPacketIds(val).length > 0 || val === 'read-all' || val === 'read-early' || val === 'read-growing' || val === 'read-fluent' || val === 'custom-all' ||
      val === 'math-all' || val === 'math-combine' || val === 'math-change' || val === 'math-compare' || val === 'math-equal' || val === 'math-multistep' ||
      val === 'sentence-all' || val === 'sentence-evidence';
  }
  function listeningBundleKind(val) {
    var v = String(val || '');
    if (v === 'math-all' || v === 'math-combine' || v === 'math-change' || v === 'math-compare' || v === 'math-equal' || v === 'math-multistep' || /^math\d+$/.test(v)) return 'math';
    if (v === 'sentence-all' || v === 'sentence-evidence' || /^sentence\d+$/.test(v)) return 'sentence';
    return 'read';
  }
  function listeningBundleLabel(val, customPassage, customPassages) {
    var packet = readingPacketPlan(val);
    if (packet) return packet.title + ' (' + packet.readings.length + (packet.readings.length === 1 ? ' passage)' : ' passages)');
    var customTasks = buildCustomPassageTasks(customPassages, customPassage);
    var cCount = customTasks.length;
    if (val === 'read-all') {
      if (!cCount) return 'All ' + ALL_READ_IDS.length + ' animated passages';
      return 'All ' + ALL_READ_IDS.length + ' animated passages + ' + (cCount === 1 ? 'Custom' : cCount + ' Custom');
    }
    if (val === 'read-early') return 'Early animated passages (Gr 1\u20132, ' + EARLY_READ_IDS.length + ' passages)';
    if (val === 'read-growing') return 'Growing animated passages (Gr 3\u20135, ' + GROWING_READ_IDS.length + ' passages)';
    if (val === 'read-fluent') return 'Fluent animated passages (Gr 4\u20136, ' + FLUENT_READ_IDS.length + ' passages)';
    if (val === 'math-all') return 'All ' + ALL_MATH_IDS.length + ' math stories';
    if (val === 'math-combine') return 'Combine math stories (3 stories)';
    if (val === 'math-change') return 'Change math stories (3 stories)';
    if (val === 'math-compare') return 'Compare math stories (3 stories)';
    if (val === 'math-equal') return 'Equal-groups math stories (3 stories)';
    if (val === 'math-multistep') return 'Two-step math stories (' + MATH_MULTISTEP_IDS.length + ' stories)';
    if (val === 'sentence-all') return 'All ' + ALL_SENTENCE_IDS.length + ' sentence builders';
    if (val === 'sentence-evidence') return 'Cause, contrast & evidence sentences (' + SENTENCE_EVIDENCE_IDS.length + ' builders)';
    if (val === 'custom-all') {
      if (cCount === 1) return 'Custom passage: ' + customTasks[0].title;
      return cCount > 1 ? ('All ' + cCount + ' saved custom passages') : 'All saved custom passages';
    }
    if (isCustomReadId(val)) {
      for (var i = 0; i < customTasks.length; i++) {
        if (customTasks[i].id === val) return 'Custom passage: ' + customTasks[i].title;
      }
      return 'Custom animated passage';
    }
    return '';
  }
  var KARAOKE_WORD_SPLIT_RE = /([A-Za-z]+(?:['\u2019][A-Za-z]+)*)/g;
  var KARAOKE_WORD_TEST_RE = /^[A-Za-z]+(?:['\u2019][A-Za-z]+)*$/;
  function tokenizeSpokenWords(text) {
    var raw = String(text || '').toLowerCase().replace(/[\u2018\u2019]/g, "'");
    var matches = raw.match(/[a-z]+(?:'[a-z]+)?/g);
    if (!matches) return [];
    return matches.filter(function (w) { return w && !PROTO_BLOCK[w]; });
  }
  function formatWordWithSyllableDots(rawWord) {
    var s = String(rawWord == null ? '' : rawWord);
    if (!s) return s;
    var norm = s.toLowerCase().replace(/[\u2018\u2019]/g, "'");
    var syls = (typeof getWordSyllables === 'function') ? getWordSyllables(norm) : null;
    if (!syls || syls.length < 2) return s;
    var joined = syls.join('');
    if (joined !== norm) return s;
    var out = '';
    var cursor = 0;
    for (var i = 0; i < syls.length; i++) {
      var segLen = syls[i].length;
      if (i > 0) out += '\u00b7';
      out += s.slice(cursor, cursor + segLen);
      cursor += segLen;
    }
    if (cursor < s.length) out += s.slice(cursor);
    return out;
  }
  function formatSentenceWithSyllableDots(sentenceText) {
    var text = String(sentenceText == null ? '' : sentenceText);
    if (!text) return '';
    return text.split(KARAOKE_WORD_SPLIT_RE).map(function (part) {
      if (!part || !KARAOKE_WORD_TEST_RE.test(part)) return part;
      return formatWordWithSyllableDots(part);
    }).join('');
  }
  function renderKaraokeSentenceContent(doc, containerEl, sentenceText, opts) {
    if (!doc || !containerEl) return [];
    while (containerEl.firstChild) containerEl.removeChild(containerEl.firstChild);
    var showDots = !!(opts && opts.syllableDots);
    var tagReadClues = !!(opts && opts.tagReadClues);
    var text = String(sentenceText == null ? '' : sentenceText);
    var parts = text.split(KARAOKE_WORD_SPLIT_RE);
    var spans = [];
    var tokIdx = 0;
    for (var i = 0; i < parts.length; i++) {
      var part = parts[i];
      if (!part) continue;
      if (KARAOKE_WORD_TEST_RE.test(part)) {
        var norm = part.toLowerCase().replace(/[\u2018\u2019]/g, "'");
        if (!PROTO_BLOCK[norm]) {
          var sp = doc.createElement('span');
          sp.className = 'st-read-tok';
          sp.setAttribute('data-st-tok-idx', String(tokIdx));
          sp.setAttribute('data-st-tok-word', norm);
          if (tagReadClues) {
            var rTok = classifyReadingStoryToken(part);
            if (rTok) sp.setAttribute('data-st-read-token', rTok);
          }
          sp.textContent = showDots ? formatWordWithSyllableDots(part) : part;
          containerEl.appendChild(sp);
          spans.push(sp);
          tokIdx += 1;
          continue;
        }
      }
      containerEl.appendChild(doc.createTextNode(part));
    }
    return spans;
  }
  function clearKaraokeHighlights(rootEl) {
    if (!rootEl || typeof rootEl.querySelectorAll !== 'function') return;
    var active = rootEl.querySelectorAll('.st-read-tok.st-tok-active, [data-st-tok-active="1"]');
    for (var i = 0; i < active.length; i++) {
      if (active[i].classList) active[i].classList.remove('st-tok-active');
      if (active[i].removeAttribute) active[i].removeAttribute('data-st-tok-active');
    }
  }
  function highlightKaraokeToken(lineEl, tokIdx) {
    if (!lineEl || typeof lineEl.querySelectorAll !== 'function') return null;
    clearKaraokeHighlights(lineEl);
    if (typeof tokIdx !== 'number' || tokIdx < 0) return null;
    var target = lineEl.querySelector('[data-st-tok-idx="' + Math.floor(tokIdx) + '"]');
    if (!target) return null;
    if (target.classList) target.classList.add('st-tok-active');
    if (target.setAttribute) target.setAttribute('data-st-tok-active', '1');
    return target;
  }
  function passageWordTokens(task) {
    if (!task) return { words: [], letters: [] };
    var wordSet = Object.create(null), letterSet = Object.create(null);
    var addLine = function (line) {
      tokenizeSpokenWords(line).forEach(function (tok) {
        if (tok === 'a' || tok === 'i') letterSet[tok] = true;
        else wordSet[tok] = true;
      });
    };
    passageSentencesOf(task).forEach(addLine);
    if (task.kind === 'read' && !isRecordedReadId(task.id) && task.data) {
      (task.data.questions || []).forEach(function (q) { addLine(q[1]); addLine(q[2]); addLine(q[3]); });
      addLine(task.data.retell);
      addLine('Tell it in your own words. Try another sentence.');
    }
    return { words: Object.keys(wordSet), letters: Object.keys(letterSet) };
  }
  function collectStandalonePassageTokens(listenBundleIds, customPassage, customPassages, includeRecorded) {
    var wordSet = Object.create(null), letterSet = Object.create(null);
    var customTasks = buildCustomPassageTasks(customPassages, customPassage);
    var customById = Object.create(null);
    customTasks.forEach(function (ct) { customById[ct.id] = ct; });
    (Array.isArray(listenBundleIds) ? listenBundleIds : []).forEach(function (lid) {
      if (!includeRecorded && isRecordedReadId(lid)) return;
      var t = customById[lid] || listeningTask(lid);
      if (!t || t.kind !== 'read') return;
      var toks = passageWordTokens(t);
      toks.words.forEach(function (w) {
        wordSet[w] = true;
        var gl = lookupStoryGlossaryEntry(w, includeRecorded ? lid : '');
        if (gl && gl.def) {
          tokenizeSpokenWords(gl.def).forEach(function (dw) {
            if (dw === 'a' || dw === 'i') letterSet[dw] = true;
            else wordSet[dw] = true;
          });
        }
      });
      toks.letters.forEach(function (ch) { letterSet[ch] = true; });
    });
    return { words: Object.keys(wordSet), letters: Object.keys(letterSet) };
  }
  function passageBandOf(taskId, customPassage, customPassages) {
    if (isCustomReadId(taskId)) return listeningTask(taskId, customPassage, customPassages) ? 'custom' : '';
    return READ_BAND_BY_ID[taskId] || 'early';
  }
  function sentenceTimeSpan(task, lineIdx) {
    var marks = (task && task.data && Array.isArray(task.data.marks)) ? task.data.marks : [];
    var s0 = typeof marks[lineIdx] === 'number' ? marks[lineIdx] : lineIdx * 3.6;
    var s1;
    if (typeof marks[lineIdx + 1] === 'number') s1 = marks[lineIdx + 1];
    else if (task && task.data && typeof task.data.duration === 'number' && task.data.duration > s0) s1 = task.data.duration;
    else if (task && isRecordedReadId(task.id)) s1 = [22.44, 24.696, 43.625][Number(task.id.slice(-1)) - 1] || (s0 + 3.6);
    else s1 = s0 + 3.6;
    return { start: s0, end: Math.max(s0 + 0.6, s1) };
  }
  function setAnimPlayingAttr(artCtrl, playing) {
    if (!artCtrl || !artCtrl.svg) return;
    if (playing) {
      artCtrl.svg.setAttribute('data-st-anim-playing', '1');
      if (artCtrl.svg.parentNode && artCtrl.svg.parentNode.setAttribute) artCtrl.svg.parentNode.setAttribute('data-st-anim-playing', '1');
    } else {
      artCtrl.svg.removeAttribute('data-st-anim-playing');
      if (artCtrl.svg.parentNode && artCtrl.svg.parentNode.removeAttribute) artCtrl.svg.parentNode.removeAttribute('data-st-anim-playing');
    }
  }
  function animateReadingFrame(artCtrl, startSec, endSec, rate, win, motionOkayFn, onDone) {
    var cancelled = false, rafId = 0;
    var r = Number(rate) > 0 ? Number(rate) : 1;
    var s0 = Math.max(0, Number(startSec) || 0);
    var s1 = Math.max(s0 + 0.4, Number(endSec) || (s0 + 3.2));
    var span = s1 - s0;
    var okMotion = typeof motionOkayFn === 'function' ? !!motionOkayFn() : true;
    function finish(completed) {
      if (cancelled) return;
      cancelled = true;
      if (rafId && win && typeof win.cancelAnimationFrame === 'function') {
        try { win.cancelAnimationFrame(rafId); } catch (_) {}
      }
      rafId = 0;
      setAnimPlayingAttr(artCtrl, false);
      if (artCtrl && typeof artCtrl.still === 'function') artCtrl.still();
      if (typeof onDone === 'function') onDone(!!completed);
    }
    if (!artCtrl || typeof artCtrl.seek !== 'function' || !okMotion || !win || typeof win.requestAnimationFrame !== 'function') {
      if (artCtrl && typeof artCtrl.still === 'function') artCtrl.still();
      if (typeof onDone === 'function') onDone(false);
      return function () {};
    }
    var t0 = null;
    setAnimPlayingAttr(artCtrl, true);
    artCtrl.seek(s0);
    function step(ts) {
      if (cancelled) return;
      if (typeof motionOkayFn === 'function' && !motionOkayFn()) { finish(false); return; }
      if (t0 === null) t0 = ts;
      var elapsed = ((ts - t0) / 1000) * r;
      if (elapsed >= span) { artCtrl.seek(s1); finish(true); return; }
      artCtrl.seek(s0 + elapsed);
      rafId = win.requestAnimationFrame(step);
    }
    rafId = win.requestAnimationFrame(step);
    return function () { finish(false); };
  }
  function buildReplayAnimationButton(doc, opts) {
    var o = opts || {};
    var btn = htmlEl(doc, 'button', o.className || 'st-btn st-replay-anim-btn', 'Replay animation');
    btn.type = 'button';
    btn.setAttribute('data-st-practice', 'replay-anim');
    btn.setAttribute('aria-keyshortcuts', 'A');
    btn.title = 'Shortcut: A';
    var cancelCurrent = null;
    function syncMotionState() {
      var ok = typeof o.motionOkay === 'function' ? !!o.motionOkay() : true;
      btn.disabled = !ok;
      btn.textContent = cancelCurrent ? 'Playing\u2026' : 'Replay animation';
      btn.setAttribute('aria-pressed', cancelCurrent ? 'true' : 'false');
      if (!ok) btn.setAttribute('data-st-anim-disabled', '1');
      else btn.removeAttribute('data-st-anim-disabled');
    }
    function stopReplay() {
      if (cancelCurrent) { var fn = cancelCurrent; cancelCurrent = null; fn(); }
      syncMotionState();
    }
    btn.addEventListener('click', function () {
      if (cancelCurrent) { stopReplay(); return; }
      var ok = typeof o.motionOkay === 'function' ? !!o.motionOkay() : true;
      if (!ok) {
        if (typeof o.announce === 'function') o.announce('Scene motion is paused while Reduced Motion or Calm Paper is on.');
        syncMotionState();
        return;
      }
      var frame = typeof o.getFrame === 'function' ? o.getFrame() : null;
      var span = typeof o.getSpan === 'function' ? o.getSpan() : { start: 0, end: 3.6 };
      var rate = typeof o.getRate === 'function' ? o.getRate() : 1;
      if (!frame) return;
      btn.textContent = 'Playing\u2026';
      btn.setAttribute('aria-pressed', 'true');
      cancelCurrent = animateReadingFrame(frame, span.start, span.end, rate, o.win, o.motionOkay, function () {
        cancelCurrent = null;
        syncMotionState();
      });
    });
    btn.__stStopReplay = stopReplay;
    btn.__stSyncReplay = syncMotionState;
    syncMotionState();
    return btn;
  }
  function buildReadBandFilterBar(doc, opts) {
    var o = opts || {};
    var activeBand = (o.activeBand === 'early' || o.activeBand === 'growing' || o.activeBand === 'fluent') ? o.activeBand : 'all';
    var customCount = sanitizeCustomPassagesList(o.customPassages, o.customPassage).length;
    var totalAll = ALL_READ_IDS.length + customCount;
    var bar = htmlEl(doc, 'div', 'st-listen-band-bar');
    bar.setAttribute('data-st-listen-band-bar', '1');
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'Filter reading passages by grade band');
    var allBundleLbl = !customCount
      ? ('Bundle all ' + ALL_READ_IDS.length)
      : (customCount === 1 ? ('Bundle all ' + ALL_READ_IDS.length + ' + Custom') : ('Bundle all ' + ALL_READ_IDS.length + ' + ' + customCount + ' Custom'));
    var specs = [
      { id: 'all', label: 'All (' + totalAll + ')', bundleVal: 'read-all', bundleLabel: allBundleLbl },
      { id: 'early', label: 'Early \u00b7 Gr 1\u20132 (' + EARLY_READ_IDS.length + ')', bundleVal: 'read-early', bundleLabel: 'Bundle Early (' + EARLY_READ_IDS.length + ')' },
      { id: 'growing', label: 'Growing \u00b7 Gr 3\u20135 (' + GROWING_READ_IDS.length + ')', bundleVal: 'read-growing', bundleLabel: 'Bundle Growing (' + GROWING_READ_IDS.length + ')' },
      { id: 'fluent', label: 'Fluent \u00b7 Gr 4\u20136 (' + FLUENT_READ_IDS.length + ')', bundleVal: 'read-fluent', bundleLabel: 'Bundle Fluent (' + FLUENT_READ_IDS.length + ')' }
    ];
    specs.forEach(function (sp) {
      var b = htmlEl(doc, 'button', 'st-mini-pill st-listen-band-btn', sp.label);
      b.type = 'button';
      b.setAttribute('data-st-listen-band', sp.id);
      b.setAttribute('aria-pressed', String(activeBand === sp.id));
      b.addEventListener('click', function () { if (typeof o.onSelectBand === 'function') o.onSelectBand(sp.id); });
      bar.appendChild(b);
    });
    if (typeof o.onBundleChange === 'function') {
      var activeSpec = specs.filter(function (s) { return s.id === activeBand; })[0] || specs[0];
      var isBundled = o.currentListening === activeSpec.bundleVal;
      var bundleBtn = htmlEl(doc, 'button', 'st-btn st-listen-bundle-pill', isBundled ? ('\u2713 ' + activeSpec.bundleLabel) : activeSpec.bundleLabel);
      bundleBtn.type = 'button';
      bundleBtn.setAttribute('data-st-practice', 'bundle-read-band');
      bundleBtn.setAttribute('data-st-bundle-target', activeSpec.bundleVal);
      bundleBtn.setAttribute('aria-pressed', String(isBundled));
      bundleBtn.addEventListener('click', function () { o.onBundleChange(isBundled ? '' : activeSpec.bundleVal); });
      bar.appendChild(bundleBtn);
    }
    if (typeof o.wireRovingArrowKeys === 'function') o.wireRovingArrowKeys(bar, '.st-listen-band-btn');
    return bar;
  }
  function buildMathSchemaFilterBar(doc, opts) {
    var o = opts || {};
    var activeSchema = (o.activeSchema === 'combine' || o.activeSchema === 'change' || o.activeSchema === 'compare' || o.activeSchema === 'equal_groups' || o.activeSchema === 'multistep') ? o.activeSchema : 'all';
    var bar = htmlEl(doc, 'div', 'st-listen-band-bar st-listen-math-bar');
    bar.setAttribute('data-st-listen-math-bar', '1');
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'Filter math stories by problem schema');
    var specs = [
      { id: 'all', label: 'All (' + ALL_MATH_IDS.length + ')', bundleVal: 'math-all', bundleLabel: 'Bundle all ' + ALL_MATH_IDS.length },
      { id: 'combine', label: 'Combine (' + MATH_COMBINE_IDS.length + ')', bundleVal: 'math-combine', bundleLabel: 'Bundle Combine (3)' },
      { id: 'change', label: 'Change (' + MATH_CHANGE_IDS.length + ')', bundleVal: 'math-change', bundleLabel: 'Bundle Change (3)' },
      { id: 'compare', label: 'Compare (' + MATH_COMPARE_IDS.length + ')', bundleVal: 'math-compare', bundleLabel: 'Bundle Compare (3)' },
      { id: 'equal_groups', label: 'Equal groups (' + MATH_EQUAL_IDS.length + ')', bundleVal: 'math-equal', bundleLabel: 'Bundle Equal groups (3)' },
      { id: 'multistep', label: 'Two-step (' + MATH_MULTISTEP_IDS.length + ')', bundleVal: 'math-multistep', bundleLabel: 'Bundle Two-step (' + MATH_MULTISTEP_IDS.length + ')' }
    ];
    specs.forEach(function (sp) {
      var b = htmlEl(doc, 'button', 'st-mini-pill st-listen-band-btn', sp.label);
      b.type = 'button';
      b.setAttribute('data-st-listen-schema', sp.id);
      b.setAttribute('aria-pressed', String(activeSchema === sp.id));
      b.addEventListener('click', function () { if (typeof o.onSelectSchema === 'function') o.onSelectSchema(sp.id); });
      bar.appendChild(b);
    });
    if (typeof o.onBundleChange === 'function') {
      var activeSpec = specs.filter(function (s) { return s.id === activeSchema; })[0] || specs[0];
      var isBundled = o.currentListening === activeSpec.bundleVal;
      var bundleBtn = htmlEl(doc, 'button', 'st-btn st-listen-bundle-pill', isBundled ? ('\u2713 ' + activeSpec.bundleLabel) : activeSpec.bundleLabel);
      bundleBtn.type = 'button';
      bundleBtn.setAttribute('data-st-practice', 'bundle-math-schema');
      bundleBtn.setAttribute('data-st-bundle-target', activeSpec.bundleVal);
      bundleBtn.setAttribute('aria-pressed', String(isBundled));
      bundleBtn.addEventListener('click', function () { o.onBundleChange(isBundled ? '' : activeSpec.bundleVal); });
      bar.appendChild(bundleBtn);
    }
    if (typeof o.wireRovingArrowKeys === 'function') o.wireRovingArrowKeys(bar, '.st-listen-band-btn');
    return bar;
  }
  // Small still pictures for the covers and the storyboard. Each one is a
  // single image, so a shelf of painted scenes stays light. They are
  // drawn one at a time after the page is ready, then reused.
  var SCENE_THUMBS = Object.create(null);
  function sceneThumbUri(doc, task, line) {
    var key = task.kind === 'math' || task.kind === 'sentence' ? task.id : task.data.picture + ':' + line, svg;
    if (!SCENE_THUMBS[key]) {
      if (task.kind === 'math') svg = buildMathStoryScene(doc, task, false);
      else if (task.kind === 'sentence') svg = buildReadingScene(doc, SENTENCE_TOPIC_MAP[Number(task.id.slice(8)) - 1], line);
      else { var frame = readingFrame(doc, task, line); frame.still(); svg = frame.svg; }
      svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      SCENE_THUMBS[key] = 'data:image/svg+xml,' + encodeURIComponent(serializeSvgNode(svg));
    }
    return SCENE_THUMBS[key];
  }
  function coverLine(subject) { return READING_STAGE.cover(subject); }
  function sceneThumbImg(doc, className) {
    var holder = htmlEl(doc, 'span', className);
    holder.setAttribute('aria-hidden', 'true');
    var img = htmlEl(doc, 'img');
    img.alt = ''; img.width = 300; img.height = 164; img.decoding = 'async';
    img.setAttribute('draggable', 'false');
    holder.appendChild(img);
    return holder;
  }
  function fillSceneThumbs(win, doc, jobs) {
    if (!win || typeof win.setTimeout !== 'function') return;
    var at = 0;
    function next() {
      var job = jobs[at++];
      if (!job) return;
      var img = job.holder.firstChild;
      if (!img || !doc.contains(img)) return;
      try { img.src = sceneThumbUri(doc, job.task, job.line); }
      catch (_) { job.holder.hidden = true; }
      win.setTimeout(next, 0);
    }
    win.setTimeout(next, 30);
  }

  function buildStoryboardStrip(doc, opts) {
    var o = opts || {};
    var task = o.task || null;
    var taskId = o.taskId || (task ? task.id : '');
    var count = typeof o.count === 'number' && o.count > 0
      ? Math.floor(o.count)
      : (task && task.data && Array.isArray(task.data.marks) ? task.data.marks.length : passageSentencesOf(task).length);
    if (!count || count < 1) count = 1;
    var labelList = Array.isArray(o.beatLabels) ? o.beatLabels : (SCENE_BEAT_LABELS[taskId] || null);
    var activeIdx = (typeof o.activeIndex === 'number' && o.activeIndex >= 0 && o.activeIndex < count) ? Math.floor(o.activeIndex) : 0;
    var wrap = htmlEl(doc, 'div', 'st-storyboard');
    wrap.setAttribute('data-st-storyboard', '1');
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', 'Scene beats \u2014 jump to any part of the animation');
    var buttons = [], thumbs = [];
    function setActive(idx) {
      var valid = (typeof idx === 'number' && idx >= 0 && idx < count);
      activeIdx = valid ? Math.floor(idx) : -1;
      buttons.forEach(function (btn, bi) {
        var on = (bi === activeIdx);
        btn.setAttribute('aria-pressed', String(on));
        if (on) btn.setAttribute('data-st-beat-active', '1');
        else btn.removeAttribute('data-st-beat-active');
      });
    }
    for (var i = 0; i < count; i++) {
      (function (idx) {
        var rawLbl = (labelList && typeof labelList[idx] === 'string' && labelList[idx].trim()) ? cleanStr(labelList[idx], 36) : ('Scene ' + (idx + 1));
        var btn = htmlEl(doc, 'button', 'st-mini-pill st-storyboard-beat');
        btn.type = 'button';
        btn.setAttribute('data-st-beat-index', String(idx));
        btn.setAttribute('aria-pressed', String(idx === activeIdx));
        btn.setAttribute('aria-label', 'Scene ' + (idx + 1) + ' of ' + count + ': ' + rawLbl);
        if (idx === activeIdx) btn.setAttribute('data-st-beat-active', '1');
        var numSpan = htmlEl(doc, 'span', 'st-storyboard-num', String(idx + 1));
        numSpan.setAttribute('aria-hidden', 'true');
        if (o.win && task && task.data && task.data.picture) {
          var thumb = sceneThumbImg(doc, 'st-beat-thumb');
          btn.classList.add('st-beat-pictured');
          btn.appendChild(thumb);
          thumbs.push({ holder: thumb, task: task, line: idx });
        }
        btn.appendChild(numSpan);
        btn.appendChild(doc.createTextNode(' '));
        btn.appendChild(htmlEl(doc, 'span', 'st-storyboard-lbl', rawLbl));
        btn.addEventListener('click', function () {
          setActive(idx);
          if (typeof o.onSelectBeat === 'function') o.onSelectBeat(idx, rawLbl);
          if (typeof o.announce === 'function') o.announce('Showing scene ' + (idx + 1) + ' of ' + count + ': ' + rawLbl);
        });
        wrap.appendChild(btn);
        buttons.push(btn);
      })(i);
    }
    if (typeof o.wireRovingArrowKeys === 'function') o.wireRovingArrowKeys(wrap, '.st-storyboard-beat');
    if (thumbs.length) fillSceneThumbs(o.win, doc, thumbs);
    return { el: wrap, buttons: buttons, setActive: setActive, getActive: function () { return activeIdx; } };
  }
  function buildPlayStoryAnimButton(doc, opts) {
    var o = opts || {};
    var win = o.win;
    var sched = (win && typeof win.setTimeout === 'function') ? function (fn, ms) { return win.setTimeout(fn, ms); } : setTimeout;
    var unsched = (win && typeof win.clearTimeout === 'function') ? function (id) { return win.clearTimeout(id); } : clearTimeout;
    var btn = htmlEl(doc, 'button', o.className || 'st-audio-btn st-watch-story-btn', 'Watch all beats');
    btn.type = 'button';
    btn.setAttribute('data-st-practice', 'play-story-anim');
    btn.setAttribute('aria-keyshortcuts', 'M');
    btn.title = 'Shortcut: M';
    var playing = false, cancelCurrentAnim = null, pauseTimer = 0;
    function syncMotionState() {
      var ok = typeof o.motionOkay === 'function' ? !!o.motionOkay() : true;
      btn.disabled = !ok;
      btn.textContent = playing ? 'Stop scenes' : 'Watch all beats';
      btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
      if (playing) btn.setAttribute('data-st-story-playing', '1');
      else btn.removeAttribute('data-st-story-playing');
      if (!ok) btn.setAttribute('data-st-anim-disabled', '1');
      else btn.removeAttribute('data-st-anim-disabled');
    }
    function clearTimersAndAnim() {
      if (pauseTimer) { unsched(pauseTimer); pauseTimer = 0; }
      if (cancelCurrentAnim) { var c = cancelCurrentAnim; cancelCurrentAnim = null; c(); }
    }
    function stopStoryAnim(silent) {
      var wasPlaying = playing;
      playing = false;
      clearTimersAndAnim();
      if (wasPlaying) {
        if (typeof o.onResetHighlight === 'function') o.onResetHighlight();
        if (typeof o.onStop === 'function') o.onStop();
        if (!silent && typeof o.announce === 'function') o.announce('Stopped scene preview.');
      }
      syncMotionState();
    }
    btn.addEventListener('click', function () {
      if (playing) { stopStoryAnim(false); return; }
      var ok = typeof o.motionOkay === 'function' ? !!o.motionOkay() : true;
      if (!ok) {
        if (typeof o.announce === 'function') o.announce('Scene motion is paused while Reduced Motion or Calm Paper is on.');
        syncMotionState();
        return;
      }
      var count = typeof o.getCount === 'function' ? Math.floor(Number(o.getCount()) || 0) : Math.floor(Number(o.count) || 0);
      if (count < 1) return;
      if (typeof o.onBeforeStart === 'function') o.onBeforeStart();
      playing = true;
      syncMotionState();
      if (typeof o.announce === 'function') o.announce('Playing all ' + count + ' scene beats.');
      var lineIdx = 0;
      function runBeat() {
        if (!playing) return;
        if (typeof o.motionOkay === 'function' && !o.motionOkay()) { stopStoryAnim(true); return; }
        if (lineIdx >= count) {
          playing = false;
          clearTimersAndAnim();
          if (typeof o.onResetHighlight === 'function') o.onResetHighlight();
          if (typeof o.onFinish === 'function') o.onFinish();
          syncMotionState();
          if (typeof o.announce === 'function') o.announce('Finished watching all ' + count + ' scenes.');
          return;
        }
        var cur = lineIdx;
        if (typeof o.onShowLine === 'function') o.onShowLine(cur);
        var frame = typeof o.getFrame === 'function' ? o.getFrame() : null;
        var span = typeof o.getSpan === 'function' ? o.getSpan(cur) : { start: cur * 3.6, end: (cur + 1) * 3.6 };
        var rate = typeof o.getRate === 'function' ? Number(o.getRate()) : 1;
        if (!(rate > 0)) rate = 1;
        if (!frame) { stopStoryAnim(true); return; }
        cancelCurrentAnim = animateReadingFrame(frame, span.start, span.end, rate, win, o.motionOkay, function (completed) {
          cancelCurrentAnim = null;
          if (!playing) return;
          if (!completed) { stopStoryAnim(true); return; }
          lineIdx += 1;
          if (lineIdx >= count) { runBeat(); return; }
          pauseTimer = sched(function () { pauseTimer = 0; runBeat(); }, Math.round(220 / rate));
        });
      }
      runBeat();
    });
    btn.__stStopStoryAnim = function () { stopStoryAnim(true); };
    btn.__stSyncStoryAnim = syncMotionState;
    btn.__stIsStoryPlaying = function () { return playing; };
    syncMotionState();
    return btn;
  }

  var COMPANION_WEATHER_QUIPS = {
    pip: {
      'sunny-meadow': 'Bright sunshine outside the window \u2014 let\u2019s step into a cheerful story together!',
      'golden-hour': 'The afternoon sky turned warm honey gold, just right for one more cozy chapter.',
      'misty-morning': 'Soft morning mist hugs the pines while we wake up our favorite words.',
      'autumn-breeze': 'Crisp autumn leaves are tumbling past the glass \u2014 my scarf is ready for a trail walk!',
      'rainy-window': 'Raindrops tapping on the windowpane make the coziest soundtrack for reading inside.',
      'snowy-evening': 'Quiet snow is drifting outside while our cottage hearth glows warm and bright.'
    },
    clover: {
      'sunny-meadow': 'Blue skies and swaying clover \u2014 what a happy day to hop through a new passage!',
      'golden-hour': 'Golden light is dancing across the windowsill; shall we read another page together?',
      'misty-morning': 'Dew sparkles on every meadow blade this misty morning \u2014 take a calm breath and begin.',
      'autumn-breeze': 'Look at those amber leaves twirling outside! Every crisp breeze brings a new adventure.',
      'rainy-window': 'Pitter-patter goes the rain while our paws stay warm and dry beside our storybooks.',
      'snowy-evening': 'Soft white snowflakes are floating down outside \u2014 perfect weather for a cozy tale.'
    },
    bramble: {
      'sunny-meadow': 'Even an owl enjoys a clear sunny sky when a great story is open on the table.',
      'golden-hour': 'Twilight is nearly here, and warm golden light makes every word easy to spot.',
      'misty-morning': 'Silver mist drifts gently past the rafters \u2014 let\u2019s take our time and listen closely.',
      'autumn-breeze': 'Swirling maple leaves remind me that patient eyes catch every little clue.',
      'rainy-window': 'Steady rain on the roof keeps the whole valley calm while we explore new words.',
      'snowy-evening': 'Stars peek softly through the evening snow \u2014 our loft is glowing and ready for reading.'
    },
    barnaby: {
      'sunny-meadow': 'Sunny ripples down by the bay \u2014 let\u2019s float smoothly through today\u2019s reading!',
      'golden-hour': 'Sunset paints the harbor bright amber while we share one more favorite story.',
      'misty-morning': 'Cool harbor mist curls past the window \u2014 slow and steady wins every gentle paddle.',
      'autumn-breeze': 'Brisk autumn gusts rustle the pier ropes while our cozy cottage stays snug inside.',
      'rainy-window': 'I don\u2019t mind a rainy day at all \u2014 watching raindrops race down the glass is pure fun!',
      'snowy-evening': 'Fresh snow blankets the harbor stones tonight while the hearth keeps our paws toasty.'
    }
  };
  // Key the complete printed line, including punctuation. A greeting can
  // contain two sentences recorded as a single clip.
  var COMPANION_LINE_KEYS = Object.create(null);
  function indexCompanionLines(kind, table) {
    Object.keys(table).forEach(function (who) {
      Object.keys(table[who]).forEach(function (part) {
        COMPANION_LINE_KEYS[table[who][part]] = kind + ':' + who + ':' + part;
      });
    });
  }
  indexCompanionLines('quip', COMPANION_QUIPS);
  indexCompanionLines('weather', COMPANION_WEATHER_QUIPS);
  indexCompanionLines('tip', VISITOR_TIPS);
  Object.freeze(COMPANION_LINE_KEYS);
  function getCompanionWeatherQuip(companionId, weatherId) {
    var comp = COMPANION_WEATHER_QUIPS[companionId] || COMPANION_WEATHER_QUIPS.pip;
    return comp[weatherId] || comp['sunny-meadow'];
  }
  var UDL_STUDIO_COPY = {
    wordHelp: {
      label: 'Word help',
      activeLabel: 'Word help: On',
      shortcutTitle: 'Word help (Shortcut: W)',
      ariaLabel: 'Word sound helper',
      banner: 'Word help is on \u2014 tap any word to hear it and see its sounds. Turn off Word help to pick an answer sentence.',
      statusOff: 'Word help is off \u2014 tap any sentence to pick your answer.',
      hearWordLabel: 'Hear word',
      soundMapLabel: 'Sound map',
      syllablesLabel: 'Word parts',
      fallbackPrefix: 'Read \u201c',
      fallbackSuffix: '\u201d together, sound by sound.',
      emptyPrompt: 'Tap any word in the passage above to hear it and explore its sounds.'
    },
    focusGuide: {
      label: 'Focus guide',
      activeLabel: 'Focus guide: On',
      shortcutTitle: 'Focus guide reading ruler (Shortcut: G)',
      statusOn: 'Focus guide is on \u2014 highlighting one line at a time.',
      statusOff: 'Focus guide is off \u2014 showing all lines evenly.',
      helperNote: 'Spotlights one line at a time so your eyes can track smoothly.'
    },
    printPassage: {
      buttonLabel: 'Print passage',
      teacherButtonLabel: 'Print illustrated passage sheet (.html)',
      ariaLabel: 'Download printable illustrated passage sheet',
      sheetSubtitle: 'Read together, explore the scene beats, and share your thinking.',
      beatsHeading: 'Scene beats',
      passageHeading: 'Read together',
      questionsHeading: 'Find the clue in the story',
      studentPrompt: 'Write or circle the sentence number that proves your answer.',
      retellHeading: 'Partner retell',
      answerKeyHeading: 'Teacher answer key (fold or tuck back before handing out)',
      customBadge: 'Class passage',
      footerNote: '100% offline printable sheet \u2014 no student names stored.'
    },
    mathBarSync: {
      tip: 'Hover, tap, or focus any bar piece to spotlight that matching part in the picture.',
      ariaHint: 'Highlight matching part in the story picture',
      partALabel: 'First part',
      partBLabel: 'Second part',
      totalLabel: 'Whole total',
      solvedNote: 'Nice work! Every part matches the picture and the bar.'
    }
  };

  // Match the printed buttons. A compound or a date is one selection, even
  // when the narration tracker splits it into smaller parts.
  var PACKET_WORD_SPLIT = /(\d+s?\b|[A-Za-z]+(?:['\u2019-][A-Za-z]+)*)/gi;
  function packetPrintedWords(text) {
    return String(text || '').split(PACKET_WORD_SPLIT).filter(function (_, i) { return i % 2; })
      .map(packetWordKey).filter(Boolean);
  }
  function packetWordKey(raw) {
    return /^\d+s?$/i.test(raw) ? String(raw).toLowerCase() : normalizeWordToken(raw);
  }
  function normalizeWordToken(raw) {
    var w = String(raw == null ? '' : raw)
      .toLowerCase()
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/^[^a-z]+|[^a-z]+$/g, '');
    if (!w || PROTO_BLOCK[w]) return '';
    return w;
  }

  var STORY_GLOSSARY = {
    marsh: { pos: 'noun', charm: 'nature', def: 'Soft wet land covered with tall grass near a pond or stream.' },
    ripple: { pos: 'verb', charm: 'nature', def: 'To make small gentle rings move across the top of water.' },
    glide: { pos: 'verb', charm: 'animal', def: 'To move smoothly and quietly without effort. A soft pad that helps a chair slide is a glide too.' },
    shady: { pos: 'adj', charm: 'leaf', def: 'Cool and sheltered from bright sunlight.' },
    narrow: { pos: 'adj', charm: 'travel', def: 'Not wide, with only a small space from side to side.' },
    shore: { pos: 'noun', charm: 'nature', def: 'The land right along the edge of a pond, lake, or ocean.' },
    scout: { pos: 'noun', charm: 'animal', def: 'A traveler or bee that explores first to find something helpful.' },
    honeybee: { pos: 'noun', charm: 'animal', def: 'A fuzzy yellow and black bee that gathers flower nectar to make honey.' },
    nectar: { pos: 'noun', charm: 'flower', def: 'Sweet liquid deep inside flowers that bees drink.' },
    pollen: { pos: 'noun', charm: 'flower', def: 'Fine yellow dust in flowers that helps plants make seeds.' },
    hive: { pos: 'noun', charm: 'home', def: 'The cozy home where honeybees live and store honey.' },
    waggle: { pos: 'noun', charm: 'animal', def: 'A quick side-to-side wiggle dance bees use to give directions.' },
    pattern: { pos: 'noun', charm: 'star', def: 'A neat order or design that repeats the same way.' },
    discover: { pos: 'verb', charm: 'star', def: 'To find or notice something new for the first time.' },
    glacier: { pos: 'noun', charm: 'nature', def: 'A huge slow-moving river of packed mountain ice and snow.' },
    crystal: { pos: 'noun', charm: 'star', def: 'A tiny clear ice or mineral piece with flat shiny sides.' },
    massive: { pos: 'adj', charm: 'nature', def: 'Very large, thick, and heavy.' },
    boulder: { pos: 'noun', charm: 'nature', def: 'A very large rounded rock.' },
    valley: { pos: 'noun', charm: 'nature', def: 'Low land shaped between hills or tall mountains.' },
    carve: { pos: 'verb', charm: 'nature', def: 'To slowly cut or wear a new shape into rock or wood.' },
    meltwater: { pos: 'noun', charm: 'nature', def: 'Cold fresh water formed when mountain snow or ice melts.' },
    reservoir: { pos: 'noun', charm: 'nature', def: 'A large lake or basin that holds clean water for towns.' },
    downstream: { pos: 'adv', charm: 'travel', def: 'Further along in the same direction a river flows.' },
    wildlife: { pos: 'noun', charm: 'animal', def: 'Wild animals and birds living freely in nature.' },
    soil: { pos: 'noun', charm: 'nature', def: 'Dark earth where seeds grow roots and find water.' },
    seed: { pos: 'noun', charm: 'leaf', def: 'The tiny plant starter that can grow into a new flower or tree.' },
    underground: { pos: 'adv', charm: 'nature', def: 'Beneath the surface of the ground.' },
    pale: { pos: 'adj', charm: 'leaf', def: 'Very light in color.' },
    root: { pos: 'noun', charm: 'leaf', def: 'The part of a plant under the soil that drinks water and holds it steady.' },
    anchor: { pos: 'verb', charm: 'travel', def: 'To hold tightly in one place so wind or water will not move it.' },
    sprout: { pos: 'noun', charm: 'leaf', def: 'A brand-new tiny green shoot pushing up from a seed.' },
    sunflower: { pos: 'noun', charm: 'flower', def: 'A tall garden plant with a wide bright yellow flower.' },
    petal: { pos: 'noun', charm: 'flower', def: 'One of the soft colorful outer pieces of a flower.' },
    meadow: { pos: 'noun', charm: 'flower', def: 'An open sunny field of soft grass and wildflowers.' },
    beetle: { pos: 'noun', charm: 'animal', def: 'A small insect with a smooth hard shell over its wings.' },
    dusk: { pos: 'noun', charm: 'star', def: 'The soft dim time right after sunset when stars begin to show.' },
    firefly: { pos: 'noun', charm: 'animal', def: 'A small night beetle that blinks a warm glowing light.' },
    lantern: { pos: 'noun', charm: 'home', def: 'A portable lamp with glass sides to light a dark path.' },
    spark: { pos: 'noun', charm: 'star', def: 'A tiny bright flash of warm light.' },
    signal: { pos: 'noun', charm: 'star', def: 'A flash, sound, or sign used to send a message.' },
    ocean: { pos: 'noun', charm: 'nature', def: 'A vast deep body of salty water covering most of Earth.' },
    tide: { pos: 'noun', charm: 'nature', def: 'The daily rise and fall of ocean water along the shore.' },
    cling: { pos: 'verb', charm: 'animal', def: 'To hold on very tightly.' },
    crab: { pos: 'noun', charm: 'animal', def: 'A small ocean animal with a hard shell and strong pincers.' },
    spiral: { pos: 'adj', charm: 'star', def: 'Curving round and round in a neat coil.' },
    shell: { pos: 'noun', charm: 'home', def: 'A hard outer covering that keeps a sea animal safe.' },
    sway: { pos: 'verb', charm: 'leaf', def: 'To rock slowly back and forth in the water or wind.' },
    dart: { pos: 'verb', charm: 'animal', def: 'To move very fast in a sudden direction.' },
    neighbor: { pos: 'noun', charm: 'home', def: 'Someone or a creature living right nearby.' },
    creek: { pos: 'noun', charm: 'nature', def: 'A small clear stream of running water.' },
    swift: { pos: 'adj', charm: 'travel', def: 'Moving quickly and smoothly.' },
    beaver: { pos: 'noun', charm: 'animal', def: 'A furry water animal with a flat tail that builds wooden dams.' },
    branch: { pos: 'noun', charm: 'leaf', def: 'A woody arm growing out from a tree trunk. A small town library can be called a branch too.' },
    dam: { pos: 'noun', charm: 'home', def: 'A strong wall built across a stream to hold back water.' },
    stream: { pos: 'noun', charm: 'nature', def: 'A steady narrow flow of fresh moving water.' },
    lodge: { pos: 'noun', charm: 'home', def: 'A safe dome-shaped home that beavers build out of sticks and mud.' },
    wetland: { pos: 'noun', charm: 'nature', def: 'Land soaked with shallow water that shelters frogs, birds, and fish.' },
    surface: { pos: 'noun', charm: 'nature', def: 'The smooth top layer of water or land.' },
    vapor: { pos: 'noun', charm: 'nature', def: 'Water that turns into an invisible gas floating up into the air.' },
    fluffy: { pos: 'adj', charm: 'nature', def: 'Soft, light, and airy like a cotton cloud.' },
    peak: { pos: 'noun', charm: 'nature', def: 'The high pointed top of a tall mountain.' },
    raindrop: { pos: 'noun', charm: 'nature', def: 'A single tiny drop of cool rain falling from a cloud.' },
    breeze: { pos: 'noun', charm: 'nature', def: 'A light gentle wind.' },
    moss: { pos: 'noun', charm: 'leaf', def: 'Soft green velvety plants growing on damp rocks or trees.' },
    twilight: { pos: 'noun', charm: 'star', def: 'The calm purple light in the sky just after the sun sets.' },
    hollow: { pos: 'adj', charm: 'home', def: 'Having an empty cozy space inside.' },
    oak: { pos: 'noun', charm: 'leaf', def: 'A large strong tree that grows acorns.' },
    owl: { pos: 'noun', charm: 'animal', def: 'A quiet night bird with wide eyes and soft silent feathers.' },
    feather: { pos: 'noun', charm: 'animal', def: 'One of the light soft parts covering a bird and helping it fly.' },
    rustle: { pos: 'noun', charm: 'leaf', def: 'A soft dry whisper sound like leaves or grass moving.' },
    perch: { pos: 'verb', charm: 'animal', def: 'To land and rest lightly on a branch or post.' },
    fence: { pos: 'noun', charm: 'home', def: 'A row of wooden posts and rails bordering a yard or field.' },
    beacon: { pos: 'noun', charm: 'star', def: 'A bright guiding light on a tower that helps boats find shore.' },
    lens: { pos: 'noun', charm: 'star', def: 'Curved clear glass that focuses light into a bright beam.' },
    ferry: { pos: 'noun', charm: 'travel', def: 'A steady boat that carries people across a harbor or river.' },
    harbor: { pos: 'noun', charm: 'travel', def: 'A sheltered part of the coast where boats rest safely.' },
    compass: { pos: 'noun', charm: 'travel', def: 'A tool with a pointer that shows north, south, east, and west.' },
    satchel: { pos: 'noun', charm: 'travel', def: 'A sturdy shoulder bag for carrying books and trail supplies.' },
    clover: { pos: 'noun', charm: 'flower', def: 'A small meadow plant with sweet blossoms that bees love.' },
    lighthouse: { pos: 'noun', charm: 'travel', def: 'A tall coastal tower whose spinning light guides ships at night.' },
    orchard: { pos: 'noun', charm: 'food', def: 'A sunny grove of fruit trees like apples or pears.' },
    brook: { pos: 'noun', charm: 'nature', def: 'A small cheerful stream flowing over smooth stones.' },
    crate: { pos: 'noun', charm: 'home', def: 'A sturdy wooden box used to carry goods.' },
    scone: { pos: 'noun', charm: 'food', def: 'A warm softly baked biscuit often served with jam or honey.' },
    parade: { pos: 'noun', charm: 'star', def: 'A cheerful line of neighbors walking and playing music together.' },
    shadow: { pos: 'noun', charm: 'nature', def: 'A dark shape cast when something blocks the light.' },
    // Words from the passages shared with Pathway.
    hen: { pos: 'noun', charm: 'animal', def: 'A mother chicken.' },
    log: { pos: 'noun', charm: 'nature', def: 'A thick piece cut from a tree.' },
    peck: { pos: 'verb', charm: 'animal', def: 'To tap or bite with a beak.' },
    hut: { pos: 'noun', charm: 'home', def: 'A small simple house.' },
    slick: { pos: 'adj', charm: 'nature', def: 'Smooth and wet, so it is easy to slip.' },
    stump: { pos: 'noun', charm: 'nature', def: 'The short part of a tree that is left after it is cut.' },
    clump: { pos: 'noun', charm: 'leaf', def: 'A small thick bunch of plants growing close together.' },
    lane: { pos: 'noun', charm: 'travel', def: 'A narrow road or path.' },
    kite: { pos: 'noun', charm: 'star', def: 'A light toy on a long string that flies in the wind.' },
    bay: { pos: 'noun', charm: 'nature', def: 'A part of the sea with land curving around it.' },
    pier: { pos: 'noun', charm: 'travel', def: 'A long path built over the water where boats stop.' },
    pane: { pos: 'noun', charm: 'home', def: 'One flat piece of glass in a window.' },
    beam: { pos: 'noun', charm: 'star', def: 'A line of bright light. A long strong piece of wood is a beam too.' },
    keeper: { pos: 'noun', charm: 'home', def: 'A person whose job is to guard or take care of something.' },
    gull: { pos: 'noun', charm: 'animal', def: 'A white and gray bird that lives near the sea.' },
    port: { pos: 'noun', charm: 'travel', def: 'A place where ships stop and rest.' },
    canvas: { pos: 'noun', charm: 'travel', def: 'Strong heavy cloth used for bags and tents.' },
    maple: { pos: 'noun', charm: 'leaf', def: 'A tree with wide leaves that turn red and gold in fall.' },
    dome: { pos: 'noun', charm: 'star', def: 'A round roof shaped like half a ball.' },
    planet: { pos: 'noun', charm: 'star', def: 'A huge round world that moves around a star.' },
    sketch: { pos: 'verb', charm: 'book', def: 'To draw something quickly.' },
    volunteer: { pos: 'noun', charm: 'star', def: 'A person who helps without being paid.' },
    crew: { pos: 'noun', charm: 'star', def: 'A group of people who work together.' },
    runoff: { pos: 'noun', charm: 'nature', def: 'Rain or melted snow that flows over the land into streams.' },
    unsteady: { pos: 'adj', charm: 'travel', def: 'Likely to shake, tip, or fall.' },
    reconstruct: { pos: 'verb', charm: 'home', def: 'To build something again.' },
    dependable: { pos: 'adj', charm: 'star', def: 'Always ready to work well when you need it.' },
    overlook: { pos: 'noun', charm: 'travel', def: 'A high place where you can see far away.' },
    satellite: { pos: 'noun', charm: 'star', def: 'A machine that circles Earth and can take pictures from space.' },
    asphalt: { pos: 'noun', charm: 'travel', def: 'The hard black material that covers many roads.' },
    curb: { pos: 'noun', charm: 'travel', def: 'The raised edge between a street and a sidewalk.' },
    sapling: { pos: 'noun', charm: 'leaf', def: 'A young tree.' },
    moisture: { pos: 'noun', charm: 'nature', def: 'A little water in the soil or the air.' },
    urban: { pos: 'adj', charm: 'home', def: 'In a city or about a city.' },
    forestry: { pos: 'noun', charm: 'leaf', def: 'The work of planting and caring for trees.' },
    alewives: { pos: 'noun', charm: 'animal', def: 'Silver fish that live in the ocean and swim up rivers in spring.' },
    migrate: { pos: 'verb', charm: 'travel', def: 'To travel a long way at the same time each year.' },
    freshwater: { pos: 'adj', charm: 'nature', def: 'Not salty, like the water in lakes and rivers.' },
    spawn: { pos: 'verb', charm: 'animal', def: 'To lay eggs in water, as fish and frogs do.' },
    obstruct: { pos: 'verb', charm: 'nature', def: 'To block the way.' },
    culvert: { pos: 'noun', charm: 'nature', def: 'A pipe for water to flow under a road.' },
    fishway: { pos: 'noun', charm: 'animal', def: 'Small steps or pools that help fish swim past a dam.' },
    distinct: { pos: 'adj', charm: 'star', def: 'Easy to see as different.' },
    archive: { pos: 'noun', charm: 'book', def: 'A safe place that keeps facts about the past.' },
    abundant: { pos: 'adj', charm: 'nature', def: 'More than enough.' },
    drought: { pos: 'noun', charm: 'nature', def: 'A long time with very little rain.' },
    overlap: { pos: 'verb', charm: 'star', def: 'To cover part of something else.' },
    timber: { pos: 'noun', charm: 'leaf', def: 'Wood that is cut for building.' },
    chronology: { pos: 'noun', charm: 'book', def: 'A list of events in the order they happened.' },
    rafter: { pos: 'noun', charm: 'home', def: 'A long piece of wood that holds up a roof.' },
    century: { pos: 'noun', charm: 'book', def: 'One hundred years.' },
    dendrochronology: { pos: 'noun', charm: 'leaf', def: 'The study of tree rings to learn about the past.' },
    coastal: { pos: 'adj', charm: 'nature', def: 'Near the ocean.' },
    empirical: { pos: 'adj', charm: 'book', def: 'Learned by testing and measuring.' },
    oyster: { pos: 'noun', charm: 'animal', def: 'A sea animal that lives inside a rough shell.' },
    reef: { pos: 'noun', charm: 'nature', def: 'A long hill of rock or shells under the sea.' },
    sensor: { pos: 'noun', charm: 'star', def: 'A tool that can measure things like heat, light, or motion.' },
    corroborate: { pos: 'verb', charm: 'book', def: 'To show that something is true by finding the same answer.' },
    absorb: { pos: 'verb', charm: 'nature', def: 'To take in or soak up.' },
    salinity: { pos: 'noun', charm: 'nature', def: 'How much salt is in the water.' },
    shoreline: { pos: 'noun', charm: 'nature', def: 'The edge of the land along the water.' },
    map: { pos: 'noun', charm: 'travel', def: 'A drawing that shows where places are.' },
    mat: { pos: 'noun', charm: 'home', def: 'A small flat rug.' },
    nap: { pos: 'verb', charm: 'home', def: 'To sleep for a short time.' },
    tan: { pos: 'adj', charm: 'leaf', def: 'A light brown color.' },
    jig: { pos: 'noun', charm: 'star', def: 'A quick happy dance.' },
    dock: { pos: 'noun', charm: 'travel', def: 'A place by the water where boats are tied up.' },
    bench: { pos: 'noun', charm: 'home', def: 'A long seat for two or more people.' },
    perception: { pos: 'noun', charm: 'star', def: 'How you notice things when you see, hear, or feel them.' },
    decode: { pos: 'verb', charm: 'book', def: 'To work out what a written word says.' },
    academic: { pos: 'adj', charm: 'book', def: 'Used in school and in learning.' },
    vocabulary: { pos: 'noun', charm: 'book', def: 'All the words a person knows and uses.' },
    echo: { pos: 'noun', charm: 'star', def: 'A sound that comes back to you.' },
    consonant: { pos: 'noun', charm: 'book', def: 'A letter sound that is not a vowel.' },
    blur: { pos: 'verb', charm: 'star', def: 'To become hard to see or hear clearly.' },
    modest: { pos: 'adj', charm: 'star', def: 'Small and simple.' },
    reverberation: { pos: 'noun', charm: 'star', def: 'Sound that keeps bouncing around a room.' },
    acoustics: { pos: 'noun', charm: 'star', def: 'How sound moves in a room.' },
    multilingual: { pos: 'adj', charm: 'book', def: 'Able to use more than one language.' },
    elementary: { pos: 'adj', charm: 'book', def: 'For the first years of school.' },
    eliminate: { pos: 'verb', charm: 'star', def: 'To take something away completely.' },
    overdue: { pos: 'adj', charm: 'book', def: 'Late to be returned or paid.' },
    fines: { pos: 'noun', charm: 'book', def: 'Money you must pay for breaking a rule.' },
    renewal: { pos: 'noun', charm: 'book', def: 'Making something last longer, like a library card.' },
    budget: { pos: 'noun', charm: 'home', def: 'A plan for how to spend money.' },
    criteria: { pos: 'noun', charm: 'book', def: 'The rules used to decide something.' },
    synthesize: { pos: 'verb', charm: 'book', def: 'To put ideas together to make a new one.' },
    transparent: { pos: 'adj', charm: 'star', def: 'Clear and easy to understand, with nothing hidden.' },
    sustain: { pos: 'verb', charm: 'leaf', def: 'To keep something going.' },
    policy: { pos: 'noun', charm: 'book', def: 'A rule or plan for how to do things.' },
    concrete: { pos: 'noun', charm: 'home', def: 'A wet mix that turns as hard as rock.' },
    steel: { pos: 'noun', charm: 'home', def: 'A very strong metal.' },
    fountain: { pos: 'noun', charm: 'nature', def: 'A place where water comes up. You can drink from some fountains.' },
    menu: { pos: 'noun', charm: 'food', def: 'A list of the food you can buy.' },
    owner: { pos: 'noun', charm: 'home', def: 'A person who has something that is theirs.' },
    order: { pos: 'noun', charm: 'food', def: 'What a person asks to buy.' },
    forward: { pos: 'adv', charm: 'travel', def: 'To the front.' },
    spread: { pos: 'verb', charm: 'star', def: 'To open something wide.' },
    bounce: { pos: 'verb', charm: 'star', def: 'To hit something and jump back.' },
    dive: { pos: 'verb', charm: 'travel', def: 'To jump with your hands and head first.' },
    crowd: { pos: 'noun', charm: 'home', def: 'A big group of people close together.' },
    level: { pos: 'noun', charm: 'star', def: 'One part of a game.' },
    designer: { pos: 'noun', charm: 'book', def: 'A person who plans how something will look and work.' },
    artist: { pos: 'noun', charm: 'book', def: 'A person who makes art.' },
    jog: { pos: 'verb', charm: 'travel', def: 'To run slowly.' },
    training: { pos: 'noun', charm: 'travel', def: 'Practice that helps you get better at something.' },
    route: { pos: 'noun', charm: 'travel', def: 'The way you go to get to a place.' },
    cheer: { pos: 'verb', charm: 'star', def: 'To shout because you are happy for someone.' },
    tight: { pos: 'adj', charm: 'star', def: 'Held very close.' },
    fern: { pos: 'noun', charm: 'leaf', def: 'A green leafy plant with feathery fronds that grows in shady, damp places.' },
    pouch: { pos: 'noun', charm: 'bag', def: 'A small soft bag or pocket used to carry coins or tiny treasures.' },
    bough: { pos: 'noun', charm: 'leaf', def: 'A large, sturdy main branch of a tree.' },
    chowder: { pos: 'noun', charm: 'home', def: 'A thick, warm, creamy soup made with vegetables or seafood.' },
    magician: { pos: 'noun', charm: 'star', def: 'A performer who entertains people with clever tricks and illusions.' },
    finale: { pos: 'noun', charm: 'star', def: 'The exciting last part of a show, concert, or story.' },
    cedar: { pos: 'noun', charm: 'leaf', def: 'A tall evergreen tree with sweet-smelling wood that resists rot.' },
    batter: { pos: 'noun', charm: 'home', def: 'A smooth, pourable mix of flour, liquid, and other ingredients before baking.' },
    crust: { pos: 'noun', charm: 'home', def: 'The crisp, golden outer layer baked around bread or pie.' },
    footpath: { pos: 'noun', charm: 'travel', def: 'A narrow walking trail made for people on foot.' },
    signpost: { pos: 'noun', charm: 'travel', def: 'A post with signs that point travelers in the right direction.' },
    pollinator: { pos: 'noun', charm: 'flower', def: 'An animal, such as a bee, moth, or bat, that carries pollen between flowers.' },
    nocturnal: { pos: 'adj', charm: 'star', def: 'Active mainly at night and resting during the day.' },
    erosion: { pos: 'noun', charm: 'nature', def: 'The slow wearing away of rock or soil by water, wind, or ice.' },
    fossil: { pos: 'noun', charm: 'nature', def: 'The hardened shape or trace of an ancient plant or animal preserved in rock.' },
    plateau: { pos: 'noun', charm: 'nature', def: 'A wide, mostly flat area of high land raised above the ground around it.' },
    truss: { pos: 'noun', charm: 'home', def: 'A strong framework of connected triangles that helps support a bridge or roof.' },
    vibration: { pos: 'noun', charm: 'nature', def: 'A fast, tiny back-and-forth shaking motion.' },
    compost: { pos: 'noun', charm: 'leaf', def: 'Rich dark soil made from decayed leaves and food scraps that feeds plants.' },
    marigold: { pos: 'noun', charm: 'flower', def: 'A bright yellow or orange garden flower that often helps protect nearby crops.' },
    monarch: { pos: 'noun', charm: 'animal', def: 'An orange-and-black butterfly famous for migrating thousands of miles each autumn.' },
    antennae: { pos: 'noun', charm: 'animal', def: 'A pair of thin feelers on an insect head used to sense smells, motion, and time.' },
    milkweed: { pos: 'noun', charm: 'flower', def: 'A native wildflower whose leaves are the only food monarch caterpillars eat.' },
    hydrophone: { pos: 'noun', charm: 'nature', def: 'An underwater microphone that listens to sounds beneath the ocean surface.' },
    corridor: { pos: 'noun', charm: 'travel', def: 'A connected path or lane that animals or ships travel through safely.' },
    resonate: { pos: 'verb', charm: 'nature', def: 'To carry and echo with a deep, steady sound through air or water.' },
    latitude: { pos: 'noun', charm: 'travel', def: 'A map measurement showing how far north or south a place is from the equator.' },
    longitude: { pos: 'noun', charm: 'travel', def: 'A map measurement showing how far east or west a place is around Earth.' },
    chronometer: { pos: 'noun', charm: 'star', def: 'A very accurate clock built to keep steady time even on rolling ocean ships.' },
    nautical: { pos: 'adj', charm: 'travel', def: 'Having to do with ships, sailors, or measuring distance at sea.' },
    permeable: { pos: 'adj', charm: 'nature', def: 'Allowing rainwater or air to soak straight through tiny spaces.' },
    bioswale: { pos: 'noun', charm: 'leaf', def: 'A planted, sunken garden channel that catches and cleans street rainwater.' },
    watershed: { pos: 'noun', charm: 'nature', def: 'All the land whose rain and streams drain into the same river, lake, or bay.' },
    symbiotic: { pos: 'adj', charm: 'leaf', def: 'Describing a close partnership in nature where two living things help each other.' },
    filament: { pos: 'noun', charm: 'leaf', def: 'A very thin, thread-like strand, such as a microscopic fungal root thread.' },
    resilient: { pos: 'adj', charm: 'star', def: 'Able to recover, stay strong, and keep thriving after hard changes or stress.' },
    advocate: { pos: 'noun', charm: 'star', def: 'A person who speaks up and works to make things fairer for others.' },
    skeptic: { pos: 'noun', charm: 'book', def: 'Someone who questions a new idea until they see clear proof that it works.' },
    universal: { pos: 'adj', charm: 'star', def: 'Designed so that everyone can use and benefit from it comfortably.' }
  };
  var PASSAGES_EXT_GLOSSARY_KEYS = [
    'fern', 'pouch', 'bough', 'chowder', 'magician', 'finale', 'cedar', 'batter', 'crust',
    'footpath', 'signpost', 'pollinator', 'nocturnal', 'erosion', 'fossil', 'plateau', 'truss',
    'vibration', 'compost', 'marigold', 'monarch', 'antennae', 'milkweed', 'hydrophone',
    'corridor', 'resonate', 'latitude', 'longitude', 'chronometer', 'nautical', 'permeable',
    'bioswale', 'watershed', 'symbiotic', 'filament', 'resilient', 'advocate', 'skeptic', 'universal'
  ];

  function packetReadingData(id) {
    return typeof id === 'string' && /^read[1-9]\d?$/.test(id) ? READING_TASKS[Number(id.slice(4)) - 1] : null;
  }
  // Some narrated lines group a short exclamation with another sentence.
  // Keep the same selectable unit, number and audio timing in every format.
  function readingUnit(id) {
    var data = packetReadingData(id);
    return data && Array.isArray(data.sentences) && data.sentences.some(function (s) {
      return /[.!?][”"]?\s+[A-Z]/.test(s);
    }) ? 'line' : 'sentence';
  }
  function lookupStoryGlossaryEntry(rawWord, passageId) {
    var clean = normalizeWordToken(rawWord);
    if (!clean) return null;
    var data = packetReadingData(passageId), meanings = data && data.wordMeanings;
    if (meanings && Object.prototype.hasOwnProperty.call(meanings, clean)) {
      // A name such as Fern should not open an unrelated definition of the plant.
      return meanings[clean] ? { word: clean, def: meanings[clean], charm: 'book', context: true } : null;
    }
    function resolveKey(k) {
      if (!k || PROTO_BLOCK[k]) return null;
      if (Object.prototype.hasOwnProperty.call(STORY_GLOSSARY, k)) {
        var g = STORY_GLOSSARY[k];
        return { word: k, def: g.def, charm: g.charm || 'book', pos: g.pos || '' };
      }
      if (VOCAB_BY_WORD && VOCAB_BY_WORD[k] && VOCAB_BY_WORD[k].def) {
        var ve = VOCAB_BY_WORD[k];
        return { word: k, def: ve.def, charm: ve.charm || 'book', pos: '' };
      }
      return null;
    }
    var hit = resolveKey(clean);
    if (hit) return hit;
    var cands = [];
    if (clean.length > 4 && clean.slice(-3) === 'ies') cands.push(clean.slice(0, -3) + 'y');
    if (clean.length > 4 && clean.slice(-3) === 'ied') cands.push(clean.slice(0, -3) + 'y');
    if (clean.length > 4 && clean.slice(-3) === 'ing') {
      var stemIng = clean.slice(0, -3);
      cands.push(stemIng, stemIng + 'e');
      if (stemIng.length >= 2 && stemIng.charAt(stemIng.length - 1) === stemIng.charAt(stemIng.length - 2)) {
        cands.push(stemIng.slice(0, -1));
      }
    }
    if (clean.length > 3 && clean.slice(-2) === 'ed') {
      var stemEd = clean.slice(0, -2);
      cands.push(stemEd, stemEd + 'e');
      if (stemEd.length >= 2 && stemEd.charAt(stemEd.length - 1) === stemEd.charAt(stemEd.length - 2)) {
        cands.push(stemEd.slice(0, -1));
      }
    }
    if (clean.length > 3 && clean.slice(-2) === 'es') cands.push(clean.slice(0, -2), clean.slice(0, -1));
    if (clean.length > 2 && clean.slice(-1) === 's') cands.push(clean.slice(0, -1));
    for (var i = 0; i < cands.length; i++) {
      hit = resolveKey(cands[i]);
      if (hit) return hit;
    }
    return null;
  }

  var STORY_GLOSSARY_AUDIO_LINES = {};
  Object.keys(STORY_GLOSSARY).forEach(function (wk) {
    var entry = STORY_GLOSSARY[wk];
    if (!entry || !entry.def || PROTO_BLOCK[wk]) return;
    var defTxt = String(entry.def).trim();
    if (!defTxt) return;
    var tail = /[.!?]$/.test(defTxt) ? '' : '.';
    STORY_GLOSSARY_AUDIO_LINES['gl:' + wk] = wk + '. ' + defTxt + tail;
  });
  function getStoryGlossaryAudioKey(word) {
    var clean = normalizeWordToken(word);
    if (!clean || PROTO_BLOCK[clean]) return '';
    var direct = 'gl:' + clean;
    if (Object.prototype.hasOwnProperty.call(STORY_GLOSSARY_AUDIO_LINES, direct)) return direct;
    var hit = lookupStoryGlossaryEntry(clean);
    if (hit && hit.word && Object.prototype.hasOwnProperty.call(STORY_GLOSSARY_AUDIO_LINES, 'gl:' + hit.word)) {
      return 'gl:' + hit.word;
    }
    return '';
  }

  function readingWordList(data, shorter) {
    return (shorter && data.shorterWords) || data.packetWords || [];
  }
  function collectPassageGlossaryEntries(sentences, maxCount, passageId) {
    var limit = (typeof maxCount === 'number' && maxCount > 0) ? Math.min(10, Math.floor(maxCount)) : 5;
    var list = Array.isArray(sentences) ? sentences : (typeof sentences === 'string' ? [sentences] : []);
    var data = packetReadingData(passageId);
    if (data && data.packetWords) {
      var words = tokenizeSpokenWords(list.join(' '));
      var same = SIMPLE_READ_SENTENCES[passageId];
      var shorter = same && same.join(' ') === list.join(' ');
      return readingWordList(data, shorter).filter(function (w) { return words.indexOf(w) >= 0; }).map(function (w) {
        var item = lookupStoryGlossaryEntry(w, passageId);
        // Keep the lookup key for audio and the form readers can find in print.
        if (item && item.word !== w) item.printedWord = w;
        return item;
      }).filter(Boolean).slice(0, limit);
    }
    var seen = Object.create(null);
    var out = [];
    for (var i = 0; i < list.length && out.length < limit; i++) {
      var toks = tokenizeSpokenWords(list[i]);
      for (var j = 0; j < toks.length && out.length < limit; j++) {
        var entry = lookupStoryGlossaryEntry(toks[j]);
        if (entry && entry.word && entry.def && !seen[entry.word]) {
          seen[entry.word] = true;
          out.push(entry);
        }
      }
    }
    return out;
  }

  var PRINTABLE_GLOSSARY_CSS =
    '.vocab-bank{margin:8px 0 10px;padding:8px 11px;border:1.5px solid #96bbb0;border-radius:9px;background:#f4faf7;font-family:system-ui,-apple-system,sans-serif;break-inside:avoid;}' +
    '.vocab-bank h2,.vocab-bank h3{margin:0 0 5px;border:none;padding:0;font-size:0.9rem;color:#14493d;}' +
    '.vocab-list{margin:0;padding:0;list-style:none;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:4px 12px;font-size:0.8rem;color:#1e2f28;}' +
    '.vocab-item{margin:0;line-height:1.35;}.vocab-word{font-weight:700;color:#14493d;}' +
    '@media (forced-colors:active){.vocab-bank{border-color:CanvasText;}}';

  function buildPrintableGlossaryBoxHtml(sentences, escHtmlFn, maxCount, passageId) {
    // A four-sentence sheet has room for more words.
    var entries = collectPassageGlossaryEntries(sentences, maxCount || (sentences && sentences.length <= 4 ? 8 : 5), passageId);
    if (!entries.length) return '';
    var esc = typeof escHtmlFn === 'function' ? escHtmlFn : escHtml;
    var items = entries.map(function (e) {
      return '<li class="vocab-item"><span class="vocab-word">' + esc(e.printedWord || e.word) + ':</span> ' + esc(e.def) + '</li>';
    }).join('');
    return '<section class="vocab-bank" data-st-print-glossary="1" aria-label="Story word bank">' +
      '<h3>Story Word Bank</h3><ul class="vocab-list">' + items + '</ul></section>';
  }

  function appendWordGlossaryCard(doc, hostEl, cleanWord, opts) {
    if (!doc || !hostEl || !cleanWord) return null;
    var entry = lookupStoryGlossaryEntry(cleanWord, opts && opts.passageId);
    if (!entry || !entry.def) return null;
    var o = opts || {};
    var card = htmlEl(doc, 'div', 'st-word-helper-meaning');
    card.setAttribute('data-st-word-meaning', '1');
    card.setAttribute('data-st-glossary-word', entry.word);
    if (typeof buildCharmSvg === 'function') {
      var charmWrap = htmlEl(doc, 'span', 'st-word-meaning-charm');
      charmWrap.setAttribute('aria-hidden', 'true');
      charmWrap.appendChild(buildCharmSvg(doc, entry.charm || 'book', 26));
      card.appendChild(charmWrap);
    }
    var copyWrap = htmlEl(doc, 'div', 'st-word-meaning-copy');
    var defP = htmlEl(doc, 'p', 'st-word-meaning-text');
    var lbl = htmlEl(doc, 'strong', '', entry.context ? 'In this reading · ' : 'Meaning: ');
    defP.appendChild(lbl);
    defP.appendChild(doc.createTextNode(entry.def));
    copyWrap.appendChild(defP);
    card.appendChild(copyWrap);
    if (typeof o.playGlossary === 'function' || typeof o.playPhrase === 'function') {
      var hearDefBtn = htmlEl(doc, 'button', 'st-audio-btn st-word-helper-hear-def st-glossary-hear-btn', 'Hear meaning');
      hearDefBtn.type = 'button';
      hearDefBtn.setAttribute('data-st-practice', 'word-help-hear-def');
      hearDefBtn.setAttribute('data-st-read-glossary', '1');
      hearDefBtn.setAttribute('data-st-glossary-key', 'gl:' + entry.word);
      hearDefBtn.setAttribute('aria-label', 'Hear meaning of ' + entry.word);
      hearDefBtn.addEventListener('click', function () {
        if (typeof o.playGlossary === 'function') o.playGlossary(entry, hearDefBtn);
        else o.playPhrase(entry.def, hearDefBtn);
      });
      card.appendChild(hearDefBtn);
    }
    hostEl.appendChild(card);
    return card;
  }

  function buildWordHelpStudio(doc, opts) {
    var o = opts || {};
    var active = false;
    var lastWordBtn = null;
    var boundRowsContainer = null;
    var currentWord = '';
    var bannerText = cleanStr(o.bannerText || UDL_STUDIO_COPY.wordHelp.banner, 240);

    var toggleBtn = htmlEl(doc, 'button', o.className || 'st-audio-btn st-word-help-btn', UDL_STUDIO_COPY.wordHelp.label);
    toggleBtn.type = 'button';
    toggleBtn.setAttribute('data-st-practice', 'word-help');
    toggleBtn.setAttribute('aria-keyshortcuts', 'W');
    toggleBtn.setAttribute('aria-pressed', 'false');
    toggleBtn.title = UDL_STUDIO_COPY.wordHelp.shortcutTitle;

    var trayEl = htmlEl(doc, 'div', 'st-word-helper-tray');
    trayEl.setAttribute('data-st-word-helper-tray', '1');
    trayEl.setAttribute('role', 'region');
    trayEl.setAttribute('aria-label', UDL_STUDIO_COPY.wordHelp.ariaLabel);
    trayEl.hidden = true;

    var bannerEl = htmlEl(doc, 'p', 'st-word-helper-banner', bannerText);
    bannerEl.setAttribute('data-st-word-helper-banner', '1');
    trayEl.appendChild(bannerEl);

    var bodyEl = htmlEl(doc, 'div', 'st-word-helper-body');
    bodyEl.setAttribute('data-st-word-helper-body', '1');
    trayEl.appendChild(bodyEl);

    function getContainer() {
      if (typeof o.getContainer === 'function') return o.getContainer();
      return o.container || boundRowsContainer || null;
    }
    function queryList(rootNode, selector) {
      if (!rootNode || typeof rootNode.querySelectorAll !== 'function') return [];
      return Array.prototype.slice.call(rootNode.querySelectorAll(selector));
    }
    function clearNode(el) {
      if (!el) return;
      while (el.firstChild) el.removeChild(el.firstChild);
    }
    function syncRowVisibility(rowsRoot) {
      var container = rowsRoot || boundRowsContainer;
      if (!container) return;
      queryList(container, '.st-book-line').forEach(function (b) { b.hidden = !!active; });
      queryList(container, '.st-word-help-line').forEach(function (wl) { wl.hidden = !active; });
    }
    function clearWordSelection() {
      if (lastWordBtn && lastWordBtn.setAttribute) lastWordBtn.setAttribute('aria-pressed', 'false');
      lastWordBtn = null;
      currentWord = '';
      clearNode(bodyEl);
    }
    function inspectWord(rawWord, displayWord, triggerBtn) {
      var cleanWord = o.packetHelp ? packetWordKey(rawWord) : normalizeWordToken(rawWord);
      var shown = cleanStr(displayWord || rawWord || cleanWord, 48) || cleanWord;
      if (!cleanWord) return false;
      if (lastWordBtn && lastWordBtn !== triggerBtn && lastWordBtn.setAttribute) {
        lastWordBtn.setAttribute('aria-pressed', 'false');
      }
      lastWordBtn = triggerBtn || null;
      if (lastWordBtn && lastWordBtn.setAttribute) lastWordBtn.setAttribute('aria-pressed', 'true');
      currentWord = cleanWord;
      if (!active) setOn(true);

      clearNode(bodyEl);
      var head = htmlEl(doc, 'div', 'st-word-helper-head');
      var heading = htmlEl(doc, 'strong', 'st-word-helper-word', shown);
      heading.setAttribute('data-st-word-helper-word', cleanWord);
      head.appendChild(heading);

      var hearBtn = htmlEl(doc, 'button', 'st-audio-btn st-word-helper-hear', UDL_STUDIO_COPY.wordHelp.hearWordLabel);
      hearBtn.type = 'button';
      hearBtn.setAttribute('data-st-practice', 'word-help-hear');
      hearBtn.setAttribute('aria-label', 'Hear word ' + shown);
      head.appendChild(hearBtn);
      bodyEl.appendChild(head);
      var hasAudio = true;
      var inContext = typeof o.contextAudio === 'function' &&
        o.contextAudio(cleanWord, shown, triggerBtn, trayEl, head, hearBtn);
      if (!inContext) {
        var played = typeof o.playWord !== 'function' || o.playWord(cleanWord, triggerBtn || null) !== false;
        hasAudio = typeof o.hasWordAudio === 'function' ? !!o.hasWordAudio(cleanWord) : played;
        hearBtn.addEventListener('click', function () {
          if (typeof o.playWord === 'function') o.playWord(cleanWord, hearBtn);
        });
      }

      if (o.packetHelp && /^\d/.test(cleanWord)) {
        if (typeof o.announce === 'function') o.announce('Word help for ' + shown + '.');
        return true;
      }
      var meaningOptions = { passageId: o.passageId, playPhrase: o.playPhrase, playGlossary: o.playGlossary };
      if (o.packetHelp) appendWordGlossaryCard(doc, bodyEl, cleanWord, meaningOptions);
      var tiles = typeof o.soundTiles === 'function' ? o.soundTiles(cleanWord) : [];
      if (Array.isArray(tiles) && tiles.length > 0 && typeof o.buildSoundBoxesEl === 'function') {
        var boxes = o.buildSoundBoxesEl(doc, cleanWord, 'solved', -1, o.onPhonemeClick, o.onBlendAll);
        if (boxes) bodyEl.appendChild(boxes);
      }
      var syls = typeof o.getWordSyllables === 'function' ? o.getWordSyllables(cleanWord) : null;
      if (Array.isArray(syls) && syls.length >= 2 && typeof o.appendSyllableButtons === 'function') {
        o.appendSyllableButtons(bodyEl, cleanWord);
      }
      var deepMorph = getMorphParts(cleanWord);
      var deepLang = typeof o.getHomeLang === 'function' ? cleanStr(o.getHomeLang(), 12).toLowerCase() : cleanStr(o.homeLang || '', 12).toLowerCase();
      var deepCog = deepLang ? lookupVocabCognate(cleanWord, deepLang) : null;
      var mapped = o.packetHelp ? packetWordSupport(cleanWord) : null;
      var deepMouth = mapped ? mapped.mouth : lookupArticulationCue(cleanWord);
      var deepRhymes = mapped ? mapped.family : getWordFamilyFriends(cleanWord, 4);
      var deepWeb = getVocabWordWeb(cleanWord);
      var deepSylTypes = mapped ? mapped.types : getWordSyllableAnalysis(cleanWord);
      if ((deepMorph && deepMorph.length >= 2) || deepCog || deepMouth || deepRhymes || deepWeb || (deepSylTypes && deepSylTypes.length > 0)) {
        var deepPanel = htmlEl(doc, 'div', 'st-word-deep-panel');
        deepPanel.setAttribute('data-st-word-deep', '1');
        if (deepSylTypes && deepSylTypes.length > 0) {
          var deepSylTypeEl = buildSyllableTypeStripEl(doc, deepSylTypes);
          if (deepSylTypeEl) deepPanel.appendChild(deepSylTypeEl);
        }
        if (deepMorph && deepMorph.length >= 2) {
          var morphBox = buildInteractiveMorphPartsEl(doc, deepMorph, {
            wrapperClass: 'st-word-deep-meta st-morph-parts',
            wrapperAttr: 'data-st-word-morph',
            playMorpheme: o.playMorpheme,
            onSelect: function (part, gloss) {
              if (typeof o.announce === 'function' && gloss) o.announce(gloss);
            }
          });
          if (morphBox) deepPanel.appendChild(morphBox);
        }
        if (deepCog) {
          var cogChip = htmlEl(doc, 'span', 'st-word-cognate-chip', 'Cognate (' + deepCog.label + '): ' + deepCog.cognate);
          cogChip.setAttribute('data-st-word-cognate', '1');
          cogChip.setAttribute('data-st-cognate-word', cleanWord.toLowerCase());
          cogChip.setAttribute('lang', deepCog.lang);
          deepPanel.appendChild(cogChip);
          var deepCogBtn = buildCognateHearBtn(doc, cleanWord, o.playCognate);
          if (deepCogBtn && (!o.canHear || o.canHear('vocabApply', getCognateAudioKey(cleanWord)))) deepPanel.appendChild(deepCogBtn);
        }
        if (deepMouth) {
          var mCard = htmlEl(doc, 'div', 'st-mouth-cue');
          mCard.setAttribute('data-st-mouth-cue', deepMouth.key);
          mCard.setAttribute('data-st-mouth-audio', deepMouth.audioKey);
          var mTxt = htmlEl(doc, 'p', 'st-word-deep-meta');
          mTxt.appendChild(htmlEl(doc, 'strong', '', deepMouth.label + ': '));
          mTxt.appendChild(doc.createTextNode(deepMouth.text));
          mCard.appendChild(mTxt);
          var mBtn = htmlEl(doc, 'button', 'st-audio-btn', 'Hear mouth tip');
          mBtn.type = 'button';
          mBtn.setAttribute('data-st-hear-mouth', deepMouth.audioKey);
          mBtn.addEventListener('click', function () {
            if (typeof o.playMouthCue === 'function') o.playMouthCue(deepMouth, mBtn);
            else if (typeof o.playPhrase === 'function') o.playPhrase(deepMouth.text, mBtn);
          });
          if (!o.canHear || o.canHear('companion', 'mouth:' + deepMouth.audioKey) ||
              o.canHear('glossary', 'mouth:' + deepMouth.audioKey)) mCard.appendChild(mBtn);
          deepPanel.appendChild(mCard);
        }
        if (deepRhymes) {
          var deepRhymeEl = buildWordFamilyStripEl(doc, deepRhymes, {
            canHear: o.canHear,
            playWord: o.playWord,
            announce: o.announce,
            onFamHook: o.onFamHook
          });
          if (deepRhymeEl) deepPanel.appendChild(deepRhymeEl);
        }
        if (deepWeb) {
          var deepWebEl = buildVocabWordWebEl(doc, deepWeb, {
            canHear: o.canHear,
            playWord: o.playWord,
            announce: o.announce
          });
          if (deepWebEl) deepPanel.appendChild(deepWebEl);
        }
        bodyEl.appendChild(deepPanel);
      }
      if (!o.packetHelp) appendWordGlossaryCard(doc, bodyEl, cleanWord, meaningOptions);
      if (!hasAudio) {
        var note = htmlEl(doc, 'p', 'st-word-helper-note st-word-fallback', UDL_STUDIO_COPY.wordHelp.fallbackPrefix + shown + UDL_STUDIO_COPY.wordHelp.fallbackSuffix);
        note.setAttribute('data-st-word-fallback', '1');
        bodyEl.appendChild(note);
      }
      if (typeof o.announce === 'function') o.announce('Word help for ' + shown + '.');
      return true;
    }
    // Keep one Tab stop per line. The arrows move through words, and Tab
    // still reaches the sentence audio and the controls for the chosen word.
    function wirePacketWords(wrap, rowIndex) {
      var words = queryList(wrap, '[data-st-word-token]');
      if (!words.length) return;
      wrap.setAttribute('role', 'toolbar');
      var label = readingUnit(o.passageId) === 'line' ? 'Line' : 'Sentence';
      wrap.setAttribute('aria-label', label + ' ' + (rowIndex + 1) + '. Use the arrow keys to choose a word.');
      function setStop(target) {
        words.forEach(function (word) { word.tabIndex = word === target ? 0 : -1; });
      }
      setStop(words[0]);
      wrap.addEventListener('focusin', function (event) {
        if (words.indexOf(event.target) >= 0) setStop(event.target);
      });
      wrap.addEventListener('keydown', function (event) {
        if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey || event.defaultPrevented) return;
        var n = words.indexOf(event.target), key = event.key, target;
        if (n < 0) return;
        if (key === 'ArrowLeft') target = words[(n + words.length - 1) % words.length];
        else if (key === 'ArrowRight') target = words[(n + 1) % words.length];
        else if (key === 'Home') target = words[0];
        else if (key === 'End') target = words[words.length - 1];
        else if (key === 'ArrowUp' || key === 'ArrowDown') {
          var lines = queryList(boundRowsContainer, '[data-st-word-help-line]');
          var next = (rowIndex + (key === 'ArrowUp' ? -1 : 1) + lines.length) % lines.length;
          var adjacent = queryList(lines[next], '[data-st-word-token]');
          target = adjacent[Math.min(n, adjacent.length - 1)];
        }
        if (!target) return;
        event.preventDefault();
        target.focus();
      });
    }
    function renderWordRows(rowsContainer, sentences) {
      if (!rowsContainer) return 0;
      boundRowsContainer = rowsContainer;
      var sents = Array.isArray(sentences) ? sentences : [];
      var rows = queryList(rowsContainer, '.st-reading-row');
      var tokenCount = 0;
      rows.forEach(function (rowWrap, idx) {
        var existing = rowWrap.querySelector ? rowWrap.querySelector('.st-word-help-line') : null;
        if (existing && existing.parentNode === rowWrap) rowWrap.removeChild(existing);
        var lineText = typeof sents[idx] === 'string' ? sents[idx] : '';
        if (!lineText && rowWrap.querySelector) {
          var bookLine = rowWrap.querySelector('.st-book-line');
          if (bookLine && bookLine.lastChild) lineText = String(bookLine.lastChild.textContent || '');
        }
        var lineBox = htmlEl(doc, 'div', 'st-word-help-line');
        lineBox.setAttribute('data-st-word-help-line', String(idx));
        lineBox.hidden = !active;
        var numBadge = htmlEl(doc, 'span', 'st-line-number', String(idx + 1));
        numBadge.setAttribute('aria-hidden', 'true');
        lineBox.appendChild(numBadge);
        var wordsWrap = htmlEl(doc, 'span', 'st-word-help-words');
        var parts = String(lineText || '').split(o.packetHelp ? PACKET_WORD_SPLIT : /([A-Za-z]+(?:['\u2019-][A-Za-z]+)*)/g);
        parts.forEach(function (part, index) {
          if (!part) return;
          if (index % 2) {
            var clean = o.packetHelp ? packetWordKey(part) : normalizeWordToken(part);
            if (clean) {
              var hasGloss = !!lookupStoryGlossaryEntry(clean, o.passageId);
              var wBtn = htmlEl(doc, 'button', 'st-read-word-btn' + (hasGloss ? ' st-word-has-def' : ''), part);
              wBtn.type = 'button';
              wBtn.setAttribute('data-st-word-token', clean);
              if (hasGloss) wBtn.setAttribute('data-st-has-def', '1');
              wBtn.setAttribute('aria-pressed', 'false');
              wBtn.addEventListener('click', function () { inspectWord(clean, part, wBtn); });
              wordsWrap.appendChild(wBtn);
              tokenCount += 1;
              return;
            }
          }
          wordsWrap.appendChild(doc.createTextNode(part));
        });
        if (o.packetHelp) wirePacketWords(wordsWrap, idx);
        lineBox.appendChild(wordsWrap);
        var speakerBtn = rowWrap.querySelector ? rowWrap.querySelector('.st-listen-sent-btn') : null;
        if (speakerBtn && speakerBtn.parentNode === rowWrap) rowWrap.insertBefore(lineBox, speakerBtn);
        else rowWrap.appendChild(lineBox);
      });
      if (!o.packetHelp && typeof o.wireRovingArrowKeys === 'function') o.wireRovingArrowKeys(rowsContainer, '.st-read-word-btn');
      syncRowVisibility(rowsContainer);
      return tokenCount;
    }
    function setOn(nextVal) {
      var next = !!nextVal;
      if (next === active) { syncRowVisibility(); return active; }
      active = next;
      toggleBtn.setAttribute('aria-pressed', String(active));
      toggleBtn.textContent = active ? UDL_STUDIO_COPY.wordHelp.activeLabel : UDL_STUDIO_COPY.wordHelp.label;
      if (active) toggleBtn.setAttribute('data-st-word-help-on', '1');
      else toggleBtn.removeAttribute('data-st-word-help-on');
      var host = getContainer();
      if (host && host.setAttribute) {
        if (active) host.setAttribute('data-st-word-help', '1');
        else host.removeAttribute('data-st-word-help');
      }
      trayEl.hidden = !active;
      if (!active) clearWordSelection();
      syncRowVisibility();
      if (typeof o.onToggle === 'function') o.onToggle(active);
      if (typeof o.announce === 'function') {
        o.announce(active ? bannerText : UDL_STUDIO_COPY.wordHelp.statusOff);
      }
      return active;
    }
    toggleBtn.addEventListener('click', function () { setOn(!active); });
    function clear() {
      clearWordSelection();
      if (active) setOn(false);
    }
    return {
      toggleBtn: toggleBtn,
      trayEl: trayEl,
      isOn: function () { return active; },
      getCurrentWord: function () { return currentWord; },
      setOn: setOn,
      inspectWord: inspectWord,
      renderWordRows: renderWordRows,
      clear: clear
    };
  }

  function buildFocusGuideButton(doc, opts) {
    var o = opts || {};
    var active = false;
    var spotlightIdx = 0;
    var boundLinesEl = null;

    var btn = htmlEl(doc, 'button', o.className || 'st-audio-btn st-focus-guide-btn', UDL_STUDIO_COPY.focusGuide.label);
    btn.type = 'button';
    btn.setAttribute('data-st-practice', 'line-focus');
    btn.setAttribute('aria-keyshortcuts', 'G');
    btn.setAttribute('aria-pressed', 'false');
    btn.title = UDL_STUDIO_COPY.focusGuide.shortcutTitle;

    function getLinesEl() {
      if (typeof o.getLinesContainer === 'function') return o.getLinesContainer();
      return boundLinesEl || o.linesContainer || null;
    }
    function getRows(linesEl) {
      if (!linesEl || typeof linesEl.querySelectorAll !== 'function') return [];
      return Array.prototype.slice.call(linesEl.querySelectorAll('.st-reading-row'));
    }
    function applySpotlight() {
      var linesEl = getLinesEl();
      if (!linesEl) return;
      getRows(linesEl).forEach(function (row, idx) {
        var on = active && idx === spotlightIdx;
        if (row.classList) {
          if (on) row.classList.add('st-line-spotlight');
          else row.classList.remove('st-line-spotlight');
        }
        if (row.setAttribute) {
          if (on) row.setAttribute('data-st-line-spotlight', '1');
          else row.removeAttribute('data-st-line-spotlight');
        }
      });
    }
    function setSpotlight(idx) {
      var rows = getRows(getLinesEl());
      var parsed = Math.floor(Number(idx));
      if (!isFinite(parsed) || isNaN(parsed)) parsed = 0;
      spotlightIdx = rows.length ? Math.max(0, Math.min(rows.length - 1, parsed)) : Math.max(0, parsed);
      applySpotlight();
      return spotlightIdx;
    }
    function attachRows(linesEl) {
      if (!linesEl) return;
      boundLinesEl = linesEl;
      getRows(linesEl).forEach(function (row, idx) {
        if (row.__stFocusGuideWired) return;
        row.__stFocusGuideWired = true;
        row.addEventListener('focusin', function () { if (active) setSpotlight(idx); });
        row.addEventListener('mouseenter', function () { if (active) setSpotlight(idx); });
      });
      if (active) {
        linesEl.setAttribute('data-st-line-focus', '1');
        applySpotlight();
      }
    }
    function setOn(nextVal) {
      active = !!nextVal;
      btn.setAttribute('aria-pressed', String(active));
      btn.textContent = active ? UDL_STUDIO_COPY.focusGuide.activeLabel : UDL_STUDIO_COPY.focusGuide.label;
      if (active) btn.setAttribute('data-st-focus-guide-on', '1');
      else btn.removeAttribute('data-st-focus-guide-on');
      var linesEl = getLinesEl();
      if (linesEl && linesEl.setAttribute) {
        if (active) linesEl.setAttribute('data-st-line-focus', '1');
        else linesEl.removeAttribute('data-st-line-focus');
      }
      applySpotlight();
      if (typeof o.onToggle === 'function') o.onToggle(active);
      if (typeof o.announce === 'function') {
        o.announce(active ? UDL_STUDIO_COPY.focusGuide.statusOn : UDL_STUDIO_COPY.focusGuide.statusOff);
      }
      return active;
    }
    btn.addEventListener('click', function () { setOn(!active); });
    btn.__stSetFocusGuide = setOn;
    btn.__stIsFocusGuideOn = function () { return active; };
    btn.__stSetSpotlight = setSpotlight;
    btn.__stGetSpotlight = function () { return spotlightIdx; };
    btn.__stAttachFocusRows = attachRows;
    return btn;
  }

  function sanitizeSvgMarkup(rawSvg) {
    var s = String(rawSvg || '').trim();
    if (!s || s.indexOf('<svg') !== 0) return '';
    s = s.replace(/<script[\s\S]*?<\/script>/gi, '');
    s = s.replace(/<script[^>]*\/?>/gi, '');
    s = s.replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
    s = s.replace(/\sstyle\s*=\s*(?:"[^"]*"|'[^']*')/gi, '');
    s = s.replace(/javascript\s*:/gi, '');
    return s;
  }

  function formatBilingualReadingCue(homePack) {
    if (!homePack || typeof homePack !== 'object') return null;
    var label = typeof homePack.label === 'string' ? homePack.label.trim() : '';
    var greet = typeof homePack.greet === 'string' ? homePack.greet.trim() : '';
    var praise = typeof homePack.praise === 'string'
      ? homePack.praise.trim()
      : (typeof homePack.great === 'string' ? homePack.great.trim() : '');
    var retry = typeof homePack.retry === 'string' ? homePack.retry.trim() : '';
    if (!greet && !praise) return null;
    var isRtl = !!(homePack.rtl || homePack.dir === 'rtl');
    var line = (greet && praise) ? (greet + ' \u00b7 ' + praise) : (greet || praise);
    return { label: label, greet: greet, great: praise, praise: praise, retry: retry, rtl: isRtl, dir: isRtl ? 'rtl' : 'ltr', line: line };
  }

  var P10_STUDIO_COPY = {
    echoStudio: {
      wordHelpLabel: 'Word help',
      wordHelpActiveLabel: 'Word help: On',
      wordHelpShortcutTitle: 'Word help (Shortcut: W)',
      wordHelpBanner: 'Word help is on \u2014 tap any word in this line to hear it and see its sounds.',
      wordHelpOffStatus: 'Word help is off \u2014 ready for Echo Reading.',
      phraseSlashTip: 'Slashes (/) mark natural places to pause and breathe.',
      phraseToggleOn: 'Phrase marks on \u2014 slashes (/) show natural places to pause and breathe.',
      phraseToggleOff: 'Phrase marks off \u2014 reading as one smooth line.',
      yourTurnHint: 'Listen first, then read along smoothly \u2014 tap Word help anytime for a tricky word.'
    },
    bilingualBanner: { ariaLabel: 'Home language greeting', printTag: 'Home language' },
    worldMapReadingCard: {
      heading: 'Reading Band Mastery',
      bandsAriaLabel: 'Animated reading passage progress by level',
      earlyLabel: 'Early \u00b7 Gr 1\u20132',
      growingLabel: 'Growing \u00b7 Gr 3\u20135',
      fluentLabel: 'Fluent \u00b7 Gr 4\u20136',
      starsTemplate: '{n} / {total} smooth reading stars',
      openProgressBtn: 'Open Progress Portfolio',
      nextPassageBtn: 'Next unread passage',
      allReadNote: 'All ' + ALL_READ_IDS.length + ' passages completed!'
    },
    resultsBundle: {
      exportBtnLabel: 'Export for My Reading & Math Progress (.json)',
      downloadedNotice: 'Downloaded results bundle ready to drop into My Reading & Math Progress.',
      emptyNotice: 'Walk a trail or finish a reading activity first to add sessions to your results bundle.',
      privacyNote: 'No student names included \u2014 opens offline in My Reading & Math Progress.'
    }
  };

  var PRINTABLE_BILINGUAL_CSS = '.bilingual-bar{margin:8px 0 10px;padding:7px 11px;border:1.5px solid #96bbb0;border-inline-start:4px solid #146153;border-radius:8px;background:#eef7f3;color:#143d33;font-family:system-ui,-apple-system,sans-serif;font-size:0.86rem;line-height:1.4;break-inside:avoid;}.bilingual-tag{display:inline-block;padding:1px 7px;border-radius:999px;background:#146153;color:#fffdf6;font-size:0.74rem;font-weight:700;margin-inline-end:6px;}.bilingual-greet{font-weight:600;}.bilingual-praise{color:#1e4d41;}@media (forced-colors:active){.bilingual-bar,.bilingual-tag{border-color:CanvasText;}}';

  function buildPrintableBilingualHtml(homeLang, homePack, escHtmlFn, packet) {
    var esc = typeof escHtmlFn === 'function' ? escHtmlFn : escHtml;
    var code = cleanStr(homeLang, 12).toLowerCase();
    if (!code || PROTO_BLOCK[code]) return '';
    var pack = (homePack && typeof homePack === 'object') ? homePack : (HOME_ENCOURAGEMENT[code] || null);
    if (!pack || typeof pack !== 'object') return '';
    var greet = cleanStr(pack.greet, 180);
    if (!greet) return '';
    var label = cleanStr(pack.label || code.toUpperCase(), 40);
    var praise = cleanStr(pack.praise || pack.great || '', 180);
    var isRtl = pack.dir === 'rtl' || pack.rtl === true;
    var dirAttr = isRtl ? 'rtl' : 'ltr';
    return '<div class="bilingual-bar" data-st-print-bilingual="1" data-st-lang="' + esc(code) + '" lang="' + esc(code) + '" dir="' + dirAttr + '">' +
      '<span class="bilingual-tag">' + esc(label) + '</span> ' +
      '<span class="bilingual-greet">' + esc(greet) + '</span>' +
      (praise ? (' <span class="bilingual-sep" aria-hidden="true">\u00b7</span> <span class="bilingual-praise">' + esc(praise) + '</span>') : '') +
      (packet && typeof PACKET_DIRECTIONS[code] === 'string' ?
        '<p data-st-packet-directions="1">' + esc(PACKET_DIRECTIONS[code]) + '</p>' : '') +
      '</div>';
  }

  function buildBilingualReadTogetherCue(doc, homeLang, homePack) {
    var code = cleanStr(homeLang, 12).toLowerCase();
    if (!doc || !code || PROTO_BLOCK[code]) return null;
    var pack = (homePack && typeof homePack === 'object') ? homePack : (HOME_ENCOURAGEMENT[code] || null);
    if (!pack || !pack.greet) return null;
    var isRtl = pack.dir === 'rtl' || pack.rtl === true;
    var box = htmlEl(doc, 'p', 'st-bilingual-greet');
    box.setAttribute('data-st-bilingual-greet', '1');
    box.setAttribute('data-st-lang', code);
    box.setAttribute('lang', code);
    box.setAttribute('dir', isRtl ? 'rtl' : 'ltr');
    box.appendChild(htmlEl(doc, 'strong', 'st-bilingual-tag', cleanStr(pack.label || code.toUpperCase(), 40)));
    box.appendChild(doc.createTextNode(' \u00b7 ' + cleanStr(pack.greet, 180)));
    var praise = cleanStr(pack.praise || pack.great || '', 180);
    if (praise) box.appendChild(doc.createTextNode(' \u2014 ' + praise));
    return box;
  }

  // One id travels with an errand, even if the learner closes the page.
  // Both Packets readers can then recognise the same work in two downloads.
  function newTrailSessionId() {
    var suffix = Math.random().toString(36).slice(2, 12);
    return 'st-' + Date.now().toString(36) + '-' + suffix;
  }
  function trailCount(n, limit) { return Math.max(0, Math.min(limit, Math.floor(Number(n) || 0))); }
  function trailResponsesList(list) {
    if (!Array.isArray(list)) return [];
    return list.map(function (x) { return cleanStr(x, 180); });
  }

  // Only observed responses belong in a Results Reader session. Use the same
  // allowlist for restored files as for local data. No name, custom title,
  // media, free writing, links or share credentials travel in this snapshot.
  function trailReadout(list, subject) {
    var originals = [], reviews = [], stops = Object.create(null), independent = 0, first = 0, helped = 0;
    function used(r, key) {
      if (typeof r.supports === 'string') return r.supports.split(';').indexOf(key + ':1') >= 0;
      return r[key + 'Used'] || !!(r.supports && r.supports[key]);
    }
    (list || []).forEach(function (r) {
      if (r.firmUp || r.practice || r.scored === false) { reviews.push(r); return; }
      originals.push(r);
      var help = used(r, 'hint') || used(r, 'model');
      if (help) helped++;
      if (r.firstTry) { first++; if (!help) independent++; }
      if (SCENE_ARCHETYPES.indexOf(r.scene) < 0) return;
      var place = stops[r.scene] || (stops[r.scene] = { firstTry: 0, total: 0 });
      place.total++; if (r.firstTry) place.firstTry++;
    });
    var focus = originals.find(function (r) { return !r.firstTry; }) ||
      originals.find(function (r) { return used(r, 'hint') || used(r, 'model'); });
    var teacher = '';
    if (focus) {
      var reply = focus.responses && focus.responses[0];
      var target = String(focus.target || focus.word).replace(/^(?:dg|team)-/, '');
      var answer = String(reply || '').replace(/^(?:dg|team)-/, '');
      var coaching = [used(focus, 'hint') && 'a hint', used(focus, 'model') && 'a model'].filter(Boolean).join(' and ');
      if (!focus.firstTry && answer) teacher = 'Chose “' + answer + '” for “' + target + '”' + (focus.correct ? ', then corrected it' : '') + '. ';
      else teacher = 'Answered “' + focus.word + '” on the first try. ';
      if (coaching) teacher += 'Used ' + coaching + '. ';
      var retry = reviews.find(function (r) { return r.word === focus.word; });
      if (retry) teacher += retry.firstTry ? 'Got “' + focus.word + '” on the first review try. ' : 'Needed another try in review. ';
      if (subject === 'math') {
        var mathNext = {
          math_ten_frame:'Next, cover some of ten counters and ask how many are hidden.',
          math_clock:'Next, move both hands ahead half an hour. Ask which hour the short hand has passed or reached.',
          math_length:'Next, slide a strip along the ruler. Ask why the length stays the same.',
          math_groups:'Next, turn an array sideways. Ask what changed and what stayed the same.',
          math_sequence:'Next, start at a different number and keep the same jump. Ask for the next two numbers.'
        };
        teacher += Object.prototype.hasOwnProperty.call(mathNext,focus.activity) ? mathNext[focus.activity] :
          trailFraction(focus.word) ? 'Next, build a half with eighths and explain the equal lengths.' :
            'Next, change one number and ask for a drawing or explanation.';
      }
      else if (subject === 'vocab') teacher += 'Next, ask for a new example of “' + focus.word + '” in context.';
      else teacher += /^(sh|ch)/i.test(focus.word) ? 'Next, compare the first sounds in shell and chest.' :
        'Next, look for the same spelling pattern in a fresh word.';
    }
    return { firstTryCount: first, totalCount: originals.length, independentCount: independent, supportedCount: helped,
      reviewCount: reviews.length, reviewsCorrect: reviews.filter(function (r) { return r.correct; }).length, stops: stops, teacherNote: teacher };
  }
  function recentEvidence(state) {
    var entries = state && state.progressEntries || [];
    for (var i = entries.length - 1; i >= 0; i--) if (entries[i].session) return entries[i].session;
    return null;
  }
  function evidenceLines(session) {
    if (!session) return ['No scored Story Trail answers yet. Reading milestones are listed separately.'];
    var readout = trailReadout(session.items, session.subject);
    return [
      readout.firstTryCount + '/' + readout.totalCount + ' first try · ' + readout.independentCount + ' independent · ' +
        readout.supportedCount + ' with a hint or model · ' + readout.reviewsCorrect + '/' + readout.reviewCount + ' review correct.',
      Object.keys(readout.stops).map(function (id) {
        return SCENE_SHORT_LABELS[id] + ' ' + readout.stops[id].firstTry + '/' + readout.stops[id].total;
      }).join(' · '), readout.teacherNote
    ].filter(Boolean);
  }

  function trailEvidence(raw) {
    if (!raw || !/^st-[a-z0-9-]{3,60}$/.test(raw.sessionId || '') || !Array.isArray(raw.items) ||
        !raw.items.length || raw.items.length > 96) return null;
    var start = Number(raw.start);
    if (!(start > 0 && start < 8640000000000000)) return null;
    var items = [];
    for (var i = 0; i < raw.items.length; i++) {
      var it = raw.items[i];
      if (!it || !it.activity || !it.word || !it.target || !Array.isArray(it.responses) || !it.responses.length) return null;
      var practice = it.practice === true || it.scored === false;
      var supports = typeof it.supports === 'string' ? it.supports :
        Object.keys(it.supports || {}).filter(function (k) { return it.supports[k] === 1; }).map(function (k) { return k + ':1'; }).join(';');
      supports = supports.split(';').filter(function (key) { return /^(firmUp|hint|model|wordBuild|buildSupport|audio|contrast|tiles):1$/.test(key); }).join(';');
      var responses = trailResponsesList(it.responses);
      var tries = Math.max(responses.length, trailCount(it.tries || it.attempts, 9999));
      var correct = it.correct === true;
      items.push({
        n: i + 1, itemId: cleanStr(it.itemId, 72), activity: cleanStr(it.activity, 48), activityTitle: cleanStr(it.activityTitle, 80),
        scene: cleanStr(it.scene, 30), word: cleanStr(it.word, 80), target: cleanStr(it.target, 180),
        originalItemId: cleanStr(it.originalItemId, 72), itemType: cleanStr(it.itemType, 48), contentId: cleanStr(it.contentId, 72),
        responses: responses, tries: tries, correct: correct, firstTry: correct && tries === 1 && it.firstTry === true,
        attempted: true, practice: practice, scored: !practice, timeMs: trailCount(it.timeMs != null ? it.timeMs : it.ms, 86400000),
        supports: supports, flag: ''
      });
    }
    var detail = raw.trailMeta || {};
    var meta = Object.assign(trailReadout(items, raw.subject), {
      route: cleanRoute(detail.route), visitorId: storyChoice(detail.visitorId), episode: trailCount(detail.episode, 3),
      skill: cleanStr(detail.skill, 64), pathway: cleanStr(detail.pathway, 32), step: cleanStr(detail.step, 8),
      branchId: cleanStr(detail.branchId, 40), prediction: cleanStr(detail.prediction, 72), evidence: cleanStr(detail.evidence, 72),
      phrases: Array.isArray(detail.phrases) ? detail.phrases.slice(0, 3).map(function (s) { return cleanStr(s, 80); }) : []
    });
    return {
      trailMeta: meta, sessionId: raw.sessionId, learner: '', packetId: cleanStr(raw.packetId, 80), packetVersion: cleanStr(raw.packetVersion, 40),
      title: 'Story Trail · ' + (raw.subject === 'math' ? 'Math' : raw.subject === 'vocab' ? 'Vocabulary' : 'Phonics'),
      subject: raw.subject === 'math' || raw.subject === 'vocab' ? raw.subject : 'phonics',
      mode: 'practice', form: '', start: start, date: safeDateKeyP8(raw.date), dateFromFile: false,
      durationMs: trailCount(raw.durationMs, 864000000), activeMs: trailCount(raw.activeMs, 864000000),
      durationS: trailCount(Math.round(raw.durationS), 864000), activeS: trailCount(Math.round(raw.activeS), 864000), items: items,
      source: 'json', integrity: 'absent', sourceFile: ''
    };
  }
  function sessionFromTrail(result, subject) {
    return trailEvidence({
      sessionId: result.sessionId, start: Date.parse(result.finishedAt), date: todayDateKeyP8(),
      packetId: result.packet.id, packetVersion: result.packet.version, subject: subject,
      durationS: result.durationMs / 1000, activeS: result.activeMs / 1000,
      durationMs: result.durationMs, activeMs: result.activeMs, trailMeta: result.trailMeta,
      items: result.items.map(function (item) {
        return Object.assign({}, item, { activityTitle: result.activityTitles[item.activity] || '' });
      })
    });
  }
  function buildMyProgressResultsBundle(cottage, currentRun, opts) {
    var st = cottage || {}, seen = Object.create(null), sessions = [], completions = [];
    normalizeProgressEntries(st.progressEntries).forEach(function (entry) {
      var session = entry.session;
      if (!session) {
        completions.push({ date: entry.dateKey, kind: entry.kind, subject: entry.subject });
      } else if (!seen[session.sessionId]) {
        seen[session.sessionId] = true;
        sessions.push(session);
      }
    });
    return {
      kind: 'alloflow-packet-results-bundle', version: 1,
      note: 'Only recorded answers are scored. Reading milestones and older summaries have no item scores. Names are omitted. Check lesson content before sharing.',
      savedLocal: new Date().toISOString(), sessions: sessions, storyTrailCompletions: completions,
      storyTrailReviews: normalizeGarden(st.reviewGarden).filter(function (c) { return c.last; }).map(function (c) {
        return { skill: reviewLabel(c), subject: c.subject, checks: c.checks, latest: c.last, scored: false };
      }),
      merges: [], apart: [], goals: [], goalDates: [], paper: [],
      storyTrailSummary: (opts && opts.summary) || summarizeLongitudinalProgress(st)
    };
  }

  function renderEchoPhraseGroups(doc, lineEl, groups) {
    if (!doc || !lineEl) return { pieces: [], tokens: [], tokenCount: 0 };
    while (lineEl.firstChild) lineEl.removeChild(lineEl.firstChild);
    var pieces = [], tokens = [], globalTokIdx = 0;
    (Array.isArray(groups) ? groups : []).forEach(function (g, gi) {
      if (gi > 0) {
        lineEl.appendChild(doc.createTextNode(' '));
        var slash = htmlEl(doc, 'span', 'st-echo-slash', '/');
        slash.setAttribute('aria-hidden', 'true');
        slash.setAttribute('data-st-echo-slash', '1');
        lineEl.appendChild(slash);
        lineEl.appendChild(doc.createTextNode(' '));
      }
      var piece = htmlEl(doc, 'span', 'st-echo-part');
      piece.setAttribute('data-st-echo-part-idx', String(gi));
      var parts = String((g && g.text) || '').split(KARAOKE_WORD_SPLIT_RE);
      for (var pi = 0; pi < parts.length; pi++) {
        var part = parts[pi];
        if (!part) continue;
        if (KARAOKE_WORD_TEST_RE.test(part)) {
          var norm = normalizeWordToken(part);
          if (norm) {
            var sp = htmlEl(doc, 'span', 'st-read-tok', part);
            sp.setAttribute('data-st-tok-idx', String(globalTokIdx));
            sp.setAttribute('data-st-tok-word', norm);
            piece.appendChild(sp);
            tokens.push(sp);
            globalTokIdx += 1;
            continue;
          }
        }
        piece.appendChild(doc.createTextNode(part));
      }
      lineEl.appendChild(piece);
      pieces.push(piece);
    });
    return { pieces: pieces, tokens: tokens, tokenCount: globalTokIdx };
  }

  function buildEchoWordHelpAndKaraoke(doc, opts) {
    var o = opts || {};
    var lineEl = o.lineEl;
    var groups = Array.isArray(o.groups) ? o.groups : [];
    var grouped = !!o.grouped;
    var wordHelpOn = false, lastWordBtn = null;
    var rendered = renderEchoPhraseGroups(doc, lineEl, groups);
    if (lineEl && lineEl.classList) lineEl.classList.toggle('st-echo-grouped', grouped);

    var wordLineEl = htmlEl(doc, 'div', 'st-echo-word-line' + (grouped ? ' st-echo-grouped' : ''));
    wordLineEl.setAttribute('data-st-echo-word-line', '1');
    wordLineEl.hidden = true;

    var trayEl = htmlEl(doc, 'div', 'st-word-helper-tray st-echo-word-tray');
    trayEl.setAttribute('data-st-echo-word-tray', '1');
    trayEl.setAttribute('data-st-word-helper-tray', '1');
    trayEl.setAttribute('role', 'region');
    trayEl.setAttribute('aria-label', 'Echo word sound helper');
    trayEl.hidden = true;
    trayEl.appendChild(htmlEl(doc, 'p', 'st-word-helper-banner', o.bannerText || P10_STUDIO_COPY.echoStudio.wordHelpBanner));
    var trayBody = htmlEl(doc, 'div', 'st-word-helper-body');
    trayEl.appendChild(trayBody);

    function inspectWord(cleanWord, displayWord, triggerBtn) {
      if (!cleanWord) return false;
      if (lastWordBtn && lastWordBtn !== triggerBtn && lastWordBtn.setAttribute) lastWordBtn.setAttribute('aria-pressed', 'false');
      lastWordBtn = triggerBtn || null;
      if (lastWordBtn && lastWordBtn.setAttribute) lastWordBtn.setAttribute('aria-pressed', 'true');
      var played = true;
      if (typeof o.playWord === 'function' && o.playWord(cleanWord, triggerBtn || null) === false) played = false;
      var hasAudio = typeof o.hasWordAudio === 'function' ? !!o.hasWordAudio(cleanWord) : played;
      while (trayBody.firstChild) trayBody.removeChild(trayBody.firstChild);
      var head = htmlEl(doc, 'div', 'st-word-helper-head');
      head.appendChild(htmlEl(doc, 'strong', 'st-word-helper-word', displayWord || cleanWord));
      var hearBtn = htmlEl(doc, 'button', 'st-audio-btn st-word-helper-hear', 'Hear word');
      hearBtn.type = 'button';
      hearBtn.setAttribute('data-st-practice', 'word-help-hear');
      hearBtn.setAttribute('aria-label', 'Hear word ' + (displayWord || cleanWord));
      hearBtn.addEventListener('click', function () { if (typeof o.playWord === 'function') o.playWord(cleanWord, hearBtn); });
      head.appendChild(hearBtn);
      trayBody.appendChild(head);
      var tiles = typeof o.soundTiles === 'function' ? o.soundTiles(cleanWord) : [];
      if (Array.isArray(tiles) && tiles.length > 0 && typeof o.buildSoundBoxesEl === 'function') {
        var boxes = o.buildSoundBoxesEl(doc, cleanWord, 'solved', -1, o.onPhonemeClick, o.onBlendAll);
        if (boxes) trayBody.appendChild(boxes);
      }
      var syls = typeof o.getWordSyllables === 'function' ? o.getWordSyllables(cleanWord) : null;
      if (Array.isArray(syls) && syls.length >= 2 && typeof o.appendSyllableButtons === 'function') o.appendSyllableButtons(trayBody, cleanWord);
      appendWordGlossaryCard(doc, trayBody, cleanWord, { playPhrase: o.playPhrase, playGlossary: o.playGlossary });
      if (!hasAudio) {
        var note = htmlEl(doc, 'p', 'st-word-helper-note', 'Read \u201C' + (displayWord || cleanWord) + '\u201D together, sound by sound.');
        note.setAttribute('data-st-word-fallback', '1');
        trayBody.appendChild(note);
      }
      if (typeof o.announce === 'function') o.announce('Word help for ' + (displayWord || cleanWord) + '.');
      return true;
    }

    groups.forEach(function (g, gi) {
      if (gi > 0) {
        wordLineEl.appendChild(doc.createTextNode(' '));
        var sl = htmlEl(doc, 'span', 'st-echo-slash', '/');
        sl.setAttribute('aria-hidden', 'true');
        wordLineEl.appendChild(sl);
        wordLineEl.appendChild(doc.createTextNode(' '));
      }
      var partWrap = htmlEl(doc, 'span', 'st-echo-part');
      var parts = String((g && g.text) || '').split(KARAOKE_WORD_SPLIT_RE);
      for (var pi = 0; pi < parts.length; pi++) {
        var part = parts[pi];
        if (!part) continue;
        if (KARAOKE_WORD_TEST_RE.test(part)) {
          var norm = normalizeWordToken(part);
          if (norm) {
            (function (cleanW, shownW) {
              var hasGlossE = !!lookupStoryGlossaryEntry(cleanW);
              var wb = htmlEl(doc, 'button', 'st-read-word-btn' + (hasGlossE ? ' st-word-has-def' : ''), shownW);
              wb.type = 'button';
              wb.setAttribute('data-st-word-token', cleanW);
              if (hasGlossE) wb.setAttribute('data-st-has-def', '1');
              wb.setAttribute('aria-pressed', 'false');
              wb.addEventListener('click', function () { inspectWord(cleanW, shownW, wb); });
              partWrap.appendChild(wb);
            })(norm, part);
            continue;
          }
        }
        partWrap.appendChild(doc.createTextNode(part));
      }
      wordLineEl.appendChild(partWrap);
    });
    if (typeof o.wireRovingArrowKeys === 'function') o.wireRovingArrowKeys(wordLineEl, '.st-read-word-btn');
    if (lineEl && lineEl.parentNode) {
      lineEl.parentNode.insertBefore(wordLineEl, lineEl.nextSibling);
      lineEl.parentNode.insertBefore(trayEl, wordLineEl.nextSibling);
    }

    var toggleBtn = htmlEl(doc, 'button', o.className || 'st-audio-btn st-word-help-btn st-echo-word-help-btn', P10_STUDIO_COPY.echoStudio.wordHelpLabel);
    toggleBtn.type = 'button';
    toggleBtn.setAttribute('data-st-practice', 'echo-word-help');
    toggleBtn.setAttribute('aria-keyshortcuts', 'W');
    toggleBtn.setAttribute('aria-pressed', 'false');
    toggleBtn.title = P10_STUDIO_COPY.echoStudio.wordHelpShortcutTitle;

    function setWordHelp(next) {
      wordHelpOn = !!next;
      toggleBtn.setAttribute('aria-pressed', String(wordHelpOn));
      toggleBtn.textContent = wordHelpOn ? P10_STUDIO_COPY.echoStudio.wordHelpActiveLabel : P10_STUDIO_COPY.echoStudio.wordHelpLabel;
      if (wordHelpOn) toggleBtn.setAttribute('data-st-word-help-on', '1');
      else toggleBtn.removeAttribute('data-st-word-help-on');
      if (lineEl) lineEl.hidden = wordHelpOn;
      wordLineEl.hidden = !wordHelpOn;
      trayEl.hidden = !wordHelpOn;
      if (!wordHelpOn) {
        if (lastWordBtn && lastWordBtn.setAttribute) lastWordBtn.setAttribute('aria-pressed', 'false');
        lastWordBtn = null;
        while (trayBody.firstChild) trayBody.removeChild(trayBody.firstChild);
      }
      if (typeof o.onToggle === 'function') o.onToggle(wordHelpOn);
      if (typeof o.announce === 'function') {
        o.announce(wordHelpOn ? P10_STUDIO_COPY.echoStudio.wordHelpBanner : P10_STUDIO_COPY.echoStudio.wordHelpOffStatus);
      }
      return wordHelpOn;
    }
    toggleBtn.addEventListener('click', function () { setWordHelp(!wordHelpOn); });

    function clearHighlight() {
      rendered.tokens.forEach(function (sp) {
        if (sp.classList) sp.classList.remove('st-tok-active');
        if (sp.removeAttribute) sp.removeAttribute('data-st-tok-active');
      });
    }
    function highlightToken(tokIdx) {
      clearHighlight();
      if (typeof tokIdx !== 'number' || tokIdx < 0 || tokIdx >= rendered.tokens.length) return null;
      var sp = rendered.tokens[Math.floor(tokIdx)];
      if (sp.classList) sp.classList.add('st-tok-active');
      if (sp.setAttribute) sp.setAttribute('data-st-tok-active', '1');
      return sp;
    }
    function setGrouped(isGrouped) {
      grouped = !!isGrouped;
      if (lineEl && lineEl.classList) lineEl.classList.toggle('st-echo-grouped', grouped);
      if (wordLineEl && wordLineEl.classList) wordLineEl.classList.toggle('st-echo-grouped', grouped);
    }
    return {
      pieces: rendered.pieces, tokens: rendered.tokens, toggleBtn: toggleBtn, wordLineEl: wordLineEl, trayEl: trayEl,
      isWordHelpOn: function () { return wordHelpOn; }, setWordHelp: setWordHelp, inspectWord: inspectWord,
      highlightToken: highlightToken, clearHighlight: clearHighlight, setGrouped: setGrouped
    };
  }

  function buildBandStarDotSvg(doc, filled) {
    var lit = !!filled;
    var svg = svgEl(doc, 'svg', {
      viewBox: '0 0 16 16', width: 16, height: 16,
      class: 'st-map-band-star-svg' + (lit ? ' is-lit' : ''),
      'data-st-band-star': lit ? '1' : '0', 'aria-hidden': 'true', focusable: 'false'
    });
    svg.appendChild(svgEl(doc, 'circle', {
      cx: 8, cy: 8, r: 7, fill: lit ? '#f2b73b' : '#efe6cf',
      stroke: lit ? '#6e4212' : '#8a7554', 'stroke-width': 1.2, class: 'st-band-star-bg'
    }));
    svg.appendChild(svgEl(doc, 'path', {
      d: 'M8 3.2L9.3 6.2L12.6 6.5L10.1 8.7L10.8 11.9L8 10.2L5.2 11.9L5.9 8.7L3.4 6.5L6.7 6.2Z',
      fill: lit ? '#fff8d4' : '#d6c8a8', stroke: lit ? '#6e4212' : '#8a7554',
      'stroke-width': 0.85, 'stroke-linejoin': 'round', class: 'st-band-star-shape'
    }));
    return svg;
  }

  function buildMapSmoothStarSvg(doc, filled, customBuilder) {
    if (typeof customBuilder === 'function') {
      var built = customBuilder(doc, !!filled);
      if (built && typeof built.removeAttribute === 'function') {
        built.removeAttribute('style');
        built.setAttribute('width', '16');
        built.setAttribute('height', '16');
        return built;
      }
    }
    var isFilled = !!filled;
    var svg = svgEl(doc, 'svg', {
      viewBox: '0 0 20 20', width: 16, height: 16,
      class: 'st-smooth-star-svg st-map-smooth-star-svg',
      'data-st-star-filled': isFilled ? '1' : '0', 'aria-hidden': 'true', focusable: 'false'
    });
    svg.appendChild(svgEl(doc, 'path', {
      d: 'M10 1.8L12.3 6.9L17.9 7.5L13.7 11.3L14.9 16.9L10 14L5.1 16.9L6.3 11.3L2.1 7.5L7.7 6.9Z',
      fill: isFilled ? '#f5b83d' : '#fff9e8', stroke: isFilled ? '#7c4b14' : '#8a7352',
      'stroke-width': 1.4, 'stroke-linejoin': 'round'
    }));
    if (isFilled) svg.appendChild(svgEl(doc, 'path', { d: 'M10 4.5L11.1 7.3L8.9 7.3Z', fill: '#fff6c8', opacity: 0.85 }));
    return svg;
  }

  function buildWorldMapPortfolioShortcutBtn(doc, onOpenProgress) {
    var btn = htmlEl(doc, 'button', 'st-btn st-world-portfolio-shortcut', P10_STUDIO_COPY.worldMapReadingCard.openProgressBtn);
    btn.type = 'button';
    btn.setAttribute('data-st-action', 'open-progress-from-map');
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.addEventListener('click', function () {
      if (typeof onOpenProgress === 'function') onOpenProgress(btn);
    });
    return btn;
  }

  function buildWorldMapReadingSummaryCard(doc, cottageState, summary, handlers) {
    var h = (handlers && typeof handlers === 'object') ? handlers : {};
    var st = (cottageState && typeof cottageState === 'object') ? cottageState : {};
    var doneMap = Object.create(null);
    if (Array.isArray(st.completedStories)) {
      st.completedStories.forEach(function (key) {
        if (typeof key === 'string' && key.indexOf('listen:read') === 0) {
          var rid = key.slice(7);
          if (ALL_READ_IDS.indexOf(rid) >= 0) doneMap[rid] = true;
        }
      });
    }
    if (Array.isArray(st.progressEntries)) {
      st.progressEntries.forEach(function (entry) {
        if (entry && entry.kind === 'read' && typeof entry.id === 'string' && ALL_READ_IDS.indexOf(entry.id) >= 0) doneMap[entry.id] = true;
      });
    }
    var bandSpecs = [
      { key: 'early', label: P10_STUDIO_COPY.worldMapReadingCard.earlyLabel, ids: EARLY_READ_IDS, total: EARLY_READ_IDS.length },
      { key: 'growing', label: P10_STUDIO_COPY.worldMapReadingCard.growingLabel, ids: GROWING_READ_IDS, total: GROWING_READ_IDS.length },
      { key: 'fluent', label: P10_STUDIO_COPY.worldMapReadingCard.fluentLabel, ids: FLUENT_READ_IDS, total: FLUENT_READ_IDS.length }
    ];
    var bandCounts = Object.create(null);
    bandSpecs.forEach(function (spec) {
      var done = 0, total = spec.total;
      var src = (summary && summary.bands && summary.bands[spec.key] != null) ? summary.bands[spec.key] : null;
      if (typeof src === 'number' && !isNaN(src)) done = Math.max(0, Math.min(total, Math.floor(src)));
      else if (src && typeof src === 'object') {
        if (typeof src.total === 'number' && src.total > 0) total = Math.max(1, Math.min(spec.ids.length, Math.floor(src.total)));
        if (typeof src.done === 'number' && !isNaN(src.done)) done = Math.max(0, Math.min(total, Math.floor(src.done)));
      } else {
        spec.ids.forEach(function (rid) { if (doneMap[rid]) done += 1; });
      }
      bandCounts[spec.key] = { done: done, total: total };
    });

    var smoothSum = (summary && typeof summary.smoothStarsTotal === 'number') ? summary : summarizeLongitudinalProgress(st);
    var smoothTotal = Math.max(0, Math.floor(Number(smoothSum.smoothStarsTotal) || 0));
    var smoothMax = Math.max(ALL_READ_IDS.length * 3, Math.floor(Number(smoothSum.smoothStarsMax) || 0));

    var doneCount = 0, firstUnread = '';
    ALL_READ_IDS.forEach(function (rid) { if (doneMap[rid]) doneCount += 1; else if (!firstUnread) firstUnread = rid; });
    var allBandsDone = bandCounts.early.done >= bandCounts.early.total && bandCounts.growing.done >= bandCounts.growing.total && bandCounts.fluent.done >= bandCounts.fluent.total;
    var isAllReadComplete = doneCount >= ALL_READ_IDS.length || allBandsDone;

    var nextId = '';
    var excludedByOffline = false;
    if (!isAllReadComplete) {
      if (!h.offlineStudent) {
        nextId = firstUnread;
      } else {
        var allowedSet = Object.create(null);
        var hasAllowed = Array.isArray(h.allowedListeningIds);
        if (hasAllowed) {
          h.allowedListeningIds.forEach(function (aid) { if (ALL_READ_IDS.indexOf(aid) >= 0) allowedSet[aid] = true; });
        }
        if (hasAllowed) {
          for (var ai = 0; ai < ALL_READ_IDS.length; ai++) {
            if (allowedSet[ALL_READ_IDS[ai]] && !doneMap[ALL_READ_IDS[ai]]) { nextId = ALL_READ_IDS[ai]; break; }
          }
        }
        excludedByOffline = !nextId;
      }
    }

    var card = htmlEl(doc, 'section', 'st-map-reading-card');
    card.setAttribute('data-st-map-reading-card', '1');
    card.setAttribute('aria-label', 'Reading Band Mastery and Smooth Reading Stars');

    var head = htmlEl(doc, 'div', 'st-map-reading-head');
    head.appendChild(htmlEl(doc, 'h4', 'st-map-reading-title', P10_STUDIO_COPY.worldMapReadingCard.heading));
    var starsPill = htmlEl(doc, 'span', 'st-map-smooth-pill' + (smoothTotal > 0 ? ' has-stars' : ''));
    starsPill.setAttribute('data-st-map-smooth-stars', String(smoothTotal));
    starsPill.setAttribute('data-st-map-smooth-max', String(smoothMax));
    starsPill.appendChild(buildMapSmoothStarSvg(doc, smoothTotal > 0, h.buildSmoothStarSvg || buildSmoothStarSvg));
    starsPill.appendChild(doc.createTextNode(' ' + smoothTotal + ' / ' + smoothMax + ' smooth reading stars'));
    head.appendChild(starsPill);
    card.appendChild(head);

    var bandStrip = htmlEl(doc, 'div', 'st-map-band-strip');
    bandStrip.setAttribute('role', 'list');
    bandStrip.setAttribute('aria-label', P10_STUDIO_COPY.worldMapReadingCard.bandsAriaLabel);
    bandSpecs.forEach(function (spec) {
      var stat = bandCounts[spec.key];
      var complete = stat.done >= stat.total;
      var badge = htmlEl(doc, 'div', 'st-map-band-badge' + (complete ? ' is-complete' : ''));
      badge.setAttribute('role', 'listitem');
      badge.setAttribute('data-st-map-band', spec.key);
      badge.setAttribute('data-st-band-done', String(stat.done));
      badge.setAttribute('data-st-band-total', String(stat.total));
      badge.appendChild(htmlEl(doc, 'span', 'st-map-band-label', spec.label + ': ' + stat.done + '/' + stat.total));
      var dotsWrap = htmlEl(doc, 'span', 'st-map-band-stars');
      dotsWrap.setAttribute('aria-hidden', 'true');
      for (var di = 0; di < stat.total; di++) dotsWrap.appendChild(buildBandStarDotSvg(doc, di < stat.done));
      badge.appendChild(dotsWrap);
      bandStrip.appendChild(badge);
    });
    card.appendChild(bandStrip);

    var mathDoneCount = 0, sentenceDoneCount = 0;
    if (Array.isArray(st.completedStories)) {
      st.completedStories.forEach(function (key) {
        if (typeof key !== 'string') return;
        if (key.indexOf('listen:') !== 0) return;
        if (ALL_MATH_IDS.indexOf(key.slice(7)) >= 0) mathDoneCount += 1;
        else if (ALL_SENTENCE_IDS.indexOf(key.slice(7)) >= 0) sentenceDoneCount += 1;
      });
    }
    var litConstellations = Array.isArray(st.completedRoutes) ? st.completedRoutes.length : 0;
    var wingsStrip = htmlEl(doc, 'div', 'st-map-wings-strip');
    wingsStrip.setAttribute('data-st-map-wings', '1');
    var mathWing = htmlEl(doc, 'span', 'st-map-wing-pill' + (mathDoneCount >= ALL_MATH_IDS.length ? ' is-complete' : ''), 'Math stories: ' + Math.min(ALL_MATH_IDS.length, mathDoneCount) + '/' + ALL_MATH_IDS.length);
    mathWing.setAttribute('data-st-map-wing', 'math');
    var sentWing = htmlEl(doc, 'span', 'st-map-wing-pill' + (sentenceDoneCount >= ALL_SENTENCE_IDS.length ? ' is-complete' : ''), 'Sentences: ' + Math.min(ALL_SENTENCE_IDS.length, sentenceDoneCount) + '/' + ALL_SENTENCE_IDS.length);
    sentWing.setAttribute('data-st-map-wing', 'sentence');
    var skyWing = htmlEl(doc, 'span', 'st-map-wing-pill' + (litConstellations >= STARGAZER_CONSTELLATIONS.length ? ' is-complete' : ''), 'Constellations: ' + Math.min(STARGAZER_CONSTELLATIONS.length, litConstellations) + '/' + STARGAZER_CONSTELLATIONS.length);
    skyWing.setAttribute('data-st-map-wing', 'stargazer');
    wingsStrip.appendChild(mathWing);
    wingsStrip.appendChild(sentWing);
    wingsStrip.appendChild(skyWing);
    card.appendChild(wingsStrip);

    var actions = htmlEl(doc, 'div', 'st-map-reading-actions');
    var progressBtn = htmlEl(doc, 'button', 'st-btn st-map-portfolio-btn', P10_STUDIO_COPY.worldMapReadingCard.openProgressBtn);
    progressBtn.type = 'button';
    progressBtn.setAttribute('data-st-map-open-progress', '1');
    progressBtn.setAttribute('aria-haspopup', 'dialog');
    progressBtn.addEventListener('click', function () {
      if (typeof h.onOpenProgress === 'function') h.onOpenProgress(progressBtn);
    });
    actions.appendChild(progressBtn);

    if (typeof h.onOpenStargazer === 'function') {
      var skyBtn = htmlEl(doc, 'button', 'st-btn st-map-stargazer-btn', '\u2605 Observatory Stargazer (' + litConstellations + '/' + STARGAZER_CONSTELLATIONS.length + ')');
      skyBtn.type = 'button';
      skyBtn.setAttribute('data-st-map-open-stargazer', '1');
      skyBtn.setAttribute('aria-haspopup', 'dialog');
      skyBtn.addEventListener('click', function () { h.onOpenStargazer(skyBtn); });
      actions.appendChild(skyBtn);
    }

    var nextBtn = htmlEl(doc, 'button', 'st-btn st-btn-primary st-map-next-passage-btn', P10_STUDIO_COPY.worldMapReadingCard.nextPassageBtn);
    nextBtn.type = 'button';
    nextBtn.setAttribute('data-st-map-next-passage', '1');
    if (isAllReadComplete) {
      nextBtn.hidden = true; nextBtn.disabled = true; nextBtn.setAttribute('aria-disabled', 'true');
      var allBadge = htmlEl(doc, 'span', 'st-map-all-read-badge', '\u2605 ' + P10_STUDIO_COPY.worldMapReadingCard.allReadNote);
      allBadge.setAttribute('data-st-map-all-read', '1');
      actions.appendChild(allBadge);
    } else if (excludedByOffline || !nextId) {
      nextBtn.hidden = true; nextBtn.disabled = true; nextBtn.setAttribute('aria-disabled', 'true');
    } else {
      var nextTask = listeningTask(nextId);
      var nextTitle = (nextTask && nextTask.title) || nextId;
      nextBtn.setAttribute('data-st-passage-id', nextId);
      nextBtn.setAttribute('aria-label', 'Open next unread passage: ' + nextTitle);
      nextBtn.addEventListener('click', function () {
        if (typeof h.onOpenPassage === 'function') h.onOpenPassage(nextId, nextBtn);
      });
    }
    actions.appendChild(nextBtn);
    if (typeof h.wireRovingArrowKeys === 'function') h.wireRovingArrowKeys(actions, 'button:not([hidden]):not([disabled])');
    card.appendChild(actions);
    return card;
  }

  var P11_STUDIO_COPY = {
    anthology: {
      coverSubtitle: 'Offline classroom reading pack \u2014 read aloud, explore each scene, and find text clues.',
      tocHeading: 'Passages in this pack',
      tocTip: 'Check off each passage as you read it and practice reading smoothly.',
      teacherKeyTitle: 'Teacher Answer Key \u2014 Keep This Final Page',
      teacherKeyNote: 'Print pages 1 through the last story for students; keep this back page for quick clue checks.',
      nameLine: 'Name:',
      dateLine: 'Date:',
      footerNote: '100% offline classroom reading pack \u2014 no student names stored.',
      downloadedNotice: 'Downloaded printable classroom reading pack (.html).',
      buttonTemplate: 'Print reading pack ({count} {unit})',
      labeledButtonTemplate: 'Print {label} reading pack ({count} {unit})',
      packTitles: {
        'read-early': 'Early Readers Classroom Pack (Gr 1\u20132)',
        'read-growing': 'Growing Readers Classroom Pack (Gr 3\u20135)',
        'read-fluent': 'Fluent Readers Classroom Pack (Gr 4\u20136)',
        'read-all': 'Complete Valley Reading Anthology',
        'custom-all': 'Class Custom Passages Reading Pack'
      }
    },
    bookStepper: {
      navLabel: 'Storybook pages',
      steps: ['Page 1', 'Page 2', 'Act it out', 'Page 3', 'Retell'],
      stepCurrentAria: '{label} (current step)',
      stepDoneAria: '{label} (completed \u2014 select to revisit)',
      stepLockedAria: '{label} (unlocks after finishing earlier pages)',
      jumpAnnounce: 'Showing {label} of {title}.'
    },
    bookStars: {
      prompt: 'Read this storybook again to earn all three smooth reading stars.',
      heading: 'Smooth reading stars for this storybook',
      allDone: 'All three golden stars earned for this storybook! Wonderful smooth reading.'
    }
  };

  function formatAnthologyButtonLabel(count, bundleLabel) {
    var n = Math.max(0, Math.floor(Number(count) || 0));
    var unit = n === 1 ? 'passage' : 'passages';
    var cleanLbl = typeof bundleLabel === 'string' ? bundleLabel.trim() : '';
    if (cleanLbl) {
      return P11_STUDIO_COPY.anthology.labeledButtonTemplate
        .replace('{label}', cleanLbl)
        .replace('{count}', String(n))
        .replace('{unit}', unit);
    }
    return P11_STUDIO_COPY.anthology.buttonTemplate
      .replace('{count}', String(n))
      .replace('{unit}', unit);
  }

  function getAnthologyPackTitle(bundleKey, customCount) {
    var packet = readingPacketPlan(bundleKey);
    if (packet) return packet.title;
    var titles = P11_STUDIO_COPY.anthology.packTitles;
    if (bundleKey === 'read-all' && Number(customCount) > 0) {
      return titles['read-all'] + ' + Class Passages';
    }
    return titles[bundleKey] || 'Classroom Reading Pack';
  }

  function formatBookStepAnnouncement(stepIdx, bookTitle) {
    var steps = P11_STUDIO_COPY.bookStepper.steps;
    var label = steps[stepIdx] || ('Step ' + (Number(stepIdx) + 1));
    var title = typeof bookTitle === 'string' && bookTitle.trim() ? bookTitle.trim() : 'this storybook';
    return P11_STUDIO_COPY.bookStepper.jumpAnnounce
      .replace('{label}', label)
      .replace('{title}', title);
  }

  var MAX_ANTHOLOGY_PASSAGES = ALL_READ_IDS.length + MAX_CUSTOM_PASSAGES;
  var SMOOTH_STAR_KEY_RE = /^(?:book:(?:oren|mina|bram|tessa|linden|cora)|sound:(?:pup|kite|chick|stage|train|bay|camp|parade))$/;

  var P12_STUDIO_COPY = {
    shortcutsGuide: {
      dialogTitle: 'Keyboard shortcuts',
      subtitle: 'Use these keys anytime \u2014 every control also works with a mouse or touch.',
      hudBtnLabel: 'Keys',
      hudBtnAria: 'Keyboard shortcuts guide (?)',
      summaryLine: 'Keys: 1\u20134 pick \u00b7 H hear \u00b7 I/? hint \u00b7 B blend \u00b7 S slower/strategy \u00b7 N next \u00b7 R read \u00b7 A replay \u00b7 M watch \u00b7 W word help \u00b7 G focus guide \u00b7 F board view \u00b7 ? keys guide',
      sections: [
        {
          id: 'trail', title: 'Trail Stops',
          items: [
            { keys: '1\u20134', label: 'Pick a trail choice, bridge plank, or Word Wall quiz answer' },
            { keys: 'H', label: 'Hear the word, sound clue, or question' },
            { keys: 'I / ?', label: 'Show a gentle hint on a trail stop' },
            { keys: 'B', label: 'Blend all sounds smoothly' },
            { keys: 'S', label: 'Show a math strategy or switch audio speed' },
            { keys: 'N', label: 'Continue to the next item, stop, or quiz question' }
          ]
        },
        {
          id: 'reading', title: 'Read Together & Storybooks',
          items: [
            { keys: 'R', label: 'Read aloud or replay the current page' },
            { keys: 'A', label: 'Replay the current scene animation' },
            { keys: 'M', label: 'Watch all animation beats in order (or try a trail example)' },
            { keys: 'W', label: 'Turn Word help & Story Glossary on/off across all 30 Listening activities' },
            { keys: 'G', label: 'Turn Focus guide on or off to spotlight one line' },
            { keys: 'S', label: 'Switch between normal and slower reading speed' }
          ]
        },
        {
          id: 'display', title: 'Display & Navigation',
          items: [
            { keys: '\u2190 / \u2192', label: 'Move between flashcards, scene beats, or Echo lines' },
            { keys: 'F', label: 'Flip Word Wall flashcard or switch Classroom Board View' },
            { keys: 'Esc', label: 'Close the open dialog or shelf' },
            { keys: '?', label: 'Open this Keyboard shortcuts guide' }
          ]
        }
      ]
    },
    soundStepper: {
      navLabel: 'Sound story pages',
      steps: ['Page 1', 'Page 2', 'Ending', 'Page 3', 'My story'],
      stepCurrentAria: '{label} (current step)',
      stepDoneAria: '{label} (completed \u2014 select to revisit)',
      stepLockedAria: '{label} (unlocks after finishing earlier pages)',
      jumpAnnounce: 'Showing {label} of {title}.',
      starsPrompt: 'Read this sound story again to earn all three smooth reading stars.'
    },
    shelfPacks: {
      books: {
        buttonLabel: 'Print all 6 storybooks (.html)',
        buttonAria: 'Download printable classroom pack of all 6 village storybooks',
        coverTitle: 'Village Storybooks Classroom Pack',
        coverSubtitle: 'All 6 illustrated village storybooks \u2014 read together, find story clues, and retell in your own words.',
        tocHeading: 'Storybooks in this pack',
        tocTip: 'Check off each village storybook as you read it and share your retell with a partner.',
        teacherKeyTitle: 'Teacher Answer Key \u2014 Village Storybooks',
        teacherKeyNote: 'Print the storybook pages for students; keep this final page for quick clue checks.',
        downloadedNotice: 'Downloaded printable classroom pack of all 6 village storybooks (.html).',
        footerNote: '100% offline classroom storybook pack \u2014 no student names stored.'
      },
      sounds: {
        buttonLabel: 'Print all 8 sound stories (.html)',
        buttonAria: 'Download printable classroom pack of all 8 sound stories',
        coverTitle: 'Sound Stories Classroom Pack',
        coverSubtitle: 'All 8 illustrated sound-change stories \u2014 spot the sound that changes, compare pictures, and pick an ending.',
        tocHeading: 'Sound stories in this pack',
        tocTip: 'Check off each sound story as you read both pages and choose your favorite ending.',
        teacherKeyTitle: 'Teacher Answer Key \u2014 Sound Stories',
        teacherKeyNote: 'Print the sound story sheets for students; keep this final page for quick answer checks.',
        downloadedNotice: 'Downloaded printable classroom pack of all 8 sound stories (.html).',
        footerNote: '100% offline classroom sound stories pack \u2014 no student names stored.'
      }
    }
  };

  function formatSoundStepAnnouncement(stepIdx, storyTitle) {
    var steps = P12_STUDIO_COPY.soundStepper.steps;
    var label = steps[stepIdx] || ('Step ' + (Number(stepIdx) + 1));
    var title = typeof storyTitle === 'string' && storyTitle.trim() ? storyTitle.trim() : 'this sound story';
    return P12_STUDIO_COPY.soundStepper.jumpAnnounce.replace('{label}', label).replace('{title}', title);
  }

  // Recorded marks follow the printed words. One printed word, such as
  // "Wave-height", can hold two highlighted parts.
  function recordedWordAt(text, starts, seconds, length) {
    if (seconds < -0.05 || seconds > length + 0.15) return -1;
    var ms = seconds * 1000, token = 0, found = 0;
    String(text).split(/\s+/).forEach(function (word, i) {
      var parts = tokenizeSpokenWords(word).length, from = Number(starts[i]);
      if (parts && isFinite(from) && ms >= from) {
        var to = Number(starts[i + 1]) || from + 700;
        found = token + Math.min(parts - 1, Math.floor(parts * (ms - from) / Math.max(1, to - from)));
      }
      token += parts;
    });
    return found;
  }

  function resolveKaraokeTokenAtTime(task, lineIdx, absSeconds, deps) {
    var d = deps || {};
    if (!task || !task.data || typeof lineIdx !== 'number' || lineIdx < 0) return -1;
    var sec = Number(absSeconds);
    if (!isFinite(sec) || isNaN(sec)) return -1;
    var marks = Array.isArray(d.marks) ? d.marks : (Array.isArray(task.data.marks) ? task.data.marks : []);
    var s0 = typeof marks[lineIdx] === 'number' ? marks[lineIdx] : (lineIdx * 3.6);
    var hasExplicitEnd = false, s1;
    var durFallback = typeof d.duration === 'number' && isFinite(d.duration) ? d.duration : task.data.duration;
    if (typeof marks[lineIdx + 1] === 'number') { s1 = marks[lineIdx + 1]; hasExplicitEnd = true; }
    else if (typeof d.audioDuration === 'number' && isFinite(d.audioDuration) && d.audioDuration > s0) { s1 = d.audioDuration; hasExplicitEnd = true; }
    else if (typeof durFallback === 'number' && durFallback > s0) { s1 = durFallback; hasExplicitEnd = true; }
    else { s1 = s0 + 4.4; }
    var sentences = typeof d.passageSentencesOf === 'function' ? d.passageSentencesOf(task) : passageSentencesOf(task);
    var sentText = sentences[lineIdx];
    if (!sentText) return -1;
    var words = tokenizeSpokenWords(sentText);
    var wordCount = words.length;
    if (!wordCount) return -1;
    var exact = d.disableExactWordMarks ? null : ((Array.isArray(d.wordMarks) && d.wordMarks[lineIdx]) || (Array.isArray(task.data.wordMarks) && task.data.wordMarks[lineIdx]));
    if (exact) return recordedWordAt(sentText, exact, sec - s0, s1 - s0);
    var anchors = [[0, s0]];
    var echoMap = d.ECHO_LINES || ECHO_LINES;
    if (echoMap && echoMap[task.id] && Array.isArray(echoMap[task.id][lineIdx])) {
      var rawCue = echoMap[task.id][lineIdx];
      for (var ci = 1; ci < rawCue.length; ci++) {
        var pair = rawCue[ci];
        if (!Array.isArray(pair) || pair.length < 2) continue;
        var wIdx = Math.floor(Number(pair[0])), tVal = Number(pair[1]);
        if (wIdx > 0 && wIdx < wordCount && isFinite(tVal)) {
          var prevA = anchors[anchors.length - 1];
          if (wIdx > prevA[0] && tVal >= prevA[1]) anchors.push([wIdx, tVal]);
        }
      }
    }
    var lastAnchor = anchors[anchors.length - 1];
    var tailWords = Math.max(1, wordCount - lastAnchor[0]);
    var minTailEnd = Number((lastAnchor[1] + Math.max(0.9, tailWords * 0.42)).toFixed(2));
    if (!hasExplicitEnd || s1 <= lastAnchor[1]) s1 = Math.max(s1, minTailEnd);
    anchors.push([wordCount, s1]);
    if (sec < s0 - 0.05 || sec > s1 + 0.15) return -1;
    if (sec <= s0) return 0;
    if (sec >= s1) return wordCount - 1;
    var segIdx = 0;
    for (var ai = 0; ai < anchors.length - 1; ai++) {
      if (sec >= anchors[ai][1] && sec < anchors[ai + 1][1]) { segIdx = ai; break; }
      if (ai === anchors.length - 2) segIdx = ai;
    }
    var wStart = anchors[segIdx][0], tStart = anchors[segIdx][1], wEnd = anchors[segIdx + 1][0], tEnd = anchors[segIdx + 1][1];
    var frac = Math.max(0, Math.min(0.999999, (sec - tStart) / Math.max(0.001, tEnd - tStart)));
    if (wEnd <= wStart + 1) return Math.max(0, Math.min(wordCount - 1, wStart));
    var totalWeight = 0, weights = [];
    for (var wi = wStart; wi < wEnd; wi++) {
      var len = String(words[wi] || '').replace(/[^a-z]/gi, '').length;
      var wt = 2.2 + Math.min(10, Math.max(1, len)) * 0.6;
      weights.push(wt); totalWeight += wt;
    }
    var targetW = frac * totalWeight, acc = 0;
    for (var k = 0; k < weights.length; k++) {
      acc += weights[k];
      if (targetW < acc) return Math.max(0, Math.min(wordCount - 1, wStart + k));
    }
    return Math.max(0, Math.min(wordCount - 1, wEnd - 1));
  }

  function buildSoundStoryStepper(doc, opts) {
    var o = opts || {};
    var labels = (Array.isArray(o.labels) && o.labels.length === 5) ? o.labels : P12_STUDIO_COPY.soundStepper.steps;
    var nav = htmlEl(doc, 'nav', 'st-book-stepper st-sound-stepper');
    nav.setAttribute('data-st-sound-stepper', '1');
    nav.setAttribute('role', 'navigation');
    nav.setAttribute('aria-label', o.navLabel || P12_STUDIO_COPY.soundStepper.navLabel);
    var currentStep = Math.max(0, Math.min(4, Math.floor(Number(o.currentStep) || 0)));
    var maxUnlocked = Math.max(currentStep, Math.min(4, Math.floor(Number(o.maxUnlocked) || currentStep)));
    var completedSet = Object.create(null);
    function applyDone(arr) {
      completedSet = Object.create(null);
      if (Array.isArray(arr)) arr.forEach(function (idx) { if (typeof idx === 'number' && idx >= 0 && idx <= 4) completedSet[Math.floor(idx)] = true; });
    }
    applyDone(o.completedSteps);
    var buttons = [];
    function syncButtons() {
      buttons.forEach(function (btn, idx) {
        var isCur = idx === currentStep, isDone = !!completedSet[idx], isLocked = idx > maxUnlocked;
        btn.disabled = isLocked;
        if (isLocked) { btn.setAttribute('aria-disabled', 'true'); btn.setAttribute('data-st-step-locked', '1'); }
        else { btn.removeAttribute('aria-disabled'); btn.removeAttribute('data-st-step-locked'); }
        if (isCur) { btn.setAttribute('aria-current', 'step'); btn.setAttribute('data-st-step-current', '1'); }
        else { btn.removeAttribute('aria-current'); btn.removeAttribute('data-st-step-current'); }
        if (isDone) btn.setAttribute('data-st-step-done', '1');
        else btn.removeAttribute('data-st-step-done');
        var badge = btn.firstChild;
        if (badge) badge.textContent = isDone ? '\u2713' : String(idx + 1);
        var ariaTpl = isCur ? P12_STUDIO_COPY.soundStepper.stepCurrentAria : (isDone ? P12_STUDIO_COPY.soundStepper.stepDoneAria : (isLocked ? P12_STUDIO_COPY.soundStepper.stepLockedAria : '{label}'));
        btn.setAttribute('aria-label', 'Step ' + (idx + 1) + ' of 5: ' + ariaTpl.replace('{label}', labels[idx]));
      });
    }
    for (var i = 0; i < 5; i++) {
      (function (idx) {
        var btn = htmlEl(doc, 'button', 'st-mini-pill st-book-step-btn');
        btn.type = 'button';
        btn.setAttribute('data-st-sound-step', String(idx));
        var badge = htmlEl(doc, 'span', 'st-step-badge', String(idx + 1));
        badge.setAttribute('aria-hidden', 'true');
        btn.appendChild(badge);
        btn.appendChild(doc.createTextNode(' '));
        btn.appendChild(htmlEl(doc, 'span', 'st-step-lbl', labels[idx]));
        btn.addEventListener('click', function () {
          if (btn.disabled || idx > maxUnlocked) return;
          currentStep = idx;
          syncButtons();
          if (typeof o.onJump === 'function') o.onJump(idx, labels[idx]);
          else if (typeof o.announce === 'function') o.announce('Moved to ' + labels[idx] + '.');
        });
        buttons.push(btn);
        nav.appendChild(btn);
      })(i);
    }
    if (typeof o.wireRovingArrowKeys === 'function') o.wireRovingArrowKeys(nav, '.st-book-step-btn');
    function update(state) {
      var s = state || {};
      if (typeof s.currentStep === 'number') currentStep = Math.max(0, Math.min(4, Math.floor(s.currentStep)));
      if (typeof s.maxUnlocked === 'number') maxUnlocked = Math.max(currentStep, Math.min(4, Math.floor(s.maxUnlocked)));
      else if (currentStep > maxUnlocked) maxUnlocked = currentStep;
      if (Array.isArray(s.completedSteps)) applyDone(s.completedSteps);
      syncButtons();
    }
    syncButtons();
    return { el: nav, buttons: buttons, update: update, getCurrent: function () { return currentStep; }, getMaxUnlocked: function () { return maxUnlocked; } };
  }

  function buildShortcutsKeyIconSvg(doc, helpers) {
    if (!doc) return null;
    var svg = p11MakeSvgEl(doc, 'svg', {
      viewBox: '0 0 20 20', width: '20', height: '20', class: 'st-keys-icon', 'aria-hidden': 'true', focusable: 'false'
    }, helpers);
    p11AppendEl(doc, svg, 'rect', { x: 2, y: 3, width: 16, height: 14, rx: 3.2, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.7 }, helpers);
    p11AppendEl(doc, svg, 'path', { d: 'M4.5 14.5H15.5', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.2, 'stroke-linecap': 'round', opacity: 0.55 }, helpers);
    p11AppendEl(doc, svg, 'path', { d: 'M8.2 7.5C8.2 6.3 9.0 5.6 10.1 5.6C11.2 5.6 12.0 6.3 12.0 7.3C12.0 8.2 11.3 8.7 10.5 9.1C10.1 9.3 10.0 9.6 10.0 10.2', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.65, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, helpers);
    p11AppendEl(doc, svg, 'circle', { cx: 10.0, cy: 12.3, r: 1.0, fill: 'currentColor' }, helpers);
    return svg;
  }

  function buildShortcutsGuideContent(doc, copyData) {
    var sections = (copyData && Array.isArray(copyData.sections) && copyData.sections.length)
      ? copyData.sections : P12_STUDIO_COPY.shortcutsGuide.sections;
    var grid = htmlEl(doc, 'div', 'st-shortcuts-grid');
    grid.setAttribute('data-st-shortcuts-guide', '1');
    sections.forEach(function (sec) {
      var card = htmlEl(doc, 'section', 'st-shortcuts-card');
      card.setAttribute('data-st-shortcuts-section', cleanStr(sec.id || 'group', 24));
      card.appendChild(htmlEl(doc, 'h3', 'st-shortcuts-heading', cleanStr(sec.title || 'Shortcuts', 60)));
      var dl = htmlEl(doc, 'dl', 'st-shortcuts-list');
      (Array.isArray(sec.items) ? sec.items : []).forEach(function (item) {
        var row = htmlEl(doc, 'div', 'st-shortcuts-row');
        var dt = htmlEl(doc, 'dt', 'st-shortcuts-key-cell');
        dt.appendChild(htmlEl(doc, 'kbd', 'st-kbd', cleanStr(item.keys, 20)));
        row.appendChild(dt);
        row.appendChild(htmlEl(doc, 'dd', 'st-shortcuts-desc', cleanStr(item.label, 120)));
        dl.appendChild(row);
      });
      card.appendChild(dl);
      grid.appendChild(card);
    });
    return grid;
  }

  var P12_PACK_SHARED_CSS =
    '@page{size:letter;margin:0.42in;}*{box-sizing:border-box;}' +
    'body{font-family:Georgia,"Palatino Linotype",serif;color:#1e2f28;background:#fbf7ed;max-width:790px;margin:0 auto;padding:18px;line-height:1.4;}' +
    '.sheet{background:#fffdf9;border:2px solid #594633;border-radius:12px;padding:16px 18px;margin-bottom:18px;}' +
    '.pack-page,.pack-key{page-break-before:always;break-before:page;}' +
    '.cover-head,.sheet-head{border-bottom:2px solid #d9cab0;padding-bottom:8px;margin-bottom:10px;}' +
    '.head-top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:8px;}' +
    'h1{margin:6px 0 4px;font-size:1.6rem;color:#14493d;}h2{margin:0;font-size:1.3rem;color:#14493d;}' +
    'h3{margin:8px 0 4px;font-size:0.96rem;color:#14493d;font-family:system-ui,-apple-system,sans-serif;}' +
    '.cover-sub,.page-sub,.key-note{margin:4px 0 6px;font-family:system-ui,-apple-system,sans-serif;font-size:0.86rem;color:#3d2f22;}' +
    '.badges{display:flex;flex-wrap:wrap;gap:6px;font-family:system-ui,-apple-system,sans-serif;}' +
    '.band-badge{font-size:0.78rem;font-weight:700;padding:2px 10px;border-radius:999px;background:#146153;color:#fffdf6;}' +
    '.scene-badge{font-size:0.76rem;font-weight:600;padding:2px 9px;border-radius:999px;background:#f2ead8;color:#3d2f22;border:1px solid #b39c7a;}' +
    PRINTABLE_BILINGUAL_CSS +
    '.student-fields{margin:8px 0 0;font-family:system-ui,-apple-system,sans-serif;font-size:0.86rem;color:#3d2f22;}' +
    '.toc-list{list-style:none;margin:6px 0 0;padding:0;font-family:system-ui,-apple-system,sans-serif;}' +
    '.toc-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:7px 8px;border-bottom:1px dotted #d9cab0;font-size:0.9rem;}' +
    '.toc-chk{font-size:1.05rem;color:#146153;}.toc-main{flex:1 1 220px;}.toc-sub{font-size:0.76rem;color:#5a4636;margin-left:5px;}' +
    '.toc-stars{font-size:0.92rem;color:#8c5c19;letter-spacing:0.12em;}.toc-pg{font-size:0.78rem;font-weight:700;color:#4a3c2e;}' +
    '.book-pages-grid{display:grid;grid-template-columns:1fr;gap:8px;}' +
    '.book-card{border:1.5px solid #cbbba0;border-radius:9px;padding:8px 10px;background:#fffefb;break-inside:avoid;}' +
    '.book-card-grid{display:grid;grid-template-columns:165px 1fr;gap:10px;align-items:start;}' +
    '.book-art svg{display:block;width:100%;height:auto;border:1px solid #9c886c;border-radius:7px;}' +
    '.book-art svg *,.scene-box svg *{animation:none !important;transition:none !important;}' +
    '.book-lines{list-style:none;margin:0 0 5px;padding:0;font-size:0.9rem;}.book-line{display:flex;gap:6px;padding:1px 0;}' +
    '.line-num{flex:0 0 1.2rem;height:1.2rem;line-height:1.2rem;text-align:center;border-radius:999px;background:#f3ebda;color:#3d2f22;font-family:system-ui,-apple-system,sans-serif;font-size:0.72rem;font-weight:700;border:1px solid #bfa988;}' +
    '.page-check{margin:4px 0 0;font-family:system-ui,-apple-system,sans-serif;font-size:0.8rem;color:#2b2118;}' +
    '.compare-strip{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px;margin:8px 0;break-inside:avoid;}' +
    '.scene-box{margin:0;text-align:center;border:1.5px solid #cbbba0;border-radius:8px;padding:5px;background:#fffefb;}' +
    '.scene-box svg{display:block;width:100%;max-width:210px;height:auto;margin:0 auto 3px;border-radius:6px;}' +
    '.scene-box figcaption{font-family:system-ui,-apple-system,sans-serif;font-size:0.78rem;}.arrow-col{text-align:center;color:#146153;font-weight:700;font-size:1.2rem;}' +
    '.two-col{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:6px 0;}' +
    '.mini-card{border:1.5px solid #cbbba0;border-radius:8px;padding:8px 9px;background:#fffefb;break-inside:avoid;font-size:0.86rem;}' +
    '.swap-pill{display:inline-block;padding:1px 7px;border-radius:5px;background:#faf2dc;border:1px solid #c9ad78;color:#3d2b10;font-family:system-ui,-apple-system,sans-serif;font-size:0.76rem;font-weight:700;}' +
    '.retell-box{margin-top:8px;padding:8px 10px;border:1.5px solid #96bbb0;border-radius:8px;background:#f4faf7;font-family:system-ui,-apple-system,sans-serif;font-size:0.82rem;break-inside:avoid;}' +
    '.key-grid{display:grid;grid-template-columns:1fr;gap:8px;font-family:system-ui,-apple-system,sans-serif;}' +
    '.key-card{border:1px solid #cbbba0;border-radius:8px;padding:8px 10px;background:#fffefb;break-inside:avoid;}' +
    '.key-list{margin:3px 0 0;padding-left:18px;font-size:0.78rem;}.key-list li{margin-bottom:2px;}' +
    '.foot{margin:10px 0 0;font-family:system-ui,-apple-system,sans-serif;font-size:0.72rem;color:#5a4636;}' +
    '@media screen and (max-width:600px){.book-card-grid,.two-col,.compare-strip{grid-template-columns:1fr;}}' +
    '@media print{body{background:#fff;padding:0;max-width:none;}.sheet{border-width:1.5px;margin-bottom:0;padding:10px 12px;}}' +
    '@media (forced-colors:active){.sheet,.book-card,.mini-card,.scene-box,.bilingual-bar,.retell-box,.key-card{border-color:CanvasText;}}';

  function buildPrintableBookPackHtml(bookIds, optDoc, opts) {
    var o = opts || {};
    var defaultIds = VILLAGE_VISITORS.map(function (v) { return v.id; });
    var ids = (Array.isArray(bookIds) && bookIds.length ? bookIds : defaultIds).filter(function (id) {
      return typeof id === 'string' && !PROTO_BLOCK[id] && Array.isArray(TRAIL_BOOKS[id]) && TRAIL_BOOKS[id].length > 0;
    });
    if (!ids.length) return '';
    var renderDoc = optDoc || (root && root.document) || null;
    var companion = cleanStr(o.companion || 'pip', 24) || 'pip';
    var packTitle = cleanStr(o.packTitle || P12_STUDIO_COPY.shelfPacks.books.coverTitle, 80);
    var coverSub = cleanStr(o.coverSubtitle || P12_STUDIO_COPY.shelfPacks.books.coverSubtitle, 180);
    var bilingualHtml = buildPrintableBilingualHtml(o.homeLang, o.homePack, escHtml);

    function visitorNameOf(vid) {
      var found = VILLAGE_VISITORS.filter(function (v) { return v.id === vid; })[0];
      return found ? cleanStr(found.name, 60) : vid;
    }
    var tocRows = [], bookPages = [], keyCards = [];
    ids.forEach(function (vid, bi) {
      var vName = visitorNameOf(vid);
      var runObj = { visitor: { id: vid, name: vName }, seed: 'book-pack-' + vid, route: ['brook', 'crates', 'lantern'] };
      var ts = trailStory(runObj);
      var title = cleanStr((ts && ts.title) || ('Story of ' + vName), 80);
      var pages = TRAIL_BOOKS[vid];
      tocRows.push(
        '<li class="toc-row" data-st-book-pack-toc-item="' + escHtml(vid) + '">' +
          '<span class="toc-chk" aria-hidden="true">&#9744;</span>' +
          '<span class="toc-main"><strong>' + (bi + 1) + '. ' + escHtml(title) + '</strong><span class="toc-sub">' + escHtml(vName) + '</span></span>' +
          '<span class="toc-stars" aria-label="Smooth reading stars">&#9734; &#9734; &#9734;</span>' +
          '<span class="toc-pg">Page ' + (bi + 2) + '</span>' +
        '</li>'
      );
      var cardsHtml = pages.map(function (pg, pi) {
        var svgMarkup = '';
        if (renderDoc && typeof buildBookScene === 'function') {
          var node = buildBookScene(renderDoc, runObj, pi, companion, false);
          if (node) svgMarkup = sanitizeSvgMarkup(serializeSvgNode(node));
        }
        var linesHtml = (Array.isArray(pg.lines) ? pg.lines : []).map(function (ln, li) {
          return '<li class="book-line"><span class="line-num">' + (li + 1) + '</span><span>' + escHtml(cleanStr(ln, 220)) + '</span></li>';
        }).join('');
        return '<article class="book-card"><div class="book-card-grid">' +
          (svgMarkup ? ('<div class="book-art" data-st-book-pack-art="' + escHtml(vid) + '-' + pi + '">' + svgMarkup + '</div>') : '<div></div>') +
          '<div><h3>Page ' + (pi + 1) + ': ' + escHtml(cleanStr(pg.name, 60)) + '</h3>' +
          '<ol class="book-lines">' + linesHtml + '</ol>' +
          '<p class="page-check"><strong>Check:</strong> ' + escHtml(cleanStr(pg.ask, 200)) + ' &nbsp; <em>Line #: ____</em></p></div>' +
          '</div></article>';
      }).join('');
      bookPages.push(
        '<section class="sheet pack-page" data-st-book-pack-page="' + bi + '" data-st-book-id="' + escHtml(vid) + '">' +
          '<header class="sheet-head"><div class="head-top"><h2>' + (bi + 1) + '. ' + escHtml(title) + '</h2>' +
          '<div class="badges"><span class="band-badge">' + escHtml(vName) + '</span><span class="scene-badge">Book ' + (bi + 1) + ' of ' + ids.length + '</span></div></div></header>' +
          '<div class="book-pages-grid">' + cardsHtml + '</div>' +
          '<div class="retell-box"><strong>Partner Retell:</strong> Tell what happened first, next, and last in ' + escHtml(title) + '.</div>' +
        '</section>'
      );
      var keyItems = pages.map(function (pg, pi) {
        var ans = (typeof pg.answer === 'number' && isFinite(pg.answer)) ? (Math.floor(pg.answer) + 1) : 1;
        return '<li><strong>Page ' + (pi + 1) + ':</strong> Line ' + ans + ' \u2014 ' + escHtml(cleanStr(pg.why, 200)) + '</li>';
      }).join('');
      keyCards.push('<article class="key-card"><h3>' + (bi + 1) + '. ' + escHtml(title) + ' (' + escHtml(vName) + ')</h3><ul class="key-list">' + keyItems + '</ul></article>');
    });
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<meta http-equiv="Content-Security-Policy" content="' + STRICT_PRINT_CSP + '">' +
      '<meta name="referrer" content="no-referrer">' +
      '<title>' + escHtml(packTitle) + '</title><style>' + P12_PACK_SHARED_CSS + '</style></head><body>' +
      '<main data-st-printable-book-pack="1" data-st-book-pack-count="' + ids.length + '">' +
        '<section class="sheet" data-st-book-pack-cover="1">' +
          '<header class="cover-head"><div class="badges"><span class="band-badge">' + ids.length + ' Village Storybooks</span><span class="scene-badge">Classroom Reading Pack</span></div>' +
          '<h1>' + escHtml(packTitle) + '</h1><p class="cover-sub">' + escHtml(coverSub) + '</p>' + bilingualHtml +
          '<p class="student-fields">Name: ________________________ &nbsp;&nbsp; Date: ______________</p></header>' +
          '<div data-st-book-pack-toc="1"><h3>' + escHtml(P12_STUDIO_COPY.shelfPacks.books.tocHeading) + ' (' + ids.length + ')</h3><ol class="toc-list">' + tocRows.join('') + '</ol></div>' +
          '<p class="foot">' + escHtml(P12_STUDIO_COPY.shelfPacks.books.footerNote) + '</p>' +
        '</section>' +
        bookPages.join('') +
        '<section class="sheet pack-key" data-st-book-pack-key="1">' +
          '<header class="sheet-head"><h2>' + escHtml(P12_STUDIO_COPY.shelfPacks.books.teacherKeyTitle) + '</h2>' +
          '<p class="key-note">' + escHtml(P12_STUDIO_COPY.shelfPacks.books.teacherKeyNote) + '</p></header>' +
          '<div class="key-grid">' + keyCards.join('') + '</div>' +
          '<p class="foot">' + escHtml(P12_STUDIO_COPY.shelfPacks.books.footerNote) + '</p>' +
        '</section>' +
      '</main></body></html>';
  }

  function buildPrintableSoundPackHtml(soundIds, optDoc, opts) {
    var o = opts || {};
    var defaultIds = Object.keys(SOUND_STORIES);
    var ids = (Array.isArray(soundIds) && soundIds.length ? soundIds : defaultIds).filter(function (id) {
      return typeof id === 'string' && !PROTO_BLOCK[id] && SOUND_STORIES[id] && Array.isArray(SOUND_STORIES[id].pages);
    });
    if (!ids.length) return '';
    var renderDoc = optDoc || (root && root.document) || null;
    var packTitle = cleanStr(o.packTitle || P12_STUDIO_COPY.shelfPacks.sounds.coverTitle, 80);
    var coverSub = cleanStr(o.coverSubtitle || P12_STUDIO_COPY.shelfPacks.sounds.coverSubtitle, 180);
    var bilingualHtml = buildPrintableBilingualHtml(o.homeLang, o.homePack, escHtml);
    var arrowSvg = renderDoc ? sanitizeSvgMarkup(serializeSvgNode(buildSoundSwapArrowSvg(renderDoc))) : '';
    function resolvePairP12(pairStr) {
      var res = null;
      try { res = storyChallenge(pairStr); } catch (_) { res = null; }
      if (res && typeof res.from === 'string' && typeof res.to === 'string') return res;
      var parts = cleanStr(pairStr, 80).split(/\s+/).filter(Boolean);
      return { from: parts[0] || '', to: parts[1] || '' };
    }
    var tocRows = [], soundPages = [], keyCards = [];
    ids.forEach(function (sid, si) {
      var story = SOUND_STORIES[sid], title = cleanStr(story.title, 80), skill = cleanStr(story.skill, 50);
      var p0Ch = resolvePairP12(story.pages[0].pair);
      tocRows.push(
        '<li class="toc-row" data-st-sound-pack-toc-item="' + escHtml(sid) + '">' +
          '<span class="toc-chk" aria-hidden="true">&#9744;</span>' +
          '<span class="toc-main"><strong>' + (si + 1) + '. ' + escHtml(title) + '</strong><span class="toc-sub">' + escHtml(skill) + '</span></span>' +
          '<span class="toc-stars" aria-label="Smooth reading stars">&#9734; &#9734; &#9734;</span>' +
          '<span class="toc-pg">Page ' + (si + 2) + '</span>' +
        '</li>'
      );
      var beforeSvg = '', afterSvg = '';
      if (renderDoc && typeof buildSoundScene === 'function') {
        var bNode = buildSoundScene(renderDoc, sid, 0, 0, false);
        var aNode = buildSoundScene(renderDoc, sid, 0, 0, true);
        if (bNode) beforeSvg = sanitizeSvgMarkup(serializeSvgNode(bNode));
        if (aNode) afterSvg = sanitizeSvgMarkup(serializeSvgNode(aNode));
      }
      var compareHtml = (beforeSvg || afterSvg)
        ? ('<div class="compare-strip">' +
           '<figure class="scene-box" data-st-sound-pack-before="' + escHtml(sid) + '">' + beforeSvg + '<figcaption><strong>Before:</strong> ' + escHtml(p0Ch.from) + '</figcaption></figure>' +
           '<div class="arrow-col" aria-hidden="true">' + (arrowSvg || '\u2192') + '</div>' +
           '<figure class="scene-box" data-st-sound-pack-after="' + escHtml(sid) + '">' + afterSvg + '<figcaption><strong>After:</strong> ' + escHtml(p0Ch.to) + '</figcaption></figure>' +
           '</div>')
        : '';
      var swapsList = [];
      var pgCards = story.pages.map(function (pg, pi) {
        var ch = resolvePairP12(pg.pair);
        swapsList.push('P' + (pi + 1) + ': ' + ch.from + ' \u2192 ' + ch.to);
        return '<div class="mini-card"><div><strong>Page ' + (pi + 1) + '</strong> <span class="swap-pill">' + escHtml(ch.from + ' \u2192 ' + ch.to) + '</span></div>' +
          '<p>' + escHtml(cleanStr(pg.start, 220)) + ' <em>' + escHtml(cleanStr(pg.need, 160)) + '</em> ' + escHtml(cleanStr(pg.end, 220)) + '</p></div>';
      }).join('');
      var endCards = (Array.isArray(story.endings) ? story.endings : []).map(function (endObj, ei) {
        var ch = resolvePairP12(endObj.pair);
        var lbl = cleanStr(endObj.label, 50) || ('Ending ' + (ei + 1));
        swapsList.push(lbl + ': ' + ch.from + ' \u2192 ' + ch.to);
        return '<div class="mini-card"><div>&#9744; <strong>' + escHtml(lbl) + '</strong> <span class="swap-pill">' + escHtml(ch.from + ' \u2192 ' + ch.to) + '</span></div>' +
          '<p>' + escHtml(cleanStr(endObj.start, 200)) + ' ' + escHtml(cleanStr(endObj.end, 220)) + '</p></div>';
      }).join('');
      soundPages.push(
        '<section class="sheet pack-page" data-st-sound-pack-page="' + si + '" data-st-sound-id="' + escHtml(sid) + '">' +
          '<header class="sheet-head"><div class="head-top"><h2>' + (si + 1) + '. ' + escHtml(title) + '</h2>' +
          '<div class="badges"><span class="band-badge">' + escHtml(skill) + '</span><span class="scene-badge">Story ' + (si + 1) + ' of ' + ids.length + '</span></div></div>' +
          '<p class="page-sub">' + escHtml(cleanStr(story.lesson, 200)) + '</p></header>' +
          compareHtml +
          '<div class="two-col">' + pgCards + '</div>' +
          '<h3>Choose an Ending: ' + escHtml(cleanStr(story.choice, 160)) + '</h3><div class="two-col">' + endCards + '</div>' +
          '<div class="retell-box"><strong>Check:</strong> ' + escHtml(cleanStr(story.ask, 180)) + '<br><strong>Partner Retell:</strong> ' + escHtml(cleanStr(story.retell, 220)) + '</div>' +
        '</section>'
      );
      var ans0 = (Array.isArray(story.answers) && story.answers[0]) ? cleanStr(story.answers[0], 160) : '';
      keyCards.push(
        '<article class="key-card"><h3>' + (si + 1) + '. ' + escHtml(title) + ' (' + escHtml(skill) + ')</h3><ul class="key-list">' +
        '<li><strong>Sound swaps:</strong> ' + escHtml(swapsList.join(' | ')) + '</li>' +
        '<li><strong>Answer:</strong> ' + escHtml(ans0) + (story.why ? (' \u2014 ' + escHtml(cleanStr(story.why, 200))) : '') + '</li>' +
        '</ul></article>'
      );
    });
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<meta http-equiv="Content-Security-Policy" content="' + STRICT_PRINT_CSP + '">' +
      '<meta name="referrer" content="no-referrer">' +
      '<title>' + escHtml(packTitle) + '</title><style>' + P12_PACK_SHARED_CSS + '</style></head><body>' +
      '<main data-st-printable-sound-pack="1" data-st-sound-pack-count="' + ids.length + '">' +
        '<section class="sheet" data-st-sound-pack-cover="1">' +
          '<header class="cover-head"><div class="badges"><span class="band-badge">' + ids.length + ' Sound Stories</span><span class="scene-badge">Phonics Classroom Pack</span></div>' +
          '<h1>' + escHtml(packTitle) + '</h1><p class="cover-sub">' + escHtml(coverSub) + '</p>' + bilingualHtml +
          '<p class="student-fields">Name: ________________________ &nbsp;&nbsp; Date: ______________</p></header>' +
          '<div data-st-sound-pack-toc="1"><h3>' + escHtml(P12_STUDIO_COPY.shelfPacks.sounds.tocHeading) + ' (' + ids.length + ')</h3><ol class="toc-list">' + tocRows.join('') + '</ol></div>' +
          '<p class="foot">' + escHtml(P12_STUDIO_COPY.shelfPacks.sounds.footerNote) + '</p>' +
        '</section>' +
        soundPages.join('') +
        '<section class="sheet pack-key" data-st-sound-pack-key="1">' +
          '<header class="sheet-head"><h2>' + escHtml(P12_STUDIO_COPY.shelfPacks.sounds.teacherKeyTitle) + '</h2>' +
          '<p class="key-note">' + escHtml(P12_STUDIO_COPY.shelfPacks.sounds.teacherKeyNote) + '</p></header>' +
          '<div class="key-grid">' + keyCards.join('') + '</div>' +
          '<p class="foot">' + escHtml(P12_STUDIO_COPY.shelfPacks.sounds.footerNote) + '</p>' +
        '</section>' +
      '</main></body></html>';
  }

  function buildPrintableAnthologyHtml(tasksOrBundleId, optDoc, opts) {
    var o = opts || {};
    var bundleKey = typeof tasksOrBundleId === 'string' ? cleanStr(tasksOrBundleId, 32) : cleanStr(o.bundleId || '', 32);
    var rawList = [];
    if (typeof tasksOrBundleId === 'string') {
      var ids = listeningIds(tasksOrBundleId, o.customPassage, o.customPassages);
      rawList = ids.map(function (lid) { return listeningTask(lid, o.customPassage, o.customPassages); }).filter(Boolean);
    } else if (Array.isArray(tasksOrBundleId)) {
      rawList = tasksOrBundleId.map(function (item) {
        if (typeof item === 'string') return listeningTask(item, o.customPassage, o.customPassages);
        if (item && typeof item === 'object' && !item.data && typeof item.text === 'string' && typeof item.title === 'string') {
          return buildCustomPassageTask(item);
        }
        return item;
      }).filter(Boolean);
    }
    var list = rawList.filter(function (t) {
      return t && t.data && (t.kind === 'read' || Array.isArray(t.data.sentences) || Array.isArray(t.data.questions));
    }).slice(0, MAX_ANTHOLOGY_PASSAGES);
    if (!list.length) return '';

    var renderDoc = optDoc || (root && root.document) || null;
    var customCount = list.filter(function (t) { return !!(t.data && t.data.isCustom) || isCustomReadId(t.id); }).length;
    var packTitle = cleanStr(o.packTitle || (bundleKey ? getAnthologyPackTitle(bundleKey, customCount) : 'Classroom Reading Pack'), 80);
    var packet = readingPacketPlan(bundleKey, !!o.simpleWording);
    var teacherOnly = o.audience === 'teacher', studentOnly = o.audience === 'student';
    if (packet && (list.length !== packet.readings.length || list.some(function (task, i) {
      return task.id !== packet.readings[i].id;
    }))) return '';
    // BEGIN teacher exports
    function modelConnection(plan) {
      var order = readingPacketIds(plan.key);
      function cite(id, lines) {
        return ' (reading ' + (order.indexOf(id) + 1) + ', ' + lines.replace('sentence', readingUnit(id)) + '). ';
      }
      if (plan.pairKey) {
        var examples = {
          'read-set-1-11': [6, 4, 'One frog glides under a leaf and the other falls asleep on the grass. Both trips end in a quiet spot.'],
          'read-set-2-5': [3, 4, 'A bee dances to share directions. A second firefly answers a flash with light of its own.'],
          'read-set-2-36': [1, 4, 'The bee carries pollen on her legs. The moth gets it on its wings while sipping nectar.'],
          'read-set-3-37': [4, 3, 'Boulders in ice and grains in a river both scrape away solid rock as they move.'],
          'read-set-4-39': [2, 5, 'The seed needs water to grow. Rain barrels catch water so the neighbors can keep their plants growing.'],
          'read-set-6-7': [3, 6, 'A crab can hide in the tide pool. A beaver pond offers other animals food and shelter.'],
          'read-set-8-43': [6, 5, 'Mountain creeks carry water back to a lake. The park lets water seep into a basin under the path.'],
          'read-set-9-28': [4, 1, 'The owl listens for a rustle. The keeper watches the whole field. Both gather information before moving.'],
          'read-set-10-32': [3, 5, 'The hen lets the bug hop away. The friends give a lost pouch back to its owner.'],
          'read-set-12-34': [4, 5, 'Kate and Dave smile over cake. The children who bake together clap and thank one another.'],
          'read-set-13-14': [3, 2, 'A team in yellow waves from a boat in the bay. In the storm, a horn warns boats near the lighthouse.'],
          'read-set-15-35': [4, 4, 'Maya draws Saturn on one trip and water droplets on the other. Her sketches could remind her of a sky and a waterfall.'],
          'read-set-16-38': [3, 4, 'One crew makes solid steps across a brook. The bridge team uses cables so the deck can move in the wind.'],
          'read-set-17-39': [3, 5, 'Students track rainfall on the block. The garden team catches rain in barrels. Both help plants get water.'],
          'read-set-18-40': [3, 8, 'A sloping fishway helps fish get past an obstacle. Milkweed and wildflowers give butterflies places to stop and feed.'],
          'read-set-19-44': [2, 4, 'Tree rings can show when water was scarce. Fungi help roots collect water from tiny spaces in the soil.'],
          'read-set-20-41': [2, 5, 'Pressure sensors help compare waves near a reef. Underwater listening devices measure noise near ships.'],
          'read-set-21-22': [4, 4, 'Sam and the cat sit in the sun. Pip and Ben dance a jig. One ending is quiet and one is lively.'],
          'read-set-23-42': [1, 4, 'A person on the dock can spot the ship shop. At sea, a navigator can compare two times to work out longitude.'],
          'read-set-24-45': [3, 3, 'Soft materials cut down on echoes that blur sounds. A ramp removes a drop that can block a wheelchair.'],
          'read-set-25-26': [2, 2, 'More families renewed cards after fines ended. A park people can reach on foot or by bike may attract more visitors.'],
          'read-set-27-31': [2, 5, 'The friends sort vegetables on the farm. The truck crew shares the work of cooking and taking orders.'],
          'read-set-29-33': [4, 4, 'A player getting stuck suggests a problem to fix. The audience cheering suggests a part of the show that worked well.'],
          'read-set-28-30': [6, 2, 'The keeper learns from each game. The runner gradually adds time to each jog. Both use repeated practice.']
        };
        var pair = readingPacketIds(plan.pairKey), example = examples[plan.pairKey];
        if (example) return example[2] + ' See reading ' + (order.indexOf(pair[0]) + 1) + ', ' + readingUnit(pair[0]) + ' ' + example[0] +
          ' and reading ' + (order.indexOf(pair[1]) + 1) + ', ' + readingUnit(pair[1]) + ' ' + example[1] + '.';
      }
      if (plan.starterKey === 'read-set-10-1-11') {
        return 'The hen runs back to her hut' + cite('read10', 'sentence 4') + 'The frog glides under a leaf' +
          cite('read1', 'sentence 6') + 'Both head for shelter, but one runs and one swims.';
      }
      if (plan.starterKey === 'read-set-26-39-38') {
        return 'Steel bars strengthen the skate park' + cite('read26', 'sentence 4') + 'Cables let the bridge bend a little' +
          cite('read38', 'sentence 4') + 'The builders use steel in different ways to keep people safe.';
      }
      if (plan.starterKey === 'read-set-24-43-45') {
        return 'A quieter room helps readers concentrate' + cite('read24', 'sentences 3–4') + 'Sidewalk ramps let more people cross streets' +
          cite('read45', 'sentences 2–6') + 'A small change can remove a barrier for many people.';
      }
      if (plan.starterKey === 'read-set-5-36-9') {
        return 'Fireflies use light to find one another' + cite('read5', 'sentence 6') + 'An owl listens for movement and flies quietly' +
          cite('read9', 'sentences 3–4') + 'In the dark, one animal sends a signal and the other listens for one.';
      }
      return '';
    }
    function packetGuide(plan) {
      var multi = list.length > 1;
      var connection = modelConnection(plan);
      function pageTitle(label, title, tag) {
        return '<header><div class="eyebrow"><span>Story Trail · Teacher guide' + (o.simpleWording ? ' · Simpler wording' : '') + '</span><span>' + escHtml(label) + '</span></div>' +
          '<' + tag + '>' + escHtml(title) + '</' + tag + '></header>';
      }
      function overview() {
        if (!multi) return '';
        var rows = list.map(function (task, idx) {
          var skills = [];
          (task.data.coaching || []).forEach(function (cue) {
            var name = READING_SKILLS[cue[0]];
            if (name && skills.indexOf(name) < 0) skills.push(name);
          });
          return '<tr><th scope="row">' + (idx + 1) + '. ' + escHtml(task.title) +
            '<small>' + plan.readings[idx].words + ' words</small></th><td>' + escHtml(skills.join(' · ')) + '</td>' +
            '<td>' + escHtml(readingWordList(task.data, o.simpleWording).join(', ')) + '</td></tr>';
        }).join('');
        return '<section class="sheet overview" data-st-guide-plan="1">' +
          pageTitle(list.length + ' readings · ' + plan.words + ' words', packTitle, 'h1') +
          '<p class="ask">' + escHtml(plan.prompt) + '</p>' +
          '<table><caption>Choose where to begin</caption><thead><tr><th scope="col">Reading</th><th scope="col">Question focus</th>' +
          '<th scope="col">Words to preview</th></tr></thead><tbody>' + rows + '</tbody></table>' +
          '<h2>Read together</h2>' +
          '<p><b>Before</b> · Choose one word to introduce. Use the opening question on the reading page. Invite a guess and come back to it after reading.</p>' +
          '<p><b>During</b> · Read or listen once. Model finding one clue. Ask “Which words helped you decide?” Wait for a response before offering the first cue.</p>' +
          '<p><b>After</b> · Choose two texts. Let readers point, sign, speak, draw or write. Accept a different connection when they show evidence from both readings.</p>' +
          (connection ? '<p class="model"><b>One possible connection</b> · ' + escHtml(connection) + '</p>' :
            '<p class="model"><b>Try this frame</b> · “In one reading I noticed ___. In the other I noticed ___. This makes me think ___.”</p>') +
          '<h2>Listen for the reasoning</h2><p>If the reader repeats a line, try “I think ___ because the text says ___.” ' +
          'If they explain the link, ask what another reader might notice. Note which support helped before choosing the next question.</p>' +
          '<p class="note">Keep this guide separate from student pages. A timer or a completion mark alone cannot show understanding.</p></section>';
      }
      function teachingPage(task, index) {
        var d = task.data, prompts = d.teacherPrompts || [], lines = o.simpleWording && SIMPLE_READ_SENTENCES[task.id] || passageSentencesOf(task);
        var unit = readingUnit(task.id) === 'line' ? 'Line' : 'Sentence';
        var length = 0;
        var cards = d.questions.map(function (q, qi) {
          var cue = d.coaching && d.coaching[qi], evidence = lines[q[0]] || '';
          var support = packetClue(d, qi, unit);
          var reason = support.answer !== evidence ? support.answer : '';
          length += [q[1], cue && cue[1], support.hint, evidence, support.other, reason].join(' ').length;
          return '<li><h3>Q' + (qi + 1) + ' · ' + escHtml(q[1]) + '</h3>' +
            (cue ? '<p><b>' + escHtml(READING_SKILLS[cue[0]]) + '</b> · ' + escHtml(cue[1]) + '</p>' : '') +
            (support.hint ? '<p><b>If needed</b> · ' + escHtml(support.hint) + '</p>' : '') +
            '<p class="quote"><b>' + unit + ' ' + (q[0] + 1) + '</b> · “' + escHtml(evidence) + '”' +
            (support.other ? ' <b>' + escHtml(support.other) + '</b>' : '') + '</p>' +
            (reason ? '<p><b>Answer</b> · ' + escHtml(reason) + '</p>' : '') + '</li>';
        }).join('');
        var idea = d.ideaModel;
        length += [d.packetRetell || d.retell, d.bigIdea, idea && idea[2], d.sourceNote, prompts.join(' ')].join(' ').length;
        var size = length > 1590 ? 'long' : (length < 1230 ? 'short' : 'regular');
        var label = (multi ? (index + 1) + ' of ' + list.length + ' · ' : '') + plan.readings[index].words +
          ' words · ' + READ_PASSAGE_META[task.id].bandLabel;
        return '<article class="sheet lesson ' + size + '" data-st-anthology-key-item="' + escHtml(task.id) + '">' +
          pageTitle(label, (multi ? (index + 1) + '. ' : '') + task.title, multi ? 'h2' : 'h1') +
          (prompts[0] ? '<p class="ask"><b>Before reading</b> · ' + escHtml(prompts[0]) + '</p>' : '') +
          (d.sourceNote ? '<p class="note">' + escHtml(d.sourceNote) + '</p>' : '') +
          (!multi ? '<p class="note">Preview ' + escHtml(readingWordList(d, o.simpleWording).join(', ')) + '. Try the first cue before giving more help.</p>' : '') +
          '<ol>' + cards + '</ol><section class="model"><p><b>Retell</b> · ' + escHtml(d.packetRetell || d.retell) + '</p>' +
          (d.bigIdea && idea ? '<p><b>Big idea</b> · ' + escHtml(d.bigIdea) + '</p>' +
            '<p><b>One possibility</b> · ' + unit + 's ' + idea[0] + ' and ' + idea[1] + ' · ' + escHtml(idea[2]) + '</p>' : '') + '</section>' +
          (prompts[1] ? '<p class="follow"><b>Try next</b> · ' + escHtml(prompts[1]) + '</p>' : '') +
          '<div class="record">Words the reader used or pointed to · Support that helped</div></article>';
      }
      return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
        '<meta http-equiv="Content-Security-Policy" content="' + STRICT_PRINT_CSP + '"><meta name="referrer" content="no-referrer">' +
        '<title>' + escHtml(packTitle) + ' · Teacher guide</title><style>' +
        '@page{margin:0.45in}*{box-sizing:border-box}body{margin:0 auto;padding:16px;max-width:820px;color:#233d38;background:#f8f6f0;' +
        'font:16px/1.45 system-ui,-apple-system,sans-serif;overflow-wrap:anywhere}.sheet{background:white;padding:24px;margin:0 0 22px;border:1px solid #cbc4af;border-top:5px solid #146153}' +
        'h1,h2,h3,p,ol{margin:0}header{padding-top:10px}h1,header h2{font:700 1.55em/1.15 Georgia,serif;margin:8px 0;color:#103e34}' +
        '.eyebrow{display:flex;flex-wrap:wrap;justify-content:space-between;gap:3px;font-size:.88em;color:#165846;font-weight:650}' +
        'p+p{margin-top:.32em}.ask{margin:.5em 0;padding:7px 10px;border-left:4px solid #b17320;background:#fbf5e8}' +
        'ol{list-style:none;padding:0}li{padding:.58em 0;border-bottom:1px solid #c7d2c9;break-inside:avoid}li:last-child{border:0}' +
        'h3{font-size:1.03em;color:#142b26;margin-bottom:.18em}.quote{color:#105846}.model{padding:9px 12px;background:#f2f8f4;border:1px solid #80a79d;break-inside:avoid}' +
        '.follow{margin:.64em 0}.record,.note,small{font-size:.88em;color:#50483a}.record{padding-bottom:2.3em;border-bottom:1px solid #71867b;break-inside:avoid}' +
        'table{width:100%;border-collapse:collapse;font-size:.94em;table-layout:fixed}caption,.overview h2{text-align:left;font-size:1.12em;font-weight:bold;color:#124e40;margin:.9em 0 .35em}' +
        'td,th{padding:.45em;text-align:left;vertical-align:top;border-bottom:1px solid #c7d2c9}thead{background:#e9f4ee}th:first-child{width:36%}small{display:block;font-weight:400}' +
        '.overview .note{margin-top:1em}.overview .model{margin-top:.6em}' +
        '@media print{body{padding:0;max-width:none;background:white;line-height:1.32;font-size:11pt}.sheet{padding:0;margin:0;border-width:4px 0 0}' +
        '.sheet+.sheet{break-before:page}.short{font-size:12pt}.long{font-size:10.5pt;line-height:1.27}.long li{padding:.42em 0}' +
        '.long p+p{margin-top:.18em}.long .record{padding-bottom:1.6em}.short .record{padding-bottom:3em}.short li{padding:.8em 0}}' +
        '</style></head><body><main data-st-printable-anthology="1" data-st-anthology-key="1" data-st-anthology-count="' + list.length + '">' +
        overview() + list.map(teachingPage).join('') + '</main></body></html>';
    }
    if (packet && teacherOnly) return packetGuide(packet);
    // END teacher exports
    var defaultBandSummary = (bundleKey && listeningBundleLabel(bundleKey, o.customPassage, o.customPassages))
      || (list.length + ' animated reading passage' + (list.length === 1 ? '' : 's'));
    var bandSummary = cleanStr(o.bandSummary || defaultBandSummary, 80);
    var coverSubtitle = cleanStr(o.coverSubtitle || P11_STUDIO_COPY.anthology.coverSubtitle, 180);
    if (packet) {
      bandSummary = list.length + (list.length === 1 ? ' reading' : ' readings') + ' · ' + packet.words + ' words';
      if (o.simpleWording) bandSummary += ' · Simpler wording';
      coverSubtitle = 'Read or listen. Mark a numbered line that helps you answer each question. Retell the reading in your own way.';
    }
    var bilingualHtml = buildPrintableBilingualHtml(o.homeLang, o.homePack, escHtml, packet);

    function getSceneMarkup(task, sentencesCount, sceneKey) {
      if (typeof o.renderSceneSvg === 'function') {
        var out = o.renderSceneSvg(renderDoc, task, Math.max(0, sentencesCount - 1));
        if (typeof out === 'string') return sanitizeSvgMarkup(out);
        if (out && out.nodeType === 1) return sanitizeSvgMarkup(serializeSvgNode(out));
      }
      if (renderDoc && typeof readingFrame === 'function') {
        var frame = readingFrame(renderDoc, task, packet ? coverLine(task.data.picture) : Math.max(0, sentencesCount - 1));
        if (frame && typeof frame.still === 'function') frame.still();
        if (frame && frame.svg) return sanitizeSvgMarkup(serializeSvgNode(frame.svg));
      }
      if (renderDoc && typeof buildReadingScene === 'function') {
        var node = buildReadingScene(renderDoc, sceneKey);
        if (node) return sanitizeSvgMarkup(serializeSvgNode(node));
      }
      return '';
    }

    var tocRows = [], pageSections = [], keyBlocks = [];
    var large = packet && studentOnly && o.largePrint === true;
    list.forEach(function (task, idx) {
      var data = task.data || {};
      var meta = (task.id && READ_PASSAGE_META[task.id]) ? READ_PASSAGE_META[task.id] : null;
      var title = cleanStr(data.title || task.title || ('Passage ' + (idx + 1)), 80);
      var bandLabel = cleanStr(data.bandLabel || (meta && meta.bandLabel) || (data.isCustom ? 'Teacher passage' : 'Read together'), 40);
      var sceneKey = data.picture || (meta && meta.picture) || 'pond';
      var sceneLabel = cleanStr((meta && meta.sceneLabel) || SCENE_LABELS[sceneKey] || 'Illustrated scene', 60);
      var useSimplePassage = !!(o.simpleWording && task.id && SIMPLE_READ_SENTENCES[task.id]);
      var sentences = useSimplePassage ? SIMPLE_READ_SENTENCES[task.id].slice() : passageSentencesOf(task);
      var questions = Array.isArray(data.questions) ? data.questions : [];
      var retellPrompt = cleanStr((packet && data.packetRetell) || data.retell || 'Retell this passage in your own words. Share one detail you pictured.', 240);
      var svgMarkup = teacherOnly ? '' : getSceneMarkup(task, sentences.length, sceneKey);
      var showLevel = !(packet && studentOnly);
      var unit = packet && readingUnit(task.id) === 'line' ? 'Line' : 'Sentence';

      tocRows.push(
        '<li class="toc-row" data-st-anthology-toc-item="' + escHtml(task.id || ('p' + idx)) + '">' +
          '<span class="toc-chk" aria-hidden="true">&#9744;</span>' +
          '<span class="toc-main"><strong>' + (idx + 1) + '. ' + escHtml(title) + '</strong>' +
          (showLevel ? ' <span class="toc-band">' + escHtml(bandLabel) + '</span>' : '') + '</span>' +
          '<span class="toc-stars" aria-label="Smooth reading stars checklist">&#9734; &#9734; &#9734;</span>' +
        '</li>'
      );

      var beatList = (task.id && Array.isArray(SCENE_BEAT_LABELS[task.id])) ? SCENE_BEAT_LABELS[task.id] : null;
      var beatItems = [];
      for (var bi = 0; bi < sentences.length; bi++) {
        var bLbl = (beatList && typeof beatList[bi] === 'string' && beatList[bi].trim()) ? cleanStr(beatList[bi], 36) : ('Scene ' + (bi + 1));
        beatItems.push('<li class="beat-pill"><span class="beat-num">' + (bi + 1) + '</span> ' + escHtml(bLbl) + '</li>');
      }
      var anthParaBreaks = Object.create(null);
      if (Array.isArray(data.paraBreaks)) data.paraBreaks.forEach(function (pb) { anthParaBreaks[pb] = true; });
      var anthWordsCount = passageWordCount(sentences);
      var splitPages = packet && (large || anthWordsCount > 80 || sentences.length > 6);
      // Break only between numbered lines. Keep the original numbering and
      // reserve room for the word bank on the last page of the reading.
      var splitAt = large && (sentences.join(' ').length > 440 || sentences.length > 6)
        ? Math.ceil(sentences.length * 0.58) : sentences.length;
      var linesHtml = sentences.map(function (s, si) {
        var pbCls = anthParaBreaks[si] ? ' para-break' : '';
        var pbAttr = anthParaBreaks[si] ? ' data-st-anthology-para-break="1"' : '';
        return '<li class="passage-line' + pbCls + '"' + pbAttr + '><span class="line-num">' + (si + 1) + '</span><span class="line-text">' + escHtml(s) + '</span></li>';
      });
      var glossary = buildPrintableGlossaryBoxHtml(sentences, escHtml, null, packet && task.id);
      var reread = '<div class="anthology-fluency" data-st-anthology-fluency="1"><strong>Optional reread</strong> &middot; Read 1 ____s &middot; Read 2 ____s' +
        (large ? '<br>' : ' &middot; ') + '&#9744; Accurate &middot; &#9744; Smooth &middot; &#9744; Expressive</div>';
      var qsHtml = questions.map(function (q, qi) {
        return '<li class="q-item"><p class="q-prompt"><strong>' + (qi + 1) + '.</strong> ' + escHtml(cleanStr(q && q[1], 200)) + '</p>' +
          '<p class="q-blank">' + unit + ' no. ____ &nbsp; My clue <span class="answer-line"></span></p></li>';
      }).join('');

      pageSections.push(
        '<section class="sheet anthology-page' + (splitPages ? ' packet-text' : '') + '" data-st-anthology-page="' + idx + '" data-st-passage-id="' + escHtml(task.id || ('p' + idx)) + '">' +
          '<header class="sheet-head">' +
            '<div class="head-top"><h2>' + (idx + 1) + '. ' + escHtml(title) + '</h2>' +
            '<div class="badges">' + (showLevel ? '<span class="band-badge">' + escHtml(bandLabel) + '</span>' : '') + (anthWordsCount ? '<span class="scene-badge" data-st-anthology-word-count="1">' + anthWordsCount + ' words</span>' : '') + (useSimplePassage ? '<span class="scene-badge" data-st-print-simple="1">Simpler wording</span>' : '') + '<span class="scene-badge">' + escHtml(sceneLabel) + '</span></div></div>' +
            (packet && list.length === 1 ?
              (data.sourceNote ? '<p class="page-sub">' + escHtml(data.sourceNote) + '</p>' : '') :
              '<p class="page-sub">Passage ' + (idx + 1) + ' of ' + list.length + ' &middot; ' + escHtml(packTitle) +
              (packet && data.sourceNote ? ' · ' + escHtml(data.sourceNote) : '') + '</p>') +
          '</header>' +
          (svgMarkup ? ('<div class="sheet-art" data-st-anthology-art="' + idx + '">' + svgMarkup + '</div>') : '') +
          (beatItems.length ? ('<ol class="sheet-beats" aria-label="Storyboard scene beats">' + beatItems.join('') + '</ol>') : '') +
          '<h3 class="sec-h">Read Together' + (large && useSimplePassage ? ' · Simpler wording' : '') + '</h3><ol class="sheet-passage">' + linesHtml.slice(0, splitAt).join('') + '</ol>' +
          (splitAt < sentences.length ? '<p class="next-page">Continue on the next page.</p></section>' +
            '<section class="sheet packet-text"><header class="sheet-head"><h2>' + (idx + 1) + '. ' + escHtml(title) +
            ' · continued</h2></header><ol class="sheet-passage" start="' + (splitAt + 1) + '">' + linesHtml.slice(splitAt).join('') + '</ol>' : '') +
          (large ? glossary : reread) +
          (splitPages ? '</section><section class="sheet packet-response"><header class="sheet-head"><h2>' + (idx + 1) + '. ' + escHtml(title) + '</h2><p>Point to a line, mark a clue or write a few words.</p></header>' : '') +
          (large ? '' : glossary) +
          (qsHtml ? ('<h3 class="sec-h">Check Understanding</h3><ol class="q-list">' + qsHtml + '</ol>') : '') +
          '<div class="retell-box"><h3 class="sec-h">Partner Retell</h3><p class="retell-prompt">' + escHtml(retellPrompt) + '</p>' +
          (packet && data.bigIdea ? '<p class="retell-prompt" data-st-idea-prompt><strong>Big idea</strong> · ' + escHtml(data.bigIdea) + ' &nbsp; My clues are ' + unit.toLowerCase() + 's ___ and ___.</p>' : '') +
          '<div class="retell-line" aria-hidden="true"></div></div>' +
          (large ? reread : '') +
        '</section>'
      );

      var keyRows = questions.map(function (q, qi) {
        var sNum = (typeof q[0] === 'number' && isFinite(q[0])) ? (Math.floor(q[0]) + 1) : 1;
        var answerInfo = packet && packetClue(data, qi, readingUnit(task.id));
        var why = cleanStr(answerInfo ? answerInfo.answer : q && q[3], 220);
        if (teacherOnly) {
          var evidence = sentences[sNum - 1] || '';
          var coaching = data.coaching && data.coaching[qi];
          return '<li><strong>Q' + (qi + 1) + ' · ' + escHtml(q[1]) + '</strong>' +
            (coaching ? '<br><b>' + escHtml(READING_SKILLS[coaching[0]]) + '</b> · ' + escHtml(coaching[1]) : '') +
            '<br>Sentence ' + sNum + ' · <span class="key-evidence">“' + escHtml(evidence) + '”</span>' +
            (why && why !== evidence ? '<br><b>Why it fits</b> · ' + escHtml(why) : '') +
            (q[2] ? '<br><b>If needed</b> · ' + escHtml(readingHint(q)) : '') + '</li>';
        }
        return '<li><strong>Q' + (qi + 1) + ':</strong> Sentence ' + sNum + (answerInfo && answerInfo.other ? '. ' + escHtml(answerInfo.other) : '') + (why ? (' \u2014 ' + escHtml(why)) : '') + '</li>';
      }).join('');
      keyBlocks.push(
        '<article class="key-card" data-st-anthology-key-item="' + escHtml(task.id || ('p' + idx)) + '">' +
          '<h3>' + (idx + 1) + '. ' + escHtml(title) + ' <small>(' + escHtml(bandLabel) + ')</small></h3>' +
          (keyRows ? ('<ul class="key-list">' + keyRows + '</ul>') : '<p class="key-empty">Discussion &amp; retell passage.</p>') +
          (teacherOnly ? '<p><strong>Retell</strong> · ' + escHtml(retellPrompt) + '</p>' : '') +
        '</article>'
      );
    });

    var separateResponse = large && (list.length > 1 || !!bilingualHtml);
    var connectionSheet = packet ? '<section class="' + (separateResponse ? 'sheet ' : '') +
      'packet-connection" data-st-print-connection="1"><div class="label">' + (separateResponse ? 'After reading' : 'Think as you read') + '</div>' +
      '<h2 class="sec-h">' + escHtml(packet.prompt) + '</h2>' +
      '<p>Point, sign, speak, draw or write. ' + (list.length > 1 ? 'Choose two readings and use one clue from each.' : 'Find two clues in the reading.') + '</p>' +
      '<p>' + (list.length > 1 ? 'In reading ___, line ___,' : 'In line ___,') + ' I noticed</p><span class="answer-line"></span>' +
      '<p>' + (list.length > 1 ? 'In reading ___, line ___,' : 'In line ___,') + ' I also noticed</p><span class="answer-line"></span>' +
      '<p>Together these clues show</p><span class="answer-line"></span><span class="answer-line"></span>' +
      (separateResponse ? '<p>Show your idea in a drawing or a few words.</p><div class="sketch"></div>' : '') + '</section>' : '';
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<meta http-equiv="Content-Security-Policy" content="' + STRICT_PRINT_CSP + '">' +
      '<meta name="referrer" content="no-referrer">' +
      '<title>' + escHtml(packTitle) + (teacherOnly ? ' · Teacher guide' : ' · Printable Classroom Reading Pack') + '</title><style>' +
      '@page{margin:0.42in;}*{box-sizing:border-box;}' +
      'body{font-family:Georgia,"Palatino Linotype",serif;color:#1e2f28;background:#fbf7ed;max-width:780px;margin:0 auto;padding:18px;line-height:1.42;}' +
      '.sheet{background:#fffdf9;border:2px solid #594633;border-radius:12px;padding:18px 20px;margin-bottom:18px;}' +
      '.anthology-page,.packet-response,.anthology-key:not(:first-child){page-break-before:always;break-before:page;}' +
      '.q-blank{display:flex;align-items:end;gap:6px}.answer-line{flex:1;border-bottom:1px solid #8aa69c;height:1.65em}' +
      '.packet-response .q-item{padding:12px 0}.packet-response .answer-line{height:3em}.packet-response .retell-line{height:7em}' +
      '.packet-connection{margin-top:18px;padding:12px;border:1.5px solid #146153;border-radius:10px;break-inside:avoid}' +
      '.packet-connection p{margin:6px 0}.packet-connection .answer-line{display:block;height:2.1em}' +
      '.packet-connection .sec-h{font-size:1.1rem}.packet-connection .label{font:600 .84rem system-ui,sans-serif;color:#634724;letter-spacing:.03em}' +
      '.guide .key-list{font-size:0.9rem}.guide .key-list li{margin:8px 0}.guide .key-card{padding:12px}.guide .key-card p{margin:6px 0;font-size:0.9rem}' +
      '.guide .sheet-head p{margin:7px 0}.guide .key-evidence{color:#14493d}.guide .key-grid{margin-top:10px}.guide .key-list{list-style:none;padding-left:0}' +
      '.cover-head{border-bottom:2px solid #d9cab0;padding-bottom:10px;margin-bottom:12px;}' +
      'h1{margin:0 0 6px;font-size:1.65rem;color:#14493d;}h2{margin:0;font-size:1.35rem;color:#14493d;}' +
      '.cover-sub{margin:4px 0 8px;font-family:system-ui,-apple-system,sans-serif;font-size:0.92rem;color:#3d2f22;}' +
      '.badges{display:flex;flex-wrap:wrap;gap:6px;font-family:system-ui,-apple-system,sans-serif;}' +
      '.band-badge{font-size:0.78rem;font-weight:700;padding:2px 10px;border-radius:999px;background:#146153;color:#fffdf6;}' +
      '.scene-badge{font-size:0.78rem;font-weight:600;padding:2px 9px;border-radius:999px;background:#f2ead8;color:#3d2f22;border:1px solid #b39c7a;}' +
      PRINTABLE_BILINGUAL_CSS +
      PRINTABLE_GLOSSARY_CSS +
      '.student-fields{margin:10px 0 0;font-family:system-ui,-apple-system,sans-serif;font-size:0.88rem;color:#3d2f22;}' +
      '.toc-box{margin-top:12px;font-family:system-ui,-apple-system,sans-serif;}' +
      '.toc-tip{margin:0 0 8px;font-size:0.84rem;color:#4a3c2e;}.toc-list{list-style:none;margin:0;padding:0;}' +
      '.toc-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:7px 8px;border-bottom:1px dotted #d9cab0;font-size:0.9rem;}' +
      '.toc-chk{font-size:1.05rem;color:#146153;}.toc-main{flex:1 1 220px;}.toc-band{font-size:0.74rem;padding:1px 7px;border-radius:999px;background:#f2ead8;color:#3d2f22;border:1px solid #c9b595;margin-left:4px;}' +
      '.toc-stars{font-size:0.95rem;color:#8c5c19;letter-spacing:0.12em;}.toc-pg{font-size:0.78rem;font-weight:700;color:#4a3c2e;}' +
      '.sheet-head{border-bottom:2px solid #d9cab0;padding-bottom:8px;margin-bottom:10px;}' +
      '.head-top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:8px;}' +
      '.page-sub{margin:4px 0 0;font-family:system-ui,-apple-system,sans-serif;font-size:0.78rem;color:#5a4636;}' +
      '.sheet-art{margin:8px 0;break-inside:avoid;}.sheet-art svg{display:block;width:100%;max-width:420px;height:auto;margin:0 auto;border:1.5px solid #8a7357;border-radius:10px;}' +
      '.sheet-art svg *{animation:none !important;transition:none !important;}' +
      '.sheet-beats{list-style:none;display:flex;flex-wrap:wrap;justify-content:center;gap:5px;margin:0 0 10px;padding:0;font-family:system-ui,-apple-system,sans-serif;}' +
      '.beat-pill{font-size:0.74rem;color:#273b32;background:#f5efe0;border:1px solid #bca686;border-radius:999px;padding:2px 8px;}.beat-num{font-weight:700;color:#146153;}' +
      '.sec-h{margin:10px 0 5px;font-size:0.98rem;color:#14493d;border-bottom:1px solid #dfd2ba;padding-bottom:2px;font-family:system-ui,-apple-system,sans-serif;}' +
      '.sheet-passage{list-style:none;margin:0 0 8px;padding:0;}' +
      '.passage-line.para-break{margin-top:9px;padding-top:7px;border-top:1px dashed #c8b698;}' +
      '.anthology-fluency{margin:6px 0 8px;padding:5px 9px;border:1px solid #96bbb0;border-radius:7px;background:#f4faf7;font-family:system-ui,-apple-system,sans-serif;font-size:0.78rem;color:#14493d;break-inside:avoid;}' +
      '.passage-line{display:flex;align-items:flex-start;gap:8px;padding:4px 5px;border-bottom:1px dotted #e3d7c1;font-size:1rem;break-inside:avoid;}' +
      '.line-num{flex:0 0 1.4rem;height:1.4rem;line-height:1.4rem;text-align:center;border-radius:999px;background:#e6f2ed;color:#14493d;font-family:system-ui,-apple-system,sans-serif;font-size:0.78rem;font-weight:700;border:1px solid #96bbb0;}.line-text{flex:1;}' +
      '.q-list{list-style:none;margin:0;padding:0;font-family:system-ui,-apple-system,sans-serif;}.q-item{margin:0 0 8px;break-inside:avoid;}.q-prompt{margin:0 0 2px;font-size:0.88rem;}.q-blank{margin:0;font-size:0.82rem;color:#4a3c2e;}' +
      '.retell-box{margin-top:8px;padding:8px 10px;border:1.5px solid #96bbb0;border-radius:9px;background:#f4faf7;font-family:system-ui,-apple-system,sans-serif;break-inside:avoid;}' +
      '.retell-box .sec-h{margin:0 0 4px;border:none;padding:0;font-size:0.92rem;}.retell-prompt{margin:0 0 5px;font-size:0.84rem;}.retell-line{border-bottom:1px solid #8aa69c;height:16px;}' +
      '.key-note{margin:4px 0 10px;font-family:system-ui,-apple-system,sans-serif;font-size:0.84rem;color:#4a3c2e;}' +
      '.key-grid{display:grid;grid-template-columns:1fr;gap:8px;font-family:system-ui,-apple-system,sans-serif;}' +
      '.key-card{border:1px solid #cbbba0;border-radius:8px;padding:8px 10px;background:#fffefb;break-inside:avoid;}' +
      '.key-card h3{margin:0 0 4px;font-size:0.92rem;color:#14493d;}.key-card small{font-weight:500;color:#5a4636;}' +
      '.key-list{margin:0;padding-left:18px;font-size:0.8rem;}.key-list li{margin-bottom:2px;}.key-empty{margin:0;font-size:0.8rem;color:#5a4636;}' +
      '.foot{margin:10px 0 0;font-family:system-ui,-apple-system,sans-serif;font-size:0.74rem;color:#5a4636;}' +
      '.packet-text .passage-line{font-size:1.07rem;line-height:1.5}.packet-response .q-prompt{font-size:1rem}' +
      '@media print{body{background:#fff;padding:0;max-width:none;}.sheet{border-width:1.5px;margin-bottom:0;padding:9px 12px;}.sheet-art svg{max-width:230px}' +
        '.packet-text .sheet-art svg{max-width:300px}.sheet-beats{display:none}.passage-line{padding:3px 0}.sec-h{break-after:avoid}.key-grid{display:block}.key-card{margin:10px 0}.band-badge{background:white;color:#14493d;border:1px solid #146153}}' +
      '@media (forced-colors:active){.sheet,.band-badge,.scene-badge,.bilingual-bar,.beat-pill,.line-num,.retell-box,.key-card{border-color:CanvasText;}}' +
      (large ? '.large{font:16pt/1.38 Arial,sans-serif;color:#142b26;overflow-wrap:anywhere}.large .sheet{background:#fff}' +
        '.large :is(.cover-sub,.toc-row,.toc-tip,.student-fields,.page-sub,.line-num,.vocab-list,.q-blank,.retell-prompt,.anthology-fluency,.label,.band-badge,.scene-badge,.bilingual-bar,.bilingual-bar p){font:inherit}' +
        '.large :is(.sec-h,.vocab-bank h3,.q-prompt,.packet-text .passage-line){font:700 17pt/1.36 Arial,sans-serif}' +
        '.large .packet-text .passage-line{font-weight:400;font-size:18pt;padding:5px 0;border-bottom:1px solid #799689}' +
        '.large :is(h1,h2){font:700 20pt/1.2 Arial,sans-serif}.large .line-num{font-size:16pt;flex-basis:1.5em;height:1.5em;text-align:center;border-color:#21594f}' +
        '.large .sheet-head p{margin:6px 0}.large .sheet-head .badges,.large .sheet-beats,.large .toc-stars{display:none}' +
        '.large .sheet-art svg{max-width:238px}.large .vocab-list{display:block}.large .vocab-item+.vocab-item{margin-top:4px}' +
        '.large .sheet-passage{margin:8px 0}.large .passage-line.para-break{margin-top:6px}.large .packet-response .q-item{padding:8px 0}' +
        '.large .packet-response .q-blank{display:block}.large .packet-response .answer-line{display:block;height:1.45em}' +
        '.large .packet-response .retell-line{height:2.6em}.large .packet-connection .answer-line{height:3.2em}' +
        '.large .packet-connection p{margin-top:.8em}.large .packet-connection .label{font-weight:bold}.large .packet-connection{margin-top:0}' +
        '.large .anthology-cover .answer-line{height:2em}.large .sketch{height:2.35in;border:1px solid #376654}.large .prediction{height:1.55in;border:1px solid #376654}' +
        '.large .next-page{font-weight:bold;margin:.45em 0}.large .sheet+.sheet{break-before:page}.large .answer-line{border-color:#376654}' +
        '@media print{.large .sheet{border-width:3px 0 0;border-radius:0;padding:12px 0 0;border-color:#12584d}}' : '') +
      '</style></head><body><main data-st-printable-anthology="1" data-st-anthology-count="' + list.length + '"' +
      (large ? ' class="large" data-st-large-print="1"' : '') + '>' +
      (teacherOnly ? '' : '<section class="sheet anthology-cover" data-st-anthology-cover="1">' +
        '<header class="cover-head">' +
          '<div class="badges"><span class="band-badge">' + escHtml(bandSummary) + '</span><span class="scene-badge">' + (large ? 'Large print' : 'Classroom Reading Pack') + '</span></div>' +
          '<h1>' + escHtml(packTitle) + '</h1>' +
          '<p class="cover-sub">' + escHtml(coverSubtitle) + '</p>' +
          bilingualHtml +
          '<p class="student-fields">Name: ________________________ &nbsp;&nbsp; Date: ______________</p>' +
        '</header>' +
        '<div class="toc-box" data-st-anthology-toc="1">' +
          '<h2 class="sec-h">' + escHtml(P11_STUDIO_COPY.anthology.tocHeading) + ' (' + list.length + ')</h2>' +
          '<p class="toc-tip">' + escHtml(P11_STUDIO_COPY.anthology.tocTip) + '</p>' +
          '<ol class="toc-list">' + tocRows.join('') + '</ol>' +
        '</div>' +
        (separateResponse ? '<h2 class="sec-h">Think as you read</h2><p>' + escHtml(packet.prompt) + '</p>' +
          (!bilingualHtml && list.length <= 3 ? '<p>What do you think you will find? Draw or tell your first idea.</p><div class="prediction"></div>' : '') : connectionSheet) +
        (packet ? '' : '<p class="foot">' + escHtml(P11_STUDIO_COPY.anthology.footerNote) + '</p>') +
      '</section>' +
      pageSections.join('') + (separateResponse ? connectionSheet : '')) +
      (studentOnly ? '' : '<section class="sheet anthology-key' + (teacherOnly ? ' guide' : '') + '" data-st-anthology-key="1">' +
        '<header class="sheet-head">' + (teacherOnly ? '<h1>' + escHtml(packTitle) + ' · Teacher guide</h1>' : '<h2>Teacher answer key</h2>') +
          '<p class="key-note">Keep the answer key separate from the student pages.</p></header>' +
        '<div class="key-grid">' + keyBlocks.join('') + '</div>' +
        '<p class="foot">' + escHtml(P11_STUDIO_COPY.anthology.footerNote) + '</p>' +
      '</section>') +
      '</main></body></html>';
  }

  function buildPrintAnthologyButton(doc, opts) {
    var o = opts || {};
    var btn = htmlEl(doc, 'button', o.className || 'st-btn st-print-anthology-btn');
    btn.type = 'button';
    btn.setAttribute('data-st-practice', 'print-anthology');
    var initialCount = typeof o.count === 'number' ? o.count : (Array.isArray(o.tasks) ? o.tasks.length : 0);
    btn.textContent = o.label || formatAnthologyButtonLabel(initialCount, o.bundleLabel);
    btn.title = 'Save a multi-page printable classroom reading pack with cover checklist and teacher answer key';
    btn.addEventListener('click', function () {
      var tasks = typeof o.getTasks === 'function' ? o.getTasks() : o.tasks;
      if (!Array.isArray(tasks) || !tasks.length) return;
      var htmlStr = typeof o.buildHtml === 'function' ? o.buildHtml(tasks) : buildPrintableAnthologyHtml(tasks, doc, o);
      if (!htmlStr) return;
      var slug = cleanStr(o.slug || o.bundleId || 'reading-pack', 40).toLowerCase().replace(/[^a-z0-9_-]+/g, '-');
      var fname = (slug || 'reading-pack') + '-reading-pack.html';
      if (typeof o.onDownload === 'function') o.onDownload(fname, htmlStr, tasks);
      if (typeof o.announce === 'function') o.announce(P11_STUDIO_COPY.anthology.downloadedNotice);
    });
    return btn;
  }

  function buildStorybookStepper(doc, opts) {
    var o = opts || {};
    var labels = (Array.isArray(o.labels) && o.labels.length === 5) ? o.labels : P11_STUDIO_COPY.bookStepper.steps;
    var nav = htmlEl(doc, 'nav', 'st-book-stepper');
    nav.setAttribute('data-st-book-stepper', '1');
    nav.setAttribute('role', 'navigation');
    nav.setAttribute('aria-label', o.navLabel || P11_STUDIO_COPY.bookStepper.navLabel);
    var currentStep = Math.max(0, Math.min(4, Math.floor(Number(o.currentStep) || 0)));
    var maxUnlocked = Math.max(currentStep, Math.min(4, Math.floor(Number(o.maxUnlocked) || currentStep)));
    var completedSet = Object.create(null);
    function applyCompleted(arr) {
      completedSet = Object.create(null);
      if (Array.isArray(arr)) arr.forEach(function (idx) { if (typeof idx === 'number' && idx >= 0 && idx <= 4) completedSet[Math.floor(idx)] = true; });
    }
    applyCompleted(o.completedSteps);
    var buttons = [];
    function syncButtons() {
      buttons.forEach(function (btn, idx) {
        var isCur = idx === currentStep, isDone = !!completedSet[idx], isLocked = idx > maxUnlocked;
        btn.disabled = isLocked;
        if (isLocked) { btn.setAttribute('aria-disabled', 'true'); btn.setAttribute('data-st-step-locked', '1'); }
        else { btn.removeAttribute('aria-disabled'); btn.removeAttribute('data-st-step-locked'); }
        if (isCur) { btn.setAttribute('aria-current', 'step'); btn.setAttribute('data-st-step-current', '1'); }
        else { btn.removeAttribute('aria-current'); btn.removeAttribute('data-st-step-current'); }
        if (isDone) btn.setAttribute('data-st-step-done', '1');
        else btn.removeAttribute('data-st-step-done');
        var badge = btn.firstChild;
        if (badge) badge.textContent = isDone ? '\u2713' : String(idx + 1);
        var ariaTpl = isCur ? P11_STUDIO_COPY.bookStepper.stepCurrentAria : (isDone ? P11_STUDIO_COPY.bookStepper.stepDoneAria : (isLocked ? P11_STUDIO_COPY.bookStepper.stepLockedAria : '{label}'));
        btn.setAttribute('aria-label', 'Step ' + (idx + 1) + ' of 5: ' + ariaTpl.replace('{label}', labels[idx]));
      });
    }
    for (var i = 0; i < 5; i++) {
      (function (idx) {
        var btn = htmlEl(doc, 'button', 'st-mini-pill st-book-step-btn');
        btn.type = 'button';
        btn.setAttribute('data-st-book-step', String(idx));
        var badge = htmlEl(doc, 'span', 'st-step-badge', String(idx + 1));
        badge.setAttribute('aria-hidden', 'true');
        btn.appendChild(badge);
        btn.appendChild(doc.createTextNode(' '));
        btn.appendChild(htmlEl(doc, 'span', 'st-step-lbl', labels[idx]));
        btn.addEventListener('click', function () {
          if (btn.disabled || idx > maxUnlocked) return;
          currentStep = idx;
          syncButtons();
          if (typeof o.onJump === 'function') o.onJump(idx, labels[idx]);
          else if (typeof o.announce === 'function') o.announce('Moved to ' + labels[idx] + '.');
        });
        buttons.push(btn);
        nav.appendChild(btn);
      })(i);
    }
    if (typeof o.wireRovingArrowKeys === 'function') o.wireRovingArrowKeys(nav, '.st-book-step-btn');
    function update(state) {
      var s = state || {};
      if (typeof s.currentStep === 'number') currentStep = Math.max(0, Math.min(4, Math.floor(s.currentStep)));
      if (typeof s.maxUnlocked === 'number') maxUnlocked = Math.max(currentStep, Math.min(4, Math.floor(s.maxUnlocked)));
      else if (currentStep > maxUnlocked) maxUnlocked = currentStep;
      if (Array.isArray(s.completedSteps)) applyCompleted(s.completedSteps);
      syncButtons();
    }
    syncButtons();
    return { el: nav, buttons: buttons, update: update, getCurrent: function () { return currentStep; }, getMaxUnlocked: function () { return maxUnlocked; } };
  }

  function buildPrintablePassageHtml(taskOrId, optDoc, opts) {
    var o = opts || {};
    var t = null;
    if (typeof taskOrId === 'string') {
      t = listeningTask(taskOrId, o.customPassage, o.customPassages);
    } else if (taskOrId && typeof taskOrId === 'object') {
      if (taskOrId.data) t = taskOrId;
      else if (typeof taskOrId.text === 'string' && typeof taskOrId.title === 'string') t = buildCustomPassageTask(taskOrId);
    }
    if (!t || !t.data) return '';
    var data = t.data;
    var meta = (t.id && READ_PASSAGE_META[t.id]) ? READ_PASSAGE_META[t.id] : null;
    var title = cleanStr(data.title || t.title || 'Reading Passage', 80);
    var bandLabel = cleanStr(data.bandLabel || (meta && meta.bandLabel) || (data.isCustom ? UDL_STUDIO_COPY.printPassage.customBadge : 'Read together'), 40);
    var sceneKey = data.picture || (meta && meta.picture) || 'pond';
    var sceneLabel = cleanStr((meta && meta.sceneLabel) || SCENE_LABELS[sceneKey] || 'Illustrated scene', 60);
    var useSimplePassage = !!(o.simpleWording && t.id && SIMPLE_READ_SENTENCES[t.id]);
    var sentences = useSimplePassage ? SIMPLE_READ_SENTENCES[t.id].slice() : passageSentencesOf(t);
    var count = sentences.length;

    var svgMarkup = '';
    if (typeof o.svgMarkup === 'string' && o.svgMarkup.trim()) {
      svgMarkup = sanitizeSvgMarkup(o.svgMarkup);
    } else {
      var renderDoc = optDoc || (root && root.document) || null;
      var svgNode = null;
      if (renderDoc && typeof readingFrame === 'function') {
        var frame = readingFrame(renderDoc, t, Math.max(0, count - 1));
        if (frame && typeof frame.still === 'function') frame.still();
        svgNode = frame && frame.svg ? frame.svg : null;
      } else if (renderDoc && typeof buildReadingScene === 'function') {
        svgNode = buildReadingScene(renderDoc, sceneKey);
      }
      if (svgNode) svgMarkup = sanitizeSvgMarkup(serializeSvgNode(svgNode));
    }

    var beatLabels = Array.isArray(o.beatLabels) ? o.beatLabels : ((t.id && Array.isArray(SCENE_BEAT_LABELS[t.id])) ? SCENE_BEAT_LABELS[t.id] : null);
    var beatsHtml = '';
    if (count > 0) {
      var beatItems = [];
      for (var bi = 0; bi < count; bi++) {
        var bText = (beatLabels && typeof beatLabels[bi] === 'string' && beatLabels[bi].trim()) ? cleanStr(beatLabels[bi], 40) : ('Scene ' + (bi + 1));
        beatItems.push('<li class="beat-pill"><span class="beat-num">' + (bi + 1) + '</span> ' + escHtml(bText) + '</li>');
      }
      beatsHtml = '<ol class="sheet-beats" data-st-print-beats="1" aria-label="Storyboard scene beats">' + beatItems.join('') + '</ol>';
    }

    var useSyllableDots = !!o.syllableDots;
    var printParaBreakSet = Object.create(null);
    if (Array.isArray(data.paraBreaks)) data.paraBreaks.forEach(function (pb) { printParaBreakSet[pb] = true; });
    var wordCountPrint = passageWordCount(sentences);
    var passageItems = sentences.map(function (s, idx) {
      var rendered = useSyllableDots ? formatSentenceWithSyllableDots(s) : s;
      var pbAttr = printParaBreakSet[idx] ? ' data-st-print-para-break="1"' : '';
      var pbCls = printParaBreakSet[idx] ? ' para-break' : '';
      return '<li class="passage-line' + pbCls + '"' + pbAttr + '><span class="line-num">' + (idx + 1) + '</span><span class="line-text">' + escHtml(rendered) + '</span></li>';
    }).join('');

    var questions = Array.isArray(data.questions) ? data.questions : [];
    var questionsHtml = questions.map(function (q, qi) {
      var qText = cleanStr(q && q[1], 200);
      return '<li class="q-item"><p class="q-prompt"><strong>' + (qi + 1) + '.</strong> ' + escHtml(qText) + '</p>' +
        '<p class="q-blank">Sentence #: ______ &nbsp;&nbsp; Clue from the passage: ____________________________________________________</p></li>';
    }).join('');

    var answerKeyItems = questions.map(function (q, qi) {
      var ansLineNum = (typeof q[0] === 'number' && isFinite(q[0])) ? (Math.floor(q[0]) + 1) : 1;
      var why = cleanStr(q && q[3], 220);
      return '<li><strong>Q' + (qi + 1) + ':</strong> Sentence ' + ansLineNum + (why ? (' \u2014 ' + escHtml(why)) : '') + '</li>';
    }).join('');

    var retellPrompt = cleanStr(data.retell || 'Retell this passage in your own words. Share one detail you pictured.', 240);
    var artBlock = svgMarkup ? '<div class="sheet-art" data-st-print-art="1">' + svgMarkup + '</div>' : '';
    // The word bank sits beside the picture. Children meet the words first, and
    // the reading, the questions and the retell share one page.
    var bankHtml = buildPrintableGlossaryBoxHtml(sentences, escHtml);
    var topBlock = artBlock && bankHtml ? '<div class="sheet-top">' + artBlock + bankHtml + '</div>' : artBlock + bankHtml;
    var bilingualHtml = buildPrintableBilingualHtml(o.homeLang, o.homePack, escHtml);

    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; script-src \'none\'; connect-src \'none\'; object-src \'none\'; base-uri \'none\'; form-action \'none\'">' +
      '<meta name="referrer" content="no-referrer">' +
      '<title>' + escHtml(title) + ' \u2014 Printable Story Sheet</title>' +
      '<style>' +
      '@page{size:letter;margin:0.42in;}*{box-sizing:border-box;}' +
      'body{font-family:Georgia,"Palatino Linotype",serif;color:#1e2f28;background:#fbf7ed;max-width:760px;margin:0 auto;padding:18px;line-height:1.45;}' +
      '.sheet{background:#fffdf9;border:2px solid #594633;border-radius:12px;padding:18px 20px;}' +
      '.sheet-head{border-bottom:2px solid #d9cab0;padding-bottom:10px;margin-bottom:12px;}' +
      '.head-top{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px;}' +
      'h1{margin:0;font-size:1.45rem;color:#14493d;}' +
      '.badges{display:flex;flex-wrap:wrap;gap:6px;font-family:system-ui,-apple-system,sans-serif;}' +
      '.band-badge{font-size:0.78rem;font-weight:700;padding:2px 9px;border-radius:999px;background:#146153;color:#fffdf6;}' +
      '.scene-badge{font-size:0.78rem;font-weight:600;padding:2px 9px;border-radius:999px;background:#f2ead8;color:#3d2f22;border:1px solid #b39c7a;}' +
      '.student-fields{margin:8px 0 0;font-family:system-ui,-apple-system,sans-serif;font-size:0.86rem;color:#3d2f22;letter-spacing:0.01em;}' +
      PRINTABLE_BILINGUAL_CSS +
      PRINTABLE_GLOSSARY_CSS +
      '.sheet-art{margin:10px 0 8px;break-inside:avoid;}' +
      '.sheet-art svg{display:block;width:100%;max-width:460px;height:auto;margin:0 auto;border:1.5px solid #8a7357;border-radius:10px;}' +
      '.sheet-art svg *{animation:none !important;transition:none !important;}' +
      '@media print,(min-width:640px){.sheet-top{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:center;margin:10px 0 8px;}.sheet-top .sheet-art,.sheet-top .vocab-bank{margin:0;}.sheet-top .vocab-list{grid-template-columns:1fr;gap:3px;}.sheet-top .vocab-item{line-height:1.3;}}' +
      '.sheet-beats{list-style:none;display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin:0 0 12px;padding:0;font-family:system-ui,-apple-system,sans-serif;}' +
      '.beat-pill{font-size:0.76rem;color:#273b32;background:#f5efe0;border:1px solid #bca686;border-radius:999px;padding:2px 9px;}' +
      '.beat-num{font-weight:700;color:#146153;}' +
      'h2{margin:12px 0 6px;font-size:1.05rem;color:#14493d;border-bottom:1px solid #dfd2ba;padding-bottom:2px;font-family:system-ui,-apple-system,sans-serif;}' +
      '.sheet-passage{list-style:none;margin:0 0 10px;padding:0;}' +
      '.passage-line{display:flex;align-items:flex-start;gap:8px;padding:5px 6px;border-bottom:1px dotted #e3d7c1;font-size:1.04rem;break-inside:avoid;}' +
      '.passage-line.para-break{margin-top:10px;padding-top:8px;border-top:1px dashed #c8b698;}' +
      '.fluency-box{margin:8px 0 10px;padding:8px 11px;border:1.5px solid #96bbb0;border-radius:9px;background:#f4faf7;font-family:system-ui,-apple-system,sans-serif;break-inside:avoid;}' +
      '.fluency-box h2{margin:0 0 4px;border:none;padding:0;font-size:0.9rem;}' +
      '.fluency-reads{display:flex;flex-wrap:wrap;gap:10px;margin:0 0 5px;font-size:0.8rem;color:#273b32;}' +
      '.fluency-checks{display:flex;flex-wrap:wrap;gap:12px;margin:0;font-size:0.8rem;color:#14493d;font-weight:600;}' +
      '.line-num{flex:0 0 1.45rem;height:1.45rem;line-height:1.45rem;text-align:center;border-radius:999px;background:#e6f2ed;color:#14493d;font-family:system-ui,-apple-system,sans-serif;font-size:0.8rem;font-weight:700;border:1px solid #96bbb0;}' +
      '.line-text{flex:1;}' +
      '.q-list{list-style:none;margin:0;padding:0;font-family:system-ui,-apple-system,sans-serif;}' +
      '.q-item{margin:0 0 9px;break-inside:avoid;}' +
      '.q-prompt{margin:0 0 3px;font-size:0.9rem;color:#1e2f28;}' +
      '.q-blank{margin:0;font-size:0.84rem;color:#4a3c2e;}' +
      '.retell-box{margin-top:10px;padding:9px 11px;border:1.5px solid #96bbb0;border-radius:9px;background:#f4faf7;font-family:system-ui,-apple-system,sans-serif;break-inside:avoid;}' +
      '.retell-box h2{margin:0 0 4px;border:none;padding:0;font-size:0.95rem;}' +
      '.retell-prompt{margin:0 0 6px;font-size:0.86rem;color:#1e2f28;}' +
      '.retell-line{margin:6px 0 0;border-bottom:1px solid #8aa69c;height:16px;}' +
      '.key-fold{margin-top:14px;padding-top:10px;border-top:2px dashed #8a7357;font-family:system-ui,-apple-system,sans-serif;break-inside:avoid;}' +
      '.key-note{margin:0 0 5px;font-size:0.74rem;text-transform:uppercase;letter-spacing:0.04em;color:#5a4636;font-weight:700;}' +
      '.key-list{margin:0;padding-left:18px;font-size:0.8rem;color:#2b2118;}' +
      '.key-list li{margin-bottom:3px;}' +
      '.sheet-foot{margin:10px 0 0;font-family:system-ui,-apple-system,sans-serif;font-size:0.74rem;color:#5a4636;}' +
      '@media print{body{background:#fff;padding:0;max-width:none;line-height:1.38;}.sheet{border-width:1.5px;padding:8px 14px;}.sheet-art svg{max-width:360px;}.sheet-head{padding-bottom:5px;margin-bottom:6px;}.sheet-top{margin:6px 0;}.sheet-beats{margin-bottom:4px;}h2{margin:6px 0 3px;}.passage-line{padding:3px 6px;}.sheet-passage{margin-bottom:4px;}.q-item{margin-bottom:5px;}.retell-box{margin-top:6px;padding:6px 11px;}.key-fold{margin-top:8px;padding-top:6px;}.sheet-foot{margin-top:4px;}}' +
      '@media (forced-colors:active){.sheet,.band-badge,.scene-badge,.beat-pill,.line-num,.fluency-box,.retell-box,.key-fold{border-color:CanvasText;}}' +
      '</style></head><body><main><article class="sheet" data-st-printable-passage="1" data-st-passage-id="' + escHtml(t.id || 'passage') + '">' +
      '<header class="sheet-head"><div class="head-top"><h1>' + escHtml(title) + '</h1>' +
      '<div class="badges"><span class="band-badge">' + escHtml(bandLabel) + '</span>' + (wordCountPrint ? '<span class="scene-badge" data-st-print-word-count="1">' + wordCountPrint + ' words</span>' : '') + (useSimplePassage ? '<span class="scene-badge" data-st-print-simple="1">Simpler wording</span>' : '') + '<span class="scene-badge">' + escHtml(sceneLabel) + '</span></div></div>' +
      '<p class="student-fields">Name: ________________________ &nbsp;&nbsp; Date: ______________</p></header>' +
      bilingualHtml + topBlock + beatsHtml +
      '<section aria-label="Reading passage"><h2>' + escHtml(UDL_STUDIO_COPY.printPassage.passageHeading) + '</h2><ol class="sheet-passage" data-st-print-passage="1">' + passageItems + '</ol></section>' +
      '<section class="fluency-box" data-st-print-fluency-box="1" aria-label="Calm repeated reading check"><h2>Calm Repeated-Reading &amp; Smoothness Check (' + wordCountPrint + ' words)</h2><p>Read again if you like. Timing is optional.</p><p class="fluency-reads"><span>Read 1: _____s</span><span>Read 2: _____s</span><span>Read 3: _____s</span></p><p class="fluency-checks"><span>&#9744; Accurate words</span><span>&#9744; Smooth phrasing</span><span>&#9744; Warm expression</span></p></section>' +
      (questions.length ? ('<section aria-label="Check understanding"><h2>' + escHtml(UDL_STUDIO_COPY.printPassage.questionsHeading) + '</h2><ol class="q-list" data-st-print-questions="1">' + questionsHtml + '</ol></section>') : '') +
      '<section class="retell-box" data-st-print-retell="1"><h2>' + escHtml(UDL_STUDIO_COPY.printPassage.retellHeading) + '</h2><p class="retell-prompt">' + escHtml(retellPrompt) + '</p><div class="retell-line" aria-hidden="true"></div></section>' +
      (o.audience !== 'student' && questions.length ? ('<section class="key-fold" data-st-print-answer-key="1"><p class="key-note">' + escHtml(UDL_STUDIO_COPY.printPassage.answerKeyHeading) + '</p><ul class="key-list">' + answerKeyItems + '</ul></section>') : '') +
      '<p class="sheet-foot">' + escHtml(UDL_STUDIO_COPY.printPassage.footerNote) + '</p>' +
      '</article></main></body></html>';
  }

  // Printable 1-page 4-panel half-fold "Family Read-Together" pocket mini-booklet.
  // Strict zero-script CSP, zero PII, works offline for any of the 30 passages or custom text.
  function buildPrintableZineHtml(taskOrId, optDoc, opts) {
    var o = opts || {};
    var t = null;
    if (typeof taskOrId === 'string') {
      t = listeningTask(taskOrId, o.customPassage, o.customPassages);
    } else if (taskOrId && typeof taskOrId === 'object') {
      if (taskOrId.data) t = taskOrId;
      else if (typeof taskOrId.text === 'string' && typeof taskOrId.title === 'string') t = buildCustomPassageTask(taskOrId);
    }
    if (!t || !t.data) return '';
    var data = t.data;
    var meta = (t.id && READ_PASSAGE_META[t.id]) ? READ_PASSAGE_META[t.id] : null;
    var title = cleanStr(data.title || t.title || 'Story Trail Mini-Book', 80);
    var bandLabel = cleanStr(data.bandLabel || (meta && meta.bandLabel) || 'Family Read-Together', 40);
    var useSimple = !!(o.simpleWording && t.id && SIMPLE_READ_SENTENCES[t.id]);
    var sentences = useSimple ? SIMPLE_READ_SENTENCES[t.id].slice() : passageSentencesOf(t);
    var count = sentences.length;
    var mid = Math.max(1, Math.ceil(count / 2));
    var firstHalf = sentences.slice(0, mid);
    var secondHalf = sentences.slice(mid);
    var renderDoc = optDoc || (root && root.document) || null;
    function renderPanelSvg(lineIdx) {
      if (!renderDoc || typeof readingFrame !== 'function') return '';
      try {
        var fr = readingFrame(renderDoc, t, Math.max(0, Math.min(Math.max(0, count - 1), lineIdx)));
        if (fr && typeof fr.still === 'function') fr.still();
        return fr && fr.svg ? sanitizeSvgMarkup(serializeSvgNode(fr.svg)) : '';
      } catch (_) { return ''; }
    }
    var coverSvg = renderPanelSvg(coverLine(data.picture || 'pond'));
    var startSvg = renderPanelSvg(0);
    var endSvg = renderPanelSvg(Math.max(0, count - 1));
    var questions = Array.isArray(data.questions) ? data.questions.slice(0, 3) : [];
    var qHtml = questions.map(function (q) { return '<li>' + escHtml(cleanStr(q && q[1], 180)) + '</li>'; }).join('');
    var retellPrompt = cleanStr(data.retell || 'Tell what happened first, next, and last in your own words.', 200);
    var p1Html = firstHalf.map(function (s) { return '<p class="zine-line">' + escHtml(s) + '</p>'; }).join('');
    var p2Html = (secondHalf.length ? secondHalf : firstHalf).map(function (s) { return '<p class="zine-line">' + escHtml(s) + '</p>'; }).join('');
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src data:; connect-src \'none\'; object-src \'none\'; form-action \'none\'; base-uri \'none\'">' +
      '<meta name="referrer" content="no-referrer">' +
      '<title>' + escHtml(title) + ' — Pocket Mini-Book</title><style>' +
      '@page{size:letter landscape;margin:0.32in;}*{box-sizing:border-box;}' +
      'body{margin:0;padding:14px;background:#f8f4e8;color:#1e2f28;font-family:Georgia,"Palatino Linotype",serif;line-height:1.4;}' +
      '.zine-sheet{max-width:980px;margin:0 auto;background:#fffdf9;border:2px solid #594633;border-radius:10px;padding:10px;}' +
      '.zine-guide{margin:0 0 8px;font-family:system-ui,-apple-system,sans-serif;font-size:0.82rem;color:#3d2f22;display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;border-bottom:1px dashed #8a7357;padding-bottom:6px;}' +
      '.zine-grid{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:0;border:1.5px solid #8a7357;}' +
      '.zine-panel{padding:12px 14px;min-height:290px;display:flex;flex-direction:column;justify-content:space-between;border:1px dashed #8a7357;background:#fffdf9;}' +
      '.zine-panel-top{transform:rotate(180deg);}' +
      '@media screen{.zine-panel-top{transform:none;}}' +
      '.zine-badge{display:inline-block;font-family:system-ui,-apple-system,sans-serif;font-size:0.74rem;font-weight:700;padding:2px 8px;border-radius:999px;background:#146153;color:#fffdf6;}' +
      '.zine-pg{font-family:system-ui,-apple-system,sans-serif;font-size:0.74rem;font-weight:700;color:#5a4636;text-transform:uppercase;letter-spacing:0.04em;}' +
      'h1{margin:6px 0 4px;font-size:1.3rem;color:#14493d;line-height:1.2;}' +
      'h2{margin:0 0 6px;font-size:1rem;color:#14493d;font-family:system-ui,-apple-system,sans-serif;}' +
      '.zine-art svg{display:block;width:100%;max-height:145px;height:auto;border:1.5px solid #8a7357;border-radius:8px;margin:6px 0;}' +
      '.zine-art svg *{animation:none !important;transition:none !important;}' +
      '.zine-line{margin:4px 0;font-size:0.96rem;}' +
      '.zine-qs{margin:4px 0 6px;padding-left:18px;font-family:system-ui,-apple-system,sans-serif;font-size:0.82rem;}' +
      '.zine-qs li{margin-bottom:3px;}' +
      '.zine-retell{margin:4px 0;padding:6px 8px;border:1px solid #96bbb0;border-radius:6px;background:#f4faf7;font-family:system-ui,-apple-system,sans-serif;font-size:0.82rem;}' +
      '.zine-foot{margin:6px 0 0;font-family:system-ui,-apple-system,sans-serif;font-size:0.72rem;color:#5a4636;}' +
      '@media print{body{background:#fff;padding:0;}.zine-sheet{border:none;padding:0;max-width:none;}.zine-panel-top{transform:rotate(180deg);}}' +
      '</style></head><body><main class="zine-sheet" data-st-printable-zine="1" data-st-zine-id="' + escHtml(t.id || 'passage') + '">' +
      '<p class="zine-guide"><strong>Family Read-Together Pocket Mini-Book</strong><span>Fold in half top-to-bottom along the dashed line, then fold left-to-right to make a 4-page booklet.</span></p>' +
      '<div class="zine-grid">' +
        '<section class="zine-panel zine-panel-top" data-st-zine-panel="4" aria-label="Back cover: Family Read-Together">' +
          '<div><span class="zine-pg">Page 4 · Family Read-Together</span><h2>Talk &amp; Retell Together</h2>' +
          '<p class="zine-retell"><strong>Retell:</strong> ' + escHtml(retellPrompt) + '</p>' +
          (qHtml ? ('<ol class="zine-qs">' + qHtml + '</ol>') : '') + '</div>' +
          '<p class="zine-foot">Wordwright\'s Cottage · Zero AI · Zero accounts · Zero student personal data.</p>' +
        '</section>' +
        '<section class="zine-panel zine-panel-top" data-st-zine-panel="3" aria-label="Page 3: Middle and End">' +
          '<div><span class="zine-pg">Page 3 · Finish the Story</span><div class="zine-art">' + endSvg + '</div>' + p2Html + '</div>' +
          '<p class="zine-foot">' + escHtml(title) + '</p>' +
        '</section>' +
        '<section class="zine-panel" data-st-zine-panel="1" aria-label="Front cover">' +
          '<div><span class="zine-badge">' + escHtml(bandLabel) + '</span>' + (useSimple ? ' <span class="zine-pg">Simpler wording</span>' : '') +
          '<h1>' + escHtml(title) + '</h1><div class="zine-art">' + coverSvg + '</div></div>' +
          '<p class="zine-foot">Read aloud together, point to clues in the picture, and fold to keep in a backpack.</p>' +
        '</section>' +
        '<section class="zine-panel" data-st-zine-panel="2" aria-label="Page 2: Beginning">' +
          '<div><span class="zine-pg">Page 2 · Start the Story</span><div class="zine-art">' + startSvg + '</div>' + p1Html + '</div>' +
          '<p class="zine-foot">' + escHtml(title) + '</p>' +
        '</section>' +
      '</div></main></body></html>';
  }

  // Printable zero-PII student "Postcard from the Trail" keepsake HTML.
  function postcardPicture(doc, scene) {
    // Small student files may contain no listening passages at all. Reuse the
    // frog from the camp book instead of a blank frame in the default card.
    if (!READING_STAGE.has(scene)) {
      if (scene === 'pond') return buildSoundScene(doc,'camp',2,1,true,'postcard');
      // A backup may come from a different file. Keep the named scene and
      // caption, using its small illustration when the full one is absent.
      var badge = buildListenActivityIconV3(doc,{id:scene,kind:'read',data:{picture:scene}}).querySelector('svg');
      if (!badge) return null;
      var border=svgEl(doc,'svg',{viewBox:'0 0 60 32',focusable:'false','aria-hidden':'true'});
      badge.setAttribute('x','16'); badge.setAttribute('y','2');
      border.appendChild(badge);
      return border;
    }
    var picture = buildReadingScene(doc,scene,coverLine(scene));
    picture.removeAttribute('aria-hidden');
    picture.setAttribute('role','img');
    picture.setAttribute('aria-label',P9_STUDIO_COPY.scenePreview.sceneDescriptions[scene] || SCENE_LABELS[scene]);
    return picture;
  }
  function postcardMarkup(doc,scene) {
    if (!doc || !doc.createElementNS) return '';
    var picture=postcardPicture(doc,scene);
    return picture ? sanitizeSvgMarkup(serializeSvgNode(picture)) : '';
  }

  function buildPrintableTrailPostcardHtml(postcard, optDoc, opts) {
    var p = postcard && typeof postcard === 'object' ? postcard : {};
    var o = opts || {};
    var sceneKey = VALID_PASSAGE_SCENES.indexOf(p.scene) >= 0 ? p.scene : 'pond';
    var design = savedDesign(p.design), studio = design && WORLD_STUDIOS[design.world];
    var sceneLabel = studio ? studio.title : cleanStr(SCENE_LABELS[sceneKey] || 'Story Trail Scene', 60);
    if (design) sceneKey = design.world;
    var caption = cleanStr(p.caption || (studio ? studio.caption : 'Greetings from Wordwright\'s Cottage! I explored the trail today.'), 240);
    var seasonObj = getActiveSeason(o.seasonPref || p.season || 'auto');
    var renderDoc = optDoc || (root && root.document) || null;
    var svgMarkup = design && renderDoc ? designMarkup(renderDoc,design) : postcardMarkup(renderDoc,sceneKey);
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src data:; connect-src \'none\'; object-src \'none\'; form-action \'none\'; base-uri \'none\'">' +
      '<meta name="referrer" content="no-referrer">' +
      '<title>Postcard from the Trail — ' + escHtml(sceneLabel) + '</title><style>' +
      '@page{size:letter landscape;margin:0.5in;}*{box-sizing:border-box;}' +
      'body{margin:0;padding:20px;background:#f7f2e4;color:#1e2f28;font-family:Georgia,"Palatino Linotype",serif;}' +
      '.card{max-width:680px;margin:0 auto;background:#fffdf8;border:2.5px solid #6b543c;border-radius:14px;padding:18px;box-shadow:0 6px 20px rgba(45,32,18,0.12);}' +
      '.card-head{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;font-family:system-ui,-apple-system,sans-serif;}' +
      '.card{overflow-wrap:anywhere}.card h1{font-size:1.32rem;margin:0}.pattern{font:600 1rem/1.55 system-ui,sans-serif;margin:12px 0 0}' +
      '@media(max-width:32rem){body{padding:6px}.card{padding:10px}}@media print{body{padding:0}.card{box-shadow:none;break-inside:avoid}}' +
      '@media(forced-colors:active){.art svg{forced-color-adjust:none}}' +
      '.stamp{border:2px dashed #146153;border-radius:8px;padding:4px 10px;font-size:0.8rem;font-weight:700;color:#146153;background:#eaf5f0;}' +
      '.art svg{display:block;width:100%;height:auto;border:2px solid #8a7357;border-radius:10px;}' +
      '.art svg *{animation:none !important;transition:none !important;}' +
      '.note{margin:14px 0 10px;padding:12px 14px;border-left:4px solid #146153;background:#fbf8ef;font-size:1.12rem;line-height:1.55;}' +
      '.foot{margin:0;font-family:system-ui,-apple-system,sans-serif;font-size:0.78rem;color:#5a4636;display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;}' +
      '</style></head><body><main class="card" data-st-printable-trail-postcard="1" data-st-postcard-scene="' + escHtml(sceneKey) + '">' +
      '<header class="card-head"><h1>Postcard from the Trail · ' + escHtml(sceneLabel) + '</h1><span class="stamp">' + escHtml(seasonObj.label) + ' · ' + escHtml(seasonObj.keepsake) + '</span></header>' +
      '<div class="art">' + svgMarkup + '</div>' +
      (design ? '<p class="pattern">' + escHtml(describeDesign(design.world,design.marks)) + '</p>' : '') +
      '<blockquote dir="auto" class="note">' + escHtml(caption) + '</blockquote>' +
      '<p class="foot"><span>Wordwright\'s Cottage Keepsake</span><span>Offline · Zero student personal data required. Check your message before sharing.</span></p>' +
      '</main></body></html>';
  }

  // Printable 4-page student-authored "My Adventures in Wordwright's Valley" keepsake booklet.
  // Combines up to 4 saved Trail Postcards (strict zero-script CSP, zero PII).
  function buildPrintableMyTrailBookHtml(cottageState, optDoc, opts) {
    var st = normalizeCottageObj(cottageState);
    var o = opts || {};
    var comp = COMPANION_BY_ID[st.companion] || COMPANIONS[0];
    var seasonObj = getActiveSeason(o.seasonPref || st.seasonPref || 'auto');
    var chapter = getCottageChapter(st);
    var renderDoc = optDoc || (root && root.document) || null;
    var cards = (Array.isArray(o.postcards) && o.postcards.length ? o.postcards : st.postcards || []).slice(0, 4);
    if (!cards.length) {
      cards = [
        { scene: 'pond', caption: 'I walked the brook path and listened for clues along the water.' },
        { scene: 'lighthouse', caption: 'At the harbor tower, I helped keep the signal lantern shining bright.' }
      ];
    }
    var pagesHtml = cards.map(function (pc, idx) {
      var sc = VALID_PASSAGE_SCENES.indexOf(pc.scene) >= 0 ? pc.scene : 'pond';
      var design = savedDesign(pc.design);
      var lbl = design ? WORLD_STUDIOS[design.world].title : cleanStr(SCENE_LABELS[sc] || 'Story Trail Scene', 60);
      var cap = cleanStr(pc.caption || 'Greetings from Wordwright\'s Valley!', 240);
      var svgMarkup = design && renderDoc ? designMarkup(renderDoc,design) : postcardMarkup(renderDoc,sc);
      return '<section class="book-page" data-st-mybook-page="' + (idx + 1) + '">' +
        '<header class="pg-head"><span class="pg-num">Page ' + (idx + 1) + ' of ' + cards.length + '</span><span class="pg-scene">' + escHtml(lbl) + '</span></header>' +
        '<div class="pg-art">' + svgMarkup + '</div>' +
        (design ? '<p class="pattern">' + escHtml(describeDesign(design.world,design.marks)) + '</p>' : '') +
        '<p dir="auto" class="pg-cap">' + escHtml(cap) + '</p>' +
        '</section>';
    }).join('');
    var stamps = (st.crossovers || []).map(function (cid) { return CROSSOVER_BY_ID[cid] ? CROSSOVER_BY_ID[cid].stamp : ''; }).filter(Boolean);
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src data:; connect-src \'none\'; object-src \'none\'; form-action \'none\'; base-uri \'none\'">' +
      '<meta name="referrer" content="no-referrer">' +
      '<title>My Adventures in Wordwright\'s Valley — Keepsake Storybook</title><style>' +
      '@page{size:letter;margin:0.45in;}*{box-sizing:border-box;}' +
      'body{margin:0;padding:18px;background:#f7f2e4;color:#1e2f28;font-family:Georgia,"Palatino Linotype",serif;line-height:1.45;}' +
      '.wrap{max-width:780px;margin:0 auto;}' +
      '.cover,.book-page,.back{background:#fffdf8;border:2px solid #594633;border-radius:14px;padding:18px 20px;margin-bottom:14px;break-inside:avoid;}' +
      '.cover{border-color:#146153;background:linear-gradient(180deg,#f5fbf8 0%,#fffdf8 100%);}' +
      'h1{margin:6px 0 4px;font-size:1.55rem;color:#14493d;}' +
      '.badge{display:inline-block;font-family:system-ui,-apple-system,sans-serif;font-size:0.78rem;font-weight:700;padding:3px 10px;border-radius:999px;background:#146153;color:#fffdf6;}' +
      '.meta{margin:6px 0 0;font-family:system-ui,-apple-system,sans-serif;font-size:0.86rem;color:#4a3c2e;}' +
      '.pg-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-family:system-ui,-apple-system,sans-serif;font-size:0.82rem;color:#4a3c2e;font-weight:700;}' +
      '.pg-art svg{display:block;width:100%;max-height:250px;height:auto;border:1.5px solid #8a7357;border-radius:10px;}' +
      '.pg-art svg *{animation:none !important;transition:none !important;}' +
      '.pg-cap{margin:10px 0 0;padding:10px 12px;border-left:4px solid #146153;background:#fbf8ef;font-size:1.08rem;}' +
      '.stamps{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0;font-family:system-ui,-apple-system,sans-serif;}' +
      '.stamp-pill{border:1.5px solid #8c5c19;border-radius:999px;padding:2px 10px;background:#fce8b2;color:#38240c;font-size:0.8rem;font-weight:700;}' +
      '.foot{margin:10px 0 0;font-family:system-ui,-apple-system,sans-serif;font-size:0.76rem;color:#5a4636;}' +
      '.wrap{overflow-wrap:anywhere}.pattern{font:600 1rem/1.5 system-ui,sans-serif;margin-bottom:0}.pg-head{flex-wrap:wrap;gap:.5rem}' +
      '@media(forced-colors:active){.pg-art svg{forced-color-adjust:none}}' +
      '@media print{body{background:#fff;padding:0;}.cover,.book-page,.back{margin-bottom:10px;}}' +
      '</style></head><body><main class="wrap" data-st-printable-mybook="1">' +
      '<section class="cover" data-st-mybook-cover="1"><span class="badge">' + escHtml(seasonObj.label) + ' · ' + escHtml(chapter.title) + '</span>' +
      '<h1>My Adventures in Wordwright\'s Valley</h1>' +
      '<p class="meta">Author: ________________________ &nbsp;&nbsp; Trail Companion: ' + escHtml(comp.name) + ' &nbsp;&middot;&nbsp; Day ' + st.day + '</p></section>' +
      pagesHtml +
      '<section class="back" data-st-mybook-back="1"><h2>My Trail Reflection</h2>' +
      (stamps.length ? ('<div class="stamps">' + stamps.map(function (s) { return '<span class="stamp-pill">★ ' + escHtml(s) + '</span>'; }).join('') + '</div>') : '') +
      '<p>One thing I am proud of from this adventure: __________________________________________________</p>' +
      '<p class="foot">Made offline with Wordwright\'s Cottage · Zero accounts · Zero student personal data required. Check your messages before sharing.</p></section>' +
      '</main></body></html>';
  }

  function buildPrintPassageButton(doc, opts) {
    var o = opts || {};
    var btn = htmlEl(doc, 'button', o.className || 'st-audio-btn st-print-passage-btn', o.label || UDL_STUDIO_COPY.printPassage.buttonLabel);
    btn.type = 'button';
    btn.setAttribute('data-st-practice', 'print-passage');
    btn.setAttribute('aria-label', UDL_STUDIO_COPY.printPassage.ariaLabel);
    btn.title = UDL_STUDIO_COPY.printPassage.ariaLabel;
    btn.addEventListener('click', function () {
      var task = typeof o.getTask === 'function' ? o.getTask() : o.task;
      if (!task) return;
      var htmlStr = typeof o.buildHtml === 'function' ? o.buildHtml(task) : buildPrintablePassageHtml(task, doc, o);
      if (!htmlStr) return;
      var slug = String(task.id || 'passage').replace(/[^a-z0-9_-]+/gi, '-').toLowerCase();
      var fname = slug + '-story-sheet.html';
      if (typeof o.onDownload === 'function') o.onDownload(fname, htmlStr, task);
      if (typeof o.announce === 'function') o.announce('Saved printable story sheet for ' + cleanStr(task.title || 'this passage', 60) + '.');
    });
    return btn;
  }

  var SMOOTH_READING_STARS_COPY = {
    groupAriaLabel: 'Smooth reading practice stars',
    heading: 'Practice reading smoothly',
    helper: 'Read the passage up to three times at your own cozy pace and tap a star after each read.',
    stars: [
      { id: 'read-1', index: 1, label: '1st read', ariaCheck: 'Mark 1st read star', ariaUncheck: 'Unmark 1st read star', tip: 'Nice start! Read once to see what happens in the story.' },
      { id: 'read-2', index: 2, label: '2nd read', ariaCheck: 'Mark 2nd read star', ariaUncheck: 'Unmark 2nd read star', tip: 'Second read done! Words feel even smoother the second time through.' },
      { id: 'read-3', index: 3, label: 'Smooth read', ariaCheck: 'Mark Smooth read star', ariaUncheck: 'Unmark Smooth read star', tip: 'Smooth and steady! You read with clear expression.' }
    ],
    allDoneBanner: 'Three golden stars! You read smoothly and steadily from start to finish.',
    allDoneAnnounce: 'All three smooth reading stars earned! Wonderful steady reading.',
    countTemplate: '{n} of 3 smooth reading stars',
    partnerTimer: {
      startLabel: 'Partner timer (1 min)',
      pauseLabel: 'Pause timer',
      resumeLabel: 'Resume timer',
      resetLabel: 'Reset',
      ariaLabel: 'Quiet partner reading timer',
      helperNote: 'Gentle chime when time is up \u2014 read smoothly at your own pace, no rush.',
      runningStatus: 'Timer running quietly \u2014 read smoothly at your own pace.',
      pausedStatus: 'Timer paused \u2014 take a breath whenever you like.',
      doneStatus: 'Time is up! Gentle chime \u2014 finish your sentence calmly and tap a star.'
    }
  };
  var PORTFOLIO_COPY = {
    openBtnLabel: 'Progress',
    openBtnAria: 'Open local progress portfolio',
    dialogTitle: 'My Trail Progress',
    privacyNotice: 'Saved in this browser. Check the lesson content and selected cottage before sharing a file.',
    tabs: { student: 'Student growth', teacher: 'Teacher summary & backup' },
    studentTab: {
      heading: 'How your reading and trails are growing',
      sessionsLabel: 'Completed sessions',
      activeDaysLabel: 'Active days',
      starsLabel: 'Smooth reading stars',
      pathwaysLabel: 'Valley pathways walked',
      subjectsHeading: 'First-try progress by subject',
      bandsHeading: 'Animated reading passages',
      shelvesHeading: 'Story shelves explored',
      nextStepHeading: 'Suggested next stop',
      emptyState: 'Walk your first trail or read a passage to watch your progress grow!'
    },
    teacherTab: {
      heading: 'Teacher summary & local backup',
      intro: 'Review local progress counts, print a paper summary, or save a backup file to this computer.',
      printBtnLabel: 'Print progress report (.html)',
      exportBtnLabel: 'Download backup (.json)',
      importBtnLabel: 'Restore backup (.json)',
      exportEncryptedSuccess: 'Saved passcode-protected progress backup file.',
      exportPlainSuccess: 'Saved local progress backup file.',
      importSuccess: 'Restored local progress from backup file.',
      importWrongPasscode: 'That passcode did not unlock this backup file. Please check it and try again.',
      importInvalid: 'Could not read that backup file. Please choose a Story Trail progress backup (.json).'
    },
    passcode: {
      sectionHeading: 'Optional teacher passcode (this browser only)',
      sectionNote: 'Student play and Student growth stay 100% open. A passcode only locks Teacher summary & backup and protects backup files.',
      setupPrompt: 'Choose a short passcode (at least 4 letters or numbers) to lock teacher tools on this device.',
      inputPlaceholder: 'Enter passcode',
      confirmPlaceholder: 'Re-enter passcode',
      setBtnLabel: 'Set passcode',
      unlockPrompt: 'Enter your teacher passcode to open Teacher summary & backup.',
      unlockBtnLabel: 'Unlock teacher tab',
      lockNowLabel: 'Lock teacher tab',
      clearBtnLabel: 'Remove passcode',
      tooShortError: 'Please choose a passcode with at least 4 characters.',
      mismatchError: 'Those two passcodes do not match yet \u2014 try entering them again.',
      wrongCodeError: 'That passcode did not match. Please try again.',
      setSuccess: 'Teacher passcode saved for this browser.',
      clearedSuccess: 'Teacher passcode removed. Teacher summary & backup is now open.',
      unlockedSuccess: 'Teacher summary & backup unlocked for this visit.',
      fileProtocolNotice: 'Opened from a local file without browser lock support \u2014 backups will save as plain local JSON on this device.'
    },
    report: {
      title: 'Wordwright\u2019s Cottage \u2014 Local Progress Summary',
      subtitle: 'Paper-ready growth snapshot \u2014 fill in name and date by hand if needed.',
      footerNote: '100% offline printable report \u2014 no student names or data stored online.'
    }
  };
  var CUSTOM_LIBRARY_COPY = {
    heading: 'Saved custom passages (up to 5)',
    helper: 'Save up to 5 class reading passages in this browser so you can reuse or share them offline.',
    saveBtnLabel: 'Save to library',
    loadBtnLabel: 'Load',
    removeBtnLabel: 'Remove',
    exportBtnLabel: 'Export library (.json)',
    importBtnLabel: 'Import (.json)',
    emptyHelper: 'No saved custom passages yet. Type a passage above and choose Save to library to keep it ready for later.',
    savedStatus: 'Saved \u201c{title}\u201d to your custom passage library ({count} of 5).',
    loadedStatus: 'Loaded \u201c{title}\u201d into the passage editor.',
    removedStatus: 'Removed \u201c{title}\u201d from your custom passage library.',
    fullNotice: 'Library holds up to 5 passages. Remove one or update an existing title to save another.',
    exportSuccess: 'Exported {count} saved custom passage(s) to a local JSON file.',
    importSuccess: 'Imported {count} custom passage(s) into your library.',
    importInvalid: 'Could not read that file. Choose a custom passage library (.json) exported from Story Trail.',
    bundleConfirm: 'Bundled \u201c{title}\u201d with its animated scene for the next offline student file.',
    countBadge: '{count} / 5 saved'
  };
  var PRINTABLE_MINI_SHEET_COPY = {
    mathPrintBtn: 'Print math sheet',
    mathPrintAria: 'Download printable illustrated math story sheet',
    sentencePrintBtn: 'Print sentence sheet',
    sentencePrintAria: 'Download printable illustrated sentence sheet'
  };

  var LOCK_STORE_KEY = 'alloflow-story-trail-lock/1';
  var CUSTOM_LIB_STORE_KEY = 'alloflow-story-trail-custom-lib/1';
  var MAX_PROGRESS_ENTRIES = 200;
  var MAX_SAVED_CUSTOM_PASSAGES = 5;
  var PBKDF2_ITERATIONS = 100000;
  var VALID_PROGRESS_KINDS = ['trail', 'read', 'math', 'sentence', 'book', 'sound'];
  var VALID_PROGRESS_SUBJECTS = ['phonics', 'vocab', 'math'];
  var VALID_PROGRESS_BANDS = ['early', 'growing', 'fluent', 'custom'];
  var STRICT_PRINT_CSP = "default-src 'none'; style-src 'unsafe-inline'; img-src data:; script-src 'none'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";

  function todayDateKeyP8() {
    var d = new Date();
    var y = d.getFullYear(), m = String(d.getMonth() + 1), day = String(d.getDate());
    return y + '-' + (m.length < 2 ? '0' + m : m) + '-' + (day.length < 2 ? '0' + day : day);
  }
  function safeDateKeyP8(raw) {
    var s = cleanStr(raw, 16);
    return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : todayDateKeyP8();
  }
  function splitTextSentencesP8(text) {
    var clean = cleanStr(text, 600);
    if (!clean) return [];
    var parts = clean.match(/[^.!?]+[.!?]+[\u201D"']?/g);
    if (!parts || !parts.length) return [clean];
    return parts.map(function (p) { return p.trim(); }).filter(Boolean);
  }

  function attachStorybookUdlControls(doc, opts) {
    var o = opts || {};
    var mode = o.mode === 'paragraph' ? 'paragraph' : 'rows';
    var linesEl = o.linesContainer || null;
    var paragraphHost = o.paragraphEl || null;
    var mirrorRowsEl = null;
    var activeSentences = Array.isArray(o.sentences) ? o.sentences.slice() : splitTextSentencesP8(o.text || '');

    if (mode === 'paragraph') {
      mirrorRowsEl = htmlEl(doc, 'div', 'st-book-text st-reading-lines st-sound-udl-lines');
      mirrorRowsEl.setAttribute('data-st-sound-udl-lines', '1');
      mirrorRowsEl.hidden = true;
      if (paragraphHost && paragraphHost.parentNode) paragraphHost.parentNode.insertBefore(mirrorRowsEl, paragraphHost.nextSibling);
      linesEl = mirrorRowsEl;
    } else if (linesEl && linesEl.classList && !linesEl.classList.contains('st-reading-lines')) {
      linesEl.classList.add('st-reading-lines');
    }

    var studio = null, focusBtn = null;
    function syncParagraphDisplay() {
      if (mode !== 'paragraph' || !mirrorRowsEl) return;
      var anyOn = (studio && studio.isOn()) || (focusBtn && focusBtn.__stIsFocusGuideOn && focusBtn.__stIsFocusGuideOn());
      mirrorRowsEl.hidden = !anyOn;
      if (paragraphHost) paragraphHost.hidden = !!anyOn;
    }
    function populateParagraphRows(sentences) {
      if (mode !== 'paragraph' || !mirrorRowsEl) return;
      while (mirrorRowsEl.firstChild) mirrorRowsEl.removeChild(mirrorRowsEl.firstChild);
      sentences.forEach(function (sent, idx) {
        var rowWrap = htmlEl(doc, 'div', 'st-reading-row st-sound-udl-row');
        rowWrap.setAttribute('data-st-sound-udl-row', String(idx));
        var staticLine = htmlEl(doc, 'div', 'st-book-line st-sound-udl-static');
        staticLine.setAttribute('tabindex', '0');
        var num = htmlEl(doc, 'span', 'st-line-number', String(idx + 1));
        num.setAttribute('aria-hidden', 'true');
        staticLine.appendChild(num);
        staticLine.appendChild(htmlEl(doc, 'span', '', sent));
        rowWrap.appendChild(staticLine);
        mirrorRowsEl.appendChild(rowWrap);
      });
    }

    studio = buildWordHelpStudio(doc, {
      container: o.container || linesEl,
      bannerText: o.bannerText || (mode === 'paragraph'
        ? 'Word help is on \u2014 tap any word in this story to hear it and see its sounds.'
        : 'Word help is on \u2014 tap any word to hear it and see its sounds. Turn off Word help to choose a story line.'),
      playWord: o.playWord,
      playPhrase: o.playPhrase,
      hasWordAudio: o.hasWordAudio,
      soundTiles: o.soundTiles,
      buildSoundBoxesEl: o.buildSoundBoxesEl,
      onPhonemeClick: o.onPhonemeClick,
      onBlendAll: o.onBlendAll,
      getWordSyllables: o.getWordSyllables,
      appendSyllableButtons: o.appendSyllableButtons,
      getHomeLang: o.getHomeLang,
      homeLang: o.homeLang,
      playMouthCue: o.playMouthCue,
      playGlossary: o.playGlossary,
      playMorpheme: o.playMorpheme,
      playCognate: o.playCognate,
      wireRovingArrowKeys: o.wireRovingArrowKeys,
      announce: o.announce,
      onToggle: function (on) {
        syncParagraphDisplay();
        if (typeof o.onWordHelpToggle === 'function') o.onWordHelpToggle(on);
      }
    });
    focusBtn = buildFocusGuideButton(doc, {
      linesContainer: linesEl,
      announce: o.announce,
      onToggle: function (on) {
        syncParagraphDisplay();
        if (typeof o.onFocusGuideToggle === 'function') o.onFocusGuideToggle(on);
      }
    });
    if (o.toolsContainer && typeof o.toolsContainer.appendChild === 'function') {
      o.toolsContainer.appendChild(studio.toggleBtn);
      o.toolsContainer.appendChild(focusBtn);
    }
    if (o.trayAnchor && o.trayAnchor.parentNode) {
      o.trayAnchor.parentNode.insertBefore(studio.trayEl, o.trayAnchor.nextSibling);
    } else if (o.trayContainer && typeof o.trayContainer.appendChild === 'function') {
      o.trayContainer.appendChild(studio.trayEl);
    }

    function refreshSentences(nextInput) {
      var list = Array.isArray(nextInput)
        ? nextInput.map(function (s) { return cleanStr(s, 260); }).filter(Boolean)
        : splitTextSentencesP8(nextInput);
      activeSentences = list;
      if (mode === 'paragraph') populateParagraphRows(list);
      if (linesEl) {
        studio.renderWordRows(linesEl, list);
        focusBtn.__stAttachFocusRows(linesEl);
      }
      syncParagraphDisplay();
      return list.length;
    }
    refreshSentences(activeSentences);

    var keyHandler = null;
    if (o.dialogEl && typeof o.dialogEl.addEventListener === 'function') {
      keyHandler = function (e) {
        if (e.defaultPrevented || e.metaKey || e.altKey || e.ctrlKey || e.repeat) return;
        if (o.dialogEl.getAttribute && o.dialogEl.getAttribute('data-st-phase') === 'one-line') return;
        var tag = e.target && e.target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        if (e.key === 'w' || e.key === 'W') {
          if (!studio.toggleBtn.hidden && !studio.toggleBtn.disabled) { e.preventDefault(); studio.toggleBtn.click(); }
        } else if (e.key === 'g' || e.key === 'G') {
          if (!focusBtn.hidden && !focusBtn.disabled) { e.preventDefault(); focusBtn.click(); }
        }
      };
      o.dialogEl.addEventListener('keydown', keyHandler);
    }

    function setSpotlight(idx) {
      if (focusBtn && typeof focusBtn.__stSetSpotlight === 'function') focusBtn.__stSetSpotlight(idx);
    }
    function cleanup() {
      studio.clear();
      if (focusBtn && typeof focusBtn.__stSetFocusGuide === 'function') focusBtn.__stSetFocusGuide(false);
      if (keyHandler && o.dialogEl && typeof o.dialogEl.removeEventListener === 'function') {
        o.dialogEl.removeEventListener('keydown', keyHandler);
        keyHandler = null;
      }
      syncParagraphDisplay();
    }
    return { studio: studio, wordHelpBtn: studio.toggleBtn, trayEl: studio.trayEl, focusBtn: focusBtn, linesEl: linesEl, refreshSentences: refreshSentences, setSpotlight: setSpotlight, cleanup: cleanup };
  }

  var P9_STUDIO_COPY = {
    scenePreview: {
      heading: 'Live animated scene preview',
      playBtn: 'Preview animation',
      stopBtn: 'Stop preview',
      reducedNote: 'Calm motion is on \u2014 showing a steady picture of this scene.',
      beatPrefix: 'Beat {n} of {total}',
      sceneDescriptions: {
        pond: 'A sunny woodland pond with a quiet frog, splashing ripples, and shady lily pads.',
        bee: 'A bright flower meadow where a scout honeybee dances home to her warm hive.',
        ice: 'Snowy mountain peaks where a slow glacier carves valleys and feeds blue streams.',
        seed: 'Dark garden soil where gentle rain wakes a tiny seed into a tall golden sunflower.',
        firefly: 'A twilight meadow where glowing fireflies blink like tiny floating lanterns at dusk.',
        tidepool: 'A rocky coastal pool filled with orange sea stars, a shell crab, kelp, and darting fish.',
        beaver: 'A swift forest creek where a busy builder stacks branches and mud into a calm pond.',
        watercycle: 'A wide blue lake, drifting silver clouds, and cool mountain rain flowing full circle.',
        owl: 'Quiet twilight pine woods where a silent owl glides beneath a bright round moon.',
        redhen: 'A sunny farm pond where a red hen rests on a wet log and lets a lucky bug go.',
        pinetrail: 'A shady pine trail where a green frog hops, slides, and curls up in soft grass.',
        kite: 'A windy blue lake with tall waves, two friends, and a wide kite on a long white rope.',
        rainbay: 'A gray, rainy bay with yellow coats, a green pier, and a warm window inside.',
        lighthouse: 'A rocky harbor where a tall lighthouse guides boats through a storm to a calm morning.',
        observatory: 'A hilltop garden and silver dome where the planets glow like tiny lanterns.',
        trailcrew: 'A steep mountain path where a crew sets stone steps across a rushing brook.',
        cityblocks: 'A hot city street that turns cool and green as new trees grow along the curb.',
        alewife: 'A spring river where silver fish climb a rocky fishway to reach a quiet pond.',
        treerings: 'A close look inside a tree trunk, where each ring keeps a record of the weather.',
        oysterreef: 'A stormy shoreline where a living oyster reef softens the waves.',
        sunnymat: 'A sunny yard where Sam finds a small map and a sleepy orange cat curls up on the mat.',
        treasuremap: 'A green park where Pip and Ben follow a tan map, dig in the mud, and dance.',
        shipshop: 'A bright dock with a ship shop, a shiny shell, and red ships that sail past a big rock.',
        quietroom: 'A classroom where echoes bounce off hard walls until soft panels make it calm.',
        library: 'A map of town libraries, shelves of books, and a library with its doors wide open.',
        skatepark: 'A town where kids ask for a skate park, workers dig and set steel bars, and everyone comes to the first day.',
        foodtruck: 'A small green food truck with a tiny kitchen, a long lunch line, and a chart of the meals that sold best.',
        goalkeeper: 'A green field where a keeper watches, steps, reaches, dives, and holds the ball tight.',
        gamelevel: 'A little robot in a game level that starts as gray blocks and ends with color, light, and sound.',
        firstrun: 'A lake path, a training chart, and a city street full of fans on race day.'
      }
    },
    multiCustom: {
      bundleAllCustomLabel: 'All saved custom passages',
      bundleAllCustomBtn: 'Bundle all saved custom passages',
      bundleAllCombinedLabel: 'All ' + ALL_READ_IDS.length + ' built-in + custom passages',
      bundleAllCustomCount: 'All {n} saved custom passages',
      bundleAllCombinedCount: 'All ' + ALL_READ_IDS.length + ' built-in + {n} custom passages',
      statusBundledCustomAll: 'Added all {n} saved custom passages to the next offline student file.',
      statusBundledCombined: 'Added all ' + ALL_READ_IDS.length + ' animated passages plus {n} saved custom passage(s) to the next offline student file.',
      emptyLibraryNote: 'Save at least one custom passage to bundle your custom library offline.',
      offlineShelfHint: 'Tap any custom passage card below to read, listen, and explore its animated beats.'
    },
    soundPrint: {
      buttonLabel: 'Print sound story',
      buttonAria: 'Download printable illustrated sound story sheet',
      sheetSubtitle: 'Read the story, spot the one sound that changed, and pick your favorite ending.',
      beforeLabel: 'Before the sound change',
      afterLabel: 'After the sound change',
      swapHeading: 'Sound change box',
      pagesHeading: 'Story pages',
      endingsHeading: 'Choose your ending',
      questionHeading: 'Think about the story',
      retellHeading: 'Partner retell',
      keyHeading: 'Teacher answer key (fold or tuck back before handing out)',
      footerNote: '100% offline printable sound story \u2014 no student names stored.'
    },
    progressBridge: {
      openLinkLabel: 'Open My Reading & Math Progress',
      openLinkAria: 'Open My Reading and Math Progress page in this browser',
      exportBtnLabel: 'Export summary for My Reading & Math Progress (.json)',
      exportSuccess: 'Saved local progress summary for My Reading & Math Progress.',
      bridgeNote: 'View this trail alongside your other local Packets activities on this same device.'
    }
  };

  function getScenePreviewDescription(sceneId) {
    var map = P9_STUDIO_COPY.scenePreview.sceneDescriptions;
    return map[sceneId] || map.pond;
  }

  var PREVIEW_SCENE_META = {
    pond:       { label: 'Pond & frog',            beats: [0, 2, 5], marks: [0, 3.6, 7.2, 10.8, 14.4, 18.0], duration: 21.6 },
    bee:        { label: 'Meadow & bee',           beats: [0, 1, 3], marks: [0, 3.6, 7.2, 10.8],             duration: 14.4 },
    ice:        { label: 'Mountain glacier',       beats: [0, 2, 5], marks: [0, 3.6, 7.2, 10.8, 14.4, 18.0], duration: 21.6 },
    seed:       { label: 'Sprouting seed',         beats: [0, 2, 5], marks: [0, 3.6, 7.2, 10.8, 14.4, 18.0], duration: 21.6 },
    firefly:    { label: 'Firefly night',          beats: [0, 2, 5], marks: [0, 3.6, 7.2, 10.8, 14.4, 18.0], duration: 21.6 },
    tidepool:   { label: 'Coastal tide pool',      beats: [0, 2, 5], marks: [0, 3.6, 7.2, 10.8, 14.4, 18.0], duration: 21.6 },
    beaver:     { label: 'Forest stream & beaver', beats: [0, 2, 5], marks: [0, 3.6, 7.2, 10.8, 14.4, 18.0], duration: 21.6 },
    watercycle: { label: 'Cloud & water cycle',    beats: [0, 2, 5], marks: [0, 3.6, 7.2, 10.8, 14.4, 18.0], duration: 21.6 },
    owl:        { label: 'Pine woods & owl',       beats: [0, 2, 5], marks: [0, 3.6, 7.2, 10.8, 14.4, 18.0], duration: 21.6 }
  };

  function createLiveScenePreviewController(doc, hostEl, opts) {
    var o = opts || {};
    var win = o.win || (doc && doc.defaultView) || null;
    var readingFrameFn = o.readingFrame || readingFrame;
    var animateFn = o.animateReadingFrame || animateReadingFrame;
    var previewRate = Number(o.rate) > 0 ? Number(o.rate) : 1.6;
    var beatGapMs = typeof o.beatGapMs === 'number' ? Math.max(0, o.beatGapMs) : 200;
    var currentScene = PREVIEW_SCENE_META[o.initialScene] ? o.initialScene : 'pond';
    var playing = false, destroyed = false, cancelFrame = null, gapTimer = 0, currentCtrl = null, currentBeatPos = 0;

    function clearElP9(node) {
      while (node && node.firstChild) node.removeChild(node.firstChild);
    }
    function motionAllowed() {
      if (typeof o.motionOkayFn === 'function') return !!o.motionOkayFn();
      if (win && typeof win.matchMedia === 'function') {
        try { if (win.matchMedia('(prefers-reduced-motion: reduce)').matches) return false; } catch (_) {}
      }
      return true;
    }
    function clearTimers() {
      if (gapTimer && win && typeof win.clearTimeout === 'function') {
        try { win.clearTimeout(gapTimer); } catch (_) {}
      }
      gapTimer = 0;
      if (typeof cancelFrame === 'function') {
        var fn = cancelFrame; cancelFrame = null;
        try { fn(); } catch (_) {}
      }
    }

    clearElP9(hostEl);
    if (hostEl.classList) hostEl.classList.add('st-scene-preview');
    else hostEl.className = (hostEl.className ? hostEl.className + ' ' : '') + 'st-scene-preview';
    var stageEl = htmlEl(doc, 'div', 'st-scene-preview-stage');
    stageEl.setAttribute('data-st-preview-stage', '1');
    var descEl = htmlEl(doc, 'p', 'st-scene-preview-desc', getScenePreviewDescription(currentScene));
    descEl.setAttribute('data-st-preview-desc', '1');
    var barEl = htmlEl(doc, 'div', 'st-scene-preview-bar');
    var beatEl = htmlEl(doc, 'span', 'st-scene-preview-beat', '');
    beatEl.setAttribute('data-st-preview-beat', '1');
    beatEl.setAttribute('aria-live', 'polite');
    var playBtn = htmlEl(doc, 'button', 'st-btn st-scene-preview-btn', P9_STUDIO_COPY.scenePreview.playBtn);
    playBtn.type = 'button';
    playBtn.setAttribute('data-st-preview-play', '1');
    barEl.appendChild(beatEl);
    barEl.appendChild(playBtn);
    hostEl.appendChild(stageEl);
    hostEl.appendChild(descEl);
    hostEl.appendChild(barEl);

    function buildSyntheticTask(sceneId) {
      var meta = PREVIEW_SCENE_META[sceneId] || PREVIEW_SCENE_META.pond;
      return { id: 'preview-' + sceneId, kind: 'read', title: meta.label, data: { title: meta.label, picture: sceneId, marks: meta.marks.slice(), duration: meta.duration } };
    }
    function updateControls() {
      var meta = PREVIEW_SCENE_META[currentScene] || PREVIEW_SCENE_META.pond;
      var ok = motionAllowed();
      beatEl.textContent = 'Beat ' + (currentBeatPos + 1) + ' of ' + meta.beats.length + ' \u00b7 ' + meta.label;
      descEl.textContent = ok ? getScenePreviewDescription(currentScene) : (getScenePreviewDescription(currentScene) + ' ' + P9_STUDIO_COPY.scenePreview.reducedNote);
      hostEl.setAttribute('data-st-preview-scene', currentScene);
      hostEl.setAttribute('data-st-preview-playing', playing ? '1' : '0');
      if (!ok) {
        playBtn.disabled = true;
        playBtn.setAttribute('data-st-anim-disabled', '1');
        playBtn.setAttribute('aria-pressed', 'false');
        playBtn.textContent = 'Preview paused';
      } else {
        playBtn.disabled = false;
        playBtn.removeAttribute('data-st-anim-disabled');
        playBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
        playBtn.textContent = playing ? P9_STUDIO_COPY.scenePreview.stopBtn : P9_STUDIO_COPY.scenePreview.playBtn;
      }
    }
    function renderBeat(beatIdx) {
      var meta = PREVIEW_SCENE_META[currentScene] || PREVIEW_SCENE_META.pond;
      var clampedPos = Math.max(0, Math.min(meta.beats.length - 1, beatIdx));
      currentBeatPos = clampedPos;
      var lineIndex = meta.beats[clampedPos];
      clearElP9(stageEl);
      currentCtrl = null;
      if (typeof readingFrameFn === 'function') {
        currentCtrl = readingFrameFn(doc, buildSyntheticTask(currentScene), lineIndex);
        if (currentCtrl && currentCtrl.svg) {
          if (typeof currentCtrl.still === 'function') currentCtrl.still();
          stageEl.appendChild(currentCtrl.svg);
        }
      }
      updateControls();
      return { lineIndex: lineIndex, meta: meta };
    }
    function stop() {
      clearTimers();
      playing = false;
      if (currentCtrl && typeof currentCtrl.still === 'function') currentCtrl.still();
      updateControls();
    }
    function runStep(stepIdx) {
      if (destroyed || !playing) return;
      var meta = PREVIEW_SCENE_META[currentScene] || PREVIEW_SCENE_META.pond;
      if (!motionAllowed() || stepIdx >= meta.beats.length) { stop(); return; }
      var info = renderBeat(stepIdx);
      var startSec = meta.marks[info.lineIndex] || 0;
      var endSec = meta.marks[info.lineIndex + 1] || meta.duration || (startSec + 3.6);
      if (currentCtrl && typeof animateFn === 'function') {
        cancelFrame = animateFn(currentCtrl, startSec, endSec, previewRate, win, motionAllowed, function (completed) {
          cancelFrame = null;
          if (destroyed || !playing || !completed) { if (playing) stop(); return; }
          if (stepIdx + 1 >= meta.beats.length) { stop(); return; }
          if (win && typeof win.setTimeout === 'function' && beatGapMs > 0) {
            gapTimer = win.setTimeout(function () { gapTimer = 0; runStep(stepIdx + 1); }, beatGapMs);
          } else {
            runStep(stepIdx + 1);
          }
        });
      } else {
        stop();
      }
    }
    function play() {
      if (destroyed) return;
      if (!motionAllowed()) { stop(); return; }
      clearTimers();
      playing = true;
      updateControls();
      runStep(0);
    }
    function setScene(sceneId) {
      if (destroyed) return;
      stop();
      currentScene = PREVIEW_SCENE_META[sceneId] ? sceneId : 'pond';
      var meta = PREVIEW_SCENE_META[currentScene];
      renderBeat(motionAllowed() ? 0 : (meta.beats.length - 1));
    }
    function onPlayClick() { if (playing) stop(); else play(); }
    if (playBtn.addEventListener) playBtn.addEventListener('click', onPlayClick);
    function destroy() {
      if (destroyed) return;
      destroyed = true;
      clearTimers();
      if (playBtn.removeEventListener) playBtn.removeEventListener('click', onPlayClick);
      clearElP9(hostEl);
    }
    var initMeta = PREVIEW_SCENE_META[currentScene];
    renderBeat(motionAllowed() ? 0 : (initMeta.beats.length - 1));
    return {
      setScene: setScene, play: play, stop: stop, destroy: destroy,
      getScene: function () { return currentScene; },
      isPlaying: function () { return playing; },
      syncMotion: updateControls
    };
  }

  function buildSoundSwapArrowSvg(doc, helpers) {
    var makeEl = (helpers && typeof helpers.svgEl === 'function') ? helpers.svgEl : svgEl;
    var svg = makeEl(doc, 'svg', {
      viewBox: '0 0 44 24',
      width: 44,
      height: 24,
      class: 'st-sound-swap-arrow',
      'data-st-sound-swap-arrow': '1',
      'aria-hidden': 'true',
      focusable: 'false'
    });
    svg.appendChild(makeEl(doc, 'rect', {
      x: 1, y: 2, width: 42, height: 20, rx: 10,
      fill: '#fff6dc', stroke: '#b89458', 'stroke-width': 1.5
    }));
    svg.appendChild(makeEl(doc, 'path', {
      d: 'M10 12H31M25 6.5L32 12L25 17.5',
      fill: 'none', stroke: '#146153', 'stroke-width': 2.6,
      'stroke-linecap': 'round', 'stroke-linejoin': 'round'
    }));
    svg.appendChild(makeEl(doc, 'circle', {
      cx: 10, cy: 12, r: 2.1,
      fill: '#f2b73b', stroke: '#7c4b14', 'stroke-width': 0.8
    }));
    return svg;
  }

  function buildPrintableSoundStoryHtml(id, optDoc, opts) {
    var o = opts || {};
    var storyId = cleanStr(id, 24).toLowerCase();
    if (!storyId || PROTO_BLOCK[storyId]) return '';
    var storyMap = o.SOUND_STORIES || SOUND_STORIES;
    var story = o.story || (storyMap && storyMap[storyId]) || null;
    if (!story || !Array.isArray(story.pages) || !story.pages.length) return '';
    var challengeFn = typeof o.storyChallenge === 'function' ? o.storyChallenge : storyChallenge;
    function resolvePair(pairStr) {
      var res = null;
      try { res = challengeFn(pairStr); } catch (_) { res = null; }
      if (res && typeof res.from === 'string' && typeof res.to === 'string') return res;
      var parts = cleanStr(pairStr, 80).split(/\s+/).filter(Boolean);
      var fromW = parts[0] || '', toW = parts[1] || '';
      var op = toW.length > fromW.length ? 'add' : (toW.length < fromW.length ? 'remove' : 'substitute');
      return { from: fromW, to: toW, operation: op };
    }
    var sceneFn = typeof o.buildSoundScene === 'function' ? o.buildSoundScene : buildSoundScene;
    var renderDoc = optDoc || (root && root.document) || null;
    function opActionLbl(ch) {
      if (!ch) return 'Change one sound';
      if (ch.operation === 'add') return 'Add a sound';
      if (ch.operation === 'remove') return 'Take out a sound';
      return 'Change a sound';
    }
    function getSceneSvg(pageIdx, endingIdx, after) {
      if (pageIdx === 0 && !after && typeof o.beforeSvgMarkup === 'string') return sanitizeSvgMarkup(o.beforeSvgMarkup);
      if (pageIdx === 0 && after && typeof o.afterSvgMarkup === 'string') return sanitizeSvgMarkup(o.afterSvgMarkup);
      if (renderDoc && typeof sceneFn === 'function') {
        var node = sceneFn(renderDoc, storyId, pageIdx, endingIdx, after);
        if (node) return sanitizeSvgMarkup(serializeSvgNode(node));
      }
      return '';
    }
    var title = cleanStr(story.title, 80) || 'Sound Story';
    var skill = cleanStr(story.skill, 50) || 'Sound changes';
    var lesson = cleanStr(story.lesson, 200);
    var beforeSvg = getSceneSvg(0, 0, false);
    var afterSvg = getSceneSvg(0, 0, true);
    var arrowSvg = typeof o.swapArrowSvg === 'string'
      ? sanitizeSvgMarkup(o.swapArrowSvg)
      : (o.swapArrowSvg && o.swapArrowSvg.nodeType === 1
        ? sanitizeSvgMarkup(serializeSvgNode(o.swapArrowSvg))
        : (renderDoc ? sanitizeSvgMarkup(serializeSvgNode(buildSoundSwapArrowSvg(renderDoc))) : ''));
    var p0Ch = resolvePair(story.pages[0].pair);
    var featuredCompareHtml = (beforeSvg || afterSvg)
      ? ('<section class="compare-strip" aria-label="Before and after the first sound change">' +
         '<figure class="scene-box" data-st-print-sound-before="1">' + beforeSvg + '<figcaption><strong>Before:</strong> ' + escHtml(p0Ch.from) + '</figcaption></figure>' +
         '<div class="arrow-col" aria-hidden="true">' + (arrowSvg || '<span class="arrow-glyph">\u2192</span>') + '</div>' +
         '<figure class="scene-box" data-st-print-sound-after="1">' + afterSvg + '<figcaption><strong>After:</strong> ' + escHtml(p0Ch.to) + '</figcaption></figure>' +
         '</section>')
      : '';
    var swapKeys = [];
    var pagesHtml = story.pages.map(function (pg, idx) {
      var ch = resolvePair(pg.pair);
      var opLbl = opActionLbl(ch);
      swapKeys.push('Page ' + (idx + 1) + ': ' + ch.from + ' \u2192 ' + ch.to + ' (' + opLbl + ')');
      return '<article class="page-card" data-st-print-sound-page="' + idx + '">' +
        '<div class="page-top"><span class="page-tag">Page ' + (idx + 1) + '</span>' +
        '<span class="swap-pill"><strong>' + escHtml(ch.from) + '</strong> \u2192 <strong>' + escHtml(ch.to) + '</strong> <small>(' + escHtml(opLbl) + ')</small></span></div>' +
        '<p class="story-text">' + escHtml(cleanStr(pg.start, 240)) + '</p>' +
        '<p class="need-line"><em>Puzzle:</em> ' + escHtml(cleanStr(pg.need, 180)) + '</p>' +
        '<p class="story-text end-text">' + escHtml(cleanStr(pg.end, 260)) + '</p>' +
        '</article>';
    }).join('');
    var endings = Array.isArray(story.endings) ? story.endings : [];
    var endingsHtml = endings.map(function (endObj, ei) {
      var ch = resolvePair(endObj.pair);
      var lbl = cleanStr(endObj.label, 50) || ('Ending ' + (ei + 1));
      swapKeys.push('Ending ' + (ei + 1) + ' (' + lbl + '): ' + ch.from + ' \u2192 ' + ch.to);
      return '<article class="ending-card" data-st-print-sound-ending="' + ei + '">' +
        '<div class="page-top"><span class="chk">&#9744;</span> <strong>' + escHtml(lbl) + '</strong>' +
        '<span class="swap-pill">' + escHtml(ch.from) + ' \u2192 ' + escHtml(ch.to) + '</span></div>' +
        '<p class="story-text">' + escHtml(cleanStr(endObj.start, 220)) + ' ' + escHtml(cleanStr(endObj.end, 260)) + '</p>' +
        '</article>';
    }).join('');
    var askText = cleanStr(story.ask, 200);
    var correctAns = (Array.isArray(story.answers) && story.answers[0]) ? cleanStr(story.answers[0], 180) : '';
    var whyText = cleanStr(story.why, 240);
    var clueText = cleanStr(story.clue, 220);
    var retellText = cleanStr(story.retell, 240);
    var transferPair = cleanStr(story.transfer, 60);
    var readAloudLine = cleanStr(story.read, 180);
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; script-src \'none\'; connect-src \'none\'; object-src \'none\'; base-uri \'none\'; form-action \'none\'">' +
      '<meta name="referrer" content="no-referrer">' +
      '<title>' + escHtml(title) + ' \u2014 Printable Sound Story</title><style>' +
      '@page{size:letter;margin:0.42in;}*{box-sizing:border-box;}' +
      'body{font-family:Georgia,"Palatino Linotype",serif;color:#1e2f28;background:#fbf7ed;max-width:780px;margin:0 auto;padding:16px;line-height:1.42;}' +
      '.sheet{background:#fffdf9;border:2px solid #594633;border-radius:12px;padding:16px 18px;}' +
      'header{border-bottom:2px solid #d9cab0;padding-bottom:8px;margin-bottom:10px;}' +
      '.head-top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:8px;}' +
      'h1{margin:0;font-size:1.42rem;color:#14493d;}' +
      '.badges{display:flex;flex-wrap:wrap;gap:6px;font-family:system-ui,-apple-system,sans-serif;}' +
      '.skill-badge{font-size:0.78rem;font-weight:700;padding:2px 10px;border-radius:999px;background:#146153;color:#fffdf6;}' +
      '.kind-badge{font-size:0.76rem;font-weight:600;padding:2px 9px;border-radius:999px;background:#f2ead8;color:#3d2f22;border:1px solid #b39c7a;}' +
      '.lesson-tip{margin:5px 0 0;font-family:system-ui,-apple-system,sans-serif;font-size:0.84rem;color:#3d2f22;}' +
      '.student-fields{margin:6px 0 0;font-family:system-ui,-apple-system,sans-serif;font-size:0.84rem;color:#3d2f22;}' +
      '.compare-strip{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px;margin:10px 0;break-inside:avoid;}' +
      '.scene-box{margin:0;text-align:center;border:1.5px solid #cbbba0;border-radius:9px;padding:6px;background:#fffefb;}' +
      '.scene-box svg{display:block;width:100%;max-width:250px;height:auto;margin:0 auto 4px;border-radius:6px;}' +
      '.scene-box svg *{animation:none !important;transition:none !important;}' +
      '.scene-box figcaption{font-family:system-ui,-apple-system,sans-serif;font-size:0.8rem;color:#1e2f28;}' +
      '.arrow-col{text-align:center;color:#146153;font-weight:700;font-size:1.3rem;}' +
      'h2{margin:11px 0 5px;font-size:1rem;color:#14493d;border-bottom:1px solid #dfd2ba;padding-bottom:2px;font-family:system-ui,-apple-system,sans-serif;}' +
      '.pages-grid,.endings-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin-bottom:8px;}' +
      '.page-card,.ending-card{border:1.5px solid #cbbba0;border-radius:9px;padding:9px 10px;background:#fffefb;break-inside:avoid;}' +
      '.page-top{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;margin-bottom:5px;font-family:system-ui,-apple-system,sans-serif;font-size:0.8rem;}' +
      '.page-tag{font-weight:700;text-transform:uppercase;letter-spacing:0.03em;padding:1px 8px;border-radius:999px;background:#e6f2ed;color:#14493d;border:1px solid #96bbb0;}' +
      '.swap-pill{padding:2px 8px;border-radius:6px;background:#faf2dc;border:1px solid #c9ad78;color:#3d2b10;font-family:system-ui,-apple-system,sans-serif;font-size:0.78rem;}' +
      '.story-text{margin:0 0 4px;font-size:0.9rem;}' +
      '.need-line{margin:0 0 4px;font-family:system-ui,-apple-system,sans-serif;font-size:0.82rem;color:#146153;}' +
      '.end-text{margin-bottom:0;}' +
      '.choice-prompt{margin:0 0 6px;font-family:system-ui,-apple-system,sans-serif;font-size:0.86rem;font-weight:600;color:#2b2118;}' +
      '.retell-box{margin-top:8px;padding:9px 11px;border:1.5px solid #96bbb0;border-radius:9px;background:#f4faf7;font-family:system-ui,-apple-system,sans-serif;font-size:0.84rem;break-inside:avoid;}' +
      '.retell-box p{margin:0 0 5px;}.write-line{border-bottom:1px solid #8aa69c;height:18px;margin:4px 0 6px;}' +
      '.key-fold{margin-top:12px;padding-top:8px;border-top:2px dashed #8a7357;font-family:system-ui,-apple-system,sans-serif;font-size:0.78rem;break-inside:avoid;}' +
      '.key-note{margin:0 0 4px;font-size:0.72rem;text-transform:uppercase;letter-spacing:0.04em;color:#5a4636;font-weight:700;}' +
      '.key-list{margin:0;padding-left:18px;}.key-list li{margin-bottom:2px;}' +
      '.foot{margin:8px 0 0;font-family:system-ui,-apple-system,sans-serif;font-size:0.72rem;color:#5a4636;}' +
      PRINTABLE_BILINGUAL_CSS +
      '@media screen and (max-width:600px){.pages-grid,.endings-grid,.compare-strip{grid-template-columns:1fr;}}' +
      '@media print{body{background:#fff;padding:0;max-width:none;}.sheet{border-width:1.5px;padding:11px 13px;}}' +
      '@media (forced-colors:active){.sheet,.scene-box,.page-card,.ending-card,.swap-pill,.retell-box,.key-fold{border-color:CanvasText;}}' +
      '</style></head><body><main><article class="sheet" data-st-printable-sound-story="1" data-st-sound-story-id="' + escHtml(storyId) + '">' +
      '<header><div class="head-top"><h1>' + escHtml(title) + '</h1>' +
      '<div class="badges"><span class="skill-badge">' + escHtml(skill) + '</span><span class="kind-badge">Sound Story Sheet</span></div></div>' +
      (lesson ? ('<p class="lesson-tip">' + escHtml(lesson) + '</p>') : '') +
      '<p class="student-fields">Name: ________________________ &nbsp;&nbsp; Date: ______________</p></header>' +
      buildPrintableBilingualHtml(o.homeLang, o.homePack, escHtml) +
      featuredCompareHtml +
      '<section><h2>1. Sound Changes in the Story</h2><div class="pages-grid">' + pagesHtml + '</div></section>' +
      (endingsHtml ? ('<section><h2>2. Choose an Ending</h2><p class="choice-prompt">' + escHtml(cleanStr(story.choice, 160)) + ' (Check your favorite ending.)</p><div class="endings-grid">' + endingsHtml + '</div></section>') : '') +
      '<section class="retell-box" data-st-print-sound-retell="1">' +
        (askText ? ('<p><strong>Check Understanding:</strong> ' + escHtml(askText) + '</p><div class="write-line" aria-hidden="true"></div>') : '') +
        (retellText ? ('<p><strong>Partner Retell:</strong> ' + escHtml(retellText) + '</p>') : '') +
        (readAloudLine ? ('<p><strong>Read Aloud Bonus:</strong> ' + escHtml(readAloudLine) + (transferPair ? (' &nbsp;&middot;&nbsp; <em>Try this swap:</em> ' + escHtml(transferPair)) : '') + '</p>') : '') +
      '</section>' +
      '<section class="key-fold" data-st-print-sound-key="1"><p class="key-note">Teacher Answer Key \u2014 Fold or trim before handing to students</p>' +
        '<ul class="key-list">' +
          '<li><strong>Sound swaps:</strong> ' + escHtml(swapKeys.join(' | ')) + '</li>' +
          (correctAns ? ('<li><strong>Understanding answer:</strong> ' + escHtml(correctAns) + (whyText ? (' \u2014 ' + escHtml(whyText)) : '') + '</li>') : '') +
          (clueText ? ('<li><strong>Coaching clue:</strong> ' + escHtml(clueText) + '</li>') : '') +
        '</ul></section>' +
      '<p class="foot">' + escHtml(P9_STUDIO_COPY.soundPrint.footerNote) + '</p>' +
      '</article></main></body></html>';
  }

  function buildPrintSoundStoryButton(doc, opts) {
    var o = opts || {};
    var btn = doc.createElement('button');
    btn.type = 'button';
    btn.className = o.className || 'st-audio-btn st-print-sound-btn';
    btn.setAttribute('data-st-practice', 'print-sound-story');
    btn.setAttribute('aria-label', o.ariaLabel || P9_STUDIO_COPY.soundPrint.buttonAria);
    btn.textContent = o.label || P9_STUDIO_COPY.soundPrint.buttonLabel;
    btn.title = 'Save a 1-page printable worksheet for this sound story';
    btn.addEventListener('click', function () {
      var sid = typeof o.getStoryId === 'function' ? o.getStoryId() : o.storyId;
      if (!sid) return;
      var htmlStr = typeof o.buildHtml === 'function'
        ? o.buildHtml(sid)
        : buildPrintableSoundStoryHtml(sid, doc, o);
      if (!htmlStr) return;
      var slug = String(sid).replace(/[^a-z0-9_-]+/gi, '-').toLowerCase();
      var fname = 'sound-story-' + slug + '.html';
      if (typeof o.onDownload === 'function') o.onDownload(fname, htmlStr, sid);
      else if (typeof o.triggerDownload === 'function') o.triggerDownload(fname, htmlStr);
      if (typeof o.announce === 'function') o.announce('Saved printable sound story sheet.');
    });
    return btn;
  }

  function buildPrintableStorybookHtml(storyRun, optDoc, opts) {
    var o = opts || {};
    var visitorId = '';
    var runObj = null;
    if (typeof storyRun === 'string') visitorId = storyRun.trim().toLowerCase();
    else if (storyRun && typeof storyRun === 'object') {
      runObj = storyRun;
      if (storyRun.visitor && typeof storyRun.visitor.id === 'string') visitorId = storyRun.visitor.id.trim().toLowerCase();
      else if (typeof storyRun.visitorId === 'string') visitorId = storyRun.visitorId.trim().toLowerCase();
    }
    if (!visitorId || PROTO_BLOCK[visitorId] || !TRAIL_BOOKS[visitorId]) visitorId = 'oren';
    var vObj = VILLAGE_VISITORS.filter(function (v) { return v.id === visitorId; })[0] || VILLAGE_VISITORS[0];
    var visitorName = cleanStr((runObj && runObj.visitor && runObj.visitor.name) || (vObj && vObj.name) || 'Village Neighbor', 60);
    var normRun = runObj && runObj.visitor ? runObj : { visitor: { id: visitorId, name: visitorName }, seed: 'book-' + visitorId };
    var ts = typeof trailStory === 'function' ? trailStory(normRun) : null;
    var title = cleanStr((o.title) || (ts && ts.title) || 'Village Storybook', 80);
    var pages = Array.isArray(o.pages) ? o.pages : (TRAIL_BOOKS[visitorId] || []);
    if (!pages.length) return '';

    var renderDoc = optDoc || (root && root.document) || null;
    var companion = cleanStr(o.companion || 'pip', 24) || 'pip';

    var pageCardsHtml = pages.map(function (page, idx) {
      var svgMarkup = '';
      if (Array.isArray(o.sceneMarkups) && typeof o.sceneMarkups[idx] === 'string') {
        svgMarkup = sanitizeSvgMarkup(o.sceneMarkups[idx]);
      } else if (renderDoc && typeof buildBookScene === 'function') {
        var svgNode = buildBookScene(renderDoc, normRun, idx, companion, false);
        if (svgNode) svgMarkup = sanitizeSvgMarkup(serializeSvgNode(svgNode));
      }
      var pageTitle = cleanStr(page && page.name, 60) || ('Page ' + (idx + 1));
      var linesHtml = (Array.isArray(page && page.lines) ? page.lines : []).map(function (ln, li) {
        return '<li class="book-line"><span class="line-num">' + (li + 1) + '</span><span class="line-text">' + escHtml(cleanStr(ln, 220)) + '</span></li>';
      }).join('');
      var askText = cleanStr(page && page.ask, 200);
      var artHtml = svgMarkup ? '<div class="book-art" data-st-print-book-scene="' + idx + '">' + svgMarkup + '</div>' : '';
      return '<article class="book-page-card" data-st-print-book-page="' + idx + '">' +
        '<div class="page-head"><span class="page-tag">Page ' + (idx + 1) + '</span><h2>' + escHtml(pageTitle) + '</h2></div>' +
        artHtml + '<ol class="book-lines">' + linesHtml + '</ol>' +
        (askText ? ('<div class="page-check"><p class="page-ask"><strong>Check:</strong> ' + escHtml(askText) + '</p><p class="page-blank">Line #: ____ &nbsp; Clue: ____________________________________________</p></div>') : '') +
        '</article>';
    }).join('');

    var keyItemsHtml = pages.map(function (page, idx) {
      var ansNum = (typeof page.answer === 'number' && isFinite(page.answer)) ? (Math.floor(page.answer) + 1) : 1;
      var why = cleanStr(page && page.why, 220);
      return '<li><strong>Page ' + (idx + 1) + ' (' + escHtml(cleanStr(page && page.name, 50)) + '):</strong> Line ' + ansNum + (why ? (' \u2014 ' + escHtml(why)) : '') + '</li>';
    }).join('');

    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<meta http-equiv="Content-Security-Policy" content="' + STRICT_PRINT_CSP + '">' +
      '<meta name="referrer" content="no-referrer">' +
      '<title>' + escHtml(title) + ' \u2014 Village Storybook Sheet</title><style>' +
      '@page{size:letter;margin:0.4in;}*{box-sizing:border-box;}' +
      'body{font-family:Georgia,"Palatino Linotype",serif;color:#1e2f28;background:#fbf7ed;max-width:800px;margin:0 auto;padding:16px;line-height:1.4;}' +
      '.sheet{background:#fffdf9;border:2px solid #594633;border-radius:12px;padding:16px 18px;}' +
      '.sheet-head{border-bottom:2px solid #d9cab0;padding-bottom:8px;margin-bottom:12px;}' +
      '.head-top{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px;}' +
      'h1{margin:0;font-size:1.4rem;color:#14493d;}' +
      '.badges{display:flex;flex-wrap:wrap;gap:6px;font-family:system-ui,-apple-system,sans-serif;}' +
      '.visitor-badge{font-size:0.78rem;font-weight:700;padding:2px 10px;border-radius:999px;background:#146153;color:#fffdf6;}' +
      '.kind-badge{font-size:0.76rem;font-weight:600;padding:2px 9px;border-radius:999px;background:#f2ead8;color:#3d2f22;border:1px solid #b39c7a;}' +
      '.student-fields{margin:7px 0 0;font-family:system-ui,-apple-system,sans-serif;font-size:0.84rem;color:#3d2f22;}' +
      '.pages-grid{display:grid;grid-template-columns:1fr;gap:10px;}' +
      '.book-page-card{border:1.5px solid #cbbba0;border-radius:10px;padding:10px 12px;background:#fffefb;break-inside:avoid;}' +
      '.page-head{display:flex;align-items:center;gap:8px;margin-bottom:6px;}' +
      '.page-tag{font-family:system-ui,-apple-system,sans-serif;font-size:0.74rem;font-weight:700;text-transform:uppercase;letter-spacing:0.03em;padding:2px 8px;border-radius:999px;background:#e6f2ed;color:#14493d;border:1px solid #96bbb0;}' +
      'h2{margin:0;font-size:1rem;color:#14493d;}' +
      '.book-art{margin:0 0 6px;}.book-art svg{display:block;width:100%;max-width:300px;height:auto;border:1px solid #9c886c;border-radius:8px;}' +
      '.book-art svg *{animation:none !important;transition:none !important;}' +
      '.book-lines{list-style:none;margin:0 0 6px;padding:0;}' +
      '.book-line{display:flex;align-items:flex-start;gap:7px;padding:2px 0;font-size:0.96rem;}' +
      '.line-num{flex:0 0 1.3rem;height:1.3rem;line-height:1.3rem;text-align:center;border-radius:999px;background:#f3ebda;color:#3d2f22;font-family:system-ui,-apple-system,sans-serif;font-size:0.74rem;font-weight:700;border:1px solid #bfa988;}' +
      '.line-text{flex:1;}' +
      '.page-check{border-top:1px dotted #dfd2ba;padding-top:5px;margin-top:4px;font-family:system-ui,-apple-system,sans-serif;}' +
      '.page-ask{margin:0 0 3px;font-size:0.84rem;color:#1e2f28;}.page-blank{margin:0;font-size:0.8rem;color:#4a3c2e;}' +
      '.retell-strip{margin-top:10px;padding:8px 10px;border:1.5px solid #96bbb0;border-radius:8px;background:#f4faf7;font-family:system-ui,-apple-system,sans-serif;font-size:0.84rem;break-inside:avoid;}' +
      '.key-fold{margin-top:12px;padding-top:8px;border-top:2px dashed #8a7357;font-family:system-ui,-apple-system,sans-serif;break-inside:avoid;}' +
      '.key-note{margin:0 0 4px;font-size:0.73rem;text-transform:uppercase;letter-spacing:0.04em;color:#5a4636;font-weight:700;}' +
      '.key-list{margin:0;padding-left:18px;font-size:0.78rem;color:#2b2118;}.key-list li{margin-bottom:2px;}' +
      '.sheet-foot{margin:8px 0 0;font-family:system-ui,-apple-system,sans-serif;font-size:0.72rem;color:#5a4636;}' +
      PRINTABLE_BILINGUAL_CSS +
      '@media print{body{background:#fff;padding:0;max-width:none;}.sheet{border-width:1.5px;padding:10px 12px;}.book-art svg{max-width:210px;}}' +
      '@media (forced-colors:active){.sheet,.book-page-card,.visitor-badge,.kind-badge,.page-tag,.line-num,.retell-strip,.key-fold{border-color:CanvasText;}}' +
      '</style></head><body><main><article class="sheet" data-st-printable-storybook="1" data-st-storybook-id="' + escHtml(visitorId) + '">' +
      '<header class="sheet-head"><div class="head-top"><h1>' + escHtml(title) + '</h1>' +
      '<div class="badges"><span class="visitor-badge">' + escHtml(visitorName) + '</span><span class="kind-badge">Village Storybook Companion</span></div></div>' +
      '<p class="student-fields">Name: ________________________ &nbsp;&nbsp; Date: ______________</p></header>' +
      buildPrintableBilingualHtml(o.homeLang, o.homePack, escHtml) +
      '<section class="pages-grid" aria-label="Story pages">' + pageCardsHtml + '</section>' +
      '<section class="retell-strip" data-st-print-book-retell="1"><strong>Retell together:</strong> Tell what happened first, next, and last in ' + escHtml(title) + '.</section>' +
      '<section class="key-fold" data-st-print-book-key="1"><p class="key-note">Teacher Answer Key \u2014 Fold or trim before handing to students</p><ul class="key-list">' + keyItemsHtml + '</ul></section>' +
      '<p class="sheet-foot">Made offline with zero AI, zero accounts, and zero student personal data.</p>' +
      '</article></main></body></html>';
  }

  function buildPrintStorybookButton(doc, opts) {
    var o = opts || {};
    var btn = htmlEl(doc, 'button', o.className || 'st-audio-btn st-print-storybook-btn', o.label || 'Print storybook');
    btn.type = 'button';
    btn.setAttribute('data-st-practice', 'print-storybook');
    btn.title = 'Save a 1-page printable companion sheet for this storybook';
    btn.addEventListener('click', function () {
      var storyRun = typeof o.getStoryRun === 'function' ? o.getStoryRun() : o.storyRun;
      if (!storyRun) return;
      var htmlStr = typeof o.buildHtml === 'function' ? o.buildHtml(storyRun) : buildPrintableStorybookHtml(storyRun, doc, o);
      if (!htmlStr) return;
      var vid = (typeof storyRun === 'string' ? storyRun : (storyRun.visitor && storyRun.visitor.id) || 'storybook').replace(/[^a-z0-9_-]+/gi, '-').toLowerCase();
      var fname = vid + '-storybook-sheet.html';
      if (typeof o.onDownload === 'function') o.onDownload(fname, htmlStr, storyRun);
      if (typeof o.announce === 'function') o.announce('Saved printable storybook sheet.');
    });
    return btn;
  }

  function normalizeOneProgressEntry(e) {
    if (!e || typeof e !== 'object' || Array.isArray(e)) return null;
    var kind = VALID_PROGRESS_KINDS.indexOf(e.kind) >= 0 ? e.kind : 'trail';
    var id = cleanStr(e.id, 40);
    if (!id || PROTO_BLOCK[id]) id = kind + '-session';
    var band = VALID_PROGRESS_BANDS.indexOf(e.band) >= 0 ? e.band : '';
    var subject = VALID_PROGRESS_SUBJECTS.indexOf(e.subject) >= 0 ? e.subject : '';
    var pct = null;
    if (e.firstTryPct !== null && e.firstTryPct !== undefined && e.firstTryPct !== '') {
      var n = Number(e.firstTryPct);
      if (isFinite(n) && !isNaN(n)) pct = Math.max(0, Math.min(100, Math.round(n)));
    }
    var hints = Math.max(0, Math.min(99, Math.floor(Number(e.hintsUsed) || 0)));
    var stars = Math.max(0, Math.min(3, Math.floor(Number(e.stars) || 0)));
    var summary = { dateKey: safeDateKeyP8(e.dateKey || e.date), kind: kind, id: id, band: band, subject: subject, firstTryPct: pct, hintsUsed: hints, stars: stars };
    var session = kind === 'trail' && trailEvidence(e.session);
    if (session) {
      summary.session = session;
      var original = session.items.filter(function (item) { return !item.practice; });
      summary.firstTryPct = original.length ? Math.round(100 * original.filter(function (item) { return item.firstTry; }).length / original.length) : null;
    }
    return summary;
  }
  function normalizeProgressEntries(raw) {
    if (!Array.isArray(raw)) return [];
    var out = [];
    for (var i = 0; i < raw.length; i++) {
      var item = normalizeOneProgressEntry(raw[i]);
      if (item) out.push(item);
    }
    if (out.length > MAX_PROGRESS_ENTRIES) out = out.slice(out.length - MAX_PROGRESS_ENTRIES);
    // Keep the newest complete sessions within the portable cottage budget.
    // Older entries stay visible as summaries. Never truncate a score.
    var remaining = 180000;
    for (var j = out.length - 1; j >= 0; j--) {
      if (!out[j].session) continue;
      remaining -= JSON.stringify(out[j].session).length;
      if (remaining < 0) delete out[j].session;
    }
    return out;
  }
  function appendProgressEntry(cottageState, entry) {
    var clean = normalizeOneProgressEntry(entry);
    var cur = normalizeProgressEntries(cottageState && cottageState.progressEntries);
    if (clean) {
      cur.push(clean);
      if (cur.length > MAX_PROGRESS_ENTRIES) cur = cur.slice(cur.length - MAX_PROGRESS_ENTRIES);
    }
    if (cottageState && typeof cottageState === 'object' && !Array.isArray(cottageState)) cottageState.progressEntries = cur;
    return cur;
  }
  function normalizeSmoothStars(raw) {
    var out = Object.create(null);
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    Object.keys(raw).forEach(function (k) {
      if (PROTO_BLOCK[k] || !(ALL_READ_IDS.indexOf(k) >= 0 || isCustomReadId(k) || SMOOTH_STAR_KEY_RE.test(k))) return;
      var val = raw[k];
      if (Array.isArray(val)) out[k] = [!!val[0], !!val[1], !!val[2]];
      else if (typeof val === 'number' && isFinite(val)) {
        var c = Math.max(0, Math.min(3, Math.floor(val)));
        out[k] = [c >= 1, c >= 2, c >= 3];
      }
    });
    return out;
  }
  function countSmoothStars(rawSmoothStars) {
    var map = normalizeSmoothStars(rawSmoothStars);
    var passageStars = 0, bookStars = 0, soundStars = 0, customKeys = 0, hasBookStars = false, hasSoundStars = false;
    Object.keys(map).forEach(function (k) {
      var arr = map[k];
      var n = (arr[0] ? 1 : 0) + (arr[1] ? 1 : 0) + (arr[2] ? 1 : 0);
      if (k.indexOf('book:') === 0) { bookStars += n; if (n > 0) hasBookStars = true; }
      else if (k.indexOf('sound:') === 0) { soundStars += n; if (n > 0) hasSoundStars = true; }
      else { passageStars += n; if (k.indexOf('custom-read') === 0) customKeys += 1; }
    });
    var maxPassageStars = ALL_READ_IDS.length * 3 + customKeys * 3;
    var maxBookStars = 18;
    var maxSoundStars = 24;
    return {
      total: passageStars + bookStars + soundStars,
      passageStars: passageStars, bookStars: bookStars, soundStars: soundStars,
      hasBookStars: hasBookStars, hasSoundStars: hasSoundStars,
      maxPassageStars: maxPassageStars, maxBookStars: maxBookStars, maxSoundStars: maxSoundStars,
      maxTotal: maxPassageStars + maxBookStars + maxSoundStars
    };
  }
  function summarizeLongitudinalProgress(cottageState) {
    var st = (cottageState && typeof cottageState === 'object') ? cottageState : {};
    var entries = normalizeProgressEntries(st.progressEntries);
    var log = Array.isArray(st.log) ? st.log : [];
    var completed = Array.isArray(st.completedStories) ? st.completedStories : [];
    var routes = Array.isArray(st.completedRoutes) ? st.completedRoutes : [];
    var smoothMap = normalizeSmoothStars(st.smoothStars);
    var daySet = Object.create(null);
    var subjBuckets = { phonics: { sum: 0, count: 0 }, vocab: { sum: 0, count: 0 }, math: { sum: 0, count: 0 } };
    var readDone = Object.create(null), mathDone = Object.create(null), sentDone = Object.create(null), bookDone = Object.create(null), soundDone = Object.create(null);

    entries.forEach(function (e) {
      daySet[e.dateKey] = true;
      if (e.subject && subjBuckets[e.subject] && typeof e.firstTryPct === 'number') {
        subjBuckets[e.subject].sum += e.firstTryPct;
        subjBuckets[e.subject].count += 1;
      }
      if (e.kind === 'read' && ALL_READ_IDS.indexOf(e.id) >= 0) readDone[e.id] = true;
      else if (e.kind === 'math' && ALL_MATH_IDS.indexOf(e.id) >= 0) mathDone[e.id] = true;
      else if (e.kind === 'sentence' && ALL_SENTENCE_IDS.indexOf(e.id) >= 0) sentDone[e.id] = true;
      else if (e.kind === 'book') bookDone[e.id] = true;
      else if (e.kind === 'sound') soundDone[e.id] = true;
    });
    if (!entries.length && log.length) {
      log.forEach(function (e) {
        if (e && e.date) daySet[safeDateKeyP8(e.date)] = true;
        if (e && subjBuckets[e.subject] && typeof e.firstTryPct === 'number' && isFinite(e.firstTryPct)) {
          subjBuckets[e.subject].sum += Math.max(0, Math.min(100, Math.round(e.firstTryPct)));
          subjBuckets[e.subject].count += 1;
        }
      });
    }
    completed.forEach(function (key) {
      if (typeof key !== 'string') return;
      if (key.indexOf('listen:read') === 0) { var rid = key.slice(7); if (ALL_READ_IDS.indexOf(rid) >= 0) readDone[rid] = true; }
      else if (key.indexOf('listen:math') === 0) mathDone[key.slice(7)] = true;
      else if (key.indexOf('listen:sentence') === 0) sentDone[key.slice(7)] = true;
      else if (key.indexOf('book:') === 0) bookDone[key.slice(5)] = true;
      else if (key.indexOf('sound:') === 0) soundDone[key.slice(6)] = true;
    });
    function countIn(ids, map) {
      var n = 0;
      for (var i = 0; i < ids.length; i++) if (map[ids[i]]) n += 1;
      return n;
    }
    var earlyDone = countIn(EARLY_READ_IDS, readDone);
    var growingDone = countIn(GROWING_READ_IDS, readDone);
    var fluentDone = countIn(FLUENT_READ_IDS, readDone);
    var starCounts = countSmoothStars(smoothMap);
    var smoothStarsTotal = starCounts.total;
    var smoothStarsMax = starCounts.maxPassageStars + (starCounts.hasBookStars ? starCounts.maxBookStars : 0) + (starCounts.hasSoundStars ? starCounts.maxSoundStars : 0);
    var subjects = {
      phonics: { runs: subjBuckets.phonics.count, avgPct: subjBuckets.phonics.count ? Math.round(subjBuckets.phonics.sum / subjBuckets.phonics.count) : null },
      vocab: { runs: subjBuckets.vocab.count, avgPct: subjBuckets.vocab.count ? Math.round(subjBuckets.vocab.sum / subjBuckets.vocab.count) : null },
      math: { runs: subjBuckets.math.count, avgPct: subjBuckets.math.count ? Math.round(subjBuckets.math.sum / subjBuckets.math.count) : null }
    };
    var booksDone = Math.min(6, Object.keys(bookDone).length);
    var soundDoneCount = Math.min(8, Object.keys(soundDone).length);
    var mathDoneCount = countIn(ALL_MATH_IDS, mathDone);
    var sentDoneCount = countIn(ALL_SENTENCE_IDS, sentDone);
    var pathwaysDone = Math.min(18, routes.length);
    var totalSessions = entries.length || log.length;
    var distinctDays = Object.keys(daySet).length;
    var nextStep = 'Walk a new valley pathway or try an animated passage in the Listening Library.';
    if (totalSessions === 0) nextStep = 'Start your first Story Trail walk or listen to an Early animated passage together.';
    else if (earlyDone < 3) nextStep = 'Try another Early animated passage (Gr 1\u20132) and check off your Smooth Reading Stars.';
    else if (growingDone < 3) nextStep = 'Explore a Growing animated passage (Gr 3\u20135) with Word help or Focus guide.';
    else if (fluentDone < 3) nextStep = 'Stretch into a Fluent animated passage (Gr 4\u20136) and watch all scene beats.';
    else if (booksDone < 6) nextStep = 'Visit the Storybook shelf to read a new village neighbor story together.';
    else if (mathDoneCount < ALL_MATH_IDS.length) nextStep = 'Solve another visual Math Story and explore how each bar matches the picture.';
    else if (pathwaysDone < 18) nextStep = 'Take a new fork in the valley path to add another pathway to your Explorer Passport.';
    else nextStep = 'Wonderful progress across the valley! Try a custom teacher passage or re-read favorites for smooth reading stars.';

    return {
      totalSessions: totalSessions,
      distinctDays: distinctDays,
      subjects: subjects,
      bands: { early: { done: earlyDone, total: EARLY_READ_IDS.length }, growing: { done: growingDone, total: GROWING_READ_IDS.length }, fluent: { done: fluentDone, total: FLUENT_READ_IDS.length } },
      books: { done: booksDone, total: 6 },
      soundStories: { done: soundDoneCount, total: 8 },
      mathStories: { done: mathDoneCount, total: ALL_MATH_IDS.length },
      sentences: { done: sentDoneCount, total: ALL_SENTENCE_IDS.length },
      pathways: { done: pathwaysDone, total: 18 },
      smoothStarsTotal: smoothStarsTotal,
      smoothStarsMax: smoothStarsMax,
      passageSmoothStars: starCounts.passageStars,
      bookSmoothStars: starCounts.bookStars,
      soundSmoothStars: starCounts.soundStars,
      nextStep: nextStep
    };
  }

  function getCryptoObjP8(win) {
    var target = win || root || (typeof globalThis !== 'undefined' ? globalThis : null);
    if (target && target.crypto && target.crypto.subtle && typeof target.crypto.getRandomValues === 'function') return target.crypto;
    return null;
  }
  function isCryptoAvailable(win) { return !!getCryptoObjP8(win); }
  function utf8ToBytesP8(str) {
    var s = String(str == null ? '' : str);
    if (typeof TextEncoder === 'function') return new TextEncoder().encode(s);
    if (typeof Buffer === 'function') return new Uint8Array(Buffer.from(s, 'utf8'));
    var out = [];
    for (var i = 0; i < s.length; i++) out.push(s.charCodeAt(i) & 0xff);
    return new Uint8Array(out);
  }
  function bytesToUtf8P8(bytes) {
    var arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    if (typeof TextDecoder === 'function') return new TextDecoder().decode(arr);
    if (typeof Buffer === 'function') return Buffer.from(arr).toString('utf8');
    var s = '';
    for (var i = 0; i < arr.length; i++) s += String.fromCharCode(arr[i]);
    return s;
  }
  function bytesToBase64P8(bytes) {
    var arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    if (typeof Buffer === 'function') return Buffer.from(arr).toString('base64');
    var bin = '';
    for (var i = 0; i < arr.length; i++) bin += String.fromCharCode(arr[i]);
    return btoa(bin);
  }
  function base64ToBytesP8(b64) {
    var s = String(b64 || '').trim();
    if (typeof Buffer === 'function') return new Uint8Array(Buffer.from(s, 'base64'));
    var bin = atob(s);
    var arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return arr;
  }
  function constantTimeEqualP8(aBytes, bBytes) {
    if (!aBytes || !bBytes || aBytes.length !== bBytes.length || aBytes.length === 0) return false;
    var diff = 0;
    for (var i = 0; i < aBytes.length; i++) diff |= (aBytes[i] ^ bBytes[i]);
    return diff === 0;
  }
  function derivePbkdf2BitsP8(cryptoObj, passcode, saltBytes, iterations) {
    var passBytes = utf8ToBytesP8(String(passcode || ''));
    return cryptoObj.subtle.importKey('raw', passBytes, { name: 'PBKDF2' }, false, ['deriveBits']).then(function (keyMat) {
      return cryptoObj.subtle.deriveBits({ name: 'PBKDF2', salt: saltBytes, iterations: iterations, hash: 'SHA-256' }, keyMat, 256);
    }).then(function (buf) { return new Uint8Array(buf); });
  }
  function deriveAesKeyP8(cryptoObj, passcode, saltBytes, iterations, usages) {
    var passBytes = utf8ToBytesP8(String(passcode || ''));
    return cryptoObj.subtle.importKey('raw', passBytes, { name: 'PBKDF2' }, false, ['deriveKey']).then(function (keyMat) {
      return cryptoObj.subtle.deriveKey({ name: 'PBKDF2', salt: saltBytes, iterations: iterations, hash: 'SHA-256' }, keyMat, { name: 'AES-GCM', length: 256 }, false, usages);
    });
  }
  function hashPasscode(win, passcode, optSaltB64) {
    var cryptoObj = getCryptoObjP8(win);
    var cleanPass = String(passcode == null ? '' : passcode).trim();
    if (!cryptoObj) return Promise.reject(new Error('Web Crypto is unavailable in this context.'));
    if (cleanPass.length < 4 || cleanPass.length > 64) return Promise.reject(new Error('Passcode must be 4 to 64 characters.'));
    var saltBytes = optSaltB64 ? base64ToBytesP8(optSaltB64) : cryptoObj.getRandomValues(new Uint8Array(16));
    return derivePbkdf2BitsP8(cryptoObj, cleanPass, saltBytes, PBKDF2_ITERATIONS).then(function (hashBytes) {
      return { v: 1, salt: bytesToBase64P8(saltBytes), hash: bytesToBase64P8(hashBytes), iterations: PBKDF2_ITERATIONS };
    });
  }
  function verifyPasscode(win, passcode, lockRecord) {
    var cryptoObj = getCryptoObjP8(win);
    if (!cryptoObj || !lockRecord || typeof lockRecord !== 'object') return Promise.resolve(false);
    var cleanPass = String(passcode == null ? '' : passcode).trim();
    if (!cleanPass || typeof lockRecord.salt !== 'string' || typeof lockRecord.hash !== 'string') return Promise.resolve(false);
    var iters = Math.max(10000, Math.min(500000, Math.floor(Number(lockRecord.iterations) || PBKDF2_ITERATIONS)));
    var saltBytes, expectedBytes;
    try { saltBytes = base64ToBytesP8(lockRecord.salt); expectedBytes = base64ToBytesP8(lockRecord.hash); } catch (_) { return Promise.resolve(false); }
    return derivePbkdf2BitsP8(cryptoObj, cleanPass, saltBytes, iters).then(function (actualBytes) {
      return constantTimeEqualP8(actualBytes, expectedBytes);
    }, function () { return false; });
  }
  function encryptProgressBackup(win, payloadObj, passcode) {
    var payload = (payloadObj && typeof payloadObj === 'object') ? payloadObj : {};
    var cleanPass = String(passcode == null ? '' : passcode).trim();
    var cryptoObj = getCryptoObjP8(win);
    if (!cleanPass || !cryptoObj) {
      return Promise.resolve({ kind: 'alloflow-progress-backup', version: 1, encrypted: false, payload: payload });
    }
    var saltBytes = cryptoObj.getRandomValues(new Uint8Array(16));
    var ivBytes = cryptoObj.getRandomValues(new Uint8Array(12));
    var plainBytes = utf8ToBytesP8(JSON.stringify(payload));
    return deriveAesKeyP8(cryptoObj, cleanPass, saltBytes, PBKDF2_ITERATIONS, ['encrypt']).then(function (aesKey) {
      return cryptoObj.subtle.encrypt({ name: 'AES-GCM', iv: ivBytes }, aesKey, plainBytes);
    }).then(function (cipherBuf) {
      return { kind: 'alloflow-progress-backup', version: 1, encrypted: true, iterations: PBKDF2_ITERATIONS, salt: bytesToBase64P8(saltBytes), iv: bytesToBase64P8(ivBytes), ciphertext: bytesToBase64P8(new Uint8Array(cipherBuf)) };
    });
  }
  function decryptProgressBackup(win, envelopeInput, passcode) {
    var env = typeof envelopeInput === 'string' ? safeJsonParse(envelopeInput) : envelopeInput;
    if (!env || typeof env !== 'object' || env.kind !== 'alloflow-progress-backup' || env.version !== 1) {
      return Promise.reject(new Error('Not a valid AlloFlow progress backup file.'));
    }
    if (!env.encrypted) {
      if (!env.payload || typeof env.payload !== 'object') return Promise.reject(new Error('Backup payload is missing.'));
      return Promise.resolve(env.payload);
    }
    var cryptoObj = getCryptoObjP8(win);
    var cleanPass = String(passcode == null ? '' : passcode).trim();
    if (!cryptoObj) return Promise.reject(new Error('Web Crypto is unavailable to decrypt this backup.'));
    if (!cleanPass) return Promise.reject(new Error('Passcode is required to unlock this backup.'));
    var saltBytes, ivBytes, cipherBytes;
    try { saltBytes = base64ToBytesP8(env.salt); ivBytes = base64ToBytesP8(env.iv); cipherBytes = base64ToBytesP8(env.ciphertext); } catch (_) { return Promise.reject(new Error('Corrupted encrypted backup data.')); }
    var iters = Math.max(10000, Math.min(500000, Math.floor(Number(env.iterations) || PBKDF2_ITERATIONS)));
    return deriveAesKeyP8(cryptoObj, cleanPass, saltBytes, iters, ['decrypt']).then(function (aesKey) {
      return cryptoObj.subtle.decrypt({ name: 'AES-GCM', iv: ivBytes }, aesKey, cipherBytes);
    }).then(function (plainBuf) {
      var parsed = safeJsonParse(bytesToUtf8P8(new Uint8Array(plainBuf)));
      if (!parsed || typeof parsed !== 'object') throw new Error('Decrypted backup payload is invalid.');
      return parsed;
    }, function () { throw new Error('Wrong passcode or corrupted backup.'); });
  }
  function loadPasscodeLock(win) {
    try {
      var store = win && win.localStorage;
      if (!store) return null;
      var parsed = safeJsonParse(store.getItem(LOCK_STORE_KEY));
      if (!parsed || parsed.v !== 1 || typeof parsed.salt !== 'string' || typeof parsed.hash !== 'string') return null;
      return { v: 1, salt: parsed.salt, hash: parsed.hash, iterations: Math.max(10000, Math.min(500000, Math.floor(Number(parsed.iterations) || PBKDF2_ITERATIONS))) };
    } catch (_) { return null; }
  }
  function savePasscodeLock(win, rec) {
    try {
      var store = win && win.localStorage;
      if (!store || !rec || rec.v !== 1 || !rec.salt || !rec.hash) return false;
      store.setItem(LOCK_STORE_KEY, JSON.stringify({ v: 1, salt: String(rec.salt), hash: String(rec.hash), iterations: Math.floor(Number(rec.iterations) || PBKDF2_ITERATIONS) }));
      return true;
    } catch (_) { return false; }
  }
  function clearPasscodeLock(win) {
    try {
      var store = win && win.localStorage;
      if (!store) return false;
      store.removeItem(LOCK_STORE_KEY);
      return true;
    } catch (_) { return false; }
  }

  function p8ReadSubjectPct(summary, key) {
    if (!summary || typeof summary !== 'object') return null;
    var val = null;
    if (summary.subjectAvg && typeof summary.subjectAvg[key] === 'number' && !isNaN(summary.subjectAvg[key])) val = summary.subjectAvg[key];
    else if (summary.subjects && typeof summary.subjects[key] === 'number' && !isNaN(summary.subjects[key])) val = summary.subjects[key];
    else if (summary.subjects && summary.subjects[key] && typeof summary.subjects[key].avgPct === 'number' && !isNaN(summary.subjects[key].avgPct)) val = summary.subjects[key].avgPct;
    else if (typeof summary[key + 'Pct'] === 'number' && !isNaN(summary[key + 'Pct'])) val = summary[key + 'Pct'];
    return val === null ? null : Math.max(0, Math.min(100, Math.round(val)));
  }
  function p8ReadBandProgress(summary, key) {
    var most = { early: EARLY_READ_IDS, growing: GROWING_READ_IDS, fluent: FLUENT_READ_IDS }[key].length, done = 0, total = most;
    if (!summary || typeof summary !== 'object') return { done: 0, total: most };
    var src = (summary.readingBands && summary.readingBands[key] != null) ? summary.readingBands[key] : (summary.bands && summary.bands[key] != null) ? summary.bands[key] : null;
    if (typeof src === 'number' && !isNaN(src)) done = Math.max(0, Math.min(total, Math.floor(src)));
    else if (src && typeof src === 'object') {
      if (typeof src.total === 'number' && src.total > 0) total = Math.max(1, Math.min(most, Math.floor(src.total)));
      if (typeof src.done === 'number' && !isNaN(src.done)) done = Math.max(0, Math.min(total, Math.floor(src.done)));
    }
    return { done: done, total: total };
  }
  function buildGrowthSparkbarsSvg(doc, summary) {
    var subjects = [
      { key: 'phonics', label: 'Phonics', color: '#2c7a6b', pct: p8ReadSubjectPct(summary, 'phonics') },
      { key: 'vocab', label: 'Vocabulary', color: '#c97b36', pct: p8ReadSubjectPct(summary, 'vocab') },
      { key: 'math', label: 'Math', color: '#3f6e9a', pct: p8ReadSubjectPct(summary, 'math') }
    ];
    var bands = [
      { key: 'early', label: 'Early', stat: p8ReadBandProgress(summary, 'early') },
      { key: 'growing', label: 'Growing', stat: p8ReadBandProgress(summary, 'growing') },
      { key: 'fluent', label: 'Fluent', stat: p8ReadBandProgress(summary, 'fluent') }
    ];
    var subjAria = subjects.map(function (s) { return s.label + ' ' + (s.pct === null ? 'no runs yet' : (s.pct + '%')); }).join(', ');
    var bandAria = bands.map(function (b) { return b.label + ' ' + b.stat.done + ' of ' + b.stat.total; }).join(', ');
    var svg = svgEl(doc, 'svg', {
      viewBox: '0 0 380 124', class: 'st-growth-svg', role: 'img',
      'aria-label': 'Growth summary: ' + subjAria + '. Reading passages: ' + bandAria + '.',
      'data-st-growth-svg': '1'
    });
    function mk(parent, tag, attrs, text) {
      var node = svgEl(doc, tag, attrs, text);
      parent.appendChild(node);
      return node;
    }
    mk(svg, 'rect', { x: 1, y: 1, width: 378, height: 122, rx: 12, fill: '#fbf6ea', stroke: '#cbb996', 'stroke-width': 1.5, class: 'st-growth-bg' });
    mk(svg, 'text', { x: 14, y: 22, fill: '#193f35', 'font-family': 'Georgia, serif', 'font-size': 12, 'font-weight': 'bold', class: 'st-growth-title' }, 'Subject accuracy');
    subjects.forEach(function (s, idx) {
      var rowY = 44 + idx * 28;
      var rowG = mk(svg, 'g', { 'data-st-growth-subject': s.key, 'data-st-subject-pct': s.pct === null ? 'none' : String(s.pct) });
      mk(rowG, 'text', { x: 14, y: rowY + 3, fill: '#2a3932', 'font-family': 'system-ui, -apple-system, sans-serif', 'font-size': 11, 'font-weight': '600', class: 'st-growth-label' }, s.label);
      mk(rowG, 'rect', { x: 78, y: rowY - 7, width: 78, height: 12, rx: 6, fill: '#e8dec5', stroke: '#c4b391', 'stroke-width': 1, class: 'st-growth-track' });
      if (s.pct !== null && s.pct > 0) {
        mk(rowG, 'rect', { x: 78, y: rowY - 7, width: Math.max(8, Math.round(78 * s.pct / 100)), height: 12, rx: 6, fill: s.color, class: 'st-growth-fill' });
      }
      mk(rowG, 'text', { x: 194, y: rowY + 3, fill: '#193f35', 'text-anchor': 'end', 'font-family': 'system-ui, -apple-system, sans-serif', 'font-size': 11, 'font-weight': '700', class: 'st-growth-val' }, s.pct === null ? '\u2014' : (s.pct + '%'));
    });
    mk(svg, 'line', { x1: 204, y1: 14, x2: 204, y2: 110, stroke: '#d6c8aa', 'stroke-width': 1.2, 'stroke-dasharray': '3 3', class: 'st-growth-divider' });
    mk(svg, 'text', { x: 216, y: 22, fill: '#193f35', 'font-family': 'Georgia, serif', 'font-size': 12, 'font-weight': 'bold', class: 'st-growth-title' }, 'Reading passages');
    bands.forEach(function (b, idx) {
      var rowY = 44 + idx * 28;
      var rowG = mk(svg, 'g', { 'data-st-growth-band': b.key, 'data-st-band-progress': b.stat.done + '/' + b.stat.total });
      mk(rowG, 'text', { x: 216, y: rowY + 3, fill: '#2a3932', 'font-family': 'system-ui, -apple-system, sans-serif', 'font-size': 11, 'font-weight': '600', class: 'st-growth-label' }, b.label);
      for (var di = 0; di < b.stat.total; di++) {
        var lit = di < b.stat.done, cx = 278 + di * 20;
        mk(rowG, 'circle', { cx: cx, cy: rowY - 1, r: 6.5, fill: lit ? '#f2b73b' : '#ebe2cc', stroke: lit ? '#7c4b14' : '#a89675', 'stroke-width': 1.3, 'data-st-band-dot': lit ? '1' : '0' });
        if (lit) mk(rowG, 'circle', { cx: cx - 1.8, cy: rowY - 2.8, r: 1.8, fill: '#fff8d4', opacity: 0.85 });
      }
      mk(rowG, 'text', { x: 366, y: rowY + 3, fill: '#193f35', 'text-anchor': 'end', 'font-family': 'system-ui, -apple-system, sans-serif', 'font-size': 11, 'font-weight': '700', class: 'st-growth-val' }, b.stat.done + '/' + b.stat.total);
    });
    return svg;
  }
  function buildSmoothStarSvg(doc, filled) {
    var isFilled = !!filled;
    var svg = svgEl(doc, 'svg', { viewBox: '0 0 20 20', width: 20, height: 20, class: 'st-smooth-star-svg', 'data-st-star-filled': isFilled ? '1' : '0', 'aria-hidden': 'true', focusable: 'false' });
    svg.appendChild(svgEl(doc, 'path', { d: 'M10 1.8L12.3 6.9L17.9 7.5L13.7 11.3L14.9 16.9L10 14L5.1 16.9L6.3 11.3L2.1 7.5L7.7 6.9Z', fill: isFilled ? '#f5b83d' : '#fff9e8', stroke: isFilled ? '#7c4b14' : '#8a7352', 'stroke-width': 1.4, 'stroke-linejoin': 'round' }));
    if (isFilled) svg.appendChild(svgEl(doc, 'path', { d: 'M10 4.5L11.1 7.3L8.9 7.3Z', fill: '#fff6c8', opacity: 0.85 }));
    return svg;
  }
  function buildPortfolioBadgeSvg(doc) {
    var svg = svgEl(doc, 'svg', { viewBox: '0 0 22 22', width: 22, height: 22, class: 'st-portfolio-badge-svg', 'data-st-portfolio-badge': '1', 'aria-hidden': 'true', focusable: 'false' });
    svg.appendChild(svgEl(doc, 'circle', { cx: 11, cy: 11, r: 10, fill: '#146153', stroke: '#f0be58', 'stroke-width': 1.5 }));
    svg.appendChild(svgEl(doc, 'rect', { x: 4.5, y: 6, width: 13, height: 10.5, rx: 1.8, fill: '#fff8e4', stroke: '#6e4926', 'stroke-width': 1 }));
    svg.appendChild(svgEl(doc, 'line', { x1: 11, y1: 6.5, x2: 11, y2: 16, stroke: '#c8b28a', 'stroke-width': 0.9 }));
    svg.appendChild(svgEl(doc, 'rect', { x: 6, y: 12.2, width: 1.6, height: 2.6, rx: 0.4, fill: '#2c7a6b' }));
    svg.appendChild(svgEl(doc, 'rect', { x: 8.2, y: 10.2, width: 1.6, height: 4.6, rx: 0.4, fill: '#c97b36' }));
    svg.appendChild(svgEl(doc, 'path', { d: 'M14.3 8.2L15 10.2L17 11L15 11.8L14.3 13.8L13.6 11.8L11.6 11L13.6 10.2Z', fill: '#f0b53d', stroke: '#7c4b14', 'stroke-width': 0.55 }));
    return svg;
  }

  function printablePacketProgress(cottageState) {
    var packets = normalizeReadingPackets(cottageState && cottageState.readingPackets);
    var packet = packets.find(function (p) {
      // A standalone file only carries its assigned readings.
      return readingPacketIds(p.key).every(function (id) { return listeningTask(id).data.questions.length; });
    });
    if (!packet) return '';
    var plan = readingPacketPlan(packet.key);
    var finished = packet.steps.filter(function (s) { return s.finished; }).length;
    var rows = plan.readings.map(function (r, i) {
      var step = packet.steps[i], questions = listeningTask(r.id).data.questions;
      var note = step.finished ? 'Complete' : step.found + ' of ' + questions.length + ' clues found';
      var revisit = step.review.map(function (index) { return index + 1; });
      if (revisit.length) {
        var coaching = listeningTask(r.id).data.coaching;
        var cue = coaching && coaching[step.review[0]];
        note += '. Revisit ' + (revisit.length === 1 ? 'question ' : 'questions ') + revisit.join(', ') +
          '. Ask again, “' + questions[step.review[0]][1] + '”' + (cue ? ' ' + cue[1] : '');
      }
      return '<li><strong>' + escHtml(r.title) + '</strong> &middot; ' + escHtml(note) + '</li>';
    });
    return '<section class="card" data-st-print-packet="1"><strong>Recent story packet &middot; ' +
      escHtml(plan.title) + ' (' + finished + ' of ' + plan.readings.length + ' complete)</strong><ol>' + rows.join('') +
      '</ol><p>Discuss together. ' + escHtml(plan.prompt) + '</p></section>';
  }

  function buildReadingLogHtml(key, cottageState) {
    var plan = readingPacketPlan(key);
    if (!plan) return '';
    // This file may travel between home and school. Include only this assignment.
    var packet = readingPacketProgress(cottageState, key);
    var details = printablePacketProgress({ readingPackets: [packet] });
    if (!details) return '';
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<meta http-equiv="Content-Security-Policy" content="default-src &#39;none&#39;; style-src &#39;unsafe-inline&#39;">' +
      '<meta name="story-packet-bookmark-v1" content="' + encodeURIComponent(JSON.stringify(packet)) + '">' +
      '<title>Reading log &middot; ' + escHtml(plan.title) + '</title><style>' +
      'body{max-width:43rem;margin:2rem auto;padding:0 1rem;color:#183e35;font:1.05rem/1.5 system-ui,sans-serif}' +
      'h1,h2{font-family:Georgia,serif;margin:0 0 .4em}h2{margin-top:1em;font-size:1.3em}.card{border-top:3px solid #35735d;padding-top:1rem}' +
      'ol{padding-left:1.6em}li{margin:.65em 0;break-inside:avoid}.lines{height:2.2em;border-bottom:1px solid #879990}' +
      '@page{margin:.6in}@media print{body{margin:0;padding:0;font-size:12pt}}</style></head>' +
      '<body><main><h1>My reading log</h1><p>Name _________________________ &nbsp; Date _____________</p>' + details +
      '<h2>What I noticed</h2><p>Tell a partner, draw, or write. Point out the words that helped you.</p>' +
      '<div class="lines"></div><div class="lines"></div><div class="lines"></div>' +
      '<p>Clues show practice progress. A question marked for review took another try.</p>' +
      '<p>To continue on another device, open the same offline packet and choose <strong>Resume from a log</strong>. Select this saved HTML file.</p></main></body></html>';
  }

  function buildPrintableProgressReportHtml(summary, cottageState, opts) {
    var o = opts || {};
    var sum = summary || summarizeLongitudinalProgress(cottageState);
    var sparkSvg = '';
    if (typeof o.sparkbarsSvg === 'string') sparkSvg = sanitizeSvgMarkup(o.sparkbarsSvg);
    else if (o.sparkbarsSvg && o.sparkbarsSvg.nodeType === 1) sparkSvg = sanitizeSvgMarkup(serializeSvgNode(o.sparkbarsSvg));
    else {
      var renderDoc = o.doc || (root && root.document) || null;
      if (renderDoc) sparkSvg = sanitizeSvgMarkup(serializeSvgNode(buildGrowthSparkbarsSvg(renderDoc, sum)));
    }
    var title = cleanStr(o.title || PORTFOLIO_COPY.report.title, 80);
    function fmtPct(obj) { return (obj && typeof obj.avgPct === 'number') ? (obj.avgPct + '%') : '\u2014'; }
    var subjRows = [['Phonics', sum.subjects.phonics], ['Vocabulary', sum.subjects.vocab], ['Math', sum.subjects.math]].map(function (pair) {
      return '<tr><td><strong>' + escHtml(pair[0]) + '</strong></td><td>' + pair[1].runs + '</td><td>' + escHtml(fmtPct(pair[1])) + '</td></tr>';
    }).join('');
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<meta http-equiv="Content-Security-Policy" content="' + STRICT_PRINT_CSP + '">' +
      '<meta name="referrer" content="no-referrer">' +
      '<title>' + escHtml(title) + '</title><style>' +
      '@page{size:letter;margin:0.45in;}*{box-sizing:border-box;}' +
      'body{font-family:Georgia,"Palatino Linotype",serif;color:#1e2f28;background:#fbf7ed;max-width:760px;margin:0 auto;padding:18px;line-height:1.45;}' +
      '.report{background:#fffdf9;border:2px solid #594633;border-radius:12px;padding:18px 20px;}' +
      'header{border-bottom:2px solid #d9cab0;padding-bottom:10px;margin-bottom:12px;}' +
      'h1{margin:0 0 4px;font-size:1.45rem;color:#14493d;}' +
      'h2{margin:14px 0 6px;font-size:1.05rem;color:#14493d;border-bottom:1px solid #dfd2ba;padding-bottom:2px;font-family:system-ui,-apple-system,sans-serif;}' +
      '.student-fields{margin:6px 0 0;font-family:system-ui,-apple-system,sans-serif;font-size:0.86rem;color:#3d2f22;}' +
      '.stats-row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:10px 0;font-family:system-ui,-apple-system,sans-serif;}' +
      '.stat-box{border:1.5px solid #bfa988;border-radius:9px;padding:9px 10px;background:#faf5e8;text-align:center;}' +
      '.stat-val{display:block;font-size:1.3rem;font-weight:700;color:#14493d;}.stat-lbl{display:block;font-size:0.78rem;color:#4a3c2e;}' +
      '.spark-wrap{margin:10px 0;text-align:center;break-inside:avoid;}.spark-wrap svg{display:block;max-width:100%;height:auto;margin:0 auto;border:1px solid #cbbba0;border-radius:9px;background:#fffefb;}' +
      'table{width:100%;border-collapse:collapse;font-family:system-ui,-apple-system,sans-serif;font-size:0.88rem;margin:6px 0;}' +
      'th,td{border:1px solid #cbbba0;padding:6px 10px;text-align:left;}th{background:#eef5f1;color:#14493d;}' +
      '.grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;font-family:system-ui,-apple-system,sans-serif;font-size:0.86rem;}' +
      '.card{border:1.5px solid #cbbba0;border-radius:9px;padding:10px 12px;background:#fffefb;break-inside:avoid;}.card ul{margin:4px 0 0;padding-left:18px;}.card li{margin-bottom:3px;}' +
      '.next-box{margin-top:12px;padding:10px 12px;border:1.5px solid #146153;border-radius:9px;background:#edf7f3;font-family:system-ui,-apple-system,sans-serif;font-size:0.9rem;break-inside:avoid;}' +
      '.foot{margin:12px 0 0;font-family:system-ui,-apple-system,sans-serif;font-size:0.74rem;color:#5a4636;}' +
      PRINTABLE_BILINGUAL_CSS +
      '@media print{body{background:#fff;padding:0;max-width:none;}.report{border-width:1.5px;}}' +
      '@media (forced-colors:active){.report,.stat-box,.card,.next-box,th,td{border-color:CanvasText;}}' +
      '</style></head><body><main><article class="report" data-st-printable-progress="1">' +
      '<header><h1>' + escHtml(title) + '</h1><p class="student-fields">Name: ________________________ &nbsp;&nbsp; Date: ______________</p></header>' +
      buildPrintableBilingualHtml(o.homeLang, o.homePack, escHtml) +
      '<div class="stats-row">' +
        '<div class="stat-box"><span class="stat-val">' + sum.totalSessions + '</span><span class="stat-lbl">Practice Sessions</span></div>' +
        '<div class="stat-box"><span class="stat-val">' + sum.distinctDays + '</span><span class="stat-lbl">Active Days</span></div>' +
        '<div class="stat-box"><span class="stat-val">' + sum.smoothStarsTotal + ' / ' + sum.smoothStarsMax + '</span><span class="stat-lbl">Smooth Reading Stars</span></div>' +
      '</div>' +
      (sparkSvg ? ('<div class="spark-wrap" data-st-print-sparkbars="1">' + sparkSvg + '</div>') : '') +
      '<section class="card"><strong>Latest recorded trail</strong><p>' + evidenceLines(recentEvidence(cottageState)).map(escHtml).join('<br>') + '</p></section>' +
      normalizeGarden(cottageState && cottageState.reviewGarden).map(function (c) {
        return '<section class="card"><strong>Ungraded follow-up · ' + escHtml(reviewLabel(c)) + '</strong><p>' + escHtml(reviewNote(c)) + ' ' + escHtml(reviewWhen(c)) + '</p></section>';
      }).join('') +
      '<section><h2>Subject First-Try Accuracy</h2><table aria-label="Subject first-try accuracy"><thead><tr><th scope="col">Subject</th><th scope="col">Sessions</th><th scope="col">Average First-Try</th></tr></thead><tbody>' + subjRows + '</tbody></table></section>' +
      '<section class="grid-2">' +
        '<div class="card"><strong>Reading Passages by Band</strong><ul>' +
          '<li>Early (Gr 1\u20132): ' + sum.bands.early.done + ' / ' + sum.bands.early.total + '</li>' +
          '<li>Growing (Gr 3\u20135): ' + sum.bands.growing.done + ' / ' + sum.bands.growing.total + '</li>' +
          '<li>Fluent (Gr 4\u20136): ' + sum.bands.fluent.done + ' / ' + sum.bands.fluent.total + '</li>' +
        '</ul></div>' +
        '<div class="card"><strong>Stories &amp; Valley Pathways</strong><ul>' +
          '<li>Village Storybooks: ' + sum.books.done + ' / ' + sum.books.total + '</li>' +
          '<li>Sound Stories: ' + sum.soundStories.done + ' / ' + sum.soundStories.total + '</li>' +
          '<li>Math Stories: ' + sum.mathStories.done + ' / ' + sum.mathStories.total + '</li>' +
          '<li>Sentence Builder: ' + sum.sentences.done + ' / ' + sum.sentences.total + '</li>' +
          '<li>Valley Pathways Walked: ' + sum.pathways.done + ' / ' + sum.pathways.total + '</li>' +
        '</ul></div>' +
      '</section>' +
      '<section class="next-box" data-st-print-next-step="1"><strong>Recommended Next Practice:</strong> ' + escHtml(sum.nextStep) + '</section>' +
      printablePacketProgress(cottageState) +
      (function () {
        var fList = normalizeFluencyChecks(cottageState && cottageState.fluencyChecks);
        var rList = normalizeRetoldPassages(cottageState && cottageState.retoldPassages);
        if (!fList.length && !rList.length) return '';
        var latest = fList[0];
        var rubMap = { accuracy: 'Accuracy', phrasing: 'Phrasing', expression: 'Expression' };
        var rubTxt = latest ? ((latest.rubric || []).map(function (rk) { return rubMap[rk] || rk; }).join(', ') || 'Self-reflection recorded') : '';
        var summaryLine = latest
          ? ('Latest reading \u00b7 ' + escHtml(latest.title || latest.passageId) + (latest.simpler ? ' (simpler wording)' : '') +
            (latest.wpm ? (' \u00b7 Estimated pace ' + latest.wpm + ' WPM (' + latest.wordsRead + ' words in ' + latest.elapsedSec + 's). Accuracy was not measured.') : ' \u00b7 No pace estimate') +
            ' \u00b7 Self-check \u00b7 ' + escHtml(rubTxt))
          : 'Oral reading & retell practice recorded.';
        var retellLine = rList.length ? (' \u00b7 Oral retells practiced: ' + rList.length) : '';
        return '<section class="card" data-st-print-fluency="1"><strong>Reading Fluency &amp; Retell Practice (' + fList.length + ' check' + (fList.length === 1 ? '' : 's') + retellLine + ')</strong><p>' +
          summaryLine + '</p></section>';
      })() +
      '<p class="foot">' + escHtml(PORTFOLIO_COPY.report.footerNote) + '</p>' +
      '</article></main></body></html>';
  }

  function buildPrintableMathStoryHtml(taskOrId, optDoc, opts) {
    var o = opts || {};
    var task = typeof taskOrId === 'string' ? listeningTask(taskOrId) : taskOrId;
    if (!task || !Array.isArray(task.data)) return '';
    var md = task.data;
    var title = cleanStr(md[0] || task.title || 'Math Story', 80);
    var kind = String(md[1] || 'combine'), a = Number(md[2]) || 0, op = String(md[3] || '+'), b = Number(md[4]) || 0;
    var unit = cleanStr(md[5] || 'items', 32), labelA = cleanStr(md[6] || 'Part A', 32), labelB = cleanStr(md[7] || 'Part B', 32);
    var modelHint = cleanStr(md[8] || '', 180), strategyTip = cleanStr(md[9] || '', 200);
    var total = op === '\u00d7' ? (a * b) : (op === '+' ? (a + b) : (a - b));
    var storyPrompt = cleanStr(o.storyText || (LISTENING_TEXT && LISTENING_TEXT[task.id]) || modelHint, 360);
    var renderDoc = optDoc || (root && root.document) || null;
    var svgMarkup = '';
    if (typeof o.svgMarkup === 'string') svgMarkup = sanitizeSvgMarkup(o.svgMarkup);
    else if (renderDoc && typeof buildMathStoryScene === 'function') {
      var node = buildMathStoryScene(renderDoc, task, false);
      if (node) svgMarkup = sanitizeSvgMarkup(serializeSvgNode(node));
    }
    var kindLabel = kind === 'equal_groups' ? 'Equal groups' : (kind === 'compare' ? 'Compare bars' : (kind === 'change' ? 'Start & change' : 'Part-part-whole'));
    var barHtml = '';
    if (kind === 'equal_groups') {
      var cells = [];
      for (var gi = 0; gi < Math.min(8, Math.max(2, a)); gi++) cells.push('<span class="bar-cell bar-a">' + escHtml(labelA) + ' ' + (gi + 1) + ': ' + b + '</span>');
      barHtml = '<div class="bar-model" data-st-print-bar-model="1"><div class="bar-row">' + cells.join('') + '</div><div class="bar-row"><span class="bar-cell bar-total">Total ' + escHtml(unit) + ': ?</span></div></div>';
    } else if (op === '+') {
      barHtml = '<div class="bar-model" data-st-print-bar-model="1"><div class="bar-row"><span class="bar-cell bar-a">' + escHtml(labelA) + ': ' + a + '</span><span class="bar-cell bar-b">' + escHtml(labelB) + ': ' + b + '</span></div><div class="bar-row"><span class="bar-cell bar-total">Total ' + escHtml(unit) + ': ?</span></div></div>';
    } else {
      barHtml = '<div class="bar-model" data-st-print-bar-model="1"><div class="bar-row"><span class="bar-cell bar-total">Whole / Larger (' + escHtml(labelA) + '): ' + a + '</span></div><div class="bar-row"><span class="bar-cell bar-a">' + escHtml(labelB) + ': ' + b + '</span><span class="bar-cell bar-missing">Missing part: ?</span></div></div>';
    }
    var calcChoices = [a + ' + ' + b, a + ' \u2212 ' + b, a + ' \u00d7 ' + b].map(function (expr) {
      return '<li class="calc-pill"><span class="chk">&#9744;</span> ' + escHtml(expr) + '</li>';
    }).join('');
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<meta http-equiv="Content-Security-Policy" content="' + STRICT_PRINT_CSP + '">' +
      '<meta name="referrer" content="no-referrer">' +
      '<title>' + escHtml(title) + ' \u2014 Printable Math Story</title><style>' +
      '@page{size:letter;margin:0.45in;}*{box-sizing:border-box;}' +
      'body{font-family:Georgia,"Palatino Linotype",serif;color:#1e2f28;background:#fbf7ed;max-width:760px;margin:0 auto;padding:18px;line-height:1.45;}' +
      '.sheet{background:#fffdf9;border:2px solid #594633;border-radius:12px;padding:18px 20px;}' +
      'header{border-bottom:2px solid #d9cab0;padding-bottom:8px;margin-bottom:12px;}' +
      '.head-top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:8px;}' +
      'h1{margin:0;font-size:1.45rem;color:#14493d;}' +
      '.badge{font-family:system-ui,-apple-system,sans-serif;font-size:0.78rem;font-weight:700;padding:2px 10px;border-radius:999px;background:#146153;color:#fffdf6;}' +
      '.student-fields{margin:7px 0 0;font-family:system-ui,-apple-system,sans-serif;font-size:0.86rem;color:#3d2f22;}' +
      '.art-wrap{margin:10px 0;text-align:center;break-inside:avoid;}.art-wrap svg{display:block;width:100%;max-width:440px;height:auto;margin:0 auto;border:1.5px solid #8a7357;border-radius:10px;}' +
      '.art-wrap svg *{animation:none !important;transition:none !important;}' +
      '.story-box{padding:10px 12px;border:1.5px solid #cbbba0;border-radius:9px;background:#faf5e8;font-size:1.05rem;margin-bottom:10px;}' +
      'h2{margin:12px 0 6px;font-size:1.02rem;color:#14493d;font-family:system-ui,-apple-system,sans-serif;border-bottom:1px solid #dfd2ba;padding-bottom:2px;}' +
      '.bar-model{font-family:system-ui,-apple-system,sans-serif;margin:8px 0 10px;break-inside:avoid;}.bar-row{display:flex;gap:6px;margin-bottom:5px;}' +
      '.bar-cell{flex:1;text-align:center;padding:8px 6px;border-radius:7px;font-weight:700;font-size:0.88rem;border:1.5px solid #594633;}' +
      '.bar-a{background:#e4f2ec;color:#14493d;}.bar-b{background:#fcf0d2;color:#4a3312;}.bar-total{background:#f2ead8;color:#2b2118;}.bar-missing{background:#fff;border-style:dashed;color:#14493d;}' +
      '.calc-list{list-style:none;display:flex;flex-wrap:wrap;gap:10px;margin:6px 0 10px;padding:0;font-family:system-ui,-apple-system,sans-serif;}' +
      '.calc-pill{flex:1 1 130px;border:1.5px solid #8a7357;border-radius:8px;padding:8px 10px;font-size:0.96rem;font-weight:700;background:#fff;}' +
      '.work-box{border:1.5px dashed #8a7357;border-radius:9px;padding:10px 12px;min-height:84px;font-family:system-ui,-apple-system,sans-serif;font-size:0.86rem;color:#4a3c2e;margin-bottom:10px;}' +
      '.retell-box{padding:9px 11px;border:1.5px solid #96bbb0;border-radius:9px;background:#f4faf7;font-family:system-ui,-apple-system,sans-serif;font-size:0.88rem;}' +
      '.key-fold{margin-top:14px;padding-top:9px;border-top:2px dashed #8a7357;font-family:system-ui,-apple-system,sans-serif;font-size:0.82rem;break-inside:avoid;}' +
      '.key-note{margin:0 0 4px;font-size:0.74rem;text-transform:uppercase;letter-spacing:0.04em;color:#5a4636;font-weight:700;}' +
      '.foot{margin:10px 0 0;font-family:system-ui,-apple-system,sans-serif;font-size:0.74rem;color:#5a4636;}' +
      PRINTABLE_BILINGUAL_CSS +
      '@media print{body{background:#fff;padding:0;max-width:none;}.sheet{border-width:1.5px;}}' +
      '@media (forced-colors:active){.sheet,.bar-cell,.calc-pill,.work-box,.retell-box,.key-fold{border-color:CanvasText;}}' +
      '</style></head><body><main><article class="sheet" data-st-printable-math="1" data-st-math-id="' + escHtml(task.id || 'math') + '">' +
      '<header><div class="head-top"><h1>' + escHtml(title) + '</h1><span class="badge">Math Story \u00b7 ' + escHtml(kindLabel) + '</span></div>' +
      '<p class="student-fields">Name: ________________________ &nbsp;&nbsp; Date: ______________</p></header>' +
      buildPrintableBilingualHtml(o.homeLang, o.homePack, escHtml) +
      (svgMarkup ? ('<div class="art-wrap" data-st-print-math-art="1">' + svgMarkup + '</div>') : '') +
      '<div class="story-box" data-st-print-math-prompt="1">' + escHtml(storyPrompt) + '</div>' +
      '<h2>1. Bar Model</h2>' + barHtml +
      '<h2>2. Choose the Calculation</h2><ul class="calc-list">' + calcChoices + '</ul>' +
      '<h2>3. Solve &amp; Check</h2><div class="work-box">Show your steps here:<br><br><br><strong>Final answer:</strong> ______________ ' + escHtml(unit) + '</div>' +
      '<div class="retell-box"><strong>Explain your thinking:</strong> Point to the missing part on the bars and explain what your answer means in this story.</div>' +
      '<section class="key-fold" data-st-print-math-key="1"><p class="key-note">Teacher Answer Key \u2014 Fold or trim before handing to students</p>' +
      '<p><strong>Equation:</strong> ' + escHtml(a + ' ' + op + ' ' + b + ' = ' + total + ' ' + unit) + (strategyTip ? (' &nbsp;&middot;&nbsp; <strong>Strategy:</strong> ' + escHtml(strategyTip)) : '') + '</p></section>' +
      '<p class="foot">Made offline with zero AI, zero accounts, and zero student personal data.</p>' +
      '</article></main></body></html>';
  }

  function buildPrintableSentenceHtml(taskOrId, optDoc, opts) {
    var o = opts || {};
    var task = typeof taskOrId === 'string' ? listeningTask(taskOrId) : taskOrId;
    if (!task || !Array.isArray(task.data)) return '';
    var sd = task.data;
    var title = cleanStr(sd[0] || task.title || 'Sentence Builder', 80);
    var focus = cleanStr(sd[1] || 'connect', 28), ask = cleanStr(sd[2] || 'Choose the best ending.', 200);
    var correctChoice = cleanStr(sd[3] || '', 200), distractor = cleanStr(sd[4] || '', 200);
    var explanation = cleanStr(sd[5] || '', 220), fullModel = cleanStr(sd[6] || '', 240);
    var rawPrompt = String(o.promptText || (LISTENING_TEXT && LISTENING_TEXT[task.id]) || '').replace(/blank/gi, '_____.');
    var promptLine = cleanStr(rawPrompt, 260);
    var renderDoc = optDoc || (root && root.document) || null;
    var sIdx = Number(String(task.id || '').slice(8)) - 1;
    var sceneKey = o.sceneKey || (sIdx >= 0 ? SENTENCE_TOPIC_MAP[sIdx] : '') || 'pond';
    var svgMarkup = '';
    if (typeof o.svgMarkup === 'string') svgMarkup = sanitizeSvgMarkup(o.svgMarkup);
    else if (renderDoc && typeof buildReadingScene === 'function' && sceneKey) {
      var node = buildReadingScene(renderDoc, sceneKey, o.sceneKey ? undefined : SENTENCE_SCENE_LINES[sIdx]);
      if (node) svgMarkup = sanitizeSvgMarkup(serializeSvgNode(node));
    }
    var numMatch = /(\d+)$/.exec(String(task.id || ''));
    var flip = numMatch ? (parseInt(numMatch[1], 10) % 2 === 0) : false;
    var choiceList = flip ? [distractor, correctChoice] : [correctChoice, distractor];
    var choicesHtml = choiceList.filter(Boolean).map(function (c) {
      return '<li class="choice-item"><span class="chk">&#9744;</span> <span>' + escHtml(c) + '</span></li>';
    }).join('');
    var retellPrompt = cleanStr(o.retellPrompt || ('Use \u201C' + focus + '\u201D to connect two new ideas of your own.'), 200);
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<meta http-equiv="Content-Security-Policy" content="' + STRICT_PRINT_CSP + '">' +
      '<meta name="referrer" content="no-referrer">' +
      '<title>' + escHtml(title) + ' \u2014 Printable Sentence Sheet</title><style>' +
      '@page{size:letter;margin:0.45in;}*{box-sizing:border-box;}' +
      'body{font-family:Georgia,"Palatino Linotype",serif;color:#1e2f28;background:#fbf7ed;max-width:760px;margin:0 auto;padding:18px;line-height:1.45;}' +
      '.sheet{background:#fffdf9;border:2px solid #594633;border-radius:12px;padding:18px 20px;}' +
      'header{border-bottom:2px solid #d9cab0;padding-bottom:8px;margin-bottom:12px;}' +
      '.head-top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:8px;}' +
      'h1{margin:0;font-size:1.45rem;color:#14493d;}' +
      '.badge{font-family:system-ui,-apple-system,sans-serif;font-size:0.78rem;font-weight:700;padding:2px 10px;border-radius:999px;background:#146153;color:#fffdf6;}' +
      '.student-fields{margin:7px 0 0;font-family:system-ui,-apple-system,sans-serif;font-size:0.86rem;color:#3d2f22;}' +
      '.art-wrap{margin:10px 0;text-align:center;break-inside:avoid;}.art-wrap svg{display:block;width:100%;max-width:420px;height:auto;margin:0 auto;border:1.5px solid #8a7357;border-radius:10px;}' +
      '.art-wrap svg *{animation:none !important;transition:none !important;}' +
      '.prompt-box{padding:10px 12px;border:1.5px solid #cbbba0;border-radius:9px;background:#faf5e8;font-size:1.06rem;margin-bottom:10px;}' +
      'h2{margin:12px 0 6px;font-size:1.02rem;color:#14493d;font-family:system-ui,-apple-system,sans-serif;border-bottom:1px solid #dfd2ba;padding-bottom:2px;}' +
      '.choice-list{list-style:none;margin:6px 0 12px;padding:0;font-family:system-ui,-apple-system,sans-serif;}' +
      '.choice-item{display:flex;align-items:flex-start;gap:8px;border:1.5px solid #8a7357;border-radius:8px;padding:9px 11px;margin-bottom:8px;background:#fff;font-size:0.95rem;}' +
      '.write-line{border-bottom:1.5px solid #8a7357;height:26px;margin:8px 0 12px;}' +
      '.retell-box{padding:9px 11px;border:1.5px solid #96bbb0;border-radius:9px;background:#f4faf7;font-family:system-ui,-apple-system,sans-serif;font-size:0.88rem;}' +
      '.key-fold{margin-top:14px;padding-top:9px;border-top:2px dashed #8a7357;font-family:system-ui,-apple-system,sans-serif;font-size:0.82rem;break-inside:avoid;}' +
      '.key-note{margin:0 0 4px;font-size:0.74rem;text-transform:uppercase;letter-spacing:0.04em;color:#5a4636;font-weight:700;}' +
      '.foot{margin:10px 0 0;font-family:system-ui,-apple-system,sans-serif;font-size:0.74rem;color:#5a4636;}' +
      PRINTABLE_BILINGUAL_CSS +
      '@media print{body{background:#fff;padding:0;max-width:none;}.sheet{border-width:1.5px;}}' +
      '@media (forced-colors:active){.sheet,.choice-item,.retell-box,.key-fold{border-color:CanvasText;}}' +
      '</style></head><body><main><article class="sheet" data-st-printable-sentence="1" data-st-sentence-id="' + escHtml(task.id || 'sentence') + '">' +
      '<header><div class="head-top"><h1>' + escHtml(title) + '</h1><span class="badge">Sentence focus \u00b7 ' + escHtml(focus) + '</span></div>' +
      '<p class="student-fields">Name: ________________________ &nbsp;&nbsp; Date: ______________</p></header>' +
      buildPrintableBilingualHtml(o.homeLang, o.homePack, escHtml) +
      (svgMarkup ? ('<div class="art-wrap" data-st-print-sentence-art="1">' + svgMarkup + '</div>') : '') +
      (promptLine ? ('<div class="prompt-box" data-st-print-sentence-prompt="1">' + escHtml(promptLine) + '</div>') : '') +
      '<h2>1. ' + escHtml(ask) + '</h2><ul class="choice-list">' + choicesHtml + '</ul>' +
      '<h2>2. Write the Complete Sentence</h2><div class="write-line" aria-hidden="true"></div><div class="write-line" aria-hidden="true"></div>' +
      '<div class="retell-box"><strong>Partner Talk:</strong> ' + escHtml(retellPrompt) + '<div class="write-line" aria-hidden="true"></div></div>' +
      '<section class="key-fold" data-st-print-sentence-key="1"><p class="key-note">Teacher Answer Key \u2014 Fold or trim before handing to students</p>' +
      '<p><strong>Best choice:</strong> ' + escHtml(correctChoice) + '<br><strong>Model sentence:</strong> ' + escHtml(fullModel) + (explanation ? ('<br><strong>Why:</strong> ' + escHtml(explanation)) : '') + '</p></section>' +
      '<p class="foot">Made offline with zero AI, zero accounts, and zero student personal data.</p>' +
      '</article></main></body></html>';
  }

  var STARGAZER_CONSTELLATIONS = [
    { route: 'brook-crates-lantern', name: 'The Lantern Fox', lore: 'Three amber stars curve from the brook stones to the harbor pier lantern.', stars: [[62, 210], [108, 178], [148, 214]] },
    { route: 'train-garden-lantern', name: 'The Orchard Express', lore: 'Bright rail stars arc across the evening apple boughs.', stars: [[168, 140], [218, 118], [262, 146]] },
    { route: 'bridge-meadow-lighthouse', name: 'The Starlight Beacon', lore: 'A golden coastal crown glowing above the mill wheel and clover field.', stars: [[308, 92], [358, 70], [408, 96]] },
    { route: 'train-crates-lantern', name: 'The Harbor Whistle', lore: 'Steady silver stars tracking the evening steam train to the pier.', stars: [[442, 134], [492, 112], [534, 144]] },
    { route: 'brook-garden-lantern', name: 'The Blossom Reed', lore: 'A gentle crescent arching over reeds and sunlit orchard baskets.', stars: [[548, 206], [584, 172], [608, 212]] },
    { route: 'bridge-meadow-lantern', name: 'The Clover Mill', lore: 'Warm honeycomb stars turning slowly above the wooden footbridge.', stars: [[86, 126], [126, 94], [164, 122]] },
    { route: 'brook-crates-lighthouse', name: 'The Harbor Compass', lore: 'Three crisp points lining up the stepping stones with the sea cliffs.', stars: [[212, 204], [254, 176], [296, 208]] },
    { route: 'train-meadow-lantern', name: 'The Pine Ridge Dipper', lore: 'Tall ridge stars pouring quiet twilight over the wildflower meadow.', stars: [[336, 166], [382, 140], [426, 170]] },
    { route: 'bridge-garden-lighthouse', name: 'The Cedar Arch', lore: 'Curved timber stars spanning from creek banks to the cliff beam.', stars: [[466, 206], [506, 178], [538, 214]] },
    { route: 'brook-meadow-lantern', name: 'The Mossy Firefly', lore: 'Soft meadow sparks twinkling above cool stepping stones.', stars: [[64, 72], [104, 48], [140, 74]] },
    { route: 'train-crates-lighthouse', name: 'The Coastal Ferry', lore: 'Twin pier lamps reflected beneath a guiding lighthouse star.', stars: [[192, 68], [238, 46], [278, 72]] },
    { route: 'bridge-garden-lantern', name: 'The Sunlit Wheel', lore: 'Spinning waterwheel stars beside the orchard harvest lanterns.', stars: [[446, 68], [492, 46], [534, 72]] },
    { route: 'brook-meadow-lighthouse', name: 'The Silver Creek', lore: 'A sparkling ribbon linking clear brook ripples to coastal starlight.', stars: [[118, 252], [164, 232], [206, 256]] },
    { route: 'train-garden-lighthouse', name: 'The Cliffside Apple', lore: 'Harvest stars climbing from the depot toward the harbor lens.', stars: [[258, 248], [304, 224], [348, 252]] },
    { route: 'bridge-crates-lantern', name: 'The Ferry Pier', lore: 'Sturdy timber stars moored softly beside the warm campfire glow.', stars: [[390, 246], [434, 222], [478, 250]] },
    { route: 'brook-garden-lighthouse', name: 'The Willow Prism', lore: 'Soft twilight stars shimmering between willow branches and coastal glass.', stars: [[516, 254], [558, 232], [596, 256]] },
    { route: 'train-meadow-lighthouse', name: 'The Honeybee Wing', lore: 'Three swift stars gliding from clover blooms to Starlight Cove.', stars: [[558, 108], [590, 82], [614, 114]] },
    { route: 'bridge-crates-lighthouse', name: 'The Keeper\u2019s Bell', lore: 'Bright brass stars chiming clearly across the harbor bay.', stars: [[320, 42], [358, 28], [396, 44]] }
  ];

  function buildStargazerSkySvg(doc, cottageState, selectedRoute) {
    var st = normalizeCottageObj(cottageState);
    var walked = Object.create(null);
    (st.completedRoutes || []).forEach(function (rk) { walked[rk] = true; });
    var sel = normalizeRouteKey(selectedRoute) || PATHWAY_CYCLE[0];
    var svg = svgEl(doc, 'svg', {
      viewBox: '0 0 640 320',
      width: 640,
      height: 320,
      class: 'st-scene-svg st-stargazer-svg',
      role: 'img',
      'aria-label': 'Observatory night sky showing ' + (st.completedRoutes || []).length + ' of ' + STARGAZER_CONSTELLATIONS.length + ' lit valley constellations'
    });
    svg.appendChild(svgEl(doc, 'rect', { x: 0, y: 0, width: 640, height: 320, fill: '#122233' }));
    svg.appendChild(svgEl(doc, 'rect', { x: 0, y: 170, width: 640, height: 150, fill: '#183047', opacity: '0.65' }));
    svg.appendChild(svgEl(doc, 'circle', { cx: 564, cy: 52, r: 22, fill: '#f8e6b4', opacity: '0.92' }));
    svg.appendChild(svgEl(doc, 'circle', { cx: 572, cy: 46, r: 18, fill: '#122233' }));
    var bgDust = [[36, 32], [156, 30], [292, 128], [418, 106], [516, 146], [28, 168], [618, 158], [228, 152], [362, 210], [496, 268]];
    bgDust.forEach(function (pt, di) {
      svg.appendChild(svgEl(doc, 'circle', {
        cx: pt[0], cy: pt[1], r: (di % 2 === 0) ? 1.5 : 1.1,
        fill: '#d9e8f5', opacity: '0.55',
        class: 'st-sg-dust st-anim-twinkle'
      }));
    });
    STARGAZER_CONSTELLATIONS.forEach(function (c) {
      var isLit = !!walked[c.route];
      var isSel = c.route === sel;
      var g = svgEl(doc, 'g', {
        class: 'st-sg-constellation' + (isLit ? ' st-sg-lit' : ' st-sg-unlit') + (isSel ? ' st-sg-selected' : ''),
        'data-st-sg-route': c.route
      });
      for (var si = 0; si < c.stars.length - 1; si++) {
        var a = c.stars[si], b = c.stars[si + 1];
        var lineAttrs = {
          x1: a[0], y1: a[1], x2: b[0], y2: b[1],
          stroke: isLit ? '#f4cf72' : (isSel ? '#a6cde8' : '#587898'),
          'stroke-width': isSel ? 2.4 : (isLit ? 1.8 : 1.1),
          class: 'st-sg-line'
        };
        if (!isLit) lineAttrs['stroke-dasharray'] = '4 4';
        g.appendChild(svgEl(doc, 'line', lineAttrs));
      }
      c.stars.forEach(function (pt, idx) {
        if (isSel) {
          g.appendChild(svgEl(doc, 'circle', {
            cx: pt[0], cy: pt[1], r: 8.5,
            fill: 'none', stroke: isLit ? '#ffe699' : '#9ed2f5',
            'stroke-width': 1.6, class: 'st-sg-halo'
          }));
        }
        g.appendChild(svgEl(doc, 'circle', {
          cx: pt[0], cy: pt[1], r: isLit ? (idx === 1 ? 4.4 : 3.4) : 2.5,
          fill: isLit ? '#ffea9c' : (isSel ? '#d4ecff' : '#7b9ab8'),
          class: 'st-sg-star' + (isLit ? ' st-anim-twinkle' : '')
        }));
      });
      svg.appendChild(g);
    });
    svg.appendChild(svgEl(doc, 'path', {
      d: 'M0 296 L40 278 L72 292 L114 274 L162 294 L218 280 L276 296 L338 276 L396 292 L456 278 L516 294 L578 276 L640 292 L640 320 L0 320 Z',
      fill: '#0b1722'
    }));
    return svg;
  }

  function buildPrintableScrapbookHtml(cottageState, optDoc, opts) {
    var st = normalizeCottageObj(cottageState);
    var o = opts || {};
    var renderDoc = optDoc || (root && root.document) || null;
    var weather = o.weather || WEATHER_MOODS[0];
    var chapter = getCottageChapter(st);
    var comp = COMPANION_BY_ID[st.companion] || COMPANIONS[0];
    var totalPlaced = countAllPlaced(st.placed);
    var porchOpen = isPorchUnlocked(st);
    var obsOpen = isObservatoryUnlocked(st);
    var earnedList = getEarnedStoryBadges(st);
    var earnedSet = Object.create(null);
    earnedList.forEach(function (b) { earnedSet[b.id] = true; });
    var smoothTotal = countSmoothStars(st.smoothStars).total;
    var routesDone = Array.isArray(st.completedRoutes) ? st.completedRoutes.length : 0;
    var masteredWords = collectMasteredWords(st).slice(0, 18);
    var bilingualHtml = buildPrintableBilingualHtml(o.homeLang, o.homePack, escHtml);

    var roomsHtml = [];
    function captureRoom(label, svgNode) {
      if (!svgNode) return;
      var markup = sanitizeSvgMarkup(serializeSvgNode(svgNode));
      if (markup) roomsHtml.push('<figure class="room-card"><figcaption>' + escHtml(label) + '</figcaption><div class="room-art">' + markup + '</div></figure>');
    }
    if (renderDoc) {
      if (typeof buildCottageSvg === 'function') captureRoom('Inside Cottage (' + countPlacedInRoom(st.placed, 'cottage') + '/6)', buildCottageSvg(renderDoc, weather, st.placed, '', null, st.wallPalette));
      if (porchOpen && typeof buildPorchSvg === 'function') captureRoom('Front Porch (' + countPlacedInRoom(st.placed, 'porch') + '/6)', buildPorchSvg(renderDoc, weather, st.placed, '', null));
      if (obsOpen && typeof buildObservatorySvg === 'function') captureRoom('Attic Observatory (' + countPlacedInRoom(st.placed, 'observatory') + '/6)', buildObservatorySvg(renderDoc, weather, st.placed, '', null, st.wallPalette));
    }
    var compCrestHtml = '';
    if (renderDoc && typeof renderDoc.createElementNS === 'function') {
      var compNode = buildCompanionSvg(renderDoc, st.companion, 'cheering', st.accessory);
      var compSvg = compNode ? sanitizeSvgMarkup(serializeSvgNode(compNode)) : '';
      if (compSvg) compCrestHtml = '<span class="comp-crest" data-st-scrapbook-companion="1">' + compSvg + '</span>';
    }
    var skyMarkup = '';
    if (renderDoc) {
      var skyNode = buildStargazerSkySvg(renderDoc, st, (st.completedRoutes && st.completedRoutes[0]) || PATHWAY_CYCLE[0]);
      if (skyNode) skyMarkup = sanitizeSvgMarkup(serializeSvgNode(skyNode));
    }
    var badgesHtml = STORY_BADGES.map(function (b) {
      var got = !!earnedSet[b.id];
      return '<li class="badge-tile ' + (got ? 'badge-earned' : 'badge-next') + '" data-st-scrap-badge="' + escHtml(b.id) + '">' +
        '<strong>' + (got ? '\u2605 ' : '\u2606 ') + escHtml(b.label) + '</strong>' +
        '<span>' + escHtml(b.desc) + '</span>' +
      '</li>';
    }).join('');
    var wordsHtml = masteredWords.length
      ? masteredWords.map(function (w) { return '<span class="word-pill">' + escHtml(w) + '</span>'; }).join('')
      : '<p class="muted">Complete trail errands to collect mastered words for your cottage wall.</p>';

    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<meta http-equiv="Content-Security-Policy" content="' + STRICT_PRINT_CSP + '">' +
      '<meta name="referrer" content="no-referrer">' +
      '<title>Wordwright\u2019s Cottage Keepsake Scrapbook</title><style>' +
      '@page{size:letter;margin:0.42in;}*{box-sizing:border-box;}' +
      'body{font-family:Georgia,"Palatino Linotype",serif;color:#1e2f28;background:#fbf7ed;max-width:780px;margin:0 auto;padding:16px;line-height:1.4;}' +
      '.sheet{background:#fffdf9;border:2px solid #594633;border-radius:12px;padding:16px 18px;margin-bottom:16px;}' +
      '.page-one{break-after:page;page-break-after:always;}' +
      '.head-top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;}' +
      '.head-lead{display:flex;align-items:center;gap:10px;}.comp-crest{flex:0 0 auto;}.comp-crest svg{width:54px;height:54px;display:block;}' +
      'h1{margin:4px 0;font-size:1.55rem;color:#14493d;}h2{margin:10px 0 6px;font-size:1.05rem;color:#14493d;font-family:system-ui,-apple-system,sans-serif;border-bottom:1px solid #dfd2ba;padding-bottom:2px;}' +
      '.badge{font-family:system-ui,-apple-system,sans-serif;font-size:0.78rem;font-weight:700;padding:2px 10px;border-radius:999px;background:#146153;color:#fffdf6;}' +
      '.meta{margin:4px 0 8px;font-family:system-ui,-apple-system,sans-serif;font-size:0.86rem;color:#3d2f22;}' +
      '.stats-bar{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 10px;font-family:system-ui,-apple-system,sans-serif;}' +
      '.stat-pill{padding:4px 10px;border-radius:999px;background:#f4ecda;border:1px solid #8a7357;font-size:0.82rem;font-weight:700;color:#2b2118;}' +
      '.rooms-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin:8px 0;}' +
      '.room-card{margin:0;padding:8px;border:1.5px solid #cbbba0;border-radius:9px;background:#faf5e8;break-inside:avoid;}' +
      '.room-card figcaption{font-family:system-ui,-apple-system,sans-serif;font-size:0.82rem;font-weight:700;color:#14493d;margin-bottom:5px;}' +
      '.room-art svg,.sky-wrap svg{display:block;width:100%;height:auto;border:1px solid #8a7357;border-radius:7px;}' +
      '.room-art svg *,.sky-wrap svg *{animation:none !important;transition:none !important;}' +
      '.sky-wrap{margin:8px 0;max-width:460px;}' +
      '.badge-grid{list-style:none;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:8px 0 10px;padding:0;font-family:system-ui,-apple-system,sans-serif;}' +
      '.badge-tile{padding:6px 8px;border-radius:7px;font-size:0.78rem;border:1.5px solid #8a7357;break-inside:avoid;}' +
      '.badge-tile strong{display:block;color:#14493d;}.badge-earned{background:#fcf1d2;border-color:#7c5b28;}.badge-next{background:#f8f5ee;border-style:dashed;color:#5a4636;}' +
      '.words-row{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px;font-family:system-ui,-apple-system,sans-serif;}' +
      '.word-pill{padding:3px 9px;border-radius:999px;background:#e4f2ec;border:1px solid #598574;font-size:0.82rem;font-weight:700;color:#14493d;}' +
      '.sketch-box{border:2px dashed #8a7357;border-radius:9px;padding:10px 12px;min-height:92px;background:#fffefb;font-family:system-ui,-apple-system,sans-serif;font-size:0.85rem;color:#3d2f22;}' +
      '.muted{font-family:system-ui,-apple-system,sans-serif;font-size:0.84rem;color:#5a4636;margin:4px 0;}' +
      '.foot{margin:10px 0 0;font-family:system-ui,-apple-system,sans-serif;font-size:0.74rem;color:#5a4636;}' +
      PRINTABLE_BILINGUAL_CSS +
      '@media print{body{background:#fff;padding:0;max-width:none;}.sheet{border-width:1.5px;margin-bottom:0;}}' +
      '@media (forced-colors:active){.sheet,.stat-pill,.room-card,.badge-tile,.word-pill,.sketch-box{border-color:CanvasText;}}' +
      '</style></head><body><main data-st-printable-scrapbook="1">' +
      '<section class="sheet page-one" data-st-scrapbook-rooms="1">' +
        '<header><div class="head-top"><div class="head-lead">' + compCrestHtml + '<h1>Wordwright\u2019s Cottage Keepsake Scrapbook</h1></div><span class="badge">' + escHtml(chapter.title || chapter.label || 'Chapter 1') + '</span></div>' +
        '<p class="meta">Explorer: ________________________ &nbsp;&nbsp; Date: ______________ &nbsp;&middot;&nbsp; Companion: ' + escHtml(comp.name) + ' &nbsp;&middot;&nbsp; Day ' + st.day + '</p>' +
        bilingualHtml + '</header>' +
        '<div class="stats-bar">' +
          '<span class="stat-pill">Keepsakes: ' + (st.unlockedIds || []).length + ' / ' + CRAFT_ITEMS.length + ' (' + totalPlaced + ' placed)</span>' +
          '<span class="stat-pill">Badges: ' + earnedList.length + ' / ' + STORY_BADGES.length + '</span>' +
          '<span class="stat-pill">Constellations: ' + routesDone + ' / ' + STARGAZER_CONSTELLATIONS.length + '</span>' +
          '<span class="stat-pill">Smooth Reading Stars: ' + smoothTotal + '</span>' +
        '</div>' +
        '<h2>My Cottage Rooms</h2>' +
        (roomsHtml.length ? ('<div class="rooms-grid">' + roomsHtml.join('') + '</div>') : '<p class="muted">Furnish your cottage rooms as you walk trails!</p>') +
        (skyMarkup ? ('<h2>Observatory Constellation Sky</h2><div class="sky-wrap">' + skyMarkup + '</div>') : '') +
        '<p class="foot">Made offline with zero AI, zero accounts, and zero student personal data.</p>' +
      '</section>' +
      '<section class="sheet page-two" data-st-scrapbook-badges="1">' +
        '<h2>Valley Explorer Badges (' + earnedList.length + ' / ' + STORY_BADGES.length + ')</h2>' +
        '<ul class="badge-grid">' + badgesHtml + '</ul>' +
        ((st.crossovers && st.crossovers.length) ? ('<h2>Village Friendship Stamps (' + st.crossovers.length + ' / ' + CROSSOVER_QUESTS.length + ')</h2><div class="words-row" data-st-scrapbook-stamps="1">' + st.crossovers.map(function (cid) { var cq = CROSSOVER_BY_ID[cid]; return cq ? ('<span class="word-pill">★ ' + escHtml(cq.stamp) + ' (' + escHtml(cq.pairLabel) + ')</span>') : ''; }).join('') + '</div>') : '') +
        ((st.postcards && st.postcards.length) ? ('<h2>Saved Postcards from the Trail (' + st.postcards.length + ')</h2><ul class="badge-grid" data-st-scrapbook-postcards="1">' + st.postcards.slice(0, 4).map(function (pc) { return '<li class="badge-tile earned"><strong>' + escHtml(SCENE_LABELS[pc.scene] || pc.scene) + '</strong><p>' + escHtml(pc.caption) + '</p></li>'; }).join('') + '</ul>') : '') +
        '<h2>Words &amp; Facts I Mastered</h2>' +
        '<div class="words-row">' + wordsHtml + '</div>' +
        '<div class="sketch-box"><strong>Draw or write about your favorite moment on the trail with ' + escHtml(comp.name.split(' ')[0]) + ':</strong></div>' +
        '<p class="foot">Made offline with zero AI, zero accounts, and zero student personal data.</p>' +
      '</section>' +
      '</main></body></html>';
  }

  function printableLessonItems(run) {
    if (Array.isArray(run)) return run.slice();
    if (!run || typeof run !== 'object') return [];
    var examples = Object.create(null);
    (Array.isArray(run.scenes) ? run.scenes : []).forEach(function (sc) {
      (sc && Array.isArray(sc.trials) ? sc.trials : []).forEach(function (t) {
        if (t && t.word && !examples[t.word]) examples[t.word] = t;
      });
    });
    var words = Array.isArray(run.words) ? run.words : Object.keys(examples);
    return words.map(function (word) {
      if (run.subject !== 'vocab' || typeof word !== 'string') return word;
      var t = examples[word];
      if (!t) return word;
      return { word: word, def: !t.spellingOnly && t.vocabDef || '',
        sentence: !t.meaningOnly && t.vocabBlank ? t.vocabBlank.replace('___', word) : '' };
    });
  }

  // Print the same mathematical relationship as the board. A diagram is
  // optional so generating a station pack in a worker needs no DOM.
  function villagePrint(run,word,doc) {
    var clock = trailClock(word), id = clock ? 'bram' : run && run.subject === 'math' && run.villageStudy;
    if (!id || VILLAGE_VOICES.indexOf(id) < 0) return null;
    var facts = lessonItems('math',villageLesson(id,'math').words), n = facts.indexOf(word);
    if (!clock && n < 0) return null;
    var t = villageMath({ village:id, word:word, stop:0 });
    var b = t.board;
    var clue = id === 'oren' ? 'A tray of ten has ' + b.b + ' filled. Find the empty spaces.' :
      clock ? clockClue(clock.step) : t.prompt;
    var front = id === 'cora' ? b.series.join(', ') + ', ___' : id === 'tessa' ?
      'From ' + b.b + ' cm to ' + b.a + ' cm' : id === 'linden' ? b.a + ' rows of ' + b.b :
      id === 'oren' ? b.b + ' + ___ = 10' : clockName(clock.step);
    var diagram = '';
    if (doc && typeof doc.createElementNS === 'function') {
      var image = villageDiagram(doc,t,clock ? clock.step : 0,!!clock,{ staticClock: true, staticRuler: true, staticSeq: true });
      image.setAttribute('width','156');
      image.setAttribute('height',clock ? '84' : '64');
      diagram = sanitizeSvgMarkup(serializeSvgNode(image));
    }
    return { title:VILLAGE_STUDIES[id].math.title, front:front, clue:clue, diagram:diagram,
      answer:clock ? word : word + ' = ' + t.target, detail:t.explain };
  }

  function buildPrintableFlashcardsHtml(itemsOrRun, optDoc, opts) {
    var o = opts || {};
    var subject = o.subject || (itemsOrRun && !Array.isArray(itemsOrRun) && itemsOrRun.subject) || 'phonics';
    var title = cleanStr(o.title || (itemsOrRun && !Array.isArray(itemsOrRun) && itemsOrRun.title) || 'Story Trail Study Flashcards', 80);
    var rawItems = printableLessonItems(itemsOrRun);
    var seen = Object.create(null);
    var cards = [];
    rawItems.forEach(function (raw) {
      var wordStr = typeof raw === 'string' ? cleanStr(raw, 40) : (raw && typeof raw.word === 'string' ? cleanStr(raw.word, 40) : '');
      if (!wordStr) return;
      var low = wordStr.toLowerCase();
      if (PROTO_BLOCK[low] || seen[low] || cards.length >= 24) return;
      seen[low] = true;
      var model = villagePrint(itemsOrRun,wordStr,optDoc);
      if (model) {
        cards.push({kind:'math',front:trailClock(wordStr) && model.diagram ? '' : model.front, sub:model.title,
          backTitle:model.answer,backDetail:model.detail,boxes:0,syl:'',diagram:model.diagram});
        return;
      }
      var f = trailFraction(wordStr);
      if (f) {
        var eq = equivalentParts(f);
        cards.push({ kind: 'math', front: f.word + ' = ___/' + eq.d, sub: 'Same length, same whole',
          backTitle: f.word + ' = ' + eq.n + '/' + eq.d,
          backDetail: 'Draw two strips of the same length. Mark ' + f.n + ' of ' + f.d + ' parts on one, then ' + eq.n + ' of ' + eq.d + ' on the other. Where do they line up?',
          boxes: 0, syl: '' });
        return;
      }
      var mf = parseMathFact(wordStr);
      if (mf) {
        cards.push({
          kind: 'math',
          front: mf.expr + ' = ?',
          sub: 'Mental math card',
          backTitle: mf.expr + ' = ' + mf.answer,
          backDetail: cleanStr(buildMathStrategyTip(mf.expr, 'solved') || mathExplanation(mf) || 'Check by counting on or using a friendly ten.', 180),
          boxes: 0,
          syl: ''
        });
      } else {
        var gl = lookupStoryGlossaryEntry(low);
        var vDef = (raw && typeof raw.def === 'string' && raw.def) || (gl && gl.def) || (VOCAB_BY_WORD[low] && VOCAB_BY_WORD[low].def) || '';
        var pat = detectPhonicsPattern(low) || '';
        var sylArr = getWordSyllables(low);
        var tiles = soundTiles(low);
        var sentLine = (raw && typeof raw.sentence === 'string' && raw.sentence) || (TRAIL_LINES && TRAIL_LINES[low]) || '';
        cards.push({
          kind: vDef ? 'vocab' : 'phonics',
          front: wordStr,
          sub: pat || (sylArr && sylArr.length >= 2 ? (sylArr.length + ' syllables') : 'Sound-by-sound'),
          backTitle: wordStr + (sylArr && sylArr.length >= 2 ? (' \u00b7 ' + sylArr.join(' \u00b7 ')) : ''),
          backDetail: cleanStr(vDef || (sentLine ? ('In a sentence: ' + sentLine) : 'Tap each sound box on the front, blend smoothly, and use this word in a sentence.'), 180),
          boxes: tiles.length ? Math.min(8, tiles.length) : 0,
          syl: (sylArr && sylArr.length >= 2) ? sylArr.join(' \u00b7 ') : ''
        });
      }
    });
    if (!cards.length) return '';
    var bilingualHtml = buildPrintableBilingualHtml(o.homeLang, o.homePack, escHtml);
    var cardsHtml = cards.map(function (c, idx) {
      var boxHtml = '';
      if (c.boxes > 0) {
        var bArr = [];
        for (var bi = 0; bi < c.boxes; bi++) bArr.push('<span class="sbox" aria-hidden="true"></span>');
        boxHtml = '<div class="sboxes" role="img" aria-label="' + c.boxes + ' sound boxes">' + bArr.join('') + '</div>';
      }
      return '<article class="fc-pair" data-st-flashcard-pair="' + idx + '">' +
        '<div class="fc-face fc-front">' +
          '<span class="fc-tag">Front #' + (idx + 1) + ' \u00b7 ' + escHtml(c.sub) + '</span>' +
          (c.diagram || '') + (c.front ? '<strong class="fc-word">' + escHtml(c.front) + '</strong>' : '') +
          boxHtml +
        '</div>' +
        '<div class="fc-fold" aria-hidden="true">FOLD</div>' +
        '<div class="fc-face fc-back">' +
          '<span class="fc-tag">Back #' + (idx + 1) + '</span>' +
          '<strong class="fc-back-title">' + escHtml(c.backTitle) + '</strong>' +
          '<p class="fc-back-detail">' + escHtml(c.backDetail) + '</p>' +
        '</div>' +
      '</article>';
    }).join('');
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<meta http-equiv="Content-Security-Policy" content="' + STRICT_PRINT_CSP + '">' +
      '<meta name="referrer" content="no-referrer">' +
      '<title>' + escHtml(title) + ' \u2014 Printable Cut-Out Flashcards</title><style>' +
      '@page{size:letter;margin:0.42in;}*{box-sizing:border-box;}' +
      'body{font-family:Georgia,"Palatino Linotype",serif;color:#1e2f28;background:#fbf7ed;max-width:780px;margin:0 auto;padding:16px;line-height:1.4;}' +
      '.sheet{background:#fffdf9;border:2px solid #594633;border-radius:12px;padding:16px 18px;}' +
      'header{border-bottom:2px solid #d9cab0;padding-bottom:8px;margin-bottom:12px;}' +
      '.head-top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:8px;}' +
      'h1{margin:0;font-size:1.45rem;color:#14493d;}' +
      '.badge{font-family:system-ui,-apple-system,sans-serif;font-size:0.78rem;font-weight:700;padding:2px 10px;border-radius:999px;background:#146153;color:#fffdf6;}' +
      '.meta{margin:6px 0 0;font-family:system-ui,-apple-system,sans-serif;font-size:0.84rem;color:#3d2f22;}' +
      '.fc-grid{display:grid;grid-template-columns:1fr;gap:10px;margin-top:10px;}' +
      '.fc-pair{display:grid;grid-template-columns:1fr auto 1fr;border:2px dashed #6b5742;border-radius:10px;background:#fffefb;break-inside:avoid;page-break-inside:avoid;overflow:hidden;}' +
      '.fc-face{padding:10px 12px;display:flex;flex-direction:column;justify-content:center;gap:5px;min-height:92px;}' +
      '.fc-front{background:#faf5e8;text-align:center;align-items:center;}' +
      '.fc-back{background:#f3faf6;}' +
      '.fc-fold{writing-mode:vertical-rl;text-orientation:mixed;text-align:center;font-family:system-ui,-apple-system,sans-serif;font-size:0.65rem;font-weight:700;letter-spacing:0.1em;color:#5a4636;background:#efe6d2;border-inline:1px dashed #8a7357;padding:4px 2px;}' +
      '.fc-tag{font-family:system-ui,-apple-system,sans-serif;font-size:0.7rem;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:#4a3c2e;}' +
      '.fc-word{font-family:system-ui,-apple-system,sans-serif;font-size:1.3rem;color:#14493d;}' +
      '.fc-back-title{font-family:system-ui,-apple-system,sans-serif;font-size:0.96rem;color:#14493d;}' +
      '.fc-back-detail{margin:0;font-family:system-ui,-apple-system,sans-serif;font-size:0.8rem;color:#1e2f28;}' +
      '.sboxes{display:flex;gap:4px;justify-content:center;margin-top:2px;}' +
      '.sbox{display:inline-block;width:16px;height:16px;border:1.5px solid #4a3828;border-radius:3px;background:#fff;}' +
      '.foot{margin:12px 0 0;font-family:system-ui,-apple-system,sans-serif;font-size:0.74rem;color:#5a4636;}' +
      PRINTABLE_BILINGUAL_CSS +
      '@media print{body{background:#fff;padding:0;max-width:none;}.sheet{border-width:1.5px;}}' +
      '@media (forced-colors:active){.sheet,.fc-pair,.fc-fold,.sbox,.badge{border-color:CanvasText;}}' +
      '</style></head><body><main><section class="sheet" data-st-printable-flashcards="1" data-st-flashcard-count="' + cards.length + '">' +
      '<header><div class="head-top"><h1>' + escHtml(title) + '</h1><span class="badge">' + cards.length + ' Cut-Out Flashcards \u00b7 ' + escHtml(subject) + '</span></div>' +
      '<p class="meta">Cut along the outer dashed boxes, fold on the center line, and quiz yourself or a partner!</p>' +
      bilingualHtml + '</header>' +
      '<div class="fc-grid">' + cardsHtml + '</div>' +
      '<p class="foot">Made offline with zero AI, zero accounts, and zero student personal data.</p>' +
      '</section></main></body></html>';
  }

  function buildPrintableBingoHtml(itemsOrRun, optDoc, opts) {
    var o = opts || {};
    var subject = o.subject || (itemsOrRun && !Array.isArray(itemsOrRun) && itemsOrRun.subject) || 'phonics';
    var title = cleanStr(o.title || (itemsOrRun && !Array.isArray(itemsOrRun) && itemsOrRun.title) || 'Story Trail Partner Bingo', 80);
    var rawItems = printableLessonItems(itemsOrRun);
    var seen = Object.create(null);
    var entries = [];
    function pushBingoEntry(raw) {
      var wordStr = typeof raw === 'string' ? cleanStr(raw, 40) : (raw && typeof raw.word === 'string' ? cleanStr(raw.word, 40) : '');
      if (!wordStr) return;
      var low = wordStr.toLowerCase();
      if (PROTO_BLOCK[low] || seen[low] || entries.length >= 16) return;
      seen[low] = true;
      var model = villagePrint(itemsOrRun,wordStr);
      if (model) { entries.push({tile:wordStr,clue:model.clue}); return; }
      var f = trailFraction(wordStr);
      if (f) {
        entries.push({ tile: f.word, clue: 'A flag has ' + f.d + ' equal parts. ' + f.n + (f.n === 1 ? ' part is' : ' parts are') + ' striped. Use ' + f.d + ' as the denominator.' });
        return;
      }
      var mf = parseMathFact(wordStr);
      if (mf) {
        entries.push({
          tile: mf.expr,
          clue: 'Equals ' + mf.answer + ' \u2014 ' + cleanStr(buildMathStrategyTip(mf.expr, 'retry') || mathExplanation(mf) || 'Check with a friendly ten.', 120)
        });
      } else {
        var gl = lookupStoryGlossaryEntry(low);
        var vDef = (raw && typeof raw.def === 'string' && raw.def) || (gl && gl.def) || (VOCAB_BY_WORD[low] && VOCAB_BY_WORD[low].def) || '';
        var pat = detectPhonicsPattern(low) || '';
        var sentLine = (raw && typeof raw.sentence === 'string' && raw.sentence) || (TRAIL_LINES && TRAIL_LINES[low]) || '';
        entries.push({
          tile: wordStr,
          clue: cleanStr(vDef || (sentLine ? sentLine : (pat ? ('Pattern: ' + pat) : 'Read aloud and blend each sound smoothly.')), 120)
        });
      }
    }
    rawItems.forEach(pushBingoEntry);
    // Short assignments use repeated squares. Never introduce a new
    // subject, operation or word just to fill the board.
    if (!entries.length) return '';
    var squares = entries.slice();
    while (squares.length < 8) squares.push(entries[squares.length % entries.length]);

    function seededShuffle(arr, salt) {
      var out = arr.slice();
      var seedNum = 2166136261;
      var seedStr = String(title || 'bingo') + ':' + String(salt || 1);
      for (var si = 0; si < seedStr.length; si++) {
        seedNum ^= seedStr.charCodeAt(si);
        seedNum = (seedNum * 16777619) >>> 0;
      }
      for (var k = out.length - 1; k > 0; k--) {
        seedNum = (seedNum * 1664525 + 1013904223) >>> 0;
        var j = seedNum % (k + 1);
        var tmp = out[k]; out[k] = out[j]; out[j] = tmp;
      }
      return out;
    }
    var deckA = seededShuffle(squares, 'board-A').slice(0, 8);
    var deckB = seededShuffle(squares, 'board-B-partner').slice(0, 8);
    if (deckA.map(function (x) { return x.tile; }).join('|') === deckB.map(function (x) { return x.tile; }).join('|')) {
      deckB.push(deckB.shift());
    }
    function renderBoard(label, boardId, eightItems) {
      var cells = [];
      var ptr = 0;
      for (var ci = 0; ci < 9; ci++) {
        if (ci === 4) {
          cells.push('<div class="b-cell b-free" role="listitem"><strong>\u2605 FREE</strong><span>Cozy Star</span></div>');
        } else {
          var it = eightItems[ptr++];
          cells.push('<div class="b-cell" role="listitem"><strong>' + escHtml(it.tile) + '</strong></div>');
        }
      }
      return '<section class="board-card" data-st-bingo-board="' + escHtml(boardId) + '">' +
        '<h2>' + escHtml(label) + '</h2>' +
        '<div class="b-grid" role="list" aria-label="' + escHtml(label) + ' 3 by 3 grid">' + cells.join('') + '</div>' +
      '</section>';
    }
    var callerHtml = entries.map(function (e, idx) {
      return '<li><span class="chk" aria-hidden="true">\u2610</span> <strong>' + (idx + 1) + '. ' + escHtml(e.tile) + '</strong> \u2014 ' + escHtml(e.clue) + '</li>';
    }).join('');
    var bilingualHtml = buildPrintableBilingualHtml(o.homeLang, o.homePack, escHtml);
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<meta http-equiv="Content-Security-Policy" content="' + STRICT_PRINT_CSP + '">' +
      '<meta name="referrer" content="no-referrer">' +
      '<title>' + escHtml(title) + ' \u2014 Printable Partner Bingo</title><style>' +
      '@page{size:letter;margin:0.4in;}*{box-sizing:border-box;}' +
      'body{font-family:Georgia,"Palatino Linotype",serif;color:#1e2f28;background:#fbf7ed;max-width:790px;margin:0 auto;padding:16px;line-height:1.4;}' +
      '.sheet{background:#fffdf9;border:2px solid #594633;border-radius:12px;padding:16px 18px;}' +
      'header{border-bottom:2px solid #d9cab0;padding-bottom:8px;margin-bottom:12px;}' +
      '.head-top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:8px;}' +
      'h1{margin:0;font-size:1.45rem;color:#14493d;}' +
      '.badge{font-family:system-ui,-apple-system,sans-serif;font-size:0.78rem;font-weight:700;padding:2px 10px;border-radius:999px;background:#146153;color:#fffdf6;}' +
      '.meta{margin:6px 0 0;font-family:system-ui,-apple-system,sans-serif;font-size:0.84rem;color:#3d2f22;}' +
      '.boards-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin:12px 0;}' +
      '.board-card{border:1.8px solid #6b5742;border-radius:10px;padding:10px;background:#faf5e8;break-inside:avoid;}' +
      '.board-card h2{margin:0 0 8px;text-align:center;font-family:system-ui,-apple-system,sans-serif;font-size:0.96rem;color:#14493d;}' +
      '.b-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;}' +
      '.b-cell{min-height:66px;padding:6px 4px;border:1.5px solid #5a4636;border-radius:8px;background:#fffdf9;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;font-family:system-ui,-apple-system,sans-serif;overflow-wrap:anywhere;}' +
      '.b-cell strong{font-size:0.98rem;color:#14493d;}' +
      '.b-free{background:#fcf1d2;border-color:#7c5b28;}.b-free strong{color:#4e320d;}.b-free span{font-size:0.7rem;color:#4e320d;font-weight:600;}' +
      '.caller{margin-top:12px;padding:10px 12px;border:1.5px dashed #6b5742;border-radius:10px;background:#f3faf6;break-inside:avoid;}' +
      '.caller h2{margin:0 0 6px;font-family:system-ui,-apple-system,sans-serif;font-size:0.95rem;color:#14493d;}' +
      '.caller-list{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px 12px;font-family:system-ui,-apple-system,sans-serif;font-size:0.8rem;color:#1e2f28;}' +
      '.chk{font-size:0.95rem;color:#14493d;}' +
      '.foot{margin:12px 0 0;font-family:system-ui,-apple-system,sans-serif;font-size:0.74rem;color:#5a4636;}' +
      PRINTABLE_BILINGUAL_CSS +
      '@media screen and (max-width:640px){.boards-row,.caller-list{grid-template-columns:1fr;}}' +
      '@media print{body{background:#fff;padding:0;max-width:none;}.sheet{border-width:1.5px;}}' +
      '@media (forced-colors:active){.sheet,.board-card,.b-cell,.caller,.badge{border-color:CanvasText;}}' +
      '</style></head><body><main><section class="sheet" data-st-printable-bingo="1" data-st-bingo-tiles="' + entries.length + '">' +
      '<header><div class="head-top"><h1>' + escHtml(title) + '</h1><span class="badge">Partner Study Bingo \u00b7 ' + escHtml(subject) + '</span></div>' +
      '<p class="meta">Read a clue from the caller strip. Each player covers one matching square. Repeat the clues until someone covers three in a row.</p>' +
      bilingualHtml + '</header>' +
      '<div class="boards-row">' + renderBoard('Player A Board', 'A', deckA) + renderBoard('Player B Board', 'B', deckB) + '</div>' +
      '<section class="caller" data-st-bingo-caller="1"><h2>Teacher / Partner Caller Strip (Check off as you call)</h2><ul class="caller-list">' + callerHtml + '</ul></section>' +
      '<p class="foot">Made offline with zero AI, zero accounts, and zero student personal data.</p>' +
      '</section></main></body></html>';
  }

  function buildPrintableWordSearchHtml(itemsOrRun, optDoc, opts) {
    var o = opts || {};
    var subject = o.subject || (itemsOrRun && !Array.isArray(itemsOrRun) && itemsOrRun.subject) || 'phonics';
    var title = cleanStr(o.title || (itemsOrRun && !Array.isArray(itemsOrRun) && itemsOrRun.title) || 'Story Trail Word Search', 80);
    var rawItems = printableLessonItems(itemsOrRun);
    var MIN_WS_SIZE = 10, MAX_WS_SIZE = 14;
    var isMathMode = subject === 'math', hasFraction = false, hasClock = false;
    var seen = Object.create(null);
    var targets = [];
    function pushWsTarget(raw) {
      var wordStr = typeof raw === 'string' ? cleanStr(raw, 40) : (raw && typeof raw.word === 'string' ? cleanStr(raw.word, 40) : '');
      if (!wordStr || targets.length >= 8) return;
      var low = wordStr.toLowerCase();
      if (PROTO_BLOCK[low] || seen[low]) return;
      var clock = trailClock(wordStr);
      if (clock) {
        hasClock = isMathMode = true; seen[low] = true;
        targets.push({display:clockName(clock.step),answerText:clock.word,token:clock.word,clue:clockClue(clock.step)});
        return;
      }
      var f = trailFraction(wordStr);
      if (f) {
        var eq = equivalentParts(f);
        var same = eq.n + '/' + eq.d;
        hasFraction = isMathMode = true;
        seen[low] = true;
        targets.push({ display: f.word + ' = ___/' + eq.d, answerText: f.word + ' = ' + same,
          token: f.word + '=' + same, clue: 'Find two ways to mark the same length on a flag.' });
        return;
      }
      var mf = parseMathFact(wordStr);
      if (mf) {
        isMathMode = true;
        var eqSym = mf.op === '-' ? '-' : (mf.op === '*' ? 'x' : (mf.op === '/' ? '/' : '+'));
        var token = String(mf.a) + eqSym + String(mf.b) + '=' + String(mf.answer);
        if (token.length < 4 || token.length > MAX_WS_SIZE) return;
        seen[low] = true;
        targets.push({
          display: mf.expr + ' = ___',
          answerText: mf.expr + ' = ' + mf.answer,
          token: token,
          clue: cleanStr(buildMathStrategyTip(mf.expr, 'retry') || mathExplanation(mf) || 'Find the hidden equation in the grid.', 110)
        });
      } else {
        var letters = wordStr.replace(/[^a-zA-Z]/g, '').toUpperCase();
        if (letters.length < 3 || letters.length > MAX_WS_SIZE) return;
        seen[low] = true;
        var gl = lookupStoryGlossaryEntry(low);
        var vDef = (raw && typeof raw.def === 'string' && raw.def) || (gl && gl.def) || (VOCAB_BY_WORD[low] && VOCAB_BY_WORD[low].def) || '';
        var pat = detectPhonicsPattern(low) || '';
        var sentLine = (raw && typeof raw.sentence === 'string' && raw.sentence) || (TRAIL_LINES && TRAIL_LINES[low]) || '';
        targets.push({
          display: wordStr,
          answerText: letters,
          token: letters,
          clue: cleanStr(vDef || (sentLine ? sentLine.replace(new RegExp('\\b' + wordStr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi'), '_____') : (pat ? ('Pattern: ' + pat) : 'Find this word hidden across or down.')), 110)
        });
      }
    }
    rawItems.forEach(pushWsTarget);
    if (!targets.length) return '';

    var maxTokLen = targets.reduce(function (m, t) { return Math.max(m, t.token.length); }, 0);
    var SIZE = Math.max(MIN_WS_SIZE, Math.min(MAX_WS_SIZE, maxTokLen));

    // Deterministic seeded 10x10..14x14 placement (horizontal & vertical only for kid-friendly readability)
    var grid = [];
    for (var r = 0; r < SIZE; r++) {
      var row = [];
      for (var c = 0; c < SIZE; c++) row.push('');
      grid.push(row);
    }
    var seedNum = 2166136261;
    var seedStr = String(title || 'ws') + ':' + targets.map(function (t) { return t.token; }).join('|');
    for (var si = 0; si < seedStr.length; si++) {
      seedNum ^= seedStr.charCodeAt(si);
      seedNum = (seedNum * 16777619) >>> 0;
    }
    function nextRand() {
      seedNum = (seedNum * 1664525 + 1013904223) >>> 0;
      return seedNum;
    }
    var placed = [];
    targets.slice().sort(function (a, b) { return b.token.length - a.token.length; }).forEach(function (t) {
      var tok = t.token;
      var len = tok.length;
      var best = null;
      for (var attempt = 0; attempt < 90; attempt++) {
        var dir = (attempt % 2 === 0) ? ((nextRand() % 2 === 0) ? 'H' : 'V') : ((attempt % 4 === 1) ? 'H' : 'V');
        var maxR = dir === 'V' ? (SIZE - len) : (SIZE - 1);
        var maxC = dir === 'H' ? (SIZE - len) : (SIZE - 1);
        var sr = nextRand() % (maxR + 1);
        var sc = nextRand() % (maxC + 1);
        var ok = true;
        for (var k = 0; k < len; k++) {
          var rr = dir === 'V' ? sr + k : sr;
          var cc = dir === 'H' ? sc + k : sc;
          var cur = grid[rr][cc];
          if (cur && cur !== tok.charAt(k)) { ok = false; break; }
        }
        if (ok) { best = { r: sr, c: sc, dir: dir }; break; }
      }
      if (!best) {
        for (var drIdx = 0; drIdx < 2 && !best; drIdx++) {
          var fDir = drIdx === 0 ? 'H' : 'V';
          var fMaxR = fDir === 'V' ? (SIZE - len) : (SIZE - 1);
          var fMaxC = fDir === 'H' ? (SIZE - len) : (SIZE - 1);
          for (var fr = 0; fr <= fMaxR && !best; fr++) {
            for (var fc = 0; fc <= fMaxC && !best; fc++) {
              var ok2 = true;
              for (var fk = 0; fk < len; fk++) {
                var rr2 = fDir === 'V' ? fr + fk : fr;
                var cc2 = fDir === 'H' ? fc + fk : fc;
                var cur2 = grid[rr2][cc2];
                if (cur2 && cur2 !== tok.charAt(fk)) { ok2 = false; break; }
              }
              if (ok2) best = { r: fr, c: fc, dir: fDir };
            }
          }
        }
      }
      if (best) {
        for (var wk = 0; wk < len; wk++) {
          var wr = best.dir === 'V' ? best.r + wk : best.r;
          var wc = best.dir === 'H' ? best.c + wk : best.c;
          grid[wr][wc] = tok.charAt(wk);
        }
        placed.push({ target: t, r: best.r + 1, c: best.c + 1, dir: best.dir });
      }
    });
    if (!placed.length) return '';

    var fillChars = hasClock ? '0123456789:'.split('') : hasFraction ? '0123456789/='.split('') : isMathMode
      ? ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '+', '-', '=']
      : ['B', 'C', 'D', 'F', 'G', 'H', 'L', 'M', 'N', 'P', 'R', 'S', 'T', 'W', 'Y', 'Z', 'A', 'E', 'O'];
    for (var gr = 0; gr < SIZE; gr++) {
      for (var gc = 0; gc < SIZE; gc++) {
        if (!grid[gr][gc]) grid[gr][gc] = fillChars[nextRand() % fillChars.length];
      }
    }

    var cellsHtml = [];
    for (var cr = 0; cr < SIZE; cr++) {
      for (var cc = 0; cc < SIZE; cc++) {
        cellsHtml.push('<span class="ws-cell" aria-hidden="true">' + escHtml(grid[cr][cc]) + '</span>');
      }
    }
    var cluesHtml = placed.map(function (p, idx) {
      return '<li><span class="chk" aria-hidden="true">\u2610</span> <strong>' + (idx + 1) + '. ' + escHtml(p.target.display) + '</strong> \u2014 ' + escHtml(p.target.clue) + '</li>';
    }).join('');
    var keyHtml = placed.map(function (p, idx) {
      return '<span class="key-pill">' + (idx + 1) + '. ' + escHtml(p.target.answerText) + ' (R' + p.r + 'C' + p.c + ' ' + (p.dir === 'H' ? '\u2192' : '\u2193') + ')</span>';
    }).join('');
    var bilingualHtml = buildPrintableBilingualHtml(o.homeLang, o.homePack, escHtml);
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<meta http-equiv="Content-Security-Policy" content="' + STRICT_PRINT_CSP + '">' +
      '<meta name="referrer" content="no-referrer">' +
      '<title>' + escHtml(title) + ' \u2014 Printable ' + (hasClock ? 'Clock Time Hunt' : isMathMode ? 'Number Equation Hunt' : 'Word Search') + '</title><style>' +
      '@page{size:letter;margin:0.42in;}*{box-sizing:border-box;}' +
      'body{font-family:Georgia,"Palatino Linotype",serif;color:#1e2f28;background:#fbf7ed;max-width:780px;margin:0 auto;padding:16px;line-height:1.4;}' +
      '.sheet{background:#fffdf9;border:2px solid #594633;border-radius:12px;padding:16px 18px;}' +
      'header{border-bottom:2px solid #d9cab0;padding-bottom:8px;margin-bottom:12px;}' +
      '.head-top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:8px;}' +
      'h1{margin:0;font-size:1.45rem;color:#14493d;}' +
      '.badge{font-family:system-ui,-apple-system,sans-serif;font-size:0.78rem;font-weight:700;padding:2px 10px;border-radius:999px;background:#146153;color:#fffdf6;}' +
      '.meta{margin:6px 0 0;font-family:system-ui,-apple-system,sans-serif;font-size:0.84rem;color:#3d2f22;}' +
      '.ws-layout{display:grid;grid-template-columns:minmax(0,360px) minmax(0,1fr);gap:16px;align-items:start;margin:12px 0;}' +
      '.ws-grid{display:grid;grid-template-columns:repeat(' + SIZE + ',minmax(0,1fr));gap:' + (SIZE > 12 ? '2px' : '3px') + ';padding:8px;border:2px solid #594633;border-radius:10px;background:#faf5e8;}' +
      '.ws-cell{aspect-ratio:1/1;display:flex;align-items:center;justify-content:center;border:1px solid #cbbba0;border-radius:5px;background:#fffdf9;font-family:system-ui,-apple-system,sans-serif;font-size:' + (SIZE > 12 ? '0.78rem' : (SIZE > 10 ? '0.86rem' : '0.95rem')) + ';font-weight:750;color:#14493d;}' +
      '.ws-bank{border:1.5px solid #8a7357;border-radius:10px;padding:10px 12px;background:#f3faf6;}' +
      '.ws-bank h2{margin:0 0 6px;font-family:system-ui,-apple-system,sans-serif;font-size:0.96rem;color:#14493d;}' +
      '.ws-list{list-style:none;margin:0;padding:0;display:grid;gap:6px;font-family:system-ui,-apple-system,sans-serif;font-size:0.82rem;color:#1e2f28;}' +
      '.chk{color:#14493d;}' +
      '.ws-key{margin-top:12px;padding:8px 10px;border:1.5px dashed #8a7357;border-radius:8px;background:#faf4e3;font-family:system-ui,-apple-system,sans-serif;font-size:0.75rem;color:#3d2f22;}' +
      '.ws-key strong{display:block;margin-bottom:4px;color:#14493d;}' +
      '.key-row{display:flex;flex-wrap:wrap;gap:5px 8px;}.key-pill{background:#fffdf8;border:1px solid #cbbba0;border-radius:999px;padding:1px 7px;font-weight:650;}' +
      '.foot{margin:12px 0 0;font-family:system-ui,-apple-system,sans-serif;font-size:0.74rem;color:#5a4636;}' +
      PRINTABLE_BILINGUAL_CSS +
      '@media screen and (max-width:660px){.ws-layout{grid-template-columns:1fr;}}' +
      '@media print{body{background:#fff;padding:0;max-width:none;}.sheet{border-width:1.5px;}}' +
      '@media (forced-colors:active){.sheet,.ws-grid,.ws-cell,.ws-bank,.ws-key,.key-pill,.badge{border-color:CanvasText;}}' +
      '</style></head><body><main><section class="sheet" data-st-printable-wordsearch="1" data-st-ws-count="' + placed.length + '" data-st-ws-size="' + SIZE + '">' +
      '<header><div class="head-top"><h1>' + escHtml(title) + '</h1><span class="badge">' + (hasClock ? 'Clock Time Hunt' : hasFraction ? 'Equal Fraction Hunt' : isMathMode ? 'Number Equation Hunt' : 'Word Search &amp; Clues') + ' \u00b7 ' + placed.length + ' hidden</span></div>' +
      '<p class="meta">' + (hasClock ? 'Find each clock time across or down. Include the two dots between hours and minutes.' : isMathMode ? ('Find each hidden equation across (\u2192) or down (\u2193) in the ' + SIZE + '\u00d7' + SIZE + ' number grid and check it off!') : ('Find each hidden word across (\u2192) or down (\u2193) in the ' + SIZE + '\u00d7' + SIZE + ' grid. Use the clues to check off every word!')) + '</p>' +
      bilingualHtml + '</header>' +
      '<div class="ws-layout">' +
        '<div class="ws-grid" data-st-ws-grid="1" data-st-ws-size="' + SIZE + '" role="img" aria-label="' + SIZE + ' by ' + SIZE + ' ' + (isMathMode ? 'number equation hunt' : 'word search') + ' grid with ' + placed.length + ' hidden items">' + cellsHtml.join('') + '</div>' +
        '<section class="ws-bank" data-st-ws-clues="1"><h2>' + (isMathMode ? 'Equations to Find' : 'Clue-First Word Bank') + '</h2><ul class="ws-list">' + cluesHtml + '</ul></section>' +
      '</div>' +
      '<section class="ws-key" data-st-ws-key="1"><strong>Teacher Answer Key (Row / Column coordinates):</strong><div class="key-row">' + keyHtml + '</div></section>' +
      '<p class="foot">Made offline with zero AI, zero accounts, and zero student personal data.</p>' +
      '</section></main></body></html>';
  }

  function buildPrintableStationPackHtml(itemsOrRun, optDoc, opts) {
    var o = opts || {};
    var subject = o.subject || (itemsOrRun && !Array.isArray(itemsOrRun) && itemsOrRun.subject) || 'phonics';
    var title = cleanStr(o.title || (itemsOrRun && !Array.isArray(itemsOrRun) && itemsOrRun.title) || 'Story Trail 3-in-1 Study Station Packet', 80);
    var subOpts = { title: title, subject: subject, homeLang: o.homeLang, homePack: o.homePack };
    var fcFull = buildPrintableFlashcardsHtml(itemsOrRun, optDoc, subOpts);
    var bingoFull = buildPrintableBingoHtml(itemsOrRun, optDoc, subOpts);
    var wsFull = buildPrintableWordSearchHtml(itemsOrRun, optDoc, subOpts);
    if (!fcFull || !bingoFull || !wsFull) return '';
    function extractSheetParts(fullHtml) {
      var stMatch = fullHtml.match(/<style>([\s\S]*?)<\/style>/i);
      var mainMatch = fullHtml.match(/<main>([\s\S]*?)<\/main>/i);
      return { css: stMatch ? stMatch[1] : '', body: mainMatch ? mainMatch[1] : '' };
    }
    var p1 = extractSheetParts(fcFull);
    var p2 = extractSheetParts(bingoFull);
    var p3 = extractSheetParts(wsFull);
    function demoteHeading(htmlStr) {
      return htmlStr.replace(/<h1>([\s\S]*?)<\/h1>/i, '<h2 class="station-h1">$1</h2>');
    }
    var wsSizeMatch = wsFull.match(/data-st-ws-size="(\d+)"/);
    var wsDim = wsSizeMatch ? wsSizeMatch[1] : '10';
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<meta http-equiv="Content-Security-Policy" content="' + STRICT_PRINT_CSP + '">' +
      '<meta name="referrer" content="no-referrer">' +
      '<title>' + escHtml(title) + ' \u2014 3-in-1 Study Station Packet</title><style>' +
      p1.css + '\n' + p2.css + '\n' + p3.css + '\n' +
      '.station-wrap{margin-bottom:18px;}.station-break{page-break-before:always;break-before:page;}' +
      '.station-ribbon{font-family:system-ui,-apple-system,sans-serif;font-size:0.78rem;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:#4e320d;background:#fcf1d2;border:1.5px solid #8c6626;border-radius:999px;display:inline-block;padding:2px 12px;margin:0 0 8px;}' +
      '.station-h1{margin:0;font-size:1.45rem;color:#14493d;font-family:Georgia,"Palatino Linotype",serif;}' +
      '@media print{.station-wrap{margin-bottom:0;}}' +
      '@media (forced-colors:active){.station-ribbon{border-color:CanvasText;}}' +
      '</style></head><body><main data-st-printable-station-pack="1" data-st-station-count="3">' +
      '<div class="station-wrap" data-st-station-page="1"><p class="station-ribbon">Station 1 of 3 \u00b7 Cut-Out Study Flashcards</p>' + p1.body + '</div>' +
      '<div class="station-wrap station-break" data-st-station-page="2"><p class="station-ribbon">Station 2 of 3 \u00b7 Partner Study Bingo</p>' + demoteHeading(p2.body) + '</div>' +
      '<div class="station-wrap station-break" data-st-station-page="3"><p class="station-ribbon">Station 3 of 3 \u00b7 ' + wsDim + '\u00d7' + wsDim + ' ' + (p3.body.indexOf('Clock Time Hunt') >= 0 ? 'Clock Time Hunt' : subject === 'math' ? 'Number Equation Hunt' : 'Word Search &amp; Clues') + '</p>' + demoteHeading(p3.body) + '</div>' +
      '</main></body></html>';
  }

  function buildPrintableMathPackHtml(idsOrBundleId, optDoc, opts) {
    var o = opts || {};
    var bundleKey = typeof idsOrBundleId === 'string' ? cleanStr(idsOrBundleId, 32) : cleanStr(o.bundleId || 'math-all', 32);
    var rawIds = [];
    if (typeof idsOrBundleId === 'string') {
      rawIds = listeningIds(idsOrBundleId);
    } else if (Array.isArray(idsOrBundleId)) {
      rawIds = idsOrBundleId.map(function (it) { return typeof it === 'string' ? it : (it && it.id ? it.id : ''); }).filter(Boolean);
    }
    if (!rawIds.length) rawIds = ALL_MATH_IDS.slice();
    var list = rawIds.map(function (id) { return listeningTask(id); }).filter(function (t) { return t && t.kind === 'math' && Array.isArray(t.data); });
    if (!list.length) return '';
    var renderDoc = optDoc || (root && root.document) || null;
    var packTitles = {
      'math-all': 'Classroom Math Stories Pack',
      'math-combine': 'Combine Math Stories Pack',
      'math-change': 'Change Math Stories Pack',
      'math-compare': 'Compare Math Stories Pack',
      'math-equal': 'Equal-Groups Math Stories Pack'
    };
    var packTitle = cleanStr(o.packTitle || packTitles[bundleKey] || 'Classroom Math Stories Pack', 80);
    var summaryLbl = cleanStr(o.summaryLabel || listeningBundleLabel(bundleKey) || (list.length + ' illustrated math stories'), 80);
    var bilingualHtml = buildPrintableBilingualHtml(o.homeLang, o.homePack, escHtml);
    var tocRows = [], pageSections = [], keyCards = [];
    list.forEach(function (task, idx) {
      var md = task.data;
      var title = cleanStr(md[0] || task.title || ('Math Story ' + (idx + 1)), 80);
      var kind = String(md[1] || 'combine'), a = Number(md[2]) || 0, op = String(md[3] || '+'), b = Number(md[4]) || 0;
      var unit = cleanStr(md[5] || 'items', 32), labelA = cleanStr(md[6] || 'Part A', 32), labelB = cleanStr(md[7] || 'Part B', 32);
      var modelHint = cleanStr(md[8] || '', 180), strategyTip = cleanStr(md[9] || '', 200);
      var total = op === '\u00d7' ? (a * b) : (op === '+' ? (a + b) : (a - b));
      var storyPrompt = cleanStr((LISTENING_TEXT && LISTENING_TEXT[task.id]) || modelHint, 360);
      var kindLabel = kind === 'equal_groups' ? 'Equal groups' : (kind === 'compare' ? 'Compare bars' : (kind === 'change' ? 'Start & change' : 'Part-part-whole'));
      var svgMarkup = '';
      if (renderDoc && typeof buildMathStoryScene === 'function') {
        var node = buildMathStoryScene(renderDoc, task, false);
        if (node) svgMarkup = sanitizeSvgMarkup(serializeSvgNode(node));
      }
      var barHtml = '';
      if (kind === 'equal_groups') {
        var cells = [];
        for (var gi = 0; gi < Math.min(8, Math.max(2, a)); gi++) cells.push('<span class="bar-cell bar-a">' + escHtml(labelA) + ' ' + (gi + 1) + ': ' + b + '</span>');
        barHtml = '<div class="bar-model" data-st-print-bar-model="1"><div class="bar-row">' + cells.join('') + '</div><div class="bar-row"><span class="bar-cell bar-total">Total ' + escHtml(unit) + ': ?</span></div></div>';
      } else if (op === '+') {
        barHtml = '<div class="bar-model" data-st-print-bar-model="1"><div class="bar-row"><span class="bar-cell bar-a">' + escHtml(labelA) + ': ' + a + '</span><span class="bar-cell bar-b">' + escHtml(labelB) + ': ' + b + '</span></div><div class="bar-row"><span class="bar-cell bar-total">Total ' + escHtml(unit) + ': ?</span></div></div>';
      } else {
        barHtml = '<div class="bar-model" data-st-print-bar-model="1"><div class="bar-row"><span class="bar-cell bar-total">Whole / Larger (' + escHtml(labelA) + '): ' + a + '</span></div><div class="bar-row"><span class="bar-cell bar-a">' + escHtml(labelB) + ': ' + b + '</span><span class="bar-cell bar-missing">Missing part: ?</span></div></div>';
      }
      var calcChoices = [a + ' + ' + b, a + ' \u2212 ' + b, a + ' \u00d7 ' + b].map(function (expr) {
        return '<li class="calc-pill"><span class="chk">&#9744;</span> ' + escHtml(expr) + '</li>';
      }).join('');
      tocRows.push(
        '<li class="toc-row" data-st-math-pack-toc-item="' + escHtml(task.id) + '">' +
          '<span class="toc-chk" aria-hidden="true">&#9744;</span>' +
          '<span class="toc-main"><strong>' + (idx + 1) + '. ' + escHtml(title) + '</strong> <span class="toc-band">' + escHtml(kindLabel) + '</span></span>' +
          '<span class="toc-pg">Page ' + (idx + 2) + '</span>' +
        '</li>'
      );
      pageSections.push(
        '<section class="sheet pack-page" data-st-math-pack-item="' + escHtml(task.id) + '">' +
          '<header class="sheet-head"><div class="head-top"><h2>' + (idx + 1) + '. ' + escHtml(title) + '</h2><span class="badge">' + escHtml(kindLabel) + '</span></div>' +
          '<p class="student-fields">Name: ________________________ &nbsp;&nbsp; Date: ______________</p></header>' +
          (svgMarkup ? ('<div class="art-wrap">' + svgMarkup + '</div>') : '') +
          '<div class="story-box">' + escHtml(storyPrompt) + '</div>' +
          '<h3>1. Bar Model</h3>' + barHtml +
          '<h3>2. Choose the Calculation</h3><ul class="calc-list">' + calcChoices + '</ul>' +
          '<h3>3. Solve &amp; Explain</h3><div class="work-box">Show your steps here:<br><br><strong>Final answer:</strong> ______________ ' + escHtml(unit) + '</div>' +
          '<div class="retell-box"><strong>Partner Explain:</strong> Point to the missing part on the bars and explain what your answer means.</div>' +
        '</section>'
      );
      keyCards.push(
        '<div class="key-card" data-st-math-pack-key-item="' + escHtml(task.id) + '">' +
          '<h3>' + (idx + 1) + '. ' + escHtml(title) + ' <small>(' + escHtml(kindLabel) + ')</small></h3>' +
          '<p><strong>Equation:</strong> ' + escHtml(a + ' ' + op + ' ' + b + ' = ' + total + ' ' + unit) +
          (strategyTip ? ('<br><strong>Strategy:</strong> ' + escHtml(strategyTip)) : '') + '</p>' +
        '</div>'
      );
    });
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<meta http-equiv="Content-Security-Policy" content="' + STRICT_PRINT_CSP + '">' +
      '<meta name="referrer" content="no-referrer">' +
      '<title>' + escHtml(packTitle) + ' (' + list.length + ' Math Stories)</title><style>' +
      '@page{size:letter;margin:0.4in;}*{box-sizing:border-box;}' +
      'body{font-family:Georgia,"Palatino Linotype",serif;color:#1e2f28;background:#fbf7ed;max-width:780px;margin:0 auto;padding:16px;line-height:1.4;}' +
      '.sheet{background:#fffdf9;border:2px solid #594633;border-radius:12px;padding:16px 18px;margin-bottom:16px;}' +
      '.pack-cover,.pack-page{break-after:page;page-break-after:always;}' +
      '.pack-key{break-after:auto;page-break-after:auto;}' +
      '.head-top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:8px;}' +
      'h1{margin:6px 0 4px;font-size:1.55rem;color:#14493d;}' +
      'h2{margin:0;font-size:1.25rem;color:#14493d;}' +
      'h3{margin:9px 0 5px;font-size:0.96rem;color:#14493d;font-family:system-ui,-apple-system,sans-serif;border-bottom:1px solid #dfd2ba;padding-bottom:2px;}' +
      '.badge{font-family:system-ui,-apple-system,sans-serif;font-size:0.76rem;font-weight:700;padding:2px 10px;border-radius:999px;background:#146153;color:#fffdf6;}' +
      '.scene-badge{font-family:system-ui,-apple-system,sans-serif;font-size:0.76rem;font-weight:700;padding:2px 10px;border-radius:999px;background:#f2ead8;color:#3d2f22;border:1px solid #8a7357;}' +
      '.badges{display:flex;flex-wrap:wrap;gap:6px;}' +
      '.cover-sub,.student-fields{margin:5px 0 0;font-family:system-ui,-apple-system,sans-serif;font-size:0.86rem;color:#3d2f22;}' +
      '.toc-box{margin-top:12px;padding:10px 12px;border:1.5px solid #cbbba0;border-radius:9px;background:#faf5e8;font-family:system-ui,-apple-system,sans-serif;}' +
      '.toc-list{list-style:none;margin:8px 0 0;padding:0;}' +
      '.toc-row{display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px dashed #d9cab0;font-size:0.88rem;}' +
      '.toc-row:last-child{border-bottom:none;}.toc-main{flex:1;}.toc-band{font-size:0.76rem;color:#4a3c2e;background:#fff;border:1px solid #cbbba0;border-radius:999px;padding:1px 7px;margin-left:4px;}.toc-pg{font-weight:700;color:#14493d;font-size:0.8rem;}' +
      '.art-wrap{margin:8px 0;text-align:center;break-inside:avoid;}.art-wrap svg{display:block;width:100%;max-width:380px;height:auto;margin:0 auto;border:1.5px solid #8a7357;border-radius:10px;}' +
      '.art-wrap svg *{animation:none !important;transition:none !important;}' +
      '.story-box{padding:8px 11px;border:1.5px solid #cbbba0;border-radius:9px;background:#faf5e8;font-size:1rem;margin-bottom:8px;}' +
      '.bar-model{font-family:system-ui,-apple-system,sans-serif;margin:6px 0 8px;break-inside:avoid;}.bar-row{display:flex;gap:5px;margin-bottom:4px;}' +
      '.bar-cell{flex:1;text-align:center;padding:6px 5px;border-radius:7px;font-weight:700;font-size:0.84rem;border:1.5px solid #594633;}' +
      '.bar-a{background:#e4f2ec;color:#14493d;}.bar-b{background:#fcf0d2;color:#4a3312;}.bar-total{background:#f2ead8;color:#2b2118;}.bar-missing{background:#fff;border-style:dashed;color:#14493d;}' +
      '.calc-list{list-style:none;display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 8px;padding:0;font-family:system-ui,-apple-system,sans-serif;}' +
      '.calc-pill{flex:1 1 120px;border:1.5px solid #8a7357;border-radius:8px;padding:6px 9px;font-size:0.9rem;font-weight:700;background:#fff;}' +
      '.work-box{border:1.5px dashed #8a7357;border-radius:9px;padding:8px 11px;min-height:68px;font-family:system-ui,-apple-system,sans-serif;font-size:0.84rem;color:#4a3c2e;margin-bottom:8px;}' +
      '.retell-box{padding:7px 10px;border:1.5px solid #96bbb0;border-radius:9px;background:#f4faf7;font-family:system-ui,-apple-system,sans-serif;font-size:0.84rem;}' +
      '.key-grid{display:grid;grid-template-columns:1fr;gap:7px;font-family:system-ui,-apple-system,sans-serif;margin-top:8px;}' +
      '.key-card{border:1px solid #cbbba0;border-radius:8px;padding:7px 10px;background:#fffefb;break-inside:avoid;font-size:0.82rem;}' +
      '.key-card h3{margin:0 0 3px;border:none;padding:0;font-size:0.9rem;}.key-card p{margin:0;}' +
      '.foot{margin:10px 0 0;font-family:system-ui,-apple-system,sans-serif;font-size:0.74rem;color:#5a4636;}' +
      PRINTABLE_BILINGUAL_CSS +
      '@media print{body{background:#fff;padding:0;max-width:none;}.sheet{border-width:1.5px;margin-bottom:0;padding:12px 14px;}}' +
      '@media (forced-colors:active){.sheet,.badge,.scene-badge,.bar-cell,.calc-pill,.work-box,.retell-box,.key-card{border-color:CanvasText;}}' +
      '</style></head><body><main data-st-printable-math-pack="1" data-st-math-pack-count="' + list.length + '">' +
      '<section class="sheet pack-cover" data-st-math-pack-cover="1">' +
        '<header><div class="badges"><span class="badge">' + escHtml(summaryLbl) + '</span><span class="scene-badge">Classroom Math Stories Pack</span></div>' +
        '<h1>' + escHtml(packTitle) + '</h1>' +
        '<p class="cover-sub">Illustrated bar-model math stories ready to print double-sided or hand out by schema.</p>' +
        bilingualHtml +
        '<p class="student-fields">Name: ________________________ &nbsp;&nbsp; Date: ______________</p></header>' +
        '<div class="toc-box" data-st-math-pack-toc="1"><h3>Stories Inside (' + list.length + ')</h3><ol class="toc-list">' + tocRows.join('') + '</ol></div>' +
        '<p class="foot">Made offline with zero AI, zero accounts, and zero student personal data.</p>' +
      '</section>' +
      pageSections.join('') +
      '<section class="sheet pack-key" data-st-math-pack-key="1">' +
        '<header><h2>Teacher Answer &amp; Strategy Key</h2>' +
        '<p class="cover-sub">Print pages 1 through ' + (list.length + 1) + ' for students; keep this back page for quick mental-math strategy checks.</p></header>' +
        '<div class="key-grid">' + keyCards.join('') + '</div>' +
        '<p class="foot">Made offline with zero AI, zero accounts, and zero student personal data.</p>' +
      '</section>' +
      '</main></body></html>';
  }

  function buildPrintableSentencePackHtml(idsOrBundleId, optDoc, opts) {
    var o = opts || {};
    var rawIds = [];
    if (typeof idsOrBundleId === 'string') rawIds = listeningIds(idsOrBundleId);
    else if (Array.isArray(idsOrBundleId)) rawIds = idsOrBundleId.map(function (it) { return typeof it === 'string' ? it : (it && it.id ? it.id : ''); }).filter(Boolean);
    if (!rawIds.length) rawIds = ALL_SENTENCE_IDS.slice();
    var list = rawIds.map(function (id) { return listeningTask(id); }).filter(function (t) { return t && t.kind === 'sentence' && Array.isArray(t.data); });
    if (!list.length) return '';
    var renderDoc = optDoc || (root && root.document) || null;
    var packTitle = cleanStr(o.packTitle || 'Classroom Sentence Builders Pack', 80);
    var bilingualHtml = buildPrintableBilingualHtml(o.homeLang, o.homePack, escHtml);
    var tocRows = [], pageSections = [], keyCards = [];
    list.forEach(function (task, idx) {
      var sd = task.data;
      var title = cleanStr(sd[0] || task.title || ('Sentence ' + (idx + 1)), 80);
      var focus = cleanStr(sd[1] || 'connect', 28), ask = cleanStr(sd[2] || 'Choose the best ending.', 200);
      var correctChoice = cleanStr(sd[3] || '', 200), distractor = cleanStr(sd[4] || '', 200);
      var explanation = cleanStr(sd[5] || '', 220), fullModel = cleanStr(sd[6] || '', 240);
      var rawPrompt = String((LISTENING_TEXT && LISTENING_TEXT[task.id]) || '').replace(/blank/gi, '_____.');
      var promptLine = cleanStr(rawPrompt, 260);
      var sIdx = Number(String(task.id || '').slice(8)) - 1;
      var sceneKey = (sIdx >= 0 ? SENTENCE_TOPIC_MAP[sIdx] : '') || 'pond';
      var svgMarkup = '';
      if (renderDoc && typeof buildReadingScene === 'function' && sceneKey) {
        var node = buildReadingScene(renderDoc, sceneKey, SENTENCE_SCENE_LINES[sIdx]);
        if (node) svgMarkup = sanitizeSvgMarkup(serializeSvgNode(node));
      }
      var flip = (idx % 2 === 1);
      var choiceList = flip ? [distractor, correctChoice] : [correctChoice, distractor];
      var choicesHtml = choiceList.filter(Boolean).map(function (c) {
        return '<li class="choice-item"><span class="chk">&#9744;</span> <span>' + escHtml(c) + '</span></li>';
      }).join('');
      var retellPrompt = cleanStr(sentenceRetellPrompt(focus), 200);
      tocRows.push(
        '<li class="toc-row" data-st-sentence-pack-toc-item="' + escHtml(task.id) + '">' +
          '<span class="toc-chk" aria-hidden="true">&#9744;</span>' +
          '<span class="toc-main"><strong>' + (idx + 1) + '. ' + escHtml(title) + '</strong> <span class="toc-band">Focus: ' + escHtml(focus) + '</span></span>' +
          '<span class="toc-pg">Page ' + (idx + 2) + '</span>' +
        '</li>'
      );
      pageSections.push(
        '<section class="sheet pack-page" data-st-sentence-pack-item="' + escHtml(task.id) + '">' +
          '<header class="sheet-head"><div class="head-top"><h2>' + (idx + 1) + '. ' + escHtml(title) + '</h2><span class="badge">Focus \u00b7 ' + escHtml(focus) + '</span></div>' +
          '<p class="student-fields">Name: ________________________ &nbsp;&nbsp; Date: ______________</p></header>' +
          (svgMarkup ? ('<div class="art-wrap">' + svgMarkup + '</div>') : '') +
          (promptLine ? ('<div class="prompt-box">' + escHtml(promptLine) + '</div>') : '') +
          '<h3>1. ' + escHtml(ask) + '</h3><ul class="choice-list">' + choicesHtml + '</ul>' +
          '<h3>2. Write the Complete Sentence</h3><div class="write-line" aria-hidden="true"></div><div class="write-line" aria-hidden="true"></div>' +
          '<div class="retell-box"><strong>Partner Talk:</strong> ' + escHtml(retellPrompt) + '<div class="write-line" aria-hidden="true"></div></div>' +
        '</section>'
      );
      keyCards.push(
        '<div class="key-card" data-st-sentence-pack-key-item="' + escHtml(task.id) + '">' +
          '<h3>' + (idx + 1) + '. ' + escHtml(title) + ' <small>(focus: ' + escHtml(focus) + ')</small></h3>' +
          '<p><strong>Best choice:</strong> ' + escHtml(correctChoice) + '<br><strong>Model sentence:</strong> ' + escHtml(fullModel) +
          (explanation ? ('<br><strong>Why:</strong> ' + escHtml(explanation)) : '') + '</p>' +
        '</div>'
      );
    });
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<meta http-equiv="Content-Security-Policy" content="' + STRICT_PRINT_CSP + '">' +
      '<meta name="referrer" content="no-referrer">' +
      '<title>' + escHtml(packTitle) + ' (' + list.length + ' Sentence Sheets)</title><style>' +
      '@page{size:letter;margin:0.4in;}*{box-sizing:border-box;}' +
      'body{font-family:Georgia,"Palatino Linotype",serif;color:#1e2f28;background:#fbf7ed;max-width:780px;margin:0 auto;padding:16px;line-height:1.4;}' +
      '.sheet{background:#fffdf9;border:2px solid #594633;border-radius:12px;padding:16px 18px;margin-bottom:16px;}' +
      '.pack-cover,.pack-page{break-after:page;page-break-after:always;}' +
      '.pack-key{break-after:auto;page-break-after:auto;}' +
      '.head-top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:8px;}' +
      'h1{margin:6px 0 4px;font-size:1.55rem;color:#14493d;}' +
      'h2{margin:0;font-size:1.25rem;color:#14493d;}' +
      'h3{margin:9px 0 5px;font-size:0.96rem;color:#14493d;font-family:system-ui,-apple-system,sans-serif;border-bottom:1px solid #dfd2ba;padding-bottom:2px;}' +
      '.badge{font-family:system-ui,-apple-system,sans-serif;font-size:0.76rem;font-weight:700;padding:2px 10px;border-radius:999px;background:#146153;color:#fffdf6;}' +
      '.scene-badge{font-family:system-ui,-apple-system,sans-serif;font-size:0.76rem;font-weight:700;padding:2px 10px;border-radius:999px;background:#f2ead8;color:#3d2f22;border:1px solid #8a7357;}' +
      '.badges{display:flex;flex-wrap:wrap;gap:6px;}' +
      '.cover-sub,.student-fields{margin:5px 0 0;font-family:system-ui,-apple-system,sans-serif;font-size:0.86rem;color:#3d2f22;}' +
      '.toc-box{margin-top:12px;padding:10px 12px;border:1.5px solid #cbbba0;border-radius:9px;background:#faf5e8;font-family:system-ui,-apple-system,sans-serif;}' +
      '.toc-list{list-style:none;margin:8px 0 0;padding:0;}' +
      '.toc-row{display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px dashed #d9cab0;font-size:0.88rem;}' +
      '.toc-row:last-child{border-bottom:none;}.toc-main{flex:1;}.toc-band{font-size:0.76rem;color:#4a3c2e;background:#fff;border:1px solid #cbbba0;border-radius:999px;padding:1px 7px;margin-left:4px;}.toc-pg{font-weight:700;color:#14493d;font-size:0.8rem;}' +
      '.art-wrap{margin:8px 0;text-align:center;break-inside:avoid;}.art-wrap svg{display:block;width:100%;max-width:360px;height:auto;margin:0 auto;border:1.5px solid #8a7357;border-radius:10px;}' +
      '.art-wrap svg *{animation:none !important;transition:none !important;}' +
      '.prompt-box{padding:8px 11px;border:1.5px solid #cbbba0;border-radius:9px;background:#faf5e8;font-size:1.02rem;margin-bottom:8px;}' +
      '.choice-list{list-style:none;margin:5px 0 10px;padding:0;font-family:system-ui,-apple-system,sans-serif;}' +
      '.choice-item{display:flex;align-items:flex-start;gap:8px;border:1.5px solid #8a7357;border-radius:8px;padding:7px 10px;margin-bottom:6px;background:#fff;font-size:0.92rem;}' +
      '.write-line{border-bottom:1.5px solid #8a7357;height:24px;margin:6px 0 9px;}' +
      '.retell-box{padding:7px 10px;border:1.5px solid #96bbb0;border-radius:9px;background:#f4faf7;font-family:system-ui,-apple-system,sans-serif;font-size:0.84rem;}' +
      '.key-grid{display:grid;grid-template-columns:1fr;gap:7px;font-family:system-ui,-apple-system,sans-serif;margin-top:8px;}' +
      '.key-card{border:1px solid #cbbba0;border-radius:8px;padding:7px 10px;background:#fffefb;break-inside:avoid;font-size:0.82rem;}' +
      '.key-card h3{margin:0 0 3px;border:none;padding:0;font-size:0.9rem;}.key-card p{margin:0;}' +
      '.foot{margin:10px 0 0;font-family:system-ui,-apple-system,sans-serif;font-size:0.74rem;color:#5a4636;}' +
      PRINTABLE_BILINGUAL_CSS +
      '@media print{body{background:#fff;padding:0;max-width:none;}.sheet{border-width:1.5px;margin-bottom:0;padding:12px 14px;}}' +
      '@media (forced-colors:active){.sheet,.badge,.scene-badge,.choice-item,.retell-box,.key-card{border-color:CanvasText;}}' +
      '</style></head><body><main data-st-printable-sentence-pack="1" data-st-sentence-pack-count="' + list.length + '">' +
      '<section class="sheet pack-cover" data-st-sentence-pack-cover="1">' +
        '<header><div class="badges"><span class="badge">All ' + list.length + ' sentence builders</span><span class="scene-badge">Classroom Sentence Pack</span></div>' +
        '<h1>' + escHtml(packTitle) + '</h1>' +
        '<p class="cover-sub">Illustrated conjunction and sentence-combining sheets ready to print with writing lines and partner prompts.</p>' +
        bilingualHtml +
        '<p class="student-fields">Name: ________________________ &nbsp;&nbsp; Date: ______________</p></header>' +
        '<div class="toc-box" data-st-sentence-pack-toc="1"><h3>Sentence Skills Inside (' + list.length + ')</h3><ol class="toc-list">' + tocRows.join('') + '</ol></div>' +
        '<p class="foot">Made offline with zero AI, zero accounts, and zero student personal data.</p>' +
      '</section>' +
      pageSections.join('') +
      '<section class="sheet pack-key" data-st-sentence-pack-key="1">' +
        '<header><h2>Teacher Answer &amp; Model Sentence Key</h2>' +
        '<p class="cover-sub">Print pages 1 through ' + (list.length + 1) + ' for students; keep this back page for quick answer checks.</p></header>' +
        '<div class="key-grid">' + keyCards.join('') + '</div>' +
        '<p class="foot">Made offline with zero AI, zero accounts, and zero student personal data.</p>' +
      '</section>' +
      '</main></body></html>';
  }

  function buildPrintableListeningPackHtml(idsOrBundleId, optDoc, opts) {
    var kind = 'read';
    if (typeof idsOrBundleId === 'string') kind = listeningBundleKind(idsOrBundleId);
    else if (Array.isArray(idsOrBundleId) && idsOrBundleId.length) {
      var first = typeof idsOrBundleId[0] === 'string' ? listeningTask(idsOrBundleId[0]) : idsOrBundleId[0];
      if (first && first.kind) kind = first.kind;
    }
    if (kind === 'math') return buildPrintableMathPackHtml(idsOrBundleId, optDoc, opts);
    if (kind === 'sentence') return buildPrintableSentencePackHtml(idsOrBundleId, optDoc, opts);
    return buildPrintableAnthologyHtml(idsOrBundleId, optDoc, opts);
  }

  function playGentleTriadP8(win) {
    try {
      var Ctx = win && (win.AudioContext || win.webkitAudioContext);
      if (typeof Ctx !== 'function') return false;
      var ctx = win.__stAudioCtx || new Ctx();
      win.__stAudioCtx = ctx;
      if (ctx.state === 'suspended' && typeof ctx.resume === 'function') ctx.resume().catch(function () {});
      var now = ctx.currentTime || 0;
      [523.25, 659.25, 783.99].forEach(function (freq, i) {
        var osc = ctx.createOscillator(), gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.11);
        gain.gain.setValueAtTime(0.0001, now + i * 0.11);
        gain.gain.exponentialRampToValueAtTime(0.05, now + i * 0.11 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.11 + 0.36);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now + i * 0.11); osc.stop(now + i * 0.11 + 0.38);
      });
      return true;
    } catch (_) { return false; }
  }
  function formatMmSsP8(totalSec) {
    var s = Math.max(0, Math.floor(Number(totalSec) || 0));
    var mins = Math.floor(s / 60), secs = s % 60;
    return mins + ':' + (secs < 10 ? '0' + secs : String(secs));
  }
  function buildSmoothReadingStarsBar(doc, opts) {
    var o = opts || {};
    var win = o.win || (doc && doc.defaultView) || null;
    var labels = Array.isArray(o.labels) && o.labels.length === 3 ? o.labels : ['1st read', '2nd read', 'Smooth read'];
    var stars = Array.isArray(o.initialStars) ? [!!o.initialStars[0], !!o.initialStars[1], !!o.initialStars[2]] : [false, false, false];
    var wrap = htmlEl(doc, 'div', 'st-smooth-stars-bar');
    wrap.setAttribute('data-st-smooth-stars', '1');
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', SMOOTH_READING_STARS_COPY.groupAriaLabel);
    var starBtns = [];
    var statusEl = htmlEl(doc, 'span', 'st-smooth-stars-status', '');
    statusEl.setAttribute('role', 'status');
    statusEl.setAttribute('aria-live', 'polite');
    function countEarned() { return (stars[0] ? 1 : 0) + (stars[1] ? 1 : 0) + (stars[2] ? 1 : 0); }
    function renderStarButton(btn, idx) {
      var filled = !!stars[idx];
      btn.setAttribute('aria-pressed', String(filled));
      if (filled) btn.setAttribute('data-st-star-earned', '1');
      else btn.removeAttribute('data-st-star-earned');
      while (btn.firstChild) btn.removeChild(btn.firstChild);
      btn.appendChild(buildSmoothStarSvg(doc, filled));
      btn.appendChild(htmlEl(doc, 'span', 'st-smooth-star-lbl', labels[idx]));
    }
    function syncStatus(announceChange) {
      var earned = countEarned();
      statusEl.textContent = earned === 3 ? SMOOTH_READING_STARS_COPY.allDoneBanner : (earned + ' of 3 stars');
      if (announceChange && typeof o.announce === 'function') {
        o.announce(earned === 3 ? SMOOTH_READING_STARS_COPY.allDoneAnnounce : (earned + ' of 3 smooth reading stars checked.'));
      }
    }
    for (var i = 0; i < 3; i++) {
      (function (idx) {
        var btn = htmlEl(doc, 'button', 'st-mini-pill st-smooth-star-btn');
        btn.type = 'button';
        btn.setAttribute('data-st-smooth-star', String(idx));
        renderStarButton(btn, idx);
        btn.addEventListener('click', function () {
          stars[idx] = !stars[idx];
          renderStarButton(btn, idx);
          syncStatus(true);
          if (stars[idx] && typeof o.onStarChime === 'function') o.onStarChime(countEarned());
          if (typeof o.onChange === 'function') o.onChange(stars.slice(), countEarned());
        });
        starBtns.push(btn);
        wrap.appendChild(btn);
      })(i);
    }
    var defaultSec = Math.max(15, Math.min(300, Math.floor(Number(o.timerSeconds) || 60)));
    var remainSec = defaultSec, running = false, timerHandle = 0;
    var setInt = (win && typeof win.setInterval === 'function') ? function (fn, ms) { return win.setInterval(fn, ms); } : setInterval;
    var clrInt = (win && typeof win.clearInterval === 'function') ? function (id) { return win.clearInterval(id); } : clearInterval;
    var timerBtn = htmlEl(doc, 'button', 'st-mini-pill st-partner-timer-btn', '');
    timerBtn.type = 'button';
    timerBtn.setAttribute('data-st-practice', 'partner-timer');
    timerBtn.setAttribute('aria-pressed', 'false');
    timerBtn.title = SMOOTH_READING_STARS_COPY.partnerTimer.helperNote;
    var resetBtn = htmlEl(doc, 'button', 'st-mini-pill st-partner-timer-reset', SMOOTH_READING_STARS_COPY.partnerTimer.resetLabel);
    resetBtn.type = 'button';
    resetBtn.setAttribute('data-st-practice', 'partner-timer-reset');
    resetBtn.hidden = true;
    function syncTimerUi() {
      timerBtn.setAttribute('aria-pressed', String(running));
      if (running) {
        timerBtn.textContent = 'Pause ' + formatMmSsP8(remainSec);
        timerBtn.setAttribute('data-st-timer-running', '1');
      } else {
        timerBtn.textContent = remainSec === defaultSec ? ('Partner timer (' + formatMmSsP8(defaultSec) + ')') : ('Resume ' + formatMmSsP8(remainSec));
        timerBtn.removeAttribute('data-st-timer-running');
      }
      resetBtn.hidden = (!running && remainSec === defaultSec);
    }
    function stopTimer(resetToDefault) {
      running = false;
      if (timerHandle) { clrInt(timerHandle); timerHandle = 0; }
      if (resetToDefault) remainSec = defaultSec;
      syncTimerUi();
    }
    timerBtn.addEventListener('click', function () {
      if (running) { stopTimer(false); return; }
      if (remainSec <= 0) remainSec = defaultSec;
      running = true;
      syncTimerUi();
      timerHandle = setInt(function () {
        if (!running) return;
        remainSec -= 1;
        if (remainSec <= 0) {
          remainSec = 0;
          stopTimer(false);
          statusEl.textContent = SMOOTH_READING_STARS_COPY.partnerTimer.doneStatus;
          var soundAllowed = typeof o.soundOkay === 'function' ? !!o.soundOkay() : true;
          if (soundAllowed) {
            if (typeof o.playTimerChime === 'function') o.playTimerChime();
            else playGentleTriadP8(win);
          }
          if (typeof o.announce === 'function') o.announce(SMOOTH_READING_STARS_COPY.partnerTimer.doneStatus);
          return;
        }
        syncTimerUi();
      }, 1000);
    });
    resetBtn.addEventListener('click', function () { stopTimer(true); syncStatus(false); });
    syncTimerUi(); syncStatus(false);
    if (o.showTimer !== false) { wrap.appendChild(timerBtn); wrap.appendChild(resetBtn); }
    wrap.appendChild(statusEl);
    if (typeof o.wireRovingArrowKeys === 'function') o.wireRovingArrowKeys(wrap, '.st-smooth-star-btn');
    return { el: wrap, starBtns: starBtns, timerBtn: timerBtn, resetBtn: resetBtn, getStars: function () { return stars.slice(); }, stopTimer: function () { stopTimer(true); } };
  }

  function makeCustomLibIdP8(title, fallbackIdx) {
    var slug = cleanStr(title, 32).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    return 'cp-' + (slug || ('passage-' + (fallbackIdx || 1)));
  }
  function normalizeCustomLibraryListP8(rawList) {
    if (!Array.isArray(rawList)) return [];
    var out = [], seenIds = Object.create(null);
    for (var i = 0; i < rawList.length && out.length < MAX_SAVED_CUSTOM_PASSAGES; i++) {
      var item = rawList[i];
      var clean = sanitizeCustomPassage(item);
      if (!clean) continue;
      var id = cleanStr(item && item.id, 40);
      if (!id || PROTO_BLOCK[id] || !/^cp-[a-z0-9-]+$/i.test(id)) id = makeCustomLibIdP8(clean.title, i + 1);
      if (seenIds[id]) id = id + '-' + (i + 1);
      seenIds[id] = true;
      out.push({ id: id, title: clean.title, scene: clean.scene, text: clean.text, sentences: clean.sentences.slice(), question: clean.question || '', answerLine: typeof clean.answerLine === 'number' ? clean.answerLine : 0, savedAt: safeDateKeyP8(item && item.savedAt) });
    }
    return out;
  }
  function loadSavedCustomPassages(win) {
    try {
      var store = win && win.localStorage;
      if (!store) return [];
      return normalizeCustomLibraryListP8(safeJsonParse(store.getItem(CUSTOM_LIB_STORE_KEY)));
    } catch (_) { return []; }
  }
  function persistCustomLibraryP8(win, list) {
    try {
      var store = win && win.localStorage;
      if (!store) return false;
      store.setItem(CUSTOM_LIB_STORE_KEY, JSON.stringify(list));
      return true;
    } catch (_) { return false; }
  }
  function saveCustomPassageToLibrary(win, passage) {
    var clean = sanitizeCustomPassage(passage);
    if (!clean) return { ok: false, error: 'Enter a title and at least one short sentence first.', list: loadSavedCustomPassages(win) };
    var cur = loadSavedCustomPassages(win);
    var titleKey = clean.title.toLowerCase(), existingIdx = -1;
    for (var i = 0; i < cur.length; i++) { if (cur[i].title.toLowerCase() === titleKey) { existingIdx = i; break; } }
    var entry = { id: existingIdx >= 0 ? cur[existingIdx].id : makeCustomLibIdP8(clean.title, cur.length + 1), title: clean.title, scene: clean.scene, text: clean.text, sentences: clean.sentences.slice(), question: clean.question || '', answerLine: typeof clean.answerLine === 'number' ? clean.answerLine : 0, savedAt: todayDateKeyP8() };
    if (existingIdx >= 0) cur.splice(existingIdx, 1);
    cur.unshift(entry);
    if (cur.length > MAX_SAVED_CUSTOM_PASSAGES) cur = cur.slice(0, MAX_SAVED_CUSTOM_PASSAGES);
    if (!persistCustomLibraryP8(win, cur)) return { ok: false, error: 'This browser could not save the passage. Keep the editor open and download a copy.', list: loadSavedCustomPassages(win) };
    return { ok: true, entry: entry, list: cur };
  }
  function deleteSavedCustomPassage(win, id) {
    var targetId = cleanStr(id, 40);
    var cur = loadSavedCustomPassages(win).filter(function (p) { return p.id !== targetId; });
    persistCustomLibraryP8(win, cur);
    return cur;
  }
  function exportCustomLibraryJson(list) {
    return JSON.stringify({ kind: 'alloflow-custom-passages', version: 1, passages: normalizeCustomLibraryListP8(list) }, null, 2);
  }
  function importCustomLibraryJson(rawJson) {
    var parsed = typeof rawJson === 'string' ? safeJsonParse(rawJson) : rawJson;
    if (!parsed || typeof parsed !== 'object') return { ok: false, passages: [], error: 'Invalid JSON file.' };
    var sourceList = Array.isArray(parsed) ? parsed : (parsed.kind === 'alloflow-custom-passages' && Array.isArray(parsed.passages) ? parsed.passages : null);
    if (!sourceList) return { ok: false, passages: [], error: 'Not a valid AlloFlow custom passages library file.' };
    var clean = normalizeCustomLibraryListP8(sourceList);
    if (!clean.length) return { ok: false, passages: [], error: 'No valid passages found in this file.' };
    return { ok: true, passages: clean, error: '' };
  }
  // [word index, seconds in the full narration]. These cues model one
  // way to phrase each sentence. They do not prescribe a reading speed.
  var ECHO_LINES = {
    read1:[
      ['Keep “the narrow path” together. Let your voice rest at the pond.',[2,.66],[6,2.21]],
      ['Listen for the beat in “soft green grass”. Try saying those words together.',[3,5.25]],
      ['Slow down on “sat still”. Read the words about the stone together.',[4,8.72],[6,9.62],[10,10.86]],
      ['Build up to “splash”. Can you make it sound sudden?',[3,13.04]],
      ['Let “began to ripple” flow into the words about the water.',[2,16.14],[5,17.08]],
      ['Read “Two white ducks” as a group. Finish softly under the leaf.',[3,19.79],[6,20.75],[8,21.36]]
    ],
    read2:[
      ['Pause after “flowers”. Make “drinks” and “collects” stand out.',[4,1.33],[10,3.54],[14,5.02]],
      ['Group the words that tell where she flies. Then say why she goes there.',[5,9.13],[9,10.22]],
      ['Pause after “words”. Help a listener hear the name of the dance.',[5,14.55],[8,15.80],[14,17.93]],
      ['Use the comma to separate the straight walk from the loop.',[3,20.83],[7,22.32],[10,23.31]]
    ],
    read3:[
      ['Let the comma mark a short pause. Stress “winter” and “summer”.',[5,2.12],[9,3.72]],
      ['Give “Year after year” its own beat. Slow down as the snow turns to ice.',[3,7.84],[10,10.41],[16,12.92]],
      ['Pause after “frozen”. Make the words “extremely slow” sound slow.',[7,17.56],[13,20.18]],
      ['Say “trapped boulders” together. Let your voice trace the shape of a valley.',[5,24.47],[12,27.29],[17,29.38]],
      ['Pause after “months”. Give “rush” some energy.',[3,32.54],[8,34.12]],
      ['Read this list in three parts. Emphasize “feeds”, “fills” and “supports”.',[3,37.69],[6,39.21],[9,40.90]]
    ],
    read4:[
      ['Keep \u201cSoft rain falls\u201d smooth. Pause gently before \u201caround a tiny seed.\u201d',[3,1.15],[6,2.20]],
      ['Group \u201csips cool water\u201d together. Let \u201cunderground\u201d sound deep and calm.',[3,4.70],[6,5.85]],
      ['Read \u201cA pale root\u201d as one group. Stress \u201cdown\u201d and \u201canchor.\u201d',[3,8.35],[5,9.20]],
      ['Lift your voice on \u201cclimbs.\u201d Finish brightly on \u201ctoward the sun.\u201d',[3,11.95],[7,13.25]],
      ['Stretch \u201copen wide\u201d gently. Read \u201cin the warm bright light\u201d together.',[3,15.55],[5,16.55]],
      ['Pause a beat after \u201cbud.\u201d Make \u201cbright golden petals\u201d sound joyful.',[4,19.65],[6,20.55]]
    ],
    read5:[
      ['Let \u201csinks low\u201d sound calm and slow. Group \u201cthe tall meadow grass\u201d together.',[3,1.15],[5,2.00]],
      ['Keep \u201cSmall brown beetles\u201d together. Pause lightly before \u201cat dusk.\u201d',[3,4.75],[8,6.30]],
      ['Give \u201clifts off\u201d a little bounce. Make \u201ca soft gold light\u201d glow gently.',[2,8.10],[5,9.25]],
      ['Emphasize \u201cflashes back.\u201d Read \u201cacross the quiet field\u201d in one smooth breath.',[3,11.95],[5,12.85]],
      ['Group \u201cDozens of bright sparks\u201d together. Let \u201clike floating lanterns\u201d feel airy.',[4,15.70],[8,16.95]],
      ['Read \u201cTheir quiet light\u201d softly. Finish clearly on \u201cfind each other in the dark.\u201d',[3,19.15],[8,20.65]]
    ],
    read6:[
      ['Read \u201cpull far back\u201d smoothly. Pause lightly before \u201cand leave a clear rocky pool behind.\u201d',[5,1.65],[7,2.35]],
      ['Keep \u201cBright orange sea stars\u201d together. Stress \u201ccling tightly\u201d to show their grip.',[4,5.25],[6,6.20]],
      ['Group \u201can empty spiral shell\u201d together. Finish with a steady pause on \u201cfor safety.\u201d',[3,8.70],[9,10.55]],
      ['Let \u201csway gently\u201d sound slow, then make \u201ctiny fish dart\u201d sound quick!',[5,13.05],[8,14.05]],
      ['Pause lightly after \u201cSoon.\u201d Let \u201croll back up the shore\u201d build smoothly.',[1,15.60],[8,17.75]],
      ['Emphasize \u201cfood and shelter.\u201d Read \u201cevery neighbor in the rock pool\u201d as one warm finish.',[3,20.00],[6,21.05]]
    ],
    read7:[
      ['Keep \u201cA swift mountain creek flows\u201d smooth. Pause lightly before \u201calong rocky banks.\u201d',[5,1.45],[11,3.05]],
      ['Group \u201cwith a flat tail\u201d together. Stress \u201cchews\u201d and \u201cpulls\u201d to show the work.',[8,5.45],[13,6.50]],
      ['Read the three materials with short pauses. Finish strongly on \u201cto form a dam.\u201d',[4,8.70],[9,9.85],[13,10.75]],
      ['Pause at the comma after \u201ccreek.\u201d Slow down gently for \u201ca calm wide pond.\u201d',[7,13.20],[13,14.55]],
      ['Give \u201cInside the deep pond\u201d a clear pause. Group \u201ca hidden underwater door\u201d together.',[4,16.50],[12,18.35]],
      ['Pause cleanly on the list of animals. Emphasize \u201cfresh food and steady shelter.\u201d',[6,20.95],[12,22.55]]
    ],
    read8:[
      ['Pause briefly at the comma after \u201cdown.\u201d Let \u201cwarming the blue surface\u201d flow smoothly.',[6,1.65],[10,2.80]],
      ['Say \u201cInvisible water vapor\u201d clearly. Lift your voice softly on \u201cinto the open sky.\u201d',[3,4.75],[10,6.65]],
      ['Pause after \u201ccool air.\u201d Group \u201ca fluffy silver cloud\u201d together at the end.',[5,9.00],[10,10.25]],
      ['Keep \u201cA steady mountain wind\u201d strong. Emphasize \u201cheavy gray cloud\u201d and \u201ctall rocky peaks.\u201d',[5,12.85],[12,14.45]],
      ['Make \u201ctumble down\u201d sound light and quick. Read the three landing spots with gentle pauses.',[5,16.80],[8,17.55]],
      ['Pause at the comma after \u201ctogether.\u201d Let \u201crushing back downhill\u201d carry you home to the lake.',[5,20.85],[8,21.70]]
    ],
    read9:[
      ['Stretch \u201cLong purple shadows\u201d calmly. Finish softly on \u201cat twilight.\u201d',[5,1.60],[10,3.20]],
      ['Pause at the comma after \u201ctree.\u201d Emphasize \u201cwide golden eyes.\u201d',[5,5.20],[11,6.90]],
      ['Group \u201clift smoothly\u201d together. Whisper \u201cwithout a sound\u201d gently at the end.',[8,9.75],[13,10.95]],
      ['Make \u201cSharp ears turn quickly\u201d alert. Pause lightly before \u201chidden in the tall meadow grass.\u201d',[4,12.80],[8,13.95]],
      ['Keep \u201cflies silently\u201d smooth and light. Read \u201con a wooden fence post\u201d as one tidy phrase.',[4,16.55],[8,17.55],[11,18.30]],
      ['Pause calmly at the comma after \u201cvalley.\u201d Let \u201ca bright round moon\u201d glow steadily.',[6,21.05],[11,22.35]]
    ],
    read10:[
      ['Keep \u201ca red hen\u201d together. Rest your voice after \u201clog.\u201d',[4,1.34],[8,2.46]],
      ['Make \u201cfell\u201d drop. Group \u201cin the mud\u201d at the end.',[3,4.89],[5,5.78],[8,6.40]],
      ['Pause after \u201cbug.\u201d Make \u201chop\u201d sound happy!',[4,8.55],[8,10.13]],
      ['Let \u201cran back\u201d move quickly. Finish softly on \u201cwarm hut.\u201d',[4,12.83],[6,13.56]]
    ],
    read11:[
      ['Read \u201ca brisk green frog\u201d as one group. Give \u201chopped\u201d a little bounce.',[4,1.77],[5,2.18]],
      ['Make \u201cPlop!\u201d and \u201cSplash!\u201d sound sudden. Then slow down.',[1,5.05],[2,6.34],[5,7.51]],
      ['Clap the first two words. Group \u201cten bright stars\u201d together.',[2,11.32],[4,12.28],[7,13.62]],
      ['Let your voice get soft. Rest on \u201cclump of grass.\u201d',[3,16.68],[4,17.15],[7,17.92]]
    ],
    read12:[
      ['Let \u201crode her fine bike\u201d roll along. Group the words that tell where.',[5,1.73],[9,2.95]],
      ['Pause after \u201ckite.\u201d Stretch out \u201clong white rope.\u201d',[3,5.37],[6,6.29]],
      ['Lift your voice on \u201crose high.\u201d Finish clearly on \u201cat noon.\u201d',[2,8.87],[4,9.67],[8,10.96]],
      ['Pause after \u201chome.\u201d Make \u201csmiled\u201d sound warm.',[2,13.20],[5,14.10],[8,15.13]]
    ],
    read13:[
      ['Read slowly, like the clouds. Group \u201cover the calm bay\u201d at the end.',[3,1.38],[5,2.53]],
      ['Pause after \u201cpier.\u201d Then read why Dean waits.',[2,5.15],[7,6.68]],
      ['Group \u201ca yellow coat\u201d together. Give \u201cwaved\u201d some energy.',[3,9.55],[7,10.97]],
      ['Pause before \u201cwhile.\u201d Tap out \u201cthe rain tapped the pane.\u201d',[2,13.56],[6,15.11]]
    ],
    read14:[
      ['Pause after \u201charbor.\u201d Let \u201ca tall lighthouse\u201d stand out.',[4,1.68],[7,2.90]],
      ['Make \u201cloud horn\u201d strong. Group \u201cthrough the storm\u201d together.',[2,5.76],[5,6.58],[7,7.38]],
      ['Pause after \u201cbeam.\u201d Say \u201cpointed south\u201d clearly.',[5,10.79],[7,11.36]],
      ['Pause after \u201cmorning.\u201d Let your voice circle gently to \u201ccalm port.\u201d',[2,14.03],[4,15.06],[5,15.61]]
    ],
    read15:[
      ['Pause after \u201csunset.\u201d Group \u201cinside her canvas basket.\u201d',[2,1.32],[6,2.67]],
      ['Let \u201ca gentle breeze\u201d sound light. Take a breath before \u201calong.\u201d',[3,6.08],[7,7.56]],
      ['Pause after \u201cdome.\u201d Make \u201ctiny lanterns\u201d glow softly.',[4,11.48],[6,12.53]],
      ['Keep \u201csketched Saturn\u201d together. Slow down for \u201cquiet autumn sky.\u201d',[3,16.23],[6,17.15]]
    ],
    read16:[
      ['Read \u201cA helpful volunteer crew\u201d as one group. Pause before \u201cbefore sunrise.\u201d',[4,1.73],[9,3.74]],
      ['Stress \u201cunsteady\u201d and \u201cuneven.\u201d They tell what was wrong.',[3,6.79],[5,7.32],[7,8.15]],
      ['Pause after \u201ccarefully.\u201d Group \u201csolid stone steps\u201d together.',[2,11.46],[5,12.83],[8,14.20]],
      ['Let \u201cthankful\u201d sound warm. Finish with \u201cup to the overlook.\u201d',[3,17.21],[8,19.16]]
    ],
    read17:[
      ['Take a breath before \u201cthat.\u201d Stress \u201ctrap heat.\u201d',[4,2.07],[8,3.81],[10,4.49]],
      ['Pause at the comma after \u201cpits.\u201d Make \u201cten degrees\u201d clear.',[5,8.82],[9,10.54]],
      ['Pause after \u201cmoisture.\u201d Then read who does the work.',[4,15.64],[7,17.33]],
      ['Read this long sentence in three parts. Pause before \u201cwhile.\u201d',[4,22.81],[7,24.18]]
    ],
    read18:[
      ['Pause after \u201cspring.\u201d Trace the trip from the bays to the ponds.',[2,1.07],[5,2.88],[8,3.88]],
      ['Pause after \u201crivers.\u201d Let your voice drop on \u201ca fraction.\u201d',[3,7.97],[6,9.74],[11,11.81]],
      ['Read the two jobs as two parts. Pause before \u201cand.\u201d',[4,15.87],[6,16.77]],
      ['Pause after \u201cseasons.\u201d Make the huge number stand out.',[3,20.95],[6,22.73]]
    ],
    read19:[
      ['Pause after \u201ctrunk.\u201d Then read what the rings become.',[3,1.42],[7,2.81],[11,4.35]],
      ['Contrast \u201cwide\u201d with \u201cnarrow.\u201d Pause before \u201cwhereas.\u201d',[3,8.44],[5,9.75]],
      ['Take a breath after \u201cbeams.\u201d Stress \u201cprecise.\u201d',[4,15.15],[8,17.27]],
      ['Pause after \u201ccenturies.\u201d Say the long science word in smooth parts.',[6,23.60],[7,24.78],[10,26.38]]
    ],
    read20:[
      ['Pause before \u201cshowing.\u201d Stress \u201csoften storm waves.\u201d',[3,1.80],[6,3.39],[10,5.12]],
      ['Group each place. \u201cBehind natural reefs\u201d is one, and \u201cbeside unprotected muddy banks\u201d is the other.',[5,9.72],[9,11.33]],
      ['Pause at the colon. Make \u201cforty percent\u201d clear.',[5,17.22],[8,18.39],[11,19.74]],
      ['Pause after \u201cestablish.\u201d Let your voice grow on \u201cstronger after each tide.\u201d',[7,25.04],[10,27.04],[12,27.98]]
    ],
    read21:[
      ['Read \u201cin the warm sun\u201d as one group.',[2,0.99]],
      ['Keep \u201ca small map\u201d together. Then read where it is.',[2,3.63],[5,4.54]],
      ['Make three quick taps. Then read softly so the cat can nap.',[3,8.02],[6,9.01]],
      ['Keep \u201cSam and the cat\u201d together. Finish softly.',[4,11.60]]
    ],
    read22:[
      ['Read \u201ca big tan map\u201d as one group.',[2,0.68]],
      ['Let \u201cran\u201d move quickly. Group \u201cto the pond\u201d together.',[2,3.50],[5,4.23]],
      ['Read what Ben did. Then pause and read what he found.',[2,6.46],[5,7.09]],
      ['Make \u201ca fun jig\u201d sound happy!',[3,10.16]]
    ],
    read23:[
      ['Move quickly down the dock. Slow down for \u201cbright ship shop.\u201d',[2,0.91],[5,1.83]],
      ['Group \u201ca thick shell\u201d together. Let \u201cshiny spot\u201d stand out.',[2,4.82],[5,5.83]],
      ['This is a question. Read \u201ccan rush\u201d fast, like a ship.',[3,8.87],[5,9.51]],
      ['Keep \u201cfresh fish snacks\u201d together. Rest on \u201cbench.\u201d',[3,12.69],[7,14.43]]
    ],
    read24:[
      ['Pause before \u201cwhen.\u201d Take your time with the last three words.',[3,1.62],[5,2.86],[9,4.40]],
      ['Stop at the semicolon. \u201cConsequently\u201d tells you a result is next.',[6,9.49],[11,11.46],[12,12.52]],
      ['Pause after \u201cNevertheless.\u201d Read the two upgrades as one list.',[1,15.98],[3,17.18],[12,20.83]],
      ['Pause after \u201cthat.\u201d Group the two kinds of learners together.',[3,24.88],[6,26.26],[12,29.08]]
    ],
    read25:[
      ['Pause before \u201cafter.\u201d It tells you what changed.',[5,2.81],[8,4.13],[11,5.77]],
      ['Pause at both commas. Make \u201ctwenty-two percent\u201d clear.',[3,8.99],[6,10.48],[9,12.19]],
      ['Stress \u201cstill.\u201d It shows what did not change.',[4,16.91],[7,18.23],[12,20.86]],
      ['Read the two ideas as two parts. Pause before \u201cwhile.\u201d',[3,24.92],[6,26.80],[9,28.22]]
    ],
    read26:[
      ['Read \u201ca group of young people\u201d together. Pause before \u201cwho.\u201d',[4,1.66],[10,3.19],[14,4.03]],
      ['Group \u201ceasy to reach.\u201d Read the two ways to get there as a pair.',[7,7.72],[9,8.43]],
      ['Pause after \u201cNext.\u201d Read the two jobs as two groups.',[1,10.70],[6,12.15]],
      ['Read what they do. Then read why they do it.',[6,15.90]],
      ['This is a list. Pause a little at each comma.',[3,19.42],[6,21.01],[7,21.91],[9,22.94]],
      ['Pause after \u201cday.\u201d Make \u201ca big party\u201d sound happy.',[4,25.76],[10,27.90]]
    ],
    read27:[
      ['Pause after \u201copens.\u201d Then read what the owner does.',[5,2.28]],
      ['Stop at the comma. \u201cSo\u201d tells you a result is next.',[3,5.83],[6,7.59],[10,8.77]],
      ['Stop at the comma. Read \u201cits own place\u201d as one group.',[5,12.12],[8,13.31]],
      ['Pause after \u201clunch.\u201d Let \u201cvery fast\u201d move quickly.',[2,16.38],[7,17.96]],
      ['Pause before \u201cwhile.\u201d Two things happen at the same time.',[6,22.22]],
      ['Read \u201ccount the money\u201d and \u201cwrite down\u201d as two jobs.',[4,24.87],[7,25.82]]
    ],
    read28:[
      ['Let \u201cwhole\u201d stand out. Group \u201cat once\u201d together.',[3,1.39],[6,2.31]],
      ['This is a long sentence. Pause after \u201cforward\u201d and after \u201cball.\u201d',[6,6.11],[12,7.76]],
      ['Pause after \u201cball.\u201d Read \u201cspread their hands\u201d as one group.',[4,12.99],[8,14.08]],
      ['Read what they do. Pause before \u201cso\u201d and read why.',[6,17.33]],
      ['Pause before \u201cor.\u201d Then read the next thing they may do.',[5,21.09],[11,22.38]],
      ['Finish with a strong voice on \u201cbetter.\u201d',[5,26.90]]
    ],
    read29:[
      ['Let \u201cgoal\u201d stand out. It is the big idea.',[3,1.88]],
      ['Look for \u201cif\u201d two times. Each one starts a thing to check.',[4,4.59],[11,6.35]],
      ['Pause after \u201cNext.\u201d Pause again before \u201cwhile.\u201d',[1,9.48],[6,11.10]],
      ['Read the two problems as two groups. Pause before \u201cor.\u201d',[7,15.20]],
      ['Pause before \u201cso.\u201d It tells you why.',[5,19.55]],
      ['Pause at each comma. \u201cOnce\u201d means after the plan works.',[3,23.12],[4,23.74],[6,24.67]]
    ],
    read30:[
      ['Pause after \u201cweek.\u201d Read the jog part and the walk part as two groups.',[4,1.45],[11,3.98]],
      ['Let \u201clonger\u201d and \u201cless\u201d stand out. One goes up and one goes down.',[2,7.25],[8,9.36]],
      ['Read \u201ctraining with a friend\u201d as one group.',[4,12.89],[7,13.95]],
      ['Pause after \u201cmorning.\u201d The word \u201cthey\u201d means the runner.',[3,16.71],[9,18.53]],
      ['Read the two jobs as two groups. Keep \u201ccups of water\u201d together.',[5,22.85]],
      ['Let your voice cheer for \u201cevery runner.\u201d',[4,26.86]]
    ]
  };
  function buildAutoEchoSentence(task, index) {
    var sents = passageSentencesOf(task);
    if (!Number.isInteger(index) || index < 0 || index >= sents.length) return null;
    var text = sents[index], words = text.split(/\s+/).filter(Boolean);
    var spanObj = sentenceTimeSpan(task, index), span = Math.max(1.2, spanObj.end - spanObj.start);
    var groups = words.length <= 5
      ? [{ at: spanObj.start, text: words.join(' ') }]
      : [{ at: spanObj.start, text: words.slice(0, Math.ceil(words.length / 2)).join(' ') }, { at: Number((spanObj.start + span * 0.5).toFixed(2)), text: words.slice(Math.ceil(words.length / 2)).join(' ') }];
    return { text: text, tip: 'Read smoothly in phrases and pause softly at the punctuation.', groups: groups };
  }
  function echoSentence(id, index, customTask) {
    var task = (customTask && customTask.id === id) ? customTask : listeningTask(id);
    if (!task || task.kind !== 'read' || !Number.isInteger(index)) return null;
    var sents = passageSentencesOf(task);
    if (index < 0 || index >= sents.length) return null;
    if (!ECHO_LINES[id] || !ECHO_LINES[id][index]) return buildAutoEchoSentence(task, index);
    var text = sents[index], words = text.split(/\s+/);
    var cues = ECHO_LINES[id][index], marks = task.data.marks;
    var groups = [[0, marks[index]]].concat(cues.slice(1));
    return { text: text, tip: cues[0], groups: groups.map(function (g, i) {
      return { at: g[1], text: words.slice(g[0], groups[i + 1] ? groups[i + 1][0] : words.length).join(' ') };
    }) };
  }

  // The bank builder verifies these MP3s and frame headers. Cut within
  // silence and omit the file-level Info header. One 24 ms frame occupies
  // 144 bytes or 192 base64 characters. No extra audio pack or decoding
  // library is needed, even for a single-file offline lesson.
  function echoClip(id, index, uri) {
    var task=listeningTask(id), prefix='data:audio/mpeg;base64,';
    if (!task || task.kind!=='read' || !Number.isInteger(index) || index<0 ||
        index>=task.data.marks.length || typeof uri!=='string' || uri.indexOf(prefix)!==0) return '';
    var frames={read1:937,read2:1029,read3:1820}[id];
    var offset=id==='read2'?0:316, delay=offset ? 0.046 : 0;
    var base=prefix.length+offset;
    if (uri.length!==base+frames*192) return '';
    function frame(i) {
      return i===0?0:i===task.data.marks.length?frames:Math.round((task.data.marks[i]+delay)/.024);
    }
    return prefix+uri.slice(base+frame(index)*192,base+frame(index+1)*192);
  }

  function fillListeningOptions(doc, select, completedList, customPassage, customPassages) {
    var doneSet = Object.create(null);
    if (Array.isArray(completedList)) completedList.forEach(function (k) { if (typeof k === 'string') doneSet[k] = true; });
    var customTasks = buildCustomPassageTasks(customPassages, customPassage);
    LISTENING_GROUPS.forEach(function (g) {
      var section = htmlEl(doc, 'optgroup');
      section.label = g[1];
      LISTENING_TASKS.forEach(function (task) {
        if (task.kind !== g[0]) return;
        var label = doneSet['listen:' + task.id] ? ('\u2713 ' + task.title) : task.title;
        var option = htmlEl(doc, 'option', '', label);
        option.value = task.id; section.appendChild(option);
      });
      if (g[0] === 'read' && customTasks.length) {
        customTasks.forEach(function (ct) {
          var cLbl = doneSet['listen:' + ct.id] ? ('\u2713 ' + ct.title + ' (Custom)') : (ct.title + ' (Custom)');
          var cOpt = htmlEl(doc, 'option', '', cLbl);
          cOpt.value = ct.id; section.appendChild(cOpt);
        });
      }
      select.appendChild(section);
    });
  }

  function getWordSyllables(word) {
    var key = String(word || '').trim().toLowerCase();
    if (!key || PROTO_BLOCK[key]) return null;
    if (SYLLABLE_PARTS[key]) return SYLLABLE_PARTS[key].slice();
    return TRAIL_DIVISIONS[key] ? TRAIL_DIVISIONS[key].split(' ') : null;
  }

  function inspectRunScaffolds(runObj, win) {
    var r = runObj && typeof runObj === 'object' ? runObj : {};
    var items = Array.isArray(r.words) ? r.words : [];
    var bank = getVoiceBank(win);
    var voiceCount = 0, readBackCount = 0, pictureCount = 0, spellingCount = 0;
    var sentenceCount = 0, syllableCount = 0, vocabDefCount = 0, vocabFollowCount = 0, morphCount = 0;
    var mathFrameCount = 0, mathLineCount = 0, mathStrategyOnlyCount = 0;
    var trials = Object.create(null);
    (r.scenes || []).forEach(function (scene) {
      (scene.trials || []).forEach(function (trial) { trials[trial.word.toLowerCase()] = trial; });
    });
    var recorded = function (word) {
      return (bank && bank.words) ? !!(safeAudioUri(bank.words[word]) || (bank.wordPacks && bank.wordPacks[word])) : !!soundTiles(word).length;
    };
    items.forEach(function (it) {
      var w = String(typeof it === 'string' ? it : (it && it.word) || '').trim().toLowerCase();
      if (!w || PROTO_BLOCK[w]) return;
      var trial = trials[w] || {};
      if (r.subject === 'math') {
        if (trial.board || trial.fraction || trailFraction(w) || trailClock(w)) { pictureCount++; return; }
        var keys = factWords(w, 'solved');
        if (keys.length && keys.every(recorded)) voiceCount += 1;
        var mf = parseMathFact(w);
        if (mf) {
          if (isOpenLineFact(mf)) mathLineCount += 1;
          else if (supportsMathVisual(mf)) mathFrameCount += 1;
          else mathStrategyOnlyCount += 1;
        }
        if (supportsMathVisual(mf)) pictureCount += 1;
        return;
      }
      if (recorded(w) || safeAudioUri(trial.audioUri)) voiceCount += 1;
      if (TRAIL_LINES[w]) readBackCount += 1;
      if (trial.spellingOnly) spellingCount += 1;
      if (hasWordSentence(w)) sentenceCount += 1;
      if (getWordSyllables(w)) syllableCount += 1;
      if (trial.standardMeaning !== false && VOCAB_AUDIO_WORDS[w]) vocabDefCount += 1;
      if (trial.standardMeaning && vocabularyReading(w)) vocabFollowCount += 1;
      if (trial.standardMeaning !== false && MORPH_AUDIO_WORDS[w]) morphCount += 1;
    });
    return { totalWords: items.length, voiceCount: voiceCount, readBackCount: readBackCount, pictureCount: pictureCount, spellingCount: spellingCount, sentenceCount: sentenceCount, syllableCount: syllableCount, vocabDefCount: vocabDefCount, vocabFollowCount: vocabFollowCount, morphCount: morphCount, mathFrameCount: mathFrameCount, mathLineCount: mathLineCount, mathStrategyOnlyCount: mathStrategyOnlyCount };
  }

  var COTTAGE_ZONES = [
    { id: 'hearth', label: 'Hearth', room: 'cottage', x: 112, y: 214, w: 96, h: 66 },
    { id: 'window', label: 'Window Sill', room: 'cottage', x: 268, y: 94, w: 108, h: 48 },
    { id: 'rug', label: 'Floor Rug', room: 'cottage', x: 218, y: 268, w: 196, h: 44 },
    { id: 'bookshelf', label: 'Bookshelf', room: 'cottage', x: 438, y: 140, w: 98, h: 98 },
    { id: 'workbench', label: 'Workbench', room: 'cottage', x: 442, y: 230, w: 112, h: 54 },
    { id: 'wall', label: 'Wall Frame', room: 'cottage', x: 104, y: 94, w: 104, h: 74 }
  ];
  var PORCH_ZONES = [
    { id: 'porch-step', label: 'Porch Step', room: 'porch', x: 139, y: 192, w: 66, h: 60 },
    { id: 'planter', label: 'Garden Planter', room: 'porch', x: 143, y: 258, w: 126, h: 62 },
    { id: 'trellis', label: 'Garden Trellis', room: 'porch', x: 542, y: 125, w: 94, h: 122 },
    { id: 'bench', label: 'Porch Bench', room: 'porch', x: 404, y: 244, w: 128, h: 60 },
    { id: 'birdhouse', label: 'Birdhouse Post', room: 'porch', x: 46, y: 146, w: 88, h: 98 },
    { id: 'post', label: 'Fence Peak', room: 'porch', x: 483, y: 106, w: 64, h: 66 }
  ];
  var OBSERVATORY_ZONES = [
    { id: 'skylight', label: 'Skylight Arch', room: 'observatory', x: 240, y: 40, w: 160, h: 74 },
    { id: 'telescope', label: 'Star Perch', room: 'observatory', x: 76, y: 155, w: 126, h: 116 },
    { id: 'tool-rack', label: 'Wall Tool Rack', room: 'observatory', x: 454, y: 118, w: 116, h: 78 },
    { id: 'terrarium-shelf', label: 'Fern Shelf', room: 'observatory', x: 444, y: 214, w: 128, h: 68 },
    { id: 'drafting-table', label: 'Drafting Table', room: 'observatory', x: 226, y: 197, w: 174, h: 86 },
    { id: 'globe-stand', label: 'Globe Corner', room: 'observatory', x: 20, y: 251, w: 100, h: 74 }
  ];
  var ALL_ZONES = COTTAGE_ZONES.concat(PORCH_ZONES).concat(OBSERVATORY_ZONES);
  var ZONE_BY_ID = Object.create(null);
  ALL_ZONES.forEach(function (z) { ZONE_BY_ID[z.id] = z; });

  var CRAFT_ITEMS = [
    { id: 'brass-lamp', name: 'Brass Reading Lamp', room: 'cottage', zone: 'workbench', desc: 'A warm brass lamp that glows beside your notebook.', charm: 'lamp' },
    { id: 'herb-box', name: 'Window Herb Box', room: 'cottage', zone: 'window', desc: 'Mint and thyme tucked inside a painted cedar box.', charm: 'leaf' },
    { id: 'patchwork-rug', name: 'Patchwork Hearth Rug', room: 'cottage', zone: 'rug', desc: 'Woven scraps of sage, ochre, and harbor blue.', charm: 'quilt' },
    { id: 'story-shelf', name: 'Storybook Shelf', room: 'cottage', zone: 'bookshelf', desc: 'Tall oak shelves ready for field guides and tales.', charm: 'book' },
    { id: 'copper-kettle', name: 'Copper Tea Kettle', room: 'cottage', zone: 'hearth', desc: 'A bright kettle singing quietly on the stone hearth.', charm: 'kettle' },
    { id: 'star-map', name: 'Harbor Star Map', room: 'cottage', zone: 'wall', desc: 'A parchment chart of constellations over the bay.', charm: 'star' },
    { id: 'tea-set', name: 'Painted Tea Set', room: 'cottage', zone: 'workbench', desc: 'Two speckled stoneware mugs for afternoon reading.', charm: 'mug' },
    { id: 'wildflower-jar', name: 'Wildflower Jar', room: 'cottage', zone: 'window', desc: 'Pressed daisies gathered beside the stepping-stone brook.', charm: 'flower' },
    { id: 'porch-lantern', name: 'Harbor Porch Lantern', room: 'porch', zone: 'porch-step', desc: 'An iron lantern greeting travelers at the cottage steps.', charm: 'lamp' },
    { id: 'sunflower-box', name: 'Sunflower Planter', room: 'porch', zone: 'planter', desc: 'Tall bright sunflowers nodding beside the walkway.', charm: 'flower' },
    { id: 'bluebird-house', name: 'Bluebird Nest Box', room: 'porch', zone: 'birdhouse', desc: 'A cedar nest box painted soft harbor blue.', charm: 'animal' },
    { id: 'garden-bench', name: 'Cedar Reading Bench', room: 'porch', zone: 'bench', desc: 'A sunny porch bench made for quiet afternoon reading.', charm: 'book' },
    { id: 'ivy-trellis', name: 'Climbing Ivy Trellis', room: 'porch', zone: 'trellis', desc: 'Lattice cedar arching with green trailing vines.', charm: 'leaf' },
    { id: 'weathervane', name: 'Copper Fox Weathervane', room: 'porch', zone: 'post', desc: 'A spinning copper vane turning with every breeze.', charm: 'star' },
    { id: 'brass-telescope', name: 'Harbor Brass Telescope', room: 'observatory', zone: 'telescope', desc: 'A wooden tripod spyglass aimed across the evening bay.', charm: 'star' },
    { id: 'moss-terrarium', name: 'Glass Moss Terrarium', room: 'observatory', zone: 'terrarium-shelf', desc: 'A tiny woodland garden sealed inside clear blown glass.', charm: 'leaf' },
    { id: 'woodcarving-kit', name: 'Cedar Carving Rack', room: 'observatory', zone: 'tool-rack', desc: 'Hand planes, pencils, and rulers lined neatly on oak.', charm: 'book' },
    { id: 'harbor-globe', name: 'Painted Harbor Globe', room: 'observatory', zone: 'globe-stand', desc: 'A brass-ringed globe showing oceans, winds, and islands.', charm: 'travel' },
    { id: 'stained-skylight', name: 'Amber Glass Sun Catcher', room: 'observatory', zone: 'skylight', desc: 'Colored glass panes casting gentle honey stripes inside.', charm: 'lamp' },
    { id: 'drafting-compass', name: 'Navigator Chart Set', room: 'observatory', zone: 'drafting-table', desc: 'Rolled blueprints, brass compass, and ink bottles ready to draw.', charm: 'book' },
    { id: 'mill-clock', name: 'Millwheel Wall Clock', room: 'cottage', zone: 'wall', desc: 'A carved cedar clock whose tiny wooden wheel ticks softly like the creek mill.', charm: 'travel' },
    { id: 'honey-pot', name: 'Clover Honey Pot', room: 'cottage', zone: 'hearth', desc: 'A glazed stoneware pot brimming with golden wildflower honey from the hillside hives.', charm: 'food' },
    { id: 'bee-skep', name: 'Woven Meadow Bee Skep', room: 'porch', zone: 'planter', desc: 'A coiled straw hive nestled beside blooming clover so garden bees can rest.', charm: 'animal' },
    { id: 'bridge-bell', name: 'Timber Bridge Brass Bell', room: 'porch', zone: 'post', desc: 'A bright brass crossing bell hung on the porch peak to welcome neighbors home.', charm: 'travel' },
    { id: 'beacon-prism', name: 'Starlight Beacon Prism', room: 'observatory', zone: 'skylight', desc: 'A faceted coastal glass prism that scatters twilight sparkles across the loft.', charm: 'lamp' },
    { id: 'star-spyglass', name: 'Lighthouse Star Chart', room: 'observatory', zone: 'drafting-table', desc: 'A brass pocket spyglass resting on a coastal star chart inked with harbor beacons.', charm: 'star' }
  ];
  var ITEM_BY_ID = Object.create(null);
  CRAFT_ITEMS.forEach(function (it) { ITEM_BY_ID[it.id] = it; });

  var ITEM_INTERACTIONS = {
    'brass-lamp': { label: 'Pull brass chain', toggleGlow: true, chime: 'wood', onNote: 'Click! A soft golden halo warms the workbench.', offNote: 'Click! The lamp rests quietly — daylight fills the room.' },
    'herb-box': { label: 'Brush the herbs', note: 'Crisp mint and thyme scent drifts gently across the sill.' },
    'patchwork-rug': { label: 'Trace the quilt', note: 'Sage, ochre, and harbor blue stitches warm the floorboards.' },
    'story-shelf': { label: 'Flip a field guide', chime: 'wood', note: 'Pressed leaves and penciled trail notes peek between pages.' },
    'copper-kettle': { label: 'Listen to kettle', chime: 'kettle', note: 'Steam curls upward with a quiet, cozy kettle hum.' },
    'star-map': { label: 'Trace constellation', chime: 'sparkle', note: 'Seven brass pinpoints trace the harbor ferry’s evening route.' },
    'tea-set': { label: 'Clink stoneware mugs', chime: 'kettle', note: 'A soft ceramic clink echoes — ready for afternoon reading!' },
    'wildflower-jar': { label: 'Count pressed daisies', note: 'Three brook daisies gleam cleanly behind speckled glass.' },
    'porch-lantern': { label: 'Trim lantern wick', toggleGlow: true, chime: 'wood', onNote: 'The iron porch lantern glows warmly along the stone steps.', offNote: 'The porch lantern dims calmly under the bright sky.' },
    'sunflower-box': { label: 'Check morning blooms', note: 'Sunflowers turn gently toward the warmest corner of the yard.' },
    'bluebird-house': { label: 'Listen for birdsong', chime: 'bird', note: 'Two bright notes chirp softly from inside the cedar roof!' },
    'garden-bench': { label: 'Rest on the bench', chime: 'wood', note: 'Cedar boards creak softly — just right for watching the clouds.' },
    'ivy-trellis': { label: 'Check new leaves', note: 'Fresh green shoots curl one rung higher up the lattice.' },
    'weathervane': { label: 'Spin the vane', note: 'The copper fox pivots gently to greet the harbor breeze.' },
    'brass-telescope': { label: 'Look through spyglass', chime: 'sparkle', note: 'Far across the bay, the little ferry lantern blinks twice!' },
    'moss-terrarium': { label: 'Mist the ferns', note: 'Tiny dew drops sparkle inside the warm blown-glass dome.' },
    'woodcarving-kit': { label: 'Check cedar tools', chime: 'wood', note: 'Curled wood shavings smell faintly of pine and pencils.' },
    'harbor-globe': { label: 'Spin the globe', chime: 'wood', note: 'Painted oceans blur into calm blue as the brass ring glides.' },
    'stained-skylight': { label: 'Shift honey light', toggleGlow: true, chime: 'sparkle', onNote: 'Amber and harbor-blue stripes wash softly over the loft.', offNote: 'The skylight settles into gentle, neutral daylight.' },
    'drafting-compass': { label: 'Unroll a blueprint', chime: 'wood', note: 'Neat ink corners sketch out a brand-new cozy room idea!' },
    'mill-clock': { label: 'Listen to the millwheel', chime: 'bell', note: 'Tick-tock! The tiny cedar paddles turn with a calm creekside rhythm.' },
    'honey-pot': { label: 'Lift the wooden lid', note: 'Sweet clover and warm sunshine fill the hearth with a cozy scent.' },
    'bee-skep': { label: 'Watch the meadow bees', chime: 'bird', note: 'Two fuzzy bees loop gently over the clover and hum a soft tune.' },
    'bridge-bell': { label: 'Ring the crossing bell', chime: 'bell', note: 'Ding-dong! A clear brass chime echoes down the garden walkway.' },
    'beacon-prism': { label: 'Turn the starlight prism', toggleGlow: true, chime: 'sparkle', onNote: 'Soft silver and golden starlight beams dance across the observatory rafters.', offNote: 'The coastal prism rests quietly in gentle, calm daylight.' },
    'star-spyglass': { label: 'Trace the coastal stars', chime: 'sparkle', note: 'The brass spyglass lines up cleanly with the Starlight Lighthouse beam.' }
  };

  var PIP_OPENINGS = [
    'Morning! Shall we walk the trail and bring back supplies?',
    'A calm breeze is blowing toward the harbor. Ready for today\'s errand?',
    'I packed our satchel and lantern. Let\'s gather timber for the cottage!',
    'The village signpost needs fresh words. Coming with me?'
  ];

  var CHARM_CATEGORIES = [
    { id: 'animal', words: ['cat', 'dog', 'pig', 'hen', 'fox', 'bug', 'frog', 'fish', 'duck', 'bird', 'crab', 'bat', 'ram', 'cub', 'predator', 'rabbit', 'hog', 'rat', 'pup', 'moth', 'chum', 'bear', 'bee', 'bees', 'birds', 'butterfly', 'cats', 'cow', 'deer', 'dogs', 'ducks', 'goat', 'lamb', 'octopus', 'owl', 'pug', 'seal', 'sheep', 'snail', 'stag', 'wren', 'zoo'] },
    { id: 'nature', words: ['sun', 'tree', 'leaf', 'rain', 'wind', 'hill', 'lake', 'pond', 'star', 'moon', 'rock', 'mud', 'moss', 'sand', 'habitat', 'weather', 'evaporate', 'river', 'garden', 'sunset', 'fog', 'plum', 'cloud', 'farm', 'fern', 'flower', 'ice', 'log', 'nest', 'night', 'park', 'pool', 'rainbow', 'raindrop', 'sea', 'seed', 'snow', 'snowball', 'snowflake', 'snowman', 'soil', 'storm', 'sunlight', 'sunrise'] },
    { id: 'food', words: ['cup', 'mug', 'jam', 'pie', 'bun', 'nut', 'ham', 'fig', 'egg', 'oat', 'corn', 'milk', 'cake', 'liquid', 'picnic', 'chip', 'dish', 'pot', 'pan', 'bake', 'make', 'napkin', 'ate', 'bowl', 'bread', 'cook', 'cups', 'dishes', 'flour', 'meat', 'peach'] },
    { id: 'travel', words: ['ship', 'boat', 'bus', 'van', 'map', 'path', 'road', 'cart', 'dock', 'sail', 'flag', 'tent', 'lamp', 'bell', 'gravity', 'lantern', 'cabin', 'trip', 'stop', 'step', 'spot', 'track', 'ticket', 'helmet', 'chug', 'whiz', 'boot', 'boots', 'bridge', 'cab', 'city', 'coat', 'coin', 'deck', 'float', 'gate', 'kite', 'raincoat', 'train'] },
    { id: 'home', words: ['bed', 'hat', 'box', 'bag', 'pen', 'pin', 'rug', 'mat', 'cap', 'tag', 'top', 'shop', 'hut', 'shed', 'magnet', 'solid', 'basket', 'cape', 'tape', 'rope', 'bone', 'cone', 'shell', 'bath', 'velvet', 'silver', 'pocket', 'market', 'kit', 'tin', 'bin', 'cot', 'mop', 'shut', 'chat', 'chop', 'badge', 'bells', 'book', 'books', 'boxes', 'club', 'drum', 'game', 'gem', 'house', 'net', 'quilt', 'sheet', 'stitch', 'tack', 'toy', 'watches', 'wrap'] }
  ];

  function badgeSubjectCount(st) {
    var seen = Object.create(null);
    ((st && st.lifetimeSubjects) || []).forEach(function (s) { if (s === 'phonics' || s === 'vocab' || s === 'math') seen[s] = true; });
    ((st && st.log) || []).forEach(function (e) { if (e && (e.subject === 'phonics' || e.subject === 'vocab' || e.subject === 'math')) seen[e.subject] = true; });
    return Object.keys(seen).length;
  }

  function badgeMaxVisitorEp(st) {
    var best = 1;
    VILLAGE_VISITORS.forEach(function (v) { var ep = getVisitorEpisode(v.id, st).episode; if (ep > best) best = ep; });
    return best;
  }

  var COMPLETED_STORY_RE = /^(?:listen:(?:read(?:[1-9]|[1-3]\d|4[0-5])|custom-read(?:-[2-5])?|sentence(?:1[0-5]|[1-9])|math(?:1[0-8]|[1-9]))|sound:[a-z0-9_-]{1,24}|book:(?:oren|mina|bram|tessa|linden|cora))$/;
  var MAX_COMPLETED_STORIES = ALL_READ_IDS.length + MAX_CUSTOM_PASSAGES + ALL_MATH_IDS.length + ALL_SENTENCE_IDS.length + 14;

  function countCompletedByPrefix(st, prefix) {
    var list = (st && Array.isArray(st.completedStories)) ? st.completedStories : [];
    var n = 0;
    list.forEach(function (k) { if (typeof k === 'string' && k.indexOf(prefix) === 0) n++; });
    return n;
  }

  function countVisitedStops(st) {
    var v = (st && st.visitedStops && typeof st.visitedStops === 'object') ? st.visitedStops : null;
    if (!v) return 0;
    var count = 0;
    Object.keys(v).forEach(function (k) {
      if (SCENE_ARCHETYPES.indexOf(k) >= 0 && Number(v[k]) > 0) count += 1;
    });
    return count;
  }

  function countUniqueVisitors(st) {
    var logs = (st && Array.isArray(st.log)) ? st.log : [];
    var life = (st && Array.isArray(st.lifetimeVisitors)) ? st.lifetimeVisitors : [];
    var seen = Object.create(null);
    var count = 0;
    function addVid(raw) {
      var vid = typeof raw === 'string' ? raw.trim() : '';
      if (vid && !PROTO_BLOCK[vid] && !seen[vid]) { seen[vid] = true; count += 1; }
    }
    life.forEach(addVid);
    logs.forEach(function (entry) { if (entry) addVid(entry.visitorId); });
    if (st && st.neighbors && typeof st.neighbors === 'object') {
      Object.keys(st.neighbors).forEach(function (vid) {
        if (st.neighbors[vid] && (Number(st.neighbors[vid].visits) > 0 || (Array.isArray(st.neighbors[vid].stories) && st.neighbors[vid].stories.length))) addVid(vid);
      });
    }
    return count;
  }

  var STORY_BADGES = [
    { id: 'first-hearth', label: 'First Hearth', desc: 'Place 1 cottage piece', test: function (st, total) { return total >= 1; }, progress: function (st, total) { return Math.min(1, total) + ' / 1 piece placed'; } },
    { id: 'porch-builder', label: 'Porch Builder', desc: 'Unlock the Front Porch', test: function (st) { return isPorchUnlocked(st); }, progress: function (st) { return Math.min(3, countPlacedInRoom(st.placed, 'cottage')) + ' / 3 indoor pieces'; } },
    { id: 'star-gazer', label: 'Star Gazer', desc: 'Unlock the Attic Observatory', test: function (st) { return isObservatoryUnlocked(st); }, progress: function (st, total) { return Math.min(6, total) + ' / 6 pieces placed'; } },
    { id: 'story-keeper', label: 'Story Keeper', desc: 'Complete 3 trail errands', test: function (st) { return (st.log || []).length >= 3; }, progress: function (st) { return Math.min(3, (st.log || []).length) + ' / 3 errands'; } },
    { id: 'village-friend', label: 'Village Friend', desc: 'Complete 6 trail errands', test: function (st) { return (st.log || []).length >= 6; }, progress: function (st) { return Math.min(6, (st.log || []).length) + ' / 6 errands'; } },
    { id: 'best-neighbor', label: 'Best Neighbor', desc: 'Reach Episode 3 with a village neighbor', test: function (st) { return badgeMaxVisitorEp(st) >= 3; }, progress: function (st) { return 'Episode ' + badgeMaxVisitorEp(st) + ' / 3'; } },
    { id: 'subject-explorer', label: 'Subject Explorer', desc: 'Complete errands in 2 or more subjects', test: function (st) { return badgeSubjectCount(st) >= 2; }, progress: function (st) { return Math.min(2, badgeSubjectCount(st)) + ' / 2 subjects'; } },
    { id: 'listening-explorer', label: 'Listening Explorer', desc: 'Finish a Listening Library activity', test: function (st) { return countCompletedByPrefix(st, 'listen:') >= 1; }, progress: function (st) { return Math.min(1, countCompletedByPrefix(st, 'listen:')) + ' / 1 listening activity'; } },
    { id: 'storybook-finisher', label: 'Storybook Finisher', desc: 'Finish a Trail Storybook or Sound Story', test: function (st) { return (countCompletedByPrefix(st, 'book:') + countCompletedByPrefix(st, 'sound:')) >= 1; }, progress: function (st) { return Math.min(1, countCompletedByPrefix(st, 'book:') + countCompletedByPrefix(st, 'sound:')) + ' / 1 story finished'; } },
    { id: 'master-wordwright', label: 'Master Wordwright', desc: 'Craft 10 keepsake pieces', test: function (st) { return (st.unlockedIds || []).length >= 10; }, progress: function (st) { return Math.min(10, (st.unlockedIds || []).length) + ' / 10 crafted'; } },
    { id: 'trailblazer', label: 'Trailblazer', desc: 'Walk 3 different valley pathways', test: function (st) { return ((st && Array.isArray(st.completedRoutes)) ? st.completedRoutes.length : 0) >= 3; }, progress: function (st) { var n = (st && Array.isArray(st.completedRoutes)) ? st.completedRoutes.length : 0; return Math.min(3, n) + ' / 3 pathways walked'; } },
    { id: 'valley-cartographer', label: 'Valley Cartographer', desc: 'Explore 5 or more valley landmarks', test: function (st) { return countVisitedStops(st) >= 5; }, progress: function (st) { return Math.min(5, countVisitedStops(st)) + ' / 5 landmarks explored'; } },
    { id: 'starlight-keeper', label: 'Starlight Keeper', desc: 'Reach Starlight Lighthouse', test: function (st) { return !!(st && st.visitedStops && Number(st.visitedStops.lighthouse) >= 1); }, progress: function (st) { var n = (st && st.visitedStops && Number(st.visitedStops.lighthouse) >= 1) ? 1 : 0; return n + ' / 1 lighthouse visit'; } },
    { id: 'grand-explorer', label: 'Grand Explorer', desc: 'Explore all 8 valley landmarks', test: function (st) { return countVisitedStops(st) >= 8; }, progress: function (st) { return Math.min(8, countVisitedStops(st)) + ' / 8 landmarks explored'; } },
    { id: 'master-cartographer', label: 'Master Cartographer', desc: 'Walk 9 or more valley pathways', test: function (st) { return ((st && Array.isArray(st.completedRoutes)) ? st.completedRoutes.length : 0) >= 9; }, progress: function (st) { var n = (st && Array.isArray(st.completedRoutes)) ? st.completedRoutes.length : 0; return Math.min(9, n) + ' / 9 pathways walked'; } },
    { id: 'full-valley-circle', label: 'Full Valley Circle', desc: 'Complete errands with 4 or more village neighbors', test: function (st) { return countUniqueVisitors(st) >= 4; }, progress: function (st) { return Math.min(4, countUniqueVisitors(st)) + ' / 4 neighbors helped'; } },
    { id: 'smooth-reader', label: 'Smooth Reader', desc: 'Earn 3 or more Smooth Reading Stars', test: function (st) { return countSmoothStars(st && st.smoothStars).total >= 3; }, progress: function (st) { return Math.min(3, countSmoothStars(st && st.smoothStars).total) + ' / 3 smooth stars'; } },
    { id: 'fluent-voyager', label: 'Fluent Voyager', desc: 'Finish a passage in Early, Growing, and Fluent bands', test: function (st) {
      var list = (st && Array.isArray(st.completedStories)) ? st.completedStories : [];
      var hasE = EARLY_READ_IDS.some(function (id) { return list.indexOf('listen:' + id) >= 0; });
      var hasG = GROWING_READ_IDS.some(function (id) { return list.indexOf('listen:' + id) >= 0; });
      var hasF = FLUENT_READ_IDS.some(function (id) { return list.indexOf('listen:' + id) >= 0; });
      return hasE && hasG && hasF;
    }, progress: function (st) {
      var list = (st && Array.isArray(st.completedStories)) ? st.completedStories : [];
      var n = (EARLY_READ_IDS.some(function (id) { return list.indexOf('listen:' + id) >= 0; }) ? 1 : 0)
        + (GROWING_READ_IDS.some(function (id) { return list.indexOf('listen:' + id) >= 0; }) ? 1 : 0)
        + (FLUENT_READ_IDS.some(function (id) { return list.indexOf('listen:' + id) >= 0; }) ? 1 : 0);
      return n + ' / 3 reading bands';
    } },
    { id: 'library-explorer', label: 'Library Explorer', desc: 'Finish a Read-Together, Math Story, and Sentence task', test: function (st) {
      var list = (st && Array.isArray(st.completedStories)) ? st.completedStories : [];
      var hasR = list.some(function (k) { return /^listen:(?:read[1-9]|custom-read)/.test(k); });
      var hasM = list.some(function (k) { return /^listen:math/.test(k); });
      var hasS = list.some(function (k) { return /^listen:sentence/.test(k); });
      return hasR && hasM && hasS;
    }, progress: function (st) {
      var list = (st && Array.isArray(st.completedStories)) ? st.completedStories : [];
      var n = (list.some(function (k) { return /^listen:(?:read[1-9]|custom-read)/.test(k); }) ? 1 : 0)
        + (list.some(function (k) { return /^listen:math/.test(k); }) ? 1 : 0)
        + (list.some(function (k) { return /^listen:sentence/.test(k); }) ? 1 : 0);
      return n + ' / 3 library wings';
    } },
    { id: 'constellation-keeper', label: 'Constellation Keeper', desc: 'Light up 6 constellations in the Observatory Stargazer', test: function (st) { return ((st && Array.isArray(st.completedRoutes)) ? st.completedRoutes.length : 0) >= 6; }, progress: function (st) { var n = (st && Array.isArray(st.completedRoutes)) ? st.completedRoutes.length : 0; return Math.min(6, n) + ' / 6 constellations'; } },
    { id: 'word-collector', label: 'Word Collector', desc: 'Master 10 words or math facts across your trails', test: function (st) { return collectMasteredWords(st).length >= 10; }, progress: function (st) { return Math.min(10, collectMasteredWords(st).length) + ' / 10 mastered'; } },
    { id: 'crossover-friend', label: 'Crossover Friend', desc: 'Earn 3 Village Friendship Stamps', test: function (st) {
      return ((st && Array.isArray(st.crossovers)) ? st.crossovers.length : 0) >= 3;
    }, progress: function (st) {
      var n = (st && Array.isArray(st.crossovers)) ? st.crossovers.length : 0;
      return Math.min(3, n) + ' / 3 friendship stamps';
    } },
    { id: 'four-season-explorer', label: 'Season Wanderer', desc: 'Visit the cottage in 2 or more seasons', test: function (st) {
      return ((st && Array.isArray(st.seasonsSeen)) ? st.seasonsSeen.length : 0) >= 2;
    }, progress: function (st) {
      var n = (st && Array.isArray(st.seasonsSeen)) ? st.seasonsSeen.length : 0;
      return Math.min(2, n) + ' / 2 seasons visited';
    } },
    { id: 'trail-chronicler', label: 'Trail Chronicler', desc: 'Create and save a Postcard from the Trail', test: function (st) {
      return ((st && Array.isArray(st.postcards)) ? st.postcards.length : 0) >= 1;
    }, progress: function (st) {
      var n = (st && Array.isArray(st.postcards)) ? st.postcards.length : 0;
      return Math.min(1, n) + ' / 1 trail postcard';
    } },
    { id: 'word-architect', label: 'Word Architect', desc: 'Build 3 or more words at the Word-Part Bench', test: function (st) {
      return ((st && Array.isArray(st.morphBuilt)) ? st.morphBuilt.length : 0) >= 3;
    }, progress: function (st) {
      var n = (st && Array.isArray(st.morphBuilt)) ? st.morphBuilt.length : 0;
      return Math.min(3, n) + ' / 3 word parts built';
    } },
    { id: 'lantern-festival-host', label: 'Lantern Festival Host', desc: 'Light the Valley Lantern Festival with all 5 neighbors', test: function (st) {
      return !!(st && st.festivalVisited);
    }, progress: function (st) {
      return (st && st.festivalVisited ? '1 / 1 festival celebrated' : (Math.min(3, ((st && Array.isArray(st.crossovers)) ? st.crossovers.length : 0)) + ' / 3 stamps to unlock'));
    } }
  ];

  var VALID_BADGE_IDS = Object.create(null);
  STORY_BADGES.forEach(function (b) { VALID_BADGE_IDS[b.id] = true; });

  function getEarnedStoryBadges(cottageState) {
    var st = normalizeCottageObj(cottageState);
    var total = countAllPlaced(st.placed);
    var kept = Object.create(null);
    (st.earnedBadgeIds || []).forEach(function (id) { if (VALID_BADGE_IDS[id]) kept[id] = true; });
    return STORY_BADGES.filter(function (b) { return kept[b.id] || b.test(st, total); }).map(function (b) {
      return { id: b.id, label: b.label, desc: b.desc };
    });
  }

  function getNextBadgeMilestones(cottageState, limit) {
    var st = normalizeCottageObj(cottageState);
    var totalPlaced = countAllPlaced(st.placed);
    var kept = Object.create(null);
    (st.earnedBadgeIds || []).forEach(function (id) { if (VALID_BADGE_IDS[id]) kept[id] = true; });
    var maxItems = (typeof limit === 'number' && isFinite(limit)) ? Math.max(0, Math.floor(limit)) : 2;
    var earnedCount = 0;
    var unearned = [];
    STORY_BADGES.forEach(function (b, idx) {
      var isEarned = !!(kept[b.id] || b.test(st, totalPlaced));
      if (isEarned) {
        earnedCount += 1;
        return;
      }
      var progText = typeof b.progress === 'function' ? String(b.progress(st, totalPlaced) || '') : '';
      var m = progText.match(/(\d+)\s*\/\s*(\d+)/);
      var done = m ? Math.max(0, Number(m[1]) || 0) : 0;
      var total = m ? Math.max(1, Number(m[2]) || 1) : 1;
      if (done > total) done = total;
      var ratio = done / total;
      var pct = Math.round(ratio * 100);
      unearned.push({
        id: b.id,
        label: b.label,
        desc: b.desc,
        done: done,
        total: total,
        pct: pct,
        _ratio: ratio,
        _idx: idx
      });
    });
    unearned.sort(function (a, b) {
      if (b._ratio !== a._ratio) return b._ratio - a._ratio;
      return a._idx - b._idx;
    });
    var next = unearned.slice(0, maxItems).map(function (item) {
      return {
        id: item.id,
        label: item.label,
        desc: item.desc,
        done: item.done,
        total: item.total,
        pct: item.pct
      };
    });
    return {
      earnedCount: earnedCount,
      totalCount: STORY_BADGES.length,
      next: next
    };
  }

  function buildErrandStoryRecap(summary, runObj, cottageState) {
    var sum = summary && typeof summary === 'object' ? summary : null;
    if (!sum || !runObj) return '';
    var st = normalizeCottageObj(cottageState);
    var comp = COMPANION_BY_ID[st.companion] || COMPANIONS[0];
    var compName = comp.name.split(' ')[0];
    var visitorId = (runObj.visitor && runObj.visitor.id) || '';
    var visitorName = runObj.visitor && runObj.visitor.name ? runObj.visitor.name : 'a village neighbor';
    var ep = runObj.episodeInfo || (visitorId ? getVisitorEpisode(visitorId, st) : null);
    var epTag = (ep && ep.episode > 1) ? (' (Episode ' + ep.episode + ': ' + ep.title + ')') : '';
    var stopNames = (Array.isArray(runObj.route) ? runObj.route : []).map(function (id) { return SCENE_SHORT_LABELS[id] || id; });
    var world = trailWorld(runObj.adventure && runObj.adventure.world);
    if (world) { stopNames = world.jobs; visitorName = world.guide; epTag = ''; }
    var routePhrase = stopNames.length >= 3 ? (stopNames[0] + ', ' + stopNames[1] + ', and ' + stopNames[2]) : stopNames.join(' and ');
    var rewardName = runObj.reward && runObj.reward.name ? runObj.reward.name : 'a keepsake piece';
    var line1 = 'You and ' + compName + ' helped ' + visitorName + epTag + ' at ' + routePhrase + ' and earned the ' + rewardName + '.';
    var line2 = 'You solved ' + sum.firstTryCount + ' of ' + sum.totalCount + ' on the first try.';
    // A correct first response can follow a model. Count it once and
    // distinguish it from an independent first response in the same recap.
    if (sum.firstTryCount > 0 && Number.isInteger(sum.independentCount) &&
        sum.independentCount >= 0 && sum.independentCount <= sum.firstTryCount) {
      var withHelp = sum.firstTryCount - sum.independentCount;
      if (!withHelp) line2 = line2.slice(0,-1) + ', all on your own.';
      else if (!sum.independentCount) line2 += ' You used a hint or example for each of those.';
      else line2 += ' You got ' + sum.independentCount + ' on your own and ' + withHelp + ' with a hint or example.';
    }
    var review = sum.reviewWords || sum.missedWords || [];
    return line1 + ' ' + line2 + (review.length ? ' Next time, practice ' + review.join(', ') + '.' : '');
  }

  function dispatchFocusPart(word, villageId) {
    var low = String(word || '').trim().toLowerCase();
    if (!low || !/^[a-z'-]+$/.test(low)) return { part: '', index: -1 };
    if (villageId && VILLAGE_STUDIES[villageId] && VILLAGE_STUDIES[villageId].phonics) {
      var vParts = VILLAGE_STUDIES[villageId].phonics.parts || [];
      for (var vi = 0; vi < vParts.length; vi++) {
        var idxV = low.indexOf(vParts[vi]);
        if (idxV >= 0) return { part: vParts[vi], index: idxV };
      }
    }
    var pat = detectPhonicsPattern(low);
    if (pat) {
      if (pat === 'Silent-e (VCe)' && low.length >= 3) return { part: low.slice(-3), index: low.length - 3 };
      var mTok = /(?:eigh|igh|tch|dge|sh|ch|th|wh|ph|ck|qu|ai|ay|ee|ea|oa|oo|oi|oy|ou|ow|ar|er|ir|or|ur|kn|wr|mb|ff|ll|ss|zz)$/i.exec(pat.replace(/\s*\([^)]*\)\s*$/, ''));
      if (mTok) {
        var tok = mTok[0].toLowerCase();
        var idxP = low.indexOf(tok);
        if (idxP >= 0) return { part: tok, index: idxP };
      }
    }
    var tiles = soundTiles(low);
    if (Array.isArray(tiles) && tiles.length) {
      var multi = tiles.find(function (t) { return t && t.text && t.text.length >= 2; });
      if (multi) {
        var idxM = low.indexOf(multi.text);
        if (idxM >= 0) return { part: multi.text, index: idxM };
      }
    }
    return { part: low, index: 0 };
  }

  function buildFieldDispatch(runObj) {
    if (!runObj || runObj.subject === 'math') return null;
    var subject = runObj.subject === 'vocab' ? 'vocab' : 'phonics';
    var rawWords = Array.isArray(runObj.words) ? runObj.words : [];
    if (!rawWords.length) return null;
    var allTrials = Array.isArray(runObj.scenes)
      ? runObj.scenes.reduce(function (acc, sc) { return acc.concat(Array.isArray(sc && sc.trials) ? sc.trials : []); }, [])
      : [];
    var seenWords = Object.create(null);
    var seenLines = Object.create(null);
    var lines = [];
    var addLine = function (wordStr, sentenceText) {
      var cleanSent = cleanStr(sentenceText, 220);
      if (!cleanSent || seenLines[cleanSent.toLowerCase()] || lines.length >= 4) return false;
      seenLines[cleanSent.toLowerCase()] = true;
      var foc = subject === 'phonics' ? dispatchFocusPart(wordStr, runObj.villageStudy) : { part: '', index: -1 };
      lines.push({ word: wordStr, text: cleanSent, focusPart: foc.part, focusIndex: foc.index });
      return true;
    };
    rawWords.forEach(function (w) {
      if (lines.length >= 4) return;
      var wStr = cleanStr(w, 32);
      var low = wStr.toLowerCase();
      if (!low || seenWords[low]) return;
      seenWords[low] = true;
      if (subject === 'vocab') {
        var tr = allTrials.find(function (t) { return t && String(t.word || '').toLowerCase() === low && t.vocabBlank && String(t.vocabBlank).indexOf('___') >= 0 && !t.meaningOnly; });
        var blankSrc = (tr && tr.vocabBlank) || (VOCAB_BY_WORD[low] && VOCAB_BY_WORD[low].blank) || '';
        if (blankSrc && String(blankSrc).indexOf('___') >= 0) {
          var filled = String(blankSrc).replace(/___+/g, wStr);
          filled = filled.charAt(0).toUpperCase() + filled.slice(1);
          addLine(wStr, filled);
          return;
        }
        if (TRAIL_LINES && TRAIL_LINES[low]) {
          addLine(wStr, TRAIL_LINES[low]);
          return;
        }
      } else {
        if (TRAIL_LINES && TRAIL_LINES[low]) {
          addLine(wStr, TRAIL_LINES[low]);
          return;
        }
        if (RECORDED_LINES && RECORDED_LINES[low]) {
          addLine(wStr, RECORDED_LINES[low]);
          return;
        }
      }
    });
    if (lines.length < 2) {
      rawWords.forEach(function (w) {
        if (lines.length >= 2) return;
        var wStr = cleanStr(w, 32);
        var low = wStr.toLowerCase();
        if (!low || lines.some(function (l) { return l.word.toLowerCase() === low; })) return;
        var vEntry = VOCAB_BY_WORD[low];
        if (subject === 'vocab' && vEntry && vEntry.def) {
          addLine(wStr, 'Our trail note uses ' + wStr + ' to mean ' + vEntry.def + '.');
        } else {
          addLine(wStr, 'We spotted the word ' + wStr + ' along our village trail.');
        }
      });
    }
    if (lines.length < 2) return null;
    return {
      title: 'Field Dispatch',
      subtitle: subject === 'vocab' ? 'Read your new words in connected trail notes.' : 'Read your practiced words smoothly in connected sentences.',
      subject: subject,
      words: lines.map(function (l) { return l.word; }),
      lines: lines,
      fullText: lines.map(function (l) { return l.text; }).join(' ')
    };
  }

  function hashSeed(raw) {
    var s = String(raw == null ? 'wordwright-1' : raw), h = 2166136261 >>> 0;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h >>> 0;
  }
  function mulberry32(seed) {
    var a = (seed >>> 0) || 1;
    function next() {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    next.fork = function () { return mulberry32(a); };
    return next;
  }
  function shuffle(arr, rng) {
    var out = arr.slice();
    for (var i = out.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)), tmp = out[i]; out[i] = out[j]; out[j] = tmp; }
    return out;
  }
  function cleanStr(val, maxLen) {
    var s = String(val == null ? '' : val).replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim();
    return maxLen ? s.slice(0, maxLen) : s;
  }
  function escHtml(val) {
    return String(val == null ? '' : val).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function serializeSvgNode(node) {
    if (!node) return '';
    if (node.nodeType === 3) return escHtml(node.nodeValue || '');
    if (node.nodeType !== 1) return '';
    var tag = String(node.tagName || '').replace(/[^a-zA-Z0-9:-]/g, '');
    if (!tag) return '';
    var attrs = '';
    if (node.attributes && node.attributes.length) {
      for (var i = 0; i < node.attributes.length; i++) {
        var at = node.attributes[i];
        if (!at || !at.name || /^on/i.test(at.name) || /^style$/i.test(at.name)) continue;
        attrs += ' ' + at.name + '="' + escHtml(at.value) + '"';
      }
    }
    var inner = '';
    if (node.childNodes && node.childNodes.length) {
      for (var j = 0; j < node.childNodes.length; j++) inner += serializeSvgNode(node.childNodes[j]);
    }
    return '<' + tag + attrs + '>' + inner + '</' + tag + '>';
  }
  function safeJsonParse(raw) {
    if (typeof raw !== 'string') return null;
    try { return JSON.parse(raw, function (k, v) { return PROTO_BLOCK[k] ? undefined : v; }); } catch (_) { return null; }
  }
  function safeImageUri(uri) { return (typeof uri === 'string' && /^data:image\/(?:png|jpe?g|webp|gif|svg\+xml);base64,[A-Za-z0-9+/=]+$/i.test(uri.trim())) ? uri.trim() : ''; }
  function safeAudioUri(uri) { return (typeof uri === 'string' && /^data:audio\/(?:wav|x-wav|wave|mpeg|mp3|ogg|webm|mp4|m4a)(?:;[a-z0-9.=+-]+)?;base64,[A-Za-z0-9+/=]+$/i.test(uri.trim())) ? uri.trim() : ''; }

  function playChime(win, kind) {
    try {
      var Ctx = win && (win.AudioContext || win.webkitAudioContext);
      if (typeof Ctx !== 'function') return false;
      var ctx = win.__stAudioCtx || new Ctx();
      win.__stAudioCtx = ctx;
      if (ctx.state === 'suspended' && typeof ctx.resume === 'function') ctx.resume().catch(function () {});
      var patterns = {
        step: [[392, 0.09], [523.25, 0.14]],
        wobble: [[220, 0.09]],
        signal: [[740, 0.43]], reply: [[349, 0.16], [349, 0.16]],
        bronze: [[329.63,.32],[392,.32],[493.88,.46]], brass: [[659.25,.83]],
        lowHigh: [[293.66,.46],[587.33,.58]], highLow: [[587.33,.46],[293.66,.58]], foghorn:[[174.61,.54],[174.61,.54]],
        place: [[329.63, 0.11], [392, 0.11], [523.25, 0.2]],
        complete: [[392, 0.1], [440, 0.1], [523.25, 0.12], [659.25, 0.22]],
        bell: [[587.33, 0.22], [880, 0.34]],
        kettle: [[659.25, 0.08], [783.99, 0.15]],
        sparkle: [[523.25, 0.1], [659.25, 0.11], [783.99, 0.13], [1046.5, 0.24]],
        bird: [[880, 0.08], [1174.66, 0.13]],
        wood: [[293.66, 0.12], [369.99, 0.13], [440, 0.22]]
      };
      // A tap on Hear word can arrive during a reward melody. Keep the
      // scheduled notes separate from the music activities and scene effects.
      var tones = win.__stChimeTones || (win.__stChimeTones = []);
      var notes = patterns[kind] || patterns.step, now = ctx.currentTime || 0;
      var stepSpacing = kind === 'foghorn' ? .74 : kind === 'bronze' ? .36 : kind === 'lowHigh' || kind === 'highLow' ? .51 : kind === 'reply' ? 0.31 : kind === 'sparkle' ? 0.075 : (kind === 'bell' ? 0.11 : 0.09);
      var waveType = (/^(bronze|brass|lowHigh|highLow|foghorn)$/.test(kind) || kind === 'wobble' || kind === 'bell' || kind === 'bird' || kind === 'kettle') ? 'sine' : 'triangle';
      var peakGain = kind === 'wobble' ? 0.04 : ((kind === 'bell' || kind === 'kettle' || kind === 'sparkle' || kind === 'bird' || kind === 'wood') ? 0.055 : 0.07);
      notes.forEach(function (pair, i) {
        var osc = ctx.createOscillator(), gain = ctx.createGain();
        var at = now + i * stepSpacing;
        osc.type = waveType;
        osc.frequency.setValueAtTime(pair[0], at);
        gain.gain.setValueAtTime(0.0001, at);
        gain.gain.exponentialRampToValueAtTime(peakGain, at + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + pair[1]);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.onended = function () {
          var at = tones.indexOf(osc);
          if (at >= 0) tones.splice(at, 1);
        };
        osc.start(at); osc.stop(at + pair[1] + 0.03);
        tones.push(osc);
      });
      return true;
    } catch (_) { return false; }
  }

  // Short, locally synthesized scene sounds. Each scene owns a gain node
  // so going back, replaying, or starting the spoken line cuts the tail.
  function soundStoryMoment(win, id, still) {
    var bus, context, voices = [], stopped = false;
    function stop() {
      if (stopped) return;
      stopped = true;
      if (bus) bus.disconnect();
      voices.forEach(function (osc) { try { osc.stop(); } catch (_) {} });
    }
    try {
      var Ctx = win && (win.AudioContext || win.webkitAudioContext);
      if (typeof Ctx !== 'function') return stop;
      context = win.__stAudioCtx || new Ctx();
      win.__stAudioCtx = context;
      if (context.state === 'suspended') context.resume().catch(stop);
      bus = context.createGain();
      bus.gain.value = 0.65;
      bus.connect(context.destination);
      var start = context.currentTime + 0.012;
      // A short filtered breath, spray or footfall. No samples, external
      // files or persistent noise sources are needed for the pictures.
      function air(delay,frequency,width,volume,length,rise) {
        if (!context.createBufferSource || !context.createBuffer || !context.createBiquadFilter) return;
        var at=start+delay, noise=context.createBufferSource(), level=context.createGain();
        var filter=context.createBiquadFilter(),rate=context.sampleRate;
        var buffer=context.createBuffer(1,Math.ceil(length*rate),rate);
        var data=buffer.getChannelData(0), rand=mulberry32(Math.round(909*frequency+delay*169));
        for (var j=0;j<data.length;j++) data[j]=rand()*2-1;
        voices.push(noise);
        filter.type='bandpass'; filter.frequency.value=frequency; filter.Q.value=width;
        level.gain.setValueAtTime(.0001,at);
        level.gain.exponentialRampToValueAtTime(volume,at+rise);
        level.gain.exponentialRampToValueAtTime(.0001,at+length);
        noise.buffer=buffer; noise.connect(filter);filter.connect(level);level.connect(bus);
        noise.start(at);noise.stop(at+length);
      }
      function tone(delay, pitch, volume, duration, rise, end, hold) {
        var t = start + delay, osc = context.createOscillator(), level = context.createGain();
        voices.push(osc);
        osc.frequency.setValueAtTime(pitch,t);
        if (end) osc.frequency.exponentialRampToValueAtTime(end,t+duration);
        level.gain.setValueAtTime(0.0001,t);
        level.gain.exponentialRampToValueAtTime(volume,t+rise);
        if (hold) level.gain.exponentialRampToValueAtTime(volume*.84,t+hold);
        level.gain.exponentialRampToValueAtTime(0.0001,t+duration);
        osc.connect(level); level.connect(bus);
        osc.start(t); osc.stop(t+duration+0.01);
      }
      if (id === 'bram') {
        // Bell partials decay at different rates. Strike as the gear turns.
        [[392,0.09,1.66],[781,0.052,1.35],[935,0.026,0.92],[1174,0.017,0.8],[1595,0.02,0.72],[2110,0.011,0.38]].forEach(function (p) {
          tone(still ? 0 : 0.86,p[0],p[1],p[2],0.009);
        });
      } else if (id === 'mina') {
        [196,247].forEach(function (n) {
          tone(still ? 0 : 0.65,n,0.07,0.92,0.14,n*0.99);
          tone(still ? 0 : 0.65,n*2,0.028,0.74,0.14,n*1.98);
        });
      } else if (id === 'linden') {
        [330, 392, 494, 587].forEach(function (n, i) {
          tone((still ? 0 : 0.25) + i * 0.14, n, 0.042, 0.36, 0.04, n * 1.015);
        });
      } else if (id === 'cora') {
        [523, 659, 784, 1046].forEach(function (n, i) {
          tone((still ? 0 : 0.32) + i * 0.12, n, 0.046, 0.52, 0.03, n * 1.005);
        });
      } else if (id==='bell') {
        // Two little brass bell strikes as the clapper changes direction.
        [still?0:.23,still? .45:.68].forEach(function (d) {
          [[762,.071,.86],[1510,.031,.61],[1986,.017,.29],[2765,.012,.26]].forEach(function (p) {
            tone(d,p[0],p[1],p[2],.006);
          });
        });
      } else if (id==='ship') {
        [247,311].forEach(function (n) {
          tone(still?0:.39,n,.059,.97,.12,n*.99);
          tone(still?0:.39,n*2,.018,.77,.14);
        });
      } else if (id==='fish'||id==='cup'||id==='duck') {
        // Rising droplets. Different sizes give the splash a pitched tail.
        [363,665,531,886,1232,776].forEach(function (n,i) {
          tone((still?0:id==='fish'? .61:.09)+[0,.055,.13,.18,.205,.32][i],n,.033,.135,.011,n*2.15);
        });
      } else if (id==='seal'||id==='goat'||id==='sheep') {
        var hits=id==='seal'?[0,.33,.55,.71]:[0,.95,1.9];
        hits.forEach(function (hit,i) {
          tone(hit,i%2?349:261,.065,.26,.01,i%2?232:187);
          tone(hit,860,.022,.06,.004,360);
        });
      } else if (id==='net'||id==='map'||id==='pig'||id==='bat') {
        var climb=id==='pig'||id==='bat';
        (climb?[330,494,659,784]:id==='net'?[621,493,392,330]:[440,554,659]).forEach(function(n,i) {
          tone(i*(climb? .17:.13),n,.047,.32,.02,climb?n*1.07:n*.99);
        });
      } else if (id==='light'||id==='rug'||id==='cat'||id==='hen') {
        var notes=id==='light'?[523,784,1046]:id==='rug'?[262,330,392]:id==='hen'?[440,587,493,587]:[392,330,262];
        notes.forEach(function(n,i) {
          tone(i*.148,n,.054,.56,.026);tone(i*.148,n*2,.018,.27,.024);
        });
      } else if (id==='train') {
        // A short and a long whistle, with air and a softer upper partial.
        [0,.37].forEach(function (delay,i) {
          air(delay,1220,1,.072,i?1:.42,.115);
          [440,554,659].forEach(function (pitch,j) {
            tone(delay,pitch,.041-j*.009,i? .76:.31,.059,pitch*.96,i? .38:.135);
            tone(delay,pitch*2,.008,i? .6:.23,.07,pitch*1.96);
          });
        });
      } else if (id==='track'||id==='boots'||id==='ducks') {
        // Rail joints, boot heels and webbed feet have different attacks.
        var rail=id==='track', stomp=id==='boots', foot=rail?164:stomp?125:269;
        var times=rail?[.05,.14,.51,.6,.9,.99,1.23,1.32]:stomp?[0,.34,.68,1.02,1.36]:[0,.15,.34,.52,.68,.91];
        times.forEach(function (at,j) {
          var low=foot*(j%2?1.18:1);
          tone(at,low,rail? .062:.075,.19,.008,low*.66);
          air(at,rail?1730:stomp?710:948,rail?1.8:.91,rail? .16:.124,rail? .14:.1,.004);
          tone(at,rail?875:stomp?457:562,.029,rail? .095:.068,.006,low*1.2);
        });
      } else if (id==='cab') {
        [0,.24].forEach(function (at) {
          tone(at,783,.013,.26,.021,770,.11);
          tone(at,392,.051,.24,.019,383,.114);
          tone(at,493,.032,.25,.018,484);
        });
        tone(.37,97,.032,.87,.19,144);
      } else if (id==='sail'||id==='pond') {
        var splash=id==='pond', time=still?0:splash? .77:.69;
        if (splash) {
          tone(still? .08:.18,252,.043,.27,.023,696);
          tone(time,142,.079,.28,.009,81);
        } else tone(.12,214,.042,.76,.18,298);
        air(time,1280,.86,.099,splash? .51:1.25,.052);
        if (!splash) air(.10,528,.65,.113,.85,.20);
        [345,516,378,641,458,863,730,961].forEach(function (f,j) {
          tone(time+j*(splash? .034:.085),f,.044,.134,.008,f*1.57);
        });
      } else if (id==='nest') {
        [0,.26,.54].forEach(function (at,j) {
          tone(at,838+72*j,.044,.16,.024,1320+105*j,.066);
          tone(at,1676+144*j,.012,.14,.018,2200+173*j);
          tone(at+.096,1107+101*j,.031,.12,.016,888+79*j);
        });
      } else if (id==='bells') {
        [523,659,784].forEach(function (base,i) {
          var strike=(still?0:.13)+i*.24;
          [[1,.064,1.23],[1.986,.022,.83],[2.48,.014,.57],[3.12,.009,.41]].forEach(function (part) {
            tone(strike,base*part[0],part[1],part[2],.009);
          });
        });
      } else if (id==='pug'||id==='dogs'||id==='cub') {
        var pets=id==='dogs'?[342,288,402]:id==='pug'?[384,430]:[235,307];
        pets.forEach(function (f,j) {
          var at=j*.31;
          air(at,f*3,1.6,.119,.23,.043);
          tone(at,f*1.52,.027,.18,.038,f*1.12);
          tone(at,f*.75,.055,.17,.031,f*1.3);tone(at+.054,f*1.1,.047,.22,.023,f*.68);
          tone(at,f*1.8,.013,.11,.018,f*2.17);
        });
      } else if (id==='lamp'||id==='tent'||id==='snail'||id==='stag') {
        var notesByPage={lamp:[392,784,988,1174],tent:[262,349,523],snail:[392,440,494,587],stag:[392,330,294,262]};
        notesByPage[id].forEach(function (f,j) {
          var at=j*(id==='snail'? .29:.15);
          tone(at,f,.047,.54,.028);tone(at,f*2.01,.014,.31,.02);
          if (id==='tent') tone(at+.27,f*.63,.04,.25,.016);
        });
      } else if (id === 'oren') {
        [392,494,587,659,784].forEach(function (n,i) { tone(i*0.13,n,0.058,0.37,0.016); });
      } else {
        [0,0.46].forEach(function (delay) {
          for (var i=0;i<3;i++) tone((still ? 0 : 1.2)+delay+i*0.076,1640,0.017,0.092,0.024,2090);
        });
      }
    } catch (_) { stop(); }
    return stop;
  }

