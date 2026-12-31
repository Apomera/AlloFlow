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
      pages: [
        { scene: 'meadow', text: 'Sam sits in the warm sun.', focusWords: ['Sam', 'sits', 'sun'] },
        { scene: 'meadow', text: 'Sam sees a small map on a mat.', focusWords: ['Sam', 'map', 'mat'] },
        { scene: 'pond', text: 'Tap, tap, tap! A cat naps by Sam.', focusWords: ['Tap', 'cat', 'naps'] },
        { scene: 'meadow', text: 'Sam and the cat sit in the sun.', focusWords: ['Sam', 'cat', 'sun'] },
      ],
    },
    2: {
      step: 2, title: 'Pip and the Big Map', patternFocus: 'First & last letter sounds (p, b, m, t, d, n)',
      pages: [
        { scene: 'cottage', text: 'Pip had a big tan map.', focusWords: ['Pip', 'big', 'map'] },
        { scene: 'pond', text: 'Pip ran to the pond with Ben.', focusWords: ['Pip', 'ran', 'Ben'] },
        { scene: 'forest', text: 'Ben dug in the mud and found a tin pin.', focusWords: ['Ben', 'mud', 'pin'] },
        { scene: 'cottage', text: 'Pip and Ben did a fun jig!', focusWords: ['Pip', 'fun', 'jig'] },
      ],
    },
    3: {
      step: 3, title: 'The Red Hen at the Pond', patternFocus: 'Short-vowel CVC words (a, e, i, o, u)',
      pages: [
        { scene: 'pond', text: 'A red hen sat on a wet log by the pond.', focusWords: ['red', 'hen', 'log'] },
        { scene: 'pond', text: 'A big bug fell into a cup in the mud.', focusWords: ['big', 'bug', 'cup'] },
        { scene: 'meadow', text: 'The red hen did not peck the bug. She let it hop!', focusWords: ['hen', 'not', 'hop'] },
        { scene: 'cottage', text: 'Then the red hen ran back to her warm hut.', focusWords: ['red', 'ran', 'hut'] },
      ],
    },
    4: {
      step: 4, title: 'Chip and the Ship Shop', patternFocus: 'Consonant digraphs (sh, ch, th, wh, ck)',
      pages: [
        { scene: 'harbor', text: 'Chip ran down the dock to the bright ship shop.', focusWords: ['Chip', 'dock', 'ship', 'shop'] },
        { scene: 'harbor', text: 'Beth held a thick shell with a shiny spot.', focusWords: ['Beth', 'thick', 'shell'] },
        { scene: 'harbor', text: 'Which red ship can rush past the big rock?', focusWords: ['Which', 'ship', 'rush', 'rock'] },
        { scene: 'lighthouse', text: 'Chip and Beth had fresh fish snacks on the bench.', focusWords: ['Chip', 'fresh', 'fish', 'bench'] },
      ],
    },
    5: {
      step: 5, title: 'Frog on the Pine Trail', patternFocus: 'Consonant blends (fr, tr, cl, sp, st, gr)',
      pages: [
        { scene: 'forest', text: 'A brisk green frog hopped onto the pine trail.', focusWords: ['brisk', 'green', 'frog', 'trail'] },
        { scene: 'pond', text: 'Plop! Splash! The frog slid off a slick flat rock.', focusWords: ['Splash', 'frog', 'slid', 'flat'] },
        { scene: 'forest', text: 'Clap, clap! Trent spotted ten bright stars past the stump.', focusWords: ['Clap', 'spotted', 'stump'] },
        { scene: 'meadow', text: 'The glad frog slept on a soft clump of grass.', focusWords: ['glad', 'slept', 'clump', 'grass'] },
      ],
    },
    6: {
      step: 6, title: 'Kate and the Kite by the Lake', patternFocus: 'Silent-e long vowels (a_e, i_e, o_e, u_e)',
      pages: [
        { scene: 'pond', text: 'Kate rode her fine bike down the pine lane to the lake.', focusWords: ['Kate', 'rode', 'bike', 'lake'] },
        { scene: 'meadow', text: 'Dave gave Kate a wide kite with a long white rope.', focusWords: ['Dave', 'wide', 'kite', 'rope'] },
        { scene: 'pond', text: 'The kite rose high above the huge waves at noon.', focusWords: ['kite', 'rose', 'huge', 'waves'] },
        { scene: 'cottage', text: 'Back home, Kate and Dave ate warm cake and smiled.', focusWords: ['home', 'cake', 'smiled'] },
      ],
    },
    7: {
      step: 7, title: 'Rain Day at the Boat Bay', patternFocus: 'Vowel teams (ai, ay, ee, ea, oa, ow)',
      pages: [
        { scene: 'harbor', text: 'Gray rain clouds floated slowly over the calm bay.', focusWords: ['Gray', 'rain', 'floated', 'bay'] },
        { scene: 'harbor', text: 'Dean waited near the green oak pier to see the sailboat.', focusWords: ['Dean', 'waited', 'green', 'sailboat'] },
        { scene: 'lighthouse', text: 'Each team member wore a yellow coat and waved from the bow.', focusWords: ['Each', 'team', 'yellow', 'coat'] },
        { scene: 'cottage', text: 'Later they ate sweet peach toast while the rain tapped the pane.', focusWords: ['sweet', 'peach', 'toast', 'rain'] },
      ],
    },
    8: {
      step: 8, title: 'The Star Lighthouse', patternFocus: 'R-controlled vowels & diphthongs (ar, or, er, oi, oy, ou)',
      pages: [
        { scene: 'lighthouse', text: 'Far past the harbor, a tall lighthouse stood near dark rocks.', focusWords: ['Far', 'harbor', 'dark'] },
        { scene: 'lighthouse', text: 'Roy heard the loud horn warn boats through the storm.', focusWords: ['Roy', 'loud', 'horn', 'storm'] },
        { scene: 'observatory', text: 'With her sharp lantern beam, the keeper pointed south.', focusWords: ['sharp', 'pointed', 'south'] },
        { scene: 'lighthouse', text: 'At morning, joyful gulls circled over the calm port.', focusWords: ['morning', 'joyful', 'port'] },
      ],
    },
    9: {
      step: 9, title: 'Sunset at the Observatory', patternFocus: 'Two- & three-syllable division (VC/CV, V/CV, C+le)',
      pages: [
        { scene: 'observatory', text: 'Before sunset, Maya packed a notebook inside her canvas basket.', focusWords: ['sunset', 'notebook', 'canvas', 'basket'] },
        { scene: 'observatory', text: 'A gentle breeze rustled the maple leaves along the hilltop garden.', focusWords: ['gentle', 'maple', 'hilltop', 'garden'] },
        { scene: 'observatory', text: 'Inside the silver dome, planets appeared like tiny lanterns.', focusWords: ['Inside', 'silver', 'planets', 'lanterns'] },
        { scene: 'summit', text: 'Maya sketched Saturn and smiled at the quiet autumn sky.', focusWords: ['sketched', 'Saturn', 'quiet', 'autumn'] },
      ],
    },
    10: {
      step: 10, title: 'Trail Builders at Word Summit', patternFocus: 'Prefixes, suffixes & Latin roots (re-, un-, pre-, -ful, -less)',
      pages: [
        { scene: 'summit', text: 'A helpful volunteer crew previewed the steep rocky footpath before sunrise.', focusWords: ['helpful', 'previewed', 'footpath'] },
        { scene: 'summit', text: 'Heavy spring runoff had made wooden bridges unsteady and uneven.', focusWords: ['unsteady', 'uneven', 'wooden'] },
        { scene: 'forest', text: 'Working carefully, the team reconstructed solid stone steps across the brook.', focusWords: ['carefully', 'reconstructed'] },
        { scene: 'summit', text: 'Hikers felt thankful for a clear, dependable trail up to the overlook.', focusWords: ['thankful', 'dependable', 'overlook'] },
      ],
    },
    11: {
      step: 11, title: 'Folio 11: Designing Cooler City Blocks', patternFocus: 'Reading Bridge I — Prefixes, Clauses & Main Idea',
      pages: [
        { scene: 'academic', text: 'Summer satellite maps reveal that treeless asphalt blocks trap heat long after sunset.', focusWords: ['treeless', 'reveal', 'sunset'] },
        { scene: 'academic', text: 'When crews reconstruct bare curbs into planted tree pits, shaded sidewalks drop ten degrees.', focusWords: ['reconstruct', 'sidewalks'] },
        { scene: 'academic', text: 'Because newly planted saplings need dependable moisture, student watering teams track weekly rainfall.', focusWords: ['dependable', 'rainfall'] },
        { scene: 'academic', text: 'Simple urban forestry plans lower energy demand while making neighborhood walks more comfortable.', focusWords: ['forestry', 'comfortable'] },
      ],
    },
    12: {
      step: 12, title: 'Folio 12: Restoring Tidal Alewife Runs', patternFocus: 'Reading Bridge II — Latin Roots (tract, struct, port) & Evidence',
      pages: [
        { scene: 'academic', text: 'Each spring, silver alewives migrate from ocean bays into freshwater ponds to spawn.', focusWords: ['migrate', 'freshwater'] },
        { scene: 'academic', text: 'Old concrete dams once obstructed rivers, cutting historic fish runs down to a fraction.', focusWords: ['obstructed', 'historic', 'fraction'] },
        { scene: 'academic', text: 'Engineers extracted collapsed culverts and constructed gently sloped rock fishways.', focusWords: ['extracted', 'constructed'] },
        { scene: 'academic', text: 'Within five seasons, volunteer counters documented hundreds of thousands of returning fish.', focusWords: ['volunteer', 'documented'] },
      ],
    },
    13: {
      step: 13, title: 'Folio 13: Chronology Inside Tree Rings', patternFocus: 'Reading Builder I — Greek Roots (chron, bio, geo) & Inference',
      pages: [
        { scene: 'academic', text: 'Every growth season leaves a distinct ring inside a tree trunk, forming a biological archive.', focusWords: ['biological', 'archive'] },
        { scene: 'academic', text: 'Wide rings indicate abundant rainfall, whereas narrow rings record prolonged drought years.', focusWords: ['abundant', 'prolonged'] },
        { scene: 'academic', text: 'By matching overlapping ring patterns across timber beams, scientists build precise chronologies.', focusWords: ['overlapping', 'chronologies'] },
        { scene: 'academic', text: 'Because wooden rafters survive for centuries, dendrochronology extends climate records far beyond weather stations.', focusWords: ['dendrochronology', 'centuries'] },
      ],
    },
    14: {
      step: 14, title: 'Folio 14: Acoustic Design in Quiet Classrooms', patternFocus: 'Reading Builder II — Cohesion, Transitions & Author Craft',
      pages: [
        { scene: 'academic', text: 'Clear speech perception matters especially when students are decoding unfamiliar academic vocabulary.', focusWords: ['perception', 'unfamiliar'] },
        { scene: 'academic', text: 'Hard tile floors and bare walls bounce echoes across the room; consequently, soft consonant sounds blur.', focusWords: ['consequently', 'consonant'] },
        { scene: 'academic', text: 'Nevertheless, modest upgrades such as felt ceiling panels and tennis-ball chair glides reduce reverberation significantly.', focusWords: ['Nevertheless', 'reverberation', 'significantly'] },
        { scene: 'academic', text: 'Educators note that calmer room acoustics help multilingual learners and early readers concentrate longer.', focusWords: ['acoustics', 'multilingual', 'concentrate'] },
      ],
    },
    15: {
      step: 15, title: 'Folio 15: Empirical Testing of Oyster Reefs', patternFocus: 'Reading Stretch I — Multi-Morpheme Analysis & Argument Evidence',
      pages: [
        { scene: 'academic', text: 'Coastal engineers wanted empirical evidence showing whether restored oyster reefs soften storm waves.', focusWords: ['empirical', 'restored'] },
        { scene: 'academic', text: 'Research teams placed pressure sensors behind natural reefs and beside unprotected muddy banks.', focusWords: ['unprotected', 'sensors'] },
        { scene: 'academic', text: 'Wave-height readings corroborated computer models: dense oyster beds absorbed nearly forty percent of incoming energy.', focusWords: ['corroborated', 'absorbed'] },
        { scene: 'academic', text: 'Although reefs require calm salinity ranges to establish, living shorelines grow stronger after each tide.', focusWords: ['salinity', 'establish'] },
      ],
    },
    16: {
      step: 16, title: 'Folio 16: Synthesizing Local Library Access Studies', patternFocus: 'Reading Stretch II — Cross-Text Synthesis & Calibrated Claims',
      pages: [
        { scene: 'academic', text: 'Source A tracked elementary borrowing across twelve towns after libraries eliminated overdue book fines.', focusWords: ['eliminated', 'elementary'] },
        { scene: 'academic', text: 'Within one year, family card renewals rose twenty-two percent, and long-overdue titles returned steadily.', focusWords: ['renewals', 'steadily'] },
        { scene: 'academic', text: 'Source B observed that small branch budgets still required clear replacement criteria for permanently lost copies.', focusWords: ['criteria', 'permanently'] },
        { scene: 'academic', text: 'Synthesizing both studies suggests fine-free policies widen reading access while transparent replacement rules sustain collections.', focusWords: ['Synthesizing', 'transparent', 'sustain'] },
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

  // ==================== 3. TACTILE MODE #8: 30 AUDIO-DICTATION ORTHOGRAPHIC MAPPING ITEMS (STEPS 2-10) ====================
  function makeDictation(id, step, word, graphemes, distractors, sentence, cue, ruleTitle, ruleBody) {
    var tilePool = shuffle(graphemes.concat(distractors), id + ':dict');
    return {
      id: id,
      source: 'dictation_orthographic',
      itemType: 'audio_dictation_spell',
      step: step,
      strand: 'phonics',
      skillCode: 'dictation_s' + step + '_' + word,
      skillName: 'Hear & Spell (' + word + ')',
      targetWord: word,
      prompt: 'Listen to the word and tap the letter tiles in order to spell it.',
      stimulus: sentence,
      graphemes: graphemes.slice(),
      tileBank: tilePool,
      choices: [word, word + 's', word.slice(0, -1), graphemes.slice().reverse().join('')],
      answer: 0,
      guidedChoices: [word, graphemes.slice().reverse().join('')],
      guidedAnswer: 0,
      visualCue: cue,
      guidedHint: step === 6 ? 'Spell the vowel and the last consonant. Add the silent e at the end.'
        : step >= 9 ? 'Read the parts from left to right. Tap a tile for each part.'
          : 'Tap the tiles in order. A tile can have more than one letter.',
      microLesson: {
        ruleTitle: ruleTitle,
        ruleBody: ruleBody,
        workedExamples: [{ word: word, breakdown: graphemes.join(' + '), cue: cue }],
        checkPrompt: 'Which spelling matches the sounds you heard?',
        checkStimulus: sentence,
        checkChoices: [word, distractors[0] + graphemes.slice(1).join('')],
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
    // Step 10 (2)
    makeDictation('dict_s10_1', 10, 'replay', ['re', 'play'], ['un', 'plai'], 'Press ___ to hear the song again.', '[re-] + [play]', 'Prefix + Base Word', 'Attach prefix re- (again) cleanly onto base play.'),
    makeDictation('dict_s10_2', 10, 'helpful', ['help', 'ful'], ['full', 'less'], 'A ___ neighbor shoveled the steps.', '[help] + [-ful]', 'Suffix -ful Has One L', 'Suffix -ful always ends with a single l.'),
  ];

  // ==================== 4. TACTILE MODE #9: 18 SECONDARY POWERUP CLAUSE-ASSEMBLY ITEMS (STEPS 11-16) ====================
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
  ];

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
    DICTATION_ITEMS: DICTATION_ITEMS,
    CLAUSE_ASSEMBLY_ITEMS: CLAUSE_ASSEMBLY_ITEMS,
    buildSceneSvg: buildSceneSvg,
    getMiniBook: getMiniBook,
    getReadingGuide: getReadingGuide,
    getDictationItemsForStep: getDictationItemsForStep,
    getClauseItemsForStep: getClauseItemsForStep,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AlloReadingPathwayMiniBooks = api;
}(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this)));
