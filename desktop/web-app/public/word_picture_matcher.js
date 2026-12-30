(function (root, factory) {
  var api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    root.AlloWordPictureMatcher = api;
    root.AlloModules = root.AlloModules || {};
    root.AlloModules.WordPictureMatcher = api;
  }
}(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function (root) {
  'use strict';

  function nullMap(obj) { return Object.assign(Object.create(null), obj); }

  var IRREGULAR_BASES = nullMap({
    mice: 'mouse', geese: 'goose', feet: 'foot', teeth: 'tooth', children: 'child',
    men: 'man', women: 'woman', people: 'person',
    leaves: 'leaf', wolves: 'wolf', knives: 'knife', lives: 'life', halves: 'half',
    calves: 'calf', loaves: 'loaf', thieves: 'thief', shelves: 'shelf', scarves: 'scarf',
    ran: 'run', swam: 'swim', sang: 'sing', drank: 'drink', ate: 'eat', gave: 'give',
    took: 'take', made: 'make', wrote: 'write', rode: 'ride', drove: 'drive', flew: 'fly',
    grew: 'grow', threw: 'throw', knew: 'know', drew: 'draw', slept: 'sleep', swept: 'sweep',
    kept: 'keep', fed: 'feed', dug: 'dig', sat: 'sit', stood: 'stand', caught: 'catch',
    taught: 'teach', bought: 'buy', brought: 'bring', thought: 'think', fought: 'fight',
    found: 'find', won: 'win', built: 'build', sent: 'send', spent: 'spend', bent: 'bend',
    paid: 'pay', said: 'say', told: 'tell', sold: 'sell', held: 'hold', heard: 'hear',
    felt: 'feel', left: 'leave', lost: 'lose', met: 'meet', shot: 'shoot', chose: 'choose',
    froze: 'freeze', broke: 'break', spoke: 'speak', stole: 'steal', woke: 'wake',
    wore: 'wear', tore: 'tear', fell: 'fall', forgotten: 'forget', forgot: 'forget',
    begun: 'begin', began: 'begin', fallen: 'fall', taken: 'take', eaten: 'eat',
    driven: 'drive', written: 'write', spoken: 'speak', chosen: 'choose', frozen: 'freeze',
    broken: 'break', stolen: 'steal', worn: 'wear', torn: 'tear', shown: 'show',
    grown: 'grow', thrown: 'throw', drawn: 'draw', flown: 'fly', known: 'know',
    better: 'good', best: 'good', worse: 'bad', worst: 'bad'
  });

  var KNOWN_COMPOUND_PARTS = nullMap({
    rain: 1, snow: 1, sun: 1, moon: 1, star: 1, wind: 1, fire: 1, ice: 1, water: 1,
    earth: 1, sand: 1, rock: 1, wood: 1, tree: 1, leaf: 1, grass: 1, sea: 1, hill: 1,
    land: 1, river: 1, back: 1, flash: 1, note: 1, text: 1, chalk: 1, lunch: 1,
    play: 1, class: 1, bed: 1, home: 1, school: 1, book: 1, space: 1, flood: 1,
    wet: 1, dry: 1, wild: 1, green: 1, blue: 1, black: 1, white: 1, gold: 1,
    foot: 1, hand: 1, head: 1, ear: 1, eye: 1, tooth: 1, hair: 1, rail: 1
  });

  var CONCEPT_CUES = nullMap({
    // Science / Ecology / Earth
    photosynthesis: ['plant', 'leaf', 'sun', 'tree'],
    ecosystem: ['forest', 'tree', 'plant', 'earth'],
    habitat: ['tree', 'forest', 'nest', 'animal'],
    evaporation: ['rain', 'cloud', 'sun', 'water'],
    condensation: ['cloud', 'rain', 'water'],
    precipitation: ['rain', 'snow', 'cloud'],
    gravity: ['planet', 'earth', 'apple'],
    friction: ['wheel', 'road', 'car'],
    energy: ['sun', 'fire', 'battery', 'light'],
    molecule: ['science', 'water'],
    atom: ['science', 'star'],
    cell: ['science', 'circle'],
    organism: ['animal', 'plant', 'fish'],
    pollination: ['bee', 'flower'],
    germination: ['seed', 'plant', 'flower'],
    metamorphosis: ['butterfly', 'caterpillar'],
    migration: ['bird', 'fly'],
    hibernation: ['bear', 'sleep'],
    camouflage: ['frog', 'leaf'],
    predator: ['lion', 'owl', 'wolf'],
    prey: ['mouse', 'rabbit'],
    fossil: ['bone', 'rock', 'dinosaur'],
    mineral: ['rock', 'stone'],
    magma: ['volcano', 'fire'],
    lava: ['volcano', 'fire'],
    erosion: ['rock', 'river', 'water'],
    weathering: ['rock', 'rain', 'wind'],
    sediment: ['rock', 'sand', 'river'],
    glacier: ['ice', 'mountain', 'snow'],
    climate: ['sun', 'cloud', 'earth'],
    atmosphere: ['earth', 'sky', 'cloud'],
    orbit: ['planet', 'moon', 'sun'],
    solar: ['sun', 'planet'],
    lunar: ['moon', 'night'],
    eclipse: ['moon', 'sun'],
    constellation: ['star', 'night'],
    galaxy: ['star', 'moon', 'planet'],
    telescope: ['star', 'eye'],
    microscope: ['science', 'eye'],
    magnet: ['iron', 'metal', 'horse'],
    circuit: ['battery', 'light'],
    electricity: ['light', 'battery'],
    conductor: ['battery', 'light'],
    insulator: ['coat', 'glove'],
    thermometer: ['hot', 'cold'],
    temperature: ['hot', 'cold', 'sun'],
    density: ['water', 'rock'],
    volume: ['cup', 'bottle', 'box', 'bucket', 'mug', 'glass'],
    mass: ['rock', 'heavy'],
    matter: ['water', 'ice', 'rock'],
    solid: ['ice', 'rock', 'brick'],
    liquid: ['water', 'milk'],
    gas: ['cloud', 'balloon'],
    nutrition: ['food', 'fruit', 'apple'],
    digestion: ['food', 'eat'],
    respiration: ['breathe', 'air', 'lungs'],
    circulation: ['heart'],
    skeleton: ['bone', 'skull'],
    muscle: ['arm', 'strong'],
    neuron: ['brain', 'think'],
    vertebrate: ['bone', 'fish', 'dog'],
    invertebrate: ['butterfly', 'worm', 'spider'],
    amphibian: ['frog', 'water'],
    reptile: ['snake', 'turtle'],
    mammal: ['dog', 'cat', 'cow'],
    herbivore: ['cow', 'rabbit', 'leaf'],
    carnivore: ['lion', 'wolf', 'meat'],
    omnivore: ['bear', 'pig'],
    biodiversity: ['forest', 'animal', 'plant', 'earth'],
    adaptation: ['animal', 'bird', 'beak'],
    watershed: ['river', 'mountain', 'rain'],
    glaciation: ['ice', 'mountain', 'snow'],
    renewable: ['sun', 'wind', 'tree'],

    // ELA / Reading / Writing
    synonym: ['book', 'word', 'same'],
    antonym: ['opposite', 'book'],
    metaphor: ['book', 'write'],
    simile: ['book', 'write'],
    alliteration: ['letter', 'read'],
    narrator: ['read', 'speak', 'book'],
    character: ['person', 'face', 'book'],
    setting: ['house', 'forest', 'map'],
    conflict: ['fight', 'argue', 'shout', 'bad'],
    resolution: ['agree', 'smile', 'friend'],
    plot: ['book', 'story', 'read', 'write'],
    theme: ['book', 'idea', 'think', 'read'],
    summary: ['book', 'write', 'list'],
    inference: ['think', 'question'],
    evidence: ['book', 'tick', 'microscope', 'look'],
    claim: ['speak', 'point'],
    persuade: ['talk', 'speak'],
    inform: ['read', 'newspaper', 'book'],
    entertain: ['laugh', 'clown', 'smile', 'music'],
    fiction: ['book', 'dragon', 'magic'],
    nonfiction: ['book', 'globe', 'science'],
    biography: ['person', 'book'],
    autobiography: ['write', 'book'],
    poetry: ['write', 'book'],
    stanza: ['book', 'write'],
    rhyme: ['sing', 'book'],
    syllable: ['clap', 'speak', 'word', 'talk'],
    phoneme: ['ear', 'mouth', 'speak'],
    grapheme: ['letter', 'write'],
    morpheme: ['word', 'puzzle', 'write', 'read'],
    prefix: ['word', 'arrow', 'left', 'write'],
    suffix: ['word', 'arrow', 'right', 'write'],
    vocabulary: ['book', 'word', 'read'],
    fluency: ['read', 'clock'],
    comprehension: ['think', 'brain', 'read'],
    glossary: ['book', 'dictionary', 'word'],
    caption: ['picture', 'write'],
    diagram: ['map', 'draw'],
    illustration: ['paint', 'picture', 'draw'],
    context: ['book', 'read'],
    decode: ['read', 'letter', 'key'],
    blending: ['letter', 'mix', 'stir', 'read'],

    // Academic / Reasoning Verbs & Nouns
    analyze: ['think', 'look'],
    analyse: ['think', 'look'],
    compare: ['same', 'different'],
    contrast: ['different', 'opposite'],
    describe: ['write', 'talk'],
    explain: ['teach', 'talk'],
    evaluate: ['think', 'tick'],
    predict: ['think', 'question'],
    observe: ['eye', 'look'],
    measure: ['ruler', 'clock'],
    classify: ['sort', 'box'],
    categorize: ['sort', 'box'],
    sequence: ['number', 'arrow', 'count', 'table'],
    cause: ['arrow', 'fire'],
    effect: ['arrow', 'star'],
    solution: ['key', 'tick', 'light'],
    problem: ['question', 'puzzle', 'ask', 'think'],
    strategy: ['think', 'map'],
    method: ['list', 'book', 'sort', 'write'],
    hypothesis: ['think', 'question', 'science'],
    experiment: ['science', 'water'],
    conclusion: ['tick', 'book', 'answer', 'think'],
    data: ['number', 'list', 'table', 'count'],
    pattern: ['star', 'circle', 'square'],
    criterion: ['tick', 'list', 'sort', 'good'],
    criteria: ['tick', 'list', 'sort', 'good'],
    concept: ['think', 'brain'],
    factor: ['number', 'multiply', 'math', 'count'],
    function: ['work', 'machine'],
    process: ['arrow', 'work'],
    structure: ['house', 'bridge', 'brick'],
    system: ['earth', 'circle'],

    // Math & Numeracy
    addition: ['plus', 'add', 'number'],
    subtraction: ['minus', 'number', 'math', 'count'],
    multiplication: ['multiply', 'number', 'math', 'count'],
    division: ['divide', 'share', 'number'],
    fraction: ['half', 'cake', 'pie'],
    denominator: ['half', 'number', 'divide', 'math'],
    numerator: ['half', 'number', 'divide', 'math'],
    equation: ['equal', 'number', 'math', 'add'],
    perimeter: ['square', 'ruler'],
    area: ['square', 'ruler'],
    geometry: ['triangle', 'circle', 'square'],
    polygon: ['triangle', 'square', 'star'],
    angle: ['triangle', 'ruler', 'square', 'math'],
    vertex: ['triangle', 'point'],
    parallel: ['line', 'road'],
    perpendicular: ['cross', 'square'],
    symmetry: ['butterfly', 'mirror'],
    estimate: ['think', 'number'],
    average: ['number', 'middle'],
    median: ['middle', 'number'],
    probability: ['dice', 'coin'],
    percent: ['number', 'money'],
    decimal: ['point', 'number'],
    integer: ['number', 'count', 'math'],
    graph: ['line', 'number', 'table', 'math'],
    subitize: ['dice', 'dot', 'count', 'eye'],
    digit: ['number', 'count', 'math'],
    numeral: ['number', 'count', 'math'],

    // Social Studies & Civic Life
    community: ['house', 'school', 'people'],
    citizen: ['person', 'flag'],
    democracy: ['vote', 'people'],
    government: ['capitol', 'flag', 'vote'],
    constitution: ['book', 'write'],
    law: ['book', 'rule', 'judge', 'crown'],
    rights: ['hand', 'tick', 'judge', 'good'],
    responsibility: ['help', 'work'],
    culture: ['globe', 'music', 'food'],
    tradition: ['family', 'cake'],
    history: ['clock', 'book', 'castle'],
    timeline: ['clock', 'arrow', 'calendar'],
    geography: ['globe', 'map', 'mountain'],
    continent: ['globe', 'map'],
    hemisphere: ['globe', 'earth'],
    equator: ['globe', 'sun'],
    compass: ['map', 'arrow', 'compass', 'globe'],
    economy: ['money', 'shop'],
    trade: ['money', 'ship', 'give'],
    resource: ['tree', 'water'],
    agriculture: ['farm', 'tractor', 'plant', 'cow'],
    industry: ['factory', 'work'],
    transportation: ['bus', 'train', 'car'],
    communication: ['phone', 'talk', 'letter'],
    urban: ['city', 'house'],
    rural: ['farm', 'cow', 'tree'],
    suburban: ['house', 'car'],
    cardiovascular: ['heart', 'blood'],
    respiratory: ['lungs', 'air'],
    digestive: ['stomach', 'food'],
    nervous: ['brain', 'nerve'],
    skeletal: ['bone', 'skeleton'],
    muscular: ['muscle', 'arm'],
    meteorology: ['weather', 'cloud', 'wind'],
    astronomy: ['star', 'planet', 'telescope'],
    chemistry: ['beaker', 'atom', 'molecule', 'science'],
    mechanics: ['gear', 'lever', 'wheel'],
    landforms: ['mountain', 'river', 'valley'],

    // Everyday K-5 classroom & story cues (filling high-frequency gaps without touching pinned symbol review fixtures)
    happy: ['smile', 'star'],
    laughing: ['smile'],
    mom: ['woman', 'family'],
    dad: ['family'],
    gran: ['grandmother', 'woman', 'family'],
    box: ['present', 'square'],
    boxes: ['present', 'square'],
    hat: ['cap', 'crown'],
    chicken: ['bird', 'egg', 'farm'],
    chickens: ['bird', 'egg', 'farm'],
    climb: ['ladder', 'mountain'],
    kick: ['soccer', 'foot', 'ball'],
    brush: ['comb', 'broom'],
    clean: ['soap', 'broom'],
    feed: ['eat', 'food', 'bowl'],
    fold: ['paper', 'shirt'],
    blood: ['heart'],
    office: ['desk', 'computer'],
    ride: ['horse', 'bicycle', 'car'],
    track: ['train', 'road'],
    pet: ['dog', 'cat'],
    bow: ['ribbon'],
    chimp: ['monkey'],
    moonlight: ['moon', 'night'],
    athletic: ['run', 'jump', 'soccer'],
    giant: ['tall', 'monster'],
    switch: ['button'],
    realm: ['castle', 'crown'],
    cross: ['plus'],
    rich: ['crown', 'coin', 'money'],
    crack: ['egg', 'rock'],
    pop: ['balloon', 'corn'],
    clap: ['music', 'smile'],
    fight: ['fist', 'hit'],
    struggle: ['mountain', 'ladder'],
    gentle: ['butterfly', 'feather', 'heart'],
    luck: ['clover', 'star'],
    burst: ['star', 'balloon'],
    wipe: ['soap', 'towel', 'sponge'],
    shut: ['door', 'lock'],
    tap: ['water', 'drum']
  });

  var STOP_TOKENS = nullMap({
    a: 1, an: 1, and: 1, are: 1, as: 1, at: 1, be: 1, been: 1, being: 1,
    but: 1, by: 1, can: 1, did: 1, does: 1, each: 1, for: 1, form: 1,
    from: 1, had: 1, has: 1, have: 1, having: 1, her: 1, here: 1, his: 1,
    how: 1, in: 1, into: 1, is: 1, it: 1, its: 1, kind: 1, less: 1,
    like: 1, made: 1, make: 1, many: 1, may: 1, more: 1, most: 1, much: 1,
    must: 1, new: 1, no: 1, not: 1, now: 1, of: 1, often: 1, old: 1,
    on: 1, one: 1, only: 1, or: 1, other: 1, our: 1, out: 1, over: 1,
    part: 1, person: 1, place: 1, process: 1, quality: 1, said: 1, same: 1,
    see: 1, she: 1, small: 1, large: 1, big: 1, some: 1, someone: 1,
    something: 1, state: 1, such: 1, than: 1, that: 1, the: 1, their: 1,
    them: 1, then: 1, there: 1, these: 1, they: 1, thing: 1, things: 1,
    this: 1, those: 1, through: 1, to: 1, too: 1, two: 1, type: 1, under: 1,
    use: 1, used: 1, using: 1, very: 1, was: 1, way: 1, we: 1, well: 1,
    were: 1, what: 1, when: 1, where: 1, which: 1, who: 1, will: 1,
    with: 1, without: 1, would: 1, you: 1, your: 1, act: 1, action: 1,
    group: 1, able: 1, about: 1, above: 1, across: 1, after: 1, again: 1
  });

  // Extra vague/generic words ignored ONLY during free-text definition fallback
  // so abstract words do not inherit misleading concrete icons (e.g. "discrimination" -> "come", "grasp" -> "first").
  var DEF_STOP_TOKENS = nullMap({
    good: 1, bad: 1, hard: 1, soft: 1, first: 1, last: 1, next: 1, second: 1, third: 1,
    right: 1, left: 1, high: 1, low: 1, long: 1, short: 1, fast: 1, slow: 1, full: 1, empty: 1,
    open: 1, close: 1, near: 1, far: 1, early: 1, late: 1, free: 1, real: 1, true: 1, false: 1,
    sure: 1, clear: 1, strong: 1, weak: 1, easy: 1, heavy: 1, light: 1, dark: 1, deep: 1, wide: 1,
    flat: 1, sharp: 1, clean: 1, dirty: 1, front: 1, back: 1, top: 1, bottom: 1, side: 1, end: 1,
    start: 1, begin: 1, come: 1, coming: 1, came: 1, get: 1, getting: 1, got: 1, take: 1, taking: 1,
    took: 1, give: 1, giving: 1, gave: 1, go: 1, going: 1, went: 1, work: 1, works: 1, working: 1,
    watch: 1, watching: 1, look: 1, looking: 1, carry: 1, carried: 1, carrying: 1, put: 1, putting: 1,
    keep: 1, keeping: 1, find: 1, finding: 1, hold: 1, holding: 1, turn: 1, turning: 1, move: 1,
    moving: 1, set: 1, setting: 1, try: 1, trying: 1, want: 1, need: 1, feel: 1, feeling: 1,
    seem: 1, become: 1, show: 1, showing: 1, bring: 1, bringing: 1, cause: 1, causing: 1, allow: 1,
    let: 1, help: 1, helping: 1, say: 1, saying: 1, tell: 1, telling: 1, ask: 1, asking: 1,
    know: 1, knowing: 1, think: 1, thinking: 1, world: 1, life: 1, time: 1, year: 1, day: 1,
    man: 1, woman: 1, people: 1, number: 1, amount: 1, level: 1, point: 1, area: 1, case: 1,
    fact: 1, idea: 1, name: 1, order: 1, power: 1, result: 1, sense: 1, system: 1, value: 1,
    word: 1, words: 1, change: 1, changing: 1, different: 1, similar: 1, important: 1, common: 1,
    general: 1, special: 1, normal: 1, certain: 1, possible: 1, likely: 1, ready: 1, human: 1,
    living: 1, natural: 1, physical: 1, social: 1, public: 1, private: 1, local: 1, national: 1,
    modern: 1, recent: 1, current: 1, main: 1, major: 1, basic: 1, simple: 1, single: 1,
    double: 1, whole: 1, total: 1, extra: 1, final: 1,
    makes: 1, past: 1, future: 1, before: 1, below: 1, against: 1, higher: 1,
    longer: 1, moved: 1, down: 1, spelling: 1, great: 1, stand: 1, fairy: 1
  });

  function resolveSymbols(explicit) {
    if (explicit && typeof explicit.get === 'function') return explicit;
    if (root && root.AlloModules && root.AlloModules.WordSoundsSymbols && typeof root.AlloModules.WordSoundsSymbols.get === 'function') {
      return root.AlloModules.WordSoundsSymbols;
    }
    if (root && root.AlloWordSoundsSymbols && typeof root.AlloWordSoundsSymbols.get === 'function') {
      return root.AlloWordSoundsSymbols;
    }
    return null;
  }

  function resolveReadingSymbolsExt(options) {
    if (options && options.useReadingExt === false) return null;
    var explicit = options && options.readingSymbolsExt;
    if (explicit && typeof explicit.get === 'function') return explicit;
    if (root && root.AlloReadingSymbolsExt && typeof root.AlloReadingSymbolsExt.get === 'function') {
      return root.AlloReadingSymbolsExt;
    }
    if (root && root.AlloModules && root.AlloModules.ReadingSymbolsExt && typeof root.AlloModules.ReadingSymbolsExt.get === 'function') {
      return root.AlloModules.ReadingSymbolsExt;
    }
    return null;
  }

  function resolveSemanticBridge(options) {
    if (options && options.useSemantic === false) return null;
    var explicit = options && options.semantic;
    if (explicit && typeof explicit.lookup === 'function') return explicit;
    if (root && root.AlloWordPictureSemantic && typeof root.AlloWordPictureSemantic.lookup === 'function') {
      return root.AlloWordPictureSemantic;
    }
    if (root && root.AlloModules && root.AlloModules.WordPictureSemantic && typeof root.AlloModules.WordPictureSemantic.lookup === 'function') {
      return root.AlloModules.WordPictureSemantic;
    }
    return null;
  }

  function combineSymbolBanks(primary, secondary) {
    if (primary && !secondary) return primary;
    if (!primary && secondary) return secondary;
    if (!primary && !secondary) return null;
    if (primary === secondary) return primary;
    return {
      credit: primary.credit || secondary.credit || '',
      credits: Object.assign({}, secondary.credits || {}, primary.credits || {}),
      has: function (w) {
        return (typeof primary.has === 'function' ? !!primary.has(w) : !!primary.get(w))
          || (typeof secondary.has === 'function' ? !!secondary.has(w) : !!secondary.get(w));
      },
      get: function (w) {
        var hit = primary.get(w);
        if (hit && hit.svg) return hit;
        return secondary.get(w);
      },
      words: function () {
        var a = typeof primary.words === 'function' ? primary.words() : [];
        var b = typeof secondary.words === 'function' ? secondary.words() : [];
        if (!b.length) return a;
        var seen = Object.create(null);
        var out = [];
        for (var i = 0; i < a.length; i++) { seen[a[i]] = true; out.push(a[i]); }
        for (var j = 0; j < b.length; j++) { if (!seen[b[j]]) { seen[b[j]] = true; out.push(b[j]); } }
        return out;
      },
      ready: function () {
        var pOk = typeof primary.ready === 'function' ? !!primary.ready() : true;
        var sOk = typeof secondary.ready === 'function' ? !!secondary.ready() : true;
        return pOk && sOk;
      }
    };
  }

  async function ensureSymbols(options) {
    var bank = resolveSymbols(options && options.symbols);
    var ext = resolveReadingSymbolsExt(options);
    if (bank && typeof bank.ready === 'function') {
      try { await bank.ready(); } catch (_) {}
    }
    if (ext && typeof ext.load === 'function' && !(typeof ext.ready === 'function' && ext.ready())) {
      try { await ext.load(); } catch (_) {}
    }
    return combineSymbolBanks(bank, ext);
  }

  function creditFor(bank, setName, options) {
    if (options && typeof options.creditForSet === 'function') {
      return options.creditForSet(setName, bank) || '';
    }
    if (!bank) return '';
    if (setName && bank.credits && Object.prototype.hasOwnProperty.call(bank.credits, setName) && bank.credits[setName]) return String(bank.credits[setName]);
    return bank.credit ? String(bank.credit) : '';
  }

  function hasSymbol(bank, word) {
    if (!bank || !word) return false;
    if (typeof bank.has === 'function') return !!bank.has(word);
    return !!bank.get(word);
  }

  function buildMatch(bank, rawWord, cand, tier, options, cueNote) {
    if (!bank || !cand) return null;
    var got = bank.get(cand);
    if (!got || !got.svg) return null;
    var label = got.label || cand;
    var alt = tier === 'exact'
      ? String(rawWord || label)
      : (cueNote || (String(rawWord || cand) + ' (visual cue: ' + label + ')'));
    return {
      word: cand,
      sourceWord: String(rawWord || cand),
      file: got.file || '',
      svg: got.svg,
      label: label,
      set: got.set || '',
      credit: creditFor(bank, got.set, options),
      matchTier: tier,
      alt: alt
    };
  }

  function foldDiacritics(raw) {
    var s = String(raw || '');
    if (typeof s.normalize === 'function') {
      try { s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (_) {}
    }
    return s;
  }

  function normalizeWord(raw) {
    return foldDiacritics(raw)
      .trim()
      .toLowerCase()
      .replace(/['\u2019]s$/g, '')
      .replace(/^[^a-z]+|[^a-z]+$/g, '');
  }

  function normalizePhrase(raw) {
    return foldDiacritics(raw)
      .trim()
      .toLowerCase()
      .replace(/['\u2019]s\b/g, '')
      .replace(/[-_]+/g, ' ')
      .replace(/[^a-z0-9\s]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  var STRICT_SKIP_IRREGULAR = nullMap({
    better: 1, best: 1, worse: 1, worst: 1, left: 1
  });

  // Curated homographs mirrored from data/word_picture_semantic_overrides_en.json
  // so UIs can flag ambiguous symbols or opt out via options.skipHomographs === true.
  var HOMOGRAPHS = nullMap({
    bat: 'animal vs sports bat',
    bark: 'tree bark vs dog bark',
    bank: 'riverbank vs financial bank',
    crane: 'bird vs machine',
    date: 'fruit vs calendar date',
    fan: 'cooling fan vs admirer',
    jam: 'food vs traffic jam',
    match: 'fire match vs sports match',
    mint: 'herb vs coin mint',
    mole: 'animal vs chemistry mole',
    nail: 'fingernail vs hardware nail',
    palm: 'hand palm vs palm tree',
    pitch: 'tar vs throw vs musical pitch',
    seal: 'animal vs stamp seal',
    spring: 'season vs coil vs water spring',
    trunk: 'elephant vs tree vs car trunk',
    ash: 'fire ash vs ash tree',
    needle: 'sewing needle vs pine needle',
    frank: 'honest adjective vs frankfurter',
    swift: 'fast adjective vs swift bird'
  });

  function isHomograph(word) {
    var raw = (word && typeof word === 'object') ? (word.word || '') : word;
    var clean = normalizeWord(raw);
    return !!(clean && HOMOGRAPHS[clean]);
  }

  function finalizeMatch(hit, clean, phrase, skipHomographs) {
    if (!hit) return null;
    if (isHomograph(clean) || isHomograph(phrase) || isHomograph(hit.word)) {
      if (skipHomographs) return null;
      hit.homograph = true;
    }
    return hit;
  }

  function generateLemmaCandidates(w, strictInflectionOnly) {
    var cands = [];
    var minStem = strictInflectionOnly ? 3 : 2;
    var singleCvcRe = /^[^aeiouy]*[aeiou][bcdfghjklmnpqrstvz]$/;
    function push(s) {
      if (s && s.length >= minStem && cands.indexOf(s) < 0) cands.push(s);
    }
    function pushSuffixStem(stem) {
      var doubled = stem.length >= 4 && stem.slice(-1) === stem.slice(-2, -1);
      if (doubled) {
        push(stem);
        push(stem.slice(0, -1));
      } else if (singleCvcRe.test(stem)) {
        // Single-syllable CVC roots double before -ing/-ed/-er/-est (hop -> hopping/hopped),
        // so an undoubled CVC stem signals a silent-e root (hoping -> hope, staring -> stare, caped -> cape).
        push(stem + 'e');
      } else {
        push(stem + 'e');
        push(stem);
      }
    }
    if (IRREGULAR_BASES[w] && !(strictInflectionOnly && STRICT_SKIP_IRREGULAR[w])) {
      push(IRREGULAR_BASES[w]);
    }
    if (w.length <= 3) return cands;
    if (w.length >= 5 && w.slice(-3) === 'ies') push(w.slice(0, -3) + 'y');
    if (w.length >= 5 && w.slice(-3) === 'ves') {
      push(w.slice(0, -3) + 'f');
      push(w.slice(0, -3) + 'fe');
    }
    if (w.length >= 4 && w.slice(-2) === 'es') {
      var stemEs = w.slice(0, -2);
      if (/(?:ch|sh|[sxz]|o)$/.test(stemEs)) {
        push(stemEs);
        push(w.slice(0, -1));
      } else {
        push(w.slice(0, -1));
      }
    } else if (w.length >= 4 && w.slice(-1) === 's' && w.slice(-2) !== 'ss') {
      push(w.slice(0, -1));
    }
    if (w.length >= 5 && w.slice(-3) === 'ied') push(w.slice(0, -3) + 'y');
    if (!strictInflectionOnly && w.length >= 5 && w.slice(-3) === 'ier') push(w.slice(0, -3) + 'y');
    if (w.length >= 6 && w.slice(-4) === 'iest') push(w.slice(0, -4) + 'y');
    if (w.length >= 6 && w.slice(-3) === 'ing') {
      pushSuffixStem(w.slice(0, -3));
    }
    if (w.length >= 5 && w.slice(-2) === 'ed') {
      pushSuffixStem(w.slice(0, -2));
    }
    if (!strictInflectionOnly && w.length >= 5 && w.slice(-2) === 'er') {
      pushSuffixStem(w.slice(0, -2));
    }
    if (w.length >= 6 && w.slice(-3) === 'est') {
      pushSuffixStem(w.slice(0, -3));
    }
    if (strictInflectionOnly) return cands;
    if (w.length >= 5 && w.slice(-3) === 'ily') push(w.slice(0, -3) + 'y');
    if (w.length >= 5 && w.slice(-2) === 'ly') push(w.slice(0, -2));
    if (w.length >= 7 && w.slice(-4) === 'ness') push(w.slice(0, -4));
    if (w.length >= 6 && w.slice(-3) === 'ful') push(w.slice(0, -3));

    var DERIV_SUFFIXES = [
      ['ily', 'y'], ['iness', 'y'], ['ally', 'al'], ['ally', ''], ['less', ''],
      ['ment', ''], ['ment', 'e'], ['ation', ''], ['ation', 'e'], ['ition', ''], ['ition', 'e'],
      ['tion', ''], ['tion', 'e'], ['sion', 'd'], ['sion', 'de'], ['sion', 's'],
      ['ity', ''], ['ity', 'e'], ['ous', ''], ['ous', 'e'], ['ious', 'y'],
      ['ative', ''], ['ative', 'e'], ['ive', ''], ['ive', 'e'],
      ['ical', 'ic'], ['ical', ''], ['ical', 'y'], ['ial', ''], ['ial', 'y'],
      ['al', ''], ['al', 'e'], ['ic', ''], ['ic', 'y'],
      ['ize', ''], ['ize', 'e'], ['ise', ''], ['ise', 'e'],
      ['ist', ''], ['ist', 'y'], ['ism', ''], ['ism', 'y'],
      ['able', ''], ['able', 'e'], ['ible', ''], ['ible', 'e'],
      ['ance', ''], ['ance', 'e'], ['ence', ''], ['ence', 'e'],
      ['ant', ''], ['ant', 'e'], ['ent', ''], ['ent', 'e'],
      ['or', ''], ['or', 'e'], ['ry', ''], ['ary', ''], ['ory', ''],
      ['ward', ''], ['wards', '']
    ];
    function addDeriv(word) {
      for (var d = 0; d < DERIV_SUFFIXES.length; d++) {
        var suf = DERIV_SUFFIXES[d][0], rep = DERIV_SUFFIXES[d][1];
        if (word.length - suf.length + rep.length >= 4 && word.slice(-suf.length) === suf) {
          var st = word.slice(0, -suf.length) + rep;
          push(st);
          if (st.length >= 5 && st.slice(-1) === st.slice(-2, -1)) push(st.slice(0, -1));
        }
      }
    }
    addDeriv(w);

    // Exclude negation/lexicalized prefixes (un-, dis-, mis-, non-, de-, re-, under-)
    // so antonyms or unrelated roots (unplug->plug, disorder->order, missing->sing,
    // mistake->take, understand->stand, depart->part, resort->sort) are not blindly stripped.
    var PREFIXES = ['pre', 'over', 'sub', 'inter', 'super', 'out', 'co'];
    for (var p = 0; p < PREFIXES.length; p++) {
      var pref = PREFIXES[p];
      if (w.length - pref.length >= 4 && w.slice(0, pref.length) === pref) {
        var rest = w.slice(pref.length);
        push(rest);
        addDeriv(rest);
      }
    }
    return cands;
  }

  var SAFE_SHORT_DEF_NOUNS = nullMap({
    pen: 1, dog: 1, cat: 1, cow: 1, pig: 1, fox: 1, owl: 1, ant: 1, bug: 1, bat: 1,
    rat: 1, sun: 1, ice: 1, fog: 1, eye: 1, ear: 1, arm: 1, leg: 1, car: 1, bus: 1,
    van: 1, saw: 1, key: 1, mug: 1, pot: 1, jar: 1, cap: 1, bed: 1, rug: 1, pie: 1,
    jam: 1, tea: 1, egg: 1, ham: 1, ask: 1, add: 1, art: 1, bad: 1, boy: 1, box: 1,
    cup: 1, day: 1, dry: 1, eat: 1, end: 1, far: 1, fat: 1, fly: 1, fun: 1, hot: 1,
    hug: 1, ink: 1, job: 1, joy: 1, kid: 1, law: 1, lie: 1, lip: 1, low: 1, man: 1,
    map: 1, max: 1, mix: 1, mud: 1, net: 1, new: 1, nut: 1, oil: 1, old: 1, pan: 1,
    pay: 1, pet: 1, pin: 1, pull: 1, red: 1, run: 1, sad: 1, sea: 1, see: 1, sit: 1,
    six: 1, sky: 1, ten: 1, tie: 1, toe: 1, top: 1, toy: 1, try: 1, two: 1, war: 1,
    wet: 1, win: 1, zoo: 1
  });

  function matchCompound(bank, rawWord, clean, options) {
    // Hyphenated or multi-word inputs
    var spaced = foldDiacritics(rawWord).trim().toLowerCase().replace(/[-_]+/g, ' ');
    if (spaced.indexOf(' ') >= 0) {
      var parts = spaced.split(/\s+/).filter(Boolean);
      for (var i = parts.length - 1; i >= 0; i--) {
        if (parts[i].length >= 3 && hasSymbol(bank, parts[i])) {
          return buildMatch(bank, rawWord, parts[i], 'compound', options);
        }
      }
    }
    // Joined compound words (length >= 6): require known left root or left root in bank + right head >= 4 in bank
    if (clean.length >= 6) {
      for (var split = 3; split <= clean.length - 4; split++) {
        var left = clean.slice(0, split);
        var right = clean.slice(split);
        if (left === 'under' && !/^(?:water|ground|world|pass|foot|shirt|arm|belly|growth|brush)$/.test(right)) continue;
        if ((KNOWN_COMPOUND_PARTS[left] || hasSymbol(bank, left)) && hasSymbol(bank, right)) {
          return buildMatch(bank, rawWord, right, 'compound', options);
        }
      }
      // Fallback: right head >= 4 with well-known left morpheme or left >= 4 in bank -> left
      for (var split2 = 4; split2 <= clean.length - 3; split2++) {
        var left2 = clean.slice(0, split2);
        var right2 = clean.slice(split2);
        if (left2 === 'under') continue;
        if (hasSymbol(bank, left2) && (KNOWN_COMPOUND_PARTS[right2] || hasSymbol(bank, right2))) {
          return buildMatch(bank, rawWord, left2, 'compound', options);
        }
      }
    }
    return null;
  }

  function matchConceptCue(bank, rawWord, clean, definition, options) {
    function firstCueHit(list) {
      if (!list) return null;
      for (var i = 0; i < list.length; i++) {
        if (hasSymbol(bank, list[i])) {
          return buildMatch(bank, rawWord, list[i], 'concept', options);
        }
      }
      return null;
    }
    var directCue = firstCueHit(CONCEPT_CUES[clean]);
    if (directCue) return directCue;

    var stemCands = generateLemmaCandidates(clean);
    for (var s = 0; s < stemCands.length; s++) {
      var stemCue = firstCueHit(CONCEPT_CUES[stemCands[s]]);
      if (stemCue) return stemCue;
    }

    if (!definition) return null;
    var tokens = String(definition).toLowerCase().split(/[^a-z]+/);
    for (var t = 0; t < tokens.length; t++) {
      var tok = tokens[t];
      if (!tok || tok === clean || STOP_TOKENS[tok] || DEF_STOP_TOKENS[tok]) continue;
      if ((tok.length >= 4 || SAFE_SHORT_DEF_NOUNS[tok]) && hasSymbol(bank, tok)) {
        return buildMatch(bank, rawWord, tok, 'definition', options);
      }
    }
    for (var t2 = 0; t2 < tokens.length; t2++) {
      var tok2 = tokens[t2];
      if (!tok2 || tok2.length < 4 || tok2 === clean || STOP_TOKENS[tok2] || DEF_STOP_TOKENS[tok2]) continue;
      if (CONCEPT_CUES[tok2]) {
        var defCue = firstCueHit(CONCEPT_CUES[tok2]);
        if (defCue) return defCue;
      }
      var tokStems = generateLemmaCandidates(tok2);
      for (var ts = 0; ts < tokStems.length; ts++) {
        var st = tokStems[ts];
        if ((st.length >= 4 || SAFE_SHORT_DEF_NOUNS[st]) && !STOP_TOKENS[st] && !DEF_STOP_TOKENS[st] && hasSymbol(bank, st)) {
          return buildMatch(bank, rawWord, st, 'definition', options);
        }
      }
    }
    return null;
  }

  function matchSemanticBridge(bank, rawWord, clean, lemma, options) {
    var semantic = resolveSemanticBridge(options);
    if (!semantic) return null;
    var tried = Object.create(null);
    var cands = [];
    function push(w) {
      if (w && !tried[w]) { tried[w] = true; cands.push(w); }
    }
    push(clean);
    push(lemma);
    var morph = clean ? generateLemmaCandidates(clean) : [];
    for (var i = 0; i < morph.length; i++) push(morph[i]);
    for (var j = 0; j < cands.length; j++) {
      var hit = semantic.lookup(cands[j]);
      if (!hit || !hit.target) continue;
      if (hit.kind === 'diag') {
        var d = getDiagram(hit.target, '', rawWord);
        if (d) {
          d.matchTier = hit.tier || 'semantic-diagram';
          d.alt = String(rawWord || clean) + ' (related diagram: ' + d.label + ')';
          return d;
        }
      } else if (bank && hasSymbol(bank, hit.target)) {
        var note = String(rawWord || clean) + ' (related visual: ' + hit.target + ')';
        var built = buildMatch(bank, rawWord, hit.target, hit.tier || (hit.kind === 'hyp' ? 'semantic-hypernym' : 'semantic-synonym'), options, note);
        if (built) return built;
      }
    }
    return null;
  }

  function matchWord(entryOrWord, options) {
    var primaryBank = resolveSymbols(options && options.symbols);
    var extBank = resolveReadingSymbolsExt(options);
    var bank = combineSymbolBanks(primaryBank, extBank);
    var preferDiagrams = Boolean(options && options.preferDiagrams);
    var strictConcrete = Boolean(options && options.strictConcrete);
    var skipHomographs = Boolean(options && options.skipHomographs);
    var isObj = entryOrWord && typeof entryOrWord === 'object';
    var rawWord = isObj ? (entryOrWord.word || '') : String(entryOrWord || '');
    var lemma = isObj ? normalizeWord(entryOrWord.lemma || '') : '';
    var definition = isObj ? String(entryOrWord.definition || entryOrWord.meaning || '') : '';
    var clean = normalizeWord(rawWord);
    var phrase = normalizePhrase(rawWord);
    if (!clean && !phrase) return null;
    if (skipHomographs && (isHomograph(clean) || isHomograph(phrase))) return null;
    var done = function (hit) { return finalizeMatch(hit, clean, phrase, skipHomographs); };
    // A bank can list a word (has) before its picture is loaded (get has no svg). Then fall through to the later tiers.

    if (strictConcrete) {
      // Strict mode shows a picture only under its own name. The extended bank marks a harvested tag or concept
      // alias as loose ("snap" is a tag of the camera), and a loose word gets no picture here.
      var strictHit = function (cand, tier, note) {
        var got = bank.get(cand);
        return got && got.loose ? null : buildMatch(bank, rawWord, cand, tier, options, note);
      };
      if (bank) {
        // Tier 1: Exact match in WordSoundsSymbols or ReadingSymbolsExt
        if (clean && hasSymbol(bank, clean)) {
          var hit1 = strictHit(clean, 'exact');
          if (hit1) return done(hit1);
        }
        if (phrase && phrase !== clean && hasSymbol(bank, phrase)) {
          var hit2 = strictHit(phrase, 'exact');
          if (hit2) return done(hit2);
        }
      }
      // Optional exact CURRICULUM_DIAGRAMS key match ONLY when preferDiagrams === true (never DIAGRAM_ALIASES)
      if (preferDiagrams && (clean || phrase)) {
        var exactKey = (phrase && Object.prototype.hasOwnProperty.call(CURRICULUM_DIAGRAMS, phrase)) ? phrase
          : (clean && Object.prototype.hasOwnProperty.call(CURRICULUM_DIAGRAMS, clean)) ? clean
          : (phrase && Object.prototype.hasOwnProperty.call(CURRICULUM_DIAGRAMS, phrase.replace(/\s+/g, '_'))) ? phrase.replace(/\s+/g, '_')
          : '';
        if (exactKey) {
          var strictDiag = getDiagram(exactKey, '', rawWord);
          if (strictDiag) return done(strictDiag);
        }
      }
      if (bank) {
        // Tier 2: Safe inflectional lemma match only (skip CONCEPT_CUES, DIAGRAM_ALIASES, semantic bridge, compound)
        if (lemma && lemma !== clean && hasSymbol(bank, lemma)) {
          var hit3 = strictHit(lemma, 'lemma', String(rawWord || lemma));
          if (hit3) return done(hit3);
        }
        var strictMorph = generateLemmaCandidates(clean || phrase, true);
        for (var sm = 0; sm < strictMorph.length; sm++) {
          if (hasSymbol(bank, strictMorph[sm])) {
            var hit4 = strictHit(strictMorph[sm], 'lemma', String(rawWord || strictMorph[sm]));
            if (hit4) return done(hit4);
          }
        }
      }
      return null;
    }

    if (bank) {
      // Tier 1: Exact match (single token or exact phrase in symbol bank)
      if (clean && hasSymbol(bank, clean)) {
        var hit5 = buildMatch(bank, rawWord, clean, 'exact', options);
        if (hit5) return done(hit5);
      }
      if (phrase && phrase !== clean && hasSymbol(bank, phrase)) {
        var hit6 = buildMatch(bank, rawWord, phrase, 'exact', options);
        if (hit6) return done(hit6);
      }

      // Exact curriculum diagram or diagram alias (when preferDiagrams) or curated concept cue
      // takes priority over aggressive morphological prefix/suffix stripping (e.g., "predator" -> lion/owl/wolf, not "date").
      if (preferDiagrams && (clean || phrase)) {
        var directDiagKey = (phrase && (Object.prototype.hasOwnProperty.call(CURRICULUM_DIAGRAMS, phrase) || Object.prototype.hasOwnProperty.call(DIAGRAM_ALIASES, phrase))) ? phrase
          : (clean && (Object.prototype.hasOwnProperty.call(CURRICULUM_DIAGRAMS, clean) || Object.prototype.hasOwnProperty.call(DIAGRAM_ALIASES, clean))) ? clean
          : (phrase && Object.prototype.hasOwnProperty.call(CURRICULUM_DIAGRAMS, phrase.replace(/\s+/g, '_'))) ? phrase
          : '';
        if (directDiagKey) {
          var exactDiag = getDiagram(directDiagKey, lemma, rawWord);
          if (exactDiag) return done(exactDiag);
        }
      }
      if (clean && Object.prototype.hasOwnProperty.call(CONCEPT_CUES, clean)) {
        if (preferDiagrams) {
          var cueDiag = getDiagram(phrase || clean, lemma, rawWord);
          if (cueDiag) return done(cueDiag);
        }
        var exactCue = matchConceptCue(bank, rawWord, clean, '', options);
        if (exactCue) return done(exactCue);
      }

      // Tier 2: Explicit lemma + morphological inflections
      if (lemma && lemma !== clean && hasSymbol(bank, lemma)) {
        var hit7 = buildMatch(bank, rawWord, lemma, 'lemma', options, String(rawWord || lemma));
        if (hit7) return done(hit7);
      }
      var morphCands = generateLemmaCandidates(clean || phrase);
      for (var i = 0; i < morphCands.length; i++) {
        if (hasSymbol(bank, morphCands[i])) {
          var hit8 = buildMatch(bank, rawWord, morphCands[i], 'lemma', options, String(rawWord || morphCands[i]));
          if (hit8) return done(hit8);
        }
      }
    }

    // Multi-word curriculum phrase diagrams (e.g. "right angle", "food web", "states of matter")
    // take priority over generic tail-noun compound splitting so "food web" does not become a spiderweb.
    if (phrase && phrase.indexOf(' ') >= 0) {
      var phraseDiag = getDiagram(phrase, lemma, rawWord);
      if (phraseDiag) return done(phraseDiag);
    }

    if (bank) {
      // Tier 3: Compound / head-noun split
      var comp = matchCompound(bank, rawWord, clean || phrase, options);
      if (comp) return done(comp);
    }

    // Tier 4a (when preferDiagrams): Built-in curriculum vector diagram
    if (preferDiagrams) {
      var prefDiag = getDiagram(phrase || clean, lemma, rawWord);
      if (prefDiag) return done(prefDiag);
    }

    // Tier 4b: Offline WordNet semantic bridge (synonym, pertainym, concrete hypernym, diagram synset)
    var semHit = matchSemanticBridge(bank, rawWord, clean || phrase, lemma, options);
    if (semHit) return done(semHit);

    // Tier 4c: Curated curriculum/academic concept cues & concrete definition nouns
    if (bank) {
      var cueHit = matchConceptCue(bank, rawWord, clean || phrase, definition, options);
      if (cueHit) return done(cueHit);
    }

    // Tier 5 (fallback or bank unavailable): Built-in curriculum vector diagram
    return done(getDiagram(phrase || clean, lemma, rawWord));
  }

  async function searchSymbols(query, options) {
    var opts = options || {};
    var bank = await ensureSymbols(opts);
    var q = String(query || '').trim().toLowerCase();
    var limit = Math.max(1, Math.min(48, Number(opts.limit) || 24));
    var hits = [];
    var seen = Object.create(null);

    function pushHit(hit) {
      if (!hit || !hit.word || seen[hit.word]) return;
      seen[hit.word] = true;
      hits.push(hit);
    }

    if (bank && typeof bank.words === 'function') {
      // Exact or prefix matches first
      var allWords = bank.words();
      for (var i = 0; i < allWords.length && hits.length < limit; i++) {
        var w = allWords[i];
        if (q && w.toLowerCase().indexOf(q) !== 0) continue;
        var entry = bank.get(w);
        if (entry && entry.svg) {
          pushHit({
            word: w,
            label: entry.label || w,
            svg: entry.svg,
            file: entry.file || '',
            set: entry.set || '',
            credit: creditFor(bank, entry.set, opts),
            matchTier: q && w.toLowerCase() === q ? 'exact' : 'prefix'
          });
        }
      }
      // Substring matches
      if (q && hits.length < limit) {
        for (var j = 0; j < allWords.length && hits.length < limit; j++) {
          var w2 = allWords[j];
          if (w2.toLowerCase().indexOf(q) < 0) continue;
          var entry2 = bank.get(w2);
          if (entry2 && entry2.svg) {
            pushHit({
              word: w2,
              label: entry2.label || w2,
              svg: entry2.svg,
              file: entry2.file || '',
              set: entry2.set || '',
              credit: creditFor(bank, entry2.set, opts),
              matchTier: 'search'
            });
          }
        }
      }
    }

    // Also try cue match for the query itself
    if (q && hits.length < limit && bank) {
      var cued = matchWord({ word: q, definition: opts.definition || '' }, { symbols: bank, creditForSet: opts.creditForSet });
      if (cued) {
        pushHit({
          word: cued.word,
          label: cued.label + ' (cue for ' + q + ')',
          svg: cued.svg,
          file: cued.file || '',
          set: cued.set || '',
          credit: cued.credit || '',
          matchTier: cued.matchTier
        });
      }
    }

    // Optional Global Symbols online fallback (main app only; blocked in offline/QR student modes)
    var onlineBlocked = !!(root && (root.__alloOfflineOnly === true || root._alloQrBlocked === true || root.__alloQrStudentMode === true || (root.__alloQrStudentMode && typeof root.__alloQrStudentMode === 'object' && root.__alloQrStudentMode.active === true)));
    if (opts.allowOnlineGlobalSymbols && !onlineBlocked && q && typeof fetch === 'function' && hits.length < limit) {
      var timer = null;
      try {
        var url = 'https://globalsymbols.com/api/v1/labels/search?query=' +
          encodeURIComponent(q) +
          '&symbolset=mulberry&language=eng&language_iso_format=639-3&limit=20';
        var controller = typeof AbortController === 'function' ? new AbortController() : null;
        timer = controller ? setTimeout(function () { controller.abort(); }, 4500) : null;
        var res = await fetch(url, controller ? { signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer' } : { credentials: 'omit', referrerPolicy: 'no-referrer' });
        if (res && res.ok) {
          var payload = await res.json();
          var list = Array.isArray(payload) ? payload : (Array.isArray(payload && payload.data) ? payload.data : []);
          for (var g = 0; g < list.length && hits.length < limit; g++) {
            var item = list[g] || {};
            var pic = item.pic || item.symbol || {};
            var imgUrl = String(pic.image_url || item.image_url || '').trim();
            var text = item.text || pic.name || q;
            var urlSafe = false;
            if (imgUrl && imgUrl.length <= 2048 && !/[\u0000-\u001f\u007f\s"'<>\\]/.test(imgUrl)) {
              try {
                var parsedImg = new URL(imgUrl);
                urlSafe = parsedImg.protocol === 'https:' && !parsedImg.username && !parsedImg.password;
              } catch (_) { urlSafe = false; }
            }
            if (!urlSafe || seen['gs:' + imgUrl]) continue;
            seen['gs:' + imgUrl] = true;
            hits.push({
              word: String(text),
              label: String(text),
              src: imgUrl,
              set: 'globalsymbols',
              credit: 'Global Symbols (Mulberry, CC BY-SA 4.0)',
              matchTier: 'online'
            });
          }
        }
      } catch (_) {} finally {
        if (timer) clearTimeout(timer);
      }
    }

    return hits;
  }

  function makeDiagramSvg(body, bg) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120" role="img">' +
      '<rect x="2" y="2" width="116" height="116" rx="14" fill="' + (bg || '#f8fafc') + '" stroke="#cbd5e1" stroke-width="2"/>' +
      body +
      '</svg>';
  }

  function diagLabel(x, y, text, fill, size) {
    var safeText = String(text == null ? '' : text)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="' + (size || 13) + '" fill="' + (fill || '#0f172a') + '">' + safeText + '</text>';
  }

  var DIAGRAM_SPECS = [
    // Math: Fractions & Number Sense
    ['fraction', 'Fraction (1/4 shaded)', 'math', 'math part whole equal slice',
      '<circle cx="60" cy="54" r="34" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/><path d="M60 54 L60 20 A34 34 0 0 1 94 54 Z" fill="#2563eb" stroke="#0f172a" stroke-width="2"/><line x1="26" y1="54" x2="94" y2="54" stroke="#0f172a" stroke-width="2"/><line x1="60" y1="20" x2="60" y2="88" stroke="#0f172a" stroke-width="2"/>' + diagLabel(60, 108, '1/4', '#1d4ed8', 15)],
    ['half', 'Half (1/2)', 'math', 'divide two equal parts',
      '<rect x="20" y="30" width="80" height="44" rx="6" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/><rect x="20" y="30" width="40" height="44" rx="6" fill="#0284c7" stroke="#0f172a" stroke-width="2"/>' + diagLabel(60, 98, '1/2 = 1/2', '#0369a1', 14)],
    ['third', 'Third (1/3)', 'math', 'three equal parts',
      '<rect x="18" y="34" width="84" height="38" rx="5" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/><rect x="18" y="34" width="28" height="38" fill="#7c3aed" stroke="#0f172a" stroke-width="2"/><line x1="74" y1="34" x2="74" y2="72" stroke="#0f172a" stroke-width="2"/>' + diagLabel(60, 96, '1/3', '#6d28d9', 15)],
    ['quarter', 'Quarter (1/4)', 'math', 'fourth four equal parts',
      '<rect x="16" y="36" width="88" height="34" rx="4" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/><rect x="16" y="36" width="22" height="34" fill="#d97706" stroke="#0f172a" stroke-width="2"/><line x1="60" y1="36" x2="60" y2="70" stroke="#0f172a" stroke-width="2"/><line x1="82" y1="36" x2="82" y2="70" stroke="#0f172a" stroke-width="2"/>' + diagLabel(60, 96, '1/4', '#b45309', 15)],
    ['numerator', 'Numerator (top count)', 'math', 'fraction top number parts shaded',
      '<rect x="34" y="20" width="38" height="30" rx="6" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2.5"/>' + diagLabel(53, 41, '3', '#1d4ed8', 19) + '<line x1="32" y1="58" x2="74" y2="58" stroke="#0f172a" stroke-width="3.5"/>' + diagLabel(53, 84, '4', '#475569', 19) + '<path d="M92 35 L78 35" stroke="#1d4ed8" stroke-width="3" stroke-linecap="round"/><polygon points="75,35 83,30 83,40" fill="#1d4ed8"/>' + diagLabel(60, 108, 'TOP PART', '#1d4ed8', 11)],
    ['denominator', 'Denominator (equal whole)', 'math', 'fraction bottom number total parts',
      diagLabel(53, 41, '3', '#475569', 19) + '<line x1="32" y1="54" x2="74" y2="54" stroke="#0f172a" stroke-width="3.5"/><rect x="34" y="62" width="38" height="30" rx="6" fill="#dcfce7" stroke="#047857" stroke-width="2.5"/>' + diagLabel(53, 83, '4', '#047857', 19) + '<path d="M92 77 L78 77" stroke="#047857" stroke-width="3" stroke-linecap="round"/><polygon points="75,77 83,72 83,82" fill="#047857"/>' + diagLabel(60, 108, 'WHOLE = 4', '#047857', 11)],
    ['equivalent', 'Equivalent Fractions', 'math', 'equal value fraction bars',
      '<rect x="18" y="24" width="84" height="22" fill="#ffffff" stroke="#0f172a" stroke-width="2"/><rect x="18" y="24" width="42" height="22" fill="#2563eb" stroke="#0f172a" stroke-width="2"/><rect x="18" y="60" width="84" height="22" fill="#ffffff" stroke="#0f172a" stroke-width="2"/><rect x="18" y="60" width="21" height="22" fill="#2563eb" stroke="#0f172a" stroke-width="2"/><rect x="39" y="60" width="21" height="22" fill="#2563eb" stroke="#0f172a" stroke-width="2"/><line x1="81" y1="60" x2="81" y2="82" stroke="#0f172a" stroke-width="2"/>' + diagLabel(60, 106, '1/2 = 2/4', '#1d4ed8', 14)],
    ['percent', 'Percent (out of 100)', 'math', 'hundred grid rate',
      '<rect x="22" y="20" width="48" height="48" fill="#ffffff" stroke="#0f172a" stroke-width="2"/><rect x="22" y="20" width="24" height="48" fill="#0d9488"/><line x1="34" y1="20" x2="34" y2="68" stroke="#94a3b8" stroke-width="1"/><line x1="46" y1="20" x2="46" y2="68" stroke="#0f172a" stroke-width="1.5"/><line x1="58" y1="20" x2="58" y2="68" stroke="#94a3b8" stroke-width="1"/><line x1="22" y1="32" x2="70" y2="32" stroke="#94a3b8" stroke-width="1"/><line x1="22" y1="44" x2="70" y2="44" stroke="#94a3b8" stroke-width="1"/><line x1="22" y1="56" x2="70" y2="56" stroke="#94a3b8" stroke-width="1"/>' + diagLabel(90, 52, '%', '#0f766e', 28) + diagLabel(60, 102, '50 / 100 = 50%', '#0f766e', 12)],
    ['ratio', 'Ratio Comparison (2:3)', 'math', 'compare quantities proportional',
      '<circle cx="28" cy="40" r="10" fill="#2563eb"/><circle cx="28" cy="66" r="10" fill="#2563eb"/><polygon points="82,22 93,40 71,40" fill="#d97706"/><polygon points="82,46 93,64 71,64" fill="#d97706"/><polygon points="82,70 93,88 71,88" fill="#d97706"/>' + diagLabel(54, 60, ':', '#0f172a', 26) + diagLabel(60, 106, '2 : 3', '#0f172a', 14)],
    ['decimal', 'Decimal Place Value', 'math', 'tenths hundredths dot base ten',
      '<rect x="18" y="30" width="28" height="36" rx="4" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/>' + diagLabel(32, 54, '1', '#1d4ed8', 18) + '<circle cx="56" cy="62" r="5" fill="#be123c"/><rect x="66" y="30" width="28" height="36" rx="4" fill="#fef3c7" stroke="#b45309" stroke-width="2"/>' + diagLabel(80, 54, '4', '#b45309', 18) + diagLabel(60, 98, 'ONES . TENTHS', '#334155', 11)],
    ['equation', 'Equation (Balanced Scale)', 'math', 'equal algebra balance solve',
      '<polygon points="60,64 48,88 72,88" fill="#475569"/><line x1="20" y1="62" x2="100" y2="62" stroke="#0f172a" stroke-width="4" stroke-linecap="round"/><rect x="18" y="34" width="30" height="24" rx="4" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/>' + diagLabel(33, 51, 'x+2', '#1d4ed8', 12) + '<rect x="72" y="34" width="30" height="24" rx="4" fill="#dcfce7" stroke="#047857" stroke-width="2"/>' + diagLabel(87, 51, '7', '#047857', 14) + diagLabel(60, 106, 'x + 2 = 7', '#0f172a', 13)],
    ['variable', 'Variable (Unknown Value)', 'math', 'algebra letter unknown x',
      '<rect x="20" y="34" width="32" height="32" rx="6" fill="#ede9fe" stroke="#6d28d9" stroke-width="2.5" stroke-dasharray="4 3"/>' + diagLabel(36, 56, 'x', '#6d28d9', 20) + diagLabel(64, 56, '+ 3', '#0f172a', 16) + diagLabel(92, 56, '= 8', '#0f172a', 16) + diagLabel(60, 98, 'UNKNOWN x', '#6d28d9', 12)],
    ['inequality', 'Inequality (< and >)', 'math', 'greater less compare not equal',
      '<rect x="18" y="30" width="26" height="44" fill="#2563eb" rx="4"/><rect x="76" y="50" width="26" height="24" fill="#d97706" rx="4"/>' + diagLabel(60, 60, '>', '#be123c', 26) + diagLabel(60, 100, 'GREATER > LESS', '#334155', 11)],
    ['estimate', 'Estimate (Round Near)', 'math', 'approximately round number line',
      '<line x1="16" y1="62" x2="104" y2="62" stroke="#0f172a" stroke-width="2.5"/><line x1="24" y1="54" x2="24" y2="70" stroke="#0f172a" stroke-width="2"/><line x1="96" y1="54" x2="96" y2="70" stroke="#0f172a" stroke-width="2"/><circle cx="82" cy="62" r="5" fill="#2563eb"/><path d="M82 52 Q90 36 96 50" fill="none" stroke="#d97706" stroke-width="2.5" stroke-dasharray="3 2"/>' + diagLabel(24, 84, '30', '#475569', 12) + diagLabel(96, 84, '40', '#0f172a', 12) + diagLabel(60, 32, '38 ~ 40', '#d97706', 14)],
    ['multiply', 'Multiply (Equal Groups Array)', 'math', 'times product array rows columns',
      '<circle cx="30" cy="30" r="6" fill="#2563eb"/><circle cx="50" cy="30" r="6" fill="#2563eb"/><circle cx="70" cy="30" r="6" fill="#2563eb"/><circle cx="90" cy="30" r="6" fill="#2563eb"/><circle cx="30" cy="52" r="6" fill="#0d9488"/><circle cx="50" cy="52" r="6" fill="#0d9488"/><circle cx="70" cy="52" r="6" fill="#0d9488"/><circle cx="90" cy="52" r="6" fill="#0d9488"/><circle cx="30" cy="74" r="6" fill="#7c3aed"/><circle cx="50" cy="74" r="6" fill="#7c3aed"/><circle cx="70" cy="74" r="6" fill="#7c3aed"/><circle cx="90" cy="74" r="6" fill="#7c3aed"/>' + diagLabel(60, 102, '3 x 4 = 12', '#0f172a', 14)],
    ['divide', 'Divide (Equal Share)', 'math', 'quotient split equal groups',
      '<rect x="16" y="28" width="26" height="48" rx="6" fill="#eff6ff" stroke="#2563eb" stroke-width="2"/><rect x="47" y="28" width="26" height="48" rx="6" fill="#eff6ff" stroke="#2563eb" stroke-width="2"/><rect x="78" y="28" width="26" height="48" rx="6" fill="#eff6ff" stroke="#2563eb" stroke-width="2"/><circle cx="29" cy="44" r="5" fill="#1d4ed8"/><circle cx="29" cy="60" r="5" fill="#1d4ed8"/><circle cx="60" cy="44" r="5" fill="#1d4ed8"/><circle cx="60" cy="60" r="5" fill="#1d4ed8"/><circle cx="91" cy="44" r="5" fill="#1d4ed8"/><circle cx="91" cy="60" r="5" fill="#1d4ed8"/>' + diagLabel(60, 100, '6 / 3 = 2', '#1d4ed8', 14)],
    ['pattern', 'Pattern (Repeating Rule)', 'math', 'sequence rule repeat shapes',
      '<circle cx="24" cy="52" r="9" fill="#2563eb"/><polygon points="48,42 58,61 38,61" fill="#d97706"/><circle cx="72" cy="52" r="9" fill="#2563eb"/><polygon points="96,42 106,61 86,61" fill="#d97706"/>' + diagLabel(60, 96, 'A - B - A - B', '#0f172a', 13)],

    // Geometry & Measurement
    ['perimeter', 'Perimeter (Outside Distance)', 'geometry', 'border boundary sum sides',
      '<rect x="24" y="28" width="72" height="50" fill="#ffffff" stroke="#be123c" stroke-width="5" stroke-dasharray="8 3"/>' + diagLabel(60, 22, '8', '#be123c', 13) + diagLabel(104, 57, '5', '#be123c', 13) + diagLabel(60, 58, 'OUTSIDE', '#475569', 12) + diagLabel(60, 102, 'ADD SIDES', '#be123c', 12)],
    ['area', 'Area (Square Units Inside)', 'geometry', 'surface squares length width',
      '<rect x="24" y="24" width="72" height="54" fill="#bbf7d0" stroke="#047857" stroke-width="2.5"/><line x1="48" y1="24" x2="48" y2="78" stroke="#047857" stroke-width="1.5"/><line x1="72" y1="24" x2="72" y2="78" stroke="#047857" stroke-width="1.5"/><line x1="24" y1="42" x2="96" y2="42" stroke="#047857" stroke-width="1.5"/><line x1="24" y1="60" x2="96" y2="60" stroke="#047857" stroke-width="1.5"/>' + diagLabel(60, 102, '3 x 3 = 9 sq u', '#047857', 12)],
    ['volume', 'Volume (3D Cubic Space)', 'geometry', 'cube 3d space capacity',
      '<polygon points="34,42 60,26 86,42 60,58" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/><polygon points="34,42 60,58 60,88 34,72" fill="#93c5fd" stroke="#1d4ed8" stroke-width="2"/><polygon points="86,42 60,58 60,88 86,72" fill="#60a5fa" stroke="#1d4ed8" stroke-width="2"/>' + diagLabel(60, 106, 'L x W x H', '#1d4ed8', 12)],
    ['angle', 'Angle (Two Rays & Vertex)', 'geometry', 'vertex degree rotation arc',
      '<line x1="26" y1="80" x2="96" y2="80" stroke="#0f172a" stroke-width="3.5" stroke-linecap="round"/><line x1="26" y1="80" x2="82" y2="28" stroke="#0f172a" stroke-width="3.5" stroke-linecap="round"/><circle cx="26" cy="80" r="5" fill="#be123c"/><path d="M54 80 A28 28 0 0 0 47 61" fill="none" stroke="#2563eb" stroke-width="3"/>' + diagLabel(66, 104, 'VERTEX + ARC', '#2563eb', 11)],
    ['acute', 'Acute Angle (< 90 deg)', 'geometry', 'sharp small angle less than 90',
      '<line x1="26" y1="80" x2="96" y2="80" stroke="#0f172a" stroke-width="3.5"/><line x1="26" y1="80" x2="80" y2="34" stroke="#0f172a" stroke-width="3.5"/><path d="M52 80 A26 26 0 0 0 45 63" fill="none" stroke="#047857" stroke-width="3"/>' + diagLabel(74, 68, '45°', '#047857', 14) + diagLabel(60, 104, '< 90 DEG', '#047857', 12)],
    ['obtuse', 'Obtuse Angle (> 90 deg)', 'geometry', 'wide open angle greater than 90',
      '<line x1="56" y1="78" x2="100" y2="78" stroke="#0f172a" stroke-width="3.5"/><line x1="56" y1="78" x2="22" y2="34" stroke="#0f172a" stroke-width="3.5"/><path d="M80 78 A24 24 0 0 0 41 59" fill="none" stroke="#d97706" stroke-width="3"/>' + diagLabel(76, 52, '130°', '#b45309', 14) + diagLabel(60, 104, '> 90 DEG', '#b45309', 12)],
    ['perpendicular', 'Perpendicular (90 deg Cross)', 'geometry', 'right angle square intersect',
      '<line x1="60" y1="20" x2="60" y2="88" stroke="#0f172a" stroke-width="3.5"/><line x1="22" y1="62" x2="98" y2="62" stroke="#0f172a" stroke-width="3.5"/><rect x="60" y="48" width="14" height="14" fill="none" stroke="#be123c" stroke-width="2.5"/>' + diagLabel(60, 106, '90° RIGHT', '#be123c', 12)],
    ['parallel', 'Parallel Lines (Never Meet)', 'geometry', 'equal distance never cross',
      '<line x1="20" y1="42" x2="100" y2="42" stroke="#2563eb" stroke-width="4"/><polyline points="56,36 65,42 56,48" fill="none" stroke="#1e40af" stroke-width="2.5"/><line x1="20" y1="70" x2="100" y2="70" stroke="#2563eb" stroke-width="4"/><polyline points="56,64 65,70 56,76" fill="none" stroke="#1e40af" stroke-width="2.5"/>' + diagLabel(60, 102, 'SAME GAP', '#1d4ed8', 12)],
    ['symmetry', 'Line of Symmetry (Mirror)', 'geometry', 'fold mirror identical halves',
      '<polygon points="60,24 94,54 78,86 60,78 42,86 26,54" fill="#ede9fe" stroke="#6d28d9" stroke-width="2.5"/><line x1="60" y1="16" x2="60" y2="94" stroke="#be123c" stroke-width="2.5" stroke-dasharray="5 3"/>' + diagLabel(60, 108, 'MIRROR FOLD', '#be123c', 11)],
    ['radius', 'Radius (Center to Edge)', 'geometry', 'circle half diameter center',
      '<circle cx="60" cy="54" r="34" fill="#eff6ff" stroke="#0f172a" stroke-width="2.5"/><circle cx="60" cy="54" r="4" fill="#be123c"/><line x1="60" y1="54" x2="94" y2="54" stroke="#be123c" stroke-width="3.5"/>' + diagLabel(77, 46, 'r', '#be123c', 15) + diagLabel(60, 106, 'CENTER TO EDGE', '#be123c', 11)],
    ['diameter', 'Diameter (Full Width)', 'geometry', 'circle chord through center',
      '<circle cx="60" cy="54" r="34" fill="#eff6ff" stroke="#0f172a" stroke-width="2.5"/><line x1="26" y1="54" x2="94" y2="54" stroke="#1d4ed8" stroke-width="3.5"/><circle cx="60" cy="54" r="4" fill="#0f172a"/>' + diagLabel(60, 44, 'd = 2r', '#1d4ed8', 13) + diagLabel(60, 106, 'ACROSS CENTER', '#1d4ed8', 11)],
    ['circumference', 'Circumference (Circle Edge)', 'geometry', 'perimeter round circle pi',
      '<circle cx="60" cy="54" r="30" fill="#ffffff" stroke="#94a3b8" stroke-width="1.5"/><path d="M60 18 A36 36 0 1 1 26 42" fill="none" stroke="#047857" stroke-width="4"/><polygon points="26,42 20,33 32,33" fill="#047857"/>' + diagLabel(60, 58, 'C = pi d', '#047857', 12) + diagLabel(60, 106, 'OUTER RIM', '#047857', 11)],
    ['polygon', 'Polygon (Closed Straight Sides)', 'geometry', 'pentagon hexagon sides vertices',
      '<polygon points="60,20 94,44 80,82 40,82 26,44" fill="#fef3c7" stroke="#b45309" stroke-width="3"/><circle cx="60" cy="20" r="3.5" fill="#be123c"/><circle cx="94" cy="44" r="3.5" fill="#be123c"/><circle cx="80" cy="82" r="3.5" fill="#be123c"/><circle cx="40" cy="82" r="3.5" fill="#be123c"/><circle cx="26" cy="44" r="3.5" fill="#be123c"/>' + diagLabel(60, 104, 'CLOSED SIDES', '#b45309', 11)],
    ['coordinate', 'Coordinate Plane (x, y)', 'geometry', 'ordered pair axis grid plot',
      '<line x1="60" y1="18" x2="60" y2="90" stroke="#0f172a" stroke-width="2"/><line x1="20" y1="54" x2="100" y2="54" stroke="#0f172a" stroke-width="2"/><line x1="60" y1="34" x2="82" y2="34" stroke="#94a3b8" stroke-dasharray="3 2"/><line x1="82" y1="34" x2="82" y2="54" stroke="#94a3b8" stroke-dasharray="3 2"/><circle cx="82" cy="34" r="5" fill="#be123c"/>' + diagLabel(84, 27, '(x,y)', '#be123c', 12) + diagLabel(60, 106, 'ORDERED PAIR', '#334155', 11)],
    ['graph', 'Bar Graph (Data Chart)', 'math', 'data chart axis bars',
      '<line x1="24" y1="22" x2="24" y2="84" stroke="#0f172a" stroke-width="2.5"/><line x1="24" y1="84" x2="98" y2="84" stroke="#0f172a" stroke-width="2.5"/><rect x="32" y="54" width="14" height="30" fill="#2563eb"/><rect x="54" y="34" width="14" height="50" fill="#0d9488"/><rect x="76" y="44" width="14" height="40" fill="#d97706"/>' + diagLabel(60, 104, 'DATA CHART', '#334155', 11)],
    ['mean', 'Mean (Fair-Share Average)', 'math', 'average statistics central tendency',
      '<rect x="24" y="56" width="14" height="24" fill="#93c5fd"/><rect x="44" y="28" width="14" height="52" fill="#93c5fd"/><rect x="64" y="44" width="14" height="36" fill="#93c5fd"/><rect x="84" y="60" width="14" height="20" fill="#93c5fd"/><line x1="18" y1="47" x2="102" y2="47" stroke="#be123c" stroke-width="2.5" stroke-dasharray="5 3"/>' + diagLabel(60, 102, 'AVERAGE LINE', '#be123c', 11)],
    ['median', 'Median (Ordered Middle)', 'math', 'middle ordered data',
      '<rect x="20" y="64" width="12" height="16" fill="#cbd5e1"/><rect x="36" y="54" width="12" height="26" fill="#cbd5e1"/><rect x="54" y="42" width="12" height="38" fill="#7c3aed"/><rect x="72" y="32" width="12" height="48" fill="#cbd5e1"/><rect x="88" y="22" width="12" height="58" fill="#cbd5e1"/>' + diagLabel(60, 102, 'MIDDLE VALUE', '#6d28d9', 11)],
    ['probability', 'Probability (Chance Spinner)', 'math', 'chance likely spinner odds',
      '<circle cx="60" cy="52" r="32" fill="#fef3c7" stroke="#0f172a" stroke-width="2"/><path d="M60 52 L60 20 A32 32 0 0 1 92 52 Z" fill="#2563eb"/><line x1="60" y1="52" x2="80" y2="34" stroke="#be123c" stroke-width="3.5"/><circle cx="60" cy="52" r="4" fill="#0f172a"/>' + diagLabel(60, 104, '1 IN 4 CHANCE', '#1d4ed8', 11)],
    ['measure', 'Measure (Ruler Units)', 'math', 'ruler inches centimeters length',
      '<rect x="16" y="40" width="88" height="28" rx="3" fill="#fde68a" stroke="#b45309" stroke-width="2"/><line x1="28" y1="40" x2="28" y2="54" stroke="#0f172a" stroke-width="2"/><line x1="44" y1="40" x2="44" y2="49" stroke="#0f172a" stroke-width="1.5"/><line x1="60" y1="40" x2="60" y2="54" stroke="#0f172a" stroke-width="2"/><line x1="76" y1="40" x2="76" y2="49" stroke="#0f172a" stroke-width="1.5"/><line x1="92" y1="40" x2="92" y2="54" stroke="#0f172a" stroke-width="2"/>' + diagLabel(60, 96, 'UNITS ON RULER', '#92400e', 11)],

    // Geography & Earth
    ['compass', 'Compass Rose (Directions)', 'geography', 'north south east west map',
      '<circle cx="60" cy="56" r="28" fill="#ffffff" stroke="#475569" stroke-width="2"/><polygon points="60,22 66,50 60,56 54,50" fill="#be123c"/><polygon points="60,90 66,62 60,56 54,62" fill="#334155"/>' + diagLabel(60, 18, 'N', '#be123c', 13) + diagLabel(60, 108, 'S', '#334155', 13) + diagLabel(18, 61, 'W', '#334155', 13) + diagLabel(102, 61, 'E', '#334155', 13)],
    ['north', 'North (Up on Map)', 'geography', 'direction cardinal compass',
      '<circle cx="60" cy="60" r="28" fill="#ffffff" stroke="#64748b" stroke-width="2"/><path d="M60 76 L60 24" stroke="#be123c" stroke-width="4"/><polygon points="60,16 50,34 70,34" fill="#be123c"/>' + diagLabel(60, 105, 'NORTH (N)', '#be123c', 12)],
    ['south', 'South (Down on Map)', 'geography', 'direction cardinal compass',
      '<circle cx="60" cy="52" r="28" fill="#ffffff" stroke="#64748b" stroke-width="2"/><path d="M60 36 L60 88" stroke="#1d4ed8" stroke-width="4"/><polygon points="60,96 50,78 70,78" fill="#1d4ed8"/>' + diagLabel(60, 110, 'SOUTH (S)', '#1d4ed8', 11)],
    ['east', 'East (Right on Map)', 'geography', 'direction cardinal compass sunrise',
      '<circle cx="52" cy="54" r="28" fill="#ffffff" stroke="#64748b" stroke-width="2"/><path d="M36 54 L88 54" stroke="#047857" stroke-width="4"/><polygon points="96,54 78,44 78,64" fill="#047857"/>' + diagLabel(60, 104, 'EAST (E)', '#047857', 12)],
    ['west', 'West (Left on Map)', 'geography', 'direction cardinal compass sunset',
      '<circle cx="68" cy="54" r="28" fill="#ffffff" stroke="#64748b" stroke-width="2"/><path d="M84 54 L32 54" stroke="#b45309" stroke-width="4"/><polygon points="24,54 42,44 42,64" fill="#b45309"/>' + diagLabel(60, 104, 'WEST (W)', '#b45309', 12)],
    ['equator', 'Equator (0 deg Earth Belt)', 'geography', 'latitude globe tropical middle',
      '<circle cx="60" cy="54" r="32" fill="#bae6fd" stroke="#0284c7" stroke-width="2"/><ellipse cx="60" cy="54" rx="32" ry="8" fill="none" stroke="#be123c" stroke-width="3.5"/><line x1="20" y1="54" x2="100" y2="54" stroke="#be123c" stroke-width="2" stroke-dasharray="4 3"/>' + diagLabel(60, 104, 'EQUATOR 0°', '#be123c', 12)],
    ['hemisphere', 'Hemisphere (Half of Earth)', 'geography', 'northern southern globe half',
      '<circle cx="60" cy="54" r="32" fill="#ffffff" stroke="#0f172a" stroke-width="2"/><path d="M28 54 A32 32 0 0 1 92 54 Z" fill="#0284c7" stroke="#0f172a" stroke-width="2"/>' + diagLabel(60, 44, 'NORTH', '#ffffff', 10) + diagLabel(60, 72, 'SOUTH', '#475569', 10) + diagLabel(60, 104, 'HALF GLOBE', '#0369a1', 11)],
    ['latitude', 'Latitude (Flat Across Lines)', 'geography', 'parallels globe horizontal',
      '<circle cx="60" cy="54" r="32" fill="#e0f2fe" stroke="#0369a1" stroke-width="2"/><line x1="34" y1="36" x2="86" y2="36" stroke="#1d4ed8" stroke-width="2.5"/><line x1="28" y1="54" x2="92" y2="54" stroke="#be123c" stroke-width="3"/><line x1="34" y1="72" x2="86" y2="72" stroke="#1d4ed8" stroke-width="2.5"/>' + diagLabel(60, 104, 'FLAT LINES (N/S)', '#1d4ed8', 10)],
    ['longitude', 'Longitude (Pole-to-Pole Arcs)', 'geography', 'meridian globe vertical',
      '<circle cx="60" cy="54" r="32" fill="#e0f2fe" stroke="#0369a1" stroke-width="2"/><line x1="60" y1="22" x2="60" y2="86" stroke="#be123c" stroke-width="2.5"/><ellipse cx="60" cy="54" rx="16" ry="32" fill="none" stroke="#1d4ed8" stroke-width="2"/>' + diagLabel(60, 104, 'LONG ARCS (E/W)', '#1d4ed8', 10)],
    ['erosion', 'Erosion (Water Moves Soil)', 'geography', 'river sediment wear soil rock',
      '<polygon points="16,44 50,44 64,76 16,76" fill="#d6d3d1" stroke="#57554e" stroke-width="2"/><polygon points="74,56 104,56 104,76 66,76" fill="#d6d3d1" stroke="#57554e" stroke-width="2"/><path d="M50 48 Q64 60 88 74" fill="none" stroke="#0284c7" stroke-width="4"/><circle cx="72" cy="70" r="2.5" fill="#78350f"/><circle cx="80" cy="74" r="2.5" fill="#78350f"/>' + diagLabel(60, 102, 'CARRIES ROCK/SOIL', '#0369a1', 10)],
    ['weathering', 'Weathering (Rock Breaks Down)', 'geography', 'crack frost rain rock break',
      '<polygon points="28,78 44,34 62,38 56,56 44,78" fill="#a8a29e" stroke="#44403c" stroke-width="2"/><polygon points="62,78 68,42 88,46 94,78" fill="#a8a29e" stroke="#44403c" stroke-width="2"/><line x1="60" y1="30" x2="60" y2="78" stroke="#be123c" stroke-width="2" stroke-dasharray="3 2"/>' + diagLabel(60, 102, 'BREAKS IN PLACE', '#57554e', 10)],
    ['volcano', 'Volcano (Magma & Eruption)', 'geography', 'lava crust earth eruption mountain',
      '<polygon points="20,84 48,40 72,40 100,84" fill="#78350f"/><polygon points="55,84 57,40 63,40 65,84" fill="#ef4444"/><path d="M60 40 C50 26 42 26 36 22 M60 40 C70 26 78 26 84 22" fill="none" stroke="#f97316" stroke-width="3"/><circle cx="60" cy="24" r="7" fill="#94a3b8"/>' + diagLabel(60, 104, 'MAGMA -> LAVA', '#b45309', 11)],
    ['orbit', 'Orbit (Curved Path Around)', 'science', 'planet sun ellipse gravity path',
      '<ellipse cx="60" cy="54" rx="38" ry="22" fill="none" stroke="#475569" stroke-width="2" stroke-dasharray="4 3"/><circle cx="48" cy="54" r="10" fill="#f59e0b"/><circle cx="94" cy="48" r="6" fill="#2563eb"/>' + diagLabel(60, 102, 'ORBIT PATH', '#334155', 11)],
    ['eclipse', 'Eclipse (Shadow Alignment)', 'science', 'sun moon earth shadow',
      '<circle cx="24" cy="54" r="13" fill="#f59e0b"/><polygon points="56,48 92,42 92,66 56,60" fill="#cbd5e1"/><circle cx="56" cy="54" r="6" fill="#475569"/><circle cx="94" cy="54" r="10" fill="#0284c7"/>' + diagLabel(60, 102, 'SHADOW CONE', '#334155', 11)],

    // Physical & Life Science
    ['evaporate', 'Evaporate (Liquid -> Vapor)', 'science', 'water cycle heat steam gas rise',
      '<rect x="20" y="64" width="80" height="22" rx="4" fill="#38bdf8"/><path d="M38 58 Q33 46 38 34 M60 58 Q55 46 60 34 M82 58 Q77 46 82 34" fill="none" stroke="#0284c7" stroke-width="3" stroke-linecap="round"/><polygon points="60,26 54,36 66,36" fill="#0284c7"/>' + diagLabel(60, 104, 'LIQUID -> GAS', '#0369a1', 11)],
    ['condense', 'Condense (Gas -> Droplets)', 'science', 'water cycle cloud cool droplet',
      '<ellipse cx="60" cy="40" rx="28" ry="15" fill="#cbd5e1" stroke="#475569" stroke-width="2"/><path d="M46 62 Q40 72 46 76 Q52 72 46 62 Z" fill="#0284c7"/><path d="M62 66 Q56 76 62 80 Q68 76 62 66 Z" fill="#0284c7"/><path d="M76 60 Q70 70 76 74 Q82 70 76 60 Z" fill="#0284c7"/>' + diagLabel(60, 104, 'GAS -> LIQUID', '#0369a1', 11)],
    ['precipitation', 'Precipitation (Rain/Snow Falls)', 'science', 'water cycle rain snow hail fall',
      '<ellipse cx="60" cy="36" rx="28" ry="14" fill="#94a3b8"/><line x1="42" y1="54" x2="38" y2="74" stroke="#0284c7" stroke-width="3.5" stroke-linecap="round"/><line x1="60" y1="54" x2="56" y2="76" stroke="#0284c7" stroke-width="3.5" stroke-linecap="round"/><line x1="78" y1="54" x2="74" y2="74" stroke="#0284c7" stroke-width="3.5" stroke-linecap="round"/>' + diagLabel(60, 104, 'FALLING WATER', '#0369a1', 11)],
    ['solid', 'Solid (Locked Particles)', 'science', 'matter state packed rigid',
      '<rect x="28" y="24" width="64" height="58" rx="6" fill="#f1f5f9" stroke="#334155" stroke-width="2.5"/><circle cx="42" cy="38" r="6" fill="#1d4ed8"/><circle cx="60" cy="38" r="6" fill="#1d4ed8"/><circle cx="78" cy="38" r="6" fill="#1d4ed8"/><circle cx="42" cy="54" r="6" fill="#1d4ed8"/><circle cx="60" cy="54" r="6" fill="#1d4ed8"/><circle cx="78" cy="54" r="6" fill="#1d4ed8"/><circle cx="42" cy="70" r="6" fill="#1d4ed8"/><circle cx="60" cy="70" r="6" fill="#1d4ed8"/><circle cx="78" cy="70" r="6" fill="#1d4ed8"/>' + diagLabel(60, 104, 'FIXED SHAPE', '#1d4ed8', 11)],
    ['liquid', 'Liquid (Sliding Particles)', 'science', 'matter state fluid flow beaker',
      '<path d="M28 24 L28 80 L92 80 L92 24" fill="none" stroke="#334155" stroke-width="3"/><circle cx="42" cy="68" r="6" fill="#0284c7"/><circle cx="56" cy="70" r="6" fill="#0284c7"/><circle cx="70" cy="66" r="6" fill="#0284c7"/><circle cx="82" cy="70" r="6" fill="#0284c7"/><circle cx="48" cy="55" r="6" fill="#38bdf8"/><circle cx="64" cy="56" r="6" fill="#38bdf8"/><circle cx="78" cy="54" r="6" fill="#38bdf8"/>' + diagLabel(60, 104, 'TAKES CONTAINER', '#0369a1', 10)],
    ['gas', 'Gas (Fast Spread Particles)', 'science', 'matter state vapor expand',
      '<rect x="26" y="24" width="68" height="58" rx="6" fill="#f8fafc" stroke="#475569" stroke-width="2" stroke-dasharray="4 2"/><circle cx="38" cy="36" r="5" fill="#7c3aed"/><line x1="43" y1="36" x2="54" y2="30" stroke="#7c3aed" stroke-width="2"/><circle cx="76" cy="40" r="5" fill="#7c3aed"/><line x1="76" y1="45" x2="86" y2="56" stroke="#7c3aed" stroke-width="2"/><circle cx="52" cy="68" r="5" fill="#7c3aed"/><line x1="47" y1="68" x2="36" y2="62" stroke="#7c3aed" stroke-width="2"/>' + diagLabel(60, 104, 'SPREADS OUT', '#6d28d9', 11)],
    ['magnet', 'Magnet (N & S Poles + Field)', 'science', 'attraction force iron magnetic',
      '<path d="M36 74 L36 44 A24 24 0 0 1 84 44 L84 74" fill="none" stroke="#dc2626" stroke-width="12"/><rect x="30" y="64" width="12" height="14" fill="#94a3b8"/><rect x="78" y="64" width="12" height="14" fill="#1d4ed8"/><path d="M36 82 Q60 96 84 82" fill="none" stroke="#475569" stroke-width="2" stroke-dasharray="3 2"/>' + diagLabel(36, 75, 'N', '#0f172a', 10) + diagLabel(84, 75, 'S', '#ffffff', 10) + diagLabel(60, 108, 'MAGNETIC FIELD', '#dc2626', 10)],
    ['circuit', 'Closed Circuit (Energy Flow)', 'science', 'electricity battery bulb wire',
      '<rect x="26" y="34" width="68" height="44" rx="6" fill="none" stroke="#0f172a" stroke-width="3"/><rect x="20" y="46" width="12" height="20" fill="#d97706" stroke="#0f172a" stroke-width="2"/><circle cx="60" cy="34" r="10" fill="#fef08a" stroke="#ca8a04" stroke-width="2.5"/>' + diagLabel(60, 104, 'CLOSED LOOP', '#b45309', 11)],
    ['thermometer', 'Thermometer (Temperature)', 'science', 'heat cold celsius fahrenheit',
      '<rect x="52" y="20" width="16" height="54" rx="8" fill="#ffffff" stroke="#0f172a" stroke-width="2"/><circle cx="60" cy="76" r="12" fill="#dc2626" stroke="#0f172a" stroke-width="2"/><rect x="56" y="38" width="8" height="34" fill="#dc2626"/><line x1="72" y1="30" x2="80" y2="30" stroke="#0f172a" stroke-width="2"/><line x1="72" y1="44" x2="80" y2="44" stroke="#0f172a" stroke-width="2"/><line x1="72" y1="58" x2="80" y2="58" stroke="#0f172a" stroke-width="2"/>' + diagLabel(60, 106, 'TEMPERATURE', '#be123c', 11)],
    ['gravity', 'Gravity (Downward Pull)', 'science', 'weight mass earth fall pull',
      '<circle cx="60" cy="30" r="10" fill="#be123c"/><line x1="60" y1="44" x2="60" y2="74" stroke="#1d4ed8" stroke-width="4"/><polygon points="60,82 52,68 68,68" fill="#1d4ed8"/><path d="M18 86 Q60 78 102 86" fill="#047857"/>' + diagLabel(60, 106, 'PULLS DOWN', '#1d4ed8', 11)],
    ['friction', 'Friction (Surface Drag Force)', 'science', 'force heat rough slide resist',
      '<rect x="34" y="42" width="44" height="26" rx="4" fill="#2563eb"/><line x1="20" y1="70" x2="100" y2="70" stroke="#78350f" stroke-width="4"/><path d="M82 54 L98 54" stroke="#047857" stroke-width="3"/><polygon points="102,54 94,49 94,59" fill="#047857"/><path d="M44 76 L26 76" stroke="#dc2626" stroke-width="3"/><polygon points="20,76 28,71 28,81" fill="#dc2626"/>' + diagLabel(60, 102, 'OPPOSES MOTION', '#dc2626', 11)],
    ['force', 'Force (Push or Pull Vector)', 'science', 'newton motion push pull arrow',
      '<rect x="44" y="40" width="32" height="32" rx="4" fill="#f59e0b" stroke="#0f172a" stroke-width="2"/><path d="M16 56 L40 56" stroke="#1d4ed8" stroke-width="4"/><polygon points="44,56 35,50 35,62" fill="#1d4ed8"/><path d="M78 56 L102 56" stroke="#dc2626" stroke-width="4"/><polygon points="106,56 97,50 97,62" fill="#dc2626"/>' + diagLabel(60, 102, 'PUSH OR PULL', '#0f172a', 11)],
    ['energy', 'Energy (Work & Motion)', 'science', 'kinetic potential power transfer',
      '<polygon points="64,20 40,56 58,56 50,86 80,48 62,48" fill="#facc15" stroke="#b45309" stroke-width="2.5"/>' + diagLabel(60, 104, 'ABLE TO DO WORK', '#b45309', 10)],
    ['photosynthesis', 'Photosynthesis (Light -> Sugar)', 'science', 'plant leaf sunlight water oxygen',
      '<circle cx="30" cy="28" r="10" fill="#facc15"/><path d="M38 36 L50 48" stroke="#ca8a04" stroke-width="2.5"/><path d="M40 72 C40 46 80 42 84 62 C80 82 48 84 40 72 Z" fill="#16a34a" stroke="#14532d" stroke-width="2"/>' + diagLabel(60, 102, 'SUN + H2O -> FOOD', '#15803d', 10)],
    ['cell', 'Cell (Nucleus & Membrane)', 'science', 'biology nucleus organelle',
      '<ellipse cx="60" cy="54" rx="38" ry="28" fill="#dcfce7" stroke="#047857" stroke-width="3"/><circle cx="52" cy="52" r="12" fill="#7c3aed" stroke="#4c1d95" stroke-width="2"/><ellipse cx="78" cy="60" rx="8" ry="4" fill="#d97706"/>' + diagLabel(60, 104, 'BUILDING BLOCK', '#047857', 10)],
    ['atom', 'Atom (Nucleus & Electrons)', 'science', 'proton neutron electron matter',
      '<ellipse cx="60" cy="54" rx="34" ry="14" fill="none" stroke="#2563eb" stroke-width="2" transform="rotate(35 60 54)"/><ellipse cx="60" cy="54" rx="34" ry="14" fill="none" stroke="#2563eb" stroke-width="2" transform="rotate(-35 60 54)"/><circle cx="60" cy="54" r="8" fill="#dc2626"/><circle cx="32" cy="38" r="4" fill="#1d4ed8"/><circle cx="88" cy="38" r="4" fill="#1d4ed8"/>' + diagLabel(60, 104, 'NUCLEUS + ORBIT', '#1d4ed8', 10)],
    ['molecule', 'Molecule (Bonded Atoms H2O)', 'science', 'chemistry bond atoms',
      '<line x1="60" y1="44" x2="36" y2="66" stroke="#475569" stroke-width="4"/><line x1="60" y1="44" x2="84" y2="66" stroke="#475569" stroke-width="4"/><circle cx="60" cy="44" r="14" fill="#dc2626" stroke="#0f172a" stroke-width="2"/><circle cx="36" cy="66" r="9" fill="#e2e8f0" stroke="#0f172a" stroke-width="2"/><circle cx="84" cy="66" r="9" fill="#e2e8f0" stroke="#0f172a" stroke-width="2"/>' + diagLabel(60, 48, 'O', '#ffffff', 12) + diagLabel(36, 70, 'H', '#0f172a', 10) + diagLabel(84, 70, 'H', '#0f172a', 10) + diagLabel(60, 104, 'BONDED ATOMS', '#334155', 10)],
    ['ecosystem', 'Ecosystem (Energy Cycle)', 'science', 'food web habitat living',
      '<circle cx="60" cy="28" r="9" fill="#f59e0b"/><circle cx="30" cy="68" r="11" fill="#16a34a"/><circle cx="90" cy="68" r="11" fill="#2563eb"/><path d="M50 34 L34 56 M44 68 L76 68 M84 56 L68 34" stroke="#475569" stroke-width="2.5"/>' + diagLabel(60, 104, 'LIVING + NONLIVING', '#0f172a', 10)],
    ['habitat', 'Habitat (Natural Home)', 'science', 'shelter food water ecosystem',
      '<rect x="18" y="68" width="84" height="16" fill="#0284c7"/><polygon points="20,68 42,36 64,68" fill="#16a34a"/><rect x="74" y="48" width="24" height="20" fill="#a16207"/>' + diagLabel(60, 104, 'FOOD + SHELTER', '#047857', 10)],
    ['fossil', 'Fossil (Rock Layer Imprint)', 'science', 'ancient layers trace rock',
      '<rect x="20" y="26" width="80" height="58" rx="6" fill="#e7e5e4" stroke="#57554e" stroke-width="2"/><line x1="20" y1="44" x2="100" y2="44" stroke="#a8a29e" stroke-width="2"/><line x1="20" y1="68" x2="100" y2="68" stroke="#a8a29e" stroke-width="2"/><circle cx="60" cy="56" r="14" fill="none" stroke="#78350f" stroke-width="3"/><circle cx="60" cy="56" r="6" fill="none" stroke="#78350f" stroke-width="2.5"/>' + diagLabel(60, 104, 'ANCIENT TRACE', '#78350f', 11)],

    // ELA / Word Parts / Reasoning
    ['prefix', 'Prefix (Front Word Part)', 'ela', 'affix before root word',
      '<rect x="16" y="40" width="38" height="28" rx="5" fill="#2563eb"/><rect x="60" y="40" width="44" height="28" rx="5" fill="#e2e8f0" stroke="#64748b" stroke-width="1.5"/>' + diagLabel(35, 59, 'pre-', '#ffffff', 13) + diagLabel(82, 59, 'heat', '#0f172a', 13) + diagLabel(60, 100, 'BEFORE ROOT', '#1d4ed8', 11)],
    ['suffix', 'Suffix (End Word Part)', 'ela', 'affix after root word',
      '<rect x="16" y="40" width="44" height="28" rx="5" fill="#e2e8f0" stroke="#64748b" stroke-width="1.5"/><rect x="66" y="40" width="38" height="28" rx="5" fill="#7c3aed"/>' + diagLabel(38, 59, 'help', '#0f172a', 13) + diagLabel(85, 59, '-ful', '#ffffff', 13) + diagLabel(60, 100, 'AFTER ROOT', '#6d28d9', 11)],
    ['root_word', 'Root Word (Core Meaning)', 'ela', 'base morphology word part',
      '<rect x="14" y="40" width="26" height="28" rx="4" fill="#cbd5e1"/><rect x="44" y="36" width="34" height="36" rx="5" fill="#047857"/><rect x="82" y="40" width="24" height="28" rx="4" fill="#cbd5e1"/>' + diagLabel(61, 59, 'port', '#ffffff', 13) + diagLabel(60, 100, 'CORE MEANING', '#047857', 11)],
    ['syllable', 'Syllables (Beat Chunks)', 'ela', 'phonology vowel beat word chunks',
      '<rect x="16" y="38" width="26" height="24" rx="4" fill="#dbeafe" stroke="#2563eb"/><rect x="47" y="38" width="26" height="24" rx="4" fill="#dbeafe" stroke="#2563eb"/><rect x="78" y="38" width="26" height="24" rx="4" fill="#dbeafe" stroke="#2563eb"/><path d="M20 72 Q29 82 38 72 M51 72 Q60 82 69 72 M82 72 Q91 82 100 72" fill="none" stroke="#be123c" stroke-width="2.5"/>' + diagLabel(29, 55, 'ba', '#1d4ed8', 12) + diagLabel(60, 55, 'na', '#1d4ed8', 12) + diagLabel(91, 55, 'na', '#1d4ed8', 12) + diagLabel(60, 104, 'WORD BEATS', '#be123c', 11)],
    ['synonym', 'Synonym (Same Meaning)', 'ela', 'similar meaning words',
      '<rect x="16" y="36" width="36" height="28" rx="12" fill="#dcfce7" stroke="#047857" stroke-width="2"/><rect x="68" y="36" width="36" height="28" rx="12" fill="#dcfce7" stroke="#047857" stroke-width="2"/>' + diagLabel(34, 54, 'big', '#047857', 12) + diagLabel(60, 55, '=', '#047857', 16) + diagLabel(86, 54, 'huge', '#047857', 12) + diagLabel(60, 98, 'SAME MEANING', '#047857', 11)],
    ['antonym', 'Antonym (Opposite Meaning)', 'ela', 'opposite hot cold up down',
      '<rect x="16" y="36" width="36" height="28" rx="8" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/><rect x="68" y="36" width="36" height="28" rx="8" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/>' + diagLabel(34, 54, 'hot', '#b91c1c', 12) + diagLabel(60, 54, '<>', '#334155', 14) + diagLabel(86, 54, 'cold', '#1d4ed8', 12) + diagLabel(60, 98, 'OPPOSITES', '#334155', 11)],
    ['compare', 'Compare (Alike & Shared)', 'ela', 'venn similarity same alike',
      '<circle cx="44" cy="52" r="24" fill="#bfdbfe" fill-opacity="0.65" stroke="#1d4ed8" stroke-width="2"/><circle cx="76" cy="52" r="24" fill="#fde68a" fill-opacity="0.65" stroke="#b45309" stroke-width="2"/><ellipse cx="60" cy="52" rx="8" ry="18" fill="#16a34a"/>' + diagLabel(60, 98, 'HOW ALIKE', '#15803d', 11)],
    ['contrast', 'Contrast (Differences)', 'ela', 'venn differ different apart',
      '<circle cx="44" cy="52" r="24" fill="#1d4ed8" stroke="#0f172a" stroke-width="2"/><circle cx="76" cy="52" r="24" fill="#dc2626" stroke="#0f172a" stroke-width="2"/><ellipse cx="60" cy="52" rx="8" ry="18" fill="#ffffff"/>' + diagLabel(60, 98, 'HOW DIFFERENT', '#be123c', 11)],
    ['cause', 'Cause (Why It Happens)', 'ela', 'reason trigger action effect',
      '<rect x="16" y="38" width="34" height="30" rx="5" fill="#2563eb"/><rect x="70" y="38" width="34" height="30" rx="5" fill="#e2e8f0" stroke="#64748b" stroke-width="1.5"/><path d="M52 53 L66 53" stroke="#0f172a" stroke-width="3"/><polygon points="70,53 62,48 62,58" fill="#0f172a"/>' + diagLabel(33, 57, 'WHY', '#ffffff', 12) + diagLabel(60, 100, 'FIRST ACTION', '#1d4ed8', 11)],
    ['effect', 'Effect (What Happens Next)', 'ela', 'result outcome consequence',
      '<rect x="16" y="38" width="34" height="30" rx="5" fill="#e2e8f0" stroke="#64748b" stroke-width="1.5"/><rect x="70" y="38" width="34" height="30" rx="5" fill="#d97706"/><path d="M52 53 L66 53" stroke="#0f172a" stroke-width="3"/><polygon points="70,53 62,48 62,58" fill="#0f172a"/>' + diagLabel(87, 57, 'END', '#ffffff', 12) + diagLabel(60, 100, 'RESULT', '#b45309', 11)],
    ['sequence', 'Sequence (Order 1 -> 2 -> 3)', 'ela', 'first next last steps order',
      '<rect x="16" y="40" width="22" height="28" rx="4" fill="#2563eb"/><rect x="49" y="40" width="22" height="28" rx="4" fill="#0d9488"/><rect x="82" y="40" width="22" height="28" rx="4" fill="#7c3aed"/>' + diagLabel(27, 59, '1', '#ffffff', 14) + diagLabel(60, 59, '2', '#ffffff', 14) + diagLabel(93, 59, '3', '#ffffff', 14) + diagLabel(60, 100, 'FIRST -> NEXT -> LAST', '#334155', 9)],
    ['timeline', 'Timeline (Events Over Time)', 'ela', 'history dates order chronology',
      '<line x1="16" y1="58" x2="104" y2="58" stroke="#0f172a" stroke-width="3"/><circle cx="30" cy="58" r="5" fill="#2563eb"/><circle cx="60" cy="58" r="5" fill="#0d9488"/><circle cx="90" cy="58" r="5" fill="#be123c"/><line x1="30" y1="53" x2="30" y2="38" stroke="#2563eb" stroke-width="2"/><line x1="60" y1="53" x2="60" y2="38" stroke="#0d9488" stroke-width="2"/><line x1="90" y1="53" x2="90" y2="38" stroke="#be123c" stroke-width="2"/>' + diagLabel(60, 98, 'EVENTS IN ORDER', '#334155', 11)],
    ['summary', 'Summary (Short Key Retell)', 'ela', 'distill brief key points',
      '<polygon points="24,26 96,26 70,60 50,60" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/><rect x="48" y="60" width="24" height="20" fill="#1d4ed8"/>' + diagLabel(60, 44, 'ALL TEXT', '#1e40af', 10) + diagLabel(60, 102, 'SHORT KEY POINTS', '#1d4ed8', 10)],
    ['evidence', 'Evidence (Text Proof Clue)', 'ela', 'proof detail cite quote',
      '<rect x="22" y="24" width="54" height="62" rx="4" fill="#ffffff" stroke="#64748b" stroke-width="2"/><rect x="28" y="42" width="38" height="10" fill="#fde047"/><circle cx="76" cy="58" r="14" fill="#e0f2fe" fill-opacity="0.7" stroke="#1d4ed8" stroke-width="3"/><line x1="86" y1="68" x2="98" y2="82" stroke="#1d4ed8" stroke-width="4" stroke-linecap="round"/>' + diagLabel(60, 104, 'FIND PROOF', '#1d4ed8', 11)],
    ['inference', 'Inference (Clue + Know)', 'ela', 'deduce conclusion clue schema',
      '<rect x="18" y="34" width="32" height="32" rx="6" fill="#fef3c7" stroke="#b45309" stroke-width="2"/>' + diagLabel(34, 54, 'CLUE', '#b45309', 10) + diagLabel(58, 54, '+', '#0f172a', 15) + '<circle cx="84" cy="48" r="14" fill="#fde047" stroke="#ca8a04" stroke-width="2"/>' + diagLabel(84, 52, 'IDEA', '#713f12', 10) + diagLabel(60, 102, 'CLUE + THINKING', '#b45309', 10)],
    ['main_idea', 'Main Idea (Topic & Details)', 'ela', 'central idea supporting details',
      '<rect x="20" y="24" width="80" height="22" rx="6" fill="#1d4ed8"/>' + diagLabel(60, 39, 'MAIN IDEA', '#ffffff', 11) + '<rect x="22" y="56" width="20" height="24" fill="#93c5fd"/><rect x="50" y="56" width="20" height="24" fill="#93c5fd"/><rect x="78" y="56" width="20" height="24" fill="#93c5fd"/>' + diagLabel(60, 102, 'SUPPORTED BY DETAILS', '#1e40af', 9)],
    ['context', 'Context Clues (Nearby Words)', 'ela', 'meaning clues surrounding sentence',
      '<rect x="16" y="42" width="22" height="20" rx="3" fill="#cbd5e1"/><rect x="44" y="38" width="32" height="28" rx="4" fill="#fef08a" stroke="#ca8a04" stroke-width="2.5"/><rect x="82" y="42" width="22" height="20" rx="3" fill="#cbd5e1"/>' + diagLabel(60, 56, 'WORD', '#713f12', 10) + '<path d="M27 36 Q40 24 54 34 M93 36 Q80 24 66 34" fill="none" stroke="#1d4ed8" stroke-width="2"/>' + diagLabel(60, 100, 'NEARBY CLUES', '#1d4ed8', 11)],

    // Additional Curriculum Essentials (70+ total)
    ['right_angle', 'Right Angle (90 deg Corner)', 'geometry', 'square corner perpendicular',
      '<line x1="28" y1="78" x2="92" y2="78" stroke="#0f172a" stroke-width="4"/><line x1="28" y1="26" x2="28" y2="78" stroke="#0f172a" stroke-width="4"/><rect x="28" y="60" width="18" height="18" fill="#fee2e2" stroke="#be123c" stroke-width="2.5"/>' + diagLabel(66, 62, '90°', '#be123c', 16) + diagLabel(60, 104, 'SQUARE CORNER', '#be123c', 11)],
    ['triangle', 'Triangle (3 Sides, 3 Angles)', 'geometry', 'polygon base height angle',
      '<polygon points="60,24 94,80 26,80" fill="#dbeafe" stroke="#1d4ed8" stroke-width="3"/><line x1="60" y1="24" x2="60" y2="80" stroke="#be123c" stroke-width="2" stroke-dasharray="4 3"/>' + diagLabel(60, 104, '3 SIDES / 180°', '#1d4ed8', 11)],
    ['rectangle', 'Rectangle (4 Right Angles)', 'geometry', 'quadrilateral length width opposite',
      '<rect x="20" y="32" width="80" height="46" fill="#e0f2fe" stroke="#0284c7" stroke-width="3"/><rect x="20" y="66" width="12" height="12" fill="none" stroke="#be123c" stroke-width="2"/>' + diagLabel(60, 102, 'LENGTH x WIDTH', '#0369a1', 11)],
    ['square', 'Square (4 Equal Sides)', 'geometry', 'quadrilateral equal right angles',
      '<rect x="30" y="24" width="60" height="60" fill="#ede9fe" stroke="#6d28d9" stroke-width="3"/><line x1="56" y1="19" x2="64" y2="29" stroke="#be123c" stroke-width="2"/><line x1="56" y1="79" x2="64" y2="89" stroke="#be123c" stroke-width="2"/>' + diagLabel(60, 104, '4 EQUAL SIDES', '#6d28d9', 11)],
    ['addition', 'Addition (Combine Parts)', 'math', 'add sum plus combine total',
      '<circle cx="28" cy="52" r="8" fill="#2563eb"/><circle cx="46" cy="52" r="8" fill="#2563eb"/>' + diagLabel(62, 58, '+', '#0f172a', 20) + '<circle cx="80" cy="52" r="8" fill="#16a34a"/>' + diagLabel(60, 96, '2 + 1 = 3', '#0f172a', 14)],
    ['subtraction', 'Subtraction (Take Away)', 'math', 'minus difference remain',
      '<circle cx="28" cy="52" r="8" fill="#2563eb"/><circle cx="50" cy="52" r="8" fill="#2563eb"/><circle cx="72" cy="52" r="8" fill="#e2e8f0" stroke="#dc2626" stroke-width="2" stroke-dasharray="3 2"/><line x1="64" y1="42" x2="80" y2="62" stroke="#dc2626" stroke-width="3"/>' + diagLabel(60, 96, '3 - 1 = 2', '#dc2626', 14)],
    ['number_line', 'Number Line (Equal Jumps)', 'math', 'interval order count jump',
      '<line x1="14" y1="62" x2="106" y2="62" stroke="#0f172a" stroke-width="2.5"/><line x1="22" y1="54" x2="22" y2="70" stroke="#0f172a" stroke-width="2"/><line x1="47" y1="54" x2="47" y2="70" stroke="#0f172a" stroke-width="2"/><line x1="72" y1="54" x2="72" y2="70" stroke="#0f172a" stroke-width="2"/><line x1="97" y1="54" x2="97" y2="70" stroke="#0f172a" stroke-width="2"/><path d="M22 52 Q34 34 47 52 M47 52 Q59 34 72 52" fill="none" stroke="#2563eb" stroke-width="2.5"/>' + diagLabel(22, 84, '0', '#334155', 11) + diagLabel(47, 84, '1', '#334155', 11) + diagLabel(72, 84, '2', '#334155', 11) + diagLabel(97, 84, '3', '#334155', 11)],
    ['place_value', 'Place Value (H - T - O)', 'math', 'hundreds tens ones digit base ten',
      '<rect x="16" y="34" width="24" height="40" fill="#dbeafe" stroke="#1d4ed8"/><rect x="46" y="42" width="12" height="32" fill="#dcfce7" stroke="#047857"/><rect x="74" y="62" width="12" height="12" fill="#fef3c7" stroke="#b45309"/>' + diagLabel(28, 28, 'H', '#1d4ed8', 11) + diagLabel(52, 28, 'T', '#047857', 11) + diagLabel(80, 28, 'O', '#b45309', 11) + diagLabel(60, 100, 'BASE-10 BLOCKS', '#334155', 11)],
    ['congruent', 'Congruent (Same Size & Shape)', 'geometry', 'identical match shape size',
      '<polygon points="34,32 50,70 18,70" fill="#0d9488" stroke="#0f172a" stroke-width="2"/><polygon points="84,32 100,70 68,70" fill="#0d9488" stroke="#0f172a" stroke-width="2"/>' + diagLabel(60, 100, 'SAME SIZE + SHAPE', '#0f766e', 10)],
    ['peninsula', 'Peninsula (Water on 3 Sides)', 'geography', 'landform coast water sea',
      '<rect x="16" y="24" width="88" height="62" rx="6" fill="#38bdf8"/><path d="M16 40 L68 40 C80 40 80 68 68 68 L16 68 Z" fill="#84cc16" stroke="#3f6212" stroke-width="2"/>' + diagLabel(44, 58, 'LAND', '#1a2e05', 11) + diagLabel(60, 104, 'WATER ON 3 SIDES', '#0369a1', 10)],
    ['plateau', 'Plateau (High Flat Land)', 'geography', 'landform mesa elevation plain',
      '<polygon points="16,80 34,42 86,42 104,80" fill="#d97706" stroke="#78350f" stroke-width="2"/><line x1="34" y1="42" x2="86" y2="42" stroke="#15803d" stroke-width="5"/>' + diagLabel(60, 102, 'HIGH FLAT TOP', '#92400e', 11)],
    ['island', 'Island (Water All Around)', 'geography', 'landform ocean sea',
      '<rect x="16" y="24" width="88" height="62" rx="6" fill="#0284c7"/><ellipse cx="60" cy="54" rx="22" ry="15" fill="#fde047" stroke="#ca8a04" stroke-width="2"/><ellipse cx="60" cy="52" rx="14" ry="9" fill="#16a34a"/>' + diagLabel(60, 104, 'WATER ALL AROUND', '#0369a1', 10)],
    ['axis', 'Axis (X & Y Reference Line)', 'math', 'graph coordinate line origin',
      '<line x1="26" y1="22" x2="26" y2="82" stroke="#1d4ed8" stroke-width="3.5"/><line x1="26" y1="82" x2="96" y2="82" stroke="#be123c" stroke-width="3.5"/>' + diagLabel(18, 32, 'Y', '#1d4ed8', 13) + diagLabel(94, 74, 'X', '#be123c', 13) + diagLabel(60, 104, 'X & Y AXES', '#334155', 11)],
    ['hypothesis', 'Hypothesis (Testable Claim)', 'science', 'experiment predict if then',
      '<rect x="18" y="34" width="38" height="30" rx="5" fill="#ede9fe" stroke="#6d28d9"/><rect x="64" y="34" width="38" height="30" rx="5" fill="#dcfce7" stroke="#047857"/>' + diagLabel(37, 53, 'IF...', '#6d28d9', 12) + diagLabel(83, 53, 'THEN', '#047857', 12) + diagLabel(60, 100, 'TESTABLE IDEA', '#6d28d9', 11)],
    ['spectrum', 'Spectrum (Light Wavelengths)', 'science', 'prism rainbow color light wave',
      '<polygon points="48,30 72,72 24,72" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/><line x1="16" y1="54" x2="36" y2="54" stroke="#0f172a" stroke-width="3"/><line x1="64" y1="46" x2="100" y2="38" stroke="#dc2626" stroke-width="3"/><line x1="66" y1="54" x2="100" y2="54" stroke="#16a34a" stroke-width="3"/><line x1="68" y1="62" x2="100" y2="70" stroke="#2563eb" stroke-width="3"/>' + diagLabel(60, 102, 'WHITE LIGHT SPLIT', '#1d4ed8', 10)],
    ['wavelength', 'Wavelength (Crest to Crest)', 'science', 'wave physics crest amplitude',
      '<path d="M16 56 Q30 24 44 56 T72 56 T100 56" fill="none" stroke="#2563eb" stroke-width="3.5"/><line x1="30" y1="24" x2="86" y2="24" stroke="#be123c" stroke-width="2" stroke-dasharray="3 2"/><circle cx="30" cy="36" r="3" fill="#be123c"/><circle cx="86" cy="36" r="3" fill="#be123c"/>' + diagLabel(58, 19, 'WAVELENGTH', '#be123c', 10) + diagLabel(60, 102, 'CREST TO CREST', '#1d4ed8', 10)],
    ['reflection', 'Reflection (Bounce Back)', 'science', 'mirror light ray angle',
      '<line x1="18" y1="78" x2="102" y2="78" stroke="#334155" stroke-width="4"/><line x1="24" y1="28" x2="60" y2="76" stroke="#f59e0b" stroke-width="3.5"/><line x1="60" y1="76" x2="96" y2="28" stroke="#f59e0b" stroke-width="3.5"/><polygon points="96,28 86,33 93,39" fill="#f59e0b"/>' + diagLabel(60, 104, 'BOUNCES BACK', '#b45309', 11)],
    ['refraction', 'Refraction (Light Bends)', 'science', 'lens water bend wave',
      '<rect x="16" y="54" width="88" height="30" fill="#bae6fd"/><line x1="34" y1="24" x2="58" y2="54" stroke="#d97706" stroke-width="3.5"/><line x1="58" y1="54" x2="72" y2="82" stroke="#b45309" stroke-width="3.5"/>' + diagLabel(60, 104, 'BENDS IN MEDIUM', '#0369a1', 10)],
    ['density', 'Density (Mass in Volume)', 'science', 'mass volume sink float',
      '<rect x="20" y="34" width="32" height="32" rx="4" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/><circle cx="32" cy="48" r="3" fill="#1d4ed8"/><circle cx="44" cy="56" r="3" fill="#1d4ed8"/><rect x="68" y="34" width="32" height="32" rx="4" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/><circle cx="76" cy="44" r="3" fill="#dc2626"/><circle cx="84" cy="44" r="3" fill="#dc2626"/><circle cx="92" cy="44" r="3" fill="#dc2626"/><circle cx="76" cy="54" r="3" fill="#dc2626"/><circle cx="84" cy="54" r="3" fill="#dc2626"/><circle cx="92" cy="54" r="3" fill="#dc2626"/>' + diagLabel(60, 100, 'MASS / VOLUME', '#334155', 11)],
    ['metamorphosis', 'Metamorphosis (Life Stages)', 'science', 'butterfly frog larva pupa cycle',
      '<circle cx="32" cy="34" r="8" fill="#fde047" stroke="#ca8a04"/><rect x="76" y="28" width="22" height="10" rx="5" fill="#16a34a"/><ellipse cx="86" cy="70" rx="8" ry="12" fill="#a16207"/><path d="M22 66 C18 54 34 54 34 66 C34 78 18 78 22 66 Z M34 66 C50 54 50 78 34 66 Z" fill="#f97316"/>' + diagLabel(60, 104, 'LIFE CYCLE CHANGE', '#15803d', 10)],
    ['herbivore', 'Herbivore (Plant Eater)', 'science', 'consumer leaf diet animal',
      '<ellipse cx="52" cy="56" rx="28" ry="18" fill="#16a34a" stroke="#14532d" stroke-width="2"/><line x1="24" y1="56" x2="72" y2="56" stroke="#dcfce7" stroke-width="2"/>' + diagLabel(60, 100, 'EATS PLANTS', '#15803d', 12)],
    ['carnivore', 'Carnivore (Meat Eater)', 'science', 'predator consumer teeth food web',
      '<polygon points="30,42 40,66 50,42" fill="#ffffff" stroke="#0f172a" stroke-width="2"/><polygon points="50,42 60,72 70,42" fill="#ffffff" stroke="#0f172a" stroke-width="2"/><polygon points="70,42 80,66 90,42" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>' + diagLabel(60, 100, 'EATS ANIMALS', '#be123c', 12)],
    ['omnivore', 'Omnivore (Plants & Animals)', 'science', 'consumer diet both',
      '<circle cx="38" cy="52" r="16" fill="#16a34a"/><circle cx="82" cy="52" r="16" fill="#dc2626"/>' + diagLabel(38, 56, 'LEAF', '#ffffff', 9) + diagLabel(82, 56, 'MEAT', '#ffffff', 9) + diagLabel(60, 100, 'EATS BOTH', '#334155', 12)],

    // Math & Geometry Expansion (+32)
    ['straight_angle', 'Straight Angle (180 deg Line)', 'geometry', 'line 180 degrees half turn',
      '<line x1="18" y1="68" x2="102" y2="68" stroke="#0f172a" stroke-width="3.5"/><circle cx="60" cy="68" r="4.5" fill="#be123c"/><path d="M36 68 A24 24 0 0 1 84 68" fill="#fee2e2" fill-opacity="0.6" stroke="#be123c" stroke-width="2.5"/>' + diagLabel(60, 42, '180°', '#be123c', 15)],
    ['intersect', 'Intersecting Lines (Cross at Point)', 'geometry', 'lines cross vertex point',
      '<line x1="22" y1="28" x2="98" y2="84" stroke="#2563eb" stroke-width="3.5"/><line x1="22" y1="84" x2="98" y2="28" stroke="#0d9488" stroke-width="3.5"/><circle cx="60" cy="56" r="6" fill="#be123c"/>'],
    ['similar', 'Similar Shapes (Same Shape, Scaled)', 'geometry', 'scale proportion angles equal',
      '<polygon points="34,36 48,74 20,74" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2.5"/><polygon points="78,20 102,86 54,86" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="2.5"/>'],
    ['origin', 'Origin (0, 0 Center)', 'geometry', 'coordinate grid zero zero',
      '<line x1="24" y1="22" x2="24" y2="86" stroke="#475569" stroke-width="2.5"/><line x1="24" y1="86" x2="96" y2="86" stroke="#475569" stroke-width="2.5"/><circle cx="24" cy="86" r="7" fill="#be123c"/>' + diagLabel(54, 98, '(0, 0)', '#be123c', 13)],
    ['quadrant', 'Quadrant (4 Grid Regions)', 'geometry', 'coordinate grid four regions',
      '<rect x="60" y="20" width="38" height="36" fill="#dbeafe"/><line x1="60" y1="18" x2="60" y2="94" stroke="#0f172a" stroke-width="2.5"/><line x1="20" y1="56" x2="100" y2="56" stroke="#0f172a" stroke-width="2.5"/>' + diagLabel(79, 43, 'I', '#1d4ed8', 13) + diagLabel(41, 43, 'II', '#475569', 12) + diagLabel(41, 80, 'III', '#475569', 12) + diagLabel(79, 80, 'IV', '#475569', 12)],
    ['slope', 'Slope (Rise Over Run)', 'math', 'steep linear rate change graph',
      '<line x1="22" y1="86" x2="98" y2="86" stroke="#475569" stroke-width="2"/><line x1="22" y1="22" x2="22" y2="86" stroke="#475569" stroke-width="2"/><line x1="30" y1="76" x2="86" y2="34" stroke="#1d4ed8" stroke-width="3.5"/><polyline points="30,76 86,76 86,34" fill="none" stroke="#be123c" stroke-width="2" stroke-dasharray="4 3"/>' + diagLabel(58, 99, 'm = y / x', '#be123c', 11)],
    ['exponent', 'Exponent (Repeated Multiply Power)', 'math', 'power base squared cubed',
      '<rect x="26" y="42" width="36" height="40" rx="6" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/>' + diagLabel(44, 69, '2', '#1d4ed8', 24) + '<rect x="66" y="24" width="24" height="24" rx="5" fill="#fee2e2" stroke="#be123c" stroke-width="2"/>' + diagLabel(78, 41, '3', '#be123c', 15) + diagLabel(60, 102, '2x2x2 = 8', '#334155', 12)],
    ['square_root', 'Square Root (Side of Square)', 'math', 'radical area inverse',
      '<rect x="26" y="34" width="38" height="38" fill="#dcfce7" stroke="#047857" stroke-width="2"/><path d="M72 60 L78 72 L86 38 L104 38" fill="none" stroke="#be123c" stroke-width="3"/>' + diagLabel(45, 58, '9', '#047857', 16) + diagLabel(95, 62, '9=3', '#be123c', 12)],
    ['quadrilateral', 'Quadrilateral (4 Sides)', 'geometry', 'trapezoid rhombus kite polygon',
      '<polygon points="30,30 84,26 98,78 22,74" fill="#fef3c7" stroke="#b45309" stroke-width="3"/><circle cx="30" cy="30" r="3" fill="#be123c"/><circle cx="84" cy="26" r="3" fill="#be123c"/><circle cx="98" cy="78" r="3" fill="#be123c"/><circle cx="22" cy="74" r="3" fill="#be123c"/>' + diagLabel(60, 102, '4 SIDES', '#92400e', 12)],
    ['pentagon', 'Pentagon (5 Sides)', 'geometry', 'polygon five sides vertices',
      '<polygon points="60,20 96,46 82,86 38,86 24,46" fill="#ede9fe" stroke="#6d28d9" stroke-width="3"/>' + diagLabel(60, 62, '5', '#6d28d9', 20)],
    ['hexagon', 'Hexagon (6 Sides)', 'geometry', 'polygon six sides honeycomb',
      '<polygon points="60,20 92,38 92,74 60,92 28,74 28,38" fill="#fef08a" stroke="#ca8a04" stroke-width="3"/>' + diagLabel(60, 62, '6', '#854d0e', 20)],
    ['octagon', 'Octagon (8 Sides)', 'geometry', 'polygon eight sides stop',
      '<polygon points="44,22 76,22 96,42 96,74 76,94 44,94 24,74 24,42" fill="#fee2e2" stroke="#dc2626" stroke-width="3"/>' + diagLabel(60, 64, '8', '#b91c1c', 20)],
    ['prism', 'Triangular Prism (3D Shape)', 'geometry', 'solid bases flat faces',
      '<polygon points="24,76 48,34 72,76" fill="#bae6fd" stroke="#0369a1" stroke-width="2.5"/><polygon points="48,34 72,76 98,64 74,22" fill="#7dd3fc" stroke="#0369a1" stroke-width="2.5"/><line x1="24" y1="76" x2="50" y2="64" stroke="#0369a1" stroke-dasharray="3 2"/><line x1="50" y1="64" x2="74" y2="22" stroke="#0369a1" stroke-dasharray="3 2"/>'],
    ['pyramid', 'Pyramid (Pointed 3D Solid)', 'geometry', 'apex triangular faces base',
      '<polygon points="60,20 26,82 64,90" fill="#fde68a" stroke="#b45309" stroke-width="2.5"/><polygon points="60,20 64,90 96,76" fill="#f59e0b" stroke="#b45309" stroke-width="2.5"/>'],
    ['cylinder', 'Cylinder (2 Circular Bases)', 'geometry', '3d tube round circle height',
      '<rect x="34" y="34" width="52" height="50" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="2"/><ellipse cx="60" cy="84" rx="26" ry="10" fill="#93c5fd" stroke="#1d4ed8" stroke-width="2.5"/><ellipse cx="60" cy="34" rx="26" ry="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.5"/>'],
    ['cone', 'Cone (Circular Base & Apex)', 'geometry', '3d pointed round base',
      '<polygon points="60,20 32,78 88,78" fill="#ddd6fe" stroke="#6d28d9" stroke-width="2.5"/><ellipse cx="60" cy="78" rx="28" ry="10" fill="#c4b5fd" stroke="#6d28d9" stroke-width="2.5"/>'],
    ['sphere', 'Sphere (3D Ball Surface)', 'geometry', '3d round globe ball',
      '<circle cx="60" cy="56" r="34" fill="#93c5fd" stroke="#1d4ed8" stroke-width="2.5"/><ellipse cx="60" cy="56" rx="34" ry="10" fill="none" stroke="#1e40af" stroke-width="2" stroke-dasharray="4 3"/><circle cx="48" cy="44" r="8" fill="#eff6ff" fill-opacity="0.6"/>'],
    ['range_math', 'Range (Max Minus Min Spread)', 'math', 'data spread statistics difference',
      '<line x1="18" y1="62" x2="102" y2="62" stroke="#475569" stroke-width="2"/><circle cx="28" cy="62" r="5" fill="#1d4ed8"/><circle cx="54" cy="62" r="4" fill="#94a3b8"/><circle cx="92" cy="62" r="5" fill="#be123c"/><path d="M28 42 L92 42" stroke="#047857" stroke-width="3"/><line x1="28" y1="36" x2="28" y2="48" stroke="#047857" stroke-width="2"/><line x1="92" y1="36" x2="92" y2="48" stroke="#047857" stroke-width="2"/>' + diagLabel(60, 92, 'MAX - MIN', '#047857', 12)],
    ['tally', 'Tally Marks (Groups of 5)', 'math', 'count five gate chart',
      '<line x1="26" y1="30" x2="26" y2="70" stroke="#0f172a" stroke-width="3"/><line x1="36" y1="30" x2="36" y2="70" stroke="#0f172a" stroke-width="3"/><line x1="46" y1="30" x2="46" y2="70" stroke="#0f172a" stroke-width="3"/><line x1="56" y1="30" x2="56" y2="70" stroke="#0f172a" stroke-width="3"/><line x1="20" y1="62" x2="62" y2="38" stroke="#be123c" stroke-width="3.5"/><line x1="80" y1="30" x2="80" y2="70" stroke="#0f172a" stroke-width="3"/><line x1="92" y1="30" x2="92" y2="70" stroke="#0f172a" stroke-width="3"/>' + diagLabel(60, 98, '5 + 2 = 7', '#1d4ed8', 14)],
    ['median_line', 'Line Graph (Change Over Time)', 'math', 'trend line chart plot data',
      '<polyline points="22,82 22,22 22,82 98,82" fill="none" stroke="#475569" stroke-width="2"/><polyline points="28,70 48,46 68,54 90,28" fill="none" stroke="#1d4ed8" stroke-width="3.5"/><circle cx="28" cy="70" r="4" fill="#be123c"/><circle cx="48" cy="46" r="4" fill="#be123c"/><circle cx="68" cy="54" r="4" fill="#be123c"/><circle cx="90" cy="28" r="4" fill="#be123c"/>'],
    ['pie_chart', 'Circle Graph (Parts of Whole)', 'math', 'pie chart percent sector',
      '<circle cx="60" cy="56" r="32" fill="#e2e8f0" stroke="#0f172a" stroke-width="2"/><path d="M60 56 L60 24 A32 32 0 0 1 92 56 Z" fill="#2563eb"/><path d="M60 56 L92 56 A32 32 0 0 1 42 82 Z" fill="#16a34a"/>'],
    ['venn_diagram', 'Venn Diagram (Sets & Overlap)', 'math', 'sets overlap union intersection',
      '<circle cx="46" cy="56" r="26" fill="#93c5fd" fill-opacity="0.55" stroke="#1d4ed8" stroke-width="2.5"/><circle cx="74" cy="56" r="26" fill="#fde68a" fill-opacity="0.55" stroke="#b45309" stroke-width="2.5"/>'],
    ['histogram', 'Histogram (Grouped Bars)', 'math', 'frequency intervals bars statistics',
      '<line x1="20" y1="84" x2="100" y2="84" stroke="#475569" stroke-width="2"/><rect x="24" y="60" width="18" height="24" fill="#2563eb" stroke="#ffffff"/><rect x="42" y="34" width="18" height="50" fill="#1d4ed8" stroke="#ffffff"/><rect x="60" y="42" width="18" height="42" fill="#2563eb" stroke="#ffffff"/><rect x="78" y="68" width="18" height="16" fill="#3b82f6" stroke="#ffffff"/>'],
    ['boxplot', 'Box Plot (Quartiles & Median)', 'math', 'whiskers quartiles iqr statistics',
      '<line x1="20" y1="56" x2="100" y2="56" stroke="#475569" stroke-width="2.5"/><line x1="20" y1="44" x2="20" y2="68" stroke="#475569" stroke-width="2.5"/><line x1="100" y1="44" x2="100" y2="68" stroke="#475569" stroke-width="2.5"/><rect x="38" y="36" width="44" height="40" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2.5"/><line x1="64" y1="36" x2="64" y2="76" stroke="#be123c" stroke-width="3"/>'],
    ['scatterplot', 'Scatter Plot (Trend Relationship)', 'math', 'correlation data points graph',
      '<polyline points="22,22 22,86 98,86" fill="none" stroke="#475569" stroke-width="2"/><circle cx="32" cy="74" r="4" fill="#2563eb"/><circle cx="44" cy="64" r="4" fill="#2563eb"/><circle cx="58" cy="58" r="4" fill="#2563eb"/><circle cx="70" cy="42" r="4" fill="#2563eb"/><circle cx="86" cy="30" r="4" fill="#2563eb"/><line x1="28" y1="78" x2="92" y2="26" stroke="#be123c" stroke-width="2" stroke-dasharray="4 3"/>'],
    ['reflection_geo', 'Reflection Flip (Geometry)', 'geometry', 'transform flip mirror axis',
      '<line x1="60" y1="18" x2="60" y2="96" stroke="#be123c" stroke-width="2.5" stroke-dasharray="4 3"/><polygon points="24,38 48,54 24,74" fill="#2563eb"/><polygon points="96,38 72,54 96,74" fill="#93c5fd" stroke="#1d4ed8" stroke-width="2"/>'],
    ['rotation_geo', 'Rotation Turn (Geometry)', 'geometry', 'transform turn pivot clockwise',
      '<path d="M60 22 A34 34 0 0 1 92 66" fill="none" stroke="#be123c" stroke-width="3"/><polygon points="92,66 84,56 96,56" fill="#be123c"/><rect x="26" y="42" width="22" height="22" fill="#2563eb"/><rect x="64" y="64" width="22" height="22" fill="#93c5fd" stroke="#1d4ed8" stroke-width="2" transform="rotate(35 75 75)"/>'],
    ['translation_geo', 'Translation Slide (Geometry)', 'geometry', 'transform slide shift vector',
      '<polygon points="22,36 44,36 33,58" fill="#2563eb"/><line x1="48" y1="48" x2="72" y2="62" stroke="#047857" stroke-width="3"/><polygon points="76,64 66,64 71,56" fill="#047857"/><polygon points="74,64 96,64 85,86" fill="#86efac" stroke="#047857" stroke-width="2"/>'],
    ['prime_number', 'Prime Number (Only 1 & Self)', 'math', 'factor array prime composite',
      '<circle cx="24" cy="56" r="7" fill="#7c3aed"/><circle cx="42" cy="56" r="7" fill="#7c3aed"/><circle cx="60" cy="56" r="7" fill="#7c3aed"/><circle cx="78" cy="56" r="7" fill="#7c3aed"/><circle cx="96" cy="56" r="7" fill="#7c3aed"/>' + diagLabel(60, 96, '1 x 5', '#6d28d9', 15)],
    ['factor_tree', 'Factor Tree (Prime Breakdown)', 'math', 'factors divisor multiply prime',
      '<circle cx="60" cy="24" r="11" fill="#dbeafe" stroke="#1d4ed8"/><line x1="54" y1="33" x2="36" y2="54" stroke="#475569" stroke-width="2"/><line x1="66" y1="33" x2="84" y2="54" stroke="#475569" stroke-width="2"/><circle cx="36" cy="60" r="10" fill="#dcfce7" stroke="#047857"/><circle cx="84" cy="60" r="10" fill="#fef3c7" stroke="#b45309"/>' + diagLabel(60, 28, '12', '#1d4ed8', 11) + diagLabel(36, 64, '3', '#047857', 11) + diagLabel(84, 64, '4', '#b45309', 11)],
    ['percent_bar', 'Double Number Line / Percent', 'math', 'proportion bar model percent',
      '<rect x="18" y="34" width="84" height="18" rx="3" fill="#e2e8f0" stroke="#0f172a"/><rect x="18" y="34" width="63" height="18" rx="3" fill="#0d9488"/>' + diagLabel(60, 76, '75% = 3/4', '#0f766e', 14)],
    ['absolute_value', 'Absolute Value (Distance from 0)', 'math', 'distance zero positive bars',
      '<line x1="16" y1="64" x2="104" y2="64" stroke="#475569" stroke-width="2"/><circle cx="60" cy="64" r="4" fill="#0f172a"/><circle cx="28" cy="64" r="5" fill="#be123c"/><path d="M28 50 L60 50" stroke="#be123c" stroke-width="3"/>' + diagLabel(60, 86, '0', '#0f172a', 12) + diagLabel(28, 86, '-3', '#be123c', 12) + diagLabel(60, 34, '|-3| = 3', '#1d4ed8', 14)],

    // Science — Life, Earth/Space & Physical Expansion (+46)
    ['food_web', 'Food Web (Energy Flow)', 'science', 'producer consumer predator ecosystem',
      '<circle cx="60" cy="24" r="9" fill="#facc15"/><circle cx="30" cy="58" r="11" fill="#16a34a"/><circle cx="90" cy="58" r="11" fill="#2563eb"/><circle cx="60" cy="88" r="10" fill="#be123c"/><line x1="54" y1="32" x2="36" y2="48" stroke="#475569" stroke-width="2.5"/><line x1="42" y1="58" x2="78" y2="58" stroke="#475569" stroke-width="2.5"/><line x1="84" y1="67" x2="68" y2="82" stroke="#475569" stroke-width="2.5"/><line x1="38" y1="66" x2="52" y2="82" stroke="#475569" stroke-width="2.5"/>'],
    ['producer', 'Producer (Makes Own Food)', 'science', 'plant sun chlorophyl autotroph',
      '<circle cx="28" cy="26" r="10" fill="#facc15"/><path d="M52 84 L52 48" stroke="#15803d" stroke-width="4"/><ellipse cx="68" cy="54" rx="18" ry="10" fill="#16a34a"/><ellipse cx="38" cy="64" rx="14" ry="8" fill="#22c55e"/>'],
    ['consumer', 'Consumer (Eats Organisms)', 'science', 'animal heterotroph food web',
      '<path d="M24 58 C34 38 66 38 78 58 L92 50 L92 66 L78 58 C66 78 34 78 24 58 Z" fill="#f97316"/><circle cx="42" cy="52" r="3" fill="#ffffff"/>'],
    ['decomposer', 'Decomposer (Recycles Decay)', 'science', 'mushroom fungi bacteria soil',
      '<rect x="18" y="76" width="84" height="14" rx="4" fill="#78350f"/><rect x="54" y="48" width="12" height="28" fill="#fef3c7" stroke="#92400e"/><path d="M36 48 A24 22 0 0 1 84 48 Z" fill="#d97706" stroke="#78350f" stroke-width="2"/><circle cx="50" cy="36" r="3" fill="#ffffff"/><circle cx="68" cy="40" r="3" fill="#ffffff"/>'],
    ['camouflage', 'Camouflage (Blends Into Setting)', 'science', 'adaptation hide match background',
      '<rect x="18" y="24" width="84" height="68" rx="8" fill="#4ade80"/><path d="M24 38 L44 38 M72 34 L94 34 M28 74 L56 74 M68 68 L94 68" stroke="#16a34a" stroke-width="4"/><ellipse cx="60" cy="56" rx="18" ry="11" fill="#22c55e" stroke="#16a34a" stroke-width="2"/>'],
    ['migration', 'Migration (Seasonal Travel)', 'science', 'birds flock season arrow travel',
      '<path d="M24 68 Q60 30 96 42" fill="none" stroke="#1d4ed8" stroke-width="3" stroke-dasharray="5 3"/><polygon points="98,42 88,35 90,47" fill="#1d4ed8"/><path d="M30 46 Q36 40 42 46 Q48 40 54 46" fill="none" stroke="#0f172a" stroke-width="2.5"/><path d="M56 36 Q62 30 68 36 Q74 30 80 36" fill="none" stroke="#0f172a" stroke-width="2.5"/>'],
    ['hibernation', 'Hibernation (Winter Deep Rest)', 'science', 'winter cave bear sleep snow',
      '<path d="M22 86 A38 38 0 0 1 98 86 Z" fill="#57554e"/><ellipse cx="60" cy="72" rx="18" ry="14" fill="#1e293b"/><text x="72" y="34" font-family="Arial,sans-serif" font-weight="700" font-size="14" fill="#0284c7">Z z</text>'],
    ['life_cycle', 'Life Cycle (Repeating Circle)', 'science', 'stages egg growth adult',
      '<circle cx="60" cy="54" r="28" fill="none" stroke="#16a34a" stroke-width="3" stroke-dasharray="14 6"/><circle cx="60" cy="26" r="8" fill="#facc15"/><circle cx="88" cy="54" r="8" fill="#38bdf8"/><circle cx="60" cy="82" r="8" fill="#22c55e"/><circle cx="32" cy="54" r="8" fill="#f97316"/>'],
    ['pollination', 'Pollination (Pollen Between Flowers)', 'science', 'bee flower pollen reproduce',
      '<circle cx="34" cy="64" r="14" fill="#f472b6"/><circle cx="34" cy="64" r="5" fill="#facc15"/><circle cx="86" cy="64" r="14" fill="#f472b6"/><circle cx="86" cy="64" r="5" fill="#facc15"/><path d="M36 44 Q60 22 84 44" fill="none" stroke="#ca8a04" stroke-width="2.5" stroke-dasharray="4 3"/><ellipse cx="60" cy="30" rx="8" ry="5" fill="#facc15" stroke="#0f172a" stroke-width="1.5"/>'],
    ['germination', 'Germination (Seed Sprouts)', 'science', 'seed root shoot sprout soil',
      '<rect x="18" y="64" width="84" height="24" rx="4" fill="#92400e"/><ellipse cx="60" cy="64" rx="10" ry="7" fill="#fde047" stroke="#ca8a04" stroke-width="2"/><path d="M60 60 Q60 40 72 30" fill="none" stroke="#16a34a" stroke-width="3.5"/><path d="M60 70 Q56 80 50 86 M60 70 Q66 80 72 86" fill="none" stroke="#fef3c7" stroke-width="2"/>'],
    ['seedling', 'Seedling (Young Plant)', 'science', 'sprout leaves stem',
      '<rect x="20" y="76" width="80" height="12" fill="#78350f"/><line x1="60" y1="76" x2="60" y2="40" stroke="#16a34a" stroke-width="4"/><ellipse cx="46" cy="46" rx="14" ry="8" fill="#22c55e" transform="rotate(-25 46 46)"/><ellipse cx="74" cy="46" rx="14" ry="8" fill="#22c55e" transform="rotate(25 74 46)"/>'],
    ['cell_nucleus', 'Cell Nucleus (Control Center)', 'science', 'cell organelle dna brain',
      '<ellipse cx="60" cy="56" rx="40" ry="28" fill="#ecfdf5" stroke="#047857" stroke-width="2.5"/><circle cx="56" cy="56" r="15" fill="#7c3aed" stroke="#4c1d95" stroke-width="2.5"/><circle cx="56" cy="56" r="6" fill="#c4b5fd"/>'],
    ['cell_membrane', 'Cell Membrane (Outer Gate)', 'science', 'cell boundary gate barrier',
      '<ellipse cx="60" cy="56" rx="40" ry="28" fill="#ecfdf5" stroke="#be123c" stroke-width="5" stroke-dasharray="10 3"/><circle cx="60" cy="56" r="11" fill="#94a3b8"/>'],
    ['chloroplast', 'Chloroplast (Solar Cell Part)', 'science', 'plant cell green photosynthesis',
      '<ellipse cx="60" cy="56" rx="34" ry="22" fill="#dcfce7" stroke="#15803d" stroke-width="3"/><rect x="38" y="46" width="16" height="5" rx="2" fill="#16a34a"/><rect x="38" y="54" width="16" height="5" rx="2" fill="#16a34a"/><rect x="38" y="62" width="16" height="5" rx="2" fill="#16a34a"/><rect x="64" y="48" width="16" height="5" rx="2" fill="#16a34a"/><rect x="64" y="56" width="16" height="5" rx="2" fill="#16a34a"/>'],
    ['mitochondria', 'Mitochondria (Cell Power)', 'science', 'energy atp organelle cell',
      '<ellipse cx="60" cy="56" rx="34" ry="20" fill="#fed7aa" stroke="#c2410c" stroke-width="3"/><path d="M32 56 Q40 42 48 56 T64 56 T80 56 T88 56" fill="none" stroke="#9a3412" stroke-width="2.5"/>'],
    ['states_of_matter', 'States of Matter (S / L / G)', 'science', 'solid liquid gas phase',
      '<rect x="14" y="34" width="24" height="44" rx="3" fill="#dbeafe" stroke="#1d4ed8"/><circle cx="22" cy="48" r="3" fill="#1d4ed8"/><circle cx="30" cy="48" r="3" fill="#1d4ed8"/><circle cx="22" cy="58" r="3" fill="#1d4ed8"/><circle cx="30" cy="58" r="3" fill="#1d4ed8"/><rect x="48" y="34" width="24" height="44" rx="3" fill="#bae6fd" stroke="#0284c7"/><circle cx="56" cy="64" r="3" fill="#0284c7"/><circle cx="64" cy="62" r="3" fill="#0284c7"/><circle cx="60" cy="70" r="3" fill="#0284c7"/><rect x="82" y="34" width="24" height="44" rx="3" fill="#f3e8ff" stroke="#7c3aed"/><circle cx="88" cy="44" r="3" fill="#7c3aed"/><circle cx="100" cy="68" r="3" fill="#7c3aed"/><circle cx="96" cy="48" r="3" fill="#7c3aed"/>'],
    ['melting', 'Melting (Solid to Liquid)', 'science', 'heat phase ice water',
      '<rect x="26" y="36" width="26" height="26" rx="3" fill="#bae6fd" stroke="#0284c7" stroke-width="2"/><polygon points="60,52 72,52 72,46 80,56 72,66 72,60 60,60" fill="#f97316"/><path d="M76 74 Q90 66 102 74 Q96 84 76 74 Z" fill="#0284c7"/>'],
    ['freezing', 'Freezing (Liquid to Solid)', 'science', 'cold ice crystal water',
      '<path d="M20 72 Q34 64 46 72 Q40 82 20 72 Z" fill="#38bdf8"/><polygon points="52,52 64,52 64,46 72,56 64,66 64,60 52,60" fill="#0284c7"/><rect x="76" y="42" width="24" height="24" rx="3" fill="#e0f2fe" stroke="#0369a1" stroke-width="2.5"/>'],
    ['boiling', 'Boiling (Rapid Vapor Bubbles)', 'science', 'heat steam bubbles 100c',
      '<path d="M26 42 L26 84 L94 84 L94 42" fill="#e0f2fe" stroke="#334155" stroke-width="3"/><circle cx="44" cy="72" r="4" fill="#ffffff" stroke="#0284c7"/><circle cx="60" cy="64" r="6" fill="#ffffff" stroke="#0284c7"/><circle cx="76" cy="70" r="5" fill="#ffffff" stroke="#0284c7"/><path d="M44 36 Q40 24 46 16 M64 36 Q60 24 66 16" fill="none" stroke="#64748b" stroke-width="2.5"/>'],
    ['mixture', 'Mixture (Separate Parts Together)', 'science', 'combine trail mix matter',
      '<path d="M24 38 L24 84 L96 84 L96 38" fill="#f8fafc" stroke="#475569" stroke-width="2.5"/><circle cx="42" cy="70" r="7" fill="#d97706"/><polygon points="62,62 72,76 52,76" fill="#2563eb"/><rect x="76" y="64" width="12" height="12" fill="#16a34a"/>'],
    ['solution', 'Solution (Evenly Dissolved)', 'science', 'solvent solute water mix',
      '<path d="M30 28 L30 84 L90 84 L90 28" fill="none" stroke="#334155" stroke-width="2.5"/><rect x="32" y="46" width="56" height="36" fill="#7dd3fc"/><circle cx="44" cy="58" r="2.5" fill="#1d4ed8"/><circle cx="58" cy="68" r="2.5" fill="#1d4ed8"/><circle cx="74" cy="56" r="2.5" fill="#1d4ed8"/><circle cx="62" cy="76" r="2.5" fill="#1d4ed8"/>'],
    ['mass', 'Mass (Balance Scale Matter)', 'science', 'grams kilogram weight balance',
      '<polygon points="60,64 50,88 70,88" fill="#475569"/><line x1="22" y1="54" x2="98" y2="54" stroke="#0f172a" stroke-width="3.5"/><rect x="20" y="34" width="22" height="16" fill="#d97706"/><rect x="78" y="34" width="22" height="16" fill="#2563eb"/>'],
    ['buoyancy', 'Buoyancy (Upward Float Push)', 'science', 'float sink water force',
      '<rect x="16" y="54" width="88" height="34" fill="#bae6fd"/><rect x="42" y="42" width="36" height="24" rx="4" fill="#f59e0b" stroke="#0f172a" stroke-width="2"/><line x1="60" y1="84" x2="60" y2="68" stroke="#047857" stroke-width="4"/><polygon points="60,62 54,71 66,71" fill="#047857"/>'],
    ['conductor', 'Conductor (Lets Energy Flow)', 'science', 'metal copper electricity heat',
      '<rect x="20" y="46" width="80" height="20" rx="4" fill="#fbbf24" stroke="#b45309" stroke-width="2"/><path d="M28 56 L92 56" stroke="#be123c" stroke-width="3.5"/><polygon points="96,56 86,50 86,62" fill="#be123c"/>'],
    ['insulator', 'Insulator (Blocks Energy Flow)', 'science', 'rubber wood block heat electricity',
      '<rect x="20" y="46" width="80" height="20" rx="4" fill="#64748b" stroke="#334155" stroke-width="2"/><line x1="56" y1="32" x2="56" y2="80" stroke="#dc2626" stroke-width="3.5"/><line x1="66" y1="32" x2="66" y2="80" stroke="#dc2626" stroke-width="3.5"/>'],
    ['amplitude', 'Amplitude (Wave Height)', 'science', 'wave tall loud energy crest',
      '<line x1="16" y1="56" x2="104" y2="56" stroke="#94a3b8" stroke-width="2" stroke-dasharray="3 2"/><path d="M18 56 Q34 18 50 56 T82 56 T104 56" fill="none" stroke="#2563eb" stroke-width="3"/><line x1="34" y1="22" x2="34" y2="56" stroke="#be123c" stroke-width="3"/>'],
    ['frequency', 'Frequency (Waves Per Second)', 'science', 'pitch rapid hertz wave',
      '<path d="M16 42 Q22 22 28 42 T40 42 T52 42 T64 42 T76 42 T88 42 T100 42" fill="none" stroke="#be123c" stroke-width="2.5"/><path d="M16 78 Q36 58 56 78 T96 78" fill="none" stroke="#2563eb" stroke-width="2.5"/>'],
    ['sound_wave', 'Sound Wave (Vibration Air)', 'science', 'vibration speaker pitch',
      '<polygon points="22,48 36,48 50,34 50,78 36,64 22,64" fill="#334155"/><path d="M62 42 A16 18 0 0 1 62 70 M74 34 A24 26 0 0 1 74 78 M86 26 A32 34 0 0 1 86 86" fill="none" stroke="#2563eb" stroke-width="3" stroke-linecap="round"/>'],
    ['rock_cycle', 'Rock Cycle (Transform Cycle)', 'science', 'igneous sedimentary metamorphic',
      '<circle cx="60" cy="54" r="28" fill="none" stroke="#78350f" stroke-width="3" stroke-dasharray="14 6"/><polygon points="60,18 69,32 51,32" fill="#dc2626"/><rect x="78" y="60" width="16" height="14" fill="#d97706"/><polygon points="28,74 44,62 44,74" fill="#64748b"/>'],
    ['igneous', 'Igneous Rock (Cooled Lava)', 'science', 'magma volcano lava rock',
      '<polygon points="22,82 46,34 74,34 98,82" fill="#57554e"/><polygon points="56,82 58,34 62,34 64,82" fill="#ef4444"/><polygon points="34,84 48,66 64,74 78,84" fill="#1e293b"/>'],
    ['sedimentary', 'Sedimentary Rock (Pressed Layers)', 'science', 'layers sand shale sandstone',
      '<rect x="22" y="34" width="76" height="14" fill="#fde68a" stroke="#78350f"/><rect x="22" y="48" width="76" height="14" fill="#d97706" stroke="#78350f"/><rect x="22" y="62" width="76" height="16" fill="#92400e" stroke="#451a03"/>'],
    ['metamorphic', 'Metamorphic Rock (Heat & Pressure)', 'science', 'pressure wavy fold rock',
      '<rect x="24" y="34" width="72" height="44" rx="6" fill="#64748b" stroke="#1e293b" stroke-width="2"/><path d="M26 44 Q48 38 60 48 T94 44 M26 58 Q48 50 60 62 T94 58" fill="none" stroke="#e2e8f0" stroke-width="3"/>'],
    ['deposition', 'Deposition (Sediment Drops)', 'geography', 'river delta sand settle',
      '<path d="M16 32 Q50 56 96 70" fill="none" stroke="#0284c7" stroke-width="4"/><circle cx="72" cy="72" r="4" fill="#d97706"/><circle cx="82" cy="76" r="5" fill="#d97706"/><circle cx="92" cy="78" r="4" fill="#d97706"/>'],
    ['tectonic_plate', 'Tectonic Plates (Crust Slabs)', 'geography', 'earth crust collide boundary',
      '<rect x="14" y="44" width="42" height="22" fill="#78350f"/><polygon points="62,40 104,48 104,70 62,62" fill="#a8a29e"/><path d="M40 34 L54 34" stroke="#be123c" stroke-width="3"/><path d="M84 34 L70 34" stroke="#be123c" stroke-width="3"/>'],
    ['earthquake', 'Earthquake (Seismic Waves)', 'geography', 'fault shake seismic epicenter',
      '<circle cx="60" cy="64" r="6" fill="#dc2626"/><circle cx="60" cy="64" r="16" fill="none" stroke="#dc2626" stroke-width="2" stroke-dasharray="4 3"/><circle cx="60" cy="64" r="28" fill="none" stroke="#f97316" stroke-width="2" stroke-dasharray="4 3"/><polyline points="18,28 32,28 38,16 44,36 52,20 58,28 102,28" fill="none" stroke="#1d4ed8" stroke-width="2.5"/>'],
    ['glacier', 'Glacier (Slow Moving Ice)', 'geography', 'ice valley frozen alpine',
      '<polygon points="16,84 44,24 72,84" fill="#94a3b8"/><polygon points="48,84 78,30 104,84" fill="#64748b"/><path d="M44 44 L76 82 L44 82 Z" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>'],
    ['canyon', 'Canyon (Deep River Gorge)', 'geography', 'cliff river valley erosion',
      '<polygon points="14,30 44,30 52,82 14,82" fill="#b45309"/><polygon points="106,30 76,30 68,82 106,82" fill="#92400e"/><rect x="52" y="72" width="16" height="12" fill="#0284c7"/>'],
    ['delta', 'Delta (Fan-Shaped River Mouth)', 'geography', 'river ocean deposit mouth',
      '<rect x="16" y="64" width="88" height="24" fill="#0284c7"/><polygon points="44,64 60,24 76,64" fill="#16a34a"/><path d="M60 22 L60 44 M60 44 L48 64 M60 44 L60 64 M60 44 L72 64" fill="none" stroke="#38bdf8" stroke-width="3"/>'],
    ['continent', 'Continent (Large Landmass)', 'geography', 'land ocean earth globe',
      '<circle cx="60" cy="56" r="34" fill="#0284c7"/><polygon points="36,42 56,34 72,48 60,72 40,66" fill="#22c55e" stroke="#15803d" stroke-width="2"/><polygon points="74,56 84,52 84,72 74,76" fill="#22c55e"/>'],
    ['valley', 'Valley (Low Land Between Hills)', 'geography', 'hills low basin river',
      '<polygon points="14,84 36,30 58,84" fill="#15803d"/><polygon points="62,84 84,30 106,84" fill="#166534"/><ellipse cx="60" cy="84" rx="14" ry="6" fill="#0284c7"/>'],
    ['phases_of_the_moon', 'Moon Phases (Shadow Cycle)', 'science', 'crescent full quarter lunar',
      '<circle cx="24" cy="56" r="10" fill="#1e293b" stroke="#475569"/><path d="M46 46 A10 10 0 1 1 46 66 A6 10 0 1 0 46 46 Z" fill="#facc15"/><circle cx="72" cy="56" r="10" fill="#facc15"/><path d="M72 46 A10 10 0 0 1 72 66 Z" fill="#1e293b"/><circle cx="96" cy="56" r="10" fill="#fef08a" stroke="#ca8a04"/>'],
    ['solar_system', 'Solar System (Sun & Orbiting Planets)', 'science', 'sun planet orbit mercury earth',
      '<circle cx="24" cy="56" r="12" fill="#facc15"/><path d="M36 28 A42 42 0 0 1 36 84 M38 18 A56 56 0 0 1 38 94" fill="none" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="3 2"/><circle cx="60" cy="48" r="5" fill="#d97706"/><circle cx="80" cy="64" r="7" fill="#0284c7"/><circle cx="98" cy="40" r="6" fill="#b45309"/>'],
    ['rotation', 'Rotation (Spins on Axis)', 'science', 'day night spin earth axis',
      '<circle cx="60" cy="56" r="24" fill="#38bdf8" stroke="#0369a1" stroke-width="2"/><line x1="50" y1="22" x2="70" y2="90" stroke="#be123c" stroke-width="2.5"/><path d="M44 38 A18 8 0 0 1 76 38" fill="none" stroke="#0f172a" stroke-width="2.5"/>'],
    ['revolution', 'Revolution (Orbits Around Sun)', 'science', 'year season orbit sun',
      '<circle cx="60" cy="56" r="12" fill="#facc15"/><ellipse cx="60" cy="56" rx="38" ry="24" fill="none" stroke="#475569" stroke-width="2" stroke-dasharray="4 3"/><circle cx="98" cy="56" r="7" fill="#0284c7"/>'],
    ['renewable', 'Renewable Energy (Sun & Wind)', 'science', 'solar wind turbine clean',
      '<circle cx="34" cy="34" r="10" fill="#facc15"/><rect x="74" y="48" width="5" height="38" fill="#475569"/><line x1="76" y1="48" x2="76" y2="28" stroke="#0284c7" stroke-width="3"/><line x1="76" y1="48" x2="94" y2="58" stroke="#0284c7" stroke-width="3"/><line x1="76" y1="48" x2="58" y2="58" stroke="#0284c7" stroke-width="3"/>'],
    ['constellation', 'Constellation (Star Pattern)', 'science', 'stars night sky dipper',
      '<rect x="16" y="20" width="88" height="76" rx="10" fill="#0f172a"/><polyline points="28,36 44,44 56,56 76,54 88,40" fill="none" stroke="#94a3b8" stroke-width="1.5"/><circle cx="28" cy="36" r="3.5" fill="#fde047"/><circle cx="44" cy="44" r="3.5" fill="#fde047"/><circle cx="56" cy="56" r="3.5" fill="#fde047"/><circle cx="76" cy="54" r="3.5" fill="#fde047"/><circle cx="88" cy="40" r="4" fill="#fde047"/>'],

    // Social Studies, Geography, Civics & Economics (+19)
    ['map_scale', 'Map Scale (Distance Ratio)', 'geography', 'miles kilometers ruler map',
      '<rect x="18" y="28" width="84" height="58" rx="4" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><line x1="26" y1="68" x2="94" y2="68" stroke="#0f172a" stroke-width="3"/><line x1="26" y1="60" x2="26" y2="76" stroke="#0f172a" stroke-width="2"/><line x1="60" y1="60" x2="60" y2="76" stroke="#0f172a" stroke-width="2"/><line x1="94" y1="60" x2="94" y2="76" stroke="#0f172a" stroke-width="2"/>' + diagLabel(26, 54, '0', '#0f172a', 10) + diagLabel(60, 54, '50', '#0f172a', 10) + diagLabel(92, 54, '100', '#0f172a', 10)],
    ['map_legend', 'Map Legend (Symbol Key)', 'geography', 'key symbols map chart',
      '<rect x="24" y="24" width="72" height="68" rx="6" fill="#ffffff" stroke="#334155" stroke-width="2"/><circle cx="38" cy="42" r="5" fill="#be123c"/><line x1="50" y1="42" x2="84" y2="42" stroke="#475569" stroke-width="3"/><polygon points="38,54 44,64 32,64" fill="#15803d"/><line x1="50" y1="60" x2="84" y2="60" stroke="#475569" stroke-width="3"/><line x1="32" y1="76" x2="44" y2="76" stroke="#0284c7" stroke-width="3"/><line x1="50" y1="76" x2="84" y2="76" stroke="#475569" stroke-width="3"/>'],
    ['prime_meridian', 'Prime Meridian (0 deg E/W)', 'geography', 'longitude greenwich globe',
      '<circle cx="60" cy="56" r="32" fill="#e0f2fe" stroke="#0369a1" stroke-width="2"/><line x1="60" y1="24" x2="60" y2="88" stroke="#be123c" stroke-width="3.5"/>' + diagLabel(60, 102, '0°', '#be123c', 13)],
    ['primary_source', 'Primary Source (Firsthand Record)', 'history', 'diary letter photo artifact',
      '<rect x="24" y="22" width="54" height="68" rx="4" fill="#fef3c7" stroke="#92400e" stroke-width="2"/><line x1="34" y1="38" x2="68" y2="38" stroke="#78350f" stroke-width="2"/><line x1="34" y1="50" x2="68" y2="50" stroke="#78350f" stroke-width="2"/><circle cx="78" cy="68" r="14" fill="#be123c" stroke="#ffffff" stroke-width="2"/>'],
    ['branches_of_government', 'Three Branches of Government', 'civics', 'legislative executive judicial',
      '<rect x="46" y="22" width="28" height="18" rx="4" fill="#1d4ed8"/><rect x="16" y="64" width="24" height="22" rx="4" fill="#0d9488"/><rect x="48" y="64" width="24" height="22" rx="4" fill="#d97706"/><rect x="80" y="64" width="24" height="22" rx="4" fill="#be123c"/><line x1="60" y1="40" x2="28" y2="64" stroke="#475569" stroke-width="2"/><line x1="60" y1="40" x2="60" y2="64" stroke="#475569" stroke-width="2"/><line x1="60" y1="40" x2="92" y2="64" stroke="#475569" stroke-width="2"/>'],
    ['constitution', 'Constitution (Founding Law Scroll)', 'civics', 'document laws charter rights',
      '<rect x="26" y="24" width="68" height="68" rx="6" fill="#fef3c7" stroke="#92400e" stroke-width="2.5"/><path d="M36 42 Q48 36 60 42 T84 42 M36 54 H84 M36 66 H84 M36 78 H70" fill="none" stroke="#78350f" stroke-width="2.5"/>'],
    ['amendment', 'Amendment (Added Change to Law)', 'civics', 'edit change constitution add',
      '<rect x="24" y="26" width="54" height="66" rx="4" fill="#f8fafc" stroke="#475569" stroke-width="2"/><rect x="54" y="54" width="40" height="28" rx="4" fill="#dcfce7" stroke="#047857" stroke-width="2"/>' + diagLabel(74, 73, '+', '#047857', 20)],
    ['ballot', 'Ballot (Vote Box)', 'civics', 'election vote choice democracy',
      '<rect x="26" y="54" width="68" height="36" rx="4" fill="#1d4ed8"/><rect x="40" y="26" width="40" height="30" rx="2" fill="#ffffff" stroke="#0f172a" stroke-width="2"/><polyline points="50,42 57,49 70,34" fill="none" stroke="#16a34a" stroke-width="3.5"/>'],
    ['supply_and_demand', 'Supply and Demand (Crossing Curves)', 'economics', 'price market equilibrium curves',
      '<polyline points="22,22 22,86 98,86" fill="none" stroke="#475569" stroke-width="2"/><line x1="30" y1="30" x2="90" y2="78" stroke="#be123c" stroke-width="3"/><line x1="30" y1="78" x2="90" y2="30" stroke="#047857" stroke-width="3"/><circle cx="60" cy="54" r="5" fill="#0f172a"/>'],
    ['scarcity', 'Scarcity (Limited Goods, High Want)', 'economics', 'shortage limited resources want',
      '<rect x="20" y="54" width="22" height="26" fill="#be123c"/><circle cx="72" cy="38" r="8" fill="#94a3b8"/><circle cx="90" cy="38" r="8" fill="#94a3b8"/><circle cx="72" cy="58" r="8" fill="#94a3b8"/><circle cx="90" cy="58" r="8" fill="#94a3b8"/>' + diagLabel(54, 62, '<', '#0f172a', 18)],
    ['surplus', 'Surplus (Extra Supply)', 'economics', 'excess extra over abundance',
      '<rect x="20" y="28" width="24" height="54" fill="#047857"/><rect x="48" y="42" width="24" height="40" fill="#16a34a"/><rect x="76" y="62" width="24" height="20" fill="#94a3b8"/><line x1="16" y1="62" x2="104" y2="62" stroke="#be123c" stroke-width="2" stroke-dasharray="4 2"/>'],
    ['import', 'Import (Goods Coming In)', 'economics', 'trade enter ship country',
      '<rect x="54" y="34" width="44" height="48" rx="4" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/><path d="M18 58 L62 58" stroke="#047857" stroke-width="4"/><polygon points="68,58 58,50 58,66" fill="#047857"/>'],
    ['export', 'Export (Goods Going Out)', 'economics', 'trade send ship country',
      '<rect x="22" y="34" width="44" height="48" rx="4" fill="#fef3c7" stroke="#b45309" stroke-width="2"/><path d="M58 58 L98 58" stroke="#be123c" stroke-width="4"/><polygon points="104,58 94,50 94,66" fill="#be123c"/>'],
    ['barter', 'Barter (Direct Swap Without Money)', 'economics', 'trade exchange goods',
      '<circle cx="32" cy="56" r="14" fill="#f59e0b"/><rect x="74" y="42" width="26" height="26" rx="4" fill="#16a34a"/><path d="M46 42 Q60 32 74 42" fill="none" stroke="#0f172a" stroke-width="2.5"/><path d="M74 70 Q60 80 46 70" fill="none" stroke="#0f172a" stroke-width="2.5"/>'],
    ['budget', 'Budget (Income vs Spending Plan)', 'economics', 'money plan save spend',
      '<circle cx="60" cy="54" r="32" fill="#f1f5f9" stroke="#334155" stroke-width="2"/><path d="M60 54 L60 22 A32 32 0 1 1 32 70 Z" fill="#2563eb"/><path d="M60 54 L32 70 A32 32 0 0 1 60 22 Z" fill="#16a34a"/>' + diagLabel(60, 102, '$$$', '#047857', 13)],
    ['urban', 'Urban (Dense City Skyline)', 'geography', 'city buildings community',
      '<rect x="20" y="46" width="16" height="40" fill="#475569"/><rect x="40" y="26" width="20" height="60" fill="#334155"/><rect x="64" y="36" width="16" height="50" fill="#64748b"/><rect x="84" y="52" width="16" height="34" fill="#475569"/>'],
    ['rural', 'Rural (Open Farm & Fields)', 'geography', 'country farm fields open',
      '<rect x="16" y="64" width="88" height="24" fill="#84cc16"/><polygon points="34,64 52,42 70,64" fill="#dc2626"/><rect x="40" y="56" width="24" height="16" fill="#b91c1c"/>'],
    ['suburban', 'Suburban (Neighborhood Houses)', 'geography', 'town houses neighborhood',
      '<polygon points="22,60 36,44 50,60" fill="#b45309"/><rect x="26" y="60" width="20" height="18" fill="#fef3c7" stroke="#92400e"/><polygon points="62,60 76,44 90,60" fill="#1d4ed8"/><rect x="66" y="60" width="20" height="18" fill="#dbeafe" stroke="#1d4ed8"/><rect x="16" y="78" width="88" height="10" fill="#94a3b8"/>'],
    ['citizen', 'Citizen (Community Member)', 'civics', 'person rights vote community',
      '<circle cx="60" cy="40" r="14" fill="#2563eb"/><path d="M36 84 C36 62 84 62 84 84 Z" fill="#1d4ed8"/><circle cx="88" cy="44" r="8" fill="#facc15"/>'],

    // ELA, Reading, Literary & Rhetoric Structures (+22)
    ['supporting_detail', 'Supporting Detail (Legs Under Topic)', 'ela', 'evidence details table topic',
      '<rect x="20" y="28" width="80" height="16" rx="4" fill="#1d4ed8"/><rect x="26" y="46" width="14" height="34" fill="#60a5fa"/><rect x="53" y="46" width="14" height="34" fill="#60a5fa"/><rect x="80" y="46" width="14" height="34" fill="#60a5fa"/>'],
    ['cause_and_effect', 'Cause and Effect (Domino Chain)', 'ela', 'reason trigger outcome',
      '<rect x="22" y="38" width="18" height="44" rx="2" fill="#2563eb" transform="rotate(20 31 60)"/><path d="M48 56 L66 56" stroke="#be123c" stroke-width="3"/><polygon points="72,56 62,50 62,62" fill="#be123c"/><rect x="78" y="44" width="18" height="44" rx="2" fill="#d97706" transform="rotate(42 87 66)"/>'],
    ['compare_and_contrast', 'Compare and Contrast (Double Venn)', 'ela', 'alike different venn',
      '<circle cx="44" cy="56" r="24" fill="#bfdbfe" fill-opacity="0.7" stroke="#1d4ed8" stroke-width="2.5"/><circle cx="76" cy="56" r="24" fill="#fecaca" fill-opacity="0.7" stroke="#be123c" stroke-width="2.5"/>'],
    ['plot_arc', 'Plot Arc (Story Mountain)', 'ela', 'rising action climax falling',
      '<polyline points="18,80 40,80 68,26 84,78 102,78" fill="none" stroke="#7c3aed" stroke-width="3.5"/><circle cx="68" cy="26" r="5" fill="#be123c"/>'],
    ['climax', 'Climax (Highest Turning Point)', 'ela', 'peak story tension',
      '<polyline points="20,82 60,24 100,82" fill="none" stroke="#475569" stroke-width="2.5"/><circle cx="60" cy="24" r="8" fill="#be123c"/>'],
    ['resolution', 'Resolution (Ending & Tie-Up)', 'ela', 'solve ending story conclusion',
      '<polyline points="20,40 50,74 100,74" fill="none" stroke="#047857" stroke-width="3.5"/><circle cx="96" cy="74" r="6" fill="#16a34a"/>'],
    ['conflict', 'Conflict (Opposing Forces)', 'ela', 'clash problem character struggle',
      '<line x1="20" y1="56" x2="54" y2="56" stroke="#2563eb" stroke-width="4"/><polygon points="58,56 48,48 48,64" fill="#2563eb"/><line x1="100" y1="56" x2="66" y2="56" stroke="#dc2626" stroke-width="4"/><polygon points="62,56 72,48 72,64" fill="#dc2626"/>'],
    ['setting', 'Setting (Place & Time)', 'ela', 'time place scene story',
      '<rect x="18" y="28" width="84" height="58" rx="6" fill="#bae6fd" stroke="#0369a1" stroke-width="2"/><circle cx="36" cy="42" r="7" fill="#facc15"/><polygon points="18,86 48,50 74,86" fill="#15803d"/><polygon points="54,86 78,44 102,86" fill="#166534"/>'],
    ['character', 'Character (Person or Being)', 'ela', 'story person hero',
      '<circle cx="60" cy="40" r="14" fill="#7c3aed"/><path d="M36 86 C36 62 84 62 84 86 Z" fill="#8b5cf6"/>'],
    ['narrator', 'Narrator (Storytelling Voice)', 'ela', 'speaker voice story teller',
      '<rect x="26" y="28" width="68" height="44" rx="10" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2.5"/><polygon points="44,72 58,72 42,88" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/><line x1="40" y1="44" x2="80" y2="44" stroke="#1d4ed8" stroke-width="3"/><line x1="40" y1="56" x2="72" y2="56" stroke="#1d4ed8" stroke-width="3"/>'],
    ['theme', 'Theme (Core Lesson Message)', 'ela', 'message lesson moral central',
      '<circle cx="60" cy="46" r="20" fill="#fde047" stroke="#ca8a04" stroke-width="2.5"/><rect x="52" y="66" width="16" height="12" rx="3" fill="#64748b"/>'],
    ['metaphor', 'Metaphor (Direct Is Comparison)', 'ela', 'figurative comparison is',
      '<circle cx="32" cy="56" r="15" fill="#2563eb"/><rect x="72" y="41" width="30" height="30" rx="4" fill="#f59e0b"/>' + diagLabel(60, 61, '=', '#0f172a', 20)],
    ['simile', 'Simile (Like or As Comparison)', 'ela', 'figurative like as',
      '<circle cx="32" cy="56" r="14" fill="#0d9488"/><polygon points="88,40 102,70 74,70" fill="#7c3aed"/>' + diagLabel(60, 60, '~', '#be123c', 22)],
    ['personification', 'Personification (Human Traits)', 'ela', 'figurative tree face speak',
      '<circle cx="60" cy="52" r="24" fill="#16a34a" stroke="#14532d" stroke-width="2"/><circle cx="52" cy="48" r="3" fill="#ffffff"/><circle cx="68" cy="48" r="3" fill="#ffffff"/><path d="M50 60 Q60 68 70 60" fill="none" stroke="#ffffff" stroke-width="2.5"/><rect x="55" y="76" width="10" height="14" fill="#78350f"/>'],
    ['hyperbole', 'Hyperbole (Extreme Exaggeration)', 'ela', 'figurative stretch extreme',
      '<circle cx="28" cy="60" r="8" fill="#64748b"/><path d="M40 58 L54 58" stroke="#be123c" stroke-width="3"/><circle cx="82" cy="56" r="22" fill="#dc2626"/>' + diagLabel(82, 62, '10x', '#ffffff', 12)],
    ['fact', 'Fact (Verified True)', 'ela', 'true prove check evidence',
      '<circle cx="60" cy="56" r="28" fill="#dcfce7" stroke="#16a34a" stroke-width="3"/><polyline points="44,56 55,68 76,42" fill="none" stroke="#15803d" stroke-width="5" stroke-linecap="round"/>'],
    ['opinion', 'Opinion (Personal Belief)', 'ela', 'think feel viewpoint believe',
      '<circle cx="60" cy="50" r="24" fill="#ede9fe" stroke="#6d28d9" stroke-width="2.5"/><circle cx="44" cy="80" r="6" fill="#ddd6fe" stroke="#6d28d9"/><circle cx="34" cy="90" r="3.5" fill="#ddd6fe" stroke="#6d28d9"/>' + diagLabel(60, 56, '?', '#6d28d9', 22)],
    ['dialogue', 'Dialogue (Characters Speaking)', 'ela', 'quotes speech conversation',
      '<rect x="18" y="28" width="44" height="30" rx="8" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/><rect x="58" y="52" width="44" height="30" rx="8" fill="#dcfce7" stroke="#047857" stroke-width="2"/>' + diagLabel(40, 48, '"..."', '#1d4ed8', 13) + diagLabel(80, 72, '"..."', '#047857', 13)],
    ['stanza', 'Stanza (Grouped Poem Lines)', 'ela', 'poetry verse lines group',
      '<line x1="28" y1="30" x2="88" y2="30" stroke="#1d4ed8" stroke-width="3"/><line x1="28" y1="40" x2="78" y2="40" stroke="#1d4ed8" stroke-width="3"/><line x1="28" y1="50" x2="84" y2="50" stroke="#1d4ed8" stroke-width="3"/><line x1="28" y1="70" x2="88" y2="70" stroke="#7c3aed" stroke-width="3"/><line x1="28" y1="80" x2="74" y2="80" stroke="#7c3aed" stroke-width="3"/>'],
    ['affix', 'Affix (Front or End Word Part)', 'ela', 'prefix suffix morphology',
      '<rect x="14" y="42" width="24" height="28" rx="4" fill="#2563eb"/><rect x="42" y="42" width="36" height="28" rx="4" fill="#e2e8f0" stroke="#475569"/><rect x="82" y="42" width="24" height="28" rx="4" fill="#7c3aed"/>'],
    ['homophone', 'Homophone (Same Sound, Different Word)', 'ela', 'sound pair spelling',
      '<circle cx="34" cy="56" r="16" fill="#fef08a" stroke="#ca8a04" stroke-width="2"/><circle cx="86" cy="56" r="16" fill="#bae6fd" stroke="#0284c7" stroke-width="2"/>' + diagLabel(34, 61, '2', '#854d0e', 14) + diagLabel(86, 61, 'II', '#0369a1', 14) + diagLabel(60, 60, '=', '#0f172a', 14)],
    ['idiom', 'Idiom (Figurative Phrase)', 'ela', 'expression figurative phrase',
      '<circle cx="40" cy="48" r="16" fill="#e2e8f0" stroke="#64748b"/><polygon points="78,34 98,58 64,66" fill="#facc15" stroke="#b45309" stroke-width="2"/>' + diagLabel(60, 96, '!= LITERAL', '#be123c', 11)],
    ['point_of_view', 'Point of View (Viewer Perspective)', 'ela', 'angle narrator first third',
      '<ellipse cx="34" cy="56" rx="16" ry="10" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/><circle cx="34" cy="56" r="5" fill="#1d4ed8"/><polygon points="54,56 96,30 96,82" fill="#dbeafe" fill-opacity="0.7" stroke="#2563eb" stroke-width="1.5"/>'],
    ['chronological', 'Chronological (Time Sequence)', 'ela', 'clock order timeline dates',
      '<circle cx="60" cy="52" r="28" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/><line x1="60" y1="52" x2="60" y2="34" stroke="#be123c" stroke-width="3"/><line x1="60" y1="52" x2="76" y2="52" stroke="#1d4ed8" stroke-width="2.5"/><line x1="20" y1="92" x2="100" y2="92" stroke="#047857" stroke-width="3"/><polygon points="104,92 94,86 94,98" fill="#047857"/>'],
    ['heart_organ', 'Heart (Circulatory Organ)', 'science', 'cardiovascular pump blood pulse',
      '<path d="M60 92 C32 74 22 52 32 36 C40 24 54 28 60 38 C66 28 80 24 88 36 C98 52 88 74 60 92 Z" fill="#fecdd3" stroke="#be123c" stroke-width="2.5"/><line x1="52" y1="30" x2="52" y2="18" stroke="#be123c" stroke-width="4"/><line x1="68" y1="32" x2="74" y2="18" stroke="#1d4ed8" stroke-width="4"/>'],
    ['lungs', 'Lungs (Breathing Organs)', 'science', 'respiratory trachea inhale exhale',
      '<line x1="60" y1="18" x2="60" y2="44" stroke="#0f172a" stroke-width="4"/><line x1="60" y1="44" x2="44" y2="54" stroke="#0f172a" stroke-width="3"/><line x1="60" y1="44" x2="76" y2="54" stroke="#0f172a" stroke-width="3"/><path d="M46 38 C30 38 22 56 26 78 C30 92 48 92 50 76 Z" fill="#fda4af" stroke="#be123c" stroke-width="2"/><path d="M74 38 C90 38 98 56 94 78 C90 92 72 92 70 76 Z" fill="#fda4af" stroke="#be123c" stroke-width="2"/>'],
    ['brain', 'Brain (Nervous System Control)', 'science', 'thinking mind cerebrum lobes',
      '<path d="M36 68 C24 64 24 44 36 38 C38 26 54 22 60 28 C66 22 82 26 84 38 C96 44 96 64 84 68 C82 80 68 84 60 76 C52 84 38 80 36 68 Z" fill="#fbcfe8" stroke="#9d174d" stroke-width="2.5"/><line x1="60" y1="28" x2="60" y2="76" stroke="#9d174d" stroke-width="2"/><path d="M40 48 Q48 42 54 50 M66 50 Q72 42 80 48 M42 64 Q50 58 56 64" fill="none" stroke="#9d174d" stroke-width="2"/>'],
    ['skeleton', 'Skeleton (Bones & Frame)', 'science', 'skull ribs bones structure',
      '<circle cx="60" cy="26" r="10" fill="#f8fafc" stroke="#0f172a" stroke-width="2.5"/><line x1="60" y1="36" x2="60" y2="72" stroke="#0f172a" stroke-width="3"/><line x1="42" y1="44" x2="78" y2="44" stroke="#0f172a" stroke-width="2.5"/><line x1="46" y1="52" x2="74" y2="52" stroke="#0f172a" stroke-width="2.5"/><line x1="48" y1="60" x2="72" y2="60" stroke="#0f172a" stroke-width="2.5"/><line x1="46" y1="72" x2="74" y2="72" stroke="#0f172a" stroke-width="3"/><line x1="48" y1="72" x2="44" y2="96" stroke="#0f172a" stroke-width="3"/><line x1="72" y1="72" x2="76" y2="96" stroke="#0f172a" stroke-width="3"/>'],
    ['muscle', 'Muscle (Movement Tissue)', 'science', 'bicep contract tendon strength',
      '<line x1="22" y1="58" x2="98" y2="58" stroke="#cbd5e1" stroke-width="4"/><ellipse cx="60" cy="58" rx="28" ry="15" fill="#fb7185" stroke="#9f1239" stroke-width="2.5"/><line x1="36" y1="54" x2="84" y2="54" stroke="#ffe4e6" stroke-width="1.5"/><line x1="36" y1="62" x2="84" y2="62" stroke="#ffe4e6" stroke-width="1.5"/>'],
    ['stomach', 'Stomach (Digestive Organ)', 'science', 'digestion food enzymes acid',
      '<path d="M52 22 L52 38 C36 42 32 66 44 80 C58 92 84 86 86 68 C88 54 74 44 64 52 C60 44 62 32 62 22 Z" fill="#fed7aa" stroke="#c2410c" stroke-width="2.5"/>'],
    ['neuron', 'Neuron (Nerve Cell)', 'science', 'axon dendrite synapse signal',
      '<circle cx="38" cy="56" r="14" fill="#ddd6fe" stroke="#5b21b6" stroke-width="2.5"/><circle cx="38" cy="56" r="5" fill="#5b21b6"/><line x1="24" y1="48" x2="14" y2="40" stroke="#5b21b6" stroke-width="2"/><line x1="24" y1="64" x2="14" y2="72" stroke="#5b21b6" stroke-width="2"/><line x1="52" y1="56" x2="90" y2="56" stroke="#5b21b6" stroke-width="3"/><rect x="58" y="51" width="10" height="10" rx="2" fill="#ede9fe" stroke="#5b21b6" stroke-width="1.5"/><rect x="72" y="51" width="10" height="10" rx="2" fill="#ede9fe" stroke="#5b21b6" stroke-width="1.5"/><line x1="90" y1="56" x2="104" y2="46" stroke="#5b21b6" stroke-width="2"/><line x1="90" y1="56" x2="104" y2="66" stroke="#5b21b6" stroke-width="2"/>'],
    ['blood_vessel', 'Blood Vessel (Artery & Vein)', 'science', 'capillary red blood cell circulation',
      '<rect x="16" y="40" width="88" height="32" rx="8" fill="#ffe4e6" stroke="#be123c" stroke-width="2.5"/><circle cx="34" cy="56" r="7" fill="#e11d48"/><circle cx="58" cy="50" r="7" fill="#e11d48"/><circle cx="80" cy="60" r="7" fill="#1d4ed8"/>'],
    ['immune_system', 'Immune System (Defense Cells)', 'science', 'antibody white blood cell pathogen shield',
      '<path d="M60 22 L88 32 L84 64 C80 82 60 94 60 94 C60 94 40 82 36 64 L32 32 Z" fill="#dcfce7" stroke="#047857" stroke-width="2.5"/><line x1="60" y1="42" x2="60" y2="74" stroke="#047857" stroke-width="4"/><line x1="46" y1="58" x2="74" y2="58" stroke="#047857" stroke-width="4"/>'],
    ['nutrition', 'Nutrition (Balanced Plate)', 'science', 'diet protein grain vegetable fruit',
      '<circle cx="56" cy="58" r="32" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/><line x1="56" y1="26" x2="56" y2="90" stroke="#475569" stroke-width="2"/><line x1="24" y1="58" x2="88" y2="58" stroke="#475569" stroke-width="2"/><path d="M56 58 L56 26 A32 32 0 0 1 88 58 Z" fill="#86efac"/><path d="M56 58 L88 58 A32 32 0 0 1 56 90 Z" fill="#fde68a"/><path d="M56 58 L56 90 A32 32 0 0 1 24 58 Z" fill="#fca5a5"/><path d="M56 58 L24 58 A32 32 0 0 1 56 26 Z" fill="#93c5fd"/><circle cx="96" cy="40" r="10" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/>'],
    ['spine', 'Spine (Vertebral Column)', 'science', 'vertebrae backbone posture discs',
      '<rect x="46" y="18" width="28" height="12" rx="4" fill="#f1f5f9" stroke="#0f172a" stroke-width="2"/><rect x="46" y="34" width="28" height="12" rx="4" fill="#cbd5e1" stroke="#0f172a" stroke-width="2"/><rect x="46" y="50" width="28" height="12" rx="4" fill="#f1f5f9" stroke="#0f172a" stroke-width="2"/><rect x="46" y="66" width="28" height="12" rx="4" fill="#cbd5e1" stroke="#0f172a" stroke-width="2"/><rect x="46" y="82" width="28" height="12" rx="4" fill="#f1f5f9" stroke="#0f172a" stroke-width="2"/>'],
    ['eardrum', 'Eardrum (Hearing Vibration)', 'science', 'ear sound wave canal cochlea',
      '<path d="M22 44 L54 44 L54 70 L22 70" fill="none" stroke="#0f172a" stroke-width="2.5"/><ellipse cx="60" cy="57" rx="5" ry="18" fill="#fde68a" stroke="#b45309" stroke-width="2.5"/><path d="M72 57 C72 44 92 44 92 57 C92 68 78 68 78 58 C78 52 86 52 86 57" fill="none" stroke="#1d4ed8" stroke-width="2.5"/>'],
    ['respiration', 'Respiration (Gas Exchange)', 'science', 'oxygen carbon dioxide lungs alveoli',
      '<circle cx="40" cy="56" r="18" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/><circle cx="80" cy="56" r="18" fill="#fee2e2" stroke="#be123c" stroke-width="2"/><line x1="20" y1="36" x2="54" y2="36" stroke="#1d4ed8" stroke-width="3"/><polygon points="58,36 50,31 50,41" fill="#1d4ed8"/><line x1="100" y1="76" x2="66" y2="76" stroke="#be123c" stroke-width="3"/><polygon points="62,76 70,71 70,81" fill="#be123c"/><text x="40" y="61" text-anchor="middle" font-size="13" font-weight="800" fill="#1e3a8a">O2</text><text x="80" y="61" text-anchor="middle" font-size="12" font-weight="800" fill="#881337">CO2</text>'],
    ['tornado', 'Tornado (Spinning Vortex)', 'science', 'funnel cloud storm wind spiral',
      '<ellipse cx="60" cy="24" rx="34" ry="10" fill="#94a3b8" stroke="#334155" stroke-width="2"/><polygon points="34,30 86,30 66,94 54,94" fill="#cbd5e1" stroke="#334155" stroke-width="2"/><ellipse cx="60" cy="46" rx="18" ry="4" fill="none" stroke="#334155" stroke-width="1.5"/><ellipse cx="60" cy="64" rx="11" ry="3" fill="none" stroke="#334155" stroke-width="1.5"/><ellipse cx="60" cy="80" rx="6" ry="2" fill="none" stroke="#334155" stroke-width="1.5"/>'],
    ['hurricane', 'Hurricane (Cyclone Eye)', 'science', 'typhoon spiral storm eyewall',
      '<circle cx="60" cy="56" r="10" fill="#ffffff" stroke="#1d4ed8" stroke-width="2.5"/><path d="M60 46 C86 30 100 50 86 72 C72 90 42 88 30 68 C20 48 36 24 62 24" fill="none" stroke="#1d4ed8" stroke-width="4"/><path d="M60 66 C34 82 20 62 34 40 C48 22 78 24 90 44 C100 64 84 88 58 88" fill="none" stroke="#0ea5e9" stroke-width="4"/>'],
    ['lightning', 'Lightning (Static Discharge)', 'science', 'bolt thunder electricity storm',
      '<polygon points="66,16 38,58 58,58 48,98 84,50 62,50" fill="#facc15" stroke="#b45309" stroke-width="2.5"/>'],
    ['rainbow', 'Rainbow (Light Spectrum)', 'science', 'prism colors arc refraction',
      '<path d="M18 82 A42 42 0 0 1 102 82" fill="none" stroke="#ef4444" stroke-width="6"/><path d="M26 82 A34 34 0 0 1 94 82" fill="none" stroke="#f59e0b" stroke-width="6"/><path d="M34 82 A26 26 0 0 1 86 82" fill="none" stroke="#22c55e" stroke-width="6"/><path d="M42 82 A18 18 0 0 1 78 82" fill="none" stroke="#3b82f6" stroke-width="6"/>'],
    ['barometer', 'Barometer (Air Pressure)', 'science', 'weather dial atmosphere millibars',
      '<circle cx="60" cy="56" r="34" fill="#ffffff" stroke="#0f172a" stroke-width="3"/><circle cx="60" cy="56" r="26" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.5"/><line x1="60" y1="56" x2="78" y2="40" stroke="#be123c" stroke-width="3"/><circle cx="60" cy="56" r="4" fill="#0f172a"/><text x="38" y="64" font-size="9" font-weight="700" fill="#1d4ed8">L</text><text x="78" y="64" font-size="9" font-weight="700" fill="#047857">H</text>'],
    ['anemometer', 'Anemometer (Wind Speed)', 'science', 'weather cups spin breeze',
      '<line x1="60" y1="44" x2="60" y2="96" stroke="#0f172a" stroke-width="3"/><line x1="26" y1="44" x2="94" y2="44" stroke="#0f172a" stroke-width="2.5"/><path d="M18 36 A10 10 0 1 0 34 36 Z" fill="#60a5fa" stroke="#1e3a8a" stroke-width="2"/><path d="M86 52 A10 10 0 1 1 102 52 Z" fill="#60a5fa" stroke="#1e3a8a" stroke-width="2"/><circle cx="60" cy="44" r="5" fill="#0f172a"/>'],
    ['compass_rose', 'Compass Rose (Directions)', 'social', 'north south east west cardinal',
      '<circle cx="60" cy="56" r="28" fill="#ffffff" stroke="#94a3b8" stroke-width="1.5"/><polygon points="60,20 67,50 60,56 53,50" fill="#be123c"/><polygon points="60,92 67,62 60,56 53,62" fill="#cbd5e1" stroke="#0f172a" stroke-width="1"/><polygon points="96,56 66,63 60,56 66,49" fill="#1d4ed8"/><polygon points="24,56 54,63 60,56 54,49" fill="#cbd5e1" stroke="#0f172a" stroke-width="1"/><text x="60" y="15" text-anchor="middle" font-size="11" font-weight="800" fill="#be123c">N</text>'],
    ['water_table', 'Water Table (Groundwater)', 'science', 'aquifer soil saturated zone well',
      '<rect x="16" y="28" width="88" height="24" fill="#d6d3d1" stroke="#57534e" stroke-width="2"/><rect x="16" y="52" width="88" height="40" fill="#60a5fa" stroke="#1d4ed8" stroke-width="2"/><line x1="16" y1="52" x2="104" y2="52" stroke="#1e3a8a" stroke-width="3" stroke-dasharray="5,3"/><rect x="54" y="20" width="12" height="58" fill="#e2e8f0" stroke="#0f172a" stroke-width="2"/>'],
    ['tide', 'Tides (Moon Gravity Bulge)', 'science', 'high low ocean bulge moon',
      '<circle cx="46" cy="56" r="20" fill="#16a34a" stroke="#0f172a" stroke-width="2"/><ellipse cx="46" cy="56" rx="30" ry="22" fill="none" stroke="#2563eb" stroke-width="3" stroke-dasharray="4,2"/><circle cx="96" cy="56" r="10" fill="#e2e8f0" stroke="#475569" stroke-width="2"/>'],
    ['asteroid', 'Asteroid (Rocky Space Body)', 'science', 'belt crater rock space orbit',
      '<polygon points="44,28 74,24 92,46 84,78 52,88 28,68 30,42" fill="#a8a29e" stroke="#44403c" stroke-width="2.5"/><circle cx="52" cy="46" r="6" fill="#78716c"/><circle cx="70" cy="64" r="8" fill="#78716c"/><circle cx="46" cy="70" r="4" fill="#78716c"/>'],
    ['comet', 'Comet (Ice & Dust Tail)', 'science', 'coma tail orbit ice space',
      '<polygon points="34,76 96,24 88,48" fill="#bae6fd" opacity="0.8"/><polygon points="34,76 102,42 78,66" fill="#e0f2fe" opacity="0.9"/><circle cx="34" cy="76" r="12" fill="#e2e8f0" stroke="#0284c7" stroke-width="2.5"/>'],
    ['satellite', 'Satellite (Orbiting Relay)', 'science', 'solar panels antenna orbit space',
      '<rect x="46" y="42" width="28" height="28" rx="3" fill="#cbd5e1" stroke="#0f172a" stroke-width="2.5"/><rect x="14" y="46" width="30" height="20" fill="#2563eb" stroke="#0f172a" stroke-width="2"/><rect x="76" y="46" width="30" height="20" fill="#2563eb" stroke="#0f172a" stroke-width="2"/><line x1="60" y1="70" x2="60" y2="86" stroke="#0f172a" stroke-width="2.5"/><path d="M50 86 A10 10 0 0 1 70 86" fill="none" stroke="#be123c" stroke-width="2.5"/>'],
    ['seasons', 'Seasons (Earth Axial Tilt)', 'science', 'spring summer autumn winter orbit',
      '<circle cx="60" cy="56" r="10" fill="#facc15" stroke="#b45309" stroke-width="2"/><ellipse cx="60" cy="56" rx="40" ry="24" fill="none" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4,3"/><circle cx="20" cy="56" r="7" fill="#3b82f6"/><circle cx="100" cy="56" r="7" fill="#22c55e"/><circle cx="60" cy="32" r="7" fill="#f97316"/><circle cx="60" cy="80" r="7" fill="#cbd5e1"/>'],
    ['atmosphere_layers', 'Atmosphere Layers', 'science', 'troposphere stratosphere mesosphere thermosphere',
      '<rect x="20" y="18" width="80" height="18" fill="#1e3a8a"/><rect x="20" y="36" width="80" height="18" fill="#2563eb"/><rect x="20" y="54" width="80" height="18" fill="#60a5fa"/><rect x="20" y="72" width="80" height="18" fill="#bae6fd"/><rect x="20" y="90" width="80" height="10" fill="#22c55e"/>'],
    ['watershed', 'Watershed (Drainage Basin)', 'science', 'tributaries river basin divide runoff',
      '<polygon points="16,28 52,20 104,28 96,92 24,92" fill="#dcfce7" stroke="#15803d" stroke-width="2"/><path d="M60 24 L60 92" fill="none" stroke="#2563eb" stroke-width="4"/><path d="M32 36 L60 52 M88 38 L60 56 M36 66 L60 78" fill="none" stroke="#3b82f6" stroke-width="2.5"/>'],
    ['climate_zone', 'Climate Zones (Polar, Temperate, Tropical)', 'science', 'equator polar temperate latitude',
      '<circle cx="60" cy="56" r="34" fill="#dcfce7" stroke="#0f172a" stroke-width="2.5"/><path d="M36 32 Q60 36 84 32" fill="none" stroke="#1d4ed8" stroke-width="3"/><line x1="26" y1="56" x2="94" y2="56" stroke="#dc2626" stroke-width="3"/><path d="M36 80 Q60 76 84 80" fill="none" stroke="#1d4ed8" stroke-width="3"/>'],
    ['beaker', 'Beaker (Lab Container)', 'science', 'chemistry liquid volume measure',
      '<path d="M34 26 L86 26 L82 90 C82 94 78 96 74 96 L46 96 C42 96 38 94 38 90 Z" fill="#e0f2fe" stroke="#0f172a" stroke-width="2.5"/><rect x="38" y="56" width="44" height="38" rx="4" fill="#38bdf8" opacity="0.6"/><line x1="42" y1="42" x2="54" y2="42" stroke="#0f172a" stroke-width="2"/><line x1="42" y1="56" x2="54" y2="56" stroke="#0f172a" stroke-width="2"/><line x1="42" y1="70" x2="54" y2="70" stroke="#0f172a" stroke-width="2"/>'],
    ['flask', 'Erlenmeyer Flask', 'science', 'chemistry lab mixture solution',
      '<polygon points="48,22 72,22 72,40 94,90 26,90 48,40" fill="#f0fdf4" stroke="#0f172a" stroke-width="2.5"/><polygon points="36,68 84,68 91,88 29,88" fill="#34d399" opacity="0.75"/><rect x="46" y="18" width="28" height="6" rx="2" fill="#cbd5e1" stroke="#0f172a" stroke-width="1.5"/>'],
    ['graduated_cylinder', 'Graduated Cylinder (Meniscus)', 'science', 'milliliters volume measure lab',
      '<rect x="46" y="18" width="28" height="72" fill="#f8fafc" stroke="#0f172a" stroke-width="2.5"/><rect x="48" y="48" width="24" height="40" fill="#60a5fa" opacity="0.7"/><rect x="36" y="90" width="48" height="8" rx="2" fill="#64748b" stroke="#0f172a" stroke-width="2"/><line x1="46" y1="30" x2="58" y2="30" stroke="#0f172a" stroke-width="1.5"/><line x1="46" y1="42" x2="56" y2="42" stroke="#0f172a" stroke-width="1.5"/><line x1="46" y1="54" x2="58" y2="54" stroke="#0f172a" stroke-width="1.5"/><line x1="46" y1="66" x2="56" y2="66" stroke="#0f172a" stroke-width="1.5"/>'],
    ['balance_scale', 'Balance Scale (Mass)', 'science', 'grams compare equal weight',
      '<polygon points="60,34 50,90 70,90" fill="#cbd5e1" stroke="#0f172a" stroke-width="2"/><line x1="22" y1="38" x2="98" y2="38" stroke="#0f172a" stroke-width="3"/><line x1="26" y1="38" x2="18" y2="64" stroke="#475569" stroke-width="2"/><line x1="26" y1="38" x2="34" y2="64" stroke="#475569" stroke-width="2"/><rect x="14" y="64" width="24" height="6" rx="2" fill="#64748b"/><line x1="94" y1="38" x2="86" y2="64" stroke="#475569" stroke-width="2"/><line x1="94" y1="38" x2="102" y2="64" stroke="#475569" stroke-width="2"/><rect x="82" y="64" width="24" height="6" rx="2" fill="#64748b"/>'],
    ['microscope', 'Microscope (Magnify Cells)', 'science', 'lens slide biology specimen',
      '<rect x="36" y="88" width="52" height="10" rx="2" fill="#334155"/><path d="M68 88 C86 80 86 44 64 36" fill="none" stroke="#334155" stroke-width="7"/><rect x="44" y="20" width="14" height="34" transform="rotate(-18 51 37)" fill="#94a3b8" stroke="#0f172a" stroke-width="2"/><rect x="34" y="68" width="38" height="5" fill="#0f172a"/>'],
    ['telescope', 'Telescope (Observe Space)', 'science', 'astronomy lens stars tripod',
      '<polygon points="22,48 88,24 94,40 28,58" fill="#60a5fa" stroke="#0f172a" stroke-width="2.5"/><line x1="56" y1="50" x2="36" y2="96" stroke="#0f172a" stroke-width="3"/><line x1="56" y1="50" x2="76" y2="96" stroke="#0f172a" stroke-width="3"/><line x1="56" y1="50" x2="56" y2="96" stroke="#0f172a" stroke-width="2.5"/>'],
    ['pulley', 'Pulley (Simple Machine)', 'science', 'rope wheel lift load',
      '<line x1="20" y1="20" x2="100" y2="20" stroke="#0f172a" stroke-width="4"/><line x1="60" y1="20" x2="60" y2="42" stroke="#475569" stroke-width="3"/><circle cx="60" cy="46" r="14" fill="#e2e8f0" stroke="#0f172a" stroke-width="3"/><line x1="46" y1="46" x2="46" y2="86" stroke="#b45309" stroke-width="3"/><line x1="74" y1="46" x2="74" y2="76" stroke="#b45309" stroke-width="3"/><rect x="64" y="76" width="20" height="18" fill="#f59e0b" stroke="#0f172a" stroke-width="2"/>'],
    ['lever', 'Lever & Fulcrum (Simple Machine)', 'science', 'fulcrum effort load bar',
      '<polygon points="56,64 44,88 68,88" fill="#f59e0b" stroke="#0f172a" stroke-width="2"/><line x1="18" y1="70" x2="102" y2="50" stroke="#0f172a" stroke-width="5"/><rect x="20" y="54" width="16" height="14" fill="#3b82f6" stroke="#0f172a" stroke-width="2"/>'],
    ['inclined_plane', 'Inclined Plane (Ramp)', 'science', 'ramp slope work simple machine',
      '<polygon points="18,86 98,86 98,42" fill="#fde68a" stroke="#0f172a" stroke-width="2.5"/><rect x="44" y="54" width="16" height="14" transform="rotate(-28 52 61)" fill="#3b82f6" stroke="#0f172a" stroke-width="2"/>'],
    ['wedge', 'Wedge (Splitting Machine)', 'science', 'axe blade split simple machine',
      '<polygon points="36,24 84,24 60,92" fill="#cbd5e1" stroke="#0f172a" stroke-width="2.5"/><line x1="60" y1="12" x2="60" y2="22" stroke="#be123c" stroke-width="3"/>'],
    ['wheel_and_axle', 'Wheel and Axle (Simple Machine)', 'science', 'rotate turn shaft gear',
      '<circle cx="60" cy="56" r="32" fill="#e0f2fe" stroke="#0284c7" stroke-width="4"/><circle cx="60" cy="56" r="10" fill="#475569" stroke="#0f172a" stroke-width="2"/><line x1="28" y1="56" x2="92" y2="56" stroke="#0284c7" stroke-width="2.5"/><line x1="60" y1="24" x2="60" y2="88" stroke="#0284c7" stroke-width="2.5"/>'],
    ['screw_machine', 'Screw (Spiral Simple Machine)', 'science', 'threads incline spiral fastener',
      '<rect x="38" y="20" width="44" height="10" rx="3" fill="#94a3b8" stroke="#0f172a" stroke-width="2"/><polygon points="50,30 70,30 68,84 60,96 52,84" fill="#cbd5e1" stroke="#0f172a" stroke-width="2"/><line x1="48" y1="42" x2="72" y2="38" stroke="#0f172a" stroke-width="2.5"/><line x1="48" y1="54" x2="72" y2="50" stroke="#0f172a" stroke-width="2.5"/><line x1="49" y1="66" x2="71" y2="62" stroke="#0f172a" stroke-width="2.5"/><line x1="50" y1="78" x2="70" y2="74" stroke="#0f172a" stroke-width="2.5"/>'],
    ['ph_scale', 'pH Scale (Acid, Neutral, Base)', 'science', 'acid alkaline neutral indicator',
      '<rect x="14" y="46" width="30" height="22" fill="#ef4444"/><rect x="44" y="46" width="32" height="22" fill="#22c55e"/><rect x="76" y="46" width="30" height="22" fill="#3b82f6"/><text x="29" y="61" text-anchor="middle" font-size="10" font-weight="800" fill="#ffffff">ACID</text><text x="60" y="61" text-anchor="middle" font-size="10" font-weight="800" fill="#ffffff">7</text><text x="91" y="61" text-anchor="middle" font-size="10" font-weight="800" fill="#ffffff">BASE</text>'],
    ['periodic_table', 'Periodic Table (Elements)', 'science', 'elements atomic number groups',
      '<rect x="18" y="28" width="12" height="14" fill="#fca5a5" stroke="#0f172a" stroke-width="1"/><rect x="90" y="28" width="12" height="14" fill="#c4b5fd" stroke="#0f172a" stroke-width="1"/><rect x="18" y="42" width="24" height="14" fill="#fdba74" stroke="#0f172a" stroke-width="1"/><rect x="66" y="42" width="36" height="14" fill="#93c5fd" stroke="#0f172a" stroke-width="1"/><rect x="18" y="56" width="84" height="28" fill="#fde68a" stroke="#0f172a" stroke-width="1.5"/>'],
    ['chemical_reaction', 'Chemical Reaction (Reactants to Products)', 'science', 'equation change bond molecule',
      '<circle cx="28" cy="56" r="10" fill="#3b82f6"/><circle cx="48" cy="56" r="10" fill="#ef4444"/><line x1="62" y1="56" x2="78" y2="56" stroke="#0f172a" stroke-width="3"/><polygon points="82,56 74,51 74,61" fill="#0f172a"/><circle cx="94" cy="48" r="9" fill="#3b82f6"/><circle cx="94" cy="66" r="9" fill="#ef4444"/>'],
    ['pendulum', 'Pendulum (Swinging Period)', 'science', 'swing gravity kinetic potential',
      '<line x1="30" y1="20" x2="90" y2="20" stroke="#0f172a" stroke-width="4"/><line x1="60" y1="20" x2="36" y2="76" stroke="#94a3b8" stroke-width="2" stroke-dasharray="3,3"/><circle cx="36" cy="78" r="10" fill="#cbd5e1" stroke="#64748b" stroke-width="2"/><line x1="60" y1="20" x2="84" y2="76" stroke="#0f172a" stroke-width="2.5"/><circle cx="84" cy="78" r="10" fill="#ef4444" stroke="#0f172a" stroke-width="2"/>'],
    ['battery', 'Battery (Voltage Cell)', 'science', 'positive negative energy circuit',
      '<rect x="34" y="34" width="52" height="60" rx="5" fill="#1e293b" stroke="#0f172a" stroke-width="2.5"/><rect x="48" y="24" width="24" height="10" rx="2" fill="#94a3b8" stroke="#0f172a" stroke-width="2"/><rect x="34" y="34" width="52" height="20" rx="3" fill="#f59e0b"/><text x="60" y="49" text-anchor="middle" font-size="14" font-weight="800" fill="#0f172a">+</text><text x="60" y="84" text-anchor="middle" font-size="16" font-weight="800" fill="#ffffff">-</text>'],
    ['sound_pitch', 'Pitch & Frequency (Sound Waves)', 'science', 'high low wave hertz vibration',
      '<path d="M18 36 Q28 20 38 36 T58 36 T78 36 T98 36" fill="none" stroke="#be123c" stroke-width="3"/><path d="M18 76 Q38 56 58 76 T98 76" fill="none" stroke="#1d4ed8" stroke-width="3"/>'],
    ['coordinate_plane', 'Coordinate Plane (Ordered Pair)', 'math', 'axes origin x y plot quadrant',
      '<line x1="60" y1="16" x2="60" y2="98" stroke="#0f172a" stroke-width="2.5"/><line x1="16" y1="58" x2="104" y2="58" stroke="#0f172a" stroke-width="2.5"/><line x1="82" y1="58" x2="82" y2="34" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="3,2"/><line x1="60" y1="34" x2="82" y2="34" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="3,2"/><circle cx="82" cy="34" r="5" fill="#be123c"/><text x="90" y="28" font-size="10" font-weight="700" fill="#be123c">(x,y)</text>'],
    ['bar_graph', 'Bar Graph (Compare Categories)', 'math', 'data bars chart height frequency',
      '<line x1="22" y1="20" x2="22" y2="90" stroke="#0f172a" stroke-width="2.5"/><line x1="22" y1="90" x2="102" y2="90" stroke="#0f172a" stroke-width="2.5"/><rect x="30" y="54" width="16" height="36" fill="#3b82f6"/><rect x="54" y="30" width="16" height="60" fill="#ef4444"/><rect x="78" y="44" width="16" height="46" fill="#22c55e"/>'],
    ['line_plot', 'Line Plot (Frequency Dots)', 'math', 'dot plot number line frequency',
      '<line x1="16" y1="82" x2="104" y2="82" stroke="#0f172a" stroke-width="3"/><line x1="30" y1="78" x2="30" y2="86" stroke="#0f172a" stroke-width="2"/><line x1="50" y1="78" x2="50" y2="86" stroke="#0f172a" stroke-width="2"/><line x1="70" y1="78" x2="70" y2="86" stroke="#0f172a" stroke-width="2"/><line x1="90" y1="78" x2="90" y2="86" stroke="#0f172a" stroke-width="2"/><circle cx="30" cy="68" r="5" fill="#2563eb"/><circle cx="50" cy="68" r="5" fill="#2563eb"/><circle cx="50" cy="54" r="5" fill="#2563eb"/><circle cx="50" cy="40" r="5" fill="#2563eb"/><circle cx="70" cy="68" r="5" fill="#2563eb"/><circle cx="90" cy="68" r="5" fill="#2563eb"/><circle cx="90" cy="54" r="5" fill="#2563eb"/>'],
    ['table_data', 'Data Table (Rows & Columns)', 'math', 'grid chart values tally input output',
      '<rect x="20" y="24" width="80" height="68" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/><rect x="20" y="24" width="80" height="18" fill="#dbeafe" stroke="#0f172a" stroke-width="2"/><line x1="60" y1="24" x2="60" y2="92" stroke="#0f172a" stroke-width="2"/><line x1="20" y1="58" x2="100" y2="58" stroke="#94a3b8" stroke-width="1.5"/><line x1="20" y1="75" x2="100" y2="75" stroke="#94a3b8" stroke-width="1.5"/>'],
    ['unit_rate', 'Unit Rate (Per 1 Unit)', 'math', 'ratio speed per hour price',
      '<rect x="18" y="34" width="84" height="22" rx="4" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/><text x="60" y="49" text-anchor="middle" font-size="11" font-weight="800" fill="#1e3a8a">60 mi / 1 hr</text><rect x="30" y="64" width="60" height="20" rx="4" fill="#dcfce7" stroke="#15803d" stroke-width="2"/><text x="60" y="78" text-anchor="middle" font-size="10" font-weight="800" fill="#166534">PER 1</text>'],
    ['proportion', 'Proportion (Equal Ratios)', 'math', 'equivalent scale cross product',
      '<text x="34" y="46" text-anchor="middle" font-size="14" font-weight="800" fill="#1d4ed8">1</text><line x1="22" y1="54" x2="46" y2="54" stroke="#0f172a" stroke-width="2.5"/><text x="34" y="74" text-anchor="middle" font-size="14" font-weight="800" fill="#1d4ed8">2</text><text x="60" y="59" text-anchor="middle" font-size="16" font-weight="800" fill="#0f172a">=</text><text x="86" y="46" text-anchor="middle" font-size="14" font-weight="800" fill="#047857">3</text><line x1="74" y1="54" x2="98" y2="54" stroke="#0f172a" stroke-width="2.5"/><text x="86" y="74" text-anchor="middle" font-size="14" font-weight="800" fill="#047857">6</text>'],
    ['area_grid', 'Area Grid (Square Units)', 'math', 'length width multiply tiles squares',
      '<rect x="24" y="28" width="72" height="54" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2.5"/><line x1="42" y1="28" x2="42" y2="82" stroke="#1d4ed8" stroke-width="1.5"/><line x1="60" y1="28" x2="60" y2="82" stroke="#1d4ed8" stroke-width="1.5"/><line x1="78" y1="28" x2="78" y2="82" stroke="#1d4ed8" stroke-width="1.5"/><line x1="24" y1="46" x2="96" y2="46" stroke="#1d4ed8" stroke-width="1.5"/><line x1="24" y1="64" x2="96" y2="64" stroke="#1d4ed8" stroke-width="1.5"/>'],
    ['volume_cube', 'Volume (Cubic Units)', 'math', 'length width height 3d capacity',
      '<polygon points="34,42 74,42 74,82 34,82" fill="#93c5fd" stroke="#0f172a" stroke-width="2"/><polygon points="34,42 52,26 92,26 74,42" fill="#dbeafe" stroke="#0f172a" stroke-width="2"/><polygon points="74,42 92,26 92,66 74,82" fill="#60a5fa" stroke="#0f172a" stroke-width="2"/>'],
    ['surface_area', 'Surface Area (Box Net)', 'math', 'faces unfold net 3d cover',
      '<rect x="48" y="20" width="24" height="20" fill="#fde68a" stroke="#0f172a" stroke-width="2"/><rect x="24" y="40" width="24" height="20" fill="#fed7aa" stroke="#0f172a" stroke-width="2"/><rect x="48" y="40" width="24" height="20" fill="#fef08a" stroke="#0f172a" stroke-width="2"/><rect x="72" y="40" width="24" height="20" fill="#fed7aa" stroke="#0f172a" stroke-width="2"/><rect x="48" y="60" width="24" height="20" fill="#fde68a" stroke="#0f172a" stroke-width="2"/><rect x="48" y="80" width="24" height="20" fill="#fef08a" stroke="#0f172a" stroke-width="2"/>'],
    ['parallel_lines', 'Parallel Lines (Never Meet)', 'math', 'equal distance geometry arrows',
      '<line x1="20" y1="42" x2="100" y2="42" stroke="#1d4ed8" stroke-width="4"/><line x1="20" y1="70" x2="100" y2="70" stroke="#1d4ed8" stroke-width="4"/><polygon points="62,42 54,37 54,47" fill="#be123c"/><polygon points="62,70 54,65 54,75" fill="#be123c"/>'],
    ['perpendicular_lines', 'Perpendicular Lines (90 Degrees)', 'math', 'right angle intersect square corner',
      '<line x1="20" y1="74" x2="100" y2="74" stroke="#0f172a" stroke-width="4"/><line x1="60" y1="24" x2="60" y2="90" stroke="#0f172a" stroke-width="4"/><rect x="60" y="60" width="14" height="14" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/>'],
    ['acute_angle', 'Acute Angle (Less than 90)', 'math', 'sharp narrow degrees small angle',
      '<line x1="28" y1="76" x2="96" y2="76" stroke="#0f172a" stroke-width="3.5"/><line x1="28" y1="76" x2="82" y2="34" stroke="#0f172a" stroke-width="3.5"/><path d="M56 76 A28 28 0 0 0 50 58" fill="none" stroke="#16a34a" stroke-width="3"/>'],
    ['obtuse_angle', 'Obtuse Angle (Greater than 90)', 'math', 'wide open degrees angle',
      '<line x1="56" y1="76" x2="100" y2="76" stroke="#0f172a" stroke-width="3.5"/><line x1="56" y1="76" x2="22" y2="38" stroke="#0f172a" stroke-width="3.5"/><path d="M76 76 A20 20 0 0 0 42 61" fill="none" stroke="#be123c" stroke-width="3"/>'],
    ['isosceles_triangle', 'Isosceles Triangle (2 Equal Sides)', 'math', 'triangle congruent sides tick marks',
      '<polygon points="60,22 30,86 90,86" fill="#e0f2fe" stroke="#0284c7" stroke-width="2.5"/><line x1="40" y1="52" x2="50" y2="56" stroke="#be123c" stroke-width="2.5"/><line x1="80" y1="52" x2="70" y2="56" stroke="#be123c" stroke-width="2.5"/>'],
    ['equilateral_triangle', 'Equilateral Triangle (3 Equal Sides)', 'math', 'regular triangle sixty degrees congruent',
      '<polygon points="60,24 26,84 94,84" fill="#dcfce7" stroke="#047857" stroke-width="2.5"/><line x1="38" y1="52" x2="48" y2="58" stroke="#0f172a" stroke-width="2"/><line x1="82" y1="52" x2="72" y2="58" stroke="#0f172a" stroke-width="2"/><line x1="60" y1="78" x2="60" y2="90" stroke="#0f172a" stroke-width="2"/>'],
    ['trapezoid', 'Trapezoid (1 Pair Parallel Sides)', 'math', 'quadrilateral bases parallel polygon',
      '<polygon points="36,34 84,34 100,82 20,82" fill="#fef3c7" stroke="#b45309" stroke-width="2.5"/>'],
    ['rhombus', 'Rhombus (4 Equal Sides Diamond)', 'math', 'quadrilateral diamond parallelogram congruent',
      '<polygon points="60,20 96,56 60,92 24,56" fill="#ede9fe" stroke="#6d28d9" stroke-width="2.5"/>'],
    ['decimal_grid', 'Decimal Grid (Hundredths)', 'math', 'tenths hundredths 0.25 percent model',
      '<rect x="24" y="24" width="72" height="72" fill="#ffffff" stroke="#0f172a" stroke-width="2"/><rect x="24" y="24" width="36" height="36" fill="#60a5fa"/><line x1="24" y1="42" x2="96" y2="42" stroke="#94a3b8" stroke-width="1"/><line x1="24" y1="60" x2="96" y2="60" stroke="#94a3b8" stroke-width="1"/><line x1="24" y1="78" x2="96" y2="78" stroke="#94a3b8" stroke-width="1"/><line x1="42" y1="24" x2="42" y2="96" stroke="#94a3b8" stroke-width="1"/><line x1="60" y1="24" x2="60" y2="96" stroke="#94a3b8" stroke-width="1"/><line x1="78" y1="24" x2="78" y2="96" stroke="#94a3b8" stroke-width="1"/>'],
    ['archipelago', 'Archipelago (Chain of Islands)', 'social', 'islands ocean geography chain',
      '<rect x="16" y="24" width="88" height="68" rx="6" fill="#bae6fd" stroke="#0284c7" stroke-width="2"/><ellipse cx="34" cy="42" rx="10" ry="7" fill="#22c55e" stroke="#14532d" stroke-width="1.5"/><ellipse cx="58" cy="54" rx="13" ry="8" fill="#22c55e" stroke="#14532d" stroke-width="1.5"/><ellipse cx="82" cy="70" rx="11" ry="7" fill="#22c55e" stroke="#14532d" stroke-width="1.5"/>'],
    ['isthmus', 'Isthmus (Narrow Land Bridge)', 'social', 'land strip connect two landmasses sea',
      '<rect x="16" y="24" width="88" height="68" rx="4" fill="#60a5fa" stroke="#1d4ed8" stroke-width="2"/><path d="M16 24 L104 24 L104 42 Q66 44 66 56 Q66 68 104 72 L104 92 L16 92 L16 72 Q52 68 52 56 Q52 44 16 42 Z" fill="#4ade80" stroke="#14532d" stroke-width="2"/>'],
    ['strait', 'Strait (Narrow Water Channel)', 'social', 'channel sea connect ocean',
      '<rect x="16" y="24" width="88" height="68" rx="4" fill="#4ade80" stroke="#15803d" stroke-width="2"/><path d="M16 30 Q46 46 46 56 Q46 66 16 86 L16 92 L104 92 L104 86 Q74 66 74 56 Q74 46 104 30 L104 24 L16 24 Z" fill="#38bdf8" stroke="#0369a1" stroke-width="2"/>'],
    ['gulf', 'Gulf (Deep Bay in Coastline)', 'social', 'bay sea inlet coast ocean',
      '<rect x="16" y="24" width="88" height="68" rx="4" fill="#4ade80" stroke="#15803d" stroke-width="2"/><path d="M36 92 C32 54 44 38 60 38 C76 38 88 54 84 92 Z" fill="#38bdf8" stroke="#0369a1" stroke-width="2"/>'],
    ['mountain_range', 'Mountain Range (Peaks Chain)', 'social', 'alps rockies andes peaks altitude',
      '<polygon points="16,88 38,38 58,88" fill="#64748b" stroke="#0f172a" stroke-width="2"/><polygon points="40,88 66,28 92,88" fill="#94a3b8" stroke="#0f172a" stroke-width="2"/><polygon points="68,88 88,44 106,88" fill="#64748b" stroke="#0f172a" stroke-width="2"/><polygon points="58,46 66,28 74,46" fill="#ffffff"/>'],
    ['desert', 'Desert (Arid Sand Dunes & Cactus)', 'social', 'dry climate biome sand dune',
      '<rect x="16" y="22" width="88" height="72" rx="6" fill="#fef3c7" stroke="#d97706" stroke-width="2"/><circle cx="84" cy="38" r="10" fill="#f59e0b"/><path d="M16 74 Q42 58 68 74 T104 70 L104 94 L16 94 Z" fill="#fbbf24"/><rect x="36" y="48" width="8" height="32" rx="4" fill="#16a34a"/>'],
    ['wetland', 'Wetland (Marsh & Swamp)', 'social', 'marsh reeds water ecosystem filter',
      '<rect x="16" y="58" width="88" height="32" rx="4" fill="#38bdf8" stroke="#0369a1" stroke-width="2"/><line x1="34" y1="30" x2="34" y2="68" stroke="#15803d" stroke-width="3"/><line x1="48" y1="26" x2="48" y2="68" stroke="#15803d" stroke-width="3"/><rect x="45" y="26" width="6" height="14" rx="3" fill="#78350f"/><line x1="78" y1="34" x2="78" y2="68" stroke="#15803d" stroke-width="3"/>'],
    ['tundra', 'Tundra (Permafrost & Ice)', 'social', 'arctic frozen biome cold',
      '<rect x="16" y="24" width="88" height="68" rx="6" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/><polygon points="16,74 44,50 74,74 104,58 104,92 16,92" fill="#ffffff" stroke="#64748b" stroke-width="2"/><line x1="20" y1="84" x2="100" y2="84" stroke="#94a3b8" stroke-width="2" stroke-dasharray="4,3"/>'],
    ['democracy', 'Democracy (Citizens Vote)', 'social', 'civic voters majority voice',
      '<circle cx="38" cy="40" r="8" fill="#3b82f6"/><circle cx="60" cy="40" r="8" fill="#22c55e"/><circle cx="82" cy="40" r="8" fill="#f59e0b"/><rect x="28" y="64" width="64" height="24" rx="3" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/><line x1="48" y1="68" x2="72" y2="68" stroke="#0f172a" stroke-width="3"/>'],
    ['republic', 'Republic (Elected Representatives)', 'social', 'capitol law citizens representation',
      '<polygon points="60,22 24,42 96,42" fill="#e2e8f0" stroke="#0f172a" stroke-width="2.5"/><rect x="32" y="42" width="8" height="36" fill="#cbd5e1" stroke="#0f172a" stroke-width="1.5"/><rect x="56" y="42" width="8" height="36" fill="#cbd5e1" stroke="#0f172a" stroke-width="1.5"/><rect x="80" y="42" width="8" height="36" fill="#cbd5e1" stroke="#0f172a" stroke-width="1.5"/><rect x="22" y="78" width="76" height="10" fill="#475569"/>'],
    ['checks_and_balances', 'Checks and Balances (Power Triangle)', 'social', 'executive legislative judicial limits',
      '<circle cx="60" cy="28" r="14" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2.5"/><circle cx="30" cy="80" r="14" fill="#dcfce7" stroke="#15803d" stroke-width="2.5"/><circle cx="90" cy="80" r="14" fill="#fef3c7" stroke="#b45309" stroke-width="2.5"/><line x1="48" y1="40" x2="36" y2="66" stroke="#0f172a" stroke-width="2.5"/><line x1="72" y1="40" x2="84" y2="66" stroke="#0f172a" stroke-width="2.5"/><line x1="44" y1="80" x2="76" y2="80" stroke="#0f172a" stroke-width="2.5"/>'],
    ['trade_route', 'Trade Route (Exchange Path)', 'social', 'commerce silk road ship caravan',
      '<rect x="16" y="24" width="88" height="68" rx="6" fill="#fef9c3" stroke="#ca8a04" stroke-width="2"/><path d="M26 74 Q58 30 94 42" fill="none" stroke="#be123c" stroke-width="3" stroke-dasharray="6,4"/><circle cx="26" cy="74" r="6" fill="#1d4ed8"/><circle cx="94" cy="42" r="6" fill="#047857"/>'],
    ['story_map', 'Story Map (Characters, Setting, Plot)', 'ela', 'graphic organizer narrative beginning middle end',
      '<rect x="20" y="20" width="36" height="28" rx="4" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/><rect x="64" y="20" width="36" height="28" rx="4" fill="#dcfce7" stroke="#15803d" stroke-width="2"/><rect x="20" y="64" width="80" height="28" rx="4" fill="#fef3c7" stroke="#b45309" stroke-width="2"/><line x1="38" y1="48" x2="38" y2="64" stroke="#0f172a" stroke-width="2"/><line x1="82" y1="48" x2="82" y2="64" stroke="#0f172a" stroke-width="2"/>'],
    ['glossary_entry', 'Glossary Entry (Word & Definition)', 'ela', 'dictionary meaning pronunciation back of book',
      '<rect x="22" y="22" width="76" height="72" rx="4" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/><rect x="30" y="32" width="28" height="8" rx="2" fill="#1d4ed8"/><line x1="30" y1="50" x2="90" y2="50" stroke="#475569" stroke-width="2.5"/><line x1="30" y1="62" x2="86" y2="62" stroke="#94a3b8" stroke-width="2.5"/><line x1="30" y1="74" x2="72" y2="74" stroke="#94a3b8" stroke-width="2.5"/>'],
    ['text_feature', 'Text Feature (Heading & Caption)', 'ela', 'nonfiction bold caption photo index sidebar',
      '<rect x="20" y="20" width="80" height="76" rx="4" fill="#ffffff" stroke="#0f172a" stroke-width="2"/><rect x="28" y="28" width="46" height="10" rx="2" fill="#be123c"/><rect x="28" y="44" width="32" height="26" fill="#bae6fd" stroke="#0284c7" stroke-width="1.5"/><line x1="66" y1="48" x2="92" y2="48" stroke="#334155" stroke-width="2"/><line x1="66" y1="58" x2="92" y2="58" stroke="#334155" stroke-width="2"/><rect x="28" y="76" width="32" height="6" fill="#cbd5e1"/>'],

    // Wave 5 Math & Operations
    ['simplify', 'Simplify Fraction (4/8 = 1/2)', 'math', 'reduce equivalent numerator denominator',
      '<rect x="16" y="28" width="34" height="34" fill="#fff" stroke="#0f172a" stroke-width="2"/><rect x="16" y="28" width="17" height="34" fill="#3b82f6"/><line x1="33" y1="28" x2="33" y2="62" stroke="#0f172a" stroke-width="1.5"/><line x1="16" y1="45" x2="50" y2="45" stroke="#0f172a" stroke-width="1.5"/><rect x="70" y="28" width="34" height="34" fill="#fff" stroke="#0f172a" stroke-width="2"/><rect x="70" y="28" width="17" height="34" fill="#2563eb"/>' + diagLabel(60, 50, '=', '#0f172a', 18) + diagLabel(60, 96, '2/4 = 1/2', '#1d4ed8', 14)],
    ['equality', 'Equality (Balanced Values)', 'math', 'equal balance same amount',
      '<polygon points="60,54 48,84 72,84" fill="#475569"/><line x1="20" y1="52" x2="100" y2="52" stroke="#0f172a" stroke-width="3.5"/><circle cx="32" cy="40" r="10" fill="#2563eb"/><circle cx="88" cy="40" r="10" fill="#16a34a"/>' + diagLabel(60, 102, 'A = B', '#0f172a', 15)],
    ['coefficient', 'Coefficient (Multiplier Before x)', 'math', 'algebra term constant multiply variable',
      '<rect x="20" y="34" width="36" height="34" rx="6" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2.5"/>' + diagLabel(38, 58, '3', '#1d4ed8', 22) + '<rect x="64" y="34" width="32" height="34" rx="6" fill="#ede9fe" stroke="#6d28d9" stroke-width="2"/>' + diagLabel(80, 58, 'x', '#6d28d9', 22) + diagLabel(60, 96, '3 TIMES x', '#1d4ed8', 12)],
    ['mode', 'Mode (Most Frequent Value)', 'math', 'statistics frequency peak data',
      '<rect x="22" y="64" width="14" height="20" fill="#94a3b8"/><rect x="42" y="30" width="14" height="54" fill="#be123c"/><rect x="62" y="56" width="14" height="28" fill="#94a3b8"/><rect x="82" y="68" width="14" height="16" fill="#94a3b8"/>' + diagLabel(60, 104, 'MOST OFTEN', '#be123c', 11)],
    ['multiple', 'Multiple (Skip Counting Jumps)', 'math', 'product skip count times table',
      '<line x1="16" y1="74" x2="104" y2="74" stroke="#0f172a" stroke-width="2"/><path d="M22 72 Q38 40 54 72" fill="none" stroke="#2563eb" stroke-width="2.5"/><path d="M54 72 Q70 40 86 72" fill="none" stroke="#2563eb" stroke-width="2.5"/>' + diagLabel(22, 92, '4', '#1d4ed8', 13) + diagLabel(54, 92, '8', '#1d4ed8', 13) + diagLabel(86, 92, '12', '#1d4ed8', 13)],
    ['survey', 'Survey (Collect Votes & Tally)', 'math', 'poll questionnaire data gather',
      '<rect x="26" y="22" width="68" height="76" rx="6" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/><rect x="44" y="16" width="32" height="12" rx="4" fill="#64748b"/><polyline points="36,46 42,52 52,40" fill="none" stroke="#16a34a" stroke-width="3"/><line x1="60" y1="46" x2="84" y2="46" stroke="#475569" stroke-width="2.5"/><rect x="36" y="64" width="12" height="12" fill="none" stroke="#0f172a" stroke-width="2"/><line x1="60" y1="70" x2="84" y2="70" stroke="#475569" stroke-width="2.5"/>'],
    ['dividend', 'Dividend (Total Being Shared)', 'math', 'division whole split amount',
      '<path d="M46 72 L46 36 L98 36" fill="none" stroke="#0f172a" stroke-width="3"/><rect x="52" y="42" width="40" height="28" rx="4" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/>' + diagLabel(72, 62, '24', '#1d4ed8', 18) + diagLabel(30, 62, '4', '#64748b', 16) + diagLabel(60, 102, 'DIVIDEND', '#1d4ed8', 12)],
    ['divisor', 'Divisor (Number Dividing By)', 'math', 'division groups size',
      '<path d="M48 72 L48 36 L96 36" fill="none" stroke="#0f172a" stroke-width="3"/><rect x="18" y="42" width="26" height="28" rx="4" fill="#dcfce7" stroke="#047857" stroke-width="2"/>' + diagLabel(31, 62, '4', '#047857', 18) + diagLabel(72, 62, '24', '#64748b', 18) + diagLabel(60, 102, 'DIVISOR', '#047857', 12)],
    ['remainder', 'Remainder (Leftover After Equal Groups)', 'math', 'division leftover mod rest',
      '<rect x="18" y="30" width="28" height="38" rx="5" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/><circle cx="27" cy="44" r="4" fill="#1d4ed8"/><circle cx="37" cy="56" r="4" fill="#1d4ed8"/><rect x="52" y="30" width="28" height="38" rx="5" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/><circle cx="61" cy="44" r="4" fill="#1d4ed8"/><circle cx="71" cy="56" r="4" fill="#1d4ed8"/><circle cx="94" cy="49" r="6" fill="#be123c"/>' + diagLabel(60, 98, '5 / 2 = 2 R1', '#be123c', 13)],
    ['addend', 'Addend (Numbers Joined in Sum)', 'math', 'addition term combine plus',
      '<rect x="16" y="36" width="24" height="28" rx="4" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/>' + diagLabel(28, 56, '3', '#1d4ed8', 16) + diagLabel(47, 56, '+', '#0f172a', 18) + '<rect x="54" y="36" width="24" height="28" rx="4" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/>' + diagLabel(66, 56, '5', '#1d4ed8', 16) + diagLabel(92, 56, '= 8', '#0f172a', 15) + diagLabel(48, 96, 'ADDENDS', '#1d4ed8', 12)],
    ['factor', 'Factor (Parts Multiplied Together)', 'math', 'multiply divisor integer product',
      '<rect x="16" y="36" width="24" height="28" rx="4" fill="#fef3c7" stroke="#b45309" stroke-width="2"/>' + diagLabel(28, 56, '3', '#b45309', 16) + diagLabel(47, 56, 'x', '#0f172a', 16) + '<rect x="54" y="36" width="24" height="28" rx="4" fill="#fef3c7" stroke="#b45309" stroke-width="2"/>' + diagLabel(66, 56, '4', '#b45309', 16) + diagLabel(93, 56, '=12', '#0f172a', 14) + diagLabel(48, 96, 'FACTORS', '#b45309', 12)],
    ['reciprocal', 'Reciprocal (Flipped Fraction)', 'math', 'multiplicative inverse flip divide',
      '<rect x="18" y="30" width="28" height="40" rx="4" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/>' + diagLabel(32, 46, '2', '#1d4ed8', 14) + '<line x1="22" y1="50" x2="42" y2="50" stroke="#0f172a" stroke-width="2"/>' + diagLabel(32, 65, '3', '#047857', 14) + '<rect x="74" y="30" width="28" height="40" rx="4" fill="#dcfce7" stroke="#047857" stroke-width="2"/>' + diagLabel(88, 46, '3', '#047857', 14) + '<line x1="78" y1="50" x2="98" y2="50" stroke="#0f172a" stroke-width="2"/>' + diagLabel(88, 65, '2', '#1d4ed8', 14) + '<path d="M50 42 L68 42" stroke="#0f172a" stroke-width="2.5"/><polygon points="70,42 63,37 63,47" fill="#0f172a"/><path d="M70 58 L52 58" stroke="#0f172a" stroke-width="2.5"/><polygon points="50,58 57,53 57,63" fill="#0f172a"/>' + diagLabel(60, 98, 'PRODUCT = 1', '#334155', 12)],
    ['integer', 'Integer (Whole Negative, Zero, Positive)', 'math', 'number line whole negative positive',
      '<line x1="14" y1="56" x2="106" y2="56" stroke="#0f172a" stroke-width="2.5"/><polygon points="106,56 99,51 99,61" fill="#0f172a"/><polygon points="14,56 21,51 21,61" fill="#0f172a"/><circle cx="30" cy="56" r="4" fill="#be123c"/><circle cx="45" cy="56" r="4" fill="#be123c"/><circle cx="60" cy="56" r="5" fill="#0f172a"/><circle cx="75" cy="56" r="4" fill="#1d4ed8"/><circle cx="90" cy="56" r="4" fill="#1d4ed8"/>' + diagLabel(30, 80, '-2', '#be123c', 12) + diagLabel(45, 80, '-1', '#be123c', 12) + diagLabel(60, 80, '0', '#0f172a', 12) + diagLabel(75, 80, '+1', '#1d4ed8', 12) + diagLabel(90, 80, '+2', '#1d4ed8', 12)],
    ['capacity', 'Capacity (Liquid Holding Volume)', 'math', 'liter gallon cup beaker measure',
      '<path d="M36 28 L84 28 L78 88 L42 88 Z" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/><path d="M39 54 L81 54 L78 88 L42 88 Z" fill="#38bdf8"/><line x1="68" y1="42" x2="80" y2="42" stroke="#0f172a" stroke-width="2"/><line x1="68" y1="58" x2="79" y2="58" stroke="#0f172a" stroke-width="2"/><line x1="68" y1="74" x2="77" y2="74" stroke="#0f172a" stroke-width="2"/>' + diagLabel(60, 106, '1 LITER', '#0369a1', 12)],
    ['parallelogram', 'Parallelogram (2 Parallel Pairs)', 'math', 'quadrilateral slanted geometry polygon',
      '<polygon points="36,34 96,34 84,82 24,82" fill="#e0f2fe" stroke="#0369a1" stroke-width="2.5"/><polyline points="62,30 68,34 62,38" fill="none" stroke="#be123c" stroke-width="2"/><polyline points="50,78 56,82 50,86" fill="none" stroke="#be123c" stroke-width="2"/>' + diagLabel(60, 104, 'A = b x h', '#0369a1', 13)],
    ['formula', 'Formula (Rule with Variables)', 'math', 'equation rule area perimeter geometry',
      '<rect x="18" y="34" width="84" height="44" rx="8" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2.5"/>' + diagLabel(60, 62, 'A = l x w', '#5b21b6', 17) + diagLabel(60, 98, 'RULE', '#6d28d9', 12)],
    ['outlier', 'Outlier (Distant Data Point)', 'math', 'scatter data extreme statistic',
      '<line x1="20" y1="84" x2="100" y2="84" stroke="#0f172a" stroke-width="2"/><line x1="20" y1="22" x2="20" y2="84" stroke="#0f172a" stroke-width="2"/><circle cx="34" cy="70" r="4.5" fill="#2563eb"/><circle cx="42" cy="64" r="4.5" fill="#2563eb"/><circle cx="48" cy="72" r="4.5" fill="#2563eb"/><circle cx="54" cy="66" r="4.5" fill="#2563eb"/><circle cx="88" cy="30" r="6" fill="#be123c" stroke="#0f172a" stroke-width="1.5"/>' + diagLabel(84, 48, 'OUTLIER', '#be123c', 10)],
    ['scale', 'Scale (Balance Weight & Ratio)', 'math', 'measure mass map proportion balance',
      '<polygon points="60,84 48,96 72,96" fill="#475569"/><line x1="60" y1="30" x2="60" y2="84" stroke="#334155" stroke-width="3"/><line x1="24" y1="38" x2="96" y2="38" stroke="#0f172a" stroke-width="3"/><path d="M18 64 Q30 74 42 64 Z" fill="#94a3b8" stroke="#0f172a" stroke-width="1.5"/><path d="M78 64 Q90 74 102 64 Z" fill="#94a3b8" stroke="#0f172a" stroke-width="1.5"/><line x1="30" y1="38" x2="18" y2="64" stroke="#475569" stroke-width="1.5"/><line x1="30" y1="38" x2="42" y2="64" stroke="#475569" stroke-width="1.5"/><line x1="90" y1="38" x2="78" y2="64" stroke="#475569" stroke-width="1.5"/><line x1="90" y1="38" x2="102" y2="64" stroke="#475569" stroke-width="1.5"/>'],
    ['rate', 'Rate (Compare Different Units)', 'math', 'ratio speed unit per hour',
      '<circle cx="42" cy="48" r="20" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.5"/><polyline points="42,36 42,48 52,54" fill="none" stroke="#be123c" stroke-width="2.5"/><path d="M68 48 L96 48" stroke="#047857" stroke-width="3"/><polygon points="100,48 90,42 90,54" fill="#047857"/>' + diagLabel(60, 94, 'DISTANCE / TIME', '#0f172a', 11)],
    ['profit', 'Profit (Revenue Above Cost)', 'economics', 'earn gain business income money',
      '<rect x="24" y="60" width="22" height="28" fill="#94a3b8"/><rect x="74" y="32" width="22" height="56" fill="#16a34a"/><polyline points="28,54 56,42 86,24" fill="none" stroke="#15803d" stroke-width="3"/>' + diagLabel(35, 102, 'COST', '#475569', 10) + diagLabel(85, 102, 'GAIN', '#15803d', 10)],
    ['base', 'Base (Bottom Side & pH 8-14)', 'math', 'triangle bottom power chemistry alkali',
      '<polygon points="60,26 24,78 96,78" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/><line x1="22" y1="80" x2="98" y2="80" stroke="#be123c" stroke-width="5" stroke-linecap="round"/>' + diagLabel(60, 100, 'BASE', '#be123c', 13)],
    ['speed', 'Speed (How Fast Distance Changes)', 'science', 'fast velocity distance time meter',
      '<path d="M24 72 A36 36 0 1 1 96 72" fill="#ffffff" stroke="#0f172a" stroke-width="3"/><line x1="60" y1="72" x2="82" y2="46" stroke="#be123c" stroke-width="3.5" stroke-linecap="round"/><circle cx="60" cy="72" r="5" fill="#0f172a"/>' + diagLabel(60, 102, 'd / t', '#0369a1', 14)],
    ['velocity', 'Velocity (Speed + Direction)', 'science', 'vector arrow motion direction speed',
      '<rect x="20" y="42" width="28" height="24" rx="4" fill="#2563eb"/><line x1="54" y1="54" x2="96" y2="54" stroke="#be123c" stroke-width="4"/><polygon points="104,54 90,46 90,62" fill="#be123c"/>' + diagLabel(60, 94, 'SPEED + DIR', '#be123c', 11)],
    ['acceleration', 'Acceleration (Speeding Up)', 'science', 'change velocity force motion curve',
      '<line x1="20" y1="84" x2="100" y2="84" stroke="#0f172a" stroke-width="2"/><line x1="20" y1="24" x2="20" y2="84" stroke="#0f172a" stroke-width="2"/><path d="M22 82 Q60 76 92 26" fill="none" stroke="#be123c" stroke-width="3.5"/>' + diagLabel(64, 104, 'FASTER CHANGE', '#be123c', 11)],

    // Wave 5 Physical, Life & Earth Science
    ['motion', 'Motion (Changing Position Over Time)', 'science', 'move distance arrow physics',
      '<circle cx="28" cy="54" r="10" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="3,2"/><circle cx="56" cy="54" r="10" fill="none" stroke="#64748b" stroke-width="2" stroke-dasharray="3,2"/><circle cx="88" cy="54" r="11" fill="#2563eb"/><line x1="38" y1="34" x2="88" y2="34" stroke="#047857" stroke-width="3"/><polygon points="94,34 84,29 84,39" fill="#047857"/>'],
    ['inertia', 'Inertia (Resist Motion Change)', 'science', 'newton first law rest move force',
      '<rect x="34" y="42" width="38" height="32" rx="4" fill="#cbd5e1" stroke="#0f172a" stroke-width="2.5"/><path d="M84 58 L100 58" stroke="#be123c" stroke-width="3"/><polygon points="104,58 96,53 96,63" fill="#be123c"/>' + diagLabel(60, 100, 'STAYS AT REST', '#334155', 11)],
    ['transparent', 'Transparent (Clear Light Passes)', 'science', 'glass window clear see through light',
      '<rect x="52" y="24" width="16" height="68" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/><line x1="18" y1="40" x2="98" y2="40" stroke="#f59e0b" stroke-width="3"/><polygon points="104,40 94,35 94,45" fill="#f59e0b"/><line x1="18" y1="68" x2="98" y2="68" stroke="#f59e0b" stroke-width="3"/><polygon points="104,68 94,63 94,73" fill="#f59e0b"/>'],
    ['translucent', 'Translucent (Some Light Scatters)', 'science', 'frosted blurry wax paper scatter',
      '<rect x="52" y="24" width="16" height="68" fill="#bae6fd" stroke="#0369a1" stroke-width="2"/><line x1="18" y1="54" x2="52" y2="54" stroke="#f59e0b" stroke-width="3"/><line x1="68" y1="54" x2="98" y2="36" stroke="#fbbf24" stroke-width="2"/><line x1="68" y1="54" x2="100" y2="54" stroke="#fbbf24" stroke-width="2"/><line x1="68" y1="54" x2="98" y2="72" stroke="#fbbf24" stroke-width="2"/>'],
    ['opaque', 'Opaque (Blocks Light & Makes Shadow)', 'science', 'solid dark shadow block light',
      '<rect x="52" y="24" width="18" height="68" fill="#334155" stroke="#0f172a" stroke-width="2"/><line x1="18" y1="44" x2="50" y2="44" stroke="#f59e0b" stroke-width="3"/><line x1="18" y1="68" x2="50" y2="68" stroke="#f59e0b" stroke-width="3"/><line x1="44" y1="36" x2="48" y2="76" stroke="#be123c" stroke-width="2.5"/>' + diagLabel(88, 60, 'SHADOW', '#475569', 10)],
    ['convection', 'Convection (Heat Loop Current)', 'science', 'warm rise cool sink fluid heat',
      '<path d="M36 74 Q36 30 60 30 Q84 30 84 68" fill="none" stroke="#be123c" stroke-width="3.5"/><polygon points="84,74 78,64 90,64" fill="#be123c"/><path d="M80 80 Q60 94 40 78" fill="none" stroke="#2563eb" stroke-width="3.5"/><polygon points="34,74 37,84 46,77" fill="#2563eb"/>' + diagLabel(60, 60, 'HEAT LOOP', '#334155', 11)],
    ['radiation', 'Radiation (Heat & Light Waves)', 'science', 'sun infrared wave thermal energy',
      '<circle cx="28" cy="54" r="14" fill="#f59e0b"/><path d="M46 40 Q56 32 66 40 T86 40" fill="none" stroke="#ea580c" stroke-width="2.5"/><path d="M46 56 Q56 48 66 56 T86 56" fill="none" stroke="#ea580c" stroke-width="2.5"/><path d="M46 72 Q56 64 66 72 T86 72" fill="none" stroke="#ea580c" stroke-width="2.5"/>'],
    ['conduction', 'Conduction (Direct Touch Heat Transfer)', 'science', 'metal spoon thermal contact atoms',
      '<rect x="18" y="48" width="84" height="14" rx="4" fill="#94a3b8" stroke="#0f172a" stroke-width="2"/><circle cx="26" cy="55" r="5" fill="#dc2626"/><circle cx="44" cy="55" r="5" fill="#f97316"/><circle cx="62" cy="55" r="5" fill="#fbbf24"/><circle cx="80" cy="55" r="5" fill="#60a5fa"/><polygon points="22,82 28,66 34,82" fill="#f97316"/>'],
    ['crystal', 'Crystal (Ordered Repeating Lattice)', 'science', 'mineral facet solid lattice symmetry',
      '<polygon points="60,20 84,38 78,86 42,86 36,38" fill="#7dd3fc" stroke="#0369a1" stroke-width="2.5"/><polygon points="60,20 60,86 78,86 84,38" fill="#38bdf8" opacity="0.65"/><line x1="36" y1="38" x2="84" y2="38" stroke="#0369a1" stroke-width="2"/>'],
    ['compound', 'Compound (Two Different Atoms Bonded)', 'science', 'molecule H2O elements chemical bond',
      '<line x1="60" y1="42" x2="34" y2="70" stroke="#0f172a" stroke-width="4"/><line x1="60" y1="42" x2="86" y2="70" stroke="#0f172a" stroke-width="4"/><circle cx="60" cy="40" r="16" fill="#dc2626" stroke="#0f172a" stroke-width="2"/><circle cx="34" cy="70" r="12" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/><circle cx="86" cy="70" r="12" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/>' + diagLabel(60, 45, 'O', '#ffffff', 13)],
    ['element', 'Element (One Pure Kind of Atom)', 'science', 'periodic table symbol pure substance',
      '<rect x="30" y="24" width="60" height="66" rx="6" fill="#dcfce7" stroke="#15803d" stroke-width="2.5"/>' + diagLabel(44, 42, '6', '#15803d', 13) + diagLabel(60, 68, 'C', '#0f172a', 26) + diagLabel(60, 84, 'CARBON', '#166534', 10)],
    ['neutron', 'Neutron (Zero Charge Center)', 'science', 'atom nucleus neutral particle proton',
      '<circle cx="52" cy="48" r="12" fill="#94a3b8" stroke="#0f172a" stroke-width="2"/><circle cx="70" cy="56" r="12" fill="#dc2626" stroke="#0f172a" stroke-width="2"/><circle cx="54" cy="68" r="12" fill="#94a3b8" stroke="#0f172a" stroke-width="2"/>' + diagLabel(52, 53, '0', '#0f172a', 14) + diagLabel(70, 61, '+', '#ffffff', 14) + diagLabel(60, 102, 'NEUTRAL = 0', '#334155', 11)],
    ['plasma', 'Plasma (Superheated Charged Gas)', 'science', 'state matter sun lightning ions',
      '<rect x="20" y="24" width="80" height="62" rx="10" fill="#312e81"/><polyline points="42,26 56,50 44,54 66,84" fill="none" stroke="#facc15" stroke-width="3.5"/><circle cx="32" cy="42" r="4" fill="#c084fc"/><circle cx="84" cy="66" r="4" fill="#38bdf8"/>' + diagLabel(60, 104, 'IONIZED GAS', '#6d28d9', 11)],
    ['voltage', 'Voltage (Electric Push in Volts)', 'science', 'circuit potential difference volts battery',
      '<rect x="26" y="42" width="58" height="34" rx="4" fill="#facc15" stroke="#0f172a" stroke-width="2.5"/><rect x="84" y="51" width="8" height="16" rx="2" fill="#475569"/>' + diagLabel(40, 65, '-', '#0f172a', 18) + diagLabel(70, 65, '+', '#be123c', 18) + diagLabel(60, 98, '9V PUSH', '#0f172a', 12)],
    ['electromagnet', 'Electromagnet (Wire Coil Around Iron)', 'science', 'coil iron nail current magnetic',
      '<rect x="26" y="50" width="68" height="12" rx="4" fill="#94a3b8" stroke="#0f172a" stroke-width="2"/><path d="M36 44 Q42 68 48 44 Q54 68 60 44 Q66 68 72 44 Q78 68 84 44" fill="none" stroke="#d97706" stroke-width="3"/>' + diagLabel(24, 38, 'N', '#be123c', 13) + diagLabel(96, 38, 'S', '#1d4ed8', 13)],
    ['bacteria', 'Bacteria (Single Cell Microbe)', 'science', 'microorganism prokaryotic flagella germ',
      '<rect x="30" y="42" width="56" height="28" rx="14" fill="#86efac" stroke="#15803d" stroke-width="2.5"/><path d="M86 56 Q96 46 104 56 T112 52" fill="none" stroke="#15803d" stroke-width="2.5"/><path d="M44 56 Q52 48 60 56 T76 56" fill="none" stroke="#166534" stroke-width="2"/>'],
    ['fungus', 'Fungus (Decomposer Mushroom Cap)', 'science', 'mushroom mold hyphae spores',
      '<path d="M30 60 C30 30 90 30 90 60 Z" fill="#d97706" stroke="#78350f" stroke-width="2.5"/><rect x="52" y="60" width="16" height="30" rx="4" fill="#fef3c7" stroke="#78350f" stroke-width="2"/><circle cx="48" cy="46" r="4" fill="#fef3c7"/><circle cx="70" cy="42" r="5" fill="#fef3c7"/>'],
    ['virus', 'Virus (Spiked Microbe Particle)', 'science', 'infection pathogen host capsid',
      '<circle cx="60" cy="56" r="22" fill="#c084fc" stroke="#581c87" stroke-width="2.5"/><line x1="60" y1="22" x2="60" y2="34" stroke="#581c87" stroke-width="3"/><line x1="60" y1="78" x2="60" y2="90" stroke="#581c87" stroke-width="3"/><line x1="26" y1="56" x2="38" y2="56" stroke="#581c87" stroke-width="3"/><line x1="82" y1="56" x2="94" y2="56" stroke="#581c87" stroke-width="3"/><circle cx="60" cy="20" r="4" fill="#9333ea"/><circle cx="60" cy="92" r="4" fill="#9333ea"/><circle cx="24" cy="56" r="4" fill="#9333ea"/><circle cx="96" cy="56" r="4" fill="#9333ea"/>'],
    ['vaccine', 'Vaccine (Immune Protection Shield)', 'science', 'immunity syringe medicine antibody defense',
      '<path d="M60 22 L90 34 V60 C90 78 60 94 60 94 C60 94 30 78 30 60 V34 Z" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2.5"/><rect x="55" y="42" width="10" height="30" rx="2" fill="#16a34a"/><rect x="45" y="52" width="30" height="10" rx="2" fill="#16a34a"/>'],
    ['algae', 'Algae (Green Aquatic Producers)', 'science', 'pond water seaweed oxygen plantlike',
      '<rect x="18" y="34" width="84" height="58" rx="6" fill="#bae6fd" stroke="#0284c7" stroke-width="2"/><path d="M36 90 Q28 68 38 48" fill="none" stroke="#15803d" stroke-width="5" stroke-linecap="round"/><path d="M60 90 Q68 64 58 44" fill="none" stroke="#16a34a" stroke-width="5" stroke-linecap="round"/><path d="M84 90 Q76 68 86 50" fill="none" stroke="#15803d" stroke-width="5" stroke-linecap="round"/>'],
    ['fern', 'Fern (Curled Fronds & Spores)', 'science', 'nonseed plant spores vascular leaves',
      '<line x1="60" y1="90" x2="60" y2="28" stroke="#15803d" stroke-width="3"/><path d="M60 76 L32 68 M60 62 L30 52 M60 48 L36 38 M60 76 L88 68 M60 62 L90 52 M60 48 L84 38" stroke="#16a34a" stroke-width="4" stroke-linecap="round"/>'],
    ['conifer', 'Conifer (Evergreen Pine Tree & Cone)', 'science', 'pine needles cone seed evergreen',
      '<polygon points="60,20 34,54 86,54" fill="#15803d" stroke="#0f172a" stroke-width="1.5"/><polygon points="60,38 28,74 92,74" fill="#166534" stroke="#0f172a" stroke-width="1.5"/><rect x="54" y="74" width="12" height="18" fill="#78350f"/>'],
    ['deciduous', 'Deciduous (Leaves Change & Drop)', 'science', 'oak maple autumn seasonal tree',
      '<circle cx="48" cy="46" r="18" fill="#f97316"/><circle cx="72" cy="48" r="16" fill="#eab308"/><circle cx="60" cy="34" r="16" fill="#dc2626"/><rect x="55" y="60" width="10" height="32" fill="#78350f"/>'],
    ['spore', 'Spore (Single Dispersing Seedless Cell)', 'science', 'fern moss fungus reproduce wind',
      '<path d="M30 80 Q60 60 90 80" fill="none" stroke="#15803d" stroke-width="4"/><circle cx="44" cy="44" r="5" fill="#d97706"/><circle cx="62" cy="34" r="5" fill="#d97706"/><circle cx="78" cy="48" r="5" fill="#d97706"/><circle cx="54" cy="56" r="4" fill="#d97706"/>'],
    ['seed', 'Seed (Embryo & Food Stored Inside)', 'science', 'plant sprout germination bean kernel',
      '<path d="M36 62 C36 32 82 30 82 56 C82 78 48 86 36 62 Z" fill="#fef3c7" stroke="#92400e" stroke-width="3"/><path d="M46 58 Q56 44 64 54" fill="none" stroke="#16a34a" stroke-width="3.5" stroke-linecap="round"/>'],
    ['stem', 'Stem (Supports Leaves & Carries Water)', 'science', 'plant trunk stalk xylem vascular',
      '<rect x="54" y="34" width="12" height="58" rx="4" fill="#16a34a" stroke="#14532d" stroke-width="2"/><ellipse cx="40" cy="46" rx="14" ry="7" fill="#22c55e"/><ellipse cx="80" cy="60" rx="14" ry="7" fill="#22c55e"/>'],
    ['organ', 'Organ (Heart & Kidneys Work Together)', 'science', 'body system structure function tissues',
      '<path d="M60 82 C60 82 32 62 32 42 C32 30 46 26 60 38 C74 26 88 30 88 42 C88 62 60 82 60 82 Z" fill="#ef4444" stroke="#7f1d1d" stroke-width="2.5"/>' + diagLabel(60, 102, 'TISSUES UNIT', '#7f1d1d', 11)],
    ['tissue', 'Tissue (Layer of Similar Cells)', 'science', 'muscle skin organ cells group',
      '<rect x="26" y="32" width="22" height="22" rx="4" fill="#fecdd3" stroke="#be123c" stroke-width="2"/><rect x="49" y="32" width="22" height="22" rx="4" fill="#fecdd3" stroke="#be123c" stroke-width="2"/><rect x="72" y="32" width="22" height="22" rx="4" fill="#fecdd3" stroke="#be123c" stroke-width="2"/><rect x="26" y="55" width="22" height="22" rx="4" fill="#fecdd3" stroke="#be123c" stroke-width="2"/><rect x="49" y="55" width="22" height="22" rx="4" fill="#fecdd3" stroke="#be123c" stroke-width="2"/><rect x="72" y="55" width="22" height="22" rx="4" fill="#fecdd3" stroke="#be123c" stroke-width="2"/>'],
    ['vacuole', 'Vacuole (Water Storage Organelle)', 'science', 'plant cell organelle storage sac',
      '<rect x="22" y="24" width="76" height="66" rx="12" fill="#dcfce7" stroke="#15803d" stroke-width="2.5"/><path d="M36 42 C36 30 78 32 76 58 C74 78 38 78 36 42 Z" fill="#7dd3fc" stroke="#0284c7" stroke-width="2"/>' + diagLabel(60, 104, 'WATER SAC', '#0369a1', 11)],
    ['cytoplasm', 'Cytoplasm (Jelly Fluid Filling Cell)', 'science', 'cell gel interior cytosol organelle',
      '<ellipse cx="60" cy="56" rx="40" ry="30" fill="#fef08a" stroke="#ca8a04" stroke-width="3"/><circle cx="52" cy="56" r="10" fill="#c084fc"/><circle cx="76" cy="48" r="5" fill="#16a34a"/><circle cx="38" cy="48" r="4" fill="#0284c7"/>' + diagLabel(60, 102, 'CELL FLUID', '#854d0e', 11)],
    ['genetics', 'Genetics (DNA & Trait Inheritance)', 'science', 'dna heredity parent offspring genes',
      '<path d="M40 24 Q80 42 40 60 T40 94" fill="none" stroke="#2563eb" stroke-width="3.5"/><path d="M80 24 Q40 42 80 60 T80 94" fill="none" stroke="#16a34a" stroke-width="3.5"/><line x1="46" y1="36" x2="74" y2="36" stroke="#475569" stroke-width="2"/><line x1="46" y1="58" x2="74" y2="58" stroke="#475569" stroke-width="2"/><line x1="46" y1="80" x2="74" y2="80" stroke="#475569" stroke-width="2"/>'],
    ['chromosome', 'Chromosome (X-Shaped Packed DNA)', 'science', 'nucleus dna genetics chromatid',
      '<line x1="38" y1="26" x2="82" y2="88" stroke="#7c3aed" stroke-width="10" stroke-linecap="round"/><line x1="82" y1="26" x2="38" y2="88" stroke="#7c3aed" stroke-width="10" stroke-linecap="round"/><circle cx="60" cy="57" r="7" fill="#facc15"/>'],
    ['gene', 'Gene (Segment of DNA Coding a Trait)', 'science', 'dna heredity instruction unit',
      '<rect x="20" y="42" width="80" height="24" rx="6" fill="#e2e8f0" stroke="#0f172a" stroke-width="2"/><rect x="44" y="42" width="32" height="24" fill="#2563eb" stroke="#0f172a" stroke-width="2"/>' + diagLabel(60, 92, 'DNA SEGMENT', '#1d4ed8', 11)],
    ['allele', 'Allele (Dominant A & Recessive a)', 'science', 'trait dominant recessive punnett square',
      '<rect x="26" y="28" width="34" height="34" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/>' + diagLabel(43, 52, 'A', '#1d4ed8', 18) + '<rect x="60" y="28" width="34" height="34" fill="#fef3c7" stroke="#b45309" stroke-width="2"/>' + diagLabel(77, 52, 'a', '#b45309', 18) + diagLabel(60, 88, 'GENE VARIANT', '#334155', 11)],
    ['mutation', 'Mutation (Altered Base in DNA)', 'science', 'dna change evolution variance',
      '<rect x="20" y="42" width="24" height="24" fill="#bbf7d0" stroke="#15803d" stroke-width="2"/><rect x="48" y="42" width="24" height="24" fill="#fecaca" stroke="#dc2626" stroke-width="2.5"/><rect x="76" y="42" width="24" height="24" fill="#bbf7d0" stroke="#15803d" stroke-width="2"/>' + diagLabel(60, 60, '*', '#dc2626', 20) + diagLabel(60, 92, 'BASE CHANGE', '#dc2626', 11)],
    ['mitosis', 'Mitosis (1 Cell Splits into 2 Identical)', 'science', 'cell division growth identical clone',
      '<circle cx="28" cy="54" r="14" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2.5"/><path d="M46 54 L64 54" stroke="#0f172a" stroke-width="2.5"/><polygon points="68,54 60,49 60,59" fill="#0f172a"/><circle cx="84" cy="38" r="11" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/><circle cx="84" cy="70" r="11" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/>'],
    ['meiosis', 'Meiosis (Cell Divides into 4 Gametes)', 'science', 'gamete egg sperm half chromosome',
      '<circle cx="26" cy="54" r="13" fill="#ede9fe" stroke="#6d28d9" stroke-width="2.5"/><path d="M42 54 L58 54" stroke="#0f172a" stroke-width="2"/><circle cx="76" cy="34" r="8" fill="#ede9fe" stroke="#6d28d9" stroke-width="2"/><circle cx="96" cy="34" r="8" fill="#ede9fe" stroke="#6d28d9" stroke-width="2"/><circle cx="76" cy="74" r="8" fill="#ede9fe" stroke="#6d28d9" stroke-width="2"/><circle cx="96" cy="74" r="8" fill="#ede9fe" stroke="#6d28d9" stroke-width="2"/>'],
    ['homeostasis', 'Homeostasis (Steady Internal Balance)', 'science', 'temperature regulation equilibrium steady body',
      '<line x1="20" y1="68" x2="100" y2="68" stroke="#15803d" stroke-width="3"/><polygon points="60,68 50,86 70,86" fill="#475569"/><circle cx="34" cy="54" r="9" fill="#0284c7"/><circle cx="86" cy="54" r="9" fill="#0284c7"/>' + diagLabel(60, 34, 'STEADY STATE', '#15803d', 11)],
    ['symbiosis', 'Symbiosis (Two Species Living Close)', 'science', 'mutualism commensalism parasitism host partner',
      '<circle cx="46" cy="54" r="22" fill="#dbeafe" fill-opacity="0.7" stroke="#1d4ed8" stroke-width="2.5"/><circle cx="74" cy="54" r="22" fill="#dcfce7" fill-opacity="0.7" stroke="#15803d" stroke-width="2.5"/>' + diagLabel(60, 96, 'CO-LIVING', '#0f172a', 11)],
    ['evolution', 'Evolution (Gradual Change Over Time)', 'science', 'natural selection adaptation fossil ancestors',
      '<circle cx="28" cy="72" r="9" fill="#94a3b8"/><path d="M38 66 L54 54" stroke="#0f172a" stroke-width="2.5"/><circle cx="60" cy="52" r="10" fill="#38bdf8"/><path d="M70 46 L86 34" stroke="#0f172a" stroke-width="2.5"/><circle cx="92" cy="32" r="11" fill="#16a34a"/>'],

    // Wave 5 Earth, Space & Ecology
    ['extinct', 'Extinct (Species Gone Forever)', 'science', 'dinosaur fossil endangered lost',
      '<circle cx="60" cy="54" r="28" fill="#f1f5f9" stroke="#64748b" stroke-width="2.5"/><line x1="40" y1="34" x2="80" y2="74" stroke="#be123c" stroke-width="4"/><line x1="80" y1="34" x2="40" y2="74" stroke="#be123c" stroke-width="4"/>' + diagLabel(60, 98, 'NONE LEFT', '#be123c', 11)],
    ['fertile', 'Fertile Soil (Rich Growing Layer)', 'science', 'loam topsoil crop farm growth',
      '<rect x="20" y="66" width="80" height="24" rx="4" fill="#78350f"/><path d="M60 66 L60 40" stroke="#15803d" stroke-width="3.5"/><ellipse cx="48" cy="48" rx="12" ry="6" fill="#22c55e"/><ellipse cx="72" cy="42" rx="12" ry="6" fill="#22c55e"/>'],
    ['dormant', 'Dormant (Resting Through Winter)', 'science', 'sleep winter tree inactive volcano',
      '<rect x="54" y="54" width="12" height="36" fill="#78350f"/><path d="M60 56 L36 38 M60 50 L84 36 M60 44 L44 26 M60 44 L76 26" stroke="#78350f" stroke-width="3.5" stroke-linecap="round"/>' + diagLabel(88, 32, 'Zzz', '#2563eb', 14)],
    ['transpiration', 'Transpiration (Vapor From Leaves)', 'science', 'water cycle leaf stomata evaporation',
      '<ellipse cx="60" cy="70" rx="28" ry="12" fill="#22c55e" stroke="#15803d" stroke-width="2"/><path d="M44 54 Q38 42 44 30" fill="none" stroke="#0284c7" stroke-width="2.5"/><path d="M60 52 Q54 40 60 28" fill="none" stroke="#0284c7" stroke-width="2.5"/><path d="M76 54 Q70 42 76 30" fill="none" stroke="#0284c7" stroke-width="2.5"/>'],
    ['dissolve', 'Dissolve (Sugar Spreads in Liquid)', 'science', 'solution solute solvent mix water',
      '<rect x="34" y="28" width="52" height="58" rx="4" fill="#e0f2fe" stroke="#0284c7" stroke-width="2.5"/><circle cx="48" cy="52" r="3.5" fill="#d97706"/><circle cx="64" cy="46" r="3.5" fill="#d97706"/><circle cx="72" cy="64" r="3.5" fill="#d97706"/><circle cx="52" cy="72" r="3.5" fill="#d97706"/>'],
    ['reaction', 'Reaction (Reactants Form New Product)', 'science', 'chemical change bond products',
      '<circle cx="28" cy="54" r="10" fill="#2563eb"/>' + diagLabel(44, 59, '+', '#0f172a', 14) + '<circle cx="58" cy="54" r="10" fill="#f59e0b"/><path d="M70 54 L82 54" stroke="#0f172a" stroke-width="2.5"/><polygon points="84,54 78,49 78,59" fill="#0f172a"/><polygon points="98,42 108,64 88,64" fill="#16a34a"/>'],
    ['crust', 'Crust (Thin Outer Rocky Layer)', 'science', 'earth layers plates rock surface',
      '<circle cx="60" cy="54" r="34" fill="#fed7aa" stroke="#78350f" stroke-width="6"/><circle cx="60" cy="54" r="14" fill="#facc15"/>' + diagLabel(60, 104, 'OUTER CRUST', '#78350f', 11)],
    ['mantle', 'Mantle (Hot Flowing Middle Layer)', 'science', 'earth interior magma convection',
      '<circle cx="60" cy="54" r="34" fill="#ea580c" stroke="#78350f" stroke-width="3"/><circle cx="60" cy="54" r="14" fill="#facc15"/>' + diagLabel(60, 104, 'MANTLE LAYER', '#c2410c', 11)],
    ['core', 'Core (Central Hot Center Sphere)', 'science', 'earth center fruit nucleus sun',
      '<circle cx="60" cy="54" r="34" fill="#e2e8f0" stroke="#64748b" stroke-width="2"/><circle cx="60" cy="54" r="15" fill="#dc2626" stroke="#7f1d1d" stroke-width="2"/>' + diagLabel(60, 104, 'INNER CORE', '#b91c1c', 11)],
    ['meteor', 'Meteor (Shooting Space Rock Streak)', 'science', 'asteroid space atmosphere shooting star',
      '<rect x="16" y="22" width="88" height="68" rx="8" fill="#0f172a"/><line x1="28" y1="34" x2="74" y2="66" stroke="#facc15" stroke-width="4" stroke-linecap="round"/><circle cx="78" cy="68" r="8" fill="#f97316"/>'],
    ['universe', 'Universe (All Galaxies & Space)', 'science', 'galaxy cosmos stars astronomy space',
      '<rect x="16" y="22" width="88" height="68" rx="8" fill="#0f172a"/><ellipse cx="60" cy="56" rx="28" ry="12" fill="none" stroke="#c084fc" stroke-width="3"/><circle cx="60" cy="56" r="6" fill="#facc15"/><circle cx="30" cy="36" r="2.5" fill="#fff"/><circle cx="88" cy="38" r="2.5" fill="#fff"/><circle cx="38" cy="76" r="2.5" fill="#fff"/>'],
    ['ocean', 'Ocean (Deep Blue Sea Waves)', 'science', 'marine saltwater sea currents waves',
      '<rect x="16" y="24" width="88" height="68" rx="6" fill="#0284c7"/><path d="M16 48 Q30 38 44 48 T72 48 T104 48" fill="none" stroke="#ffffff" stroke-width="3"/><path d="M16 68 Q30 58 44 68 T72 68 T104 68" fill="none" stroke="#bae6fd" stroke-width="3"/>'],
    ['estuary', 'Estuary (River Meets Ocean Saltwater)', 'science', 'brackish delta bay tide habitat',
      '<rect x="16" y="26" width="88" height="64" rx="6" fill="#4ade80"/><path d="M18 46 Q46 46 58 58 L90 36 L104 36 L104 90 L88 90 L58 64 Q42 54 18 54 Z" fill="#38bdf8"/>'],
    ['tributary', 'Tributary (Side Streams Join River)', 'science', 'watershed creek river branch stream',
      '<rect x="16" y="24" width="88" height="68" rx="6" fill="#dcfce7"/><path d="M64 24 Q60 56 64 92" fill="none" stroke="#0284c7" stroke-width="7"/><path d="M26 36 Q46 44 60 56" fill="none" stroke="#38bdf8" stroke-width="4"/><path d="M94 52 Q78 58 64 68" fill="none" stroke="#38bdf8" stroke-width="4"/>'],
    ['flood', 'Flood (Rising Water Over Land)', 'science', 'rainstorm overflow river disaster water',
      '<rect x="16" y="54" width="88" height="36" fill="#0284c7"/><polygon points="60,28 38,46 82,46" fill="#b91c1c"/><rect x="44" y="46" width="32" height="16" fill="#fef3c7" stroke="#0f172a" stroke-width="1.5"/>'],
    ['drought', 'Drought (Dry Cracked Ground)', 'science', 'arid dry climate rainless soil',
      '<rect x="16" y="24" width="88" height="66" rx="6" fill="#fde68a"/><circle cx="82" cy="40" r="11" fill="#f59e0b"/><rect x="16" y="64" width="88" height="26" fill="#d97706"/><polyline points="30,66 42,78 36,88" fill="none" stroke="#78350f" stroke-width="2"/><polyline points="68,66 76,80 86,88" fill="none" stroke="#78350f" stroke-width="2"/>'],
    ['humidity', 'Humidity (Water Vapor in the Air)', 'science', 'moisture weather damp hygrometer',
      '<path d="M60 24 C60 24 80 50 80 64 A20 20 0 1 1 40 64 C40 50 60 24 60 24 Z" fill="#38bdf8" stroke="#0369a1" stroke-width="2.5"/>' + diagLabel(60, 68, '%', '#ffffff', 16)],
    ['monsoon', 'Monsoon (Seasonal Heavy Wind Rain)', 'science', 'wind rain climate asia storm',
      '<ellipse cx="60" cy="42" rx="28" ry="14" fill="#64748b"/><path d="M22 46 Q36 38 48 46" fill="none" stroke="#0284c7" stroke-width="2.5"/><line x1="44" y1="60" x2="36" y2="82" stroke="#2563eb" stroke-width="3"/><line x1="60" y1="60" x2="52" y2="82" stroke="#2563eb" stroke-width="3"/><line x1="76" y1="60" x2="68" y2="82" stroke="#2563eb" stroke-width="3"/>'],
    ['geyser', 'Geyser (Hot Underground Steam Jet)', 'science', 'geothermal steam spring yellowstone heat',
      '<rect x="20" y="74" width="80" height="16" fill="#78350f"/><path d="M56 74 L50 30 L70 30 L64 74 Z" fill="#7dd3fc" stroke="#0284c7" stroke-width="2"/><circle cx="48" cy="24" r="8" fill="#e2e8f0"/><circle cx="62" cy="20" r="10" fill="#f1f5f9"/><circle cx="74" cy="26" r="7" fill="#e2e8f0"/>'],
    ['savanna', 'Savanna (Grassland with Scattered Trees)', 'science', 'biome grassland africa acacia ecosystem',
      '<rect x="16" y="24" width="88" height="68" rx="6" fill="#fef3c7"/><rect x="16" y="64" width="88" height="28" fill="#ca8a04"/><line x1="50" y1="68" x2="50" y2="42" stroke="#78350f" stroke-width="4"/><ellipse cx="50" cy="40" rx="22" ry="7" fill="#15803d"/>'],
    ['biome', 'Biome (Major Climate & Life Zone)', 'science', 'desert tundra forest ecosystem region',
      '<rect x="20" y="24" width="38" height="32" fill="#22c55e" stroke="#0f172a" stroke-width="1.5"/><rect x="62" y="24" width="38" height="32" fill="#facc15" stroke="#0f172a" stroke-width="1.5"/><rect x="20" y="58" width="38" height="32" fill="#38bdf8" stroke="#0f172a" stroke-width="1.5"/><rect x="62" y="58" width="38" height="32" fill="#a8a29e" stroke="#0f172a" stroke-width="1.5"/>'],
    ['humus', 'Humus (Rich Organic Soil Layer)', 'science', 'compost soil nutrient decay',
      '<rect x="20" y="34" width="80" height="18" fill="#451a03"/><rect x="20" y="52" width="80" height="18" fill="#92400e"/><rect x="20" y="70" width="80" height="18" fill="#cbd5e1"/>' + diagLabel(60, 47, 'RICH HUMUS', '#fde68a', 10)],
    ['nonrenewable', 'Nonrenewable (Limited Fossil Fuel)', 'science', 'coal oil finite energy resource',
      '<polygon points="34,76 48,42 74,40 88,74" fill="#334155" stroke="#0f172a" stroke-width="2.5"/><path d="M60 22 L60 36" stroke="#be123c" stroke-width="3"/>' + diagLabel(60, 98, 'FINITE SUPPLY', '#be123c', 11)],

    // Wave 5 Social Studies, Civics, History & Economics
    ['colony', 'Colony (Distant Ruled Settlement)', 'social', 'empire settlers charter history',
      '<rect x="20" y="66" width="80" height="22" fill="#86efac"/><polygon points="36,66 48,48 60,66" fill="#d97706" stroke="#78350f" stroke-width="2"/><polygon points="60,66 72,48 84,66" fill="#d97706" stroke="#78350f" stroke-width="2"/><line x1="92" y1="30" x2="92" y2="66" stroke="#0f172a" stroke-width="2.5"/><rect x="92" y="30" width="16" height="10" fill="#be123c"/>'],
    ['immigrant', 'Immigrant (Moving to a New Country)', 'social', 'migration citizen border home travel',
      '<circle cx="30" cy="48" r="14" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="2"/><circle cx="90" cy="48" r="14" fill="#bbf7d0" stroke="#15803d" stroke-width="2"/><path d="M46 48 L72 48" stroke="#be123c" stroke-width="3"/><polygon points="76,48 68,43 68,53" fill="#be123c"/>'],
    ['ancestor', 'Ancestor (Earlier Generations Above)', 'social', 'family tree heritage past history',
      '<circle cx="40" cy="28" r="9" fill="#f59e0b"/><circle cx="80" cy="28" r="9" fill="#f59e0b"/><line x1="40" y1="37" x2="60" y2="56" stroke="#475569" stroke-width="2.5"/><line x1="80" y1="37" x2="60" y2="56" stroke="#475569" stroke-width="2.5"/><circle cx="60" cy="64" r="10" fill="#2563eb"/><line x1="60" y1="74" x2="60" y2="88" stroke="#475569" stroke-width="2.5"/>'],
    ['region', 'Region (Shared Map Area)', 'social', 'geography climate boundary states',
      '<rect x="18" y="24" width="84" height="66" rx="6" fill="#e2e8f0" stroke="#0f172a" stroke-width="2"/><path d="M28 36 Q58 26 78 44 Q86 70 52 78 Q24 68 28 36 Z" fill="#fbbf24" stroke="#b45309" stroke-width="2.5"/>'],
    ['landform', 'Landform (Natural Earth Shapes)', 'social', 'mountain valley plain plateau relief',
      '<polygon points="18,84 42,36 66,84" fill="#64748b"/><path d="M62 84 Q78 60 102 74 L102 84 Z" fill="#22c55e"/><rect x="18" y="84" width="84" height="8" fill="#78350f"/>'],
    ['settlement', 'Settlement (Village Founded Together)', 'social', 'town pioneer colony houses',
      '<rect x="20" y="68" width="80" height="22" fill="#86efac"/><polygon points="34,42 22,54 46,54" fill="#b91c1c"/><rect x="25" y="54" width="18" height="14" fill="#fef3c7"/><polygon points="82,42 70,54 94,54" fill="#b91c1c"/><rect x="73" y="54" width="18" height="14" fill="#fef3c7"/>'],
    ['artifact', 'Artifact (Old Human-Made Object)', 'social', 'pottery history museum archaeology',
      '<path d="M44 30 L76 30 L70 40 C84 52 84 74 72 86 L48 86 C36 74 36 52 50 40 Z" fill="#d97706" stroke="#78350f" stroke-width="2.5"/><polyline points="44,58 54,50 64,58 76,50" fill="none" stroke="#fef3c7" stroke-width="2"/>'],
    ['monument', 'Monument (Memorial Obelisk / Arch)', 'social', 'memorial statue landmark history',
      '<polygon points="60,18 50,36 70,36" fill="#cbd5e1" stroke="#0f172a" stroke-width="2"/><polygon points="50,36 70,36 74,82 46,82" fill="#e2e8f0" stroke="#0f172a" stroke-width="2"/><rect x="34" y="82" width="52" height="10" fill="#475569"/>'],
    ['archaeology', 'Archaeology (Excavation Dig & Layers)', 'social', 'excavate fossils ancient brush soil',
      '<rect x="20" y="34" width="80" height="18" fill="#d6d3d1"/><rect x="20" y="52" width="80" height="18" fill="#a8a29e"/><rect x="20" y="70" width="80" height="18" fill="#78716c"/><circle cx="62" cy="79" r="6" fill="#d97706" stroke="#fef3c7" stroke-width="1.5"/>'],
    ['civilization', 'Civilization (Cities, Writing & Law)', 'social', 'empire culture society ancient cities',
      '<rect x="24" y="52" width="16" height="36" fill="#94a3b8" stroke="#0f172a" stroke-width="1.5"/><rect x="48" y="36" width="24" height="52" fill="#cbd5e1" stroke="#0f172a" stroke-width="2"/><rect x="80" y="48" width="16" height="40" fill="#94a3b8" stroke="#0f172a" stroke-width="1.5"/>'],
    ['market', 'Market (Buyers & Sellers Exchange)', 'economics', 'shop trade goods price commerce',
      '<polygon points="24,44 96,44 90,30 30,30" fill="#dc2626" stroke="#0f172a" stroke-width="2"/><rect x="28" y="44" width="64" height="40" fill="#fef3c7" stroke="#0f172a" stroke-width="2"/><rect x="44" y="56" width="32" height="16" fill="#86efac" stroke="#15803d" stroke-width="1.5"/>'],
    ['currency', 'Currency (Coins & Paper Money)', 'economics', 'money dollar cash coin pay',
      '<rect x="20" y="34" width="60" height="32" rx="4" fill="#dcfce7" stroke="#15803d" stroke-width="2.5"/>' + diagLabel(50, 56, '$', '#15803d', 20) + '<circle cx="84" cy="72" r="14" fill="#facc15" stroke="#b45309" stroke-width="2"/>'],
    ['tax', 'Tax (Public Contribution for Services)', 'economics', 'government road school revenue fee',
      '<rect x="22" y="30" width="34" height="44" rx="4" fill="#dcfce7" stroke="#15803d" stroke-width="2"/>' + diagLabel(39, 58, '$', '#15803d', 20) + '<path d="M60 52 L74 52" stroke="#0f172a" stroke-width="2.5"/><polygon points="78,52 70,47 70,57" fill="#0f172a"/><rect x="80" y="34" width="22" height="36" fill="#e2e8f0" stroke="#0f172a" stroke-width="2"/>'],
    ['tariff', 'Tariff (Tax on Imported Goods)', 'economics', 'trade border duty import custom fee',
      '<rect x="18" y="44" width="28" height="24" fill="#3b82f6"/><line x1="60" y1="24" x2="60" y2="88" stroke="#be123c" stroke-width="3" stroke-dasharray="5,3"/><circle cx="82" cy="56" r="14" fill="#facc15" stroke="#b45309" stroke-width="2"/>' + diagLabel(82, 61, '$', '#78350f', 16)],
    ['inflation', 'Inflation (Prices Rising Higher)', 'economics', 'cost money increase economy price',
      '<rect x="26" y="64" width="16" height="20" fill="#94a3b8"/><rect x="52" y="50" width="16" height="34" fill="#f59e0b"/><rect x="78" y="32" width="16" height="52" fill="#dc2626"/>' + diagLabel(60, 102, 'PRICES UP', '#dc2626', 11)],
    ['protest', 'Protest (Public March & Voices)', 'social', 'civic rights petition speech dissent',
      '<rect x="34" y="22" width="52" height="30" rx="4" fill="#fef3c7" stroke="#0f172a" stroke-width="2.5"/><line x1="60" y1="52" x2="60" y2="88" stroke="#0f172a" stroke-width="4"/><line x1="42" y1="36" x2="78" y2="36" stroke="#be123c" stroke-width="3"/>'],
    ['freedom', 'Freedom (Rights & Open Opportunity)', 'social', 'liberty rights bill of rights dove',
      '<path d="M60 58 C42 40 24 44 22 30 C38 30 50 40 60 48 C70 40 82 30 98 30 C96 44 78 40 60 58 Z" fill="#38bdf8" stroke="#0369a1" stroke-width="2"/><circle cx="60" cy="40" r="6" fill="#0369a1"/>' + diagLabel(60, 96, 'RIGHTS', '#0369a1', 12)],
    ['justice', 'Justice (Fair Balanced Law Scales)', 'social', 'court fair equal law judge',
      '<line x1="60" y1="24" x2="60" y2="86" stroke="#0f172a" stroke-width="3"/><line x1="26" y1="36" x2="94" y2="36" stroke="#0f172a" stroke-width="3"/><path d="M20 62 Q30 72 40 62 Z" fill="#facc15" stroke="#0f172a" stroke-width="1.5"/><path d="M80 62 Q90 72 100 62 Z" fill="#facc15" stroke="#0f172a" stroke-width="1.5"/>'],
    ['trial', 'Trial (Courtroom Hearing & Jury)', 'social', 'court judge verdict law',
      '<rect x="28" y="34" width="38" height="18" rx="4" fill="#92400e" stroke="#451a03" stroke-width="2"/><line x1="62" y1="48" x2="88" y2="74" stroke="#78350f" stroke-width="6" stroke-linecap="round"/><rect x="26" y="76" width="44" height="10" rx="2" fill="#451a03"/>'],
    ['bill', 'Bill (Proposed Law Draft)', 'social', 'legislature congress draft law vote',
      '<rect x="30" y="22" width="60" height="72" rx="4" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/><line x1="40" y1="38" x2="80" y2="38" stroke="#1d4ed8" stroke-width="3"/><line x1="40" y1="52" x2="80" y2="52" stroke="#64748b" stroke-width="2"/><line x1="40" y1="66" x2="72" y2="66" stroke="#64748b" stroke-width="2"/>'],
    ['veto', 'Veto (Executive Rejection of Bill)', 'social', 'president reject bill checks balance',
      '<rect x="26" y="30" width="68" height="44" rx="6" fill="#fee2e2" stroke="#b91c1c" stroke-width="2.5"/>' + diagLabel(60, 58, 'VETO', '#b91c1c', 18) + diagLabel(60, 96, 'REJECTED BILL', '#b91c1c', 10)],
    ['monarchy', 'Monarchy (Crown & Royal Rule)', 'social', 'king queen crown throne kingdom',
      '<polygon points="26,70 26,38 44,54 60,32 76,54 94,38 94,70" fill="#facc15" stroke="#b45309" stroke-width="2.5"/><rect x="26" y="70" width="68" height="12" fill="#d97706" stroke="#b45309" stroke-width="2"/>'],
    ['empire', 'Empire (Large Territory Under One Rule)', 'social', 'rome conquest kingdom provinces territory',
      '<circle cx="60" cy="54" r="32" fill="#fde68a" stroke="#b45309" stroke-width="2.5"/><circle cx="60" cy="54" r="9" fill="#be123c"/><line x1="60" y1="22" x2="60" y2="44" stroke="#b45309" stroke-width="2"/><line x1="28" y1="54" x2="50" y2="54" stroke="#b45309" stroke-width="2"/><line x1="70" y1="54" x2="92" y2="54" stroke="#b45309" stroke-width="2"/>'],
    ['border', 'Border (Line Separating Regions)', 'social', 'boundary frontier country state map',
      '<rect x="18" y="24" width="42" height="66" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="1.5"/><rect x="60" y="24" width="42" height="66" fill="#bbf7d0" stroke="#15803d" stroke-width="1.5"/><line x1="60" y1="24" x2="60" y2="90" stroke="#be123c" stroke-width="4" stroke-dasharray="6,4"/>'],
    ['population', 'Population (Total Group Count)', 'social', 'people census density residents',
      '<circle cx="38" cy="40" r="8" fill="#1d4ed8"/><circle cx="60" cy="40" r="8" fill="#1d4ed8"/><circle cx="82" cy="40" r="8" fill="#1d4ed8"/><circle cx="48" cy="64" r="8" fill="#047857"/><circle cx="72" cy="64" r="8" fill="#047857"/>' + diagLabel(60, 96, 'TOTAL COUNT', '#0f172a', 11)],
    ['census', 'Census (Official People Count)', 'social', 'count population survey government',
      '<rect x="24" y="24" width="72" height="72" rx="6" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/><circle cx="42" cy="44" r="7" fill="#2563eb"/><line x1="56" y1="44" x2="84" y2="44" stroke="#334155" stroke-width="3"/><circle cx="42" cy="68" r="7" fill="#16a34a"/><line x1="56" y1="68" x2="84" y2="68" stroke="#334155" stroke-width="3"/>'],

    // Wave 5 ELA, Grammar & Literature
    ['poem', 'Poem (Rhythmic Stanzas & Verses)', 'ela', 'poetry rhyme stanza verse line',
      '<rect x="24" y="22" width="72" height="72" rx="6" fill="#fffbeb" stroke="#b45309" stroke-width="2"/><line x1="36" y1="36" x2="78" y2="36" stroke="#b45309" stroke-width="3"/><line x1="42" y1="48" x2="74" y2="48" stroke="#d97706" stroke-width="2.5"/><line x1="36" y1="64" x2="80" y2="64" stroke="#b45309" stroke-width="3"/><line x1="42" y1="76" x2="70" y2="76" stroke="#d97706" stroke-width="2.5"/>'],
    ['genre', 'Genre (Story Categories Shelf)', 'ela', 'fiction nonfiction mystery poetry biography',
      '<rect x="22" y="28" width="22" height="54" rx="3" fill="#2563eb"/><rect x="49" y="24" width="22" height="58" rx="3" fill="#16a34a"/><rect x="76" y="32" width="22" height="50" rx="3" fill="#be123c"/><line x1="16" y1="84" x2="104" y2="84" stroke="#0f172a" stroke-width="3"/>'],
    ['legend', 'Legend (Key Box or Hero Tale)', 'ela', 'map key folk myth story',
      '<rect x="22" y="26" width="76" height="64" rx="6" fill="#fef9c3" stroke="#ca8a04" stroke-width="2.5"/><circle cx="38" cy="46" r="6" fill="#2563eb"/><line x1="52" y1="46" x2="84" y2="46" stroke="#0f172a" stroke-width="2.5"/><polygon points="38,62 32,74 44,74" fill="#16a34a"/><line x1="52" y1="68" x2="84" y2="68" stroke="#0f172a" stroke-width="2.5"/>'],
    ['fable', 'Fable (Animal Tale with a Lesson)', 'ela', 'moral story aesop folktale lesson',
      '<rect x="22" y="26" width="76" height="64" rx="6" fill="#ecfeff" stroke="#0891b2" stroke-width="2.5"/>' + diagLabel(60, 52, 'STORY', '#0e7490', 14) + '<line x1="36" y1="64" x2="84" y2="64" stroke="#0e7490" stroke-width="2"/>' + diagLabel(60, 80, 'MORAL LESSON', '#155e75', 10)],
    ['thesis', 'Thesis (Central Claim Supported)', 'ela', 'essay claim argument topic sentence',
      '<rect x="22" y="24" width="76" height="22" rx="4" fill="#1d4ed8"/>' + diagLabel(60, 39, 'CLAIM', '#ffffff', 12) + '<rect x="24" y="60" width="20" height="24" fill="#93c5fd"/><rect x="50" y="60" width="20" height="24" fill="#93c5fd"/><rect x="76" y="60" width="20" height="24" fill="#93c5fd"/>'],
    ['vowel', 'Vowel (A E I O U Open Voice)', 'ela', 'phonics syllable short long letter',
      '<rect x="18" y="34" width="84" height="44" rx="8" fill="#fce7f3" stroke="#be185d" stroke-width="2.5"/>' + diagLabel(60, 62, 'A E I O U', '#9d174d', 16)],
    ['consonant', 'Consonant (Articulated Letter Sounds)', 'ela', 'phonics letter blend digraph sound',
      '<rect x="18" y="34" width="84" height="44" rx="8" fill="#e0f2fe" stroke="#0369a1" stroke-width="2.5"/>' + diagLabel(60, 62, 'B C D F', '#0369a1', 16)],
    ['rhythm', 'Rhythm (Steady Beat Pattern)', 'ela', 'meter poetry beat music pulse',
      '<path d="M18 68 Q28 36 38 68 Q48 52 58 68 Q68 36 78 68 Q88 52 98 68" fill="none" stroke="#be123c" stroke-width="3.5"/>' + diagLabel(60, 94, 'BEAT PATTERN', '#be123c', 11)],
    ['tone', 'Tone (Author Attitude & Voice)', 'ela', 'mood voice feeling sound music',
      '<circle cx="42" cy="52" r="14" fill="#fef3c7" stroke="#d97706" stroke-width="2"/><circle cx="78" cy="52" r="14" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/>' + diagLabel(60, 94, 'VOICE ATTITUDE', '#334155', 11)],
    ['phrase', 'Phrase (Group of Connected Words)', 'ela', 'words expression without verb',
      '<rect x="18" y="38" width="84" height="32" rx="14" fill="#e0e7ff" stroke="#4338ca" stroke-width="2.5"/>' + diagLabel(60, 59, 'in the park', '#312e81', 13)],
    ['clause', 'Clause (Subject Plus Verb)', 'ela', 'sentence independent dependent grammar',
      '<rect x="18" y="36" width="38" height="32" rx="4" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/>' + diagLabel(37, 57, 'SUBJ', '#1d4ed8', 11) + '<rect x="64" y="36" width="38" height="32" rx="4" fill="#dcfce7" stroke="#15803d" stroke-width="2"/>' + diagLabel(83, 57, 'VERB', '#15803d', 11)],
    ['predicate', 'Predicate (Action Part After Subject)', 'ela', 'verb sentence grammar object',
      '<rect x="18" y="38" width="32" height="30" rx="4" fill="#e2e8f0" stroke="#64748b" stroke-width="1.5"/>' + diagLabel(34, 57, 'Dogs', '#475569', 11) + '<rect x="54" y="38" width="48" height="30" rx="4" fill="#dcfce7" stroke="#15803d" stroke-width="2.5"/>' + diagLabel(78, 57, 'run fast', '#15803d', 11)],
    ['noun', 'Noun (Person, Place, or Thing)', 'ela', 'grammar part of speech object',
      '<circle cx="34" cy="48" r="10" fill="#2563eb"/><rect x="52" y="38" width="20" height="20" fill="#16a34a"/><polygon points="90,36 78,58 102,58" fill="#d97706"/>' + diagLabel(60, 90, 'PERSON PLACE THING', '#0f172a', 9)],
    ['verb', 'Verb (Action or State Word)', 'ela', 'action move do grammar predicate',
      '<path d="M22 54 L84 54" stroke="#be123c" stroke-width="5" stroke-linecap="round"/><polygon points="98,54 78,42 78,66" fill="#be123c"/>' + diagLabel(60, 92, 'ACTION WORD', '#be123c', 11)],
    ['adjective', 'Adjective (Describes a Noun)', 'ela', 'modify color size shape grammar',
      '<rect x="18" y="38" width="38" height="28" rx="4" fill="#fef3c7" stroke="#b45309" stroke-width="2"/>' + diagLabel(37, 56, 'BLUE', '#b45309', 11) + '<rect x="64" y="38" width="38" height="28" rx="4" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/>' + diagLabel(83, 56, 'sky', '#1d4ed8', 12)],
    ['adverb', 'Adverb (How, When, Where Action)', 'ela', 'modify verb quickly ly grammar',
      '<rect x="18" y="38" width="34" height="28" rx="4" fill="#dcfce7" stroke="#15803d" stroke-width="2"/>' + diagLabel(35, 56, 'ran', '#15803d', 12) + '<rect x="58" y="38" width="44" height="28" rx="4" fill="#ede9fe" stroke="#6d28d9" stroke-width="2"/>' + diagLabel(80, 56, 'swiftly', '#6d28d9', 11)],
    ['pronoun', 'Pronoun (Stands in for a Noun)', 'ela', 'he she they we it replace',
      '<rect x="20" y="34" width="32" height="28" rx="4" fill="#e2e8f0" stroke="#64748b" stroke-width="2"/>' + diagLabel(36, 52, 'Maya', '#475569', 11) + '<path d="M55 48 L67 48" stroke="#0f172a" stroke-width="2"/><rect x="70" y="34" width="30" height="28" rx="4" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/>' + diagLabel(85, 52, 'she', '#1d4ed8', 13)],
    ['preposition', 'Preposition (Position: On, In, Under)', 'ela', 'location spatial relation grammar',
      '<rect x="34" y="54" width="52" height="10" rx="2" fill="#78350f"/><circle cx="60" cy="40" r="10" fill="#2563eb"/>' + diagLabel(60, 90, 'ON / UNDER', '#0f172a', 11)],
    ['conjunction', 'Conjunction (Bridge Joining Words)', 'ela', 'and but or because connect',
      '<rect x="16" y="42" width="26" height="24" rx="4" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/><rect x="44" y="46" width="32" height="16" rx="8" fill="#facc15" stroke="#b45309" stroke-width="2"/><rect x="78" y="42" width="26" height="24" rx="4" fill="#dcfce7" stroke="#15803d" stroke-width="2"/>' + diagLabel(60, 58, 'AND', '#78350f', 9)],
    ['interjection', 'Interjection (Sudden Feeling Callout)', 'ela', 'emotion oh wow expression speech',
      '<polygon points="60,20 70,38 92,34 80,52 96,68 74,68 72,90 56,74 36,86 42,64 22,58 40,44 30,26 50,36" fill="#fef08a" stroke="#ca8a04" stroke-width="2"/>' + diagLabel(60, 60, 'OH', '#991b1b', 14)],
    ['imagery', 'Imagery (Sensory Picture Details)', 'ela', 'sight sound smell taste touch',
      '<ellipse cx="60" cy="50" rx="34" ry="18" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/><circle cx="60" cy="50" r="10" fill="#0284c7"/><circle cx="60" cy="50" r="4" fill="#0f172a"/>' + diagLabel(60, 92, '5 SENSES SCENE', '#0369a1', 10)],
    ['onomatopoeia', 'Onomatopoeia (Sound Effect Words)', 'ela', 'buzz bang hiss sound word',
      '<polygon points="60,22 72,38 94,36 82,54 96,72 74,72 62,90 50,72 28,74 40,56 26,38 48,40" fill="#fde047" stroke="#b45309" stroke-width="2.5"/>' + diagLabel(60, 62, 'BUZZ', '#be123c', 15)],
    ['symbolism', 'Symbolism (Object Stands for Idea)', 'ela', 'meaning olive branch peace metaphor',
      '<path d="M60 32 C42 32 30 46 30 60 C30 78 60 88 60 88 C60 88 90 78 90 60 C90 46 78 32 60 32 Z" fill="#fef3c7" stroke="#b45309" stroke-width="2.5"/>' + diagLabel(60, 62, '=', '#78350f', 20) + diagLabel(60, 104, 'DEEPER IDEA', '#78350f', 11)],
    ['irony', 'Irony (Opposite of Expected Outcome)', 'ela', 'contrast twist unexpected humor',
      '<rect x="20" y="34" width="32" height="32" rx="4" fill="#dcfce7" stroke="#15803d" stroke-width="2"/><path d="M56 50 L66 50" stroke="#0f172a" stroke-width="2.5"/><rect x="68" y="34" width="32" height="32" rx="4" fill="#fee2e2" stroke="#be123c" stroke-width="2"/>' + diagLabel(36, 54, 'PLAN', '#15803d', 10) + diagLabel(84, 54, 'TWIST', '#be123c', 10)],
    ['protagonist', 'Protagonist (Main Leading Character)', 'ela', 'hero main character story arc',
      '<polygon points="60,24 68,46 92,46 72,60 80,82 60,68 40,82 48,60 28,46 52,46" fill="#facc15" stroke="#b45309" stroke-width="2.5"/>' + diagLabel(60, 102, 'MAIN HERO', '#b45309', 11)],
    ['antagonist', 'Antagonist (Opposing Character/Force)', 'ela', 'rival conflict opposition obstacle',
      '<polygon points="36,34 84,82 74,90 26,42" fill="#be123c"/><polygon points="84,34 36,82 26,74 74,26" fill="#be123c"/>' + diagLabel(60, 104, 'OPPOSING FORCE', '#9f1239', 10)],
    ['foreshadowing', 'Foreshadowing (Early Clue of Future)', 'ela', 'hint future story clue suspense',
      '<circle cx="34" cy="48" r="14" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2.5"/><line x1="44" y1="58" x2="60" y2="74" stroke="#1d4ed8" stroke-width="4"/><path d="M68 54 L96 54" stroke="#0f172a" stroke-width="3"/><polygon points="100,54 90,48 90,60" fill="#0f172a"/>'],
    ['citation', 'Citation (Named Source Credit)', 'ela', 'quote author evidence bibliography reference',
      '<rect x="22" y="26" width="76" height="64" rx="4" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/>' + diagLabel(40, 50, '"..."', '#1d4ed8', 18) + '<line x1="36" y1="68" x2="84" y2="68" stroke="#047857" stroke-width="3"/>' + diagLabel(60, 82, 'SOURCE', '#047857', 10)],
    ['memoir', 'Memoir (True Personal Memory Book)', 'ela', 'autobiography journal life story',
      '<rect x="28" y="24" width="64" height="72" rx="4" fill="#fef3c7" stroke="#92400e" stroke-width="2.5"/><rect x="28" y="24" width="12" height="72" fill="#b45309"/>' + diagLabel(66, 58, 'MY', '#78350f', 14) + diagLabel(66, 74, 'STORY', '#78350f', 11)],
    ['revision', 'Revision (Rewriting & Improving Draft)', 'ela', 'edit improve rewrite writing process',
      '<rect x="22" y="26" width="54" height="68" rx="4" fill="#ffffff" stroke="#0f172a" stroke-width="2"/><line x1="32" y1="44" x2="64" y2="44" stroke="#94a3b8" stroke-width="2"/><line x1="32" y1="58" x2="64" y2="58" stroke="#16a34a" stroke-width="3"/><polygon points="80,26 92,34 74,66 64,60" fill="#facc15" stroke="#b45309" stroke-width="1.5"/>'],
    ['topography', 'Topography (Land Elevation & Contours)', 'social', 'elevation contour hills valley map',
      '<ellipse cx="60" cy="56" rx="40" ry="28" fill="#bbf7d0" stroke="#15803d" stroke-width="2"/><ellipse cx="60" cy="56" rx="28" ry="18" fill="#fde68a" stroke="#b45309" stroke-width="2"/><ellipse cx="60" cy="56" rx="14" ry="8" fill="#fca5a5" stroke="#b91c1c" stroke-width="2"/>'],
    ['entrepreneur', 'Entrepreneur (Starts & Runs Business)', 'economics', 'founder business innovation shop startup',
      '<circle cx="60" cy="36" r="14" fill="#facc15" stroke="#b45309" stroke-width="2"/><rect x="40" y="60" width="40" height="28" rx="4" fill="#2563eb"/>' + diagLabel(60, 78, 'IDEA', '#ffffff', 11)],

    // Wave 6 Tier-2 Academic & Cross-Curricular Diagrams
    ['direction', 'Direction (Compass Path & Arrow)', 'social', 'route guide north path orientation',
      '<circle cx="60" cy="56" r="32" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.5"/><polygon points="60,28 70,56 60,48 50,56" fill="#be123c"/><polygon points="60,84 70,56 60,64 50,56" fill="#94a3b8"/>'],
    ['distance', 'Distance (Span Between Points A & B)', 'math', 'length space span far measurement',
      '<circle cx="24" cy="56" r="8" fill="#1d4ed8"/><circle cx="96" cy="56" r="8" fill="#15803d"/><line x1="34" y1="56" x2="86" y2="56" stroke="#0f172a" stroke-width="3" stroke-dasharray="5,3"/>' + diagLabel(60, 84, 'A TO B', '#334155', 12)],
    ['position', 'Position (Exact Location Marker)', 'math', 'place coordinate location spot pin',
      '<path d="M60 22 C44 22 36 34 36 48 C36 66 60 90 60 90 C60 90 84 66 84 48 C84 34 76 22 60 22 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="2"/><circle cx="60" cy="48" r="9" fill="#ffffff"/>'],
    ['balance', 'Balance (Equilibrium Scale)', 'science', 'steady equal weight stability',
      '<polygon points="60,64 48,88 72,88" fill="#475569"/><line x1="20" y1="56" x2="100" y2="56" stroke="#0f172a" stroke-width="4"/><rect x="22" y="34" width="22" height="18" rx="3" fill="#2563eb"/><rect x="76" y="34" width="22" height="18" rx="3" fill="#2563eb"/>'],
    ['system', 'System (Connected Working Parts)', 'science', 'network cycle organization parts',
      '<circle cx="34" cy="38" r="14" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2.5"/><circle cx="86" cy="38" r="14" fill="#dcfce7" stroke="#15803d" stroke-width="2.5"/><circle cx="60" cy="78" r="14" fill="#fef3c7" stroke="#b45309" stroke-width="2.5"/><line x1="48" y1="38" x2="72" y2="38" stroke="#0f172a" stroke-width="2"/><line x1="40" y1="50" x2="52" y2="66" stroke="#0f172a" stroke-width="2"/><line x1="80" y1="50" x2="68" y2="66" stroke="#0f172a" stroke-width="2"/>'],
    ['process', 'Process (Step-by-Step Sequence)', 'science', 'steps workflow method order',
      '<rect x="16" y="42" width="24" height="28" rx="4" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/><path d="M42 56 L48 56" stroke="#0f172a" stroke-width="2.5"/><rect x="48" y="42" width="24" height="28" rx="4" fill="#dcfce7" stroke="#15803d" stroke-width="2"/><path d="M74 56 L80 56" stroke="#0f172a" stroke-width="2.5"/><rect x="80" y="42" width="24" height="28" rx="4" fill="#fef3c7" stroke="#b45309" stroke-width="2"/>' + diagLabel(28, 60, '1', '#1d4ed8', 13) + diagLabel(60, 60, '2', '#15803d', 13) + diagLabel(92, 60, '3', '#b45309', 13)],
    ['structure', 'Structure (Frame & Support Beams)', 'science', 'build truss skeleton design support',
      '<polygon points="22,84 60,26 98,84" fill="#e2e8f0" stroke="#0f172a" stroke-width="2.5"/><line x1="40" y1="56" x2="80" y2="56" stroke="#1d4ed8" stroke-width="2.5"/><line x1="60" y1="26" x2="60" y2="84" stroke="#1d4ed8" stroke-width="2.5"/>'],
    ['function_math', 'Function Machine (Input to Output Rule)', 'math', 'algebra rule input output table',
      '<rect x="34" y="34" width="52" height="44" rx="6" fill="#e0e7ff" stroke="#4338ca" stroke-width="2.5"/>' + diagLabel(60, 62, 'f(x)', '#312e81', 18) + '<line x1="14" y1="56" x2="34" y2="56" stroke="#15803d" stroke-width="3"/><line x1="86" y1="56" x2="106" y2="56" stroke="#be123c" stroke-width="3"/>'],
    ['input_output', 'Input & Output (Enter and Exit Flow)', 'math', 'function rule productivity transform',
      '<rect x="18" y="40" width="32" height="28" rx="4" fill="#dcfce7" stroke="#15803d" stroke-width="2"/>' + diagLabel(34, 58, 'IN', '#15803d', 13) + '<path d="M52 54 L66 54" stroke="#0f172a" stroke-width="3"/><polygon points="70,54 62,48 62,60" fill="#0f172a"/><rect x="72" y="40" width="32" height="28" rx="4" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/>' + diagLabel(88, 58, 'OUT', '#1d4ed8', 12)],
    ['network', 'Network (Nodes Linked Together)', 'social', 'web internet nodes link connect',
      '<line x1="60" y1="54" x2="28" y2="30" stroke="#475569" stroke-width="2.5"/><line x1="60" y1="54" x2="92" y2="30" stroke="#475569" stroke-width="2.5"/><line x1="60" y1="54" x2="28" y2="82" stroke="#475569" stroke-width="2.5"/><line x1="60" y1="54" x2="92" y2="82" stroke="#475569" stroke-width="2.5"/><circle cx="60" cy="54" r="10" fill="#be123c"/><circle cx="28" cy="30" r="8" fill="#2563eb"/><circle cx="92" cy="30" r="8" fill="#2563eb"/><circle cx="28" cy="82" r="8" fill="#16a34a"/><circle cx="92" cy="82" r="8" fill="#16a34a"/>'],
    ['cycle', 'Cycle (Repeating Circular Loop)', 'science', 'repeat season loop life water carbon',
      '<path d="M60 24 A32 32 0 1 1 28 56" fill="none" stroke="#1d4ed8" stroke-width="4"/><polygon points="28,46 20,60 36,60" fill="#1d4ed8"/><path d="M28 56 A32 32 0 0 1 54 24" fill="none" stroke="#16a34a" stroke-width="4"/>'],
    ['layer', 'Layer (Stacked Horizontal Strata)', 'science', 'tier stratum crust atmosphere sheet',
      '<rect x="20" y="26" width="80" height="16" rx="3" fill="#93c5fd" stroke="#1d4ed8" stroke-width="1.5"/><rect x="20" y="46" width="80" height="16" rx="3" fill="#fde68a" stroke="#b45309" stroke-width="1.5"/><rect x="20" y="66" width="80" height="16" rx="3" fill="#a8a29e" stroke="#44403c" stroke-width="1.5"/>'],
    ['boundary', 'Boundary (Dividing Edge & Limit)', 'social', 'limit edge frame zone border',
      '<rect x="22" y="26" width="76" height="62" rx="6" fill="#f1f5f9" stroke="#be123c" stroke-width="4" stroke-dasharray="8,4"/><circle cx="60" cy="57" r="14" fill="#2563eb"/>'],
    ['resource', 'Resource (Water, Wood & Energy Supply)', 'economics', 'natural supply raw materials',
      '<polygon points="36,78 24,52 48,52" fill="#15803d"/><rect x="33" y="78" width="6" height="12" fill="#78350f"/><path d="M78 30 C78 30 92 50 92 60 A14 14 0 1 1 64 60 C64 50 78 30 78 30 Z" fill="#0284c7"/>'],
    ['shelter', 'Shelter (Protective Roof & Walls)', 'social', 'home house cover refuge',
      '<polygon points="60,24 22,52 98,52" fill="#b91c1c" stroke="#0f172a" stroke-width="2"/><rect x="30" y="52" width="60" height="36" fill="#fef3c7" stroke="#0f172a" stroke-width="2"/><rect x="52" y="64" width="16" height="24" fill="#78350f"/>'],
    ['transport', 'Transport (Moving Goods & People)', 'social', 'truck bus travel cargo move',
      '<rect x="20" y="42" width="52" height="30" rx="4" fill="#2563eb"/><rect x="72" y="50" width="26" height="22" rx="4" fill="#3b82f6"/><circle cx="34" cy="76" r="8" fill="#0f172a"/><circle cx="84" cy="76" r="8" fill="#0f172a"/>'],
    ['signal', 'Signal (Broadcasting Waves & Beacon)', 'science', 'radio pulse cue message alert',
      '<circle cx="60" cy="72" r="8" fill="#be123c"/><path d="M44 58 A22 22 0 0 1 76 58" fill="none" stroke="#1d4ed8" stroke-width="3"/><path d="M32 46 A38 38 0 0 1 88 46" fill="none" stroke="#1d4ed8" stroke-width="3"/>'],
    ['memory', 'Memory (Stored Brain Recall)', 'science', 'recall memorize remember mind store',
      '<path d="M40 72 C26 70 24 46 38 38 C42 26 62 24 72 32 C88 32 94 52 84 66 C80 74 68 76 60 74 Z" fill="#fbcfe8" stroke="#9d174d" stroke-width="2.5"/><circle cx="52" cy="48" r="6" fill="#2563eb"/><circle cx="70" cy="48" r="6" fill="#16a34a"/>'],
    ['attention', 'Attention (Spotlight Focus)', 'ela', 'notice aware conscious focus',
      '<polygon points="60,24 24,84 96,84" fill="#fef08a" stroke="#ca8a04" stroke-width="2"/><circle cx="60" cy="64" r="12" fill="#1d4ed8"/>'],
    ['focus', 'Focus (Crosshair Center Target)', 'ela', 'concentrate aim center target',
      '<circle cx="60" cy="56" r="30" fill="#ffffff" stroke="#0f172a" stroke-width="2"/><circle cx="60" cy="56" r="16" fill="#fee2e2" stroke="#dc2626" stroke-width="2.5"/><circle cx="60" cy="56" r="6" fill="#dc2626"/><line x1="60" y1="18" x2="60" y2="34" stroke="#0f172a" stroke-width="2"/><line x1="60" y1="78" x2="60" y2="94" stroke="#0f172a" stroke-width="2"/>'],
    ['strategy', 'Strategy (Mapped Game Plan Arrows)', 'math', 'plan route solve step tactic',
      '<rect x="20" y="24" width="80" height="66" rx="6" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><circle cx="34" cy="72" r="7" fill="#be123c"/><path d="M42 70 Q56 44 82 38" fill="none" stroke="#1d4ed8" stroke-width="3" stroke-dasharray="4,3"/><polyline points="74,34 86,38 78,48" fill="none" stroke="#1d4ed8" stroke-width="3"/>'],
    ['goal', 'Goal (Flag at Summit Finish)', 'social', 'target aim objective purpose finish',
      '<polygon points="22,88 54,32 82,88" fill="#cbd5e1" stroke="#475569" stroke-width="2"/><line x1="54" y1="22" x2="54" y2="48" stroke="#0f172a" stroke-width="3"/><polygon points="54,22 82,30 54,38" fill="#16a34a"/>'],
    ['progress', 'Progress (Climbing Growth Stairs)', 'math', 'advance improve step growth upward',
      '<rect x="22" y="70" width="18" height="18" fill="#93c5fd"/><rect x="44" y="54" width="18" height="34" fill="#3b82f6"/><rect x="66" y="34" width="18" height="54" fill="#16a34a"/><polyline points="24,62 50,42 84,22" fill="none" stroke="#be123c" stroke-width="3"/>'],
    ['mistake_fix', 'Fix & Correction (X to Checkmark)', 'ela', 'correct edit error feedback improve',
      '<line x1="24" y1="42" x2="44" y2="62" stroke="#dc2626" stroke-width="4"/><line x1="44" y1="42" x2="24" y2="62" stroke="#dc2626" stroke-width="4"/><path d="M52 52 L66 52" stroke="#0f172a" stroke-width="2.5"/><polyline points="74,54 84,64 100,40" fill="none" stroke="#16a34a" stroke-width="4.5" stroke-linecap="round"/>'],
    ['cooperation', 'Cooperation (Joined Puzzle Pieces)', 'social', 'teamwork partner collaborate together',
      '<rect x="22" y="36" width="38" height="38" rx="4" fill="#3b82f6"/><circle cx="62" cy="55" r="10" fill="#3b82f6"/><rect x="60" y="36" width="38" height="38" rx="4" fill="#16a34a" opacity="0.9"/>'],
    ['debate', 'Debate (Two Perspectives Facing)', 'ela', 'argue discuss view discussion',
      '<rect x="18" y="30" width="36" height="26" rx="8" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/>' + diagLabel(36, 47, 'A', '#1d4ed8', 15) + '<rect x="66" y="52" width="36" height="26" rx="8" fill="#fef3c7" stroke="#b45309" stroke-width="2"/>' + diagLabel(84, 69, 'B', '#b45309', 15)],
    ['rule_law', 'Rule & Protocol (Checklist Document)', 'social', 'regulation policy law guideline order',
      '<rect x="26" y="22" width="68" height="72" rx="4" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/><line x1="38" y1="42" x2="82" y2="42" stroke="#1d4ed8" stroke-width="3"/><line x1="38" y1="58" x2="82" y2="58" stroke="#475569" stroke-width="2.5"/><line x1="38" y1="74" x2="72" y2="74" stroke="#475569" stroke-width="2.5"/>'],
    ['fairness', 'Fairness (Equal Portions Shared)', 'social', 'equal justice impartial honest share',
      '<rect x="20" y="42" width="34" height="30" rx="4" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="2"/><rect x="66" y="42" width="34" height="30" rx="4" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="2"/>' + diagLabel(60, 62, '=', '#15803d', 20) + diagLabel(60, 94, 'EQUAL SHARE', '#15803d', 11)],
    ['choice', 'Choice (Forking Decision Path)', 'ela', 'decide option pick branch choose',
      '<line x1="60" y1="86" x2="60" y2="56" stroke="#0f172a" stroke-width="4"/><line x1="60" y1="56" x2="30" y2="30" stroke="#2563eb" stroke-width="4"/><line x1="60" y1="56" x2="90" y2="30" stroke="#16a34a" stroke-width="4"/><circle cx="30" cy="28" r="6" fill="#2563eb"/><circle cx="90" cy="28" r="6" fill="#16a34a"/>'],
    ['consequence', 'Consequence (Action Ripple Result)', 'ela', 'result outcome effect cause impact',
      '<circle cx="60" cy="56" r="8" fill="#be123c"/><circle cx="60" cy="56" r="20" fill="none" stroke="#f59e0b" stroke-width="2.5"/><circle cx="60" cy="56" r="34" fill="none" stroke="#0284c7" stroke-width="2"/>'],
    ['categorize', 'Categorize (Sort Into Labeled Bins)', 'science', 'group sort classify bucket type',
      '<rect x="20" y="30" width="34" height="54" rx="4" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/><rect x="66" y="30" width="34" height="54" rx="4" fill="#dcfce7" stroke="#15803d" stroke-width="2"/><circle cx="37" cy="64" r="6" fill="#1d4ed8"/><polygon points="83,56 75,70 91,70" fill="#15803d"/>'],
    ['classify', 'Classify (Branching Group Tree)', 'science', 'taxonomy category sort kind group',
      '<rect x="44" y="20" width="32" height="18" rx="4" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/><line x1="60" y1="38" x2="34" y2="62" stroke="#0f172a" stroke-width="2"/><line x1="60" y1="38" x2="86" y2="62" stroke="#0f172a" stroke-width="2"/><rect x="18" y="62" width="32" height="18" rx="4" fill="#dcfce7" stroke="#15803d" stroke-width="2"/><rect x="70" y="62" width="32" height="18" rx="4" fill="#fef3c7" stroke="#b45309" stroke-width="2"/>'],
    ['observe', 'Observe (Magnifier Examining Detail)', 'science', 'inspect notice look study detail',
      '<circle cx="52" cy="50" r="22" fill="#e0f2fe" stroke="#0369a1" stroke-width="3.5"/><line x1="68" y1="66" x2="90" y2="88" stroke="#0f172a" stroke-width="6" stroke-linecap="round"/><circle cx="52" cy="50" r="7" fill="#16a34a"/>'],
    ['measure_tool', 'Measure Tool (Marked Meter Stick)', 'math', 'length centimeter ruler metric',
      '<rect x="18" y="42" width="84" height="28" rx="4" fill="#fde047" stroke="#ca8a04" stroke-width="2"/><line x1="34" y1="42" x2="34" y2="56" stroke="#0f172a" stroke-width="2"/><line x1="50" y1="42" x2="50" y2="60" stroke="#0f172a" stroke-width="2"/><line x1="66" y1="42" x2="66" y2="56" stroke="#0f172a" stroke-width="2"/><line x1="82" y1="42" x2="82" y2="60" stroke="#0f172a" stroke-width="2"/>'],
    ['record_data', 'Record Data (Chart Clipboard)', 'science', 'log write track table numbers',
      '<rect x="26" y="22" width="68" height="72" rx="6" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/><rect x="44" y="16" width="32" height="10" rx="3" fill="#475569"/><line x1="36" y1="42" x2="84" y2="42" stroke="#2563eb" stroke-width="3"/><line x1="36" y1="58" x2="84" y2="58" stroke="#16a34a" stroke-width="3"/><line x1="36" y1="74" x2="72" y2="74" stroke="#d97706" stroke-width="3"/>'],
    ['reflect_think', 'Reflect & Analyze (Thought Cloud)', 'ela', 'think analyze consider reason wonder',
      '<ellipse cx="62" cy="48" rx="28" ry="18" fill="#e0f2fe" stroke="#0284c7" stroke-width="2.5"/><circle cx="36" cy="72" r="6" fill="#bae6fd" stroke="#0284c7" stroke-width="1.5"/><circle cx="24" cy="84" r="4" fill="#bae6fd" stroke="#0284c7" stroke-width="1.5"/>'],
    ['question_ask', 'Question & Inquiry (Question Badge)', 'ela', 'ask wonder inquire hypothesis prompt',
      '<circle cx="60" cy="56" r="30" fill="#fef3c7" stroke="#b45309" stroke-width="2.5"/>' + diagLabel(60, 68, '?', '#b45309', 36)],
    ['connect_link', 'Connect (Interlocked Chain Links)', 'ela', 'link relate join association match',
      '<rect x="22" y="42" width="42" height="24" rx="12" fill="none" stroke="#1d4ed8" stroke-width="5"/><rect x="56" y="42" width="42" height="24" rx="12" fill="none" stroke="#15803d" stroke-width="5"/>'],
    ['transform', 'Transform (Square Morphs to Circle)', 'math', 'change convert morph adapt alter',
      '<rect x="18" y="38" width="28" height="28" rx="3" fill="#2563eb"/><path d="M52 52 L66 52" stroke="#0f172a" stroke-width="3"/><polygon points="70,52 62,46 62,58" fill="#0f172a"/><circle cx="88" cy="52" r="15" fill="#16a34a"/>'],
    ['expand', 'Expand (Arrows Growing Outward)', 'science', 'enlarge inflate grow spread increase',
      '<circle cx="60" cy="56" r="12" fill="#38bdf8"/><circle cx="60" cy="56" r="28" fill="none" stroke="#0284c7" stroke-width="2.5" stroke-dasharray="5,3"/><line x1="60" y1="22" x2="60" y2="34" stroke="#be123c" stroke-width="3"/><line x1="60" y1="78" x2="60" y2="90" stroke="#be123c" stroke-width="3"/>'],
    ['shrink', 'Shrink (Arrows Moving Inward)', 'math', 'contract decrease reduce smaller',
      '<rect x="26" y="26" width="68" height="60" rx="6" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="4,3"/><rect x="44" y="42" width="32" height="28" rx="4" fill="#2563eb"/>' + diagLabel(60, 102, 'SMALLER', '#475569', 11)],
    ['combine', 'Combine (Pieces Joining Together)', 'math', 'merge mix unite add synthesize',
      '<circle cx="34" cy="40" r="12" fill="#3b82f6"/><circle cx="34" cy="72" r="12" fill="#f59e0b"/><path d="M52 56 L68 56" stroke="#0f172a" stroke-width="3"/><rect x="74" y="38" width="28" height="36" rx="6" fill="#16a34a"/>'],
    ['separate', 'Separate (Divided Left & Right Groups)', 'science', 'split isolate divide sort apart',
      '<circle cx="28" cy="44" r="9" fill="#2563eb"/><circle cx="28" cy="68" r="9" fill="#2563eb"/><line x1="60" y1="26" x2="60" y2="88" stroke="#be123c" stroke-width="3" stroke-dasharray="5,3"/><circle cx="92" cy="44" r="9" fill="#d97706"/><circle cx="92" cy="68" r="9" fill="#d97706"/>'],
    ['protect', 'Protect (Guard Shield & Core)', 'social', 'defend shield safety guard cover',
      '<path d="M60 22 L92 34 V58 C92 78 60 94 60 94 C60 94 28 78 28 58 V34 Z" fill="#dbeafe" stroke="#1d4ed8" stroke-width="3"/><circle cx="60" cy="56" r="11" fill="#16a34a"/>'],
    ['repair', 'Repair (Wrench Fixing Gear)', 'science', 'fix mend maintain restore tool',
      '<circle cx="46" cy="56" r="18" fill="#cbd5e1" stroke="#334155" stroke-width="2.5"/><circle cx="46" cy="56" r="7" fill="#f8fafc"/><line x1="58" y1="44" x2="90" y2="76" stroke="#b45309" stroke-width="7" stroke-linecap="round"/>'],
    ['discover', 'Discover (Telescope & Starlight)', 'science', 'explore find research reveal',
      '<line x1="34" y1="74" x2="78" y2="42" stroke="#1d4ed8" stroke-width="8" stroke-linecap="round"/><line x1="56" y1="58" x2="56" y2="88" stroke="#475569" stroke-width="3"/><polygon points="88,24 91,32 99,32 93,37 95,45 88,40 81,45 83,37 77,32 85,32" fill="#facc15"/>'],
    ['invent', 'Invent (Bright Idea Gear & Bulb)', 'science', 'create design innovate build new',
      '<circle cx="60" cy="46" r="18" fill="#fef08a" stroke="#ca8a04" stroke-width="2.5"/><rect x="52" y="64" width="16" height="12" rx="2" fill="#64748b"/>' + diagLabel(60, 94, 'NEW DESIGN', '#b45309', 11)],
    ['communicate', 'Communicate (Two-Way Speech Exchange)', 'ela', 'talk message express share converse',
      '<rect x="18" y="28" width="46" height="28" rx="8" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/><rect x="56" y="54" width="46" height="28" rx="8" fill="#dcfce7" stroke="#15803d" stroke-width="2"/>'],
    ['celebrate', 'Celebrate (Gold Ribbon Award)', 'social', 'festival honor achievement award',
      '<circle cx="60" cy="46" r="20" fill="#facc15" stroke="#b45309" stroke-width="2.5"/><polygon points="48,64 42,92 54,84 60,92" fill="#dc2626"/><polygon points="72,64 60,92 66,84 78,92" fill="#dc2626"/>'],
    ['persevere', 'Persevere (Climbing Effort Arrows)', 'social', 'persist keep trying grit determination',
      '<line x1="22" y1="84" x2="94" y2="28" stroke="#0f172a" stroke-width="3"/><polygon points="98,24 84,26 94,38" fill="#16a34a"/><circle cx="48" cy="64" r="7" fill="#2563eb"/>'],
    ['ratio_table', 'Ratio Table (Paired Proportional Columns)', 'math', 'proportion rate scaling columns',
      '<rect x="22" y="26" width="76" height="62" rx="4" fill="#ffffff" stroke="#0f172a" stroke-width="2"/><line x1="60" y1="26" x2="60" y2="88" stroke="#0f172a" stroke-width="2"/><line x1="22" y1="46" x2="98" y2="46" stroke="#0f172a" stroke-width="2"/>' + diagLabel(41, 41, '2', '#1d4ed8', 13) + diagLabel(79, 41, '3', '#15803d', 13) + diagLabel(41, 66, '4', '#1d4ed8', 13) + diagLabel(79, 66, '6', '#15803d', 13)],
    ['coordinate_grid', 'Coordinate Grid (X & Y Graph Lines)', 'math', 'ordered pair axis quadrants plot',
      '<line x1="24" y1="24" x2="24" y2="88" stroke="#cbd5e1" stroke-width="1"/><line x1="42" y1="24" x2="42" y2="88" stroke="#cbd5e1" stroke-width="1"/><line x1="60" y1="24" x2="60" y2="88" stroke="#0f172a" stroke-width="2.5"/><line x1="78" y1="24" x2="78" y2="88" stroke="#cbd5e1" stroke-width="1"/><line x1="24" y1="56" x2="96" y2="56" stroke="#0f172a" stroke-width="2.5"/><circle cx="78" cy="40" r="5" fill="#be123c"/>'],
    ['number_pattern', 'Number Pattern (2, 4, 6, 8 Sequence)', 'math', 'arithmetic rule skip series sequence',
      '<circle cx="24" cy="54" r="11" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/><circle cx="48" cy="54" r="11" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/><circle cx="72" cy="54" r="11" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/><circle cx="96" cy="54" r="11" fill="#dcfce7" stroke="#15803d" stroke-width="2"/>' + diagLabel(24, 59, '2', '#1d4ed8', 12) + diagLabel(48, 59, '4', '#1d4ed8', 12) + diagLabel(72, 59, '6', '#1d4ed8', 12) + diagLabel(96, 59, '8', '#15803d', 12)],
    ['concept', 'Concept (Core Idea Bubble & Links)', 'ela', 'idea mental general theory thought',
      '<circle cx="60" cy="54" r="24" fill="#fef08a" stroke="#ca8a04" stroke-width="2.5"/>' + diagLabel(60, 59, 'IDEA', '#78350f', 13)],
    ['method', 'Method (Ordered Toolbox Procedure)', 'science', 'procedure way step technique process',
      '<rect x="24" y="34" width="72" height="50" rx="6" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2.5"/><line x1="36" y1="50" x2="84" y2="50" stroke="#0f172a" stroke-width="3"/><line x1="36" y1="64" x2="72" y2="64" stroke="#475569" stroke-width="3"/>'],
    ['problem', 'Problem (Challenge Seeking Answer)', 'math', 'question dilemma puzzle solve issue',
      '<rect x="22" y="28" width="76" height="58" rx="8" fill="#fee2e2" stroke="#b91c1c" stroke-width="2.5"/>' + diagLabel(60, 64, '? =', '#b91c1c', 22)],
    ['solution_math', 'Solution (Checked Correct Result)', 'math', 'answer solve resolved conclusion',
      '<rect x="22" y="28" width="76" height="58" rx="8" fill="#dcfce7" stroke="#15803d" stroke-width="2.5"/><polyline points="42,58 54,70 78,42" fill="none" stroke="#15803d" stroke-width="5" stroke-linecap="round"/>'],
    ['value', 'Value (Measured Coin & Quantity)', 'math', 'worth price number amount numeral',
      '<circle cx="60" cy="54" r="28" fill="#fde047" stroke="#b45309" stroke-width="3"/>' + diagLabel(60, 62, '10', '#78350f', 22)],
    ['truth', 'Truth (Verified Fact Check Badge)', 'ela', 'fact real definite accurate verify',
      '<circle cx="60" cy="54" r="28" fill="#dcfce7" stroke="#15803d" stroke-width="3"/><polyline points="46,56 56,66 76,42" fill="none" stroke="#15803d" stroke-width="5" stroke-linecap="round"/>'],
    ['change', 'Change (Before to After Delta)', 'science', 'delta transform shift vary alter',
      '<polygon points="60,26 92,82 28,82" fill="#e0f2fe" stroke="#0284c7" stroke-width="3"/>' + diagLabel(60, 74, 'SHIFT', '#0369a1', 11)],

    // Wave 7 Tier-1, Tier-2 & Curriculum Enrichment Diagrams (+50 -> 566 total)
    ['paraphrase', 'Paraphrase (Same Meaning, Own Words)', 'ela', 'restate rewrite reword summary',
      '<rect x="16" y="30" width="38" height="36" rx="4" fill="#e0f2fe" stroke="#0369a1" stroke-width="2"/>' + diagLabel(35, 52, 'TEXT', '#0369a1', 10) + '<path d="M56 48 L66 48" stroke="#0f172a" stroke-width="2.5"/><rect x="68" y="30" width="38" height="36" rx="4" fill="#fef3c7" stroke="#b45309" stroke-width="2"/>' + diagLabel(87, 52, 'OWN', '#b45309', 10)],
    ['perspective', 'Perspective (Point of View Lens)', 'ela', 'viewpoint outlook angle opinion stand',
      '<circle cx="42" cy="54" r="16" fill="#e0f2fe" stroke="#0284c7" stroke-width="2.5"/><line x1="58" y1="46" x2="96" y2="30" stroke="#1d4ed8" stroke-width="2.5"/><line x1="58" y1="62" x2="96" y2="78" stroke="#1d4ed8" stroke-width="2.5"/><circle cx="42" cy="54" r="6" fill="#0f172a"/>'],
    ['context_clue', 'Context Clue (Surrounding Text Hints)', 'ela', 'meaning surrounding hint unknown word',
      '<rect x="14" y="42" width="24" height="24" rx="4" fill="#dcfce7" stroke="#15803d" stroke-width="2"/><rect x="42" y="38" width="36" height="32" rx="4" fill="#fef08a" stroke="#b45309" stroke-width="2.5"/><rect x="82" y="42" width="24" height="24" rx="4" fill="#dcfce7" stroke="#15803d" stroke-width="2"/>' + diagLabel(60, 59, '?', '#b45309', 16)],
    ['alliteration', 'Alliteration (Repeated Starting Sound)', 'ela', 'poetry sound repetition tongue twister',
      '<rect x="16" y="36" width="88" height="36" rx="6" fill="#fef3c7" stroke="#b45309" stroke-width="2"/>' + diagLabel(60, 59, 'Six Silly Seals', '#92400e', 11)],
    ['chronology', 'Chronology (Ordered First Next Last)', 'ela', 'sequence time order timeline events',
      '<rect x="14" y="42" width="26" height="24" rx="4" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/>' + diagLabel(27, 58, '1ST', '#1d4ed8', 10) + '<rect x="47" y="42" width="26" height="24" rx="4" fill="#dcfce7" stroke="#15803d" stroke-width="2"/>' + diagLabel(60, 58, '2ND', '#15803d', 10) + '<rect x="80" y="42" width="26" height="24" rx="4" fill="#fef3c7" stroke="#b45309" stroke-width="2"/>' + diagLabel(93, 58, '3RD', '#b45309', 10)],
    ['prime_factor', 'Factor Tree (Breaking Into Primes)', 'math', 'composite divisor product split',
      '<circle cx="60" cy="28" r="12" fill="#e2e8f0" stroke="#0f172a" stroke-width="2"/>' + diagLabel(60, 33, '12', '#0f172a', 12) + '<line x1="54" y1="39" x2="40" y2="60" stroke="#0f172a" stroke-width="2"/><line x1="66" y1="39" x2="80" y2="60" stroke="#0f172a" stroke-width="2"/><circle cx="40" cy="70" r="11" fill="#dcfce7" stroke="#15803d" stroke-width="2"/>' + diagLabel(40, 75, '3', '#15803d', 12) + '<circle cx="80" cy="70" r="11" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/>' + diagLabel(80, 75, '4', '#1d4ed8', 12)],
    ['punnett_square', 'Punnett Square (Trait Inheritance Grid)', 'science', 'genetics heredity dominant recessive trait',
      '<rect x="28" y="28" width="64" height="60" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/><line x1="60" y1="28" x2="60" y2="88" stroke="#0f172a" stroke-width="2"/><line x1="28" y1="58" x2="92" y2="58" stroke="#0f172a" stroke-width="2"/>' + diagLabel(44, 48, 'AA', '#1d4ed8', 13) + diagLabel(76, 48, 'Aa', '#15803d', 13) + diagLabel(44, 78, 'Aa', '#15803d', 13) + diagLabel(76, 78, 'aa', '#be123c', 13)],
    ['timeline_history', 'Timeline (Dated Historical Milestones)', 'social', 'history century era past dates',
      '<line x1="18" y1="56" x2="102" y2="56" stroke="#0f172a" stroke-width="3"/><circle cx="30" cy="56" r="6" fill="#2563eb"/><circle cx="60" cy="56" r="6" fill="#16a34a"/><circle cx="90" cy="56" r="6" fill="#dc2626"/>' + diagLabel(30, 80, '1800', '#334155', 10) + diagLabel(60, 80, '1900', '#334155', 10) + diagLabel(90, 80, '2000', '#334155', 10)],
    ['equal_sign', 'Equals Sign (Same Value On Both Sides)', 'math', 'alike identical balanced match uniform',
      '<rect x="26" y="38" width="68" height="12" rx="4" fill="#1d4ed8"/><rect x="26" y="62" width="68" height="12" rx="4" fill="#1d4ed8"/>'],
    ['choice_option', 'Choice & Option (Pick Between A, B, C)', 'ela', 'select prefer decide alternative option',
      '<rect x="18" y="32" width="24" height="28" rx="4" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/><rect x="48" y="32" width="24" height="28" rx="4" fill="#dcfce7" stroke="#15803d" stroke-width="2.5"/><rect x="78" y="32" width="24" height="28" rx="4" fill="#f1f5f9" stroke="#64748b" stroke-width="2"/>' + diagLabel(30, 51, 'A', '#1d4ed8', 13) + diagLabel(60, 51, 'B', '#15803d', 13) + diagLabel(90, 51, 'C', '#64748b', 13)],
    ['schedule_plan', 'Schedule & Routine (Calendar Grid Blocks)', 'social', 'plan agenda routine time slot table',
      '<rect x="22" y="26" width="76" height="62" rx="6" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/><rect x="22" y="26" width="76" height="16" fill="#2563eb"/><line x1="48" y1="42" x2="48" y2="88" stroke="#cbd5e1" stroke-width="2"/><line x1="72" y1="42" x2="72" y2="88" stroke="#cbd5e1" stroke-width="2"/><line x1="22" y1="64" x2="98" y2="64" stroke="#cbd5e1" stroke-width="2"/>'],
    ['natural_disaster', 'Volcanic Eruption (Pressure & Ash Plume)', 'science', 'erupt volcano lava blast explosion hazard',
      '<polygon points="22,86 48,46 72,46 98,86" fill="#78716c" stroke="#292524" stroke-width="2"/><polygon points="48,46 60,24 72,46" fill="#ef4444"/><ellipse cx="60" cy="24" rx="22" ry="10" fill="#cbd5e1"/>'],
    ['marine_ocean', 'Marine Zone (Deep Sea & Horizon Waves)', 'science', 'ocean sea coastal cove coral underwater',
      '<rect x="18" y="48" width="84" height="38" rx="4" fill="#0284c7"/><path d="M18 48 Q32 38 46 48 T74 48 T102 48" fill="none" stroke="#bae6fd" stroke-width="3"/><circle cx="76" cy="30" r="10" fill="#fde047"/>'],
    ['synthetic_material', 'Synthetic Material (Lab Flask & Fiber)', 'science', 'artificial man-made chemical polymer plastic',
      '<polygon points="42,32 58,24 74,32 74,52 58,60 42,52" fill="#e0e7ff" stroke="#4338ca" stroke-width="2.5"/><circle cx="60" cy="74" r="12" fill="#fca5a5" stroke="#be123c" stroke-width="2"/>' + diagLabel(58, 46, 'SYN', '#312e81', 10)],
    ['tolerance_respect', 'Tolerance & Respect (Welcoming Circle)', 'social', 'accept kindness fairness patience open',
      '<circle cx="44" cy="54" r="18" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/><circle cx="76" cy="54" r="18" fill="#dcfce7" stroke="#15803d" stroke-width="2"/><rect x="44" y="46" width="32" height="16" rx="8" fill="#fde047"/>'],
    ['terminology_terms', 'Terminology (Subject Glossary & Labels)', 'ela', 'vocabulary jargon glossary words specialty',
      '<rect x="20" y="24" width="80" height="68" rx="6" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/><rect x="28" y="34" width="26" height="12" rx="3" fill="#dbeafe"/><line x1="60" y1="40" x2="90" y2="40" stroke="#475569" stroke-width="3"/><rect x="28" y="54" width="26" height="12" rx="3" fill="#dcfce7"/><line x1="60" y1="60" x2="90" y2="60" stroke="#475569" stroke-width="3"/>'],
    ['wilderness_nature', 'Wilderness (Untamed Mountains & Woods)', 'science', 'forest mountains untouched wild outdoors',
      '<polygon points="18,86 48,36 78,86" fill="#94a3b8" stroke="#475569" stroke-width="2"/><polygon points="56,86 80,44 104,86" fill="#64748b" stroke="#334155" stroke-width="2"/><polygon points="36,86 24,66 48,66" fill="#15803d"/>'],
    ['creek_stream', 'Creek & Brook (Winding Freshwater Stream)', 'science', 'stream brook river winding bend cove',
      '<rect x="16" y="24" width="88" height="66" rx="8" fill="#bbf7d0"/><path d="M24 28 Q70 48 40 66 T88 86" fill="none" stroke="#0284c7" stroke-width="12" stroke-linecap="round"/>'],
    ['waterfall_cascade', 'Waterfall (Water Dropping Over Cliff)', 'science', 'cascade river cliff drop plunge water',
      '<rect x="18" y="36" width="36" height="52" fill="#78716c"/><path d="M20 36 H54 C66 36 68 50 68 86" fill="none" stroke="#0284c7" stroke-width="14"/><ellipse cx="72" cy="84" rx="22" ry="6" fill="#7dd3fc"/>'],
    ['shield_guard', 'Shield & Guard (Protective Armor Emblem)', 'social', 'protect armor defense safety shelter',
      '<path d="M60 22 L92 34 V58 C92 78 60 92 60 92 C60 92 28 78 28 58 V34 Z" fill="#fef08a" stroke="#b45309" stroke-width="3"/><line x1="60" y1="26" x2="60" y2="88" stroke="#1d4ed8" stroke-width="4"/><line x1="34" y1="54" x2="86" y2="54" stroke="#1d4ed8" stroke-width="4"/>'],
    ['uniform_outfit', 'Uniform (Matching Team Outfit Badge)', 'social', 'clothing badge suit matching dress',
      '<polygon points="38,28 82,28 96,46 84,56 76,48 76,88 44,88 44,48 36,56 24,46" fill="#2563eb" stroke="#1e3a8a" stroke-width="2"/><circle cx="68" cy="48" r="5" fill="#facc15"/>'],
    ['festival_ceremony', 'Ceremony & Feast (Banner & Gathering)', 'social', 'celebration parade banquet event feast',
      '<polygon points="20,24 38,40 52,24" fill="#ef4444"/><polygon points="52,24 68,40 84,24" fill="#3b82f6"/><polygon points="84,24 98,40 106,24" fill="#16a34a"/><rect x="26" y="64" width="68" height="12" rx="2" fill="#92400e"/><line x1="36" y1="76" x2="36" y2="90" stroke="#78350f" stroke-width="4"/><line x1="84" y1="76" x2="84" y2="90" stroke="#78350f" stroke-width="4"/>'],
    ['theater_stage', 'Theater Stage (Curtains & Spotlight)', 'ela', 'drama play act scene performance cinema',
      '<rect x="20" y="26" width="80" height="60" rx="4" fill="#fef3c7" stroke="#0f172a" stroke-width="2"/><path d="M20 26 H42 C38 52 28 66 20 86 Z" fill="#be123c"/><path d="M100 26 H78 C82 52 92 66 100 86 Z" fill="#be123c"/>'],
    ['commander_leader', 'Leadership (Commander Banner at Front)', 'social', 'leader captain officer chief direct',
      '<polygon points="60,22 72,44 60,44" fill="#facc15"/><circle cx="48" cy="42" r="10" fill="#1d4ed8"/><rect x="34" y="54" width="28" height="30" rx="6" fill="#2563eb"/><line x1="76" y1="24" x2="76" y2="86" stroke="#0f172a" stroke-width="3"/><polygon points="76,24 102,32 76,40" fill="#dc2626"/>'],
    ['council_meeting', 'Council (Group Around Table)', 'social', 'committee board assembly discuss agreement',
      '<ellipse cx="60" cy="56" rx="28" ry="18" fill="#d97706" stroke="#78350f" stroke-width="2"/><circle cx="32" cy="40" r="7" fill="#2563eb"/><circle cx="88" cy="40" r="7" fill="#16a34a"/><circle cx="32" cy="72" r="7" fill="#dc2626"/><circle cx="88" cy="72" r="7" fill="#7c3aed"/>'],
    ['apprentice_learner', 'Apprentice (Mentor Guiding Student)', 'social', 'trainee intern novice learn skill practice',
      '<circle cx="42" cy="40" r="11" fill="#2563eb"/><circle cx="78" cy="48" r="9" fill="#16a34a"/><rect x="28" y="54" width="28" height="30" rx="6" fill="#3b82f6"/><rect x="66" y="60" width="24" height="24" rx="5" fill="#22c55e"/>'],
    ['disguise_mask', 'Disguise (Theatrical Costume Mask)', 'ela', 'mask pretend hide costume secret',
      '<path d="M24 44 C36 32 52 38 60 44 C68 38 84 32 96 44 C96 66 78 72 60 64 C42 72 24 66 24 44 Z" fill="#6366f1" stroke="#312e81" stroke-width="2"/><ellipse cx="44" cy="50" rx="8" ry="5" fill="#ffffff"/><ellipse cx="76" cy="50" rx="8" ry="5" fill="#ffffff"/>'],
    ['cluster_group', 'Cluster (Tightly Grouped Bunch)', 'math', 'bunch swarm clump collection group',
      '<circle cx="52" cy="46" r="11" fill="#3b82f6"/><circle cx="68" cy="46" r="11" fill="#2563eb"/><circle cx="44" cy="62" r="11" fill="#60a5fa"/><circle cx="60" cy="64" r="11" fill="#1d4ed8"/><circle cx="74" cy="62" r="11" fill="#3b82f6"/>'],
    ['billion_number', 'Large Place Value (Billion 1,000,000,000)', 'math', 'million billion magnitude powers ten',
      '<rect x="14" y="36" width="92" height="40" rx="6" fill="#ecfdf5" stroke="#047857" stroke-width="2.5"/>' + diagLabel(60, 61, '1,000,000,000', '#065f46', 11)],
    ['grain_barley', 'Barley & Grain (Ripening Wheat Stalks)', 'science', 'crop harvest agriculture cereal stalk',
      '<line x1="60" y1="88" x2="60" y2="28" stroke="#ca8a04" stroke-width="3"/><ellipse cx="52" cy="42" rx="6" ry="10" fill="#fde047" stroke="#ca8a04" stroke-width="1.5" transform="rotate(-30 52 42)"/><ellipse cx="68" cy="42" rx="6" ry="10" fill="#fde047" stroke="#ca8a04" stroke-width="1.5" transform="rotate(30 68 42)"/><ellipse cx="52" cy="58" rx="6" ry="10" fill="#fde047" stroke="#ca8a04" stroke-width="1.5" transform="rotate(-30 52 58)"/><ellipse cx="68" cy="58" rx="6" ry="10" fill="#fde047" stroke="#ca8a04" stroke-width="1.5" transform="rotate(30 68 58)"/>'],
    ['atlas_map', 'Atlas (Bound Book of World Maps)', 'social', 'geography globe book continent',
      '<rect x="24" y="24" width="72" height="68" rx="4" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2.5"/><rect x="24" y="24" width="12" height="68" fill="#1d4ed8"/><circle cx="66" cy="58" r="18" fill="#86efac" stroke="#15803d" stroke-width="2"/>'],
    ['emotion_joy', 'Joy & Cheerful (Smiling Sun Face)', 'social', 'glad happy cheerful pleased merry joy',
      '<circle cx="60" cy="56" r="32" fill="#fde047" stroke="#b45309" stroke-width="2.5"/><circle cx="48" cy="48" r="4" fill="#0f172a"/><circle cx="72" cy="48" r="4" fill="#0f172a"/><path d="M44 62 Q60 76 76 62" fill="none" stroke="#0f172a" stroke-width="3.5" stroke-linecap="round"/>'],
    ['emotion_sorrow', 'Sorrow & Tears (Drooping Cloud Face)', 'social', 'sad unhappy gloom mourn weep sobbing',
      '<circle cx="60" cy="56" r="32" fill="#cbd5e1" stroke="#475569" stroke-width="2.5"/><circle cx="48" cy="48" r="4" fill="#0f172a"/><circle cx="72" cy="48" r="4" fill="#0f172a"/><path d="M44 70 Q60 58 76 70" fill="none" stroke="#0f172a" stroke-width="3.5" stroke-linecap="round"/>'],
    ['emotion_anger', 'Anger & Furious (Frowning Flame Face)', 'social', 'mad furious temper wrath exasperated',
      '<circle cx="60" cy="56" r="32" fill="#fca5a5" stroke="#b91c1c" stroke-width="2.5"/><line x1="42" y1="40" x2="54" y2="46" stroke="#7f1d1d" stroke-width="3.5"/><line x1="78" y1="40" x2="66" y2="46" stroke="#7f1d1d" stroke-width="3.5"/><path d="M44 70 H76" stroke="#7f1d1d" stroke-width="3.5" stroke-linecap="round"/>'],
    ['emotion_fear', 'Alarm & Shock (Wide Eyes Alert)', 'social', 'afraid fearful horrified dread panic',
      '<circle cx="60" cy="56" r="32" fill="#e0e7ff" stroke="#4338ca" stroke-width="2.5"/><circle cx="48" cy="48" r="6" fill="#ffffff" stroke="#0f172a" stroke-width="2"/><circle cx="72" cy="48" r="6" fill="#ffffff" stroke="#0f172a" stroke-width="2"/><ellipse cx="60" cy="68" rx="8" ry="6" fill="#0f172a"/>'],
    ['story_book', 'Book & Novel (Open Pages Reading)', 'ela', 'classic edition novel chapter reading',
      '<path d="M18 32 Q38 26 60 36 Q82 26 102 32 V84 Q82 78 60 88 Q38 78 18 84 Z" fill="#fef3c7" stroke="#92400e" stroke-width="2.5"/><line x1="60" y1="36" x2="60" y2="88" stroke="#92400e" stroke-width="2.5"/>'],
    ['news_press', 'Newspaper & Headline (Columns Print)', 'social', 'media article report journal press',
      '<rect x="20" y="24" width="80" height="68" rx="4" fill="#f8fafc" stroke="#0f172a" stroke-width="2.5"/><rect x="28" y="32" width="64" height="14" fill="#0f172a"/><rect x="28" y="54" width="28" height="28" fill="#cbd5e1"/><line x1="62" y1="56" x2="90" y2="56" stroke="#475569" stroke-width="3"/><line x1="62" y1="68" x2="90" y2="68" stroke="#475569" stroke-width="3"/>'],
    ['boat_sail', 'Sailboat & Voyage (Triangle Sail)', 'social', 'ship sailing vessel harbor boat sea',
      '<polygon points="60,22 60,68 92,68" fill="#fef08a" stroke="#b45309" stroke-width="2"/><polygon points="22,72 98,72 86,88 34,88" fill="#1d4ed8" stroke="#1e3a8a" stroke-width="2"/>'],
    ['weather_storm', 'Storm & Lightning (Rain & Bolt Cloud)', 'science', 'stormy thunder breeze cyclone weather',
      '<ellipse cx="60" cy="44" rx="34" ry="18" fill="#64748b"/><polygon points="62,56 50,74 60,74 52,92 74,68 62,68" fill="#facc15" stroke="#ca8a04" stroke-width="1.5"/>'],
    ['shadow_dark', 'Darkness & Shadow (Blocked Light Cone)', 'science', 'dark gloomy shade dim night eclipse',
      '<circle cx="28" cy="36" r="10" fill="#facc15"/><rect x="46" y="42" width="12" height="34" fill="#334155"/><polygon points="58,42 96,28 96,88 58,76" fill="#0f172a" opacity="0.75"/>'],
    ['sunlight_ray', 'Sunlight & Glow (Bright Radiating Rays)', 'science', 'brighten dawn glow solar warm shine',
      '<circle cx="60" cy="56" r="20" fill="#facc15" stroke="#ca8a04" stroke-width="2.5"/><line x1="60" y1="20" x2="60" y2="30" stroke="#ca8a04" stroke-width="3"/><line x1="60" y1="82" x2="60" y2="92" stroke="#ca8a04" stroke-width="3"/><line x1="24" y1="56" x2="34" y2="56" stroke="#ca8a04" stroke-width="3"/><line x1="86" y1="56" x2="96" y2="56" stroke="#ca8a04" stroke-width="3"/>'],
    ['water_wave', 'Ripple & Water Wave (Rolling Crest)', 'science', 'ripple surge ocean tide liquid flow',
      '<path d="M16 64 Q36 38 56 64 T96 64" fill="none" stroke="#0284c7" stroke-width="6" stroke-linecap="round"/><path d="M24 80 Q44 62 64 80 T104 80" fill="none" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/>'],
    ['music_harmony', 'Music & Harmony (Note Pair)', 'ela', 'anthem song melody rhythm chorus tune',
      '<circle cx="40" cy="74" r="10" fill="#be123c"/><circle cx="78" cy="68" r="10" fill="#be123c"/><line x1="48" y1="74" x2="48" y2="32" stroke="#0f172a" stroke-width="3.5"/><line x1="86" y1="68" x2="86" y2="26" stroke="#0f172a" stroke-width="3.5"/><polygon points="48,30 86,24 86,34 48,40" fill="#0f172a"/>'],
    ['art_palette', 'Art & Illustration (Painter Palette)', 'ela', 'paint cartoon drawing sketch color stain',
      '<ellipse cx="60" cy="56" rx="36" ry="26" fill="#fde68a" stroke="#92400e" stroke-width="2.5"/><circle cx="42" cy="48" r="6" fill="#ef4444"/><circle cx="60" cy="40" r="6" fill="#2563eb"/><circle cx="78" cy="48" r="6" fill="#16a34a"/><circle cx="70" cy="68" r="6" fill="#ffffff" stroke="#92400e" stroke-width="2"/>'],
    ['bandage_care', 'First Aid & Healing (Protective Cross Patch)', 'science', 'heal injury wound cure sling nurse',
      '<rect x="24" y="42" width="72" height="28" rx="12" fill="#fed7aa" stroke="#9a3412" stroke-width="2.5"/><rect x="44" y="42" width="32" height="28" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/><line x1="60" y1="48" x2="60" y2="64" stroke="#dc2626" stroke-width="4"/><line x1="52" y1="56" x2="68" y2="56" stroke="#dc2626" stroke-width="4"/>'],
    ['person_figure', 'Person & Human (Individual Silhouette)', 'social', 'human individual someone man woman character',
      '<circle cx="60" cy="36" r="14" fill="#2563eb"/><path d="M36 88 C36 62 84 62 84 88 Z" fill="#1d4ed8"/>'],
    ['family_home', 'Family & Household (Group Inside Home)', 'social', 'parents siblings dad mom together kin',
      '<polygon points="60,20 20,50 100,50" fill="#fca5a5" stroke="#991b1b" stroke-width="2"/><rect x="28" y="50" width="64" height="40" fill="#fef3c7" stroke="#991b1b" stroke-width="2"/><circle cx="48" cy="66" r="7" fill="#2563eb"/><circle cx="72" cy="66" r="7" fill="#16a34a"/>'],
    ['clock_time', 'Clock & Moment (Hands Marking Hour)', 'math', 'hour minute schedule later recent moment',
      '<circle cx="60" cy="56" r="32" fill="#ffffff" stroke="#0f172a" stroke-width="3"/><line x1="60" y1="56" x2="60" y2="34" stroke="#0f172a" stroke-width="3.5" stroke-linecap="round"/><line x1="60" y1="56" x2="78" y2="56" stroke="#dc2626" stroke-width="3" stroke-linecap="round"/>'],
    ['warning_hazard', 'Caution & Hazard (Alert Triangle)', 'social', 'danger risk urgent warning alarm careful',
      '<polygon points="60,22 98,86 22,86" fill="#facc15" stroke="#b45309" stroke-width="3"/>' + diagLabel(60, 74, 'WARN', '#0f172a', 12)],
    ['question_unknown', 'Mystery & Unknown (Puzzle Silhouette)', 'ela', 'unfamiliar peculiar mystery strange puzzle',
      '<rect x="26" y="26" width="68" height="62" rx="10" fill="#e0e7ff" stroke="#4338ca" stroke-width="2.5"/>' + diagLabel(60, 70, '???', '#312e81', 26)],
    ["introduce_greeting","Introduce & Greet (Two Figures)","social","introduce greeting welcome meet hi hello goodbye farewell","<circle cx=\"38\" cy=\"48\" r=\"10\" fill=\"#bae6fd\" stroke=\"#0284c7\" stroke-width=\"2.5\"/><path d=\"M24,84 Q38,62 52,84 Z\" fill=\"#38bdf8\" stroke=\"#0284c7\" stroke-width=\"2\"/><circle cx=\"82\" cy=\"48\" r=\"10\" fill=\"#fde68a\" stroke=\"#d97706\" stroke-width=\"2.5\"/><path d=\"M68,84 Q82,62 96,84 Z\" fill=\"#fbbf24\" stroke=\"#d97706\" stroke-width=\"2\"/><rect x=\"44\" y=\"20\" width=\"32\" height=\"18\" rx=\"7\" fill=\"#ecfeff\" stroke=\"#0891b2\" stroke-width=\"2\"/><text x=\"60\" y=\"33\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" fill=\"#0e7490\">HI</text>"],
    ["agreement_handshake","Agree & Confirm (Check + Clasp)","social","agree insist confirm acknowledge approval assure consent","<circle cx=\"60\" cy=\"56\" r=\"32\" fill=\"#d1fae5\" stroke=\"#059669\" stroke-width=\"2.5\"/><path d=\"M44,56 L55,67 L78,44\" fill=\"none\" stroke=\"#047857\" stroke-width=\"5.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>"],
    ["choice_decision","Decide & Choose (Forked Path)","social","decide determined choice intention intend plan option","<path d=\"M60,90 L60,58 L36,34\" fill=\"none\" stroke=\"#94a3b8\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M60,58 L84,34\" fill=\"none\" stroke=\"#16a34a\" stroke-width=\"6\" stroke-linecap=\"round\"/><polygon points=\"84,24 91,38 77,38\" fill=\"#16a34a\"/>"],
    ["courage_shield","Courage & Bravery (Heart Crest)","social","courage dare confident brave boldly fearless","<path d=\"M30,28 L90,28 L90,56 Q90,82 60,92 Q30,82 30,56 Z\" fill=\"#fef3c7\" stroke=\"#d97706\" stroke-width=\"2.5\"/><path d=\"M60,72 L44,56 Q40,44 52,44 Q60,44 60,52 Q60,44 68,44 Q80,44 76,56 Z\" fill=\"#ef4444\" stroke=\"#b91c1c\" stroke-width=\"2\"/>"],
    ["imagination_spark","Imagination & Ideas (Glowing Bulb)","ela","imagination imaginary create creator invention inspire muse","<circle cx=\"60\" cy=\"48\" r=\"22\" fill=\"#fef08a\" stroke=\"#ca8a04\" stroke-width=\"2.5\"/><rect x=\"50\" y=\"70\" width=\"20\" height=\"12\" rx=\"3\" fill=\"#cbd5e1\" stroke=\"#475569\" stroke-width=\"2\"/><line x1=\"60\" y1=\"16\" x2=\"60\" y2=\"23\" stroke=\"#ca8a04\" stroke-width=\"2.5\"/><line x1=\"30\" y1=\"36\" x2=\"36\" y2=\"40\" stroke=\"#ca8a04\" stroke-width=\"2.5\"/><line x1=\"90\" y1=\"36\" x2=\"84\" y2=\"40\" stroke=\"#ca8a04\" stroke-width=\"2.5\"/>"],
    ["wisdom_owl","Knowledge & Wisdom (Scholar Owl)","ela","knowledge wisdom smart genius wise philosopher muse cunning","<ellipse cx=\"60\" cy=\"58\" rx=\"26\" ry=\"28\" fill=\"#e0e7ff\" stroke=\"#4338ca\" stroke-width=\"2.5\"/><circle cx=\"50\" cy=\"48\" r=\"8\" fill=\"#ffffff\" stroke=\"#312e81\" stroke-width=\"2\"/><circle cx=\"70\" cy=\"48\" r=\"8\" fill=\"#ffffff\" stroke=\"#312e81\" stroke-width=\"2\"/><circle cx=\"50\" cy=\"48\" r=\"3\" fill=\"#1e1b4b\"/><circle cx=\"70\" cy=\"48\" r=\"3\" fill=\"#1e1b4b\"/><polygon points=\"56,57 64,57 60,64\" fill=\"#f59e0b\"/>"],
    ["memory_recall","Recognize & Memory (Bookmark Ribbon)","ela","recognize familiar memory recall reminder note","<rect x=\"34\" y=\"24\" width=\"52\" height=\"64\" rx=\"8\" fill=\"#f5f3ff\" stroke=\"#6d28d9\" stroke-width=\"2.5\"/><polygon points=\"50,24 70,24 70,66 60,57 50,66\" fill=\"#f59e0b\" stroke=\"#b45309\" stroke-width=\"2\"/>"],
    ["comedy_masks","Humor & Comedy (Laughing Face)","ela","joke comedy comic humor wit laugh laughter delight amused","<circle cx=\"60\" cy=\"56\" r=\"30\" fill=\"#fef9c3\" stroke=\"#ca8a04\" stroke-width=\"2.5\"/><path d=\"M44,47 Q48,41 52,47\" fill=\"none\" stroke=\"#713f12\" stroke-width=\"2.5\" stroke-linecap=\"round\"/><path d=\"M68,47 Q72,41 76,47\" fill=\"none\" stroke=\"#713f12\" stroke-width=\"2.5\" stroke-linecap=\"round\"/><path d=\"M44,61 Q60,77 76,61 Z\" fill=\"#ef4444\" stroke=\"#991b1b\" stroke-width=\"2\"/>"],
    ["speech_bubble","Speech & Message (Talking Bubble)","ela","speech message tell report explain exclamation murmur proclamation","<rect x=\"22\" y=\"26\" width=\"76\" height=\"48\" rx=\"14\" fill=\"#e0f2fe\" stroke=\"#0284c7\" stroke-width=\"2.5\"/><polygon points=\"40,74 52,74 36,90\" fill=\"#e0f2fe\" stroke=\"#0284c7\" stroke-width=\"2.5\"/><line x1=\"36\" y1=\"43\" x2=\"84\" y2=\"43\" stroke=\"#0369a1\" stroke-width=\"3\" stroke-linecap=\"round\"/><line x1=\"36\" y1=\"56\" x2=\"70\" y2=\"56\" stroke=\"#0369a1\" stroke-width=\"3\" stroke-linecap=\"round\"/>"],
    ["media_broadcast","Media & Broadcast (Screen + Waves)","social","media broadcast news screen advertisement recording movie","<rect x=\"22\" y=\"34\" width=\"56\" height=\"44\" rx=\"6\" fill=\"#e2e8f0\" stroke=\"#334155\" stroke-width=\"2.5\"/><rect x=\"30\" y=\"42\" width=\"40\" height=\"28\" rx=\"3\" fill=\"#38bdf8\"/><path d=\"M84,32 Q94,42 84,52\" fill=\"none\" stroke=\"#f97316\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M90,26 Q104,42 90,58\" fill=\"none\" stroke=\"#f97316\" stroke-width=\"3\" stroke-linecap=\"round\"/>"],
    ["community_village","Community & Village (Linked Homes)","social","society community social socialize public village neighbor","<polygon points=\"24,52 38,38 52,52\" fill=\"#f87171\" stroke=\"#b91c1c\" stroke-width=\"2\"/><rect x=\"27\" y=\"52\" width=\"22\" height=\"24\" fill=\"#fee2e2\" stroke=\"#b91c1c\" stroke-width=\"2\"/><polygon points=\"66,52 80,38 94,52\" fill=\"#60a5fa\" stroke=\"#1d4ed8\" stroke-width=\"2\"/><rect x=\"69\" y=\"52\" width=\"22\" height=\"24\" fill=\"#dbeafe\" stroke=\"#1d4ed8\" stroke-width=\"2\"/><path d=\"M22,82 Q60,72 98,82\" fill=\"none\" stroke=\"#16a34a\" stroke-width=\"3\" stroke-linecap=\"round\"/>"],
    ["campus_hall","Campus & Hall (Pillars + Roof)","social","campus academy college university school hall grounds","<polygon points=\"22,42 60,22 98,42\" fill=\"#fed7aa\" stroke=\"#c2410c\" stroke-width=\"2.5\"/><rect x=\"26\" y=\"42\" width=\"68\" height=\"40\" fill=\"#ffedd5\" stroke=\"#c2410c\" stroke-width=\"2\"/><rect x=\"34\" y=\"46\" width=\"8\" height=\"32\" fill=\"#ffffff\" stroke=\"#c2410c\" stroke-width=\"1.5\"/><rect x=\"56\" y=\"46\" width=\"8\" height=\"32\" fill=\"#ffffff\" stroke=\"#c2410c\" stroke-width=\"1.5\"/><rect x=\"78\" y=\"46\" width=\"8\" height=\"32\" fill=\"#ffffff\" stroke=\"#c2410c\" stroke-width=\"1.5\"/>"],
    ["adventure_compass","Adventure & Explorer (Compass Dial)","social","adventure explore explorer quest mission expedition discover","<circle cx=\"60\" cy=\"56\" r=\"32\" fill=\"#f0fdf4\" stroke=\"#15803d\" stroke-width=\"2.5\"/><polygon points=\"60,30 68,56 60,82 52,56\" fill=\"#94a3b8\" stroke=\"#334155\" stroke-width=\"1.5\"/><polygon points=\"60,30 68,56 52,56\" fill=\"#ef4444\"/><circle cx=\"60\" cy=\"56\" r=\"4\" fill=\"#0f172a\"/>"],
    ["staircase_ascend","Ascend & Climb (Stepped Stairs)","math","stair stairs ascend climb step upward rise mount","<polygon points=\"24,86 24,72 42,72 42,58 60,58 60,44 78,44 78,30 96,30 96,86\" fill=\"#cbd5e1\" stroke=\"#334155\" stroke-width=\"2.5\"/><path d=\"M32,58 L74,24\" fill=\"none\" stroke=\"#16a34a\" stroke-width=\"3.5\" stroke-linecap=\"round\"/><polygon points=\"78,20 65,23 72,33\" fill=\"#16a34a\"/>"],
    ["puzzle_piece","Puzzle & Solve (Jigsaw Piece)","ela","puzzle jigsaw riddle solve clue fit match","<path d=\"M32,36 L52,36 Q60,24 68,36 L84,36 L84,54 Q96,60 84,68 L84,84 L32,84 L32,68 Q44,60 32,54 Z\" fill=\"#bae6fd\" stroke=\"#0369a1\" stroke-width=\"2.5\"/>"],
    ["repair_wrench","Repair & Craft (Wrench + Gear)","science","fix repair reconstruct reinforce build craft tool manual","<circle cx=\"72\" cy=\"46\" r=\"18\" fill=\"#fed7aa\" stroke=\"#c2410c\" stroke-width=\"2.5\"/><circle cx=\"72\" cy=\"46\" r=\"7\" fill=\"#ffffff\" stroke=\"#c2410c\" stroke-width=\"2\"/><path d=\"M28,82 L56,54\" stroke=\"#334155\" stroke-width=\"8\" stroke-linecap=\"round\"/><circle cx=\"30\" cy=\"80\" r=\"8\" fill=\"#cbd5e1\" stroke=\"#334155\" stroke-width=\"2\"/>"],
    ["weave_fabric","Weave & Textile (Crisscross Strands)","ela","weave loom thread cloth fabric sew stitch texture","<rect x=\"28\" y=\"34\" width=\"64\" height=\"10\" rx=\"2\" fill=\"#38bdf8\" stroke=\"#0284c7\" stroke-width=\"1.5\"/><rect x=\"28\" y=\"54\" width=\"64\" height=\"10\" rx=\"2\" fill=\"#38bdf8\" stroke=\"#0284c7\" stroke-width=\"1.5\"/><rect x=\"28\" y=\"74\" width=\"64\" height=\"10\" rx=\"2\" fill=\"#38bdf8\" stroke=\"#0284c7\" stroke-width=\"1.5\"/><rect x=\"38\" y=\"26\" width=\"10\" height=\"64\" rx=\"2\" fill=\"#fb7185\" stroke=\"#be123c\" stroke-width=\"1.5\"/><rect x=\"66\" y=\"26\" width=\"10\" height=\"64\" rx=\"2\" fill=\"#fb7185\" stroke=\"#be123c\" stroke-width=\"1.5\"/>"],
    ["arrow_target","Target & Arrow (Bullseye)","math","arrow target aim missile dart shoot hit score","<circle cx=\"60\" cy=\"56\" r=\"30\" fill=\"#fee2e2\" stroke=\"#dc2626\" stroke-width=\"2.5\"/><circle cx=\"60\" cy=\"56\" r=\"20\" fill=\"#ffffff\" stroke=\"#dc2626\" stroke-width=\"2\"/><circle cx=\"60\" cy=\"56\" r=\"9\" fill=\"#dc2626\"/><line x1=\"60\" y1=\"56\" x2=\"92\" y2=\"24\" stroke=\"#1e293b\" stroke-width=\"3\" stroke-linecap=\"round\"/>"],
    ["bubble_sphere","Bubble & Air Sphere (Floating Bubbles)","science","bubble foam float sphere soap airy fizzy","<circle cx=\"54\" cy=\"58\" r=\"26\" fill=\"#e0f2fe\" stroke=\"#0284c7\" stroke-width=\"2.5\"/><path d=\"M40,46 Q46,38 56,40\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"3\" stroke-linecap=\"round\"/><circle cx=\"84\" cy=\"36\" r=\"11\" fill=\"#bae6fd\" stroke=\"#0284c7\" stroke-width=\"2\"/><circle cx=\"84\" cy=\"76\" r=\"7\" fill=\"#bae6fd\" stroke=\"#0284c7\" stroke-width=\"2\"/>"],
    ["clasp_buckle","Clasp & Latch (Interlocking Links)","ela","clasp buckle fasten latch clip hook hold grip","<rect x=\"24\" y=\"42\" width=\"42\" height=\"28\" rx=\"14\" fill=\"none\" stroke=\"#2563eb\" stroke-width=\"6\"/><rect x=\"54\" y=\"42\" width=\"42\" height=\"28\" rx=\"14\" fill=\"none\" stroke=\"#059669\" stroke-width=\"6\"/>"],
    ["bead_necklace","Beads & Strand (Threaded Beads)","ela","bead beads string strand jewel necklace pearl","<path d=\"M22,58 Q60,36 98,58\" fill=\"none\" stroke=\"#475569\" stroke-width=\"2.5\"/><circle cx=\"32\" cy=\"53\" r=\"8\" fill=\"#f43f5e\" stroke=\"#9f1239\" stroke-width=\"1.5\"/><circle cx=\"46\" cy=\"48\" r=\"8\" fill=\"#f59e0b\" stroke=\"#b45309\" stroke-width=\"1.5\"/><circle cx=\"60\" cy=\"46\" r=\"9\" fill=\"#10b981\" stroke=\"#047857\" stroke-width=\"1.5\"/><circle cx=\"74\" cy=\"48\" r=\"8\" fill=\"#3b82f6\" stroke=\"#1d4ed8\" stroke-width=\"1.5\"/><circle cx=\"88\" cy=\"53\" r=\"8\" fill=\"#a855f7\" stroke=\"#6b21a8\" stroke-width=\"1.5\"/>"],
    ["commotion_noise","Commotion & Clamor (Burst Waves)","ela","commotion fuss racket noise clamor chaos burst","<polygon points=\"60,22 69,41 90,34 78,52 94,66 74,70 78,90 60,77 42,90 46,70 26,66 42,52 30,34 51,41\" fill=\"#fed7aa\" stroke=\"#ea580c\" stroke-width=\"2.5\"/>"],
    ["damage_crack","Damage & Ruin (Split Block)","ela","ruin ruined destroy tear rip ripped break crack","<rect x=\"26\" y=\"28\" width=\"68\" height=\"58\" rx=\"6\" fill=\"#cbd5e1\" stroke=\"#334155\" stroke-width=\"2.5\"/><path d=\"M58,28 L50,48 L66,58 L54,86\" fill=\"none\" stroke=\"#dc2626\" stroke-width=\"3.5\" stroke-linecap=\"round\"/>"],
    ["fragile_glass","Fragile & Delicate (Cracked Cup)","science","fragile delicate brittle breakable thin gentle","<path d=\"M36,28 L84,28 L76,62 Q60,72 44,62 Z\" fill=\"#e0f2fe\" stroke=\"#0284c7\" stroke-width=\"2.5\"/><line x1=\"60\" y1=\"67\" x2=\"60\" y2=\"86\" stroke=\"#0284c7\" stroke-width=\"3\"/><line x1=\"46\" y1=\"86\" x2=\"74\" y2=\"86\" stroke=\"#0284c7\" stroke-width=\"3\"/><path d=\"M56,28 L52,43 L62,50\" fill=\"none\" stroke=\"#dc2626\" stroke-width=\"2.5\"/>"],
    ["blur_focus","Blur vs Focus (Hazy & Sharp)","science","blur blurred fuzzy hazy clear focus crisp vision","<circle cx=\"40\" cy=\"56\" r=\"18\" fill=\"#bae6fd\" opacity=\"0.45\"/><circle cx=\"44\" cy=\"54\" r=\"12\" fill=\"#7dd3fc\" opacity=\"0.55\"/><circle cx=\"82\" cy=\"56\" r=\"18\" fill=\"#ffffff\" stroke=\"#0369a1\" stroke-width=\"3\"/><circle cx=\"82\" cy=\"56\" r=\"8\" fill=\"#0369a1\"/>"],
    ["jagged_edge","Jagged & Sawtooth (Spiky Ridge)","math","jagged rough sharp spiky torn uneven edge","<rect x=\"24\" y=\"68\" width=\"72\" height=\"14\" fill=\"#e2e8f0\" stroke=\"#475569\" stroke-width=\"2\"/><polygon points=\"24,68 34,34 44,68 54,32 64,68 74,36 84,68 96,34 96,68\" fill=\"#fca5a5\" stroke=\"#b91c1c\" stroke-width=\"2.5\"/>"],
    ["lighting_lamp","Lighting & Glow (Pendant Cone)","science","lighting lamp glow beam bright illuminate flicker","<line x1=\"60\" y1=\"16\" x2=\"60\" y2=\"30\" stroke=\"#334155\" stroke-width=\"3\"/><polygon points=\"44,48 76,48 68,30 52,30\" fill=\"#f59e0b\" stroke=\"#b45309\" stroke-width=\"2\"/><polygon points=\"44,48 76,48 94,88 26,88\" fill=\"#fef08a\" opacity=\"0.75\"/>"],
    ["cricket_insect","Cricket & Hopper (Jumping Insect)","science","cricket grasshopper chirp insect bug wings hop","<ellipse cx=\"56\" cy=\"60\" rx=\"22\" ry=\"10\" fill=\"#4ade80\" stroke=\"#15803d\" stroke-width=\"2.5\"/><circle cx=\"32\" cy=\"58\" r=\"7\" fill=\"#22c55e\" stroke=\"#15803d\" stroke-width=\"2\"/><path d=\"M58,62 L74,38 L88,78\" fill=\"none\" stroke=\"#15803d\" stroke-width=\"3.5\" stroke-linecap=\"round\"/><line x1=\"28\" y1=\"53\" x2=\"18\" y2=\"42\" stroke=\"#15803d\" stroke-width=\"2\"/>"],
    ["cobweb_spider","Cobweb & Web (Radial Silk)","science","cobweb spider web net silk corner dusty trap","<circle cx=\"60\" cy=\"56\" r=\"30\" fill=\"none\" stroke=\"#94a3b8\" stroke-width=\"2\"/><circle cx=\"60\" cy=\"56\" r=\"20\" fill=\"none\" stroke=\"#94a3b8\" stroke-width=\"1.5\"/><circle cx=\"60\" cy=\"56\" r=\"10\" fill=\"none\" stroke=\"#94a3b8\" stroke-width=\"1.5\"/><line x1=\"30\" y1=\"56\" x2=\"90\" y2=\"56\" stroke=\"#64748b\" stroke-width=\"1.5\"/><line x1=\"60\" y1=\"26\" x2=\"60\" y2=\"86\" stroke=\"#64748b\" stroke-width=\"1.5\"/><line x1=\"39\" y1=\"35\" x2=\"81\" y2=\"77\" stroke=\"#64748b\" stroke-width=\"1.5\"/><line x1=\"81\" y1=\"35\" x2=\"39\" y2=\"77\" stroke=\"#64748b\" stroke-width=\"1.5\"/>"],
    ["smell_scent","Smell & Aroma (Rising Plumes)","science","smell smelly scent odor fragrance aroma sniff stink","<rect x=\"44\" y=\"64\" width=\"32\" height=\"24\" rx=\"5\" fill=\"#d8b4fe\" stroke=\"#6b21a8\" stroke-width=\"2.5\"/><path d=\"M48,56 Q42,42 50,30\" fill=\"none\" stroke=\"#16a34a\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M60,56 Q66,40 58,24\" fill=\"none\" stroke=\"#16a34a\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M72,56 Q66,42 74,30\" fill=\"none\" stroke=\"#16a34a\" stroke-width=\"3\" stroke-linecap=\"round\"/>"],
    ["habit_cycle","Habit & Routine (Cycle Arrows)","social","habit routine practice custom tend tendency regular","<circle cx=\"60\" cy=\"56\" r=\"28\" fill=\"none\" stroke=\"#2563eb\" stroke-width=\"5\" stroke-dasharray=\"36 12\"/><polygon points=\"86,44 92,58 76,56\" fill=\"#2563eb\"/><circle cx=\"60\" cy=\"56\" r=\"10\" fill=\"#dbeafe\" stroke=\"#1d4ed8\" stroke-width=\"2\"/>"],
    ["condition_check","Condition & Rule (IF Check Card)","ela","condition require required prerequisite circumstance state status","<rect x=\"24\" y=\"28\" width=\"72\" height=\"58\" rx=\"8\" fill=\"#f8fafc\" stroke=\"#334155\" stroke-width=\"2.5\"/><rect x=\"32\" y=\"38\" width=\"22\" height=\"16\" rx=\"4\" fill=\"#6366f1\"/><text x=\"43\" y=\"50\" text-anchor=\"middle\" font-size=\"10\" font-weight=\"700\" fill=\"#ffffff\">IF</text><path d=\"M36,68 L45,76 L62,59\" fill=\"none\" stroke=\"#16a34a\" stroke-width=\"3.5\" stroke-linecap=\"round\"/>"],
    ["advantage_scale","Advantage & Benefit (Winner Podium)","math","advantage benefit favor gain superior worthy best","<rect x=\"24\" y=\"58\" width=\"22\" height=\"28\" fill=\"#cbd5e1\" stroke=\"#475569\" stroke-width=\"2\"/><rect x=\"49\" y=\"34\" width=\"22\" height=\"52\" fill=\"#fde047\" stroke=\"#ca8a04\" stroke-width=\"2.5\"/><rect x=\"74\" y=\"66\" width=\"22\" height=\"20\" fill=\"#cbd5e1\" stroke=\"#475569\" stroke-width=\"2\"/><polygon points=\"60,18 63,25 70,25 65,29 67,35 60,31 53,35 55,29 50,25 57,25\" fill=\"#f59e0b\"/>"],
    ["score_tally","Score & Tally (Five-Bar Tally)","math","score tally points count total mark rank","<rect x=\"24\" y=\"30\" width=\"72\" height=\"54\" rx=\"8\" fill=\"#ecfdf5\" stroke=\"#059669\" stroke-width=\"2.5\"/><line x1=\"38\" y1=\"42\" x2=\"38\" y2=\"72\" stroke=\"#065f46\" stroke-width=\"3.5\" stroke-linecap=\"round\"/><line x1=\"48\" y1=\"42\" x2=\"48\" y2=\"72\" stroke=\"#065f46\" stroke-width=\"3.5\" stroke-linecap=\"round\"/><line x1=\"58\" y1=\"42\" x2=\"58\" y2=\"72\" stroke=\"#065f46\" stroke-width=\"3.5\" stroke-linecap=\"round\"/><line x1=\"68\" y1=\"42\" x2=\"68\" y2=\"72\" stroke=\"#065f46\" stroke-width=\"3.5\" stroke-linecap=\"round\"/><line x1=\"32\" y1=\"68\" x2=\"74\" y2=\"46\" stroke=\"#dc2626\" stroke-width=\"3.5\" stroke-linecap=\"round\"/>"],
    ["contain_jar","Contain & Include (Filled Jar)","science","contain contained include encompass hold inside inner","<rect x=\"36\" y=\"32\" width=\"48\" height=\"56\" rx=\"10\" fill=\"#f0f9ff\" stroke=\"#0284c7\" stroke-width=\"2.5\"/><rect x=\"42\" y=\"22\" width=\"36\" height=\"10\" rx=\"3\" fill=\"#94a3b8\" stroke=\"#334155\" stroke-width=\"2\"/><circle cx=\"50\" cy=\"54\" r=\"7\" fill=\"#f97316\"/><circle cx=\"68\" cy=\"60\" r=\"8\" fill=\"#10b981\"/><circle cx=\"54\" cy=\"74\" r=\"7\" fill=\"#eab308\"/>"],
    ["version_draft","Version & Copy (V1 / V2 Sheets)","ela","version edition copy draft variant form revision","<rect x=\"40\" y=\"24\" width=\"48\" height=\"54\" rx=\"5\" fill=\"#e2e8f0\" stroke=\"#64748b\" stroke-width=\"2\"/><rect x=\"28\" y=\"34\" width=\"48\" height=\"54\" rx=\"5\" fill=\"#ffffff\" stroke=\"#2563eb\" stroke-width=\"2.5\"/><text x=\"52\" y=\"66\" text-anchor=\"middle\" font-size=\"16\" font-weight=\"700\" fill=\"#1d4ed8\">V2</text>"],
    ["property_estate","Property & Ownership (Key + Lot)","social","property belong own estate possession land parcel","<rect x=\"24\" y=\"48\" width=\"44\" height=\"36\" rx=\"4\" fill=\"#dcfce7\" stroke=\"#15803d\" stroke-width=\"2\"/><circle cx=\"76\" cy=\"44\" r=\"12\" fill=\"#fde047\" stroke=\"#b45309\" stroke-width=\"2.5\"/><line x1=\"66\" y1=\"53\" x2=\"48\" y2=\"71\" stroke=\"#b45309\" stroke-width=\"4\" stroke-linecap=\"round\"/>"],
    ["courtesy_gift","Courtesy & Kindness (Ribbon Heart)","social","polite courtesy kindly friendly gracious warm gentle","<rect x=\"30\" y=\"42\" width=\"60\" height=\"44\" rx=\"6\" fill=\"#fce7f3\" stroke=\"#db2777\" stroke-width=\"2.5\"/><line x1=\"60\" y1=\"42\" x2=\"60\" y2=\"86\" stroke=\"#be185d\" stroke-width=\"4\"/><line x1=\"30\" y1=\"62\" x2=\"90\" y2=\"62\" stroke=\"#be185d\" stroke-width=\"4\"/><circle cx=\"50\" cy=\"36\" r=\"8\" fill=\"none\" stroke=\"#be185d\" stroke-width=\"2.5\"/><circle cx=\"70\" cy=\"36\" r=\"8\" fill=\"none\" stroke=\"#be185d\" stroke-width=\"2.5\"/>"],
    ["conflict_dispute","Dispute & Clash (Opposing Arrows)","social","dispute conflict revenge spite adverse injustice unfair oppose","<line x1=\"22\" y1=\"56\" x2=\"54\" y2=\"56\" stroke=\"#dc2626\" stroke-width=\"5\" stroke-linecap=\"round\"/><polygon points=\"58,56 46,48 46,64\" fill=\"#dc2626\"/><line x1=\"98\" y1=\"56\" x2=\"66\" y2=\"56\" stroke=\"#2563eb\" stroke-width=\"5\" stroke-linecap=\"round\"/><polygon points=\"62,56 74,48 74,64\" fill=\"#2563eb\"/><polygon points=\"60,36 64,46 56,46\" fill=\"#f59e0b\"/>"],
    ["support_helping","Support & Aid (Safety Ring)","social","support comfort rescue welfare relieve ease aid help","<circle cx=\"60\" cy=\"56\" r=\"28\" fill=\"none\" stroke=\"#f97316\" stroke-width=\"12\"/><circle cx=\"60\" cy=\"56\" r=\"28\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"12\" stroke-dasharray=\"18 26\"/>"],
    ["adjacent_neighbors","Adjacent & Touching (Side by Side)","math","adjacent beside next adjoining side neighbor near","<rect x=\"26\" y=\"38\" width=\"34\" height=\"38\" rx=\"4\" fill=\"#93c5fd\" stroke=\"#1d4ed8\" stroke-width=\"2.5\"/><rect x=\"60\" y=\"38\" width=\"34\" height=\"38\" rx=\"4\" fill=\"#fde68a\" stroke=\"#d97706\" stroke-width=\"2.5\"/><line x1=\"60\" y1=\"34\" x2=\"60\" y2=\"80\" stroke=\"#16a34a\" stroke-width=\"4\"/>"],
    ["widespread_reach","Widespread & Reach (Radiating Web)","science","widespread spread global expand scatter extend vast","<circle cx=\"60\" cy=\"56\" r=\"10\" fill=\"#2563eb\"/><line x1=\"60\" y1=\"56\" x2=\"28\" y2=\"30\" stroke=\"#38bdf8\" stroke-width=\"3\"/><line x1=\"60\" y1=\"56\" x2=\"92\" y2=\"30\" stroke=\"#38bdf8\" stroke-width=\"3\"/><line x1=\"60\" y1=\"56\" x2=\"28\" y2=\"82\" stroke=\"#38bdf8\" stroke-width=\"3\"/><line x1=\"60\" y1=\"56\" x2=\"92\" y2=\"82\" stroke=\"#38bdf8\" stroke-width=\"3\"/><circle cx=\"28\" cy=\"30\" r=\"6\" fill=\"#0284c7\"/><circle cx=\"92\" cy=\"30\" r=\"6\" fill=\"#0284c7\"/><circle cx=\"28\" cy=\"82\" r=\"6\" fill=\"#0284c7\"/><circle cx=\"92\" cy=\"82\" r=\"6\" fill=\"#0284c7\"/>"],
    ["activate_switch","Activate & Power ON (Toggle Switch)","science","activate start operate trigger switch power turn on","<rect x=\"24\" y=\"38\" width=\"72\" height=\"36\" rx=\"18\" fill=\"#22c55e\" stroke=\"#15803d\" stroke-width=\"2.5\"/><circle cx=\"78\" cy=\"56\" r=\"13\" fill=\"#ffffff\" stroke=\"#15803d\" stroke-width=\"2\"/><text x=\"44\" y=\"61\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#ffffff\">ON</text>"],
    ["sustainable_recycle","Sustainable & Reuse (Green Loop)","science","sustainable reuse recycle green earth resource conserve","<path d=\"M60,26 L86,70 L34,70 Z\" fill=\"none\" stroke=\"#16a34a\" stroke-width=\"6\" stroke-linejoin=\"round\"/><circle cx=\"60\" cy=\"55\" r=\"10\" fill=\"#bbf7d0\" stroke=\"#15803d\" stroke-width=\"2\"/>"],
    ["prefix_multi","Prefix MULTI- (Many Dots)","ela","multi many multiple numerous several crowd plural","<rect x=\"22\" y=\"24\" width=\"76\" height=\"24\" rx=\"6\" fill=\"#6366f1\"/><text x=\"60\" y=\"41\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#ffffff\">MULTI</text><circle cx=\"36\" cy=\"66\" r=\"7\" fill=\"#ec4899\"/><circle cx=\"60\" cy=\"66\" r=\"7\" fill=\"#f59e0b\"/><circle cx=\"84\" cy=\"66\" r=\"7\" fill=\"#10b981\"/><circle cx=\"48\" cy=\"82\" r=\"7\" fill=\"#3b82f6\"/><circle cx=\"72\" cy=\"82\" r=\"7\" fill=\"#8b5cf6\"/>"],
    ["prefix_semi","Prefix SEMI- (Half Circle)","ela","semi half partial partly semicircle split","<rect x=\"22\" y=\"24\" width=\"76\" height=\"24\" rx=\"6\" fill=\"#0891b2\"/><text x=\"60\" y=\"41\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#ffffff\">SEMI</text><path d=\"M34,78 A26,26 0 0,1 86,78 Z\" fill=\"#38bdf8\" stroke=\"#0369a1\" stroke-width=\"2.5\"/>"],
    ["prefix_micro","Prefix MICRO- (Tiny Spot + Lens)","ela","micro tiny microscopic small miniature minute","<rect x=\"22\" y=\"24\" width=\"76\" height=\"24\" rx=\"6\" fill=\"#7c3aed\"/><text x=\"60\" y=\"41\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#ffffff\">MICRO</text><circle cx=\"54\" cy=\"68\" r=\"14\" fill=\"#f3e8ff\" stroke=\"#6d28d9\" stroke-width=\"2.5\"/><circle cx=\"54\" cy=\"68\" r=\"3\" fill=\"#dc2626\"/><line x1=\"65\" y1=\"78\" x2=\"78\" y2=\"88\" stroke=\"#4c1d95\" stroke-width=\"4\" stroke-linecap=\"round\"/>"],
    ["prefix_anti","Prefix ANTI- (Block Circle)","ela","anti against oppose opposite block prevent","<rect x=\"22\" y=\"24\" width=\"76\" height=\"24\" rx=\"6\" fill=\"#dc2626\"/><text x=\"60\" y=\"41\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#ffffff\">ANTI</text><circle cx=\"60\" cy=\"69\" r=\"17\" fill=\"#fee2e2\" stroke=\"#b91c1c\" stroke-width=\"3\"/><line x1=\"48\" y1=\"81\" x2=\"72\" y2=\"57\" stroke=\"#b91c1c\" stroke-width=\"3.5\"/>"],
    ["prefix_non","Prefix NON- & Null (Zero / None)","ela","non null zero none nothing empty void not","<rect x=\"22\" y=\"24\" width=\"76\" height=\"24\" rx=\"6\" fill=\"#475569\"/><text x=\"60\" y=\"41\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#ffffff\">NON</text><circle cx=\"60\" cy=\"69\" r=\"16\" fill=\"#f1f5f9\" stroke=\"#334155\" stroke-width=\"2.5\"/><line x1=\"47\" y1=\"82\" x2=\"73\" y2=\"56\" stroke=\"#334155\" stroke-width=\"3\"/>"],
    ["prefix_neo","Prefix NEO- & Fresh (New Tag)","ela","neo new fresh modern novel crisp anew","<rect x=\"22\" y=\"24\" width=\"76\" height=\"24\" rx=\"6\" fill=\"#0d9488\"/><text x=\"60\" y=\"41\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#ffffff\">NEW</text><polygon points=\"60,52 65,63 77,63 67,70 71,82 60,75 49,82 53,70 43,63 55,63\" fill=\"#fde047\" stroke=\"#ca8a04\" stroke-width=\"2\"/>"],
    ["zoo_enclosure","Zoo & Wildlife Park (Arch + Animal Habitat)","science","zoo wildlife park animal exhibit cage safari","<path d=\"M22,86 L22,48 Q60,16 98,48 L98,86 Z\" fill=\"#dcfce7\" stroke=\"#15803d\" stroke-width=\"2.5\"/><rect x=\"34\" y=\"34\" width=\"52\" height=\"16\" rx=\"4\" fill=\"#fde047\" stroke=\"#ca8a04\" stroke-width=\"2\"/><text x=\"60\" y=\"46\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"800\" fill=\"#713f12\">ZOO</text><line x1=\"40\" y1=\"54\" x2=\"40\" y2=\"86\" stroke=\"#166534\" stroke-width=\"3\"/><line x1=\"60\" y1=\"54\" x2=\"60\" y2=\"86\" stroke=\"#166534\" stroke-width=\"3\"/><line x1=\"80\" y1=\"54\" x2=\"80\" y2=\"86\" stroke=\"#166534\" stroke-width=\"3\"/>"],
    ["stage_platform","Platform & Stage (Raised Podium)","social","platform stage raised deck podium terrace steps","<rect x=\"20\" y=\"64\" width=\"80\" height=\"22\" rx=\"4\" fill=\"#93c5fd\" stroke=\"#1d4ed8\" stroke-width=\"2.5\"/><rect x=\"36\" y=\"48\" width=\"48\" height=\"16\" rx=\"3\" fill=\"#dbeafe\" stroke=\"#2563eb\" stroke-width=\"2\"/><line x1=\"60\" y1=\"48\" x2=\"60\" y2=\"26\" stroke=\"#334155\" stroke-width=\"3\"/><circle cx=\"60\" cy=\"24\" r=\"6\" fill=\"#f59e0b\"/>"],
    ["mail_post","Mail & Post (Envelope + Mailbox)","social","mail post letter envelope delivery parcel stamp","<rect x=\"22\" y=\"34\" width=\"76\" height=\"50\" rx=\"6\" fill=\"#fef3c7\" stroke=\"#d97706\" stroke-width=\"2.5\"/><polyline points=\"22,36 60,64 98,36\" fill=\"none\" stroke=\"#b45309\" stroke-width=\"2.5\"/>"],
    ["skill_badge","Skill & Mastery (Trophy Star)","social","skill master mastery expert talent craft ability","<polygon points=\"60,20 71,44 96,47 78,65 82,90 60,78 38,90 42,65 24,47 49,44\" fill=\"#fde047\" stroke=\"#ca8a04\" stroke-width=\"2.5\"/><circle cx=\"60\" cy=\"57\" r=\"11\" fill=\"#f97316\"/>"],
    ["law_gavel","Lawyer & Court (Judge Gavel)","social","lawyer court legal judge trial rule justice","<rect x=\"34\" y=\"28\" width=\"40\" height=\"20\" rx=\"4\" fill=\"#b45309\" stroke=\"#78350f\" stroke-width=\"2.5\" transform=\"rotate(-25 54 38)\"/><line x1=\"56\" y1=\"42\" x2=\"88\" y2=\"74\" stroke=\"#92400e\" stroke-width=\"7\" stroke-linecap=\"round\"/><rect x=\"24\" y=\"78\" width=\"52\" height=\"10\" rx=\"3\" fill=\"#cbd5e1\" stroke=\"#334155\" stroke-width=\"2\"/>"],
    ["athlete_runner","Athlete & Sport (Sprint Track)","social","athlete sport race sprint track run runner stadium","<circle cx=\"68\" cy=\"28\" r=\"9\" fill=\"#fb923c\" stroke=\"#c2410c\" stroke-width=\"2\"/><path d=\"M44,58 L64,42 L78,52 M60,44 L50,74 L32,80 M56,64 L76,72 L86,86\" fill=\"none\" stroke=\"#1d4ed8\" stroke-width=\"5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>"],
    ["oath_promise","Oath & Promise (Sealed Scroll)","social","oath promise pledge swear vow treaty contract","<rect x=\"30\" y=\"24\" width=\"60\" height=\"68\" rx=\"8\" fill=\"#fefce8\" stroke=\"#ca8a04\" stroke-width=\"2.5\"/><line x1=\"42\" y1=\"40\" x2=\"78\" y2=\"40\" stroke=\"#713f12\" stroke-width=\"2.5\"/><line x1=\"42\" y1=\"54\" x2=\"74\" y2=\"54\" stroke=\"#713f12\" stroke-width=\"2.5\"/><circle cx=\"70\" cy=\"74\" r=\"10\" fill=\"#dc2626\" stroke=\"#991b1b\" stroke-width=\"2\"/>"],
    ["rank_chevrons","Rank & Order (Triple Chevrons)","math","rank order tier level grade status hierarchy","<polyline points=\"32,42 60,26 88,42\" fill=\"none\" stroke=\"#2563eb\" stroke-width=\"6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><polyline points=\"32,62 60,46 88,62\" fill=\"none\" stroke=\"#2563eb\" stroke-width=\"6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><polyline points=\"32,82 60,66 88,82\" fill=\"none\" stroke=\"#2563eb\" stroke-width=\"6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>"],
    ["exhibit_display","Exhibit & Museum (Display Frame)","social","exhibit display museum gallery show present statue","<rect x=\"24\" y=\"24\" width=\"72\" height=\"50\" rx=\"4\" fill=\"#f8fafc\" stroke=\"#334155\" stroke-width=\"3\"/><rect x=\"34\" y=\"34\" width=\"52\" height=\"30\" fill=\"#bae6fd\" stroke=\"#0284c7\" stroke-width=\"2\"/><line x1=\"44\" y1=\"74\" x2=\"40\" y2=\"90\" stroke=\"#475569\" stroke-width=\"4\"/><line x1=\"76\" y1=\"74\" x2=\"80\" y2=\"90\" stroke=\"#475569\" stroke-width=\"4\"/>"],
    ["silence_mute","Silent & Mute (Crossed Speaker)","ela","silent hush quiet mute stillness calm pause","<polygon points=\"28,48 44,48 64,30 64,82 44,64 28,64\" fill=\"#cbd5e1\" stroke=\"#334155\" stroke-width=\"2.5\"/><line x1=\"74\" y1=\"44\" x2=\"94\" y2=\"68\" stroke=\"#dc2626\" stroke-width=\"4\" stroke-linecap=\"round\"/><line x1=\"94\" y1=\"44\" x2=\"74\" y2=\"68\" stroke=\"#dc2626\" stroke-width=\"4\" stroke-linecap=\"round\"/>"],
    ["reveal_curtain","Reveal & Curtains (Parted Stage)","ela","reveal curtain scene uncover show open expose","<rect x=\"22\" y=\"24\" width=\"76\" height=\"62\" rx=\"4\" fill=\"#fef08a\" stroke=\"#ca8a04\" stroke-width=\"2\"/><path d=\"M22,24 Q42,52 22,86 Z\" fill=\"#dc2626\" stroke=\"#991b1b\" stroke-width=\"2\"/><path d=\"M98,24 Q78,52 98,86 Z\" fill=\"#dc2626\" stroke=\"#991b1b\" stroke-width=\"2\"/><circle cx=\"60\" cy=\"56\" r=\"10\" fill=\"#2563eb\"/>"],
    ["unity_circle","United & Cooperation (Linked Circle)","social","united unity bond join fellowship group team club","<circle cx=\"60\" cy=\"56\" r=\"28\" fill=\"none\" stroke=\"#0ea5e9\" stroke-width=\"6\"/><circle cx=\"60\" cy=\"28\" r=\"8\" fill=\"#f97316\"/><circle cx=\"36\" cy=\"70\" r=\"8\" fill=\"#10b981\"/><circle cx=\"84\" cy=\"70\" r=\"8\" fill=\"#6366f1\"/>"],
    ["suspense_cliff","Cliff & Suspense (Edge Overlook)","ela","cliff suspense edge ledge dramatic peak drop","<polygon points=\"20,88 20,42 74,42 58,88\" fill=\"#94a3b8\" stroke=\"#334155\" stroke-width=\"2.5\"/><path d=\"M62,42 L74,42\" stroke=\"#dc2626\" stroke-width=\"4\"/><circle cx=\"84\" cy=\"30\" r=\"7\" fill=\"#fde047\" stroke=\"#ca8a04\" stroke-width=\"2\"/>"],
    ["technique_gears","Technique & Machine (Meshed Gears)","science","technique machine mechanical gear engine process","<circle cx=\"44\" cy=\"52\" r=\"20\" fill=\"#cbd5e1\" stroke=\"#334155\" stroke-width=\"3\" stroke-dasharray=\"7 4\"/><circle cx=\"44\" cy=\"52\" r=\"7\" fill=\"#ffffff\" stroke=\"#334155\" stroke-width=\"2\"/><circle cx=\"78\" cy=\"64\" r=\"16\" fill=\"#fed7aa\" stroke=\"#c2410c\" stroke-width=\"3\" stroke-dasharray=\"6 4\"/><circle cx=\"78\" cy=\"64\" r=\"6\" fill=\"#ffffff\" stroke=\"#c2410c\" stroke-width=\"2\"/>"],
    ["rope_knot","Rope & Tie (Tied Cord Loop)","ela","rope cord knot tie bind chain wire twine","<path d=\"M22,56 C38,32 58,80 60,56 C62,32 82,80 98,56\" fill=\"none\" stroke=\"#b45309\" stroke-width=\"7\" stroke-linecap=\"round\"/><circle cx=\"60\" cy=\"56\" r=\"11\" fill=\"none\" stroke=\"#78350f\" stroke-width=\"5\"/>"],
    ["sword_blade","Sword & Warrior (Crossed Hilt)","social","sword blade knight warrior guard weapon lance","<polygon points=\"60,18 66,28 65,68 55,68 54,28\" fill=\"#e2e8f0\" stroke=\"#475569\" stroke-width=\"2\"/><rect x=\"44\" y=\"68\" width=\"32\" height=\"7\" rx=\"3\" fill=\"#ca8a04\"/><rect x=\"57\" y=\"75\" width=\"6\" height=\"16\" rx=\"2\" fill=\"#78350f\"/>"],
    ["lab_flasks","Lab & Experiment (Bench Beakers)","science","lab laboratory chemical test solution trial mixture","<polygon points=\"36,34 52,34 62,82 26,82\" fill=\"#bae6fd\" stroke=\"#0284c7\" stroke-width=\"2.5\"/><rect x=\"38\" y=\"24\" width=\"12\" height=\"10\" fill=\"#e2e8f0\" stroke=\"#475569\" stroke-width=\"2\"/><rect x=\"68\" y=\"40\" width=\"22\" height=\"42\" rx=\"4\" fill=\"#bbf7d0\" stroke=\"#15803d\" stroke-width=\"2.5\"/>"],
    ["box_crate","Box & Carton (3D Cube Crate)","math","box crate carton package container bin chest bag","<rect x=\"28\" y=\"40\" width=\"48\" height=\"44\" fill=\"#fed7aa\" stroke=\"#9a3412\" stroke-width=\"2.5\"/><polygon points=\"28,40 44,26 92,26 76,40\" fill=\"#fdba74\" stroke=\"#9a3412\" stroke-width=\"2.5\"/><polygon points=\"76,40 92,26 92,70 76,84\" fill=\"#fb923c\" stroke=\"#9a3412\" stroke-width=\"2.5\"/>"],
    ["kitchen_pot","Kitchen & Cooking (Simmering Pot)","science","kitchen boil cook pot supper meal recipe","<rect x=\"30\" y=\"44\" width=\"60\" height=\"40\" rx=\"8\" fill=\"#cbd5e1\" stroke=\"#334155\" stroke-width=\"2.5\"/><rect x=\"20\" y=\"50\" width=\"10\" height=\"8\" rx=\"3\" fill=\"#475569\"/><rect x=\"90\" y=\"50\" width=\"10\" height=\"8\" rx=\"3\" fill=\"#475569\"/><path d=\"M46,34 Q52,24 46,18 M60,34 Q66,24 60,18 M74,34 Q80,24 74,18\" fill=\"none\" stroke=\"#94a3b8\" stroke-width=\"2.5\" stroke-linecap=\"round\"/>"],
    ["cinema_reel","Cinema & Film (Film Strip Frames)","ela","cinema film video movie scene camera theater screen","<rect x=\"22\" y=\"34\" width=\"76\" height=\"46\" rx=\"4\" fill=\"#1e293b\" stroke=\"#0f172a\" stroke-width=\"2\"/><rect x=\"34\" y=\"42\" width=\"22\" height=\"30\" rx=\"2\" fill=\"#38bdf8\"/><rect x=\"64\" y=\"42\" width=\"22\" height=\"30\" rx=\"2\" fill=\"#fde047\"/>"],
    ["jazz_notes","Jazz & Song (Musical Notes)","ela","jazz song tune rhythm melody band whistle choir","<circle cx=\"42\" cy=\"74\" r=\"9\" fill=\"#6366f1\"/><circle cx=\"74\" cy=\"68\" r=\"9\" fill=\"#ec4899\"/><line x1=\"50\" y1=\"74\" x2=\"50\" y2=\"30\" stroke=\"#312e81\" stroke-width=\"3.5\"/><line x1=\"82\" y1=\"68\" x2=\"82\" y2=\"24\" stroke=\"#831843\" stroke-width=\"3.5\"/><polygon points=\"48,26 84,20 84,30 48,36\" fill=\"#4338ca\"/>"],
    ["marble_sphere","Marble & Gem (Glossy Stone)","science","marble stone jewel amber gem mineral crystal rock","<circle cx=\"60\" cy=\"56\" r=\"28\" fill=\"#38bdf8\" stroke=\"#0369a1\" stroke-width=\"2.5\"/><path d=\"M42,48 Q56,36 74,48 Q58,64 42,48 Z\" fill=\"#fef08a\"/><circle cx=\"48\" cy=\"40\" r=\"5\" fill=\"#ffffff\"/>"],
    ["light_beam","Beam & Flash (Bright Ray Cone)","science","beam flash spark shine spotlight laser ray illuminate","<rect x=\"20\" y=\"48\" width=\"24\" height=\"16\" rx=\"4\" fill=\"#334155\"/><polygon points=\"44,48 98,28 98,84 44,64\" fill=\"#fef08a\" opacity=\"0.85\" stroke=\"#eab308\" stroke-width=\"2\"/>"],
    ["drain_funnel","Drain & Funnel (Liquid Pour)","science","drain funnel pour flow liquid filter spill drip","<polygon points=\"24,26 96,26 68,58 52,58\" fill=\"#bae6fd\" stroke=\"#0284c7\" stroke-width=\"2.5\"/><rect x=\"54\" y=\"58\" width=\"12\" height=\"26\" fill=\"#bae6fd\" stroke=\"#0284c7\" stroke-width=\"2\"/><circle cx=\"60\" cy=\"91\" r=\"4\" fill=\"#0284c7\"/>"],
    ["gauge_dial","Gauge & Meter (Dial Indicator)","math","gauge meter dial speed level weight scale","<circle cx=\"60\" cy=\"60\" r=\"30\" fill=\"#f8fafc\" stroke=\"#334155\" stroke-width=\"3\"/><path d=\"M36,60 A24,24 0 0,1 84,60\" fill=\"none\" stroke=\"#16a34a\" stroke-width=\"6\"/><line x1=\"60\" y1=\"60\" x2=\"77\" y2=\"41\" stroke=\"#dc2626\" stroke-width=\"3.5\" stroke-linecap=\"round\"/><circle cx=\"60\" cy=\"60\" r=\"5\" fill=\"#0f172a\"/>"],
    ["polar_ice","Polar & Arctic (Iceberg Peaks)","science","polar arctic ice glacier cold freeze tundra winter","<rect x=\"18\" y=\"64\" width=\"84\" height=\"22\" fill=\"#0284c7\"/><polygon points=\"24,64 46,24 64,46 78,28 96,64\" fill=\"#e0f2fe\" stroke=\"#0369a1\" stroke-width=\"2.5\"/>"],
    ["tropical_palm","Tropical & Island (Palm + Sun)","science","tropical palm jungle rainforest island beach coast","<path d=\"M58,86 Q56,62 60,42\" fill=\"none\" stroke=\"#92400e\" stroke-width=\"7\" stroke-linecap=\"round\"/><path d=\"M60,42 Q34,30 26,44 Q44,44 60,42 Q84,26 94,42 Q76,44 60,42\" fill=\"#22c55e\" stroke=\"#15803d\" stroke-width=\"2\"/><circle cx=\"84\" cy=\"24\" r=\"8\" fill=\"#fde047\"/>"],
    ["fracture_bone","Fracture & Break (Split Bone)","science","fracture break crack split skeleton injured hurt","<rect x=\"24\" y=\"48\" width=\"32\" height=\"16\" rx=\"6\" fill=\"#f8fafc\" stroke=\"#475569\" stroke-width=\"2.5\"/><rect x=\"64\" y=\"48\" width=\"32\" height=\"16\" rx=\"6\" fill=\"#f8fafc\" stroke=\"#475569\" stroke-width=\"2.5\"/><path d=\"M58,36 L64,48 L56,62 L62,74\" fill=\"none\" stroke=\"#dc2626\" stroke-width=\"3\" stroke-linecap=\"round\"/>"],
    ["overlap_rings","Overlap & Shared (Two Circles)","math","overlap shared common intersection blend mix","<circle cx=\"46\" cy=\"56\" r=\"24\" fill=\"#93c5fd\" opacity=\"0.65\" stroke=\"#1d4ed8\" stroke-width=\"2.5\"/><circle cx=\"74\" cy=\"56\" r=\"24\" fill=\"#fca5a5\" opacity=\"0.65\" stroke=\"#b91c1c\" stroke-width=\"2.5\"/>"],
    ["loop_ring","Loop & Cycle (Circular Ring)","math","loop ring coil curl roll twist spin whirl","<circle cx=\"60\" cy=\"56\" r=\"26\" fill=\"none\" stroke=\"#7c3aed\" stroke-width=\"9\"/><circle cx=\"60\" cy=\"56\" r=\"14\" fill=\"none\" stroke=\"#ddd6fe\" stroke-width=\"2\"/>"],
    ["chunk_block","Chunk & Slab (Heavy Block)","math","chunk slab lump block piece solid weight brick","<rect x=\"26\" y=\"34\" width=\"68\" height=\"46\" rx=\"8\" fill=\"#d97706\" stroke=\"#78350f\" stroke-width=\"3\"/><line x1=\"26\" y1=\"54\" x2=\"94\" y2=\"54\" stroke=\"#78350f\" stroke-width=\"2\"/>"],
    ["paper_clip","Clip & Fastener (Wire Loop)","ela","clip fastener pin attach hook bind join","<path d=\"M44,34 L44,74 A12,12 0 0,0 68,74 L68,28 A8,8 0 0,0 52,28 L52,66 A4,4 0 0,0 60,66 L60,38\" fill=\"none\" stroke=\"#475569\" stroke-width=\"4\" stroke-linecap=\"round\"/>"],
    ["magic_wand","Magic & Wonder (Sparkling Wand)","ela","magic enchanted wonder miracle dream spell charm","<line x1=\"28\" y1=\"84\" x2=\"72\" y2=\"40\" stroke=\"#4c1d95\" stroke-width=\"7\" stroke-linecap=\"round\"/><polygon points=\"78,22 82,32 92,32 84,38 87,48 78,42 69,48 72,38 64,32 74,32\" fill=\"#fde047\" stroke=\"#ca8a04\" stroke-width=\"2\"/>"],
    ["crown_king","King & Queen (Royal Crown)","social","king queen royal crown throne kingdom prince princess ruler","<polygon points=\"24,78 24,38 42,56 60,28 78,56 96,38 96,78\" fill=\"#facc15\" stroke=\"#b45309\" stroke-width=\"2.5\"/><rect x=\"24\" y=\"72\" width=\"72\" height=\"10\" rx=\"2\" fill=\"#ca8a04\"/>"],
    ["sky_clouds","Sky & Breeze (Soft Clouds)","science","sky heaven cloud clouds airy dawn horizon twilight","<rect x=\"18\" y=\"20\" width=\"84\" height=\"68\" rx=\"12\" fill=\"#bae6fd\"/><circle cx=\"48\" cy=\"54\" r=\"16\" fill=\"#ffffff\"/><circle cx=\"68\" cy=\"52\" r=\"18\" fill=\"#ffffff\"/><rect x=\"34\" y=\"54\" width=\"52\" height=\"16\" rx=\"8\" fill=\"#ffffff\"/>"],
    ["sea_horizon","Sea & Shore (Rolling Coast)","science","sea ocean coast bay shore wave waves harbor tide beach","<rect x=\"18\" y=\"22\" width=\"84\" height=\"36\" fill=\"#fef3c7\"/><path d=\"M18,58 Q38,48 60,58 T102,58 L102,88 L18,88 Z\" fill=\"#0284c7\"/><path d=\"M22,72 Q42,64 60,72 T98,72\" fill=\"none\" stroke=\"#bae6fd\" stroke-width=\"3\" stroke-linecap=\"round\"/>"],
    ["breath_lungs","Breath & Airway (Inhale Lungs)","science","breath breathe inhale gasp sigh yawn smell","<rect x=\"56\" y=\"20\" width=\"8\" height=\"24\" fill=\"#94a3b8\"/><path d=\"M56,42 Q32,42 28,68 Q28,84 44,84 Q56,84 56,64 Z\" fill=\"#fda4af\" stroke=\"#be123c\" stroke-width=\"2\"/><path d=\"M64,42 Q88,42 92,68 Q92,84 76,84 Q64,84 64,64 Z\" fill=\"#fda4af\" stroke=\"#be123c\" stroke-width=\"2\"/>"],
    ["mind_gears","Mind & Sense (Head Outline + Spark)","ela","mind sense mental imagine suppose wonder reckon recall","<circle cx=\"60\" cy=\"52\" r=\"28\" fill=\"#e0e7ff\" stroke=\"#4338ca\" stroke-width=\"2.5\"/><path d=\"M48,54 Q60,36 72,54\" fill=\"none\" stroke=\"#f59e0b\" stroke-width=\"4\" stroke-linecap=\"round\"/><circle cx=\"60\" cy=\"58\" r=\"7\" fill=\"#fde047\" stroke=\"#ca8a04\" stroke-width=\"2\"/>"],
    ["cold_snowflake","Cold & Frost (Crystal Snowflake)","science","cold chill freeze frost icy winter chill shiver cool","<line x1=\"60\" y1=\"22\" x2=\"60\" y2=\"90\" stroke=\"#0284c7\" stroke-width=\"4\" stroke-linecap=\"round\"/><line x1=\"30\" y1=\"39\" x2=\"90\" y2=\"73\" stroke=\"#0284c7\" stroke-width=\"4\" stroke-linecap=\"round\"/><line x1=\"90\" y1=\"39\" x2=\"30\" y2=\"73\" stroke=\"#0284c7\" stroke-width=\"4\" stroke-linecap=\"round\"/><circle cx=\"60\" cy=\"56\" r=\"8\" fill=\"#e0f2fe\" stroke=\"#0369a1\" stroke-width=\"2\"/>"],
    ["bare_branch","Bare & Empty (Winter Twig)","science","bare naked plain simple empty branch stick wooden","<line x1=\"24\" y1=\"78\" x2=\"94\" y2=\"34\" stroke=\"#78350f\" stroke-width=\"6\" stroke-linecap=\"round\"/><line x1=\"56\" y1=\"58\" x2=\"46\" y2=\"32\" stroke=\"#78350f\" stroke-width=\"4\" stroke-linecap=\"round\"/><line x1=\"72\" y1=\"48\" x2=\"88\" y2=\"56\" stroke=\"#78350f\" stroke-width=\"4\" stroke-linecap=\"round\"/>"],
    ["mixed_bowl","Mixed & Blends (Swirled Dots)","science","mixed blend swirl stir bowl assorted combined","<path d=\"M24,52 Q24,84 60,84 Q96,84 96,52 Z\" fill=\"#fef3c7\" stroke=\"#d97706\" stroke-width=\"2.5\"/><circle cx=\"44\" cy=\"48\" r=\"8\" fill=\"#ef4444\"/><circle cx=\"60\" cy=\"45\" r=\"8\" fill=\"#22c55e\"/><circle cx=\"76\" cy=\"48\" r=\"8\" fill=\"#3b82f6\"/>"],
    ["amaze_burst","Amazement & Surprise (Starburst)","ela","amazement amazing surprise shock startled astonishment wow","<polygon points=\"60,18 68,42 94,32 76,54 96,70 70,70 76,92 60,74 44,92 50,70 24,70 44,54 26,32 52,42\" fill=\"#fef08a\" stroke=\"#f59e0b\" stroke-width=\"2.5\"/><text x=\"60\" y=\"62\" text-anchor=\"middle\" font-size=\"14\" font-weight=\"900\" fill=\"#9a3412\">WOW</text>"],
    ["chosen_ribbon","Chosen & Prize (Blue Award Ribbon)","social","chosen select pick prize win victory honor honour","<circle cx=\"60\" cy=\"44\" r=\"20\" fill=\"#3b82f6\" stroke=\"#1d4ed8\" stroke-width=\"2.5\"/><polygon points=\"48,60 40,90 54,80 60,92\" fill=\"#ef4444\"/><polygon points=\"72,60 80,90 66,80 60,92\" fill=\"#ef4444\"/><circle cx=\"60\" cy=\"44\" r=\"9\" fill=\"#fde047\"/>"],
    ["allied_flags","Allied & Pact (Crossed Flags)","social","allied ally united partner truce treaty","<line x1=\"34\" y1=\"86\" x2=\"72\" y2=\"28\" stroke=\"#334155\" stroke-width=\"4\"/><polygon points=\"64,40 94,34 86,54 56,54\" fill=\"#22c55e\" stroke=\"#15803d\" stroke-width=\"2\"/><line x1=\"86\" y1=\"86\" x2=\"48\" y2=\"28\" stroke=\"#334155\" stroke-width=\"4\"/><polygon points=\"56,40 26,34 34,54 64,54\" fill=\"#3b82f6\" stroke=\"#1d4ed8\" stroke-width=\"2\"/>"],
    ["fidelity_anchor","Fidelity & Loyal (Steadfast Anchor)","social","fidelity loyal firm firmly steady steadfast abide","<circle cx=\"60\" cy=\"28\" r=\"8\" fill=\"none\" stroke=\"#1e293b\" stroke-width=\"4\"/><line x1=\"60\" y1=\"36\" x2=\"60\" y2=\"80\" stroke=\"#1e293b\" stroke-width=\"5\"/><line x1=\"40\" y1=\"48\" x2=\"80\" y2=\"48\" stroke=\"#1e293b\" stroke-width=\"4\"/><path d=\"M32,68 Q60,92 88,68\" fill=\"none\" stroke=\"#1e293b\" stroke-width=\"5\" stroke-linecap=\"round\"/>"],
    ["compel_push","Compel & Drive (Forceful Arrows)","science","compel push force drive shove thrust urge","<rect x=\"24\" y=\"44\" width=\"24\" height=\"24\" rx=\"4\" fill=\"#94a3b8\" stroke=\"#334155\" stroke-width=\"2.5\"/><line x1=\"52\" y1=\"56\" x2=\"84\" y2=\"56\" stroke=\"#dc2626\" stroke-width=\"6\" stroke-linecap=\"round\"/><polygon points=\"94,56 78,44 78,68\" fill=\"#dc2626\"/>"],
    ["objective_bullseye","Objective & Goal (Centered Dart)","social","objective goal aim target plan intention purpose","<circle cx=\"60\" cy=\"56\" r=\"28\" fill=\"#dbeafe\" stroke=\"#1d4ed8\" stroke-width=\"2.5\"/><circle cx=\"60\" cy=\"56\" r=\"16\" fill=\"#ffffff\" stroke=\"#2563eb\" stroke-width=\"2\"/><circle cx=\"60\" cy=\"56\" r=\"7\" fill=\"#dc2626\"/>"],
    ["assign_clipboard","Assign & Task (Task Clipboard)","social","assign task chore duty role checklist job application","<rect x=\"28\" y=\"28\" width=\"64\" height=\"62\" rx=\"6\" fill=\"#fef3c7\" stroke=\"#b45309\" stroke-width=\"2.5\"/><rect x=\"44\" y=\"20\" width=\"32\" height=\"14\" rx=\"4\" fill=\"#64748b\"/><line x1=\"40\" y1=\"48\" x2=\"80\" y2=\"48\" stroke=\"#475569\" stroke-width=\"3\"/><line x1=\"40\" y1=\"62\" x2=\"80\" y2=\"62\" stroke=\"#475569\" stroke-width=\"3\"/><line x1=\"40\" y1=\"76\" x2=\"68\" y2=\"76\" stroke=\"#475569\" stroke-width=\"3\"/>"],
    ["arrangement_grid","Arrangement & Pattern (Organized Grid)","math","arrangement organize layout grid structure composition array","<rect x=\"26\" y=\"28\" width=\"20\" height=\"20\" rx=\"3\" fill=\"#60a5fa\"/><rect x=\"50\" y=\"28\" width=\"20\" height=\"20\" rx=\"3\" fill=\"#34d399\"/><rect x=\"74\" y=\"28\" width=\"20\" height=\"20\" rx=\"3\" fill=\"#fbbf24\"/><rect x=\"26\" y=\"52\" width=\"20\" height=\"20\" rx=\"3\" fill=\"#fbbf24\"/><rect x=\"50\" y=\"52\" width=\"20\" height=\"20\" rx=\"3\" fill=\"#60a5fa\"/><rect x=\"74\" y=\"52\" width=\"20\" height=\"20\" rx=\"3\" fill=\"#34d399\"/>"],
    ["convenient_bolt","Convenient & Quick (Fast Spark)","social","convenient quick handy smooth instant rapid easy","<circle cx=\"60\" cy=\"56\" r=\"30\" fill=\"#fef9c3\" stroke=\"#ca8a04\" stroke-width=\"2.5\"/><polygon points=\"64,28 44,58 58,58 52,84 78,52 62,52\" fill=\"#eab308\" stroke=\"#a16207\" stroke-width=\"1.5\"/>"],
    ["osmosis","Osmosis (Water Across Membrane)","science","osmosis water membrane cell diffusion balance","<rect x=\"20\" y=\"24\" width=\"80\" height=\"60\" rx=\"6\" fill=\"#e0f2fe\" stroke=\"#0284c7\" stroke-width=\"2\"/><line x1=\"60\" y1=\"24\" x2=\"60\" y2=\"84\" stroke=\"#0f766e\" stroke-width=\"4\" stroke-dasharray=\"5 4\"/><circle cx=\"36\" cy=\"42\" r=\"6\" fill=\"#0284c7\"/><circle cx=\"42\" cy=\"66\" r=\"6\" fill=\"#0284c7\"/><circle cx=\"80\" cy=\"54\" r=\"6\" fill=\"#0284c7\"/><path d=\"M48,54 L72,54\" stroke=\"#be123c\" stroke-width=\"3\"/><polygon points=\"74,54 66,49 66,59\" fill=\"#be123c\"/>"],
    ["biosphere","Biosphere (Living Earth Zone)","science","biosphere earth life land ocean sky ecosystem","<circle cx=\"60\" cy=\"54\" r=\"32\" fill=\"#bae6fd\" stroke=\"#0284c7\" stroke-width=\"2.5\"/><path d=\"M34,54 Q52,32 76,46 Q68,72 40,70 Z\" fill=\"#22c55e\" stroke=\"#15803d\" stroke-width=\"2\"/><circle cx=\"60\" cy=\"54\" r=\"37\" fill=\"none\" stroke=\"#16a34a\" stroke-width=\"2\" stroke-dasharray=\"5 3\"/>"],
    ["hydrosphere","Hydrosphere (Earth Water Cycles)","science","hydrosphere ocean river glacier water earth","<circle cx=\"60\" cy=\"54\" r=\"32\" fill=\"#0284c7\" stroke=\"#0369a1\" stroke-width=\"2.5\"/><path d=\"M34,58 Q48,48 62,58 T88,58\" fill=\"none\" stroke=\"#e0f2fe\" stroke-width=\"3.5\" stroke-linecap=\"round\"/><polygon points=\"42,36 60,26 78,36\" fill=\"#e0f2fe\"/>"],
    ["lithosphere","Lithosphere (Crust & Upper Mantle)","science","lithosphere crust rock tectonic mantle earth","<rect x=\"22\" y=\"34\" width=\"76\" height=\"16\" rx=\"3\" fill=\"#78716c\" stroke=\"#44403c\" stroke-width=\"2\"/><rect x=\"22\" y=\"50\" width=\"76\" height=\"22\" rx=\"3\" fill=\"#b45309\" stroke=\"#78350f\" stroke-width=\"2\"/><rect x=\"22\" y=\"72\" width=\"76\" height=\"14\" rx=\"3\" fill=\"#ef4444\"/>"],
    ["aurora","Aurora (Polar Light Ribbons)","science","aurora sky polar north glow night magnetic","<rect x=\"20\" y=\"22\" width=\"80\" height=\"64\" rx=\"8\" fill=\"#0f172a\"/><path d=\"M26,64 Q44,28 60,52 T94,30\" fill=\"none\" stroke=\"#22c55e\" stroke-width=\"6\" stroke-linecap=\"round\" opacity=\"0.85\"/><path d=\"M28,72 Q48,42 64,62 T92,42\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"4\" stroke-linecap=\"round\" opacity=\"0.85\"/>"],
    ["autotroph","Autotroph (Makes Own Food)","science","autotroph producer plant sunlight photosynthesis","<circle cx=\"30\" cy=\"30\" r=\"10\" fill=\"#fde047\" stroke=\"#ca8a04\" stroke-width=\"2\"/><line x1=\"38\" y1=\"38\" x2=\"52\" y2=\"50\" stroke=\"#ca8a04\" stroke-width=\"3\"/><path d=\"M40,74 Q58,40 84,54 Q74,80 40,74 Z\" fill=\"#22c55e\" stroke=\"#15803d\" stroke-width=\"2.5\"/>"],
    ["heterotroph","Heterotroph (Eats Other Food)","science","heterotroph consumer animal eat feed energy","<circle cx=\"42\" cy=\"58\" r=\"16\" fill=\"#22c55e\"/><path d=\"M62,58 L78,58\" stroke=\"#475569\" stroke-width=\"3\"/><polygon points=\"82,58 74,52 74,64\" fill=\"#475569\"/><rect x=\"74\" y=\"42\" width=\"24\" height=\"32\" rx=\"8\" fill=\"#fb923c\" stroke=\"#c2410c\" stroke-width=\"2\"/>"],
    ["genotype","Genotype (Gene Allele Code)","science","genotype alleles DNA genetics gene code","<rect x=\"26\" y=\"34\" width=\"30\" height=\"42\" rx=\"6\" fill=\"#dbeafe\" stroke=\"#1d4ed8\" stroke-width=\"2.5\"/><rect x=\"64\" y=\"34\" width=\"30\" height=\"42\" rx=\"6\" fill=\"#ede9fe\" stroke=\"#6d28d9\" stroke-width=\"2.5\"/><text x=\"41\" y=\"61\" text-anchor=\"middle\" font-size=\"18\" font-weight=\"800\" fill=\"#1e40af\">B</text><text x=\"79\" y=\"61\" text-anchor=\"middle\" font-size=\"18\" font-weight=\"800\" fill=\"#5b21b6\">b</text>"],
    ["phenotype","Phenotype (Visible Trait)","science","phenotype physical observable trait color height","<circle cx=\"40\" cy=\"54\" r=\"16\" fill=\"#7c3aed\" stroke=\"#4c1d95\" stroke-width=\"2.5\"/><circle cx=\"80\" cy=\"54\" r=\"16\" fill=\"#f8fafc\" stroke=\"#475569\" stroke-width=\"2.5\"/><path d=\"M24,84 L96,84\" stroke=\"#15803d\" stroke-width=\"3\"/>"],
    ["diffraction","Diffraction (Waves Bend & Spread)","science","diffraction slit wave light sound bend spread","<line x1=\"46\" y1=\"22\" x2=\"46\" y2=\"44\" stroke=\"#334155\" stroke-width=\"5\"/><line x1=\"46\" y1=\"64\" x2=\"46\" y2=\"86\" stroke=\"#334155\" stroke-width=\"5\"/><line x1=\"24\" y1=\"34\" x2=\"24\" y2=\"74\" stroke=\"#0284c7\" stroke-width=\"2.5\"/><line x1=\"34\" y1=\"34\" x2=\"34\" y2=\"74\" stroke=\"#0284c7\" stroke-width=\"2.5\"/><path d=\"M56,42 A14,14 0 0,1 56,66 M66,34 A22,22 0 0,1 66,74 M76,26 A30,30 0 0,1 76,82\" fill=\"none\" stroke=\"#2563eb\" stroke-width=\"2.5\"/>"],
    ["hypotenuse","Hypotenuse (Longest Right Side)","math","hypotenuse right triangle geometry pythagorean side","<polygon points=\"28,82 28,28 92,82\" fill=\"#dbeafe\" stroke=\"#334155\" stroke-width=\"2.5\"/><rect x=\"28\" y=\"70\" width=\"12\" height=\"12\" fill=\"none\" stroke=\"#334155\" stroke-width=\"2\"/><line x1=\"28\" y1=\"28\" x2=\"92\" y2=\"82\" stroke=\"#dc2626\" stroke-width=\"5\" stroke-linecap=\"round\"/>"],
    ["scalene","Scalene Triangle (Three Unequal Sides)","math","scalene triangle sides angles unequal geometry","<polygon points=\"24,82 42,26 98,74\" fill=\"#fef3c7\" stroke=\"#b45309\" stroke-width=\"3\"/><line x1=\"30\" y1=\"52\" x2=\"36\" y2=\"54\" stroke=\"#dc2626\" stroke-width=\"2.5\"/><line x1=\"66\" y1=\"46\" x2=\"71\" y2=\"42\" stroke=\"#1d4ed8\" stroke-width=\"2.5\"/><line x1=\"70\" y1=\"50\" x2=\"75\" y2=\"46\" stroke=\"#1d4ed8\" stroke-width=\"2.5\"/>"],
    ["tessellation","Tessellation (No-Gap Shape Tile)","math","tessellation tile pattern hexagons mosaic fit","<polygon points=\"38,34 52,26 66,34 66,50 52,58 38,50\" fill=\"#93c5fd\" stroke=\"#1d4ed8\" stroke-width=\"2\"/><polygon points=\"66,34 80,26 94,34 94,50 80,58 66,50\" fill=\"#fde68a\" stroke=\"#b45309\" stroke-width=\"2\"/><polygon points=\"52,58 66,50 80,58 80,74 66,82 52,74\" fill=\"#a7f3d0\" stroke=\"#047857\" stroke-width=\"2\"/>"],
    ["polynomial","Polynomial (Multi-Term Expression)","math","polynomial algebra terms exponent variable expression","<rect x=\"18\" y=\"36\" width=\"84\" height=\"38\" rx=\"8\" fill=\"#eef2ff\" stroke=\"#4f46e5\" stroke-width=\"2.5\"/><text x=\"60\" y=\"61\" text-anchor=\"middle\" font-size=\"16\" font-weight=\"800\" fill=\"#312e81\">x^2 + 3x + 2</text>"],
    ["dilation","Dilation (Scale Bigger or Smaller)","math","dilation scale transform similar resize geometry","<polygon points=\"24,78 44,46 64,78\" fill=\"#bfdbfe\" stroke=\"#1d4ed8\" stroke-width=\"2\"/><polygon points=\"42,84 70,26 98,84\" fill=\"none\" stroke=\"#be123c\" stroke-width=\"3\" stroke-dasharray=\"5 3\"/>"],
    ["bicameral","Bicameral Legislature (Two Chambers)","social","bicameral legislature senate house two chambers law","<rect x=\"22\" y=\"34\" width=\"32\" height=\"46\" rx=\"4\" fill=\"#dbeafe\" stroke=\"#1d4ed8\" stroke-width=\"2.5\"/><rect x=\"66\" y=\"34\" width=\"32\" height=\"46\" rx=\"4\" fill=\"#fde68a\" stroke=\"#b45309\" stroke-width=\"2.5\"/><line x1=\"54\" y1=\"56\" x2=\"66\" y2=\"56\" stroke=\"#334155\" stroke-width=\"3\"/>"],
    ["legislative","Legislative Branch (Lawmaking Capitol)","social","legislative branch congress law bill pass statute","<path d=\"M30,78 L90,78 L90,54 L76,54 A16,16 0 0,0 44,54 L30,54 Z\" fill=\"#e2e8f0\" stroke=\"#1e293b\" stroke-width=\"2.5\"/><line x1=\"60\" y1=\"24\" x2=\"60\" y2=\"38\" stroke=\"#1e293b\" stroke-width=\"3\"/><circle cx=\"60\" cy=\"22\" r=\"3\" fill=\"#b45309\"/>"],
    ["embargo","Embargo (Blocked Trade Route)","social","embargo trade stop ban ship barrier tariff","<polygon points=\"26,64 62,64 56,78 32,78\" fill=\"#3b82f6\" stroke=\"#1d4ed8\" stroke-width=\"2\"/><polygon points=\"42,60 42,36 58,48\" fill=\"#f8fafc\" stroke=\"#475569\" stroke-width=\"2\"/><line x1=\"74\" y1=\"36\" x2=\"96\" y2=\"78\" stroke=\"#dc2626\" stroke-width=\"5\"/><line x1=\"96\" y1=\"36\" x2=\"74\" y2=\"78\" stroke=\"#dc2626\" stroke-width=\"5\"/>"],
    ["monologue","Monologue (One Speaker Stage)","ela","monologue speaker speech solo drama theater","<circle cx=\"42\" cy=\"42\" r=\"10\" fill=\"#4f46e5\"/><path d=\"M30,78 Q42,56 54,78\" fill=\"#6366f1\"/><rect x=\"58\" y=\"32\" width=\"42\" height=\"26\" rx=\"8\" fill=\"#fef3c7\" stroke=\"#d97706\" stroke-width=\"2\"/><line x1=\"66\" y1=\"42\" x2=\"92\" y2=\"42\" stroke=\"#92400e\" stroke-width=\"2.5\"/><line x1=\"66\" y1=\"50\" x2=\"86\" y2=\"50\" stroke=\"#92400e\" stroke-width=\"2.5\"/>"],
    ["oxymoron","Oxymoron (Opposite Word Pair)","ela","oxymoron figure speech opposite paradox phrase","<rect x=\"18\" y=\"40\" width=\"38\" height=\"30\" rx=\"6\" fill=\"#0f172a\"/><rect x=\"64\" y=\"40\" width=\"38\" height=\"30\" rx=\"6\" fill=\"#f8fafc\" stroke=\"#334155\" stroke-width=\"2\"/><text x=\"37\" y=\"59\" text-anchor=\"middle\" font-size=\"10\" font-weight=\"800\" fill=\"#ffffff\">HOT</text><text x=\"83\" y=\"59\" text-anchor=\"middle\" font-size=\"10\" font-weight=\"800\" fill=\"#0284c7\">ICE</text>"],
    ["allegory","Allegory (Story & Deeper Meaning)","ela","allegory symbolic story moral civic meaning","<rect x=\"22\" y=\"32\" width=\"32\" height=\"46\" rx=\"4\" fill=\"#fde68a\" stroke=\"#b45309\" stroke-width=\"2\"/><path d=\"M58,55 L70,55\" stroke=\"#334155\" stroke-width=\"3\"/><polygon points=\"74,55 66,50 66,60\" fill=\"#334155\"/><circle cx=\"86\" cy=\"55\" r=\"14\" fill=\"#c7d2fe\" stroke=\"#4338ca\" stroke-width=\"2.5\"/>"],
    ["sonnet","Sonnet (14-Line Formal Poem)","ela","sonnet poem 14 lines rhyme meter stanza","<rect x=\"28\" y=\"24\" width=\"64\" height=\"64\" rx=\"6\" fill=\"#fffbeb\" stroke=\"#b45309\" stroke-width=\"2.5\"/><line x1=\"40\" y1=\"38\" x2=\"80\" y2=\"38\" stroke=\"#78350f\" stroke-width=\"2\"/><line x1=\"40\" y1=\"48\" x2=\"76\" y2=\"48\" stroke=\"#78350f\" stroke-width=\"2\"/><line x1=\"40\" y1=\"58\" x2=\"80\" y2=\"58\" stroke=\"#78350f\" stroke-width=\"2\"/><text x=\"60\" y=\"78\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#be123c\">14 LINES</text>"],
    ["haiku","Haiku (5-7-5 Syllable Poem)","ela","haiku poem three lines syllables nature 5-7-5","<rect x=\"26\" y=\"28\" width=\"68\" height=\"58\" rx=\"6\" fill=\"#ecfdf5\" stroke=\"#047857\" stroke-width=\"2.5\"/><text x=\"60\" y=\"46\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#065f46\">5 beats</text><text x=\"60\" y=\"60\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#047857\">7 beats</text><text x=\"60\" y=\"74\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"800\" fill=\"#065f46\">5 beats</text>"],
    ["soliloquy","Soliloquy (Inner Thoughts Aloud)","ela","soliloquy thoughts solo theater speech character","<circle cx=\"46\" cy=\"68\" r=\"10\" fill=\"#334155\"/><circle cx=\"56\" cy=\"54\" r=\"4\" fill=\"#bae6fd\" stroke=\"#0284c7\" stroke-width=\"1.5\"/><ellipse cx=\"74\" cy=\"36\" rx=\"22\" ry=\"14\" fill=\"#e0f2fe\" stroke=\"#0284c7\" stroke-width=\"2\"/>"],
    ["climate","Climate (Long-Term Weather Pattern)","science","climate weather temperature rainfall region desert","<circle cx=\"38\" cy=\"38\" r=\"12\" fill=\"#facc15\" stroke=\"#ca8a04\" stroke-width=\"2\"/><path d=\"M62,46 Q74,34 88,46 Q94,58 76,58 L58,58 Q50,50 62,46 Z\" fill=\"#cbd5e1\" stroke=\"#475569\" stroke-width=\"2\"/><rect x=\"24\" y=\"68\" width=\"72\" height=\"14\" rx=\"4\" fill=\"#22c55e\"/>"],
    ["magma","Magma (Molten Underground Rock)","science","magma lava crust earth molten heat volcano","<polygon points=\"22,82 48,42 72,42 98,82\" fill=\"#57554e\"/><path d=\"M52,82 L55,44 L65,44 L68,82 Z\" fill=\"#ef4444\"/><ellipse cx=\"60\" cy=\"80\" rx=\"22\" ry=\"8\" fill=\"#f97316\"/>"],
    ["subtrahend","Subtrahend (Number Subtracted)","math","subtrahend subtract difference take away math","<rect x=\"20\" y=\"40\" width=\"24\" height=\"26\" rx=\"4\" fill=\"#e2e8f0\"/><rect x=\"50\" y=\"40\" width=\"24\" height=\"26\" rx=\"4\" fill=\"#fee2e2\" stroke=\"#dc2626\" stroke-width=\"2.5\"/><text x=\"62\" y=\"58\" text-anchor=\"middle\" font-size=\"14\" font-weight=\"800\" fill=\"#b91c1c\">-3</text><rect x=\"80\" y=\"40\" width=\"22\" height=\"26\" rx=\"4\" fill=\"#dcfce7\"/>"],
    ["denouement","Denouement (Story Ending Unravel)","ela","denouement ending plot resolution story conclusion","<path d=\"M22,74 L48,36 L68,58 L98,74\" fill=\"none\" stroke=\"#4f46e5\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"94\" cy=\"74\" r=\"7\" fill=\"#10b981\" stroke=\"#047857\" stroke-width=\"2\"/>"],
    ["asymptote","Asymptote (Line Never Touched)","math","asymptote curve graph approach limit function","<line x1=\"24\" y1=\"76\" x2=\"96\" y2=\"76\" stroke=\"#dc2626\" stroke-width=\"2.5\" stroke-dasharray=\"5 4\"/><path d=\"M28,26 Q42,68 96,72\" fill=\"none\" stroke=\"#2563eb\" stroke-width=\"3.5\"/>"],
    ["pythagorean","Pythagorean Theorem (a^2 + b^2 = c^2)","math","pythagorean theorem right triangle hypotenuse legs","<polygon points=\"32,76 32,36 80,76\" fill=\"#bfdbfe\" stroke=\"#1d4ed8\" stroke-width=\"2.5\"/><text x=\"60\" y=\"96\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"800\" fill=\"#1e40af\">a^2+b^2=c^2</text>"],
    ["cup","Cup (Drinking Cup with Handle)","everyday","cup mug drink water glass container","<path d=\"M30,36 L80,36 L74,84 Q73,90 66,90 L44,90 Q37,90 36,84 Z\" fill=\"#38bdf8\" stroke=\"#0369a1\" stroke-width=\"3\" stroke-linejoin=\"round\"/><ellipse cx=\"55\" cy=\"36\" rx=\"25\" ry=\"6\" fill=\"#bae6fd\" stroke=\"#0369a1\" stroke-width=\"2.5\"/><path d=\"M79,46 C96,46 96,74 75,74\" fill=\"none\" stroke=\"#0369a1\" stroke-width=\"5\" stroke-linecap=\"round\"/>"],
    ["brush","Brush (Handle with Bristles)","everyday","brush paintbrush hairbrush scrub bristles clean paint","<rect x=\"22\" y=\"52\" width=\"42\" height=\"16\" rx=\"8\" fill=\"#f59e0b\" stroke=\"#92400e\" stroke-width=\"2.5\"/><rect x=\"62\" y=\"48\" width=\"12\" height=\"24\" rx=\"2\" fill=\"#cbd5e1\" stroke=\"#475569\" stroke-width=\"2\"/><path d=\"M74,46 L98,42 L98,78 L74,74 Z\" fill=\"#fde68a\" stroke=\"#92400e\" stroke-width=\"2.5\" stroke-linejoin=\"round\"/><line x1=\"78\" y1=\"54\" x2=\"96\" y2=\"52\" stroke=\"#b45309\" stroke-width=\"2\"/><line x1=\"78\" y1=\"60\" x2=\"96\" y2=\"60\" stroke=\"#b45309\" stroke-width=\"2\"/><line x1=\"78\" y1=\"66\" x2=\"96\" y2=\"68\" stroke=\"#b45309\" stroke-width=\"2\"/>"],
    ["shell","Shell (Scalloped Seashell)","nature","shell seashell beach ocean clam snail","<path d=\"M60,88 L26,56 C24,36 42,26 60,26 C78,26 96,36 94,56 Z\" fill=\"#fed7aa\" stroke=\"#c2410c\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M60,86 L42,32 M60,86 L60,27 M60,86 L78,32\" stroke=\"#ea580c\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><rect x=\"50\" y=\"84\" width=\"20\" height=\"8\" rx=\"3\" fill=\"#fb923c\" stroke=\"#c2410c\" stroke-width=\"2\"/>"],
    ["stamp","Stamp (Postage Stamp)","everyday","stamp postage mail letter envelope sticker","<rect x=\"26\" y=\"22\" width=\"68\" height=\"76\" rx=\"4\" fill=\"#fef3c7\" stroke=\"#b45309\" stroke-width=\"3\" stroke-dasharray=\"5 4\"/><rect x=\"34\" y=\"30\" width=\"52\" height=\"60\" rx=\"2\" fill=\"#dbeafe\" stroke=\"#1d4ed8\" stroke-width=\"2\"/><polygon points=\"38,82 54,54 68,72 76,60 84,82\" fill=\"#22c55e\" stroke=\"#15803d\" stroke-width=\"1.5\"/><circle cx=\"72\" cy=\"44\" r=\"7\" fill=\"#facc15\" stroke=\"#ca8a04\" stroke-width=\"1.5\"/>"],
    ["cube","Cube (3D Six-Sided Solid)","math","cube solid 3d six faces square block geometry","<polygon points=\"60,22 92,38 60,54 28,38\" fill=\"#bae6fd\" stroke=\"#0369a1\" stroke-width=\"2.5\" stroke-linejoin=\"round\"/><polygon points=\"28,38 60,54 60,92 28,76\" fill=\"#38bdf8\" stroke=\"#0369a1\" stroke-width=\"2.5\" stroke-linejoin=\"round\"/><polygon points=\"92,38 60,54 60,92 92,76\" fill=\"#0284c7\" stroke=\"#0369a1\" stroke-width=\"2.5\" stroke-linejoin=\"round\"/>"],
    ["cat","Cat (Whiskered House Cat)","everyday","cat kitten pet animal whiskers meow","<polygon points=\"32,52 38,24 54,42\" fill=\"#fed7aa\" stroke=\"#9a3412\" stroke-width=\"2.5\" stroke-linejoin=\"round\"/><polygon points=\"88,52 82,24 66,42\" fill=\"#fed7aa\" stroke=\"#9a3412\" stroke-width=\"2.5\" stroke-linejoin=\"round\"/><circle cx=\"60\" cy=\"64\" r=\"30\" fill=\"#ffedd5\" stroke=\"#9a3412\" stroke-width=\"2.8\"/><circle cx=\"49\" cy=\"60\" r=\"3.5\" fill=\"#1e293b\"/><circle cx=\"71\" cy=\"60\" r=\"3.5\" fill=\"#1e293b\"/><polygon points=\"56,69 64,69 60,74\" fill=\"#f43f5e\"/><path d=\"M52,78 Q60,84 68,78\" fill=\"none\" stroke=\"#9a3412\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><path d=\"M24,66 L44,68 M24,74 L44,72 M96,66 L76,68 M96,74 L76,72\" stroke=\"#9a3412\" stroke-width=\"2\" stroke-linecap=\"round\"/>"],
    ["dog","Dog (Friendly Pet Dog)","everyday","dog puppy pet animal ears bark","<ellipse cx=\"30\" cy=\"62\" rx=\"11\" ry=\"22\" fill=\"#b45309\" stroke=\"#78350f\" stroke-width=\"2.5\"/><ellipse cx=\"90\" cy=\"62\" rx=\"11\" ry=\"22\" fill=\"#b45309\" stroke=\"#78350f\" stroke-width=\"2.5\"/><circle cx=\"60\" cy=\"62\" r=\"28\" fill=\"#fde68a\" stroke=\"#78350f\" stroke-width=\"2.8\"/><circle cx=\"50\" cy=\"56\" r=\"3.5\" fill=\"#1e293b\"/><circle cx=\"70\" cy=\"56\" r=\"3.5\" fill=\"#1e293b\"/><ellipse cx=\"60\" cy=\"68\" rx=\"7\" ry=\"5\" fill=\"#1e293b\"/><path d=\"M52,78 Q60,84 68,78\" fill=\"none\" stroke=\"#78350f\" stroke-width=\"2.4\" stroke-linecap=\"round\"/>"],
    ["sun","Sun (Bright Shining Sun)","nature","sun sunlight daytime star sky warm bright","<circle cx=\"60\" cy=\"60\" r=\"24\" fill=\"#fde047\" stroke=\"#ca8a04\" stroke-width=\"3\"/><path d=\"M60,16 L60,28 M60,92 L60,104 M16,60 L28,60 M92,60 L104,60 M29,29 L38,38 M82,82 L91,91 M91,29 L82,38 M38,82 L29,91\" stroke=\"#eab308\" stroke-width=\"4\" stroke-linecap=\"round\"/>"],
    ["bed","Bed (Bed with Pillow and Blanket)","everyday","bed sleep pillow blanket bedroom rest","<rect x=\"18\" y=\"36\" width=\"10\" height=\"58\" rx=\"3\" fill=\"#92400e\" stroke=\"#78350f\" stroke-width=\"2\"/><rect x=\"92\" y=\"56\" width=\"10\" height=\"38\" rx=\"3\" fill=\"#92400e\" stroke=\"#78350f\" stroke-width=\"2\"/><rect x=\"28\" y=\"52\" width=\"24\" height=\"14\" rx=\"6\" fill=\"#f8fafc\" stroke=\"#64748b\" stroke-width=\"2\"/><rect x=\"28\" y=\"64\" width=\"64\" height=\"18\" rx=\"4\" fill=\"#60a5fa\" stroke=\"#1d4ed8\" stroke-width=\"2.5\"/><line x1=\"18\" y1=\"82\" x2=\"102\" y2=\"82\" stroke=\"#78350f\" stroke-width=\"4\"/>"],
    ["fish","Fish (Swimming Fish)","nature","fish water swim ocean pond fin animal","<polygon points=\"86,60 106,42 106,78\" fill=\"#38bdf8\" stroke=\"#0369a1\" stroke-width=\"2.5\" stroke-linejoin=\"round\"/><ellipse cx=\"56\" cy=\"60\" rx=\"34\" ry=\"22\" fill=\"#7dd3fc\" stroke=\"#0369a1\" stroke-width=\"2.8\"/><circle cx=\"38\" cy=\"54\" r=\"3.8\" fill=\"#0f172a\"/><path d=\"M52,48 Q62,60 52,72\" fill=\"none\" stroke=\"#0284c7\" stroke-width=\"2.5\" stroke-linecap=\"round\"/>"],
    ["bus","Bus (Yellow School Bus)","everyday","bus school bus ride vehicle transit road","<rect x=\"18\" y=\"34\" width=\"84\" height=\"46\" rx=\"8\" fill=\"#facc15\" stroke=\"#a16207\" stroke-width=\"2.8\"/><rect x=\"26\" y=\"42\" width=\"18\" height=\"16\" rx=\"2\" fill=\"#e0f2fe\" stroke=\"#0369a1\" stroke-width=\"2\"/><rect x=\"50\" y=\"42\" width=\"18\" height=\"16\" rx=\"2\" fill=\"#e0f2fe\" stroke=\"#0369a1\" stroke-width=\"2\"/><rect x=\"74\" y=\"42\" width=\"20\" height=\"16\" rx=\"2\" fill=\"#e0f2fe\" stroke=\"#0369a1\" stroke-width=\"2\"/><circle cx=\"36\" cy=\"84\" r=\"10\" fill=\"#334155\" stroke=\"#0f172a\" stroke-width=\"2\"/><circle cx=\"84\" cy=\"84\" r=\"10\" fill=\"#334155\" stroke=\"#0f172a\" stroke-width=\"2\"/><circle cx=\"36\" cy=\"84\" r=\"4\" fill=\"#cbd5e1\"/><circle cx=\"84\" cy=\"84\" r=\"4\" fill=\"#cbd5e1\"/>"],
    ["train","Train (Locomotive Engine)","everyday","train railway engine track travel transit","<rect x=\"24\" y=\"42\" width=\"64\" height=\"38\" rx=\"5\" fill=\"#ef4444\" stroke=\"#991b1b\" stroke-width=\"2.6\"/><rect x=\"64\" y=\"28\" width=\"24\" height=\"22\" rx=\"3\" fill=\"#fca5a5\" stroke=\"#991b1b\" stroke-width=\"2.2\"/><rect x=\"32\" y=\"26\" width=\"12\" height=\"16\" rx=\"2\" fill=\"#475569\" stroke=\"#1e293b\" stroke-width=\"2\"/><polygon points=\"24,80 12,80 24,66\" fill=\"#64748b\" stroke=\"#1e293b\" stroke-width=\"2\"/><circle cx=\"36\" cy=\"84\" r=\"9\" fill=\"#1e293b\"/><circle cx=\"58\" cy=\"84\" r=\"9\" fill=\"#1e293b\"/><circle cx=\"80\" cy=\"84\" r=\"9\" fill=\"#1e293b\"/>"],
    ["cloud","Cloud (Fluffy Sky Cloud)","nature","cloud sky weather white air fluffy","<path d=\"M32,82 L88,82 C98,82 104,74 104,65 C104,57 98,50 90,49 C88,36 77,28 64,28 C52,28 42,35 39,46 C27,47 18,56 18,67 C18,75 24,82 32,82 Z\" fill=\"#e0f2fe\" stroke=\"#0284c7\" stroke-width=\"3\" stroke-linejoin=\"round\"/>"],
    ["star","Star (Five-Pointed Golden Star)","everyday","star sky bright gold shape night","<polygon points=\"60,16 72,44 102,46 79,66 86,96 60,80 34,96 41,66 18,46 48,44\" fill=\"#fde047\" stroke=\"#ca8a04\" stroke-width=\"3\" stroke-linejoin=\"round\"/>"],
    ["cake","Cake (Frosted Cake with Candle)","everyday","cake birthday dessert bake frosting candle sweet","<rect x=\"24\" y=\"52\" width=\"72\" height=\"42\" rx=\"6\" fill=\"#fed7aa\" stroke=\"#c2410c\" stroke-width=\"2.6\"/><path d=\"M24,62 Q36,72 48,62 Q60,72 72,62 Q84,72 96,62 L96,52 L24,52 Z\" fill=\"#f472b6\" stroke=\"#be185d\" stroke-width=\"2.2\"/><rect x=\"56\" y=\"30\" width=\"8\" height=\"22\" rx=\"2\" fill=\"#fef08a\" stroke=\"#ca8a04\" stroke-width=\"2\"/><path d=\"M60,16 C65,22 65,28 60,30 C55,28 55,22 60,16 Z\" fill=\"#f97316\"/>"],
    ["kite","Kite (Flying Diamond Kite)","everyday","kite fly wind sky tail string toy","<polygon points=\"60,16 90,48 60,80 30,48\" fill=\"#38bdf8\" stroke=\"#0369a1\" stroke-width=\"2.8\" stroke-linejoin=\"round\"/><polygon points=\"60,16 90,48 60,48\" fill=\"#facc15\"/><polygon points=\"60,48 30,48 60,80\" fill=\"#f472b6\"/><line x1=\"60\" y1=\"16\" x2=\"60\" y2=\"80\" stroke=\"#0369a1\" stroke-width=\"2\"/><line x1=\"30\" y1=\"48\" x2=\"90\" y2=\"48\" stroke=\"#0369a1\" stroke-width=\"2\"/><path d=\"M60,80 Q72,92 56,104\" fill=\"none\" stroke=\"#475569\" stroke-width=\"2.5\" stroke-linecap=\"round\"/>"],
    ["tree","Tree (Green Leafy Tree)","nature","tree leaves trunk forest wood shade plant","<rect x=\"51\" y=\"64\" width=\"18\" height=\"38\" rx=\"3\" fill=\"#92400e\" stroke=\"#78350f\" stroke-width=\"2.4\"/><circle cx=\"60\" cy=\"44\" r=\"26\" fill=\"#22c55e\" stroke=\"#15803d\" stroke-width=\"2.6\"/><circle cx=\"42\" cy=\"56\" r=\"18\" fill=\"#4ade80\" stroke=\"#15803d\" stroke-width=\"2.4\"/><circle cx=\"78\" cy=\"56\" r=\"18\" fill=\"#4ade80\" stroke=\"#15803d\" stroke-width=\"2.4\"/>"],
    ["cafeteria","Cafeteria (School Lunch Tray)","school","cafeteria lunch food tray eat dining school","<rect x=\"16\" y=\"28\" width=\"88\" height=\"64\" rx=\"8\" fill=\"#e2e8f0\" stroke=\"#475569\" stroke-width=\"2.8\"/><rect x=\"24\" y=\"36\" width=\"38\" height=\"48\" rx=\"5\" fill=\"#ffffff\" stroke=\"#94a3b8\" stroke-width=\"2\"/><circle cx=\"43\" cy=\"60\" r=\"14\" fill=\"#ef4444\" stroke=\"#991b1b\" stroke-width=\"2\"/><path d=\"M43,46 Q46,38 51,40\" fill=\"none\" stroke=\"#15803d\" stroke-width=\"2.5\" stroke-linecap=\"round\"/><rect x=\"68\" y=\"36\" width=\"28\" height=\"22\" rx=\"4\" fill=\"#fef3c7\" stroke=\"#d97706\" stroke-width=\"2\"/><rect x=\"68\" y=\"64\" width=\"28\" height=\"20\" rx=\"4\" fill=\"#dbeafe\" stroke=\"#2563eb\" stroke-width=\"2\"/>"],
    ["gym","Gym (Basketball and Hoop)","school","gym sports exercise basketball physical education court","<circle cx=\"60\" cy=\"60\" r=\"34\" fill=\"#fb923c\" stroke=\"#9a3412\" stroke-width=\"3\"/><line x1=\"26\" y1=\"60\" x2=\"94\" y2=\"60\" stroke=\"#9a3412\" stroke-width=\"2.4\"/><line x1=\"60\" y1=\"26\" x2=\"60\" y2=\"94\" stroke=\"#9a3412\" stroke-width=\"2.4\"/><path d=\"M38,34 Q54,60 38,86 M82,34 Q66,60 82,86\" fill=\"none\" stroke=\"#9a3412\" stroke-width=\"2.4\"/>"],
    ["nurse","Nurse (Medical First-Aid Cross)","school","nurse health clinic medicine pharmacy first aid sick hurt","<rect x=\"22\" y=\"24\" width=\"76\" height=\"72\" rx=\"12\" fill=\"#ffffff\" stroke=\"#dc2626\" stroke-width=\"3\"/><rect x=\"50\" y=\"36\" width=\"20\" height=\"48\" rx=\"3\" fill=\"#ef4444\"/><rect x=\"36\" y=\"50\" width=\"48\" height=\"20\" rx=\"3\" fill=\"#ef4444\"/>"],
    ["diploma","Diploma (Graduation Scroll with Ribbon)","school","diploma graduate graduation school degree certificate","<rect x=\"22\" y=\"42\" width=\"76\" height=\"34\" rx=\"12\" fill=\"#fef9c3\" stroke=\"#a16207\" stroke-width=\"2.8\"/><ellipse cx=\"28\" cy=\"59\" rx=\"6\" ry=\"16\" fill=\"#fde047\" stroke=\"#a16207\" stroke-width=\"2.2\"/><rect x=\"54\" y=\"40\" width=\"12\" height=\"38\" fill=\"#dc2626\"/><polygon points=\"54,78 48,100 60,92 72,100 66,78\" fill=\"#ef4444\" stroke=\"#991b1b\" stroke-width=\"1.8\"/>"],
    ["resume","Resume (Job Application & Skills Page)","work","resume cv job application career skills work document","<rect x=\"26\" y=\"18\" width=\"68\" height=\"84\" rx=\"6\" fill=\"#ffffff\" stroke=\"#334155\" stroke-width=\"2.8\"/><circle cx=\"46\" cy=\"38\" r=\"9\" fill=\"#93c5fd\" stroke=\"#1d4ed8\" stroke-width=\"2\"/><line x1=\"62\" y1=\"34\" x2=\"84\" y2=\"34\" stroke=\"#1e293b\" stroke-width=\"3.2\" stroke-linecap=\"round\"/><line x1=\"62\" y1=\"44\" x2=\"80\" y2=\"44\" stroke=\"#64748b\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><line x1=\"36\" y1=\"60\" x2=\"84\" y2=\"60\" stroke=\"#475569\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><line x1=\"36\" y1=\"72\" x2=\"84\" y2=\"72\" stroke=\"#475569\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><line x1=\"36\" y1=\"84\" x2=\"70\" y2=\"84\" stroke=\"#475569\" stroke-width=\"2.4\" stroke-linecap=\"round\"/>"],
    ["paycheck","Paycheck (Work Pay Slip)","work","paycheck wage salary income money check bank receipt","<rect x=\"14\" y=\"32\" width=\"92\" height=\"56\" rx=\"6\" fill=\"#dcfce7\" stroke=\"#15803d\" stroke-width=\"2.8\"/><circle cx=\"36\" cy=\"60\" r=\"14\" fill=\"#86efac\" stroke=\"#15803d\" stroke-width=\"2\"/><text x=\"36\" y=\"66\" text-anchor=\"middle\" font-size=\"18\" font-weight=\"700\" fill=\"#14532d\">$</text><line x1=\"58\" y1=\"48\" x2=\"94\" y2=\"48\" stroke=\"#166534\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><line x1=\"58\" y1=\"60\" x2=\"90\" y2=\"60\" stroke=\"#166534\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><line x1=\"58\" y1=\"74\" x2=\"84\" y2=\"74\" stroke=\"#15803d\" stroke-width=\"2\" stroke-dasharray=\"4 3\"/>"]
  ];

  var CURRICULUM_DIAGRAMS = {};
  for (var di = 0; di < DIAGRAM_SPECS.length; di++) {
    var sp = DIAGRAM_SPECS[di];
    CURRICULUM_DIAGRAMS[sp[0]] = {
      word: sp[0],
      label: sp[1],
      category: sp[2],
      tags: sp[3],
      set: 'diagram',
      matchType: 'diagram',
      matchTier: 'diagram',
      matchedKey: sp[0],
      alt: sp[1],
      credit: 'AlloFlow Curriculum Diagram (AGPL-3.0, offline SVG)',
      svg: makeDiagramSvg(sp[4])
    };
  }

  var DIAGRAM_ALIASES = {
    'fractions': 'fraction',
    'fractional': 'fraction',
    'halves': 'half',
    'thirds': 'third',
    'quarters': 'quarter',
    'fourths': 'quarter',
    'fourth': 'quarter',
    'percentage': 'percent',
    'percentages': 'percent',
    'ratios': 'ratio',
    'decimals': 'decimal',
    'equations': 'equation',
    'equals': 'equation',
    'variables': 'variable',
    'inequalities': 'inequality',
    'estimation': 'estimate',
    'round': 'estimate',
    'rounding': 'estimate',
    'multiplication': 'multiply',
    'times': 'multiply',
    'product': 'multiply',
    'division': 'divide',
    'quotient': 'divide',
    'patterns': 'pattern',
    'perimeters': 'perimeter',
    'areas': 'area',
    'volumes': 'volume',
    'angles': 'angle',
    'right angle': 'right_angle',
    'right-angle': 'right_angle',
    'symmetrical': 'symmetry',
    'symmetric': 'symmetry',
    'radii': 'radius',
    'diameters': 'diameter',
    'circumferences': 'circumference',
    'polygons': 'polygon',
    'triangles': 'triangle',
    'rectangles': 'rectangle',
    'squares': 'square',
    'coordinates': 'coordinate',
    'coordinate plane': 'coordinate',
    'ordered pair': 'coordinate',
    'graphs': 'graph',
    'bar graph': 'graph',
    'average': 'mean',
    'probable': 'probability',
    'ruler': 'measure',
    'measurement': 'measure',
    'compass rose': 'compass',
    'northern': 'north',
    'southern': 'south',
    'eastern': 'east',
    'western': 'west',
    'hemispheres': 'hemisphere',
    'parrallel': 'parallel',
    'erode': 'erosion',
    'weather': 'weathering',
    'volcanoes': 'volcano',
    'orbits': 'orbit',
    'eclipses': 'eclipse',
    'evaporation': 'evaporate',
    'evaporates': 'evaporate',
    'evaporating': 'evaporate',
    'vapor': 'evaporate',
    'water cycle': 'evaporate',
    'condensation': 'condense',
    'condenses': 'condense',
    'condensing': 'condense',
    'precipitate': 'precipitation',
    'solids': 'solid',
    'liquids': 'liquid',
    'gases': 'gas',
    'magnets': 'magnet',
    'magnetic': 'magnet',
    'magnetism': 'magnet',
    'circuits': 'circuit',
    'electricity': 'circuit',
    'thermometers': 'thermometer',
    'temperature': 'thermometer',
    'gravitational': 'gravity',
    'forces': 'force',
    'kinetic': 'energy',
    'potential': 'energy',
    'cells': 'cell',
    'atoms': 'atom',
    'atomic': 'atom',
    'molecules': 'molecule',
    'molecular': 'molecule',
    'ecosystems': 'ecosystem',
    'habitats': 'habitat',
    'fossils': 'fossil',
    'prefixes': 'prefix',
    'suffixes': 'suffix',
    'root': 'root_word',
    'root word': 'root_word',
    'syllables': 'syllable',
    'synonyms': 'synonym',
    'antonyms': 'antonym',
    'comparing': 'compare',
    'comparison': 'compare',
    'contrasting': 'contrast',
    'causes': 'cause',
    'effects': 'effect',
    'sequences': 'sequence',
    'timelines': 'timeline',
    'summarize': 'summary',
    'summaries': 'summary',
    'infer': 'inference',
    'inferences': 'inference',
    'main idea': 'main_idea',
    'central idea': 'main_idea',
    'context clues': 'context',
    'add': 'addition',
    'plus': 'addition',
    'sum': 'addition',
    'subtract': 'subtraction',
    'minus': 'subtraction',
    'difference': 'subtraction',
    'number line': 'number_line',
    'place value': 'place_value',
    'congruence': 'congruent',
    'peninsulas': 'peninsula',
    'plateaus': 'plateau',
    'islands': 'island',
    'axes': 'axis',
    'hypotheses': 'hypothesis',
    'wavelengths': 'wavelength',
    'reflect': 'reflection',
    'refract': 'refraction',
    'dense': 'density',
    'herbivores': 'herbivore',
    'carnivores': 'carnivore',
    'omnivores': 'omnivore',
    'straight angle': 'straight_angle',
    'intersecting': 'intersect',
    'intersection': 'intersect',
    'intersecting lines': 'intersect',
    'similarity': 'similar',
    'similar figures': 'similar',
    'similar shapes': 'similar',
    'origins': 'origin',
    'quadrants': 'quadrant',
    'exponents': 'exponent',
    'power': 'exponent',
    'square root': 'square_root',
    'quadrilaterals': 'quadrilateral',
    'pentagons': 'pentagon',
    'hexagons': 'hexagon',
    'octagons': 'octagon',
    'prisms': 'prism',
    'pyramids': 'pyramid',
    'cylinders': 'cylinder',
    'cones': 'cone',
    'spheres': 'sphere',
    'range': 'range_math',
    'tally marks': 'tally',
    'line graph': 'median_line',
    'circle graph': 'pie_chart',
    'pie chart': 'pie_chart',
    'venn diagram': 'venn_diagram',
    'histograms': 'histogram',
    'box plot': 'boxplot',
    'scatter plot': 'scatterplot',
    'rotation transform': 'rotation_geo',
    'translation': 'translation_geo',
    'prime': 'prime_number',
    'prime number': 'prime_number',
    'factor tree': 'factor_tree',
    'factors': 'factor_tree',
    'absolute value': 'absolute_value',
    'food web': 'food_web',
    'food chain': 'food_web',
    'producers': 'producer',
    'consumers': 'consumer',
    'decomposers': 'decomposer',
    'migrate': 'migration',
    'hibernate': 'hibernation',
    'life cycle': 'life_cycle',
    'pollinate': 'pollination',
    'germinate': 'germination',
    'sprout': 'seedling',
    'seedlings': 'seedling',
    'cell nucleus': 'cell_nucleus',
    'nucleus': 'cell_nucleus',
    'cell membrane': 'cell_membrane',
    'membrane': 'cell_membrane',
    'chloroplasts': 'chloroplast',
    'mitochondrion': 'mitochondria',
    'states of matter': 'states_of_matter',
    'melt': 'melting',
    'freeze': 'freezing',
    'boil': 'boiling',
    'mixtures': 'mixture',
    'solutions': 'solution',
    'buoyant': 'buoyancy',
    'conductors': 'conductor',
    'insulators': 'insulator',
    'amplitudes': 'amplitude',
    'frequencies': 'frequency',
    'sound wave': 'sound_wave',
    'rock cycle': 'rock_cycle',
    'igneous rock': 'igneous',
    'sedimentary rock': 'sedimentary',
    'metamorphic rock': 'metamorphic',
    'deposit': 'deposition',
    'tectonic plate': 'tectonic_plate',
    'plate tectonics': 'tectonic_plate',
    'earthquakes': 'earthquake',
    'glaciers': 'glacier',
    'canyons': 'canyon',
    'deltas': 'delta',
    'continents': 'continent',
    'valleys': 'valley',
    'phases of the moon': 'phases_of_the_moon',
    'moon phases': 'phases_of_the_moon',
    'solar system': 'solar_system',
    'rotate': 'rotation',
    'revolve': 'revolution',
    'renewable energy': 'renewable',
    'constellations': 'constellation',
    'map scale': 'map_scale',
    'map legend': 'map_legend',
    'map key': 'map_legend',
    'prime meridian': 'prime_meridian',
    'primary source': 'primary_source',
    'branches of government': 'branches_of_government',
    'three branches': 'branches_of_government',
    'amendments': 'amendment',
    'ballots': 'ballot',
    'vote': 'ballot',
    'supply and demand': 'supply_and_demand',
    'scarce': 'scarcity',
    'imports': 'import',
    'exports': 'export',
    'budgets': 'budget',
    'citizens': 'citizen',
    'supporting detail': 'supporting_detail',
    'supporting details': 'supporting_detail',
    'cause and effect': 'cause_and_effect',
    'compare and contrast': 'compare_and_contrast',
    'plot arc': 'plot_arc',
    'plot diagram': 'plot_arc',
    'story arc': 'plot_arc',
    'resolutions': 'resolution',
    'conflicts': 'conflict',
    'settings': 'setting',
    'characters': 'character',
    'narrators': 'narrator',
    'themes': 'theme',
    'metaphors': 'metaphor',
    'similes': 'simile',
    'personify': 'personification',
    'facts': 'fact',
    'opinions': 'opinion',
    'stanzas': 'stanza',
    'affixes': 'affix',
    'homophones': 'homophone',
    'idioms': 'idiom',
    'point of view': 'point_of_view',
    'base word': 'root_word',
    'heart': 'heart_organ',
    'cardiovascular': 'heart_organ',
    'lung': 'lungs',
    'breathe': 'lungs',
    'breathing': 'lungs',
    'nervous system': 'neuron',
    'spinal cord': 'spine',
    'backbone': 'spine',
    'vertebra': 'spine',
    'vertebrae': 'spine',
    'digestive system': 'stomach',
    'digestion': 'stomach',
    'circulatory system': 'blood_vessel',
    'artery': 'blood_vessel',
    'vein': 'blood_vessel',
    'immune': 'immune_system',
    'antibody': 'immune_system',
    'balanced diet': 'nutrition',
    'hearing': 'eardrum',
    'inhale': 'respiration',
    'exhale': 'respiration',
    'cyclone': 'hurricane',
    'typhoon': 'hurricane',
    'thunderstorm': 'lightning',
    'air pressure': 'barometer',
    'wind speed': 'anemometer',
    'compass': 'compass_rose',
    'cardinal directions': 'compass_rose',
    'groundwater': 'water_table',
    'aquifer': 'water_table',
    'tides': 'tide',
    'high tide': 'tide',
    'low tide': 'tide',
    'season': 'seasons',
    'atmosphere': 'atmosphere_layers',
    'troposphere': 'atmosphere_layers',
    'stratosphere': 'atmosphere_layers',
    'drainage basin': 'watershed',
    'climate zone': 'climate_zone',
    'graduated cylinder': 'graduated_cylinder',
    'balance scale': 'balance_scale',
    'simple machine': 'lever',
    'simple machines': 'pulley',
    'inclined plane': 'inclined_plane',
    'wheel and axle': 'wheel_and_axle',
    'screw': 'screw_machine',
    'ph scale': 'ph_scale',
    'periodic table': 'periodic_table',
    'chemical reaction': 'chemical_reaction',
    'pitch': 'sound_pitch',
    'frequency': 'sound_pitch',
    'bar chart': 'bar_graph',
    'line plot': 'line_plot',
    'dot plot': 'line_plot',
    'data table': 'table_data',
    'unit rate': 'unit_rate',
    'proportional': 'proportion',
    'area model': 'area_grid',
    'cubic units': 'volume_cube',
    'surface area': 'surface_area',
    'parallel lines': 'parallel_lines',
    'perpendicular lines': 'perpendicular_lines',
    'acute angle': 'acute_angle',
    'obtuse angle': 'obtuse_angle',
    'isosceles': 'isosceles_triangle',
    'equilateral': 'equilateral_triangle',
    'decimal grid': 'decimal_grid',
    'mountain range': 'mountain_range',
    'marsh': 'wetland',
    'swamp': 'wetland',
    'permafrost': 'tundra',
    'checks and balances': 'checks_and_balances',
    'trade route': 'trade_route',
    'story map': 'story_map',
    'text feature': 'text_feature',
    'text features': 'text_feature',
    'vibration': 'sound_wave',
    'vibrations': 'sound_wave',
    'nutrient': 'nutrition',
    'nutrients': 'nutrition',
    'decompose': 'decomposer',
    'decomposes': 'decomposer',
    'custom': 'civilization',
    'customs': 'civilization',
    'ancient': 'archaeology',
    'plot': 'plot_arc',
    'detail': 'supporting_detail',
    'details': 'supporting_detail',
    'acid': 'ph_scale',
    'acids': 'ph_scale',
    'myth': 'fable',
    'myths': 'fable',
    'indigenous': 'ancestor',
    'trait': 'allele',
    'traits': 'allele',
    'solvent': 'dissolve',
    'solute': 'dissolve',
    'map': 'compass_rose',
    'cartography': 'compass_rose',
    'location': 'compass_rose',
    'navigation': 'compass_rose',
    'demand': 'supply_and_demand',
    'supply': 'supply_and_demand',
    'service': 'market',
    'services': 'market',
    'species': 'evolution',
    'selection': 'evolution',
    'current': 'ocean',
    'loss': 'profit',
    'century': 'timeline',
    'decade': 'timeline',
    'era': 'timeline',
    'afterward': 'sequence',
    'source': 'primary_source',
    'symbol': 'symbolism',
    'symbols': 'symbolism',
    'allusion': 'symbolism',
    'liberty': 'freedom',
    'abolition': 'freedom',
    'emancipation': 'freedom',
    'sovereignty': 'freedom',
    'chlorophyll': 'chloroplast',
    'colonization': 'colony',
    'colonies': 'colony',
    'commensalism': 'symbiosis',
    'mutualism': 'symbiosis',
    'parasitism': 'symbiosis',
    'parasite': 'symbiosis',
    'compromise': 'equality',
    'equity': 'equality',
    'congress': 'branches_of_government',
    'senate': 'branches_of_government',
    'legislature': 'branches_of_government',
    'executive': 'branches_of_government',
    'judicial': 'branches_of_government',
    'representative': 'republic',
    'descendant': 'ancestor',
    'heritage': 'ancestor',
    'dictatorship': 'monarchy',
    'feudalism': 'monarchy',
    'election': 'ballot',
    'suffrage': 'ballot',
    'referendum': 'ballot',
    'majority': 'ballot',
    'minority': 'ballot',
    'emigration': 'immigrant',
    'immigration': 'immigrant',
    'evergreen': 'conifer',
    'extinction': 'extinct',
    'forecast': 'barometer',
    'heredity': 'genetics',
    'inherit': 'genetics',
    'inherited': 'genetics',
    'infiltration': 'water_table',
    'jurisdiction': 'justice',
    'verdict': 'justice',
    'jury': 'trial',
    'labor': 'market',
    'meteorite': 'meteor',
    'mimicry': 'camouflage',
    'municipal': 'urban',
    'ordinance': 'constitution',
    'federalism': 'constitution',
    'ratify': 'constitution',
    'charter': 'constitution',
    'petition': 'protest',
    'boycott': 'protest',
    'phase': 'phases_of_the_moon',
    'pollen': 'pollination',
    'runoff': 'watershed',
    'scavenger': 'food_web',
    'tectonic': 'tectonic_plate',
    'fault': 'tectonic_plate',
    'subduction': 'tectonic_plate',
    'epicenter': 'earthquake',
    'planet': 'solar_system',
    'variation': 'allele',
    'recessive': 'allele',
    'equinox': 'seasons',
    'solstice': 'seasons',
    'ozone': 'atmosphere_layers',
    'reactant': 'reaction',
    'fulcrum': 'lever',
    'impeach': 'checks_and_balances',
    'secession': 'border',
    'territory': 'border',
    'settler': 'settlement',
    'pioneer': 'settlement',
    'nomad': 'migration',
    'trader': 'trade_route',
    'renaissance': 'civilization',
    'famine': 'drought',
    'plain': 'landform',
    'plains': 'landform',
    'verse': 'poem',
    'moral': 'fable',
    'folktale': 'fable',
    'homograph': 'homophone',
    'counterclaim': 'thesis',
    'reasoning': 'evidence',
    'entertain': 'story_map',
    'plagiarism': 'citation',
    'credible': 'citation',
    'artistic': 'imagery',
    'computation': 'addition',
    'calculation': 'addition',
    'calculator': 'addition',
    'mathematical': 'formula',
    'quotation': 'citation',
    'quotations': 'citation',
    'accelerate': 'acceleration',
    'acidic': 'ph_scale',
    'historically': 'timeline',
    'economist': 'market',
    'economically': 'market',
    'characterization': 'character',
    'periodic': 'periodic_table',
    'reactive': 'reaction',
    'reactor': 'reaction',
    'variability': 'allele',
    'variance': 'allele',
    'variant': 'allele',
    'selective': 'evolution',
    'connector': 'conjunction',
    'ray': 'angle',
    'kilometer': 'measure',
    'accuracy': 'estimate',
    'accurately': 'estimate',
    'absorb': 'cell_membrane',
    'absorption': 'cell_membrane',
    'accumulate': 'deposition',
    'accumulation': 'deposition',
    'partial': 'fraction',
    'partially': 'fraction',
    'subset': 'venn_diagram',
    'rewrite': 'revision',
    'pronounce': 'syllable',
    'politically': 'branches_of_government',
    'socially': 'citizen',
    'nationalism': 'citizen',
    'industrialization': 'urban',
    'industrialize': 'urban',
    'machinery': 'lever',
    'slavery': 'freedom',
    'authority': 'branches_of_government',
    'clue': 'evidence',
    'commentary': 'inference',
    'bang': 'onomatopoeia',
    'tense': 'verb',
    'traditionally': 'civilization',
    'physically': 'muscle',
    'observer': 'microscope',
    'detection': 'microscope',
    'adolescent': 'life_cycle',
    'parental': 'ancestor',
    'backward': 'antonym',
    'underneath': 'preposition',
    'continuity': 'timeline',
    'progression': 'sequence',
    'conditional': 'clause',
    'likelihood': 'probability',
    'unemployed': 'market',
    'agriculture': 'fertile',
    'bacterial': 'bacteria',
    'colonial': 'colony',
    'cyclic': 'rock_cycle',
    'damp': 'humidity',
    'demonstrator': 'protest',
    'dimensional': 'volume_cube',
    'dominant': 'allele',
    'elevation': 'topography',
    'evolutionary': 'evolution',
    'fertility': 'fertile',
    'formulation': 'formula',
    'genetically': 'genetics',
    'globalization': 'trade_route',
    'infect': 'virus',
    'infectious': 'virus',
    'inject': 'vaccine',
    'injection': 'vaccine',
    'interact': 'symbiosis',
    'mechanic': 'lever',
    'mechanical': 'lever',
    'morality': 'fable',
    'neutral': 'neutron',
    'prediction': 'inference',
    'correlate': 'scatterplot',
    'correlation': 'scatterplot',
    'contradict': 'antonym',
    'contradiction': 'antonym',
    'contradictory': 'antonym',
    'approximate': 'estimate',
    'approximation': 'estimate',
    'circulate': 'convection',
    'clinic': 'vaccine',
    'dose': 'vaccine',
    'conservation': 'renewable',
    'conserve': 'renewable',
    'consumption': 'consumer',
    'cattle': 'herbivore',
    'architect': 'polygon',
    'assignment': 'revision',
    'bargain': 'market',
    'composer': 'rhythm',
    'distribution': 'histogram',
    'lecturer': 'dialogue',
    'oral': 'tone',
    'criteria': 'compare',
    'criterion': 'compare',
    'aspect': 'point_of_view',
    'assert': 'thesis',
    'integration': 'addition',
    'methodology': 'hypothesis',
    'orient': 'compass_rose',
    'orientation': 'compass_rose',
    'precede': 'sequence',
    'derivative': 'slope',
    'dimension': 'volume_cube',
    'domination': 'empire',
    'emission': 'radiation',
    'emit': 'radiation',
    'legitimate': 'justice',
    'justification': 'evidence',
    'motive': 'protagonist',
    'objection': 'thesis',
    'powder': 'sedimentary',
    'stability': 'homeostasis',
    'stabilize': 'homeostasis',
    'standardize': 'equality',
    'bodily': 'skeleton',
    'flesh': 'muscle',
    'limb': 'muscle',
    'liver': 'organ',
    'kidney': 'organ',
    'insect': 'metamorphosis',
    'definite': 'truth',
    'certain': 'truth',
    'affirm': 'truth',
    'realism': 'truth',
    'realistic': 'truth',
    'freely': 'freedom',
    'consent': 'ballot',
    'liberty_right': 'freedom',
    'autonomy': 'freedom',
    'generalization': 'concept',
    'generalize': 'concept',
    'conceive': 'concept',
    'conception': 'concept',
    'conceptual': 'concept',
    'locally': 'position',
    'nearby': 'position',
    'destination': 'position',
    'horizon': 'landform',
    'horizontal': 'parallel_lines',
    'marker': 'revision',
    'blank': 'revision',
    'manuscript': 'memoir',
    'diary': 'memoir',
    'publish': 'text_feature',
    'meaningful': 'goal',
    'purpose': 'goal',
    'importantly': 'goal',
    'necessity': 'resource',
    'painful': 'immune_system',
    'cure': 'vaccine',
    'bleed': 'blood_vessel',
    'disability': 'immune_system',
    'fever': 'thermometer',
    'diagnose': 'microscope',
    'diagnosis': 'microscope',
    'donor': 'heart_organ',
    'surgical': 'immune_system',
    'hepatitis': 'virus',
    'tumor': 'cell',
    'syndrome': 'immune_system',
    'fatigue': 'hibernation',
    'physician': 'immune_system',
    'pardon': 'fairness',
    'alliance': 'cooperation',
    'unity': 'cooperation',
    'consensus': 'democracy',
    'photographic': 'imagery',
    'depict': 'imagery',
    'illustration': 'imagery',
    'aesthetic': 'imagery',
    'planner': 'strategy',
    'allocate': 'divide',
    'allocation': 'divide',
    'curriculum': 'glossary_entry',
    'mentor': 'cooperation',
    'problematic': 'problem',
    'complication': 'problem',
    'tricky': 'problem',
    'dilemma': 'choice',
    'confound': 'problem',
    'specialty': 'brain',
    'competent': 'brain',
    'competence': 'brain',
    'wisdom': 'brain',
    'clever': 'brain',
    'expertise': 'brain',
    'systematic': 'system',
    'coordination': 'system',
    'hierarchy': 'branches_of_government',
    'configuration': 'structure',
    'accent': 'syllable',
    'grammatical': 'clause',
    'phonological': 'syllable',
    'lexical': 'glossary_entry',
    'semantic': 'context',
    'bilingual': 'communicate',
    'discourse': 'dialogue',
    'articulate': 'communicate',
    'connotation': 'symbolism',
    'adaptive': 'transform',
    'adapt': 'evolution',
    'flexibility': 'transform',
    'modification': 'change',
    'availability': 'resource',
    'obtain': 'resource',
    'commodity': 'market',
    'bundle': 'combine',
    'cheat': 'justice',
    'corrupt': 'justice',
    'corruption': 'justice',
    'prejudice': 'fairness',
    'bias': 'fairness',
    'deceive': 'irony',
    'conscious': 'attention',
    'consciousness': 'attention',
    'cognitive': 'brain',
    'psychology': 'brain',
    'psychologist': 'brain',
    'psychiatric': 'brain',
    'container': 'capacity',
    'barrel': 'capacity',
    'basin': 'watershed',
    'correction': 'mistake_fix',
    'feedback': 'mistake_fix',
    'defect': 'mistake_fix',
    'deficiency': 'mistake_fix',
    'developmental': 'progress',
    'growth': 'progress',
    'progressive': 'progress',
    'advance': 'progress',
    'directive': 'direction',
    'route': 'direction',
    'orientation_nav': 'direction',
    'disturbance': 'conflict',
    'interrupt': 'conflict',
    'interfere': 'conflict',
    'intervene': 'conflict',
    'invade': 'conflict',
    'invasion': 'conflict',
    'identification': 'observe',
    'identify': 'observe',
    'detect': 'observe',
    'probe': 'observe',
    'indicator': 'signal',
    'cue': 'signal',
    'denote': 'signal',
    'individually': 'separate',
    'separation': 'separate',
    'confine': 'boundary',
    'constrain': 'boundary',
    'peripheral': 'boundary',
    'influential': 'consequence',
    'impact': 'force',
    'instability': 'balance',
    'equilibrium': 'balance',
    'steady': 'homeostasis',
    'intensity': 'amplitude',
    'intensive': 'amplitude',
    'magnitude': 'scale',
    'amplitude_wave': 'amplitude',
    'interviewer': 'debate',
    'controversy': 'debate',
    'oppose': 'antagonist',
    'contrary': 'antonym',
    'memorize': 'memory',
    'recall': 'memory',
    'instinct': 'brain',
    'occurrence': 'timeline',
    'timeline_event': 'timeline',
    'temporal': 'timeline',
    'duration': 'timeline',
    'interval': 'number_line',
    'productivity': 'input_output',
    'productive': 'input_output',
    'transform_io': 'input_output',
    'projection': 'inference',
    'anticipate': 'foreshadowing',
    'plausible': 'hypothesis',
    'punish': 'rule_law',
    'punishment': 'rule_law',
    'enforce': 'rule_law',
    'enforcement': 'rule_law',
    'protocol': 'rule_law',
    'norm': 'rule_law',
    'reliability': 'equality',
    'standardized': 'equality',
    'identical': 'congruent',
    'equality_set': 'equality',
    'replacement': 'barter',
    'transaction': 'market',
    'auction': 'market',
    'resistant': 'protect',
    'defend': 'protect',
    'shelter_home': 'shelter',
    'specification': 'record_data',
    'parameter': 'measure',
    'criterion_item': 'compare',
    'clarify': 'transparent',
    'explicit': 'transparent',
    'explicitly': 'transparent',
    'vague': 'translucent',
    'implicit': 'inference',
    'client': 'market',
    'capitalism': 'market',
    'capitalist': 'market',
    'monopoly': 'market',
    'communist': 'civilization',
    'socialist': 'civilization',
    'civic': 'citizen',
    'forum': 'debate',
    'compensate': 'currency',
    'bonus': 'profit',
    'utility': 'resource',
    'critique': 'reflect_think',
    'critically': 'reflect_think',
    'theory': 'hypothesis',
    'theorist': 'hypothesis',
    'theorem': 'formula',
    'axiom': 'formula',
    'deliberately': 'choice',
    'volition': 'choice',
    'arbitrary': 'probability',
    'dictate': 'monarchy',
    'emperor': 'empire',
    'regime': 'branches_of_government',
    'treaty': 'constitution',
    'tribe': 'settlement',
    'diverse': 'combine',
    'diversity': 'combine',
    'merge': 'combine',
    'aggregate': 'combine',
    'synthesize': 'combine',
    'synthesis': 'combine',
    'expand_grow': 'expand',
    'maximize': 'expand',
    'swell': 'expand',
    'enlarge': 'expand',
    'uplift': 'expand',
    'shrink_less': 'shrink',
    'minimize': 'shrink',
    'decline': 'shrink',
    'elimination': 'subtraction',
    'discover_find': 'discover',
    'invent_make': 'invent',
    'repair_fix': 'repair',
    'celebrate_win': 'celebrate',
    'persevere_try': 'persevere',
    'biological': 'ecosystem',
    'biology': 'cell',
    'biologist': 'cell',
    'ecological': 'ecosystem',
    'hormone': 'organ',
    'reproduce': 'life_cycle',
    'reproduction': 'life_cycle',
    'clone': 'mitosis',
    'decay': 'decomposer',
    'toxic': 'ph_scale',
    'soluble': 'dissolve',
    'fluid': 'liquid',
    'electron': 'atom',
    'hydrogen': 'element',
    'oxygen': 'element',
    'sodium': 'element',
    'dioxide': 'molecule',
    'aluminum': 'element',
    'calcium': 'element',
    'particle': 'atom',
    'fusion': 'atom',
    'grid': 'coordinate_plane',
    'array': 'multiply',
    'matrix': 'table_data',
    'binary': 'pattern',
    'algebra': 'equation',
    'gradient': 'slope',
    'integral': 'area_grid',
    'linear': 'line_plot',
    'infinite': 'number_line',
    'finite': 'number_line',
    'millimeter': 'measure_tool',
    'gram': 'balance_scale',
    'incline': 'inclined_plane',
    'impulse': 'force',
    'displacement': 'motion',
    'statistical': 'histogram',
    'statistics': 'histogram',
    'statistically': 'histogram',
    'randomize': 'probability',
    'randomly': 'probability',
    'scatter_plot': 'scatterplot',
    'quantitative': 'table_data',
    'qualitative': 'observe',
    'credibility': 'citation',
    'valid': 'evidence',
    'validity': 'evidence',
    'rational': 'brain',
    'rationality': 'brain',
    'logic': 'brain',
    'logical': 'brain',
    'anthropology': 'archaeology',
    'civilization_era': 'civilization',
    'ideology': 'thesis',
    'ethics': 'justice',
    'ethical': 'justice',
    'virtue': 'fairness',
    'plural': 'noun',
    'singular': 'noun',
    'syllable_unit': 'syllable',
    'layout': 'area_grid',
    'lifestyle': 'settlement',
    'altitude': 'mountain_range',
    'contour': 'topography',
    'optical': 'reflection',
    'magnet_induction': 'electromagnet',
    'induction': 'electromagnet',
    'pest': 'herbivore',
    'audio': 'sound_pitch',
    'spatial': 'coordinate_plane',
    'differentiate': 'compare_and_contrast',
    'differentiation': 'compare_and_contrast',
    'empirical': 'observe',
    'ton': 'balance_scale',
    'noble': 'monarchy',
    'paradox': 'irony',
    'ritual': 'celebrate',
    'tutor': 'cooperation',
    'transmit': 'signal',
    'transmission': 'signal',
    'scatter': 'scatterplot',
    'substitution': 'variable',
    'comply': 'rule_law',
    'liable': 'justice',
    'mortality': 'extinct',
    'linguistic': 'communicate',
    'linguistics': 'communicate',
    'par': 'equality',
    'replicate': 'mitosis',
    'elevate': 'progress',
    'inclusion': 'combine',
    'initiate': 'goal',
    'initiation': 'goal',
    'manipulate': 'lever',
    'manipulation': 'lever',
    'rejection': 'veto',
    'stance': 'point_of_view',
    'proposition': 'thesis',
    'subjective': 'opinion',
    'dominance': 'allele',
    'onset': 'timeline',
    'artificial': 'invent',
    'applause': 'celebrate',
    'marginal': 'border',
    'simultaneously': 'parallel',
    'sensitivity': 'homeostasis',
    'disadvantage': 'antagonist',
    'utilize': 'resource',
    'essence': 'core',
    'incidence': 'frequency',
    'inhibit': 'shrink',
    'induce': 'cause',
    'elaborate': 'supporting_detail',
    'fundamentally': 'base',
    'essentially': 'core',
    'formally': 'rule_law',
    'inevitably': 'consequence',
    'technically': 'method',
    'irrelevant': 'outlier',
    'viable': 'progress',
    'sensation': 'neuron',
    'subtle': 'foreshadowing',
    'crude': 'nonrenewable',
    'insert': 'input_output',
    'occupation': 'market',
    'neat': 'symmetry',
    'undermine': 'erosion',

    // Wave 7 Tier-1 & Tier-2 Zero-Displacement Aliases
    'alike': 'equal_sign', 'equal': 'equal_sign', 'equally': 'equal_sign', 'exact': 'equality',
    'uniform': 'uniform_outfit', 'outfit': 'uniform_outfit', 'clothing': 'uniform_outfit',
    'garment': 'uniform_outfit', 'laundry': 'uniform_outfit', 'trouser': 'uniform_outfit',
    'shirt': 'uniform_outfit', 'bonnet': 'uniform_outfit', 'badge': 'uniform_outfit',
    'clog': 'uniform_outfit', 'mitt': 'uniform_outfit',
    'schedule': 'schedule_plan', 'routine': 'schedule_plan', 'occasion': 'schedule_plan',
    'option': 'choice_option', 'prefer': 'choice_option', 'preferred': 'choice_option',
    'select': 'choice_option', 'selected': 'choice_option', 'deciding': 'choice_option',
    'creek': 'creek_stream', 'brook': 'creek_stream', 'streaming': 'creek_stream',
    'waterfall': 'waterfall_cascade', 'gush': 'waterfall_cascade',
    'cove': 'marine_ocean', 'marine': 'marine_ocean', 'shrimp': 'marine_ocean', 'clam': 'marine_ocean',
    'wilderness': 'wilderness_nature',
    'shield': 'shield_guard', 'safe': 'protect', 'survival': 'protect', 'exposed': 'protect',
    'vulnerable': 'shield_guard', 'fort': 'shield_guard', 'brave': 'shield_guard',
    'bravely': 'shield_guard', 'bravery': 'shield_guard',
    'ceremony': 'festival_ceremony', 'feast': 'festival_ceremony', 'event': 'festival_ceremony',
    'rejoice': 'celebrate', 'clown': 'festival_ceremony', 'clapping': 'celebrate',
    'theater': 'theater_stage', 'dramatic': 'theater_stage', 'role': 'theater_stage',
    'perform': 'theater_stage', 'cartoon': 'art_palette', 'acrobat': 'theater_stage',
    'commander': 'commander_leader', 'leadership': 'commander_leader', 'officer': 'commander_leader',
    'governor': 'branches_of_government', 'official': 'branches_of_government',
    'almighty': 'commander_leader',
    'council': 'council_meeting', 'agreement': 'cooperation',
    'apprentice': 'apprentice_learner', 'teaching': 'apprentice_learner', 'instruct': 'apprentice_learner',
    'academy': 'apprentice_learner', 'class': 'apprentice_learner', 'junior': 'apprentice_learner',
    'disguise': 'disguise_mask', 'secret': 'disguise_mask', 'conceal': 'disguise_mask',
    'concealed': 'disguise_mask', 'unseen': 'disguise_mask', 'mock': 'disguise_mask',
    'cluster': 'cluster_group', 'piles': 'cluster_group', 'group': 'cluster_group',
    'crowd': 'cluster_group', 'squad': 'cluster_group', 'several': 'cluster_group',
    'numerous': 'cluster_group', 'abundant': 'cluster_group', 'variety': 'cluster_group',
    'suite': 'cluster_group', 'stacked': 'layer',
    'billion': 'billion_number', 'triple': 'triangle', 'single': 'place_value', 'twice': 'multiply',
    'barley': 'grain_barley', 'atlas': 'atlas_map', 'site': 'position',
    'doorstep': 'shelter', 'doormat': 'shelter', 'interior': 'shelter',
    'home': 'family_home', 'comfy': 'shelter', 'railing': 'boundary',
    'synthetic': 'synthetic_material', 'chemical': 'chemical_reaction', 'oxide': 'molecule',
    'tolerance': 'tolerance_respect', 'kindness': 'tolerance_respect', 'forgive': 'tolerance_respect',
    'mercy': 'tolerance_respect', 'sympathy': 'tolerance_respect', 'loving': 'tolerance_respect',
    'welcome': 'tolerance_respect', 'welcoming': 'tolerance_respect', 'console': 'tolerance_respect',
    'trust': 'cooperation', 'loyal': 'cooperation', 'loyalty': 'cooperation', 'promise': 'cooperation',
    'pledge': 'cooperation', 'vow': 'cooperation', 'sworn': 'cooperation', 'rely': 'cooperation',
    'engage': 'cooperation', 'engaged': 'cooperation',
    'apology': 'communicate', 'apologize': 'communicate', 'admire': 'celebrate',
    'admiration': 'celebrate', 'honor': 'celebrate',
    'terminology': 'terminology_terms', 'word': 'terminology_terms', 'name': 'terminology_terms',
    'nickname': 'terminology_terms', 'usage': 'terminology_terms',
    'erupt': 'natural_disaster', 'explosion': 'natural_disaster', 'volcanic': 'natural_disaster',
    'blasted': 'natural_disaster', 'wreckage': 'natural_disaster', 'wrecked': 'natural_disaster',
    'shattered': 'natural_disaster', 'destroyed': 'natural_disaster', 'smash': 'natural_disaster',
    'glad': 'emotion_joy', 'joyful': 'emotion_joy', 'joyfully': 'emotion_joy',
    'merry': 'emotion_joy', 'merrily': 'emotion_joy', 'cheerful': 'emotion_joy',
    'pleased': 'emotion_joy', 'pleasant': 'emotion_joy', 'thrilled': 'emotion_joy',
    'thrill': 'emotion_joy', 'thrilling': 'emotion_joy', 'excitement': 'emotion_joy',
    'amused': 'emotion_joy', 'hooray': 'emotion_joy', 'hurrah': 'emotion_joy',
    'sweetly': 'emotion_joy', 'sweetheart': 'emotion_joy', 'fond': 'emotion_joy',
    'charming': 'emotion_joy', 'whoop': 'emotion_joy', 'giddy': 'emotion_joy',
    'humour': 'emotion_joy', 'rosy': 'emotion_joy', 'feel': 'emotion_joy', 'emotion': 'emotion_joy',
    'sadness': 'emotion_sorrow', 'sorrow': 'emotion_sorrow', 'unhappy': 'emotion_sorrow',
    'weep': 'emotion_sorrow', 'weeping': 'emotion_sorrow', 'sobbing': 'emotion_sorrow',
    'glum': 'emotion_sorrow', 'gloom': 'emotion_sorrow', 'gloomy': 'emotion_sorrow',
    'regret': 'emotion_sorrow', 'pity': 'emotion_sorrow', 'heartbreak': 'emotion_sorrow',
    'grumpy': 'emotion_sorrow', 'ashamed': 'emotion_sorrow', 'disgrace': 'emotion_sorrow',
    'angry': 'emotion_anger', 'furious': 'emotion_anger', 'mad': 'emotion_anger',
    'madly': 'emotion_anger', 'temper': 'emotion_anger', 'tantrum': 'emotion_anger',
    'frantic': 'emotion_anger', 'fiercely': 'emotion_anger', 'bully': 'emotion_anger',
    'harsh': 'emotion_anger', 'violent': 'emotion_anger', 'violence': 'emotion_anger',
    'outrage': 'emotion_anger', 'raging': 'emotion_anger', 'frenzy': 'emotion_anger',
    'roaring': 'emotion_anger', 'snarl': 'emotion_anger', 'vicious': 'emotion_anger',
    'insult': 'emotion_anger',
    'fearful': 'emotion_fear', 'fearsome': 'emotion_fear', 'alarmed': 'emotion_fear',
    'horrified': 'emotion_fear', 'horrid': 'emotion_fear', 'horribly': 'emotion_fear',
    'dreaded': 'emotion_fear', 'shudder': 'emotion_fear', 'agitated': 'emotion_fear',
    'distress': 'emotion_fear', 'hysterical': 'emotion_fear', 'dazed': 'emotion_fear',
    'stun': 'emotion_fear', 'quiver': 'emotion_fear', 'quivering': 'emotion_fear',
    'shivering': 'emotion_fear', 'shy': 'emotion_fear', 'shyly': 'emotion_fear',
    'bewildered': 'question_unknown', 'baffled': 'question_unknown',
    'attitude': 'perspective', 'view': 'perspective',
    'novel': 'story_book', 'classic': 'story_book', 'edition': 'story_book', 'title': 'story_book',
    'headline': 'news_press', 'reporter': 'news_press', 'news': 'news_press', 'blog': 'news_press',
    'sailboat': 'boat_sail', 'sailing': 'boat_sail', 'rowing': 'boat_sail', 'paddle': 'boat_sail',
    'overboard': 'boat_sail',
    'stormy': 'weather_storm', 'thundering': 'weather_storm', 'breezy': 'weather_storm',
    'raindrop': 'precipitation', 'drenched': 'precipitation', 'misty': 'condense',
    'dark': 'shadow_dark', 'darkness': 'shadow_dark', 'shadowy': 'shadow_dark',
    'shades': 'shadow_dark', 'dimly': 'shadow_dark', 'eerie': 'shadow_dark',
    'sinister': 'shadow_dark', 'blackened': 'shadow_dark', 'fade': 'shadow_dark', 'fading': 'shadow_dark',
    'brighten': 'sunlight_ray', 'brilliant': 'sunlight_ray', 'glint': 'sunlight_ray',
    'twinkle': 'sunlight_ray', 'dawned': 'sunlight_ray',
    'warmth': 'thermometer', 'warming': 'thermometer', 'warmly': 'thermometer',
    'laser': 'wavelength', 'silvery': 'reflection', 'reappear': 'reflection',
    'ripple': 'water_wave', 'surge': 'water_wave', 'muddy': 'sedimentary', 'rust': 'erosion',
    'anthem': 'music_harmony', 'squawk': 'sound_wave', 'crackle': 'sound_wave', 'boom': 'sound_wave',
    'buzz': 'sound_wave', 'whirring': 'sound_wave', 'creak': 'sound_wave', 'hissing': 'sound_wave',
    'howling': 'sound_wave', 'wail': 'sound_wave', 'croak': 'sound_wave', 'snorting': 'respiration',
    'chattering': 'communicate', 'mutter': 'communicate', 'muttering': 'communicate',
    'murmuring': 'communicate', 'speaker': 'communicate',
    'stain': 'art_palette', 'appearance': 'art_palette', 'gorgeous': 'art_palette',
    'splendid': 'art_palette', 'elegant': 'art_palette', 'shabby': 'art_palette',
    'messy': 'art_palette', 'snapshot': 'art_palette', 'dainty': 'art_palette',
    'injured': 'bandage_care', 'hurt': 'bandage_care', 'hurting': 'bandage_care',
    'aching': 'bandage_care', 'healing': 'bandage_care', 'sling': 'bandage_care',
    'limp': 'bandage_care', 'sick': 'immune_system', 'breathless': 'respiration',
    'sweating': 'respiration', 'sweaty': 'respiration', 'puffing': 'respiration',
    'drained': 'energy', 'weary': 'energy', 'feeble': 'energy', 'weakness': 'energy',
    'man': 'person_figure', 'she': 'person_figure', 'he': 'person_figure', 'being': 'person_figure',
    'folks': 'person_figure', 'nobody': 'person_figure', 'someone': 'person_figure',
    'pal': 'person_figure', 'mate': 'person_figure', 'companion': 'person_figure',
    'girlfriend': 'person_figure', 'rider': 'person_figure', 'mortal': 'person_figure',
    'elderly': 'ancestor', 'kneeling': 'person_figure', 'pose': 'person_figure',
    'alone': 'person_figure', 'lone': 'person_figure', 'solitary': 'person_figure',
    'dad': 'family_home', 'marriage': 'family_home', 'marry': 'family_home',
    'late': 'clock_time', 'later': 'clock_time', 'latest': 'clock_time',
    'suddenly': 'clock_time', 'once': 'clock_time', 'ever': 'clock_time', 'eternity': 'clock_time',
    'nowadays': 'clock_time', 'ticking': 'clock_time', 'prompt': 'clock_time', 'promptly': 'clock_time',
    'rarely': 'clock_time', 'period': 'timeline_history', 'generation': 'timeline_history',
    'antique': 'timeline_history', 'modern': 'invent', 'constantly': 'cycle',
    'haste': 'speed', 'hasten': 'speed', 'rapid': 'speed', 'rapidly': 'speed',
    'dashing': 'speed', 'sprint': 'speed',
    'danger': 'warning_hazard', 'risky': 'warning_hazard', 'urgent': 'warning_hazard',
    'urgently': 'warning_hazard', 'ominous': 'warning_hazard', 'menacing': 'warning_hazard',
    'doom': 'warning_hazard', 'robbery': 'warning_hazard',
    'unfamiliar': 'question_unknown', 'unknown': 'question_unknown', 'peculiar': 'question_unknown',
    'strange': 'question_unknown', 'weird': 'question_unknown', 'bizarre': 'question_unknown',
    'exotic': 'question_unknown', 'unsure': 'question_unknown', 'doubtful': 'question_unknown',
    'surprised': 'question_unknown', 'astonished': 'question_unknown', 'unexpected': 'question_unknown',
    'miracle': 'question_unknown', 'awe': 'question_unknown', 'goggle': 'observe',
    'replication': 'mitosis', 'related': 'connect_link', 'relate': 'connect_link',
    'connect': 'connect_link', 'relative': 'compare', 'response': 'communicate', 'respond': 'communicate',
    'provide': 'resource', 'available': 'resource',
    'capable': 'invent', 'ability': 'invent', 'talent': 'invent',
    'basic': 'structure', 'crucial': 'evidence', 'vital': 'heart_organ', 'main': 'main_idea',
    'standard': 'rule_law', 'legal': 'rule_law', 'illegal': 'rule_law', 'duty': 'rule_law',
    'obey': 'rule_law', 'doctrine': 'rule_law', 'status': 'bar_graph', 'civil': 'citizen',
    'warrant': 'rule_law', 'candidate': 'ballot', 'independence': 'freedom', 'necessarily': 'rule_law',
    'accomplish': 'goal', 'attain': 'goal', 'victory': 'celebrate', 'glory': 'celebrate',
    'fame': 'celebrate', 'celebrity': 'celebrate', 'famous': 'celebrate', 'winning': 'celebrate',
    'successful': 'goal', 'failure': 'mistake_fix', 'mistake': 'mistake_fix', 'mistakes': 'mistake_fix', 'mistaken': 'mistake_fix',
    'careless': 'mistake_fix', 'undone': 'mistake_fix', 'fib': 'mistake_fix', 'false': 'mistake_fix', 'liar': 'mistake_fix',
    'improvement': 'progress',
    'believe': 'concept', 'believing': 'concept', 'faith': 'concept', 'hopeful': 'goal',
    'know': 'memory', 'minded': 'memory', 'supposedly': 'hypothesis',
    'real': 'truth', 'reality': 'truth', 'genuine': 'truth', 'honestly': 'truth',
    'certainty': 'truth', 'sure': 'truth', 'literally': 'truth', 'confess': 'truth',
    'sale': 'market', 'credit': 'market', 'purchase': 'market', 'stock': 'market', 'booth': 'market',
    'job': 'entrepreneur', 'career': 'entrepreneur', 'employ': 'entrepreneur', 'belongings': 'market',
    'huge': 'expand', 'enormous': 'expand', 'enormously': 'expand', 'immense': 'expand', 'swollen': 'expand',
    'tiny': 'shrink', 'small': 'shrink', 'trivial': 'shrink', 'less': 'inequality',
    'reduction': 'shrink', 'slash': 'fraction', 'fragment': 'fraction',
    'join': 'combine', 'together': 'combine', 'blend': 'mixture', 'split': 'separate',
    'splitting': 'separate', 'unique': 'prime_number', 'fuse': 'combine',
    'size': 'measure', 'sized': 'measure', 'degree': 'thermometer', 'mile': 'distance',
    'dot': 'atom', 'dotted': 'atom', 'speck': 'atom', 'elsewhere': 'distance',
    'repeat': 'cycle', 'repeating': 'cycle', 'rerun': 'cycle', 'nonstop': 'cycle', 'often': 'frequency',
    'typical': 'mean', 'usual': 'mean', 'unusually': 'outlier', 'generally': 'mean',
    'regularly': 'pattern', 'irregular': 'pattern', 'roughly': 'estimate', 'precisely': 'measure_tool',
    'feature': 'text_feature', 'outline': 'text_feature', 'tab': 'text_feature', 'highlight': 'text_feature',
    'designed': 'invent', 'device': 'wheel_and_axle', 'mobile': 'transport', 'rig': 'pulley',
    'drill': 'screw_machine', 'cam': 'wheel_and_axle',
    'notice': 'attention', 'sight': 'observe', 'visible': 'observe', 'magnify': 'microscope',
    'microscopic': 'microscope', 'scope': 'telescope', 'curiosity': 'discover', 'fascinated': 'discover',
    'recognise': 'observe',
    'hint': 'context_clue', 'suggest': 'concept', 'suggestion': 'concept',
    'remark': 'dialogue', 'announce': 'signal', 'declare': 'dialogue', 'express': 'dialogue',
    'convince': 'debate', 'arguing': 'debate', 'argument': 'debate', 'disbelief': 'debate',
    'criticism': 'debate', 'cheeky': 'dialogue', 'gab': 'dialogue', 'brag': 'dialogue', 'tease': 'dialogue',
    'deny': 'veto', 'ban': 'veto', 'banned': 'veto', 'prevent': 'boundary', 'blocking': 'boundary',
    'limit': 'boundary', 'limited': 'boundary', 'rim': 'circumference', 'imprison': 'boundary',
    'framed': 'structure', 'folding': 'symmetry', 'coiled': 'chromosome', 'chained': 'connect_link',
    'bonds': 'molecule', 'attachment': 'connect_link',
    'carbon': 'atom', 'creature': 'ecosystem', 'beast': 'ecosystem', 'goblin': 'fable',
    'ogre': 'fable', 'gnome': 'fable', 'alive': 'life_cycle', 'rot': 'decomposer', 'rotting': 'decomposer',
    'archway': 'continent', 'den': 'habitat', 'lair': 'habitat', 'tame': 'habitat', 'stray': 'migration',
    'trash': 'nonrenewable', 'dump': 'nonrenewable', 'wasting': 'nonrenewable',
    'guided': 'compass_rose', 'path': 'direction', 'wandering': 'direction', 'steering': 'wheel_and_axle',
    'departure': 'translation_geo', 'trip': 'migration',
    'nook': 'angle', 'hoist': 'pulley', 'heave': 'force', 'pounded': 'force', 'whack': 'force',
    'exert': 'force', 'tension': 'force', 'scrape': 'friction', 'grinding': 'friction',
    'tighten': 'screw_machine', 'loosened': 'screw_machine', 'padded': 'insulator', 'sleek': 'friction',
    'slimy': 'liquid', 'juicy': 'liquid', 'doughnut': 'circumference', 'hotdog': 'nutrition',
    'cinnamon': 'nutrition', 'napkin': 'square', 'dine': 'nutrition', 'graze': 'herbivore',
    'simple': 'simplify', 'simplicity': 'simplify', 'neighboring': 'border',
    'indifferent': 'balance', 'excess': 'surplus', 'behaviour': 'cooperation',
    'competition': 'compare', 'couple': 'equal_sign', 'pair': 'equal_sign',
    "introduce": "introduce_greeting", "greeting": "introduce_greeting", "farewell": "introduce_greeting", "goodbye": "introduce_greeting", "hi": "introduce_greeting", "reception": "introduce_greeting",
    "agree": "agreement_handshake", "insist": "agreement_handshake", "confirm": "agreement_handshake", "acknowledge": "agreement_handshake", "approval": "agreement_handshake", "assure": "agreement_handshake",
    "assured": "agreement_handshake", "permission": "agreement_handshake", "allow": "agreement_handshake", "let": "agreement_handshake", "yes": "agreement_handshake", "decide": "choice_decision",
    "determined": "choice_decision", "intention": "choice_decision", "intended": "choice_decision", "intend": "choice_decision", "decidedly": "choice_decision", "manage": "choice_decision",
    "easy": "choice_decision", "easily": "choice_decision", "courage": "courage_shield", "dare": "courage_shield", "confident": "courage_shield", "boldly": "courage_shield",
    "coward": "courage_shield", "cowardly": "courage_shield", "hesitate": "courage_shield", "hesitation": "courage_shield", "able": "courage_shield", "imagination": "imagination_spark",
    "imaginary": "imagination_spark", "create": "imagination_spark", "creator": "imagination_spark", "invention": "imagination_spark", "inspired": "imagination_spark", "marvel": "imagination_spark",
    "muse": "imagination_spark", "contrive": "imagination_spark", "hope": "imagination_spark", "wish": "imagination_spark", "knowledge": "wisdom_owl", "genius": "wisdom_owl",
    "smart": "wisdom_owl", "wise": "wisdom_owl", "cunning": "wisdom_owl", "sensible": "wisdom_owl", "philosopher": "wisdom_owl", "philosophical": "wisdom_owl",
    "thoughtfully": "wisdom_owl", "ignorance": "wisdom_owl", "wit": "wisdom_owl", "recognize": "memory_recall", "familiar": "memory_recall", "familiarity": "memory_recall",
    "reminder": "memory_recall", "noted": "memory_recall", "recording": "memory_recall", "asleep": "memory_recall", "doze": "memory_recall", "remember": "memory_recall",
    "forget": "memory_recall", "note": "memory_recall", "joke": "comedy_masks", "comedy": "comedy_masks", "comic": "comedy_masks", "humor": "comedy_masks",
    "laughter": "comedy_masks", "delight": "comedy_masks", "delighted": "comedy_masks", "ridiculous": "comedy_masks", "fun": "comedy_masks", "speech": "speech_bubble",
    "message": "speech_bubble", "tell": "speech_bubble", "report": "speech_bubble", "explanation": "speech_bubble", "exclamation": "speech_bubble", "murmur": "speech_bubble",
    "proclamation": "speech_bubble", "spoken": "speech_bubble", "frankly": "speech_bubble", "say": "speech_bubble", "utterance": "speech_bubble", "rhetoric": "speech_bubble",
    "call": "speech_bubble", "voice": "speech_bubble", "speak": "speech_bubble", "reply": "speech_bubble", "excuse": "speech_bubble", "media": "media_broadcast",
    "advertisement": "media_broadcast", "movie": "media_broadcast", "broadcast": "media_broadcast", "poster": "media_broadcast", "society": "community_village", "social": "community_village",
    "socialize": "community_village", "public": "community_village", "village": "community_village", "inhabitant": "community_village", "acquaintance": "community_village", "associated": "community_village",
    "association": "community_village", "mob": "community_village", "common": "community_village", "popular": "community_village", "campus": "campus_hall", "headquarter": "campus_hall",
    "library": "story_book", "librarian": "story_book", "textbook": "story_book", "book": "story_book", "story": "story_book", "tale": "story_book",
    "lesson": "story_book", "syllabus": "story_book", "passage": "story_book", "transcribe": "story_book", "transcription": "story_book", "scholarship": "story_book",
    "dissertation": "story_book", "scripture": "story_book", "semester": "schedule_plan", "year": "clock_time", "adventure": "adventure_compass", "explorer": "adventure_compass",
    "mission": "adventure_compass", "tracking": "adventure_compass", "seeking": "adventure_compass", "journey": "atlas_map", "pathway": "atlas_map", "way": "atlas_map",
    "place": "atlas_map", "wherever": "atlas_map", "nowhere": "atlas_map", "anywhere": "atlas_map", "stair": "staircase_ascend", "ascend": "staircase_ascend",
    "climb": "staircase_ascend", "mount": "staircase_ascend", "mounted": "staircase_ascend", "clamber": "staircase_ascend", "rise": "staircase_ascend", "risen": "staircase_ascend",
    "towering": "staircase_ascend", "upward": "staircase_ascend", "vertical": "staircase_ascend", "puzzle": "puzzle_piece", "riddle": "puzzle_piece", "fit": "puzzle_piece",
    "fitted": "puzzle_piece", "matching": "puzzle_piece", "match": "puzzle_piece", "solve": "puzzle_piece", "impossible": "puzzle_piece", "impossibly": "puzzle_piece",
    "game": "puzzle_piece", "piece": "puzzle_piece", "maze": "puzzle_piece", "fix": "repair_wrench", "reconstruct": "repair_wrench", "reinforce": "repair_wrench",
    "manual": "repair_wrench", "equipment": "repair_wrench", "kit": "repair_wrench", "craft": "repair_wrench", "manageable": "repair_wrench", "workman": "repair_wrench",
    "use": "repair_wrench", "weave": "weave_fabric", "sew": "weave_fabric", "cloth": "weave_fabric", "tattered": "weave_fabric", "tuck": "weave_fabric",
    "strand": "weave_fabric", "wear": "uniform_outfit", "arrow": "arrow_target", "missile": "arrow_target", "target": "arrow_target", "reach": "arrow_target",
    "aim": "arrow_target", "bubble": "bubble_sphere", "foam": "bubble_sphere", "airy": "bubble_sphere", "clasp": "clasp_buckle", "buckle": "clasp_buckle",
    "fasten": "clasp_buckle", "grip": "clasp_buckle", "handy": "clasp_buckle", "hand": "clasp_buckle", "bead": "bead_necklace", "pearl": "bead_necklace",
    "dollar": "currency", "wealthy": "currency", "cost": "currency", "sponsorship": "currency", "earned": "currency", "gross": "currency",
    "commotion": "commotion_noise", "noise": "commotion_noise", "crashing": "commotion_noise", "groan": "commotion_noise", "scoff": "commotion_noise", "sneer": "commotion_noise",
    "flurry": "commotion_noise", "jumble": "commotion_noise", "nuisance": "commotion_noise", "thunder": "weather_storm", "turbulent": "weather_storm", "wind": "weather_storm",
    "ruin": "damage_crack", "ruined": "damage_crack", "destroy": "damage_crack", "rip": "damage_crack", "ripped": "damage_crack", "crumpled": "damage_crack",
    "harm": "damage_crack", "accident": "damage_crack", "incident": "damage_crack", "emergency": "warning_hazard", "fragile": "fragile_glass", "delicate": "fragile_glass",
    "brittle": "fragile_glass", "graceful": "fragile_glass", "blur": "blur_focus", "blurred": "blur_focus", "clear": "blur_focus", "clearly": "blur_focus",
    "obviously": "blur_focus", "invisible": "blur_focus", "visual": "blur_focus", "spectacles": "blur_focus", "peer": "blur_focus", "glaring": "blur_focus",
    "jagged": "jagged_edge", "streaked": "jagged_edge", "carved": "jagged_edge", "pierce": "jagged_edge", "pierced": "jagged_edge", "piercing": "jagged_edge",
    "lighting": "lighting_lamp", "flicker": "lighting_lamp", "light": "lighting_lamp", "glow": "lighting_lamp", "cricket": "cricket_insect", "grasshopper": "cricket_insect",
    "hawk": "wilderness_nature", "yak": "herbivore", "bull": "herbivore", "fur": "herbivore", "shaggy": "herbivore", "hairy": "herbivore",
    "pesticide": "warning_hazard", "herbicide": "warning_hazard", "cobweb": "cobweb_spider", "web": "cobweb_spider", "dusty": "cobweb_spider", "smell": "smell_scent",
    "smelly": "smell_scent", "smelling": "smell_scent", "scent": "smell_scent", "fragrance": "smell_scent", "sniff": "smell_scent", "sneeze": "smell_scent",
    "odor": "smell_scent", "habit": "habit_cycle", "practice": "habit_cycle", "practise": "habit_cycle", "practitioner": "habit_cycle", "tendency": "habit_cycle",
    "tend": "habit_cycle", "regular": "habit_cycle", "ordinary": "habit_cycle", "behave": "habit_cycle", "behavior": "habit_cycle", "conventional": "habit_cycle",
    "repeatedly": "habit_cycle", "condition": "condition_check", "require": "condition_check", "required": "condition_check", "rule": "condition_check", "regulation": "condition_check",
    "procedure": "condition_check", "formal": "condition_check", "strictly": "condition_check", "necessary": "condition_check", "unnecessary": "condition_check", "restricted": "condition_check",
    "prohibited": "condition_check", "detention": "condition_check", "advantage": "advantage_scale", "superior": "advantage_scale", "worthy": "advantage_scale", "supreme": "advantage_scale",
    "grand": "advantage_scale", "majesty": "advantage_scale", "prominent": "advantage_scale", "profound": "advantage_scale", "tremendous": "advantage_scale", "favorite": "advantage_scale",
    "special": "advantage_scale", "prize": "advantage_scale", "optimal": "advantage_scale", "optimum": "advantage_scale", "score": "score_tally", "dozen": "score_tally",
    "thousand": "score_tally", "total": "score_tally", "totally": "score_tally", "quantity": "score_tally", "bulk": "score_tally", "portion": "fraction",
    "lot": "score_tally", "abundance": "score_tally", "plentiful": "score_tally", "sufficiently": "score_tally", "insufficient": "score_tally", "bullet": "score_tally",
    "mark": "score_tally", "marked": "score_tally", "contain": "contain_jar", "contained": "contain_jar", "include": "contain_jar", "involve": "contain_jar",
    "involved": "contain_jar", "collection": "contain_jar", "bin": "contain_jar", "parcel": "contain_jar", "embed": "contain_jar", "within": "contain_jar",
    "inside": "contain_jar", "bunch": "cluster_group", "handful": "cluster_group", "set": "cluster_group", "among": "cluster_group", "section": "fraction",
    "series": "sequence", "version": "version_draft", "form": "version_draft", "copy": "version_draft", "description": "version_draft", "article": "news_press",
    "signature": "version_draft", "signed": "version_draft", "token": "version_draft", "topic": "main_idea", "property": "property_estate", "belong": "property_estate",
    "own": "property_estate", "estate": "property_estate", "possession": "property_estate", "private": "property_estate", "vault": "property_estate", "portal": "property_estate",
    "palace": "family_home", "habitable": "family_home", "snug": "family_home", "mall": "market", "polite": "courtesy_gift", "courtesy": "courtesy_gift",
    "kindly": "courtesy_gift", "friendly": "courtesy_gift", "amiable": "courtesy_gift", "affection": "courtesy_gift", "beloved": "courtesy_gift", "humane": "courtesy_gift",
    "honest": "courtesy_gift", "sincere": "courtesy_gift", "innocent": "courtesy_gift", "innocently": "courtesy_gift", "gratefully": "courtesy_gift", "thankfully": "courtesy_gift",
    "thankful": "courtesy_gift", "please": "courtesy_gift", "treat": "courtesy_gift", "offering": "courtesy_gift", "like": "courtesy_gift", "love": "courtesy_gift",
    "sorry": "courtesy_gift", "thank": "courtesy_gift", "dispute": "conflict_dispute", "revenge": "conflict_dispute", "spite": "conflict_dispute", "adverse": "conflict_dispute",
    "injustice": "conflict_dispute", "unfair": "conflict_dispute", "offensive": "conflict_dispute", "insolent": "conflict_dispute", "resent": "conflict_dispute", "complaint": "conflict_dispute",
    "accused": "conflict_dispute", "censor": "conflict_dispute", "sin": "conflict_dispute", "wicked": "conflict_dispute", "guilty": "conflict_dispute", "brutal": "conflict_dispute",
    "threaten": "conflict_dispute", "hinder": "conflict_dispute", "support": "support_helping", "comfort": "support_helping", "comforting": "support_helping", "reassuring": "support_helping",
    "encouraged": "support_helping", "rescue": "support_helping", "safety": "support_helping", "welfare": "support_helping", "relieve": "support_helping", "relief": "support_helping",
    "depend": "support_helping", "survive": "support_helping", "aid": "support_helping", "helplessly": "support_helping", "adjacent": "adjacent_neighbors", "beside": "adjacent_neighbors",
    "midway": "adjacent_neighbors", "beyond": "adjacent_neighbors", "beneath": "adjacent_neighbors", "exterior": "adjacent_neighbors", "along": "adjacent_neighbors", "widespread": "widespread_reach",
    "vast": "widespread_reach", "broadly": "widespread_reach", "extension": "widespread_reach", "endless": "widespread_reach", "increasingly": "widespread_reach", "span": "widespread_reach",
    "longitudinal": "widespread_reach", "wide": "widespread_reach", "forever": "clock_time", "prolonged": "clock_time", "continual": "clock_time", "continually": "clock_time",
    "time": "clock_time", "moment": "clock_time", "soon": "clock_time", "recently": "clock_time", "formerly": "clock_time", "former": "clock_time",
    "latter": "clock_time", "then": "sequence", "initially": "clock_time", "ultimate": "clock_time", "ultimately": "clock_time", "temporary": "clock_time",
    "already": "clock_time", "seldom": "clock_time", "rare": "clock_time", "instantaneous": "clock_time", "aged": "clock_time", "linger": "clock_time",
    "always": "clock_time", "sometimes": "clock_time", "chronic": "bandage_care", "surgeon": "bandage_care", "chemotherapy": "bandage_care", "antibiotic": "bandage_care",
    "diagnostic": "bandage_care", "trauma": "bandage_care", "symptom": "bandage_care", "discomfort": "bandage_care", "ill": "bandage_care", "pain": "bandage_care",
    "numb": "bandage_care", "care": "bandage_care", "activate": "activate_switch", "operate": "activate_switch", "launch": "activate_switch", "start": "activate_switch",
    "begin": "activate_switch", "wake": "activate_switch", "woke": "activate_switch", "react": "activate_switch", "stop": "warning_hazard", "halt": "warning_hazard",
    "cease": "warning_hazard", "quit": "warning_hazard", "end": "warning_hazard", "cautious": "warning_hazard", "sustainable": "sustainable_recycle", "clean": "sustainable_recycle",
    "natural": "wilderness_nature", "naturally": "wilderness_nature", "vegetation": "wilderness_nature", "bracken": "wilderness_nature", "ecology": "ecosystem", "wheat": "grain_barley",
    "ravine": "valley", "stream": "creek_stream", "breeze": "atmosphere_layers", "rainfall": "precipitation", "sprinkle": "precipitation", "multi": "prefix_multi",
    "multinational": "prefix_multi", "many": "prefix_multi", "semi": "prefix_semi", "halfway": "prefix_semi", "micro": "prefix_micro", "bit": "prefix_micro",
    "inch": "measure_tool", "meter": "measure_tool", "meters": "measure_tool", "unstable": "balance_scale",
    "consultation": "council_meeting", "discrimination": "fairness", "effectiveness": "arrow_target",
    "emergence": "life_cycle", "grasp": "support_helping", "actively": "activate_switch",
    "positively": "advantage_scale", "incredible": "amaze_burst", "incredibly": "amaze_burst",
    "terribly": "emotion_sorrow", "nasty": "emotion_anger", "primitive": "timeline_history",
    "discharge": "signal", "anti": "prefix_anti", "unlike": "prefix_anti", "different": "prefix_anti", "uncommon": "question_unknown", "abnormal": "question_unknown",
    "quiz": "question_unknown", "exam": "question_unknown", "doubt": "question_unknown", "unaware": "question_unknown", "non": "prefix_non", "null": "prefix_non",
    "none": "prefix_non", "nothing": "prefix_non", "absence": "prefix_non", "inability": "prefix_non", "unable": "prefix_non", "useless": "prefix_non",
    "never": "prefix_non", "without": "prefix_non", "neo": "prefix_neo", "new": "prefix_neo", "fresh": "prefix_neo", "anew": "prefix_neo",
    "contemporary": "prefix_neo", "friend": "person_figure", "friends": "person_figure", "adult": "person_figure", "somebody": "person_figure", "member": "person_figure",
    "staff": "person_figure", "face": "person_figure", "hair": "person_figure", "father": "family_home", "daddy": "family_home", "papa": "family_home",
    "grandfather": "family_home", "uncle": "family_home", "maternal": "family_home", "air": "atmosphere_layers", "airplane": "transport", "shuttle": "transport",
    "radar": "signal", "send": "signal", "sent": "signal", "encode": "signal", "questionnaire": "survey", "vitamin": "nutrition",
    "yeast": "fungus", "enzyme": "cell", "amino": "molecule", "protein": "molecule", "phosphate": "periodic_table", "potassium": "periodic_table",
    "chloride": "periodic_table", "proton": "atom", "ion": "atom", "nitrogen": "periodic_table", "epidemic": "virus", "epidemiology": "virus",
    "fetal": "life_cycle", "marrow": "skeleton", "abdominal": "stomach", "coronary": "heart_organ", "pulse": "heart_organ", "cortex": "brain",
    "neural": "neuron", "sensory": "brain", "receptor": "neuron", "physiological": "heart_organ", "metabolism": "stomach", "secrete": "cell",
    "urine": "liquid", "infinity": "number_line", "pi": "circumference", "calculus": "coordinate_plane", "algorithm": "pattern", "binomial": "equation",
    "deviation": "boxplot", "regression": "scatterplot", "convergence": "intersect", "converge": "intersect", "deflection": "reflection_geo", "oscillation": "sound_wave",
    "flux": "water_wave", "inversion": "reflection_geo", "invert": "reflection_geo", "discrete": "integer", "numerical": "number_line", "preliminary": "sequence",
    "residual": "remainder", "residue": "remainder", "static": "inertia", "quantum": "atom", "thermal": "thermometer", "elastic": "motion",
    "elasticity": "motion", "valve": "circuit", "filtration": "dissolve", "dilute": "solution", "diffusion": "dissolve", "dye": "art_palette",
    "aerosol": "gas", "helix": "chromosome", "capillary": "blood_vessel", "syntax": "phrase", "syntactic": "phrase", "dialect": "dialogue",
    "analogy": "compare", "comma": "phrase", "parenthesis": "phrase", "bracket": "symbolism", "erase": "mistake_fix", "sketch": "art_palette",
    "motif": "pattern", "repertoire": "music_harmony", "novice": "apprentice_learner", "undergraduate": "apprentice_learner", "postgraduate": "apprentice_learner", "seminar": "council_meeting",
    "stereotype": "categorize", "paradigm": "concept", "pragmatic": "choice_decision", "retrieve": "memory_recall", "simulate": "hypothesis", "simulation": "hypothesis",
    "specimen": "microscope", "morphology": "classify", "morphological": "classify", "niche": "habitat", "degrade": "decomposer", "reservoir": "water_table",
    "irrigation": "water_table", "slab": "solid", "rack": "table_data", "slot": "table_data", "stack": "table_data", "stripe": "pattern",
    "node": "network", "locus": "coordinate_plane", "facet": "polygon", "vector": "force", "trajectory": "motion", "liter": "graduated_cylinder",
    "pound": "balance_scale", "happy": "emotion_joy", "happily": "emotion_joy", "happiness": "emotion_joy", "mood": "emotion_joy", "eager": "emotion_joy",
    "sad": "emotion_sorrow", "sadly": "emotion_sorrow", "cry": "emotion_sorrow", "grieve": "emotion_sorrow", "exhausted": "emotion_sorrow", "bored": "emotion_sorrow",
    "shame": "emotion_sorrow", "solemn": "emotion_sorrow", "solemnly": "emotion_sorrow", "gravely": "emotion_sorrow", "longingly": "emotion_sorrow", "frowning": "emotion_anger",
    "moody": "emotion_anger", "impatient": "emotion_anger", "impatiently": "emotion_anger", "afraid": "emotion_fear", "wary": "emotion_fear", "worrying": "emotion_fear",
    "anxiously": "emotion_fear", "stressed": "emotion_fear", "shocked": "emotion_fear", "shocking": "emotion_fear", "aghast": "emotion_fear", "embarrassed": "emotion_fear",
    "uneasily": "emotion_fear", "desperately": "emotion_fear", "fear": "emotion_fear", "curiously": "question_ask", "question": "question_ask", "hide": "disguise_mask",
    "mask": "disguise_mask", "spy": "disguise_mask", "trick": "disguise_mask", "secrecy": "disguise_mask", "suspicious": "disguise_mask", "suspected": "disguise_mask",
    "probably": "probability", "possibly": "probability", "possibility": "probability", "chance": "probability", "likely": "probability", "unlikely": "probability",
    "bound": "probability", "maybe": "probability", "perhaps": "probability", "possible": "probability", "gigantic": "expand", "plump": "expand",
    "big": "expand", "narrow": "shrink", "narrowly": "shrink", "cramped": "shrink", "double": "multiply", "resemble": "similar",
    "vary": "change", "become": "change", "distinguished": "compare", "inferior": "compare", "absolute": "absolute_value", "drop": "gravity",
    "dropping": "gravity", "dangling": "gravity", "suspended": "gravity", "lowering": "gravity", "fall": "gravity", "low": "gravity",
    "tilt": "inclined_plane", "tilted": "inclined_plane", "lift": "pulley", "hurl": "force", "squash": "force", "beat": "motion",
    "stalked": "motion", "stumble": "motion", "dodging": "motion", "whipping": "motion", "swish": "motion", "dash": "speed",
    "dashed": "speed", "quick": "speed", "quickly": "speed", "twisting": "rotation_geo", "curl": "rotation_geo", "winding": "rotation_geo",
    "stiffly": "solid", "grind": "friction", "scratching": "friction", "mill": "wheel_and_axle", "brushing": "sustainable_recycle", "actually": "truth",
    "example": "concept", "instance": "concept", "particular": "concept", "particularly": "concept", "specific": "concept", "thing": "concept",
    "notion": "concept", "idea": "concept", "primary": "main_idea", "chiefly": "main_idea", "chief": "commander_leader", "principal": "commander_leader",
    "command": "commander_leader", "control": "commander_leader", "controlled": "commander_leader", "lead": "commander_leader", "guide": "commander_leader", "guidance": "commander_leader",
    "govern": "branches_of_government", "follow": "sequence", "following": "sequence", "continue": "sequence", "independent": "freedom", "independently": "freedom",
    "free": "freedom", "leave": "migration", "abandoned": "migration", "remains": "remainder", "remaining": "remainder", "again": "cycle",
    "attempt": "persevere", "attempted": "persevere", "try": "persevere", "seek": "discover", "search": "discover", "learn": "apprentice_learner",
    "teach": "apprentice_learner", "reason": "reflect_think", "reasonable": "reflect_think", "watch": "observe", "see": "observe", "appear": "observe",
    "appearing": "observe", "seem": "observe", "seemingly": "observe", "show": "observe", "listen": "sound_wave", "sound": "sound_wave",
    "record": "record_data", "sign": "signal", "number": "number_line", "line": "number_line", "all": "universe", "each": "unit_rate",
    "only": "unit_rate", "mere": "unit_rate", "merely": "unit_rate", "purely": "unit_rate", "just": "fairness", "fair": "fairness",
    "wrong": "mistake_fix", "live": "life_cycle", "old": "ancestor", "far": "distance", "here": "coordinate", "there": "coordinate",
    "front": "position", "bottom": "position", "stay": "position", "center": "origin", "edge": "border", "barrier": "border",
    "shape": "polygon", "sentence": "clause", "wedding": "celebrate", "bronze": "compound", "tin": "element", "grease": "liquid",
    "need": "scarcity", "few": "scarcity", "done": "goal", "complete": "goal", "another": "addend", "much": "surplus",
    "least": "subtraction", "except": "subtraction", "other": "contrast", "thus": "cause_and_effect", "therefore": "cause_and_effect", "thereby": "cause_and_effect",
    "since": "timeline", "though": "contrast", "although": "contrast", "however": "contrast", "despite": "contrast", "instead": "contrast",
    "rather": "contrast", "nonetheless": "contrast", "regardless": "contrast", "apart": "separate", "about": "estimate", "almost": "estimate",
    "quite": "expand", "otherwise": "choice_option", "chess": "puzzle_piece", "slow": "inertia", "slowly": "inertia", "difficult": "problem",
    "general": "universe",
    "zoo": "zoo_enclosure", "safari": "zoo_enclosure", "platform": "stage_platform", "stage": "stage_platform", "deck": "stage_platform", "post": "mail_post",
    "bag": "mail_post", "handout": "mail_post", "page": "mail_post", "list": "mail_post", "skill": "skill_badge", "master": "skill_badge",
    "excellent": "skill_badge", "impressive": "skill_badge", "fabulous": "skill_badge", "wonderful": "skill_badge", "success": "skill_badge", "win": "skill_badge",
    "won": "skill_badge", "proud": "skill_badge", "proudly": "skill_badge", "pride": "skill_badge", "honour": "chosen_ribbon", "lawyer": "law_gavel",
    "court": "law_gavel", "minister": "law_gavel", "policeman": "law_gavel", "athlete": "athlete_runner", "sport": "athlete_runner", "race": "athlete_runner",
    "coach": "athlete_runner", "expedition": "athlete_runner", "leap": "athlete_runner", "kicking": "athlete_runner", "march": "athlete_runner", "marching": "athlete_runner",
    "oath": "oath_promise", "swear": "oath_promise", "alleged": "oath_promise", "chapter": "oath_promise", "rank": "rank_chevrons", "grade": "rank_chevrons",
    "level": "rank_chevrons", "tier": "rank_chevrons", "incumbent": "rank_chevrons", "intermediate": "rank_chevrons", "prevalence": "rank_chevrons", "descendent": "rank_chevrons",
    "exhibit": "exhibit_display", "museum": "exhibit_display", "statue": "exhibit_display", "portray": "exhibit_display", "portrayal": "exhibit_display", "frame": "exhibit_display",
    "image": "exhibit_display", "photo": "exhibit_display", "model": "exhibit_display", "silent": "silence_mute", "silently": "silence_mute", "hushed": "silence_mute",
    "pause": "silence_mute", "calm": "silence_mute", "calmly": "silence_mute", "tranquil": "silence_mute", "mumble": "silence_mute", "grumble": "silence_mute",
    "reveal": "reveal_curtain", "curtain": "reveal_curtain", "scene": "reveal_curtain", "unintelligible": "question_unknown", "evident": "reveal_curtain", "united": "unity_circle",
    "team": "unity_circle", "club": "unity_circle", "company": "unity_circle", "crew": "unity_circle", "band": "unity_circle", "gathering": "unity_circle",
    "flock": "unity_circle", "suspense": "suspense_cliff", "cliff": "suspense_cliff", "ledge": "suspense_cliff", "corner": "suspense_cliff", "tip": "suspense_cliff",
    "brim": "suspense_cliff", "threshold": "objective_bullseye", "fringe": "suspense_cliff", "technique": "technique_gears", "machine": "technique_gears", "action": "technique_gears",
    "acting": "technique_gears", "act": "technique_gears", "execute": "technique_gears", "execution": "technique_gears", "facilitate": "technique_gears", "mechanism": "technique_gears",
    "rope": "rope_knot", "cord": "rope_knot", "tie": "rope_knot", "chain": "rope_knot", "wire": "rope_knot", "trail": "rope_knot",
    "sword": "sword_blade", "warrior": "sword_blade", "blade": "sword_blade", "fierce": "sword_blade", "lab": "lab_flasks", "oil": "lab_flasks",
    "goo": "lab_flasks", "cups": "cup", "brushes": "brush", "paintbrush": "brush", "shells": "shell", "seashell": "shell", "seashells": "shell", "stamps": "stamp", "cubes": "cube", "bottle": "lab_flasks", "juice": "lab_flasks", "tube": "lab_flasks", "box": "box_crate",
    "chest": "box_crate", "pile": "box_crate", "heap": "box_crate", "pack": "box_crate", "trunk": "box_crate", "tank": "box_crate",
    "kitchen": "kitchen_pot", "supper": "kitchen_pot", "meal": "kitchen_pot", "sugar": "kitchen_pot", "biscuit": "kitchen_pot", "cream": "kitchen_pot",
    "jelly": "kitchen_pot", "sweet": "kitchen_pot", "delicious": "kitchen_pot", "cinema": "cinema_reel", "film": "cinema_reel", "video": "cinema_reel",
    "screen": "cinema_reel", "jazz": "jazz_notes", "song": "jazz_notes", "whistle": "jazz_notes", "echo": "jazz_notes", "horn": "jazz_notes",
    "roar": "jazz_notes", "giggle": "jazz_notes", "laugh": "jazz_notes", "chuckle": "jazz_notes", "cheer": "jazz_notes", "bark": "jazz_notes",
    "yell": "jazz_notes", "scream": "jazz_notes", "hiss": "jazz_notes", "shriek": "jazz_notes", "snort": "jazz_notes", "bellow": "jazz_notes",
    "sigh": "jazz_notes", "gasp": "jazz_notes", "marble": "marble_sphere", "jewel": "marble_sphere", "amber": "marble_sphere", "silver": "marble_sphere",
    "gold": "marble_sphere", "golden": "marble_sphere", "metal": "marble_sphere", "rocky": "marble_sphere", "stony": "marble_sphere", "flint": "marble_sphere",
    "pod": "marble_sphere", "beam": "light_beam", "flash": "light_beam", "spark": "light_beam", "shine": "light_beam", "sunlight": "light_beam",
    "sunshine": "light_beam", "neon": "light_beam", "dawn": "light_beam", "shadow": "shadow_dark", "shade": "shadow_dark", "glare": "emotion_anger",
    "drain": "drain_funnel", "dipped": "drain_funnel", "mud": "drain_funnel", "dirt": "drain_funnel", "wash": "drain_funnel", "pool": "drain_funnel",
    "plop": "drain_funnel", "gauge": "gauge_dial", "weight": "gauge_dial", "audit": "gauge_dial", "check": "gauge_dial", "compensation": "gauge_dial",
    "polar": "polar_ice", "icy": "polar_ice", "shiver": "polar_ice", "tropical": "tropical_palm", "jungle": "tropical_palm", "forest": "tropical_palm",
    "meadow": "tropical_palm", "oak": "tropical_palm", "moss": "tropical_palm", "seaweed": "tropical_palm", "hay": "tropical_palm", "garden": "tropical_palm",
    "farm": "tropical_palm", "lawn": "tropical_palm", "yard": "tropical_palm", "park": "tropical_palm", "fracture": "fracture_bone", "break": "fracture_bone",
    "cracked": "fracture_bone", "tore": "fracture_bone", "cut": "fracture_bone", "snap": "fracture_bone", "tough": "fracture_bone", "rough": "fracture_bone",
    "stiff": "fracture_bone", "overlap": "overlap_rings", "complement": "overlap_rings", "correspondence": "overlap_rings", "equivalence": "overlap_rings", "unify": "overlap_rings",
    "loop": "loop_ring", "roll": "loop_ring", "scramble": "loop_ring", "scrambled": "loop_ring", "tumble": "loop_ring", "chunk": "chunk_block",
    "lump": "chunk_block", "block": "chunk_block", "board": "chunk_block", "shelf": "chunk_block", "wooden": "chunk_block", "hole": "chunk_block",
    "pit": "chunk_block", "gap": "chunk_block", "clip": "paper_clip", "patch": "paper_clip", "handle": "paper_clip", "lock": "paper_clip",
    "attach": "paper_clip", "magic": "magic_wand", "enchanted": "magic_wand", "wonder": "magic_wand", "fake": "magic_wand", "pretended": "magic_wand",
    "illusion": "magic_wand", "fortune": "magic_wand", "king": "crown_king", "queen": "crown_king", "royal": "crown_king", "throne": "crown_king",
    "kingdom": "crown_king", "capital": "crown_king", "sky": "sky_clouds", "mist": "sky_clouds", "sea": "sea_horizon", "shore": "sea_horizon",
    "coast": "sea_horizon", "bay": "sea_horizon", "lake": "sea_horizon", "river": "sea_horizon", "sand": "sea_horizon", "land": "sea_horizon",
    "surface": "sea_horizon", "breath": "breath_lungs", "panting": "breath_lungs", "gulp": "breath_lungs", "swallow": "breath_lungs", "mind": "mind_gears",
    "sense": "mind_gears", "suppose": "mind_gears", "imagine": "mind_gears", "expect": "mind_gears", "expected": "mind_gears", "reckon": "mind_gears",
    "aware": "mind_gears", "unconsciously": "mind_gears", "interestingly": "mind_gears", "interested": "mind_gears", "interest": "mind_gears", "curious": "mind_gears",
    "concerned": "mind_gears", "concern": "mind_gears", "worry": "mind_gears", "worried": "mind_gears", "confused": "mind_gears", "distracted": "mind_gears",
    "ego": "mind_gears", "cold": "cold_snowflake", "cool": "cold_snowflake", "warm": "thermometer", "burn": "thermometer", "sweat": "thermometer",
    "bare": "bare_branch", "dull": "bare_branch", "pale": "bare_branch", "faint": "bare_branch", "poor": "bare_branch", "weak": "bare_branch",
    "weakly": "bare_branch", "mixed": "mixed_bowl", "mess": "mixed_bowl", "chaos": "mixed_bowl", "trouble": "mixed_bowl", "troubled": "mixed_bowl",
    "disaster": "natural_disaster", "upset": "emotion_anger", "panic": "emotion_fear", "amazement": "amaze_burst", "amazing": "amaze_burst", "surprise": "amaze_burst",
    "shock": "amaze_burst", "startled": "amaze_burst", "surprisingly": "amaze_burst", "exciting": "amaze_burst", "excited": "amaze_burst", "wow": "amaze_burst",
    "chosen": "chosen_ribbon", "elite": "chosen_ribbon", "grace": "chosen_ribbon", "beauty": "chosen_ribbon", "beautiful": "chosen_ribbon", "fine": "chosen_ribbon",
    "nice": "chosen_ribbon", "nicely": "chosen_ribbon", "charm": "chosen_ribbon", "precious": "chosen_ribbon", "allied": "allied_flags", "fellow": "allied_flags",
    "national": "allied_flags", "state": "allied_flags", "city": "allied_flags", "town": "allied_flags", "street": "allied_flags", "fidelity": "fidelity_anchor",
    "firm": "fidelity_anchor", "firmly": "fidelity_anchor", "abide": "fidelity_anchor", "true": "fidelity_anchor", "truly": "fidelity_anchor", "indeed": "fidelity_anchor",
    "properly": "fidelity_anchor", "proper": "fidelity_anchor", "compel": "compel_push", "shove": "compel_push", "press": "compel_push", "pressing": "compel_push",
    "poke": "compel_push", "poking": "compel_push", "drag": "compel_push", "tug": "compel_push", "throw": "compel_push", "fling": "compel_push",
    "toss": "compel_push", "rush": "compel_push", "hurry": "compel_push", "slam": "compel_push", "crash": "compel_push", "punch": "compel_push",
    "blast": "compel_push", "thud": "compel_push", "efforts": "compel_push", "effort": "compel_push", "momentum": "force", "objective": "objective_bullseye",
    "plan": "objective_bullseye", "situation": "objective_bullseye", "fate": "objective_bullseye", "project": "objective_bullseye", "scenario": "objective_bullseye", "deadline": "objective_bullseye",
    "assign": "assign_clipboard", "assigned": "assign_clipboard", "chore": "assign_clipboard", "application": "assign_clipboard", "agenda": "assign_clipboard", "due": "assign_clipboard",
    "advice": "assign_clipboard", "arrangement": "arrangement_grid", "arranged": "arrangement_grid", "composition": "arrangement_grid", "classification": "arrangement_grid", "composite": "arrangement_grid",
    "format": "arrangement_grid", "portfolio": "arrangement_grid", "convenient": "convenient_bolt", "convenience": "convenient_bolt", "instant": "convenient_bolt", "instantly": "convenient_bolt",
    "sudden": "convenient_bolt", "spontaneous": "convenient_bolt", "electric": "convenient_bolt", "dynamic": "convenient_bolt", "might": "convenient_bolt", "predominantly": "advantage_scale",
    "likewise": "equal_sign", "susceptible": "fragile_glass", "innate": "life_cycle", "something": "concept", "doing": "compel_push", "anyway": "choice_decision",
    "lose": "question_unknown", "prove": "evidence", "warn": "warning_hazard", "nonsense": "comedy_masks", "annoying": "conflict_dispute", "actual": "truth",
    "according": "agreement_handshake", "flapping": "motion", "click": "activate_switch", "covering": "shield_guard", "foolish": "comedy_masks", "fashion": "uniform_outfit",
    "keen": "focus", "awkward": "question_unknown", "settle": "fidelity_anchor", "fashioned": "repair_wrench", "bothered": "conflict_dispute", "exist": "truth",
    "stern": "rule_law", "occur": "cause_and_effect", "huddled": "cluster_group", "content": "emotion_joy", "flushed": "emotion_anger", "utterly": "advantage_scale",
    "growling": "emotion_anger", "thoroughly": "focus", "intently": "focus", "ruffled": "commotion_noise", "utter": "speech_bubble", "addressed": "speech_bubble",
    "casually": "courtesy_gift", "unison": "unity_circle", "adopted": "family_home", "casting": "compel_push", "monstrous": "expand", "brute": "conflict_dispute",
    "identity": "person_figure", "loading": "transport", "vent": "gas", "muzzle": "shield_guard", "anyhow": "choice_decision", "oddly": "question_unknown",
    "odd": "question_unknown", "drooping": "gravity", "lure": "disguise_mask", "romantic": "courtesy_gift", "admiringly": "chosen_ribbon", "pleading": "support_helping",
    "influence": "widespread_reach", "severely": "warning_hazard", "surrender": "support_helping", "gingerly": "fragile_glass", "absurd": "comedy_masks", "itching": "convenient_bolt",
    "remarkably": "amaze_burst", "staggering": "amaze_burst", "tingle": "convenient_bolt", "tragic": "emotion_sorrow", "sarcastic": "conflict_dispute", "cop": "law_gavel",
    "craze": "commotion_noise", "jut": "jagged_edge", "rut": "jagged_edge", "distinctly": "blur_focus", "unfortunately": "emotion_sorrow", "bass": "jazz_notes",
    "dearly": "courtesy_gift", "refined": "chosen_ribbon", "hazard": "warning_hazard", "articular": "skeleton", "prodigious": "expand", "posture": "person_figure",
    "avail": "support_helping", "imitate": "similar", "sinus": "breath_lungs", "consuming": "focus", "challenging": "problem", "disdain": "conflict_dispute",
    "cherished": "courtesy_gift", "relish": "emotion_joy", "coolly": "silence_mute", "acceptable": "agreement_handshake", "meek": "courtesy_gift", "aversion": "conflict_dispute",
    "incessant": "habit_cycle", "termination": "warning_hazard", "senseless": "question_unknown", "gratification": "emotion_joy", "defined": "glossary_entry", "regard": "courtesy_gift",
    "external": "boundary", "extraordinary": "amaze_burst", "appropriate": "agreement_handshake", "existing": "truth", "virtually": "similar", "haggard": "emotion_sorrow",
    "life": "life_cycle", "human": "person_figure", "parent": "family_home", "mom": "family_home", "mama": "family_home", "aunt": "family_home",
    "auntie": "family_home", "cousin": "family_home", "grandpa": "family_home", "grandma": "family_home", "granny": "family_home", "kid": "person_figure",
    "lady": "person_figure", "gentleman": "person_figure", "sir": "person_figure", "madam": "person_figure", "guest": "introduce_greeting", "audience": "community_village",
    "passenger": "transport", "hero": "courage_shield", "captain": "commander_leader", "professor": "wisdom_owl", "mayor": "commander_leader", "boss": "commander_leader",
    "agent": "person_figure", "assistant": "support_helping", "body": "person_figure", "forehead": "person_figure", "lip": "person_figure", "beard": "person_figure",
    "toe": "person_figure", "tail": "herbivore", "waist": "person_figure", "lap": "person_figure", "sleep": "memory_recall", "tired": "emotion_sorrow",
    "anger": "emotion_anger", "rage": "emotion_anger", "fury": "emotion_anger", "frown": "emotion_anger", "horror": "emotion_fear", "terrified": "emotion_fear",
    "terrifying": "emotion_fear", "frightened": "emotion_fear", "dreadful": "emotion_fear", "horrible": "emotion_fear", "awful": "emotion_sorrow", "evil": "conflict_dispute",
    "joy": "emotion_joy", "pleasure": "emotion_joy", "enjoy": "emotion_joy", "grin": "comedy_masks", "funny": "comedy_masks", "silly": "comedy_masks",
    "stare": "observe", "gaze": "observe", "glance": "observe", "vision": "blur_focus", "wink": "courtesy_gift", "shrug": "question_unknown",
    "mention": "speech_bubble", "admit": "agreement_handshake", "remind": "memory_recall", "ignore": "silence_mute", "complain": "conflict_dispute", "beg": "support_helping",
    "blame": "conflict_dispute", "avoid": "prefix_anti", "phone": "media_broadcast", "address": "mail_post", "store": "market", "buy": "currency",
    "sell": "currency", "pay": "currency", "paid": "currency", "spend": "currency", "worth": "advantage_scale", "baggage": "box_crate",
    "hat": "uniform_outfit", "suit": "uniform_outfit", "boot": "uniform_outfit", "shoe": "uniform_outfit", "sock": "uniform_outfit", "pants": "uniform_outfit",
    "sleeve": "uniform_outfit", "leather": "weave_fabric", "silk": "weave_fabric", "violet": "art_palette", "gray": "art_palette", "cottage": "family_home",
    "cabin": "family_home", "hall": "campus_hall", "hallway": "campus_hall", "attic": "family_home", "porch": "family_home", "doorway": "family_home",
    "gate": "family_home", "entrance": "family_home", "roof": "family_home", "fence": "border", "couch": "family_home", "sofa": "family_home",
    "pillow": "family_home", "carpet": "weave_fabric", "staircase": "staircase_ascend", "bridge": "transport", "tower": "campus_hall", "tunnel": "transport",
    "railway": "transport", "bike": "transport", "wagon": "transport", "carriage": "transport", "flight": "transport", "plane": "transport",
    "trolley": "transport", "traffic": "transport", "sail": "boat_sail", "driveway": "transport", "parked": "transport", "aboard": "boat_sail",
    "landing": "transport", "hound": "carnivore", "pony": "herbivore", "chicken": "herbivore", "raven": "wilderness_nature", "furry": "herbivore",
    "animal": "wilderness_nature", "cave": "canyon", "cavern": "canyon", "hill": "landform", "holiday": "celebrate", "birthday": "celebrate",
    "party": "celebrate", "gift": "courtesy_gift", "treasure": "currency", "hour": "clock_time", "second": "clock_time", "evening": "clock_time",
    "midnight": "clock_time", "tonight": "clock_time", "month": "schedule_plan", "age": "clock_time", "finally": "sequence", "eventually": "sequence",
    "earlier": "clock_time", "meanwhile": "clock_time", "sometime": "clock_time", "carefully": "focus", "gently": "fragile_glass", "tightly": "rope_knot",
    "tight": "rope_knot", "loose": "rope_knot", "directly": "arrow_target", "sideways": "adjacent_neighbors", "alongside": "adjacent_neighbors", "arrive": "adventure_compass",
    "pass": "motion", "step": "staircase_ascend", "footstep": "motion", "pace": "speed", "wander": "adventure_compass", "creep": "motion",
    "slip": "motion", "cling": "clasp_buckle", "fetch": "support_helping", "save": "shield_guard", "saving": "currency", "raise": "staircase_ascend",
    "deal": "agreement_handshake", "exchange": "barter", "risk": "warning_hazard", "alarm": "warning_hazard", "security": "shield_guard", "mystery": "question_unknown",
    "mysterious": "question_unknown", "hidden": "disguise_mask", "rid": "mistake_fix", "space": "universe", "nature": "wilderness_nature", "storm": "weather_storm",
    "language": "speech_bubble", "code": "signal", "row": "arrangement_grid", "spot": "coordinate", "height": "measure_tool", "amount": "score_tally",
    "plenty": "surplus", "entire": "universe", "entirely": "universe", "fully": "capacity", "simply": "simplify", "slightly": "prefix_micro",
    "barely": "prefix_micro", "extremely": "expand", "perfect": "skill_badge", "perfectly": "skill_badge", "terrible": "warning_hazard", "serious": "rule_law",
    "seriously": "rule_law", "boring": "emotion_sorrow", "broad": "widespread_reach", "pure": "sustainable_recycle", "rusty": "damage_crack", "crisp": "fragile_glass",
    "physics": "force", "monetary": "currency", "domain": "property_estate", "entity": "concept", "closure": "boundary", "compact": "shrink",
    "minimal": "shrink", "indirect": "prefix_anti", "indifference": "balance", "inhibition": "warning_hazard", "obscure": "blur_focus", "outlet": "circuit",
    "mediate": "agreement_handshake", "stimulus": "activate_switch", "terminal": "warning_hazard", "transplant": "seedling", "appendix": "story_book", "messenger": "mail_post",
    "nominal": "glossary_entry", "swap": "barter", "tract": "property_estate", "corpus": "story_book", "mole": "atom", "onwards": "arrow_target",
    "entrant": "introduce_greeting", "phenomenal": "amaze_burst", "substrate": "layer", "transparency": "transparent", "circa": "estimate", "splice": "combine",
    "descriptor": "glossary_entry", "mid": "median", "breakdown": "damage_crack", "lifetime": "life_cycle", "pole": "north", "chamber": "campus_hall",
    "circus": "comedy_masks", "dome": "campus_hall", "dart": "arrow_target", "net": "cobweb_spider", "rod": "measure_tool", "cane": "support_helping",
    "pirate": "boat_sail", "miss": "emotion_sorrow", "kind": "courtesy_gift", "course": "adventure_compass",
    "cats": "cat", "dogs": "dog", "beds": "bed", "buses": "bus", "trains": "train", "clouds": "cloud", "stars": "star",
    "cakes": "cake", "kites": "kite", "trees": "tree", "clock": "clock_time", "rain": "precipitation", "plant": "seedling",
    "boat": "boat_sail", "ship": "boat_sail", "music": "music_harmony", "office": "campus_hall", "attendance": "schedule_plan",
    "appointment": "schedule_plan", "tardy": "clock_time", "dismissal": "clock_time", "shift": "clock_time", "counselor": "support_helping",
    "homework": "story_book", "binder": "story_book", "elective": "choice_decision", "absent": "prefix_non", "graduate": "diploma",
    "diplomas": "diploma", "nurses": "nurse", "pharmacy": "nurse", "resumes": "resume", "paychecks": "paycheck", "wage": "paycheck",
    "income": "paycheck", "receipt": "paycheck", "coworker": "agreement_handshake", "employee": "person_figure", "supervisor": "person_figure",
    "landlord": "family_home", "contract": "version_draft", "lease": "version_draft", "license": "skill_badge", "insurance": "shield_guard",
    "rent": "currency", "expense": "currency", "refund": "currency", "discount": "currency", "account": "currency"
  };

  function resolveDiagramKey(clean, lemma) {
    var checks = [];
    function pushForm(rawForm) {
      if (!rawForm) return;
      checks.push(rawForm, rawForm.replace(/\s+/g, '_'));
      if (rawForm.indexOf(' ') >= 0) {
        var words = rawForm.split(/\s+/);
        var last = words[words.length - 1];
        var tailCands = generateLemmaCandidates(last);
        for (var t = 0; t < tailCands.length; t++) {
          var joined = words.slice(0, -1).concat([tailCands[t]]).join(' ');
          checks.push(joined, joined.replace(/\s+/g, '_'));
        }
      }
    }
    pushForm(clean);
    pushForm(normalizePhrase(clean));
    pushForm(lemma);
    pushForm(normalizePhrase(lemma));
    var morph = clean && clean.indexOf(' ') < 0 ? generateLemmaCandidates(clean) : [];
    for (var m = 0; m < morph.length; m++) {
      checks.push(morph[m]);
    }
    for (var i = 0; i < checks.length; i++) {
      var k = checks[i];
      if (!k) continue;
      if (Object.prototype.hasOwnProperty.call(CURRICULUM_DIAGRAMS, k)) return k;
      if (Object.prototype.hasOwnProperty.call(DIAGRAM_ALIASES, k)) return DIAGRAM_ALIASES[k];
    }
    return '';
  }

  function getDiagram(wordOrClean, lemma, rawWord) {
    var clean = normalizePhrase(wordOrClean || '') || normalizeWord(wordOrClean || '');
    var cleanLemma = normalizePhrase(lemma || '') || normalizeWord(lemma || '');
    var key = resolveDiagramKey(clean, cleanLemma);
    if (!key) return null;
    var entry = CURRICULUM_DIAGRAMS[key];
    if (!entry) return null;
    return {
      word: rawWord || clean || key,
      matchedKey: key,
      matchType: 'diagram',
      matchTier: 'diagram',
      svg: entry.svg,
      label: entry.label,
      set: 'diagram',
      alt: entry.label,
      credit: entry.credit
    };
  }

  async function searchSymbolsWithDiagrams(query, options) {
    var limit = Math.max(1, Number((options && options.limit) || 24));
    var preferDiagrams = Boolean(options && options.preferDiagrams);
    var q = normalizePhrase(query || '') || normalizeWord(query || '');
    var qUnderscore = q.replace(/\s+/g, '_');
    var diagHits = [];
    var seen = Object.create(null);
    if (q) {
      var directKey = resolveDiagramKey(q, '');
      var keys = Object.keys(CURRICULUM_DIAGRAMS);
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        var item = CURRICULUM_DIAGRAMS[k];
        var hay = (k + ' ' + k.replace(/_/g, ' ') + ' ' + item.label + ' ' + item.category + ' ' + item.tags).toLowerCase();
        if (k === directKey || k.indexOf(qUnderscore) !== -1 || hay.indexOf(q) !== -1) {
          var score = k === directKey ? 3 : (k.indexOf(qUnderscore) === 0 || k.replace(/_/g, ' ').indexOf(q) === 0) ? 2 : 1;
          diagHits.push({ score: score, entry: { word: k, matchedKey: k, matchType: 'diagram', matchTier: 'diagram', svg: item.svg, label: item.label, set: 'diagram', alt: item.label, credit: item.credit } });
        }
      }
      diagHits.sort(function (a, b) { return b.score - a.score; });
    }
    var baseHits = [];
    try {
      if (resolveSymbols(options && options.symbols) || resolveReadingSymbolsExt(options) || resolveSemanticBridge(options) || (options && options.allowOnlineGlobalSymbols)) {
        var resolvedBase = await searchSymbols(query, options);
        baseHits = Array.isArray(resolvedBase) ? resolvedBase : [];
      }
    } catch (_e) {
      baseHits = [];
    }
    var out = [];
    var diagList = diagHits.map(function (h) { return h.entry; });
    var ordered = preferDiagrams ? diagList.concat(baseHits) : baseHits.concat(diagList);
    for (var j = 0; j < ordered.length && out.length < limit; j++) {
      var hit = ordered[j];
      if (!hit || !hit.word) continue;
      var uniq = String(hit.word).toLowerCase() + '::' + String(hit.set || '');
      if (seen[uniq]) continue;
      seen[uniq] = true;
      out.push(hit);
    }
    return out;
  }

  return {
    CONCEPT_CUES: CONCEPT_CUES,
    CURRICULUM_DIAGRAMS: CURRICULUM_DIAGRAMS,
    HOMOGRAPHS: HOMOGRAPHS,
    isHomograph: isHomograph,
    ensureSymbols: ensureSymbols,
    getDiagram: getDiagram,
    matchWord: matchWord,
    searchSymbols: searchSymbolsWithDiagrams
  };
}));
