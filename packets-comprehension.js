// Maker UI for packets-comprehension.html (Guided Comprehension Strategy Student Packet Maker).
// Zero AI, zero accounts, zero network, pure DOM (zero raw markup sinks).
(function () {
  'use strict';

  var STORE_KEY = 'alloflow-packets-comprehension/1';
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

  var bank = window.AlloCompPassages;
  var builder = window.AlloPacketComprehension;
  var loader = window.AlloWordSoundsTakeHome;
  var bilingualMod = window.AlloPacketStationBilingual || null;

  var state = {
    zoneFilter: 'all',
    genreFilter: 'all',
    passageId: (bank && bank.PASSAGES[0] && bank.PASSAGES[0].id) || 'comp_hilo_first_shift',
    customTitle: '',
    customText: '',
    customItemsText: '',
    mode: 'practice',
    form: 'Form A',
    allowReadAloudInCheck: false,
    includeOrganizer: true,
    includeReflect: true,
    readAloud: true,
    useAudioShards: false,
    homeLanguages: [],
    stationMode: false,
    qrPublicKey: '',
    title: '',
  };

  var step = 1;
  var built = null;
  var previewSession = null;
  var shardIndexCache = null;
  var shardClipsByPassage = Object.create(null);
  var loadedAudioClips = null;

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
      if (typeof obj.passageId === 'string' && bank && bank.getPassage(obj.passageId)) state.passageId = obj.passageId;
      if (typeof obj.customTitle === 'string') state.customTitle = obj.customTitle.slice(0, 80);
      if (typeof obj.customText === 'string') state.customText = obj.customText.slice(0, 6000);
      if (typeof obj.customItemsText === 'string') state.customItemsText = obj.customItemsText.slice(0, 4000);
      if (obj.mode === 'probe' || obj.mode === 'practice') state.mode = obj.mode;
      if (typeof obj.form === 'string' && obj.form.trim()) state.form = obj.form.slice(0, 40);
      if (typeof obj.allowReadAloudInCheck === 'boolean') state.allowReadAloudInCheck = obj.allowReadAloudInCheck;
      if (typeof obj.includeOrganizer === 'boolean') state.includeOrganizer = obj.includeOrganizer;
      if (typeof obj.includeReflect === 'boolean') state.includeReflect = obj.includeReflect;
      if (typeof obj.readAloud === 'boolean') state.readAloud = obj.readAloud;
      if (Array.isArray(obj.homeLanguages)) state.homeLanguages = obj.homeLanguages.slice(0, 8);
      if (typeof obj.stationMode === 'boolean') state.stationMode = obj.stationMode;
      if (typeof obj.qrPublicKey === 'string') state.qrPublicKey = obj.qrPublicKey.slice(0, 120);
      if (typeof obj.title === 'string') state.title = obj.title.slice(0, 80);
    } catch (_) {}
  }

  function saveState() {
    try { if (window.localStorage) window.localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (_) {}
  }

  var ZONE_LABELS = { hilo: 'Accessible Hi-Lo', ms: 'Middle School (6\u20138)', hs: 'Grade-Level HS' };
  var GENRE_LABELS = { informational: 'Informational', literary: 'Literary', argumentative: 'Paired Arguments', paired_synthesis: 'Paired Texts' };

  function normalizeZone(rawZone, band) {
    var z = String(rawZone || '').trim().toLowerCase();
    if (z === 'hilo' || z === 'ms' || z === 'hs') return z;
    if (z === 'bridge') return 'hilo';
    if (z === 'builder') return 'ms';
    if (z === 'advanced') return 'hs';
    var b = String(band || '').trim().toLowerCase();
    if (b === 'reteach') return 'hilo';
    if (b === 'advance') return 'hs';
    if (b === 'parallel') return 'ms';
    return '';
  }

  function showHandoffBanner(message) {
    var text = String(message || '').trim();
    if (!text) return;
    var step1 = $('step-1');
    if (!step1) return;
    var banner = $('handoff-banner');
    if (!banner) {
      banner = el('div', 'note');
      banner.id = 'handoff-banner';
      banner.setAttribute('data-handoff-banner', '');
      banner.setAttribute('role', 'status');
      banner.setAttribute('aria-live', 'polite');
      var anchor = $('step-1-title');
      if (anchor && anchor.parentNode === step1 && anchor.nextSibling) {
        step1.insertBefore(banner, anchor.nextSibling);
      } else {
        step1.appendChild(banner);
      }
    }
    banner.textContent = text;
    banner.hidden = false;
  }

  function applyRecommendedDraft(draft, fromProgress) {
    if (!draft || typeof draft !== 'object') return false;
    var kind = String(draft.kind || '').trim().toLowerCase();
    var strand = String(draft.strand || '').trim().toLowerCase();
    if (kind && kind !== 'comprehension' && strand !== 'comprehension_strategy') return false;

    var recZone = normalizeZone(draft.zone, draft.recommendationBand);
    var recGenre = String(draft.genre || '').trim().toLowerCase();
    if (!/^(informational|literary|argumentative|paired_synthesis)$/.test(recGenre)) recGenre = '';

    state.mode = 'practice';
    state.includeOrganizer = true;
    state.customText = '';
    state.customItemsText = '';
    if (recZone) state.zoneFilter = recZone;
    if (recGenre) state.genreFilter = recGenre;
    if (draft.passageId && bank && bank.getPassage(draft.passageId)) {
      state.passageId = draft.passageId;
    } else if (bank) {
      var matches = bank.filterPassages({ zone: state.zoneFilter, genre: state.genreFilter });
      if (matches && matches.length) state.passageId = matches[0].id;
    }
    if (typeof draft.title === 'string' && draft.title.trim()) {
      state.title = draft.title.trim().slice(0, 80);
    }
    saveState();
    syncUi();

    var parts = [];
    if (recZone && ZONE_LABELS[recZone]) parts.push(ZONE_LABELS[recZone]);
    if (recGenre && GENRE_LABELS[recGenre]) parts.push(GENRE_LABELS[recGenre]);
    var detail = parts.length ? (' (' + parts.join(' \u00b7 ') + ')') : '';
    showHandoffBanner(
      fromProgress
        ? ('Loaded recommended comprehension practice from My Reading Progress' + detail + '.')
        : ('Loaded recommended comprehension practice' + detail + '.')
    );
    return true;
  }

  function consumeIncomingHandoff() {
    var rawHash = String((window.location && window.location.hash) || '').replace(/^#/, '');
    if (rawHash !== 'import-draft' && rawHash.indexOf('import-draft') !== 0) return;
    var handoff = window.AlloPacketHandoff;
    var consumeFn = handoff && (typeof handoff.consumeDraft === 'function'
      ? handoff.consumeDraft
      : (typeof handoff.takeDraft === 'function' ? handoff.takeDraft : null));
    if (!consumeFn) return;
    Promise.resolve().then(function () {
      return consumeFn.call(handoff);
    }).then(function (draft) {
      if (!draft) return;
      if (applyRecommendedDraft(draft, true)) {
        try {
          if (window.history && typeof window.history.replaceState === 'function') {
            window.history.replaceState(null, '', window.location.pathname + window.location.search);
          }
        } catch (_) {}
      }
    }).catch(function () {});
  }

  function applyHash() {
    var raw = String((window.location && window.location.hash) || '').replace(/^#/, '');
    if (!raw || raw === 'import-draft') return '';
    if (raw === 'check-mode') { state.mode = 'probe'; return ''; }
    if (raw === 'practice-mode') { state.mode = 'practice'; return ''; }
    var params = {};
    raw.split('&').forEach(function (pair) {
      var eq = pair.indexOf('=');
      if (eq > 0) {
        try { params[pair.slice(0, eq)] = decodeURIComponent(pair.slice(eq + 1)); } catch (_) {}
      }
    });
    if (params.passage && bank && bank.getPassage(params.passage)) state.passageId = params.passage;
    var mappedZone = normalizeZone(params.zone, '');
    if (mappedZone) state.zoneFilter = mappedZone;
    var validGenre = params.genre && /^(informational|literary|argumentative|paired_synthesis)$/.test(params.genre) ? params.genre : '';
    if (validGenre) state.genreFilter = validGenre;
    if ((mappedZone || validGenre) && !params.passage && bank) {
      var list = bank.filterPassages({ zone: state.zoneFilter, genre: state.genreFilter });
      if (list && list.length) state.passageId = list[0].id;
    }
    if (typeof params.title === 'string' && params.title.trim()) state.title = params.title.trim().slice(0, 80);
    if (params.mode === 'probe' || params.mode === 'check') state.mode = 'probe';
    if (params.mode === 'practice') state.mode = 'practice';
    if (mappedZone || validGenre) {
      var parts = [];
      if (mappedZone && ZONE_LABELS[mappedZone]) parts.push(ZONE_LABELS[mappedZone]);
      if (validGenre && GENRE_LABELS[validGenre]) parts.push(GENRE_LABELS[validGenre]);
      return 'Loaded recommended comprehension practice from My Reading Progress (' + parts.join(' \u00b7 ') + ').';
    }
    return '';
  }

  function fileSize(bytes) {
    return bytes >= 1e6 ? (bytes / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(bytes / 1000)) + ' KB';
  }

  function usingCustom() {
    return !!(state.customText.trim() && state.customItemsText.trim());
  }

  function renderPassages() {
    var host = $('passage-list');
    if (!host || !bank) return;
    host.textContent = '';
    var zoneLabel = { hilo: 'Accessible Hi-Lo', ms: 'Middle School (6\u20138)', hs: 'Grade-Level HS' };
    var genreLabel = { informational: 'Informational', literary: 'Literary', argumentative: 'Paired Arguments', paired_synthesis: 'Paired Texts' };
    var orgLabel = { main_idea_web: 'Main Idea Web', cause_effect: 'Cause & Effect', plot_arc: 'Plot Arc', claim_counterclaim: 'Claim & Counterclaim' };
    var list = bank.filterPassages({ zone: state.zoneFilter, genre: state.genreFilter });
    list.forEach(function (p) {
      var card = el('button', 'template-card');
      card.type = 'button';
      card.setAttribute('aria-pressed', p.id === state.passageId && !usingCustom() ? 'true' : 'false');
      var meta = el('div', 'template-meta');
      meta.appendChild(el('span', 'template-tag', zoneLabel[p.zone] || p.zone));
      meta.appendChild(el('span', 'template-tag', genreLabel[p.genre] || p.genre));
      if (p.organizer && p.organizer.kind) {
        meta.appendChild(el('span', 'template-tag', orgLabel[p.organizer.kind] || 'Graphic Organizer'));
      }
      meta.appendChild(el('span', 'template-tag', p.items.length + ' items'));
      card.appendChild(meta);
      card.appendChild(el('span', 'template-name', p.title));
      card.appendChild(el('span', 'template-summary', p.summary || ''));
      card.addEventListener('click', function () {
        state.passageId = p.id;
        state.customText = '';
        state.customItemsText = '';
        if ($('f-custom-text')) $('f-custom-text').value = '';
        if ($('f-custom-items')) $('f-custom-items').value = '';
        state.title = '';
        saveState();
        renderPassages();
        syncCustomStatus();
        if (state.useAudioShards) loadAudioShardForCurrentPassage();
      });
      host.appendChild(card);
    });
  }

  function syncCustomStatus() {
    if (!state.customText.trim()) {
      setText('custom-now', 'Using library passage');
      setText('custom-status', '');
      return;
    }
    var paras = builder.splitPassage(state.customText);
    var items = builder.parseCustomItems(state.customItemsText, paras);
    setText('custom-now', items.length ? ('Custom (' + items.length + ' items)') : 'Custom text (add questions)');
    setText('custom-status', paras.length + ' paragraph' + (paras.length === 1 ? '' : 's') + ' \u00b7 ' + items.length + ' valid question' + (items.length === 1 ? '' : 's') + ' ready.');
  }

  function renderQuestionPreview() {
    var host = $('q-preview');
    if (!host || !bank) return;
    host.textContent = '';
    var items = [];
    if (usingCustom()) {
      var paras = builder.splitPassage(state.customText);
      items = builder.parseCustomItems(state.customItemsText, paras);
    } else {
      var p = bank.getPassage(state.passageId);
      items = (p && p.items) || [];
    }
    items.forEach(function (it, idx) {
      var li = el('li', 'q-preview-row');
      li.appendChild(el('span', 'q-preview-skill', (idx + 1) + '. ' + (it.skillLabel || it.skill)));
      li.appendChild(el('p', 'q-preview-prompt', it.prompt));
      li.appendChild(el('p', 'q-preview-cue', 'Look Back target: Paragraph ' + ((it.evidenceParagraph || 0) + 1) + ' \u2014 ' + (it.strategyCue || '')));
      host.appendChild(li);
    });
    if (!usingCustom() && state.mode !== 'probe' && state.includeOrganizer) {
      var curP = bank.getPassage(state.passageId);
      if (curP && curP.organizer) {
        var orgLi = el('li', 'q-preview-row');
        orgLi.appendChild(el('span', 'q-preview-skill', 'Graphic Organizer \u00b7 ' + curP.organizer.title));
        orgLi.appendChild(el('p', 'q-preview-prompt', curP.organizer.prompt));
        orgLi.appendChild(el('p', 'q-preview-cue', curP.organizer.slots.length + ' interactive slots with keyboard click-to-place chips.'));
        host.appendChild(orgLi);
      }
    }
  }

  function loadAudioShardForCurrentPassage() {
    if (!state.useAudioShards) {
      loadedAudioClips = null;
      setText('audio-shards-status', 'Using built-in device read-aloud.');
      return Promise.resolve(null);
    }
    if (usingCustom()) {
      loadedAudioClips = null;
      setText('audio-shards-status', 'Using built-in device read-aloud for custom passages.');
      return Promise.resolve(null);
    }
    var pid = state.passageId;
    if (shardClipsByPassage[pid]) {
      loadedAudioClips = shardClipsByPassage[pid];
      var cachedCount = Object.keys(loadedAudioClips).length;
      setText('audio-shards-status', 'Pre-recorded audio shard ready (' + cachedCount + ' sentence clips).');
      return Promise.resolve(loadedAudioClips);
    }
    if (typeof window.fetch !== 'function') {
      loadedAudioClips = null;
      setText('audio-shards-status', 'Using built-in device read-aloud.');
      return Promise.resolve(null);
    }
    setText('audio-shards-status', 'Checking for optional pre-recorded audio shards...');
    var loadIndex = shardIndexCache
      ? Promise.resolve(shardIndexCache)
      : Promise.resolve().then(function () {
          return window.fetch('packets_comp_audio_shards/index.json');
        }).then(function (resp) {
          if (!resp || !resp.ok) throw new Error('Audio shard index unavailable');
          return resp.json();
        }).then(function (idxObj) {
          if (!idxObj || typeof idxObj !== 'object' || !idxObj.passages || typeof idxObj.passages !== 'object') {
            throw new Error('Invalid audio shard index');
          }
          shardIndexCache = idxObj;
          return idxObj;
        });
    return loadIndex.then(function (idxObj) {
      var entry = Object.prototype.hasOwnProperty.call(idxObj.passages, pid) ? idxObj.passages[pid] : null;
      if (!entry || typeof entry.file !== 'string' || !/^[a-z0-9_-]+\.json$/i.test(entry.file)) {
        loadedAudioClips = null;
        setText('audio-shards-status', 'Using built-in device read-aloud.');
        return null;
      }
      return window.fetch('packets_comp_audio_shards/' + entry.file).then(function (r2) {
        if (!r2 || !r2.ok) throw new Error('Shard missing');
        return r2.json();
      }).then(function (shard) {
        var clips = shard && shard.clips && typeof shard.clips === 'object' ? shard.clips : null;
        if (!clips || !Object.keys(clips).length) {
          loadedAudioClips = null;
          setText('audio-shards-status', 'Using built-in device read-aloud.');
          return null;
        }
        shardClipsByPassage[pid] = clips;
        if (state.passageId === pid && state.useAudioShards) {
          loadedAudioClips = clips;
          setText('audio-shards-status', 'Pre-recorded audio shard ready (' + Object.keys(clips).length + ' sentence clips).');
          if (step === 3) buildPacket();
        }
        return clips;
      });
    }).catch(function () {
      loadedAudioClips = null;
      setText('audio-shards-status', 'Using built-in device read-aloud.');
      return null;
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

  function batchList() {
    var raw = String(($('f-batch-names') && $('f-batch-names').value) || '');
    return raw.replace(/\r\n?/g, '\n').split('\n').map(function (s) { return s.trim().slice(0, 40); }).filter(Boolean).slice(0, MAX_STUDENTS);
  }

  function singleBatchName() {
    var list = batchList();
    return list.length === 1 ? list[0] : '';
  }

  function currentBuildOptions(overrideLearner) {
    var teacherCode = ($('f-teacher-code') && $('f-teacher-code').value || '').trim();
    var opts = {
      bank: bank,
      loader: loader,
      passageId: usingCustom() ? '' : state.passageId,
      customPassage: usingCustom() ? { title: state.customTitle || 'Classroom Reading', text: state.customText, itemsText: state.customItemsText } : null,
      mode: state.mode,
      form: state.form || 'Form A',
      teacherCode: state.mode === 'probe' ? teacherCode : '',
      allowReadAloudInCheck: state.allowReadAloudInCheck,
      includeOrganizer: state.mode !== 'probe' && state.includeOrganizer,
      includeReflect: state.mode !== 'probe' && state.includeReflect,
      readAloud: state.readAloud,
      sentenceAudio: state.useAudioShards && loadedAudioClips ? loadedAudioClips : undefined,
      homeLanguages: state.homeLanguages.length ? state.homeLanguages.slice() : undefined,
      stationMode: state.stationMode,
      qrPublicKey: state.qrPublicKey.trim() || undefined,
      title: state.title.trim() || undefined,
      learner: overrideLearner != null ? overrideLearner : singleBatchName(),
    };
    return opts;
  }

  function buildPacket() {
    built = null;
    show('build-problem', false);
    show('summary', false);
    show('save', false);
    show('try', false);
    try {
      var res = builder.buildHtml(currentBuildOptions());
      built = { html: res.html, fileName: res.fileName, itemCount: res.itemCount };
      if ($('f-title') && !$('f-title').value.trim()) $('f-title').value = res.lesson.title;
      var bytes = new Blob([res.html], { type: 'text/html' }).size;
      setText('summary-facts', res.itemCount + ' items \u00b7 ' + (state.mode === 'probe' ? 'Check mode' : 'Practice mode (Look Back on)') + ' \u00b7 ' + fileSize(bytes));
      show('summary', true);
      show('save', true);
      show('try', true);
      var actionsRow = doc.querySelector('.actions-file');
      if (actionsRow && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountAddToPlaylistButton === 'function') {
        window.AlloPacketHandoff.mountAddToPlaylistButton(actionsRow, function () {
          return built ? { name: built.fileName, bytes: built.html } : null;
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
    doc.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 15000);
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
    if (n === 2) renderQuestionPreview();
    if (n === 3) buildPacket();
    var h = $('step-' + n + '-title');
    if (h && typeof h.focus === 'function') h.focus();
  }

  function syncUi() {
    Array.prototype.forEach.call(doc.querySelectorAll('#zone-filters button'), function (b) {
      b.setAttribute('aria-pressed', (b.getAttribute('data-zone') || 'all') === state.zoneFilter ? 'true' : 'false');
    });
    Array.prototype.forEach.call(doc.querySelectorAll('#genre-filters button'), function (b) {
      b.setAttribute('aria-pressed', (b.getAttribute('data-genre') || 'all') === state.genreFilter ? 'true' : 'false');
    });
    renderPassages();
    syncCustomStatus();
    if ($('f-custom-title')) $('f-custom-title').value = state.customTitle;
    if ($('f-custom-text')) $('f-custom-text').value = state.customText;
    if ($('f-custom-items')) $('f-custom-items').value = state.customItemsText;
    Array.prototype.forEach.call(doc.querySelectorAll('input[name="mode"]'), function (r) { r.checked = r.value === state.mode; });
    show('check-extra', state.mode === 'probe');
    if ($('f-form')) $('f-form').value = state.form;
    if ($('f-ra-check')) $('f-ra-check').checked = state.allowReadAloudInCheck;
    if ($('f-include-organizer')) $('f-include-organizer').checked = state.includeOrganizer;
    if ($('f-include-reflect')) $('f-include-reflect').checked = state.includeReflect;
    if ($('f-read-aloud')) $('f-read-aloud').checked = state.readAloud;
    if ($('f-use-audio-shards')) $('f-use-audio-shards').checked = state.useAudioShards;
    if (!state.useAudioShards) setText('audio-shards-status', 'Using built-in device read-aloud.');
    if ($('f-station-mode')) $('f-station-mode').checked = state.stationMode;
    if ($('f-qr-key')) $('f-qr-key').value = state.qrPublicKey;
    if ($('f-title')) $('f-title').value = state.title;
    renderBilingual();
    renderQuestionPreview();
  }

  function bindEvents() {
    Array.prototype.forEach.call(doc.querySelectorAll('#zone-filters button'), function (btn) {
      btn.addEventListener('click', function () {
        state.zoneFilter = btn.getAttribute('data-zone') || 'all';
        Array.prototype.forEach.call(doc.querySelectorAll('#zone-filters button'), function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
        renderPassages();
      });
    });
    Array.prototype.forEach.call(doc.querySelectorAll('#genre-filters button'), function (btn) {
      btn.addEventListener('click', function () {
        state.genreFilter = btn.getAttribute('data-genre') || 'all';
        Array.prototype.forEach.call(doc.querySelectorAll('#genre-filters button'), function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
        renderPassages();
      });
    });

    if ($('f-custom-title')) $('f-custom-title').addEventListener('input', function () { state.customTitle = $('f-custom-title').value.slice(0, 80); saveState(); });
    if ($('f-custom-text')) $('f-custom-text').addEventListener('input', function () { state.customText = $('f-custom-text').value.slice(0, 6000); saveState(); syncCustomStatus(); renderPassages(); });
    if ($('f-custom-items')) $('f-custom-items').addEventListener('input', function () { state.customItemsText = $('f-custom-items').value.slice(0, 4000); saveState(); syncCustomStatus(); renderPassages(); });

    Array.prototype.forEach.call(doc.querySelectorAll('input[name="mode"]'), function (r) {
      r.addEventListener('change', function () {
        if (!r.checked) return;
        state.mode = r.value;
        show('check-extra', state.mode === 'probe');
        saveState();
      });
    });

    if ($('f-form')) $('f-form').addEventListener('input', function () { state.form = $('f-form').value.slice(0, 40); saveState(); });
    if ($('f-ra-check')) $('f-ra-check').addEventListener('change', function () { state.allowReadAloudInCheck = $('f-ra-check').checked; saveState(); });
    if ($('f-include-organizer')) $('f-include-organizer').addEventListener('change', function () { state.includeOrganizer = $('f-include-organizer').checked; saveState(); renderQuestionPreview(); });
    if ($('f-include-reflect')) $('f-include-reflect').addEventListener('change', function () { state.includeReflect = $('f-include-reflect').checked; saveState(); });
    if ($('f-read-aloud')) $('f-read-aloud').addEventListener('change', function () { state.readAloud = $('f-read-aloud').checked; saveState(); });
    if ($('f-use-audio-shards')) $('f-use-audio-shards').addEventListener('change', function () {
      state.useAudioShards = $('f-use-audio-shards').checked;
      loadAudioShardForCurrentPassage();
    });
    if ($('f-station-mode')) $('f-station-mode').addEventListener('change', function () { state.stationMode = $('f-station-mode').checked; saveState(); syncSupportsSummary(); });
    if ($('f-qr-key')) $('f-qr-key').addEventListener('input', function () { state.qrPublicKey = $('f-qr-key').value.slice(0, 120); saveState(); syncSupportsSummary(); });
    if ($('f-title')) $('f-title').addEventListener('change', function () { state.title = $('f-title').value.slice(0, 80); saveState(); if (step === 3) buildPacket(); });

    Array.prototype.forEach.call(doc.querySelectorAll('.step-tab'), function (tab) {
      tab.addEventListener('click', function () {
        var target = Number(tab.getAttribute('data-go')) || 1;
        if (target > 1 && state.customText.trim() && !usingCustom()) {
          setText('step-1-problem', 'Add at least one valid custom question line below your custom passage, or clear the custom passage to use a library passage.');
          return;
        }
        setText('step-1-problem', '');
        goStep(target);
      });
    });

    if ($('next-1')) $('next-1').addEventListener('click', function () {
      if (state.customText.trim() && !usingCustom()) {
        setText('step-1-problem', 'Add at least one valid custom question line below your custom passage, or clear the custom passage.');
        return;
      }
      setText('step-1-problem', '');
      goStep(2);
    });
    if ($('back-2')) $('back-2').addEventListener('click', function () { goStep(1); });
    if ($('next-2')) $('next-2').addEventListener('click', function () { goStep(3); });
    if ($('back-3')) $('back-3').addEventListener('click', function () { goStep(2); });
    if ($('retry')) $('retry').addEventListener('click', function () { buildPacket(); });

    if ($('save')) $('save').addEventListener('click', function () {
      if (!built) return;
      triggerDownload(built.fileName, built.html, 'text/html;charset=utf-8');
      show('after-save', true);
      var after = $('after-save');
      if (after && typeof after.focus === 'function') after.focus();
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
      if (names.length < 2 || !window.AlloPacketZip) return;
      try {
        var zip = window.AlloPacketZip.create();
        names.forEach(function (learner) {
          var res = builder.buildHtml(currentBuildOptions(learner));
          zip.add(res.fileName, res.html);
        });
        triggerDownload('comprehension-class-' + names.length + '.zip', new Blob(zip.finish(), { type: 'application/zip' }), 'application/zip');
        setText('batch-problem', '');
      } catch (err) {
        setText('batch-problem', String((err && err.message) || err));
      }
    });

    if ($('download-docx')) $('download-docx').addEventListener('click', function () {
      loadScriptOnce('packets_docx.js').then(function () {
        if (!window.AlloPacketDocx || typeof window.AlloPacketDocx.buildGeneralHandoutDocx !== 'function') return;
        var model = builder.buildDocxModel(currentBuildOptions());
        var res = window.AlloPacketDocx.buildGeneralHandoutDocx({
          title: model.title,
          subtitle: model.subtitle,
          sections: model.sections,
          includeAnswerKey: true,
        });
        window.AlloPacketDocx.downloadDocx(res, window, doc);
      }).catch(function (err) {
        setText('build-problem-text', String((err && err.message) || err));
        show('build-problem', true);
      });
    });

    show('reopen', true);
    if ($('reopen-choose') && $('reopen-file')) {
      $('reopen-choose').addEventListener('click', function () { $('reopen-file').click(); });
      $('reopen-file').addEventListener('change', function () {
        var f = $('reopen-file').files && $('reopen-file').files[0];
        if (!f) return;
        var reader = new FileReader();
        reader.onload = function () {
          var got = builder.reopenFromHtml(String(reader.result || ''));
          show('reopen-note', true);
          if (!got) { setText('reopen-line', 'That file is not a Comprehension packet made on this page.'); return; }
          if (got.passageId && bank.getPassage(got.passageId)) state.passageId = got.passageId;
          state.mode = got.mode || 'practice';
          state.includeOrganizer = got.includeOrganizer !== false;
          state.includeReflect = !!got.includeReflect;
          state.title = got.title || '';
          state.form = got.form || 'Form A';
          if (got.customPassage) {
            state.customTitle = got.customPassage.title || '';
            state.customText = got.customPassage.text || '';
            state.customItemsText = got.customPassage.itemsText || '';
          }
          saveState();
          syncUi();
          setText('reopen-line', 'Loaded "' + (got.title || f.name) + '".');
        };
        reader.readAsText(f);
      });
    }
    if ($('reopen-close')) $('reopen-close').addEventListener('click', function () { show('reopen-note', false); });
    if ($('forget')) $('forget').addEventListener('click', function () {
      try { if (window.localStorage) window.localStorage.removeItem(STORE_KEY); } catch (_) {}
      setText('forget-said', 'Saved choices cleared.');
    });
  }

  if (bank && builder && loader) {
    loadSaved();
    var hashBanner = applyHash();
    syncUi();
    if (hashBanner) showHandoffBanner(hashBanner);
    bindEvents();
    consumeIncomingHandoff();
  }
})();
