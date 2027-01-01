// AlloFlow Packets: Printable 2-Up Student Literacy Desk Reference Cards (Grades 2-12) (2026-12-26).
// Zero AI, zero accounts, zero network, strict XSS escaping, script-src 'none' printable HTML.
// Includes:
//   1. buildMorphologySyllableDeskCardHtml(opts): 6 Syllable Types + Division Rules + Top Prefixes, Suffixes & Roots
//   2. buildWritingGrammarDeskCardHtml(opts): Academic Transitions + Sentence Combining + RACE/OREO/CER + ARMS/CUPS Checklist
// UMD (window.AlloPacketLiteracyDeskCards / module.exports).
(function (root) {
  'use strict';

  var VERSION = 'alloflow-literacy-desk-cards/1.0.0';

  var SYLLABLE_TYPES = [
    { name: 'Closed (CVC)', rule: '1 vowel closed by a consonant -> short vowel', example: 'rab-bit, nap-kin' },
    { name: 'Open (CV)', rule: 'Ends in 1 vowel -> long vowel says its name', example: 'ti-ger, ro-bot' },
    { name: 'Silent-e (VCe)', rule: 'Vowel-consonant-silent e -> long vowel', example: 'com-pete, rep-tile' },
    { name: 'Vowel Team', rule: '2+ letters team up for 1 vowel sound', example: 'rain-bow, sea-son' },
    { name: 'R-Controlled', rule: 'Vowel + r makes a new bossy-r sound', example: 'gar-den, per-fect' },
    { name: 'Consonant-le', rule: 'Final consonant + le (count back 3)', example: 'ta-ble, can-dle' }
  ];

  var DIVISION_RULES = [
    { code: 'VC/CV', tip: 'Split between two middle consonants (nap/kin, bas/ket)' },
    { code: 'V/CV', tip: 'Try splitting after the first vowel first (ti/ger, mu/sic)' },
    { code: 'VC/V', tip: 'If V/CV does not make a real word, close the first syllable (cab/in, rob/in)' }
  ];

  var TOP_PREFIXES = [
    { part: 'un-', meaning: 'not / opposite' },
    { part: 're-', meaning: 'again / back' },
    { part: 'pre-', meaning: 'before' },
    { part: 'dis-', meaning: 'not / apart' },
    { part: 'mis-', meaning: 'wrongly' },
    { part: 'non-', meaning: 'not' },
    { part: 'sub-', meaning: 'under / below' },
    { part: 'inter-', meaning: 'between / among' },
    { part: 'trans-', meaning: 'across / through' },
    { part: 'over-', meaning: 'too much / above' },
    { part: 'under-', meaning: 'below / too little' },
    { part: 'anti-', meaning: 'against' }
  ];

  var TOP_SUFFIXES = [
    { part: '-ed', meaning: 'past tense' },
    { part: '-ing', meaning: 'happening now' },
    { part: '-er / -or', meaning: 'person who / more' },
    { part: '-ful', meaning: 'full of' },
    { part: '-less', meaning: 'without' },
    { part: '-ly', meaning: 'in a way' },
    { part: '-ment', meaning: 'result / state' },
    { part: '-ness', meaning: 'state of being' },
    { part: '-tion / -sion', meaning: 'act / process of' },
    { part: '-able / -ible', meaning: 'can be' },
    { part: '-ous', meaning: 'full of / having' },
    { part: '-ist', meaning: 'person who studies' }
  ];

  var TOP_ROOTS = [
    { part: 'struct', meaning: 'build (construct)' },
    { part: 'port', meaning: 'carry (transport)' },
    { part: 'rupt', meaning: 'break (erupt)' },
    { part: 'spect', meaning: 'look (inspect)' },
    { part: 'dict', meaning: 'say / speak (predict)' },
    { part: 'scrib / script', meaning: 'write (describe)' },
    { part: 'tract', meaning: 'pull / drag (attract)' },
    { part: 'bio', meaning: 'life (biology)' },
    { part: 'geo', meaning: 'earth (geography)' },
    { part: 'tele', meaning: 'far (telescope)' },
    { part: 'graph', meaning: 'write / draw (autograph)' },
    { part: 'photo', meaning: 'light (photosynthesis)' }
  ];

  var TRANSITION_GROUPS = [
    { label: 'Order & Sequence', terms: ['First,', 'Next,', 'Then,', 'Meanwhile,', 'Finally,'] },
    { label: 'Evidence & Examples', terms: ['For example,', 'According to the text,', 'Specifically,', 'This shows that'] },
    { label: 'Cause & Effect', terms: ['Because of this,', 'As a result,', 'Therefore,', 'Consequently,'] },
    { label: 'Compare & Contrast', terms: ['Similarly,', 'However,', 'On the other hand,', 'Although'] },
    { label: 'Conclusion', terms: ['In conclusion,', 'Overall,', 'For these reasons,', 'Ultimately,'] }
  ];

  var SENTENCE_PATTERNS = [
    { name: 'Compound (FANBOYS)', formula: 'Complete idea + , and / , but / , so + complete idea', example: 'The rain stopped, so the trail dried quickly.' },
    { name: 'Complex (Subordinator)', formula: 'Although / Because / When + clause, + main clause', example: 'Because sunlight reached the leaves, the seedlings grew.' },
    { name: 'Appositive Detail', formula: 'Noun, renaming detail phrase, verb...', example: 'Sea otters, skilled ocean divers, use stones as tools.' },
    { name: 'Because / But / So', formula: 'Because = reason | But = contrast | So = result', example: 'Test each connector to sharpen your thinking.' }
  ];

  var REVISION_CHECKS = [
    { tag: 'ARMS (Revise)', items: ['Add clear details or text evidence', 'Remove repeated or off-topic words', 'Move sentences into logical order', 'Substitute stronger academic verbs & transitions'] },
    { tag: 'CUPS (Edit)', items: ['Capitalize sentence starts & proper nouns', 'Usage: subjects & verbs agree; read aloud (Ear Test)', 'Punctuation: end marks & commas after openers', 'Spelling: check Word Bank & tricky vowel/affix parts'] }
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

  function wrapDeskDocument(title, fontKey, cardsHtml) {
    var fontCss = FONT_STACKS[String(fontKey || 'arial').toLowerCase()] || FONT_STACKS.arial;
    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(title) + '</title>\n' +
      '<style>' +
      '*,*::before,*::after{box-sizing:border-box}' +
      'body{margin:12px auto;max-width:840px;padding:0 10px;font-family:' + fontCss + ';color:#111;background:#fff;line-height:1.3}' +
      '.desk-card{border:2px solid #124e45;border-radius:10px;padding:10px 12px;page-break-inside:avoid;break-inside:avoid}' +
      '.card-head{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;border-bottom:1.5px solid #124e45;padding-bottom:5px;margin-bottom:7px}' +
      'h1{margin:0;font-size:.98rem;color:#124e45}.sub{margin:2px 0 0;font-size:.76rem;color:#333}' +
      '.who{font-size:.8rem;font-weight:700;white-space:nowrap}' +
      '.grid-2{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:6px;margin-bottom:6px}' +
      '.grid-3{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:6px;margin-bottom:6px}' +
      '.box{border:1px solid #b8cbc6;border-radius:7px;padding:5px 7px;background:#fafcfb}' +
      '.box h2{margin:0 0 4px;font-size:.74rem;text-transform:uppercase;letter-spacing:.03em;color:#124e45}' +
      '.pill-list{display:flex;flex-wrap:wrap;gap:4px}' +
      '.pill{border:1px solid #8ea8a1;border-radius:5px;background:#fff;padding:2px 5px;font-size:.74rem;max-width:100%}' +
      '.pill strong{color:#124e45}' +
      '.mini-list{margin:0;padding-left:1rem;font-size:.75rem}' +
      '.mini-list li{margin:2px 0}' +
      '.check-list{list-style:none;margin:0;padding:0;font-size:.75rem}' +
      '.check-list li{margin:2px 0;display:flex;gap:5px;align-items:flex-start}' +
      '.cb{display:inline-block;width:11px;height:11px;border:1.5px solid #124e45;border-radius:2px;flex:0 0 11px;margin-top:2px;background:#fff}' +
      '.unit-strip{border:1px dashed #124e45;border-radius:6px;padding:4px 7px;background:#eef6f3;font-size:.75rem;margin-bottom:5px}' +
      '.card-foot{font-size:.69rem;color:#444;margin-top:4px}' +
      '.cut{border:0;border-top:2px dashed #555;margin:13px 0 4px}.cut-lbl{margin:0 0 9px;text-align:center;font-size:.73rem;color:#444}' +
      '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}' +
      '@media (forced-colors:active){body,.desk-card,.box,.pill,.unit-strip,.cb{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}' +
      '@media print{@page{margin:8mm}body{margin:0;padding:0;max-width:none}.desk-card{border-color:#000}.box h2,.pill strong{color:#000}}' +
      '</style>\n</head>\n<body>\n<main>\n' +
      cardsHtml + '\n</main>\n</body>\n</html>\n';
  }

  function buildMorphologySyllableDeskCardHtml(opts) {
    var o = opts || {};
    var title = cleanStr(o.title || '6 Syllable Types & Morpheme Desk Reference', 100);
    var subtitle = cleanStr(o.subtitle || 'Peel prefixes & suffixes first, spot the vowel pattern, and blend left to right.', 140);
    var unitWords = (Array.isArray(o.unitWords) ? o.unitWords : []).map(function (w) { return cleanStr(w, 60); }).filter(Boolean).slice(0, 12);
    var copies = o.singleCopy ? 1 : 2;

    var sylHtml = '<section class="box" aria-label="6 Syllable Types"><h2>6 Syllable Types</h2><div class="pill-list">' +
      SYLLABLE_TYPES.map(function (s) {
        return '<span class="pill"><strong>' + escHtml(s.name) + ':</strong> ' + escHtml(s.example) + '</span>';
      }).join('') +
      '</div><ul class="mini-list" style="margin-top:4px">' +
      DIVISION_RULES.map(function (r) {
        return '<li><strong>' + escHtml(r.code) + ':</strong> ' + escHtml(r.tip) + '</li>';
      }).join('') +
      '</ul></section>';

    var prefHtml = '<section class="box" aria-label="Common Prefixes"><h2>Prefixes (Start of Word)</h2><div class="pill-list">' +
      TOP_PREFIXES.map(function (p) { return '<span class="pill"><strong>' + escHtml(p.part) + '</strong> ' + escHtml(p.meaning) + '</span>'; }).join('') +
      '</div></section>';

    var sufHtml = '<section class="box" aria-label="Common Suffixes"><h2>Suffixes (End of Word)</h2><div class="pill-list">' +
      TOP_SUFFIXES.map(function (s) { return '<span class="pill"><strong>' + escHtml(s.part) + '</strong> ' + escHtml(s.meaning) + '</span>'; }).join('') +
      '</div></section>';

    var rootHtml = '<section class="box" aria-label="Greek and Latin Roots"><h2>High-Utility Roots</h2><div class="pill-list">' +
      TOP_ROOTS.map(function (r) { return '<span class="pill"><strong>' + escHtml(r.part) + '</strong> = ' + escHtml(r.meaning) + '</span>'; }).join('') +
      '</div></section>';

    var unitHtml = unitWords.length
      ? ('<div class="unit-strip"><strong>Current Unit Focus Words:</strong> ' + unitWords.map(escHtml).join(' · ') + '</div>')
      : '';

    function cardMarkup(copyIdx) {
      return '<article class="desk-card" data-card-kind="morphology-syllables" data-copy="' + copyIdx + '">' +
        '<header class="card-head"><div><h1>' + escHtml(title) + '</h1><p class="sub">' + escHtml(subtitle) + '</p></div>' +
        '<div class="who">Name / Code: _______________</div></header>' +
        unitHtml +
        '<div class="grid-2">' + sylHtml + rootHtml + '</div>' +
        '<div class="grid-2">' + prefHtml + sufHtml + '</div>' +
        '<footer class="card-foot">AlloFlow Packets · Printable Student Desk Strip · Zero scripts · Zero accounts · Runs without AI.</footer>' +
      '</article>';
    }

    var chunks = [];
    for (var i = 1; i <= copies; i++) {
      if (i > 1) chunks.push('<hr class="cut"><p class="cut-lbl">&#9986; Cut along dashed line (2 desk strips per page)</p>');
      chunks.push(cardMarkup(i));
    }

    return {
      html: wrapDeskDocument(title, o.font, chunks.join('\n')),
      fileName: 'syllable-types-morpheme-desk-card.html',
      copies: copies,
      syllableCount: SYLLABLE_TYPES.length,
      morphemeCount: TOP_PREFIXES.length + TOP_SUFFIXES.length + TOP_ROOTS.length
    };
  }

  function buildWritingGrammarDeskCardHtml(opts) {
    var o = opts || {};
    var title = cleanStr(o.title || 'Academic Writing, Transitions & Revision Desk Card', 100);
    var subtitle = cleanStr(o.subtitle || 'Plan your idea -> connect sentences smoothly -> read aloud (Ear Test) -> check ARMS & CUPS.', 140);
    var focusNote = cleanStr(o.focusRule || '', 180);
    var copies = o.singleCopy ? 1 : 2;

    var transHtml = '<section class="box" aria-label="Academic Transition Bank"><h2>Transition &amp; Connector Bank</h2><ul class="mini-list">' +
      TRANSITION_GROUPS.map(function (g) {
        return '<li><strong>' + escHtml(g.label) + ':</strong> ' + g.terms.map(escHtml).join(' · ') + '</li>';
      }).join('') +
      '</ul></section>';

    var patHtml = '<section class="box" aria-label="Sentence Combining Patterns"><h2>Sentence Combining Patterns</h2><ul class="mini-list">' +
      SENTENCE_PATTERNS.map(function (p) {
        return '<li><strong>' + escHtml(p.name) + ':</strong> ' + escHtml(p.formula) + ' <em>(' + escHtml(p.example) + ')</em></li>';
      }).join('') +
      '</ul></section>';

    var structHtml = '<section class="box" aria-label="Paragraph Blueprints"><h2>Paragraph Blueprints</h2><ul class="mini-list">' +
      '<li><strong>RACE (Evidence):</strong> Restate prompt · Answer clearly · Cite evidence · Explain link.</li>' +
      '<li><strong>OREO (Opinion):</strong> Opinion · Reason + detail · Example · Opinion restated.</li>' +
      '<li><strong>CER (Argument):</strong> Claim · Evidence from source · Reasoning linking evidence to claim.</li>' +
      '</ul></section>';

    var revHtml = '<section class="box" aria-label="ARMS and CUPS Revision Checklist"><h2>Revise &amp; Edit Checklist</h2><div class="grid-2" style="margin-bottom:0">' +
      REVISION_CHECKS.map(function (grp) {
        return '<div><strong style="font-size:.74rem;color:#124e45">' + escHtml(grp.tag) + '</strong><ul class="check-list">' +
          grp.items.map(function (it) { return '<li><span class="cb" aria-hidden="true"></span><span>' + escHtml(it) + '</span></li>'; }).join('') +
          '</ul></div>';
      }).join('') +
      '</div></section>';

    var focusHtml = focusNote
      ? ('<div class="unit-strip"><strong>Current Grammar / Writing Focus:</strong> ' + escHtml(focusNote) + '</div>')
      : '';

    function cardMarkup(copyIdx) {
      return '<article class="desk-card" data-card-kind="writing-grammar" data-copy="' + copyIdx + '">' +
        '<header class="card-head"><div><h1>' + escHtml(title) + '</h1><p class="sub">' + escHtml(subtitle) + '</p></div>' +
        '<div class="who">Name / Code: _______________</div></header>' +
        focusHtml +
        '<div class="grid-2">' + transHtml + patHtml + '</div>' +
        '<div class="grid-2">' + structHtml + revHtml + '</div>' +
        '<footer class="card-foot">AlloFlow Packets · Printable Student Desk Strip · Zero scripts · Zero accounts · Runs without AI.</footer>' +
      '</article>';
    }

    var chunks = [];
    for (var i = 1; i <= copies; i++) {
      if (i > 1) chunks.push('<hr class="cut"><p class="cut-lbl">&#9986; Cut along dashed line (2 desk strips per page)</p>');
      chunks.push(cardMarkup(i));
    }

    return {
      html: wrapDeskDocument(title, o.font, chunks.join('\n')),
      fileName: 'writing-grammar-revision-desk-card.html',
      copies: copies,
      transitionGroupCount: TRANSITION_GROUPS.length,
      patternCount: SENTENCE_PATTERNS.length
    };
  }

  function buildFluencyProsodyBookmarkHtml(opts) {
    var o = opts || {};
    var title = cleanStr(o.title || 'Fluency & Prosody Reading Bookmark', 90);
    var focusNote = cleanStr(o.focusPassage || '', 120);
    var copies = o.singleCopy ? 1 : 3;

    function bookmarkMarkup(idx) {
      return '<article class="bm-card" data-card-kind="fluency-bookmark" data-copy="' + idx + '">' +
        '<header class="bm-head"><h1>' + escHtml(title) + '</h1>' +
        (focusNote ? ('<p class="bm-sub">' + escHtml(focusNote) + '</p>') : '<p class="bm-sub">Read smoothly like talking, not like a robot.</p>') +
        '</header>' +
        '<section class="bm-sec"><h2>3-Step Fluency Routine</h2><ol class="bm-ol">' +
          '<li><strong>Cold Read:</strong> Read once carefully at your steady pace.</li>' +
          '<li><strong>Phrase-Scoop Echo (/):</strong> Pause lightly at <code>/</code> phrase breaks.</li>' +
          '<li><strong>Warm Read:</strong> Reread smoothly with expression &amp; check prosody.</li>' +
        '</ol></section>' +
        '<section class="bm-sec"><h2>4-Point Prosody Self-Check</h2><ul class="bm-checks">' +
          '<li><span class="cb" aria-hidden="true"></span><span><strong>Expression:</strong> My voice matched the mood &amp; punctuation (! ?).</span></li>' +
          '<li><span class="cb" aria-hidden="true"></span><span><strong>Phrasing:</strong> I grouped words into natural phrases (<code>/</code>).</span></li>' +
          '<li><span class="cb" aria-hidden="true"></span><span><strong>Smoothness:</strong> I fixed bumpy words right away and kept going.</span></li>' +
          '<li><span class="cb" aria-hidden="true"></span><span><strong>Pace:</strong> Just right — not racing, not word-by-word.</span></li>' +
        '</ul></section>' +
        '<section class="bm-sec"><h2>Tricky Word Fix-Up Ladder</h2><ol class="bm-ol">' +
          '<li>Tap sounds left to right (watch heart parts &#9829;).</li>' +
          '<li>Peel prefixes &amp; suffixes; scoop syllables.</li>' +
          '<li>Reread the whole sentence to check meaning.</li>' +
        '</ol></section>' +
        '<section class="bm-sec"><h2>Partner Talk Stems</h2><ul class="bm-stems">' +
          '<li>&ldquo;The main idea of this part is&hellip;&rdquo;</li>' +
          '<li>&ldquo;One detail in the text that proves this is&hellip;&rdquo;</li>' +
          '<li>&ldquo;I noticed the word ___ means&hellip;&rdquo;</li>' +
        '</ul></section>' +
        '<footer class="bm-foot">AlloFlow Packets · Zero scripts · Runs without AI.</footer>' +
      '</article>';
    }

    var cards = [];
    for (var i = 1; i <= copies; i++) cards.push(bookmarkMarkup(i));

    var fontCss = FONT_STACKS[String(o.font || 'arial').toLowerCase()] || FONT_STACKS.arial;
    var html = '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(title) + '</title>\n' +
      '<style>' +
      '*,*::before,*::after{box-sizing:border-box}' +
      'body{margin:12px auto;max-width:920px;padding:0 10px;font-family:' + fontCss + ';color:#111;background:#fff;line-height:1.3}' +
      '.bm-note{font-size:.76rem;color:#444;text-align:center;margin:0 0 8px}' +
      '.bm-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px}' +
      '.bm-card{border:2px dashed #124e45;border-radius:10px;padding:10px;display:flex;flex-direction:column;gap:6px;page-break-inside:avoid;break-inside:avoid}' +
      '.bm-head{border-bottom:1.5px solid #124e45;padding-bottom:5px}' +
      'h1{margin:0;font-size:.94rem;color:#124e45}.bm-sub{margin:2px 0 0;font-size:.73rem;color:#333}' +
      '.bm-sec{border:1px solid #c3d4cf;border-radius:6px;padding:5px 7px;background:#fafcfb}' +
      '.bm-sec h2{margin:0 0 3px;font-size:.72rem;text-transform:uppercase;letter-spacing:.03em;color:#124e45}' +
      '.bm-ol,.bm-stems{margin:0;padding-left:1.05rem;font-size:.73rem}.bm-ol li,.bm-stems li{margin:2px 0}' +
      '.bm-checks{list-style:none;margin:0;padding:0;font-size:.73rem}' +
      '.bm-checks li{display:flex;gap:5px;align-items:flex-start;margin:2px 0}' +
      '.cb{display:inline-block;width:11px;height:11px;border:1.5px solid #124e45;border-radius:2px;flex:0 0 11px;margin-top:2px;background:#fff}' +
      '.bm-foot{font-size:.66rem;color:#444;margin-top:auto;padding-top:3px}' +
      '@media print{@page{size:landscape;margin:8mm}body{margin:0;padding:0;max-width:none}.bm-grid{grid-template-columns:repeat(3,1fr)}.bm-card{border-color:#000}.bm-sec h2,h1{color:#000}}' +
      '</style>\n</head>\n<body>\n' +
      '<p class="bm-note">&#9986; Cut along dashed borders (3 student fluency bookmarks per page)</p>\n' +
      '<main class="bm-grid">' + cards.join('\n') + '</main>\n</body>\n</html>\n';

    return {
      html: html,
      fileName: 'fluency-prosody-reading-bookmarks.html',
      copies: copies,
      prosodyDimensions: 4
    };
  }

  var DEFAULT_FRAYER_WORDS = [
    { word: 'adapt', def: 'change to fit a new place or situation', parts: 'ad- + apt (fit)', example: 'Desert foxes adapt to intense heat by resting underground.' },
    { word: 'evidence', def: 'facts or details that support an idea or claim', parts: 'e- + vid (see) + -ence', example: 'Highlight one sentence of evidence from paragraph 2.' },
    { word: 'predict', def: 'say what will happen next using clues', parts: 'pre- (before) + dict (say)', example: 'Use the title and headings to predict the topic.' },
    { word: 'contrast', def: 'show how two things are different', parts: 'contra- (against)', example: 'Compare and contrast the two habitats in the chart.' }
  ];

  function buildFrayerVocabCardsHtml(opts) {
    var o = opts || {};
    var title = cleanStr(o.title || 'Academic Vocabulary Frayer Study Cards', 95);
    var rawRows = Array.isArray(o.rows) && o.rows.length ? o.rows : DEFAULT_FRAYER_WORDS;
    var rows = (o.allRows === true ? rawRows : rawRows.slice(0, 12)).map(function (r) {
      if (typeof r === 'string') return { word: cleanStr(r, 48), def: '', parts: '', example: '' };
      return {
        word: cleanStr(r && (r.word || r.w), 48),
        def: cleanStr(r && (r.def || r.definition || r.meaning || r.d), 160),
        parts: cleanStr(r && (r.parts || r.wordParts || r.cognate), 90),
        example: cleanStr(r && (r.example || r.sentence || r.ex), 160)
      };
    }).filter(function (r) { return !!r.word; });
    if (!rows.length) rows = DEFAULT_FRAYER_WORDS.slice();

    var cardsHtml = rows.map(function (r, idx) {
      return '<article class="fr-card" data-card-kind="frayer-vocab" data-word="' + escHtml(r.word) + '" data-index="' + idx + '">' +
        '<header class="fr-head"><h2>' + escHtml(r.word) + '</h2><span class="fr-num">#' + (idx + 1) + '</span></header>' +
        '<div class="fr-grid">' +
          '<div class="fr-quad"><h3>1. Student-Friendly Meaning</h3>' +
            (r.def ? ('<p>' + escHtml(r.def) + '</p>') : '<div class="fr-line"></div><div class="fr-line"></div>') +
          '</div>' +
          '<div class="fr-quad"><h3>2. Word Parts / Cognate</h3>' +
            (r.parts ? ('<p>' + escHtml(r.parts) + '</p>') : '<p class="fr-prompt">Prefix / root / suffix or home-language link:</p><div class="fr-line"></div>') +
          '</div>' +
          '<div class="fr-quad"><h3>3. Real-Life Example</h3>' +
            (r.example ? ('<p>' + escHtml(r.example) + '</p>') : '<div class="fr-line"></div><div class="fr-line"></div>') +
          '</div>' +
          '<div class="fr-quad"><h3>4. Non-Example &amp; Own Sentence</h3>' +
            '<p class="fr-prompt">Does NOT fit when:</p><div class="fr-line"></div>' +
            '<p class="fr-prompt">My sentence:</p><div class="fr-line"></div>' +
          '</div>' +
        '</div>' +
      '</article>';
    }).join('\n');

    var fontCss = FONT_STACKS[String(o.font || 'arial').toLowerCase()] || FONT_STACKS.arial;
    var html = '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(title) + '</title>\n' +
      '<style>' +
      '*,*::before,*::after{box-sizing:border-box}' +
      'body{margin:12px auto;max-width:860px;padding:0 10px;font-family:' + fontCss + ';color:#111;background:#fff;line-height:1.32}' +
      '.fr-top{display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:8px;border-bottom:2px solid #124e45;padding-bottom:6px;margin-bottom:10px}' +
      'h1{margin:0;font-size:1.05rem;color:#124e45}.fr-sub{margin:2px 0 0;font-size:.78rem;color:#333}' +
      '.fr-who{font-size:.82rem;font-weight:700}' +
      '.fr-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,310px),1fr));gap:10px}' +
      '.fr-top,.fr-card,.fr-foot{overflow-wrap:anywhere}.fr-top>div,.fr-card,.fr-quad,.fr-head h2{min-width:0}.fr-num{flex-shrink:0}' +
      '.fr-card{border:2px dashed #124e45;border-radius:10px;padding:8px 10px;break-inside:avoid;page-break-inside:avoid}' +
      '.fr-head{display:flex;gap:8px;justify-content:space-between;align-items:baseline;border-bottom:1.5px solid #124e45;padding-bottom:3px;margin-bottom:6px}' +
      '.fr-head h2{margin:0;font-size:1.02rem;color:#124e45}.fr-num{font-size:.74rem;color:#444;font-weight:700}' +
      '.fr-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}' +
      '.fr-quad{border:1px solid #b8cbc6;border-radius:6px;padding:5px 7px;background:#fafcfb;min-height:76px}' +
      '.fr-quad h3{margin:0 0 3px;font-size:.7rem;text-transform:uppercase;letter-spacing:.03em;color:#124e45}' +
      '.fr-quad p{margin:0;font-size:.77rem}.fr-prompt{color:#444;font-size:.72rem;margin:0 0 2px}' +
      '.fr-line{height:18px;border-bottom:1px solid #8ea8a1;margin-bottom:4px}' +
      '.fr-foot{margin-top:10px;font-size:.72rem;color:#444}' +
      '@media screen and (max-width:25rem){.fr-grid{grid-template-columns:minmax(0,1fr)}.fr-quad h3{font-size:.84rem}.fr-quad p{font-size:1rem}}' +
      '@media print{@page{margin:8mm}body{margin:0;padding:0;max-width:none}.fr-list{grid-template-columns:1fr 1fr}.fr-card{border-color:#000}h1,.fr-head h2,.fr-quad h3{color:#000}}' +
      '</style>\n</head>\n<body>\n' +
      '<header class="fr-top"><div><h1>' + escHtml(title) + '</h1><p class="fr-sub">&#9986; Cut along dashed lines for interactive notebooks, partner quizzing, or word walls.</p></div><div class="fr-who">Name / Code: _______________</div></header>\n' +
      '<main class="fr-list">' + cardsHtml + '</main>\n' +
      '<footer class="fr-foot">AlloFlow Packets · Printable Frayer Study Cards · Zero scripts · Zero accounts · Runs without AI.</footer>\n' +
      '</body>\n</html>\n';

    var slug = cleanStr(title, 40).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'frayer-vocab-cards';
    return {
      html: html,
      fileName: slug + '.html',
      cardCount: rows.length
    };
  }

  function buildCompleteLiteracyDeskKitZip(opts) {
    var o = opts || {};
    var g = root || (typeof globalThis !== 'undefined' ? globalThis : {});
    var zipApi = o.zipApi || g.AlloPacketZip || null;
    if (!zipApi || typeof zipApi.create !== 'function') {
      throw new Error('buildCompleteLiteracyDeskKitZip requires zipApi (AlloPacketZip).');
    }
    var swCard = o.soundWallCard || g.AlloPacketSoundWallCard || null;
    var font = o.font || 'arial';
    var zip = zipApi.create();
    var files = [];

    if (swCard && typeof swCard.buildSoundWallDeskCardHtml === 'function') {
      var sw = swCard.buildSoundWallDeskCardHtml({ tier: 'k', heartWords: o.heartWords || g.AlloPacketHeartWords || null, heartWordCount: 24, font: font });
      zip.add('01-K2-Sound-Wall-and-Heart-Words-Desk-Card.html', sw.html);
      files.push('01-K2-Sound-Wall-and-Heart-Words-Desk-Card.html');
    }
    var morph = buildMorphologySyllableDeskCardHtml({ font: font });
    zip.add('02-G2-12-Syllable-Types-and-Morphemes-Desk-Card.html', morph.html);
    files.push('02-G2-12-Syllable-Types-and-Morphemes-Desk-Card.html');

    var writing = buildWritingGrammarDeskCardHtml({ font: font });
    zip.add('03-G2-12-Academic-Writing-Transitions-and-Revision-Desk-Card.html', writing.html);
    files.push('03-G2-12-Academic-Writing-Transitions-and-Revision-Desk-Card.html');

    var bm = buildFluencyProsodyBookmarkHtml({ font: font });
    zip.add('04-K12-Fluency-and-Prosody-Reading-Bookmarks-3up.html', bm.html);
    files.push('04-K12-Fluency-and-Prosody-Reading-Bookmarks-3up.html');

    var frayer = buildFrayerVocabCardsHtml({ font: font });
    zip.add('05-Academic-Vocabulary-Frayer-Cards-Template.html', frayer.html);
    files.push('05-Academic-Vocabulary-Frayer-Cards-Template.html');

    var hwFlash = buildHeartWordFlashcardsHtml({ tier: o.tier || 'k', heartWords: o.heartWords || g.AlloPacketHeartWords || null, count: 18, font: font });
    zip.add('06-K2-Heart-Words-Orthographic-Flashcards-6up.html', hwFlash.html);
    files.push('06-K2-Heart-Words-Orthographic-Flashcards-6up.html');

    var elkonin = buildElkoninCardsHtml({ font: font });
    zip.add('07-K3-Elkonin-Sound-Box-Cards-and-Key.html', elkonin.html);
    files.push('07-K3-Elkonin-Sound-Box-Cards-and-Key.html');

    var diCard = buildDiErrorCorrectionCardHtml({ font: font });
    zip.add('08-Teacher-Para-DI-Error-Correction-Table-Card.html', diCard.html);
    files.push('08-Teacher-Para-DI-Error-Correction-Table-Card.html');

    var famGuide = buildFamilyLiteracyHandbookHtml({ homeLang: o.homeLang || 'en', font: font, familyNote: o.familyNote || g.AlloPacketFamilyNote || null });
    zip.add('09-Family-Literacy-Quick-Guide.html', famGuide.html);
    files.push('09-Family-Literacy-Quick-Guide.html');

    var cogPoster = buildCognateAnchorPosterHtml({ cognateBridge: o.cognateBridge || g.AlloPacketCognateBridge || null, font: font });
    zip.add('10-Bilingual-Cognate-and-False-Friend-Anchor.html', cogPoster.html);
    files.push('10-Bilingual-Cognate-and-False-Friend-Anchor.html');

    var readLog = buildReadingLogTrackerHtml({ font: font });
    zip.add('11-K12-20-Day-Reading-Log-and-Book-Talk-Tracker.html', readLog.html);
    files.push('11-K12-20-Day-Reading-Log-and-Book-Talk-Tracker.html');

    var readme = [
      'ALLOFLOW PACKETS — COMPLETE K-12 PRINTABLE LITERACY DESK TOOLKIT',
      '================================================================',
      'Runs without AI. No accounts. Every HTML file enforces strict script-src none CSP.',
      '',
      'INCLUDED PRINT-READY STUDENT FILES:',
    ].concat(files.map(function (f, i) { return '  ' + (i + 1) + '. ' + f; })).concat([
      '',
      'PRINT & LAMINATION TIPS:',
      '  - Open any .html file in any browser offline and press Ctrl+P / Cmd+P.',
      '  - Desk strips print 2 per page; Fluency & Prosody Bookmarks print 3 per landscape page.',
      '  - Cut along dashed borders and laminate or tape to student folders for daily independent reference.',
    ]).join('\r\n') + '\r\n';
    zip.add('README-Classroom-Print-Guide.txt', readme);
    files.push('README-Classroom-Print-Guide.txt');

    return {
      fileName: 'alloflow-k12-printable-literacy-desk-kit.zip',
      parts: zip.finish(),
      bytes: zip.bytes,
      files: files
    };
  }

  function splitWordForBoxes(word) {
    var w = String(word || '').toLowerCase().replace(/[^a-z]/g, '');
    if (!w) return [];
    var tri = /^(igh|tch|dge|ear|air|our|oul)/;
    var di = /^(sh|ch|th|wh|ph|ck|ng|qu|ai|ay|ee|ea|oa|ow|oi|oy|ou|oo|au|aw|ie|ue|ew|ar|er|ir|or|ur|kn|wr|mb)/;
    var out = [];
    var i = 0;
    while (i < w.length) {
      var rest = w.slice(i);
      var m3 = tri.exec(rest);
      if (m3) { out.push(m3[1]); i += 3; continue; }
      var m2 = di.exec(rest);
      if (m2) { out.push(m2[1]); i += 2; continue; }
      if (i === w.length - 1 && w[i] === 'e' && out.length >= 2) {
        out[out.length - 1] += 'e';
        i += 1;
        continue;
      }
      out.push(w[i]);
      i += 1;
    }
    return out;
  }

  function buildElkoninCardsHtml(opts) {
    var o = opts || {};
    var title = cleanStr(o.title || 'Elkonin Sound-Box Practice Cards', 95);
    var rawWords = Array.isArray(o.words) && o.words.length ? o.words : ['ship', 'chat', 'rain', 'boat', 'plant', 'light', 'brush', 'train'];
    var words = rawWords.map(function (item) {
      var w = typeof item === 'string' ? item : String((item && (item.word || item.w)) || '');
      return cleanStr(w, 32).replace(/[^A-Za-z'-]/g, '');
    }).filter(Boolean).slice(0, 16);
    if (!words.length) words = ['ship', 'chat', 'rain', 'boat'];

    var cards = words.map(function (w, idx) {
      var boxes = splitWordForBoxes(w);
      var boxHtml = boxes.map(function () {
        return '<div class="elk-box" aria-hidden="true"><span class="elk-dot"></span></div>';
      }).join('');
      return '<article class="elk-card" data-card-kind="elkonin-box" data-word="' + escHtml(w) + '" data-boxes="' + boxes.length + '">' +
        '<div class="elk-top"><span class="elk-num">#' + (idx + 1) + '</span><span class="elk-cnt">' + boxes.length + ' sounds</span></div>' +
        '<div class="elk-row">' + boxHtml + '</div>' +
        '<div class="elk-write">Write whole word: _______________________</div>' +
      '</article>';
    }).join('\n');

    var keyList = words.map(function (w, idx) {
      return '<li><strong>#' + (idx + 1) + ' ' + escHtml(w) + '</strong> &rarr; ' + splitWordForBoxes(w).map(function (b) { return '<span class="key-b">' + escHtml(b) + '</span>'; }).join(' ') + '</li>';
    }).join('');

    var fontCss = FONT_STACKS[String(o.font || 'arial').toLowerCase()] || FONT_STACKS.arial;
    var html = '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(title) + '</title>\n' +
      '<style>' +
      '*,*::before,*::after{box-sizing:border-box}' +
      'body{margin:12px auto;max-width:860px;padding:0 10px;font-family:' + fontCss + ';color:#111;background:#fff;line-height:1.35}' +
      '.elk-head{display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:8px;border-bottom:2px solid #124e45;padding-bottom:6px;margin-bottom:10px}' +
      'h1{margin:0;font-size:1.05rem;color:#124e45}.sub{margin:2px 0 0;font-size:.78rem;color:#333}' +
      '.who{font-size:.82rem;font-weight:700}' +
      '.elk-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:10px}' +
      '.elk-card{border:2px dashed #124e45;border-radius:10px;padding:10px;break-inside:avoid;page-break-inside:avoid}' +
      '.elk-top{display:flex;justify-content:space-between;font-size:.76rem;color:#444;font-weight:700;margin-bottom:6px}' +
      '.elk-row{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:8px}' +
      '.elk-box{width:42px;height:44px;border:2px solid #124e45;border-radius:6px;background:#fafcfb;display:flex;align-items:flex-end;justify-content:center;padding-bottom:4px}' +
      '.elk-dot{width:8px;height:8px;border-radius:999px;background:#124e45;opacity:.35}' +
      '.elk-write{font-size:.78rem;color:#333}' +
      '.elk-key{margin-top:16px;padding-top:10px;border-top:2px solid #124e45;page-break-before:always;break-before:page}' +
      '.elk-key h2{margin:0 0 6px;font-size:.95rem;color:#124e45}' +
      '.elk-key ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:6px;font-size:.82rem}' +
      '.key-b{display:inline-block;border:1px solid #124e45;border-radius:4px;padding:0 5px;margin:0 1px;font-weight:700;background:#eef6f3}' +
      '.foot{margin-top:10px;font-size:.72rem;color:#444}' +
      '@media print{@page{margin:8mm}body{margin:0;padding:0;max-width:none}.elk-grid{grid-template-columns:1fr 1fr}.elk-card,.elk-box{border-color:#000}h1,.elk-key h2{color:#000}}' +
      '</style>\n</head>\n<body>\n' +
      '<header class="elk-head"><div><h1>' + escHtml(title) + '</h1><p class="sub">Say the word aloud &rarr; tap one dot per sound &rarr; write ONE sound spelling per box &rarr; blend and check.</p></div><div class="who">Name / Code: _______________</div></header>\n' +
      '<main class="elk-grid">' + cards + '</main>\n' +
      '<section class="elk-key" aria-label="Teacher Dictation Key"><h2>Teacher Only — Dictation &amp; Sound-Box Key (Page 2)</h2><ul>' + keyList + '</ul></section>\n' +
      '<footer class="foot">AlloFlow Packets · Printable Elkonin Sound-Box Cards · Zero scripts · Zero accounts · Runs without AI.</footer>\n' +
      '</body>\n</html>\n';

    var slug = cleanStr(title, 40).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'elkonin-sound-boxes';
    return {
      html: html,
      fileName: slug + '-elkonin-boxes.html',
      wordCount: words.length
    };
  }

  var DI_CORRECTION_ROUTINES = [
    { domain: '1. Sound / Decoding Miss', cue: 'My turn: "[sound/word]." Say it with me: "[word]." Your turn! Back up 2 words and reread cleanly.' },
    { domain: '2. Heart Word Miss', cue: 'Tap the sounds that play fair first. Point to the tricky heart part (♥) and say what it spells. Spell aloud, then reread.' },
    { domain: '3. Multisyllabic Word Miss', cue: 'Peel prefix & suffix -> spot vowel pattern -> scoop syllables left to right -> blend & ask: "Does that make sense here?"' },
    { domain: '4. Choppy / Robotic Fluency', cue: 'Model 1 phrase smoothly to the "/" scoop. Echo together chorally. Student rereads the full sentence with natural expression.' },
    { domain: '5. Vocabulary / Cognate Miss', cue: 'Give 1 plain meaning + cognate bridge if helpful -> share 1 real example & 1 non-example -> ask student for their own sentence.' },
    { domain: '6. Comprehension / Writing', cue: 'Say: "Look Back to paragraph [#]. Point to the sentence that proves it [EV]." Then frame aloud with RACE / OREO / CER before writing.' }
  ];

  function buildDiErrorCorrectionCardHtml(opts) {
    var o = opts || {};
    var title = cleanStr(o.title || 'Small-Group Literacy Error-Correction Table Card', 95);
    var copies = o.singleCopy ? 1 : 2;
    var rowsHtml = DI_CORRECTION_ROUTINES.map(function (r) {
      return '<div class="box"><h2>' + escHtml(r.domain) + '</h2><p style="margin:0;font-size:.77rem">' + escHtml(r.cue) + '</p></div>';
    }).join('');

    function cardMarkup(idx) {
      return '<article class="desk-card" data-card-kind="di-error-correction" data-copy="' + idx + '">' +
        '<header class="card-head"><div><h1>' + escHtml(title) + '</h1>' +
        '<p class="sub">Quick 10-second Direct Instruction scripts for teachers, tutors &amp; paraeducators (I Do &rarr; We Do &rarr; You Do).</p></div>' +
        '<div class="who">Reading Table Reference</div></header>' +
        '<div class="grid-2">' + rowsHtml + '</div>' +
        '<footer class="card-foot">AlloFlow Packets · Printable Teacher/Para Pocket Card · Zero scripts · Zero accounts · Runs without AI.</footer>' +
      '</article>';
    }

    var chunks = [];
    for (var i = 1; i <= copies; i++) {
      if (i > 1) chunks.push('<hr class="cut"><p class="cut-lbl">&#9986; Cut along dashed line (2 table cards per page)</p>');
      chunks.push(cardMarkup(i));
    }
    return {
      html: wrapDeskDocument(title, o.font, chunks.join('\n')),
      fileName: 'literacy-di-error-correction-table-card.html',
      copies: copies,
      routineCount: DI_CORRECTION_ROUTINES.length
    };
  }

  var FAMILY_GUIDE_ROUTINES = [
    { key: 'heart_words', title: '1. Heart Words (Tricky High-Frequency Words)', en: 'Point to a Heart Word. Ask your child to tap the regular sounds first, then point to the tricky heart part (♥) we learn by heart.' },
    { key: 'sound_box_dictation', title: '2. Sound-Box Spelling (Elkonin Boxes)', en: 'Say a word slowly. Have your child tap one finger for each sound heard before writing one sound spelling per box.' },
    { key: 'word_chain', title: '3. 1-Sound-Swap Word Chains', en: 'Read two neighboring words aloud together (e.g., ship -> chip) and ask: "Which ONE sound changed — beginning, middle, or end?"' },
    { key: 'phrase_fluency', title: '4. Phrase-Cued Echo Reading (Fluency)', en: 'Read one sentence smoothly like talking, pausing lightly at "/" marks. Then let your child echo the exact same sentence with expression.' },
    { key: 'deep_vocab', title: '5. Deep Vocabulary (Examples & Non-Examples)', en: 'Pick one unit word and ask for one real-life example AND one non-example ("When would this word NOT fit?").' },
    { key: 'cognate_bridge', title: '6. Home-Language Cognate Bridges', en: 'Compare an English academic word with your home language (e.g., energy / energía). Spot shared letters and talk about the shared meaning.' },
    { key: 'comprehension_talk', title: '7. Reading Comprehension & Evidence Talk', en: 'Ask your child to retell the main idea in 1–2 sentences and point to one detail from the reading that proves it.' }
  ];

  function buildFamilyLiteracyHandbookHtml(opts) {
    var o = opts || {};
    var lang = cleanStr(o.homeLang || 'en', 16).toLowerCase().split(/[-_]/)[0] || 'en';
    var fnApi = o.familyNote || (root && root.AlloPacketFamilyNote) || (typeof require === 'function' ? (function () { try { return require('./packets_family_note.js'); } catch (_) { return null; } })() : null);
    var title = cleanStr(o.title || 'Family 2-Minute Literacy Quick-Guide (K–12)', 95);
    var langNames = {
      en: 'English',
      es: 'Español',
      fr: 'Français',
      pt: 'Português',
      ar: 'العربية',
      zh: '中文',
      vi: 'Tiếng Việt',
      so: 'Soomaali',
      ht: 'Kreyòl ayisyen',
      sw: 'Kiswahili',
      fa: 'فارسی',
      ln: 'Lingála',
      rw: 'Kinyarwanda',
      rn: 'Kirundi',
      ps: 'پښتو',
      uk: 'Українська',
      ru: 'Русский',
      hi: 'हिन्दी',
      bn: 'বাংলা',
      ur: 'اردو',
      ne: 'नेपाली',
      ko: '한국어',
      tl: 'Tagalog'
    };
    var isRtl = /^(?:ar|fa|ps|ur)$/.test(lang);
    var showBilingual = lang !== 'en' && fnApi && typeof fnApi.getLiteracyHomeTip === 'function';

    var cardsHtml = FAMILY_GUIDE_ROUTINES.map(function (r) {
      var localTip = showBilingual ? fnApi.getLiteracyHomeTip(r.key, lang) : '';
      var enTip = (fnApi && typeof fnApi.getLiteracyHomeTip === 'function' ? fnApi.getLiteracyHomeTip(r.key, 'en') : '') || r.en;
      return '<section class="fg-card" data-routine="' + escHtml(r.key) + '">' +
        '<h2>' + escHtml(r.title) + '</h2>' +
        (localTip && localTip !== enTip
          ? ('<p class="fg-local" lang="' + escHtml(lang) + '"' + (isRtl ? ' dir="rtl"' : '') + '>' + escHtml(localTip) + '</p>')
          : '') +
        '<p class="fg-en">' + escHtml(enTip) + '</p>' +
      '</section>';
    }).join('\n');

    var fontCss = FONT_STACKS[String(o.font || 'arial').toLowerCase()] || FONT_STACKS.arial;
    var html = '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(title) + '</title>\n' +
      '<style>' +
      '*,*::before,*::after{box-sizing:border-box}' +
      'body{margin:12px auto;max-width:840px;padding:0 12px;font-family:' + fontCss + ';color:#111;background:#fff;line-height:1.4}' +
      '.fg-head{border-bottom:2px solid #124e45;padding-bottom:8px;margin-bottom:12px}' +
      'h1{margin:0;font-size:1.2rem;color:#124e45}.fg-sub{margin:4px 0 0;font-size:.86rem;color:#333}' +
      '.fg-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:10px}' +
      '.fg-card{border:1.5px solid #99b8b0;border-left:5px solid #124e45;border-radius:10px;padding:10px 12px;background:#fafcfb;break-inside:avoid;page-break-inside:avoid}' +
      '.fg-card h2{margin:0 0 5px;font-size:.9rem;color:#124e45}' +
      '.fg-local{margin:0 0 5px;font-size:.88rem;font-weight:700;color:#111}' +
      '.fg-en{margin:0;font-size:.84rem;color:#222}' +
      '.fg-foot{margin-top:12px;font-size:.76rem;color:#444;border-top:1px solid #cbd5e1;padding-top:6px}' +
      '@media print{@page{margin:10mm}body{margin:0;padding:0;max-width:none}.fg-card{border-color:#000}h1,.fg-card h2{color:#000}}' +
      '</style>\n</head>\n<body>\n' +
      '<header class="fg-head"><h1>' + escHtml(title) + '</h1>' +
      '<p class="fg-sub">Seven easy 2-minute reading routines you can try at home with any book or offline AlloFlow Packet' +
      (showBilingual && langNames[lang] ? (' (' + escHtml(langNames[lang]) + ' + English)') : '') + '.</p></header>\n' +
      '<main class="fg-grid">' + cardsHtml + '</main>\n' +
      '<footer class="fg-foot">AlloFlow Packets · Printable Family Literacy Quick-Guide · Zero scripts · Zero accounts · Runs without AI.</footer>\n' +
      '</body>\n</html>\n';

    return {
      html: html,
      fileName: 'family-literacy-quick-guide-' + lang + '.html',
      lang: lang,
      routineCount: FAMILY_GUIDE_ROUTINES.length
    };
  }

  var DEFAULT_HEART_FLASHCARDS = [
    { word: 'said', graphemes: ['s', 'ai', 'd'], heartIndices: [1], heartRule: 'ai spells /e/ like bed.', sentence: 'She said hello to the class.' },
    { word: 'was', graphemes: ['w', 'a', 's'], heartIndices: [1, 2], heartRule: 'a spells /u/ and s spells /z/.', sentence: 'The dog was happy to run.' },
    { word: 'the', graphemes: ['th', 'e'], heartIndices: [1], heartRule: 'e spells the quick schwa /u/ sound.', sentence: 'Read the map with your partner.' },
    { word: 'from', graphemes: ['f', 'r', 'o', 'm'], heartIndices: [2], heartRule: 'o spells /u/ like up.', sentence: 'We walked home from school.' },
    { word: 'have', graphemes: ['h', 'a', 've'], heartIndices: [2], heartRule: 've spells /v/ while a stays short.', sentence: 'I have two sharp pencils.' },
    { word: 'they', graphemes: ['th', 'ey'], heartIndices: [1], heartRule: 'ey spells long /a/.', sentence: 'They built a tall tower together.' },
    { word: 'what', graphemes: ['wh', 'a', 't'], heartIndices: [1], heartRule: 'a spells /u/ after wh.', sentence: 'What pattern do you notice?' },
    { word: 'could', graphemes: ['c', 'oul', 'd'], heartIndices: [1], heartRule: 'oul spells /oo/ with a silent l.', sentence: 'We could check the map again.' },
    { word: 'friend', graphemes: ['f', 'r', 'ie', 'n', 'd'], heartIndices: [2], heartRule: 'ie spells short /e/.', sentence: 'My friend shared a good book.' },
    { word: 'people', graphemes: ['p', 'eo', 'p', 'le'], heartIndices: [1], heartRule: 'eo spells long /e/.', sentence: 'Many people visited the park.' },
    { word: 'because', graphemes: ['b', 'e', 'c', 'au', 'se'], heartIndices: [3, 4], heartRule: 'au spells short /u/ and se spells /z/.', sentence: 'We stayed inside because it rained.' },
    { word: 'through', graphemes: ['th', 'r', 'ough'], heartIndices: [2], heartRule: 'ough spells /oo/ like moon.', sentence: 'The train went through the tunnel.' }
  ];

  function buildHeartWordFlashcardsHtml(opts) {
    var o = opts || {};
    var g = root || (typeof globalThis !== 'undefined' ? globalThis : {});
    var hwApi = o.heartWords || g.AlloPacketHeartWords || null;
    var tier = cleanStr(o.tier || 'k', 8).toLowerCase();
    var count = Math.max(6, Math.min(36, Math.floor(Number(o.count) || 18)));
    var list = [];
    if (hwApi && Array.isArray(hwApi.HEART_WORDS) && hwApi.HEART_WORDS.length) {
      var byTier = hwApi.HEART_WORDS.filter(function (w) { return String(w.tier || 'k').toLowerCase() === tier; });
      list = (byTier.length ? byTier : hwApi.HEART_WORDS).slice(0, count);
    } else {
      list = DEFAULT_HEART_FLASHCARDS.slice(0, count);
    }
    var title = cleanStr(o.title || ('Heart-Word Orthographic Flashcards (Set ' + tier.toUpperCase() + ')'), 95);
    var cardsHtml = list.map(function (hw, idx) {
      var gs = Array.isArray(hw.graphemes) && hw.graphemes.length ? hw.graphemes : [hw.word];
      var hSet = Object.create(null);
      (Array.isArray(hw.heartIndices) ? hw.heartIndices : []).forEach(function (i) { hSet[i] = true; });
      var boxesHtml = gs.map(function (gr, gi) {
        var isH = !!hSet[gi];
        return '<div class="hwf-box' + (isH ? ' is-heart' : '') + '">' +
          '<span class="hwf-tag">' + (isH ? '&#9829; HEART' : 'Regular') + '</span>' +
          '<span class="hwf-g">' + escHtml(gr) + '</span>' +
        '</div>';
      }).join('');
      return '<article class="hwf-card" data-card-kind="heart-word-flashcard" data-word="' + escHtml(hw.word) + '" data-index="' + idx + '">' +
        '<div class="hwf-top"><span class="hwf-word">' + escHtml(hw.word) + '</span><span class="hwf-num">#' + (idx + 1) + ' &middot; ' + gs.length + ' sounds</span></div>' +
        '<div class="hwf-boxes">' + boxesHtml + '</div>' +
        (hw.heartRule ? ('<p class="hwf-rule"><strong>&#9829; Tricky part:</strong> ' + escHtml(hw.heartRule) + '</p>') : '') +
        (hw.sentence ? ('<p class="hwf-sent">' + escHtml(hw.sentence) + '</p>') : '') +
      '</article>';
    }).join('\n');

    var fontCss = FONT_STACKS[String(o.font || 'arial').toLowerCase()] || FONT_STACKS.arial;
    var html = '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(title) + '</title>\n' +
      '<style>' +
      '*,*::before,*::after{box-sizing:border-box}' +
      'body{margin:12px auto;max-width:880px;padding:0 10px;font-family:' + fontCss + ';color:#111;background:#fff;line-height:1.35}' +
      '.hwf-head{display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:8px;border-bottom:2px solid #124e45;padding-bottom:6px;margin-bottom:10px}' +
      'h1{margin:0;font-size:1.05rem;color:#124e45}.sub{margin:2px 0 0;font-size:.78rem;color:#333}' +
      '.hwf-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(265px,1fr));gap:10px}' +
      '.hwf-card{border:2px dashed #124e45;border-radius:10px;padding:9px 10px;display:flex;flex-direction:column;gap:6px;break-inside:avoid;page-break-inside:avoid}' +
      '.hwf-top{display:flex;justify-content:space-between;align-items:baseline;border-bottom:1px solid #cbd5e1;padding-bottom:3px}' +
      '.hwf-word{font-size:1.25rem;font-weight:800;color:#124e45}.hwf-num{font-size:.74rem;color:#444;font-weight:700}' +
      '.hwf-boxes{display:flex;flex-wrap:wrap;gap:4px}' +
      '.hwf-box{min-width:44px;padding:4px 6px;border:1.5px solid #94a3b8;border-radius:6px;text-align:center;background:#fafcfb}' +
      '.hwf-box.is-heart{border:2px solid #9f1239;background:#fff1f2}' +
      '.hwf-tag{display:block;font-size:.6rem;font-weight:800;color:#475569}.hwf-box.is-heart .hwf-tag{color:#9f1239}' +
      '.hwf-g{display:block;font-size:1.05rem;font-weight:800}.hwf-box.is-heart .hwf-g{text-decoration:underline;text-decoration-thickness:2px}' +
      '.hwf-rule{margin:0;font-size:.76rem;color:#111}.hwf-sent{margin:0;font-size:.75rem;color:#333;font-style:italic}' +
      '.hwf-foot{margin-top:10px;font-size:.72rem;color:#444}' +
      '@media print{@page{margin:8mm}body{margin:0;padding:0;max-width:none}.hwf-grid{grid-template-columns:1fr 1fr}.hwf-card,.hwf-box{border-color:#000}h1,.hwf-word{color:#000}}' +
      '</style>\n</head>\n<body>\n' +
      '<header class="hwf-head"><div><h1>' + escHtml(title) + '</h1><p class="sub">&#9986; Cut along dashed lines &amp; punch top-left corner for a student Heart-Word ring. Tap Regular boxes first, then point to &#9829; HEART parts.</p></div></header>\n' +
      '<main class="hwf-grid">' + cardsHtml + '</main>\n' +
      '<footer class="hwf-foot">AlloFlow Packets · Printable Heart-Word Orthographic Flashcards · Zero scripts · Zero accounts · Runs without AI.</footer>\n' +
      '</body>\n</html>\n';

    return {
      html: html,
      fileName: 'heart-words-flashcards-set-' + tier + '.html',
      cardCount: list.length
    };
  }

  var COGNATE_SUFFIX_PATTERNS = [
    { rule: '-tion  \u2194  -ci\u00f3n (ES) / -tion (FR) / -\u00e7\u00e3o (PT)', ex: 'information / informaci\u00f3n / informa\u00e7\u00e3o' },
    { rule: '-ty  \u2194  -dad (ES) / -t\u00e9 (FR) / -dade (PT)', ex: 'community / comunidad / communaut\u00e9' },
    { rule: '-ic  \u2194  -ico (ES) / -ique (FR) / -ico (PT)', ex: 'electric / el\u00e9ctrico / \u00e9lectrique' },
    { rule: '-ous  \u2194  -oso (ES) / -eux (FR) / -oso (PT)', ex: 'curious / curioso / curieux' },
    { rule: '-al  \u2194  -al (ES / FR / PT)', ex: 'animal, natural, central, global' }
  ];

  var DEFAULT_ANCHOR_COGNATES = [
    { en: 'analyze', es: 'analizar', fr: 'analyser', pt: 'analisar', domain: 'ELA' },
    { en: 'energy', es: 'energ\u00eda', fr: '\u00e9nergie', pt: 'energia', domain: 'Science' },
    { en: 'evidence', es: 'evidencia', fr: '\u00e9vidence', pt: 'evid\u00eancia', domain: 'ELA' },
    { en: 'observe', es: 'observar', fr: 'observer', pt: 'observar', domain: 'Science' },
    { en: 'ecosystem', es: 'ecosistema', fr: '\u00e9cosyst\u00e8me', pt: 'ecossistema', domain: 'Science' },
    { en: 'democracy', es: 'democracia', fr: 'd\u00e9mocratie', pt: 'democracia', domain: 'Social Studies' },
    { en: 'fraction', es: 'fracci\u00f3n', fr: 'fraction', pt: 'fra\u00e7\u00e3o', domain: 'Math' },
    { en: 'compare', es: 'comparar', fr: 'comparer', pt: 'comparar', domain: 'ELA' },
    { en: 'conclusion', es: 'conclusi\u00f3n', fr: 'conclusion', pt: 'conclus\u00e3o', domain: 'ELA' },
    { en: 'experiment', es: 'experimento', fr: 'exp\u00e9rience', pt: 'experimento', domain: 'Science' },
    { en: 'economy', es: 'econom\u00eda', fr: '\u00e9conomie', pt: 'economia', domain: 'Social Studies' },
    { en: 'equation', es: 'ecuaci\u00f3n', fr: '\u00e9quation', pt: 'equa\u00e7\u00e3o', domain: 'Math' }
  ];

  var DEFAULT_ANCHOR_FALSE_FRIENDS = [
    { en: 'actual', es: 'actual', tip: 'EN actual = real/true (ES actual = current)' },
    { en: 'library', es: 'librer\u00eda', tip: 'EN library = biblioteca (ES librer\u00eda = bookstore)' },
    { en: 'assist', es: 'asistir', tip: 'EN assist = help (ES asistir = attend)' },
    { en: 'exit', es: '\u00e9xito', tip: 'EN exit = way out (ES \u00e9xito = success)' },
    { en: 'fabric', es: 'f\u00e1brica', tip: 'EN fabric = cloth (ES f\u00e1brica = factory)' },
    { en: 'record', es: 'recordar', tip: 'EN record = write/capture (ES recordar = remember)' },
    { en: 'sensible', es: 'sensible', tip: 'EN sensible = practical (ES sensible = sensitive)' },
    { en: 'embarrassed', es: 'embarazada', tip: 'EN embarrassed = shy/ashamed (ES embarazada = pregnant)' }
  ];

  function buildCognateAnchorPosterHtml(opts) {
    var o = opts || {};
    var g = root || (typeof globalThis !== 'undefined' ? globalThis : {});
    var cb = o.cognateBridge || g.AlloPacketCognateBridge || null;
    var title = cleanStr(o.title || 'Bilingual Academic Cognates & False-Friend Anchor Chart', 95);
    var cogs = (cb && Array.isArray(cb.COGNATES) && cb.COGNATES.length) ? cb.COGNATES.slice(0, 24) : DEFAULT_ANCHOR_COGNATES;
    var ffLang = (o.lang === 'fr' || o.lang === 'pt') ? o.lang : 'es';
    var ffLangCode = ffLang.toUpperCase();
    var ffPool = (cb && cb.FALSE_FRIENDS_BY_LANG && Array.isArray(cb.FALSE_FRIENDS_BY_LANG[ffLang]) && cb.FALSE_FRIENDS_BY_LANG[ffLang].length)
      ? cb.FALSE_FRIENDS_BY_LANG[ffLang]
      : ((cb && Array.isArray(cb.FALSE_FRIENDS) && cb.FALSE_FRIENDS.length) ? cb.FALSE_FRIENDS : DEFAULT_ANCHOR_FALSE_FRIENDS);
    var ffs = ffPool.slice(0, 8);

    var patHtml = COGNATE_SUFFIX_PATTERNS.map(function (p) {
      return '<li><strong>' + escHtml(p.rule) + '</strong> &mdash; <em>' + escHtml(p.ex) + '</em></li>';
    }).join('');

    var cogRows = cogs.map(function (c) {
      return '<tr><td><strong>' + escHtml(c.en) + '</strong></td><td>' + escHtml(c.es || '') + '</td><td>' + escHtml(c.fr || '') + '</td><td>' + escHtml(c.pt || '') + '</td></tr>';
    }).join('');

    var ffHtml = ffs.map(function (f) {
      var look = f.lookalike || f.esLookalike || f.es || '';
      var homeM = f.homeMeaning || f.esMeaning || 'watch out';
      var tip = f.tip || f.note || ('EN "' + f.en + '" = ' + (f.enMeaning || 'different meaning') + ' (' + ffLangCode + ' "' + look + '" = ' + homeM + ')');
      return '<li data-ff="' + escHtml(f.en) + '"><span class="ff-tag">[WATCH OUT]</span> <strong>' + escHtml(f.en) + '</strong> &ne; <em>' + escHtml(look) + '</em>: ' + escHtml(tip) + '</li>';
    }).join('');

    var fontCss = FONT_STACKS[String(o.font || 'arial').toLowerCase()] || FONT_STACKS.arial;
    var html = '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(title) + '</title>\n' +
      '<style>' +
      '*,*::before,*::after{box-sizing:border-box}' +
      'body{margin:12px auto;max-width:880px;padding:0 12px;font-family:' + fontCss + ';color:#111;background:#fff;line-height:1.35}' +
      '.ca-head{border-bottom:2px solid #124e45;padding-bottom:6px;margin-bottom:10px}' +
      'h1{margin:0;font-size:1.15rem;color:#124e45}.ca-sub{margin:3px 0 0;font-size:.82rem;color:#333}' +
      '.ca-sec{border:1.5px solid #99b8b0;border-radius:10px;padding:9px 11px;margin-bottom:10px;background:#fafcfb;break-inside:avoid;page-break-inside:avoid}' +
      '.ca-sec h2{margin:0 0 6px;font-size:.86rem;text-transform:uppercase;letter-spacing:.03em;color:#124e45}' +
      '.ca-list{margin:0;padding-left:18px;font-size:.82rem}.ca-list li{margin-bottom:3px}' +
      '.ca-table-wrap{overflow-x:auto}table{width:100%;border-collapse:collapse;font-size:.8rem;background:#fff}' +
      'th,td{border:1px solid #cbd5e1;padding:4px 7px;text-align:left}th{background:#eef6f3;color:#124e45}' +
      '.ca-ff{border-color:#b45309;background:#fffbeb}.ca-ff h2{color:#78350f}' +
      '.ff-tag{display:inline-block;padding:0 4px;border:1px solid #78350f;border-radius:4px;font-size:.7rem;font-weight:800;color:#78350f;margin-right:3px}' +
      '.ca-foot{margin-top:8px;font-size:.74rem;color:#444}' +
      '@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important;scroll-behavior:auto!important}}' +
      '@media(forced-colors:active){body,.ca-sec,table,th,td{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}' +
      '@media print{@page{margin:8mm}body{margin:0;padding:0;max-width:none}.ca-sec{border-color:#000}h1,.ca-sec h2,th{color:#000}}' +
      '</style>\n</head>\n<body>\n<main>\n' +
      '<header class="ca-head"><h1>' + escHtml(title) + '</h1><p class="ca-sub">Use home-language strengths to unlock academic English words across Science, ELA, Social Studies &amp; Math.</p></header>\n' +
      '<section class="ca-sec" data-section="patterns"><h2>1. Five High-Utility Cognate Ending Shortcuts</h2><ul class="ca-list">' + patHtml + '</ul></section>\n' +
      '<section class="ca-sec" data-section="cognates"><h2>2. High-Frequency Academic Cognates (EN / ES / FR / PT)</h2><div class="ca-table-wrap"><table aria-label="High-frequency academic cognates across English, Spanish, French, and Portuguese"><thead><tr><th scope="col">English</th><th scope="col">Espa\u00f1ol</th><th scope="col">Fran\u00e7ais</th><th scope="col">Portugu\u00eas</th></tr></thead><tbody>' + cogRows + '</tbody></table></div></section>\n' +
      '<section class="ca-sec ca-ff" data-section="false-friends"><h2>3. Watch-Out False Friends (Look Similar, Different Meanings)</h2><ul class="ca-list">' + ffHtml + '</ul></section>\n' +
      '<footer class="ca-foot">AlloFlow Packets · Printable Bilingual Cognate Anchor Chart · Zero scripts · Zero accounts · Runs without AI.</footer>\n' +
      '</main>\n</body>\n</html>\n';

    return {
      html: html,
      fileName: 'bilingual-cognate-false-friend-anchor.html',
      cognateCount: cogs.length,
      falseFriendCount: ffs.length
    };
  }

  function buildReadingLogTrackerHtml(opts) {
    var o = opts || {};
    var title = cleanStr(o.title || '20-Day Independent & Family Reading Log', 95);
    var days = Math.max(10, Math.min(30, Math.floor(Number(o.days) || 20)));
    var rowsHtml = '';
    for (var i = 1; i <= days; i++) {
      rowsHtml += '<tr data-day="' + i + '">' +
        '<td class="rl-day">&#9744; Day ' + i + '</td>' +
        '<td></td>' +
        '<td class="rl-min"></td>' +
        '<td>&#9744; Smooth &nbsp; &#9744; Retold 1 detail</td>' +
      '</tr>';
    }
    var fontCss = FONT_STACKS[String(o.font || 'arial').toLowerCase()] || FONT_STACKS.arial;
    var html = '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(title) + '</title>\n' +
      '<style>' +
      '*,*::before,*::after{box-sizing:border-box}' +
      'body{margin:12px auto;max-width:860px;padding:0 12px;font-family:' + fontCss + ';color:#111;background:#fff;line-height:1.35}' +
      '.rl-head{display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:8px;border-bottom:2px solid #124e45;padding-bottom:6px;margin-bottom:10px}' +
      'h1{margin:0;font-size:1.15rem;color:#124e45}.rl-sub{margin:2px 0 0;font-size:.8rem;color:#333}.rl-who{font-size:.84rem;font-weight:700}' +
      '.rl-tips{border:1.5px solid #99b8b0;border-radius:8px;padding:7px 10px;background:#fafcfb;font-size:.8rem;margin-bottom:10px}' +
      '.rl-wrap{overflow-x:auto}table{width:100%;border-collapse:collapse;font-size:.82rem}' +
      'th,td{border:1px solid #94a3b8;padding:6px 8px;text-align:left}th{background:#eef6f3;color:#124e45}' +
      'td{height:28px}.rl-day{width:82px;font-weight:700}.rl-min{width:76px}' +
      '.rl-foot{margin-top:10px;font-size:.74rem;color:#444}' +
      '@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important;scroll-behavior:auto!important}}' +
      '@media(forced-colors:active){body,.rl-tips,table,th,td{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}' +
      '@media print{@page{margin:8mm}body{margin:0;padding:0;max-width:none}th{color:#000}td{height:24px}}' +
      '</style>\n</head>\n<body>\n<main>\n' +
      '<header class="rl-head"><div><h1>' + escHtml(title) + '</h1><p class="rl-sub">Read for 15&ndash;20 minutes a day (book, magazine, or offline AlloFlow Packet), then share 1 detail aloud with a partner or family member.</p></div><div class="rl-who">Reader Name / Code: ___________________</div></header>\n' +
      '<div class="rl-tips"><strong>4-Point Reading Reminder:</strong> Expression (match feeling) &middot; Phrasing (scoop words smoothly) &middot; Smoothness (fix tricky words) &middot; Pace (clear, steady speed).</div>\n' +
      '<div class="rl-wrap"><table aria-label="Independent and family reading log"><thead><tr><th scope="col">Session</th><th scope="col">Book / Passage Title &amp; One Favorite Word</th><th scope="col">Minutes</th><th scope="col">Quick Check-Off</th></tr></thead><tbody>' + rowsHtml + '</tbody></table></div>\n' +
      '<footer class="rl-foot">AlloFlow Packets · Printable K–12 Independent &amp; Family Reading Log · Zero scripts · Zero accounts · Runs without AI.</footer>\n' +
      '</main>\n</body>\n</html>\n';

    return {
      html: html,
      fileName: 'k12-20-day-reading-log.html',
      dayCount: days
    };
  }

  var api = {
    VERSION: VERSION,
    SYLLABLE_TYPES: SYLLABLE_TYPES,
    TOP_PREFIXES: TOP_PREFIXES,
    TOP_SUFFIXES: TOP_SUFFIXES,
    TOP_ROOTS: TOP_ROOTS,
    TRANSITION_GROUPS: TRANSITION_GROUPS,
    SENTENCE_PATTERNS: SENTENCE_PATTERNS,
    DEFAULT_FRAYER_WORDS: DEFAULT_FRAYER_WORDS,
    DI_CORRECTION_ROUTINES: DI_CORRECTION_ROUTINES,
    FAMILY_GUIDE_ROUTINES: FAMILY_GUIDE_ROUTINES,
    splitWordForBoxes: splitWordForBoxes,
    buildMorphologySyllableDeskCardHtml: buildMorphologySyllableDeskCardHtml,
    buildWritingGrammarDeskCardHtml: buildWritingGrammarDeskCardHtml,
    buildFluencyProsodyBookmarkHtml: buildFluencyProsodyBookmarkHtml,
    buildFrayerVocabCardsHtml: buildFrayerVocabCardsHtml,
    buildHeartWordFlashcardsHtml: buildHeartWordFlashcardsHtml,
    buildCognateAnchorPosterHtml: buildCognateAnchorPosterHtml,
    buildReadingLogTrackerHtml: buildReadingLogTrackerHtml,
    buildElkoninCardsHtml: buildElkoninCardsHtml,
    buildDiErrorCorrectionCardHtml: buildDiErrorCorrectionCardHtml,
    buildFamilyLiteracyHandbookHtml: buildFamilyLiteracyHandbookHtml,
    buildCompleteLiteracyDeskKitZip: buildCompleteLiteracyDeskKitZip
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root && (typeof root === 'object' || typeof root === 'function')) root.AlloPacketLiteracyDeskCards = api;
})((typeof window === 'object' && window !== null) ? window
  : ((typeof globalThis === 'object' && globalThis !== null) ? globalThis
    : ((typeof self === 'object' && self !== null) ? self : null)));
