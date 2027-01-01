// Page controller for packets-story-trail.html (Wordwright's Cottage & Story Trail).
// Offline, zero-AI, zero-network, zero innerHTML.
(function () {
  'use strict';

  var MAX_IMPORT_BYTES = 2 * 1024 * 1024;
  var MAX_LIBRARY_BYTES = 256 * 1024;
  var MAX_SAVED_TRAILS = 20;
  var SAVED_TRAILS_KEY = 'alloflow-story-trail-teacher-library/1';
  var PROTO_KEYS = { __proto__: 1, constructor: 1, prototype: 1 };
  var PRESETS = {
    sameRime: {
      title:'Rhyme pairs · Listen to the ending', subject:'phonics',
      words:'ship, chip, shop, chop, shin, chin, cat, hat', seed:'sound-rhyme-1'
    },
    mixedRime: {
      title:'Rhyme pairs · Different spellings', subject:'phonics',
      words:'night, kite, gate, eight, tree, sea, blue, zoo', seed:'sound-rhyme-2'
    },
    trainBook: {
      title: 'The last train home · Build a blend', soundBook:'train', subject:'phonics',
      words:'rain, train, tack, track, nail, snail, tag, stag', seed:'hill-rails'
    },
    bayBook: {
      title: 'Sail across the bay · Take out a sound', soundBook:'bay', subject:'phonics',
      words:'crab, cab, snail, sail, club, cub, plug, pug', seed:'harbor-ride'
    },
    campBook: {
      title: 'A peep in the dark · Ending blends', soundBook:'camp', subject:'phonics',
      words:'ten, tent, lap, lamp, net, nest, pod, pond', seed:'peep-night'
    },
    paradeBook: {
      title: 'The moon parade · One and more', soundBook:'parade', subject:'phonics',
      words:'boot, boots, bell, bells, duck, ducks, dog, dogs', seed:'moon-band'
    },
    pupBook: {
      title: 'A wet pup · Short vowels', soundBook:'pup', subject:'phonics',
      words:'bug, rug, cap, cup, hat, cat, pen, hen', seed:'porch-pup'
    },
    kiteBook: {
      title: 'The kite hunt · Final sounds', soundBook:'kite', subject:'phonics',
      words:'mat, map, nut, net, bag, bat, pin, pig', seed:'kite-hill'
    },
    chickBook: {
      title: 'The chick on the rock · Listen for sh', soundBook:'chick', subject:'phonics',
      words:'chip, ship, shell, bell, dish, fish, deck, duck', seed:'chick-bay'
    },
    stageBook: {
      title: 'Shadow play · Vowel teams', soundBook:'stage', subject:'phonics',
      words:'night, light, seat, seal, sheet, sheep, coat, goat', seed:'shadow-show'
    },
    digraphs: {
      title: 'Digraphs sh / ch',
      subject: 'phonics',
      words: 'ship, chip, chin, shin, shop, chop, chat, shut',
      seed: 'digraphs-1'
    },
    cvc: {
      title: 'Short Vowels CVC',
      subject: 'phonics',
      words: 'cat, hat, map, sun, cup, bug, dog, log',
      seed: 'cvc-1'
    },
    silentE: {
      title: 'Silent-e Pairs',
      subject: 'phonics',
      words: 'cap, cape, hop, hope, kit, kite, tap, tape',
      seed: 'vce-1'
    },
    make10: {
      title: 'Make-10 Math Facts',
      subject: 'math',
      words: '6 + 4, 7 + 3, 8 + 2, 5 + 5, 9 + 3, 4 + 3, 8 + 4, 6 + 2',
      seed: 'math-1'
    },
    doubles: {
      title: 'Doubles & Near-Doubles',
      subject: 'math',
      words: '3 + 4, 4 + 4, 4 + 5, 5 + 5, 5 + 6, 6 + 6, 6 + 7, 7 + 7',
      seed: 'doubles-1'
    },
    openLineBridge: {
      title: 'Bridge to 20 (Open Number Line)',
      subject: 'math',
      words: '14 + 8, 16 + 8, 17 + 6, 18 + 7, 21 - 5, 22 - 4, 24 - 7, 25 - 6',
      seed: 'openline-1'
    },
    scienceVocab: {
      title: 'Gr 3-5 Science Vocab',
      subject: 'vocab',
      words: 'habitat | the natural home where a plant or animal lives\npredator | an animal that hunts other animals for food\nevaporate | to change from a liquid to a gas at the surface\ngravity | a force that pulls objects toward each other\nmagnet | an object that pulls iron and some other metals\nsolid | a state of matter that holds its own shape\nliquid | a state of matter that flows and takes the shape of its container\nweather | what the air and sky are like day by day',
      seed: 'vocab-1'
    },
    academicVocab: {
      title: 'Gr 3-5 Academic Vocab',
      subject: 'vocab',
      words: 'adapt | to change in a way that helps you live in a new place\nshelter | a safe place that protects you from weather or danger\nobserve | to watch and notice details carefully\nsurvive | to stay alive even when conditions are hard\npredict | to use clues to say what might happen next\ncompare | to look at two things to see how they are alike and different\nevidence | facts or lines from a text that prove an idea\nresolve | to solve a problem or settle a disagreement',
      seed: 'acad-1'
    },
    morphology: {
      title: 'Word Parts (Prefixes/Suffixes)',
      subject: 'vocab',
      words: 'unhappy | feeling sad or upset\ncareful | paying close attention to avoid a mistake\nhopeless | without hope of success\npreview | to look at or see before the main part\ndisagree | to have a different opinion\ninvisible | not able to be seen\nrenewable | able to be made new or replaced naturally\nmicroscope | a tool that makes very small things look larger',
      seed: 'morph-1'
    },
    multisyllabic: {
      title: 'Gr 3-5 Multisyllabic',
      subject: 'phonics',
      words: 'basket, picnic, magnet, sunset, cabin, river, garden, lantern, magnetic, octopus, basketball, butterfly',
      seed: 'multi-1'
    },
    timesTables: {
      title: 'Times Tables × 3, 4, 6',
      subject: 'math',
      words: '3 × 4, 4 × 6, 6 × 3, 4 × 4, 6 × 5, 3 × 7, 4 × 8, 6 × 6',
      seed: 'times-1'
    },
    times789: {
      title: 'Times Tables × 7, 8, 9',
      subject: 'math',
      words: '7 × 6, 7 × 7, 7 × 8, 8 × 8, 9 × 6, 9 × 7, 9 × 8, 9 × 9',
      seed: 'times-789-1'
    },
    blends: {
      title: 'Consonant Blends',
      subject: 'phonics',
      words: 'plan, clap, flip, slip, stop, step, frog, drum',
      seed: 'blends-1'
    },
    vowelTeams: {
      title: 'Vowel Teams (ai / ee / oa)',
      subject: 'phonics',
      words: 'rain, boat, team, seed, snow, moon, play, float',
      seed: 'vt-1'
    },
    rControlled: {
      title: 'R-Controlled (ar / er / ir / or)',
      subject: 'phonics',
      words: 'star, farm, bird, fern, horn, turn, storm, park',
      seed: 'rc-1'
    },
    diphthongs: {
      title: 'Diphthongs (oi / ou / ow)',
      subject: 'phonics',
      words: 'coin, soil, cloud, house, owl, town, boy, toy',
      seed: 'dp-1'
    },
    twoOo: {
      title: 'Two sounds of oo',
      subject: 'phonics',
      words: 'moon, book, food, look, boot, foot, pool, cook',
      seed: 'two-oo-1'
    },
    twoTh: {
      title: 'Two sounds of th',
      subject: 'phonics',
      words: 'thin, this, bath, then, moth, them, path, that',
      seed: 'two-th-1'
    },
    quietLetters: {
      title: 'Silent letters',
      subject: 'phonics',
      words: 'knock, write, knee, wrap, lamb, thumb, knit, wren',
      seed: 'silent-1'
    },
    trigraphs: {
      title: 'Final tch and dge',
      subject: 'phonics',
      words: 'catch, badge, match, edge, pitch, bridge, stitch, judge',
      seed: 'final-1'
    },
    past: {
      title: 'Three sounds of -ed', subject: 'phonics',
      words: 'jumped, packed, helped, played, called, turned, wanted, needed, planted', seed: 'focus-past-1'
    },
    addingIng: {
      title: 'Spelling changes with -ing', subject: 'phonics',
      words: 'playing, helping, waiting, running, swimming, hopping, hoping, waving, riding, tying', seed: 'focus-ing-41'
    },
    verbPairs: {
      title: 'Verb pairs with -ed and -ing', subject: 'phonics',
      words: 'jumped, jumping, helped, helping, played, playing, waved, waving, waited, waiting, planted, planting', seed: 'verb-pairs-1'
    },
    plural: {
      title: 'Plural endings', subject: 'phonics',
      words: 'cats, books, cups, dogs, bees, birds, boxes, dishes, watches', seed: 'focus-plural-1'
    },
    softC: {
      title: 'Two sounds of c', subject: 'phonics',
      words: 'cat, cup, cake, corn, city, cent, face, ice', seed: 'focus-softc-1'
    },
    softG: {
      title: 'Two sounds of g', subject: 'phonics',
      words: 'gum, gate, goat, game, gem, giant, gentle, gym', seed: 'focus-softg-1'
    },
    twoOw: {
      title: 'Two sounds of ow', subject: 'phonics',
      words: 'snow, grow, bowl, show, cow, town, down, brown', seed: 'focus-twoow-1'
    },
    threeEa: {
      title: 'Three sounds of ea', subject: 'phonics',
      words: 'team, leaf, peach, bread, head, ready, great, break', seed: 'focus-threeea-1'
    },
    twoSounds: {
      title: 'Two sounds in x and qu', subject: 'phonics',
      words: 'box, fox, mix, six, quilt, queen, quick, quiz', seed: 'focus-twosounds-1'
    },
    numberPairs: {
      title: 'Homophones · Counting', subject: 'phonics',
      words: 'one, won, two, too, four, for, eight, ate', seed: 'count-pairs-1'
    },
    naturePairs: {
      title: 'Homophones · Outdoors', subject: 'phonics',
      words: 'bee, be, bear, bare, flower, flour, deer, dear', seed: 'nature-pairs-1'
    },
    actionPairs: {
      title: 'Homophones · Actions', subject: 'phonics',
      words: 'see, sea, hear, here, meet, meat, wait, weight, write, right', seed: 'action-pairs-1'
    },
    compound: {
      title: 'Compound words', subject: 'phonics',
      words: 'rainbow, raincoat, raindrop, snowman, snowball, snowflake, sunrise, sunset, sunlight', seed: 'focus-compound-1'
    },
    compoundMore: {
      title: 'Everyday compound words', subject: 'phonics',
      words: 'backpack, bedroom, flowerpot, football, moonlight, notebook, playground, sunflower', seed: 'compound-base-1'
    },
    twoSyllableEveryday: {
      title: 'Two-syllable everyday words', subject: 'phonics',
      words: 'apple, paper, pencil, rabbit, table, teacher, turtle, window', seed: 'twosyl-base-1'
    },
    blendMinimalPairs: {
      title: 'Short Vowels vs. Blends (Pairs)', subject: 'phonics',
      words: 'pot, spot, bed, bend, sack, snack, vet, vest', seed: 'blends-pairs-1'
    },

    wordRoots: {
      title: 'Roots and longer words',
      subject: 'vocab',
      words: 'unpredictable, reconstruction, transportation, disagreement, autobiography, thermometer, chronological, beneficial, contradict',
      seed: 'parts-2'
    },
    academicThinking: {
      title: 'Thinking with evidence',
      subject: 'vocab',
      words: 'analyze, summarize, justify, contrast, evaluate, evidence, cautious, predict',
      seed: 'reason-1'
    },
    communityVocab: {
      title: 'Community & Landforms',
      subject: 'vocab',
      words: 'community | a place where people live, work, and help each other | Our ___ planted flowers at the park.\ncitizen | a member of a town, city, or country | Every ___ helps keep the streets clean.\ncoast | land right next to the sea or ocean | Waves rolled along the sandy ___.\ncanyon | a deep narrow valley with steep rocky sides | A river wound through the red rock ___.\ncountry | a nation with its own borders and people | Maps show the cities inside each ___.\ncapital | the city where a state or nation government meets | Our class visited the state ___ building.\ncounty | a smaller area inside a state with local services | The ___ fair opens every summer.\ncompass | a tool that shows north, south, east, and west | Hikers checked the ___ at the trail fork.',
      seed: 'community-1'
    },
    mathVocab: {
      title: 'Math Vocabulary',
      subject: 'vocab',
      words: 'product | the answer from equal groups, like 4 times 5 = 20 | The ___ of 4 and 5 is 20.\ndifference | how far apart two numbers are | The ___ between 12 and 7 is 5.\nmeasure | to find the size, length, or amount of something | Use a ruler to ___ the shelf.\nequal | having the same value or amount | Two halves make one ___ whole.\ntotal | the whole amount after putting groups together | The ___ number of seeds in both trays is 14.\nshape | the outline or form of something, like a square or circle | A triangle is a three-sided ___.\ndouble | two of the exact same number together | The ___ of 6 is 12.\ncircle | a round flat shape with no corners | Draw a ___ around the answer.',
      seed: 'mathvocab-1'
    },
    teamworkVocab: {
      title: 'Teamwork & Character',
      subject: 'vocab',
      words: 'honest | telling the truth even when it is hard | It takes courage to be ___ about a mistake.\ngrateful | feeling thankful for someone or something | We felt ___ for the warm cocoa after the walk.\ngenerous | happy to share time, help, or things with others | A ___ classmate lent an extra pencil.\nforgive | to stop being angry after someone says sorry | Friends learn to ___ small accidents.\ninclude | to welcome someone so they feel part of the group | Remember to ___ the new student in the game.\nfocus | to pay close attention to one task | Quiet music helps me ___ while reading.\nhelper | someone who lends a hand to get a job done | Today I am the table ___ for art supplies.\ngoal | something you aim to reach through practice | Our ___ is to read ten pages before Friday.',
      seed: 'teamwork-1'
    },
    sub20: {
      title: 'Subtract Within 20',
      subject: 'math',
      words: '12 - 5, 14 - 6, 11 - 4, 15 - 7, 13 - 8, 16 - 9, 10 - 3, 18 - 9',
      seed: 'sub-1'
    },
    division: {
      title: 'Division Equal Shares',
      subject: 'math',
      words: '12 ÷ 3, 16 ÷ 4, 18 ÷ 3, 20 ÷ 4, 15 ÷ 5, 24 ÷ 6, 14 ÷ 2, 21 ÷ 7',
      seed: 'div-1'
    },
    divisionBig: {
      title: 'Larger Division (27–40)',
      subject: 'math',
      words: '27 ÷ 9, 28 ÷ 7, 40 ÷ 8, 36 ÷ 6, 35 ÷ 5, 32 ÷ 4, 36 ÷ 4, 40 ÷ 4',
      seed: 'div-big-1'
    },
    factFamilies20: {
      title: 'Fact Families (Add & Subtract within 20)',
      subject: 'math',
      words: '6 + 7, 13 - 6, 8 + 6, 14 - 8, 9 + 7, 16 - 7, 8 + 7, 15 - 7',
      seed: 'families-20-1'
    },
    skipCountMult: {
      title: 'Skip-Count Multiplication (×2, ×5, ×10)',
      subject: 'math',
      words: '2 × 3, 2 × 7, 5 × 3, 5 × 5, 5 × 7, 10 × 4, 10 × 6, 10 × 8',
      seed: 'skip-mult-1'
    },
    multDivInverse: {
      title: 'Multiply & Divide Inverse Pairs',
      subject: 'math',
      words: '3 × 4, 12 ÷ 3, 4 × 5, 20 ÷ 4, 6 × 6, 36 ÷ 6, 5 × 8, 40 ÷ 5',
      seed: 'mult-div-inv-1'
    },
    fractions: {
      title: 'Fractions (1/2, 2/3, 3/4)',
      subject: 'math',
      words: '1/2, 2/3, 3/4, 1/4, 3/8, 5/6',
      seed: 'fractions-1'
    },
    clocks: {
      title: 'Clocks & half-hours (2:00, 6:30)',
      subject: 'math',
      words: '2:00, 6:30, 9:00, 12:00, 4:30, 7:30',
      seed: 'clocks-1'
    }
  };

  var CLASSIC_ROUTE_KEYS = {
    'brook-crates': 1,
    'train-crates': 1,
    'brook-garden': 1,
    'train-garden': 1
  };
  var ROUTE_CHOICES = {
    'brook-crates': { stop1: 'brook', stop2: 'crates', stop3: 'lantern' },
    'train-crates': { stop1: 'train', stop2: 'crates', stop3: 'lantern' },
    'brook-garden': { stop1: 'brook', stop2: 'garden', stop3: 'lantern' },
    'train-garden': { stop1: 'train', stop2: 'garden', stop3: 'lantern' },
    'bridge-crates-lantern': { stop1: 'bridge', stop2: 'crates', stop3: 'lantern' },
    'bridge-garden-lantern': { stop1: 'bridge', stop2: 'garden', stop3: 'lantern' },
    'bridge-meadow-lantern': { stop1: 'bridge', stop2: 'meadow', stop3: 'lantern' },
    'brook-meadow-lantern': { stop1: 'brook', stop2: 'meadow', stop3: 'lantern' },
    'train-meadow-lantern': { stop1: 'train', stop2: 'meadow', stop3: 'lantern' },
    'brook-crates-lighthouse': { stop1: 'brook', stop2: 'crates', stop3: 'lighthouse' },
    'train-crates-lighthouse': { stop1: 'train', stop2: 'crates', stop3: 'lighthouse' },
    'bridge-crates-lighthouse': { stop1: 'bridge', stop2: 'crates', stop3: 'lighthouse' },
    'brook-garden-lighthouse': { stop1: 'brook', stop2: 'garden', stop3: 'lighthouse' },
    'train-garden-lighthouse': { stop1: 'train', stop2: 'garden', stop3: 'lighthouse' },
    'bridge-garden-lighthouse': { stop1: 'bridge', stop2: 'garden', stop3: 'lighthouse' },
    'brook-meadow-lighthouse': { stop1: 'brook', stop2: 'meadow', stop3: 'lighthouse' },
    'train-meadow-lighthouse': { stop1: 'train', stop2: 'meadow', stop3: 'lighthouse' },
    'bridge-meadow-lighthouse': { stop1: 'bridge', stop2: 'meadow', stop3: 'lighthouse' }
  };
  var SHORT_STOP_LABELS = {
    brook: 'Brook',
    train: 'Express',
    bridge: 'Mill Bridge',
    crates: 'Dock',
    garden: 'Orchard',
    meadow: 'Meadow',
    lantern: 'Lantern',
    lighthouse: 'Lighthouse'
  };

  function resolveRouteKey(rawRoute, rawStop3) {
    var key = String(rawRoute || '').trim().toLowerCase();
    var s3 = (rawStop3 === 'lantern' || rawStop3 === 'lighthouse') ? rawStop3 : '';
    if (!key) return '';
    var parts = key.split('-').filter(Boolean);
    if (parts.length === 2) {
      var stop3 = s3 || 'lantern';
      var pair = parts[0] + '-' + parts[1];
      if (stop3 === 'lantern' && Object.prototype.hasOwnProperty.call(CLASSIC_ROUTE_KEYS, pair)) return pair;
      var tri = pair + '-' + stop3;
      return Object.prototype.hasOwnProperty.call(ROUTE_CHOICES, tri) ? tri : '';
    }
    if (parts.length === 3) {
      var pair3 = parts[0] + '-' + parts[1];
      var finalS3 = s3 || parts[2];
      if (finalS3 === 'lantern' && Object.prototype.hasOwnProperty.call(CLASSIC_ROUTE_KEYS, pair3)) return pair3;
      var full = pair3 + '-' + finalS3;
      return Object.prototype.hasOwnProperty.call(ROUTE_CHOICES, full) ? full : '';
    }
    return '';
  }

  function routeKeyForStops(routeArr) {
    if (!Array.isArray(routeArr) || routeArr.length < 2) return '';
    return resolveRouteKey(routeArr.slice(0, 3).join('-'), routeArr[2] || 'lantern');
  }

  function formatRouteLabel(rKey, includeLanternForClassic) {
    var norm = resolveRouteKey(rKey, '');
    if (!norm) return '';
    var rs = ROUTE_CHOICES[norm];
    var s1 = SHORT_STOP_LABELS[rs.stop1] || rs.stop1;
    var s2 = SHORT_STOP_LABELS[rs.stop2] || rs.stop2;
    var s3 = SHORT_STOP_LABELS[rs.stop3] || rs.stop3;
    if (!includeLanternForClassic && rs.stop3 === 'lantern' && Object.prototype.hasOwnProperty.call(CLASSIC_ROUTE_KEYS, norm)) {
      return s1 + ' \u2192 ' + s2;
    }
    return s1 + ' \u2192 ' + s2 + ' \u2192 ' + s3;
  }

  function todayIso() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function downloadText(filename, content, mime) {
    try {
      var blob = new Blob([content], { type: mime });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      try { a.click(); } finally {
        a.remove();
        setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 15000);
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  function parseHashParams(hashStr) {
    var raw = String(hashStr || '').replace(/^#/, '');
    if (!raw) return null;
    var out = Object.create(null);
    raw.split('&').forEach(function (pair) {
      var idx = pair.indexOf('=');
      if (idx <= 0) return;
      var k = pair.slice(0, idx).toLowerCase();
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
      var v = pair.slice(idx + 1);
      try { v = decodeURIComponent(v.replace(/\+/g, ' ')); } catch (_) {}
      out[k] = v;
    });
    // Packets search can start a sample in a particular setting. An assigned
    // lesson or a teacher's adventure always takes precedence over a shortcut.
    var stories = window.AlloPacketStoryTrail;
    if (stories && typeof stories.trailWorld === 'function' && stories.trailWorld(out.setting) &&
        Object.keys(out).every(function (key) { return key === 'setting' || key === 'subject'; })) {
      out.adventure = JSON.stringify({world:out.setting});
    }
    if (!out.pathway && !out.step && !out.skill && !out.adventure && !out.words && !out.subject && !out.title && !out.seed && !out.homelang && !out.route && !out.stop3 && !out.classic && !out.listening && !out.story && !out.soundbook && !out['lite-turnin'] && !out.mb && !out.practice && !out.mailbox && !out.student && !out.learner) return null;
    return out;
  }

  function scrubSensitiveHash(state) {
    try {
      if (window.history && typeof window.history.replaceState === 'function') {
        var cleanUrl = window.location.pathname + window.location.search;
        window.history.replaceState(state || null, '', cleanUrl);
      }
    } catch (_) {}
  }

  function createAdventureEditor(host, onChange, tryActivity) {
    var doc = host.ownerDocument;
    var api = (doc.defaultView && doc.defaultView.AlloPacketStoryTrail) || {};
    var fields = {};
    var context = {};
    var active = 0;
    var keys = ['goal', 'setup', 'question', 'finale', 'retell', 'routePolicy', 'style', 'world'];
    var supports = {
      largePrint: 'Large print', wideSpacing: 'Extra text spacing', calm: 'Calm view',
      reducedMotion: 'Reduced motion', readAloud: 'Read aloud'
    };
    var routeHints = {
      '': 'Auto-vary keeps the forks open. Choose landmarks in step 3 to fix the route.',
      fixed: 'Every student follows your route. Pick its landmarks in step 3.',
      choice: 'Students can choose different landmarks and practice the same skill.'
    };

    function add(parent, tag, cls, text) {
      var child = doc.createElement(tag);
      if (cls) child.className = cls;
      if (text) child.textContent = text;
      parent.appendChild(child);
      return child;
    }
    function write(node, value) {
      if (node.textContent !== value) node.textContent = value;
    }
    function fold(parent, title, cls) {
      var detail = add(parent, 'details', cls || 'st-adv-fold');
      add(detail, 'summary', '', title);
      return detail;
    }
    function button(parent, title, fn) {
      var btn = add(parent, 'button', 'st-adv-button', title);
      btn.type = 'button';
      btn.addEventListener('click', fn);
      return btn;
    }
    function preview(parent, key, cls) {
      var node = add(parent, 'p', cls);
      node.setAttribute('data-st-adventure-preview', key);
      return node;
    }
    function field(parent, key, label, max, opts) {
      var wrapper = add(parent, 'div', 'st-adv-field');
      var id = 'st-adv-' + key;
      add(wrapper, 'label', '', label).htmlFor = id;
      var input = add(wrapper, opts ? 'select' : (max > 100 ? 'textarea' : 'input'));
      input.id = id;
      input.setAttribute('data-st-adventure-field', key);
      fields[key] = input;
      if (opts) {
        Object.keys(opts).forEach(function (value) {
          add(input, 'option', '', opts[value]).value = value;
        });
      } else {
        input.maxLength = max;
        if (max > 100) input.rows = key === 'goal' ? 2 : 3;
        else input.type = 'text';
        input.dir = 'auto';
      }
      input.addEventListener(opts ? 'change' : 'input', function () { changed(key); });
      return input;
    }
    function changed(key) {
      if (key === 'label0' || key === 'effect0') active = 0;
      if (key === 'label1' || key === 'effect1') active = 1;
      var value = get();
      render(value);
      onChange(value, '');
    }

    var settingRow = add(host,'div','st-setting-row');
    // Keep native option labels short at phone widths. The preview below
    // has room to wrap the story and activity for the selected place.
    var settingNames = { '': 'Village' };
    if (typeof api.storySettings === 'function') {
      api.storySettings().forEach(function (place) {
        settingNames[place.id === 'village' ? '' : place.id] = place.label;
      });
    }
    var worldSelect = field(settingRow, 'world', 'Starting setting', 0, settingNames);
    var settingGuide = add(settingRow, 'p', 'st-field-help', 'Students can pick another setting before they start. Their practice list stays the same.');
    worldSelect.setAttribute('aria-describedby', settingGuide.id = 'st-setting-help');
    // The public picker is for the current learner. Adopting that setting
    // for the next assignment is a separate, explicit educator action.
    var adopt = button(settingRow,'',function () {
      worldSelect.value=context.liveWorld || '';
      changed('world');
      worldSelect.focus();
    });
    adopt.classList.add('st-adopt-preview'); adopt.id='st-use-preview';
    var sampler=add(settingRow,'div','st-setting-sampler');
    var sketch=add(sampler,'div','st-adv-picture');
    var script=add(sampler,'div','st-setting-copy');
    var samplerTitle=add(script,'strong');
    var samplerMission=add(script,'p');
    var actions=add(sampler,'div','st-setting-actions');
    actions.setAttribute('role','group');
    actions.setAttribute('aria-label','Story and activity preview');
    var samplerAction=button(actions,'',function () {
      if (typeof tryActivity==='function') tryActivity(worldSelect.value,samplerAction);
    });
    samplerAction.id='st-preview-activity';
    samplerAction.setAttribute('aria-haspopup','dialog');
    var together=button(actions,'Read together · No score',function () {
      if (typeof tryActivity==='function') tryActivity(worldSelect.value,together,true);
    });
    together.id='st-preview-reading';
    together.setAttribute('aria-haspopup','dialog');
    var singlePage=button(actions,'Save one activity page',function () {
      var id=worldSelect.value;
      if (!api.trailWorld(id)) return;
      var file=api.buildStudioSheetsHtml(doc,id);
      var name='Packets-'+id+'-activity.html';
      var ok=file && downloadText(name,file,'text/html;charset=utf-8');
      write(singleStatus,ok?'Saved '+name+'. Open it in your browser to print.':'Download unavailable in this browser.');
    });
    singlePage.id='st-save-activity';
    var singleStatus=add(sampler,'p','st-field-help');
    singleStatus.setAttribute('role','status');
    function updateSampler(plan) {
      var live=context.liveWorld, world=api.trailWorld && api.trailWorld(live);
      adopt.hidden=live===undefined || (live||'')===worldSelect.value;
      if (!adopt.hidden) write(adopt,'Use '+(world?world.label:'Village')+' from the student preview');
      var activity=api.studioActivity && api.studioActivity(plan.world);
      sampler.hidden=!activity;
      if (!activity) return;
      together.hidden=!!plan.custom || plan.retell!==api.trailWorld(plan.world).retell;
      if (sketch.getAttribute('data-st-sample')!==plan.world) {
        write(singleStatus,'');
        sketch.setAttribute('data-st-sample',plan.world); sketch.textContent='';
        sketch.appendChild(api.buildWorldScene(doc,plan.world,'opening','',0));
      }
      write(samplerTitle,plan.title);
      write(samplerMission,plan.setup);
      write(samplerAction,'Preview · '+activity.action);
    }
    var panel = fold(host, 'Plan a story adventure', 'st-setup-fold st-adv-editor');
    var summary = add(panel.firstElementChild, 'span', 'st-adv-badge');
    var body = add(panel, 'div', 'st-adv-body');
    var picker = add(body,'div','st-adv-starters');
    var chooser = add(picker,'label','st-adv-location','Explore lessons with');
    var location = add(chooser,'select');
    location.id = 'st-adv-location';
    var sets = [];
    function groupFor(id,name,items) {
      var option = add(location,'option','',name); option.value = id;
      var group = add(picker,'div','st-adv-row');
      group.setAttribute('data-st-starters',id);
      group.setAttribute('role','group');
      group.setAttribute('aria-label',name + ' lessons');
      items.forEach(function (starter,i) {
        var btn = button(group,'',function () { onChange(get(),starter[0]); });
        btn.setAttribute('data-st-adventure-preset',starter[0]);
        add(btn,'span','st-adv-subject',['Reading','Vocabulary','Math'][i]);
        add(btn,'strong','',starter[1]);
      });
      sets.push(group);
    }
    groupFor('mina','Mina · Ferry',[['mina-pilot','Mina’s ferry rescue'],['mina-signal','Harbor vocabulary'],['mina-fractions','Ferry fraction bars']]);
    api.villageMenu().forEach(function (v) {
      groupFor(v.id,v.name + ' · ' + v.place,v.lessons.map(function (lesson) { return [v.id + '-' + lesson.subject,lesson.title]; }));
    });
    function showSet() {
      sets.forEach(function (group) { group.hidden = group.getAttribute('data-st-starters') !== location.value; });
    }
    location.addEventListener('change',showSet); showSet();
    var shownStory = '';
    var goal = field(body, 'goal', 'Learning goal', 140);
    var help = add(body, 'p', 'st-adv-note', 'Leave fields blank to keep the story’s own words. Keep student names out of shared plans.');
    help.id = 'st-adv-help';
    goal.setAttribute('aria-describedby', help.id);

    var board = add(body, 'div', 'st-adv-board');
    var heading = preview(board, 'title', 'st-adv-title');
    var practice = preview(board, 'practice', 'st-adv-note');
    // This view belongs to the teacher. Keep it out of the saved adventure,
    // the station URL and the learner's visit counter.
    var visits = add(board,'div','st-adv-field');
    add(visits,'label','','Preview a chapter').htmlFor = 'st-adv-visit';
    var visit = add(visits,'select');
    visit.id = 'st-adv-visit';
    var current = add(visit,'option');
    current.value = '';
    var chapters = [1,2,3].map(function (n) {
      var item = add(visit,'option'); item.value = String(n);
      return item;
    });
    var explanation = add(visits,'p','st-adv-note','Only the preview changes. Each learner’s saved visits decide which chapter opens. Your edits apply to every visit.');
    explanation.id = 'st-adv-visit-help';
    visit.setAttribute('aria-describedby',explanation.id);
    visit.addEventListener('change',function () {
      render(get());
      notice.textContent = 'Previewing ' + visit.options[visit.selectedIndex].textContent + '. ' + opening.textContent;
    });
    var stops = add(board, 'ol', 'st-adv-stops');
    stops.setAttribute('aria-label', 'Three-stop story preview');
    var places = [], pictures = [];
    function stop(number, name) {
      var item = add(stops, 'li', 'st-adv-stop');
      var head = add(item, 'div', 'st-adv-stop-head');
      var marker = add(head, 'span', 'st-adv-number');
      add(marker, 'span', 'st-sr-only', 'Stop ');
      marker.appendChild(doc.createTextNode(String(number)));
      var names = add(head, 'div');
      add(names, 'strong', '', name);
      places.push(add(names, 'span', 'st-adv-place'));
      var picture = add(item, 'div', 'st-adv-picture');
      picture.hidden = true;
      pictures.push(picture);
      return item;
    }
    var start = stop(1, 'Mission');
    var opening = preview(start, 'setup');
    var editStart = fold(start, 'Edit opening');
    field(editStart, 'setup', 'What needs to happen?', 180);

    var middle = stop(2, 'Decision');
    var question = preview(middle, 'question');
    var choices = add(middle, 'div', 'st-adv-choices');
    choices.setAttribute('role', 'group');
    choices.setAttribute('aria-label', 'Try either choice to preview the outcome at stop 3');
    var buttons = ['A', 'B'].map(function (letter, index) {
      var btn = button(choices, '', function () {
        active = index;
        render(get());
        notice.textContent = 'Choice ' + letter + '. ' + effect.textContent;
      });
      add(btn, 'span', 'st-adv-letter', letter);
      add(btn, 'span');
      btn.setAttribute('data-st-adventure-preview', 'option' + index);
      btn.setAttribute('aria-controls', 'st-adv-outcome');
      return btn;
    });
    var warning = add(middle, 'p', 'st-adv-note', 'Give the two choices different names so students can tell them apart.');
    warning.setAttribute('role', 'status');
    var editDecision = fold(middle, 'Edit decision');
    field(editDecision, 'question', 'Decision question', 120);
    ['A', 'B'].forEach(function (letter, index) {
      field(editDecision, 'label' + index, 'Choice ' + letter, 42);
      field(editDecision, 'effect' + index, 'Result of ' + letter, 150);
    });

    var end = stop(3, 'Outcome');
    var outcome = add(end, 'div', 'st-adv-outcome');
    outcome.id = 'st-adv-outcome';
    var result = add(outcome, 'strong');
    var effect = preview(outcome, 'effect');
    var finale = preview(end, 'finale');
    var retell = preview(end, 'retell', 'st-adv-retell');
    var editEnd = fold(end, 'Edit ending');
    field(editEnd, 'finale', 'Ending for both choices', 160);
    field(editEnd, 'retell', 'Retelling prompt', 140);
    var notice = add(board, 'span', 'st-sr-only');
    notice.setAttribute('role', 'status');

    var settings = add(body, 'div', 'st-adv-settings');
    var policy = field(settings, 'routePolicy', 'Valley route', 0, {
      '': 'Follow step 3', fixed: 'One fixed route', choice: 'Students choose'
    });
    field(settings, 'style', 'Reading style', 0, {
      '': 'Story default', classic: 'Classic storybook', field: 'Field notebook'
    });
    var routeHelp = add(body, 'p', 'st-adv-note');
    routeHelp.id = 'st-adv-route-help';
    policy.setAttribute('aria-describedby', routeHelp.id);

    var support = fold(body, 'Learner supports');
    var supportCount = add(support.firstElementChild, 'span', 'st-adv-badge');
    var checks = add(support, 'div', 'st-adv-row');
    Object.keys(supports).forEach(function (key) {
      var label = add(checks, 'label', 'st-adv-check');
      var input = add(label, 'input');
      input.type = 'checkbox';
      label.htmlFor = input.id = 'st-adv-' + key;
      input.setAttribute('data-st-adventure-field', key);
      add(label, 'span', '', supports[key]);
      input.addEventListener('change', function () { changed(key); });
      fields[key] = input;
    });

    // Blank controls inherit the active lesson. Preview text never enters the draft.
    function draftText(key) {
      var input = fields[key];
      if (input.tagName === 'SELECT') return input.value;
      return input.value.trim().slice(0, input.maxLength).replace(/[\uD800-\uDBFF]$/, '');
    }
    function get() {
      var value = {};
      keys.forEach(function (key) {
        var str = draftText(key);
        if (str) value[key] = str;
      });
      var opts = [0, 1].map(function (index) {
        var option = {};
        ['label', 'effect'].forEach(function (key) {
          var str = draftText(key + index);
          if (str) option[key] = str;
        });
        return option;
      });
      if (opts.some(function (option) { return option.label || option.effect; })) value.options = opts;
      Object.keys(supports).forEach(function (key) {
        if (!fields[key].checked) return;
        if (!value.support) value.support = {};
        value.support[key] = true;
      });
      return value;
    }
    // Build each preview from the same scene as the student sees. Avoid
    // redrawing the harbor while the teacher types or the editor is closed.
    function drawPreview(id, plan, activeChoice) {
      pictures.forEach(function (box, index) {
        var show = panel.open && !!id;
        var cue = index && activeChoice && !activeChoice.custom ? activeChoice.id : '';
        var phase = ['fog', 'signal', 'answer'][index];
        var key = [id,plan.world,phase,plan.episode,cue,plan.custom,fields.calm.checked].join('/');
        box.hidden = !show;
        if (!show || box.getAttribute('data-st-picture') === key) return;
        box.setAttribute('data-st-picture', key);
        box.textContent = '';
        box.appendChild(plan.world ? api.buildWorldScene(doc,plan.world,['opening','choice','home'][index],cue,index/2) :
          id === 'mina' ? api.buildMinaHarborScene(doc, {
          stage: phase, episode: plan.episode, signal: cue, progress: index / 3, calm: fields.calm.checked
        }) : api.buildVillageScene(doc, {
          visitorId:id, stage:['opening','choice','reply'][index], episode:plan.episode, branchId:cue,
          custom:plan.custom, progress:index/3, calm:fields.calm.checked
        }));
      });
    }
    panel.addEventListener('toggle', function () { if (panel.open) render(get()); });
    function render(value) {
      var id = api.storyChoice ? api.storyChoice(context.story) : '';
      if (id && id !== shownStory) {
        location.value = shownStory = id;
        visit.value = '';
        chapters.forEach(function (item,i) {
          var story = api.resolveStoryPlan(id,i + 1);
          write(item, 'Visit ' + (i + 1) + ' · ' + story.title);
        });
        showSet();
      }
      var episode = (id && api.getVisitorEpisode && api.getVisitorEpisode(id, {})) || {};
      var liveChapter = context.episode || 1;
      visits.hidden = !id || !!value.world;
      write(current,'This cottage · ' + (chapters[liveChapter - 1] || chapters[0]).textContent);
      var plan = (api.resolveStoryPlan && api.resolveStoryPlan(context.story, Number(visit.value) || liveChapter, value)) || {};
      var branch = (id && api.STORY_BRANCH_CHOICES && api.STORY_BRANCH_CHOICES[id]) || {};
      var labels = api.SCENE_SHORT_LABELS || {};
      var route = Array.isArray(context.route) ? context.route : String(context.route || '').split('-');
      var subject = context.subject === 'math' ? 'Math' : (context.subject === 'vocab' ? 'Word meanings' : 'Reading and spelling');
      // The lesson parser keeps commas in definitions and examples together.
      var words = api.lessonItems(context.subject, context.words || '');
      var skill = context.skill || subject;
      goal.placeholder = context.skill || 'e.g. ' + (context.subject === 'math' ? 'Explain how you solved each problem.' : 'Read the words and explain how one choice changes the ending.');
      sets.forEach(function (group) {
        Array.prototype.forEach.call(group.children,function (btn) {
          btn.setAttribute('aria-pressed',String(btn.getAttribute('data-st-adventure-preset') === context.preset));
        });
      });
      var edited = Object.keys(value).some(function (k) { return k !== 'routePolicy' || value[k] !== 'choice'; });
      updateSampler(plan);
      write(summary, plan.world ? plan.title : edited ? 'Custom plan' : '6 neighbors · 18 lessons');
      write(heading, context.title || episode.title || 'Three-stop preview');
      write(practice, [value.goal || skill, words.slice(0, 3).join(' · ') + (words.length > 3 ? ' …' : '')].filter(Boolean).join('  •  '));
      places.forEach(function (place, i) {
        var key = route[i] || (i === 2 && route.length === 2 ? 'lantern' : '');
        write(place, plan.world ? plan.jobs[i] : Object.prototype.hasOwnProperty.call(labels, key) ? labels[key] : 'Auto');
      });
      write(opening, plan.setup || value.setup || episode.invite || 'A neighbor asks for help. The first challenge opens the trail.');
      write(question, plan.question || value.question || branch.prompt || 'Which way will you help your neighbor?');
      var outcomes = buttons.map(function (btn, index) {
        var opt = (plan.options && plan.options[index]) || (value.options && value.options[index]) || {};
        var fallback = (branch.options && branch.options[index]) || {};
        var label = opt.label || fallback.label || (index ? 'Try the second choice' : 'Try the first choice');
        write(btn.lastElementChild, label);
        btn.setAttribute('aria-pressed', String(index === active));
        return opt.effect || fallback.endingEcho || fallback.stop3Echo || 'The story remembers which choice you made.';
      });
      warning.hidden = buttons[0].lastElementChild.textContent.toLowerCase() !== buttons[1].lastElementChild.textContent.toLowerCase();
      drawPreview(id, plan, plan.options && plan.options[active]);
      write(result, active ? 'After choice B' : 'After choice A');
      write(effect, outcomes[active]);
      write(finale, plan.finale || value.finale || episode.ending || 'Complete the last challenge to see how the story ends.');
      write(retell, plan.retell || value.retell || 'What did you choose? What happened next?');
      write(routeHelp, routeHints[value.routePolicy || '']);
      var count = Object.keys(value.support || {}).length;
      write(supportCount, count ? count + ' on' : '');
      board.classList.toggle('st-adv-notebook', value.style === 'field');
      board.classList.toggle('st-adv-large', fields.largePrint.checked);
      board.classList.toggle('st-adv-spaced', fields.wideSpacing.checked);
      board.classList.toggle('st-adv-calm', fields.calm.checked);
    }
    function refresh(next) {
      if (next !== undefined) context = next || {};
      render(get());
    }
    function set(value, next) {
      value = value || {};
      keys.forEach(function (key) {
        var input = fields[key];
        var text = typeof value[key] === 'string' ? value[key] : '';
        input.value = input.tagName === 'SELECT' ? text : text.slice(0, input.maxLength);
        if (input.selectedIndex === -1) input.selectedIndex = 0;
      });
      [0, 1].forEach(function (index) {
        var option = (value.options && value.options[index]) || {};
        ['label', 'effect'].forEach(function (key) {
          var input = fields[key + index];
          input.value = typeof option[key] === 'string' ? option[key].slice(0, input.maxLength) : '';
        });
      });
      Object.keys(supports).forEach(function (key) {
        fields[key].checked = !!value.support && value.support[key] === true;
      });
      visit.value = '';
      active = 0;
      notice.textContent = '';
      refresh(next);
    }

    set({});
    return { get: get, set: set, refresh: refresh };
  }

  // Use one order for the planner and every edition of the printed books.
  var READING_BOOKS = [
    { key: 'early', band: 'Early', name: 'Little adventures', ink: '#174b3e', accent: '#a75a28', paper: '#eef6ef' },
    { key: 'growing', band: 'Growing', name: 'Exploring how things work', ink: '#17465e', accent: '#96611c', paper: '#ecf4f8' },
    { key: 'fluent', band: 'Fluent', name: 'Questions about our world', ink: '#453856', accent: '#955027', paper: '#f4f0f7' }
  ];
  function packetCatalog(api, shorter) {
    return api.listeningIds('read-all').map(function (id) {
      var task = api.listeningTask(id);
      var lines = shorter && api.SIMPLE_READ_SENTENCES[id] || api.passageSentencesOf(task);
      return { id: id, title: task.title, task: task, lines: lines, band: api.READ_PASSAGE_META[id].band,
        words: api.passageWordCount(lines) };
    }).sort(function (a, b) {
      var aa = api.READ_PASSAGE_META[a.id], bb = api.READ_PASSAGE_META[b.id];
      return aa.bookNumber - bb.bookNumber || aa.readingNumber - bb.readingNumber ||
        a.words - b.words || a.title.localeCompare(b.title, 'en');
    });
  }
  function packetPicture(api, task) {
    var frame = api.readingFrame(document, task, api.coverLine(task.data.picture));
    if (!frame || !frame.svg) return null;
    frame.still();
    frame.svg.setAttribute('aria-hidden', 'true');
    frame.svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    return frame.svg;
  }


  // Reuse each single reading's printable pages so the text, keys, large-print
  // breaks and source notes stay aligned. Parse only the app's built-in output.
  function buildReadingBook(api, index, edition, shorter) {
    var book = READING_BOOKS[index];
    if (!book || ['student', 'large', 'teacher'].indexOf(edition) < 0) return null;
    var large = edition === 'large', teacher = edition === 'teacher';
    var label = 'Book ' + (index + 1);
    var version = teacher ? 'Teaching guide' : (large ? 'Large print' : 'Student readings');
    if (shorter) version += ' · Simpler wording';
    var title = label + ' · ' + book.name + ' · ' + version;
    var readings = packetCatalog(api, shorter).filter(function (item) { return item.band === book.key; });
    var perPage = large ? 8 : 15, count = Math.ceil(readings.length / perPage);
    var parser = new window.DOMParser(), output, main, nav, head, nextPage = count + 1;
    function append(parent, tag, cls, text) {
      var el = output.createElement(tag);
      if (cls) el.className = cls;
      if (text !== undefined) el.textContent = text;
      parent.appendChild(el);
      return el;
    }
    function contents(n) {
      var first = (n - 1) * perPage + 1, last = Math.min(n * perPage, readings.length);
      var section = append(main, 'section', 'sheet book-index');
      section.id = 'contents-' + n;
      var top = append(section, 'p', 'section-name');
      append(top, 'span', '', 'Story Trail  /  ' + label);
      append(top, 'span', '', version + (count > 1 ? ' · ' + n + ' of ' + count : ''));
      append(section, n === 1 ? 'h1' : 'h2', 'book-name', book.name);
      append(section, 'p', 'book-intro', teacher ?
        'Choose a reading by length. Match its number to the student book. Each guide includes the question, a cue to try first and the words that support one possible answer.' :
        n > 1 ? 'Keep reading in any order. Each reading has its own questions and space for a response.' :
        'Pick a reading. Find the lines that help you answer three questions. Then tell the story or explain the idea in your own way.');
      var links = append(section, 'nav');
      links.setAttribute('aria-label', 'Readings ' + first + ' to ' + last);
      var header = append(links, 'div', 'book-label book-grid');
      header.setAttribute('aria-hidden', 'true');
      append(header, 'span', 'name', 'Reading');
      append(header, 'span', 'length', 'Words');
      append(header, 'span', 'pg', teacher ? 'Page' : 'Pages');
      append(section, 'p', 'book-tip', teacher ?
        'For a new reading, ask which words helped. Wait for an explanation before offering a hint. Accept other ideas that the reading supports.' :
        n > 1 ? 'You can point, sign, speak, draw or write. Ask someone to read with you if you like.' :
        'On screen, select a title to go to that reading. Select the title again on its page to come back here.');
      return links;
    }
    readings.forEach(function (reading, i) {
      var source = api.buildPrintableAnthologyHtml('read-set-' + reading.id.slice(4), document, {
        audience: teacher ? 'teacher' : 'student', largePrint: large, simpleWording: !!shorter
      });
      // Parse only the printable body. The editor never needs to load the
      // print styles, which belong to the downloaded document's policy.
      var bodyStart = source.indexOf('<body>');
      if (bodyStart < 0) throw new Error('Missing printable reading body');
      var doc = parser.parseFromString(source.slice(bodyStart), 'text/html');
      var sheets = Array.prototype.slice.call(doc.querySelectorAll('main > .sheet:not(.anthology-cover)'));
      if (!sheets.length || (teacher ? !sheets[0].matches('[data-st-anthology-key-item]') :
        !sheets[0].matches('[data-st-anthology-page]') || doc.querySelector('[data-st-anthology-key-item],[data-st-anthology-key]'))) {
        throw new Error('Missing reading pages for ' + reading.id);
      }
      if (!output) {
        output = doc;
        // Preserve the original policy and CSS as HTML. XML serialization would
        // turn CSS child combinators into character references in raw style text.
        var end = source.indexOf('</head>');
        if (end < 0) throw new Error('Missing reading book header');
        head = source.slice(0, end).replace(/<title>[^<]*<\/title>/, '<title>' + title + '</title>') +
          '<style>' + readingBookStyles(book, label, version, large) + '</style></head><body>';
        main = output.querySelector('main');
        main.textContent = '';
        main.setAttribute('data-st-anthology-count', readings.length);
        nav = [];
        for (var n = 1; n <= count; n++) nav.push(contents(n));
      }
      var unit = i + 1, page = Math.floor(i / perPage);
      var range = nextPage + (sheets.length > 1 ? '–' + (nextPage + sheets.length - 1) : '');
      nextPage += sheets.length;
      var row = append(nav[page], 'a', 'book-grid to-text');
      row.setAttribute('href', '#text-' + unit);
      row.setAttribute('aria-label', unit + '. ' + reading.title + ' · ' + reading.words + ' words · ' +
        (sheets.length === 1 ? 'page ' : 'pages ') + range);
      append(row, 'span', 'no', unit);
      var art = append(row, 'span', 'mini');
      art.setAttribute('aria-hidden', 'true');
      var picture = packetPicture(api, reading.task);
      if (picture) art.appendChild(picture);
      append(row, 'span', 'name', reading.title);
      append(row, 'span', 'length', reading.words);
      append(row, 'span', 'pg', range);
      sheets.forEach(function (sheet, k) {
        if (!k) sheet.id = 'text-' + unit;
        if (teacher) {
          sheet.querySelector('.eyebrow span').textContent = label + ' · Teacher guide' + (shorter ? ' · Simpler wording' : '');
        } else if (!k) {
          sheet.setAttribute('data-st-anthology-page', i);
          var scene = sheet.querySelector('[data-st-anthology-art]');
          if (scene) scene.setAttribute('data-st-anthology-art', i);
        }
        var old = sheet.querySelector('header h1, header h2');
        var heading = output.createElement('h2');
        var link = append(heading, 'a', 'back', unit + '. ' + old.textContent.replace(/^1\. /, ''));
        link.setAttribute('href', '#contents-' + (page + 1));
        link.setAttribute('aria-label', link.textContent + ' · Back to contents');
        old.parentNode.replaceChild(heading, old);
        main.appendChild(sheet);
      });
    });
    if (!output) return null;
    var body = new window.XMLSerializer().serializeToString(main);
    return { title: title, html: head + body + '</body></html>' };
  }

  function readingBookStyles(book, label, version, large) {
    return [
      // Keep book labels and page numbers above the printer's unprintable edge.
      "@page{margin-bottom:.65in;",
      "@bottom-left{vertical-align:top;padding-top:3pt;content:\"Story Trail   /   @@book@@   /   @@version@@\";color:@@ink@@;font:600 @@foot@@pt \"Segoe UI\",Arial,sans-serif}",
      "@bottom-right{vertical-align:top;padding-top:3pt;content:\"Page \" counter(page) \" of \" counter(pages);font:600 @@foot@@pt \"Segoe UI\",Arial,sans-serif;color:@@ink@@}",
      "}",
      ":root{-webkit-print-color-adjust:exact;print-color-adjust:exact}",
      "main .sheet.book-index{font:11.4pt/1.32 \"Segoe UI\",Arial,sans-serif;color:#253c35;padding:0;border:0;border-top:5px solid @@ink@@;background:#fff;border-radius:0;box-sizing:border-box}",
      ".book-index *{box-sizing:border-box}",
      ".book-index p,.book-index h1,.book-index h2{margin:0;padding:0}",
      ".book-index .section-name{display:flex;justify-content:space-between;gap:.5rem;align-items:center;font-size:.85em;letter-spacing:.045em;text-transform:uppercase;color:@@ink@@;font-weight:700;margin:9px 0 12px}",
      ".book-index .book-name{font:700 28pt/1.13 Georgia,serif;letter-spacing:-.45pt;color:@@ink@@;margin:0 0 9px;text-align:left}",
      ".book-index .book-intro{margin:.25em 0 .85em;font-size:1em;line-height:1.36;color:#263933}",
      ".book-index .book-grid{display:grid;grid-template-columns:1.85em 4.1em minmax(0,1fr) 5.45em 3.6em;column-gap:.68em;align-items:center;padding:.17em .58em}",
      ".book-index .book-label{background:@@ink@@;color:white;margin:0;font-weight:600;padding-top:.39em;padding-bottom:.39em}",
      ".book-label .name{grid-column:1/4}.book-label .length{text-align:right}",
      ".book-index .to-text{border-bottom:1px solid #c9d4cf;min-height:.455in;color:@@ink@@;font-weight:650;line-height:1.23;text-decoration:none}",
      ".book-index .to-text:nth-child(odd){background:@@paper@@}",
      ".book-index .no{color:@@accent@@;font-weight:750;font-variant-numeric:tabular-nums}",
      ".book-index .length{text-align:right;font-weight:500;font-variant-numeric:tabular-nums}",
      ".book-index .pg{text-align:right;font-variant-numeric:tabular-nums}",
      ".book-index .mini{display:block;width:100%;border-radius:5px;overflow:hidden;height:.359in}",
      ".book-index .mini svg{display:block;width:100%;height:100%;max-width:100%;overflow:hidden}",
      ".book-index .book-tip{background:@@paper@@;border-left:4px solid @@accent@@;font-size:.96em;margin:14px 0 0;padding:.62em .9em;color:@@ink@@}",
      "a.back{font:inherit;line-height:inherit;text-decoration:none;color:inherit}",
      "main.large .sheet.book-index{font-size:17pt}",
      "main.large .book-index .section-name{font-size:.85em;letter-spacing:0}",
      "main.large .book-index .book-name{font-size:28pt}",
      "main.large .book-index .book-grid{grid-template-columns:1.4em 4.35em minmax(0,1fr) 3.5em;column-gap:.5em}",
      "main.large .book-index .length{display:none}",
      "main.large .book-index .to-text{min-height:.785in;padding:.22em .28em}",
      "main.large .book-index .mini{height:.565in}",
      "main.large .book-index .book-tip{font-size:16pt}",
      "main .book-index .book-grid>span{min-width:0}",
      "main .book-index .name{overflow-wrap:anywhere}",
      "@media screen and (max-width:680px){",
      "main .sheet.book-index{padding:8px}",
      "main .book-index .section-name{flex-wrap:wrap}",
      "main .book-index .book-grid,main.large .book-index .book-grid{grid-template-columns:1.6em minmax(0,1fr) 3.3em;padding:.55em .22em;gap:.28em}",
      "main .book-index .book-label .name{grid-column:1/3}",
      "main .book-index .length,main .book-index .mini{display:none}",
      "main .book-index .book-name,main.large .book-index .book-name{font-size:1.45em;overflow-wrap:anywhere}",
      "main .sheet,main.large .sheet{max-width:100%;min-width:0;overflow-wrap:anywhere}",
      "main .sheet img,main .sheet svg{max-width:100%;height:auto}",
      "main .sheet .head-top,main .sheet .eyebrow{flex-wrap:wrap}",
      "}",
      "@media (forced-colors:active){.book-index .to-text:focus-visible,a.back:focus-visible{outline:3px solid LinkText}}",
      "@media print{main .sheet+.sheet{page-break-before:always;break-before:page}.book-index a{color:inherit}}",
      "@media screen{main .sheet.book-index{padding:18px}.book-index a:hover,a.back:hover{text-decoration:underline}a:focus-visible{outline:3px solid @@accent@@}}",
      ""
    ].join('\n').replace(/@@ink@@/g, book.ink).replace(/@@accent@@/g, book.accent).replace(/@@paper@@/g, book.paper)
      .replace(/@@book@@/g, label).replace(/@@version@@/g, version).replace(/@@foot@@/g, large ? '12' : '9');
  }

  // Teacher references provide context for the examples. See docs/story-packet-source-review.md.
  var PACKET_CLAIM_PAGES = [
    {
      name: "Language", title: "Look closely at a word",
      opening: "Ask for a line that supports the reader’s answer. Read the note together, then try the follow-up. Readers can point, sign, draw, speak or write.",
      transfer: "Read the sentence twice, each time substituting a possible meaning. Which reading fits the rest of the paragraph?",
      readings: [
        {
          id: "read6", lines: "5–6", question: "What kind of water returns?",
          info: "The tide brings in a new supply of seawater. Here “fresh” means the water has just arrived. It could mislead a reader who knows the term “freshwater” from a lesson about lakes.",
          prompt: "Replace “fresh water” with two or three words that keep the ocean setting clear. What clues support the change?",
          sources: [
            ["NOAA Ocean Service · How tide pools form","https://oceanservice.noaa.gov/facts/tide-pool.html"]
          ]
        },
        {
          id: "read9", lines: "2–4", question: "Which features can you see?",
          info: "In a great horned owl, the points on its head are feathers. The openings used for hearing are hidden under feathers. The story does not identify an owl species.",
          prompt: "Which part of the scene could you draw from the text alone? What would you check in a field guide first?",
          sources: [
            ["Audubon · Great horned owl features","https://www.audubon.org/magazine/10-fun-facts-about-great-horned-owl"]
          ]
        },
        {
          id: "read24", lines: "2–3", question: "Why does the room sound quieter?",
          info: "A chair scraping the floor makes a sound. Reverberation is sound that persists as it reflects around a room. Soft feet on chairs can reduce scraping. A sound-absorbing surface addresses a different part of the problem.",
          prompt: "Compare a moving chair with a voice that seems to linger. Which change would you try for each? Why?",
          sources: [
            ["American Speech-Language-Hearing Association · Classroom acoustics","https://www.asha.org/public/hearing/classroom-acoustics"]
          ]
        }
      ]
    },
    {
      name: "Evidence", title: "Ask where a number came from",
      opening: "Treat the numbers in these three passages as practice examples. The linked sources give real comparisons. They do not establish the unnamed results in the stories.",
      transfer: "Choose one number. Name its unit, the group or place, the comparison and the time period. Mark any information the text leaves out.",
      readings: [
        {
          id: "read17", lines: "1–2", question: "Ten degrees on what scale?",
          info: "Tree shade can cool surfaces. Leaves also release water vapor, which helps cool the air. The passage gives no temperature scale, time of day or comparison site. A sidewalk reading and an air reading answer different questions.",
          prompt: "What would you write at the top of a data table? Include the place, surface, time, unit and a spot for comparison.",
          sources: [
            ["US Environmental Protection Agency · Trees and cooling","https://www.epa.gov/heatislands/benefits-trees-and-vegetation"]
          ]
        },
        {
          id: "read18", lines: "3–4", question: "Was the return observed or predicted?",
          info: "The story reports fish returning within five seasons without naming the stream. In Maine, NOAA describes young fish observed leaving a lake and a separate estimate of future adult returns. A forecast and a count support different statements.",
          prompt: "Show the words that make the return sound like an observation. How would you write it if it were a prediction?",
          sources: [
            ["NOAA Fisheries · Fish passage projects in Maine","https://www.fisheries.noaa.gov/feature-story/projects-maine-improve-lake-and-stream-habitat-fish"]
          ]
        },
        {
          id: "read25", lines: "1–4", question: "Who are Source A and Source B?",
          info: "The labels in the passage give no authors, titles or dates. San Francisco Public Library distinguishes overdue fines from charges for lost materials. Its policy illustrates that distinction. It cannot verify the story’s 22% change across twelve towns.",
          prompt: "Which claim could you check in the policy? What starting count, ending count and dates would you need to check the percentage?",
          sources: [
            ["San Francisco Public Library · Fine-free policy","https://sfpl.org/about-us/fine-free-library"]
          ]
        }
      ]
    },
    {
      name: "Measurement", title: "Find the measure that matters",
      opening: "Ask what was measured and what the number is being used to claim. Let the reader notice when a second measurement would be needed.",
      transfer: "Ask a partner to finish this thought. “The author measured ___ and concluded ___. To check the connection I would need ___.”",
      readings: [
        {
          id: "read20", lines: "2–4", question: "Height or energy?",
          info: "The text moves from wave height to a percentage of energy absorbed. Those quantities differ. Morris and colleagues found that changes in wave height varied with how long the reef was under water. Their study cannot confirm the story’s percentage.",
          prompt: "Point to the words that describe the measurement. Which words describe a different quantity? What information would connect them?",
          sources: [
            ["Morris and colleagues · Wave height and oyster reefs, NOAA archive","https://repository.library.noaa.gov/view/noaa/42536"]
          ]
        },
        {
          id: "read41", lines: "5–8", question: "What does “nearly half” mean?",
          info: "The passage leaves the sound measure unclear. In a study near southern resident killer whales, researchers reported a 1.2 decibel drop in median broadband noise for the unfiltered data. They calculated a 24% drop in sound intensity. This is a separate example.",
          prompt: "Which result was measured at the listening site? What would you need to know before comparing two different trials?",
          sources: [
            ["Frontiers in Marine Science · Vessel slowdown study","https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2019.00344/full"]
          ]
        },
        {
          id: "read42", lines: "4, 7–9", question: "Does one timing error always mean one mile?",
          info: "A time difference helps estimate longitude. Lines of longitude draw closer toward the poles. The same angular error therefore represents different distances at different latitudes. A voyage result cannot guarantee a fixed distance error everywhere.",
          prompt: "Trace two meridians on a globe. Compare their spacing at the equator and farther north. What changes?",
          sources: [
            ["NOAA Ocean Service · Longitude","https://oceanservice.noaa.gov/facts/longitude.html"],
            ["Smithsonian · Navigation at sea","https://timeandnavigation.si.edu/navigating-at-sea/longitude-problem/solving-longitude-problem/innovation-in-england"]
          ]
        }
      ]
    },
    {
      name: "Explanations", title: "Test another explanation",
      opening: "A good answer can honor what the author says and still leave room for a competing explanation. Ask for one extra observation that could help choose between ideas.",
      transfer: "Try replacing “always” with a condition. Ask which part of the claim the evidence still supports and what would make it less certain.",
      readings: [
        {
          id: "read19", lines: "1–3", question: "Can one narrow ring prove a drought?",
          info: "A narrow ring can suggest a dry year where water limits growth. A cold season can also leave a narrow ring where temperature limits growth. Scientists compare patterns across trees and consider the growing conditions at the site.",
          prompt: "Two places show narrow rings in the same year. What could you check about the weather in each place?",
          sources: [
            ["NOAA National Centers for Environmental Information · Tree rings and climate","https://www.ncei.noaa.gov/news/how-can-tree-rings-teach-us-about-climate"]
          ]
        },
        {
          id: "read38", lines: "3–7", question: "Is a more flexible bridge always safer?",
          info: "The passage uses a dry twig to picture stiffness. Historical bridge failures show why engineers also study how the deck interacts with wind. Very flexible decks can move dangerously. A single property cannot explain the behavior of a bridge.",
          prompt: "What can the model in the reading show that the twig comparison leaves out? Find a line that describes a test.",
          sources: [
            ["Washington State Department of Transportation · Tacoma Narrows lessons","https://www.wsdot.wa.gov/TNBhistory/bridges-failure.htm"]
          ]
        },
        {
          id: "read43", lines: "5–9", question: "Does all the water end up clean?",
          info: "Permeable pavement can store water below a path. A planted channel can slow runoff and filter some pollutants. The passage gives no measurement of water quality at the river or evidence that the park protects an entire watershed in every storm.",
          prompt: "Draw a path for one drop. Where would you compare water quality before and after it moved through the park?",
          sources: [
            ["US Environmental Protection Agency · Types of green infrastructure","https://www.epa.gov/green-infrastructure/types-green-infrastructure"]
          ]
        }
      ]
    },
    {
      name: "Scope", title: "Check how far a claim applies",
      opening: "A story about one place, event or population can show a pattern. Ask which words would need to change before applying it somewhere else.",
      transfer: "Let the reader revise one sentence. Keep the part the evidence supports and name the place, time or group it describes.",
      readings: [
        {
          id: "read40", lines: "2, 4, 6–7", question: "Which monarchs take this route?",
          info: "A journey to cool mountain forests fits the eastern route to Mexico. The National Park Service describes eastern and western migration patterns, including western monarchs that winter along the California coast. The routes and distances can differ.",
          prompt: "Sketch a western route alongside the one in the story. Which parts of the journey might both groups share?",
          sources: [
            ["National Park Service · Monarch migration","https://www.nps.gov/subjects/pollinators/migratingmonarchs.htm"]
          ]
        },
        {
          id: "read44", lines: "4–8", question: "Does a connection prove a benefit?",
          info: "Fungi can link roots. Researchers debate how often those links move carbon between trees and improve seedling survival. Treat the explanation about young trees as a claim to examine.",
          prompt: "Find the step between detecting carbon and showing that a seedling survives. What else could affect its growth?",
          sources: [
            ["University of Alberta · Evidence for fungal networks","https://www.ualberta.ca/en/folio/2023/02/do-trees-really-talk-to-each-other-through-underground-fungal-networks.html"],
            ["Karst and colleagues · Review in Nature Ecology & Evolution","https://www.nature.com/articles/s41559-023-01986-1"]
          ]
        },
        {
          id: "read45", lines: "1, 3, 6–8", question: "Whose account would you seek?",
          info: "Hale Zukas recalled the Rolling Quads seeking accessible curbs in Berkeley in 1969. The movement extended across several years. One local history cannot establish what almost every city sidewalk looked like at the same time.",
          prompt: "Compare the account with the story. Who helped design the change? Whose experience would you want to hear next?",
          sources: [
            ["UC Berkeley · Hale Zukas’s oral history","https://revolution.berkeley.edu/hale-zukas-oral-history-city-berkeleys-first-curb-cuts/"]
          ]
        }
      ]
    }
  ];

  function packetClaimFor(id) {
    for (var i = 0; i < PACKET_CLAIM_PAGES.length; i++) {
      var list = PACKET_CLAIM_PAGES[i].readings;
      for (var j = 0; j < list.length; j++) if (list[j].id === id) return list[j];
    }
    return null;
  }

  function packetSources(parent, entry) {
    entry.sources.forEach(function (source) {
      if (!/^https:\/\//.test(source[1])) return;
      var a = parent.ownerDocument.createElement('a');
      a.textContent = source[0];
      a.href = source[1];
      a.rel = 'noopener noreferrer';
      a.target = '_blank';
      parent.appendChild(a);
    });
  }

  function buildPacketClaimGuide(api) {
    var output = document.implementation.createHTMLDocument('Story Trail | Checking claims with readers');
    function add(parent, tag, cls, text) {
      var el = output.createElement(tag);
      if (cls) el.className = cls;
      if (text) el.textContent = text;
      parent.appendChild(el);
      return el;
    }
    function meta(name, content) {
      var el = add(output.head, 'meta');
      el.setAttribute('name', name);
      el.content = content;
    }
    output.documentElement.lang = 'en';
    output.head.insertBefore(output.createElement('meta'), output.head.firstChild).setAttribute('charset', 'utf-8');
    meta('viewport', 'width=device-width, initial-scale=1');
    meta('referrer', 'no-referrer');
    var csp = add(output.head, 'meta');
    csp.httpEquiv = 'Content-Security-Policy';
    csp.content = "default-src 'none'; style-src 'unsafe-inline'; img-src data:; object-src 'none'; base-uri 'none'; form-action 'none'";
    // Attach print rules only to the saved file. The live teacher page uses external CSS.
    var css = [
      "@page {margin:.45in .5in}",
      "*{box-sizing:border-box}",
      ":root{font:11pt/1.37 \"Segoe UI\",Arial,sans-serif;background:#eeeade;color:#263f39;print-color-adjust:exact;-webkit-print-color-adjust:exact}",
      "body{max-width:820px;margin:0 auto}",
      "section{display:flex;flex-direction:column;min-height:9.78in;padding:30px;margin:20px 0;background:white;border-top:5px solid #176752}",
      "header,footer,.meta{display:flex;gap:.7em 1.1em;align-items:center;justify-content:space-between;flex-wrap:wrap}",
      "header,footer{font-size:9.5pt;line-height:1.3;color:#22594d}",
      "header{padding:10px 0 12px;text-transform:uppercase;font-weight:650;letter-spacing:.04em}",
      "h1,h2,h3,h4,p{margin:0}",
      "h1,h2,h3{font-family:Georgia,serif;line-height:1.15;color:#16463c}",
      "h1,h2{font-size:25pt;letter-spacing:-.65pt}",
      ".opening{margin:8px 0 13px;color:#314d47;font-size:11.5pt;line-height:1.36}",
      "article{border-top:1px solid #9cb7ae;padding:12px 0}",
      ".lead{display:flex;align-items:center;gap:14px}",
      ".scene{border-radius:5px;overflow:hidden;flex:none;width:81px}",
      "svg{display:block;width:100%;height:auto}",
      "article .question{font-size:15.5pt;margin-top:2px;letter-spacing:normal}",
      ".meta{font-size:9.7pt;line-height:1.32;color:#395950;justify-content:flex-start;font-weight:600}",
      ".meta span{color:#80421d;font-weight:700}",
      ".evidence{margin:7px 0 5px}",
      ".prompt{font-weight:600;color:#154e40}",
      ".refs{font-size:9.65pt;line-height:1.29;margin-top:5px;display:flex;gap:.25em 1.35em;flex-wrap:wrap}",
      "a{color:#185078;text-underline-offset:.18em}",
      "a:focus-visible{outline:2px solid #994800;outline-offset:2px}",
      ".transfer{background:#f9f2e3;border-left:4px solid #b16b30;padding:10px 14px;margin:4px 0 11px}",
      ".transfer strong{color:#73411d}",
      "footer{margin-top:auto;border-top:1px solid #aabdb6;padding:8px 0 2px}",
      "@media print{body{max-width:none}:root{background:white}section{padding:0;margin:0}section+section{break-before:page}section>*{flex-shrink:0}article{break-inside:avoid}}",
      "@media screen and (max-width:625px){section{padding:16px}.lead{align-items:flex-start;flex-direction:column;gap:.45em}.meta{gap:0 1em}.scene{width:112px}.refs{gap:1.1em;margin-top:.8em}article{padding:1.1em 0}.opening{font-size:11.5pt}}"
    ].join('\n');
    var main = add(output.body, 'main');
    PACKET_CLAIM_PAGES.forEach(function (page, i) {
      var section = add(main, 'section'), header = add(section, 'header');
      section.setAttribute('aria-labelledby', 'page-' + i);
      add(header, 'span', '', 'Story Trail \u00a0 / \u00a0 Checking claims');
      add(header, 'span', '', page.name);
      add(section, i ? 'h2' : 'h1', '', page.title).id = 'page-' + i;
      add(section, 'p', 'opening', page.opening);
      page.readings.forEach(function (entry) {
        var task = api.listeningTask(entry.id), pos = api.READ_PASSAGE_META[entry.id];
        var article = add(section, 'article'), lead = add(article, 'div', 'lead');
        var picture = packetPicture(api, task);
        if (picture) {
          var scene = add(lead, 'div', 'scene');
          scene.setAttribute('aria-hidden', 'true');
          scene.appendChild(output.importNode(picture, true));
        }
        var label = add(lead, 'div'), info = add(label, 'div', 'meta');
        add(info, 'span', '', 'Book ' + pos.bookNumber + ' · Reading ' + pos.readingNumber + ' · Lines ' + entry.lines);
        info.appendChild(output.createTextNode(task.title));
        add(label, i ? 'h3' : 'h2', 'question', entry.question);
        add(article, 'p', 'evidence', entry.info);
        add(article, 'p', 'prompt', entry.prompt);
        packetSources(add(article, 'div', 'refs'), entry);
      });
      var next = add(add(section, 'div', 'transfer'), 'p');
      add(next, 'strong', '', 'Try another text \u00a0 ');
      next.appendChild(output.createTextNode(page.transfer));
      var footer = add(section, 'footer');
      add(footer, 'span', '', 'For teachers \u00a0 / \u00a0 The blue links open online sources in a new tab.');
      add(footer, 'span', '', (i + 1) + ' of ' + PACKET_CLAIM_PAGES.length);
    });
    // The detached document still inherits the editor's inline-style restrictions.
    var markup = new window.XMLSerializer().serializeToString(output.documentElement);
    return '<!doctype html>' + markup.replace('</head>', function () {
      return '<style>' + css + '</style></head>';
    });
  }

  // Deliberately take only the built-in library, never a teacher's assignments or private drafts.
  function buildStoryPacketPlanner(api) {
    var sections = [];
    var pairs = api.READING_PAIRS.map(planFor).sort(byLength);
    var comparison = Object.create(null);
    pairs.forEach(function (pair) {
      pair.readings.forEach(function (reading) {
        if (!comparison[reading.id]) comparison[reading.id] = pair.key;
      });
    });
    function esc(value) {
      return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }
    function page(label, title, intro, content) {
      sections.push({ label: label, title: title, intro: intro, content: content });
    }
    function planFor(item) { return api.readingPacketPlan(item.key); }
    function titles(plan, separator) {
      return plan.readings.map(function (reading) {
        return '<a href="#list-' + reading.id + '">' + esc(reading.title) + '</a>';
      }).join(separator);
    }
    function heading(plan) {
      return '<h3>' + esc(plan.title) + ' <span class="pace">' + plan.words + ' words</span></h3>';
    }
    function cover(id) {
      var picture = packetPicture(api, api.listeningTask(id));
      return picture ? new window.XMLSerializer().serializeToString(picture) : '';
    }
    var routes = api.STORY_PACKET_STARTERS.map(planFor).map(function (plan) {
      return '<article class="route"><div>' + cover(plan.readings[0].id) + '</div><div>' +
        heading(plan) + '<p class="texts">' + titles(plan, ' &nbsp; › &nbsp; ') + '</p>' +
        '<p class="prompt">' + esc(plan.prompt) + '</p></div></article>';
    });
    page('Planning a lesson', 'Choose a story packet',
      'Start with the question you want readers to explore. Each packet includes three illustrated readings, recorded narration, nine evidence questions and a comparison.',
      routes.join('') +
      '<p class="note"><b>Build your own.</b> In Story Trail, open <b>Build a story packet</b>. Search by title or topic, filter by question focus and add one to five readings. Check the evidence and preview the first question before sharing.</p>' +
      '<div class="steps"><p><b>Reading lists</b>Select a title to find its book number, skills and vocabulary.</p>' +
      '<p><b>Suggested pairs</b>Pick two readings that invite a useful comparison.</p>' +
      '<p><b>Conversation notes</b>Keep a brief record of how a reader explained a clue.</p></div>');

    var focus = {
      detail: 'Detail', cause: 'Cause and effect', infer: 'Inference', sequence: 'Sequence',
      meaning: 'Word meaning', evidence: 'Evidence', main: 'Main idea'
    };
    var readings = packetCatalog(api).map(function (reading) {
      var task = reading.task, id = reading.id, lines = reading.lines;
      var bank = api.collectPassageGlossaryEntries(lines, 5, id);
      var counts = Object.create(null);
      (task.data.coaching || []).forEach(function (cue) {
        counts[cue[0]] = (counts[cue[0]] || 0) + 1;
      });
      var skills = Object.keys(counts).map(function (name) {
        return esc(focus[name] || api.READING_SKILLS[name]) + (counts[name] > 1 ? ' ×' + counts[name] : '');
      });
      return { id: id, title: reading.title, band: reading.band, words: reading.words,
        skills: skills.join(' · '), bank: bank.map(function (entry) { return esc(entry.word); }).join(', ') };
    });
    function byLength(a, b) { return a.words - b.words || a.title.localeCompare(b.title); }
    function range(items) { return items[0].words + '–' + items[items.length - 1].words + ' words'; }
    function band(id, title, intro, tip) {
      var list = readings.filter(function (item) { return item.band === id; });
      var bookNumber = READING_BOOKS.map(function (book) { return book.key; }).indexOf(id) + 1;
      for (var i = 0; i < list.length; i += 15) {
        var group = list.slice(i, i + 15);
        var rows = group.map(function (item, position) {
          var link = comparison[item.id];
          var name = link ? '<a href="#pair-' + link + '">' + esc(item.title) + '</a>' : esc(item.title);
          return '<tr id="list-' + item.id + '" tabindex="-1"><td>' + (i + position + 1) +
            '</td><th scope="row">' + name + '</th><td>' + item.words + '</td>' +
            '<td>' + item.skills + '</td><td>' + item.bank + '</td></tr>';
        }).join('');
        page('Book ' + bookNumber + ' · ' + group.length + ' readings · ' + range(group), title, intro,
          '<div class="shelf" role="region" aria-label="' + title + ' by word count" tabindex="0">' +
          '<table aria-label="Reading titles, word counts and question focus"><colgroup><col class="number"><col class="title"><col class="words"><col class="skill"><col class="bank"></colgroup>' +
          '<thead><tr><th scope="col">No.</th><th scope="col">Title</th><th scope="col">Words</th><th scope="col">Question focus</th>' +
          '<th scope="col">Words to preview</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
          '<p class="band-caption">Select a title to see a suggested pair. <b>Detail ×2</b> means two of the three questions ask about a detail.</p><p class="note">' + tip + '</p>');
      }
    }
    band('early', 'Early readings',
      'Start with a character, action or detail a reader can point to. Read one line together, pause and let the reader choose what to show next.',
      'Try <b>Pip and the big tan map</b> for a short reading. Use <b>Lanterns in the night</b> to ask how you know a signal has been answered.');
    band('growing', 'Growing readings',
      'Look for a process or a change. Ask what happened first, what caused the change and which words make that connection clear.',
      'Try <b>The trail builders</b> (Book 3, reading 1) before <b>Bridges that bend with the wind</b>. Both teams face a crossing problem and choose different materials.');
    band('fluent', 'Fluent readings',
      'Some short texts are dense with academic language. Introduce one unfamiliar word and ask what the text lets the reader conclude.',
      'In <b>Libraries without late fines</b>, ask what each source contributes and what remains unknown. Treat the figures as examples for reading practice.');

    for (var i = 0; i < pairs.length; i += 12) {
      var group = pairs.slice(i, i + 12);
      var cards = group.map(function (pair) {
        return '<li id="pair-' + pair.key + '" tabindex="-1">' + heading(pair) + '<p class="titles">' + titles(pair, ' + ') +
          '</p><p>' + esc(pair.prompt) + '</p></li>';
      });
      page('Two readings · ' + range(group), i ? 'Compare across topics' : 'Read two stories together',
        i ? 'Let a reader choose which text to revisit. Invite them to show one clue from each and explain what the two clues help them understand.' :
          'Find either title in the packet builder and choose <b>Use this pair</b>. Start with the discussion question. Each word count combines both readings.',
        '<ul class="double">' + cards.join('') + '</ul>');
    }
    function conversation(n) {
      var questions = ['What words did the reader choose? Include the line number.',
        'How did they connect that clue to the question?', 'What did they do independently? What helped?',
        'What could they try in a different reading?'];
      return '<article class="conf"><h3>Reading conversation ' + n + '</h3>' +
        '<div class="info"><span>Title ___________________________________</span><span>Question _____</span><span>Date ____________</span></div>' +
        '<div class="modes">Response &nbsp; □ Pointed &nbsp; □ Signed &nbsp; □ Spoke &nbsp; □ Drew &nbsp; □ Wrote &nbsp; □ Other ______________</div>' +
        questions.map(function (q) { return '<p class="line-label">' + q + '</p><div class="rule"></div>'; }).join('') + '</article>';
    }
    page('Reusable notes', 'Listen for the reasoning',
      'Ask “Which words helped you decide?” Let the reader point, sign, say, draw or write. If they repeat a line, try “I think ___ because the text says ___.” Wait before offering a cue.',
      conversation(1) + conversation(2) + '<p class="checklist">Use the explanation to plan the next reading. Keep notes with the reader or teacher.</p>');
    var pages = sections.map(function (section, index) {
      var h = index ? 'h2' : 'h1';
      return '<section class="sheet"><header><div class="kicker"><span>Story Trail &nbsp; / &nbsp; AlloFlow</span><span>' +
        esc(section.label) + '</span></div><' + h + '>' + esc(section.title) + '</' + h +
        '><p class="intro">' + section.intro + '</p></header>' + section.content +
        '<footer class="folio"><span>Story packet planner &nbsp; · &nbsp; ' + esc(section.label) + '</span><span>' +
        (index + 1) + ' &nbsp; / &nbsp; ' + sections.length + '</span></footer></section>';
    });
    var css = [
      "@page{margin:.44in .48in}",
      "*{box-sizing:border-box}",
      ":root{font:11pt/1.36 'Segoe UI',Arial,sans-serif;color:#1c3631;background:#eeece2}",
      "body{overflow-wrap:break-word;margin:0 auto;max-width:790px} .sheet{margin:26px 0;background:white;padding:28px;border-top:5px solid #156754;display:flex;flex-direction:column}",
      "h1,h2,h3,p,ol,ul,dd,dt{margin:0}",
      "h1,h2,h3{font-family:Georgia,serif;line-height:1.1;color:#123f36}",
      "h1,h2{font-size:27pt;letter-spacing:-.55pt}",
      "h3{font-size:15pt}",
      ".kicker,.folio{display:flex;align-items:center;justify-content:space-between;font-weight:700;font-size:9pt;color:#225d52;letter-spacing:.65pt}",
      ".kicker{padding:10px 0 13px;text-transform:uppercase}",
      ".folio{margin-top:auto;padding-top:7px;border-top:1px solid #a9bcb2;letter-spacing:.1pt;font-weight:500}",
      ".intro{font-size:11.4pt;line-height:1.38;margin:9px 0 13px;color:#2e4841}",
      "b{color:#154e42}",
      ".note{background:#f9f3e5;padding:10px 14px;border-left:4px solid #b5782d}",
      ".route{display:grid;grid-template-columns:184px auto;align-items:center;gap:17px;border-top:1px solid #c9d5ca;padding:16px 0}",
      "svg{max-width:100%}.route svg{display:block;width:100%;height:auto;border-radius:8px;border:1px solid #cfcebe}",
      ".route h3{display:flex;align-items:baseline;justify-content:space-between;gap:6px;font-size:16pt}",
      ".pace{font:600 10pt/1.2 'Segoe UI',Arial,sans-serif;color:#71451b}",
      ".route .texts{color:#314f45;font-size:10.25pt;margin:6px 0}",
      ".route .prompt{font-weight:600}",
      ".steps{margin:14px 0 18px;display:flex;gap:18px;font-size:10.4pt}",
      ".steps p{flex:1}.steps b{display:block;margin-bottom:3px}",
      "table{border-collapse:collapse;width:100%;table-layout:fixed;font-size:10.35pt;line-height:1.26;margin-top:6px}",
      "col.number{width:6%}col.title{width:29%}col.words{width:10%}col.skill{width:27%}col.bank{width:28%}",
      "a{color:inherit;text-underline-offset:.18em}a:focus-visible,:target{outline:3px solid #99531d;outline-offset:-2px}",
      "@media print{a{text-decoration:none}:target,:focus{outline:0}}",
      "th,td{padding:3px 6px;text-align:left;vertical-align:middle;border-bottom:1px solid #ccd7cf;overflow-wrap:break-word}",
      "thead th{color:#fff;background:#1c5e50;font-weight:650;font-size:10pt}",
      "tbody th{font-weight:650;color:#143f35}tbody tr{height:.395in}",
      "tbody tr:nth-child(even){background:#f4f8f5}",
      "tr>:first-child,tr>:nth-child(3){text-align:center;font-variant-numeric:tabular-nums}",
      ".band-caption{margin:11px 0 10px;font-size:10.4pt}",
      ".double{display:grid;grid-template-columns:1fr 1fr;column-gap:20px;row-gap:4px;list-style:none;padding:0;font-size:10.3pt;line-height:1.28}",
      ".double li{border-top:1px solid #9fb9ab;min-height:1.13in;padding:9px 0 8px;break-inside:avoid}",
      ".double h3{font-size:12.9pt;display:flex;gap:10px;justify-content:space-between;align-items:baseline}",
      ".double .pace{font-size:9.4pt;white-space:nowrap}",
      ".titles{font-size:9.95pt;margin:5px 0 3px;font-weight:600;color:#26594d}",
      ".conf{border:1.5px solid #b1c3b9;margin-top:12px;padding:12px 14px;border-radius:8px}",
      ".conf h3{font-size:13.4pt}",
      ".conf .info{font-size:10.6pt;margin:9px 0 5px;display:flex;justify-content:space-between}",
      ".conf .modes{padding:7px 9px;font-size:10pt;background:#f4f8f5}",
      ".conf .line-label{display:block;font-size:10.35pt;color:#234f44;font-weight:650;margin-top:9px}",
      ".rule{height:28px;border-bottom:1px solid #91ada3}",
      ".checklist{margin-top:14px;font-size:10.35pt}",
      "@media print{",
      ":root{background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}",
      "body{max-width:none}.sheet{padding:0;margin:0;min-height:9.8in}.sheet>*{flex-shrink:0}.sheet .note,.sheet .checklist{margin-bottom:10px}",
      ".sheet+.sheet{break-before:page}.shelf{overflow:visible}",
      "}",
      "@media screen and (max-width:570px){",
      ".sheet{padding:13px}.route,.double{grid-template-columns:1fr}.route svg{max-width:300px}",
      "table{font-size:10pt;min-width:620px}.shelf{overflow:auto}.kicker,.info,.folio{flex-wrap:wrap;gap:.5em}.conf{padding:12px}.info span{overflow-wrap:anywhere}.route h3,.double h3{flex-wrap:wrap}",
      ".steps{display:block}.steps p+p{margin-top:13px}",
      "}"
    ].join('\n');
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; object-src \'none\'; base-uri \'none\'; form-action \'none\'">' +
      '<title>Story packet planner · AlloFlow</title><style>' + css + '</style></head><body><main>' + pages.join('') + '</main></body></html>';
  }

  // Optional spoken rephrasings for teachers, keyed by reading ID and printed
  // question number. The student's question, recording and evidence stay paired.
  var SHORT_QUESTION_PROMPTS = {
    read12: { 2: 'When did the kite fly high?', 3: 'What shows Kate and Dave had fun?' },
    read4: { 1: 'What helps the seed get bigger?', 2: 'What holds the plant in place?', 3: 'What kind of flower opens?' },
    read1: { 2: 'How did the splash change the water?' },
    read5: { 1: 'When do the beetles climb?', 2: 'How does the second firefly answer?', 3: 'Why do fireflies flash?' },
    read35: { 3: 'Where did Maya put her drawing?' },
    read14: { 2: 'How does the keeper use light?' },
    read15: { 2: 'How do planets look from the dome?' },
    read29: { 2: 'What does the designer do as others play?' },
    read3: { 2: 'What makes the glacier move?' },
    read37: { 1: 'How are the grains like “liquid sandpaper”?', 3: 'What widens canyon cracks in winter?' },
    read9: { 1: 'What helps the owl fly quietly?' },
    read8: { 1: 'The sun warms the lake. What happens next?', 3: 'How does the water get back where it started?' },
    read45: { 2: 'Who used the ramps? Why was that surprising?' }
  };

  function createReadingPacketBuilder(api, listening, onPreview) {
    function get(id) { return document.getElementById('st-packet-' + id); }
    var panel = get('builder');
    if (!panel || !listening || !api.readingPacketPlan) return null;
    var search = get('search'), band = get('band'), pick = get('pick'), sample = get('sample');
    var skill = get('skill'), skills = api.READING_SKILLS || {};
    Object.keys(skills).forEach(function (id) {
      if (skill) add(skill, 'option', skills[id]).value = id;
    });
    if (skill && !Object.keys(skills).length) skill.parentNode.hidden = true;
    var addBtn = get('add'), list = get('list'), note = get('note'), library = null;
    var ids = [], lastKey = null, previousChoice = null;
    // Keep a family's download choice separate from the shared language
    // preference on this teacher device. "Auto" follows the teacher setting.
    var language = get('language'), setupLang = document.getElementById('st-home-lang');
    var directions = api.PACKET_DIRECTIONS || {};
    function packetLanguage() {
      var code = language && language.value !== 'auto' ? language.value : setupLang && setupLang.value;
      return Object.prototype.hasOwnProperty.call(directions, code) ? code : '';
    }
    function showLanguage() {
      if (!language || !setupLang || !api.HOME_ENCOURAGEMENT) return;
      var code = packetLanguage(), line = get('language-preview'), pack = api.HOME_ENCOURAGEMENT[code];
      var setting = api.HOME_ENCOURAGEMENT[setupLang.value];
      language.options[0].textContent = 'Use teacher setting · ' + (setting ? setting.label : 'English');
      get('language-name').textContent = pack ? pack.label : 'English';
      line.hidden = !code;
      line.lang = code || 'en';
      line.dir = pack && pack.dir === 'rtl' ? 'rtl' : 'ltr';
      line.textContent = code ? directions[code] : '';
    }
    if (language && setupLang && api.HOME_ENCOURAGEMENT) {
      Array.prototype.forEach.call(setupLang.options, function (option) {
        if (!option.value || directions[option.value]) language.appendChild(option.cloneNode(true));
      });
      language.value = 'auto';
      language.addEventListener('change', showLanguage);
      showLanguage();
    }
    function add(parent, tag, text, cls) {
      var el = document.createElement(tag);
      if (text) el.textContent = text;
      if (cls) el.className = cls;
      parent.appendChild(el);
      return el;
    }
    function button(parent, label, fn, aria) {
      var btn = add(parent, 'button', label, 'btn btn-small');
      btn.type = 'button';
      if (aria) btn.setAttribute('aria-label', aria);
      btn.addEventListener('click', fn);
      return btn;
    }
    function updateAddButton() {
      var included = ids.indexOf(pick.value) >= 0, full = ids.length >= api.MAX_PACKET_READS;
      addBtn.disabled = included || full || !pick.value;
      addBtn.textContent = included ? 'Already in packet' : full ? 'Packet full · remove a reading to add one' : 'Add to packet';
    }
    function showPairs() {
      var panel = get('pairs'), selected = ids[0] || pick.value;
      if (!panel) return;
      panel.textContent = '';
      panel.hidden = true;
      if (ids.length > 1 || !selected) return;
      (api.READING_PAIRS || []).forEach(function (pair) {
        var two = api.readingPacketIds(pair.key);
        if (two.indexOf(selected) < 0) return;
        var other = two[0] === selected ? two[1] : two[0];
        var companion = api.listeningTask(other), plan = api.readingPacketPlan(pair.key);
        if (panel.hidden) {
          panel.hidden = false;
          add(panel, 'h4', 'Pair with “' + api.listeningTask(selected).title + '”');
        }
        var row = add(panel, 'div', '', 'st-pair-card');
        var top = add(row, 'div', '', 'st-pair-top');
        var frame = api.readingFrame(document, companion, api.coverLine(companion.data.picture));
        if (frame && frame.svg) {
          frame.still();
          frame.svg.setAttribute('aria-hidden', 'true');
          top.appendChild(frame.svg);
        }
        var title = add(top, 'div');
        button(title, companion.title, function () { inspect(other); }, 'Preview ' + companion.title).className = 'st-packet-inspect';
        add(title, 'span', api.READ_PASSAGE_META[other].bandLabel + ' · ' + plan.words + ' words together', 'hint');
        add(row, 'p', pair.prompt);
        var use = button(row, ids.length ? 'Add this reading' : 'Use this pair', function () {
          commit([selected, other]);
          clearFilters(selected);
          get('heading').focus();
          note.textContent = 'Added the pair. You can change the order or add more readings.';
        });
        use.setAttribute('data-st-use-pair', other);
        use.setAttribute('aria-label', use.textContent + ' · ' + pair.title);
      });
    }
    function showMix(plan) {
      var mix = get('mix');
      if (!mix) return;
      var counts = Object.create(null), labels = mix.querySelector('ul');
      labels.textContent = '';
      if (plan) ids.forEach(function (id) {
        (api.listeningTask(id).data.coaching || []).forEach(function (cue) {
          counts[cue[0]] = (counts[cue[0]] || 0) + 1;
        });
      });
      var keys = Object.keys(counts);
      mix.hidden = !keys.length;
      mix.querySelector('summary').textContent = 'Question mix · ' + keys.length + (keys.length === 1 ? ' skill' : ' skills');
      keys.forEach(function (key) { add(labels, 'li', skills[key] + ' · ' + counts[key]); });
      if (plan) add(labels, 'li', 'Optional big ideas · ' + ids.length);
    }
    var compareWording = false, reviewing = false;
    function normalizeSearch(s) {
      return s.toLowerCase().replace(/[’‘]/g, "'").replace(/[‐‑–—]/g, '-').replace(/\s+/g, ' ').trim();
    }
    function showSample() {
      var previous = sample.querySelector('details');
      if (previous) reviewing = previous.open;
      sample.textContent = '';
      updateAddButton();
      showPairs();
      var task = api.listeningTask(pick.value);
      if (!task) return;
      var sentences = api.passageSentencesOf(task), meta = api.READ_PASSAGE_META[task.id];
      var picture = packetPicture(api, task);
      if (picture) sample.appendChild(picture);
      add(sample, 'h4', task.title);
      var unit = api.readingUnit(task.id);
      add(sample, 'p', meta.bandLabel + ' · ' + meta.sub.replace('sentences', unit + 's'), 'hint');
      var simpler = api.SIMPLE_READ_SENTENCES[task.id];
      var term = normalizeSearch(search.value);
      function hit(lines) {
        return term && lines.find(function (s) { return normalizeSearch(s).indexOf(term) >= 0; });
      }
      var originalHit = hit(sentences), simplerHit = !originalHit && hit(simpler);
      add(sample, 'p', (simplerHit ? 'Simpler wording · ' : '') + (originalHit || simplerHit || sentences[0]), 'st-packet-excerpt');
      var fold = add(sample, 'details');
      if (reviewing) fold.open = true;
      add(fold, 'summary', 'Read the text and check the questions');
      var prompts = task.data.teacherPrompts || [];
      if (prompts[0]) add(fold, 'p', 'Before reading · ' + prompts[0]);
      if (task.data.sourceNote) add(fold, 'p', task.data.sourceNote, 'hint');
      var shorterPrompts = SHORT_QUESTION_PROMPTS[task.id], promptRows = [];
      var compare = button(fold, 'Compare wording', function () {
        compareWording = compare.getAttribute('aria-pressed') !== 'true';
        showWording(compareWording);
      });
      compare.setAttribute('data-st-compare-wording', '1');
      var comparisonNote = add(fold, 'p', api.passageWordCount(sentences) + ' words in the original · ' +
        api.passageWordCount(simpler) + ' in simpler wording', 'hint');
      var askNote = shorterPrompts ? add(comparisonNote, 'span') : null;
      var lines = add(fold, 'ol');
      var terms = add(fold, 'div');
      function wordHelp(text, caption) {
        var entries = api.collectPassageGlossaryEntries(text, 5, task.id);
        if (entries.length) add(terms, 'p', caption + entries.map(function (entry) { return entry.word; }).join(', ') + '.');
      }
      function showWording(both) {
        compare.setAttribute('aria-pressed', String(both));
        if (askNote) askNote.textContent = both
          ? '. Shorter questions are for you to ask. The student copy keeps the original questions.'
          : '. Compare wording to see shorter questions you can ask aloud.';
        promptRows.forEach(function (row) { row.hidden = !both; });
        lines.textContent = terms.textContent = '';
        sentences.forEach(function (s, i) {
          var row = add(lines, 'li', s);
          if (both) {
            var alternate = add(row, 'span', '', 'st-packet-alternate');
            add(alternate, 'strong', 'Simpler · ');
            alternate.appendChild(document.createTextNode(simpler[i]));
          }
        });
        wordHelp(sentences, both ? 'Original word help · ' : 'Word help includes ');
        if (both) wordHelp(simpler, 'Simpler word help · ');
      }
      task.data.questions.forEach(function (q, index) {
        var cue = task.data.coaching && task.data.coaching[index];
        var target = cue && skill && skill.value === cue[0];
        var item = add(fold, 'p', q[1] + ' ', target ? 'st-packet-target' : '');
        var support = api.packetClue(task.data, index, unit);
        add(item, 'strong', (unit === 'line' ? 'Line ' : 'Sentence ') + (q[0] + 1) +
          (support.other ? '. ' + support.other : ''));
        if (shorterPrompts && shorterPrompts[index + 1]) {
          var row = add(item, 'span');
          row.setAttribute('data-st-ask-aloud', String(index + 1));
          var spoken = add(row, 'span', '', 'st-packet-coach');
          add(spoken, 'strong', 'Ask aloud · ');
          spoken.appendChild(document.createTextNode(shorterPrompts[index + 1]));
          promptRows.push(row);
        }
        if (cue) add(item, 'span', skills[cue[0]] + ' · ' + cue[1], 'st-packet-coach');
        Object.keys(support.related || {}).forEach(function (line) {
          add(item, 'span', 'If the reader tries ' + unit + ' ' + line + ' · ' + support.related[line], 'st-packet-coach');
        });
        add(item, 'span', 'One way to explain it · ' + support.answer, 'st-packet-coach');
      });
      showWording(compareWording || !!simplerHit);
      add(fold, 'p', task.data.packetRetell || task.data.retell);
      if (task.data.bigIdea && task.data.ideaModel) {
        var model = task.data.ideaModel;
        var idea = add(fold, 'p', '');
        add(idea, 'strong', 'Big idea · ' + task.data.bigIdea);
        add(idea, 'span', 'One possibility from ' + unit + 's ' + model[0] + ' and ' + model[1] + ' · ' + model[2], 'st-packet-coach');
      }
      if (prompts[1]) add(fold, 'p', 'Try next · ' + prompts[1]);
      var entry = packetClaimFor(task.id);
      if (entry) {
        var check = add(fold, 'div', '', 'st-packet-claim');
        add(check, 'strong', 'Check the claim · Lines ' + entry.lines);
        add(check, 'p', entry.question + ' ' + entry.info);
        add(check, 'p', entry.prompt);
        add(check, 'span', 'Teacher references open online in a new tab.', 'hint');
        packetSources(check, entry);
      }
    }
    function filter(wanted) {
      if (!library) library = api.listeningIds('read-all').map(function (id) {
        var task = api.listeningTask(id), meta = api.READ_PASSAGE_META[id];
        var text = api.passageSentencesOf(task).join(' ');
        return { id: id, band: meta.band, label: task.title + ' · ' + api.passageWordCount(text) + ' words',
          skills: (task.data.coaching || []).map(function (entry) { return entry[0]; }),
          haystack: normalizeSearch(task.title + ' ' + meta.sub + ' ' + text + ' ' + api.SIMPLE_READ_SENTENCES[id].join(' ')) };
      });
      var query = normalizeSearch(search.value), prev = wanted || pick.value;
      pick.textContent = '';
      library.forEach(function (row) {
        if ((!band.value || row.band === band.value) && (!skill || !skill.value || row.skills.indexOf(skill.value) >= 0) &&
            row.haystack.indexOf(query) >= 0) {
          add(pick, 'option', row.label).value = row.id;
        }
      });
      var count = pick.options.length;
      pick.disabled = !count;
      if (count) {
        pick.value = prev;
        if (!pick.value) pick.selectedIndex = 0;
      }
      get('results').textContent = count ? count + ' of ' + library.length + ' readings' : 'No matches. Try a shorter word or another level.';
      get('reset').hidden = !query && !band.value && !(skill && skill.value);
      showSample();
    }
    function clearFilters(id) {
      search.value = '';
      band.value = '';
      if (skill) skill.value = '';
      filter(id);
    }
    function inspect(id) {
      clearFilters(id);
      pick.focus();
    }
    function commit(next, focusIndex, action) {
      var key = next.length ? api.readingPacketChoice(next) : '';
      if (next.length && !key) return;
      var before = listening.value;
      if (before === key) return;
      setChoice(key);
      listening.dispatchEvent(new window.Event('change', { bubbles: true }));
      previousChoice = before;
      get('undo').hidden = false;
      if (focusIndex != null) {
        var target = list.children[Math.min(focusIndex, next.length - 1)];
        var move = target && target.querySelector('[data-st-packet-move="' + action + '"]:not(:disabled)');
        (move || (target && target.querySelector('button')) || pick).focus();
      }
    }
    function setChoice(key) {
      var plan = api.readingPacketPlan(key), opt = listening.querySelector('[data-st-packet-option]');
      if (plan) {
        if (!opt) {
          opt = document.createElement('option');
          opt.setAttribute('data-st-packet-option', '1');
          listening.insertBefore(opt, listening.options[1]);
        }
        opt.value = key;
        opt.textContent = 'Story packet · ' + api.listeningBundleLabel(key);
      } else if (opt) opt.remove();
      listening.value = key;
      sync();
    }
    function sync() {
      showLanguage();
      var key = listening.value;
      if (key === lastKey) return;
      lastKey = key;
      previousChoice = null;
      get('undo').hidden = true;
      ids = api.readingPacketIds(key);
      var plan = api.readingPacketPlan(key);
      note.textContent = '';
      get('count').textContent = plan ? ' · ' + plan.title + ' (' + ids.length + ')' : '';
      get('heading').textContent = plan ? plan.title : 'Your packet';
      get('jump').hidden = !plan;
      get('jump').textContent = 'Review & share (' + ids.length + ') ↓';
      get('actions').hidden = !plan;
      get('prompt').hidden = !plan;
      get('prompt').textContent = plan ? plan.prompt : '';
      get('summary').textContent = plan ? (ids.length + ' of ' + api.MAX_PACKET_READS + ' readings · ' + plan.questions + ' questions · ' +
        plan.words + ' words in the original · ' + api.readingPacketPlan(key, true).words + ' in simpler wording')
        : 'Pick a ready-made packet or add a reading from the library.';
      showPairs();
      showMix(plan);
      Array.prototype.forEach.call(get('starters').children, function (b) {
        b.setAttribute('aria-pressed', String(!!plan && b.getAttribute('data-st-packet-starter') === plan.starterKey));
      });
      list.textContent = '';
      if (plan) plan.readings.forEach(function (r, i) {
        var row = add(list, 'li');
        row.setAttribute('data-st-packet-id', r.id);
        var name = add(row, 'div');
        button(name, r.title, function () { inspect(r.id); }, 'Preview ' + r.title).className = 'st-packet-inspect';
        var meta = api.READ_PASSAGE_META[r.id];
        var ref = meta.readingNumber ? ' · Book ' + meta.bookNumber + ', reading ' + meta.readingNumber : '';
        add(name, 'span', meta.bandLabel + ' · ' + r.words + ' words' + ref, 'hint');
        var tools = add(row, 'div', '', 'st-packet-move');
        [-1, 1].forEach(function (delta) {
          var dest = i + delta, dir = delta < 0 ? 'up' : 'down';
          var move = button(tools, delta < 0 ? '↑' : '↓', function () {
            var next = ids.slice();
            next.splice(i, 1);
            next.splice(dest, 0, r.id);
            commit(next, dest, dir);
            note.textContent = r.title + ' moved to position ' + (dest + 1) + '.';
          }, 'Move ' + r.title + ' ' + dir);
          move.setAttribute('data-st-packet-move', dir);
          move.disabled = dest < 0 || dest >= ids.length;
        });
        button(tools, 'Remove', function () {
          commit(ids.filter(function (id) { return id !== r.id; }), i, 'remove');
          note.textContent = 'Removed ' + r.title + '.';
        }, 'Remove ' + r.title).setAttribute('data-st-packet-move', 'remove');
      });
      updateAddButton();
    }
    api.STORY_PACKET_STARTERS.forEach(function (s) {
      var b = button(get('starters'), s.title, function () {
        commit(api.readingPacketIds(s.key));
        clearFilters(ids[0]);
      });
      b.setAttribute('data-st-packet-starter', s.key);
      var texts = api.readingPacketPlan(s.key).readings;
      add(b, 'span', texts.every(function (r) { return r.band === texts[0].band; }) ? api.READ_PASSAGE_META[texts[0].id].bandLabel : 'Mixed levels');
    });
    panel.addEventListener('toggle', function () { if (panel.open && !library) filter(ids[0]); });
    search.addEventListener('input', function () { filter(); });
    band.addEventListener('change', function () { filter(); });
    if (skill) skill.addEventListener('change', function () { filter(); });
    pick.addEventListener('change', showSample);
    get('reset').addEventListener('click', function () { inspect(''); });
    addBtn.addEventListener('click', function () {
      var id = pick.value;
      commit(ids.concat(id));
      note.textContent = 'Added ' + api.listeningTask(id).title + '.';
      if (ids.length >= api.MAX_PACKET_READS) get('preview').focus();
      else pick.focus();
    });
    get('clear').addEventListener('click', function () { commit([], 0); });
    get('undo').addEventListener('click', function () {
      if (previousChoice === null) return;
      setChoice(previousChoice);
      listening.dispatchEvent(new window.Event('change', { bubbles: true }));
      if (ids.length) clearFilters(ids[0]);
      get('heading').focus();
      note.textContent = 'Restored the previous selection.';
    });
    get('jump').addEventListener('click', function () {
      var heading = get('heading');
      heading.focus({ preventScroll: true });
      if (heading.scrollIntoView) heading.scrollIntoView({ block: 'start' });
    });
    var volume = get('volume');
    if (volume) {
      READING_BOOKS.forEach(function (item, index) {
        add(volume, 'option', 'Book ' + (index + 1) + ' · ' + item.band).value = item.key;
      });
      var bookStatus = get('book-status'), groups = get('groups'), catalog = null;
      var shortBook = get('book-simple');
      function showBook() {
        bookStatus.textContent = '';
        var choice = READING_BOOKS[volume.selectedIndex];
        if (!choice) return;
        if (!catalog) catalog = packetCatalog(api, shortBook.checked);
        var rows = catalog.filter(function (item) { return item.band === choice.key; });
        var name = get('book-name');
        name.textContent = choice.name;
        groups.textContent = '';
        if (!rows.length) return;
        var lengths = rows.map(function (item) { return item.words; });
        add(name, 'span', rows.length + ' readings · ' + Math.min.apply(null, lengths) + '–' + Math.max.apply(null, lengths) + ' words each');
        function showPart(part, first) {
          var box = add(groups, 'section'), range = (first + 1) + '–' + (first + part.length);
          var use = button(box, 'Use readings ' + range, function () {
            commit(part.map(function (row) { return row.id; }));
            clearFilters(ids[0]);
            get('heading').focus();
            note.textContent = 'Selected ' + choice.name + ', readings ' + range + '. Preview or download your packet.';
          });
          use.setAttribute('data-st-book-group', first + 1);
          var titles = add(box, 'ol');
          titles.start = first + 1;
          part.forEach(function (row) { add(titles, 'li', row.title); });
        }
        for (var i = 0; i < rows.length; i += api.MAX_PACKET_READS) {
          showPart(rows.slice(i, i + api.MAX_PACKET_READS), i);
        }
      }
      volume.addEventListener('change', showBook);
      shortBook.addEventListener('change', function () { catalog = null; showBook(); });
      get('books').addEventListener('toggle', function () {
        if (this.open && this.isConnected && typeof document !== 'undefined' && !catalog) showBook();
      });
      ['student', 'large', 'teacher'].forEach(function (edition) {
        get('book-' + edition).addEventListener('click', function () {
          var choice = volume.selectedIndex;
          try {
            var book = buildReadingBook(api, choice, edition, shortBook.checked);
            if (book && downloadText('Story-Trail-Book-' + (choice + 1) + '-' + edition + (shortBook.checked ? '-shorter' : '') + '.html', book.html, 'text/html;charset=utf-8')) {
              bookStatus.textContent = 'Saved ' + book.title + '. Open the file to select a reading or print. ' +
                (edition === 'teacher' ? 'Keep the answers with the teacher.' : 'Check the page breaks in print preview.');
              return;
            }
          } catch (_) {}
          bookStatus.textContent = 'This book could not download. Try a smaller packet using Student pages or Teacher guide.';
        });
      });
    }
    var planner = get('planner');
    if (planner) planner.addEventListener('click', function () {
      var status = get('planner-status');
      try {
        var html = buildStoryPacketPlanner(api);
        if (downloadText('Story-packet-planner.html', html, 'text/html;charset=utf-8')) {
          status.textContent = 'Saved the reading lists, suggested pairs and conversation sheet. Open the file to print.';
          return;
        }
      } catch (_) {}
      status.textContent = 'The planner could not download. You can still preview a reading and its questions here.';
    });
    var claimGuide = get('claims');
    if (claimGuide) claimGuide.addEventListener('click', function () {
      var status = get('planner-status');
      try {
        if (downloadText('Story-packet-checking-claims.html', buildPacketClaimGuide(api), 'text/html;charset=utf-8')) {
          status.textContent = 'Saved the teacher notes for 15 readings. The questions work offline. The reference links need an internet connection.';
          return;
        }
      } catch (_) {}
      status.textContent = 'The notes could not download. Open the text preview for the references that go with a reading.';
    });
    get('preview').addEventListener('click', function () { onPreview(get('preview'), get('simple').checked); });
    get('share').addEventListener('click', function () {
      var target = document.getElementById('st-copy-link');
      target.focus({ preventScroll: true });
      var section = target.closest('section');
      if (section && section.scrollIntoView) section.scrollIntoView({ block: 'start' });
    });
    ['print', 'large', 'guide'].forEach(function (mode) {
      get(mode).addEventListener('click', function () {
        var key = listening.value, plan = api.readingPacketPlan(key);
        if (!plan) return;
        var guide = mode === 'guide', large = mode === 'large';
        var shorter = get('simple').checked;
        var html = api.buildPrintableAnthologyHtml(key, document, {
          homeLang: packetLanguage(), audience: guide ? 'teacher' : 'student', largePrint: large, simpleWording: shorter
        });
        var kind = guide ? 'teacher' : large ? 'large-print' : 'student';
        if (!guide && packetLanguage()) kind += '-' + packetLanguage();
        if (shorter) kind += '-shorter';
        var ok = html && downloadText('Story-' + key + '-' + kind + '.html', html, 'text/html;charset=utf-8');
        note.textContent = !ok ? 'Download unavailable in this browser.' :
          guide ? 'Saved the teacher guide with answers.' :
          large ? 'Saved large-print student pages without answers.' : 'Saved student pages without answers.';
        if (ok && shorter) note.textContent += ' These pages use simpler wording.';
      });
    });
    document.getElementById('st-open-packet').addEventListener('click', function (ev) {
      ev.preventDefault();
      document.getElementById('st-teacher-setup').open = panel.open = true;
      if (!library) filter(ids[0]);
      panel.querySelector('summary').focus({ preventScroll: true });
      if (panel.scrollIntoView) panel.scrollIntoView({ block: 'start' });
    });
    return { setChoice: setChoice, sync: sync, language: packetLanguage, showLanguage: showLanguage };
  }

  function init() {
    var jump = document.getElementById('st-open-setup');
    var setup = document.getElementById('st-teacher-setup');
    if (jump && setup) jump.addEventListener('click', function (event) {
      event.preventDefault();
      setup.open = true;
      setup.querySelector('summary').focus({ preventScroll: true });
      setup.scrollIntoView({ block: 'start' });
    });
    var api = window.AlloPacketStoryTrail;
    var mount = document.getElementById('st-app');
    if (!api || !mount || mount.getAttribute('data-st-mounted') === '1') return;
    mount.setAttribute('data-st-mounted', '1');

    // Reading the page and playing a student recording share one speaker.
    // Leave the reader's position intact so the learner can return to it.
    var reader = window.AlloPacketGuidedReader;
    if (reader) {
      window.addEventListener('alloflow:guided-reader-speech', function () { api.stopKokoroVoice(window); });
      function stopPageVoice() {
        var state = reader.getState();
        if (state.speaking || state.paused) reader.stopSpeech();
      }
      mount.addEventListener('click', stopPageVoice, true);
      mount.addEventListener('keydown', function (event) {
        if (!event.altKey && !event.ctrlKey && !event.metaKey && /^[1-9hH]$/.test(event.key)) stopPageVoice();
      }, true);
    }

    var statusEl = document.getElementById('st-teacher-status');
    var subjectEl = document.getElementById('st-subject');
    var wordsEl = document.getElementById('st-words');
    var wordsCountEl = document.getElementById('st-words-count');
    var seedEl = document.getElementById('st-seed');
    var learnerEl = document.getElementById('st-learner');
    var homeLangEl = document.getElementById('st-home-lang');
    var listeningEl = document.getElementById('st-listening');
    var defaultRateEl = document.getElementById('st-default-rate');
    var defaultFontEl = document.getElementById('st-default-font');
    if (listeningEl) {
      api.fillListeningOptions(document, listeningEl);
      var listenCount = document.getElementById('st-listening-count');
      if (listenCount) listenCount.textContent = '(' + api.LISTENING_TASKS.length + ' activities)';
      ['read-all', 'read-early', 'read-growing', 'read-fluent'].forEach(function (key) {
        var opt = listeningEl.querySelector('option[value="' + key + '"]');
        if (opt) opt.textContent = api.listeningBundleLabel(key);
      });
    }
    var packetBuilder = createReadingPacketBuilder(api, listeningEl, function (opener, simple) {
      if (trail && typeof trail.previewReadingPacket === 'function') trail.previewReadingPacket(opener, listeningEl.value, simple);
    });
    function setListeningChoice(key) {
      if (packetBuilder) packetBuilder.setChoice(key);
      else if (listeningEl) listeningEl.value = key;
      syncPrintPassageButton();
    }
    var soundBookEl = document.getElementById('st-sound-book');
    if (soundBookEl) Object.keys(api.SOUND_STORIES).forEach(function (id) {
      var book = api.SOUND_STORIES[id], option = document.createElement('option');
      option.value = id; option.textContent = book.title + ' · ' + book.skill;
      soundBookEl.appendChild(option);
    });
    var storyEl = document.getElementById('st-story');
    if (storyEl) api.VILLAGE_VISITORS.forEach(function (visitor) {
      var option = document.createElement('option');
      option.value = visitor.id; option.textContent = api.storyTitle(visitor.id);
      storyEl.appendChild(option);
    });
    var routeEl = document.getElementById('st-route');
    var routeComposerEl = document.getElementById('st-route-composer');
    var classicMechEl = document.getElementById('st-classic-mechanics');
    var customPassageFold = document.getElementById('st-custom-passage-fold');
    var customTitleEl = document.getElementById('st-custom-title');
    var customSceneEl = document.getElementById('st-custom-scene');
    var customScenePillsEl = document.getElementById('st-custom-scene-pills');
    var customScenePreviewEl = document.getElementById('st-custom-scene-preview');
    var customTextEl = document.getElementById('st-custom-text');
    var customCountEl = document.getElementById('st-custom-count');
    var customQuestionEl = document.getElementById('st-custom-question');
    var customAnswerLineEl = document.getElementById('st-custom-answer-line');
    var clearCustomBtn = document.getElementById('st-clear-custom-passage');
    var customAudioRecordBtn = document.getElementById('st-custom-audio-record');
    var customAudioFileEl = document.getElementById('st-custom-audio-file');
    var customAudioClearBtn = document.getElementById('st-custom-audio-clear');
    var customAudioStatusEl = document.getElementById('st-custom-audio-status');
    var customAudioDataUri = '';
    var activeRecorder = null;
    var audioRevision = 0;
    var useCustomBtn = document.getElementById('st-use-custom');
    var customValidation = document.getElementById('st-custom-validation');
    var customSentences = document.getElementById('st-custom-sentences');
    var printPassageBtn = document.getElementById('st-print-passage-btn');
    var printZineBtn = document.getElementById('st-print-zine-btn');
    var printAnthologyBtn = document.getElementById('st-print-anthology-btn');
    var customLibListEl = document.getElementById('st-custom-lib-list');
    var saveCustomLibBtn = document.getElementById('st-save-custom-lib');
    var bundleCustomAllBtn = document.getElementById('st-bundle-custom-all');
    var exportCustomLibBtn = document.getElementById('st-export-custom-lib');
    var importCustomLibInput = document.getElementById('st-import-custom-lib');
    var customLibStatusEl = document.getElementById('st-custom-lib-status');
    var VALID_CUSTOM_SCENES = Object.create(null);
    (api.VALID_PASSAGE_SCENES || ['pond']).forEach(function (scene) {
      VALID_CUSTOM_SCENES[scene] = 1;
      if (!customSceneEl || customSceneEl.querySelector('option[value="' + scene + '"]')) return;
      var option = document.createElement('option');
      option.value = scene;
      option.textContent = api.SCENE_LABELS[scene];
      customSceneEl.appendChild(option);
    });
    var scenePreviewCtrl = null;
    var titleEl = document.getElementById('st-title');
    var exportBtn = document.getElementById('st-export-result');
    var copyLinkBtn = document.getElementById('st-copy-link');
    var previewBody = document.getElementById('st-preview-body');
    var studentHtmlBtn = document.getElementById('st-export-student-html');
    var trioExportBtn = document.getElementById('st-export-trio');
    var exportSummaryEl = document.getElementById('st-export-summary');
    var accomPreviewBarEl = document.getElementById('st-accom-preview-bar');
    var cozyGardenToggleEl = document.getElementById('st-toggle-cozy-garden');
    if (!cozyGardenToggleEl && accomPreviewBarEl) {
      var cozyWrap = document.createElement('label');
      cozyWrap.className = 'st-cozy-garden-opt';
      cozyWrap.setAttribute('data-st-cozy-garden-opt', '1');
      cozyGardenToggleEl = document.createElement('input');
      cozyGardenToggleEl.type = 'checkbox';
      cozyGardenToggleEl.id = 'st-toggle-cozy-garden';
      cozyGardenToggleEl.checked = true;
      cozyGardenToggleEl.setAttribute('data-st-toggle-cozy-garden', '1');
      cozyWrap.appendChild(cozyGardenToggleEl);
      cozyWrap.appendChild(document.createTextNode(' Include Cozy Garden & Notice Board'));
      accomPreviewBarEl.appendChild(cozyWrap);
    }
    var preflightEl = document.getElementById('st-preflight-note');
    var postcardBtn = document.getElementById('st-export-postcard');
    var passportBtn = document.getElementById('st-export-passport');
    var worksheetBtn = document.getElementById('st-export-worksheet');
    var flashcardsBtn = document.getElementById('st-export-flashcards');
    var bingoBtn = document.getElementById('st-export-bingo');
    var wordSearchBtn = document.getElementById('st-export-wordsearch');
    var stationPackBtn = document.getElementById('st-export-station-pack');
    var familyCardBtn = document.getElementById('st-export-family-card');
    var bilingualNoteBtn = document.getElementById('st-export-bilingual-note');
    var weekStripBtn = document.getElementById('st-export-week-strip');
    var certBtn = document.getElementById('st-export-certificate');
    var prepBtn = document.getElementById('st-export-prep');
    var quickStartBtn = document.getElementById('st-export-quickstart');
    var paperBtn = document.getElementById('st-export-paper');
    var paperChoice = document.getElementById('st-paper-choice');
    if (paperChoice && Array.isArray(api.VILLAGE_VISITORS)) {
      var storiesOpt = paperChoice.querySelector('[value="stories"]');
      var nBooks = api.VILLAGE_VISITORS.length;
      var countWord = nBooks === 6 ? 'six' : (nBooks === 4 ? 'four' : String(nBooks));
      if (storiesOpt) storiesOpt.textContent = 'All ' + countWord + ' readers with retelling cards · ' + (nBooks * 2) + ' pages';
    }
    var paperBooks = document.getElementById('st-print-sound-stories');
    if (paperBooks) Object.keys(api.SOUND_STORIES).forEach(function (id) {
      var option = document.createElement('option');
      option.value = 'pencil-' + id;
      option.textContent = api.SOUND_STORIES[id].title + ' · 2 pages';
      paperBooks.appendChild(option);
    });
    var backupBtn = document.getElementById('st-export-backup');
    var resetBtn = document.getElementById('st-reset-cottage');
    var importInput = document.getElementById('st-import-result');
    var importBackupInput = document.getElementById('st-import-backup');
    var rollupBackupsInput = document.getElementById('st-rollup-backups');
    var rollupSummaryEl = document.getElementById('st-rollup-summary');
    var exportRollupBtn = document.getElementById('st-export-rollup');
    var latestRollupSummary = null;

    function setStatus(msg) {
      if (statusEl) statusEl.textContent = String(msg || '');
    }

    var imported = { subject: '', pictures: {}, audioClips: {} };
    // A portable trail uses its own selected passages and recordings in this tab.
    // Do not append the receiving device's passage library or start a student run.
    var draftPassages = null, draftGaps = null, draftDefaults = false;
    function setupTrailDraft() {
      var h = window.AlloPacketTeacherDrafts;
      if (!h || !setup || !subjectEl || !wordsEl) return;
      var controls = 'st-subject st-words st-title st-seed st-story st-route st-home-lang st-sound-book st-default-rate st-default-font ' +
        'st-custom-title st-custom-scene st-custom-text st-custom-question st-custom-answer-line st-classic-mechanics st-paper-choice ' +
        'st-adv-goal st-adv-setup st-adv-question st-adv-finale st-adv-retell st-adv-routePolicy st-adv-style ' +
        'st-adv-label0 st-adv-effect0 st-adv-label1 st-adv-effect1 st-adv-largePrint st-adv-wideSpacing st-adv-calm st-adv-reducedMotion st-adv-readAloud';
      function capture(media) {
        var cfg = readConfigFromForm();
        var selected = api.lessonItems(cfg.subject, cfg.words).slice(0, 24);
        var cues = [];
        selected.forEach(function (word) {
          var old = draftGaps && draftGaps.subject === cfg.subject && draftGaps.cues[word] || {};
          var image = cfg.pictures[word], clip = cfg.audioClips[word];
          if (!image && !clip && !old.picture && !old.clip) return;
          cues.push({ word: word, picture: image || old.picture ? media.add('picture', word + ' — picture', image) : -1,
            clip: clip || old.clip ? media.add('recording', word + ' — pronunciation', clip) : -1 });
        });
        var passages = cfg.listening === 'custom-all' ? (cfg.customPassages || []) : [];
        if (customAudioDataUri) media.omit('Local passage narration. Attach it again in the passage editor.');
        return { stop: hashStop3 || '', world: cfg.adventure.world || '', listening: listeningEl ? listeningEl.value : '', cues: cues, savedOnly: true,
          passages: passages.map(function (p) { return h.pick(p, 'title scene text question answerLine'); }) };
      }
      function valid(s, refs) {
        var expected = 'stop listening cues passages' + (s && s.savedOnly !== undefined ? ' savedOnly' : '') + (s && s.world !== undefined ? ' world' : '');
        if (!h.exact(s, expected) || (s.savedOnly !== undefined && s.savedOnly !== true) ||
            (s.world !== undefined && s.world !== '' && !api.trailWorld(s.world)) || typeof s.stop !== 'string' ||
            (s.stop && !Object.prototype.hasOwnProperty.call(SHORT_STOP_LABELS, s.stop)) ||
            typeof s.listening !== 'string' || (s.listening && !/^(?:custom-all|custom-read)$/.test(s.listening) &&
              !(api.readingPacketIds && api.readingPacketIds(s.listening).length) &&
              !Array.prototype.some.call(listeningEl.options, function (opt) { return opt.value === s.listening; })) ||
            !Array.isArray(s.passages) || s.passages.length > 5 || (s.passages.length && s.listening !== 'custom-all') ||
            !s.passages.every(function (p) {
              return h.object(p) && Object.keys(p).every(function (k) { return /^(title|scene|text|question|answerLine)$/.test(k); }) &&
                !!sanitizeCustomPassageHost(p);
            })) return false;
        return Array.isArray(s.cues) && s.cues.length <= 24 && s.cues.every(function (row) {
          if (!h.shape(row, { word: '', picture: 0, clip: 0 }) || !row.word) return false;
          if (row.picture !== -1) refs.get(row.picture, 'picture');
          if (row.clip !== -1) refs.get(row.clip, 'recording');
          return true;
        });
      }
      function apply(s, refs) {
        var next = { subject: subjectEl.value, words: wordsEl.value, pictures: Object.create(null), audioClips: Object.create(null) };
        var gaps = { subject: next.subject, cues: Object.create(null) };
        s.cues.forEach(function (row) {
          var img = row.picture !== -1 && refs.get(row.picture, 'picture');
          var clip = row.clip !== -1 && refs.get(row.clip, 'recording');
          if (img) next.pictures[row.word] = img;
          if (clip) next.audioClips[row.word] = clip;
          gaps.cues[row.word] = { picture: !img && row.picture !== -1, clip: !clip && row.clip !== -1 };
        });
        var clean = api.lessonMedia(next);
        h.check(Object.keys(clean.pictures).length === Object.keys(next.pictures).length &&
          Object.keys(clean.audioClips).length === Object.keys(next.audioClips).length);
        cancelClipRequest();
        imported = clean;
        imported.subject = next.subject;
        draftGaps = gaps;
        resetCustomAudio();
        draftPassages = s.listening === 'custom-all' ? s.passages.map(sanitizeCustomPassageHost) : null;
        // Earlier drafts kept the first passage in the editor fields.
        if (draftPassages && !s.savedOnly) {
          var first = readCustomPassageFromForm();
          if (first) draftPassages = api.sanitizeCustomPassagesList([first].concat(draftPassages));
        }
        draftDefaults = true;
        linkedLesson = null;
        hashStop3 = s.stop;
        var setting = document.getElementById('st-adv-world');
        if (setting) setting.value = s.world || '';
        if (customPassageFold && customTextEl) customPassageFold.open = !!customTextEl.value;
        updateCustomPassageUi();
        setListeningChoice(s.listening);
        syncRouteComposer();
        markStarter();
        updateWordCount();
        updateExportSummary();
        setStatus('Review the trail. Choose Apply to use it in the activity.');
      }
      h.mount({ editor: 'story-trail', host: 'st-teacher-setup', fields: controls, clear: 'st-learner',
        note: 'Teacher drafts include the editor text, selected passages and word cues. Remove any private draft text before sharing. Passage narration and student progress stay out.',
        capture: capture, validate: valid, apply: apply });
    }

    var clipBox = document.getElementById('st-voice-options');
    var clipWord = document.getElementById('st-clip-word');
    var clipInput = document.getElementById('st-clip-input');
    var clipPlay = document.getElementById('st-clip-play');
    var clipRemove = document.getElementById('st-clip-remove');
    var clipNote = document.getElementById('st-clip-note');
    var clipRequest = 0;

    function selectedAudio() {
      if (imported.subject !== subjectEl.value) return '';
      return imported.audioClips[clipWord.value] || '';
    }
    function adventureWordAudio(word) {
      return api.villageWordSection ? api.villageWordSection(storyEl && storyEl.value,word) : '';
    }
    function hasWholeWordAudio(word) {
      return api.hasRecording(word) || !!adventureWordAudio(word);
    }
    function refreshClipControls() {
      if (!clipBox) return;
      var ours = !!selectedAudio();
      clipPlay.disabled = !ours && !hasWholeWordAudio(clipWord.value);
      clipRemove.disabled = !ours;
      clipInput.disabled = !clipWord.value;
    }
    function listClipWords(items, subj) {
      if (!clipBox) return;
      var previous = clipWord.value;
      clipBox.hidden = subj === 'math' || !items.length;
      clipWord.textContent = '';
      if (clipBox.hidden) return;
      items.forEach(function (word) {
        var option = document.createElement('option');
        option.value = word;
        var own = imported.subject === subj && imported.audioClips[word];
        option.textContent = word + (own ? ' · attached' : hasWholeWordAudio(word) ? ' · built in' : ' · no recording');
        clipWord.appendChild(option);
      });
      clipWord.value = items.indexOf(previous) >= 0 ? previous : (items.find(function (w) { return !hasWholeWordAudio(w); }) || items[0]);
      refreshClipControls();
    }
    function cancelClipRequest() {
      clipRequest++;
      if (clipNote) clipNote.textContent = '';
      api.stopKokoroVoice(window);
    }
    if (clipBox) {
      clipWord.addEventListener('change', function () { cancelClipRequest(); refreshClipControls(); });
      clipBox.addEventListener('toggle', function () { if (!clipBox.open) cancelClipRequest(); });
      clipPlay.addEventListener('click', function () {
        cancelClipRequest();
        var token = clipRequest, word = clipWord.value;
        function listen(uri) {
          if (token !== clipRequest) return;
          if (!uri) { clipNote.textContent = 'Recording unavailable.'; return; }
          clipNote.textContent = 'Playing “' + word + '”.';
          api.playRecordedAudioUri(window, uri, function () { if (token === clipRequest) clipNote.textContent = ''; });
        }
        var neighbor = storyEl && storyEl.value, section = adventureWordAudio(word);
        if (selectedAudio()) listen(selectedAudio());
        else api.ensureKokoroVoices(document, window, [word], section ? [section] : []).then(function () {
          listen(api.lookupKokoroWord(window, word) || (section && api.villageWordClip(window,neighbor,word)));
        }, function () { listen(''); });
      });
      clipRemove.addEventListener('click', function () {
        if (!selectedAudio()) return;
        cancelClipRequest();
        var word = clipWord.value;
        delete imported.audioClips[word];
        updateWordCount();
        updateExportSummary();
        clipNote.textContent = 'Removed the recording for “' + word + '”. Apply to update the trail.';
      });
      clipInput.addEventListener('change', function () {
        var file = clipInput.files && clipInput.files[0];
        if (!file || !clipWord.value) return;
        cancelClipRequest();
        var token = clipRequest, word = clipWord.value, subject = subjectEl.value;
        clipInput.value = '';
        if (file.size > 2 * 1024 * 1024) { clipNote.textContent = 'Choose a recording up to 2 MB.'; return; }
        function fail() {
          if (token === clipRequest) clipNote.textContent = 'Choose a playable MP3, WAV, Ogg or WebM recording.';
        }
        var reader = new FileReader();
        clipNote.textContent = 'Checking the recording…';
        reader.onerror = fail;
        reader.onload = function () {
          if (token !== clipRequest) return;
          var clips = Object.create(null);
          clips[word] = reader.result;
          var uri = api.lessonMedia({ subject: subject, words: wordsEl.value, audioClips: clips }).audioClips[word];
          if (!uri) { fail(); return; }
          var check = new window.Audio();
          check.onerror = fail;
          check.onloadeddata = function () {
            if (token !== clipRequest || subjectEl.value !== subject || clipWord.value !== word) return;
            check.onloadeddata = check.onerror = null;
            if (imported.subject !== subject) imported = { subject: subject, pictures: {}, audioClips: Object.create(null) };
            imported.audioClips[word] = uri;
            updateWordCount();
            updateExportSummary();
            clipNote.textContent = 'Added “' + word + '”. Apply to use it here, or download the student file with your recording.';
          };
          check.src = uri;
          check.load();
        };
        reader.readAsDataURL(file);
      });
    }
    function getVoiceCoverageSuffix(items, subj) {
      if (!items.length) return '';
      var file = window.AlloPacketStoryTrailVoices;
      var missing = [], hit = 0, custom = 0;
      var hasClip = function (w) {
        if (adventureWordAudio(w)) return true;
        return file && file.words ? !!(file.words[w] || (file.wordPacks && file.wordPacks[w])) : api.hasRecording(w);
      };
      items.forEach(function (item) {
        var w = item.toLowerCase();
        var keys = subj === 'math' ? api.factWords(w, 'solved') : [w];
        var attached = subj !== 'math' && imported.subject === subj && imported.audioClips[w];
        if (attached) custom += 1;
        if (attached || (keys.length && keys.every(hasClip))) hit += 1;
        else if (missing.length < 4) missing.push(w);
      });
      var label = subj === 'math' ? 'Spoken equations' : custom || items.some(adventureWordAudio) ? 'Word audio' : 'Kokoro audio';
      return ' · ' + label + ': ' + hit + '/' + items.length + (hit === items.length ? ' ready' : '') +
        (custom ? ' · ' + custom + (custom === 1 ? ' attached clip' : ' attached clips') : '') +
        (missing.length ? (subj === 'math' ? ' · no full equation audio for ' : ' · no whole-word clip for ') + missing.join(', ') + (subj === 'phonics' ? ' (letter names available)' : '') : '');
    }

    function updateWordCount() {
      if (!wordsCountEl || !wordsEl) return;
      var error = document.getElementById('st-list-error');
      if (error && !error.hidden) {
        if (statusEl && statusEl.textContent === error.textContent) setStatus('');
        error.hidden = true;
        error.textContent = '';
      }
      wordsEl.removeAttribute('aria-invalid');
      wordsEl.removeAttribute('aria-errormessage');
      var subj = subjectEl ? subjectEl.value : 'phonics';
      var raw = String(wordsEl.value || '');
      var input = api.lessonItems(subj, raw);
      var items = input.slice(0, 24);
      listClipWords(items, subj);
      var isFractionList = subj === 'math' && api.fractionList(raw).length > 0;
      var isClockList = subj === 'math' && api.clockList(raw).length > 0;
      var kind = isClockList ? 'clock times' : isFractionList ? 'fraction models' : subj === 'vocab' ? 'vocabulary entries' : (subj === 'math' ? 'math facts' : 'phonics words');
      var skipped = subj === 'math' ? raw.split(/[\r\n,;]+/).map(function (s) {
        return s.trim();
      }).filter(function (s) { return !!s && !api.parseMathFact(s) && !(isFractionList && api.trailFraction(s)) && !(isClockList && api.trailClock(s)); }).slice(0, 3) : [];
      var suffix = isClockList ? ' · read and set clocks in half-hour steps' : isFractionList ? ' · shade and compare equal parts' : getVoiceCoverageSuffix(items, subj);
      if (input.length > 24) suffix += ' · first 24 of ' + input.length + ' unique items';
      if (skipped.length) suffix += ' · skipped: ' + skipped.join(', ');
      if (!items.length) suffix += ' · choose a preset or enter at least one valid item';
      wordsCountEl.textContent = '(' + items.length + ' ' + kind + ' ready' + suffix + ')';
      var importPreviewEl = document.getElementById('st-import-preview');
      if (!importPreviewEl && wordsCountEl.parentNode) {
        importPreviewEl = document.createElement('span');
        importPreviewEl.id = 'st-import-preview';
        importPreviewEl.className = 'hint';
        importPreviewEl.setAttribute('data-st-import-preview', '1');
        importPreviewEl.setAttribute('aria-live', 'polite');
        wordsCountEl.parentNode.insertBefore(importPreviewEl, wordsCountEl.nextSibling);
      }
      if (importPreviewEl) {
        var rawTokens = subj === 'vocab'
          ? raw.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean)
          : raw.split(/[\r\n,;]+/).map(function (s) { return s.trim(); }).filter(Boolean);
        var validRawCount = rawTokens.filter(function (tok) {
          if (subj === 'math') {
            return !!(api.parseMathFact(tok) || (isFractionList && api.trailFraction(tok)) || (isClockList && api.trailClock(tok)));
          }
          if (subj === 'vocab') {
            var head = tok.split('|')[0].trim();
            return /[a-z]/i.test(head);
          }
          return /[a-z]/i.test(tok);
        }).length;
        var dupesTrimmed = Math.max(0, validRawCount - input.length);
        var previewParts = [items.length + (input.length > 24 ? ('/' + input.length) : '') + ' valid'];
        if (dupesTrimmed > 0) previewParts.push(dupesTrimmed + (dupesTrimmed === 1 ? ' duplicate trimmed' : ' duplicates trimmed'));
        if (input.length > 24) previewParts.push('capped at 24');
        importPreviewEl.setAttribute('data-st-valid-count', String(items.length));
        importPreviewEl.setAttribute('data-st-dupes-trimmed', String(dupesTrimmed));
        importPreviewEl.textContent = ' · Quick import: ' + previewParts.join(', ');
      }
      var vocabHelp = document.getElementById('st-vocab-help');
      if (vocabHelp) vocabHelp.hidden = subj !== 'vocab';
      var mathHelp = document.getElementById('st-math-help');
      if (mathHelp) mathHelp.hidden = subj !== 'math';
      wordsEl.setAttribute('aria-describedby', 'st-list-help' + (subj === 'vocab' ? ' st-vocab-help' : subj === 'math' ? ' st-math-help' : ''));
      if (paperChoice) {
        var noSounds = subj === 'math' || !items.some(api.hasRecording);
        paperChoice.querySelector('[value="lesson"]').disabled = noSounds;
        if (noSounds && paperChoice.value === 'lesson') paperChoice.value = 'story';
      }
    }

    function checkItems(cfg) {
      if (listeningEl && listeningEl.value === 'custom-read' && customValidation && !customValidation.hidden) {
        setStatus(customValidation.textContent);
        customPassageFold.open = true;
        customTextEl.focus();
        return false;
      }
      function explain(message) {
        setStatus(message);
        var error = document.getElementById('st-list-error');
        if (error && wordsEl) {
          error.textContent = message;
          error.hidden = false;
          wordsEl.setAttribute('aria-invalid', 'true');
          wordsEl.setAttribute('aria-errormessage', error.id);
        }
        if (wordsEl) wordsEl.focus();
        return false;
      }
      var ok = api.lessonItems(cfg.subject, cfg.words).length > 0;
      if (cfg.subject === 'math' && /:/.test(cfg.words) && !api.clockList(cfg.words).length) {
        return explain('Use only clock times such as 4:00 or 7:30, from 1 through 12. Put other math problems in a separate lesson.');
      }
      if (cfg.subject === 'math' && String(cfg.words).split(/[\r\n,;]+/).some(api.trailFraction) && !api.fractionList(cfg.words).length) {
        return explain('For an equivalent fraction trail, enter only proper fractions with denominators 2 through 8. Save whole-number facts for a separate lesson.');
      }
      if (!ok) {
        return explain('Choose a preset or enter a valid item first. Your previous trail is still available.');
      }
      return ok;
    }

    function renderPreviewStops(runObj) {
      if (!previewBody || !runObj) return;
      if (exportBtn) exportBtn.disabled = !(trail && trail.getLastResult());
      previewBody.textContent = '';
      var plan = document.createElement('div');
      plan.className = 'st-teaching-plan';
      function step(title, instruction) {
        var row = document.createElement('div'), heading = document.createElement('strong');
        heading.textContent = title;
        row.appendChild(heading);
        row.appendChild(document.createTextNode(instruction));
        plan.appendChild(row);
      }
      var dock = runObj.scenes[1];
      var listeningModel = runObj.scenes[2].trials.find(function (trial) { return trial.listenMatch; });
      var first = runObj.subject === 'phonics' && dock.id === 'crates' && dock.bins ?
        dock.trials[0] : (listeningModel || runObj.scenes[0].trials[0]);
      var model = api.modelForTrial(first, runObj.subject);
      step('Learning goal', runObj.goal);
      step('Model out loud', model.title + (/[.!?]$/.test(model.title) ? ' ' : '. ') + model.text);
      var practice = api.transferFor(runObj);
      if (practice) {
        step('Try together', practice.guided);
        step('Check independently', practice.prompt);
        step('Listen for', practice.explanation);
      }
      api.adventureTeachingNotes(runObj).forEach(function (row) { step(row[0], row[1]); });
      var destination = api.trailWorld(runObj.adventure && runObj.adventure.world);
      if (destination) {
        step('Read and retell', destination.title + '. ' + (runObj.adventure.retell || destination.retell));
        var activity=api.studioActivity && api.studioActivity(runObj.adventure.world);
        if (activity) step('Creative follow-up',activity.task+' '+activity.example+' This activity is ungraded.');
      } else if (runObj.visitor) {
        var story = runObj.visitor.id, moment = api.STORY_MOMENTS && api.STORY_MOMENTS[story];
        if (moment) step('Read and retell', 'Open “' + api.storyTitle(story) + '” in Storybooks. On page two, choose Act it out. ' +
          moment.predict + ' After the change, invite the reader to finish “' + moment.say + '”');
      }
      var soundBooks = api.soundBookIds(soundBookEl && soundBookEl.value);
      if (soundBooks.length) {
        step('Story time', 'Open Sound stories and choose Story time for a first reading. In Class view, pause before the new word and ask what might change. Hide the picture for a second reading. Let the reader choose an ending and tell it back.');
        var focus = soundBooks.length === 1 ? api.SOUND_STORIES[soundBooks[0]] : null;
        var model = focus ? api.soundExample(soundBooks[0]) : null;
        step('Change one sound', (focus ? 'Open “' + focus.title + '”. ' + focus.lesson + ' Model ' + model.pair.from + ' to ' + model.pair.to + '. ' + model.script :
          'Choose a sound story. Use Try an example on the first page to model the same kind of change with a different pair.') +
          ' Ask which sound changed and which sounds stayed in order. Reread the story, ask for the words that explain what happened, then try the new pair. Open Practice notes for a grown-up to see which steps needed help.');
      }
      previewBody.appendChild(plan);
      if (typeof api.inspectRunScaffolds === 'function') {
        var d = api.inspectRunScaffolds(runObj, window);
        var diagEl = document.createElement('p');
        diagEl.className = 'hint';
        diagEl.setAttribute('data-st-diag', '1');
        if (runObj.skill === 'equivalent-fractions') {
          diagEl.textContent = d.pictureCount + '/' + d.totalWords + ' fractions have strip models. Learners can tap or use arrow keys and Space to mark pieces, or choose a matching label.';
        } else if (runObj.subject === 'math') {
          var lineNote = d.mathLineCount ? (' (' + d.mathLineCount + ' open number line' + (d.mathLineCount === 1 ? '' : 's') + ')') : '';
          var frameNote = d.mathFrameCount ? (' · ' + d.mathFrameCount + ' frame/array/tray model' + (d.mathFrameCount === 1 ? '' : 's')) : '';
          var stratNote = d.mathStrategyOnlyCount ? (' · ' + d.mathStrategyOnlyCount + ' larger fact' + (d.mathStrategyOnlyCount === 1 ? ' uses' : 's use') + ' strategy + worked example only') : '';
          diagEl.textContent = d.pictureCount + '/' + d.totalWords + ' facts have interactive ten-frames, open number lines, arrays or equal-group trays' + lineNote + frameNote + stratNote + '. All facts include a strategy and a worked example.';
        } else {
          var supports = [d.voiceCount + '/' + d.totalWords + ' words with audio'];
          var countSupport = function (n, one, many) {
            if (n) supports.push(n + ' ' + (n === 1 ? one : many));
          };
          if (runObj.subject === 'vocab') {
            countSupport(d.vocabDefCount, 'recorded meaning', 'recorded meanings');
            countSupport(d.vocabFollowCount, 'word-by-word meaning', 'word-by-word meanings');
            countSupport(d.morphCount, 'word-parts audio clip', 'word-parts audio clips');
          } else {
            countSupport(d.syllableCount, 'word with syllable scoops', 'words with syllable scoops');
            countSupport(d.readBackCount, 'follow-along line', 'follow-along lines');
            countSupport(d.sentenceCount, 'recorded context sentence', 'recorded context sentences');
          }
          diagEl.textContent = supports.join(' · ') + '.' + (d.spellingCount ? ' Add a definition for ' + d.spellingCount + (d.spellingCount === 1 ? ' spelling-only item.' : ' spelling-only items.') : '');
        }
        previewBody.appendChild(diagEl);
      }
      if (Array.isArray(runObj.rewardOptions) && runObj.rewardOptions.length) {
        var wishNote = document.createElement('p');
        wishNote.className = 'hint';
        wishNote.textContent = 'Blueprint wish options: ' + runObj.rewardOptions.map(function (it) { return it.name; }).join(' or ');
        previewBody.appendChild(wishNote);
      }
      (Array.isArray(runObj.scenes) ? runObj.scenes : []).forEach(function (scene, sIdx) {
        var head = document.createElement('p');
        head.className = 'st-preview-stop';
        head.textContent = 'Stop ' + (sIdx + 1) + ': ' + (destination ? destination.jobs[sIdx] : scene.title) + ' (' + (scene.trials ? scene.trials.length : 0) + ' items)';
        previewBody.appendChild(head);
        var ul = document.createElement('ul');
        ul.className = 'st-preview-list';
        (Array.isArray(scene.trials) ? scene.trials : []).forEach(function (tr) {
          var li = document.createElement('li');
          var mask = tr.contextLine ? tr.contextLine + ' · ' : tr.masked && tr.prompt.indexOf(tr.masked) === -1 ? tr.masked + ' · ' : '';
          if (!mask && scene.id === 'crates' && tr.word && String(tr.prompt || '').toLowerCase().indexOf(String(tr.word).toLowerCase()) === -1) {
            mask = 'Crate "' + tr.word + '" · ';
          }
          li.appendChild(document.createTextNode(mask + api.trailPrompt(tr, runObj.adventure && runObj.adventure.world)));
          var previewTag = '';
          if (runObj.subject === 'phonics' && typeof api.detectPhonicsPattern === 'function') {
            previewTag = api.detectPhonicsPattern(tr.word);
            if (previewTag === 'Multisyllabic' && typeof api.getWordSyllables === 'function') {
              var pSyl = api.getWordSyllables(tr.word);
              if (pSyl && pSyl.length >= 2) previewTag = 'Multisyllabic (' + pSyl.join(' \u00b7 ') + ')';
            }
          } else if (runObj.subject === 'math' && typeof api.buildMathStrategyTip === 'function') {
            previewTag = api.buildMathStrategyTip(tr.word, 'solved');
          } else if (runObj.subject === 'vocab' && tr.standardMeaning !== false && typeof api.getMorphParts === 'function') {
            var pParts = api.getMorphParts(tr.word);
            if (pParts && pParts.length) previewTag = 'Parts: ' + pParts.join(' + ');
          }
          if (previewTag) {
            var tagEl = document.createElement('span');
            tagEl.className = 'hint';
            tagEl.setAttribute('data-st-preview-tag', '1');
            tagEl.textContent = previewTag;
            li.appendChild(tagEl);
          }
          var choices = document.createElement('div');
          choices.className = 'st-preview-choices';
          tr.choices.forEach(function (value) {
            var bin = (scene.bins || []).find(function (b) { return b.id === value; });
            var correct = value === tr.target;
            var label = document.createElement(correct ? 'strong' : 'span');
            label.textContent = (correct ? '✓ ' : '') + (bin ? bin.label : value);
            if (correct) label.setAttribute('aria-label', 'Answer · ' + label.textContent.slice(2));
            choices.appendChild(label);
          });
          li.appendChild(choices);
          ul.appendChild(li);
        });
        previewBody.appendChild(ul);
      });
    }

    function copyTextOffline(text) {
      var fallback = function () {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', 'readonly');
        ta.className = 'st-sr-only';
        document.body.appendChild(ta);
        var ok = false;
        try {
          ta.select();
          if (typeof document.execCommand === 'function') ok = document.execCommand('copy');
        } catch (_) { ok = false; } finally { ta.remove(); }
        return ok;
      };
      if (navigator && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        try {
          var p = navigator.clipboard.writeText(text);
          if (p && typeof p.then === 'function') {
            p.then(function () {}, fallback);
            return true;
          }
        } catch (_) {}
      }
      return fallback();
    }

    function exportResult(res, run, report) {
      if (!res) {
        setStatus('Finish one trail errand first to save a results file.');
        return;
      }
      var name = 'Packets-story-trail-' + todayIso() + '.json';
      var ok = downloadText(name, JSON.stringify(res, null, 2), 'application/json;charset=utf-8');
      if (typeof report === 'function') {
        report(ok ? ('Check your downloads for ' + name + '.') : 'Download unavailable in this browser.');
      } else {
        setStatus(ok ? ('Saved ' + name + '. Open Add up results to inspect it.') : 'Download unavailable in this browser.');
      }
    }

    var hashStrNow = (window.location && window.location.hash) || '';
    var hashCfg = hashStrNow === '#import-draft' ? null : parseHashParams(hashStrNow);
    var resolver = window.AlloStoryPathway;
    function readAdventure(raw) {
      try { return api.normalizeAdventure(JSON.parse(String(raw || '{}').slice(0, 6000))); }
      catch (_) { return {}; }
    }
    function invalidListeningLink(params) {
      return !!(params && params.listening && !api.listeningChoice(params.listening, null, []));
    }
    function checkLaunch(params) {
      if (resolver) {
        var handoff = resolver.resolve(params);
        resolver.present(mount, handoff);
        if (handoff) {
          if (handoff.blocked) return null;
          params = handoff.params;
          if (params.skill === 'equivalent-fractions' && !params.story) params.story = 'mina';
        }
      }
      if (!params) return {};
      var needsResolver = !resolver && (params.pathway || /^Step \d+: /.test(params.title || ''));
      var invalidWords = params.words != null && !api.lessonItems(params.subject, params.words).length;
      var mixedMath = params.subject === 'math' && String(params.words || '').split(/[\r\n,;]+/).some(api.trailFraction) &&
        !api.fractionList(params.words).length;
      var noAssignment = params.subject && params.title && !params.words && !params.story;
      var wrongFractions = params.skill === 'equivalent-fractions' && (params.subject !== 'math' || !api.fractionList(params.words).length);
      var wrongTimes = ((params.subject === 'math' && /:/.test(params.words)) || params.skill === 'clock-half-hours') &&
        (params.subject !== 'math' || !api.clockList(params.words).length);
      if (needsResolver || invalidListeningLink(params) || invalidWords || noAssignment || wrongFractions || mixedMath || wrongTimes) {
        var issue = document.createElement('p');
        issue.setAttribute('role', 'status');
        issue.textContent = needsResolver ? 'The Pathway lesson could not load. Reopen the lesson from the Pathway.' :
          invalidListeningLink(params) ? (/^custom-/.test(params.listening)
            ? 'Custom readings stay in the downloaded student file. Ask your teacher for that file.'
            : 'This link has an incomplete or invalid reading selection. Ask your teacher for a new link.') :
          wrongTimes ? 'Ask for a clock lesson with whole hours and half hours only.' :
          mixedMath ? 'This link mixes fraction bars with other practice. Ask for a separate fraction lesson or math fact list.' :
          'This link has no usable practice items. Ask for the complete lesson link or choose another trail.';
        var open = document.createElement('a'); open.href = 'packets-story-trail.html'; open.textContent = 'Open Story Trail';
        mount.textContent = ''; mount.appendChild(issue); mount.appendChild(open);
        return null;
      }
      return params;
    }
    // Keep a lesson through a refresh of this history entry. Never keep a
    // nickname, mailbox, secret, turn-in link or arbitrary hash parameter.
    function rememberLesson(params, browsing) {
      var lesson = {};
      ['subject', 'words', 'title', 'seed', 'story', 'route', 'stop3', 'classic', 'homelang', 'listening', 'soundbook',
        'pathway', 'step', 'skill', 'adventure', 'rate', 'font'].forEach(function (k) {
        if (typeof params[k] === 'string') lesson[k] = params[k].slice(0, k === 'words' ? 8000 : 6000);
      });
      return browsing ? { trailLesson: lesson, trailBrowse: true } : { trailLesson: lesson };
    }
    var browsing = false;
    if (!hashStrNow && window.history && window.history.state && window.history.state.trailLesson) {
      hashCfg = window.history.state.trailLesson;
      browsing = window.history.state.trailBrowse === true;
    }
    function hasMailbox(params) {
      return !!(params && (params['lite-turnin'] || params.mb || params.practice || params.mailbox));
    }
    if (hasMailbox(hashCfg)) scrubSensitiveHash(rememberLesson(hashCfg));
    var resetMailboxStatus;
    hashCfg = checkLaunch(hashCfg);
    if (!hashCfg) {
      window.addEventListener('hashchange', function () { window.location.reload(); });
      return;
    }
    var linkedLesson = hashCfg.pathway ? hashCfg : null;
    var startAdventure = readAdventure(hashCfg.adventure);
    // Optional previews are standalone links. They cannot override an
    // assignment, an import or mailbox parameters.
    function activityLink(hash) {
      var match=/^#(make|read)=([a-z]+)$/.exec(hash);
      return match && api.trailWorld(match[2]) ? {reading:match[1]==='read',id:match[2]} : null;
    }
    function startActivity(link,match) {
      if (link.reading) trail.openReadTogether(link.id);
      else trail.openPostcardActivity(link.id,match);
    }
    var warmup=activityLink(hashStrNow);
    if (warmup) startAdventure={world:warmup.id};
    var adventureEditor = null;
    var startSubject = (hashCfg && (hashCfg.subject === 'math' || hashCfg.subject === 'vocab' || hashCfg.subject === 'phonics'))
      ? hashCfg.subject : 'phonics';
    function defaultPractice(subject) {
      return subject === 'math' ? PRESETS.make10 : (subject === 'vocab' ? PRESETS.scienceVocab : PRESETS.digraphs);
    }
    var defaults = defaultPractice(startSubject);
    var startWords = hashCfg.words || defaults.words;
    var startTitle = (hashCfg && hashCfg.title) ? hashCfg.title.slice(0, 64) : (hashCfg && hashCfg.words ? 'My practice trail' : defaults.title);
    var startSeed = (hashCfg && hashCfg.seed) ? hashCfg.seed.slice(0, 40) : defaults.seed;
    var startLearner = (hashCfg && (hashCfg.learner || hashCfg.student)) ? String(hashCfg.learner || hashCfg.student).slice(0, 40) : 'Explorer';
    var homePackMap = api.HOME_ENCOURAGEMENT || Object.create(null);
    var startHomeLang = (hashCfg && hashCfg.homelang && Object.prototype.hasOwnProperty.call(homePackMap, hashCfg.homelang)) ? hashCfg.homelang : '';
    function sanitizeCustomPassageHost(raw) {
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
      if (typeof api.sanitizeCustomPassage === 'function') return api.sanitizeCustomPassage(raw);
      var rawText = String(raw.text || '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 700);
      if (!rawText) return null;
      var parts = rawText.split(/(?<=[.!?])\s+|\r?\n+/).map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 6);
      if (!parts.length) return null;
      var title = String(raw.title || '').replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, 60) || 'Class reading passage';
      var scene = (typeof raw.scene === 'string' && Object.prototype.hasOwnProperty.call(VALID_CUSTOM_SCENES, raw.scene)) ? raw.scene : 'pond';
      var question = String(raw.question || '').replace(/<[^>]*>/g, '').replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 140);
      var rawAns = parseInt(raw.answerLine, 10);
      var answerLine = (isFinite(rawAns) && rawAns >= 0) ? Math.min(rawAns, parts.length - 1) : 0;
      var out = { title: title, scene: scene, text: parts.join(' '), sentences: parts };
      if (question) { out.question = question; out.answerLine = answerLine; }
      return out;
    }
    function readCustomPassageFromForm() {
      if (!customTextEl) return null;
      var txt = String(customTextEl.value || '').trim();
      if (!txt) return null;
      var cpPayload = {
        title: customTitleEl ? customTitleEl.value : '',
        scene: customSceneEl ? customSceneEl.value : 'pond',
        text: txt,
        question: customQuestionEl ? customQuestionEl.value : '',
        answerLine: customAnswerLineEl ? parseInt(customAnswerLineEl.value, 10) : 0
      };
      if (customAudioDataUri) cpPayload.audioDataUri = customAudioDataUri;
      return sanitizeCustomPassageHost(cpPayload);
    }
    function loadSavedCustomList() {
      return typeof api.loadSavedCustomPassages === 'function' ? api.loadSavedCustomPassages(window) : [];
    }
    function collectActiveCustomPassages() {
      // "All saved" must never replace one of the five texts with an unsaved
      // draft or a private recording from the editor.
      return api.sanitizeCustomPassagesList(draftPassages || loadSavedCustomList());
    }
    function syncCustomListeningOption(cp) {
      if (!listeningEl) return;
      var existing = listeningEl.querySelector('option[value="custom-read"]');
      if (cp || (existing && listeningEl.value === 'custom-read' && customTextEl.value.trim())) {
        if (!existing) {
          existing = document.createElement('option');
          existing.value = 'custom-read';
          var firstGroup = listeningEl.querySelector('optgroup');
          if (firstGroup) listeningEl.insertBefore(existing, firstGroup);
          else listeningEl.appendChild(existing);
        }
        existing.textContent = cp ? 'Custom passage: ' + cp.title : 'Custom passage · check text';
      } else if (existing) {
        if (listeningEl.value === 'custom-read') listeningEl.value = '';
        existing.remove();
      }
      var allCustom = collectActiveCustomPassages();
      var allOpt = listeningEl.querySelector('option[value="custom-all"]');
      if (allCustom.length) {
        if (!allOpt) {
          allOpt = document.createElement('option');
          allOpt.value = 'custom-all';
          var insertBeforeNode = listeningEl.querySelector('option[value="custom-read"]') || listeningEl.querySelector('optgroup');
          if (insertBeforeNode) listeningEl.insertBefore(allOpt, insertBeforeNode);
          else listeningEl.appendChild(allOpt);
        }
        allOpt.textContent = (draftPassages ? 'Passages in this saved trail' : 'All saved custom passages') + ' (' + allCustom.length + ')';
      } else if (allOpt) {
        if (listeningEl.value === 'custom-all') listeningEl.value = '';
        allOpt.remove();
      }
    }
    function isPreviewMotionAllowed() {
      var prefs = (trail && typeof trail.getUdlPrefs === 'function') ? trail.getUdlPrefs() : null;
      if (prefs && prefs.reducedMotion) return false;
      if (window && typeof window.matchMedia === 'function') {
        try {
          if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
        } catch (_) {}
      }
      return true;
    }
    function syncCustomScenePreview() {
      var sc = (customSceneEl && Object.prototype.hasOwnProperty.call(VALID_CUSTOM_SCENES, customSceneEl.value)) ? customSceneEl.value : 'pond';
      if (!customScenePreviewEl || typeof api.createLiveScenePreviewController !== 'function') return;
      if (!scenePreviewCtrl) {
        scenePreviewCtrl = api.createLiveScenePreviewController(document, customScenePreviewEl, {
          initialScene: sc,
          win: window,
          motionOkayFn: isPreviewMotionAllowed
        });
      } else {
        if (typeof scenePreviewCtrl.getScene === 'function' && scenePreviewCtrl.getScene() !== sc) {
          scenePreviewCtrl.setScene(sc);
        } else {
          if (!isPreviewMotionAllowed() && typeof scenePreviewCtrl.isPlaying === 'function' && scenePreviewCtrl.isPlaying()) {
            scenePreviewCtrl.stop();
          }
          if (typeof scenePreviewCtrl.syncMotion === 'function') scenePreviewCtrl.syncMotion();
        }
      }
    }
    function syncCustomScenePills() {
      if (!customScenePillsEl || !customSceneEl) return;
      var cur = Object.prototype.hasOwnProperty.call(VALID_CUSTOM_SCENES, customSceneEl.value) ? customSceneEl.value : 'pond';
      Array.prototype.forEach.call(customScenePillsEl.querySelectorAll('[data-st-custom-scene]'), function (btn) {
        btn.setAttribute('aria-pressed', String(btn.getAttribute('data-st-custom-scene') === cur));
      });
      syncCustomScenePreview();
    }
    function resolvePrintablePassageTask(listenVal, cp) {
      var id = String(listenVal || '');
      var direct = id && typeof api.listeningTask === 'function' ? api.listeningTask(id) : null;
      if (direct && (direct.kind === 'math' || direct.kind === 'sentence')) return direct;
      if (id === 'custom-all') {
        cp = collectActiveCustomPassages()[0];
      }
      if (isCustomListeningSelection(id) && !cp) return null;
      if ((id === 'custom-read' || id === 'custom-all' || (!id && cp)) && cp) {
        if (typeof api.buildCustomPassageTask === 'function') return api.buildCustomPassageTask(cp);
        var sents = Array.isArray(cp.sentences) && cp.sentences.length ? cp.sentences : [cp.text];
        var qs = [];
        if (cp.question) qs.push([cp.answerLine || 0, cp.question, 'Look back at each sentence to find the clue.', 'Sentence ' + ((cp.answerLine || 0) + 1) + ' gives the key detail.']);
        return {
          id: 'custom-read',
          kind: 'read',
          title: cp.title,
          data: { id: 'custom-read', title: cp.title, picture: cp.scene || 'pond', band: 'custom', bandLabel: 'Custom', isCustom: true, sentences: sents, questions: qs, retell: 'Tell what happened in your own words.' }
        };
      }
      var mappedId = isMultiPassageListeningId(id) ? api.listeningIds(id)[0] : id;
      var t = mappedId && typeof api.listeningTask === 'function' ? api.listeningTask(mappedId) : null;
      if (t) return t;
      var fb = typeof api.listeningTask === 'function' ? api.listeningTask('read1') : null;
      return (fb && fb.kind === 'read') ? fb : null;
    }
    function isMultiPassageListeningId(val) {
      if (api.isMultiPassageBundle) return api.isMultiPassageBundle(val);
      return val === 'read-all' || val === 'read-early' || val === 'read-growing' || val === 'read-fluent' || val === 'custom-all' ||
        val === 'math-all' || val === 'math-combine' || val === 'math-change' || val === 'math-compare' || val === 'math-equal' || val === 'math-multistep' ||
        val === 'sentence-all' || val === 'sentence-evidence';
    }
    function syncPrintPassageButton() {
      if (packetBuilder) packetBuilder.sync();
      var listenVal = listeningEl ? listeningEl.value : '';
      var cpNow = readCustomPassageFromForm();
      if (useCustomBtn) {
        useCustomBtn.disabled = !cpNow || listenVal === 'custom-read';
        useCustomBtn.textContent = cpNow && listenVal === 'custom-read' ? 'Selected for the offline student file' : 'Use this passage in the student file';
      }
      if (printPassageBtn) {
        var task = resolvePrintablePassageTask(listenVal, cpNow);
        if (task && task.kind === 'math') {
          printPassageBtn.textContent = 'Print math sheet: ' + task.title + ' (.html)';
          printPassageBtn.disabled = typeof api.buildPrintableMathStoryHtml !== 'function';
        } else if (task && task.kind === 'sentence') {
          printPassageBtn.textContent = 'Print sentence sheet: ' + task.title + ' (.html)';
          printPassageBtn.disabled = typeof api.buildPrintableSentenceHtml !== 'function';
        } else {
          printPassageBtn.textContent = task ? ('Print passage sheet: ' + task.title + ' (.html)') : 'Print passage sheet (.html)';
          printPassageBtn.disabled = !(task && typeof api.buildPrintablePassageHtml === 'function');
        }
      }
      if (printZineBtn) {
        var zTask = resolvePrintablePassageTask(listenVal, cpNow);
        var isReadZ = !!(zTask && zTask.kind === 'read');
        printZineBtn.textContent = isReadZ ? ('Print pocket mini-book: ' + zTask.title + ' (.html)') : 'Print pocket mini-book (.html)';
        printZineBtn.disabled = !(isReadZ && typeof api.buildPrintableZineHtml === 'function');
      }
      if (printAnthologyBtn) {
        var canAnthology = isMultiPassageListeningId(listenVal) && (typeof api.buildPrintableListeningPackHtml === 'function' || typeof api.buildPrintableAnthologyHtml === 'function');
        var cList = listenVal === 'custom-all' ? collectActiveCustomPassages() : [];
        var bundleIds = canAnthology && typeof api.listeningIds === 'function' ? api.listeningIds(listenVal, null, cList) : [];
        if (canAnthology && bundleIds.length > 0) {
          printAnthologyBtn.hidden = false;
          printAnthologyBtn.disabled = false;
          if (listenVal === 'read-early') printAnthologyBtn.textContent = 'Print reading pack: Early animated passages (' + readCount('read-early') + ' · .html)';
          else if (listenVal === 'read-growing') printAnthologyBtn.textContent = 'Print reading pack: Growing animated passages (' + readCount('read-growing') + ' · .html)';
          else if (listenVal === 'read-fluent') printAnthologyBtn.textContent = 'Print reading pack: Fluent animated passages (' + readCount('read-fluent') + ' · .html)';
          else if (listenVal === 'math-all') printAnthologyBtn.textContent = 'Print math stories pack: All 18 math stories (.html)';
          else if (listenVal === 'math-combine') printAnthologyBtn.textContent = 'Print math stories pack: Combine (3 · .html)';
          else if (listenVal === 'math-change') printAnthologyBtn.textContent = 'Print math stories pack: Change (3 · .html)';
          else if (listenVal === 'math-compare') printAnthologyBtn.textContent = 'Print math stories pack: Compare (3 · .html)';
          else if (listenVal === 'math-equal') printAnthologyBtn.textContent = 'Print math stories pack: Equal groups (3 · .html)';
          else if (listenVal === 'math-multistep') printAnthologyBtn.textContent = 'Print math stories pack: Two-step (6 · .html)';
          else if (listenVal === 'sentence-all') printAnthologyBtn.textContent = 'Print sentence pack: All 15 sentence sheets (.html)';
          else if (listenVal === 'sentence-evidence') printAnthologyBtn.textContent = 'Print sentence pack: Cause, contrast & evidence (6 · .html)';
          else if (listenVal === 'read-all') {
            printAnthologyBtn.textContent = 'Print reading pack: All ' + readCount('read-all') + ' animated passages (.html)';
          } else if (listenVal === 'custom-all') {
            printAnthologyBtn.textContent = 'Print reading pack: All ' + bundleIds.length + ' saved custom passage' + (bundleIds.length === 1 ? '' : 's') + ' (.html)';
          } else {
            printAnthologyBtn.textContent = 'Print reading pack (' + bundleIds.length + ' · .html)';
          }
        } else {
          printAnthologyBtn.hidden = true;
          printAnthologyBtn.disabled = true;
        }
      }
    }
    function updateCustomPassageUi() {
      var cp = readCustomPassageFromForm();
      var error = api.inspectCustomPassageText && customTextEl ? api.inspectCustomPassageText(customTextEl.value).error : '';
      if (!error && !cp && customTextEl && customTextEl.value.trim()) error = 'Enter at least one sentence of plain text.';
      if (customValidation) {
        customValidation.textContent = error;
        customValidation.hidden = !error;
        customTextEl.setAttribute('aria-invalid', String(!!error));
        customTextEl.setAttribute('aria-describedby', 'st-custom-count st-custom-validation');
      }
      if (saveCustomLibBtn) saveCustomLibBtn.disabled = !!error;
      if (customSentences) {
        customSentences.textContent = '';
        customSentences.hidden = !cp;
      }
      if (customAnswerLineEl) {
        Array.prototype.forEach.call(customAnswerLineEl.options, function (opt, i) {
          var sentence = cp && cp.sentences[i];
          opt.disabled = !sentence;
          opt.textContent = 'Sentence ' + (i + 1) + (sentence ? ' · ' + sentence.slice(0, 48) + (sentence.length > 48 ? '…' : '') : '');
          if (sentence && customSentences) {
            var li = document.createElement('li');
            li.textContent = sentence;
            if (cp.question && cp.answerLine === i) {
              var badge = document.createElement('strong');
              badge.textContent = ' · Answer';
              li.appendChild(badge);
            }
            customSentences.appendChild(li);
          }
        });
        if (cp) customAnswerLineEl.value = String(cp.answerLine);
      }
      syncCustomScenePills();
      syncCustomListeningOption(cp);
      syncPrintPassageButton();
      if (customCountEl) {
        var n = cp && Array.isArray(cp.sentences) ? cp.sentences.length : 0;
        customCountEl.textContent = n ? ('(' + n + ' of 6 sentence' + (n === 1 ? '' : 's') + ' ready)') : '(Optional — add 1 to 6 sentences)';
      }
      if (clearCustomBtn) {
        var anyText = !!((customTitleEl && customTitleEl.value.trim()) || (customTextEl && customTextEl.value.trim()) || (customQuestionEl && customQuestionEl.value.trim()));
        clearCustomBtn.disabled = !anyText;
      }
      return cp;
    }
    // The reading sets can grow, so ask the engine how many each one holds.
    function readCount(bundle) {
      return typeof api.listeningIds === 'function' ? api.listeningIds(bundle, null, []).length : 0;
    }
    function normalizeListeningChoice(val, cp, customList) {
      var customObj = arguments.length >= 2 ? cp : readCustomPassageFromForm();
      var list = Array.isArray(customList) ? customList : collectActiveCustomPassages();
      if (val === 'custom-all') customObj = null;
      if (typeof api.listeningChoice === 'function') return api.listeningChoice(val, customObj, list);
      if (val === 'read-all' || val === 'read-early' || val === 'read-growing' || val === 'read-fluent') return val;
      if (val === 'custom-all') return list.length ? 'custom-all' : '';
      if (val === 'custom-read' && (customObj || list.length)) return 'custom-read';
      return val && typeof api.listeningTask === 'function' && api.listeningTask(val) ? val : '';
    }
    function listeningSummaryLabel(val, cp, customList) {
      var customObj = arguments.length >= 2 ? cp : readCustomPassageFromForm();
      var list = Array.isArray(customList) ? customList : collectActiveCustomPassages();
      if (val === 'custom-all') customObj = null;
      if (isMultiPassageListeningId(val) || (typeof val === 'string' && val.indexOf('custom-read') === 0)) {
        if (typeof api.listeningBundleLabel === 'function') {
          var lbl = api.listeningBundleLabel(val, customObj, list);
          if (lbl) return lbl;
        }
        if (val === 'read-all') {
          if (list.length > 1) return 'All ' + readCount('read-all') + ' animated passages + ' + list.length + ' Custom';
          return (customObj || list.length) ? 'All ' + readCount('read-all') + ' animated passages + custom' : 'All ' + readCount('read-all') + ' animated passages';
        }
        if (val === 'read-early') return 'Early animated passages (' + readCount('read-early') + ' · Gr 1–2)';
        if (val === 'read-growing') return 'Growing animated passages (' + readCount('read-growing') + ' · Gr 3–5)';
        if (val === 'read-fluent') return 'Fluent animated passages (' + readCount('read-fluent') + ' · Gr 4–6)';
        if (val === 'custom-all') {
          if (list.length === 1) return 'Custom passage: ' + list[0].title;
          return list.length > 1 ? ('All ' + list.length + ' saved custom passages') : 'All saved custom passages';
        }
        if (val === 'custom-read') return customObj ? ('Custom passage: ' + customObj.title) : (list[0] ? ('Custom passage: ' + list[0].title) : '');
      }
      var lt = val && typeof api.listeningTask === 'function' ? api.listeningTask(val) : null;
      return lt && lt.title ? lt.title : '';
    }
    var startListening = hashCfg ? normalizeListeningChoice(hashCfg.listening, null, []) : '';
    setListeningChoice(startListening);
    var startSoundBook = api.soundBookChoice(hashCfg && hashCfg.soundbook);
    if (soundBookEl) soundBookEl.value = startSoundBook;
    var startStory = api.storyChoice(hashCfg && hashCfg.story);
    if (storyEl) storyEl.value = startStory;
    // An adventure supplies a visitor for that lesson only. Remember the
    // teacher's choice separately so a skill change can restore it.
    var chosenStory = browsing ? '' : startStory;
    function chooseStory(value) {
      chosenStory = api.storyChoice(value);
      if (storyEl) storyEl.value = chosenStory;
    }
    var startStop3 = (hashCfg && (hashCfg.stop3 === 'lantern' || hashCfg.stop3 === 'lighthouse')) ? hashCfg.stop3 : '';
    var startRouteKey = (hashCfg && hashCfg.route) ? resolveRouteKey(hashCfg.route, startStop3) : '';
    var startRouteSpec = startRouteKey ? ROUTE_CHOICES[startRouteKey] : null;
    var hashStop3 = startRouteKey ? '' : startStop3;
    var startClassic = !!(hashCfg && (hashCfg.classic === '1' || hashCfg.classic === 'true'));

    var SHARED_UDL_KEY = 'alloflow-packets-udl/1';
    var syncingSharedUdl = false;
    var syncingTrailFromShared = false;
    function readSharedPacketUdl() {
      try {
        var raw = window.localStorage && window.localStorage.getItem(SHARED_UDL_KEY);
        if (!raw) return null;
        var p = JSON.parse(raw);
        return (p && typeof p === 'object') ? p : null;
      } catch (_) { return null; }
    }
    function applySharedUdlAttrs(p) {
      var r = document.documentElement;
      if (!r || !p) return;
      if (p.large) r.setAttribute('data-udl-large', '1'); else r.removeAttribute('data-udl-large');
      if (p.spacing) r.setAttribute('data-udl-spacing', '1'); else r.removeAttribute('data-udl-spacing');
      if (p.warm && !p.hc) r.setAttribute('data-udl-warm', '1'); else r.removeAttribute('data-udl-warm');
      if (p.hc) r.setAttribute('data-udl-hc', '1'); else r.removeAttribute('data-udl-hc');
      if (p.font) r.setAttribute('data-udl-font', '1'); else r.removeAttribute('data-udl-font');
      if (p.slow) r.setAttribute('data-udl-slow', '1'); else r.removeAttribute('data-udl-slow');
    }
    function syncSharedPacketUdl(patch) {
      if (syncingTrailFromShared) return;
      try {
        if (!window.localStorage || typeof window.localStorage.setItem !== 'function') return;
        var cur = readSharedPacketUdl() || { large: false, spacing: false, warm: false, hc: false, font: false, slow: false, lang: 'en' };
        var next = {
          large: patch.large !== undefined ? !!patch.large : !!cur.large,
          spacing: patch.spacing !== undefined ? !!patch.spacing : !!cur.spacing,
          warm: patch.warm !== undefined ? !!patch.warm : !!cur.warm,
          hc: patch.hc !== undefined ? !!patch.hc : !!cur.hc,
          font: patch.font !== undefined ? !!patch.font : !!cur.font,
          slow: patch.slow !== undefined ? !!patch.slow : !!cur.slow,
          srQuiet: !!cur.srQuiet,
          lang: patch.lang !== undefined ? String(patch.lang || 'en') : String(cur.lang || 'en'),
        };
        window.localStorage.setItem(SHARED_UDL_KEY, JSON.stringify(next));
        applySharedUdlAttrs(next);
        if (window.AlloPacketUdl && typeof window.AlloPacketUdl.getPrefs === 'function' && typeof window.AlloPacketUdl.setPref === 'function') {
          syncingSharedUdl = true;
          try {
            var curBar = window.AlloPacketUdl.getPrefs() || {};
            ['large', 'spacing', 'warm', 'hc', 'font', 'slow'].forEach(function (k) {
              if (patch[k] !== undefined && !!curBar[k] !== !!next[k]) {
                window.AlloPacketUdl.setPref(k, !!next[k]);
              }
            });
            if (patch.lang !== undefined && String(curBar.lang || 'en') !== next.lang && typeof window.AlloPacketUdl.setLang === 'function') {
              window.AlloPacketUdl.setLang(next.lang, { fromPageSelect: true });
            }
          } finally {
            syncingSharedUdl = false;
          }
        }
      } catch (_) {}
    }
    function getSharedSlowRate() {
      try {
        if (window.AlloPacketUdl && typeof window.AlloPacketUdl.getPlaybackRate === 'function') {
          var r = Number(window.AlloPacketUdl.getPlaybackRate());
          if (r > 0 && r < 1) return r;
        }
        var docEl = document.documentElement;
        if (docEl && docEl.getAttribute('data-udl-slow') === '1') return 0.85;
      } catch (_) {}
      return 1;
    }
    var initialSharedUdl = readSharedPacketUdl();
    var lastSharedLang = (initialSharedUdl && initialSharedUdl.lang) || 'en';
    function updateEncouragement() {
      if (packetBuilder) packetBuilder.showLanguage();
      if (trail && trail.setHomeLanguage) trail.setHomeLanguage(homeLangEl.value);
      updateExportSummary();
    }
    if (initialSharedUdl) {
      applySharedUdlAttrs(initialSharedUdl);
      if ((!startHomeLang || startHomeLang === 'none' || startHomeLang === 'en') && initialSharedUdl.lang && initialSharedUdl.lang !== 'en' && homeLangEl && homeLangEl.querySelector('option[value="' + initialSharedUdl.lang + '"]')) {
        startHomeLang = initialSharedUdl.lang;
      }
    }
    if (homeLangEl) {
      homeLangEl.addEventListener('change', function () {
        var val = String(homeLangEl.value || '').trim().toLowerCase();
        var mapped = (!val || val === 'none') ? 'en' : val;
        lastSharedLang = mapped;
        if (readSharedPacketUdl() || mapped !== 'en') {
          syncSharedPacketUdl({ lang: mapped });
        }
      });
    }
    var syncSharedToTrail = function (updated) {
      var prefs = updated && typeof updated === 'object' ? updated : {};
      applySharedUdlAttrs(prefs);
      if (syncingSharedUdl) return;
      if (typeof trail !== 'undefined' && trail && typeof trail.getUdlPrefs === 'function' && typeof trail.setUdlPrefs === 'function') {
        var curTrail = trail.getUdlPrefs();
        var wantSlow = !!prefs.slow;
        var curSlow = !!(curTrail && (curTrail.slowAudio || (typeof curTrail.audioRate === 'number' && curTrail.audioRate < 1)));
        var patch = {};
        var changed = false;
        if (wantSlow && !curSlow) {
          patch.slowAudio = true;
          patch.audioRate = 0.85;
          changed = true;
        } else if (!wantSlow && curSlow) {
          patch.slowAudio = false;
          patch.audioRate = 1;
          changed = true;
        }
        if (changed) {
          syncingTrailFromShared = true;
          try { trail.setUdlPrefs(patch); } finally { syncingTrailFromShared = false; }
        }
      }
      if (homeLangEl && typeof prefs.lang === 'string' && prefs.lang !== lastSharedLang) {
        lastSharedLang = prefs.lang;
        var nextHome = (!prefs.lang || prefs.lang === 'en') ? '' : prefs.lang.toLowerCase();
        if ((!nextHome || Object.prototype.hasOwnProperty.call(homePackMap, nextHome)) && homeLangEl.value !== nextHome) {
          homeLangEl.value = nextHome;
          updateEncouragement();
        }
      }
    };
    window.addEventListener('storage', function (ev) {
      if (ev && ev.key === SHARED_UDL_KEY) {
        syncSharedToTrail(readSharedPacketUdl() || {});
      }
    });
    window.addEventListener('alloflow-udl-change', function (ev) {
      var detail = ev && ev.detail && typeof ev.detail === 'object' ? ev.detail : null;
      var nextPrefs = (detail && detail.prefs && typeof detail.prefs === 'object')
        ? detail.prefs
        : (detail && (detail.slow !== undefined || detail.large !== undefined) ? detail : readSharedPacketUdl());
      syncSharedToTrail(nextPrefs || {});
    });

    if (subjectEl) subjectEl.value = startSubject;
    if (wordsEl) wordsEl.value = startWords;
    if (titleEl) titleEl.value = startTitle;
    if (seedEl) seedEl.value = startSeed;
    if (learnerEl) learnerEl.value = startLearner;
    if (homeLangEl) homeLangEl.value = startHomeLang;
    if (packetBuilder) packetBuilder.showLanguage();
    if (routeEl) routeEl.value = startRouteKey;
    if (classicMechEl) classicMechEl.checked = startClassic;
    if (hashCfg && (hashCfg.words || hashCfg.learner || hashCfg.student || hasMailbox(hashCfg))) scrubSensitiveHash(rememberLesson(hashCfg, browsing));

    function stopBrowserFallbackSpeech() {
      try {
        if (window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') {
          window.speechSynthesis.cancel();
        }
      } catch (_) {}
    }
    function speakWithBrowserFallback(text, rate, onDone) {
      var clean = String(text || '').replace(/\s+/g, ' ').trim();
      var done = typeof onDone === 'function' ? onDone : function () {};
      if (!clean) { done(); return false; }
      try {
        if (!window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== 'function') {
          done();
          return false;
        }
        stopBrowserFallbackSpeech();
        var utt = new window.SpeechSynthesisUtterance(clean);
        utt.lang = 'en-US';
        var voices = typeof window.speechSynthesis.getVoices === 'function' && window.speechSynthesis.getVoices();
        var local = voices && voices.find(function (v) { return v.localService && /^en[-_]/i.test(v.lang); });
        if (local) utt.voice = local;
        var baseRate = Number(rate) || 0.96;
        var sharedSlow = getSharedSlowRate();
        if (sharedSlow < 1 && baseRate > sharedSlow) baseRate = sharedSlow;
        utt.rate = Math.max(0.5, Math.min(2.0, baseRate));
        var settled = false;
        var finish = function () {
          if (settled) return;
          settled = true;
          done();
        };
        utt.onend = finish;
        utt.onerror = finish;
        window.speechSynthesis.speak(utt);
        return true;
      } catch (_) {
        done();
        return false;
      }
    }
    window.__stSpeakFallback = speakWithBrowserFallback;
    window.__stStopFallbackSpeech = stopBrowserFallbackSpeech;

    // A finished visit advances the seed. Remember the chosen lesson, so a
    // child can switch neighbors after a visit or a reload, including on day 2.
    var freePlayLesson = browsing ? hashCfg : null;
    var trail = api.mountStoryTrail(mount, {
      speakFallback: speakWithBrowserFallback,
      initialConfig: {
        adventure: startAdventure, skill: hashCfg.skill || '', pathway: hashCfg.pathway || '', step: hashCfg.step || '', phrases: hashCfg.phrases || [],
        subject: startSubject,
        words: startWords,
        seed: startSeed,
        title: startTitle,
        learner: startLearner,
        homeLang: startHomeLang,
        listening: startListening,
        story: startStory,
        soundBook: startSoundBook,
        stop1: startRouteSpec ? startRouteSpec.stop1 : '',
        stop2: startRouteSpec ? startRouteSpec.stop2 : '',
        stop3: startRouteSpec ? startRouteSpec.stop3 : hashStop3,
        classicMechanics: startClassic
      },
      // Offer an easy way into the harbor on a fresh visit. An assignment,
      // imported draft, saved plan or station link keeps its own start screen.
      showFerryLessons: function (run) {
        return !hashStrNow && !Object.keys(hashCfg).length && !linkedLesson &&
          run.subject === startSubject && run.seedRaw === startSeed && run.title === startTitle &&
          run.words.join(',') === api.lessonItems(startSubject, startWords).join(',');
      },
      showVillageLessons: function (run) {
        var lesson = freePlayLesson;
        return !!lesson && !linkedLesson && !hashStrNow && run.subject === lesson.subject &&
          run.visitor.id === lesson.story && run.title === lesson.title &&
          run.words.join(',') === api.lessonItems(lesson.subject, lesson.words).join(',');
      },
      onFerryLesson: function (id) {
        setAdventureStarter(id, true);
        var selected = readConfigFromForm();
        scrubSensitiveHash(rememberLesson({
          subject: selected.subject, words: selected.words, title: selected.title, seed: selected.seed, story: selected.story,
          route: routeEl.value, adventure: JSON.stringify(selected.adventure), skill: selected.skill
        }, true));
      },
      onPlayerChange: function (code) {
        if (resetMailboxStatus) resetMailboxStatus();
        if (learnerEl) learnerEl.value = code;
        if (exportBtn) exportBtn.disabled = !trail.getLastResult();
        renderPreviewStops(trail.getCurrentRun()); updateExportSummary();
      },
      onExportResult: exportResult,
      onListeningChange: function (id) {
        var cp = readCustomPassageFromForm();
        var cList = collectActiveCustomPassages();
        var normId = normalizeListeningChoice(id, cp, cList);
        syncCustomListeningOption(cp);
        setListeningChoice(normId);
        var label = listeningSummaryLabel(normId, isCustomListeningSelection(normId) ? cp : null, isCustomListeningSelection(normId) ? cList : []);
        updateExportSummary();
        if (normId === 'read-all') setStatus('Added all ' + readCount('read-all') + ' built-in passages to the next student file.');
        else if (normId === 'read-early') setStatus('Added Early animated passages (' + readCount('read-early') + ' · Gr 1–2) to the next student file.');
        else if (normId === 'read-growing') setStatus('Added Growing animated passages (' + readCount('read-growing') + ' · Gr 3–5) to the next student file.');
        else if (normId === 'read-fluent') setStatus('Added Fluent animated passages (' + readCount('read-fluent') + ' · Gr 4–6) to the next student file.');
        else if (normId === 'custom-all') setStatus('Added all ' + cList.length + ' saved custom passage(s) to the next student file.');
        else setStatus(label ? ('Added “' + label + '” to the next student file.') : 'Removed the extra listening activity.');
      },
      onUdlChange: function (nextPrefs) {
        if (nextPrefs) {
          var nextSlow = !!(nextPrefs.slowAudio || (typeof nextPrefs.audioRate === 'number' && nextPrefs.audioRate < 1));
          if (defaultRateEl) defaultRateEl.value = String(typeof nextPrefs.audioRate === 'number' ? nextPrefs.audioRate : (nextPrefs.slowAudio ? 0.8 : 1));
          if (defaultFontEl) defaultFontEl.value = nextPrefs.readFont || 'sans';
          syncSharedPacketUdl({
            large: !!nextPrefs.largePrint,
            spacing: !!nextPrefs.textSpacing,
            font: nextPrefs.readFont === 'dyslexia' || nextPrefs.readFont === 'open' || nextPrefs.readFont === 'friendly',
            slow: nextSlow,
          });
        }
        syncCustomScenePreview();
        updateExportSummary();
      },
      onSoundList: function (words) {
        cancelClipRequest();
        subjectEl.value = 'phonics';
        wordsEl.value = words.join(', ');
        titleEl.value = 'Sound bank · ' + words.slice(0, 3).join(', ');
        markStarter();
        applyForm();
        var go = mount.querySelector('[data-st-action="start-trail"]');
        if (go) go.focus();
      },
      onSettingChange: function () { updateExportSummary(); },
      onRunChange: function (activeRun) {
        renderPreviewStops(activeRun);
        updateExportSummary();
      },
      onRunComplete: function () {
        if (exportBtn) exportBtn.disabled = false;
        if (trail && typeof trail.getCurrentRun === 'function') renderPreviewStops(trail.getCurrentRun());
        updateWordCount();
        setStatus('Trail complete. Review practice or save the results as a JSON file.');
      },
      onNextDay: function (ready, finished) {
        // A teacher may be editing a different list while the pupil finishes.
        if (subjectEl.value === finished.subject && wordsEl.value === finished.words &&
            seedEl.value.trim() === finished.seed && titleEl.value.trim() === finished.title) {
          seedEl.value = ready.seedRaw;
          hashStop3 = '';
          if (routeEl.value) routeEl.value = routeKeyForStops(ready.route);
          syncRouteComposer();
        }
        renderPreviewStops(ready);
        setStatus('Keepsake placed. The plan shows the next trail. Choose Save results to download the lesson just completed.');
      }
    });
    if (initialSharedUdl && initialSharedUdl.slow && trail && typeof trail.getUdlPrefs === 'function' && typeof trail.setUdlPrefs === 'function') {
      var bootTrailPrefs = trail.getUdlPrefs();
      if (!bootTrailPrefs || (!bootTrailPrefs.slowAudio && !(typeof bootTrailPrefs.audioRate === 'number' && bootTrailPrefs.audioRate < 1))) {
        syncingTrailFromShared = true;
        try { trail.setUdlPrefs({ slowAudio: true, audioRate: 0.85 }); } finally { syncingTrailFromShared = false; }
      }
    }
    if (trail && typeof trail.getCurrentRun === 'function') renderPreviewStops(trail.getCurrentRun());
    updateWordCount();
    function adventureContext(cfg, prepared) {
      var state = trail && trail.getCottageState();
      var live = prepared || api.createStoryRun(Object.assign({}, cfg, { previousRoute: state && state.lastRoute }));
      var preset = live.villageStudy && live.villageStudy === live.visitor.id ? live.visitor.id + '-' + live.subject :
        live.harborStudy ? 'mina-pilot' : live.harborVocab ? 'mina-signal' :
        live.visitor.id === 'mina' && live.skill === 'equivalent-fractions' ? 'mina-fractions' : '';
      return { story: live.visitor.id, episode: api.getVisitorEpisode(live.visitor.id, state || {}).episode, title: cfg.title,
        subject: cfg.subject, words: cfg.words, route: live.route, skill: live.goal, preset: preset,
        liveWorld: trail && trail.getCurrentRun().adventure.world || '' };
    }
    var starterRoute = browsing ? startRouteKey : '';
    function setAdventureStarter(action, fromMap) {
      var math = action === 'mina-fractions', vocab = action === 'mina-signal';
      var key = action.split('-');
      var lesson = api.villageLesson(key[0],key[1]);
      if (key[0] !== 'mina' && !lesson) return;
      cancelClipRequest();
      draftPassages = draftGaps = null;
      draftDefaults = false;
      imported = { subject: '', pictures: {}, audioClips: {} };
      linkedLesson = null;
      if (resolver) resolver.present(mount, null);
      subjectEl.value = lesson ? lesson.subject : math ? 'math' : vocab ? 'vocab' : 'phonics';
      wordsEl.value = lesson ? lesson.words : math ? '1/2, 1/3, 1/4, 2/3, 3/4, 2/4, 3/6, 4/6, 6/8' : vocab ? api.harborVocabulary() : PRESETS.digraphs.words;
      seedEl.value = lesson ? lesson.seed : math ? 'ferry-flags-1' : vocab ? 'ferry-signal-1' : 'ferry-rescue-1';
      titleEl.value = lesson ? lesson.title : math ? 'Mina’s signal flags' : vocab ? 'Mina’s harbor log' : 'Mina and the last ferry';
      storyEl.value = lesson ? lesson.story : 'mina';
      var setting = document.getElementById('st-adv-world');
      if (setting) setting.value = '';
      freePlayLesson = fromMap ? { subject: subjectEl.value, title: titleEl.value, words: wordsEl.value, story: storyEl.value } : null;
      // Respect an explicit route, custom story and support choices.
      var policy = document.getElementById('st-adv-routePolicy');
      if (routeEl && (!routeEl.value || (starterRoute && routeEl.value === starterRoute && (!policy || policy.value !== 'fixed')))) {
        var route = lesson ? [lesson.stop1,lesson.stop2,lesson.stop3].join('-') : 'brook-crates';
        starterRoute = /^(brook|train)-(crates|garden)-lantern$/.test(route) ? route.slice(0,-8) : route;
        routeEl.value = starterRoute;
        if (policy && !policy.value) policy.value = 'choice';
      }
      hashStop3 = '';
      syncRouteComposer(); markStarter(); applyForm();
    }
    var planner = document.getElementById('st-adventure-editor');
    if (planner) {
      adventureEditor = createAdventureEditor(planner, function (value, action) {
        if (action) setAdventureStarter(action);
        else updateExportSummary();
      },function (id,opener,reading) {
        if (reading) trail.openReadTogether(id,opener);
        else trail.previewWorldStudio(id,opener);
      });
      adventureEditor.set(startAdventure, adventureContext(readConfigFromForm(), trail.getCurrentRun()));
    }
    updateExportSummary();
    if (warmup) startActivity(warmup,false);

    if (hashStrNow === '#import-draft' && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.takeDraft === 'function') {
      scrubSensitiveHash();
      window.AlloPacketHandoff.takeDraft().then(function (draft) {
        if (!draft || draft.kind !== 'story_trail') return;
        var dSubj = (draft.subject === 'math' || draft.subject === 'vocab') ? draft.subject : 'phonics';
        var dWords = Array.isArray(draft.words) ? draft.words.map(function (row) {
          if (dSubj !== 'vocab' || !row || typeof row !== 'object') return String(row || '');
          return [row.word, row.def, row.blank].join(' | ');
        }).join(dSubj === 'vocab' ? '\n' : ', ') : String(draft.words || '');
        var dTitle = String(draft.title || 'Story Trail Errand').slice(0, 64);
        if (subjectEl) subjectEl.value = dSubj;
        if (wordsEl && dWords) wordsEl.value = dWords;
        if (titleEl) titleEl.value = dTitle;
        if (seedEl && draft.seed) seedEl.value = String(draft.seed).slice(0, 40);
        if (classicMechEl && typeof draft.classicMechanics === 'boolean') classicMechEl.checked = draft.classicMechanics;
        var appliedUdl = [];
        if (draft.defaultUdl && typeof draft.defaultUdl === 'object' && trail && typeof trail.setUdlPrefs === 'function') {
          var udlPatch = {};
          var dUdl = draft.defaultUdl;
          if (typeof dUdl.readAloud === 'boolean') udlPatch.readAloud = dUdl.readAloud;
          if (typeof dUdl.slowAudio === 'boolean') udlPatch.slowAudio = dUdl.slowAudio;
          var dRate = Number(dUdl.audioRate);
          if (dRate === 0.75 || dRate === 0.8 || dRate === 1 || dRate === 1.15) udlPatch.audioRate = dRate;
          if (dUdl.readFont === 'sans' || dUdl.readFont === 'serif' || dUdl.readFont === 'friendly') udlPatch.readFont = dUdl.readFont;
          if (typeof dUdl.largePrint === 'boolean') udlPatch.largePrint = dUdl.largePrint;
          if (typeof dUdl.calm === 'boolean') udlPatch.calm = dUdl.calm;
          if (typeof dUdl.textSpacing === 'boolean') udlPatch.textSpacing = dUdl.textSpacing;
          if (typeof dUdl.reducedMotion === 'boolean') udlPatch.reducedMotion = dUdl.reducedMotion;
          if (typeof dUdl.duskMode === 'boolean') udlPatch.duskMode = dUdl.duskMode;
          if (typeof dUdl.autoAsk === 'boolean') udlPatch.autoAsk = dUdl.autoAsk;
          if (typeof dUdl.autoWord === 'boolean') udlPatch.autoWord = dUdl.autoWord;
          if (typeof dUdl.sound === 'boolean') udlPatch.sound = dUdl.sound;
          if (Object.keys(udlPatch).length) {
            trail.setUdlPrefs(udlPatch);
            if (typeof syncStep3UdlSelects === 'function') syncStep3UdlSelects();
            appliedUdl = formatActiveUdlLabels(udlPatch);
          }
        }
        imported = api.lessonMedia({ subject: dSubj, words: dWords, pictures: draft.pictures, audioClips: draft.audioClips });
        imported.subject = dSubj;
        var pics = imported.pictures, auds = imported.audioClips;
        var updatedRun = trail.updateConfig(readConfigFromForm());
        markStarter();
        renderPreviewStops(updatedRun);
        updateWordCount();
        updateExportSummary();
        var itemCount = Array.isArray(draft.words) ? draft.words.length : api.lessonItems(dSubj, dWords).length;
        var udlSuffix = appliedUdl.length ? (' · defaults: ' + appliedUdl.join(', ')) : '';
        var mediaSuffix = (Object.keys(pics).length || Object.keys(auds).length)
          ? (', ' + Object.keys(pics).length + ' local picture(s), ' + Object.keys(auds).length + ' local audio clip(s)')
          : '';
        setStatus('Loaded "' + dTitle + '" (' + itemCount + ' items' + mediaSuffix + udlSuffix + ').');
      }, function () {});
    }

    function readConfigFromForm() {
      var subj = subjectEl ? subjectEl.value : 'phonics';
      if (subj !== 'math' && subj !== 'vocab') subj = 'phonics';
      var lang = homeLangEl ? homeLangEl.value : '';
      if (!lang || !Object.prototype.hasOwnProperty.call(homePackMap, lang)) lang = '';
      var rKey = routeEl ? resolveRouteKey(routeEl.value, '') : '';
      var rSpec = rKey ? ROUTE_CHOICES[rKey] : null;
      var selection = listeningEl ? listeningEl.value : '';
      var cp = selection === 'custom-read' ? readCustomPassageFromForm() : null;
      var customList = selection === 'custom-all' ? collectActiveCustomPassages() : [];
      var cfg = {
        subject: subj,
        words: wordsEl ? wordsEl.value : PRESETS.digraphs.words,
        seed: seedEl && seedEl.value.trim() ? seedEl.value.trim() : 'wordwright-1',
        learner: learnerEl && learnerEl.value.trim() ? learnerEl.value.trim() : 'Explorer',
        title: titleEl && titleEl.value.trim() ? titleEl.value.trim() : 'Trail Errand',
        homeLang: lang,
        listening: normalizeListeningChoice(selection, cp, customList),
        customPassage: cp || undefined,
        customPassages: customList.length ? customList : undefined,
        story: api.storyChoice(storyEl && storyEl.value),
        soundBook: api.soundBookChoice(soundBookEl && soundBookEl.value),
        route: '',
        stop1: rSpec ? rSpec.stop1 : '',
        stop2: rSpec ? rSpec.stop2 : '',
        stop3: rSpec ? rSpec.stop3 : hashStop3,
        classicMechanics: !!(classicMechEl && classicMechEl.checked),
        hideCozyGarden: !!(cozyGardenToggleEl && !cozyGardenToggleEl.checked)
      };
      cfg.adventure = adventureEditor ? adventureEditor.get() : startAdventure;
      cfg.skill = subj === 'math' && api.fractionList(cfg.words).length ? 'equivalent-fractions' :
        subj === 'math' && api.clockList(cfg.words).length ? 'clock-half-hours' : '';
      var matches = linkedLesson && linkedLesson.subject === cfg.subject && linkedLesson.words === cfg.words && linkedLesson.title === cfg.title;
      cfg.pathway = matches ? linkedLesson.pathway : ''; cfg.step = matches ? linkedLesson.step : '';
      cfg.phrases = matches && Array.isArray(linkedLesson.phrases) ? linkedLesson.phrases : [];
      var data = imported.subject === subj ? imported : {};
      return Object.assign(cfg, api.lessonMedia({ subject: subj, words: cfg.words, pictures: data.pictures, audioClips: data.audioClips }));
    }

    function formatActiveUdlLabels(prefs) {
      var labels = [];
      if (!prefs || typeof prefs !== 'object') return labels;
      if (prefs.largePrint) labels.push('Large print');
      if (prefs.textSpacing) labels.push('Wide spacing');
      if (typeof prefs.audioRate === 'number' && prefs.audioRate !== 1) labels.push(prefs.audioRate + '× pace');
      else if (prefs.slowAudio) labels.push('0.8× pace');
      if (prefs.readFont === 'serif') labels.push('Story Serif');
      else if (prefs.readFont === 'friendly') labels.push('Open Friendly');
      if (prefs.calm) labels.push('Calm paper');
      if (prefs.reducedMotion) labels.push('Less motion');
      if (prefs.duskMode) labels.push('Warm dusk');
      if (prefs.focusGuide) labels.push('Focus guide');
      if (prefs.vowelTint) labels.push('Vowel tint');
      if (prefs.switchScan) labels.push('Switch scan');
      if (prefs.cpaFade) labels.push('CPA math fade');
      if (prefs.boardView) labels.push('Board view');
      if (prefs.sound === false) labels.push('Quiet sound');
      if (prefs.autoAsk === true) labels.push('Auto-read questions');
      else if (prefs.autoAsk === false) labels.push('Manual question audio');
      if (prefs.autoWord === true) labels.push('Auto-play word');
      else if (prefs.autoWord === false) labels.push('Manual word audio');
      if (prefs.readAloud) labels.push('Read aloud');
      return labels;
    }

    function updatePreflight(cfg, items) {
      if (!preflightEl) return [];
      var warnings = [];
      var list = Array.isArray(items) ? items : [];
      if (cfg.subject !== 'math') {
        var longWords = list.filter(function (w) {
          return String(w || '').replace(/[^a-z]/gi, '').length > 14;
        });
        if (longWords.length) {
          warnings.push('Word Search fits up to 14 letters (max 14×14 grid): ' + longWords.slice(0, 3).join(', ') + (longWords.length > 3 ? ', …' : '') + ' will be skipped in printable Word Search.');
        }
      }
      if (cfg.customPassage || (Array.isArray(cfg.customPassages) && cfg.customPassages.length)) {
        warnings.push('Custom reading passages are omitted from short Station Links and QR codes. Download the offline student file or printable pack to include them.');
        if (cfg.listening === 'custom-all') warnings.push('The bundle includes saved text only. To include an attached recording, select its passage in the editor.');
      } else if (customTextEl && customTextEl.value.trim()) {
        warnings.push('The passage in the editor is outside this selection. Choose “Use this passage” to add it to the student file. Custom reading passages are omitted from short Station Links and QR codes.');
      }
      if (cfg.subject !== 'math' && list.length) {
        var voiceFile = window.AlloPacketStoryTrailVoices;
        var hasVoiceClip = function (w) {
          if (adventureWordAudio(w)) return true;
          if (imported.subject === cfg.subject && imported.audioClips && imported.audioClips[w]) return true;
          return voiceFile && voiceFile.words
            ? !!(voiceFile.words[w] || (voiceFile.wordPacks && voiceFile.wordPacks[w]))
            : (typeof api.hasRecording === 'function' ? api.hasRecording(w) : false);
        };
        var missingVoice = list.filter(function (item) {
          return !hasVoiceClip(String(item || '').toLowerCase());
        });
        if (missingVoice.length) {
          warnings.push('Offline voice check: ' + missingVoice.length + ' custom word' + (missingVoice.length === 1 ? '' : 's') + ' (' + missingVoice.slice(0, 4).join(', ') + (missingVoice.length > 4 ? ', …' : '') + ') lack Kokoro or attached recordings — attach clips in Step 1 or offline files will use fallback/letter audio.');
        }
      }
      preflightEl.textContent = '';
      if (!warnings.length) {
        preflightEl.hidden = true;
        return warnings;
      }
      preflightEl.hidden = false;
      var heading = document.createElement('strong');
      heading.className = 'st-preflight-heading';
      heading.textContent = 'Export readiness check:';
      preflightEl.appendChild(heading);
      var ul = document.createElement('ul');
      ul.className = 'st-preflight-list';
      warnings.forEach(function (msg) {
        var li = document.createElement('li');
        li.textContent = msg;
        ul.appendChild(li);
      });
      preflightEl.appendChild(ul);
      return warnings;
    }

    function updateExportSummary() {
      var cfg = readConfigFromForm();
      var items = typeof api.lessonItems === 'function' ? api.lessonItems(cfg.subject, cfg.words) : [];
      updatePreflight(cfg, items);
      if (!exportSummaryEl) return;
      if (adventureEditor) adventureEditor.refresh(adventureContext(cfg));
      var subjLabel = cfg.skill === 'clock-half-hours' ? 'clock times' : cfg.skill === 'equivalent-fractions' ? 'fraction models' : cfg.subject === 'math' ? 'math facts' : (cfg.subject === 'vocab' ? 'vocabulary words' : 'phonics words');
      var parts = [items.length + ' ' + subjLabel];
      var world = api.trailWorld(cfg.adventure.world);
      if (world) parts.push(world.label + ' · ' + world.title);
      else if (cfg.story && typeof api.storyTitle === 'function') parts.push('Story: ' + api.storyTitle(cfg.story));
      if (cfg.soundBook) parts.push('Sound stories: ' + (cfg.soundBook === 'all' ? 'all 8' : ((api.SOUND_STORIES && api.SOUND_STORIES[cfg.soundBook] && api.SOUND_STORIES[cfg.soundBook].title) || cfg.soundBook)));
      if (cfg.listening) {
        var ltLabel = listeningSummaryLabel(cfg.listening, cfg.customPassage, cfg.customPassages || []);
        if (ltLabel) parts.push('Listening: ' + ltLabel);
      }
      if (cfg.customPassage && cfg.listening !== 'custom-read' && cfg.listening !== 'custom-all') {
        parts.push('Custom passage: ' + cfg.customPassage.title);
      }
      if (cfg.homeLang && homeLangEl && homeLangEl.selectedOptions && homeLangEl.selectedOptions[0]) {
        parts.push('Home language: ' + homeLangEl.selectedOptions[0].textContent.trim());
      }
      var activeRouteKey = routeEl ? resolveRouteKey(routeEl.value, '') : '';
      if (activeRouteKey) {
        parts.push('Route: ' + formatRouteLabel(activeRouteKey, true));
      } else if (hashStop3) {
        parts.push('Stop 3: ' + (SHORT_STOP_LABELS[hashStop3] || hashStop3));
      } else if (trail && typeof trail.getCurrentRun === 'function') {
        var liveRun = trail.getCurrentRun();
        if (liveRun && Array.isArray(liveRun.route) && liveRun.route.length) {
          parts.push('Route: ' + liveRun.route.map(function (id) { return SHORT_STOP_LABELS[id] || id; }).join(' \u2192 '));
        }
      }
      if (cfg.classicMechanics) parts.push('Classic multiple-choice');
      var udlPrefs = (trail && typeof trail.getUdlPrefs === 'function') ? trail.getUdlPrefs() : null;
      var udlLabels = formatActiveUdlLabels(Object.assign({}, udlPrefs, api.lessonSupport(cfg, null)));
      if (udlLabels.length) parts.push('Default supports: ' + udlLabels.join(', '));
      exportSummaryEl.textContent = 'Next offline student file: Full trail · ' + parts.join(' · ') + '.';
      var skipped = document.getElementById('st-just-trail-skip');
      if (skipped) {
        var extras = !!(cfg.soundBook || cfg.listening || cfg.customPassage || (cfg.customPassages && cfg.customPassages.length));
        skipped.hidden = !extras;
        skipped.textContent = extras ? 'Your selected reading or listening activity needs the full file. Choose Download offline student trail above to include it.' : '';
      }
    }

    function applyForm() {
      var cfg = readConfigFromForm();
      if (!checkItems(cfg)) return;
      if (draftDefaults && trail && typeof trail.setUdlPrefs === 'function' && defaultRateEl && defaultFontEl) {
        trail.setUdlPrefs({ audioRate: Number(defaultRateEl.value), readFont: defaultFontEl.value });
        draftDefaults = false;
      }
      if (resetMailboxStatus && trail.getCurrentRun().learner !== cfg.learner) resetMailboxStatus();
      var run = trail.updateConfig(cfg);
      renderPreviewStops(run);
      updateWordCount();
      updateExportSummary();
      var extras = [];
      if (cfg.soundBook) extras.push('sound book: ' + (cfg.soundBook === 'all' ? 'all 8' : ((api.SOUND_STORIES && api.SOUND_STORIES[cfg.soundBook] && api.SOUND_STORIES[cfg.soundBook].title) || cfg.soundBook)));
      var world = api.trailWorld(cfg.adventure.world);
      if (world) extras.push(world.label + ' · ' + world.title);
      else if (cfg.story && typeof api.storyTitle === 'function') extras.push('story: ' + api.storyTitle(cfg.story));
      if (cfg.listening) {
        var ltApp = listeningSummaryLabel(cfg.listening, cfg.customPassage, cfg.customPassages || []);
        if (ltApp) extras.push('listening: ' + ltApp);
      }
      if (cfg.customPassage && cfg.listening !== 'custom-read' && cfg.listening !== 'custom-all') {
        extras.push('custom passage: ' + cfg.customPassage.title);
      }
      var qrNotice = '';
      if (qrPanel && !qrPanel.hidden && typeof renderQrPanel === 'function') {
        var qrRes = renderQrPanel(cfg, true);
        qrNotice = qrRes.ok ? ' · QR updated' : (' · QR closed (' + qrRes.reason + ')');
      }
      var details=world ? ' · ' + world.jobs.join(' → ') : ', weather: ' + run.weather.label;
      setStatus('Applied "' + run.title + '" (' + run.words.length + ' items' + (extras.length ? (' · ' + extras.join(' · ')) : '') + details + ')' + qrNotice + '.');
      return true;
    }

    var STARTER_KEYWORDS = {
      make10: 'add addition plus sum ten frame',
      doubles: 'add addition plus sum double near doubles ten frame',
      sub20: 'subtract subtraction minus difference take away ten frame',
      openLineBridge: 'add addition plus subtract subtraction minus open number line friendly ten',
      timesTables: 'multiply multiplication times product array',
      times789: 'multiply multiplication times product array nines',
      division: 'divide division quotient equal groups share trays',
      divisionBig: 'divide division quotient equal groups share trays',
      multisyllabic: 'syllable syllables longer words',
      past: 'past tense ed ending suffix',
      addingIng: 'ing ending suffix',
      verbPairs: 'past tense ed ing endings suffix',
      plural: 'plurals s es ending suffix',
      trigraphs: 'trigraph three letters tch dge igh',
      cvc: 'cvc short vowels consonant vowel consonant early reading',
      blends: 'consonant blends starting blends initial blends',
      digraphs: 'digraph digraphs sh ch two letters one sound',
      diphthongs: 'diphthong diphthongs oi ou ow vowel pairs',
      numberPairs: 'homophone homophones sound alike counting',
      naturePairs: 'homophone homophones sound alike outdoors',
      actionPairs: 'homophone homophones sound alike actions',
      morphology: 'morphology prefix prefixes suffix suffixes word parts',
      rControlled: 'bossy r r controlled r-controlled',
      vowelTeams: 'long vowel long vowels',
      stageBook: 'long vowel long vowels decodable storybook',
      pupBook: 'decodable storybook',
      kiteBook: 'decodable storybook',
      chickBook: 'decodable storybook',
      trainBook: 'decodable storybook',
      bayBook: 'decodable storybook',
      campBook: 'decodable storybook',
      paradeBook: 'decodable storybook',
      wordRoots: 'greek latin root roots affix affixes morphology',
      silentE: 'long vowel magic vce',
      communityVocab: 'social studies geography map neighborhood landforms',
      mathVocab: 'geometry shapes arithmetic math words',
      teamworkVocab: 'sel kindness friendship character emotions',
      compoundMore: 'compound longer words two parts syllable',
      twoSyllableEveryday: 'syllable syllables two beats longer words everyday',
      blendMinimalPairs: 'minimal pairs cvc blend consonant blends short vowel',
      factFamilies20: 'add addition plus subtract subtraction minus fact family inverse',
      skipCountMult: 'multiply multiplication times skip count twos fives tens array',
      multDivInverse: 'multiply multiplication divide division inverse fact family pairs',
      fractions: 'fraction fractions half halves thirds quarters fourths eighths sixths numerator denominator strip model',
      clocks: 'clock clocks time hour half hour oclock o clock analog dial minutes'
    };

    var starterSearch = document.getElementById('st-find-preset');
    var allStarters = document.getElementById('st-show-all');
    var allStartersFold = document.getElementById('st-all-starters');
    var foundStartersEl = document.getElementById('st-found');
    if (starterSearch) starterSearch.setAttribute('data-st-preset-search', '1');
    if (allStarters) allStarters.setAttribute('data-st-preset-search-clear', '1');
    if (foundStartersEl) foundStartersEl.setAttribute('data-st-preset-search-count', '1');
    function filterStarters() {
      function markMath(str) {
        return String(str || '').toLowerCase()
          .replace(/(\d+)\s*(?:[×*]|x(?=\s*\d))\s*(\d+)/g, '$1__mul__$2')
          .replace(/(\d+)\s*[÷/]\s*(\d+)/g, '$1__div__$2')
          .replace(/(\d+)\s*\+\s*(\d+)/g, '$1__add__$2')
          .replace(/(\d+)\s*[-−–]\s*(\d+)/g, '$1__sub__$2');
      }
      function unmarkMath(str) {
        return str.replace(/__mul__/g, 'x').replace(/__div__/g, '/').replace(/__add__/g, '+').replace(/__sub__/g, '-');
      }
      function normalizeText(str) {
        return String(str || '').toLowerCase().replace(/[-–—/(),|+×÷*.\n]+/g, ' ').trim();
      }
      function normalizeQuery(str) {
        return unmarkMath(markMath(str).replace(/[-–—/(),|+×÷*.\n]+/g, ' ')).trim();
      }
      var query = normalizeQuery(starterSearch.value).split(/\s+/).filter(Boolean);
      if (query.length && allStartersFold) allStartersFold.open = true;
      var shown = 0;
      var total = 0;
      Array.prototype.forEach.call(document.querySelectorAll('.st-preset-group'), function (group) {
        var count = 0;
        var grpHead = group.querySelector('h3, .st-preset-group-label');
        var grpHeadTxt = grpHead ? grpHead.textContent : '';
        Array.prototype.forEach.call(group.querySelectorAll('[data-st-preset]'), function (button) {
          total += 1;
          var key = button.getAttribute('data-st-preset');
          var p = PRESETS[key];
          var rawHay = [group.getAttribute('aria-label'), grpHeadTxt, key, button.textContent, p ? p.title : '', p ? p.subject : '', p ? p.words : '', STARTER_KEYWORDS[key] || ''].join(' ');
          var haystack = (normalizeText(rawHay) + ' ' + normalizeQuery(rawHay)).trim();
          button.hidden = !query.every(function (part) {
            return part.length === 1 ? (' ' + haystack + ' ').indexOf(' ' + part + ' ') >= 0 : haystack.indexOf(part) >= 0;
          });
          if (!button.hidden) count += 1;
        });
        group.hidden = !count;
        shown += count;
      });
      if (foundStartersEl) {
        foundStartersEl.setAttribute('data-st-preset-shown', String(shown));
        foundStartersEl.setAttribute('data-st-preset-total', String(total));
        foundStartersEl.textContent = shown
          ? (query.length ? (shown + ' of ' + total + (shown === 1 ? ' starter' : ' starters')) : (shown + (shown === 1 ? ' starter' : ' starters')))
          : 'No match. Try another word or use the list below.';
      }
      allStarters.disabled = !starterSearch.value;
    }
    if (starterSearch && allStarters) {
      starterSearch.addEventListener('input', filterStarters);
      starterSearch.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape' && starterSearch.value) {
          ev.preventDefault();
          starterSearch.value = '';
          filterStarters();
        }
      });
      allStarters.addEventListener('click', function () {
        starterSearch.value = '';
        if (allStartersFold) allStartersFold.open = true;
        filterStarters();
        starterSearch.focus();
      });
      filterStarters();
    }

    function markStarter() {
      Array.prototype.forEach.call(document.querySelectorAll('[data-st-preset], [data-st-quick-preset]'), function (button) {
        var key = button.getAttribute('data-st-preset') || button.getAttribute('data-st-quick-preset');
        var preset = PRESETS[key];
        button.setAttribute('aria-pressed', String(!!preset && preset.subject === subjectEl.value && preset.words === wordsEl.value));
      });
    }
    markStarter();
    function wireTeacherRovingKeys(container, selector) {
      if (!container) return;
      container.addEventListener('keydown', function (ev) {
        if (ev.metaKey || ev.altKey || ev.ctrlKey || ev.repeat) return;
        var k = ev.key;
        if (k !== 'ArrowRight' && k !== 'ArrowDown' && k !== 'ArrowLeft' && k !== 'ArrowUp' && k !== 'Home' && k !== 'End') return;
        var btns = Array.prototype.slice.call(container.querySelectorAll(selector)).filter(function (el) { return !el.hidden && !el.disabled; });
        var idx = btns.indexOf(document.activeElement);
        if (idx < 0 || btns.length < 2) return;
        var next = k === 'Home' ? 0 : (k === 'End' ? btns.length - 1 : ((idx + (k === 'ArrowRight' || k === 'ArrowDown' ? 1 : -1) + btns.length) % btns.length));
        ev.preventDefault();
        btns[next].focus();
      });
    }
    function applyPresetKey(key) {
      var p = PRESETS[key];
      if (!p) return;
      cancelClipRequest();
      draftPassages = draftGaps = null;
      draftDefaults = false;
      imported = { subject: '', pictures: {}, audioClips: {} };
      linkedLesson = null;
      freePlayLesson = null;
      if (resolver) resolver.present(mount, null);
      if (subjectEl) subjectEl.value = p.subject;
      if (wordsEl) wordsEl.value = p.words;
      if (seedEl) seedEl.value = p.seed;
      if (titleEl) titleEl.value = p.title;
      if (soundBookEl) soundBookEl.value = p.soundBook ? api.soundBookChoice(p.soundBook) : '';
      // Discard a visitor supplied by the previous adventure.
      if (storyEl) storyEl.value = p.story ? api.storyChoice(p.story) : chosenStory;
      if (routeEl) routeEl.value = p.route ? resolveRouteKey(p.route, '') : '';
      hashStop3 = '';
      starterRoute = '';
      if (adventureEditor) adventureEditor.set(p.adventure || {});
      syncRouteComposer();
      markStarter();
      applyForm();
    }
    wireTeacherRovingKeys(document.querySelector('.st-quick-starters'), '[data-st-quick-preset]');
    wireTeacherRovingKeys(document.querySelector('.st-preset-row'), '[data-st-preset]');
    Array.prototype.forEach.call(document.querySelectorAll('[data-st-quick-preset]'), function (btn) {
      btn.addEventListener('click', function () {
        applyPresetKey(btn.getAttribute('data-st-quick-preset'));
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-st-preset]'), function (btn) {
      btn.addEventListener('click', function () {
        applyPresetKey(btn.getAttribute('data-st-preset'));
      });
    });

    function syncRouteComposer() {
      if (!routeComposerEl) return;
      var activeKey = routeEl ? resolveRouteKey(routeEl.value, '') : '';
      var spec = activeKey ? ROUTE_CHOICES[activeKey] : null;
      var isAuto = !spec && !hashStop3;
      var autoBtn = routeComposerEl.querySelector('[data-st-route-auto="1"]');
      if (autoBtn) autoBtn.setAttribute('aria-pressed', String(isAuto));
      Array.prototype.forEach.call(routeComposerEl.querySelectorAll('[data-st-route-slot]'), function (btn) {
        var slot = btn.getAttribute('data-st-route-slot');
        var stop = btn.getAttribute('data-st-route-stop');
        var pressed = false;
        if (spec) {
          pressed = (slot === '1' && spec.stop1 === stop) || (slot === '2' && spec.stop2 === stop) || (slot === '3' && spec.stop3 === stop);
        } else if (hashStop3 && slot === '3') {
          pressed = hashStop3 === stop;
        }
        btn.setAttribute('aria-pressed', String(pressed));
      });
    }
    if (routeComposerEl) {
      wireTeacherRovingKeys(routeComposerEl, '.st-route-pill');
      var autoPill = routeComposerEl.querySelector('[data-st-route-auto="1"]');
      if (autoPill) {
        autoPill.addEventListener('click', function () {
          hashStop3 = '';
          if (routeEl) routeEl.value = '';
          syncRouteComposer();
          applyForm();
        });
      }
      Array.prototype.forEach.call(routeComposerEl.querySelectorAll('[data-st-route-slot]'), function (btn) {
        btn.addEventListener('click', function () {
          var slotIdx = Number(btn.getAttribute('data-st-route-slot')) - 1;
          var stopId = btn.getAttribute('data-st-route-stop') || '';
          if (slotIdx < 0 || slotIdx > 2 || !stopId) return;
          var curKey = routeEl ? resolveRouteKey(routeEl.value, '') : '';
          var curSpec = curKey ? ROUTE_CHOICES[curKey] : null;
          var liveRunNow = trail && typeof trail.getCurrentRun === 'function' ? trail.getCurrentRun() : null;
          var base = curSpec
            ? [curSpec.stop1, curSpec.stop2, curSpec.stop3]
            : (liveRunNow && Array.isArray(liveRunNow.route) && liveRunNow.route.length >= 3
              ? liveRunNow.route.slice(0, 3)
              : ['brook', 'crates', hashStop3 || 'lantern']);
          base[slotIdx] = stopId;
          var nextKey = routeKeyForStops(base);
          if (!nextKey) return;
          hashStop3 = '';
          if (routeEl) routeEl.value = nextKey;
          syncRouteComposer();
          applyForm();
        });
      });
      syncRouteComposer();
    }

    var applyBtn = document.getElementById('st-apply-config');
    if (applyBtn) applyBtn.addEventListener('click', function () {
      if (!applyForm()) return;
      var target = mount.querySelector('[data-st-action="resume-trail"],[data-st-action="start-trail"],[data-st-action="place-pending"]');
      if (target) target.focus({ preventScroll:true });
      if (mount.scrollIntoView) mount.scrollIntoView({ block:'start' });
    });
    if (homeLangEl) homeLangEl.addEventListener('change', updateEncouragement);
    function syncAccomPreviewBar() {
      if (!accomPreviewBarEl || !trail || typeof trail.getUdlPrefs !== 'function') return;
      var curP = trail.getUdlPrefs() || {};
      Array.prototype.forEach.call(accomPreviewBarEl.querySelectorAll('[data-st-accom-toggle]'), function (btn) {
        var key = btn.getAttribute('data-st-accom-toggle');
        if (!key) return;
        btn.setAttribute('aria-pressed', String(!!curP[key]));
      });
    }
    if (accomPreviewBarEl) {
      wireTeacherRovingKeys(accomPreviewBarEl, '[data-st-accom-toggle]');
      var ACCOM_LABELS = {
        calm: 'Calm paper',
        duskMode: 'Warm Dusk',
        vowelTint: 'Vowel tint',
        switchScan: 'Switch auto-scan',
        cpaFade: 'CPA math fade',
      };
      Array.prototype.forEach.call(accomPreviewBarEl.querySelectorAll('[data-st-accom-toggle]'), function (btn) {
        btn.addEventListener('click', function () {
          var key = btn.getAttribute('data-st-accom-toggle');
          if (!key || !trail || typeof trail.getUdlPrefs !== 'function' || typeof trail.setUdlPrefs !== 'function') return;
          var curP = trail.getUdlPrefs() || {};
          var nextVal = !curP[key];
          var patch = {};
          patch[key] = nextVal;
          trail.setUdlPrefs(patch);
          syncAccomPreviewBar();
          updateExportSummary();
          setStatus((nextVal ? 'Enabled ' : 'Disabled ') + (ACCOM_LABELS[key] || key) + ' in the student preview.');
        });
      });
    }
    function syncStep3UdlSelects() {
      var curP = (trail && typeof trail.getUdlPrefs === 'function') ? trail.getUdlPrefs() : null;
      if (curP) {
        if (defaultRateEl) defaultRateEl.value = String(typeof curP.audioRate === 'number' ? curP.audioRate : (curP.slowAudio ? 0.8 : 1));
        if (defaultFontEl) defaultFontEl.value = curP.readFont || 'sans';
      }
      syncAccomPreviewBar();
    }
    if (hashCfg && (hashCfg.rate || hashCfg.font) && trail && typeof trail.setUdlPrefs === 'function') {
      var hashPatch = {};
      var hRate = Number(hashCfg.rate);
      if (hRate === 0.75 || hRate === 0.8 || hRate === 1 || hRate === 1.15) hashPatch.audioRate = hRate;
      if (hashCfg.font === 'sans' || hashCfg.font === 'serif' || hashCfg.font === 'friendly') hashPatch.readFont = hashCfg.font;
      if (Object.keys(hashPatch).length) trail.setUdlPrefs(hashPatch);
    }
    syncStep3UdlSelects();
    if (defaultRateEl) {
      defaultRateEl.addEventListener('change', function () {
        var rVal = Number(defaultRateEl.value);
        if (trail && typeof trail.setUdlPrefs === 'function' && (rVal === 0.75 || rVal === 0.8 || rVal === 1 || rVal === 1.15)) {
          trail.setUdlPrefs({ audioRate: rVal });
          setStatus('Set default voice speed to ' + rVal + '×.');
        }
      });
    }
    if (defaultFontEl) {
      defaultFontEl.addEventListener('change', function () {
        var fVal = String(defaultFontEl.value || 'sans');
        if (trail && typeof trail.setUdlPrefs === 'function' && (fVal === 'sans' || fVal === 'serif' || fVal === 'friendly')) {
          trail.setUdlPrefs({ readFont: fVal });
          setStatus('Set default reading font to ' + (fVal === 'serif' ? 'Story Serif' : (fVal === 'friendly' ? 'Open Friendly' : 'Clean Sans')) + '.');
        }
      });
    }
    if (listeningEl) listeningEl.addEventListener('change', function () { syncPrintPassageButton(); applyForm(); });
    if (useCustomBtn) useCustomBtn.addEventListener('click', function () {
      if (!readCustomPassageFromForm()) return;
      setListeningChoice('custom-read');
      applyForm();
      setCustomLibStatus('Selected this passage for the offline file. Station links and QR codes only carry built-in readings.');
    });
    if (printPassageBtn) {
      printPassageBtn.addEventListener('click', function () {
        var cfg = readConfigFromForm();
        var task = resolvePrintablePassageTask(listeningEl ? listeningEl.value : '', cfg.customPassage || readCustomPassageFromForm());
        if (!task) {
          setStatus('Pick a Listening Library activity or enter a custom passage first.');
          return;
        }
        var printOpts = cfg && cfg.homeLang ? { homeLang: cfg.homeLang } : undefined;
        var html = '';
        var prefix = 'Packets-passage-';
        var kindLabel = 'illustrated passage sheet';
        if (task.kind === 'math') {
          if (typeof api.buildPrintableMathStoryHtml !== 'function') { setStatus('Printable math sheet is unavailable in this browser.'); return; }
          html = api.buildPrintableMathStoryHtml(task, document, printOpts);
          prefix = 'Packets-math-sheet-';
          kindLabel = 'math story sheet';
        } else if (task.kind === 'sentence') {
          if (typeof api.buildPrintableSentenceHtml !== 'function') { setStatus('Printable sentence sheet is unavailable in this browser.'); return; }
          html = api.buildPrintableSentenceHtml(task, document, printOpts);
          prefix = 'Packets-sentence-sheet-';
          kindLabel = 'sentence sheet';
        } else {
          if (typeof api.buildPrintablePassageHtml !== 'function') { setStatus('Printable passage sheet is unavailable in this browser.'); return; }
          html = api.buildPrintablePassageHtml(task, document, printOpts);
        }
        if (!html) {
          setStatus('Could not build printable ' + kindLabel + '.');
          return;
        }
        var slug = String(task.title || task.id || 'sheet').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'sheet';
        var name = prefix + slug + '.html';
        var ok = downloadText(name, html, 'text/html;charset=utf-8');
        setStatus(ok ? ('Saved printable ' + kindLabel + ' ' + name + ' (no student name included).') : 'Download unavailable in this browser.');
      });
    }
    if (printZineBtn) {
      printZineBtn.addEventListener('click', function () {
        if (typeof api.buildPrintableZineHtml !== 'function') { setStatus('Pocket mini-book is unavailable in this browser.'); return; }
        var cfg = readConfigFromForm();
        var task = resolvePrintablePassageTask(listeningEl ? listeningEl.value : '', cfg.customPassage || readCustomPassageFromForm());
        if (!task || task.kind !== 'read') { setStatus('Pick a reading passage or enter a custom passage first.'); return; }
        var html = api.buildPrintableZineHtml(task, document);
        if (!html) { setStatus('Could not build pocket mini-book.'); return; }
        var slug = String(task.title || task.id || 'story').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'story';
        var name = 'Packets-pocket-zine-' + slug + '.html';
        var ok = downloadText(name, html, 'text/html;charset=utf-8');
        setStatus(ok ? ('Saved 4-panel Family Read-Together pocket mini-book ' + name + ' (no student name included).') : 'Download unavailable in this browser.');
      });
    }
    var audioLimit = 350 * 1024;
    var pendingCustomAudio = null;
    function syncCustomAudioUi(msg) {
      if (customAudioRecordBtn) {
        customAudioRecordBtn.disabled = !!pendingCustomAudio && !activeRecorder;
        customAudioRecordBtn.textContent = activeRecorder ? 'Stop recording' : 'Record local read-aloud (optional)';
      }
      if (customAudioClearBtn) {
        customAudioClearBtn.hidden = !customAudioDataUri && !pendingCustomAudio;
        customAudioClearBtn.textContent = pendingCustomAudio ? 'Cancel audio' : 'Remove audio';
      }
      if (customAudioStatusEl && typeof msg === 'string') customAudioStatusEl.textContent = msg;
    }
    function cancelCustomAudio() {
      audioRevision++;
      var pending = pendingCustomAudio;
      pendingCustomAudio = activeRecorder = null;
      if (pending && pending.cancel) pending.cancel();
      if (customAudioFileEl) customAudioFileEl.value = '';
      syncCustomAudioUi('');
    }
    function resetCustomAudio() {
      customAudioDataUri = '';
      cancelCustomAudio();
    }
    function beginCustomAudio(msg) {
      cancelCustomAudio();
      pendingCustomAudio = {};
      syncCustomAudioUi(msg);
      return audioRevision;
    }
    function failCustomAudio(revision, msg) {
      if (revision !== audioRevision) return;
      cancelCustomAudio();
      syncCustomAudioUi(msg + (customAudioDataUri ? ' Your previous clip is still attached.' : ''));
    }
    function attachCustomAudio(blob, revision) {
      if (revision !== audioRevision) return;
      if (!blob || !blob.size) return failCustomAudio(revision, 'The audio was empty. Try again.');
      if (blob.size > audioLimit) return failCustomAudio(revision, 'Use a clip up to 350 KB or try a shorter recording.');
      var mime = String(blob.type || '').toLowerCase().split(';')[0];
      if (mime === 'audio/x-m4a' || mime === 'audio/m4a') mime = 'audio/mp4';
      if (!/^audio\/(?:wav|x-wav|wave|mpeg|mp3|ogg|webm|mp4)$/.test(mime)) {
        return failCustomAudio(revision, 'Choose an MP3, M4A, WAV, OGG or WebM audio clip.');
      }
      function failed() { failCustomAudio(revision, 'Could not read the audio. Try another file.'); }
      try {
        var fr = new FileReader();
        pendingCustomAudio.cancel = function () { if (fr.readyState === 1) fr.abort(); };
        fr.onerror = fr.onabort = failed;
        fr.onload = function () {
          if (revision !== audioRevision) return;
          var uri = String(fr.result || '');
          if (!api.sanitizeCustomPassage({ text: 'Audio.', audioDataUri: uri }).audioDataUri) return failed();
          pendingCustomAudio = null;
          customAudioDataUri = uri;
          syncCustomAudioUi('Read-aloud attached (' + Math.ceil(blob.size / 1024) + ' KB). It travels with this passage in the offline student file.');
          updateCustomPassageUi();
          if (listeningEl.value === 'custom-read') applyForm();
          else updateExportSummary();
        };
        fr.readAsDataURL(blob.type === mime ? blob : new Blob([blob], { type: mime }));
      } catch (_) { failed(); }
    }
    if (customAudioClearBtn) customAudioClearBtn.addEventListener('click', function () {
      if (pendingCustomAudio) {
        failCustomAudio(audioRevision, 'Cancelled.');
        return;
      }
      resetCustomAudio();
      syncCustomAudioUi('Local voice clip removed.');
      updateCustomPassageUi();
      applyForm();
    });
    if (customAudioFileEl) customAudioFileEl.addEventListener('change', function () {
      var file = customAudioFileEl.files && customAudioFileEl.files[0];
      if (file) attachCustomAudio(file, beginCustomAudio('Checking the audio file…'));
    });
    function pickPortableRecMime() {
      if (typeof window.MediaRecorder.isTypeSupported !== 'function') return '';
      var prefs = ['audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'];
      return prefs.find(function (mime) {
        try { return window.MediaRecorder.isTypeSupported(mime); } catch (_) { return false; }
      }) || '';
    }
    // Short WebM recordings can be shared as uncompressed mono WAV files.
    // Keep the original when converting would exceed the offline audio budget.
    function encodeMonoWav16k(audio) {
      var rate = Math.min(16000, audio.sampleRate);
      var ratio = audio.sampleRate / rate;
      var length = Math.floor(audio.length / ratio);
      if (!length || 44 + length * 2 > audioLimit) return null;
      var bytes = new ArrayBuffer(44 + length * 2), view = new DataView(bytes);
      function label(offset, text) {
        for (var i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i));
      }
      label(0, 'RIFF'); view.setUint32(4, 36 + length * 2, true); label(8, 'WAVE');
      label(12, 'fmt '); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
      view.setUint32(24, rate, true); view.setUint32(28, rate * 2, true);
      view.setUint16(32, 2, true); view.setUint16(34, 16, true);
      label(36, 'data'); view.setUint32(40, length * 2, true);
      var left = audio.getChannelData(0), right = audio.numberOfChannels > 1 ? audio.getChannelData(1) : left;
      for (var i = 0; i < length; i++) {
        var start = Math.floor(i * ratio), end = Math.floor((i + 1) * ratio), sum = 0;
        for (var j = start; j < end; j++) sum += (left[j] + right[j]) / 2;
        var sample = Math.max(-1, Math.min(1, sum / (end - start)));
        view.setInt16(44 + i * 2, sample < 0 ? sample * 32768 : sample * 32767, true);
      }
      return new Blob([bytes], { type: 'audio/wav' });
    }
    async function toPortableAudioBlob(blob) {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!/^audio\/(?:ogg|webm)\b/i.test(blob.type) || !Ctx || !blob.arrayBuffer) return blob;
      var ctx;
      try {
        ctx = new Ctx();
        return encodeMonoWav16k(await ctx.decodeAudioData(await blob.arrayBuffer())) || blob;
      } catch (_) { return blob; }
      finally { if (ctx) try { await ctx.close(); } catch (_) {} }
    }
    if (customAudioRecordBtn) customAudioRecordBtn.addEventListener('click', function () {
      if (activeRecorder) {
        try { activeRecorder.stop(); } catch (_) { failCustomAudio(audioRevision, 'Could not finish recording. Try again.'); }
        return;
      }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof window.MediaRecorder !== 'function') {
        syncCustomAudioUi('Microphone recording is unavailable. Attach a local audio file instead.');
        return;
      }
      var revision = beginCustomAudio('Waiting for microphone permission…');
      function unavailable() { failCustomAudio(revision, 'Recording unavailable. Attach a local file instead.'); }
      var request;
      try { request = navigator.mediaDevices.getUserMedia({ audio: true }); }
      catch (_) { unavailable(); return; }
      request.then(function (stream) {
        var released = false, rec, mime = pickPortableRecMime(), chunks = [], size = 0;
        function release() {
          if (released) return;
          released = true;
          stream.getTracks().forEach(function (tr) { try { tr.stop(); } catch (_) {} });
        }
        if (revision !== audioRevision) { release(); return; }
        pendingCustomAudio.cancel = function () {
          if (rec && rec.state === 'recording') try { rec.stop(); } catch (_) {}
          release();
        };
        try { rec = mime ? new window.MediaRecorder(stream, { mimeType: mime }) : new window.MediaRecorder(stream); }
        catch (_) { try { rec = new window.MediaRecorder(stream); } catch (err) { unavailable(); return; } }
        activeRecorder = rec;
        syncCustomAudioUi('Recording… Choose Stop recording when finished.');
        rec.ondataavailable = function (ev) {
          if (revision !== audioRevision || !ev.data || !ev.data.size) return;
          size += ev.data.size;
          if (size > audioLimit) { failCustomAudio(revision, 'Recording reached 350 KB. Try a shorter clip.'); return; }
          chunks.push(ev.data);
        };
        rec.onerror = function () { failCustomAudio(revision, 'Recording stopped early. Try again.'); };
        rec.onstop = function () {
          release();
          if (revision !== audioRevision) return;
          activeRecorder = null;
          if (!chunks.length) { failCustomAudio(revision, 'No audio was recorded. Try again.'); return; }
          syncCustomAudioUi('Preparing the recording…');
          var type = (chunks[0] && chunks[0].type) || rec.mimeType || mime || 'audio/webm';
          toPortableAudioBlob(new Blob(chunks, { type: type })).then(function (blob) {
            attachCustomAudio(blob, revision);
          }, unavailable);
        };
        try { rec.start(1000); } catch (_) { unavailable(); }
      }, function () { failCustomAudio(revision, 'Microphone permission was not granted.'); });
    });
    window.addEventListener('pagehide', function () { if (pendingCustomAudio) cancelCustomAudio(); });
    if (printAnthologyBtn) {
      printAnthologyBtn.addEventListener('click', function () {
        if (typeof api.buildPrintableAnthologyHtml !== 'function') {
          setStatus('Printable reading pack is unavailable in this browser.');
          return;
        }
        var cfg = readConfigFromForm();
        var bundleId = listeningEl ? listeningEl.value : '';
        if (!isMultiPassageListeningId(bundleId)) {
          setStatus('Pick a multi-passage bundle in Step 3 first.');
          return;
        }
        var packBuilder = typeof api.buildPrintableListeningPackHtml === 'function' ? api.buildPrintableListeningPackHtml : api.buildPrintableAnthologyHtml;
        var html = packBuilder(bundleId, document, {
          homeLang: cfg.homeLang || '',
          customPassage: cfg.customPassage,
          customPassages: cfg.customPassages
        });
        if (!html) {
          setStatus('Could not build printable classroom pack.');
          return;
        }
        var slug = String(bundleId || 'reading-pack').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
        var prefix = bundleId.indexOf('math-') === 0 ? 'Packets-math-pack-' : (bundleId.indexOf('sentence-') === 0 ? 'Packets-sentence-pack-' : 'Packets-reading-pack-');
        var name = prefix + slug + '.html';
        var ok = downloadText(name, html, 'text/html;charset=utf-8');
        setStatus(ok ? ('Saved printable classroom pack ' + name + ' (no student name included).') : 'Download unavailable in this browser.');
      });
    }
    if (storyEl) storyEl.addEventListener('change', function () {
      chooseStory(storyEl.value);
      applyForm();
    });
    if (soundBookEl) soundBookEl.addEventListener('change', applyForm);
    if (routeEl) routeEl.addEventListener('change', function () { hashStop3 = ''; syncRouteComposer(); applyForm(); });
    if (classicMechEl) classicMechEl.addEventListener('change', applyForm);
    if (customScenePillsEl) {
      wireTeacherRovingKeys(customScenePillsEl, '[data-st-custom-scene]');
      Array.prototype.forEach.call(customScenePillsEl.querySelectorAll('[data-st-custom-scene]'), function (btn) {
        btn.addEventListener('click', function () {
          var sc = btn.getAttribute('data-st-custom-scene') || 'pond';
          if (customSceneEl && Object.prototype.hasOwnProperty.call(VALID_CUSTOM_SCENES, sc)) customSceneEl.value = sc;
          updateCustomPassageUi();
          if (readCustomPassageFromForm()) applyForm();
          else updateExportSummary();
        });
      });
    }
    if (customSceneEl) customSceneEl.addEventListener('change', function () {
      updateCustomPassageUi();
      if (readCustomPassageFromForm()) applyForm();
      else updateExportSummary();
    });
    if (customTitleEl) {
      customTitleEl.addEventListener('input', function () { updateCustomPassageUi(); updateExportSummary(); });
      customTitleEl.addEventListener('change', function () { updateCustomPassageUi(); if (readCustomPassageFromForm()) applyForm(); else updateExportSummary(); });
    }
    if (customTextEl) {
      customTextEl.addEventListener('input', function () { updateCustomPassageUi(); updateExportSummary(); });
      customTextEl.addEventListener('change', function () { updateCustomPassageUi(); applyForm(); });
    }
    if (customQuestionEl) {
      customQuestionEl.addEventListener('input', function () { updateCustomPassageUi(); updateExportSummary(); });
      customQuestionEl.addEventListener('change', function () { updateCustomPassageUi(); if (readCustomPassageFromForm()) applyForm(); else updateExportSummary(); });
    }
    if (customAnswerLineEl) {
      customAnswerLineEl.addEventListener('change', function () { updateCustomPassageUi(); if (readCustomPassageFromForm()) applyForm(); else updateExportSummary(); });
    }
    if (clearCustomBtn) {
      clearCustomBtn.addEventListener('click', function () {
        resetCustomAudio();
        if (customTitleEl) customTitleEl.value = '';
        if (customTextEl) customTextEl.value = '';
        if (customSceneEl) customSceneEl.value = 'pond';
        if (customQuestionEl) customQuestionEl.value = '';
        if (customAnswerLineEl) customAnswerLineEl.value = '0';
        updateCustomPassageUi();
        applyForm();
        setStatus('Cleared the custom reading passage.');
      });
    }
    function setCustomLibStatus(msg) {
      if (customLibStatusEl) customLibStatusEl.textContent = String(msg || '');
    }
    function renderCustomPassageLibrary() {
      if (!customLibListEl) return;
      var list = loadSavedCustomList();
      if (exportCustomLibBtn) exportCustomLibBtn.disabled = !list.length;
      if (bundleCustomAllBtn) {
        bundleCustomAllBtn.disabled = !list.length;
        bundleCustomAllBtn.textContent = list.length ? ('Bundle all saved custom passages (' + list.length + ')') : 'Bundle all saved custom passages';
      }
      syncCustomListeningOption(readCustomPassageFromForm());
      syncPrintPassageButton();
      customLibListEl.textContent = '';
      if (!list.length) {
        var emptyLi = document.createElement('li');
        emptyLi.className = 'hint';
        emptyLi.textContent = 'No saved custom passages yet. Save up to 5 passages to reuse anytime.';
        customLibListEl.appendChild(emptyLi);
        return;
      }
      var sceneNames = (api && api.SCENE_LABELS) || {
        pond: 'Pond & frog', bee: 'Meadow & bee', ice: 'Mountain glacier',
        seed: 'Sprouting seed', firefly: 'Firefly night', tidepool: 'Coastal tide pool',
        beaver: 'Forest stream & beaver', watercycle: 'Cloud & water cycle', owl: 'Pine woods & owl'
      };
      list.forEach(function (item) {
        var li = document.createElement('li');
        li.className = 'st-custom-lib-item';
        li.setAttribute('data-st-custom-lib-id', item.id);
        var info = document.createElement('div');
        var titleElRow = document.createElement('strong');
        titleElRow.textContent = item.title;
        info.appendChild(titleElRow);
        var meta = document.createElement('span');
        meta.className = 'hint';
        var sCount = Array.isArray(item.sentences) ? item.sentences.length : 1;
        meta.textContent = ' · ' + (sceneNames[item.scene] || item.scene) + ' · ' + sCount + ' sentence' + (sCount === 1 ? '' : 's') + (item.question ? ' · +question' : '');
        info.appendChild(meta);
        li.appendChild(info);
        var acts = document.createElement('div');
        acts.className = 'st-custom-lib-actions';
        var loadB = document.createElement('button');
        loadB.type = 'button';
        loadB.className = 'btn btn-small';
        loadB.textContent = 'Load';
        loadB.setAttribute('data-st-custom-lib-load', item.id);
        loadB.setAttribute('aria-label', 'Load saved custom passage ' + item.title);
        loadB.addEventListener('click', function () {
          resetCustomAudio();
          if (customTitleEl) customTitleEl.value = item.title || '';
          if (customSceneEl) customSceneEl.value = Object.prototype.hasOwnProperty.call(VALID_CUSTOM_SCENES, item.scene) ? item.scene : 'pond';
          if (customTextEl) customTextEl.value = item.text || '';
          if (customQuestionEl) customQuestionEl.value = item.question || '';
          if (customAnswerLineEl) customAnswerLineEl.value = String(typeof item.answerLine === 'number' ? item.answerLine : 0);
          updateCustomPassageUi();
          setListeningChoice('custom-read');
          applyForm();
          setCustomLibStatus('Loaded “' + item.title + '” into the editor and preview.');
        });
        var delB = document.createElement('button');
        delB.type = 'button';
        delB.className = 'btn btn-small';
        delB.textContent = 'Remove';
        delB.setAttribute('data-st-custom-lib-delete', item.id);
        delB.setAttribute('aria-label', 'Remove saved custom passage ' + item.title);
        delB.addEventListener('click', function () {
          if (typeof api.deleteSavedCustomPassage === 'function') {
            api.deleteSavedCustomPassage(window, item.id);
          }
          renderCustomPassageLibrary();
          updateExportSummary();
          setCustomLibStatus('Removed “' + item.title + '” from saved custom passages.');
        });
        acts.appendChild(loadB);
        acts.appendChild(delB);
        li.appendChild(acts);
        customLibListEl.appendChild(li);
      });
    }
    if (bundleCustomAllBtn) {
      bundleCustomAllBtn.addEventListener('click', function () {
        var savedList = loadSavedCustomList();
        if (!savedList.length) {
          setCustomLibStatus('Save at least one custom passage to bundle your custom library offline.');
          return;
        }
        draftPassages = null;
        syncCustomListeningOption(readCustomPassageFromForm());
        if (listeningEl) listeningEl.value = 'custom-all';
        syncPrintPassageButton();
        applyForm();
        var msg = 'Added all ' + savedList.length + ' saved custom passage' + (savedList.length === 1 ? '' : 's') + ' to the next offline student file.';
        setCustomLibStatus(msg);
        setStatus(msg);
      });
    }
    if (saveCustomLibBtn) {
      saveCustomLibBtn.addEventListener('click', function () {
        if (typeof api.saveCustomPassageToLibrary !== 'function') {
          setCustomLibStatus('Custom passage library is unavailable in this browser.');
          return;
        }
        var res = api.saveCustomPassageToLibrary(window, {
          title: customTitleEl ? customTitleEl.value : '',
          scene: customSceneEl ? customSceneEl.value : 'pond',
          text: customTextEl ? customTextEl.value : '',
          question: customQuestionEl ? customQuestionEl.value : '',
          answerLine: customAnswerLineEl ? parseInt(customAnswerLineEl.value, 10) : 0
        });
        renderCustomPassageLibrary();
        updateExportSummary();
        if (res && res.ok && res.entry) {
          setCustomLibStatus('Saved “' + res.entry.title + '” to this browser (' + res.list.length + ' of 5 saved).' + (customAudioDataUri ? ' The text library excludes recordings. Download the student file now to include this clip.' : ''));
        } else {
          setCustomLibStatus((res && res.error) || 'Enter a title and at least one short sentence first.');
        }
      });
    }
    if (exportCustomLibBtn) {
      exportCustomLibBtn.addEventListener('click', function () {
        if (typeof api.loadSavedCustomPassages !== 'function' || typeof api.exportCustomLibraryJson !== 'function') return;
        var list = api.loadSavedCustomPassages(window);
        if (!list.length) { setCustomLibStatus('Save a custom passage first to export.'); return; }
        var name = 'Packets-custom-passages-' + todayIso() + '.json';
        var ok = downloadText(name, api.exportCustomLibraryJson(list), 'application/json;charset=utf-8');
        setCustomLibStatus(ok ? ('Exported ' + list.length + ' saved custom passage' + (list.length === 1 ? '' : 's') + ' as ' + name + '.') : 'Download unavailable in this browser.');
      });
    }
    if (importCustomLibInput) {
      importCustomLibInput.addEventListener('change', function () {
        var file = importCustomLibInput.files && importCustomLibInput.files[0];
        if (!file) return;
        if (file.size > MAX_LIBRARY_BYTES) {
          setCustomLibStatus('File is over 256 KB. Choose a saved custom passages (.json) file.');
          importCustomLibInput.value = '';
          return;
        }
        var handleCustomImport = function (txt) {
          if (typeof api.importCustomLibraryJson !== 'function' || typeof api.saveCustomPassageToLibrary !== 'function') {
            setCustomLibStatus('Custom passage import is unavailable in this browser.');
            importCustomLibInput.value = '';
            return;
          }
          var res = api.importCustomLibraryJson(txt);
          if (!res || !res.ok || !res.passages.length) {
            setCustomLibStatus((res && res.error) || 'Could not import that file. Choose a valid custom passages (.json) file.');
            importCustomLibInput.value = '';
            return;
          }
          var importedCount = 0;
          for (var i = res.passages.length - 1; i >= 0; i--) {
            var saved = api.saveCustomPassageToLibrary(window, res.passages[i]);
            if (saved && saved.ok) importedCount++;
          }
          renderCustomPassageLibrary();
          updateExportSummary();
          setCustomLibStatus('Imported ' + importedCount + ' of ' + res.passages.length + ' custom passages. ' +
            (importedCount < res.passages.length ? 'Browser storage could not save all the passages. Keep the original file.' : 'This browser keeps up to 5 passages.'));
          importCustomLibInput.value = '';
        };
        if (typeof file.text === 'function') {
          file.text().then(handleCustomImport, function () { setCustomLibStatus('Could not read file.'); importCustomLibInput.value = ''; });
        } else if (typeof FileReader === 'function') {
          var frc = new FileReader();
          frc.onload = function () { handleCustomImport(String(frc.result || '')); };
          frc.onerror = function () { setCustomLibStatus('Could not read file.'); importCustomLibInput.value = ''; };
          frc.readAsText(file);
        }
      });
    }
    updateCustomPassageUi();
    renderCustomPassageLibrary();
    if (wordsEl) wordsEl.addEventListener('input', function () { cancelClipRequest(); updateWordCount(); markStarter(); updateExportSummary(); });
    if (subjectEl) subjectEl.addEventListener('change', function () {
      cancelClipRequest();
      // A different kind of practice needs a suitable example. Leave a
      // teacher's own list, title and seed alone when switching the menu.
      var untouched = wordsEl && Object.keys(PRESETS).some(function (key) {
        var p = PRESETS[key];
        return p.subject !== subjectEl.value && p.words === wordsEl.value &&
          (!titleEl || titleEl.value === p.title) && (!seedEl || seedEl.value === p.seed);
      });
      if (untouched) {
        var next = defaultPractice(subjectEl.value);
        wordsEl.value = next.words;
        if (titleEl) titleEl.value = next.title;
        if (seedEl) seedEl.value = next.seed;
      }
      updateWordCount();
      markStarter();
      updateExportSummary();
    });
    if (typeof window.addEventListener === 'function') window.addEventListener('st:voices-loaded', function () {
      updateWordCount();
      updateExportSummary();
      if (trail && typeof trail.getCurrentRun === 'function') renderPreviewStops(trail.getCurrentRun());
    });

    var newSeedBtn = document.getElementById('st-new-seed');
    if (newSeedBtn) {
      newSeedBtn.addEventListener('click', function () {
        var curRaw = seedEl && seedEl.value.trim() ? seedEl.value.trim() : 'trail-1';
        var base = curRaw.replace(/-\d+$/, '');
        var cur = /-(\d+)$/.exec(curRaw);
        var nextNum = cur ? (Number(cur[1]) + 1) : 2;
        if (seedEl) seedEl.value = base + '-' + nextNum;
        applyForm();
      });
    }

    var getActiveMailboxConfig = function () { return null; };

    function isCustomListeningSelection(val) {
      return val === 'custom-read' || val === 'custom-all';
    }
    function customPassageShareNote(cfg) {
      if (!cfg) return '';
      var hasCustom = isCustomListeningSelection(cfg.listening) || !!cfg.customPassage || (Array.isArray(cfg.customPassages) && cfg.customPassages.length > 0);
      return hasCustom ? ' Custom reading passages are included in Standalone Offline Student HTML exports rather than short station links.' : '';
    }

    function buildStationLinkUrl(cfg, optRoute, optVisitor) {
      var base = window.location ? window.location.href.split(/[?#]/)[0] : 'packets-story-trail.html';
      var parts = [
        'subject=' + encodeURIComponent(cfg.subject),
        'title=' + encodeURIComponent(cfg.title),
        'seed=' + encodeURIComponent(cfg.seed),
        'words=' + encodeURIComponent(cfg.words)
      ];
      if (cfg.homeLang) parts.push('homelang=' + encodeURIComponent(cfg.homeLang));
      if (cfg.listening && !isCustomListeningSelection(cfg.listening)) parts.push('listening=' + encodeURIComponent(cfg.listening));
      var rKey = resolveRouteKey(cfg.route, cfg.stop3);
      var routeCfg = rKey ? Object.assign({}, cfg, ROUTE_CHOICES[rKey]) : cfg;
      var planned = api.createStoryRun(Object.assign({}, routeCfg, { previousRoute: trail.getCottageState().lastRoute }));
      parts.push('story=' + encodeURIComponent(optVisitor || planned.visitor.id));
      if (cfg.soundBook) parts.push('soundbook=' + encodeURIComponent(cfg.soundBook));
      var adventure = api.shareAdventure(cfg);
      if (Object.keys(adventure).length) parts.push('adventure=' + encodeURIComponent(JSON.stringify(adventure)));
      if (cfg.skill) parts.push('skill=' + encodeURIComponent(cfg.skill));
      if (cfg.pathway && cfg.step) parts.push('pathway=' + encodeURIComponent(cfg.pathway), 'step=' + encodeURIComponent(cfg.step));
      var route = Array.isArray(optRoute) && optRoute.length ? optRoute : planned.route;
      var routeParam = routeKeyForStops(route);
      if (routeParam) parts.push('route=' + routeParam);
      if (cfg.classicMechanics) parts.push('classic=1');
      var udlNow = (trail && typeof trail.getUdlPrefs === 'function') ? trail.getUdlPrefs() : null;
      var rateVal = (cfg && (cfg.defaultRate === 0.75 || cfg.defaultRate === 0.8 || cfg.defaultRate === 1 || cfg.defaultRate === 1.15))
        ? cfg.defaultRate
        : (udlNow && typeof udlNow.audioRate === 'number' ? udlNow.audioRate : 1);
      var fontVal = (cfg && (cfg.defaultFont === 'sans' || cfg.defaultFont === 'serif' || cfg.defaultFont === 'friendly'))
        ? cfg.defaultFont
        : ((udlNow && udlNow.readFont) || 'sans');
      if (rateVal !== 1) parts.push('rate=' + encodeURIComponent(String(rateVal)));
      if (fontVal !== 'sans') parts.push('font=' + encodeURIComponent(fontVal));
      var mbNow = getActiveMailboxConfig();
      if (mbNow) {
        var liteHelper = window.AlloPacketMailboxLiteTurnIn;
        if (mbNow.mode === 'lite' && liteHelper && typeof liteHelper.buildStudentTurnInUrl === 'function') {
          var liteHref = liteHelper.buildStudentTurnInUrl(base, { endpoint: mbNow.endpoint, code: mbNow.code, roomKey: mbNow.roomKey });
          var mLitePart = /#lite-turnin=([^&]+)/.exec(liteHref);
          if (mLitePart) parts.push('lite-turnin=' + mLitePart[1]);
        } else if (mbNow.mode === 'full' && mbNow.endpoint && mbNow.packId && mbNow.secret) {
          parts.push('mailbox=full');
          parts.push('url=' + encodeURIComponent(mbNow.endpoint));
          parts.push('packId=' + encodeURIComponent(mbNow.packId));
          parts.push('secret=' + encodeURIComponent(mbNow.secret));
          if (mbNow.expiresAt) parts.push('exp=' + encodeURIComponent(mbNow.expiresAt));
        }
      }
      // Explicitly omit learner code name for classroom privacy.
      return base + '#' + parts.join('&');
    }

    if (copyLinkBtn) {
      copyLinkBtn.addEventListener('click', function () {
        var cfg = readConfigFromForm();
        if (!checkItems(cfg)) return;
        var url = buildStationLinkUrl(cfg);
        copyLinkBtn.setAttribute('data-st-last-link', url);
        var ok = copyTextOffline(url);
        var mbSuffix = getActiveMailboxConfig() ? ' (Class Mailbox connected)' : '';
        var note = (Object.keys(cfg.pictures).length || Object.keys(cfg.audioClips).length) ?
          ' To include your pictures or recordings, download the one-file student trail.' : '';
        var customNote = customPassageShareNote(cfg);
        setStatus((ok ? ('Copied station link without the student code name' + mbSuffix + '.') : ('Station link ready' + mbSuffix + ': ' + url)) + note + customNote);
      });
    }

    var showQrBtn = document.getElementById('st-show-qr');
    var qrPanel = document.getElementById('st-qr-panel');
    function closeQrPanel(restoreFocus) {
      if (!qrPanel) return;
      qrPanel.hidden = true;
      qrPanel.textContent = '';
      if (showQrBtn) {
        showQrBtn.setAttribute('aria-expanded', 'false');
        if (restoreFocus && typeof showQrBtn.focus === 'function') showQrBtn.focus();
      }
    }
    if (qrPanel) {
      qrPanel.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape' && !qrPanel.hidden) {
          ev.preventDefault();
          closeQrPanel(true);
        }
      });
    }
    function escPosterHtml(val) {
      return String(val == null ? '' : val).replace(/[&<>"']/g, function (ch) {
        return ch === '&' ? '&amp;' : (ch === '<' ? '&lt;' : (ch === '>' ? '&gt;' : (ch === '"' ? '&quot;' : '&#39;')));
      });
    }
    var QR_POSTER_CSS = '@page{size:letter;margin:0.5in;}*{box-sizing:border-box;}body{font-family:Georgia,serif;color:#193f35;background:#f7f4eb;max-width:720px;margin:0 auto;padding:20px;line-height:1.4;}' +
      '.poster{border:2.5px solid #146153;border-radius:14px;padding:22px 26px;background:#fff;text-align:center;margin-bottom:20px;break-inside:avoid;}' +
      '.poster + .poster,.roster + .poster{break-before:page;page-break-before:always;}' +
      '.roster{border:2.5px solid #146153;border-radius:14px;padding:20px 24px;background:#fff;text-align:left;margin-bottom:20px;break-inside:avoid;}' +
      '.roster-title{margin:0 0 4px;font-size:1.55rem;line-height:1.18;color:#193f35;}' +
      '.roster-table{width:100%;border-collapse:collapse;margin:12px 0 10px;font-family:system-ui,sans-serif;font-size:0.82rem;}' +
      '.roster-table th,.roster-table td{border:1px solid #b9c8be;padding:6px 8px;text-align:left;vertical-align:top;}' +
      '.roster-table th{background:#e7f0ea;color:#193f35;font-weight:700;}' +
      '.roster-table code{background:#eef4f0;padding:1px 4px;border-radius:3px;color:#193f35;white-space:nowrap;}' +
      '.roster-table td:nth-child(4){white-space:nowrap;}' +
      '.pin-tag{display:inline-block;margin-inline-start:6px;padding:1px 6px;border-radius:999px;background:#f7dfb0;border:1px solid #8c5a18;color:#3b281b;font-size:0.7rem;font-weight:700;}' +
      '.eyebrow{margin:0 0 4px;font-family:system-ui,sans-serif;font-size:0.78rem;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#146153;}' +
      'h1,h2.poster-title{margin:0 0 6px;font-size:1.75rem;line-height:1.15;color:#193f35;}' +
      '.meta{margin:0 0 10px;font-family:system-ui,sans-serif;font-size:0.9rem;color:#3c5247;}' +
      '.bilingual-note{display:block;width:fit-content;margin:4px auto 12px;padding:4px 12px;font-family:system-ui,sans-serif;font-size:0.92rem;font-weight:600;background:#f2f7f3;border-inline-start:3px solid #146153;border-radius:4px;}' +
      '.qr-frame{display:block;width:fit-content;margin:10px auto 12px;padding:12px;border:2px solid #193f35;border-radius:10px;background:#fff;}' +
      '.qr-frame svg{display:block;width:min(3.1in,100%);height:auto;margin:0 auto;}' +
      '.qr-miss{margin:10px auto;max-width:22rem;padding:12px;border:1.5px dashed #8a7c66;border-radius:8px;font-family:system-ui,sans-serif;font-size:0.9rem;color:#505b50;}' +
      '.scan-note{margin:0 auto 12px;max-width:34rem;font-family:system-ui,sans-serif;font-size:0.95rem;color:#213d34;}' +
      '.chips{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin:10px 0 14px;}' +
      '.chip{font-family:system-ui,sans-serif;font-size:0.84rem;border:1px solid #8ab09d;border-radius:999px;padding:2px 10px;background:#f2f7f3;color:#193f35;}' +
      '.chip-more{font-style:italic;}' +
      '.url-box{margin:8px auto 0;padding:6px 10px;border:1px solid #c9d2cc;border-radius:6px;background:#f9faf8;font-family:ui-monospace,Consolas,monospace;font-size:0.7rem;color:#3c5247;word-break:break-all;text-align:left;max-width:100%;}' +
      '.foot{margin:12px 0 0;font-family:system-ui,sans-serif;font-size:0.76rem;color:#505b50;border-top:1px solid #d2d9d4;padding-top:8px;}' +
      '@media print{body{background:#fff;padding:0;max-width:none;}.poster,.roster{box-shadow:none;margin-bottom:0;}}' +
      '@media screen and (max-width:520px){body{padding:10px;}.poster,.roster{padding:14px;}h1,h2.poster-title,.roster-title{font-size:1.35rem;}.roster-table,.roster-table thead,.roster-table tbody,.roster-table tr,.roster-table td{display:block;}.roster-table thead{display:none;}.roster-table tr{border:1px solid #b9c8be;border-radius:6px;margin-bottom:8px;padding:4px 6px;}.roster-table td{border:0;padding:2px 0;}.roster-table td:nth-child(4),.roster-table code{white-space:normal;}}' +
      '@media (forced-colors:active){.poster,.roster,.roster-table th,.roster-table td,.pin-tag,.qr-frame,.qr-miss,.chip,.bilingual-note,.url-box{border-color:CanvasText;}.qr-frame svg{forced-color-adjust:none;}}';
    function formatReadingExtras(it) {
      var tags = [];
      var setting = it && it.adventure && api.trailWorld && api.trailWorld(it.adventure.world);
      if (setting) {
        tags.push(setting.label + ' · ' + setting.title);
      } else if (it && it.story && typeof api.storyTitle === 'function') {
        var stT = api.storyTitle(it.story);
        if (stT) tags.push('story: ' + stT);
      }
      if (it && it.soundBook) {
        tags.push('sound: ' + (it.soundBook === 'all' ? 'all 8' : ((api.SOUND_STORIES && api.SOUND_STORIES[it.soundBook] && api.SOUND_STORIES[it.soundBook].title) || it.soundBook)));
      }
      if (it && api.readingPacketIds && api.readingPacketIds(it.listening).length) {
        var packet = api.readingPacketPlan(it.listening);
        tags.push(packet.title + ' · ' + packet.readings.map(function (r) { return r.title; }).join(' → '));
      } else if (it && it.listening === 'read-all') {
        var cCnt = Array.isArray(it.customPassages) ? it.customPassages.length : (it.customPassage ? 1 : 0);
        tags.push(cCnt > 1 ? ('listen: ' + readCount('read-all') + ' + ' + cCnt + ' custom passages') : (cCnt === 1 ? 'listen: ' + readCount('read-all') + ' + custom passages' : 'listen: ' + readCount('read-all') + ' animated passages'));
      } else if (it && it.listening === 'read-early') {
        tags.push('listen: Early passages (' + readCount('read-early') + ')');
      } else if (it && it.listening === 'read-growing') {
        tags.push('listen: Growing passages (' + readCount('read-growing') + ')');
      } else if (it && it.listening === 'read-fluent') {
        tags.push('listen: Fluent passages (' + readCount('read-fluent') + ')');
      } else if (it && it.listening === 'custom-all') {
        var aCnt = Array.isArray(it.customPassages) ? it.customPassages.length : (it.customPassage ? 1 : 0);
        tags.push(aCnt > 1 ? ('listen: All ' + aCnt + ' custom passages') : 'listen: Saved custom passages');
      } else if (it && it.listening === 'custom-read') {
        tags.push('listen: Custom passage' + (it.customPassage && it.customPassage.title ? (': ' + it.customPassage.title) : ''));
      } else if (it && it.listening && typeof api.listeningTask === 'function') {
        var ltT = api.listeningTask(it.listening);
        if (ltT && ltT.title) tags.push('listen: ' + ltT.title);
      }
      if (it && it.customPassage && it.customPassage.title && it.listening !== 'custom-read' && it.listening !== 'custom-all') {
        tags.push('custom passage: ' + it.customPassage.title);
      }
      return tags;
    }
    function buildQrPosterArticleHtml(cfg, svgMarkup, url, eyebrowText, useH2) {
      var subjLabel = cfg.subject === 'math' ? 'Math facts' : (cfg.subject === 'vocab' ? 'Vocabulary' : 'Phonics & words');
      var items = api.lessonItems(cfg.subject, cfg.words);
      var rKey = resolveRouteKey(cfg.route, cfg.stop3);
      var routeCfg = rKey ? Object.assign({}, cfg, ROUTE_CHOICES[rKey]) : cfg;
      var runPreview = api.createStoryRun(Object.assign({}, routeCfg, { previousRoute: trail.getCottageState().lastRoute }));
      var setting = api.trailWorld(runPreview.adventure.world);
      var routeLabel = (setting ? setting.jobs : (runPreview.scenes || []).map(function (s) { return s.title || s.id; })).join(' \u2192 ');
      var shown = items.slice(0, 16);
      var chips = shown.map(function (it) { return '<span class="chip">' + escPosterHtml(it) + '</span>'; }).join('') +
        (items.length > 16 ? ('<span class="chip chip-more">+' + (items.length - 16) + ' more</span>') : '');
      var langMap = api.HOME_ENCOURAGEMENT || {};
      var langPack = (cfg.homeLang && Object.prototype.hasOwnProperty.call(langMap, cfg.homeLang)) ? langMap[cfg.homeLang] : null;
      var greetHtml = (langPack && langPack.greet)
        ? ('<p class="bilingual-note" lang="' + escPosterHtml(cfg.homeLang) + '" dir="' + escPosterHtml(langPack.dir || 'ltr') + '" data-st-poster-bilingual="' + escPosterHtml(cfg.homeLang) + '">' + escPosterHtml(langPack.greet) + '</p>')
        : '';
      var titleStr = cfg.title || 'Story Trail Station';
      var headingTag = useH2 ? ('<h2 class="poster-title">' + escPosterHtml(titleStr) + '</h2>') : ('<h1>' + escPosterHtml(titleStr) + '</h1>');
      var readTags = formatReadingExtras(cfg);
      var readHtml = readTags.length
        ? ('<p class="meta" data-st-poster-reading="1"><strong>Reading shelf:</strong> ' + escPosterHtml(readTags.join(' \u00b7 ')) + '</p>')
        : '';
      var qrBlock = svgMarkup
        ? ('<div class="qr-frame" data-st-poster-qr="1">' + svgMarkup + '</div>')
        : '<p class="qr-miss" data-st-poster-qr-miss="1">This trail link is too long for a single QR code. Use the URL below or shorten the list.</p>';
      return '<article class="poster">' +
        '<p class="eyebrow">' + escPosterHtml(eyebrowText) + '</p>' +
        headingTag +
        '<p class="meta">' + escPosterHtml(subjLabel) + ' &middot; ' + items.length + ' item' + (items.length === 1 ? '' : 's') + ' &middot; Seed <code>' + escPosterHtml(cfg.seed) + '</code>' + (routeLabel ? (' &middot; ' + escPosterHtml(routeLabel)) : '') + (cfg.classicMechanics ? ' &middot; Classic multiple-choice' : '') + '</p>' +
        readHtml +
        greetHtml +
        qrBlock +
        '<p class="scan-note">Scan with a tablet or camera to open this exact trail on the same site. No student names, accounts, or audio files are stored in this code.</p>' +
        '<div class="chips" data-st-poster-items="1">' + chips + '</div>' +
        '<div class="url-box">' + escPosterHtml(url) + '</div>' +
        '<p class="foot">Offline printable station poster made with zero AI and zero student identifiers.</p>' +
        '</article>';
    }
    function downloadFiveDayQrStripForConfig(cfg, reportFn) {
      if (typeof window.qrcode !== 'function') {
        reportFn('Offline QR generator is unavailable on this page.');
        return false;
      }
      var slug = String(cfg.title || 'trail').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'trail';
      var name = 'Packets-5day-qr-strip-' + slug + '-' + todayIso() + '.html';
      try {
        var html = buildFiveDayQrStripHtml(cfg);
        var ok = downloadText(name, html, 'text/html;charset=utf-8');
        reportFn(ok ? ('Saved 5-day QR strip ' + name + ' (no student code name).') : 'Download unavailable in this browser.');
        return ok;
      } catch (_) {
        reportFn('5-day QR strip download unavailable in this browser.');
        return false;
      }
    }
    function buildTeacherQuickStartHtml() {
      return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
        '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; script-src \'none\'; img-src \'none\'; connect-src \'none\'; object-src \'none\'; base-uri \'none\'; form-action \'none\'">' +
        '<meta name="referrer" content="no-referrer">' +
        '<title>Story Trail — Teacher Quick-Start Card</title>' +
        '<style>:root{color-scheme:light;}@page{size:letter;margin:0.45in;}*{box-sizing:border-box;}body{font-family:system-ui,-apple-system,sans-serif;color:#193f35;background:#f7f4eb;max-width:780px;margin:0 auto;padding:18px;line-height:1.4;}' +
        '.card{background:#fff;border:2.5px solid #146153;border-radius:12px;padding:18px 22px;}' +
        'header{border-bottom:2px solid #146153;padding-bottom:8px;margin-bottom:12px;}' +
        'h1{margin:0 0 3px;font:700 1.45rem/1.15 Georgia,serif;color:#193f35;}' +
        '.meta{margin:0;font-size:0.86rem;color:#3c5247;}' +
        '.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;}' +
        '.box{border:1.5px solid #8ab09d;border-radius:8px;padding:10px 12px;background:#fcfdfb;break-inside:avoid;}' +
        '.box h2{margin:0 0 6px;font-size:0.94rem;color:#146153;}' +
        '.box ul,.box ol{margin:0;padding-left:18px;font-size:0.82rem;}' +
        '.box li{margin-bottom:3px;}' +
        'kbd{display:inline-block;min-width:1.4em;padding:0 4px;border:1px solid #4a6b5e;border-radius:4px;background:#fff;font-family:ui-monospace,Consolas,monospace;font-size:0.78rem;font-weight:700;text-align:center;}' +
        '.wide{grid-column:1 / -1;}' +
        'code{font-family:ui-monospace,Consolas,monospace;font-size:0.74rem;background:#eef4f0;padding:1px 4px;border-radius:3px;}' +
        '.foot{margin:12px 0 0;padding-top:8px;border-top:1px solid #d2d9d4;font-size:0.76rem;color:#505b50;}' +
        '@media print{body{background:#fff;color:#000;padding:0;max-width:none;}h1,.box h2,.meta,.foot{color:#000;}.card,.box,kbd,header{background:#fff;border-color:#000;}}' +
        '@media screen and (max-width:600px){body{padding:10px;}.card{padding:14px;}.grid{grid-template-columns:1fr;}}' +
        '@media (forced-colors:active){.card,.box,kbd,header{border-color:CanvasText;}}' +
        '</style></head><body><main><article class="card">' +
        '<header><h1>Wordwright\'s Cottage &amp; Story Trail — Quick-Start Card</h1>' +
        '<p class="meta">Offline classroom reference sheet &middot; Zero AI &middot; Zero accounts &middot; Keep beside teacher desk or station tablet</p></header>' +
        '<div class="grid">' +
        '<section class="box"><h2>Keyboard shortcuts</h2><ul>' +
        '<li><kbd>1</kbd>–<kbd>4</kbd> Select an answer choice</li>' +
        '<li><kbd>H</kbd> / <kbd>Space</kbd> Hear a clue, question, definition, or word audio</li>' +
        '<li><kbd>R</kbd> Read passage, page, or story aloud (pause/resume)</li>' +
        '<li><kbd>I</kbd> / <kbd>?</kbd> / <kbd>Shift</kbd>+<kbd>H</kbd> Show a hint (&ldquo;Need a hint?&rdquo;)</li>' +
        '<li><kbd>M</kbd> Show a worked example (&ldquo;Show me how&rdquo;)</li>' +
        '<li><kbd>B</kbd> Play the sound-by-sound blend wave</li>' +
        '<li><kbd>S</kbd> Math visual model, bar-model tip, or 0.8&times; slower replay (Echo Reading &amp; Workshop)</li>' +
        '<li><kbd>N</kbd> Advance to the next trial or stop</li>' +
        '<li><kbd>&larr;</kbd><kbd>&rarr;</kbd> / <kbd>Home</kbd> <kbd>End</kbd> Browse Storybooks &amp; Sound Stories shelves</li>' +
        '<li><kbd>Esc</kbd> Close open dialogs/QR or clear search</li>' +
        '</ul></section>' +
        '<section class="box"><h2>Reading &amp; comfort toggles</h2><ul>' +
        '<li><strong>Screen reader mode</strong> pauses automatic sound and letter shortcuts. Listen buttons still work.</li>' +
        '<li>Turn on <strong>Chimes</strong> to hear your progress. Choose <strong>Read aloud</strong> for spoken directions and feedback.</li>' +
        '<li><strong>0.8&times; pace:</strong> Slower playback speed</li>' +
        '<li><strong>Calm paper:</strong> Quieter layout, fewer visuals</li>' +
        '<li><strong>Reduced motion:</strong> Stops animations (honors OS)</li>' +
        '<li><strong>Large print:</strong> Larger text everywhere</li>' +
        '<li><strong>Wide spacing:</strong> Extra letter, word, and line space</li>' +
        '<li><strong>Warm dusk:</strong> Low-glare dark pine theme</li>' +
        '</ul></section>' +
        '<section class="box"><h2>5-minute station setup</h2><ol>' +
        '<li>Choose a starter preset (59 built-in) or enter custom items.</li>' +
        '<li>Save, pin, filter, or share favorites in <strong>My saved trails</strong> (up to 20; export single trails or print right from any row).</li>' +
        '<li>Click <strong>Show station QR</strong> for a live code, SVG, wall poster, or 5-day QR strip.</li>' +
        '<li>Or click <strong>Download offline student trail</strong> for a single self-contained file with Kokoro audio and active Comfort bar defaults built in.</li>' +
        '<li>Print <strong>Prep sheet</strong> for the key &amp; listening tip, <strong>Family card</strong> to send home, <strong>Week strip</strong> for 5-day plans, or <strong>Certificate</strong> (reading shelf + cumulative mastered words) to celebrate effort.</li>' +
        '</ol></section>' +
        '<section class="box"><h2>Privacy &amp; offline guarantees</h2><ul>' +
        '<li>The downloaded student file works without a connection (<code>connect-src \'none\'</code>).</li>' +
        '<li>The website loads recordings locally. A connected student can send results by pressing Turn in with a teacher mailbox link.</li>' +
        '<li>No accounts, cookies, or trackers.</li>' +
        '<li>Student code names are omitted from station links, QR codes, saved trails, and all printables.</li>' +
        '<li>Printable HTML sheets disable all scripts (<code>script-src \'none\'</code>) and send <code>no-referrer</code>.</li>' +
        '</ul></section>' +
        '<section class="box wide"><h2>Browser storage &amp; cross-tab sync</h2><ul>' +
        '<li><code>alloflow-story-trail-cottage/1</code> — Keepsake pieces, rooms, weather, and tricky words (syncs when idle at cottage home).</li>' +
        '<li><code>alloflow-story-trail-udl/1</code> — Comfort and playback speed toggles (syncs live across tabs).</li>' +
        '<li><code>alloflow-story-trail-teacher-library/1</code> — Up to 20 saved teacher trails without student code names (syncs live across tabs).</li>' +
        '</ul></section>' +
        '</div>' +
        '<p class="foot">Made offline with zero AI and zero student identifiers. Back up progress anytime with <strong>Save cottage backup (.json)</strong> or <strong>Export library (.json)</strong>.</p>' +
        '</article></main></body></html>';
    }
    function buildStationQrPosterHtml(cfg, svgMarkup, url) {
      var titleStr = cfg.title || 'Story Trail Station';
      return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
        '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; script-src \'none\'; img-src \'none\'; connect-src \'none\'; object-src \'none\'; base-uri \'none\'; form-action \'none\'">' +
        '<meta name="referrer" content="no-referrer">' +
        '<title>' + escPosterHtml(titleStr) + ' — Station QR Poster</title>' +
        '<style>' + QR_POSTER_CSS + '</style></head><body><main>' +
        buildQrPosterArticleHtml(cfg, svgMarkup, url, "Wordwright's Cottage & Story Trail", false) +
        '</main></body></html>';
    }
    function shortRouteText(run) {
      var setting = api.trailWorld(run.adventure && run.adventure.world);
      return (setting ? setting.jobs : (run.scenes || []).map(function (s) { return SHORT_STOP_LABELS[s.id] || s.title || s.id; })).join(' \u2192 ');
    }
    function buildBatchQrPacketHtml(list) {
      var skipped = 0;
      var rosterRows = [];
      var articles = list.map(function (item, idx) {
        var url = buildStationLinkUrl(item);
        var built = createQrSvg(url, 260, 'QR code for station ' + (idx + 1) + ': ' + (item.title || 'Story Trail') + ' (no student code name included)');
        var markup = '';
        if (built.svg) {
          markup = serializeSvgMarkup(built.svg);
        } else {
          skipped += 1;
        }
        if (list.length >= 2) {
          var rKeyI = resolveRouteKey(item.route, item.stop3);
          var rCfgI = rKeyI ? Object.assign({}, item, ROUTE_CHOICES[rKeyI]) : item;
          var rPrevI = api.createStoryRun(Object.assign({}, rCfgI, { previousRoute: trail.getCottageState().lastRoute }));
          var subjI = item.subject === 'math' ? 'Math facts' : (item.subject === 'vocab' ? 'Vocabulary' : 'Phonics');
          var cntI = api.lessonItems(item.subject, item.words).length;
          var rTagsI = formatReadingExtras(item);
          if (item.homeLang && Object.prototype.hasOwnProperty.call(homePackMap, item.homeLang)) rTagsI.push('lang: ' + item.homeLang);
          if (item.classicMechanics) rTagsI.push('classic choices');
          var extrasSub = rTagsI.length ? ('<br><span data-st-roster-reading="1">' + escPosterHtml(rTagsI.join(' \u00b7 ')) + '</span>') : '';
          rosterRows.push('<tr><td>' + (idx + 1) + '</td><td><strong>' + escPosterHtml(item.title || 'Story Trail') + '</strong>' + (item.pinned ? '<span class="pin-tag">Pinned</span>' : '') + extrasSub + '</td><td>' + escPosterHtml(subjI) + '</td><td>' + escPosterHtml(shortRouteText(rPrevI)) + '</td><td><code>' + escPosterHtml(item.seed || '') + '</code></td><td>' + cntI + (built.svg ? '' : ' (URL only)') + '</td></tr>');
        }
        return buildQrPosterArticleHtml(item, markup, url, "Wordwright's Cottage & Story Trail · Station " + (idx + 1) + ' of ' + list.length, true);
      });
      var rosterHtml = list.length >= 2
        ? ('<section class="roster" data-st-batch-roster="1" aria-label="Station roster summary">' +
          '<p class="eyebrow">Wordwright\'s Cottage &amp; Story Trail &middot; Teacher Clipboard Index</p>' +
          '<h1 class="roster-title">Saved Station Roster (' + list.length + ' stations)</h1>' +
          '<p class="meta">Print this cover sheet for your clipboard, then post each QR station page around the room. No student names, accounts, or audio files are included.</p>' +
          '<table class="roster-table" aria-label="Saved Story Trail stations"><thead><tr><th scope="col">#</th><th scope="col">Station</th><th scope="col">Subject</th><th scope="col">Route</th><th scope="col">Seed</th><th scope="col">Items</th></tr></thead><tbody>' +
          rosterRows.join('') +
          '</tbody></table>' +
          '<p class="foot">Offline printable station roster made with zero AI and zero student identifiers.</p>' +
          '</section>')
        : ('<h1 class="sr-only">Saved Station QR Posters (' + list.length + ' station)</h1>');
      var html = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
        '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; script-src \'none\'; img-src \'none\'; connect-src \'none\'; object-src \'none\'; base-uri \'none\'; form-action \'none\'">' +
        '<meta name="referrer" content="no-referrer">' +
        '<title>Saved Station QR Posters (' + list.length + ')</title>' +
        '<style>' + QR_POSTER_CSS + '.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}</style></head><body><main>' +
        rosterHtml +
        articles.join('') + '</main></body></html>';
      return { html: html, count: list.length, skipped: skipped };
    }
    var QR_SVG_NS = 'http://www.w3.org/2000/svg';
    function createQrSvg(url, sizePx, ariaLabel) {
      if (typeof window.qrcode !== 'function') return { svg: null, reason: 'offline QR unavailable', len: url.length };
      var qr;
      try {
        qr = window.qrcode(0, 'M');
        qr.addData(url);
        qr.make();
      } catch (_) {
        return { svg: null, reason: 'link too long for QR', len: url.length };
      }
      var count = qr.getModuleCount();
      var pad = 4, size = count + pad * 2;
      var svg = document.createElementNS(QR_SVG_NS, 'svg');
      svg.setAttribute('xmlns', QR_SVG_NS);
      svg.setAttribute('viewBox', '0 0 ' + size + ' ' + size);
      svg.setAttribute('width', String(sizePx));
      svg.setAttribute('height', String(sizePx));
      svg.setAttribute('class', 'st-qr-svg');
      svg.setAttribute('role', 'img');
      svg.setAttribute('focusable', 'false');
      svg.setAttribute('aria-label', ariaLabel);
      var bg = document.createElementNS(QR_SVG_NS, 'rect');
      bg.setAttribute('width', String(size));
      bg.setAttribute('height', String(size));
      bg.setAttribute('fill', '#FFFFFF');
      svg.appendChild(bg);
      var d = '';
      for (var r = 0; r < count; r++) {
        for (var c = 0; c < count; c++) {
          if (qr.isDark(r, c)) d += 'M' + (c + pad) + ',' + (r + pad) + 'h1v1h-1z';
        }
      }
      var pathEl = document.createElementNS(QR_SVG_NS, 'path');
      pathEl.setAttribute('d', d);
      pathEl.setAttribute('fill', '#193f35');
      svg.appendChild(pathEl);
      return { svg: svg, reason: '', len: url.length };
    }
    function serializeSvgMarkup(svg) {
      var SerializerCtor = window.XMLSerializer || (typeof XMLSerializer === 'function' ? XMLSerializer : null);
      if (!SerializerCtor || !svg) return '';
      var svgText = new SerializerCtor().serializeToString(svg);
      if (svgText.indexOf('xmlns=') < 0) svgText = svgText.replace('<svg', '<svg xmlns="' + QR_SVG_NS + '"');
      return svgText;
    }
    function downloadQrPosterForConfig(cfg, reportFn) {
      var url = buildStationLinkUrl(cfg);
      var built = createQrSvg(url, 260, 'QR code for station link ' + (cfg.title || 'Story Trail') + ' (no student code name included)');
      if (!built.svg) {
        reportFn(built.reason === 'offline QR unavailable'
          ? 'Offline QR generator is unavailable on this page. Use Copy link instead.'
          : 'This trail link is too long for a single QR code. Shorten the list or use Copy link.');
        return false;
      }
      var slug = String(cfg.title || 'trail').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'trail';
      var name = 'Packets-station-qr-poster-' + slug + '-' + todayIso() + '.html';
      try {
        var svgText = serializeSvgMarkup(built.svg);
        if (!svgText) { reportFn('Poster download unavailable in this browser.'); return false; }
        var ok = downloadText(name, buildStationQrPosterHtml(cfg, svgText, url), 'text/html;charset=utf-8');
        reportFn(ok ? ('Saved printable QR poster ' + name + ' (no student code name).') : 'Download unavailable in this browser.');
        return ok;
      } catch (_) {
        reportFn('Poster download unavailable in this browser.');
        return false;
      }
    }
    function buildFiveDayQrStripHtml(cfg) {
      var subjLabel = cfg.subject === 'math' ? 'Math facts' : (cfg.subject === 'vocab' ? 'Vocabulary' : 'Phonics & words');
      var baseSeed = String(cfg.seed || 'week-trail').trim().replace(/-\d+$/, '').slice(0, 32) || 'week-trail';
      var titleStr = cfg.title || 'Story Trail Week';
      var langMap = api.HOME_ENCOURAGEMENT || {};
      var langPack = (cfg.homeLang && Object.prototype.hasOwnProperty.call(langMap, cfg.homeLang)) ? langMap[cfg.homeLang] : null;
      var greetHtml = (langPack && langPack.greet)
        ? ('<p class="bilingual-note" lang="' + escPosterHtml(cfg.homeLang) + '" dir="' + escPosterHtml(langPack.dir || 'ltr') + '" data-st-qr-week-bilingual="' + escPosterHtml(cfg.homeLang) + '">' + escPosterHtml(langPack.greet) + '</p>')
        : '';
      var prevRoute = trail.getCottageState().lastRoute;
      var rKey = resolveRouteKey(cfg.route, cfg.stop3);
      var denseFound = false;
      var dayCards = [];
      for (var d = 1; d <= 5; d++) {
        var dSeed = baseSeed + '-' + d;
        var dCfg = {
          subject: cfg.subject,
          words: cfg.words,
          seed: dSeed,
          title: titleStr,
          homeLang: cfg.homeLang || '',
          listening: cfg.listening || '',
          story: cfg.story || '',
          soundBook: cfg.soundBook || '',
          adventure: cfg.adventure, skill: cfg.skill, pathway: cfg.pathway, step: cfg.step,
          route: rKey,
          stop3: rKey ? '' : (cfg.stop3 || ''),
          classicMechanics: !!cfg.classicMechanics
        };
        var runCfg = rKey ? Object.assign({}, dCfg, ROUTE_CHOICES[rKey]) : dCfg;
        var dRun = api.createStoryRun(Object.assign({}, runCfg, { previousRoute: prevRoute }));
        prevRoute = dRun.route;
        var dayUrl = buildStationLinkUrl(dCfg, dRun.route, dRun.visitor.id);
        if (dayUrl.length > 700) denseFound = true;
        var built = createQrSvg(dayUrl, 160, 'Day ' + d + ' QR code for ' + titleStr + ', seed ' + dSeed + ' (no student code name)');
        var qrBody = '';
        if (built.svg) {
          var markup = serializeSvgMarkup(built.svg);
          qrBody = markup ? ('<div class="qr-box">' + markup + '</div>') : '<p class="qr-miss">QR unavailable in this browser.</p>';
        } else {
          qrBody = '<p class="qr-miss">' + escPosterHtml(built.reason === 'offline QR unavailable' ? 'Offline QR unavailable.' : 'Link too long for QR.') + '</p>';
        }
        var allWords = Array.isArray(dRun.words) ? dRun.words : [];
        var focus = allWords.length <= 4 ? allWords.slice() : [];
        if (!focus.length) {
          var offset = ((d - 1) * 4) % allWords.length;
          for (var fi = 0; fi < 4; fi++) focus.push(allWords[(offset + fi) % allWords.length]);
        }
        var chips = focus.map(function (w) { return '<span class="chip">' + escPosterHtml(w) + '</span>'; }).join('');
        var rText = shortRouteText(dRun);
        var keepsake = (dRun.reward && dRun.reward.name) ? dRun.reward.name : 'Cottage Piece';
        dayCards.push(
          '<section class="day" data-st-qr-day="' + d + '">' +
          '<h2>&#9744; Day ' + d + '</h2>' +
          '<p class="d-seed">Seed: <code>' + escPosterHtml(dSeed) + '</code></p>' +
          qrBody +
          '<p class="d-meta">' + escPosterHtml(rText) + '</p>' +
          '<div class="chips">' + chips + '</div>' +
          '<p class="d-note"><strong>Keepsake:</strong> ' + escPosterHtml(keepsake) + '</p>' +
          '</section>'
        );
      }
      var denseNote = denseFound
        ? '<p class="dense-note" data-st-qr-dense="1">Tip: These vocabulary definitions create dense QR codes. Zoom in when printing, or print one Station QR Poster per day if a tablet camera needs a larger square.</p>'
        : '';
      var wkReadTags = formatReadingExtras(cfg);
      var wkReadHtml = wkReadTags.length
        ? ('<p class="meta" data-st-qr-week-reading="1"><strong>Reading shelf:</strong> ' + escPosterHtml(wkReadTags.join(' \u00b7 ')) + '</p>')
        : '';
      return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
        '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; script-src \'none\'; img-src \'none\'; connect-src \'none\'; object-src \'none\'; base-uri \'none\'; form-action \'none\'">' +
        '<meta name="referrer" content="no-referrer">' +
        '<title>' + escPosterHtml(titleStr) + ' — 5-Day QR Station Strip</title>' +
        '<style>@page{size:letter landscape;margin:0.36in;}*{box-sizing:border-box;}body{font-family:Georgia,serif;color:#193f35;background:#fff;max-width:1020px;margin:0 auto;padding:14px;line-height:1.3;}' +
        'header{margin-bottom:8px;}h1{margin:0 0 3px;font-size:1.35rem;color:#193f35;}' +
        '.meta{margin:0;font-family:system-ui,sans-serif;font-size:0.84rem;color:#3c5247;}' +
        '.bilingual-note{display:inline-block;margin:6px 0 6px;padding:3px 10px;font-family:system-ui,sans-serif;font-size:0.86rem;font-weight:600;background:#f2f7f3;border-inline-start:3px solid #146153;border-radius:4px;}' +
        '.strip{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin-top:8px;}' +
        '.day{display:flex;flex-direction:column;border:1.8px solid #146153;border-radius:8px;padding:8px 7px;background:#fcfdfb;text-align:center;break-inside:avoid;}' +
        '.day h2{margin:0 0 3px;font-size:1rem;color:#146153;}' +
        '.d-seed{margin:0 0 5px;font-family:system-ui,sans-serif;font-size:0.72rem;color:#3c5247;}' +
        '.d-seed code{background:#eef4f0;padding:1px 4px;border-radius:3px;color:#193f35;}' +
        '.qr-box{display:flex;justify-content:center;padding:4px;border:1px solid #8ab09d;border-radius:6px;background:#fff;margin:0 auto 5px;}' +
        '.qr-box svg{display:block;width:100%;max-width:160px;height:auto;}' +
        '.qr-miss{margin:10px 0;padding:8px 4px;border:1px dashed #8a7c66;border-radius:6px;font-family:system-ui,sans-serif;font-size:0.74rem;color:#505b50;}' +
        '.d-meta{margin:0 0 4px;font-family:system-ui,sans-serif;font-size:0.68rem;color:#3c5247;}' +
        '.chips{display:flex;flex-wrap:wrap;justify-content:center;gap:3px;margin:4px 0;}' +
        '.chip{border:1px solid #8ab09d;border-radius:999px;padding:1px 6px;font-family:system-ui,sans-serif;font-size:0.7rem;background:#f2f7f3;}' +
        '.d-note{margin:auto 0 0;padding-top:5px;font-family:system-ui,sans-serif;font-size:0.68rem;color:#213d34;}' +
        '.dense-note{margin:8px 0 0;padding:5px 10px;border:1px dashed #8c5a18;border-radius:6px;background:#fcf5e4;font-family:system-ui,sans-serif;font-size:0.76rem;color:#3b281b;}' +
        '.foot{margin-top:9px;font-family:system-ui,sans-serif;font-size:0.72rem;color:#505b50;border-top:1px solid #d2d9d4;padding-top:5px;}' +
        '@media screen and (max-width:760px){.strip{grid-template-columns:1fr;}.qr-box svg{max-width:200px;}}' +
        '@media (forced-colors:active){.day,.qr-box,.qr-miss,.chip,.bilingual-note,.dense-note{border-color:CanvasText;}.qr-box svg{forced-color-adjust:none;}}' +
        '</style></head><body><main><header>' +
        '<h1>5-Day QR Station Strip: ' + escPosterHtml(titleStr) + '</h1>' +
        '<p class="meta">' + escPosterHtml(subjLabel) + ' &middot; Scan each day\'s code and check it off after finishing your trail</p>' +
        wkReadHtml +
        '</header>' + greetHtml + '<div class="strip" data-st-qr-week-strip="1">' + dayCards.join('') + '</div>' + denseNote +
        '<p class="foot">Offline weekly QR strip made with zero AI, zero accounts, and zero student identifiers. Audio clips are omitted.</p>' +
        '</main></body></html>';
    }
    function renderQrPanel(cfg, isAutoRefresh) {
      if (!qrPanel || !showQrBtn) return { ok: false, reason: 'unavailable' };
      var url = buildStationLinkUrl(cfg);
      var built = createQrSvg(url, 200, 'QR code for station link ' + cfg.title + ' (no student code name included)');
      if (!built.svg) {
        if (isAutoRefresh) closeQrPanel(false);
        setStatus(built.reason === 'offline QR unavailable'
          ? 'Offline QR generator is unavailable on this page. Use Copy station link instead.'
          : 'This trail link is too long for a single QR code. Shorten the list or use Copy station link.');
        return { ok: false, reason: built.reason };
      }
      var svg = built.svg;
      qrPanel.textContent = '';
      var info = document.createElement('div');
      info.className = 'st-qr-info';
      var heading = document.createElement('strong');
      heading.textContent = 'Station link QR (no student code name)';
      info.appendChild(heading);
      var customQrNote = customPassageShareNote(cfg);
      var hint = document.createElement('p');
      hint.className = 'hint';
      hint.textContent = 'Scan with a tablet or camera to open this exact trail on the same site. Audio clips and student code names are omitted.' + customQrNote;
      info.appendChild(hint);
      var urlOut = document.createElement('code');
      urlOut.className = 'st-qr-url';
      urlOut.setAttribute('data-st-qr-url', '1');
      urlOut.setAttribute('tabindex', '0');
      urlOut.setAttribute('role', 'region');
      urlOut.setAttribute('aria-label', 'Station link URL');
      urlOut.textContent = url;
      info.appendChild(urlOut);
      var btnRow = document.createElement('div');
      btnRow.className = 'btn-row st-saved-actions';
      var saveSvgBtn = document.createElement('button');
      saveSvgBtn.type = 'button';
      saveSvgBtn.className = 'btn btn-small';
      saveSvgBtn.setAttribute('data-st-save-qr', '1');
      saveSvgBtn.textContent = 'Save QR (.svg)';
      saveSvgBtn.addEventListener('click', function () {
        var slug = String(cfg.title || 'trail').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'trail';
        var name = 'Packets-station-qr-' + slug + '-' + todayIso() + '.svg';
        try {
          var svgText = serializeSvgMarkup(svg);
          if (!svgText) { setStatus('SVG download unavailable in this browser.'); return; }
          var ok = downloadText(name, svgText, 'image/svg+xml;charset=utf-8');
          setStatus(ok ? ('Saved station QR ' + name + ' (no student code name).') : 'Download unavailable in this browser.');
        } catch (_) {
          setStatus('SVG download unavailable in this browser.');
        }
      });
      var savePosterBtn = document.createElement('button');
      savePosterBtn.type = 'button';
      savePosterBtn.className = 'btn btn-small';
      savePosterBtn.setAttribute('data-st-qr-poster', '1');
      savePosterBtn.textContent = 'Print QR poster (.html)';
      savePosterBtn.addEventListener('click', function () { downloadQrPosterForConfig(cfg, setStatus); });
      var saveWeekQrBtn = document.createElement('button');
      saveWeekQrBtn.type = 'button';
      saveWeekQrBtn.className = 'btn btn-small';
      saveWeekQrBtn.setAttribute('data-st-qr-week-strip', '1');
      saveWeekQrBtn.textContent = 'Print 5-day QR strip (.html)';
      saveWeekQrBtn.addEventListener('click', function () { downloadFiveDayQrStripForConfig(cfg, setStatus); });
      var cpBtn = document.createElement('button');
      cpBtn.type = 'button';
      cpBtn.className = 'btn btn-small';
      cpBtn.textContent = 'Copy link';
      cpBtn.addEventListener('click', function () {
        setStatus((copyTextOffline(url) ? 'Copied station link without the student code name.' : ('Station link ready: ' + url)) + customQrNote);
      });
      var closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'btn btn-small';
      closeBtn.textContent = 'Close QR';
      closeBtn.addEventListener('click', function () { closeQrPanel(true); });
      btnRow.appendChild(savePosterBtn);
      btnRow.appendChild(saveWeekQrBtn);
      btnRow.appendChild(saveSvgBtn);
      btnRow.appendChild(cpBtn);
      btnRow.appendChild(closeBtn);
      info.appendChild(btnRow);
      qrPanel.appendChild(svg);
      qrPanel.appendChild(info);
      qrPanel.hidden = false;
      showQrBtn.setAttribute('aria-expanded', 'true');
      if (!isAutoRefresh) setStatus('Station QR ready without the student code name.' + customQrNote);
      return { ok: true, reason: '' };
    }
    if (showQrBtn && qrPanel) {
      showQrBtn.addEventListener('click', function () {
        if (!qrPanel.hidden) { closeQrPanel(false); return; }
        var cfg = readConfigFromForm();
        if (!checkItems(cfg)) return;
        renderQrPanel(cfg, false);
      });
      qrPanel.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape') { ev.preventDefault(); closeQrPanel(true); }
      });
    }

    if (exportBtn) exportBtn.addEventListener('click', function () { exportResult(trail.getLastResult()); });

    // Optional Google Mailbox Lite encrypted turn-in (zero Drive OAuth; strictly opt-in).
    (function setupStoryTrailMailboxLite() {
      var liteApi = window.AlloPacketMailboxLiteTurnIn;
      var bar = document.getElementById('st-lite-bar');
      var barText = document.getElementById('st-lite-bar-text');
      var barTurnIn = document.getElementById('st-lite-turnin-btn');
      var barClear = document.getElementById('st-lite-clear-btn');
      var mbInput = document.getElementById('st-mailbox-input');
      var mbConnect = document.getElementById('st-mailbox-connect');
      var mbSend = document.getElementById('st-mailbox-send');
      var mbDisconnect = document.getElementById('st-mailbox-disconnect');
      var mbStatus = document.getElementById('st-mailbox-status');
      var activeLite = null;
      var sendingLite = false;
      // Keep the same ID on a retry, even when the server received the
      // result but its receipt was lost. Never persist a room key or a name.
      var submissionIds = new Map();
      var playerGeneration = 0;
      resetMailboxStatus = function () {
        playerGeneration++;
        if (mbInput) mbInput.value = '';
        setMbStatus('');
      };
      getActiveMailboxConfig = function () { return activeLite; };

      var MAILBOX_DOMAIN_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;
      var MAILBOX_ENDPOINT_RE = /^https:\/\/script\.google\.com\/(?:a\/macros\/([A-Za-z0-9.-]+)\/|macros\/)s\/[A-Za-z0-9_-]+\/exec$/;

      function getAllowedMailboxDomain() {
        var meta = document && document.querySelector ? document.querySelector('meta[name="alloflow-mailbox-domain"]') : null;
        var val = meta ? String(meta.getAttribute('content') || '').trim().toLowerCase() : '';
        return MAILBOX_DOMAIN_RE.test(val) ? val : '';
      }

      function validateMailboxEndpointDomain(url) {
        var u = String(url || '').trim();
        var m = MAILBOX_ENDPOINT_RE.exec(u);
        if (!m) return { ok: false, error: 'Only https://script.google.com/.../exec Class Mailbox addresses are allowed.' };
        var lock = getAllowedMailboxDomain();
        if (lock && String(m[1] || '').toLowerCase() !== lock) {
          return { ok: false, error: 'This site only allows Class Mailbox addresses under ' + lock + ' (/a/macros/' + lock + '/s/.../exec).' };
        }
        return { ok: true, url: u, domain: m[1] ? String(m[1]).toLowerCase() : '' };
      }

      function setMbStatus(msg) {
        if (mbStatus) mbStatus.textContent = msg || '';
        if (barText && activeLite) {
          barText.textContent = msg || (activeLite.mode === 'full'
            ? ('Connected to Full Class Mailbox (Pack ' + activeLite.packId + ') — finish a trail errand, then press Turn in.')
            : ('Connected to Mailbox Lite room ' + activeLite.code + ' — finish a trail errand, then press Turn in.'));
        }
      }

      function parseLiteInput(raw) {
        if (!liteApi) return null;
        var s = String(raw || '').trim();
        if (!s) return null;
        var hashIdx = s.indexOf('#');
        var frag = hashIdx >= 0 ? s.slice(hashIdx) : (/(?:lite-turnin|mb|practice|mailbox)=/i.test(s) ? ('#' + s) : ('#lite-turnin=' + s));
        var mLite = /#(?:[^&]*&)*lite-turnin=([^&]+)/i.exec(frag);
        if (mLite && typeof liteApi.parseStudentTurnInHash === 'function') {
          var pl = liteApi.parseStudentTurnInHash('#lite-turnin=' + mLite[1]);
          if (pl) return Object.assign({ mode: 'lite' }, pl);
        }
        if (typeof liteApi.parseFullMailboxHash === 'function') {
          var pf = liteApi.parseFullMailboxHash(frag);
          if (pf) return pf;
        }
        if (typeof liteApi.parseStudentTurnInHash === 'function') {
          var fallbackLite = liteApi.parseStudentTurnInHash(frag);
          if (fallbackLite) return Object.assign({ mode: 'lite' }, fallbackLite);
        }
        return null;
      }

      function syncLiteUi() {
        var connected = !!activeLite;
        if (bar) bar.hidden = !connected;
        if (mbSend) mbSend.disabled = !connected || sendingLite;
        if (barTurnIn) barTurnIn.disabled = !connected || sendingLite;
        if (mbDisconnect) { mbDisconnect.hidden = !connected; mbDisconnect.disabled = sendingLite; }
        if (mbConnect) mbConnect.disabled = sendingLite;
        if (barClear) barClear.disabled = sendingLite;
        if (connected && barText && !barText.textContent) {
          barText.textContent = activeLite.mode === 'full'
            ? ('Connected to Full Class Mailbox (Pack ' + activeLite.packId + ') — finish a trail errand, then press Turn in.')
            : ('Connected to Mailbox Lite room ' + activeLite.code + ' — finish a trail errand, then press Turn in.');
        }
      }

      function connectLite(raw) {
        if (sendingLite) return false;
        if (/(?:^|[#&])(?:mb|practice|mailbox)=/i.test(raw) &&
            (!liteApi || typeof liteApi.parseFullMailboxHash !== 'function' || typeof liteApi.sendFullClassMailbox !== 'function')) {
          var msg = 'Full Class Mailbox is unavailable here. Finish your trail and save your results as a file.';
          setMbStatus(msg);
          if (!activeLite && bar && barText) { bar.hidden = false; barText.textContent = msg; if (barTurnIn) barTurnIn.disabled = true; }
          return false;
        }
        var parsed = parseLiteInput(raw);
        if (!parsed) {
          var lock = getAllowedMailboxDomain();
          if (lock && /script\.google\.com\/(?:macros|a\/macros)\//i.test(String(raw || ''))) {
            setMbStatus('This site only allows Class Mailbox addresses under ' + lock + ' (/a/macros/' + lock + '/s/.../exec).');
          } else if (lock && /(?:^|[#&])(?:lite-turnin|mb|practice|mailbox)=/i.test(String(raw || ''))) {
            setMbStatus('That Class Mailbox link is invalid or does not match the school domain ' + lock + '.');
          } else {
            setMbStatus('That does not look like a valid Class Mailbox or Mailbox Lite link (#lite-turnin=…, #mb=…, or #mailbox=full).');
          }
          return false;
        }
        var domCheck = validateMailboxEndpointDomain(parsed.endpoint);
        if (!domCheck.ok) {
          setMbStatus(domCheck.error);
          return false;
        }
        if (!activeLite || ['mode', 'endpoint', 'packId', 'secret', 'code', 'roomKey'].some(function (k) {
          return activeLite[k] !== parsed[k];
        })) submissionIds.clear();
        activeLite = parsed;
        if (mbInput) mbInput.value = '';
        setMbStatus(parsed.mode === 'full'
          ? ('Connected to Full Class Mailbox (Pack ' + parsed.packId + ') for this tab.')
          : ('Connected to Mailbox Lite room ' + parsed.code + ' for this tab (key stays in memory only).'));
        syncLiteUi();
        return true;
      }

      function clearLite() {
        if (sendingLite) return;
        submissionIds.clear();
        activeLite = null;
        if (barText) barText.textContent = '';
        setMbStatus('Disconnected from Class Mailbox for this tab.');
        syncLiteUi();
      }

      function sendLiteNow() {
        if (!activeLite || sendingLite) return;
        var res = trail.getLastResult();
        if (!res) {
          setMbStatus('Finish one trail errand first, then press Turn in trail results.');
          return;
        }
        var learnerNow = res.learner || 'Explorer';
        var fname = 'Packets-story-trail-' + todayIso() + '.json';
        sendingLite = true;
        syncLiteUi();
        var target = activeLite, generation = playerGeneration, full = target.mode === 'full';
        var resultKey = JSON.stringify([learnerNow, res.sessionId || res.finishedAt]);
        setMbStatus(full ? ('Sending results to Full Class Mailbox (Pack ' + target.packId + ')…')
          : ('Encrypting and sending results to room ' + target.code + '…'));
        Promise.resolve().then(function () {
          var domCheck = validateMailboxEndpointDomain(target.endpoint);
          if (!domCheck.ok) {
            throw new Error(domCheck.error);
          }
          if (!liteApi || typeof liteApi[full ? 'sendFullClassMailbox' : 'sendStudentResult'] !== 'function') {
            throw new Error('Mailbox helper unavailable');
          }
          var id = submissionIds.get(resultKey);
          if (!id) {
            if (full && window.crypto && typeof window.crypto.randomUUID === 'function') id = 'SUB-' + window.crypto.randomUUID();
            if (!full && typeof liteApi.generateSubmissionId === 'function') id = liteApi.generateSubmissionId();
            if (id) submissionIds.set(resultKey, id);
          }
          return full ? liteApi.sendFullClassMailbox({
            endpoint: target.endpoint, packId: target.packId, secret: target.secret, expiresAt: target.expiresAt,
            sid: id, studentName: learnerNow, resultObj: res
          }) : liteApi.sendStudentResult({
            endpoint: target.endpoint, code: target.code, roomKey: target.roomKey,
            submissionId: id, codeName: learnerNow,
            file: { name: fname, type: 'application/json', text: JSON.stringify(res, null, 2) }
          });
        }).then(function (receipt) {
          if (!receipt || receipt.ok !== true) throw new Error('No receipt');
          if (generation !== playerGeneration) return;
          setMbStatus(full
            ? ('Turned in to Full Class Mailbox (Pack ' + target.packId + ') as ' + learnerNow + '!')
            : ('Turned in to Mailbox Lite room ' + target.code + ' as ' + learnerNow + '!'));
        }).catch(function (err) {
          if (generation !== playerGeneration) return;
          var rawReason = err && typeof err.message === 'string' ? err.message.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, 180) : '';
          var reason = rawReason && !/^(?:No receipt|Mailbox helper unavailable)$/i.test(rawReason) ? rawReason : '';
          var backup = downloadText(fname, JSON.stringify(res, null, 2), 'application/json');
          var prefix = reason ? ('Could not confirm turn-in: ' + reason + (/[.!?]$/.test(reason) ? ' ' : '. ')) : 'Could not confirm turn-in. ';
          setMbStatus(prefix + (backup ? 'Check your downloads for a JSON backup.' :
            'Save your results as a file.') + ' You can retry here.');
        }).then(function () {
          sendingLite = false;
          syncLiteUi();
        });
      }

      if (mbConnect) mbConnect.addEventListener('click', function () { connectLite(mbInput ? mbInput.value : ''); });
      if (mbSend) mbSend.addEventListener('click', sendLiteNow);
      if (barTurnIn) barTurnIn.addEventListener('click', sendLiteNow);
      if (mbDisconnect) mbDisconnect.addEventListener('click', clearLite);
      if (barClear) barClear.addEventListener('click', clearLite);

      if (hashCfg && hashCfg['lite-turnin']) {
        connectLite('#lite-turnin=' + hashCfg['lite-turnin']);
      } else if (hashCfg && (hashCfg.mb || hashCfg.practice)) {
        connectLite(hashCfg.mb ? '#mb=' + hashCfg.mb : '#practice=' + hashCfg.practice);
      } else if (hashCfg && hashCfg.mailbox) {
        var rebuilt = '#mailbox=' + encodeURIComponent(hashCfg.mailbox);
        ['url', 'endpoint', 'u', 'packId', 'id', 'secret', 'k', 'code', 'c', 'key', 'roomKey', 'exp', 'expiresAt'].forEach(function (k) {
          var value = hashCfg[k.toLowerCase()];
          if (value) rebuilt += '&' + k + '=' + encodeURIComponent(value);
        });
        connectLite(rebuilt);
      } else {
        syncLiteUi();
      }
    })();

    var offlinePacketBtn = document.getElementById('st-packet-offline');
    if (offlinePacketBtn) offlinePacketBtn.addEventListener('click', function () {
      var plan = api.readingPacketPlan(listeningEl.value);
      if (!plan || offlinePacketBtn.disabled) return;
      var note = document.getElementById('st-packet-note');
      var wording = document.getElementById('st-packet-simple');
      var cfg = { packetOnly: true, listening: plan.key, homeLang: packetBuilder.language(), simpleWording: wording.checked,
        defaultUdl: trail && trail.getUdlPrefs ? trail.getUdlPrefs() : null };
      var incomplete = false, shorterByWord = 0, helperByWord = false;
      cfg.onPacketAudioCheck = function (missing, shorterCount, fallback) {
        helperByWord = !!fallback;
        incomplete = missing.length > 0;
        shorterByWord = shorterCount || 0;
        // A failed fetch is cached during practice. A new download should
        // recheck just the clips that this packet needs.
        var missed = window.__stShardMissedWords;
        if (missed) missing.forEach(function (word) { delete missed[word]; });
      };
      var need = api.lessonRecordings(cfg);
      var file = 'Story-' + plan.key + (cfg.simpleWording ? '-shorter' : '') + (cfg.homeLang ? '-' + cfg.homeLang : '') + '-offline.html';
      function finish(bank, grouped) {
        offlinePacketBtn.disabled = false;
        if (listeningEl.value !== plan.key) {
          note.textContent = 'The reading list changed. Download again to use the new order.';
          return;
        }
        if (cfg.homeLang !== packetBuilder.language() || cfg.simpleWording !== wording.checked) {
          note.textContent = 'The wording or family directions changed. Download again to use the current choices.';
          return;
        }
        if (!bank || !api.voiceClipsReady(window, grouped ? [] : need.words, need.sections) || !api.packetRecordingsReady(bank, plan.key)) {
          note.textContent = 'Some recordings could not load. Retry when the files are available or use Student pages.';
          return;
        }
        try {
          var html = api.buildStandaloneStoryTrailHtml(cfg);
          if (grouped && incomplete) { loadWords(); return; }
          var ok = html && downloadText(file, html, 'text/html;charset=utf-8');
          if (!ok) {
            note.textContent = 'Could not save the packet. Check the browser’s download settings or use Student pages.';
            return;
          }
          var size = (html.length / 1000000).toFixed(1);
          note.textContent = 'Saved ' + plan.title + ' (about ' + size + ' MB). ' + (incomplete
            ? 'The original readings have narration. A partner may need to read some prompts, meanings or simpler lines aloud. Download again to retry the missing audio.'
            : 'Open the HTML file in a browser to read, listen and save a reading log.');
          if (cfg.simpleWording) note.textContent += ' This copy opens with simpler wording.';
          if (cfg.homeLang) note.textContent += ' Family directions · ' + api.HOME_ENCOURAGEMENT[cfg.homeLang].label + '.';
          if (!incomplete && (shorterByWord || helperByWord)) {
            if (shorterByWord) note.textContent += ' Simpler wording will play ' + shorterByWord +
              (shorterByWord === 1 ? ' line' : ' lines') + ' word by word.';
            if (helperByWord) note.textContent += ' Some prompts or definitions use separate word recordings.';
            note.textContent += ' Download again to retry the full recordings.';
          }
        } catch (_) {
          note.textContent = 'The packet could not be prepared. Try a smaller selection or use Student pages.';
        }
      }
      // Older banks and incomplete downloads can still use individual clips.
      function loadWords() {
        offlinePacketBtn.disabled = true;
        var required = need.sections.filter(function (s) { return !/^(packet|plain)_/.test(s); });
        api.ensureKokoroVoices(document, window, need.words, required).then(finish, function () { finish(null); });
      }
      var current = window.AlloPacketStoryTrailVoices;
      if (!window.__stLoadWordClips && !(current && current.packetRevision) &&
          api.voiceClipsReady(window, need.words, need.sections)) { finish(current); return; }
      offlinePacketBtn.disabled = true;
      note.textContent = 'Gathering the reading recordings…';
      // First fetch the assigned books. Avoid hundreds of word-shard requests
      // unless a recording really is missing from those books.
      api.ensureKokoroVoices(document, window, [], need.sections).then(function (bank) {
        if (listeningEl.value !== plan.key || !bank) { finish(null); return; }
        if (api.packetWordsReady(bank, plan.key)) finish(bank, true);
        else loadWords();
      }, function () { finish(null); });
    });

    var focusedHtmlBtn = document.getElementById('st-export-focus-trail');
    [studentHtmlBtn, focusedHtmlBtn].forEach(function (download) {
      if (!download) return;
      download.addEventListener('click', function () {
        if (typeof api.buildStandaloneStoryTrailHtml !== 'function') return;
        var cfg = readConfigFromForm();
        if (!checkItems(cfg)) return;
        var focused = download === focusedHtmlBtn;
        if (focused) {
          cfg = Object.assign({}, cfg, { focusTrail: true, listening: '', soundBook: '', customPassage: null, customPassages: [] });
        }
        var packet = api.readingPacketPlan(cfg.listening);
        var slug = packet ? packet.key : String(cfg.title || 'trail').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'trail';
        var name = 'Packets-story-trail-' + (focused ? 'one-' : '') + slug + '-' + todayIso() + '.html';
        cfg.previousRoute = trail.getCottageState().lastRoute;
        if (typeof trail.getUdlPrefs === 'function') cfg.defaultUdl = trail.getUdlPrefs();
        var exportNow = function () {
          var html = api.buildStandaloneStoryTrailHtml(cfg);
          var hasVoices = html.indexOf('window.AlloPacketStoryTrailVoices=') >= 0;
          var udlLabels = formatActiveUdlLabels(cfg.defaultUdl);
          var ok = downloadText(name, html, 'text/html;charset=utf-8');
          setStatus(ok
            ? ((focused ? 'Saved just this trail in ' : 'Saved standalone offline student file ') + name + (hasVoices ? ' with recorded speech for offline use.' : '.') + (udlLabels.length ? ' Starts with ' + udlLabels.join(', ') + '.' : ''))
            : 'Download unavailable in this browser.');
        };
        var need = api.lessonRecordings(cfg);
        if (!api.voiceClipsReady(window, need.words, need.sections)) {
          download.disabled = true;
          setStatus('Gathering the recordings for this lesson…');
          function finish(bank) {
            download.disabled = false;
            if (bank && api.voiceClipsReady(window, need.words, need.sections)) exportNow();
            else setStatus('A local recording file could not load. Retry the download when all the Story Trail files are available.');
          }
          api.ensureKokoroVoices(document, window, need.words, need.sections).then(finish, function () { finish(null); });
          return;
        }
        exportNow();
      });
    });

    function buildDifferentiationTrioConfigs(baseCfg, baseUdl) {
      var udl = Object.assign({}, baseUdl || {});
      var titleBase = String(baseCfg.title || 'Trail Errand').trim() || 'Trail Errand';
      var supportedCfg = Object.assign({}, baseCfg, {
        title: titleBase + ' (Supported)',
        classicMechanics: true,
        defaultUdl: Object.assign({}, udl, { readAloud: true, slowAudio: true, audioRate: 0.8 })
      });
      var coreCfg = Object.assign({}, baseCfg, {
        title: titleBase + ' (Core)',
        defaultUdl: Object.assign({}, udl)
      });
      var stretchWords = baseCfg.words;
      if (baseCfg.subject === 'phonics' && typeof api.lessonItems === 'function') {
        var existing = api.lessonItems('phonics', baseCfg.words);
        var seen = Object.create(null);
        existing.forEach(function (w) { seen[String(w || '').toLowerCase()] = true; });
        var extras = [];
        var addExtra = function (raw) {
          var clean = String(raw || '').toLowerCase().replace(/[^a-z]/g, '');
          if (!clean || clean.length < 2 || seen[clean] || existing.length + extras.length >= 24 || extras.length >= 3) return;
          seen[clean] = true;
          extras.push(clean);
        };
        if (typeof api.createStoryRun === 'function' && typeof api.transferFor === 'function') {
          try {
            var stretchRun = api.createStoryRun(baseCfg);
            var tr = api.transferFor(stretchRun);
            var trText = tr ? [tr.prompt, tr.guided, tr.explanation].join(' ') : '';
            var rx = /[“"]([a-z]{2,14})[”"]/gi;
            var m;
            while ((m = rx.exec(trText)) !== null && extras.length < 3) addExtra(m[1]);
          } catch (_) {}
        }
        if (extras.length < 2 && typeof api.wordFamily === 'function') {
          for (var wi = 0; wi < existing.length && extras.length < 3; wi++) {
            var fam = api.wordFamily(existing[wi]);
            if (Array.isArray(fam)) {
              for (var fi = 0; fi < fam.length && extras.length < 3; fi++) addExtra(fam[fi]);
            }
          }
        }
        if (extras.length) {
          stretchWords = existing.concat(extras).join(', ');
        }
      }
      var stretchCfg = Object.assign({}, baseCfg, {
        title: titleBase + ' (Stretch)',
        words: stretchWords,
        route: '',
        stop1: 'bridge',
        stop3: 'lighthouse',
        classicMechanics: false,
        defaultUdl: Object.assign({}, udl)
      });
      return [
        { tier: 'supported', label: 'Supported', cfg: supportedCfg },
        { tier: 'core', label: 'Core', cfg: coreCfg },
        { tier: 'stretch', label: 'Stretch', cfg: stretchCfg }
      ];
    }

    if (trioExportBtn) {
      trioExportBtn.addEventListener('click', function () {
        if (typeof api.buildStandaloneStoryTrailHtml !== 'function') return;
        var baseCfg = readConfigFromForm();
        if (!checkItems(baseCfg)) return;
        var slug = String(baseCfg.title || 'trail').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32) || 'trail';
        baseCfg.previousRoute = trail.getCottageState().lastRoute;
        var baseUdl = typeof trail.getUdlPrefs === 'function' ? trail.getUdlPrefs() : {};
        var trio = buildDifferentiationTrioConfigs(baseCfg, baseUdl);
        var exportTrioNow = function () {
          var saved = [];
          trio.forEach(function (entry) {
            var fname = 'Packets-story-trail-' + slug + '-' + entry.tier + '-' + todayIso() + '.html';
            var html = api.buildStandaloneStoryTrailHtml(entry.cfg);
            if (downloadText(fname, html, 'text/html;charset=utf-8')) saved.push(fname);
          });
          setStatus(saved.length === trio.length
            ? ('Saved 3-Tier Differentiation Trio: ' + saved.join(', ') + ' (Supported 0.8× + read-aloud, Core current settings, Stretch bridge → lighthouse).')
            : (saved.length ? ('Saved ' + saved.length + ' of 3 trio files (' + saved.join(', ') + ').') : 'Download unavailable in this browser.'));
        };
        var wordSet = Object.create(null);
        var secSet = Object.create(null);
        trio.forEach(function (entry) {
          var need = api.lessonRecordings(entry.cfg);
          (need.words || []).forEach(function (w) { wordSet[w] = true; });
          (need.sections || []).forEach(function (s) { secSet[s] = true; });
        });
        var needWords = Object.keys(wordSet);
        var needSections = Object.keys(secSet);
        if (!api.voiceClipsReady(window, needWords, needSections)) {
          trioExportBtn.disabled = true;
          setStatus('Gathering the recordings for all 3 differentiated trails…');
          function finishTrio(bank) {
            trioExportBtn.disabled = false;
            if (bank && api.voiceClipsReady(window, needWords, needSections)) exportTrioNow();
            else setStatus('A local recording file could not load. Retry the 3-tier download when all Story Trail files are available.');
          }
          api.ensureKokoroVoices(document, window, needWords, needSections).then(finishTrio, function () { finishTrio(null); });
          return;
        }
        exportTrioNow();
      });
    }

    function escSlipHtml(v) {
      return String(v == null ? '' : v)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }
    function buildPrintableStationSlipHtml(cfg, runObj) {
      var c = cfg && typeof cfg === 'object' ? cfg : readConfigFromForm();
      var r = runObj || (trail && typeof trail.getCurrentRun === 'function' ? trail.getCurrentRun() : null);
      var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'";
      var titleText = String(c.title || (r && r.title) || 'Story Trail Station').trim() || 'Story Trail Station';
      var subjLabel = c.skill === 'clock-half-hours' ? 'Clocks & Half-Hours'
        : c.skill === 'equivalent-fractions' ? 'Equivalent Fractions'
          : c.subject === 'math' ? 'Math Facts'
            : c.subject === 'vocab' ? 'Vocabulary' : 'Phonics & Reading';
      var items = typeof api.lessonItems === 'function' ? api.lessonItems(c.subject || 'phonics', c.words || '') : [];
      var compMap = { pip: 'Pip the Robin', fern: 'Fern the Fox', moss: 'Moss the Turtle', ember: 'Ember the Owl' };
      var cottageSt = trail && typeof trail.getCottageState === 'function' ? trail.getCottageState() : null;
      var compId = String((c.companion || (cottageSt && cottageSt.companion) || 'pip')).toLowerCase();
      var compLabel = compMap[compId] || 'Pip the Robin';
      var stopNames = [];
      if (r && Array.isArray(r.scenes) && r.scenes.length) {
        stopNames = r.scenes.slice(0, 3).map(function (sc) { return sc && sc.title ? sc.title : ''; }).filter(Boolean);
      }
      if (!stopNames.length) {
        var s1 = SHORT_STOP_LABELS[c.stop1] || 'Stop 1';
        var s2 = SHORT_STOP_LABELS[c.stop2] || 'Stop 2';
        var s3 = SHORT_STOP_LABELS[c.stop3] || 'Stop 3';
        stopNames = [s1, s2, s3];
      }
      var activeUdl = formatActiveUdlLabels(c.defaultUdl || (trail && typeof trail.getUdlPrefs === 'function' ? trail.getUdlPrefs() : null));
      if (c.classicMechanics) activeUdl.push('Classic multiple-choice');
      var pillsHtml = (activeUdl.length ? activeUdl : ['Standard comfort settings']).map(function (lbl) {
        return '<span class="pill">' + escSlipHtml(lbl) + '</span>';
      }).join(' ');
      var stopsHtml = stopNames.map(function (name, idx) {
        return '<li><strong>Stop ' + (idx + 1) + ':</strong> ' + escSlipHtml(name) + '</li>';
      }).join('');
      return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
        + '<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n'
        + '<meta name="referrer" content="no-referrer">\n'
        + '<title>' + escSlipHtml(titleText) + ' — Station Launch Slip</title>\n'
        + '<style>'
        + 'body{margin:0;padding:18px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1b2822;background:#f7f4ec;line-height:1.45;}'
        + '.slip{max-width:660px;margin:0 auto;background:#fffdf9;border:2px solid #1f5c43;border-radius:14px;padding:18px 22px;}'
        + '.kicker{margin:0;font-size:.78rem;letter-spacing:.07em;text-transform:uppercase;color:#1f5c43;font-weight:700;}'
        + 'h1{margin:4px 0 6px;font-size:1.35rem;color:#164533;}'
        + 'h2{margin:12px 0 6px;font-size:.98rem;color:#1f5c43;}'
        + '.meta{margin:0 0 10px;color:#4f5c52;font-size:.9rem;}'
        + '.pills{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px;}'
        + '.pill{background:#eef5f0;border:1px solid #c4dccb;color:#164533;border-radius:999px;padding:3px 10px;font-size:.82rem;font-weight:600;}'
        + '.box{background:#f7f4ec;border:1px solid #d9d1c0;border-radius:8px;padding:10px 14px;margin:10px 0;}'
        + 'ol,ul{margin:4px 0 0;padding-left:20px;font-size:.92rem;}'
        + 'li{margin:4px 0;}'
        + '.foot{margin:12px 0 0;padding-top:8px;border-top:1px dashed #c7bda7;font-size:.82rem;color:#4f5c52;}'
        + '@media print{body{background:#fff;padding:0;}.slip{border-color:#164533;}}'
        + '</style>\n</head>\n<body>\n<main class="slip" data-st-station-slip="1">\n'
        + '<p class="kicker">Wordwright&rsquo;s Cottage &amp; Story Trail &middot; Station Desk Slip</p>\n'
        + '<h1>' + escSlipHtml(titleText) + '</h1>\n'
        + '<p class="meta"><strong>Focus:</strong> ' + escSlipHtml(subjLabel) + ' (' + items.length + (items.length === 1 ? ' item' : ' items') + ') &middot; <strong>Companion:</strong> ' + escSlipHtml(compLabel) + ' &middot; <strong>Mix code:</strong> ' + escSlipHtml(String(c.seed || 'wordwright-1')) + '</p>\n'
        + '<h2>Active Comfort &amp; Support Settings</h2>\n'
        + '<div class="pills">' + pillsHtml + '</div>\n'
        + '<div class="box"><h2>3-Stop Trail Preview</h2><ul>' + stopsHtml + '</ul></div>\n'
        + '<div class="box"><h2>3 Kid-Friendly Launch Steps</h2><ol>'
        + '<li>Open Story Trail on your tablet or Chromebook and tap <strong>Start walk</strong>.</li>'
        + '<li>Tap the speaker button anytime to hear a word, sound tip, or direction read aloud.</li>'
        + '<li>Complete all 3 stops, then pick a cozy keepsake to place in your cottage!</li>'
        + '</ol></div>\n'
        + '<p class="foot">Offline classroom desk slip &middot; Zero student names or logins required.</p>\n'
        + '</main>\n</body>\n</html>';
    }
    window.__stBuildPrintableStationSlipHtml = buildPrintableStationSlipHtml;

    var stationSlipBtn = document.getElementById('st-print-station-slip');
    if (!stationSlipBtn) {
      var teacherActionsRow = document.querySelector('.st-teacher-actions');
      if (teacherActionsRow) {
        stationSlipBtn = document.createElement('button');
        stationSlipBtn.type = 'button';
        stationSlipBtn.id = 'st-print-station-slip';
        stationSlipBtn.className = 'btn';
        stationSlipBtn.setAttribute('data-st-print-station-slip', '1');
        stationSlipBtn.textContent = 'Print Station Slip (.html)';
        teacherActionsRow.appendChild(stationSlipBtn);
      }
    }
    if (stationSlipBtn) {
      stationSlipBtn.addEventListener('click', function () {
        var cfg = readConfigFromForm();
        if (!checkItems(cfg)) return;
        if (typeof trail.getUdlPrefs === 'function') cfg.defaultUdl = trail.getUdlPrefs();
        var slug = String(cfg.title || 'trail').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32) || 'trail';
        var fname = 'Packets-story-trail-station-slip-' + slug + '-' + todayIso() + '.html';
        var html = buildPrintableStationSlipHtml(cfg, typeof trail.getCurrentRun === 'function' ? trail.getCurrentRun() : null);
        var ok = downloadText(fname, html, 'text/html;charset=utf-8');
        setStatus(ok ? ('Saved printable station desk slip ' + fname + ' (zero student names).') : 'Download unavailable in this browser.');
      });
    }

    function buildPrintableWeeklyPlanHtml(cfg, runObj) {
      var c = cfg && typeof cfg === 'object' ? cfg : readConfigFromForm();
      var r = runObj || (trail && typeof trail.getCurrentRun === 'function' ? trail.getCurrentRun() : null);
      var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'";
      var titleText = String(c.title || (r && r.title) || 'Story Trail Weekly Plan').trim() || 'Story Trail Weekly Plan';
      var subjLabel = c.skill === 'clock-half-hours' ? 'Clocks & Half-Hours'
        : c.skill === 'equivalent-fractions' ? 'Equivalent Fractions'
          : c.subject === 'math' ? 'Math Facts'
            : c.subject === 'vocab' ? 'Vocabulary' : 'Phonics & Reading';
      var items = typeof api.lessonItems === 'function' ? api.lessonItems(c.subject || 'phonics', c.words || '') : [];
      var compMap = { pip: 'Pip the Robin', fern: 'Fern the Fox', moss: 'Moss the Turtle', ember: 'Ember the Owl' };
      var cottageSt = trail && typeof trail.getCottageState === 'function' ? trail.getCottageState() : null;
      var compId = String((c.companion || (cottageSt && cottageSt.companion) || 'pip')).toLowerCase();
      var compLabel = compMap[compId] || 'Pip the Robin';
      var activeUdl = formatActiveUdlLabels(c.defaultUdl || (trail && typeof trail.getUdlPrefs === 'function' ? trail.getUdlPrefs() : null));
      if (c.classicMechanics) activeUdl.push('Classic multiple-choice');
      var udlText = activeUdl.length ? activeUdl.join(' · ') : 'Standard comfort settings';
      var itemPreview = items.length ? (items.slice(0, 12).join(', ') + (items.length > 12 ? ', …' : '')) : 'Selected preset items';
      var s1Title = (r && r.scenes && r.scenes[0] && r.scenes[0].title) ? r.scenes[0].title : 'Stepping-Stone Brook';
      var s2Title = (r && r.scenes && r.scenes[1] && r.scenes[1].title) ? r.scenes[1].title : 'Orchard & Practice';
      var s3Title = (r && r.scenes && r.scenes[2] && r.scenes[2].title) ? r.scenes[2].title : 'Lantern & Transfer';

      var days = [
        { day: 'Monday', focus: 'Model & ' + s1Title, plan: 'Introduce ' + subjLabel + ' focus together. Model speaker audio, visual scaffolds, and 2 warm-up items before students begin Stop 1.' },
        { day: 'Tuesday', focus: 'Guided Practice · ' + s2Title, plan: 'Students practice sorting, building, or solving with partner talk. Check Show Me How / strategy tips on tricky items.' },
        { day: 'Wednesday', focus: 'Independent Check · ' + s3Title, plan: 'Complete Stop 3 transfer check independently. Note missed/supported items for small-group reteach.' },
        { day: 'Thursday', focus: 'Listening Room & Storybook', plan: 'Echo-read a connected Listening Room passage or Village Storybook. Tap Word Help Deep Panel & Glossary chips to reinforce meaning.' },
        { day: 'Friday', focus: 'Review Garden & Keepsake Zine', plan: 'Visit Review Garden to bloom planted tricky items, craft a 3-panel Picture-Tile Retell Zine, and celebrate a cottage keepsake!' },
      ];
      var rowsHtml = days.map(function (d) {
        return '<tr data-st-week-day="' + escSlipHtml(d.day.toLowerCase()) + '"><th>' + escSlipHtml(d.day) + '</th><td><strong>' + escSlipHtml(d.focus) + '</strong><br>' + escSlipHtml(d.plan) + '</td></tr>';
      }).join('');

      return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
        + '<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n'
        + '<meta name="referrer" content="no-referrer">\n'
        + '<title>' + escSlipHtml(titleText) + ' — 5-Day Story Trail Plan</title>\n'
        + '<style>'
        + 'body{margin:0;padding:18px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1b2822;background:#f7f4ec;line-height:1.45;}'
        + '.plan{max-width:780px;margin:0 auto;background:#fffdf9;border:2px solid #1f5c43;border-radius:14px;padding:18px 22px;}'
        + '.kicker{margin:0;font-size:.78rem;letter-spacing:.07em;text-transform:uppercase;color:#1f5c43;font-weight:700;}'
        + 'h1{margin:4px 0 6px;font-size:1.35rem;color:#164533;}'
        + '.meta{margin:4px 0 8px;color:#4f5c52;font-size:.88rem;}'
        + 'table{width:100%;border-collapse:collapse;margin:10px 0;font-size:.9rem;}'
        + 'th,td{text-align:left;vertical-align:top;padding:8px 10px;border-bottom:1px solid #e3dccb;}'
        + 'th{width:110px;background:#f4f0e6;color:#164533;font-weight:700;}'
        + '.foot{margin:10px 0 0;padding-top:8px;border-top:1px dashed #c7bda7;font-size:.82rem;color:#4f5c52;}'
        + '@media print{body{background:#fff;padding:0;}.plan{border-color:#164533;}}'
        + '</style>\n</head>\n<body>\n<main class="plan" data-st-weekly-plan="1">\n'
        + '<p class="kicker">Wordwright&rsquo;s Cottage &amp; Story Trail &middot; 5-Day Instructional Plan</p>\n'
        + '<h1>' + escSlipHtml(titleText) + '</h1>\n'
        + '<p class="meta"><strong>Focus:</strong> ' + escSlipHtml(subjLabel) + ' (' + items.length + (items.length === 1 ? ' item' : ' items') + ') &middot; <strong>Companion:</strong> ' + escSlipHtml(compLabel) + ' &middot; <strong>UDL Supports:</strong> ' + escSlipHtml(udlText) + '</p>\n'
        + '<p class="meta"><strong>Target items:</strong> ' + escSlipHtml(itemPreview) + '</p>\n'
        + '<table aria-label="Five days of Story Trail practice"><tbody>' + rowsHtml + '</tbody></table>\n'
        + '<p class="foot">Offline 5-day classroom plan &middot; Zero student names or identifiers.</p>\n'
        + '</main>\n</body>\n</html>';
    }
    window.__stBuildPrintableWeeklyPlanHtml = buildPrintableWeeklyPlanHtml;

    var weeklyPlanBtn = document.getElementById('st-print-weekly-plan');
    if (!weeklyPlanBtn) {
      var teacherActionsRowPlan = document.querySelector('.st-teacher-actions');
      if (teacherActionsRowPlan) {
        weeklyPlanBtn = document.createElement('button');
        weeklyPlanBtn.type = 'button';
        weeklyPlanBtn.id = 'st-print-weekly-plan';
        weeklyPlanBtn.className = 'btn';
        weeklyPlanBtn.setAttribute('data-st-print-weekly-plan', '1');
        weeklyPlanBtn.textContent = 'Print 5-Day Plan (.html)';
        teacherActionsRowPlan.appendChild(weeklyPlanBtn);
      }
    }
    if (weeklyPlanBtn) {
      weeklyPlanBtn.addEventListener('click', function () {
        var cfg = readConfigFromForm();
        if (!checkItems(cfg)) return;
        if (typeof trail.getUdlPrefs === 'function') cfg.defaultUdl = trail.getUdlPrefs();
        var slug = String(cfg.title || 'trail').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32) || 'trail';
        var fname = 'Packets-story-trail-5-day-plan-' + slug + '-' + todayIso() + '.html';
        var html = buildPrintableWeeklyPlanHtml(cfg, typeof trail.getCurrentRun === 'function' ? trail.getCurrentRun() : null);
        var ok = downloadText(fname, html, 'text/html;charset=utf-8');
        setStatus(ok ? ('Saved printable 5-day weekly plan ' + fname + ' (zero student names).') : 'Download unavailable in this browser.');
      });
    }

    function buildPrintableFlashcardsHtml(cfg, runObj) {
      var c = cfg && typeof cfg === 'object' ? cfg : readConfigFromForm();
      var r = runObj || (trail && typeof trail.getCurrentRun === 'function' ? trail.getCurrentRun() : null);
      var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'";
      var titleText = String(c.title || (r && r.title) || 'Story Trail Flashcards').trim() || 'Story Trail Flashcards';
      var subj = (c.subject === 'math' || c.subject === 'vocab') ? c.subject : 'phonics';
      var subjLabel = c.skill === 'clock-half-hours' ? 'Clocks & Half-Hours'
        : c.skill === 'equivalent-fractions' ? 'Equivalent Fractions'
          : subj === 'math' ? 'Math Facts'
            : subj === 'vocab' ? 'Vocabulary' : 'Phonics & Reading';
      var items = typeof api.lessonItems === 'function' ? api.lessonItems(subj, c.words || '') : [];
      var vocabDefs = Object.create(null);
      if (subj === 'vocab' && c.words) {
        String(c.words).split(/\r?\n/).forEach(function (line) {
          var parts = line.split('|').map(function (p) { return p.trim(); });
          if (parts[0] && parts[1]) vocabDefs[parts[0].toLowerCase()] = parts[1];
        });
      }
      function backHintFor(item) {
        var clean = String(item || '').trim();
        if (subj === 'math') {
          if (c.skill === 'equivalent-fractions') return 'Shade equal strip parts to find an equivalent fraction.';
          if (c.skill === 'clock-half-hours') return 'Count by 5s around the clock face to read the hour and minutes.';
          if (typeof api.buildMathStrategyTip === 'function') {
            var tip = api.buildMathStrategyTip(clean, 'solved');
            if (tip) return tip;
          }
          return 'Use a ten-frame, array, or open number line to explain your strategy.';
        }
        if (subj === 'vocab') {
          var def = vocabDefs[clean.toLowerCase()];
          if (def) return 'Meaning: ' + def;
          if (typeof api.getMorphParts === 'function') {
            var mp = api.getMorphParts(clean);
            if (Array.isArray(mp) && mp.length > 1) return 'Word parts: ' + mp.join(' + ');
          }
          return 'Use this word in a sentence and point to a meaning clue.';
        }
        var hints = [];
        if (typeof api.getWordSyllables === 'function') {
          var syl = api.getWordSyllables(clean);
          if (Array.isArray(syl) && syl.length >= 2) hints.push('Syllables: ' + syl.join(' · '));
        }
        if (typeof api.detectPhonicsPattern === 'function') {
          var pat = api.detectPhonicsPattern(clean);
          if (pat) hints.push('Pattern: ' + pat);
        }
        return hints.length ? hints.join(' · ') : 'Tap each sound slowly, then blend the whole word.';
      }

      var cardsHtml = items.length
        ? items.map(function (item, idx) {
          return '<article class="fc-card" data-st-flashcard="' + (idx + 1) + '">'
            + '<div class="fc-front">'
            + '<span class="fc-tag">#' + (idx + 1) + ' &middot; ' + escSlipHtml(subjLabel) + '</span>'
            + '<p class="fc-term">' + escSlipHtml(item) + '</p>'
            + '</div>'
            + '<div class="fc-fold" aria-hidden="true">fold here</div>'
            + '<div class="fc-back">'
            + '<span class="fc-tag">Clue / Check</span>'
            + '<p class="fc-clue">' + escSlipHtml(backHintFor(item)) + '</p>'
            + '</div>'
            + '</article>';
        }).join('\n')
        : '<article class="fc-card"><p class="fc-clue">Enter words or math facts in Teacher Setup to print cut-and-fold flashcards.</p></article>';

      return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
        + '<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n'
        + '<meta name="referrer" content="no-referrer">\n'
        + '<title>' + escSlipHtml(titleText) + ' — Cut-and-Fold Flashcards</title>\n'
        + '<style>'
        + 'body{margin:0;padding:16px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1b2822;background:#f7f4ec;line-height:1.4;}'
        + '.sheet{max-width:820px;margin:0 auto;}'
        + 'h1{margin:0 0 4px;font-size:1.25rem;color:#164533;}'
        + '.meta{margin:0 0 12px;color:#4f5c52;font-size:.86rem;}'
        + '.fc-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;}'
        + '.fc-card{background:#fffdf9;border:2px dashed #5d6f64;border-radius:10px;padding:10px 12px;break-inside:avoid;page-break-inside:avoid;}'
        + '.fc-tag{display:inline-block;font-size:.72rem;text-transform:uppercase;letter-spacing:.05em;color:#4f5c52;font-weight:700;}'
        + '.fc-term{margin:6px 0 8px;font-size:1.35rem;font-weight:700;color:#164533;}'
        + '.fc-fold{text-align:center;font-size:.7rem;color:#6c7b72;border-top:1px dotted #9aa89f;padding-top:3px;margin:6px 0;}'
        + '.fc-clue{margin:4px 0 0;font-size:.86rem;color:#27382f;}'
        + '.foot{margin:12px 0 0;font-size:.8rem;color:#4f5c52;}'
        + '@media print{body{background:#fff;padding:0;}.fc-card{border-color:#555;}}'
        + '</style>\n</head>\n<body>\n<main class="sheet" data-st-flashcards-sheet="1">\n'
        + '<h1>' + escSlipHtml(titleText) + ' — Cut-and-Fold Classroom Flashcards</h1>\n'
        + '<p class="meta">Cut along dashed borders and fold along the dotted center line &middot; ' + items.length + (items.length === 1 ? ' card' : ' cards') + ' &middot; Zero student names.</p>\n'
        + '<div class="fc-grid">\n' + cardsHtml + '\n</div>\n'
        + '<p class="foot">Offline classroom flashcards &middot; Zero student PII.</p>\n'
        + '</main>\n</body>\n</html>';
    }
    window.__stBuildPrintableFlashcardsHtml = buildPrintableFlashcardsHtml;

    var flashcardsSlipBtn = document.getElementById('st-print-flashcards');
    if (!flashcardsSlipBtn) {
      var teacherActionsRowFc = document.querySelector('.st-teacher-actions');
      if (teacherActionsRowFc) {
        flashcardsSlipBtn = document.createElement('button');
        flashcardsSlipBtn.type = 'button';
        flashcardsSlipBtn.id = 'st-print-flashcards';
        flashcardsSlipBtn.className = 'btn';
        flashcardsSlipBtn.setAttribute('data-st-print-flashcards', '1');
        flashcardsSlipBtn.textContent = 'Print Flashcards (.html)';
        teacherActionsRowFc.appendChild(flashcardsSlipBtn);
      }
    }
    if (flashcardsSlipBtn) {
      flashcardsSlipBtn.addEventListener('click', function () {
        var cfg = readConfigFromForm();
        if (!checkItems(cfg)) return;
        var slug = String(cfg.title || 'trail').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32) || 'trail';
        var fname = 'Packets-story-trail-flashcards-' + slug + '-' + todayIso() + '.html';
        var html = buildPrintableFlashcardsHtml(cfg, typeof trail.getCurrentRun === 'function' ? trail.getCurrentRun() : null);
        var ok = downloadText(fname, html, 'text/html;charset=utf-8');
        setStatus(ok ? ('Saved printable cut-and-fold flashcards ' + fname + ' (zero student names).') : 'Download unavailable in this browser.');
      });
    }

    function buildPrintableSoundWallPosterHtml(cfg) {
      var c = cfg && typeof cfg === 'object' ? cfg : readConfigFromForm();
      var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'";
      var fallbackGroups = [
        { id: 'short-vowels', title: 'Short Vowels & Schwa', items: [
          { key: 'a', label: 'a', example: 'apple' }, { key: 'e', label: 'e', example: 'edge' }, { key: 'i', label: 'i', example: 'igloo' },
          { key: 'o', label: 'o', example: 'otter' }, { key: 'u', label: 'u', example: 'umbrella' }, { key: 'schwa', label: '\u0259', example: 'about' },
        ] },
        { id: 'consonants', title: 'Consonants', items: [
          { key: 'b', label: 'b', example: 'bat' }, { key: 'c', label: 'c', example: 'cat' }, { key: 'd', label: 'd', example: 'dog' },
          { key: 'f', label: 'f', example: 'fan' }, { key: 'g', label: 'g', example: 'goat' }, { key: 'h', label: 'h', example: 'hat' },
          { key: 'j', label: 'j', example: 'jam' }, { key: 'k', label: 'k', example: 'kite' }, { key: 'l', label: 'l', example: 'leaf' },
          { key: 'm', label: 'm', example: 'map' }, { key: 'n', label: 'n', example: 'nest' }, { key: 'p', label: 'p', example: 'pig' },
          { key: 'q', label: 'qu', example: 'queen' }, { key: 'r', label: 'r', example: 'rain' }, { key: 's', label: 's', example: 'sun' },
          { key: 't', label: 't', example: 'top' }, { key: 'v', label: 'v', example: 'van' }, { key: 'w', label: 'w', example: 'web' },
          { key: 'y', label: 'y', example: 'yarn' }, { key: 'z', label: 'z', example: 'zip' },
        ] },
        { id: 'digraphs', title: 'Digraphs & Consonant Teams', items: [
          { key: 'ch', label: 'ch', example: 'chip' }, { key: 'sh', label: 'sh', example: 'ship' }, { key: 'th', label: 'th', example: 'thin' },
          { key: 'dh', label: 'th (voiced)', example: 'this' }, { key: 'wh', label: 'wh', example: 'whale' }, { key: 'ph', label: 'ph', example: 'phone' },
          { key: 'ck', label: 'ck', example: 'duck' }, { key: 'ng', label: 'ng', example: 'ring' }, { key: 'zh', label: 'zh', example: 'treasure' },
        ] },
        { id: 'long-vowels', title: 'Long Vowels & Vowel Teams', items: [
          { key: 'ay', label: 'ay', example: 'day' }, { key: 'ee', label: 'ee', example: 'tree' }, { key: 'ie', label: 'ie', example: 'pie' },
          { key: 'oa', label: 'oa', example: 'boat' }, { key: 'ue', label: 'ue', example: 'blue' }, { key: 'oo', label: 'oo (long)', example: 'moon' },
          { key: 'oo_short', label: 'oo (short)', example: 'book' }, { key: 'aw', label: 'aw', example: 'paw' }, { key: 'ow', label: 'ow', example: 'cow' },
          { key: 'oy', label: 'oy', example: 'toy' },
        ] },
        { id: 'r-controlled', title: 'R-Controlled Vowels', items: [
          { key: 'ar', label: 'ar', example: 'star' }, { key: 'er', label: 'er', example: 'fern' }, { key: 'ir', label: 'ir', example: 'bird' },
          { key: 'or', label: 'or', example: 'fork' }, { key: 'ur', label: 'ur', example: 'surf' }, { key: 'air', label: 'air', example: 'chair' },
          { key: 'ear', label: 'ear', example: 'deer' },
        ] },
      ];
      var groups = (api && Array.isArray(api.SOUND_WALL_GROUPS) && api.SOUND_WALL_GROUPS.length === 5)
        ? api.SOUND_WALL_GROUPS
        : fallbackGroups;
      var totalSounds = groups.reduce(function (acc, g) { return acc + ((g.items || g.sounds || []).length); }, 0);
      var subtitle = c && c.title ? ('Classroom Desk Reference · Paired with "' + String(c.title).trim().slice(0, 64) + '"') : 'Classroom Desk Reference · 52 Science-of-Reading Phonemes';

      var groupsHtml = groups.map(function (g) {
        var list = g.items || g.sounds || [];
        var tilesHtml = list.map(function (it) {
          return '<div class="sw-tile" data-st-sw-poster-tile="' + escSlipHtml(it.key) + '">'
            + '<strong class="sw-spell">' + escSlipHtml(it.label || it.key) + '</strong>'
            + '<span class="sw-ex">' + escSlipHtml(it.example || '') + '</span>'
            + '</div>';
        }).join('');
        return '<section class="sw-group" data-st-sw-poster-group="' + escSlipHtml(g.id || g.label) + '">'
          + '<h2>' + escSlipHtml(g.label || g.title || '') + ' (' + list.length + ')</h2>'
          + '<div class="sw-grid">' + tilesHtml + '</div>'
          + '</section>';
      }).join('\n');

      return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
        + '<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n'
        + '<meta name="referrer" content="no-referrer">\n'
        + '<title>Wordwright\'s Cottage Sound Wall Desk Reference</title>\n'
        + '<style>'
        + 'body{margin:0;padding:14px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1b2822;background:#f7f4ec;line-height:1.35;}'
        + '.poster{max-width:860px;margin:0 auto;background:#fffdf9;border:2px solid #1f5c43;border-radius:12px;padding:14px 18px;}'
        + '.kicker{margin:0;font-size:.74rem;letter-spacing:.07em;text-transform:uppercase;color:#1f5c43;font-weight:700;}'
        + 'h1{margin:3px 0 4px;font-size:1.25rem;color:#164533;}'
        + '.meta{margin:0 0 10px;font-size:.82rem;color:#4f5c52;}'
        + '.sw-group{margin:8px 0;break-inside:avoid;page-break-inside:avoid;}'
        + '.sw-group h2{margin:0 0 5px;font-size:.88rem;color:#1f5c43;border-bottom:1px solid #d9d1c0;padding-bottom:2px;}'
        + '.sw-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(78px,1fr));gap:5px;}'
        + '.sw-tile{background:#f7f4ec;border:1px solid #c7bda7;border-radius:6px;padding:4px 5px;text-align:center;}'
        + '.sw-spell{display:block;font-size:.94rem;color:#164533;}'
        + '.sw-ex{display:block;font-size:.72rem;color:#4f5c52;}'
        + '.foot{margin:10px 0 0;font-size:.76rem;color:#4f5c52;}'
        + '@media print{body{background:#fff;padding:0;}.poster{border-color:#164533;padding:10px 12px;}.sw-tile{border-color:#777;}}'
        + '</style>\n</head>\n<body>\n<main class="poster" data-st-sound-wall-poster="1">\n'
        + '<p class="kicker">Wordwright&rsquo;s Cottage &amp; Story Trail</p>\n'
        + '<h1>Wordwright&rsquo;s Cottage Sound Wall Desk Reference</h1>\n'
        + '<p class="meta">' + escSlipHtml(subtitle) + ' &middot; ' + totalSounds + ' sounds across ' + groups.length + ' families &middot; Zero student names.</p>\n'
        + groupsHtml + '\n'
        + '<p class="foot">Offline 1-page classroom sound wall poster &middot; Zero student PII.</p>\n'
        + '</main>\n</body>\n</html>';
    }
    window.__stBuildPrintableSoundWallPosterHtml = buildPrintableSoundWallPosterHtml;

    var soundWallPosterBtn = document.getElementById('st-print-sound-wall');
    if (!soundWallPosterBtn) {
      var teacherActionsRowSw = document.querySelector('.st-teacher-actions');
      if (teacherActionsRowSw) {
        soundWallPosterBtn = document.createElement('button');
        soundWallPosterBtn.type = 'button';
        soundWallPosterBtn.id = 'st-print-sound-wall';
        soundWallPosterBtn.className = 'btn';
        soundWallPosterBtn.setAttribute('data-st-print-sound-wall', '1');
        soundWallPosterBtn.textContent = 'Print Sound Wall Poster (.html)';
        teacherActionsRowSw.appendChild(soundWallPosterBtn);
      }
    }
    if (soundWallPosterBtn) {
      soundWallPosterBtn.addEventListener('click', function () {
        var cfg = readConfigFromForm();
        var fname = 'Packets-story-trail-sound-wall-poster-' + todayIso() + '.html';
        var html = buildPrintableSoundWallPosterHtml(cfg);
        var ok = downloadText(fname, html, 'text/html;charset=utf-8');
        setStatus(ok ? ('Saved printable 52-sound wall desk poster ' + fname + ' (zero student names).') : 'Download unavailable in this browser.');
      });
    }

    function buildPrintableWordRingHtml(cfg, runObj) {
      var c = cfg && typeof cfg === 'object' ? cfg : readConfigFromForm();
      var r = runObj || (trail && typeof trail.getCurrentRun === 'function' ? trail.getCurrentRun() : null);
      var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'";
      var titleText = String(c.title || (r && r.title) || 'Story Trail Word Ring').trim() || 'Story Trail Word Ring';
      var subj = (c.subject === 'math' || c.subject === 'vocab') ? c.subject : 'phonics';
      var subjLabel = c.skill === 'clock-half-hours' ? 'Clocks & Half-Hours'
        : c.skill === 'equivalent-fractions' ? 'Equivalent Fractions'
          : subj === 'math' ? 'Math Facts'
            : subj === 'vocab' ? 'Vocabulary' : 'Phonics & Reading';
      var items = typeof api.lessonItems === 'function' ? api.lessonItems(subj, c.words || '') : [];
      var vocabDefs = Object.create(null);
      if (subj === 'vocab' && c.words) {
        String(c.words).split(/\r?\n/).forEach(function (line) {
          var parts = line.split('|').map(function (p) { return p.trim(); });
          if (parts[0] && parts[1]) vocabDefs[parts[0].toLowerCase()] = parts[1];
        });
      }
      function microCueFor(item) {
        var clean = String(item || '').trim();
        if (subj === 'math') {
          if (c.skill === 'equivalent-fractions') return 'Match equal strip parts';
          if (c.skill === 'clock-half-hours') return 'Hour hand + count by 5s';
          if (typeof api.buildMathStrategyTip === 'function') {
            var tip = api.buildMathStrategyTip(clean, 'solved');
            if (tip) return String(tip).slice(0, 56);
          }
          return 'Think: ten-frame or jump line';
        }
        if (subj === 'vocab') {
          var def = vocabDefs[clean.toLowerCase()];
          if (def) return String(def).slice(0, 56);
          if (typeof api.getMorphParts === 'function') {
            var mp = api.getMorphParts(clean);
            if (Array.isArray(mp) && mp.length > 1) return mp.join(' + ');
          }
          return 'Say it · use in a sentence';
        }
        var parts = [];
        if (typeof api.getWordSyllables === 'function') {
          var syl = api.getWordSyllables(clean);
          if (Array.isArray(syl) && syl.length >= 2) parts.push(syl.join(' · '));
        }
        if (typeof api.detectPhonicsPattern === 'function') {
          var pat = api.detectPhonicsPattern(clean);
          if (pat) parts.push(pat);
        }
        return parts.length ? parts.join(' · ') : 'Tap each sound & blend';
      }

      var cardsHtml = items.length
        ? items.map(function (item, idx) {
          return '<article class="wr-card" data-st-ring-card="' + (idx + 1) + '">'
            + '<div class="wr-top">'
            + '<span class="wr-hole" aria-hidden="true"></span>'
            + '<span class="wr-num">#' + (idx + 1) + '</span>'
            + '</div>'
            + '<p class="wr-word">' + escSlipHtml(item) + '</p>'
            + '<p class="wr-cue">' + escSlipHtml(microCueFor(item)) + '</p>'
            + '</article>';
        }).join('\n')
        : '<article class="wr-card"><p class="wr-cue">Enter words or math facts in Teacher Setup to print word ring cards.</p></article>';

      return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
        + '<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n'
        + '<meta name="referrer" content="no-referrer">\n'
        + '<title>' + escSlipHtml(titleText) + ' — Hole-Punch Word Ring Cards</title>\n'
        + '<style>'
        + 'body{margin:0;padding:14px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1b2822;background:#f7f4ec;line-height:1.35;}'
        + '.sheet{max-width:840px;margin:0 auto;}'
        + 'h1{margin:0 0 4px;font-size:1.22rem;color:#164533;}'
        + '.meta{margin:0 0 12px;font-size:.84rem;color:#4f5c52;}'
        + '.wr-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;}'
        + '.wr-card{background:#fffdf9;border:2px dashed #5d6f64;border-radius:10px;padding:10px 12px;min-height:132px;display:flex;flex-direction:column;justify-content:space-between;break-inside:avoid;page-break-inside:avoid;}'
        + '.wr-top{display:flex;align-items:center;justify-content:space-between;}'
        + '.wr-hole{display:inline-block;width:18px;height:18px;border-radius:50%;border:2px solid #4f5c52;background:#fff;}'
        + '.wr-num{font-size:.72rem;font-weight:700;color:#4f5c52;letter-spacing:.04em;}'
        + '.wr-word{margin:8px 0;font-size:1.38rem;font-weight:700;text-align:center;color:#164533;word-break:break-word;}'
        + '.wr-cue{margin:0;padding-top:6px;border-top:1px dotted #c7bda7;font-size:.78rem;text-align:center;color:#4f5c52;}'
        + '.foot{margin:12px 0 0;font-size:.78rem;color:#4f5c52;}'
        + '@media print{body{background:#fff;padding:0;}.wr-card{border-color:#555;}.wr-hole{border-color:#333;}}'
        + '</style>\n</head>\n<body>\n<main class="sheet" data-st-word-ring-sheet="1">\n'
        + '<h1>' + escSlipHtml(titleText) + ' — Hole-Punch Word &amp; Fact Ring Cards</h1>\n'
        + '<p class="meta">' + escSlipHtml(subjLabel) + ' &middot; 3&times;4 grid &middot; Cut along dashed lines, punch corner circle, and clip onto a binder ring &middot; ' + items.length + (items.length === 1 ? ' card' : ' cards') + ' &middot; Zero student names.</p>\n'
        + '<div class="wr-grid">\n' + cardsHtml + '\n</div>\n'
        + '<p class="foot">Offline classroom word ring cards &middot; Zero student PII.</p>\n'
        + '</main>\n</body>\n</html>';
    }
    window.__stBuildPrintableWordRingHtml = buildPrintableWordRingHtml;

    var wordRingBtn = document.getElementById('st-print-word-ring');
    if (!wordRingBtn) {
      var teacherActionsRowWr = document.querySelector('.st-teacher-actions');
      if (teacherActionsRowWr) {
        wordRingBtn = document.createElement('button');
        wordRingBtn.type = 'button';
        wordRingBtn.id = 'st-print-word-ring';
        wordRingBtn.className = 'btn';
        wordRingBtn.setAttribute('data-st-print-word-ring', '1');
        wordRingBtn.textContent = 'Print Word Ring Cards (.html)';
        teacherActionsRowWr.appendChild(wordRingBtn);
      }
    }
    if (wordRingBtn) {
      wordRingBtn.addEventListener('click', function () {
        var cfg = readConfigFromForm();
        if (!checkItems(cfg)) return;
        var slug = String(cfg.title || 'trail').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32) || 'trail';
        var fname = 'Packets-story-trail-word-ring-' + slug + '-' + todayIso() + '.html';
        var html = buildPrintableWordRingHtml(cfg, typeof trail.getCurrentRun === 'function' ? trail.getCurrentRun() : null);
        var ok = downloadText(fname, html, 'text/html;charset=utf-8');
        setStatus(ok ? ('Saved printable hole-punch word ring cards ' + fname + ' (zero student names).') : 'Download unavailable in this browser.');
      });
    }

    function buildPrintableBingoBoardsHtml(cfg, runObj) {
      var c = cfg && typeof cfg === 'object' ? cfg : readConfigFromForm();
      var r = runObj || (trail && typeof trail.getCurrentRun === 'function' ? trail.getCurrentRun() : null);
      var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'";
      var titleText = String(c.title || (r && r.title) || 'Story Trail Practice Bingo').trim() || 'Story Trail Practice Bingo';
      var subj = (c.subject === 'math' || c.subject === 'vocab') ? c.subject : 'phonics';
      var subjLabel = c.skill === 'clock-half-hours' ? 'Clocks & Half-Hours'
        : c.skill === 'equivalent-fractions' ? 'Equivalent Fractions'
          : subj === 'math' ? 'Math Facts'
            : subj === 'vocab' ? 'Vocabulary' : 'Phonics & Reading';
      var rawItems = typeof api.lessonItems === 'function' ? api.lessonItems(subj, c.words || '') : [];
      var uniqueItems = [];
      var seenItem = Object.create(null);
      rawItems.forEach(function (w) {
        var clean = String(w || '').trim();
        var key = clean.toLowerCase();
        if (!clean || seenItem[key]) return;
        seenItem[key] = true;
        uniqueItems.push(clean);
      });

      var is4x4 = uniqueItems.length >= 15;
      var gridSize = is4x4 ? 4 : 3;
      var totalCells = gridSize * gridSize;
      var freeIdx = is4x4 ? 5 : 4;
      var needCount = totalCells - 1;

      function hashStr(str) {
        var h = 2166136261 >>> 0;
        for (var i = 0; i < str.length; i++) {
          h ^= str.charCodeAt(i);
          h = Math.imul(h, 16777619) >>> 0;
        }
        return h >>> 0;
      }
      function makeRng(seedNum) {
        var a = seedNum >>> 0;
        return function () {
          a = (a + 0x6D2B79F5) >>> 0;
          var t = Math.imul(a ^ (a >>> 15), 1 | a);
          t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
          return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
      }
      function buildShuffledPool(boardNum, usedSigs) {
        var baseSeed = String(c.seed || 'wordwright-1') + '|' + titleText + '|bingo-board-' + boardNum;
        var rng = makeRng(hashStr(baseSeed));
        var pool = [];
        if (uniqueItems.length) {
          var cycle = 0;
          while (pool.length < needCount) {
            var copy = uniqueItems.slice();
            for (var i = copy.length - 1; i > 0; i--) {
              var j = Math.floor(rng() * (i + 1));
              var tmp = copy[i];
              copy[i] = copy[j];
              copy[j] = tmp;
            }
            for (var k = 0; k < copy.length && pool.length < needCount; k++) {
              pool.push(copy[k]);
            }
            cycle += 1;
            if (cycle > 16) break;
          }
          var sig = pool.join('|');
          if (uniqueItems.length >= 2 && usedSigs[sig]) {
            var shift = boardNum % pool.length;
            if (shift === 0) shift = 1;
            pool = pool.slice(shift).concat(pool.slice(0, shift));
            sig = pool.join('|');
          }
          usedSigs[sig] = true;
        }
        return pool;
      }

      var usedSignatures = Object.create(null);
      var boardsHtml = '';
      if (!uniqueItems.length) {
        boardsHtml = '<section class="bingo-board"><p class="empty-msg">Enter words or math facts in Teacher Setup to generate 4 shuffled Practice Bingo boards.</p></section>';
      } else {
        var boardCards = [];
        for (var b = 1; b <= 4; b++) {
          var picks = buildShuffledPool(b, usedSignatures);
          var pickPos = 0;
          var cellsHtml = '';
          for (var cell = 0; cell < totalCells; cell++) {
            if (cell === freeIdx) {
              cellsHtml += '<div class="bg-cell bg-free" data-st-bingo-free="1">&#9733; Free Space</div>';
            } else {
              var val = picks[pickPos++] || '';
              cellsHtml += '<div class="bg-cell">' + escSlipHtml(val) + '</div>';
            }
          }
          boardCards.push(
            '<section class="bingo-board" data-st-bingo-board="' + b + '">'
            + '<div class="bg-head"><h2>Board ' + b + '</h2><span class="bg-sub">' + escSlipHtml(titleText) + '</span></div>'
            + '<div class="bg-grid bg-grid-' + gridSize + '">' + cellsHtml + '</div>'
            + '</section>'
          );
        }
        boardsHtml = boardCards.join('\n');
      }

      var callerHtml = uniqueItems.length
        ? uniqueItems.map(function (it, idx) {
          return '<span class="caller-item"><span class="caller-box" aria-hidden="true"></span>' + (idx + 1) + '. ' + escSlipHtml(it) + '</span>';
        }).join(' ')
        : '<span class="caller-item">No items configured yet.</span>';

      return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
        + '<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n'
        + '<meta name="referrer" content="no-referrer">\n'
        + '<title>' + escSlipHtml(titleText) + ' — Practice Bingo Boards</title>\n'
        + '<style>'
        + 'body{margin:0;padding:14px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1b2822;background:#f7f4ec;line-height:1.35;}'
        + '.sheet{max-width:860px;margin:0 auto;}'
        + 'h1{margin:0 0 4px;font-size:1.25rem;color:#164533;}'
        + '.meta{margin:0 0 12px;font-size:.84rem;color:#4f5c52;}'
        + '.boards{display:grid;grid-template-columns:repeat(2,1fr);gap:12px;}'
        + '.bingo-board{background:#fffdf9;border:2px solid #1f5c43;border-radius:10px;padding:10px 12px;break-inside:avoid;page-break-inside:avoid;}'
        + '.bg-head{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:8px;gap:8px;}'
        + '.bg-head h2{margin:0;font-size:1rem;color:#164533;}'
        + '.bg-sub{font-size:.74rem;color:#4f5c52;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:65%;}'
        + '.bg-grid{display:grid;gap:4px;}'
        + '.bg-grid-3{grid-template-columns:repeat(3,1fr);}'
        + '.bg-grid-4{grid-template-columns:repeat(4,1fr);}'
        + '.bg-cell{border:1px solid #8ea096;border-radius:6px;padding:10px 4px;text-align:center;font-weight:700;font-size:.92rem;min-height:40px;display:flex;align-items:center;justify-content:center;background:#fff;word-break:break-word;}'
        + '.bg-free{background:#eef6f1;border:1px dashed #1f5c43;color:#164533;font-size:.82rem;}'
        + '.caller{margin-top:14px;background:#fffdf9;border:2px dashed #5d6f64;border-radius:10px;padding:10px 14px;break-inside:avoid;page-break-inside:avoid;}'
        + '.caller h2{margin:0 0 6px;font-size:.95rem;color:#164533;}'
        + '.caller-list{display:flex;flex-wrap:wrap;gap:6px 12px;font-size:.85rem;}'
        + '.caller-item{display:inline-flex;align-items:center;gap:5px;}'
        + '.caller-box{display:inline-block;width:11px;height:11px;border:1px solid #4f5c52;border-radius:2px;}'
        + '.foot{margin:10px 0 0;font-size:.78rem;color:#4f5c52;}'
        + '@media print{body{background:#fff;padding:0;}.bingo-board{border-color:#164533;}.bg-cell{border-color:#555;}}'
        + '</style>\n</head>\n<body>\n<main class="sheet" data-st-bingo-sheet="1" data-st-bingo-size="' + gridSize + 'x' + gridSize + '">\n'
        + '<h1>' + escSlipHtml(titleText) + ' — Practice Bingo Boards</h1>\n'
        + '<p class="meta">' + escSlipHtml(subjLabel) + ' &middot; 4 deterministically shuffled ' + gridSize + '&times;' + gridSize + ' boards + Teacher Caller Strip &middot; Zero student names.</p>\n'
        + '<div class="boards">\n' + boardsHtml + '\n</div>\n'
        + '<section class="caller" data-st-bingo-caller="1">\n'
        + '<h2>Teacher Caller Strip (check off as called)</h2>\n'
        + '<div class="caller-list">' + callerHtml + '</div>\n'
        + '</section>\n'
        + '<p class="foot">Offline classroom Practice Bingo pack &middot; Zero student PII.</p>\n'
        + '</main>\n</body>\n</html>';
    }
    window.__stBuildPrintableBingoBoardsHtml = buildPrintableBingoBoardsHtml;

    var practiceBingoBtn = document.getElementById('st-print-bingo');
    if (!practiceBingoBtn) {
      var teacherActionsRowBg = document.querySelector('.st-teacher-actions');
      if (teacherActionsRowBg) {
        practiceBingoBtn = document.createElement('button');
        practiceBingoBtn.type = 'button';
        practiceBingoBtn.id = 'st-print-bingo';
        practiceBingoBtn.className = 'btn';
        practiceBingoBtn.setAttribute('data-st-print-bingo', '1');
        practiceBingoBtn.textContent = 'Print Practice Bingo (.html)';
        teacherActionsRowBg.appendChild(practiceBingoBtn);
      }
    }
    if (practiceBingoBtn) {
      practiceBingoBtn.addEventListener('click', function () {
        var cfg = readConfigFromForm();
        if (!checkItems(cfg)) return;
        var slug = String(cfg.title || 'trail').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32) || 'trail';
        var fname = 'Packets-story-trail-bingo-' + slug + '-' + todayIso() + '.html';
        var html = buildPrintableBingoBoardsHtml(cfg, typeof trail.getCurrentRun === 'function' ? trail.getCurrentRun() : null);
        var ok = downloadText(fname, html, 'text/html;charset=utf-8');
        setStatus(ok ? ('Saved printable Practice Bingo boards ' + fname + ' (zero student names).') : 'Download unavailable in this browser.');
      });
    }

    function buildPrintableSoundBoxMatHtml(cfg, runObj) {
      var c = cfg && typeof cfg === 'object' ? cfg : readConfigFromForm();
      var r = runObj || (trail && typeof trail.getCurrentRun === 'function' ? trail.getCurrentRun() : null);
      var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'";
      var titleText = String(c.title || (r && r.title) || 'Story Trail Dry-Erase Mat').trim() || 'Story Trail Dry-Erase Mat';
      var subj = (c.subject === 'math' || c.subject === 'vocab') ? c.subject : 'phonics';
      var isMath = subj === 'math';
      var modeKey = isMath ? 'math' : 'literacy';
      var items = typeof api.lessonItems === 'function' ? api.lessonItems(subj, c.words || '') : [];
      var bankHtml = items.length
        ? items.slice(0, 16).map(function (it) { return '<span class="bank-chip">' + escSlipHtml(it) + '</span>'; }).join(' ')
        : '<span class="bank-chip">Write target items on dry-erase sheet</span>';

      function elkoninRow(n) {
        var cells = '';
        for (var i = 0; i < n; i++) {
          cells += '<div class="elk-cell"><span class="elk-box"></span><span class="elk-dot" aria-hidden="true"></span></div>';
        }
        return '<div class="elk-row" data-st-elkonin-row="' + n + '"><span class="row-lbl">' + n + ' sounds</span><div class="elk-boxes">' + cells + '</div></div>';
      }
      function tenFrameHtml(num) {
        var cells = '';
        for (var i = 0; i < 10; i++) cells += '<span class="tf-cell"></span>';
        return '<div class="tf-wrap" data-st-ten-frame="' + num + '"><span class="row-lbl">Ten-Frame ' + num + '</span><div class="tf-grid">' + cells + '</div></div>';
      }

      var workZoneHtml = isMath
        ? '<section class="zone" data-st-math-ten-frames="1"><h2>1. Dual Ten-Frames (Build It)</h2><div class="tf-pair">' + tenFrameHtml(1) + tenFrameHtml(2) + '</div></section>'
          + '<section class="zone" data-st-open-number-line="1"><h2>2. Open Number Line (Jump &amp; Count)</h2><div class="nl-track"><span class="nl-tick"></span><span class="nl-tick"></span><span class="nl-tick"></span></div></section>'
          + '<section class="zone" data-st-part-part-whole="1"><h2>3. Part-Part-Whole Balance Bar</h2><div class="ppw-whole">Whole</div><div class="ppw-parts"><div class="ppw-part">Part 1</div><div class="ppw-part">Part 2</div></div></section>'
          + '<section class="zone" data-st-mat-bank="1"><h2>Focus Fact Bank</h2><div class="bank">' + bankHtml + '</div></section>'
        : '<section class="zone" data-st-elkonin-boxes="1"><h2>1. Elkonin Sound Boxes (Tap &amp; Map Each Sound)</h2>' + elkoninRow(3) + elkoninRow(4) + elkoninRow(5) + '</section>'
          + '<section class="zone" data-st-syllable-scoop="1"><h2>2. Syllable Scoop Strip</h2><div class="scoops"><div class="scoop">Syllable 1</div><div class="scoop">Syllable 2</div><div class="scoop">Syllable 3</div></div></section>'
          + '<section class="zone" data-st-handwriting-line="1"><h2>3. Write the Whole Word</h2><div class="hw-lines"><div class="hw-top"></div><div class="hw-mid"></div><div class="hw-base"></div></div></section>'
          + '<section class="zone" data-st-mat-bank="1"><h2>Focus Word Bank</h2><div class="bank">' + bankHtml + '</div></section>';

      return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
        + '<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n'
        + '<meta name="referrer" content="no-referrer">\n'
        + '<title>' + escSlipHtml(titleText) + ' — Dry-Erase Practice Work Mat</title>\n'
        + '<style>'
        + 'body{margin:0;padding:14px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1b2822;background:#f7f4ec;line-height:1.35;}'
        + '.mat{max-width:840px;margin:0 auto;background:#fff;border:3px solid #1f5c43;border-radius:14px;padding:14px 18px;}'
        + '.kicker{margin:0;font-size:.74rem;text-transform:uppercase;letter-spacing:.07em;color:#1f5c43;font-weight:700;}'
        + 'h1{margin:3px 0 4px;font-size:1.25rem;color:#164533;}'
        + '.meta{margin:0 0 10px;font-size:.82rem;color:#4f5c52;}'
        + '.zone{border:1px solid #c9c1b0;border-radius:10px;padding:10px 12px;margin-bottom:10px;break-inside:avoid;page-break-inside:avoid;}'
        + '.zone h2{margin:0 0 8px;font-size:.9rem;color:#164533;text-transform:uppercase;letter-spacing:.04em;}'
        + '.row-lbl{display:inline-block;font-size:.76rem;font-weight:700;color:#4f5c52;min-width:74px;}'
        + '.elk-row{display:flex;align-items:center;gap:10px;margin-bottom:8px;}'
        + '.elk-boxes{display:flex;gap:8px;flex:1;}'
        + '.elk-cell{display:flex;flex-direction:column;align-items:center;gap:4px;flex:1;}'
        + '.elk-box{display:block;width:100%;height:56px;border:2.5px solid #164533;border-radius:8px;background:#fff;}'
        + '.elk-dot{display:block;width:12px;height:12px;border-radius:50%;border:2px solid #1f5c43;background:#eef6f1;}'
        + '.scoops{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;}'
        + '.scoop{height:44px;border-bottom:3px solid #1f5c43;border-radius:0 0 22px 22px;text-align:center;font-size:.75rem;color:#6c7b72;display:flex;align-items:flex-end;justify-content:center;padding-bottom:4px;}'
        + '.hw-lines{padding:10px 0;}'
        + '.hw-top{border-top:2px solid #4f5c52;height:24px;}'
        + '.hw-mid{border-top:2px dashed #8ea096;height:24px;}'
        + '.hw-base{border-top:2.5px solid #164533;height:4px;}'
        + '.tf-pair{display:grid;grid-template-columns:repeat(2,1fr);gap:12px;}'
        + '.tf-grid{display:grid;grid-template-columns:repeat(5,1fr);border:2.5px solid #164533;margin-top:4px;}'
        + '.tf-cell{height:44px;border:1px solid #164533;background:#fff;}'
        + '.nl-track{margin:28px 8px 14px;border-top:3px solid #164533;display:flex;justify-content:space-between;}'
        + '.nl-tick{display:block;width:3px;height:16px;background:#164533;margin-top:-9px;}'
        + '.ppw-whole{border:2.5px solid #164533;border-radius:8px;height:44px;display:flex;align-items:flex-start;padding:4px 8px;font-size:.76rem;color:#4f5c52;margin-bottom:6px;}'
        + '.ppw-parts{display:grid;grid-template-columns:repeat(2,1fr);gap:6px;}'
        + '.ppw-part{border:2px solid #1f5c43;border-radius:8px;height:44px;display:flex;align-items:flex-start;padding:4px 8px;font-size:.76rem;color:#4f5c52;}'
        + '.bank{display:flex;flex-wrap:wrap;gap:6px;}'
        + '.bank-chip{display:inline-block;padding:3px 9px;border-radius:999px;border:1px solid #8ea096;background:#f7f4ec;font-weight:700;font-size:.86rem;color:#164533;}'
        + '.foot{margin:6px 0 0;font-size:.76rem;color:#4f5c52;}'
        + '@media print{body{background:#fff;padding:0;}.mat{border-color:#000;padding:10px 14px;}.elk-box,.tf-grid,.tf-cell,.ppw-whole,.ppw-part{border-color:#000;}}'
        + '</style>\n</head>\n<body>\n<main class="mat" data-st-dry-erase-mat="1" data-st-mat-mode="' + modeKey + '">\n'
        + '<p class="kicker">Wordwright&rsquo;s Cottage &amp; Story Trail &middot; Slip Into a Clear Sheet Protector</p>\n'
        + '<h1>' + escSlipHtml(titleText) + ' — Dry-Erase Practice Work Mat</h1>\n'
        + '<p class="meta">' + (isMath ? 'Math CPA Work Mat (Ten-Frames &middot; Open Number Line &middot; Part-Part-Whole)' : 'Literacy Work Mat (3/4/5 Elkonin Sound Boxes &middot; Syllable Scoops &middot; Handwriting Line)') + ' &middot; Zero student names.</p>\n'
        + workZoneHtml + '\n'
        + '<p class="foot">Offline 1-page dry-erase classroom work mat &middot; Zero student PII.</p>\n'
        + '</main>\n</body>\n</html>';
    }
    window.__stBuildPrintableSoundBoxMatHtml = buildPrintableSoundBoxMatHtml;

    var soundBoxMatBtn = document.getElementById('st-print-sound-box-mat');
    if (!soundBoxMatBtn) {
      var teacherActionsRowMat = document.querySelector('.st-teacher-actions');
      if (teacherActionsRowMat) {
        soundBoxMatBtn = document.createElement('button');
        soundBoxMatBtn.type = 'button';
        soundBoxMatBtn.id = 'st-print-sound-box-mat';
        soundBoxMatBtn.className = 'btn';
        soundBoxMatBtn.setAttribute('data-st-print-sound-box-mat', '1');
        soundBoxMatBtn.textContent = 'Print Dry-Erase Mat (.html)';
        teacherActionsRowMat.appendChild(soundBoxMatBtn);
      }
    }
    if (soundBoxMatBtn) {
      soundBoxMatBtn.addEventListener('click', function () {
        var cfg = readConfigFromForm();
        if (!checkItems(cfg)) return;
        var slug = String(cfg.title || 'trail').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32) || 'trail';
        var fname = 'Packets-story-trail-dry-erase-mat-' + slug + '-' + todayIso() + '.html';
        var html = buildPrintableSoundBoxMatHtml(cfg, typeof trail.getCurrentRun === 'function' ? trail.getCurrentRun() : null);
        var ok = downloadText(fname, html, 'text/html;charset=utf-8');
        setStatus(ok ? ('Saved printable dry-erase work mat ' + fname + ' (zero student names).') : 'Download unavailable in this browser.');
      });
    }

    function buildPrintableRollAndReadHtml(cfg, runObj) {
      var c = cfg && typeof cfg === 'object' ? cfg : readConfigFromForm();
      var r = runObj || (trail && typeof trail.getCurrentRun === 'function' ? trail.getCurrentRun() : null);
      var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'";
      var titleText = String(c.title || (r && r.title) || 'Story Trail Roll & Read').trim() || 'Story Trail Roll & Read';
      var subj = (c.subject === 'math' || c.subject === 'vocab') ? c.subject : 'phonics';
      var subjLabel = c.skill === 'clock-half-hours' ? 'Clocks & Half-Hours'
        : c.skill === 'equivalent-fractions' ? 'Equivalent Fractions'
          : subj === 'math' ? 'Math Facts'
            : subj === 'vocab' ? 'Vocabulary' : 'Phonics & Reading';
      var rawItems = typeof api.lessonItems === 'function' ? api.lessonItems(subj, c.words || '') : [];
      var uniqueItems = [];
      var seen = Object.create(null);
      rawItems.forEach(function (w) {
        var clean = String(w || '').trim();
        var k = clean.toLowerCase();
        if (!clean || seen[k]) return;
        seen[k] = true;
        uniqueItems.push(clean);
      });

      function hashStr(str) {
        var h = 2166136261 >>> 0;
        for (var i = 0; i < str.length; i++) {
          h ^= str.charCodeAt(i);
          h = Math.imul(h, 16777619) >>> 0;
        }
        return h >>> 0;
      }
      function makeRng(seedNum) {
        var a = seedNum >>> 0;
        return function () {
          a = (a + 0x6D2B79F5) >>> 0;
          var t = Math.imul(a ^ (a >>> 15), 1 | a);
          t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
          return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
      }

      var rng = makeRng(hashStr(String(c.seed || 'wordwright-1') + '|' + titleText + '|roll-and-read'));
      var pool = [];
      if (uniqueItems.length) {
        while (pool.length < 30) {
          var copy = uniqueItems.slice();
          for (var i = copy.length - 1; i > 0; i--) {
            var j = Math.floor(rng() * (i + 1));
            var tmp = copy[i];
            copy[i] = copy[j];
            copy[j] = tmp;
          }
          for (var k = 0; k < copy.length && pool.length < 30; k++) {
            pool.push(copy[k]);
          }
        }
      }

      var diceHeaders = [
        { n: 1, pip: '&#9856; 1' },
        { n: 2, pip: '&#9857; 2' },
        { n: 3, pip: '&#9858; 3' },
        { n: 4, pip: '&#9859; 4' },
        { n: 5, pip: '&#9860; 5' },
        { n: 6, pip: '&#9861; 6' },
      ];
      var colsHtml = diceHeaders.map(function (d, cIdx) {
        var rows = [];
        for (var row = 0; row < 5; row++) {
          var itemVal = pool.length ? pool[cIdx * 5 + row] : '—';
          rows.push('<div class="rr-cell" data-st-roll-cell="' + d.n + '-' + (row + 1) + '">' + escSlipHtml(itemVal) + '</div>');
        }
        return '<div class="rr-col" data-st-roll-col="' + d.n + '">'
          + '<div class="rr-die">' + d.pip + '</div>'
          + rows.join('')
          + '</div>';
      }).join('\n');

      return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
        + '<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n'
        + '<meta name="referrer" content="no-referrer">\n'
        + '<title>' + escSlipHtml(titleText) + ' — Roll &amp; Read Partner Game</title>\n'
        + '<style>'
        + 'body{margin:0;padding:14px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1b2822;background:#f7f4ec;line-height:1.35;}'
        + '.sheet{max-width:860px;margin:0 auto;background:#fffdf9;border:2px solid #1f5c43;border-radius:12px;padding:16px 20px;}'
        + '.kicker{margin:0;font-size:.74rem;text-transform:uppercase;letter-spacing:.07em;color:#1f5c43;font-weight:700;}'
        + 'h1{margin:4px 0 4px;font-size:1.28rem;color:#164533;}'
        + '.meta{margin:0 0 10px;font-size:.84rem;color:#4f5c52;}'
        + '.rules{background:#f2f7f4;border:1px solid #c3d9ce;border-radius:10px;padding:10px 14px;margin:0 0 12px;}'
        + '.rules h2{margin:0 0 4px;font-size:.88rem;color:#164533;text-transform:uppercase;letter-spacing:.04em;}'
        + '.rules ol{margin:0;padding-left:18px;font-size:.85rem;}'
        + '.rules li{margin:2px 0;}'
        + '.rr-board{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;}'
        + '.rr-col{display:flex;flex-direction:column;gap:6px;}'
        + '.rr-die{background:#1f5c43;color:#fff;font-size:1.15rem;font-weight:700;text-align:center;border-radius:8px;padding:7px 4px;}'
        + '.rr-cell{border:2px solid #8ea096;border-radius:8px;background:#fff;padding:12px 4px;min-height:44px;display:flex;align-items:center;justify-content:center;text-align:center;font-weight:700;font-size:.94rem;color:#164533;word-break:break-word;}'
        + '.foot{margin:12px 0 0;font-size:.76rem;color:#4f5c52;}'
        + '@media print{body{background:#fff;padding:0;}.sheet{border-color:#164533;padding:10px 14px;}.rr-die{background:#eef6f1;color:#164533;border:2px solid #164533;}.rr-cell{border-color:#444;}}'
        + '</style>\n</head>\n<body>\n<main class="sheet" data-st-roll-read-sheet="1">\n'
        + '<p class="kicker">Wordwright&rsquo;s Cottage &amp; Story Trail &middot; Partner Fluency Center</p>\n'
        + '<h1>' + escSlipHtml(titleText) + ' — Roll &amp; Read Partner Game</h1>\n'
        + '<p class="meta">' + escSlipHtml(subjLabel) + ' &middot; 6 Dice Columns &times; 5 Rows &middot; Zero student names.</p>\n'
        + '<section class="rules" data-st-roll-rules="1">\n'
        + '<h2>How to Play (3 Easy Steps)</h2>\n'
        + '<ol>'
        + '<li>Roll one die and find the matching column (&#9856; 1 through &#9861; 6).</li>'
        + '<li>' + (subj === 'math' ? 'Solve and explain the next open fact' : 'Read the next open word') + ' in that column aloud to your partner.</li>'
        + '<li>Color or cover the box with a counter — take turns until any column reaches the top!</li>'
        + '</ol>\n'
        + '</section>\n'
        + '<div class="rr-board">\n' + colsHtml + '\n</div>\n'
        + '<p class="foot">Offline 1-page Roll &amp; Read fluency center game &middot; Zero student PII.</p>\n'
        + '</main>\n</body>\n</html>';
    }
    window.__stBuildPrintableRollAndReadHtml = buildPrintableRollAndReadHtml;

    var rollReadBtn = document.getElementById('st-print-roll-read');
    if (!rollReadBtn) {
      var teacherActionsRowRr = document.querySelector('.st-teacher-actions');
      if (teacherActionsRowRr) {
        rollReadBtn = document.createElement('button');
        rollReadBtn.type = 'button';
        rollReadBtn.id = 'st-print-roll-read';
        rollReadBtn.className = 'btn';
        rollReadBtn.setAttribute('data-st-print-roll-read', '1');
        rollReadBtn.textContent = 'Print Roll & Read (.html)';
        teacherActionsRowRr.appendChild(rollReadBtn);
      }
    }
    if (rollReadBtn) {
      rollReadBtn.addEventListener('click', function () {
        var cfg = readConfigFromForm();
        if (!checkItems(cfg)) return;
        var slug = String(cfg.title || 'trail').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32) || 'trail';
        var fname = 'Packets-story-trail-roll-and-read-' + slug + '-' + todayIso() + '.html';
        var html = buildPrintableRollAndReadHtml(cfg, typeof trail.getCurrentRun === 'function' ? trail.getCurrentRun() : null);
        var ok = downloadText(fname, html, 'text/html;charset=utf-8');
        setStatus(ok ? ('Saved printable Roll & Read partner game ' + fname + ' (zero student names).') : 'Download unavailable in this browser.');
      });
    }

    function buildPrintableWordSortCardsHtml(cfg, runObj) {
      var c = cfg && typeof cfg === 'object' ? cfg : readConfigFromForm();
      var r = runObj || (trail && typeof trail.getCurrentRun === 'function' ? trail.getCurrentRun() : null);
      var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'";
      var titleText = String(c.title || (r && r.title) || 'Story Trail Word Sort').trim() || 'Story Trail Word Sort';
      var subj = (c.subject === 'math' || c.subject === 'vocab') ? c.subject : 'phonics';
      var rawItems = typeof api.lessonItems === 'function' ? api.lessonItems(subj, c.words || '') : [];
      var uniqueItems = [];
      var seen = Object.create(null);
      rawItems.forEach(function (w) {
        var clean = String(w || '').trim();
        var k = clean.toLowerCase();
        if (!clean || seen[k]) return;
        seen[k] = true;
        uniqueItems.push(clean);
      });

      var headerA = '1 Syllable';
      var headerB = '2+ Syllables';
      var sortPrompt = 'Sort each card into the matching pocket-chart column and read it aloud.';
      if (subj === 'math') {
        if (c.skill === 'equivalent-fractions') {
          headerA = 'Less Than 1/2';
          headerB = '1/2 or Greater';
          sortPrompt = 'Compare each fraction to 1/2 and place it under the matching header.';
        } else if (c.skill === 'clock-half-hours') {
          headerA = 'O\u2019Clock (:00)';
          headerB = 'Half-Past (:30)';
          sortPrompt = 'Sort each time card into O\u2019Clock or Half-Past.';
        } else {
          headerA = 'Add / Multiply (+ / \u00D7)';
          headerB = 'Subtract / Divide (\u2212 / \u00F7)';
          sortPrompt = 'Sort each math fact card by operation, then solve and explain your strategy.';
        }
      } else if (uniqueItems.length >= 2 && typeof api.getWordSyllables === 'function') {
        var oneSyl = 0, multiSyl = 0;
        uniqueItems.forEach(function (w) {
          var s = api.getWordSyllables(w);
          if (Array.isArray(s) && s.length >= 2) multiSyl += 1;
          else oneSyl += 1;
        });
        if (multiSyl === 0 && typeof api.classifySyllableType === 'function') {
          var closedCnt = 0, otherCnt = 0;
          uniqueItems.forEach(function (w) {
            var res = api.classifySyllableType(w);
            if (res && res.type === 'closed') closedCnt += 1;
            else otherCnt += 1;
          });
          if (closedCnt > 0 && otherCnt > 0) {
            headerA = 'Closed (Short Vowel)';
            headerB = 'Silent-e / Vowel Team';
            sortPrompt = 'Sort each word card by its vowel syllable pattern, then tap and blend.';
          }
        }
      }

      var cardsHtml = uniqueItems.length
        ? uniqueItems.map(function (it, idx) {
          return '<div class="ws-card" data-st-sort-card="' + (idx + 1) + '">'
            + '<span class="ws-num">#' + (idx + 1) + '</span>'
            + '<span class="ws-term">' + escSlipHtml(it) + '</span>'
            + '</div>';
        }).join('\n')
        : '<div class="ws-card"><span class="ws-term">Enter words or facts in Teacher Setup to print pocket-chart sort cards.</span></div>';

      return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
        + '<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n'
        + '<meta name="referrer" content="no-referrer">\n'
        + '<title>' + escSlipHtml(titleText) + ' — Pocket-Chart Word &amp; Fact Sort Kit</title>\n'
        + '<style>'
        + 'body{margin:0;padding:14px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1b2822;background:#f7f4ec;line-height:1.35;}'
        + '.sheet{max-width:860px;margin:0 auto;}'
        + 'h1{margin:0 0 4px;font-size:1.25rem;color:#164533;}'
        + '.meta{margin:0 0 12px;font-size:.84rem;color:#4f5c52;}'
        + '.hdr-row{display:grid;grid-template-columns:repeat(2,1fr);gap:12px;margin-bottom:14px;}'
        + '.ws-hdr{background:#eef6f1;border:3px dashed #1f5c43;border-radius:10px;padding:12px 14px;text-align:center;break-inside:avoid;page-break-inside:avoid;}'
        + '.ws-hdr-tag{display:block;font-size:.72rem;text-transform:uppercase;letter-spacing:.07em;font-weight:700;color:#1f5c43;margin-bottom:3px;}'
        + '.ws-hdr-title{display:block;font-size:1.22rem;font-weight:800;color:#164533;}'
        + '.ws-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;}'
        + '.ws-card{background:#fffdf9;border:2px dashed #5d6f64;border-radius:8px;padding:14px 10px;min-height:66px;display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative;break-inside:avoid;page-break-inside:avoid;}'
        + '.ws-num{position:absolute;top:5px;left:8px;font-size:.68rem;font-weight:700;color:#6c7b72;}'
        + '.ws-term{font-size:1.24rem;font-weight:700;color:#164533;text-align:center;word-break:break-word;}'
        + '.foot{margin:12px 0 0;font-size:.78rem;color:#4f5c52;}'
        + '@media print{body{background:#fff;padding:0;}.ws-hdr{border-color:#164533;}.ws-card{border-color:#555;}}'
        + '</style>\n</head>\n<body>\n<main class="sheet" data-st-word-sort-sheet="1" data-st-sort-subject="' + escSlipHtml(subj) + '">\n'
        + '<h1>' + escSlipHtml(titleText) + ' — Pocket-Chart Word &amp; Fact Sort Kit</h1>\n'
        + '<p class="meta">' + escSlipHtml(sortPrompt) + ' &middot; 2 Header Cards + ' + uniqueItems.length + (uniqueItems.length === 1 ? ' Sort Card' : ' Sort Cards') + ' &middot; Zero student names.</p>\n'
        + '<section class="hdr-row" data-st-sort-headers="1">\n'
        + '<div class="ws-hdr" data-st-sort-header="A"><span class="ws-hdr-tag">Category A Header (Cut)</span><span class="ws-hdr-title">' + escSlipHtml(headerA) + '</span></div>\n'
        + '<div class="ws-hdr" data-st-sort-header="B"><span class="ws-hdr-tag">Category B Header (Cut)</span><span class="ws-hdr-title">' + escSlipHtml(headerB) + '</span></div>\n'
        + '</section>\n'
        + '<section class="ws-grid" data-st-sort-cards="1">\n' + cardsHtml + '\n</section>\n'
        + '<p class="foot">Offline pocket-chart sorting kit &middot; Zero student PII.</p>\n'
        + '</main>\n</body>\n</html>';
    }
    window.__stBuildPrintableWordSortCardsHtml = buildPrintableWordSortCardsHtml;

    var wordSortBtn = document.getElementById('st-print-word-sort');
    if (!wordSortBtn) {
      var teacherActionsRowWs = document.querySelector('.st-teacher-actions');
      if (teacherActionsRowWs) {
        wordSortBtn = document.createElement('button');
        wordSortBtn.type = 'button';
        wordSortBtn.id = 'st-print-word-sort';
        wordSortBtn.className = 'btn';
        wordSortBtn.setAttribute('data-st-print-word-sort', '1');
        wordSortBtn.textContent = 'Print Word Sort Cards (.html)';
        teacherActionsRowWs.appendChild(wordSortBtn);
      }
    }
    if (wordSortBtn) {
      wordSortBtn.addEventListener('click', function () {
        var cfg = readConfigFromForm();
        if (!checkItems(cfg)) return;
        var slug = String(cfg.title || 'trail').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32) || 'trail';
        var fname = 'Packets-story-trail-word-sort-' + slug + '-' + todayIso() + '.html';
        var html = buildPrintableWordSortCardsHtml(cfg, typeof trail.getCurrentRun === 'function' ? trail.getCurrentRun() : null);
        var ok = downloadText(fname, html, 'text/html;charset=utf-8');
        setStatus(ok ? ('Saved printable pocket-chart word sort kit ' + fname + ' (zero student names).') : 'Download unavailable in this browser.');
      });
    }

    function buildPrintablePracticeLadderHtml(cfg, runObj) {
      var c = cfg && typeof cfg === 'object' ? cfg : readConfigFromForm();
      var r = runObj || (trail && typeof trail.getCurrentRun === 'function' ? trail.getCurrentRun() : null);
      var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'";
      var titleText = String(c.title || (r && r.title) || 'Story Trail Practice Sheet').trim() || 'Story Trail Practice Sheet';
      var subj = (c.subject === 'math' || c.subject === 'vocab') ? c.subject : 'phonics';
      var isMath = subj === 'math';
      var modeKey = isMath ? 'math' : 'literacy';
      var items = typeof api.lessonItems === 'function' ? api.lessonItems(subj, c.words || '') : [];

      function parseTriangleFact(expr) {
        var parsed = typeof api.parseMathFact === 'function' ? api.parseMathFact(expr) : null;
        if (parsed && typeof parsed.a === 'number' && typeof parsed.b === 'number' && typeof parsed.answer === 'number') {
          var op = parsed.op;
          if (op === '+') return { top: parsed.answer, left: parsed.a, right: parsed.b, sign: '+ / \u2212' };
          if (op === '-') return { top: parsed.a, left: parsed.b, right: parsed.answer, sign: '+ / \u2212' };
          if (op === '*' || op === '\u00D7' || op === 'x') return { top: parsed.answer, left: parsed.a, right: parsed.b, sign: '\u00D7 / \u00F7' };
          if ((op === '/' || op === '\u00F7') && parsed.b !== 0) return { top: parsed.a, left: parsed.b, right: parsed.answer, sign: '\u00D7 / \u00F7' };
        }
        var m = /^\s*(\d+)\s*([+\-*x×/÷-])\s*(\d+)\s*$/.exec(String(expr || ''));
        if (!m) return null;
        var a = Number(m[1]), op2 = m[2], b = Number(m[3]);
        if (op2 === '+') return { top: a + b, left: a, right: b, sign: '+ / \u2212' };
        if (op2 === '-' && a >= b) return { top: a, left: b, right: a - b, sign: '+ / \u2212' };
        if (op2 === '*' || op2 === 'x' || op2 === '\u00D7') return { top: a * b, left: a, right: b, sign: '\u00D7 / \u00F7' };
        if ((op2 === '/' || op2 === '\u00F7') && b > 0 && a % b === 0) return { top: a, left: b, right: a / b, sign: '\u00D7 / \u00F7' };
        return null;
      }

      var contentHtml = '';
      if (isMath) {
        var tris = [];
        for (var i = 0; i < 6; i++) {
          var rawFact = items[i] || '';
          var f = parseTriangleFact(rawFact);
          var topTxt = f ? String(f.top) : '?';
          var leftTxt = f ? String(f.left) : '?';
          var rightTxt = f ? String(f.right) : '?';
          var signTxt = f ? f.sign : '+ / \u2212';
          var ariaLbl = f
            ? ('Fact-family triangle ' + (i + 1) + ': whole ' + topTxt + ', parts ' + leftTxt + ' and ' + rightTxt)
            : ('Blank practice fact-family triangle ' + (i + 1));
          tris.push(
            '<article class="tri-card" data-st-fact-triangle="' + (i + 1) + '">'
            + '<svg class="tri-svg" viewBox="0 0 180 148" width="180" height="148" role="img" aria-label="' + escSlipHtml(ariaLbl) + '">'
            + '<polygon class="tri-poly" points="90,22 26,126 154,126" />'
            + '<circle class="tri-top-node" cx="90" cy="24" r="19" />'
            + '<circle class="tri-bot-node" cx="30" cy="124" r="18" />'
            + '<circle class="tri-bot-node" cx="150" cy="124" r="18" />'
            + '<text class="tri-num tri-top-txt" x="90" y="30" text-anchor="middle">' + escSlipHtml(topTxt) + '</text>'
            + '<text class="tri-num" x="30" y="130" text-anchor="middle">' + escSlipHtml(leftTxt) + '</text>'
            + '<text class="tri-num" x="150" y="130" text-anchor="middle">' + escSlipHtml(rightTxt) + '</text>'
            + '<text class="tri-sign" x="90" y="92" text-anchor="middle">' + escSlipHtml(signTxt) + '</text>'
            + '</svg>'
            + '<div class="tri-lines"><span>____ &nbsp;&#9675;&nbsp; ____ &nbsp;=&nbsp; ____</span><span>____ &nbsp;&#9675;&nbsp; ____ &nbsp;=&nbsp; ____</span></div>'
            + '</article>'
          );
        }
        contentHtml = '<section class="tri-grid" data-st-triangles-grid="1">\n' + tris.join('\n') + '\n</section>';
      } else {
        var rungs = items.length ? items.slice(0, 6) : ['Word 1', 'Word 2', 'Word 3', 'Word 4'];
        var rungsHtml = rungs.map(function (w, idx) {
          return '<article class="ldr-rung" data-st-ladder-rung="' + (idx + 1) + '">'
            + '<div class="ldr-step"><span class="ldr-num">Rung ' + (idx + 1) + '</span><span class="ldr-word">' + escSlipHtml(w) + '</span></div>'
            + '<div class="ldr-syl"><span class="ldr-syl-lbl">Syllables</span><span class="ldr-syl-box" aria-hidden="true"></span></div>'
            + '<div class="ldr-sent"><span class="ldr-sent-lbl">Use it in a sentence:</span><span class="ldr-line"></span></div>'
            + '</article>';
        }).join('\n');
        contentHtml = '<section class="ldr-stack" data-st-word-ladder="1">\n' + rungsHtml + '\n</section>';
      }

      return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
        + '<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n'
        + '<meta name="referrer" content="no-referrer">\n'
        + '<title>' + escSlipHtml(titleText) + ' — ' + (isMath ? 'Fact-Family Practice Triangles' : 'Climb-the-Word-Ladder') + '</title>\n'
        + '<style>'
        + 'body{margin:0;padding:14px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1b2822;background:#f7f4ec;line-height:1.35;}'
        + '.sheet{max-width:860px;margin:0 auto;background:#fffdf9;border:2px solid #1f5c43;border-radius:12px;padding:16px 20px;}'
        + '.kicker{margin:0;font-size:.74rem;text-transform:uppercase;letter-spacing:.07em;color:#1f5c43;font-weight:700;}'
        + 'h1{margin:4px 0 4px;font-size:1.28rem;color:#164533;}'
        + '.meta{margin:0 0 12px;font-size:.84rem;color:#4f5c52;}'
        + '.ldr-stack{display:flex;flex-direction:column;gap:10px;}'
        + '.ldr-rung{display:grid;grid-template-columns:170px 84px 1fr;gap:10px;align-items:center;background:#fff;border:2px solid #1f5c43;border-radius:10px;padding:10px 12px;break-inside:avoid;page-break-inside:avoid;}'
        + '.ldr-step{background:#eef6f1;border:1px dashed #1f5c43;border-radius:8px;padding:8px 10px;text-align:center;}'
        + '.ldr-num{display:block;font-size:.68rem;text-transform:uppercase;letter-spacing:.05em;font-weight:700;color:#4f5c52;}'
        + '.ldr-word{display:block;font-size:1.2rem;font-weight:800;color:#164533;}'
        + '.ldr-syl{text-align:center;}'
        + '.ldr-syl-lbl{display:block;font-size:.7rem;font-weight:700;color:#4f5c52;margin-bottom:4px;}'
        + '.ldr-syl-box{display:inline-block;width:36px;height:36px;border:2px solid #4f5c52;border-radius:6px;background:#fff;}'
        + '.ldr-sent{display:flex;flex-direction:column;gap:14px;}'
        + '.ldr-sent-lbl{font-size:.74rem;font-weight:700;color:#4f5c52;}'
        + '.ldr-line{display:block;border-bottom:2px solid #6c7b72;height:14px;}'
        + '.tri-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;}'
        + '.tri-card{background:#fff;border:1.5px solid #8ea096;border-radius:10px;padding:8px 10px;text-align:center;break-inside:avoid;page-break-inside:avoid;}'
        + '.tri-svg{display:block;margin:0 auto;width:100%;max-width:180px;height:auto;}'
        + '.tri-poly{fill:#f7f4ec;stroke:#1f5c43;stroke-width:2.5;stroke-linejoin:round;}'
        + '.tri-top-node{fill:#1f5c43;stroke:#164533;stroke-width:2;}'
        + '.tri-bot-node{fill:#fff;stroke:#1f5c43;stroke-width:2.2;}'
        + '.tri-num{font-family:system-ui,sans-serif;font-size:16px;font-weight:800;fill:#164533;}'
        + '.tri-top-txt{fill:#fff;}'
        + '.tri-sign{font-family:system-ui,sans-serif;font-size:13px;font-weight:700;fill:#4f5c52;}'
        + '.tri-lines{display:flex;flex-direction:column;gap:6px;margin-top:6px;font-size:.8rem;color:#4f5c52;}'
        + '.foot{margin:12px 0 0;font-size:.76rem;color:#4f5c52;}'
        + '@media print{body{background:#fff;padding:0;}.sheet{border-color:#164533;padding:10px 14px;}.ldr-rung,.tri-card{border-color:#444;}}'
        + '</style>\n</head>\n<body>\n<main class="sheet" data-st-practice-ladder="1" data-st-ladder-mode="' + modeKey + '">\n'
        + '<p class="kicker">Wordwright&rsquo;s Cottage &amp; Story Trail &middot; Hands-On Desk Practice</p>\n'
        + '<h1>' + escSlipHtml(titleText) + ' — ' + (isMath ? 'Fact-Family Practice Triangles' : 'Climb-the-Word-Ladder') + '</h1>\n'
        + '<p class="meta">' + (isMath ? 'Top circle = whole/product &middot; Bottom circles = parts/factors &middot; Write 2 inverse equations below each triangle.' : 'Read each stepping-stone word, count its syllables, and write a sentence to climb the ladder!') + ' &middot; Zero student names.</p>\n'
        + contentHtml + '\n'
        + '<p class="foot">Offline 1-page desk practice sheet &middot; Zero student PII.</p>\n'
        + '</main>\n</body>\n</html>';
    }
    window.__stBuildPrintablePracticeLadderHtml = buildPrintablePracticeLadderHtml;

    var ladderBtn = document.getElementById('st-print-ladder');
    if (!ladderBtn) {
      var teacherActionsRowLdr = document.querySelector('.st-teacher-actions');
      if (teacherActionsRowLdr) {
        ladderBtn = document.createElement('button');
        ladderBtn.type = 'button';
        ladderBtn.id = 'st-print-ladder';
        ladderBtn.className = 'btn';
        ladderBtn.setAttribute('data-st-print-ladder', '1');
        ladderBtn.textContent = 'Print Ladder / Triangles (.html)';
        teacherActionsRowLdr.appendChild(ladderBtn);
      }
    }
    if (ladderBtn) {
      ladderBtn.addEventListener('click', function () {
        var cfg = readConfigFromForm();
        if (!checkItems(cfg)) return;
        var slug = String(cfg.title || 'trail').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32) || 'trail';
        var fname = 'Packets-story-trail-ladder-' + slug + '-' + todayIso() + '.html';
        var html = buildPrintablePracticeLadderHtml(cfg, typeof trail.getCurrentRun === 'function' ? trail.getCurrentRun() : null);
        var ok = downloadText(fname, html, 'text/html;charset=utf-8');
        setStatus(ok ? ('Saved printable ladder / triangles sheet ' + fname + ' (zero student names).') : 'Download unavailable in this browser.');
      });
    }

    var teacherSetupRoot = document.getElementById('st-teacher-setup');
    if (teacherSetupRoot && !teacherSetupRoot.querySelector('[data-st-grade-quickstart="1"]')) {
      var qsBar = document.createElement('div');
      qsBar.className = 'st-qs-bar';
      qsBar.setAttribute('data-st-grade-quickstart', '1');
      qsBar.setAttribute('role', 'group');
      qsBar.setAttribute('aria-label', '10-second grade-band quick-start presets');
      var qsLabel = document.createElement('span');
      qsLabel.className = 'st-qs-label';
      qsLabel.textContent = '10-Second Grade-Band Quick-Start:';
      qsBar.appendChild(qsLabel);
      var GRADE_BANDS = [
        { id: 'k1-phonics', label: 'K–1 Phonics', preset: 'cvc', udl: { readAloud: true, slowAudio: true, vowelTint: true, audioRate: 0.8 } },
        { id: 'g23-fluency', label: '2–3 Fluency & Roots', preset: 'morphology', udl: { readAloud: true, slowAudio: false, audioRate: 1 } },
        { id: 'g12-math', label: '1–2 Add & Sub', preset: 'make10', udl: { readAloud: true, cpaFade: false } },
        { id: 'g34-math', label: '3–4 Mult, Div & Fractions', preset: 'timesTables', udl: { readAloud: true, cpaFade: true } },
      ];
      var qsBtns = [];
      GRADE_BANDS.forEach(function (band) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn btn-small st-qs-btn';
        b.setAttribute('data-st-qs-band', band.id);
        b.setAttribute('aria-pressed', 'false');
        b.textContent = band.label;
        b.addEventListener('click', function () {
          applyPresetKey(band.preset);
          if (trail && typeof trail.setUdlPrefs === 'function' && band.udl) {
            trail.setUdlPrefs(band.udl);
          }
          qsBtns.forEach(function (other) {
            other.setAttribute('aria-pressed', other === b ? 'true' : 'false');
          });
          setStatus('Loaded ' + band.label + ' quick-start preset with recommended UDL defaults.');
        });
        qsBtns.push(b);
        qsBar.appendChild(b);
      });
      var firstStep = teacherSetupRoot.querySelector('.st-setup-step');
      if (firstStep && firstStep.parentNode) {
        firstStep.parentNode.insertBefore(qsBar, firstStep);
      } else {
        teacherSetupRoot.appendChild(qsBar);
      }
    }

    var teacherActionsContainer = document.querySelector('.st-teacher-actions');
    if (teacherActionsContainer && !teacherActionsContainer.querySelector('[data-st-setup-print-groups="1"]')) {
      var printablesDrawer = document.createElement('details');
      printablesDrawer.className = 'st-printables-drawer';
      printablesDrawer.setAttribute('data-st-printables-drawer', '1');
      var printablesSummary = document.createElement('summary');
      printablesSummary.className = 'st-printables-summary';
      printablesSummary.textContent = 'Classroom Printables & Centers (10)';
      printablesDrawer.appendChild(printablesSummary);

      var setupPrintGroups = document.createElement('div');
      setupPrintGroups.className = 'st-action-groups';
      setupPrintGroups.setAttribute('data-st-setup-print-groups', '1');
      function makeSetupGroup(key, title, buttons) {
        var grp = document.createElement('div');
        grp.className = 'st-action-group';
        grp.setAttribute('data-st-setup-group', key);
        var lbl = document.createElement('span');
        lbl.className = 'st-action-group-title';
        lbl.textContent = title;
        var row = document.createElement('div');
        row.className = 'st-action-group-btns';
        buttons.forEach(function (b) {
          if (b) row.appendChild(b);
        });
        grp.appendChild(lbl);
        grp.appendChild(row);
        return grp;
      }
      var planningBtns = [stationSlipBtn, weeklyPlanBtn, soundWallPosterBtn, soundBoxMatBtn].filter(Boolean);
      var centerBtns = [flashcardsSlipBtn, wordRingBtn, practiceBingoBtn, rollReadBtn, wordSortBtn, ladderBtn].filter(Boolean);
      if (planningBtns.length) {
        setupPrintGroups.appendChild(makeSetupGroup('planning', 'Planning & Desk Reference', planningBtns));
      }
      if (centerBtns.length) {
        setupPrintGroups.appendChild(makeSetupGroup('centers', 'Centers & Take-Home Practice', centerBtns));
      }
      if (setupPrintGroups.childNodes.length) {
        printablesDrawer.appendChild(setupPrintGroups);
        teacherActionsContainer.appendChild(printablesDrawer);
      }
    }

    var VALID_SETUP_COMPANIONS = { pip: 1, fern: 1, moss: 1, ember: 1 };
    function stripUnsafeChars(s, maxLen) {
      return String(s == null ? '' : s).replace(/[<>]/g, '').trim().slice(0, maxLen);
    }
    function encodeStoryTrailSetupCode(cfg) {
      var c = cfg && typeof cfg === 'object' ? cfg : readConfigFromForm();
      var subj = (c.subject === 'math' || c.subject === 'vocab') ? c.subject : 'phonics';
      var compRaw = String(c.companion || (trail && typeof trail.getCottageState === 'function' && trail.getCottageState().companion) || 'pip').toLowerCase();
      var comp = VALID_SETUP_COMPANIONS[compRaw] ? compRaw : 'pip';
      var rawUdl = (c.defaultUdl && typeof c.defaultUdl === 'object')
        ? c.defaultUdl
        : (trail && typeof trail.getUdlPrefs === 'function' ? trail.getUdlPrefs() : {});
      var udlOut = {};
      ['readAloud', 'slowAudio', 'calm', 'duskMode', 'largePrint', 'textSpacing', 'reducedMotion', 'focusGuide', 'vowelTint', 'switchScan', 'cpaFade'].forEach(function (k) {
        if (rawUdl && rawUdl[k]) udlOut[k] = true;
      });
      if (rawUdl && typeof rawUdl.autoWord === 'boolean') udlOut.autoWord = rawUdl.autoWord;
      if (rawUdl && (rawUdl.audioRate === 0.75 || rawUdl.audioRate === 0.8 || rawUdl.audioRate === 1 || rawUdl.audioRate === 1.15) && rawUdl.audioRate !== 1) {
        udlOut.audioRate = rawUdl.audioRate;
      }
      if (rawUdl && (rawUdl.readFont === 'serif' || rawUdl.readFont === 'friendly')) {
        udlOut.readFont = rawUdl.readFont;
      }
      var lt = String(c.listening || '');
      if (lt.indexOf('custom-') === 0) lt = '';
      var payload = {
        v: 1,
        s: subj,
        t: stripUnsafeChars(c.title || 'Trail Errand', 64),
        w: stripUnsafeChars(c.words || '', 1200),
        sd: stripUnsafeChars(c.seed || 'wordwright-1', 40),
        c: comp,
      };
      if (c.story) payload.st = stripUnsafeChars(api.storyChoice(c.story), 24);
      if (c.soundBook) payload.sb = stripUnsafeChars(api.soundBookChoice(c.soundBook), 24);
      if (lt) payload.lt = stripUnsafeChars(lt, 32);
      if (c.classicMechanics) payload.cm = true;
      if (c.hideCozyGarden) payload.hcg = true;
      if (Object.keys(udlOut).length) payload.u = udlOut;
      var json = JSON.stringify(payload);
      var b64 = window.btoa(unescape(encodeURIComponent(json))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      return 'ST1:' + b64;
    }
    function decodeStoryTrailSetupCode(rawCode) {
      if (typeof rawCode !== 'string') return null;
      var trimmed = rawCode.trim();
      if (!trimmed || trimmed.length > 4096 || trimmed.indexOf('ST1:') !== 0) return null;
      var body = trimmed.slice(4);
      if (!/^[A-Za-z0-9_-]+$/.test(body)) return null;
      var padded = body.replace(/-/g, '+').replace(/_/g, '/');
      while (padded.length % 4) padded += '=';
      var json;
      try {
        json = decodeURIComponent(escape(window.atob(padded)));
      } catch (_) {
        return null;
      }
      if (!json || json.length > 4096 || /<script|javascript:/i.test(json)) return null;
      var obj;
      try { obj = JSON.parse(json); } catch (_) { return null; }
      if (!obj || typeof obj !== 'object' || Array.isArray(obj) || obj.v !== 1) return null;
      var subj = (obj.s === 'math' || obj.s === 'vocab') ? obj.s : (obj.s === 'phonics' ? 'phonics' : '');
      if (!subj) return null;
      var words = stripUnsafeChars(obj.w, 1200);
      if (!words || (typeof api.lessonItems === 'function' && !api.lessonItems(subj, words).length)) return null;
      var compRaw = String(obj.c || 'pip').toLowerCase();
      var comp = VALID_SETUP_COMPANIONS[compRaw] ? compRaw : 'pip';
      var udlIn = (obj.u && typeof obj.u === 'object' && !Array.isArray(obj.u)) ? obj.u : {};
      var udlOut = {};
      ['readAloud', 'slowAudio', 'calm', 'duskMode', 'largePrint', 'textSpacing', 'reducedMotion', 'focusGuide', 'vowelTint', 'switchScan', 'cpaFade'].forEach(function (k) {
        if (typeof udlIn[k] === 'boolean') udlOut[k] = udlIn[k];
      });
      if (typeof udlIn.autoWord === 'boolean') udlOut.autoWord = udlIn.autoWord;
      var rNum = Number(udlIn.audioRate);
      if (rNum === 0.75 || rNum === 0.8 || rNum === 1 || rNum === 1.15) udlOut.audioRate = rNum;
      if (udlIn.readFont === 'sans' || udlIn.readFont === 'serif' || udlIn.readFont === 'friendly') udlOut.readFont = udlIn.readFont;
      var lt = stripUnsafeChars(obj.lt || '', 32);
      if (lt.indexOf('custom-') === 0) lt = '';
      return {
        subject: subj,
        title: stripUnsafeChars(obj.t || 'Trail Errand', 64) || 'Trail Errand',
        words: words,
        seed: stripUnsafeChars(obj.sd || 'wordwright-1', 40) || 'wordwright-1',
        companion: comp,
        story: obj.st ? api.storyChoice(stripUnsafeChars(obj.st, 24)) : '',
        soundBook: obj.sb ? api.soundBookChoice(stripUnsafeChars(obj.sb, 24)) : '',
        listening: lt,
        classicMechanics: !!obj.cm,
        hideCozyGarden: !!obj.hcg,
        defaultUdl: udlOut,
      };
    }
    window.__stEncodeSetupCode = encodeStoryTrailSetupCode;
    window.__stDecodeSetupCode = decodeStoryTrailSetupCode;

    var setupCodeRow = document.getElementById('st-setup-code-row');
    if (!setupCodeRow) {
      var actionsParent = document.querySelector('.st-teacher-actions');
      if (actionsParent && actionsParent.parentNode) {
        setupCodeRow = document.createElement('div');
        setupCodeRow.id = 'st-setup-code-row';
        setupCodeRow.className = 'btn-row st-setup-code-row';
        setupCodeRow.setAttribute('data-st-setup-code-bar', '1');
        var codeInput = document.createElement('input');
        codeInput.type = 'text';
        codeInput.id = 'st-setup-code-input';
        codeInput.className = 'st-setup-code-input';
        codeInput.placeholder = 'Paste ST1:... setup code';
        codeInput.setAttribute('aria-label', 'Story Trail setup share code');
        codeInput.setAttribute('data-st-setup-code-input', '1');
        var copyCodeBtn = document.createElement('button');
        copyCodeBtn.type = 'button';
        copyCodeBtn.id = 'st-copy-setup-code';
        copyCodeBtn.className = 'btn btn-small';
        copyCodeBtn.setAttribute('data-st-copy-setup-code', '1');
        copyCodeBtn.textContent = 'Copy Setup Code';
        var importCodeBtn = document.createElement('button');
        importCodeBtn.type = 'button';
        importCodeBtn.id = 'st-import-setup-code';
        importCodeBtn.className = 'btn btn-small';
        importCodeBtn.setAttribute('data-st-import-setup-code', '1');
        importCodeBtn.textContent = 'Import Setup Code';
        setupCodeRow.appendChild(copyCodeBtn);
        setupCodeRow.appendChild(codeInput);
        setupCodeRow.appendChild(importCodeBtn);
        var transfer = document.getElementById('st-transfer-setup');
        if (transfer) {
          codeInput.setAttribute('aria-describedby', 'st-setup-code-hint');
          transfer.appendChild(setupCodeRow);
        } else actionsParent.parentNode.insertBefore(setupCodeRow, actionsParent.nextSibling);

        copyCodeBtn.addEventListener('click', function () {
          var cfg = readConfigFromForm();
          if (!checkItems(cfg)) return;
          if (typeof trail.getUdlPrefs === 'function') cfg.defaultUdl = trail.getUdlPrefs();
          var code = encodeStoryTrailSetupCode(cfg);
          codeInput.value = code;
          copyCodeBtn.setAttribute('data-st-last-setup-code', code);
          var ok = copyTextOffline(code);
          setStatus(ok ? 'Copied zero-PII Story Trail setup code (ST1:...).' : 'Generated setup code in the box — select and copy it.');
        });

        importCodeBtn.addEventListener('click', function () {
          var raw = String(codeInput.value || '').trim();
          var decoded = decodeStoryTrailSetupCode(raw);
          if (!decoded) {
            setStatus('Invalid Story Trail setup code. Paste a valid ST1:... code.');
            return;
          }
          if (subjectEl) subjectEl.value = decoded.subject;
          if (titleEl) titleEl.value = decoded.title;
          if (wordsEl) wordsEl.value = decoded.words;
          if (seedEl) seedEl.value = decoded.seed;
          chooseStory(decoded.story);
          if (soundBookEl) soundBookEl.value = decoded.soundBook || '';
          setListeningChoice(normalizeListeningChoice(decoded.listening, null, []));
          if (classicMechEl) classicMechEl.checked = !!decoded.classicMechanics;
          if (cozyGardenToggleEl) cozyGardenToggleEl.checked = !decoded.hideCozyGarden;
          if (trail && typeof trail.setUdlPrefs === 'function' && decoded.defaultUdl && Object.keys(decoded.defaultUdl).length) {
            trail.setUdlPrefs(decoded.defaultUdl);
            if (typeof syncStep3UdlSelects === 'function') syncStep3UdlSelects();
          }
          markStarter();
          applyForm();
          updateWordCount();
          updateExportSummary();
          setStatus('Imported Story Trail setup "' + decoded.title + '" from setup code.');
        });
      }
    }
    if (cozyGardenToggleEl) {
      cozyGardenToggleEl.addEventListener('change', function () {
        applyForm();
        updateExportSummary();
        setStatus(cozyGardenToggleEl.checked ? 'Cozy Garden & Notice Board enabled for students.' : 'Distraction-free mode: Cozy Garden & Notice Board hidden.');
      });
    }

    if (postcardBtn) {
      postcardBtn.addEventListener('click', function () {
        var name = 'Packets-cottage-postcard-' + todayIso() + '.html';
        var ok = downloadText(name, trail.getPostcardHtml(), 'text/html;charset=utf-8');
        setStatus(ok ? ('Saved printable keepsake ' + name + '.') : 'Download unavailable in this browser.');
      });
    }

    if (passportBtn) {
      passportBtn.addEventListener('click', function () {
        if (typeof api.buildValleyPassportHtml !== 'function') {
          setStatus('Valley Explorer Passport printable is unavailable in this browser.');
          return;
        }
        var name = 'Packets-valley-passport.html';
        var state = trail.getCottageState();
        var current = typeof trail.getCurrentRun === 'function' ? trail.getCurrentRun() : null;
        var ok = downloadText(name, api.buildValleyPassportHtml(state, current, document), 'text/html;charset=utf-8');
        setStatus(ok ? ('Saved printable Valley Explorer Passport ' + name + ' (no student name included).') : 'Download unavailable in this browser.');
      });
    }

    if (paperBtn && paperChoice) {
      paperBtn.addEventListener('click', function () {
        var kind = paperChoice.value;
        var cfg = readConfigFromForm();
        if ((kind === 'lesson' || kind === 'story') && !checkItems(cfg)) return;
        var state = trail.getCottageState();
        var current = api.createStoryRun(Object.assign({},cfg,{unlockedIds:state.unlockedIds, previousRoute:state.lastRoute}));
        var words = kind === 'lesson' ? current.words : null;
        var cards = kind === 'sounds' || kind === 'lesson';
        var pencil = kind.indexOf('pencil-')===0 && api.soundBookChoice(kind.slice(7));
        var file = kind === 'activities' ? api.buildStudioSheetsHtml(document) :
          kind === 'settings' ? api.buildSettingBoardHtml(document) : pencil ? api.buildSoundStoriesHtml(pencil,document) :
          cards ? api.buildSoundCardsHtml(document,words) : api.buildStoryReaderHtml(current,state,document,kind === 'worlds' ? 'worlds' : kind === 'stories');
        if (!file) {
          setStatus('No sound cards match these words. Choose the full deck or enter a recorded word.');
          return;
        }
        var name = 'Packets-' + (kind === 'activities' ? 'creative-activities' :
          kind === 'settings' ? 'story-choices' : kind === 'worlds' ? 'eight-adventures' :
          pencil ? 'sound-stories-' + pencil : cards ? 'sound-cards' : 'read-and-retell') + '-' + todayIso() + '.html';
        var ok = downloadText(name,file,'text/html;charset=utf-8');
        setStatus(ok ? 'Saved ' + name + '. Open it in your browser to print.' : 'Download unavailable in this browser.');
      });
    }

    if (worksheetBtn) {
      worksheetBtn.addEventListener('click', function () {
        var cfg = readConfigFromForm();
        if (!checkItems(cfg)) return;
        var name = 'Packets-trail-worksheet-' + todayIso() + '.html';
        var state = trail.getCottageState();
        var current = api.createStoryRun(Object.assign({}, cfg, { unlockedIds: state.unlockedIds, previousRoute: state.lastRoute }));
        var ok = downloadText(name, api.buildTrailWorksheetHtml(current, state, document), 'text/html;charset=utf-8');
        setStatus(ok ? ('Saved printable trail map & cards ' + name + '.') : 'Download unavailable in this browser.');
      });
    }

    if (flashcardsBtn) {
      flashcardsBtn.addEventListener('click', function () {
        if (typeof api.buildPrintableFlashcardsHtml !== 'function') return;
        var cfg = readConfigFromForm();
        if (!checkItems(cfg)) return;
        var slug = String(cfg.title || 'trail').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 36) || 'trail';
        var name = 'Packets-study-flashcards-' + slug + '-' + todayIso() + '.html';
        var state = trail.getCottageState();
        var current = api.createStoryRun(Object.assign({}, cfg, { unlockedIds: state.unlockedIds, previousRoute: state.lastRoute }));
        var html = api.buildPrintableFlashcardsHtml(current, document, { homeLang: cfg.homeLang });
        var ok = html && downloadText(name, html, 'text/html;charset=utf-8');
        setStatus(ok ? ('Saved printable cut-out flashcards ' + name + '.') : 'Download unavailable in this browser.');
      });
    }

    if (bingoBtn) {
      bingoBtn.addEventListener('click', function () {
        if (typeof api.buildPrintableBingoHtml !== 'function') return;
        var cfg = readConfigFromForm();
        if (!checkItems(cfg)) return;
        var slug = String(cfg.title || 'trail').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 36) || 'trail';
        var name = 'Packets-partner-bingo-' + slug + '-' + todayIso() + '.html';
        var state = trail.getCottageState();
        var current = api.createStoryRun(Object.assign({}, cfg, { unlockedIds: state.unlockedIds, previousRoute: state.lastRoute }));
        var html = api.buildPrintableBingoHtml(current, document, { homeLang: cfg.homeLang });
        var ok = html && downloadText(name, html, 'text/html;charset=utf-8');
        setStatus(ok ? ('Saved printable Partner Study Bingo ' + name + '.') : 'Download unavailable in this browser.');
      });
    }

    if (wordSearchBtn) {
      wordSearchBtn.addEventListener('click', function () {
        if (typeof api.buildPrintableWordSearchHtml !== 'function') return;
        var cfg = readConfigFromForm();
        if (!checkItems(cfg)) return;
        var slug = String(cfg.title || 'trail').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 36) || 'trail';
        var name = 'Packets-word-search-' + slug + '-' + todayIso() + '.html';
        var state = trail.getCottageState();
        var current = api.createStoryRun(Object.assign({}, cfg, { unlockedIds: state.unlockedIds, previousRoute: state.lastRoute }));
        var html = api.buildPrintableWordSearchHtml(current, document, { homeLang: cfg.homeLang });
        var ok = html && downloadText(name, html, 'text/html;charset=utf-8');
        setStatus(ok ? ('Saved printable Word Search ' + name + '.') : 'Download unavailable in this browser.');
      });
    }

    if (stationPackBtn) {
      stationPackBtn.addEventListener('click', function () {
        if (typeof api.buildPrintableStationPackHtml !== 'function') return;
        var cfg = readConfigFromForm();
        if (!checkItems(cfg)) return;
        var slug = String(cfg.title || 'trail').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 36) || 'trail';
        var name = 'Packets-3in1-station-pack-' + slug + '-' + todayIso() + '.html';
        var state = trail.getCottageState();
        var current = api.createStoryRun(Object.assign({}, cfg, { unlockedIds: state.unlockedIds, previousRoute: state.lastRoute }));
        var html = api.buildPrintableStationPackHtml(current, document, { homeLang: cfg.homeLang });
        var ok = html && downloadText(name, html, 'text/html;charset=utf-8');
        setStatus(ok ? ('Saved 3-in-1 Study Station Packet ' + name + '.') : 'Download unavailable in this browser.');
      });
    }

    if (familyCardBtn) {
      familyCardBtn.addEventListener('click', function () {
        if (typeof api.buildFamilyCardHtml !== 'function') return;
        var cfg = readConfigFromForm();
        if (!checkItems(cfg)) return;
        var slug = String(cfg.title || 'trail').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 36) || 'trail';
        var name = 'Packets-family-card-' + slug + '-' + todayIso() + '.html';
        var state = trail.getCottageState();
        var current = api.createStoryRun(Object.assign({}, cfg, { unlockedIds: state.unlockedIds, previousRoute: state.lastRoute }));
        var ok = downloadText(name, api.buildFamilyCardHtml(current, state), 'text/html;charset=utf-8');
        setStatus(ok ? ('Saved printable family at-home card ' + name + '.') : 'Download unavailable in this browser.');
      });
    }

    if (bilingualNoteBtn) {
      bilingualNoteBtn.addEventListener('click', function () {
        if (typeof api.buildBilingualCaregiverNoteHtml !== 'function') return;
        var cfg = readConfigFromForm();
        if (!checkItems(cfg)) return;
        var slug = String(cfg.title || 'trail').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 36) || 'trail';
        var name = 'Packets-bilingual-family-note-' + slug + '-' + todayIso() + '.html';
        var state = trail.getCottageState();
        var current = api.createStoryRun(Object.assign({}, cfg, { unlockedIds: state.unlockedIds, previousRoute: state.lastRoute }));
        var ok = downloadText(name, api.buildBilingualCaregiverNoteHtml(current, state), 'text/html;charset=utf-8');
        setStatus(ok ? ('Saved printable bilingual EN/ES family note ' + name + '.') : 'Download unavailable in this browser.');
      });
    }

    if (weekStripBtn) {
      weekStripBtn.addEventListener('click', function () {
        if (typeof api.buildWeekStripHtml !== 'function') return;
        var cfg = readConfigFromForm();
        if (!checkItems(cfg)) return;
        var slug = String(cfg.title || 'trail').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 36) || 'trail';
        var name = 'Packets-week-strip-' + slug + '-' + todayIso() + '.html';
        var state = trail.getCottageState();
        var ok = downloadText(name, api.buildWeekStripHtml(cfg, state), 'text/html;charset=utf-8');
        setStatus(ok ? ('Saved printable 5-day week strip ' + name + '.') : 'Download unavailable in this browser.');
      });
    }

    if (certBtn) {
      certBtn.addEventListener('click', function () {
        if (typeof trail.getCertificateHtml !== 'function') return;
        var name = 'Packets-trail-certificate-' + todayIso() + '.html';
        var ok = downloadText(name, trail.getCertificateHtml(), 'text/html;charset=utf-8');
        setStatus(ok ? ('Saved printable trail certificate ' + name + ' (no student name included).') : 'Download unavailable in this browser.');
      });
    }

    if (prepBtn) {
      prepBtn.addEventListener('click', function () {
        if (typeof api.buildTeacherPrepHtml !== 'function') return;
        var cfg = readConfigFromForm();
        if (!checkItems(cfg)) return;
        var state = trail.getCottageState();
        var current = api.createStoryRun(Object.assign({}, cfg, { unlockedIds: state.unlockedIds, previousRoute: state.lastRoute }));
        var diagNode = previewBody && previewBody.querySelector('[data-st-diag="1"]');
        var slug = String(cfg.title || 'trail').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 36) || 'trail';
        var name = 'Packets-teacher-prep-' + slug + '-' + todayIso() + '.html';
        var html = api.buildTeacherPrepHtml(current, { soundBook: soundBookEl && soundBookEl.value, listening: listeningEl && listeningEl.value, diagText: diagNode ? diagNode.textContent : '' });
        var ok = downloadText(name, html, 'text/html;charset=utf-8');
        setStatus(ok ? ('Saved printable prep sheet ' + name + '.') : 'Download unavailable in this browser.');
      });
    }

    if (quickStartBtn) {
      quickStartBtn.addEventListener('click', function () {
        var name = 'Packets-story-trail-quickstart-' + todayIso() + '.html';
        var ok = downloadText(name, buildTeacherQuickStartHtml(), 'text/html;charset=utf-8');
        setStatus(ok ? ('Saved printable quick-start card ' + name + '.') : 'Download unavailable in this browser.');
      });
    }

    if (backupBtn) {
      backupBtn.addEventListener('click', function () {
        if (typeof trail.exportBackupJson !== 'function') return;
        var name = 'Packets-cottage-backup-' + todayIso() + '.json';
        var ok = downloadText(name, trail.exportBackupJson(), 'application/json;charset=utf-8');
        setStatus(ok ? ('Saved cottage backup ' + name + '.') : 'Download unavailable in this browser.');
      });
    }

    if (importInput) {
      importInput.addEventListener('change', function () {
        var file = importInput.files && importInput.files[0];
        if (!file) return;
        if (file.size > MAX_IMPORT_BYTES) {
          setStatus('File is over 2 MB. Choose a single Packet results (.json) file.');
          importInput.value = '';
          return;
        }
        var handleText = function (txt) {
          var res = trail.importResultJson(txt);
          if (res && res.ok) {
            setStatus('Imported "' + res.title + '"! Place your new ' + res.item.name + ' souvenir.');
          } else {
            setStatus('Could not import that file. Choose a valid AlloFlow Packet results (.json) file.');
          }
          importInput.value = '';
        };
        if (typeof file.text === 'function') {
          file.text().then(handleText, function () { setStatus('Could not read file.'); importInput.value = ''; });
        } else if (typeof FileReader === 'function') {
          var fr = new FileReader();
          fr.onload = function () { handleText(String(fr.result || '')); };
          fr.onerror = function () { setStatus('Could not read file.'); importInput.value = ''; };
          fr.readAsText(file);
        }
      });
    }

    if (importBackupInput) {
      importBackupInput.addEventListener('change', function () {
        var file = importBackupInput.files && importBackupInput.files[0];
        if (!file) return;
        if (file.size > (api.MAX_BACKUP_BYTES || 2 * 1024 * 1024)) {
          setStatus('File is over 2 MB. Choose a Cottage Backup (.json) file.');
          importBackupInput.value = '';
          return;
        }
        var handleBackup = function (txt) {
          var res = typeof trail.importBackupJson === 'function' ? trail.importBackupJson(txt) : null;
          if (res && res.ok) {
            renderPreviewStops(trail.getCurrentRun());
            var memCount = res.cottage.memories ? Object.keys(res.cottage.memories).length : 0;
            var dimCount = Array.isArray(res.cottage.dimmedIds) ? res.cottage.dimmedIds.length : 0;
            var readCount = Array.isArray(res.cottage.completedStories) ? res.cottage.completedStories.length : 0;
            var extras = [];
            if (memCount) extras.push(memCount + ' saved memor' + (memCount === 1 ? 'y' : 'ies'));
            if (dimCount) extras.push(dimCount + ' dimmed light' + (dimCount === 1 ? '' : 's'));
            if (readCount) extras.push(readCount + ' completed reading activit' + (readCount === 1 ? 'y' : 'ies'));
            setStatus('Restored cottage backup (Day ' + res.cottage.day + ', ' + Object.keys(res.cottage.placed || {}).length + ' placed piece(s)' + (extras.length ? (', ' + extras.join(', ')) : '') + ').');
          } else {
            setStatus('Could not restore that file. Choose a valid Cottage Backup (.json) file.');
          }
          importBackupInput.value = '';
        };
        if (typeof file.text === 'function') {
          file.text().then(handleBackup, function () { setStatus('Could not read file.'); importBackupInput.value = ''; });
        } else if (typeof FileReader === 'function') {
          var frb = new FileReader();
          frb.onload = function () { handleBackup(String(frb.result || '')); };
          frb.onerror = function () { setStatus('Could not read file.'); importBackupInput.value = ''; };
          frb.readAsText(file);
        }
      });
    }

    if (rollupBackupsInput && typeof api.summarizeClassBackups === 'function') {
      rollupBackupsInput.addEventListener('change', function () {
        var files = rollupBackupsInput.files ? Array.prototype.slice.call(rollupBackupsInput.files, 0, 35) : [];
        if (!files.length) return;
        var maxBytes = api.MAX_BACKUP_BYTES || (2 * 1024 * 1024);
        var readOne = function (file) {
          if (!file || file.size > maxBytes) return Promise.resolve(null);
          if (typeof file.text === 'function') return file.text().catch(function () { return null; });
          return new Promise(function (resolve) {
            if (typeof FileReader !== 'function') { resolve(null); return; }
            var fr = new FileReader();
            fr.onload = function () { resolve(String(fr.result || '')); };
            fr.onerror = function () { resolve(null); };
            fr.readAsText(file);
          });
        };
        Promise.all(files.map(readOne)).then(function (texts) {
          var validTexts = texts.filter(function (t) { return typeof t === 'string' && t.trim().length > 0; });
          var summary = api.summarizeClassBackups(validTexts);
          latestRollupSummary = summary.deviceCount > 0 ? summary : null;
          if (exportRollupBtn) exportRollupBtn.disabled = !latestRollupSummary;
          if (rollupSummaryEl) {
            if (!latestRollupSummary) {
              rollupSummaryEl.textContent = 'No valid Cottage Backup (.json) files were found in that selection.';
            } else {
              var topW = (summary.topReviewWords || []).slice(0, 5).map(function (tw) { return tw.word + ' (' + tw.count + ')'; }).join(', ');
              rollupSummaryEl.textContent = 'Rolled up ' + summary.deviceCount + ' device(s): ' + summary.totalErrands + ' errands · Early: ' + summary.groups.early.length + ', Growing: ' + summary.groups.growing.length + ', Fluent: ' + summary.groups.fluent.length + ', Review check-in: ' + summary.groups.reviewCheckIn.length + (topW ? (' · Top review words: ' + topW) : '') + '.';
            }
          }
          setStatus(latestRollupSummary ? ('Rolled up ' + summary.deviceCount + ' anonymous device backup(s). Ready to print small-group plan.') : 'No valid backups loaded for class rollup.');
          rollupBackupsInput.value = '';
        });
      });
    }

    if (exportRollupBtn) {
      exportRollupBtn.addEventListener('click', function () {
        if (!latestRollupSummary || typeof api.buildClassRollupHtml !== 'function') return;
        var name = 'Packets-class-rollup-' + todayIso() + '.html';
        var ok = downloadText(name, api.buildClassRollupHtml(latestRollupSummary), 'text/html;charset=utf-8');
        setStatus(ok ? ('Saved zero-PII class small-group plan ' + name + '.') : 'Download unavailable in this browser.');
      });
    }

    if (resetBtn) {
      var resetArmed = false;
      var resetTimer = null;
      var resetCancelBtn = null;
      var disarmReset = function () {
        resetArmed = false;
        if (resetTimer) { clearTimeout(resetTimer); resetTimer = null; }
        resetBtn.removeAttribute('data-st-reset-armed');
        resetBtn.textContent = 'Reset cottage';
        if (resetCancelBtn && resetCancelBtn.parentNode) resetCancelBtn.parentNode.removeChild(resetCancelBtn);
        resetCancelBtn = null;
      };
      resetBtn.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape' && resetArmed) {
          ev.preventDefault();
          disarmReset();
          setStatus('Cancelled cottage reset.');
        }
      });
      resetBtn.addEventListener('click', function () {
        var stNow = trail.getCottageState();
        var placedCount = stNow && stNow.placed ? Object.keys(stNow.placed).length : 0;
        var hasProgress = !!(stNow && (stNow.day > 1 || placedCount > 0 || (stNow.unlockedIds && stNow.unlockedIds.length > 0) || (stNow.log && stNow.log.length > 0)));
        if (hasProgress && !resetArmed) {
          resetArmed = true;
          resetBtn.setAttribute('data-st-reset-armed', '1');
          resetBtn.textContent = 'Confirm reset to Day 1';
          if (resetBtn.parentNode && !resetCancelBtn) {
            resetCancelBtn = document.createElement('button');
            resetCancelBtn.type = 'button';
            resetCancelBtn.id = 'st-reset-cancel';
            resetCancelBtn.className = 'btn';
            resetCancelBtn.textContent = 'Cancel';
            resetCancelBtn.addEventListener('click', function () {
              disarmReset();
              setStatus('Cancelled cottage reset.');
              if (typeof resetBtn.focus === 'function') resetBtn.focus();
            });
            resetBtn.parentNode.insertBefore(resetCancelBtn, resetBtn.nextSibling);
          }
          resetTimer = setTimeout(function () { disarmReset(); }, 8000);
          setStatus('Cottage has saved progress (Day ' + stNow.day + ', ' + placedCount + ' placed piece(s)). Click “Confirm reset to Day 1” to erase, or click Cancel.');
          return;
        }
        disarmReset();
        trail.resetCottage();
        renderPreviewStops(trail.getCurrentRun());
        setStatus('Reset cottage furniture to Day 1.');
      });
    }

    // M93: Teacher "My Saved Trails" library (omits learner code name for privacy).
    var savedCountEl = document.getElementById('st-saved-count');
    var savedListEl = document.getElementById('st-saved-list');
    var savedStatusEl = document.getElementById('st-saved-status');
    var saveTrailBtn = document.getElementById('st-save-trail');
    var exportLibBtn = document.getElementById('st-export-library');
    var exportQrPacketBtn = document.getElementById('st-export-qr-packet');
    var importLibInput = document.getElementById('st-import-library');

    function setSavedStatus(msg) {
      if (savedStatusEl) savedStatusEl.textContent = String(msg || '');
    }
    function safeLibraryParse(raw) {
      if (typeof raw !== 'string' || !raw) return null;
      try { return JSON.parse(raw, function (k, v) { return PROTO_KEYS[k] ? undefined : v; }); } catch (_) { return null; }
    }
    function sanitizeSavedTrail(entry) {
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return null;
      var subj = entry.subject === 'math' ? 'math' : (entry.subject === 'vocab' ? 'vocab' : (entry.subject === 'phonics' ? 'phonics' : ''));
      var rawWords = typeof entry.words === 'string' ? entry.words : '';
      if (!subj || !rawWords || api.lessonItems(subj, rawWords).length === 0) return null;
      var title = String(entry.title || 'Saved Trail').replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, 64) || 'Saved Trail';
      var seed = String(entry.seed || 'trail-1').replace(/[\u0000-\u001f\u007f]+/g, '').trim().slice(0, 40) || 'trail-1';
      var lang = (typeof entry.homeLang === 'string' && Object.prototype.hasOwnProperty.call(homePackMap, entry.homeLang)) ? entry.homeLang : '';
      var cleanCp = sanitizeCustomPassageHost(entry.customPassage);
      var cleanCps = [];
      if (Array.isArray(entry.customPassages)) {
        entry.customPassages.forEach(function (rawP) {
          var cpItem = sanitizeCustomPassageHost(rawP);
          if (cpItem && cleanCps.length < 5) {
            var compact = { title: cpItem.title, scene: cpItem.scene, text: cpItem.text };
            if (cpItem.question) {
              compact.question = cpItem.question;
              compact.answerLine = cpItem.answerLine || 0;
            }
            cleanCps.push(compact);
          }
        });
      }
      var listen = (typeof entry.listening === 'string') ? normalizeListeningChoice(entry.listening, cleanCp, cleanCps) : '';
      var story = (typeof entry.story === 'string') ? api.storyChoice(entry.story) : '';
      var book = (typeof entry.soundBook === 'string') ? api.soundBookChoice(entry.soundBook) : '';
      var route = (typeof entry.route === 'string') ? resolveRouteKey(entry.route, typeof entry.stop3 === 'string' ? entry.stop3 : '') : '';
      var id = String(entry.id || ('t-' + api.hashSeed(title + '|' + subj + '|' + seed + '|' + rawWords))).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48) || ('t-' + Date.now());
      var savedAt = String(entry.savedAt || todayIso()).slice(0, 10);
      var rec = { id: id, title: title, subject: subj, words: rawWords.slice(0, 8000), seed: seed, homeLang: lang, listening: listen, story: story, soundBook: book, route: route, pinned: !!entry.pinned, savedAt: savedAt };
      if (entry.classicMechanics) rec.classicMechanics = true;
      var rawRate = Number(entry.defaultRate);
      if (rawRate === 0.75 || rawRate === 0.8 || rawRate === 1 || rawRate === 1.15) rec.defaultRate = rawRate;
      if (entry.defaultFont === 'sans' || entry.defaultFont === 'serif' || entry.defaultFont === 'friendly') rec.defaultFont = entry.defaultFont;
      var plan = api.normalizeAdventure(entry.adventure);
      if (Object.keys(plan).length) rec.adventure = plan;
      if (subj === 'math' && api.fractionList(rawWords).length) rec.skill = 'equivalent-fractions';
      if (subj === 'math' && api.clockList(rawWords).length) rec.skill = 'clock-half-hours';
      if (entry.pathway && resolver) {
        var assigned = resolver.resolve(recWithStep());
        if (assigned && !assigned.blocked) {
          rec.pathway = assigned.params.pathway; rec.step = assigned.params.step; rec.phrases = assigned.phrases;
        }
      }
      function recWithStep() { return Object.assign({}, rec, { pathway: entry.pathway, step: String(entry.step || '') }); }
      if (cleanCp) {
        rec.customPassage = { title: cleanCp.title, scene: cleanCp.scene, text: cleanCp.text };
        if (cleanCp.question) {
          rec.customPassage.question = cleanCp.question;
          rec.customPassage.answerLine = cleanCp.answerLine || 0;
        }
      }
      if (cleanCps.length) rec.customPassages = cleanCps;
      return rec;
    }
    function sortSavedTrails(list) {
      var pinned = [], rest = [];
      (list || []).forEach(function (it) { (it && it.pinned ? pinned : rest).push(it); });
      return pinned.concat(rest);
    }
    function loadSavedTrails() {
      try {
        if (!window.localStorage || typeof window.localStorage.getItem !== 'function') return [];
        var parsed = safeLibraryParse(window.localStorage.getItem(SAVED_TRAILS_KEY));
        var list = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.trails) ? parsed.trails : []);
        var seen = Object.create(null), out = [];
        list.forEach(function (item) {
          var clean = sanitizeSavedTrail(item);
          if (clean && !seen[clean.id] && out.length < MAX_SAVED_TRAILS) { seen[clean.id] = true; out.push(clean); }
        });
        return sortSavedTrails(out);
      } catch (_) { return []; }
    }
    function writeSavedTrails(list) {
      try {
        if (!window.localStorage || typeof window.localStorage.setItem !== 'function') return false;
        window.localStorage.setItem(SAVED_TRAILS_KEY, JSON.stringify({ schema: SAVED_TRAILS_KEY, trails: sortSavedTrails(list).slice(0, MAX_SAVED_TRAILS) }));
        return true;
      } catch (_) { return false; }
    }
    var savedSearchEl = document.getElementById('st-saved-search');
    var savedFiltersEl = document.getElementById('st-saved-filters');
    var savedQuery = '';
    var savedSubjFilter = 'all';
    var renamingId = '';
    function renderSavedTrails() {
      if (!savedListEl) return;
      var list = loadSavedTrails();
      if (exportLibBtn) exportLibBtn.disabled = !list.length;
      if (exportQrPacketBtn) exportQrPacketBtn.disabled = !list.length;
      if (savedSearchEl) savedSearchEl.hidden = list.length < 2;
      if (savedFiltersEl) savedFiltersEl.hidden = list.length < 2;
      if (list.length < 2) {
        savedQuery = '';
        savedSubjFilter = 'all';
        if (savedSearchEl && savedSearchEl.value) savedSearchEl.value = '';
      }
      if (savedFiltersEl) {
        Array.prototype.forEach.call(savedFiltersEl.querySelectorAll('[data-st-saved-subj]'), function (btn) {
          btn.setAttribute('aria-pressed', String(btn.getAttribute('data-st-saved-subj') === savedSubjFilter));
        });
      }
      var q = savedQuery.trim().toLowerCase();
      var isFiltered = !!q || savedSubjFilter !== 'all';
      function formatSavedExtras(it) {
        var tags = formatReadingExtras(it);
        if (it.route) {
          var normR = resolveRouteKey(it.route, '');
          if (normR) tags.push('route: ' + formatRouteLabel(normR, false));
        }
        if (it.classicMechanics) tags.push('classic choices');
        return tags;
      }
      var shown = isFiltered ? list.filter(function (it) {
        if (savedSubjFilter !== 'all' && it.subject !== savedSubjFilter) return false;
        if (!q) return true;
        return (it.title + ' ' + it.subject + ' ' + it.seed + ' ' + (it.homeLang || '') + ' ' + it.words + ' ' + formatSavedExtras(it).join(' ')).toLowerCase().indexOf(q) >= 0;
      }) : list;
      if (savedCountEl) {
        savedCountEl.textContent = !list.length
          ? ''
          : (isFiltered ? ('(' + shown.length + ' of ' + list.length + ' shown)') : ('(' + list.length + ' saved)'));
      }
      savedListEl.textContent = '';
      if (!list.length) {
        var empty = document.createElement('li');
        empty.className = 'hint';
        empty.textContent = 'No saved trails yet. Save your current setup to reuse it anytime.';
        savedListEl.appendChild(empty);
        return;
      }
      if (!shown.length) {
        var noMatch = document.createElement('li');
        noMatch.className = 'hint';
        noMatch.textContent = (savedSubjFilter !== 'all' && q)
          ? ('No saved ' + savedSubjFilter + ' trails match "' + savedQuery.trim() + '".')
          : (savedSubjFilter !== 'all'
            ? ('No saved ' + savedSubjFilter + ' trails yet.')
            : ('No saved trails match "' + savedQuery.trim() + '".'));
        savedListEl.appendChild(noMatch);
        return;
      }
      shown.forEach(function (item) {
        var li = document.createElement('li');
        li.className = 'st-saved-item' + (item.pinned ? ' st-saved-pinned' : '');
        if (item.pinned) li.setAttribute('data-st-saved-pinned', '1');
        var meta = document.createElement('div');
        meta.className = 'st-saved-meta';
        if (renamingId === item.id) {
          var renRow = document.createElement('div');
          renRow.className = 'st-rename-row';
          var renInp = document.createElement('input');
          renInp.type = 'text';
          renInp.maxLength = 64;
          renInp.value = item.title;
          renInp.className = 'st-saved-search';
          renInp.setAttribute('aria-label', 'New title for ' + item.title);
          renInp.setAttribute('data-st-rename-input', item.id);
          var saveRen = document.createElement('button');
          saveRen.type = 'button';
          saveRen.className = 'btn btn-small btn-primary';
          saveRen.textContent = 'Save name';
          saveRen.setAttribute('data-st-rename-save', item.id);
          var cancelRen = document.createElement('button');
          cancelRen.type = 'button';
          cancelRen.className = 'btn btn-small';
          cancelRen.textContent = 'Cancel';
          var focusAfterSaved = function (targetBtn) {
            var fallback = (savedSearchEl && !savedSearchEl.hidden) ? savedSearchEl : saveTrailBtn;
            var dest = targetBtn || fallback;
            if (dest && typeof dest.focus === 'function') dest.focus();
          };
          var commitRename = function () {
            var nextTitle = renInp.value.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, 64);
            if (!nextTitle) { renInp.focus(); return; }
            var nextList = loadSavedTrails().map(function (x) { return x.id === item.id ? Object.assign({}, x, { title: nextTitle }) : x; });
            writeSavedTrails(nextList);
            renamingId = '';
            renderSavedTrails();
            setSavedStatus('Renamed saved trail to “' + nextTitle + '”.');
            focusAfterSaved(savedListEl.querySelector('[data-st-rename-trail="' + item.id + '"]'));
          };
          var cancelRename = function () {
            renamingId = '';
            renderSavedTrails();
            focusAfterSaved(savedListEl.querySelector('[data-st-rename-trail="' + item.id + '"]'));
          };
          saveRen.addEventListener('click', commitRename);
          cancelRen.addEventListener('click', cancelRename);
          renInp.addEventListener('keydown', function (ev) {
            if (ev.key === 'Enter') { ev.preventDefault(); commitRename(); }
            if (ev.key === 'Escape') { ev.preventDefault(); cancelRename(); }
          });
          renRow.appendChild(renInp);
          renRow.appendChild(saveRen);
          renRow.appendChild(cancelRen);
          meta.appendChild(renRow);
          li.appendChild(meta);
          savedListEl.appendChild(li);
          return;
        }
        var titleRow = document.createElement('div');
        titleRow.className = 'st-saved-title-row';
        var strong = document.createElement('strong');
        strong.textContent = item.title;
        titleRow.appendChild(strong);
        var subjBadge = document.createElement('span');
        subjBadge.className = 'st-saved-subj-badge st-saved-subj-' + item.subject;
        subjBadge.textContent = item.subject === 'math' ? 'Math' : (item.subject === 'vocab' ? 'Vocab' : 'Phonics');
        titleRow.appendChild(subjBadge);
        if (item.pinned) {
          var pinTag = document.createElement('span');
          pinTag.className = 'st-saved-pin-badge';
          pinTag.textContent = 'Pinned';
          titleRow.appendChild(pinTag);
        }
        meta.appendChild(titleRow);
        var cnt = api.lessonItems(item.subject, item.words).length;
        var extraTags = formatSavedExtras(item);
        var sub = document.createElement('span');
        sub.className = 'hint';
        sub.textContent = item.subject + ' · ' + cnt + ' items · seed ' + item.seed + (item.homeLang ? (' · ' + item.homeLang) : '') + (extraTags.length ? (' · ' + extraTags.join(' · ')) : '');
        meta.appendChild(sub);
        li.appendChild(meta);
        var acts = document.createElement('div');
        acts.className = 'st-saved-actions';
        var loadBtn = document.createElement('button');
        loadBtn.type = 'button';
        loadBtn.className = 'btn btn-small';
        loadBtn.textContent = 'Load';
        loadBtn.setAttribute('data-st-load-trail', item.id);
        loadBtn.setAttribute('aria-label', 'Load saved trail ' + item.title);
        loadBtn.addEventListener('click', function () {
          if (renamingId) { renamingId = ''; renderSavedTrails(); }
          cancelClipRequest();
          draftPassages = item.listening === 'custom-all' ? (item.customPassages || []).slice() : null;
          draftGaps = null;
          draftDefaults = false;
          resetCustomAudio();
          imported = { subject: '', pictures: {}, audioClips: {} };
          if (subjectEl) subjectEl.value = item.subject;
          if (wordsEl) wordsEl.value = item.words;
          if (titleEl) titleEl.value = item.title;
          if (seedEl) seedEl.value = item.seed;
          if (homeLangEl) homeLangEl.value = item.homeLang;
          if (customTitleEl) customTitleEl.value = (item.customPassage && item.customPassage.title) || '';
          if (customSceneEl) customSceneEl.value = (item.customPassage && item.customPassage.scene) || 'pond';
          if (customTextEl) customTextEl.value = (item.customPassage && item.customPassage.text) || '';
          if (customQuestionEl) customQuestionEl.value = (item.customPassage && item.customPassage.question) || '';
          if (customAnswerLineEl) customAnswerLineEl.value = String((item.customPassage && typeof item.customPassage.answerLine === 'number') ? item.customPassage.answerLine : 0);
          if (customPassageFold && (item.customPassage || (Array.isArray(item.customPassages) && item.customPassages.length))) customPassageFold.open = true;
          if (Array.isArray(item.customPassages) && item.customPassages.length && typeof api.saveCustomPassageToLibrary === 'function') {
            for (var ci = item.customPassages.length - 1; ci >= 0; ci--) {
              api.saveCustomPassageToLibrary(window, item.customPassages[ci]);
            }
            renderCustomPassageLibrary();
          }
          updateCustomPassageUi();
          setListeningChoice(item.listening);
          chooseStory(item.story);
          linkedLesson = item.pathway ? item : null;
          if (adventureEditor) adventureEditor.set(item.adventure || {}, adventureContext(item));
          if (soundBookEl) soundBookEl.value = item.soundBook;
          if (routeEl) routeEl.value = item.route;
          hashStop3 = '';
          if (classicMechEl) classicMechEl.checked = !!item.classicMechanics;
          var udlPatch = {};
          if (item.defaultRate === 0.75 || item.defaultRate === 0.8 || item.defaultRate === 1 || item.defaultRate === 1.15) {
            if (defaultRateEl) defaultRateEl.value = String(item.defaultRate);
            udlPatch.audioRate = item.defaultRate;
          }
          if (item.defaultFont === 'sans' || item.defaultFont === 'serif' || item.defaultFont === 'friendly') {
            if (defaultFontEl) defaultFontEl.value = item.defaultFont;
            udlPatch.readFont = item.defaultFont;
          }
          if (Object.keys(udlPatch).length && trail && typeof trail.setUdlPrefs === 'function') trail.setUdlPrefs(udlPatch);
          syncRouteComposer();
          markStarter();
          applyForm();
          setSavedStatus('Loaded “' + item.title + '”.');
        });
        var pinBtn = document.createElement('button');
        pinBtn.type = 'button';
        pinBtn.className = 'btn btn-small';
        pinBtn.textContent = item.pinned ? 'Unpin' : 'Pin';
        pinBtn.setAttribute('data-st-pin-trail', item.id);
        pinBtn.setAttribute('aria-pressed', item.pinned ? 'true' : 'false');
        pinBtn.setAttribute('aria-label', (item.pinned ? 'Unpin saved trail ' : 'Pin saved trail ') + item.title);
        pinBtn.addEventListener('click', function () {
          var nextPinned = !item.pinned;
          var nextList = loadSavedTrails().map(function (x) {
            return x.id === item.id ? Object.assign({}, x, { pinned: nextPinned }) : x;
          });
          writeSavedTrails(nextList);
          renamingId = '';
          renderSavedTrails();
          setSavedStatus((nextPinned ? 'Pinned “' : 'Unpinned “') + item.title + (nextPinned ? '” to the top.' : '”.'));
          var focusTarget = savedListEl.querySelector('[data-st-pin-trail="' + item.id + '"]') || saveTrailBtn;
          if (focusTarget && typeof focusTarget.focus === 'function') focusTarget.focus();
        });
        var cpSavedBtn = document.createElement('button');
        cpSavedBtn.type = 'button';
        cpSavedBtn.className = 'btn btn-small';
        cpSavedBtn.textContent = 'Copy link';
        cpSavedBtn.setAttribute('data-st-copy-saved', item.id);
        cpSavedBtn.setAttribute('aria-label', 'Copy station link for ' + item.title);
        cpSavedBtn.addEventListener('click', function () {
          var url = buildStationLinkUrl(item);
          cpSavedBtn.setAttribute('data-st-last-link', url);
          var savedCustomNote = customPassageShareNote(item);
          setSavedStatus((copyTextOffline(url) ? ('Copied link for “' + item.title + '” (without student code name).') : ('Link ready for “' + item.title + '”: ' + url)) + savedCustomNote);
        });
        var posterSavedBtn = document.createElement('button');
        posterSavedBtn.type = 'button';
        posterSavedBtn.className = 'btn btn-small';
        posterSavedBtn.textContent = 'QR poster';
        posterSavedBtn.setAttribute('data-st-poster-saved', item.id);
        posterSavedBtn.setAttribute('aria-label', 'Download printable QR poster for ' + item.title);
        posterSavedBtn.addEventListener('click', function () {
          downloadQrPosterForConfig(item, setSavedStatus);
        });
        var weekQrSavedBtn = document.createElement('button');
        weekQrSavedBtn.type = 'button';
        weekQrSavedBtn.className = 'btn btn-small';
        weekQrSavedBtn.textContent = '5-day QR';
        weekQrSavedBtn.setAttribute('data-st-week-qr-saved', item.id);
        weekQrSavedBtn.setAttribute('aria-label', 'Download 5-day QR strip for ' + item.title);
        weekQrSavedBtn.addEventListener('click', function () {
          downloadFiveDayQrStripForConfig(item, setSavedStatus);
        });
        var buildSavedRun = function () {
          var st = trail.getCottageState();
          var rKeyS = resolveRouteKey(item.route, '');
          var rSpec = rKeyS ? ROUTE_CHOICES[rKeyS] : null;
          return api.createStoryRun(Object.assign({}, item, {
            learner: 'Explorer',
            stop1: rSpec ? rSpec.stop1 : '',
            stop2: rSpec ? rSpec.stop2 : '',
            stop3: rSpec ? rSpec.stop3 : '',
            unlockedIds: st.unlockedIds,
            previousRoute: st.lastRoute
          }));
        };
        var itemSlug = String(item.title || 'trail').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 36) || 'trail';
        var moreDetails = document.createElement('details');
        moreDetails.className = 'st-saved-more';
        var moreSummary = document.createElement('summary');
        moreSummary.className = 'btn btn-small';
        moreSummary.textContent = 'More exports';
        moreSummary.setAttribute('data-st-more-saved', item.id);
        moreSummary.setAttribute('aria-label', 'More print and share options for ' + item.title);
        var morePanel = document.createElement('div');
        morePanel.className = 'st-saved-more-panel';
        var prepSavedBtn = document.createElement('button');
        prepSavedBtn.type = 'button';
        prepSavedBtn.className = 'btn btn-small';
        prepSavedBtn.textContent = 'Prep sheet (.html)';
        prepSavedBtn.setAttribute('data-st-prep-saved', item.id);
        prepSavedBtn.setAttribute('aria-label', 'Download teacher prep sheet for ' + item.title);
        prepSavedBtn.addEventListener('click', function () {
          if (typeof api.buildTeacherPrepHtml !== 'function') return;
          var savedRun = buildSavedRun();
          var name = 'Packets-teacher-prep-' + itemSlug + '-' + todayIso() + '.html';
          var ok = downloadText(name, api.buildTeacherPrepHtml(savedRun, { soundBook: item.soundBook, listening: item.listening }), 'text/html;charset=utf-8');
          setSavedStatus(ok ? ('Saved printable prep sheet ' + name + ' (no student code name).') : 'Download unavailable in this browser.');
        });
        var familySavedBtn = document.createElement('button');
        familySavedBtn.type = 'button';
        familySavedBtn.className = 'btn btn-small';
        familySavedBtn.textContent = 'Family card (.html)';
        familySavedBtn.setAttribute('data-st-family-saved', item.id);
        familySavedBtn.setAttribute('aria-label', 'Download family at-home card for ' + item.title);
        familySavedBtn.addEventListener('click', function () {
          if (typeof api.buildFamilyCardHtml !== 'function') return;
          var savedRun = buildSavedRun();
          var name = 'Packets-family-card-' + itemSlug + '-' + todayIso() + '.html';
          var ok = downloadText(name, api.buildFamilyCardHtml(savedRun, trail.getCottageState()), 'text/html;charset=utf-8');
          setSavedStatus(ok ? ('Saved printable family card ' + name + ' (no student code name).') : 'Download unavailable in this browser.');
        });
        var worksheetSavedBtn = document.createElement('button');
        worksheetSavedBtn.type = 'button';
        worksheetSavedBtn.className = 'btn btn-small';
        worksheetSavedBtn.textContent = 'Worksheet (.html)';
        worksheetSavedBtn.setAttribute('data-st-worksheet-saved', item.id);
        worksheetSavedBtn.setAttribute('aria-label', 'Download printable worksheet for ' + item.title);
        worksheetSavedBtn.addEventListener('click', function () {
          if (typeof api.buildTrailWorksheetHtml !== 'function') return;
          var savedRun = buildSavedRun();
          var name = 'Packets-worksheet-' + itemSlug + '-' + todayIso() + '.html';
          var ok = downloadText(name, api.buildTrailWorksheetHtml(savedRun, trail.getCottageState(), document), 'text/html;charset=utf-8');
          setSavedStatus(ok ? ('Saved printable worksheet ' + name + ' (no student code name).') : 'Download unavailable in this browser.');
        });
        var weekStripSavedBtn = document.createElement('button');
        weekStripSavedBtn.type = 'button';
        weekStripSavedBtn.className = 'btn btn-small';
        weekStripSavedBtn.textContent = '5-day week strip (.html)';
        weekStripSavedBtn.setAttribute('data-st-week-strip-saved', item.id);
        weekStripSavedBtn.setAttribute('aria-label', 'Download 5-day week strip for ' + item.title);
        weekStripSavedBtn.addEventListener('click', function () {
          if (typeof api.buildWeekStripHtml !== 'function') return;
          var rKeyW = resolveRouteKey(item.route, '');
          var rSpecW = rKeyW ? ROUTE_CHOICES[rKeyW] : null;
          var wkCfg = Object.assign({}, item, { learner: 'Explorer', stop1: rSpecW ? rSpecW.stop1 : '', stop2: rSpecW ? rSpecW.stop2 : '', stop3: rSpecW ? rSpecW.stop3 : '' });
          var name = 'Packets-week-strip-' + itemSlug + '-' + todayIso() + '.html';
          var ok = downloadText(name, api.buildWeekStripHtml(wkCfg, trail.getCottageState()), 'text/html;charset=utf-8');
          setSavedStatus(ok ? ('Saved printable 5-day week strip ' + name + ' (no student code name).') : 'Download unavailable in this browser.');
        });
        var studentSavedBtn = document.createElement('button');
        studentSavedBtn.type = 'button';
        studentSavedBtn.className = 'btn btn-small';
        studentSavedBtn.textContent = 'Offline student file (.html)';
        studentSavedBtn.setAttribute('data-st-student-saved', item.id);
        studentSavedBtn.setAttribute('aria-label', 'Download offline student trail for ' + item.title);
        studentSavedBtn.addEventListener('click', function () {
          if (typeof api.buildStandaloneStoryTrailHtml !== 'function') return;
          var stNow = trail.getCottageState();
          var rKeySa = resolveRouteKey(item.route, '');
          var rSpecS = rKeySa ? ROUTE_CHOICES[rKeySa] : null;
          var savedUdlBase = typeof trail.getUdlPrefs === 'function' ? Object.assign({}, trail.getUdlPrefs()) : {};
          if (item.defaultRate === 0.75 || item.defaultRate === 0.8 || item.defaultRate === 1 || item.defaultRate === 1.15) {
            savedUdlBase.audioRate = item.defaultRate;
            savedUdlBase.slowAudio = item.defaultRate < 1;
          }
          if (item.defaultFont === 'sans' || item.defaultFont === 'serif' || item.defaultFont === 'friendly') {
            savedUdlBase.readFont = item.defaultFont;
          }
          var saCfg = Object.assign({}, item, {
            learner: 'Explorer',
            stop1: rSpecS ? rSpecS.stop1 : '',
            stop2: rSpecS ? rSpecS.stop2 : '',
            stop3: rSpecS ? rSpecS.stop3 : '',
            previousRoute: stNow.lastRoute,
            defaultUdl: Object.keys(savedUdlBase).length ? savedUdlBase : undefined
          });
          var name = 'Packets-story-trail-' + itemSlug + '-' + todayIso() + '.html';
          var exportSavedStudent = function () {
            var html = api.buildStandaloneStoryTrailHtml(saCfg);
            var hasVoices = html.indexOf('window.AlloPacketStoryTrailVoices=') >= 0;
            var udlLabels = formatActiveUdlLabels(saCfg.defaultUdl);
            var ok = downloadText(name, html, 'text/html;charset=utf-8');
            setSavedStatus(ok
              ? ('Saved offline student file ' + name + (hasVoices ? ' with recorded speech for offline use.' : '.') + ' No student code name included.' + (udlLabels.length ? ' Starts with ' + udlLabels.join(', ') + '.' : ''))
              : 'Download unavailable in this browser.');
          };
          var need = typeof api.lessonRecordings === 'function' ? api.lessonRecordings(saCfg) : null;
          if (need && typeof api.voiceClipsReady === 'function' && !api.voiceClipsReady(window, need.words, need.sections) && typeof api.ensureKokoroVoices === 'function') {
            studentSavedBtn.disabled = true;
            setSavedStatus('Gathering the recordings for “' + item.title + '”…');
            var finishSaved = function (bank) {
              studentSavedBtn.disabled = false;
              if (bank && api.voiceClipsReady(window, need.words, need.sections)) exportSavedStudent();
              else setSavedStatus('A local recording file could not load. Retry when all Story Trail files are available.');
            };
            api.ensureKokoroVoices(document, window, need.words, need.sections).then(finishSaved, function () { finishSaved(null); });
            return;
          }
          exportSavedStudent();
        });
        var shareSavedBtn = document.createElement('button');
        shareSavedBtn.type = 'button';
        shareSavedBtn.className = 'btn btn-small';
        shareSavedBtn.textContent = 'Export trail (.json)';
        shareSavedBtn.setAttribute('data-st-share-saved', item.id);
        shareSavedBtn.setAttribute('aria-label', 'Export single saved trail ' + item.title + ' as JSON');
        shareSavedBtn.addEventListener('click', function () {
          var name = 'Packets-saved-trail-' + itemSlug + '-' + todayIso() + '.json';
          var ok = downloadText(name, JSON.stringify({ schema: SAVED_TRAILS_KEY, trails: [item] }, null, 2), 'application/json;charset=utf-8');
          setSavedStatus(ok ? ('Exported “' + item.title + '” as ' + name + ' (no student code name). Ready for Import library (.json).') : 'Download unavailable in this browser.');
        });
        moreDetails.addEventListener('keydown', function (ev) {
          if (ev.key === 'Escape' && moreDetails.open) {
            ev.preventDefault();
            moreDetails.open = false;
            moreSummary.focus();
          }
        });
        morePanel.appendChild(prepSavedBtn);
        morePanel.appendChild(familySavedBtn);
        morePanel.appendChild(worksheetSavedBtn);
        morePanel.appendChild(weekStripSavedBtn);
        morePanel.appendChild(studentSavedBtn);
        morePanel.appendChild(shareSavedBtn);
        moreDetails.appendChild(moreSummary);
        moreDetails.appendChild(morePanel);
        var dupBtn = document.createElement('button');
        dupBtn.type = 'button';
        dupBtn.className = 'btn btn-small';
        dupBtn.textContent = 'Duplicate';
        dupBtn.setAttribute('data-st-dup-trail', item.id);
        dupBtn.setAttribute('aria-label', 'Duplicate saved trail ' + item.title);
        dupBtn.addEventListener('click', function () {
          var copyTitle = (item.title.slice(0, 57) + ' (copy)').slice(0, 64);
          var copyEntry = sanitizeSavedTrail(Object.assign({}, item, {
            id: 't-' + api.hashSeed(copyTitle + '|' + Date.now() + '|' + item.words),
            title: copyTitle,
            pinned: false,
            savedAt: todayIso()
          }));
          if (!copyEntry) return;
          var cur = loadSavedTrails();
          var next = [copyEntry].concat(cur).slice(0, MAX_SAVED_TRAILS);
          writeSavedTrails(next);
          renamingId = '';
          renderSavedTrails();
          setSavedStatus('Duplicated as “' + copyEntry.title + '”' + (cur.length >= MAX_SAVED_TRAILS ? (' (oldest entry removed at ' + MAX_SAVED_TRAILS + '-trail limit).') : '.'));
          var newRenBtn = savedListEl.querySelector('[data-st-rename-trail="' + copyEntry.id + '"]') || saveTrailBtn;
          if (newRenBtn && typeof newRenBtn.focus === 'function') newRenBtn.focus();
        });
        var renBtn = document.createElement('button');
        renBtn.type = 'button';
        renBtn.className = 'btn btn-small';
        renBtn.textContent = 'Rename';
        renBtn.setAttribute('data-st-rename-trail', item.id);
        renBtn.setAttribute('aria-label', 'Rename saved trail ' + item.title);
        renBtn.addEventListener('click', function () {
          renamingId = item.id;
          renderSavedTrails();
          var inp = savedListEl.querySelector('[data-st-rename-input="' + item.id + '"]');
          if (inp && typeof inp.focus === 'function') inp.focus();
        });
        var delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn btn-small';
        delBtn.textContent = 'Delete';
        delBtn.setAttribute('data-st-delete-trail', item.id);
        delBtn.setAttribute('aria-label', 'Delete saved trail ' + item.title);
        delBtn.addEventListener('click', function () {
          var next = loadSavedTrails().filter(function (x) { return x.id !== item.id; });
          writeSavedTrails(next);
          renamingId = '';
          renderSavedTrails();
          setSavedStatus('Removed “' + item.title + '”.');
          var focusTarget = (savedSearchEl && !savedSearchEl.hidden) ? savedSearchEl : saveTrailBtn;
          if (focusTarget && typeof focusTarget.focus === 'function') focusTarget.focus();
        });
        acts.appendChild(loadBtn);
        acts.appendChild(pinBtn);
        acts.appendChild(cpSavedBtn);
        acts.appendChild(posterSavedBtn);
        acts.appendChild(weekQrSavedBtn);
        acts.appendChild(dupBtn);
        acts.appendChild(renBtn);
        acts.appendChild(delBtn);
        acts.appendChild(moreDetails);
        li.appendChild(acts);
        savedListEl.appendChild(li);
      });
    }
    if (savedFiltersEl) {
      wireTeacherRovingKeys(savedFiltersEl, '[data-st-saved-subj]');
      Array.prototype.forEach.call(savedFiltersEl.querySelectorAll('[data-st-saved-subj]'), function (btn) {
        btn.addEventListener('click', function () {
          var subj = btn.getAttribute('data-st-saved-subj') || 'all';
          savedSubjFilter = (subj === 'phonics' || subj === 'vocab' || subj === 'math') ? subj : 'all';
          renamingId = '';
          renderSavedTrails();
          var totalNow = loadSavedTrails().length;
          var visNow = savedListEl.querySelectorAll('.st-saved-item').length;
          setSavedStatus(savedSubjFilter === 'all'
            ? ('Showing all ' + totalNow + ' saved trails.')
            : ('Filtered saved trails to ' + savedSubjFilter + ' (' + visNow + ' of ' + totalNow + ').'));
        });
      });
    }
    if (savedSearchEl) {
      savedSearchEl.addEventListener('input', function () {
        savedQuery = savedSearchEl.value;
        renderSavedTrails();
      });
      savedSearchEl.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape' && savedSearchEl.value) {
          ev.preventDefault();
          savedSearchEl.value = '';
          savedQuery = '';
          renderSavedTrails();
        }
      });
    }
    if (saveTrailBtn) {
      saveTrailBtn.addEventListener('click', function () {
        var cfg = readConfigFromForm();
        if (!checkItems(cfg)) return;
        var rawRoute = routeEl ? resolveRouteKey(routeEl.value, '') : '';
        var existingList = loadSavedTrails();
        var trailId = 't-' + api.hashSeed(cfg.title + '|' + cfg.subject + '|' + cfg.seed + '|' + cfg.words + (cfg.listening ? '|' + cfg.listening : ''));
        var existingMatch = existingList.filter(function (x) { return x.id === trailId; })[0];
        var udlSave = (trail && typeof trail.getUdlPrefs === 'function') ? trail.getUdlPrefs() : null;
        var saveRate = defaultRateEl ? Number(defaultRateEl.value) : (udlSave && typeof udlSave.audioRate === 'number' ? udlSave.audioRate : 1);
        var saveFont = defaultFontEl ? String(defaultFontEl.value || 'sans') : ((udlSave && udlSave.readFont) || 'sans');
        var savedPassage = cfg.customPassage || (!cfg.listening && readCustomPassageFromForm()) || undefined;
        var entry = sanitizeSavedTrail({
          id: trailId,
          title: cfg.title,
          subject: cfg.subject,
          words: cfg.words,
          seed: cfg.seed,
          homeLang: cfg.homeLang,
          listening: cfg.listening,
          customPassage: savedPassage,
          customPassages: cfg.customPassages && cfg.customPassages.length ? cfg.customPassages : (savedPassage ? [savedPassage] : undefined),
          story: cfg.story,
          soundBook: cfg.soundBook,
          route: rawRoute,
          classicMechanics: !!cfg.classicMechanics,
          defaultRate: saveRate,
          defaultFont: saveFont,
          adventure: cfg.adventure, pathway: cfg.pathway, step: cfg.step, skill: cfg.skill,
          pinned: !!(existingMatch && existingMatch.pinned),
          savedAt: todayIso()
        });
        if (!entry) { setSavedStatus('Could not save this trail.'); return; }
        var next = [entry].concat(existingList.filter(function (x) { return x.id !== entry.id; })).slice(0, MAX_SAVED_TRAILS);
        var ok = writeSavedTrails(next);
        if (savedSubjFilter !== 'all' && savedSubjFilter !== entry.subject) {
          savedSubjFilter = 'all';
          savedQuery = '';
          if (savedSearchEl) savedSearchEl.value = '';
        }
        renamingId = '';
        renderSavedTrails();
        setSavedStatus(ok ? ('Saved “' + entry.title + '” to this browser (without student code name).') : 'Browser storage is unavailable.');
      });
    }
    if (exportLibBtn) {
      exportLibBtn.addEventListener('click', function () {
        var list = loadSavedTrails();
        if (!list.length) { setSavedStatus('Save a trail first to export your library.'); return; }
        var name = 'Packets-saved-trails-' + todayIso() + '.json';
        var ok = downloadText(name, JSON.stringify({ schema: SAVED_TRAILS_KEY, trails: list }, null, 2), 'application/json;charset=utf-8');
        setSavedStatus(ok ? ('Exported ' + list.length + ' saved trail' + (list.length === 1 ? '' : 's') + ' (without student code names).') : 'Download unavailable in this browser.');
      });
    }
    if (exportQrPacketBtn) {
      exportQrPacketBtn.addEventListener('click', function () {
        var list = loadSavedTrails();
        if (!list.length) { setSavedStatus('Save a trail first to print station QR posters.'); return; }
        if (typeof window.qrcode !== 'function') { setSavedStatus('Offline QR generator is unavailable on this page.'); return; }
        var name = 'Packets-saved-qr-posters-' + todayIso() + '.html';
        try {
          var pkt = buildBatchQrPacketHtml(list);
          var ok = downloadText(name, pkt.html, 'text/html;charset=utf-8');
          setSavedStatus(ok
            ? ('Saved printable QR packet with ' + pkt.count + ' station poster' + (pkt.count === 1 ? '' : 's') + (pkt.skipped ? (' (' + pkt.skipped + ' too long for QR; URL printed)') : '') + ' — no student code names.')
            : 'Download unavailable in this browser.');
        } catch (_) {
          setSavedStatus('QR packet download unavailable in this browser.');
        }
      });
    }
    if (importLibInput) {
      importLibInput.addEventListener('change', function () {
        var file = importLibInput.files && importLibInput.files[0];
        if (!file) return;
        if (file.size > MAX_LIBRARY_BYTES) {
          setSavedStatus('File is over 256 KB. Choose a saved trails (.json) file.');
          importLibInput.value = '';
          return;
        }
        var handleLib = function (txt) {
          var parsed = safeLibraryParse(txt);
          var rawArr = parsed && parsed.schema === SAVED_TRAILS_KEY && Array.isArray(parsed.trails) ? parsed.trails : null;
          if (!rawArr) {
            setSavedStatus('Could not import that file. Choose a valid AlloFlow saved trails (.json) file.');
            importLibInput.value = '';
            return;
          }
          var merged = [], seen = Object.create(null), added = 0, dropped = 0;
          rawArr.forEach(function (item) {
            var clean = sanitizeSavedTrail(item);
            if (!clean || seen[clean.id]) return;
            if (merged.length < MAX_SAVED_TRAILS) { seen[clean.id] = true; merged.push(clean); added += 1; }
            else dropped += 1;
          });
          if (!added) {
            setSavedStatus('No valid trails found in that file.');
            importLibInput.value = '';
            return;
          }
          loadSavedTrails().forEach(function (item) {
            if (seen[item.id]) return;
            if (merged.length < MAX_SAVED_TRAILS) { seen[item.id] = true; merged.push(item); }
            else dropped += 1;
          });
          writeSavedTrails(merged);
          renamingId = '';
          renderSavedTrails();
          setSavedStatus('Imported ' + added + ' trail' + (added === 1 ? '' : 's') + ' (' + merged.length + ' saved total' + (dropped ? ('; ' + dropped + ' over the ' + MAX_SAVED_TRAILS + '-trail limit skipped') : '') + ').');
          importLibInput.value = '';
        };
        if (typeof file.text === 'function') {
          file.text().then(handleLib, function () { setSavedStatus('Could not read file.'); importLibInput.value = ''; });
        } else if (typeof FileReader === 'function') {
          var frl = new FileReader();
          frl.onload = function () { handleLib(String(frl.result || '')); };
          frl.onerror = function () { setSavedStatus('Could not read file.'); importLibInput.value = ''; };
          frl.readAsText(file);
        }
      });
    }
    renderSavedTrails();
    setupTrailDraft();
    if (typeof window.addEventListener === 'function') window.addEventListener('storage', function (ev) {
      if (ev && (ev.key === SAVED_TRAILS_KEY || ev.key === null)) {
        renamingId = '';
        renderSavedTrails();
      }
    });

    if (typeof window.addEventListener === 'function') window.addEventListener('hashchange', function () {
      var hNow = (window.location && window.location.hash) || '';
      if (!hNow || hNow === '#import-draft') return;
      var activity=activityLink(hNow);
      if (activity) { startActivity(activity,true); return; }
      var parsed = parseHashParams(hNow);
      if (!parsed) return;
      if (invalidListeningLink(parsed) || hasMailbox(parsed) || parsed.pathway || parsed.adventure || parsed.skill || linkedLesson || (resolver && resolver.resolve(parsed))) {
        window.location.reload(); return;
      }
      if (adventureEditor && (parsed.words || parsed.subject)) adventureEditor.set({});
      if (learnerEl && (parsed.words || parsed.subject)) learnerEl.value = parsed.learner || parsed.student || 'Explorer';
      if (parsed.subject || parsed.words) {
        cancelClipRequest();
        draftPassages = draftGaps = null;
        draftDefaults = false;
        imported = { subject: '', pictures: {}, audioClips: {} };
      }
      if (parsed.subject === 'math' || parsed.subject === 'vocab' || parsed.subject === 'phonics') {
        // Same-tab shortcuts must load the same list as a fresh page. An
        // explicit assignment below takes precedence over the starter.
        var starter = defaultPractice(parsed.subject);
        if (subjectEl) subjectEl.value = parsed.subject;
        if (wordsEl && !parsed.words) wordsEl.value = starter.words;
        if (titleEl && !parsed.title) titleEl.value = parsed.words ? 'My practice trail' : starter.title;
        if (seedEl && !parsed.seed) seedEl.value = starter.seed;
      }
      if (parsed.words && wordsEl) wordsEl.value = parsed.words;
      if (parsed.title && titleEl) titleEl.value = parsed.title.slice(0, 64);
      if (parsed.seed && seedEl) seedEl.value = parsed.seed.slice(0, 40);
      if (parsed.learner && learnerEl) learnerEl.value = parsed.learner.slice(0, 40);
      if (typeof parsed.homelang === 'string' && homeLangEl) {
        homeLangEl.value = Object.prototype.hasOwnProperty.call(homePackMap, parsed.homelang) ? parsed.homelang : '';
      }
      if (typeof parsed.route === 'string' || typeof parsed.stop3 === 'string') {
        var hcStop3 = (parsed.stop3 === 'lantern' || parsed.stop3 === 'lighthouse') ? parsed.stop3 : '';
        var hcKey = parsed.route ? resolveRouteKey(parsed.route, hcStop3) : '';
        if (routeEl) routeEl.value = hcKey;
        hashStop3 = hcKey ? '' : hcStop3;
        syncRouteComposer();
      }
      if (typeof parsed.classic === 'string' && classicMechEl) {
        classicMechEl.checked = (parsed.classic === '1' || parsed.classic === 'true');
      }
      if (listeningEl && (typeof parsed.listening === 'string' || parsed.words || parsed.subject)) {
        setListeningChoice(normalizeListeningChoice(parsed.listening, null, []));
      }
      if (typeof parsed.soundbook === 'string' && soundBookEl) {
        soundBookEl.value = api.soundBookChoice(parsed.soundbook);
      }
      if (typeof parsed.story === 'string' && storyEl) {
        chooseStory(parsed.story);
      }
      if (parsed.words || parsed.learner || parsed.student) scrubSensitiveHash(rememberLesson(parsed));
      markStarter();
      applyForm();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
