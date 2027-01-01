// AlloFlow Guided Reading Pathway — Decodable Mini-Books (16 Books), Orthographic Dictation
// (Tactile Mode #8: audio_dictation_spell), and Secondary Clause Assembly (Tactile Mode #9: clause_assemble).
// Plain UMD script (window.AlloReadingPathwayMiniBooks / module.exports).
// Zero AI, zero network, pure DOM SVG specs only, American English, zero overclaiming copy.
(function (root) {
  'use strict';

  var VERSION = 'alloflow-reading-pathway-minibooks/1';

  function hashSeed(str) {
    var s = String(str || 'mb');
    var h = 2166136261;
    for (var i = 0; i < s.length; i += 1) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function shuffle(list, seedStr) {
    var arr = Array.isArray(list) ? list.slice() : [];
    var s = hashSeed(seedStr);
    for (var i = arr.length - 1; i > 0; i -= 1) {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      var j = s % (i + 1);
      var t = arr[i];
      arr[i] = arr[j];
      arr[j] = t;
    }
    return arr;
  }

  // ==================== 1. PURE-DOM SCENE ART PALETTE FOR MINI-BOOK PAGES ====================
  var BOOK_SCENES = {
    meadow: { bg: '#e0f2fe', shapes: [['ellipse', { cx: 60, cy: 96, rx: 90, ry: 30, fill: '#86efac' }], ['circle', { cx: 145, cy: 24, r: 14, fill: '#f59e0b' }], ['circle', { cx: 45, cy: 66, r: 9, fill: '#f43f5e' }], ['rect', { x: 43, y: 74, width: 4, height: 14, fill: '#15803d' }]] },
    pond: { bg: '#dbeafe', shapes: [['ellipse', { cx: 90, cy: 84, rx: 74, ry: 22, fill: '#38bdf8' }], ['ellipse', { cx: 35, cy: 96, rx: 55, ry: 18, fill: '#4ade80' }], ['circle', { cx: 132, cy: 52, r: 12, fill: '#fde047' }]] },
    cottage: { bg: '#fef3c7', shapes: [['rect', { x: 48, y: 44, width: 84, height: 48, rx: 4, fill: '#f97316' }], ['polygon', { points: '40,46 90,14 140,46', fill: '#9a3412' }], ['rect', { x: 80, y: 64, width: 20, height: 28, fill: '#fde68a' }], ['rect', { x: 56, y: 54, width: 16, height: 14, fill: '#bae6fd' }]] },
    harbor: { bg: '#e0f2fe', shapes: [['rect', { x: 0, y: 68, width: 180, height: 32, rx: 10, fill: '#0284c7' }], ['rect', { x: 8, y: 54, width: 38, height: 18, rx: 3, fill: '#78350f' }], ['polygon', { points: '56,66 132,66 120,80 68,80', fill: '#b45309' }], ['polygon', { points: '92,20 92,62 126,62', fill: '#ffffff' }], ['rect', { x: 89, y: 20, width: 4, height: 46, fill: '#475569' }]] },
    forest: { bg: '#dcfce7', shapes: [['polygon', { points: '42,84 62,24 82,84', fill: '#15803d' }], ['polygon', { points: '96,84 120,18 144,84', fill: '#166534' }], ['rect', { x: 58, y: 84, width: 8, height: 14, fill: '#78350f' }], ['rect', { x: 116, y: 84, width: 8, height: 14, fill: '#78350f' }]] },
    lighthouse: { bg: '#ede9fe', shapes: [['rect', { x: 0, y: 76, width: 180, height: 24, rx: 10, fill: '#1d4ed8' }], ['polygon', { points: '76,76 82,22 98,22 104,76', fill: '#ffffff' }], ['rect', { x: 80, y: 14, width: 20, height: 10, fill: '#f59e0b' }], ['polygon', { points: '100,18 164,8 164,30', fill: '#fef08a', opacity: 0.7 }]] },
    observatory: { bg: '#e0e7ff', shapes: [['rect', { x: 52, y: 54, width: 76, height: 40, rx: 4, fill: '#3730a3' }], ['path', { d: 'M 54 54 A 36 32 0 0 1 126 54 Z', fill: '#6366f1' }], ['circle', { cx: 30, cy: 24, r: 4, fill: '#f59e0b' }], ['circle', { cx: 148, cy: 20, r: 5, fill: '#f59e0b' }]] },
    summit: { bg: '#fef9c3', shapes: [['polygon', { points: '16,96 76,22 136,96', fill: '#0f766e' }], ['polygon', { points: '84,96 132,34 176,96', fill: '#115e59' }], ['polygon', { points: '62,40 76,22 90,40', fill: '#ffffff' }]] },
    academic: { bg: '#f1f5f9', shapes: [['rect', { x: 24, y: 20, width: 132, height: 64, rx: 8, fill: '#ffffff', stroke: '#3730a3', 'stroke-width': 2 }], ['rect', { x: 38, y: 34, width: 42, height: 36, rx: 4, fill: '#e0e7ff' }], ['rect', { x: 92, y: 36, width: 50, height: 6, rx: 3, fill: '#3730a3' }], ['rect', { x: 92, y: 50, width: 38, height: 6, rx: 3, fill: '#059669' }], ['rect', { x: 92, y: 64, width: 44, height: 6, rx: 3, fill: '#64748b' }]] },
  };

  function buildSceneSvg(doc, sceneKey) {
    if (!doc || typeof doc.createElementNS !== 'function') return null;
    var spec = BOOK_SCENES[sceneKey] || BOOK_SCENES.meadow;
    var ns = 'http://www.w3.org/2000/svg';
    var svg = doc.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 180 100');
    svg.setAttribute('class', 'pw-book-svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    var bg = doc.createElementNS(ns, 'rect');
    bg.setAttribute('width', '180');
    bg.setAttribute('height', '100');
    bg.setAttribute('rx', '12');
    bg.setAttribute('fill', spec.bg);
    svg.appendChild(bg);
    (spec.shapes || []).forEach(function (sh) {
      var node = doc.createElementNS(ns, sh[0]);
      var attrs = sh[1] || {};
      Object.keys(attrs).forEach(function (k) { node.setAttribute(k, String(attrs[k])); });
      svg.appendChild(node);
    });
    return svg;
  }

  // ==================== 2. 16 INTERACTIVE MINI-BOOKS (STEPS 1-10 DECODABLE + STEPS 11-16 POWERUP) ====================
  var MINI_BOOKS = {
    1: {
      step: 1, title: 'Sam in the Sun', patternFocus: 'Listening for /s/, /m/, /t/ & rhymes',
      focusWords: ['sun', 'sits', 'map', 'mat', 'cat', 'naps'],
      pages: [
        { scene: 'meadow', text: 'Sam sits in the warm sun.', focusWords: ['Sam', 'sits', 'sun'] },
        { scene: 'meadow', text: 'Sam sees a small map on a mat.', focusWords: ['Sam', 'map', 'mat'] },
        { scene: 'pond', text: 'Tap, tap, tap! A cat naps by Sam.', focusWords: ['Tap', 'cat', 'naps'] },
        { scene: 'meadow', text: 'Sam and the cat sit in the sun.', focusWords: ['Sam', 'cat', 'sun'] },
      ],
      checkQuestions: [
        {
          prompt: 'What does Sam see on the mat?',
          choices: ['A big hat', 'A small map', 'A red cup'],
          answer: 1,
          feedback: 'Page 2 says Sam sees a small map on a mat.',
        },
        {
          prompt: 'Which two words from the story rhyme with the same -at ending?',
          choices: ['sun and sits', 'map and naps', 'mat and cat'],
          answer: 2,
          feedback: 'Mat and cat both end with the rhyming chunk -at.',
        },
      ],
    },
    2: {
      step: 2, title: 'Pip and the Big Map', patternFocus: 'First & last letter sounds (p, b, m, t, d, n)',
      focusWords: ['big', 'tan', 'map', 'pond', 'mud', 'pin'],
      pages: [
        { scene: 'cottage', text: 'Pip had a big tan map.', focusWords: ['Pip', 'big', 'map'] },
        { scene: 'pond', text: 'Pip ran to the pond with Ben.', focusWords: ['Pip', 'ran', 'Ben'] },
        { scene: 'forest', text: 'Ben dug in the mud and found a tin pin.', focusWords: ['Ben', 'mud', 'pin'] },
        { scene: 'cottage', text: 'Pip and Ben did a fun jig!', focusWords: ['Pip', 'fun', 'jig'] },
      ],
      checkQuestions: [
        {
          prompt: 'What did Ben find when he dug in the mud?',
          choices: ['A tin pin', 'A red hat', 'A wet log'],
          answer: 0,
          feedback: 'Page 3 tells us Ben dug in the mud and found a tin pin.',
        },
        {
          prompt: 'Why did Pip and Ben do a fun jig at the end?',
          choices: ['They wanted to take a nap.', 'They felt happy after finding the tin pin.', 'They lost their tan map.'],
          answer: 1,
          feedback: 'After finding the tin pin in the mud, Pip and Ben celebrated with a fun jig.',
        },
      ],
    },
    3: {
      step: 3, title: 'The Red Hen at the Pond', patternFocus: 'Short-vowel CVC words (a, e, i, o, u)',
      focusWords: ['red', 'hen', 'log', 'bug', 'cup', 'hut'],
      pages: [
        { scene: 'pond', text: 'A red hen sat on a wet log by the pond.', focusWords: ['red', 'hen', 'log'] },
        { scene: 'pond', text: 'A big bug fell into a cup in the mud.', focusWords: ['big', 'bug', 'cup'] },
        { scene: 'meadow', text: 'The red hen did not peck the bug. She let it hop!', focusWords: ['hen', 'not', 'hop'] },
        { scene: 'cottage', text: 'Then the red hen ran back to her warm hut.', focusWords: ['red', 'ran', 'hut'] },
      ],
      checkQuestions: [
        {
          prompt: 'Where did the big bug fall?',
          choices: ['Into a red hut', 'Onto a dry mat', 'Into a cup in the mud'],
          answer: 2,
          feedback: 'Page 2 says the big bug fell into a cup in the mud.',
        },
        {
          prompt: 'What does the hen show by letting the bug hop away?',
          choices: ['She is gentle and leaves the bug unharmed.', 'She cannot see the pond.', 'She is looking for a map.'],
          answer: 0,
          feedback: 'The hen did not peck the bug and let it hop away instead.',
        },
      ],
    },
    4: {
      step: 4, title: 'Chip and the Ship Shop', patternFocus: 'Consonant digraphs (sh, ch, th, wh, ck)',
      focusWords: ['dock', 'ship', 'shop', 'thick', 'shell', 'fish'],
      pages: [
        { scene: 'harbor', text: 'Chip ran down the dock to the bright ship shop.', focusWords: ['Chip', 'dock', 'ship', 'shop'] },
        { scene: 'harbor', text: 'Beth held a thick shell with a shiny spot.', focusWords: ['Beth', 'thick', 'shell'] },
        { scene: 'harbor', text: 'Which red ship can rush past the big rock?', focusWords: ['Which', 'ship', 'rush', 'rock'] },
        { scene: 'lighthouse', text: 'Chip and Beth had fresh fish snacks on the bench.', focusWords: ['Chip', 'fresh', 'fish', 'bench'] },
      ],
      checkQuestions: [
        {
          prompt: 'What did Beth hold at the harbor?',
          choices: ['A wooden oar', 'A thick shell with a shiny spot', 'A yellow coat'],
          answer: 1,
          feedback: 'Page 2 says Beth held a thick shell with a shiny spot.',
        },
        {
          prompt: 'Which two words from the story start with the /sh/ digraph?',
          choices: ['ship and shell', 'dock and rock', 'bench and snacks'],
          answer: 0,
          feedback: 'Ship and shell both begin with the two-letter digraph sh for /sh/.',
        },
      ],
    },
    5: {
      step: 5, title: 'Frog on the Pine Trail', patternFocus: 'Consonant blends (fr, tr, cl, sp, st, gr)',
      focusWords: ['brisk', 'green', 'frog', 'slid', 'stump', 'grass'],
      pages: [
        { scene: 'forest', text: 'A brisk green frog hopped onto the pine trail.', focusWords: ['brisk', 'green', 'frog', 'trail'] },
        { scene: 'pond', text: 'Plop! Splash! The frog slid off a slick flat rock.', focusWords: ['Splash', 'frog', 'slid', 'flat'] },
        { scene: 'forest', text: 'Clap, clap! Trent spotted ten bright stars past the stump.', focusWords: ['Clap', 'spotted', 'stump'] },
        { scene: 'meadow', text: 'The glad frog slept on a soft clump of grass.', focusWords: ['glad', 'slept', 'clump', 'grass'] },
      ],
      checkQuestions: [
        {
          prompt: 'Where did the frog sleep at the end of the story?',
          choices: ['On a slick flat rock', 'Inside a wooden stump', 'On a soft clump of grass'],
          answer: 2,
          feedback: 'Page 4 says the glad frog slept on a soft clump of grass.',
        },
        {
          prompt: 'What clue tells you it is evening on the pine trail?',
          choices: ['The frog slid off a rock.', 'Trent spotted ten bright stars in the sky.', 'The grass felt soft.'],
          answer: 1,
          feedback: 'Spotting ten bright stars past the stump shows night was falling.',
        },
      ],
    },
    6: {
      step: 6, title: 'Kate and the Kite by the Lake', patternFocus: 'Silent-e long vowels (a_e, i_e, o_e, u_e)',
      focusWords: ['rode', 'bike', 'lake', 'wide', 'kite', 'cake'],
      pages: [
        { scene: 'pond', text: 'Kate rode her fine bike down the pine lane to the lake.', focusWords: ['Kate', 'rode', 'bike', 'lake'] },
        { scene: 'meadow', text: 'Dave gave Kate a wide kite with a long white rope.', focusWords: ['Dave', 'wide', 'kite', 'rope'] },
        { scene: 'pond', text: 'The kite rose high above the huge waves at noon.', focusWords: ['kite', 'rose', 'huge', 'waves'] },
        { scene: 'cottage', text: 'Back home, Kate and Dave ate warm cake and smiled.', focusWords: ['home', 'cake', 'smiled'] },
      ],
      checkQuestions: [
        {
          prompt: 'How did Kate travel down the pine lane to the lake?',
          choices: ['She rode her fine bike.', 'She sailed a small boat.', 'She walked with a lantern.'],
          answer: 0,
          feedback: 'Page 1 says Kate rode her fine bike down the pine lane.',
        },
        {
          prompt: 'In kite, bike, and wide, what job does the final silent e do?',
          choices: ['It adds an extra syllable.', 'It makes the vowel short like in kit.', 'It signals the long /i/ sound while staying silent.'],
          answer: 2,
          feedback: 'Final silent e makes the vowel say its long name in kite, bike, and wide.',
        },
      ],
    },
    7: {
      step: 7, title: 'Rain Day at the Boat Bay', patternFocus: 'Vowel teams (ai, ay, ee, ea, oa, ow)',
      focusWords: ['rain', 'bay', 'green', 'oak', 'coat', 'toast'],
      pages: [
        { scene: 'harbor', text: 'Gray rain clouds floated slowly over the calm bay.', focusWords: ['Gray', 'rain', 'floated', 'bay'] },
        { scene: 'harbor', text: 'Dean waited near the green oak pier to see the sailboat.', focusWords: ['Dean', 'waited', 'green', 'sailboat'] },
        { scene: 'lighthouse', text: 'Each team member wore a yellow coat and waved from the bow.', focusWords: ['Each', 'team', 'yellow', 'coat'] },
        { scene: 'cottage', text: 'Later they ate sweet peach toast while the rain tapped the pane.', focusWords: ['sweet', 'peach', 'toast', 'rain'] },
      ],
      checkQuestions: [
        {
          prompt: 'What did the team members wear on the sailboat?',
          choices: ['Blue scarves', 'Yellow coats', 'Thick boots'],
          answer: 1,
          feedback: 'Page 3 says each team member wore a yellow coat.',
        },
        {
          prompt: 'Why did the group move inside to eat sweet peach toast?',
          choices: ['Rain was falling outside and tapping the window pane.', 'The sailboat lost its anchor.', 'The pier closed at sunrise.'],
          answer: 0,
          feedback: 'Page 4 mentions the rain tapping the pane while they ate warm toast inside.',
        },
      ],
    },
    8: {
      step: 8, title: 'The Star Lighthouse', patternFocus: 'R-controlled vowels & diphthongs (ar, or, er, oi, oy, ou)',
      focusWords: ['harbor', 'dark', 'loud', 'horn', 'storm', 'south'],
      pages: [
        { scene: 'lighthouse', text: 'Far past the harbor, a tall lighthouse stood near dark rocks.', focusWords: ['Far', 'harbor', 'dark'] },
        { scene: 'lighthouse', text: 'Roy heard the loud horn warn boats through the storm.', focusWords: ['Roy', 'loud', 'horn', 'storm'] },
        { scene: 'observatory', text: 'With her sharp lantern beam, the keeper pointed south.', focusWords: ['sharp', 'pointed', 'south'] },
        { scene: 'lighthouse', text: 'At morning, joyful gulls circled over the calm port.', focusWords: ['morning', 'joyful', 'port'] },
      ],
      checkQuestions: [
        {
          prompt: 'Which direction did the keeper point with her lantern beam?',
          choices: ['North', 'East', 'South'],
          answer: 2,
          feedback: 'Page 3 says the keeper pointed south with her sharp lantern beam.',
        },
        {
          prompt: 'Why did the lighthouse sound a loud horn during the storm?',
          choices: ['To wake up the gulls', 'To warn boats away from the dark rocks', 'To signal morning arrival'],
          answer: 1,
          feedback: 'Page 2 explains the loud horn warned boats through the storm near the dark rocks.',
        },
      ],
    },
    9: {
      step: 9, title: 'Sunset at the Observatory', patternFocus: 'Two- & three-syllable division (VC/CV, V/CV, C+le)',
      focusWords: ['sunset', 'basket', 'gentle', 'maple', 'garden', 'silver'],
      pages: [
        { scene: 'observatory', text: 'Before sunset, Maya packed a notebook inside her canvas basket.', focusWords: ['sunset', 'notebook', 'canvas', 'basket'] },
        { scene: 'observatory', text: 'A gentle breeze rustled the maple leaves along the hilltop garden.', focusWords: ['gentle', 'maple', 'hilltop', 'garden'] },
        { scene: 'observatory', text: 'Inside the silver dome, planets appeared like tiny lanterns.', focusWords: ['Inside', 'silver', 'planets', 'lanterns'] },
        { scene: 'summit', text: 'Maya sketched Saturn and smiled at the quiet autumn sky.', focusWords: ['sketched', 'Saturn', 'quiet', 'autumn'] },
      ],
      checkQuestions: [
        {
          prompt: 'What did Maya pack inside her canvas basket?',
          choices: ['A notebook', 'A telescope lens', 'A warm blanket'],
          answer: 0,
          feedback: 'Page 1 says Maya packed a notebook inside her canvas basket.',
        },
        {
          prompt: 'Why did Maya bring a notebook to the observatory?',
          choices: ['To list garden plants', 'To write a shopping list', 'To sketch planets like Saturn that she observed'],
          answer: 2,
          feedback: 'Page 4 connects back to her notebook: Maya sketched Saturn inside the dome.',
        },
      ],
    },
    10: {
      step: 10, title: 'Trail Builders at Word Summit', patternFocus: 'Prefixes, suffixes & Latin roots (re-, un-, pre-, -ful, -less)',
      focusWords: ['helpful', 'previewed', 'unsteady', 'uneven', 'reconstructed', 'thankful'],
      pages: [
        { scene: 'summit', text: 'A helpful volunteer crew previewed the steep rocky footpath before sunrise.', focusWords: ['helpful', 'previewed', 'footpath'] },
        { scene: 'summit', text: 'Heavy spring runoff had made wooden bridges unsteady and uneven.', focusWords: ['unsteady', 'uneven', 'wooden'] },
        { scene: 'forest', text: 'Working carefully, the team reconstructed solid stone steps across the brook.', focusWords: ['carefully', 'reconstructed'] },
        { scene: 'summit', text: 'Hikers felt thankful for a clear, dependable trail up to the overlook.', focusWords: ['thankful', 'dependable', 'overlook'] },
      ],
      checkQuestions: [
        {
          prompt: 'What caused the wooden bridges to become unsteady and uneven?',
          choices: ['Fallen autumn leaves', 'Heavy spring runoff', 'Winter snowdrifts'],
          answer: 1,
          feedback: 'Page 2 states that heavy spring runoff made the wooden bridges unsteady and uneven.',
        },
        {
          prompt: 'Using the word parts re- (again) and con- + struct (build), what does RECONSTRUCTED mean?',
          choices: ['Built back together again', 'Took apart completely', 'Walked across quickly'],
          answer: 0,
          feedback: 'Re- means again and struct means build, so the team built solid stone steps back together.',
        },
      ],
    },
    11: {
      step: 11, title: 'Folio 11: Designing Cooler City Blocks', patternFocus: 'PowerUp Bridge I — Prefixes, Clauses & Main Idea',
      focusWords: ['treeless', 'reveal', 'reconstruct', 'sidewalks', 'dependable', 'rainfall'],
      pages: [
        { scene: 'academic', text: 'Summer satellite maps reveal that treeless asphalt blocks trap heat long after sunset.', focusWords: ['treeless', 'reveal', 'sunset'] },
        { scene: 'academic', text: 'When crews reconstruct bare curbs into planted tree pits, shaded sidewalks drop ten degrees.', focusWords: ['reconstruct', 'sidewalks'] },
        { scene: 'academic', text: 'Because newly planted saplings need dependable moisture, student watering teams track weekly rainfall.', focusWords: ['dependable', 'rainfall'] },
        { scene: 'academic', text: 'Simple urban forestry plans lower energy demand while making neighborhood walks more comfortable.', focusWords: ['forestry', 'comfortable'] },
      ],
      checkQuestions: [
        {
          prompt: 'How much cooler can shaded sidewalks become after crews plant street trees?',
          choices: ['Two degrees cooler', 'Five degrees cooler', 'Ten degrees cooler'],
          answer: 2,
          feedback: 'Page 2 reports that shaded sidewalks drop ten degrees when bare curbs become planted tree pits.',
        },
        {
          prompt: 'Why do student watering teams track weekly rainfall?',
          choices: ['To measure satellite orbit speed', 'To ensure newly planted saplings receive dependable moisture', 'To estimate asphalt thickness'],
          answer: 1,
          feedback: 'Page 3 explains newly planted saplings need dependable moisture, so students monitor rainfall.',
        },
      ],
    },
    12: {
      step: 12, title: 'Folio 12: Restoring Tidal Alewife Runs', patternFocus: 'PowerUp Bridge II — Latin Roots (tract, struct, port) & Evidence',
      focusWords: ['migrate', 'obstructed', 'fraction', 'extracted', 'constructed', 'documented'],
      pages: [
        { scene: 'academic', text: 'Each spring, silver alewives migrate from ocean bays into freshwater ponds to spawn.', focusWords: ['migrate', 'freshwater'] },
        { scene: 'academic', text: 'Old concrete dams once obstructed rivers, cutting historic fish runs down to a fraction.', focusWords: ['obstructed', 'historic', 'fraction'] },
        { scene: 'academic', text: 'Engineers extracted collapsed culverts and constructed gently sloped rock fishways.', focusWords: ['extracted', 'constructed'] },
        { scene: 'academic', text: 'Within five seasons, volunteer counters documented hundreds of thousands of returning fish.', focusWords: ['volunteer', 'documented'] },
      ],
      checkQuestions: [
        {
          prompt: 'What did engineers build after removing collapsed culverts?',
          choices: ['Gently sloped rock fishways', 'Higher concrete walls', 'Floating ocean docks'],
          answer: 0,
          feedback: 'Page 3 states engineers extracted collapsed culverts and constructed gently sloped rock fishways.',
        },
        {
          prompt: 'Both OBSTRUCTED and CONSTRUCTED share the Latin root STRUCT (build). How do their prefixes contrast?',
          choices: ['Both mean tearing stone apart.', 'Both mean carrying water downstream.', 'Ob- (against/blocking) contrasts with con- (building together).'],
          answer: 2,
          feedback: 'Old dams built a barrier against flow (obstructed), whereas fishways were built together (constructed) to restore passage.',
        },
      ],
    },
    13: {
      step: 13, title: 'Folio 13: Chronology Inside Tree Rings', patternFocus: 'PowerUp Builder I — Greek Roots (chron, bio, geo) & Inference',
      focusWords: ['biological', 'archive', 'abundant', 'prolonged', 'chronologies', 'centuries'],
      pages: [
        { scene: 'academic', text: 'Every growth season leaves a distinct ring inside a tree trunk, forming a biological archive.', focusWords: ['biological', 'archive'] },
        { scene: 'academic', text: 'Wide rings indicate abundant rainfall, whereas narrow rings record prolonged drought years.', focusWords: ['abundant', 'prolonged'] },
        { scene: 'academic', text: 'By matching overlapping ring patterns across timber beams, scientists build precise chronologies.', focusWords: ['overlapping', 'chronologies'] },
        { scene: 'academic', text: 'Because wooden rafters survive for centuries, dendrochronology extends climate records far beyond weather stations.', focusWords: ['dendrochronology', 'centuries'] },
      ],
      checkQuestions: [
        {
          prompt: 'What do narrow tree rings indicate about past weather?',
          choices: ['Abundant spring rainfall', 'Prolonged drought years', 'Severe winter windstorms'],
          answer: 1,
          feedback: 'Page 2 contrasts wide rings (abundant rainfall) with narrow rings (prolonged drought years).',
        },
        {
          prompt: 'How can dendrochronology extend climate records further back than modern weather stations?',
          choices: ['Scientists match overlapping ring patterns from old wooden beams that last centuries.', 'Weather stations copy data from soil fossils.', 'Trees grow faster inside historic buildings.'],
          answer: 0,
          feedback: 'Pages 3 and 4 explain that matching overlapping rings in centuries-old rafters builds long climate chronologies.',
        },
      ],
    },
    14: {
      step: 14, title: 'Folio 14: Acoustic Design in Quiet Classrooms', patternFocus: 'PowerUp Builder II — Cohesion, Transitions & Author Craft',
      focusWords: ['perception', 'unfamiliar', 'consequently', 'consonant', 'reverberation', 'acoustics'],
      pages: [
        { scene: 'academic', text: 'Clear speech perception matters especially when students are decoding unfamiliar academic vocabulary.', focusWords: ['perception', 'unfamiliar'] },
        { scene: 'academic', text: 'Hard tile floors and bare walls bounce echoes across the room; consequently, soft consonant sounds blur.', focusWords: ['consequently', 'consonant'] },
        { scene: 'academic', text: 'Nevertheless, modest upgrades such as felt ceiling panels and tennis-ball chair glides reduce reverberation significantly.', focusWords: ['Nevertheless', 'reverberation', 'significantly'] },
        { scene: 'academic', text: 'Educators note that calmer room acoustics help multilingual learners and early readers concentrate longer.', focusWords: ['acoustics', 'multilingual', 'concentrate'] },
      ],
      checkQuestions: [
        {
          prompt: 'What happens when hard tile floors and bare walls bounce echoes across a classroom?',
          choices: ['Ceiling panels fall loose.', 'Chairs slide faster.', 'Soft consonant sounds blur.'],
          answer: 2,
          feedback: 'Page 2 states that bounced echoes cause soft consonant sounds to blur.',
        },
        {
          prompt: 'Why does Page 3 open with the transition NEVERTHELESS?',
          choices: ['To repeat the exact same problem', 'To pivot from the echo problem to practical low-cost solutions', 'To conclude that classrooms cannot change'],
          answer: 1,
          feedback: 'Nevertheless signals a contrast: despite hard-surface echoes, modest upgrades significantly reduce reverberation.',
        },
      ],
    },
    15: {
      step: 15, title: 'Folio 15: Empirical Testing of Oyster Reefs', patternFocus: 'PowerUp Stretch I — Multi-Morpheme Analysis & Argument Evidence',
      focusWords: ['empirical', 'restored', 'unprotected', 'sensors', 'corroborated', 'salinity'],
      pages: [
        { scene: 'academic', text: 'Coastal engineers wanted empirical evidence showing whether restored oyster reefs soften storm waves.', focusWords: ['empirical', 'restored'] },
        { scene: 'academic', text: 'Research teams placed pressure sensors behind natural reefs and beside unprotected muddy banks.', focusWords: ['unprotected', 'sensors'] },
        { scene: 'academic', text: 'Wave-height readings corroborated computer models: dense oyster beds absorbed nearly forty percent of incoming energy.', focusWords: ['corroborated', 'absorbed'] },
        { scene: 'academic', text: 'Although reefs require calm salinity ranges to establish, living shorelines grow stronger after each tide.', focusWords: ['salinity', 'establish'] },
      ],
      checkQuestions: [
        {
          prompt: 'About how much incoming wave energy did dense oyster beds absorb?',
          choices: ['Nearly forty percent', 'About ten percent', 'Almost ninety percent'],
          answer: 0,
          feedback: 'Page 3 reports that dense oyster beds absorbed nearly forty percent of incoming wave energy.',
        },
        {
          prompt: 'Why did researchers place pressure sensors beside unprotected muddy banks as well as behind reefs?',
          choices: ['To count passing boats', 'To raise water salinity', 'To compare wave height with and without an oyster reef'],
          answer: 2,
          feedback: 'Measuring both protected reefs and unprotected banks gives a direct comparison to verify reef impact.',
        },
      ],
    },
    16: {
      step: 16, title: 'Folio 16: Synthesizing Local Library Access Studies', patternFocus: 'PowerUp Stretch II — Cross-Text Synthesis & Calibrated Claims',
      focusWords: ['eliminated', 'renewals', 'steadily', 'criteria', 'transparent', 'sustain'],
      pages: [
        { scene: 'academic', text: 'Source A tracked elementary borrowing across twelve towns after libraries eliminated overdue book fines.', focusWords: ['eliminated', 'elementary'] },
        { scene: 'academic', text: 'Within one year, family card renewals rose twenty-two percent, and long-overdue titles returned steadily.', focusWords: ['renewals', 'steadily'] },
        { scene: 'academic', text: 'Source B observed that small branch budgets still required clear replacement criteria for permanently lost copies.', focusWords: ['criteria', 'permanently'] },
        { scene: 'academic', text: 'Synthesizing both studies suggests fine-free policies widen reading access while transparent replacement rules sustain collections.', focusWords: ['Synthesizing', 'transparent', 'sustain'] },
      ],
      checkQuestions: [
        {
          prompt: 'What happened to family card renewals within one year after libraries eliminated overdue fines?',
          choices: ['They dropped ten percent.', 'They rose twenty-two percent.', 'They stayed unchanged.'],
          answer: 1,
          feedback: 'Page 2 notes that family card renewals rose twenty-two percent within one year.',
        },
        {
          prompt: 'How does Source B refine the finding from Source A?',
          choices: ['It adds that small branches still need clear rules for permanently lost books.', 'It argues that overdue fines increased renewals.', 'It proves twelve towns closed their libraries.'],
          answer: 0,
          feedback: 'Synthesizing both studies pairs fine-free access (Source A) with transparent replacement criteria (Source B).',
        },
      ],
    },
  };

  function getMiniBook(step) {
    var s = Math.max(1, Math.min(16, Math.round(Number(step) || 1)));
    return MINI_BOOKS[s] || MINI_BOOKS[1];
  }

  // Conservative word maps for shared reading. A teacher confirms prerequisite
  // sounds and exception words. Unlisted words always go to the adult reader.
  // The short texts are separate from the narrated books and all scored items.
  var EARLY_GUIDES = {
    1: [
      'Listen first. No independent print reading is expected.',
      '', '',
      'Say sun. Stretch /s/ and blend it back into sun. Which starts the same, sock or map? Accept a spoken, signed or pointed response.',
      'What was Sam doing when the cat came by? Retell the story in order.'
    ],
    2: [
      'Connect sounds to letters. Keep print supported while the vowel correspondences are still being taught.',
      '', '',
      'Say map without showing a picture. Move a counter for each sound. Replace /m/ with /t/. Blend the sounds and choose the first letter of tap.',
      'Who found a pin? What would you want to look for in the mud?'
    ],
    3: [
      'Check the five short vowels, single consonant sounds and blending of VC and CVC words. Include h, b, g, d, t, r, l, n, s, w, m, p and c for /k/.',
      'red hen sat on wet log big bug cup in mud did not let it hop ran hut hid dug got up rug pup sun hot tub get',
      'a the',
      'Say bug. Move a counter for each sound. Replace /b/ with /r/ and blend. Write rug from speech, then try the invented word mip.',
      'How did the hen treat the bug? Retell what happened. Compare with an event in a short reading.',
      [
        ['A Red Hen', 'A red hen sat on a log. A big bug hid in a cup. The hen did not get the bug. The bug ran up the log.', 'Where did the bug hide?'],
        ['A Wet Rug', 'A pup got wet in a tub. The pup ran. It sat on a red rug. The rug got wet.', 'Why might the rug be wet?'],
        ['In the Sun', 'A hen sat in the sun. The hen got hot. The hen ran. It sat in a tub.', 'Where was the hen at the end?']
      ]
    ],
    4: [
      'Add sh, ch, th, wh and final ck. Check the ending in shell. Read a digraph as one sound. Check short vowels and single consonants first.',
      'chip ran dock ship shop beth thick shell with which red can rush big rock had fish on dish shut got back sack in at sat not net wet ten it hid mud nap',
      'a the to',
      'Say shop. Change /sh/ to /ch/ and blend. Spell chop without seeing it. Try the invented word chab. Accept pointing to letters or using a keyboard.',
      'What did Chip and Beth do near the water? Tell which details came from the story.',
      [
        ['Chip at the Dock', 'Chip had a fish in a dish. The dish sat on the dock. Chip got a net. The fish hid in a shell.', 'Where did the fish hide?'],
        ['A Wet Sack', 'Beth got a sack. A big shell sat in the sack. The shell had mud on it. Beth got the sack wet.', 'What was in the sack?'],
        ['The Red Ship', 'A red ship sat at the dock. Chip got on it. Chip had a nap. It got back at ten.', 'When did the ship get back?']
      ]
    ],
    5: [
      'Add initial and final consonant blends and keep each sound. Review short vowels, digraphs, ck and doubled endings such as ss and ff.',
      'brisk frog plop splash slid off slick flat rock clap trent ten past stump glad slept on soft clump grass ran sat in pond wet got back and skunk hit log mud went up hill hid big bent hand lift did not it',
      'a the of',
      'Say slip. Tap four sounds. Remove /s/ and blend again. Spell lip and slip by ear. Try the invented word frup.',
      'Which words helped you picture the frog? Use one of them to describe a different animal.',
      [
        ['A Frog on a Rock', 'A frog sat on a flat rock. The rock got wet. The frog slid off. Splash! It went in the pond.', 'What made the frog slip?'],
        ['Trent and the Log', 'Trent ran up a hill. A big log sat in the mud. Trent bent and got a hand on it. The log did not lift.', 'What was hard for Trent?'],
        ['A Skunk in the Grass', 'A skunk hid in a clump of grass. A frog hit a log. The skunk ran past the stump. The frog hid.', 'Name one thing the frog did.']
      ]
    ],
    6: [
      'Add silent e in a_e, i_e, o_e and u_e. Check /w/ in white and the two sounds of long u. Preview words whose final e does another job.',
      'kate rode fine bike pine lane lake dave wide kite with white rope rose at back home and ate cake',
      'a the to her gave',
      'Read kit and kite. Cover the e and read again. Spell cap, then cape. Test the change with a different pair.',
      'How did Kate get to the lake? Explain what had to happen for the kite to rise.'
    ],
    7: [
      'Add ai, ay, ee, ea for long e, oa and ow for long o. Check earlier blends and silent e. Preview endings and words with more than one syllable.',
      'gray rain bay dean green oak see each team coat from ate sweet peach toast while pane',
      'the to they',
      'Build rain and day. Spell chain and play from speech. Explain where each vowel team appears in the word.',
      'What do you know about the weather? Use a detail from the story.'
    ],
    8: [
      'Add ar, or, er, oi, oy and ou. Confirm local pronunciations and earlier teams. Preview unfamiliar place words.',
      'far past dark roy loud horn storm with sharp beam south at port',
      'a the her',
      'Blend bark and storm. Spell farm and fork. Compare the vowel in boy and coin.',
      'Retell what the lighthouse keeper did. How might that help a boat?'
    ],
    9: [
      'Add closed and open syllables and final consonant plus le. Try a different division if the first pronunciation does not make sense.',
      'sunset notebook inside canvas basket maple hilltop garden silver dome like at',
      'a the and',
      'Mark the vowel sounds in sunset. Blend each syllable and read the whole word. Spell basket, then check the two parts.',
      'Which setting details tell you about the time of day? Explain your reasoning.'
    ],
    10: [
      'Add the meaningful parts re-, un-, pre-, -ful and -less. Confirm each base word before asking for independent reading.',
      'helpful steep trail before sunrise spring had made wooden steps across hikers thankful clear up',
      'a the to and for',
      'Build helpful and helpless. Say each meaning, then spell both words from dictation. Apply the same endings to hope.',
      'Identify the problem on the trail. How did the builders address it?'
    ]
  };

  function getReadingGuide(step) {
    var book = getMiniBook(step), row = EARLY_GUIDES[book.step];
    if (!row) return null;
    var known = row[1].split(' '), exceptions = row[2].split(' ');
    function mapWords(text) {
      var list = text.toLowerCase().match(/[a-z'-]+/g) || [];
      var out = { taught: [], exception: [], together: [] };
      list.forEach(function (word, i) {
        if (list.indexOf(word) !== i) return;
        var target = exceptions.includes(word) ? 'exception' : known.includes(word) ? 'taught' : 'together';
        out[target].push(word);
      });
      return out;
    }
    return {
      before: row[0], sounds: row[3], retell: row[4],
      pages: book.pages.map(function (p) { return mapWords(p.text); }),
      readings: (row[5] || []).map(function (r, index) {
        return { id: 'daily-' + book.step + '-' + (index + 1), title: r[0], text: r[1], retell: r[2],
          words: mapWords(r[0] + ' ' + r[1]) };
      })
    };
  }

  // ==================== 3. TACTILE MODE #8: 68 AUDIO-DICTATION ORTHOGRAPHIC MAPPING ITEMS (STEPS 2-16) ====================
  var VOWEL_GRAPHEME_RE = /^(?:a|e|i|o|u|ai|ay|ee|ea|oa|oo|ou|ow|oi|oy|aw|au|ar|er|ir|or|ur)$/i;
  var FOIL_BLOCKLIST = { crap: 1, shat: 1, shart: 1, damn: 1, hell: 1, piss: 1, shit: 1, ass: 1, cock: 1, dick: 1, slut: 1, mun: 1 };
  var PREFIX_PART_RE = /^(?:re|un|dis|mis|pre|pro|in|im|il|ir|ex|sub|trans|con|col|cor|contra|syn|sym|auto|bio|geo|hydro|thermo|tele|micro|macro|demo)$/i;
  var SUFFIX_PART_RE = /^(?:ful|full|less|able|ible|tion|sion|ate|sy|cal|logy|graph|gram|scope|meter|ble|bel|ple|pel)$/i;

  function isVowelGrapheme(g) {
    return VOWEL_GRAPHEME_RE.test(String(g || '').trim());
  }

  function swapMatchedGrapheme(word, graphemes, distractor, step) {
    var d = String(distractor || '').trim();
    var list = Array.isArray(graphemes) ? graphemes.slice() : [];
    if (!d || !list.length) return '';
    var dLow = d.toLowerCase();
    var baseLow = String(word || '').toLowerCase();

    if (step >= 9) {
      var bestIdx = -1;
      var bestScore = -1;
      var isPref = PREFIX_PART_RE.test(dLow);
      var isSuff = SUFFIX_PART_RE.test(dLow);
      for (var i = 0; i < list.length; i += 1) {
        var g = String(list[i] || '').toLowerCase();
        if (!g || g === dLow) continue;
        var score = 0;
        if (isPref && i === 0) score += 7;
        if (isSuff && i === list.length - 1) score += 7;
        if (g.charAt(0) === dLow.charAt(0)) score += 4;
        if (g.charAt(g.length - 1) === dLow.charAt(dLow.length - 1)) score += 4;
        if (Math.abs(g.length - dLow.length) <= 1) score += 3;
        for (var bi = 0; bi < dLow.length - 1; bi += 1) {
          if (g.indexOf(dLow.slice(bi, bi + 2)) >= 0) score += 2;
        }
        if (score > bestScore) {
          bestScore = score;
          bestIdx = i;
        }
      }
      if (bestIdx >= 0) {
        var partSwapped = list.slice();
        partSwapped[bestIdx] = d;
        var partWord = partSwapped.join('');
        if (partWord.toLowerCase() !== baseLow && !FOIL_BLOCKLIST[partWord.toLowerCase()]) return partWord;
      }
      return '';
    }

    var dIsVowel = isVowelGrapheme(dLow);
    var hasSilentE = list.length >= 4 && String(list[list.length - 1]).toLowerCase() === 'e';
    var hasOnsetBlend = list.length >= 4 && !isVowelGrapheme(list[0]) && !isVowelGrapheme(list[1]);
    var slots = [];
    for (var s = 0; s < list.length; s += 1) {
      if (dIsVowel && hasSilentE && s === list.length - 1) continue;
      if (dLow === 'ck' && s === 0) continue;
      if (!dIsVowel && hasOnsetBlend && s === 0 && /^[lr]$/.test(dLow)) continue;
      var gLow = String(list[s] || '').toLowerCase();
      if (isVowelGrapheme(gLow) === dIsVowel && gLow !== dLow) slots.push(s);
    }
    if (!dIsVowel && slots.length >= 2) {
      if (dLow === 'ck' || dLow === 'k') {
        slots.sort(function (a, b) { return b - a; });
      } else if (hasOnsetBlend && /^[lrtpk]$/.test(dLow)) {
        var i1 = slots.indexOf(1);
        if (i1 > 0) {
          slots.splice(i1, 1);
          slots.unshift(1);
        }
      }
    }
    for (var si = 0; si < slots.length; si += 1) {
      var swapped = list.slice();
      swapped[slots[si]] = d;
      var cand = swapped.join('');
      var candLow = cand.toLowerCase();
      if (candLow !== baseLow && !FOIL_BLOCKLIST[candLow] && !/^(?:rl|spop|ptop|ck)/.test(candLow)) return cand;
    }
    return '';
  }

  function buildDictationChoices(word, graphemes, distractors, step) {
    var out = [word];
    var list = Array.isArray(distractors) ? distractors.slice() : [];
    // On phonics steps (< 9), try vowel distractors before consonant distractors when both exist
    // so fallback foils prioritize clean vowel-sound contrasts over awkward onset swaps.
    var ordered = step < 9
      ? list.filter(isVowelGrapheme).concat(list.filter(function (d) { return !isVowelGrapheme(d); }))
      : list;
    var candidates = [];
    for (var di = 0; di < ordered.length; di += 1) {
      candidates.push(swapMatchedGrapheme(word, graphemes, ordered[di], step));
    }
    if (step < 9) {
      var backupVowels = ['a', 'e', 'i', 'o', 'u'];
      for (var vi = 0; vi < backupVowels.length; vi += 1) {
        candidates.push(swapMatchedGrapheme(word, graphemes, backupVowels[vi], step));
      }
    }
    candidates.push(word + 's');
    candidates.push(word.length > 2 ? (word.slice(0, -1) + (word.slice(-1) === 'e' ? 'a' : 'e')) : (word + 'e'));
    candidates.push(word + 'ed');
    candidates.push(word + 'er');
    for (var i = 0; i < candidates.length && out.length < 4; i += 1) {
      var cand = String(candidates[i] || '').trim();
      if (cand && !FOIL_BLOCKLIST[cand.toLowerCase()] && out.indexOf(cand) < 0) out.push(cand);
    }
    return out;
  }

  function makeDictation(id, step, word, graphemes, distractors, sentence, cue, ruleTitle, ruleBody) {
    var tilePool = shuffle(graphemes.concat(distractors), id + ':dict');
    var choices = buildDictationChoices(word, graphemes, distractors, step);
    var isPartMode = step >= 9;
    return {
      id: id,
      source: 'dictation_orthographic',
      itemType: 'audio_dictation_spell',
      step: step,
      strand: step >= 9 ? 'structural' : 'phonics',
      skillCode: 'dictation_s' + step + '_' + word,
      skillGroup: 'dictation_s' + step,
      skillName: 'Hear & Spell (' + word + ')',
      targetWord: word,
      prompt: 'Listen to the word and tap the letter tiles in order to spell it.',
      stimulus: sentence,
      graphemes: graphemes.slice(),
      tileBank: tilePool,
      choices: choices,
      answer: 0,
      guidedChoices: [word, choices[1] || (word + 's')],
      guidedAnswer: 0,
      visualCue: graphemes.length + (isPartMode ? ' word-part tiles · ' : ' sound tiles · ') + ruleTitle,
      guidedHint: 'Listen carefully: tap ' + graphemes.length + (isPartMode ? ' word-part tiles left to right.' : ' sound tiles left to right.'),
      microLesson: {
        ruleTitle: ruleTitle,
        ruleBody: ruleBody,
        workedExamples: [{ word: word, breakdown: graphemes.join(' + '), cue: cue }],
        checkPrompt: 'Which spelling matches the sounds you heard?',
        checkStimulus: sentence,
        checkChoices: [word, choices[1] || (word + 's')],
        checkAnswer: 0,
      },
    };
  }

  var DICTATION_ITEMS = [
    // Step 2 (3)
    makeDictation('dict_s2_1', 2, 'sun', ['s', 'u', 'n'], ['m', 'a'], 'The warm ___ shines bright.', '/s/ - /u/ - /n/', 'Stretch & Spell CVC', 'Say each sound slowly and map one letter to each sound.'),
    makeDictation('dict_s2_2', 2, 'map', ['m', 'a', 'p'], ['n', 'o'], 'Look at the trail ___.', '/m/ - /a/ - /p/', 'Stretch & Spell CVC', 'Listen to first /m/, middle /a/, last /p/.'),
    makeDictation('dict_s2_3', 2, 'pig', ['p', 'i', 'g'], ['b', 'e'], 'The pink ___ plays in mud.', '/p/ - /i/ - /g/', 'Stretch & Spell CVC', 'Hear unvoiced /p/, short /i/, voiced /g/.'),
    // Step 3 (3)
    makeDictation('dict_s3_1', 3, 'bed', ['b', 'e', 'd'], ['a', 'p'], 'Rest on the soft ___.', '/b/ - /e/ - /d/', 'Short-Vowel Precision', 'Short /e/ as in edge is spelled e.'),
    makeDictation('dict_s3_2', 3, 'hop', ['h', 'o', 'p'], ['u', 't'], 'Watch the frog ___ away.', '/h/ - /o/ - /p/', 'Short-Vowel Precision', 'Short /o/ as in octopus is spelled o.'),
    makeDictation('dict_s3_3', 3, 'cup', ['c', 'u', 'p'], ['o', 'k'], 'Fill the warm ___.', '/k/ - /u/ - /p/', 'Short-Vowel Precision', 'Use c before u and short /u/ as in umbrella.'),
    // Step 4 (4)
    makeDictation('dict_s4_1', 4, 'ship', ['sh', 'i', 'p'], ['ch', 'e'], 'The tall ___ crossed the bay.', '[sh] - i - p', 'Digraph sh = /sh/', 'Two letters sh spell one smooth airflow sound /sh/.'),
    makeDictation('dict_s4_2', 4, 'chat', ['ch', 'a', 't'], ['sh', 'o'], 'Friends stop to ___.', '[ch] - a - t', 'Digraph ch = /ch/', 'Two letters ch spell the crisp burst sound /ch/.'),
    makeDictation('dict_s4_3', 4, 'thin', ['th', 'i', 'n'], ['f', 'e'], 'Frost formed a ___ layer.', '[th] - i - n', 'Digraph th = /th/', 'Put your tongue gently between teeth for th.'),
    makeDictation('dict_s4_4', 4, 'duck', ['d', 'u', 'ck'], ['k', 'o'], 'A brown ___ swam past.', 'd - u - [ck]', 'Final -ck After Short Vowel', 'Right after a short vowel, spell final /k/ with ck.'),
    // Step 5 (4)
    makeDictation('dict_s5_1', 5, 'frog', ['f', 'r', 'o', 'g'], ['l', 'u'], 'A green ___ sat on a log.', 'f-r blend + o + g', 'Hear Both Blend Sounds', 'Do not drop the /r/ in f-r-o-g.'),
    makeDictation('dict_s5_2', 5, 'clap', ['c', 'l', 'a', 'p'], ['r', 'o'], 'Give a big ___ for the team.', 'c-l blend + a + p', 'Hear Both Blend Sounds', 'Map both /k/ and /l/ before /a/.'),
    makeDictation('dict_s5_3', 5, 'spin', ['s', 'p', 'i', 'n'], ['t', 'e'], 'Watch the bright top ___.', 's-p blend + i + n', 'S-Blends Keep Both Sounds', 'Tap /s/ then /p/ cleanly before /i/.'),
    makeDictation('dict_s5_4', 5, 'stop', ['s', 't', 'o', 'p'], ['p', 'u'], 'Please ___ at the red sign.', 's-t blend + o + p', 'S-Blends Keep Both Sounds', 'Map /s/, /t/, /o/, /p/ left to right.'),
    // Step 6 (4)
    makeDictation('dict_s6_1', 6, 'cake', ['c', 'a', 'k', 'e'], ['i', 'ck'], 'We shared a warm ___.', 'c - long a - k - silent e', 'Silent-e Long Vowel', 'Final silent e makes a say its long name /a/.'),
    makeDictation('dict_s6_2', 6, 'kite', ['k', 'i', 't', 'e'], ['c', 'a'], 'Fly a bright ___ in the breeze.', 'k - long i - t - silent e', 'K Before i + Silent-e', 'Use k before i/e, and silent e makes i long.'),
    makeDictation('dict_s6_3', 6, 'home', ['h', 'o', 'm', 'e'], ['u', 'n'], 'Walk back ___ before dark.', 'h - long o - m - silent e', 'Silent-e Long o', 'Final silent e signals long /o/.'),
    makeDictation('dict_s6_4', 6, 'flute', ['f', 'l', 'u', 't', 'e'], ['r', 'o'], 'She played a silver ___.', 'fl blend + long u + t + e', 'Blend + Silent-e', 'Combine initial blend fl- with u_e.'),
    // Step 7 (4)
    makeDictation('dict_s7_1', 7, 'rain', ['r', 'ai', 'n'], ['ay', 'e'], 'Gentle ___ watered the garden.', 'r - [ai] - n', 'ai Inside vs ay at End', 'Use ai in the middle of a syllable before n.'),
    makeDictation('dict_s7_2', 7, 'play', ['p', 'l', 'ay'], ['ai', 'ee'], 'Children ___ near the meadow.', 'p - l - [ay]', 'ay at End of Base Word', 'Spell long /a/ at the end of a base word with ay.'),
    makeDictation('dict_s7_3', 7, 'boat', ['b', 'oa', 't'], ['ow', 'oo'], 'Tie the wooden ___ to the pier.', 'b - [oa] - t', 'Vowel Team oa', 'Team oa spells long /o/ inside a word.'),
    makeDictation('dict_s7_4', 7, 'seed', ['s', 'ee', 'd'], ['ai', 'oa'], 'Plant one small ___ in soil.', 's - [ee] - d', 'Vowel Team ee', 'Double e spells long /e/ cleanly.'),
    // Step 8 (3)
    makeDictation('dict_s8_1', 8, 'star', ['s', 't', 'ar'], ['or', 'er'], 'Spot the brightest evening ___.', 's - t - [ar]', 'R-Controlled ar', 'ar spells /ar/ as in car and star.'),
    makeDictation('dict_s8_2', 8, 'fork', ['f', 'or', 'k'], ['ar', 'ir'], 'Set a clean ___ by the plate.', 'f - [or] - k', 'R-Controlled or', 'or spells /or/ as in horn and fork.'),
    makeDictation('dict_s8_3', 8, 'coin', ['c', 'oi', 'n'], ['oy', 'ou'], 'She saved a shiny brass ___.', 'c - [oi] - n', 'oi Inside vs oy at End', 'Use oi in the middle of a syllable; oy at the end.'),
    // Step 9 (3)
    makeDictation('dict_s9_1', 9, 'sunset', ['sun', 'set'], ['sat', 'sit'], 'Colors glowed at ___.', '[sun] + [set]', 'Compound Syllable Mapping', 'Spell each syllable chunk completely: sun + set.'),
    makeDictation('dict_s9_2', 9, 'basket', ['bas', 'ket'], ['kat', 'bes'], 'Carry berries in a woven ___.', '[bas] + [ket]', 'Two-Syllable Closed Chunks', 'Map closed syllable bas- then -ket.'),
    makeDictation('dict_s9_3', 9, 'table', ['ta', 'ble'], ['bel', 'te'], 'Place the map on the ___.', '[ta] (open) + [ble] (C+le)', 'Open + Consonant-le', 'Open syllable ta- plus final stable syllable -ble.'),
    // Step 10 (2 existing + 5 expanded = 7)
    makeDictation('dict_s10_1', 10, 'replay', ['re', 'play'], ['un', 'plai'], 'Press ___ to hear the song again.', '[re-] + [play]', 'Prefix + Base Word', 'Attach prefix re- (again) cleanly onto base play.'),
    makeDictation('dict_s10_2', 10, 'helpful', ['help', 'ful'], ['full', 'less'], 'A ___ neighbor shoveled the steps.', '[help] + [-ful]', 'Suffix -ful Has One L', 'Suffix -ful always ends with a single l.'),
    // Expanded Steps 7-16 Dictation Depth (+38 items -> 68 total!)
    // Step 7 additions (vowel teams)
    makeDictation('dict_s7_5', 7, 'steam', ['s', 't', 'ea', 'm'], ['ee', 'ai'], 'Warm ___ rose from the soup pot.', 's - t - [ea] - m', 'Vowel Team ea', 'Team ea spells long /e/ inside steam and leaf.'),
    makeDictation('dict_s7_6', 7, 'coast', ['c', 'oa', 's', 't'], ['ow', 'ai'], 'Fog rolled steadily along the rocky ___.', 'c - [oa] - s - t', 'Vowel Team oa + Final Blend', 'Pair vowel team oa with the ending blend st.'),
    makeDictation('dict_s7_7', 7, 'tray', ['t', 'r', 'ay'], ['ai', 'ee'], 'Carry both bowls on a wooden ___.', 't - r - [ay]', 'Final Long /a/ with ay', 'Spell long /a/ at the end of a base syllable with ay.'),
    // Step 8 additions (r-controlled & diphthongs)
    makeDictation('dict_s8_4', 8, 'storm', ['s', 't', 'or', 'm'], ['ar', 'er'], 'Harbor crews moored boats before the ___.', 's - t - [or] - m', 'Blend + R-Controlled or', 'Map s-t blend smoothly into r-controlled or + m.'),
    makeDictation('dict_s8_5', 8, 'chart', ['ch', 'ar', 't'], ['sh', 'or'], 'Plot every tide height on the wall ___.', '[ch] - [ar] - t', 'Digraph ch + R-Controlled ar', 'Keep digraph ch and r-controlled ar each in one tile.'),
    makeDictation('dict_s8_6', 8, 'cloud', ['c', 'l', 'ou', 'd'], ['ow', 'oi'], 'A gray ___ drifted over the lighthouse.', 'c - l - [ou] - d', 'Diphthong ou Inside a Syllable', 'Use ou in the middle of a syllable before d or n.'),
    makeDictation('dict_s8_7', 8, 'fern', ['f', 'er', 'n'], ['ar', 'or'], 'A green ___ uncurled beside the mossy log.', 'f - [er] - n', 'R-Controlled er', 'er is the most common spelling for /er/ inside words.'),
    // Step 9 additions (2-syllable division & C+le)
    makeDictation('dict_s9_4', 9, 'lantern', ['lan', 'tern'], ['ten', 'lin'], 'Switch on the trail ___ before dusk.', '[lan] + [tern]', 'VC/CV Two-Syllable Mapping', 'Map closed syllable lan- plus r-controlled -tern.'),
    makeDictation('dict_s9_5', 9, 'garden', ['gar', 'den'], ['dan', 'ger'], 'Native bees visited the rooftop ___.', '[gar] + [den]', 'R-Controlled + Closed Syllable', 'Spell r-controlled gar- then closed syllable -den.'),
    makeDictation('dict_s9_6', 9, 'maple', ['ma', 'ple'], ['pel', 'me'], 'A red ___ shaded the sidewalk bench.', '[ma] (open) + [ple] (C+le)', 'Open Syllable + Consonant-le', 'Open syllable ma- keeps long /a/ before final stable -ple.'),
    makeDictation('dict_s9_7', 9, 'harbor', ['har', 'bor'], ['ber', 'hor'], 'Small ferries docked inside the calm ___.', '[har] + [bor]', 'Two R-Controlled Syllables', 'Pair har- with -bor to spell harbor cleanly.'),
    // Step 10 additions (prefixes & suffixes)
    makeDictation('dict_s10_3', 10, 'preview', ['pre', 'view'], ['pro', 'vew'], 'Let us ___ the chapter headings before reading.', '[pre-] + [view]', 'Prefix pre- (Before)', 'Attach prefix pre- (before) directly to base word view.'),
    makeDictation('dict_s10_4', 10, 'unfair', ['un', 'fair'], ['in', 'fare'], 'Students asked why the rule seemed ___.', '[un-] + [fair]', 'Prefix un- (Not)', 'Prefix un- flips base fair cleanly without changing spelling.'),
    makeDictation('dict_s10_5', 10, 'careless', ['care', 'less'], ['car', 'ful'], 'A ___ shortcut left two bolts loose.', '[care] + [-less]', 'Suffix -less (Without)', 'Keep silent e in care before consonant suffix -less.'),
    makeDictation('dict_s10_6', 10, 'rebuild', ['re', 'build'], ['un', 'bild'], 'Volunteers worked together to ___ the footbridge.', '[re-] + [build]', 'Prefix re- + Base Word', 'Attach re- (again) directly onto build.'),
    makeDictation('dict_s10_7', 10, 'thankful', ['thank', 'ful'], ['full', 'less'], 'Hikers felt ___ for clear trail signs.', '[thank] + [-ful]', 'Single-L Suffix -ful', 'Add -ful (one l) directly to base word thank.'),
    // Step 11 (PowerUp Bridge I — Latin Prefixes & Roots)
    makeDictation('dict_s11_1', 11, 'reconstruct', ['re', 'con', 'struct'], ['dis', 'tract'], 'Crews will ___ the weathered stone seawall.', '[re-] + [con-] + [struct]', 'Stacking Prefixes + Latin Root STRUCT', 'Build reconstruct from re- (again) + con- (together) + struct (build).'),
    makeDictation('dict_s11_2', 11, 'disrupt', ['dis', 'rupt'], ['mis', 'port'], 'Ice storms can ___ morning commuter trains.', '[dis-] + [rupt]', 'Prefix dis- + Latin Root RUPT', 'Combine dis- (apart) with rupt (break).'),
    makeDictation('dict_s11_3', 11, 'transport', ['trans', 'port'], ['ex', 'duct'], 'Electric ferries ___ commuters across the bay.', '[trans-] + [port]', 'Prefix trans- + Latin Root PORT', 'Trans- (across) + port (carry) means carry across.'),
    makeDictation('dict_s11_4', 11, 'predict', ['pre', 'dict'], ['pro', 'spect'], 'Meteorologists ___ high tides three days ahead.', '[pre-] + [dict]', 'Prefix pre- + Latin Root DICT', 'Pre- (before) + dict (say) means tell beforehand.'),
    // Step 12 (PowerUp Bridge II — Assimilated Prefixes & Latin Roots)
    makeDictation('dict_s12_1', 12, 'extract', ['ex', 'tract'], ['in', 'struct'], 'Lab technicians ___ clear mineral cores from bedrock.', '[ex-] + [tract]', 'Prefix ex- + Latin Root TRACT', 'Ex- (out) + tract (pull) maps directly by morpheme.'),
    makeDictation('dict_s12_2', 12, 'illegible', ['il', 'leg', 'ible'], ['in', 'able'], 'Rainwater smeared the ink until the label became ___.', '[il-] + [leg] + [-ible]', 'Assimilated Prefix il- Before L', 'Use il- before root leg (read), creating double l in illegible.'),
    makeDictation('dict_s12_3', 12, 'inscribe', ['in', 'scribe'], ['ex', 'script'], 'Artisans ___ historic dates along the granite arch.', '[in-] + [scribe]', 'Prefix in- + Latin Root SCRIBE', 'In- (into/on) + scribe (write) keeps final silent e.'),
    makeDictation('dict_s12_4', 12, 'transmit', ['trans', 'mit'], ['sub', 'miss'], 'Offshore buoys ___ live wave data every hour.', '[trans-] + [mit]', 'Prefix trans- + Latin Root MIT', 'Trans- (across) + mit (send) ends with a single t.'),
    // Step 13 (PowerUp Builder I — Greek Combining Forms)
    makeDictation('dict_s13_1', 13, 'biography', ['bio', 'graph', 'y'], ['geo', 'logy'], 'She read a ___ of an early marine cartographer.', '[bio] + [graph] + [-y]', 'Greek BIO (Life) + GRAPH (Write)', 'Combine Greek bio + graph + noun ending -y.'),
    makeDictation('dict_s13_2', 13, 'geology', ['geo', 'log', 'y'], ['bio', 'graph'], 'Coastal cliffs offer a living textbook of ___.', '[geo] + [log] + [-y]', 'Greek GEO (Earth) + LOGY (Study)', 'Map geo (earth) + log (study) + -y.'),
    makeDictation('dict_s13_3', 13, 'chronicle', ['chron', 'i', 'cle'], ['phon', 'cal'], 'Ship journals ___ winter ice cover across two centuries.', '[chron] + [i] + [cle]', 'Greek Root CHRON (Time)', 'Spell Greek /k/ with ch in chron- (time).'),
    makeDictation('dict_s13_4', 13, 'thermometer', ['thermo', 'met', 'er'], ['hydro', 'graph'], 'Check the lab ___ before logging pond temperature.', '[thermo] + [met] + [-er]', 'Greek THERMO (Heat) + METER (Measure)', 'Link combining form thermo- cleanly to met-er.'),
    // Step 14 (PowerUp Builder II — Greek STEM & Civics Morphemes)
    makeDictation('dict_s14_1', 14, 'hydrology', ['hydro', 'log', 'y'], ['thermo', 'graph'], 'Watershed ___ guides how towns manage stormwater.', '[hydro] + [log] + [-y]', 'Greek HYDRO (Water) + LOGY', 'Combine hydro (water) + log + -y.'),
    makeDictation('dict_s14_2', 14, 'autograph', ['auto', 'graph'], ['tele', 'gram'], 'The guest author signed an ___ inside the library copy.', '[auto] + [graph]', 'Greek AUTO (Self) + GRAPH (Write)', 'Auto (self) + graph (write) spells autograph.'),
    makeDictation('dict_s14_3', 14, 'democracy', ['demo', 'cra', 'cy'], ['auto', 'sy'], 'Town meetings showcase local ___ in action.', '[demo] + [cra] + [-cy]', 'Greek DEMO (People) + CRACY (Rule)', 'Map demo + cra + -cy for government by the people.'),
    makeDictation('dict_s14_4', 14, 'telescope', ['tele', 'scope'], ['micro', 'graph'], 'Students aimed the rooftop ___ toward Jupiter.', '[tele] + [scope]', 'Greek TELE (Far) + SCOPE (Look)', 'Tele (far) + scope (view) forms telescope.'),
    // Step 15 (PowerUp Stretch I — Multi-Morpheme Disciplinary Words)
    makeDictation('dict_s15_1', 15, 'contradict', ['contra', 'dict'], ['sub', 'duct'], 'New water samples ___ the earlier press release.', '[contra-] + [dict]', 'Prefix contra- + Root DICT', 'Contra- (against) + dict (speak) spells contradict.'),
    makeDictation('dict_s15_2', 15, 'microscope', ['micro', 'scope'], ['macro', 'graph'], 'The ___ revealed tiny diatoms inside one pond drop.', '[micro] + [scope]', 'Greek MICRO (Small) + SCOPE (View)', 'Combine micro (tiny) + scope (look).'),
    makeDictation('dict_s15_3', 15, 'collaborate', ['col', 'labor', 'ate'], ['con', 'tion'], 'Biologists and fishers ___ to map healthy eelgrass.', '[col-] + [labor] + [-ate]', 'Assimilated Prefix col- + LABOR', 'com- assimilates to col- before labor (double l).'),
    // Step 16 (PowerUp Stretch II — Synthesis & Evidence Morphemes)
    makeDictation('dict_s16_1', 16, 'synthesis', ['syn', 'the', 'sis'], ['sym', 'tis'], 'Her essay offered a clear ___ of both transit studies.', '[syn-] + [the] + [-sis]', 'Greek SYN- (Together) + THESIS (Put)', 'Map syn- (together) + the-sis cleanly.'),
    makeDictation('dict_s16_2', 16, 'implication', ['im', 'plic', 'ation'], ['in', 'sion'], 'Planners weighed each long-term ___ of the zoning shift.', '[im-] + [plic] + [-ation]', 'Assimilated im- + Root PLIC + -ATION', 'in- shifts to im- before p in plic (fold) + -ation.'),
    makeDictation('dict_s16_3', 16, 'corroborate', ['cor', 'robor', 'ate'], ['con', 'tion'], 'Ice cores ___ climate shifts recorded in old ship logs.', '[cor-] + [robor] + [-ate]', 'Assimilated cor- + ROBOR (Strength)', 'com- assimilates to cor- before r in robor (double r).'),
  ];

  // ==================== 4. TACTILE MODE #9: 42 SECONDARY POWERUP CLAUSE-ASSEMBLY ITEMS (STEPS 11-16) ====================
  function makeClauseItem(id, step, prompt, chunks, cue, ruleTitle, ruleBody) {
    var shuffled = shuffle(chunks.slice(), id + ':cl');
    if (shuffled.join('|') === chunks.join('|') && chunks.length > 1) {
      var tmp = shuffled[0];
      shuffled[0] = shuffled[1];
      shuffled[1] = tmp;
    }
    return {
      id: id,
      source: 'powerup_clause_assemble',
      itemType: 'clause_assemble',
      step: step,
      strand: 'structural',
      skillCode: 'clause_s' + step + '_' + id,
      skillGroup: 'clause_s' + step,
      skillName: 'Academic Clause Assembly',
      targetWord: chunks[0].slice(0, 24),
      prompt: prompt,
      stimulus: 'Tap the clause chunks in order to build one clear academic sentence.',
      expectedChunks: chunks.slice(),
      shuffledChunks: shuffled,
      choices: [chunks.join(' '), shuffled.join(' ')],
      answer: 0,
      guidedChoices: [chunks.join(' '), shuffled.join(' ')],
      guidedAnswer: 0,
      visualCue: cue,
      guidedHint: 'Start with the opening clause or main subject, then attach the logical link.',
      microLesson: {
        ruleTitle: ruleTitle,
        ruleBody: ruleBody,
        workedExamples: [{ word: 'Model Sentence', breakdown: chunks.join(' / '), cue: cue }],
        checkPrompt: 'Which assembled sentence flows logically and follows punctuation rules?',
        checkStimulus: cue,
        checkChoices: [chunks.join(' '), shuffled.join(' ')],
        checkAnswer: 0,
      },
    };
  }

  var CLAUSE_ASSEMBLY_ITEMS = [
    // Step 11 (Bridge I)
    makeClauseItem('cl11_1', 11, 'Combine these clauses to show a clear contrast with an opening dependent clause.',
      ['Although winter snow slowed traffic,', 'every neighborhood school bus', 'arrived smoothly on time.'],
      '[Dependent clause], + [Subject] + [Predicate].', 'Opening Dependent Clauses', 'Start with Although + comma, followed by a complete main clause.'),
    makeClauseItem('cl11_2', 11, 'Assemble a complete academic sentence explaining why street trees cool sidewalks.',
      ['Because wide oak branches shade asphalt,', 'planted city blocks', 'stay cooler on summer afternoons.'],
      '[Cause clause], + [Subject] + [Effect].', 'Cause-and-Effect Subordination', 'Place the comma right after the opening Because clause.'),
    makeClauseItem('cl11_3', 11, 'Build a concise sentence showing how prefix re- changes action.',
      ['After the storm damaged the dock,', 'harbor crews reconstructed', 'the wooden walkway in four days.'],
      '[Time clause], + [Subject + verb] + [Object].', 'Time Clauses Frame Main Actions', 'Time clauses set context before the main subject and verb.'),
    // Step 12 (Bridge II)
    makeClauseItem('cl12_1', 12, 'Assemble a sentence with clean subject-verb agreement across a prepositional phrase.',
      ['The collection of coastal tide charts', 'reveals steady seasonal shifts', 'across twelve harbor stations.'],
      '[Singular Subject] + [Singular Verb reveals] + [Detail].', 'Match Subject to Verb', 'Collection (singular) pairs with reveals.'),
    makeClauseItem('cl12_2', 12, 'Connect two contrasting facts cleanly using a semicolon transition.',
      ['Solar panels require initial funding;', 'however, lower monthly utility bills', 'offset costs over time.'],
      '[Clause 1]; + [however, Clause 2].', 'Semicolon + Contrast Transition', 'Semicolon joins two complete clauses cleanly before however.'),
    makeClauseItem('cl12_3', 12, 'Assemble an evidence-based claim about rain gardens.',
      ['Native marsh grasses filter oil and grit', 'from street runoff', 'before water reaches storm drains.'],
      '[Subject + Verb + Object] + [From phrase] + [Time clause].', 'Clear Evidence Chains', 'Order cause, path, and outcome left to right.'),
    // Step 13 (Builder I)
    makeClauseItem('cl13_1', 13, 'Build a sentence without a dangling modifier.',
      ['Examining the ancient ice core,', 'the research team recorded', 'microscopic air bubbles in each layer.'],
      '[Opening participle], + [True Actor: research team].', 'Eliminate Dangling Modifiers', 'Place the actor doing the opening action immediately after the comma.'),
    makeClauseItem('cl13_2', 13, 'Assemble a sentence using a Greek root to explain chronology.',
      ['Because tree rings form one layer per year,', 'dendrochronologists reconstruct', 'drought timelines across centuries.'],
      '[Cause], + [Actor + Verb] + [Result].', 'Academic Cause & Precision', 'Lead with the mechanism, then state what researchers can do.'),
    makeClauseItem('cl13_3', 13, 'Build a clean contrast sentence comparing two types of materials.',
      ['Whereas plastic foam persists for decades,', 'biodegradable cotton trap latches', 'dissolve naturally in ocean water.'],
      '[Whereas Clause 1], + [Contrasting Subject + Verb].', 'Contrast with Whereas', 'Whereas signals direct side-by-side comparison.'),
    // Step 14 (Builder II)
    makeClauseItem('cl14_1', 14, 'Assemble a sentence demonstrating clean parallel structure.',
      ['Our reading lab builds fluency by', 'practicing word parts, scooping phrases,', 'and citing passage evidence.'],
      'Parallel -ing series: practicing, scooping, citing.', 'Parallel Series Flow', 'Keep all items in a list in the same grammatical form.'),
    makeClauseItem('cl14_2', 14, 'Connect a challenge to a positive outcome using a concessive transition.',
      ['Translating family notes took extra care;', 'nevertheless, caregiver engagement', 'reached a district record.'],
      '[Challenge]; + [nevertheless, Outcome].', 'Concessive Cohesion', 'Nevertheless concedes an effort before highlighting the gain.'),
    makeClauseItem('cl14_3', 14, 'Build a clear sentence explaining classroom acoustics.',
      ['When bare classroom walls reflect echoes,', 'adding simple acoustic panels', 'clarifies spoken consonant sounds.'],
      '[Condition clause], + [Action] + [Benefit].', 'Conditional Clarity', 'Pair When-condition directly with the solution and result.'),
    // Step 15 (Stretch I)
    makeClauseItem('cl15_1', 15, 'Assemble a research sentence joining cause and empirical outcome.',
      ['Five-year utility logs showed a 34% drop;', 'consequently, district energy savings', 'funded two updated science labs.'],
      '[Data]; + [consequently, Result].', 'Cause-Effect Semicolon Join', 'Use semicolon + consequently + comma between complete clauses.'),
    makeClauseItem('cl15_2', 15, 'Build an evidence-evaluation sentence using corroborate.',
      ['Wave-sensor measurements beside oyster reefs', 'corroborated computer models', 'predicting softer storm surges.'],
      '[Empirical Subject] + [corroborated Object] + [Modifier].', 'Precise Research Verbs', 'Place the empirical measurement as the active subject.'),
    makeClauseItem('cl15_3', 15, 'Assemble a balanced engineering caveat.',
      ['Although rooftop solar reduces grid bills,', 'engineers inspect older roofs first', 'to verify structural load capacity.'],
      '[Concession], + [Action] + [Purpose].', 'Balanced Technical Claims', 'State the benefit first, then the necessary engineering check.'),
    // Step 16 (Stretch II)
    makeClauseItem('cl16_1', 16, 'Use a colon accurately after a complete independent clause.',
      ['The district reading hub rests on one rule:', 'student records remain exclusively', 'inside district-controlled servers.'],
      '[Complete clause]: + [Explanation].', 'Colon After Complete Clause', 'Finish a full independent clause before introducing the rule with a colon.'),
    makeClauseItem('cl16_2', 16, 'Synthesize two complementary sources into one calibrated claim.',
      ['Synthesizing both municipal studies suggests', 'that fine-free policies widen borrowing', 'while clear criteria sustain collections.'],
      '[Synthesis frame] + [Finding A] + [while Finding B].', 'Cross-Text Synthesis Sentences', 'Use while to integrate two complementary findings smoothly.'),
    makeClauseItem('cl16_3', 16, 'Build a calibrated academic takeaway from a pilot study.',
      ['First-semester pilot data suggest that', 'brief daily structured practice', 'strengthened accuracy across participating rooms.'],
      '[Calibrated subject + suggest] + [Intervention] + [Bounded scope].', 'Calibrated Scientific Claims', 'Match claim strength and scope strictly to observed evidence.'),
    // Expanded PowerUp Clause Assembly Depth (+24 items across Steps 11-16 -> 42 total, 7 per step!)
    // Step 11 additions (Latin roots & opening clause architecture)
    makeClauseItem('cl11_4', 11, 'Assemble a sentence showing how prefix assimilation works in context.',
      ['Because saltwater blurred the ink,', 'the faded harbor logbook became', 'nearly illegible to archive volunteers.'],
      '[Because cause clause], + [Subject + verb] + [Complement].', 'Opening Cause Clauses', 'Separate an opening Because-clause from the main subject with a comma.'),
    makeClauseItem('cl11_5', 11, 'Build a complete sentence describing how students collaborate on field work.',
      ['Before winter freeze sealed the cove,', 'biology students collaborated with surveyors', 'to inspect three shoreline culverts.'],
      '[Before time clause], + [Subject + verb] + [Purpose phrase].', 'Introductory Time Clauses', 'Place the comma right after the opening time clause.'),
    makeClauseItem('cl11_6', 11, 'Assemble a concise sentence joining two verbs under one clear subject.',
      ['Coastal monitoring stations collect hourly', 'salinity readings and transmit alerts', 'to regional watershed offices.'],
      '[Subject] + [Verb 1] and [Verb 2] + [Destination].', 'Compound Predicate Fluency', 'Keep two verbs sharing one subject connected without an unnecessary comma.'),
    makeClauseItem('cl11_7', 11, 'Build a clean cause-effect sentence explaining permeable concrete.',
      ['While solid asphalt traps muddy puddles,', 'permeable concrete lets rainwater drain', 'steadily into gravel layers below.'],
      '[While contrast clause], + [Subject + verb] + [Effect].', 'Opening Contrast with While', 'Use While + comma to frame a sharp opening comparison.'),
    // Step 12 additions (Greek roots, SVA across phrases & transitions)
    makeClauseItem('cl12_4', 12, 'Assemble a sentence keeping subject-verb agreement accurate across a phrase.',
      ['Each of the offshore weather buoys', 'transmits barometric telemetry', 'ahead of approaching Atlantic storms.'],
      '[Each (singular)] + [transmits (singular)] + [Detail].', 'Agreement with Indefinite Subject Each', 'Ignore the plural noun inside the prepositional phrase so Each matches transmits.'),
    makeClauseItem('cl12_5', 12, 'Join a geothermal observation and its result with a semicolon transition.',
      ['Underground loops tap steady earth heat;', 'therefore, participating schools cut', 'winter natural-gas bills sharply.'],
      '[Clause 1]; + [therefore, Clause 2].', 'Causal Semicolon Transition', 'Use semicolon + therefore + comma to connect two independent clauses.'),
    makeClauseItem('cl12_6', 12, 'Build an evidence sentence showing how willow roots mitigate erosion.',
      ['Dense willow roots anchor riverbank soil', 'during spring snowmelt', 'and mitigate muddy downstream runoff.'],
      '[Subject + verb + object] + [Time phrase] + [Second action].', 'Linking Action to Evidence', 'Present the concrete mechanism first, then its measurable ecological effect.'),
    makeClauseItem('cl12_7', 12, 'Assemble a balanced contrast sentence using Greek STEM vocabulary.',
      ['Whereas rooftop solar peaks at midday,', 'autonomous tidal turbines follow', 'predictable lunar current cycles.'],
      '[Whereas Clause 1], + [Contrasting Subject + verb] + [Object].', 'Side-by-Side Technical Contrast', 'Open with Whereas to set up a direct comparison between two systems.'),
    // Step 13 additions (Appositives, participial phrases, relative clauses & conditionals)
    makeClauseItem('cl13_4', 13, 'Build a sentence with a properly punctuated nonessential appositive.',
      ['Dr. Morales, a watershed hydrologist,', 'mapped seasonal aquifer levels', 'across four neighboring towns.'],
      '[Name, appositive,] + [Main verb + object] + [Scope].', 'Paired Commas Around Appositives', 'Enclose the renaming appositive phrase with commas on both sides.'),
    makeClauseItem('cl13_5', 13, 'Assemble a sentence that avoids a dangling participial modifier.',
      ['Comparing nineteenth-century harbor charts,', 'coastal cartographers tracked', 'gradual sandbar migration over decades.'],
      '[Opening -ing phrase], + [True Actor + verb] + [Object].', 'Place the True Actor After Opening Modifiers', 'Put the human researchers right after the comma so the opening action has a clear actor.'),
    makeClauseItem('cl13_6', 13, 'Build a sentence punctuating a nonessential relative clause accurately.',
      ['The timber footbridge, which opened in 2012,', 'links both halves of the marsh', 'without disturbing nesting ospreys.'],
      '[Subject, which clause,] + [Main verb] + [Modifier].', 'Nonessential WHICH Clauses', 'Frame bonus information introduced by which with paired commas.'),
    makeClauseItem('cl13_7', 13, 'Assemble a policy sentence using the academic conditional "provided that".',
      ['The robotics studio stays open after school', 'provided that a faculty mentor', 'supervises tool-bench stations.'],
      '[Main policy clause] + [provided that + condition].', 'Academic Conditionals', 'Attach the necessary condition smoothly using provided that.'),
    // Step 14 additions (Claims, counterclaims, rebuttals & credibility)
    makeClauseItem('cl14_4', 14, 'Assemble a respectful counterclaim-and-rebuttal sentence.',
      ['Although LED retrofits require upfront funding,', 'five-year utility audits substantiate', 'rapid payback through lower energy bills.'],
      '[Although counterclaim], + [Evidence subject + verb] + [Rebuttal].', 'Counterclaim + Evidence Rebuttal', 'Concede the real concern first, then answer it with measured records.'),
    makeClauseItem('cl14_5', 14, 'Build a parallel sentence outlining media-literacy verification steps.',
      ['Careful researchers check author credentials,', 'verify cited measurements,', 'and compare independent public reports.'],
      '[Verb 1 ...], + [Verb 2 ...], + [and Verb 3 ...].', 'Parallel Analytical Series', 'Keep every action in a checklist in the exact same verb form.'),
    makeClauseItem('cl14_6', 14, 'Connect two opposing viewpoints using a formal pivot transition.',
      ['Longer bus loops serve rural cul-de-sacs;', 'conversely, main-street commuters', 'experience slower morning schedules.'],
      '[Viewpoint A]; + [conversely, Viewpoint B].', 'Pivoting with Conversely', 'Use semicolon + conversely + comma between contrasting independent clauses.'),
    makeClauseItem('cl14_7', 14, 'Assemble a clean evidence-attribution sentence without redundancy.',
      ['According to the 2025 Watershed Audit,', 'native buffer strips reduced', 'nitrogen runoff by twenty-seven percent.'],
      '[According to Source], + [Subject + verb] + [Measured outcome].', 'Clean Evidence Attribution', 'Follow According to [Source], directly with the finding subject and verb.'),
    // Step 15 additions (Tone, rhetoric, juxtaposition & active analytical prose)
    makeClauseItem('cl15_4', 15, 'Build an analytical sentence explaining how an author creates contrast.',
      ['The documentary juxtaposes quiet library scenes', 'with bustling repair benches', 'to underscore shared civic purpose.'],
      '[Subject + active verb] + [Contrast pair] + [Analytical purpose].', 'Active Analytical Syntax', 'Lead with an active analytical verb (juxtaposes) and finish with its rhetorical purpose.'),
    makeClauseItem('cl15_5', 15, 'Assemble a sentence using paired em-dashes for rhetorical emphasis.',
      ['Only one harbor beacon —', 'flickering steadily above the seawall —', 'guided the late ferry home.'],
      '[Subject —] + [vivid aside —] + [Main verb + object].', 'Paired Dashes for Emphasis', 'Close an em-dash interruption with a matching em-dash before the main verb.'),
    makeClauseItem('cl15_6', 15, 'Connect two reinforcing literary observations with a formal transition.',
      ['The narrator chooses spare, measured verbs;', 'moreover, her calm understatement', 'signals poise during the storm.'],
      '[Observation 1]; + [moreover, Observation 2].', 'Reinforcing Analysis with Moreover', 'Use semicolon + moreover + comma to build a second analytical layer.'),
    makeClauseItem('cl15_7', 15, 'Build a crisp sentence distinguishing connotation from denotation.',
      ['Describing the organizer as frugal rather than stingy', 'conveys admirable resourcefulness', 'instead of selfish hesitation.'],
      '[Word-choice contrast subject] + [conveys positive nuance] + [instead of negative nuance].', 'Explaining Connotation Shifts', 'Pair the exact word choice directly with the attitude it conveys.'),
    // Step 16 additions (Cross-text synthesis, qualification & policy integration)
    makeClauseItem('cl16_4', 16, 'Assemble a cross-text synthesis sentence using the verb "qualifies".',
      ['Source A documents rapid rooftop solar growth;', 'however, Source B qualifies that trend', 'by highlighting limited access for renters.'],
      '[Source A finding]; + [however, Source B qualifies] + [Scope limit].', 'Synthesizing Qualification Across Texts', 'Show how a second source refines scope without erasing the first finding.'),
    makeClauseItem('cl16_5', 16, 'Build a synthesis sentence pairing immediate and long-term strategies.',
      ['Taken together, both urban heat studies suggest', 'pairing reflective roofs for quick relief', 'with street trees for lasting sidewalk shade.'],
      '[Synthesis opener] + [Immediate strategy] + [Long-term complement].', 'Integrating Complementary Solutions', 'Combine short-term and long-term evidence into one unified recommendation.'),
    makeClauseItem('cl16_6', 16, 'Use a colon accurately to introduce a synthesized principle.',
      ['Both dark-sky reports converge on one insight:', 'downward-shielded warm lamps illuminate sidewalks', 'while protecting migrating nocturnal birds.'],
      '[Complete independent clause]: + [Shared principle] + [Dual benefit].', 'Colon Synthesis Framing', 'Complete an independent clause before the colon to highlight a central takeaway.'),
    makeClauseItem('cl16_7', 16, 'Assemble a balanced comparison explaining why two studies differ in scope.',
      ['Whereas the lab study tracked verbatim typing speed,', 'the classroom trial measured conceptual recall', 'one week after active summarizing.'],
      '[Whereas Study A scope], + [Study B scope] + [Timing detail].', 'Parallel Cross-Text Scope Contrast', 'Mirror subject-verb order across both halves of a Whereas comparison.'),
  ];

  // ==================== 5. DEDICATED 1-MINUTE ORAL FLUENCY PASSAGES (STEPS 1-16, ~100-120 WORDS EACH) ====================
  // Distinct from Form A Story Checks and Mini-Books so 1-minute oral WCPM checks never spoil comprehension checks.
  var ORAL_FLUENCY_PASSAGES = {
    1: {
      step: 1,
      title: 'Pat and the Tan Cat',
      patternFocus: 'Early high-frequency & CVC listening/reading fluency',
      text: 'Pat sat on a big mat by the sun. A tan cat ran up to Pat and sat by his hat. Pat had a red cup and a tin pan. The cat saw a bug on a flat log. Tap, tap, tap! The little bug did not hop. Pat and the tan cat sat still in the warm sun. Then Mom came out with a bun and a fig on a dish. Pat set the pan by the rug. The tan cat took a nap on the soft mat. Pat gave Mom a big hug and a wide grin. It was a calm, fun day in the yard.',
    },
    2: {
      step: 2,
      title: 'Meg and the Mud Pup',
      patternFocus: 'Consonant & short-vowel decoding in connected sentences',
      text: 'Meg had a small brown pup named Gus. Gus loved to dig in the wet mud by the shed. Meg put a red cap on her head and got a tin mop. Gus ran past a big log and hid behind a wooden tub. Meg did not yell at Gus. She held up a ham bit and let Gus trot back to the deck. Meg filled the warm tub with suds and gave Gus a quick wash. Then Gus shook his wet fur and ran onto the dry grass. Meg dried his paws with a soft rag. At noon, Gus took a long nap on his cot.',
    },
    3: {
      step: 3,
      title: 'Ben Packs for a Picnic',
      patternFocus: 'Short-vowel CVC words in smooth phrases',
      text: 'Ben set a woven bag on the big red rug. Today he and Dad had a plan to jog to the park pond. Ben put a tin cup, a crisp bun, a ripe fig, and six nuts into his pack. His little dog Kit sat by the mat and gave a quick wag. When Dad picked up his map and tan cap, Kit let out a happy yap. At the park, a red hen pecked near a wet log while a fat bug crept up a stem. Ben and Dad sat on a flat bench in the sun. Kit took a sip from her dish and rested by their feet.',
    },
    4: {
      step: 4,
      title: 'Josh and the Shell Dish',
      patternFocus: 'Consonant digraphs (sh, ch, th, wh, ck) & doubled endings',
      text: 'Josh walked down the thin dirt path to the shallow brook with his sister Beth. A cool breeze made the tall grass swish beside the wooden dock. Josh bent down near a flat gray rock and spotted a thick pink shell resting on soft moss. Beth checked the wet bank with her mesh net and saw a quick silver fish dart under a branch. They did not rush or splash the water. Instead, they sat on a smooth bench and sketched both the shell and the fish on a thick pad. Back at home, Mom set the bright shell in a glass dish on the top shelf.',
    },
    5: {
      step: 5,
      title: 'Camp Breakfast at Pine Ridge',
      patternFocus: 'Beginning and ending consonant blends',
      text: 'At dawn, crisp wind swept through the tall pine trees on the ridge. Trent crept out of the green tent and lit the small camp stove on a flat stump. His friend Lin stacked dry twigs beside the stone ring and checked their trail map. Soon the smell of warm oat cakes drifted across the camp. A swift green frog leaped off a damp plank and splashed into the pond below. Trent packed crisp plums, fresh mint, and a brass lamp into his canvas pack. Before they left, both campers picked up every scrap and brushed off the wooden bench so the ridge stayed clean.',
    },
    6: {
      step: 6,
      title: 'A Fine Bike Ride to the Cove',
      patternFocus: 'Silent-e long vowels (a_e, i_e, o_e, u_e)',
      text: 'June checked the tires on her red bike before riding down the shady pine lane with Dave. A gentle breeze blew off the wide lake as they passed a white stone gate. Near the open cove, two hawks began to glide in smooth circles above the ripples. June and Dave parked their bikes beside a pale oak bench and took out a notebook to sketch the shoreline. Dave tied a bright paper kite to a wooden spool and watched it rise high in the warm noon sun. Before riding home, they ate ripe grapes, shared a slice of lime cake, and waved to a rowboat.',
    },
    7: {
      step: 7,
      title: 'Morning Tide at Oak Harbor',
      patternFocus: 'Vowel teams (ai, ay, ee, ea, oa, oo) & r-controlled vowels',
      text: 'Before the morning rain cleared, Maya walked along the oak pier with her grandfather to check the moored sailboat. Gray clouds drifted slowly toward the northern shore while distant gulls called from the dark rocks. Maya coiled the damp rope neatly beside the brass lantern and wiped sea spray off the wooden bench. At noon, a bright beam of sunlight broke through the mist and made the green harbor water gleam. Soon the coastal ferry sounded its deep low horn as it steered smoothly past the channel marker. Maya smiled, pulled on her yellow coat, and helped hoist the clean white sail.',
    },
    8: {
      step: 8,
      title: 'Crossing the Arch Bridge at Dawn',
      patternFocus: 'Diphthongs (ou, ow, oi, oy, aw), silent letters & soft c/g',
      text: 'A gentle breeze carried cool mist across the city river as our science group stepped onto the old stone arch bridge. Every hiker walked with cautious steps along the damp granite walkway while bright lamps still glowed overhead. Near the center span, Tariq pointed toward a quiet hawk perched high on a cedar post. We knew from our field guide that coastal hawks search the marsh edges for motion at dawn. Using soft pencils, each student drew a quick sketch and wrote brief notes about cloud height, water flow, and tidal soil. By eight o\'clock, golden light warmed the quiet harbor.',
    },
    9: {
      step: 9,
      title: 'Testing Rain Gardens After a Storm',
      patternFocus: 'Two- and three-syllable words (closed, open, VCe, C-le)',
      text: 'After an autumn cloudburst soaked the hillside, two sixth-period lab partners walked outside to inspect the school rain garden. Wooden benches and maple trees bordered a shallow basin filled with native pebbles, clover, and sturdy sedge grass. Before volunteers built the garden, muddy runoff used to puddle across the sidewalk and spill straight toward the harbor drain. Today, however, Maya measured clear water soaking rapidly through the sandy gravel bed within twenty minutes. Her partner entered every measurement into a tablet chart and photographed two bumblebees resting on purple asters. Both students agreed that small campus designs can protect local rivers.',
    },
    10: {
      step: 10,
      title: 'Portable Solar Kits for Field Stations',
      patternFocus: 'Multisyllabic words, prefixes, suffixes & Latin roots',
      text: 'Portable solar chargers have become a practical invention for trail crews and coastal research stations working far from regular power lines. Each compact folding panel collects daytime sunlight and stores energy inside a lightweight rechargeable battery. Because field workers previously carried heavy disposable cells on multi-day trips, switching to reusable panels reduced both pack weight and weekly landfill waste. Before purchasing new equipment, student volunteers previewed three durable models under cloudy sky conditions to verify predictable charging speeds. Their careful comparison showed that waterproof seams and replaceable cables extended unit lifespan, helping community science programs conserve funds across multiple seasons.',
    },
    11: {
      step: 11,
      title: 'Designing Shaded Commuter Walkways',
      patternFocus: 'PowerUp Bridge I — Prefixes, dependent clauses & central ideas',
      text: 'During midsummer heat waves, unshaded asphalt sidewalks absorb solar radiation all afternoon and radiate warmth well past sunset. When neighborhood planners inspect surface temperature maps, wide concrete corridors consistently register ten to twelve degrees warmer than tree-lined residential streets only two blocks away. Although mature oaks require years to establish deep roots, municipal forestry crews can reconstruct narrow curb strips with porous soil beds that support resilient native saplings. While young canopies grow, light-colored reflective pavers and simple canvas awnings offer immediate relief at bus stops. Combining short-term shade structures with durable street trees lowers cooling demand and invites more residents to walk.',
    },
    12: {
      step: 12,
      title: 'Restoring Coastal Kelp and Eelgrass Beds',
      patternFocus: 'PowerUp Bridge II — Latin roots, Greek combining forms & evidence',
      text: 'Along shallow Atlantic coves, underwater eelgrass meadows perform quiet engineering work that benefits both marine ecosystems and shoreline towns. Dense root mats anchor shifting bottom sediment; consequently, tidal currents carry far less cloudy silt across nearby shellfish flats. Each of the submerged beds also slows incoming wave energy before storm swells reach fragile earthen banks. When older coastal causeways restricted ocean circulation, biologists documented sharp declines in native seagrass coverage. After engineers replaced narrow pipes with wider arched bridges, saltwater exchange returned quickly. Five-year aerial telemetry confirmed expanding green beds alongside higher counts of juvenile herring, flounder, and coastal crabs.',
    },
    13: {
      step: 13,
      title: 'Reading Rainfall Chronologies in Old Timber',
      patternFocus: 'PowerUp Builder I — Greek roots, complex clauses & inference',
      text: 'Inside historic wooden barns and covered bridges, seasoned spruce beams preserve more than nineteenth-century carpentry techniques. Because conifers add one visible growth ring every summer, each timber cross-section functions as a natural climate chronicle. Wide light bands indicate seasons with abundant spring moisture, whereas tightly compressed dark rings record prolonged regional droughts. Examining overlapping ring sequences across dozens of dated structures, dendrochronologists reconstruct multi-century precipitation timelines long before modern weather stations existed. Provided that historians pair tree-ring measurements with archived harbor diaries and farm almanacs, they can verify how severe dry spells shaped settlement patterns, crop choices, and early reservoir planning.',
    },
    14: {
      step: 14,
      title: 'Auditing Cafeteria Compost Programs Fairly',
      patternFocus: 'PowerUp Builder II — Claims, counterclaims, credibility & cohesion',
      text: 'When a regional school board proposed expanding cafeteria composting to all middle and high schools, community responses reflected two practical concerns. Supporters cited environmental benefits; conversely, facilities managers questioned whether busy lunch periods would produce contaminated bins and higher hauling expenses. Rather than relying on anecdotal impressions, four pilot schools weighed sorted compost and landfill bags daily for six consecutive weeks. Audit logs substantiated a forty-six percent reduction in landfill tonnage; nonetheless, early sorting errors rose whenever printed signs wore out. After custodians mounted laminated bilingual icon charts above each station, contamination dropped below four percent while monthly disposal invoices fell.',
    },
    15: {
      step: 15,
      title: 'Rhetorical Choices in Civic Architecture',
      patternFocus: 'PowerUp Stretch I — Nuanced tone, connotation & rhetorical structure',
      text: 'Public libraries rarely announce their mission through bold billboards; instead, their architectural details speak through quiet visual craft. Wide glass street-level windows juxtapose sunlit reading tables with busy downtown sidewalks, underscoring the principle that learning belongs in plain civic view. Inside, acoustic wood panels soften footsteps without turning the hall into a rigid vault. Describing a branch as bustling rather than chaotic signals an author\'s respect for shared inquiry, where teenagers studying chemistry sit beside retired machinists tracing local archives. Although digital catalogs expand remote borrowing, physical reading rooms remain pragmatic anchors that invite unhurried conversation across generations and neighborhoods.',
    },
    16: {
      step: 16,
      title: 'Synthesizing Urban Dark-Sky Lighting Pilots',
      patternFocus: 'PowerUp Stretch II — Cross-text synthesis & calibrated claims',
      text: 'Municipal lighting debates often frame pedestrian visibility and dark-sky conservation as competing goals, yet recent field pilots qualify that assumption. Source A, an engineering audit across six coastal towns, documented that replacing unshielded globe lamps with downward-aimed warm LED fixtures reduced upward glare by fifty-eight percent while maintaining uniform crosswalk illumination. Source B, an autumn ornithology survey across the same corridor, recorded fewer disoriented nocturnal songbirds around shielded plazas than around unshielded intersections. Taken together, both studies suggest well-designed optics address human visibility and wildlife migration simultaneously. Preliminary energy ledgers further indicate lower electricity outlays, offering transparent criteria for phased municipal upgrades.',
    },
  };

  Object.keys(ORAL_FLUENCY_PASSAGES).forEach(function (k) {
    var rec = ORAL_FLUENCY_PASSAGES[k];
    rec.wordCount = String(rec.text || '').trim().split(/\s+/).filter(Boolean).length;
  });

  function getOralPassageForStep(step) {
    var s = Math.max(1, Math.min(16, Math.round(Number(step) || 1)));
    return ORAL_FLUENCY_PASSAGES[s] || ORAL_FLUENCY_PASSAGES[1];
  }

  function getDictationItemsForStep(step) {
    var s = Math.round(Number(step) || 1);
    return DICTATION_ITEMS.filter(function (it) { return it.step === s; });
  }

  function getClauseItemsForStep(step) {
    var s = Math.round(Number(step) || 11);
    return CLAUSE_ASSEMBLY_ITEMS.filter(function (it) { return it.step === s; });
  }

  var api = {
    VERSION: VERSION,
    BOOK_SCENES: BOOK_SCENES,
    MINI_BOOKS: MINI_BOOKS,
    ORAL_FLUENCY_PASSAGES: ORAL_FLUENCY_PASSAGES,
    DICTATION_ITEMS: DICTATION_ITEMS,
    CLAUSE_ASSEMBLY_ITEMS: CLAUSE_ASSEMBLY_ITEMS,
    buildSceneSvg: buildSceneSvg,
    getMiniBook: getMiniBook,
    getReadingGuide: getReadingGuide,
    getOralPassageForStep: getOralPassageForStep,
    getDictationItemsForStep: getDictationItemsForStep,
    getClauseItemsForStep: getClauseItemsForStep,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AlloReadingPathwayMiniBooks = api;
}(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this)));
