// AlloFlow Packets: Printable 2-Up Sound-Wall & Heart-Word Desk Reference Card (2026-12-26).
// Zero AI, zero accounts, zero network, strict XSS escaping, script-src 'none' printable HTML.
// UMD (window.AlloPacketSoundWallCard / module.exports).
(function (root) {
  'use strict';

  var VERSION = 'alloflow-sound-wall-card/1.0.0';

  var SOUND_WALL_GROUPS = [
    {
      id: 'short_vowels',
      title: 'Short Vowels',
      items: [
        { grapheme: 'a', sound: '/a/', anchor: 'apple' },
        { grapheme: 'e', sound: '/e/', anchor: 'echo' },
        { grapheme: 'i', sound: '/i/', anchor: 'itch' },
        { grapheme: 'o', sound: '/o/', anchor: 'octopus' },
        { grapheme: 'u', sound: '/u/', anchor: 'up' }
      ]
    },
    {
      id: 'digraphs',
      title: 'Consonant Digraphs',
      items: [
        { grapheme: 'sh', sound: '/sh/', anchor: 'ship' },
        { grapheme: 'ch', sound: '/ch/', anchor: 'chin' },
        { grapheme: 'th', sound: '/th/', anchor: 'thumb / this' },
        { grapheme: 'wh', sound: '/w/', anchor: 'whale' },
        { grapheme: 'ck', sound: '/k/', anchor: 'duck' },
        { grapheme: 'ng', sound: '/ng/', anchor: 'ring' }
      ]
    },
    {
      id: 'silent_e',
      title: 'Silent-e Long Vowels',
      items: [
        { grapheme: 'a_e', sound: '/A/', anchor: 'cake' },
        { grapheme: 'e_e', sound: '/E/', anchor: 'these' },
        { grapheme: 'i_e', sound: '/I/', anchor: 'bike' },
        { grapheme: 'o_e', sound: '/O/', anchor: 'home' },
        { grapheme: 'u_e', sound: '/U/', anchor: 'cube' }
      ]
    },
    {
      id: 'vowel_teams',
      title: 'Vowel Teams & Diphthongs',
      items: [
        { grapheme: 'ai / ay', sound: '/A/', anchor: 'rain, play' },
        { grapheme: 'ee / ea', sound: '/E/', anchor: 'tree, leaf' },
        { grapheme: 'oa / ow', sound: '/O/', anchor: 'boat, snow' },
        { grapheme: 'oi / oy', sound: '/oi/', anchor: 'coin, boy' },
        { grapheme: 'ou / ow', sound: '/ou/', anchor: 'cloud, cow' }
      ]
    },
    {
      id: 'r_controlled',
      title: 'R-Controlled Vowels',
      items: [
        { grapheme: 'ar', sound: '/ar/', anchor: 'star' },
        { grapheme: 'er / ir / ur', sound: '/er/', anchor: 'her, bird, fur' },
        { grapheme: 'or', sound: '/or/', anchor: 'fork' }
      ]
    }
  ];

  var DEFAULT_HEART_WORDS = [
    { word: 'the', graphemes: ['th', 'e'], heartIndices: [1] },
    { word: 'said', graphemes: ['s', 'ai', 'd'], heartIndices: [1] },
    { word: 'was', graphemes: ['w', 'a', 's'], heartIndices: [1, 2] },
    { word: 'from', graphemes: ['f', 'r', 'o', 'm'], heartIndices: [2] },
    { word: 'have', graphemes: ['h', 'a', 've'], heartIndices: [2] },
    { word: 'they', graphemes: ['th', 'ey'], heartIndices: [1] },
    { word: 'what', graphemes: ['wh', 'a', 't'], heartIndices: [1] },
    { word: 'were', graphemes: ['w', 'ere'], heartIndices: [1] },
    { word: 'your', graphemes: ['y', 'our'], heartIndices: [1] },
    { word: 'come', graphemes: ['c', 'o', 'me'], heartIndices: [1, 2] },
    { word: 'some', graphemes: ['s', 'o', 'me'], heartIndices: [1, 2] },
    { word: 'does', graphemes: ['d', 'oe', 's'], heartIndices: [1, 2] },
    { word: 'could', graphemes: ['c', 'oul', 'd'], heartIndices: [1] },
    { word: 'would', graphemes: ['w', 'oul', 'd'], heartIndices: [1] },
    { word: 'should', graphemes: ['sh', 'oul', 'd'], heartIndices: [1] },
    { word: 'their', graphemes: ['th', 'eir'], heartIndices: [1] },
    { word: 'there', graphemes: ['th', 'ere'], heartIndices: [1] },
    { word: 'where', graphemes: ['wh', 'ere'], heartIndices: [1] },
    { word: 'friend', graphemes: ['f', 'r', 'ie', 'n', 'd'], heartIndices: [2] },
    { word: 'people', graphemes: ['p', 'eo', 'p', 'le'], heartIndices: [1] },
    { word: 'because', graphemes: ['b', 'e', 'c', 'au', 'se'], heartIndices: [3, 4] },
    { word: 'again', graphemes: ['a', 'g', 'ai', 'n'], heartIndices: [0, 2] },
    { word: 'through', graphemes: ['th', 'r', 'ough'], heartIndices: [2] },
    { word: 'heart', graphemes: ['h', 'ear', 't'], heartIndices: [1] }
  ];

  var FONT_STACKS = {
    arial: 'Arial, Helvetica, sans-serif',
    lexend: '"Lexend", system-ui, -apple-system, Segoe UI, sans-serif',
    atkinson: '"Atkinson Hyperlegible", system-ui, -apple-system, Segoe UI, sans-serif',
    system: 'system-ui, -apple-system, Segoe UI, sans-serif'
  };

  function escHtml(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function cleanStr(v, max) {
    return String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max || 140);
  }

  function resolveHeartWords(opts) {
    var o = opts || {};
    var limit = Math.max(8, Math.min(36, Number(o.heartWordCount) || 24));
    var api = o.heartWords || (root && root.AlloPacketHeartWords) || null;
    if (Array.isArray(o.customHeartWords) && o.customHeartWords.length) {
      return o.customHeartWords.slice(0, limit).map(function (entry) {
        if (typeof entry === 'string') {
          var found = api && Array.isArray(api.HEART_WORDS)
            ? api.HEART_WORDS.find(function (h) { return h.word === entry.toLowerCase().trim(); })
            : null;
          if (found) return { word: found.word, graphemes: found.graphemes || [found.word], heartIndices: found.heartIndices || [] };
          return { word: cleanStr(entry, 32), graphemes: [cleanStr(entry, 32)], heartIndices: [] };
        }
        return {
          word: cleanStr(entry && entry.word, 32),
          graphemes: Array.isArray(entry && entry.graphemes) && entry.graphemes.length ? entry.graphemes : [cleanStr(entry && entry.word, 32)],
          heartIndices: Array.isArray(entry && entry.heartIndices) ? entry.heartIndices : []
        };
      }).filter(function (e) { return !!e.word; });
    }
    if (api && Array.isArray(api.HEART_WORDS) && api.HEART_WORDS.length) {
      var tier = o.tier ? String(o.tier).toLowerCase().trim() : '';
      var pool = tier ? api.HEART_WORDS.filter(function (h) { return String(h.tier || '').toLowerCase() === tier; }) : api.HEART_WORDS;
      if (!pool.length) pool = api.HEART_WORDS;
      return pool.slice(0, limit).map(function (h) {
        return {
          word: h.word,
          graphemes: Array.isArray(h.graphemes) && h.graphemes.length ? h.graphemes : [h.word],
          heartIndices: Array.isArray(h.heartIndices) ? h.heartIndices : []
        };
      });
    }
    return DEFAULT_HEART_WORDS.slice(0, limit);
  }

  function renderHeartWordChip(entry) {
    var parts = Array.isArray(entry.graphemes) && entry.graphemes.length ? entry.graphemes : [entry.word];
    var heartSet = Object.create(null);
    (Array.isArray(entry.heartIndices) ? entry.heartIndices : []).forEach(function (idx) { heartSet[idx] = true; });
    var html = parts.map(function (g, idx) {
      if (heartSet[idx]) {
        return '<span class="hw-heart" title="Tricky heart part">' + escHtml(g) + '<sup class="hw-mark" aria-label="heart part">&#9829;</sup></span>';
      }
      return '<span class="hw-reg">' + escHtml(g) + '</span>';
    }).join('');
    return '<span class="hw-chip" data-word="' + escHtml(entry.word) + '">' + html + '</span>';
  }

  function buildSoundWallDeskCardHtml(opts) {
    var o = opts || {};
    var title = cleanStr(o.title || 'Sound-Wall & Heart-Word Desk Reference', 100);
    var subtitle = cleanStr(o.subtitle || 'Tap sounds left to right. Parts marked with ♥ are learned by heart.', 140);
    var fontKey = String(o.font || 'arial').toLowerCase();
    var fontCss = FONT_STACKS[fontKey] || FONT_STACKS.arial;
    var heartWords = resolveHeartWords(o);
    var copies = o.singleCopy ? 1 : 2;

    var groupsHtml = SOUND_WALL_GROUPS.map(function (grp) {
      var tiles = grp.items.map(function (it) {
        return '<div class="sw-tile">' +
          '<span class="sw-g">' + escHtml(it.grapheme) + '</span>' +
          '<span class="sw-s">' + escHtml(it.sound) + '</span>' +
          '<span class="sw-a">' + escHtml(it.anchor) + '</span>' +
        '</div>';
      }).join('');
      return '<section class="sw-group" aria-label="' + escHtml(grp.title) + '">' +
        '<h2>' + escHtml(grp.title) + '</h2>' +
        '<div class="sw-grid">' + tiles + '</div>' +
      '</section>';
    }).join('');

    var hwHtml = '<section class="sw-group sw-hw-group" aria-label="Heart Words">' +
      '<h2>Heart Words <span class="sw-legend">(underline + &#9829; = tricky part to remember by heart)</span></h2>' +
      '<div class="hw-list">' + heartWords.map(renderHeartWordChip).join('') + '</div>' +
    '</section>';

    function cardMarkup(copyIdx) {
      return '<article class="desk-card" data-copy="' + copyIdx + '">' +
        '<header class="card-head">' +
          '<div><h1>' + escHtml(title) + '</h1><p class="sub">' + escHtml(subtitle) + '</p></div>' +
          '<div class="who">Name / Code: _______________</div>' +
        '</header>' +
        '<div class="sw-sections">' + groupsHtml + '</div>' +
        hwHtml +
        '<footer class="card-foot">AlloFlow Packets · Printable Student Desk Strip · Zero scripts · Zero accounts · Runs without AI.</footer>' +
      '</article>';
    }

    var cards = [];
    for (var i = 1; i <= copies; i++) {
      if (i > 1) cards.push('<hr class="cut"><p class="cut-lbl">&#9986; Cut along dashed line (2 desk strips per page)</p>');
      cards.push(cardMarkup(i));
    }

    var html = '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(title) + '</title>\n' +
      '<style>' +
      '*,*::before,*::after{box-sizing:border-box}' +
      'body{margin:12px auto;max-width:820px;padding:0 10px;font-family:' + fontCss + ';color:#111;background:#fff;line-height:1.3}' +
      '.desk-card{border:2px solid #124e45;border-radius:10px;padding:10px 12px;page-break-inside:avoid;break-inside:avoid}' +
      '.card-head{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;border-bottom:1.5px solid #124e45;padding-bottom:6px;margin-bottom:8px}' +
      'h1{margin:0;font-size:1rem;color:#124e45}.sub{margin:2px 0 0;font-size:.78rem;color:#333}' +
      '.who{font-size:.82rem;font-weight:700;white-space:nowrap}' +
      '.sw-sections{display:grid;grid-template-columns:repeat(auto-fit,minmax(215px,1fr));gap:6px;margin-bottom:7px}' +
      '.sw-group{border:1px solid #b8cbc6;border-radius:7px;padding:5px 7px;background:#fafcfb}' +
      '.sw-group h2{margin:0 0 4px;font-size:.76rem;text-transform:uppercase;letter-spacing:.03em;color:#124e45}' +
      '.sw-legend{font-weight:400;text-transform:none;letter-spacing:0;color:#333;font-size:.74rem}' +
      '.sw-grid{display:flex;flex-wrap:wrap;gap:4px}' +
      '.sw-tile{border:1px solid #8ea8a1;border-radius:5px;background:#fff;padding:2px 5px;display:inline-flex;align-items:baseline;gap:4px;font-size:.78rem;max-width:100%}' +
      '.sw-g{font-weight:800;color:#111}.sw-s{color:#124e45;font-size:.72rem}.sw-a{color:#333;font-size:.74rem}' +
      '.sw-hw-group{margin-bottom:6px}' +
      '.hw-list{display:flex;flex-wrap:wrap;gap:5px}' +
      '.hw-chip{border:1px solid #8ea8a1;border-radius:6px;background:#fff;padding:2px 7px;font-size:.86rem;font-weight:700;letter-spacing:.01em}' +
      '.hw-heart{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:2px;color:#9a1b1b;padding:0 1px}' +
      '.hw-mark{font-size:.66em;margin-left:1px;vertical-align:super;font-weight:800}' +
      '.card-foot{font-size:.7rem;color:#444;margin-top:4px}' +
      '.cut{border:0;border-top:2px dashed #555;margin:14px 0 4px}.cut-lbl{margin:0 0 10px;text-align:center;font-size:.74rem;color:#444}' +
      '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}' +
      '@media (forced-colors:active){body,.desk-card,.sw-group,.sw-tile,.hw-chip{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}' +
      '@media print{@page{margin:8mm}body{margin:0;padding:0;max-width:none}.desk-card{border-color:#000}.hw-heart{color:#000}}' +
      '</style>\n</head>\n<body>\n<main>\n' +
      cards.join('\n') + '\n</main>\n</body>\n</html>\n';

    var slug = cleanStr(o.tier ? ('sound-wall-tier-' + o.tier) : 'sound-wall-heart-words-desk-card', 48)
      .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'sound-wall-desk-card';
    return {
      html: html,
      fileName: slug + '.html',
      heartWordCount: heartWords.length,
      groupCount: SOUND_WALL_GROUPS.length,
      copies: copies
    };
  }

  var api = {
    VERSION: VERSION,
    SOUND_WALL_GROUPS: SOUND_WALL_GROUPS,
    DEFAULT_HEART_WORDS: DEFAULT_HEART_WORDS,
    buildSoundWallDeskCardHtml: buildSoundWallDeskCardHtml
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root && (typeof root === 'object' || typeof root === 'function')) root.AlloPacketSoundWallCard = api;
})((typeof window === 'object' && window !== null) ? window
  : ((typeof globalThis === 'object' && globalThis !== null) ? globalThis
    : ((typeof self === 'object' && self !== null) ? self : null)));
