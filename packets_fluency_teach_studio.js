// AlloFlow Packets: On-Screen Fluency & Echo-Reading Direct Instruction Studio (2026-12-13).
// Zero AI, zero accounts, zero external hosts (connect-src 'none').
// Exports standard alloflow-packet-result/1 CSV (activity: read_along) readable by packets_results_reader.js.
(function (root) {
  'use strict';
  var CORE = (root && root.AlloPacketTeachCore) || (typeof require === 'function' ? require('./packets_teach_studio_core.js') : null);
  var STORE_KEY = 'alloflow-fluency-teach-firmup/1';
  var FIRMUP_KIND = 'alloflow-fluency-firmup/1';
  var DEFAULT_MOVE_ON_DAYS = 2;

  var fluencyFirmUp = CORE.createFirmUpQueueHelpers({
    storeKey: STORE_KEY,
    kind: FIRMUP_KIND,
    mode: 'items',
    defaultMoveOnDays: DEFAULT_MOVE_ON_DAYS,
    keyOf: function (entry) { return String(entry && entry.word || '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 48).toLowerCase(); },
    normalizeEntry: function (item, _k, normalizeDays) {
      var w = CORE.cleanStr(item.word || '', 48);
      if (!w) return null;
      return {
        key: w.toLowerCase(),
        record: {
          word: w,
          meaning: CORE.cleanStr(item.meaning || item.def || '', 160),
          firstTryDays: normalizeDays(item.firstTryDays),
          active: item.active !== false
        }
      };
    },
    formatQueued: function (entry) {
      return {
        word: CORE.cleanStr(entry.word || '', 48),
        meaning: CORE.cleanStr(entry.meaning || entry.def || '', 160),
        firstTryDays: [],
        active: true
      };
    },
    toActiveEntry: function (rec) {
      return { word: rec.word, meaning: rec.meaning || '' };
    }
  });
  var normalizeFirmUpStore = fluencyFirmUp.normalizeFirmUpStore;
  var applyOutcomesToFirmUp = fluencyFirmUp.applyOutcomesToFirmUp;
  var activeFirmUpEntries = fluencyFirmUp.activeFirmUpEntries;
  var loadFirmUpStore = fluencyFirmUp.loadFirmUpStore;
  var saveFirmUpStore = fluencyFirmUp.saveFirmUpStore;

  var PRESETS = [
    {
      id: 'early_pond',
      label: 'Grades 1–2 · Sam at the Pond (58 words)',
      title: 'Sam at the Pond',
      preview: 'marsh | soft wet land near water\nripple | a tiny wave on the water\nglide | to move smoothly without stopping',
      passage: 'Sam walked down the narrow path to the wide pond. Soft green grass grew along the muddy marsh. A bright green frog sat still on a flat stone near the shore. Sam stepped closer and heard a sudden splash. Small rings began to ripple across the clear water. Two white ducks watched the frog glide safely under a shady leaf.'
    },
    {
      id: 'mid_honeybees',
      label: 'Grades 3–4 · How Honeybees Share a Map (92 words)',
      title: 'How Honeybees Share a Map',
      preview: 'nectar | sweet liquid made inside flowers\nwaggle | a quick side-to-side shake\nhive | the home where honeybees live\npollen | yellow dust on flowers that helps plants grow',
      passage: 'When a scout honeybee discovers a patch of bright flowers, she drinks sweet nectar and collects yellow pollen on her legs. Then she flies straight back to the dark hive to tell her sisters where to go. Because bees cannot draw pictures or speak words, the scout performs a special pattern called a waggle dance. She walks forward while shaking her body, then loops around to repeat the line. The angle of her dance points toward the sun, and the length of her shake tells the other bees how far they must fly.'
    },
    {
      id: 'upper_glaciers',
      label: 'Grades 5–6 · Rivers of Slow-Moving Ice (114 words)',
      title: 'Rivers of Slow-Moving Ice',
      preview: 'glacier | a giant slow-moving river of packed snow and ice\ncarve | to cut or scrape a shape into rock\nvalley | low land lying between hills or mountains\nmeltwater | cold water formed when snow or ice melts',
      passage: 'High in cold mountain ranges, winter snow falls faster than summer sunlight can melt it away. Year after year, fresh layers press down on older snow until heavy ice crystals lock together into a glacier. Even though a glacier looks completely frozen, gravity pulls the massive sheet downhill like an extremely slow river. As the ice creeps forward, trapped boulders scrape against the ground underneath and carve deep, U-shaped valleys through solid rock. In warmer months, streams of bright blue meltwater rush from the edge of the ice. That steady flow feeds mountain rivers, fills drinking reservoirs, and supports wildlife many miles downstream.'
    }
  ];

  var MAX_WORDS = 400;
  var MAX_PREVIEW = 6;
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var OKABE_ITO = {
    blue: '#0072B2',
    orange: '#E69F00',
    vermillion: '#D55E00',
    green: '#009E73',
    sky: '#56B4E9',
    purple: '#CC79A7'
  };

  function isCvdActive(doc, opts) {
    if (opts && typeof opts.cvdPalette === 'boolean') return opts.cvdPalette;
    return !!(doc && doc.documentElement && doc.documentElement.getAttribute('data-cvd-palette') === 'okabe-ito');
  }

  function prefersReducedMotion(win) {
    try {
      return !!(win && typeof win.matchMedia === 'function' && win.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }

  function scrollIntoViewRespectingMotion(win, node, opts) {
    if (!node || typeof node.scrollIntoView !== 'function') return;
    var behavior = prefersReducedMotion(win) ? 'auto' : ((opts && opts.behavior) || 'smooth');
    var block = (opts && opts.block) || 'nearest';
    try {
      node.scrollIntoView({ behavior: behavior, block: block });
    } catch (_) {
      try { node.scrollIntoView(); } catch (__) {}
    }
  }

  function svgEl(doc, tag, attrs, text) {
    var el = doc.createElementNS(SVG_NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { el.setAttribute(k, String(attrs[k])); });
    if (text != null) el.textContent = String(text);
    return el;
  }

  function buildFluencyCvdLegendSvg(doc, stage) {
    var svg = svgEl(doc, 'svg', {
      viewBox: '0 0 480 34',
      width: '100%',
      height: '34',
      preserveAspectRatio: 'xMinYMid meet',
      role: 'img',
      'aria-label': 'Okabe-Ito colorblind-safe fluency cue key: phrase scoop blue arc, tricky word dashed orange, miscue double vermillion, stop marker solid green',
      'class': 'ft-cvd-svg',
      'data-cvd-palette': 'okabe-ito',
      'data-stage': String(stage || 'echo')
    });
    // Phrase scoop arc
    svg.appendChild(svgEl(doc, 'path', { d: 'M6 22 Q20 32 34 22', fill: 'none', stroke: OKABE_ITO.blue, 'stroke-width': 2.6 }));
    svg.appendChild(svgEl(doc, 'text', { x: 40, y: 20, 'font-size': 12, 'font-weight': 700, fill: '#111111' }, 'Phrase scoop'));
    var cues = [
      { x: 138, fill: '#FFF8E1', stroke: OKABE_ITO.orange, dash: '4 2', sym: '!', label: 'Tricky' },
      { x: 240, fill: '#FFF0E6', stroke: OKABE_ITO.vermillion, dash: '3 1.5', sym: '×', label: 'Miscue' },
      { x: 350, fill: '#E6F7F2', stroke: OKABE_ITO.green, dash: '', sym: '|', label: 'Stop mark' }
    ];
    cues.forEach(function (c) {
      var attrs = { x: c.x, y: 5, width: 22, height: 22, rx: 4, fill: c.fill, stroke: c.stroke, 'stroke-width': 2.2 };
      if (c.dash) attrs['stroke-dasharray'] = c.dash;
      svg.appendChild(svgEl(doc, 'rect', attrs));
      svg.appendChild(svgEl(doc, 'text', { x: c.x + 11, y: 20, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 800, fill: '#111111' }, c.sym));
      svg.appendChild(svgEl(doc, 'text', { x: c.x + 28, y: 20, 'font-size': 12, 'font-weight': 700, fill: '#111111' }, c.label));
    });
    return svg;
  }

  function cleanText(s, max) {
    return String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max || 200);
  }

  function escHtml(v) { return CORE.escHtml(v); }

  function todayIso(now) { return CORE.todayIso(now); }

  function localIso(now) { return CORE.localIso(now); }

  function parseLearnerCodes(raw) { return CORE.parseLearnerCodes(raw, { maxLen: 36, dedupeCI: true }); }

  function normalizeWordToken(raw) {
    return String(raw || '').replace(/^[^A-Za-z0-9']+|[^A-Za-z0-9']+$/g, '').toLowerCase();
  }

  function parsePreviewWords(raw) {
    var lines = String(raw || '').split(/\r?\n/);
    var out = [];
    var seen = Object.create(null);
    lines.forEach(function (ln) {
      if (out.length >= MAX_PREVIEW) return;
      var t = String(ln || '').trim();
      if (!t) return;
      var parts = t.split('|').map(function (p) { return cleanText(p, 160); });
      var word = cleanText(parts[0], 48);
      if (!word) return;
      var k = word.toLowerCase();
      if (seen[k]) return;
      seen[k] = true;
      out.push({ word: word, def: parts[1] || 'Say the word clearly and watch for it in the passage.' });
    });
    return out;
  }

  function splitPassage(rawText) {
    var text = String(rawText || '').replace(/\r\n?/g, '\n').replace(/\s+/g, ' ').trim();
    if (!text) return { sentences: [], tokens: [], wordCount: 0 };
    // Split cleanly into sentences while preserving punctuation.
    var rawSentences = text.match(/[^.!?]+(?:[.!?]+["')\]]*|$)/g) || [text];
    var sentences = [];
    var tokens = [];
    var globalIdx = 0;

    rawSentences.forEach(function (sRaw) {
      var sTrim = sRaw.trim();
      if (!sTrim) return;
      var rawWords = sTrim.split(/\s+/).filter(Boolean);
      var sTokens = [];
      rawWords.forEach(function (w) {
        if (tokens.length >= MAX_WORDS) return;
        var tok = {
          index: globalIdx,
          display: w,
          clean: normalizeWordToken(w),
          sentenceIndex: sentences.length
        };
        tokens.push(tok);
        sTokens.push(tok);
        globalIdx += 1;
      });
      if (sTokens.length) {
        sentences.push({
          index: sentences.length,
          text: sTokens.map(function (t) { return t.display; }).join(' '),
          tokens: sTokens,
          cumulativeWords: tokens.length
        });
      }
    });

    return { sentences: sentences, tokens: tokens, wordCount: tokens.length };
  }

  function computeFluencyMetrics(input) {
    var totalWords = Math.max(0, Number(input && input.totalWords) || 0);
    var lastIdx = input && typeof input.lastWordIndex === 'number' && input.lastWordIndex >= 0
      ? Math.min(totalWords - 1, Math.floor(input.lastWordIndex))
      : totalWords - 1;
    var wordsRead = totalWords > 0 ? Math.max(1, lastIdx + 1) : 0;
    var errorIndices = Array.isArray(input && input.errorIndices) ? input.errorIndices : [];
    var errorsInRange = 0;
    errorIndices.forEach(function (idx) {
      if (typeof idx === 'number' && idx >= 0 && idx < wordsRead) errorsInRange += 1;
    });
    var wordsCorrect = Math.max(0, wordsRead - errorsInRange);
    var elapsedSec = Math.max(0, Number(input && input.elapsedSec) || 0);
    // If the teacher ran the timer (> 0s), compute true WCPM; if untimed (0s), treat as 60s baseline for words correct.
    var wcpm = elapsedSec > 0
      ? Math.round((wordsCorrect / elapsedSec) * 60)
      : wordsCorrect;
    var accuracyPct = wordsRead > 0 ? Math.round((wordsCorrect / wordsRead) * 100) : 0;
    var prosody = input && input.prosody ? input.prosody : {};
    var prosodyScore = (prosody.phrasing ? 1 : 0) + (prosody.punctuation ? 1 : 0) + (prosody.expression ? 1 : 0);
    return {
      totalWords: totalWords,
      wordsRead: wordsRead,
      errors: errorsInRange,
      wordsCorrect: wordsCorrect,
      elapsedSec: elapsedSec,
      wcpm: wcpm,
      accuracyPct: accuracyPct,
      prosodyScore: prosodyScore
    };
  }

  function csvCell(v) { return CORE.csvCell(v); }

  function buildFluencyResultCsv(summary, opts) {
    var o = opts || {};
    var sum = summary || {};
    var learners = Array.isArray(sum.learners) && sum.learners.length ? sum.learners : parseLearnerCodes(o.learner);
    var title = cleanText(sum.title || o.title || 'Fluency & Echo Reading', 80);
    var metrics = sum.metrics || computeFluencyMetrics({});
    var gistByLearner = sum.gistByLearner || {};
    var flaggedWords = Array.isArray(sum.flaggedWords) ? sum.flaggedWords : [];
    var now = o.now instanceof Date ? o.now : new Date();
    var started = sum.startedAt || localIso(now);
    var finished = localIso(now);
    var durationS = Math.max(1, Number(metrics.elapsedSec) || 60);
    var baseSessId = 'fluency-teach-' + todayIso(now).replace(/-/g, '') + '-' + Math.floor(now.getTime() % 1000000);
    var packetId = 'fluency-teach-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

    var header = [
      'format', 'session_id', 'packet_id', 'packet_version', 'form', 'mode', 'learner',
      'started_local', 'finished_local', 'duration_s',
      'item_n', 'item_id', 'activity', 'activity_title', 'scored', 'word', 'target',
      'responses', 'correct', 'first_try', 'tries', 'time_ms', 'supports', 'flag'
    ];
    var lines = [header.join(',')];

    learners.forEach(function (learnerCode, li) {
      var sid = learners.length > 1 ? (baseSessId + '-s' + (li + 1)) : baseSessId;
      var gistOk = gistByLearner[learnerCode] !== false;
      var fluOk = metrics.accuracyPct >= 95;
      var itemN = 0;

      // Item 1: Timed/Choral Fluency Read summary item
      itemN += 1;
      lines.push([
        'alloflow-packet-result/1', sid, packetId, '1', 'fluency-teach', 'practice', learnerCode,
        started, finished, durationS,
        itemN, 'read_along-fluency-01', 'read_along', 'Fluency & Echo Reading', '1',
        title,
        'wcpm:' + metrics.wcpm + ';acc:' + metrics.accuracyPct + '%;prosody:' + metrics.prosodyScore + '/3',
        'words_read:' + metrics.wordsRead + ';miscues:' + metrics.errors,
        fluOk ? '1' : '0', fluOk ? '1' : '0', '1', durationS * 1000,
        'echo_read;wcpm_' + metrics.wcpm + ';prosody_' + metrics.prosodyScore + 'of3', ''
      ].map(csvCell).join(','));

      // Item 2: Gist & Look-Back Comprehension check
      itemN += 1;
      lines.push([
        'alloflow-packet-result/1', sid, packetId, '1', 'fluency-teach', 'practice', learnerCode,
        started, finished, durationS,
        itemN, 'read_along-gist-02', 'read_along', 'Fluency & Echo Reading', '1',
        'Gist & Look-Back', 'main_idea_with_evidence',
        gistOk ? 'got_it' : 'not_yet',
        gistOk ? '1' : '0', gistOk ? '1' : '0', '1', 0,
        'echo_read', ''
      ].map(csvCell).join(','));

      // Items 3+: Flagged tricky words (marked incorrect so Results surfaces exact follow-up words)
      flaggedWords.slice(0, 20).forEach(function (w, wi) {
        itemN += 1;
        lines.push([
          'alloflow-packet-result/1', sid, packetId, '1', 'fluency-teach', 'practice', learnerCode,
          started, finished, durationS,
          itemN, 'read_along-word-' + String(wi + 1).padStart(2, '0'), 'read_along', 'Fluency & Echo Reading', '1',
          w, w, 'flagged_tricky',
          '0', '0', '1', 0,
          'flagged_during_echo', ''
        ].map(csvCell).join(','));
      });
    });

    return '\uFEFF' + lines.join('\r\n') + '\r\n';
  }

  function buildFluencyDeskSheetHtml(parsed, previewWords, opts) {
    var o = opts || {};
    var title = cleanText(o.title || 'Fluency & Echo Reading — Desk Sheet', 120);
    var learners = parseLearnerCodes(o.learners).join(', ');
    var useCvd = !!o.cvdPalette;
    var p = parsed || { sentences: [], wordCount: 0 };
    var pre = Array.isArray(previewWords) ? previewWords : [];
    var previewHtml = pre.length
      ? '<section class="box"><h2>1. Preview tricky words (I do &rarr; We do)</h2><ul>' +
        pre.map(function (item) {
          return '<li><strong>' + escHtml(item.word) + '</strong> &mdash; ' + escHtml(item.def) + '</li>';
        }).join('') + '</ul></section>'
      : '';
    var rowsHtml = (p.sentences || []).map(function (s, idx) {
      return '<tr><td class="num">' + (idx + 1) + '</td><td class="scoop-cell">' + escHtml(s.text) + '</td><td class="cum">' + s.cumulativeWords + '</td></tr>';
    }).join('\n');
    var cvdCss = useCvd
      ? ':root[data-cvd-palette="okabe-ito"]{--cvd-blue:#0072B2;--cvd-orange:#E69F00;--cvd-vermillion:#D55E00;--cvd-green:#009E73;--cvd-sky:#56B4E9;--cvd-purple:#CC79A7}' +
        ':root[data-cvd-palette="okabe-ito"] :focus-visible{outline:3px solid #0072B2;outline-offset:2px}' +
        ':root[data-cvd-palette="okabe-ito"] th{background:#E6F4FA;border-color:#0072B2;color:#003B5C}' +
        ':root[data-cvd-palette="okabe-ito"] .box{border:2px solid #009E73;border-left:5px solid #0072B2;background:#F5FAFD}' +
        ':root[data-cvd-palette="okabe-ito"] .scoop-cell{border-bottom:2px dashed #0072B2}' +
        ':root[data-cvd-palette="okabe-ito"] .cum{color:#D55E00}'
      : '';

    return '<!doctype html>\n<html lang="en"' + (useCvd ? ' data-cvd-palette="okabe-ito"' : '') + '>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(title) + '</title>\n' +
      '<style>:root{color-scheme:light}body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;background:#fff;margin:20px auto;max-width:780px;line-height:1.5}' +
      'h1{font-size:1.35rem;margin:0 0 4px}h2{font-size:1.02rem;margin:0 0 6px}.meta{font-size:.9rem;color:#333;margin:0 0 12px}' +
      '.box{border:1px solid #333;border-radius:8px;padding:10px 12px;margin:0 0 14px;background:#f7faf9}' +
      'table{width:100%;border-collapse:collapse;font-size:.98rem;margin:0 0 14px}th,td{border:1px solid #444;padding:7px 9px;text-align:left;vertical-align:top}' +
      'th{background:#eef3f1}.num{width:2.5rem;text-align:center;font-weight:700}.cum{width:4.5rem;text-align:right;font-weight:700;font-variant-numeric:tabular-nums}' +
      '.rubric{display:grid;grid-template-columns:1fr 1fr;gap:10px}.foot{font-size:.82rem;color:#444;margin-top:12px}' +
      ':focus-visible{outline:3px solid #124e45;outline-offset:2px}' +
      cvdCss +
      '@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important;scroll-behavior:auto!important}}' +
      '@media (forced-colors: active){body,table,th,td,article,section,div{background:Canvas;color:CanvasText;border-color:CanvasText}}' +
      '@media (forced-colors:active){:focus-visible{outline:3px solid Highlight;outline-offset:2px}}' +
      '@media print{body{margin:10px;color:#000;background:#fff}.foot{color:#000}th,td,article,section,div,.box{border-color:#000;background:#fff;color:#000}}</style>\n' +
      '</head>\n<body>\n<main>\n' +
      '<h1>' + escHtml(title) + '</h1>\n' +
      '<p class="meta"><strong>Code name(s):</strong> ' + escHtml(learners) + ' &nbsp;|&nbsp; <strong>Total words:</strong> ' + p.wordCount + ' &nbsp;|&nbsp; <strong>Date:</strong> ' + escHtml(todayIso()) + '</p>\n' +
      previewHtml +
      '<h2>2. Teacher Copy — Echo Read &amp; 1-Minute Fluency Count</h2>\n' +
      '<table aria-label="Fluency and echo reading sentences"><thead><tr><th scope="col" class="num">#</th><th scope="col">Sentence (Model &rarr; Echo &rarr; Choral / Timed Read)</th><th scope="col" class="cum">Words</th></tr></thead><tbody>\n' +
      rowsHtml + '\n</tbody></table>\n' +
      '<div class="rubric">' +
      '<div class="box"><h2>3. 60-Second Fluency Score</h2><p>Words read: ______ &minus; Miscues: ______ = <strong>WCPM: ______</strong></p><p>Accuracy: ______ % (Target: 95%+ for independent practice)</p></div>' +
      '<div class="box"><h2>4. Prosody &amp; Gist Check</h2><p>&#9744; Smooth phrasing &nbsp; &#9744; Pauses at punctuation &nbsp; &#9744; Expression</p><p><strong>10-Word Gist + Look-Back:</strong> &#9744; Got it &nbsp; &#9744; Not yet</p></div>' +
      '</div>\n' +
      '<p class="foot">AlloFlow Packets &middot; Offline printable teacher desk sheet &middot; Zero scripts &middot; Code names only.</p>\n' +
      '</main>\n</body>\n</html>\n';
  }

  function parseHashLearners(hashStr) {
    var m = /(?:^|[#&])learners=([^&]+)/.exec(String(hashStr || ''));
    if (!m) return [];
    var decoded = '';
    try { decoded = decodeURIComponent(m[1]); } catch (_) { return []; }
    var raw = parseLearnerCodes(decoded);
    return (raw.length === 1 && raw[0] === 'SmallGroup' && !/smallgroup/i.test(decoded)) ? [] : raw;
  }

  function downloadBlob(doc, win, fileName, text, mime) { return CORE.downloadBlob(doc, win, fileName, text, mime); }

  function copyTextOffline(doc, win, text, onOk, onFail) { return CORE.copyTextOffline(doc, win, text, onOk, onFail); }

  function mergeFirmUpStores(cur, inc) {
    var base = normalizeFirmUpStore(cur);
    var other = normalizeFirmUpStore(inc);
    Object.keys(other.items).forEach(function (k) {
      if (!base.items[k]) base.items[k] = other.items[k];
      else {
        var days = Array.from(new Set((base.items[k].firstTryDays || []).concat(other.items[k].firstTryDays || []))).sort();
        base.items[k] = Object.assign({}, base.items[k], {
          firstTryDays: days,
          active: days.length >= base.moveOnDays ? false : (base.items[k].active || other.items[k].active)
        });
      }
    });
    return base;
  }

  function parseHashWords(hashStr) {
    var m = /(?:^|[#&])words=([^&]+)/.exec(String(hashStr || ''));
    if (!m) return [];
    var decoded = '';
    try { decoded = decodeURIComponent(m[1].replace(/\+/g, ' ')); } catch (_) { return []; }
    var out = [];
    var seen = Object.create(null);
    decoded.split(/[,;\r\n]+/).forEach(function (raw) {
      var w = cleanText(raw, 48).replace(/[^A-Za-z'-]/g, '');
      var k = w.toLowerCase();
      if (!k || seen[k] || out.length >= MAX_PREVIEW) return;
      seen[k] = true;
      out.push(w);
    });
    return out;
  }

  function parseHashFrom(hashStr) {
    var m = /(?:^|[#&])from=([^&]+)/i.exec(String(hashStr || ''));
    if (!m) return '';
    try { return cleanText(decodeURIComponent(m[1].replace(/\+/g, ' ')), 40).toLowerCase(); } catch (_) { return ''; }
  }

  function mount(doc, win) {
    if (!doc || !doc.getElementById('ft-setup')) return;
    var $ = function (id) { return doc.getElementById(id); };
    var presetSel = $('ft-preset');
    var langSel = $('ft-home-lang');
    var storage = null;
    try { storage = win && win.localStorage ? win.localStorage : null; } catch (_) { storage = null; }
    var firmUpStore = loadFirmUpStore(storage);
    var firmUpCtrl = null;
    var cvdPalette = isCvdActive(doc);

    function ensureSrStatus() {
      var node = $('ft-sr-status');
      if (!node && doc && doc.body) {
        node = doc.createElement('div');
        node.id = 'ft-sr-status';
        node.className = 'sr-only';
        node.setAttribute('role', 'status');
        node.setAttribute('aria-live', 'polite');
        node.setAttribute('aria-atomic', 'true');
        doc.body.appendChild(node);
      }
      return node;
    }

    function announce(msg) {
      var sr = ensureSrStatus();
      if (sr) sr.textContent = msg == null ? '' : String(msg);
    }

    function applyCvdPalette(on) {
      cvdPalette = !!on;
      if (doc && doc.documentElement) {
        if (cvdPalette) doc.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
        else doc.documentElement.removeAttribute('data-cvd-palette');
      }
      var btn = $('ft-cvd-toggle');
      if (btn) {
        btn.setAttribute('aria-pressed', cvdPalette ? 'true' : 'false');
        btn.textContent = cvdPalette ? 'Colorblind palette: On (C)' : 'Colorblind palette (C)';
      }
    }

    function mountCvdToggle() {
      if ($('ft-cvd-toggle')) return $('ft-cvd-toggle');
      var host = ($('ft-board-toggle') && $('ft-board-toggle').parentNode) || $('ft-setup');
      if (!host) return null;
      var btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'btn';
      btn.id = 'ft-cvd-toggle';
      btn.setAttribute('data-cvd-toggle', '1');
      btn.setAttribute('aria-pressed', cvdPalette ? 'true' : 'false');
      btn.textContent = cvdPalette ? 'Colorblind palette: On (C)' : 'Colorblind palette (C)';
      btn.addEventListener('click', function () {
        applyCvdPalette(!cvdPalette);
        if (state && !$('ft-live').hidden) renderLive();
        announce(cvdPalette ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
      });
      host.appendChild(btn);
      applyCvdPalette(cvdPalette);
      return btn;
    }

    ensureSrStatus();
    mountCvdToggle();

    function renderFirmUpBanner() {
      var banner = $('ft-firmup-banner');
      var txt = $('ft-firmup-text');
      if (!banner || !txt) return;
      var entries = activeFirmUpEntries(firmUpStore);
      if (!entries.length) { banner.hidden = true; return; }
      txt.textContent = entries.length + ' tricky fluency word' + (entries.length === 1 ? '' : 's') +
        ' waiting for a 1-minute firm-up: ' + entries.slice(0, 6).map(function (e) { return e.word; }).join(', ') + '.';
      banner.hidden = false;
    }

    // Populate presets
    PRESETS.forEach(function (p) {
      var opt = doc.createElement('option');
      opt.value = p.id;
      opt.textContent = p.label;
      presetSel.appendChild(opt);
    });
    var customOpt = doc.createElement('option');
    customOpt.value = '__custom__';
    customOpt.textContent = 'Custom passage (paste or type below)';
    presetSel.appendChild(customOpt);

    // Populate 22 static home languages
    var sb = win.AlloPacketStationBilingual || null;
    function getLangPack(code) {
      if (!code || !sb) return null;
      if (typeof sb.getLanguagePack === 'function') {
        var got = sb.getLanguagePack(code);
        if (got && got.strings) return got;
      }
      return (sb.LANGUAGES && sb.LANGUAGES[code]) || (sb.WORD_SOUND_TEXT_PACKS && sb.WORD_SOUND_TEXT_PACKS[code]) || null;
    }
    if (langSel && sb && Array.isArray(sb.ALL_LANGUAGES)) {
      sb.ALL_LANGUAGES.forEach(function (lc) {
        var pk = getLangPack(lc);
        if (!pk) return;
        var opt = doc.createElement('option');
        opt.value = pk.code || lc;
        opt.textContent = pk.name + (pk.nativeName && pk.nativeName !== pk.name ? ' (' + pk.nativeName + ')' : '');
        langSel.appendChild(opt);
      });
    }

    function updatePassageHint() {
      var parsed = splitPassage($('ft-passage').value);
      var hint = $('ft-passage-hint');
      if (!hint) return;
      if (!parsed.wordCount) {
        hint.textContent = 'Paste or type a passage to split it into sentences for Model & Echo reading.';
      } else {
        hint.textContent = parsed.wordCount + ' words across ' + parsed.sentences.length + (parsed.sentences.length === 1 ? ' sentence.' : ' sentences.');
      }
    }

    function applyPreset(id) {
      var found = PRESETS.find(function (p) { return p.id === id; });
      if (!found) return;
      $('ft-title').value = found.title;
      $('ft-passage').value = found.passage;
      $('ft-preview-words').value = found.preview;
      updatePassageHint();
    }

    presetSel.addEventListener('change', function () {
      if (presetSel.value !== '__custom__') {
        applyPreset(presetSel.value);
        announce('Loaded preset passage: ' + ($('ft-title') ? $('ft-title').value : presetSel.value) + '.');
      }
    });
    $('ft-passage').addEventListener('input', updatePassageHint);
    applyPreset(PRESETS[0].id);

    // Optional deterministic fluency passage builder (graceful no-op if AlloPacketDiBuilder absent)
    var diBuilder = (win && win.AlloPacketDiBuilder) || (root && root.AlloPacketDiBuilder) || null;
    if (diBuilder && typeof diBuilder.buildFluencyPassage === 'function' && $('ft-custom-builder') && $('ft-gen-build') && $('ft-gen-next')) {
      var ftGenSeed = 20261218;
      var runFluencyGen = function (nextVar) {
        if (nextVar) ftGenSeed += 1;
        var res = diBuilder.buildFluencyPassage({
          band: $('ft-gen-band') ? $('ft-gen-band').value : 'g34',
          focus: $('ft-gen-focus') ? $('ft-gen-focus').value : 'any',
          seed: ftGenSeed
        });
        if (!res || !res.passage) {
          if ($('ft-gen-status')) $('ft-gen-status').textContent = 'Could not build a fluency passage with those settings.';
          return;
        }
        presetSel.value = '__custom__';
        if ($('ft-title') && res.title) $('ft-title').value = res.title;
        $('ft-passage').value = res.passage;
        if ($('ft-preview-words')) $('ft-preview-words').value = res.previewLines || '';
        if (typeof win.Event === 'function') {
          $('ft-passage').dispatchEvent(new win.Event('input', { bubbles: true }));
          if ($('ft-preview-words')) $('ft-preview-words').dispatchEvent(new win.Event('input', { bubbles: true }));
        } else {
          updatePassageHint();
        }
        if ($('ft-gen-status')) $('ft-gen-status').textContent = 'Built: ' + (res.summary || ((res.title || 'Custom passage') + ' loaded.'));
        announce('Built custom fluency passage: ' + (res.title || 'Custom passage') + '.');
      };
      $('ft-gen-build').addEventListener('click', function () { ftGenSeed = 20261218; runFluencyGen(false); });
      $('ft-gen-next').addEventListener('click', function () { runFluencyGen(true); });
    }

    var rawHash = win.location && win.location.hash;
    var handedLearners = parseHashLearners(rawHash);
    var handedWords = parseHashWords(rawHash);
    var handedFrom = parseHashFrom(rawHash);
    if (handedLearners.length && $('ft-learner')) {
      $('ft-learner').value = handedLearners.join(', ');
    }
    if (handedWords.length && $('ft-preview-words')) {
      $('ft-preview-words').value = handedWords.map(function (w) {
        return w + ' | Preview sounds and meaning before reading.';
      }).join('\n');
      if ($('ft-setup-status')) {
        $('ft-setup-status').textContent = 'Loaded ' + handedWords.length + ' carried preview word(s) for pre-reading.';
      }
    }
    if (handedLearners.length || handedWords.length || handedFrom) {
      try { if (win.history && win.history.replaceState) win.history.replaceState(null, '', String(win.location.href || '').split('#')[0]); } catch (_) {}
    }
    if (handedFrom && CORE && typeof CORE.mountReturnContextBanner === 'function') {
      CORE.mountReturnContextBanner(doc, win, {
        from: handedFrom,
        learners: handedLearners,
        setupHost: $('ft-setup'),
        doneHost: $('ft-done')
      });
    }
    if (CORE && typeof CORE.wireFirmUpControls === 'function') {
      firmUpCtrl = CORE.wireFirmUpControls({
        doc: doc,
        win: win,
        storageKey: STORE_KEY,
        kind: FIRMUP_KIND,
        bucket: 'items',
        rememberCheckbox: $('ft-remember-firmup'),
        bannerEl: $('ft-firmup-banner'),
        clearBtn: $('ft-clear-firmup'),
        learnerInput: $('ft-learner'),
        statusEl: $('ft-setup-status'),
        normalizeStore: normalizeFirmUpStore,
        mergeStores: mergeFirmUpStores,
        activeEntries: activeFirmUpEntries,
        onStoreChange: function (st) { firmUpStore = st; renderFirmUpBanner(); }
      });
    } else if ($('ft-clear-firmup')) {
      $('ft-clear-firmup').addEventListener('click', function () {
        firmUpStore = fluencyFirmUp.emptyFirmUpStore();
        saveFirmUpStore(storage, firmUpStore);
        renderFirmUpBanner();
        if ($('ft-setup-status')) $('ft-setup-status').textContent = 'Cleared saved fluency firm-up list.';
      });
    }
    renderFirmUpBanner();

    // Live state
    var state = null;
    var timerHandle = null;
    var lastSummary = null;

    function stopTimer() {
      if (timerHandle) { win.clearInterval(timerHandle); timerHandle = null; }
      if (state) state.timerRunning = false;
    }
    if (win && typeof win.addEventListener === 'function') win.addEventListener('pagehide', stopTimer);

    function formatClock(remainingSec) {
      var r = Math.max(0, Math.round(remainingSec));
      var mm = Math.floor(r / 60);
      var ss = r % 60;
      return String(mm).padStart(2, '0') + ':' + String(ss).padStart(2, '0');
    }

    function renderBilingualBar(stage) {
      var bar = $('ft-bilingual-bar');
      if (!bar) return;
      var code = langSel ? String(langSel.value || '') : '';
      var pack = getLangPack(code);
      if (!pack || !pack.strings) { bar.hidden = true; bar.textContent = ''; return; }
      var s = pack.strings;
      bar.dir = pack.dir === 'rtl' ? 'rtl' : 'ltr';
      bar.lang = pack.code || code;
      var msg = stage === 'gist' ? (s.check_answer || s.intro || '') : (s.intro || s.directions_heading || '');
      bar.textContent = (pack.nativeName || pack.name) + ' — ' + msg;
      bar.hidden = !msg;
    }

    function collectFlaggedWords() {
      if (!state) return [];
      var seen = Object.create(null);
      var out = [];
      Object.keys(state.flagged).forEach(function (k) {
        if (!state.flagged[k]) return;
        var tok = state.parsed.tokens[Number(k)];
        var w = tok && tok.clean ? tok.clean : (tok ? tok.display : '');
        if (w && !seen[w]) { seen[w] = true; out.push(w); }
      });
      Object.keys(state.errors).forEach(function (k) {
        if (!state.errors[k]) return;
        var tok = state.parsed.tokens[Number(k)];
        var w = tok && tok.clean ? tok.clean : (tok ? tok.display : '');
        if (w && !seen[w]) { seen[w] = true; out.push(w); }
      });
      return out;
    }

    function renderMetricsBox(container, metrics) {
      if (!container) return;
      container.replaceChildren();
      var cards = [
        [String(metrics.wcpm), metrics.elapsedSec > 0 ? 'WCPM' : 'Words correct'],
        [metrics.accuracyPct + '%', 'Accuracy'],
        [metrics.wordsRead + ' / ' + metrics.totalWords, 'Words read'],
        [String(metrics.errors), 'Miscues'],
        [metrics.prosodyScore + ' / 3', 'Prosody']
      ];
      cards.forEach(function (pair) {
        var d = doc.createElement('div');
        d.className = 'ft-metric';
        var st = doc.createElement('strong'); st.textContent = pair[0];
        var sp = doc.createElement('span'); sp.textContent = pair[1];
        d.appendChild(st); d.appendChild(sp);
        container.appendChild(d);
      });
    }

    function currentMetrics() {
      if (!state) return computeFluencyMetrics({});
      var errList = Object.keys(state.errors).filter(function (k) { return !!state.errors[k]; }).map(Number);
      return computeFluencyMetrics({
        totalWords: state.parsed.wordCount,
        lastWordIndex: state.lastWordIndex,
        errorIndices: errList,
        elapsedSec: state.elapsedSec,
        prosody: {
          phrasing: !!($('ft-pro-phrasing') && $('ft-pro-phrasing').checked),
          punctuation: !!($('ft-pro-punct') && $('ft-pro-punct').checked),
          expression: !!($('ft-pro-expr') && $('ft-pro-expr').checked)
        }
      });
    }

    function syncUndoBtn() {
      if ($('ft-undo')) $('ft-undo').disabled = !(state && Array.isArray(state.undoStack) && state.undoStack.length);
    }

    function pushUndo() {
      if (!state) return;
      if (!Array.isArray(state.undoStack)) state.undoStack = [];
      state.undoStack.push({
        stage: state.stage,
        sentenceIdx: state.sentenceIdx,
        flagged: Object.assign(Object.create(null), state.flagged),
        errors: Object.assign(Object.create(null), state.errors),
        lastWordIndex: state.lastWordIndex
      });
      if (state.undoStack.length > 40) state.undoStack.shift();
      syncUndoBtn();
    }

    function performUndo() {
      if (!state || !Array.isArray(state.undoStack) || !state.undoStack.length) return false;
      var snap = state.undoStack.pop();
      if (snap.stage !== 'timed') stopTimer();
      state.stage = snap.stage;
      state.sentenceIdx = snap.sentenceIdx;
      state.flagged = snap.flagged;
      state.errors = snap.errors;
      state.lastWordIndex = snap.lastWordIndex;
      renderLive();
      return true;
    }

    function renderEchoStage() {
      var s = state.parsed.sentences[state.sentenceIdx];
      var box = $('ft-sentence-box');
      box.replaceChildren();
      if (cvdPalette) box.setAttribute('data-cvd-palette', 'okabe-ito');
      else box.removeAttribute('data-cvd-palette');
      s.tokens.forEach(function (tok) {
        var btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'ft-word-btn' + (state.flagged[tok.index] ? ' ft-word-flagged' : '');
        btn.setAttribute('aria-pressed', String(!!state.flagged[tok.index]));
        btn.setAttribute('data-token-idx', String(tok.index));
        btn.setAttribute('data-cvd-state', state.flagged[tok.index] ? 'flagged' : 'normal');
        if (state.flagged[tok.index]) btn.setAttribute('aria-label', tok.display + ' (flagged tricky)');
        btn.textContent = tok.display;
        btn.addEventListener('click', function () {
          pushUndo();
          state.flagged[tok.index] = !state.flagged[tok.index];
          renderEchoStage();
          announce((state.flagged[tok.index] ? 'Flagged tricky word: ' : 'Unflagged word: ') + tok.display + '.');
        });
        box.appendChild(btn);
      });

      var tray = $('ft-echo-flagged');
      var list = collectFlaggedWords();
      if (list.length) {
        tray.hidden = false;
        tray.textContent = 'Flagged tricky words (' + list.length + '): ' + list.join(', ');
      } else {
        tray.hidden = true;
        tray.textContent = '';
      }

      $('ft-echo-prev').disabled = state.sentenceIdx <= 0;
      $('ft-echo-next').textContent = state.sentenceIdx + 1 >= state.parsed.sentences.length
        ? 'Move to 60s fluency read (Space)'
        : 'Next sentence (Space)';
      syncUndoBtn();
    }

    function renderTimedStage() {
      $('ft-clock').textContent = formatClock(60 - state.elapsedSec);
      $('ft-elapsed-label').textContent = 'Elapsed: ' + state.elapsedSec + 's';
      $('ft-timer-toggle').textContent = state.timerRunning ? 'Pause timer (T)' : (state.elapsedSec > 0 && state.elapsedSec < 60 ? 'Resume timer (T)' : 'Start 60s timer (T)');
      $('ft-tap-error').setAttribute('aria-pressed', String(state.tapMode === 'error'));
      $('ft-tap-stop').setAttribute('aria-pressed', String(state.tapMode === 'stop'));

      var box = $('ft-passage-box');
      box.replaceChildren();
      if (cvdPalette) box.setAttribute('data-cvd-palette', 'okabe-ito');
      else box.removeAttribute('data-cvd-palette');
      state.parsed.tokens.forEach(function (tok) {
        var btn = doc.createElement('button');
        btn.type = 'button';
        var cls = 'ft-word-btn';
        var cvdState = 'normal';
        if (state.errors[tok.index]) { cls += ' ft-word-error'; cvdState = 'error'; }
        if (tok.index === state.lastWordIndex && state.lastWordIndex < state.parsed.wordCount - 1) { cls += ' ft-word-stop'; cvdState = 'stop'; }
        if (tok.index > state.lastWordIndex) { cls += ' ft-word-past-stop'; cvdState = 'past-stop'; }
        btn.className = cls;
        btn.setAttribute('aria-pressed', String(!!state.errors[tok.index]));
        btn.setAttribute('data-timed-idx', String(tok.index));
        btn.setAttribute('data-cvd-state', cvdState);
        if (cvdState !== 'normal') btn.setAttribute('aria-label', tok.display + ' (' + cvdState.replace('-', ' ') + ')');
        btn.textContent = tok.display;
        btn.addEventListener('click', function () {
          pushUndo();
          if (state.tapMode === 'stop') {
            state.lastWordIndex = tok.index;
            announce('Marked last word read: ' + tok.display + '.');
          } else {
            state.errors[tok.index] = !state.errors[tok.index];
            announce((state.errors[tok.index] ? 'Marked miscue: ' : 'Cleared miscue: ') + tok.display + '.');
          }
          renderTimedStage();
        });
        box.appendChild(btn);
      });

      renderMetricsBox($('ft-metrics'), currentMetrics());
      syncUndoBtn();
    }

    function renderGistStage() {
      var ref = $('ft-gist-ref');
      ref.replaceChildren();
      var p = doc.createElement('p');
      var st = doc.createElement('strong');
      st.textContent = 'Look-back passage reference (' + state.title + '):';
      p.appendChild(st);
      ref.appendChild(p);
      var ol = doc.createElement('ol');
      state.parsed.sentences.forEach(function (s) {
        var li = doc.createElement('li');
        li.textContent = s.text;
        ol.appendChild(li);
      });
      ref.appendChild(ol);

      var isMulti = state.learners.length > 1;
      var host = $('ft-group-marks');
      host.replaceChildren();
      host.hidden = !isMulti;
      if (isMulti) {
        state.learners.forEach(function (code) {
          var btn = doc.createElement('button');
          btn.type = 'button';
          btn.className = 'ft-student-chip';
          var ok = state.gistByLearner[code] !== false;
          btn.setAttribute('data-learner-chip', code);
          btn.setAttribute('aria-pressed', String(ok));
          btn.textContent = code + ': ' + (ok ? 'Got gist' : 'Not yet');
          btn.addEventListener('click', function () {
            state.gistByLearner[code] = !(state.gistByLearner[code] !== false);
            renderGistStage();
          });
          host.appendChild(btn);
        });
        $('ft-gist-got').hidden = true;
        $('ft-gist-not').hidden = true;
        $('ft-gist-save-group').hidden = false;
      } else {
        $('ft-gist-got').hidden = false;
        $('ft-gist-not').hidden = false;
        $('ft-gist-save-group').hidden = true;
      }
    }

    function renderLive() {
      if (!state) return;
      $('ft-stage-preview').hidden = state.stage !== 'preview';
      $('ft-stage-echo').hidden = state.stage !== 'echo';
      $('ft-stage-timed').hidden = state.stage !== 'timed';
      $('ft-stage-gist').hidden = state.stage !== 'gist';
      renderBilingualBar(state.stage);
      syncUndoBtn();

      var cvdCue = $('ft-cvd-cue');
      if (!cvdCue && $('ft-prompt') && $('ft-prompt').parentNode) {
        cvdCue = doc.createElement('div');
        cvdCue.id = 'ft-cvd-cue';
        cvdCue.className = 'ft-cvd-cue';
        $('ft-prompt').parentNode.insertBefore(cvdCue, $('ft-prompt').nextSibling);
      }
      if (cvdCue) {
        cvdCue.replaceChildren();
        cvdCue.hidden = !cvdPalette;
        if (cvdPalette) cvdCue.appendChild(buildFluencyCvdLegendSvg(doc, state.stage));
      }

      var sub = $('ft-sub-badge');
      if (state.stage === 'preview') {
        $('ft-stage-badge').textContent = 'Pre-teach · Tricky words';
        sub.textContent = state.previewWords.length + ' words';
        sub.hidden = false;
        $('ft-prompt').textContent = 'My turn, then together: pronounce each tricky word and give its quick meaning before reading.';
        var list = $('ft-preview-list');
        list.replaceChildren();
        state.previewWords.forEach(function (item) {
          var card = doc.createElement('div');
          card.className = 'ft-preview-card';
          var st = doc.createElement('strong'); st.textContent = item.word;
          var sp = doc.createElement('span'); sp.textContent = item.def;
          card.appendChild(st); card.appendChild(sp);
          list.appendChild(card);
        });
      } else if (state.stage === 'echo') {
        $('ft-stage-badge').textContent = 'Step 1 · Model & Echo Read (I do → We do)';
        sub.textContent = 'Sentence ' + (state.sentenceIdx + 1) + ' of ' + state.parsed.sentences.length;
        sub.hidden = false;
        $('ft-prompt').textContent = 'Read the sentence aloud with smooth phrasing while students track, then have the group echo it back together.';
        renderEchoStage();
      } else if (state.stage === 'timed') {
        $('ft-stage-badge').textContent = 'Step 2 · 60s Choral / Partner Fluency Read';
        sub.textContent = state.parsed.wordCount + ' words';
        sub.hidden = false;
        $('ft-prompt').textContent = 'Start the 60-second timer as students read. Tap any miscue word, or switch tap mode to mark the last word read.';
        renderTimedStage();
      } else if (state.stage === 'gist') {
        stopTimer();
        $('ft-stage-badge').textContent = 'Step 3 · Gist & Look-Back Check (You do)';
        sub.textContent = state.learners.length > 1 ? (state.learners.length + ' students') : state.learners[0];
        sub.hidden = false;
        $('ft-prompt').textContent = 'Ask students to state the main idea in about 10 words and point to the sentence number that proves it.';
        renderGistStage();
      }
    }

    function finishSession() {
      stopTimer();
      doc.body.classList.remove('ft-board-mode');
      if ($('ft-board-toggle')) $('ft-board-toggle').setAttribute('aria-pressed', 'false');
      var metrics = currentMetrics();
      var flagged = collectFlaggedWords();
      lastSummary = {
        title: state.title,
        learners: state.learners.slice(),
        startedAt: state.startedAt,
        metrics: metrics,
        gistByLearner: Object.assign({}, state.gistByLearner),
        flaggedWords: flagged,
        parsed: state.parsed,
        previewWords: state.previewWords.slice()
      };

      $('ft-live').hidden = true;
      $('ft-done').hidden = false;
      scrollIntoViewRespectingMotion(win, $('ft-done'), { block: 'start' });
      announce('Fluency lesson complete for ' + state.title + '. ' + metrics.accuracyPct + '% accuracy, ' + metrics.wcpm + ' WCPM.');
      if ($('ft-remember-firmup') && $('ft-remember-firmup').checked) {
        var flaggedSet = Object.create(null);
        var fOutcomes = [];
        flagged.forEach(function (w) {
          var lw = String(w || '').toLowerCase();
          if (!lw || flaggedSet[lw]) return;
          flaggedSet[lw] = true;
          fOutcomes.push({ entry: { word: w, meaning: '' }, firstTryGotIt: false });
        });
        (lastSummary.previewWords || []).forEach(function (pw) {
          var lw = String(pw && pw.word || '').toLowerCase();
          if (!lw || flaggedSet[lw]) return;
          fOutcomes.push({ entry: { word: pw.word, meaning: pw.meaning || pw.def || '' }, firstTryGotIt: true });
        });
        firmUpStore = applyOutcomesToFirmUp(firmUpStore, fOutcomes);
        if (firmUpCtrl) firmUpCtrl.setStore(firmUpStore, true);
        else saveFirmUpStore(storage, firmUpStore);
        renderFirmUpBanner();
      }
      var gistGot = state.learners.filter(function (c) { return state.gistByLearner[c] !== false; }).length;
      $('ft-done-lead').textContent = 'Finished "' + state.title + '" (' + metrics.wordsRead + ' words read, ' + metrics.accuracyPct + '% accuracy, ' + metrics.wcpm + ' WCPM, gist ' + gistGot + '/' + state.learners.length + ').';
      renderMetricsBox($('ft-done-stats'), metrics);

      if (flagged.length) {
        $('ft-done-flagged-box').hidden = false;
        $('ft-done-flagged-list').textContent = flagged.join(', ');
      } else {
        $('ft-done-flagged-box').hidden = true;
      }
      var handoffWords = flagged.length
        ? flagged
        : state.previewWords.map(function (pw) { return pw.word; }).filter(Boolean);
      var suffix = handoffWords.length ? ('#words=' + encodeURIComponent(handoffWords.join(','))) : '';
      if ($('ft-teach-vocab')) $('ft-teach-vocab').setAttribute('href', 'packets-vocab-teach.html' + suffix);
      if ($('ft-teach-spelling')) $('ft-teach-spelling').setAttribute('href', 'packets-spelling-teach.html' + suffix);
      if ($('ft-done-lesson-block')) {
        $('ft-done-lesson-block').setAttribute('href', buildLessonBlockHandoffHref(lastSummary && lastSummary.learners, lastSummary && lastSummary.flaggedWords));
      }
      if ($('ft-group-breakdown') && win.AlloPacketFamilyNote && typeof win.AlloPacketFamilyNote.renderSmallGroupBreakdownTable === 'function') {
        win.AlloPacketFamilyNote.renderSmallGroupBreakdownTable(doc, $('ft-group-breakdown'), lastSummary, {
          studioPage: 'packets-fluency-teach.html',
          offlineQuizHrefOf: function (_entries, code) {
            return buildOfflineQuizHandoffHref(code + ' — Fluency Exit Ticket', buildFluencyFormLines({
              title: lastSummary.title,
              previewWords: lastSummary.previewWords,
              flaggedWords: lastSummary.flaggedWords
            }));
          }
        });
      }
      $('ft-done-status').textContent = '';
    }

    function toggleTimer() {
      if (!state || state.stage !== 'timed') return;
      if (state.timerRunning) {
        stopTimer();
        renderTimedStage();
        return;
      }
      if (state.elapsedSec >= 60) state.elapsedSec = 0;
      state.timerRunning = true;
      timerHandle = win.setInterval(function () {
        if (!state || !state.timerRunning) { stopTimer(); return; }
        state.elapsedSec = Math.min(60, state.elapsedSec + 1);
        if (state.elapsedSec >= 60) stopTimer();
        renderTimedStage();
      }, 1000);
      renderTimedStage();
    }

    $('ft-start').addEventListener('click', function () {
      var parsed = splitPassage($('ft-passage').value);
      if (parsed.wordCount < 5) {
        $('ft-setup-status').textContent = 'Enter a passage with at least 5 words first.';
        return;
      }
      var preview = parsePreviewWords($('ft-preview-words').value);
      var learners = parseLearnerCodes($('ft-learner').value);
      var gistMap = {};
      learners.forEach(function (c) { gistMap[c] = true; });
      if ($('ft-pro-phrasing')) $('ft-pro-phrasing').checked = false;
      if ($('ft-pro-punct')) $('ft-pro-punct').checked = false;
      if ($('ft-pro-expr')) $('ft-pro-expr').checked = false;
      state = {
        title: cleanText($('ft-title').value, 120) || 'Fluency & Echo Reading',
        parsed: parsed,
        previewWords: preview,
        learners: learners,
        startedAt: localIso(),
        stage: preview.length ? 'preview' : 'echo',
        sentenceIdx: 0,
        flagged: Object.create(null),
        errors: Object.create(null),
        lastWordIndex: parsed.wordCount - 1,
        tapMode: 'error',
        elapsedSec: 0,
        timerRunning: false,
        gistByLearner: gistMap,
        undoStack: []
      };
      $('ft-setup-status').textContent = '';
      $('ft-setup').hidden = true;
      $('ft-done').hidden = true;
      $('ft-live').hidden = false;
      renderLive();
      scrollIntoViewRespectingMotion(win, $('ft-live'), { block: 'start' });
      announce('Started live fluency lesson: ' + state.title + '.');
    });

    function downloadDeskSheet(parsed, preview, title, statusEl) {
      var p = parsed || splitPassage($('ft-passage').value);
      if (!p.wordCount) {
        if (statusEl) statusEl.textContent = 'Enter a passage first.';
        return;
      }
      var pre = preview || parsePreviewWords($('ft-preview-words').value);
      var html = buildFluencyDeskSheetHtml(p, pre, {
        title: (title || cleanText($('ft-title').value, 100) || 'Fluency & Echo Reading') + ' — Desk Sheet',
        learners: $('ft-learner').value,
        cvdPalette: cvdPalette
      });
      var name = 'Packets-fluency-desk-sheet-' + todayIso() + '.html';
      downloadBlob(doc, win, name, html, 'text/html;charset=utf-8');
      if (statusEl) statusEl.textContent = 'Downloaded ' + name + ' (print-ready Echo & Fluency teacher sheet).';
      announce('Downloaded printable fluency desk sheet ' + name + '.');
    }
    if ($('ft-print-script')) $('ft-print-script').addEventListener('click', function () { downloadDeskSheet(null, null, '', $('ft-setup-status')); });
    if ($('ft-done-script')) $('ft-done-script').addEventListener('click', function () {
      if (!lastSummary) return;
      downloadDeskSheet(lastSummary.parsed, lastSummary.previewWords, lastSummary.title, $('ft-done-status'));
    });

    $('ft-preview-next').addEventListener('click', function () { if (state) { pushUndo(); state.stage = 'echo'; renderLive(); announce('Step 1: Model and Echo Read, Sentence 1 of ' + state.parsed.sentences.length + '.'); } });
    $('ft-echo-prev').addEventListener('click', function () {
      if (state && state.sentenceIdx > 0) { pushUndo(); state.sentenceIdx -= 1; renderLive(); announce('Sentence ' + (state.sentenceIdx + 1) + ' of ' + state.parsed.sentences.length + '.'); }
    });
    $('ft-echo-next').addEventListener('click', function () {
      if (!state) return;
      pushUndo();
      if (state.sentenceIdx + 1 < state.parsed.sentences.length) {
        state.sentenceIdx += 1;
        renderLive();
        announce('Sentence ' + (state.sentenceIdx + 1) + ' of ' + state.parsed.sentences.length + '.');
      } else {
        state.stage = 'timed';
        renderLive();
        announce('Step 2: 60-second Fluency Read.');
      }
    });
    $('ft-echo-to-timed').addEventListener('click', function () { if (state) { pushUndo(); state.stage = 'timed'; renderLive(); announce('Step 2: 60-second Fluency Read.'); } });

    $('ft-timer-toggle').addEventListener('click', function () {
      toggleTimer();
      if (state) announce(state.timerRunning ? 'Started 60-second fluency timer.' : 'Paused fluency timer.');
    });
    $('ft-timer-reset').addEventListener('click', function () {
      if (!state) return;
      stopTimer();
      state.elapsedSec = 0;
      renderTimedStage();
      announce('Reset fluency timer.');
    });
    $('ft-tap-error').addEventListener('click', function () { if (state) { state.tapMode = 'error'; renderTimedStage(); announce('Tap mode: mark miscue.'); } });
    $('ft-tap-stop').addEventListener('click', function () { if (state) { state.tapMode = 'stop'; renderTimedStage(); announce('Tap mode: mark last word read.'); } });
    ['ft-pro-phrasing', 'ft-pro-punct', 'ft-pro-expr'].forEach(function (id) {
      if ($(id)) $(id).addEventListener('change', function () { if (state) renderMetricsBox($('ft-metrics'), currentMetrics()); });
    });
    $('ft-timed-next').addEventListener('click', function () { if (state) { pushUndo(); stopTimer(); state.stage = 'gist'; renderLive(); announce('Step 3: Gist and Look-Back Check.'); } });
    if ($('ft-undo')) $('ft-undo').addEventListener('click', function () { if (performUndo()) announce('Undid last action.'); });

    $('ft-gist-got').addEventListener('click', function () {
      if (!state) return;
      state.gistByLearner[state.learners[0]] = true;
      finishSession();
    });
    $('ft-gist-not').addEventListener('click', function () {
      if (!state) return;
      state.gistByLearner[state.learners[0]] = false;
      finishSession();
    });
    $('ft-gist-save-group').addEventListener('click', function () { if (state) finishSession(); });

    $('ft-finish-early').addEventListener('click', function () { if (state) finishSession(); });
    $('ft-cancel').addEventListener('click', function () {
      stopTimer(); doc.body.classList.remove('ft-board-mode');
      $('ft-live').hidden = true; $('ft-setup').hidden = false;
    });
    $('ft-teach-again').addEventListener('click', function () {
      $('ft-done').hidden = true; $('ft-setup').hidden = false;
    });
    if ($('ft-reteach-missed')) {
      $('ft-reteach-missed').addEventListener('click', function () {
        if (!lastSummary || !lastSummary.parsed || !Array.isArray(lastSummary.flaggedWords) || !lastSummary.flaggedWords.length) return;
        var prevDefs = Object.create(null);
        (lastSummary.previewWords || []).forEach(function (pw) {
          if (pw && pw.word) prevDefs[String(pw.word).toLowerCase()] = pw.def || pw.meaning || '';
        });
        var newPreview = lastSummary.flaggedWords.slice(0, 10).map(function (w) {
          return { word: w, def: prevDefs[String(w).toLowerCase()] || 'Preview sounds & syllables before reading smoothly.' };
        });
        var gistMap = {};
        (lastSummary.learners || ['SmallGroup']).forEach(function (c) { gistMap[c] = true; });
        if ($('ft-pro-phrasing')) $('ft-pro-phrasing').checked = false;
        if ($('ft-pro-punct')) $('ft-pro-punct').checked = false;
        if ($('ft-pro-expr')) $('ft-pro-expr').checked = false;
        state = {
          title: lastSummary.title,
          parsed: lastSummary.parsed,
          previewWords: newPreview,
          learners: (lastSummary.learners || ['SmallGroup']).slice(),
          startedAt: localIso(),
          stage: 'preview',
          sentenceIdx: 0,
          flagged: Object.create(null),
          errors: Object.create(null),
          lastWordIndex: lastSummary.parsed.wordCount - 1,
          tapMode: 'error',
          elapsedSec: 0,
          timerRunning: false,
          gistByLearner: gistMap,
          undoStack: []
        };
        $('ft-done').hidden = true;
        $('ft-setup').hidden = true;
        $('ft-live').hidden = false;
        renderLive();
      });
    }
    CORE.mountShortcutToggle(doc, $('ft-board-toggle') && $('ft-board-toggle').parentNode, { toggleId: 'ft-board-toggle' });
    $('ft-board-toggle').addEventListener('click', function () {
      var on = doc.body.classList.toggle('ft-board-mode');
      $('ft-board-toggle').setAttribute('aria-pressed', String(on));
      announce(on ? 'Board mode turned on.' : 'Board mode turned off.');
    });
    if ($('ft-text-size')) {
      $('ft-text-size').addEventListener('click', function () {
        var on = doc.body.classList.toggle('ft-text-lg');
        $('ft-text-size').setAttribute('aria-pressed', String(on));
        $('ft-text-size').textContent = on ? 'Normal text (A)' : 'Larger text (A+)';
        announce(on ? 'Larger text turned on.' : 'Normal text restored.');
      });
    }

    function navigateControlGroup(tgt, key) {
      if (!tgt || typeof tgt.closest !== 'function') return false;
      var group = tgt.closest('.ft-board-tools, .ft-controls, #ft-group-marks');
      if (!group || typeof group.querySelectorAll !== 'function') return false;
      var items = Array.prototype.filter.call(group.querySelectorAll('button, a[href]'), function (el) {
        return el && !el.hidden && !el.disabled && !el.closest('[hidden]');
      });
      var idx = items.indexOf(tgt);
      if (idx < 0 || items.length < 2) return false;
      var nextIdx = idx;
      if (key === 'arrowright') nextIdx = (idx + 1) % items.length;
      else if (key === 'arrowleft') nextIdx = (idx - 1 + items.length) % items.length;
      else if (key === 'home') nextIdx = 0;
      else if (key === 'end') nextIdx = items.length - 1;
      else return false;
      if (items[nextIdx] && typeof items[nextIdx].focus === 'function') items[nextIdx].focus();
      return true;
    }

    doc.addEventListener('keydown', function (ev) {
      if (ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      var tgt = ev.target;
      var tag = tgt && tgt.tagName;
      var k = String(ev.key || '').toLowerCase();

      if (k === 'escape') {
        if (!$('ft-live').hidden && doc.body.classList.contains('ft-board-mode')) {
          ev.preventDefault();
          CORE.wireBoardEscapeFocus(doc, { toggleId: 'ft-board-toggle' });
          announce('Board mode turned off.');
          return;
        }
        var openDetails = (tgt && typeof tgt.closest === 'function' && tgt.closest('details[open]')) || doc.querySelector('details[open]');
        if (openDetails) {
          ev.preventDefault();
          openDetails.open = false;
          var sumEl = openDetails.querySelector('summary');
          if (sumEl && typeof sumEl.focus === 'function') { try { sumEl.focus(); } catch (_) {} }
          announce('Closed panel.');
          return;
        }
        return;
      }

      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (tgt && tgt.isContentEditable)) return;

      if (k === 'arrowright' || k === 'arrowleft' || k === 'home' || k === 'end') {
        if (navigateControlGroup(tgt, k)) { ev.preventDefault(); return; }
      }

      if (!CORE.isSingleKeyDisabled(doc) && k === 'c' && $('ft-cvd-toggle')) {
        ev.preventDefault();
        $('ft-cvd-toggle').click();
        return;
      }

      if ($('ft-live').hidden || !state) return;
      if (CORE.isSingleKeyDisabled(doc)) return;
      if (k === 'a' && $('ft-text-size')) { ev.preventDefault(); $('ft-text-size').click(); return; }
      if (k === 'b') { ev.preventDefault(); $('ft-board-toggle').click(); return; }
      if (k === 'z') { ev.preventDefault(); if (performUndo()) announce('Undid last action.'); return; }
      if (k === 't' && state.stage === 'timed') { ev.preventDefault(); toggleTimer(); return; }
      if (k === ' ' || k === 'enter') {
        if (tgt && typeof tgt.closest === 'function' && tgt.closest('button,a[href],summary,[role="button"],[role="tab"],[role="link"]')) return;
        if (state.stage === 'preview') { ev.preventDefault(); $('ft-preview-next').click(); }
        else if (state.stage === 'echo') { ev.preventDefault(); $('ft-echo-next').click(); }
        else if (state.stage === 'timed') { ev.preventDefault(); $('ft-timed-next').click(); }
      } else if (k === 'g' && state.stage === 'gist' && state.learners.length === 1) {
        ev.preventDefault(); $('ft-gist-got').click();
      } else if (k === 'n' && state.stage === 'gist' && state.learners.length === 1) {
        ev.preventDefault(); $('ft-gist-not').click();
      }
    });

    function currentCsv() {
      return buildFluencyResultCsv(lastSummary, {});
    }

    $('ft-save-csv').addEventListener('click', function () {
      if (!lastSummary) return;
      var name = 'Packets-fluency-teach-' + todayIso() + '.csv';
      downloadBlob(doc, win, name, currentCsv(), 'text/csv;charset=utf-8');
      $('ft-done-status').textContent = 'Saved ' + name + ' (readable by Add up results).';
      announce('Saved fluency results CSV ' + name + '.');
    });

    $('ft-open-results').addEventListener('click', function () {
      if (!lastSummary) return;
      var csv = currentCsv(), name = 'Packets-fluency-teach-' + todayIso() + '.csv';
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
        var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
        win.AlloPacketHandoff.redirect(
          { name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
          'packets-results.html', '#import-results'
        ).then(function () {
          $('ft-done-status').textContent = 'Sent ' + name + ' to Add up results.';
        }, function () {
          downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
          $('ft-done-status').textContent = 'Saved ' + name + '. Drop it onto packets-results.html.';
        });
      } else {
        downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
        $('ft-done-status').textContent = 'Saved ' + name + '. Drop it onto packets-results.html.';
      }
    });

    $('ft-send-sheets').addEventListener('click', function () {
      if (!lastSummary) return;
      var csv = currentCsv(), name = 'Packets-fluency-teach-' + todayIso() + '.csv';
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
        var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
        win.AlloPacketHandoff.redirect(
          { name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
          'packets-drive.html', '#deliver-file'
        ).then(function () {
          $('ft-done-status').textContent = 'Opened Google Drive & Sheets delivery for ' + name + '.';
        }, function () {
          downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
          $('ft-done-status').textContent = 'Saved ' + name + '. Import it on packets-drive.html.';
        });
      } else {
        downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
        $('ft-done-status').textContent = 'Saved ' + name + '. Import it on packets-drive.html.';
      }
    });

    if ($('ft-copy-flagged')) {
      $('ft-copy-flagged').addEventListener('click', function () {
        if (!lastSummary || !lastSummary.flaggedWords.length) return;
        var text = lastSummary.flaggedWords.join('\n');
        copyTextOffline(doc, win, text, function () {
          $('ft-done-status').textContent = 'Copied ' + lastSummary.flaggedWords.length + ' flagged words.';
        }, function () {
          $('ft-done-status').textContent = 'Flagged words: ' + lastSummary.flaggedWords.join(', ');
        });
      });
    }
    if ($('ft-done-open-form')) {
      $('ft-done-open-form').addEventListener('click', function () {
        if (!lastSummary) return;
        var lines = buildFluencyFormLines({
          title: lastSummary.title,
          previewWords: lastSummary.previewWords,
          flaggedWords: lastSummary.flaggedWords
        });
        var href = buildDriveFormHandoffHref((lastSummary.title || 'Fluency') + ' Exit Ticket', lines);
        if (!href) { $('ft-done-status').textContent = 'Could not build Google Form questions for this passage.'; return; }
        win.location.href = href;
      });
    }
    if ($('ft-save-read-along')) {
      $('ft-save-read-along').addEventListener('click', function () {
        var statusEl = $('ft-setup-status');
        var btn = $('ft-save-read-along');
        var passageText = ($('ft-passage') && $('ft-passage').value || '').trim();
        if (!passageText) {
          if (statusEl) statusEl.textContent = 'Enter or select a passage first.';
          return;
        }
        var titleStr = ($('ft-title') && $('ft-title').value.trim()) || 'Fluency Read-Along';
        var preWords = parsePreviewWords($('ft-preview-words') ? $('ft-preview-words').value : '').map(function (pw) {
          return { w: pw.word, d: pw.meaning || pw.def || '' };
        }).filter(function (x) { return x.w && x.d; });
        var loadOnce = function (src) {
          return new Promise(function (resolve, reject) {
            var ex = doc.querySelector('script[src="' + src + '"]');
            if (ex && ex.getAttribute('data-loaded') === '1') { resolve(); return; }
            var s = doc.createElement('script');
            s.src = src; s.async = false;
            s.onload = function () { s.setAttribute('data-loaded', '1'); resolve(); };
            s.onerror = function () { reject(new Error('Could not load ' + src)); };
            doc.head.appendChild(s);
          });
        };
        btn.disabled = true;
        if (statusEl) statusEl.textContent = 'Preparing the Read-Along file…';
        Promise.all([loadOnce('word_sounds_take_home_loader.js'), loadOnce('packet_read_along_builder.js')]).then(function () {
          var raApi = win.AlloPacketReadAlong;
          var loaderApi = win.AlloWordSoundsTakeHome;
          if (!raApi || !loaderApi) throw new Error('Read-Along builder could not load.');
          if (passageText !== $('ft-passage').value.trim()) throw new Error('The passage changed. Save it again to use your latest text.');
          if (passageText.length > raApi.MAX_CHARS || raApi.sentenceCount(passageText) > raApi.MAX_SENTENCES) {
            throw new Error('Shorten the passage to ' + raApi.MAX_CHARS + ' characters and ' + raApi.MAX_SENTENCES + ' sentences or fewer to include the full text.');
          }
          var made = raApi.lessonFromReadAlong({
            loader: loaderApi,
            title: titleStr,
            text: passageText,
            clips: {},
            deviceVoice: true,
            phraseCues: true,
            fluencyPath: true,
            echoRead: true,
            previewWords: preWords,
          });
          var pkt = raApi.buildReadAlongPacket({ made: made, loader: loaderApi });
          var slug = titleStr.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 36) || 'fluency-read-along';
          var fname = slug + '__phrase-cued-read-along.html';
          if (!downloadBlob(doc, win, fname, pkt.html, 'text/html;charset=utf-8')) throw new Error('This browser could not start the download.');
          if (statusEl) statusEl.textContent = 'Download started for ' + fname + ' with ' + made.sentences + (made.sentences === 1 ? ' sentence.' : ' sentences.');
        }).catch(function (err) {
          if (statusEl) statusEl.textContent = 'Could not make the Read-Along file. ' + String((err && err.message) || err);
        }).finally(function () { btn.disabled = false; });
      });
    }
    if ($('ft-open-offline-quiz')) {
      $('ft-open-offline-quiz').addEventListener('click', function () {
        var titleStr = ($('ft-title') && $('ft-title').value.trim()) || 'Fluency Passage';
        var lines = buildFluencyFormLines({
          title: titleStr,
          previewWords: parsePreviewWords($('ft-preview-words') ? $('ft-preview-words').value : ''),
          flaggedWords: []
        });
        var href = buildOfflineQuizHandoffHref(titleStr + ' Exit Ticket', lines);
        if (!href) { if ($('ft-setup-status')) $('ft-setup-status').textContent = 'Add a passage title or preview words first.'; return; }
        win.location.href = href;
      });
    }
    if ($('ft-done-offline-quiz')) {
      $('ft-done-offline-quiz').addEventListener('click', function () {
        if (!lastSummary) return;
        var lines = buildFluencyFormLines({
          title: lastSummary.title,
          previewWords: lastSummary.previewWords,
          flaggedWords: lastSummary.flaggedWords
        });
        var href = buildOfflineQuizHandoffHref((lastSummary.title || 'Fluency') + ' Exit Ticket', lines);
        if (!href) { $('ft-done-status').textContent = 'Could not build exit ticket questions for this passage.'; return; }
        win.location.href = href;
      });
    }
    if ($('ft-done-family-note')) {
      $('ft-done-family-note').addEventListener('click', function () {
        if (!win.AlloPacketFamilyNote || !lastSummary) return;
        var items = [];
        (lastSummary.previewWords || []).forEach(function (w) {
          items.push({ primary: w.word, secondary: w.meaning || w.def || 'Pre-taught passage word' });
        });
        (lastSummary.flaggedWords || []).forEach(function (w) {
          if (!items.some(function (x) { return x.primary.toLowerCase() === String(w).toLowerCase(); })) {
            items.push({ primary: w, secondary: 'Practice reading smoothly in context' });
          }
        });
        var name = 'Packets-fluency-family-note-' + todayIso() + '.html';
        win.AlloPacketFamilyNote.downloadFamilyNote(doc, win, name, {
          title: lastSummary.title || 'Fluency & Echo Reading',
          studioLabel: 'Fluency & Echo Reading',
          items: items,
          literacySkill: 'phrase_fluency',
          homeTip: 'Ask your child to read 2 sentences aloud with smooth phrasing and tell you what the passage was mostly about in 10 words or fewer!',
          homeLang: langSel ? String(langSel.value || '') : '',
          stationBilingual: win.AlloPacketStationBilingual
        });
        $('ft-done-status').textContent = 'Downloaded ' + name + ' (2-per-page cut-apart family practice slip).';
      });
    }
    if ($('ft-download-bookmark')) {
      $('ft-download-bookmark').addEventListener('click', function () {
        var btn = $('ft-download-bookmark');
        btn.disabled = true;
        var ensureDc = function () {
          if (win.AlloPacketLiteracyDeskCards && typeof win.AlloPacketLiteracyDeskCards.buildFluencyProsodyBookmarkHtml === 'function') {
            return Promise.resolve(win.AlloPacketLiteracyDeskCards);
          }
          return new Promise(function (resolve, reject) {
            var s = doc.createElement('script');
            s.src = 'packets_literacy_desk_cards.js';
            s.async = true;
            s.onload = function () {
              if (win.AlloPacketLiteracyDeskCards && typeof win.AlloPacketLiteracyDeskCards.buildFluencyProsodyBookmarkHtml === 'function') resolve(win.AlloPacketLiteracyDeskCards);
              else reject(new Error('Desk card builder did not load.'));
            };
            s.onerror = function () { reject(new Error('Could not load packets_literacy_desk_cards.js')); };
            (doc.head || doc.body || doc.documentElement).appendChild(s);
          });
        };
        ensureDc().then(function (dcApi) {
          var focus = (($('ft-title') && $('ft-title').value) || '').trim();
          var res = dcApi.buildFluencyProsodyBookmarkHtml({ focusPassage: focus });
          if (!downloadBlob(doc, win, res.fileName, res.html, 'text/html;charset=utf-8')) throw new Error('This browser could not start the download.');
          $('ft-setup-status').textContent = 'Download started for ' + res.fileName + '.';
        }).catch(function (err) {
          $('ft-setup-status').textContent = 'Could not make the bookmarks. ' + String((err && err.message) || err);
        }).finally(function () { btn.disabled = false; });
      });
    }
  }

  function buildFluencyFormLines(opts) {
    var o = opts || {};
    function sanitizePipe(s) {
      return String(s || '').replace(/\|/g, ' - ').replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 220);
    }
    var title = sanitizePipe(o.title || 'today’s passage');
    var pre = (Array.isArray(o.previewWords) ? o.previewWords : []).filter(function (w) { return w && w.word && (w.meaning || w.def); });
    var flagged = (Array.isArray(o.flaggedWords) ? o.flaggedWords : []).map(sanitizePipe).filter(Boolean);
    var lines = [];
    lines.push('In 10 words or fewer, tell the main gist of "' + title + '" and cite one detail from the text.');
    if (pre.length >= 2) {
      pre.forEach(function (entry, idx) {
        var w = sanitizePipe(entry.word);
        var m = sanitizePipe(entry.meaning || entry.def);
        var dist = [];
        for (var step = 1; step < pre.length && dist.length < 3; step++) {
          var cand = sanitizePipe(pre[(idx + step) % pre.length].meaning || pre[(idx + step) % pre.length].def);
          if (cand && cand.toLowerCase() !== m.toLowerCase() && dist.indexOf(cand) < 0) dist.push(cand);
        }
        if (dist.length) lines.push('In "' + title + '", what does "' + w + '" mean? | *' + m + ' | ' + dist.join(' | '));
      });
    }
    if (flagged.length) {
      lines.push('Choose one tricky word from "' + title + '" (' + flagged.slice(0, 6).join(', ') + ') and use it in a complete sentence.');
    }
    return lines.join('\n');
  }

  function buildDriveFormHandoffHref(title, linesText) { return CORE.buildDriveFormHandoffHref(title, linesText, "Fluency Exit Ticket"); }

  function buildOfflineQuizHandoffHref(title, linesText) { return CORE.buildOfflineQuizHandoffHref(title, linesText, "Fluency Exit Ticket"); }

  function buildLessonBlockHandoffHref(learners, words) { return CORE.buildLessonBlockHandoffHref("literacy_upper_20", learners, words); }

  var api = {
    STORE_KEY: STORE_KEY,
    FIRMUP_KIND: FIRMUP_KIND,
    PRESETS: PRESETS,
    normalizeFirmUpStore: normalizeFirmUpStore,
    applyOutcomesToFirmUp: applyOutcomesToFirmUp,
    activeFirmUpEntries: activeFirmUpEntries,
    loadFirmUpStore: loadFirmUpStore,
    saveFirmUpStore: saveFirmUpStore,
    parseLearnerCodes: parseLearnerCodes,
    parsePreviewWords: parsePreviewWords,
    splitPassage: splitPassage,
    computeFluencyMetrics: computeFluencyMetrics,
    buildFluencyResultCsv: buildFluencyResultCsv,
    buildFluencyDeskSheetHtml: buildFluencyDeskSheetHtml,
    buildFluencyFormLines: buildFluencyFormLines,
    buildDriveFormHandoffHref: buildDriveFormHandoffHref,
    buildOfflineQuizHandoffHref: buildOfflineQuizHandoffHref,
    buildLessonBlockHandoffHref: buildLessonBlockHandoffHref,
    mount: mount
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.AlloPacketFluencyTeach = api;
    if (typeof document !== 'undefined') mount(document, root);
  }
})(typeof window !== 'undefined' ? window : globalThis);
