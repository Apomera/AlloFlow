// Maker UI for packets-morphology.html (Multisyllabic Words & Morphology Student Packet Maker).
// Zero AI, zero accounts, pure DOM (zero raw markup sinks). Reuses word_audio_shards/ via AlloVocabMedia.
(function () {
  'use strict';

  var STORE_KEY = 'alloflow-packets-morphology/1';
  var TRY_PAGE = 'packets-try.html';
  var MAX_STUDENTS = 40;
  var doc = document;
  var $ = function (id) { return doc.getElementById(id); };
  var el = function (tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  var setText = function (id, text) { var n = $(id); if (n) n.textContent = text; };
  var show = function (id, on) { var n = $(id); if (n) n.hidden = !on; };

  function ensureSrStatus() {
    var live = $('live-status');
    if (live) {
      if (!live.classList.contains('sr-only')) live.classList.add('sr-only');
      live.setAttribute('role', 'status');
      live.setAttribute('aria-live', 'polite');
      live.setAttribute('aria-atomic', 'true');
    }
    var node = $('morph-sr-status');
    if (!node && doc && doc.body) {
      node = doc.createElement('div');
      node.id = 'morph-sr-status';
      node.className = 'sr-only';
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      node.setAttribute('aria-atomic', 'true');
      doc.body.appendChild(node);
    } else if (node) {
      if (!node.classList.contains('sr-only')) node.classList.add('sr-only');
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      node.setAttribute('aria-atomic', 'true');
    }
    return node || live;
  }

  function announce(msg) {
    var text = msg == null ? '' : String(msg);
    var sr = ensureSrStatus();
    if (sr) sr.textContent = text;
    var live = $('live-status');
    if (live && live !== sr) live.textContent = text;
  }

  function prefersReducedMotion() {
    try {
      return !!(typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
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

  function isEditableTarget(target) {
    if (!target) return false;
    var tag = target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!target.isContentEditable;
  }

  var MORPH_ZONE_CUES = { bridge: '[Syl]', builder: '[Affix]', advanced: '[Root]' };
  var MORPH_PART_CUES = { prefix: '[Pre]', root: '[Root]', base: '[Root]', suffix: '[Suf]', syllable: '[Syl]' };

  function applyCvdPalette(on) {
    var active = !!on;
    if (doc && doc.documentElement) {
      if (active) doc.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
      else doc.documentElement.removeAttribute('data-cvd-palette');
    }
    var btn = $('morph-cvd-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.textContent = active ? 'Colorblind palette: On' : 'Colorblind palette';
    }
  }

  function toggleCvdPalette() {
    state.cvdPalette = !state.cvdPalette;
    applyCvdPalette(state.cvdPalette);
    saveState();
    announce(state.cvdPalette ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
  }

  function mountCvdPaletteToggle() {
    if ($('morph-cvd-toggle') || !doc) return $('morph-cvd-toggle');
    var host = $('zone-filters') || ($('reopen') && $('reopen').querySelector('.reopen-row')) || $('step-1');
    if (!host) return null;
    var btn = el('button', 'btn btn-small', state && state.cvdPalette ? 'Colorblind palette: On' : 'Colorblind palette');
    btn.type = 'button';
    btn.id = 'morph-cvd-toggle';
    btn.setAttribute('data-cvd-toggle', '1');
    btn.setAttribute('aria-pressed', state && state.cvdPalette ? 'true' : 'false');
    btn.addEventListener('click', toggleCvdPalette);
    host.appendChild(btn);
    applyCvdPalette(!!(state && state.cvdPalette));
    return btn;
  }

  var bank = window.AlloMorphologyBank;
  var builder = window.AlloPacketMorphology;
  var loader = window.AlloWordSoundsTakeHome;
  var media = window.AlloVocabMedia || null;
  var bilingualMod = window.AlloPacketStationBilingual || null;

  var state = {
    semesterFilter: 'all',
    zoneFilter: 'all',
    setId: (bank && bank.WORD_SETS[0] && bank.WORD_SETS[0].id) || 'morph_z1_vccv',
    customText: '',
    mode: 'practice',
    form: 'Form A',
    activities: ['morph_peel', 'morph_meaning', 'morph_build', 'morph_context', 'morph_syllable_sort'],
    wordCount: 8,
    embedAudio: true,
    readAloud: true,
    fluencySprint: false,
    homeLanguages: [],
    stationMode: false,
    qrPublicKey: '',
    title: '',
    cvdPalette: false,
  };

  var step = 1;
  var built = null;
  var buildRun = 0;
  var previewSession = null;

  function safeParse(raw) {
    try {
      return JSON.parse(raw, function (k, v) {
        return k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v;
      });
    } catch (_) { return null; }
  }

  function loadSaved() {
    try {
      var raw = window.localStorage && window.localStorage.getItem(STORE_KEY);
      if (!raw) return;
      var obj = safeParse(raw);
      if (!obj || typeof obj !== 'object') return;
      if (typeof obj.semesterFilter === 'string' && /^(all|1|2)$/.test(obj.semesterFilter)) state.semesterFilter = obj.semesterFilter;
      if (typeof obj.zoneFilter === 'string' && /^(all|elem|bridge|builder|advanced)$/.test(obj.zoneFilter)) state.zoneFilter = obj.zoneFilter;
      if (typeof obj.setId === 'string' && bank && bank.getSet(obj.setId)) state.setId = obj.setId;
      if (typeof obj.customText === 'string') state.customText = obj.customText.slice(0, 3000);
      if (obj.mode === 'probe' || obj.mode === 'practice') state.mode = obj.mode;
      if (typeof obj.form === 'string' && obj.form.trim()) state.form = obj.form.slice(0, 40);
      if (Array.isArray(obj.activities) && obj.activities.length) state.activities = obj.activities.slice();
      if (Number(obj.wordCount) >= 4) state.wordCount = Math.min(12, Math.floor(Number(obj.wordCount)));
      if (typeof obj.embedAudio === 'boolean') state.embedAudio = obj.embedAudio;
      if (typeof obj.readAloud === 'boolean') state.readAloud = obj.readAloud;
      if (typeof obj.fluencySprint === 'boolean') state.fluencySprint = obj.fluencySprint;
      if (Array.isArray(obj.homeLanguages)) state.homeLanguages = obj.homeLanguages.slice(0, 8);
      if (typeof obj.stationMode === 'boolean') state.stationMode = obj.stationMode;
      if (typeof obj.qrPublicKey === 'string') state.qrPublicKey = obj.qrPublicKey.slice(0, 120);
      if (typeof obj.title === 'string') state.title = obj.title.slice(0, 80);
      if (typeof obj.cvdPalette === 'boolean') state.cvdPalette = obj.cvdPalette;
    } catch (_) {}
  }

  var drafts = null;
  function saveState() {
    if (drafts) return drafts.saveLocal();
    try {
      if (!window.localStorage) return;
      window.localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function formatWordsForCustomBox(rawList) {
    var items = Array.isArray(rawList) ? rawList : String(rawList || '').replace(/\r\n?/g, '\n').split(/[\n,;]+/);
    var lines = [];
    var seen = Object.create(null);
    for (var i = 0; i < items.length && lines.length < 24; i++) {
      var raw = String(items[i] == null ? '' : items[i]).trim();
      if (!raw) continue;
      if (raw.indexOf('|') >= 0 || raw.indexOf('+') >= 0) {
        if (!seen[raw.toLowerCase()]) {
          seen[raw.toLowerCase()] = true;
          lines.push(raw.slice(0, 240));
        }
        continue;
      }
      var clean = raw.toLowerCase().replace(/[^a-z]/g, '');
      if (clean.length < 4 || seen[clean]) continue;
      seen[clean] = true;
      var rec = bank && typeof bank.getWord === 'function' ? bank.getWord(clean) : null;
      if (rec && Array.isArray(rec.parts) && rec.parts.length) {
        lines.push(rec.parts.map(function (p) { return p.text; }).join(' + ') + ' | ' + rec.meaning + ' | ' + rec.sentence);
      } else {
        lines.push(clean);
      }
    }
    return lines.join('\n').slice(0, 3000);
  }

  var MORPH_FROM_MAP = {
    console: { label: 'Class progress', href: 'packets-district-console.html' },
    'district-console': { label: 'Class progress', href: 'packets-district-console.html' },
    'week-planner': { label: 'Weekly Rotation Planner', href: 'packets-week-planner.html' },
    week: { label: 'Weekly Rotation Planner', href: 'packets-week-planner.html' },
    'lesson-block': { label: 'Small-Group Lesson Block', href: 'packets-lesson-block.html' },
    block: { label: 'Small-Group Lesson Block', href: 'packets-lesson-block.html' },
    results: { label: 'Add up results', href: 'packets-results.html' },
    progress: { label: 'My Reading & Math Progress', href: 'packets-my-progress.html' },
    alloflow: { label: 'AlloFlow', href: 'packets.html' },
  };

  function showHandoffBanner(msg, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var text = String(msg || '').trim();
    var fromKey = String(o.from || '').trim().toLowerCase();
    var fromCtx = fromKey && Object.prototype.hasOwnProperty.call(MORPH_FROM_MAP, fromKey) ? MORPH_FROM_MAP[fromKey] : null;
    if (!text && !fromCtx) return;
    var step1 = $('step-1');
    if (step1) {
      var box = $('handoff-note');
      if (!box) {
        box = el('div', 'note');
        box.id = 'handoff-note';
        box.setAttribute('role', 'status');
        box.setAttribute('aria-live', 'polite');
        box.setAttribute('data-handoff-note', '1');
        box.setAttribute('data-handoff-banner', '');
        var heading = $('step-1-title');
        step1.insertBefore(box, heading && heading.parentNode === step1 ? heading.nextSibling : step1.firstChild);
      }
      box.textContent = '';
      if (text) box.appendChild(el('p', '', text));
      if (fromCtx) {
        var retRow = el('div', 'actions');
        var retLink = el('a', 'btn btn-small', 'Return to ' + fromCtx.label);
        retLink.setAttribute('href', fromCtx.href);
        retLink.setAttribute('data-return-context-link', fromKey);
        retRow.appendChild(retLink);
        box.appendChild(retRow);
      }
      box.hidden = false;
    }
    if (text) setText('live-status', text);
  }

  function applyHandoffDraft(draft) {
    if (!draft || typeof draft !== 'object' || draft.kind !== 'morphology') return false;
    var band = String(draft.recommendationBand || '').trim().toLowerCase();
    var targetZone = /^(elem|bridge|builder|advanced)$/.test(String(draft.zone || ''))
      ? String(draft.zone)
      : (band === 'reteach' ? 'bridge' : (band === 'advance' ? 'advanced' : 'builder'));
    state.zoneFilter = targetZone;
    state.semesterFilter = 'all';
    state.mode = 'practice';

    var rawWords = Array.isArray(draft.words) && draft.words.length
      ? draft.words
      : (Array.isArray(draft.missedItems) ? draft.missedItems : []);
    var matchedSetId = '';
    if (rawWords.length && bank && typeof bank.getWord === 'function') {
      for (var wi = 0; wi < rawWords.length; wi++) {
        var found = bank.getWord(String(rawWords[wi] || ''));
        if (found && found.setId && bank.getSet(found.setId)) {
          matchedSetId = found.setId;
          break;
        }
      }
    }
    if (draft.setId && bank && bank.getSet(draft.setId)) {
      state.setId = draft.setId;
    } else if (matchedSetId) {
      state.setId = matchedSetId;
    } else if (bank) {
      var zSets = bank.getSetsByZone(targetZone);
      if (zSets && zSets.length) state.setId = zSets[0].id;
    }

    var formatted = rawWords.length ? formatWordsForCustomBox(rawWords) : '';
    var parsedCount = formatted && bank ? bank.parseCustomLines(formatted).length : 0;
    if (parsedCount > 0) {
      state.customText = formatted;
      var fold = $('custom-words-fold');
      if (fold) fold.open = true;
    } else {
      state.customText = '';
    }
    if (typeof draft.title === 'string' && draft.title.trim()) {
      state.title = draft.title.trim().slice(0, 80);
    }
    saveState();
    syncUiFromState();
    var zoneLabels = { elem: 'Elementary Foundations', bridge: 'Syllable Patterns', builder: 'Academic Affixes', advanced: 'Greek and Latin Roots' };
    var detail = parsedCount > 0
      ? (parsedCount + ' focus word' + (parsedCount === 1 ? '' : 's') + ' prefilled')
      : (zoneLabels[targetZone] || targetZone);
    var srcLabel = draft.source === 'comprehension_custom'
      ? 'Guided Comprehension'
      : (draft.source === 'results' ? 'Add up results' : 'My Reading Progress');
    showHandoffBanner('Loaded recommended word study practice from ' + srcLabel + ' (' + detail + ').');
    return true;
  }

  function consumeIncomingDraft() {
    var rawHash = String((window.location && window.location.hash) || '').replace(/^#/, '');
    if (rawHash !== 'import-draft') return;
    var handoff = window.AlloPacketHandoff;
    var readerFn = handoff && typeof handoff.takeDraft === 'function'
      ? handoff.takeDraft
      : (handoff && typeof handoff.consumeDraft === 'function' ? handoff.consumeDraft : null);
    if (!readerFn) return;
    try {
      Promise.resolve(readerFn.call(handoff)).then(function (draft) {
        if (applyHandoffDraft(draft)) {
          try {
            if (window.history && typeof window.history.replaceState === 'function') {
              window.history.replaceState(null, '', window.location.pathname + window.location.search);
            }
          } catch (_) {}
        }
      }).catch(function () {});
    } catch (_) {}
  }

  function applyHash() {
    var raw = String((window.location && window.location.hash) || '').replace(/^#/, '');
    if (!raw || raw === 'import-draft' || raw === 'open-file') return;
    var hasKnown = false;
    if (raw === 'check-mode') { state.mode = 'probe'; hasKnown = true; }
    else if (raw === 'practice-mode') { state.mode = 'practice'; hasKnown = true; }
    else {
      var params = Object.create(null);
      raw.split('&').forEach(function (pair) {
        var eq = pair.indexOf('=');
        if (eq > 0) {
          var k = pair.slice(0, eq).trim().toLowerCase();
          if (!k || k === '__proto__' || k === 'constructor' || k === 'prototype') return;
          var rawV = pair.slice(eq + 1);
          try { params[k] = decodeURIComponent(rawV.replace(/\+/g, ' ')); } catch (_) { params[k] = rawV; }
        }
      });
      if (params.semester && /^(1|2|all)$/.test(params.semester)) {
        state.semesterFilter = params.semester;
        hasKnown = true;
      }
      if (params.set && bank && bank.getSet(params.set)) { state.setId = params.set; hasKnown = true; }
      if (params.zone && /^(elem|bridge|builder|advanced)$/.test(params.zone.toLowerCase())) {
        state.zoneFilter = params.zone.toLowerCase();
        hasKnown = true;
      }
      if (!params.set && bank && typeof bank.filterSets === 'function' && (params.zone || params.semester)) {
        var zSets = bank.filterSets({ zone: state.zoneFilter, semester: state.semesterFilter });
        if (zSets && zSets.length) state.setId = zSets[0].id;
      }
      if (params.mode === 'probe' || params.mode === 'check') { state.mode = 'probe'; hasKnown = true; }
      if (params.mode === 'practice') { state.mode = 'practice'; hasKnown = true; }
      if (params.words) {
        hasKnown = true;
        state.customText = formatWordsForCustomBox(params.words) || String(params.words).slice(0, 3000);
        var fold = $('custom-words-fold');
        if (fold) fold.open = true;
      }
      if (params.title) { state.title = String(params.title).slice(0, 80); hasKnown = true; }

      var carriedLearners = [];
      var learnersRaw = params.learners || params.learner || '';
      if (learnersRaw) {
        hasKnown = true;
        var seenL = Object.create(null);
        learnersRaw.split(/[\r\n,;]+/).forEach(function (tok) {
          var clean = String(tok || '').replace(/[^\w .-]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
          if (!clean || /^smallgroup$/i.test(clean) || seenL[clean.toLowerCase()] || carriedLearners.length >= MAX_STUDENTS) return;
          seenL[clean.toLowerCase()] = true;
          carriedLearners.push(clean);
        });
        if (carriedLearners.length && $('f-batch-names')) {
          $('f-batch-names').value = carriedLearners.join('\n');
          if ($('batch')) $('batch').open = true;
        }
      }
      var fromKey = params.from ? String(params.from).trim().toLowerCase().slice(0, 40) : '';
      if (fromKey) hasKnown = true;
      if (fromKey || carriedLearners.length) {
        var fromCtx = Object.prototype.hasOwnProperty.call(MORPH_FROM_MAP, fromKey) ? MORPH_FROM_MAP[fromKey] : null;
        var msg = fromCtx
          ? ('Launched from ' + fromCtx.label + (carriedLearners.length ? (' for ' + carriedLearners.join(', ')) : '') + '.')
          : ('Loaded code name' + (carriedLearners.length === 1 ? '' : 's') + ': ' + carriedLearners.join(', ') + '.');
        showHandoffBanner(msg, { from: fromKey });
      }
    }
    if (hasKnown && window.history && typeof window.history.replaceState === 'function' && window.location) {
      try { window.history.replaceState(null, '', window.location.pathname + (window.location.search || '')); } catch (_) {}
    }
  }

  function fileSize(bytes) {
    return bytes >= 1e6 ? (bytes / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(bytes / 1000)) + ' KB';
  }

  function activeWords() {
    if (state.customText.trim() && bank) {
      var parsed = bank.parseCustomLines(state.customText);
      if (parsed.length) return parsed;
    }
    var set = bank && bank.getSet(state.setId);
    if (!set) return [];
    return set.words.slice(0, state.wordCount);
  }

  function syncFilterButtons() {
    Array.prototype.forEach.call(doc.querySelectorAll('#semester-filters button'), function (b) {
      b.setAttribute('aria-pressed', (b.getAttribute('data-semester') || 'all') === state.semesterFilter ? 'true' : 'false');
    });
    Array.prototype.forEach.call(doc.querySelectorAll('#zone-filters button[data-zone]'), function (b) {
      b.setAttribute('aria-pressed', (b.getAttribute('data-zone') || 'all') === state.zoneFilter ? 'true' : 'false');
    });
  }

  function renderSets() {
    var host = $('set-list');
    if (!host || !bank) return;
    host.textContent = '';
    syncFilterButtons();
    var zoneNames = { elem: 'Elementary Foundations', bridge: 'Syllable Patterns', builder: 'Academic Affixes', advanced: 'Greek & Latin Roots' };
    var sets = typeof bank.filterSets === 'function'
      ? bank.filterSets({ zone: state.zoneFilter, semester: state.semesterFilter })
      : bank.getSetsByZone(state.zoneFilter);
    sets.forEach(function (s) {
      var card = el('button', 'template-card');
      card.type = 'button';
      card.setAttribute('data-set-id', s.id);
      var zoneCue = MORPH_ZONE_CUES[s.zone] || '[Morph]';
      card.setAttribute('data-cvd-cue', s.zone || 'morphology');
      card.setAttribute('aria-pressed', s.id === state.setId && !state.customText.trim() ? 'true' : 'false');
      var meta = el('div', 'template-meta');
      meta.appendChild(el('span', 'template-tag', 'Semester ' + (s.semester || 1)));
      var zTag = el('span', 'template-tag', zoneCue + ' ' + (zoneNames[s.zone] || s.zone));
      zTag.setAttribute('data-cvd-cue', s.zone || 'morphology');
      meta.appendChild(zTag);
      meta.appendChild(el('span', 'template-tag', s.words.length + ' words'));
      card.appendChild(meta);
      card.appendChild(el('span', 'template-name', s.title));
      card.appendChild(el('span', 'template-summary', s.words.slice(0, 5).map(function (w) { return w.word; }).join(', ') + '…'));
      card.addEventListener('click', function () {
        state.setId = s.id;
        state.customText = '';
        if ($('f-custom-words')) $('f-custom-words').value = '';
        state.title = '';
        saveState();
        renderSets();
        syncCustomHint();
        announce('Selected word set: ' + s.title + '.');
      });
      host.appendChild(card);
    });
    if (window.AlloPacketPicker) {
      var selected = bank.getSet(state.setId);
      var custom = state.customText.trim() && bank.parseCustomLines(state.customText).length;
      var words = activeWords();
      window.AlloPacketPicker(host, {
        singular: 'word set', plural: 'word sets', example: 'Try a root or a word',
        title: custom ? 'Your own words' : selected && selected.title,
        note: words.length + (words.length === 1 ? ' word' : ' words') + (words.length ? ' · ' + words.slice(0, 3).map(function (w) { return w.word; }).join(', ') : ''),
        next: 'Review activities and supports', editor: 'custom-words-fold'
      });
    }
  }

  function syncCustomHint() {
    var parsed = state.customText.trim() && bank ? bank.parseCustomLines(state.customText) : [];
    setText('custom-now', parsed.length ? (parsed.length + ' custom words') : 'Using curated set');
    setText('custom-status', parsed.length
      ? ('Ready: ' + parsed.length + ' custom words (' + parsed.slice(0, 4).map(function (w) { return w.word; }).join(', ') + (parsed.length > 4 ? '…' : '') + ').')
      : (state.customText.trim() ? 'Add at least one valid word (4+ letters), e.g., pre + dict + able | able to be known ahead | ...' : ''));
  }

  function renderWordPreview() {
    var host = $('word-preview');
    if (!host) return;
    host.textContent = '';
    var list = activeWords();
    list.forEach(function (w) {
      var li = el('li', 'word-preview-row');
      var head = el('div', 'word-preview-head');
      head.appendChild(el('span', 'word-preview-word', w.word));
      var partsWrap = el('span', 'word-preview-parts');
      (Array.isArray(w.parts) ? w.parts : []).forEach(function (p, pi) {
        if (pi > 0) partsWrap.appendChild(doc.createTextNode(' + '));
        var role = String((p && (p.role || p.kind || p.type)) || (pi === 0 && w.parts.length > 1 ? 'prefix' : (pi === w.parts.length - 1 && w.parts.length > 2 ? 'suffix' : 'root'))).toLowerCase();
        var cueLabel = MORPH_PART_CUES[role] || '[Part]';
        var chip = el('span', 'morph-part-cue', cueLabel + ' ' + p.text);
        chip.setAttribute('data-cvd-cue', role);
        chip.setAttribute('data-morph-part-role', role);
        partsWrap.appendChild(chip);
      });
      partsWrap.appendChild(doc.createTextNode(' (' + w.syllables.join('\u00b7') + ')'));
      head.appendChild(partsWrap);
      li.appendChild(head);
      li.appendChild(el('p', 'word-preview-mean', w.meaning));
      host.appendChild(li);
    });
  }

  function renderBilingual() {
    var host = $('bilingual-langs');
    if (!host || !bilingualMod) return;
    host.textContent = '';
    var codes = Array.isArray(bilingualMod.ALL_LANGUAGES) ? bilingualMod.ALL_LANGUAGES : ['es', 'fr', 'zh', 'ar', 'vi', 'pt', 'so', 'ht', 'sw'];
    codes.forEach(function (code) {
      var pack = typeof bilingualMod.getLanguagePack === 'function' ? bilingualMod.getLanguagePack(code) : null;
      var label = (pack && (pack.nativeLabel || pack.label)) || code.toUpperCase();
      var lbl = el('label', 'pill');
      var inp = doc.createElement('input');
      inp.type = 'checkbox';
      inp.value = code;
      inp.checked = state.homeLanguages.indexOf(code) >= 0;
      inp.addEventListener('change', function () {
        if (inp.checked) {
          if (state.homeLanguages.indexOf(code) < 0) state.homeLanguages.push(code);
        } else {
          state.homeLanguages = state.homeLanguages.filter(function (c) { return c !== code; });
        }
        saveState();
        syncSupportsSummary();
      });
      lbl.appendChild(inp);
      lbl.appendChild(el('span', '', label));
      host.appendChild(lbl);
    });
    syncSupportsSummary();
  }

  function syncSupportsSummary() {
    var parts = [];
    if (state.homeLanguages.length) parts.push(state.homeLanguages.length + ' home language' + (state.homeLanguages.length === 1 ? '' : 's'));
    if (state.stationMode) parts.push('Station Mode');
    if (state.qrPublicKey.trim()) parts.push('Sealed QR');
    setText('supports-now', parts.length ? parts.join(' \u00b7 ') : 'English only');
  }

  function currentBuildOptions(audioClips, overrideLearner) {
    var set = bank && bank.getSet(state.setId);
    var defaultTitle = state.customText.trim()
      ? ('Custom Morphology' + (state.mode === 'probe' ? ' Check' : ' Practice'))
      : ((set ? set.title : 'Morphology') + (state.mode === 'probe' ? ' Check' : ' Practice'));
    var title = state.title.trim() || defaultTitle;
    var teacherCode = ($('f-teacher-code') && $('f-teacher-code').value || '').trim();
    return {
      bank: bank,
      loader: loader,
      setId: state.customText.trim() ? '' : state.setId,
      customText: state.customText.trim(),
      wordCount: state.wordCount,
      activities: state.activities.slice(),
      mode: state.mode,
      form: state.form || 'Form A',
      teacherCode: state.mode === 'probe' ? teacherCode : '',
      title: title,
      readAloud: state.readAloud,
      fluencySprint: state.mode !== 'probe' && !!state.fluencySprint,
      audioClips: audioClips || {},
      homeLanguages: state.homeLanguages.length ? state.homeLanguages.slice() : undefined,
      stationMode: state.stationMode,
      qrPublicKey: state.qrPublicKey.trim() || undefined,
      learner: overrideLearner != null ? overrideLearner : singleBatchName(),
    };
  }

  function batchList() {
    var raw = String(($('f-batch-names') && $('f-batch-names').value) || '');
    return raw.replace(/\r\n?/g, '\n').split('\n').map(function (s) { return s.trim().slice(0, 40); }).filter(Boolean).slice(0, MAX_STUDENTS);
  }

  function singleBatchName() {
    var list = batchList();
    return list.length === 1 ? list[0] : '';
  }

  function syncBatchUi() {
    var list = batchList();
    show('batch-make', list.length >= 2);
    setText('batch-said', list.length === 0 ? ''
      : list.length === 1 ? ('Code name "' + list[0] + '" will be embedded in the single file above.')
        : (list.length + ' code names ready for .zip export.'));
  }

  function fetchAudioIfWanted(words) {
    if (!state.embedAudio || !media || typeof media.clips !== 'function') return Promise.resolve({});
    var list = [];
    words.forEach(function (w) {
      if (w && w.word && list.indexOf(w.word) < 0) list.push(w.word);
      if (w && w.transferWord && list.indexOf(w.transferWord) < 0) list.push(w.transferWord);
    });
    return media.clips(list, loader, function (msg) {
      setText('making-line', msg);
    }).catch(function () { return {}; });
  }

  function buildPacket() {
    setText('worksheet-status', '');
    var run = ++buildRun;
    built = null;
    show('making', true);
    show('summary', false);
    show('build-problem', false);
    show('save', false);
    show('try', false);
    show('open-typing-practice', false);
    setText('making-line', 'Putting the offline Morphology file together…');

    var _morphCtxPromise = null;
    function ensureMorphContextAudio() {
      if (state.mode === 'probe' || state.readAloud === false || window.AlloMorphContextAudio) return Promise.resolve(true);
      if (_morphCtxPromise) return _morphCtxPromise;
      _morphCtxPromise = new Promise(function (resolve) {
        var s = doc.createElement('script');
        s.src = 'packets_morph_context_audio.js';
        s.async = true;
        s.onload = function () { resolve(true); };
        s.onerror = function () { resolve(false); };
        (doc.head || doc.documentElement).appendChild(s);
      });
      return _morphCtxPromise;
    }

    var words = activeWords();
    Promise.all([fetchAudioIfWanted(words), ensureMorphContextAudio()]).then(function (pair) {
      var clips = pair[0];
      if (run !== buildRun) return;
      try {
        var opts = currentBuildOptions(clips);
        var res = builder.buildHtml(opts);
        built = { html: res.html, fileName: res.fileName, itemCount: res.itemCount, audioCount: Object.keys(clips || {}).length, clips: clips || {} };
        if ($('f-title') && !$('f-title').value.trim()) $('f-title').value = res.lesson.title;
        var bytes = new Blob([res.html], { type: 'text/html' }).size;
        setText('summary-facts', res.itemCount + ' items \u00b7 ' + (state.mode === 'probe' ? 'Check mode' : 'Practice mode')
          + (built.audioCount ? (' \u00b7 ' + built.audioCount + ' recorded words') : '')
          + ' \u00b7 ' + fileSize(bytes));
        show('making', false);
        show('summary', true);
        show('save', true);
        show('try', true);
        wirePreviewAndHandoff();
        var tpLink = $('open-typing-practice');
        if (tpLink) {
          var tpWords = (words || []).map(function (w) { return String((w && w.word) || w || '').trim(); }).filter(Boolean).slice(0, 40);
          var tpJoined = tpWords.join(' ');
          // Keep the last word whole within the typing link limit.
          while (tpJoined.length > 500 && tpWords.length) {
            tpWords.pop();
            tpJoined = tpWords.join(' ');
          }
          if (tpWords.length >= 2 && tpJoined.length >= 5) {
            var tpLabel = String(($('f-title') && $('f-title').value) || 'Morphology words').replace(/\s+/g, ' ').trim().slice(0, 60) || 'Morphology words';
            tpLink.setAttribute('href', 'packets-typing.html#custom=' + encodeURIComponent(tpJoined) + '&customLabel=' + encodeURIComponent(tpLabel.replace(/[\uD800-\uDBFF]$/, '')) + '&zen=1');
            setText('typing-practice-label', 'Practice typing · ' + tpWords.length + ' words');
            tpLink.hidden = false;
          } else {
            tpLink.setAttribute('href', 'packets-typing.html');
            tpLink.hidden = true;
          }
        }
        announce('Built ' + res.fileName + ' (' + res.itemCount + ' items, ' + fileSize(bytes) + ').');
      } catch (err) {
        show('making', false);
        show('build-problem', true);
        setText('build-problem-text', String((err && err.message) || err || 'Could not build the file.'));
      }
    });
  }

  function wirePreviewAndHandoff() {
    if (!built) return;
    var actionsRow = doc.querySelector('.actions-file');
    if (actionsRow && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountAddToPlaylistButton === 'function') {
      window.AlloPacketHandoff.mountAddToPlaylistButton(actionsRow, function () {
        return built ? { name: built.fileName, bytes: built.html } : null;
      }, {
        onError: function (err) {
          setText('build-problem-text', String((err && err.message) || err));
          show('build-problem', true);
        },
      });
    }
  }

  function triggerDownload(name, content, mime) {
    var blob = content instanceof Blob ? content : new Blob([content], { type: mime || 'text/html;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = doc.createElement('a');
    a.href = url;
    a.download = name;
    a.hidden = true;
    var okD = false;
    try {
      doc.body.appendChild(a);
      a.click();
      okD = true;
    } finally {
      if (a.parentNode) a.parentNode.removeChild(a);
      setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, okD ? 15000 : 0);
    }
  }

  function loadScriptOnce(src) {
    return new Promise(function (resolve, reject) {
      var existing = doc.querySelector('script[src="' + src + '"]');
      if (existing && existing.getAttribute('data-loaded') === '1') { resolve(); return; }
      var s = doc.createElement('script');
      s.src = src;
      s.async = false;
      s.onload = function () { s.setAttribute('data-loaded', '1'); resolve(); };
      s.onerror = function () { reject(new Error('Could not load ' + src)); };
      doc.head.appendChild(s);
    });
  }

  function goStep(n) {
    step = n;
    [1, 2, 3].forEach(function (i) {
      show('step-' + i, i === n);
      var tab = doc.querySelector('.step-tab[data-go="' + i + '"]');
      if (tab) {
        if (i === n) tab.setAttribute('aria-current', 'step');
        else tab.removeAttribute('aria-current');
      }
    });
    if (n === 2) renderWordPreview();
    if (n === 3) buildPacket();
    var h = $('step-' + n + '-title');
    if (h) {
      if (typeof h.focus === 'function') h.focus();
      scrollIntoViewRespectingMotion(h, { behavior: 'smooth', block: 'nearest' });
    }
    announce('Step ' + n + ' of 3' + (h && h.textContent ? ': ' + h.textContent : '') + '.');
  }

  function syncUiFromState() {
    renderSets();
    syncCustomHint();
    if ($('f-custom-words')) $('f-custom-words').value = state.customText;
    Array.prototype.forEach.call(doc.querySelectorAll('input[name="mode"]'), function (r) {
      r.checked = r.value === state.mode;
    });
    show('check-extra', state.mode === 'probe');
    if ($('f-form')) $('f-form').value = state.form;
    if ($('f-word-count')) $('f-word-count').value = String(state.wordCount);
    if ($('f-embed-audio')) $('f-embed-audio').checked = state.embedAudio;
    if ($('f-read-aloud')) $('f-read-aloud').checked = state.readAloud;
    if ($('f-fluency-sprint')) $('f-fluency-sprint').checked = state.fluencySprint;
    if ($('f-station-mode')) $('f-station-mode').checked = state.stationMode;
    if ($('f-qr-key')) $('f-qr-key').value = state.qrPublicKey;
    if ($('f-title')) $('f-title').value = state.title;
    ['peel', 'meaning', 'build', 'context', 'sort'].forEach(function (k) {
      var box = $('act-' + k);
      if (box) box.checked = state.activities.indexOf(box.value) >= 0;
    });
    renderBilingual();
    renderWordPreview();
  }

  function morphologyWorksheet(model, student) {
    var sections = (Array.isArray(model.sections) ? model.sections : []).map(function (section) {
      var rawItems = Array.isArray(section.items) ? section.items : [];
      var hasAnswers = rawItems.some(function (it) { return it && it.answer && String(it.answer).trim(); });
      if (!hasAnswers) {
        return {
          type: 'lines',
          heading: section.heading,
          directions: section.directions,
          items: rawItems.map(function (it) { return String((it && it.prompt) || '').replace(/^\d+\.\s+/, '').trim(); }).filter(Boolean),
          writeLines: 0,
        };
      }
      return {
        type: 'questions',
        heading: section.heading,
        directions: section.directions,
        items: rawItems.map(function (it) {
          var q = {
            prompt: String((it && it.prompt) || '').replace(/^\d+\.\s+/, '').replace(/_{3,}/g, '').trim(),
            writeLines: 1,
          };
          if (!student && it && it.answer) q.answer = String(it.answer);
          return q;
        }),
      };
    });
    return {
      title: model.title,
      subtitle: model.subtitle,
      sections: sections,
      answerKeyOn: !student,
    };
  }

  function saveWorksheet(format) {
    var status = $('worksheet-status');
    if (status && status.getAttribute('aria-busy') === 'true') return;
    var student = format !== 'teacher';
    var large = format === 'large';
    if (status) {
      status.setAttribute('aria-busy', 'true');
      status.textContent = 'Preparing the worksheet\u2026';
    }
    var ready = window.AlloPacketDocx ? Promise.resolve() : loadScriptOnce('packets_docx.js');
    ready.then(function () {
      var api = window.AlloPacketDocx;
      if (!api) throw new Error('The worksheet tools did not load. Try opening this page again.');
      var model = builder.buildDocxModel(currentBuildOptions({}, ''));
      var data = morphologyWorksheet(model, student);
      var filename = large ? 'morphology-large-print.docx' : 'morphology-braille-prep.docx';
      var started;
      if (format === 'text') {
        filename = 'morphology-braille-prep.txt';
        started = api.downloadText(api.exportBraillePrepText(data), filename, window, doc);
      } else {
        var options = student
          ? { density: large ? 'largePrintAPH' : 'braillePrep', hideHeaderFields: !large, answerKeyOn: false, filename: filename }
          : { answerKeyOn: true };
        var res = api.buildGeneralHandoutDocx(data, options);
        filename = res.filename;
        started = api.downloadDocx(res, window, doc);
      }
      if (!started) throw new Error('This browser could not start the download. Try another browser.');
      if (status) status.textContent = 'Download started for ' + filename + '.';
      announce('Download started for ' + filename + '.');
    }).catch(function (err) {
      var msg = 'Could not make the worksheet. ' + String((err && err.message) || err);
      if (status) status.textContent = msg;
      else {
        setText('build-problem-text', msg);
        show('build-problem', true);
      }
    }).then(function () {
      if (status) status.removeAttribute('aria-busy');
    });
  }

  function bindEvents() {
    Array.prototype.forEach.call(doc.querySelectorAll('#semester-filters button[data-semester]'), function (btn) {
      btn.addEventListener('click', function () {
        state.semesterFilter = btn.getAttribute('data-semester') || 'all';
        saveState();
        renderSets();
        announce('Filtered semester: ' + (btn.textContent || state.semesterFilter) + '.');
      });
    });

    Array.prototype.forEach.call(doc.querySelectorAll('#zone-filters button[data-zone]'), function (btn) {
      btn.addEventListener('click', function () {
        state.zoneFilter = btn.getAttribute('data-zone') || 'all';
        saveState();
        renderSets();
        announce('Filtered word study zone: ' + (btn.textContent || state.zoneFilter) + '.');
      });
    });

    ['semester-filters', 'zone-filters'].forEach(function (barId) {
      var bar = $(barId);
      if (!bar) return;
      bar.addEventListener('keydown', function (ev) {
        var btns = bar.querySelectorAll('button');
        if (!btns.length) return;
        var cur = Array.prototype.indexOf.call(btns, doc.activeElement);
        if (cur < 0) return;
        if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft' || ev.key === 'Home' || ev.key === 'End') {
          ev.preventDefault();
          var targetIdx = ev.key === 'Home' ? 0 : ev.key === 'End' ? btns.length - 1 : (cur + (ev.key === 'ArrowRight' ? 1 : -1) + btns.length) % btns.length;
          if (btns[targetIdx] && typeof btns[targetIdx].focus === 'function') btns[targetIdx].focus();
        }
      });
    });

    if ($('f-custom-words')) {
      $('f-custom-words').addEventListener('input', function () {
        state.customText = $('f-custom-words').value.slice(0, 3000);
        saveState();
        syncCustomHint();
        renderSets();
      });
    }
    if ($('btn-sample-morph')) {
      $('btn-sample-morph').addEventListener('click', function () {
        var sampleLines = [
          'photo + syn + thesis | process by which plants convert light into chemical energy | Underwater kelp relies on photosynthesis along sunny coastal shelves.',
          'contra + dict | to state the opposite of an earlier claim | New thermometer readings seemed to contradict the earlier forecast.',
          'infra + struct + ure | underlying physical systems that support a community | Coastal wetlands protect bridges and electrical infrastructure during storms.',
          'inter + depend + ent | relying on one another to function | Pollinators and native wildflowers form an interdependent ecosystem.',
          're + stor + ation | act of returning a habitat or structure to health | Community volunteers joined the wetland restoration project.',
          'un + predict + able | difficult to forecast in advance | Rapid wind shifts made the mountain weather unpredictable.',
        ].join('\n');
        state.customText = sampleLines;
        if ($('f-custom-words')) $('f-custom-words').value = sampleLines;
        saveState();
        syncCustomHint();
        renderSets();
        if ($('f-custom-words') && typeof $('f-custom-words').focus === 'function') {
          try { $('f-custom-words').focus(); } catch (_) {}
        }
      });
    }

    Array.prototype.forEach.call(doc.querySelectorAll('input[name="mode"]'), function (r) {
      r.addEventListener('change', function () {
        if (!r.checked) return;
        state.mode = r.value;
        show('check-extra', state.mode === 'probe');
        saveState();
        announce(state.mode === 'probe' ? 'Switched to Check mode.' : 'Switched to Practice mode.');
      });
    });

    if ($('f-form')) $('f-form').addEventListener('input', function () { state.form = $('f-form').value.slice(0, 40); saveState(); });
    if ($('f-word-count')) $('f-word-count').addEventListener('change', function () { state.wordCount = Number($('f-word-count').value) || 8; saveState(); renderWordPreview(); });
    if ($('f-embed-audio')) $('f-embed-audio').addEventListener('change', function () { state.embedAudio = $('f-embed-audio').checked; saveState(); });
    if ($('f-read-aloud')) $('f-read-aloud').addEventListener('change', function () { state.readAloud = $('f-read-aloud').checked; saveState(); });
    if ($('f-fluency-sprint')) $('f-fluency-sprint').addEventListener('change', function () { state.fluencySprint = $('f-fluency-sprint').checked; saveState(); });
    if ($('f-station-mode')) $('f-station-mode').addEventListener('change', function () { state.stationMode = $('f-station-mode').checked; saveState(); syncSupportsSummary(); });
    if ($('f-qr-key')) $('f-qr-key').addEventListener('input', function () { state.qrPublicKey = $('f-qr-key').value.slice(0, 120); saveState(); syncSupportsSummary(); });
    if ($('f-title')) $('f-title').addEventListener('input', function () { state.title = $('f-title').value.slice(0, 80); saveState(); });
    if ($('f-title')) $('f-title').addEventListener('change', function () { state.title = $('f-title').value.slice(0, 80); saveState(); if (step === 3) buildPacket(); });

    ['act-peel', 'act-meaning', 'act-build', 'act-context', 'act-sort'].forEach(function (id) {
      var box = $(id);
      if (!box) return;
      box.addEventListener('change', function () {
        var picked = ['act-peel', 'act-meaning', 'act-build', 'act-context', 'act-sort']
          .map(function (x) { return $(x); })
          .filter(function (x) { return x && x.checked; })
          .map(function (x) { return x.value; });
        state.activities = picked;
        saveState();
        announce('Updated morphology activities: ' + picked.length + ' selected.');
      });
    });

    var stepTabs = doc.querySelectorAll('.step-tab');
    Array.prototype.forEach.call(stepTabs, function (tab, idx) {
      tab.addEventListener('click', function () {
        var target = Number(tab.getAttribute('data-go')) || 1;
        if (target === 2 || target === 3) {
          if (!activeWords().length) { setText('step-1-problem', 'Choose a word set or add at least one valid custom word first.'); return; }
        }
        if (target === 3 && !state.activities.length) { setText('step-2-problem', 'Select at least one interactive activity.'); return; }
        setText('step-1-problem', '');
        setText('step-2-problem', '');
        goStep(target);
      });
      tab.addEventListener('keydown', function (ev) {
        if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft' || ev.key === 'Home' || ev.key === 'End') {
          ev.preventDefault();
          var nextIdx = ev.key === 'Home' ? 0 : ev.key === 'End' ? stepTabs.length - 1 : (idx + (ev.key === 'ArrowRight' ? 1 : -1) + stepTabs.length) % stepTabs.length;
          if (stepTabs[nextIdx] && typeof stepTabs[nextIdx].focus === 'function') stepTabs[nextIdx].focus();
        }
      });
    });

    doc.addEventListener('keydown', function (ev) {
      if (ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.altKey || ev.ctrlKey || ev.metaKey) return;
      if (ev.key === 'Escape') {
        var note = $('reopen-note');
        if (note && !note.hidden) {
          ev.preventDefault();
          show('reopen-note', false);
          if ($('reopen-choose') && typeof $('reopen-choose').focus === 'function') $('reopen-choose').focus();
          announce('Closed file notice.');
          return;
        }
        var customFold = $('custom-words-fold');
        if (customFold && customFold.open && doc.activeElement && customFold.contains(doc.activeElement)) {
          ev.preventDefault();
          customFold.open = false;
          var sum = customFold.querySelector('summary');
          if (sum && typeof sum.focus === 'function') sum.focus();
          announce('Collapsed custom words section.');
        }
        return;
      }
      if ((ev.key === 'c' || ev.key === 'C') && !isEditableTarget(ev.target)) {
        ev.preventDefault();
        toggleCvdPalette();
      }
    });

    if ($('next-1')) $('next-1').addEventListener('click', function () {
      if (!activeWords().length) { setText('step-1-problem', 'Choose a word set or add at least one valid custom word.'); return; }
      setText('step-1-problem', '');
      goStep(2);
    });
    if ($('back-2')) $('back-2').addEventListener('click', function () { goStep(1); });
    if ($('next-2')) $('next-2').addEventListener('click', function () {
      if (!state.activities.length) { setText('step-2-problem', 'Select at least one interactive activity.'); return; }
      setText('step-2-problem', '');
      goStep(3);
    });
    if ($('back-3')) $('back-3').addEventListener('click', function () { goStep(2); });
    if ($('retry')) $('retry').addEventListener('click', function () { buildPacket(); });

    if ($('save')) $('save').addEventListener('click', function () {
      if (!built) return;
      triggerDownload(built.fileName, built.html, 'text/html;charset=utf-8');
      show('after-save', true);
      var after = $('after-save');
      if (after && typeof after.focus === 'function') after.focus();
      scrollIntoViewRespectingMotion(after, { behavior: 'smooth', block: 'nearest' });
      announce('Saved ' + built.fileName + '.');
    });

    if ($('try')) $('try').addEventListener('click', function (ev) {
      if (!built) { ev.preventDefault(); return; }
      if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.startPreview === 'function') {
        ev.preventDefault();
        if (previewSession) { try { previewSession.stop(); } catch (_) {} }
        previewSession = window.AlloPacketHandoff.startPreview({ name: built.fileName, html: built.html }, TRY_PAGE);
      }
    });

    if ($('f-batch-names')) $('f-batch-names').addEventListener('input', function () {
      syncBatchUi();
      if (step === 3 && batchList().length <= 1) buildPacket();
    });

    if ($('batch-make')) $('batch-make').addEventListener('click', function () {
      var names = batchList();
      if (names.length < 2 || !window.AlloPacketZip) return;
      try {
        var zip = window.AlloPacketZip.create();
        var clips = (built && built.clips) || {};
        names.forEach(function (learner) {
          var res = builder.buildHtml(currentBuildOptions(clips, learner));
          zip.add(res.fileName, res.html);
        });
        var blob = new Blob(zip.finish(), { type: 'application/zip' });
        triggerDownload('morphology-class-' + names.length + '.zip', blob, 'application/zip');
        setText('batch-problem', '');
        announce('Saved morphology-class-' + names.length + '.zip for ' + names.length + ' students.');
      } catch (err) {
        setText('batch-problem', String((err && err.message) || err));
      }
    });

    if ($('download-docx')) $('download-docx').addEventListener('click', function () { saveWorksheet('teacher'); });
    Array.prototype.forEach.call(doc.querySelectorAll('[data-tvi-copy]'), function (btn) {
      btn.addEventListener('click', function () { saveWorksheet(btn.getAttribute('data-tvi-copy')); });
    });

    function applyReopenedHtml(htmlText, label) {
      var got = builder.reopenFromHtml(String(htmlText || ''));
      show('reopen-note', true);
      if (!got) {
        setText('reopen-line', 'That file is not a Morphology packet made on this page.');
        return false;
      }
      if (got.setId && bank.getSet(got.setId)) state.setId = got.setId;
      state.customText = got.customText || '';
      state.mode = got.mode || 'practice';
      state.activities = got.activities.length ? got.activities : state.activities;
      state.title = got.title || '';
      state.form = got.form || 'Form A';
      saveState();
      syncUiFromState();
      setText('reopen-line', 'Loaded "' + (got.title || label || 'packet') + '". You can edit settings and rebuild.');
      return true;
    }

    if ($('add-playlist')) $('add-playlist').addEventListener('click', function () {
      if (!built || !window.AlloPacketHandoff || typeof window.AlloPacketHandoff.sendToPlaylist !== 'function') return;
      window.AlloPacketHandoff.sendToPlaylist({ name: built.fileName, bytes: built.html }).catch(function (err) {
        setText('build-problem-text', String((err && err.message) || err));
        show('build-problem', true);
      });
    });

    if ($('btn-morph-desk-card')) $('btn-morph-desk-card').addEventListener('click', function () {
      var btn = $('btn-morph-desk-card');
      btn.disabled = true;
      loadScriptOnce('packets_literacy_desk_cards.js').then(function () {
        var api = window.AlloPacketLiteracyDeskCards;
        if (!api || typeof api.buildMorphologySyllableDeskCardHtml !== 'function') throw new Error('Desk card builder did not load.');
        var words = activeWords().slice(0, 12).map(function (w) { return String(w && w.word || '').trim(); }).filter(Boolean);
        var curS = bank.getSet(state.setId);
        var res = api.buildMorphologySyllableDeskCardHtml({
          title: (state.title || (curS && curS.title) || '6 Syllable Types & Morpheme Desk Reference').slice(0, 90),
          unitWords: words,
        });
        triggerDownload(res.fileName, new Blob([res.html], { type: 'text/html;charset=utf-8' }), 'text/html;charset=utf-8');
      }).catch(function (err) {
        setText('build-problem-text', String((err && err.message) || err));
        show('build-problem', true);
      }).finally(function () { btn.disabled = false; });
    });

    if ($('btn-morph-family-slip')) $('btn-morph-family-slip').addEventListener('click', function () {
      var btn = $('btn-morph-family-slip');
      btn.disabled = true;
      loadScriptOnce('packets_family_note.js').then(function () {
        var fnApi = window.AlloPacketFamilyNote;
        if (!fnApi || typeof fnApi.buildFamilyPracticeNoteHtml !== 'function') throw new Error('Family note builder did not load.');
        var curS = bank.getSet(state.setId);
        var title = String(state.title || (curS && curS.title) || 'Word Study & Morphology').trim();
        var items = activeWords().slice(0, 8).map(function (w) {
          var parts = Array.isArray(w.parts) ? w.parts.map(function (p) { return p.text; }).join(' + ') : '';
          return { primary: String(w.word || '') + (parts ? (' (' + parts + ')') : ''), secondary: String(w.meaning || '') };
        });
        var lang = (Array.isArray(state.homeLanguages) && state.homeLanguages[0]) || 'en';
        var html = fnApi.buildFamilyPracticeNoteHtml({
          title: title,
          studioLabel: 'AlloFlow Word Study & Morphology',
          homeLang: lang,
          literacySkill: 'deep_vocab',
          items: items,
          stationBilingual: window.AlloPacketStationBilingual,
        });
        var slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'morphology';
        triggerDownload(slug + '__family-word-study-slip.html', new Blob([html], { type: 'text/html;charset=utf-8' }), 'text/html;charset=utf-8');
      }).catch(function (err) {
        setText('build-problem-text', String((err && err.message) || err));
        show('build-problem', true);
      }).finally(function () { btn.disabled = false; });
    });

    if ($('print-di-script')) $('print-di-script').addEventListener('click', function () {
      var ho = window.AlloPacketHandoff;
      if (!ho || typeof ho.buildCompileDiScriptHtml !== 'function') return;
      var words = activeWords();
      var rawItems = words.slice(0, 12).map(function (w) {
        var partsStr = Array.isArray(w.parts) ? w.parts.map(function (p) { return p.text; }).join(' + ') : w.word;
        return { prompt: String(w.word || '') + ' (' + partsStr + ')', answer: String(w.meaning || '') };
      });
      var curS = bank.getSet(state.setId);
      var htmlDoc = ho.buildCompileDiScriptHtml({
        title: (state.title || (curS && curS.title) || 'Grades 6\u201312 Word Study & Morphology').trim(),
        kind: 'Grades 6\u201312 Word Study & Morphology (' + (state.mode === 'probe' ? 'Check' : 'Practice') + ')',
        mode: state.mode === 'probe' ? 'check' : 'practice',
        items: rawItems.length ? rawItems : [{ prompt: 'Model peeling prefix + root + suffix and blending the whole word.' }],
        steps: {
          iDo: 'Write the first target word, underline the prefix and suffix, name the root meaning, and blend the full word aloud cleanly.',
          weDo: 'Peel and scoop 2 words together chorally, linking each word part to its academic meaning in context.',
          youDo: 'Students complete Peel, Root-to-Meaning, Build, and Context Transfer independently; mark + for accurate decoding or \u2212 to reteach.',
          fix: 'On a miss: cover the affixes to reveal the root, tap each syllable cleanly, blend left-to-right, and reread the context sentence.',
        },
        homeLanguages: state.homeLanguages,
      });
      var blob = new Blob([htmlDoc], { type: 'text/html;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var w = window.open(url, '_blank', 'noopener');
      if (!w) triggerDownload('morphology-di-script.html', blob, 'text/html;charset=utf-8');
      window.setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 60000);
    });

    if ($('extra-exports') && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountSendToDriveButton === 'function') {
      window.AlloPacketHandoff.mountSendToDriveButton($('extra-exports'), function () {
        return built ? { name: built.fileName, bytes: built.html } : null;
      }, {
        onError: function (err) {
          setText('build-problem-text', String((err && err.message) || err));
          show('build-problem', true);
        },
      });
    }

    // Reopen saved Morphology HTML
    show('reopen', true);
    if ($('reopen-choose') && $('reopen-file')) {
      $('reopen-choose').addEventListener('click', function () { $('reopen-file').click(); });
      $('reopen-file').addEventListener('change', function () {
        var f = $('reopen-file').files && $('reopen-file').files[0];
        if (!f) return;
        var reader = new FileReader();
        reader.onload = function () { applyReopenedHtml(String(reader.result || ''), f.name); };
        reader.readAsText(f);
      });
    }
    if ($('reopen-close')) $('reopen-close').addEventListener('click', function () { show('reopen-note', false); });

    if ($('forget')) $('forget').addEventListener('click', function () {
      try { if (window.localStorage) window.localStorage.removeItem(STORE_KEY); } catch (_) {}
      setText('forget-said', 'Saved choices cleared.');
    });

    if (String((window.location && window.location.hash) || '') === '#open-file'
      && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.take === 'function') {
      window.AlloPacketHandoff.take().then(function (file) {
        if (!file || !file.bytes) return;
        var text = typeof TextDecoder === 'function' ? new TextDecoder('utf-8').decode(new Uint8Array(file.bytes)) : '';
        if (text) applyReopenedHtml(text, file.name);
      }).catch(function () {});
    }
  }

  if (bank && builder && loader) {
    var helper = window.AlloPacketTeacherDrafts;
    if (helper) drafts = helper.stateEditor({
      editor: 'morphology', initial: state, get: function () { return state; },
      validate: function (data) {
        return !!bank.getSet(data.setId) && data.activities.every(function (v) { return typeof v === 'string'; });
      },
      apply: function (next, startup) {
        state = next;
        if (startup) return;
        buildRun++;
        built = null;
        goStep(1);
        syncUiFromState();
      }
    });
    if (!drafts || !drafts.loadLocal()) loadSaved();
    ensureSrStatus();
    applyHash();
    syncUiFromState();
    mountCvdPaletteToggle();
    applyCvdPalette(state.cvdPalette);
    bindEvents();
    consumeIncomingDraft();
  }
})();
