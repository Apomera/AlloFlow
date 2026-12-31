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

  function ensureSrStatus() {
    var node = $('packets-sr-status') || $('comp-sr-status');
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

  var COMP_ZONE_CUES = { hilo: '[Hi-Lo]', ms: '[6-8]', hs: '[HS]' };
  var COMP_GENRE_CUES = { informational: '[Info]', literary: '[Lit]', argumentative: '[Arg]', paired_synthesis: '[Paired]' };

  function applyCvdPalette(on) {
    var active = !!on;
    if (doc && doc.documentElement) {
      if (active) doc.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
      else doc.documentElement.removeAttribute('data-cvd-palette');
    }
    var btn = $('comp-cvd-toggle');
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
    if ($('comp-cvd-toggle') || !doc) return $('comp-cvd-toggle');
    var host = $('zone-filters') || ($('reopen') && $('reopen').querySelector('.reopen-row')) || $('step-1');
    if (!host) return null;
    var btn = el('button', 'btn btn-small', state && state.cvdPalette ? 'Colorblind palette: On' : 'Colorblind palette');
    btn.type = 'button';
    btn.id = 'comp-cvd-toggle';
    btn.setAttribute('data-cvd-toggle', '1');
    btn.setAttribute('aria-pressed', state && state.cvdPalette ? 'true' : 'false');
    btn.addEventListener('click', toggleCvdPalette);
    host.appendChild(btn);
    applyCvdPalette(!!(state && state.cvdPalette));
    return btn;
  }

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
    useAudioShards: true,
    homeLanguages: [],
    stationMode: false,
    qrPublicKey: '',
    title: '',
    cvdPalette: false,
  };

  var step = 1;
  var built = null;
  var previewSession = null;
  var shardIndexCache = null;
  var shardClipsByPassage = Object.create(null);
  var shardVoiceByPassage = Object.create(null);
  var loadedAudioClips = null;
  var lastCustomAnalysis = null;
  var morphBankRequested = false;
  var drafts = null;
  var draftAudioSlots = Object.create(null);

  function isFollowupTab() {
    var ho = window.AlloPacketHandoff;
    return !!(ho && ho.followup && typeof ho.followup.isEditor === 'function' && ho.followup.isEditor());
  }

  function setupDrafts() {
    var helper = window.AlloPacketTeacherDrafts;
    if (!helper) return;
    var keys = 'zoneFilter genreFilter passageId customTitle customText customItemsText mode form allowReadAloudInCheck includeOrganizer includeReflect readAloud useAudioShards homeLanguages stationMode title';
    var example = helper.pick(state, keys);
    drafts = helper.mount({
      editor: 'comprehension', local: !isFollowupTab(),
      tabFields: 'customTitle customText customItemsText', tabLabel: 'the custom passage and questions',
      capture: function (media) {
        var data = helper.pick(state, keys);
        data.clips = [];
        if (!data.customText.trim() && data.useAudioShards) {
          var clips = shardClipsByPassage[data.passageId] || {};
          var slots = draftAudioSlots[data.passageId] || Object.keys(clips);
          slots.forEach(function (key, i) {
            data.clips.push({ key: key, ref: media.add('recording', 'Passage recording ' + (i + 1), clips[key]) });
          });
        }
        return data;
      },
      validate: function (data, media) {
        return helper.shape(data, Object.assign({ clips: [] }, example)) && !!bank.getPassage(data.passageId)
          && /^(practice|probe)$/.test(data.mode) && data.homeLanguages.every(function (s) { return typeof s === 'string'; })
          && data.clips.every(function (clip) {
            if (!helper.exact(clip, 'key ref') || !/^s_\d+_\d+$/.test(clip.key)) return false;
            media.get(clip.ref, 'recording');
            return true;
          });
      },
      apply: function (data, media, startup) {
        var clips = Object.create(null);
        data.clips.forEach(function (clip) {
          var uri = media.get(clip.ref, 'recording');
          if (uri) clips[clip.key] = uri;
        });
        state = helper.pick(data, keys);
        state.qrPublicKey = '';
        draftAudioSlots = Object.create(null);
        if (data.clips.length) draftAudioSlots[data.passageId] = data.clips.map(function (c) { return c.key; });
        loadedAudioClips = Object.keys(clips).length ? clips : null;
        if (loadedAudioClips) shardClipsByPassage[data.passageId] = loadedAudioClips;
        if (startup) return;
        built = null;
        $('f-batch-names').value = $('f-teacher-code').value = '';
        goStep(1);
        syncUi();
        if (state.useAudioShards && !state.customText.trim()) loadAudioShardForCurrentPassage();
      }
    });
  }

  function safeParse(raw) {
    try {
      return JSON.parse(raw, function (k, v) {
        return k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v;
      });
    } catch (_) { return null; }
  }

  function loadSaved() {
    if (isFollowupTab()) return;
    try {
      var raw = window.localStorage && window.localStorage.getItem(STORE_KEY);
      if (!raw) return;
      var obj = safeParse(raw);
      if (!obj || typeof obj !== 'object') return;
      if (typeof obj.zoneFilter === 'string' && /^(all|elem|elem_23|elem_45|hilo|ms|hs)$/.test(obj.zoneFilter)) state.zoneFilter = obj.zoneFilter;
      if (typeof obj.genreFilter === 'string' && /^(all|informational|literary|argumentative|paired_synthesis)$/.test(obj.genreFilter)) state.genreFilter = obj.genreFilter;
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
      if (typeof obj.useAudioShards === 'boolean') state.useAudioShards = obj.useAudioShards;
      if (Array.isArray(obj.homeLanguages)) state.homeLanguages = obj.homeLanguages.slice(0, 8);
      if (typeof obj.stationMode === 'boolean') state.stationMode = obj.stationMode;
      if (typeof obj.qrPublicKey === 'string') state.qrPublicKey = obj.qrPublicKey.slice(0, 120);
      if (typeof obj.title === 'string') state.title = obj.title.slice(0, 80);
      if (typeof obj.cvdPalette === 'boolean') state.cvdPalette = obj.cvdPalette;
    } catch (_) {}
  }

  function saveState() {
    if (drafts) return drafts.saveLocal();
    var prefs = Object.assign({}, state, { customTitle: '', customText: '', customItemsText: '' });
    try { if (window.localStorage) window.localStorage.setItem(STORE_KEY, JSON.stringify(prefs)); } catch (_) {}
  }

  var ZONE_LABELS = { elem: 'Elementary (2–5)', elem_23: 'Early Readers (2\u20133)', elem_45: 'Upper Elementary (4\u20135)', hilo: 'Accessible Hi-Lo', ms: 'Middle School (6\u20138)', hs: 'Grade-Level HS' };
  var GENRE_LABELS = { informational: 'Informational', literary: 'Literary', argumentative: 'Paired Arguments', paired_synthesis: 'Paired Texts' };

  function normalizeZone(rawZone, band) {
    var z = String(rawZone || '').trim().toLowerCase();
    if (z === 'elem' || z === 'elem_23' || z === 'elem_45' || z === 'hilo' || z === 'ms' || z === 'hs') return z;
    if (z === 'bridge') return 'hilo';
    if (z === 'builder') return 'ms';
    if (z === 'advanced') return 'hs';
    var b = String(band || '').trim().toLowerCase();
    if (b === 'reteach') return 'hilo';
    if (b === 'advance') return 'hs';
    if (b === 'parallel') return 'ms';
    return '';
  }

  var COMP_FROM_MAP = {
    console: { label: 'Class progress', href: 'packets-district-console.html' },
    'district-console': { label: 'Class progress', href: 'packets-district-console.html' },
    'week-planner': { label: 'Weekly Rotation Planner', href: 'packets-week-planner.html' },
    week: { label: 'Weekly Rotation Planner', href: 'packets-week-planner.html' },
    'lesson-block': { label: 'Small-Group Lesson Block', href: 'packets-lesson-block.html' },
    block: { label: 'Small-Group Lesson Block', href: 'packets-lesson-block.html' },
    results: { label: 'Add up results', href: 'packets-results.html' },
    progress: { label: 'My Reading & Math Progress', href: 'packets-my-progress.html' },
    alloflow: { label: 'AlloFlow', href: 'packets.html' }
  };

  function showHandoffBanner(message, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var text = String(message || '').trim();
    var fromKey = String(o.from || '').trim().toLowerCase();
    var fromCtx = fromKey && Object.prototype.hasOwnProperty.call(COMP_FROM_MAP, fromKey) ? COMP_FROM_MAP[fromKey] : null;
    var words = Array.isArray(o.words) ? o.words.filter(Boolean) : [];
    if (!text && !fromCtx && !words.length) return;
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
    banner.textContent = '';
    if (text) {
      banner.appendChild(el('p', '', text));
    }
    if (words.length) {
      var pillWrap = el('div', 'scaffolder-chips');
      pillWrap.id = 'handoff-words-strip';
      pillWrap.setAttribute('data-handoff-words', '1');
      pillWrap.setAttribute('role', 'region');
      pillWrap.setAttribute('aria-label', 'Carried focus words');
      var lbl = el('span', 'result-sub', 'Focus words: ');
      pillWrap.appendChild(lbl);
      words.forEach(function (w) {
        pillWrap.appendChild(el('span', 'scaffolder-chip', w));
      });
      banner.appendChild(pillWrap);
    }
    if (fromCtx) {
      var retRow = el('div', 'actions');
      var retLink = el('a', 'btn btn-small', 'Return to ' + fromCtx.label);
      retLink.setAttribute('href', fromCtx.href);
      retLink.setAttribute('data-return-context-link', fromKey);
      retRow.appendChild(retLink);
      banner.appendChild(retRow);
    }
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
    var handoff = window.AlloPacketHandoff;
    if (isFollowupTab() && handoff && handoff.followup && typeof handoff.followup.mount === 'function') {
      handoff.followup.mount(document, 'comprehension', function (draft) {
        return applyRecommendedDraft(draft, false);
      }, function (review, draft, accept) {
        var zone = normalizeZone(draft.zone, 'all');
        var genre = (draft.genre && /^(informational|literary|argumentative|paired_synthesis)$/.test(draft.genre)) ? draft.genre : 'all';
        var candidates = bank ? bank.filterPassages({ zone: zone, genre: genre }) : [];
        if (!candidates.length && bank) candidates = bank.filterPassages({ zone: 'all', genre: 'all' });
        var intro = document.createElement('p');
        intro.className = 'note';
        intro.textContent = 'Choose an unfamiliar passage that this learner has not seen yet, then confirm before loading this follow-up.';
        review.appendChild(intro);
        var label = document.createElement('label');
        label.textContent = 'Unfamiliar passage ';
        var select = document.createElement('select');
        select.setAttribute('data-followup-passage', '1');
        candidates.forEach(function (p) {
          var opt = document.createElement('option');
          opt.value = p.id;
          opt.textContent = p.title + (p.zone ? ' (' + p.zone + ')' : '');
          if (draft.passageId && p.id === draft.passageId) opt.selected = true;
          select.appendChild(opt);
        });
        label.appendChild(select);
        review.appendChild(label);
        var confirmBtn = document.createElement('button');
        confirmBtn.type = 'button';
        confirmBtn.className = 'btn btn-primary';
        confirmBtn.textContent = 'Confirm unfamiliar passage';
        confirmBtn.addEventListener('click', function () {
          var chosen = Object.assign({}, draft, { passageId: select.value || draft.passageId || '' });
          accept(chosen);
        });
        review.appendChild(confirmBtn);
      });
      return;
    }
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
    if (!raw || raw === 'import-draft' || raw === 'open-file') return null;
    if (raw === 'check-mode' || raw === 'practice-mode') {
      state.mode = raw === 'check-mode' ? 'probe' : 'practice';
      if (window.history && typeof window.history.replaceState === 'function' && window.location) {
        try { window.history.replaceState(null, '', window.location.pathname + (window.location.search || '')); } catch (_) {}
      }
      return null;
    }
    var params = Object.create(null);
    raw.split('&').forEach(function (pair) {
      var eq = pair.indexOf('=');
      if (eq > 0) {
        var k = pair.slice(0, eq).trim().toLowerCase();
        if (!k || k === '__proto__' || k === 'constructor' || k === 'prototype') return;
        try { params[k] = decodeURIComponent(pair.slice(eq + 1).replace(/\+/g, ' ')); } catch (_) {}
      }
    });
    var hasKnown = false;
    if (params.passage && bank && bank.getPassage(params.passage)) { state.passageId = params.passage; hasKnown = true; }
    var mappedZone = normalizeZone(params.zone, '');
    if (mappedZone) { state.zoneFilter = mappedZone; hasKnown = true; }
    var validGenre = params.genre && /^(informational|literary|argumentative|paired_synthesis)$/.test(params.genre) ? params.genre : '';
    if (validGenre) { state.genreFilter = validGenre; hasKnown = true; }
    if ((mappedZone || validGenre) && !params.passage && bank) {
      var list = bank.filterPassages({ zone: state.zoneFilter, genre: state.genreFilter });
      if (list && list.length) state.passageId = list[0].id;
    }
    if (typeof params.title === 'string' && params.title.trim()) { state.title = params.title.trim().slice(0, 80); hasKnown = true; }
    if (params.mode === 'probe' || params.mode === 'check') { state.mode = 'probe'; hasKnown = true; }
    if (params.mode === 'practice') { state.mode = 'practice'; hasKnown = true; }

    var carriedLearners = [];
    var learnersRaw = params.learners || params.learner || '';
    if (learnersRaw) {
      hasKnown = true;
      var seenL = Object.create(null);
      learnersRaw.split(/[\r\n,;]+/).forEach(function (tok) {
        var clean = String(tok || '').replace(/[^\w .-]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
        if (!clean || clean === 'SmallGroup' || seenL[clean.toLowerCase()] || carriedLearners.length >= MAX_STUDENTS) return;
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
        var cleanW = String(tok || '').replace(/[^A-Za-z0-9' -]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 48);
        if (!cleanW || seenW[cleanW.toLowerCase()] || carriedWords.length >= 16) return;
        seenW[cleanW.toLowerCase()] = true;
        carriedWords.push(cleanW);
      });
    }

    var fromKey = params.from ? String(params.from).trim().toLowerCase().slice(0, 40) : '';
    var fromCtx = fromKey && Object.prototype.hasOwnProperty.call(COMP_FROM_MAP, fromKey) ? COMP_FROM_MAP[fromKey] : null;
    if (fromKey) hasKnown = true;

    if (hasKnown && window.history && typeof window.history.replaceState === 'function' && window.location) {
      try {
        window.history.replaceState(null, '', window.location.pathname + (window.location.search || ''));
      } catch (_) {}
    }

    var msgParts = [];
    if (fromCtx) {
      msgParts.push('Launched from ' + fromCtx.label + (carriedLearners.length ? (' for ' + carriedLearners.join(', ')) : '') + '.');
    } else if (carriedLearners.length) {
      msgParts.push('Loaded code name' + (carriedLearners.length === 1 ? '' : 's') + ': ' + carriedLearners.join(', ') + '.');
    }
    if (mappedZone || validGenre) {
      var parts = [];
      if (mappedZone && ZONE_LABELS[mappedZone]) parts.push(ZONE_LABELS[mappedZone]);
      if (validGenre && GENRE_LABELS[validGenre]) parts.push(GENRE_LABELS[validGenre]);
      msgParts.push('Loaded recommended comprehension practice' + (fromCtx ? '' : ' from My Reading Progress') + ' (' + parts.join(' \u00b7 ') + ').');
    }
    if (msgParts.length || carriedWords.length || fromCtx) {
      return { text: msgParts.join(' '), from: fromKey, words: carriedWords, learners: carriedLearners };
    }
    return null;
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
    var zoneLabel = { elem_23: 'Early Readers (2\u20133)', elem_45: 'Upper Elementary (4\u20135)', hilo: 'Accessible Hi-Lo', ms: 'Middle School (6\u20138)', hs: 'Grade-Level HS' };
    var genreLabel = { informational: 'Informational', literary: 'Literary', argumentative: 'Paired Arguments', paired_synthesis: 'Paired Texts' };
    var orgLabel = { main_idea_web: 'Main Idea Web', cause_effect: 'Cause & Effect', plot_arc: 'Plot Arc', claim_counterclaim: 'Claim & Counterclaim', story_retell_swbst: 'Story Retell (SWBST)', compare_contrast: 'Compare & Contrast', sequence_flow: 'Sequence Flow' };
    var list = bank.filterPassages({ zone: state.zoneFilter, genre: state.genreFilter });
    list.forEach(function (p) {
      var card = el('button', 'template-card');
      card.type = 'button';
      card.setAttribute('aria-pressed', p.id === state.passageId && !usingCustom() ? 'true' : 'false');
      var meta = el('div', 'template-meta');
      var zTag = el('span', 'template-tag', (COMP_ZONE_CUES[p.zone] ? COMP_ZONE_CUES[p.zone] + ' ' : '') + (zoneLabel[p.zone] || p.zone));
      zTag.setAttribute('data-comp-zone-cue', String(p.zone || ''));
      meta.appendChild(zTag);
      var gTag = el('span', 'template-tag', (COMP_GENRE_CUES[p.genre] ? COMP_GENRE_CUES[p.genre] + ' ' : '') + (genreLabel[p.genre] || p.genre));
      gTag.setAttribute('data-comp-genre-cue', String(p.genre || ''));
      meta.appendChild(gTag);
      if (p.organizer && p.organizer.kind) {
        var oTag = el('span', 'template-tag', '[ORG] ' + (orgLabel[p.organizer.kind] || 'Graphic Organizer'));
        oTag.setAttribute('data-comp-org-cue', String(p.organizer.kind));
        meta.appendChild(oTag);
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
        announce('Selected passage: ' + p.title + '.');
        if (state.useAudioShards) loadAudioShardForCurrentPassage();
      });
      host.appendChild(card);
    });
  }

  function ensureMorphBankLoaded() {
    if (window.AlloMorphologyBank || morphBankRequested) return;
    morphBankRequested = true;
    loadScriptOnce('packets_morphology_bank.js').then(function () {
      if (state.customText.trim()) syncCustomStatus();
      if (step === 2) renderQuestionPreview();
    }).catch(function () {});
  }

  function appendCustomLine(line) {
    var cur = String(state.customItemsText || '').trim();
    state.customItemsText = cur ? (cur + '\n' + line) : line;
    if ($('f-custom-items')) $('f-custom-items').value = state.customItemsText;
    saveState();
    syncCustomStatus();
    renderPassages();
  }

  function syncCustomStatus() {
    if (!state.customText.trim()) {
      lastCustomAnalysis = null;
      setText('custom-now', 'Using library passage');
      setText('custom-status', '');
      show('custom-scaffolder', false);
      return;
    }
    ensureMorphBankLoaded();
    var analysis = typeof builder.analyzeCustomPassage === 'function'
      ? builder.analyzeCustomPassage(state.customText, { morphBank: window.AlloMorphologyBank || null })
      : null;
    lastCustomAnalysis = analysis;
    var paras = analysis ? analysis.paragraphs : builder.splitPassage(state.customText);
    var items = builder.parseCustomItems(state.customItemsText, paras);
    setText('custom-now', items.length ? ('Custom (' + items.length + ' items)') : 'Custom text (add questions)');
    setText('custom-status', paras.length + ' paragraph' + (paras.length === 1 ? '' : 's') + ' \u00b7 ' + items.length + ' valid question' + (items.length === 1 ? '' : 's') + ' ready.');

    if (analysis && $('custom-scaffolder')) {
      show('custom-scaffolder', true);
      setText('custom-stats',
        analysis.paragraphCount + ' paragraph' + (analysis.paragraphCount === 1 ? '' : 's') +
        ' \u00b7 ' + analysis.sentenceCount + ' sentence' + (analysis.sentenceCount === 1 ? '' : 's') +
        ' \u00b7 ' + analysis.wordCount + ' words (avg ' + analysis.avgSentenceWords + ' words/sentence \u00b7 ~' + analysis.readTimeMin + ' min read)'
      );
      var vocabHost = $('custom-vocab-list');
      if (vocabHost) {
        vocabHost.textContent = '';
        if (!analysis.complexWords.length) {
          vocabHost.appendChild(el('span', 'result-sub', 'No multisyllabic Tier 3 words detected yet. Paste a full classroom paragraph to extract word parts.'));
        } else {
          analysis.complexWords.forEach(function (cw) {
            var chip = el('span', 'scaffolder-chip', cw.word + ' (' + cw.partsExpr + ')');
            chip.title = cw.meaning;
            vocabHost.appendChild(chip);
          });
        }
      }
      show('btn-send-morph', analysis.complexWords.length > 0);
      show('btn-tier1-bundle', analysis.sentenceCount > 0);
      setText('tier1-bundle-status', '');
      var evSel = $('f-ev-pick');
      if (evSel) {
        var prevVal = evSel.value;
        evSel.textContent = '';
        paras.forEach(function (sents, pi) {
          sents.forEach(function (sText, si) {
            var opt = doc.createElement('option');
            opt.value = (pi + 1) + ':' + (si + 1);
            var preview = String(sText || '').trim();
            if (preview.length > 82) preview = preview.slice(0, 79) + '\u2026';
            opt.textContent = '[P' + (pi + 1) + ' S' + (si + 1) + '] ' + preview;
            evSel.appendChild(opt);
          });
        });
        if (prevVal && Array.prototype.some.call(evSel.options, function (o) { return o.value === prevVal; })) {
          evSel.value = prevVal;
        }
      }
    }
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
      var cueEl = el('p', 'q-preview-cue', '[EV] Look Back target: Paragraph ' + ((it.evidenceParagraph || 0) + 1) + ' \u2014 ' + (it.strategyCue || ''));
      cueEl.setAttribute('data-comp-ev-cue', String((it.evidenceParagraph || 0) + 1));
      li.appendChild(cueEl);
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

  var audioPreviewBound = false;
  function syncAudioPreviewUi(clips, missingPassageTitle) {
    var row = $('audio-shard-preview-row');
    var btn = $('btn-try-audio-shard');
    var player = $('audio-shard-player');
    if (btn && !audioPreviewBound) {
      audioPreviewBound = true;
      btn.addEventListener('click', function () {
        var active = loadedAudioClips;
        var keys = active ? Object.keys(active) : [];
        if (!keys.length) {
          setText('audio-shards-status', 'No included recording is loaded for this passage. Use built-in device read-aloud, read aloud together, or print the passage.');
          return;
        }
        var sampleUri = active[keys[0]];
        if (!player || !sampleUri) return;
        player.hidden = false;
        player.src = sampleUri;
        try {
          var playRes = player.play();
          if (playRes && typeof playRes.catch === 'function') {
            playRes.catch(function () {
              setText('audio-shards-status', 'Could not play the sample recording automatically. Use the audio controls below, built-in device read-aloud, or read aloud together.');
            });
          } else {
            setText('audio-shards-status', 'Playing sample clip 1 of ' + keys.length + '.');
          }
        } catch (_) {
          setText('audio-shards-status', 'This device could not play the sample recording. Use built-in device read-aloud, read aloud together, or Print packet.');
        }
      });
    }
    var hasClips = !!(clips && Object.keys(clips).length);
    if (row) row.hidden = !hasClips;
    if (player && !hasClips) {
      try { player.pause(); } catch (_) {}
      player.hidden = true;
    }
    if (!hasClips && missingPassageTitle) {
      var hasDeviceVoice = false;
      try {
        hasDeviceVoice = !!(window.speechSynthesis && typeof window.speechSynthesis.getVoices === 'function' && window.speechSynthesis.getVoices().length > 0);
      } catch (_) {}
      var alt = hasDeviceVoice
        ? 'Built-in device read-aloud is available as a fallback, or you can read aloud together / print the passage.'
        : 'No pre-recorded audio or device speech voice was detected. Read the passage aloud together or use Print packet.';
      setText('audio-shards-status', 'Read-aloud recording for "' + missingPassageTitle + '" is not included on this device. ' + alt);
    }
  }

  function loadAudioShardForCurrentPassage() {
    if (!state.useAudioShards) {
      loadedAudioClips = null;
      syncAudioPreviewUi(null, '');
      setText('audio-shards-status', 'Using built-in device read-aloud.');
      return Promise.resolve(null);
    }
    if (state.customText.trim()) {
      loadedAudioClips = null;
      syncAudioPreviewUi(null, '');
      setText('audio-shards-status', 'Using built-in device read-aloud for custom passages.');
      return Promise.resolve(null);
    }
    var pid = state.passageId;
    var pObj = bank && typeof bank.getPassage === 'function' ? bank.getPassage(pid) : null;
    var pTitle = (pObj && pObj.title) ? String(pObj.title) : (pid || 'this passage');
    if (shardClipsByPassage[pid]) {
      loadedAudioClips = shardClipsByPassage[pid];
      var cachedCount = Object.keys(loadedAudioClips).length;
      var cachedVoice = shardVoiceByPassage[pid] ? (' \u00b7 ' + shardVoiceByPassage[pid]) : '';
      setText('audio-shards-status', 'Pre-recorded audio shard ready (' + cachedCount + ' sentence clips' + cachedVoice + ').');
      syncAudioPreviewUi(loadedAudioClips, '');
      if (step === 3) buildPacket();
      return Promise.resolve(loadedAudioClips);
    }
    if (typeof window.fetch !== 'function') {
      loadedAudioClips = null;
      syncAudioPreviewUi(null, pTitle);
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
        syncAudioPreviewUi(null, pTitle);
        return null;
      }
      return window.fetch('packets_comp_audio_shards/' + entry.file).then(function (r2) {
        if (!r2 || !r2.ok) throw new Error('Shard missing');
        return r2.json();
      }).then(function (shard) {
        var clips = shard && shard.clips && typeof shard.clips === 'object' ? shard.clips : null;
        if (!clips || !Object.keys(clips).length) {
          loadedAudioClips = null;
          syncAudioPreviewUi(null, pTitle);
          return null;
        }
        shardClipsByPassage[pid] = clips;
        if (shard && shard.voice) shardVoiceByPassage[pid] = String(shard.voice);
        if (state.passageId === pid && state.useAudioShards && !state.customText.trim()) {
          loadedAudioClips = clips;
          var voiceMeta = shard && shard.voice ? (' \u00b7 ' + shard.voice) : '';
          setText('audio-shards-status', 'Pre-recorded audio shard ready (' + Object.keys(clips).length + ' sentence clips' + voiceMeta + ').');
          syncAudioPreviewUi(clips, '');
          if (step === 3) buildPacket();
        }
        return clips;
      });
    }).catch(function () {
      loadedAudioClips = null;
      syncAudioPreviewUi(null, pTitle);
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
      morphBank: window.AlloMorphologyBank || undefined,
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
      sentenceAudio: state.useAudioShards && !state.customText.trim() ? shardClipsByPassage[state.passageId] : undefined,
      homeLanguages: state.homeLanguages.length ? state.homeLanguages.slice() : undefined,
      stationMode: state.stationMode,
      qrPublicKey: state.qrPublicKey.trim() || undefined,
      title: state.title.trim() || undefined,
      learner: overrideLearner != null ? overrideLearner : singleBatchName(),
    };
    return opts;
  }

  // The editor builds prompts for a teacher worksheet. The DOCX renderer
  // expects paragraph strings and typed questions. Keep only the passage and
  // questions in student editions, and never copy answer or rubric fields.
  function readingWorksheet(model, student) {
    var passage = model.sections[0];
    var paragraphs = passage.items.map(function (item) { return item.prompt; });
    var sections = [{
      type: 'lines', heading: passage.heading, directions: passage.directions,
      items: paragraphs, writeLines: 1,
    }];
    model.sections.slice(1, student ? 2 : undefined).forEach(function (section) {
      sections.push({
        type: 'questions', heading: section.heading, directions: section.directions,
        items: section.items.map(function (item) {
          var parts = item.prompt.replace(/^\d+\.\s+/, '').split(/\n\s+[A-Z]\)\s+/);
          var prompt = parts.shift()
            .replace('[Text Evidence (Click a Sentence)]', '[Text Evidence]')
            .replace('[Text Evidence] Click the sentence', '[Text Evidence] Find the sentence')
            .replace('Write the paragraph number and sentence that proves your answer:', 'Give the paragraph number and quote the sentence.')
            .replace(/_{3,}/g, '').trim();
          var q = { prompt: prompt, choices: parts };
          if (!student) q.answer = item.answer;
          return q;
        })
      });
    });
    return { title: model.title, subtitle: model.subtitle, sections: sections, answerKeyOn: !student };
  }

  function saveWorksheet(format) {
    var status = $('worksheet-status');
    if (!status || status.getAttribute('aria-busy') === 'true') return;
    var student = format !== 'teacher';
    var large = format === 'large';
    status.setAttribute('aria-busy', 'true');
    status.textContent = 'Preparing the worksheet…';
    var ready = window.AlloPacketDocx ? Promise.resolve() : loadScriptOnce('packets_docx.js');
    ready.then(function () {
      var api = window.AlloPacketDocx;
      if (!api) throw new Error('The worksheet tools did not load. Try opening this page again.');
      var data = readingWorksheet(builder.buildDocxModel(currentBuildOptions('')), student);
      var filename = large ? 'reading-large-print.docx' : 'reading-braille-prep.docx';
      var started;
      if (format === 'text') {
        var passage = data.sections[0];
        passage.text = passage.items.join('\n\n');
        delete passage.items;
        filename = 'reading-braille-prep.txt';
        started = api.downloadText(api.exportBraillePrepText(data), filename, window, doc);
      } else {
        var options = student ? { density: large ? 'largePrintAPH' : 'braillePrep', hideHeaderFields: !large, filename: filename } : {};
        var result = api.buildGeneralHandoutDocx(data, options);
        filename = result.filename;
        started = api.downloadDocx(result, window, doc);
      }
      if (!started) throw new Error('This browser could not start the download. Try another browser.');
      status.textContent = 'Download started for ' + filename + '.';
    }).catch(function (err) {
      status.textContent = 'Could not make the worksheet. ' + String((err && err.message) || err);
    }).then(function () {
      status.removeAttribute('aria-busy');
    });
  }

  function buildPacket() {
    setText('worksheet-status', '');
    built = null;
    show('build-problem', false);
    show('summary', false);
    show('save', false);
    show('try', false);
    try {
      var optsNow = currentBuildOptions();
      var wantCog = optsNow.mode !== 'probe' && Array.isArray(optsNow.homeLanguages) && optsNow.homeLanguages.some(function (c) {
        var base = String(c || '').toLowerCase().split(/[-_]/)[0];
        return base === 'es' || base === 'fr' || base === 'pt';
      });
      if (wantCog && !window.AlloPacketCognateBridge) {
        loadScriptOnce('packets_cognate_bridge.js').then(function () { buildPacket(); }, function () {});
      }
      if (window.AlloPacketCognateBridge) optsNow.cognateBridge = window.AlloPacketCognateBridge;
      var res = builder.buildHtml(optsNow);
      built = { html: res.html, fileName: res.fileName, itemCount: res.itemCount };
      if ($('f-title') && !$('f-title').value.trim()) $('f-title').value = res.lesson.title;
      var bytes = new Blob([res.html], { type: 'text/html' }).size;
      var clipCount = (state.useAudioShards && loadedAudioClips) ? Object.keys(loadedAudioClips).length : 0;
      setText('summary-facts', res.itemCount + ' items \u00b7 ' + (state.mode === 'probe' ? 'Check mode' : 'Practice mode (Look Back on)') + (clipCount ? (' \u00b7 ' + clipCount + ' recorded clips') : '') + ' \u00b7 ' + fileSize(bytes));
      announce('Built ' + res.fileName + ' (' + res.itemCount + ' items, ' + fileSize(bytes) + ').');
      show('summary', true);
      show('save', true);
      show('try', true);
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
    step = n;
    [1, 2, 3].forEach(function (i) {
      show('step-' + i, i === n);
      var tab = doc.querySelector('.step-tab[data-go="' + i + '"]');
      if (tab) {
        if (i === n) tab.setAttribute('aria-current', 'step');
        else tab.removeAttribute('aria-current');
      }
    });
    if (n === 2) {
      renderQuestionPreview();
      if (state.useAudioShards) loadAudioShardForCurrentPassage();
    }
    if (n === 3) {
      if (state.useAudioShards && !usingCustom() && !shardClipsByPassage[state.passageId]) {
        loadAudioShardForCurrentPassage();
      }
      buildPacket();
    }
    var h = $('step-' + n + '-title');
    if (h) {
      if (typeof h.focus === 'function') h.focus();
      scrollIntoViewRespectingMotion(h, { behavior: 'smooth', block: 'nearest' });
    }
  }

  function syncUi() {
    Array.prototype.forEach.call(doc.querySelectorAll('#zone-filters button[data-zone]'), function (b) {
      b.setAttribute('aria-pressed', (b.getAttribute('data-zone') || 'all') === state.zoneFilter ? 'true' : 'false');
    });
    Array.prototype.forEach.call(doc.querySelectorAll('#genre-filters button[data-genre]'), function (b) {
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
    Array.prototype.forEach.call(doc.querySelectorAll('#zone-filters button[data-zone]'), function (btn) {
      btn.addEventListener('click', function () {
        state.zoneFilter = btn.getAttribute('data-zone') || 'all';
        saveState();
        Array.prototype.forEach.call(doc.querySelectorAll('#zone-filters button[data-zone]'), function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
        renderPassages();
        announce('Filtered reading level: ' + (btn.textContent || state.zoneFilter) + '.');
      });
    });
    Array.prototype.forEach.call(doc.querySelectorAll('#genre-filters button[data-genre]'), function (btn) {
      btn.addEventListener('click', function () {
        state.genreFilter = btn.getAttribute('data-genre') || 'all';
        saveState();
        Array.prototype.forEach.call(doc.querySelectorAll('#genre-filters button[data-genre]'), function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
        renderPassages();
        announce('Filtered genre: ' + (btn.textContent || state.genreFilter) + '.');
      });
    });

    if ($('f-custom-title')) $('f-custom-title').addEventListener('input', function () { state.customTitle = $('f-custom-title').value.slice(0, 80); saveState(); });
    if ($('f-custom-text')) $('f-custom-text').addEventListener('input', function () { state.customText = $('f-custom-text').value.slice(0, 6000); saveState(); syncCustomStatus(); renderPassages(); });
    if ($('f-custom-items')) $('f-custom-items').addEventListener('input', function () { state.customItemsText = $('f-custom-items').value; saveState(); syncCustomStatus(); renderPassages(); });

    if ($('btn-draft-3')) $('btn-draft-3').addEventListener('click', function () {
      if (!lastCustomAnalysis || !lastCustomAnalysis.starterTemplates.length) return;
      appendCustomLine(lastCustomAnalysis.starterTemplates.join('\n'));
    });
    if ($('btn-add-mc')) $('btn-add-mc').addEventListener('click', function () {
      var pCount = (lastCustomAnalysis && lastCustomAnalysis.paragraphCount) || 1;
      appendCustomLine('MC | Inference & Analysis | What main conclusion is best supported by Paragraph ' + pCount + '? | Accurate conclusion grounded in the text | Overstatement beyond the passage | Contradicts a stated fact | Minor detail not connected to the claim | ' + pCount + ' | Look back at Paragraph ' + pCount + ' for key evidence.');
    });
    if ($('btn-add-vocab')) $('btn-add-vocab').addEventListener('click', function () {
      var cw = lastCustomAnalysis && lastCustomAnalysis.complexWords && lastCustomAnalysis.complexWords[0];
      if (cw) {
        appendCustomLine('MC | Academic Vocabulary | Using word parts (' + cw.partsExpr + ') and Paragraph ' + (cw.paragraphIndex + 1) + ', what does "' + cw.word + '" mean? | ' + cw.meaning + ' | The opposite meaning | An unrelated everyday object | A personal opinion | ' + (cw.paragraphIndex + 1) + ' | Peel "' + cw.word + '" into ' + cw.partsExpr + ' and re-read Paragraph ' + (cw.paragraphIndex + 1) + '.');
      } else {
        appendCustomLine('MC | Academic Vocabulary | Based on context clues in Paragraph 1, what does the key term mean? | Context-supported meaning | Opposite meaning | Unrelated detail | Literal guess | 1 | Re-read the sentence before and after the key word in Paragraph 1.');
      }
    });
    if ($('btn-add-ev')) $('btn-add-ev').addEventListener('click', function () {
      var val = String(($('f-ev-pick') && $('f-ev-pick').value) || '1:1');
      var parts = val.split(':');
      var pNum = Math.max(1, parseInt(parts[0], 10) || 1);
      var sNum = Math.max(1, parseInt(parts[1], 10) || 1);
      appendCustomLine('EV | Click the sentence in Paragraph ' + pNum + ' that best proves the author\'s point. | ' + pNum + ' | ' + sNum + ' | Re-read Paragraph ' + pNum + ' carefully to spot direct evidence.');
    });
    if ($('btn-tier1-bundle')) $('btn-tier1-bundle').addEventListener('click', function () {
      if (!state.customText.trim() || !window.AlloPacketZip) return;
      var btn = $('btn-tier1-bundle');
      btn.disabled = true;
      setText('tier1-bundle-status', 'Assembling 3-Strand Tier 1 Bundle (.zip)...');
      Promise.all([
        loadScriptOnce('packets_morphology_bank.js'),
        loadScriptOnce('packet_morphology_builder.js'),
        loadScriptOnce('packets_grammar_bank.js'),
        loadScriptOnce('packet_grammar_builder.js'),
        loadScriptOnce('packets_docx.js'),
      ]).then(function () {
        var mBank = window.AlloMorphologyBank;
        var mBuilder = window.AlloPacketMorphology;
        var gBank = window.AlloGrammarBank;
        var gBuilder = window.AlloPacketGrammar;
        var analysis = builder.analyzeCustomPassage(state.customText, { morphBank: mBank || null });
        lastCustomAnalysis = analysis;
        var baseTitle = (state.customTitle.trim() || 'Tier 1 Classroom Reading').slice(0, 64);
        var baseSlug = baseTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 36) || 'tier1-reading';
        var itemsText = state.customItemsText.trim() || (analysis.starterTemplates || []).join('\n');
        var compRes = builder.buildHtml({
          bank: bank,
          morphBank: mBank || null,
          loader: loader,
          customPassage: { title: baseTitle, text: state.customText, itemsText: itemsText },
          mode: 'practice',
          includeReflect: true,
          readAloud: state.readAloud,
          homeLanguages: state.homeLanguages,
          stationMode: state.stationMode,
          qrPublicKey: state.qrPublicKey,
          title: (baseTitle + ' — Comprehension').slice(0, 80),
        });
        var zip = window.AlloPacketZip.create();
        zip.add('01_' + baseSlug + '_comprehension.html', compRes.html);

        var morphLines = (analysis.complexWords || []).slice(0, 12).map(function (cw) {
          return cw.partsExpr + ' | ' + cw.meaning + ' | ' + (cw.sentence || ('Use ' + cw.word + ' in an academic sentence.'));
        }).join('\n');
        var morphBuilt = null;
        if (mBank && mBuilder) {
          var mOpts = {
            bank: mBank,
            loader: loader,
            mode: 'practice',
            readAloud: state.readAloud,
            homeLanguages: state.homeLanguages,
            stationMode: state.stationMode,
            qrPublicKey: state.qrPublicKey,
            title: (baseTitle + ' — Word Study').slice(0, 80),
          };
          if (morphLines && analysis.complexWords.length >= 2) mOpts.customText = morphLines;
          else mOpts.setId = (mBank.WORD_SETS && mBank.WORD_SETS[0] && mBank.WORD_SETS[0].id) || 'morph_z1_vccv';
          morphBuilt = mBuilder.buildHtml(mOpts);
          zip.add('02_' + baseSlug + '_morphology.html', morphBuilt.html);
        }

        var gramAnalysis = gBuilder && typeof gBuilder.analyzeCustomGrammarText === 'function'
          ? gBuilder.analyzeCustomGrammarText(state.customText)
          : null;
        var gramBuilt = null;
        if (gBank && gBuilder) {
          var gLines = gramAnalysis && gramAnalysis.starterLines && gramAnalysis.starterLines.length
            ? gramAnalysis.starterLines.join('\n')
            : '';
          var gOpts = {
            bank: gBank,
            loader: loader,
            mode: 'practice',
            readAloud: state.readAloud,
            homeLanguages: state.homeLanguages,
            stationMode: state.stationMode,
            qrPublicKey: state.qrPublicKey,
            title: (baseTitle + ' — Grammar & Syntax').slice(0, 80),
          };
          if (gLines) gOpts.customText = gLines;
          else gOpts.unitId = (gBank.UNITS && gBank.UNITS[0] && gBank.UNITS[0].id) || 'gram_z1_complete';
          gramBuilt = gBuilder.buildHtml(gOpts);
          zip.add('03_' + baseSlug + '_grammar.html', gramBuilt.html);
        }

        var includedDocx = false;
        if (window.AlloPacketDocx && typeof window.AlloPacketDocx.buildGeneralHandoutDocx === 'function' && typeof builder.buildDocxModel === 'function') {
          try {
            var dModel = builder.buildDocxModel({
              bank: bank,
              morphBank: mBank || null,
              customPassage: { title: baseTitle, text: state.customText, itemsText: itemsText },
              includeReflect: true,
              title: (baseTitle + ' \u2014 Guided Reading Worksheet').slice(0, 80),
            });
            var dRes = window.AlloPacketDocx.buildGeneralHandoutDocx(readingWorksheet(dModel, false));
            var dParts = dRes && Array.isArray(dRes.parts) ? dRes.parts : (dRes && dRes.bytes ? [dRes.bytes] : []);
            var totalLen = dParts.reduce(function (acc, p) { return acc + (p ? p.byteLength || p.length || 0 : 0); }, 0);
            if (totalLen > 0) {
              var merged = new Uint8Array(totalLen);
              var off = 0;
              dParts.forEach(function (p) {
                var u8 = p instanceof Uint8Array ? p : new Uint8Array(p);
                merged.set(u8, off);
                off += u8.byteLength;
              });
              zip.add('04_' + baseSlug + '_worksheet.docx', merged);
              includedDocx = true;
            }
          } catch (_) {}
        }

        var guide = [
          'ALLOFLOW PACKETS — 3-STRAND TIER 1 LESSON BUNDLE',
          'Title: ' + baseTitle,
          'Passage metrics: ' + analysis.paragraphCount + ' paragraphs, ' + analysis.sentenceCount + ' sentences, ' + analysis.wordCount + ' words (~' + analysis.readTimeMin + ' min read)',
          '',
          'FILES INCLUDED (ALL 100% OFFLINE, ZERO ACCOUNTS, ZERO AI):',
          '1. 01_' + baseSlug + '_comprehension.html — Guided Comprehension (Active Reading, Tap-to-Define Word Parts, CER Click-to-Cite)',
          '2. 02_' + baseSlug + '_morphology.html — Word Study & Morphology (' + (analysis.complexWords.length >= 2 ? (analysis.complexWords.length + ' Tier 3 words from this passage') : 'Foundational Bridge prefix/syllable set') + ')',
          '3. 03_' + baseSlug + '_grammar.html — Grammar & Academic Syntax (' + (gramAnalysis && gramAnalysis.findings.length ? (gramAnalysis.findings.length + ' revision targets from this text') : 'Core sentence-clarity items') + ')',
        ];
        if (includedDocx) {
          guide.push('4. 04_' + baseSlug + '_worksheet.docx — Printable Guided Reading & Word-Parts Paper Worksheet + Answer Key');
        }
        guide.push('');
        guide.push('TIER 3 ACADEMIC VOCABULARY KEY:');
        if (analysis.complexWords.length) {
          analysis.complexWords.forEach(function (cw, i) {
            guide.push('  ' + (i + 1) + '. ' + cw.word + ' (' + cw.partsExpr + ') — ' + cw.meaning);
          });
        } else {
          guide.push('  No multisyllabic words extracted; preview domain terms orally before reading.');
        }
        guide.push('');
        guide.push('TEACHER ORAL DISCUSSION PROMPTS (WWC ADOLESCENT LITERACY):');
        guide.push('  - Pre-read: Model peeling 2 Tier 3 words above before students read independently.');
        guide.push('  - Evidence check: Ask students which sentence they highlighted as [EV] and why it supports the central idea.');
        guide.push('  - Written synthesis: Have pairs read their CER responses aloud and check for a clear reasoning link.');
        zip.add('00_' + baseSlug + '_teacher_guide.txt', guide.join('\r\n') + '\r\n');

        var zipBytes = zip.finish();
        triggerDownload(baseSlug + '__3-strand-tier1-bundle.zip', zipBytes, 'application/zip');
        setText('tier1-bundle-status', 'Downloaded 3-Strand Tier 1 Bundle (.zip): Comprehension, Morphology, Grammar' + (includedDocx ? ', Printable .docx Worksheet' : '') + ', and Teacher Guide.');
      }).catch(function (err) {
        setText('tier1-bundle-status', 'Could not assemble bundle: ' + ((err && err.message) || 'reload and try again.'));
      }).finally(function () {
        btn.disabled = false;
      });
    });

    var TIER1_DEMO_PRESETS = {
      biology: {
        title: 'Photosynthesis and Coastal Kelp Forests',
        text: 'Underwater kelp forests depend on photosynthesis to convert sunlight into chemical energy along cool coastal shelves. Because clear surface water allows light to penetrate deeply, giant kelp fronds can grow more than thirty centimeters in a single day.\n\nHowever, rising ocean temperatures and agricultural runoff frequently reduce water clarity and disrupt marine ecosystems. Scientists monitor underwater transparency and nutrient concentration so coastal communities can coordinate habitat restoration before kelp populations decline.',
      },
      us_history: {
        title: 'Transcontinental Railroads and Industrial Transformation',
        text: 'During the nineteenth century, the transcontinental railroad accelerated industrialization and reshaped transportation across western territories. Engineers and immigrant crews constructed bridges, tunnels, and telegraph infrastructure that connected distant agricultural regions to coastal manufacturing centers.\n\nHowever, rapid expansion also created economic displacement and disrupted indigenous communities across the plains. Historians analyze federal legislation, shipping contracts, and population records to evaluate how national infrastructure transformed regional independence and long-term conservation.',
      },
      civics: {
        title: 'Constitutional Checks and Municipal Budget Transparency',
        text: 'Under constitutional systems, separation of powers prevents any single branch from exercising unchecked authority over public legislation. Elected representatives debate fiscal priorities while independent courts review whether municipal regulations remain consistent with legal jurisdiction.\n\nWhen local councils publish transparent budget documentation before public hearings, community participation increases measurably. Civic researchers observe that accessible financial accountability strengthens public confidence and encourages constructive compromise during annual infrastructure debates.',
      },
      health: {
        title: 'Cardiovascular Health and Adolescent Sleep Recovery',
        text: 'Clinical sleep researchers demonstrate that consistent overnight rest regulates cardiovascular recovery, immune defense, and daytime concentration. During deep sleep cycles, brain networks consolidate complex academic information while hormone systems stabilize energy metabolism.\n\nIn contrast, chronic sleep deprivation impairs reaction speed, increases dehydration risk during athletic training, and weakens emotional regulation. Preventive health educators recommend structured evening routines and reduced screen illumination so adolescents protect long-term physical resilience.',
      },
    };
    Array.prototype.forEach.call(doc.querySelectorAll('[data-tier1-sample]'), function (btn) {
      btn.addEventListener('click', function () {
        var key = String(btn.getAttribute('data-tier1-sample') || 'biology');
        var preset = TIER1_DEMO_PRESETS[key] || TIER1_DEMO_PRESETS.biology;
        state.customTitle = preset.title;
        state.customText = preset.text;
        if ($('f-custom-title')) $('f-custom-title').value = preset.title;
        if ($('f-custom-text')) $('f-custom-text').value = preset.text;
        syncCustomStatus();
        saveState();
        if ($('f-custom-text') && typeof $('f-custom-text').focus === 'function') {
          try { $('f-custom-text').focus(); } catch (_) {}
        }
      });
    });

    if ($('btn-send-morph')) $('btn-send-morph').addEventListener('click', function () {
      if (!lastCustomAnalysis || !lastCustomAnalysis.complexWords.length) return;
      var lines = lastCustomAnalysis.complexWords.slice(0, 12).map(function (cw) {
        return cw.partsExpr + ' | ' + cw.meaning + ' | ' + (cw.sentence || ('Use ' + cw.word + ' in an academic sentence.'));
      });
      var titleStr = (state.customTitle.trim() ? (state.customTitle.trim() + ' — Word Study') : 'Tier 1 Reading Word Study').slice(0, 80);
      var handoff = window.AlloPacketHandoff;
      if (handoff && typeof handoff.redirectDraft === 'function') {
        handoff.redirectDraft({
          kind: 'morphology',
          source: 'comprehension_custom',
          title: titleStr,
          words: lines,
        }, 'packets-morphology.html');
      } else {
        window.location.href = 'packets-morphology.html#words=' + encodeURIComponent(lastCustomAnalysis.complexWords.slice(0, 12).map(function (c) { return c.word; }).join(',')) + '&title=' + encodeURIComponent(titleStr);
      }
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
    if ($('f-ra-check')) $('f-ra-check').addEventListener('change', function () { state.allowReadAloudInCheck = $('f-ra-check').checked; saveState(); });
    if ($('f-include-organizer')) $('f-include-organizer').addEventListener('change', function () { state.includeOrganizer = $('f-include-organizer').checked; saveState(); renderQuestionPreview(); });
    if ($('f-include-reflect')) $('f-include-reflect').addEventListener('change', function () { state.includeReflect = $('f-include-reflect').checked; saveState(); });
    if ($('f-read-aloud')) $('f-read-aloud').addEventListener('change', function () { state.readAloud = $('f-read-aloud').checked; saveState(); });
    if ($('f-use-audio-shards')) $('f-use-audio-shards').addEventListener('change', function () {
      state.useAudioShards = $('f-use-audio-shards').checked;
      saveState();
      loadAudioShardForCurrentPassage();
    });
    if ($('f-station-mode')) $('f-station-mode').addEventListener('change', function () { state.stationMode = $('f-station-mode').checked; saveState(); syncSupportsSummary(); });
    if ($('f-qr-key')) $('f-qr-key').addEventListener('input', function () { state.qrPublicKey = $('f-qr-key').value.slice(0, 120); saveState(); syncSupportsSummary(); });
    if ($('f-title')) $('f-title').addEventListener('input', function () { state.title = $('f-title').value.slice(0, 80); saveState(); });
    if ($('f-title')) $('f-title').addEventListener('change', function () { state.title = $('f-title').value.slice(0, 80); saveState(); if (step === 3) buildPacket(); });

    var stepTabs = doc.querySelectorAll('.step-tab');
    Array.prototype.forEach.call(stepTabs, function (tab, idx) {
      tab.addEventListener('click', function () {
        var target = Number(tab.getAttribute('data-go')) || 1;
        if (target > 1 && state.customText.trim() && !usingCustom()) {
          setText('step-1-problem', 'Add at least one valid custom question line below your custom passage, or clear the custom passage to use a library passage.');
          return;
        }
        setText('step-1-problem', '');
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

    ['zone-filters', 'genre-filters'].forEach(function (barId) {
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
        var customFold = $('custom-passage-fold');
        if (customFold && customFold.open && doc.activeElement && customFold.contains(doc.activeElement)) {
          ev.preventDefault();
          customFold.open = false;
          var sum = customFold.querySelector('summary');
          if (sum && typeof sum.focus === 'function') sum.focus();
          announce('Collapsed custom passage section.');
        }
        return;
      }
      if ((ev.key === 'c' || ev.key === 'C') && !isEditableTarget(ev.target)) {
        ev.preventDefault();
        toggleCvdPalette();
      }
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

    if ($('download-docx')) $('download-docx').addEventListener('click', function () { saveWorksheet('teacher'); });
    Array.prototype.forEach.call(doc.querySelectorAll('[data-reading-copy]'), function (button) {
      button.addEventListener('click', function () { saveWorksheet(button.getAttribute('data-reading-copy')); });
    });

    if ($('btn-k5-unit-bundle')) $('btn-k5-unit-bundle').addEventListener('click', function () {
      var btn = $('btn-k5-unit-bundle');
      btn.disabled = true;
      setText('k5-bundle-status', 'Building offline K–5 Literacy Unit Bundle (.zip)...');
      Promise.all([
        loadScriptOnce('packets_k5_bundle.js'),
        loadScriptOnce('packets_morphology_bank.js'),
        loadScriptOnce('packet_morphology_builder.js'),
        loadScriptOnce('packets_heart_words_en.js'),
        loadScriptOnce('packets_vocab_bank_en.js'),
        loadScriptOnce('packet_vocab_builder.js'),
        loadScriptOnce('packet_read_along_builder.js'),
        loadScriptOnce('packets_cognate_bridge.js'),
        loadScriptOnce('packets_family_note.js'),
        loadScriptOnce('packets_literacy_desk_cards.js'),
      ]).then(function () {
        if (window.AlloVocabBank && typeof window.AlloVocabBank.load === 'function') {
          return window.AlloVocabBank.load().catch(function () {});
        }
      }).then(function () {
        if (!window.AlloPacketK5Bundle || typeof window.AlloPacketK5Bundle.buildK5UnitBundleZip !== 'function') {
          throw new Error('Could not load K-5 unit bundle builder.');
        }
        var opts = currentBuildOptions();
        var bundle = window.AlloPacketK5Bundle.buildK5UnitBundleZip({
          zipApi: window.AlloPacketZip,
          loader: loader,
          compBuilder: builder,
          compBank: bank,
          morphBank: window.AlloMorphologyBank,
          morphBuilder: window.AlloPacketMorphology,
          heartWords: window.AlloPacketHeartWords,
          vocabBuilder: window.AlloPacketVocab,
          vocabBank: window.AlloVocabBank,
          readAlongBuilder: window.AlloPacketReadAlong,
          cognateBridge: window.AlloPacketCognateBridge,
          familyNote: window.AlloPacketFamilyNote,
          deskCards: window.AlloPacketLiteracyDeskCards,
          stationBilingual: window.AlloPacketStationBilingual,
          passageId: opts.passageId,
          customPassage: opts.customPassage,
          title: opts.title,
          learner: opts.learner,
          readAloud: opts.readAloud,
          homeLanguages: opts.homeLanguages,
          stationMode: opts.stationMode,
          qrPublicKey: opts.qrPublicKey,
        });
        triggerDownload(bundle.fileName, new Blob(bundle.parts, { type: 'application/zip' }), 'application/zip');
        setText('k5-bundle-status', 'Downloaded ' + bundle.fileName + ' (' + bundle.files.length + ' files: Word Study, Deep Vocabulary, Phrase-Cued Read-Along, Comprehension, Family Slip & Teacher Guide).');
      }).catch(function (err) {
        setText('k5-bundle-status', 'Could not build K–5 unit bundle: ' + String((err && err.message) || err));
      }).finally(function () {
        btn.disabled = false;
      });
    });

    if ($('btn-comp-family-slip')) $('btn-comp-family-slip').addEventListener('click', function () {
      var btn = $('btn-comp-family-slip');
      btn.disabled = true;
      setText('k5-bundle-status', 'Building 2-up Family Reading Conversation Slip (.html)...');
      loadScriptOnce('packets_family_note.js').then(function () {
        var fnApi = window.AlloPacketFamilyNote;
        if (!fnApi || typeof fnApi.buildFamilyPracticeNoteHtml !== 'function') {
          throw new Error('Family note builder did not load.');
        }
        var opts = currentBuildOptions();
        var curated = opts.passageId && bank
          ? (typeof bank.resolvePassage === 'function' ? bank.resolvePassage(opts.passageId) : bank.getPassage(opts.passageId))
          : null;
        var title = String(opts.title || (curated && curated.title) || 'Classroom Reading').trim();
        var items = [];
        if (curated && Array.isArray(curated.vocab)) {
          curated.vocab.slice(0, 6).forEach(function (v) {
            if (v && v.word) items.push({ primary: v.word, secondary: v.def || '' });
          });
        }
        if (!items.length) {
          items.push({ primary: 'Main Idea & Evidence', secondary: 'Retell the passage in 1–2 sentences and share one supporting detail.' });
        }
        var firstLang = (Array.isArray(opts.homeLanguages) && opts.homeLanguages[0]) || 'en';
        var html = fnApi.buildFamilyPracticeNoteHtml({
          title: title,
          studioLabel: 'AlloFlow Guided Comprehension',
          homeLang: firstLang,
          literacySkill: 'comprehension_talk',
          items: items,
          stationBilingual: window.AlloPacketStationBilingual,
        });
        var slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'reading-passage';
        var fname = slug + '__family-reading-slip.html';
        triggerDownload(fname, new Blob([html], { type: 'text/html;charset=utf-8' }), 'text/html;charset=utf-8');
        setText('k5-bundle-status', 'Downloaded ' + fname + ' (2-up zero-script Family Reading Conversation Slip).');
      }).catch(function (err) {
        setText('k5-bundle-status', 'Could not build Family Reading Slip: ' + String((err && err.message) || err));
      }).finally(function () {
        btn.disabled = false;
      });
    });

    if ($('btn-k5-unit-bundle')) $('btn-k5-unit-bundle').addEventListener('click', function () {
      var btn = $('btn-k5-unit-bundle');
      btn.disabled = true;
      setText('k5-bundle-status', 'Building offline K–5 Literacy Unit Bundle (.zip)...');
      Promise.all([
        loadScriptOnce('packets_k5_bundle.js'),
        loadScriptOnce('packets_morphology_bank.js'),
        loadScriptOnce('packet_morphology_builder.js'),
        loadScriptOnce('packets_heart_words_en.js'),
        loadScriptOnce('packets_vocab_bank_en.js'),
        loadScriptOnce('packet_vocab_builder.js'),
        loadScriptOnce('packet_read_along_builder.js'),
        loadScriptOnce('packets_cognate_bridge.js'),
        loadScriptOnce('packets_family_note.js'),
        loadScriptOnce('packets_literacy_desk_cards.js'),
      ]).then(function () {
        if (window.AlloVocabBank && typeof window.AlloVocabBank.load === 'function') {
          return window.AlloVocabBank.load().catch(function () {});
        }
      }).then(function () {
        if (!window.AlloPacketK5Bundle || typeof window.AlloPacketK5Bundle.buildK5UnitBundleZip !== 'function') {
          throw new Error('Could not load K-5 unit bundle builder.');
        }
        var opts = currentBuildOptions();
        var bundle = window.AlloPacketK5Bundle.buildK5UnitBundleZip({
          zipApi: window.AlloPacketZip,
          loader: loader,
          compBuilder: builder,
          compBank: bank,
          morphBank: window.AlloMorphologyBank,
          morphBuilder: window.AlloPacketMorphology,
          heartWords: window.AlloPacketHeartWords,
          vocabBuilder: window.AlloPacketVocab,
          vocabBank: window.AlloVocabBank,
          readAlongBuilder: window.AlloPacketReadAlong,
          cognateBridge: window.AlloPacketCognateBridge,
          familyNote: window.AlloPacketFamilyNote,
          deskCards: window.AlloPacketLiteracyDeskCards,
          stationBilingual: window.AlloPacketStationBilingual,
          passageId: opts.passageId,
          customPassage: opts.customPassage,
          title: opts.title,
          learner: opts.learner,
          readAloud: opts.readAloud,
          homeLanguages: opts.homeLanguages,
          stationMode: opts.stationMode,
          qrPublicKey: opts.qrPublicKey,
        });
        triggerDownload(bundle.fileName, new Blob(bundle.parts, { type: 'application/zip' }), 'application/zip');
        setText('k5-bundle-status', 'Downloaded ' + bundle.fileName + ' (' + bundle.files.length + ' files: Word Study, Deep Vocabulary, Phrase-Cued Read-Along, Comprehension, Family Slip & Teacher Guide).');
      }).catch(function (err) {
        setText('k5-bundle-status', 'Could not build K–5 unit bundle: ' + String((err && err.message) || err));
      }).finally(function () {
        btn.disabled = false;
      });
    });

    if ($('btn-comp-family-slip')) $('btn-comp-family-slip').addEventListener('click', function () {
      var btn = $('btn-comp-family-slip');
      btn.disabled = true;
      setText('k5-bundle-status', 'Building 2-up Family Reading Conversation Slip (.html)...');
      loadScriptOnce('packets_family_note.js').then(function () {
        var fnApi = window.AlloPacketFamilyNote;
        if (!fnApi || typeof fnApi.buildFamilyPracticeNoteHtml !== 'function') {
          throw new Error('Family note builder did not load.');
        }
        var opts = currentBuildOptions();
        var curated = opts.passageId && bank
          ? (typeof bank.resolvePassage === 'function' ? bank.resolvePassage(opts.passageId) : bank.getPassage(opts.passageId))
          : null;
        var title = String(opts.title || (curated && curated.title) || 'Classroom Reading').trim();
        var items = [];
        if (curated && Array.isArray(curated.vocab)) {
          curated.vocab.slice(0, 6).forEach(function (v) {
            if (v && v.word) items.push({ primary: v.word, secondary: v.def || '' });
          });
        }
        if (!items.length) {
          items.push({ primary: 'Main Idea & Evidence', secondary: 'Retell the passage in 1–2 sentences and share one supporting detail.' });
        }
        var firstLang = (Array.isArray(opts.homeLanguages) && opts.homeLanguages[0]) || 'en';
        var html = fnApi.buildFamilyPracticeNoteHtml({
          title: title,
          studioLabel: 'AlloFlow Guided Comprehension',
          homeLang: firstLang,
          literacySkill: 'comprehension_talk',
          items: items,
          stationBilingual: window.AlloPacketStationBilingual,
        });
        var slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'reading-passage';
        var fname = slug + '__family-reading-slip.html';
        triggerDownload(fname, new Blob([html], { type: 'text/html;charset=utf-8' }), 'text/html;charset=utf-8');
        setText('k5-bundle-status', 'Downloaded ' + fname + ' (2-up zero-script Family Reading Conversation Slip).');
      }).catch(function (err) {
        setText('k5-bundle-status', 'Could not build Family Reading Slip: ' + String((err && err.message) || err));
      }).finally(function () {
        btn.disabled = false;
      });
    });

    function applyReopenedHtml(htmlText, label) {
      var got = builder.reopenFromHtml(String(htmlText || ''));
      show('reopen-note', true);
      if (!got) { setText('reopen-line', 'That file is not a Comprehension packet made on this page.'); return false; }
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

    if ($('print-di-script')) $('print-di-script').addEventListener('click', function () {
      var ho = window.AlloPacketHandoff;
      if (!ho || typeof ho.buildCompileDiScriptHtml !== 'function') return;
      var curP = usingCustom() ? null : bank.getPassage(state.passageId);
      var rawItems = curP && Array.isArray(curP.questions)
        ? curP.questions.slice(0, 10).map(function (q) { return { prompt: String(q.prompt || q.question || ''), answer: String(q.answerText || '') }; })
        : [{ prompt: 'Guide students through paragraph annotation ([KEY], [EV], [?]) and text-evidence verification.' }];
      var htmlDoc = ho.buildCompileDiScriptHtml({
        title: (state.title || (curP && curP.title) || 'Grades 6\u201312 Comprehension').trim(),
        kind: 'Grades 6\u201312 Comprehension (' + (state.mode === 'probe' ? 'Check' : 'Practice') + ')',
        mode: state.mode === 'probe' ? 'check' : 'practice',
        items: rawItems,
        steps: {
          iDo: 'Preview 2 academic terms, read Paragraph 1 aloud with smooth phrasing, and model tapping the exact evidence sentence.',
          weDo: 'Read the next paragraph together, mark one [KEY] idea and one [EV] evidence line, and verify the choice against the text.',
          youDo: 'Students complete remaining questions and CER synthesis independently; track + for first-try accuracy or \u2212 for Look Back scaffolding.',
          fix: 'On a miss: point to the exact paragraph number, reread the evidence sentence aloud together, and have the student explain why it rules out distractors.',
        },
        homeLanguages: state.homeLanguages,
      });
      var blob = new Blob([htmlDoc], { type: 'text/html;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var w = window.open(url, '_blank', 'noopener');
      if (!w) triggerDownload('comprehension-di-script.html', blob, 'text/html;charset=utf-8');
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
      state.cvdPalette = false;
      applyCvdPalette(false);
      setText('forget-said', 'Saved choices cleared.');
      announce('Saved choices cleared.');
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
    setupDrafts();
    if (!drafts || !drafts.loadLocal()) loadSaved();
    var hashBanner = applyHash();
    ensureSrStatus();
    mountCvdPaletteToggle();
    syncUi();
    applyCvdPalette(!!state.cvdPalette);
    if (hashBanner) {
      if (typeof hashBanner === 'string') showHandoffBanner(hashBanner);
      else showHandoffBanner(hashBanner.text, hashBanner);
    }
    bindEvents();
    consumeIncomingHandoff();
    if (state.useAudioShards && !usingCustom()) loadAudioShardForCurrentPassage();
  }
})();
