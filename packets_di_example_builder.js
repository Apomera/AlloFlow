// AlloFlow Packets: Deterministic Direct Instruction Example & Contrastive Comparison Engine.
// Zero-dependency, connect-src 'none', pure UMD module (window.AlloPacketDiBuilder / module.exports).
// Uses a seeded mulberry32 PRNG (never Math.random) and curated classroom-safe K-5 lexicons.
(function (root) {
  'use strict';

  var GRAPHEME_RE = /(igh|tch|dge|eigh|ough|qu|sh|ch|th|wh|ph|ck|ng|ai|ay|ee|ea|oa|oe|oo|ou|ow|oi|oy|au|aw|ar|er|ir|or|ur|kn|wr|mb|[a-z])/g;
  var DIGRAPHS = { sh: 1, ch: 1, th: 1, wh: 1, ph: 1, ck: 1, ng: 1, tch: 1, dge: 1 };
  var VOWEL_TEAMS = { ai: 1, ay: 1, ee: 1, ea: 1, oa: 1, oe: 1, oo: 1, ou: 1, ow: 1, oi: 1, oy: 1, au: 1, aw: 1 };
  var R_CONTROLLED = { ar: 1, er: 1, ir: 1, or: 1, ur: 1 };
  var SINGLE_VOWELS = { a: 1, e: 1, i: 1, o: 1, u: 1 };
  var VOWEL_GRAPH = { a: 1, e: 1, i: 1, o: 1, u: 1, ai: 1, ay: 1, ee: 1, ea: 1, oa: 1, oe: 1, oo: 1, ou: 1, ow: 1, oi: 1, oy: 1, au: 1, aw: 1, ar: 1, er: 1, ir: 1, or: 1, ur: 1, igh: 1 };

  // Curated classroom-safe K-5 decodable English lexicon (~430 words across CVC, digraphs,
  // blends, VCe magic-e pairs, vowel teams, and r-controlled patterns).
  var RAW_LEXICON = [
    // CVC short a
    'bat', 'bag', 'cab', 'can', 'cap', 'cat', 'dad', 'fan', 'gap', 'had', 'ham', 'hat', 'jam', 'lab', 'lad', 'lap',
    'mad', 'man', 'map', 'mat', 'nap', 'pad', 'pan', 'pat', 'rag', 'ram', 'ran', 'rap', 'rat', 'sad', 'sag', 'sap',
    'sat', 'tab', 'tag', 'tan', 'tap', 'van', 'wag', 'yam', 'zap',
    // CVC short e
    'bed', 'beg', 'bet', 'den', 'fed', 'get', 'hen', 'jet', 'led', 'leg', 'let', 'men', 'met', 'net', 'peg', 'pen',
    'pet', 'red', 'set', 'ten', 'vet', 'web', 'wet', 'yes',
    // CVC short i
    'bib', 'big', 'bin', 'bit', 'dig', 'dim', 'dip', 'fig', 'fin', 'fit', 'gig', 'hid', 'him', 'hip', 'jig', 'kid',
    'kit', 'lid', 'lip', 'lit', 'mix', 'pig', 'pin', 'pit', 'rib', 'rid', 'rig', 'rim', 'rip', 'sip', 'sit', 'six',
    'tin', 'tip', 'wig', 'win', 'zip',
    // CVC short o
    'bob', 'bog', 'box', 'cob', 'cod', 'cot', 'dog', 'dot', 'fog', 'fox', 'got', 'hog', 'hop', 'hot', 'job', 'jog',
    'jot', 'log', 'lot', 'mob', 'mop', 'nod', 'not', 'pod', 'pop', 'rob', 'rod', 'rot', 'sob', 'top', 'tot',
    // CVC short u
    'bud', 'bug', 'bun', 'bus', 'cub', 'cup', 'cut', 'dug', 'fun', 'gum', 'hub', 'hug', 'hum', 'hut', 'jug', 'mud',
    'mug', 'nut', 'pug', 'pup', 'rub', 'rug', 'run', 'rut', 'sub', 'sum', 'sun', 'tub', 'tug',
    // Digraphs (sh, ch, th, wh, ck, ng, tch, dge, ph)
    'back', 'bang', 'bath', 'buck', 'cash', 'chat', 'chap', 'check', 'chick', 'chin', 'chip', 'chop', 'chum', 'deck',
    'dish', 'dock', 'duck', 'fang', 'fish', 'gang', 'gosh', 'hang', 'hash', 'hush', 'inch', 'king', 'lack', 'lash',
    'lick', 'lock', 'long', 'luck', 'mash', 'math', 'much', 'mush', 'neck', 'pack', 'path', 'peck', 'pick', 'pong',
    'puck', 'quack', 'quick', 'quit', 'quiz', 'rack', 'rang', 'rash', 'rich', 'ring', 'rock', 'rush', 'sack', 'sang',
    'sash', 'shed', 'shin', 'ship', 'shock', 'shop', 'shot', 'shut', 'sick', 'sing', 'sock', 'song', 'such', 'tack',
    'tang', 'than', 'that', 'them', 'then', 'thin', 'thing', 'this', 'thud', 'tick', 'tuck', 'wack', 'wash', 'wham',
    'when', 'which', 'whim', 'whiz', 'wick', 'wing', 'wish', 'with', 'yell', 'zing',
    'batch', 'catch', 'ditch', 'fetch', 'hatch', 'hitch', 'latch', 'match', 'notch', 'patch', 'pitch', 'watch',
    'badge', 'bridge', 'dodge', 'edge', 'fudge', 'hedge', 'judge', 'ledge', 'lodge', 'ridge', 'wedge',
    // Initial & final blends
    'band', 'bend', 'best', 'black', 'blend', 'blob', 'blot', 'brag', 'brim', 'bump', 'camp', 'clam', 'clap', 'clip',
    'clog', 'club', 'crab', 'crag', 'crib', 'crop', 'damp', 'dent', 'desk', 'drag', 'drip', 'drop', 'drum', 'dust',
    'fast', 'flag', 'flap', 'flat', 'flip', 'flop', 'frog', 'gift', 'glad', 'glob', 'grab', 'grid', 'grin', 'grip',
    'grit', 'gust', 'hand', 'help', 'hint', 'jump', 'lamp', 'land', 'last', 'left', 'lend', 'lift', 'limp', 'list',
    'lost', 'lump', 'mask', 'mast', 'melt', 'mend', 'milk', 'mint', 'mist', 'must', 'nest', 'next', 'past', 'plan',
    'plop', 'plug', 'plum', 'plus', 'pond', 'post', 'pump', 'ramp', 'rent', 'rest', 'rust', 'sand', 'self', 'send',
    'sent', 'silk', 'skim', 'skin', 'skip', 'skid', 'slam', 'slap', 'sled', 'slid', 'slim', 'slip', 'slop', 'slot',
    'slug', 'smog', 'snap', 'snip', 'snug', 'soft', 'spin', 'spit', 'spot', 'stag', 'stem', 'step', 'stop', 'stub',
    'stun', 'swim', 'task', 'tend', 'tent', 'test', 'text', 'tram', 'trap', 'trim', 'trip', 'trot', 'twig', 'twin',
    'vast', 'vest', 'went', 'west', 'wind', 'wink', 'wisp', 'zest',
    'brick', 'bring', 'brush', 'chest', 'clamp', 'clash', 'cramp', 'crash', 'crisp', 'crust', 'draft', 'drift',
    'flash', 'fling', 'flock', 'fresh', 'frost', 'grant', 'grasp', 'plush', 'print', 'scrap', 'scrub', 'shelf',
    'shift', 'shrug', 'slant', 'sleep', 'sling', 'smash', 'smell', 'snack', 'spell', 'spend', 'spent', 'spill',
    'splash', 'split', 'stack', 'stamp', 'stand', 'stick', 'sting', 'stomp', 'strap', 'strip', 'stuck', 'stump',
    'swing', 'thank', 'thick', 'think', 'track', 'trash', 'trick', 'truck', 'trunk', 'trust', 'twist',
    // VCe magic-e words (including rich minimal-pair partners with CVC/blends above)
    'bake', 'base', 'bike', 'bite', 'bone', 'cake', 'came', 'cane', 'cape', 'care', 'case', 'cave', 'code', 'cone',
    'cope', 'cube', 'cute', 'date', 'dime', 'dine', 'dive', 'dome', 'doze', 'face', 'fade', 'fake', 'fame', 'fate',
    'file', 'fine', 'five', 'game', 'gate', 'gave', 'gaze', 'glide', 'globe', 'grade', 'grape', 'hide', 'hike',
    'hive', 'hole', 'home', 'hope', 'hose', 'huge', 'joke', 'kite', 'lake', 'lame', 'lane', 'late', 'life', 'like',
    'lime', 'line', 'live', 'lone', 'made', 'make', 'mane', 'mate', 'maze', 'mile', 'mime', 'mine', 'mole', 'mope',
    'mule', 'mute', 'name', 'nice', 'nine', 'nose', 'note', 'pace', 'page', 'pale', 'pane', 'pave', 'pike', 'pile',
    'pine', 'pipe', 'plane', 'plate', 'poke', 'pole', 'pose', 'prize', 'race', 'rake', 'rate', 'rice', 'ride', 'ripe',
    'rise', 'robe', 'rode', 'role', 'rope', 'rose', 'rule', 'safe', 'sale', 'same', 'save', 'scrape', 'shade', 'shake',
    'shape', 'share', 'shine', 'side', 'site', 'size', 'skate', 'slide', 'slime', 'slope', 'smile', 'smoke', 'snake',
    'spade', 'spine', 'spoke', 'stage', 'state', 'stone', 'stove', 'stripe', 'take', 'tale', 'tame', 'tape', 'theme',
    'tide', 'tile', 'time', 'tone', 'tote', 'tribe', 'tube', 'tune', 'twine', 'vase', 'vote', 'wade', 'wake', 'wave',
    'whale', 'white', 'wide', 'wipe', 'wise', 'woke', 'zone',
    // Vowel teams (ai, ay, ee, ea, oa, oo, ou, ow, oi, oy, au, aw)
    'bait', 'bay', 'beach', 'bead', 'beak', 'beam', 'bean', 'beat', 'bee', 'beep', 'boat', 'boil', 'book', 'boom',
    'boot', 'bow', 'boy', 'brain', 'bray', 'broom', 'chain', 'clay', 'cloud', 'clue', 'coal', 'coat', 'coin', 'cook',
    'cool', 'couch', 'cow', 'cream', 'day', 'deep', 'deer', 'draw', 'dream', 'eat', 'faint', 'fear', 'feed', 'feel',
    'feet', 'float', 'foam', 'food', 'foot', 'gain', 'gray', 'green', 'grow', 'hay', 'head', 'heal', 'heap', 'heat',
    'hood', 'hoof', 'hook', 'how', 'jaw', 'jay', 'join', 'joy', 'keep', 'law', 'lay', 'lead', 'leaf', 'leak', 'lean',
    'leap', 'load', 'loaf', 'loan', 'look', 'loop', 'loud', 'low', 'mail', 'main', 'may', 'meal', 'mean', 'meat',
    'meet', 'moan', 'mood', 'moon', 'mow', 'nail', 'near', 'neat', 'need', 'noon', 'now', 'oak', 'oat', 'oil', 'out',
    'owl', 'pail', 'pain', 'paint', 'paw', 'pay', 'pea', 'peach', 'peak', 'peel', 'peep', 'play', 'pool', 'pout',
    'pray', 'proud', 'rail', 'rain', 'raw', 'ray', 'reach', 'read', 'real', 'reef', 'road', 'roam', 'roar', 'roof',
    'room', 'root', 'row', 'sail', 'saw', 'say', 'sea', 'seal', 'seam', 'seat', 'seed', 'seek', 'seem', 'seen',
    'show', 'slow', 'snow', 'soap', 'soar', 'soil', 'soon', 'sound', 'south', 'spray', 'stay', 'steam', 'steep',
    'stow', 'straw', 'sway', 'sweet', 'tail', 'tea', 'teach', 'team', 'toad', 'toast', 'tool', 'toy', 'trail',
    'train', 'tray', 'treat', 'tree', 'true', 'wait', 'way', 'weak', 'week', 'weep', 'wood', 'wool', 'yawn', 'zoom',
    // r-controlled (ar, er, ir, or, ur)
    'arch', 'arm', 'art', 'bark', 'barn', 'bird', 'birth', 'born', 'burn', 'car', 'card', 'cart', 'charm', 'chart',
    'chirp', 'cord', 'cork', 'corn', 'curb', 'curl', 'dark', 'dart', 'dirt', 'far', 'farm', 'fern', 'firm', 'first',
    'fork', 'form', 'fort', 'fur', 'girl', 'hard', 'harp', 'her', 'herd', 'horn', 'jar', 'lark', 'lord', 'mark',
    'marsh', 'nerd', 'north', 'park', 'part', 'perch', 'perk', 'porch', 'port', 'purr', 'scar', 'scarf', 'shark',
    'sharp', 'shirt', 'short', 'sir', 'skirt', 'smart', 'spark', 'sport', 'star', 'start', 'stir', 'stork', 'storm',
    'surf', 'tar', 'tart', 'term', 'third', 'thorn', 'torn', 'turn', 'twirl', 'word', 'work', 'worm', 'worn', 'yard',
    'yarn'
  ];

  // Build deduplicated lowercase lexicon + pre-tokenized graphemes
  var LEXICON = [];
  var LEX_SET = Object.create(null);
  var TILES = Object.create(null);
  RAW_LEXICON.forEach(function (w) {
    var clean = String(w || '').toLowerCase().replace(/[^a-z]/g, '');
    if (!clean || clean.length < 2 || LEX_SET[clean]) return;
    LEX_SET[clean] = true;
    LEXICON.push(clean);
    TILES[clean] = splitGraphemes(clean);
  });

  function splitGraphemes(word) {
    var clean = String(word || '').toLowerCase().replace(/[^a-z]/g, '');
    if (!clean) return [];
    return (clean.match(GRAPHEME_RE) || clean.split('')).slice(0, 12);
  }

  function hashSeed(raw) {
    if (typeof raw === 'number' && Number.isFinite(raw)) return (raw >>> 0) || 20261218;
    var s = String(raw == null ? '' : raw).trim();
    if (!s) return 20261218;
    if (/^-?\d+$/.test(s)) return (parseInt(s, 10) >>> 0) || 20261218;
    var h = 2166136261 >>> 0;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h || 20261218;
  }

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffle(list, rng) {
    var out = list.slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function clampInt(val, min, max, fallback) {
    var n = Math.round(Number(val));
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, n));
  }

  function gcd(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { var t = a % b; a = b; b = t; }
    return a || 1;
  }

  // ---------------------------------------------------------------------------
  // 1. Word Chain & Minimal-Pair Contrast Generator
  // ---------------------------------------------------------------------------
  function isVcePair(w1, w2) {
    if (!w1 || !w2 || w1 === w2) return false;
    var shortW = w1.length < w2.length ? w1 : w2;
    var longW = w1.length < w2.length ? w2 : w1;
    if (longW !== shortW + 'e' || shortW.length < 3) return false;
    // Short word should end in consonant preceded by a single vowel (CVC / CCVC pattern).
    return /[aeiou][bcdfghjklmnpqrstvwxz]$/.test(shortW);
  }

  function analyzeWordTransition(w1, w2) {
    if (!w1 || !w2 || w1 === w2) return null;
    if (isVcePair(w1, w2)) {
      var adding = w2.length > w1.length;
      return {
        prev: w1,
        next: w2,
        kind: 'vce',
        pos: adding ? splitGraphemes(w1).length : splitGraphemes(w2).length,
        changedFrom: adding ? '' : 'e',
        changedTo: adding ? 'e' : '',
        isVce: true
      };
    }
    var a = TILES[w1] || splitGraphemes(w1);
    var b = TILES[w2] || splitGraphemes(w2);
    if (a.length === b.length) {
      var diffs = [];
      for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) diffs.push(i);
      if (diffs.length !== 1) return null;
      var p = diffs[0];
      return { prev: w1, next: w2, kind: 'sub', pos: p, changedFrom: a[p], changedTo: b[p], isVce: false };
    }
    if (Math.abs(a.length - b.length) === 1) {
      var shorter = a.length < b.length ? a : b;
      var longer = a.length < b.length ? b : a;
      var si = 0, li = 0, diffPos = -1;
      while (si < shorter.length && li < longer.length) {
        if (shorter[si] === longer[li]) { si++; li++; }
        else if (diffPos < 0) { diffPos = li; li++; }
        else return null;
      }
      if (diffPos < 0) diffPos = longer.length - 1;
      var isIns = b.length > a.length;
      return {
        prev: w1,
        next: w2,
        kind: isIns ? 'ins' : 'del',
        pos: diffPos,
        changedFrom: isIns ? '' : a[diffPos],
        changedTo: isIns ? b[diffPos] : '',
        isVce: false
      };
    }
    return null;
  }

  function hasConsonantBlend(tiles) {
    for (var i = 0; i < tiles.length - 1; i++) {
      if (!VOWEL_GRAPH[tiles[i]] && !VOWEL_GRAPH[tiles[i + 1]] && !DIGRAPHS[tiles[i]] && !DIGRAPHS[tiles[i + 1]]) {
        if (tiles[i].length === 1 && tiles[i + 1].length === 1) return true;
      }
    }
    return false;
  }

  function wordMatchesCategory(word, focus) {
    var tiles = TILES[word] || splitGraphemes(word);
    if (focus === 'digraphs') return tiles.some(function (t) { return !!DIGRAPHS[t]; });
    if (focus === 'vowel-teams') return tiles.some(function (t) { return !!VOWEL_TEAMS[t]; });
    if (focus === 'r-controlled') return tiles.some(function (t) { return !!R_CONTROLLED[t]; });
    if (focus === 'blends') return hasConsonantBlend(tiles);
    if (focus === 'vce-contrast') return LEXICON.some(function (other) { return isVcePair(word, other); });
    return true;
  }

  function stepMatchesFocus(step, focus) {
    if (!step || focus === 'any') return true;
    var nextTiles = TILES[step.next] || splitGraphemes(step.next);
    var prevTiles = TILES[step.prev] || splitGraphemes(step.prev);
    if (focus === 'initial') return step.pos === 0;
    if (focus === 'final') return step.pos === Math.max(nextTiles.length, prevTiles.length) - 1;
    if (focus === 'medial-vowel') {
      return !!(SINGLE_VOWELS[step.changedFrom] || SINGLE_VOWELS[step.changedTo] ||
        (step.pos > 0 && step.pos < nextTiles.length - 1 && VOWEL_GRAPH[step.changedTo]));
    }
    if (focus === 'digraphs') {
      return !!(DIGRAPHS[step.changedFrom] || DIGRAPHS[step.changedTo] ||
        (wordMatchesCategory(step.next, 'digraphs') && (step.kind === 'sub' || step.kind === 'ins' || step.kind === 'del')));
    }
    if (focus === 'blends') return hasConsonantBlend(nextTiles) || hasConsonantBlend(prevTiles);
    if (focus === 'vce-contrast') return !!step.isVce;
    if (focus === 'vowel-teams') return !!(VOWEL_TEAMS[step.changedFrom] || VOWEL_TEAMS[step.changedTo]);
    if (focus === 'r-controlled') return !!(R_CONTROLLED[step.changedFrom] || R_CONTROLLED[step.changedTo]);
    return true;
  }

  function parseTargetGraphemes(raw) {
    return String(raw || '').toLowerCase().split(/[\s,;\/]+/)
      .map(function (s) { return s.replace(/[^a-z]/g, ''); })
      .filter(Boolean)
      .slice(0, 8);
  }

  function stepTouchesTarget(step, targets) {
    if (!targets.length) return false;
    var nextTiles = TILES[step.next] || splitGraphemes(step.next);
    var prevTiles = TILES[step.prev] || splitGraphemes(step.prev);
    return targets.some(function (t) {
      return step.changedFrom === t || step.changedTo === t || nextTiles.indexOf(t) >= 0 || prevTiles.indexOf(t) >= 0;
    });
  }

  function wordHasTarget(word, targets) {
    if (!targets.length) return false;
    var tiles = TILES[word] || splitGraphemes(word);
    return targets.some(function (t) { return tiles.indexOf(t) >= 0 || word.indexOf(t) >= 0; });
  }

  // Lazy adjacency list built once
  var ADJ = null;
  var VCE_PAIRS = null;
  function ensureWordGraph() {
    if (ADJ) return;
    ADJ = Object.create(null);
    VCE_PAIRS = [];
    for (var i = 0; i < LEXICON.length; i++) ADJ[LEXICON[i]] = [];
    for (var a = 0; a < LEXICON.length; a++) {
      var w1 = LEXICON[a];
      for (var b = a + 1; b < LEXICON.length; b++) {
        var w2 = LEXICON[b];
        var tr = analyzeWordTransition(w1, w2);
        if (!tr) continue;
        ADJ[w1].push(w2);
        ADJ[w2].push(w1);
        if (tr.isVce) VCE_PAIRS.push(w1.length < w2.length ? [w1, w2] : [w2, w1]);
      }
    }
  }

  var FOCUS_LABELS = {
    any: 'Mixed 1-sound swaps',
    initial: 'Initial sound swaps',
    'medial-vowel': 'Medial vowel swaps',
    final: 'Final sound swaps',
    digraphs: 'Digraph contrasts (sh/ch/th/wh/ck/ng)',
    blends: 'Consonant blend swaps',
    'vce-contrast': 'VCe magic-e contrast pairs',
    'vowel-teams': 'Vowel team contrasts',
    'r-controlled': 'r-controlled vowel contrasts'
  };

  function buildWordChain(opts) {
    ensureWordGraph();
    var o = opts || {};
    var seed = hashSeed(o.seed);
    var rng = mulberry32(seed);
    var focus = Object.prototype.hasOwnProperty.call(FOCUS_LABELS, o.focus) ? o.focus : 'any';
    var mode = o.mode === 'contrast-pairs' ? 'contrast-pairs' : 'chain';
    var length = clampInt(o.length, 4, 16, 8);
    var targets = parseTargetGraphemes(o.targetGraphemes);
    var requestedStart = String(o.startWord || '').toLowerCase().replace(/[^a-z]/g, '');

    if (mode === 'contrast-pairs' || focus === 'vce-contrast') {
      var pairCount = Math.max(2, Math.floor(length / 2));
      var candidatePairs = [];
      if (focus === 'vce-contrast') {
        candidatePairs = VCE_PAIRS.map(function (p) { return { a: p[0], b: p[1], step: analyzeWordTransition(p[0], p[1]) }; });
      } else {
        for (var pi = 0; pi < LEXICON.length; pi++) {
          var wa = LEXICON[pi];
          var nbrs = ADJ[wa];
          for (var pj = 0; pj < nbrs.length; pj++) {
            var wb = nbrs[pj];
            if (wb <= wa) continue;
            var st = analyzeWordTransition(wa, wb);
            if (!st) continue;
            if (focus !== 'any' && !stepMatchesFocus(st, focus)) continue;
            candidatePairs.push({ a: wa, b: wb, step: st });
          }
        }
        // Fallback to any minimal pair if focus+target pool is too small
        if (candidatePairs.length < pairCount) {
          for (var fk = 0; fk < LEXICON.length; fk++) {
            var fa = LEXICON[fk];
            var fn = ADJ[fa];
            for (var fl = 0; fl < fn.length; fl++) {
              var fb = fn[fl];
              if (fb <= fa) continue;
              var fst = analyzeWordTransition(fa, fb);
              if (fst) candidatePairs.push({ a: fa, b: fb, step: fst });
            }
          }
        }
      }
      var targetPairs = targets.length
        ? candidatePairs.filter(function (cp) { return stepTouchesTarget(cp.step, targets); })
        : [];
      var orderedPairs = shuffle(targetPairs, rng).concat(shuffle(candidatePairs, rng));
      var chosenWords = [];
      var usedW = Object.create(null);
      var stepsOut = [];

      if (requestedStart && LEX_SET[requestedStart] && ADJ[requestedStart].length) {
        var matchingStart = orderedPairs.find(function (cp) { return cp.a === requestedStart || cp.b === requestedStart; });
        if (matchingStart) {
          var first = matchingStart.a === requestedStart ? matchingStart.a : matchingStart.b;
          var second = matchingStart.a === requestedStart ? matchingStart.b : matchingStart.a;
          chosenWords.push(first, second);
          usedW[first] = usedW[second] = true;
          var tr0 = analyzeWordTransition(first, second);
          tr0.isPairBoundary = false;
          stepsOut.push(tr0);
        }
      }
      for (var cpIdx = 0; cpIdx < orderedPairs.length && chosenWords.length + 2 <= length; cpIdx++) {
        var cp = orderedPairs[cpIdx];
        if (usedW[cp.a] || usedW[cp.b]) continue;
        // Prefer starting each pair on the shorter/base word for VCe clarity
        var p1 = cp.step.isVce && cp.a.length > cp.b.length ? cp.b : cp.a;
        var p2 = p1 === cp.a ? cp.b : cp.a;
        if (chosenWords.length) {
          var bridge = analyzeWordTransition(chosenWords[chosenWords.length - 1], p1);
          if (bridge) bridge.isPairBoundary = true;
        }
        chosenWords.push(p1, p2);
        usedW[p1] = usedW[p2] = true;
        var pairStep = analyzeWordTransition(p1, p2);
        pairStep.isPairBoundary = false;
        stepsOut.push(pairStep);
      }
      var labelPair = FOCUS_LABELS[focus] + (focus === 'vce-contrast' ? '' : ' (contrast pairs)');
      return {
        words: chosenWords,
        steps: stepsOut,
        contrastLabel: labelPair,
        seed: seed,
        summary: chosenWords.length + ' words (' + stepsOut.length + ' minimal-pair contrasts) · ' + labelPair + ' · seed ' + seed
      };
    }

    // Sequential 1-grapheme minimal-pair chain
    var poolStarts = LEXICON.filter(function (w) { return ADJ[w].length >= 2; });
    if (targets.length) {
      var tStarts = poolStarts.filter(function (w) { return wordHasTarget(w, targets); });
      if (tStarts.length) poolStarts = tStarts;
    } else if (focus !== 'any') {
      var fStarts = poolStarts.filter(function (w) { return wordMatchesCategory(w, focus); });
      if (fStarts.length) poolStarts = fStarts;
    }
    var startCandidates = [];
    if (requestedStart && LEX_SET[requestedStart] && ADJ[requestedStart].length) {
      startCandidates.push(requestedStart);
    }
    startCandidates = startCandidates.concat(shuffle(poolStarts, rng).slice(0, 40));

    function scoreNext(prev, next, stepCount) {
      var st = analyzeWordTransition(prev, next);
      if (!st) return -1;
      var sc = 1;
      if (stepMatchesFocus(st, focus)) sc += 8;
      if (targets.length && stepTouchesTarget(st, targets)) sc += 10;
      if (stepCount > 0 && st.changedTo && targets.indexOf(st.changedTo) >= 0) sc += 4;
      // Tie-break deterministically with seeded jitter
      return sc + rng() * 0.99;
    }

    var bestChain = [];
    for (var sc = 0; sc < startCandidates.length; sc++) {
      var seedWord = startCandidates[sc];
      var chain = [seedWord];
      var used = Object.create(null);
      used[seedWord] = true;
      while (chain.length < length) {
        var cur = chain[chain.length - 1];
        var nbrList = ADJ[cur].filter(function (n) { return !used[n]; });
        if (!nbrList.length) break;
        var ranked = nbrList.map(function (n) { return { word: n, score: scoreNext(cur, n, chain.length) }; })
          .sort(function (a, b) { return b.score - a.score; });
        var pick = ranked[0].word;
        chain.push(pick);
        used[pick] = true;
      }
      if (chain.length > bestChain.length) bestChain = chain;
      if (bestChain.length === length) break;
    }

    var chainSteps = [];
    for (var ci = 1; ci < bestChain.length; ci++) {
      chainSteps.push(analyzeWordTransition(bestChain[ci - 1], bestChain[ci]));
    }
    var targetNote = targets.length ? (' · targets: ' + targets.join(', ')) : '';
    return {
      words: bestChain,
      steps: chainSteps,
      contrastLabel: FOCUS_LABELS[focus],
      seed: seed,
      summary: bestChain.length + ' words (' + chainSteps.length + ' 1-sound swaps) · ' + FOCUS_LABELS[focus] + targetNote + ' · seed ' + seed
    };
  }

  // ---------------------------------------------------------------------------
  // 2. Fraction Comparison & Contrast Generator
  // ---------------------------------------------------------------------------
  var FRACTION_STRATEGIES = [
    'same-numerator', 'same-denominator', 'benchmark-half', 'equivalent', 'distance-from-one', 'unlike-denominators'
  ];

  function classifyFractionPair(na, da, nb, db) {
    if (na * db === nb * da) return 'equivalent';
    if (da === db) return 'same-denominator';
    if (na === nb) return 'same-numerator';
    if (da - na === 1 && db - nb === 1) return 'distance-from-one';
    var aHalf = na * 2 - da;
    var bHalf = nb * 2 - db;
    if ((aHalf < 0 && bHalf > 0) || (aHalf > 0 && bHalf < 0)) return 'benchmark-half';
    return 'unlike-denominators';
  }

  function buildFractionCandidates(strategy, maxDenom) {
    var denoms = [];
    for (var d = 2; d <= maxDenom; d++) denoms.push(d);
    var out = [];
    for (var i = 0; i < denoms.length; i++) {
      var da = denoms[i];
      for (var na = 1; na < da; na++) {
        for (var j = 0; j < denoms.length; j++) {
          var db = denoms[j];
          for (var nb = 1; nb < db; nb++) {
            if (na === nb && da === db) continue;
            var ok = false;
            if (strategy === 'same-numerator') ok = na === nb && da !== db;
            else if (strategy === 'same-denominator') ok = da === db && na !== nb;
            else if (strategy === 'equivalent') ok = na * db === nb * da && da !== db;
            else if (strategy === 'distance-from-one') ok = (da - na === 1 && db - nb === 1 && da !== db);
            else if (strategy === 'benchmark-half') {
              ok = da !== db && na !== nb && na * db !== nb * da &&
                ((na * 2 < da && nb * 2 > db) || (na * 2 > da && nb * 2 < db));
            } else if (strategy === 'unlike-denominators') {
              ok = da !== db && na !== nb && na * db !== nb * da && gcd(na, da) === 1 && gcd(nb, db) === 1;
            }
            if (!ok) continue;
            var lhs = na * db;
            var rhs = nb * da;
            out.push({
              na: na, da: da, nb: nb, db: db,
              a: na + '/' + da,
              b: nb + '/' + db,
              rel: lhs < rhs ? '<' : (lhs > rhs ? '>' : '='),
              strategy: strategy
            });
          }
        }
      }
    }
    return out;
  }

  function buildFractionComparisons(opts) {
    var o = opts || {};
    var seed = hashSeed(o.seed);
    var rng = mulberry32(seed);
    var validDenoms = [4, 6, 8, 10, 12];
    var maxDenom = validDenoms.indexOf(Number(o.maxDenom)) >= 0 ? Number(o.maxDenom) : 8;
    var count = clampInt(o.count, 4, 12, 6);
    var strat = (FRACTION_STRATEGIES.indexOf(o.strategy) >= 0 || o.strategy === 'contrast-mix')
      ? o.strategy
      : 'contrast-mix';

    var seenKey = Object.create(null);
    var pools = Object.create(null);
    var list = strat === 'contrast-mix' ? FRACTION_STRATEGIES : [strat];
    list.forEach(function (s) {
      pools[s] = shuffle(buildFractionCandidates(s, maxDenom), rng);
    });

    var pairs = [];
    var idxByStrat = Object.create(null);
    for (var turn = 0; pairs.length < count && turn < count * 8; turn++) {
      var curStrat = list[turn % list.length];
      var pool = pools[curStrat];
      var start = idxByStrat[curStrat] || 0;
      var picked = null;
      while (start < pool.length) {
        var cand = pool[start++];
        var canonKey = cand.a < cand.b ? (cand.a + '|' + cand.b) : (cand.b + '|' + cand.a);
        if (!seenKey[canonKey]) {
          seenKey[canonKey] = true;
          picked = cand;
          break;
        }
      }
      idxByStrat[curStrat] = start;
      if (picked) pairs.push(picked);
    }

    var lines = pairs.map(function (p) { return p.a + ' vs ' + p.b; });
    return {
      lines: lines,
      pairs: pairs,
      seed: seed,
      summary: pairs.length + ' pairs · ' + strat + ' (max denom ' + maxDenom + ') · seed ' + seed
    };
  }

  // ---------------------------------------------------------------------------
  // 3. Place-Value & Regrouping Generator
  // ---------------------------------------------------------------------------
  function analyzePv(a, op, b) {
    if (op === 'add' && a + b > 999) return null;
    if (op === 'sub' && (a <= b || a - b < 1)) return null;
    var ah = Math.floor(a / 100), at = Math.floor((a % 100) / 10), ao = a % 10;
    var bh = Math.floor(b / 100), bt = Math.floor((b % 100) / 10), bo = b % 10;
    var needsOnes = false, needsTens = false, acrossZero = false;
    if (op === 'add') {
      var oSum = ao + bo;
      var carryT = oSum >= 10 ? 1 : 0;
      var tSum = at + bt + carryT;
      needsOnes = carryT === 1;
      needsTens = tSum >= 10;
    } else {
      var wT = at, wH = ah;
      if (ao < bo) {
        if (wT > 0) { wT -= 1; needsOnes = true; }
        else if (wH > 0) { wH -= 1; wT += 9; needsOnes = true; needsTens = true; acrossZero = true; }
      }
      if (wT < bt && wH > 0) needsTens = true;
    }
    return {
      a: a,
      op: op,
      b: b,
      answer: op === 'add' ? a + b : a - b,
      expr: a + (op === 'add' ? ' + ' : ' - ') + b,
      needsOnesRegroup: needsOnes,
      needsTensRegroup: needsTens,
      acrossZero: acrossZero
    };
  }

  function pvMatchesMode(info, regroupMode) {
    if (!info) return false;
    if (regroupMode === 'no-regroup') return !info.needsOnesRegroup && !info.needsTensRegroup;
    if (regroupMode === 'ones-regroup') return info.needsOnesRegroup && !info.acrossZero;
    if (regroupMode === 'tens-regroup') return info.needsTensRegroup && !info.acrossZero;
    if (regroupMode === 'across-zero') return info.acrossZero;
    return true;
  }

  function randomOperand(digits, rng, forceZeroTens) {
    if (digits === '2d') return 11 + Math.floor(rng() * 88);
    if (forceZeroTens) return (1 + Math.floor(rng() * 8)) * 100 + Math.floor(rng() * 9);
    return 101 + Math.floor(rng() * 799);
  }

  function buildPlaceValueProblems(opts) {
    var o = opts || {};
    var seed = hashSeed(o.seed);
    var rng = mulberry32(seed);
    var opOpt = (o.op === 'add' || o.op === 'sub' || o.op === 'mix') ? o.op : 'mix';
    var digits = o.digits === '3d' ? '3d' : '2d';
    var regroupMode = ['no-regroup', 'ones-regroup', 'tens-regroup', 'across-zero', 'contrast-pairs'].indexOf(o.regroupMode) >= 0
      ? o.regroupMode
      : 'ones-regroup';
    var count = clampInt(o.count, 4, 12, 6);

    // Subtraction across zero requires hundreds place (e.g., 304 - 127).
    var effDigits = (regroupMode === 'across-zero') ? '3d' : digits;
    var effOp = (regroupMode === 'across-zero') ? 'sub' : opOpt;
    var seen = Object.create(null);
    var problems = [];

    if (regroupMode === 'contrast-pairs') {
      var targetPairs = Math.max(2, Math.floor(count / 2));
      for (var tries = 0; problems.length < targetPairs * 2 && tries < 4000; tries++) {
        var pairOp = effOp === 'mix' ? ((problems.length / 2) % 2 === 0 ? 'sub' : 'add') : effOp;
        var a = randomOperand(effDigits, rng, pairOp === 'sub' && effDigits === '3d' && rng() < 0.5);
        var bNo = null, bYes = null;
        for (var k = 0; k < 200; k++) {
          var candB = randomOperand(effDigits === '3d' && pairOp === 'sub' ? (rng() < 0.5 ? '2d' : '3d') : effDigits, rng, false);
          if (candB === a) continue;
          var info = analyzePv(a, pairOp, candB);
          if (!info) continue;
          if (!bNo && !info.needsOnesRegroup && !info.needsTensRegroup) bNo = info;
          else if (!bYes && (info.needsOnesRegroup || info.needsTensRegroup)) bYes = info;
          if (bNo && bYes) break;
        }
        if (bNo && bYes && !seen[bNo.expr] && !seen[bYes.expr]) {
          seen[bNo.expr] = seen[bYes.expr] = true;
          bNo.pairRole = 'no-regroup';
          bYes.pairRole = bYes.acrossZero ? 'across-zero' : 'regroup';
          problems.push(bNo, bYes);
        }
      }
    } else {
      for (var attempt = 0; problems.length < count && attempt < 6000; attempt++) {
        var op = effOp === 'mix' ? (problems.length % 2 === 0 ? 'add' : 'sub') : effOp;
        // For 2-digit subtraction, tens regrouping without hundreds does not apply; promote cleanly to add on mix/sub.
        if (op === 'sub' && effDigits === '2d' && regroupMode === 'tens-regroup') op = 'add';
        var numA = randomOperand(effDigits, rng, regroupMode === 'across-zero');
        var numB = randomOperand(
          regroupMode === 'across-zero' ? (rng() < 0.65 ? '3d' : '2d') : effDigits,
          rng,
          false
        );
        if (numB >= 100 && op === 'add' && effDigits === '3d' && numA + numB > 999) {
          numB = 100 + Math.floor(rng() * Math.max(1, 899 - numA));
        }
        var res = analyzePv(numA, op, numB);
        if (!res || seen[res.expr] || !pvMatchesMode(res, regroupMode)) continue;
        seen[res.expr] = true;
        problems.push(res);
      }
    }

    var lines = problems.map(function (p) { return p.expr; });
    return {
      lines: lines,
      problems: problems,
      seed: seed,
      summary: problems.length + ' problems · ' + effOp + ' · ' + effDigits + ' · ' + regroupMode + ' · seed ' + seed
    };
  }

  // ---------------------------------------------------------------------------
  // 4. Open Number Line, Decimals & Signed Integers Generator
  // ---------------------------------------------------------------------------
  function round1(x) { return Math.round(x * 10) / 10; }
  function fmtNum(x) {
    var r = round1(x);
    return Number.isInteger(r) ? String(r) : r.toFixed(1);
  }

  function buildNumberLineProblems(opts) {
    var o = opts || {};
    var seed = hashSeed(o.seed);
    var rng = mulberry32(seed);
    var domain = ['friendly-ten', 'decimals', 'integers-zero', 'contrast-direction'].indexOf(o.domain) >= 0
      ? o.domain
      : 'friendly-ten';
    var count = clampInt(o.count, 4, 12, 6);
    var seen = Object.create(null);
    var problems = [];

    function pushProb(start, op, mag, tag) {
      var s = round1(start), m = round1(mag);
      if (m <= 0) return false;
      var end = round1(op === '+' ? s + m : s - m);
      var expr = fmtNum(s) + ' ' + op + ' ' + fmtNum(m);
      if (seen[expr]) return false;
      seen[expr] = true;
      problems.push({ start: s, op: op, mag: m, end: end, expr: expr, domain: tag || domain });
      return true;
    }

    for (var attempt = 0; problems.length < count && attempt < 2000; attempt++) {
      if (domain === 'friendly-ten') {
        var isAdd = problems.length % 2 === 0;
        if (isAdd) {
          var s = 12 + Math.floor(rng() * 68);
          if (s % 10 === 0) s += 3;
          var toNextTen = 10 - (s % 10);
          var m = toNextTen + 10 + (1 + Math.floor(rng() * 8));
          if (s + m <= 120) pushProb(s, '+', m, domain);
        } else {
          var s2 = 31 + Math.floor(rng() * 58);
          if (s2 % 10 === 0) s2 += 4;
          var toPrevTen = s2 % 10;
          var m2 = toPrevTen + 10 + (1 + Math.floor(rng() * 8));
          if (s2 - m2 >= 2) pushProb(s2, '-', m2, domain);
        }
      } else if (domain === 'decimals') {
        var addD = problems.length % 2 === 0;
        if (addD) {
          var whole = 1 + Math.floor(rng() * 5);
          var tenth = 2 + Math.floor(rng() * 7); // .2.. .8
          var ds = whole + tenth / 10;
          var dm = ((10 - tenth) + 1 + Math.floor(rng() * 6)) / 10;
          pushProb(ds, '+', dm, domain);
        } else {
          var w2 = 2 + Math.floor(rng() * 5);
          var t2 = 1 + Math.floor(rng() * 6); // .1.. .6
          var ds2 = w2 + t2 / 10;
          var dm2 = (t2 + 1 + Math.floor(rng() * 6)) / 10;
          if (ds2 - dm2 > 0.1) pushProb(ds2, '-', dm2, domain);
        }
      } else if (domain === 'integers-zero') {
        var goRight = problems.length % 2 === 0;
        if (goRight) {
          var negStart = -(1 + Math.floor(rng() * 8));
          var posMag = Math.abs(negStart) + 1 + Math.floor(rng() * 6);
          pushProb(negStart, '+', posMag, domain);
        } else {
          var posStart = 1 + Math.floor(rng() * 8);
          var subMag = posStart + 1 + Math.floor(rng() * 6);
          pushProb(posStart, '-', subMag, domain);
        }
      } else {
        // contrast-direction: minimal-difference pairs flipping sign/direction around 0
        if (problems.length + 2 > count) break;
        var mode = (problems.length / 2) % 3;
        if (mode === 0) {
          var a1 = -(2 + Math.floor(rng() * 6));
          var m1 = Math.abs(a1) + 1 + Math.floor(rng() * 5);
          var mAlt = 1 + Math.floor(rng() * 4);
          if (!seen[fmtNum(a1) + ' + ' + fmtNum(m1)] && !seen[fmtNum(a1) + ' - ' + fmtNum(mAlt)]) {
            pushProb(a1, '+', m1, 'contrast-direction');
            pushProb(a1, '-', mAlt, 'contrast-direction');
          }
        } else if (mode === 1) {
          var x = 2 + Math.floor(rng() * 5);
          var y = x + 2 + Math.floor(rng() * 4);
          if (!seen[x + ' - ' + y] && !seen[y + ' - ' + x]) {
            pushProb(x, '-', y, 'contrast-direction');
            pushProb(y, '-', x, 'contrast-direction');
          }
        } else {
          var base = 2 + Math.floor(rng() * 5);
          var jump = base + 1 + Math.floor(rng() * 4);
          if (!seen[(-base) + ' + ' + jump] && !seen[base + ' + ' + jump]) {
            pushProb(-base, '+', jump, 'contrast-direction');
            pushProb(base, '+', jump, 'contrast-direction');
          }
        }
      }
    }

    var lines = problems.map(function (p) { return p.expr; });
    return {
      lines: lines,
      problems: problems,
      seed: seed,
      summary: problems.length + ' problems · ' + domain + ' · seed ' + seed
    };
  }

  // ---------------------------------------------------------------------------
  // 5. Spelling & Sound-Box Dictation Generator
  // ---------------------------------------------------------------------------
  function sp(word, boxes, sentence, pattern) {
    return { word: word, boxes: boxes, sentence: sentence, pattern: pattern };
  }

  var SPELLING_BANKS = {
    'cvc-digraphs': [
      sp('ship', ['sh', 'i', 'p'], 'The big ship sailed across the bay.', 'cvc-digraphs'),
      sp('chat', ['ch', 'a', 't'], 'We had a quick chat before lunch.', 'cvc-digraphs'),
      sp('thin', ['th', 'i', 'n'], 'He cut a thin slice of apple.', 'cvc-digraphs'),
      sp('when', ['wh', 'e', 'n'], 'Tell me when the bell rings.', 'cvc-digraphs'),
      sp('shop', ['sh', 'o', 'p'], 'They stopped at the bike shop.', 'cvc-digraphs'),
      sp('chin', ['ch', 'i', 'n'], 'Put one finger on your chin.', 'cvc-digraphs'),
      sp('path', ['p', 'a', 'th'], 'Follow the stone path to the garden.', 'cvc-digraphs'),
      sp('whip', ['wh', 'i', 'p'], 'Please whip the cream for the pie.', 'cvc-digraphs'),
      sp('bath', ['b', 'a', 'th'], 'The puppy got a warm bath.', 'cvc-digraphs'),
      sp('chop', ['ch', 'o', 'p'], 'Help chop the carrots for soup.', 'cvc-digraphs'),
      sp('dash', ['d', 'a', 'sh'], 'Run a quick dash to the cone.', 'cvc-digraphs'),
      sp('fish', ['f', 'i', 'sh'], 'A gold fish swam near the rock.', 'cvc-digraphs'),
      sp('math', ['m', 'a', 'th'], 'We solved three math puzzles today.', 'cvc-digraphs'),
      sp('shed', ['sh', 'e', 'd'], 'Store the rake inside the shed.', 'cvc-digraphs'),
      sp('duck', ['d', 'u', 'ck'], 'A brown duck splashed in the pond.', 'cvc-digraphs'),
      sp('ring', ['r', 'i', 'ng'], 'Did you hear the timer ring?', 'cvc-digraphs'),
      sp('wing', ['w', 'i', 'ng'], 'The bird tucked one wing down.', 'cvc-digraphs'),
      sp('pick', ['p', 'i', 'ck'], 'You may pick a book to read.', 'cvc-digraphs')
    ],
    'vce-long': [
      sp('shine', ['sh', 'i_e', 'n'], 'The bright stars shine at night.', 'vce-long'),
      sp('globe', ['g', 'l', 'o_e', 'b'], 'Find the ocean on the classroom globe.', 'vce-long'),
      sp('slide', ['s', 'l', 'i_e', 'd'], 'The kids waited in line for the slide.', 'vce-long'),
      sp('flute', ['f', 'l', 'u_e', 't'], 'Maya practiced a song on her flute.', 'vce-long'),
      sp('brave', ['b', 'r', 'a_e', 'v'], 'The brave puppy stepped into the yard.', 'vce-long'),
      sp('crane', ['c', 'r', 'a_e', 'n'], 'A tall crane lifted steel beams.', 'vce-long'),
      sp('lake', ['l', 'a_e', 'k'], 'We paddled across the calm lake.', 'vce-long'),
      sp('bike', ['b', 'i_e', 'k'], 'Leo parked his blue bike outside.', 'vce-long'),
      sp('cone', ['c', 'o_e', 'n'], 'Set an orange cone at the start.', 'vce-long'),
      sp('tape', ['t', 'a_e', 'p'], 'Use clear tape to mend the map.', 'vce-long'),
      sp('note', ['n', 'o_e', 't'], 'She left a thank-you note on the desk.', 'vce-long'),
      sp('cube', ['c', 'u_e', 'b'], 'A wooden cube has six flat faces.', 'vce-long'),
      sp('pine', ['p', 'i_e', 'n'], 'A tall pine tree shades the bench.', 'vce-long'),
      sp('hope', ['h', 'o_e', 'p'], 'We hope the sunny weather lasts.', 'vce-long'),
      sp('mane', ['m', 'a_e', 'n'], 'The pony shook its thick mane.', 'vce-long'),
      sp('gate', ['g', 'a_e', 't'], 'Close the garden gate behind you.', 'vce-long')
    ],
    'vowel-teams-r': [
      sp('train', ['t', 'r', 'ai', 'n'], 'The morning train arrived right on time.', 'vowel-teams-r'),
      sp('float', ['f', 'l', 'oa', 't'], 'Dry leaves float down the quiet stream.', 'vowel-teams-r'),
      sp('shark', ['sh', 'ar', 'k'], 'A reef shark swam past the kelp.', 'vowel-teams-r'),
      sp('storm', ['s', 't', 'or', 'm'], 'Dark clouds warned us of a summer storm.', 'vowel-teams-r'),
      sp('cloud', ['c', 'l', 'ou', 'd'], 'One puffy cloud drifted across the sky.', 'vowel-teams-r'),
      sp('green', ['g', 'r', 'ee', 'n'], 'Fresh green sprouts pushed through the soil.', 'vowel-teams-r'),
      sp('beach', ['b', 'ea', 'ch'], 'We collected smooth shells on the beach.', 'vowel-teams-r'),
      sp('paint', ['p', 'ai', 'n', 't'], 'Mix blue and yellow paint to make green.', 'vowel-teams-r'),
      sp('coast', ['c', 'oa', 's', 't'], 'Fog rolled slowly along the coast.', 'vowel-teams-r'),
      sp('sweet', ['s', 'w', 'ee', 't'], 'Those ripe pears taste crisp and sweet.', 'vowel-teams-r'),
      sp('fern', ['f', 'er', 'n'], 'A small fern grew beside the trail.', 'vowel-teams-r'),
      sp('bird', ['b', 'ir', 'd'], 'A blue bird sang from the fence.', 'vowel-teams-r'),
      sp('turn', ['t', 'ur', 'n'], 'Wait for your turn at the table.', 'vowel-teams-r'),
      sp('play', ['p', 'l', 'ay'], 'Let us play a math card game.', 'vowel-teams-r'),
      sp('coin', ['c', 'oi', 'n'], 'She flipped a shiny brass coin.', 'vowel-teams-r'),
      sp('book', ['b', 'oo', 'k'], 'Open your science book to page ten.', 'vowel-teams-r')
    ],
    blends: [
      sp('frog', ['f', 'r', 'o', 'g'], 'A green frog sat on the log.', 'blends'),
      sp('clap', ['c', 'l', 'a', 'p'], 'Clap each syllable of the new word.', 'blends'),
      sp('sled', ['s', 'l', 'e', 'd'], 'They pulled the sled up the snowy hill.', 'blends'),
      sp('flag', ['f', 'l', 'a', 'g'], 'The bright flag waved in the breeze.', 'blends'),
      sp('drum', ['d', 'r', 'u', 'm'], 'Tap a steady beat on the drum.', 'blends'),
      sp('swim', ['s', 'w', 'i', 'm'], 'Turtles swim smoothly through the pond.', 'blends'),
      sp('lamp', ['l', 'a', 'm', 'p'], 'Switch on the reading lamp by the chair.', 'blends'),
      sp('pond', ['p', 'o', 'n', 'd'], 'Ripples spread across the quiet pond.', 'blends'),
      sp('nest', ['n', 'e', 's', 't'], 'Two robins built a round nest.', 'blends'),
      sp('tent', ['t', 'e', 'n', 't'], 'We pitched our camp tent before dusk.', 'blends'),
      sp('grasp', ['g', 'r', 'a', 's', 'p'], 'Hold a gentle grasp on the glass jar.', 'blends'),
      sp('stamp', ['s', 't', 'a', 'm', 'p'], 'Put a stamp in the top corner.', 'blends'),
      sp('crust', ['c', 'r', 'u', 's', 't'], 'The bread baked with a crisp crust.', 'blends'),
      sp('drift', ['d', 'r', 'i', 'f', 't'], 'Soft snow began to drift past the door.', 'blends'),
      sp('blend', ['b', 'l', 'e', 'n', 'd'], 'Blend the two sounds smoothly together.', 'blends'),
      sp('brim', ['b', 'r', 'i', 'm'], 'Fill the watering can to the brim.', 'blends')
    ],
    affixes: [
      sp('unlocked', ['un', 'lock', 'ed'], 'She unlocked the supply closet before class.', 'affixes'),
      sp('hopping', ['hop', 'p', 'ing'], 'The rabbit kept hopping toward the garden.', 'affixes'),
      sp('careful', ['care', 'ful'], 'Be careful when measuring warm water.', 'affixes'),
      sp('replaying', ['re', 'play', 'ing'], 'The coach kept replaying the final pass.', 'affixes'),
      sp('happiest', ['happ', 'i', 'est'], 'That was the happiest moment of the trip.', 'affixes'),
      sp('helpless', ['help', 'less'], 'The tiny chick looked helpless in the nest.', 'affixes'),
      sp('preheat', ['pre', 'heat'], 'Please preheat the oven for the muffins.', 'affixes'),
      sp('unpacking', ['un', 'pack', 'ing'], 'We finished unpacking the art boxes.', 'affixes'),
      sp('kindness', ['kind', 'ness'], 'Everyone noticed her kindness to new peers.', 'affixes'),
      sp('payment', ['pay', 'ment'], 'He saved coins for the book payment.', 'affixes'),
      sp('teacher', ['teach', 'er'], 'Our teacher drew a clear bar model.', 'affixes'),
      sp('darkest', ['dark', 'est'], 'Winter brings the darkest evenings of the year.', 'affixes'),
      sp('disagree', ['dis', 'agree'], 'Scientists can disagree and test ideas.', 'affixes'),
      sp('colorful', ['color', 'ful'], 'The class painted a colorful mural.', 'affixes'),
      sp('mistake', ['mis', 'take'], 'Every mistake helps us learn something new.', 'affixes'),
      sp('jumping', ['jump', 'ing'], 'The frogs kept jumping from pad to pad.', 'affixes')
    ]
  };

  var SPELLING_CONTRAST_PAIRS = [
    [sp('cap', ['c', 'a', 'p'], 'Sam wore a blue cap to recess.', 'contrast-cvc'), sp('cape', ['c', 'a_e', 'p'], 'The actor wore a velvet cape on stage.', 'contrast-vce')],
    [sp('hop', ['h', 'o', 'p'], 'Can you hop across the chalk line?', 'contrast-cvc'), sp('hope', ['h', 'o_e', 'p'], 'I hope our seeds sprout by Friday.', 'contrast-vce')],
    [sp('kit', ['k', 'i', 't'], 'Pack the ruler inside your math kit.', 'contrast-cvc'), sp('kite', ['k', 'i_e', 't'], 'A bright kite soared above the park.', 'contrast-vce')],
    [sp('cub', ['c', 'u', 'b'], 'The bear cub stayed close to its mother.', 'contrast-cvc'), sp('cube', ['c', 'u_e', 'b'], 'Roll one number cube on the mat.', 'contrast-vce')],
    [sp('pin', ['p', 'i', 'n'], 'Place a map pin on our state capital.', 'contrast-cvc'), sp('pine', ['p', 'i_e', 'n'], 'We smelled the fresh pine needles.', 'contrast-vce')],
    [sp('tap', ['t', 'a', 'p'], 'Tap one box for each sound you hear.', 'contrast-cvc'), sp('tape', ['t', 'a_e', 'p'], 'Tear a strip of masking tape.', 'contrast-vce')],
    [sp('fin', ['f', 'i', 'n'], 'A silver fin cut through the water.', 'contrast-cvc'), sp('fine', ['f', 'i_e', 'n'], 'Use a fine brush for the small lines.', 'contrast-vce')],
    [sp('not', ['n', 'o', 't'], 'The library is not open on Sundays.', 'contrast-cvc'), sp('note', ['n', 'o_e', 't'], 'Write a short note on the index card.', 'contrast-vce')],
    [sp('tub', ['t', 'u', 'b'], 'Soak the paintbrushes in the water tub.', 'contrast-cvc'), sp('tube', ['t', 'u_e', 'b'], 'Squeeze paint gently from the tube.', 'contrast-vce')]
  ];

  function parseTargetTokens(raw) {
    return String(raw || '')
      .toLowerCase()
      .split(/[,;/\s]+/)
      .map(function (t) { return t.replace(/[^a-z_]/g, ''); })
      .filter(Boolean)
      .slice(0, 8);
  }

  function entryMatchesGrapheme(entry, tokens) {
    if (!tokens.length) return false;
    var boxSet = Object.create(null);
    entry.boxes.forEach(function (b) { boxSet[b.toLowerCase()] = true; });
    for (var i = 0; i < tokens.length; i++) {
      var tk = tokens[i];
      if (boxSet[tk]) return true;
      if (tk.length >= 2 && tk.indexOf('_') < 0 && entry.word.toLowerCase().indexOf(tk) >= 0) return true;
      if (tk.indexOf('_') >= 0 && boxSet[tk]) return true;
    }
    return false;
  }

  function cloneSpellingEntry(e, role) {
    var copy = { word: e.word, boxes: e.boxes.slice(), sentence: e.sentence, pattern: e.pattern };
    if (role) copy.pairRole = role;
    return copy;
  }

  function buildSpellingSet(opts) {
    var o = opts || {};
    var seed = hashSeed(o.seed);
    var rng = mulberry32(seed);
    var valid = ['cvc-digraphs', 'vce-long', 'vowel-teams-r', 'blends', 'affixes', 'contrast-pairs'];
    var pattern = valid.indexOf(o.pattern) >= 0 ? o.pattern : 'cvc-digraphs';
    var count = clampInt(o.count, 4, 12, 6);
    var targets = parseTargetTokens(o.targetGraphemes);
    var seen = Object.create(null);
    var entries = [];

    function pushEntry(e, role) {
      if (!e || seen[e.word]) return false;
      seen[e.word] = true;
      entries.push(cloneSpellingEntry(e, role));
      return true;
    }

    if (pattern === 'contrast-pairs' && !targets.length) {
      var pairPool = shuffle(SPELLING_CONTRAST_PAIRS, rng);
      for (var p = 0; p < pairPool.length && entries.length + 2 <= count; p++) {
        pushEntry(pairPool[p][0], 'short-vowel');
        pushEntry(pairPool[p][1], 'silent-e');
      }
    } else {
      var primary = pattern === 'contrast-pairs'
        ? SPELLING_CONTRAST_PAIRS.reduce(function (acc, pr) { return acc.concat(pr); }, [])
        : SPELLING_BANKS[pattern];
      var primaryShuf = shuffle(primary, rng);

      if (targets.length) {
        primaryShuf.forEach(function (e) {
          if (entries.length < count && entryMatchesGrapheme(e, targets)) pushEntry(e);
        });
        if (entries.length < count) {
          var allOthers = [];
          Object.keys(SPELLING_BANKS).forEach(function (k) {
            if (k !== pattern) allOthers = allOthers.concat(SPELLING_BANKS[k]);
          });
          allOthers = allOthers.concat(SPELLING_CONTRAST_PAIRS.reduce(function (acc, pr) { return acc.concat(pr); }, []));
          shuffle(allOthers, rng).forEach(function (e) {
            if (entries.length < count && entryMatchesGrapheme(e, targets)) pushEntry(e);
          });
        }
      }

      if (pattern === 'contrast-pairs' && entries.length + 2 <= count) {
        var cpShuf = shuffle(SPELLING_CONTRAST_PAIRS, rng);
        for (var ci = 0; ci < cpShuf.length && entries.length + 2 <= count; ci++) {
          if (!seen[cpShuf[ci][0].word] && !seen[cpShuf[ci][1].word]) {
            pushEntry(cpShuf[ci][0], 'short-vowel');
            pushEntry(cpShuf[ci][1], 'silent-e');
          }
        }
      }

      primaryShuf.forEach(function (e) {
        if (entries.length < count) pushEntry(e);
      });
    }

    var lines = entries.map(function (e) {
      return [e.word, e.boxes.join('-'), e.sentence].join(' | ');
    }).join('\n');

    return {
      lines: lines,
      entries: entries,
      seed: seed,
      summary: entries.length + ' spelling words · ' + pattern + (targets.length ? (' · focus ' + targets.join(', ')) : '') + ' · seed ' + seed
    };
  }

  // ---------------------------------------------------------------------------
  // 6. Multisyllabic Words & Morphology Generator
  // ---------------------------------------------------------------------------
  function mp(parts, meaning, sentence, family) {
    return {
      parts: parts,
      word: parts.join(''),
      breakdown: parts.join(' + '),
      meaning: meaning,
      sentence: sentence,
      family: family
    };
  }

  var MORPHOLOGY_BANKS = {
    prefixes: [
      mp(['un', 'happy'], 'not happy; feeling sad', 'Maya felt unhappy when the picnic rained out.', 'prefixes'),
      mp(['un', 'fair'], 'not fair or equal', 'The players stopped the game because the rule felt unfair.', 'prefixes'),
      mp(['un', 'lock'], 'open something that was locked', 'Use the brass key to unlock the supply cabinet.', 'prefixes'),
      mp(['re', 'play'], 'play again', 'Let us replay the last round of the math game.', 'prefixes'),
      mp(['re', 'build'], 'build again after damage', 'Neighbors worked together to rebuild the wooden bridge.', 'prefixes'),
      mp(['re', 'view'], 'look at or study again', 'We will review our notes before starting the quiz.', 'prefixes'),
      mp(['pre', 'view'], 'look at before the main part', 'Let us preview the chapter headings before reading.', 'prefixes'),
      mp(['pre', 'heat'], 'warm up ahead of time', 'Ask an adult to preheat the oven before baking.', 'prefixes'),
      mp(['dis', 'agree'], 'not agree; hold a different view', 'Friends can disagree politely and share reasons.', 'prefixes'),
      mp(['dis', 'connect'], 'separate or unplug parts', 'Please disconnect the tablet cable after charging.', 'prefixes'),
      mp(['mis', 'place'], 'put in the wrong spot', 'Try not to misplace your lab notebook during cleanup.', 'prefixes'),
      mp(['sub', 'marine'], 'a ship that travels under the sea', 'The ocean submarine explored the deep trench.', 'prefixes'),
      mp(['over', 'heat'], 'become too hot', 'Shade keeps the water pump from starting to overheat.', 'prefixes'),
      mp(['under', 'ground'], 'below the surface of the earth', 'Subway trains move quickly through underground tunnels.', 'prefixes'),
      mp(['non', 'fiction'], 'true informational writing', 'Our class chose a nonfiction book about volcanoes.', 'prefixes')
    ],
    suffixes: [
      mp(['care', 'ful'], 'full of care; paying close attention', 'Be careful when carrying the glass beaker.', 'suffixes'),
      mp(['care', 'less'], 'without care or attention', 'A careless mistake changed the answer on the chart.', 'suffixes'),
      mp(['hope', 'ful'], 'full of hope about what comes next', 'We felt hopeful when the clouds began to clear.', 'suffixes'),
      mp(['hope', 'less'], 'without hope; seeming impossible', 'The puzzle looked hopeless until we sorted the edges.', 'suffixes'),
      mp(['help', 'ful'], 'full of help; useful to others', 'The step-by-step diagram was helpful during practice.', 'suffixes'),
      mp(['help', 'less'], 'without help; unable to act alone', 'The tiny robin looked helpless beside the branch.', 'suffixes'),
      mp(['kind', 'ness'], 'the state of being kind', 'Her kindness helped the new student feel welcome.', 'suffixes'),
      mp(['dark', 'ness'], 'the state of being dark', 'Flashlights cut across the darkness inside the cave.', 'suffixes'),
      mp(['agree', 'ment'], 'a shared decision or accord', 'Both teams signed a fair agreement before starting.', 'suffixes'),
      mp(['pay', 'ment'], 'money given in return for work or goods', 'The school recorded our field-trip payment.', 'suffixes'),
      mp(['read', 'able'], 'able to be read clearly', 'Neat spacing makes your handwriting easily readable.', 'suffixes'),
      mp(['joy', 'ous'], 'full of joy and gladness', 'The chorus sang a joyous song at the assembly.', 'suffixes'),
      mp(['teach', 'er'], 'a person who teaches', 'Our teacher modeled the strategy on the board.', 'suffixes'),
      mp(['art', 'ist'], 'a person who creates art', 'The mural artist mixed three shades of teal.', 'suffixes'),
      mp(['quick', 'ly'], 'in a quick way', 'Students lined up quickly when the chime rang.', 'suffixes')
    ],
    'latin-roots': [
      mp(['trans', 'port'], 'carry across from one place to another', 'River barges transport grain to distant towns.', 'latin-roots'),
      mp(['trans', 'port', 'ation'], 'a system for carrying people or goods across places', 'Buses and trains provide public transportation.', 'latin-roots'),
      mp(['in', 'spect'], 'look closely inside or at details', 'Engineers inspect the bridge cables every spring.', 'latin-roots'),
      mp(['re', 'spect'], 'look back on with care and regard', 'Treat every speaker with calm respect.', 'latin-roots'),
      mp(['re', 'ject'], 'throw back or refuse to accept', 'The judge had to reject the incomplete draft.', 'latin-roots'),
      mp(['dis', 'rupt'], 'break apart or interrupt', 'Heavy gusts can disrupt outdoor flight tests.', 'latin-roots'),
      mp(['re', 'construct', 'ion'], 'the process of building again', 'The museum displayed a reconstruction of the old ship.', 'latin-roots'),
      mp(['in', 'vis', 'ible'], 'not able to be seen', 'Clean air is invisible, yet wind moves the leaves.', 'latin-roots'),
      mp(['micro', 'scope'], 'a tool for looking closely at tiny objects', 'We viewed pond cells through the lab microscope.', 'latin-roots'),
      mp(['tele', 'scope'], 'a tool for looking at faraway objects', 'A backyard telescope revealed craters on the moon.', 'latin-roots'),
      mp(['thermo', 'meter'], 'an instrument that measures heat or temperature', 'The thermometer dropped below freezing overnight.', 'latin-roots'),
      mp(['auto', 'bio', 'graph', 'y'], 'the story of a person’s own life written by themselves', 'She read an autobiography about an ocean explorer.', 'latin-roots'),
      mp(['contra', 'dict'], 'to say the opposite of another statement', 'New fossil data seemed to contradict the old claim.', 'latin-roots'),
      mp(['bene', 'fic', 'ial'], 'producing a good or helpful result', 'Daily reading is beneficial for vocabulary growth.', 'latin-roots'),
      mp(['chrono', 'log', 'ical'], 'arranged in the order of time', 'Put the historical events in chronological order.', 'latin-roots'),
      mp(['pre', 'dict'], 'say what will happen before it occurs', 'Use the weather map to predict tomorrow’s rain.', 'latin-roots'),
      mp(['im', 'port'], 'bring goods into a country from abroad', 'Many northern cities import winter citrus fruit.', 'latin-roots'),
      mp(['aud', 'ible'], 'able to be heard clearly', 'Her quiet explanation stayed audible in the front row.', 'latin-roots')
    ]
  };

  var MORPHOLOGY_CONTRAST_PAIRS = [
    [MORPHOLOGY_BANKS.suffixes[0], MORPHOLOGY_BANKS.suffixes[1]], // careful / careless
    [MORPHOLOGY_BANKS.suffixes[2], MORPHOLOGY_BANKS.suffixes[3]], // hopeful / hopeless
    [MORPHOLOGY_BANKS.suffixes[4], MORPHOLOGY_BANKS.suffixes[5]], // helpful / helpless
    [MORPHOLOGY_BANKS.prefixes[2], mp(['re', 'lock'], 'lock again after opening', 'Always relock the gate when you finish.', 'prefixes')],
    [MORPHOLOGY_BANKS.prefixes[6], MORPHOLOGY_BANKS.prefixes[5]], // preview / review
    [MORPHOLOGY_BANKS['latin-roots'][2], MORPHOLOGY_BANKS['latin-roots'][3]], // inspect / respect
    [MORPHOLOGY_BANKS['latin-roots'][16], MORPHOLOGY_BANKS['latin-roots'][0]], // import / transport
    [MORPHOLOGY_BANKS.suffixes[8], mp(['dis', 'agree', 'ment'], 'a state of not agreeing', 'They solved the disagreement by testing both ideas.', 'affix-contrast')]
  ];

  function entryMatchesAffix(entry, tokens) {
    if (!tokens.length) return false;
    var pSet = Object.create(null);
    entry.parts.forEach(function (pt) { pSet[pt.toLowerCase()] = true; });
    for (var i = 0; i < tokens.length; i++) {
      var tk = tokens[i];
      if (pSet[tk]) return true;
      if (tk.length >= 3 && entry.word.toLowerCase().indexOf(tk) >= 0) return true;
    }
    return false;
  }

  function cloneMorphEntry(e, role) {
    var copy = {
      parts: e.parts.slice(),
      word: e.word,
      breakdown: e.breakdown,
      meaning: e.meaning,
      sentence: e.sentence,
      family: e.family
    };
    if (role) copy.pairRole = role;
    return copy;
  }

  function buildMorphologySet(opts) {
    var o = opts || {};
    var seed = hashSeed(o.seed);
    var rng = mulberry32(seed);
    var valid = ['prefixes', 'suffixes', 'latin-roots', 'affix-contrast', 'all'];
    var family = valid.indexOf(o.family) >= 0 ? o.family : 'all';
    var count = clampInt(o.count, 4, 12, 6);
    var targets = String(o.targetAffix || '')
      .toLowerCase()
      .split(/[,;/\s]+/)
      .map(function (t) { return t.replace(/[^a-z]/g, ''); })
      .filter(Boolean)
      .slice(0, 8);

    var seen = Object.create(null);
    var entries = [];
    function pushMorph(e, role) {
      if (!e || seen[e.word]) return false;
      seen[e.word] = true;
      entries.push(cloneMorphEntry(e, role));
      return true;
    }

    var allPool = MORPHOLOGY_BANKS.prefixes.concat(MORPHOLOGY_BANKS.suffixes, MORPHOLOGY_BANKS['latin-roots']);

    if (family === 'affix-contrast' && !targets.length) {
      var cpList = shuffle(MORPHOLOGY_CONTRAST_PAIRS, rng);
      for (var i = 0; i < cpList.length && entries.length + 2 <= count; i++) {
        pushMorph(cpList[i][0], 'contrast-a');
        pushMorph(cpList[i][1], 'contrast-b');
      }
    } else {
      var primary = family === 'all'
        ? allPool
        : (family === 'affix-contrast'
          ? MORPHOLOGY_CONTRAST_PAIRS.reduce(function (acc, pr) { return acc.concat(pr); }, [])
          : MORPHOLOGY_BANKS[family]);
      var primShuf = shuffle(primary, rng);

      if (targets.length) {
        primShuf.forEach(function (e) {
          if (entries.length < count && entryMatchesAffix(e, targets)) pushMorph(e);
        });
        if (entries.length < count) {
          shuffle(allPool, rng).forEach(function (e) {
            if (entries.length < count && entryMatchesAffix(e, targets)) pushMorph(e);
          });
        }
      }

      if (family === 'affix-contrast' && entries.length + 2 <= count) {
        shuffle(MORPHOLOGY_CONTRAST_PAIRS, rng).forEach(function (pr) {
          if (entries.length + 2 <= count && !seen[pr[0].word] && !seen[pr[1].word]) {
            pushMorph(pr[0], 'contrast-a');
            pushMorph(pr[1], 'contrast-b');
          }
        });
      }

      if (family === 'all' && !targets.length) {
        var buckets = [
          shuffle(MORPHOLOGY_BANKS.prefixes, rng),
          shuffle(MORPHOLOGY_BANKS.suffixes, rng),
          shuffle(MORPHOLOGY_BANKS['latin-roots'], rng)
        ];
        for (var turn = 0; entries.length < count && turn < 20; turn++) {
          var b = buckets[turn % buckets.length];
          for (var bi = 0; bi < b.length; bi++) {
            if (pushMorph(b[bi])) break;
          }
        }
      }

      primShuf.forEach(function (e) {
        if (entries.length < count) pushMorph(e);
      });
    }

    var lines = entries.map(function (e) {
      return [e.breakdown, e.meaning, e.sentence].join(' | ');
    }).join('\n');

    return {
      lines: lines,
      entries: entries,
      seed: seed,
      summary: entries.length + ' morpheme words · ' + family + (targets.length ? (' · focus ' + targets.join(', ')) : '') + ' · seed ' + seed
    };
  }

  // ---------------------------------------------------------------------------
  // 7. Area Model & Partial Products Generator
  // ---------------------------------------------------------------------------
  // Note: analyzeAreaModel requires at least one 2+ part factor (rows.length > 1 || cols.length > 1),
  // so friendly-ten contrast anchors use forms like 12 x 10 (2 boxes) vs 12 x 14 (4 boxes),
  // or 4 x 230 (2 boxes) vs 4 x 236 (3 boxes).
  var AREA_CONTRAST_BASES = [
    [12, 10, 14], [12, 20, 26], [14, 10, 16], [15, 20, 24],
    [16, 10, 18], [22, 10, 15], [23, 20, 25], [24, 10, 18],
    [31, 20, 24], [32, 10, 16], [3, 120, 124], [4, 210, 215],
    [5, 140, 146], [6, 230, 238], [7, 310, 314], [8, 120, 127]
  ];

  function buildAreaModelProblems(opts) {
    var o = opts || {};
    var seed = hashSeed(o.seed);
    var rng = mulberry32(seed);
    var valid = ['1d-by-2d', '2d-by-2d', '1d-by-3d', 'contrast-pairs'];
    var mode = valid.indexOf(o.mode) >= 0 ? o.mode : '1d-by-2d';
    var count = clampInt(o.count, 4, 12, 6);
    var seen = Object.create(null);
    var problems = [];

    function pushAm(a, b, role) {
      var id = a + 'x' + b;
      if (seen[id]) return false;
      seen[id] = true;
      var item = { a: a, b: b, answer: a * b, expr: a + ' x ' + b, mode: mode };
      if (role) item.pairRole = role;
      problems.push(item);
      return true;
    }

    if (mode === 'contrast-pairs') {
      var bases = shuffle(AREA_CONTRAST_BASES, rng);
      for (var i = 0; i < bases.length && problems.length + 2 <= count; i++) {
        var row = bases[i];
        pushAm(row[0], row[1], 'friendly-ten');
        pushAm(row[0], row[2], 'with-ones');
      }
    } else {
      for (var tries = 0; problems.length < count && tries < 2000; tries++) {
        if (mode === '1d-by-2d') {
          var a1 = 3 + Math.floor(rng() * 7); // 3..9
          var t1 = 1 + Math.floor(rng() * 8); // 10..80
          var o1 = 1 + Math.floor(rng() * 9); // 1..9
          pushAm(a1, t1 * 10 + o1);
        } else if (mode === '2d-by-2d') {
          var ta = 1 + Math.floor(rng() * 4);
          var oa = 1 + Math.floor(rng() * 8);
          var tb = 1 + Math.floor(rng() * 3);
          var ob = 1 + Math.floor(rng() * 8);
          var fa = ta * 10 + oa, fb = tb * 10 + ob;
          if (fa !== fb) pushAm(fa, fb);
        } else {
          var a3 = 2 + Math.floor(rng() * 8); // 2..9
          var h3 = 1 + Math.floor(rng() * 4); // 100..400
          var t3 = 1 + Math.floor(rng() * 8);
          var o3 = 1 + Math.floor(rng() * 9);
          pushAm(a3, h3 * 100 + t3 * 10 + o3);
        }
      }
    }

    var lines = problems.map(function (p) { return p.expr; });
    return {
      lines: lines,
      problems: problems,
      seed: seed,
      summary: problems.length + ' problems · ' + mode + ' · seed ' + seed
    };
  }

  // ---------------------------------------------------------------------------
  // 8. Balance-Scale Linear Equations Generator
  // ---------------------------------------------------------------------------
  // Strict bounds matching analyzeEquation in packets_balance_teach_studio.js:
  // 1 <= a <= 6, |b| <= 20, 1 <= c <= 60, integer 1 <= x <= 20.
  function formatBalEq(a, b, c) {
    var ax = a > 1 ? (a + 'x') : 'x';
    if (b > 0) return ax + ' + ' + b + ' = ' + c;
    if (b < 0) return ax + ' - ' + (-b) + ' = ' + c;
    return ax + ' = ' + c;
  }

  function buildBalanceEquations(opts) {
    var o = opts || {};
    var seed = hashSeed(o.seed);
    var rng = mulberry32(seed);
    var valid = ['one-step-add-sub', 'one-step-mul', 'two-step', 'contrast-signs'];
    var mode = valid.indexOf(o.mode) >= 0 ? o.mode : 'one-step-add-sub';
    var count = clampInt(o.count, 4, 12, 6);
    var seen = Object.create(null);
    var equations = [];

    function pushEq(a, b, c, role) {
      if (a < 1 || a > 6 || Math.abs(b) > 20 || c < 1 || c > 60) return false;
      var rem = c - b;
      if (rem < 1 || rem % a !== 0) return false;
      var x = rem / a;
      if (x < 1 || x > 20) return false;
      var id = a + 'x' + (b >= 0 ? ('+' + b) : String(b)) + '=' + c;
      if (seen[id]) return false;
      seen[id] = true;
      var item = { a: a, b: b, c: c, x: x, expr: formatBalEq(a, b, c), mode: mode };
      if (role) item.pairRole = role;
      equations.push(item);
      return true;
    }

    if (mode === 'contrast-signs') {
      for (var t = 0; equations.length + 2 <= count && t < 2000; t++) {
        var isTwo = (equations.length / 2) % 2 === 1;
        var a = isTwo ? (2 + Math.floor(rng() * 4)) : 1; // 1 or 2..5
        var k = isTwo ? (1 + Math.floor(rng() * 6)) : (2 + Math.floor(rng() * 8));
        var bMag = a * k;
        if (bMag > 16) continue;
        var baseX = 2 + Math.floor(rng() * 8);
        var c = a * baseX + bMag;
        var xPlus = (c - bMag) / a;
        var xMinus = (c + bMag) / a;
        if (c >= 1 && c <= 60 && xPlus >= 1 && xPlus <= 20 && xMinus >= 1 && xMinus <= 20) {
          var idP = a + 'x+' + bMag + '=' + c;
          var idM = a + 'x-' + bMag + '=' + c;
          if (!seen[idP] && !seen[idM]) {
            pushEq(a, bMag, c, 'add-constant');
            pushEq(a, -bMag, c, 'sub-constant');
          }
        }
      }
    } else {
      for (var tries = 0; equations.length < count && tries < 2000; tries++) {
        if (mode === 'one-step-add-sub') {
          var isAdd = equations.length % 2 === 0;
          var bAbs = 2 + Math.floor(rng() * 14); // 2..15
          var xv = 2 + Math.floor(rng() * 14); // 2..15
          if (isAdd) {
            pushEq(1, bAbs, xv + bAbs);
          } else if (xv > bAbs) {
            pushEq(1, -bAbs, xv - bAbs);
          } else {
            var xv2 = bAbs + 2 + Math.floor(rng() * 10);
            if (xv2 <= 20) pushEq(1, -bAbs, xv2 - bAbs);
          }
        } else if (mode === 'one-step-mul') {
          var am = 2 + Math.floor(rng() * 5); // 2..6
          var xm = 2 + Math.floor(rng() * Math.min(12, Math.floor(60 / am) - 1));
          pushEq(am, 0, am * xm);
        } else {
          var at = 2 + Math.floor(rng() * 4); // 2..5
          var btAbs = 1 + Math.floor(rng() * 11); // 1..11
          var sign = equations.length % 2 === 0 ? 1 : -1;
          var xt = 2 + Math.floor(rng() * 10);
          var ct = at * xt + sign * btAbs;
          pushEq(at, sign * btAbs, ct);
        }
      }
    }

    var lines = equations.map(function (e) { return e.expr; });
    return {
      lines: lines,
      equations: equations,
      seed: seed,
      summary: equations.length + ' equations · ' + mode + ' · seed ' + seed
    };
  }

  // ---------------------------------------------------------------------------
  // 9. Analog Clock & Elapsed Time Generator
  // ---------------------------------------------------------------------------
  function fmtClockPair(h, m) {
    return h + ':' + (m < 10 ? '0' : '') + m;
  }

  function addClockMins(h, m, delta) {
    var base = ((h % 12) * 60) + m;
    var tot = ((base + delta) % 720 + 720) % 720;
    return { h: Math.floor(tot / 60) || 12, m: tot % 60 };
  }

  function fmtDurShort(mins) {
    var h = Math.floor(mins / 60);
    var m = mins % 60;
    if (h && m) return h + 'h ' + m + 'm';
    if (h) return h + 'h';
    return m + 'm';
  }

  function buildTimeProblems(opts) {
    var o = opts || {};
    var seed = hashSeed(o.seed);
    var rng = mulberry32(seed);
    var valid = ['tell-time', 'near-hour-trap', 'elapsed-end', 'elapsed-duration', 'contrast-crossing-hour'];
    var mode = valid.indexOf(o.mode) >= 0 ? o.mode : 'tell-time';
    var count = clampInt(o.count, 4, 12, 6);
    var seen = Object.create(null);
    var problems = [];

    function pushTime(expr, meta) {
      if (seen[expr]) return false;
      seen[expr] = true;
      var item = { expr: expr, mode: meta.mode || mode };
      Object.keys(meta).forEach(function (k) { item[k] = meta[k]; });
      problems.push(item);
      return true;
    }

    var safeMins = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
    var nearMins = [45, 47, 50, 52, 55, 58];
    var endDurs = [20, 25, 35, 40, 45, 50, 55, 75, 85, 95, 110];
    var diffDurs = [25, 35, 45, 50, 65, 75, 85, 95, 105];

    for (var tries = 0; problems.length < count && tries < 2000; tries++) {
      if (mode === 'tell-time') {
        var h1 = 1 + Math.floor(rng() * 12);
        var m1 = safeMins[Math.floor(rng() * safeMins.length)];
        pushTime(fmtClockPair(h1, m1), { kind: 'tell', start: fmtClockPair(h1, m1), nearNextHour: m1 >= 45 });
      } else if (mode === 'near-hour-trap') {
        var h2 = 1 + Math.floor(rng() * 12);
        var m2 = nearMins[Math.floor(rng() * nearMins.length)];
        pushTime(fmtClockPair(h2, m2), { kind: 'tell', start: fmtClockPair(h2, m2), nearNextHour: true });
      } else if (mode === 'elapsed-end') {
        var h3 = 1 + Math.floor(rng() * 12);
        var m3 = [15, 20, 25, 30, 35, 40, 45, 50][Math.floor(rng() * 8)];
        var d3 = endDurs[Math.floor(rng() * endDurs.length)];
        var e3 = addClockMins(h3, m3, d3);
        var ex3 = fmtClockPair(h3, m3) + ' + ' + fmtDurShort(d3);
        pushTime(ex3, { kind: 'add', start: fmtClockPair(h3, m3), durationMin: d3, end: fmtClockPair(e3.h, e3.m) });
      } else if (mode === 'elapsed-duration') {
        var h4 = 1 + Math.floor(rng() * 12);
        var m4 = [10, 15, 20, 25, 35, 40, 45, 50][Math.floor(rng() * 8)];
        var d4 = diffDurs[Math.floor(rng() * diffDurs.length)];
        var e4 = addClockMins(h4, m4, d4);
        var ex4 = fmtClockPair(h4, m4) + ' -> ' + fmtClockPair(e4.h, e4.m);
        pushTime(ex4, { kind: 'diff', start: fmtClockPair(h4, m4), end: fmtClockPair(e4.h, e4.m), durationMin: d4 });
      } else {
        // contrast-crossing-hour: adjacent pair from the same start time (stays inside hour vs crosses :00)
        if (problems.length + 2 > count) break;
        var hc = 1 + Math.floor(rng() * 12);
        var mc = [15, 20, 25, 30, 35][Math.floor(rng() * 5)];
        var stayDur = Math.max(10, Math.floor((55 - mc) / 5) * 5);
        var crossDur = (60 - mc) + (10 + Math.floor(rng() * 4) * 5);
        var useDiff = (problems.length / 2) % 2 === 1;
        if (useDiff) {
          var es1 = addClockMins(hc, mc, stayDur);
          var ec1 = addClockMins(hc, mc, crossDur);
          var exA = fmtClockPair(hc, mc) + ' -> ' + fmtClockPair(es1.h, es1.m);
          var exB = fmtClockPair(hc, mc) + ' -> ' + fmtClockPair(ec1.h, ec1.m);
          if (!seen[exA] && !seen[exB]) {
            pushTime(exA, { kind: 'diff', start: fmtClockPair(hc, mc), end: fmtClockPair(es1.h, es1.m), durationMin: stayDur, pairRole: 'within-hour' });
            pushTime(exB, { kind: 'diff', start: fmtClockPair(hc, mc), end: fmtClockPair(ec1.h, ec1.m), durationMin: crossDur, pairRole: 'crosses-hour' });
          }
        } else {
          var es2 = addClockMins(hc, mc, stayDur);
          var ec2 = addClockMins(hc, mc, crossDur);
          var exC = fmtClockPair(hc, mc) + ' + ' + fmtDurShort(stayDur);
          var exD = fmtClockPair(hc, mc) + ' + ' + fmtDurShort(crossDur);
          if (!seen[exC] && !seen[exD]) {
            pushTime(exC, { kind: 'add', start: fmtClockPair(hc, mc), durationMin: stayDur, end: fmtClockPair(es2.h, es2.m), pairRole: 'within-hour' });
            pushTime(exD, { kind: 'add', start: fmtClockPair(hc, mc), durationMin: crossDur, end: fmtClockPair(ec2.h, ec2.m), pairRole: 'crosses-hour' });
          }
        }
      }
    }

    var lines = problems.map(function (p) { return p.expr; });
    return {
      lines: lines,
      problems: problems,
      seed: seed,
      summary: problems.length + ' problems · ' + mode + ' · seed ' + seed
    };
  }

  // ---------------------------------------------------------------------------
  // 10. Math Word-Problem Schemas & Keyword-Trap Contrast Generator
  // ---------------------------------------------------------------------------
  var WP_NAMES = ['Maya', 'Leo', 'Sam', 'Nora', 'Eli', 'Priya', 'Omar', 'Tessa', 'Ben', 'Ava', 'Kai', 'Rosa'];
  var WP_ITEMS = [
    { item: 'stickers', place: 'sticker book', a: 'gold', b: 'silver' },
    { item: 'markers', place: 'supply bin', a: 'blue', b: 'yellow' },
    { item: 'apples', place: 'picnic basket', a: 'red', b: 'green' },
    { item: 'books', place: 'reading shelf', a: 'mystery', b: 'science' },
    { item: 'beads', place: 'craft tray', a: 'teal', b: 'orange' },
    { item: 'crayons', place: 'table box', a: 'purple', b: 'red' },
    { item: 'seeds', place: 'garden packet', a: 'bean', b: 'squash' },
    { item: 'shells', place: 'collection jar', a: 'white', b: 'striped' }
  ];
  var WP_CONTAINERS = ['boxes', 'baskets', 'trays', 'bags', 'packs', 'tables'];

  function formatWpLine(e) {
    return [e.schema, e.story, e.a, e.b, e.unknown, e.equation, e.answer].join(' | ');
  }

  function pickTwoNames(rng) {
    var i = Math.floor(rng() * WP_NAMES.length);
    var j = (i + 1 + Math.floor(rng() * (WP_NAMES.length - 1))) % WP_NAMES.length;
    return [WP_NAMES[i], WP_NAMES[j]];
  }

  function buildWordProblemSet(opts) {
    var o = opts || {};
    var seed = hashSeed(o.seed);
    var rng = mulberry32(seed);
    var valid = ['combine', 'compare', 'change', 'equal-groups', 'contrast-keyword-traps'];
    var schemaOpt = valid.indexOf(o.schema) >= 0 ? o.schema : 'contrast-keyword-traps';
    var count = clampInt(o.count, 4, 12, 6);
    var seen = Object.create(null);
    var problems = [];

    function pushWp(e, role) {
      var key = e.schema + '|' + e.story.slice(0, 120).toLowerCase();
      if (seen[key]) return false;
      seen[key] = true;
      var line = formatWpLine(e);
      var item = {
        schema: e.schema,
        story: e.story,
        a: e.a,
        b: e.b,
        unknown: e.unknown,
        equation: e.equation,
        answer: e.answer,
        line: line
      };
      if (role) item.pairRole = role;
      problems.push(item);
      return true;
    }

    for (var tries = 0; problems.length < count && tries < 1000; tries++) {
      var names = pickTwoNames(rng);
      var n1 = names[0], n2 = names[1];
      var th = WP_ITEMS[Math.floor(rng() * WP_ITEMS.length)];
      var cont = WP_CONTAINERS[Math.floor(rng() * WP_CONTAINERS.length)];

      if (schemaOpt === 'combine') {
        var pa = 5 + Math.floor(rng() * 14);
        var pb = 4 + Math.floor(rng() * 13);
        var tot = pa + pb;
        if (problems.length % 2 === 0) {
          pushWp({
            schema: 'total',
            story: n1 + ' packed ' + pa + ' ' + th.a + ' ' + th.item + ' and ' + pb + ' ' + th.b + ' ' + th.item + ' in a ' + th.place + '. How many ' + th.item + ' are there in all?',
            a: pa + ' ' + th.a,
            b: pb + ' ' + th.b,
            unknown: 'Total ' + th.item,
            equation: pa + ' + ' + pb + ' = ' + tot,
            answer: tot + ' ' + th.item
          });
        } else {
          pushWp({
            schema: 'total',
            story: 'A ' + th.place + ' holds ' + tot + ' ' + th.item + ' in all. ' + pa + ' are ' + th.a + ' and the rest are ' + th.b + '. How many ' + th.b + ' ' + th.item + ' are there?',
            a: pa + ' ' + th.a,
            b: '? ' + th.b,
            unknown: 'Total: ' + tot,
            equation: tot + ' − ' + pa + ' = ' + pb,
            answer: pb + ' ' + th.b + ' ' + th.item
          });
        }
      } else if (schemaOpt === 'compare') {
        var small = 6 + Math.floor(rng() * 15);
        var diff = 3 + Math.floor(rng() * 11);
        var big = small + diff;
        if (problems.length % 2 === 0) {
          pushWp({
            schema: 'compare',
            story: n1 + ' collected ' + big + ' ' + th.item + ' and ' + n2 + ' collected ' + small + ' ' + th.item + '. How many more ' + th.item + ' did ' + n1 + ' collect than ' + n2 + '?',
            a: n1 + ': ' + big,
            b: n2 + ': ' + small,
            unknown: 'Difference',
            equation: big + ' − ' + small + ' = ' + diff,
            answer: diff + ' more ' + th.item
          });
        } else {
          pushWp({
            schema: 'compare',
            story: n1 + ' has ' + big + ' ' + th.item + '. ' + n2 + ' has ' + diff + ' fewer ' + th.item + ' than ' + n1 + '. How many ' + th.item + ' does ' + n2 + ' have?',
            a: n1 + ': ' + big,
            b: diff + ' fewer',
            unknown: n2 + ' total',
            equation: big + ' − ' + diff + ' = ' + small,
            answer: small + ' ' + th.item
          });
        }
      } else if (schemaOpt === 'change') {
        var start = 14 + Math.floor(rng() * 25);
        var delta = 5 + Math.floor(rng() * 11);
        if (problems.length % 2 === 0) {
          pushWp({
            schema: 'change',
            story: 'There were ' + start + ' ' + th.item + ' in the ' + th.place + '. Then ' + n1 + ' added ' + delta + ' more. How many ' + th.item + ' are there now?',
            a: 'Start: ' + start,
            b: '+ ' + delta + ' added',
            unknown: 'New total',
            equation: start + ' + ' + delta + ' = ' + (start + delta),
            answer: (start + delta) + ' ' + th.item
          });
        } else {
          pushWp({
            schema: 'change',
            story: 'A ' + th.place + ' held ' + start + ' ' + th.item + '. Students used ' + delta + ' of them. How many ' + th.item + ' are left?',
            a: 'Start: ' + start,
            b: '− ' + delta + ' used',
            unknown: 'Left now',
            equation: start + ' − ' + delta + ' = ' + (start - delta),
            answer: (start - delta) + ' ' + th.item
          });
        }
      } else if (schemaOpt === 'equal-groups') {
        // Keep group count in 2..8 so the SVG tape diagram displays exact boxes.
        var g = 2 + Math.floor(rng() * 7);
        var each = 3 + Math.floor(rng() * 10);
        pushWp({
          schema: 'groups',
          story: n1 + ' set out ' + g + ' ' + cont + ' with ' + each + ' ' + th.item + ' in each. How many ' + th.item + ' are there altogether?',
          a: String(g),
          b: each + ' ' + th.item,
          unknown: 'Total ' + th.item,
          equation: g + ' × ' + each + ' = ' + (g * each),
          answer: (g * each) + ' ' + th.item
        });
      } else {
        // contrast-keyword-traps: juxtapose identical cue words requiring opposite operations
        if (problems.length + 2 > count) break;
        var kind = (problems.length / 2) % 4;
        if (kind === 0) {
          // "more" trap: add vs subtract
          var mSmall = 9 + Math.floor(rng() * 10);
          var mDiff = 4 + Math.floor(rng() * 7);
          var mBig = mSmall + mDiff;
          var eA = {
            schema: 'compare',
            story: n1 + ' has ' + mSmall + ' ' + th.item + '. ' + n2 + ' has ' + mDiff + ' more ' + th.item + ' than ' + n1 + '. How many ' + th.item + ' does ' + n2 + ' have?',
            a: n2 + ': ?',
            b: n1 + ': ' + mSmall,
            unknown: mDiff + ' more',
            equation: mSmall + ' + ' + mDiff + ' = ' + mBig,
            answer: mBig + ' ' + th.item
          };
          var eB = {
            schema: 'compare',
            story: n1 + ' has ' + mBig + ' ' + th.item + '. ' + n2 + ' has ' + mSmall + ' ' + th.item + '. How many more ' + th.item + ' does ' + n1 + ' have than ' + n2 + '?',
            a: n1 + ': ' + mBig,
            b: n2 + ': ' + mSmall,
            unknown: 'Difference',
            equation: mBig + ' − ' + mSmall + ' = ' + mDiff,
            answer: mDiff + ' more ' + th.item
          };
          if (!seen[eA.schema + '|' + eA.story.slice(0, 120).toLowerCase()]) {
            pushWp(eA, 'keyword-more-add');
            pushWp(eB, 'keyword-more-sub');
          }
        } else if (kind === 1) {
          // "fewer" trap: subtract vs add
          var fSmall = 8 + Math.floor(rng() * 10);
          var fDiff = 3 + Math.floor(rng() * 6);
          var fBig = fSmall + fDiff;
          var fA = {
            schema: 'compare',
            story: n1 + ' saved ' + fBig + ' ' + th.item + '. ' + n2 + ' saved ' + fDiff + ' fewer ' + th.item + ' than ' + n1 + '. How many ' + th.item + ' did ' + n2 + ' save?',
            a: n1 + ': ' + fBig,
            b: fDiff + ' fewer',
            unknown: n2 + ' total',
            equation: fBig + ' − ' + fDiff + ' = ' + fSmall,
            answer: fSmall + ' ' + th.item
          };
          var fB = {
            schema: 'compare',
            story: n1 + ' saved ' + fSmall + ' ' + th.item + '. That is ' + fDiff + ' fewer ' + th.item + ' than ' + n2 + ' saved. How many ' + th.item + ' did ' + n2 + ' save?',
            a: n2 + ': ?',
            b: n1 + ': ' + fSmall,
            unknown: fDiff + ' fewer than ' + n2,
            equation: fSmall + ' + ' + fDiff + ' = ' + fBig,
            answer: fBig + ' ' + th.item
          };
          if (!seen[fA.schema + '|' + fA.story.slice(0, 120).toLowerCase()]) {
            pushWp(fA, 'keyword-fewer-sub');
            pushWp(fB, 'keyword-fewer-add');
          }
        } else if (kind === 2) {
          // "left" trap: subtract vs add (start-unknown)
          var lRem = 11 + Math.floor(rng() * 12);
          var lUsed = 4 + Math.floor(rng() * 8);
          var lStart = lRem + lUsed;
          var lA = {
            schema: 'change',
            story: 'A ' + th.place + ' started with ' + lStart + ' ' + th.item + '. Students took ' + lUsed + '. How many ' + th.item + ' are left?',
            a: 'Start: ' + lStart,
            b: '− ' + lUsed + ' taken',
            unknown: 'Left now',
            equation: lStart + ' − ' + lUsed + ' = ' + lRem,
            answer: lRem + ' ' + th.item
          };
          var lB = {
            schema: 'change',
            story: 'After students took ' + lUsed + ' ' + th.item + ', there were ' + lRem + ' left in the ' + th.place + '. How many were there at the start?',
            a: 'Start: ?',
            b: '− ' + lUsed + ' taken',
            unknown: 'End: ' + lRem,
            equation: lRem + ' + ' + lUsed + ' = ' + lStart,
            answer: lStart + ' ' + th.item
          };
          if (!seen[lA.schema + '|' + lA.story.slice(0, 120).toLowerCase()]) {
            pushWp(lA, 'keyword-left-sub');
            pushWp(lB, 'keyword-left-add');
          }
        } else {
          // "altogether" trap: add vs equal groups (multiply)
          var gg = 3 + Math.floor(rng() * 5); // 3..7
          var ee = 4 + Math.floor(rng() * 6); // 4..9
          var gA = {
            schema: 'total',
            story: 'A ' + th.place + ' holds ' + gg + ' ' + th.a + ' ' + th.item + ' and ' + ee + ' ' + th.b + ' ' + th.item + '. How many ' + th.item + ' are there altogether?',
            a: gg + ' ' + th.a,
            b: ee + ' ' + th.b,
            unknown: 'Total ' + th.item,
            equation: gg + ' + ' + ee + ' = ' + (gg + ee),
            answer: (gg + ee) + ' ' + th.item
          };
          var gB = {
            schema: 'groups',
            story: n1 + ' filled ' + gg + ' ' + cont + ' with ' + ee + ' ' + th.item + ' in each. How many ' + th.item + ' are there altogether?',
            a: String(gg),
            b: ee + ' ' + th.item,
            unknown: 'Total ' + th.item,
            equation: gg + ' × ' + ee + ' = ' + (gg * ee),
            answer: (gg * ee) + ' ' + th.item
          };
          if (!seen[gA.schema + '|' + gA.story.slice(0, 120).toLowerCase()]) {
            pushWp(gA, 'keyword-altogether-add');
            pushWp(gB, 'keyword-altogether-mul');
          }
        }
      }
    }

    var lines = problems.map(function (p) { return p.line; });
    return {
      lines: lines,
      problems: problems,
      seed: seed,
      summary: problems.length + ' word problems · ' + schemaOpt + ' · seed ' + seed
    };
  }

  // ---------------------------------------------------------------------------
  // 11. Math Facts & Operation-Contrast Generator
  // ---------------------------------------------------------------------------
  function buildMathFactSet(opts) {
    var o = opts || {};
    var seed = hashSeed(o.seed);
    var rng = mulberry32(seed);
    var valid = ['make-10', 'doubles-near-doubles', 'add-sub-fact-families', 'mul-squares-skip', 'mul-div-families', 'contrast-operations'];
    var family = valid.indexOf(o.family) >= 0 ? o.family : 'contrast-operations';
    var count = clampInt(o.count, 4, 12, 8);
    var hasTarget = o.targetNumber != null && String(o.targetNumber).trim() !== '';
    var target = hasTarget ? clampInt(o.targetNumber, 2, 12, 6) : null;
    var seen = Object.create(null);
    var facts = [];

    function pushFact(a, op, b) {
      if (!Number.isFinite(a) || !Number.isFinite(b) || a < 0 || b < 0 || a > 999 || b > 999) return false;
      if (op === '-' && a < b) return false;
      if (op === '/' && (b === 0 || a % b !== 0)) return false;
      var expr = a + ' ' + op + ' ' + b;
      if (seen[expr]) return false;
      seen[expr] = true;
      facts.push(expr);
      return true;
    }

    if (family === 'make-10') {
      var make10Pool = [];
      for (var k = 1; k <= 9; k++) {
        make10Pool.push([k, '+', 10 - k]);
        make10Pool.push([10, '-', k]);
      }
      var bridgePool = [
        [8, '+', 5], [9, '+', 6], [7, '+', 5], [8, '+', 4], [9, '+', 4], [7, '+', 6],
        [13, '-', 5], [14, '-', 6], [15, '-', 7], [12, '-', 4], [11, '-', 3], [16, '-', 8]
      ];
      var mList = shuffle(make10Pool, rng).slice(0, Math.ceil(count / 2)).concat(shuffle(bridgePool, rng));
      for (var mi = 0; mi < mList.length && facts.length < count; mi++) {
        pushFact(mList[mi][0], mList[mi][1], mList[mi][2]);
      }
      shuffle(make10Pool, rng).forEach(function (r) {
        if (facts.length < count) pushFact(r[0], r[1], r[2]);
      });
    } else if (family === 'doubles-near-doubles') {
      var bases = shuffle([2, 3, 4, 5, 6, 7, 8, 9, 10], rng);
      for (var di = 0; di < bases.length && facts.length < count; di++) {
        var db = bases[di];
        pushFact(db, '+', db);
        if (facts.length < count) {
          pushFact(db, '+', db + 1);
        }
      }
      shuffle([3, 4, 5, 6, 7, 8, 9], rng).forEach(function (n) {
        if (facts.length < count) pushFact(n + 1, '+', n);
      });
    } else if (family === 'add-sub-fact-families') {
      var pairs = [];
      for (var pa = 2; pa <= 9; pa++) {
        for (var pb = pa + 1; pb <= 9; pb++) {
          if (!target || pa === target || pb === target) pairs.push([pa, pb]);
        }
      }
      if (!pairs.length) pairs = [[3, 8], [4, 7], [5, 8], [6, 7]];
      shuffle(pairs, rng).forEach(function (pr) {
        if (facts.length >= count) return;
        var a = pr[0], b = pr[1], s = a + b;
        [[a, '+', b], [b, '+', a], [s, '-', a], [s, '-', b]].forEach(function (f) {
          if (facts.length < count) pushFact(f[0], f[1], f[2]);
        });
      });
    } else if (family === 'mul-squares-skip') {
      var sq = target ? [[target, 'x', target]] : [];
      var otherSq = shuffle([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], rng)
        .filter(function (n) { return n !== target; })
        .map(function (n) { return [n, 'x', n]; });
      var skipN = target || [2, 3, 4, 5, 10][Math.floor(rng() * 5)];
      var skips = shuffle([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], rng)
        .filter(function (n) { return n !== skipN; })
        .map(function (n) { return [skipN, 'x', n]; });
      var combined = sq.concat(otherSq.slice(0, 4), skips, otherSq.slice(4));
      combined.forEach(function (f) {
        if (facts.length < count) pushFact(f[0], f[1], f[2]);
      });
    } else if (family === 'mul-div-families') {
      var mpairs = [];
      var firstList = target ? [target] : [3, 4, 5, 6, 7, 8, 9];
      firstList.forEach(function (a) {
        for (var b = 2; b <= 10; b++) {
          if (a !== b) mpairs.push([a, b]);
        }
      });
      shuffle(mpairs, rng).forEach(function (pr) {
        if (facts.length >= count) return;
        var a = pr[0], b = pr[1], p = a * b;
        [[a, 'x', b], [b, 'x', a], [p, '/', a], [p, '/', b]].forEach(function (f) {
          if (facts.length < count) pushFact(f[0], f[1], f[2]);
        });
      });
    } else {
      // contrast-operations: minimal-difference operator swaps on identical operands
      var swapPool = [];
      var cands = target
        ? [[target, 2], [target, 3], [target, 4], [target, 5], [target + 4, 2], [target * 2, 2], [target + 3, 3], [target * 3, 3]]
        : [[6, 4], [9, 5], [8, 2], [7, 3], [12, 3], [8, 4], [10, 2], [9, 3], [6, 3], [7, 5], [12, 4], [8, 6]];
      cands.forEach(function (pr) {
        var a = pr[0], b = pr[1];
        if (a < b) { var tmp = a; a = b; b = tmp; }
        swapPool.push([[a, '+', b], [a, 'x', b]]);
        swapPool.push([[a, '+', b], [a, '-', b]]);
        if (b > 1 && a % b === 0) swapPool.push([[a, '-', b], [a, '/', b]]);
      });
      var shufSwaps = shuffle(swapPool, rng);
      for (var si = 0; si < shufSwaps.length && facts.length + 2 <= count; si++) {
        var f1 = shufSwaps[si][0], f2 = shufSwaps[si][1];
        var e1 = f1[0] + ' ' + f1[1] + ' ' + f1[2];
        var e2 = f2[0] + ' ' + f2[1] + ' ' + f2[2];
        if (!seen[e1] && !seen[e2]) {
          pushFact(f1[0], f1[1], f1[2]);
          pushFact(f2[0], f2[1], f2[2]);
        }
      }
      shufSwaps.forEach(function (pr) {
        if (facts.length < count) pushFact(pr[0][0], pr[0][1], pr[0][2]);
        if (facts.length < count) pushFact(pr[1][0], pr[1][1], pr[1][2]);
      });
    }

    return {
      lines: facts.join(', '),
      facts: facts,
      seed: seed,
      summary: facts.length + ' facts · ' + family + (target ? (' (focus ' + target + ')') : '') + ' · seed ' + seed
    };
  }

  // ---------------------------------------------------------------------------
  // 12. Sentence Building & Conjunction-Contrast Generator
  // ---------------------------------------------------------------------------
  var SENTENCE_BBS_BANKS = [
    {
      topic: 'science',
      base: 'Frogs live near ponds',
      because: 'they need water to keep their skin moist and lay eggs.',
      but: 'they must watch closely for hungry birds and snakes.',
      so: 'protecting clean wetlands helps frog populations stay healthy.'
    },
    {
      topic: 'science',
      base: 'Desert plants store water',
      because: 'rain falls only a few times each year in dry regions.',
      but: 'they still face hot winds and hungry desert animals.',
      so: 'many cacti grow thick stems and sharp spines for protection.'
    },
    {
      topic: 'science',
      base: 'Trees drop their leaves in autumn',
      because: 'shorter days make it harder to gather sunlight for food.',
      but: 'evergreen pines keep their waxy needles all winter long.',
      so: 'dormant maples and oaks save water until spring returns.'
    },
    {
      topic: 'school',
      base: 'Our class tested two paper bridges',
      because: 'we wanted to learn which fold held the most coins.',
      but: 'the flat bridge bent quickly under the very first stack.',
      so: 'we added triangle folds to make the span much stronger.'
    },
    {
      topic: 'school',
      base: 'Students reviewed their notes together',
      because: 'explaining an idea aloud helps everyone remember the steps.',
      but: 'two partners disagreed about the answer to problem four.',
      so: 'they drew a bar model to prove which solution was right.'
    },
    {
      topic: 'school',
      base: 'The robotics team adjusted the wheels',
      because: 'the robot drifted left during the hallway practice run.',
      but: 'its battery pack still felt heavy near the front bumper.',
      so: 'the builders moved the battery closer to the center axle.'
    },
    {
      topic: 'community',
      base: 'The neighborhood built a rain garden',
      because: 'stormwater used to flood the corner crosswalk after heavy rain.',
      but: 'the young shrubs needed weekly watering during dry August days.',
      so: 'families took turns checking the soil after school.'
    },
    {
      topic: 'community',
      base: 'Volunteers opened a bike repair stand',
      because: 'many students ride bicycles to school and the library.',
      but: 'some riders arrived without helmets or working front lights.',
      so: 'local shops donated spare reflectors for Saturday workshops.'
    },
    {
      topic: 'community',
      base: 'The town added solar lights along the trail',
      because: 'evening walkers needed a brighter, safer path home.',
      but: 'cloudy winter weeks reduced the sunlight reaching each panel.',
      so: 'engineers installed efficient bulbs that last all night.'
    }
  ];

  var SENTENCE_EXPAND_BANK = [
    { topic: 'science', stem: 'The bear slept.', cues: 'When? (in winter), Where? (inside a dark cave), Why? (to save energy)', model: 'In winter, the bear slept inside a dark cave to save energy.' },
    { topic: 'science', stem: 'The seeds sprouted.', cues: 'When? (after five days), Where? (on the sunny windowsill), How? (quickly)', model: 'After five days, the seeds sprouted quickly on the sunny windowsill.' },
    { topic: 'science', stem: 'The ice melted.', cues: 'When? (by noon), Where? (along the brick sidewalk), Why? (the warm sun heated it)', model: 'By noon, the ice melted along the brick sidewalk because the warm sun heated it.' },
    { topic: 'school', stem: 'The students cheered.', cues: 'When? (after the final bell), Where? (in the gym), Why? (their robot worked)', model: 'After the final bell, the students cheered in the gym because their robot worked.' },
    { topic: 'school', stem: 'Maya sketched a map.', cues: 'When? (before lunch), Where? (at the back table), Why? (to label the rivers)', model: 'Before lunch, Maya sketched a map at the back table to label the rivers.' },
    { topic: 'school', stem: 'The choir practiced.', cues: 'When? (on Tuesday morning), Where? (in the music room), How? (steadily)', model: 'On Tuesday morning, the choir practiced steadily in the music room.' },
    { topic: 'community', stem: 'Neighbors planted trees.', cues: 'When? (last Saturday), Where? (beside the playground), Why? (to add cool shade)', model: 'Last Saturday, neighbors planted trees beside the playground to add cool shade.' },
    { topic: 'community', stem: 'The ferry docked.', cues: 'When? (at dusk), Where? (near the wooden pier), How? (gently)', model: 'At dusk, the ferry docked gently near the wooden pier.' },
    { topic: 'community', stem: 'Volunteers sorted coats.', cues: 'When? (before winter), Where? (inside the town hall), Why? (to share with families)', model: 'Before winter, volunteers sorted coats inside the town hall to share with families.' }
  ];

  var SENTENCE_COMBINE_BANK = [
    { topic: 'science', stem: 'Honeybees collect nectar. Honeybees make honey. They store it in the hive.', cues: 'Combine smoothly, Use "to" and "and"', model: 'Honeybees collect nectar to make honey and store it safely inside the hive.' },
    { topic: 'science', stem: 'The river rose quickly. Heavy rain fell all night.', cues: 'Use "because" or "after"', model: 'The river rose quickly because heavy rain fell all night.' },
    { topic: 'science', stem: 'Glaciers look frozen solid. Glaciers slowly move downhill.', cues: 'Use "Although"', model: 'Although glaciers look frozen solid, they slowly move downhill under gravity.' },
    { topic: 'school', stem: 'Leo checked his graph. He spotted a missing label. He fixed it right away.', cues: 'Use "When" and "and"', model: 'When Leo checked his graph, he spotted a missing label and fixed it right away.' },
    { topic: 'school', stem: 'The library closed early. Our study group met on the patio.', cues: 'Use "Because" or "So"', model: 'Because the library closed early, our study group met on the patio.' },
    { topic: 'school', stem: 'Tessa practiced her lines daily. She spoke clearly during the play.', cues: 'Use "so" or "After"', model: 'Tessa practiced her lines daily, so she spoke clearly during the play.' },
    { topic: 'community', stem: 'Bakers donated warm loaves. Volunteers packed food boxes. Families received dinner.', cues: 'Combine smoothly, Use "while" or "and"', model: 'Bakers donated warm loaves while volunteers packed food boxes for families.' },
    { topic: 'community', stem: 'The trail looked muddy. Hikers stayed on the wooden boardwalk.', cues: 'Use "since" or "because"', model: 'Hikers stayed on the wooden boardwalk since the trail looked muddy.' },
    { topic: 'community', stem: 'The garden fence was low. Deer visited the tomatoes. Neighbors built a taller frame.', cues: 'Use "Because" and "so"', model: 'Because the garden fence was low, deer visited the tomatoes, so neighbors built a taller frame.' }
  ];

  function buildSentenceSet(opts) {
    var o = opts || {};
    var seed = hashSeed(o.seed);
    var rng = mulberry32(seed);
    var validModes = ['bbs', 'expand', 'combine', 'contrast-conjunctions'];
    var mode = validModes.indexOf(o.mode) >= 0 ? o.mode : 'contrast-conjunctions';
    var validTopics = ['science', 'school', 'community', 'all'];
    var topic = validTopics.indexOf(o.topic) >= 0 ? o.topic : 'all';
    var count = clampInt(o.count, 3, 9, 6);
    var entries = [];

    function filterByTopic(list) {
      if (topic === 'all') return list.slice();
      var matches = list.filter(function (it) { return it.topic === topic; });
      return matches.length ? matches : list.slice();
    }

    function pushBbsTriplet(item) {
      var triplet = [
        { mode: 'bbs', stem: item.base + ' because ___', cues: 'because (reason / cause)', model: item.base + ' because ' + item.because },
        { mode: 'bbs', stem: item.base + ', but ___', cues: 'but (change of direction)', model: item.base + ', but ' + item.but },
        { mode: 'bbs', stem: item.base + ', so ___', cues: 'so (result / effect)', model: item.base + ', so ' + item.so }
      ];
      triplet.forEach(function (t) {
        if (entries.length < count) entries.push(t);
      });
    }

    if (mode === 'contrast-conjunctions') {
      var bbsPool = shuffle(filterByTopic(SENTENCE_BBS_BANKS), rng);
      var bbsExtra = shuffle(SENTENCE_BBS_BANKS.filter(function (it) { return topic !== 'all' && it.topic !== topic; }), rng);
      bbsPool.concat(bbsExtra).forEach(function (it) {
        if (entries.length < count) pushBbsTriplet(it);
      });
    } else if (mode === 'bbs') {
      var bPool = shuffle(filterByTopic(SENTENCE_BBS_BANKS), rng)
        .concat(shuffle(SENTENCE_BBS_BANKS.filter(function (it) { return topic !== 'all' && it.topic !== topic; }), rng));
      bPool.forEach(function (it) {
        if (entries.length < count) pushBbsTriplet(it);
      });
    } else if (mode === 'expand') {
      var ePool = shuffle(filterByTopic(SENTENCE_EXPAND_BANK), rng)
        .concat(shuffle(SENTENCE_EXPAND_BANK.filter(function (it) { return topic !== 'all' && it.topic !== topic; }), rng));
      ePool.forEach(function (it) {
        if (entries.length < count) entries.push({ mode: 'expand', stem: it.stem, cues: it.cues, model: it.model });
      });
    } else {
      var cPool = shuffle(filterByTopic(SENTENCE_COMBINE_BANK), rng)
        .concat(shuffle(SENTENCE_COMBINE_BANK.filter(function (it) { return topic !== 'all' && it.topic !== topic; }), rng));
      cPool.forEach(function (it) {
        if (entries.length < count) entries.push({ mode: 'combine', stem: it.stem, cues: it.cues, model: it.model });
      });
    }

    var lines = entries.map(function (e) {
      return [e.mode, e.stem, e.cues, e.model].join(' | ');
    }).join('\n');

    return {
      lines: lines,
      entries: entries,
      seed: seed,
      summary: entries.length + ' sentence stems · ' + mode + (topic !== 'all' ? (' · ' + topic) : '') + ' · seed ' + seed
    };
  }

  // ---------------------------------------------------------------------------
  // 13. Academic Vocabulary & Contrast-Pair Generator
  // ---------------------------------------------------------------------------
  function ve(word, def, example) {
    return { word: word, def: def, example: example };
  }

  var VOCAB_BANKS = {
    science: [
      ve('habitat', 'the natural home where a plant or animal lives', 'A pond is a habitat for frogs and water lilies.'),
      ve('adapt', 'to change in a way that helps you live in a new place', 'Desert plants adapt by storing water inside their stems.'),
      ve('evaporate', 'to change from a liquid into an invisible gas', 'Puddles evaporate faster on a warm, breezy afternoon.'),
      ve('condense', 'to change from a gas back into tiny liquid drops', 'Water vapor can condense into cool droplets on a glass.'),
      ve('erosion', 'the slow wearing away of soil or rock by wind or water', 'Tree roots slow erosion along steep riverbanks.'),
      ve('circuit', 'a complete loop that lets electric current flow', 'Closing the switch completed the bulb circuit.'),
      ve('observe', 'to watch and notice details carefully', 'We observe how the seeds sprout each morning.'),
      ve('survive', 'to stay alive even when conditions are hard', 'Thick fur helps arctic foxes survive freezing winters.')
    ],
    reading: [
      ve('predict', 'to use clues to say what might happen next', 'Use the chapter title to predict what happens next.'),
      ve('infer', 'to figure out an unstated idea using clues and what you know', 'Readers infer the character felt nervous from her tapping foot.'),
      ve('evidence', 'facts or lines from a text that prove an idea', 'Point to evidence in the paragraph that supports your answer.'),
      ve('summarize', 'to tell the most important ideas briefly in your own words', 'Summarize the chapter in three clear sentences.'),
      ve('conflict', 'the main problem a character works to solve', 'The story conflict starts when the map blows off the dock.'),
      ve('theme', 'the central message or lesson an author shares', 'One theme of the fable is keeping promises to friends.'),
      ve('narrator', 'the voice telling the events of a story', 'The first-person narrator explains how the trip began.'),
      ve('perspective', 'the way a character or author views an event', 'Each sister described the storm from a different perspective.')
    ],
    'social-studies': [
      ve('citizen', 'a member of a community or country with rights and duties', 'Every citizen helps keep shared parks clean and safe.'),
      ve('community', 'a group of people who live, work, or learn together', 'Our community planted shade trees near the library.'),
      ve('region', 'a large area of land that shares key features', 'The coastal region gets cool fog during summer.'),
      ve('resource', 'something useful found in nature or made to meet needs', 'Clean drinking water is a vital natural resource.'),
      ve('trade', 'to exchange goods or services with other people', 'River towns used barges to trade grain for timber.'),
      ve('culture', 'the shared customs, stories, foods, and arts of a group', 'The festival celebrated music from our local culture.'),
      ve('economy', 'how a place makes, shares, and uses goods and money', 'Farms and shops both support the town economy.'),
      ve('boundary', 'a line that marks the edge of an area or place', 'The stone wall forms the boundary beside the trail.')
    ],
    'math-academic': [
      ve('product', 'the answer you get when you multiply two numbers', 'The product of 6 and 7 is 42.'),
      ve('quotient', 'the answer you get when you divide one number by another', 'When 24 is divided by 6, the quotient is 4.'),
      ve('equivalent', 'having the exact same value even when written differently', 'Two fourths and one half are equivalent fractions.'),
      ve('estimate', 'to find a close, reasonable answer using friendly numbers', 'Estimate 49 plus 31 by rounding to 50 plus 30.'),
      ve('perimeter', 'the total distance around the outside of a flat shape', 'Add all four sides to find the rectangle perimeter.'),
      ve('area', 'the space covered inside the boundary of a flat shape', 'Count the unit squares to measure the rug area.'),
      ve('factor', 'a number multiplied by another number to make a product', 'Four is a factor of 20 because 4 times 5 equals 20.'),
      ve('justify', 'to give clear reasons or proof for your math answer', 'Justify your fraction comparison with a number line.')
    ]
  };

  var VOCAB_CONTRAST_PAIRS = [
    [ve('compare', 'to look at how two things are alike and different', 'Compare how the two plants use sunlight to grow.'),
     ve('contrast', 'to point out clear differences between two things', 'Contrast the desert climate with the rainforest climate.')],
    [ve('abundant', 'more than enough; available in a large amount', 'After spring rains, fresh grass is abundant in the meadow.'),
     ve('scarce', 'hard to find; available only in a small amount', 'Liquid water is scarce near the icy poles in winter.')],
    [ve('cause', 'the reason why an event happens', 'Heavy rainfall was the cause of the rising creek.'),
     ve('effect', 'the result produced by an earlier event', 'Muddy trails were one effect of the weekend storm.')],
    [ve('expand', 'to grow larger or spread out wider', 'Warm air makes the metal bridge joints slightly expand.'),
     ve('contract', 'to shrink smaller or pull closer together', 'Cold air causes a balloon outside to slowly contract.')],
    [ve('predict', 'to use clues to say what might happen next', 'Predict which object will sink before starting the lab.'),
     ve('observe', 'to watch and record what actually happens', 'Observe the beaker closely and write down any bubbles.')],
    [ve('increase', 'to become greater in amount, size, or number', 'Daily practice helps reading speed steadily increase.'),
     ve('decrease', 'to become smaller or fewer in amount', 'Shadows decrease in length as the sun climbs higher.')],
    [ve('import', 'to bring goods into a place from somewhere else', 'Northern stores import fresh oranges during winter.'),
     ve('export', 'to send goods out to sell in another place', 'Coastal farms export crates of apples across the region.')],
    [ve('perimeter', 'the distance around the outside edge of a shape', 'Measure the perimeter to know how much fence is needed.'),
     ve('area', 'the flat space covered inside a shape', 'Measure the area to know how much tile covers the floor.')]
  ];

  function buildVocabSet(opts) {
    var o = opts || {};
    var seed = hashSeed(o.seed);
    var rng = mulberry32(seed);
    var valid = ['science', 'reading', 'social-studies', 'math-academic', 'contrast-pairs', 'all'];
    var domain = valid.indexOf(o.domain) >= 0 ? o.domain : 'contrast-pairs';
    var count = clampInt(o.count, 4, 10, 5);
    var seen = Object.create(null);
    var entries = [];

    function pushVocab(item) {
      var k = item.word.toLowerCase();
      if (seen[k]) return false;
      seen[k] = true;
      entries.push({ word: item.word, def: item.def, example: item.example });
      return true;
    }

    if (domain === 'contrast-pairs') {
      var cpShuf = shuffle(VOCAB_CONTRAST_PAIRS, rng);
      for (var i = 0; i < cpShuf.length && entries.length + 2 <= count; i++) {
        pushVocab(cpShuf[i][0]);
        pushVocab(cpShuf[i][1]);
      }
      if (entries.length < count) {
        cpShuf.forEach(function (pr) {
          if (entries.length < count) pushVocab(pr[0]);
          if (entries.length < count) pushVocab(pr[1]);
        });
      }
    } else if (domain === 'all') {
      var keys = ['science', 'reading', 'social-studies', 'math-academic'];
      var pools = keys.map(function (k) { return shuffle(VOCAB_BANKS[k], rng); });
      for (var t = 0; entries.length < count && t < 20; t++) {
        var bucket = pools[t % pools.length];
        for (var bi = 0; bi < bucket.length; bi++) {
          if (pushVocab(bucket[bi])) break;
        }
      }
    } else {
      shuffle(VOCAB_BANKS[domain], rng).forEach(function (it) {
        if (entries.length < count) pushVocab(it);
      });
    }

    var lines = entries.map(function (e) {
      return [e.word, e.def, e.example].join(' | ');
    }).join('\n');

    return {
      lines: lines,
      entries: entries,
      seed: seed,
      summary: entries.length + ' vocab words · ' + domain + ' · seed ' + seed
    };
  }

  // ---------------------------------------------------------------------------
  // 14. Fluency & Echo-Reading Passage Generator (55-145 words per passage)
  // ---------------------------------------------------------------------------
  var FLUENCY_PASSAGES = [
    // g12
    {
      band: 'g12', focus: 'dialogue-phrasing',
      title: 'The Missing Paintbrush',
      previewLines: 'bench | a long seat for sitting\njar | a round glass container\nwhisper | to speak very softly',
      passage: '"Where is my flat brush?" asked Mia. She looked under the blue bench and beside the paint jar. Leo peeked behind the drying rack and gave a soft whisper. "Look right there, Mia! It rolled under your sketchbook." Mia laughed and lifted the cover. "Oh, good catch!" she said warmly. "Now we can finish painting our bright green garden before lunch." Together they rinsed the brushes and wiped the table clean.'
    },
    {
      band: 'g12', focus: 'dialogue-phrasing',
      title: 'Kite Day at the Park',
      previewLines: 'breeze | a gentle moving wind\ntail | a long ribbon hanging from a kite\nsteady | calm and even',
      passage: '"Hold the spool steady," called Sam. A cool breeze tugged at the yellow kite along the grassy hill. "Should I run faster now?" asked Nora. Sam nodded and pointed up at the bright clouds. "Yes! Keep going until the long tail lifts off the path." Nora jogged across the field and looked back. "Look, Sam! It is flying!" Both friends cheered as their kite sailed high above the oak trees.'
    },
    {
      band: 'g12', focus: 'informational-smooth',
      title: 'Frogs in the Garden Pond',
      previewLines: 'marsh | soft wet land beside water\nripple | a tiny ring wave on water\nglide | to move smoothly',
      passage: 'A small pond near a green marsh is a busy home for frogs. During warm mornings, frogs rest on flat stones and soak up the sun. Their smooth skin stays damp near the cool water. When a beetle flies past, a frog flicks out its quick tongue. Soon a soft splash sends tiny ripples across the pond. Ducks watch quietly while tadpoles glide safely beneath shady lily pads.'
    },
    {
      band: 'g12', focus: 'informational-smooth',
      title: 'How Seeds Travel',
      previewLines: 'sprout | to start growing from a seed\nhusk | the dry outer cover of a seed\nsoil | dirt where plants grow',
      passage: 'Plants cannot walk, yet their seeds travel to new spots every season. Light maple seeds spin like tiny wings when autumn wind blows them away. Round acorns drop off tall oak branches and roll down grassy slopes. Other seeds ride on animal fur inside a sticky husk. When a seed lands in soft, damp soil, sunlight helps it wake up. Soon a pale green sprout pushes upward toward the sky.'
    },
    {
      band: 'g12', focus: 'punctuation-contrast',
      title: 'Wait for the Chime!',
      previewLines: 'chime | a soft ringing sound\nturn | a chance to go next\nshelf | a flat board that holds books',
      passage: 'Stop and listen! Did you hear the classroom chime? It is time to clean up the craft shelf. First, cap every marker. Next, stack your folders neatly. Can we leave scraps on the rug? No! Sweep them into the bin. Now pause and smile at your partner. Ready to line up? Walk quietly down the hall, wait your turn at the fountain, and greet the librarian warmly.'
    },
    {
      band: 'g12', focus: 'punctuation-contrast',
      title: 'The Rainy Recess Surprise',
      previewLines: 'puddle | a small pool of rainwater\nboard | a flat game surface\ncheery | bright and happy',
      passage: 'Plink, plink, plink! Rain tapped across the wide windowpanes. Would recess be canceled? No! Ms. Diaz rolled out a cart of puzzles and board games. "Who wants to build a wooden bridge?" she asked. Hands popped up everywhere! One group sorted colorful tiles, another team played cards, and two friends sketched a cheery frog jumping over a puddle. Even indoors, recess felt fast and fun!'
    },
    // g34
    {
      band: 'g34', focus: 'dialogue-phrasing',
      title: 'Testing the Paper Bridge',
      previewLines: 'span | the open space a bridge crosses\ncrease | a sharp folded line in paper\npredict | to use clues to guess what happens next',
      passage: '"How many coins do you predict our flat strip will hold?" asked Priya. She laid one sheet of card stock between two wooden blocks. Omar counted carefully. "Maybe five pennies before it bends?" Sure enough, the span dipped on coin number six! "Wait," said Priya, folding the paper into tight zigzags. "Watch what happens when we add a strong crease." This time they stacked twenty coins without sagging. "Folded shapes really share the weight!" Omar grinned, jotting the data in his notebook.'
    },
    {
      band: 'g34', focus: 'dialogue-phrasing',
      title: 'The Lantern Trail',
      previewLines: 'glow | a soft steady light\ncompass | a tool that shows north, south, east, and west\nlandmark | an easy-to-spot place used to guide you',
      passage: '"Check the compass before we turn," whispered Tessa as dusk settled over the pine grove. Her brother held the brass pointer steady. "North runs right past that big granite landmark," he answered. Suddenly, a warm glow flickered beyond the wooden bridge. "Is that the ranger cabin?" Tessa asked. "It must be!" he replied with relief. They followed the gravel curve together and paused to wave as the park ranger welcomed their group inside from the chilly evening breeze.'
    },
    {
      band: 'g34', focus: 'informational-smooth',
      title: 'How Honeybees Share a Map',
      previewLines: 'nectar | sweet liquid inside flowers\npollen | yellow dust that helps plants make seeds\nwaggle | a quick side-to-side shake',
      passage: 'When a scout honeybee discovers a patch of bright flowers, she drinks sweet nectar and collects yellow pollen on her legs. Then she flies straight back to the dark hive to tell her sisters where to go. Because bees cannot draw maps or speak words, the scout performs a special pattern called a waggle dance. She walks forward while shaking her body, then loops around to repeat the line. The angle points toward the sun, and the length tells the other bees how far they must fly.'
    },
    {
      band: 'g34', focus: 'informational-smooth',
      title: 'Beavers Build Quiet Ponds',
      previewLines: 'lodge | a dome-shaped home built of sticks and mud\ncurrent | the steady flow of moving water\ndam | a wall that slows down water',
      passage: 'Beavers are remarkable builders along forest streams. Using sharp front teeth, they chew small branches and weave them into a sturdy dam across a rushing current. Mud and smooth stones pack tightly between the logs to block leaks. Soon a deep, calm pond collects behind the wall. Inside that pond, beavers stack a dome-shaped lodge with an underwater doorway that keeps out predators. Their pond also creates wet habitat where turtles, dragonflies, and water lilies thrive all summer.'
    },
    {
      band: 'g34', focus: 'punctuation-contrast',
      title: 'One Second Before Tipoff',
      previewLines: 'scoreboard | a large sign showing game points\nbreathe | to pull air in and out calmly\nsteady | firm and under control',
      passage: 'Tick, tock, tick! Only four seconds showed on the bright scoreboard. Could the Blue Jays tie the game? Nobody sat down! Elena wiped her palms, took one slow breath, and called the play. "Screen left!" she signaled. Her teammate planted both feet, steady as a rock. Pass, pivot, rise, release! The basketball kissed the backboard and dropped cleanly through the net. Swish! The gym erupted with applause—not just for the shot, but for calm teamwork under pressure.'
    },
    {
      band: 'g34', focus: 'punctuation-contrast',
      title: 'Watching a Solar Eclipse Safely',
      previewLines: 'eclipse | when one space body blocks another from view\npinhole | a tiny hole used to project sunlight safely\ncrescent | a thin curved shape like a banana',
      passage: 'Wait—never stare straight at the sun! During a solar eclipse, special cardboard viewers or a simple pinhole card protect your eyes. Stand with your back toward the bright sky. What shows up on the sidewalk below? Tiny glowing circles slowly shift into curved crescent shapes! Look around you, too. Shadows sharpen, crickets begin to chirp, and the air cools by several degrees. In just a few minutes, bright daylight returns—and your science journal holds a memory worth sharing.'
    },
    // g56
    {
      band: 'g56', focus: 'dialogue-phrasing',
      title: 'Debating the Corner Rain Garden',
      previewLines: 'runoff | rainwater flowing across streets\nabsorb | to soak up water like a sponge\nproposal | a written plan shared for review',
      passage: '"If we widen the curb cut by two feet," explained Mateo, spreading his diagram across the table, "storm runoff will flow straight into the planted basin instead of flooding the crosswalk." Council member Brooks adjusted her glasses. "A thoughtful proposal, Mateo, yet I have one practical concern: who waters these native sedges during a dry August?" Rosa tapped the second page of their binder. "Our science club drafted a rotating schedule, and the park department offered a rain barrel." Brooks smiled and replied, "Then let us schedule the spring planting!"'
    },
    {
      band: 'g56', focus: 'dialogue-phrasing',
      title: 'Clues Inside the Fossil Slab',
      previewLines: 'sediment | layers of mud, sand, and tiny shells\nimprint | a mark pressed into soft material\nancient | from a very long time ago',
      passage: '"Examine this wavy ridge before labeling the tray," Dr. Patel reminded her student interns. Kai leaned closer with a hand lens. "Wait—those ridges look like rippled sand, not plant stems! Does that mean a shallow sea covered this hillside?" Dr. Patel nodded approvingly. "Exactly right. Over millions of years, fine sediment buried each shell imprint and pressed it into solid limestone." Kai traced the ancient scallop shell lightly. "So one gray stone can tell the story of an entire vanished shoreline!"'
    },
    {
      band: 'g56', focus: 'informational-smooth',
      title: 'Rivers of Slow-Moving Ice',
      previewLines: 'glacier | a giant slow-moving sheet of packed ice\ncarve | to cut or scrape a shape into rock\nmeltwater | cold water from melting snow or ice',
      passage: 'High in cold mountain ranges, winter snow falls faster than summer sunlight can melt it away. Year after year, fresh layers press down on older snow until heavy ice crystals lock together into a glacier. Even though a glacier looks completely frozen, gravity pulls the massive sheet downhill like an extremely slow river. As the ice creeps forward, trapped boulders scrape against the ground underneath and carve deep, U-shaped valleys through solid rock. In warmer months, bright blue meltwater rushes downstream, feeding rivers and supporting wildlife miles away.'
    },
    {
      band: 'g56', focus: 'informational-smooth',
      title: 'Why Bridges Use Triangles',
      previewLines: 'truss | a frame of strong connected triangles\ncompression | a squeezing force that pushes inward\ntension | a pulling force that stretches outward',
      passage: 'Engineers rarely build long highway bridges out of plain rectangles alone. When a heavy truck rolls across a rectangle, its corners can shift sideways and buckle under pressure. A triangle, however, keeps its exact shape unless one of its three beams actually breaks. By linking rows of steel triangles into a sturdy truss, designers spread loads safely through both compression and tension. That clever geometry lets bridges span wide rivers with less steel, lower cost, and dependable strength during storms and daily traffic.'
    },
    {
      band: 'g56', focus: 'punctuation-contrast',
      title: 'Mapping the Night Sky Without Screens',
      previewLines: 'constellation | a named pattern of stars in the sky\nhorizon | the line where land meets sky\naxis | an imaginary line something spins around',
      passage: 'Pause outside ten minutes after sunset, let your eyes adjust, and look north. Can you spot seven bright stars arranged like a ladle? That familiar pattern—the Big Dipper—helps skywatchers locate Polaris, the steady North Star. Wait: do stars actually race across space each night? No! Earth rotates smoothly around its own axis, carrying your backyard beneath shifting views above the horizon. Turn toward the east an hour later, trace a different constellation, and notice how patient observation beats any glowing screen!'
    },
    {
      band: 'g56', focus: 'punctuation-contrast',
      title: 'Inside the Coral Reef City',
      previewLines: 'symbiotic | living together in a way that helps both partners\nalgae | tiny plantlike organisms that use sunlight\nbleach | to lose color when water becomes too warm',
      passage: 'Step beneath the turquoise waves—and suddenly a quiet ocean reveals a bustling city! Bright parrotfish crunch dead coral, tiny shrimp clean passing turtles, and delicate fans sway with every surge. Most surprising of all? Each rocky reef grows from millions of miniature animals working in a symbiotic partnership with microscopic algae. Sunlight powers the algae; in return, the algae share food and vivid color. When ocean water turns too warm, however, corals may bleach—reminding scientists why protecting healthy reefs matters urgently!'
    }
  ];

  function countPassageWords(text) {
    return String(text || '').trim().split(/\s+/).filter(Boolean).length;
  }

  function buildFluencyPassage(opts) {
    var o = opts || {};
    var seed = hashSeed(o.seed);
    var rng = mulberry32(seed);
    var validBands = ['g12', 'g34', 'g56'];
    var band = validBands.indexOf(o.band) >= 0 ? o.band : 'g34';
    var validFocus = ['dialogue-phrasing', 'informational-smooth', 'punctuation-contrast', 'any'];
    var focus = validFocus.indexOf(o.focus) >= 0 ? o.focus : 'any';

    var candidates = FLUENCY_PASSAGES.filter(function (p) {
      return p.band === band && (focus === 'any' || p.focus === focus);
    });
    if (!candidates.length) {
      candidates = FLUENCY_PASSAGES.filter(function (p) { return p.band === band; });
    }
    var idx = candidates.length > 1 ? ((seed >>> 0) % candidates.length) : 0;
    var picked = candidates[idx];
    var wordCount = countPassageWords(picked.passage);

    return {
      title: picked.title,
      passage: picked.passage,
      previewLines: picked.previewLines,
      wordCount: wordCount,
      seed: seed,
      summary: picked.title + ' · ' + band + ' · ' + picked.focus + ' · ' + wordCount + ' words · seed ' + seed
    };
  }

  function escGuideHtml(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function buildCustomContrastGuideHtml(opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var title = String(o.title || 'Custom Direct Instruction Contrast Script').trim().slice(0, 140);
    var studioLabel = String(o.studioLabel || 'AlloFlow Packets Teaching Studio').trim().slice(0, 100);
    var focusSummary = String(o.focusSummary || 'Teacher-selected custom set').trim().slice(0, 220);
    var teacherNote = String(o.teacherNote || 'Model one clean example first (I do), contrast beside the look-alike item (We do), then check independently (You do).').trim().slice(0, 320);
    var seedVal = o.seed != null && String(o.seed).trim() !== '' ? String(o.seed).trim().slice(0, 40) : 'custom';
    var rawItems = Array.isArray(o.items) ? o.items.slice(0, 24) : [];
    var rows = rawItems.map(function (it, idx) {
      var prompt = '';
      var cue = '';
      var answer = '';
      if (typeof it === 'string') {
        prompt = it.trim().slice(0, 240);
      } else if (it && typeof it === 'object') {
        prompt = String(it.prompt || it.word || it.expr || '').trim().slice(0, 240);
        cue = String(it.cue || it.note || '').trim().slice(0, 200);
        answer = String(it.answer || '').trim().slice(0, 160);
      }
      if (!prompt && !cue && !answer) return '';
      return '<tr>'
        + '<td class="num">' + (idx + 1) + '</td>'
        + '<td class="prompt">' + escGuideHtml(prompt) + (answer ? ('<div class="ans">Check: ' + escGuideHtml(answer) + '</div>') : '') + '</td>'
        + '<td class="cue">' + escGuideHtml(cue || 'Ask: What changed? Why?') + '</td>'
        + '<td class="tally">&#9744; Firm &nbsp; &#9744; Review</td>'
        + '</tr>';
    }).filter(Boolean).join('\n');

    var emptyRow = '<tr><td colspan="4">No items supplied. Add items in the studio setup box and regenerate.</td></tr>';
    var csp = "default-src 'none'; style-src 'unsafe-inline'; script-src 'none'; img-src 'none'; connect-src 'none'; base-uri 'none'; form-action 'none'";
    var css = [
      '@page{size:letter;margin:0.45in}',
      '*{box-sizing:border-box}',
      'body{margin:0;font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:1.35;color:#000;background:#fff}',
      'header{border-bottom:2px solid #000;padding-bottom:6px;margin-bottom:8px}',
      'h1{margin:0 0 2px;font-size:16px}',
      '.meta{margin:0;font-size:10.5px;color:#222}',
      '.note{border:1px solid #000;padding:6px 8px;margin:0 0 10px;font-size:10.5px;background:#f5f5f5}',
      'table{width:100%;border-collapse:collapse;margin-bottom:10px}',
      'th,td{border:1px solid #000;padding:5px 6px;text-align:left;vertical-align:top}',
      'th{background:#eaeaea;font-size:10px;text-transform:uppercase;letter-spacing:0.03em}',
      '.num{width:28px;text-align:center;font-weight:700}',
      '.prompt{font-weight:700}',
      '.ans{font-weight:400;font-size:9.5px;color:#333;margin-top:2px}',
      '.cue{width:34%;font-size:10px}',
      '.tally{width:118px;white-space:nowrap;font-size:10px}',
      'footer{border-top:1px solid #444;padding-top:5px;font-size:9.5px;color:#333;display:flex;justify-content:space-between;gap:12px}',
      '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}',
      '@media (forced-colors:active){body,header,footer,.note,table,th,td{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}',
      '@media print{.note{background:#fff}}'
    ].join('');

    return '<!doctype html>\n<html lang="en">\n<head>\n'
      + '<meta charset="utf-8">\n'
      + '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
      + '<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n'
      + '<title>' + escGuideHtml(title) + '</title>\n'
      + '<style>' + css + '</style>\n</head>\n<body>\n'
      + '<header><h1>' + escGuideHtml(title) + '</h1>'
      + '<p class="meta"><strong>' + escGuideHtml(studioLabel) + '</strong> &middot; ' + escGuideHtml(focusSummary) + '</p></header>\n'
      + '<main>\n'
      + '<p class="note"><strong>Teacher contrast script:</strong> ' + escGuideHtml(teacherNote) + '</p>\n'
      + '<table aria-label="Direct instruction example set"><thead><tr><th scope="col">#</th><th scope="col">Prompt / Item</th><th scope="col">Contrast Cue</th><th scope="col">Student Check</th></tr></thead>'
      + '<tbody>\n' + (rows || emptyRow) + '\n</tbody></table>\n'
      + '</main>\n'
      + '<footer><span>Reproducibility seed: <strong>' + escGuideHtml(seedVal) + '</strong></span>'
      + '<span>Zero AI &middot; Deterministic offline script &middot; Code names only</span></footer>\n'
      + '</body>\n</html>\n';
  }

  var MAX_PRESET_JSON = 8192;
  var PROTO_KEYS = { __proto__: 1, constructor: 1, prototype: 1 };

  function sanitizePresetNode(val, depth) {
    if (depth > 4) return undefined;
    if (val === null || typeof val === 'boolean' || typeof val === 'number') {
      return (typeof val === 'number' && !Number.isFinite(val)) ? null : val;
    }
    if (typeof val === 'string') return val.slice(0, 400);
    if (Array.isArray(val)) {
      return val.slice(0, 40).map(function (v) { return sanitizePresetNode(v, depth + 1); });
    }
    if (val && typeof val === 'object') {
      var clean = Object.create(null);
      Object.keys(val).slice(0, 40).forEach(function (k) {
        if (Object.prototype.hasOwnProperty.call(PROTO_KEYS, k)) return;
        var next = sanitizePresetNode(val[k], depth + 1);
        if (next !== undefined) clean[k] = next;
      });
      return clean;
    }
    return undefined;
  }

  function encodeBuilderPreset(payload) {
    var src = sanitizePresetNode(payload && typeof payload === 'object' ? payload : {}, 0);
    var out = {
      kind: 'alloflow-di-builder-preset/1',
      name: String((src && src.name) || 'Custom preset').trim().slice(0, 60) || 'Custom preset',
      studio: String((src && src.studio) || '').trim().slice(0, 48),
      values: (src && src.values && typeof src.values === 'object' && !Array.isArray(src.values)) ? src.values : {}
    };
    var json = JSON.stringify(out);
    if (json.length > MAX_PRESET_JSON) {
      throw new Error('Preset is too large (max ' + MAX_PRESET_JSON + ' characters).');
    }
    return json;
  }

  function decodeBuilderPreset(raw) {
    if (typeof raw !== 'string' || !raw.trim() || raw.length > MAX_PRESET_JSON) return null;
    var parsed;
    try {
      parsed = JSON.parse(raw, function (k, v) {
        return Object.prototype.hasOwnProperty.call(PROTO_KEYS, k) ? undefined : v;
      });
    } catch (_) {
      return null;
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    if (parsed.kind && parsed.kind !== 'alloflow-di-builder-preset/1') return null;
    var cleanValues = Object.create(null);
    if (parsed.values && typeof parsed.values === 'object' && !Array.isArray(parsed.values)) {
      Object.keys(parsed.values).slice(0, 40).forEach(function (k) {
        if (Object.prototype.hasOwnProperty.call(PROTO_KEYS, k)) return;
        var v = parsed.values[k];
        if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') {
          cleanValues[k] = typeof v === 'string' ? v.slice(0, 200) : v;
        }
      });
    }
    return {
      kind: 'alloflow-di-builder-preset/1',
      name: String(parsed.name || 'Custom preset').trim().slice(0, 60) || 'Custom preset',
      studio: String(parsed.studio || '').trim().slice(0, 48),
      values: cleanValues
    };
  }

  var api = {
    LEXICON: LEXICON,
    splitGraphemes: splitGraphemes,
    analyzeWordTransition: analyzeWordTransition,
    isVcePair: isVcePair,
    buildWordChain: buildWordChain,
    buildFractionComparisons: buildFractionComparisons,
    classifyFractionPair: classifyFractionPair,
    buildPlaceValueProblems: buildPlaceValueProblems,
    buildNumberLineProblems: buildNumberLineProblems,
    buildSpellingSet: buildSpellingSet,
    buildMorphologySet: buildMorphologySet,
    buildAreaModelProblems: buildAreaModelProblems,
    buildBalanceEquations: buildBalanceEquations,
    buildTimeProblems: buildTimeProblems,
    buildWordProblemSet: buildWordProblemSet,
    buildMathFactSet: buildMathFactSet,
    buildSentenceSet: buildSentenceSet,
    buildVocabSet: buildVocabSet,
    buildFluencyPassage: buildFluencyPassage,
    buildCustomContrastGuideHtml: buildCustomContrastGuideHtml,
    encodeBuilderPreset: encodeBuilderPreset,
    decodeBuilderPreset: decodeBuilderPreset,
    hashSeed: hashSeed
  };

  if (root) root.AlloPacketDiBuilder = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
