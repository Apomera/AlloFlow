// Educator maker controller for packets-maze.html (CBM-Maze 3-Minute Reading Comprehension Probes).
// Runs entirely in this browser tab. Zero network, zero cookies, zero markup strings.
(function () {
  'use strict';

  var STORE_KEY = 'alloflow-packets-maze/1';
  var SHARED_UDL_KEY = 'alloflow-packets-packs-udl/1';
  var TRY_PAGE = 'packets-try.html';
  var MAX_STUDENTS = 40;
  var MAX_REOPEN_BYTES = 60 * 1024 * 1024;
  function studioHelpers() { return window.AlloPacketStudioHelpers || null; }
  function safeLocalStorage() {
    var h = studioHelpers();
    if (h && typeof h.safeLocalStorage === 'function') return h.safeLocalStorage(window);
    try { return window.localStorage || null; } catch (_) { return null; }
  }
  function safeJsonParse(raw) {
    var h = studioHelpers();
    if (h && typeof h.safeJsonParse === 'function') return h.safeJsonParse(raw);
    try {
      var text = String(raw == null ? '' : raw);
      if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1);
      return JSON.parse(text, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
    } catch (_) { return null; }
  }
  function isFileWithinLimit(f, maxBytes) {
    var h = studioHelpers();
    if (h && typeof h.isFileWithinLimit === 'function') return h.isFileWithinLimit(f, maxBytes);
    return !!(f && typeof f.size === 'number' && Number.isFinite(f.size) && f.size >= 0 && f.size <= maxBytes);
  }
  function copyTextSafe(text, onOk, onFail) {
    var h = studioHelpers();
    if (h && typeof h.copyTextSafe === 'function') {
      h.copyTextSafe(text, document, window, { onOk: onOk, onFail: onFail });
      return;
    }
    var runFb = function () {
      var ok = false;
      try {
        if (document.body && typeof document.execCommand === 'function') {
          var prev = document.activeElement;
          var ta = document.createElement('textarea');
          ta.value = String(text == null ? '' : text); ta.setAttribute('readonly', '');
          ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.left = '-9999px'; ta.style.opacity = '0';
          document.body.appendChild(ta);
          try { ta.focus(); ta.select(); ok = !!document.execCommand('copy'); }
          finally {
            if (ta.parentNode) ta.parentNode.removeChild(ta);
            if (prev && typeof prev.focus === 'function') { try { prev.focus({ preventScroll: true }); } catch (_) { try { prev.focus(); } catch (__) {} } }
          }
        }
      } catch (_) { ok = false; }
      if (ok) { if (typeof onOk === 'function') onOk(); } else if (typeof onFail === 'function') onFail();
    };
    try {
      if (window.navigator && window.navigator.clipboard && typeof window.navigator.clipboard.writeText === 'function') {
        window.navigator.clipboard.writeText(String(text == null ? '' : text)).then(function () { if (typeof onOk === 'function') onOk(); }, runFb);
        return;
      }
    } catch (_) {}
    runFb();
  }
  var MAZE_PRACTICE_GLOSSARY = {
    Passage: { es: 'pasaje', ar: '\u0646\u0635' },
    Sentence: { es: 'oraci\u00f3n', ar: '\u062c\u0645\u0644\u0629' },
    Context: { es: 'contexto', ar: '\u0633\u064a\u0627\u0642' },
    Clue: { es: 'pista', ar: '\u062f\u0644\u064a\u0644' },
    Meaning: { es: 'significado', ar: '\u0645\u0639\u0646\u0649' },
    Choice: { es: 'opci\u00f3n', ar: '\u0627\u062e\u062a\u064a\u0627\u0631' },
  };
  var MAZE_PRACTICE_WORKED_EXAMPLES = [
    { label: 'Read the whole sentence first', text: 'Parallel example: "The frog jumped into the ( pond / chair / blue )." Read before and after the blank \u2014 only "pond" fits the meaning and grammar.' },
    { label: 'Check meaning & grammar', text: 'If two words look familiar, reread the full sentence and ask which choice fits the action and connects to the next sentence.' },
  ];

  var $ = function (id) { return document.getElementById(id); };
  var maze = null;
  var loader = null;
  var bilingualMod = null;
  var verifyCore = null;
  var wordlist = null;
  var step = 1;
  var built = null;
  var builtLearner = '';
  var previewSession = null;
  var previewUrl = '';
  var activeBlankIdx = -1;
  var activeBandFilter = '2-3';
  var passageFilterQuery = '';
  var state = null;
  var raCache = { key: '', clips: null, waiters: [] };
  var raTimer = 0;
  var buildRun = 0;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function setText(id, text) {
    var node = $(id);
    if (node) node.textContent = text == null ? '' : String(text);
  }

  var OKABE_ITO = {
    blue: '#0072B2',
    orange: '#E69F00',
    vermillion: '#D55E00',
    green: '#009E73',
    sky: '#56B4E9',
    purple: '#CC79A7'
  };
  var cvdPalette = false;

  function isCvdActive(opts) {
    if (opts && typeof opts.cvdPalette === 'boolean') return opts.cvdPalette;
    return !!(cvdPalette || (document && document.documentElement && document.documentElement.getAttribute('data-cvd-palette') === 'okabe-ito'));
  }

  function prefersReducedMotion() {
    try {
      return !!(typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }

  function scrollIntoViewRespectingMotion(node, opts) {
    if (!node || typeof node.scrollIntoView !== 'function') return;
    var behavior = prefersReducedMotion() ? 'auto' : ((opts && opts.behavior) || 'smooth');
    var block = (opts && opts.block) || 'nearest';
    try {
      node.scrollIntoView({ behavior: behavior, block: block });
    } catch (_) {
      try { node.scrollIntoView(); } catch (__) {}
    }
  }

  // Idempotent screen-reader live region (role="status" aria-live="polite" aria-atomic="true")
  function ensureLiveStatus() {
    var node = $('live-status');
    if (!node && document && document.body) {
      node = document.createElement('p');
      node.id = 'live-status';
      node.className = 'sr-only';
      document.body.appendChild(node);
    }
    if (node) {
      if (node.classList && !node.classList.contains('sr-only')) node.classList.add('sr-only');
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      node.setAttribute('aria-atomic', 'true');
    }
    return node;
  }

  function announce(msg) {
    var node = ensureLiveStatus();
    if (node) node.textContent = msg == null ? '' : String(msg);
  }

  function syncMazeCvdCues() {
    var on = isCvdActive();
    var pills = document.querySelectorAll('#maze-preview .maze-pill');
    for (var pi = 0; pi < pills.length; pi++) {
      var pill = pills[pi];
      var isAct = Number(pill.getAttribute('data-preview-blank')) === activeBlankIdx;
      pill.setAttribute('data-cvd-cue', isAct ? 'Active blank' : 'Maze blank');
      if (on) {
        pill.setAttribute('data-cvd-palette', 'okabe-ito');
        pill.style.borderColor = isAct ? OKABE_ITO.vermillion : OKABE_ITO.blue;
        pill.style.borderStyle = isAct ? 'double' : 'solid';
      } else {
        pill.removeAttribute('data-cvd-palette');
        pill.style.borderColor = '';
        pill.style.borderStyle = '';
      }
    }
    var rows = document.querySelectorAll('#maze-targets .maze-target-row');
    for (var ri = 0; ri < rows.length; ri++) {
      var row = rows[ri];
      var rowAct = Number(row.getAttribute('data-target-row')) === activeBlankIdx;
      row.setAttribute('data-cvd-cue', rowAct ? 'Active blank' : 'Maze blank');
      if (on) {
        row.setAttribute('data-cvd-palette', 'okabe-ito');
        row.style.borderColor = rowAct ? OKABE_ITO.vermillion : OKABE_ITO.blue;
        row.style.borderStyle = rowAct ? 'dashed' : 'solid';
      } else {
        row.removeAttribute('data-cvd-palette');
        row.style.borderColor = '';
        row.style.borderStyle = '';
      }
      var ansInput = row.querySelector('[data-mz-edit-slot="0"]');
      if (ansInput) {
        if (on) {
          ansInput.setAttribute('data-cvd-cue', 'Correct answer');
          ansInput.style.borderLeftColor = OKABE_ITO.green;
          ansInput.style.borderLeftWidth = '4px';
        } else {
          ansInput.removeAttribute('data-cvd-cue');
          ansInput.style.borderLeftColor = '';
          ansInput.style.borderLeftWidth = '';
        }
      }
    }
  }

  function applyCvdPalette(on) {
    cvdPalette = !!on;
    if (document && document.documentElement) {
      if (cvdPalette) document.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
      else document.documentElement.removeAttribute('data-cvd-palette');
    }
    var btn = $('mz-cvd-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', cvdPalette ? 'true' : 'false');
      btn.textContent = cvdPalette ? 'Colorblind palette: On (C)' : 'Colorblind palette (C)';
    }
    syncMazeCvdCues();
  }

  function mountCvdToggle() {
    if ($('mz-cvd-toggle')) return $('mz-cvd-toggle');
    var host = (document.querySelector && document.querySelector('#reopen .reopen-row')) || $('reopen') || (document.querySelector && document.querySelector('main .wrap')) || document.body;
    if (!host) return null;
    var btn = el('button', 'btn btn-text btn-small', 'Colorblind palette (C)');
    btn.type = 'button';
    btn.id = 'mz-cvd-toggle';
    btn.setAttribute('data-cvd-toggle', '1');
    btn.setAttribute('aria-pressed', isCvdActive() ? 'true' : 'false');
    btn.addEventListener('click', function () {
      applyCvdPalette(!isCvdActive());
      announce(isCvdActive() ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
    });
    var hint = $('reopen-hint');
    if (hint && hint.parentNode === host) host.insertBefore(btn, hint);
    else host.appendChild(btn);
    applyCvdPalette(isCvdActive());
    return btn;
  }

  function fileSize(bytes) {
    if (!(bytes > 0)) return '0 KB';
    return bytes >= 1048576 ? (bytes / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(bytes / 1024)) + ' KB';
  }

  function splitLines(text) {
    return String(text || '').replace(/\r\n?/g, '\n').split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
  }

  function parseGlossaryText(text) {
    var out = {};
    splitLines(text).slice(0, 40).forEach(function (line) {
      var parts = line.split('|').map(function (p) { return p.trim(); });
      var en = parts[0] || '';
      if (!en || en === '__proto__' || en === 'constructor' || en === 'prototype') return;
      var translations = {};
      parts.slice(1).forEach(function (pair) {
        var idx = pair.indexOf(':');
        if (idx > 0) {
          var code = pair.slice(0, idx).trim().toLowerCase();
          var val = pair.slice(idx + 1).trim();
          if (/^[a-z]{2,8}$/.test(code) && code !== '__proto__' && code !== 'constructor' && code !== 'prototype' && val) translations[code] = val;
        }
      });
      if (Object.keys(translations).length) out[en] = translations;
    });
    return out;
  }

  function formatGlossaryText(map) {
    if (!map || typeof map !== 'object') return '';
    return Object.keys(map).map(function (word) {
      var t = map[word] && typeof map[word] === 'object' ? map[word] : {};
      var pairs = Object.keys(t).map(function (code) { return code + ':' + t[code]; });
      return [word].concat(pairs).join(' | ');
    }).join('\n');
  }

  function defaultState() {
    var first = maze.passages()[0];
    return {
      passageId: first.id,
      title: first.title,
      passage: first.passage,
      mode: 'probe',
      everyN: maze.DEFAULT_EVERY_N,
      form: 'Form A',
      timeMin: 3,
      untimed: false,
      includeWarmup: true,
      discontinueAfter3Errors: false,
      paperFont: 'arial',
      paperPageSize: 'letter',
      wsReflection: false,
      overrides: {},
      homeLanguages: [],
      glossaryText: '',
      stationMode: false,
      qrPublicKey: '',
      readAloud: false,
    };
  }

  // Read aloud is never kept on this device: it starts off each time (a reopened file made with it turns it on).
  var drafts = null;
  function remember() {
    if (drafts) return drafts.saveLocal();
    var kept = Object.assign({}, state);
    delete kept.readAloud;
    var h = studioHelpers();
    if (h && typeof h.writeStorageItem === 'function') { h.writeStorageItem(window, STORE_KEY, JSON.stringify(kept)); return; }
    try { var ls = safeLocalStorage(); if (ls) ls.setItem(STORE_KEY, JSON.stringify(kept)); } catch (_) {}
  }

  function readSharedUdlDefaults() {
    try {
      var ls = safeLocalStorage();
      var raw = ls && typeof ls.getItem === 'function' ? ls.getItem(SHARED_UDL_KEY) : null;
      if (!raw) return null;
      var parsed = safeJsonParse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
      var out = {};
      var rawFont = parsed.fontFamily != null ? parsed.fontFamily : parsed.font;
      if (typeof rawFont === 'string' && rawFont.trim()) out.fontFamily = normalizePrintFont(rawFont);
      if (typeof parsed.pageSize === 'string' && parsed.pageSize.trim()) out.pageSize = normalizePageSize(parsed.pageSize);
      if (typeof parsed.form === 'string') {
        var fm = /^(?:form\s*)?(AA|BB|CC|DD|[A-Z])$/i.exec(parsed.form.trim());
        if (fm) out.form = 'Form ' + fm[1].toUpperCase();
      }
      var rawLang = parsed.bilingualLang != null ? parsed.bilingualLang
        : (Array.isArray(parsed.homeLanguages) && parsed.homeLanguages.length ? parsed.homeLanguages[0] : '');
      var normLang = normalizeBilingualLang(rawLang);
      if (normLang) out.bilingualLang = normLang;
      return out;
    } catch (_) {
      return null;
    }
  }

  function syncPaperControls() {
    if (!state) return;
    var fontSel = $('f-paper-font');
    if (fontSel) fontSel.value = normalizePrintFont(state.paperFont);
    var pageSel = $('f-paper-page-size');
    if (pageSel) pageSel.value = normalizePageSize(state.paperPageSize);
    syncPaperFormSelect($('f-paper-form'), state.form);
    var refBox = $('f-ws-reflection');
    if (refBox) refBox.checked = !!state.wsReflection;
  }

  function recall() {
    var base = defaultState();
    try {
      var ls = safeLocalStorage();
      var raw = ls && typeof ls.getItem === 'function' ? ls.getItem(STORE_KEY) : null;
      if (!raw) {
        var shared = readSharedUdlDefaults();
        if (shared) {
          if (shared.fontFamily) base.paperFont = shared.fontFamily;
          if (shared.pageSize) base.paperPageSize = shared.pageSize;
          if (shared.form) base.form = shared.form;
          if (shared.bilingualLang) base.homeLanguages = [shared.bilingualLang];
        }
        return base;
      }
      var parsed = safeJsonParse(raw);
      if (!parsed || typeof parsed !== 'object') {
        var sharedFallback = readSharedUdlDefaults();
        if (sharedFallback) {
          if (sharedFallback.fontFamily) base.paperFont = sharedFallback.fontFamily;
          if (sharedFallback.pageSize) base.paperPageSize = sharedFallback.pageSize;
          if (sharedFallback.form) base.form = sharedFallback.form;
          if (sharedFallback.bilingualLang) base.homeLanguages = [sharedFallback.bilingualLang];
        }
        return base;
      }
      var next = Object.assign(base, parsed);
      if (!next.overrides || typeof next.overrides !== 'object' || Array.isArray(next.overrides)) next.overrides = {};
      if (!Array.isArray(next.homeLanguages)) next.homeLanguages = [];
      next.wsReflection = !!next.wsReflection;
      next.readAloud = false;
      return next;
    } catch (_) {
      return base;
    }
  }

  function currentGenerated() {
    return maze.generateMaze(state.passage, {
      everyN: state.everyN,
      wordlist: wordlist,
      overrides: state.overrides,
    });
  }

  function updatePassageStats() {
    var gen = currentGenerated();
    setText(
      'passage-stats',
      gen.stats.totalWords + ' words total (' + gen.stats.sentenceOneWords + ' in intact sentence 1) \u2192 ' +
      gen.stats.targetCount + ' Maze blanks at every ' + gen.everyN + 'th eligible word.'
    );
    var warnEl = $('passage-length-warn');
    if (warnEl) {
      var isTimedCheck = state.mode === 'probe' && !state.untimed;
      var mins = Math.max(1, Math.min(30, Number(state.timeMin) || 3));
      var risk = isTimedCheck && typeof maze.checkLengthRisk === 'function'
        ? maze.checkLengthRisk(gen.stats.targetCount, mins * 60)
        : null;
      if (risk && risk.short) {
        warnEl.textContent = 'Short for a ' + mins + '-minute check: this passage has ' + gen.stats.targetCount + ' blanks (' + gen.stats.totalWords + ' words). Fast readers may finish before time runs out, which caps their score. Add more text (aim for at least ' + risk.recommendedBlanks + ' blanks, about ' + risk.recommendedWords + '+ words) or pick a shorter clock.';
        warnEl.hidden = false;
      } else {
        warnEl.textContent = '';
        warnEl.hidden = true;
      }
    }
  }

  function updateSupportsSummary() {
    var langs = Array.isArray(state.homeLanguages) ? state.homeLanguages : [];
    var parts = [langs.length ? (langs.length + ' home language' + (langs.length === 1 ? '' : 's')) : 'English only'];
    var glossCount = Object.keys(parseGlossaryText(state.glossaryText)).length;
    if (glossCount) parts.push(glossCount + ' glossary term' + (glossCount === 1 ? '' : 's'));
    if (state.stationMode) parts.push('Station Mode on');
    if (String(state.qrPublicKey || '').trim()) parts.push('Sealed QR on');
    setText('supports-now', parts.join(' | '));
  }

  // Read aloud (practice only, 2026-11-29). The sentences and choice words to look up come from the builder
  // (readAloudTexts, readAloudWords), the same lists the recordings are made from, so the two cannot drift apart.
  // Sentence recordings: packets_vocab_media.js meaningClips (the site's recording store, found by exact text). Word
  // recordings: the Word Sounds word store (clips). Either may be missing; the file then reads what it has.
  function readAloudWanted() {
    return !!state && state.mode === 'practice' && !!state.readAloud;
  }

  // { lists: { texts, words }, clips: { sentences, words } } once the recordings for these lists are here, else null
  // (then() runs when they are).
  function readAloudClips(gen, then) {
    var input = { generated: gen };
    var lists = { texts: maze.readAloudTexts(input), words: maze.readAloudWords(input) };
    var key = JSON.stringify([lists.texts, lists.words]);
    if (raCache.key === key) {
      if (raCache.clips) return { lists: lists, clips: raCache.clips };
      if (typeof then === 'function') raCache.waiters.push(then);
      return null;
    }
    var mine = raCache = { key: key, clips: null, waiters: typeof then === 'function' ? [then] : [] };
    var media = window.AlloVocabMedia || null;
    var gotSentences = media && typeof media.meaningClips === 'function' && lists.texts.length
      ? Promise.resolve().then(function () { return media.meaningClips(lists.texts); }).then(function (c) { return c || {}; }, function () { return {}; })
      : Promise.resolve({});
    var gotWords = media && typeof media.clips === 'function' && lists.words.length
      ? Promise.resolve().then(function () { return media.clips(lists.words, loader); }).then(function (c) { return c || {}; }, function () { return {}; })
      : Promise.resolve({});
    Promise.all([gotSentences, gotWords]).then(function (both) {
      mine.clips = { sentences: both[0], words: both[1] };
      var waiting = mine.waiters;
      mine.waiters = [];
      if (raCache !== mine) return;
      waiting.forEach(function (fn) { try { fn(); } catch (_) {} });
    });
    return null;
  }

  function plural(n, one, many) {
    return n + ' ' + (n === 1 ? one : many);
  }

  function readAloudSaid(got) {
    var n = got.lists.texts.length;
    if (!n) return '';
    var have = got.lists.texts.filter(function (t) { return Object.prototype.hasOwnProperty.call(got.clips.sentences, t); }).length;
    var device = 'the voice built into the student\'s device, where it has one';
    if (have === n) return 'Recorded voice for all ' + plural(n, 'sentence', 'sentences') + '.';
    if (!have) return 'No recorded voice for these ' + plural(n, 'sentence', 'sentences') + '. They use ' + device + '.';
    return 'Recorded voice for ' + have + ' of ' + plural(n, 'sentence', 'sentences') + '. The rest use ' + device + '.';
  }

  function drawReadAloudLine() {
    var line = $('read-aloud-said');
    if (!line) return;
    if (!readAloudWanted()) { line.textContent = ''; return; }
    var gen = currentGenerated();
    if (!gen.items.length) { line.textContent = ''; return; }
    var got = readAloudClips(gen, drawReadAloudLine);
    line.textContent = got ? readAloudSaid(got) : 'Looking for recordings of the sentences on this site.';
  }

  function drawBandFilter() {
    var bar = $('passage-band-bar');
    if (!bar) return;
    bar.textContent = '';
    var opts = [];
    if (typeof maze.benchmarkBands === 'function') {
      maze.benchmarkBands().forEach(function (b) {
        var forms = Array.isArray(b.forms) ? b.forms : [];
        var firstForm = forms[0] ? (forms[0].form || String(forms[0])) : '';
        var lastForm = forms.length > 1 && forms[forms.length - 1] ? (forms[forms.length - 1].form || String(forms[forms.length - 1])) : '';
        var formLabel = forms.length > 1 && firstForm && lastForm
          ? ' (Forms ' + firstForm + ' to ' + lastForm + ')'
          : firstForm ? ' (Form ' + firstForm + ')' : '';
        opts.push({ key: b.bandKey, label: b.gradeBand, aria: b.gradeBand + formLabel });
      });
    }
    opts.push({ key: 'all', label: 'All (' + maze.passages().length + ')', aria: 'All readability bands (' + maze.passages().length + ' passages)' });
    opts.forEach(function (opt) {
      var pill = el('button', 'band-pill', opt.label);
      pill.type = 'button';
      pill.setAttribute('data-band-filter', opt.key);
      pill.setAttribute('aria-label', opt.aria);
      pill.setAttribute('aria-pressed', activeBandFilter === opt.key ? 'true' : 'false');
      pill.addEventListener('click', function () {
        activeBandFilter = opt.key;
        drawBandFilter();
        drawPassages();
      });
      bar.appendChild(pill);
    });
  }

  function mountPassageFilter() {
    var host = $('passage-list');
    if (!host || !host.parentNode || $('mz-passage-filter')) return;
    var row = el('div', 'v-quick-row');
    row.id = 'mz-passage-filter-row';
    var inp = document.createElement('input');
    inp.type = 'text';
    inp.id = 'mz-passage-filter';
    inp.maxLength = 50;
    inp.autocomplete = 'off';
    inp.placeholder = 'Search ' + maze.passages().length + ' passages by topic or form (e.g. garden, bridge, solar, Form B) (press /)';
    inp.setAttribute('aria-label', 'Filter Maze starter passages by topic, grade band, or form');
    inp.setAttribute('aria-keyshortcuts', '/');
    var clearBtn = el('button', 'btn btn-text btn-small', 'Clear filter');
    clearBtn.type = 'button';
    clearBtn.id = 'mz-passage-filter-clear';
    clearBtn.setAttribute('data-mz-filter-clear', '1');
    clearBtn.hidden = true;
    var countNote = el('span', 'hint', '');
    countNote.id = 'mz-passage-filter-count';
    countNote.setAttribute('role', 'status');
    countNote.hidden = true;
    inp.addEventListener('input', function () {
      passageFilterQuery = String(inp.value || '').trim();
      drawPassages();
    });
    inp.addEventListener('keydown', function (ev) {
      if (ev && !ev.repeat && !ev.isComposing && ev.keyCode !== 229 && !ev.ctrlKey && !ev.metaKey && !ev.altKey && ev.key === 'Escape' && inp.value) {
        ev.preventDefault();
        inp.value = '';
        passageFilterQuery = '';
        drawPassages();
      }
    });
    clearBtn.addEventListener('click', function () {
      inp.value = '';
      passageFilterQuery = '';
      drawPassages();
      try { inp.focus(); } catch (_) {}
    });
    row.appendChild(inp);
    row.appendChild(clearBtn);
    row.appendChild(countNote);
    host.parentNode.insertBefore(row, host);
    document.addEventListener('keydown', function (ev) {
      if (!ev || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.key !== '/' || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      var t = ev.target;
      var tag = t && t.tagName ? String(t.tagName).toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
      if (t && t.closest && t.closest('[role="dialog"]')) return;
      if (inp.disabled || inp.hidden || (inp.closest && inp.closest('[hidden]'))) return;
      ev.preventDefault();
      if (typeof inp.focus === 'function') inp.focus();
      if (typeof inp.select === 'function') inp.select();
    });
  }

  function foldPassageSearchText(s) {
    var raw = String(s == null ? '' : s);
    try { raw = raw.normalize('NFD').replace(/[\u0300-\u036f\u064B-\u065F\u0670\u0640]/g, ''); } catch (_) {}
    return raw.replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627').replace(/\u0649/g, '\u064A').toLowerCase();
  }

  function passageMatchesQuery(p, qLower) {
    var hay = foldPassageSearchText([p.title, p.summary, p.gradeBand, p.form ? ('Form ' + p.form) : '', p.passage ? String(p.passage).slice(0, 240) : ''].join(' '));
    var needle = foldPassageSearchText(qLower);
    return hay.indexOf(needle) >= 0;
  }

  function drawPassages() {
    var host = $('passage-list');
    if (!host) return;
    mountPassageFilter();
    host.textContent = '';
    var allPassages = maze.passages();
    var bandPool = allPassages.filter(function (p) {
      return activeBandFilter === 'all' || p.bandKey === activeBandFilter;
    });
    var rawQ = String(passageFilterQuery || '').trim();
    var qLower = rawQ.toLowerCase();
    var clearBtn = $('mz-passage-filter-clear');
    var countNote = $('mz-passage-filter-count');
    if (clearBtn) clearBtn.hidden = !qLower;
    var list = bandPool;
    if (qLower) {
      var inBand = bandPool.filter(function (p) { return passageMatchesQuery(p, qLower); });
      if (inBand.length || activeBandFilter === 'all') {
        list = inBand;
        if (countNote) {
          countNote.textContent = list.length
            ? ('Showing ' + list.length + ' of ' + bandPool.length + (activeBandFilter === 'all' ? ' passages.' : (' passages in ' + activeBandFilter + '.')))
            : ('No passages match "' + rawQ + '" across all ' + allPassages.length + '.');
          countNote.hidden = false;
        }
      } else {
        var acrossAll = allPassages.filter(function (p) { return passageMatchesQuery(p, qLower); });
        list = acrossAll;
        if (countNote) {
          countNote.textContent = acrossAll.length
            ? ('No matches in ' + activeBandFilter + '; showing ' + acrossAll.length + ' across all ' + allPassages.length + ' passages.')
            : ('No passages match "' + rawQ + '" across all ' + allPassages.length + '.');
          countNote.hidden = false;
        }
      }
    } else if (countNote) {
      countNote.textContent = '';
      countNote.hidden = true;
    }
    if (!list.length && !window.AlloPacketPicker) {
      host.appendChild(el('p', 'hint', 'No starter passages match "' + rawQ + '". Clear the filter to browse all ' + allPassages.length + ' passages.'));
    }
    list.forEach(function (p) {
      var btn = el('button', 'template-card');
      btn.type = 'button';
      btn.setAttribute('data-passage-id', p.id);
      btn.setAttribute('aria-pressed', state.passageId === p.id ? 'true' : 'false');
      var tags = el('span', 'template-tags');
      tags.appendChild(el('span', 'template-tag', p.gradeBand));
      if (p.form) tags.appendChild(el('span', 'template-form-tag', 'Form ' + p.form));
      btn.appendChild(tags);
      btn.appendChild(el('span', 'template-name', p.title));
      btn.appendChild(el('span', 'template-summary', p.summary));
      btn.addEventListener('click', function () {
        state.passageId = p.id;
        state.title = p.title;
        state.passage = p.passage;
        state.everyN = p.everyN || maze.DEFAULT_EVERY_N;
        if (p.form) state.form = p.form;
        state.overrides = {};
        activeBlankIdx = -1;
        remember();
        drawStep1();
        announce('Loaded ' + p.gradeBand + ' Form ' + (p.form || 'A') + ': ' + p.title + '.');
      });
      host.appendChild(btn);
    });
    if (window.AlloPacketPicker) {
      var current = allPassages.find(function (p) { return p.id === state.passageId; });
      window.AlloPacketPicker(host, {
        singular: 'passage', plural: 'passages', title: current ? current.title : 'Your own passage',
        note: (current ? current.gradeBand + ' · ' : '') + (state.passage.trim() ? state.passage.trim().split(/\s+/).length : 0) + ' words',
        next: 'Review blanks and supports', edit: 'Edit or paste a passage', editor: 'f-passage',
        options: state.mode === 'probe' ? 'Timer, warm-up and check settings' : 'Reading support'
      });
    }
  }

  var MAZE_QUICK_RECIPES = [
    { id: 'g23-check', label: 'Gr 2\u20133 3-Min Check', passageId: 'g2_3_pond_helpers', mode: 'probe', untimed: false, timeMin: 3, warmup: true, sub: 'Check mode, 3 minutes, Form A, a Grades 2\u20133 passage.' },
    { id: 'g45-check', label: 'Gr 4\u20135 3-Min Check', passageId: 'g4_5_monarch_journey', mode: 'probe', untimed: false, timeMin: 3, warmup: true, sub: 'Check mode, 3 minutes, Form A, a Grades 4\u20135 passage.' },
    { id: 'untimed-practice', label: 'Untimed Context-Clue Practice', passageId: 'g2_3_garden_pollinators', mode: 'practice', untimed: true, timeMin: 3, warmup: true, sub: 'Practice mode with feedback, no clock, warm-up on.' },
    { id: 'el-glossary', label: 'EL Bilingual Glossary Practice', passageId: 'g2_3_rain_snails', mode: 'practice', untimed: true, timeMin: 3, warmup: true, glossary: true, sub: 'Untimed practice with the Spanish and Arabic reading glossary pre-filled.' }
  ];

  function mountMazeQuickRecipes() {
    var step1 = $('step-1');
    if (!step1 || $('maze-quick-recipes') || !maze || typeof maze.passages !== 'function') return;
    var anchor = step1.querySelector('.block');
    var all = maze.passages();
    var wrap = el('div', 'quick-classroom-recipes maze-quick-recipes');
    wrap.id = 'maze-quick-recipes';
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', 'Quick-start classroom recipes');
    wrap.appendChild(el('span', 'quick-classroom-recipes-head', 'Quick-start classroom recipes'));
    var row = el('div', 'quick-classroom-recipes-row');
    var status = el('p', 'hint quick-classroom-recipes-status');
    status.id = 'maze-quick-recipes-status';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    var btns = [];
    MAZE_QUICK_RECIPES.forEach(function (rec) {
      var p = all.filter(function (x) { return x.id === rec.passageId; })[0];
      if (!p) return;
      var btn = el('button', 'btn btn-small', rec.label);
      btn.type = 'button';
      btn.setAttribute('data-maze-recipe', rec.id);
      btn.setAttribute('aria-pressed', 'false');
      btn.title = rec.sub;
      btn.addEventListener('click', function () {
        state.passageId = p.id;
        state.title = p.title;
        state.passage = p.passage;
        state.everyN = p.everyN || maze.DEFAULT_EVERY_N;
        state.form = 'Form ' + (p.form || 'A');
        state.overrides = {};
        activeBlankIdx = -1;
        state.mode = rec.mode;
        state.untimed = !!rec.untimed;
        state.timeMin = rec.timeMin;
        state.includeWarmup = rec.warmup !== false;
        if (rec.glossary) {
          state.homeLanguages = ['es', 'ar'];
          state.glossaryText = formatGlossaryText(MAZE_PRACTICE_GLOSSARY);
        }
        remember();
        drawStep1();
        if ($('f-glossary')) $('f-glossary').value = state.glossaryText || '';
        if (rec.glossary) { try { drawBilingualPills(); updateSupportsSummary(); } catch (_) {} }
        btns.forEach(function (other) { other.setAttribute('aria-pressed', String(other === btn)); });
        var msg = 'Loaded recipe: ' + rec.label + '. ' + rec.sub + ' Press Next to review the blanks.';
        status.textContent = msg;
        announce(msg);
      });
      btns.push(btn);
      row.appendChild(btn);
    });
    if (!btns.length) return;
    wrap.appendChild(row);
    wrap.appendChild(status);
    if (anchor) step1.insertBefore(wrap, anchor);
    else step1.appendChild(wrap);
  }

  function drawStep1() {
    mountMazeQuickRecipes();
    drawBandFilter();
    drawPassages();
    $('f-passage').value = state.passage || '';
    var radios = document.querySelectorAll('input[name="mode"]');
    for (var i = 0; i < radios.length; i++) {
      radios[i].checked = radios[i].value === state.mode;
    }
    var isProbe = state.mode === 'probe';
    var heading = document.querySelector('main h1');
    if (heading) {
      heading.textContent = isProbe ? 'Make a Maze reading check' : 'Make Maze reading practice';
      document.title = document.title.replace(/Make (?:a Maze reading check|Maze reading practice)$/, heading.textContent);
    }
    var paperTitle = document.querySelector('#paper-maze-fold > summary');
    if (paperTitle) paperTitle.textContent = isProbe ? 'Print paper check & answer key' : 'Print practice & answer key';
    setText('print-paper-maze', isProbe ? 'Print paper check' : 'Print practice sheet');
    if ($('print-maze-di-script') && isProbe) $('print-maze-di-script').hidden = true;
    if ($('maze-practice-extras') && isProbe) $('maze-practice-extras').hidden = true;
    if ($('maze-preteach-links') && isProbe) $('maze-preteach-links').hidden = true;
    $('check-opts').hidden = !isProbe;
    if ($('practice-opts')) $('practice-opts').hidden = isProbe;
    if ($('f-read-aloud')) $('f-read-aloud').checked = !isProbe && !!state.readAloud;
    drawReadAloudLine();
    $('f-form').value = state.form || 'Form A';
    syncPaperFormSelect($('f-paper-form'), state.form);
    $('f-time-min').value = String(state.timeMin || 3);
    $('f-time-min').disabled = !!state.untimed;
    $('f-untimed').checked = !!state.untimed;
    $('f-warmup').checked = state.includeWarmup !== false;
    if ($('f-discontinue-3')) $('f-discontinue-3').checked = !!state.discontinueAfter3Errors;
    syncStarterGlossaryButton();
    updatePassageStats();
  }

  function drawBilingualPills() {
    var host = $('bilingual-langs');
    if (!host || !bilingualMod || !bilingualMod.LANGUAGES) return;
    var codes = Array.isArray(bilingualMod.ALL_LANGUAGES) ? bilingualMod.ALL_LANGUAGES : (Array.isArray(bilingualMod.SUPPORTED_LANGUAGES) ? bilingualMod.SUPPORTED_LANGUAGES : Object.keys(bilingualMod.LANGUAGES));
    host.textContent = '';
    codes.forEach(function (code) {
      var lang = (typeof bilingualMod.getLanguagePack === 'function' ? bilingualMod.getLanguagePack(code) : null) || bilingualMod.LANGUAGES[code];
      if (!lang) return;
      var on = state.homeLanguages.indexOf(lang.code) >= 0;
      var lbl = el('label', 'pill' + (on ? ' is-on' : ''));
      var cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.value = lang.code;
      cb.checked = on;
      cb.setAttribute('data-lang-code', lang.code);
      cb.addEventListener('change', function () {
        var idx = state.homeLanguages.indexOf(lang.code);
        if (cb.checked && idx < 0) state.homeLanguages.push(lang.code);
        else if (!cb.checked && idx >= 0) state.homeLanguages.splice(idx, 1);
        lbl.className = 'pill' + (cb.checked ? ' is-on' : '');
        remember();
        updateSupportsSummary();
        if (typeof bilingualMod.renderBilingualPreview === 'function') bilingualMod.renderBilingualPreview(document, host, state.homeLanguages, { allLanguages: true });
        if (built) drawPaperSheet(currentGenerated(), built);
      });
      lbl.appendChild(cb);
      lbl.appendChild(el('span', 'pill-name', lang.nativeName));
      lbl.appendChild(el('span', 'pill-ex', lang.name + (lang.dir === 'rtl' ? ' (RTL)' : '')));
      host.appendChild(lbl);
    });
    if (typeof bilingualMod.renderBilingualPreview === 'function') bilingualMod.renderBilingualPreview(document, host, state.homeLanguages, { allLanguages: true });
  }

  function drawStep2PreviewAndTargets() {
    var gen = currentGenerated();
    setText(
      'maze-summary-note',
      gen.items.length + ' Maze blanks ready (every ' + gen.everyN + 'th eligible word; first sentence intact).'
    );

    // 1. Live inline preview with clickable blank pills
    var prevHost = $('maze-preview');
    prevHost.textContent = '';
    if (!gen.items.length) {
      prevHost.appendChild(el('p', 'hint', 'Add at least two sentences in Step 1 to preview Maze blanks.'));
    } else {
      gen.items.forEach(function (it, idx) {
        if (it.before) prevHost.appendChild(document.createTextNode(it.before));
        var pill = el('button', 'maze-pill', '#' + it.blankNum + ' [' + it.choices.join(' / ') + ']');
        pill.type = 'button';
        pill.setAttribute('data-preview-blank', String(idx));
        pill.addEventListener('click', function () {
          activeBlankIdx = idx;
          var targetInput = $('mz-edit-' + idx + '-0');
          highlightActiveRow();
          if (targetInput && typeof targetInput.focus === 'function') {
            targetInput.focus();
            scrollIntoViewRespectingMotion(targetInput, { block: 'nearest' });
          }
        });
        prevHost.appendChild(pill);
        if (idx === gen.items.length - 1 && it.after) {
          prevHost.appendChild(document.createTextNode(it.after));
        }
      });
    }

    // 2. Editable choice rows for each target blank
    var tgtHost = $('maze-targets');
    tgtHost.textContent = '';
    gen.items.forEach(function (it, idx) {
      var ansLow = String(it.answer || '').toLowerCase();
      var distractors = it.choices.filter(function (c) { return c.toLowerCase() !== ansLow; });
      while (distractors.length < 2) distractors.push('');
      var answerPos = it.choices.findIndex(function (c) { return c.toLowerCase() === ansLow; });
      if (answerPos < 0) answerPos = 0;

      var row = el('div', 'maze-target-row' + (activeBlankIdx === idx ? ' is-active' : ''));
      row.setAttribute('data-target-row', String(idx));

      var rawBefore = String(it.before || '').replace(/\s+/g, ' ').trim();
      var rawAfter = String(it.after || '').replace(/\s+/g, ' ').trim();
      var beforePart = rawBefore.length > 40 ? '\u2026 ' + rawBefore.slice(-40).replace(/^\S*\s+/, '') : rawBefore;
      var afterPart = rawAfter.length > 40 ? rawAfter.slice(0, 40).replace(/\s+\S*$/, '') + ' \u2026' : rawAfter;
      var ctxSnippet = (beforePart + ' [___] ' + afterPart).replace(/\s+/g, ' ').trim();
      var head = el('p', 'maze-target-head');
      head.appendChild(el('strong', '', 'Blank #' + it.blankNum + ': '));
      head.appendChild(document.createTextNode(ctxSnippet));
      row.appendChild(head);

      var inputsWrap = el('div', 'maze-target-inputs');
      var vals = [it.answer, distractors[0], distractors[1]];
      var fieldLabels = ['Correct word', 'Distractor 1', 'Distractor 2'];

      var commitRow = function () {
        var c0 = String(($('mz-edit-' + idx + '-0') || {}).value || '').trim();
        var c1 = String(($('mz-edit-' + idx + '-1') || {}).value || '').trim();
        var c2 = String(($('mz-edit-' + idx + '-2') || {}).value || '').trim();
        var rowErr = '';
        if (!c0 || !c1 || !c2) {
          rowErr = 'Blank #' + it.blankNum + ' needs all 3 words filled in.';
        } else {
          var uniq = [c0.toLowerCase(), c1.toLowerCase(), c2.toLowerCase()];
          if (uniq[0] === uniq[1] || uniq[0] === uniq[2] || uniq[1] === uniq[2]) {
            rowErr = 'Blank #' + it.blankNum + ' needs 3 distinct words.';
          }
        }
        if (rowErr) {
          setText('step-2-problem', rowErr);
          return;
        }
        var ordered = [c1, c2];
        ordered.splice(answerPos, 0, c0);
        state.overrides[idx] = { choices: ordered, answer: c0 };
        remember();
        var pill = prevHost.querySelector('[data-preview-blank="' + idx + '"]');
        if (pill) pill.textContent = '#' + it.blankNum + ' [' + ordered.join(' / ') + ']';
        setText('step-2-problem', validateTargetInputs());
      };

      fieldLabels.forEach(function (lblText, fi) {
        var f = el('div', 'field');
        var id = 'mz-edit-' + idx + '-' + fi;
        var lbl = el('label', '', lblText + ' (blank ' + it.blankNum + ')');
        lbl.setAttribute('for', id);
        var inp = document.createElement('input');
        inp.type = 'text';
        inp.id = id;
        inp.maxLength = 36;
        inp.autocomplete = 'off';
        inp.value = vals[fi];
        inp.setAttribute('data-mz-edit-blank', String(idx));
        inp.setAttribute('data-mz-edit-slot', String(fi));
        inp.addEventListener('input', commitRow);
        f.appendChild(lbl);
        f.appendChild(inp);
        inputsWrap.appendChild(f);
      });

      row.appendChild(inputsWrap);
      tgtHost.appendChild(row);
    });
    syncMazeCvdCues();
  }

  function highlightActiveRow() {
    var rows = document.querySelectorAll('#maze-targets .maze-target-row');
    for (var i = 0; i < rows.length; i++) {
      rows[i].className = 'maze-target-row' + (Number(rows[i].getAttribute('data-target-row')) === activeBlankIdx ? ' is-active' : '');
    }
    syncMazeCvdCues();
  }

  function syncStarterGlossaryButton() {
    if (!window.AlloPacketHandoff || typeof window.AlloPacketHandoff.mountStarterGlossaryButton !== 'function') return;
    window.AlloPacketHandoff.mountStarterGlossaryButton($('f-glossary'), {
      buttonId: 'mz-load-starter-glossary',
      getLabel: function (n) { return 'Load reading glossary (' + n + ' terms)'; },
      getGlossary: function () {
        return state && state.mode === 'practice' ? MAZE_PRACTICE_GLOSSARY : null;
      },
      getSelectedLanguages: function () {
        return state && Array.isArray(state.homeLanguages) ? state.homeLanguages : [];
      },
      onLoad: function (_picked, codes, formatted, count) {
        state.glossaryText = formatted;
        if (!state.homeLanguages.length && codes.length) {
          codes.forEach(function (c) {
            if (state.homeLanguages.indexOf(c) < 0) state.homeLanguages.push(c);
          });
        }
        remember();
        drawBilingualPills();
        updateSupportsSummary();
        announce('Loaded ' + count + ' reading glossary terms.');
      },
    });
  }

  function drawStep2() {
    $('f-every-n').value = String(state.everyN || maze.DEFAULT_EVERY_N);
    $('f-glossary').value = state.glossaryText || '';
    if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountGlossaryEditor === 'function') window.AlloPacketHandoff.mountGlossaryEditor($('f-glossary'));
    syncStarterGlossaryButton();
    $('f-station-mode').checked = !!state.stationMode;
    $('f-qr-key').value = state.qrPublicKey || '';
    if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountQrKeyHelper === 'function') window.AlloPacketHandoff.mountQrKeyHelper($('f-qr-key'), { qrCrypto: window.AlloPacketQrCrypto });
    drawBilingualPills();
    updateSupportsSummary();
    drawStep2PreviewAndTargets();
  }

  function validateStep1() {
    var gen = currentGenerated();
    if (!String(state.passage || '').trim()) return 'Enter or select a reading passage first.';
    if (gen.items.length < 2) return 'The passage needs at least two sentences with enough words to create 2 or more Maze blanks.';
    var tc = String(($('f-teacher-code') && $('f-teacher-code').value) || '').trim();
    if (state.mode === 'probe' && tc && (tc.length < 4 || tc.length > 64)) {
      return 'The teacher code must be 4 to 64 characters (or leave it empty).';
    }
    return '';
  }

  function validateTargetInputs() {
    var rows = document.querySelectorAll('#maze-targets [data-target-row]');
    for (var i = 0; i < rows.length; i++) {
      var idx = Number(rows[i].getAttribute('data-target-row'));
      var c0 = String(($('mz-edit-' + idx + '-0') || {}).value || '').trim();
      var c1 = String(($('mz-edit-' + idx + '-1') || {}).value || '').trim();
      var c2 = String(($('mz-edit-' + idx + '-2') || {}).value || '').trim();
      if (!c0 || !c1 || !c2) {
        return 'Blank #' + (idx + 1) + ' needs all 3 words filled in.';
      }
      var uniq = [c0.toLowerCase(), c1.toLowerCase(), c2.toLowerCase()];
      if (uniq[0] === uniq[1] || uniq[0] === uniq[2] || uniq[1] === uniq[2]) {
        return 'Blank #' + (idx + 1) + ' needs 3 distinct words.';
      }
    }
    return '';
  }

  function validateStep2() {
    var p1 = validateStep1();
    if (p1) return p1;
    var targetsErr = validateTargetInputs();
    if (targetsErr) return targetsErr;
    var qrKey = String(state.qrPublicKey || '').trim();
    if (qrKey && window.AlloPacketQrCrypto && !window.AlloPacketQrCrypto.parsePublicKey(qrKey)) {
      return 'That Sealed QR key is not valid. Leave it blank, or turn on Show QR code at end in the last step and pick a QR password.';
    }
    return '';
  }

  function resetPreview() {
    if (previewUrl) { try { URL.revokeObjectURL(previewUrl); } catch (_) {} previewUrl = ''; }
    if (previewSession && typeof previewSession.stop === 'function') {
      try { previewSession.stop(); } catch (_) {}
    }
    previewSession = null;
  }

  function batchList() {
    var seen = Object.create(null);
    var out = { names: [], twice: [], over: 0 };
    var raw = String(($('f-batch-names') && $('f-batch-names').value) || '').replace(/^\uFEFF/, '');
    raw.split(/\r?\n/).forEach(function (line) {
      var trimmed = line.trim();
      if (!trimmed) return;
      var name = maze.codeName(trimmed);
      if (!name) return;
      var key = name.toLowerCase();
      if (seen[key]) { if (out.twice.indexOf(name) < 0) out.twice.push(name); return; }
      seen[key] = true;
      if (out.names.length >= MAX_STUDENTS) { out.over++; return; }
      out.names.push(name);
    });
    return out;
  }

  function drawBatch() {
    var list = batchList();
    var n = list.names.length;
    var btn = $('batch-make');
    var parts = [];
    if (n === 0) {
      parts.push('Leave empty so each student types a code name at the start.');
      if (btn) btn.hidden = true;
    } else if (n === 1) {
      parts.push('Using ' + list.names[0] + ' in the file above. Add another line to save a .zip.');
      if (btn) btn.hidden = true;
    } else {
      parts.push(n + ' files ready' + (built ? ', about ' + fileSize(n * built.bytes) + ' total.' : '.'));
      if (btn) { btn.hidden = false; btn.textContent = 'Save .zip for ' + n + ' students'; }
    }
    if (list.over) parts.push('Not used: ' + list.over + ' extra names (max ' + MAX_STUDENTS + ').');
    if (list.twice.length) parts.push('Listed more than once, used once: ' + list.twice.join(', ') + '.');
    setText('batch-said', parts.join(' '));
  }

  function buildNow() {
    resetPreview();
    built = null;
    builtLearner = '';
    $('build-problem').hidden = true;
    $('summary').hidden = true;
    $('save').hidden = true;
    $('try').hidden = true;
    if ($('download-docx')) $('download-docx').hidden = true;
    if ($('download-bundle')) $('download-bundle').hidden = true;
    if ($('btn-maze-read-along')) $('btn-maze-read-along').hidden = true;
    if ($('btn-maze-family-slip')) $('btn-maze-family-slip').hidden = true;
    if ($('maze-practice-extras')) $('maze-practice-extras').hidden = true;
    setText('maze-practice-status', '');
    if ($('print-maze-di-script')) $('print-maze-di-script').hidden = true;
    if ($('maze-preteach-links')) $('maze-preteach-links').hidden = true;
    $('after-save').hidden = true;
    $('making').hidden = false;
    setText('making-line', 'Building the Maze file in this browser tab...');

    try {
      var runAt = ++buildRun;
      var gen = currentGenerated();
      var readAloud;
      if (readAloudWanted()) {
        var got = readAloudClips(gen, function () { if (step === 3 && runAt === buildRun) buildNow(); });
        if (!got) {
          setText('making-line', 'Getting the recordings for read aloud from this site...');
          return;
        }
        readAloud = { sentences: got.clips.sentences, words: got.clips.words };
      }
      var list = batchList();
      var singleCode = list.names.length === 1 ? list.names[0] : '';
      var teacherCode = String(($('f-teacher-code') && $('f-teacher-code').value) || '').trim();
      var gloss = parseGlossaryText(state.glossaryText);
      var mins = Math.max(1, Math.min(30, Number(state.timeMin) || 3));
      var res = maze.buildMazePacket({
        title: state.title || 'Maze Reading Check',
        passage: state.passage,
        generated: gen,
        everyN: state.everyN,
        mode: state.mode,
        form: state.form || 'Form A',
        timeLimitS: state.untimed ? null : mins * 60,
        untimed: !!state.untimed,
        includeWarmup: state.includeWarmup !== false,
        discontinueAfter3Errors: !!state.discontinueAfter3Errors,
        teacherCode: state.mode === 'probe' && teacherCode ? teacherCode : undefined,
        homeLanguages: state.homeLanguages.length ? state.homeLanguages : undefined,
        bilingualGlossary: state.mode !== 'probe' && Object.keys(gloss).length ? gloss : undefined,
        stationMode: !!state.stationMode,
        qrPublicKey: String(state.qrPublicKey || '').trim() || undefined,
        learner: singleCode,
        loader: loader,
        stationBilingual: bilingualMod,
        qrCrypto: window.AlloPacketQrCrypto,
        readAloud: readAloud,
        // 2026-11-29: a Maze check gets "Hear the directions" when packets_check_directions.js holds its lines.
        directions: state.mode === 'probe' ? (window.AlloPacketCheckDirections || null) : null,
      });

      built = res;
      builtLearner = singleCode;
      $('making').hidden = true;
      $('summary').hidden = false;
      $('save').hidden = false;
      $('try').hidden = false;
      var actionsRow = $('save') && $('save').parentNode;
      if (actionsRow && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountAddToPlaylistButton === 'function') {
        var plBtn = window.AlloPacketHandoff.mountAddToPlaylistButton(actionsRow, function () {
          return built && built.html ? { name: built.name || 'maze-packet.html', bytes: built.html } : null;
        }, {
          onError: function (err) {
            setText('build-problem-text', String((err && err.message) || err));
            if ($('build-problem')) $('build-problem').hidden = false;
          },
        });
        if (plBtn) plBtn.hidden = false;
      }
      if (actionsRow && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderReadinessBar === 'function') {
        var readyMode = res.mode === 'probe'
          ? (state.untimed ? 'Check \u00b7 Untimed' : ('Check \u00b7 ' + mins + ' min'))
          : 'Practice';
        var readyGlossCount = res.mode === 'probe' ? 0 : Object.keys(gloss).length;
        window.AlloPacketHandoff.renderReadinessBar(actionsRow, {
          bytes: res.bytes,
          homeLanguages: state.homeLanguages,
          stationMode: !!state.stationMode,
          qrSealed: !!String(state.qrPublicKey || '').trim(),
          extra: res.itemCount + (res.itemCount === 1 ? ' blank' : ' blanks') + ' \u00b7 ' + readyMode
            + (readyGlossCount ? (' \u00b7 ' + readyGlossCount + (readyGlossCount === 1 ? ' glossary term' : ' glossary terms')) : ''),
        });
      }

      var timingText = res.mode === 'probe'
        ? (state.untimed ? 'Untimed accommodation' : (mins + '-minute countdown'))
        : 'Untimed practice';
      var sizeText = fileSize(res.bytes);
      if (res.readAloud && res.readAloud.clipBytes > 0) sizeText += '; the read-aloud recordings are ' + fileSize(res.readAloud.clipBytes) + ' of it';
      setText('summary-facts', res.name + ' (' + sizeText + ') — ' + res.itemCount + ' Maze blanks, ' + timingText + '.');
      sizeWarning(res.bytes);
      setText('making-said', 'The file is ready: ' + res.name);

      var rows = $('summary-rows');
      rows.textContent = '';
      var addRow = function (k, v) {
        rows.appendChild(el('dt', '', k));
        rows.appendChild(el('dd', '', v));
      };
      addRow('Mode', res.mode === 'probe' ? 'CBM-Maze Check (' + (state.form || 'Form A') + ')' : 'Maze Practice (feedback and retry)');
      addRow('Timing', timingText);
      if (res.readAloud) {
        var ra = res.readAloud;
        addRow('Read aloud', 'On. Recorded voice for ' + ra.recorded + ' of ' + plural(ra.sentences, 'sentence', 'sentences') + ' and ' + ra.wordsRecorded + ' of ' + plural(ra.words, 'choice word', 'choice words') + '.'
          + (ra.deviceVoice ? ' The other sentences use the voice built into the student\'s device, where it has one.' : ''));
      }
      addRow('Maze blanks', res.itemCount + ' blanks (every ' + state.everyN + 'th eligible word; first sentence intact)');
      if (res.warmupCount) addRow('Warm-up', res.warmupCount + ' practice items before the clock');
      if (res.mode === 'probe' && state.discontinueAfter3Errors) {
        addRow('3-error flag', 'Flag 3 consecutive errors (optional caution flag; non-destructive)');
      }
      addRow('Scoring', 'measure: maze_correct_3m | net = max(0, correct - incorrect) | early-finish proration (>=20s)');
      addRow('Home languages', state.homeLanguages.length ? state.homeLanguages.join(', ') : 'English only');
      addRow('Station Mode', state.stationMode ? 'On (shared-device kiosk reset)' : 'Off');
      addRow('Sealed QR', String(state.qrPublicKey || '').trim() ? 'Enabled' : 'Off');
      addRow('Network access', 'None (connect-src none)');
      if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountSummaryCopyButton === 'function') {
        window.AlloPacketHandoff.mountSummaryCopyButton(rows, {
          id: 'mz-copy-summary',
          announce: announce,
          getText: function () {
            var langs = Array.isArray(state.homeLanguages) && state.homeLanguages.length ? state.homeLanguages.join(', ').toUpperCase() : 'English only';
            var lines = [
              'AlloFlow CBM-Maze \u2014 ' + (state.title || 'CBM-Maze Passage'),
              'Mode: ' + (res.mode === 'probe' ? ('CBM-Maze Check (' + (state.form || 'Form A') + ')') : 'Maze Practice (feedback and retry)') + ' \u00b7 ' + res.itemCount + (res.itemCount === 1 ? ' blank' : ' blanks') + ' \u00b7 ' + timingText,
            ];
            if (res.readAloud) {
              lines.push('Read aloud: On (' + res.readAloud.recorded + ' of ' + res.readAloud.sentences + ' sentences recorded)');
            }
            if (res.mode === 'probe') {
              lines.push('Check integrity: hints, worked examples, and bilingual glossary omitted in Check mode.');
            } else {
              lines.push('Practice scaffolds: optional worked-example toggle and context hints included.');
            }
            lines.push('File: ' + (res.name || 'maze-packet.html') + ' (' + fileSize(res.bytes) + ')');
            var glossN = res.mode !== 'probe' ? Object.keys(parseGlossaryText(state.glossaryText)).length : 0;
            lines.push('Home languages: ' + langs + (glossN ? (' \u00b7 Glossary: ' + glossN + (glossN === 1 ? ' term' : ' terms')) : '') + ' \u00b7 Station Mode: ' + (state.stationMode ? 'On' : 'Off') + ' \u00b7 Sealed QR: ' + (String(state.qrPublicKey || '').trim() ? 'Enabled' : 'Off'));
            lines.push('Runs offline with zero AI and zero network connections.');
            return lines.join('\n');
          },
        });
      }

      if (typeof Blob === 'function' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
        previewUrl = URL.createObjectURL(new Blob([res.html], { type: 'text/html;charset=utf-8' }));
        $('try').setAttribute('href', TRY_PAGE + '#' + previewUrl);
        if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.hostPreview === 'function') {
          previewSession = window.AlloPacketHandoff.hostPreview({ url: previewUrl, html: res.html });
        }
      } else {
        $('try').setAttribute('href', TRY_PAGE);
      }
      drawBatch();
      drawPaperSheet(gen, res);
      openPendingMazeScript();
    } catch (err) {
      $('making').hidden = true;
      buildProblem(err);
    }
  }

  var WS_CSP = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'";
  var WS_PRINT_FONTS = {
    arial: { id: 'arial', label: 'Arial (Default)', css: 'Arial, Helvetica, sans-serif', docx: 'Arial' },
    lexend: { id: 'lexend', label: 'Lexend', css: 'Lexend, "Atkinson Hyperlegible", Verdana, sans-serif', docx: 'Lexend' },
    atkinson: { id: 'atkinson', label: 'Atkinson Hyperlegible', css: '"Atkinson Hyperlegible", Verdana, sans-serif', docx: 'Atkinson Hyperlegible' },
    opendyslexic: { id: 'opendyslexic', label: 'OpenDyslexic', css: 'OpenDyslexic, "Comic Sans MS", Arial, sans-serif', docx: 'OpenDyslexic' },
    andika: { id: 'andika', label: 'Andika (SIL)', css: 'Andika, Verdana, sans-serif', docx: 'Andika' }
  };
  var WS_BILINGUAL_CODES = ['es', 'fr', 'zh', 'ar', 'vi', 'pt', 'so', 'ht', 'sw', 'fa', 'ln', 'rw', 'rn', 'ps', 'uk', 'ru', 'hi', 'bn', 'ur', 'ne', 'ko', 'tl'];
  var WS_BILINGUAL_FALLBACK = {
    es: { code: 'es', name: 'Spanish', nativeName: 'Espa\u00f1ol', dir: 'ltr', directionsHeading: 'Instrucciones (Espa\u00f1ol)', directionsText: 'Lee el pasaje en silencio. En cada grupo entre par\u00e9ntesis, encierra en un c\u00edrculo la palabra que tiene m\u00e1s sentido en la oraci\u00f3n.' },
    fr: { code: 'fr', name: 'French', nativeName: 'Fran\u00e7ais', dir: 'ltr', directionsHeading: 'Consignes (Fran\u00e7ais)', directionsText: 'Lis le passage en silence. Pour chaque groupe entre parenth\u00e8ses, entoure le mot qui a le plus de sens dans la phrase.' },
    zh: { code: 'zh', name: 'Simplified Chinese', nativeName: '\u7b80\u4f53\u4e2d\u6587', dir: 'ltr', directionsHeading: '\u7ec3\u4e60\u8bf4\u660e\uff08\u7b80\u4f53\u4e2d\u6587\uff09', directionsText: '\u8bf7\u9ed8\u8bfb\u77ed\u6587\u3002\u5728\u6bcf\u4e2a\u62ec\u53f7\u8bcd\u7ec4\u4e2d\uff0c\u5708\u51fa\u6700\u7b26\u5408\u53e5\u610f\u7684\u4e00\u4e2a\u8bcd\u3002' },
    ar: { code: 'ar', name: 'Arabic', nativeName: '\u0627\u0644\u0639\u0631\u0628\u064a\u0629', dir: 'rtl', directionsHeading: '\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)', directionsText: '\u0627\u0642\u0631\u0623 \u0627\u0644\u0646\u0635 \u0628\u0647\u062f\u0648\u0621. \u0641\u064a \u0643\u0644 \u0645\u062c\u0645\u0648\u0639\u0629 \u0628\u064a\u0646 \u0642\u0648\u0633\u064a\u0646\u060c \u0636\u0639 \u062f\u0627\u0626\u0631\u0629 \u062d\u0648\u0644 \u0627\u0644\u0643\u0644\u0645\u0629 \u0627\u0644\u0623\u0646\u0633\u0628 \u0644\u0645\u0639\u0646\u0649 \u0627\u0644\u062c\u0645\u0644\u0629.' },
    vi: { code: 'vi', name: 'Vietnamese', nativeName: 'Ti\u1ebfng Vi\u1ec7t', dir: 'ltr', directionsHeading: 'H\u01b0\u1edbng d\u1eabn (Ti\u1ebfng Vi\u1ec7t)', directionsText: 'H\u00e3y \u0111\u1ecdc th\u1ea7m \u0111o\u1ea1n v\u0103n. \u1ede m\u1ed7i nh\u00f3m t\u1eeb trong ngo\u1eb7c, khoanh tr\u00f2n m\u1ed9t t\u1eeb ph\u00f9 h\u1ee3p nh\u1ea5t v\u1edbi ngh\u0129a c\u1ee7a c\u00e2u.' },
    pt: { code: 'pt', name: 'Portuguese', nativeName: 'Portugu\u00eas', dir: 'ltr', directionsHeading: 'Instru\u00e7\u00f5es (Portugu\u00eas)', directionsText: 'Leia o texto em sil\u00eancio. Em cada grupo entre par\u00eanteses, circule a palavra que faz mais sentido na frase.' },
    so: { code: 'so', name: 'Somali', nativeName: 'Soomaali', dir: 'ltr', directionsHeading: 'Tilmaamaha (Soomaali)', directionsText: 'Aamusnaan u akhri qoraalka. Koox kasta oo qaanso ku jirta, goobo geli erayga ugu macnaha habboon jumladda.' },
    ht: { code: 'ht', name: 'Haitian Creole', nativeName: 'Krey\u00f2l Ayisyen', dir: 'ltr', directionsHeading: 'Enstriksyon (Krey\u00f2l Ayisyen)', directionsText: 'Li pasaj la an silans. Nan chak gwoup ki nan parant\u00e8z, f\u00e8 yon s\u00e8k alantou mo ki gen plis sans nan fraz la.' },
    sw: { code: 'sw', name: 'Swahili', nativeName: 'Kiswahili', dir: 'ltr', directionsHeading: 'Maelekezo (Kiswahili)', directionsText: 'Soma kifungu kimyakimya. Katika kila kundi kwenye mabano, zungushia neno linaloleta maana bora zaidi katika sentensi.' },
    fa: { code: 'fa', name: 'Farsi / Dari', nativeName: '\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc', dir: 'rtl', directionsHeading: '\u0631\u0627\u0647\u0646\u0645\u0627 (\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc)', directionsText: '\u0645\u062a\u0646 \u0631\u0627 \u062f\u0631 \u0633\u06a9\u0648\u062a \u0628\u062e\u0648\u0627\u0646\u06cc\u062f. \u062f\u0631 \u0647\u0631 \u06af\u0631\u0648\u0647 \u062f\u0627\u062e\u0644 \u067e\u0631\u0627\u0646\u062a\u0632\u060c \u062f\u0648\u0631 \u0648\u0627\u0698\u0647\u200c\u0627\u06cc \u06a9\u0647 \u0628\u0631\u0627\u06cc \u062c\u0645\u0644\u0647 \u0645\u0646\u0627\u0633\u0628\u200c\u062a\u0631 \u0627\u0633\u062a \u062e\u0637 \u0628\u06a9\u0634\u06cc\u062f.' },
    ln: { code: 'ln', name: 'Lingala', nativeName: 'Ling\u00e1la', dir: 'ltr', directionsHeading: 'Malako (Ling\u00e1la)', directionsText: 'T\u00e1ng\u00e1 lisolo na motema. Na lisanga mokomoko ya maloba oyo ezali na kati ya ( ), sal\u00e1 mol\u0254ng\u0254 zingazinga ya liloba oyo ebongi mal\u00e1mu koleka na fraze.' },
    rw: { code: 'rw', name: 'Kinyarwanda', nativeName: 'Ikinyarwanda', dir: 'ltr', directionsHeading: 'Amabwiriza (Ikinyarwanda)', directionsText: 'Soma umwandiko bucece. Muri buri tsinda ry\'amagambo riri hagati ya ( ), zengurutsa ijambo rijyanye neza n\'interuro kurusha ayandi.' },
    rn: { code: 'rn', name: 'Kirundi', nativeName: 'Ikirundi', dir: 'ltr', directionsHeading: 'Amabwirizwa (Ikirundi)', directionsText: 'Soma igisomwa ucecetse. Mu mugwi w\'amajambo wose uri hagati ya ( ), shira uruziga ku jambo rihuye neza n\'interuro kuruta ayandi.' },
    ps: { code: 'ps', name: 'Pashto', nativeName: '\u067e\u069a\u062a\u0648', dir: 'rtl', directionsHeading: '\u0644\u0627\u0631\u069a\u0648\u0648\u0646\u06d0 (\u067e\u069a\u062a\u0648)', directionsText: '\u0645\u062a\u0646 \u067e\u0647 \u0686\u0648\u067e\u062a\u06cc\u0627 \u0633\u0631\u0647 \u0648\u0644\u0648\u0644\u0626. \u062f \u0642\u0648\u0633\u0648\u0646\u0648 \u067e\u0647 \u0647\u0631\u0647 \u0689\u0644\u0647 \u06a9\u06d0\u060c \u062f \u0647\u063a\u06d0 \u06a9\u0644\u0645\u06d0 \u0634\u0627\u0648\u062e\u0648\u0627 \u06a9\u0693\u06cd \u0648\u06a9\u0627\u0696\u0626 \u0686\u06d0 \u067e\u0647 \u062c\u0645\u0644\u0647 \u06a9\u06d0 \u062a\u0631 \u067c\u0648\u0644\u0648 \u069a\u0647 \u0645\u0639\u0646\u0627 \u0648\u0631\u06a9\u0648\u064a.' },
    uk: { code: 'uk', name: "Ukrainian", nativeName: "Українська", dir: 'ltr', directionsHeading: "Вказівки (Українська)", directionsText: "Прочитай уривок про себе. У кожній групі в дужках обведи слово, яке найкраще підходить за змістом речення." },
    ru: { code: 'ru', name: "Russian", nativeName: "Русский", dir: 'ltr', directionsHeading: "Инструкции (Русский)", directionsText: "Прочитай отрывок про себя. В каждой группе в скобках обведи слово, которое лучше всего подходит по смыслу предложения." },
    hi: { code: 'hi', name: "Hindi", nativeName: "हिन्दी", dir: 'ltr', directionsHeading: "निर्देश (हिन्दी)", directionsText: "अनुच्छेद को मन में पढ़ो। कोष्ठक के हर समूह में उस शब्द पर गोला लगाओ जो वाक्य में सबसे सही बैठता है।" },
    bn: { code: 'bn', name: "Bengali", nativeName: "বাংলা", dir: 'ltr', directionsHeading: "নির্দেশনা (বাংলা)", directionsText: "অনুচ্ছেদটি মনে মনে পড়ো। বন্ধনীর প্রতিটি দলের মধ্যে বাক্যের অর্থের সঙ্গে সবচেয়ে ভালো মেলে এমন শব্দটিতে গোল দাগ দাও।" },
    ur: { code: 'ur', name: "Urdu", nativeName: "اردو", dir: 'rtl', directionsHeading: "ہدایات (اردو)", directionsText: "عبارت کو دل میں پڑھو۔ قوسین کے ہر گروپ میں اس لفظ پر دائرہ لگاؤ جو جملے کے مفہوم کے مطابق سب سے بہتر ہو۔" },
    ne: { code: 'ne', name: "Nepali", nativeName: "नेपाली", dir: 'ltr', directionsHeading: "निर्देशन (नेपाली)", directionsText: "अनुच्छेद मनमनै पढ। कोष्ठकभित्रको हरेक समूहमा वाक्यको अर्थसँग सबैभन्दा मिल्ने शब्दमा गोलो लगाऊ।" },
    ko: { code: 'ko', name: "Korean", nativeName: "한국어", dir: 'ltr', directionsHeading: "안내 (한국어)", directionsText: "글을 눈으로 읽으세요. 괄호 안의 각 묶음에서 문장의 뜻에 가장 잘 맞는 낱말에 동그라미를 치세요." },
    tl: { code: 'tl', name: "Tagalog", nativeName: "Tagalog", dir: 'ltr', directionsHeading: "Mga tagubilin (Tagalog)", directionsText: "Basahin nang tahimik ang talata. Sa bawat pangkat sa loob ng panaklong, bilugan ang salitang pinakaangkop sa diwa ng pangungusap." }
  };

  function wsEsc(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizePrintFont(value) {
    var s = String(value == null ? '' : value).trim().toLowerCase().replace(/[\s_-]+/g, '');
    if (s === 'lexend') return 'lexend';
    if (s === 'atkinson' || s === 'atkinsonhyperlegible') return 'atkinson';
    if (s === 'opendyslexic') return 'opendyslexic';
    if (s === 'andika' || s === 'andikasil') return 'andika';
    return 'arial';
  }

  function fontEntryFor(value) {
    return WS_PRINT_FONTS[normalizePrintFont(value)] || WS_PRINT_FONTS.arial;
  }

  function normalizePageSize(value) {
    return String(value == null ? '' : value).trim().toLowerCase() === 'a4' ? 'a4' : 'letter';
  }

  function normalizeBilingualLang(value) {
    var s = String(value == null ? '' : value).trim().toLowerCase().slice(0, 8);
    if (s.indexOf('-') > 0) s = s.split('-')[0];
    return WS_BILINGUAL_CODES.indexOf(s) >= 0 ? s : '';
  }

  function bilingualPack(langCode, isCheckArg) {
    var code = normalizeBilingualLang(langCode);
    if (!code) return null;
    var fb = WS_BILINGUAL_FALLBACK[code];
    var mod = bilingualMod || (window && (window.AlloPacketStationBilingual || window.AlloStationBilingual));
    var src = mod && ((typeof mod.getLanguagePack === 'function' && mod.getLanguagePack(code)) || (mod.LANGUAGES && mod.LANGUAGES[code])) || null;
    var str = src && src.strings ? src.strings : null;
    var isCheck = typeof isCheckArg === 'boolean' ? isCheckArg : !!(state && (state.mode === 'probe' || state.mode === 'check'));
    var checkIntro = (str && str.intro_check) || (mod && mod.CHECK_INTROS && mod.CHECK_INTROS[code]) || '';
    return {
      code: code,
      name: (src && src.name) || (fb && fb.name) || code,
      nativeName: (src && src.nativeName) || (fb && fb.nativeName) || code,
      dir: (src && src.dir === 'rtl') || (fb && fb.dir === 'rtl') ? 'rtl' : 'ltr',
      directionsHeading: (str && str.directions_heading) || (fb && fb.directionsHeading) || 'Directions',
      directionsText: isCheck
        ? (checkIntro || (fb && fb.directionsText) || '')
        : ((str && str.intro) || (fb && fb.directionsText) || ''),
      familyNoteHeading: (str && str.family_note_heading) || 'Family note',
      familyNote: (str && str.family_note) || ''
    };
  }

  function normalizePaperForm(raw) {
    var s = String(raw || '').trim();
    var m = /^(?:form\s*)?([A-Z]{1,2})$/i.exec(s);
    return m ? ('Form ' + m[1].toUpperCase()) : (s || 'Form A');
  }

  function syncPaperFormSelect(sel, rawForm) {
    var norm = normalizePaperForm(rawForm);
    if (!sel) return norm;
    var found = false;
    for (var i = 0; i < sel.options.length; i++) {
      if (sel.options[i].value === norm) { found = true; break; }
    }
    if (!found && norm) {
      var custom = sel.querySelector('option[data-custom-form="1"]');
      if (!custom) {
        custom = document.createElement('option');
        custom.setAttribute('data-custom-form', '1');
        sel.appendChild(custom);
      }
      custom.value = norm;
      custom.textContent = norm;
      found = true;
    }
    if (found) sel.value = norm;
    return norm;
  }

  function getPaperPrintOpts(overrides) {
    var o = overrides && typeof overrides === 'object' ? overrides : {};
    var fontSel = $('f-paper-font');
    var pageSel = $('f-paper-page-size');
    var densitySel = $('f-docx-density');
    var keyBox = $('f-paper-key');
    var formSel = $('f-paper-form');
    var refBox = $('f-ws-reflection');
    var fontId = normalizePrintFont(o.fontFamily !== undefined ? o.fontFamily : (o.font !== undefined ? o.font : (fontSel ? fontSel.value : (state && state.paperFont))));
    var pageSize = normalizePageSize(o.pageSize !== undefined ? o.pageSize : (pageSel ? pageSel.value : (state && state.paperPageSize)));
    var rawDen = o.density !== undefined ? o.density : (densitySel ? densitySel.value : 'standard');
    var density = (rawDen === 'primary' || rawDen === 'compact') ? rawDen : 'standard';
    var includeKey = o.answerKey !== undefined ? !!o.answerKey : (o.answerKeyOn !== undefined ? !!o.answerKeyOn : (!keyBox || !!keyBox.checked));
    var selfReflection = o.selfReflection !== undefined ? !!o.selfReflection : (refBox ? !!refBox.checked : !!(state && state.wsReflection));
    var rawForm = o.form !== undefined ? o.form : (formSel && formSel.value ? formSel.value : (state && state.form));
    var formLabel = normalizePaperForm(rawForm);
    var rawLangs = [];
    if (Array.isArray(o.homeLanguages)) rawLangs = o.homeLanguages.slice();
    else if (o.bilingualLang) rawLangs = [o.bilingualLang];
    else if (state && Array.isArray(state.homeLanguages)) rawLangs = state.homeLanguages.slice();
    var bilingualLangs = [];
    rawLangs.forEach(function (c) {
      var norm = normalizeBilingualLang(c);
      if (norm && bilingualLangs.indexOf(norm) < 0) bilingualLangs.push(norm);
    });
    var isCheckMode = o.mode !== undefined
      ? (o.mode === 'probe' || o.mode === 'check')
      : !!(state && (state.mode === 'probe' || state.mode === 'check'));
    var bilingualPacks = bilingualLangs.map(function (c) { return bilingualPack(c, isCheckMode); }).filter(Boolean);
    return {
      fontId: fontId,
      font: fontEntryFor(fontId),
      pageSize: pageSize,
      density: density,
      includeKey: includeKey,
      selfReflection: selfReflection,
      formLabel: formLabel,
      bilingualLangs: bilingualLangs,
      bilingualPacks: bilingualPacks,
      bilingualLang: bilingualPacks.length ? bilingualPacks[0].code : '',
      bilingual: bilingualPacks.length ? bilingualPacks[0] : null,
      keyOnly: !!o.keyOnly
    };
  }

  function wsSelfReflectionHtml(enabled) {
    if (!enabled) return '';
    return '<aside class="ws-self-reflect" data-self-reflection="true" aria-label="Student self-reflection">'
      + '<p class="ws-self-reflect-head">How did this feel?</p>'
      + '<div class="ws-self-reflect-checks">'
      + '<span class="ws-check-item"><span class="ws-checkbox" aria-hidden="true"></span> Felt confident</span>'
      + '<span class="ws-check-item"><span class="ws-checkbox" aria-hidden="true"></span> Needed a little help</span>'
      + '<span class="ws-check-item"><span class="ws-checkbox" aria-hidden="true"></span> Want more practice</span>'
      + '</div>'
      + '<p class="ws-self-reflect-prompt">One thing I noticed or want to ask:</p>'
      + '<div class="ws-self-reflect-line" aria-label="writing line"></div>'
      + '</aside>';
  }

  function appendSelfReflectionDom(host) {
    if (!host) return;
    var aside = el('aside', 'ws-self-reflect');
    aside.setAttribute('data-self-reflection', 'true');
    aside.setAttribute('aria-label', 'Student self-reflection');
    aside.appendChild(el('p', 'ws-self-reflect-head', 'How did this feel?'));
    var checks = el('div', 'ws-self-reflect-checks');
    ['Felt confident', 'Needed a little help', 'Want more practice'].forEach(function (lbl) {
      var ci = el('span', 'ws-check-item');
      var cb = el('span', 'ws-checkbox');
      cb.setAttribute('aria-hidden', 'true');
      ci.appendChild(cb);
      ci.appendChild(document.createTextNode(' ' + lbl));
      checks.appendChild(ci);
    });
    aside.appendChild(checks);
    aside.appendChild(el('p', 'ws-self-reflect-prompt', 'One thing I noticed or want to ask:'));
    var line = el('div', 'ws-self-reflect-line');
    line.setAttribute('aria-label', 'writing line');
    aside.appendChild(line);
    host.appendChild(aside);
  }

  function syncMazePrintPageStyle(opts) {
    if (!document || !document.documentElement) return;
    var legacy = $('maze-print-page-style');
    if (legacy && legacy.parentNode) legacy.parentNode.removeChild(legacy);
    var ps = opts && opts.pageSize === 'a4' ? 'a4' : 'letter';
    var fid = (opts && opts.fontId) ? String(opts.fontId) : 'arial';
    document.documentElement.setAttribute('data-print-page-size', ps);
    document.documentElement.setAttribute('data-print-font', fid);
    var sheet = $('paper-maze-sheet');
    if (sheet) {
      sheet.setAttribute('data-print-page-size', ps);
      sheet.setAttribute('data-print-font', fid);
    }
  }

  function drawPaperSheet(gen, res) {
    var host = $('paper-maze-sheet');
    if (!host) return;
    host.textContent = '';
    if (!gen || !Array.isArray(gen.items) || !gen.items.length || !res) {
      host.removeAttribute('data-ready');
      host.hidden = true;
      if ($('download-docx')) $('download-docx').hidden = true;
      if ($('download-bundle')) $('download-bundle').hidden = true;
      if ($('print-maze-di-script')) $('print-maze-di-script').hidden = true;
      if ($('maze-preteach-links')) $('maze-preteach-links').hidden = true;
      return;
    }
    var opts = getPaperPrintOpts();
    var fontSel = $('f-paper-font');
    if (fontSel && fontSel.value !== opts.fontId) fontSel.value = opts.fontId;
    var pageSizeSel = $('f-paper-page-size');
    if (pageSizeSel && pageSizeSel.value !== opts.pageSize) pageSizeSel.value = opts.pageSize;
    var includeKey = opts.includeKey;
    var pageSize = opts.pageSize;
    var density = opts.density;
    var mins = Math.max(1, Math.min(30, Number(state.timeMin) || 3));
    var timeLabel = res.mode === 'probe'
      ? (state.untimed ? 'Untimed accommodation' : (mins + ' minutes'))
      : 'Untimed practice';
    var paperFormSel = $('f-paper-form');
    var normForm = syncPaperFormSelect(paperFormSel, state.form);
    var formLabel = res.mode === 'probe'
      ? (paperFormSel && paperFormSel.value ? paperFormSel.value : normForm)
      : (paperFormSel && paperFormSel.value ? paperFormSel.value : '');

    syncMazePrintPageStyle(opts);
    host.setAttribute('data-font', opts.fontId);
    host.setAttribute('data-page-size', pageSize);
    host.setAttribute('data-density', density);
    host.setAttribute('data-form', formLabel);
    if (opts.bilingualLang) host.setAttribute('data-bilingual-lang', opts.bilingualLang);
    else host.removeAttribute('data-bilingual-lang');
    host.style.fontFamily = opts.font.css;

    var page1 = el('section', 'paper-maze-student');
    var head = el('div', 'paper-maze-header');
    head.appendChild(el('h4', 'paper-maze-title', (res.lesson && res.lesson.title) || state.title || 'Reading Maze'));
    head.appendChild(el('p', 'paper-maze-meta', (formLabel ? formLabel + ' \u00b7 ' : '') + timeLabel + ' \u00b7 ' + gen.items.length + ' blanks \u00b7 ' + (pageSize === 'a4' ? 'A4' : 'US Letter')));
    page1.appendChild(head);

    var fields = el('p', 'paper-maze-fields');
    fields.appendChild(el('span', '', 'Name or code: ________________________'));
    fields.appendChild(el('span', '', 'Date: ________________'));
    page1.appendChild(fields);

    page1.appendChild(el(
      'p',
      'paper-maze-dir',
      'Directions: Read the passage quietly. At each bracketed box, circle the one word that makes the best sense in the sentence.' +
      (res.mode === 'probe' && !state.untimed ? ' Work steadily until the ' + mins + '-minute timer ends.' : '')
    ));

    opts.bilingualPacks.forEach(function (pack) {
      var biBox = el('div', 'paper-maze-bilingual');
      biBox.setAttribute('lang', pack.code);
      biBox.setAttribute('dir', pack.dir);
      biBox.setAttribute('data-bilingual-lang', pack.code);
      biBox.appendChild(el('p', 'paper-maze-bilingual-head', pack.directionsHeading));
      biBox.appendChild(el('p', 'paper-maze-bilingual-text', pack.directionsText));
      page1.appendChild(biBox);
    });
    if (res.mode === 'practice' && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderPaperGlossaryCard === 'function') {
      var mzGlossCard = window.AlloPacketHandoff.renderPaperGlossaryCard(document, parseGlossaryText(state.glossaryText), { homeLanguages: state.homeLanguages, bilingualLang: opts.bilingualLang });
      if (mzGlossCard) page1.appendChild(mzGlossCard);
    }
    if (res.mode === 'practice' && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderPaperWorkedExamplesCard === 'function') {
      var mzExCard = window.AlloPacketHandoff.renderPaperWorkedExamplesCard(document, MAZE_PRACTICE_WORKED_EXAMPLES, { mode: 'practice' });
      if (mzExCard) page1.appendChild(mzExCard);
    }

    if (res.mode === 'probe' && state.includeWarmup !== false && Array.isArray(maze.WARMUP_ITEMS) && maze.WARMUP_ITEMS.length) {
      var warm = el('div', 'paper-maze-warmup');
      warm.appendChild(el('p', 'paper-maze-warmup-lbl', 'Warm-up practice (does not count)'));
      var wLine = el('p', '');
      maze.WARMUP_ITEMS.forEach(function (wi, idx) {
        if (idx > 0) wLine.appendChild(document.createTextNode(' '));
        if (wi.before) wLine.appendChild(document.createTextNode(wi.before));
        wLine.appendChild(el('span', 'paper-maze-blank', '( ' + wi.choices.join(' / ') + ' )'));
        if (wi.after) wLine.appendChild(document.createTextNode(wi.after));
      });
      warm.appendChild(wLine);
      page1.appendChild(warm);
    }

    var body = el('div', 'paper-maze-body');
    gen.items.forEach(function (it, idx) {
      if (it.before) body.appendChild(document.createTextNode(it.before));
      body.appendChild(el('span', 'paper-maze-blank', it.blankNum + '. ( ' + it.choices.join(' / ') + ' )'));
      if (idx === gen.items.length - 1 && it.after) body.appendChild(document.createTextNode(it.after));
    });
    page1.appendChild(body);
    if (opts.selfReflection) appendSelfReflectionDom(page1);
    host.appendChild(page1);

    if (includeKey) {
      var page2 = el('section', 'paper-maze-key');
      page2.appendChild(el('h4', '', 'Teacher scoring key: ' + ((res.lesson && res.lesson.title) || state.title || 'Reading Maze') + (formLabel ? ' (' + formLabel + ')' : '')));
      var tally = el('div', 'paper-maze-tally');
      tally.appendChild(el('span', '', 'Correct: ______'));
      tally.appendChild(el('span', '', 'Incorrect: ______'));
      tally.appendChild(el('span', '', 'Maze net (Correct \u2212 Incorrect, floor 0): ______'));
      tally.appendChild(el('span', '', 'Elapsed seconds (if finished early): ______'));
      if (state.discontinueAfter3Errors) tally.appendChild(el('span', '', '3-in-a-row error point (if reached): ______'));
      page2.appendChild(tally);
      if (res.mode === 'probe' && !state.untimed) {
        page2.appendChild(el('p', 'hint', 'Early-finish proration: if all blanks are completed before ' + (mins * 60) + 's and elapsed >= 20s, prorated net = round(net \u00d7 ' + (mins * 60) + ' \u00f7 seconds).'));
      }
      var keyList = el('ol', gen.items.length > 60 ? 'paper-maze-key-list paper-maze-key-list-dense' : 'paper-maze-key-list');
      gen.items.forEach(function (it) {
        var li = el('li', '');
        li.appendChild(el('strong', '', it.blankNum + '. ' + it.answer));
        var others = it.choices.filter(function (c) { return c.toLowerCase() !== String(it.answer || '').toLowerCase(); });
        if (others.length) li.appendChild(document.createTextNode('  (' + others.join(', ') + ')'));
        keyList.appendChild(li);
      });
      page2.appendChild(keyList);
      page2.appendChild(el('p', 'hint', 'Tip: Enter paper Maze net scores in Add up results under Add a paper score to plot alongside digital scores.'));
      host.appendChild(page2);
    }

    host.setAttribute('data-ready', '1');
    var showMazeDi = !!(res && res.mode === 'practice' && gen.items.length > 0);
    if ($('print-maze-di-script')) $('print-maze-di-script').hidden = !showMazeDi;
    syncMazePreteachLinks(showMazeDi ? gen : null, showMazeDi ? res : null);
    if ($('download-docx')) $('download-docx').hidden = false;
    if ($('download-bundle')) $('download-bundle').hidden = !(window.AlloPacketZip && typeof window.AlloPacketZip.create === 'function');
    if ($('maze-practice-extras')) $('maze-practice-extras').hidden = !showMazeDi;
    if ($('btn-maze-read-along')) $('btn-maze-read-along').hidden = !showMazeDi;
    if ($('btn-maze-family-slip')) $('btn-maze-family-slip').hidden = !showMazeDi;
    var fold = $('paper-maze-fold');
    host.hidden = !(fold && fold.open);
  }

  function syncMazePreteachLinks(gen, res) {
    var anchor = $('print-maze-di-script');
    if (!anchor || !anchor.parentNode) return;
    var bar = $('maze-preteach-links');
    var isPractice = !!(res && res.mode === 'practice' && gen && Array.isArray(gen.items) && gen.items.length > 0);
    var words = [];
    var seen = Object.create(null);
    if (isPractice) {
      gen.items.forEach(function (it) {
        var clean = String((it && it.answer) || '').trim().replace(/\s+/g, ' ');
        var low = clean.toLowerCase();
        if (!clean || !/^[A-Za-z][A-Za-z' -]{1,30}$/.test(clean) || seen[low] || words.length >= 16) return;
        seen[low] = true;
        words.push(clean);
      });
    }
    if (!isPractice || !words.length) {
      if (bar) bar.hidden = true;
      return;
    }
    if (!bar) {
      bar = el('span', 'maze-preteach-links no-print');
      bar.id = 'maze-preteach-links';
      bar.setAttribute('data-maze-preteach', '1');
      if (anchor.nextSibling) anchor.parentNode.insertBefore(bar, anchor.nextSibling);
      else anchor.parentNode.appendChild(bar);
    }
    bar.hidden = false;
    bar.textContent = '';
    var mkLink = function (label, href, attr) {
      var a = el('a', 'btn btn-small', label);
      a.href = href;
      a.target = '_blank';
      a.rel = 'noopener';
      a.setAttribute(attr, '1');
      return a;
    };
    bar.appendChild(mkLink('Word-Card DI drill', 'packets-present-export.html#words=' + encodeURIComponent(words.join(',')) + '&script=1', 'data-maze-preteach-cards'));
    bar.appendChild(mkLink('Vocab Teacher script', 'packets-vocab.html#rehearse=' + encodeURIComponent(words.join(',')) + '&script=1', 'data-maze-preteach-vocab'));
    var singleWords = words.filter(function (wTxt) { return /^[A-Za-z][A-Za-z'-]{1,23}$/.test(wTxt); }).slice(0, 12);
    if (singleWords.length) {
      bar.appendChild(mkLink('Teach vocab live', 'packets-vocab-teach.html#words=' + encodeURIComponent(singleWords.join(',')), 'data-maze-preteach-vocab-live'));
      bar.appendChild(mkLink('Teach & blend words', 'packets-make.html#rehearse=' + encodeURIComponent(singleWords.join(',')) + '&teach=words', 'data-maze-preteach-blend'));
      if (singleWords.some(function (wTxt) { return wTxt.length >= 6; })) {
        bar.appendChild(mkLink('Peel morphemes live', 'packets-morphology-teach.html#words=' + encodeURIComponent(singleWords.join(',')), 'data-maze-preteach-morphology'));
      }
    }
    bar.appendChild(mkLink('Teach fluency live', 'packets-fluency-teach.html', 'data-maze-preteach-fluency'));
    var mzLbTitle = String((state && state.title) || 'Maze Fluency & Context Block').replace(/\|/g, '-').slice(0, 90);
    var mzLbSteps = [
      '5 | Pre-Teach Target Words | vocab | Model meaning & context clues',
      '5 | Fluency & Context Reading | fluency | Read past each blank to test meaning',
      '5 | Syntax & Sentence Combining | sentence | Check grammar fit in complete sentences'
    ];
    var mzLbHref = 'packets-lesson-block.html#title=' + encodeURIComponent(mzLbTitle) + '&steps=' + encodeURIComponent(mzLbSteps.join('\n'))
      + (singleWords.length ? ('&words=' + encodeURIComponent(singleWords.join(','))) : '');
    bar.appendChild(mkLink('Launch Fluency & Syntax Block', mzLbHref, 'data-maze-preteach-lesson-block'));
    if (singleWords.length) {
      var mzOqLines = singleWords.slice(0, 10).map(function (wTxt) {
        return 'Use "' + wTxt + '" accurately in a complete sentence that shows its meaning.';
      }).join('\n');
      var mzOqHref = 'packets-quiz-export.html#form-title=' + encodeURIComponent(mzLbTitle + ' Exit Ticket') + '&form-lines=' + encodeURIComponent(mzOqLines);
      bar.appendChild(mkLink('Offline / paper exit ticket', mzOqHref, 'data-maze-preteach-offline-quiz'));
    }
  }

  function buildPrintableMazeHtml(genArg, resArg, overrides) {
    var gen = genArg || currentGenerated();
    var res = resArg || built;
    if (!gen || !Array.isArray(gen.items) || !gen.items.length) return '';
    var isProbe = !res || res.mode === 'probe';
    var opts = getPaperPrintOpts(Object.assign({ mode: isProbe ? 'probe' : 'practice' }, overrides || {}));
    var mins = Math.max(1, Math.min(30, Number(state && state.timeMin) || 3));
    var timeLabel = isProbe
      ? (state && state.untimed ? 'Untimed accommodation' : (mins + ' minutes'))
      : 'Untimed practice';
    var title = (res && res.lesson && res.lesson.title) || (state && state.title) || 'Reading Maze';
    var formLabel = opts.formLabel || '';
    var pageRule = '@page { size: ' + (opts.pageSize === 'a4' ? 'A4' : 'letter') + '; margin: 12mm; }';
    var extraSpacing = opts.fontId === 'opendyslexic'
      ? 'letter-spacing: 0.03em; word-spacing: 0.1em; line-height: 1.9;'
      : 'line-height: 1.8;';
    var baseSize = opts.density === 'primary' ? '16px' : (opts.density === 'compact' ? '12.5px' : '14px');
    var css = [
      pageRule,
      '* { box-sizing: border-box; }',
      'body { margin: 0; padding: 12mm; font-family: ' + opts.font.css + '; font-size: ' + baseSize + '; ' + extraSpacing + ' color: #000000; background: #ffffff; }',
      '.ws-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 6px 14px; border-bottom: 2px solid #000000; padding-bottom: 8px; margin-bottom: 10px; }',
      '.ws-title { margin: 0; font-size: 1.35em; font-weight: 700; color: #000000; }',
      '.ws-meta { margin: 0; font-size: 0.9em; font-weight: 600; color: #000000; }',
      '.ws-fields { display: flex; flex-wrap: wrap; gap: 8px 18px; margin: 8px 0; font-weight: 600; color: #000000; }',
      '.ws-dir { margin: 8px 0; padding: 6px 10px; border-left: 3px solid #000000; background: #ffffff; color: #000000; }',
      '.ws-bilingual-box { margin: 8px 0 10px; padding: 8px 10px; border: 1.5px solid #000000; border-left: 4px solid #000000; background: #ffffff; color: #000000; break-inside: avoid; }',
      '.ws-bilingual-box[dir="rtl"] { direction: rtl; text-align: right; border-left: 1.5px solid #000000; border-right: 4px solid #000000; }',
      '.ws-bilingual-head { margin: 0 0 3px; font-weight: 700; font-size: 0.92em; color: #000000; }',
      '.ws-bilingual-text { margin: 0; font-size: 0.92em; color: #000000; }',
      '.paper-glossary { margin: 8px 0 10px; padding: 8px 10px; border: 1.5px solid #000000; background: #ffffff; color: #000000; break-inside: avoid; }',
      '.paper-glossary-head { margin: 0 0 4px; font-weight: 700; font-size: 0.92em; }',
      '.paper-glossary-grid { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 14px; font-size: 0.9em; }',
      '.paper-glossary-item { margin: 0; break-inside: avoid; }',
      '.paper-examples { margin: 8px 0 10px; padding: 8px 10px; border: 1.5px solid #000000; border-left: 4px solid #000000; background: #ffffff; color: #000000; break-inside: avoid; }',
      '.paper-examples-head { margin: 0 0 4px; font-weight: 700; font-size: 0.92em; }',
      '.paper-examples-list { margin: 0; padding-left: 18px; display: grid; gap: 3px; font-size: 0.9em; }',
      '.paper-examples-item { margin: 0; break-inside: avoid; }',
      '.ws-warmup { margin: 10px 0; padding: 8px 10px; border: 1.5px dashed #000000; background: #ffffff; color: #000000; break-inside: avoid; }',
      '.ws-warmup-lbl { margin: 0 0 4px; font-size: 0.85em; font-weight: 700; text-transform: uppercase; color: #000000; }',
      '.ws-passage { margin-top: 10px; white-space: pre-wrap; color: #000000; }',
      '.ws-blank { display: inline; font-weight: 700; padding: 1px 5px; border: 1px solid #000000; background: #ffffff; color: #000000; white-space: nowrap; }',
      '.ws-key { padding-top: 4px; color: #000000; }',
      '.ws-key-break { break-before: page; page-break-before: always; }',
      '.ws-key h2 { margin: 0 0 8px; font-size: 1.2em; border-bottom: 2px solid #000000; padding-bottom: 4px; color: #000000; }',
      '.ws-tally { display: flex; flex-wrap: wrap; gap: 8px 16px; margin: 8px 0 10px; padding: 8px 10px; border: 1.5px solid #000000; font-weight: 700; color: #000000; }',
      '.ws-note { margin: 4px 0 8px; font-size: 0.88em; color: #000000; }',
      '.ws-key-list { margin: 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(' + (gen.items.length > 60 ? 4 : 3) + ', minmax(0, 1fr)); gap: ' + (gen.items.length > 60 ? '2px 10px' : '4px 12px') + '; font-size: ' + (gen.items.length > 60 ? '0.82em' : '0.92em') + '; line-height: ' + (gen.items.length > 60 ? '1.35' : '1.5') + '; }',
      '.ws-key-list li { padding: ' + (gen.items.length > 60 ? '1.5px 0' : '3px 0') + '; border-bottom: 1px solid #808080; }',
      '.ws-self-reflect { margin: 16px 0 12px; padding: 10px 12px; border: 1.5px solid #000000; border-radius: 6px; background: #ffffff; color: #000000; break-inside: avoid; page-break-inside: avoid; }',
      '.ws-self-reflect-head { margin: 0 0 6px; font-size: 13.5px; font-weight: 700; color: #000000; }',
      '.ws-self-reflect-checks { display: flex; flex-wrap: wrap; gap: 8px 18px; font-size: 13px; color: #000000; margin-bottom: 8px; }',
      '.ws-check-item { display: inline-flex; align-items: center; gap: 6px; }',
      '.ws-checkbox { display: inline-block; width: 15px; height: 15px; border: 1.5px solid #000000; background: #ffffff; }',
      '.ws-self-reflect-prompt { margin: 0 0 4px; font-size: 12.5px; font-weight: 700; color: #000000; }',
      '.ws-self-reflect-line { height: 24px; border-bottom: 1.5px solid #000000; }',
      ':focus-visible { outline: 3px solid #000000; outline-offset: 2px; }',
      '@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }',
      '@media (forced-colors: active) { body, .ws-bilingual-box, .ws-self-reflect, .ws-passage, .paper-glossary, .paper-examples { background: Canvas; color: CanvasText; border-color: CanvasText; } .ws-head, .ws-key h2, .ws-line, .ws-checkbox, .ws-self-reflect-line { border-color: CanvasText; } }',
      '@media print { body { padding: 0; } .ws-blank, .ws-warmup, .ws-tally { background: #ffffff !important; color: #000000 !important; border-color: #000000 !important; } }'
    ];
    var useCvd = isCvdActive(overrides);
    if (useCvd) {
      css.push(
        ':root[data-cvd-palette="okabe-ito"] { --cvd-blue: #0072B2; --cvd-orange: #E69F00; --cvd-vermillion: #D55E00; --cvd-green: #009E73; }',
        ':root[data-cvd-palette="okabe-ito"] :focus-visible { outline: 3px solid #0072B2; outline-offset: 2px; }',
        ':root[data-cvd-palette="okabe-ito"] .ws-blank { border: 1.5px solid var(--cvd-blue); background: #E6F4FA; }',
        ':root[data-cvd-palette="okabe-ito"] .ws-warmup { border: 1.5px dashed var(--cvd-vermillion); background: #FFF7EB; }',
        ':root[data-cvd-palette="okabe-ito"] .ws-tally { border: 2px solid var(--cvd-green); }'
      );
    }
    css = css.join('\n');

    var body = [];
    body.push('<main class="ws-sheet" data-font="' + wsEsc(opts.fontId) + '" data-page-size="' + wsEsc(opts.pageSize) + '" data-density="' + wsEsc(opts.density) + '" data-form="' + wsEsc(formLabel) + '"' + (opts.bilingualLang ? ' data-bilingual-lang="' + wsEsc(opts.bilingualLang) + '"' : '') + '>');

    if (!opts.keyOnly) {
      body.push('<header class="ws-head"><h1 class="ws-title">' + wsEsc(title) + '</h1><p class="ws-meta">' + wsEsc((formLabel ? formLabel + ' \u00b7 ' : '') + timeLabel + ' \u00b7 ' + gen.items.length + ' blanks \u00b7 ' + (opts.pageSize === 'a4' ? 'A4' : 'US Letter')) + '</p></header>');
      body.push('<p class="ws-fields"><span>Name or code: ________________________</span><span>Date: ________________</span></p>');
      body.push('<p class="ws-dir">Directions: Read the passage quietly. At each bracketed box, circle the one word that makes the best sense in the sentence.' + (isProbe && !(state && state.untimed) ? (' Work steadily until the ' + mins + '-minute timer ends.') : '') + '</p>');
      opts.bilingualPacks.forEach(function (pack) {
        body.push('<div class="ws-bilingual-box" lang="' + wsEsc(pack.code) + '" dir="' + wsEsc(pack.dir) + '" data-bilingual-lang="' + wsEsc(pack.code) + '">');
        body.push('<p class="ws-bilingual-head">' + wsEsc(pack.directionsHeading) + '</p>');
        body.push('<p class="ws-bilingual-text">' + wsEsc(pack.directionsText) + '</p>');
        body.push('</div>');
      });
      if (!isProbe && window.AlloPacketHandoff) {
        if (typeof window.AlloPacketHandoff.renderPaperGlossaryHtml === 'function') {
          var mzPrintGloss = parseGlossaryText(state && state.glossaryText);
          if (Object.keys(mzPrintGloss).length) {
            var mzGlossHtml = window.AlloPacketHandoff.renderPaperGlossaryHtml(mzPrintGloss, { homeLanguages: state && state.homeLanguages, bilingualLang: opts.bilingualLang });
            if (mzGlossHtml) body.push(mzGlossHtml);
          }
        }
        if (typeof window.AlloPacketHandoff.renderPaperWorkedExamplesHtml === 'function') {
          var mzExHtml = window.AlloPacketHandoff.renderPaperWorkedExamplesHtml(MAZE_PRACTICE_WORKED_EXAMPLES, { mode: 'practice' });
          if (mzExHtml) body.push(mzExHtml);
        }
      }
      if (isProbe && (!state || state.includeWarmup !== false) && Array.isArray(maze.WARMUP_ITEMS) && maze.WARMUP_ITEMS.length) {
        var warmParts = [];
        maze.WARMUP_ITEMS.forEach(function (wi, idx) {
          if (idx > 0) warmParts.push(' ');
          if (wi.before) warmParts.push(wsEsc(wi.before));
          warmParts.push('<span class="ws-blank">( ' + wsEsc(wi.choices.join(' / ')) + ' )</span>');
          if (wi.after) warmParts.push(wsEsc(wi.after));
        });
        body.push('<div class="ws-warmup"><p class="ws-warmup-lbl">Warm-up practice (does not count)</p><p>' + warmParts.join('') + '</p></div>');
      }
      var passParts = [];
      gen.items.forEach(function (it, idx) {
        if (it.before) passParts.push(wsEsc(it.before));
        passParts.push('<span class="ws-blank">' + wsEsc(it.blankNum + '. ( ' + it.choices.join(' / ') + ' )') + '</span>');
        if (idx === gen.items.length - 1 && it.after) passParts.push(wsEsc(it.after));
      });
      body.push('<div class="ws-passage">' + passParts.join('') + '</div>');
      if (opts.selfReflection) body.push(wsSelfReflectionHtml(true));
    }

    if (opts.includeKey || opts.keyOnly) {
      body.push('<section class="ws-key' + (opts.keyOnly ? '' : ' ws-key-break') + '">');
      body.push('<h2>Teacher scoring key: ' + wsEsc(title) + (formLabel ? ' (' + wsEsc(formLabel) + ')' : '') + '</h2>');
      body.push('<div class="ws-tally"><span>Correct: ______</span><span>Incorrect: ______</span><span>Maze net (Correct \u2212 Incorrect, floor 0): ______</span><span>Elapsed seconds: ______</span>' + (state && state.discontinueAfter3Errors ? '<span>3-in-a-row error point: ______</span>' : '') + '</div>');
      if (isProbe && !(state && state.untimed)) {
        body.push('<p class="ws-note">Early-finish proration: if all blanks are completed before ' + (mins * 60) + 's and elapsed >= 20s, prorated net = round(net \u00d7 ' + (mins * 60) + ' \u00f7 seconds).</p>');
      }
      body.push('<ol class="ws-key-list">');
      gen.items.forEach(function (it) {
        var others = it.choices.filter(function (c) { return c.toLowerCase() !== String(it.answer || '').toLowerCase(); });
        body.push('<li><strong>' + wsEsc(it.blankNum + '. ' + it.answer) + '</strong>' + (others.length ? wsEsc(' (' + others.join(', ') + ')') : '') + '</li>');
      });
      body.push('</ol>');
      body.push('<p class="ws-note">For the teacher \u2014 keep apart from the student copy.</p>');
      body.push('</section>');
    }
    body.push('</main>');

    var docTitle = opts.keyOnly ? (title + ' \u2014 Teacher Key') : (title + ' \u2014 Reading Maze');
    return '<!doctype html>\n<html lang="en"' + (useCvd ? ' data-cvd-palette="okabe-ito"' : '') + '>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
      + '<meta http-equiv="Content-Security-Policy" content="' + WS_CSP + '">\n'
      + '<meta name="referrer" content="no-referrer">\n'
      + '<title>' + wsEsc(docTitle) + '</title>\n'
      + '<style>\n' + css + '\n</style>\n</head>\n<body>\n'
      + body.join('\n')
      + '\n</body>\n</html>\n';
  }

  var zipLoadPromise = null;
  var docxLoadPromise = null;
  var printCardsLoadPromise = null;

  function ensurePrintCards() {
    if (document && document.head && !document.querySelector('link[href="packets-print-cards.css"]')) {
      var lk = document.createElement('link');
      lk.rel = 'stylesheet';
      lk.href = 'packets-print-cards.css';
      document.head.appendChild(lk);
    }
    if (window.AlloPacketPrintCards && typeof window.AlloPacketPrintCards.openMazeDiScript === 'function') {
      return Promise.resolve(window.AlloPacketPrintCards);
    }
    if (printCardsLoadPromise) return printCardsLoadPromise;
    printCardsLoadPromise = new Promise(function (resolve, reject) {
      var settled = false;
      var sc = null;
      var timer = 0;
      var clearT = function () { if (timer && typeof window.clearTimeout === 'function') { window.clearTimeout(timer); timer = 0; } };
      var fail = function (msg) {
        if (settled) return;
        settled = true;
        clearT();
        try { if (sc && sc.parentNode) sc.parentNode.removeChild(sc); } catch (_) {}
        printCardsLoadPromise = null;
        reject(new Error(msg));
      };
      var finish = function () {
        if (settled) return;
        settled = true;
        clearT();
        if (window.AlloPacketPrintCards && typeof window.AlloPacketPrintCards.openMazeDiScript === 'function') {
          resolve(window.AlloPacketPrintCards);
        } else {
          try { if (sc && sc.parentNode) sc.parentNode.removeChild(sc); } catch (_) {}
          printCardsLoadPromise = null;
          reject(new Error('Teacher script helper did not load'));
        }
      };
      var existing = document.querySelector('script[data-allo-print-cards="1"]');
      if (existing) {
        sc = existing;
        if (existing.getAttribute('data-loaded') === '1') { finish(); return; }
        existing.addEventListener('load', finish, { once: true });
        existing.addEventListener('error', function () { fail('could not load packets-print-cards.js'); }, { once: true });
        if (typeof window.setTimeout === 'function') timer = window.setTimeout(function () { fail('timed out loading packets-print-cards.js'); }, 12000);
        return;
      }
      var s = document.createElement('script');
      sc = s;
      s.src = 'packets-print-cards.js';
      s.async = true;
      s.setAttribute('data-allo-print-cards', '1');
      s.addEventListener('load', function () { s.setAttribute('data-loaded', '1'); finish(); }, { once: true });
      s.addEventListener('error', function () { fail('could not load packets-print-cards.js'); }, { once: true });
      (document.head || document.body || document.documentElement).appendChild(s);
      if (typeof window.setTimeout === 'function') timer = window.setTimeout(function () { fail('timed out loading packets-print-cards.js'); }, 12000);
    });
    return printCardsLoadPromise;
  }

  function mazeDiScriptState(genArg, resArg) {
    var gen = genArg || currentGenerated();
    var res = resArg || built;
    var mode = (res && res.mode) || (state && state.mode) || 'probe';
    return {
      kind: 'maze_di_script',
      title: (res && res.lesson && res.lesson.title) || (state && state.title) || 'Reading Maze Practice',
      mode: mode,
      passage: (state && state.passage) || '',
      everyN: (gen && gen.everyN) || (state && state.everyN) || 7,
      items: gen && Array.isArray(gen.items) ? gen.items : [],
      readAloud: mode === 'practice' && !!(state && state.readAloud),
      homeLanguages: state && Array.isArray(state.homeLanguages) ? state.homeLanguages.slice() : [],
      bilingualGlossary: mode === 'practice' ? parseGlossaryText(state && state.glossaryText) : null
    };
  }

  function ensureZip() {
    if (window.AlloPacketZip && typeof window.AlloPacketZip.create === 'function') {
      return Promise.resolve(window.AlloPacketZip);
    }
    if (zipLoadPromise) return zipLoadPromise;
    zipLoadPromise = new Promise(function (resolve, reject) {
      var settled = false;
      var sc = null;
      var timer = 0;
      var clearT = function () { if (timer && typeof window.clearTimeout === 'function') { window.clearTimeout(timer); timer = 0; } };
      var fail = function (msg) {
        if (settled) return;
        settled = true;
        clearT();
        try { if (sc && sc.parentNode) sc.parentNode.removeChild(sc); } catch (_) {}
        zipLoadPromise = null;
        reject(new Error(msg));
      };
      var finish = function () {
        if (settled) return;
        settled = true;
        clearT();
        if (window.AlloPacketZip && typeof window.AlloPacketZip.create === 'function') {
          resolve(window.AlloPacketZip);
        } else {
          try { if (sc && sc.parentNode) sc.parentNode.removeChild(sc); } catch (_) {}
          zipLoadPromise = null;
          reject(new Error('zip helper did not load'));
        }
      };
      var existing = document.querySelector('script[data-allo-zip="1"]');
      if (existing) {
        sc = existing;
        if (existing.getAttribute('data-loaded') === '1') { finish(); return; }
        existing.addEventListener('load', finish, { once: true });
        existing.addEventListener('error', function () { fail('could not load packets_zip.js'); }, { once: true });
        if (typeof window.setTimeout === 'function') timer = window.setTimeout(function () { fail('timed out loading packets_zip.js'); }, 12000);
        return;
      }
      var s = document.createElement('script');
      sc = s;
      s.src = 'packets_zip.js';
      s.async = true;
      s.setAttribute('data-allo-zip', '1');
      s.addEventListener('load', function () { s.setAttribute('data-loaded', '1'); finish(); }, { once: true });
      s.addEventListener('error', function () { fail('could not load packets_zip.js'); }, { once: true });
      (document.head || document.body || document.documentElement).appendChild(s);
      if (typeof window.setTimeout === 'function') timer = window.setTimeout(function () { fail('timed out loading packets_zip.js'); }, 12000);
    });
    return zipLoadPromise;
  }

  function ensureDocx() {
    if (window.AlloPacketDocx && typeof window.AlloPacketDocx.buildMazeWorksheetDocx === 'function' && typeof window.AlloPacketDocx.downloadDocx === 'function') {
      return Promise.resolve(window.AlloPacketDocx);
    }
    if (docxLoadPromise) return docxLoadPromise;
    docxLoadPromise = new Promise(function (resolve, reject) {
      var settled = false;
      var sc = null;
      var timer = 0;
      var clearT = function () { if (timer && typeof window.clearTimeout === 'function') { window.clearTimeout(timer); timer = 0; } };
      var fail = function (msg) {
        if (settled) return;
        settled = true;
        clearT();
        try { if (sc && sc.parentNode) sc.parentNode.removeChild(sc); } catch (_) {}
        docxLoadPromise = null;
        reject(new Error(msg));
      };
      var finish = function () {
        if (settled) return;
        settled = true;
        clearT();
        if (window.AlloPacketDocx && typeof window.AlloPacketDocx.buildMazeWorksheetDocx === 'function' && typeof window.AlloPacketDocx.downloadDocx === 'function') {
          resolve(window.AlloPacketDocx);
        } else {
          try { if (sc && sc.parentNode) sc.parentNode.removeChild(sc); } catch (_) {}
          docxLoadPromise = null;
          reject(new Error('Word export helper did not load'));
        }
      };
      var existing = document.querySelector('script[data-allo-docx="1"]');
      if (existing) {
        sc = existing;
        if (existing.getAttribute('data-loaded') === '1') { finish(); return; }
        existing.addEventListener('load', finish, { once: true });
        existing.addEventListener('error', function () { fail('could not load packets_docx.js'); }, { once: true });
        if (typeof window.setTimeout === 'function') timer = window.setTimeout(function () { fail('timed out loading packets_docx.js'); }, 12000);
        return;
      }
      var s = document.createElement('script');
      sc = s;
      s.src = 'packets_docx.js';
      s.async = true;
      s.setAttribute('data-allo-docx', '1');
      s.addEventListener('load', function () { s.setAttribute('data-loaded', '1'); finish(); }, { once: true });
      s.addEventListener('error', function () { fail('could not load packets_docx.js'); }, { once: true });
      (document.head || document.body || document.documentElement).appendChild(s);
      if (typeof window.setTimeout === 'function') timer = window.setTimeout(function () { fail('timed out loading packets_docx.js'); }, 12000);
    });
    return docxLoadPromise;
  }

  function mazeParagraphsFromGenerated(gen) {
    var paras = [[]];
    var pushText = function (raw) {
      var str = String(raw || '').replace(/\r\n?/g, '\n');
      if (!str) return;
      var parts = str.split(/\n\s*\n+/);
      parts.forEach(function (chunk, idx) {
        if (idx > 0) paras.push([]);
        var clean = chunk.replace(/\n/g, ' ');
        if (clean) paras[paras.length - 1].push({ type: 'text', text: clean });
      });
    };
    (gen && Array.isArray(gen.items) ? gen.items : []).forEach(function (it, idx, arr) {
      if (it.before) pushText(it.before);
      paras[paras.length - 1].push({
        type: 'blank',
        num: it.blankNum,
        choices: Array.isArray(it.choices) ? it.choices.slice() : [],
        answer: it.answer || '',
      });
      if (idx === arr.length - 1 && it.after) pushText(it.after);
    });
    return paras.filter(function (p) { return p.length > 0; });
  }

  function buildMazeDocxModelAndOpts(genArg, resArg, overrides) {
    var gen = genArg || currentGenerated();
    var res = resArg || built;
    if (!gen || !Array.isArray(gen.items) || !gen.items.length || !res) return null;
    var opts = getPaperPrintOpts(Object.assign({ mode: res.mode === 'probe' ? 'probe' : 'practice' }, overrides || {}));
    var mins = Math.max(1, Math.min(30, Number(state.timeMin) || 3));
    var timeLimitLabel = res.mode === 'probe'
      ? (state.untimed ? 'Untimed accommodation' : (mins + ' minutes'))
      : 'Untimed practice';
    var formLabel = opts.formLabel || (res.mode === 'probe' && state.form ? String(state.form).trim() : '');
    var title = (res.lesson && res.lesson.title) || state.title || 'Reading Maze';
    var wordCount = (gen.stats && Number(gen.stats.totalWords)) || 0;
    var warmup = (res.mode === 'probe' && state.includeWarmup !== false && Array.isArray(maze.WARMUP_ITEMS) && maze.WARMUP_ITEMS.length)
      ? maze.WARMUP_ITEMS.slice()
      : [];
    var directions = 'Directions: Read the passage quietly. At each bold bracketed group, circle the one word that makes the best sense in the sentence.'
      + (res.mode === 'probe' && !state.untimed ? ' Work steadily until the ' + mins + '-minute timer ends.' : '');
    var stem = (res.plain || 'reading-maze').replace(/\.html$/i, '');
    var mzDocxGloss = res.mode === 'practice' ? parseGlossaryText(state.glossaryText) : null;
    var payload = {
      title: title,
      mode: res.mode,
      formLabel: formLabel,
      timeLimitLabel: timeLimitLabel,
      wordCount: wordCount,
      directions: directions,
      warmup: warmup,
      paragraphs: mazeParagraphsFromGenerated(gen),
      items: gen.items,
      density: opts.density,
      fontFamily: opts.font.docx,
      pageSize: opts.pageSize,
      bilingualLang: opts.bilingualLang,
      homeLanguages: Array.isArray(state && state.homeLanguages) ? state.homeLanguages.slice() : [],
      bilingual: opts.bilingual,
      bilingualGlossary: mzDocxGloss && Object.keys(mzDocxGloss).length ? mzDocxGloss : undefined,
      workedExamples: res.mode === 'practice' ? MAZE_PRACTICE_WORKED_EXAMPLES : undefined,
      answerKeyOn: opts.includeKey,
      selfReflection: opts.selfReflection,
    };
    var docxOpts = {
      zip: window.AlloPacketZip,
      filename: (overrides && overrides.filename) || (stem + '-maze-worksheet.docx'),
      mode: res.mode,
      density: opts.density,
      fontFamily: opts.font.docx,
      pageSize: opts.pageSize,
      bilingualLang: opts.bilingualLang,
      homeLanguages: Array.isArray(state && state.homeLanguages) ? state.homeLanguages.slice() : [],
      bilingual: opts.bilingual,
      bilingualGlossary: mzDocxGloss && Object.keys(mzDocxGloss).length ? mzDocxGloss : undefined,
      selfReflection: opts.selfReflection,
    };
    return { payload: payload, options: docxOpts, opts: opts, stem: stem };
  }

  function downloadDocx(overrides) {
    if (!built) return Promise.resolve(false);
    var gen = currentGenerated();
    var builtDocx = buildMazeDocxModelAndOpts(gen, built, overrides);
    if (!builtDocx) return Promise.resolve(false);
    var btn = $('download-docx');
    var prevText = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Building Word file...'; }
    var restore = function () {
      if (btn) { btn.disabled = false; btn.textContent = prevText || 'Download Word (.docx)'; }
    };
    return Promise.all([ensureZip(), ensureDocx()]).then(function (mods) {
      var zipMod = mods[0], docxMod = mods[1];
      builtDocx.options.zip = zipMod;
      var result = docxMod.buildMazeWorksheetDocx(builtDocx.payload, builtDocx.options);
      var ok = docxMod.downloadDocx(result, window, document);
      restore();
      if (!ok) {
        $('build-problem').hidden = false;
        setText('build-problem-text', 'This browser cannot save files from a page. Open this page in Chrome, Edge, Firefox or Safari.');
        return false;
      }
      announce('Downloaded ' + result.filename + '.');
      return true;
    }).catch(function (err) {
      restore();
      $('build-problem').hidden = false;
      setText('build-problem-text', 'Could not create the Word file (' + ((err && err.message) || 'unknown error') + ').');
      return false;
    });
  }

  function mazeStudentParagraphsFromGenerated(gen) {
    return mazeParagraphsFromGenerated(gen).map(function (para) {
      return para.map(function (tok) {
        if (tok && tok.type === 'blank') {
          return {
            type: 'blank',
            num: tok.num,
            choices: Array.isArray(tok.choices) ? tok.choices.slice() : [],
            answer: ''
          };
        }
        return { type: 'text', text: String((tok && tok.text) || '') };
      });
    });
  }

  function mazeLinearParagraphTexts(studentParas) {
    return studentParas.map(function (para) {
      return para.map(function (tok) {
        if (tok && tok.type === 'blank') {
          var prefix = tok.num != null ? (tok.num + '. ') : '';
          return ' (' + prefix + tok.choices.join(' / ') + ') ';
        }
        return String((tok && tok.text) || '');
      }).join('').replace(/[ \t]+/g, ' ').trim();
    }).filter(Boolean);
  }

  function saveMazeTviCopy(format) {
    var status = $('maze-tvi-status');
    if (status && status.getAttribute('aria-busy') === 'true') return Promise.resolve(false);
    if (!built) {
      if (status) status.textContent = 'Build the Maze file first.';
      return Promise.resolve(false);
    }
    var gen = currentGenerated();
    var builtDocx = buildMazeDocxModelAndOpts(gen, built, { includeKey: false, selfReflection: false });
    if (!builtDocx) {
      if (status) status.textContent = 'Add a passage with Maze blanks first.';
      return Promise.resolve(false);
    }
    var large = format === 'large';
    if (status) {
      status.setAttribute('aria-busy', 'true');
      status.textContent = 'Preparing the worksheet\u2026';
    }
    var studentParas = mazeStudentParagraphsFromGenerated(gen);
    var studentItems = (Array.isArray(gen.items) ? gen.items : []).map(function (it) {
      return {
        blankNum: it.blankNum,
        before: it.before,
        after: it.after,
        choices: Array.isArray(it.choices) ? it.choices.slice() : []
      };
    });
    var studentWarmup = (Array.isArray(builtDocx.payload.warmup) ? builtDocx.payload.warmup : []).map(function (w) {
      if (!w || typeof w !== 'object') return w;
      return {
        before: w.before,
        choices: Array.isArray(w.choices) ? w.choices.slice() : [],
        after: w.after
      };
    });
    return Promise.all([ensureZip(), ensureDocx()]).then(function (mods) {
      var zipMod = mods[0], docxMod = mods[1];
      var filename, started;
      if (format === 'text') {
        filename = builtDocx.stem + '-braille-prep.txt';
        var txt = docxMod.exportBraillePrepText({
          title: builtDocx.payload.title,
          subtitle: [builtDocx.payload.formLabel, builtDocx.payload.timeLimitLabel].filter(Boolean).join(' \u00b7 '),
          directions: builtDocx.payload.directions,
          paragraphs: mazeLinearParagraphTexts(studentParas)
        });
        started = docxMod.downloadText(txt, filename, window, document);
      } else {
        var density = large ? 'largePrintAPH' : 'braillePrep';
        filename = builtDocx.stem + (large ? '-large-print.docx' : '-braille-prep.docx');
        var studentPayload = Object.assign({}, builtDocx.payload, {
          paragraphs: studentParas,
          items: studentItems,
          warmup: studentWarmup,
          density: density,
          answerKeyOn: false,
          answerKey: false,
          selfReflection: false
        });
        var studentOpts = Object.assign({}, builtDocx.options, {
          zip: zipMod,
          density: density,
          answerKeyOn: false,
          answerKey: false,
          selfReflection: false,
          filename: filename
        });
        var result = docxMod.buildMazeWorksheetDocx(studentPayload, studentOpts);
        filename = result.filename;
        started = docxMod.downloadDocx(result, window, document);
      }
      if (!started) throw new Error('This browser could not start the download. Try another browser.');
      if (status) status.textContent = 'Download started for ' + filename + '.';
      announce('Download started for ' + filename + '.');
      return true;
    }).catch(function (err) {
      if (status) status.textContent = 'Could not make the worksheet. ' + String((err && err.message) || err);
      return false;
    }).then(function (ok) {
      if (status) status.removeAttribute('aria-busy');
      return ok;
    });
  }

  function mountMazeTviExports() {
    if ($('maze-tvi-exports')) return;
    var fold = $('paper-maze-fold');
    var host = fold && fold.querySelector('.paper-maze-controls');
    if (!host) return;
    var sec = el('section', 'field');
    sec.id = 'maze-tvi-exports';
    sec.setAttribute('aria-labelledby', 'maze-accessible-copies');
    var h = el('h3', '', 'Student copies for large print or braille preparation');
    h.id = 'maze-accessible-copies';
    var hint = el('p', 'hint', 'These files contain the reading passage and blanks only. The teacher scoring key and notes stay in the teacher copy. Ask a teacher of students with visual impairments to review the linear files before braille transcription.');
    var row = el('div', 'actions');
    [
      ['large', 'APH Large Print \u00b7 20 pt (.docx)'],
      ['braille', 'Braille-Prep Linear (.docx)'],
      ['text', 'Braille-Prep Linear (.txt)']
    ].forEach(function (pair) {
      var b = el('button', 'btn btn-small', pair[1]);
      b.type = 'button';
      b.setAttribute('data-tvi-copy', pair[0]);
      b.addEventListener('click', function () { saveMazeTviCopy(pair[0]); });
      row.appendChild(b);
    });
    var st = el('p', 'actions-note');
    st.id = 'maze-tvi-status';
    st.setAttribute('role', 'status');
    st.setAttribute('aria-atomic', 'true');
    sec.appendChild(h);
    sec.appendChild(hint);
    sec.appendChild(row);
    sec.appendChild(st);
    host.appendChild(sec);
  }

  function downloadMazeClassroomBundle(overrides) {
    if (!built) buildNow();
    var gen = currentGenerated();
    if (!built || !built.html || !gen || !Array.isArray(gen.items) || !gen.items.length) {
      announce('Build the Maze file first to download a classroom bundle.');
      return Promise.resolve(false);
    }
    if (!window.AlloPacketZip || typeof window.AlloPacketZip.create !== 'function') {
      announce('The zip helper did not load. Load the page again.');
      return Promise.resolve(false);
    }
    var btn = $('download-bundle');
    if (btn) btn.disabled = true;
    announce('Preparing classroom bundle (.zip)...');
    var finishBundle = function (docxEntry, scriptHtml) {
      try {
        var zip = window.AlloPacketZip.create();
        var enc = new TextEncoder();
        var studentHtml = buildPrintableMazeHtml(gen, built, Object.assign({}, overrides || {}, { answerKey: false, keyOnly: false }));
        var keyHtml = buildPrintableMazeHtml(gen, built, Object.assign({}, overrides || {}, { answerKey: true, keyOnly: true }));
        var mzOpts = getPaperPrintOpts(overrides);
        var isCheckBundle = !!(state && state.mode === 'probe');
        var minsBundle = Math.max(1, Math.min(30, Math.round(Number(state && state.timeMin) || 3)));
        var bundleFiles = [
          {
            name: '01-Interactive-Packet.html',
            role: 'Student digital',
            note: isCheckBundle
              ? (state && state.untimed ? 'Offline untimed Reading Maze check (open in any browser)' : ('Offline timed ' + minsBundle + '-minute Reading Maze check (open in any browser)'))
              : 'Offline Reading Maze practice packet (open in any browser)',
          },
          { name: '02-Maze-Student-Worksheet.html', role: 'Student paper', note: 'Clean black-and-white student paper Maze sheet' },
          { name: '03-Maze-Teacher-Key.html', role: 'Teacher only', note: 'Teacher scoring key — keep separate from students' },
        ];
        zip.add('01-Interactive-Packet.html', enc.encode(built.html));
        zip.add('02-Maze-Student-Worksheet.html', enc.encode(studentHtml));
        zip.add('03-Maze-Teacher-Key.html', enc.encode(keyHtml));
        if (docxEntry && docxEntry.bytes) {
          zip.add(docxEntry.name, docxEntry.bytes);
          bundleFiles.push({ name: docxEntry.name, role: 'Editable Word', note: isCheckBundle ? 'Editable Word Maze check (.docx)' : 'Editable Word Maze worksheet (.docx)' });
        }
        if (!isCheckBundle && scriptHtml) {
          zip.add('05-Maze-Teacher-Script.html', enc.encode(scriptHtml));
          bundleFiles.push({ name: '05-Maze-Teacher-Script.html', role: 'Teacher only', note: 'Direct Instruction Teacher script (I do, we do, you do) — keep separate from students' });
        }
        if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.buildBundleReadme === 'function') {
          zip.add('00-README.txt', enc.encode(window.AlloPacketHandoff.buildBundleReadme({
            title: (gen && gen.title) || (state && state.title) || (isCheckBundle ? 'Reading Maze Check' : 'Reading Maze Practice'),
            maker: isCheckBundle ? 'Reading Maze Check Maker' : 'Reading Maze Practice Maker',
            mode: isCheckBundle ? 'probe' : 'practice',
            fontFamily: mzOpts && mzOpts.font ? mzOpts.font.docx : '',
            pageSize: mzOpts ? mzOpts.pageSize : 'letter',
            homeLanguages: state && state.homeLanguages,
            stationMode: !!(state && state.stationMode),
            files: bundleFiles,
          })));
        }
        var parts = zip.finish();
        var stem = (built.plain || 'reading-maze').replace(/\.html$/i, '');
        var zname = stem + '-classroom-bundle.zip';
        downloadBlob(new Blob(parts, { type: 'application/zip' }), zname);
        announce('Downloaded ' + zname + '.');
        return true;
      } catch (_) {
        announce('Could not create the classroom bundle.');
        return false;
      }
    };
    var wantScript = !(state && state.mode === 'probe');
    var scriptPromise = wantScript
      ? ensurePrintCards().then(function (pc) {
        if (pc && typeof pc.buildMazeDiScriptHtml === 'function') {
          var mzOptsForScript = getPaperPrintOpts(overrides);
          return pc.buildMazeDiScriptHtml(mazeDiScriptState(gen, built), { pageSize: mzOptsForScript ? mzOptsForScript.pageSize : 'letter' });
        }
        return '';
      }).catch(function () { return ''; })
      : Promise.resolve('');
    return Promise.all([ensureZip(), ensureDocx().catch(function () { return null; }), scriptPromise]).then(function (mods) {
      var zipMod = mods[0], docxMod = mods[1], scriptHtml = mods[2] || '';
      var builtDocx = docxMod ? buildMazeDocxModelAndOpts(gen, built, Object.assign({}, overrides || {}, { filename: '04-Maze-Editable.docx' })) : null;
      var docxEntry = null;
      if (builtDocx && docxMod) {
        builtDocx.options.zip = zipMod;
        var docxRes = docxMod.buildMazeWorksheetDocx(builtDocx.payload, builtDocx.options);
        if (docxRes && docxRes.bytes) docxEntry = { name: '04-Maze-Editable.docx', bytes: docxRes.bytes };
      }
      return finishBundle(docxEntry, scriptHtml);
    }).catch(function () {
      return finishBundle(null, '');
    }).then(function (ok) {
      if (btn) btn.disabled = false;
      return ok;
    });
  }

  // Step 3 helpers shared with the other newer makers (packets_handoff.js): a plain message when the file cannot be
  // made or saved, the same large-file warning the older makers show, and the "Show QR code at end" switch. The
  // switch fills the Sealed QR box in step 2 and the box is what goes into the file, so the two cannot disagree.
  var CANNOT_SAVE_SAID = 'This browser cannot save files from a page. Open this page in Chrome, Edge, Firefox or Safari.';
  function buildProblem(err, said) {
    var ho = window.AlloPacketHandoff;
    if (ho && typeof ho.showBuildProblem === 'function') { ho.showBuildProblem(document, err, said); return; }
    if ($('build-problem')) $('build-problem').hidden = false;
    if ($('build-problem-text')) $('build-problem-text').textContent = said || 'The file could not be made. Press Try again.';
  }
  function sizeWarning(bytes) {
    var ho = window.AlloPacketHandoff;
    if (ho && typeof ho.showSizeWarning === 'function') ho.showSizeWarning(document, bytes);
  }
  function syncQrSwitch() {
    var ho = window.AlloPacketHandoff;
    if (!ho || ho.QR_SWITCH_LINKS_BOX !== true || typeof ho.mountStep3AutoQrToggle !== 'function' || !$('batch') || !$('f-qr-key')) return;
    var sw = ho.mountStep3AutoQrToggle($('batch'), {
      qrCrypto: window.AlloPacketQrCrypto,
      input: $('f-qr-key'),
      onChange: function () { if (step === 3) buildNow(); },
    });
    if (sw && typeof sw.sync === 'function') sw.sync(String((state && state.qrPublicKey) || ''));
  }

  function downloadBlob(blob, filename) {
    var ho = window.AlloPacketHandoff;
    if (ho && typeof ho.startDownload === 'function') {
      if (!ho.startDownload(document, blob, filename)) throw new Error(CANNOT_SAVE_SAID);
      return;
    }
    var h = studioHelpers();
    if (h && typeof h.downloadBlob === 'function') {
      if (!h.downloadBlob(document, window, filename, blob, undefined, { revokeMs: 60000 })) throw new Error(CANNOT_SAVE_SAID);
      return;
    }
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    var ok = false;
    try {
      document.body.appendChild(a);
      a.click();
      ok = true;
    } finally {
      if (a.parentNode) a.parentNode.removeChild(a);
      setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, ok ? 60000 : 0);
    }
  }

  function saveFile() {
    if (!built) return;
    try {
      downloadBlob(new Blob([built.html], { type: 'text/html;charset=utf-8' }), built.name);
    } catch (_) {
      $('after-save').hidden = true;
      buildProblem(null, CANNOT_SAVE_SAID);
      announce(CANNOT_SAVE_SAID);
      return;
    }
    $('after-save').hidden = false;
    $('after-save').focus();
    announce('Saved ' + built.name + '.');
  }

  function saveBatchZip() {
    setText('batch-problem', '');
    var list = batchList();
    if (list.names.length < 2) { setText('batch-problem', 'Enter at least 2 code names to save a .zip.'); return; }
    if (!built || !built.baseHtml) { setText('batch-problem', 'Build the file first.'); return; }
    if (!window.AlloPacketZip || typeof window.AlloPacketZip.create !== 'function') {
      setText('batch-problem', 'The zip helper did not load. Load the page again.');
      return;
    }
    try {
      var zip = window.AlloPacketZip.create();
      var enc = new TextEncoder();
      list.names.forEach(function (who) {
        var html = maze.withCodeName(built.baseHtml, who);
        var fname = maze.fileName(built.lesson.title, built.mode, who);
        zip.add(fname, enc.encode(html));
      });
      var parts = zip.finish();
      var zname = built.plain.replace(/\.html$/, '') + '__' + list.names.length + '-students.zip';
      downloadBlob(new Blob(parts, { type: 'application/zip' }), zname);
      setText('batch-said', 'Saved ' + zname + ' (' + fileSize(zip.bytes) + ').');
    } catch (err) {
      setText('batch-problem', (err && err.message) || 'Could not create the .zip file.');
    }
  }

  function gotoStep(next, focusHeading) {
    if (next >= 2) {
      var p1 = validateStep1();
      setText('step-1-problem', p1);
      if (p1) return;
    }
    if (next === 3) {
      var p2 = validateStep2();
      setText('step-2-problem', p2);
      if (p2) {
        if (step !== 2) {
          step = 2;
          syncQrSwitch();
          [1, 2, 3].forEach(function (n) {
            var sec = $('step-' + n);
            if (sec) sec.hidden = n !== 2;
            var tab = document.querySelector('.step-tab[data-go="' + n + '"]');
            if (tab) {
              if (n === 2) tab.setAttribute('aria-current', 'step');
              else tab.removeAttribute('aria-current');
            }
          });
          drawStep2();
          setText('step-2-problem', p2);
        }
        return;
      }
    }
    if (step === 3 && next !== 3) buildRun++;
    step = next;
    syncQrSwitch();
    [1, 2, 3].forEach(function (n) {
      var sec = $('step-' + n);
      if (sec) sec.hidden = n !== step;
      var tab = document.querySelector('.step-tab[data-go="' + n + '"]');
      if (tab) {
        if (n === step) tab.setAttribute('aria-current', 'step');
        else tab.removeAttribute('aria-current');
      }
    });
    if (step === 1) drawStep1();
    if (step === 2) drawStep2();
    if (step === 3) {
      $('f-title').value = state.title || '';
      buildNow();
    }
    if (focusHeading) {
      var h = $('step-' + step + '-title');
      if (h && typeof h.focus === 'function') {
        h.focus();
        scrollIntoViewRespectingMotion(h, { block: 'start' });
      }
      announce('Step ' + step + ' of 3.');
    }
  }

  var reopenPending = null;
  var pendingAutoScript = false;

  function openPendingMazeScript() {
    if (!pendingAutoScript) return;
    pendingAutoScript = false;
    if (!built || !state || state.mode === 'probe') return;
    ensurePrintCards().then(function (pc) {
      if (built && state && state.mode !== 'probe' && pc && typeof pc.openMazeDiScript === 'function') {
        pc.openMazeDiScript(mazeDiScriptState(currentGenerated(), built));
      }
    }).catch(function () {});
  }

  function showReopenNote(line, notes, page) {
    setText('reopen-line', line);
    var lineEl = $('reopen-line');
    if (lineEl) {
      lineEl.setAttribute('role', 'status');
      lineEl.setAttribute('aria-live', 'polite');
    }
    var ul = $('reopen-list');
    ul.textContent = '';
    (notes || []).forEach(function (n) { ul.appendChild(el('li', '', n)); });
    var link = $('reopen-page');
    if (page && page.href) {
      link.href = page.href;
      link.textContent = 'Open ' + (page.name || 'that page');
      link.hidden = false;
    } else {
      link.hidden = true;
    }
    $('reopen-note').hidden = false;
    $('reopen-note').focus();
  }

  function handleReopenBytes(bytes, fileName) {
    var u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    var res = maze.readMazePacket(u8, verifyCore);
    if (!res.ok) {
      var handoff = window.AlloPacketHandoff;
      var owner = handoff && typeof handoff.ownerPage === 'function' ? handoff.ownerPage(u8, verifyCore) : null;
      var targetPage = (owner && owner.href !== 'packets-maze.html') ? owner : res.page;
      if (targetPage && targetPage.href && targetPage.href !== 'packets.html' && targetPage.href !== 'packets-maze.html') {
        reopenPending = {
          file: { name: String(fileName || 'packet.html').slice(0, 120), bytes: u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength) },
          href: targetPage.href,
          hash: targetPage.hash || (targetPage.href === 'packets-results.html' ? ((handoff && handoff.RESULTS_HASH) || '#import-results') : ((handoff && handoff.HASH) || '#open-file')),
        };
      } else {
        reopenPending = null;
      }
      showReopenNote(res.why || 'Could not read that file.', res.notes, targetPage);
      return;
    }
    reopenPending = null;
    state.passageId = res.passageId || '';
    state.title = res.title || state.title;
    state.passage = res.passage || state.passage;
    state.mode = res.mode || 'probe';
    state.everyN = res.everyN || maze.DEFAULT_EVERY_N;
    state.overrides = res.overrides || {};
    state.form = res.form || 'Form A';
    state.untimed = !!res.untimed;
    state.discontinueAfter3Errors = !!res.discontinueAfter3Errors;
    state.timeMin = res.timeLimitS ? Math.max(1, Math.round(res.timeLimitS / 60)) : 3;
    state.includeWarmup = res.includeWarmup !== false;
    state.homeLanguages = Array.isArray(res.homeLanguages) ? res.homeLanguages.slice() : [];
    state.glossaryText = formatGlossaryText(res.bilingualGlossary || {});
    state.stationMode = !!res.stationMode;
    state.qrPublicKey = typeof res.qrPublicKey === 'string' ? res.qrPublicKey : '';
    state.readAloud = state.mode === 'practice' && res.readAloud === true;
    if ($('f-batch-names')) $('f-batch-names').value = res.learner || '';
    if ($('f-teacher-code')) $('f-teacher-code').value = '';
    remember();
    var reopenErr = validateStep1();
    if (reopenErr) {
      gotoStep(1, false);
      setText('step-1-problem', reopenErr);
      showReopenNote('Loaded "' + res.title + '" into Step 1 — review the passage before continuing.', (res.notes || []).concat([reopenErr]), null);
    } else {
      gotoStep(2, false);
      showReopenNote('Loaded "' + res.title + '" into the Maze editor.', res.notes, null);
    }
  }

  function handleReopenFile(file) {
    if (!file) return;
    if (!isFileWithinLimit(file, MAX_REOPEN_BYTES)) {
      reopenPending = null;
      showReopenNote('That file is larger than 60 MB.', [], null);
      return;
    }
    var reader = new FileReader();
    reader.onload = function () { handleReopenBytes(new Uint8Array(reader.result), file.name); };
    reader.onerror = function () {
      reopenPending = null;
      showReopenNote('This browser could not read that file.', [], null);
    };
    reader.readAsArrayBuffer(file);
  }

  function extractMazeFormLetter(raw) {
    var m = /^(?:form\s*)?(AA|BB|CC|DD|[A-Z])$/i.exec(String(raw || '').trim());
    return m ? m[1].toUpperCase() : '';
  }

  function applyCbmMazeDraft(draft) {
    if (!draft || typeof draft !== 'object' || draft.kind !== 'cbm_maze') return false;
    var formLetter = extractMazeFormLetter(draft.recommendedForm) || extractMazeFormLetter(draft.form) || 'B';
    var formLabel = 'Form ' + formLetter;
    var passages = maze && typeof maze.passages === 'function' ? maze.passages() : [];
    var currentPassage = passages.filter(function (p) { return p && p.id === state.passageId; })[0] || null;
    var requestedBand = typeof draft.bandKey === 'string' && /^(?:2-3|4-5|6-8|9-12|hilo-6-12)$/.test(draft.bandKey.trim()) ? draft.bandKey.trim() : '';
    var targetBand = requestedBand || (currentPassage ? currentPassage.bandKey : '');
    var matched = null;
    if (targetBand) {
      matched = passages.filter(function (p) {
        return p && p.bandKey === targetBand && String(p.form || '').toUpperCase() === formLetter;
      })[0] || null;
    }
    if (!matched) {
      matched = passages.filter(function (p) {
        return p && String(p.form || '').toUpperCase() === formLetter;
      })[0] || null;
    }
    if (requestedBand && matched && matched.bandKey === requestedBand) activeBandFilter = requestedBand;
    state.mode = (draft.mode === 'probe' || draft.mode === 'check') ? 'probe' : 'practice';
    state.form = formLabel;
    if (matched) {
      state.passageId = matched.id;
      state.passage = matched.passage;
      state.everyN = matched.everyN || maze.DEFAULT_EVERY_N;
      state.overrides = {};
      activeBlankIdx = -1;
    }
    var isProbeFollowup = state.mode === 'probe';
    var cleanTitle = typeof draft.title === 'string' && draft.title.trim()
      ? draft.title.replace(/\s+/g, ' ').trim().slice(0, 80)
      : ((isProbeFollowup ? 'Maze Check — ' : 'Maze Practice — ') + formLabel);
    state.title = cleanTitle;
    if ($('f-title')) $('f-title').value = state.title;
    remember();
    var wantScript = draft.openScript === true && state.mode !== 'probe';
    if (wantScript) {
      pendingAutoScript = true;
      gotoStep(3, false);
    } else {
      gotoStep(1, false);
    }
    syncPaperControls();

    var studentCodes = [];
    if (Array.isArray(draft.studentCodes)) {
      draft.studentCodes.forEach(function (code) {
        var c = String(code || '').replace(/\s+/g, ' ').trim().slice(0, 40);
        if (c && studentCodes.indexOf(c) < 0 && studentCodes.length < 40) studentCodes.push(c);
      });
    }
    if (studentCodes.length && $('f-batch-names')) {
      $('f-batch-names').value = studentCodes.join('\n');
      drawBatch();
    }
    var lastFormLetter = extractMazeFormLetter(draft.lastForm);
    var focusSummary = typeof draft.focusSummary === 'string' ? draft.focusSummary.replace(/\s+/g, ' ').trim().slice(0, 240) : '';
    var bannerLine = 'Follow-up ready: Maze ' + (isProbeFollowup ? 'Check' : 'Practice') + ' on parallel Form ' + formLetter + '.';
    var notes = [];
    if (studentCodes.length) notes.push('Students: ' + studentCodes.join(', ') + '.');
    if (lastFormLetter) notes.push('Rotated from Form ' + lastFormLetter + ' to parallel Form ' + formLetter + '.');
    if (draft.ceilingFlagged) notes.push('Note: 3-consecutive-error caution was recorded on the previous check.');
    if (focusSummary) notes.push('Focus: ' + focusSummary + (/[.!?]$/.test(focusSummary) ? '' : '.'));
    if (matched) notes.push('Passage selected: ' + matched.title + ' (' + formLabel + ').');
    showReopenNote(bannerLine, notes, null);
    announce(bannerLine);
    return true;
  }

  function checkHandoff() {
    var handoff = window.AlloPacketHandoff;
    if (!handoff) return;
    var h = window.location ? window.location.hash : '';
    var draftHash = handoff.DRAFT_HASH || '#import-draft';
    if (h === draftHash && typeof handoff.takeDraft === 'function') {
      try { window.history.replaceState(null, '', window.location.href.split('#')[0]); } catch (_) {}
      handoff.takeDraft().then(function (draft) {
        if (draft && draft.kind === 'cbm_maze') {
          applyCbmMazeDraft(draft);
        } else {
          showReopenNote('The follow-up draft is not here any more. Choose a passage and mode below.', [], null);
        }
      }, function () {
        showReopenNote('This browser could not bring the follow-up draft over. Choose a passage and mode below.', [], null);
      });
      return;
    }
    if (typeof handoff.take !== 'function' || h !== (handoff.HASH || '#open-file')) return;
    try { window.history.replaceState(null, '', window.location.href.split('#')[0]); } catch (_) {}
    handoff.take().then(function (file) {
      if (file && file.bytes) {
        var wantHandedScript = file.openScript === true;
        handleReopenBytes(file.bytes, file.name);
        if (wantHandedScript && state && state.mode !== 'probe' && state.mode !== 'check' && !validateStep1()) {
          pendingAutoScript = true;
          gotoStep(3, false);
        }
      }
    }, function () {});
  }

  function wireEvents() {
    $('f-passage').addEventListener('input', function (e) {
      state.passage = e.target.value;
      state.passageId = '';
      state.overrides = {};
      remember();
      updatePassageStats();
      if (window.AlloPacketPicker) drawPassages();
      if (readAloudWanted()) {
        clearTimeout(raTimer);
        raTimer = setTimeout(drawReadAloudLine, 400);
      }
    });

    if ($('f-read-aloud')) {
      $('f-read-aloud').addEventListener('change', function (e) {
        state.readAloud = state.mode === 'practice' && !!e.target.checked;
        remember();
        drawReadAloudLine();
      });
    }

    var modeRadios = document.querySelectorAll('input[name="mode"]');
    for (var mi = 0; mi < modeRadios.length; mi++) {
      modeRadios[mi].addEventListener('change', function (e) {
        state.mode = e.target.value === 'practice' ? 'practice' : 'probe';
        remember();
        drawStep1();
      });
    }

    $('f-form').addEventListener('input', function (e) { state.form = e.target.value; syncPaperFormSelect($('f-paper-form'), state.form); remember(); });
    $('f-time-min').addEventListener('input', function (e) { state.timeMin = Number(e.target.value) || 3; remember(); updatePassageStats(); });
    $('f-untimed').addEventListener('change', function (e) {
      state.untimed = !!e.target.checked;
      $('f-time-min').disabled = state.untimed;
      remember();
      updatePassageStats();
    });
    $('f-warmup').addEventListener('change', function (e) { state.includeWarmup = !!e.target.checked; remember(); });
    if ($('f-discontinue-3')) {
      $('f-discontinue-3').addEventListener('change', function (e) { state.discontinueAfter3Errors = !!e.target.checked; remember(); });
    }

    $('f-every-n').addEventListener('change', function (e) {
      state.everyN = Number(e.target.value) || maze.DEFAULT_EVERY_N;
      state.overrides = {};
      activeBlankIdx = -1;
      remember();
      drawStep2PreviewAndTargets();
    });
    $('reset-overrides').addEventListener('click', function () {
      state.overrides = {};
      activeBlankIdx = -1;
      remember();
      drawStep2PreviewAndTargets();
      announce('Reset all blank choices to automatic selection.');
    });

    $('f-glossary').addEventListener('input', function (e) { state.glossaryText = e.target.value; remember(); updateSupportsSummary(); });
    $('f-qr-key').addEventListener('input', function (e) { state.qrPublicKey = e.target.value; remember(); updateSupportsSummary(); });
    $('f-station-mode').addEventListener('change', function (e) { state.stationMode = !!e.target.checked; remember(); updateSupportsSummary(); });

    var titleTimer = 0;
    $('f-title').addEventListener('input', function (e) {
      state.title = e.target.value;
      remember();
      clearTimeout(titleTimer);
      titleTimer = setTimeout(function () { if (step === 3) buildNow(); }, 180);
    });

    $('f-batch-names').addEventListener('input', function () {
      var list = batchList();
      var nextSingle = list.names.length === 1 ? list.names[0] : '';
      drawBatch();
      if (step === 3 && nextSingle !== builtLearner) buildNow();
    });
    if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountBatchListHelper === 'function') {
      window.AlloPacketHandoff.mountBatchListHelper($('f-batch-names'), { maxNames: MAX_STUDENTS, announce: announce });
    }

    var tabs = document.querySelectorAll('.step-tab[data-go]');
    for (var ti = 0; ti < tabs.length; ti++) {
      (function (tab) {
        tab.addEventListener('click', function () { gotoStep(Number(tab.getAttribute('data-go')) || 1, true); });
      })(tabs[ti]);
    }
    $('next-1').addEventListener('click', function () { gotoStep(2, true); });
    $('back-2').addEventListener('click', function () { gotoStep(1, true); });
    $('next-2').addEventListener('click', function () { gotoStep(3, true); });
    $('back-3').addEventListener('click', function () { gotoStep(2, true); });
    $('retry').addEventListener('click', buildNow);
    $('fix-choices').addEventListener('click', function () { gotoStep(2, true); });
    $('save').addEventListener('click', saveFile);
    $('batch-make').addEventListener('click', saveBatchZip);
    if ($('paper-maze-fold')) {
      $('paper-maze-fold').addEventListener('toggle', function () {
        var sheet = $('paper-maze-sheet');
        if (sheet && sheet.getAttribute('data-ready') === '1') {
          sheet.hidden = !$('paper-maze-fold').open;
        }
      });
    }
    if ($('f-paper-key')) {
      $('f-paper-key').addEventListener('change', function () {
        if (built) drawPaperSheet(currentGenerated(), built);
      });
    }
    if ($('f-paper-form')) {
      $('f-paper-form').addEventListener('change', function (e) {
        state.form = e.target.value || 'Form A';
        if ($('f-form')) $('f-form').value = state.form;
        remember();
        if (step === 3) buildNow();
        else if (built) drawPaperSheet(currentGenerated(), built);
      });
    }
    if ($('f-paper-font')) {
      $('f-paper-font').addEventListener('change', function (e) {
        state.paperFont = normalizePrintFont(e.target.value);
        remember();
        if (built) drawPaperSheet(currentGenerated(), built);
      });
    }
    if ($('f-paper-page-size')) {
      $('f-paper-page-size').addEventListener('change', function (e) {
        state.paperPageSize = e.target.value === 'a4' ? 'a4' : 'letter';
        remember();
        if (built) drawPaperSheet(currentGenerated(), built);
      });
    }
    if ($('f-docx-density')) {
      $('f-docx-density').addEventListener('change', function () {
        if (built) drawPaperSheet(currentGenerated(), built);
      });
    }
    if ($('f-ws-reflection')) {
      $('f-ws-reflection').addEventListener('change', function (e) {
        state.wsReflection = !!e.target.checked;
        remember();
        if (built) drawPaperSheet(currentGenerated(), built);
      });
    }
    if ($('print-paper-maze')) {
      $('print-paper-maze').addEventListener('click', function () {
        if (!built) return;
        drawPaperSheet(currentGenerated(), built);
        if (typeof window.print === 'function') window.print();
      });
    }
    if ($('print-maze-di-script')) {
      $('print-maze-di-script').addEventListener('click', function () {
        if (!built || (state && state.mode === 'probe')) return;
        ensurePrintCards().then(function (pc) {
          if (pc && typeof pc.openMazeDiScript === 'function') {
            pc.openMazeDiScript(mazeDiScriptState(currentGenerated(), built));
          }
        }).catch(function () {
          announce('Could not open the Teacher script on this browser.');
        });
      });
    }
    if ($('download-docx')) {
      $('download-docx').addEventListener('click', function () { downloadDocx(); });
    }
    mountMazeTviExports();
    if ($('download-bundle')) {
      $('download-bundle').addEventListener('click', function () { downloadMazeClassroomBundle(); });
    }
    if ($('btn-maze-read-along')) {
      $('btn-maze-read-along').addEventListener('click', function () {
        var practice = built;
        if (!practice || practice.mode !== 'practice' || state.mode !== 'practice') return;
        var passageText = String((state && state.passage) || '').trim();
        if (!passageText) { setText('maze-practice-status', 'Add a passage first.'); return; }
        var btn = $('btn-maze-read-along');
        btn.disabled = true;
        setText('maze-practice-status', 'Preparing the Read-Along file…');
        var loadRa = function () {
          if (window.AlloPacketReadAlong && typeof window.AlloPacketReadAlong.buildReadAlongPacket === 'function') {
            return Promise.resolve(window.AlloPacketReadAlong);
          }
          return new Promise(function (resolve, reject) {
            var s = document.createElement('script');
            s.src = 'packet_read_along_builder.js';
            s.async = true;
            s.onload = function () {
              if (window.AlloPacketReadAlong && typeof window.AlloPacketReadAlong.buildReadAlongPacket === 'function') resolve(window.AlloPacketReadAlong);
              else reject(new Error('Read-Along builder did not load.'));
            };
            s.onerror = function () { reject(new Error('Could not load packet_read_along_builder.js')); };
            (document.head || document.body || document.documentElement).appendChild(s);
          });
        };
        loadRa().then(function (ra) {
          if (practice !== built || state.mode !== 'practice') return;
          var rawTitle = String((state && state.title) || 'Maze Passage').trim();
          if (passageText.length > ra.MAX_CHARS || ra.sentenceCount(passageText) > ra.MAX_SENTENCES) {
            throw new Error('Shorten the passage to ' + ra.MAX_CHARS + ' characters and ' + ra.MAX_SENTENCES + ' sentences or fewer to include the full text.');
          }
          var made = ra.lessonFromReadAlong({
            loader: loader,
            title: (rawTitle + ' — Fluency Read-Along').slice(0, 80),
            text: passageText,
            clips: {},
            deviceVoice: true,
            phraseCues: true,
            fluencyPath: true,
            echoRead: true,
          });
          var pkt = ra.buildReadAlongPacket({ made: made, loader: loader });
          var slug = rawTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'maze-passage';
          var fileName = slug + '__phrase-cued-read-along.html';
          downloadBlob(new Blob([pkt.html], { type: 'text/html;charset=utf-8' }), fileName);
          setText('maze-practice-status', 'Download started for ' + fileName + '.');
        }).catch(function (err) {
          setText('maze-practice-status', 'Could not make the Read-Along file. ' + String((err && err.message) || err));
        }).finally(function () {
          btn.disabled = false;
        });
      });
    }
    if ($('btn-maze-family-slip')) {
      $('btn-maze-family-slip').addEventListener('click', function () {
        var practice = built;
        if (!practice || practice.mode !== 'practice' || state.mode !== 'practice') return;
        var btn = $('btn-maze-family-slip');
        btn.disabled = true;
        setText('maze-practice-status', 'Preparing the discussion sheet…');
        var loadFn = function () {
          if (window.AlloPacketFamilyNote && typeof window.AlloPacketFamilyNote.buildFamilyPracticeNoteHtml === 'function') {
            return Promise.resolve(window.AlloPacketFamilyNote);
          }
          return new Promise(function (resolve, reject) {
            var s = document.createElement('script');
            s.src = 'packets_family_note.js';
            s.async = true;
            s.onload = function () {
              if (window.AlloPacketFamilyNote && typeof window.AlloPacketFamilyNote.buildFamilyPracticeNoteHtml === 'function') resolve(window.AlloPacketFamilyNote);
              else reject(new Error('Family note builder did not load.'));
            };
            s.onerror = function () { reject(new Error('Could not load packets_family_note.js')); };
            (document.head || document.body || document.documentElement).appendChild(s);
          });
        };
        loadFn().then(function (fnApi) {
          if (practice !== built || state.mode !== 'practice') return;
          var rawTitle = String((state && state.title) || 'Maze Reading Passage').trim();
          var genNow = currentGenerated();
          var seen = Object.create(null);
          var items = [];
          if (genNow && Array.isArray(genNow.items)) {
            genNow.items.forEach(function (it) {
              var w = String((it && it.answer) || '').trim();
              var k = w.toLowerCase();
              if (w && w.length >= 4 && !seen[k] && items.length < 6) {
                seen[k] = true;
                items.push({ primary: w, secondary: 'Spot this word in the reading and tell what it means.' });
              }
            });
          }
          if (!items.length) items.push({ primary: rawTitle, secondary: 'Ask your student to retell the main idea in 1-2 sentences.' });
          var hLang = (state && Array.isArray(state.homeLanguages) && state.homeLanguages[0]) || 'en';
          var html = fnApi.buildFamilyPracticeNoteHtml({
            title: rawTitle,
            studioLabel: 'AlloFlow Maze Reading',
            homeLang: hLang,
            literacySkill: 'comprehension_talk',
            items: items,
            stationBilingual: window.AlloPacketStationBilingual,
          });
          var slug = rawTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'maze-reading';
          var fileName = slug + '__family-reading-slip.html';
          downloadBlob(new Blob([html], { type: 'text/html;charset=utf-8' }), fileName);
          setText('maze-practice-status', 'Download started for ' + fileName + '.');
        }).catch(function (err) {
          setText('maze-practice-status', 'Could not make the discussion sheet. ' + String((err && err.message) || err));
        }).finally(function () { btn.disabled = false; });
      });
    }

    function formatMazeExaminerDirections() {
      var isCheck = state && state.mode === 'probe';
      var mins = Math.max(1, Math.min(30, Math.round(Number(state && state.timeMin) || 3)));
      var title = String((state && state.title) || 'Maze Reading').trim();
      var timing = isCheck
        ? (state.untimed ? 'Untimed accommodation (no countdown clock)' : (mins + '-minute countdown'))
        : 'Untimed practice mode';
      var readAloudOn = !isCheck && !!(state && state.readAloud);
      var lines = [];
      lines.push('Maze Reading \u2014 Examiner Directions (' + title + ')');
      lines.push('Mode: ' + (isCheck ? 'Timed reading check' : 'Practice') + ' \u00b7 Timing: ' + timing);
      lines.push('Read aloud: ' + (readAloudOn ? 'On (students can hear sentences and choices read aloud)' : 'Off (silent independent reading)'));
      lines.push('Say to student: "Read the passage carefully. Whenever you see three word choices in a box, pick the one word that makes the best sense in the sentence.' + (isCheck && !state.untimed ? (' Work steadily until the ' + mins + '-minute timer ends.') : '') + '"');
      lines.push('Scoring guide: CBM-Maze score = correct minus incorrect (floor 0, up to 3 consecutive errors). Informal classroom check generated offline without AI.');
      if (state && Array.isArray(state.homeLanguages) && state.homeLanguages.length) {
        lines.push('Home-language directions included: ' + state.homeLanguages.join(', ') + '.');
      }
      return lines.join('\n');
    }
    function mountMazeDirectionsCopy() {
      var saveBtn = $('save');
      if (!saveBtn || !saveBtn.parentNode || $('maze-copy-directions')) return;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'maze-copy-directions';
      btn.className = 'btn btn-text';
      btn.textContent = 'Copy examiner directions';
      btn.setAttribute('data-copy-examiner-directions', '1');
      btn.addEventListener('click', function () {
        var text = formatMazeExaminerDirections();
        var onCopied = function () {
          btn.textContent = 'Copied';
          window.setTimeout(function () { btn.textContent = 'Copy examiner directions'; }, 2000);
          setText('live-status', 'Copied examiner directions to clipboard.');
        };
        copyTextSafe(text, onCopied, function () {
          setText('live-status', 'Could not copy examiner directions on this browser.');
        });
      });
      saveBtn.parentNode.appendChild(btn);
    }
    mountMazeDirectionsCopy();
    ensureLiveStatus();
    mountCvdToggle();
    document.addEventListener('keydown', function (ev) {
      if (!ev || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      var tgt = ev.target;
      var tag = tgt && tgt.tagName ? String(tgt.tagName).toUpperCase() : '';
      var k = String(ev.key || '').toLowerCase();
      if (k === 'escape') {
        if ($('reopen-note') && !$('reopen-note').hidden) {
          ev.preventDefault();
          reopenPending = null;
          $('reopen-note').hidden = true;
          if ($('reopen-choose') && typeof $('reopen-choose').focus === 'function') { try { $('reopen-choose').focus(); } catch (_) {} }
          announce('Closed file note.');
          return;
        }
        var openDetails = (tgt && typeof tgt.closest === 'function' && tgt.closest('details[open]')) || document.querySelector('details[open]');
        if (openDetails) {
          ev.preventDefault();
          openDetails.open = false;
          var sumEl = openDetails.querySelector('summary');
          if (sumEl && typeof sumEl.focus === 'function') { try { sumEl.focus(); } catch (_) {} }
          announce('Closed panel.');
        }
        return;
      }
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (tgt && tgt.isContentEditable)) return;
      if (k === 'c' && !ev.shiftKey) {
        var btn = $('mz-cvd-toggle');
        if (btn) { ev.preventDefault(); btn.click(); }
        return;
      }
      if (k === 'arrowright' || k === 'arrowleft' || k === 'home' || k === 'end') {
        var bar = tgt && typeof tgt.closest === 'function' && tgt.closest('#passage-band-bar');
        if (bar) {
          var items = Array.prototype.filter.call(bar.querySelectorAll('button'), function (elBtn) {
            return elBtn && !elBtn.hidden && !elBtn.disabled;
          });
          var idx = items.indexOf(tgt);
          if (idx >= 0 && items.length >= 2) {
            var nextIdx = k === 'arrowright' ? (idx + 1) % items.length
              : k === 'arrowleft' ? (idx - 1 + items.length) % items.length
              : k === 'home' ? 0 : items.length - 1;
            ev.preventDefault();
            if (items[nextIdx] && typeof items[nextIdx].focus === 'function') items[nextIdx].focus();
          }
        }
      }
    });

    $('reopen-choose').addEventListener('click', function () { $('reopen-file').click(); });
    $('reopen-file').addEventListener('change', function (e) {
      if (e.target.files && e.target.files[0]) handleReopenFile(e.target.files[0]);
      e.target.value = '';
    });
    $('reopen-close').addEventListener('click', function () { reopenPending = null; $('reopen-note').hidden = true; });
    if ($('reopen-page')) {
      $('reopen-page').addEventListener('click', function (event) {
        var handoff = window.AlloPacketHandoff;
        if (!reopenPending || !handoff || typeof handoff.redirect !== 'function') return;
        event.preventDefault();
        var target = reopenPending;
        reopenPending = null;
        handoff.redirect(target.file, target.href, target.hash).catch(function () { window.location.href = target.href; });
      });
    }
    var reopenBox = $('reopen');
    reopenBox.addEventListener('dragover', function (e) { e.preventDefault(); reopenBox.classList.add('is-dropping'); });
    reopenBox.addEventListener('dragleave', function () { reopenBox.classList.remove('is-dropping'); });
    reopenBox.addEventListener('drop', function (e) {
      e.preventDefault();
      reopenBox.classList.remove('is-dropping');
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) handleReopenFile(e.dataTransfer.files[0]);
    });

    $('forget').addEventListener('click', function () {
      try { var ls = safeLocalStorage(); if (ls && typeof ls.removeItem === 'function') ls.removeItem(STORE_KEY); } catch (_) {}
      if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.clearSavedQrPublicKey === 'function') window.AlloPacketHandoff.clearSavedQrPublicKey();
      state = defaultState();
      if ($('f-teacher-code')) $('f-teacher-code').value = '';
      if ($('f-qr-key') && $('f-qr-key')._alloQrHelper) $('f-qr-key')._alloQrHelper.sync('');
      setText('forget-said', 'Choices removed on this device.');
      gotoStep(1, false);
      syncPaperControls();
      drawBilingualPills();
      updateSupportsSummary();
    });
  }

  function start() {
    maze = window.AlloPacketMaze || null;
    loader = window.AlloWordSoundsTakeHome || null;
    bilingualMod = window.AlloPacketStationBilingual || null;
    verifyCore = window.AlloPacketVerify || null;
    if (typeof window.createWordSoundsWordlist === 'function') {
      try { wordlist = window.createWordSoundsWordlist(); } catch (_) { wordlist = null; }
    }

    $('loading').hidden = true;
    if (!maze || !loader) {
      $('load-problem').hidden = false;
      return;
    }
    $('reopen').hidden = false;
    state = recall();
    var helper = window.AlloPacketTeacherDrafts;
    if (helper) drafts = helper.stateEditor({
      editor: 'maze', initial: defaultState(), get: function () { return state; },
      fields: 'f-paper-key f-paper-form f-docx-density',
      capture: function (s, media) {
        if (media.local && s.readAloud) {
          s.readAloud = false;
          media.omit('Read aloud starts off in a browser copy');
        }
      },
      apply: function (next, startup) {
        state = next;
        if (startup) return;
        resetPreview();
        built = null;
        drawBilingualPills();
        gotoStep(1, true);
      }
    });
    if (drafts) drafts.loadLocal();
    // A specific choice on the home page takes precedence over the last mode.
    // Direct visits, files and follow-up drafts keep their own settings.
    var MAZE_FROM_MAP = {
      console: { label: 'District Console', href: 'packets-district-console.html' },
      'district-console': { label: 'District Console', href: 'packets-district-console.html' },
      'week-planner': { label: 'Weekly Rotation Planner', href: 'packets-week-planner.html' },
      week: { label: 'Weekly Rotation Planner', href: 'packets-week-planner.html' },
      'lesson-block': { label: 'Small-Group Lesson Block', href: 'packets-lesson-block.html' },
      block: { label: 'Small-Group Lesson Block', href: 'packets-lesson-block.html' },
      results: { label: 'Add up results', href: 'packets-results.html' },
      progress: { label: 'My Reading & Math Progress', href: 'packets-my-progress.html' },
      alloflow: { label: 'AlloFlow', href: 'packets.html' },
    };
    var rawStartHash = String(window.location.hash || '');
    var startKind = '', hasScriptFlag = false, startTitle = '', startPassage = '', startFrom = '', hasAnyHashParam = false;
    var startLearners = [], startWords = [];
    if (rawStartHash && rawStartHash.charAt(0) === '#' && rawStartHash !== '#import-draft' && rawStartHash !== '#open-file') {
      rawStartHash.slice(1).split('&').forEach(function (seg) {
        var trimmed = String(seg || '').trim();
        if (!trimmed) return;
        var low = trimmed.toLowerCase();
        if (low === 'check-mode' || low === 'mode=check' || low === 'mode=probe') { startKind = 'check'; hasAnyHashParam = true; return; }
        if ((low === 'practice-mode' || low === 'mode=practice') && startKind !== 'check') { startKind = 'practice'; hasAnyHashParam = true; return; }
        if (low === 'script=1') { hasScriptFlag = true; hasAnyHashParam = true; return; }
        var eq = trimmed.indexOf('=');
        if (eq <= 0) return;
        var k = trimmed.slice(0, eq).trim().toLowerCase();
        var decV = trimmed.slice(eq + 1);
        try { decV = decodeURIComponent(decV.replace(/\+/g, ' ')); } catch (_) {}
        if (k === 'title') { startTitle = decV.replace(/\s+/g, ' ').trim().slice(0, 80); hasAnyHashParam = true; }
        else if (k === 'passage' || k === 'text') { startPassage = decV.trim().slice(0, 4500); hasAnyHashParam = true; }
        else if (k === 'from') { startFrom = decV.trim().toLowerCase().slice(0, 40); hasAnyHashParam = true; }
        else if (k === 'learners' || k === 'learner') {
          hasAnyHashParam = true;
          var seenL = Object.create(null);
          decV.split(/[\r\n,;]+/).forEach(function (tok) {
            var clean = String(tok || '').replace(/[^\w .-]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
            if (!clean || /^smallgroup$/i.test(clean) || seenL[clean.toLowerCase()] || startLearners.length >= MAX_STUDENTS) return;
            seenL[clean.toLowerCase()] = true;
            startLearners.push(clean);
          });
        } else if (k === 'words') {
          hasAnyHashParam = true;
          var seenW = Object.create(null);
          decV.split(/[\r\n,;]+/).forEach(function (tok) {
            var cw = String(tok || '').replace(/[^A-Za-z0-9' -]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 48);
            if (!cw || seenW[cw.toLowerCase()] || startWords.length >= 16) return;
            seenW[cw.toLowerCase()] = true;
            startWords.push(cw);
          });
        }
      });
    }
    var loadedCustomPassage = false;
    if (startPassage) {
      state.passageId = '';
      state.passage = startPassage;
      if (startTitle) state.title = startTitle;
      state.overrides = {};
      activeBlankIdx = -1;
      loadedCustomPassage = true;
    }
    if (startLearners.length && $('f-batch-names')) {
      $('f-batch-names').value = startLearners.join('\n');
      if ($('batch')) $('batch').open = true;
    }
    var startWithScript = false;
    if (startKind || hasScriptFlag || loadedCustomPassage || hasAnyHashParam) {
      if (startKind || hasScriptFlag) {
        state.mode = startKind === 'check' ? 'probe' : 'practice';
        if (state.mode === 'practice' && hasScriptFlag) startWithScript = true;
      }
      remember(); // Keep the chosen mode/passage on reload after removing the fragment.
      try { window.history.replaceState(null, '', window.location.pathname + (window.location.search || '')); } catch (_) {}
    }
    wireEvents();
    window.addEventListener('pagehide', resetPreview);
    if (startWithScript) {
      pendingAutoScript = true;
      if (validateStep1()) {
        pendingAutoScript = false;
        gotoStep(1, false);
        setText('step-1-problem', 'Pick a starter passage or paste a reading passage first, then open the Teacher script in step 3.');
      } else {
        drawStep1();
        gotoStep(3, false);
      }
    } else if (loadedCustomPassage) {
      drawStep1();
      if (!validateStep1()) gotoStep(2, false);
      else gotoStep(1, false);
      var msgM = 'Loaded passage' + (startFrom === 'alloflow' ? ' from AlloFlow' : '') + ' — review auto-generated Maze blanks and build your offline student file.';
      showReopenNote(msgM, [], null);
      announce(msgM);
    } else {
      gotoStep(1, false);
    }
    if (startFrom || startLearners.length || startWords.length) {
      var fromCtxM = Object.prototype.hasOwnProperty.call(MAZE_FROM_MAP, startFrom) ? MAZE_FROM_MAP[startFrom] : null;
      var step1M = $('step-1');
      if (step1M) {
        var bM = $('maze-handoff-banner');
        if (!bM) {
          bM = el('div', 'note');
          bM.id = 'maze-handoff-banner';
          bM.setAttribute('data-handoff-banner', '');
          bM.setAttribute('role', 'status');
          bM.setAttribute('aria-live', 'polite');
          var anc = $('step-1-title');
          if (anc && anc.parentNode === step1M && anc.nextSibling) step1M.insertBefore(bM, anc.nextSibling);
          else step1M.appendChild(bM);
        }
        bM.textContent = '';
        var mParts = [];
        if (fromCtxM) mParts.push('Launched from ' + fromCtxM.label + (startLearners.length ? (' for ' + startLearners.join(', ')) : '') + '.');
        else if (startLearners.length) mParts.push('Loaded code name' + (startLearners.length === 1 ? '' : 's') + ': ' + startLearners.join(', ') + '.');
        if (startWords.length) mParts.push('Focus words: ' + startWords.join(', ') + '.');
        if (mParts.length) bM.appendChild(el('p', '', mParts.join(' ')));
        if (fromCtxM) {
          var rowM = el('div', 'actions');
          var linkM = el('a', 'btn btn-small', 'Return to ' + fromCtxM.label);
          linkM.href = fromCtxM.href;
          linkM.setAttribute('data-return-context-link', startFrom);
          rowM.appendChild(linkM);
          bM.appendChild(rowM);
        }
        bM.hidden = false;
      }
    }
    syncPaperControls();
    drawBilingualPills();
    updateSupportsSummary();
    checkHandoff();
  }

  window.AlloMazePrint = {
    WS_PRINT_FONTS: WS_PRINT_FONTS,
    getPrintOpts: getPaperPrintOpts,
    buildPrintableMazeHtml: buildPrintableMazeHtml,
    buildDocxModelAndOpts: buildMazeDocxModelAndOpts,
    downloadDocx: downloadDocx,
    downloadClassroomBundle: downloadMazeClassroomBundle,
    mazeDiScriptState: mazeDiScriptState,
    applyDraft: applyCbmMazeDraft,
    checkHandoff: checkHandoff,
    getState: function () { return state; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
