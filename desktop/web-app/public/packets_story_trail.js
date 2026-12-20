// Wordwright's Cottage & Story Trail (packets_story_trail.js)
// Standalone, deterministic, zero-AI, zero-network cozy 90s storybook adventure engine
// for AlloFlow Packets (Practice mode only) and the AlloFlow App.
// Built strictly with DOM createElement / createElementNS and strict-CSP HTML exports.
function storyTrailModule(root) {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var STORE_KEY = 'alloflow-story-trail-cottage/1';
  var MAX_UNLOCKED = 40;
  var MAX_JOURNAL = 20;
  var MAX_IMPORT_BYTES = 2 * 1024 * 1024;
  var MAX_BACKUP_BYTES = 512 * 1024;
  var PROTO_BLOCK = { __proto__: 1, constructor: 1, prototype: 1 };
  var BAD_ONSET_RE = /^(?:mh|nh|dh|bh|fh|lh|rh|vh|zh|jh|kh)/i;
  var SCENE_ARCHETYPES = ['brook', 'train', 'crates', 'garden', 'lantern'];

  var DEFAULT_PHONICS_WORDS = ['ship', 'chip', 'chin', 'shin', 'shop', 'chop', 'chat', 'shut'];
  var DEFAULT_MATH_FACTS = ['6 + 4', '7 + 3', '8 + 2', '5 + 5', '9 + 3', '4 + 3', '8 + 4', '6 + 2'];
  var REAL_WORD_BANK = [
    'cat', 'hat', 'mat', 'sat', 'rat', 'bat', 'pat', 'map', 'tap', 'cap', 'nap', 'lap',
    'cup', 'pup', 'sun', 'run', 'bun', 'fun', 'bug', 'rug', 'hug', 'mug', 'dog', 'log', 'fog', 'hog',
    'pig', 'dig', 'wig', 'big', 'pin', 'tin', 'fin', 'win', 'bin', 'bit', 'hit', 'sit', 'kit', 'fit',
    'hop', 'top', 'pop', 'mop', 'hot', 'pot', 'cot', 'dot', 'bed', 'red', 'fed', 'pen', 'hen', 'ten', 'men',
    'ship', 'chip', 'shin', 'chin', 'shop', 'chop', 'shut', 'chat', 'shed', 'shell', 'shot', 'shun', 'chug', 'chum',
    'thin', 'this', 'that', 'them', 'then', 'with', 'path', 'bath', 'math', 'moth', 'fish', 'dish', 'wish', 'rush', 'push',
    'when', 'whip', 'whiz', 'cape', 'tape', 'kite', 'bite', 'hope', 'rope', 'cone', 'bone', 'cake', 'lake', 'make', 'bake',
    'plan', 'clap', 'flip', 'slip', 'stop', 'step', 'spot', 'spin', 'trip', 'trap', 'frog', 'flag', 'drum', 'plum',
    'basket', 'picnic', 'magnet', 'sunset', 'cabin', 'river', 'garden', 'lantern', 'market', 'rabbit', 'silver', 'velvet', 'pocket', 'ticket', 'helmet', 'napkin'
  ];

  var DEFAULT_VOCAB_ENTRIES = [
    { word: 'habitat', def: 'the natural home where a plant or animal lives', blank: 'A pond is a damp ___ for frogs and turtles.', group: 'place' },
    { word: 'predator', def: 'an animal that hunts other animals for food', blank: 'An owl is a quiet night ___ that hunts mice.', group: 'thing' },
    { word: 'evaporate', def: 'to change slowly from liquid water into gas', blank: 'Warm sun helps a shallow puddle ___ into the air.', group: 'action' },
    { word: 'gravity', def: 'the pull that draws objects down toward Earth', blank: 'A dropped apple falls to the grass because of ___.', group: 'process' },
    { word: 'magnet', def: 'an object that pulls iron and some other metals', blank: 'We tested paper clips using a small bar ___.', group: 'thing' },
    { word: 'solid', def: 'a state of matter that keeps its own firm shape', blank: 'An ice cube stays a hard ___ until it warms.', group: 'thing' },
    { word: 'liquid', def: 'a state of matter that flows to fit its cup', blank: 'Milk is a ___ that pours smoothly into a bowl.', group: 'thing' },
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
    { word: 'unhappy', parts: ['un-', 'happy'], def: 'not happy; feeling sad', blank: 'Maya felt ___ when the picnic rained out.', group: 'state' },
    { word: 'careful', parts: ['care', '-ful'], def: 'full of care; paying close attention', blank: 'Be ___ when carrying the glass jar.', group: 'state' },
    { word: 'hopeless', parts: ['hope', '-less'], def: 'without hope; feeling like it cannot work', blank: 'The puzzle looked ___ until we sorted the edges.', group: 'state' },
    { word: 'preview', parts: ['pre-', 'view'], def: 'to look at or see before the main part', blank: 'We will ___ the chapter headings before reading.', group: 'action' },
    { word: 'disagree', parts: ['dis-', 'agree'], def: 'to hold a different view; not agree', blank: 'Friends can ___ politely and share reasons.', group: 'action' },
    { word: 'invisible', parts: ['in-', 'vis', '-ible'], def: 'not able to be seen', blank: 'Air is ___, yet we can feel the wind move.', group: 'state' },
    { word: 'renewable', parts: ['re-', 'new', '-able'], def: 'able to be made new or replaced naturally', blank: 'Solar and wind power are ___ energy sources.', group: 'state' },
    { word: 'microscope', parts: ['micro', 'scope'], def: 'a tool used to look closely at tiny objects', blank: 'We viewed pond cells through the lab ___.', group: 'thing' }
  ];
  var MORPH_PARTS_BY_WORD = Object.create(null);
  var MORPH_AUDIO_WORDS = Object.create(null);
  MORPH_VOCAB_ENTRIES.forEach(function (e) { MORPH_PARTS_BY_WORD[e.word] = e.parts.slice(); MORPH_AUDIO_WORDS[e.word] = 1; });
  var VOCAB_BY_WORD = Object.create(null);
  DEFAULT_VOCAB_ENTRIES.concat(ACADEMIC_VOCAB_ENTRIES, MORPH_VOCAB_ENTRIES).forEach(function (e) { VOCAB_BY_WORD[e.word] = e; });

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
      'Take your time — the trail never hurries us.'
    ],
    bramble: [
      'From the rafters I spot three calm stops ahead.',
      'Listening closely makes tricky letters easy to spot.',
      'Our lantern glows brighter with every word we check.',
      'Steady eyes and calm breaths make great adventures.'
    ],
    clover: [
      'Hop whenever you are ready — the meadow waits for us!',
      'I tucked an extra ribbon inside our satchel.',
      'Orchard baskets look cheerful this morning.',
      'Small steps add up to a warm, handmade home.'
    ],
    barnaby: [
      'The harbor tide is gentle and ready for sorting.',
      'Let\'s float down the trail at our own cozy pace.',
      'A careful check saves us from soggy crates!',
      'I love seeing which piece we craft next.'
    ]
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
    es: { label: 'Español', dir: 'ltr', greet: '¡Buen día! ¿Listo para el paseo?', retry: 'Buen intento — revisemos las letras juntos.', praise: '¡Muy bien! Seguimos adelante.' },
    fr: { label: 'Français', dir: 'ltr', greet: 'Bonjour ! Prêt pour la promenade ?', retry: 'Bel essai — regardons les lettres ensemble.', praise: 'Bravo ! On continue.' },
    ar: { label: 'العربية', dir: 'rtl', greet: 'صباح الخير! هل أنت مستعد للرحلة؟', retry: 'محاولة جميلة — لننظر إلى الحروف معًا.', praise: 'عمل رائع! هيا نواصل.' },
    zh: { label: '中文', dir: 'ltr', greet: '早上好！准备好出发了吗？', retry: '再试一次 — 我们一起看看字母。', praise: '做得好！继续前进。' },
    vi: { label: 'Tiếng Việt', dir: 'ltr', greet: 'Chào buổi sáng! Sẵn sàng đi dạo chưa?', retry: 'Thử lại nhẹ nhàng — mình cùng xem chữ nhé.', praise: 'Làm tốt lắm! Tiếp tục nào.' },
    pt: { label: 'Português', dir: 'ltr', greet: 'Bom dia! Pronto para a trilha?', retry: 'Boa tentativa — vamos olhar as letras juntos.', praise: 'Muito bem! Vamos seguir.' },
    so: { label: 'Soomaali', dir: 'ltr', greet: 'Subax wanaagsan! Diyaar ma u tahay socdaalka?', retry: 'Isku day fiican — aan wada eegno xarfaha.', praise: 'Shaqo wanaagsan! Aan sii wadno.' },
    uk: { label: 'Українська', dir: 'ltr', greet: 'Доброго ранку! Готові до прогулянки?', retry: 'Гарна спроба — подивімося на літери разом.', praise: 'Чудова робота! Йдемо далі.' },
    hi: { label: 'हिन्दी', dir: 'ltr', greet: 'सुप्रभात! क्या आप यात्रा के लिए तैयार हैं?', retry: 'अच्छा प्रयास — आइए अक्षरों को साथ देखें।', praise: 'शाबाश! आगे बढ़ते हैं।' }
  };

  var WEATHER_MOODS = [
    { id: 'sunny-meadow', label: 'Sunny Meadow', skyTop: '#CFE8F3', skyBot: '#F7F1DC', hillFar: '#B8CFA4', hillNear: '#8FB37C', sunColor: '#F3CF7A', accent: '#3F6E54' },
    { id: 'golden-hour', label: 'Golden Hour', skyTop: '#EED3B3', skyBot: '#FBF0D9', hillFar: '#C8B08A', hillNear: '#9B9F70', sunColor: '#E99F54', accent: '#9B5630' },
    { id: 'misty-morning', label: 'Misty Morning', skyTop: '#D4DFE3', skyBot: '#EEF3F0', hillFar: '#AABCB7', hillNear: '#7E9990', sunColor: '#F3E5BE', accent: '#3E5F63' },
    { id: 'autumn-breeze', label: 'Autumn Breeze', skyTop: '#E4D8C7', skyBot: '#F8ECDA', hillFar: '#C79B74', hillNear: '#8E885F', sunColor: '#EBB96B', accent: '#8C4D2C' }
  ];

  var VILLAGE_VISITORS = [
    { id: 'oren', name: 'Oren the Baker', note: 'dropped off warm oat scones and asked for help checking today\'s trail signs.' },
    { id: 'mina', name: 'Mina the Harbor Master', note: 'left a twine-wrapped manifest of crates ready to sort down at the dock.' },
    { id: 'bram', name: 'Bram the Clockmaker', note: 'needs a sturdy lantern beam lit before the evening ferry bell.' },
    { id: 'tessa', name: 'Tessa the Botanist', note: 'brought pressed meadow notes to keep inside the cottage shelf.' }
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
    }
  };

  var COTTAGE_CHAPTERS = [
    { num: 1, min: 0, title: 'Chapter 1: Moving In', note: 'Place your first handmade piece to warm the cottage.' },
    { num: 2, min: 1, title: 'Chapter 2: Warming the Hearth', note: 'Reach 3 indoor pieces to open the Front Porch.' },
    { num: 3, min: 3, title: 'Chapter 3: Opening the Front Porch', note: 'Reach 6 total pieces to unlock the Attic Observatory.' },
    { num: 4, min: 6, title: 'Chapter 4: Attic Observatory', note: 'Collect 10 pieces across your rooms for the Harbor Festival.' },
    { num: 5, min: 10, title: 'Chapter 5: Harbor Festival', note: 'Your cottage, porch, and observatory glow for the whole village!' }
  ];

  var SCENE_SHORT_LABELS = { brook: 'Brook', train: 'Express', crates: 'Dock', garden: 'Orchard', lantern: 'Lantern' };
  var SCENE_STORY_BEATS = {
    brook: 'waved from the meadow bridge — cross each stone to reach the village.',
    train: 'stacked letters by the depot — couple the right cars to roll down the valley.',
    crates: 'left a harbor manifest on the pier — sort each crate into the right bin.',
    garden: 'brought baskets to the orchard gate — pick the harvest that matches each clue.',
    lantern: 'is waiting at the signpost — light the evening lanterns to head home.'
  };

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
    toy: 'a carved wooden plaything on the shelf'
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
    gravity: ['grav', 'i', 'ty'], evaporate: ['e', 'vap', 'o', 'rate'], cautious: ['cau', 'tious'],
    analyze: ['an', 'a', 'lyze'], summarize: ['sum', 'ma', 'rize'], justify: ['jus', 'ti', 'fy'],
    contrast: ['con', 'trast'], evaluate: ['e', 'val', 'u', 'ate']
  };

  function getWordSyllables(word) {
    var key = String(word || '').trim().toLowerCase();
    if (!key || PROTO_BLOCK[key] || !SYLLABLE_PARTS[key]) return null;
    return SYLLABLE_PARTS[key].slice();
  }

  var LONG_OW_WORDS = { snow: 1, glow: 1, grow: 1, slow: 1, show: 1, blow: 1, flow: 1, crow: 1, know: 1, throw: 1, row: 1, low: 1, tow: 1, yellow: 1, window: 1, pillow: 1, meadow: 1, shadow: 1 };

  function inspectRunScaffolds(runObj, win) {
    var r = runObj && typeof runObj === 'object' ? runObj : {};
    var items = Array.isArray(r.words) ? r.words : [];
    var bank = getVoiceBank(win);
    var voiceCount = (bank && bank.words) ? 0 : -1;
    var sentenceCount = 0, syllableCount = 0, vocabDefCount = 0, morphCount = 0;
    var mathFrameCount = 0, mathLineCount = 0, mathStrategyOnlyCount = 0;
    items.forEach(function (it) {
      var w = String(typeof it === 'string' ? it : (it && it.word) || '').trim().toLowerCase();
      if (!w || PROTO_BLOCK[w]) return;
      if (r.subject === 'math') {
        var f = parseMathFact(w);
        if (f) {
          var isLine = (f.op === '+' && (f.a > 10 || f.b > 10) && f.a <= 30 && f.b <= 20) || (f.op === '-' && f.a > 20 && f.a <= 30 && f.b <= 20 && f.a - f.b >= 0);
          var isFrame = !isLine && f.a <= 20 && f.b <= 20 && !(f.op === '+' && (f.a > 10 || f.b > 10)) && !(f.op === '*' && (f.a > 10 || f.b > 10)) && !(f.op === '/' && (f.a > 40 || f.b > 10 || f.b <= 0));
          if (isLine) mathLineCount += 1;
          else if (isFrame) mathFrameCount += 1;
          else mathStrategyOnlyCount += 1;
        }
        return;
      }
      if (voiceCount >= 0 && Object.prototype.hasOwnProperty.call(bank.words, w)) voiceCount += 1;
      if (hasWordSentence(w)) sentenceCount += 1;
      if (getWordSyllables(w)) syllableCount += 1;
      if (VOCAB_AUDIO_WORDS[w]) vocabDefCount += 1;
      if (MORPH_AUDIO_WORDS[w]) morphCount += 1;
    });
    return { totalWords: items.length, voiceCount: voiceCount, sentenceCount: sentenceCount, syllableCount: syllableCount, vocabDefCount: vocabDefCount, morphCount: morphCount, mathFrameCount: mathFrameCount, mathLineCount: mathLineCount, mathStrategyOnlyCount: mathStrategyOnlyCount };
  }

  var COTTAGE_ZONES = [
    { id: 'hearth', label: 'Hearth', room: 'cottage', x: 112, y: 214, w: 96, h: 66 },
    { id: 'window', label: 'Window Sill', room: 'cottage', x: 268, y: 128, w: 108, h: 48 },
    { id: 'rug', label: 'Floor Rug', room: 'cottage', x: 218, y: 268, w: 196, h: 44 },
    { id: 'bookshelf', label: 'Bookshelf', room: 'cottage', x: 438, y: 140, w: 98, h: 98 },
    { id: 'workbench', label: 'Workbench', room: 'cottage', x: 442, y: 244, w: 112, h: 64 },
    { id: 'wall', label: 'Wall Frame', room: 'cottage', x: 104, y: 94, w: 104, h: 74 }
  ];
  var PORCH_ZONES = [
    { id: 'porch-step', label: 'Porch Step', room: 'porch', x: 108, y: 222, w: 98, h: 62 },
    { id: 'planter', label: 'Garden Planter', room: 'porch', x: 248, y: 242, w: 126, h: 62 },
    { id: 'trellis', label: 'Garden Trellis', room: 'porch', x: 492, y: 110, w: 106, h: 122 },
    { id: 'bench', label: 'Porch Bench', room: 'porch', x: 404, y: 244, w: 128, h: 60 },
    { id: 'birdhouse', label: 'Birdhouse Post', room: 'porch', x: 46, y: 118, w: 88, h: 98 },
    { id: 'post', label: 'Roof Peak', room: 'porch', x: 280, y: 86, w: 92, h: 72 }
  ];
  var OBSERVATORY_ZONES = [
    { id: 'skylight', label: 'Skylight Arch', room: 'observatory', x: 240, y: 40, w: 160, h: 74 },
    { id: 'telescope', label: 'Star Perch', room: 'observatory', x: 76, y: 132, w: 126, h: 116 },
    { id: 'tool-rack', label: 'Wall Tool Rack', room: 'observatory', x: 454, y: 118, w: 116, h: 78 },
    { id: 'terrarium-shelf', label: 'Fern Shelf', room: 'observatory', x: 444, y: 214, w: 128, h: 68 },
    { id: 'drafting-table', label: 'Drafting Table', room: 'observatory', x: 226, y: 216, w: 174, h: 86 },
    { id: 'globe-stand', label: 'Globe Corner', room: 'observatory', x: 84, y: 244, w: 104, h: 74 }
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
    { id: 'drafting-compass', name: 'Navigator Chart Set', room: 'observatory', zone: 'drafting-table', desc: 'Rolled blueprints, brass compass, and ink bottles ready to draw.', charm: 'book' }
  ];
  var ITEM_BY_ID = Object.create(null);
  CRAFT_ITEMS.forEach(function (it) { ITEM_BY_ID[it.id] = it; });

  var PIP_OPENINGS = [
    'Morning! Shall we walk the trail and bring back supplies?',
    'A calm breeze is blowing toward the harbor. Ready for today\'s errand?',
    'I packed our satchel and lantern. Let\'s gather timber for the cottage!',
    'The village signpost needs fresh words. Coming with me?'
  ];

  var CHARM_CATEGORIES = [
    { id: 'animal', words: ['cat', 'dog', 'pig', 'hen', 'fox', 'bug', 'frog', 'fish', 'duck', 'bird', 'crab', 'bat', 'ram', 'cub', 'predator', 'rabbit', 'hog', 'rat', 'pup', 'moth', 'chum'] },
    { id: 'nature', words: ['sun', 'tree', 'leaf', 'rain', 'wind', 'hill', 'lake', 'pond', 'star', 'moon', 'rock', 'mud', 'moss', 'sand', 'habitat', 'weather', 'evaporate', 'river', 'garden', 'sunset', 'fog', 'plum'] },
    { id: 'food', words: ['cup', 'mug', 'jam', 'pie', 'bun', 'nut', 'ham', 'fig', 'egg', 'oat', 'corn', 'milk', 'cake', 'liquid', 'picnic', 'chip', 'dish', 'pot', 'pan', 'bake', 'make', 'napkin'] },
    { id: 'travel', words: ['ship', 'boat', 'bus', 'van', 'map', 'path', 'road', 'cart', 'dock', 'sail', 'flag', 'tent', 'lamp', 'bell', 'gravity', 'lantern', 'cabin', 'trip', 'stop', 'step', 'spot', 'track', 'ticket', 'helmet', 'chug', 'whiz'] },
    { id: 'home', words: ['bed', 'hat', 'box', 'bag', 'pen', 'pin', 'rug', 'mat', 'cap', 'tag', 'top', 'shop', 'hut', 'shed', 'magnet', 'solid', 'basket', 'cape', 'tape', 'rope', 'bone', 'cone', 'shell', 'bath', 'velvet', 'silver', 'pocket', 'market', 'kit', 'tin', 'bin', 'cot', 'mop', 'shut', 'chat', 'chop'] }
  ];

  var STORY_BADGES = [
    { id: 'first-hearth', label: 'First Hearth', desc: 'Place 1 cottage piece', test: function (st, total) { return total >= 1; } },
    { id: 'porch-builder', label: 'Porch Builder', desc: 'Unlock the Front Porch', test: function (st) { return isPorchUnlocked(st); } },
    { id: 'star-gazer', label: 'Star Gazer', desc: 'Unlock the Attic Observatory', test: function (st) { return isObservatoryUnlocked(st); } },
    { id: 'story-keeper', label: 'Story Keeper', desc: 'Complete 3 trail errands', test: function (st) { return (st.log || []).length >= 3; } },
    { id: 'village-friend', label: 'Village Friend', desc: 'Complete 6 trail errands', test: function (st) { return (st.log || []).length >= 6; } },
    { id: 'master-wordwright', label: 'Master Wordwright', desc: 'Craft 10 keepsake pieces', test: function (st) { return (st.unlockedIds || []).length >= 10; } }
  ];

  function getEarnedStoryBadges(cottageState) {
    var st = normalizeCottageObj(cottageState);
    var total = countAllPlaced(st.placed);
    return STORY_BADGES.filter(function (b) { return b.test(st, total); }).map(function (b) {
      return { id: b.id, label: b.label, desc: b.desc };
    });
  }

  function buildErrandStoryRecap(summary, runObj, cottageState) {
    var sum = summary && typeof summary === 'object' ? summary : null;
    if (!sum || !runObj) return '';
    var st = normalizeCottageObj(cottageState);
    var comp = COMPANION_BY_ID[st.companion] || COMPANIONS[0];
    var compName = comp.name.split(' ')[0];
    var visitorName = runObj.visitor && runObj.visitor.name ? runObj.visitor.name : 'a village neighbor';
    var stopNames = (Array.isArray(runObj.route) ? runObj.route : []).map(function (id) { return SCENE_SHORT_LABELS[id] || id; });
    var routePhrase = stopNames.length >= 3 ? (stopNames[0] + ', ' + stopNames[1] + ', and ' + stopNames[2]) : stopNames.join(' and ');
    var rewardName = runObj.reward && runObj.reward.name ? runObj.reward.name : 'a keepsake piece';
    var line1 = 'You traveled through ' + routePhrase + ' with ' + compName + ' to help ' + visitorName + '.';
    var line2 = 'Together you solved ' + sum.firstTryCount + ' of ' + sum.totalCount + ' on the first try' + (sum.missedWords && sum.missedWords.length ? (' and practiced campfire rematches on ' + sum.missedWords.join(', ') + '.') : ' — every step lit smoothly!');
    var line3 = 'Carry home the ' + rewardName + ' for your cottage!';
    return line1 + ' ' + line2 + ' ' + line3;
  }

  function hashSeed(raw) {
    var s = String(raw == null ? 'wordwright-1' : raw), h = 2166136261 >>> 0;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h >>> 0;
  }
  function mulberry32(seed) {
    var a = (seed >>> 0) || 1;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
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
        if (!at || !at.name || /^on/i.test(at.name)) continue;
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
  function safeAudioUri(uri) { return (typeof uri === 'string' && /^data:audio\/(?:wav|x-wav|wave|mpeg|mp3|ogg|webm)(?:;[a-z0-9.=+-]+)?;base64,[A-Za-z0-9+/=]+$/i.test(uri.trim())) ? uri.trim() : ''; }

  function playChime(win, kind) {
    try {
      var Ctx = win && (win.AudioContext || win.webkitAudioContext);
      if (typeof Ctx !== 'function') return false;
      var ctx = win.__stAudioCtx || new Ctx();
      win.__stAudioCtx = ctx;
      if (ctx.state === 'suspended' && typeof ctx.resume === 'function') ctx.resume().catch(function () {});
      var patterns = { step: [[392, 0.09], [523.25, 0.14]], wobble: [[220, 0.09]], place: [[329.63, 0.11], [392, 0.11], [523.25, 0.2]], complete: [[392, 0.1], [440, 0.1], [523.25, 0.12], [659.25, 0.22]] };
      var notes = patterns[kind] || patterns.step, now = ctx.currentTime || 0;
      notes.forEach(function (pair, i) {
        var osc = ctx.createOscillator(), gain = ctx.createGain();
        osc.type = kind === 'wobble' ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(pair[0], now + i * 0.09);
        gain.gain.setValueAtTime(0.0001, now + i * 0.09);
        gain.gain.exponentialRampToValueAtTime(kind === 'wobble' ? 0.04 : 0.07, now + i * 0.09 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.09 + pair[1]);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now + i * 0.09); osc.stop(now + i * 0.09 + pair[1] + 0.03);
      });
      return true;
    } catch (_) { return false; }
  }

  var KOKORO_BANK_SCRIPT = 'packets_story_trail_kokoro_bank.js';
  var PRAISE_CUE_KEYS = ['fb_amazing', 'fb_great_job', 'fb_nice', 'fb_way_to_go', 'fb_you_got_it', 'fb_excellent', 'fb_perfect', 'fb_super', 'fb_terrific', 'fb_wow'];
  var RETRY_CUE_KEYS = ['fb_try_again', 'fb_listen_again', 'fb_almost', 'fb_try_again_listen'];
  var PHONEME_FALLBACKS = { qu: ['k', 'w'], oi: ['oy'], ou: ['ow'], ai: ['ay'], ey: ['ay'], au: ['aw'] };
  var SHORT_EA_WORDS = { weather: 1, head: 1, bread: 1, ready: 1, heavy: 1, feather: 1, sweater: 1, leather: 1, meadow: 1, thread: 1, spread: 1 };
  var VOCAB_AUDIO_WORDS = { habitat: 1, adapt: 1, shelter: 1, observe: 1, survive: 1, predict: 1, compare: 1, evidence: 1, cautious: 1, resolve: 1, analyze: 1, summarize: 1, justify: 1, contrast: 1, evaluate: 1 };
  var WORD_SENTENCE_KEYS = { ship: 1, chat: 1, thin: 1, when: 1, frog: 1, shop: 1, shine: 1, globe: 1, slide: 1, flute: 1, stepped: 1, crane: 1, train: 1, float: 1, shark: 1, storm: 1, cloud: 1, soil: 1, unlocked: 1, hopping: 1, careful: 1, replaying: 1, happiest: 1, helpless: 1 };
  var WORD_SENTENCE_ALIASES = { log: 'frog', star: 'shine', rabbit: 'hopping', garden: 'hopping' };

  function getVoiceBank(win) {
    var b = (win && win.AlloPacketStoryTrailVoices) || (typeof globalThis !== 'undefined' && globalThis.AlloPacketStoryTrailVoices) || null;
    return (b && typeof b === 'object' && (b.words || b.phonemes || b.cues)) ? b : null;
  }

  function stopKokoroVoice(win) {
    if (!win) return;
    win.__stVoiceSeq = (win.__stVoiceSeq || 0) + 1;
    var active = win.__stActiveVoice;
    win.__stActiveVoice = null;
    if (active && typeof active.pause === 'function') {
      try { active.pause(); } catch (_) {}
    }
  }

  function playRecordedAudioUri(win, uri, onDone, opts) {
    var clean = safeAudioUri(uri);
    var finished = false;
    var finish = function () {
      if (finished) return;
      finished = true;
      if (win && win.__stActiveVoice && win.__stActiveVoice.__stToken === token) win.__stActiveVoice = null;
      if (typeof onDone === 'function') onDone();
    };
    var token = {};
    if (!clean || !win || typeof win.Audio !== 'function') {
      finish();
      return false;
    }
    try {
      if (!(opts && opts.keepSeq)) stopKokoroVoice(win);
      var clip = new win.Audio(clean);
      clip.__stToken = token;
      win.__stActiveVoice = clip;
      var onEnd = function () { finish(); };
      if (typeof clip.addEventListener === 'function') {
        clip.addEventListener('ended', onEnd);
        clip.addEventListener('error', onEnd);
      } else {
        clip.onended = onEnd;
        clip.onerror = onEnd;
      }
      var pr = typeof clip.play === 'function' ? clip.play() : null;
      if (pr && typeof pr.catch === 'function') pr.catch(function () { finish(); });
      return true;
    } catch (_) {
      finish();
      return false;
    }
  }

  function playKokoroSequence(win, uris, gapMs, onAllDone, onStep) {
    var valid = [];
    (Array.isArray(uris) ? uris : []).forEach(function (u) {
      var clean = safeAudioUri(u);
      if (clean) valid.push(clean);
    });
    if (!valid.length) {
      if (typeof onAllDone === 'function') onAllDone();
      return false;
    }
    stopKokoroVoice(win);
    var seq = win ? win.__stVoiceSeq : 0;
    var gap = typeof gapMs === 'number' && gapMs >= 0 ? gapMs : 110;
    var sched = (win && typeof win.setTimeout === 'function') ? function (fn, ms) { return win.setTimeout(fn, ms); } : setTimeout;
    var idx = 0;
    var step = function () {
      if (win && win.__stVoiceSeq !== seq) {
        if (typeof onAllDone === 'function') onAllDone();
        return;
      }
      if (idx >= valid.length) {
        if (typeof onAllDone === 'function') onAllDone();
        return;
      }
      var curIdx = idx;
      var cur = valid[curIdx];
      idx += 1;
      if (typeof onStep === 'function') { try { onStep(curIdx); } catch (_) {} }
      playRecordedAudioUri(win, cur, function () {
        if (win && win.__stVoiceSeq !== seq) {
          if (typeof onAllDone === 'function') onAllDone();
          return;
        }
        if (idx >= valid.length) {
          if (typeof onAllDone === 'function') onAllDone();
          return;
        }
        sched(step, gap);
      }, { keepSeq: true });
    };
    step();
    return true;
  }

  function ensureKokoroVoices(doc, win) {
    var existing = getVoiceBank(win);
    if (existing) return Promise.resolve(existing);
    if (win && win.__stKokoroLoadPromise) return win.__stKokoroLoadPromise;
    var host = doc && (doc.head || doc.body || doc.documentElement);
    if (!doc || typeof doc.createElement !== 'function' || !host) return Promise.resolve(null);
    var promise = new Promise(function (resolve) {
      var settled = false;
      var done = function (val) {
        if (settled) return;
        settled = true;
        if (!val && win) win.__stKokoroLoadPromise = null;
        resolve(val);
      };
      try {
        var el = doc.createElement('script');
        el.src = KOKORO_BANK_SCRIPT;
        el.async = true;
        el.addEventListener('load', function () {
          var loaded = getVoiceBank(win);
          if (loaded && win && typeof win.dispatchEvent === 'function' && typeof win.Event === 'function') {
            try { win.dispatchEvent(new win.Event('st:voices-loaded')); } catch (_) {}
          }
          done(loaded);
        });
        el.addEventListener('error', function () { done(null); });
        host.appendChild(el);
      } catch (_) {
        done(null);
      }
    });
    if (win) win.__stKokoroLoadPromise = promise;
    return promise;
  }

  function lookupKokoroWord(win, word) {
    var bank = getVoiceBank(win);
    var key = String(word || '').trim().toLowerCase();
    if (!bank || !bank.words || !key || PROTO_BLOCK[key]) return '';
    return safeAudioUri(bank.words[key]);
  }

  function phonemeFallbackKeys(grapheme, wholeWord) {
    var key = String(grapheme || '').trim().toLowerCase();
    var w = String(wholeWord || '').trim().toLowerCase();
    if (!key || PROTO_BLOCK[key]) return [];
    if (key === 'ea') return SHORT_EA_WORDS[w] ? ['e'] : ['ee'];
    if (PHONEME_FALLBACKS[key]) return PHONEME_FALLBACKS[key].slice();
    if (key.length > 1) {
      var chars = [];
      for (var i = 0; i < key.length; i++) chars.push(key.charAt(i));
      return chars;
    }
    return [];
  }

  function resolvePhonemeClips(bank, grapheme, wholeWord) {
    var key = String(grapheme || '').trim().toLowerCase();
    if (!bank || !bank.phonemes || !key || PROTO_BLOCK[key]) return [];
    var direct = safeAudioUri(bank.phonemes[key]);
    if (direct) return [direct];
    var keys = phonemeFallbackKeys(key, wholeWord);
    var out = [];
    keys.forEach(function (fk) {
      if (!fk || PROTO_BLOCK[fk]) return;
      var u = safeAudioUri(bank.phonemes[fk]);
      if (u) out.push(u);
    });
    return out;
  }

  function lookupKokoroPhonemeSteps(win, word) {
    var bank = getVoiceBank(win);
    var lower = String(word || '').trim().toLowerCase();
    if (!bank || !bank.phonemes || !lower) return [];
    var parts = splitWordGraphemes(lower);
    var steps = [];
    parts.forEach(function (g, tileIdx) {
      resolvePhonemeClips(bank, g, lower).forEach(function (uri) {
        steps.push({ uri: uri, tileIdx: tileIdx, grapheme: g });
      });
    });
    return steps;
  }

  function lookupKokoroPhonemes(win, word) {
    return lookupKokoroPhonemeSteps(win, word).map(function (st) { return st.uri; });
  }

  function lookupKokoroCue(win, cueKey) {
    var bank = getVoiceBank(win);
    var key = String(cueKey || '').trim();
    if (!bank || !bank.cues || !key || PROTO_BLOCK[key]) return '';
    return safeAudioUri(bank.cues[key]);
  }

  function lookupVocabDef(win, word) {
    var bank = getVoiceBank(win);
    var key = String(word || '').trim().toLowerCase();
    if (!bank || !bank.vocabDefs || !key || PROTO_BLOCK[key]) return '';
    return safeAudioUri(bank.vocabDefs[key]);
  }

  function lookupVocabExample(win, word) {
    var bank = getVoiceBank(win);
    var key = String(word || '').trim().toLowerCase();
    if (!bank || !bank.vocabExamples || !key || PROTO_BLOCK[key]) return '';
    return safeAudioUri(bank.vocabExamples[key]);
  }

  function resolveSentenceKey(word) {
    var k = String(word || '').trim().toLowerCase();
    if (!k || PROTO_BLOCK[k]) return '';
    return WORD_SENTENCE_ALIASES[k] || k;
  }

  function hasWordSentence(word) {
    var sk = resolveSentenceKey(word);
    return !!(sk && WORD_SENTENCE_KEYS[sk]);
  }

  function lookupWordSentence(win, word) {
    var bank = getVoiceBank(win);
    var sk = resolveSentenceKey(word);
    if (!bank || !bank.wordSentences || !sk || PROTO_BLOCK[sk]) return '';
    return safeAudioUri(bank.wordSentences[sk]);
  }

  function lookupMorphExplain(win, word) {
    var bank = getVoiceBank(win);
    var key = String(word || '').trim().toLowerCase();
    if (!bank || !bank.morphExplains || !key || PROTO_BLOCK[key]) return '';
    return safeAudioUri(bank.morphExplains[key]);
  }

  function speakOfflineText(win, textOrWord) {
    var key = String(textOrWord || '').trim();
    if (!key) return false;
    var cueUri = lookupKokoroCue(win, key);
    if (cueUri) return playRecordedAudioUri(win, cueUri);
    var wordUri = lookupKokoroWord(win, key);
    if (wordUri) return playRecordedAudioUri(win, wordUri);
    return false;
  }

  function buildMathVisualSvg(doc, exprText, mode, opts) {
    var fact = parseMathFact(exprText);
    if (!fact || !doc) return null;
    var a = fact.a, b = fact.b, op = fact.op;
    var useOpenLine = (op === '+' && (a > 10 || b > 10) && a <= 30 && b <= 20) || (op === '-' && a > 20 && a <= 30 && b <= 20 && a - b >= 0);
    if (useOpenLine) {
      var isSolved = mode === 'solved';
      var endVal = isSolved ? String(fact.answer) : '?';
      var jumpLbl = (op === '+' ? '+' : '\u2212') + b;
      var olAria = isSolved
        ? ('Open number line starting at ' + a + ', jumping ' + jumpLbl + ' to ' + fact.answer)
        : ('Open number line starting at ' + a + ', jumping ' + jumpLbl + ' to find the answer');
      var olSvg = svgEl(doc, 'svg', { viewBox: '0 0 260 96', width: 260, height: 96, class: 'st-math-visual-svg', 'data-st-math-visual': isSolved ? 'solved' : 'retry', 'data-st-math-kind': 'number-line', role: 'img', 'aria-label': olAria });
      olSvg.appendChild(svgEl(doc, 'rect', { x: 1, y: 1, width: 258, height: 94, rx: 8, fill: '#FFFDF8', stroke: '#4A3828', 'stroke-width': 1.5 }));
      olSvg.appendChild(svgEl(doc, 'line', { x1: 24, y1: 62, x2: 236, y2: 62, stroke: '#4A3828', 'stroke-width': 2.2, 'stroke-linecap': 'round' }));
      olSvg.appendChild(svgEl(doc, 'polygon', { points: '24,62 32,57 32,67', fill: '#4A3828' }));
      olSvg.appendChild(svgEl(doc, 'polygon', { points: '236,62 228,57 228,67', fill: '#4A3828' }));
      var xStart = op === '+' ? 64 : 196;
      var xEnd = op === '+' ? 196 : 64;
      var arcColor = op === '+' ? '#3F6E54' : '#9B5630';
      olSvg.appendChild(svgEl(doc, 'path', { d: 'M' + xStart + ' 58 Q130 14 ' + xEnd + ' 58', fill: 'none', stroke: arcColor, 'stroke-width': 2.4, 'stroke-dasharray': isSolved ? '' : '5 4', 'stroke-linecap': 'round' }));
      olSvg.appendChild(svgEl(doc, 'rect', { x: 106, y: 15, width: 48, height: 19, rx: 9, fill: '#FBF4E2', stroke: arcColor, 'stroke-width': 1.3 }));
      olSvg.appendChild(svgEl(doc, 'text', { x: 130, y: 28, 'text-anchor': 'middle', 'font-size': 11, fill: '#2B2118', 'font-weight': 700 }, jumpLbl));
      olSvg.appendChild(svgEl(doc, 'circle', { cx: xStart, cy: 62, r: 5, fill: '#D49642', stroke: '#3B281B', 'stroke-width': 1.4 }));
      olSvg.appendChild(svgEl(doc, 'circle', { cx: xEnd, cy: 62, r: 5, fill: isSolved ? '#3F6E54' : '#F8F1DF', stroke: '#3B281B', 'stroke-width': 1.4 }));
      olSvg.appendChild(svgEl(doc, 'text', { x: xStart, y: 80, 'text-anchor': 'middle', 'font-size': 12, fill: '#2B2118', 'font-weight': 700 }, String(a)));
      olSvg.appendChild(svgEl(doc, 'text', { x: xEnd, y: 80, 'text-anchor': 'middle', 'font-size': 12, fill: isSolved ? '#233D28' : '#8C4D2C', 'font-weight': 700 }, endVal));
      return olSvg;
    }
    if (a > 20 || b > 20 || (op === '*' && (a > 10 || b > 10)) || (op === '/' && (a > 40 || b > 10 || b <= 0))) return null;
    if (op === '+' && (a > 10 || b > 10)) return null;
    var aria = '';
    if (op === '+') aria = 'Ten-frames showing ' + a + ' and ' + b;
    else if (op === '-') aria = 'Ten-frames showing ' + a + ' with ' + b + ' crossed out';
    else if (op === '*') aria = 'Dot array with ' + a + ' rows of ' + b;
    else aria = mode === 'solved'
      ? ('Equal trays showing ' + a + ' shared into ' + b + ' groups of ' + fact.answer)
      : ('Empty trays ready to share ' + a + ' into ' + b + ' equal groups');
    var svg = svgEl(doc, 'svg', { viewBox: '0 0 260 96', width: 260, height: 96, class: 'st-math-visual-svg', 'data-st-math-visual': mode === 'solved' ? 'solved' : 'retry', role: 'img', 'aria-label': aria });
    svg.appendChild(svgEl(doc, 'rect', { x: 1, y: 1, width: 258, height: 94, rx: 8, fill: '#FFFDF8', stroke: '#4A3828', 'stroke-width': 1.5 }));
    function wireCountDot(dotEl) {
      if (!opts || typeof opts.onDotClick !== 'function') return dotEl;
      dotEl.setAttribute('data-st-math-dot', '1');
      dotEl.setAttribute('role', 'button');
      dotEl.setAttribute('tabindex', '0');
      dotEl.setAttribute('aria-pressed', 'false');
      dotEl.setAttribute('class', 'st-math-dot');
      var toggle = function () {
        var on = dotEl.getAttribute('aria-pressed') !== 'true';
        dotEl.setAttribute('aria-pressed', on ? 'true' : 'false');
        if (dotEl.classList) {
          if (on) dotEl.classList.add('st-math-dot-counted');
          else dotEl.classList.remove('st-math-dot-counted');
        }
        opts.onDotClick(svg);
      };
      dotEl.addEventListener('click', toggle);
      dotEl.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); toggle(); } });
      return dotEl;
    }
    function drawTenFrame(x0, y0, count, color, startIdx, crossStart) {
      for (var i = 0; i < 10; i++) {
        var col = i % 5, row = Math.floor(i / 5);
        var cx = x0 + col * 22, cy = y0 + row * 22;
        svg.appendChild(svgEl(doc, 'rect', { x: cx, y: cy, width: 20, height: 20, rx: 2, fill: '#F8F1DF', stroke: '#8A7C66', 'stroke-width': 1 }));
        if (i < count) {
          var crossed = typeof crossStart === 'number' && (startIdx + i) >= crossStart;
          var dot = svgEl(doc, 'circle', { cx: cx + 10, cy: cy + 10, r: 7, fill: color, opacity: crossed ? 0.35 : 1 });
          if (!crossed) wireCountDot(dot);
          svg.appendChild(dot);
          if (crossed) svg.appendChild(svgEl(doc, 'line', { x1: cx + 4, y1: cy + 4, x2: cx + 16, y2: cy + 16, stroke: '#8C4D2C', 'stroke-width': 2, 'stroke-linecap': 'round' }));
        }
      }
    }
    if (op === '+') {
      drawTenFrame(10, 26, a, '#C46C49', 0, null);
      drawTenFrame(140, 26, b, '#5E8E5A', 10, null);
    } else if (op === '-') {
      var crossAt = Math.max(0, a - b);
      drawTenFrame(10, 26, Math.min(10, a), '#C46C49', 0, crossAt);
      drawTenFrame(140, 26, Math.max(0, a - 10), '#C46C49', 10, crossAt);
    } else if (op === '*') {
      var stepX = Math.min(20, 224 / Math.max(1, b)), stepY = Math.min(14, 72 / Math.max(1, a));
      var r = Math.max(2.5, Math.min(stepX, stepY) * 0.34);
      var offX = (260 - b * stepX) / 2 + stepX / 2, offY = (96 - a * stepY) / 2 + stepY / 2;
      for (var row = 0; row < a; row++) {
        for (var col = 0; col < b; col++) {
          svg.appendChild(wireCountDot(svgEl(doc, 'circle', { cx: offX + col * stepX, cy: offY + row * stepY, r: r, fill: row % 2 ? '#D49642' : '#3F6E54' })));
        }
      }
    } else {
      var trayW = Math.max(18, Math.floor((236 - (b - 1) * 4) / b));
      var startX = Math.round((260 - (b * trayW + (b - 1) * 4)) / 2);
      if (mode !== 'solved') {
        svg.appendChild(svgEl(doc, 'text', { x: 130, y: 20, 'text-anchor': 'middle', 'font-size': 11, fill: '#3B281B', 'font-weight': 700 }, 'Share ' + a + ' dots across ' + b + ' trays'));
      }
      for (var t = 0; t < b; t++) {
        var tx = startX + t * (trayW + 4);
        svg.appendChild(svgEl(doc, 'rect', { x: tx, y: 28, width: trayW, height: 54, rx: 5, fill: '#F8F1DF', stroke: '#4A3828', 'stroke-width': 1.4 }));
        if (mode === 'solved') {
          var q = Math.floor(a / b);
          var cols = Math.min(2, Math.max(1, Math.ceil(Math.sqrt(q))));
          var rows = Math.max(1, Math.ceil(q / cols));
          for (var d = 0; d < q; d++) {
            var dc = d % cols, dr = Math.floor(d / cols);
            svg.appendChild(wireCountDot(svgEl(doc, 'circle', { cx: tx + (trayW / (cols + 1)) * (dc + 1), cy: 34 + (42 / (rows + 1)) * (dr + 1), r: Math.min(4.5, trayW / 6), fill: '#3F6E54' })));
          }
        } else {
          svg.appendChild(svgEl(doc, 'text', { x: tx + trayW / 2, y: 59, 'text-anchor': 'middle', 'font-size': 11, fill: '#5A4636', 'font-weight': 700 }, String(t + 1)));
        }
      }
    }
    return svg;
  }

  function appendMathVisual(doc, parent, exprText, mode, onTick) {
    var counter = htmlEl(doc, 'span', 'st-pill st-math-counter', 'Tap dots to count');
    counter.setAttribute('data-st-math-counter', '1');
    var svg = buildMathVisualSvg(doc, exprText, mode, {
      onDotClick: function (svgElNow) {
        var n = svgElNow.querySelectorAll('[data-st-math-dot="1"][aria-pressed="true"]').length;
        counter.textContent = n ? ('Counted: ' + n) : 'Tap dots to count';
        if (typeof onTick === 'function') onTick(n);
      }
    });
    if (!svg) return;
    var wrap = htmlEl(doc, 'div', 'st-math-visual-wrap');
    wrap.appendChild(htmlEl(doc, 'span', 'st-sound-caption', mode === 'solved' ? 'Visual check:' : 'Picture the numbers:'));
    wrap.appendChild(svg);
    if (svg.querySelector('[data-st-math-dot="1"]')) wrap.appendChild(counter);
    parent.appendChild(wrap);
  }

  function svgEl(doc, tag, attrs, text) {
    var node = doc.createElementNS(SVG_NS, tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { if (attrs[k] != null) node.setAttribute(k, String(attrs[k])); });
    if (text != null) node.textContent = String(text);
    return node;
  }
  function htmlEl(doc, tag, cls, text) {
    var node = doc.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = String(text);
    return node;
  }

  function parseWordsList(raw) {
    var parts = Array.isArray(raw) ? raw : String(raw || '').split(/[\r\n,;]+/), out = [], seen = Object.create(null);
    parts.forEach(function (item) { var w = cleanStr(item, 24).toLowerCase().replace(/[^a-z'-]/g, ''); if (w.length >= 2 && !seen[w]) { seen[w] = true; out.push(w); } });
    return out.length ? out.slice(0, 24) : DEFAULT_PHONICS_WORDS.slice();
  }
  function parseMathFact(raw) {
    var s = cleanStr(raw, 24).replace(/\u2212|\u2013|\u2014/g, '-').replace(/\u00d7/g, '*').replace(/\u00f7/g, '/');
    var m = /^(\d{1,3})\s*([+\-*/])\s*(\d{1,3})$/.exec(s);
    if (!m) return null;
    var a = Number(m[1]), op = m[2], b = Number(m[3]);
    if (op === '/' && (b === 0 || a % b !== 0)) return null;
    var ans = op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : a / b;
    var sym = op === '-' ? '\u2212' : op === '*' ? '\u00d7' : op === '/' ? '\u00f7' : '+';
    return { expr: a + ' ' + sym + ' ' + b, op: op, a: a, b: b, answer: ans, answerText: String(ans) };
  }
  function parseMathList(raw) {
    var parts = Array.isArray(raw) ? raw : String(raw || '').split(/[\r\n,;]+/), out = [], seen = Object.create(null);
    parts.forEach(function (item) { var f = parseMathFact(item); if (f && !seen[f.expr]) { seen[f.expr] = true; out.push(f); } });
    return out.length ? out.slice(0, 24) : DEFAULT_MATH_FACTS.map(parseMathFact).filter(Boolean);
  }
  function parseVocabList(raw) {
    var rows = Array.isArray(raw) ? raw : String(raw || '').split(/\r?\n/);
    if (rows.length === 1 && typeof rows[0] === 'string' && rows[0].indexOf('|') < 0 && rows[0].indexOf(',') >= 0) rows = rows[0].split(',');
    var out = [], seen = Object.create(null);
    rows.forEach(function (entry) {
      if (entry && typeof entry === 'object') {
        var ow = cleanStr(entry.word, 30).toLowerCase(); if (!ow || seen[ow]) return; seen[ow] = true;
        out.push({ word: ow, def: cleanStr(entry.def || (VOCAB_BY_WORD[ow] && VOCAB_BY_WORD[ow].def) || ('the meaning of ' + ow), 140), blank: cleanStr(entry.blank || (VOCAB_BY_WORD[ow] && VOCAB_BY_WORD[ow].blank) || 'Read your notebook entry for ___.', 160), group: cleanStr(entry.group || (VOCAB_BY_WORD[ow] && VOCAB_BY_WORD[ow].group) || (ow.length >= 7 ? 'long' : 'short'), 24), parts: (VOCAB_BY_WORD[ow] && VOCAB_BY_WORD[ow].parts) ? VOCAB_BY_WORD[ow].parts.slice() : null });
        return;
      }
      var line = cleanStr(entry, 240); if (!line) return;
      var parts = line.split('|').map(function (p) { return cleanStr(p, 160); }), w = cleanStr(parts[0], 30).toLowerCase();
      if (!w || seen[w]) return; seen[w] = true; var fb = VOCAB_BY_WORD[w];
      out.push({ word: w, def: parts[1] || (fb ? fb.def : ('key unit word: ' + w)), blank: parts[2] || (fb ? fb.blank : 'We practiced using the word ___ in class today.'), group: fb ? fb.group : (w.length >= 7 ? 'long' : 'short'), parts: (fb && fb.parts) ? fb.parts.slice() : null });
    });
    return out.length >= 2 ? out.slice(0, 24) : DEFAULT_VOCAB_ENTRIES.slice();
  }

  function splitWordGraphemes(word) {
    var di = root && root.AlloPacketDiBuilder;
    if (di && typeof di.splitGraphemes === 'function') {
      try { var g = di.splitGraphemes(word); if (Array.isArray(g) && g.length >= 2) return g; } catch (_) {}
    }
    var out = [], i = 0;
    while (i < word.length) {
      var two = word.slice(i, i + 2);
      if (/^(?:sh|ch|th|wh|ph|ck|ng|qu|ee|ea|oa|ai|ay|oo|oi|oy|ou|ow|ar|er|ir|or|ur)$/.test(two)) { out.push(two); i += 2; }
      else { out.push(word.charAt(i)); i += 1; }
    }
    return out.length ? out : [word];
  }

  function graphemeDiffInfo(a, b) {
    var ga = splitWordGraphemes(a), gb = splitWordGraphemes(b);
    if (ga.length !== gb.length) return { dist: Math.abs(ga.length - gb.length) + 1, from: '', to: '', index: -1 };
    var diffCount = 0, idx = -1, from = '', to = '';
    for (var i = 0; i < ga.length; i++) {
      if (ga[i] !== gb[i]) { diffCount += 1; if (idx < 0) { idx = i; from = ga[i]; to = gb[i]; } }
    }
    return { dist: diffCount, from: from, to: to, index: idx };
  }

  function realLexiconWords() {
    var words = [], seen = Object.create(null);
    var di = root && root.AlloPacketDiBuilder;
    if (di && Array.isArray(di.LEXICON)) {
      di.LEXICON.forEach(function (w) {
        var c = cleanStr(w, 24).toLowerCase();
        if (/^[a-z]{2,20}$/.test(c) && !BAD_ONSET_RE.test(c) && !seen[c]) { seen[c] = true; words.push(c); }
      });
    }
    REAL_WORD_BANK.forEach(function (w) {
      if (!seen[w] && !BAD_ONSET_RE.test(w)) { seen[w] = true; words.push(w); }
    });
    return words;
  }

  function makePhonicsDistractors(target, pool, rng) {
    var lower = String(target || '').toLowerCase();
    var seen = Object.create(null);
    seen[lower] = true;
    var poolTier1 = [], poolTier2 = [], poolTier3 = [], lexTier1 = [], lexTier2 = [], lexTier3 = [];
    function classify(w, isPool) {
      var c = cleanStr(w, 24).toLowerCase().replace(/[^a-z]/g, '');
      if (c.length < 2 || seen[c] || BAD_ONSET_RE.test(c)) return;
      seen[c] = true;
      var info = graphemeDiffInfo(lower, c);
      if (info.dist === 1) (isPool ? poolTier1 : lexTier1).push(c);
      else if (info.dist === 2 && Math.abs(c.length - lower.length) <= 1) (isPool ? poolTier2 : lexTier2).push(c);
      else if (isPool) poolTier3.push(c);
      else if (Math.abs(c.length - lower.length) <= 1) lexTier3.push(c);
    }
    (Array.isArray(pool) ? pool : []).forEach(function (w) { classify(w, true); });
    realLexiconWords().forEach(function (w) { classify(w, false); });
    var picked = [].concat(
      shuffle(poolTier1, rng),
      shuffle(lexTier1, rng),
      shuffle(poolTier2, rng),
      shuffle(poolTier3, rng),
      shuffle(lexTier2, rng),
      shuffle(lexTier3, rng)
    );
    return picked.slice(0, 3);
  }

  function buildPhonicsClueInfo(target, pool, rng, noun, hasAudio) {
    if (hasAudio) return { prompt: 'Listen and tap the ' + noun + ' you hear.', clueWord: '' };
    var lower = String(target || '').toLowerCase();
    var neighbors = [];
    var candidates = (Array.isArray(pool) ? pool : []).concat(REAL_WORD_BANK);
    var seen = Object.create(null);
    candidates.forEach(function (raw) {
      var w = String(raw || '').toLowerCase();
      if (!w || w === lower || seen[w] || BAD_ONSET_RE.test(w)) return;
      seen[w] = true;
      var diff = graphemeDiffInfo(w, lower);
      if (diff.dist === 1 && diff.from && diff.to) neighbors.push({ base: w, from: diff.from, to: diff.to });
    });
    if (neighbors.length) {
      var pick = neighbors[Math.floor(rng() * neighbors.length)];
      return {
        prompt: 'Start with "' + pick.base + '". Swap "' + pick.from + '" for "' + pick.to + '" — which ' + noun + ' do you get?',
        clueWord: pick.base,
        swapFrom: pick.from,
        swapTo: pick.to
      };
    }
    if (WORD_CLUES[lower]) {
      return {
        prompt: 'Riddle: ' + WORD_CLUES[lower] + ' — which ' + noun + ' matches?',
        clueWord: '',
        soundBlendFallback: true
      };
    }
    return {
      prompt: 'Listen to each sound and blend them to pick the matching ' + noun + '.',
      clueWord: '',
      soundBlendFallback: true
    };
  }

  function buildPhonicsClue(target, pool, rng, noun, hasAudio) {
    return buildPhonicsClueInfo(target, pool, rng, noun, hasAudio).prompt;
  }

  function findContrastInfo(target, chosen) {
    if (!target || !chosen || target === chosen) return { note: '', diffIdx: -1 };
    var tg = splitWordGraphemes(target), cg = splitWordGraphemes(chosen);
    for (var i = 0; i < Math.max(tg.length, cg.length); i++) {
      if (tg[i] !== cg[i]) {
        var pos = i === 0 ? 'first' : (i >= cg.length - 1 ? 'last' : 'middle');
        var clamped = Math.min(i, Math.max(0, cg.length - 1));
        return { note: 'Check the ' + pos + ' sound in "' + chosen + '" — compare it to your clue and try another choice!', diffIdx: clamped };
      }
    }
    return { note: 'Sound out "' + chosen + '" from left to right and check your clue.', diffIdx: -1 };
  }

  function detectPhonicsPattern(word) {
    var w = String(word || '').trim().toLowerCase();
    if (!w || !/^[a-z'-]+$/.test(w)) return '';
    if (getWordSyllables(w)) return 'Multisyllabic';
    if (/(?:sh|ch|th|wh|ph)/.test(w)) {
      var dm = /(sh|ch|th|wh|ph)/.exec(w);
      return 'Digraph ' + dm[1];
    }
    if (/(?:oi|oy|ou|ow)/.test(w)) {
      if (w.indexOf('ow') >= 0 && LONG_OW_WORDS[w]) return 'Vowel team ow (long o)';
      var dpm = /(oi|oy|ou|ow)/.exec(w);
      return 'Diphthong ' + dpm[1];
    }
    if (/(?:ai|ay|ee|ea|oa|oo)/.test(w)) {
      var vtm = /(ai|ay|ee|ea|oa|oo)/.exec(w);
      return 'Vowel team ' + vtm[1];
    }
    if (/(?:ar|er|ir|or|ur)/.test(w)) {
      var rcm = /(ar|er|ir|or|ur)/.exec(w);
      return 'R-controlled ' + rcm[1];
    }
    if (/[^e]e$/.test(w) && w.length >= 4 && /[aeiou][^aeiou]e$/.test(w)) return 'Silent-e (VCe)';
    if (/^(?:bl|br|cl|cr|dr|fl|fr|gl|gr|pl|pr|sc|sk|sl|sm|sn|sp|st|sw|tr)/.test(w)) return 'Consonant blend';
    if (/^[bcdfghjklmnpqrstvwxyz][aeiou][bcdfghjklmnpqrstvwxyz]$/.test(w)) return 'Short vowel CVC';
    return '';
  }

  function buildMathStrategyTip(exprText, mode) {
    var f = parseMathFact(exprText);
    if (!f) return '';
    var solved = mode === 'solved';
    if (f.op === '+') {
      if (f.a + f.b === 10) return solved ? ('Make-10 pair: ' + f.a + ' and ' + f.b + ' make exactly 10!') : 'Count the dots across both ten-frames to find the total.';
      if (f.a === f.b) return solved ? ('Doubles fact: two groups of ' + f.a + ' equal ' + f.answer + '.') : ('Doubles clue: picture two equal rows of ' + f.a + '.');
      if (Math.abs(f.a - f.b) === 1) {
        var lo = Math.min(f.a, f.b);
        return solved ? ('Near-double: ' + lo + ' + ' + lo + ' = ' + (lo * 2) + ', plus 1 = ' + f.answer + '.') : ('Near-double clue: double ' + lo + ', then add 1 more.');
      }
      if ((f.a === 8 || f.a === 9) && f.a + f.b > 10) {
        var need = 10 - f.a;
        return solved ? ('Bridge to 10: ' + f.a + ' + ' + need + ' = 10, then 10 + ' + (f.b - need) + ' = ' + f.answer + '.') : ('Bridge to 10 on the ten-frame: take ' + need + ' from ' + f.b + ' to turn ' + f.a + ' into 10 first.');
      }
      return solved ? ('Fact family check: ' + f.answer + ' \u2212 ' + f.b + ' = ' + f.a + '.') : '';
    }
    if (f.op === '-') {
      return solved ? ('Think addition to check: ' + f.answer + ' + ' + f.b + ' = ' + f.a + '.') : ('Think addition: ' + f.b + ' plus what number makes ' + f.a + '?');
    }
    if (f.op === '*') {
      if (f.a === 4 || f.b === 4) {
        var other = f.a === 4 ? f.b : f.a;
        return solved ? ('Double-double: ' + other + ' \u00d7 2 = ' + (other * 2) + ', doubled = ' + f.answer + '.') : ('Double-double strategy: double ' + other + ', then double that.');
      }
      return solved ? ('Fact family check: ' + f.answer + ' \u00f7 ' + f.a + ' = ' + f.b + '.') : '';
    }
    return solved ? ('Inverse check: ' + f.b + ' \u00d7 ' + f.answer + ' = ' + f.a + '.') : ('Think multiplication: ' + f.b + ' \u00d7 ? = ' + f.a + '.');
  }

  function buildMathRetryCoach(trial, chosenVal) {
    var fact = parseMathFact(trial && trial.word);
    if (!fact) return (trial && trial.hint) || 'Try solving step by step.';
    if (trial && trial.scene === 'crates') return trial.hint || 'Work out the fact first, then pick the matching dock bin.';
    if (trial && trial.scene === 'train') {
      var cFact = parseMathFact(chosenVal);
      return cFact ? ('Check that rail car \u2014 ' + cFact.expr + ' does not match Engine #' + fact.answerText + '. Try another car!') : (trial.hint || 'Check each rail car to match the engine.');
    }
    var baseStrat = fact.op === '+'
      ? 'Try counting on dot by dot with the ten-frame below.'
      : (fact.op === '-'
        ? ('Count how many solid dots remain after taking away ' + fact.b + '.')
        : (fact.op === '*'
          ? ('Skip-count the ' + fact.a + ' rows of ' + fact.b + ' dots in the array below.')
          : ('Think: ' + fact.b + ' times what number makes ' + fact.a + '?')));
    var customTip = (fact.op === '+' && (fact.a === 8 || fact.a === 9) && fact.a + fact.b > 10) ? buildMathStrategyTip(trial.word, 'retry') : '';
    var strat = customTip ? (baseStrat + ' ' + customTip) : baseStrat;
    var cNum = Number(chosenVal);
    if (Number.isFinite(cNum) && cNum !== fact.answer) {
      var dir = cNum > fact.answer ? 'a bit high' : 'a bit low';
      return 'Check your count \u2014 ' + cNum + ' is ' + dir + ' for ' + fact.expr + '. ' + strat;
    }
    return strat;
  }

  function makeMathExprDistractors(fact, poolFacts, rng) {
    var out = [], seenAns = Object.create(null), seenExpr = Object.create(null);
    seenAns[String(fact.answer)] = true;
    seenExpr[fact.expr] = true;
    shuffle(poolFacts.filter(function (o) { return o.answer !== fact.answer; }), rng).forEach(function (o) {
      if (out.length < 3 && !seenExpr[o.expr]) { seenExpr[o.expr] = true; out.push(o.expr); }
    });
    var sym = fact.op === '-' ? '\u2212' : fact.op === '*' ? '\u00d7' : fact.op === '/' ? '\u00f7' : '+';
    var deltas = shuffle([1, -1, 2, -2, 3, -3], rng);
    for (var i = 0; i < deltas.length && out.length < 3; i++) {
      var da = fact.op === '/' ? fact.a + deltas[i] * fact.b : fact.a + deltas[i];
      var db = fact.b;
      if (da < 0 || db < 0 || (fact.op === '-' && da < db) || (fact.op === '/' && (db === 0 || da % db !== 0))) continue;
      var cand = parseMathFact(da + ' ' + sym + ' ' + db);
      if (cand && cand.answer !== fact.answer && !seenExpr[cand.expr] && !seenAns[String(cand.answer)]) {
        seenExpr[cand.expr] = true; seenAns[String(cand.answer)] = true; out.push(cand.expr);
      }
    }
    var bump = 1;
    while (out.length < 3 && bump < 20) {
      var ba = fact.op === '/' ? fact.a + bump * Math.max(1, fact.b) : fact.a + bump;
      var bCand = parseMathFact(ba + ' ' + sym + ' ' + Math.max(1, fact.b));
      bump += 1;
      if (bCand && bCand.answer !== fact.answer && !seenExpr[bCand.expr]) { seenExpr[bCand.expr] = true; out.push(bCand.expr); }
    }
    return out;
  }

  function makeMathDistractors(fact, rng) {
    var ans = fact.answer, out = [], seen = Object.create(null); seen[String(ans)] = true;
    shuffle([1, -1, 2, -2, 3, 10, -10], rng).forEach(function (d) { var cand = ans + d; if (cand >= 0 && !seen[String(cand)] && out.length < 3) { seen[String(cand)] = true; out.push(String(cand)); } });
    var bump = 1;
    while (out.length < 3) { var alt = ans + bump++; if (!seen[String(alt)]) { seen[String(alt)] = true; out.push(String(alt)); } }
    return out;
  }

  function categoryForWord(word) {
    var w = String(word || '').toLowerCase();
    for (var i = 0; i < CHARM_CATEGORIES.length; i++) if (CHARM_CATEGORIES[i].words.indexOf(w) >= 0) return CHARM_CATEGORIES[i].id;
    return 'tile';
  }

  function detectPhonicsSortBins(words) {
    var hits = { sh: 0, ch: 0, th: 0, wh: 0 };
    words.forEach(function (w) { if (w.indexOf('sh') >= 0) hits.sh += 1; if (w.indexOf('ch') >= 0) hits.ch += 1; if (w.indexOf('th') >= 0) hits.th += 1; if (w.indexOf('wh') >= 0) hits.wh += 1; });
    var active = ['sh', 'ch', 'th', 'wh'].filter(function (d) { return hits[d] >= 1; });
    if (active.length >= 2) {
      var bins = active.slice(0, 2).map(function (d) { return { id: 'dg-' + d, label: 'Has "' + d + '"', test: function (w) { return w.indexOf(d) >= 0; } }; });
      if (words.some(function (w) { return !bins[0].test(w) && !bins[1].test(w); })) bins.push({ id: 'dg-other', label: 'Other words', test: function (w) { return !bins[0].test(w) && !bins[1].test(w); } });
      return bins;
    }
    var vtDefs = [
      { id: 'vt-a', label: 'Long a (ai / ay)', re: /(?:ai|ay)/ },
      { id: 'vt-e', label: 'Long e (ee / ea)', re: /(?:ee|ea)/ },
      { id: 'vt-o', label: 'Long o (oa / ow)', re: /(?:oa|ow)/ },
      { id: 'vt-oo', label: 'Vowel team (oo)', re: /oo/ }
    ];
    var activeVt = vtDefs.filter(function (def) { return words.some(function (w) { return def.re.test(w); }); });
    if (activeVt.length >= 2) {
      var vBins = activeVt.slice(0, 2).map(function (def) { return { id: def.id, label: def.label, test: function (w) { return def.re.test(w); } }; });
      if (words.some(function (w) { return !vBins[0].test(w) && !vBins[1].test(w); })) vBins.push({ id: 'vt-other', label: 'Other vowel team', test: function (w) { return !vBins[0].test(w) && !vBins[1].test(w); } });
      return vBins;
    }
    var rcDefs = [
      { id: 'rc-ar', label: 'Bossy-r (ar)', re: /ar/ },
      { id: 'rc-or', label: 'Bossy-r (or)', re: /or/ },
      { id: 'rc-er', label: 'Bossy-r (er / ir / ur)', re: /(?:er|ir|ur)/ }
    ];
    var activeRc = rcDefs.filter(function (def) { return words.some(function (w) { return def.re.test(w); }); });
    if (activeRc.length >= 2) {
      var rBins = activeRc.slice(0, 2).map(function (def) { return { id: def.id, label: def.label, test: function (w) { return def.re.test(w); } }; });
      if (words.some(function (w) { return !rBins[0].test(w) && !rBins[1].test(w); })) rBins.push({ id: 'rc-other', label: 'Other r-vowel', test: function (w) { return !rBins[0].test(w) && !rBins[1].test(w); } });
      return rBins;
    }
    var dpDefs = [
      { id: 'dp-oi', label: 'Has "oi / oy"', re: /(?:oi|oy)/ },
      { id: 'dp-ou', label: 'Has "ou / ow"', re: /(?:ou|ow)/ }
    ];
    var activeDp = dpDefs.filter(function (def) { return words.some(function (w) { return def.re.test(w); }); });
    if (activeDp.length >= 2) {
      var dBins = activeDp.slice(0, 2).map(function (def) { return { id: def.id, label: def.label, test: function (w) { return def.re.test(w); } }; });
      if (words.some(function (w) { return !dBins[0].test(w) && !dBins[1].test(w); })) dBins.push({ id: 'dp-other', label: 'Other words', test: function (w) { return !dBins[0].test(w) && !dBins[1].test(w); } });
      return dBins;
    }
    var silentE = words.filter(function (w) { return /[^e]e$/.test(w) && w.length >= 4; }).length;
    if (silentE >= 1 && silentE < words.length) {
      return [{ id: 'vce-yes', label: 'Silent-e word', test: function (w) { return /[^e]e$/.test(w) && w.length >= 4; } }, { id: 'vce-no', label: 'Short / no silent-e', test: function (w) { return !(/[^e]e$/.test(w) && w.length >= 4); } }];
    }
    var blDefs = [
      { id: 'bl-l', label: 'Starts with l-blend', re: /^(?:bl|cl|fl|gl|pl|sl)/ },
      { id: 'bl-r', label: 'Starts with r-blend', re: /^(?:br|cr|dr|fr|gr|pr|tr)/ },
      { id: 'bl-s', label: 'Starts with s-blend', re: /^(?:sc|sk|sm|sn|sp|st|sw)/ }
    ];
    var activeBl = blDefs.filter(function (def) { return words.some(function (w) { return def.re.test(w); }); });
    if (activeBl.length >= 2) {
      var bBins = activeBl.slice(0, 2).map(function (def) { return { id: def.id, label: def.label, test: function (w) { return def.re.test(w); } }; });
      if (words.some(function (w) { return !bBins[0].test(w) && !bBins[1].test(w); })) bBins.push({ id: 'bl-other', label: 'Other blend / word', test: function (w) { return !bBins[0].test(w) && !bBins[1].test(w); } });
      return bBins;
    }
    var hasRcAny = words.some(function (w) { return /(?:ar|er|ir|or|ur)/.test(w); });
    if (hasRcAny && words.some(function (w) { return !/(?:ar|er|ir|or|ur)/.test(w); })) {
      return [
        { id: 'rc-yes', label: 'Has r-vowel (ar/er/or)', test: function (w) { return /(?:ar|er|ir|or|ur)/.test(w); } },
        { id: 'rc-no', label: 'No r-vowel', test: function (w) { return !/(?:ar|er|ir|or|ur)/.test(w); } }
      ];
    }
    var midVowel = function (w) { var m = /[aeiou]/.exec(w); return m ? m[0] : ''; };
    var counts = Object.create(null);
    words.forEach(function (w) { var v = midVowel(w); if (v) counts[v] = (counts[v] || 0) + 1; });
    var top = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a] || a.localeCompare(b); });
    if (top.length >= 2) return [{ id: 'vw-' + top[0], label: 'Vowel "' + top[0] + '"', test: function (w) { return midVowel(w) === top[0]; } }, { id: 'vw-other', label: 'Other vowel', test: function (w) { return midVowel(w) !== top[0]; } }];
    return [{ id: 'len-short', label: '4 letters or fewer', test: function (w) { return w.length <= 4; } }, { id: 'len-long', label: '5 letters or more', test: function (w) { return w.length >= 5; } }];
  }

  function makeMissingGraphemeTrial(word, rng, pool, hasAudio) {
    var lower = String(word || '').toLowerCase();
    var parts = splitWordGraphemes(lower), idx = parts.length >= 3 ? 1 : (parts.length - 1);
    for (var i = 0; i < parts.length; i++) if (/^(?:sh|ch|th|wh|ck|ee|ea|oa|ai|ay|oo|oi|oy|ou|ow|ar|er|ir|or|ur|[aeiou])$/.test(parts[i])) { idx = i; break; }
    var target = parts[idx], masked = parts.map(function (p, i) { return i === idx ? '___' : p; }).join('');
    var altPool = /^(?:ar|er|ir|or|ur)$/.test(target)
      ? ['ar', 'er', 'ir', 'or', 'ur']
      : (/^(?:oi|oy|ou|ow)$/.test(target)
        ? ['oi', 'oy', 'ou', 'ow']
        : (/^(?:ee|ea|oa|ai|ay|oo)$/.test(target)
          ? ['ee', 'ea', 'oa', 'ai', 'ay', 'oo']
          : ((target.length === 1 && !/[aeiou]/.test(target)) ? ['m', 's', 't', 'p', 'b', 'd', 'n', 'r', 'l'] : ['sh', 'ch', 'th', 'ck', 'a', 'e', 'i', 'o', 'u'])));
    var choices = [target];
    shuffle(altPool, rng).forEach(function (g) { if (choices.length < 4 && choices.indexOf(g) < 0 && g !== target) choices.push(g); });
    var prompt;
    if (hasAudio) {
      prompt = 'Listen and choose the missing letters to light the lantern (' + masked + ').';
    } else if (WORD_CLUES[lower]) {
      prompt = 'Light the lantern: ' + WORD_CLUES[lower] + ' (' + masked + ').';
    } else {
      var neighbors = [], seen = Object.create(null);
      (Array.isArray(pool) ? pool : []).concat(REAL_WORD_BANK).forEach(function (raw) {
        var w = String(raw || '').toLowerCase();
        if (!w || w === lower || seen[w] || BAD_ONSET_RE.test(w)) return;
        seen[w] = true;
        var diff = graphemeDiffInfo(w, lower);
        if (diff.dist === 1 && diff.from && diff.to) neighbors.push({ base: w, from: diff.from });
      });
      if (neighbors.length) {
        var pick = neighbors[Math.floor(rng() * neighbors.length)];
        prompt = 'Build a new word from "' + pick.base + '" by swapping "' + pick.from + '" to complete ' + masked + '.';
      } else {
        prompt = 'Say each sound carefully to complete the lantern sign: ' + masked + '.';
      }
    }
    return { activity: 'missing_letter', scene: 'lantern', word: lower, masked: masked, target: target, choices: shuffle(choices, rng), prompt: prompt, hint: 'Say the clue word slowly and listen for the missing sound at ' + masked + '.', charm: categoryForWord(lower) };
  }

  function countPlacedInRoom(placed, room) { return Object.keys(placed || {}).filter(function (z) { return ZONE_BY_ID[z] && ZONE_BY_ID[z].room === room && placed[z] && ITEM_BY_ID[placed[z].itemId]; }).length; }
  function countAllPlaced(placed) { return countPlacedInRoom(placed, 'cottage') + countPlacedInRoom(placed, 'porch') + countPlacedInRoom(placed, 'observatory'); }
  function getCottageChapter(cottageState) {
    var total = cottageState ? countAllPlaced(cottageState.placed) : 0;
    var active = COTTAGE_CHAPTERS[0];
    for (var i = 0; i < COTTAGE_CHAPTERS.length; i++) if (total >= COTTAGE_CHAPTERS[i].min) active = COTTAGE_CHAPTERS[i];
    return { num: active.num, title: active.title, note: active.note, totalPlaced: total };
  }
  function isPorchUnlocked(cottage) { return !!(cottage && (countPlacedInRoom(cottage.placed, 'cottage') >= 3 || (cottage.unlockedIds || []).some(function (id) { return ITEM_BY_ID[id] && ITEM_BY_ID[id].room === 'porch'; }))); }
  function isObservatoryUnlocked(cottage) { return !!(cottage && (countAllPlaced(cottage.placed) >= 6 || (cottage.unlockedIds || []).some(function (id) { return ITEM_BY_ID[id] && ITEM_BY_ID[id].room === 'observatory'; }))); }

  function createStoryRun(config) {
    var cfg = config && typeof config === 'object' ? config : {};
    var subject = cfg.subject === 'math' ? 'math' : (cfg.subject === 'vocab' ? 'vocab' : 'phonics');
    var seedRaw = cfg.seed != null && String(cfg.seed).trim() !== '' ? String(cfg.seed).trim() : 'wordwright-1';
    var seed = hashSeed(seedRaw), rng = mulberry32(seed);
    var weather = WEATHER_MOODS[seed % WEATHER_MOODS.length];
    var visitor = VILLAGE_VISITORS[Math.floor(rng() * VILLAGE_VISITORS.length)];
    var opening = PIP_OPENINGS[Math.floor(rng() * PIP_OPENINGS.length)];
    var unlocked = Array.isArray(cfg.unlockedIds) ? cfg.unlockedIds : [];
    var indoorDone = unlocked.filter(function (id) { return ITEM_BY_ID[id] && ITEM_BY_ID[id].room === 'cottage'; }).length;
    var eligiblePool = CRAFT_ITEMS.filter(function (it) {
      if (it.room === 'porch' && indoorDone < 3) return false;
      if (it.room === 'observatory' && unlocked.length < 6) return false;
      return unlocked.indexOf(it.id) < 0;
    });
    if (!eligiblePool.length) eligiblePool = CRAFT_ITEMS.filter(function (it) { return unlocked.indexOf(it.id) < 0; });
    var rewardPool = eligiblePool.length ? eligiblePool : CRAFT_ITEMS;
    var rewardIdx = Math.floor(rng() * rewardPool.length);
    var reward = rewardPool[rewardIdx];
    var rewardOptions = [reward];
    if (rewardPool.length > 1) rewardOptions.push(rewardPool[(rewardIdx + 1) % rewardPool.length]);
    var learner = cleanStr(cfg.learner || '', 40);
    var title = cleanStr(cfg.title || (subject === 'math' ? 'Harbor Math Errand' : (subject === 'vocab' ? 'Village Word Errand' : 'Brook Trail Errand')), 64);

    var pictures = Object.create(null), audioClips = Object.create(null);
    if (cfg.pictures && typeof cfg.pictures === 'object') Object.keys(cfg.pictures).forEach(function (k) { if (!PROTO_BLOCK[k]) { var u = safeImageUri(cfg.pictures[k]); if (u) pictures[k.toLowerCase()] = u; } });
    if (cfg.audioClips && typeof cfg.audioClips === 'object') Object.keys(cfg.audioClips).forEach(function (k) { if (!PROTO_BLOCK[k]) { var a = safeAudioUri(cfg.audioClips[k]); if (a) audioClips[k.toLowerCase()] = a; } });

    var prev = Array.isArray(cfg.previousRoute) ? cfg.previousRoute : [];
    var routeStop1 = cfg.route === 'classic' ? 'brook' : (cfg.stop1 === 'train' || cfg.stop1 === 'brook' ? cfg.stop1 : (prev[0] === 'brook' ? 'train' : (prev[0] === 'train' ? 'brook' : (rng() < 0.5 ? 'brook' : 'train'))));
    var routeStop2 = cfg.route === 'classic' ? 'crates' : (cfg.stop2 === 'garden' || cfg.stop2 === 'crates' ? cfg.stop2 : (prev[1] === 'crates' ? 'garden' : (prev[1] === 'garden' ? 'crates' : (rng() < 0.5 ? 'crates' : 'garden'))));

    var sourceItems, scenes = [];
    var vocabEntriesMap = null;
    if (subject === 'math') {
      var facts = parseMathList(cfg.items || cfg.words); sourceItems = facts.map(function (f) { return f.expr; });
      var s1F = shuffle(facts, rng).slice(0, Math.min(4, facts.length));
      var s2F = shuffle(facts, rng).slice(0, Math.min(4, facts.length));
      var s3F = shuffle(facts, rng).slice(0, Math.min(2, facts.length));
      if (routeStop1 === 'train') {
        scenes.push({ id: 'train', title: 'Meadow Word Express', subtitle: 'Couple the rail car that matches each engine number.', trials: s1F.map(function (f) {
          var choices = shuffle([f.expr].concat(makeMathExprDistractors(f, facts, rng)), rng);
          return { activity: 'math_rehearsal', scene: 'train', word: f.expr, masked: 'Engine #' + f.answerText, target: f.expr, choices: choices, prompt: 'Which rail car equals ' + f.answerText + '?', hint: 'Check each car sum or product to reach ' + f.answerText + '.', charm: 'travel', audioUri: audioClips[f.expr.toLowerCase()] || '' };
        }) });
      } else {
        scenes.push({ id: 'brook', title: 'Stepping-Stone Brook', subtitle: 'Cross the stream by choosing the matching answer stone.', trials: s1F.map(function (f) {
          return { activity: 'math_rehearsal', scene: 'brook', word: f.expr, target: f.answerText, choices: shuffle([f.answerText].concat(makeMathDistractors(f, rng)), rng), prompt: 'Tap the stone that equals ' + f.expr + '.', hint: 'Solve ' + f.expr + ' step by step.', charm: 'star', audioUri: audioClips[f.expr.toLowerCase()] || '' };
        }) });
      }
      if (routeStop2 === 'garden') {
        scenes.push({ id: 'garden', title: 'Orchard Basket Harvest', subtitle: 'Pick the orchard basket matching each math total.', trials: s2F.map(function (f) {
          return { activity: 'math_rehearsal', scene: 'garden', word: f.expr, target: f.answerText, choices: shuffle([f.answerText].concat(makeMathDistractors(f, rng)), rng), prompt: 'Pick the harvest apple that equals ' + f.expr + '.', hint: 'Double-check ' + f.expr + '.', charm: 'food', audioUri: audioClips[f.expr.toLowerCase()] || '' };
        }) });
      } else {
        var mBins = [{ id: 'lt10', label: 'Less than 10', test: function (f) { return f.answer < 10; } }, { id: 'eq10', label: 'Makes 10', test: function (f) { return f.answer === 10; } }, { id: 'gt10', label: 'More than 10', test: function (f) { return f.answer > 10; } }];
        var activeM = mBins.filter(function (b) { return s2F.some(b.test); });
        var allOps = s2F.map(function (f) { return f.op; });
        var sameOp = allOps.length && allOps.every(function (op) { return op === allOps[0]; }) ? allOps[0] : '';
        var parityWord = sameOp === '/' ? 'quotient' : (sameOp === '*' ? 'product' : (sameOp === '-' ? 'difference' : 'answer'));
        var parityMixed = s2F.some(function (f) { return f.answer % 2 === 0; }) && s2F.some(function (f) { return f.answer % 2 !== 0; });
        var split25 = s2F.some(function (f) { return f.answer <= 25; }) && s2F.some(function (f) { return f.answer > 25; });
        var firstSplit = s2F.some(function (f) { return f.a <= 5; }) && s2F.some(function (f) { return f.a > 5; });
        var defs, pickBinId, makeBinHint;
        if (activeM.length >= 2) {
          defs = activeM.map(function (b) { return { id: b.id, label: b.label }; });
          pickBinId = function (f) { return f.answer < 10 ? 'lt10' : (f.answer === 10 ? 'eq10' : 'gt10'); };
          makeBinHint = function (f) { return 'Work out ' + f.expr + ' first, then decide which dock bin fits that ' + parityWord + '.'; };
        } else if (parityMixed) {
          defs = [{ id: 'even', label: 'Even ' + parityWord }, { id: 'odd', label: 'Odd ' + parityWord }];
          pickBinId = function (f) { return f.answer % 2 === 0 ? 'even' : 'odd'; };
          makeBinHint = function (f) { return 'Work out ' + f.expr + ' first, then decide which dock bin fits that ' + parityWord + '.'; };
        } else if (sameOp === '*' && split25) {
          defs = [{ id: 'le25', label: '25 or less' }, { id: 'gt25', label: 'More than 25' }];
          pickBinId = function (f) { return f.answer <= 25 ? 'le25' : 'gt25'; };
          makeBinHint = function (f) { return 'Estimate or multiply ' + f.expr + ' — is the product 25 or less, or more than 25?'; };
        } else if (firstSplit) {
          defs = [{ id: 'a-le5', label: 'Starts with 5 or less' }, { id: 'a-gt5', label: 'Starts with 6 or more' }];
          pickBinId = function (f) { return f.a <= 5 ? 'a-le5' : 'a-gt5'; };
          makeBinHint = function (f) { return 'Look at the first number in ' + f.expr + ' — is it 5 or less, or 6 or more?'; };
        } else {
          defs = [{ id: 'even', label: 'Even ' + parityWord }, { id: 'odd', label: 'Odd ' + parityWord }];
          pickBinId = function (f) { return f.answer % 2 === 0 ? 'even' : 'odd'; };
          makeBinHint = function (f) { return 'Work out ' + f.expr + ' first, then decide which dock bin fits that ' + parityWord + '.'; };
        }
        scenes.push({ id: 'crates', title: 'Harbor Crate Dock', subtitle: 'Load each crate into the right dock bin.', bins: defs, trials: s2F.map(function (f) {
          return { activity: 'math_rehearsal', scene: 'crates', word: f.expr, target: pickBinId(f), choices: defs.map(function (b) { return b.id; }), prompt: 'Sort crate "' + f.expr + '" into the matching bin.', hint: makeBinHint(f), charm: 'lamp', audioUri: audioClips[f.expr.toLowerCase()] || '' };
        }) });
      }
      scenes.push({ id: 'lantern', title: 'Lantern Signpost & Campfire', subtitle: 'Finish the final lantern posts (plus any satchel firm-up items).', trials: s3F.map(function (f) {
        return { activity: 'math_rehearsal', scene: 'lantern', word: f.expr, masked: f.expr + ' = ___', target: f.answerText, choices: shuffle([f.answerText].concat(makeMathDistractors(f, rng)), rng), prompt: 'Light the lantern: ' + f.expr + ' = ?', hint: 'Double-check your strategy for ' + f.expr + '.', charm: 'lamp', audioUri: audioClips[f.expr.toLowerCase()] || '' };
      }) });
    } else if (subject === 'vocab') {
      var entries = parseVocabList(cfg.words || cfg.items); sourceItems = entries.map(function (e) { return e.word; }); vocabEntriesMap = entries.slice();
      var s1V = shuffle(entries, rng).slice(0, Math.min(4, entries.length));
      var s2V = shuffle(entries, rng).slice(0, Math.min(4, entries.length));
      var s3V = shuffle(entries, rng).slice(0, Math.min(2, entries.length));
      if (routeStop1 === 'train') {
        scenes.push({ id: 'train', title: 'Meadow Word Express', subtitle: 'Match each clue on the locomotive to the right word car.', trials: s1V.map(function (e) {
          var others = shuffle(entries.filter(function (o) { return o.word !== e.word; }), rng).slice(0, 3);
          return { activity: 'vocab_word', scene: 'train', word: e.word, masked: e.def, target: e.word, choices: shuffle([e.word].concat(others.map(function (o) { return o.word; })), rng), prompt: 'Which rail car matches this meaning?', hint: 'Sentence clue: ' + e.blank, vocabDef: e.def, vocabBlank: e.blank, charm: categoryForWord(e.word), pictureAfter: pictures[e.word] || '', audioUri: audioClips[e.word] || '' };
        }) });
      } else {
        scenes.push({ id: 'brook', title: 'Stepping-Stone Brook', subtitle: 'Match each vocabulary word to its meaning stone.', trials: s1V.map(function (e) {
          var others = shuffle(entries.filter(function (o) { return o.word !== e.word; }), rng).slice(0, 3);
          return { activity: 'vocab_meaning', scene: 'brook', word: e.word, target: e.def, choices: shuffle([e.def].concat(others.map(function (o) { return o.def; })), rng), prompt: 'Which meaning matches "' + e.word + '"?', hint: 'Think of how "' + e.word + '" is used: ' + e.blank.replace('___', e.word), vocabDef: e.def, vocabBlank: e.blank, charm: categoryForWord(e.word), pictureAfter: pictures[e.word] || '', audioUri: audioClips[e.word] || '' };
        }) });
      }
      if (routeStop2 === 'garden') {
        scenes.push({ id: 'garden', title: 'Orchard Basket Harvest', subtitle: 'Harvest the matching meaning for each orchard word.', trials: s2V.map(function (e) {
          var others = shuffle(entries.filter(function (o) { return o.word !== e.word; }), rng).slice(0, 3);
          return { activity: 'vocab_meaning', scene: 'garden', word: e.word, target: e.def, choices: shuffle([e.def].concat(others.map(function (o) { return o.def; })), rng), prompt: 'Harvest the meaning for "' + e.word + '".', hint: 'Sentence clue: ' + e.blank, vocabDef: e.def, vocabBlank: e.blank, charm: categoryForWord(e.word), pictureAfter: pictures[e.word] || '', audioUri: audioClips[e.word] || '' };
        }) });
      } else {
        var morphCount = s2V.filter(function (e) { return !!MORPH_PARTS_BY_WORD[e.word]; }).length;
        var hasPre = s2V.filter(function (e) { return /^(?:un|re|pre|dis|in)/.test(e.word); }).length;
        var proc = s2V.filter(function (e) { return e.group === 'action' || e.group === 'process'; }).length;
        var vBinMode = (morphCount >= 2 && hasPre >= 1 && hasPre < s2V.length) ? 'prefix' : ((proc >= 1 && proc < s2V.length) ? 'kind' : 'length');
        var vBins = vBinMode === 'prefix'
          ? [{ id: 'm-pre', label: 'Has prefix (un-/re-/pre-/dis-/in-)', test: function (e) { return /^(?:un|re|pre|dis|in)/.test(e.word); } }, { id: 'm-root', label: 'Root or suffix only', test: function (e) { return !/^(?:un|re|pre|dis|in)/.test(e.word); } }]
          : (vBinMode === 'kind'
            ? [{ id: 'v-proc', label: 'Action or process', test: function (e) { return e.group === 'action' || e.group === 'process'; } }, { id: 'v-thing', label: 'Thing or place', test: function (e) { return e.group !== 'action' && e.group !== 'process'; } }]
            : [{ id: 'v-short', label: '6 letters or fewer', test: function (e) { return e.word.length <= 6; } }, { id: 'v-long', label: '7 letters or more', test: function (e) { return e.word.length >= 7; } }]);
        scenes.push({ id: 'crates', title: 'Harbor Crate Dock', subtitle: 'Sort each vocabulary crate into the matching harbor bin.', bins: vBins.map(function (b) { return { id: b.id, label: b.label }; }), trials: s2V.map(function (e) {
          var vHint = vBinMode === 'prefix'
            ? ('Check the beginning of "' + e.word + '" — does it start with a prefix like un-, re-, pre-, dis-, or in-?')
            : (vBinMode === 'kind'
              ? ('Think about whether "' + e.word + '" names an action or process, or a thing or place.')
              : ('Count the letters in "' + e.word + '" — 6 letters or fewer, or 7 letters or more?'));
          return { activity: 'vocab_word', scene: 'crates', word: e.word, target: vBins[0].test(e) ? vBins[0].id : vBins[1].id, choices: vBins.map(function (b) { return b.id; }), prompt: 'Sort "' + e.word + '" (' + e.def + ').', hint: vHint, vocabDef: e.def, vocabBlank: e.blank, charm: categoryForWord(e.word), pictureAfter: pictures[e.word] || '', audioUri: audioClips[e.word] || '' };
        }) });
      }
      scenes.push({ id: 'lantern', title: 'Lantern Signpost & Campfire', subtitle: 'Choose the best word to complete each signpost sentence.', trials: s3V.map(function (e) {
        var others = shuffle(entries.filter(function (o) { return o.word !== e.word; }), rng).slice(0, 3);
        return { activity: 'vocab_blank', scene: 'lantern', word: e.word, masked: e.blank, target: e.word, choices: shuffle([e.word].concat(others.map(function (o) { return o.word; })), rng), prompt: 'Which word fits the signpost blank?', hint: 'Meaning clue: ' + e.def, vocabDef: e.def, vocabBlank: e.blank, charm: categoryForWord(e.word), audioUri: audioClips[e.word] || '' };
      }) });
    } else {
      var words = parseWordsList(cfg.words || cfg.items); sourceItems = words.slice();
      var s1W = shuffle(words, rng).slice(0, Math.min(4, words.length));
      var s2W = shuffle(words, rng).slice(0, Math.min(4, words.length));
      var s3W = shuffle(words, rng).slice(0, Math.min(2, words.length));
      if (routeStop1 === 'train') {
        scenes.push({ id: 'train', title: 'Meadow Word Express', subtitle: 'Blend the sounds on the locomotive to couple the matching word car.', trials: s1W.map(function (w) {
          var blended = splitWordGraphemes(w).join(' \u00b7 ');
          return { activity: 'blending', scene: 'train', word: w, masked: blended, target: w, choices: shuffle([w].concat(makePhonicsDistractors(w, words, rng)), rng), prompt: 'Blend the sounds and pick the matching word car.', hint: 'Slide the sound tiles together from left to right without pausing.', charm: categoryForWord(w), pictureAfter: pictures[w] || '', audioUri: audioClips[w] || '' };
        }) });
      } else {
        scenes.push({ id: 'brook', title: 'Stepping-Stone Brook', subtitle: 'Read the sound clue first, then tap the matching stone. Pictures appear after you solve it.', trials: s1W.map(function (w) {
          var hasAud = !!(audioClips[w] && safeAudioUri(audioClips[w]));
          var clueInfo = buildPhonicsClueInfo(w, words, rng, 'stone', hasAud);
          return { activity: 'decoding', scene: 'brook', word: w, target: w, choices: shuffle([w].concat(makePhonicsDistractors(w, words, rng)), rng), prompt: clueInfo.prompt, clueWord: clueInfo.clueWord, swapFrom: clueInfo.swapFrom || '', swapTo: clueInfo.swapTo || '', soundBlendFallback: !!clueInfo.soundBlendFallback, hint: 'This word has ' + splitWordGraphemes(w).length + ' sound parts. Say the clue word slowly, make the swap, and listen for the sound that changed.', charm: categoryForWord(w), pictureAfter: pictures[w] || '', audioUri: audioClips[w] || '' };
        }) });
      }
      if (routeStop2 === 'garden') {
        scenes.push({ id: 'garden', title: 'Orchard Basket Harvest', subtitle: 'Use the sound clue to pick the matching harvest apple.', trials: s2W.map(function (w) {
          var hasAud = !!(audioClips[w] && safeAudioUri(audioClips[w]));
          var clueInfo = buildPhonicsClueInfo(w, words, rng, 'apple', hasAud);
          return { activity: 'decoding', scene: 'garden', word: w, target: w, choices: shuffle([w].concat(makePhonicsDistractors(w, words, rng)), rng), prompt: clueInfo.prompt, clueWord: clueInfo.clueWord, swapFrom: clueInfo.swapFrom || '', swapTo: clueInfo.swapTo || '', soundBlendFallback: !!clueInfo.soundBlendFallback, hint: 'This word has ' + splitWordGraphemes(w).length + ' sound parts. Say the clue word slowly, make the swap, and listen for the sound that changed.', charm: categoryForWord(w), pictureAfter: pictures[w] || '', audioUri: audioClips[w] || '' };
        }) });
      } else {
        var sortBins = detectPhonicsSortBins(s2W);
        scenes.push({ id: 'crates', title: 'Harbor Crate Dock', subtitle: 'Sort each wooden word crate into the matching harbor bin.', bins: sortBins.map(function (b) { return { id: b.id, label: b.label }; }), trials: s2W.map(function (w) {
          var matched = sortBins[sortBins.length - 1];
          for (var i = 0; i < sortBins.length; i++) if (sortBins[i].test(w)) { matched = sortBins[i]; break; }
          return { activity: 'sound_sort', scene: 'crates', word: w, target: matched.id, choices: sortBins.map(function (b) { return b.id; }), prompt: 'Sort "' + w + '" into the matching crate bin.', hint: 'Look closely at the spelling pattern inside "' + w + '" and compare it to each bin label.', charm: categoryForWord(w), pictureAfter: pictures[w] || '', audioUri: audioClips[w] || '' };
        }) });
      }
      scenes.push({ id: 'lantern', title: 'Lantern Signpost & Campfire', subtitle: 'Complete the road signpost letters (plus any satchel firm-up words).', trials: s3W.map(function (w) { var hasAud = !!(audioClips[w] && safeAudioUri(audioClips[w])); var tr = makeMissingGraphemeTrial(w, rng, words, hasAud); tr.audioUri = audioClips[w] || ''; return tr; }) });
    }

    return {
      id: 'story-trail-' + subject + '-' + seed, title: title, subject: subject, seedRaw: seedRaw, seed: seed, learner: learner,
      words: sourceItems, vocabEntries: vocabEntriesMap, weather: weather, visitor: visitor, opening: opening, reward: reward, rewardOptions: rewardOptions,
      route: [routeStop1, routeStop2, 'lantern'], scenes: scenes, homeLang: HOME_ENCOURAGEMENT[cfg.homeLang] ? cfg.homeLang : ''
    };
  }

  function buildCharmSvg(doc, charm, size) {
    var s = size || 28, svg = svgEl(doc, 'svg', { viewBox: '0 0 32 32', width: s, height: s, 'aria-hidden': 'true', focusable: 'false', class: 'st-charm-svg' });
    svg.appendChild(svgEl(doc, 'circle', { cx: 16, cy: 16, r: 14, fill: '#FBF4E2', stroke: '#4A3828', 'stroke-width': 2 }));
    if (charm === 'animal') {
      svg.appendChild(svgEl(doc, 'polygon', { points: '9,14 12,7 16,12', fill: '#C97B42', stroke: '#4A3828', 'stroke-width': 1.4 }));
      svg.appendChild(svgEl(doc, 'polygon', { points: '23,14 20,7 16,12', fill: '#C97B42', stroke: '#4A3828', 'stroke-width': 1.4 }));
      svg.appendChild(svgEl(doc, 'circle', { cx: 16, cy: 18, r: 7, fill: '#D98E54', stroke: '#4A3828', 'stroke-width': 1.4 }));
    } else if (charm === 'nature' || charm === 'leaf' || charm === 'flower') {
      svg.appendChild(svgEl(doc, 'path', { d: 'M16 24 C10 21, 9 12, 16 7 C23 12, 22 21, 16 24 Z', fill: '#6FA068', stroke: '#2F4E30', 'stroke-width': 1.5 }));
      svg.appendChild(svgEl(doc, 'line', { x1: 16, y1: 10, x2: 16, y2: 24, stroke: '#2F4E30', 'stroke-width': 1.4 }));
    } else if (charm === 'food' || charm === 'mug' || charm === 'kettle') {
      svg.appendChild(svgEl(doc, 'rect', { x: 9, y: 12, width: 12, height: 11, rx: 3, fill: '#C46C49', stroke: '#4A3828', 'stroke-width': 1.5 }));
      svg.appendChild(svgEl(doc, 'path', { d: 'M21 15 h3 a2 2 0 0 1 0 5 h-3', fill: 'none', stroke: '#4A3828', 'stroke-width': 1.5 }));
    } else if (charm === 'home') {
      svg.appendChild(svgEl(doc, 'polygon', { points: '8,16 16,8 24,16', fill: '#B66348', stroke: '#4A3828', 'stroke-width': 1.4, 'stroke-linejoin': 'round' }));
      svg.appendChild(svgEl(doc, 'rect', { x: 10, y: 15, width: 12, height: 10, rx: 1, fill: '#F0E4C8', stroke: '#4A3828', 'stroke-width': 1.4 }));
      svg.appendChild(svgEl(doc, 'rect', { x: 14, y: 19, width: 4, height: 6, fill: '#7B5030' }));
      svg.appendChild(svgEl(doc, 'rect', { x: 18, y: 17, width: 2.5, height: 2.5, fill: '#F2C96B' }));
    } else if (charm === 'travel' || charm === 'star') {
      svg.appendChild(svgEl(doc, 'polygon', { points: '16,6 19,12.5 26,13 20.5,17.5 22.2,24.5 16,20.8 9.8,24.5 11.5,17.5 6,13 13,12.5', fill: '#E8B84F', stroke: '#5C4018', 'stroke-width': 1.4 }));
    } else {
      svg.appendChild(svgEl(doc, 'path', { d: 'M9 22 C13 19, 17 11, 22 7 C21 13, 18 18, 12 22 Z', fill: '#F2D68A', stroke: '#4A3828', 'stroke-width': 1.4, 'stroke-linejoin': 'round' }));
      svg.appendChild(svgEl(doc, 'line', { x1: 8, y1: 23, x2: 20, y2: 11, stroke: '#7B5030', 'stroke-width': 1.4, 'stroke-linecap': 'round' }));
      svg.appendChild(svgEl(doc, 'circle', { cx: 22, cy: 20, r: 3.2, fill: '#C46C49', stroke: '#4A3828', 'stroke-width': 1.2 }));
    }
    return svg;
  }

  function buildCompanionSvg(doc, companionId, pose) {
    var comp = COMPANION_BY_ID[companionId] || COMPANIONS[0], p = pose || 'curious';
    var svg = svgEl(doc, 'svg', { viewBox: '0 0 96 96', width: 88, height: 88, class: 'st-pip-svg st-comp-' + comp.id + ' st-pip-' + p, role: 'img', 'aria-label': comp.name + ' (' + p + ')' });
    if (comp.id === 'bramble') {
      svg.appendChild(svgEl(doc, 'ellipse', { cx: 48, cy: 62, rx: 25, ry: 26, fill: '#7D5B3E', stroke: '#3B281B', 'stroke-width': 2 }));
      svg.appendChild(svgEl(doc, 'ellipse', { cx: 48, cy: 67, rx: 16, ry: 17, fill: '#EFE3CA' }));
      svg.appendChild(svgEl(doc, 'polygon', { points: '28,36 26,18 42,29', fill: '#63462E', stroke: '#3B281B', 'stroke-width': 1.8 }));
      svg.appendChild(svgEl(doc, 'polygon', { points: '68,36 70,18 54,29', fill: '#63462E', stroke: '#3B281B', 'stroke-width': 1.8 }));
      svg.appendChild(svgEl(doc, 'circle', { cx: 38, cy: 42, r: 9, fill: '#FBF4E2', stroke: '#3B281B', 'stroke-width': 2 }));
      svg.appendChild(svgEl(doc, 'circle', { cx: 58, cy: 42, r: 9, fill: '#FBF4E2', stroke: '#3B281B', 'stroke-width': 2 }));
      svg.appendChild(svgEl(doc, 'line', { x1: 47, y1: 42, x2: 49, y2: 42, stroke: '#3B281B', 'stroke-width': 2 }));
      svg.appendChild(svgEl(doc, 'polygon', { points: '44,49 52,49 48,57', fill: '#E4A53C', stroke: '#3B281B', 'stroke-width': 1.5 }));
      svg.appendChild(svgEl(doc, 'polygon', { points: '38,60 48,64 38,68', fill: '#4C728A' }));
      svg.appendChild(svgEl(doc, 'polygon', { points: '58,60 48,64 58,68', fill: '#4C728A' }));
    } else if (comp.id === 'clover') {
      svg.appendChild(svgEl(doc, 'ellipse', { cx: 36, cy: 20, rx: 7, ry: 17, fill: '#E8DCC8', stroke: '#4A3828', 'stroke-width': 2 }));
      svg.appendChild(svgEl(doc, 'ellipse', { cx: 60, cy: 20, rx: 7, ry: 17, fill: '#E8DCC8', stroke: '#4A3828', 'stroke-width': 2 }));
      svg.appendChild(svgEl(doc, 'ellipse', { cx: 36, cy: 20, rx: 3.5, ry: 11, fill: '#E5B9A8' }));
      svg.appendChild(svgEl(doc, 'ellipse', { cx: 60, cy: 20, rx: 3.5, ry: 11, fill: '#E5B9A8' }));
      svg.appendChild(svgEl(doc, 'ellipse', { cx: 48, cy: 71, rx: 22, ry: 19, fill: '#6D9277', stroke: '#2B2118', 'stroke-width': 2 }));
      svg.appendChild(svgEl(doc, 'path', { d: 'M32 58 Q48 64 64 58 L60 66 Q48 70 36 66 Z', fill: '#B66348', stroke: '#3B281B', 'stroke-width': 1.8 }));
      svg.appendChild(svgEl(doc, 'ellipse', { cx: 48, cy: 44, rx: 21, ry: 17, fill: '#F0E6D5', stroke: '#4A3828', 'stroke-width': 2 }));
      svg.appendChild(svgEl(doc, 'circle', { cx: 48, cy: 47, r: 2.8, fill: '#C87E78' }));
    } else if (comp.id === 'barnaby') {
      svg.appendChild(svgEl(doc, 'circle', { cx: 28, cy: 32, r: 7, fill: '#6E503B', stroke: '#2B2118', 'stroke-width': 2 }));
      svg.appendChild(svgEl(doc, 'circle', { cx: 68, cy: 32, r: 7, fill: '#6E503B', stroke: '#2B2118', 'stroke-width': 2 }));
      svg.appendChild(svgEl(doc, 'ellipse', { cx: 48, cy: 71, rx: 23, ry: 19, fill: '#5A8198', stroke: '#2B2118', 'stroke-width': 2 }));
      svg.appendChild(svgEl(doc, 'rect', { x: 27, y: 66, width: 42, height: 6, fill: '#EFE3CA' }));
      svg.appendChild(svgEl(doc, 'ellipse', { cx: 48, cy: 44, rx: 22, ry: 18, fill: '#7D5B42', stroke: '#2B2118', 'stroke-width': 2 }));
      svg.appendChild(svgEl(doc, 'ellipse', { cx: 48, cy: 49, rx: 14, ry: 10, fill: '#E5D3B8' }));
      svg.appendChild(svgEl(doc, 'ellipse', { cx: 48, cy: 46, rx: 3.6, ry: 2.5, fill: '#2B2118' }));
    } else {
      svg.appendChild(svgEl(doc, 'path', { d: 'M18 68 C4 58, 10 38, 24 46 C26 56, 26 68, 18 68 Z', fill: '#C86D3A', stroke: '#3B281B', 'stroke-width': 2 }));
      svg.appendChild(svgEl(doc, 'path', { d: 'M14 48 C18 44, 22 45, 23 48 C19 52, 16 51, 14 48 Z', fill: '#FBF1DD' }));
      svg.appendChild(svgEl(doc, 'ellipse', { cx: 48, cy: 70, rx: 22, ry: 20, fill: '#3F6E54', stroke: '#2B2118', 'stroke-width': 2 }));
      svg.appendChild(svgEl(doc, 'path', { d: 'M32 58 Q48 64 64 58 L61 65 Q48 70 35 65 Z', fill: '#E4B14C', stroke: '#3B281B', 'stroke-width': 1.8 }));
      svg.appendChild(svgEl(doc, 'polygon', { points: '30,36 33,12 46,28', fill: '#C86D3A', stroke: '#3B281B', 'stroke-width': 2 }));
      svg.appendChild(svgEl(doc, 'polygon', { points: '66,36 63,12 50,28', fill: '#C86D3A', stroke: '#3B281B', 'stroke-width': 2 }));
      svg.appendChild(svgEl(doc, 'polygon', { points: '34,32 36,18 43,28', fill: '#F3DFC1' }));
      svg.appendChild(svgEl(doc, 'polygon', { points: '62,32 60,18 53,28', fill: '#F3DFC1' }));
      svg.appendChild(svgEl(doc, 'ellipse', { cx: 48, cy: 42, rx: 22, ry: 18, fill: '#D67C46', stroke: '#3B281B', 'stroke-width': 2 }));
      svg.appendChild(svgEl(doc, 'path', { d: 'M28 46 Q48 62 68 46 Q56 54 48 50 Q40 54 28 46 Z', fill: '#FBF1DD' }));
      svg.appendChild(svgEl(doc, 'ellipse', { cx: 48, cy: 47, rx: 3.4, ry: 2.4, fill: '#2B2118' }));
    }
    var ey = comp.id === 'bramble' ? 42 : 39;
    var exL = comp.id === 'bramble' ? 38 : 40, exR = comp.id === 'bramble' ? 58 : 56;
    if (p === 'cheering') {
      svg.appendChild(svgEl(doc, 'path', { d: 'M' + (exL - 4) + ' ' + ey + ' Q' + exL + ' ' + (ey - 5) + ' ' + (exL + 4) + ' ' + ey, fill: 'none', stroke: '#2B2118', 'stroke-width': 2.2, 'stroke-linecap': 'round' }));
      svg.appendChild(svgEl(doc, 'path', { d: 'M' + (exR - 4) + ' ' + ey + ' Q' + exR + ' ' + (ey - 5) + ' ' + (exR + 4) + ' ' + ey, fill: 'none', stroke: '#2B2118', 'stroke-width': 2.2, 'stroke-linecap': 'round' }));
      svg.appendChild(svgEl(doc, 'path', { d: 'M24 62 L18 50 M72 62 L78 50', stroke: '#3B281B', 'stroke-width': 3, 'stroke-linecap': 'round' }));
    } else if (p === 'cozy') {
      svg.appendChild(svgEl(doc, 'path', { d: 'M' + (exL - 4) + ' ' + ey + ' Q' + exL + ' ' + (ey + 3) + ' ' + (exL + 4) + ' ' + ey, fill: 'none', stroke: '#2B2118', 'stroke-width': 2, 'stroke-linecap': 'round' }));
      svg.appendChild(svgEl(doc, 'path', { d: 'M' + (exR - 4) + ' ' + ey + ' Q' + exR + ' ' + (ey + 3) + ' ' + (exR + 4) + ' ' + ey, fill: 'none', stroke: '#2B2118', 'stroke-width': 2, 'stroke-linecap': 'round' }));
    } else {
      svg.appendChild(svgEl(doc, 'circle', { cx: exL, cy: ey, r: 2.6, fill: '#2B2118' }));
      svg.appendChild(svgEl(doc, 'circle', { cx: exR, cy: ey, r: 2.6, fill: '#2B2118' }));
      svg.appendChild(svgEl(doc, 'circle', { cx: exL - 1, cy: ey - 1, r: 0.9, fill: '#FFFDF8' }));
      svg.appendChild(svgEl(doc, 'circle', { cx: exR - 1, cy: ey - 1, r: 0.9, fill: '#FFFDF8' }));
    }
    if (comp.id !== 'bramble') svg.appendChild(svgEl(doc, 'path', { d: p === 'thinking' ? 'M44 52 L52 51' : 'M43 51 Q48 56 53 51', fill: 'none', stroke: '#3B281B', 'stroke-width': 1.8, 'stroke-linecap': 'round' }));
    return svg;
  }
  function buildPipSvg(doc, pose) { return buildCompanionSvg(doc, 'pip', pose); }

  function buildVisitorSvg(doc, visitorId) {
    var vid = String(visitorId || 'oren').toLowerCase();
    var svg = svgEl(doc, 'svg', { viewBox: '0 0 40 40', width: 40, height: 40, class: 'st-visitor-svg', 'data-st-visitor-svg': vid, 'aria-hidden': 'true', focusable: 'false' });
    svg.appendChild(svgEl(doc, 'circle', { cx: 20, cy: 20, r: 18, fill: '#FBF4E2', stroke: '#4A3828', 'stroke-width': 1.8 }));
    if (vid === 'mina') {
      svg.appendChild(svgEl(doc, 'path', { d: 'M10 34 Q20 26 30 34', fill: '#2B3E57', stroke: '#2B2118', 'stroke-width': 1.2 }));
      svg.appendChild(svgEl(doc, 'circle', { cx: 20, cy: 21, r: 8.5, fill: '#E2B48D', stroke: '#3B281B', 'stroke-width': 1.2 }));
      svg.appendChild(svgEl(doc, 'path', { d: 'M10 15 Q20 7 30 15 L29 17 L11 17 Z', fill: '#2B3E57', stroke: '#2B2118', 'stroke-width': 1.2 }));
      svg.appendChild(svgEl(doc, 'rect', { x: 11, y: 14, width: 18, height: 3, fill: '#E8B84F' }));
    } else if (vid === 'bram') {
      svg.appendChild(svgEl(doc, 'path', { d: 'M10 34 Q20 26 30 34', fill: '#5E8E5A', stroke: '#2B2118', 'stroke-width': 1.2 }));
      svg.appendChild(svgEl(doc, 'circle', { cx: 20, cy: 21, r: 8.5, fill: '#D8A882', stroke: '#3B281B', 'stroke-width': 1.2 }));
      svg.appendChild(svgEl(doc, 'circle', { cx: 16.5, cy: 20.5, r: 3, fill: 'none', stroke: '#C9963A', 'stroke-width': 1.5 }));
      svg.appendChild(svgEl(doc, 'circle', { cx: 23.5, cy: 20.5, r: 3, fill: 'none', stroke: '#C9963A', 'stroke-width': 1.5 }));
      svg.appendChild(svgEl(doc, 'line', { x1: 19.5, y1: 20.5, x2: 20.5, y2: 20.5, stroke: '#C9963A', 'stroke-width': 1.3 }));
    } else if (vid === 'tessa') {
      svg.appendChild(svgEl(doc, 'path', { d: 'M10 34 Q20 26 30 34', fill: '#698FA8', stroke: '#2B2118', 'stroke-width': 1.2 }));
      svg.appendChild(svgEl(doc, 'circle', { cx: 20, cy: 22, r: 8.5, fill: '#D1A07C', stroke: '#3B281B', 'stroke-width': 1.2 }));
      svg.appendChild(svgEl(doc, 'ellipse', { cx: 20, cy: 15, rx: 14, ry: 4, fill: '#E5C687', stroke: '#5C4018', 'stroke-width': 1.3 }));
      svg.appendChild(svgEl(doc, 'path', { d: 'M13 14 Q20 7 27 14 Z', fill: '#E5C687', stroke: '#5C4018', 'stroke-width': 1.2 }));
      svg.appendChild(svgEl(doc, 'ellipse', { cx: 27, cy: 12, rx: 3.5, ry: 2, fill: '#5E8E5A', transform: 'rotate(-20 27 12)' }));
    } else {
      svg.appendChild(svgEl(doc, 'path', { d: 'M10 34 Q20 26 30 34', fill: '#C46C49', stroke: '#2B2118', 'stroke-width': 1.2 }));
      svg.appendChild(svgEl(doc, 'circle', { cx: 20, cy: 22, r: 8.5, fill: '#E6BD99', stroke: '#3B281B', 'stroke-width': 1.2 }));
      svg.appendChild(svgEl(doc, 'path', { d: 'M12 14 C10 8, 17 5, 20 8 C23 5, 30 8, 28 14 L26 17 L14 17 Z', fill: '#FFFDF8', stroke: '#4A3828', 'stroke-width': 1.3 }));
    }
    svg.appendChild(svgEl(doc, 'circle', { cx: 16.5, cy: 21, r: 1.1, fill: '#2B2118' }));
    svg.appendChild(svgEl(doc, 'circle', { cx: 23.5, cy: 21, r: 1.1, fill: '#2B2118' }));
    svg.appendChild(svgEl(doc, 'path', { d: 'M17 24.5 Q20 27 23 24.5', fill: 'none', stroke: '#3B281B', 'stroke-width': 1.2, 'stroke-linecap': 'round' }));
    return svg;
  }

  function addStaticWeatherAccents(doc, svg, weatherId, x0, y0, width) {
    if (weatherId === 'sunny-meadow') {
      svg.appendChild(svgEl(doc, 'ellipse', { cx: x0 + width * 0.28, cy: y0 + 26, rx: 22, ry: 8, fill: '#FFFFFF', opacity: 0.7 }));
      svg.appendChild(svgEl(doc, 'ellipse', { cx: x0 + width * 0.34, cy: y0 + 22, rx: 14, ry: 8, fill: '#FFFFFF', opacity: 0.75 }));
    } else if (weatherId === 'misty-morning') {
      svg.appendChild(svgEl(doc, 'line', { x1: x0 + 18, y1: y0 + 34, x2: x0 + width * 0.45, y2: y0 + 34, stroke: '#FFFFFF', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0.55 }));
    } else if (weatherId === 'autumn-breeze') {
      svg.appendChild(svgEl(doc, 'ellipse', { cx: x0 + width * 0.22, cy: y0 + 26, rx: 5, ry: 2.5, fill: '#C87844', opacity: 0.85 }));
      svg.appendChild(svgEl(doc, 'ellipse', { cx: x0 + width * 0.62, cy: y0 + 38, rx: 5, ry: 2.5, fill: '#D9A74A', opacity: 0.85 }));
    }
  }

  function drawPlacedItemArtwork(doc, itemId, zone) {
    var g = svgEl(doc, 'g', { class: 'st-placed-item st-item-' + itemId }), cx = zone.x + zone.w / 2;
    if (itemId === 'brass-lamp') {
      g.appendChild(svgEl(doc, 'circle', { cx: cx, cy: zone.y + 14, r: 24, fill: 'rgba(249,224,158,0.42)', class: 'st-anim-glow' }));
      g.appendChild(svgEl(doc, 'ellipse', { cx: cx, cy: zone.y + zone.h - 10, rx: 14, ry: 5, fill: '#C9963A', stroke: '#4A3828', 'stroke-width': 1.6 }));
      g.appendChild(svgEl(doc, 'rect', { x: cx - 3, y: zone.y + 18, width: 6, height: zone.h - 28, fill: '#D4A54B', stroke: '#4A3828', 'stroke-width': 1.4 }));
      g.appendChild(svgEl(doc, 'line', { x1: cx + 7, y1: zone.y + 22, x2: cx + 7, y2: zone.y + 32, stroke: '#5C4018', 'stroke-width': 1.2 }));
      g.appendChild(svgEl(doc, 'circle', { cx: cx + 7, cy: zone.y + 33, r: 2, fill: '#E8B84F', stroke: '#4A3828', 'stroke-width': 1 }));
      g.appendChild(svgEl(doc, 'polygon', { points: (cx - 18) + ',' + (zone.y + 22) + ' ' + (cx + 18) + ',' + (zone.y + 22) + ' ' + (cx + 10) + ',' + (zone.y + 4) + ' ' + (cx - 10) + ',' + (zone.y + 4), fill: '#F9E09E', stroke: '#5C4018', 'stroke-width': 1.6 }));
    } else if (itemId === 'herb-box') {
      g.appendChild(svgEl(doc, 'rect', { x: zone.x + 14, y: zone.y + 22, width: zone.w - 28, height: 22, rx: 3, fill: '#A86D44', stroke: '#3B281B', 'stroke-width': 1.8 }));
      g.appendChild(svgEl(doc, 'rect', { x: zone.x + 12, y: zone.y + 21, width: zone.w - 24, height: 4, rx: 1, fill: '#7B5030', stroke: '#3B281B', 'stroke-width': 1.1 }));
      g.appendChild(svgEl(doc, 'line', { x1: zone.x + 16, y1: zone.y + 33, x2: zone.x + zone.w - 16, y2: zone.y + 33, stroke: '#6E4A2E', 'stroke-width': 1.2 }));
      [28, 48, 68, 84].forEach(function (dx) {
        g.appendChild(svgEl(doc, 'line', { x1: zone.x + dx, y1: zone.y + 22, x2: zone.x + dx, y2: zone.y + 15, stroke: '#2F4E30', 'stroke-width': 1.6 }));
        g.appendChild(svgEl(doc, 'circle', { cx: zone.x + dx, cy: zone.y + 16, r: 8.5, fill: '#6FA068', stroke: '#2F4E30', 'stroke-width': 1.4 }));
      });
    } else if (itemId === 'patchwork-rug') {
      for (var rf = zone.y + 10; rf < zone.y + zone.h - 8; rf += 6) {
        g.appendChild(svgEl(doc, 'line', { x1: zone.x + 1, y1: rf, x2: zone.x + 6, y2: rf, stroke: '#E8DFCC', 'stroke-width': 1.6, 'stroke-linecap': 'round' }));
        g.appendChild(svgEl(doc, 'line', { x1: zone.x + zone.w - 6, y1: rf, x2: zone.x + zone.w - 1, y2: rf, stroke: '#E8DFCC', 'stroke-width': 1.6, 'stroke-linecap': 'round' }));
      }
      g.appendChild(svgEl(doc, 'rect', { x: zone.x + 6, y: zone.y + 6, width: zone.w - 12, height: zone.h - 12, rx: 6, fill: '#B66348', stroke: '#3B281B', 'stroke-width': 2 }));
      [[22, '#E8C57B'], [74, '#6D9277'], [126, '#698FA8']].forEach(function (blk) {
        g.appendChild(svgEl(doc, 'rect', { x: zone.x + blk[0], y: zone.y + 12, width: 42, height: zone.h - 24, fill: blk[1], stroke: '#3B281B', 'stroke-width': 1.2 }));
        var bx = zone.x + blk[0] + 21, by = zone.y + zone.h / 2;
        g.appendChild(svgEl(doc, 'polygon', { points: bx + ',' + (by - 5) + ' ' + (bx + 6) + ',' + by + ' ' + bx + ',' + (by + 5) + ' ' + (bx - 6) + ',' + by, fill: 'none', stroke: '#FBF4E2', 'stroke-width': 1.2, opacity: 0.85 }));
      });
    } else if (itemId === 'story-shelf') {
      [18, 46, 74].forEach(function (ry, row) {
        g.appendChild(svgEl(doc, 'rect', { x: zone.x + 8, y: zone.y + ry + 14, width: zone.w - 16, height: 5, fill: '#7B5030' }));
        var colors = ['#C46C49', '#5A8198', '#759B69', '#D9A74A'];
        for (var b = 0; b < 5; b++) g.appendChild(svgEl(doc, 'rect', { x: zone.x + 14 + b * 14, y: zone.y + ry - 2 + (b % 2), width: 11, height: 16 - (b % 2), fill: colors[(b + row) % colors.length], stroke: '#3B281B', 'stroke-width': 1.2 }));
      });
    } else if (itemId === 'copper-kettle') {
      g.appendChild(svgEl(doc, 'path', { d: 'M' + (cx + 14) + ' ' + (zone.y + zone.h - 18) + ' Q' + (cx + 28) + ' ' + (zone.y + zone.h - 22) + ' ' + (cx + 26) + ' ' + (zone.y + zone.h - 34), fill: 'none', stroke: '#A85D32', 'stroke-width': 4, 'stroke-linecap': 'round' }));
      g.appendChild(svgEl(doc, 'ellipse', { cx: cx, cy: zone.y + zone.h - 18, rx: 18, ry: 14, fill: '#C87844', stroke: '#3B281B', 'stroke-width': 1.8 }));
      g.appendChild(svgEl(doc, 'ellipse', { cx: cx, cy: zone.y + zone.h - 31, rx: 8, ry: 3, fill: '#E09762', stroke: '#3B281B', 'stroke-width': 1.4 }));
      g.appendChild(svgEl(doc, 'circle', { cx: cx, cy: zone.y + zone.h - 35, r: 2.5, fill: '#3B281B' }));
      g.appendChild(svgEl(doc, 'path', { d: 'M' + (cx - 12) + ' ' + (zone.y + zone.h - 28) + ' Q' + cx + ' ' + (zone.y + 10) + ' ' + (cx + 12) + ' ' + (zone.y + zone.h - 28), fill: 'none', stroke: '#3B281B', 'stroke-width': 2.2 }));
      g.appendChild(svgEl(doc, 'circle', { cx: cx + 27, cy: zone.y + zone.h - 42, r: 4, fill: '#FFFFFF', opacity: 0.72, class: 'st-anim-puff' }));
    } else if (itemId === 'star-map') {
      g.appendChild(svgEl(doc, 'rect', { x: zone.x + 8, y: zone.y + 8, width: zone.w - 16, height: zone.h - 16, rx: 3, fill: '#2B3E57', stroke: '#5C4018', 'stroke-width': 3 }));
      g.appendChild(svgEl(doc, 'polyline', { points: (zone.x + 24) + ',' + (zone.y + 42) + ' ' + (zone.x + 48) + ',' + (zone.y + 24) + ' ' + (zone.x + 74) + ',' + (zone.y + 38) + ' ' + (zone.x + 62) + ',' + (zone.y + 54), fill: 'none', stroke: '#9EB7D4', 'stroke-width': 1, 'stroke-dasharray': '2 2' }));
      [[24, 42], [48, 24], [74, 38], [62, 54]].forEach(function (pt) { g.appendChild(svgEl(doc, 'circle', { cx: zone.x + pt[0], cy: zone.y + pt[1], r: 2.8, fill: '#F7DF8D', class: 'st-anim-twinkle' })); });
    } else if (itemId === 'tea-set') {
      g.appendChild(svgEl(doc, 'ellipse', { cx: cx, cy: zone.y + 44, rx: 30, ry: 4.5, fill: '#C8A570', stroke: '#3B281B', 'stroke-width': 1.4 }));
      g.appendChild(svgEl(doc, 'rect', { x: cx - 22, y: zone.y + 24, width: 15, height: 18, rx: 4, fill: '#ECE4D4', stroke: '#3B281B', 'stroke-width': 1.6 }));
      g.appendChild(svgEl(doc, 'path', { d: 'M' + (cx - 22) + ' ' + (zone.y + 29) + ' h-4 a3 3 0 0 0 0 7 h4', fill: 'none', stroke: '#3B281B', 'stroke-width': 1.4 }));
      g.appendChild(svgEl(doc, 'rect', { x: cx + 2, y: zone.y + 20, width: 20, height: 22, rx: 6, fill: '#79A097', stroke: '#3B281B', 'stroke-width': 1.6 }));
      g.appendChild(svgEl(doc, 'circle', { cx: cx + 12, cy: zone.y + 18, r: 2.5, fill: '#ECE4D4', stroke: '#3B281B', 'stroke-width': 1.2 }));
      g.appendChild(svgEl(doc, 'path', { d: 'M' + (cx + 22) + ' ' + (zone.y + 26) + ' h4 a3 3 0 0 1 0 9 h-4', fill: 'none', stroke: '#3B281B', 'stroke-width': 1.4 }));
      g.appendChild(svgEl(doc, 'circle', { cx: cx - 14, cy: zone.y + 15, r: 3.5, fill: '#FFFFFF', opacity: 0.7, class: 'st-anim-puff' }));
    } else if (itemId === 'wildflower-jar') {
      g.appendChild(svgEl(doc, 'rect', { x: cx - 11, y: zone.y + 22, width: 22, height: 22, rx: 5, fill: '#CBE2E8', stroke: '#3B281B', 'stroke-width': 1.5 }));
      [cx - 8, cx, cx + 8].forEach(function (fx, idx) { g.appendChild(svgEl(doc, 'line', { x1: fx, y1: zone.y + 22, x2: fx, y2: zone.y + 10, stroke: '#3F6E54', 'stroke-width': 1.8 })); g.appendChild(svgEl(doc, 'circle', { cx: fx, cy: zone.y + 9, r: 5, fill: idx === 1 ? '#F2D06B' : '#FFFDF8', stroke: '#5C4018', 'stroke-width': 1.2 })); });
    } else if (itemId === 'porch-lantern') {
      g.appendChild(svgEl(doc, 'circle', { cx: cx, cy: zone.y + 28, r: 21, fill: 'rgba(247,216,124,0.45)', class: 'st-anim-glow' }));
      g.appendChild(svgEl(doc, 'circle', { cx: cx, cy: zone.y + 9, r: 3.5, fill: 'none', stroke: '#3B281B', 'stroke-width': 1.6 }));
      g.appendChild(svgEl(doc, 'polygon', { points: (cx - 14) + ',' + (zone.y + 18) + ' ' + cx + ',' + (zone.y + 11) + ' ' + (cx + 14) + ',' + (zone.y + 18), fill: '#3E3229', stroke: '#2B2118', 'stroke-width': 1.4 }));
      g.appendChild(svgEl(doc, 'rect', { x: cx - 11, y: zone.y + 18, width: 22, height: 24, rx: 4, fill: '#F7D87C', stroke: '#3B281B', 'stroke-width': 2 }));
      g.appendChild(svgEl(doc, 'path', { d: 'M' + (cx - 4) + ' ' + (zone.y + 38) + ' Q' + cx + ' ' + (zone.y + 24) + ' ' + (cx + 4) + ' ' + (zone.y + 38) + ' Z', fill: '#E4903D' }));
    } else if (itemId === 'sunflower-box') {
      g.appendChild(svgEl(doc, 'rect', { x: zone.x + 12, y: zone.y + 34, width: zone.w - 24, height: 22, rx: 3, fill: '#9E6841', stroke: '#3B281B', 'stroke-width': 1.8 }));
      [34, 62, 92].forEach(function (dx) {
        g.appendChild(svgEl(doc, 'line', { x1: zone.x + dx, y1: zone.y + 34, x2: zone.x + dx, y2: zone.y + 16, stroke: '#3F6E54', 'stroke-width': 2.6 }));
        g.appendChild(svgEl(doc, 'ellipse', { cx: zone.x + dx - 6, cy: zone.y + 27, rx: 5, ry: 2.5, fill: '#6FA068', stroke: '#2F4E30', 'stroke-width': 1 }));
        g.appendChild(svgEl(doc, 'ellipse', { cx: zone.x + dx + 6, cy: zone.y + 25, rx: 5, ry: 2.5, fill: '#6FA068', stroke: '#2F4E30', 'stroke-width': 1 }));
        g.appendChild(svgEl(doc, 'circle', { cx: zone.x + dx, cy: zone.y + 15, r: 10, fill: '#F1C24C', stroke: '#5C4018', 'stroke-width': 1.4 }));
        g.appendChild(svgEl(doc, 'circle', { cx: zone.x + dx, cy: zone.y + 15, r: 4.2, fill: '#5D3E26' }));
      });
    } else if (itemId === 'bluebird-house') {
      g.appendChild(svgEl(doc, 'rect', { x: cx - 3, y: zone.y + 46, width: 6, height: 48, fill: '#6E4A2E' }));
      g.appendChild(svgEl(doc, 'rect', { x: cx - 18, y: zone.y + 20, width: 36, height: 30, rx: 3, fill: '#7BA8B8', stroke: '#3B281B', 'stroke-width': 1.8 }));
      g.appendChild(svgEl(doc, 'circle', { cx: cx, cy: zone.y + 33, r: 5, fill: '#2B2118' }));
      g.appendChild(svgEl(doc, 'rect', { x: cx - 5, y: zone.y + 41, width: 10, height: 3, rx: 1, fill: '#5D3E26' }));
      g.appendChild(svgEl(doc, 'circle', { cx: cx + 10, cy: zone.y + 38, r: 4, fill: '#4B82A8', stroke: '#2B2118', 'stroke-width': 1.1 }));
      g.appendChild(svgEl(doc, 'polygon', { points: (cx - 24) + ',' + (zone.y + 22) + ' ' + (cx + 24) + ',' + (zone.y + 22) + ' ' + cx + ',' + (zone.y + 4), fill: '#4E7A5F', stroke: '#3B281B', 'stroke-width': 1.8 }));
    } else if (itemId === 'garden-bench') {
      g.appendChild(svgEl(doc, 'rect', { x: zone.x + 14, y: zone.y + 42, width: 7, height: 18, fill: '#4A3828' }));
      g.appendChild(svgEl(doc, 'rect', { x: zone.x + zone.w - 21, y: zone.y + 42, width: 7, height: 18, fill: '#4A3828' }));
      g.appendChild(svgEl(doc, 'rect', { x: zone.x + 12, y: zone.y + 12, width: zone.w - 24, height: 8, rx: 2, fill: '#A86D44', stroke: '#3B281B', 'stroke-width': 1.6 }));
      g.appendChild(svgEl(doc, 'rect', { x: zone.x + 12, y: zone.y + 22, width: zone.w - 24, height: 8, rx: 2, fill: '#B67B50', stroke: '#3B281B', 'stroke-width': 1.6 }));
      g.appendChild(svgEl(doc, 'rect', { x: zone.x + 8, y: zone.y + 32, width: zone.w - 16, height: 10, rx: 2, fill: '#C58A59', stroke: '#3B281B', 'stroke-width': 1.8 }));
    } else if (itemId === 'ivy-trellis') {
      [20, 48, 76].forEach(function (tx) { g.appendChild(svgEl(doc, 'line', { x1: zone.x + tx, y1: zone.y + 8, x2: zone.x + tx, y2: zone.y + zone.h - 6, stroke: '#8E623C', 'stroke-width': 3 })); });
      [28, 56, 84].forEach(function (ty) { g.appendChild(svgEl(doc, 'line', { x1: zone.x + 14, y1: zone.y + ty, x2: zone.x + 84, y2: zone.y + ty, stroke: '#8E623C', 'stroke-width': 2 })); });
      g.appendChild(svgEl(doc, 'path', { d: 'M' + (zone.x + 24) + ' ' + (zone.y + 92) + ' Q' + (zone.x + 56) + ' ' + (zone.y + 62) + ' ' + (zone.x + 44) + ' ' + (zone.y + 36) + ' T' + (zone.x + 72) + ' ' + (zone.y + 18), fill: 'none', stroke: '#3F6E54', 'stroke-width': 2.2 }));
      [[26, 26], [52, 42], [74, 34], [46, 72]].forEach(function (pt) { g.appendChild(svgEl(doc, 'circle', { cx: zone.x + pt[0], cy: zone.y + pt[1], r: 8, fill: '#5E8E5A', stroke: '#2F4E30', 'stroke-width': 1.4 })); });
      [[28, 22], [54, 46], [70, 28]].forEach(function (bl) { g.appendChild(svgEl(doc, 'circle', { cx: zone.x + bl[0], cy: zone.y + bl[1], r: 2.3, fill: '#FFFDF8' })); });
    } else if (itemId === 'weathervane') {
      g.appendChild(svgEl(doc, 'line', { x1: cx, y1: zone.y + 10, x2: cx, y2: zone.y + 58, stroke: '#4A3828', 'stroke-width': 3 }));
      g.appendChild(svgEl(doc, 'line', { x1: cx - 26, y1: zone.y + 26, x2: cx + 26, y2: zone.y + 26, stroke: '#C87844', 'stroke-width': 3 }));
      g.appendChild(svgEl(doc, 'polygon', { points: (cx + 22) + ',' + (zone.y + 20) + ' ' + (cx + 34) + ',' + (zone.y + 26) + ' ' + (cx + 22) + ',' + (zone.y + 32), fill: '#C87844', stroke: '#3B281B', 'stroke-width': 1.2 }));
      g.appendChild(svgEl(doc, 'polygon', { points: (cx - 26) + ',' + (zone.y + 20) + ' ' + (cx - 16) + ',' + (zone.y + 26) + ' ' + (cx - 26) + ',' + (zone.y + 32), fill: '#D4A54B', stroke: '#3B281B', 'stroke-width': 1.2 }));
      g.appendChild(svgEl(doc, 'circle', { cx: cx, cy: zone.y + 11, r: 5, fill: '#E8B84F', stroke: '#3B281B', 'stroke-width': 1.2 }));
    } else if (itemId === 'brass-telescope') {
      g.appendChild(svgEl(doc, 'line', { x1: cx, y1: zone.y + 50, x2: cx - 26, y2: zone.y + 106, stroke: '#5D3E26', 'stroke-width': 4 }));
      g.appendChild(svgEl(doc, 'line', { x1: cx, y1: zone.y + 50, x2: cx + 26, y2: zone.y + 106, stroke: '#5D3E26', 'stroke-width': 4 }));
      g.appendChild(svgEl(doc, 'circle', { cx: cx, cy: zone.y + 50, r: 5.5, fill: '#8B5E38', stroke: '#3B281B', 'stroke-width': 1.5 }));
      g.appendChild(svgEl(doc, 'rect', { x: cx - 34, y: zone.y + 34, width: 68, height: 16, rx: 5, fill: '#D4A54B', stroke: '#3B281B', 'stroke-width': 2 }));
      g.appendChild(svgEl(doc, 'rect', { x: cx + 28, y: zone.y + 31, width: 14, height: 22, rx: 3, fill: '#B8842E', stroke: '#3B281B', 'stroke-width': 1.8 }));
      g.appendChild(svgEl(doc, 'rect', { x: cx - 42, y: zone.y + 37, width: 10, height: 10, rx: 2, fill: '#4A3828', stroke: '#2B2118', 'stroke-width': 1.4 }));
      g.appendChild(svgEl(doc, 'circle', { cx: cx + 38, cy: zone.y + 36, r: 2.2, fill: '#FFFDF8', class: 'st-anim-twinkle' }));
    } else if (itemId === 'moss-terrarium') {
      g.appendChild(svgEl(doc, 'rect', { x: cx - 12, y: zone.y + 11, width: 24, height: 8, rx: 2, fill: '#B68658', stroke: '#3B281B', 'stroke-width': 1.4 }));
      g.appendChild(svgEl(doc, 'rect', { x: cx - 28, y: zone.y + 18, width: 56, height: 38, rx: 12, fill: '#DCECE9', stroke: '#3B281B', 'stroke-width': 2 }));
      g.appendChild(svgEl(doc, 'path', { d: 'M' + (cx - 24) + ' ' + (zone.y + 46) + ' Q' + cx + ' ' + (zone.y + 28) + ' ' + (cx + 24) + ' ' + (zone.y + 46) + ' Z', fill: '#5F9359' }));
      g.appendChild(svgEl(doc, 'path', { d: 'M' + (cx - 10) + ' ' + (zone.y + 42) + ' Q' + (cx - 14) + ' ' + (zone.y + 28) + ' ' + (cx - 4) + ' ' + (zone.y + 25), fill: 'none', stroke: '#2F4E30', 'stroke-width': 1.6 }));
      g.appendChild(svgEl(doc, 'path', { d: 'M' + (cx + 8) + ' ' + (zone.y + 42) + ' Q' + (cx + 14) + ' ' + (zone.y + 28) + ' ' + (cx + 6) + ' ' + (zone.y + 24), fill: 'none', stroke: '#2F4E30', 'stroke-width': 1.6 }));
      [[cx - 12, zone.y + 49], [cx + 2, zone.y + 51], [cx + 14, zone.y + 49]].forEach(function (pb) {
        g.appendChild(svgEl(doc, 'ellipse', { cx: pb[0], cy: pb[1], rx: 4, ry: 2.2, fill: '#A89F92', stroke: '#4A3828', 'stroke-width': 0.9 }));
      });
    } else if (itemId === 'woodcarving-kit') {
      g.appendChild(svgEl(doc, 'rect', { x: zone.x + 12, y: zone.y + 14, width: zone.w - 24, height: 12, rx: 2, fill: '#7B5030', stroke: '#3B281B', 'stroke-width': 1.6 }));
      g.appendChild(svgEl(doc, 'circle', { cx: zone.x + 20, cy: zone.y + 20, r: 2.2, fill: '#E8B84F' }));
      g.appendChild(svgEl(doc, 'circle', { cx: zone.x + zone.w - 20, cy: zone.y + 20, r: 2.2, fill: '#E8B84F' }));
      [26, 48, 70, 90].forEach(function (rx) {
        g.appendChild(svgEl(doc, 'rect', { x: zone.x + rx, y: zone.y + 26, width: 8, height: 24, rx: 2, fill: '#C8A570', stroke: '#3B281B', 'stroke-width': 1.4 }));
        g.appendChild(svgEl(doc, 'rect', { x: zone.x + rx + 1.5, y: zone.y + 50, width: 5, height: 12, rx: 1, fill: '#9DAAB0', stroke: '#3B281B', 'stroke-width': 1.1 }));
      });
    } else if (itemId === 'harbor-globe') {
      g.appendChild(svgEl(doc, 'circle', { cx: cx, cy: zone.y + 32, r: 22, fill: '#6FA1B8', stroke: '#3B281B', 'stroke-width': 2 }));
      g.appendChild(svgEl(doc, 'path', { d: 'M' + (cx - 12) + ' ' + (zone.y + 22) + ' Q' + (cx - 2) + ' ' + (zone.y + 18) + ' ' + (cx + 2) + ' ' + (zone.y + 28) + ' Q' + (cx - 6) + ' ' + (zone.y + 36) + ' ' + (cx - 14) + ' ' + (zone.y + 30) + ' Z', fill: '#6FA068' }));
      g.appendChild(svgEl(doc, 'path', { d: 'M' + (cx + 6) + ' ' + (zone.y + 34) + ' Q' + (cx + 14) + ' ' + (zone.y + 30) + ' ' + (cx + 16) + ' ' + (zone.y + 42) + ' Q' + (cx + 8) + ' ' + (zone.y + 44) + ' ' + (cx + 6) + ' ' + (zone.y + 34) + ' Z', fill: '#79A86F' }));
      g.appendChild(svgEl(doc, 'path', { d: 'M' + (cx - 25) + ' ' + (zone.y + 32) + ' A25 25 0 0 0 ' + (cx + 25) + ' ' + (zone.y + 32), fill: 'none', stroke: '#D4A54B', 'stroke-width': 2.4 }));
      g.appendChild(svgEl(doc, 'rect', { x: cx - 14, y: zone.y + 58, width: 28, height: 8, rx: 3, fill: '#8B5E38', stroke: '#3B281B', 'stroke-width': 1.6 }));
    } else if (itemId === 'stained-skylight') {
      g.appendChild(svgEl(doc, 'rect', { x: cx - 34, y: zone.y + 14, width: 20, height: 42, fill: '#F2C96B', opacity: 0.78, stroke: '#3B281B', 'stroke-width': 1.6 }));
      g.appendChild(svgEl(doc, 'rect', { x: cx - 10, y: zone.y + 14, width: 20, height: 42, fill: '#7CA8B8', opacity: 0.78, stroke: '#3B281B', 'stroke-width': 1.6 }));
      g.appendChild(svgEl(doc, 'rect', { x: cx + 14, y: zone.y + 14, width: 20, height: 42, fill: '#D47F57', opacity: 0.78, stroke: '#3B281B', 'stroke-width': 1.6 }));
      g.appendChild(svgEl(doc, 'line', { x1: cx - 34, y1: zone.y + 34, x2: cx + 34, y2: zone.y + 34, stroke: '#3B281B', 'stroke-width': 1.8 }));
    } else {
      g.appendChild(svgEl(doc, 'rect', { x: zone.x + 18, y: zone.y + 16, width: 8, height: 38, rx: 3, fill: '#D9C298', stroke: '#3B281B', 'stroke-width': 1.4 }));
      g.appendChild(svgEl(doc, 'rect', { x: zone.x + zone.w - 26, y: zone.y + 16, width: 8, height: 38, rx: 3, fill: '#D9C298', stroke: '#3B281B', 'stroke-width': 1.4 }));
      g.appendChild(svgEl(doc, 'rect', { x: zone.x + 22, y: zone.y + 18, width: zone.w - 44, height: 34, rx: 3, fill: '#FBF3E0', stroke: '#3B281B', 'stroke-width': 1.8 }));
      g.appendChild(svgEl(doc, 'circle', { cx: cx, cy: zone.y + 34, r: 9.5, fill: 'none', stroke: '#C87844', 'stroke-width': 1.8 }));
      g.appendChild(svgEl(doc, 'polygon', { points: cx + ',' + (zone.y + 26) + ' ' + (cx + 2.5) + ',' + (zone.y + 32) + ' ' + (cx + 8) + ',' + (zone.y + 34) + ' ' + (cx + 2.5) + ',' + (zone.y + 36) + ' ' + cx + ',' + (zone.y + 42) + ' ' + (cx - 2.5) + ',' + (zone.y + 36) + ' ' + (cx - 8) + ',' + (zone.y + 34) + ' ' + (cx - 2.5) + ',' + (zone.y + 32), fill: '#3E5F63', stroke: '#3B281B', 'stroke-width': 0.8, 'data-st-item-detail': 'compass-rose' }));
    }
    return g;
  }

  function drawRoomCompanionBadge(doc, companionId, x, y, onClick) {
    var comp = COMPANION_BY_ID[companionId] || COMPANIONS[0];
    var interactive = typeof onClick === 'function';
    var attrs = {
      class: 'st-room-companion' + (interactive ? ' st-room-companion-btn' : ''),
      'data-st-room-companion': comp.id,
      transform: 'translate(' + x + ',' + y + ')'
    };
    if (interactive) {
      attrs.role = 'button';
      attrs.tabindex = '0';
      attrs['aria-label'] = 'Say hello to ' + comp.name;
    } else {
      attrs['aria-hidden'] = 'true';
    }
    var g = svgEl(doc, 'g', attrs);
    g.appendChild(svgEl(doc, 'ellipse', { cx: 0, cy: 20, rx: 14, ry: 5, fill: 'rgba(43,33,24,0.22)' }));
    g.appendChild(svgEl(doc, 'ellipse', { cx: 0, cy: 10, rx: 11, ry: 11, fill: comp.accent, stroke: '#2B2118', 'stroke-width': 1.5 }));
    if (comp.id === 'clover') {
      g.appendChild(svgEl(doc, 'ellipse', { cx: -5, cy: -14, rx: 3.5, ry: 8, fill: comp.color, stroke: '#3B281B', 'stroke-width': 1.3 }));
      g.appendChild(svgEl(doc, 'ellipse', { cx: 5, cy: -14, rx: 3.5, ry: 8, fill: comp.color, stroke: '#3B281B', 'stroke-width': 1.3 }));
    } else if (comp.id === 'barnaby') {
      g.appendChild(svgEl(doc, 'circle', { cx: -8, cy: -9, r: 3.5, fill: comp.color, stroke: '#2B2118', 'stroke-width': 1.3 }));
      g.appendChild(svgEl(doc, 'circle', { cx: 8, cy: -9, r: 3.5, fill: comp.color, stroke: '#2B2118', 'stroke-width': 1.3 }));
    } else {
      g.appendChild(svgEl(doc, 'polygon', { points: '-9,-6 -8,-17 -2,-9', fill: comp.color, stroke: '#3B281B', 'stroke-width': 1.3 }));
      g.appendChild(svgEl(doc, 'polygon', { points: '9,-6 8,-17 2,-9', fill: comp.color, stroke: '#3B281B', 'stroke-width': 1.3 }));
    }
    g.appendChild(svgEl(doc, 'circle', { cx: 0, cy: -3, r: 10, fill: comp.color, stroke: '#3B281B', 'stroke-width': 1.5 }));
    g.appendChild(svgEl(doc, 'circle', { cx: -3.5, cy: -4, r: 1.5, fill: '#2B2118' }));
    g.appendChild(svgEl(doc, 'circle', { cx: 3.5, cy: -4, r: 1.5, fill: '#2B2118' }));
    if (interactive) {
      g.addEventListener('click', function () { onClick(g); });
      g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onClick(g); } });
    }
    return g;
  }

  function buildVocabScaffoldEl(doc, trial, mode) {
    var box = htmlEl(doc, 'div', 'st-vocab-scaffold');
    box.setAttribute('data-st-vocab-scaffold', mode === 'solved' ? 'solved' : 'retry');
    var defTxt = cleanStr(trial && trial.vocabDef, 160);
    var blankTxt = cleanStr(trial && trial.vocabBlank, 180);
    if (mode === 'solved') {
      var mParts = MORPH_PARTS_BY_WORD[String(trial && trial.word || '').toLowerCase()];
      if (mParts && mParts.length) {
        var mpRow = htmlEl(doc, 'div', 'st-morph-parts');
        mpRow.setAttribute('data-st-morph-parts', '1');
        mpRow.appendChild(htmlEl(doc, 'span', 'st-sound-caption', 'Word parts:'));
        mParts.forEach(function (part, idx) {
          if (idx > 0) mpRow.appendChild(htmlEl(doc, 'span', 'st-map-sep', '+'));
          mpRow.appendChild(htmlEl(doc, 'span', 'st-sound-tile', part));
        });
        box.appendChild(mpRow);
      }
      if (defTxt) box.appendChild(htmlEl(doc, 'p', 'st-copy', 'Meaning: ' + defTxt));
      if (blankTxt) box.appendChild(htmlEl(doc, 'p', 'st-prompt', blankTxt.replace('___', String(trial && trial.word || ''))));
    } else if (trial && (trial.origScene || trial.scene) === 'lantern') {
      box.appendChild(htmlEl(doc, 'p', 'st-copy', 'Meaning clue: ' + (defTxt || 'Check the sentence context.')));
    } else {
      box.appendChild(htmlEl(doc, 'p', 'st-copy', 'Sentence clue: ' + (blankTxt || 'Think about how this word fits in a sentence.')));
    }
    return box;
  }

  function buildSwapClueEl(doc, trial, onPhonemeClick) {
    if (!trial || !trial.clueWord || !trial.swapFrom || !trial.swapTo) return null;
    var parts = splitWordGraphemes(String(trial.clueWord || '').toLowerCase());
    if (!parts.length) return null;
    var wrap = htmlEl(doc, 'div', 'st-sound-boxes st-swap-map');
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('data-st-swap-map', '1');
    wrap.setAttribute('aria-label', 'Sound swap map starting from ' + trial.clueWord + ', replacing ' + trial.swapFrom + ' with ' + trial.swapTo);
    wrap.appendChild(htmlEl(doc, 'span', 'st-sound-caption', 'Swap "' + trial.swapFrom + '" \u2192 "' + trial.swapTo + '":'));
    var swappedOnce = false;
    parts.forEach(function (g) {
      var isSwap = !swappedOnce && g === trial.swapFrom;
      if (isSwap) swappedOnce = true;
      var cls = 'st-sound-tile' + (isSwap ? ' st-sound-tile-swap' : '');
      if (typeof onPhonemeClick === 'function') {
        var btn = htmlEl(doc, 'button', cls, isSwap ? (g + ' \u2192 ?') : g);
        btn.type = 'button';
        btn.setAttribute('data-st-swap-tile', g);
        btn.setAttribute('aria-label', isSwap ? ('Hear changing sound ' + g) : ('Hear sound ' + g));
        btn.addEventListener('click', function () { onPhonemeClick(g, btn, trial.clueWord); });
        wrap.appendChild(btn);
      } else {
        wrap.appendChild(htmlEl(doc, 'span', cls, isSwap ? (g + ' \u2192 ?') : g));
      }
    });
    return wrap;
  }

  function buildBlankSoundBoxesEl(doc, word) {
    var parts = splitWordGraphemes(String(word || '').toLowerCase());
    if (!parts.length) return null;
    var wrap = htmlEl(doc, 'div', 'st-sound-boxes');
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('data-st-blank-boxes', String(parts.length));
    wrap.setAttribute('aria-label', 'This word has ' + parts.length + ' sounds');
    wrap.appendChild(htmlEl(doc, 'span', 'st-sound-caption', 'Count the sounds (' + parts.length + '):'));
    parts.forEach(function () {
      var slot = htmlEl(doc, 'span', 'st-sound-tile st-sound-tile-blank', '\u00a0');
      slot.setAttribute('aria-hidden', 'true');
      wrap.appendChild(slot);
    });
    return wrap;
  }

  function buildSoundBoxesEl(doc, word, mode, diffIdx, onPhonemeClick, onBlendAll) {
    var parts = splitWordGraphemes(String(word || '').toLowerCase());
    var isTrain = mode === 'train';
    var wrap = htmlEl(doc, 'div', 'st-sound-boxes' + (isTrain ? ' st-train-boxes' : ''));
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('data-st-sound-box', isTrain ? 'train' : (mode === 'solved' ? 'solved' : 'retry'));
    wrap.setAttribute('aria-label', (mode === 'solved' ? 'Sound map for ' : (isTrain ? 'Blend sounds for ' : 'Sound boxes for ')) + word);
    wrap.appendChild(htmlEl(doc, 'span', 'st-sound-caption', mode === 'solved' ? 'Sound map:' : (isTrain ? 'Blend:' : 'You tapped:')));
    var tileBtns = [];
    parts.forEach(function (g, i) {
      var cls = 'st-sound-tile' + (mode === 'retry' && i === diffIdx ? ' st-sound-tile-diff' : '');
      if (typeof onPhonemeClick === 'function') {
        var btn = htmlEl(doc, 'button', cls, g);
        btn.type = 'button';
        btn.setAttribute('data-st-phoneme-tile', g);
        btn.setAttribute('aria-label', 'Hear sound ' + g);
        btn.addEventListener('click', function () { onPhonemeClick(g, btn, word); });
        tileBtns.push(btn);
        wrap.appendChild(btn);
      } else {
        wrap.appendChild(htmlEl(doc, 'span', cls, g));
      }
    });
    if (typeof onBlendAll === 'function' && parts.length) {
      var blendBtn = htmlEl(doc, 'button', 'st-audio-btn st-blend-btn', 'Blend sounds');
      blendBtn.type = 'button';
      blendBtn.title = 'Shortcut: B';
      blendBtn.setAttribute('data-st-blend-seq', '1');
      blendBtn.addEventListener('click', function () { onBlendAll(word, tileBtns, blendBtn); });
      wrap.appendChild(blendBtn);
    }
    return wrap;
  }

  function buildTrailMapRibbon(doc, route, sceneIdx) {
    var rib = htmlEl(doc, 'div', 'st-map-ribbon');
    rib.setAttribute('role', 'list');
    rib.setAttribute('aria-label', 'Today\'s story trail route');
    rib.setAttribute('data-st-trail-map', '1');
    var list = Array.isArray(route) ? route : [];
    list.forEach(function (stopId, idx) {
      var state = idx < sceneIdx ? 'done' : (idx === sceneIdx ? 'active' : 'upcoming');
      var chip = htmlEl(doc, 'span', 'st-map-stop', (idx + 1) + '. ' + (SCENE_SHORT_LABELS[stopId] || stopId));
      chip.setAttribute('role', 'listitem');
      chip.setAttribute('data-st-map-state', state);
      if (state === 'active') chip.setAttribute('aria-current', 'step');
      rib.appendChild(chip);
      var sep = htmlEl(doc, 'span', 'st-map-sep', '\u2192');
      sep.setAttribute('aria-hidden', 'true');
      rib.appendChild(sep);
    });
    var home = htmlEl(doc, 'span', 'st-map-stop', 'Cottage');
    home.setAttribute('role', 'listitem');
    home.setAttribute('data-st-map-state', sceneIdx >= list.length ? 'active' : 'upcoming');
    rib.appendChild(home);
    return rib;
  }

  function appendInteractiveZones(doc, svg, zones, placedMap, pendingItemId, handlers) {
    var h = handlers || {}, selId = h.selectedZoneId || '';
    zones.forEach(function (zone) {
      var placed = placedMap && placedMap[zone.id];
      var canPlace = pendingItemId && ITEM_BY_ID[pendingItemId] && ITEM_BY_ID[pendingItemId].zone === zone.id;
      var isSelected = !!selId && selId === zone.id;
      var cls = 'st-zone' + (placed ? ' st-zone-filled' : '') + (canPlace ? ' st-zone-target' : '');
      var attrs = { class: cls, role: 'button', tabindex: '0', 'data-st-zone': zone.id, 'aria-label': canPlace ? ('Place ' + ITEM_BY_ID[pendingItemId].name + ' in ' + zone.label) : (placed && ITEM_BY_ID[placed.itemId] ? (ITEM_BY_ID[placed.itemId].name + ' in ' + zone.label + '. View memory plaque.') : (zone.label + ' zone (empty)')) };
      if (isSelected) attrs['data-st-selected'] = '1';
      var g = svgEl(doc, 'g', attrs);
      g.appendChild(svgEl(doc, 'rect', { x: zone.x, y: zone.y, width: zone.w, height: zone.h, rx: 6, class: canPlace ? 'st-anim-glow' : '', fill: canPlace ? 'rgba(232,184,79,0.32)' : (placed ? 'transparent' : 'rgba(255,253,246,0.12)'), stroke: isSelected ? '#3F6E54' : (canPlace ? '#9B5630' : (placed ? 'transparent' : 'rgba(74,56,40,0.45)')), 'stroke-width': isSelected ? 3 : (canPlace ? 2.5 : 1.5), 'stroke-dasharray': isSelected ? '' : (canPlace ? '6 4' : (placed ? '' : '4 4')) }));
      if (placed && ITEM_BY_ID[placed.itemId]) {
        var artNode = drawPlacedItemArtwork(doc, placed.itemId, zone);
        if (h.justPlacedZoneId && h.justPlacedZoneId === zone.id) {
          artNode.setAttribute('class', (artNode.getAttribute('class') || '') + ' st-scene-pop');
          artNode.setAttribute('data-st-placed-pop', '1');
        }
        g.appendChild(artNode);
      }
      else {
        var lblTxt = canPlace ? 'Place here' : zone.label;
        var pillW = Math.min(zone.w - 8, Math.max(54, lblTxt.length * 7 + 16));
        var pillY = zone.id === 'hearth' && !canPlace ? (zone.y + 4) : (zone.y + zone.h / 2 - 10);
        g.appendChild(svgEl(doc, 'rect', { x: zone.x + (zone.w - pillW) / 2, y: pillY, width: pillW, height: 20, rx: 10, fill: 'rgba(255,253,246,0.94)', stroke: canPlace ? '#9B5630' : '#7B6855', 'stroke-width': 1.2, 'data-st-label-halo': '1' }));
        g.appendChild(svgEl(doc, 'text', { x: zone.x + zone.w / 2, y: pillY + 14, 'text-anchor': 'middle', class: 'st-zone-label' }, lblTxt));
      }
      function activate() { if (typeof h.onZoneClick === 'function') h.onZoneClick(zone.id); }
      g.addEventListener('click', activate);
      g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); activate(); } });
      svg.appendChild(g);
    });
  }

  function addSkyDefs(doc, svg, gradId, w) {
    var defs = svgEl(doc, 'defs', {});
    var lg = svgEl(doc, 'linearGradient', { id: gradId, x1: '0', y1: '0', x2: '0', y2: '1' });
    lg.appendChild(svgEl(doc, 'stop', { offset: '0%', 'stop-color': w.skyTop }));
    lg.appendChild(svgEl(doc, 'stop', { offset: '100%', 'stop-color': w.skyBot }));
    defs.appendChild(lg);
    var rg = svgEl(doc, 'radialGradient', { id: gradId + '-sun', cx: '50%', cy: '50%', r: '50%' });
    rg.appendChild(svgEl(doc, 'stop', { offset: '0%', 'stop-color': w.sunColor, 'stop-opacity': '0.9' }));
    rg.appendChild(svgEl(doc, 'stop', { offset: '55%', 'stop-color': w.sunColor, 'stop-opacity': '0.35' }));
    rg.appendChild(svgEl(doc, 'stop', { offset: '100%', 'stop-color': w.sunColor, 'stop-opacity': '0' }));
    defs.appendChild(rg);
    svg.appendChild(defs);
  }

  function buildCottageSvg(doc, weather, placedMap, pendingItemId, handlers, wallPaletteId) {
    var w = weather || WEATHER_MOODS[0], pal = WALL_BY_ID[wallPaletteId] || WALL_PALETTES[0];
    var svg = svgEl(doc, 'svg', { viewBox: '0 0 640 340', class: 'st-scene-svg st-cottage-svg', 'data-st-wall-active': pal.id, role: 'img', 'aria-label': "Wordwright's Cottage interior showing six anchor zones" });
    addSkyDefs(doc, svg, 'st-grad-cottage', w);
    svg.appendChild(svgEl(doc, 'rect', { x: 0, y: 0, width: 640, height: 252, fill: pal.wall }));
    svg.appendChild(svgEl(doc, 'rect', { x: 0, y: 252, width: 640, height: 88, fill: '#C59A6B' }));
    for (var fy = 274; fy < 340; fy += 22) svg.appendChild(svgEl(doc, 'line', { x1: 0, y1: fy, x2: 640, y2: fy, stroke: '#9E7347', 'stroke-width': 1.4 }));
    [[118, 252, 274], [320, 274, 296], [516, 296, 318], [214, 318, 340], [428, 252, 274]].forEach(function (pl) {
      svg.appendChild(svgEl(doc, 'line', { x1: pl[0], y1: pl[1], x2: pl[0], y2: pl[2], stroke: '#9E7347', 'stroke-width': 1, opacity: 0.5 }));
    });
    svg.appendChild(svgEl(doc, 'rect', { x: 0, y: 0, width: 640, height: 20, fill: pal.beam }));
    svg.appendChild(svgEl(doc, 'rect', { x: 0, y: 20, width: 22, height: 234, fill: pal.trim }));
    svg.appendChild(svgEl(doc, 'rect', { x: 618, y: 20, width: 22, height: 234, fill: pal.trim }));
    svg.appendChild(svgEl(doc, 'rect', { x: 0, y: 244, width: 640, height: 10, fill: pal.beam }));
    var clockTimes = {
      'misty-morning': { hx: 480, hy: 83, mx: 502, my: 78 },
      'sunny-meadow': { hx: 483, hy: 69, mx: 500, my: 71 },
      'autumn-breeze': { hx: 498, hy: 78, mx: 500, my: 85 },
      'golden-hour': { hx: 493, hy: 87, mx: 488, my: 92 }
    };
    var ct = clockTimes[w.id] || clockTimes['sunny-meadow'];
    var clockInteractive = !!(handlers && typeof handlers.onClockClick === 'function');
    var clockAttrs = { 'data-st-art': 'wall-clock', 'data-st-clock-mood': w.id };
    if (clockInteractive) {
      clockAttrs.class = 'st-room-hotspot';
      clockAttrs.role = 'button';
      clockAttrs.tabindex = '0';
      clockAttrs['aria-label'] = 'Check the cottage wall clock';
      clockAttrs['data-st-room-hotspot'] = 'clock';
    } else {
      clockAttrs['aria-hidden'] = 'true';
    }
    var clock = svgEl(doc, 'g', clockAttrs);
    clock.appendChild(svgEl(doc, 'circle', { cx: 488, cy: 78, r: 22, fill: '#FBF4E2', stroke: '#5D3E26', 'stroke-width': 3 }));
    [[488, 61], [505, 78], [488, 95], [471, 78]].forEach(function (tk) {
      clock.appendChild(svgEl(doc, 'circle', { cx: tk[0], cy: tk[1], r: 1.5, fill: '#7B5030' }));
    });
    clock.appendChild(svgEl(doc, 'line', { x1: 488, y1: 78, x2: ct.hx, y2: ct.hy, stroke: '#3B281B', 'stroke-width': 2.2, 'stroke-linecap': 'round' }));
    clock.appendChild(svgEl(doc, 'line', { x1: 488, y1: 78, x2: ct.mx, y2: ct.my, stroke: '#8C4D2C', 'stroke-width': 1.8, 'stroke-linecap': 'round' }));
    clock.appendChild(svgEl(doc, 'circle', { cx: 488, cy: 78, r: 2.2, fill: '#3B281B' }));
    if (clockInteractive) {
      clock.addEventListener('click', function () { handlers.onClockClick(w.id); });
      clock.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); handlers.onClockClick(w.id); } });
    }
    svg.appendChild(clock);
    svg.appendChild(svgEl(doc, 'rect', { x: 270, y: 48, width: 104, height: 88, rx: 4, fill: 'url(#st-grad-cottage)', stroke: '#5D3E26', 'stroke-width': 5 }));
    svg.appendChild(svgEl(doc, 'circle', { cx: 344, cy: 74, r: 22, fill: 'url(#st-grad-cottage-sun)' }));
    svg.appendChild(svgEl(doc, 'circle', { cx: 344, cy: 74, r: 10, fill: w.sunColor }));
    addStaticWeatherAccents(doc, svg, w.id, 270, 48, 104);
    svg.appendChild(svgEl(doc, 'path', { d: 'M270 116 Q305 96 340 112 T374 114 L374 136 L270 136 Z', fill: w.hillNear }));
    svg.appendChild(svgEl(doc, 'line', { x1: 322, y1: 48, x2: 322, y2: 136, stroke: '#5D3E26', 'stroke-width': 4 }));
    svg.appendChild(svgEl(doc, 'line', { x1: 270, y1: 92, x2: 374, y2: 92, stroke: '#5D3E26', 'stroke-width': 4 }));
    var curtains = svgEl(doc, 'g', { 'data-st-art': 'curtains', 'aria-hidden': 'true' });
    curtains.appendChild(svgEl(doc, 'path', { d: 'M264 46 L292 46 Q282 88 264 134 Z', fill: '#6D9277', stroke: '#3B281B', 'stroke-width': 1.4 }));
    curtains.appendChild(svgEl(doc, 'path', { d: 'M380 46 L352 46 Q362 88 380 134 Z', fill: '#6D9277', stroke: '#3B281B', 'stroke-width': 1.4 }));
    curtains.appendChild(svgEl(doc, 'line', { x1: 258, y1: 44, x2: 386, y2: 44, stroke: '#5D3E26', 'stroke-width': 4, 'stroke-linecap': 'round' }));
    svg.appendChild(curtains);
    svg.appendChild(svgEl(doc, 'rect', { x: 108, y: 178, width: 104, height: 96, rx: 4, fill: '#9E978B', stroke: '#4A3828', 'stroke-width': 2.5 }));
    svg.appendChild(svgEl(doc, 'line', { x1: 108, y1: 204, x2: 212, y2: 204, stroke: '#7A7368', 'stroke-width': 1.2 }));
    svg.appendChild(svgEl(doc, 'line', { x1: 108, y1: 228, x2: 126, y2: 228, stroke: '#7A7368', 'stroke-width': 1.2 }));
    svg.appendChild(svgEl(doc, 'line', { x1: 194, y1: 228, x2: 212, y2: 228, stroke: '#7A7368', 'stroke-width': 1.2 }));
    svg.appendChild(svgEl(doc, 'rect', { x: 100, y: 170, width: 120, height: 10, rx: 2, fill: '#6E4A2E', stroke: '#3B281B', 'stroke-width': 1.8, 'data-st-art': 'mantle' }));
    svg.appendChild(svgEl(doc, 'path', { d: 'M126 274 L126 218 A34 28 0 0 1 194 218 L194 274 Z', fill: '#3A2E25' }));
    svg.appendChild(svgEl(doc, 'line', { x1: 138, y1: 270, x2: 182, y2: 266, stroke: '#5D3E26', 'stroke-width': 6, 'stroke-linecap': 'round' }));
    var hsOn = !!(handlers && typeof handlers.onHotspotClick === 'function');
    var flameAttrs = { class: hsOn ? 'st-anim-flame st-room-hotspot' : 'st-anim-flame' };
    if (hsOn) {
      flameAttrs.role = 'button';
      flameAttrs.tabindex = '0';
      flameAttrs['aria-label'] = 'Warm up by the cottage hearth';
      flameAttrs['data-st-room-hotspot'] = 'hearth';
    }
    var flames = svgEl(doc, 'g', flameAttrs);
    flames.appendChild(svgEl(doc, 'path', { d: 'M146 274 Q160 232 174 274 Z', fill: '#E4903D' }));
    flames.appendChild(svgEl(doc, 'path', { d: 'M152 274 Q160 248 168 274 Z', fill: '#F7D87C' }));
    if (hsOn) {
      flames.addEventListener('click', function () { handlers.onHotspotClick('hearth', w.id); });
      flames.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); handlers.onHotspotClick('hearth', w.id); } });
    }
    svg.appendChild(flames);
    svg.appendChild(svgEl(doc, 'rect', { x: 438, y: 138, width: 98, height: 102, rx: 3, fill: '#9A6B44', stroke: '#3B281B', 'stroke-width': 2.5 }));
    svg.appendChild(svgEl(doc, 'rect', { x: 446, y: 146, width: 82, height: 86, fill: '#6E4A2E' }));
    svg.appendChild(svgEl(doc, 'rect', { x: 440, y: 262, width: 116, height: 14, rx: 3, fill: '#8B5E38', stroke: '#3B281B', 'stroke-width': 2 }));
    svg.appendChild(svgEl(doc, 'rect', { x: 452, y: 276, width: 10, height: 34, fill: '#6E4A2E' }));
    svg.appendChild(svgEl(doc, 'rect', { x: 534, y: 276, width: 10, height: 34, fill: '#6E4A2E' }));
    svg.appendChild(svgEl(doc, 'rect', { x: 34, y: 130, width: 52, height: 122, rx: 6, fill: '#4E7A5F', stroke: '#2B2118', 'stroke-width': 2.5 }));
    svg.appendChild(svgEl(doc, 'rect', { x: 44, y: 144, width: 32, height: 32, rx: 3, fill: 'url(#st-grad-cottage)', stroke: '#2B2118', 'stroke-width': 1.6 }));
    svg.appendChild(svgEl(doc, 'line', { x1: 60, y1: 144, x2: 60, y2: 176, stroke: '#2B2118', 'stroke-width': 1.4 }));
    svg.appendChild(svgEl(doc, 'circle', { cx: 74, cy: 196, r: 4, fill: '#E8B84F', stroke: '#3B281B', 'stroke-width': 1.2 }));
    svg.appendChild(svgEl(doc, 'rect', { x: 28, y: 256, width: 64, height: 16, rx: 4, fill: '#B66348', stroke: '#4A3828', 'stroke-width': 1.4, 'data-st-art': 'welcome-mat' }));
    if (w.id === 'golden-hour') {
      svg.appendChild(svgEl(doc, 'polygon', { points: '270,136 374,136 446,320 202,320', fill: 'rgba(247,216,124,0.16)', 'pointer-events': 'none', 'data-st-window-beam': '1' }));
    } else if (w.id === 'sunny-meadow') {
      svg.appendChild(svgEl(doc, 'polygon', { points: '270,136 374,136 418,308 232,308', fill: 'rgba(255,250,224,0.14)', 'pointer-events': 'none', 'data-st-window-beam': 'sunny' }));
    } else if (w.id === 'misty-morning') {
      svg.appendChild(svgEl(doc, 'line', { x1: 278, y1: 68, x2: 366, y2: 68, stroke: 'rgba(255,255,255,0.45)', 'stroke-width': 6, 'stroke-linecap': 'round', 'pointer-events': 'none', 'data-st-window-mist': '1' }));
      svg.appendChild(svgEl(doc, 'line', { x1: 286, y1: 106, x2: 356, y2: 106, stroke: 'rgba(255,255,255,0.35)', 'stroke-width': 5, 'stroke-linecap': 'round', 'pointer-events': 'none' }));
    } else if (w.id === 'autumn-breeze') {
      svg.appendChild(svgEl(doc, 'ellipse', { cx: 298, cy: 76, rx: 5, ry: 2.6, fill: '#C87844', opacity: 0.78, transform: 'rotate(-18 298 76)', 'pointer-events': 'none', 'data-st-window-leaf': '1' }));
      svg.appendChild(svgEl(doc, 'ellipse', { cx: 348, cy: 104, rx: 4.5, ry: 2.2, fill: '#D9A74A', opacity: 0.82, transform: 'rotate(24 348 104)', 'pointer-events': 'none' }));
    }
    if (placedMap && placedMap.workbench && placedMap.workbench.itemId === 'brass-lamp') {
      svg.appendChild(svgEl(doc, 'circle', { cx: 498, cy: 256, r: 62, fill: 'rgba(247,216,124,0.24)', class: 'st-anim-glow', 'pointer-events': 'none', 'data-st-cozy-glow': 'brass-lamp' }));
    }
    appendInteractiveZones(doc, svg, COTTAGE_ZONES, placedMap, pendingItemId, handlers);
    svg.appendChild(drawRoomCompanionBadge(doc, handlers && handlers.companionId, 232, 224, handlers && handlers.onCompanionClick));
    return svg;
  }

  function buildPorchSvg(doc, weather, placedMap, pendingItemId, handlers) {
    var w = weather || WEATHER_MOODS[0];
    var svg = svgEl(doc, 'svg', { viewBox: '0 0 640 340', class: 'st-scene-svg st-porch-svg', role: 'img', 'aria-label': "Wordwright's Front Porch and Garden showing six outdoor anchor zones" });
    addSkyDefs(doc, svg, 'st-grad-porch', w);
    svg.appendChild(svgEl(doc, 'rect', { x: 0, y: 0, width: 640, height: 185, fill: 'url(#st-grad-porch)' }));
    svg.appendChild(svgEl(doc, 'circle', { cx: 520, cy: 52, r: 44, fill: 'url(#st-grad-porch-sun)' }));
    svg.appendChild(svgEl(doc, 'circle', { cx: 520, cy: 52, r: 22, fill: w.sunColor }));
    addStaticWeatherAccents(doc, svg, w.id, 0, 10, 640);
    svg.appendChild(svgEl(doc, 'path', { d: 'M0 156 Q160 112 340 148 T640 132 L640 210 L0 210 Z', fill: w.hillFar }));
    svg.appendChild(svgEl(doc, 'rect', { x: 0, y: 200, width: 640, height: 140, fill: w.hillNear }));
    var walk = svgEl(doc, 'g', { 'data-st-art': 'walkway', 'aria-hidden': 'true' });
    [[325, 266, 36, 9], [318, 288, 42, 10], [332, 314, 48, 11]].forEach(function (st) {
      walk.appendChild(svgEl(doc, 'ellipse', { cx: st[0], cy: st[1], rx: st[2], ry: st[3], fill: '#DDD3BF', stroke: '#7A6D58', 'stroke-width': 1.4 }));
    });
    svg.appendChild(walk);
    [[54, 294, '#F7DF8D'], [72, 308, '#FFFDF8'], [574, 298, '#F7DF8D'], [596, 312, '#E6A896']].forEach(function (fl) {
      svg.appendChild(svgEl(doc, 'circle', { cx: fl[0], cy: fl[1], r: 3.5, fill: fl[2], stroke: '#5C4018', 'stroke-width': 0.8 }));
    });
    for (var fx = 18; fx < 630; fx += 34) svg.appendChild(svgEl(doc, 'rect', { x: fx, y: 162, width: 12, height: 48, rx: 2, fill: '#F8F1DF', stroke: '#5D4E3B', 'stroke-width': 1.4 }));
    svg.appendChild(svgEl(doc, 'rect', { x: 0, y: 176, width: 640, height: 7, fill: '#EFE3CA', stroke: '#5D4E3B', 'stroke-width': 1.2 }));
    svg.appendChild(svgEl(doc, 'polygon', { points: '170,136 330,44 490,136', fill: '#8C5338', stroke: '#3B281B', 'stroke-width': 2.5 }));
    svg.appendChild(svgEl(doc, 'circle', { cx: 330, cy: 69, r: 12, fill: 'url(#st-grad-porch)', stroke: '#3B281B', 'stroke-width': 2.4, 'data-st-art': 'gable-window' }));
    svg.appendChild(svgEl(doc, 'line', { x1: 318, y1: 69, x2: 342, y2: 69, stroke: '#3B281B', 'stroke-width': 1.4 }));
    svg.appendChild(svgEl(doc, 'line', { x1: 330, y1: 57, x2: 330, y2: 81, stroke: '#3B281B', 'stroke-width': 1.4 }));
    [76, 98, 118].forEach(function (ry) {
      var half = (ry - 44) * 1.65;
      svg.appendChild(svgEl(doc, 'line', { x1: 330 - half, y1: ry, x2: 330 + half, y2: ry, stroke: '#6E3E28', 'stroke-width': 1.2, opacity: 0.6 }));
    });
    svg.appendChild(svgEl(doc, 'rect', { x: 186, y: 136, width: 288, height: 102, fill: '#EFE0C2', stroke: '#3B281B', 'stroke-width': 2.2 }));
    svg.appendChild(svgEl(doc, 'rect', { x: 196, y: 136, width: 8, height: 102, fill: '#C8A570' }));
    svg.appendChild(svgEl(doc, 'rect', { x: 456, y: 136, width: 8, height: 102, fill: '#C8A570' }));
    svg.appendChild(svgEl(doc, 'rect', { x: 298, y: 158, width: 54, height: 80, rx: 4, fill: '#4E7A5F', stroke: '#2B2118', 'stroke-width': 2.2 }));
    svg.appendChild(svgEl(doc, 'circle', { cx: 342, cy: 202, r: 3.5, fill: '#E8B84F', stroke: '#2B2118', 'stroke-width': 1.1 }));
    var plOn = !!(handlers && typeof handlers.onHotspotClick === 'function');
    var plAttrs = plOn ? { class: 'st-room-hotspot', role: 'button', tabindex: '0', 'aria-label': 'Check the front porch lantern', 'data-st-room-hotspot': 'porch-light' } : { 'aria-hidden': 'true' };
    var pLight = svgEl(doc, 'g', plAttrs);
    pLight.appendChild(svgEl(doc, 'circle', { cx: 284, cy: 176, r: 10, fill: 'rgba(247,216,124,0.38)', class: 'st-anim-glow' }));
    pLight.appendChild(svgEl(doc, 'rect', { x: 279, y: 170, width: 10, height: 12, rx: 2, fill: '#F9D672', stroke: '#4A3828', 'stroke-width': 1.3 }));
    if (plOn) {
      pLight.addEventListener('click', function () { handlers.onHotspotClick('porch-light', w.id); });
      pLight.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); handlers.onHotspotClick('porch-light', w.id); } });
    }
    svg.appendChild(pLight);
    svg.appendChild(svgEl(doc, 'rect', { x: 156, y: 234, width: 348, height: 22, rx: 3, fill: '#B68658', stroke: '#3B281B', 'stroke-width': 2 }));
    svg.appendChild(svgEl(doc, 'rect', { x: 300, y: 242, width: 50, height: 11, rx: 3, fill: '#B66348', stroke: '#4A3828', 'stroke-width': 1.2, 'data-st-art': 'welcome-mat' }));
    appendInteractiveZones(doc, svg, PORCH_ZONES, placedMap, pendingItemId, handlers);
    svg.appendChild(drawRoomCompanionBadge(doc, handlers && handlers.companionId, 224, 218, handlers && handlers.onCompanionClick));
    return svg;
  }

  function buildObservatorySvg(doc, weather, placedMap, pendingItemId, handlers, wallPaletteId) {
    var w = weather || WEATHER_MOODS[0], pal = WALL_BY_ID[wallPaletteId] || WALL_PALETTES[0];
    var svg = svgEl(doc, 'svg', { viewBox: '0 0 640 340', class: 'st-scene-svg st-observatory-svg', 'data-st-wall-active': pal.id, role: 'img', 'aria-label': "Attic Observatory Workshop showing six anchor zones" });
    addSkyDefs(doc, svg, 'st-grad-obs', w);
    svg.appendChild(svgEl(doc, 'polygon', { points: '0,145 320,10 640,145 640,340 0,340', fill: pal.attic, stroke: pal.beam, 'stroke-width': 4 }));
    var rafters = svgEl(doc, 'g', { 'data-st-art': 'rafters', 'aria-hidden': 'true' });
    rafters.appendChild(svgEl(doc, 'line', { x1: 60, y1: 120, x2: 190, y2: 246, stroke: pal.beam, 'stroke-width': 4, opacity: 0.45 }));
    rafters.appendChild(svgEl(doc, 'line', { x1: 580, y1: 120, x2: 450, y2: 246, stroke: pal.beam, 'stroke-width': 4, opacity: 0.45 }));
    svg.appendChild(rafters);
    var starsOn = !!(handlers && typeof handlers.onHotspotClick === 'function');
    var starAttrs = { 'data-st-art': 'attic-stars' };
    if (starsOn) {
      starAttrs.class = 'st-room-hotspot';
      starAttrs.role = 'button';
      starAttrs.tabindex = '0';
      starAttrs['aria-label'] = 'Look at the attic stars';
      starAttrs['data-st-room-hotspot'] = 'attic-stars';
    } else {
      starAttrs['aria-hidden'] = 'true';
    }
    var atticStars = svgEl(doc, 'g', starAttrs);
    atticStars.appendChild(svgEl(doc, 'path', { d: 'M144 92 A9 9 0 1 0 156 104 A7 7 0 1 1 144 92 Z', fill: '#E8B84F', opacity: 0.72 }));
    [[122, 108], [170, 96], [186, 114]].forEach(function (pt) {
      atticStars.appendChild(svgEl(doc, 'circle', { cx: pt[0], cy: pt[1], r: 2.1, fill: '#F7DF8D', class: 'st-anim-twinkle' }));
    });
    if (starsOn) {
      atticStars.addEventListener('click', function () { handlers.onHotspotClick('attic-stars', w.id); });
      atticStars.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); handlers.onHotspotClick('attic-stars', w.id); } });
    }
    svg.appendChild(atticStars);
    svg.appendChild(svgEl(doc, 'rect', { x: 0, y: 246, width: 640, height: 94, fill: '#B68A5C' }));
    for (var ofy = 268; ofy < 340; ofy += 22) svg.appendChild(svgEl(doc, 'line', { x1: 0, y1: ofy, x2: 640, y2: ofy, stroke: '#8E623C', 'stroke-width': 1.3, opacity: 0.65 }));
    var hatch = svgEl(doc, 'g', { 'data-st-art': 'attic-hatch', 'aria-hidden': 'true' });
    hatch.appendChild(svgEl(doc, 'rect', { x: 562, y: 294, width: 62, height: 32, rx: 3, fill: '#9A6B44', stroke: '#4A3828', 'stroke-width': 1.8 }));
    hatch.appendChild(svgEl(doc, 'circle', { cx: 593, cy: 310, r: 4, fill: 'none', stroke: '#3B281B', 'stroke-width': 1.8 }));
    svg.appendChild(hatch);
    svg.appendChild(svgEl(doc, 'rect', { x: 236, y: 36, width: 168, height: 82, rx: 14, fill: 'url(#st-grad-obs)', stroke: pal.beam, 'stroke-width': 5 }));
    svg.appendChild(svgEl(doc, 'circle', { cx: 364, cy: 64, r: 22, fill: 'url(#st-grad-obs-sun)' }));
    svg.appendChild(svgEl(doc, 'circle', { cx: 364, cy: 64, r: 11, fill: w.sunColor }));
    addStaticWeatherAccents(doc, svg, w.id, 236, 36, 168);
    svg.appendChild(svgEl(doc, 'line', { x1: 320, y1: 36, x2: 320, y2: 118, stroke: pal.beam, 'stroke-width': 3 }));
    svg.appendChild(svgEl(doc, 'rect', { x: 222, y: 266, width: 182, height: 14, rx: 3, fill: '#8B5E38', stroke: '#3B281B', 'stroke-width': 2 }));
    if (placedMap && placedMap.skylight && placedMap.skylight.itemId === 'stained-skylight') {
      svg.appendChild(svgEl(doc, 'polygon', { points: '240,118 400,118 450,316 190,316', fill: 'rgba(242,201,107,0.20)', class: 'st-anim-glow', 'pointer-events': 'none', 'data-st-cozy-glow': 'stained-skylight' }));
    }
    appendInteractiveZones(doc, svg, OBSERVATORY_ZONES, placedMap, pendingItemId, handlers);
    svg.appendChild(drawRoomCompanionBadge(doc, handlers && handlers.companionId, 206, 224, handlers && handlers.onCompanionClick));
    return svg;
  }

  function buildSceneBackdropSvg(doc, sceneId, weather, progress, companionId) {
    var w = weather || WEATHER_MOODS[0], comp = COMPANION_BY_ID[companionId] || COMPANIONS[0];
    var p = progress && typeof progress === 'object' ? progress : { solved: 0, total: 4 };
    var solved = Math.max(0, Number(p.solved) || 0), total = Math.max(1, Number(p.total) || 4), pop = !!p.justSolved;
    var gradId = 'st-grad-scene-' + sceneId;
    var svg = svgEl(doc, 'svg', { viewBox: '0 0 640 164', class: 'st-scene-svg st-backdrop-svg', 'data-st-scene-bg': sceneId, 'data-st-progress': solved + '/' + total, 'aria-hidden': 'true', focusable: 'false' });
    addSkyDefs(doc, svg, gradId, w);
    svg.appendChild(svgEl(doc, 'rect', { x: 0, y: 0, width: 640, height: 164, fill: 'url(#' + gradId + ')' }));
    svg.appendChild(svgEl(doc, 'circle', { cx: 540, cy: 44, r: 44, fill: 'url(#' + gradId + '-sun)' }));
    svg.appendChild(svgEl(doc, 'circle', { cx: 540, cy: 44, r: 21, fill: w.sunColor }));
    addStaticWeatherAccents(doc, svg, w.id, 0, 8, 640);
    svg.appendChild(svgEl(doc, 'path', { d: 'M0 108 Q160 66 320 98 T640 84 L640 164 L0 164 Z', fill: w.hillFar }));
    svg.appendChild(svgEl(doc, 'path', { d: 'M0 124 Q190 92 380 122 T640 112 L640 164 L0 164 Z', fill: w.hillNear }));
    if (sceneId === 'brook') {
      var reeds = svgEl(doc, 'g', { class: 'st-anim-sway', 'data-st-scene-detail': 'reeds' });
      [56, 68, 82, 562, 576, 592].forEach(function (rxPos, idx) {
        reeds.appendChild(svgEl(doc, 'line', { x1: rxPos, y1: 126, x2: rxPos + (idx % 2 ? 3 : -3), y2: 102 + (idx % 3) * 4, stroke: '#4A6E4D', 'stroke-width': 2.2, 'stroke-linecap': 'round' }));
        reeds.appendChild(svgEl(doc, 'ellipse', { cx: rxPos + (idx % 2 ? 3 : -3), cy: 104 + (idx % 3) * 4, rx: 2.2, ry: 5, fill: '#6E4A2E' }));
      });
      svg.appendChild(reeds);
      svg.appendChild(svgEl(doc, 'path', { d: 'M0 126 Q180 116 320 132 T640 124 L640 164 L0 164 Z', fill: '#7BA8B8' }));
      svg.appendChild(svgEl(doc, 'path', { d: 'M48 140 Q112 134 176 142 M260 144 Q330 136 400 144 M460 139 Q530 133 595 141', class: 'st-anim-water', fill: 'none', stroke: '#D7EDF3', 'stroke-width': 2.5, 'stroke-linecap': 'round' }));
      var stoneCount = Math.min(4, Math.max(2, total)), hopX = 86;
      for (var i = 0; i < stoneCount; i++) {
        var sx = 175 + i * 110, lit = i < solved; if (lit) hopX = sx;
        if (lit) svg.appendChild(svgEl(doc, 'ellipse', { cx: sx, cy: 141, rx: 38, ry: 14, fill: 'none', stroke: '#EBF6F9', 'stroke-width': 1.5, opacity: 0.7 }));
        svg.appendChild(svgEl(doc, 'ellipse', { cx: sx, cy: 138, rx: 32, ry: 12, fill: lit ? '#F2D68A' : '#CFC7B6', stroke: '#4A3828', 'stroke-width': 2, 'data-st-stone-lit': lit ? '1' : '0' }));
        svg.appendChild(svgEl(doc, 'text', { x: sx, y: 142, 'text-anchor': 'middle', 'font-size': 11, fill: '#3B281B', 'font-weight': 700 }, String(i + 1)));
      }
      var pipAttrs = { cx: hopX, cy: 118, r: 9, fill: comp.color, stroke: '#3B281B', 'stroke-width': 1.8, 'data-st-pip-hop': String(solved), 'data-st-brook-comp': comp.id };
      if (pop && solved > 0) { pipAttrs.class = 'st-scene-pop'; pipAttrs['data-st-scene-pop'] = '1'; }
      svg.appendChild(svgEl(doc, 'circle', pipAttrs));
      if (comp.id === 'clover') {
        svg.appendChild(svgEl(doc, 'ellipse', { cx: hopX - 4, cy: 103, rx: 3, ry: 7.5, fill: comp.color, stroke: '#3B281B', 'stroke-width': 1.2 }));
        svg.appendChild(svgEl(doc, 'ellipse', { cx: hopX + 4, cy: 103, rx: 3, ry: 7.5, fill: comp.color, stroke: '#3B281B', 'stroke-width': 1.2 }));
      } else if (comp.id === 'barnaby') {
        svg.appendChild(svgEl(doc, 'circle', { cx: hopX - 7, cy: 111, r: 3.2, fill: comp.color, stroke: '#2B2118', 'stroke-width': 1.2 }));
        svg.appendChild(svgEl(doc, 'circle', { cx: hopX + 7, cy: 111, r: 3.2, fill: comp.color, stroke: '#2B2118', 'stroke-width': 1.2 }));
      } else if (comp.id === 'bramble') {
        svg.appendChild(svgEl(doc, 'polygon', { points: (hopX - 8) + ',112 ' + (hopX - 7) + ',105 ' + (hopX - 2) + ',110', fill: '#63462E', stroke: '#3B281B', 'stroke-width': 1.1 }));
        svg.appendChild(svgEl(doc, 'polygon', { points: (hopX + 8) + ',112 ' + (hopX + 7) + ',105 ' + (hopX + 2) + ',110', fill: '#63462E', stroke: '#3B281B', 'stroke-width': 1.1 }));
        svg.appendChild(svgEl(doc, 'polygon', { points: (hopX - 2.2) + ',120 ' + (hopX + 2.2) + ',120 ' + hopX + ',123.5', fill: '#E4A53C' }));
      } else {
        svg.appendChild(svgEl(doc, 'polygon', { points: (hopX - 6) + ',112 ' + (hopX - 4) + ',102 ' + (hopX - 1) + ',110', fill: comp.color, stroke: '#3B281B', 'stroke-width': 1.2 }));
        svg.appendChild(svgEl(doc, 'polygon', { points: (hopX + 6) + ',112 ' + (hopX + 4) + ',102 ' + (hopX + 1) + ',110', fill: comp.color, stroke: '#3B281B', 'stroke-width': 1.2 }));
      }
      svg.appendChild(svgEl(doc, 'circle', { cx: hopX - 3, cy: 117, r: 1.2, fill: '#2B2118' }));
      svg.appendChild(svgEl(doc, 'circle', { cx: hopX + 3, cy: 117, r: 1.2, fill: '#2B2118' }));
    } else if (sceneId === 'train') {
      svg.appendChild(svgEl(doc, 'polygon', { points: '96,118 112,72 128,118', fill: '#4E7A5F', stroke: '#2F4E30', 'stroke-width': 1.4 }));
      svg.appendChild(svgEl(doc, 'polygon', { points: '68,120 82,82 96,120', fill: '#5E8E5A', stroke: '#2F4E30', 'stroke-width': 1.2 }));
      svg.appendChild(svgEl(doc, 'line', { x1: 0, y1: 138, x2: 640, y2: 138, stroke: '#5D3E26', 'stroke-width': 4 }));
      for (var rx = 20; rx < 640; rx += 32) svg.appendChild(svgEl(doc, 'rect', { x: rx, y: 136, width: 10, height: 10, fill: '#6E4A2E' }));
      var puff = svgEl(doc, 'g', { class: 'st-anim-puff' });
      puff.appendChild(svgEl(doc, 'ellipse', { cx: 536, cy: 52, rx: 14, ry: 8, fill: '#FFFFFF', opacity: 0.72 }));
      puff.appendChild(svgEl(doc, 'ellipse', { cx: 554, cy: 42, rx: 10, ry: 6, fill: '#FFFFFF', opacity: 0.58 }));
      svg.appendChild(puff);
      svg.appendChild(svgEl(doc, 'polygon', { points: '554,106 616,92 616,126 554,114', fill: 'rgba(247,216,124,0.28)', class: 'st-anim-glow' }));
      svg.appendChild(svgEl(doc, 'rect', { x: 458, y: 92, width: 96, height: 36, rx: 4, fill: '#3F6E54', stroke: '#2B2118', 'stroke-width': 2 }));
      svg.appendChild(svgEl(doc, 'rect', { x: 462, y: 68, width: 38, height: 26, rx: 2, fill: '#B66348', stroke: '#2B2118', 'stroke-width': 2 }));
      svg.appendChild(svgEl(doc, 'rect', { x: 526, y: 66, width: 14, height: 26, fill: '#3B281B' }));
      svg.appendChild(svgEl(doc, 'circle', { cx: 478, cy: 130, r: 9, fill: '#2B2118' }));
      svg.appendChild(svgEl(doc, 'circle', { cx: 534, cy: 130, r: 9, fill: '#2B2118' }));
      for (var t = 0; t < Math.min(4, solved); t++) {
        var tx = 368 - t * 84;
        svg.appendChild(svgEl(doc, 'rect', { x: tx + 70, y: 112, width: 18, height: 5, fill: '#3B281B', 'data-st-scene-detail': 'couplings' }));
        var carAttrs = { x: tx, y: 98, width: 70, height: 28, rx: 4, fill: t % 2 ? '#D9A74A' : '#698FA8', stroke: '#2B2118', 'stroke-width': 2, 'data-st-train-car': String(t + 1) };
        if (pop && t === Math.min(4, solved) - 1) { carAttrs.class = 'st-scene-pop'; carAttrs['data-st-scene-pop'] = '1'; }
        svg.appendChild(svgEl(doc, 'rect', carAttrs));
        svg.appendChild(svgEl(doc, 'rect', { x: tx + 10, y: 104, width: 14, height: 10, rx: 2, fill: '#FBF4E2', stroke: '#2B2118', 'stroke-width': 1 }));
        svg.appendChild(svgEl(doc, 'rect', { x: tx + 32, y: 104, width: 14, height: 10, rx: 2, fill: '#FBF4E2', stroke: '#2B2118', 'stroke-width': 1 }));
        svg.appendChild(svgEl(doc, 'circle', { cx: tx + 16, cy: 130, r: 7, fill: '#2B2118' }));
        svg.appendChild(svgEl(doc, 'circle', { cx: tx + 54, cy: 130, r: 7, fill: '#2B2118' }));
      }
    } else if (sceneId === 'crates') {
      var lh = svgEl(doc, 'g', { 'data-st-scene-detail': 'lighthouse' });
      lh.appendChild(svgEl(doc, 'circle', { cx: 562, cy: 62, r: 22, fill: 'rgba(255,229,143,0.38)', class: 'st-anim-glow' }));
      lh.appendChild(svgEl(doc, 'polygon', { points: '546,126 554,68 570,68 578,126', fill: '#FBF6EA', stroke: '#4A3828', 'stroke-width': 1.5 }));
      lh.appendChild(svgEl(doc, 'rect', { x: 551, y: 88, width: 22, height: 11, fill: '#B66348' }));
      lh.appendChild(svgEl(doc, 'rect', { x: 554, y: 58, width: 16, height: 10, fill: '#FFE58F', stroke: '#4A3828', 'stroke-width': 1.3 }));
      lh.appendChild(svgEl(doc, 'polygon', { points: '551,58 562,48 573,58', fill: '#8C4D2C' }));
      svg.appendChild(lh);
      var boat = svgEl(doc, 'g', { class: 'st-anim-bob' });
      boat.appendChild(svgEl(doc, 'polygon', { points: '110,98 110,64 138,94', fill: '#FBF6EA', stroke: '#5D4E3B', 'stroke-width': 1.4 }));
      boat.appendChild(svgEl(doc, 'path', { d: 'M96 98 L148 98 L140 108 L104 108 Z', fill: '#8C5338', stroke: '#3B281B', 'stroke-width': 1.2 }));
      svg.appendChild(boat);
      svg.appendChild(svgEl(doc, 'path', { d: 'M180 34 Q186 28 192 34 Q198 28 204 34 M222 46 Q226 42 230 46 Q234 42 238 46', fill: 'none', stroke: '#4A3828', 'stroke-width': 1.4, 'stroke-linecap': 'round', opacity: 0.6 }));
      svg.appendChild(svgEl(doc, 'rect', { x: 0, y: 126, width: 640, height: 38, fill: '#9E7347', stroke: '#4A3828', 'stroke-width': 2 }));
      svg.appendChild(svgEl(doc, 'rect', { x: 0, y: 148, width: 640, height: 16, fill: '#6D99B0', 'data-st-scene-detail': 'water' }));
      svg.appendChild(svgEl(doc, 'path', { d: 'M24 156 Q80 151 136 156 M240 155 Q310 150 380 155 M470 156 Q540 151 610 156', class: 'st-anim-water', fill: 'none', stroke: '#D7EDF3', 'stroke-width': 2, 'stroke-linecap': 'round' }));
      [88, 220, 418, 520].forEach(function (px) {
        svg.appendChild(svgEl(doc, 'rect', { x: px, y: 128, width: 12, height: 36, fill: '#7B5030', opacity: 0.55 }));
      });
      svg.appendChild(svgEl(doc, 'rect', { x: 248, y: 118, width: 146, height: 10, rx: 3, fill: '#5D3E26' }));
      for (var c = 0; c < Math.min(4, solved); c++) {
        var crateAttrs = { x: 262 + (c % 2) * 44, y: 94 - Math.floor(c / 2) * 24, width: 38, height: 22, rx: 2, fill: '#D9AE73', stroke: '#4A3828', 'stroke-width': 1.8, 'data-st-crate-stack': String(c + 1) };
        if (pop && c === Math.min(4, solved) - 1) { crateAttrs.class = 'st-scene-pop'; crateAttrs['data-st-scene-pop'] = '1'; }
        svg.appendChild(svgEl(doc, 'rect', crateAttrs));
      }
    } else if (sceneId === 'garden') {
      [44, 78, 488, 522, 556].forEach(function (fxPos) {
        svg.appendChild(svgEl(doc, 'rect', { x: fxPos, y: 118, width: 6, height: 26, rx: 1, fill: '#C8A570', stroke: '#5D4E3B', 'stroke-width': 1 }));
      });
      svg.appendChild(svgEl(doc, 'rect', { x: 146, y: 82, width: 22, height: 64, fill: '#7B5030', stroke: '#3B281B', 'stroke-width': 1.8 }));
      svg.appendChild(svgEl(doc, 'circle', { cx: 158, cy: 62, r: 44, fill: '#5E8E5A', stroke: '#2F4E30', 'stroke-width': 2 }));
      svg.appendChild(svgEl(doc, 'circle', { cx: 142, cy: 48, r: 22, fill: '#73A66D', opacity: 0.55 }));
      var tf = svgEl(doc, 'g', { class: 'st-anim-sway', 'data-st-scene-detail': 'tree-fruit' });
      [[140, 48], [172, 46], [148, 74], [178, 72]].forEach(function (pt, idx) {
        tf.appendChild(svgEl(doc, 'circle', { cx: pt[0], cy: pt[1], r: 5, fill: idx % 2 ? '#E09B3D' : '#C8553D', stroke: '#4A3828', 'stroke-width': 1 }));
      });
      svg.appendChild(tf);
      svg.appendChild(svgEl(doc, 'path', { d: 'M300 120 L404 120 L392 148 L312 148 Z', fill: '#C89A63', stroke: '#4A3828', 'stroke-width': 2 }));
      svg.appendChild(svgEl(doc, 'line', { x1: 306, y1: 130, x2: 398, y2: 130, stroke: '#9E7347', 'stroke-width': 1.2 }));
      svg.appendChild(svgEl(doc, 'line', { x1: 310, y1: 139, x2: 394, y2: 139, stroke: '#9E7347', 'stroke-width': 1.2 }));
      for (var a = 0; a < Math.min(4, solved); a++) {
        var appleAttrs = { cx: 320 + a * 22, cy: 114, r: 10, fill: a % 2 ? '#E09B3D' : '#C8553D', stroke: '#4A3828', 'stroke-width': 1.6, 'data-st-basket-fruit': String(a + 1) };
        if (pop && a === Math.min(4, solved) - 1) { appleAttrs.class = 'st-scene-pop'; appleAttrs['data-st-scene-pop'] = '1'; }
        svg.appendChild(svgEl(doc, 'circle', appleAttrs));
      }
    } else {
      var ratio = Math.min(1, solved / total), glowR = 16 + Math.round(ratio * 28);
      if (solved > 0) {
        var stars = svgEl(doc, 'g', { class: 'st-anim-twinkle', 'data-st-scene-detail': 'stars' });
        [[110, 26], [186, 40], [420, 24], [472, 44]].forEach(function (stPt) {
          stars.appendChild(svgEl(doc, 'circle', { cx: stPt[0], cy: stPt[1], r: 2.2, fill: '#FFFDF8', opacity: 0.9 }));
        });
        svg.appendChild(stars);
      }
      svg.appendChild(svgEl(doc, 'rect', { x: 298, y: 36, width: 12, height: 128, fill: '#5D3E26' }));
      svg.appendChild(svgEl(doc, 'rect', { x: 244, y: 52, width: 120, height: 26, rx: 4, fill: '#D9B886', stroke: '#3B281B', 'stroke-width': 2 }));
      svg.appendChild(svgEl(doc, 'circle', { cx: 368, cy: 84, r: glowR, fill: 'rgba(247,216,124,' + (0.22 + ratio * 0.48).toFixed(2) + ')', class: 'st-anim-glow', 'data-st-lantern-glow': String(glowR) }));
      var glassAttrs = { x: 358, y: 74, width: 20, height: 24, rx: 4, fill: ratio > 0 ? '#FFE58F' : '#D9C58D', stroke: '#4A3828', 'stroke-width': 2 };
      if (pop && solved > 0) { glassAttrs.class = 'st-scene-pop'; glassAttrs['data-st-scene-pop'] = '1'; }
      svg.appendChild(svgEl(doc, 'rect', glassAttrs));
      var camp = svgEl(doc, 'g', { 'data-st-scene-detail': 'campfire' });
      camp.appendChild(svgEl(doc, 'line', { x1: 184, y1: 148, x2: 218, y2: 142, stroke: '#5D3E26', 'stroke-width': 5, 'stroke-linecap': 'round' }));
      camp.appendChild(svgEl(doc, 'line', { x1: 186, y1: 141, x2: 218, y2: 149, stroke: '#4A301D', 'stroke-width': 5, 'stroke-linecap': 'round' }));
      camp.appendChild(svgEl(doc, 'path', { d: 'M192 142 Q201 118 210 142 Z', fill: '#E0823C', class: 'st-anim-flame' }));
      camp.appendChild(svgEl(doc, 'path', { d: 'M196 142 Q201 126 206 142 Z', fill: '#F9D672', class: 'st-anim-flame' }));
      svg.appendChild(camp);
    }
    return svg;
  }

  function collectCottageWords(cottageState) {
    var st = normalizeCottageObj(cottageState);
    var out = [], seen = Object.create(null);
    Object.keys(st.placed).forEach(function (zoneId) {
      var rec = st.placed[zoneId];
      (Array.isArray(rec.words) ? rec.words : []).forEach(function (raw) {
        var w = cleanStr(raw, 24), key = w.toLowerCase();
        if (w && !seen[key] && out.length < 36) { seen[key] = true; out.push(w); }
      });
    });
    return out;
  }

  function inferSubjectFromWords(words, fallback) {
    var fb = (fallback === 'math' || fallback === 'vocab' || fallback === 'phonics') ? fallback : 'phonics';
    var list = Array.isArray(words) ? words : [];
    if (!list.length) return fb;
    if (list.every(function (w) { return !!parseMathFact(w); })) return 'math';
    return fb;
  }

  function normalizeCottageObj(parsed) {
    var empty = { placed: Object.create(null), unlockedIds: [], day: 1, log: [], companion: 'pip', wallPalette: 'parchment', weatherPref: 'auto', lastRoute: [] };
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return empty;
    var placed = Object.create(null);
    if (parsed.placed && typeof parsed.placed === 'object') {
      Object.keys(parsed.placed).forEach(function (zoneId) {
        if (ZONE_BY_ID[zoneId] && parsed.placed[zoneId] && typeof parsed.placed[zoneId] === 'object' && ITEM_BY_ID[parsed.placed[zoneId].itemId]) {
          var rec = parsed.placed[zoneId];
          var cleanWords = Array.isArray(rec.words) ? rec.words.slice(0, 24).map(function (x) { return cleanStr(x, 24); }) : [];
          var recSubj = (rec.subject === 'math' || rec.subject === 'vocab' || rec.subject === 'phonics') ? rec.subject : '';
          var entry = { itemId: rec.itemId, zone: zoneId, words: cleanWords, title: cleanStr(rec.title, 64), seed: cleanStr(rec.seed, 40), day: Number(rec.day) || 1 };
          if (recSubj) entry.subject = recSubj;
          placed[zoneId] = entry;
        }
      });
    }
    var unlocked = Array.isArray(parsed.unlockedIds) ? parsed.unlockedIds.filter(function (id) { return !!ITEM_BY_ID[id]; }).slice(0, MAX_UNLOCKED) : [];
    var log = Array.isArray(parsed.log) ? parsed.log.filter(function (e) { return e && typeof e === 'object'; }).slice(0, MAX_JOURNAL).map(function (e) {
      var item = { day: Math.max(1, Number(e.day) || 1), date: cleanStr(e.date, 20), title: cleanStr(e.title, 64), subject: cleanStr(e.subject, 16), firstTryPct: Math.max(0, Math.min(100, Number(e.firstTryPct) || 0)), itemName: cleanStr(e.itemName, 48), seed: cleanStr(e.seed, 40) };
      var validVid = VILLAGE_VISITORS.some(function (v) { return v.id === e.visitorId; });
      if (validVid) item.visitorId = e.visitorId;
      if (Array.isArray(e.route)) {
        var r = e.route.filter(function (x) { return SCENE_ARCHETYPES.indexOf(x) >= 0; }).slice(0, 3);
        if (r.length) item.route = r;
      }
      if (WEATHER_MOODS.some(function (m) { return m.id === e.weatherId; })) item.weatherId = e.weatherId;
      return item;
    }) : [];
    var companion = COMPANION_BY_ID[parsed.companion] ? parsed.companion : 'pip';
    var wallPalette = WALL_BY_ID[parsed.wallPalette] ? parsed.wallPalette : 'parchment';
    var validSky = WEATHER_MOODS.some(function (m) { return m.id === parsed.weatherPref; });
    var weatherPref = validSky ? parsed.weatherPref : 'auto';
    var lastRoute = Array.isArray(parsed.lastRoute) ? parsed.lastRoute.filter(function (r) { return SCENE_ARCHETYPES.indexOf(r) >= 0; }).slice(0, 3) : [];
    return { placed: placed, unlockedIds: unlocked, day: Math.max(1, Number(parsed.day) || 1), log: log, companion: companion, wallPalette: wallPalette, weatherPref: weatherPref, lastRoute: lastRoute };
  }

  function loadCottageState(win) {
    try {
      var st = win && win.localStorage;
      if (!st || typeof st.getItem !== 'function') return normalizeCottageObj(null);
      return normalizeCottageObj(safeJsonParse(st.getItem(STORE_KEY)));
    } catch (_) { return normalizeCottageObj(null); }
  }
  function saveCottageState(win, state) {
    try {
      var st = win && win.localStorage;
      if (!st || typeof st.setItem !== 'function') return false;
      var normalized = normalizeCottageObj(state), cleanPlaced = {};
      Object.keys(normalized.placed).forEach(function (z) { cleanPlaced[z] = normalized.placed[z]; });
      st.setItem(STORE_KEY, JSON.stringify({ placed: cleanPlaced, unlockedIds: normalized.unlockedIds, day: normalized.day, log: normalized.log, companion: normalized.companion, wallPalette: normalized.wallPalette, weatherPref: normalized.weatherPref, lastRoute: normalized.lastRoute }));
      return true;
    } catch (_) { return false; }
  }

  function exportCottageBackup(cottageState) {
    var normalized = normalizeCottageObj(cottageState), cleanPlaced = {};
    Object.keys(normalized.placed).forEach(function (z) { cleanPlaced[z] = normalized.placed[z]; });
    return { kind: 'alloflow-story-trail-cottage-save', schemaVersion: 1, exportedAt: new Date().toISOString(), cottage: { placed: cleanPlaced, unlockedIds: normalized.unlockedIds, day: normalized.day, log: normalized.log, companion: normalized.companion, wallPalette: normalized.wallPalette, weatherPref: normalized.weatherPref, lastRoute: normalized.lastRoute } };
  }
  function importCottageBackup(rawInput) {
    var data = rawInput;
    if (typeof rawInput === 'string') { if (rawInput.length > MAX_BACKUP_BYTES) return { ok: false, reason: 'too_large' }; data = safeJsonParse(rawInput); }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return { ok: false, reason: 'invalid_json' };
    if (data.kind !== 'alloflow-story-trail-cottage-save' || !data.cottage || typeof data.cottage !== 'object') return { ok: false, reason: 'not_cottage_backup' };
    return { ok: true, cottage: normalizeCottageObj(data.cottage) };
  }

  function importPacketResultToCottage(rawInput, cottageState) {
    var data = rawInput;
    if (typeof rawInput === 'string') { if (rawInput.length > MAX_IMPORT_BYTES) return { ok: false, reason: 'too_large' }; data = safeJsonParse(rawInput); }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return { ok: false, reason: 'invalid_json' };
    if (data.kind !== 'alloflow-take-home-result' || !Array.isArray(data.items) || !data.items.length) return { ok: false, reason: 'not_take_home_result' };
    var words = [], seen = Object.create(null);
    data.items.forEach(function (it) { if (!it || typeof it !== 'object') return; var w = cleanStr(it.word, 28), key = w.toLowerCase(); if (w && !seen[key] && words.length < 24) { seen[key] = true; words.push(w); } });
    if (!words.length) return { ok: false, reason: 'no_items' };
    var title = cleanStr(data.lessonTitle || (data.packet && data.packet.id) || 'Imported Packet', 64);
    var seedRaw = cleanStr(data.sessionId || (data.packet && data.packet.id) || title, 64);
    var unlocked = (cottageState && Array.isArray(cottageState.unlockedIds)) ? cottageState.unlockedIds : [];
    var unowned = CRAFT_ITEMS.filter(function (it) { return unlocked.indexOf(it.id) < 0; });
    var pool = unowned.length ? unowned : CRAFT_ITEMS;
    var actKeys = data.activityTitles && typeof data.activityTitles === 'object' ? Object.keys(data.activityTitles) : [];
    var subj = (actKeys.some(function (k) { return k.indexOf('math') === 0; }) || words.every(function (w) { return !!parseMathFact(w); }))
      ? 'math'
      : (actKeys.some(function (k) { return k.indexOf('vocab') === 0; }) ? 'vocab' : 'phonics');
    return { ok: true, item: pool[hashSeed(seedRaw) % pool.length], words: words, title: title, seed: seedRaw, subject: subj, learner: cleanStr(data.learner || data.learnerName || 'Explorer', 40) };
  }

  function buildTakeHomeResult(runState) {
    var rs = runState || {}, run = rs.run || {}, records = Array.isArray(rs.records) ? rs.records : [];
    var learner = cleanStr(run.learner || 'Explorer', 40) || 'Explorer';
    var titles = run.subject === 'math' ? { math_rehearsal: 'Math Fact Story Trail' } : (run.subject === 'vocab' ? { vocab_meaning: 'Word to meaning', vocab_word: 'Meaning to word', vocab_blank: 'Fill the blank' } : { decoding: 'Read & Match', blending: 'Blend Sounds', sound_sort: 'Sound Sort', missing_letter: 'Missing Letter' });
    return {
      kind: 'alloflow-take-home-result', schemaVersion: 3, player: 'alloflow-story-trail/1',
      packet: { id: cleanStr(run.id || 'story-trail-practice', 80), version: 'seed-' + String(run.seed || 0), engine: 'alloflow-packet/1', form: '', mode: 'practice' },
      lessonId: cleanStr(run.id || 'story-trail-practice', 80), revision: 'seed-' + String(run.seed || 0),
      lessonTitle: cleanStr(run.title || "Wordwright's Cottage Story Trail", 80), activityTitles: titles, learner: learner, learnerName: learner,
      startedAt: rs.startedAt || new Date().toISOString(), finishedAt: rs.finishedAt || new Date().toISOString(),
      durationMs: Math.max(0, Number(rs.durationMs) || 0), timesAreFromTheLearnerDevice: true,
      items: records.map(function (rec, i) {
        var sup = {};
        if (rec.firmUp) sup.firmUp = 1;
        if (rec.hintUsed) sup.hint = 1;
        return { n: i + 1, itemId: String(rec.activity || 'decoding') + '-' + i, activity: String(rec.activity || 'decoding'), word: String(rec.word || ''), target: String(rec.target || ''), responses: Array.isArray(rec.responses) ? rec.responses.slice(0, 8).map(String) : [], attempts: Number(rec.attempts) || 1, firstTry: rec.firstTry === true, correct: rec.correct === true, done: true, ms: Math.max(0, Number(rec.ms) || 1200), supports: sup, practice: null, flag: '' };
      })
    };
  }

  function buildCottagePostcardHtml(cottageState, lastRun, optDoc) {
    var st = normalizeCottageObj(cottageState);
    var placedKeys = Object.keys(st.placed).filter(function (k) { return ZONE_BY_ID[k] && ITEM_BY_ID[st.placed[k].itemId]; });
    var roomNames = { cottage: 'Cottage', porch: 'Front Porch', observatory: 'Observatory' };
    var rows = placedKeys.map(function (k) {
      var rec = st.placed[k], item = ITEM_BY_ID[rec.itemId], zone = ZONE_BY_ID[k];
      return '<tr><td><strong>' + escHtml(item.name) + '</strong><br><small>' + escHtml((roomNames[zone.room] || 'Cottage') + ' · ' + zone.label) + '</small></td><td>' + escHtml(Array.isArray(rec.words) ? rec.words.join(', ') : 'Starter set') + '</td><td>Day ' + escHtml(rec.day || 1) + '</td></tr>';
    }).join('');
    var artHtml = '';
    var renderDoc = optDoc || (root && root.document) || null;
    if (renderDoc && typeof renderDoc.createElementNS === 'function') {
      var pWeather = (lastRun && lastRun.weather) || WEATHER_MOODS[0];
      if (st.weatherPref && st.weatherPref !== 'auto') {
        for (var wi = 0; wi < WEATHER_MOODS.length; wi++) if (WEATHER_MOODS[wi].id === st.weatherPref) { pWeather = WEATHER_MOODS[wi]; break; }
      }
      var svgs = serializeSvgNode(buildCottageSvg(renderDoc, pWeather, st.placed, '', { companionId: st.companion }, st.wallPalette));
      if (countPlacedInRoom(st.placed, 'porch') > 0) svgs += serializeSvgNode(buildPorchSvg(renderDoc, pWeather, st.placed, '', { companionId: st.companion }));
      if (countPlacedInRoom(st.placed, 'observatory') > 0) svgs += serializeSvgNode(buildObservatorySvg(renderDoc, pWeather, st.placed, '', { companionId: st.companion }, st.wallPalette));
      artHtml = '<div class="postcard-art" data-st-postcard-art="1">' + svgs + '</div>';
    }
    var chapter = getCottageChapter(st);
    var badgeList = getEarnedStoryBadges(st);
    var badgeLine = badgeList.length ? (' &middot; Badges: ' + badgeList.map(function (b) { return escHtml(b.label); }).join(', ')) : '';
    var runLine = lastRun ? ('Latest errand: ' + escHtml(lastRun.title) + ' (seed ' + escHtml(lastRun.seedRaw || lastRun.seed) + ')') : 'No errand finished yet — step outside the cottage door to begin!';
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; script-src \'none\'; img-src \'none\'; connect-src \'none\'; base-uri \'none\'; form-action \'none\'"><meta name="referrer" content="no-referrer"><title>Wordwright\'s Cottage Postcard</title><style>@page{size:letter;margin:0.5in;}body{font-family:Georgia,serif;color:#2b2118;background:#fbf6ea;max-width:760px;margin:0 auto;padding:24px;line-height:1.45;}.card{border:2px solid #4a3828;padding:20px 24px;background:#fffdf8;}h1{margin:0 0 6px;font-size:1.5rem;}.meta{margin:0 0 12px;font-size:0.9rem;color:#5a4636;}.postcard-art{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin:10px 0 14px;}.postcard-art svg{display:block;width:100%;height:auto;border:2px solid #4a3828;border-radius:8px;margin:0;}table{width:100%;border-collapse:collapse;margin:12px 0;}th,td{border:1px solid #4a3828;padding:8px 10px;text-align:left;vertical-align:top;font-size:0.9rem;}th{background:#eee3cc;}.foot{margin-top:16px;font-size:0.8rem;color:#5a4636;border-top:1px solid #cbbda2;padding-top:10px;}</style></head><body><article class="card"><h1>Wordwright\'s Cottage Keepsake</h1><p class="meta">' + escHtml(chapter.title) + ' &middot; Day ' + escHtml(st.day) + ' &middot; ' + placedKeys.length + ' placed piece(s)' + badgeLine + ' &middot; ' + runLine + '</p>' + artHtml + (rows ? '<table><thead><tr><th>Cottage Piece</th><th>Crafted With</th><th>Day</th></tr></thead><tbody>' + rows + '</tbody></table>' : '<p>Your cottage is ready for its first keepsake piece.</p>') + '<p class="foot">Made offline with zero AI and zero accounts. This postcard stays only on this device unless you choose to print or share it.</p></article></body></html>';
  }

  function buildTrailWorksheetHtml(runObj, cottageState, optDoc) {
    var st = normalizeCottageObj(cottageState);
    var chapter = getCottageChapter(st);
    var run = runObj && typeof runObj === 'object' ? runObj : createStoryRun({});
    var route = Array.isArray(run.route) ? run.route : ['brook', 'crates', 'lantern'];
    var rewardName = (run.reward && run.reward.name) ? run.reward.name : 'Cottage Keepsake';
    var visitorName = (run.visitor && run.visitor.name) ? run.visitor.name : 'A Village Friend';
    var words = Array.isArray(run.words) ? run.words.slice(0, 16) : [];
    var stopsHtml = route.map(function (id, i) {
      return '<span class="stop">&#9744; ' + (i + 1) + '. ' + escHtml(SCENE_SHORT_LABELS[id] || id) + '</span>';
    }).join('') + '<span class="stop">&#9744; Blueprint: ' + escHtml(rewardName) + '</span>';
    var cardsHtml = words.map(function (item) {
      if (run.subject === 'math') {
        var parsedFact = parseMathFact(item);
        var isLineFact = parsedFact && ((parsedFact.op === '+' && (parsedFact.a > 10 || parsedFact.b > 10) && parsedFact.a <= 30 && parsedFact.b <= 20) || (parsedFact.op === '-' && parsedFact.a > 20 && parsedFact.a <= 30 && parsedFact.b <= 20 && parsedFact.a - parsedFact.b >= 0));
        var stratHint = parsedFact && parsedFact.op === '/'
          ? 'Draw equal-group trays to share'
          : (parsedFact && parsedFact.op === '*' ? 'Sketch equal rows or a dot array' : (isLineFact ? 'Draw an open number line jump' : 'Show a quick sketch or ten-frame'));
        return '<div class="card-cell"><div class="card-word">' + escHtml(item) + ' = ___</div><div class="card-sub">' + escHtml(stratHint) + '</div></div>';
      }
      if (run.subject === 'vocab') {
        var mParts = MORPH_PARTS_BY_WORD[String(item || '').toLowerCase()];
        var mLine = mParts && mParts.length ? ('<div class="card-sub">Parts: ' + escHtml(mParts.join(' + ')) + '</div>') : '';
        return '<div class="card-cell"><div class="card-word">' + escHtml(item) + '</div>' + mLine + '<div class="card-sub">Meaning / sketch: ________________</div></div>';
      }
      var count = Math.min(8, Math.max(2, splitWordGraphemes(String(item || '').toLowerCase()).length));
      var boxes = '';
      for (var bi = 0; bi < count; bi++) boxes += '<span class="box"></span>';
      var wSyl = getWordSyllables(item);
      var sLine = (wSyl && wSyl.length >= 2) ? ('<div class="card-sub">Scoop ' + wSyl.length + ' syllables: ' + wSyl.map(function () { return '____'; }).join(' &middot; ') + '</div>') : '';
      return '<div class="card-cell"><div class="card-word">' + escHtml(item) + '</div><div class="boxes" aria-label="Sound boxes">' + boxes + '</div>' + sLine + '</div>';
    }).join('');
    var wsDoc = optDoc || (root && root.document) || null;
    var wsHeadHtml = '<h1>' + escHtml(run.title || 'Story Trail Errand') + '</h1><p class="meta">' + escHtml(chapter.title) + ' &middot; Day ' + escHtml(st.day) + ' &middot; Seed ' + escHtml(run.seedRaw || run.seed || '') + ' &middot; Visitor: ' + escHtml(visitorName) + '</p>';
    if (wsDoc && typeof wsDoc.createElementNS === 'function') {
      wsHeadHtml = '<div class="ws-head"><span class="ws-comp" data-st-ws-companion="1">' + serializeSvgNode(buildCompanionSvg(wsDoc, st.companion, 'cheering')) + '</span><div>' + wsHeadHtml + '</div></div>';
    }
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; script-src \'none\'; img-src \'none\'; connect-src \'none\'; base-uri \'none\'; form-action \'none\'"><meta name="referrer" content="no-referrer"><title>' + escHtml(run.title || 'Story Trail Worksheet') + ' — Trail Map &amp; Cards</title><style>@page{size:letter;margin:0.45in;}body{font-family:Georgia,serif;color:#2b2118;background:#fff;max-width:740px;margin:0 auto;padding:18px;line-height:1.35;}.ws-head{display:flex;align-items:center;gap:12px;margin-bottom:6px;}.ws-comp svg{width:54px;height:54px;display:block;}h1{margin:0 0 4px;font-size:1.35rem;}.meta{margin:0 0 10px;font-size:0.86rem;color:#5a4636;}.route{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 14px;}.stop{border:1.5px solid #4a3828;border-radius:999px;padding:3px 10px;font-family:system-ui,sans-serif;font-size:0.8rem;font-weight:600;background:#fbf6ea;}.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:10px 0 14px;}.card-cell{border:1.5px dashed #4a3828;border-radius:6px;padding:10px 8px;text-align:center;page-break-inside:avoid;}.card-word{font-family:system-ui,sans-serif;font-size:1rem;font-weight:700;margin-bottom:6px;}.card-sub{font-family:system-ui,sans-serif;font-size:0.68rem;color:#5a4636;}.boxes{display:flex;justify-content:center;gap:3px;}.box{display:inline-block;width:16px;height:16px;border:1.5px solid #4a3828;border-radius:2px;}.sketch{border:2px solid #4a3828;border-radius:8px;padding:10px 14px;min-height:104px;background:#fffdf8;}.sketch strong{font-family:system-ui,sans-serif;font-size:0.88rem;}.foot{margin-top:10px;font-size:0.75rem;color:#5a4636;border-top:1px solid #cbbda2;padding-top:6px;}</style></head><body>' + wsHeadHtml + '<div class="route">' + stopsHtml + '</div><p class="meta">Cut-out practice cards (practice mode only):</p><div class="grid">' + cardsHtml + '</div><div class="sketch"><strong>Draw your new cottage piece (' + escHtml(rewardName) + ') here!</strong></div><p class="foot">Offline printable sheet made with zero AI and zero accounts. Stays on this device unless printed or shared.</p></body></html>';
  }

  function buildStandaloneStoryTrailHtml(config) {
    var safeCfg = config && typeof config === 'object' ? config : {}, pics = {}, auds = {};
    if (safeCfg.pictures && typeof safeCfg.pictures === 'object') Object.keys(safeCfg.pictures).slice(0, 24).forEach(function (k) { if (!PROTO_BLOCK[k]) { var u = safeImageUri(safeCfg.pictures[k]); if (u) pics[k.toLowerCase()] = u; } });
    if (safeCfg.audioClips && typeof safeCfg.audioClips === 'object') Object.keys(safeCfg.audioClips).slice(0, 24).forEach(function (k) { if (!PROTO_BLOCK[k]) { var a = safeAudioUri(safeCfg.audioClips[k]); if (a) auds[k.toLowerCase()] = a; } });
    var payload = { subject: safeCfg.subject === 'math' ? 'math' : (safeCfg.subject === 'vocab' ? 'vocab' : 'phonics'), words: safeCfg.words || (safeCfg.subject === 'math' ? DEFAULT_MATH_FACTS : (safeCfg.subject === 'vocab' ? DEFAULT_VOCAB_ENTRIES : DEFAULT_PHONICS_WORDS)), seed: cleanStr(safeCfg.seed || 'wordwright-1', 40), title: cleanStr(safeCfg.title || "Wordwright's Cottage Trail", 64), learner: cleanStr(safeCfg.learner || 'Explorer', 40), homeLang: HOME_ENCOURAGEMENT[safeCfg.homeLang] ? safeCfg.homeLang : '', pictures: pics, audioClips: auds };
    if (safeCfg.stop1 === 'brook' || safeCfg.stop1 === 'train') payload.stop1 = safeCfg.stop1;
    if (safeCfg.stop2 === 'crates' || safeCfg.stop2 === 'garden') payload.stop2 = safeCfg.stop2;
    var cfgJson = JSON.stringify(payload).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
    var voiceScript = '';
    var srcVoices = getVoiceBank(root);
    if (srcVoices && payload.subject !== 'math') {
      var subset = { version: 1, engine: srcVoices.engine || 'Kokoro-82M', voice: srcVoices.voice || 'af_heart', words: {}, phonemes: {}, cues: {}, vocabDefs: {}, vocabExamples: {}, wordSentences: {}, morphExplains: {} };
      var needWords = {};
      var addWord = function (raw) {
        var w = String(raw || '').trim().toLowerCase();
        if (w && !PROTO_BLOCK[w]) needWords[w] = true;
      };
      var previewRun = createStoryRun(payload);
      (previewRun.words || []).forEach(function (w) {
        addWord(typeof w === 'string' ? w : (w && w.word));
      });
      (previewRun.scenes || []).forEach(function (sc) {
        (sc.trials || []).forEach(function (tr) {
          addWord(tr.word);
          if (tr.clueWord) addWord(tr.clueWord);
          (tr.choices || []).forEach(addWord);
        });
      });
      Object.keys(needWords).forEach(function (w) {
        if (srcVoices.words && !PROTO_BLOCK[w]) {
          var wu = safeAudioUri(srcVoices.words[w]);
          if (wu) subset.words[w] = wu;
        }
        if (srcVoices.vocabDefs && !PROTO_BLOCK[w]) {
          var vdu = safeAudioUri(srcVoices.vocabDefs[w]);
          if (vdu) subset.vocabDefs[w] = vdu;
        }
        if (srcVoices.vocabExamples && !PROTO_BLOCK[w]) {
          var veu = safeAudioUri(srcVoices.vocabExamples[w]);
          if (veu) subset.vocabExamples[w] = veu;
        }
        var sk = resolveSentenceKey(w);
        if (sk && srcVoices.wordSentences && !PROTO_BLOCK[sk]) {
          var wsu = safeAudioUri(srcVoices.wordSentences[sk]);
          if (wsu) subset.wordSentences[sk] = wsu;
        }
        if (srcVoices.morphExplains && !PROTO_BLOCK[w]) {
          var meu = safeAudioUri(srcVoices.morphExplains[w]);
          if (meu) subset.morphExplains[w] = meu;
        }
        splitWordGraphemes(w).forEach(function (g) {
          if (g && srcVoices.phonemes && !PROTO_BLOCK[g]) {
            var pu = safeAudioUri(srcVoices.phonemes[g]);
            if (pu) subset.phonemes[g] = pu;
            else phonemeFallbackKeys(g, w).forEach(function (fk) {
              if (fk && !PROTO_BLOCK[fk]) {
                var fu = safeAudioUri(srcVoices.phonemes[fk]);
                if (fu) subset.phonemes[fk] = fu;
              }
            });
          }
        });
      });
      PRAISE_CUE_KEYS.concat(RETRY_CUE_KEYS, ['fb_keep_going', 'di_model_intro', 'di_spelling_listen', 'di_vocab_context', 'di_math_model', 'inst_blending']).forEach(function (ck) {
        if (srcVoices.cues && !PROTO_BLOCK[ck]) {
          var cu = safeAudioUri(srcVoices.cues[ck]);
          if (cu) subset.cues[ck] = cu;
        }
      });
      if (Object.keys(subset.words).length || Object.keys(subset.cues).length) {
        var vJson = JSON.stringify(subset).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026').replace(/<\/script/gi, '<\\/script');
        voiceScript = '<script>window.AlloPacketStoryTrailVoices=' + vJson + ';</script>';
      }
    }
    var modSrc = (storyTrailModule.toString() + '\nstoryTrailModule(typeof window !== "undefined" ? window : globalThis);').replace(/<\/script/gi, '<\\/script');
    var css = 'body{font-family:Georgia,serif;background:#efe6d1;color:#2b2118;margin:0;padding:16px;}main{max-width:860px;margin:0 auto;}h1{margin:0 0 4px;font-size:1.5rem;}.sub{margin:0 0 12px;font-size:.9rem;color:#5a4636;}.st-shell{--st-bg:#f8f1df;--st-card:#fffdf6;--st-ink:#2b2118;--st-muted:#5a4636;--st-accent:#3f6e54;--st-accent-ink:#fffdf8;--st-border:#4a3828;background:var(--st-bg);color:var(--st-ink);border:2px solid var(--st-border);border-radius:12px;padding:16px;}.st-shell[data-st-calm="1"]{filter:saturate(.45);background:#f4f3ee;}.st-shell[data-st-large-print="1"]{font-size:1.2rem;}.st-sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;}.st-hud,.st-hud-meta,.st-hud-toggles,.st-btn-row,.st-room-tabs,.st-customize-bar,.st-wish-bar,.st-map-ribbon,.st-sound-boxes,.st-math-visual-wrap,.st-visitor-row,.st-word-chips,.st-reward-head,.st-reward-actions,.st-badges-row,.st-progress-wrap{display:flex;flex-wrap:wrap;gap:8px;align-items:center;}.st-recap-story,.st-strategy-tip,.st-word-meaning{margin:4px 0;font-family:Georgia,serif;font-size:.92rem;line-height:1.4;color:#2b2118;}.st-strategy-tip{padding:4px 10px;border-radius:8px;background:#edf2e8;border:1px solid #6b8870;font-family:system-ui,sans-serif;font-size:.86rem;color:#233d28;}.st-pattern-pill{display:inline-block;padding:2px 9px;border-radius:999px;background:#ece0c6;border:1px solid #9f8a6b;font-family:system-ui,sans-serif;font-size:.76rem;font-weight:700;color:#3b281b;}.st-badge-chip{display:inline-block;padding:2px 9px;border-radius:999px;background:#f2ead8;border:1px dashed #9f8a6b;font-family:system-ui,sans-serif;font-size:.74rem;font-weight:600;color:#5a4636;}.st-badge-chip-earned{background:#f7dfb0;border:1.5px solid #7c5b28;color:#3b281b;}.st-badge{display:inline-block;margin-top:4px;padding:2px 9px;border-radius:999px;background:#f3cf7a;border:1px solid #5c4018;font-family:system-ui,sans-serif;font-size:.78rem;font-weight:700;}.st-progress-wrap{margin:6px 0 8px;}.st-progress-bar{flex:1 1 160px;height:10px;border-radius:999px;accent-color:var(--st-accent);border:1px solid #9f8a6b;background:#e6dcc6;overflow:hidden;appearance:none;-webkit-appearance:none;}.st-progress-bar::-webkit-progress-bar{background:#e6dcc6;border-radius:999px;}.st-progress-bar::-webkit-progress-value{background:var(--st-accent);border-radius:999px;}.st-progress-bar::-moz-progress-bar{background:var(--st-accent);border-radius:999px;}.st-progress-label{font-family:system-ui,sans-serif;font-size:.78rem;font-weight:600;color:#5a4636;}.st-math-dot{cursor:pointer;}.st-math-dot-counted{stroke:#2b2118;stroke-width:2.2;}.st-math-dot:focus-visible{outline:2px solid #0b57d0;}.st-math-counter{font-size:.75rem;padding:2px 8px;}.st-reward-actions{margin-top:8px;}.st-map-sep{color:#7c6a54;font-weight:700;font-size:.82rem;}.st-custom-group{display:inline-flex;flex-wrap:wrap;align-items:center;gap:6px;}.st-word-wall{margin-top:10px;padding-top:8px;border-top:1px solid #cbbda2;}.st-word-chip{display:inline-flex;align-items:center;padding:2px 9px;border-radius:999px;background:#ece0c6;border:1px solid #9f8a6b;font-family:system-ui,sans-serif;font-size:.78rem;font-weight:600;color:#2b2118;}.st-word-chip-btn{cursor:pointer;min-height:2rem;padding:4px 11px;}.st-word-chip-btn:hover{background:#f5e6c4;border-color:#4a3828;}.st-btn:focus-visible,.st-toggle-btn:focus-visible,.st-choice:focus-visible,.st-room-tab:focus-visible,.st-audio-btn:focus-visible,.st-mini-pill:focus-visible,.st-companion-greet-btn:focus-visible,.st-word-chip-btn:focus-visible,.st-album-card-btn:focus-visible,.st-room-companion-btn:focus-visible,.st-visitor-btn:focus-visible,.st-zone:focus-visible,.st-room-hotspot:focus-visible,.st-syl-scoop-btn:focus-visible,button.st-sound-tile:focus-visible{outline:3px solid #0b57d0;outline-offset:2px;}.st-word-chip-btn.st-audio-playing{background:var(--st-accent);color:var(--st-accent-ink);border-color:var(--st-border);}.st-companion-greet-btn{background:transparent;border:0;padding:0;cursor:pointer;border-radius:10px;line-height:0;}.st-room-companion-btn{cursor:pointer;}.st-companion-quip{margin:4px 0;padding:4px 10px;border-radius:8px;background:#f5e6c4;border:1px solid #b59969;font-family:system-ui,sans-serif;font-size:.88rem;font-weight:600;color:#2b2118;}.st-visitor-svg{flex:0 0 auto;}.st-visitor-btn{background:transparent;border:0;padding:0;cursor:pointer;border-radius:50%;line-height:0;flex:0 0 auto;transition:transform 120ms ease;}.st-visitor-btn:hover{transform:scale(1.06);}.st-visitor-copy{flex:1 1 180px;}.st-visitor-tip{margin:4px 0 0;padding:4px 10px;border-radius:8px;background:#edf2e8;border:1px solid #6b8870;font-family:system-ui,sans-serif;font-size:.84rem;color:#233d28;}.st-errand-summary{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin:6px 0;padding:8px 12px;border:1.5px solid #4b6b50;border-radius:8px;background:#d9e6d5;font-family:system-ui,sans-serif;font-size:.88rem;color:#233d28;}.st-postcard-preview{margin:10px 0;padding:10px 12px;border:2px solid var(--st-border);border-radius:10px;background:#fffdf8;animation:st-fade-rise 240ms ease-out 1;}.st-postcard-mini{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin:8px 0;}.st-postcard-mini svg{display:block;width:100%;height:auto;border:1.5px solid var(--st-border);border-radius:8px;margin:0;}.st-album{margin-bottom:12px;padding:12px;border:2px solid var(--st-border);border-radius:10px;background:#fbf4e2;animation:st-fade-rise 240ms ease-out 1;}.st-album-group-title{margin:8px 0 4px;font-family:system-ui,sans-serif;font-size:.86rem;font-weight:700;color:#5a4636;}.st-album-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(175px,1fr));gap:8px;}.st-album-card{display:flex;align-items:center;gap:8px;padding:6px 8px;border:1.5px solid var(--st-border);border-radius:8px;background:#fffdf8;font-family:system-ui,sans-serif;font-size:.8rem;color:#2b2118;text-align:left;}.st-album-card-btn{cursor:pointer;}.st-album-card-btn:hover{background:#f5e6c4;}.st-album-charm-locked{opacity:.42;filter:grayscale(1);}.st-album-locked{border-style:dashed;background:#f2ead8;color:#5a4636;}.st-album-badge{display:inline-block;margin-top:2px;padding:1px 6px;border-radius:999px;background:#ece0c6;border:1px solid #9f8a6b;font-size:.7rem;font-weight:700;}.st-wish-bar{margin-bottom:8px;padding:6px 10px;border:1px solid #cbbda2;border-radius:8px;background:#fbf4e2;font-family:system-ui,sans-serif;font-size:.82rem;}.st-vocab-scaffold{margin:8px 0 4px;padding:8px 12px;border:1.5px solid var(--st-border);border-inline-start:4px solid var(--st-accent);border-radius:6px;background:#fbf6ea;font-family:system-ui,sans-serif;font-size:.9rem;}.st-hud{justify-content:space-between;margin-bottom:12px;padding-bottom:8px;border-bottom:1px solid #cbbda2;}.st-pill,.st-map-stop{background:#ece0c6;border:1px solid #9f8a6b;border-radius:999px;padding:3px 10px;font-family:system-ui,sans-serif;font-size:.82rem;font-weight:600;}.st-chapter-pill{display:inline-block;margin-bottom:6px;background:#f3dfaa;border-color:#7c5b28;color:#3b281b;}.st-map-ribbon{margin-bottom:8px;}.st-map-stop[data-st-map-state="active"]{background:var(--st-accent);color:var(--st-accent-ink);border-color:var(--st-border);}.st-map-stop[data-st-map-state="done"]{background:#d9e6d5;border-color:#4b6b50;color:#233d28;}.st-scene-head{margin-bottom:8px;}.st-story-beat{margin:4px 0 8px;font-family:system-ui,sans-serif;font-size:.88rem;font-style:italic;color:#5a4636;}.st-sound-boxes,.st-math-visual-wrap{margin:6px 0 2px;font-family:system-ui,sans-serif;}.st-swap-map{margin:4px 0 6px;}.st-math-visual-svg{display:block;max-width:280px;height:auto;border:1.5px solid var(--st-border);border-radius:8px;}.st-sound-caption{font-size:.82rem;font-weight:700;color:#5a4636;}.st-sound-tile{display:inline-flex;align-items:center;justify-content:center;min-width:2rem;padding:4px 8px;border:2px solid var(--st-border);border-radius:6px;background:#fffdf8;font-weight:700;font-size:1.05rem;}.st-sound-tile-swap{background:#f7dfb0;border-color:#9b5630;}.st-sound-tile-blank{background:#f5efe2;border-style:dashed;min-height:2rem;}button.st-sound-tile{cursor:pointer;font-family:inherit;color:var(--st-ink);transition:transform 120ms ease,background-color 140ms ease;}button.st-sound-tile:hover{background:#f5e6c4;transform:translateY(-1px);}.st-audio-btn.st-audio-playing,button.st-sound-tile.st-audio-playing{background:var(--st-accent);color:var(--st-accent-ink);border-color:var(--st-border);}.st-blend-btn{margin-top:0;margin-inline-end:0;padding:3px 9px;font-size:.78rem;}.st-sound-tile-diff{background:#f7dfb0;border-color:#9b5630;}.st-btn,.st-toggle-btn,.st-choice,.st-room-tab,.st-audio-btn,.st-mini-pill{font-family:system-ui,sans-serif;border:2px solid var(--st-border);border-radius:8px;background:var(--st-card);color:var(--st-ink);cursor:pointer;padding:7px 12px;font-weight:600;}.st-btn:disabled{background:#ede6d6;border-color:#8a7c66;color:#4f3d2e;opacity:1;cursor:default;}.st-mini-pill{font-size:.78rem;padding:4px 9px;border-radius:999px;}.st-btn-primary,.st-toggle-btn[aria-pressed="true"],.st-room-tab[aria-pressed="true"],.st-mini-pill[aria-pressed="true"]{background:var(--st-accent);color:var(--st-accent-ink);}.st-room-tab{border-radius:999px;}.st-room-tab:disabled{opacity:.65;cursor:not-allowed;}.st-cottage-header,.st-dialog,.st-reward-box,.st-interlude{display:flex;flex-wrap:wrap;align-items:center;gap:12px;background:var(--st-card);border:2px solid var(--st-border);border-radius:10px;padding:12px;margin-bottom:12px;}.st-interlude{background:#fbf4e2;}.st-speech{flex:1 1 240px;}.st-svg-wrap{border:2px solid var(--st-border);border-radius:10px;overflow:hidden;background:#e5d8bc;}.st-scene-svg{display:block;width:100%;height:auto;}.st-choices{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin:12px 0;}.st-choices-4{grid-template-columns:repeat(2,minmax(0,1fr));}.st-choices-wide{grid-template-columns:1fr;}@media(max-width:380px){.st-choices-4{grid-template-columns:1fr;}}.st-choice{display:flex;align-items:center;gap:8px;min-height:54px;font-size:1.05rem;background:#efe5cf;text-align:left;box-shadow:0 2px 0 rgba(74,56,40,.22);}.st-choice:hover{box-shadow:0 3px 0 rgba(74,56,40,.28);}.st-choice:active{transform:translateY(1px);box-shadow:0 1px 0 rgba(74,56,40,.2);}.st-choice[data-st-tried="1"]{border-style:dashed;opacity:.78;}.st-choice[data-st-tried="1"] .st-choice-label::after{content:" (tried)";font-size:.78rem;font-weight:600;color:#5a4636;}.st-choice-key{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;width:1.45rem;height:1.45rem;border-radius:5px;border:1.5px solid var(--st-border);background:rgba(255,253,246,.85);font-size:.78rem;font-weight:700;color:var(--st-ink);}.st-choice-label{flex:1 1 auto;text-align:center;}.st-choice-brook{border-radius:22px 16px;background:#d9dfd6;}.st-choice-train{background:#d7e1e6;}.st-choice-crates{background:#e5c69a;}.st-choice-garden{background:#e4e9d3;}.st-choice-lantern{background:#f7e6b2;}.st-masked-word,.st-crate-card{display:inline-block;padding:6px 14px;border:2px solid var(--st-border);border-radius:8px;background:#f5e6c4;font-size:1.3rem;font-weight:700;margin-bottom:6px;}.st-masked-word{box-shadow:0 2px 0 rgba(74,56,40,.28);}.st-crate-card{box-shadow:inset 0 0 0 3px #c89a63,0 2px 0 #7b5030;}.st-shell[data-st-calm="1"] .st-masked-word,.st-shell[data-st-calm="1"] .st-crate-card,.st-shell[data-st-calm="1"] .st-choice,.st-shell[data-st-calm="1"] .st-unlock-banner{box-shadow:none;}.st-unlock-banner{margin-bottom:12px;padding:12px;border:2px solid #7c5b28;border-radius:10px;background:#f9ecc9;box-shadow:0 2px 0 rgba(124,91,40,.22);animation:st-fade-rise 240ms ease-out 1;}.st-plaque,.st-journal{margin-top:12px;padding:12px;border:2px solid var(--st-border);border-radius:10px;background:#fbf4e2;}.st-journal-summary{margin:0 0 6px;font-family:system-ui,sans-serif;font-size:.86rem;font-weight:700;color:#5a4636;}.st-bilingual-line{margin:4px 0;font-family:system-ui,sans-serif;font-size:.9rem;font-style:italic;color:#4a3828;}.st-feedback{min-height:1.4rem;margin:7px 0 0;font-family:system-ui,sans-serif;font-weight:600;color:var(--st-ink);}.st-back-row,.st-foot-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:12px;}.st-errand-note{margin:10px 0 0;font-family:system-ui,sans-serif;font-size:.9rem;color:#5a4636;}.st-post-pic{display:block;max-width:96px;max-height:96px;margin:6px 0;border:1px solid var(--st-border);border-radius:6px;}.st-zone,.st-room-hotspot,.st-room-companion-btn{cursor:pointer;}.st-clock-note{margin:4px 0;padding:4px 10px;border-radius:8px;background:#f5e6c4;border:1px solid #b59969;font-family:system-ui,sans-serif;font-size:.86rem;font-weight:600;color:#2b2118;}.st-morph-parts,.st-syl-scoops{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:0 0 6px;font-family:system-ui,sans-serif;font-size:.86rem;font-weight:600;color:#3b281b;}.st-syl-scoop{display:inline-flex;align-items:center;padding:3px 10px 5px;background:#fffdf8;border:2px solid var(--st-border);border-bottom:3.5px solid var(--st-accent);border-radius:6px 6px 14px 14px;font-size:.98rem;font-weight:700;color:var(--st-ink);}.st-syl-scoop-btn{cursor:pointer;font-family:inherit;transition:transform 120ms ease,background-color 140ms ease;}.st-syl-scoop-btn:hover{background:#f5e6c4;transform:translateY(-1px);}.st-syl-scoop-btn.st-audio-playing{background:var(--st-accent);color:var(--st-accent-ink);}.st-summary-ribbon{margin-inline-start:auto;}.st-zone[data-st-selected="1"] rect:first-child{stroke:#3f6e54;stroke-width:3;}.st-zone-label{font-family:system-ui,sans-serif;font-size:12px;font-weight:700;fill:#3b281b;pointer-events:none;}@keyframes st-wobble{0%,100%{transform:translateX(0);}25%{transform:translateX(-4px);}75%{transform:translateX(4px);}}@keyframes st-fade-rise{from{opacity:.25;transform:translateY(4px);}to{opacity:1;transform:translateY(0);}}@keyframes st-hop-pop{0%{transform:scale(.92) translateY(3px);}65%{transform:scale(1.04) translateY(-2px);}100%{transform:scale(1) translateY(0);}}@keyframes st-place-settle{from{opacity:.3;transform:translateY(-6px);}to{opacity:1;transform:translateY(0);}}@keyframes st-flame{0%,100%{transform:scaleY(1);}50%{transform:scaleY(1.06);}}@keyframes st-bob{0%,100%{transform:translateY(0);}50%{transform:translateY(-2px);}}@keyframes st-sway{0%,100%{transform:rotate(-1deg);}50%{transform:rotate(1deg);}}@keyframes st-glow{0%,100%{opacity:.85;}50%{opacity:1;}}@keyframes st-puff{0%,100%{transform:translate(0,0);opacity:.7;}50%{transform:translate(4px,-3px);opacity:.45;}}@keyframes st-water{0%,100%{transform:translateX(0);}50%{transform:translateX(5px);}}@keyframes st-twinkle{0%,100%{opacity:.95;}50%{opacity:.5;}}.st-wobble{animation:st-wobble 260ms ease 1;}.st-dialog,.st-reward-box,.st-interlude,.st-plaque,.st-postcard-preview{animation:st-fade-rise 240ms ease-out 1;}.st-pip-cheering,.st-reward-box .st-charm-svg{animation:st-hop-pop 360ms cubic-bezier(.22,1,.36,1) 1;}.st-placed-item[data-st-placed-pop="1"]{animation:st-place-settle 320ms ease-out 1;}.st-scene-pop{transform-box:fill-box;transform-origin:center;animation:st-hop-pop 380ms cubic-bezier(.22,1,.36,1) 1;}.st-anim-flame{transform-box:fill-box;transform-origin:center bottom;animation:st-flame 2.8s ease-in-out infinite;}.st-anim-bob{animation:st-bob 4.2s ease-in-out infinite;}.st-anim-sway{transform-box:fill-box;transform-origin:center bottom;animation:st-sway 4.6s ease-in-out infinite;}.st-anim-glow{animation:st-glow 3.4s ease-in-out infinite;}.st-anim-puff{animation:st-puff 4s ease-in-out infinite;}.st-anim-water{animation:st-water 4.8s ease-in-out infinite;}.st-anim-twinkle{animation:st-twinkle 3.6s ease-in-out infinite;}.st-shell[data-st-reduced-motion="1"] *,.st-shell[data-st-calm="1"] *{transition:none!important;animation:none!important;}@media(prefers-reduced-motion:reduce){.st-shell *{transition:none!important;animation:none!important;}}@media(forced-colors:active){.st-shell,.st-choice,.st-btn,.st-toggle-btn,.st-plaque,.st-map-stop,.st-sound-tile,.st-interlude,.st-math-visual-svg,.st-vocab-scaffold,.st-wish-bar,.st-errand-summary,.st-companion-quip,.st-clock-note,.st-visitor-tip,.st-album,.st-album-card,.st-word-chip,.st-syl-scoop,.st-postcard-preview,.st-unlock-banner,.st-pattern-pill,.st-strategy-tip{border-color:CanvasText;}}';
    var boot = '(function(){var cfg=' + cfgJson + ';var api=window.AlloPacketStoryTrail;if(!api)return;function dl(n,t,m){try{var b=new Blob([t],{type:m}),u=URL.createObjectURL(b),a=document.createElement("a");a.href=u;a.download=n;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u);},1200);}catch(_){}}var ctrl=api.mountStoryTrail(document.getElementById("st-student-app"),{initialConfig:cfg,onExportResult:function(r){dl("Packets-story-trail-result.json",JSON.stringify(r,null,2),"application/json;charset=utf-8");}});var st=document.getElementById("st-sa-status");function say(msg){if(st)st.textContent=msg;}var p=document.getElementById("st-dl-postcard");if(p)p.addEventListener("click",function(){dl("Packets-cottage-postcard.html",ctrl.getPostcardHtml(),"text/html;charset=utf-8");say("Saved cottage postcard.");});var bk=document.getElementById("st-dl-backup");if(bk)bk.addEventListener("click",function(){dl("Packets-cottage-backup.json",ctrl.exportBackupJson(),"application/json;charset=utf-8");say("Saved cottage backup.");});var rs=document.getElementById("st-restore-backup");if(rs)rs.addEventListener("change",function(){var f=rs.files&&rs.files[0];if(!f)return;if(f.size>524288){say("File is over 512 KB.");rs.value="";return;}var apply=function(txt){var r=ctrl.importBackupJson(txt);say(r&&r.ok?("Restored cottage (Day "+r.cottage.day+")."):"Not a valid cottage backup.");rs.value="";};if(typeof f.text==="function")f.text().then(apply,function(){say("Could not read file.");rs.value="";});});})();';
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data:; media-src data:; connect-src \'none\'; form-action \'none\'; base-uri \'none\'"><meta name="referrer" content="no-referrer"><title>' + escHtml(payload.title) + '</title><style>' + css + '</style></head><body><main><h1>' + escHtml(payload.title) + '</h1><p class="sub">Wordwright\'s Cottage offline practice trail &middot; Zero AI &middot; Zero network &middot; No account</p><div id="st-student-app"></div><div class="st-foot-row"><button type="button" id="st-dl-postcard" class="st-btn">Download Cottage Postcard (.html)</button><button type="button" id="st-dl-backup" class="st-btn">Save Cottage Backup (.json)</button><label class="st-btn">Restore Backup (.json)<input type="file" id="st-restore-backup" accept=".json,application/json" hidden></label><span id="st-sa-status" role="status" aria-live="polite" class="st-progress-label"></span></div></main>' + voiceScript + '<script>' + modSrc + '</script><script>' + boot + '</script></body></html>';
  }

  function mountStoryTrail(container, opts) {
    if (!container || typeof container.ownerDocument === 'undefined') return null;
    var doc = container.ownerDocument, win = doc.defaultView || (typeof window !== 'undefined' ? window : null);
    var options = opts && typeof opts === 'object' ? opts : {};
    var cottage = loadCottageState(win);
    var currentConfig = Object.assign({ subject: 'phonics', words: DEFAULT_PHONICS_WORDS.slice(), seed: 'wordwright-1', learner: 'Explorer', title: 'Brook Trail Errand', homeLang: '' }, options.initialConfig || {});
    var baseConfig = null;
    var suspendedTrail = null;
    var pendingFocus = '';
    var lastDrawerTrigger = '';
    var run = createStoryRun(Object.assign({}, currentConfig, { unlockedIds: cottage.unlockedIds, previousRoute: cottage.lastRoute }));
    var view = 'cottage', activeRoom = 'cottage', sceneIdx = 0, trialIdx = 0, showJournal = false, showAlbum = false, inInterlude = false;
    var activeQueue = [], satchel = [], satchelSet = Object.create(null), records = [], trialResponses = [];
    var trialStartMs = 0, runStartMs = 0, lastResult = null, lastSummary = null, pendingItemId = '', pendingMeta = null, selectedPlaqueZone = '', feedbackText = '', pipPose = 'curious', bilingualNote = '', companionQuipIdx = -1, companionQuipText = '', trialHintUsed = false, unlockCelebration = null, justPlacedZoneId = '', visitorTipVisible = false, clockNoteText = '', hotspotNoteId = '', showPostcardPreview = false;
    var HOTSPOT_NOTES = {
      hearth: 'Cottage hearth: birch logs crackle warmly \u2014 cozy enough for a quiet story.',
      'porch-light': 'Porch lantern: golden light welcomes village friends up the garden path.',
      'attic-stars': 'Attic sky: constellations shimmer calmly above the harbor lighthouse.'
    };
    var CLOCK_MOOD_NOTES = {
      'misty-morning': 'Cottage clock: 8:15 \u2014 crisp Misty Morning dew rests on the window.',
      'sunny-meadow': 'Cottage clock: 11:10 \u2014 bright Sunny Meadow skies outside.',
      'autumn-breeze': 'Cottage clock: 3:20 \u2014 gentle Autumn Breeze across the hills.',
      'golden-hour': 'Cottage clock: 5:30 \u2014 warm Golden Hour light fills the room.'
    };
    var udl = { calm: false, reducedMotion: false, largePrint: false, sound: true, readAloud: false };

    container.textContent = '';
    var rootEl = htmlEl(doc, 'div', 'st-shell');
    var liveEl = htmlEl(doc, 'div', 'st-sr-only'); liveEl.setAttribute('role', 'status'); liveEl.setAttribute('aria-live', 'polite');
    var topBar = htmlEl(doc, 'div', 'st-hud'), stage = htmlEl(doc, 'div', 'st-stage');
    rootEl.appendChild(topBar); rootEl.appendChild(stage); rootEl.appendChild(liveEl);
    container.appendChild(rootEl);

    function announce(msg) { liveEl.textContent = ''; liveEl.textContent = String(msg || ''); }
    function maybeChime(kind) { if (udl.sound && !udl.calm) playChime(win, kind); }
    function withVoiceBank(cb) {
      var existing = getVoiceBank(win);
      if (existing) { cb(existing); return; }
      ensureKokoroVoices(doc, win).then(function (loaded) {
        if (loaded) cb(loaded);
        else announce('Pre-recorded voice bank could not load on this page.');
      });
    }
    function markPlaying(btn) {
      if (btn && btn.classList) btn.classList.add('st-audio-playing');
      return function () { if (btn && btn.classList) btn.classList.remove('st-audio-playing'); };
    }
    function playCueKey(cueKey, btn) {
      var done = markPlaying(btn);
      withVoiceBank(function () {
        var uri = lookupKokoroCue(win, cueKey);
        if (!uri) { done(); return; }
        playRecordedAudioUri(win, uri, done);
      });
    }
    function playWordAudio(word, explicitUri, btn) {
      var done = markPlaying(btn);
      var safeExplicit = safeAudioUri(explicitUri);
      if (safeExplicit) {
        playRecordedAudioUri(win, safeExplicit, done);
        announce('Played audio for ' + word);
        return;
      }
      withVoiceBank(function () {
        var uri = lookupKokoroWord(win, word);
        if (!uri) { done(); announce('No pre-recorded voice clip yet for "' + word + '".'); return; }
        playRecordedAudioUri(win, uri, done);
        announce('Played Kokoro voice for ' + word);
      });
    }
    function playPhonemeTile(g, btn, wholeWord) {
      var done = markPlaying(btn);
      withVoiceBank(function (bank) {
        var clips = resolvePhonemeClips(bank, g, wholeWord);
        if (!clips.length) { done(); announce('No pre-recorded sound clip yet for "' + g + '".'); return; }
        if (clips.length === 1) playRecordedAudioUri(win, clips[0], done);
        else playKokoroSequence(win, clips, 60, done);
        announce('Sound ' + g);
      });
    }
    function playPhonemeWave(word, tileBtns, btn) {
      var clearTiles = function () {
        (Array.isArray(tileBtns) ? tileBtns : []).forEach(function (t) {
          if (t && t.classList) t.classList.remove('st-audio-playing');
        });
      };
      var doneBtn = markPlaying(btn);
      var finishAll = function () { clearTiles(); doneBtn(); };
      withVoiceBank(function () {
        var steps = lookupKokoroPhonemeSteps(win, word);
        if (!steps.length) { finishAll(); announce('No pre-recorded sound clips yet for "' + word + '".'); return; }
        var uris = steps.map(function (st) { return st.uri; });
        playKokoroSequence(win, uris, 200, finishAll, function (stepIdx) {
          clearTiles();
          var stepObj = steps[stepIdx];
          if (stepObj && tileBtns && tileBtns[stepObj.tileIdx] && tileBtns[stepObj.tileIdx].classList) {
            tileBtns[stepObj.tileIdx].classList.add('st-audio-playing');
          }
        });
        announce('Blending sounds for ' + word);
      });
    }
    function playPhonemeSeq(word, btn) {
      playPhonemeWave(word, null, btn);
    }
    function playVocabClip(kind, word, btn) {
      var done = markPlaying(btn);
      withVoiceBank(function () {
        var uri = kind === 'def' ? lookupVocabDef(win, word) : lookupVocabExample(win, word);
        if (!uri) { done(); announce('No pre-recorded ' + (kind === 'def' ? 'meaning' : 'example') + ' clip yet for "' + word + '".'); return; }
        playRecordedAudioUri(win, uri, done);
        announce('Played ' + (kind === 'def' ? 'meaning' : 'example') + ' for ' + word);
      });
    }
    function playWordSentence(word, btn) {
      var done = markPlaying(btn);
      withVoiceBank(function () {
        var uri = lookupWordSentence(win, word);
        if (!uri) { done(); announce('No pre-recorded sentence clip yet for "' + word + '".'); return; }
        playRecordedAudioUri(win, uri, done);
        announce('Played sentence for ' + word);
      });
    }
    function playMorphExplain(word, btn) {
      var done = markPlaying(btn);
      withVoiceBank(function () {
        var uri = lookupMorphExplain(win, word);
        if (!uri) { done(); announce('No pre-recorded word-parts clip yet for "' + word + '".'); return; }
        playRecordedAudioUri(win, uri, done);
        announce('Played word parts for ' + word);
      });
    }
    function pickPraiseKey() {
      var idx = (records.length + sceneIdx + trialIdx) % PRAISE_CUE_KEYS.length;
      return PRAISE_CUE_KEYS[idx];
    }
    function pickRetryKey() {
      var idx = Math.max(0, trialResponses.length - 1 + trialIdx) % RETRY_CUE_KEYS.length;
      return RETRY_CUE_KEYS[idx];
    }
    function homePack() { return HOME_ENCOURAGEMENT[currentConfig.homeLang] || null; }
    function activeWeather() {
      if (cottage.weatherPref && cottage.weatherPref !== 'auto') {
        for (var i = 0; i < WEATHER_MOODS.length; i++) if (WEATHER_MOODS[i].id === cottage.weatherPref) return WEATHER_MOODS[i];
      }
      return run.weather;
    }
    function appendBilingual(parent, slotKey) {
      var pack = homePack(); if (!pack || !pack[slotKey]) return;
      var line = htmlEl(doc, 'p', 'st-bilingual-line', pack[slotKey]);
      line.setAttribute('dir', pack.dir || 'ltr');
      line.setAttribute('data-st-bilingual', currentConfig.homeLang);
      parent.appendChild(line);
    }
    function applyUdlAttrs() { rootEl.setAttribute('data-st-calm', udl.calm ? '1' : '0'); rootEl.setAttribute('data-st-reduced-motion', udl.reducedMotion ? '1' : '0'); rootEl.setAttribute('data-st-large-print', udl.largePrint ? '1' : '0'); }

    function renderHud() {
      topBar.textContent = '';
      var meta = htmlEl(doc, 'div', 'st-hud-meta');
      meta.appendChild(htmlEl(doc, 'span', 'st-pill', 'Day ' + cottage.day));
      meta.appendChild(htmlEl(doc, 'span', 'st-pill', activeWeather().label));
      meta.appendChild(htmlEl(doc, 'span', 'st-pill', 'Satchel: ' + satchel.length));
      meta.appendChild(htmlEl(doc, 'span', 'st-pill', 'Seed ' + run.seedRaw));
      topBar.appendChild(meta);
      var toggles = htmlEl(doc, 'div', 'st-hud-toggles');
      [['sound', 'Sound'], ['readAloud', 'Kokoro voice'], ['calm', 'Calm paper'], ['reducedMotion', 'Reduced motion'], ['largePrint', 'Large print']].forEach(function (pair) {
        var btn = htmlEl(doc, 'button', 'st-toggle-btn', pair[1]); btn.type = 'button';
        btn.setAttribute('data-st-udl', pair[0]); btn.setAttribute('aria-pressed', udl[pair[0]] ? 'true' : 'false');
        btn.addEventListener('click', function () {
          udl[pair[0]] = !udl[pair[0]];
          btn.setAttribute('aria-pressed', udl[pair[0]] ? 'true' : 'false');
          applyUdlAttrs();
          announce(pair[1] + (udl[pair[0]] ? ' on' : ' off'));
          if (pair[0] === 'readAloud') {
            if (udl.readAloud) playCueKey('fb_keep_going', btn);
            else stopKokoroVoice(win);
          }
        });
        toggles.appendChild(btn);
      });
      topBar.appendChild(toggles);
    }

    function startTrail() {
      stopKokoroVoice(win);
      suspendedTrail = null;
      view = 'trail'; sceneIdx = 0; trialIdx = 0; satchel = []; satchelSet = Object.create(null); records = []; trialResponses = []; feedbackText = ''; bilingualNote = ''; companionQuipText = ''; trialHintUsed = false; unlockCelebration = null; justPlacedZoneId = ''; visitorTipVisible = false; clockNoteText = ''; hotspotNoteId = ''; showPostcardPreview = false; pipPose = 'curious'; showJournal = false; showAlbum = false; inInterlude = false;
      runStartMs = Date.now(); trialStartMs = runStartMs; activeQueue = run.scenes[0].trials.slice();
      pendingFocus = 'trail-head';
      announce('Started ' + run.scenes[0].title); render();
    }

    function resumeSuspendedTrail() {
      if (!suspendedTrail) return;
      stopKokoroVoice(win);
      var st = suspendedTrail;
      suspendedTrail = null;
      run = st.run; sceneIdx = st.sceneIdx; trialIdx = st.trialIdx; activeQueue = st.activeQueue;
      satchel = st.satchel; satchelSet = st.satchelSet; records = st.records;
      trialResponses = st.trialResponses; trialHintUsed = st.trialHintUsed;
      inInterlude = st.inInterlude; pipPose = st.pipPose;
      feedbackText = st.feedbackText; bilingualNote = st.bilingualNote;
      runStartMs = st.runStartMs; trialStartMs = Date.now();
      view = 'trail'; showJournal = false; showAlbum = false; showPostcardPreview = false;
      pendingFocus = 'trail-head';
      announce('Resumed ' + (run.scenes[sceneIdx] ? run.scenes[sceneIdx].title : 'errand'));
      render();
    }

    function renderCottage() {
      stage.textContent = '';
      var porchOpen = isPorchUnlocked(cottage) || (pendingItemId && ITEM_BY_ID[pendingItemId] && ITEM_BY_ID[pendingItemId].room === 'porch');
      var obsOpen = isObservatoryUnlocked(cottage) || (pendingItemId && ITEM_BY_ID[pendingItemId] && ITEM_BY_ID[pendingItemId].room === 'observatory');
      var indoorCount = countPlacedInRoom(cottage.placed, 'cottage'), porchCount = countPlacedInRoom(cottage.placed, 'porch'), obsCount = countPlacedInRoom(cottage.placed, 'observatory');
      var totalCount = indoorCount + porchCount + obsCount;
      var roomLabel = activeRoom === 'observatory' ? 'Attic Observatory' : (activeRoom === 'porch' ? 'Front Porch & Garden' : "Wordwright's Cottage");

      var header = htmlEl(doc, 'div', 'st-cottage-header');
      var compObj = COMPANION_BY_ID[cottage.companion] || COMPANIONS[0];
      function greetCompanion(btnEl) {
        var list = COMPANION_QUIPS[cottage.companion] || COMPANION_QUIPS.pip;
        companionQuipIdx = (companionQuipIdx + 1) % list.length;
        companionQuipText = list[companionQuipIdx];
        maybeChime('step');
        if (udl.readAloud) {
          var greetCues = ['fb_keep_going', 'di_model_intro', 'fb_nice', 'fb_way_to_go'];
          playCueKey(greetCues[companionQuipIdx % greetCues.length], btnEl);
        }
        announce(compObj.name + ' says: ' + companionQuipText);
        render();
      }
      var greetBtn = htmlEl(doc, 'button', 'st-companion-greet-btn');
      greetBtn.type = 'button';
      greetBtn.setAttribute('data-st-companion-greet', '1');
      greetBtn.setAttribute('aria-label', 'Say hello to ' + compObj.name);
      greetBtn.appendChild(buildCompanionSvg(doc, cottage.companion, pendingItemId ? 'cheering' : 'cozy'));
      greetBtn.addEventListener('click', function () { greetCompanion(greetBtn); });
      header.appendChild(greetBtn);
      var bubble = htmlEl(doc, 'div', 'st-speech');
      var chapter = getCottageChapter(cottage);
      var chPill = htmlEl(doc, 'span', 'st-pill st-chapter-pill', chapter.title);
      chPill.setAttribute('data-st-chapter', String(chapter.num));
      bubble.appendChild(chPill);
      bubble.appendChild(htmlEl(doc, 'h2', 'st-title', pendingItemId ? ('You earned: ' + ITEM_BY_ID[pendingItemId].name) : roomLabel));
      bubble.appendChild(htmlEl(doc, 'p', 'st-copy', pendingItemId ? ('Tap the highlighted "' + ZONE_BY_ID[ITEM_BY_ID[pendingItemId].zone].label + '" spot to place it!') : (run.opening + ' ' + chapter.note)));
      if (!pendingItemId && companionQuipText) {
        var qEl = htmlEl(doc, 'p', 'st-companion-quip', compObj.name.split(' ')[0] + ': "' + companionQuipText + '"');
        qEl.setAttribute('data-st-companion-quip', '1');
        bubble.appendChild(qEl);
      }
      if (!pendingItemId && clockNoteText) {
        var clkEl = htmlEl(doc, 'p', 'st-clock-note', clockNoteText);
        clkEl.setAttribute('data-st-clock-note', '1');
        clkEl.setAttribute('data-st-hotspot-id', hotspotNoteId || 'clock');
        bubble.appendChild(clkEl);
      }
      if (!pendingItemId) appendBilingual(bubble, 'greet');
      if (!pendingItemId && run.visitor) {
        var vRow = htmlEl(doc, 'div', 'st-visitor-row');
        var vBtn = htmlEl(doc, 'button', 'st-visitor-btn');
        vBtn.type = 'button';
        vBtn.setAttribute('data-st-visitor-greet', '1');
        vBtn.setAttribute('aria-pressed', visitorTipVisible ? 'true' : 'false');
        vBtn.setAttribute('aria-label', 'Hear a trail tip from ' + run.visitor.name);
        vBtn.appendChild(buildVisitorSvg(doc, run.visitor.id));
        var vTipPack = VISITOR_TIPS[run.visitor.id] || VISITOR_TIPS.oren;
        var vTipText = vTipPack[run.subject] || vTipPack.phonics;
        vBtn.addEventListener('click', function () {
          visitorTipVisible = !visitorTipVisible;
          if (visitorTipVisible) {
            maybeChime('step');
            if (udl.readAloud) playCueKey('fb_keep_going', vBtn);
            announce(run.visitor.name + ' tip: ' + vTipText);
          }
          render();
        });
        vRow.appendChild(vBtn);
        var vCopy = htmlEl(doc, 'div', 'st-visitor-copy');
        vCopy.appendChild(htmlEl(doc, 'p', 'st-visitor-note', 'Today\'s visitor: ' + run.visitor.name + ' ' + run.visitor.note));
        if (visitorTipVisible) {
          var vTipEl = htmlEl(doc, 'p', 'st-visitor-tip', run.visitor.name.split(' ')[0] + '\'s tip: ' + vTipText);
          vTipEl.setAttribute('data-st-visitor-tip', '1');
          vCopy.appendChild(vTipEl);
        }
        vRow.appendChild(vCopy);
        bubble.appendChild(vRow);
      }
      if (lastSummary) {
        var sumBox = htmlEl(doc, 'div', 'st-errand-summary');
        sumBox.setAttribute('data-st-errand-summary', '1');
        if (pendingItemId && ITEM_BY_ID[pendingItemId]) sumBox.appendChild(buildCharmSvg(doc, ITEM_BY_ID[pendingItemId].charm, 26));
        var ribbonTxt = (lastSummary.firstTryCount === lastSummary.totalCount && lastSummary.totalCount > 0)
          ? '100% First-Try Star'
          : (lastSummary.missedWords.length ? 'Campfire Rematch Hero' : 'Trail Complete');
        var ribbonEl = htmlEl(doc, 'span', 'st-badge-chip st-badge-chip-earned st-summary-ribbon', ribbonTxt);
        ribbonEl.setAttribute('data-st-summary-ribbon', '1');
        sumBox.appendChild(ribbonEl);
        var recapText = buildErrandStoryRecap(lastSummary, run, cottage);
        if (recapText) {
          var recapEl = htmlEl(doc, 'p', 'st-recap-story', recapText);
          recapEl.setAttribute('data-st-recap-story', '1');
          sumBox.appendChild(recapEl);
        }
        var sumMsg = 'Walked ' + run.route.length + ' stops · ' + lastSummary.firstTryCount + ' of ' + lastSummary.totalCount + ' solved on the first try.';
        if (lastSummary.missedWords.length) sumMsg += ' Campfire words practiced: ' + lastSummary.missedWords.join(', ') + '.';
        sumBox.appendChild(htmlEl(doc, 'span', '', sumMsg));
        if (!pendingItemId && lastSummary.missedWords.length) {
          var firmBtn = htmlEl(doc, 'button', 'st-btn', 'Practice campfire words next');
          firmBtn.type = 'button';
          firmBtn.setAttribute('data-st-action', 'practice-firmup');
          firmBtn.addEventListener('click', function () {
            if (!baseConfig) baseConfig = Object.assign({}, currentConfig);
            var focus = lastSummary.missedWords.slice();
            (Array.isArray(run.words) ? run.words : []).forEach(function (w) { if (focus.length < 4 && focus.indexOf(w) < 0) focus.push(w); });
            var firmWords = focus;
            if (run.subject === 'vocab' && Array.isArray(run.vocabEntries) && run.vocabEntries.length) {
              var entryByWord = Object.create(null);
              run.vocabEntries.forEach(function (e) { if (e && e.word) entryByWord[e.word] = e; });
              firmWords = focus.map(function (w) { return entryByWord[String(w).toLowerCase()] || w; });
            }
            currentConfig = Object.assign({}, currentConfig, { words: firmWords, seed: 'firmup-' + cottage.day });
            run = createStoryRun(Object.assign({}, currentConfig, { unlockedIds: cottage.unlockedIds, previousRoute: cottage.lastRoute }));
            startTrail();
          });
          sumBox.appendChild(firmBtn);
        }
        bubble.appendChild(sumBox);
      }
      var ctaRow = htmlEl(doc, 'div', 'st-btn-row');
      if (!pendingItemId && suspendedTrail) {
        var rScene = suspendedTrail.run.scenes[suspendedTrail.sceneIdx];
        var resumeBtn = htmlEl(doc, 'button', 'st-btn st-btn-primary', 'Resume errand (Stop ' + (suspendedTrail.sceneIdx + 1) + ' \u00b7 Item ' + (suspendedTrail.trialIdx + 1) + ')');
        resumeBtn.type = 'button';
        resumeBtn.setAttribute('data-st-action', 'resume-trail');
        resumeBtn.title = rScene ? ('Return to ' + rScene.title) : 'Resume your trail';
        resumeBtn.addEventListener('click', resumeSuspendedTrail);
        ctaRow.appendChild(resumeBtn);
        var freshBtn = htmlEl(doc, 'button', 'st-btn', 'Start a new errand');
        freshBtn.type = 'button'; freshBtn.setAttribute('data-st-action', 'start-trail'); freshBtn.addEventListener('click', startTrail); ctaRow.appendChild(freshBtn);
      } else if (!pendingItemId) {
        var goBtn = htmlEl(doc, 'button', 'st-btn st-btn-primary', "Step out: Start Today's Errand");
        goBtn.type = 'button'; goBtn.setAttribute('data-st-action', 'start-trail'); goBtn.addEventListener('click', startTrail); ctaRow.appendChild(goBtn);
      } else {
        var tItem = ITEM_BY_ID[pendingItemId];
        var placeQuick = htmlEl(doc, 'button', 'st-btn st-btn-primary', 'Place in ' + ZONE_BY_ID[tItem.zone].label);
        placeQuick.type = 'button'; placeQuick.setAttribute('data-st-action', 'place-pending'); placeQuick.addEventListener('click', function () { placePendingItem(tItem.zone); }); ctaRow.appendChild(placeQuick);
      }
      if (!pendingItemId && baseConfig) {
        var restoreBtn = htmlEl(doc, 'button', 'st-btn', 'Return to lesson set');
        restoreBtn.type = 'button'; restoreBtn.setAttribute('data-st-action', 'restore-base-config');
        restoreBtn.addEventListener('click', function () {
          currentConfig = Object.assign({}, baseConfig); baseConfig = null; suspendedTrail = null;
          run = createStoryRun(Object.assign({}, currentConfig, { unlockedIds: cottage.unlockedIds, previousRoute: cottage.lastRoute }));
          announce('Returned to lesson set: ' + run.title); render();
        });
        ctaRow.appendChild(restoreBtn);
      }
      var journalBtn = htmlEl(doc, 'button', 'st-btn', 'Trail Journal (' + cottage.log.length + ')');
      journalBtn.type = 'button'; journalBtn.setAttribute('data-st-action', 'toggle-journal'); journalBtn.setAttribute('aria-pressed', showJournal ? 'true' : 'false');
      journalBtn.addEventListener('click', function () { showJournal = !showJournal; if (showJournal) { showAlbum = false; lastDrawerTrigger = 'journal'; } else showPostcardPreview = false; render(); }); ctaRow.appendChild(journalBtn);
      var albumBtn = htmlEl(doc, 'button', 'st-btn', 'Craft Album (' + (cottage.unlockedIds || []).length + '/' + CRAFT_ITEMS.length + ')');
      albumBtn.type = 'button'; albumBtn.setAttribute('data-st-action', 'toggle-album'); albumBtn.setAttribute('aria-pressed', showAlbum ? 'true' : 'false');
      albumBtn.addEventListener('click', function () { showAlbum = !showAlbum; if (showAlbum) { showJournal = false; lastDrawerTrigger = 'album'; } render(); }); ctaRow.appendChild(albumBtn);
      if (lastResult && typeof options.onExportResult === 'function') {
        var expBtn = htmlEl(doc, 'button', 'st-btn', 'Save results (.json)'); expBtn.type = 'button';
        expBtn.addEventListener('click', function () { options.onExportResult(lastResult, run); }); ctaRow.appendChild(expBtn);
      }
      bubble.appendChild(ctaRow); header.appendChild(bubble); stage.appendChild(header);

      // Compact Companion & Wall Paint customizer
      var custom = htmlEl(doc, 'div', 'st-customize-bar');
      var compGroup = htmlEl(doc, 'div', 'st-custom-group');
      compGroup.appendChild(htmlEl(doc, 'span', 'st-custom-label', 'Companion:'));
      COMPANIONS.forEach(function (c) {
        var b = htmlEl(doc, 'button', 'st-mini-pill', c.name.split(' ')[0]); b.type = 'button';
        b.setAttribute('data-st-companion', c.id); b.setAttribute('aria-pressed', cottage.companion === c.id ? 'true' : 'false'); b.title = c.name;
        b.addEventListener('click', function () { cottage.companion = c.id; saveCottageState(win, cottage); announce('Companion: ' + c.name); render(); });
        compGroup.appendChild(b);
      });
      custom.appendChild(compGroup);
      var wallGroup = htmlEl(doc, 'div', 'st-custom-group');
      wallGroup.appendChild(htmlEl(doc, 'span', 'st-custom-label', 'Wall paint:'));
      WALL_PALETTES.forEach(function (wp) {
        var b = htmlEl(doc, 'button', 'st-mini-pill', wp.label.split(' ')[1] || wp.label); b.type = 'button';
        b.setAttribute('data-st-wall', wp.id); b.setAttribute('aria-pressed', cottage.wallPalette === wp.id ? 'true' : 'false'); b.title = wp.label;
        b.addEventListener('click', function () { cottage.wallPalette = wp.id; saveCottageState(win, cottage); announce('Wall paint: ' + wp.label); render(); });
        wallGroup.appendChild(b);
      });
      custom.appendChild(wallGroup);
      var skyGroup = htmlEl(doc, 'div', 'st-custom-group');
      skyGroup.appendChild(htmlEl(doc, 'span', 'st-custom-label', 'Sky:'));
      [['auto', 'Auto'], ['sunny-meadow', 'Sunny'], ['golden-hour', 'Golden'], ['misty-morning', 'Misty'], ['autumn-breeze', 'Autumn']].forEach(function (pair) {
        var b = htmlEl(doc, 'button', 'st-mini-pill', pair[1]); b.type = 'button';
        b.setAttribute('data-st-sky', pair[0]); b.setAttribute('aria-pressed', (cottage.weatherPref || 'auto') === pair[0] ? 'true' : 'false');
        b.addEventListener('click', function () { cottage.weatherPref = pair[0]; saveCottageState(win, cottage); announce('Sky mood: ' + pair[1]); render(); });
        skyGroup.appendChild(b);
      });
      custom.appendChild(skyGroup);
      stage.appendChild(custom);

      if (showJournal) {
        var jBox = htmlEl(doc, 'div', 'st-journal'); jBox.setAttribute('data-st-journal', '1');
        jBox.appendChild(htmlEl(doc, 'h3', 'st-plaque-title', 'Trail Journal'));
        var jSum = htmlEl(doc, 'p', 'st-journal-summary', 'Collection: ' + (cottage.unlockedIds || []).length + ' / ' + CRAFT_ITEMS.length + ' pieces crafted · ' + totalCount + ' / ' + ALL_ZONES.length + ' cottage spots furnished.');
        jSum.setAttribute('data-st-collection-summary', '1');
        jBox.appendChild(jSum);
        var jBadges = getEarnedStoryBadges(cottage);
        if (jBadges.length) {
          var jbRow = htmlEl(doc, 'div', 'st-badges-row');
          jBadges.forEach(function (bg) { jbRow.appendChild(htmlEl(doc, 'span', 'st-badge-chip', bg.label)); });
          jBox.appendChild(jbRow);
        }
        var pcRow = htmlEl(doc, 'div', 'st-btn-row');
        var pcBtn = htmlEl(doc, 'button', 'st-btn', showPostcardPreview ? 'Hide postcard preview' : 'Preview keepsake postcard');
        pcBtn.type = 'button';
        pcBtn.setAttribute('data-st-action', 'toggle-postcard-preview');
        pcBtn.setAttribute('aria-pressed', showPostcardPreview ? 'true' : 'false');
        pcBtn.addEventListener('click', function () { showPostcardPreview = !showPostcardPreview; render(); });
        pcRow.appendChild(pcBtn);
        jBox.appendChild(pcRow);
        if (showPostcardPreview) {
          var pcCard = htmlEl(doc, 'div', 'st-postcard-preview');
          pcCard.setAttribute('data-st-postcard-preview', '1');
          var pcChapter = getCottageChapter(cottage);
          var pcBadgeStr = jBadges.length ? (' · Badges: ' + jBadges.map(function (b) { return b.label; }).join(', ')) : '';
          pcCard.appendChild(htmlEl(doc, 'p', 'st-journal-summary', pcChapter.title + ' · Day ' + cottage.day + ' · ' + totalCount + ' placed piece(s)' + pcBadgeStr));
          var pcMini = htmlEl(doc, 'div', 'st-postcard-mini');
          pcMini.appendChild(buildCottageSvg(doc, activeWeather(), cottage.placed, '', { companionId: cottage.companion }, cottage.wallPalette));
          if (porchCount > 0) pcMini.appendChild(buildPorchSvg(doc, activeWeather(), cottage.placed, '', { companionId: cottage.companion }));
          if (obsCount > 0) pcMini.appendChild(buildObservatorySvg(doc, activeWeather(), cottage.placed, '', { companionId: cottage.companion }, cottage.wallPalette));
          pcCard.appendChild(pcMini);
          var pcKeys = Object.keys(cottage.placed || {}).filter(function (zk) { return ZONE_BY_ID[zk] && cottage.placed[zk] && ITEM_BY_ID[cottage.placed[zk].itemId]; });
          if (pcKeys.length) {
            var pcUl = htmlEl(doc, 'ul', 'st-journal-list');
            pcKeys.forEach(function (zk) {
              var pr = cottage.placed[zk], pi = ITEM_BY_ID[pr.itemId], pz = ZONE_BY_ID[zk];
              pcUl.appendChild(htmlEl(doc, 'li', '', pi.name + ' (' + pz.label + ') — ' + (pr.words && pr.words.length ? pr.words.join(', ') : 'Starter set')));
            });
            pcCard.appendChild(pcUl);
          } else {
            pcCard.appendChild(htmlEl(doc, 'p', 'st-copy', 'Your cottage is ready for its first keepsake piece.'));
          }
          jBox.appendChild(pcCard);
        }
        if (!cottage.log.length) jBox.appendChild(htmlEl(doc, 'p', 'st-copy', 'No completed errands yet. Step outside to record your first trip!'));
        else {
          var ul = htmlEl(doc, 'ul', 'st-journal-list');
          cottage.log.forEach(function (entry) {
            var details = [];
            if (entry.visitorId) {
              var vMatch = VILLAGE_VISITORS.filter(function (v) { return v.id === entry.visitorId; })[0];
              if (vMatch) details.push('helped ' + vMatch.name);
            }
            if (Array.isArray(entry.route) && entry.route.length) {
              details.push(entry.route.map(function (rid) { return SCENE_SHORT_LABELS[rid] || rid; }).join(' \u2192 '));
            }
            if (entry.weatherId) {
              var wMatch = WEATHER_MOODS.filter(function (m) { return m.id === entry.weatherId; })[0];
              if (wMatch) details.push(wMatch.label);
            }
            var extra = details.length ? (' (' + details.join(' \u00b7 ') + ')') : '';
            ul.appendChild(htmlEl(doc, 'li', '', 'Day ' + entry.day + ' \u00b7 ' + entry.title + ' (' + entry.subject + ')' + extra + ' \u2014 crafted ' + entry.itemName + ' \u00b7 ' + entry.firstTryPct + '% first-try'));
          });
          jBox.appendChild(ul);
        }
        var craftedWords = collectCottageWords(cottage);
        if (craftedWords.length) {
          var ww = htmlEl(doc, 'div', 'st-word-wall');
          ww.setAttribute('data-st-word-wall', '1');
          ww.appendChild(htmlEl(doc, 'p', 'st-journal-summary', 'Crafted in your cottage (' + craftedWords.length + '):'));
          var chips = htmlEl(doc, 'div', 'st-word-chips');
          craftedWords.forEach(function (cw) {
            if (/^[a-z'-]{2,24}$/i.test(cw)) {
              var wBtn = htmlEl(doc, 'button', 'st-word-chip st-word-chip-btn', cw);
              wBtn.type = 'button';
              wBtn.setAttribute('data-st-wall-word', cw.toLowerCase());
              wBtn.setAttribute('aria-label', 'Hear word ' + cw);
              wBtn.addEventListener('click', function () { playWordAudio(cw, '', wBtn); });
              chips.appendChild(wBtn);
            } else {
              chips.appendChild(htmlEl(doc, 'span', 'st-word-chip', cw));
            }
          });
          ww.appendChild(chips);
          var reviewable = craftedWords.filter(function (w) { return /^[a-z'-]{2,24}$/i.test(w); });
          if (reviewable.length >= 4) {
            var revRow = htmlEl(doc, 'div', 'st-btn-row');
            var revBtn = htmlEl(doc, 'button', 'st-btn st-btn-primary', 'Review from my cottage');
            revBtn.type = 'button';
            revBtn.setAttribute('data-st-action', 'review-cottage-words');
            revBtn.addEventListener('click', function () {
              if (!baseConfig) baseConfig = Object.assign({}, currentConfig);
              var picked = shuffle(reviewable, mulberry32(hashSeed('review-' + cottage.day))).slice(0, 8);
              currentConfig = Object.assign({}, currentConfig, { subject: 'phonics', title: 'Cottage Cumulative Review', seed: 'review-' + cottage.day, words: picked });
              run = createStoryRun(Object.assign({}, currentConfig, { unlockedIds: cottage.unlockedIds, previousRoute: cottage.lastRoute }));
              startTrail();
            });
            revRow.appendChild(revBtn);
            ww.appendChild(revRow);
          }
          jBox.appendChild(ww);
        }
        stage.appendChild(jBox);
      }

      if (showAlbum) {
        var aBox = htmlEl(doc, 'div', 'st-album'); aBox.setAttribute('data-st-album', '1');
        aBox.appendChild(htmlEl(doc, 'h3', 'st-plaque-title', 'Craft Album (' + (cottage.unlockedIds || []).length + ' / ' + CRAFT_ITEMS.length + ')'));
        var earnedBadges = getEarnedStoryBadges(cottage);
        var earnedSet = Object.create(null); earnedBadges.forEach(function (b) { earnedSet[b.id] = true; });
        var badgeShelf = htmlEl(doc, 'div', 'st-badges-row');
        badgeShelf.setAttribute('data-st-badges', '1');
        STORY_BADGES.forEach(function (b) {
          var bc = htmlEl(doc, 'span', 'st-badge-chip' + (earnedSet[b.id] ? ' st-badge-chip-earned' : ''), b.label);
          bc.title = b.desc;
          if (earnedSet[b.id]) bc.setAttribute('data-st-badge-earned', b.id);
          badgeShelf.appendChild(bc);
        });
        aBox.appendChild(badgeShelf);
        var placedIds = Object.create(null);
        var placedZoneByItemId = Object.create(null);
        Object.keys(cottage.placed || {}).forEach(function (zk) { if (cottage.placed[zk] && cottage.placed[zk].itemId) { placedIds[cottage.placed[zk].itemId] = true; placedZoneByItemId[cottage.placed[zk].itemId] = zk; } });
        var roomMeta = [['cottage', 'Inside Cottage'], ['porch', 'Front Porch'], ['observatory', 'Attic Observatory']];
        roomMeta.forEach(function (pair) {
          var rKey = pair[0], rLabel = pair[1];
          aBox.appendChild(htmlEl(doc, 'p', 'st-album-group-title', rLabel));
          var grid = htmlEl(doc, 'div', 'st-album-grid');
          CRAFT_ITEMS.filter(function (it) { return it.room === rKey; }).forEach(function (it) {
            var unlockedItem = (cottage.unlockedIds || []).indexOf(it.id) >= 0;
            var isPlaced = unlockedItem && !!placedIds[it.id];
            var card = htmlEl(doc, isPlaced ? 'button' : 'div', 'st-album-card' + (isPlaced ? ' st-album-card-btn' : '') + (unlockedItem ? '' : ' st-album-locked'));
            if (isPlaced) {
              card.type = 'button';
              card.setAttribute('data-st-album-jump', it.id);
              card.addEventListener('click', function () {
                activeRoom = it.room;
                selectedPlaqueZone = placedZoneByItemId[it.id] || it.zone;
                showAlbum = false;
                announce('Viewing ' + it.name + ' in ' + rLabel);
                render();
              });
            }
            if (!unlockedItem) {
              card.setAttribute('data-st-album-locked', '1');
              var lockCharm = htmlEl(doc, 'span', 'st-album-charm-locked');
              lockCharm.appendChild(buildCharmSvg(doc, it.charm, 20));
              card.appendChild(lockCharm);
            } else {
              card.appendChild(buildCharmSvg(doc, it.charm, 24));
            }
            var info = htmlEl(doc, 'div', '');
            info.appendChild(htmlEl(doc, 'strong', '', it.name));
            var zLabel = ZONE_BY_ID[it.zone] ? ZONE_BY_ID[it.zone].label : it.zone;
            var subText = unlockedItem
              ? (placedIds[it.id] ? 'Placed' : 'In storage')
              : (rKey === 'porch' && !porchOpen ? 'Unlocks with Front Porch (3 inside)' : (rKey === 'observatory' && !obsOpen ? 'Unlocks with Observatory (6 total)' : "Available on today's trail"));
            var metaLine = htmlEl(doc, 'div', 'hint', zLabel);
            info.appendChild(metaLine);
            info.appendChild(htmlEl(doc, 'span', 'st-album-badge', subText));
            card.appendChild(info);
            grid.appendChild(card);
          });
          aBox.appendChild(grid);
        });
        stage.appendChild(aBox);
      }

      if (!pendingItemId && Array.isArray(run.rewardOptions) && run.rewardOptions.length >= 2) {
        var wishBar = htmlEl(doc, 'div', 'st-wish-bar');
        wishBar.setAttribute('data-st-wish-bar', '1');
        wishBar.appendChild(htmlEl(doc, 'span', 'st-custom-label', "Today's blueprint wish:"));
        var wishGroup = htmlEl(doc, 'div', 'st-custom-group');
        run.rewardOptions.forEach(function (opt) {
          var wb = htmlEl(doc, 'button', 'st-mini-pill', opt.name + ' (' + ZONE_BY_ID[opt.zone].label + ')');
          wb.type = 'button';
          wb.setAttribute('data-st-wish', opt.id);
          wb.setAttribute('aria-pressed', run.reward.id === opt.id ? 'true' : 'false');
          wb.addEventListener('click', function () {
            run.reward = opt;
            announce('Chosen blueprint: ' + opt.name);
            render();
          });
          wishGroup.appendChild(wb);
        });
        wishBar.appendChild(wishGroup);
        stage.appendChild(wishBar);
      }

      if (unlockCelebration && !pendingItemId) {
        var uBanner = htmlEl(doc, 'div', 'st-unlock-banner');
        uBanner.setAttribute('data-st-unlock-banner', unlockCelebration.id);
        uBanner.setAttribute('role', 'status');
        uBanner.appendChild(htmlEl(doc, 'h3', 'st-plaque-title', unlockCelebration.title));
        uBanner.appendChild(htmlEl(doc, 'p', 'st-copy', unlockCelebration.copy));
        var uRow = htmlEl(doc, 'div', 'st-btn-row');
        var uGo = htmlEl(doc, 'button', 'st-btn st-btn-primary', unlockCelebration.actionLabel);
        uGo.type = 'button'; uGo.setAttribute('data-st-action', 'visit-unlock');
        uGo.addEventListener('click', function () {
          var targetRoom = unlockCelebration.targetRoom;
          var openAlb = !!unlockCelebration.openAlbum;
          unlockCelebration = null; selectedPlaqueZone = '';
          if (openAlb) { showAlbum = true; showJournal = false; announce('Opened Craft Album for Chapter 5: Harbor Festival.'); }
          else if (targetRoom) { activeRoom = targetRoom; announce('Entered ' + (targetRoom === 'observatory' ? 'Attic Observatory' : 'Front Porch') + '.'); }
          render();
        });
        uRow.appendChild(uGo);
        var uDis = htmlEl(doc, 'button', 'st-btn', 'Dismiss');
        uDis.type = 'button'; uDis.setAttribute('data-st-action', 'dismiss-unlock');
        uDis.addEventListener('click', function () { unlockCelebration = null; render(); });
        uRow.appendChild(uDis);
        uBanner.appendChild(uRow);
        stage.appendChild(uBanner);
      }

      var tabs = htmlEl(doc, 'div', 'st-room-tabs'); tabs.setAttribute('role', 'group'); tabs.setAttribute('aria-label', 'Choose cottage room');
      [['cottage', 'Inside Cottage (' + indoorCount + '/6)', true], ['porch', porchOpen ? ('Front Porch (' + porchCount + '/6)') : ('Front Porch (' + Math.min(3, indoorCount) + '/3 inside)'), porchOpen], ['observatory', obsOpen ? ('Observatory (' + obsCount + '/6)') : ('Observatory (' + Math.min(6, totalCount) + '/6 total)'), obsOpen]].forEach(function (spec) {
        var b = htmlEl(doc, 'button', 'st-room-tab', spec[1]); b.type = 'button';
        b.setAttribute('data-st-room', spec[0]); b.setAttribute('aria-pressed', activeRoom === spec[0] ? 'true' : 'false'); b.disabled = !spec[2];
        b.addEventListener('click', function () { if (spec[2]) { activeRoom = spec[0]; selectedPlaqueZone = ''; clockNoteText = ''; hotspotNoteId = ''; render(); } });
        tabs.appendChild(b);
      });
      stage.appendChild(tabs);
      var progWrap = htmlEl(doc, 'div', 'st-progress-wrap');
      progWrap.setAttribute('data-st-room-progress', '1');
      var progPct = Math.round((totalCount / ALL_ZONES.length) * 100);
      var progLabel = !porchOpen
        ? ((3 - Math.min(3, indoorCount)) + ' more inside to unlock Front Porch')
        : (!obsOpen ? ((6 - Math.min(6, totalCount)) + ' more total to unlock Observatory') : ('All 3 rooms open — ' + totalCount + ' / ' + ALL_ZONES.length + ' spots furnished'));
      var progBar = htmlEl(doc, 'progress', 'st-progress-bar');
      progBar.max = ALL_ZONES.length;
      progBar.value = totalCount;
      progBar.setAttribute('aria-label', 'Cottage furnishing progress: ' + progLabel);
      progWrap.appendChild(progBar);
      progWrap.appendChild(htmlEl(doc, 'span', 'st-progress-label', progLabel));
      stage.appendChild(progWrap);

      var svgWrap = htmlEl(doc, 'div', 'st-svg-wrap');
      var zoneHandlers = {
        selectedZoneId: selectedPlaqueZone,
        justPlacedZoneId: justPlacedZoneId,
        companionId: cottage.companion,
        onCompanionClick: greetCompanion,
        onClockClick: function (moodId) {
          clockNoteText = CLOCK_MOOD_NOTES[moodId] || CLOCK_MOOD_NOTES['sunny-meadow'];
          hotspotNoteId = 'clock';
          maybeChime('step');
          announce(clockNoteText);
          render();
        },
        onHotspotClick: function (id) {
          clockNoteText = HOTSPOT_NOTES[id] || '';
          hotspotNoteId = id;
          maybeChime('step');
          announce(clockNoteText);
          render();
        },
        onZoneClick: function (zoneId) {
          if (pendingItemId && ITEM_BY_ID[pendingItemId].zone === zoneId) { placePendingItem(zoneId); return; }
          if (cottage.placed[zoneId]) { selectedPlaqueZone = zoneId; render(); announce('Opened memory plaque for ' + ITEM_BY_ID[cottage.placed[zoneId].itemId].name); return; }
          var storedHere = CRAFT_ITEMS.filter(function (cand) { return cand.zone === zoneId && cottage.unlockedIds.indexOf(cand.id) >= 0; });
          if (storedHere.length) { selectedPlaqueZone = zoneId; render(); announce('Opened storage for ' + ZONE_BY_ID[zoneId].label); return; }
          if (zoneId === 'hearth') {
            clockNoteText = HOTSPOT_NOTES.hearth;
            hotspotNoteId = 'hearth';
            maybeChime('step');
            announce(clockNoteText);
            render();
          }
        }
      };
      if (activeRoom === 'observatory' && obsOpen) svgWrap.appendChild(buildObservatorySvg(doc, activeWeather(), cottage.placed, pendingItemId, zoneHandlers, cottage.wallPalette));
      else if (activeRoom === 'porch' && porchOpen) svgWrap.appendChild(buildPorchSvg(doc, activeWeather(), cottage.placed, pendingItemId, zoneHandlers));
      else svgWrap.appendChild(buildCottageSvg(doc, activeWeather(), cottage.placed, pendingItemId, zoneHandlers, cottage.wallPalette));
      justPlacedZoneId = '';
      stage.appendChild(svgWrap);

      if (selectedPlaqueZone && cottage.placed[selectedPlaqueZone]) {
        var rec = cottage.placed[selectedPlaqueZone], item = ITEM_BY_ID[rec.itemId];
        var plaque = htmlEl(doc, 'div', 'st-plaque'); plaque.setAttribute('data-st-plaque', selectedPlaqueZone);
        plaque.appendChild(htmlEl(doc, 'h3', 'st-plaque-title', item.name + ' (' + ZONE_BY_ID[selectedPlaqueZone].label + ')'));
        plaque.appendChild(htmlEl(doc, 'p', 'st-copy', item.desc));
        plaque.appendChild(htmlEl(doc, 'p', 'st-plaque-words', 'Crafted with: ' + (rec.words && rec.words.length ? rec.words.join(', ') : 'Starter set')));
        var prow = htmlEl(doc, 'div', 'st-btn-row');
        var replayBtn = htmlEl(doc, 'button', 'st-btn st-btn-primary', 'Replay this set'); replayBtn.type = 'button';
        replayBtn.addEventListener('click', function () {
          if (!baseConfig) baseConfig = Object.assign({}, currentConfig);
          var replaySubj = rec.subject || inferSubjectFromWords(rec.words, currentConfig.subject);
          currentConfig = Object.assign({}, currentConfig, { subject: replaySubj, words: rec.words.slice(), seed: rec.seed || 'replay-' + cottage.day, title: rec.title || currentConfig.title });
          run = createStoryRun(Object.assign({}, currentConfig, { unlockedIds: cottage.unlockedIds, previousRoute: cottage.lastRoute }));
          if (typeof options.onReplayWords === 'function') options.onReplayWords(rec);
          startTrail();
        });
        prow.appendChild(replayBtn);
        if (rec.words && rec.words.length) {
          var readPlaqueBtn = htmlEl(doc, 'button', 'st-audio-btn', 'Hear plaque words');
          readPlaqueBtn.type = 'button'; readPlaqueBtn.setAttribute('data-st-read-plaque', '1');
          readPlaqueBtn.addEventListener('click', function () {
            var plaqueWords = rec.words.slice(0, 6);
            var done = markPlaying(readPlaqueBtn);
            withVoiceBank(function () {
              var uris = [];
              plaqueWords.forEach(function (w) {
                var u = lookupKokoroWord(win, w);
                if (u) uris.push(u);
              });
              if (!uris.length) { done(); announce('No pre-recorded clips yet for these plaque words.'); return; }
              playKokoroSequence(win, uris, 180, done);
              announce('Playing plaque words for ' + item.name);
            });
          });
          prow.appendChild(readPlaqueBtn);
        }
        CRAFT_ITEMS.filter(function (cand) { return cand.zone === selectedPlaqueZone && cand.id !== item.id && cottage.unlockedIds.indexOf(cand.id) >= 0; }).forEach(function (alt) {
          var swBtn = htmlEl(doc, 'button', 'st-btn', 'Swap to ' + alt.name); swBtn.type = 'button'; swBtn.setAttribute('data-st-swap', alt.id);
          swBtn.addEventListener('click', function () { cottage.placed[selectedPlaqueZone] = Object.assign({}, rec, { itemId: alt.id }); saveCottageState(win, cottage); announce('Swapped to ' + alt.name); render(); });
          prow.appendChild(swBtn);
        });
        var storeBtn = htmlEl(doc, 'button', 'st-btn', 'Move to storage'); storeBtn.type = 'button'; storeBtn.setAttribute('data-st-remove-zone', selectedPlaqueZone);
        storeBtn.addEventListener('click', function () { delete cottage.placed[selectedPlaqueZone]; saveCottageState(win, cottage); announce('Moved ' + item.name + ' to storage.'); selectedPlaqueZone = ''; render(); });
        prow.appendChild(storeBtn);
        var closeBtn = htmlEl(doc, 'button', 'st-btn', 'Close plaque'); closeBtn.type = 'button'; closeBtn.addEventListener('click', function () { selectedPlaqueZone = ''; render(); });
        prow.appendChild(closeBtn); plaque.appendChild(prow); stage.appendChild(plaque);
      } else if (selectedPlaqueZone && ZONE_BY_ID[selectedPlaqueZone]) {
        var restoreList = CRAFT_ITEMS.filter(function (cand) { return cand.zone === selectedPlaqueZone && cottage.unlockedIds.indexOf(cand.id) >= 0; });
        if (restoreList.length) {
          var sPlaque = htmlEl(doc, 'div', 'st-plaque'); sPlaque.setAttribute('data-st-storage-plaque', selectedPlaqueZone);
          sPlaque.appendChild(htmlEl(doc, 'h3', 'st-plaque-title', ZONE_BY_ID[selectedPlaqueZone].label + ' Storage'));
          sPlaque.appendChild(htmlEl(doc, 'p', 'st-copy', 'Bring back a stored piece for this spot.'));
          var sRow = htmlEl(doc, 'div', 'st-btn-row');
          restoreList.forEach(function (cand) {
            var rBtn = htmlEl(doc, 'button', 'st-btn st-btn-primary', 'Place ' + cand.name);
            rBtn.type = 'button'; rBtn.setAttribute('data-st-restore-item', cand.id);
            rBtn.addEventListener('click', function () {
              cottage.placed[selectedPlaqueZone] = { itemId: cand.id, zone: selectedPlaqueZone, words: [], title: cand.name, seed: 'storage', day: cottage.day };
              saveCottageState(win, cottage); announce('Placed ' + cand.name + ' back in ' + ZONE_BY_ID[selectedPlaqueZone].label + '.'); render();
            });
            sRow.appendChild(rBtn);
          });
          var sClose = htmlEl(doc, 'button', 'st-btn', 'Close'); sClose.type = 'button'; sClose.addEventListener('click', function () { selectedPlaqueZone = ''; render(); });
          sRow.appendChild(sClose); sPlaque.appendChild(sRow); stage.appendChild(sPlaque);
        }
      }
      if (!pendingItemId) {
        var rName = run.reward.room === 'observatory' ? 'Observatory · ' : (run.reward.room === 'porch' ? 'Front Porch · ' : '');
        stage.appendChild(htmlEl(doc, 'p', 'st-errand-note', "Today's blueprint: " + run.reward.name + ' (' + rName + ZONE_BY_ID[run.reward.zone].label + ') · Route: ' + run.route.join(' → ') + ' · ' + run.words.length + ' items ready.'));
      }
    }

    function placePendingItem(zoneId) {
      if (!pendingItemId || !ITEM_BY_ID[pendingItemId]) return;
      var wasPorch = isPorchUnlocked(cottage), wasObs = isObservatoryUnlocked(cottage), wasFest = countAllPlaced(cottage.placed) >= 10;
      var itemId = pendingItemId, meta = pendingMeta || { words: run.words.slice(0, 24), title: run.title, seed: run.seedRaw, subject: run.subject, firstTryPct: 100 };
      var placedRec = { itemId: itemId, zone: zoneId, words: (meta.words || []).slice(0, 24), title: meta.title || run.title, seed: String(meta.seed || run.seedRaw), day: cottage.day };
      if (meta.subject || run.subject) placedRec.subject = meta.subject || run.subject;
      cottage.placed[zoneId] = placedRec;
      if (cottage.unlockedIds.indexOf(itemId) < 0) cottage.unlockedIds.push(itemId);
      var logEntry = { day: cottage.day, date: new Date().toISOString().slice(0, 10), title: meta.title || run.title, subject: meta.subject || run.subject, firstTryPct: Math.max(0, Math.min(100, Number(meta.firstTryPct) || 0)), itemName: ITEM_BY_ID[itemId].name, seed: String(meta.seed || run.seedRaw), route: run.route.slice(), weatherId: activeWeather().id };
      if (run.visitor && run.visitor.id) logEntry.visitorId = run.visitor.id;
      cottage.log = [logEntry].concat(cottage.log || []).slice(0, MAX_JOURNAL);
      cottage.lastRoute = run.route.slice();
      cottage.day += 1; saveCottageState(win, cottage); maybeChime('place');
      justPlacedZoneId = zoneId;
      var nowPorch = isPorchUnlocked(cottage), nowObs = isObservatoryUnlocked(cottage), nowFest = countAllPlaced(cottage.placed) >= 10;
      if (!wasPorch && nowPorch) unlockCelebration = { id: 'porch', title: 'New Room Unlocked: Front Porch!', copy: 'Your three indoor pieces opened the porch door \u2014 step outside to decorate!', actionLabel: 'Visit Front Porch', targetRoom: 'porch' };
      else if (!wasObs && nowObs) unlockCelebration = { id: 'observatory', title: 'New Room Unlocked: Attic Observatory!', copy: 'Six crafted pieces opened the loft hatch \u2014 climb up to stargaze!', actionLabel: 'Visit Observatory', targetRoom: 'observatory' };
      else if (!wasFest && nowFest) unlockCelebration = { id: 'festival', title: 'Chapter 5: Harbor Festival!', copy: 'Ten handmade pieces make your cottage, porch, and observatory glow for the village!', actionLabel: 'Open Craft Album', openAlbum: true };
      if (unlockCelebration && udl.readAloud) playCueKey('fb_excellent');
      activeRoom = ZONE_BY_ID[zoneId] ? ZONE_BY_ID[zoneId].room : 'cottage';
      pendingItemId = ''; pendingMeta = null; selectedPlaqueZone = zoneId;
      var restoreFromTemp = baseConfig;
      baseConfig = null;
      var srcCfg = restoreFromTemp || currentConfig;
      var nextCfg = Object.assign({}, srcCfg, { seed: String(srcCfg.seed).replace(/-\d+$/, '') + '-' + cottage.day });
      delete nextCfg.route; delete nextCfg.stop1; delete nextCfg.stop2;
      currentConfig = nextCfg;
      run = createStoryRun(Object.assign({}, currentConfig, { unlockedIds: cottage.unlockedIds, previousRoute: cottage.lastRoute }));
      announce('Placed ' + ITEM_BY_ID[itemId].name + ' in ' + ZONE_BY_ID[zoneId].label + '!'); render();
    }

    function finishRun() {
      stopKokoroVoice(win);
      var now = Date.now();
      lastResult = buildTakeHomeResult({ run: run, records: records, startedAt: new Date(runStartMs || now).toISOString(), finishedAt: new Date(now).toISOString(), durationMs: Math.max(0, now - (runStartMs || now)) });
      var firstOk = records.filter(function (r) { return r.firstTry; }).length;
      var missedWords = [], seenMiss = Object.create(null);
      records.forEach(function (r) { if (!r.firstTry && r.word && !seenMiss[r.word] && missedWords.length < 8) { seenMiss[r.word] = true; missedWords.push(r.word); } });
      lastSummary = { firstTryCount: firstOk, totalCount: records.length, missedWords: missedWords, title: run.title, subject: run.subject };
      suspendedTrail = null;
      pendingItemId = run.reward.id;
      pendingMeta = { words: run.words.slice(0, 24), title: run.title, seed: run.seedRaw, subject: run.subject, firstTryPct: records.length ? Math.round((firstOk / records.length) * 100) : 100, summary: lastSummary };
      activeRoom = run.reward.room || 'cottage'; view = 'cottage'; inInterlude = false; pipPose = 'cheering'; satchel = []; satchelSet = Object.create(null); maybeChime('complete');
      pendingFocus = 'place-pending';
      if (typeof options.onRunComplete === 'function') options.onRunComplete(lastResult, run, cottage);
      announce('Errand complete! You earned ' + run.reward.name + '.'); render();
    }

    function advanceTrial() {
      stopKokoroVoice(win);
      trialResponses = []; trialStartMs = Date.now(); feedbackText = ''; bilingualNote = ''; trialHintUsed = false; trialIdx += 1;
      if (trialIdx >= activeQueue.length) {
        if (sceneIdx + 1 >= run.scenes.length) { finishRun(); return; }
        sceneIdx += 1;
        var nextScene = run.scenes[sceneIdx]; activeQueue = nextScene.trials.slice();
        if (nextScene.id === 'lantern' && satchel.length) {
          satchel.slice(0, 2).forEach(function (missed) { activeQueue.push(Object.assign({}, missed, { scene: 'lantern', origScene: missed.origScene || missed.scene, bins: missed.bins || null, firmUp: true, prompt: 'Campfire firm-up: ' + missed.prompt })); });
        }
        trialIdx = 0; pipPose = 'cheering'; inInterlude = true; announce('Finished stop — ready for ' + nextScene.title);
      } else {
        pendingFocus = 'trail-head';
      }
      render();
    }

    function handleAnswer(choiceVal, btnEl) {
      var scene = run.scenes[sceneIdx], trial = activeQueue[trialIdx]; if (!trial) return;
      trialResponses.push(String(choiceVal));
      if (String(choiceVal) !== String(trial.target)) {
        pipPose = 'thinking'; maybeChime('wobble');
        if (btnEl && btnEl.classList) {
          btnEl.classList.remove('st-wobble');
          try { void btnEl.offsetWidth; } catch (_) {}
          btnEl.classList.add('st-wobble');
        }
        if (btnEl && typeof btnEl.setAttribute === 'function') btnEl.setAttribute('data-st-tried', '1');
        if (!trial.firmUp && !satchelSet[trial.word]) { satchelSet[trial.word] = true; satchel.push(Object.assign({}, trial, { origScene: scene.id, bins: Array.isArray(scene.bins) ? scene.bins.slice() : null })); }
        var effScene = trial.origScene || scene.id;
        var effBins = (Array.isArray(trial.bins) && trial.bins.length) ? trial.bins : scene.bins;
        var isPhonicsWord = run.subject === 'phonics' && (effScene === 'brook' || effScene === 'train' || effScene === 'garden');
        var chosenStr = String(choiceVal);
        var contrastInfo;
        if (isPhonicsWord) {
          contrastInfo = findContrastInfo(trial.target, chosenStr);
        } else if (run.subject === 'phonics' && effScene === 'lantern' && trial.masked) {
          contrastInfo = { note: 'Putting "' + chosenStr + '" makes "' + trial.masked.replace('___', chosenStr) + '" \u2014 listen again for the missing sound!', diffIdx: -1 };
        } else if (run.subject === 'phonics' && effScene === 'crates' && Array.isArray(effBins)) {
          var pickedBin = null;
          for (var bi = 0; bi < effBins.length; bi++) if (effBins[bi].id === chosenStr) { pickedBin = effBins[bi]; break; }
          contrastInfo = { note: pickedBin ? ('Look closely at "' + trial.word + '" \u2014 it does not belong in "' + pickedBin.label + '". Check the spelling pattern and try another bin!') : trial.hint, diffIdx: -1 };
        } else if (run.subject === 'math') {
          contrastInfo = { note: buildMathRetryCoach(Object.assign({}, trial, { scene: effScene }), chosenStr), diffIdx: -1 };
        } else if (run.subject === 'vocab' && effScene === 'crates' && Array.isArray(effBins)) {
          var vPickedBin = null;
          for (var vbi = 0; vbi < effBins.length; vbi++) if (effBins[vbi].id === chosenStr) { vPickedBin = effBins[vbi]; break; }
          contrastInfo = { note: vPickedBin ? ('Look closely at "' + trial.word + '" \u2014 it does not fit "' + vPickedBin.label + '". ' + trial.hint) : trial.hint, diffIdx: -1 };
        } else {
          contrastInfo = { note: trial.hint, diffIdx: -1 };
        }
        feedbackText = 'Gentle try again: ' + (contrastInfo.note || trial.hint) + " Tucked into your satchel for a campfire rematch!";
        bilingualNote = 'retry'; announce(feedbackText); renderHud();
        var fbEl = stage.querySelector('.st-feedback'); if (fbEl) fbEl.textContent = feedbackText;
        var boxHost = stage.querySelector('.st-feedback-boxes');
        if (boxHost) {
          boxHost.textContent = '';
          if (isPhonicsWord && /^[a-z'-]+$/i.test(String(choiceVal))) boxHost.appendChild(buildSoundBoxesEl(doc, String(choiceVal), 'retry', contrastInfo.diffIdx, playPhonemeTile, playPhonemeWave));
          else if (run.subject === 'math') appendMathVisual(doc, boxHost, trial.word, 'retry');
          else if (run.subject === 'vocab') boxHost.appendChild(buildVocabScaffoldEl(doc, trial, 'retry'));
        }
        if (udl.readAloud) playCueKey(pickRetryKey());
        var biHost = stage.querySelector('.st-feedback-bi'); if (biHost) { biHost.textContent = ''; appendBilingual(biHost, 'retry'); }
        var pipHost = stage.querySelector('.st-pip-host'); if (pipHost) { pipHost.textContent = ''; pipHost.appendChild(buildCompanionSvg(doc, cottage.companion, 'thinking')); }
        return;
      }
      maybeChime('step');
      if (trial.firmUp) { satchel = satchel.filter(function (s) { return s.word !== trial.word; }); delete satchelSet[trial.word]; }
      records.push({ activity: trial.activity, word: trial.word, target: trial.target, responses: trialResponses.slice(), attempts: trialResponses.length, firstTry: trialResponses.length === 1, correct: true, firmUp: !!trial.firmUp, hintUsed: trialHintUsed, ms: Math.max(0, Date.now() - trialStartMs) });
      pipPose = 'cheering'; feedbackText = 'Nice work! ' + (trial.firmUp ? 'Firm-up complete!' : 'Moving along the trail.'); announce(feedbackText);
      stage.textContent = '';
      stage.appendChild(buildTrailMapRibbon(doc, run.route, sceneIdx));
      stage.appendChild(buildSceneBackdropSvg(doc, scene.id, activeWeather(), { solved: trialIdx + 1, total: activeQueue.length, justSolved: true }, cottage.companion));
      var rewardBox = htmlEl(doc, 'div', 'st-reward-box'); rewardBox.setAttribute('data-st-post-decode', '1');
      rewardBox.appendChild(buildCompanionSvg(doc, cottage.companion, 'cheering'));
      var rewardText = htmlEl(doc, 'div', 'st-speech');
      var rewardHead = htmlEl(doc, 'div', 'st-reward-head');
      rewardHead.appendChild(htmlEl(doc, 'h2', 'st-title', trial.word));
      if (trial.pictureAfter && safeImageUri(trial.pictureAfter)) { var img = doc.createElement('img'); img.className = 'st-post-pic'; img.src = safeImageUri(trial.pictureAfter); img.alt = trial.word; rewardHead.appendChild(img); }
      else rewardHead.appendChild(buildCharmSvg(doc, trial.charm, 34));
      if (run.subject === 'phonics' && /^[a-z'-]+$/i.test(String(trial.word))) {
        var patLabel = detectPhonicsPattern(trial.word);
        if (patLabel) {
          var patEl = htmlEl(doc, 'span', 'st-pattern-pill', 'Pattern: ' + patLabel);
          patEl.setAttribute('data-st-pattern-pill', patLabel);
          rewardHead.appendChild(patEl);
        }
      }
      rewardText.appendChild(rewardHead);
      rewardText.appendChild(htmlEl(doc, 'p', 'st-copy', feedbackText));
      if (run.subject === 'phonics' && WORD_CLUES[String(trial.word || '').toLowerCase()]) {
        var mLine = htmlEl(doc, 'p', 'st-word-meaning', 'Meaning: ' + WORD_CLUES[String(trial.word || '').toLowerCase()]);
        mLine.setAttribute('data-st-word-meaning', '1');
        rewardText.appendChild(mLine);
      }
      if (run.subject === 'phonics' && /^[a-z'-]+$/i.test(String(trial.word))) {
        var syls = getWordSyllables(trial.word);
        if (syls && syls.length >= 2) {
          var sWrap = htmlEl(doc, 'div', 'st-syl-scoops');
          sWrap.setAttribute('data-st-syllable-scoops', '1');
          sWrap.appendChild(htmlEl(doc, 'span', 'st-sound-caption', 'Syllables:'));
          syls.forEach(function (part, si) {
            if (si > 0) sWrap.appendChild(htmlEl(doc, 'span', 'st-map-sep', '\u00b7'));
            var sBtn = htmlEl(doc, 'button', 'st-syl-scoop st-syl-scoop-btn', part);
            sBtn.type = 'button';
            sBtn.setAttribute('data-st-syl-btn', part);
            sBtn.setAttribute('aria-label', 'Blend syllable ' + part);
            sBtn.addEventListener('click', function () { playPhonemeSeq(part, sBtn); });
            sWrap.appendChild(sBtn);
          });
          rewardText.appendChild(sWrap);
        }
        rewardText.appendChild(buildSoundBoxesEl(doc, trial.word, 'solved', -1, playPhonemeTile, playPhonemeWave));
      }
      else if (run.subject === 'math') {
        var stratTip = buildMathStrategyTip(trial.word, 'solved');
        if (stratTip) {
          var stEl = htmlEl(doc, 'p', 'st-strategy-tip', 'Strategy check: ' + stratTip);
          stEl.setAttribute('data-st-strategy-tip', '1');
          rewardText.appendChild(stEl);
        }
        appendMathVisual(doc, rewardText, trial.word, 'solved');
      }
      else if (run.subject === 'vocab') rewardText.appendChild(buildVocabScaffoldEl(doc, trial, 'solved'));
      appendBilingual(rewardText, 'praise');
      var rewardActions = htmlEl(doc, 'div', 'st-btn-row st-reward-actions');
      if (run.subject === 'phonics' || run.subject === 'vocab') {
        var readSolved = htmlEl(doc, 'button', 'st-audio-btn', 'Hear word');
        readSolved.type = 'button'; readSolved.setAttribute('data-st-audio', '1');
        readSolved.addEventListener('click', function () { playWordAudio(trial.word, trial.audioUri, readSolved); });
        rewardActions.appendChild(readSolved);
      }
      if (run.subject === 'phonics' && hasWordSentence(trial.word)) {
        var sentSolved = htmlEl(doc, 'button', 'st-audio-btn', 'Hear sentence');
        sentSolved.type = 'button'; sentSolved.setAttribute('data-st-word-sent', '1');
        sentSolved.addEventListener('click', function () { playWordSentence(trial.word, sentSolved); });
        rewardActions.appendChild(sentSolved);
      }
      if (run.subject === 'vocab' && VOCAB_AUDIO_WORDS[String(trial.word || '').toLowerCase()]) {
        var defSolved = htmlEl(doc, 'button', 'st-audio-btn', 'Hear meaning');
        defSolved.type = 'button'; defSolved.setAttribute('data-st-vocab-def', '1');
        defSolved.addEventListener('click', function () { playVocabClip('def', trial.word, defSolved); });
        rewardActions.appendChild(defSolved);
        var exSolved = htmlEl(doc, 'button', 'st-audio-btn', 'Hear example');
        exSolved.type = 'button'; exSolved.setAttribute('data-st-vocab-ex', '1');
        exSolved.addEventListener('click', function () { playVocabClip('ex', trial.word, exSolved); });
        rewardActions.appendChild(exSolved);
      }
      if (run.subject === 'vocab' && MORPH_AUDIO_WORDS[String(trial.word || '').toLowerCase()]) {
        var morphSolved = htmlEl(doc, 'button', 'st-audio-btn', 'Hear word parts');
        morphSolved.type = 'button'; morphSolved.setAttribute('data-st-morph-ex', '1');
        morphSolved.addEventListener('click', function () { playMorphExplain(trial.word, morphSolved); });
        rewardActions.appendChild(morphSolved);
      }
      if (udl.readAloud) {
        withVoiceBank(function () {
          var seq = [];
          var pUri = lookupKokoroCue(win, pickPraiseKey());
          if (pUri) seq.push(pUri);
          if (run.subject === 'phonics' || run.subject === 'vocab') {
            var wUri = safeAudioUri(trial.audioUri) || lookupKokoroWord(win, trial.word);
            if (wUri) seq.push(wUri);
          }
          if (seq.length) playKokoroSequence(win, seq, 140);
        });
      }
      var nextBtn = htmlEl(doc, 'button', 'st-btn st-btn-primary', (trialIdx + 1 >= activeQueue.length && sceneIdx + 1 >= run.scenes.length) ? 'Return to Cottage' : 'Continue');
      nextBtn.type = 'button'; nextBtn.setAttribute('data-st-action', 'next-trial'); nextBtn.addEventListener('click', advanceTrial);
      rewardActions.appendChild(nextBtn); rewardText.appendChild(rewardActions); rewardBox.appendChild(rewardText); stage.appendChild(rewardBox);
      if (typeof nextBtn.focus === 'function') nextBtn.focus();
    }

    function renderTrail() {
      var scene = run.scenes[sceneIdx], trial = activeQueue[trialIdx]; if (!scene || !trial) { finishRun(); return; }
      stage.textContent = '';
      stage.appendChild(buildTrailMapRibbon(doc, run.route, sceneIdx));
      var prevScene = sceneIdx > 0 ? run.scenes[sceneIdx - 1] : null;
      if (inInterlude) {
        stage.appendChild(buildSceneBackdropSvg(doc, scene.id, activeWeather(), { solved: 0, total: activeQueue.length }, cottage.companion));
        var card = htmlEl(doc, 'div', 'st-interlude'); card.setAttribute('data-st-interlude', '1');
        card.appendChild(buildCompanionSvg(doc, cottage.companion, 'cheering'));
        var body = htmlEl(doc, 'div', 'st-speech');
        if (prevScene) {
          var clearedPill = htmlEl(doc, 'span', 'st-badge-chip st-badge-chip-earned', 'Cleared Stop ' + sceneIdx + ': ' + prevScene.title);
          clearedPill.setAttribute('data-st-cleared-stop', String(sceneIdx));
          body.appendChild(clearedPill);
        }
        body.appendChild(htmlEl(doc, 'h2', 'st-title', 'Next Stop: ' + scene.title));
        if (run.visitor) {
          var ivRow = htmlEl(doc, 'div', 'st-visitor-row');
          ivRow.appendChild(buildVisitorSvg(doc, run.visitor.id));
          ivRow.appendChild(htmlEl(doc, 'p', 'st-copy', run.visitor.name + ' ' + (SCENE_STORY_BEATS[scene.id] || '')));
          body.appendChild(ivRow);
        } else {
          body.appendChild(htmlEl(doc, 'p', 'st-copy', scene.subtitle));
        }
        body.appendChild(htmlEl(doc, 'p', 'st-story-beat', satchel.length ? (satchel.length + ' item(s) tucked safely in your satchel for a campfire rematch.') : 'Your satchel is clear — onward down the trail!'));
        var goStop = htmlEl(doc, 'button', 'st-btn st-btn-primary', 'Walk to ' + scene.title);
        goStop.type = 'button'; goStop.setAttribute('data-st-action', 'enter-stop');
        goStop.addEventListener('click', function () { stopKokoroVoice(win); inInterlude = false; pipPose = 'curious'; trialStartMs = Date.now(); pendingFocus = 'trail-head'; announce('Arrived at ' + scene.title); render(); });
        body.appendChild(goStop); card.appendChild(body); stage.appendChild(card);
        if (typeof goStop.focus === 'function') goStop.focus();
        return;
      }
      var progress = htmlEl(doc, 'div', 'st-scene-head');
      var sceneHeading = htmlEl(doc, 'h2', 'st-title', scene.title + ' (' + (trialIdx + 1) + ' of ' + activeQueue.length + ')');
      sceneHeading.setAttribute('tabindex', '-1');
      progress.appendChild(sceneHeading);
      var totalItemsAll = 0, doneItemsAll = 0;
      run.scenes.forEach(function (sc, idx) {
        var len = idx === sceneIdx ? activeQueue.length : (Array.isArray(sc.trials) ? sc.trials.length : 0);
        totalItemsAll += len;
        if (idx < sceneIdx) doneItemsAll += len;
        else if (idx === sceneIdx) doneItemsAll += trialIdx;
      });
      var trailProgWrap = htmlEl(doc, 'div', 'st-progress-wrap st-trail-progress');
      trailProgWrap.setAttribute('data-st-trail-progress', (doneItemsAll + 1) + '/' + Math.max(1, totalItemsAll));
      var trailBar = htmlEl(doc, 'progress', 'st-progress-bar');
      trailBar.max = Math.max(1, totalItemsAll);
      trailBar.value = doneItemsAll;
      trailBar.setAttribute('aria-label', 'Overall errand progress: ' + doneItemsAll + ' of ' + totalItemsAll + ' items solved');
      trailProgWrap.appendChild(trailBar);
      trailProgWrap.appendChild(htmlEl(doc, 'span', 'st-progress-label', 'Stop ' + (sceneIdx + 1) + ' of ' + run.scenes.length + ' \u00b7 ' + doneItemsAll + ' / ' + totalItemsAll + ' solved'));
      progress.appendChild(trailProgWrap);
      progress.appendChild(htmlEl(doc, 'p', 'st-copy', scene.subtitle));
      if (run.visitor && SCENE_STORY_BEATS[scene.id]) progress.appendChild(htmlEl(doc, 'p', 'st-story-beat', run.visitor.name + ' ' + SCENE_STORY_BEATS[scene.id]));
      stage.appendChild(progress);
      stage.appendChild(buildSceneBackdropSvg(doc, scene.id, activeWeather(), { solved: trialIdx, total: activeQueue.length }, cottage.companion));
      var dialog = htmlEl(doc, 'div', 'st-dialog');
      var pipHost = htmlEl(doc, 'div', 'st-pip-host'); pipHost.appendChild(buildCompanionSvg(doc, cottage.companion, pipPose)); dialog.appendChild(pipHost);
      var bubble = htmlEl(doc, 'div', 'st-speech');
      var effScene = trial.origScene || scene.id;
      var effBins = (Array.isArray(trial.bins) && trial.bins.length) ? trial.bins : scene.bins;
      var trainBoxRef = null;
      if (run.subject === 'phonics' && effScene === 'train' && /^[a-z'-]+$/i.test(String(trial.word))) {
        trainBoxRef = buildSoundBoxesEl(doc, trial.word, 'train', -1, playPhonemeTile, playPhonemeWave);
        bubble.appendChild(trainBoxRef);
      } else if (run.subject === 'phonics' && (effScene === 'brook' || effScene === 'garden') && trial.clueWord && trial.swapFrom && trial.swapTo) {
        var swapEl = buildSwapClueEl(doc, trial, playPhonemeTile);
        if (swapEl) bubble.appendChild(swapEl);
      } else if (trial.masked) bubble.appendChild(htmlEl(doc, 'div', 'st-masked-word', trial.masked));
      else if (effScene === 'crates') bubble.appendChild(htmlEl(doc, 'div', 'st-crate-card', trial.word));
      bubble.appendChild(htmlEl(doc, 'p', 'st-prompt', trial.prompt));
      if (trial.audioUri && safeAudioUri(trial.audioUri)) {
        var audBtn = htmlEl(doc, 'button', 'st-audio-btn', 'Hear word'); audBtn.type = 'button'; audBtn.title = 'Shortcut: H'; audBtn.setAttribute('data-st-audio', '1');
        audBtn.addEventListener('click', function () { playWordAudio(trial.word, trial.audioUri, audBtn); });
        bubble.appendChild(audBtn);
      } else if (run.subject === 'phonics' && (effScene === 'brook' || effScene === 'garden') && trial.clueWord) {
        var clueBtn = htmlEl(doc, 'button', 'st-audio-btn', 'Hear clue ("' + trial.clueWord + '")'); clueBtn.type = 'button'; clueBtn.title = 'Shortcut: H'; clueBtn.setAttribute('data-st-read-clue', '1');
        clueBtn.addEventListener('click', function () { playWordAudio(trial.clueWord, '', clueBtn); });
        bubble.appendChild(clueBtn);
      } else if (run.subject === 'phonics' && (effScene === 'brook' || effScene === 'garden') && trial.soundBlendFallback) {
        var fbBlendBtn = htmlEl(doc, 'button', 'st-audio-btn', 'Hear each sound'); fbBlendBtn.type = 'button'; fbBlendBtn.title = 'Shortcut: H'; fbBlendBtn.setAttribute('data-st-read-clue', '1');
        fbBlendBtn.addEventListener('click', function () { playPhonemeSeq(trial.word, fbBlendBtn); });
        bubble.appendChild(fbBlendBtn);
      } else if (run.subject === 'phonics' && effScene === 'train' && !trainBoxRef) {
        var blendBtn = htmlEl(doc, 'button', 'st-audio-btn', 'Hear each sound'); blendBtn.type = 'button'; blendBtn.title = 'Shortcut: H'; blendBtn.setAttribute('data-st-read-clue', '1');
        blendBtn.addEventListener('click', function () {
          var tBtns = trainBoxRef ? Array.prototype.slice.call(trainBoxRef.querySelectorAll('[data-st-phoneme-tile]')) : null;
          playPhonemeWave(trial.word, tBtns, blendBtn);
        });
        bubble.appendChild(blendBtn);
      } else if ((run.subject === 'phonics' && effScene === 'crates') || (run.subject === 'vocab' && effScene !== 'lantern' && effScene !== 'train')) {
        var wordBtn = htmlEl(doc, 'button', 'st-audio-btn', 'Hear word'); wordBtn.type = 'button'; wordBtn.title = 'Shortcut: H'; wordBtn.setAttribute('data-st-audio', '1');
        wordBtn.addEventListener('click', function () { playWordAudio(trial.word, '', wordBtn); });
        bubble.appendChild(wordBtn);
      } else if (run.subject === 'phonics' && effScene === 'lantern') {
        var spWordBtn = htmlEl(doc, 'button', 'st-audio-btn', 'Hear word'); spWordBtn.type = 'button'; spWordBtn.title = 'Shortcut: H'; spWordBtn.setAttribute('data-st-audio', '1');
        spWordBtn.addEventListener('click', function () { playWordAudio(trial.word, '', spWordBtn); });
        bubble.appendChild(spWordBtn);
        if (hasWordSentence(trial.word)) {
          var spSentBtn = htmlEl(doc, 'button', 'st-audio-btn', 'Hear sentence'); spSentBtn.type = 'button'; spSentBtn.setAttribute('data-st-word-sent', '1');
          spSentBtn.addEventListener('click', function () { playWordSentence(trial.word, spSentBtn); });
          bubble.appendChild(spSentBtn);
        }
        var spDirBtn = htmlEl(doc, 'button', 'st-audio-btn', 'Hear direction'); spDirBtn.type = 'button'; spDirBtn.setAttribute('data-st-read-clue', '1');
        spDirBtn.addEventListener('click', function () { playCueKey('di_spelling_listen', spDirBtn); announce('Played direction'); });
        bubble.appendChild(spDirBtn);
      } else if (run.subject === 'vocab' && effScene === 'train' && VOCAB_AUDIO_WORDS[String(trial.word || '').toLowerCase()]) {
        var defBtn = htmlEl(doc, 'button', 'st-audio-btn', 'Hear meaning'); defBtn.type = 'button'; defBtn.title = 'Shortcut: H'; defBtn.setAttribute('data-st-vocab-def', '1');
        defBtn.addEventListener('click', function () { playVocabClip('def', trial.word, defBtn); });
        bubble.appendChild(defBtn);
      } else if (effScene === 'lantern' || (run.subject === 'vocab' && effScene === 'train')) {
        var dirKey = run.subject === 'math' ? 'di_math_model' : (run.subject === 'vocab' ? 'di_vocab_context' : 'di_spelling_listen');
        var dirBtn = htmlEl(doc, 'button', 'st-audio-btn', 'Hear direction'); dirBtn.type = 'button'; dirBtn.title = 'Shortcut: H'; dirBtn.setAttribute('data-st-read-clue', '1');
        dirBtn.addEventListener('click', function () { playCueKey(dirKey, dirBtn); announce('Played direction'); });
        bubble.appendChild(dirBtn);
      }
      if (trial.firmUp) bubble.appendChild(htmlEl(doc, 'span', 'st-badge', 'Satchel firm-up'));
      dialog.appendChild(bubble); stage.appendChild(dialog);
      var labelsByBin = Object.create(null); if (effBins) effBins.forEach(function (b) { labelsByBin[b.id] = b.label; });
      var wideChoices = trial.choices.some(function (c) { return String(labelsByBin[c] || c).length > 26; });
      var grid = htmlEl(doc, 'div', 'st-choices st-choices-' + scene.id + ' st-choices-' + trial.choices.length + (wideChoices ? ' st-choices-wide' : ''));
      trial.choices.forEach(function (choice, idx) {
        var btn = htmlEl(doc, 'button', 'st-choice st-choice-' + scene.id);
        btn.type = 'button'; btn.setAttribute('data-st-choice', String(choice)); btn.setAttribute('data-st-key', String(idx + 1));
        if (trialResponses.indexOf(String(choice)) >= 0 && String(choice) !== String(trial.target)) btn.setAttribute('data-st-tried', '1');
        var kSpan = htmlEl(doc, 'span', 'st-choice-key', String(idx + 1)); kSpan.setAttribute('aria-hidden', 'true');
        btn.appendChild(kSpan);
        btn.appendChild(htmlEl(doc, 'span', 'st-choice-label', labelsByBin[choice] || String(choice)));
        btn.addEventListener('click', function () { handleAnswer(choice, btn); }); grid.appendChild(btn);
      });
      stage.appendChild(grid);
      var fb = htmlEl(doc, 'p', 'st-feedback', feedbackText); fb.setAttribute('role', 'status'); stage.appendChild(fb);
      stage.appendChild(htmlEl(doc, 'div', 'st-feedback-boxes'));
      var fbBi = htmlEl(doc, 'div', 'st-feedback-bi'); if (bilingualNote) appendBilingual(fbBi, bilingualNote); stage.appendChild(fbBi);
      var backRow = htmlEl(doc, 'div', 'st-btn-row st-back-row');
      var hintBtn = htmlEl(doc, 'button', 'st-btn', trialHintUsed ? 'Hint shown' : 'Need a hint?');
      hintBtn.type = 'button'; hintBtn.setAttribute('data-st-action', 'show-hint');
      hintBtn.disabled = !!trialHintUsed;
      hintBtn.addEventListener('click', function () {
        trialHintUsed = true;
        hintBtn.disabled = true;
        hintBtn.textContent = 'Hint shown';
        var msg = 'Hint: ' + (trial.hint || 'Read each clue carefully and compare the choices.');
        feedbackText = msg;
        announce(msg);
        if (udl.readAloud) playCueKey('fb_listen_again', hintBtn);
        var fbNow = stage.querySelector('.st-feedback');
        if (fbNow) { fbNow.textContent = msg; fbNow.setAttribute('data-st-hint-shown', '1'); }
        var bh = stage.querySelector('.st-feedback-boxes');
        if (bh) {
          bh.textContent = '';
          if (run.subject === 'math') appendMathVisual(doc, bh, trial.word, 'retry');
          else if (run.subject === 'vocab') bh.appendChild(buildVocabScaffoldEl(doc, trial, 'retry'));
          else if (run.subject === 'phonics' && /^[a-z'-]+$/i.test(String(trial.word))) {
            var blankEl = buildBlankSoundBoxesEl(doc, trial.word);
            if (blankEl) bh.appendChild(blankEl);
          }
        }
      });
      var homeBtn = htmlEl(doc, 'button', 'st-btn', 'Back to Cottage'); homeBtn.type = 'button'; homeBtn.addEventListener('click', function () {
        stopKokoroVoice(win);
        suspendedTrail = { run: run, sceneIdx: sceneIdx, trialIdx: trialIdx, activeQueue: activeQueue, satchel: satchel, satchelSet: satchelSet, records: records, trialResponses: trialResponses, trialHintUsed: trialHintUsed, inInterlude: inInterlude, pipPose: pipPose, feedbackText: feedbackText, bilingualNote: bilingualNote, runStartMs: runStartMs };
        view = 'cottage'; announce('Paused errand — progress saved until you resume.'); render();
      });
      backRow.appendChild(hintBtn); backRow.appendChild(homeBtn); stage.appendChild(backRow);
    }

    function render() {
      applyUdlAttrs(); renderHud();
      if (view === 'trail') renderTrail(); else renderCottage();
      if (pendingFocus) {
        var pf = pendingFocus; pendingFocus = '';
        var fEl = pf === 'trail-head'
          ? stage.querySelector('.st-scene-head h2')
          : (pf === 'place-pending' ? stage.querySelector('[data-st-action="place-pending"]')
            : (pf === 'journal' ? stage.querySelector('[data-st-action="toggle-journal"]')
              : (pf === 'album' ? stage.querySelector('[data-st-action="toggle-album"]')
                : (pf.indexOf('zone:') === 0 ? stage.querySelector('[data-st-zone="' + pf.slice(5) + '"]') : null))));
        if (fEl && typeof fEl.focus === 'function') { try { fEl.focus(); } catch (_) {} }
      }
    }
    rootEl.addEventListener('keydown', function (ev) {
      if (view === 'cottage' && ev.key === 'Escape' && (showJournal || showAlbum || selectedPlaqueZone)) {
        ev.preventDefault();
        var backTarget = showJournal ? 'journal' : (showAlbum ? 'album' : ('zone:' + selectedPlaqueZone));
        showJournal = false; showAlbum = false; selectedPlaqueZone = ''; showPostcardPreview = false;
        pendingFocus = backTarget || lastDrawerTrigger || '';
        render();
        return;
      }
      if (view !== 'trail') return;
      var tag = ev.target && ev.target.tagName ? String(ev.target.tagName).toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (/^[1-4]$/.test(ev.key)) {
        var btn = stage.querySelector('[data-st-key="' + ev.key + '"]');
        if (btn) { ev.preventDefault(); btn.click(); }
      } else if (!ev.ctrlKey && !ev.metaKey && !ev.altKey && (ev.key === 'h' || ev.key === 'H')) {
        var aBtn = stage.querySelector('[data-st-audio="1"], [data-st-vocab-def="1"], [data-st-read-clue="1"], [data-st-blend-seq="1"]');
        if (aBtn) { ev.preventDefault(); aBtn.click(); }
      } else if (!ev.ctrlKey && !ev.metaKey && !ev.altKey && (ev.key === 'b' || ev.key === 'B')) {
        var bBtn = stage.querySelector('[data-st-blend-seq="1"]');
        if (bBtn) { ev.preventDefault(); bBtn.click(); }
      } else if (!ev.ctrlKey && !ev.metaKey && !ev.altKey && (ev.key === 'n' || ev.key === 'N')) {
        var nBtn = stage.querySelector('[data-st-action="next-trial"], [data-st-action="enter-stop"]');
        if (nBtn) { ev.preventDefault(); nBtn.click(); }
      }
    });
    render();

    return {
      updateConfig: function (nextCfg) { baseConfig = null; suspendedTrail = null; currentConfig = Object.assign({}, currentConfig, nextCfg || {}); run = createStoryRun(Object.assign({}, currentConfig, { unlockedIds: cottage.unlockedIds, previousRoute: cottage.lastRoute })); view = 'cottage'; inInterlude = false; pendingItemId = ''; pendingMeta = null; feedbackText = ''; bilingualNote = ''; companionQuipText = ''; unlockCelebration = null; justPlacedZoneId = ''; visitorTipVisible = false; clockNoteText = ''; hotspotNoteId = ''; showPostcardPreview = false; render(); return run; },
      startTrail: startTrail,
      importResultJson: function (rawText) {
        var res = importPacketResultToCottage(rawText, cottage); if (!res.ok) return res;
        pendingItemId = res.item.id; pendingMeta = { words: res.words, title: res.title, seed: res.seed, subject: res.subject, firstTryPct: 100 };
        activeRoom = res.item.room || 'cottage'; view = 'cottage'; inInterlude = false; selectedPlaqueZone = ''; pipPose = 'cheering'; maybeChime('complete');
        announce('Imported ' + res.title + '! Earned ' + res.item.name + '.'); render(); return res;
      },
      exportBackupJson: function () { return JSON.stringify(exportCottageBackup(cottage), null, 2); },
      importBackupJson: function (rawText) {
        var res = importCottageBackup(rawText); if (!res.ok) return res;
        baseConfig = null; suspendedTrail = null; cottage = res.cottage; saveCottageState(win, cottage);
        activeRoom = 'cottage'; inInterlude = false; pendingItemId = ''; pendingMeta = null; selectedPlaqueZone = ''; showJournal = false; showAlbum = false; companionQuipText = ''; unlockCelebration = null; justPlacedZoneId = ''; visitorTipVisible = false; clockNoteText = ''; hotspotNoteId = ''; showPostcardPreview = false;
        run = createStoryRun(Object.assign({}, currentConfig, { unlockedIds: cottage.unlockedIds, previousRoute: cottage.lastRoute }));
        announce('Restored cottage backup (Day ' + cottage.day + ').'); render(); return res;
      },
      getCottageState: function () { return loadCottageState(win); },
      getCurrentRun: function () { return run; },
      getLastResult: function () { return lastResult; },
      getPostcardHtml: function () { return buildCottagePostcardHtml(cottage, run, doc); },
      getWorksheetHtml: function () { return buildTrailWorksheetHtml(run, cottage, doc); },
      resetCottage: function () { stopKokoroVoice(win); baseConfig = null; suspendedTrail = null; cottage = normalizeCottageObj(null); saveCottageState(win, cottage); activeRoom = 'cottage'; inInterlude = false; pendingItemId = ''; pendingMeta = null; selectedPlaqueZone = ''; showJournal = false; showAlbum = false; companionQuipText = ''; unlockCelebration = null; justPlacedZoneId = ''; visitorTipVisible = false; clockNoteText = ''; hotspotNoteId = ''; showPostcardPreview = false; lastSummary = null; run = createStoryRun(Object.assign({}, currentConfig, { unlockedIds: [] })); render(); }
    };
  }

  var api = {
    STORE_KEY: STORE_KEY, SCENE_ARCHETYPES: SCENE_ARCHETYPES, COMPANIONS: COMPANIONS, WALL_PALETTES: WALL_PALETTES,
    HOME_ENCOURAGEMENT: HOME_ENCOURAGEMENT, WEATHER_MOODS: WEATHER_MOODS, VILLAGE_VISITORS: VILLAGE_VISITORS,
    COTTAGE_CHAPTERS: COTTAGE_CHAPTERS, getCottageChapter: getCottageChapter,
    STORY_BADGES: STORY_BADGES, getEarnedStoryBadges: getEarnedStoryBadges, buildErrandStoryRecap: buildErrandStoryRecap,
    COTTAGE_ZONES: COTTAGE_ZONES, PORCH_ZONES: PORCH_ZONES, OBSERVATORY_ZONES: OBSERVATORY_ZONES, CRAFT_ITEMS: CRAFT_ITEMS,
    DEFAULT_PHONICS_WORDS: DEFAULT_PHONICS_WORDS, DEFAULT_MATH_FACTS: DEFAULT_MATH_FACTS, DEFAULT_VOCAB_ENTRIES: DEFAULT_VOCAB_ENTRIES, ACADEMIC_VOCAB_ENTRIES: ACADEMIC_VOCAB_ENTRIES, MORPH_VOCAB_ENTRIES: MORPH_VOCAB_ENTRIES,
    hashSeed: hashSeed, mulberry32: mulberry32, playChime: playChime, speakOfflineText: speakOfflineText,
    ensureKokoroVoices: ensureKokoroVoices, stopKokoroVoice: stopKokoroVoice, playRecordedAudioUri: playRecordedAudioUri, playKokoroSequence: playKokoroSequence,
    lookupKokoroWord: lookupKokoroWord, lookupKokoroPhonemes: lookupKokoroPhonemes, lookupKokoroPhonemeSteps: lookupKokoroPhonemeSteps, resolvePhonemeClips: resolvePhonemeClips, lookupKokoroCue: lookupKokoroCue, lookupVocabDef: lookupVocabDef, lookupVocabExample: lookupVocabExample, lookupWordSentence: lookupWordSentence, lookupMorphExplain: lookupMorphExplain,
    buildPhonicsClueInfo: buildPhonicsClueInfo, detectPhonicsPattern: detectPhonicsPattern, buildMathStrategyTip: buildMathStrategyTip, buildMathRetryCoach: buildMathRetryCoach, getWordSyllables: getWordSyllables, parseMathFact: parseMathFact, inspectRunScaffolds: inspectRunScaffolds, createStoryRun: createStoryRun,
    buildCharmSvg: buildCharmSvg, buildCompanionSvg: buildCompanionSvg, buildPipSvg: buildPipSvg, buildVisitorSvg: buildVisitorSvg, buildMathVisualSvg: buildMathVisualSvg,
    buildCottageSvg: buildCottageSvg, buildPorchSvg: buildPorchSvg, buildObservatorySvg: buildObservatorySvg, buildSceneBackdropSvg: buildSceneBackdropSvg,
    loadCottageState: loadCottageState, saveCottageState: saveCottageState, collectCottageWords: collectCottageWords,
    exportCottageBackup: exportCottageBackup, importCottageBackup: importCottageBackup, importPacketResultToCottage: importPacketResultToCottage,
    buildTakeHomeResult: buildTakeHomeResult, buildCottagePostcardHtml: buildCottagePostcardHtml, buildTrailWorksheetHtml: buildTrailWorksheetHtml, buildStandaloneStoryTrailHtml: buildStandaloneStoryTrailHtml,
    mountStoryTrail: mountStoryTrail
  };
  if (root) root.AlloPacketStoryTrail = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
}

storyTrailModule(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
