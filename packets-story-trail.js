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
      title: 'Make 10 and nearby sums',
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
    if (listeningEl) api.fillListeningOptions(document, listeningEl);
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
    var printPassageBtn = document.getElementById('st-print-passage-btn');
    var printZineBtn = document.getElementById('st-print-zine-btn');
    var printAnthologyBtn = document.getElementById('st-print-anthology-btn');
    var customLibListEl = document.getElementById('st-custom-lib-list');
    var saveCustomLibBtn = document.getElementById('st-save-custom-lib');
    var bundleCustomAllBtn = document.getElementById('st-bundle-custom-all');
    var exportCustomLibBtn = document.getElementById('st-export-custom-lib');
    var importCustomLibInput = document.getElementById('st-import-custom-lib');
    var customLibStatusEl = document.getElementById('st-custom-lib-status');
    var VALID_CUSTOM_SCENES = { pond: 1, bee: 1, ice: 1, seed: 1, firefly: 1, tidepool: 1, beaver: 1, watercycle: 1, owl: 1,
      redhen: 1, pinetrail: 1, kite: 1, rainbay: 1, lighthouse: 1, observatory: 1, trailcrew: 1, cityblocks: 1, alewife: 1, treerings: 1, oysterreef: 1,
      sunnymat: 1, treasuremap: 1, shipshop: 1, quietroom: 1, library: 1,
      skatepark: 1, foodtruck: 1, goalkeeper: 1, gamelevel: 1, firstrun: 1 };
    var scenePreviewCtrl = null;
    var titleEl = document.getElementById('st-title');
    var exportBtn = document.getElementById('st-export-result');
    var copyLinkBtn = document.getElementById('st-copy-link');
    var previewBody = document.getElementById('st-preview-body');
    var studentHtmlBtn = document.getElementById('st-export-student-html');
    var exportSummaryEl = document.getElementById('st-export-summary');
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
        var passages = cfg.listening === 'custom-all' ? (cfg.customPassages || []).slice(cfg.customPassage ? 1 : 0) : [];
        return { stop: hashStop3 || '', world: cfg.adventure.world || '', listening: listeningEl ? listeningEl.value : '', cues: cues,
          passages: passages.map(function (p) { return h.pick(p, 'title scene text question answerLine'); }) };
      }
      function valid(s, refs) {
        if (!h.exact(s, 'stop listening cues passages' + (s && s.world !== undefined ? ' world' : '')) ||
            (s.world !== undefined && s.world !== '' && !api.trailWorld(s.world)) || typeof s.stop !== 'string' ||
            (s.stop && !Object.prototype.hasOwnProperty.call(SHORT_STOP_LABELS, s.stop)) ||
            typeof s.listening !== 'string' || (s.listening && !/^(?:custom-all|custom-read)$/.test(s.listening) &&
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
        draftPassages = s.passages.map(sanitizeCustomPassageHost);
        draftDefaults = true;
        linkedLesson = null;
        hashStop3 = s.stop;
        var setting = document.getElementById('st-adv-world');
        if (setting) setting.value = s.world || '';
        if (customPassageFold && customTextEl) customPassageFold.open = !!customTextEl.value;
        updateCustomPassageUi();
        if (listeningEl) listeningEl.value = s.listening;
        syncPrintPassageButton();
        syncRouteComposer();
        markStarter();
        updateWordCount();
        updateExportSummary();
        setStatus('Review the trail. Choose Apply to use it in the activity.');
      }
      h.mount({ editor: 'story-trail', host: 'st-teacher-setup', fields: controls, clear: 'st-learner',
        note: 'Only the selected adventure, its words, chosen reading passages and attached cues are included. Nicknames, student progress, mailboxes and other saved trails stay out.',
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
      if (needsResolver || invalidWords || noAssignment || wrongFractions || mixedMath || wrongTimes) {
        var issue = document.createElement('p');
        issue.setAttribute('role', 'status');
        issue.textContent = needsResolver ? 'The Pathway lesson could not load. Reopen the lesson from the Pathway.' :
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
    function collectActiveCustomPassages(activeEditorCp) {
      var editorCp = arguments.length >= 1 ? activeEditorCp : readCustomPassageFromForm();
      var saved = draftPassages || loadSavedCustomList();
      var combined = [];
      if (editorCp) combined.push(editorCp);
      for (var i = 0; i < saved.length; i++) combined.push(saved[i]);
      if (typeof api.sanitizeCustomPassagesList === 'function') {
        return api.sanitizeCustomPassagesList(combined, editorCp);
      }
      var out = [], seen = Object.create(null);
      combined.forEach(function (item) {
        var clean = sanitizeCustomPassageHost(item);
        if (!clean || out.length >= 5) return;
        var key = clean.title.toLowerCase();
        if (seen[key]) return;
        seen[key] = true;
        out.push(clean);
      });
      return out;
    }
    function syncCustomListeningOption(cp) {
      if (!listeningEl) return;
      var existing = listeningEl.querySelector('option[value="custom-read"]');
      if (cp) {
        if (!existing) {
          existing = document.createElement('option');
          existing.value = 'custom-read';
          var firstGroup = listeningEl.querySelector('optgroup');
          if (firstGroup) listeningEl.insertBefore(existing, firstGroup);
          else listeningEl.appendChild(existing);
        }
        existing.textContent = 'Custom passage: ' + cp.title;
      } else if (existing) {
        if (listeningEl.value === 'custom-read') listeningEl.value = '';
        existing.remove();
      }
      var allCustom = collectActiveCustomPassages(cp);
      var allOpt = listeningEl.querySelector('option[value="custom-all"]');
      if (allCustom.length) {
        if (!allOpt) {
          allOpt = document.createElement('option');
          allOpt.value = 'custom-all';
          var insertBeforeNode = listeningEl.querySelector('option[value="custom-read"]') || listeningEl.querySelector('optgroup');
          if (insertBeforeNode) listeningEl.insertBefore(allOpt, insertBeforeNode);
          else listeningEl.appendChild(allOpt);
        }
        allOpt.textContent = 'All saved custom passages (' + allCustom.length + ')';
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
        var cList = collectActiveCustomPassages(cp);
        if (cList.length) cp = cList[0];
      }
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
      var mappedId = (id === 'read-all' || id === 'read-early') ? 'read1'
        : (id === 'read-growing' ? 'read2'
          : (id === 'read-fluent' ? 'read7' : id));
      var t = mappedId && typeof api.listeningTask === 'function' ? api.listeningTask(mappedId) : null;
      if (t && t.kind === 'read') return t;
      var fb = typeof api.listeningTask === 'function' ? api.listeningTask('read1') : null;
      return (fb && fb.kind === 'read') ? fb : null;
    }
    function isMultiPassageListeningId(val) {
      return val === 'read-all' || val === 'read-early' || val === 'read-growing' || val === 'read-fluent' || val === 'custom-all' ||
        val === 'math-all' || val === 'math-combine' || val === 'math-change' || val === 'math-compare' || val === 'math-equal' || val === 'math-multistep' ||
        val === 'sentence-all' || val === 'sentence-evidence';
    }
    function syncPrintPassageButton() {
      var listenVal = listeningEl ? listeningEl.value : '';
      var cpNow = readCustomPassageFromForm();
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
        var cList = canAnthology ? collectActiveCustomPassages(cpNow) : [];
        var bundleIds = canAnthology && typeof api.listeningIds === 'function' ? api.listeningIds(listenVal, cpNow, cList) : [];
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
            printAnthologyBtn.textContent = cList.length
              ? ('Print reading pack: All ' + readCount('read-all') + ' + ' + cList.length + ' custom passages (.html)')
              : 'Print reading pack: All ' + readCount('read-all') + ' animated passages (.html)';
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
      var list = Array.isArray(customList) ? customList : collectActiveCustomPassages(customObj);
      if (typeof api.listeningChoice === 'function') return api.listeningChoice(val, customObj, list);
      if (val === 'read-all' || val === 'read-early' || val === 'read-growing' || val === 'read-fluent') return val;
      if (val === 'custom-all') return list.length ? 'custom-all' : '';
      if (val === 'custom-read' && (customObj || list.length)) return 'custom-read';
      return val && typeof api.listeningTask === 'function' && api.listeningTask(val) ? val : '';
    }
    function listeningSummaryLabel(val, cp, customList) {
      var customObj = arguments.length >= 2 ? cp : readCustomPassageFromForm();
      var list = Array.isArray(customList) ? customList : collectActiveCustomPassages(customObj);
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
    var startListening = hashCfg ? normalizeListeningChoice(hashCfg.listening, null) : '';
    if (listeningEl) listeningEl.value = startListening;
    var startSoundBook = api.soundBookChoice(hashCfg && hashCfg.soundbook);
    if (soundBookEl) soundBookEl.value = startSoundBook;
    var startStory = api.storyChoice(hashCfg && hashCfg.story);
    if (storyEl) storyEl.value = startStory;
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
        var cList = collectActiveCustomPassages(cp);
        var normId = normalizeListeningChoice(id, cp, cList);
        syncCustomListeningOption(cp);
        if (listeningEl) listeningEl.value = normId;
        syncPrintPassageButton();
        var label = listeningSummaryLabel(normId, cp, cList);
        updateExportSummary();
        if (normId === 'read-all') setStatus(cList.length ? ('Added all ' + readCount('read-all') + ' animated passages plus ' + cList.length + ' custom passage(s) to the next student file.') : 'Added all ' + readCount('read-all') + ' animated passages (Early + Growing + Fluent) to the next student file.');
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
        imported = api.lessonMedia({ subject: dSubj, words: dWords, pictures: draft.pictures, audioClips: draft.audioClips });
        imported.subject = dSubj;
        var pics = imported.pictures, auds = imported.audioClips;
        var updatedRun = trail.updateConfig(readConfigFromForm());
        markStarter();
        renderPreviewStops(updatedRun);
        updateWordCount();
        setStatus('Loaded "' + dTitle + '" (' + (Array.isArray(draft.words) ? draft.words.length : 0) + ' words, ' + Object.keys(pics).length + ' local picture(s), ' + Object.keys(auds).length + ' local audio clip(s)).');
      }, function () {});
    }

    function readConfigFromForm() {
      var subj = subjectEl ? subjectEl.value : 'phonics';
      if (subj !== 'math' && subj !== 'vocab') subj = 'phonics';
      var lang = homeLangEl ? homeLangEl.value : '';
      if (!lang || !Object.prototype.hasOwnProperty.call(homePackMap, lang)) lang = '';
      var rKey = routeEl ? resolveRouteKey(routeEl.value, '') : '';
      var rSpec = rKey ? ROUTE_CHOICES[rKey] : null;
      var cp = readCustomPassageFromForm();
      var customList = collectActiveCustomPassages(cp);
      var cfg = {
        subject: subj,
        words: wordsEl ? wordsEl.value : PRESETS.digraphs.words,
        seed: seedEl && seedEl.value.trim() ? seedEl.value.trim() : 'wordwright-1',
        learner: learnerEl && learnerEl.value.trim() ? learnerEl.value.trim() : 'Explorer',
        title: titleEl && titleEl.value.trim() ? titleEl.value.trim() : 'Trail Errand',
        homeLang: lang,
        listening: listeningEl ? normalizeListeningChoice(listeningEl.value, cp, customList) : '',
        customPassage: cp || undefined,
        customPassages: customList.length ? customList : undefined,
        story: api.storyChoice(storyEl && storyEl.value),
        soundBook: api.soundBookChoice(soundBookEl && soundBookEl.value),
        route: '',
        stop1: rSpec ? rSpec.stop1 : '',
        stop2: rSpec ? rSpec.stop2 : '',
        stop3: rSpec ? rSpec.stop3 : hashStop3,
        classicMechanics: !!(classicMechEl && classicMechEl.checked)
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
      if (prefs.boardView) labels.push('Board view');
      if (prefs.sound === false) labels.push('Quiet sound');
      if (prefs.autoAsk === true) labels.push('Auto-read questions');
      else if (prefs.autoAsk === false) labels.push('Manual question audio');
      if (prefs.readAloud) labels.push('Read aloud');
      return labels;
    }

    function updateExportSummary() {
      if (!exportSummaryEl) return;
      var cfg = readConfigFromForm();
      var items = typeof api.lessonItems === 'function' ? api.lessonItems(cfg.subject, cfg.words) : [];
      if (adventureEditor) adventureEditor.refresh(adventureContext(cfg));
      var subjLabel = cfg.skill === 'equivalent-fractions' ? 'fraction models' : cfg.subject === 'math' ? 'math facts' : (cfg.subject === 'vocab' ? 'vocabulary words' : 'phonics words');
      var parts = [items.length + ' ' + subjLabel];
      var world = api.trailWorld(cfg.adventure.world);
      if (world) parts.push(world.label + ' · ' + world.title);
      else if (cfg.story && typeof api.storyTitle === 'function') parts.push('Story: ' + api.storyTitle(cfg.story));
      if (cfg.soundBook) parts.push('Sound stories: ' + (cfg.soundBook === 'all' ? 'all 8' : ((api.SOUND_STORIES && api.SOUND_STORIES[cfg.soundBook] && api.SOUND_STORIES[cfg.soundBook].title) || cfg.soundBook)));
      if (cfg.listening) {
        var ltLabel = listeningSummaryLabel(cfg.listening, cfg.customPassage, cfg.customPassages);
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
      exportSummaryEl.textContent = 'Next offline student file: ' + parts.join(' · ') + '.';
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
        var ltApp = listeningSummaryLabel(cfg.listening, cfg.customPassage, cfg.customPassages);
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
      multDivInverse: 'multiply multiplication divide division inverse fact family pairs'
    };

    var starterSearch = document.getElementById('st-find-preset');
    var allStarters = document.getElementById('st-show-all');
    var allStartersFold = document.getElementById('st-all-starters');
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
      Array.prototype.forEach.call(document.querySelectorAll('.st-preset-group'), function (group) {
        var count = 0;
        Array.prototype.forEach.call(group.querySelectorAll('[data-st-preset]'), function (button) {
          var key = button.getAttribute('data-st-preset');
          var p = PRESETS[key];
          var rawHay = [group.getAttribute('aria-label'), button.textContent, p.title, p.subject, p.words, STARTER_KEYWORDS[key] || ''].join(' ');
          var haystack = (normalizeText(rawHay) + ' ' + normalizeQuery(rawHay)).trim();
          button.hidden = !query.every(function (part) {
            return part.length === 1 ? (' ' + haystack + ' ').indexOf(' ' + part + ' ') >= 0 : haystack.indexOf(part) >= 0;
          });
          if (!button.hidden) count += 1;
        });
        group.hidden = !count;
        shown += count;
      });
      document.getElementById('st-found').textContent = shown ? shown + (shown === 1 ? ' starter' : ' starters') : 'No match. Try another word or use the list below.';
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
      if (subjectEl) subjectEl.value = p.subject;
      if (wordsEl) wordsEl.value = p.words;
      if (seedEl) seedEl.value = p.seed;
      if (titleEl) titleEl.value = p.title;
      if (p.soundBook && soundBookEl) soundBookEl.value = p.soundBook;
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
    function syncStep3UdlSelects() {
      var curP = (trail && typeof trail.getUdlPrefs === 'function') ? trail.getUdlPrefs() : null;
      if (curP) {
        if (defaultRateEl) defaultRateEl.value = String(typeof curP.audioRate === 'number' ? curP.audioRate : (curP.slowAudio ? 0.8 : 1));
        if (defaultFontEl) defaultFontEl.value = curP.readFont || 'sans';
      }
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
    function syncCustomAudioUi(msg) {
      if (customAudioClearBtn) customAudioClearBtn.hidden = !customAudioDataUri;
      if (customAudioStatusEl && typeof msg === 'string') customAudioStatusEl.textContent = msg;
    }
    if (customAudioClearBtn) {
      customAudioClearBtn.addEventListener('click', function () {
        customAudioDataUri = '';
        if (customAudioFileEl) customAudioFileEl.value = '';
        syncCustomAudioUi('Local voice clip removed.');
        updateCustomPassageUi();
        applyForm();
      });
    }
    if (customAudioFileEl) {
      customAudioFileEl.addEventListener('change', function () {
        var f = customAudioFileEl.files && customAudioFileEl.files[0];
        if (!f) return;
        if (f.size > 360000) { syncCustomAudioUi('Keep local audio clips under 350 KB so offline files stay small.'); customAudioFileEl.value = ''; return; }
        var fr = new FileReader();
        fr.onload = function () {
          var uri = String(fr.result || '');
          if (!/^data:audio\//i.test(uri)) { syncCustomAudioUi('Choose an MP3, WAV, OGG, or WebM audio clip.'); return; }
          customAudioDataUri = uri;
          syncCustomAudioUi('Local read-aloud attached (' + Math.round(f.size / 1024) + ' KB, stays offline on this device).');
          updateCustomPassageUi();
          applyForm();
        };
        fr.readAsDataURL(f);
      });
    }
    if (customAudioRecordBtn) {
      var PORTABLE_REC_RE = /^audio\/(?:mpeg|mp3|mp4|x-m4a|aac|wav|x-wav|wave)\b/i;
      var pickPortableRecMime = function () {
        if (typeof window.MediaRecorder !== 'function' || typeof window.MediaRecorder.isTypeSupported !== 'function') return '';
        var prefs = ['audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'];
        for (var pi = 0; pi < prefs.length; pi++) {
          try { if (window.MediaRecorder.isTypeSupported(prefs[pi])) return prefs[pi]; } catch (_) {}
        }
        return '';
      };
      var encodeMonoWav16k = function (audioBuf) {
        var srcRate = (audioBuf && audioBuf.sampleRate) || 44100;
        var chCount = (audioBuf && audioBuf.numberOfChannels) || 1;
        var srcLen = (audioBuf && audioBuf.length) || 0;
        if (!srcLen) return null;
        var targetRate = Math.min(srcRate, 16000);
        var ratio = srcRate / targetRate;
        var outLen = Math.max(1, Math.floor(srcLen / ratio));
        var buf = new ArrayBuffer(44 + outLen * 2);
        var view = new DataView(buf);
        var writeStr = function (off, s) { for (var wi = 0; wi < s.length; wi++) view.setUint8(off + wi, s.charCodeAt(wi)); };
        writeStr(0, 'RIFF'); view.setUint32(4, 36 + outLen * 2, true); writeStr(8, 'WAVE');
        writeStr(12, 'fmt '); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
        view.setUint32(24, targetRate, true); view.setUint32(28, targetRate * 2, true);
        view.setUint16(32, 2, true); view.setUint16(34, 16, true);
        writeStr(36, 'data'); view.setUint32(40, outLen * 2, true);
        var ch0 = audioBuf.getChannelData(0);
        var ch1 = chCount > 1 ? audioBuf.getChannelData(1) : null;
        for (var si = 0; si < outLen; si++) {
          var idx = Math.min(srcLen - 1, Math.floor(si * ratio));
          var sample = ch1 ? (ch0[idx] + ch1[idx]) * 0.5 : ch0[idx];
          var clamped = Math.max(-1, Math.min(1, sample));
          view.setInt16(44 + si * 2, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
        }
        return new Blob([buf], { type: 'audio/wav' });
      };
      var toPortableAudioBlob = function (blob, mime) {
        if (!blob || PORTABLE_REC_RE.test(mime)) return Promise.resolve(blob);
        var AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (typeof AudioCtx !== 'function' || typeof blob.arrayBuffer !== 'function') return Promise.resolve(blob);
        return blob.arrayBuffer().then(function (ab) {
          var ac = new AudioCtx();
          return ac.decodeAudioData(ab.slice(0)).then(function (decoded) {
            try { ac.close(); } catch (_) {}
            var wav = encodeMonoWav16k(decoded);
            return (wav && wav.size <= 360000) ? wav : blob;
          }, function () {
            try { ac.close(); } catch (_) {}
            return blob;
          });
        }, function () { return blob; });
      };
      customAudioRecordBtn.addEventListener('click', function () {
        if (activeRecorder && activeRecorder.state === 'recording') {
          activeRecorder.stop();
          return;
        }
        if (!(navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function' && typeof window.MediaRecorder === 'function')) {
          syncCustomAudioUi('Microphone recording is unavailable in this browser — attach a local audio file instead.');
          return;
        }
        navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
          var chunks = [];
          var recMime = pickPortableRecMime();
          var rec;
          var cleanupStream = function () {
            if (stream && typeof stream.getTracks === 'function') {
              stream.getTracks().forEach(function (tr) { try { tr.stop(); } catch (_) {} });
            }
            activeRecorder = null;
            customAudioRecordBtn.textContent = 'Record local read-aloud (optional)';
          };
          try {
            rec = recMime ? new window.MediaRecorder(stream, { mimeType: recMime }) : new window.MediaRecorder(stream);
          } catch (_) {
            try { rec = new window.MediaRecorder(stream); } catch (_2) {
              cleanupStream();
              syncCustomAudioUi('Microphone recording is unavailable in this browser — attach a local audio file instead.');
              return;
            }
          }
          activeRecorder = rec;
          customAudioRecordBtn.textContent = 'Stop recording';
          syncCustomAudioUi('Recording local read-aloud… click Stop when done (stays offline).');
          rec.ondataavailable = function (ev) { if (ev.data && ev.data.size) chunks.push(ev.data); };
          rec.onerror = function () {
            cleanupStream();
            syncCustomAudioUi('Recording stopped early — try again or attach a local audio file.');
          };
          rec.onstop = function () {
            cleanupStream();
            if (!chunks.length) { syncCustomAudioUi('Nothing was heard — try recording again.'); return; }
            var mime = (chunks[0] && chunks[0].type) || rec.mimeType || recMime || 'audio/webm';
            var rawBlob = new Blob(chunks, { type: mime });
            toPortableAudioBlob(rawBlob, mime).then(function (blob) {
              if (blob.size > 360000) { syncCustomAudioUi('Recording was over 350 KB — try a shorter clip.'); return; }
              var fr = new FileReader();
              fr.onload = function () {
                customAudioDataUri = String(fr.result || '');
                syncCustomAudioUi('Local recording attached (' + Math.round(blob.size / 1024) + ' KB, stays offline).');
                updateCustomPassageUi();
                applyForm();
              };
              fr.readAsDataURL(blob);
            });
          };
          try { rec.start(); } catch (_) {
            cleanupStream();
            syncCustomAudioUi('Microphone recording could not start — attach a local audio file instead.');
          }
        }, function () {
          syncCustomAudioUi('Microphone permission was not granted.');
        });
      });
    }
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
    if (storyEl) storyEl.addEventListener('change', applyForm);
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
          if (customTitleEl) customTitleEl.value = item.title || '';
          if (customSceneEl) customSceneEl.value = Object.prototype.hasOwnProperty.call(VALID_CUSTOM_SCENES, item.scene) ? item.scene : 'pond';
          if (customTextEl) customTextEl.value = item.text || '';
          if (customQuestionEl) customQuestionEl.value = item.question || '';
          if (customAnswerLineEl) customAnswerLineEl.value = String(typeof item.answerLine === 'number' ? item.answerLine : 0);
          updateCustomPassageUi();
          if (listeningEl && (!listeningEl.value || listeningEl.value === 'custom-read')) {
            listeningEl.value = 'custom-read';
            syncPrintPassageButton();
          }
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
          setCustomLibStatus('Saved “' + res.entry.title + '” to this browser (' + res.list.length + ' of 5 saved).');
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
          for (var i = res.passages.length - 1; i >= 0; i--) {
            api.saveCustomPassageToLibrary(window, res.passages[i]);
          }
          renderCustomPassageLibrary();
          updateExportSummary();
          setCustomLibStatus('Imported ' + res.passages.length + ' custom passage' + (res.passages.length === 1 ? '' : 's') + ' (up to 5 kept in this browser).');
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

    function buildStationLinkUrl(cfg, optRoute, optVisitor) {
      var base = window.location ? window.location.href.split(/[?#]/)[0] : 'packets-story-trail.html';
      var parts = [
        'subject=' + encodeURIComponent(cfg.subject),
        'title=' + encodeURIComponent(cfg.title),
        'seed=' + encodeURIComponent(cfg.seed),
        'words=' + encodeURIComponent(cfg.words)
      ];
      if (cfg.homeLang) parts.push('homelang=' + encodeURIComponent(cfg.homeLang));
      if (cfg.listening) parts.push('listening=' + encodeURIComponent(cfg.listening));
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
      if (udlNow) {
        if (typeof udlNow.audioRate === 'number' && udlNow.audioRate !== 1) parts.push('rate=' + encodeURIComponent(String(udlNow.audioRate)));
        if (udlNow.readFont && udlNow.readFont !== 'sans') parts.push('font=' + encodeURIComponent(udlNow.readFont));
      }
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
        setStatus((ok ? ('Copied station link without the student code name' + mbSuffix + '.') : ('Station link ready' + mbSuffix + ': ' + url)) + note);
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
      if (it && it.listening === 'read-all') {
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
        '<li>Open <strong>Teacher setup</strong>. Pick a starter list or enter words or math problems.</li>' +
        '<li>Pick a <strong>Starting setting</strong>. Students can try all nine settings without changing the skill. Choose <strong>Browse &amp; listen</strong> to hear one story idea at a time.</li>' +
        '<li>Use <strong>Apply &amp; preview trail</strong> to check the first stop. Save favorites in <strong>My saved trails</strong>.</li>' +
        '<li>Use <strong>Show station QR</strong> for a connected device or <strong>Download offline student trail</strong> for one file with audio. Open it in a browser.</li>' +
        '<li>Offer the picture choice board. After three stops, invite students to point, draw or tell which path they chose.</li>' +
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
          '<table class="roster-table" aria-label="Saved station roster"><thead><tr><th scope="col">#</th><th scope="col">Station</th><th scope="col">Subject</th><th scope="col">Route</th><th scope="col">Seed</th><th scope="col">Items</th></tr></thead><tbody>' +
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
      var hint = document.createElement('p');
      hint.className = 'hint';
      hint.textContent = 'Scan with a tablet or camera to open this exact trail on the same site. Audio clips and student code names are omitted.';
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
        setStatus(copyTextOffline(url) ? 'Copied station link without the student code name.' : ('Station link ready: ' + url));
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
      if (!isAutoRefresh) setStatus('Station QR ready without the student code name.');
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
        }).catch(function () {
          if (generation !== playerGeneration) return;
          var backup = downloadText(fname, JSON.stringify(res, null, 2), 'application/json');
          setMbStatus('Could not confirm turn-in. ' + (backup ? 'Check your downloads for a JSON backup.' :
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

    if (studentHtmlBtn) {
      studentHtmlBtn.addEventListener('click', function () {
        if (typeof api.buildStandaloneStoryTrailHtml !== 'function') return;
        var cfg = readConfigFromForm();
        if (!checkItems(cfg)) return;
        var slug = String(cfg.title || 'trail').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'trail';
        var name = 'Packets-story-trail-' + slug + '-' + todayIso() + '.html';
        cfg.previousRoute = trail.getCottageState().lastRoute;
        if (typeof trail.getUdlPrefs === 'function') cfg.defaultUdl = trail.getUdlPrefs();
        var exportNow = function () {
          var html = api.buildStandaloneStoryTrailHtml(cfg);
          var hasVoices = html.indexOf('window.AlloPacketStoryTrailVoices=') >= 0;
          var udlLabels = formatActiveUdlLabels(cfg.defaultUdl);
          var ok = downloadText(name, html, 'text/html;charset=utf-8');
          setStatus(ok
            ? ('Saved standalone offline student file ' + name + (hasVoices ? ' with recorded speech for offline use.' : '.') + (udlLabels.length ? ' Starts with ' + udlLabels.join(', ') + '.' : ''))
            : 'Download unavailable in this browser.');
        };
        var need = api.lessonRecordings(cfg);
        if (!api.voiceClipsReady(window, need.words, need.sections)) {
          studentHtmlBtn.disabled = true;
          setStatus('Gathering the recordings for this lesson…');
          function finish(bank) {
            studentHtmlBtn.disabled = false;
            if (bank && api.voiceClipsReady(window, need.words, need.sections)) exportNow();
            else setStatus('A local recording file could not load. Retry the download when all the Story Trail files are available.');
          }
          api.ensureKokoroVoices(document, window, need.words, need.sections).then(finish, function () { finish(null); });
          return;
        }
        exportNow();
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
      var id = String(entry.id || ('t-' + api.hashSeed(title + '|' + subj + '|' + rawWords.slice(0, 80)))).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48) || ('t-' + Date.now());
      var savedAt = String(entry.savedAt || todayIso()).slice(0, 10);
      var rec = { id: id, title: title, subject: subj, words: rawWords.slice(0, 8000), seed: seed, homeLang: lang, listening: listen, story: story, soundBook: book, route: route, pinned: !!entry.pinned, savedAt: savedAt };
      if (entry.classicMechanics) rec.classicMechanics = true;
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
          draftPassages = draftGaps = null;
      draftDefaults = false;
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
          if (Array.isArray(item.customPassages) && item.customPassages.length && !loadSavedCustomList().length && typeof api.saveCustomPassageToLibrary === 'function') {
            for (var ci = item.customPassages.length - 1; ci >= 0; ci--) {
              api.saveCustomPassageToLibrary(window, item.customPassages[ci]);
            }
            renderCustomPassageLibrary();
          }
          updateCustomPassageUi();
          if (listeningEl) listeningEl.value = item.listening;
          syncPrintPassageButton();
          if (storyEl) storyEl.value = item.story;
          linkedLesson = item.pathway ? item : null;
          if (adventureEditor) adventureEditor.set(item.adventure || {}, adventureContext(item));
          if (soundBookEl) soundBookEl.value = item.soundBook;
          if (routeEl) routeEl.value = item.route;
          hashStop3 = '';
          if (classicMechEl) classicMechEl.checked = !!item.classicMechanics;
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
          setSavedStatus(copyTextOffline(url) ? ('Copied link for “' + item.title + '” (without student code name).') : ('Link ready for “' + item.title + '”: ' + url));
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
          var saCfg = Object.assign({}, item, {
            learner: 'Explorer',
            stop1: rSpecS ? rSpecS.stop1 : '',
            stop2: rSpecS ? rSpecS.stop2 : '',
            stop3: rSpecS ? rSpecS.stop3 : '',
            previousRoute: stNow.lastRoute,
            defaultUdl: typeof trail.getUdlPrefs === 'function' ? trail.getUdlPrefs() : undefined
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
            id: 't-' + api.hashSeed(copyTitle + '|' + Date.now() + '|' + item.words.slice(0, 40)),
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
        var existingMatch = existingList.filter(function (x) { return x.id === 't-' + api.hashSeed(cfg.title + '|' + cfg.subject + '|' + cfg.seed + '|' + cfg.words.slice(0, 80)); })[0];
        var entry = sanitizeSavedTrail({
          id: 't-' + api.hashSeed(cfg.title + '|' + cfg.subject + '|' + cfg.seed + '|' + cfg.words.slice(0, 80)),
          title: cfg.title,
          subject: cfg.subject,
          words: cfg.words,
          seed: cfg.seed,
          homeLang: cfg.homeLang,
          listening: cfg.listening,
          customPassage: cfg.customPassage || undefined,
          customPassages: cfg.customPassages && cfg.customPassages.length ? cfg.customPassages : undefined,
          story: cfg.story,
          soundBook: cfg.soundBook,
          route: rawRoute,
          classicMechanics: !!cfg.classicMechanics,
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
      if (hasMailbox(parsed) || parsed.pathway || parsed.adventure || parsed.skill || linkedLesson || (resolver && resolver.resolve(parsed))) {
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
      if (typeof parsed.listening === 'string' && listeningEl) {
        listeningEl.value = normalizeListeningChoice(parsed.listening, readCustomPassageFromForm());
        syncPrintPassageButton();
      }
      if (typeof parsed.soundbook === 'string' && soundBookEl) {
        soundBookEl.value = api.soundBookChoice(parsed.soundbook);
      }
      if (typeof parsed.story === 'string' && storyEl) {
        storyEl.value = api.storyChoice(parsed.story);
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
