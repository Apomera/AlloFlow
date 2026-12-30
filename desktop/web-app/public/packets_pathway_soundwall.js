// AlloFlow Science-of-Reading Sound Wall — 34 Articulation Cards with Pure-DOM Airflow SVG,
// Voiced/Unvoiced indicators, Mouth-Position Scripts, Real audio_bank/phonemes.json Keys,
// Spelling Choices, and Dynamic L1 Multilingual Contrast Alerts.
// Plain UMD script (window.AlloReadingPathwaySoundWall / module.exports).
// Zero AI, zero network, strict CSP safe, American English.
(function (root) {
  'use strict';

  var VERSION = 'alloflow-reading-pathway-soundwall/1';

  var ARTICULATION_GROUPS = [
    { id: 'stops', label: 'Stops (Quick Puff)', friendlyLabel: 'Pop Sounds', cue: 'Air stops briefly, then pops out.' },
    { id: 'nasals', label: 'Nasals (Through the Nose)', friendlyLabel: 'Nose Sounds', cue: 'Pinch your nose gently — the sound stops!' },
    { id: 'fricatives', label: 'Fricatives (Continuous Stream)', friendlyLabel: 'Smooth Air Sounds', cue: 'Air streams smoothly through a narrow gap.' },
    { id: 'affricates', label: 'Affricates (Stop + Stream)', friendlyLabel: 'Burst + Air', cue: 'Quick burst followed by a smooth stream.' },
    { id: 'liquids_glides', label: 'Liquids & Glides (Open Flow)', friendlyLabel: 'Open Flow', cue: 'Voice flows smoothly with tongue or lips shaping it.' },
    { id: 'short_vowels', label: 'Short Vowels (Open Valley)', friendlyLabel: 'Short Vowels', cue: 'Mouth stays open; voice box vibrates every time.' },
    { id: 'long_vowels', label: 'Long Vowels (Say Their Name)', friendlyLabel: 'Long Vowels', cue: 'Open voice saying the letter name cleanly.' },
    { id: 'r_and_diphthongs', label: 'R-Controlled & Diphthongs', friendlyLabel: 'Bossy-R & Glides', cue: 'Vowel glides smoothly or blends with /r/.' },
  ];

  // 34 core English phonemes mapped to audio_bank/phonemes.json keys + L1 transfer languages
  var SOUND_CARDS = [
    // Stops (6)
    { id: 'p', symbol: '/p/', phonemeKey: 'p', group: 'stops', voiced: false, spellings: ['p', 'pp'], anchor: 'pig', mouthCue: 'Press both lips together, pop a quiet puff of air — voice OFF.', l1Watch: ['ar', 'so', 'pt'] },
    { id: 'b', symbol: '/b/', phonemeKey: 'b', group: 'stops', voiced: true, spellings: ['b', 'bb'], anchor: 'bed', mouthCue: 'Same lip pop as /p/, but turn your voice box ON (feel your throat hum).', l1Watch: ['es', 'ar', 'pt'] },
    { id: 't', symbol: '/t/', phonemeKey: 't', group: 'stops', voiced: false, spellings: ['t', 'tt', '-ed'], anchor: 'top', mouthCue: 'Tap tongue tip behind top front teeth, release a crisp quiet puff.', l1Watch: ['vi', 'pt'] },
    { id: 'd', symbol: '/d/', phonemeKey: 'd', group: 'stops', voiced: true, spellings: ['d', 'dd', '-ed'], anchor: 'dog', mouthCue: 'Tap tongue behind top front teeth with voice box ON.', l1Watch: ['vi', 'pt'] },
    { id: 'k', symbol: '/k/', phonemeKey: 'k', group: 'stops', voiced: false, spellings: ['c', 'k', 'ck'], anchor: 'cat', mouthCue: 'Lift back of tongue gently to the roof of your mouth, pop quiet air.', l1Watch: ['pt'] },
    { id: 'g', symbol: '/g/', phonemeKey: 'g', group: 'stops', voiced: true, spellings: ['g', 'gg'], anchor: 'goat', mouthCue: 'Same back-of-tongue lift as /k/, with voice box ON.', l1Watch: ['pt'] },
    // Nasals (3)
    { id: 'm', symbol: '/m/', phonemeKey: 'm', group: 'nasals', voiced: true, spellings: ['m', 'mm'], anchor: 'map', mouthCue: 'Close lips together and hum through your nose.', l1Watch: [] },
    { id: 'n', symbol: '/n/', phonemeKey: 'n', group: 'nasals', voiced: true, spellings: ['n', 'nn', 'kn'], anchor: 'net', mouthCue: 'Press tongue tip behind top teeth and hum through your nose.', l1Watch: [] },
    { id: 'ng', symbol: '/ng/', phonemeKey: 'ng', group: 'nasals', voiced: true, spellings: ['ng', 'n (before k)'], anchor: 'ring', mouthCue: 'Raise back of tongue and let the voice hum softly through your nose.', l1Watch: ['ar', 'fa'] },
    // Fricatives (8)
    { id: 'f', symbol: '/f/', phonemeKey: 'f', group: 'fricatives', voiced: false, spellings: ['f', 'ff', 'ph'], anchor: 'fish', mouthCue: 'Rest top front teeth lightly on bottom lip and blow quiet air.', l1Watch: ['vi'] },
    { id: 'v', symbol: '/v/', phonemeKey: 'v', group: 'fricatives', voiced: true, spellings: ['v', 've'], anchor: 'van', mouthCue: 'Top teeth on bottom lip — turn voice ON so your lip buzzes.', l1Watch: ['es', 'ar', 'so', 'fa', 'vi', 'zh'] },
    { id: 'th', symbol: '/th/', phonemeKey: 'th', group: 'fricatives', voiced: false, spellings: ['th'], anchor: 'thin', mouthCue: 'Place tongue tip gently between front teeth and blow quiet air.', l1Watch: ['es', 'fr', 'pt', 'ht', 'vi', 'zh', 'fa', 'so', 'sw'] },
    { id: 's', symbol: '/s/', phonemeKey: 's', group: 'fricatives', voiced: false, spellings: ['s', 'ss', 'c (e,i,y)'], anchor: 'sun', mouthCue: 'Smile slightly, keep tongue behind teeth, hiss a quiet stream of air.', l1Watch: ['es', 'vi'] },
    { id: 'z', symbol: '/z/', phonemeKey: 'z', group: 'fricatives', voiced: true, spellings: ['z', 'zz', 's'], anchor: 'zip', mouthCue: 'Same mouth shape as /s/, turn your voice box ON to buzz like a bee.', l1Watch: ['es', 'zh', 'vi', 'so'] },
    { id: 'sh', symbol: '/sh/', phonemeKey: 'sh', group: 'fricatives', voiced: false, spellings: ['sh'], anchor: 'ship', mouthCue: 'Round your lips forward and blow a smooth, quiet stream ("shhh").', l1Watch: ['es', 'vi', 'fr'] },
    { id: 'h', symbol: '/h/', phonemeKey: 'h', group: 'fricatives', voiced: false, spellings: ['h', 'wh'], anchor: 'hat', mouthCue: 'Open mouth gently and breathe out a soft, quiet sigh.', l1Watch: ['es', 'fr', 'pt'] },
    // Affricates (2)
    { id: 'ch', symbol: '/ch/', phonemeKey: 'ch', group: 'affricates', voiced: false, spellings: ['ch', 'tch'], anchor: 'chip', mouthCue: 'Start with tongue tip up like /t/, then burst quickly into /sh/.', l1Watch: ['es', 'ar', 'fr', 'pt', 'vi', 'so'] },
    { id: 'j', symbol: '/j/', phonemeKey: 'j', group: 'affricates', voiced: true, spellings: ['j', 'g (e,i,y)', 'dge'], anchor: 'jam', mouthCue: 'Same burst as /ch/, with your voice box ON.', l1Watch: ['es', 'vi'] },
    // Liquids & Glides (4)
    { id: 'l', symbol: '/l/', phonemeKey: 'l', group: 'liquids_glides', voiced: true, spellings: ['l', 'll'], anchor: 'lamp', mouthCue: 'Lift tongue tip behind top front teeth; voice flows around the sides.', l1Watch: ['zh', 'vi', 'pt', 'sw'] },
    { id: 'r', symbol: '/r/', phonemeKey: 'r', group: 'liquids_glides', voiced: true, spellings: ['r', 'rr', 'wr'], anchor: 'rain', mouthCue: 'Pull tongue back slightly (do NOT touch top teeth) and round lips slightly.', l1Watch: ['zh', 'es', 'fr', 'pt', 'ar', 'ht', 'sw'] },
    { id: 'w', symbol: '/w/', phonemeKey: 'w', group: 'liquids_glides', voiced: true, spellings: ['w', 'wh'], anchor: 'web', mouthCue: 'Make a tight small circle with your lips, then glide open with voice.', l1Watch: ['fa', 'vi'] },
    { id: 'y', symbol: '/y/', phonemeKey: 'y', group: 'liquids_glides', voiced: true, spellings: ['y'], anchor: 'yarn', mouthCue: 'Lift middle of tongue near the roof and glide smoothly into the vowel.', l1Watch: [] },
    // Short Vowels (5)
    { id: 'short_a', symbol: '/ă/', phonemeKey: 'a', group: 'short_vowels', voiced: true, spellings: ['a'], anchor: 'apple', mouthCue: 'Open mouth wide and drop chin gently ("aaa").', l1Watch: ['es', 'ar', 'pt', 'ht', 'sw'] },
    { id: 'short_e', symbol: '/ĕ/', phonemeKey: 'e', group: 'short_vowels', voiced: true, spellings: ['e', 'ea'], anchor: 'edge', mouthCue: 'Slightly open, relaxed lips — narrower than /ă/.', l1Watch: ['es', 'ar', 'vi'] },
    { id: 'short_i', symbol: '/ĭ/', phonemeKey: 'i', group: 'short_vowels', voiced: true, spellings: ['i'], anchor: 'igloo', mouthCue: 'Small relaxed smile — shorter and looser than long /ē/.', l1Watch: ['es', 'ar', 'fr', 'pt', 'ht', 'so', 'zh', 'sw', 'fa'] },
    { id: 'short_o', symbol: '/ŏ/', phonemeKey: 'o', group: 'short_vowels', voiced: true, spellings: ['o'], anchor: 'octopus', mouthCue: 'Drop jaw open in a tall oval ("ah").', l1Watch: ['es', 'fr'] },
    { id: 'short_u', symbol: '/ŭ/', phonemeKey: 'u', group: 'short_vowels', voiced: true, spellings: ['u'], anchor: 'umbrella', mouthCue: 'Relax tongue and lips in the center of your mouth ("uh").', l1Watch: ['es', 'ar', 'ht', 'sw'] },
    // Long Vowels (5)
    { id: 'long_a', symbol: '/ā/', phonemeKey: 'ay', group: 'long_vowels', voiced: true, spellings: ['a_e', 'ai', 'ay', 'a'], anchor: 'cake', mouthCue: 'Say the letter name A; jaw lifts gently toward a smile.', l1Watch: [] },
    { id: 'long_e', symbol: '/ē/', phonemeKey: 'ee', group: 'long_vowels', voiced: true, spellings: ['ee', 'ea', 'e_e', 'y'], anchor: 'seed', mouthCue: 'Wide tight smile — contrast clearly with relaxed short /ĭ/.', l1Watch: ['es', 'ar', 'fr', 'pt', 'ht', 'so', 'zh', 'sw', 'fa'] },
    { id: 'long_i', symbol: '/ī/', phonemeKey: 'ie', group: 'long_vowels', voiced: true, spellings: ['i_e', 'igh', 'y', 'i'], anchor: 'kite', mouthCue: 'Start open and glide smoothly up into a smile.', l1Watch: [] },
    { id: 'long_o', symbol: '/ō/', phonemeKey: 'oa', group: 'long_vowels', voiced: true, spellings: ['o_e', 'oa', 'ow', 'o'], anchor: 'boat', mouthCue: 'Round lips into a clear O shape and glide tighter.', l1Watch: [] },
    { id: 'long_u', symbol: '/ū/', phonemeKey: 'oo', group: 'long_vowels', voiced: true, spellings: ['u_e', 'oo', 'ew', 'ue'], anchor: 'flute', mouthCue: 'Push lips forward into a small tight circle.', l1Watch: [] },
    // R-Controlled & Diphthongs (2)
    { id: 'ar', symbol: '/ar/', phonemeKey: 'ar', group: 'r_and_diphthongs', voiced: true, spellings: ['ar'], anchor: 'star', mouthCue: 'Open for /ah/ and curl tongue back smoothly into /r/.', l1Watch: ['zh', 'es', 'ht', 'fr'] },
    { id: 'oi', symbol: '/oi/', phonemeKey: 'oy', group: 'r_and_diphthongs', voiced: true, spellings: ['oi', 'oy'], anchor: 'coin', mouthCue: 'Glide smoothly from rounded /o/ into a smile /ē/.', l1Watch: [] },
  ];

  // Pure-DOM SVG airflow / mouth-cue icon (DOM nodes only, strict CSP safe)
  function buildArticulationSvg(doc, card) {
    if (!doc || typeof doc.createElementNS !== 'function' || !card) return null;
    var ns = 'http://www.w3.org/2000/svg';
    var mk = function (tag, attrs) {
      var n = doc.createElementNS(ns, tag);
      if (attrs) Object.keys(attrs).forEach(function (k) { n.setAttribute(k, String(attrs[k])); });
      return n;
    };
    var svg = mk('svg', { viewBox: '0 0 64 40', class: 'pw-sw-svg', 'aria-hidden': 'true' });
    var bgFill = card.voiced ? '#eef2ff' : '#f0f9ff';
    var strokeCol = card.voiced ? '#3730a3' : '#0284c7';
    svg.appendChild(mk('rect', { x: 1, y: 1, width: 62, height: 38, rx: 8, fill: bgFill, stroke: strokeCol, 'stroke-width': 1.5 }));
    // Stylized mouth/airstream glyph by articulatory category
    if (card.group === 'stops') {
      svg.appendChild(mk('circle', { cx: 20, cy: 20, r: 7, fill: strokeCol }));
      svg.appendChild(mk('path', { d: 'M 32 14 L 44 20 L 32 26', fill: 'none', stroke: strokeCol, 'stroke-width': 2.5, 'stroke-linecap': 'round' }));
      svg.appendChild(mk('circle', { cx: 51, cy: 20, r: 3, fill: '#f59e0b' }));
    } else if (card.group === 'nasals') {
      svg.appendChild(mk('path', { d: 'M 14 28 Q 24 10 38 14 Q 48 16 52 10', fill: 'none', stroke: strokeCol, 'stroke-width': 2.5, 'stroke-linecap': 'round' }));
      svg.appendChild(mk('circle', { cx: 52, cy: 10, r: 3, fill: '#10b981' }));
    } else if (card.group === 'affricates') {
      svg.appendChild(mk('circle', { cx: 16, cy: 20, r: 6, fill: strokeCol }));
      svg.appendChild(mk('path', { d: 'M 25 20 Q 32 12 39 20 T 55 20', fill: 'none', stroke: strokeCol, 'stroke-width': 2.5, 'stroke-linecap': 'round' }));
    } else if (card.group === 'fricatives') {
      svg.appendChild(mk('path', { d: 'M 12 20 Q 20 12 28 20 T 44 20 T 56 20', fill: 'none', stroke: strokeCol, 'stroke-width': 2.5, 'stroke-linecap': 'round' }));
    } else if (card.group === 'liquids_glides') {
      svg.appendChild(mk('path', { d: 'M 12 28 C 22 10, 40 10, 52 24', fill: 'none', stroke: strokeCol, 'stroke-width': 2.8, 'stroke-linecap': 'round' }));
      svg.appendChild(mk('circle', { cx: 52, cy: 24, r: 3, fill: '#f59e0b' }));
    } else {
      // Open vowel / glide oval mouth + voice wave
      svg.appendChild(mk('ellipse', { cx: 24, cy: 20, rx: 10, ry: 8, fill: '#ffffff', stroke: strokeCol, 'stroke-width': 2.5 }));
      svg.appendChild(mk('path', { d: 'M 39 14 Q 45 20 39 26 M 46 11 Q 54 20 46 29', fill: 'none', stroke: '#f59e0b', 'stroke-width': 2.2, 'stroke-linecap': 'round' }));
    }
    return svg;
  }

  function getCardsByGroup(groupId) {
    if (!groupId || groupId === 'all') return SOUND_CARDS.slice();
    return SOUND_CARDS.filter(function (c) { return c.group === groupId; });
  }

  function getCardsForL1(langCode, l1Module) {
    var l = String(langCode || '').toLowerCase().trim().slice(0, 8);
    if (!l || l === 'en') return [];
    var extraKeys = Object.create(null);
    if (l1Module && typeof l1Module.getLanguage === 'function') {
      var lang = l1Module.getLanguage(l);
      if (lang && Array.isArray(lang.patterns)) {
        lang.patterns.forEach(function (pat) {
          if (!pat) return;
          var list = [];
          if (Array.isArray(pat.sounds)) list = list.concat(pat.sounds);
          if (Array.isArray(pat.finalSounds)) list = list.concat(pat.finalSounds);
          if (pat.makerSound) list.push(pat.makerSound);
          list.forEach(function (ph) {
            var k = String(ph || '').toLowerCase().trim();
            if (k) extraKeys[k] = true;
          });
        });
      }
    }
    return SOUND_CARDS.filter(function (c) {
      if (Array.isArray(c.l1Watch) && c.l1Watch.indexOf(l) >= 0) return true;
      var pk = String(c.phonemeKey || '').toLowerCase();
      return !!(pk && extraKeys[pk]);
    });
  }

  var api = {
    VERSION: VERSION,
    ARTICULATION_GROUPS: ARTICULATION_GROUPS,
    SOUND_CARDS: SOUND_CARDS,
    buildArticulationSvg: buildArticulationSvg,
    getCardsByGroup: getCardsByGroup,
    getCardsForL1: getCardsForL1,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AlloReadingPathwaySoundWall = api;
}(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this)));
