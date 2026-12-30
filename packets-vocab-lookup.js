// Look up a word online (packets-vocab-lookup.html), 2026-11-12: a meaning for a word the vocabulary word list does
// not have, from the Free Dictionary API (api.dictionaryapi.dev, CORS-open, no key; its meanings come from Wiktionary),
// the service the app's dictionary_loader.js uses. This is the one vocabulary page whose rule lets it reach another
// site, and that one address only (connect-src https://api.dictionaryapi.dev, not even this site). Nothing is sent
// until the teacher turns on the switch and presses Look it up; then only the typed word is sent. The switch is never
// kept. The meaning chosen is written into the vocabulary maker's changes (EDITS_KEY of packets-vocab.js, this
// browser's local storage), as the teacher's meaning for that word, marked net: the maker shows it as "from the
// internet, not checked" and the file credits it.
(function () {
  'use strict';

  var win = typeof window === 'object' && window !== null ? window : null;
  var doc = typeof document === 'object' && document !== null ? document : (win && typeof win.document === 'object' ? win.document : null);
  if (!win || !doc || typeof doc.getElementById !== 'function') return;

  var API = 'https://api.dictionaryapi.dev/api/v2/entries/en/';
  var EDITS_KEY = 'alloflow-packets-vocab-edits/1';
  var SOURCE = 'Wiktionary, through the Free Dictionary API (dictionaryapi.dev)';
  var MAX_MEANINGS = 8;
  var MAX_QUEUE = 200;
  var $ = function (id) { return doc.getElementById(id); };
  var el = function (tag, className, text) { var n = doc.createElement(tag); if (className) n.className = className; if (text != null) n.textContent = text; return n; };
  var setText = function (id, text) { var n = $(id); if (n) n.textContent = text; };
  var isObject = function (v) { return !!v && typeof v === 'object' && !Array.isArray(v); };
  var line = function (v, max) { return typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max || 300) : ''; };

  function ensureSrStatus() {
    var node = $('packets-sr-status') || $('vl-sr-status');
    if (!node && doc.body) {
      node = doc.createElement('div');
      node.id = 'packets-sr-status';
      node.className = 'sr-only';
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      node.setAttribute('aria-atomic', 'true');
      doc.body.appendChild(node);
    } else if (node) {
      if (!node.getAttribute('role')) node.setAttribute('role', 'status');
      if (!node.getAttribute('aria-live')) node.setAttribute('aria-live', 'polite');
      if (!node.getAttribute('aria-atomic')) node.setAttribute('aria-atomic', 'true');
    }
    ['look-line', 'use-line'].forEach(function (sid) {
      var sn = $(sid);
      if (sn) {
        if (!sn.getAttribute('aria-live')) sn.setAttribute('aria-live', 'polite');
        if (!sn.getAttribute('aria-atomic')) sn.setAttribute('aria-atomic', 'true');
      }
    });
    return node;
  }
  function announce(msg) {
    var node = ensureSrStatus();
    if (node) node.textContent = String(msg == null ? '' : msg);
  }
  function setStatus(id, text) {
    setText(id, text);
    if (text) announce(text);
  }
  function prefersReducedMotion() {
    try {
      return !!(win && typeof win.matchMedia === 'function' && win.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }
  function scrollIntoViewRespectingMotion(node, opts) {
    if (!node || typeof node.scrollIntoView !== 'function') return;
    var behavior = prefersReducedMotion() ? 'auto' : ((opts && opts.behavior) || 'smooth');
    var block = (opts && opts.block) || 'nearest';
    try { node.scrollIntoView({ behavior: behavior, block: block }); }
    catch (_) { try { node.scrollIntoView(); } catch (__) {} }
  }
  function isEditableTarget(target) {
    if (!target) return false;
    var tag = target.tagName ? String(target.tagName).toUpperCase() : '';
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!target.isContentEditable;
  }
  function isCvdActive() {
    return !!(doc.documentElement && doc.documentElement.getAttribute('data-cvd-palette') === 'okabe-ito');
  }
  function applyCvdPalette(on) {
    var active = !!on;
    if (doc.documentElement) {
      if (active) doc.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
      else doc.documentElement.removeAttribute('data-cvd-palette');
    }
    Array.prototype.forEach.call(doc.querySelectorAll('[data-cvd-toggle="1"]'), function (btn) {
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.textContent = active ? 'Colorblind palette: On' : 'Colorblind palette';
    });
  }
  function toggleCvdPalette() {
    var next = !isCvdActive();
    applyCvdPalette(next);
    announce(next ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
  }
  function mountCvdToggle() {
    var existing = $('vl-cvd-toggle') || doc.querySelector('[data-cvd-toggle="1"]');
    if (existing) {
      applyCvdPalette(isCvdActive());
      return existing;
    }
    var active = isCvdActive();
    var btn = el('button', 'btn btn-text btn-small', active ? 'Colorblind palette: On' : 'Colorblind palette');
    btn.type = 'button';
    btn.id = 'vl-cvd-toggle';
    btn.setAttribute('data-cvd-toggle', '1');
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    btn.addEventListener('click', toggleCvdPalette);
    var lookEl = $('look');
    if (lookEl && lookEl.parentNode) {
      var lookLine = $('look-line');
      if (lookLine && lookLine.parentNode === lookEl.parentNode) lookEl.parentNode.insertBefore(btn, lookLine);
      else lookEl.parentNode.appendChild(btn);
    } else if (doc.body) {
      doc.body.appendChild(btn);
    }
    return btn;
  }
  function applyLookupCues() {
    Array.prototype.forEach.call(doc.querySelectorAll('main .sheet'), function (sec, idx) {
      sec.setAttribute('data-cvd-cue', sec.id === 'found' ? 'lookup-results' : ('lookup-sheet-' + (idx + 1)));
    });
    if ($('look')) $('look').setAttribute('data-cvd-cue', 'lookup-action');
    if ($('use')) $('use').setAttribute('data-cvd-cue', 'save-meaning');
    if ($('look-line')) $('look-line').setAttribute('data-cvd-cue', 'lookup-status');
    if ($('use-line')) $('use-line').setAttribute('data-cvd-cue', 'save-status');
  }

  // A word as the vocabulary maker keys it (packet_vocab_builder.js normalizeWord + keyOf): letters, apostrophes,
  // hyphens and single spaces, 1 to 40 characters, in lower case.
  function wordOf(value) {
    var t = String(value == null ? '' : value);
    t = (t.normalize ? t.normalize('NFC') : t).replace(/\s+/g, ' ').trim().replace(/^[\s"'“”‘’.!?:()[\]{}]+|[\s"“”.!?:()[\]{}]+$/g, '');
    if (!t || t.length > 40) return '';
    var ok;
    try { ok = new RegExp("^[\\p{L}\\p{M}][\\p{L}\\p{M}'’ -]*$", 'u').test(t); } catch (_) { ok = /^[A-Za-z][A-Za-z' -]*$/.test(t); }
    return ok && !/ {2}|--/.test(t) ? t : '';
  }
  function keyOf(word) { return wordOf(word).toLowerCase().replace(/’/g, "'"); }
  function hasWord(sentence, word) {
    var esc = keyOf(word).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (!esc) return false;
    try { return new RegExp('(^|[^\\p{L}\\p{M}])' + esc + '(?![\\p{L}\\p{M}])', 'iu').test(sentence); } catch (_) { return false; }
  }

  // The answer, as a short list: { pos, def, example } for each meaning, the license named by the service.
  function meaningsOf(rows, word) {
    var out = [], license = '', url = '';
    (Array.isArray(rows) ? rows : []).filter(isObject).forEach(function (row) {
      if (!license && isObject(row.license)) license = line(row.license.name, 40);
      if (!url && Array.isArray(row.sourceUrls)) url = line(String(row.sourceUrls[0] || ''), 200);
      (Array.isArray(row.meanings) ? row.meanings : []).filter(isObject).forEach(function (m) {
        (Array.isArray(m.definitions) ? m.definitions : []).filter(isObject).forEach(function (d) {
          var def = line(d.definition).replace(/[.;:]+$/, '');
          if (!def || out.length >= MAX_MEANINGS || out.some(function (o) { return o.def === def; })) return;
          var example = line(d.example);
          out.push({ pos: line(m.partOfSpeech, 20), def: def, example: example && hasWord(example, word) ? example : '' });
        });
      });
    });
    return { list: out, license: license, url: url };
  }

  // Strictly in-memory tab state: consent is never persisted across visits or tabs.
  var allowed = false, queue = [], savedWords = [], savedLabels = [], savedEntries = [];
  var found = null, asked = '';
  function drawSavedDiActions() {
    var backEl = $('back');
    if (!backEl || !backEl.parentNode) return;
    var host = doc.querySelector('[data-lookup-di-actions="1"]');
    if (!savedLabels.length) {
      if (host) host.hidden = true;
      return;
    }
    if (!host) {
      host = el('p', 'actions');
      host.setAttribute('data-lookup-di-actions', '1');
      if (backEl.parentNode.nextSibling) backEl.parentNode.parentNode.insertBefore(host, backEl.parentNode.nextSibling);
      else backEl.parentNode.parentNode.appendChild(host);
    }
    host.hidden = false;
    host.textContent = '';
    var encoded = encodeURIComponent(savedLabels.slice(0, 20).join(','));
    var cardsA = el('a', 'btn', 'Open Word-Card DI drill script');
    cardsA.setAttribute('data-lookup-di-cards', '1');
    cardsA.setAttribute('data-cvd-cue', 'di-action');
    cardsA.href = 'packets-present-export.html#words=' + encoded + '&script=1';
    var vocabA = el('a', 'btn', 'Open Vocabulary Teacher script');
    vocabA.setAttribute('data-lookup-di-vocab', '1');
    vocabA.setAttribute('data-cvd-cue', 'di-action');
    vocabA.href = 'packets-vocab.html#rehearse=' + encoded + '&script=1';
    host.appendChild(cardsA);
    host.appendChild(vocabA);
    var singleWords = savedLabels.filter(function (w) { return /^[A-Za-z][A-Za-z'-]{0,23}$/.test(String(w || '').trim()); }).slice(0, 12);
    if (singleWords.length) {
      var blendA = el('a', 'btn', 'Teach & blend saved words');
      blendA.setAttribute('data-lookup-di-blend', '1');
      blendA.setAttribute('data-cvd-cue', 'di-action');
      blendA.href = 'packets-make.html#rehearse=' + encodeURIComponent(singleWords.join(',')) + '&teach=words';
      host.appendChild(blendA);
    }
    var copyBtn = el('button', 'btn', 'Copy DI intro lines');
    copyBtn.type = 'button';
    copyBtn.setAttribute('data-lookup-di-copy', '1');
    copyBtn.setAttribute('data-cvd-cue', 'di-action');
    copyBtn.addEventListener('click', function () {
      var lines = savedEntries.slice(0, 20).map(function (entry, idx) {
        var bits = [
          (idx + 1) + '. ' + entry.word + ' — Say: "Our word is ' + entry.word + '. Say it with me: ' + entry.word + '."',
          'Plain meaning: "' + entry.word + ' means ' + (entry.def || '') + '."'
        ];
        if (entry.example) bits.push('Example: "' + entry.example + '"');
        bits.push('Partner check: "Tell a partner one example of ' + entry.word + '."');
        return bits.join(' ');
      });
      var out = lines.join('\n');
      var onOk = function () {
        setStatus('use-line', 'Copied Direct Instruction intro lines for ' + savedEntries.length + (savedEntries.length === 1 ? ' word.' : ' words.'));
      };
      var onFail = function () { setText('use-line', out); };
      var viaTa = function () {
        try {
          if (!doc || !doc.body || typeof doc.execCommand !== 'function') return false;
          var prev = doc.activeElement;
          var ta = doc.createElement('textarea');
          ta.value = out;
          ta.readOnly = true;
          ta.style.position = 'fixed'; ta.style.top = '-9999px'; ta.style.left = '-9999px'; ta.style.opacity = '0';
          doc.body.appendChild(ta);
          ta.focus();
          ta.select();
          var ok = false;
          try { ok = !!doc.execCommand('copy'); } catch (_) { ok = false; }
          doc.body.removeChild(ta);
          if (prev && typeof prev.focus === 'function') { try { prev.focus(); } catch (_) {} }
          return ok;
        } catch (_) { return false; }
      };
      var fb = function () { if (viaTa()) onOk(); else onFail(); };
      var _h = win && win.AlloPacketStudioHelpers;
      if (_h && typeof _h.copyTextSafe === 'function') {
        _h.copyTextSafe(out, doc, win, { onOk: onOk, onFail: onFail });
        return;
      }
      if (win.navigator && win.navigator.clipboard && typeof win.navigator.clipboard.writeText === 'function') {
        win.navigator.clipboard.writeText(out).then(onOk, fb);
      } else {
        fb();
      }
    });
    host.appendChild(copyBtn);
  }
  function syncConsent() {
    var box = $('online-on');
    if (box && box.parentNode && box.parentNode.classList) {
      box.parentNode.classList.toggle('is-on', !!box.checked);
      box.parentNode.setAttribute('data-cvd-cue', box.checked ? 'consent-on' : 'consent-off');
    }
  }
  function setBusy(on) {
    var btn = $('look');
    if (!btn) return;
    btn.disabled = !!on;
    btn.setAttribute('aria-busy', on ? 'true' : 'false');
    btn.textContent = on ? 'Looking it up...' : 'Look it up';
  }
  function drawQueue() {
    var note = $('queue-line'), skip = $('skip-word');
    if (!queue.length) {
      if (note) { note.textContent = ''; note.hidden = true; }
      if (skip) skip.hidden = true;
      return;
    }
    if (note) {
      var preview = queue.slice(0, 4).join(', ') + (queue.length > 4 ? ', and more' : '');
      note.textContent = 'Next in your list (' + queue.length + ' more): ' + preview + '.';
      note.hidden = false;
    }
    if (skip) skip.hidden = false;
  }
  function clearStaleFound() {
    found = null;
    if ($('found')) $('found').hidden = true;
    setText('use-line', '');
  }
  function skipWord() {
    if (!queue.length) return;
    abortActive();
    lookRun++;
    setBusy(false);
    clearStaleFound();
    var nextWord = queue.shift();
    $('word').value = nextWord;
    setStatus('look-line', 'Skipped. Next word ready above: ' + nextWord + '. Press Look it up, or go back to the vocabulary maker.');
    drawQueue();
    try { $('word').focus(); } catch (_) {}
  }
  function draw(result, word) {
    var host = $('meanings');
    if (!host) return;
    host.textContent = '';
    var legend = $('found-legend');
    if (legend) legend.textContent = 'Meanings of ' + word;
    result.list.forEach(function (m, i) {
      var label = el('label', 'radio'), radio = el('input');
      radio.type = 'radio';
      radio.name = 'meaning';
      radio.value = String(i);
      radio.checked = i === 0;
      radio.addEventListener('change', function () {
        Array.prototype.forEach.call(host.querySelectorAll('.radio'), function (l) {
          var inp = l.querySelector('input');
          var on = !!(inp && inp.checked);
          l.classList.toggle('is-on', on);
          l.setAttribute('data-cvd-cue', on ? 'meaning-selected' : 'meaning-option');
        });
      });
      var words = el('span', '', (m.pos ? m.pos + ': ' : '') + m.def);
      if (m.example) words.appendChild(el('span', 'radio-sub', 'Example: ' + m.example));
      label.appendChild(radio);
      label.appendChild(words);
      label.classList.toggle('is-on', radio.checked);
      label.setAttribute('data-cvd-cue', radio.checked ? 'meaning-selected' : 'meaning-option');
      host.appendChild(label);
    });
    setText('credit', 'Meanings from ' + SOURCE + (result.license ? ', license ' + result.license : '') + '.');
    setText('use-line', '');
    var foundEl = $('found');
    if (foundEl) {
      foundEl.hidden = false;
      scrollIntoViewRespectingMotion(foundEl, { block: 'nearest' });
    }
    var titleEl = $('found-title');
    if (titleEl && typeof titleEl.focus === 'function') titleEl.focus();
  }
  var LOOKUP_MS = 10000;
  var activeStop = null;
  var activeTimer = null;
  var lookRun = 0;
  function abortActive() {
    if (activeTimer !== null) { win.clearTimeout(activeTimer); activeTimer = null; }
    if (activeStop) { try { activeStop.abort(); } catch (_) {} activeStop = null; }
  }
  function look() {
    var wordEl = $('word');
    var onlineEl = $('online-on');
    if (!wordEl || !onlineEl) return;
    var word = wordOf(wordEl.value);
    setText('use-line', '');
    allowed = !!onlineEl.checked;
    syncConsent();
    if (!allowed) { setStatus('look-line', 'Turn on Allow this page to look up words online first. Nothing has been sent.'); return; }
    if (!word) { setStatus('look-line', 'Type a word: letters, and at most 40 characters.'); return; }
    if (typeof win.fetch !== 'function') { setStatus('look-line', 'This browser cannot look words up.'); return; }
    if (win._isDesktopBundledApp === true || win.__ALLOFLOW_DESKTOP_OFFLINE__ === true) { setStatus('look-line', 'Online word lookup is disabled in offline Desktop mode.'); return; }
    if (win.navigator && win.navigator.onLine === false) { setStatus('look-line', 'This device is offline. Connect to the internet, then try again.'); return; }
    abortActive();
    var run = ++lookRun;
    asked = word;
    found = null;
    if ($('found')) $('found').hidden = true;
    setBusy(true);
    setStatus('look-line', 'Looking up ' + word + '.');
    var control = typeof win.AbortController === 'function' ? new win.AbortController() : null;
    activeStop = control;
    var timedOut = false;
    var timer = win.setTimeout(function () { timedOut = true; if (control) { try { control.abort(); } catch (_) {} } }, LOOKUP_MS);
    activeTimer = timer;
    var opts = { credentials: 'omit', referrerPolicy: 'no-referrer' };
    if (control) opts.signal = control.signal;
    var finish = function () {
      win.clearTimeout(timer);
      if (activeTimer === timer) activeTimer = null;
      if (activeStop === control) activeStop = null;
      if (run === lookRun) setBusy(false);
    };
    var MAX_DICT_JSON_BYTES = 2 * 1024 * 1024;
    var safeJsonParse = function (raw) {
      var _h = win && win.AlloPacketStudioHelpers;
      if (_h && typeof _h.safeJsonParse === 'function') return _h.safeJsonParse(raw, { throwOnError: true });
      return JSON.parse(raw, function (k, v) {
        return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
      });
    };
    win.fetch(API + encodeURIComponent(word.toLowerCase()), opts).then(function (reply) {
      if (reply.status === 404) return null;
      if (!reply.ok) { var err = new Error('answered ' + reply.status); err.status = reply.status; throw err; }
      var cl = Number(reply.headers && typeof reply.headers.get === 'function' ? reply.headers.get('content-length') : NaN);
      if (isFinite(cl) && cl > MAX_DICT_JSON_BYTES) {
        if (reply.body && typeof reply.body.cancel === 'function') { try { reply.body.cancel(); } catch (_) {} }
        throw new Error('response too large');
      }
      if (typeof reply.text === 'function') {
        return reply.text().then(function (text) {
          if (text.length > MAX_DICT_JSON_BYTES) throw new Error('response too large');
          return safeJsonParse(text);
        });
      }
      return reply.json();
    }).then(function (rows) {
      finish();
      if (run !== lookRun || asked !== word) return;
      var result = rows ? meaningsOf(rows, word) : { list: [] };
      if (!result.list.length) {
        found = null;
        drawQueue();
        setStatus('look-line', queue.length
          ? 'The dictionary has no meaning for ' + word + '. Type its meaning yourself in the vocabulary maker, or press Skip to next word (' + queue.length + ' left).'
          : 'The dictionary has no meaning for ' + word + '. Type its meaning yourself in the vocabulary maker.');
        return;
      }
      found = { word: word, result: result };
      setStatus('look-line', 'Found ' + result.list.length + (result.list.length === 1 ? ' meaning.' : ' meanings.'));
      draw(result, word);
    }, function (err) {
      finish();
      if (run !== lookRun || asked !== word) return;
      if (err && err.status === 429) {
        setStatus('look-line', 'The dictionary has had too many searches from this network for now. Try again later.');
      } else if (timedOut) {
        setStatus('look-line', 'The dictionary took too long to answer. Check the connection, then try again.');
      } else {
        setStatus('look-line', 'The dictionary did not answer. Check the connection, then try again.');
      }
    });
  }
  function use() {
    if (!found) return;
    var picked = doc.querySelector('input[name="meaning"]:checked');
    var m = found.result.list[Number(picked ? picked.value : 0)] || found.result.list[0];
    if (!m) return;
    var key = keyOf(found.word), edits;
    if (!key) return;
    var _he = win && win.AlloPacketStudioHelpers;
    try {
      var rawEdits = _he && typeof _he.readStorageItem === 'function' ? _he.readStorageItem(win, EDITS_KEY, null) : win.localStorage.getItem(EDITS_KEY);
      edits = _he && typeof _he.safeJsonParse === 'function'
        ? _he.safeJsonParse(rawEdits || 'null', { fallback: null })
        : JSON.parse(rawEdits || 'null', function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
    } catch (_) { edits = null; }
    if (!isObject(edits) || edits.v !== 1) edits = { v: 1, words: Object.create(null), senses: Object.create(null) };
    var wordsMap = Object.create(null);
    if (isObject(edits.words)) Object.keys(edits.words).forEach(function (k) { wordsMap[k] = edits.words[k]; });
    edits.words = wordsMap;
    var sensesMap = Object.create(null);
    if (isObject(edits.senses)) Object.keys(edits.senses).forEach(function (k) { sensesMap[k] = edits.senses[k]; });
    edits.senses = sensesMap;
    var w = isObject(edits.words[key]) ? edits.words[key] : {};
    w.def = m.def;
    if (m.pos) w.pos = m.pos; else delete w.pos;
    if (m.example) w.example = m.example; else delete w.example;
    w.net = { def: m.def, source: SOURCE, license: found.result.license || '' };
    delete w.wrong; delete w.wrongFor;
    w.at = Date.now();
    edits.words[key] = w;
    try { win.localStorage.setItem(EDITS_KEY, JSON.stringify(edits)); } catch (_) { if ($('not-keeping')) $('not-keeping').hidden = false; setText('use-line', 'This browser could not keep it.'); return; }
    var existingIdx = savedWords.indexOf(key);
    var entryObj = { word: found.word || key, def: m.def || '', example: m.example || '' };
    if (existingIdx < 0) {
      savedWords.push(key);
      savedLabels.push(entryObj.word);
      savedEntries.push(entryObj);
    } else {
      savedEntries[existingIdx] = entryObj;
    }
    queue = queue.filter(function (item) { return keyOf(item) !== key; });
    var nextWord = queue.length ? queue.shift() : '';
    var savedNote = savedWords.length > 1 ? ' (' + savedWords.length + ' saved this visit)' : '';
    var savedWord = found.word;
    found = null;
    if ($('found')) $('found').hidden = true;
    var doneText = nextWord
      ? 'Saved for ' + savedWord + savedNote + '. Next word ready above: ' + nextWord + '. Press Look it up, or go back to the vocabulary maker.'
      : 'Saved for ' + savedWord + savedNote + '. Type another word above to look it up on this tab, or go back to the vocabulary maker.';
    if ($('word')) $('word').value = nextWord || '';
    drawQueue();
    drawSavedDiActions();
    setText('use-line', doneText);
    setStatus('look-line', doneText);
    try { if ($('word')) $('word').focus(); } catch (_) {}
  }
  function start() {
    var wordEl = $('word'), lookEl = $('look'), onlineEl = $('online-on'), useEl = $('use');
    if (!wordEl || !lookEl || !onlineEl || !useEl) return;
    ensureSrStatus();
    mountCvdToggle();
    applyLookupCues();
    var hash = String((win.location && win.location.hash) || '');
    var hashed = /(?:^#|&)word=([^&]*)/.exec(hash);
    var firstKey = '';
    if (hashed) {
      try {
        var first = wordOf(decodeURIComponent(hashed[1]));
        wordEl.value = first;
        firstKey = keyOf(first);
      } catch (_) {}
    }
    var more = /(?:^#|&)more=([^&]*)/.exec(hash);
    if (more) {
      try {
        var seen = Object.create(null);
        if (firstKey) seen[firstKey] = true;
        decodeURIComponent(more[1]).split(',').forEach(function (part) {
          if (queue.length >= MAX_QUEUE) return;
          var w = wordOf(part), k = keyOf(w);
          if (w && k && !seen[k]) { seen[k] = true; queue.push(w); }
        });
      } catch (_) {}
    }
    drawQueue();
    syncConsent();
    try { win.localStorage.getItem(EDITS_KEY); } catch (_) { if ($('not-keeping')) $('not-keeping').hidden = false; }
    lookEl.addEventListener('click', look);
    if ($('skip-word')) $('skip-word').addEventListener('click', skipWord);
    wordEl.addEventListener('input', function () {
      if (activeStop || activeTimer !== null) { abortActive(); lookRun++; setBusy(false); }
      if (found || ($('found') && !$('found').hidden)) clearStaleFound();
    });
    wordEl.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.repeat && !e.isComposing && e.keyCode !== 229 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        if (lookEl.disabled) return;
        look();
      }
    });
    doc.addEventListener('keydown', function (e) {
      if (!e || e.defaultPrevented || e.repeat || e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Escape') {
        if (activeStop || activeTimer !== null) {
          e.preventDefault();
          abortActive();
          lookRun++;
          setBusy(false);
          setStatus('look-line', 'Cancelled.');
          return;
        }
        var foundEl = $('found');
        if (foundEl && !foundEl.hidden) {
          e.preventDefault();
          clearStaleFound();
          announce('Closed meanings panel.');
          try { wordEl.focus(); } catch (_) {}
          return;
        }
        var openDetails = doc.querySelectorAll('details[open]');
        if (openDetails && openDetails.length) {
          var lastDet = openDetails[openDetails.length - 1];
          e.preventDefault();
          lastDet.open = false;
          var sum = lastDet.querySelector('summary');
          if (sum && typeof sum.focus === 'function') {
            try { sum.focus(); } catch (_) {}
          }
          announce('Closed details panel.');
        }
        return;
      }
      if (!isEditableTarget(e.target) && String(e.key || '').toLowerCase() === 'c') {
        e.preventDefault();
        toggleCvdPalette();
      }
    });
    onlineEl.addEventListener('change', function () {
      allowed = !!this.checked;
      syncConsent();
      if (!allowed) { abortActive(); lookRun++; setBusy(false); }
      setStatus('look-line', allowed ? 'On for this visit. Press Look it up to send the word.' : 'Off. Nothing is sent.');
    });
    useEl.addEventListener('click', use);
    if (typeof win.addEventListener === 'function') win.addEventListener('pagehide', abortActive);
  }
  start();
})();
