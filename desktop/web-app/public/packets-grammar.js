// Maker UI for packets-grammar.html (Grammar & Academic Syntax Student Packet Maker).
// Zero AI, zero accounts, zero network, pure DOM (zero raw markup sinks).
(function () {
  'use strict';

  var STORE_KEY = 'alloflow-packets-grammar/1';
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
    var node = $('packets-sr-status') || $('gram-sr-status');
    if (!node && doc && doc.body) {
      node = doc.createElement('div');
      node.id = 'packets-sr-status';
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
    return node;
  }

  function announce(msg) {
    var text = msg == null ? '' : String(msg);
    var sr = ensureSrStatus();
    if (sr) sr.textContent = text;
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

  var GRAM_ZONE_CUES = { bridge: '[Core]', builder: '[Clause]', advanced: '[Syntax]' };
  var GRAM_FORMAT_CUES = {
    gram_spot: '[Spot]',
    gram_clause_build: '[Clause]',
    gram_choice: '[Revise]',
    gram_sort: '[Sort]',
    gram_paragraph_edit: '[Edit]',
    gram_clause_tag: '[Tag]',
  };

  function applyCvdPalette(on) {
    var active = !!on;
    if (doc && doc.documentElement) {
      if (active) doc.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
      else doc.documentElement.removeAttribute('data-cvd-palette');
    }
    var btn = $('gram-cvd-toggle');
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
    if ($('gram-cvd-toggle') || !doc) return $('gram-cvd-toggle');
    var host = $('zone-filters') || ($('reopen') && $('reopen').querySelector('.reopen-row')) || $('step-1');
    if (!host) return null;
    var btn = el('button', 'btn btn-small', state && state.cvdPalette ? 'Colorblind palette: On' : 'Colorblind palette');
    btn.type = 'button';
    btn.id = 'gram-cvd-toggle';
    btn.setAttribute('data-cvd-toggle', '1');
    btn.setAttribute('aria-pressed', state && state.cvdPalette ? 'true' : 'false');
    btn.addEventListener('click', toggleCvdPalette);
    host.appendChild(btn);
    applyCvdPalette(!!(state && state.cvdPalette));
    return btn;
  }

  var bank = window.AlloGrammarBank;
  var builder = window.AlloPacketGrammar;
  var loader = window.AlloWordSoundsTakeHome;
  var bilingualMod = window.AlloPacketStationBilingual || null;

  var FORMAT_BOX_IDS = ['fmt-spot', 'fmt-clause', 'fmt-choice', 'fmt-sort', 'fmt-para', 'fmt-clause-tag'];

  var state = {
    semesterFilter: 'all',
    zoneFilter: 'all',
    unitId: (bank && bank.UNITS[0] && bank.UNITS[0].id) || 'gram_z1_pos',
    customText: '',
    mode: 'practice',
    form: 'Form A',
    formats: ['gram_spot', 'gram_clause_build', 'gram_choice', 'gram_sort', 'gram_paragraph_edit', 'gram_clause_tag'],
    itemCount: 12,
    readAloud: true,
    homeLanguages: [],
    stationMode: false,
    qrPublicKey: '',
    title: '',
    cvdPalette: false,
  };

  var step = 1;
  var built = null;
  var buildRequest = 0;
  var previewSession = null;
  var lastWritingAnalysis = null;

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
      if (typeof obj.unitId === 'string' && bank && bank.getUnit(obj.unitId)) state.unitId = obj.unitId;
      if (typeof obj.customText === 'string') state.customText = obj.customText.slice(0, 3000);
      if (obj.mode === 'probe' || obj.mode === 'practice') state.mode = obj.mode;
      if (typeof obj.form === 'string' && obj.form.trim()) state.form = obj.form.slice(0, 40);
      if (Array.isArray(obj.formats) && obj.formats.length) state.formats = obj.formats.slice();
      if (Number(obj.itemCount) >= 1) state.itemCount = Math.min(15, Math.floor(Number(obj.itemCount)));
      if (typeof obj.readAloud === 'boolean') state.readAloud = obj.readAloud;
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
    try { if (window.localStorage) window.localStorage.setItem(STORE_KEY, JSON.stringify(Object.assign({}, state, { customText: '' }))); } catch (_) {}
  }

  var GRAM_FROM_MAP = {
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
    var fromCtx = fromKey && Object.prototype.hasOwnProperty.call(GRAM_FROM_MAP, fromKey) ? GRAM_FROM_MAP[fromKey] : null;
    var words = Array.isArray(o.words) ? o.words.filter(Boolean) : [];
    if (!text && !fromCtx && !words.length) return;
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
      if (words.length) box.appendChild(el('p', 'result-sub', 'Focus words: ' + words.join(', ')));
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
  }

  function matchUnitFromMissed(missedItems, zone) {
    if (!bank || !Array.isArray(missedItems) || !missedItems.length) return null;
    var needles = missedItems
      .map(function (m) { return String(m == null ? '' : m).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); })
      .filter(function (s) { return s.length >= 3; });
    if (!needles.length) return null;
    var pools = [bank.getUnitsByZone(zone), bank.UNITS];
    for (var pi = 0; pi < pools.length; pi++) {
      var list = pools[pi] || [];
      for (var ni = 0; ni < needles.length; ni++) {
        var needle = needles[ni];
        for (var ui = 0; ui < list.length; ui++) {
          var u = list[ui];
          var hay = (String(u.id || '') + ' ' + String(u.title || '') + ' ' + String(u.skillLabel || '') + ' ' + String(u.summary || ''))
            .toLowerCase().replace(/[^a-z0-9]+/g, ' ');
          if (hay.indexOf(needle) >= 0) return u;
        }
      }
    }
    return null;
  }

  function applyHandoffDraft(draft) {
    if (!draft || typeof draft !== 'object' || draft.kind !== 'grammar') return false;
    var band = String(draft.recommendationBand || '').trim().toLowerCase();
    var targetZone = /^(elem|bridge|builder|advanced)$/.test(String(draft.zone || ''))
      ? String(draft.zone)
      : (band === 'reteach' ? 'bridge' : (band === 'advance' ? 'advanced' : 'builder'));
    state.zoneFilter = targetZone;
    state.semesterFilter = 'all';
    state.mode = 'practice';
    state.customText = '';
    if ($('f-custom-gram')) $('f-custom-gram').value = '';

    var pickedUnit = null;
    if (draft.unitId && bank && bank.getUnit(draft.unitId)) {
      pickedUnit = bank.getUnit(draft.unitId);
    } else {
      pickedUnit = matchUnitFromMissed(draft.missedItems, targetZone);
    }
    if (!pickedUnit && bank) {
      var zList = bank.getUnitsByZone(targetZone);
      if (zList && zList.length) pickedUnit = zList[0];
    }
    if (pickedUnit) {
      state.unitId = pickedUnit.id;
      if (pickedUnit.zone && state.zoneFilter !== pickedUnit.zone) {
        state.zoneFilter = pickedUnit.zone;
      }
    }
    if (typeof draft.title === 'string' && draft.title.trim()) {
      state.title = draft.title.trim().slice(0, 80);
    }
    saveState();
    syncUi();
    var label = pickedUnit ? pickedUnit.title : targetZone;
    showHandoffBanner('Loaded recommended grammar practice from My Reading Progress (' + label + ').');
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
      if (params.unit && bank && bank.getUnit(params.unit)) { state.unitId = params.unit; hasKnown = true; }
      if (params.zone && /^(elem|bridge|builder|advanced)$/.test(params.zone.toLowerCase())) {
        state.zoneFilter = params.zone.toLowerCase();
        hasKnown = true;
      }
      if (!params.unit && bank && typeof bank.filterUnits === 'function' && (params.zone || params.semester)) {
        var list = bank.filterUnits({ zone: state.zoneFilter, semester: state.semesterFilter });
        if (list && list.length) state.unitId = list[0].id;
      }
      if (params.mode === 'probe' || params.mode === 'check') { state.mode = 'probe'; hasKnown = true; }
      if (params.mode === 'practice') { state.mode = 'practice'; hasKnown = true; }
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
      var carriedWords = [];
      if (params.words) {
        hasKnown = true;
        var seenW = Object.create(null);
        params.words.split(/[\r\n,;]+/).forEach(function (tok) {
          var cw = String(tok || '').replace(/[^A-Za-z0-9' -]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 48);
          if (!cw || seenW[cw.toLowerCase()] || carriedWords.length >= 16) return;
          seenW[cw.toLowerCase()] = true;
          carriedWords.push(cw);
        });
      }
      var fromKey = params.from ? String(params.from).trim().toLowerCase().slice(0, 40) : '';
      if (fromKey) hasKnown = true;
      if (fromKey || carriedLearners.length || carriedWords.length) {
        var fromCtx = Object.prototype.hasOwnProperty.call(GRAM_FROM_MAP, fromKey) ? GRAM_FROM_MAP[fromKey] : null;
        var msg = fromCtx
          ? ('Launched from ' + fromCtx.label + (carriedLearners.length ? (' for ' + carriedLearners.join(', ')) : '') + '.')
          : (carriedLearners.length ? ('Loaded code name' + (carriedLearners.length === 1 ? '' : 's') + ': ' + carriedLearners.join(', ') + '.') : '');
        showHandoffBanner(msg, { from: fromKey, words: carriedWords });
      }
    }
    if (hasKnown && window.history && typeof window.history.replaceState === 'function' && window.location) {
      try { window.history.replaceState(null, '', window.location.pathname + (window.location.search || '')); } catch (_) {}
    }
  }

  function fileSize(bytes) {
    return bytes >= 1e6 ? (bytes / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(bytes / 1000)) + ' KB';
  }

  function usingCustom() {
    return !!(state.customText.trim() && bank && bank.parseCustomLines(state.customText).length);
  }

  function syncFilterButtons() {
    Array.prototype.forEach.call(doc.querySelectorAll('#semester-filters button'), function (b) {
      b.setAttribute('aria-pressed', (b.getAttribute('data-semester') || 'all') === state.semesterFilter ? 'true' : 'false');
    });
    Array.prototype.forEach.call(doc.querySelectorAll('#zone-filters button[data-zone]'), function (b) {
      b.setAttribute('aria-pressed', (b.getAttribute('data-zone') || 'all') === state.zoneFilter ? 'true' : 'false');
    });
  }

  function renderUnits() {
    var host = $('unit-list');
    if (!host || !bank) return;
    host.textContent = '';
    syncFilterButtons();
    var zoneLabel = { elem: 'Elementary Foundations', bridge: 'Core Foundations', builder: 'Expanding & Combining', advanced: 'Academic Syntax' };
    var list = typeof bank.filterUnits === 'function'
      ? bank.filterUnits({ zone: state.zoneFilter, semester: state.semesterFilter })
      : bank.getUnitsByZone(state.zoneFilter);
    list.forEach(function (u) {
      var card = el('button', 'template-card');
      card.type = 'button';
      card.setAttribute('data-unit-id', u.id);
      var zoneCue = GRAM_ZONE_CUES[u.zone] || '[Grammar]';
      card.setAttribute('data-cvd-cue', u.zone || 'grammar');
      card.setAttribute('aria-pressed', u.id === state.unitId && !usingCustom() ? 'true' : 'false');
      var meta = el('div', 'template-meta');
      meta.appendChild(el('span', 'template-tag template-tag-sem', 'Semester ' + (u.semester || 1)));
      var zTag = el('span', 'template-tag', zoneCue + ' ' + (zoneLabel[u.zone] || u.zone));
      zTag.setAttribute('data-cvd-cue', u.zone || 'grammar');
      meta.appendChild(zTag);
      meta.appendChild(el('span', 'template-tag', u.items.length + ' items'));
      card.appendChild(meta);
      card.appendChild(el('span', 'template-name', u.title));
      card.appendChild(el('span', 'template-summary', u.summary || ''));
      card.addEventListener('click', function () {
        state.unitId = u.id;
        state.customText = '';
        if ($('f-custom-gram')) $('f-custom-gram').value = '';
        state.title = '';
        saveState();
        renderUnits();
        syncCustomStatus();
        announce('Selected grammar unit: ' + u.title + '.');
      });
      host.appendChild(card);
    });
    if (window.AlloPacketPicker) {
      var selected = bank.getUnit(state.unitId);
      var custom = usingCustom();
      var total = custom ? bank.parseCustomLines(state.customText).length : (selected && selected.items.length || 0);
      window.AlloPacketPicker(host, {
        singular: 'unit', plural: 'units', example: 'Try verbs or clauses',
        title: custom ? 'Your own grammar items' : selected && selected.title,
        note: total + (total === 1 ? ' item available' : ' items available') + ' · Choose formats next',
        next: 'Review formats and supports', editor: 'custom-gram-fold'
      });
    }
  }

  function appendCustomGramLine(line) {
    var cur = String(state.customText || '').trim();
    state.customText = (cur ? (cur + '\n' + line) : line).slice(0, 3000);
    if ($('f-custom-gram')) $('f-custom-gram').value = state.customText;
    saveState();
    syncCustomStatus();
    renderUnits();
  }

  function syncDraftScaffolder() {
    var raw = String(($('f-draft-writing') && $('f-draft-writing').value) || '').trim();
    if (!raw || !builder || typeof builder.analyzeCustomGrammarText !== 'function') {
      lastWritingAnalysis = null;
      show('gram-scaffolder', false);
      return;
    }
    var analysis = builder.analyzeCustomGrammarText(raw);
    lastWritingAnalysis = analysis;
    show('gram-scaffolder', analysis.sentenceCount > 0);
    setText('gram-scaffolder-stats',
      analysis.sentenceCount + ' sentence' + (analysis.sentenceCount === 1 ? '' : 's') +
      ' \u00b7 ' + analysis.wordCount + ' words \u00b7 ' +
      analysis.starterLines.length + ' ready revision starter' + (analysis.starterLines.length === 1 ? '' : 's') + '.'
    );
    var host = $('gram-scaffolder-chips');
    if (host) {
      host.textContent = '';
      analysis.findings.forEach(function (f) {
        var chip = el('span', 'scaffolder-chip', '[Syntax] ' + f.label);
        chip.setAttribute('data-cvd-cue', 'finding');
        host.appendChild(chip);
      });
    }
  }

  function syncCustomStatus() {
    var parsed = state.customText.trim() && bank ? bank.parseCustomLines(state.customText) : [];
    setText('custom-now', parsed.length ? (parsed.length + ' custom questions') : (state.customText.trim() ? 'Incomplete question' : 'Using curated unit'));
    if (parsed.length || !state.customText.trim()) setText('step-1-problem', '');
    var skipped = state.customText.split(/\r?\n/).filter(function (line) { return line.trim(); }).length - parsed.length;
    setText('custom-status', parsed.length ? (parsed.length + (parsed.length === 1 ? ' custom question ready.' : ' custom questions ready.') + (skipped > 0 ? ' Lines skipped: ' + skipped + '. Check the format or the 16-line limit.' : '')) : (state.customText.trim() ? 'Use Prompt | Draft | Correct | Wrong 1 | Wrong 2 | Wrong 3 | Rule tip' : ''));
  }

  function selectionPlan() {
    return builder.questionPlan({
      bank: bank, unitId: state.unitId, customText: state.customText.trim(),
      itemCount: state.itemCount, mode: state.mode, formats: state.formats
    });
  }

  function questionSummary(count, example) {
    var label = state.mode === 'probe' ? 'Check' : 'Practice';
    return label + ' \u00b7 ' + count + (count === 1 ? ' question' : ' questions') + (example ? ' + 1 unscored example' : '');
  }

  function renderItemPreview() {
    var host = $('item-preview');
    if (!host || !bank || !builder || !builder.questionPlan) return;
    host.textContent = '';
    if (state.customText.trim() && !usingCustom()) {
      setText('gram-question-count', 'Finish a custom question in Step 1 or clear the custom text.');
      return;
    }
    var plan = selectionPlan();
    var items = plan.items;
    show('gram-format-list', !plan.custom);
    show('gram-custom-format', plan.custom);
    FORMAT_BOX_IDS.forEach(function (id) {
      var box = $(id);
      if (!box) return;
      var label = box.closest('.activity-check');
      var count = plan.available[box.value] || 0;
      box.disabled = !count || plan.custom;
      if (!label) return;
      label.hidden = !count;
      var title = label.querySelector('.activity-check-title');
      if (title) {
        if (!title.hasAttribute('data-format-title')) title.setAttribute('data-format-title', title.textContent);
        title.textContent = title.getAttribute('data-format-title') + ' (' + count + ')';
      }
    });
    var summary = items.length ? questionSummary(items.length, plan.example) : 'Select at least one format to include questions.';
    if (items.length && items.length < plan.requested && items.length < plan.unit.items.length) {
      summary += '. Choose another format to include more questions.';
    }
    setText('gram-question-count', summary);
    if (items.length) setText('step-2-problem', '');
    if ($('next-2')) $('next-2').disabled = !items.length;
    var typeLabels = {
      gram_spot: 'Spot & Fix',
      gram_clause_build: 'Clause Builder',
      gram_choice: 'Revision Choice',
      gram_sort: 'Structure Sort',
      gram_paragraph_edit: 'Paragraph Editing',
      gram_clause_tag: 'Visual Clause Tagging',
    };
    items.forEach(function (it, idx) {
      var li = el('li', 'item-preview-row');
      var fmtCue = GRAM_FORMAT_CUES[it.type] || '[Item]';
      li.setAttribute('data-cvd-cue', it.type || 'grammar');
      var tagEl = el('span', 'item-preview-tag', fmtCue + ' ' + (idx + 1) + '. ' + (typeLabels[it.type] || it.type));
      tagEl.setAttribute('data-cvd-cue', it.type || 'grammar');
      tagEl.setAttribute('data-gram-format-cue', it.type || 'grammar');
      li.appendChild(tagEl);
      var txt = it.type === 'gram_spot'
        ? it.segments.join(' ')
        : it.type === 'gram_paragraph_edit'
          ? (Array.isArray(it.sentences) && it.sentences.length ? it.sentences.join(' ') : (it.segments || []).join(' '))
          : it.type === 'gram_clause_tag'
            ? (it.chunks || []).map(function (c) { return c.text; }).join(' ')
            : it.type === 'gram_clause_build'
              ? [it.sentenceBefore, '______', it.sentenceAfter].join(' ').replace(/\s+/g, ' ').trim()
              : it.type === 'gram_sort'
                ? (it.cards || []).map(function (c) { return c.text; }).join(' ')
                : (it.original || it.prompt || '');
      li.appendChild(el('p', 'item-preview-text', txt));
      li.appendChild(el('p', 'item-preview-rule', (it.ruleTitle ? it.ruleTitle + ': ' : '') + (it.ruleBody || '')));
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
        if (inp.checked) { if (state.homeLanguages.indexOf(code) < 0) state.homeLanguages.push(code); }
        else state.homeLanguages = state.homeLanguages.filter(function (c) { return c !== code; });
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

  function batchList() {
    var raw = String(($('f-batch-names') && $('f-batch-names').value) || '');
    return raw.replace(/\r\n?/g, '\n').split('\n').map(function (s) { return s.trim().slice(0, 40); }).filter(Boolean).slice(0, MAX_STUDENTS);
  }

  function singleBatchName() {
    var list = batchList();
    return list.length === 1 ? list[0] : '';
  }

  var _gramShardPromises = Object.create(null);

  function unitZoneOf(unitId) {
    if (!bank || !Array.isArray(bank.UNITS)) return '';
    for (var i = 0; i < bank.UNITS.length; i++) {
      if (bank.UNITS[i] && bank.UNITS[i].id === unitId) return String(bank.UNITS[i].zone || '').toLowerCase();
    }
    return '';
  }

  function hasGramZoneAudio(zone) {
    if (!zone) return true;
    var store = window.AlloGramModelAudio;
    if (!store || !store.units) return false;
    if (store.loadedZones && store.loadedZones[zone]) return true;
    if (store.items && Object.keys(store.units).length >= 31) return true;
    return false;
  }

  function ensureGramZoneAudio(zone) {
    var z = String(zone || '').toLowerCase();
    if (!z || !/^(elem|bridge|builder|advanced)$/.test(z) || hasGramZoneAudio(z)) {
      return Promise.resolve(true);
    }
    if (_gramShardPromises[z]) return _gramShardPromises[z];
    _gramShardPromises[z] = new Promise(function (resolve) {
      var s = doc.createElement('script');
      s.src = {
        elem: 'packets_gram_audio_shards/elem.js',
        bridge: 'packets_gram_audio_shards/bridge.js',
        builder: 'packets_gram_audio_shards/builder.js',
        advanced: 'packets_gram_audio_shards/advanced.js',
      }[z];
      s.async = true;
      var done = false;
      var timer = window.setTimeout(function () { finish(false); }, 15000);
      function finish(ok) {
        if (done) return;
        done = true;
        window.clearTimeout(timer);
        if (!ok) {
          delete _gramShardPromises[z];
          s.remove();
        }
        resolve(ok);
      }
      s.onload = function () { finish(hasGramZoneAudio(z)); };
      s.onerror = function () { finish(false); };
      (doc.head || doc.documentElement).appendChild(s);
    });
    return _gramShardPromises[z];
  }

  function currentBuildOptions(overrideLearner) {
    var teacherCode = ($('f-teacher-code') && $('f-teacher-code').value || '').trim();
    return {
      bank: bank,
      loader: loader,
      unitId: usingCustom() ? '' : state.unitId,
      customText: state.customText.trim(),
      formats: state.formats.slice(),
      itemCount: state.itemCount,
      mode: state.mode,
      form: state.form || 'Form A',
      teacherCode: state.mode === 'probe' ? teacherCode : '',
      readAloud: state.readAloud,
      modelAudio: (!usingCustom() && state.mode !== 'probe' && state.readAloud !== false && window.AlloGramModelAudio && window.AlloGramModelAudio.units)
        ? window.AlloGramModelAudio.units[state.unitId]
        : null,
      paraAudio: (!usingCustom() && state.mode !== 'probe' && state.readAloud !== false && window.AlloGramModelAudio && window.AlloGramModelAudio.paragraphs)
        ? window.AlloGramModelAudio.paragraphs
        : null,
      itemAudio: (!usingCustom() && state.mode !== 'probe' && state.readAloud !== false && window.AlloGramModelAudio && window.AlloGramModelAudio.items)
        ? window.AlloGramModelAudio.items
        : null,
      homeLanguages: state.homeLanguages.length ? state.homeLanguages.slice() : undefined,
      stationMode: state.stationMode,
      qrPublicKey: state.qrPublicKey.trim() || undefined,
      title: state.title.trim() || undefined,
      learner: overrideLearner != null ? overrideLearner : singleBatchName(),
    };
  }

  function buildPacket() {
    setText('worksheet-status', '');
    var request = ++buildRequest;
    built = null;
    if ($('batch-make')) $('batch-make').disabled = true;
    show('gram-audio-status', false);
    show('gram-retry-audio', false);
    show('build-problem', false);
    show('summary', false);
    show('save', false);
    show('try', false);
    if (!usingCustom() && state.mode !== 'probe' && state.readAloud !== false) {
      var needZone = unitZoneOf(state.unitId);
      if (needZone && !hasGramZoneAudio(needZone)) {
        setText('gram-audio-status', 'Loading recordings for this unit…');
        show('gram-audio-status', true);
        ensureGramZoneAudio(needZone).then(function (ok) {
          if (step !== 3 || request !== buildRequest) return;
          if (ok) show('gram-audio-status', false);
          else {
            setText('gram-audio-status', 'Recordings did not load. Files made now use the device voice where available. Retry to include recordings.');
            show('gram-retry-audio', true);
          }
          buildPacketNow();
        });
        return;
      }
    }
    buildPacketNow();
  }

  function buildPacketNow() {
    try {
      var res = builder.buildHtml(currentBuildOptions());
      built = { html: res.html, fileName: res.fileName, itemCount: res.itemCount };
      if ($('batch-make')) $('batch-make').disabled = false;
      if (res.lesson.audio && Object.keys(res.lesson.audio).length) {
        var clipCount = Object.keys(res.lesson.audio).length;
        setText('gram-audio-status', clipCount + (clipCount === 1 ? ' recording plays offline.' : ' recordings play offline.') + ' Other sentences use the device voice when available.');
        show('gram-audio-status', true);
      }
      if ($('f-title') && !$('f-title').value.trim()) $('f-title').value = res.lesson.title;
      var bytes = new Blob([res.html], { type: 'text/html' }).size;
      var summary = questionSummary(res.itemCount, res.lesson.meta && res.lesson.meta.includeModel);
      setText('summary-facts', summary + ' \u00b7 ' + fileSize(bytes));
      show('summary', true);
      show('save', true);
      show('try', true);
      announce('Built ' + res.fileName + '. ' + summary + '. ' + fileSize(bytes) + '.');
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
    } catch (err) {
      show('build-problem', true);
      setText('build-problem-text', String((err && err.message) || err || 'Could not build the file.'));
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
    if (n > 1 && state.customText.trim() && !usingCustom()) {
      if (step !== 1) goStep(1);
      if ($('custom-gram-fold')) $('custom-gram-fold').open = true;
      setText('step-1-problem', 'Finish a custom question or clear the text to use a grammar unit.');
      if ($('f-custom-gram')) $('f-custom-gram').focus();
      return;
    }
    if (n === 3 && (!builder || !builder.questionPlan || !selectionPlan().items.length)) {
      if (step !== 2) goStep(2);
      var problem = $('step-2-problem');
      setText('step-2-problem', builder && builder.questionPlan
        ? 'Select at least one format with questions in this unit.'
        : 'Reload this page to finish loading the grammar maker.');
      if (problem) { problem.tabIndex = -1; problem.focus(); }
      return;
    }
    setText('step-1-problem', '');
    setText('step-2-problem', '');
    step = n;
    [1, 2, 3].forEach(function (i) {
      show('step-' + i, i === n);
      var tab = doc.querySelector('.step-tab[data-go="' + i + '"]');
      if (tab) {
        if (i === n) tab.setAttribute('aria-current', 'step');
        else tab.removeAttribute('aria-current');
      }
    });
    if (n === 2) renderItemPreview();
    if (n === 3) buildPacket();
    var h = $('step-' + n + '-title');
    if (h) {
      if (typeof h.focus === 'function') h.focus();
      scrollIntoViewRespectingMotion(h, { behavior: 'smooth', block: 'nearest' });
    }
    announce('Step ' + n + ' of 3' + (h && h.textContent ? ': ' + h.textContent : '') + '.');
  }

  function syncUi() {
    renderUnits();
    syncCustomStatus();
    if ($('f-custom-gram')) $('f-custom-gram').value = state.customText;
    Array.prototype.forEach.call(doc.querySelectorAll('input[name="mode"]'), function (r) { r.checked = r.value === state.mode; });
    show('check-extra', state.mode === 'probe');
    if ($('f-form')) $('f-form').value = state.form;
    var countSelect = $('f-item-count');
    if (countSelect) {
      var oldOption = countSelect.querySelector('[data-reopened]');
      if (oldOption) oldOption.remove();
      if (![8, 12, 15].includes(state.itemCount)) {
        var savedLimit = el('option', '', 'Up to ' + state.itemCount + (state.itemCount === 1 ? ' question' : ' questions'));
        savedLimit.value = String(state.itemCount);
        savedLimit.setAttribute('data-reopened', '');
        countSelect.appendChild(savedLimit);
      }
      countSelect.value = String(state.itemCount);
    }
    if ($('f-read-aloud')) $('f-read-aloud').checked = state.readAloud;
    if ($('f-station-mode')) $('f-station-mode').checked = state.stationMode;
    if ($('f-qr-key')) $('f-qr-key').value = state.qrPublicKey;
    if ($('f-title')) $('f-title').value = state.title;
    FORMAT_BOX_IDS.forEach(function (id) {
      var box = $(id);
      if (box) box.checked = state.formats.indexOf(box.value) >= 0;
    });
    renderBilingual();
    renderItemPreview();
  }

  function grammarWorksheet(model, student) {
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
      var dirText = String(section.directions || '');
      if (student) {
        dirText = dirText.replace(/\s*and check the Grammar Rule on the answer key\.?/i, '.').trim();
      }
      return {
        type: 'questions',
        heading: section.heading,
        directions: dirText,
        items: rawItems.map(function (it) {
          var rawPrompt = String((it && it.prompt) || '').replace(/^\d+\.\s+/, '').trim();
          var parts = rawPrompt.split(/\n\s+[A-Z]\)\s+/);
          var prompt = parts.shift().replace(/_{3,}/g, '____').trim();
          var q = parts.length ? { prompt: prompt, choices: parts } : { prompt: prompt, writeLines: 2 };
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
      var model = builder.buildDocxModel(currentBuildOptions(''));
      var data = grammarWorksheet(model, student);
      var filename = large ? 'grammar-large-print.docx' : 'grammar-braille-prep.docx';
      var started;
      if (format === 'text') {
        filename = 'grammar-braille-prep.txt';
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
        renderUnits();
        announce('Filtered semester: ' + (btn.textContent || state.semesterFilter) + '.');
      });
    });

    Array.prototype.forEach.call(doc.querySelectorAll('#zone-filters button[data-zone]'), function (btn) {
      btn.addEventListener('click', function () {
        state.zoneFilter = btn.getAttribute('data-zone') || 'all';
        saveState();
        renderUnits();
        announce('Filtered grammar zone: ' + (btn.textContent || state.zoneFilter) + '.');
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

    if ($('f-custom-gram')) $('f-custom-gram').addEventListener('input', function () { state.customText = $('f-custom-gram').value.slice(0, 3000); saveState(); syncCustomStatus(); renderUnits(); });
    if ($('f-draft-writing')) $('f-draft-writing').addEventListener('input', syncDraftScaffolder);
    if ($('btn-sample-gram')) $('btn-sample-gram').addEventListener('click', function () {
      var sampleDraft = 'The river flooded quickly, however the bridge stayed open. Because the storm drain clogged near the highway. The stack of water samples were stored in the lab. The lab team measured pH levels. They recorded temperature shifts.';
      if ($('f-draft-writing')) {
        $('f-draft-writing').value = sampleDraft;
        syncDraftScaffolder();
        try { $('f-draft-writing').focus(); } catch (_) {}
      }
    });
    if ($('btn-gram-draft')) $('btn-gram-draft').addEventListener('click', function () {
      if (!lastWritingAnalysis || !lastWritingAnalysis.starterLines.length) return;
      appendCustomGramLine(lastWritingAnalysis.starterLines.join('\n'));
    });
    if ($('btn-gram-splice')) $('btn-gram-splice').addEventListener('click', function () {
      appendCustomGramLine('Fix the comma splice with clean punctuation. | The data looked steady, however the sensor drifted overnight. | The data looked steady; however, the sensor drifted overnight. | The data looked steady, however the sensor drifted overnight. | The data looked steady however, the sensor drifted overnight. | Use a semicolon (or period) before "however," followed by a comma.');
    });
    if ($('btn-gram-combine')) $('btn-gram-combine').addEventListener('click', function () {
      appendCustomGramLine('Combine these two choppy sentences using a clear subordinator. | The lab cooled down. The reaction slowed quickly. | Because the lab cooled down, the reaction slowed quickly. | The lab cooled down, the reaction slowed quickly. | Because the lab cooled down. The reaction slowed quickly. | Join cause-and-effect clauses with "because" and place a comma after an introductory dependent clause.');
    });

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
    if ($('f-item-count')) $('f-item-count').addEventListener('change', function () { state.itemCount = Number($('f-item-count').value) || 12; saveState(); renderItemPreview(); });
    if ($('f-read-aloud')) $('f-read-aloud').addEventListener('change', function () { state.readAloud = $('f-read-aloud').checked; saveState(); });
    if ($('f-station-mode')) $('f-station-mode').addEventListener('change', function () { state.stationMode = $('f-station-mode').checked; saveState(); syncSupportsSummary(); });
    if ($('f-qr-key')) $('f-qr-key').addEventListener('input', function () { state.qrPublicKey = $('f-qr-key').value.slice(0, 120); saveState(); syncSupportsSummary(); });
    if ($('f-title')) $('f-title').addEventListener('input', function () { state.title = $('f-title').value.slice(0, 80); saveState(); });
    if ($('f-title')) $('f-title').addEventListener('change', function () { state.title = $('f-title').value.slice(0, 80); saveState(); if (step === 3) buildPacket(); });

    FORMAT_BOX_IDS.forEach(function (id) {
      var box = $(id);
      if (!box) return;
      box.addEventListener('change', function () {
        state.formats = FORMAT_BOX_IDS.map(function (x) { return $(x); }).filter(function (x) { return x && x.checked; }).map(function (x) { return x.value; });
        saveState();
        renderItemPreview();
        announce('Updated grammar formats: ' + state.formats.length + ' selected.');
      });
    });

    var stepTabs = doc.querySelectorAll('.step-tab');
    Array.prototype.forEach.call(stepTabs, function (tab, idx) {
      tab.addEventListener('click', function () {
        var target = Number(tab.getAttribute('data-go')) || 1;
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
        var customFold = $('custom-gram-fold');
        if (customFold && customFold.open && doc.activeElement && customFold.contains(doc.activeElement)) {
          ev.preventDefault();
          customFold.open = false;
          var sum = customFold.querySelector('summary');
          if (sum && typeof sum.focus === 'function') sum.focus();
          announce('Collapsed custom grammar section.');
        }
        return;
      }
      if ((ev.key === 'c' || ev.key === 'C') && !isEditableTarget(ev.target)) {
        ev.preventDefault();
        toggleCvdPalette();
      }
    });

    if ($('next-1')) $('next-1').addEventListener('click', function () { goStep(2); });
    if ($('back-2')) $('back-2').addEventListener('click', function () { goStep(1); });
    if ($('next-2')) $('next-2').addEventListener('click', function () {
      goStep(3);
    });
    if ($('back-3')) $('back-3').addEventListener('click', function () { goStep(2); });
    if ($('retry')) $('retry').addEventListener('click', function () { buildPacket(); });
    if ($('gram-retry-audio')) $('gram-retry-audio').addEventListener('click', buildPacket);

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
      var list = batchList();
      show('batch-make', list.length >= 2);
      setText('batch-said', list.length === 0 ? ''
        : list.length === 1 ? ('Code name "' + list[0] + '" will be embedded in the file above.')
          : (list.length + ' code names ready for .zip export.'));
      if (step === 3 && list.length <= 1) buildPacket();
    });

    if ($('batch-make')) $('batch-make').addEventListener('click', function () {
      var names = batchList();
      if (!built || names.length < 2 || !window.AlloPacketZip) return;
      try {
        var zip = window.AlloPacketZip.create();
        names.forEach(function (learner) {
          var res = builder.buildHtml(currentBuildOptions(learner));
          zip.add(res.fileName, res.html);
        });
        triggerDownload('grammar-class-' + names.length + '.zip', new Blob(zip.finish(), { type: 'application/zip' }), 'application/zip');
        setText('batch-problem', '');
        announce('Saved grammar-class-' + names.length + '.zip for ' + names.length + ' students.');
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
      if (!got) { setText('reopen-line', 'That file is not a Grammar packet made on this page.'); return false; }
      if (got.unitId && bank.getUnit(got.unitId)) state.unitId = got.unitId;
      state.mode = got.mode || 'practice';
      state.formats = got.formats.length ? got.formats : state.formats;
      state.itemCount = got.itemCount || 12;
      state.customText = got.customText || '';
      state.title = got.title || '';
      state.form = got.form || 'Form A';
      saveState();
      syncUi();
      setText('reopen-line', 'Loaded "' + (got.title || label || 'packet') + '".');
      return true;
    }

    if ($('add-playlist')) $('add-playlist').addEventListener('click', function () {
      if (!built || !window.AlloPacketHandoff || typeof window.AlloPacketHandoff.sendToPlaylist !== 'function') return;
      window.AlloPacketHandoff.sendToPlaylist({ name: built.fileName, bytes: built.html }).catch(function (err) {
        setText('build-problem-text', String((err && err.message) || err));
        show('build-problem', true);
      });
    });

    if ($('btn-grammar-desk-card')) $('btn-grammar-desk-card').addEventListener('click', function () {
      var btn = $('btn-grammar-desk-card');
      btn.disabled = true;
      loadScriptOnce('packets_literacy_desk_cards.js').then(function () {
        var api = window.AlloPacketLiteracyDeskCards;
        if (!api || typeof api.buildWritingGrammarDeskCardHtml !== 'function') throw new Error('Desk card builder did not load.');
        var curU = bank.getUnit(state.unitId);
        var focus = (curU && (curU.rule || curU.title)) || state.title || '';
        var res = api.buildWritingGrammarDeskCardHtml({
          title: 'Academic Writing, Transitions & Syntax Desk Card',
          focusRule: focus,
        });
        triggerDownload(res.fileName, new Blob([res.html], { type: 'text/html;charset=utf-8' }), 'text/html;charset=utf-8');
      }).catch(function (err) {
        setText('build-problem-text', String((err && err.message) || err));
        show('build-problem', true);
      }).finally(function () { btn.disabled = false; });
    });

    if ($('btn-grammar-family-slip')) $('btn-grammar-family-slip').addEventListener('click', function () {
      var btn = $('btn-grammar-family-slip');
      btn.disabled = true;
      loadScriptOnce('packets_family_note.js').then(function () {
        var fnApi = window.AlloPacketFamilyNote;
        if (!fnApi || typeof fnApi.buildFamilyPracticeNoteHtml !== 'function') throw new Error('Family note builder did not load.');
        var curU = bank.getUnit(state.unitId);
        var title = String(state.title || (curU && curU.title) || 'Grammar & Academic Syntax').trim();
        var items = [];
        if (curU && curU.ruleSummary) items.push({ primary: 'Unit Focus Rule', secondary: curU.ruleSummary });
        if (curU && Array.isArray(curU.items)) {
          curU.items.slice(0, 4).forEach(function (it, idx) {
            if (it && it.ruleTitle) items.push({ primary: 'Pattern ' + (idx + 1) + ': ' + it.ruleTitle, secondary: it.beforeAfter || it.ruleBody || '' });
          });
        }
        var lang = (Array.isArray(state.homeLanguages) && state.homeLanguages[0]) || 'en';
        var html = fnApi.buildFamilyPracticeNoteHtml({
          title: title,
          studioLabel: 'AlloFlow Grammar & Syntax',
          homeLang: lang,
          literacySkill: 'comprehension_talk',
          items: items,
          stationBilingual: window.AlloPacketStationBilingual,
        });
        var slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'grammar';
        triggerDownload(slug + '__family-syntax-slip.html', new Blob([html], { type: 'text/html;charset=utf-8' }), 'text/html;charset=utf-8');
      }).catch(function (err) {
        setText('build-problem-text', String((err && err.message) || err));
        show('build-problem', true);
      }).finally(function () { btn.disabled = false; });
    });

    if ($('btn-grammar-to-writing')) $('btn-grammar-to-writing').addEventListener('click', function () {
      var btn = $('btn-grammar-to-writing');
      btn.disabled = true;
      Promise.all([
        loadScriptOnce('packet_sort_write_adapters.js'),
        loadScriptOnce('packet_choice_builder.js'),
      ]).then(function () {
        var swAdapters = window.AlloPacketSortWriteAdapters;
        var choiceBuilder = window.AlloPacketChoice;
        if (!swAdapters || !choiceBuilder || typeof choiceBuilder.buildChoicePacket !== 'function') {
          throw new Error('Structured Writing builder did not load.');
        }
        var curU = bank.getUnit(state.unitId);
        var unitTitle = String((state.title || (curU && curU.title) || 'Academic Syntax')).trim();
        var unitItems = curU && Array.isArray(curU.items) ? curU.items : [];
        var modelSents = unitItems.slice(0, 3).map(function (it, idx) {
          var clean = String(it && (it.correct || it.answer || it.model || it.sentence) || '').trim();
          return clean ? { part: 'Model ' + (idx + 1), text: clean } : null;
        }).filter(Boolean);
        if (!modelSents.length) {
          modelSents = [
            { part: 'Model 1', text: 'Because students revised each clause carefully, their paragraph read smoothly.' },
            { part: 'Model 2', text: 'For example, strong transitions connect evidence directly to the main claim.' },
          ];
        }
        var combineWarmup = {
          prompt: 'Combine these two short ideas into one clear academic sentence using the syntax rule from "' + unitTitle + '":',
          sentences: [
            'Strong writers review their sentence boundaries carefully.',
            'Readers can follow their ideas without confusion.'
          ],
          connectorHint: 'so / because / although',
          model: 'Because strong writers review their sentence boundaries carefully, readers can follow their ideas without confusion.',
        };
        var item = {
          prompt: 'Write a short 3–5 sentence paragraph applying "' + unitTitle + '". Start by practicing the Sentence-Combining Warm-Up, study the Mentor Models, plan your points, and run the Ear Test.',
          wordBank: ['Because', 'Although', 'However', 'For example', 'Therefore', 'As a result'],
          transitionBank: ['First,', 'For example,', 'Because of this,', 'However,', 'In conclusion,'],
          mentorText: modelSents,
          combineWarmup: combineWarmup,
          plannerFields: [
            { label: 'Main Idea / Claim', prompt: 'State your topic clearly in one complete sentence.' },
            { label: 'Detail Applying Target Rule', prompt: 'Write a detailed sentence that uses ' + unitTitle + '.' },
            { label: 'Wrap-Up Sentence', prompt: 'Conclude clearly and check punctuation with the Ear Test.' },
          ],
          frames: [
            'One important idea is ___.',
            'Because ___, ___.',
            'In conclusion, ___.',
          ],
          starters: [
            'One clear takeaway is that...',
            'For example, when...',
            'As a result,...',
          ],
          checklist: [
            'I completed the Sentence-Combining Warm-Up.',
            'I applied the target grammar rule (' + unitTitle + ') accurately.',
            'I used at least one transition word and checked punctuation with the Ear Test.',
          ],
        };
        var builtWrite = choiceBuilder.buildChoicePacket({
          activity: 'tiered_writing',
          item: item,
          title: (unitTitle + ' — Writing Transfer').slice(0, 80),
          loader: loader,
          adapters: swAdapters,
          mode: 'practice',
        });
        var slug = unitTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'grammar-unit';
        triggerDownload(slug + '__writing-transfer.html', new Blob([builtWrite.html], { type: 'text/html;charset=utf-8' }), 'text/html;charset=utf-8');
      }).catch(function (err) {
        setText('build-problem-text', String((err && err.message) || err));
        show('build-problem', true);
      }).finally(function () { btn.disabled = false; });
    });

    if ($('print-di-script')) $('print-di-script').addEventListener('click', function () {
      var ho = window.AlloPacketHandoff;
      if (!ho || typeof ho.buildCompileDiScriptHtml !== 'function') return;
      var curU = bank.getUnit(state.unitId);
      var rawItems = builder.buildDocxModel(currentBuildOptions('')).sections[0].items;
      var htmlDoc = ho.buildCompileDiScriptHtml({
        title: (state.title || (curU && curU.title) || 'Grades 6\u201312 Grammar & Sentences').trim(),
        kind: 'Grades 6\u201312 Grammar & Sentences (' + (state.mode === 'probe' ? 'Check' : 'Practice') + ')',
        mode: state.mode === 'probe' ? 'check' : 'practice',
        items: rawItems,
        steps: {
          iDo: 'Read the Before sentence aloud, name the exact clause boundary or agreement signal, then read the After revision aloud so students hear the fix.',
          weDo: 'Guide students to spot the error boundary in 2 sample sentences and explain which connector or punctuation mark repairs it.',
          youDo: 'Students complete independent Spot & Fix, Clause Builder, and Paragraph Editing items; mark + for crisp accuracy or \u2212 for guided reteach.',
          fix: 'On a miss: isolate the two clauses orally, apply the 3-beat rescue rule, and have the student reread the repaired sentence aloud.',
        },
        homeLanguages: state.homeLanguages,
      });
      var blob = new Blob([htmlDoc], { type: 'text/html;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var w = window.open(url, '_blank', 'noopener');
      if (!w) triggerDownload('grammar-di-script.html', blob, 'text/html;charset=utf-8');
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
      editor: 'grammar', initial: state, get: function () { return state; },
      tabFields: 'customText', tabLabel: 'the custom sentences',
      note: 'The original writing sample used for analysis stays in this tab. Check edited sentences for personal details.',
      validate: function (data) {
        return !!bank.getUnit(data.unitId) && data.formats.every(function (v) { return typeof v === 'string'; });
      },
      apply: function (next, startup) {
        state = next;
        if (startup) return;
        buildRequest++;
        built = null;
        goStep(1);
        syncUi();
      }
    });
    if (!drafts || !drafts.loadLocal()) loadSaved();
    ensureSrStatus();
    applyHash();
    syncUi();
    mountCvdPaletteToggle();
    applyCvdPalette(state.cvdPalette);
    bindEvents();
    consumeIncomingDraft();
  }
})();
