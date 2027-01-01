// AlloFlow Packets: On-Screen Word-Chaining & Minimal-Pair Blending Studio (2026-12-13).
// Zero AI, zero accounts, zero external hosts (connect-src 'none').
// Exports standard alloflow-packet-result/1 CSV (activity: manipulation) readable by packets_results_reader.js,
// and hands chain words straight into Phonics Maker (AlloPacketHandoff.redirectDraft) or Spelling Studio.
(function (root) {
  'use strict';
  var CORE = (root && root.AlloPacketTeachCore) || (typeof require === 'function' ? require('./packets_teach_studio_core.js') : null);

  var STORE_KEY = 'alloflow-chain-teach-firmup/1';
  var FIRMUP_KIND = 'alloflow-chain-firmup/1';
  var DEFAULT_MOVE_ON_DAYS = 2;

  var MAX_CHAIN = 16;
  var GRAPHEME_RE = /(?:igh|tch|dge|eigh|ough|qu|sh|ch|th|wh|ph|ck|ng|ai|ay|ee|ea|oa|oe|oo|ou|ow|oi|oy|au|aw|ar|er|ir|or|ur|kn|wr|mb|[a-z])/gi;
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

  function buildChainCvdLegendSvg(doc, diffKind) {
    var svg = svgEl(doc, 'svg', {
      viewBox: '0 0 460 34',
      width: '100%',
      height: '34',
      preserveAspectRatio: 'xMinYMid meet',
      role: 'img',
      'aria-label': 'Okabe-Ito colorblind-safe word-chain cue key: unchanged sound solid blue, swapped sound dashed vermillion, added sound double green, hidden sound dotted orange',
      'class': 'wc-cvd-svg',
      'data-cvd-palette': 'okabe-ito',
      'data-diff-kind': String(diffKind || 'swap')
    });
    var items = [
      { x: 4, fill: '#E6F4FA', stroke: OKABE_ITO.blue, dash: '', label: 'Same', sym: '=' },
      { x: 112, fill: '#FFF0E6', stroke: OKABE_ITO.vermillion, dash: '4 2', label: 'Swap', sym: '★' },
      { x: 222, fill: '#E6F7F2', stroke: OKABE_ITO.green, dash: '6 1.5', label: 'Add', sym: '+' },
      { x: 332, fill: '#FFF8E1', stroke: OKABE_ITO.orange, dash: '2 2', label: 'Hidden', sym: '?' }
    ];
    items.forEach(function (it) {
      var attrs = { x: it.x, y: 5, width: 22, height: 22, rx: 4, fill: it.fill, stroke: it.stroke, 'stroke-width': 2.2 };
      if (it.dash) attrs['stroke-dasharray'] = it.dash;
      svg.appendChild(svgEl(doc, 'rect', attrs));
      svg.appendChild(svgEl(doc, 'text', { x: it.x + 11, y: 20, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 800, fill: '#111111' }, it.sym));
      svg.appendChild(svgEl(doc, 'text', { x: it.x + 28, y: 20, 'font-size': 12, 'font-weight': 700, fill: '#111111' }, it.label));
    });
    return svg;
  }

  var PRESETS = [
    {
      id: 'cvc_short_chain',
      title: 'Short-Vowel CVC Sound Swaps (Grades K–1)',
      words: ['cat', 'sat', 'sit', 'sip', 'sap', 'map', 'mop', 'top', 'tap', 'tan']
    },
    {
      id: 'digraph_chain',
      title: 'Digraph & Blend Swaps (Grades 1–2)',
      words: ['cat', 'chat', 'chap', 'chop', 'shop', 'ship', 'chip', 'chin', 'thin', 'shin']
    },
    {
      id: 'vce_magic_e_chain',
      title: 'Short-to-Long Magic E (add or remove a tile, Grades 1–3)',
      words: ['cap', 'cape', 'tape', 'tap', 'map', 'mad', 'made', 'mate', 'mat', 'hat', 'hit', 'fit', 'fin', 'fine']
    },
    {
      id: 'vowel_team_chain',
      title: 'Vowel Teams & R-Controlled Swaps (Grades 2–4)',
      words: ['rain', 'main', 'mail', 'maid', 'paid', 'pain', 'pan', 'pat', 'part', 'port', 'sort']
    }
  ];

  function cleanStr(v, max) { return CORE.cleanStr(v, max || 200); }
  function escHtml(v) { return CORE.escHtml(v); }
  function todayIso(now) { return CORE.todayIso(now); }
  function localIso(now) { return CORE.localIso(now); }
  function cleanCodeName(raw) { return CORE.cleanCodeName(raw); }
  function parseLearnerCodes(raw) { return CORE.parseLearnerCodes(raw); }

  var chainFirmUp = CORE.createFirmUpQueueHelpers({
    storeKey: STORE_KEY,
    kind: FIRMUP_KIND,
    mode: 'items',
    defaultMoveOnDays: DEFAULT_MOVE_ON_DAYS,
    keyOf: function (entry) { return cleanStr(entry && (entry.nextWord || entry.word || ''), 48).toLowerCase(); },
    normalizeEntry: function (item, k, normalizeDays) {
      var w = cleanStr(item.word || item.nextWord || '', 48);
      if (!w) return null;
      var key = w.toLowerCase();
      return {
        key: key,
        record: {
          word: w,
          prevWord: cleanStr(item.prevWord || '', 48),
          firstTryDays: normalizeDays(item.firstTryDays),
          active: item.active !== false
        }
      };
    },
    formatQueued: function (entry) {
      return {
        word: cleanStr(entry.nextWord || entry.word || '', 48),
        prevWord: cleanStr(entry.prevWord || '', 48),
        firstTryDays: [],
        active: true
      };
    },
    toActiveEntry: function (rec) {
      return { word: rec.word, prevWord: rec.prevWord || '' };
    }
  });
  var normalizeFirmUpStore = chainFirmUp.normalizeFirmUpStore;
  var applyOutcomesToFirmUp = chainFirmUp.applyOutcomesToFirmUp;
  var activeFirmUpEntries = chainFirmUp.activeFirmUpEntries;
  var loadFirmUpStore = chainFirmUp.loadFirmUpStore;
  var saveFirmUpStore = chainFirmUp.saveFirmUpStore;

  function splitGraphemes(word) {
    var clean = String(word || '').toLowerCase().replace(/[^a-z]/g, '');
    if (!clean) return [];
    return (clean.match(GRAPHEME_RE) || clean.split('')).slice(0, 12);
  }

  function parseChainWords(raw) {
    var parts = String(raw || '').split(/[\s,;>\u2192-]+/).map(function (s) {
      return cleanStr(s, 36).replace(/[^A-Za-z]/g, '').toLowerCase();
    }).filter(Boolean);
    return parts.slice(0, MAX_CHAIN);
  }

  // The live routine also teaches adding and removing sounds. The student
  // tile activity requires a single substitution at every step.
  function studentChainPlan(raw) {
    var tokens = String(raw || '').split(/[\s,;>\u2192-]+/).filter(Boolean);
    if (tokens.length < 2 || tokens.length > MAX_CHAIN) return { problem: 'Choose 2 to ' + MAX_CHAIN + ' words for tile practice.' };
    var steps = [];
    for (var i = 0; i < tokens.length; i++) {
      var word = tokens[i].toLowerCase();
      var tiles = splitGraphemes(word);
      if (!tiles.length || tiles.join('') !== word) {
        return { problem: 'Check word ' + (i + 1) + '. Use letters only and up to 12 tiles.' };
      }
      if (i > 0) {
        var prev = steps[i - 1].word;
        var diff = computeChainDiff(prev, word);
        if (diff.kind !== 'swap' || diff.removed.length !== 1 || diff.added.length !== 1) {
          return { problem: 'Check “' + prev + '” → “' + word + '”. Tile practice needs one tile replaced at a time. Keep this sequence for the refresher or live lesson.' };
        }
      }
      steps.push({ word: word, graphemes: tiles });
    }
    return { steps: steps };
  }

  function computeChainDiff(prevWord, nextWord) {
    var prevTiles = prevWord ? splitGraphemes(prevWord) : [];
    var nextTiles = splitGraphemes(nextWord);
    if (!prevWord) {
      return {
        kind: 'start',
        prevWord: '',
        nextWord: nextWord,
        prevTiles: [],
        nextTiles: nextTiles,
        changedIndices: [],
        summary: 'Build the starting word: "' + nextWord + '"'
      };
    }
    var prefix = 0;
    while (prefix < prevTiles.length && prefix < nextTiles.length && prevTiles[prefix] === nextTiles[prefix]) {
      prefix++;
    }
    var prevEnd = prevTiles.length - 1;
    var nextEnd = nextTiles.length - 1;
    while (prevEnd >= prefix && nextEnd >= prefix && prevTiles[prevEnd] === nextTiles[nextEnd]) {
      prevEnd--;
      nextEnd--;
    }
    var removed = prevTiles.slice(prefix, prevEnd + 1);
    var added = nextTiles.slice(prefix, nextEnd + 1);
    var changedIndices = [];
    for (var i = prefix; i <= nextEnd; i++) changedIndices.push(i);

    var kind = 'swap';
    var summary = '';
    if (!removed.length && added.length) {
      kind = 'add';
      summary = 'Add "' + added.join('') + '" to make "' + nextWord + '"';
    } else if (removed.length && !added.length) {
      kind = 'delete';
      summary = 'Take away "' + removed.join('') + '" to make "' + nextWord + '"';
    } else if (!removed.length && !added.length) {
      kind = 'same';
      summary = 'Read "' + nextWord + '" again';
    } else {
      summary = 'Change "' + removed.join('') + '" → "' + added.join('') + '" to make "' + nextWord + '"';
    }
    return {
      kind: kind,
      prevWord: prevWord,
      nextWord: nextWord,
      prevTiles: prevTiles,
      nextTiles: nextTiles,
      removed: removed,
      added: added,
      changedIndices: changedIndices,
      summary: summary
    };
  }

  function parseHashParam(hashStr, name) {
    var re = new RegExp('(?:^|[#&])' + name + '=([^&]+)');
    var m = re.exec(String(hashStr || ''));
    if (!m) return '';
    try { return decodeURIComponent(m[1]); } catch (_) { return ''; }
  }

  function csvCell(v) { return CORE.csvCell(v); }

  function buildChainResultCsv(summary, opts) {
    var o = opts || {};
    var sum = summary || {};
    var learners = Array.isArray(sum.learners) && sum.learners.length ? sum.learners : parseLearnerCodes(o.learner);
    var title = cleanStr(sum.title || o.title || 'Word Chain', 80);
    var steps = Array.isArray(sum.steps) ? sum.steps : [];
    var now = o.now instanceof Date ? o.now : new Date();
    var started = localIso(new Date(sum.startedAt || now.getTime()));
    var finished = localIso(new Date(sum.finishedAt || now.getTime()));
    var durationS = Math.max(1, Math.round(((sum.finishedAt || now.getTime()) - (sum.startedAt || now.getTime())) / 1000));
    var baseSessId = 'chain-teach-' + todayIso(now).replace(/-/g, '') + '-' + Math.floor(now.getTime() % 1000000);
    var packetId = 'chain-teach-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

    var header = [
      'format', 'session_id', 'packet_id', 'packet_version', 'form', 'mode', 'learner',
      'started_local', 'finished_local', 'duration_s',
      'item_n', 'item_id', 'activity', 'activity_title', 'scored', 'word', 'target',
      'responses', 'correct', 'first_try', 'tries', 'time_ms', 'supports', 'flag'
    ];
    var lines = [header.join(',')];

    learners.forEach(function (code, li) {
      var sid = learners.length > 1 ? (baseSessId + '-s' + (li + 1)) : baseSessId;
      steps.forEach(function (st, idx) {
        var gotIt = !st.marksByLearner || st.marksByLearner[code] !== false;
        lines.push([
          'alloflow-packet-result/1', sid, packetId, '1', 'chain-teach', 'practice', code,
          started, finished, durationS,
          idx + 1, 'manipulation-' + String(idx + 1).padStart(2, '0'), 'manipulation', 'Word Chaining', '1',
          st.diff.nextWord, st.diff.prevWord ? (st.diff.prevWord + '->' + st.diff.nextWord) : st.diff.nextWord,
          gotIt ? 'got_it' : 'not_yet',
          gotIt ? '1' : '0',
          gotIt ? '1' : '0',
          '1', 0,
          'word_chain_' + st.diff.kind, ''
        ].map(csvCell).join(','));
      });
    });

    return '\uFEFF' + lines.join('\r\n') + '\r\n';
  }

  function buildChainSheetHtml(words, opts) {
    var o = opts || {};
    var list = Array.isArray(words) ? words : [];
    var title = cleanStr(o.title || 'Word Chain Script & Cut-Apart Tiles', 120);
    var learners = parseLearnerCodes(o.learners).join(', ');
    var useCvd = !!o.cvdPalette;
    var uniqueTiles = [];
    var seen = Object.create(null);
    var rowsHtml = list.map(function (w, idx) {
      var diff = computeChainDiff(idx === 0 ? '' : list[idx - 1], w);
      diff.nextTiles.forEach(function (t) { if (!seen[t]) { seen[t] = true; uniqueTiles.push(t); } });
      var kindTag = diff.kind === 'start' ? '[START] ' : (diff.kind === 'add' ? '[+ADD] ' : (diff.kind === 'delete' ? '[−DEL] ' : (diff.kind === 'swap' ? '[★SWAP] ' : '')));
      return '<tr class="kind-' + escHtml(diff.kind) + '"><td class="num">' + (idx + 1) + '</td><td><strong>' + escHtml(w) + '</strong></td><td>' +
        escHtml(diff.nextTiles.join(' · ')) + '</td><td><span class="diff-tag">' + escHtml(kindTag) + '</span>' + escHtml(diff.summary) + '</td></tr>';
    }).join('\n');
    var tilesHtml = uniqueTiles.map(function (t) {
      return '<span class="cut-tile">' + escHtml(t) + '</span>';
    }).join(' ');
    var cvdCss = useCvd
      ? ':root[data-cvd-palette="okabe-ito"]{--cvd-blue:#0072B2;--cvd-orange:#E69F00;--cvd-vermillion:#D55E00;--cvd-green:#009E73;--cvd-sky:#56B4E9;--cvd-purple:#CC79A7}' +
        ':root[data-cvd-palette="okabe-ito"] :focus-visible{outline:3px solid #0072B2;outline-offset:2px}' +
        ':root[data-cvd-palette="okabe-ito"] th{background:#E6F4FA;border-color:#0072B2;color:#003B5C}' +
        ':root[data-cvd-palette="okabe-ito"] tr.kind-swap td{border-left:4px dashed #D55E00}' +
        ':root[data-cvd-palette="okabe-ito"] tr.kind-add td{border-left:4px solid #009E73}' +
        ':root[data-cvd-palette="okabe-ito"] tr.kind-delete td{border-left:4px dotted #E69F00}' +
        ':root[data-cvd-palette="okabe-ito"] .cut-tile{border:2.5px dashed #0072B2;background:#F5FAFD;color:#003B5C}' +
        ':root[data-cvd-palette="okabe-ito"] .diff-tag{color:#D55E00;font-weight:800}'
      : '';

    return '<!doctype html>\n<html lang="en"' + (useCvd ? ' data-cvd-palette="okabe-ito"' : '') + '>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(title) + '</title>\n' +
      '<style>:root{color-scheme:light}body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;background:#fff;margin:20px auto;max-width:780px;line-height:1.45}' +
      'h1{font-size:1.3rem;margin:0 0 4px}h2{font-size:1.05rem;margin:16px 0 8px}.meta{font-size:.88rem;color:#333;margin:0 0 12px}' +
      'table{width:100%;border-collapse:collapse;margin-bottom:16px}th,td{border:1px solid #333;padding:7px 9px;text-align:left}th{background:#eef3f1}.num{width:2.2rem;text-align:center;font-weight:700}' +
      '.tiles{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.cut-tile{display:inline-flex;align-items:center;justify-content:center;min-width:44px;height:44px;padding:0 10px;border:2px dashed #124e45;border-radius:8px;font-size:1.25rem;font-weight:800}' +
      '.diff-tag{font-weight:700}:focus-visible{outline:3px solid #124e45;outline-offset:2px}' +
      cvdCss +
      '@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important;scroll-behavior:auto!important}}' +
      '@media (forced-colors: active){body,table,th,td,article,section,div,span{background:Canvas;color:CanvasText;border-color:CanvasText}}' +
      '@media (forced-colors:active){:focus-visible{outline:3px solid Highlight;outline-offset:2px}}' +
      '@media print{body{margin:10px;color:#000;background:#fff}th,td,article,section,div,.cut-tile{border-color:#000;background:#fff;color:#000}}</style>\n' +
      '</head>\n<body>\n<main>\n' +
      '<h1>' + escHtml(title) + '</h1>\n' +
      '<p class="meta"><strong>Code names:</strong> ' + escHtml(learners) + ' &nbsp;|&nbsp; <strong>Chain length:</strong> ' + list.length + ' words &nbsp;|&nbsp; <strong>Date:</strong> ' + escHtml(todayIso()) + '</p>\n' +
      '<table aria-label="Word chaining teacher cue sheet"><thead><tr><th scope="col" class="num">#</th><th scope="col">Word</th><th scope="col">Grapheme Tiles</th><th scope="col">Teacher Say-the-Swap Cue</th></tr></thead><tbody>\n' +
      rowsHtml + '\n</tbody></table>\n' +
      '<h2>Cut-Apart Grapheme Tiles Needed for This Chain</h2>\n' +
      '<div class="tiles">' + tilesHtml + '</div>\n' +
      '<p class="meta">AlloFlow Packets · Offline printable word-chaining script &amp; tiles · Zero scripts · Code names only.</p>\n' +
      '</main>\n</body>\n</html>\n';
  }

  function downloadBlob(doc, win, fileName, text, mime) { return CORE.downloadBlob(doc, win, fileName, text, mime); }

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

  function mount(doc, win) {
    if (!doc || !doc.getElementById('wc-start')) return;
    var $ = function (id) { return doc.getElementById(id); };
    var presetSel = $('wc-preset');
    var storage = null;
    try { storage = win && win.localStorage ? win.localStorage : null; } catch (_) { storage = null; }
    var firmUpStore = loadFirmUpStore(storage);
    var firmUpCtrl = null;
    var cvdPalette = isCvdActive(doc);

    function ensureSrStatus() {
      var node = $('wc-sr-status');
      if (!node && doc && doc.body) {
        node = doc.createElement('div');
        node.id = 'wc-sr-status';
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
      var btn = $('wc-cvd-toggle');
      if (btn) {
        btn.setAttribute('aria-pressed', cvdPalette ? 'true' : 'false');
        btn.textContent = cvdPalette ? 'Colorblind palette: On (C)' : 'Colorblind palette (C)';
      }
    }

    function mountCvdToggle() {
      if ($('wc-cvd-toggle')) return $('wc-cvd-toggle');
      var host = ($('wc-board-toggle') && $('wc-board-toggle').parentNode) || $('wc-setup');
      if (!host) return null;
      var btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'btn';
      btn.id = 'wc-cvd-toggle';
      btn.setAttribute('data-cvd-toggle', '1');
      btn.setAttribute('aria-pressed', cvdPalette ? 'true' : 'false');
      btn.textContent = cvdPalette ? 'Colorblind palette: On (C)' : 'Colorblind palette (C)';
      btn.addEventListener('click', function () {
        applyCvdPalette(!cvdPalette);
        if (state && state.idx < state.diffs.length) renderLive();
        announce(cvdPalette ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
      });
      host.appendChild(btn);
      applyCvdPalette(cvdPalette);
      return btn;
    }

    ensureSrStatus();
    mountCvdToggle();

    function renderFirmUpBanner() {
      var banner = $('wc-firmup-banner');
      var txt = $('wc-firmup-text');
      if (!banner || !txt) return;
      var entries = activeFirmUpEntries(firmUpStore);
      if (!entries.length) { banner.hidden = true; return; }
      txt.textContent = entries.length + ' word-chain swap' + (entries.length === 1 ? '' : 's') +
        ' waiting for a 1-minute firm-up: ' + entries.slice(0, 6).map(function (e) { return e.word; }).join(', ') + '.';
      banner.hidden = false;
    }

    PRESETS.forEach(function (p) {
      var opt = doc.createElement('option');
      opt.value = p.id;
      opt.textContent = p.title + ' (' + p.words.length + ' words)';
      presetSel.appendChild(opt);
    });
    var customOpt = doc.createElement('option');
    customOpt.value = '__custom__';
    customOpt.textContent = 'Custom word chain (edit below)';
    presetSel.appendChild(customOpt);

    var langSelect = $('wc-home-lang');
    var bi = win.AlloPacketStationBilingual;
    function getLangPack(code) {
      if (!code || !bi) return null;
      if (typeof bi.getLanguagePack === 'function') {
        var got = bi.getLanguagePack(code);
        if (got && got.strings) return got;
      }
      return (bi.LANGUAGES && bi.LANGUAGES[code]) || (bi.WORD_SOUND_TEXT_PACKS && bi.WORD_SOUND_TEXT_PACKS[code]) || null;
    }
    if (langSelect && bi && Array.isArray(bi.ALL_LANGUAGES)) {
      bi.ALL_LANGUAGES.forEach(function (lc) {
        var pk = getLangPack(lc);
        if (!pk) return;
        var opt = doc.createElement('option');
        opt.value = pk.code || lc;
        opt.textContent = pk.name + (pk.nativeName && pk.nativeName !== pk.name ? ' (' + pk.nativeName + ')' : '');
        langSelect.appendChild(opt);
      });
    }

    function updateHint() {
      var list = parseChainWords($('wc-words').value);
      $('wc-words-hint').textContent = list.length >= 2
        ? (list.length + ' words in chain: ' + list.join(' → '))
        : 'Enter at least 2 words in sequence.';
      var plan = studentChainPlan($('wc-words').value);
      if ($('wc-swap-note')) $('wc-swap-note').textContent = plan.problem || ((plan.steps.length - 1) + (plan.steps.length === 2 ? ' tile swap' : ' tile swaps') + ' from your chain.');
      if ($('wc-save-student-chain')) $('wc-save-student-chain').disabled = !!plan.problem;
    }

    presetSel.addEventListener('change', function () {
      var found = PRESETS.find(function (p) { return p.id === presetSel.value; });
      if (!found) return;
      $('wc-words').value = found.words.join(', ');
      updateHint();
      announce('Loaded preset: ' + found.title + '.');
    });
    $('wc-words').addEventListener('input', updateHint);

    var diBuilder = (win && win.AlloPacketDiBuilder) || (root && root.AlloPacketDiBuilder) || null;
    if (diBuilder && $('wc-custom-builder') && $('wc-gen-build') && $('wc-gen-next')) {
      var wcGenSeed = 20261218;
      var runChainGen = function (nextVar) {
        if (nextVar) wcGenSeed += 1;
        var res = diBuilder.buildWordChain({
          startWord: $('wc-gen-start') ? $('wc-gen-start').value : '',
          targetGraphemes: $('wc-gen-targets') ? $('wc-gen-targets').value : '',
          focus: $('wc-gen-focus') ? $('wc-gen-focus').value : 'any',
          mode: $('wc-gen-mode') ? $('wc-gen-mode').value : 'chain',
          length: $('wc-gen-length') ? $('wc-gen-length').value : 8,
          seed: wcGenSeed
        });
        if (!res || !Array.isArray(res.words) || res.words.length < 2) {
          if ($('wc-gen-status')) $('wc-gen-status').textContent = 'Could not build a chain with those filters. Try clearing the starting word or target letters.';
          return;
        }
        presetSel.value = '__custom__';
        $('wc-words').value = res.words.join(', ');
        $('wc-words').dispatchEvent(new win.Event('input', { bubbles: true }));
        if ($('wc-gen-status')) $('wc-gen-status').textContent = 'Built: ' + res.summary;
        announce('Built custom word chain: ' + res.summary);
      };
      $('wc-gen-build').addEventListener('click', function () { wcGenSeed = 20261218; runChainGen(false); });
      $('wc-gen-next').addEventListener('click', function () { runChainGen(true); });
    }

    // Pre-fill from #learners=, #words= & #from= handoffs, scrubbing hash immediately
    var rawHash = win.location && win.location.hash;
    var hLearners = parseHashParam(rawHash, 'learners');
    var hWords = parseHashParam(rawHash, 'words');
    var hFrom = cleanStr(parseHashParam(rawHash, 'from'), 40).toLowerCase();
    var cleanedL = [];
    if (hLearners && $('wc-learner')) {
      cleanedL = parseLearnerCodes(hLearners);
      if (cleanedL.length) $('wc-learner').value = cleanedL.join(', ');
    }
    if (hWords) {
      var hwList = parseChainWords(hWords);
      if (hwList.length >= 2) {
        presetSel.value = '__custom__';
        $('wc-words').value = hwList.join(', ');
      } else if (hwList.length === 1) {
        var seedWord = hwList[0];
        var expanded = null;
        if (diBuilder && typeof diBuilder.buildWordChain === 'function') {
          var built = diBuilder.buildWordChain({ startWord: seedWord, focus: 'any', mode: 'chain', length: 5, seed: 20261218 });
          if (built && Array.isArray(built.words) && built.words.length >= 2) {
            expanded = built.words.slice(0, 5);
            if (expanded[0].toLowerCase() !== seedWord.toLowerCase()) {
              expanded = [seedWord].concat(expanded.filter(function (w) { return w.toLowerCase() !== seedWord.toLowerCase(); })).slice(0, 5);
            }
          }
        }
        if (!expanded || expanded.length < 2) {
          var seedLower = seedWord.toLowerCase();
          var fallbackPreset = PRESETS.find(function (p) { return p.words.indexOf(seedLower) >= 0; });
          if (fallbackPreset) {
            var pos = fallbackPreset.words.indexOf(seedLower);
            expanded = fallbackPreset.words.slice(pos, pos + 5);
            if (expanded.length < 2) expanded = fallbackPreset.words.slice(Math.max(0, pos - 4), pos + 1);
          } else {
            expanded = [seedWord, 'cat', 'sat', 'sit', 'sip'].slice(0, 5);
          }
        }
        presetSel.value = '__custom__';
        $('wc-words').value = expanded.join(', ');
        if ($('wc-setup-status')) {
          $('wc-setup-status').textContent = 'Expanded a 5-word chain from "' + seedWord + '".';
        }
      } else {
        presetSel.value = PRESETS[0].id;
        $('wc-words').value = PRESETS[0].words.join(', ');
      }
    } else {
      presetSel.value = PRESETS[0].id;
      $('wc-words').value = PRESETS[0].words.join(', ');
    }
    if (hLearners || hWords || hFrom) {
      try { if (win.history && win.history.replaceState) win.history.replaceState(null, '', String(win.location.href || '').split('#')[0]); } catch (_) {}
    }
    if (hFrom && CORE && typeof CORE.mountReturnContextBanner === 'function') {
      CORE.mountReturnContextBanner(doc, win, {
        from: hFrom,
        learners: cleanedL,
        setupHost: $('wc-setup'),
        doneHost: $('wc-done')
      });
    }
    if (CORE && typeof CORE.wireFirmUpControls === 'function') {
      firmUpCtrl = CORE.wireFirmUpControls({
        doc: doc,
        win: win,
        storageKey: STORE_KEY,
        kind: FIRMUP_KIND,
        bucket: 'items',
        rememberCheckbox: $('wc-remember-firmup'),
        bannerEl: $('wc-firmup-banner'),
        clearBtn: $('wc-clear-firmup'),
        learnerInput: $('wc-learner'),
        statusEl: $('wc-setup-status'),
        normalizeStore: normalizeFirmUpStore,
        mergeStores: mergeFirmUpStores,
        activeEntries: activeFirmUpEntries,
        onStoreChange: function (st) { firmUpStore = st; renderFirmUpBanner(); }
      });
    } else if ($('wc-clear-firmup')) {
      $('wc-clear-firmup').addEventListener('click', function () {
        firmUpStore = chainFirmUp.emptyFirmUpStore();
        saveFirmUpStore(storage, firmUpStore);
        renderFirmUpBanner();
        if ($('wc-setup-status')) $('wc-setup-status').textContent = 'Cleared saved word-chain firm-up list.';
      });
    }
    renderFirmUpBanner();
    updateHint();

    var state = null;
    var lastSummary = null;
    var pendingGroupMarks = Object.create(null);

    function resetGroupMarks() {
      pendingGroupMarks = Object.create(null);
      if (state) state.learners.forEach(function (c) { pendingGroupMarks[c] = true; });
    }

    function renderBilingualBar(inFix) {
      var bar = $('wc-bilingual-bar');
      if (!bar) return;
      var code = langSelect ? String(langSelect.value || '') : '';
      var pack = getLangPack(code);
      if (!pack || !pack.strings) { bar.hidden = true; bar.textContent = ''; return; }
      var s = pack.strings;
      bar.dir = pack.dir === 'rtl' ? 'rtl' : 'ltr';
      bar.lang = pack.code || code;
      var msg = inFix ? (s.try_again || s.intro || '') : (s.intro || s.directions_heading || '');
      bar.textContent = (pack.nativeName || pack.name) + ' — ' + msg;
      bar.hidden = !msg;
    }

    function renderGroupChips(show) {
      var host = $('wc-group-marks');
      host.replaceChildren();
      host.hidden = !show;
      if (!show || !state) return;
      state.learners.forEach(function (code) {
        var btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'wc-student-chip';
        var ok = pendingGroupMarks[code] !== false;
        btn.setAttribute('data-learner-chip', code);
        btn.setAttribute('aria-pressed', String(ok));
        btn.textContent = code + ': ' + (ok ? 'Got it' : 'Not yet');
        btn.addEventListener('click', function () {
          pendingGroupMarks[code] = !(pendingGroupMarks[code] !== false);
          renderGroupChips(true);
        });
        host.appendChild(btn);
      });
    }

    function renderLive() {
      if (!state) return;
      if (state.idx >= state.diffs.length) { finishChain(); return; }
      var diff = state.diffs[state.idx];
      var isMulti = state.learners.length > 1;
      $('wc-progress').textContent = 'Step ' + (state.idx + 1) + ' of ' + state.diffs.length;
      $('wc-mode-tag').textContent = diff.kind === 'start' ? 'Start word' : (state.phase === 'build' ? 'Build on boards' : 'Blend & check');

      var mltCue = $('wc-mlt-cue');
      var modeTagEl = $('wc-mode-tag');
      if (!mltCue && modeTagEl && modeTagEl.parentNode) {
        mltCue = doc.createElement('span');
        mltCue.id = 'wc-mlt-cue';
        mltCue.className = 'wc-badge wc-badge-soft';
        mltCue.setAttribute('data-mlt-cue', '1');
        modeTagEl.parentNode.appendChild(doc.createTextNode(' '));
        modeTagEl.parentNode.appendChild(mltCue);
      }
      if (mltCue) {
        if (state.phase === 'fix') {
          mltCue.setAttribute('data-mlt-phase', 'fix');
          mltCue.textContent = 'Model · Lead · Test (Fix): Compare, blend together, students re-read';
        } else if (state.phase === 'build' && diff.kind === 'start') {
          mltCue.setAttribute('data-mlt-phase', 'model');
          mltCue.textContent = 'Model (I Do) · Build & say the start word together';
        } else if (state.phase === 'build') {
          mltCue.setAttribute('data-mlt-phase', 'lead');
          mltCue.textContent = 'Lead (We Do) · Say the swap and move one tile';
        } else {
          mltCue.setAttribute('data-mlt-phase', 'test');
          mltCue.textContent = 'Test (You Do) · Students blend aloud and check boards';
        }
      }
      renderBilingualBar(state.phase === 'fix');

      var banner = $('wc-diff-banner');
      if (state.phase === 'build') {
        $('wc-prompt').textContent = 'Say the swap aloud while students change one tile on their boards:';
        banner.textContent = diff.prevWord
          ? ('Change "' + diff.prevWord + '" to "' + diff.nextWord + '" — which sound changes?')
          : ('Build the starting word: "' + diff.nextWord + '"');
        banner.hidden = false;
      } else {
        $('wc-prompt').textContent = 'Blend each grapheme tile left to right and check student boards.';
        banner.textContent = diff.summary;
        banner.hidden = false;
      }

      var tilesHost = $('wc-tiles');
      tilesHost.replaceChildren();
      if (cvdPalette) tilesHost.setAttribute('data-cvd-palette', 'okabe-ito');
      else tilesHost.removeAttribute('data-cvd-palette');
      var showTiles = state.phase === 'build' && diff.prevTiles.length ? diff.prevTiles : diff.nextTiles;
      showTiles.forEach(function (t, ti) {
        var span = doc.createElement('span');
        var isChanged = state.phase !== 'build' && diff.changedIndices.indexOf(ti) >= 0;
        var cls = 'wc-tile';
        if (state.phase === 'build' && !diff.prevTiles.length) {
          cls += ' wc-tile-hidden';
          span.setAttribute('data-cvd-role', 'hidden');
          span.setAttribute('aria-label', 'Hidden sound tile');
          span.textContent = '?';
        } else {
          if (isChanged) {
            cls += ' wc-tile-changed';
            span.setAttribute('data-cvd-role', diff.kind === 'add' ? 'added' : 'changed');
            span.setAttribute('aria-label', t + ' (changed sound)');
          } else {
            span.setAttribute('data-cvd-role', 'unchanged');
          }
          span.textContent = t;
        }
        span.className = cls;
        tilesHost.appendChild(span);
      });

      var cvdCue = $('wc-cvd-cue');
      if (!cvdCue && tilesHost && tilesHost.parentNode) {
        cvdCue = doc.createElement('div');
        cvdCue.id = 'wc-cvd-cue';
        cvdCue.className = 'wc-cvd-cue';
        tilesHost.parentNode.insertBefore(cvdCue, tilesHost.nextSibling);
      }
      if (cvdCue) {
        cvdCue.replaceChildren();
        cvdCue.hidden = !cvdPalette;
        if (cvdPalette) cvdCue.appendChild(buildChainCvdLegendSvg(doc, diff.kind));
      }

      var trailWords = state.diffs.slice(0, state.phase === 'build' ? state.idx : state.idx + 1).map(function (d) { return d.nextWord; });
      $('wc-trail').textContent = trailWords.length ? ('Chain so far: ' + trailWords.join(' → ')) : '';

      $('wc-correction').hidden = state.phase !== 'fix';
      if ($('wc-undo')) $('wc-undo').disabled = !(state.undoStack && state.undoStack.length);
      if (state.phase === 'build') {
        renderGroupChips(false);
        $('wc-reveal').hidden = false;
        $('wc-got-it').hidden = true;
        $('wc-not-yet').hidden = true;
        $('wc-save-group-turn').hidden = true;
      } else if (state.phase === 'check') {
        $('wc-reveal').hidden = true;
        if (isMulti) {
          renderGroupChips(true);
          $('wc-got-it').hidden = false;
          $('wc-got-it').textContent = 'All Got it (G)';
          $('wc-not-yet').hidden = true;
          $('wc-save-group-turn').hidden = false;
        } else {
          renderGroupChips(false);
          $('wc-got-it').hidden = false;
          $('wc-got-it').textContent = state.idx + 1 >= state.diffs.length ? 'Got it & finish (G)' : 'Got it → Next word (G)';
          $('wc-not-yet').hidden = false;
          $('wc-save-group-turn').hidden = true;
        }
      } else if (state.phase === 'fix') {
        renderGroupChips(false);
        $('wc-fix-compare').textContent = diff.prevWord
          ? (diff.prevWord + ' (' + diff.prevTiles.join('-') + ') → ' + diff.nextWord + ' (' + diff.nextTiles.join('-') + ')')
          : (diff.nextWord + ' (' + diff.nextTiles.join('-') + ')');
        $('wc-reveal').hidden = true;
        $('wc-got-it').hidden = true;
        $('wc-not-yet').hidden = true;
        $('wc-save-group-turn').hidden = true;
      }
    }

    function pushUndo() {
      if (!state) return;
      if (!Array.isArray(state.undoStack)) state.undoStack = [];
      state.undoStack.push({ idx: state.idx, phase: state.phase, recorded: state.recorded.slice() });
      if (state.undoStack.length > 40) state.undoStack.shift();
    }

    function performUndo() {
      if (!state || !Array.isArray(state.undoStack) || !state.undoStack.length) return false;
      var snap = state.undoStack.pop();
      state.idx = snap.idx;
      state.phase = snap.phase;
      state.recorded = snap.recorded;
      resetGroupMarks();
      renderLive();
      return true;
    }

    function recordStep(marksMap) {
      pushUndo();
      var diff = state.diffs[state.idx];
      var allRight = state.learners.every(function (c) { return marksMap[c] !== false; });
      state.recorded.push({ diff: diff, marksByLearner: Object.assign({}, marksMap), allRight: allRight });
      if (allRight) {
        state.idx += 1;
        state.phase = state.buildFirst ? 'build' : 'check';
        resetGroupMarks();
        renderLive();
      } else {
        state.phase = 'fix';
        renderLive();
      }
    }

    function finishChain() {
      doc.body.classList.remove('wc-board-mode');
      if ($('wc-board-toggle')) $('wc-board-toggle').setAttribute('aria-pressed', 'false');
      lastSummary = {
        title: state.title,
        words: state.words.slice(),
        learners: state.learners.slice(),
        startedAt: state.startedAt,
        finishedAt: Date.now(),
        steps: state.recorded.slice()
      };
      $('wc-live').hidden = true;
      $('wc-done').hidden = false;
      scrollIntoViewRespectingMotion(win, $('wc-done'), { block: 'start' });
      CORE.focusHeading(doc, 'wc-done-title');
      announce('Word chain complete. Completed ' + state.recorded.length + ' step(s).');
      if ($('wc-remember-firmup') && $('wc-remember-firmup').checked) {
        var fOutcomes = lastSummary.steps.filter(function (s) { return s && s.diff && s.diff.nextWord; }).map(function (s) {
          return { entry: { word: s.diff.nextWord, prevWord: s.diff.prevWord || '' }, firstTryGotIt: !!s.allRight };
        });
        firmUpStore = applyOutcomesToFirmUp(firmUpStore, fOutcomes);
        if (firmUpCtrl) firmUpCtrl.setStore(firmUpStore, true);
        else saveFirmUpStore(storage, firmUpStore);
        renderFirmUpBanner();
      }
      var total = lastSummary.steps.length;
      var rightCount = lastSummary.steps.filter(function (s) { return s.allRight; }).length;
      $('wc-done-lead').textContent = 'Completed ' + total + ' word-chain step(s) (' + state.words.join(' → ') + ').';
      var stats = $('wc-stats');
      stats.replaceChildren();
      [
        [rightCount + ' / ' + total, 'Clean swaps'],
        [String(state.words.length), 'Words in chain'],
        [String(state.learners.length), state.learners.length === 1 ? 'Student code' : 'Small-group students']
      ].forEach(function (pair) {
        var box = doc.createElement('div');
        box.className = 'wc-stat';
        var st = doc.createElement('strong'); st.textContent = pair[0];
        var sp = doc.createElement('span'); sp.textContent = pair[1];
        box.appendChild(st); box.appendChild(sp);
        stats.appendChild(box);
      });
      var uniqWords = Array.from(new Set(state.words));
      var hashBits = ['words=' + encodeURIComponent(uniqWords.join(','))];
      if (!(state.learners.length === 1 && state.learners[0] === 'SmallGroup')) {
        hashBits.unshift('learners=' + encodeURIComponent(state.learners.join(',')));
      }
      if ($('wc-to-spelling')) $('wc-to-spelling').setAttribute('href', 'packets-spelling-teach.html#' + hashBits.join('&'));
      if ($('wc-done-lesson-block')) {
        $('wc-done-lesson-block').setAttribute('href', buildLessonBlockHandoffHref(lastSummary && lastSummary.learners, lastSummary && lastSummary.words));
      }
      var missedSteps = lastSummary.steps.filter(function (s) { return s && !s.allRight && s.diff; });
      if ($('wc-still-box') && $('wc-still-list')) {
        if (missedSteps.length) {
          $('wc-still-box').hidden = false;
          $('wc-still-list').textContent = missedSteps.map(function (s) {
            return s.diff.prevWord ? (s.diff.prevWord + ' → ' + s.diff.nextWord) : s.diff.nextWord;
          }).join(' · ');
        } else {
          $('wc-still-box').hidden = true;
          $('wc-still-list').textContent = '';
        }
      }
      if ($('wc-group-breakdown') && win.AlloPacketFamilyNote && typeof win.AlloPacketFamilyNote.renderSmallGroupBreakdownTable === 'function') {
        win.AlloPacketFamilyNote.renderSmallGroupBreakdownTable(doc, $('wc-group-breakdown'), lastSummary, {
          studioPage: 'packets-chain-teach.html',
          offlineQuizHrefOf: function (entries, code) {
            var wList = [];
            entries.forEach(function (d) {
              if (d && d.prevWord && wList[wList.length - 1] !== d.prevWord) wList.push(d.prevWord);
              if (d && d.nextWord && wList[wList.length - 1] !== d.nextWord) wList.push(d.nextWord);
            });
            if (wList.length < 2 && lastSummary && Array.isArray(lastSummary.words)) wList = lastSummary.words.slice(0, 4);
            return buildOfflineQuizHandoffHref(code + ' — Word-Chain Exit Ticket', buildChainFormLines(wList));
          }
        });
      }
      $('wc-done-status').textContent = '';
    }

    $('wc-start').addEventListener('click', function () {
      var words = parseChainWords($('wc-words').value);
      if (words.length < 2) {
        $('wc-setup-status').textContent = 'Enter at least 2 words for your word chain.';
        return;
      }
      var sel = PRESETS.find(function (p) { return p.id === presetSel.value; });
      var diffs = words.map(function (w, i) { return computeChainDiff(i === 0 ? '' : words[i - 1], w); });
      var buildFirst = !!($('wc-build-first') && $('wc-build-first').checked);
      state = {
        title: sel ? sel.title : 'Word Chaining',
        words: words,
        diffs: diffs,
        learners: parseLearnerCodes($('wc-learner').value),
        buildFirst: buildFirst,
        startedAt: Date.now(),
        idx: 0,
        phase: buildFirst ? 'build' : 'check',
        recorded: [],
        undoStack: []
      };
      resetGroupMarks();
      $('wc-setup-status').textContent = '';
      $('wc-setup').hidden = true;
      $('wc-done').hidden = true;
      $('wc-live').hidden = false;
      renderLive();
      scrollIntoViewRespectingMotion(win, $('wc-live'), { block: 'start' });
      CORE.focusHeading(doc, 'wc-live-title');
      announce('Started live word chain: ' + state.title + '. Step 1 of ' + state.diffs.length + '.');
    });

    function downloadSheet(words, title, statusEl) {
      var list = words && words.length ? words : parseChainWords($('wc-words').value);
      if (list.length < 2) { if (statusEl) statusEl.textContent = 'Enter at least 2 words first.'; return; }
      var html = buildChainSheetHtml(list, { title: title || 'Word Chain Script & Cut-Apart Tiles', learners: $('wc-learner').value, cvdPalette: cvdPalette });
      var name = 'Packets-word-chain-tiles-' + todayIso() + '.html';
      downloadBlob(doc, win, name, html, 'text/html;charset=utf-8');
      if (statusEl) statusEl.textContent = 'Downloaded ' + name + ' (printable chain script & cut-apart tiles).';
      announce('Downloaded printable word-chain script ' + name + '.');
    }
    $('wc-print-sheet').addEventListener('click', function () { downloadSheet(null, '', $('wc-setup-status')); });
    $('wc-done-sheet').addEventListener('click', function () { if (lastSummary) downloadSheet(lastSummary.words, lastSummary.title, $('wc-done-status')); });

    $('wc-reveal').addEventListener('click', function () {
      if (state) {
        state.phase = 'check';
        resetGroupMarks();
        renderLive();
        var curDiff = state.diffs[state.idx];
        announce(curDiff ? ('Revealed word ' + curDiff.nextWord + '. ' + curDiff.summary) : 'Revealed word.');
      }
    });
    $('wc-got-it').addEventListener('click', function () {
      if (!state) return;
      var m = Object.create(null);
      state.learners.forEach(function (c) { m[c] = true; });
      recordStep(m);
      if (state.idx < state.diffs.length) announce('Marked Got it. Step ' + (state.idx + 1) + ' of ' + state.diffs.length + '.');
    });
    $('wc-not-yet').addEventListener('click', function () {
      if (!state) return;
      var m = Object.create(null);
      state.learners.forEach(function (c) { m[c] = false; });
      recordStep(m);
      announce('Marked Not yet. Review sound swap correction.');
    });
    $('wc-save-group-turn').addEventListener('click', function () {
      if (state) {
        recordStep(pendingGroupMarks);
        announce('Recorded small-group marks.');
      }
    });
    $('wc-fix-continue').addEventListener('click', function () {
      if (!state) return;
      pushUndo();
      state.idx += 1;
      state.phase = state.buildFirst ? 'build' : 'check';
      resetGroupMarks();
      renderLive();
      if (state.idx < state.diffs.length) announce('Moved to Step ' + (state.idx + 1) + ' of ' + state.diffs.length + '.');
    });
    if ($('wc-undo')) $('wc-undo').addEventListener('click', function () { if (performUndo()) announce('Undid last step.'); });
    $('wc-finish-early').addEventListener('click', function () { if (state) finishChain(); });
    $('wc-cancel').addEventListener('click', function () {
      doc.body.classList.remove('wc-board-mode');
      if ($('wc-board-toggle')) $('wc-board-toggle').setAttribute('aria-pressed', 'false');
      $('wc-live').hidden = true; $('wc-setup').hidden = false;
      CORE.focusHeading(doc, 'wc-setup-title');
    });
    $('wc-teach-again').addEventListener('click', function () {
      $('wc-done').hidden = true; $('wc-setup').hidden = false;
      CORE.focusHeading(doc, 'wc-setup-title');
    });
    if ($('wc-reteach-missed')) {
      $('wc-reteach-missed').addEventListener('click', function () {
        if (!lastSummary || !Array.isArray(lastSummary.steps)) return;
        var missedSteps = lastSummary.steps.filter(function (s) { return s && !s.allRight && s.diff; });
        if (!missedSteps.length) return;
        var miniWords = [];
        missedSteps.forEach(function (s) {
          if (s.diff.prevWord && miniWords[miniWords.length - 1] !== s.diff.prevWord) miniWords.push(s.diff.prevWord);
          if (s.diff.nextWord && miniWords[miniWords.length - 1] !== s.diff.nextWord) miniWords.push(s.diff.nextWord);
        });
        if (miniWords.length < 2 && lastSummary.words && lastSummary.words.length >= 2) {
          miniWords = lastSummary.words.slice(0, 2);
        }
        var diffs = miniWords.map(function (w, i) { return computeChainDiff(i === 0 ? '' : miniWords[i - 1], w); });
        var buildFirst = !!($('wc-build-first') && $('wc-build-first').checked);
        state = {
          title: 'Re-teach Missed Swaps',
          words: miniWords,
          diffs: diffs,
          learners: lastSummary.learners.slice(),
          buildFirst: buildFirst,
          startedAt: Date.now(),
          idx: 0,
          phase: buildFirst ? 'build' : 'check',
          recorded: [],
          undoStack: []
        };
        resetGroupMarks();
        $('wc-done').hidden = true;
        $('wc-setup').hidden = true;
        $('wc-live').hidden = false;
        renderLive();
      });
    }
    CORE.mountShortcutToggle(doc, $('wc-board-toggle') && $('wc-board-toggle').parentNode, { toggleId: 'wc-board-toggle' });
    $('wc-board-toggle').addEventListener('click', function () {
      var on = doc.body.classList.toggle('wc-board-mode');
      $('wc-board-toggle').setAttribute('aria-pressed', String(on));
      announce(on ? 'Board mode turned on.' : 'Board mode turned off.');
    });
    if ($('wc-text-size')) {
      $('wc-text-size').addEventListener('click', function () {
        var on = doc.body.classList.toggle('wc-text-lg');
        $('wc-text-size').setAttribute('aria-pressed', String(on));
        $('wc-text-size').textContent = on ? 'Normal text (A)' : 'Larger text (A+)';
        announce(on ? 'Larger text turned on.' : 'Normal text restored.');
      });
    }

    function navigateControlGroup(tgt, key) {
      if (!tgt || typeof tgt.closest !== 'function') return false;
      var group = tgt.closest('.wc-board-tools, .wc-controls, #wc-group-marks');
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
        if (!$('wc-live').hidden && doc.body.classList.contains('wc-board-mode')) {
          ev.preventDefault();
          CORE.wireBoardEscapeFocus(doc, { toggleId: 'wc-board-toggle' });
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

      if (!CORE.isSingleKeyDisabled(doc) && k === 'c' && $('wc-cvd-toggle')) {
        ev.preventDefault();
        $('wc-cvd-toggle').click();
        return;
      }

      if ($('wc-live').hidden || !state) return;
      if (CORE.isSingleKeyDisabled(doc)) return;
      if (k === 'a' && $('wc-text-size')) { ev.preventDefault(); $('wc-text-size').click(); return; }
      if (k === 'b') { ev.preventDefault(); $('wc-board-toggle').click(); return; }
      if (k === 'z') { ev.preventDefault(); if (performUndo()) announce('Undid last step.'); return; }
      var onCtrl = (k === ' ' || k === 'enter') && tgt && typeof tgt.closest === 'function' && tgt.closest('button,a[href],summary,[role="button"],[role="tab"],[role="link"]');
      if (onCtrl) return;
      if (state.phase === 'build' && (k === 'r' || k === ' ' || k === 'enter')) {
        ev.preventDefault(); $('wc-reveal').click();
      } else if (state.phase === 'check' && (k === 'g' || k === ' ' || k === 'enter')) {
        ev.preventDefault(); $('wc-got-it').click();
      } else if (state.phase === 'check' && k === 'n' && state.learners.length === 1) {
        ev.preventDefault(); $('wc-not-yet').click();
      } else if (state.phase === 'fix' && (k === ' ' || k === 'enter')) {
        ev.preventDefault(); $('wc-fix-continue').click();
      }
    });

    function currentCsv() { return buildChainResultCsv(lastSummary, {}); }
    $('wc-save-csv').addEventListener('click', function () {
      if (!lastSummary) return;
      var name = 'Packets-word-chain-' + todayIso() + '.csv';
      downloadBlob(doc, win, name, currentCsv(), 'text/csv;charset=utf-8');
      $('wc-done-status').textContent = 'Saved ' + name + ' (readable by Add up results).';
      announce('Saved word-chain results CSV ' + name + '.');
    });
    $('wc-open-results').addEventListener('click', function () {
      if (!lastSummary) return;
      var csv = currentCsv(), name = 'Packets-word-chain-' + todayIso() + '.csv';
      CORE.sendCsvToAddUpResults(doc, win, { csv: csv, name: name, statusEl: $('wc-done-status') });
    });
    $('wc-send-drive').addEventListener('click', function () {
      if (!lastSummary) return;
      var csv = currentCsv(), name = 'Packets-word-chain-' + todayIso() + '.csv';
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
        var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
        win.AlloPacketHandoff.redirect(
          { name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
          'packets-drive.html', '#deliver-file'
        ).catch(function () { downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8'); });
      } else downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
    });

    if ($('wc-open-phonics-maker')) {
      $('wc-open-phonics-maker').addEventListener('click', function () {
        if (!lastSummary) return;
        var hl = langSelect ? String(langSelect.value || '') : '';
        var draft = {
          kind: 'word_sounds',
          title: lastSummary.title + ' — Practice',
          lang: 'en',
          words: Array.from(new Set(lastSummary.words)),
          activities: ['manipulation', 'decoding', 'mapping'],
          studentCodes: lastSummary.learners.filter(function (c) { return c !== 'SmallGroup'; }),
          homeLanguages: hl ? [hl] : [],
          helpMode: 'practice'
        };
        if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirectDraft === 'function') {
          win.AlloPacketHandoff.redirectDraft(draft, 'packets-make.html').then(function () {
            $('wc-done-status').textContent = 'Opened Phonics Practice Maker with your word chain.';
          }, function () {
            $('wc-done-status').textContent = 'Open packets-make.html and paste: ' + draft.words.join(', ');
          });
        } else {
          $('wc-done-status').textContent = 'Open packets-make.html and paste: ' + draft.words.join(', ');
        }
      });
    }
    if ($('wc-done-open-form')) {
      $('wc-done-open-form').addEventListener('click', function () {
        var words = (lastSummary && lastSummary.words && lastSummary.words.length >= 2)
          ? lastSummary.words : parseChainWords($('wc-words').value);
        var href = buildDriveFormHandoffHref(((lastSummary && lastSummary.title) || 'Word Chain') + ' Quick Check', buildChainFormLines(words));
        if (!href) { $('wc-done-status').textContent = 'Need at least 2 words in the chain to open Google Form Builder.'; return; }
        win.location.href = href;
      });
    }
    function openOfflineQuiz(wordsList, titleStr, statusEl) {
      var words = wordsList && wordsList.length >= 2 ? wordsList : parseChainWords($('wc-words').value);
      var href = buildOfflineQuizHandoffHref((titleStr || 'Word Chain') + ' Exit Ticket', buildChainFormLines(words));
      if (!href) { if (statusEl) statusEl.textContent = 'Need at least 2 words in the chain to build an exit ticket.'; return; }
      win.location.href = href;
    }
    if ($('wc-open-offline-quiz')) {
      $('wc-open-offline-quiz').addEventListener('click', function () { openOfflineQuiz(null, 'Word Chain', $('wc-setup-status')); });
    }
    if ($('wc-save-student-chain')) {
      $('wc-save-student-chain').addEventListener('click', function () {
        var statusEl = $('wc-setup-status');
        var btn = $('wc-save-student-chain');
        var raw = $('wc-words').value;
        var plan = studentChainPlan(raw);
        if (plan.problem) { updateHint(); return; }
        var words = plan.steps.map(function (step) { return step.word; });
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
        if (statusEl) statusEl.textContent = 'Preparing tile practice…';
        Promise.all([loadOnce('word_sounds_take_home_loader.js'), loadOnce('packets_heart_words_en.js')]).then(function () {
          var hwApi = win.AlloPacketHeartWords;
          var loaderApi = win.AlloWordSoundsTakeHome;
          if (!hwApi || !loaderApi) throw new Error('Word Chain builder could not load.');
          var res = hwApi.buildWordChainPacket({
            loader: loaderApi,
            steps: plan.steps,
            title: 'Word Chain Practice: ' + words[0] + ' to ' + words[words.length - 1],
          });
          var fname = 'word-chain-' + words[0].toLowerCase().replace(/[^a-z0-9]+/g, '') + '.html';
          if ($('wc-words').value !== raw) throw new Error('The chain changed. Save it again to use your latest words.');
          if (res.stepCount !== words.length - 1) throw new Error('Check each pair for a single tile swap.');
          if (!downloadBlob(doc, win, fname, res.html, 'text/html;charset=utf-8')) throw new Error('This browser could not start the download.');
          if (statusEl) statusEl.textContent = 'Download started for ' + fname + '.';
        }).catch(function (err) {
          if (statusEl) statusEl.textContent = 'Could not make tile practice. ' + String((err && err.message) || err);
        }).finally(updateHint);
      });
    }
    if ($('wc-done-offline-quiz')) {
      $('wc-done-offline-quiz').addEventListener('click', function () {
        openOfflineQuiz(lastSummary && lastSummary.words, (lastSummary && lastSummary.title) || 'Word Chain', $('wc-done-status'));
      });
    }
    if ($('wc-done-family-note')) {
      $('wc-done-family-note').addEventListener('click', function () {
        if (!win.AlloPacketFamilyNote) return;
        var words = (lastSummary && lastSummary.words && lastSummary.words.length)
          ? lastSummary.words : parseChainWords($('wc-words').value);
        var items = words.map(function (w, i) {
          return { primary: w, secondary: i === 0 ? 'Start word' : (computeChainDiff(words[i - 1], w).summary || 'Read the next word') };
        });
        var name = 'Packets-word-chain-family-note-' + todayIso() + '.html';
        win.AlloPacketFamilyNote.downloadFamilyNote(doc, win, name, {
          title: (lastSummary && lastSummary.title) || 'Word Chaining',
          studioLabel: 'Word Chaining & Sound Swaps',
          items: items,
          literacySkill: 'word_chain',
          homeTip: 'Read two words together. Ask your child to point to the letters that changed and say both words.',
          homeLang: langSelect ? String(langSelect.value || '') : '',
          stationBilingual: win.AlloPacketStationBilingual
        });
        $('wc-done-status').textContent = 'Downloaded ' + name + ' (2-per-page cut-apart family practice slip).';
      });
    }
  }

  function buildChainFormLines(words) {
    var list = Array.isArray(words) ? words.filter(Boolean) : [];
    if (list.length < 2) return '';
    function sanitizePipe(s) {
      return String(s || '').replace(/\|/g, ' - ').replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 180);
    }
    var lines = [];
    for (var i = 1; i < list.length; i++) {
      var prev = sanitizePipe(list[i - 1]);
      var cur = sanitizePipe(list[i]);
      var diff = computeChainDiff(prev, cur);
      var prompt = 'Start with "' + prev + '". ' + sanitizePipe(diff.cue || ('Change one sound to make the next word in the chain.')) + ' What new word do you make?';
      var dist = [];
      for (var j = 0; j < list.length && dist.length < 3; j++) {
        var cand = sanitizePipe(list[j]);
        if (cand && cand.toLowerCase() !== cur.toLowerCase() && dist.indexOf(cand) < 0) dist.push(cand);
      }
      if (dist.length >= 1) {
        lines.push(prompt + ' | *' + cur + ' | ' + dist.join(' | '));
      } else {
        lines.push(prompt);
      }
    }
    return lines.join('\n');
  }

  function buildDriveFormHandoffHref(title, linesText) { return CORE.buildDriveFormHandoffHref(title, linesText, 'Word Chain Quick Check'); }
  function buildOfflineQuizHandoffHref(title, linesText) { return CORE.buildOfflineQuizHandoffHref(title, linesText, 'Word Chain Exit Ticket'); }
  function buildLessonBlockHandoffHref(learners, words) { return CORE.buildLessonBlockHandoffHref('literacy_k3_20', learners, words); }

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
    splitGraphemes: splitGraphemes,
    parseChainWords: parseChainWords,
    studentChainPlan: studentChainPlan,
    computeChainDiff: computeChainDiff,
    buildChainResultCsv: buildChainResultCsv,
    buildChainSheetHtml: buildChainSheetHtml,
    buildChainFormLines: buildChainFormLines,
    buildDriveFormHandoffHref: buildDriveFormHandoffHref,
    buildOfflineQuizHandoffHref: buildOfflineQuizHandoffHref,
    buildLessonBlockHandoffHref: buildLessonBlockHandoffHref,
    mount: mount
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.AlloPacketChainTeach = api;
    if (typeof document !== 'undefined') mount(document, root);
  }
})(typeof window !== 'undefined' ? window : globalThis);
