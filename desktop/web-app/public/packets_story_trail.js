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
  var VOCAB_BY_WORD = Object.create(null);
  DEFAULT_VOCAB_ENTRIES.forEach(function (e) { VOCAB_BY_WORD[e.word] = e; });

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
    trap: 'a clever wooden snap cage for field mice'
  };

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
    { id: 'post', label: 'Fence Peak', room: 'porch', x: 280, y: 86, w: 92, h: 72 }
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
    { id: 'animal', words: ['cat', 'dog', 'pig', 'hen', 'fox', 'bug', 'frog', 'fish', 'duck', 'bird', 'crab', 'bat', 'ram', 'cub', 'predator', 'rabbit'] },
    { id: 'nature', words: ['sun', 'tree', 'leaf', 'rain', 'wind', 'hill', 'lake', 'pond', 'star', 'moon', 'rock', 'mud', 'moss', 'sand', 'habitat', 'weather', 'evaporate', 'river', 'garden', 'sunset'] },
    { id: 'food', words: ['cup', 'mug', 'jam', 'pie', 'bun', 'nut', 'ham', 'fig', 'egg', 'oat', 'corn', 'milk', 'cake', 'plum', 'liquid', 'picnic'] },
    { id: 'travel', words: ['ship', 'boat', 'bus', 'van', 'map', 'path', 'road', 'cart', 'dock', 'sail', 'flag', 'tent', 'lamp', 'bell', 'gravity', 'lantern', 'cabin'] },
    { id: 'home', words: ['bed', 'hat', 'box', 'bag', 'pen', 'pin', 'pot', 'pan', 'rug', 'mat', 'cap', 'tag', 'top', 'shop', 'hut', 'shed', 'magnet', 'solid', 'basket'] }
  ];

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
  function safeJsonParse(raw) {
    if (typeof raw !== 'string') return null;
    try { return JSON.parse(raw, function (k, v) { return PROTO_BLOCK[k] ? undefined : v; }); } catch (_) { return null; }
  }
  function safeImageUri(uri) { return (typeof uri === 'string' && /^data:image\/(?:png|jpe?g|webp|gif|svg\+xml);base64,[A-Za-z0-9+/=]+$/i.test(uri.trim())) ? uri.trim() : ''; }
  function safeAudioUri(uri) { return (typeof uri === 'string' && /^data:audio\/(?:wav|x-wav|wave|mpeg|mp3|ogg|webm);base64,[A-Za-z0-9+/=]+$/i.test(uri.trim())) ? uri.trim() : ''; }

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

  function speakOfflineText(win, text) {
    try {
      var synth = win && win.speechSynthesis;
      var Utt = win && win.SpeechSynthesisUtterance;
      var clean = cleanStr(text, 220);
      if (!clean || !synth || typeof synth.speak !== 'function' || typeof Utt !== 'function') return false;
      if (typeof synth.cancel === 'function') synth.cancel();
      var u = new Utt(clean);
      u.rate = 0.92;
      synth.speak(u);
      return true;
    } catch (_) { return false; }
  }

  function buildMathVisualSvg(doc, exprText, mode) {
    var fact = parseMathFact(exprText);
    if (!fact || !doc) return null;
    var a = fact.a, b = fact.b, op = fact.op;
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
    function drawTenFrame(x0, y0, count, color, startIdx, crossStart) {
      for (var i = 0; i < 10; i++) {
        var col = i % 5, row = Math.floor(i / 5);
        var cx = x0 + col * 22, cy = y0 + row * 22;
        svg.appendChild(svgEl(doc, 'rect', { x: cx, y: cy, width: 20, height: 20, rx: 2, fill: '#F8F1DF', stroke: '#8A7C66', 'stroke-width': 1 }));
        if (i < count) {
          var crossed = typeof crossStart === 'number' && (startIdx + i) >= crossStart;
          svg.appendChild(svgEl(doc, 'circle', { cx: cx + 10, cy: cy + 10, r: 7, fill: color, opacity: crossed ? 0.35 : 1 }));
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
          svg.appendChild(svgEl(doc, 'circle', { cx: offX + col * stepX, cy: offY + row * stepY, r: r, fill: row % 2 ? '#D49642' : '#3F6E54' }));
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
            svg.appendChild(svgEl(doc, 'circle', { cx: tx + (trayW / (cols + 1)) * (dc + 1), cy: 34 + (42 / (rows + 1)) * (dr + 1), r: Math.min(4.5, trayW / 6), fill: '#3F6E54' }));
          }
        } else {
          svg.appendChild(svgEl(doc, 'text', { x: tx + trayW / 2, y: 59, 'text-anchor': 'middle', 'font-size': 11, fill: '#5A4636', 'font-weight': 700 }, String(t + 1)));
        }
      }
    }
    return svg;
  }

  function appendMathVisual(doc, parent, exprText, mode) {
    var svg = buildMathVisualSvg(doc, exprText, mode);
    if (!svg) return;
    var wrap = htmlEl(doc, 'div', 'st-math-visual-wrap');
    wrap.appendChild(htmlEl(doc, 'span', 'st-sound-caption', mode === 'solved' ? 'Visual check:' : 'Picture the numbers:'));
    wrap.appendChild(svg);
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
        out.push({ word: ow, def: cleanStr(entry.def || (VOCAB_BY_WORD[ow] && VOCAB_BY_WORD[ow].def) || ('the meaning of ' + ow), 140), blank: cleanStr(entry.blank || (VOCAB_BY_WORD[ow] && VOCAB_BY_WORD[ow].blank) || 'Read your notebook entry for ___.', 160), group: cleanStr(entry.group || (VOCAB_BY_WORD[ow] && VOCAB_BY_WORD[ow].group) || (ow.length >= 7 ? 'long' : 'short'), 24) });
        return;
      }
      var line = cleanStr(entry, 240); if (!line) return;
      var parts = line.split('|').map(function (p) { return cleanStr(p, 160); }), w = cleanStr(parts[0], 30).toLowerCase();
      if (!w || seen[w]) return; seen[w] = true; var fb = VOCAB_BY_WORD[w];
      out.push({ word: w, def: parts[1] || (fb ? fb.def : ('key unit word: ' + w)), blank: parts[2] || (fb ? fb.blank : 'We practiced using the word ___ in class today.'), group: fb ? fb.group : (w.length >= 7 ? 'long' : 'short') });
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

  function buildPhonicsClue(target, pool, rng, noun, hasAudio) {
    if (hasAudio) return 'Listen and tap the ' + noun + ' you hear.';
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
      return 'Start with "' + pick.base + '". Swap "' + pick.from + '" for "' + pick.to + '" — which ' + noun + ' do you get?';
    }
    return 'Blend the sounds: ' + splitWordGraphemes(lower).join(' \u00b7 ') + ' — which ' + noun + ' matches?';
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
    var hits = { sh: 0, ch: 0, th: 0 };
    words.forEach(function (w) { if (w.indexOf('sh') >= 0) hits.sh += 1; if (w.indexOf('ch') >= 0) hits.ch += 1; if (w.indexOf('th') >= 0) hits.th += 1; });
    var active = ['sh', 'ch', 'th'].filter(function (d) { return hits[d] >= 1; });
    if (active.length >= 2) {
      var bins = active.slice(0, 2).map(function (d) { return { id: 'dg-' + d, label: 'Has "' + d + '"', test: function (w) { return w.indexOf(d) >= 0; } }; });
      if (words.some(function (w) { return !bins[0].test(w) && !bins[1].test(w); })) bins.push({ id: 'dg-other', label: 'Other words', test: function (w) { return !bins[0].test(w) && !bins[1].test(w); } });
      return bins;
    }
    var silentE = words.filter(function (w) { return /[^e]e$/.test(w) && w.length >= 4; }).length;
    if (silentE >= 1 && silentE < words.length) {
      return [{ id: 'vce-yes', label: 'Silent-e word', test: function (w) { return /[^e]e$/.test(w) && w.length >= 4; } }, { id: 'vce-no', label: 'Short / no silent-e', test: function (w) { return !(/[^e]e$/.test(w) && w.length >= 4); } }];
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
    for (var i = 0; i < parts.length; i++) if (/^(?:sh|ch|th|wh|ck|ee|ea|oa|ai|ay|oo|[aeiou])$/.test(parts[i])) { idx = i; break; }
    var target = parts[idx], masked = parts.map(function (p, i) { return i === idx ? '___' : p; }).join('');
    var altPool = (target.length === 1 && !/[aeiou]/.test(target)) ? ['m', 's', 't', 'p', 'b', 'd', 'n', 'r', 'l'] : ['sh', 'ch', 'th', 'ck', 'a', 'e', 'i', 'o', 'u'];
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
    if (subject === 'math') {
      var facts = parseMathList(cfg.items || cfg.words); sourceItems = facts.map(function (f) { return f.expr; });
      var s1F = shuffle(facts, rng).slice(0, Math.min(4, facts.length));
      var s2F = shuffle(facts, rng).slice(0, Math.min(4, facts.length));
      var s3F = shuffle(facts, rng).slice(0, Math.min(2, facts.length));
      if (routeStop1 === 'train') {
        scenes.push({ id: 'train', title: 'Meadow Word Express', subtitle: 'Couple the rail car that matches each engine number.', trials: s1F.map(function (f) {
          var alt = shuffle(facts.filter(function (o) { return o.answer !== f.answer; }), rng).slice(0, 3);
          var choices = shuffle([f.expr].concat(alt.map(function (o) { return o.expr; })), rng);
          while (choices.length < 2) choices.push((f.answer + choices.length) + ' + 0');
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
        var defs = activeM.length >= 2 ? activeM.map(function (b) { return { id: b.id, label: b.label }; }) : [{ id: 'even', label: 'Even total' }, { id: 'odd', label: 'Odd total' }];
        scenes.push({ id: 'crates', title: 'Harbor Crate Dock', subtitle: 'Load each crate into the right dock bin.', bins: defs, trials: s2F.map(function (f) {
          var tb = activeM.length >= 2 ? (f.answer < 10 ? 'lt10' : (f.answer === 10 ? 'eq10' : 'gt10')) : (f.answer % 2 === 0 ? 'even' : 'odd');
          return { activity: 'math_rehearsal', scene: 'crates', word: f.expr, target: tb, choices: defs.map(function (b) { return b.id; }), prompt: 'Sort crate "' + f.expr + '" into the matching bin.', hint: 'Work out ' + f.expr + ' first, then decide which dock bin fits that total.', charm: 'lamp', audioUri: audioClips[f.expr.toLowerCase()] || '' };
        }) });
      }
      scenes.push({ id: 'lantern', title: 'Lantern Signpost & Campfire', subtitle: 'Finish the final lantern posts (plus any satchel firm-up items).', trials: s3F.map(function (f) {
        return { activity: 'math_rehearsal', scene: 'lantern', word: f.expr, masked: f.expr + ' = ___', target: f.answerText, choices: shuffle([f.answerText].concat(makeMathDistractors(f, rng)), rng), prompt: 'Light the lantern: ' + f.expr + ' = ?', hint: 'Double-check your strategy for ' + f.expr + '.', charm: 'lamp', audioUri: audioClips[f.expr.toLowerCase()] || '' };
      }) });
    } else if (subject === 'vocab') {
      var entries = parseVocabList(cfg.words || cfg.items); sourceItems = entries.map(function (e) { return e.word; });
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
        var proc = s2V.filter(function (e) { return e.group === 'action' || e.group === 'process'; }).length;
        var vBins = (proc >= 1 && proc < s2V.length)
          ? [{ id: 'v-proc', label: 'Action or process', test: function (e) { return e.group === 'action' || e.group === 'process'; } }, { id: 'v-thing', label: 'Thing or place', test: function (e) { return e.group !== 'action' && e.group !== 'process'; } }]
          : [{ id: 'v-short', label: '6 letters or fewer', test: function (e) { return e.word.length <= 6; } }, { id: 'v-long', label: '7 letters or more', test: function (e) { return e.word.length >= 7; } }];
        scenes.push({ id: 'crates', title: 'Harbor Crate Dock', subtitle: 'Sort each vocabulary crate into the matching harbor bin.', bins: vBins.map(function (b) { return { id: b.id, label: b.label }; }), trials: s2V.map(function (e) {
          return { activity: 'vocab_word', scene: 'crates', word: e.word, target: vBins[0].test(e) ? vBins[0].id : vBins[1].id, choices: vBins.map(function (b) { return b.id; }), prompt: 'Sort "' + e.word + '" (' + e.def + ').', hint: 'Think about whether "' + e.word + '" names a ' + vBins[1].label.toLowerCase() + ' or ' + vBins[0].label.toLowerCase() + '.', vocabDef: e.def, vocabBlank: e.blank, charm: categoryForWord(e.word), pictureAfter: pictures[e.word] || '', audioUri: audioClips[e.word] || '' };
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
          return { activity: 'decoding', scene: 'brook', word: w, target: w, choices: shuffle([w].concat(makePhonicsDistractors(w, words, rng)), rng), prompt: buildPhonicsClue(w, words, rng, 'stone', hasAud), hint: 'This word has ' + splitWordGraphemes(w).length + ' sound parts. Say the clue word slowly, make the swap, and listen for the sound that changed.', charm: categoryForWord(w), pictureAfter: pictures[w] || '', audioUri: audioClips[w] || '' };
        }) });
      }
      if (routeStop2 === 'garden') {
        scenes.push({ id: 'garden', title: 'Orchard Basket Harvest', subtitle: 'Use the sound clue to pick the matching harvest apple.', trials: s2W.map(function (w) {
          var hasAud = !!(audioClips[w] && safeAudioUri(audioClips[w]));
          return { activity: 'decoding', scene: 'garden', word: w, target: w, choices: shuffle([w].concat(makePhonicsDistractors(w, words, rng)), rng), prompt: buildPhonicsClue(w, words, rng, 'apple', hasAud), hint: 'This word has ' + splitWordGraphemes(w).length + ' sound parts. Say the clue word slowly, make the swap, and listen for the sound that changed.', charm: categoryForWord(w), pictureAfter: pictures[w] || '', audioUri: audioClips[w] || '' };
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
      words: sourceItems, weather: weather, visitor: visitor, opening: opening, reward: reward, rewardOptions: rewardOptions,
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
    } else if (charm === 'travel' || charm === 'star') {
      svg.appendChild(svgEl(doc, 'polygon', { points: '16,6 19,12.5 26,13 20.5,17.5 22.2,24.5 16,20.8 9.8,24.5 11.5,17.5 6,13 13,12.5', fill: '#E8B84F', stroke: '#5C4018', 'stroke-width': 1.4 }));
    } else {
      svg.appendChild(svgEl(doc, 'rect', { x: 9, y: 10, width: 14, height: 12, rx: 2, fill: '#DFC99B', stroke: '#4A3828', 'stroke-width': 1.5 }));
      svg.appendChild(svgEl(doc, 'line', { x1: 12, y1: 15, x2: 20, y2: 15, stroke: '#4A3828', 'stroke-width': 1.5 }));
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
      g.appendChild(svgEl(doc, 'ellipse', { cx: cx, cy: zone.y + zone.h - 10, rx: 14, ry: 5, fill: '#C9963A', stroke: '#4A3828', 'stroke-width': 1.6 }));
      g.appendChild(svgEl(doc, 'rect', { x: cx - 3, y: zone.y + 18, width: 6, height: zone.h - 28, fill: '#D4A54B', stroke: '#4A3828', 'stroke-width': 1.4 }));
      g.appendChild(svgEl(doc, 'polygon', { points: (cx - 18) + ',' + (zone.y + 22) + ' ' + (cx + 18) + ',' + (zone.y + 22) + ' ' + (cx + 10) + ',' + (zone.y + 4) + ' ' + (cx - 10) + ',' + (zone.y + 4), fill: '#F9E09E', stroke: '#5C4018', 'stroke-width': 1.6 }));
    } else if (itemId === 'herb-box') {
      g.appendChild(svgEl(doc, 'rect', { x: zone.x + 14, y: zone.y + 22, width: zone.w - 28, height: 22, rx: 3, fill: '#A86D44', stroke: '#3B281B', 'stroke-width': 1.8 }));
      [28, 48, 68, 84].forEach(function (dx) { g.appendChild(svgEl(doc, 'circle', { cx: zone.x + dx, cy: zone.y + 18, r: 9, fill: '#6FA068', stroke: '#2F4E30', 'stroke-width': 1.5 })); });
    } else if (itemId === 'patchwork-rug') {
      g.appendChild(svgEl(doc, 'rect', { x: zone.x + 6, y: zone.y + 6, width: zone.w - 12, height: zone.h - 12, rx: 6, fill: '#B66348', stroke: '#3B281B', 'stroke-width': 2 }));
      g.appendChild(svgEl(doc, 'rect', { x: zone.x + 22, y: zone.y + 12, width: 42, height: zone.h - 24, fill: '#E8C57B', stroke: '#3B281B', 'stroke-width': 1.2 }));
      g.appendChild(svgEl(doc, 'rect', { x: zone.x + 74, y: zone.y + 12, width: 42, height: zone.h - 24, fill: '#6D9277', stroke: '#3B281B', 'stroke-width': 1.2 }));
      g.appendChild(svgEl(doc, 'rect', { x: zone.x + 126, y: zone.y + 12, width: 42, height: zone.h - 24, fill: '#698FA8', stroke: '#3B281B', 'stroke-width': 1.2 }));
    } else if (itemId === 'story-shelf') {
      [18, 46, 74].forEach(function (ry, row) {
        g.appendChild(svgEl(doc, 'rect', { x: zone.x + 8, y: zone.y + ry + 14, width: zone.w - 16, height: 5, fill: '#7B5030' }));
        var colors = ['#C46C49', '#5A8198', '#759B69', '#D9A74A'];
        for (var b = 0; b < 5; b++) g.appendChild(svgEl(doc, 'rect', { x: zone.x + 14 + b * 14, y: zone.y + ry - 2 + (b % 2), width: 11, height: 16 - (b % 2), fill: colors[(b + row) % colors.length], stroke: '#3B281B', 'stroke-width': 1.2 }));
      });
    } else if (itemId === 'copper-kettle') {
      g.appendChild(svgEl(doc, 'ellipse', { cx: cx, cy: zone.y + zone.h - 18, rx: 18, ry: 14, fill: '#C87844', stroke: '#3B281B', 'stroke-width': 1.8 }));
      g.appendChild(svgEl(doc, 'path', { d: 'M' + (cx - 12) + ' ' + (zone.y + zone.h - 28) + ' Q' + cx + ' ' + (zone.y + 10) + ' ' + (cx + 12) + ' ' + (zone.y + zone.h - 28), fill: 'none', stroke: '#3B281B', 'stroke-width': 2.2 }));
    } else if (itemId === 'star-map') {
      g.appendChild(svgEl(doc, 'rect', { x: zone.x + 8, y: zone.y + 8, width: zone.w - 16, height: zone.h - 16, rx: 3, fill: '#2B3E57', stroke: '#5C4018', 'stroke-width': 3 }));
      [[24, 42], [48, 24], [74, 38], [62, 54]].forEach(function (pt) { g.appendChild(svgEl(doc, 'circle', { cx: zone.x + pt[0], cy: zone.y + pt[1], r: 2.8, fill: '#F7DF8D' })); });
    } else if (itemId === 'tea-set') {
      g.appendChild(svgEl(doc, 'rect', { x: cx - 18, y: zone.y + 24, width: 14, height: 18, rx: 3, fill: '#ECE4D4', stroke: '#3B281B', 'stroke-width': 1.6 }));
      g.appendChild(svgEl(doc, 'rect', { x: cx + 4, y: zone.y + 24, width: 14, height: 18, rx: 3, fill: '#79A097', stroke: '#3B281B', 'stroke-width': 1.6 }));
    } else if (itemId === 'wildflower-jar') {
      g.appendChild(svgEl(doc, 'rect', { x: cx - 11, y: zone.y + 22, width: 22, height: 22, rx: 5, fill: '#CBE2E8', stroke: '#3B281B', 'stroke-width': 1.5 }));
      [cx - 8, cx, cx + 8].forEach(function (fx, idx) { g.appendChild(svgEl(doc, 'line', { x1: fx, y1: zone.y + 22, x2: fx, y2: zone.y + 10, stroke: '#3F6E54', 'stroke-width': 1.8 })); g.appendChild(svgEl(doc, 'circle', { cx: fx, cy: zone.y + 9, r: 5, fill: idx === 1 ? '#F2D06B' : '#FFFDF8', stroke: '#5C4018', 'stroke-width': 1.2 })); });
    } else if (itemId === 'porch-lantern') {
      g.appendChild(svgEl(doc, 'circle', { cx: cx, cy: zone.y + 26, r: 19, fill: 'rgba(247,216,124,0.45)' }));
      g.appendChild(svgEl(doc, 'rect', { x: cx - 11, y: zone.y + 16, width: 22, height: 24, rx: 4, fill: '#F7D87C', stroke: '#3B281B', 'stroke-width': 2 }));
    } else if (itemId === 'sunflower-box') {
      g.appendChild(svgEl(doc, 'rect', { x: zone.x + 12, y: zone.y + 34, width: zone.w - 24, height: 22, rx: 3, fill: '#9E6841', stroke: '#3B281B', 'stroke-width': 1.8 }));
      [34, 62, 92].forEach(function (dx) { g.appendChild(svgEl(doc, 'line', { x1: zone.x + dx, y1: zone.y + 34, x2: zone.x + dx, y2: zone.y + 16, stroke: '#3F6E54', 'stroke-width': 2.6 })); g.appendChild(svgEl(doc, 'circle', { cx: zone.x + dx, cy: zone.y + 15, r: 10, fill: '#F1C24C', stroke: '#5C4018', 'stroke-width': 1.4 })); });
    } else if (itemId === 'bluebird-house') {
      g.appendChild(svgEl(doc, 'rect', { x: cx - 3, y: zone.y + 46, width: 6, height: 48, fill: '#6E4A2E' }));
      g.appendChild(svgEl(doc, 'rect', { x: cx - 18, y: zone.y + 20, width: 36, height: 30, rx: 3, fill: '#7BA8B8', stroke: '#3B281B', 'stroke-width': 1.8 }));
      g.appendChild(svgEl(doc, 'polygon', { points: (cx - 24) + ',' + (zone.y + 22) + ' ' + (cx + 24) + ',' + (zone.y + 22) + ' ' + cx + ',' + (zone.y + 4), fill: '#4E7A5F', stroke: '#3B281B', 'stroke-width': 1.8 }));
    } else if (itemId === 'garden-bench') {
      g.appendChild(svgEl(doc, 'rect', { x: zone.x + 12, y: zone.y + 14, width: zone.w - 24, height: 18, rx: 3, fill: '#A86D44', stroke: '#3B281B', 'stroke-width': 1.8 }));
      g.appendChild(svgEl(doc, 'rect', { x: zone.x + 8, y: zone.y + 32, width: zone.w - 16, height: 10, rx: 2, fill: '#C58A59', stroke: '#3B281B', 'stroke-width': 1.8 }));
    } else if (itemId === 'ivy-trellis') {
      [20, 48, 76].forEach(function (tx) { g.appendChild(svgEl(doc, 'line', { x1: zone.x + tx, y1: zone.y + 8, x2: zone.x + tx, y2: zone.y + zone.h - 6, stroke: '#8E623C', 'stroke-width': 3 })); });
      [[26, 26], [52, 42], [74, 34], [46, 72]].forEach(function (pt) { g.appendChild(svgEl(doc, 'circle', { cx: zone.x + pt[0], cy: zone.y + pt[1], r: 8, fill: '#5E8E5A', stroke: '#2F4E30', 'stroke-width': 1.4 })); });
    } else if (itemId === 'weathervane') {
      g.appendChild(svgEl(doc, 'line', { x1: cx, y1: zone.y + 10, x2: cx, y2: zone.y + 58, stroke: '#4A3828', 'stroke-width': 3 }));
      g.appendChild(svgEl(doc, 'line', { x1: cx - 22, y1: zone.y + 26, x2: cx + 22, y2: zone.y + 26, stroke: '#C87844', 'stroke-width': 3 }));
    } else if (itemId === 'brass-telescope') {
      g.appendChild(svgEl(doc, 'line', { x1: cx, y1: zone.y + 50, x2: cx - 26, y2: zone.y + 106, stroke: '#5D3E26', 'stroke-width': 4 }));
      g.appendChild(svgEl(doc, 'line', { x1: cx, y1: zone.y + 50, x2: cx + 26, y2: zone.y + 106, stroke: '#5D3E26', 'stroke-width': 4 }));
      g.appendChild(svgEl(doc, 'rect', { x: cx - 34, y: zone.y + 34, width: 68, height: 16, rx: 5, fill: '#D4A54B', stroke: '#3B281B', 'stroke-width': 2 }));
    } else if (itemId === 'moss-terrarium') {
      g.appendChild(svgEl(doc, 'rect', { x: cx - 28, y: zone.y + 18, width: 56, height: 38, rx: 12, fill: '#DCECE9', stroke: '#3B281B', 'stroke-width': 2 }));
      g.appendChild(svgEl(doc, 'path', { d: 'M' + (cx - 24) + ' ' + (zone.y + 46) + ' Q' + cx + ' ' + (zone.y + 28) + ' ' + (cx + 24) + ' ' + (zone.y + 46) + ' Z', fill: '#5F9359' }));
    } else if (itemId === 'woodcarving-kit') {
      g.appendChild(svgEl(doc, 'rect', { x: zone.x + 12, y: zone.y + 14, width: zone.w - 24, height: 12, rx: 2, fill: '#7B5030', stroke: '#3B281B', 'stroke-width': 1.6 }));
      [26, 48, 70, 90].forEach(function (rx) { g.appendChild(svgEl(doc, 'rect', { x: zone.x + rx, y: zone.y + 26, width: 8, height: 34, rx: 2, fill: '#C8A570', stroke: '#3B281B', 'stroke-width': 1.4 })); });
    } else if (itemId === 'harbor-globe') {
      g.appendChild(svgEl(doc, 'circle', { cx: cx, cy: zone.y + 32, r: 22, fill: '#6FA1B8', stroke: '#3B281B', 'stroke-width': 2 }));
      g.appendChild(svgEl(doc, 'rect', { x: cx - 14, y: zone.y + 58, width: 28, height: 8, rx: 3, fill: '#8B5E38', stroke: '#3B281B', 'stroke-width': 1.6 }));
    } else if (itemId === 'stained-skylight') {
      g.appendChild(svgEl(doc, 'rect', { x: cx - 34, y: zone.y + 14, width: 20, height: 42, fill: '#F2C96B', opacity: 0.75, stroke: '#3B281B', 'stroke-width': 1.4 }));
      g.appendChild(svgEl(doc, 'rect', { x: cx - 10, y: zone.y + 14, width: 20, height: 42, fill: '#7CA8B8', opacity: 0.75, stroke: '#3B281B', 'stroke-width': 1.4 }));
      g.appendChild(svgEl(doc, 'rect', { x: cx + 14, y: zone.y + 14, width: 20, height: 42, fill: '#D47F57', opacity: 0.75, stroke: '#3B281B', 'stroke-width': 1.4 }));
    } else {
      g.appendChild(svgEl(doc, 'rect', { x: zone.x + 22, y: zone.y + 18, width: zone.w - 44, height: 34, rx: 3, fill: '#FBF3E0', stroke: '#3B281B', 'stroke-width': 1.8 }));
      g.appendChild(svgEl(doc, 'circle', { cx: cx, cy: zone.y + 34, r: 9, fill: 'none', stroke: '#C87844', 'stroke-width': 2 }));
    }
    return g;
  }

  function drawRoomCompanionBadge(doc, companionId, x, y) {
    var comp = COMPANION_BY_ID[companionId] || COMPANIONS[0];
    var g = svgEl(doc, 'g', { class: 'st-room-companion', 'data-st-room-companion': comp.id, transform: 'translate(' + x + ',' + y + ')', 'aria-hidden': 'true' });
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
    return g;
  }

  function buildVocabScaffoldEl(doc, trial, mode) {
    var box = htmlEl(doc, 'div', 'st-vocab-scaffold');
    box.setAttribute('data-st-vocab-scaffold', mode === 'solved' ? 'solved' : 'retry');
    var defTxt = cleanStr(trial && trial.vocabDef, 160);
    var blankTxt = cleanStr(trial && trial.vocabBlank, 180);
    if (mode === 'solved') {
      if (defTxt) box.appendChild(htmlEl(doc, 'p', 'st-copy', 'Meaning: ' + defTxt));
      if (blankTxt) box.appendChild(htmlEl(doc, 'p', 'st-prompt', blankTxt.replace('___', String(trial && trial.word || ''))));
    } else if (trial && trial.scene === 'lantern') {
      box.appendChild(htmlEl(doc, 'p', 'st-copy', 'Meaning clue: ' + (defTxt || 'Check the sentence context.')));
    } else {
      box.appendChild(htmlEl(doc, 'p', 'st-copy', 'Sentence clue: ' + (blankTxt || 'Think about how this word fits in a sentence.')));
    }
    return box;
  }

  function buildSoundBoxesEl(doc, word, mode, diffIdx) {
    var parts = splitWordGraphemes(String(word || '').toLowerCase());
    var wrap = htmlEl(doc, 'div', 'st-sound-boxes');
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('data-st-sound-box', mode === 'solved' ? 'solved' : 'retry');
    wrap.setAttribute('aria-label', (mode === 'solved' ? 'Sound map for ' : 'Sound boxes for ') + word);
    wrap.appendChild(htmlEl(doc, 'span', 'st-sound-caption', mode === 'solved' ? 'Sound map:' : 'You tapped:'));
    parts.forEach(function (g, i) {
      var cls = 'st-sound-tile' + (mode !== 'solved' && i === diffIdx ? ' st-sound-tile-diff' : '');
      wrap.appendChild(htmlEl(doc, 'span', cls, g));
    });
    return wrap;
  }

  function buildTrailMapRibbon(doc, route, sceneIdx) {
    var rib = htmlEl(doc, 'div', 'st-map-ribbon');
    rib.setAttribute('role', 'list');
    rib.setAttribute('aria-label', 'Today\'s story trail route');
    rib.setAttribute('data-st-trail-map', '1');
    (Array.isArray(route) ? route : []).forEach(function (stopId, idx) {
      var state = idx < sceneIdx ? 'done' : (idx === sceneIdx ? 'active' : 'upcoming');
      var chip = htmlEl(doc, 'span', 'st-map-stop', (idx + 1) + '. ' + (SCENE_SHORT_LABELS[stopId] || stopId));
      chip.setAttribute('role', 'listitem');
      chip.setAttribute('data-st-map-state', state);
      if (state === 'active') chip.setAttribute('aria-current', 'step');
      rib.appendChild(chip);
    });
    var home = htmlEl(doc, 'span', 'st-map-stop', 'Cottage');
    home.setAttribute('role', 'listitem');
    home.setAttribute('data-st-map-state', 'upcoming');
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
      g.appendChild(svgEl(doc, 'rect', { x: zone.x, y: zone.y, width: zone.w, height: zone.h, rx: 6, fill: canPlace ? 'rgba(232,184,79,0.28)' : 'rgba(255,253,246,0.12)', stroke: isSelected ? '#3F6E54' : (canPlace ? '#9B5630' : (placed ? 'transparent' : 'rgba(74,56,40,0.45)')), 'stroke-width': isSelected ? 3 : (canPlace ? 2.5 : 1.5), 'stroke-dasharray': isSelected ? '' : (canPlace ? '6 4' : (placed ? '' : '4 4')) }));
      if (placed && ITEM_BY_ID[placed.itemId]) g.appendChild(drawPlacedItemArtwork(doc, placed.itemId, zone));
      else {
        var lblTxt = canPlace ? 'Place here' : zone.label;
        var pillW = Math.min(zone.w - 8, Math.max(54, lblTxt.length * 7 + 16));
        g.appendChild(svgEl(doc, 'rect', { x: zone.x + (zone.w - pillW) / 2, y: zone.y + zone.h / 2 - 10, width: pillW, height: 20, rx: 10, fill: 'rgba(255,253,246,0.94)', stroke: canPlace ? '#9B5630' : '#7B6855', 'stroke-width': 1.2, 'data-st-label-halo': '1' }));
        g.appendChild(svgEl(doc, 'text', { x: zone.x + zone.w / 2, y: zone.y + zone.h / 2 + 4, 'text-anchor': 'middle', class: 'st-zone-label' }, lblTxt));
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
    svg.appendChild(svgEl(doc, 'rect', { x: 0, y: 0, width: 640, height: 20, fill: pal.beam }));
    svg.appendChild(svgEl(doc, 'rect', { x: 0, y: 20, width: 22, height: 234, fill: pal.trim }));
    svg.appendChild(svgEl(doc, 'rect', { x: 618, y: 20, width: 22, height: 234, fill: pal.trim }));
    svg.appendChild(svgEl(doc, 'rect', { x: 0, y: 244, width: 640, height: 10, fill: pal.beam }));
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
    var flames = svgEl(doc, 'g', { class: 'st-anim-flame' });
    flames.appendChild(svgEl(doc, 'path', { d: 'M146 274 Q160 232 174 274 Z', fill: '#E4903D' }));
    flames.appendChild(svgEl(doc, 'path', { d: 'M152 274 Q160 248 168 274 Z', fill: '#F7D87C' }));
    svg.appendChild(flames);
    svg.appendChild(svgEl(doc, 'rect', { x: 438, y: 138, width: 98, height: 102, rx: 3, fill: '#9A6B44', stroke: '#3B281B', 'stroke-width': 2.5 }));
    svg.appendChild(svgEl(doc, 'rect', { x: 446, y: 146, width: 82, height: 86, fill: '#6E4A2E' }));
    svg.appendChild(svgEl(doc, 'rect', { x: 440, y: 262, width: 116, height: 14, rx: 3, fill: '#8B5E38', stroke: '#3B281B', 'stroke-width': 2 }));
    svg.appendChild(svgEl(doc, 'rect', { x: 452, y: 276, width: 10, height: 34, fill: '#6E4A2E' }));
    svg.appendChild(svgEl(doc, 'rect', { x: 534, y: 276, width: 10, height: 34, fill: '#6E4A2E' }));
    svg.appendChild(svgEl(doc, 'rect', { x: 34, y: 130, width: 52, height: 122, rx: 6, fill: '#4E7A5F', stroke: '#2B2118', 'stroke-width': 2.5 }));
    svg.appendChild(svgEl(doc, 'circle', { cx: 74, cy: 196, r: 4, fill: '#E8B84F', stroke: '#3B281B', 'stroke-width': 1.2 }));
    if (w.id === 'golden-hour') {
      svg.appendChild(svgEl(doc, 'polygon', { points: '270,136 374,136 446,320 202,320', fill: 'rgba(247,216,124,0.16)', 'pointer-events': 'none', 'data-st-window-beam': '1' }));
    }
    if (placedMap && placedMap.workbench && placedMap.workbench.itemId === 'brass-lamp') {
      svg.appendChild(svgEl(doc, 'circle', { cx: 498, cy: 256, r: 62, fill: 'rgba(247,216,124,0.24)', class: 'st-anim-glow', 'pointer-events': 'none', 'data-st-cozy-glow': 'brass-lamp' }));
    }
    appendInteractiveZones(doc, svg, COTTAGE_ZONES, placedMap, pendingItemId, handlers);
    svg.appendChild(drawRoomCompanionBadge(doc, handlers && handlers.companionId, 232, 224));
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
    [76, 98, 118].forEach(function (ry) {
      var half = (ry - 44) * 1.65;
      svg.appendChild(svgEl(doc, 'line', { x1: 330 - half, y1: ry, x2: 330 + half, y2: ry, stroke: '#6E3E28', 'stroke-width': 1.2, opacity: 0.6 }));
    });
    svg.appendChild(svgEl(doc, 'rect', { x: 186, y: 136, width: 288, height: 102, fill: '#EFE0C2', stroke: '#3B281B', 'stroke-width': 2.2 }));
    svg.appendChild(svgEl(doc, 'rect', { x: 196, y: 136, width: 8, height: 102, fill: '#C8A570' }));
    svg.appendChild(svgEl(doc, 'rect', { x: 456, y: 136, width: 8, height: 102, fill: '#C8A570' }));
    svg.appendChild(svgEl(doc, 'rect', { x: 298, y: 158, width: 54, height: 80, rx: 4, fill: '#4E7A5F', stroke: '#2B2118', 'stroke-width': 2.2 }));
    svg.appendChild(svgEl(doc, 'rect', { x: 156, y: 234, width: 348, height: 22, rx: 3, fill: '#B68658', stroke: '#3B281B', 'stroke-width': 2 }));
    appendInteractiveZones(doc, svg, PORCH_ZONES, placedMap, pendingItemId, handlers);
    svg.appendChild(drawRoomCompanionBadge(doc, handlers && handlers.companionId, 224, 218));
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
    svg.appendChild(svgEl(doc, 'rect', { x: 0, y: 246, width: 640, height: 94, fill: '#B68A5C' }));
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
    svg.appendChild(drawRoomCompanionBadge(doc, handlers && handlers.companionId, 206, 224));
    return svg;
  }

  function buildSceneBackdropSvg(doc, sceneId, weather, progress, companionId) {
    var w = weather || WEATHER_MOODS[0], comp = COMPANION_BY_ID[companionId] || COMPANIONS[0];
    var p = progress && typeof progress === 'object' ? progress : { solved: 0, total: 4 };
    var solved = Math.max(0, Number(p.solved) || 0), total = Math.max(1, Number(p.total) || 4);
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
      svg.appendChild(svgEl(doc, 'circle', { cx: hopX, cy: 118, r: 9, fill: comp.color, stroke: '#3B281B', 'stroke-width': 1.8, 'data-st-pip-hop': String(solved) }));
      svg.appendChild(svgEl(doc, 'polygon', { points: (hopX - 6) + ',112 ' + (hopX - 4) + ',102 ' + (hopX - 1) + ',110', fill: comp.color, stroke: '#3B281B', 'stroke-width': 1.2 }));
      svg.appendChild(svgEl(doc, 'polygon', { points: (hopX + 6) + ',112 ' + (hopX + 4) + ',102 ' + (hopX + 1) + ',110', fill: comp.color, stroke: '#3B281B', 'stroke-width': 1.2 }));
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
        svg.appendChild(svgEl(doc, 'rect', { x: tx, y: 98, width: 70, height: 28, rx: 4, fill: t % 2 ? '#D9A74A' : '#698FA8', stroke: '#2B2118', 'stroke-width': 2, 'data-st-train-car': String(t + 1) }));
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
      svg.appendChild(svgEl(doc, 'rect', { x: 0, y: 126, width: 640, height: 38, fill: '#9E7347', stroke: '#4A3828', 'stroke-width': 2 }));
      [88, 220, 418, 520].forEach(function (px) {
        svg.appendChild(svgEl(doc, 'rect', { x: px, y: 128, width: 12, height: 36, fill: '#7B5030', opacity: 0.55 }));
      });
      svg.appendChild(svgEl(doc, 'rect', { x: 248, y: 118, width: 146, height: 10, rx: 3, fill: '#5D3E26' }));
      for (var c = 0; c < Math.min(4, solved); c++) svg.appendChild(svgEl(doc, 'rect', { x: 262 + (c % 2) * 44, y: 94 - Math.floor(c / 2) * 24, width: 38, height: 22, rx: 2, fill: '#D9AE73', stroke: '#4A3828', 'stroke-width': 1.8, 'data-st-crate-stack': String(c + 1) }));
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
      for (var a = 0; a < Math.min(4, solved); a++) svg.appendChild(svgEl(doc, 'circle', { cx: 320 + a * 22, cy: 114, r: 10, fill: a % 2 ? '#E09B3D' : '#C8553D', stroke: '#4A3828', 'stroke-width': 1.6, 'data-st-basket-fruit': String(a + 1) }));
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
      svg.appendChild(svgEl(doc, 'rect', { x: 358, y: 74, width: 20, height: 24, rx: 4, fill: ratio > 0 ? '#FFE58F' : '#D9C58D', stroke: '#4A3828', 'stroke-width': 2 }));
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

  function normalizeCottageObj(parsed) {
    var empty = { placed: Object.create(null), unlockedIds: [], day: 1, log: [], companion: 'pip', wallPalette: 'parchment', weatherPref: 'auto', lastRoute: [] };
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return empty;
    var placed = Object.create(null);
    if (parsed.placed && typeof parsed.placed === 'object') {
      Object.keys(parsed.placed).forEach(function (zoneId) {
        if (ZONE_BY_ID[zoneId] && parsed.placed[zoneId] && typeof parsed.placed[zoneId] === 'object' && ITEM_BY_ID[parsed.placed[zoneId].itemId]) {
          var rec = parsed.placed[zoneId];
          placed[zoneId] = { itemId: rec.itemId, zone: zoneId, words: Array.isArray(rec.words) ? rec.words.slice(0, 24).map(function (x) { return cleanStr(x, 24); }) : [], title: cleanStr(rec.title, 64), seed: cleanStr(rec.seed, 40), day: Number(rec.day) || 1 };
        }
      });
    }
    var unlocked = Array.isArray(parsed.unlockedIds) ? parsed.unlockedIds.filter(function (id) { return !!ITEM_BY_ID[id]; }).slice(0, MAX_UNLOCKED) : [];
    var log = Array.isArray(parsed.log) ? parsed.log.filter(function (e) { return e && typeof e === 'object'; }).slice(0, MAX_JOURNAL).map(function (e) {
      return { day: Math.max(1, Number(e.day) || 1), date: cleanStr(e.date, 20), title: cleanStr(e.title, 64), subject: cleanStr(e.subject, 16), firstTryPct: Math.max(0, Math.min(100, Number(e.firstTryPct) || 0)), itemName: cleanStr(e.itemName, 48), seed: cleanStr(e.seed, 40) };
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
    return { ok: true, item: pool[hashSeed(seedRaw) % pool.length], words: words, title: title, seed: seedRaw, learner: cleanStr(data.learner || data.learnerName || 'Explorer', 40) };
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

  function buildCottagePostcardHtml(cottageState, lastRun) {
    var st = normalizeCottageObj(cottageState);
    var placedKeys = Object.keys(st.placed).filter(function (k) { return ZONE_BY_ID[k] && ITEM_BY_ID[st.placed[k].itemId]; });
    var roomNames = { cottage: 'Cottage', porch: 'Front Porch', observatory: 'Observatory' };
    var rows = placedKeys.map(function (k) {
      var rec = st.placed[k], item = ITEM_BY_ID[rec.itemId], zone = ZONE_BY_ID[k];
      return '<tr><td><strong>' + escHtml(item.name) + '</strong><br><small>' + escHtml((roomNames[zone.room] || 'Cottage') + ' · ' + zone.label) + '</small></td><td>' + escHtml(Array.isArray(rec.words) ? rec.words.join(', ') : 'Starter set') + '</td><td>Day ' + escHtml(rec.day || 1) + '</td></tr>';
    }).join('');
    var chapter = getCottageChapter(st);
    var runLine = lastRun ? ('Latest errand: ' + escHtml(lastRun.title) + ' (seed ' + escHtml(lastRun.seedRaw || lastRun.seed) + ')') : 'No errand finished yet — step outside the cottage door to begin!';
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; script-src \'none\'; img-src \'none\'; connect-src \'none\'; base-uri \'none\'; form-action \'none\'"><meta name="referrer" content="no-referrer"><title>Wordwright\'s Cottage Postcard</title><style>@page{size:letter;margin:0.5in;}body{font-family:Georgia,serif;color:#2b2118;background:#fbf6ea;max-width:720px;margin:0 auto;padding:24px;line-height:1.45;}.card{border:2px solid #4a3828;padding:20px 24px;background:#fffdf8;}h1{margin:0 0 6px;font-size:1.5rem;}.meta{margin:0 0 16px;font-size:0.9rem;color:#5a4636;}table{width:100%;border-collapse:collapse;margin:12px 0;}th,td{border:1px solid #4a3828;padding:8px 10px;text-align:left;vertical-align:top;font-size:0.9rem;}th{background:#eee3cc;}.foot{margin-top:16px;font-size:0.8rem;color:#5a4636;border-top:1px solid #cbbda2;padding-top:10px;}</style></head><body><article class="card"><h1>Wordwright\'s Cottage Keepsake</h1><p class="meta">' + escHtml(chapter.title) + ' &middot; Day ' + escHtml(st.day) + ' &middot; ' + placedKeys.length + ' placed piece(s) &middot; ' + runLine + '</p>' + (rows ? '<table><thead><tr><th>Cottage Piece</th><th>Crafted With</th><th>Day</th></tr></thead><tbody>' + rows + '</tbody></table>' : '<p>Your cottage is ready for its first keepsake piece.</p>') + '<p class="foot">Made offline with zero AI and zero accounts. This postcard stays only on this device unless you choose to print or share it.</p></article></body></html>';
  }

  function buildTrailWorksheetHtml(runObj, cottageState) {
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
        return '<div class="card-cell"><div class="card-word">' + escHtml(item) + ' = ___</div><div class="card-sub">Show a quick sketch or ten-frame</div></div>';
      }
      if (run.subject === 'vocab') {
        return '<div class="card-cell"><div class="card-word">' + escHtml(item) + '</div><div class="card-sub">Meaning / sketch: ________________</div></div>';
      }
      var count = Math.min(8, Math.max(2, splitWordGraphemes(String(item || '').toLowerCase()).length));
      var boxes = '';
      for (var bi = 0; bi < count; bi++) boxes += '<span class="box"></span>';
      return '<div class="card-cell"><div class="card-word">' + escHtml(item) + '</div><div class="boxes" aria-label="Sound boxes">' + boxes + '</div></div>';
    }).join('');
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; script-src \'none\'; img-src \'none\'; connect-src \'none\'; base-uri \'none\'; form-action \'none\'"><meta name="referrer" content="no-referrer"><title>' + escHtml(run.title || 'Story Trail Worksheet') + ' — Trail Map &amp; Cards</title><style>@page{size:letter;margin:0.45in;}body{font-family:Georgia,serif;color:#2b2118;background:#fff;max-width:740px;margin:0 auto;padding:18px;line-height:1.35;}h1{margin:0 0 4px;font-size:1.35rem;}.meta{margin:0 0 10px;font-size:0.86rem;color:#5a4636;}.route{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 14px;}.stop{border:1.5px solid #4a3828;border-radius:999px;padding:3px 10px;font-family:system-ui,sans-serif;font-size:0.8rem;font-weight:600;background:#fbf6ea;}.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:10px 0 14px;}.card-cell{border:1.5px dashed #4a3828;border-radius:6px;padding:10px 8px;text-align:center;page-break-inside:avoid;}.card-word{font-family:system-ui,sans-serif;font-size:1rem;font-weight:700;margin-bottom:6px;}.card-sub{font-family:system-ui,sans-serif;font-size:0.68rem;color:#5a4636;}.boxes{display:flex;justify-content:center;gap:3px;}.box{display:inline-block;width:16px;height:16px;border:1.5px solid #4a3828;border-radius:2px;}.sketch{border:2px solid #4a3828;border-radius:8px;padding:10px 14px;min-height:104px;background:#fffdf8;}.sketch strong{font-family:system-ui,sans-serif;font-size:0.88rem;}.foot{margin-top:10px;font-size:0.75rem;color:#5a4636;border-top:1px solid #cbbda2;padding-top:6px;}</style></head><body><h1>' + escHtml(run.title || 'Story Trail Errand') + '</h1><p class="meta">' + escHtml(chapter.title) + ' &middot; Day ' + escHtml(st.day) + ' &middot; Seed ' + escHtml(run.seedRaw || run.seed || '') + ' &middot; Visitor: ' + escHtml(visitorName) + '</p><div class="route">' + stopsHtml + '</div><p class="meta">Cut-out practice cards (practice mode only):</p><div class="grid">' + cardsHtml + '</div><div class="sketch"><strong>Draw your new cottage piece (' + escHtml(rewardName) + ') here!</strong></div><p class="foot">Offline printable sheet made with zero AI and zero accounts. Stays on this device unless printed or shared.</p></body></html>';
  }

  function buildStandaloneStoryTrailHtml(config) {
    var safeCfg = config && typeof config === 'object' ? config : {}, pics = {}, auds = {};
    if (safeCfg.pictures && typeof safeCfg.pictures === 'object') Object.keys(safeCfg.pictures).slice(0, 24).forEach(function (k) { if (!PROTO_BLOCK[k]) { var u = safeImageUri(safeCfg.pictures[k]); if (u) pics[k.toLowerCase()] = u; } });
    if (safeCfg.audioClips && typeof safeCfg.audioClips === 'object') Object.keys(safeCfg.audioClips).slice(0, 24).forEach(function (k) { if (!PROTO_BLOCK[k]) { var a = safeAudioUri(safeCfg.audioClips[k]); if (a) auds[k.toLowerCase()] = a; } });
    var payload = { subject: safeCfg.subject === 'math' ? 'math' : (safeCfg.subject === 'vocab' ? 'vocab' : 'phonics'), words: safeCfg.words || (safeCfg.subject === 'math' ? DEFAULT_MATH_FACTS : (safeCfg.subject === 'vocab' ? DEFAULT_VOCAB_ENTRIES : DEFAULT_PHONICS_WORDS)), seed: cleanStr(safeCfg.seed || 'wordwright-1', 40), title: cleanStr(safeCfg.title || "Wordwright's Cottage Trail", 64), learner: cleanStr(safeCfg.learner || 'Explorer', 40), homeLang: HOME_ENCOURAGEMENT[safeCfg.homeLang] ? safeCfg.homeLang : '', pictures: pics, audioClips: auds };
    var cfgJson = JSON.stringify(payload).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
    var modSrc = (storyTrailModule.toString() + '\nstoryTrailModule(typeof window !== "undefined" ? window : globalThis);').replace(/<\/script/gi, '<\\/script');
    var css = 'body{font-family:Georgia,serif;background:#efe6d1;color:#2b2118;margin:0;padding:16px;}main{max-width:860px;margin:0 auto;}h1{margin:0 0 4px;font-size:1.5rem;}.sub{margin:0 0 12px;font-size:.9rem;color:#5a4636;}.st-shell{--st-bg:#f8f1df;--st-card:#fffdf6;--st-ink:#2b2118;--st-muted:#5a4636;--st-accent:#3f6e54;--st-accent-ink:#fffdf8;--st-border:#4a3828;background:var(--st-bg);color:var(--st-ink);border:2px solid var(--st-border);border-radius:12px;padding:16px;}.st-shell[data-st-calm="1"]{filter:saturate(.45);background:#f4f3ee;}.st-shell[data-st-large-print="1"]{font-size:1.2rem;}.st-sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;}.st-hud,.st-hud-meta,.st-hud-toggles,.st-btn-row,.st-room-tabs,.st-customize-bar,.st-wish-bar,.st-map-ribbon,.st-sound-boxes,.st-math-visual-wrap,.st-visitor-row,.st-word-chips{display:flex;flex-wrap:wrap;gap:8px;align-items:center;}.st-custom-group{display:inline-flex;flex-wrap:wrap;align-items:center;gap:6px;}.st-word-wall{margin-top:10px;padding-top:8px;border-top:1px solid #cbbda2;}.st-word-chip{display:inline-block;padding:2px 9px;border-radius:999px;background:#ece0c6;border:1px solid #9f8a6b;font-family:system-ui,sans-serif;font-size:.78rem;font-weight:600;}.st-companion-greet-btn{background:transparent;border:0;padding:0;cursor:pointer;border-radius:10px;line-height:0;}.st-companion-quip{margin:4px 0;padding:4px 10px;border-radius:8px;background:#f5e6c4;border:1px solid #b59969;font-family:system-ui,sans-serif;font-size:.88rem;font-weight:600;color:#2b2118;}.st-visitor-svg{flex:0 0 auto;}.st-errand-summary{margin:6px 0;padding:8px 12px;border:1.5px solid #4b6b50;border-radius:8px;background:#d9e6d5;font-family:system-ui,sans-serif;font-size:.88rem;color:#233d28;}.st-album{margin-bottom:12px;padding:12px;border:2px solid var(--st-border);border-radius:10px;background:#fbf4e2;}.st-album-group-title{margin:8px 0 4px;font-family:system-ui,sans-serif;font-size:.86rem;font-weight:700;color:#5a4636;}.st-album-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(175px,1fr));gap:8px;}.st-album-card{display:flex;align-items:center;gap:8px;padding:6px 8px;border:1.5px solid var(--st-border);border-radius:8px;background:#fffdf8;font-family:system-ui,sans-serif;font-size:.8rem;}.st-album-locked{border-style:dashed;background:#f2ead8;color:#5a4636;}.st-album-badge{display:inline-block;margin-top:2px;padding:1px 6px;border-radius:999px;background:#ece0c6;border:1px solid #9f8a6b;font-size:.7rem;font-weight:700;}.st-wish-bar{margin-bottom:8px;padding:6px 10px;border:1px solid #cbbda2;border-radius:8px;background:#fbf4e2;font-family:system-ui,sans-serif;font-size:.82rem;}.st-vocab-scaffold{margin:8px 0 4px;padding:8px 12px;border:1.5px solid var(--st-border);border-inline-start:4px solid var(--st-accent);border-radius:6px;background:#fbf6ea;font-family:system-ui,sans-serif;font-size:.9rem;}.st-hud{justify-content:space-between;margin-bottom:12px;padding-bottom:8px;border-bottom:1px solid #cbbda2;}.st-pill,.st-map-stop{background:#ece0c6;border:1px solid #9f8a6b;border-radius:999px;padding:3px 10px;font-family:system-ui,sans-serif;font-size:.82rem;font-weight:600;}.st-chapter-pill{display:inline-block;margin-bottom:6px;background:#f3dfaa;border-color:#7c5b28;color:#3b281b;}.st-map-ribbon{margin-bottom:8px;}.st-map-stop[data-st-map-state="active"]{background:var(--st-accent);color:var(--st-accent-ink);border-color:var(--st-border);}.st-map-stop[data-st-map-state="done"]{background:#d9e6d5;border-color:#4b6b50;color:#233d28;}.st-story-beat{margin:4px 0 8px;font-family:system-ui,sans-serif;font-size:.88rem;font-style:italic;color:#5a4636;}.st-sound-boxes,.st-math-visual-wrap{margin:6px 0 2px;font-family:system-ui,sans-serif;}.st-math-visual-svg{display:block;max-width:280px;height:auto;border:1.5px solid var(--st-border);border-radius:8px;}.st-sound-caption{font-size:.82rem;font-weight:700;color:#5a4636;}.st-sound-tile{display:inline-flex;align-items:center;justify-content:center;min-width:2rem;padding:4px 8px;border:2px solid var(--st-border);border-radius:6px;background:#fffdf8;font-weight:700;font-size:1.05rem;}.st-sound-tile-diff{background:#f7dfb0;border-color:#9b5630;}.st-btn,.st-toggle-btn,.st-choice,.st-room-tab,.st-audio-btn,.st-mini-pill{font-family:system-ui,sans-serif;border:2px solid var(--st-border);border-radius:8px;background:var(--st-card);color:var(--st-ink);cursor:pointer;padding:7px 12px;font-weight:600;}.st-mini-pill{font-size:.78rem;padding:4px 9px;border-radius:999px;}.st-btn-primary,.st-toggle-btn[aria-pressed="true"],.st-room-tab[aria-pressed="true"],.st-mini-pill[aria-pressed="true"]{background:var(--st-accent);color:var(--st-accent-ink);}.st-room-tab{border-radius:999px;}.st-room-tab:disabled{opacity:.65;cursor:not-allowed;}.st-cottage-header,.st-dialog,.st-reward-box,.st-interlude{display:flex;flex-wrap:wrap;align-items:center;gap:12px;background:var(--st-card);border:2px solid var(--st-border);border-radius:10px;padding:12px;margin-bottom:12px;}.st-interlude{background:#fbf4e2;}.st-speech{flex:1 1 240px;}.st-svg-wrap{border:2px solid var(--st-border);border-radius:10px;overflow:hidden;background:#e5d8bc;}.st-scene-svg{display:block;width:100%;height:auto;}.st-choices{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin:12px 0;}.st-choices-4{grid-template-columns:repeat(2,minmax(0,1fr));}@media(max-width:380px){.st-choices-4{grid-template-columns:1fr;}}.st-choice{display:flex;align-items:center;gap:8px;min-height:54px;font-size:1.05rem;background:#efe5cf;text-align:left;}.st-choice-key{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;width:1.45rem;height:1.45rem;border-radius:5px;border:1.5px solid var(--st-border);background:rgba(255,253,246,.85);font-size:.78rem;font-weight:700;color:var(--st-ink);}.st-choice-label{flex:1 1 auto;text-align:center;}.st-choice-brook{border-radius:22px 16px;background:#d9dfd6;}.st-choice-train{background:#d7e1e6;}.st-choice-crates{background:#e5c69a;}.st-choice-garden{background:#e4e9d3;}.st-choice-lantern{background:#f7e6b2;}.st-masked-word,.st-crate-card{display:inline-block;padding:6px 14px;border:2px solid var(--st-border);border-radius:8px;background:#f5e6c4;font-size:1.3rem;font-weight:700;margin-bottom:6px;}.st-plaque,.st-journal{margin-top:12px;padding:12px;border:2px solid var(--st-border);border-radius:10px;background:#fbf4e2;}.st-journal-summary{margin:0 0 6px;font-family:system-ui,sans-serif;font-size:.86rem;font-weight:700;color:#5a4636;}.st-bilingual-line{margin:4px 0;font-family:system-ui,sans-serif;font-size:.9rem;font-style:italic;color:#4a3828;}.st-zone{cursor:pointer;}.st-zone[data-st-selected="1"] rect:first-child{stroke:#3f6e54;stroke-width:3;}.st-zone-label{font-family:system-ui,sans-serif;font-size:12px;font-weight:700;fill:#3b281b;pointer-events:none;}@keyframes st-fade-rise{from{opacity:.25;transform:translateY(4px);}to{opacity:1;transform:translateY(0);}}@keyframes st-flame{0%,100%{transform:scaleY(1);}50%{transform:scaleY(1.06);}}@keyframes st-bob{0%,100%{transform:translateY(0);}50%{transform:translateY(-2px);}}@keyframes st-sway{0%,100%{transform:rotate(-1deg);}50%{transform:rotate(1deg);}}@keyframes st-glow{0%,100%{opacity:.85;}50%{opacity:1;}}@keyframes st-puff{0%,100%{transform:translate(0,0);opacity:.7;}50%{transform:translate(4px,-3px);opacity:.45;}}@keyframes st-water{0%,100%{transform:translateX(0);}50%{transform:translateX(5px);}}@keyframes st-twinkle{0%,100%{opacity:.95;}50%{opacity:.5;}}.st-dialog,.st-reward-box,.st-interlude,.st-plaque,.st-album{animation:st-fade-rise 240ms ease-out 1;}.st-anim-flame{transform-box:fill-box;transform-origin:center bottom;animation:st-flame 2.8s ease-in-out infinite;}.st-anim-bob{animation:st-bob 4.2s ease-in-out infinite;}.st-anim-sway{transform-box:fill-box;transform-origin:center bottom;animation:st-sway 4.6s ease-in-out infinite;}.st-anim-glow{animation:st-glow 3.4s ease-in-out infinite;}.st-anim-puff{animation:st-puff 4s ease-in-out infinite;}.st-anim-water{animation:st-water 4.8s ease-in-out infinite;}.st-anim-twinkle{animation:st-twinkle 3.6s ease-in-out infinite;}.st-shell[data-st-reduced-motion="1"] *,.st-shell[data-st-calm="1"] *{transition:none!important;animation:none!important;}@media(prefers-reduced-motion:reduce){.st-shell *{transition:none!important;animation:none!important;}}';
    var boot = '(function(){var cfg=' + cfgJson + ';var api=window.AlloPacketStoryTrail;if(!api)return;function dl(n,t,m){try{var b=new Blob([t],{type:m}),u=URL.createObjectURL(b),a=document.createElement("a");a.href=u;a.download=n;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u);},1200);}catch(_){}}var ctrl=api.mountStoryTrail(document.getElementById("st-student-app"),{initialConfig:cfg,onExportResult:function(r){dl("Packets-story-trail-result.json",JSON.stringify(r,null,2),"application/json;charset=utf-8");}});var p=document.getElementById("st-dl-postcard");if(p)p.addEventListener("click",function(){dl("Packets-cottage-postcard.html",ctrl.getPostcardHtml(),"text/html;charset=utf-8");});})();';
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data:; media-src data:; connect-src \'none\'; form-action \'none\'; base-uri \'none\'"><meta name="referrer" content="no-referrer"><title>' + escHtml(payload.title) + '</title><style>' + css + '</style></head><body><main><h1>' + escHtml(payload.title) + '</h1><p class="sub">Wordwright\'s Cottage offline practice trail &middot; Zero AI &middot; Zero network &middot; No account</p><div id="st-student-app"></div><div class="st-foot-row"><button type="button" id="st-dl-postcard" class="st-btn">Download Cottage Postcard (.html)</button></div></main><script>' + modSrc + '</script><script>' + boot + '</script></body></html>';
  }

  function mountStoryTrail(container, opts) {
    if (!container || typeof container.ownerDocument === 'undefined') return null;
    var doc = container.ownerDocument, win = doc.defaultView || (typeof window !== 'undefined' ? window : null);
    var options = opts && typeof opts === 'object' ? opts : {};
    var cottage = loadCottageState(win);
    var currentConfig = Object.assign({ subject: 'phonics', words: DEFAULT_PHONICS_WORDS.slice(), seed: 'wordwright-1', learner: 'Explorer', title: 'Brook Trail Errand', homeLang: '' }, options.initialConfig || {});
    var run = createStoryRun(Object.assign({}, currentConfig, { unlockedIds: cottage.unlockedIds, previousRoute: cottage.lastRoute }));
    var view = 'cottage', activeRoom = 'cottage', sceneIdx = 0, trialIdx = 0, showJournal = false, showAlbum = false, inInterlude = false;
    var activeQueue = [], satchel = [], satchelSet = Object.create(null), records = [], trialResponses = [];
    var trialStartMs = 0, runStartMs = 0, lastResult = null, lastSummary = null, pendingItemId = '', pendingMeta = null, selectedPlaqueZone = '', feedbackText = '', pipPose = 'curious', bilingualNote = '', companionQuipIdx = -1, companionQuipText = '', trialHintUsed = false;
    var udl = { calm: false, reducedMotion: false, largePrint: false, sound: true, readAloud: false };

    container.textContent = '';
    var rootEl = htmlEl(doc, 'div', 'st-shell');
    var liveEl = htmlEl(doc, 'div', 'st-sr-only'); liveEl.setAttribute('role', 'status'); liveEl.setAttribute('aria-live', 'polite');
    var topBar = htmlEl(doc, 'div', 'st-hud'), stage = htmlEl(doc, 'div', 'st-stage');
    rootEl.appendChild(topBar); rootEl.appendChild(stage); rootEl.appendChild(liveEl);
    container.appendChild(rootEl);

    function announce(msg) { liveEl.textContent = ''; liveEl.textContent = String(msg || ''); }
    function maybeChime(kind) { if (udl.sound && !udl.calm) playChime(win, kind); }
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
      [['sound', 'Sound'], ['readAloud', 'Read aloud'], ['calm', 'Calm paper'], ['reducedMotion', 'Reduced motion'], ['largePrint', 'Large print']].forEach(function (pair) {
        var btn = htmlEl(doc, 'button', 'st-toggle-btn', pair[1]); btn.type = 'button';
        btn.setAttribute('data-st-udl', pair[0]); btn.setAttribute('aria-pressed', udl[pair[0]] ? 'true' : 'false');
        btn.addEventListener('click', function () { udl[pair[0]] = !udl[pair[0]]; btn.setAttribute('aria-pressed', udl[pair[0]] ? 'true' : 'false'); applyUdlAttrs(); announce(pair[1] + (udl[pair[0]] ? ' on' : ' off')); if (pair[0] === 'readAloud' && view === 'trail' && stage.querySelector('[data-st-choice]')) render(); });
        toggles.appendChild(btn);
      });
      topBar.appendChild(toggles);
    }

    function startTrail() {
      view = 'trail'; sceneIdx = 0; trialIdx = 0; satchel = []; satchelSet = Object.create(null); records = []; trialResponses = []; feedbackText = ''; bilingualNote = ''; companionQuipText = ''; trialHintUsed = false; pipPose = 'curious'; showJournal = false; showAlbum = false; inInterlude = false;
      runStartMs = Date.now(); trialStartMs = runStartMs; activeQueue = run.scenes[0].trials.slice();
      announce('Started ' + run.scenes[0].title); render();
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
      var greetBtn = htmlEl(doc, 'button', 'st-companion-greet-btn');
      greetBtn.type = 'button';
      greetBtn.setAttribute('data-st-companion-greet', '1');
      greetBtn.setAttribute('aria-label', 'Say hello to ' + compObj.name);
      greetBtn.appendChild(buildCompanionSvg(doc, cottage.companion, pendingItemId ? 'cheering' : 'cozy'));
      greetBtn.addEventListener('click', function () {
        var list = COMPANION_QUIPS[cottage.companion] || COMPANION_QUIPS.pip;
        companionQuipIdx = (companionQuipIdx + 1) % list.length;
        companionQuipText = list[companionQuipIdx];
        maybeChime('step');
        if (udl.readAloud) speakOfflineText(win, companionQuipText);
        announce(compObj.name + ' says: ' + companionQuipText);
        render();
      });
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
      if (!pendingItemId) appendBilingual(bubble, 'greet');
      if (!pendingItemId && run.visitor) {
        var vRow = htmlEl(doc, 'div', 'st-visitor-row');
        vRow.appendChild(buildVisitorSvg(doc, run.visitor.id));
        vRow.appendChild(htmlEl(doc, 'p', 'st-visitor-note', 'Today\'s visitor: ' + run.visitor.name + ' ' + run.visitor.note));
        bubble.appendChild(vRow);
      }
      if (lastSummary) {
        var sumBox = htmlEl(doc, 'div', 'st-errand-summary');
        sumBox.setAttribute('data-st-errand-summary', '1');
        var sumMsg = 'Walked ' + run.route.length + ' stops · ' + lastSummary.firstTryCount + ' of ' + lastSummary.totalCount + ' solved on the first try.';
        if (lastSummary.missedWords.length) sumMsg += ' Campfire words practiced: ' + lastSummary.missedWords.join(', ') + '.';
        sumBox.appendChild(htmlEl(doc, 'span', '', sumMsg));
        if (!pendingItemId && lastSummary.missedWords.length) {
          var firmBtn = htmlEl(doc, 'button', 'st-btn', 'Practice campfire words next');
          firmBtn.type = 'button';
          firmBtn.setAttribute('data-st-action', 'practice-firmup');
          firmBtn.addEventListener('click', function () {
            var focus = lastSummary.missedWords.slice();
            (Array.isArray(run.words) ? run.words : []).forEach(function (w) { if (focus.length < 4 && focus.indexOf(w) < 0) focus.push(w); });
            currentConfig = Object.assign({}, currentConfig, { words: focus, seed: 'firmup-' + cottage.day });
            run = createStoryRun(Object.assign({}, currentConfig, { unlockedIds: cottage.unlockedIds, previousRoute: cottage.lastRoute }));
            startTrail();
          });
          sumBox.appendChild(firmBtn);
        }
        bubble.appendChild(sumBox);
      }
      var ctaRow = htmlEl(doc, 'div', 'st-btn-row');
      if (!pendingItemId) {
        var goBtn = htmlEl(doc, 'button', 'st-btn st-btn-primary', "Step out: Start Today's Errand");
        goBtn.type = 'button'; goBtn.setAttribute('data-st-action', 'start-trail'); goBtn.addEventListener('click', startTrail); ctaRow.appendChild(goBtn);
      } else {
        var tItem = ITEM_BY_ID[pendingItemId];
        var placeQuick = htmlEl(doc, 'button', 'st-btn st-btn-primary', 'Place in ' + ZONE_BY_ID[tItem.zone].label);
        placeQuick.type = 'button'; placeQuick.setAttribute('data-st-action', 'place-pending'); placeQuick.addEventListener('click', function () { placePendingItem(tItem.zone); }); ctaRow.appendChild(placeQuick);
      }
      var journalBtn = htmlEl(doc, 'button', 'st-btn', 'Trail Journal (' + cottage.log.length + ')');
      journalBtn.type = 'button'; journalBtn.setAttribute('data-st-action', 'toggle-journal'); journalBtn.setAttribute('aria-pressed', showJournal ? 'true' : 'false');
      journalBtn.addEventListener('click', function () { showJournal = !showJournal; if (showJournal) showAlbum = false; render(); }); ctaRow.appendChild(journalBtn);
      var albumBtn = htmlEl(doc, 'button', 'st-btn', 'Craft Album (' + (cottage.unlockedIds || []).length + '/' + CRAFT_ITEMS.length + ')');
      albumBtn.type = 'button'; albumBtn.setAttribute('data-st-action', 'toggle-album'); albumBtn.setAttribute('aria-pressed', showAlbum ? 'true' : 'false');
      albumBtn.addEventListener('click', function () { showAlbum = !showAlbum; if (showAlbum) showJournal = false; render(); }); ctaRow.appendChild(albumBtn);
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
        if (!cottage.log.length) jBox.appendChild(htmlEl(doc, 'p', 'st-copy', 'No completed errands yet. Step outside to record your first trip!'));
        else {
          var ul = htmlEl(doc, 'ul', 'st-journal-list');
          cottage.log.forEach(function (entry) { ul.appendChild(htmlEl(doc, 'li', '', 'Day ' + entry.day + ' · ' + entry.title + ' (' + entry.subject + ') — crafted ' + entry.itemName + ' · ' + entry.firstTryPct + '% first-try')); });
          jBox.appendChild(ul);
        }
        var craftedWords = collectCottageWords(cottage);
        if (craftedWords.length) {
          var ww = htmlEl(doc, 'div', 'st-word-wall');
          ww.setAttribute('data-st-word-wall', '1');
          ww.appendChild(htmlEl(doc, 'p', 'st-journal-summary', 'Crafted in your cottage (' + craftedWords.length + '):'));
          var chips = htmlEl(doc, 'div', 'st-word-chips');
          craftedWords.forEach(function (cw) { chips.appendChild(htmlEl(doc, 'span', 'st-word-chip', cw)); });
          ww.appendChild(chips);
          var reviewable = craftedWords.filter(function (w) { return /^[a-z'-]{2,24}$/i.test(w); });
          if (reviewable.length >= 4) {
            var revRow = htmlEl(doc, 'div', 'st-btn-row');
            var revBtn = htmlEl(doc, 'button', 'st-btn st-btn-primary', 'Review from my cottage');
            revBtn.type = 'button';
            revBtn.setAttribute('data-st-action', 'review-cottage-words');
            revBtn.addEventListener('click', function () {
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
        var placedIds = Object.create(null);
        Object.keys(cottage.placed || {}).forEach(function (zk) { if (cottage.placed[zk] && cottage.placed[zk].itemId) placedIds[cottage.placed[zk].itemId] = true; });
        var roomMeta = [['cottage', 'Inside Cottage'], ['porch', 'Front Porch'], ['observatory', 'Attic Observatory']];
        roomMeta.forEach(function (pair) {
          var rKey = pair[0], rLabel = pair[1];
          aBox.appendChild(htmlEl(doc, 'p', 'st-album-group-title', rLabel));
          var grid = htmlEl(doc, 'div', 'st-album-grid');
          CRAFT_ITEMS.filter(function (it) { return it.room === rKey; }).forEach(function (it) {
            var unlockedItem = (cottage.unlockedIds || []).indexOf(it.id) >= 0;
            var card = htmlEl(doc, 'div', 'st-album-card' + (unlockedItem ? '' : ' st-album-locked'));
            if (!unlockedItem) card.setAttribute('data-st-album-locked', '1');
            else card.appendChild(buildCharmSvg(doc, it.charm, 24));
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

      var tabs = htmlEl(doc, 'div', 'st-room-tabs'); tabs.setAttribute('role', 'group'); tabs.setAttribute('aria-label', 'Choose cottage room');
      [['cottage', 'Inside Cottage (' + indoorCount + '/6)', true], ['porch', porchOpen ? ('Front Porch (' + porchCount + '/6)') : ('Front Porch (' + Math.min(3, indoorCount) + '/3 inside)'), porchOpen], ['observatory', obsOpen ? ('Observatory (' + obsCount + '/6)') : ('Observatory (' + Math.min(6, totalCount) + '/6 total)'), obsOpen]].forEach(function (spec) {
        var b = htmlEl(doc, 'button', 'st-room-tab', spec[1]); b.type = 'button';
        b.setAttribute('data-st-room', spec[0]); b.setAttribute('aria-pressed', activeRoom === spec[0] ? 'true' : 'false'); b.disabled = !spec[2];
        b.addEventListener('click', function () { if (spec[2]) { activeRoom = spec[0]; selectedPlaqueZone = ''; render(); } });
        tabs.appendChild(b);
      });
      stage.appendChild(tabs);

      var svgWrap = htmlEl(doc, 'div', 'st-svg-wrap');
      var zoneHandlers = {
        selectedZoneId: selectedPlaqueZone,
        companionId: cottage.companion,
        onZoneClick: function (zoneId) {
          if (pendingItemId && ITEM_BY_ID[pendingItemId].zone === zoneId) { placePendingItem(zoneId); return; }
          if (cottage.placed[zoneId]) { selectedPlaqueZone = zoneId; render(); announce('Opened memory plaque for ' + ITEM_BY_ID[cottage.placed[zoneId].itemId].name); return; }
          var storedHere = CRAFT_ITEMS.filter(function (cand) { return cand.zone === zoneId && cottage.unlockedIds.indexOf(cand.id) >= 0; });
          if (storedHere.length) { selectedPlaqueZone = zoneId; render(); announce('Opened storage for ' + ZONE_BY_ID[zoneId].label); }
        }
      };
      if (activeRoom === 'observatory' && obsOpen) svgWrap.appendChild(buildObservatorySvg(doc, activeWeather(), cottage.placed, pendingItemId, zoneHandlers, cottage.wallPalette));
      else if (activeRoom === 'porch' && porchOpen) svgWrap.appendChild(buildPorchSvg(doc, activeWeather(), cottage.placed, pendingItemId, zoneHandlers));
      else svgWrap.appendChild(buildCottageSvg(doc, activeWeather(), cottage.placed, pendingItemId, zoneHandlers, cottage.wallPalette));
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
          currentConfig = Object.assign({}, currentConfig, { words: rec.words.slice(), seed: rec.seed || 'replay-' + cottage.day });
          run = createStoryRun(Object.assign({}, currentConfig, { unlockedIds: cottage.unlockedIds, previousRoute: cottage.lastRoute }));
          if (typeof options.onReplayWords === 'function') options.onReplayWords(rec);
          startTrail();
        });
        prow.appendChild(replayBtn);
        if (udl.readAloud) {
          var readPlaqueBtn = htmlEl(doc, 'button', 'st-audio-btn', 'Read plaque words');
          readPlaqueBtn.type = 'button'; readPlaqueBtn.setAttribute('data-st-read-plaque', '1');
          readPlaqueBtn.addEventListener('click', function () {
            speakOfflineText(win, item.name + '. Crafted with: ' + (rec.words && rec.words.length ? rec.words.join(', ') : 'Starter set'));
            announce('Read plaque for ' + item.name);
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
      var itemId = pendingItemId, meta = pendingMeta || { words: run.words.slice(0, 24), title: run.title, seed: run.seedRaw, firstTryPct: 100 };
      cottage.placed[zoneId] = { itemId: itemId, zone: zoneId, words: (meta.words || []).slice(0, 24), title: meta.title || run.title, seed: String(meta.seed || run.seedRaw), day: cottage.day };
      if (cottage.unlockedIds.indexOf(itemId) < 0) cottage.unlockedIds.push(itemId);
      cottage.log = [{ day: cottage.day, date: new Date().toISOString().slice(0, 10), title: meta.title || run.title, subject: run.subject, firstTryPct: Math.max(0, Math.min(100, Number(meta.firstTryPct) || 0)), itemName: ITEM_BY_ID[itemId].name, seed: String(meta.seed || run.seedRaw) }].concat(cottage.log || []).slice(0, MAX_JOURNAL);
      cottage.lastRoute = run.route.slice();
      cottage.day += 1; saveCottageState(win, cottage); maybeChime('place');
      activeRoom = ZONE_BY_ID[zoneId] ? ZONE_BY_ID[zoneId].room : 'cottage';
      pendingItemId = ''; pendingMeta = null; selectedPlaqueZone = zoneId;
      var nextCfg = Object.assign({}, currentConfig, { seed: String(currentConfig.seed).replace(/-\d+$/, '') + '-' + cottage.day });
      delete nextCfg.route; delete nextCfg.stop1; delete nextCfg.stop2;
      currentConfig = nextCfg;
      run = createStoryRun(Object.assign({}, currentConfig, { unlockedIds: cottage.unlockedIds, previousRoute: cottage.lastRoute }));
      announce('Placed ' + ITEM_BY_ID[itemId].name + ' in ' + ZONE_BY_ID[zoneId].label + '!'); render();
    }

    function finishRun() {
      var now = Date.now();
      lastResult = buildTakeHomeResult({ run: run, records: records, startedAt: new Date(runStartMs || now).toISOString(), finishedAt: new Date(now).toISOString(), durationMs: Math.max(0, now - (runStartMs || now)) });
      var firstOk = records.filter(function (r) { return r.firstTry; }).length;
      var missedWords = [], seenMiss = Object.create(null);
      records.forEach(function (r) { if (!r.firstTry && r.word && !seenMiss[r.word] && missedWords.length < 8) { seenMiss[r.word] = true; missedWords.push(r.word); } });
      lastSummary = { firstTryCount: firstOk, totalCount: records.length, missedWords: missedWords, title: run.title, subject: run.subject };
      pendingItemId = run.reward.id;
      pendingMeta = { words: run.words.slice(0, 24), title: run.title, seed: run.seedRaw, firstTryPct: records.length ? Math.round((firstOk / records.length) * 100) : 100, summary: lastSummary };
      activeRoom = run.reward.room || 'cottage'; view = 'cottage'; inInterlude = false; pipPose = 'cheering'; satchel = []; satchelSet = Object.create(null); maybeChime('complete');
      if (typeof options.onRunComplete === 'function') options.onRunComplete(lastResult, run, cottage);
      announce('Errand complete! You earned ' + run.reward.name + '.'); render();
    }

    function advanceTrial() {
      trialResponses = []; trialStartMs = Date.now(); feedbackText = ''; bilingualNote = ''; trialHintUsed = false; trialIdx += 1;
      if (trialIdx >= activeQueue.length) {
        if (sceneIdx + 1 >= run.scenes.length) { finishRun(); return; }
        sceneIdx += 1;
        var nextScene = run.scenes[sceneIdx]; activeQueue = nextScene.trials.slice();
        if (nextScene.id === 'lantern' && satchel.length) {
          satchel.slice(0, 2).forEach(function (missed) { activeQueue.push(Object.assign({}, missed, { scene: 'lantern', firmUp: true, prompt: 'Campfire firm-up: ' + missed.prompt })); });
        }
        trialIdx = 0; pipPose = 'cheering'; inInterlude = true; announce('Finished stop — ready for ' + nextScene.title);
      }
      render();
    }

    function handleAnswer(choiceVal, btnEl) {
      var scene = run.scenes[sceneIdx], trial = activeQueue[trialIdx]; if (!trial) return;
      trialResponses.push(String(choiceVal));
      if (String(choiceVal) !== String(trial.target)) {
        pipPose = 'thinking'; maybeChime('wobble');
        if (btnEl && btnEl.classList) btnEl.classList.add('st-wobble');
        if (!trial.firmUp && !satchelSet[trial.word]) { satchelSet[trial.word] = true; satchel.push(Object.assign({}, trial)); }
        var isPhonicsWord = run.subject === 'phonics' && (scene.id === 'brook' || scene.id === 'train' || scene.id === 'garden');
        var contrastInfo = isPhonicsWord ? findContrastInfo(trial.target, String(choiceVal)) : { note: trial.hint, diffIdx: -1 };
        feedbackText = 'Gentle try again: ' + (contrastInfo.note || trial.hint) + " Tucked into your satchel for a campfire rematch!";
        bilingualNote = 'retry'; announce(feedbackText); renderHud();
        var fbEl = stage.querySelector('.st-feedback'); if (fbEl) fbEl.textContent = feedbackText;
        var boxHost = stage.querySelector('.st-feedback-boxes');
        if (boxHost) {
          boxHost.textContent = '';
          if (isPhonicsWord && /^[a-z'-]+$/i.test(String(choiceVal))) boxHost.appendChild(buildSoundBoxesEl(doc, String(choiceVal), 'retry', contrastInfo.diffIdx));
          else if (run.subject === 'math') appendMathVisual(doc, boxHost, trial.word, 'retry');
          else if (run.subject === 'vocab') boxHost.appendChild(buildVocabScaffoldEl(doc, trial, 'retry'));
        }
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
      stage.appendChild(buildSceneBackdropSvg(doc, scene.id, activeWeather(), { solved: trialIdx + 1, total: activeQueue.length }, cottage.companion));
      var rewardBox = htmlEl(doc, 'div', 'st-reward-box'); rewardBox.setAttribute('data-st-post-decode', '1');
      rewardBox.appendChild(buildCompanionSvg(doc, cottage.companion, 'cheering'));
      var rewardText = htmlEl(doc, 'div', 'st-speech');
      rewardText.appendChild(htmlEl(doc, 'h2', 'st-title', trial.word));
      rewardText.appendChild(htmlEl(doc, 'p', 'st-copy', feedbackText));
      if (run.subject === 'phonics' && /^[a-z'-]+$/i.test(String(trial.word))) rewardText.appendChild(buildSoundBoxesEl(doc, trial.word, 'solved', -1));
      else if (run.subject === 'math') appendMathVisual(doc, rewardText, trial.word, 'solved');
      else if (run.subject === 'vocab') rewardText.appendChild(buildVocabScaffoldEl(doc, trial, 'solved'));
      if (udl.readAloud) {
        var readSolved = htmlEl(doc, 'button', 'st-audio-btn', 'Read word');
        readSolved.type = 'button'; readSolved.setAttribute('data-st-read-clue', '1');
        readSolved.addEventListener('click', function () { speakOfflineText(win, trial.word); announce('Read aloud: ' + trial.word); });
        rewardText.appendChild(readSolved);
      }
      appendBilingual(rewardText, 'praise');
      if (trial.pictureAfter && safeImageUri(trial.pictureAfter)) { var img = doc.createElement('img'); img.className = 'st-post-pic'; img.src = safeImageUri(trial.pictureAfter); img.alt = trial.word; rewardText.appendChild(img); }
      else rewardText.appendChild(buildCharmSvg(doc, trial.charm, 36));
      var nextBtn = htmlEl(doc, 'button', 'st-btn st-btn-primary', (trialIdx + 1 >= activeQueue.length && sceneIdx + 1 >= run.scenes.length) ? 'Return to Cottage' : 'Continue');
      nextBtn.type = 'button'; nextBtn.setAttribute('data-st-action', 'next-trial'); nextBtn.addEventListener('click', advanceTrial);
      rewardText.appendChild(nextBtn); rewardBox.appendChild(rewardText); stage.appendChild(rewardBox);
      if (typeof nextBtn.focus === 'function') nextBtn.focus();
    }

    function renderTrail() {
      var scene = run.scenes[sceneIdx], trial = activeQueue[trialIdx]; if (!scene || !trial) { finishRun(); return; }
      stage.textContent = '';
      stage.appendChild(buildTrailMapRibbon(doc, run.route, sceneIdx));
      if (inInterlude) {
        var card = htmlEl(doc, 'div', 'st-interlude'); card.setAttribute('data-st-interlude', '1');
        card.appendChild(buildCompanionSvg(doc, cottage.companion, 'cheering'));
        var body = htmlEl(doc, 'div', 'st-speech');
        body.appendChild(htmlEl(doc, 'h2', 'st-title', 'Next Stop: ' + scene.title));
        body.appendChild(htmlEl(doc, 'p', 'st-copy', run.visitor ? (run.visitor.name + ' ' + (SCENE_STORY_BEATS[scene.id] || '')) : scene.subtitle));
        body.appendChild(htmlEl(doc, 'p', 'st-story-beat', satchel.length ? (satchel.length + ' item(s) tucked safely in your satchel for a campfire rematch.') : 'Your satchel is clear — onward down the trail!'));
        var goStop = htmlEl(doc, 'button', 'st-btn st-btn-primary', 'Walk to ' + scene.title);
        goStop.type = 'button'; goStop.setAttribute('data-st-action', 'enter-stop');
        goStop.addEventListener('click', function () { inInterlude = false; pipPose = 'curious'; trialStartMs = Date.now(); announce('Arrived at ' + scene.title); render(); });
        body.appendChild(goStop); card.appendChild(body); stage.appendChild(card);
        if (typeof goStop.focus === 'function') goStop.focus();
        return;
      }
      var progress = htmlEl(doc, 'div', 'st-scene-head');
      progress.appendChild(htmlEl(doc, 'h2', 'st-title', scene.title + ' (' + (trialIdx + 1) + ' of ' + activeQueue.length + ')'));
      progress.appendChild(htmlEl(doc, 'p', 'st-copy', scene.subtitle));
      if (run.visitor && SCENE_STORY_BEATS[scene.id]) progress.appendChild(htmlEl(doc, 'p', 'st-story-beat', run.visitor.name + ' ' + SCENE_STORY_BEATS[scene.id]));
      stage.appendChild(progress);
      stage.appendChild(buildSceneBackdropSvg(doc, scene.id, activeWeather(), { solved: trialIdx, total: activeQueue.length }, cottage.companion));
      var dialog = htmlEl(doc, 'div', 'st-dialog');
      var pipHost = htmlEl(doc, 'div', 'st-pip-host'); pipHost.appendChild(buildCompanionSvg(doc, cottage.companion, pipPose)); dialog.appendChild(pipHost);
      var bubble = htmlEl(doc, 'div', 'st-speech');
      if (trial.masked) bubble.appendChild(htmlEl(doc, 'div', 'st-masked-word', trial.masked));
      else if (scene.id === 'crates') bubble.appendChild(htmlEl(doc, 'div', 'st-crate-card', trial.word));
      bubble.appendChild(htmlEl(doc, 'p', 'st-prompt', trial.prompt));
      if (trial.audioUri && safeAudioUri(trial.audioUri)) {
        var audBtn = htmlEl(doc, 'button', 'st-audio-btn', 'Hear word'); audBtn.type = 'button'; audBtn.setAttribute('data-st-audio', '1');
        audBtn.addEventListener('click', function () {
          try { if (win && typeof win.Audio === 'function') { var clip = new win.Audio(safeAudioUri(trial.audioUri)); var pr = clip.play(); if (pr && typeof pr.catch === 'function') pr.catch(function () {}); } } catch (_) {}
          announce('Played audio for ' + trial.word);
        });
        bubble.appendChild(audBtn);
      }
      if (udl.readAloud) {
        var readClueBtn = htmlEl(doc, 'button', 'st-audio-btn', 'Read clue'); readClueBtn.type = 'button'; readClueBtn.setAttribute('data-st-read-clue', '1');
        readClueBtn.addEventListener('click', function () { speakOfflineText(win, trial.prompt); announce('Read clue aloud'); });
        bubble.appendChild(readClueBtn);
      }
      if (trial.firmUp) bubble.appendChild(htmlEl(doc, 'span', 'st-badge', 'Satchel firm-up'));
      dialog.appendChild(bubble); stage.appendChild(dialog);
      var grid = htmlEl(doc, 'div', 'st-choices st-choices-' + scene.id + ' st-choices-' + trial.choices.length);
      var labelsByBin = Object.create(null); if (scene.bins) scene.bins.forEach(function (b) { labelsByBin[b.id] = b.label; });
      trial.choices.forEach(function (choice, idx) {
        var btn = htmlEl(doc, 'button', 'st-choice st-choice-' + scene.id);
        btn.type = 'button'; btn.setAttribute('data-st-choice', String(choice)); btn.setAttribute('data-st-key', String(idx + 1));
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
        if (udl.readAloud) speakOfflineText(win, trial.hint || msg);
        var fbNow = stage.querySelector('.st-feedback');
        if (fbNow) { fbNow.textContent = msg; fbNow.setAttribute('data-st-hint-shown', '1'); }
        var bh = stage.querySelector('.st-feedback-boxes');
        if (bh) {
          bh.textContent = '';
          if (run.subject === 'math') appendMathVisual(doc, bh, trial.word, 'retry');
          else if (run.subject === 'vocab') bh.appendChild(buildVocabScaffoldEl(doc, trial, 'retry'));
        }
      });
      var homeBtn = htmlEl(doc, 'button', 'st-btn', 'Back to Cottage'); homeBtn.type = 'button'; homeBtn.addEventListener('click', function () { view = 'cottage'; render(); });
      backRow.appendChild(hintBtn); backRow.appendChild(homeBtn); stage.appendChild(backRow);
    }

    function render() { applyUdlAttrs(); renderHud(); if (view === 'trail') renderTrail(); else renderCottage(); }
    rootEl.addEventListener('keydown', function (ev) { if (view === 'trail' && /^[1-4]$/.test(ev.key)) { var btn = stage.querySelector('[data-st-key="' + ev.key + '"]'); if (btn) { ev.preventDefault(); btn.click(); } } });
    render();

    return {
      updateConfig: function (nextCfg) { currentConfig = Object.assign({}, currentConfig, nextCfg || {}); run = createStoryRun(Object.assign({}, currentConfig, { unlockedIds: cottage.unlockedIds, previousRoute: cottage.lastRoute })); view = 'cottage'; inInterlude = false; pendingItemId = ''; pendingMeta = null; feedbackText = ''; bilingualNote = ''; companionQuipText = ''; render(); return run; },
      startTrail: startTrail,
      importResultJson: function (rawText) {
        var res = importPacketResultToCottage(rawText, cottage); if (!res.ok) return res;
        pendingItemId = res.item.id; pendingMeta = { words: res.words, title: res.title, seed: res.seed, firstTryPct: 100 };
        activeRoom = res.item.room || 'cottage'; view = 'cottage'; inInterlude = false; selectedPlaqueZone = ''; pipPose = 'cheering'; maybeChime('complete');
        announce('Imported ' + res.title + '! Earned ' + res.item.name + '.'); render(); return res;
      },
      exportBackupJson: function () { return JSON.stringify(exportCottageBackup(cottage), null, 2); },
      importBackupJson: function (rawText) {
        var res = importCottageBackup(rawText); if (!res.ok) return res;
        cottage = res.cottage; saveCottageState(win, cottage);
        activeRoom = 'cottage'; inInterlude = false; pendingItemId = ''; pendingMeta = null; selectedPlaqueZone = ''; showJournal = false; showAlbum = false; companionQuipText = '';
        run = createStoryRun(Object.assign({}, currentConfig, { unlockedIds: cottage.unlockedIds, previousRoute: cottage.lastRoute }));
        announce('Restored cottage backup (Day ' + cottage.day + ').'); render(); return res;
      },
      getCottageState: function () { return loadCottageState(win); },
      getCurrentRun: function () { return run; },
      getLastResult: function () { return lastResult; },
      getPostcardHtml: function () { return buildCottagePostcardHtml(cottage, run); },
      getWorksheetHtml: function () { return buildTrailWorksheetHtml(run, cottage); },
      resetCottage: function () { cottage = normalizeCottageObj(null); saveCottageState(win, cottage); activeRoom = 'cottage'; inInterlude = false; pendingItemId = ''; pendingMeta = null; selectedPlaqueZone = ''; showJournal = false; showAlbum = false; companionQuipText = ''; lastSummary = null; run = createStoryRun(Object.assign({}, currentConfig, { unlockedIds: [] })); render(); }
    };
  }

  var api = {
    STORE_KEY: STORE_KEY, SCENE_ARCHETYPES: SCENE_ARCHETYPES, COMPANIONS: COMPANIONS, WALL_PALETTES: WALL_PALETTES,
    HOME_ENCOURAGEMENT: HOME_ENCOURAGEMENT, WEATHER_MOODS: WEATHER_MOODS, VILLAGE_VISITORS: VILLAGE_VISITORS,
    COTTAGE_CHAPTERS: COTTAGE_CHAPTERS, getCottageChapter: getCottageChapter,
    COTTAGE_ZONES: COTTAGE_ZONES, PORCH_ZONES: PORCH_ZONES, OBSERVATORY_ZONES: OBSERVATORY_ZONES, CRAFT_ITEMS: CRAFT_ITEMS,
    DEFAULT_PHONICS_WORDS: DEFAULT_PHONICS_WORDS, DEFAULT_MATH_FACTS: DEFAULT_MATH_FACTS, DEFAULT_VOCAB_ENTRIES: DEFAULT_VOCAB_ENTRIES,
    hashSeed: hashSeed, mulberry32: mulberry32, playChime: playChime, speakOfflineText: speakOfflineText, createStoryRun: createStoryRun,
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
