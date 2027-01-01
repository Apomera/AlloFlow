// 1-Click Decodable Mini-Book Take-Home Packet Builder (Wave 10 + Wave 53).
// Turns any of the 16 curated phonics mini-books (packets_pathway_minibooks.js) into:
//   A) Complete 4-stage standalone offline student Decodable Reader Packet (.html):
//      1. Heart Words Pre-Reading Warm-Up (irregular words actually appearing in the story)
//      2. Phrase-Cued Decodable Read-Along (focus-word preview, Phrase scoops /, Echo Read, Cold/Warm & Prosody)
//      3. Connected Decodable Transfer Check (decodable_transfer)
//      4. Focus-Word Sound-Box Encoding (sound_box_dictation)
//   B) Printable Cut-and-Staple Paper Decodable Mini-Book (script-src 'none', cover + drawing pages + 3-read check-off).
// Zero AI, zero network, strict CSP, UMD (window.AlloPacketDecodableStudio / module.exports).
(function (root) {
  'use strict';

  var VERSION = 'alloflow-decodable-studio/1.0.0';

  var CHAIN_TO_STEP = {
    cvc_short_a: 3,
    cvc_mixed: 3,
    digraph_sh_ch: 4,
    digraphs: 4,
    final_digraph_ck_ng: 4,
    blend_st_tr: 5,
    vce_long_a: 6,
    silent_e: 6,
    vce_long_i_o: 6,
    vowel_team_ea_oa: 7,
    vowel_teams: 7,
    r_controlled_ar_or: 8,
    diphthong_oi_ou: 9,
  };

  function getBook(stepOrKey, minibooks) {
    var mb = minibooks || (root && root.AlloReadingPathwayMiniBooks) || null;
    if (!mb || !mb.MINI_BOOKS) return null;
    var step = typeof stepOrKey === 'number' ? stepOrKey : (CHAIN_TO_STEP[String(stepOrKey || '')] || Number(stepOrKey) || 3);
    return mb.MINI_BOOKS[step] || mb.MINI_BOOKS[3] || null;
  }

  function listBooks(minibooks) {
    var mb = minibooks || (root && root.AlloReadingPathwayMiniBooks) || null;
    if (!mb || !mb.MINI_BOOKS) return [];
    return Object.keys(mb.MINI_BOOKS).map(Number).sort(function (a, b) { return a - b; }).map(function (k) {
      var b = mb.MINI_BOOKS[k];
      return { step: b.step || k, title: b.title, patternFocus: b.patternFocus, pages: (b.pages || []).length };
    });
  }

  function extractStoryHeartWords(fullText, heartWordsApi, maxCount) {
    var cap = maxCount || 4;
    if (!heartWordsApi || !Array.isArray(heartWordsApi.HEART_WORDS)) return [];
    var tokens = String(fullText || '').toLowerCase().match(/[a-z]+/g) || [];
    var seen = Object.create(null);
    tokens.forEach(function (t) { seen[t] = true; });
    var out = [];
    for (var i = 0; i < heartWordsApi.HEART_WORDS.length && out.length < cap; i++) {
      var hw = heartWordsApi.HEART_WORDS[i];
      if (seen[hw.word]) out.push(hw);
    }
    return out;
  }

  function buildDecodableMiniBookPacket(opts) {
    var o = opts || {};
    var g = root || (typeof globalThis !== 'undefined' ? globalThis : {});
    var loader = o.loader || g.AlloWordSoundsTakeHome || null;
    var minibooks = o.minibooks || g.AlloReadingPathwayMiniBooks || null;
    var heartWords = o.heartWords || g.AlloPacketHeartWords || null;
    var readAlongBuilder = o.readAlongBuilder || g.AlloPacketReadAlong || null;

    if (!loader || typeof loader.buildHtml !== 'function' || !loader.CHECK_ADAPTERS) {
      throw new Error('buildDecodableMiniBookPacket needs loader (AlloWordSoundsTakeHome).');
    }
    var book = getBook(o.step || o.chainId || 3, minibooks);
    if (!book || !Array.isArray(book.pages) || !book.pages.length) {
      throw new Error('Could not find decodable mini-book for step ' + String(o.step || 3));
    }

    var fullText = book.pages.map(function (p) { return String(p.text || '').trim(); }).filter(Boolean).join('\n\n');
    var allFocus = [];
    var seenF = Object.create(null);
    book.pages.forEach(function (p) {
      (Array.isArray(p.focusWords) ? p.focusWords : []).forEach(function (w) {
        var clean = String(w || '').trim();
        var lk = clean.toLowerCase();
        if (clean && !seenF[lk] && allFocus.length < 8) {
          seenF[lk] = true;
          allFocus.push(clean);
        }
      });
    });

    var blocks = [];
    var activityTitles = {};
    var audio = {};
    var isAudioUri = function (v) { return typeof v === 'string' && /^data:audio\/[a-z0-9.+-]+(?:;[a-z0-9=.+-]+)*;base64,[A-Za-z0-9+/=]+$/i.test(v); };

    // 1. Pre-reading Heart Words warm-up (irregular words appearing in this mini-book)
    var storyHw = extractStoryHeartWords(fullText, heartWords, 4);
    var wordsWanted = storyHw.map(function (h) { return h.word; }).concat(allFocus.slice(0, 6));
    var wordClips = (heartWords && typeof heartWords.resolveBundledWordClips === 'function')
      ? heartWords.resolveBundledWordClips(wordsWanted, o.clips)
      : (o.clips && typeof o.clips === 'object' ? o.clips : {});
    var bookPagesAudio = (heartWords && typeof heartWords.resolveMiniBookPagesAudio === 'function')
      ? heartWords.resolveMiniBookPagesAudio(book.step || 3, o.bookAudio)
      : null;

    if (storyHw.length && loader.CHECK_ADAPTERS.heart_words) {
      var hwItems = storyHw.map(function (hw, idx) {
        var wk = String(hw.word || '').toLowerCase();
        var clipId = '';
        if (isAudioUri(wordClips[wk])) {
          clipId = 'hw_' + wk.replace(/[^a-z0-9]/g, '_');
          audio[clipId] = wordClips[wk];
        }
        var prep = loader.CHECK_ADAPTERS.heart_words.prepare({
          word: hw.word,
          graphemes: hw.graphemes,
          phonemes: hw.phonemes,
          heartIndices: hw.heartIndices,
          heartRule: hw.heartRule,
          sentence: hw.sentence,
          wordAudio: clipId,
          check: false,
        });
        return Object.assign({ id: 'hw-' + (idx + 1) }, prep.item, { target: prep.item.answer });
      });
      blocks.push({ activity: 'heart_words', items: hwItems });
      activityTitles.heart_words = 'Story Heart Words Warm-Up';
    }

    // 2. Phrase-cued Decodable Mini-Book pages (read_along)
    var raAdapter = loader.CHECK_ADAPTERS.read_along;
    var pageAudioIds = [];
    if (raAdapter) {
      var previewWords = allFocus.slice(0, 6).map(function (w) {
        return { w: w, d: 'Focus phonics word (' + String(book.patternFocus || 'decode sound by sound') + ')' };
      });
      var pageItems = book.pages.map(function (pg, idx) {
        var lineText = String(pg.text || '').trim();
        var cueFn = readAlongBuilder && typeof readAlongBuilder.phraseCueText === 'function' ? readAlongBuilder.phraseCueText : null;
        var pgRec = Array.isArray(bookPagesAudio) ? bookPagesAudio[idx] : null;
        var pgClipId = '';
        if (pgRec && isAudioUri(pgRec.src)) {
          pgClipId = 'mb_s' + String(book.step || 3) + '_p' + (idx + 1);
          audio[pgClipId] = pgRec.src;
          pageAudioIds.push(pgClipId);
        }
        var lineObj = { text: lineText, audio: pgClipId };
        if (cueFn) {
          var cues = cueFn(lineText);
          if (cues) lineObj.cues = cues;
        }
        var raw = {
          lines: [lineObj],
          heading: 'Page ' + (idx + 1) + ' — ' + book.title,
          page: idx + 1,
          pages: book.pages.length,
          lang: 'en',
          simpleBar: true,
          echoRead: true,
        };
        if (idx === 0 && previewWords.length) raw.previewWords = previewWords;
        if (idx === book.pages.length - 1) {
          raw.fluencyPath = true;
          raw.gistPrompt = 'Retell what happened in "' + book.title + '" in 1 or 2 sentences:';
        }
        var prep = raAdapter.prepare(raw);
        return Object.assign({ id: 'ra-' + (idx + 1) }, prep.item);
      });
      blocks.push({ activity: 'read_along', items: pageItems });
      activityTitles.read_along = 'Decodable Mini-Book: ' + book.title;
    }

    // 3. Connected Decodable Transfer Check
    if (heartWords && typeof heartWords.buildConnectedDecodableStage === 'function' && loader.CHECK_ADAPTERS.decodable_transfer) {
      var dec = heartWords.buildConnectedDecodableStage(book.step || 3, minibooks);
      if (dec) {
        if (pageAudioIds.length) dec.sentenceAudio = pageAudioIds.slice();
        var decPrep = loader.CHECK_ADAPTERS.decodable_transfer.prepare(dec);
        if (decPrep && decPrep.item) {
          blocks.push({ activity: 'decodable_transfer', items: [Object.assign({ id: 'dec-1' }, decPrep.item, { target: decPrep.item.answer })] });
          activityTitles.decodable_transfer = 'Connected Text Check';
        }
      }
    }

    // 4. Focus-Word Sound-Box Encoding (Wave 53: bridge reading into spelling of the exact focus words)
    var encodingCount = 0;
    if (o.includeEncoding !== false && allFocus.length && heartWords && typeof heartWords.splitSoundBoxes === 'function' && loader.CHECK_ADAPTERS.sound_box_dictation) {
      var sbdItems = [];
      for (var fi = 0; fi < allFocus.length && sbdItems.length < 5; fi++) {
        var fw = String(allFocus[fi] || '').toLowerCase().replace(/[^a-z]/g, '');
        if (!fw || fw.length < 2) continue;
        var boxes = heartWords.splitSoundBoxes(fw);
        if (!boxes || !boxes.length) continue;
        var matchSent = '';
        for (var pi = 0; pi < book.pages.length; pi++) {
          var pt = String(book.pages[pi].text || '');
          if (new RegExp('\\b' + fw + '\\b', 'i').test(pt)) { matchSent = pt; break; }
        }
        var fwClipId = '';
        if (isAudioUri(wordClips[fw])) {
          fwClipId = 'sbd_' + fw.replace(/[^a-z0-9]/g, '_');
          audio[fwClipId] = wordClips[fw];
        }
        var sbdPrep = loader.CHECK_ADAPTERS.sound_box_dictation.prepare({
          word: fw,
          boxes: boxes,
          sentence: matchSent,
          rule: 'Focus pattern: ' + String(book.patternFocus || 'Tap each sound box left to right.'),
          wordAudio: fwClipId,
          check: false,
        });
        if (sbdPrep && sbdPrep.item) {
          sbdItems.push(Object.assign({ id: 'sbd-' + (sbdItems.length + 1) }, sbdPrep.item));
        }
      }
      if (sbdItems.length) {
        blocks.push({ activity: 'sound_box_dictation', items: sbdItems });
        activityTitles.sound_box_dictation = 'Spell Focus Words (Sound Boxes)';
        encodingCount = sbdItems.length;
      }
    }

    var title = String(o.title || (book.title + ' — Decodable Mini-Book')).slice(0, 100);
    var lesson = {
      schema: 'alloflow-take-home-lesson/v2',
      player: 'alloflow-word-sounds-take-home/2',
      lessonId: 'decodable-book-step-' + String(book.step || 3),
      revision: 'r1',
      language: 'en',
      title: title,
      mode: 'practice',
      deviceVoice: true,
      activityTitles: activityTitles,
      blocks: blocks,
      audio: audio,
      images: {},
      submit: null,
    };

    var html = loader.buildHtml(lesson, {
      labels: book.step === 6 ? { sound_box_dictation_prompt: 'Type one sound per box. Put a silent e with the consonant before it.' } : {},
      learner: o.learner || '',
      readAloud: true,
      core: { soundAnswerMatches: function (gVal, aVal) { return String(gVal) === String(aVal); } },
    });

    var slug = String(book.title || 'decodable-book').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'decodable-book';
    return {
      html: html,
      fileName: slug + '__decodable-minibook.html',
      lesson: lesson,
      book: { step: book.step, title: book.title, patternFocus: book.patternFocus, pages: book.pages.length },
      heartWordCount: storyHw.length,
      encodingCount: encodingCount,
      focusWords: allFocus,
      audioClipCount: Object.keys(audio).length,
    };
  }

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function formatMarkedHeartWordHtml(hw) {
    var gs = Array.isArray(hw && hw.graphemes) ? hw.graphemes : [String((hw && hw.word) || '')];
    var hSet = Object.create(null);
    (Array.isArray(hw && hw.heartIndices) ? hw.heartIndices : []).forEach(function (i) { hSet[i] = true; });
    return gs.map(function (g, idx) {
      return hSet[idx] ? ('<span class="hw-part">' + escHtml(g) + '<sup aria-hidden="true">&#9829;</sup></span>') : escHtml(g);
    }).join('');
  }

  function highlightFocusWordsHtml(sentence, focusList) {
    var set = Object.create(null);
    (focusList || []).forEach(function (w) { var k = String(w || '').toLowerCase().trim(); if (k) set[k] = true; });
    return String(sentence || '').split(/([A-Za-z']+)/).map(function (tok) {
      if (/^[A-Za-z']+$/.test(tok) && set[tok.toLowerCase()]) {
        return '<u class="fw-hit">' + escHtml(tok) + '</u>';
      }
      return escHtml(tok);
    }).join('');
  }

  function buildPrintableMiniBookHtml(opts) {
    var o = opts || {};
    var g = root || (typeof globalThis !== 'undefined' ? globalThis : {});
    var minibooks = o.minibooks || g.AlloReadingPathwayMiniBooks || null;
    var heartWords = o.heartWords || g.AlloPacketHeartWords || null;
    var book = getBook(o.step || o.chainId || 3, minibooks);
    if (!book || !Array.isArray(book.pages) || !book.pages.length) {
      throw new Error('Could not find decodable mini-book for step ' + String(o.step || 3));
    }

    var fullText = book.pages.map(function (p) { return String(p.text || '').trim(); }).filter(Boolean).join(' ');
    var storyHw = extractStoryHeartWords(fullText, heartWords, 6);
    var allFocus = [];
    var seenF = Object.create(null);
    book.pages.forEach(function (p) {
      (Array.isArray(p.focusWords) ? p.focusWords : []).forEach(function (w) {
        var c = String(w || '').trim();
        var lk = c.toLowerCase();
        if (c && !seenF[lk] && allFocus.length < 10) { seenF[lk] = true; allFocus.push(c); }
      });
    });

    var coverHwHtml = storyHw.length
      ? storyHw.map(function (hw) { return '<span class="pill">' + formatMarkedHeartWordHtml(hw) + '</span>'; }).join(' ')
      : '<span class="muted">Read every word sound by sound!</span>';
    var focusStripHtml = allFocus.length
      ? allFocus.map(function (w) { return '<span class="pill fw-pill">' + escHtml(w) + '</span>'; }).join(' ')
      : '<span class="muted">Pattern words in story</span>';

    var panels = [];
    panels.push(
      '<article class="mb-panel mb-cover" data-panel="cover">' +
        '<div class="mb-kicker">Decodable Mini-Book &middot; Cut &amp; Staple</div>' +
        '<h1>' + escHtml(book.title) + '</h1>' +
        '<p class="mb-focus"><strong>Pattern Focus:</strong> ' + escHtml(book.patternFocus || 'Phonics decoding') + '</p>' +
        '<div class="mb-box"><h2>1. Warm Up Heart Words (&#9829; tricky part)</h2><div class="pill-row">' + coverHwHtml + '</div></div>' +
        '<div class="mb-box"><h2>2. Blend Focus Words</h2><div class="pill-row">' + focusStripHtml + '</div></div>' +
        '<p class="mb-name">Reader Name / Code: _______________________</p>' +
      '</article>'
    );

    book.pages.forEach(function (pg, idx) {
      panels.push(
        '<article class="mb-panel mb-page" data-panel="page-' + (idx + 1) + '">' +
          '<div class="mb-pg-head"><span>' + escHtml(book.title) + '</span><span>Page ' + (idx + 1) + '</span></div>' +
          '<div class="mb-draw" aria-label="Drawing box for page ' + (idx + 1) + '"><span>Sketch what happens on Page ' + (idx + 1) + '</span></div>' +
          '<p class="mb-text">' + highlightFocusWordsHtml(pg.text || '', pg.focusWords || allFocus) + '</p>' +
        '</article>'
      );
    });

    panels.push(
      '<article class="mb-panel mb-back" data-panel="back-cover">' +
        '<h2>3-Read Fluency Check-Off</h2>' +
        '<p class="mb-check">&#9744; <strong>Read 1:</strong> Tap &amp; blend tricky words.</p>' +
        '<p class="mb-check">&#9744; <strong>Read 2:</strong> Read smoothly with a partner or family member.</p>' +
        '<p class="mb-check">&#9744; <strong>Read 3:</strong> Read aloud with expression like talking!</p>' +
        '<div class="mb-box"><h2>Write 2 Focus Words From Memory</h2>' +
          '<div class="mb-line"></div><div class="mb-line"></div>' +
        '</div>' +
        '<p class="mb-foot">AlloFlow Packets &middot; Printable Paper Mini-Book &middot; Zero scripts &middot; Runs without AI.</p>' +
      '</article>'
    );

    var title = String(book.title || 'Decodable Mini-Book') + ' — Printable Paper Mini-Book';
    var html = '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(title) + '</title>\n' +
      '<style>' +
      '*,*::before,*::after{box-sizing:border-box}' +
      'body{margin:12px auto;max-width:860px;padding:0 10px;font-family:Arial,Helvetica,sans-serif;color:#111;background:#fff;line-height:1.38}' +
      '.mb-top{display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;border-bottom:2px solid #124e45;padding-bottom:6px;margin-bottom:10px;font-size:.82rem}' +
      '.mb-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:10px}' +
      '.mb-panel{border:2px dashed #124e45;border-radius:10px;padding:12px;display:flex;flex-direction:column;gap:8px;min-height:290px;break-inside:avoid;page-break-inside:avoid}' +
      '.mb-kicker{font-size:.74rem;font-weight:800;text-transform:uppercase;letter-spacing:.04em;color:#124e45}' +
      'h1{margin:0;font-size:1.25rem;color:#124e45}h2{margin:0 0 4px;font-size:.8rem;text-transform:uppercase;color:#124e45}' +
      '.mb-focus{margin:0;font-size:.86rem}.mb-name{margin:auto 0 0;font-size:.84rem;font-weight:700}' +
      '.mb-box{border:1px solid #b5cbc5;border-radius:8px;padding:7px 9px;background:#fafcfb}' +
      '.pill-row{display:flex;flex-wrap:wrap;gap:5px}.pill{display:inline-block;padding:2px 7px;border:1.5px solid #124e45;border-radius:6px;background:#fff;font-weight:700;font-size:.84rem}' +
      '.hw-part{text-decoration:underline;text-decoration-thickness:2px;color:#9f1239;font-weight:800}.fw-hit{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:3px;font-weight:700}' +
      '.mb-pg-head{display:flex;justify-content:space-between;font-size:.76rem;font-weight:700;color:#444;border-bottom:1px solid #cbd5e1;padding-bottom:4px}' +
      '.mb-draw{flex:1 1 130px;min-height:130px;border:1.5px solid #94a3b8;border-radius:8px;display:flex;align-items:flex-end;justify-content:center;padding:6px;font-size:.72rem;color:#64748b}' +
      '.mb-text{margin:4px 0 0;font-size:1.12rem;line-height:1.5}' +
      '.mb-check{margin:0;font-size:.86rem}.mb-line{height:24px;border-bottom:1.5px solid #64748b;margin-bottom:4px}' +
      '.mb-foot{margin:auto 0 0;font-size:.72rem;color:#444}.muted{color:#555;font-size:.8rem}' +
      '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}' +
      '@media (forced-colors:active){body,.mb-top,.mb-panel,.mb-box,.pill,.mb-draw{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}' +
      '@media print{@page{margin:8mm}body{margin:0;padding:0;max-width:none}.mb-top{display:none}.mb-grid{grid-template-columns:1fr 1fr}.mb-panel{border-color:#000}h1,h2,.mb-kicker{color:#000}}' +
      '</style>\n</head>\n<body>\n' +
      '<div class="mb-top"><strong>&#9986; Cut along dashed lines &amp; staple on the left to build a take-home paper mini-book.</strong><span>' + escHtml(book.title) + ' (' + book.pages.length + ' story pages)</span></div>\n' +
      '<main class="mb-grid">' + panels.join('\n') + '</main>\n' +
      '</body>\n</html>\n';

    var slug = String(book.title || 'decodable-book').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'decodable-book';
    return {
      html: html,
      fileName: slug + '-printable-minibook.html',
      book: { step: book.step, title: book.title, patternFocus: book.patternFocus, pages: book.pages.length },
      panelCount: panels.length,
    };
  }

  var api = {
    VERSION: VERSION,
    CHAIN_TO_STEP: CHAIN_TO_STEP,
    getBook: getBook,
    listBooks: listBooks,
    extractStoryHeartWords: extractStoryHeartWords,
    buildDecodableMiniBookPacket: buildDecodableMiniBookPacket,
    buildPrintableMiniBookHtml: buildPrintableMiniBookHtml,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root && (typeof root === 'object' || typeof root === 'function')) root.AlloPacketDecodableStudio = api;
})((typeof window === 'object' && window !== null) ? window
  : ((typeof globalThis === 'object' && globalThis !== null) ? globalThis
    : ((typeof self === 'object' && self !== null) ? self : null)));
