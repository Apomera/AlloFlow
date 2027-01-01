// Interactive UI controller for packets-pathway.html (Guided Reading Pathway).
// Pure DOM (zero markup injection, zero inline handlers, zero network calls, zero AI).
// Wires adaptive placement, 3-step branching + micro-lessons, anti-frustration teacher alerts,
// 1-page printable Skill Builders, portable backpack JSON, offline window compiler, and
// sealed alloflow-packet-result/1 CSV + schemaVersion 3 JSON exports.
(function (root) {
  'use strict';

  var REMEMBER_KEY = 'alloflow-packets-pathway-remember/1';
  var MAILBOX_ENDPOINT_RE = /^https:\/\/script\.google\.com\/(?:a\/macros\/([A-Za-z0-9.-]+)\/|macros\/)s\/[A-Za-z0-9_-]+\/exec$/;
  var MAILBOX_ROOM_CODE_RE = /^[A-Z0-9]{4,8}$/;
  var MAILBOX_ROOM_KEY_RE = /^L1\.[a-f0-9]{64}$/;
  var MAILBOX_PACK_ID_RE = /^PK-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  var MAILBOX_SECRET_RE = /^[A-Za-z0-9_-]{12,96}$/;

  function $(id) { return document.getElementById(id); }

  function safeJsonParse(raw) {
    try {
      return JSON.parse(String(raw || ''), function (k, v) {
        return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
      });
    } catch (_) {
      return null;
    }
  }

  function decodeBase64UrlToUtf8(encoded) {
    var s = String(encoded || '').trim();
    if (!s || s.length > 4096 || !/^[A-Za-z0-9_-]+$/.test(s)) return null;
    var norm = s.replace(/-/g, '+').replace(/_/g, '/');
    while (norm.length % 4) norm += '=';
    try {
      if (typeof Buffer !== 'undefined' && typeof Buffer.from === 'function') {
        return Buffer.from(norm, 'base64').toString('utf8');
      }
      var bin = atob(norm);
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
      if (typeof TextDecoder === 'function') return new TextDecoder().decode(bytes);
      return bin;
    } catch (_) {
      return null;
    }
  }

  function getMailboxLiteApi() {
    return (root && (root.AlloPacketMailboxLiteTurnIn || root.AlloPacketsMailboxLiteTurnin)) || null;
  }

  function getAllowedMailboxDomain() {
    var doc = root && root.document;
    if (!doc || typeof doc.querySelector !== 'function') return '';
    var meta = doc.querySelector('meta[name="alloflow-mailbox-domain"]');
    var val = meta ? String(meta.getAttribute('content') || '').trim().toLowerCase() : '';
    return /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/.test(val) ? val : '';
  }

  function validateMailboxEndpoint(url, overrideDomain) {
    var u = String(url || '').trim();
    if (!u || u.length > 1024) {
      return { ok: false, error: 'Enter a Google Apps Script web app address ending in /exec.' };
    }
    var m = MAILBOX_ENDPOINT_RE.exec(u);
    if (!m) {
      return { ok: false, error: 'Only https://script.google.com/.../exec Class Mailbox addresses are allowed.' };
    }
    try {
      if (new URL(u).href !== u) {
        return { ok: false, error: 'Use a clean https://script.google.com/.../exec address without query parameters or fragments.' };
      }
    } catch (_) {
      return { ok: false, error: 'Use a valid https://script.google.com/.../exec address.' };
    }
    var lock = overrideDomain != null ? String(overrideDomain).trim().toLowerCase() : getAllowedMailboxDomain();
    if (lock && String(m[1] || '').toLowerCase() !== lock) {
      return { ok: false, error: 'This site only allows Class Mailbox addresses under ' + lock + '.' };
    }
    return { ok: true, url: u, domain: m[1] ? String(m[1]).toLowerCase() : '' };
  }

  function parseLiteTurnInEncoded(encoded) {
    var clean = String(encoded || '').trim();
    if (!clean) return { ok: false, error: 'That Mailbox Lite link is incomplete.' };
    var lite = getMailboxLiteApi();
    if (lite && typeof lite.parseStudentTurnInHash === 'function') {
      var parsedLite = lite.parseStudentTurnInHash('#lite-turnin=' + clean);
      if (parsedLite) {
        var epCheck = validateMailboxEndpoint(parsedLite.endpoint);
        if (!epCheck.ok) return { ok: false, error: epCheck.error };
        return {
          ok: true,
          config: {
            mode: 'lite',
            endpoint: epCheck.url,
            code: parsedLite.code,
            roomKey: parsedLite.roomKey,
          },
        };
      }
    }
    var text = decodeBase64UrlToUtf8(clean);
    var obj = text ? safeJsonParse(text) : null;
    if (!obj || typeof obj !== 'object' || obj.v !== 1) {
      return { ok: false, error: 'That Mailbox Lite turn-in link could not be read. Ask your teacher for a fresh link.' };
    }
    var check = validateMailboxEndpoint(obj.u);
    if (!check.ok) return { ok: false, error: check.error };
    var code = String(obj.c || '').trim().toUpperCase();
    var roomKey = String(obj.k || '').trim();
    if (!MAILBOX_ROOM_CODE_RE.test(code) || !MAILBOX_ROOM_KEY_RE.test(roomKey)) {
      return { ok: false, error: 'That Mailbox Lite turn-in link has an invalid room code or encryption key.' };
    }
    return { ok: true, config: { mode: 'lite', endpoint: check.url, code: code, roomKey: roomKey } };
  }

  function parseFullMailboxEncoded(encoded) {
    var text = decodeBase64UrlToUtf8(encoded);
    var parsed = text ? safeJsonParse(text) : null;
    if (!parsed) {
      return { ok: false, error: 'That Class Mailbox link could not be read. Ask your teacher for a fresh link.' };
    }
    var url = '';
    var packId = '';
    var secret = '';
    var expiresAt = '';
    if (Array.isArray(parsed) && parsed.length >= 3) {
      url = String(parsed[0] || '').trim();
      packId = String(parsed[1] || '').trim();
      secret = String(parsed[2] || '').trim();
      expiresAt = parsed.length >= 4 ? String(parsed[3] || '').trim() : '';
    } else if (typeof parsed === 'object') {
      url = String(parsed.url || parsed.u || parsed.endpoint || '').trim();
      packId = String(parsed.packId || parsed.id || '').trim();
      secret = String(parsed.secret || parsed.k || '').trim();
      expiresAt = String(parsed.expiresAt || parsed.exp || '').trim();
    }
    var check = validateMailboxEndpoint(url);
    if (!check.ok) return { ok: false, error: check.error };
    if (!MAILBOX_PACK_ID_RE.test(packId)) {
      return { ok: false, error: 'Enter a valid Class Mailbox Pack ID (PK-...).' };
    }
    if (!MAILBOX_SECRET_RE.test(secret)) {
      return { ok: false, error: 'Enter a valid Class Mailbox pack secret.' };
    }
    if (expiresAt && !isFinite(Date.parse(expiresAt))) {
      return { ok: false, error: 'That Class Mailbox link has an invalid closing date.' };
    }
    return {
      ok: true,
      config: {
        mode: 'full',
        endpoint: check.url,
        packId: packId,
        secret: secret,
        expiresAt: expiresAt || '',
      },
    };
  }

  function parseHashStringToMap(rawHash) {
    var out = Object.create(null);
    var clean = String(rawHash || '').trim();
    var hashPos = clean.indexOf('#');
    if (hashPos >= 0) clean = clean.slice(hashPos + 1);
    if (!clean) return out;
    clean.split('&').forEach(function (pair) {
      var idx = pair.indexOf('=');
      if (idx < 0) return;
      var k = pair.slice(0, idx).trim();
      var v = pair.slice(idx + 1).trim();
      try { k = decodeURIComponent(k).trim(); } catch (_) {}
      try { v = decodeURIComponent(v).trim(); } catch (_) {}
      if (k && k !== '__proto__' && k !== 'constructor' && k !== 'prototype') out[k] = v;
    });
    return out;
  }

  function parseMailboxConfigFromHash(rawHash) {
    var str = String(rawHash || '').trim();
    if (!str) return null;
    var hashIdx = str.indexOf('#');
    var frag = hashIdx >= 0 ? str.slice(hashIdx + 1) : str;
    if (!frag) return null;

    var params = parseHashStringToMap('#' + frag);
    if (params['lite-turnin']) {
      return parseLiteTurnInEncoded(params['lite-turnin']);
    }
    if (params.mb) {
      return parseFullMailboxEncoded(params.mb);
    }
    if (params.practice) {
      return parseFullMailboxEncoded(params.practice);
    }
    if (params.mailbox) {
      var mode = String(params.mailbox).toLowerCase();
      if (mode === 'lite') {
        var liteUrl = params.url || params.endpoint || params.u || '';
        var liteCode = String(params.code || params.c || '').trim().toUpperCase();
        var liteKey = String(params.key || params.roomKey || params.k || '').trim();
        var liteCheck = validateMailboxEndpoint(liteUrl);
        if (!liteCheck.ok) return { ok: false, error: liteCheck.error };
        if (!MAILBOX_ROOM_CODE_RE.test(liteCode)) {
          return { ok: false, error: 'Enter a 4 to 8 character Mailbox Lite room code.' };
        }
        if (!MAILBOX_ROOM_KEY_RE.test(liteKey)) {
          return { ok: false, error: 'Enter a valid Mailbox Lite room encryption key (L1....).' };
        }
        return { ok: true, config: { mode: 'lite', endpoint: liteCheck.url, code: liteCode, roomKey: liteKey } };
      }
      if (mode === 'full') {
        var fullUrl = params.url || params.endpoint || params.u || '';
        var fullPack = String(params.packId || params.id || '').trim();
        var fullSecret = String(params.secret || params.k || '').trim();
        var fullExp = String(params.expiresAt || params.exp || '').trim();
        var fullCheck = validateMailboxEndpoint(fullUrl);
        if (!fullCheck.ok) return { ok: false, error: fullCheck.error };
        if (!MAILBOX_PACK_ID_RE.test(fullPack)) {
          return { ok: false, error: 'Enter a valid Class Mailbox Pack ID (PK-...).' };
        }
        if (!MAILBOX_SECRET_RE.test(fullSecret)) {
          return { ok: false, error: 'Enter a valid Class Mailbox pack secret.' };
        }
        if (fullExp && !isFinite(Date.parse(fullExp))) {
          return { ok: false, error: 'That Class Mailbox link has an invalid closing date.' };
        }
        return {
          ok: true,
          config: {
            mode: 'full',
            endpoint: fullCheck.url,
            packId: fullPack,
            secret: fullSecret,
            expiresAt: fullExp || '',
          },
        };
      }
      return { ok: false, error: 'Unsupported mailbox type. Use a Mailbox Lite or Full Class Mailbox link.' };
    }
    return null;
  }

  function parseMailboxConfigFromInput(rawInput) {
    var trimmed = String(rawInput || '').trim();
    if (!trimmed) {
      return { ok: false, error: 'Paste a teacher turn-in link (#lite-turnin=..., #mb=..., or #mailbox=...).' };
    }
    var hashPos = trimmed.indexOf('#');
    var candidate = hashPos >= 0
      ? trimmed.slice(hashPos)
      : (/^(?:lite-turnin|mb|practice|mailbox)=/i.test(trimmed) ? ('#' + trimmed) : '');
    if (!candidate) {
      return { ok: false, error: 'That does not look like a Class Mailbox or Mailbox Lite turn-in link.' };
    }
    var parsed = parseMailboxConfigFromHash(candidate);
    if (!parsed) {
      return { ok: false, error: 'Could not find a Class Mailbox or Mailbox Lite destination in that link.' };
    }
    return parsed;
  }

  function buildPathwayTurnInResult(engine, profile, opts) {
    var options = opts || {};
    var base = engine.buildTakeHomeResult(profile, options);
    var res = safeJsonParse(JSON.stringify(base)) || base;
    var nowIso = new Date().toISOString();
    res.startedAt = res.startedAt || res.startedLocal || nowIso;
    res.finishedAt = res.finishedAt || res.finishedLocal || nowIso;
    res.startedLocal = res.startedLocal || nowIso;
    res.finishedLocal = res.finishedLocal || nowIso;
    res.packet = Object.assign({}, res.packet || {});
    res.packet.pathwayStep = profile ? (Number(profile.currentStep) || 1) : 1;
    if (options.packId) {
      res.lessonId = String(options.packId);
      res.packet.id = String(options.packId);
    }
    var step = profile ? (Number(profile.currentStep) || 1) : 1;
    var masteredSteps = [];
    if (profile && profile.milestones && typeof profile.milestones === 'object') {
      Object.keys(profile.milestones).forEach(function (k) {
        if (profile.milestones[k] && profile.milestones[k].mastered) masteredSteps.push(Number(k));
      });
      masteredSteps.sort(function (a, b) { return a - b; });
    }
    var usage = (engine && typeof engine.getWeeklyUsage === 'function' && profile)
      ? engine.getWeeklyUsage(profile)
      : null;
    var latestOral = engine.latestTimedReading ? engine.latestTimedReading(profile) : null;
    res.pathwaySummary = {
      currentStep: step,
      practiceBadges: masteredSteps,
      masteredSteps: profile && profile.schoolMode ? engine.schoolSummary(profile).filter(function (row) {
        return row.complete;
      }).map(function (row) { return row.step; }) : [],
      scoringRule: profile && profile.schoolMode ? 'coverage-2' : 'practice-2',
      activeMinutes: profile ? Number(profile.activeMinutes || Math.round((Number(profile.activeSeconds) || 0) / 60)) : 0,
      weeklyMinutes: usage ? usage.weeklyMinutes : null,
      weeklyTimeKnown: Boolean(usage && usage.known),
      latestWcpm: latestOral ? Number(latestOral.wcpm) : null,
      needsTeacherCount: (profile && Array.isArray(profile.needsTeacherQueue)) ? profile.needsTeacherQueue.length : 0,
    };
    return res;
  }

  function submitFullClassMailbox(opts) {
    var api = getMailboxLiteApi();
    if (!api || !api.sendFullClassMailbox) return Promise.reject(new Error('Class Mailbox is unavailable. Save the results file on this device.'));
    return api.sendFullClassMailbox(opts);
  }

  root.AlloReadingPathwayMailbox = {
    getAllowedDomain: getAllowedMailboxDomain,
    validateEndpoint: validateMailboxEndpoint,
    parseConfigFromHash: parseMailboxConfigFromHash,
    parseConfigFromInput: parseMailboxConfigFromInput,
    buildTurnInResult: buildPathwayTurnInResult,
    submitFullMailbox: submitFullClassMailbox,
  };

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = String(text);
    return node;
  }

  function clear(node) {
    while (node && node.firstChild) node.removeChild(node.firstChild);
  }

  function downloadBlob(filename, content, mime) {
    var url = '';
    var a = null;
    try {
      var blob = new Blob([content], { type: mime });
      url = URL.createObjectURL(blob);
      a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      try { a.click(); } finally { a.remove(); }
      var revokeUrl = url;
      url = '';
      setTimeout(function () { try { URL.revokeObjectURL(revokeUrl); } catch (_) {} }, 15000);
      return true;
    } catch (_) {
      if (a && a.parentNode) { try { a.parentNode.removeChild(a); } catch (__) {} }
      if (url) { try { URL.revokeObjectURL(url); } catch (__) {} }
      return false;
    }
  }

  function safeFileStem(name) {
    return String(name || 'reader').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'reader';
  }

  function parseHashParams() {
    var out = {};
    var raw = (window.location && window.location.hash ? window.location.hash : '').replace(/^#/, '');
    if (!raw) return out;
    raw.split('&').forEach(function (pair) {
      var idx = pair.indexOf('=');
      if (idx < 0) return;
      var k = pair.slice(0, idx).trim();
      var v = pair.slice(idx + 1).trim();
      try { k = decodeURIComponent(k).trim(); } catch (_) {}
      try { v = decodeURIComponent(v).trim(); } catch (_) {}
      if (k && k !== '__proto__' && k !== 'constructor' && k !== 'prototype') out[k] = v;
    });
    return out;
  }

  var initialized = false;

  function init() {
    if (initialized) return;
    var bank = root.AlloReadingPathwayBank;
    var engine = root.AlloReadingPathway;
    var builder = root.AlloPacketPathwayBuilder;
    var narration = builder && builder.narration;
    var listeningTask = narration && narration.listeningTask || function () { return ''; };
    if (!bank || !engine) return;
    initialized = true;

    var hash = parseHashParams();
    var rememberBox = $('pw-remember-device');
    var rememberOn = false;
    var profilesHere = Object.create(null);
    var deliveryByProfile = new WeakMap();
    var assignedCode = String(hash.student || '').trim().slice(0, 40);
    var storageSlot = engine.STORAGE_KEY;
    var schoolLink = Boolean(hash.school === '1' || assignedCode || hash.roster || hash.hub || hash.pack);
    function applySchoolMode(p) {
      if (schoolLink) p.schoolMode = true;
      if (p.schoolMode) p.strictUnitGates = true;
      return p;
    }

    function profileFor(code, fresh) {
      var wanted = String(code || '').trim().slice(0, 40);
      var loadedProfile = null;
      rememberOn = false;
      storageSlot = engine.STORAGE_KEY;
      try {
        var storage = window.localStorage;
        if (!fresh && !hash.roster && storage) {
          var saved = storage.getItem(REMEMBER_KEY) === '1' && storage.getItem(engine.STORAGE_KEY);
          var loaded = saved && engine.importBackpack(saved);
          if (loaded && loaded.ok && (!wanted || loaded.profile.learnerCode === wanted)) {
            loadedProfile = loaded.profile;
          } else if (wanted && (saved || storage.getItem(engine.STORAGE_KEY + '/' + wanted))) {
            storageSlot = engine.STORAGE_KEY + '/' + wanted;
            var separate = engine.importBackpack(storage.getItem(storageSlot));
            if (separate.ok && separate.profile.learnerCode === wanted) loadedProfile = separate.profile;
          }
          rememberOn = !!loadedProfile;
        }
      } catch (_) {}
      if (rememberBox) {
        rememberBox.disabled = !!hash.roster;
        rememberBox.checked = rememberOn;
      }
      if ($('pw-erase-device')) $('pw-erase-device').disabled = !rememberOn;
      return applySchoolMode(profilesHere[wanted] || loadedProfile ||
        engine.createProfile({ learnerCode: wanted || 'Reader1', schoolMode: hash.practice !== '1' }));
    }
    var returnedSheet = hash.from === 'results' && hash.builder === '1';
    // A teacher opening a returned item needs a private preview. Leave
    // the remembered learner's step and practice history alone.
    var freshStart = !!(root.history && root.history.state && root.history.state.pathwayFresh);
    var profile = returnedSheet ? engine.createProfile({ learnerCode: '________', schoolMode: true })
      : profileFor(hash.roster || freshStart ? '' : assignedCode, freshStart);

    // Apply URL hash deep-link overrides (e.g. #from=cat&step=5&student=RiverFox4&skin=cards&roster=...)
    var powerUp = root.AlloReadingPathwayPowerUp || null;
    var allMilestones = (typeof engine.getAllMilestones === 'function') ? engine.getAllMilestones(bank) : bank.MILESTONES;
    var maxStepNum = allMilestones.length || 10;
    function getMs(s) {
      return (typeof engine.getMilestoneAny === 'function') ? engine.getMilestoneAny(bank, s) : bank.getMilestone(s);
    }

    if (hash.skin === 'cards' || hash.skin === 'cottage') profile.skin = hash.skin;
    if (hash.step && hash.step !== 'place') {
      var hashStep = Math.max(1, Math.min(maxStepNum, Math.round(Number(hash.step) || 1)));
      profile.currentStep = hashStep;
      if (hashStep >= 11 && !hash.skin) profile.skin = 'cards';
      for (var hs = 1; hs <= hashStep; hs += 1) {
        if (profile.milestones[hs]) profile.milestones[hs].unlocked = true;
      }
    }

    var kioskRoster = [];
    if (hash.roster) {
      String(hash.roster).split(',').slice(0, 60).forEach(function (entry) {
        var parts = entry.split(':');
        var code = String(parts[0] || '').trim().slice(0, 40);
        var stp = Math.max(1, Math.min(maxStepNum, Math.round(Number(parts[1]) || 1)));
        if (code && !kioskRoster.some(function (r) { return r.code.toLowerCase() === code.toLowerCase(); })) kioskRoster.push({ code: code, step: stp, placement: /^(place|placement)$/i.test(parts[1] || '') });
      });
    }

    var state = {
      mode: 'practice',           // 'practice' | 'placement' | 'capstone' | 'oral_check' | 'minibook'
      placementSession: null,
      capstoneState: null,
      oralState: null,
      miniBookState: null,
      soundWallOpen: false,
      soundWallGroup: 'all',
      miniLessonsOpen: false,
      miniLessonsFilter: 'all',
      activeMiniLessonId: '',
      hiLoOpen: false,
      hiLoTrack: 'all',
      activeHiLoId: '',
      hiLoStrand: 'wordStudy',
      hiLoPhase: 'standard',
      hiLoMessage: '',
      hiLoCombinedChunks: [],
      hiLoEvidencePicked: -1,
      hiLoEvidenceCorrect: null,
      hiLoPacketStrands: null,
      activeItem: null,
      branchState: null,
      tactileDraft: null,
      extraItems: [],
      loadedCatPoolNum: 0,
      lastActivityTs: Date.now(),
      feedbackText: hash.from === 'cat'
        ? ('Placed at Step ' + profile.currentStep + ' from Word Reading Check. Ready for calm guided practice.')
        : '',
      feedbackKind: hash.from === 'cat' ? 'good' : '',
      activeBuilderSheet: null,
      autoRead: Boolean(profile.autoRead),
      naturalVoice: Boolean(profile.naturalVoice || hash.voice === 'heart_fast'),
      audioFirstK1: profile.currentStep <= 2,
      slowPace: Boolean(profile.slowPace),
      quietChimes: false,
      viewMode: (hash.mode === 'teacher' || hash.teacher === '1') ? 'teacher' : 'student',
      zenMode: Boolean(hash.student || hash.zen === '1' || kioskRoster.length > 0),
      studentDrawerOpen: false,
      studentDrawerTab: 'steps',
      studentBackpackStatus: '',
      celebration: null,
      warmUpState: null,
      speakSeqTimer: null,
      kioskRoster: kioskRoster,
      kioskProfiles: Object.create(null),
      kioskActiveCode: '',
      kioskRestoredCount: 0,
      reteachStd: '',
      reteachTarget: null,
      mailbox: {
        config: null,
        sending: false,
        lastSid: '',
        lastLiteSubId: '',
        lastSentAt: 0,
        lastError: '',
      },
    };

    var generators = root.AlloReadingPathwayGenerators || null;
    var deepBanks = root.AlloReadingPathwayDeepBanks || null;
    var expandedModes = root.AlloReadingPathwayExpandedModes || null;
    var miniBooksApi = root.AlloReadingPathwayMiniBooks || null;
    var soundWallApi = root.AlloReadingPathwaySoundWall || null;
    var wordlistApi = (root.AlloModules && root.AlloModules.WordSoundsWordlist) || null;
    var morphBank = root.AlloMorphologyBank || root.AlloPacketsMorphologyBank || null;
    var grammarBank = root.AlloGrammarBank || null;
    var compBank = root.AlloCompPassages || null;
    var optionalScriptLoads = Object.create(null);
    var ALLOWED_OPTIONAL_SCRIPTS = {
      'packets_decodable_studio.js': function () { return root.AlloPacketDecodableStudio || null; },
      'packets_heart_words_en.js': function () { return root.AlloPacketHeartWords || null; },
      'packet_read_along_builder.js': function () { return root.AlloPacketReadAlong || null; },
      'word_sounds_take_home_loader.js': function () { return root.AlloWordSoundsTakeHome || null; },
      'packets_results_reader.js': function () { return root.AlloPacketResults || root.AlloPacketResultsReader || null; },
      'word_sounds_wordlist_en.js': function () { return (root.AlloModules && root.AlloModules.WordSoundsWordlist) || null; },
      'packets_grammar_bank.js': function () { return root.AlloGrammarBank || null; },
      'packets_comp_passages.js': function () { return root.AlloCompPassages || null; },
    };

    function refreshOptionalRefs() {
      if (!wordlistApi) wordlistApi = (root.AlloModules && root.AlloModules.WordSoundsWordlist) || null;
      if (!grammarBank) grammarBank = root.AlloGrammarBank || null;
      if (!compBank) compBank = root.AlloCompPassages || null;
    }

    function ensureOptionalScript(file) {
      var getter = Object.prototype.hasOwnProperty.call(ALLOWED_OPTIONAL_SCRIPTS, file) ? ALLOWED_OPTIONAL_SCRIPTS[file] : null;
      if (!getter) return Promise.resolve(null);
      var ready = getter();
      if (ready) {
        refreshOptionalRefs();
        return Promise.resolve(ready);
      }
      if (typeof document === 'undefined' || !document.head) return Promise.resolve(null);
      if (!optionalScriptLoads[file]) {
        optionalScriptLoads[file] = new Promise(function (resolve) {
          var settled = false;
          var sc = document.createElement('script');
          var finish = function () {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            sc.onload = sc.onerror = null;
            if (sc.parentNode) sc.parentNode.removeChild(sc);
            refreshOptionalRefs();
            var val = getter();
            if (!val) delete optionalScriptLoads[file];
            resolve(val || null);
          };
          var timer = setTimeout(finish, 6000);
          sc.src = file;
          sc.onload = sc.onerror = finish;
          try {
            document.head.appendChild(sc);
          } catch (_) {
            finish();
          }
        });
      }
      return optionalScriptLoads[file];
    }

    var bankPreloadScheduled = Object.create(null);
    function ensureBanksForStep(stepNum) {
      var s = Number(stepNum || (profile && profile.currentStep) || 1);
      var hasSecondary = Boolean((state.secondaryRound && state.secondaryRound.length) || (profile && profile.secondaryHandoff && profile.secondaryHandoff.track));
      var needed = [];
      if (s >= 3 && s <= 8 && !wordlistApi && !bankPreloadScheduled.wordlist) {
        bankPreloadScheduled.wordlist = true;
        needed.push('word_sounds_wordlist_en.js');
      }
      if ((s >= 9 || hasSecondary) && !grammarBank && !bankPreloadScheduled.grammar) {
        bankPreloadScheduled.grammar = true;
        needed.push('packets_grammar_bank.js');
      }
      if ((s >= 9 || hasSecondary) && !compBank && !bankPreloadScheduled.comp) {
        bankPreloadScheduled.comp = true;
        needed.push('packets_comp_passages.js');
      }
      if (!needed.length) return;
      var run = function () {
        Promise.all(needed.map(ensureOptionalScript)).then(function (loaded) {
          if (loaded.some(Boolean)) {
            refreshOptionalRefs();
            rebuildExtraItems(null);
            var curStep = profile.currentStep;
            var canRefreshStage = state.mode === 'practice' && !state.celebration &&
              (!state.branchState || (state.branchState.attempts.length === 0 && !state.branchState.listenRequested));
            if (canRefreshStage && (curStep >= 9 || (state.secondaryRound && state.secondaryRound.length))) {
              var dueNow = typeof engine.getDueReviews === 'function' ? engine.getDueReviews(profile) : [];
              var activeSkill = state.activeItem && state.activeItem.skillCode;
              var needDueReload = dueNow.length > 0 && (!state.activeItem || !state.activeItem._isSpacedReview || activeSkill !== dueNow[0].skillCode);
              if (!state.activeItem || needDueReload || (state.secondaryRound && state.secondaryRound.length)) {
                loadNextPracticeItem({ step: curStep, secondaryRound: state.secondaryRound });
              }
            }
          }
        }).catch(function () {});
      };
      if (s >= 9 || hasSecondary) {
        run();
        return;
      }
      if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
        try { window.requestIdleCallback(run, { timeout: 400 }); return; } catch (_) {}
      }
      if (typeof window !== 'undefined' && typeof window.setTimeout === 'function') window.setTimeout(run, 80);
      else run();
    }
    var bilingual = root.AlloPacketStationBilingual || null;
    var l1Phonology = root.AlloPacketL1Phonology || null;
    var syncClient = (root.AlloDistrictSync && typeof root.AlloDistrictSync.createSyncClient === 'function')
      ? root.AlloDistrictSync.createSyncClient()
      : null;

    // Optional one-scan QR Hub sync (#hub=...&syncToken=...) and optional Class Mailbox / Mailbox Lite
    // turn-in links (#lite-turnin=..., #mb=..., #practice=..., #mailbox=lite|full&...).
    // Immediately scrubs ALL tokens, keys, and secrets from window.location.hash so credentials never linger
    // in screenshots, address bars, or browser history. Zero network calls happen on boot.
    var rawBootHash = (window.location && window.location.hash) ? window.location.hash : '';
    var parsedMailboxBoot = parseMailboxConfigFromHash(rawBootHash);
    var stationEntry = kioskRoster.length ? root.AlloPathwayReturns.stationEntry(
      hash['lite-turnin'] || hash.mb || hash.practice || hash.mailbox || hash.hub) : null;
    var mailboxBootError = '';
    if (parsedMailboxBoot && parsedMailboxBoot.ok && parsedMailboxBoot.config) {
      state.mailbox.config = parsedMailboxBoot.config;
      state.feedbackText = parsedMailboxBoot.config.mode === 'lite'
        ? ('Google Mailbox Lite turn-in ready (Room ' + parsedMailboxBoot.config.code + '). Press Turn in session when finished.')
        : 'Google Class Mailbox turn-in ready for this tab. Press Turn in session when finished.';
      state.feedbackKind = 'good';
    } else if (parsedMailboxBoot && parsedMailboxBoot.ok === false) {
      mailboxBootError = parsedMailboxBoot.error || 'That mailbox turn-in link could not be loaded.';
    }

    // Optional one-scan QR Hub sync from URL fragment ONLY (#hub=...&syncToken=...).
    // Immediately scrubs token & hub from window.location.hash so secrets never linger in screenshots or history.
    // Explicit #hubMode= (or legacy #syncMode=) wins; otherwise AlloDistrictSync auto-detects
    // script.google.com / script.googleusercontent.com as apps_script for zero-preflight sync.
    if (hash.hub && hash.syncToken && syncClient) {
      var syncCfg = {
        endpointUrl: hash.hub,
        token: hash.syncToken,
      };
      var explicitHubMode = String(hash.hubMode || hash.syncMode || '').trim();
      if (explicitHubMode === 'apps_script' || explicitHubMode === 'self_hosted') {
        syncCfg.mode = explicitHubMode;
      }
      var syncRes = syncClient.configure(syncCfg);
      if (syncRes && syncRes.ok) {
        state.feedbackText = 'Connected to your district hub for this session. Ready for calm guided practice.';
        state.feedbackKind = 'good';
      }
    }

    var hasSensitiveHash = Boolean(
      hash.hub || hash.syncToken || hash.syncMode || hash.hubMode ||
      hash['lite-turnin'] || hash.mb || hash.practice || hash.mailbox ||
      hash.key || hash.roomKey || hash.secret || hash.packId || hash.url || hash.endpoint ||
      parsedMailboxBoot
    );
    if (hasSensitiveHash && typeof window !== 'undefined' && window.history && typeof window.history.replaceState === 'function') {
      try {
        var cleanParts = [];
        ['step', 'student', 'skin', 'zen', 'from', 'builder', 'print', 'voice', 'roster', 'std'].forEach(function (keepKey) {
          if (hash[keepKey]) cleanParts.push(keepKey + '=' + encodeURIComponent(hash[keepKey]));
        });
        var cleanUrl = window.location.pathname + window.location.search + (cleanParts.length ? ('#' + cleanParts.join('&')) : '');
        window.history.replaceState(stationEntry, '', cleanUrl);
      } catch (_) {}
    }
    var backupOf = new WeakMap();
    var tabSave = false;
    function versionOf(p) {
      return JSON.stringify([p.returnSequence, p.writingDrafts, p.oralClips.map(function (c) { return c.id; })]);
    }
    function needsBackup(p) {
      if (!p || backupOf.get(p) === versionOf(p)) return false;
      var win = p.resultWindow;
      return !!(p.oralClips.length || p.writingDrafts.length ||
        p.cerWrites.some(function (r) { return r.seq > (win.closed ? win.through : win.after); }));
    }
    function recoveryNotice() {
      if (!$('pw-tab-restore')) return;
      $('pw-tab-restore').hidden = !tabSave || !!state.kioskRoster.length;
    }
    function writingWarnings() {
      var a = [];
      if (profile.writingDrafts.length) a.push('Unfinished drafts stay out of results. Save writing for review or download the backpack to keep drafts.');
      if (profile.oralClips.length) a.push('Voice stays out of results. Use the separate local download to keep recordings.');
      var notice = $('pw-transfer-note');
      if (notice) { notice.textContent = a.join(' '); notice.hidden = !a.length; }
    }

    function renderWriting() {
      var host = $('pw-writing'), tools = root.AlloPathwayReadingTools;
      if (!host || !tools) return;
      writingWarnings();
      if ((state.mode !== 'practice' && state.mode !== 'capstone') || (state.kioskRoster.length && !state.kioskActiveCode) || returnedSheet) {
        host.textContent = '';
        host.hidden = true;
        return;
      }
      var owner = profile;
      var story = state.mode === 'capstone' && state.capstoneState;
      var task = story ? tools.writingTask(null, story.capstone, owner.currentStep, story.listenRequested) :
        tools.writingTask(state.activeItem, null, owner.currentStep, state.branchState && state.branchState.phase !== 'standard');
      function alive() { return owner === profile; }
      tools.writingPanel(host, {
        profile: owner, task: task, alive: alive, refresh: renderWriting,
        stop: stopNarration,
        listen: function () {
          if (!alive() || !task) return;
          markUserActive();
          playPractice(tools.writingCues(task, state.activeItem, narration), task.step, clearSpeakingHighlights);
        },
        draft: function (row) {
          if (!alive() || !engine.saveWritingDraft(owner, row)) return false;
          markUserActive();
          writingWarnings();
          return persistIfEnabled(true);
        },
        save: function (row) {
          var active = state.mode === 'capstone' && state.capstoneState;
          var sameTurn = active && active.sequence === owner.returnSequence;
          if (!alive() || !engine.recordEvidenceWrite(owner, row)) return '';
          if (sameTurn) active.sequence = owner.returnSequence;
          markUserActive();
          var stored = persistIfEnabled(true);
          updateMailboxUi();
          writingWarnings();
          return stored ? 'saved' : 'memory';
        }
      });
    }

    var tab = !returnedSheet && !hash.roster && root.AlloPathwayReadingTools
      ? root.AlloPathwayReadingTools.tabSession(engine) : null;
    var restoredReader = tab && !hasSensitiveHash && tab.restore(assignedCode);
    if (restoredReader) {
      if (restoredReader.learnerCode !== profile.learnerCode) profileFor(restoredReader.learnerCode);
      profile = applySchoolMode(restoredReader);
      tabSave = true;
      state.autoRead = !!profile.autoRead;
      state.naturalVoice = !!profile.naturalVoice;
      state.audioFirstK1 = profile.currentStep <= 2;
      state.slowPace = !!profile.slowPace;
      state.feedbackText = 'Reopened your work from this tab. Save a backpack before closing.';
    }
    var currentStoryPanel = null;
    var readingTaskNames = {
      elkonin_sound_tap: 'Tap and map sounds',
      morpheme_tile_build: 'Build a word from parts',
      text_evidence_click: 'Find a sentence as evidence',
      organizer_slot_match: 'Match ideas to headings',
    };
    var listening = null;
    var listenPrefs = { auto: true, words: false };
    var cachedWlBuckets = null;

    function rebuildExtraItems(catPoolJson) {
      refreshOptionalRefs();
      var list = [];
      if (!cachedWlBuckets && expandedModes && wordlistApi && typeof expandedModes.classifyWordlistByStep === 'function') {
        cachedWlBuckets = expandedModes.classifyWordlistByStep(wordlistApi);
      }
      for (var s = 1; s <= bank.MILESTONES.length; s += 1) {
        if (generators) {
          generators.getTactileItemsForStep(s).forEach(function (it) { list.push(it); });
          if (catPoolJson && s >= 3) {
            generators.generateFromCatPool(catPoolJson, s, { seed: profile.learnerCode + ':' + (catPoolJson.poolId || 'p1') })
              .forEach(function (it) { list.push(it); });
          }
          if (morphBank && (s === 9 || s === 10)) {
            generators.generateFromMorphologyBank(morphBank, s, { seed: profile.learnerCode, limit: 24 })
              .forEach(function (it) { list.push(it); });
          }
        }
        if (deepBanks && typeof deepBanks.getDeepItemsForStep === 'function') {
          deepBanks.getDeepItemsForStep(s, {
            seed: profile.learnerCode,
            grammarBank: grammarBank,
            compBank: compBank,
            grammarLimit: 18,
            compLimit: 12,
          }).forEach(function (it) { list.push(it); });
        }
        if (expandedModes && wordlistApi && s >= 3 && s <= 8) {
          expandedModes.generateFromWordlist(wordlistApi, s, {
            seed: profile.learnerCode,
            limit: 36,
            _cachedBuckets: cachedWlBuckets,
          }).forEach(function (it) { list.push(it); });
        }
      }
      if (powerUp && typeof powerUp.generatePowerUpItemsForStep === 'function') {
        for (var ps = 11; ps <= 16; ps += 1) {
          if (generators) {
            generators.getTactileItemsForStep(ps).forEach(function (it) { list.push(it); });
          }
          powerUp.generatePowerUpItemsForStep(ps, {
            seed: profile.learnerCode,
            morphBank: morphBank,
            grammarBank: grammarBank,
            compBank: compBank,
          }).forEach(function (it) { list.push(it); });
        }
      }
      state.extraItems = list.map(bank.preparePracticeItem);
      fillFirstTask($('pw-step-select'), $('pw-first-task'));
      fillFirstTask($('pw-student-step-select'), $('pw-student-first-task'));
    }

    rebuildExtraItems(null);

    function markUserActive() {
      state.lastActivityTs = Date.now();
    }

    var syncIssue = '';
    function getPendingSyncCount() {
      if (!syncClient || !syncClient.isConfigured()) return 0;
      var status = syncClient.queueStatus ? syncClient.queueStatus() : { pending: syncClient.readQueue().length };
      var note = $('pw-hub-status');
      if (note) {
        var target = syncClient.getConfig();
        var message = 'School hub · ' + (target.mode === 'apps_script' ? 'Google Workspace' : target.origin) +
          '. Submitted work can sync. Voice and drafts stay here.';
        if (status.pending) message += ' Waiting for confirmation · ' + status.pending + '.';
        if (status.unassigned) message += ' Earlier returns with no school address stay on this device. Ask a teacher to check the original files.';
        var problem = syncIssue || (status.unavailable ? 'This browser cannot hold returns.' : '');
        if (problem) message += ' ' + problem + ' Save a backpack before leaving.';
        note.hidden = false;
        note.classList.toggle('is-pivot', !!problem);
        if (note.textContent !== message) note.textContent = message;
      }
      return status.pending;
    }

    function updateUsageStrip() {
      var textEl = $('pw-usage-text');
      if (!textEl || typeof engine.getWeeklyUsage !== 'function') return;
      var u = engine.getWeeklyUsage(profile);
      var statusNote = u.met ? 'Weekly goal met!' : (u.remainingMinutes + ' min left this week');
      var qCount = getPendingSyncCount();
      var syncNote = qCount > 0 ? (' · ' + qCount + (qCount === 1 ? ' session awaiting confirmation' : ' sessions awaiting confirmation')) : '';
      textEl.textContent = u.known === false ? 'Weekly active time unavailable. This file has no dated activity.' + syncNote : 'Weekly active time: ' + u.weeklyMinutes + ' of ' + u.goalMin + ' min (' + statusNote + ' · pauses when idle' + syncNote + ')';
      var parent = textEl.parentNode;
      if (parent) {
        var retryBtn = $('pw-retry-sync');
        if (qCount > 0) {
          if (!retryBtn) {
            retryBtn = el('button', 'pw-btn pw-btn-quiet', 'Retry Hub Sync');
            retryBtn.type = 'button';
            retryBtn.id = 'pw-retry-sync';
            retryBtn.addEventListener('click', function () {
              if (!syncClient || !syncClient.isConfigured()) return;
              setFeedback('Checking district hub connection to upload queued sessions...', '');
              Promise.resolve(syncClient.flushQueue()).then(function (result) {
                updateUsageStrip();
                var left = getPendingSyncCount();
                var confirmed = result && result.ok && !left && !syncIssue;
                if (confirmed) {
                  setFeedback('The school hub confirmed the queued sessions.', 'good');
                } else if (result && result.error && /Apps Script|HTML|\/exec/i.test(result.error)) {
                  setFeedback(result.error + ' (' + left + ' session(s) remain queued on this device.)', 'pivot');
                } else {
                  setFeedback('Waiting for confirmation. Save a backpack if you need to leave.', '');
                }
              }).catch(function (err) {
                updateUsageStrip();
                var left = getPendingSyncCount();
                var prefix = (err && err.message && /Apps Script|HTML|\/exec/i.test(err.message)) ? (err.message + ' ') : 'Still offline — ';
                setFeedback(prefix + left + ' session(s) remain saved on this device.', '');
              });
            });
            parent.appendChild(retryBtn);
          }
          retryBtn.hidden = false;
        } else if (retryBtn) {
          retryBtn.hidden = true;
        }
      }
    }

    var RTL_LANGS = { ar: true, fa: true, ps: true, ur: true };

    function getBilingualPack(code) {
      if (!bilingual || !code) return null;
      if (typeof bilingual.getLanguagePack === 'function') return bilingual.getLanguagePack(code);
      return (bilingual.LANGUAGES && bilingual.LANGUAGES[code]) || null;
    }

    function renderBilingualNote() {
      var note = $('pw-bilingual-note');
      if (!note) return;
      var lang = String(profile.homeLanguage || 'en').trim().toLowerCase() || 'en';
      var pack = getBilingualPack(lang);
      var introText = (bilingual && bilingual.CHECK_INTROS && bilingual.CHECK_INTROS[lang])
        || (pack && pack.strings && (pack.strings.intro_check || pack.strings.intro))
        || '';
      if (lang === 'en' || !introText) {
        note.hidden = true;
        note.textContent = '';
        note.removeAttribute('dir');
        note.removeAttribute('lang');
        return;
      }
      var isRtl = Boolean((pack && pack.dir === 'rtl') || RTL_LANGS[lang]);
      if (isRtl) note.setAttribute('dir', 'rtl');
      else note.removeAttribute('dir');
      note.setAttribute('lang', lang);
      note.hidden = false;
      note.textContent = introText;
    }

    function populateLanguageSelect() {
      var sel = $('pw-home-lang');
      if (!sel || !bilingual) return;
      clear(sel);
      sel.appendChild(el('option', '', 'English')).value = 'en';
      var langs = Array.isArray(bilingual.ALL_LANGUAGES)
        ? bilingual.ALL_LANGUAGES
        : (Array.isArray(bilingual.SUPPORTED_LANGUAGES) ? bilingual.SUPPORTED_LANGUAGES : []);
      langs.forEach(function (code) {
        var meta = getBilingualPack(code);
        var label = meta && (meta.nativeName || meta.name)
          ? ((meta.name || code) + (meta.nativeName && meta.nativeName !== meta.name ? (' (' + meta.nativeName + ')') : ''))
          : code.toUpperCase();
        var opt = el('option', '', label);
        opt.value = code;
        if (profile.homeLanguage === code) opt.selected = true;
        sel.appendChild(opt);
      });
      if (!profile.homeLanguage || profile.homeLanguage === 'en') sel.value = 'en';
    }

    var catPoolIndexCache = null;

    function loadNextCatPool() {
      var btn = $('pw-load-cat-pool');
      if (typeof fetch !== 'function' || (window.location && window.location.protocol === 'file:')) {
        setFeedback('CAT word pools load automatically when hosted over HTTP/HTTPS; built-in items and tactile activities remain active offline.', '');
        return;
      }
      var idxPromise = catPoolIndexCache
        ? Promise.resolve(catPoolIndexCache)
        : fetch('packets_cat_pools/index.json')
            .then(function (r) { return r && r.ok ? r.json() : null; })
            .then(function (j) { catPoolIndexCache = j; return j; })
            .catch(function () { return null; });
      idxPromise.then(function (idxJson) {
        var totalPools = (idxJson && Array.isArray(idxJson.pools) && idxJson.pools.length) ? idxJson.pools.length : 10;
        var nextNum = (state.loadedCatPoolNum % totalPools) + 1;
        var pad = nextNum < 10 ? ('0' + nextNum) : String(nextNum);
        var relPath = (idxJson && Array.isArray(idxJson.pools) && idxJson.pools[nextNum - 1] && idxJson.pools[nextNum - 1].file)
          ? ('packets_cat_pools/' + idxJson.pools[nextNum - 1].file)
          : ('packets_cat_pools/pool-' + pad + '.json');
        return fetch(relPath).then(function (resp) { return resp && resp.ok ? resp.json() : null; }).then(function (poolJson) {
          if (!poolJson) {
            setFeedback('Could not load CAT pool ' + nextNum + ' right now.', '');
            return;
          }
          state.loadedCatPoolNum = nextNum;
          rebuildExtraItems(poolJson);
          if (btn) btn.textContent = 'Load 96 fresh words (Pool ' + ((nextNum % totalPools) + 1) + ')';
          setFeedback('Loaded 96 fresh pre-recorded words from Pool ' + nextNum + ' across Steps 3 to 10.', 'good');
          loadNextPracticeItem({ step: profile.currentStep });
        });
      }).catch(function () {
        setFeedback('Could not load CAT pool offline.', '');
      });
    }

    function loadCheckAudio(step) {
      var files = [
        'packets_pathway_book_audio/checks_01.js', 'packets_pathway_book_audio/checks_02.js',
        'packets_pathway_book_audio/checks_03.js', 'packets_pathway_book_audio/checks_04.js',
        'packets_pathway_book_audio/checks_05.js', 'packets_pathway_book_audio/checks_06.js',
        'packets_pathway_book_audio/checks_07.js', 'packets_pathway_book_audio/checks_08.js',
        'packets_pathway_book_audio/checks_09.js', 'packets_pathway_book_audio/checks_10.js',
        'packets_pathway_book_audio/checks_11.js', 'packets_pathway_book_audio/checks_12.js',
        'packets_pathway_book_audio/checks_13.js', 'packets_pathway_book_audio/checks_14.js',
        'packets_pathway_book_audio/checks_15.js', 'packets_pathway_book_audio/checks_16.js',
      ];
      if (!files[step - 1]) return Promise.resolve(null);
      return loadAudioScript('checks_' + step, files[step - 1], function () {
        return root.AlloPathwayCheckAudio && root.AlloPathwayCheckAudio[step];
      });
    }

    function startCapstone(stepNum) {
      if (!generators || !builder || !builder.storyPanel) return;
      var s = Number(stepNum || profile.currentStep || 1);
      var cs = engine.openStoryCheck(profile, generators.getCapstonesForStep(s));
      if (!cs) {
        setFeedback('No Story Check found for this step.', '');
        return;
      }
      stopNarration();
      state.mode = 'capstone';
      state.capstoneState = cs;
      var intro = cs.practice || cs.readAloud ? 'You have already tried this story. This round is practice.' :
        (cs.index ? 'Welcome back. Your first answer is saved.' : 'Read or listen, then answer two questions.');
      setFeedback(intro, '');
      renderAll();
      if (currentStoryPanel) currentStoryPanel.heading.focus();
    }

    function answerStoryCheck(cs, question, index) {
      var cap = cs.capstone;
      if (cs !== state.capstoneState || state.mode !== 'capstone') return;
      var result = engine.submitStoryChoice(profile, cs, question, index);
      if (!result) return;
      markUserActive();
      if (!result.complete) {
        persistIfEnabled();
        setFeedback(result.correct ? 'Check the next question.' : 'Reread the story for the next question.', result.correct ? 'good' : '');
        renderAll();
        if (currentStoryPanel) currentStoryPanel.heading.focus();
        return;
      }
      var passed = result.passed;
      var message = (result.practice ? 'Story practice' : 'Story Check') + ' finished. ' + cs.right + ' of ' + cap.questions.length + ' right.';
      if (result.practice) message += cs.readAloud ? ' Listening practice saved. Use a new passage for an independent check.' :
        profile.schoolMode ? ' Repeated stories stay available for practice. Ask your teacher for a new text.' :
          ' Your first result is saved. Come back another day for a new check.';
      else if (passed) message += ' Step ' + cap.step + ' Story badge earned!';
      else message += ' Reread and look for a clue about this question. ' + cs.answers.find(function (a) { return !a.correct; }).prompt;
      if (profile.currentStep !== cap.step) {
        if (profile.currentStep >= 11) profile.skin = 'cards';
        message += ' You unlocked Step ' + profile.currentStep + '.';
        setViewMode(state.viewMode);
    populateStepSelect();
      }
      persistIfEnabled();
      flushSyncNow();
      setFeedback(message, passed ? 'good' : '');
      loadNextPracticeItem({ step: profile.currentStep });
    }

    // Lazy phoneme & letter audio banks (audio_bank/phonemes.json & audio_bank/letters.json)
    var phonemeBankPromise = null;
    var letterBankPromise = null;
    // A folder opened directly from a drive cannot fetch the JSON banks
    // in many browsers. Step 1 includes the same bank recordings for this case.
    function recordedKeys(group) {
      return loadPracticeAudio(1).then(function (data) {
        if (!data) return null;
        var out = Object.create(null), prefix = group + ':';
        Object.keys(data).forEach(function (key) {
          if (key.indexOf(prefix) === 0) out[key.slice(prefix.length)] = data[key];
        });
        return out;
      });
    }
    function readKeys(file, group) {
      if (typeof fetch !== 'function' || (window.location && window.location.protocol === 'file:')) return recordedKeys(group);
      return fetch(file).then(function (response) { return response && response.ok ? response.json() : null; })
        .catch(function () { return null; }).then(function (data) { return data || recordedKeys(group); });
    }
    function loadPhonemeBank() {
      if (!phonemeBankPromise) {
        phonemeBankPromise = readKeys('audio_bank/phonemes.json', 'sounds').then(function (b) {
          if (!b) phonemeBankPromise = null;
          return b;
        });
      }
      return phonemeBankPromise;
    }
    function loadLetterBank() {
      if (!letterBankPromise) {
        letterBankPromise = readKeys('audio_bank/letters.json', 'letters').then(function (b) {
          if (!b) letterBankPromise = null;
          return b;
        });
      }
      return letterBankPromise;
    }

    function isSrQuiet() {
      try {
        if (root.AlloPathwaySpeech && typeof root.AlloPathwaySpeech.isScreenReaderQuiet === 'function' && root.AlloPathwaySpeech.isScreenReaderQuiet()) {
          return true;
        }
        if (window.AlloPacketUdl && typeof window.AlloPacketUdl.isScreenReaderQuiet === 'function' && window.AlloPacketUdl.isScreenReaderQuiet()) {
          return true;
        }
        var docEl = document && document.documentElement;
        if (docEl && docEl.dataset && (docEl.dataset.udlSrQuiet === '1' || docEl.dataset.alloSrQuiet === '1')) {
          return true;
        }
      } catch (_) {}
      return false;
    }

    function playRecording(uri, fallbackText, ticket, finished, fallbackFinished, karaokeTarget, karaokeText, userInitiated) {
      if (ticket !== audioTicket) return false;
      if (isSrQuiet() && !userInitiated) return false;
      var failed = false;
      function fallback(err) {
        if (failed || ticket !== audioTicket) return false;
        failed = true;
        clearPromptKaraoke();
        if (err && err.name === 'NotAllowedError') {
          clearSpeakingHighlights();
          if (listening) listening.reveal(true);
          if (speech && speech.notice) speech.notice(listening ?
            'Press Play to hear the question and choices.' : 'Tap the listen button to start audio.');
          return false;
        }
        if (typeof fallbackText === 'function') return fallbackText();
        if (!fallbackText) {
          clearSpeakingHighlights();
          if (listening) listening.reveal();
          if (speech && speech.notice) speech.notice('This sound recording is unavailable. Ask someone to model the sound.');
          return false;
        }
        return speakText(fallbackText, afterFallback, karaokeTarget, userInitiated ? { userInitiated: true } : undefined);
      }
      var afterFallback = arguments.length > 4 ? fallbackFinished : finished;
      if (typeof uri !== 'string' || !/^data:audio\//i.test(uri) || typeof Audio !== 'function') return fallback();
      try {
        var audio = new Audio(uri);
        activeAudioEl = audio;
        audio.playbackRate = state.slowPace ? 0.85 : 1.0;
        audio.onerror = fallback;
        audio.onended = function () {
          if (ticket !== audioTicket || activeAudioEl !== audio) return;
          activeAudioEl = null;
          clearPromptKaraoke();
          if (finished) finished();
        };
        if (karaokeTarget) {
          var startTrack = function () {
            if (ticket === audioTicket && activeAudioEl === audio) {
              startAudioKaraoke(audio, ticket, karaokeTarget, karaokeText || (typeof fallbackText === 'string' ? fallbackText : ''));
            }
          };
          audio.onplaying = startTrack;
          startTrack();
        }
        var p = audio.play();
        if (p && typeof p.catch === 'function') p.catch(fallback);
        return true;
      } catch (_) { return fallback(); }
    }

    function playPhonemeClip(key, fallbackWord, finished) {
      var k = String(key || '').toLowerCase().trim();
      if (!k) return Promise.resolve(false);
      stopAudio();
      var ticket = audioTicket;
      return loadPhonemeBank().then(function (bank) {
        return playRecording(bank && bank[k], '', ticket, finished, undefined, undefined, undefined, true);
      });
    }
    function playLetterClip(key, finished) {
      var k = String(key || '').toLowerCase().trim();
      if (!k) return Promise.resolve(false);
      stopAudio();
      var ticket = audioTicket;
      return loadLetterBank().then(function (bank) {
        return playRecording(bank && bank[k], 'letter ' + k, ticket, finished, undefined, undefined, undefined, true);
      });
    }

    // Question recordings and individual word shards load only when requested.
    var audioIndexPromise = null;
    var shardCache = Object.create(null);
    var activeAudioEl = null;
    var audioTicket = 0;
    var bookHighlightTimer = null;
    var promptKaraokeTimer = null;
    var bookBankLoads = Object.create(null);

    function clearPromptKaraoke() {
      if (promptKaraokeTimer != null) {
        clearInterval(promptKaraokeTimer);
        promptKaraokeTimer = null;
      }
      ['pw-stage-host', 'pw-hilo-drawer'].forEach(function (id) {
        var host = $(id);
        if (!host || typeof host.querySelectorAll !== 'function') return;
        var lit = host.querySelectorAll('.pw-prompt-word.is-speaking-word');
        for (var i = 0; i < lit.length; i += 1) {
          lit[i].classList.remove('is-speaking-word');
          lit[i].removeAttribute('data-pw-speaking-word');
        }
      });
    }

    function ensureKaraokeSpans(node) {
      if (!node || typeof node.querySelectorAll !== 'function') return [];
      var existing = node.querySelectorAll('.pw-prompt-word');
      if (existing.length) return Array.prototype.slice.call(existing);
      var raw = String(node.textContent || '');
      if (!raw.trim()) return [];
      var re = /([A-Za-z0-9]+(?:['\u2019-][A-Za-z0-9]+)*)/g;
      var spans = [];
      var last = 0;
      var m;
      var idx = 0;
      node.textContent = '';
      while ((m = re.exec(raw)) !== null) {
        if (m.index > last) node.appendChild(document.createTextNode(raw.slice(last, m.index)));
        var sp = el('span', 'pw-prompt-word mpw-prompt-word', m[1]);
        sp.setAttribute('data-pw-word-idx', String(idx));
        node.appendChild(sp);
        spans.push(sp);
        idx += 1;
        last = m.index + m[1].length;
      }
      if (last < raw.length) node.appendChild(document.createTextNode(raw.slice(last)));
      return spans;
    }

    function computeFallbackWordTimeline(text) {
      var speechApi = root.AlloPathwaySpeech;
      if (speechApi && typeof speechApi.computeWordTimeline === 'function') {
        return speechApi.computeWordTimeline(text);
      }
      var src = String(text || '');
      var re = /[A-Za-z0-9]+(?:['\u2019-][A-Za-z0-9]+)*/g;
      var tokens = [];
      var m;
      while ((m = re.exec(src)) !== null) {
        var w = Math.max(2, m[0].length) + 1.4;
        tokens.push({ word: m[0], weight: w });
      }
      var total = tokens.reduce(function (a, b) { return a + b.weight; }, 0) || 1;
      var acc = 0;
      tokens.forEach(function (t) {
        t.fracStart = acc / total;
        acc += t.weight;
        t.fracEnd = acc / total;
      });
      return tokens;
    }

    function wordIndexForProgress(timeline, progress) {
      var speechApi = root.AlloPathwaySpeech;
      if (speechApi && typeof speechApi.wordIndexForProgress === 'function') {
        return speechApi.wordIndexForProgress(timeline, progress);
      }
      if (!Array.isArray(timeline) || !timeline.length) return -1;
      var p = Math.max(0, Math.min(0.9999, Number(progress) || 0));
      for (var i = 0; i < timeline.length; i += 1) {
        if (p < timeline[i].fracEnd) return i;
      }
      return timeline.length - 1;
    }

    function highlightKaraokeSpan(spans, idx) {
      if (!Array.isArray(spans) || !spans.length) return;
      var clamped = Math.max(0, Math.min(spans.length - 1, Number(idx) || 0));
      for (var i = 0; i < spans.length; i += 1) {
        var on = i === clamped;
        spans[i].classList.toggle('is-speaking-word', on);
        if (on) spans[i].setAttribute('data-pw-speaking-word', 'true');
        else spans[i].removeAttribute('data-pw-speaking-word');
      }
    }

    function startAudioKaraoke(audio, ticket, targetNode, spokenText) {
      clearPromptKaraoke();
      if (!targetNode || !audio) return;
      var spans = ensureKaraokeSpans(targetNode);
      if (!spans.length) return;
      var timeline = computeFallbackWordTimeline(spokenText || targetNode.textContent || '');
      if (!timeline.length) return;
      var lastIdx = -1;
      var mapIdx = function (ti) {
        if (timeline.length === spans.length) return Math.max(0, Math.min(spans.length - 1, ti));
        var ratio = timeline.length > 1 ? (ti / (timeline.length - 1)) : 0;
        return Math.round(ratio * (spans.length - 1));
      };
      var emit = function (ti) {
        var si = mapIdx(ti);
        if (si !== lastIdx) {
          lastIdx = si;
          highlightKaraokeSpan(spans, si);
        }
      };
      emit(0);
      promptKaraokeTimer = setInterval(function () {
        if (ticket !== audioTicket || !audio || audio.paused) return;
        if (isFinite(audio.duration) && audio.duration > 0) {
          emit(wordIndexForProgress(timeline, (audio.currentTime || 0) / audio.duration));
        }
      }, 55);
    }

    function promptKaraokeNodeForPart(part, litNode) {
      if (!part || part[0] !== 'lines') return null;
      if (litNode && litNode.tagName && litNode.tagName.toUpperCase() === 'H3') return litNode;
      var h3 = document.querySelector('#pw-stage-host h3');
      if (!h3) return null;
      var h3Norm = cleanForSpeech(h3.textContent || '').toLowerCase();
      var partNorm = cleanForSpeech(part[1] || '').toLowerCase();
      if (h3Norm && partNorm && (h3Norm === partNorm || partNorm.indexOf(h3Norm) >= 0 || h3Norm.indexOf(partNorm) >= 0)) {
        return h3;
      }
      return null;
    }

    function loadBookAudio(step) {
      var first = Math.floor((step - 1) / 4) * 4 + 1;
      var files = {
        1: 'packets_pathway_book_audio/steps_01_04.js',
        5: 'packets_pathway_book_audio/steps_05_08.js',
        9: 'packets_pathway_book_audio/steps_09_12.js',
        13: 'packets_pathway_book_audio/steps_13_16.js',
      };
      if (!files[first]) return Promise.resolve(null);
      return loadAudioScript(first, files[first], function () {
        return root.AlloPathwayBookAudio && root.AlloPathwayBookAudio[first];
      });
    }

    function loadAudioScript(first, file, loaded) {
      if (loaded()) return Promise.resolve(loaded());
      if (!bookBankLoads[first]) {
        bookBankLoads[first] = new Promise(function (resolve) {
          var script = document.createElement('script');
          var finish = function () {
            clearTimeout(timeout);
            script.onload = script.onerror = null;
            if (script.parentNode) script.parentNode.removeChild(script);
            delete bookBankLoads[first];
            resolve(loaded() || null);
          };
          var timeout = setTimeout(finish, 8000);
          script.src = file;
          script.onload = script.onerror = finish;
          document.head.appendChild(script);
        });
      }
      return bookBankLoads[first];
    }

    // Only published prompts are keys. Recordings load from this same site
    // after a listen action. No account, learner code or response is sent.
    var rememberedAudio = [];
    function hasQuestionAudio(step) {
      return builder && builder.stepMedia && (root.AlloPathwayRecordings || []).indexOf(builder.stepMedia(step).practiceFile) >= 0;
    }
    function loadPracticeAudio(n, extra) {
      if (!Number.isInteger(n) || n < 1 || n > (extra ? 128 : 16)) return Promise.resolve(null);
      var file = (extra ? 'support_' : 'lesson_') + String(n).padStart(extra ? 3 : 2, '0');
      var address = 'packets_pathway_book_audio/' + file + '.js';
      if ((root.AlloPathwayRecordings || []).indexOf(address) < 0) return Promise.resolve(null);
      var index = rememberedAudio.indexOf(file);
      if (index !== -1) rememberedAudio.splice(index, 1);
      rememberedAudio.push(file);
      return loadAudioScript('practice-' + file, address, function () {
        return root.AlloPathwayPracticeAudio && root.AlloPathwayPracticeAudio[file];
      }).then(function (bank) {
        // Avoid retaining a full day's lesson audio as learners change stations.
        while (rememberedAudio.length > 10) {
          var old = rememberedAudio.shift();
          if (root.AlloPathwayPracticeAudio) delete root.AlloPathwayPracticeAudio[old];
        }
        return bank;
      });
    }

    function playPractice(parts, step, finished, pressed) {
      stopAudio();
      var ticket = audioTicket, at = 0;
      var targets = (pressed || (parts.length && parts[0][0] === 'lines')) ?
        builder.soundTargets($('pw-stage-host'), parts, pressed) : [];
      var lit = null;
      var natural = state.naturalVoice && root.AlloPathwaySpeech && root.AlloPathwaySpeech.readyVoice();
      function fallback(part, done, karaokeNode) {
        if (ticket !== audioTicket) return false;
        if (part[0] === 'sounds') return playRecording('', '', ticket);
        if (!speech) { revealListeningWords(); return false; }
        var spans = karaokeNode ? ensureKaraokeSpans(karaokeNode) : [];
        var opts = spans.length ? {
          onWordIndex: function (idx) {
            if (ticket === audioTicket) highlightKaraokeSpan(spans, idx);
          },
        } : undefined;
        return speech.speak(part[1], state.slowPace ? 0.85 : 0.96, function () {
          clearPromptKaraoke();
          if (done) done();
        }, revealListeningWords, opts);
      }
      function start(bank) {
        function next() {
          if (ticket !== audioTicket) return false;
          clearPromptKaraoke();
          if (lit) lit.classList.remove('is-speaking');
          lit = targets[at];
          if (lit) lit.classList.add('is-speaking');
          var part = parts[at++];
          if (!part) { if (finished) finished(); return false; }
          var id = narration.id(part), group = part[0], text = part[1];
          var karaokeNode = promptKaraokeNodeForPart(part, lit);
          var done = at < parts.length ? function () { afterSpeech(next); } : finished;
          if (natural && group === 'lines') return fallback(part, done, karaokeNode);
          function play(uri) {
            if (ticket !== audioTicket) return false;
            if (!uri) return fallback(part, done, karaokeNode);
            return playRecording(uri, function () { return fallback(part, done, karaokeNode); }, ticket, done, undefined, karaokeNode, text);
          }
          if (bank && bank[id]) return play(bank[id]);
          function supplementary(uri) {
            if (ticket !== audioTicket) return false;
            if (uri) return play(uri);
            return loadPracticeAudio(narration.bucket(id), true).then(function (pool) { return play(pool && pool[id]); });
          }
          if (group === 'words') return wordRecording(text).then(supplementary);
          if (group === 'sounds') return loadPhonemeBank().then(function (b) { return supplementary(b && b[text]); });
          if (group === 'letters') return loadLetterBank().then(function (b) { return supplementary(b && b[text]); });
          return supplementary();
        }
        return next();
      }
      if (natural) return start(null);
      return loadPracticeAudio(Number(step || profile.currentStep)).then(start);
    }

    function loadPictureAudio() {
      return loadAudioScript('pictures', 'packets_pathway_picture_audio.js', function () {
        return root.AlloPathwayPictureAudio;
      });
    }

    // A single ticket owns the whole sequence. A second tap or a new item
    // cancels pending downloads and pauses as well as the active recording.
    function playPictureParts(parts, finished) {
      stopAudio();
      var ticket = audioTicket;
      var at = 0;
      return loadPictureAudio().then(function (bank) {
        function next() {
          if (ticket !== audioTicket || at >= parts.length) return false;
          var part = parts[at++], group = part[0], label = part[1];
          var uri = bank && bank[group] && bank[group][label];
          var done = at < parts.length ? function () { afterSpeech(next); } : finished;
          var cue;
          if (group === 'lines' && at > 1) clearSpeakingHighlights();
          if (group === 'words') {
            var models = document.querySelectorAll('#pw-stage-host [data-model-word]');
            Array.prototype.forEach.call(models, function (model) {
              model.classList.remove('is-speaking');
              if (model.getAttribute('data-model-word') === label) cue = model;
            });
            if (cue) cue.classList.add('is-speaking');
          }
          if (group === 'sounds') {
            if (uri) return playRecording(uri, '', ticket, done);
            return loadPhonemeBank().then(function (sounds) {
              return playRecording(sounds && sounds[label], '', ticket, done);
            });
          }
          if (!uri && group === 'words') return playWordClip(label, '', done);
          return playRecording(uri, label, ticket, done);
        }
        return next();
      });
    }

    function playPictureAudio(group, entries, finished) {
      var labels = Array.isArray(entries) ? entries : [entries];
      return playPictureParts(labels.map(function (label) { return [group, label]; }), finished);
    }

    function earlierPicture(it, br) {
      var attempt = br && br.attempts && br.attempts[0];
      if (!attempt || attempt.phase !== 'standard' || attempt.correct) return '';
      return it.pictureChoices[attempt.choiceIndex] || '';
    }

    function pictureParts(it, phase) {
      var clips = it.listening, lesson = it.microLesson;
      if (phase === 'micro_lesson') {
        return clips.check.concat([['lines', lesson.checkPrompt]]);
      }
      if (phase === 'guided') {
        var compare = clips.compare[earlierPicture(it, state.branchState)];
        return (compare || clips.model).concat([['lines', it.prompt]]);
      }
      // In the first independent match, the child hears the anchor in the
      // question. Isolating it on request is a teaching turn with two choices.
      return [['lines', it.prompt]];
    }

    function readPictureRound(it, phase) {
      var answers = phase === 'micro_lesson' ? it.microLesson.checkChoices
        : phase === 'guided' ? it.guidedPictureChoices : it.pictureChoices;
      playPictureParts(pictureParts(it, phase), function () {
        if (state.audioFirstK1 || listening) afterSpeech(function () { speakChoicesWithHighlight(answers); });
        else clearSpeakingHighlights();
      });
    }

    function modelSound(it, br) {
      if (br !== state.branchState || it !== state.activeItem) return;
      markUserActive();
      if (br.phase === 'standard') {
        if (!engine.requestClue(br)) return;
        stopNarration();
        setFeedback('Listen, then choose. This is guided practice.', '');
        renderAll();
        focusReadingHeading('pw-stage-heading');
        // The button explicitly requests playback, even with auto-read off.
        if (!autoReadPractice()) {
          if (it.listening) readPictureRound(it, 'guided');
          else playPractice(narration.hint(it), it.step, clearSpeakingHighlights);
        }
        return;
      }
      if (it.listening) {
        var plan = br.phase === 'micro_lesson' ? it.listening.transfer : it.listening.example;
        playPictureParts(plan, clearSpeakingHighlights);
      } else playPractice(narration.soundClue(it), it.step, clearSpeakingHighlights);
    }

    function cleanForSpeech(text) {
      return String(text || '')
        .replace(/\[([^\]]+)\]/g, '$1')
        .replace(/\s*·\s*/g, ', ')
        .replace(/\s*->\s*/g, ' becomes ')
        .replace(/\s*<->\s*/g, ' opposite of ')
        .replace(/___+/g, 'blank')
        .replace(/\s+/g, ' ')
        .trim();
    }

    var speech = root.AlloPathwaySpeech && root.AlloPathwaySpeech.create('pw', {
      stop: stopNarration,
      preview: function () { speakText('Let us read together.'); },
      useHeart: function () { return state.naturalVoice; },
      setHeart: function (on) {
        state.naturalVoice = profile.naturalVoice = on;
        persistIfEnabled();
      },
    });

    function stopAudio() {
      audioTicket++;
      if (currentStoryPanel) currentStoryPanel.stop();
      if (root.AlloPathwayPassage) root.AlloPathwayPassage.stop();
      if (bookHighlightTimer != null) {
        clearInterval(bookHighlightTimer);
        bookHighlightTimer = null;
      }
      clearPromptKaraoke();
      var pause = $('pw-book-pause');
      if (pause) pause.hidden = true;
      if (state.speakSeqTimer) {
        clearTimeout(state.speakSeqTimer);
        state.speakSeqTimer = null;
      }
      if (activeAudioEl) {
        try { activeAudioEl.pause(); activeAudioEl.currentTime = 0; } catch (_) {}
        activeAudioEl = null;
      }
      if (state.hiLoAudioEl) {
        try { state.hiLoAudioEl.pause(); } catch (_) {}
        state.hiLoAudioEl = null;
      }
      if (speech) speech.cancel();
    }

    function stopNarration() {
      clearSpeakingHighlights();
      stopAudio();
    }

    function revealListeningWords() {
      clearSpeakingHighlights();
      if (listening) listening.reveal();
    }

    function autoReadPractice() {
      if (isSrQuiet()) return false;
      if (state.celebration || (state.kioskRoster.length && !state.kioskActiveCode) || document.visibilityState === 'hidden') return false;
      if (listeningTask(state.activeItem)) return listenPrefs.auto;
      return state.autoRead || (state.audioFirstK1 && profile.currentStep <= 2 && listenPrefs.auto);
    }

    function speakText(text, finished, karaokeNode, speakOpts) {
      var cleaned = cleanForSpeech(text);
      if (!cleaned || !speech) { revealListeningWords(); return false; }
      var userInitiated = !!(speakOpts && speakOpts.userInitiated === true);
      if (isSrQuiet() && !userInitiated) { revealListeningWords(); return false; }
      stopAudio();
      var ticket = audioTicket;
      var spans = karaokeNode ? ensureKaraokeSpans(karaokeNode) : [];
      var opts = {};
      if (userInitiated) opts.userInitiated = true;
      if (spans.length) {
        opts.onWordIndex = function (idx) {
          if (ticket === audioTicket) highlightKaraokeSpan(spans, idx);
        };
      }
      return speech.speak(cleaned, state.slowPace ? 0.85 : 0.96, function () {
        clearPromptKaraoke();
        if (finished) finished();
      }, revealListeningWords, (opts.onWordIndex || opts.userInitiated) ? opts : undefined);
    }

    function loadAudioIndex() {
      if (audioIndexPromise) return audioIndexPromise;
      if (typeof fetch !== 'function' || (window.location && window.location.protocol === 'file:')) {
        audioIndexPromise = Promise.resolve(null);
        return audioIndexPromise;
      }
      audioIndexPromise = fetch('word_audio_shards/index.json')
        .then(function (resp) { return resp && resp.ok ? resp.json() : null; })
        .catch(function () { return null; });
      return audioIndexPromise;
    }

    function wordRecording(clean) {
      return loadAudioIndex().then(function (idx) {
        var shardId = idx && idx.words ? idx.words[clean] : '';
        var name = idx && idx.shards && idx.shards[shardId] && idx.shards[shardId].file;
        if (!name || !/^[a-z0-9_][a-z0-9_-]*\.json$/.test(name)) return '';
        if (!shardCache[name]) {
          shardCache[name] = fetch('word_audio_shards/' + name)
            .then(function (resp) { return resp && resp.ok ? resp.json() : null; })
            .catch(function () { return null; })
            .then(function (data) {
              if (!data) delete shardCache[name];
              return data;
            });
        }
        return shardCache[name].then(function (shard) { return shard && shard[clean]; });
      }).catch(function () { return ''; });
    }

    function playWordClip(word, directUri, finished) {
      var clean = String(word || '').toLowerCase().replace(/[^a-z'-]/g, '').trim();
      if (!clean && !directUri) return Promise.resolve(false);
      stopAudio();
      var ticket = audioTicket;
      function play(uri) { return playRecording(uri, clean, ticket, finished, undefined, undefined, undefined, true); }
      if (directUri) return Promise.resolve(play(directUri));
      return wordRecording(clean).then(function (uri) {
        if (ticket !== audioTicket) return false;
        if (!uri) {
          return playPractice([['words', clean]], profile.currentStep, finished);
        }
        return play(uri);
      });
    }

    function guideTip(item) {
      var hint = String(item.guidedHint || '').trim();
      var cue = String(item.visualCue || '').toLowerCase();
      return cue.includes(hint.toLowerCase().replace(/[.!?]+$/, '')) ? '' : hint;
    }

    function spokenClue(item) {
      var hint = guideTip(item);
      return 'Visual clue: ' + (item.visualCue || '') + (hint ? '. Strategy tip: ' + hint : '');
    }

    function soundSymbol() {
      var ns = 'http://www.w3.org/2000/svg';
      var icon = document.createElementNS(ns, 'svg');
      icon.setAttribute('viewBox', '0 0 24 24');
      icon.setAttribute('width', '18');
      icon.setAttribute('height', '18');
      icon.setAttribute('aria-hidden', 'true');
      icon.setAttribute('focusable', 'false');
      var path = document.createElementNS(ns, 'path');
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke', 'currentColor');
      path.setAttribute('stroke-width', '2');
      path.setAttribute('stroke-linecap', 'round');
      path.setAttribute('stroke-linejoin', 'round');
      path.setAttribute('d', 'M3 9H7L12 5V19L7 15H3Z M16 8Q20 12 16 16 M19 5Q26 12 19 19');
      icon.appendChild(path);
      return icon;
    }

    function appendChoice(target, button, value, index, item) {
      if (!narration.soundOption(value)) {
        button.textContent = narration.display(value);
        target.appendChild(button);
        return;
      }
      // A sound choice has two distinct actions. Listening must never answer.
      var pair = el('div', 'pw-sound-choice');
      var hear = el('button', 'pw-btn pw-btn-quiet pw-btn-listen', 'Hear sound ' + (index + 1));
      hear.type = 'button';
      hear.setAttribute('data-replay-sound', String(index));
      hear.addEventListener('click', function () {
        if (!hear.isConnected) return;
        markUserActive();
        clearSpeakingHighlights();
        if (state.mode === 'placement' && state.placementSession) {
          state.placementSession.listenRequested = true;
          savePlacement();
        } else if (state.branchState) state.branchState.listenRequested = true;
        hear.classList.add('is-speaking');
        playPractice(narration.label(value), item.step, clearSpeakingHighlights);
      });
      button.textContent = 'Choose ' + (index + 1);
      pair.appendChild(hear);
      pair.appendChild(button);
      target.appendChild(pair);
    }

    function addPracticeReplay(host, it, label, parts, which) {
      if (!parts.length) return;
      var b = el('button', 'pw-btn pw-btn-quiet pw-btn-listen', label);
      b.type = 'button';
      b.setAttribute('data-pw-listen', which);
      b.addEventListener('click', function () {
        if (!b.isConnected || state.activeItem !== it || !state.branchState) return;
        markUserActive();
        state.branchState.listenRequested = true;
        clearSpeakingHighlights();
        playPractice(parts, it.step, clearSpeakingHighlights);
      });
      host.appendChild(b);
    }

    function currentPlan(it, turn) {
      if (it.itemType === 'word_chain_swap' && turn !== 'mini' && state.tactileDraft && it === state.activeItem) {
        var draft = state.tactileDraft;
        if (draft.correction) return narration.correctChange(it.chain[draft.rungIdx], draft.correction);
        return narration.plan(it, turn, draft.rungIdx);
      }
      return narration.plan(it, turn);
    }

    function buildAudioRow(config) {
      var row = el('div', 'pw-audio-row');
      row.addEventListener('click', function (event) {
        if (config.fullQuestion && !event.target.closest('[data-pw-listen]')) return;
        if (state.mode === 'practice' && state.branchState) state.branchState.listenRequested = true;
        if (state.mode === 'placement' && state.placementSession) {
          state.placementSession.listenRequested = true;
          savePlacement();
        }
      }, true);
      var listenBtn = el('button', 'pw-btn pw-btn-quiet pw-btn-listen', config.promptLabel || 'Listen to question');
      listenBtn.type = 'button';
      listenBtn.setAttribute('data-pw-listen', 'prompt');
      listenBtn.addEventListener('click', function () {
        if (config.fullQuestion) { speakCurrentActivePrompt(); return; }
        if (config.onListen) config.onListen();
        if (config.pictureParts) playPictureParts(config.pictureParts, clearSpeakingHighlights);
        else if (config.item) playPractice(currentPlan(config.item, config.turn), config.item.step, clearSpeakingHighlights);
      });
      row.appendChild(listenBtn);

      if (config.phonemeKey || config.onSound) {
        var phBtn = el('button', 'pw-btn pw-btn-quiet pw-btn-listen', config.soundLabel || 'Hear the sound');
        phBtn.type = 'button';
        phBtn.setAttribute('data-pw-listen', 'phoneme');
        if (config.soundHelp) phBtn.setAttribute('data-pw-help', 'clue');
        phBtn.addEventListener('click', function () {
          if (config.onSound) config.onSound();
          else playPhonemeClip(config.phonemeKey);
        });
        row.appendChild(phBtn);
      }
      if (config.letterKey) {
        var ltBtn = el('button', 'pw-btn pw-btn-quiet pw-btn-listen', '🔊 Hear letter name');
        ltBtn.type = 'button';
        ltBtn.setAttribute('data-pw-listen', 'letter');
        ltBtn.addEventListener('click', function () {
          playLetterClip(config.letterKey);
        });
        row.appendChild(ltBtn);
      }
      if (config.singleWord) {
        var wordBtn = el('button', 'pw-btn pw-btn-quiet pw-btn-listen', config.wordLabel || '🔊 Hear word');
        wordBtn.type = 'button';
        wordBtn.setAttribute('data-pw-listen', 'word');
        wordBtn.addEventListener('click', function () {
          playWordClip(config.singleWord, config.audioDataUri || '');
        });
        row.appendChild(wordBtn);
      }

      if (Array.isArray(config.choices) && config.choices.length) {
        var chBtn = el('button', 'pw-btn pw-btn-quiet pw-btn-listen', '🔊 Hear choices');
        chBtn.type = 'button';
        chBtn.setAttribute('data-pw-listen', 'choices');
        chBtn.addEventListener('click', function () {
          speakChoicesWithHighlight(config.choices, config.item, config.turn);
        });
        row.appendChild(chBtn);
      }

      if (config.extraLabel && config.extraSpeech) {
        var exBtn = el('button', 'pw-btn pw-btn-quiet', config.extraLabel);
        exBtn.type = 'button';
        exBtn.setAttribute('data-pw-listen', 'extra');
        exBtn.addEventListener('click', function () {
          if (config.pictureHint) playPictureAudio('lines', config.pictureHint);
          else if (config.item) playPractice(narration.hint(config.item), config.item.step, clearSpeakingHighlights);
          else speakText(config.extraSpeech);
        });
        row.appendChild(exBtn);
      }
      if (config.picture || config.fullQuestion) {
        var labels = { prompt: config.fullQuestion ? 'Play' : 'Question', word: 'Word', phoneme: config.shortSound || 'Sound', choices: 'Choices', extra: 'Tip' };
        Array.prototype.forEach.call(row.children, function (button) {
          var label = labels[button.getAttribute('data-pw-listen')];
          if (!label) return;
          var full = button.textContent.replace('🔊', '').trim();
          button.setAttribute('aria-label', full);
          button.textContent = '';
          var short = el('span', 'pw-sound-short');
          short.appendChild(soundSymbol());
          short.appendChild(document.createTextNode(label));
          button.appendChild(short);
          button.appendChild(el('span', 'pw-sound-long', full));
        });
      }
      return row;
    }

    function clearSpeakingHighlights() {
      if (state.speakSeqTimer) {
        clearTimeout(state.speakSeqTimer);
        state.speakSeqTimer = null;
      }
      clearPromptKaraoke();
      document.querySelectorAll('#pw-stage-host .is-speaking, #pw-hilo-drawer .is-speaking').forEach(function (n) {
        n.classList.remove('is-speaking');
      });
    }

    // The pause starts when the clip or utterance ends, even on a slow device.
    function afterSpeech(next) {
      var ticket = audioTicket;
      state.speakSeqTimer = setTimeout(function () {
        if (ticket === audioTicket) next();
      }, state.slowPace ? 280 : 135);
    }

    function speakChoicesWithHighlight(choices, item, turn) {
      clearSpeakingHighlights();
      var btns = Array.prototype.slice.call(document.querySelectorAll('#pw-stage-host .pw-choice-btn, #pw-stage-host .pw-pic-card'));
      var idx = 0;
      function stepNext() {
        clearSpeakingHighlights();
        if (!Array.isArray(choices) || idx >= choices.length) return;
        if (btns[idx]) btns[idx].classList.add('is-speaking');
        var label = typeof choices[idx] === 'string' ? choices[idx] : (choices[idx] && choices[idx].word ? choices[idx].word : String(idx + 1));
        var done = function () { afterSpeech(stepNext); };
        if (btns[idx] && btns[idx].classList.contains('pw-pic-card')) {
          playPictureAudio('words', label, done);
        } else if (item) {
          playPractice(narration.option(label, item, turn === 'mini' ? 'micro_lesson' : 'standard'), item.step, done);
        } else if (/^[a-zA-Z]$/.test(label.trim())) {
          playLetterClip(label.trim().toLowerCase(), done);
        } else if (/^[a-zA-Z]{2,16}$/.test(label.trim())) {
          playWordClip(label.trim(), '', done);
        } else {
          speakText('Choice ' + (idx + 1) + ': ' + label, done);
        }
        idx += 1;
      }
      stepNext();
    }

    function speakCurrentActivePrompt(automatic) {
      clearSpeakingHighlights();
      if (!narration) return;
      if (state.mode !== 'placement' && state.mode !== 'practice') {
        var listen = document.querySelector('#pw-stage-host [data-pw-listen="prompt"]');
        if (listen) listen.click();
        return;
      }
      var h3 = document.querySelector('#pw-stage-host h3');
      if (h3) h3.classList.add('is-speaking');
      if (state.mode === 'placement' && state.placementSession) {
        if (state.placementSession.done) {
          var proof = document.querySelector('#pw-stage-host [data-pw-listen="prompt"]');
          if (proof) proof.click();
          return;
        }
        state.placementSession.listenRequested = true;
        savePlacement();
        var pi = engine.getCurrentPlacementItem(state.placementSession);
        if (pi) playPractice(narration.prompt(pi), pi.step, clearSpeakingHighlights);
        return;
      }
      var it = state.activeItem;
      var br = state.branchState;
      if (!it || !br) return;
      var hearing = listeningTask(it);
      if (hearing && listening && listening.resumeAuto()) automatic = true;
      if (automatic !== true || !hearing) br.listenRequested = true;
      if (it.itemType === 'picture_sound_match') {
        if (br.phase !== 'standard') clearSpeakingHighlights();
        readPictureRound(it, br.phase);
        return;
      }
      // A word replay must not speak the separate sounds or the legacy choices.
      if (it.itemType === 'elkonin_sound_tap' && br.phase !== 'micro_lesson') {
        playPictureParts([['words', it.targetWord]], clearSpeakingHighlights);
        return;
      }
      var turn = br.phase === 'micro_lesson' ? 'mini' : br.phase;
      var answers = turn === 'mini' ? it.microLesson.checkChoices : turn === 'guided' ? it.guidedChoices : it.choices;
      var done = clearSpeakingHighlights;
      if ((hearing || (turn === 'standard' && state.audioFirstK1 && it.step <= 2)) && answers && answers.length) {
        done = function () { afterSpeech(function () { speakChoicesWithHighlight(answers, it, turn); }); };
      }
      if (turn === 'guided') {
        var scaf = document.querySelector('#pw-stage-host .pw-scaffold-box');
        if (scaf) scaf.classList.add('is-speaking');
      }
      playPractice(currentPlan(it, turn), it.step, done);
    }

    function getKioskSessionKey() {
      if (!state.kioskRoster || !state.kioskRoster.length) return '';
      var sig = state.kioskRoster.map(function (r) {
        return String(r.code || '').toLowerCase() + ':' + (r.placement ? 'place' : r.step);
      }).join(',');
      return 'alloflow-kiosk-session/reading/' + (stationEntry ? stationEntry.stationId + '/' : '') + sig;
    }

    function saveKioskSession() {
      var key = getKioskSessionKey();
      if (!key) return;
      var warning = $('pw-storage-warning');
      try {
        if (!window.sessionStorage) throw new Error('Storage unavailable');
        if (state.kioskActiveCode) {
          state.kioskProfiles[state.kioskActiveCode.toLowerCase()] = profile;
        }
        var serialized = Object.create(null);
        Object.keys(state.kioskProfiles).forEach(function (k) {
          if (state.kioskProfiles[k]) serialized[k] = engine.exportBackpack(state.kioskProfiles[k], true);
        });
        window.sessionStorage.setItem(key, JSON.stringify({ profiles: serialized }));
        if (warning) warning.hidden = true;
        return true;
      } catch (_) { if (warning) warning.hidden = false; return false; }
    }

    function restoreKioskSession() {
      var key = getKioskSessionKey();
      if (!key) return;
      try {
        var raw = window.sessionStorage && window.sessionStorage.getItem(key);
        if (!raw) return;
        var parsed = JSON.parse(raw, function (k, v) {
          return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
        });
        if (!parsed || !parsed.profiles || typeof parsed.profiles !== 'object') return;
        var restored = 0;
        Object.keys(parsed.profiles).forEach(function (k) {
          var loaded = engine.importBackpack(parsed.profiles[k]);
          if (loaded && loaded.ok && loaded.profile && loaded.profile.learnerCode.toLowerCase() === k &&
              state.kioskRoster.some(function (entry) { return entry.code === loaded.profile.learnerCode; })) {
            state.kioskProfiles[k] = loaded.profile;
            if ((Array.isArray(loaded.profile.attemptHistory) && loaded.profile.attemptHistory.length > 0)
              || loaded.profile.writingDrafts.length || loaded.profile.cerWrites.length || loaded.profile.oralChecks.length
              || Number(loaded.profile.activeSeconds || 0) > 0
              || (Array.isArray(loaded.profile.completedItemIds) && loaded.profile.completedItemIds.length > 0)) {
              restored += 1;
            }
          }
        });
        state.kioskRestoredCount = restored;
      } catch (_) {}
    }

    function clearKioskSession() {
      var key = getKioskSessionKey();
      var warning = $('pw-storage-warning');
      try {
        if (key) window.sessionStorage.removeItem(key);
        if (warning) warning.hidden = true;
      } catch (_) {
        if (warning) {
          warning.textContent = 'Could not clear this station’s saved work. Save the results and close this tab before another group uses the device.';
          warning.hidden = false;
        }
        return;
      }
      releaseOral();
      state.kioskProfiles = Object.create(null);
      state.kioskActiveCode = '';
      profile = engine.createProfile({ schoolMode: true });
      resetReaderView();
      loadNextPracticeItem();
      state.kioskRestoredCount = 0;
      setFeedback('Cleared this tab\'s station session. Ready for a new reading group.', '');
      renderRosterKiosk();
    }

    restoreKioskSession();

    function persistIfEnabled(recover) {
      if (state.kioskRoster.length) return saveKioskSession();
      if (recover === true && tab) tabSave = true;
      var recovered = !!(tab && tabSave && tab.persist(profile));
      recoveryNotice();
      if (!rememberOn) return recovered;
      try {
        var storage = window.localStorage;
        if (storageSlot === engine.STORAGE_KEY) {
          var previous = storage.getItem(storageSlot);
          var other = previous && engine.importBackpack(previous);
          if (other && other.ok && other.profile.learnerCode !== profile.learnerCode) storageSlot += '/' + profile.learnerCode;
        }
        root.AlloPathwayReturns.saveDeviceBackpack(storage, storageSlot, engine.exportBackpack(profile, true),
          storageSlot === engine.STORAGE_KEY ? REMEMBER_KEY : null);
        if ($('pw-erase-device')) $('pw-erase-device').disabled = false;
        return true;
      } catch (_) {
        syncRememberControls(false);
        setFeedback('Could not remember this reader on this device. Save a backpack before leaving.', '');
        return recovered;
      }
    }

    function forgetReader() {
      syncRememberControls(false);
      // Tab recovery and the device copy can fail independently.
      var tabCleared = !tab || tab.clear();
      tabSave = false;
      recoveryNotice();
      try {
        var stored = engine.importBackpack(window.localStorage.getItem(storageSlot));
        if (stored.ok && stored.profile.learnerCode === profile.learnerCode) {
          window.localStorage.removeItem(storageSlot);
          if (storageSlot === engine.STORAGE_KEY) window.localStorage.removeItem(REMEMBER_KEY);
        }
        if (!tabCleared) throw new Error('Tab unavailable');
      } catch (_) {
        var warning = 'Could not erase all saved reading work. Device saving is off in this tab. Try erasing again before sharing this device.';
        state.studentBackpackStatus = warning;
        if ($('pw-export-status')) $('pw-export-status').textContent = warning;
        if ($('pw-student-backpack-status')) $('pw-student-backpack-status').textContent = warning;
        if ($('pw-erase-device')) $('pw-erase-device').disabled = false;
        setFeedback(warning, '');
        return false;
      }
      if ($('pw-erase-device')) $('pw-erase-device').disabled = true;
      state.studentBackpackStatus = 'Cleared saved progress for this reader. Your current work is still open.';
      if ($('pw-student-backpack-status')) $('pw-student-backpack-status').textContent = state.studentBackpackStatus;
      setFeedback(state.studentBackpackStatus, 'good');
      return true;
    }

    // A station can reopen the same profile before an earlier file operation finishes.
    var learnerView = 0;
    function resetReaderView() {
      learnerView++;
      state.csvExport = null;
      state.studentDrawerOpen = false;
      state.studentBackpackStatus = '';
      if ($('pw-download-window')) $('pw-download-window').disabled = false;
      if ($('pw-window-audio')) $('pw-window-audio').disabled = false;
      releaseOral();
      if ($('pw-zen-tools')) $('pw-zen-tools').open = false;
      if ($('pw-unit-progress')) $('pw-unit-progress').open = !(window.matchMedia && window.matchMedia('(max-width: 44rem)').matches);
      stopAudio();
      clearSpeakingHighlights();
      state.miniBookState = null;
      state.warmUpState = null;
      state.celebration = null;
      state.activeBuilderSheet = null;
      state.loadedCatPoolNum = 0;
      listenPrefs = { auto: true, words: false };
      state.audioFirstK1 = profile.currentStep <= 2;
      state.autoRead = !!profile.autoRead;
      state.slowPace = !!profile.slowPace;
      state.naturalVoice = !!profile.naturalVoice;
      if ($('pw-weekly-goal')) $('pw-weekly-goal').value = String(profile.weeklyGoalMin || 45);
      if ($('pw-toggle-untimed')) $('pw-toggle-untimed').setAttribute('aria-pressed', profile.untimedMode ? 'true' : 'false');
      if ($('pw-home-lang')) $('pw-home-lang').value = profile.homeLanguage || 'en';
      var udl = window.AlloPacketUdl;
      if (udl && udl.getLang && udl.setLang && udl.getLang() !== profile.homeLanguage) {
        udl.setLang(profile.homeLanguage || 'en', { fromPageSelect: true, persist: false });
      }
      if (speech) speech.reset();
      state.lastActivityTs = Date.now();
      if (currentStoryPanel) { currentStoryPanel.stop(); currentStoryPanel = null; }
      var existing = deliveryByProfile.get(profile);
      state.mailbox = existing && existing.config === state.mailbox.config ? existing :
        { config: state.mailbox.config, sending: false, lastError: '', lastSentAt: 0 };
      deliveryByProfile.set(profile, state.mailbox);
      ['pw-mailbox-status', 'pw-import-status', 'pw-export-status', 'pw-builder-sheet'].forEach(function (id) {
        if ($(id)) $(id).textContent = '';
      });
      if ($('pw-builder-sheet')) $('pw-builder-sheet').hidden = true;
      setFeedback('', '');
      if ($('pw-learner-code')) $('pw-learner-code').value = profile.learnerCode;
      rebuildExtraItems(null);
      setViewMode(state.viewMode);
    populateStepSelect();
    }

    function changeReader(code, replacement) {
      if (state.kioskRoster.length && code !== state.kioskActiveCode) return false;
      if (assignedCode && code !== assignedCode) return false;
      if (tab && tabSave && !tab.clear()) return false;
      tabSave = false;
      profilesHere[profile.learnerCode] = profile;
      deliveryByProfile.set(profile, state.mailbox);
      var previous = profile;
      profile = profileFor(code);
      if (replacement) profile = applySchoolMode(replacement);
      delete profilesHere[profile.learnerCode];
      if (profile !== previous) {
        resetReaderView();
        if (tab && (profile.writingDrafts.length || profile.cerWrites.length || profile.oralShown.length)) persistIfEnabled(true);
        recoveryNotice();
      }
      return true;
    }

    function setFeedback(text, kind) {
      state.feedbackText = text || '';
      state.feedbackKind = kind || '';
      var box = $('pw-feedback');
      if (!box) return;
      if (!state.feedbackText) {
        box.hidden = true;
        box.textContent = '';
        box.className = 'pw-feedback';
        return;
      }
      box.hidden = false;
      box.textContent = state.feedbackText;
      box.className = 'pw-feedback' + (kind === 'good' ? ' is-good' : (kind === 'pivot' ? ' is-pivot' : ''));
    }

    function populateStepSelect() {
      var start = $('pw-placement-start');
      if (start) start.value = profile.placementProgress ? String(profile.placementProgress.startStep) :
        profile.currentStep >= 11 ? '11' : (profile.currentStep <= 2 ? '1' : '3');
      var sel = $('pw-step-select');
      if (!sel) return;
      clear(sel);
      allMilestones.forEach(function (ms) {
        var prefix = ms.step >= 11 ? ('Step ' + ms.step + ' (Reading Studio) — ') : ('Step ' + ms.step + ' — ');
        var opt = el('option', '', prefix + ms.name);
        opt.value = String(ms.step);
        if (ms.step === profile.currentStep) opt.selected = true;
        sel.appendChild(opt);
      });
      fillFirstTask(sel, $('pw-first-task'));
    }

    function fillFirstTask(steps, picker) {
      if (!steps || !picker) return;
      var value = picker.value;
      var types = (state.extraItems || []).filter(function (item) {
        return item.step === Number(steps.value);
      }).map(function (item) { return item.itemType; });
      clear(picker);
      var auto = el('option', '', 'Choose for me');
      auto.value = '';
      picker.appendChild(auto);
      Object.keys(readingTaskNames).forEach(function (type) {
        if (types.indexOf(type) === -1) return;
        var opt = el('option', '', readingTaskNames[type]);
        opt.value = type;
        picker.appendChild(opt);
      });
      picker.value = types.indexOf(value) !== -1 ? value : '';
      picker.parentNode.hidden = picker.options.length === 1;
    }

    function firstTaskPicker(steps, id) {
      var label = el('label', 'pw-first-task', 'First activity');
      var select = el('select', 'pw-inline-select');
      select.id = id;
      label.setAttribute('for', id);
      label.appendChild(select);
      function update() { select.value = ''; fillFirstTask(steps, select); }
      steps.addEventListener('change', update);
      update();
      return label;
    }

    function resetTactileDraft(item) {
      if (!item || !item.itemType || item.itemType === 'mc') {
        state.tactileDraft = null;
        return;
      }
      if (item.itemType === 'sound_box_map') {
        state.tactileDraft = { tiles: [] };
      } else if (item.itemType === 'syllable_tap_split') {
        state.tactileDraft = { splits: [] };
      } else if (item.itemType === 'pattern_sort_2bin') {
        state.tactileDraft = { cardIdx: 0, right: 0 };
      } else if (item.itemType === 'word_chain_swap') {
        state.tactileDraft = { rungIdx: 0, completedWords: [item.chain && item.chain[0] ? item.chain[0].word : ''] };
      } else if (item.itemType === 'fluency_phrase_scoop') {
        state.tactileDraft = { breaks: [] };
      } else if (item.itemType === 'audio_dictation_spell') {
        state.tactileDraft = { tiles: [] };
      } else if (item.itemType === 'clause_assemble') {
        state.tactileDraft = { chunks: [] };
      } else {
        state.tactileDraft = null;
      }
    }

    var secondaryNames = { word_study: 'Word study', grammar: 'Grammar', comprehension: 'Comprehension' };

    function focusReadingHeading(id) {
      var heading = $(id);
      if (!heading) return;
      heading.focus({ preventScroll: true });
      if (heading.scrollIntoView) heading.scrollIntoView({ block: 'start' });
    }

    function stageStep() {
      return state.mode === 'practice' && state.activeItem ? state.activeItem.step : profile.currentStep;
    }

    function loadNextPracticeItem(options) {
      stopNarration();
      releaseOral();
      state.mode = 'practice';
      state.placementSession = null;
      state.capstoneState = null;
      state.oralState = null;
      state.itemShownAtTs = Date.now();
      var selectOpts = Object.assign({
        balanceStrands: true,
        preferPictureFirst: Boolean(state.audioFirstK1 && profile.currentStep <= 2),
      }, options || {}, { extraItems: state.extraItems });
      state.secondaryRound = (selectOpts.secondaryRound || []).slice();
      var item = null;
      while (state.secondaryRound.length && !item) {
        item = engine.selectSecondaryItem(profile, state.secondaryRound[0], state.extraItems);
        if (!item) state.secondaryRound.shift();
      }
      if (!item) item = engine.selectNextItem(profile, selectOpts);
      state.activeItem = item;
      resetTactileDraft(item);
      ensureBanksForStep(selectOpts.step || profile.currentStep);
      if (item) {
        var key = 'step' + item.step + ':' + item.skillCode;
        state.branchState = engine.createBranchState(item, profile.skillCycles[key] || 0);
      } else {
        state.branchState = null;
      }
      renderAll();
    }

    function savePlacement() {
      if (!state.placementSession) return;
      profile.placementProgress = engine.placementProgress(state.placementSession);
      persistIfEnabled(true);
    }

    function startPlacement() {
      if (state.kioskRoster.length && !state.kioskActiveCode) return;
      var start = Number($('pw-placement-start') && $('pw-placement-start').value) || 3;
      var resumed = engine.resumePlacement(profile);
      if (resumed && resumed.startStep !== start) {
        if (!root.confirm('Start a different check? This replaces only the unfinished placement.')) return;
        resumed = null;
      }
      state.mode = 'placement';
      state.placementSession = resumed || engine.createPlacementSession(start, { learnerCode: profile.learnerCode });
      savePlacement();
      setFeedback(resumed ? 'Back to your placement check. There is no timer.' : 'Quick Placement Check started. Take your time.', '');
      renderAll();
      focusReadingHeading('pw-stage-heading');
    }

    function leavePlacement(host, sess) {
      var back = el('button', 'pw-btn pw-btn-quiet', sess.done ? 'Keep current step' : 'Pause check');
      back.id = 'pw-placement-pause';
      back.type = 'button';
      back.addEventListener('click', function () {
        if (state.placementSession !== sess || !back.isConnected) return;
        if (sess.done) {
          profile.placement = Object.assign({}, sess.result, { keptStep: profile.currentStep });
          delete profile.placementProgress;
          persistIfEnabled();
        } else savePlacement();
        setFeedback(sess.done ? 'Your current step is unchanged.' : 'Placement paused. Save a backpack to continue on another device.', '');
        loadNextPracticeItem({ step: profile.currentStep });
        focusReadingHeading('pw-stage-heading');
      });
      host.appendChild(back);
    }

    function confirmReadingStart(host, sess) {
      var task = engine.placementText(sess);
      if (!task) return true;
      var sample = sess.result.evidence;
      var box = el('section', 'pw-placement-evidence');
      box.appendChild(el('h3', '', 'Check a new text'));
      box.appendChild(el('p', '', task.prompt));
      host.appendChild(box);
      if (sample) {
        box.appendChild(el('blockquote', '', sample.response));
        box.appendChild(el('p', 'hint', (sample.correct ? 'You found the detail. Tell your teacher how it supports the idea.' :
          'Review the detail with your teacher. Keep your current step or try the suggested lesson together.') +
          (sample.listenRequested ? ' Audio was requested.' : '')));
        return true;
      }
      var grid = el('div', 'pw-choices-grid');
      task.lines.forEach(function (line, i) {
        var b = el('button', 'pw-choice-btn', line);
        b.type = 'button';
        b.setAttribute('data-pw-choice', String(i));
        b.setAttribute('aria-keyshortcuts', String(i + 1));
        b.addEventListener('click', function () {
          if (!b.isConnected || state.placementSession !== sess || !engine.confirmPlacement(sess, i)) return;
          savePlacement();
          renderAll();
          focusReadingHeading('pw-stage-heading');
        });
        grid.appendChild(b);
      });
      box.appendChild(grid);
      var listen = el('button', 'pw-btn pw-btn-quiet', 'Hear the question and text');
      listen.type = 'button';
      listen.setAttribute('data-pw-listen', 'prompt');
      listen.addEventListener('click', function () {
        if (state.placementSession !== sess || !listen.isConnected) return;
        sess.listenRequested = true;
        savePlacement();
        playPractice(narration.evidence(task), sess.result.recommendedStep, clearSpeakingHighlights);
      });
      box.appendChild(listen);
      return false;
    }

    function renderSkinControls() {
      var cotBtn = $('pw-skin-cottage');
      var cardBtn = $('pw-skin-cards');
      var mapSec = $('pw-map-section');
      var mapHead = $('pw-map-heading');
      var isCottage = profile.skin !== 'cards';
      if (cotBtn) cotBtn.setAttribute('aria-pressed', isCottage ? 'true' : 'false');
      if (cardBtn) cardBtn.setAttribute('aria-pressed', isCottage ? 'false' : 'true');
      if (mapSec) mapSec.className = 'pw-card pw-teacher-only pw-no-print' + (isCottage ? ' pw-map-cottage' : '');
      if (mapHead) mapHead.textContent = isCottage ? 'Wordwright\'s Trail Map (Steps 1–10 Core & Steps 11–16 Reading Studio)' : 'Reading Milestones (Steps 1–10 Core & Steps 11–16 Reading Studio)';
    }

    function renderWorldScene() {
      var host = $('pw-world-scene');
      if (!host) return;
      clear(host);
      if (!powerUp || typeof powerUp.buildWorldSceneSvg !== 'function') return;
      var uInfo = typeof engine.getStepUnits === 'function'
        ? engine.getStepUnits(profile, stageStep())
        : { unitsDone: 0, totalUnits: 5 };
      var svg = powerUp.buildWorldSceneSvg(document, stageStep(), uInfo.unitsDone, uInfo.totalUnits, profile.skin === 'cards');
      if (svg) host.appendChild(svg);
    }

    if ($('pw-unit-progress') && window.matchMedia && window.matchMedia('(max-width: 44rem)').matches) $('pw-unit-progress').open = false;
    // Move existing nodes only when entering or leaving a listening round. Keep
    // the live status, step details and the active exercise intact.
    function setPictureLayout(enabled, readingFocus) {
      var details = $('pw-picture-progress');
      var stage = $('pw-stage-section');
      if (!details || !stage) return;
      var compact = enabled || readingFocus;
      if (details.hidden !== compact && stage.classList.contains('pw-reading-focus') === readingFocus) return;
      var feedback = $('pw-feedback');
      var scene = $('pw-world-scene');
      var units = $('pw-step-units');
      var meta = $('pw-zen-meta');
      var phase = $('pw-phase-pill');
      details.hidden = !compact;
      $('pw-unit-progress').hidden = compact;
      stage.classList.toggle('pw-picture-focus', enabled);
      stage.classList.toggle('pw-reading-focus', readingFocus);
      if (compact) {
        details.appendChild(phase);
        details.appendChild(meta);
        if (readingFocus) details.appendChild(scene);
        details.appendChild(units);
        stage.insertBefore(feedback, readingFocus ? $('pw-stage-host') : details);
        if (!readingFocus) stage.insertBefore(scene, details);
      } else {
        $('pw-stage-heading').parentNode.appendChild(phase);
        $('pw-zen-bar').insertBefore(meta, $('pw-zen-bar').firstChild);
        stage.insertBefore(scene, $('pw-unit-progress'));
        $('pw-unit-progress').appendChild(units);
        stage.insertBefore(feedback, $('pw-stage-host'));
      }
    }

    function setViewMode(mode) {
      var next = mode === 'teacher' ? 'teacher' : 'student';
      state.viewMode = next;
      var mainEl = $('main');
      if (mainEl) mainEl.setAttribute('data-pw-mode', next);
      var stuBtn = $('pw-mode-student');
      var tchBtn = $('pw-mode-teacher');
      if (stuBtn) stuBtn.setAttribute('aria-pressed', next === 'student' ? 'true' : 'false');
      if (tchBtn) tchBtn.setAttribute('aria-pressed', next === 'teacher' ? 'true' : 'false');
      var hintEl = $('pw-mode-hint');
      if (hintEl) {
        hintEl.textContent = next === 'teacher'
          ? 'Teacher RTI & Mini-Lessons view active: scripted 5-minute mini-lessons, check-ins, skill packets, and class exports are visible below.'
          : 'Calm student practice view. Use Student tools to change steps, take placement, or save a backpack. Switch to Teacher RTI & Mini-Lessons for scripted mini-lessons, check-ins, and class exports.';
      }
    }

    function syncStudentDrawerAria() {
      var stepsOpen = Boolean(state.studentDrawerOpen && state.studentDrawerTab === 'steps');
      var bpOpen = Boolean(state.studentDrawerOpen && state.studentDrawerTab === 'backpack');
      if ($('pw-open-step-picker')) $('pw-open-step-picker').setAttribute('aria-expanded', stepsOpen ? 'true' : 'false');
      if ($('pw-zen-step-picker')) $('pw-zen-step-picker').setAttribute('aria-expanded', stepsOpen ? 'true' : 'false');
      if ($('pw-open-backpack')) $('pw-open-backpack').setAttribute('aria-expanded', bpOpen ? 'true' : 'false');
      if ($('pw-zen-backpack')) $('pw-zen-backpack').setAttribute('aria-expanded', bpOpen ? 'true' : 'false');
    }

    function jumpToStep(stepNum, closeDrawer, firstTask) {
      var nextStep = Math.max(1, Math.min(maxStepNum, Number(stepNum) || 1));
      profile.currentStep = nextStep;
      if (profile.currentStep >= 11) profile.skin = 'cards';
      if (profile.currentStep <= 2) state.audioFirstK1 = true;
      if (profile.milestones[profile.currentStep]) profile.milestones[profile.currentStep].unlocked = true;
      if ($('pw-step-select')) $('pw-step-select').value = String(profile.currentStep);
      fillFirstTask($('pw-step-select'), $('pw-first-task'));
      if (closeDrawer) state.studentDrawerOpen = false;
      setFeedback(state.zenMode ? '' : 'Opened Step ' + profile.currentStep + ' — ' + getMs(profile.currentStep).name + '.', '');
      persistIfEnabled();
      loadNextPracticeItem({ step: profile.currentStep, firstTask: firstTask });
      if (firstTask && state.activeItem && state.activeItem.itemType !== firstTask) {
        setFeedback('That activity has no new questions here. Try this one in the same step.', '');
      }
      if (closeDrawer || firstTask) focusReadingHeading('pw-stage-heading');
    }

    function exportStudentBackpack() {
      var fname = 'pathway-backpack-' + safeFileStem(profile.learnerCode) + '.json';
      var started = downloadBlob(fname, engine.exportBackpack(profile), 'application/json');
      if (started && !profile.oralClips.length) backupOf.set(profile, versionOf(profile));
      var msg = started
        ? 'Backpack download started (' + fname + '). Load it on any device to pick up at Step ' + profile.currentStep + '.' + (profile.oralClips.length ? ' Voice left out. Use the separate local download to include it.' : '')
        : 'The backpack download did not start. Keep this tab open and try again.';
      state.studentBackpackStatus = msg;
      if ($('pw-export-status')) $('pw-export-status').textContent = msg;
      if ($('pw-student-backpack-status')) $('pw-student-backpack-status').textContent = msg;
      if (state.zenMode) setFeedback(msg, started ? 'good' : '');
      return started;
    }

    function syncRememberControls(nextVal) {
      rememberOn = Boolean(nextVal) && !hash.roster;
      if (rememberBox) rememberBox.checked = rememberOn;
      if ($('pw-student-remember-device')) $('pw-student-remember-device').checked = rememberOn;
    }

    function setRememberOnDevice(nextVal) {
      syncRememberControls(nextVal);
      if (rememberOn) persistIfEnabled();
      else forgetReader();
    }

    function openStudentDrawer(tabName) {
      var targetTab = tabName === 'backpack' ? 'backpack' : 'steps';
      if (state.studentDrawerOpen && state.studentDrawerTab === targetTab) {
        state.studentDrawerOpen = false;
      } else {
        state.studentDrawerTab = targetTab;
        state.studentDrawerOpen = true;
      }
      if ($('pw-zen-tools')) $('pw-zen-tools').open = false;
      renderStudentDrawer();
      if (state.studentDrawerOpen) focusReadingHeading('pw-student-drawer-heading');
    }

    function renderStudentDrawer() {
      var host = $('pw-student-drawer');
      syncStudentDrawerAria();
      if (!host) return;
      host.hidden = !state.studentDrawerOpen;
      if (!state.studentDrawerOpen) {
        if (host.firstChild) clear(host);
        return;
      }
      clear(host);

      var topRow = el('div', 'pw-sw-top-row');
      var heading = el('h2', '', state.studentDrawerTab === 'backpack' ? 'Save or Load Backpack' : 'Change Step or Take Placement');
      heading.id = 'pw-student-drawer-heading';
      heading.tabIndex = -1;
      topRow.appendChild(heading);

      var topActions = el('div', 'pw-alert-actions');
      var backLink = el('a', 'pw-btn pw-btn-quiet', 'Back to Packets');
      backLink.href = 'packets.html';
      topActions.appendChild(backLink);
      var closeBtn = el('button', 'pw-btn pw-btn-quiet', 'Close');
      closeBtn.type = 'button';
      closeBtn.id = 'pw-student-drawer-close';
      closeBtn.addEventListener('click', function () {
        state.studentDrawerOpen = false;
        renderStudentDrawer();
        focusReadingHeading('pw-stage-heading');
      });
      topActions.appendChild(closeBtn);
      topRow.appendChild(topActions);
      host.appendChild(topRow);

      var tabs = el('div', 'pw-sw-tabs');
      [
        { id: 'steps', label: 'Change step / Take placement' },
        { id: 'backpack', label: 'Save / Load Backpack' },
      ].forEach(function (tabDef) {
        var tb = el('button', 'pw-btn ' + (state.studentDrawerTab === tabDef.id ? 'pw-btn-primary' : 'pw-btn-quiet'), tabDef.label);
        tb.type = 'button';
        tb.setAttribute('aria-pressed', state.studentDrawerTab === tabDef.id ? 'true' : 'false');
        tb.addEventListener('click', function () {
          state.studentDrawerTab = tabDef.id;
          renderStudentDrawer();
        });
        tabs.appendChild(tb);
      });
      host.appendChild(tabs);

      if (state.studentDrawerTab === 'steps') {
        var grid = el('div', 'pw-student-drawer-grid');

        var placeCard = el('div', 'pw-student-drawer-card');
        placeCard.appendChild(el('h3', '', '1. Find your starting step'));
        placeCard.appendChild(el('p', 'hint', 'Take up to 12 untimed questions to find a helpful starting step across Core (Steps 1–10) or Reading Studio (Steps 11–16).'));
        var bandLabel = el('label', 'pw-check-band', 'Where should we begin?');
        bandLabel.setAttribute('for', 'pw-student-placement-start');
        placeCard.appendChild(bandLabel);
        var bandSel = el('select', 'pw-inline-select');
        bandSel.id = 'pw-student-placement-start';
        [
          { value: '1', label: 'Early sounds and letters' },
          { value: '3', label: 'Word patterns and syllables' },
          { value: '11', label: 'Word study, grammar and reading' },
        ].forEach(function (optDef) {
          var o = el('option', '', optDef.label);
          o.value = optDef.value;
          bandSel.appendChild(o);
        });
        bandSel.value = ($('pw-placement-start') && $('pw-placement-start').value)
          || (profile.currentStep >= 11 ? '11' : (profile.currentStep <= 2 ? '1' : '3'));
        bandSel.addEventListener('change', function () {
          if ($('pw-placement-start')) $('pw-placement-start').value = bandSel.value;
        });
        placeCard.appendChild(bandSel);
        var placeBtn = el('button', 'pw-btn pw-btn-primary', profile.placementProgress ? 'Continue placement check' : 'Start Quick Placement Check');
        placeBtn.type = 'button';
        placeBtn.id = 'pw-student-start-placement';
        placeBtn.disabled = !narration || state.mode !== 'practice';
        placeBtn.addEventListener('click', function () {
          if ($('pw-placement-start')) $('pw-placement-start').value = bandSel.value;
          state.studentDrawerOpen = false;
          renderStudentDrawer();
          startPlacement();
        });
        placeCard.appendChild(placeBtn);
        grid.appendChild(placeCard);

        var pickCard = el('div', 'pw-student-drawer-card');
        pickCard.appendChild(el('h3', '', '2. Pick any step directly (Steps 1–16)'));
        pickCard.appendChild(el('p', 'hint', 'Jump right to foundational Steps 1–10 or Reading Studio Steps 11–16 at any time.'));
        var stepRow = el('div', 'pw-step-select-row');
        var stepLbl = el('label', 'pw-sr-input', 'Choose a reading step');
        stepLbl.setAttribute('for', 'pw-student-step-select');
        stepRow.appendChild(stepLbl);
        var stepSel = el('select', 'pw-inline-select');
        stepSel.id = 'pw-student-step-select';
        allMilestones.forEach(function (ms) {
          var prefix = ms.step >= 11 ? ('Step ' + ms.step + ' (Reading Studio) — ') : ('Step ' + ms.step + ' — ');
          var opt = el('option', '', prefix + ms.name);
          opt.value = String(ms.step);
          if (ms.step === profile.currentStep) opt.selected = true;
          stepSel.appendChild(opt);
        });
        stepRow.appendChild(stepSel);
        stepRow.appendChild(firstTaskPicker(stepSel, 'pw-student-first-task'));
        var goBtn = el('button', 'pw-btn pw-btn-primary', 'Practice step');
        goBtn.type = 'button';
        goBtn.id = 'pw-student-jump-step';
        goBtn.addEventListener('click', function () {
          jumpToStep(Number(stepSel.value) || 1, true, $('pw-student-first-task').value);
        });
        stepRow.appendChild(goBtn);
        pickCard.appendChild(stepRow);
        grid.appendChild(pickCard);

        host.appendChild(grid);

        var trailDetails = el('details', 'pw-heatmap-fold');
        trailDetails.appendChild(el('summary', '', 'Browse all 16 steps (Steps 1–10 Core & Steps 11–16 Reading Studio)'));
        var chips = el('div', 'pw-student-step-chips');
        allMilestones.forEach(function (ms) {
          var isCur = ms.step === profile.currentStep;
          var chipCls = 'pw-student-step-chip' + (ms.step >= 11 ? ' is-studio' : '') + (isCur ? ' is-current' : '');
          var btn = el('button', chipCls);
          btn.type = 'button';
          btn.setAttribute('data-student-step', String(ms.step));
          btn.appendChild(el('strong', '', 'Step ' + ms.step + (ms.step >= 11 ? ' · Studio' : '')));
          btn.appendChild(el('span', 'hint', ms.name));
          btn.addEventListener('click', function () {
            jumpToStep(ms.step, true);
          });
          chips.appendChild(btn);
        });
        trailDetails.appendChild(chips);
        host.appendChild(trailDetails);
        return;
      }

      var bpGrid = el('div', 'pw-student-drawer-grid');

      var saveCard = el('div', 'pw-student-drawer-card');
      saveCard.appendChild(el('h3', '', '1. Save or load your backpack'));
      saveCard.appendChild(el('p', 'hint', 'Download a Backpack (.json) file to keep your progress and open it later on any device.'));
      var saveBtn = el('button', 'pw-btn pw-btn-primary', 'Save Student Backpack (.json)');
      saveBtn.type = 'button';
      saveBtn.id = 'pw-student-export-backpack';
      saveBtn.addEventListener('click', exportStudentBackpack);
      saveCard.appendChild(saveBtn);

      var impLabel = el('label', 'pw-drop-label', 'Load a saved Backpack (.json) or Check (.csv)');
      impLabel.setAttribute('for', 'pw-student-import-file');
      saveCard.appendChild(impLabel);
      var impInput = el('input', 'pw-sr-input');
      impInput.type = 'file';
      impInput.id = 'pw-student-import-file';
      impInput.accept = '.csv,.json,text/csv,application/json';
      impInput.addEventListener('change', function (ev) {
        if (ev.target.files && ev.target.files[0]) handleImportedFile(ev.target.files[0]);
        ev.target.value = '';
      });
      saveCard.appendChild(impInput);
      var bpStatus = el('p', 'hint', state.studentBackpackStatus || '');
      bpStatus.id = 'pw-student-backpack-status';
      bpStatus.setAttribute('role', 'status');
      bpStatus.setAttribute('aria-live', 'polite');
      saveCard.appendChild(bpStatus);
      bpGrid.appendChild(saveCard);

      var privCard = el('div', 'pw-student-drawer-card');
      privCard.appendChild(el('h3', '', '2. Remember on this device'));
      var remLabel = el('label', 'keep-switch');
      remLabel.setAttribute('for', 'pw-student-remember-device');
      var remInput = el('input');
      remInput.type = 'checkbox';
      remInput.id = 'pw-student-remember-device';
      remInput.checked = Boolean(rememberOn);
      remInput.disabled = Boolean(hash.roster);
      remInput.addEventListener('change', function () {
        setRememberOnDevice(remInput.checked);
      });
      remLabel.appendChild(remInput);
      remLabel.appendChild(el('span', '', 'Remember my progress on this device'));
      privCard.appendChild(remLabel);
      privCard.appendChild(el('p', 'hint', hash.roster
        ? 'Shared classroom roster links keep each reader’s work in this tab only.'
        : 'Off by default. Turn on only on a personal device; on shared devices, save a backpack file instead.'));
      bpGrid.appendChild(privCard);

      host.appendChild(bpGrid);
    }

    function setZenMode(enabled) {
      state.zenMode = Boolean(enabled);
      var practice = !!(state.zenMode && state.mode === 'practice' && state.activeItem && state.branchState);
      var picture = practice && (state.activeItem.itemType === 'picture_sound_match' ||
        (state.branchState.phase === 'standard' && listeningTask(state.activeItem)));
      setPictureLayout(!!picture, practice && !picture);
      if (speech) speech.moveControls(state.zenMode);
      if (document.body && document.body.classList) {
        document.body.classList.toggle('pw-zen-mode', state.zenMode);
      }
      if ($('pw-focus-title')) $('pw-focus-title').hidden = !state.zenMode;
      var bar = $('pw-zen-bar');
      var picking = !!(state.kioskRoster.length && !state.kioskActiveCode);
      if (bar) bar.hidden = !state.zenMode || picking;
      if ($('pw-stage-section')) $('pw-stage-section').hidden = picking;
      var meta = $('pw-zen-meta');
      if (meta) {
        var uInfo = (typeof engine.getStepUnits === 'function')
          ? engine.getStepUnits(profile, stageStep())
          : { unitsDone: 0, totalUnits: 5 };
        var usage = (typeof engine.getWeeklyUsage === 'function')
          ? engine.getWeeklyUsage(profile)
          : null;
        var goal = engine.getStepGoal(profile, stageStep());
        var extra = profile.schoolMode ? ' · School check' : profile.strictUnitGates ? '' : ' · ' + Math.min(goal.count, goal.target) + '/' + goal.target + ' ' + goal.label;
        extra += ' · ' + uInfo.unitsDone + '/' + uInfo.totalUnits + ' lanterns';
        if (usage) extra += usage.known === false ? ' · Weekly time unavailable' : ' · ' + usage.weeklyMinutes + '/' + usage.goalMin + ' min';
        meta.textContent = profile.learnerCode + ' · Step ' + stageStep() + extra;
      }
      var exitBtn = $('pw-toggle-zen');
      if (exitBtn) exitBtn.setAttribute('aria-expanded', state.zenMode ? 'false' : 'true');
      var enterBtn = $('pw-enter-zen');
      if (enterBtn) enterBtn.setAttribute('aria-pressed', state.zenMode ? 'true' : 'false');
      if ($('pw-zen-switch')) $('pw-zen-switch').hidden = !(state.kioskRoster && state.kioskRoster.length);
    }

    var chimeCtx = null;
    function playChime(kind) {
      if (state.quietChimes || isSrQuiet() || typeof window === 'undefined') return false;
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return false;
      try {
        if (!chimeCtx) chimeCtx = new Ctx();
        if (chimeCtx.state === 'suspended' && typeof chimeCtx.resume === 'function') {
          chimeCtx.resume().catch(function () {});
        }
        var notes = kind === 'step'
          ? [523.25, 659.25, 783.99, 1046.5]
          : (kind === 'unit' ? [523.25, 659.25, 783.99] : [587.33]);
        var now = chimeCtx.currentTime || 0;
        notes.forEach(function (freq, idx) {
          var osc = chimeCtx.createOscillator();
          var gain = chimeCtx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + idx * 0.11);
          gain.gain.setValueAtTime(0.0001, now + idx * 0.11);
          gain.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.11 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.11 + 0.24);
          osc.connect(gain);
          gain.connect(chimeCtx.destination);
          osc.start(now + idx * 0.11);
          osc.stop(now + idx * 0.11 + 0.26);
        });
        return true;
      } catch (_) {
        return false;
      }
    }

    function buildLanternSvg() {
      var ns = 'http://www.w3.org/2000/svg';
      var svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('viewBox', '0 0 64 64');
      svg.setAttribute('class', 'pw-lantern-svg');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('focusable', 'false');
      function shape(tag, attrs) {
        var n = document.createElementNS(ns, tag);
        Object.keys(attrs).forEach(function (k) { n.setAttribute(k, String(attrs[k])); });
        svg.appendChild(n);
      }
      shape('circle', { cx: 32, cy: 34, r: 24, fill: '#fde68a', opacity: '0.55' });
      shape('line', { x1: 32, y1: 6, x2: 32, y2: 14, stroke: '#92400e', 'stroke-width': 3, 'stroke-linecap': 'round' });
      shape('rect', { x: 22, y: 14, width: 20, height: 5, rx: 2, fill: '#78350f' });
      shape('rect', { x: 19, y: 19, width: 26, height: 28, rx: 8, fill: '#fbbf24', stroke: '#92400e', 'stroke-width': 2.5 });
      shape('ellipse', { cx: 32, cy: 34, rx: 7, ry: 10, fill: '#fffbeb' });
      shape('rect', { x: 22, y: 47, width: 20, height: 5, rx: 2, fill: '#78350f' });
      return svg;
    }

    function renderCelebration() {
      var host = $('pw-celebration-host');
      if (!host) return;
      clear(host);
      var cel = state.celebration;
      if (!cel) {
        host.hidden = true;
        return;
      }
      host.hidden = false;
      var card = el('div', 'pw-celebration-card');
      card.setAttribute('data-pw-celebration', cel.kind);
      if (typeof document.createElementNS === 'function') card.appendChild(buildLanternSvg());
      var copy = el('div', 'pw-celebration-copy');
      copy.appendChild(el('h3', '', cel.title));
      copy.appendChild(el('p', '', cel.subtitle));
      card.appendChild(copy);

      // CAST UDL Checkpoint 9.3 optional, skippable, zero-grade student reflection & focus-goal strip
      var udlWrap = el('div', 'pw-udl-reflection');
      udlWrap.setAttribute('data-udl-reflection', '1');
      var udlStatus = el('p', 'hint', '');
      udlStatus.id = 'pw-udl-reflection-status';
      udlStatus.setAttribute('role', 'status');
      udlStatus.setAttribute('aria-live', 'polite');
      var reflection = profile.udlReflection || { feeling: '', focusGoal: '' };
      function showReflection() {
        var parts = [];
        if (reflection.feeling) parts.push('Check-in: ' + reflection.feeling);
        if (reflection.focusGoal) parts.push('Focus goal: ' + reflection.focusGoal);
        udlStatus.textContent = parts.length ? parts.join(' \u00b7 ') + ' (optional, never graded).' : '';
      }
      function toggleReflection(field, label, chosen) {
        if (!udlWrap.isConnected) return;
        reflection = Object.assign({}, reflection);
        reflection[field] = reflection[field] === label ? '' : label;
        profile.udlReflection = reflection;
        // Rebuilding the celebration would move focus back to Keep Going.
        chosen.parentNode.querySelectorAll('button').forEach(function (button) {
          var selected = button === chosen && reflection[field] === label;
          button.setAttribute('aria-pressed', String(selected));
          button.classList.toggle('pw-btn-primary', selected);
        });
        showReflection();
        if (rememberOn || state.kioskRoster.length || tabSave) persistIfEnabled();
      }

      udlWrap.appendChild(el('p', 'hint', 'How did that feel? (Optional — skip anytime)'));
      var feelRow = el('div', 'pw-alert-actions');
      feelRow.setAttribute('role', 'group');
      feelRow.setAttribute('aria-label', 'How did that feel');
      [
        { id: 'ready', label: 'Ready to keep going' },
        { id: 'getting_hang', label: 'Getting the hang of it' },
        { id: 'teacher_checkin', label: 'Want a teacher check-in' },
      ].forEach(function (opt) {
        var on = reflection.feeling === opt.label;
        var btn = el('button', 'pw-btn' + (on ? ' pw-btn-primary' : ''), opt.label);
        btn.type = 'button';
        btn.setAttribute('data-udl-feeling', opt.id);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        btn.addEventListener('click', function () {
          toggleReflection('feeling', opt.label, btn);
        });
        feelRow.appendChild(btn);
      });
      udlWrap.appendChild(feelRow);

      udlWrap.appendChild(el('p', 'hint', 'Pick a focus goal for next time (Optional):'));
      var goalRow = el('div', 'pw-alert-actions');
      goalRow.setAttribute('role', 'group');
      goalRow.setAttribute('aria-label', 'Pick a focus goal for next time');
      [
        { id: 'hear_again', label: 'Use Hear Again' },
        { id: 'worked_example', label: 'Check a Worked Example first' },
        { id: 'take_my_time', label: 'Take my time' },
      ].forEach(function (opt) {
        var on = reflection.focusGoal === opt.label;
        var btn = el('button', 'pw-btn' + (on ? ' pw-btn-primary' : ''), opt.label);
        btn.type = 'button';
        btn.setAttribute('data-udl-focus-goal', opt.id);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        btn.addEventListener('click', function () {
          toggleReflection('focusGoal', opt.label, btn);
        });
        goalRow.appendChild(btn);
      });
      udlWrap.appendChild(goalRow);
      showReflection();
      udlWrap.appendChild(udlStatus);
      card.appendChild(udlWrap);

      var actions = el('div', 'pw-alert-actions');
      if (cel.kind === 'step') {
        var certBtn = el('button', 'pw-btn', 'Preview Certificate');
        certBtn.type = 'button';
        certBtn.addEventListener('click', function () {
          renderPrintableCertificate(engine.buildMilestoneCertificate(profile, cel.step));
        });
        actions.appendChild(certBtn);
      }
      var nextBtn = el('button', 'pw-btn pw-btn-primary', cel.kind === 'step' ? ('Start Step ' + cel.nextStep) : 'Keep Going');
      nextBtn.type = 'button';
      nextBtn.id = 'pw-celebration-continue';
      nextBtn.addEventListener('click', function () {
        state.celebration = null;
        renderCelebration();
        var stageFocus = document.querySelector('#pw-stage-host button:not([disabled]), #pw-stage-host [tabindex]:not([tabindex="-1"])');
        if (stageFocus && typeof stageFocus.focus === 'function') {
          try { stageFocus.focus({ preventScroll: true }); } catch (_) {}
        }
      });
      actions.appendChild(nextBtn);
      card.appendChild(actions);
      host.appendChild(card);
      if (typeof nextBtn.focus === 'function') {
        try { nextBtn.focus({ preventScroll: true }); } catch (_) {}
      }
    }

    function startWarmUp() {
      if (profile.untimedMode) {
        setFeedback('Automaticity Warm-Up is skipped while Untimed fluency is on — all practice stays relaxed.', '');
        return;
      }
      var cards = bank.getWarmUpCards(profile.currentStep);
      if (!cards.length) {
        setFeedback('No warm-up cards are available for this step right now.', '');
        return;
      }
      state.mode = 'warmup';
      state.celebration = null;
      state.warmUpState = {
        step: profile.currentStep,
        cards: cards,
        index: 0,
        results: [],
        shownAtMs: (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now(),
        done: false,
      };
      setFeedback('Calm 10-card pattern warm-up ready. No ticking clock — take a smooth steady pace.', '');
      renderAll();
    }

    function renderWarmUpStage(host, pill, heading) {
      var ws = state.warmUpState;
      if (!ws) return;
      if (heading) heading.textContent = 'Pattern Automaticity Warm-Up';
      if (pill) {
        pill.textContent = ws.done ? 'Warm-Up Complete' : ('Card ' + (ws.index + 1) + ' of ' + ws.cards.length);
        pill.className = 'pw-pill';
      }
      var box = el('div', 'pw-warmup-box');
      box.setAttribute('data-pw-warmup', ws.done ? 'done' : 'active');
      if (ws.done) {
        var automatic = ws.results.filter(function (r) { return r.correct && r.latencyMs <= 2500; }).length;
        var building = ws.results.filter(function (r) { return r.correct && r.latencyMs > 2500; }).length;
        var review = ws.results.filter(function (r) { return !r.correct; }).length;
        box.appendChild(el('h3', '', 'Warm-Up Complete!'));
        box.appendChild(el('p', 'hint', 'These times measure choices on this device. They include time to listen or use a response tool. Check oral reading separately.'));
        var sg = el('div', 'pw-warmup-summary-grid');
        [
          [String(automatic), 'Correct within 2.5 seconds'],
          [String(building), 'Correct after 2.5 seconds'],
          [String(review), 'Pattern practice next'],
        ].forEach(function (pair) {
          var card = el('div', 'pw-warmup-stat');
          card.appendChild(el('strong', '', pair[0]));
          card.appendChild(el('span', 'hint', pair[1]));
          sg.appendChild(card);
        });
        box.appendChild(sg);
        var backBtn = el('button', 'pw-btn pw-btn-primary', 'Start Guided Practice');
        backBtn.type = 'button';
        backBtn.id = 'pw-warmup-finish';
        backBtn.addEventListener('click', function () {
          state.warmUpState = null;
          state.mode = 'practice';
          loadNextPracticeItem({ step: profile.currentStep });
        });
        box.appendChild(backBtn);
        host.appendChild(box);
        return;
      }

      var cardItem = ws.cards[ws.index];
      box.appendChild(el('p', 'pw-warmup-counter', 'Card ' + (ws.index + 1) + ' of ' + ws.cards.length));
      box.appendChild(el('p', 'pw-cue-line', narration.printed(cardItem.prompt) || 'Choose the best match.'));
      var wuAudioRow = el('div', 'pw-audio-row');
      var wuListen = el('button', 'pw-btn pw-btn-quiet pw-btn-listen', '🔊 Listen (R)');
      wuListen.type = 'button';
      wuListen.addEventListener('click', function () {
        markUserActive();
        if (cardItem.targetWord && !(state.naturalVoice && root.AlloPathwaySpeech && root.AlloPathwaySpeech.readyVoice())) playWordClip(cardItem.targetWord);
        else playPractice(narration.prompt(cardItem), ws.step, clearSpeakingHighlights);
      });
      wuAudioRow.appendChild(wuListen);
      box.appendChild(wuAudioRow);
      if (cardItem.stimulus || cardItem.targetWord) {
        box.appendChild(el('div', 'pw-stimulus', narration.display(cardItem.stimulus || cardItem.targetWord)));
      }
      var grid = el('div', 'pw-choices-grid');
      cardItem.choices.forEach(function (ch, idx) {
        var btn = el('button', 'pw-choice-btn', ch);
        btn.type = 'button';
        btn.setAttribute('data-wu-choice', String(idx));
        btn.addEventListener('click', function () {
          markUserActive();
          var nowMs = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
          var latencyMs = Math.max(0, Math.round(nowMs - ws.shownAtMs));
          var ok = idx === cardItem.answer;
          ws.results.push({ id: cardItem.id, word: cardItem.choices[cardItem.answer], correct: ok, latencyMs: latencyMs });
          if (ok) playChime('correct');
          ws.index += 1;
          if (ws.index >= ws.cards.length) {
            ws.done = true;
            if (!Array.isArray(profile.warmUpHistory)) profile.warmUpHistory = [];
            var autoCnt = ws.results.filter(function (r) { return r.correct && r.latencyMs <= 2500; }).length;
            var buildCnt = ws.results.filter(function (r) { return r.correct && r.latencyMs > 2500; }).length;
            var revCnt = ws.results.filter(function (r) { return !r.correct; }).length;
            profile.warmUpHistory.push({
              ts: new Date().toISOString(),
              step: ws.step,
              total: ws.cards.length,
              automatic: autoCnt,
              building: buildCnt,
              review: revCnt,
            });
            if (profile.warmUpHistory.length > 20) profile.warmUpHistory = profile.warmUpHistory.slice(-20);
            persistIfEnabled();
            flushSyncNow();
            playChime('unit');
          } else {
            ws.shownAtMs = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
          }
          renderAll();
        });
        grid.appendChild(btn);
      });
      box.appendChild(grid);
      var skipRow = el('div', 'pw-alert-actions');
      var exitBtn = el('button', 'pw-btn pw-btn-quiet', 'Return to Practice');
      exitBtn.type = 'button';
      exitBtn.addEventListener('click', function () {
        state.warmUpState = null;
        state.mode = 'practice';
        renderAll();
      });
      skipRow.appendChild(exitBtn);
      box.appendChild(skipRow);
      host.appendChild(box);
    }

    function renderRosterKiosk() {
      var host = $('pw-roster-kiosk');
      if (!host) return;
      clear(host);
      if (!state.kioskRoster || !state.kioskRoster.length) {
        host.hidden = true;
        return;
      }
      host.hidden = false;
      host.appendChild(el('h2', '', 'Tap Your Reader Card to Start'));
      host.appendChild(el('p', 'hint', 'Shared Chromebook Quick Picker — tap your code card to jump straight to your reading step.'));
      if (state.kioskRestoredCount > 0) {
        host.appendChild(el('p', 'hint', 'Restored ' + state.kioskRestoredCount + ' ' + (state.kioskRestoredCount === 1 ? 'reader' : 'readers') + ' from this tab\'s station session (wipes automatically when tab closes).'));
      }
      var icons = ['🦊', '🦉', '🐦', '🐻', '🐢', '🐬', '🦋', '🦌', '🐝', '🐋', '🐧', '🦝'];
      var grid = el('div', 'pw-kiosk-grid');
      state.kioskRoster.forEach(function (entry, idx) {
        var tile = el('button', 'pw-kiosk-tile');
        tile.type = 'button';
        tile.setAttribute('data-kiosk-code', entry.code);
        var kKey = entry.code.toLowerCase();
        var savedK = state.kioskProfiles[kKey];
        var showStep = savedK ? savedK.currentStep : entry.step;
        var needsPlacement = entry.placement && !(savedK && savedK.placement);
        var solvedN = savedK && Array.isArray(savedK.completedItemIds) ? savedK.completedItemIds.length : 0;
        tile.appendChild(el('span', 'pw-kiosk-icon', icons[idx % icons.length]));
        tile.appendChild(el('span', '', entry.code));
        tile.appendChild(el('span', 'pw-kiosk-sub', needsPlacement ? 'Quick Placement' : 'Step ' + showStep + (solvedN ? (' · ' + solvedN + ' solved') : '')));
        tile.addEventListener('click', function () {
          if (state.kioskActiveCode) {
            state.kioskProfiles[state.kioskActiveCode.toLowerCase()] = profile;
          }
          if (state.kioskProfiles[kKey]) {
            profile = state.kioskProfiles[kKey];
          } else {
            profile = engine.createProfile({
              learnerCode: entry.code,
              startStep: entry.step,
              skin: entry.step >= 11 ? 'cards' : 'cottage',
              homeLanguage: profile.homeLanguage,
              untimedMode: profile.untimedMode,
              schoolMode: true,
              strictUnitGates: true,
              naturalVoice: state.naturalVoice,
              autoRead: state.autoRead,
              slowPace: state.slowPace,
            });
            state.kioskProfiles[kKey] = profile;
          }
          state.kioskActiveCode = entry.code;
          resetReaderView();
          saveKioskSession();
          host.hidden = true;
          setZenMode(true);
          updateMailboxUi();
          if (entry.placement && !profile.placement) {
            populateStepSelect();
            startPlacement();
          } else loadNextPracticeItem({ step: profile.currentStep });
          var heading = $('pw-stage-heading');
          if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
        });
        grid.appendChild(tile);
      });
      host.appendChild(grid);
      if (state.kioskActiveCode) state.kioskProfiles[state.kioskActiveCode.toLowerCase()] = profile;
      var station = getMailboxLiteApi();
      if (state.kioskRoster && state.kioskRoster.length) {
        ensureOptionalScript('word_sounds_take_home_loader.js');
      }
      if (station && station.mountStationExports) station.mountStationExports(host, {
        domain: 'reading', profiles: state.kioskProfiles, deliveries: deliveryByProfile, engine: engine,
        download: downloadBlob, save: saveKioskSession, clear: clearKioskSession,
        ensureCsvLoader: function () { return ensureOptionalScript('word_sounds_take_home_loader.js'); }
      });
    }

    function renderMap() {
      var coverage = $('pw-window-coverage');
      if (coverage && builder && builder.computeWindowSteps) {
        var winSteps = builder.computeWindowSteps(profile.currentStep, 1, maxStepNum);
        var missing = winSteps.filter(function (s) { return !hasQuestionAudio(s); });
        coverage.textContent = missing.length ?
          'Books and Story Checks have recordings. For questions in ' + (missing.length > 1 ? 'Steps ' : 'Step ') + missing.join(', ') +
          ', read together or use an installed voice. Clear the box for a smaller file without recordings.' :
          'Recorded questions, sounds, books and checks are ready for ' + (winSteps.length > 1 ? 'Steps ' : 'Step ') + winSteps.join(', ') +
          '. Clear this for a smaller file with device speech only.';
      }
      var host = $('pw-map-grid');
      if (!host) return;
      clear(host);
      var isCottage = profile.skin !== 'cards';
      allMilestones.forEach(function (ms) {
        var mState = profile.milestones[ms.step] || { completedIds: [], mastered: false };
        // An unavailable later step must not prevent today's question from opening.
        var goal, complete;
        try {
          goal = engine.getStepGoal(profile, ms.step);
          complete = profile.schoolMode ? engine.coverageFor(profile, ms.step).complete : mState.mastered;
        } catch (error) {
          var unavailable = el('button', 'pw-milestone-btn', 'Step ' + ms.step + ' unavailable');
          unavailable.type = 'button';
          unavailable.disabled = true;
          host.appendChild(unavailable);
          return;
        }
        var hasAlert = (profile.needsTeacherQueue || []).some(function (a) { return a.step === ms.step; });
        var cls = 'pw-milestone-btn' + (ms.step >= 11 ? ' is-powerup' : '');
        if (ms.step === profile.currentStep) cls += ' is-current';
        if (complete) cls += ' is-mastered';
        if (hasAlert) cls += ' has-alert';

        var btn = el('button', cls);
        btn.type = 'button';
        if (ms.step === profile.currentStep) btn.setAttribute('aria-current', 'step');
        btn.setAttribute('data-milestone-step', String(ms.step));
        var top = el('span', 'pw-ms-top');
        top.appendChild(el('span', '', ms.step >= 11 ? ('Step ' + ms.step + ' · Reading Studio') : ('Step ' + ms.step)));
        var badge = complete ? (profile.schoolMode ? 'Check complete' : 'Practice complete') : (hasAlert ? 'Teacher tip' :
          (Math.min(goal.count, goal.target) + '/' + goal.target + ' ' + goal.label));
        top.appendChild(el('span', '', badge));
        btn.appendChild(top);
        btn.appendChild(el('span', 'pw-ms-title', (isCottage && ms.cottageLandmark) ? ms.cottageLandmark : (ms.worldTitle || ms.name)));
        btn.appendChild(el('span', 'pw-ms-sub', (isCottage && ms.cottageLandmark) ? ms.name : (ms.targetPattern || ms.focus || ms.name)));

        btn.addEventListener('click', function () {
          profile.currentStep = ms.step;
          if (ms.step >= 11) profile.skin = 'cards';
          if (ms.step <= 2) state.audioFirstK1 = true;
          if (profile.milestones[ms.step]) profile.milestones[ms.step].unlocked = true;
          setFeedback('Switched to Step ' + ms.step + ' — ' + ms.name + '.', '');
          setViewMode(state.viewMode);
    populateStepSelect();
          persistIfEnabled();
          loadNextPracticeItem({ step: ms.step });
        });
        host.appendChild(btn);
      });
    }

    function renderStepUnits() {
      var host = $('pw-step-units');
      if (!host) return;
      clear(host);
      var uInfo = typeof engine.getStepUnits === 'function'
        ? engine.getStepUnits(profile, stageStep())
        : { units: (typeof engine.getStepStrandChecklist === 'function' ? engine.getStepStrandChecklist(profile, stageStep()) : []) };
      (uInfo.units || []).forEach(function (u) {
        var txt = u.label + ': ' + Math.min(u.completed, u.target) + '/' + u.target + (u.done ? ' ✓' : '');
        var pill = el('span', 'pw-unit-pill' + (u.done ? ' is-done' : ''), txt);
        pill.setAttribute('data-step-unit', u.strand);
        host.appendChild(pill);
      });
      if (state.activeItem && state.activeItem._isSpacedReview) {
        host.appendChild(el('span', 'pw-unit-pill is-review', 'Spaced Retention Check'));
      }
    }

    function renderStrands() {
      var host = $('pw-strands-grid');
      if (!host) return;
      clear(host);
      bank.STRANDS.forEach(function (st) {
        var stat = profile.strands[st.id] || { attempted: 0, mastered: 0, guided: 0, microLesson: 0 };
        var completed = stat.mastered + stat.guided + stat.microLesson;
        var pct = stat.attempted ? Math.round((completed / stat.attempted) * 100) : 0;
        var card = el('div', 'pw-strand-card');
        card.appendChild(el('div', 'pw-strand-name', st.label));
        card.appendChild(el('div', 'pw-strand-stat', stat.attempted
          ? (completed + ' of ' + stat.attempted + ' completed (' + stat.mastered + ' first-try)')
          : 'Ready when you reach this strand'));
        var track = el('div', 'pw-bar-track');
        var fill = el('div', 'pw-bar-fill');
        fill.setAttribute('data-pct', String(pct));
        // CSS-safe width class bucket without inline style (strict CSP: style-src 'self')
        track.appendChild(fill);
        card.appendChild(track);
        card.appendChild(el('div', 'pw-strand-stat', stat.attempted ? (pct + '% completed') : ''));
        host.appendChild(card);
      });
    }

    // One picture button selects an answer. The separate speaker can be
    // replayed as often as needed, without recording a response or a hint.
    function appendPicture(cardBtn, wordKey) {
      var spec = expandedModes && expandedModes.PICTURE_SPECS[wordKey];
      var words = root.AlloPathwayWordModels;
      var picture = words && words.pictures[wordKey];
      if (!spec && /^p[0-9]+$/.test(picture) && /^https?:$/.test(root.location.protocol)) {
        var space = 'http://www.w3.org/2000/svg';
        var icon = document.createElementNS(space, 'svg');
        icon.setAttribute('class', 'pw-pic-svg pw-extra-picture');
        icon.setAttribute('viewBox', '0 0 100 100');
        icon.setAttribute('aria-hidden', 'true');
        icon.setAttribute('focusable', 'false');
        var use = document.createElementNS(space, 'use');
        use.setAttribute('href', 'packets_pathway_word_pictures.svg' + '#' + picture);
        use.setAttribute('width', '100');
        use.setAttribute('height', '100');
        icon.appendChild(use);
        cardBtn.appendChild(icon);
        return;
      }
      if (spec && typeof document.createElementNS === 'function') {
        var ns = 'http://www.w3.org/2000/svg';
        var svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('viewBox', '0 0 64 64');
        svg.setAttribute('class', 'pw-pic-svg');
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('focusable', 'false');
        var bgRect = document.createElementNS(ns, 'rect');
        bgRect.setAttribute('width', '64');
        bgRect.setAttribute('height', '64');
        bgRect.setAttribute('rx', '12');
        bgRect.setAttribute('fill', spec.bg || '#f8fafc');
        svg.appendChild(bgRect);
        (spec.shapes || []).forEach(function (sh) {
          var shapeEl = document.createElementNS(ns, sh[0]);
          var attrs = sh[1] || {};
          Object.keys(attrs).forEach(function (k) { shapeEl.setAttribute(k, String(attrs[k])); });
          svg.appendChild(shapeEl);
        });
        cardBtn.appendChild(svg);
      }
    }

    function pictureModel(it, br) {
      var guided = br.phase === 'guided', fresh = br.phase === 'micro_lesson';
      var first = guided ? earlierPicture(it, br) : '';
      var anchor = fresh ? it.microLesson.checkStimulus : it.anchorWord;
      var box = el('div', 'pw-picture-model' + (guided ? ' pw-scaffold-box' : ''));
      function example(label, word, parts) {
        var b = el('button', 'pw-model-word');
        b.type = 'button';
        b.setAttribute('data-model-word', word);
        b.setAttribute('aria-label', label + '. Hear ' + word);
        appendPicture(b, word);
        var text = el('span', 'pw-model-text');
        text.appendChild(el('span', 'hint', label));
        text.appendChild(el('strong', '', word));
        b.appendChild(text);
        b.appendChild(soundSymbol());
        b.addEventListener('click', function () {
          if (br !== state.branchState || it !== state.activeItem) return;
          markUserActive();
          br.listenRequested = true;
          clearSpeakingHighlights();
          playPictureParts(parts, clearSpeakingHighlights);
        });
        box.appendChild(b);
      }
      if (guided) {
        box.appendChild(el('p', 'pw-cue-line', it.listening.focus));
        if (first) {
          var compare = it.listening.compare[first];
          example('Your choice', first, compare.slice(1, it.phonemeKey ? 3 : 2));
        }
      }
      var parts = !guided && !fresh ? [['words', anchor]] :
        fresh ? it.listening.transfer : it.listening.model.slice(1);
      example(fresh ? 'New word' : (first ? 'Listen for' : 'Hear the word'), anchor, parts);
      return box;
    }

    function buildPictureGrid(picList) {
      var picGrid = el('div', 'pw-pic-grid');
      picList.forEach(function (wordKey, idx) {
        var cardBtn = el('button', 'pw-pic-card');
        cardBtn.type = 'button';
        cardBtn.setAttribute('data-picture-word', wordKey);
        cardBtn.setAttribute('data-pw-choice', String(idx));
        cardBtn.setAttribute('aria-label', wordKey);
        appendPicture(cardBtn, wordKey);
        if (!state.audioFirstK1 && (!builder.listeningView || state.branchState.phase !== 'standard')) {
          cardBtn.appendChild(el('span', '', wordKey));
        }
        var pair = el('div', 'pw-picture-option');
        var listen = el('button', 'pw-picture-replay');
        listen.type = 'button';
        listen.setAttribute('aria-label', 'Hear ' + wordKey);
        listen.setAttribute('data-replay-picture', wordKey);
        var audioHint = el('span', 'hint');
        audioHint.appendChild(soundSymbol());
        listen.appendChild(audioHint);
        listen.addEventListener('click', function () {
          markUserActive();
          if (state.branchState) state.branchState.listenRequested = true;
          clearSpeakingHighlights();
          cardBtn.classList.add('is-speaking');
          playPictureAudio('words', wordKey, clearSpeakingHighlights);
        });
        cardBtn.addEventListener('focus', function () {
          if (listenPrefs.auto && cardBtn.matches(':focus-visible')) playPictureAudio('words', wordKey);
        });
        cardBtn.addEventListener('click', function () { markUserActive(); handlePracticeChoice(idx); });
        pair.appendChild(cardBtn);
        pair.appendChild(listen);
        picGrid.appendChild(pair);
      });
      return picGrid;
    }

    function mountListening(wrap, it, br) {
      if (br.phase !== 'standard' || !builder.listeningView) return;
      var row = wrap.querySelector('.pw-audio-row');
      listening = builder.listeningView(wrap, it, {
        prefs: listenPrefs, pictures: expandedModes && expandedModes.PICTURE_SPECS,
        playback: row && row.querySelector('[data-pw-listen="prompt"]'),
        draw: appendPicture, speaker: soundSymbol, stop: stopNarration, stopHere: true, listen: speakCurrentActivePrompt,
        replay: function (word, button) {
          markUserActive();
          br.listenRequested = true;
          clearSpeakingHighlights();
          button.classList.add('is-speaking');
          playPractice(narration.option(word, it, 'standard'), it.step, clearSpeakingHighlights);
        }
      });
      // Keep the answers next to the question. Extra replays and clues follow them.
      if (listening && row) wrap.appendChild(row);
    }

    // These four activities have structured answers. Keep edits unscored
    // until Check, and keep the current selection through a layout refresh.
    function renderReadingTask(wrap, it, br) {
      var type = it.itemType;
      var tapping = type === 'elkonin_sound_tap';
      var building = type === 'morpheme_tile_build';
      var evidence = type === 'text_evidence_click';
      if (!tapping && !building && !evidence && type !== 'organizer_slot_match') return false;

      var guided = br.phase === 'guided';
      var draft = state.tactileDraft;
      if (!draft || draft.taskId !== it.id || draft.phase !== br.phase) {
        draft = state.tactileDraft = {
          taskId: it.id, phase: br.phase, taps: 0, parts: [], sentence: -1, assignments: {}, slot: 0,
        };
      }
      var section = el('div', 'pw-reading-task');
      var status = el('p', 'pw-task-status');
      status.setAttribute('role', 'status');
      status.setAttribute('aria-atomic', 'true');
      var body = el('div', 'pw-task-work');
      var actions = el('div', 'pw-task-actions');
      var keys = el('p', 'hint pw-task-keys');
      if ($('pw-kbd-hint')) $('pw-kbd-hint').hidden = true;
      var check = button('Check answer', 'pw-btn pw-btn-primary', 'check', submit);
      check.setAttribute('data-reading-task-check', '');
      var undo = button('Undo', 'pw-btn pw-btn-quiet', 'undo', undoLast);
      var taskSize = tapping ? it.boxes.length : (building ? it.expectedMorphemes.length : 0);

      function current() {
        return br === state.branchState && it === state.activeItem && !br.resolved && draft === state.tactileDraft;
      }
      function button(label, cls, key, action) {
        var b = el('button', cls, label);
        b.type = 'button';
        b.setAttribute('data-task-action', key);
        b.addEventListener('click', function () {
          if (!current() || b.disabled || b.getAttribute('aria-disabled') === 'true') return;
          markUserActive();
          action();
        });
        return b;
      }
      function shortcut(b, index) {
        b.setAttribute('data-pw-choice', String(index));
        b.setAttribute('aria-keyshortcuts', String(index + 1));
      }
      function update(focusKey) {
        clear(body);
        var ready;
        if (tapping || building) ready = drawTiles();
        else if (evidence) ready = drawSentences();
        else ready = drawOrganizer();
        check.disabled = !ready;
        undo.disabled = !draft.parts.length && !draft.taps;
        var choices = body.querySelectorAll('[data-pw-choice]');
        var instructions = ['R to listen', guided ? 'H to hear the clue' : 'H for a clue'];
        if (choices.length) {
          var numbers = Array.from(choices, function (b) { return b.getAttribute('aria-keyshortcuts'); });
          var range = numbers.length <= 2 ? numbers.join(' or ') : numbers[0] + '–' + numbers[numbers.length - 1];
          instructions.push(range + (tapping || building ? ' to choose a tile' : evidence ? ' to select a sentence' : ' to choose a card'));
        }
        if (!undo.disabled) instructions.push('Backspace to undo');
        keys.textContent = instructions.join(' · ');
        if (focusKey) {
          var next = section.querySelector('[data-task-action="' + focusKey + '"]:not(:disabled)');
          if (!next) next = body.querySelector('button:not(:disabled)') || check;
          next.focus();
        }
      }
      function submit() {
        if (check.disabled) return;
        var answer;
        if (tapping) answer = { tappedCount: draft.taps, tileValues: draft.parts.slice() };
        else if (building) answer = { morphemes: draft.parts.slice() };
        else if (evidence) answer = { sentenceIndex: draft.sentence };
        else answer = { slotAssignments: Object.assign({}, draft.assignments) };
        handlePracticeChoice(answer);
      }
      function undoLast() {
        if (draft.parts.length) draft.parts.pop();
        else if (draft.taps) draft.taps--;
        update(tapping && draft.taps < taskSize ? 'sound-' + draft.taps : 'part-0');
      }
      function drawTiles() {
        var tappingNow = tapping && draft.taps < taskSize;
        var done = draft.parts.length === taskSize;
        var places = el('div', 'pw-task-parts');
        places.setAttribute('role', 'group');
        places.setAttribute('aria-label', tapping ? 'Sound boxes' : 'Word parts in order');
        var addTap = function () {
          draft.taps++;
          update(draft.taps === taskSize ? 'part-0' : 'sound-' + draft.taps);
        };
        for (var i = 0; i < taskSize; i++) {
          var part = draft.parts[i];
          var position = (tapping ? 'Sound ' : 'Part ') + (i + 1) + ' of ' + taskSize;
          var cell;
          if (tappingNow) {
            cell = button(i < draft.taps ? '\u2713' : String(i + 1), 'pw-sound-box', 'sound-' + i, addTap);
            cell.disabled = i !== draft.taps;
            cell.setAttribute('aria-label', position + (i < draft.taps ? ', tapped' : ''));
          } else {
            cell = el('span', 'pw-task-piece', part || String(i + 1));
            cell.setAttribute('aria-hidden', 'true');
          }
          if (part || (tappingNow && i < draft.taps)) cell.classList.add('is-filled');
          if (i === (tappingNow ? draft.taps : draft.parts.length)) cell.classList.add('is-next');
          places.appendChild(cell);
        }
        body.appendChild(places);
        if (tappingNow) {
          status.textContent = 'Tap once for each sound. Box ' + (draft.taps + 1) + ' of ' + taskSize + '.';
          return false;
        }
        var count = draft.parts.length;
        if (done) {
          status.textContent = 'You built ' + draft.parts.join('') + '. Check it or undo the last part.';
          return true;
        }
        status.textContent = (count ? draft.parts.join(' + ') + '. ' : '') +
          (tapping ? 'Choose letters for sound ' : 'Choose word part ') + (count + 1) + ' of ' + taskSize + '.';
        var tray = el('div', 'pw-tile-tray');
        tray.setAttribute('role', 'group');
        tray.setAttribute('aria-label', tapping ? 'Letter tiles' : 'Word parts');
        var bankTiles = guided && it.guidedTileBank ? it.guidedTileBank : it.tileBank;
        // The authored list often starts with the answer. Mix once per item,
        // keeping positions stable while the learner adds and undoes parts.
        var seed = it.id.split('').reduce(function (s, ch) { return (s * 31 + ch.charCodeAt(0)) >>> 0; }, 17);
        var tiles = bankTiles.slice();
        for (var n = tiles.length - 1; n > 0; n--) {
          seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
          var j = seed % (n + 1);
          var tmp = tiles[n]; tiles[n] = tiles[j]; tiles[j] = tmp;
        }
        tiles.forEach(function (tile, idx) {
          var value = typeof tile === 'string' ? tile : tile.text;
          var key = 'part-' + idx;
          var choice = button(value, 'pw-tile-btn', key, function () {
            draft.parts.push(value);
            update(draft.parts.length === taskSize ? 'check' : key);
          });
          var kbd = el('span', 'pw-key-number', String(idx + 1));
          kbd.setAttribute('aria-hidden', 'true');
          choice.appendChild(kbd);
          if (guided && tile.meaning) choice.appendChild(el('small', '', tile.meaning));
          shortcut(choice, idx);
          tray.appendChild(choice);
        });
        body.appendChild(tray);
        return false;
      }
      function drawSentences() {
        var indices = guided ? it.guidedSentenceIndices : null;
        var rows = el('div', 'pw-task-sentences');
        rows.setAttribute('role', 'group');
        rows.setAttribute('aria-label', 'Choose the sentence that proves your answer');
        it.sentences.forEach(function (line, i) {
          var canPick = !indices || indices.indexOf(i) !== -1;
          var key = 'line-' + i;
          var row = canPick ? button('', 'pw-task-option', key, function () {
            draft.sentence = i;
            update(key);
          }) : el('p', 'pw-task-context');
          row.appendChild(el('strong', '', String(i + 1)));
          row.appendChild(el('span', '', line));
          if (canPick) {
            row.setAttribute('aria-pressed', String(draft.sentence === i));
            shortcut(row, i);
          }
          rows.appendChild(row);
        });
        body.appendChild(rows);
        status.textContent = draft.sentence < 0
          ? (indices ? 'Choose between sentences ' + indices.map(function (i) { return i + 1; }).join(' and ') + '.' : 'Select one sentence, then check your answer.')
          : 'Sentence ' + (draft.sentence + 1) + ' selected. Change it or check below.';
        return draft.sentence >= 0;
      }
      function drawOrganizer() {
        var slot = it.slots[draft.slot];
        var filled = Object.keys(draft.assignments).length;
        var places = el('div', 'pw-task-slots');
        places.setAttribute('role', 'group');
        places.setAttribute('aria-label', 'Your matches. Choose one to change it.');
        it.slots.forEach(function (s, i) {
          var placed = it.cards.find(function (card) { return card.id === draft.assignments[s.id]; });
          if (!placed) return;
          var place = button('', 'pw-task-slot', 'slot-' + i, function () {
            draft.slot = i;
            update('card-' + it.cards.indexOf(placed));
          });
          place.appendChild(el('strong', '', (i + 1) + '. ' + s.label));
          place.appendChild(el('span', '', placed.text));
          place.setAttribute('aria-pressed', String(i === draft.slot));
          places.appendChild(place);
        });
        if (!slot) {
          status.textContent = 'All headings matched. Choose a match to change it, or check your answer.';
          body.appendChild(places);
          return true;
        }
        status.textContent = 'Match ' + (draft.slot + 1) + ' of ' + it.slots.length + ' · Choose a card for “' + slot.label + '.”';
        var deck = el('div', 'pw-task-sentences');
        deck.setAttribute('role', 'group');
        deck.setAttribute('aria-label', status.textContent);
        it.cards.forEach(function (card, idx) {
          var old = it.slots.find(function (s) { return draft.assignments[s.id] === card.id; });
          var pick = button('', 'pw-task-option', 'card-' + idx, function () {
            if (old && old.id !== slot.id) delete draft.assignments[old.id];
            draft.assignments[slot.id] = card.id;
            draft.slot = it.slots.findIndex(function (s) { return !draft.assignments[s.id]; });
            var nextCard = it.cards.findIndex(function (c) {
              return !it.slots.some(function (s) { return draft.assignments[s.id] === c.id; });
            });
            update(draft.slot < 0 ? 'check' : 'card-' + nextCard);
          });
          pick.appendChild(el('strong', '', String(idx + 1)));
          var label = el('span', '', card.text);
          if (old) label.appendChild(el('small', '', old === slot ? 'Keep this match' : 'Move from ' + old.label));
          pick.appendChild(label);
          pick.setAttribute('aria-pressed', String(old === slot));
          shortcut(pick, idx);
          deck.appendChild(pick);
        });
        body.appendChild(deck);
        if (filled) {
          body.appendChild(el('p', 'pw-matched-label', 'Your matches · Choose one to edit'));
          body.appendChild(places);
        }
        return filled === it.slots.length;
      }

      if (evidence || type === 'organizer_slot_match') {
        var heading = el('div', 'pw-task-text-head');
        heading.appendChild(el('h4', '', evidence ? it.passageTitle : it.organizerTitle));
        var listen = button('Read passage aloud', 'pw-btn pw-btn-quiet', 'read', function () {
          br.listenRequested = true;
          var sentences = evidence ? it.sentences : [it.passage];
          playPractice(sentences.map(function (s) { return ['lines', s]; }), it.step, clearSpeakingHighlights, listen);
        });
        heading.appendChild(listen);
        section.appendChild(heading);
        if (!evidence) section.appendChild(el('p', 'pw-task-passage', it.passage));
      }
      section.appendChild(status);
      section.appendChild(body);
      if (tapping || building) actions.appendChild(undo);
      actions.appendChild(check);
      section.appendChild(actions);
      section.appendChild(keys);
      wrap.appendChild(section);
      update();
      return true;
    }

    function renderStage() {
      stopNarration();
      listening = null;
      var host = $('pw-stage-host');
      var pill = $('pw-phase-pill');
      var heading = $('pw-stage-heading');
      if (!host) return;
      clear(host);
      if ($('pw-kbd-hint')) $('pw-kbd-hint').hidden = false;

      // The printed directions and clues also use the narration helpers.
      // Keep the backpack and other activities available in an incomplete copy.
      if (!narration && state.mode !== 'minibook' && state.mode !== 'oral_check') {
        if (heading) heading.textContent = 'Reading practice is unavailable';
        if (pill) pill.textContent = 'Missing activity file';
        var notice = el('p', 'hint', 'Save your backpack before leaving. Reopen Guided Reading with all its files, including packet_pathway_builder.js.');
        notice.setAttribute('role', 'status');
        host.appendChild(notice);
        return;
      }

      if (state.mode === 'warmup' && state.warmUpState) {
        renderWarmUpStage(host, pill, heading);
        return;
      }

      if (state.mode === 'minibook' && state.miniBookState && miniBooksApi) {
        var mbs = state.miniBookState;
        var bk = mbs.book;
        var pg = bk.pages[mbs.pageIdx] || bk.pages[0];
        if (heading) heading.textContent = 'Mini-Book: ' + bk.title + ' (Step ' + bk.step + ')';
        if (pill) { pill.textContent = 'Page ' + (mbs.pageIdx + 1) + ' of ' + bk.pages.length + ' · ' + bk.patternFocus; pill.className = 'pw-pill'; }

        var bFrame = el('div', 'pw-book-frame');
        bFrame.setAttribute('data-minibook-step', String(bk.step));
        var sceneSvg = miniBooksApi.buildSceneSvg(document, pg.scene);
        if (sceneSvg) bFrame.appendChild(sceneSvg);

        var focusSet = {};
        (pg.focusWords || []).forEach(function (fw) { focusSet[String(fw).toLowerCase()] = true; });
        var wordWrap = el('div', 'pw-book-words');
        var rawWords = String(pg.text || '').split(/\s+/).filter(Boolean);
        rawWords.forEach(function (w, idx) {
          var cleanW = w.replace(/[^a-zA-Z'-]/g, '');
          var isFoc = Boolean(focusSet[cleanW.toLowerCase()]);
          var wb = el('button', 'pw-book-word' + (isFoc ? ' is-focus' : ''), w);
          wb.type = 'button';
          wb.setAttribute('data-book-word-idx', String(idx));
          wb.addEventListener('click', function () {
            markUserActive();
            stopNarration();
            var ticket = audioTicket;
            wb.classList.add('is-speaking');
            loadBookAudio(bk.step).then(function (bank) {
              if (ticket !== audioTicket) return;
              var src = bank && bank.words && bank.words[cleanW.toLowerCase()];
              playWordClip(cleanW, src, clearSpeakingHighlights);
            });
          });
          wordWrap.appendChild(wb);
        });
        bFrame.appendChild(wordWrap);
        bFrame.appendChild(el('p', 'hint pw-book-caption', 'Tap any word to hear it aloud. Indigo words highlight today\'s target pattern (' + bk.patternFocus + ').'));

        var navRow = el('div', 'pw-book-nav');
        var prevB = el('button', 'pw-btn pw-btn-quiet', 'Previous Page');
        prevB.type = 'button';
        prevB.disabled = mbs.pageIdx <= 0;
        prevB.addEventListener('click', function () {
          clearSpeakingHighlights();
          mbs.pageIdx = Math.max(0, mbs.pageIdx - 1);
          renderStage();
        });

        var readPageBtn = el('button', 'pw-btn pw-btn-quiet pw-btn-listen', 'Listen to page');
        readPageBtn.type = 'button';
        readPageBtn.id = 'pw-book-read-aloud';
        var pauseBtn = el('button', 'pw-btn pw-btn-quiet', 'Pause');
        pauseBtn.type = 'button';
        pauseBtn.id = 'pw-book-pause';
        pauseBtn.hidden = true;
        pauseBtn.addEventListener('click', function () {
          var audio = activeAudioEl;
          if (!audio || pauseBtn.hidden) return;
          if (!audio.paused) {
            audio.pause();
            pauseBtn.textContent = 'Resume';
            return;
          }
          var resumed = audio.play();
          if (resumed && resumed.catch) resumed.catch(function () {
            if (activeAudioEl === audio) stopNarration();
          });
        });
        readPageBtn.addEventListener('click', function () {
          stopNarration();
          markUserActive();
          var ticket = audioTicket;
          var btns = wordWrap.querySelectorAll('.pw-book-word');
          var previous = -1;
          function highlight(index) {
            if (index === previous || !btns[index]) return;
            if (btns[previous]) btns[previous].classList.remove('is-speaking');
            btns[index].classList.add('is-speaking');
            previous = index;
          }
          var wi = 0;
          function walkWord() {
            clearSpeakingHighlights();
            if (wi >= btns.length) return;
            btns[wi].classList.add('is-speaking');
            var cleanToken = String(rawWords[wi] || '').replace(/[^a-zA-Z'-]/g, '');
            if (cleanToken) playWordClip(cleanToken, '', function () { afterSpeech(walkWord); });
            else afterSpeech(walkWord);
            wi += 1;
          }
          loadBookAudio(bk.step).then(function (bank) {
            if (ticket !== audioTicket) return;
            var pages = bank && bank.books && bank.books[bk.step];
            var take = pages && pages[mbs.pageIdx];
            if (!take || take.text !== pg.text || !Array.isArray(take.marks) || take.marks.length !== btns.length) {
              walkWord();
              return;
            }
            playRecording(take.src, pg.text, ticket, stopNarration);
            var audio = activeAudioEl;
            if (!audio || ticket !== audioTicket) return;
            function follow() {
              if (ticket !== audioTicket || audio.paused) return;
              var timeMs = audio.currentTime * 1000;
              var word = 0;
              while (word + 1 < take.marks.length && take.marks[word + 1] <= timeMs) word++;
              highlight(word);
            }
            audio.onplaying = function () {
              if (ticket !== audioTicket) return;
              pauseBtn.textContent = 'Pause';
              pauseBtn.hidden = false;
              follow();
              if (bookHighlightTimer == null) bookHighlightTimer = setInterval(follow, 55);
            };
          });
        });

        function leaveBook(finished) {
          if (state.miniBookState !== mbs) return;
          stopNarration();
          state.miniBookState = null;
          state.mode = 'practice';
          setFeedback(finished ? 'Finished “' + bk.title + '”. Try the next question when you are ready.' : '', finished ? 'good' : '');
          if (state.activeItem && state.branchState && !state.branchState.resolved) {
            state.itemShownAtTs = Date.now() - mbs.practiceMs;
            renderAll();
          } else loadNextPracticeItem({ step: profile.currentStep });
          if (heading) heading.focus();
        }
        var backBtn = el('button', 'pw-btn pw-btn-quiet', 'Back to practice');
        backBtn.type = 'button';
        backBtn.id = 'pw-book-return';
        backBtn.addEventListener('click', function () { leaveBook(false); });
        var printBkBtn = el('button', 'pw-btn', 'Print 4-Page Take-Home Mini-Book');
        printBkBtn.type = 'button';
        printBkBtn.id = 'pw-print-minibook';
        printBkBtn.addEventListener('click', function () { renderPrintableMiniBook(bk); });

        var nextB = el('button', 'pw-btn pw-btn-primary', mbs.pageIdx + 1 < bk.pages.length ? 'Next Page' : 'Finish Book & Practice');
        nextB.type = 'button';
        nextB.id = 'pw-book-next';
        nextB.addEventListener('click', function () {
          clearSpeakingHighlights();
          if (mbs.pageIdx + 1 < bk.pages.length) {
            mbs.pageIdx += 1;
            renderStage();
          } else {
            leaveBook(true);
          }
        });

        navRow.appendChild(prevB);
        navRow.appendChild(readPageBtn);
        navRow.appendChild(pauseBtn);
        navRow.appendChild(printBkBtn);
        navRow.appendChild(nextB);
        navRow.appendChild(backBtn);
        bFrame.appendChild(navRow);
        if (!state.zenMode && !state.kioskRoster.length) {
          var exportsBox = el('details', 'pw-book-downloads');
          exportsBox.appendChild(el('summary', '', 'Save this mini-book'));
          var downloadStatus = el('p', 'hint');
          downloadStatus.setAttribute('role', 'status');
          function addBookDownload(id, label, printOnly) {
            var btn = el('button', 'pw-btn', label);
            btn.type = 'button';
            btn.id = id;
            btn.addEventListener('click', function () {
              btn.disabled = true;
              downloadStatus.textContent = 'Preparing your mini-book…';
              var files = ['packets_decodable_studio.js', 'packets_heart_words_en.js'];
              if (!printOnly) files.push('word_sounds_take_home_loader.js', 'packet_read_along_builder.js');
              Promise.all(files.map(ensureOptionalScript)).then(function (tools) {
                if (tools.some(function (tool) { return !tool; })) throw new Error('Mini-book tools did not load.');
                var options = { step: bk.step, minibooks: miniBooksApi, heartWords: tools[1],
                  loader: tools[2], readAlongBuilder: tools[3] };
                var result = printOnly ? tools[0].buildPrintableMiniBookHtml(options)
                  : tools[0].buildDecodableMiniBookPacket(options);
                if (!result || !result.html || !downloadBlob(result.fileName, result.html, 'text/html;charset=utf-8')) {
                  throw new Error('Download did not start.');
                }
                downloadStatus.textContent = 'Check your downloads for ' + result.fileName + '.';
              }).catch(function () {
                downloadStatus.textContent = 'Could not save the mini-book. Check your connection and try again.';
              }).finally(function () { btn.disabled = false; });
            });
            exportsBox.appendChild(btn);
          }
          addBookDownload('pw-book-offline', 'Save offline practice', false);
          addBookDownload('pw-book-paper', 'Save a printable booklet', true);
          exportsBox.appendChild(downloadStatus);
          bFrame.appendChild(exportsBox);
        }
        if (builder && builder.readingGuide && miniBooksApi.getReadingGuide) {
          builder.readingGuide(bFrame, miniBooksApi.getReadingGuide(bk.step), mbs.pageIdx, function (shortText) {
            renderPrintableMiniBook(bk, shortText);
            var control = $('pw-builder-sheet').querySelector('button');
            if (control) control.focus();
          });
        }
        host.appendChild(bFrame);
        return;
      }

      if (state.mode === 'oral_check' && state.oralState) {
        if (heading) heading.textContent = 'Teacher observation · Step ' + profile.currentStep;
        if (pill) { pill.textContent = 'Read aloud or listen and retell'; pill.className = 'pw-pill'; }
        host.appendChild(state.oralState.node);
        return;
      }

      if (state.mode === 'capstone' && state.capstoneState) {
        var cs = state.capstoneState;
        var cap = cs.capstone;
        if (heading) heading.textContent = 'Step ' + cap.step + ' Story Check — ' + cap.title;
        if (pill) { pill.textContent = 'Connected Reading · Question ' + (cs.index + 1) + ' of ' + cap.questions.length; pill.className = 'pw-pill'; }
        var q = cap.questions[cs.index];
        var access = null;
        if (profile.schoolMode && cap.step > 2) {
          access = el('p', 'hint', cs.readAloud ? 'Listening practice. Use a new text for an independent check.' : 'You can hear the question and choices. Listening to the passage makes this a practice reading. Use a new text for an independent check.');
          access.setAttribute('role', 'status');
          host.appendChild(access);
        }
        currentStoryPanel = builder.storyPanel(host, cap, cs.index, {
          rate: state.slowPace ? 0.85 : 1,
          before: stopNarration,
          listen: function (kind) {
            engine.requestStoryAudio(profile, cs, kind);
            if (cs.readAloud && access) {
              access.textContent = 'Listening practice. Use a new text for an independent check.';
              persistIfEnabled(true);
            }
          },
          load: function () { return loadCheckAudio(cap.step); },
          speak: function (text, done, failed) {
            return speech && speech.speak(text, state.slowPace ? 0.85 : 0.96, done, failed);
          },
          stopSpeech: function () { if (speech) speech.cancel(); },
          answer: function (choice) { answerStoryCheck(cs, q, choice); }
        });
        var back = el('button', 'pw-btn pw-btn-quiet', 'Back to practice');
        back.type = 'button';
        back.setAttribute('data-story-back', '1');
        back.addEventListener('click', function () {
          stopNarration();
          state.mode = 'practice';
          state.capstoneState = null;
          if (!state.activeItem) loadNextPracticeItem({ step: profile.currentStep });
          else renderAll();
        });
        host.appendChild(back);
        return;
      }

      if (state.mode === 'placement' && state.placementSession) {
        var sess = state.placementSession;
        if (sess.done && sess.result) {
          var res = sess.result;
          if (heading) heading.textContent = 'Placement Guide Ready';
          if (pill) { pill.textContent = 'Try Step ' + res.recommendedStep; pill.className = 'pw-pill'; }
          host.appendChild(el('h3', '', 'Suggested Start: Step ' + res.recommendedStep + ' — ' + res.milestoneName));
          host.appendChild(el('p', '', res.reason));
          host.appendChild(el('p', 'hint', 'This starting point is provisional. Check a new word and a short reading sample with a teacher. You can also choose a step together.'));
          host.appendChild(el('p', 'hint', res.totalRight + ' of ' + res.itemsGiven + ' right across steps ' + res.checkedSteps.join(', ') + '.'));
          var skills = sess.secondary
            ? { word_study: 'Word study', grammar: 'Grammar', comprehension: 'Comprehension' }
            : { phonological: 'Sounds', phonics: 'Letters and sounds', structural: 'Word parts', vocabulary: 'Word meaning', comprehension: 'Comprehension' };
          var sampled = el('ul', 'pw-sampled');
          Object.keys(skills).forEach(function (k) {
            var questions = res.sampled.filter(function (q) { return q.skill === k; });
            var heard = questions.filter(function (q) { return q.listenRequested; }).length;
            sampled.appendChild(el('li', '', skills[k] + ' · ' +
              (questions.length ? questions.filter(function (q) { return q.correct; }).length + ' of ' + questions.length : 'Not sampled') +
              (heard ? ' · audio requested on ' + heard : '')));
          });
          host.appendChild(sampled);
          if (sess.secondary) {
            host.appendChild(el('p', 'hint', 'Use the three-strand starter in Plan a reading group for a separate goal in each area.'));
            var plan = el('a', 'pw-btn pw-btn-quiet', 'Plan a reading group');
            plan.href = 'packets-reading-plan.html';
            host.appendChild(plan);
          }
          var ready = confirmReadingStart(host, sess);
          var row = el('div', 'pw-alert-actions');
          var goBtn = el('button', 'pw-btn pw-btn-primary', (res.evidence && !res.evidence.correct ?
            'Try with teacher at Step ' : 'Begin Practice at Step ') + res.recommendedStep);
          goBtn.disabled = !ready;
          goBtn.type = 'button';
          goBtn.addEventListener('click', function () {
            if (!ready || !goBtn.isConnected || state.placementSession !== sess) return;
            engine.applyPlacement(profile, res);
            setViewMode(state.viewMode);
    populateStepSelect();
            persistIfEnabled();
            setFeedback('Starting at Step ' + res.recommendedStep + ' — ' + res.milestoneName + '.', 'good');
            loadNextPracticeItem({ step: res.recommendedStep });
          });
          row.appendChild(goBtn);
          leavePlacement(row, sess);
          host.appendChild(row);
          return;
        }
        var pItem = engine.getCurrentPlacementItem(sess);
        if (!pItem) return;
        if (heading) heading.textContent = 'Quick Placement Check (Item ' + (sess.responses.length + 1) + ')';
        if (pill) { pill.textContent = 'Checking Step ' + pItem.step; pill.className = 'pw-pill'; }
        host.appendChild(el('h3', '', narration.printed(pItem.prompt)));
        host.appendChild(buildAudioRow({
          promptLabel: 'Listen to question',
          item: pItem, turn: 'standard',
          singleWord: /^[a-zA-Z]{2,18}$/.test(String(pItem.stimulus || '').trim()) ? String(pItem.stimulus).trim() : '',
          choices: pItem.choices,
        }));
        var placementCue = narration.shown(pItem, 'standard', true);
        if (placementCue) host.appendChild(el('div', 'pw-stimulus', placementCue));
        var pGrid = el('div', 'pw-choices-grid');
        pItem.choices.forEach(function (ch, idx) {
          var b = el('button', 'pw-choice-btn', ch);
          b.type = 'button';
          b.addEventListener('click', function () {
            if (!b.isConnected || state.placementSession !== sess || sess.done ||
                engine.getCurrentPlacementItem(sess).id !== pItem.id) return;
            var out = engine.answerPlacementItem(sess, idx);
            savePlacement();
            if (out.done && out.result) {
              // Preview a possible start. Only the Begin Practice action changes the step.
              setFeedback('Quick check finished. Confirm the suggested start with a teacher at Step ' + out.result.recommendedStep + '.', 'good');
            }
            renderAll();
            focusReadingHeading('pw-stage-heading');
          });
          b.setAttribute('data-pw-choice', String(idx));
          b.setAttribute('aria-keyshortcuts', String(idx + 1));
          appendChoice(pGrid, b, ch, idx, pItem);
        });
        host.appendChild(pGrid);
        leavePlacement(host, sess);
        return;
      }

      var it = state.activeItem;
      var br = state.branchState;
      var ms = getMs(stageStep());
      var focusLabel = it && it._secondarySkill ? secondaryNames[it._secondarySkill] + ' · ' : '';
      var taskName = it && state.zenMode && readingTaskNames[it.itemType];
      if (heading) heading.textContent = focusLabel + 'Step ' + ms.step + ' — ' + (taskName || ms.name);
      if (!it || !br) {
        if (profile.schoolMode) {
          var status = engine.coverageFor(profile, ms.step);
          var covered = engine.getStepStrandChecklist(profile, ms.step).every(function (unit) { return unit.done; });
          var available = generators && generators.getCapstonesForStep(ms.step);
          var story = available && available.length && engine.openStoryCheck(profile, available);
          var ready = covered && !status.story && story && !story.practice;
          if (pill) { pill.textContent = status.complete ? 'Step check complete' : ready ? 'Story Check' : 'Teacher check-in'; pill.className = 'pw-pill'; }
          if (status.complete) {
            host.appendChild(el('p', '', 'You completed this step. Save your results or choose a new step.'));
          } else if (ready) {
            host.appendChild(el('p', '', 'You have two new answers in each strand. Read the story and answer its questions.'));
            var start = el('button', 'pw-btn pw-btn-primary', 'Start Story Check');
            start.type = 'button';
            start.addEventListener('click', function () { startCapstone(ms.step); });
            host.appendChild(start);
          } else {
            host.appendChild(el('p', '', 'Save your work and ask your teacher for a lesson or a new example. Repeating a question is practice.'));
          }
        } else host.appendChild(el('p', '', 'No more questions are available here. Pick another step on the map or save your results.'));
        return;
      }

      if (engine.isPracticeRepeat && engine.isPracticeRepeat(profile, it)) {
        var again = el('p', 'pw-hint', 'You have tried this question before. This turn is for practice and keeps your first result.');
        again.setAttribute('data-pw-retry', '1');
        host.appendChild(again);
      }

      if (br.phase === 'micro_lesson') {
        if (pill) { pill.textContent = 'Step ' + it.step + ' · 30-Second Mini-Lesson'; pill.className = 'pw-pill pw-pill-lesson'; }
        var ml = it.microLesson;
        var box = el('div', 'pw-lesson-box');
        box.setAttribute('data-branch-phase', 'micro_lesson');
        box.appendChild(el('h3', '', 'Mini-Lesson: ' + narration.display(ml.ruleTitle)));
        box.appendChild(buildAudioRow({
          promptLabel: 'Listen to mini-lesson',
          picture: it.itemType === 'picture_sound_match',
          pictureParts: it.listening ? pictureParts(it, br.phase) : null,
          onSound: it.listening && it.phonemeKey ? function () { modelSound(it, br); } : null,
          item: it, turn: 'mini',
          singleWord: ml.checkAudioWord || '',
          wordLabel: '🔊 Hear new word',
          choices: ml.checkChoices,
        }));
        box.appendChild(el('p', '', narration.display(ml.ruleBody)));
        if (it.itemType === 'picture_sound_match') {
          box.appendChild(el('h3', '', ml.checkPrompt));
          box.appendChild(pictureModel(it, br));
          box.appendChild(buildPictureGrid(ml.checkChoices));
          host.appendChild(box);
          return;
        }
        var ul = el('ul', 'pw-example-list');
        ml.workedExamples.forEach(function (ex) {
          var li = el('li');
          li.appendChild(el('strong', '', narration.display(ex.word) + ': '));
          li.appendChild(document.createTextNode(narration.display(ex.breakdown + ' — ' + ex.cue)));
          ul.appendChild(li);
        });
        box.appendChild(ul);
        box.appendChild(el('h3', '', narration.printed(ml.checkPrompt)));
        var checkCue = narration.shown(it, 'micro_lesson', true);
        if (checkCue) box.appendChild(el('div', 'pw-stimulus', checkCue));
        var cGrid = el('div', 'pw-choices-grid');
        ml.checkChoices.forEach(function (ch, idx) {
          var b = el('button', 'pw-choice-btn', ch);
          b.type = 'button';
          b.addEventListener('click', function () { handlePracticeChoice(idx); });
          b.setAttribute('data-pw-choice', String(idx));
          appendChoice(cGrid, b, ch, idx, it);
        });
        box.appendChild(cGrid);
        host.appendChild(box);
        return;
      }

      var isGuided = br.phase === 'guided';
      var iType = it.itemType || 'mc';
      if (pill) {
        var typeTag = iType === 'sound_box_map' ? 'Sound Boxes'
          : (iType === 'syllable_tap_split' ? 'Syllable Split'
            : (iType === 'pattern_sort_2bin' ? 'Pattern Sort'
              : (iType === 'word_chain_swap' ? 'Word Chain'
                : (iType === 'sentence_cloze' ? 'Sentence Cloze'
                  : (iType === 'picture_sound_match' ? 'Picture Sound Match'
                    : (iType === 'fluency_phrase_scoop' ? 'Phrase Scoop Fluency'
                      : (iType === 'audio_dictation_spell' ? 'Hear & Spell Mapping'
                        : (iType === 'clause_assemble' ? 'Academic Clause Builder'
                          : (it.strand === 'fluency' ? (profile.untimedMode ? 'Heart Word (Untimed)' : 'Fluency Automaticity') : 'Practice')))))))));
        pill.textContent = 'Step ' + it.step + ' · ' + (readingTaskNames[iType] || typeTag) + (isGuided ? ' · Guided Clue' : '');
        pill.className = 'pw-pill' + (isGuided ? ' pw-pill-guided' : '');
      }
      var wrap = el('div');
      wrap.setAttribute('data-branch-phase', br.phase);
      wrap.setAttribute('data-item-type', iType);
      wrap.appendChild(el('h3', '', narration.printed(it.prompt)));
      var list = isGuided ? it.guidedChoices : it.choices;
      var target = String(it.targetWord || '').trim();
      var auditoryTask = iType === 'audio_dictation_spell' || it.source === 'wordlist_bank' || it.source === 'cat_pool';
      var preview = narration.shown(it, br.phase, true);
      var singleTarget = iType !== 'picture_sound_match' && /^[a-zA-Z]{2,18}$/.test(target) &&
        (auditoryTask || String(preview || '').toLowerCase().trim() === target.toLowerCase()) ? target : '';
      var fullQuestion = !isGuided && listeningTask(it);
      var soundTap = iType === 'elkonin_sound_tap';
      var hearParts = soundTap && isGuided && Array.isArray(it.modelSounds);
      var audioRow = buildAudioRow({
        picture: iType === 'picture_sound_match',
        fullQuestion: fullQuestion,
        promptLabel: soundTap ? 'Hear word' : fullQuestion ? 'Play question and choices' : (readingTaskNames[iType] ? 'Read question' : '🔊 Listen to question'),
        pictureParts: soundTap ? [['words', it.targetWord]] : it.listening ? [['lines', it.prompt]] : null,
        onSound: hearParts ? function () {
          playPictureParts(it.modelSounds.map(function (sound) { return ['sounds', sound]; }), clearSpeakingHighlights);
        } : it.listening || it.letterKey ? function () { modelSound(it, br); } : null,
        soundLabel: hearParts ? 'Hear sounds' : (it.soundTask === 'rhyme' ? 'Hear a rhyme' : 'Hear the sound') + (!isGuided && (it.listening || it.letterKey) ? ' (clue)' : ''),
        soundHelp: !isGuided && (it.listening || it.letterKey),
        shortSound: it.soundTask === 'rhyme' ? (isGuided ? 'Rhyme' : 'Rhyme clue') : (isGuided ? 'Sound' : 'Sound clue'),
        pictureHint: iType === 'picture_sound_match' && isGuided ? it.guidedHint : '',
        item: it, turn: isGuided ? 'guided' : 'standard',
        phonemeKey: it.phonemeKey || '',
        letterKey: isGuided ? it.letterKey : '',
        singleWord: soundTap ? '' : it.letterKey ? target : singleTarget,
        audioDataUri: it.audioDataUri || '',
        choices: (iType === 'mc' || iType === 'sentence_cloze')
          ? list
          : (iType === 'picture_sound_match' ? (isGuided ? (it.guidedPictureChoices || list) : (it.pictureChoices || list)) : null),
        extraLabel: isGuided ? (readingTaskNames[iType] ? 'Read clue' : '🔊 Listen to tip') : '',
        extraSpeech: isGuided ? spokenClue(it) : '',
      });
      if (!isGuided && engine.requestClue && !it.listening && !it.letterKey) {
        var clue = el('button', 'pw-btn pw-btn-quiet', 'Show a clue');
        clue.type = 'button';
        clue.setAttribute('data-pw-help', 'clue');
        clue.addEventListener('click', function () {
          if (br !== state.branchState || !engine.requestClue(br)) return;
          markUserActive();
          stopAudio();
          setFeedback('Use the clue to practice. You can try this skill on your own later.', '');
          renderAll();
          var tip = host.querySelector('.pw-scaffold-box');
          if (tip) { tip.tabIndex = -1; tip.focus(); }
          if (narration.model(it) && !autoReadPractice() && (!listeningTask(it) || listenPrefs.auto)) {
            playPractice(narration.hint(it), it.step, clearSpeakingHighlights);
          }
        });
        audioRow.appendChild(clue);
      }
      wrap.appendChild(audioRow);
      if (it.listening) wrap.appendChild(pictureModel(it, br));
      if (isGuided && !it.listening) {
        var scaf = el('div', 'pw-scaffold-box');
        var modeled = builder.soundModelPanel(scaf, it, appendPicture, function (parts, button) {
          if (br !== state.branchState || it !== state.activeItem) return;
          markUserActive();
          br.listenRequested = true;
          clearSpeakingHighlights();
          playPractice(parts, it.step, clearSpeakingHighlights, button);
        }, function () { return true; });
        if (it.letterKey) {
          var model = el('div', 'pw-letter-model');
          appendPicture(model, it.targetWord);
          model.appendChild(el('strong', '', it.letterKey.toUpperCase() + '   ' + it.letterKey + '   ·   ' + it.targetWord));
          scaf.appendChild(model);
        } else if (!modeled) {
          if (it.source === 'cat_pool' || it.source === 'wordlist_bank') appendPicture(scaf, it.targetWord);
          scaf.appendChild(el('p', 'pw-cue-line', 'Visual clue: ' + narration.display(it.visualCue)));
        }
        if (!modeled && guideTip(it)) scaf.appendChild(el('p', '', 'Strategy tip: ' + narration.display(it.guidedHint)));
        var l1Clue = typeof engine.evaluateL1Transfer === 'function' ? engine.evaluateL1Transfer(profile.homeLanguage, it, l1Phonology) : null;
        if (l1Clue) {
          var l1Box = el('div', 'pw-l1-box');
          l1Box.setAttribute('data-l1-clue', l1Clue.patternId || l1Clue.languageCode);
          l1Box.appendChild(el('strong', '', l1Clue.studentTip));
          l1Box.appendChild(el('p', 'hint', l1Clue.note));
          scaf.appendChild(l1Box);
        }
        wrap.appendChild(scaf);
      }

      if (renderReadingTask(wrap, it, br)) {
        host.appendChild(wrap);
        return;
      }

      // Tactile Renderer 1: Elkonin Sound-Box Map
      if (iType === 'sound_box_map') {
        if (!state.tactileDraft || !Array.isArray(state.tactileDraft.tiles)) state.tactileDraft = { tiles: [] };
        var boxCount = (it.boxes || []).length;
        var boxesRow = el('div', 'pw-boxes-row');
        boxesRow.setAttribute('role', 'group');
        boxesRow.setAttribute('aria-label', 'Sound boxes');
        for (var bi = 0; bi < boxCount; bi += 1) {
          var filledVal = state.tactileDraft.tiles[bi] || '';
          var boxBtn = el('button', 'pw-sound-box' + (filledVal ? ' is-filled' : ''), filledVal || String(bi + 1));
          boxBtn.type = 'button';
          boxBtn.setAttribute('aria-label', 'Sound box ' + (bi + 1) + (filledVal ? (': ' + filledVal + ', click to remove') : ': empty'));
          (function (idxToRemove) {
            boxBtn.addEventListener('click', function () {
              markUserActive();
              if (state.tactileDraft.tiles[idxToRemove] != null) {
                state.tactileDraft.tiles.splice(idxToRemove, 1);
                renderStage();
              }
            });
          }(bi));
          boxesRow.appendChild(boxBtn);
        }
        wrap.appendChild(boxesRow);

        var tray = el('div', 'pw-tile-tray');
        var trayTiles = isGuided && Array.isArray(it.guidedTiles) ? it.guidedTiles : (it.tileTray || []);
        trayTiles.forEach(function (tile) {
          var tb = el('button', 'pw-tile-btn', tile);
          tb.type = 'button';
          tb.addEventListener('click', function () {
            markUserActive();
            if (state.tactileDraft.tiles.length < boxCount) {
              state.tactileDraft.tiles.push(tile);
              renderStage();
            }
          });
          tray.appendChild(tb);
        });
        wrap.appendChild(tray);

        var actRow = el('div', 'pw-alert-actions');
        var chkBtn = el('button', 'pw-btn pw-btn-primary', 'Check sound boxes');
        chkBtn.type = 'button';
        chkBtn.disabled = state.tactileDraft.tiles.length < boxCount;
        chkBtn.addEventListener('click', function () {
          var vals = state.tactileDraft.tiles.slice();
          state.tactileDraft = { tiles: [] };
          handlePracticeChoice({ tileValues: vals });
        });
        var clrBtn = el('button', 'pw-btn pw-btn-quiet', 'Clear boxes');
        clrBtn.type = 'button';
        clrBtn.addEventListener('click', function () { state.tactileDraft.tiles = []; renderStage(); });
        actRow.appendChild(chkBtn);
        actRow.appendChild(clrBtn);
        wrap.appendChild(actRow);
        host.appendChild(wrap);
        return;
      }

      // Tactile Renderer 2: Tap-to-Split Syllables / Morphemes
      if (iType === 'syllable_tap_split') {
        if (!state.tactileDraft || !Array.isArray(state.tactileDraft.splits)) state.tactileDraft = { splits: [] };
        var wordStr = String(it.word || it.stimulus || '');
        var splitRow = el('div', 'pw-split-word');
        splitRow.setAttribute('role', 'group');
        splitRow.setAttribute('aria-label', 'Tap between letters to split ' + wordStr);
        for (var li = 0; li < wordStr.length; li += 1) {
          splitRow.appendChild(el('span', 'pw-split-letter', wordStr.charAt(li)));
          if (li < wordStr.length - 1) {
            var cutPos = li + 1;
            var isCut = state.tactileDraft.splits.indexOf(cutPos) >= 0;
            var slotBtn = el('button', 'pw-split-slot' + (isCut ? ' is-cut' : ''), isCut ? '|' : '·');
            slotBtn.type = 'button';
            slotBtn.setAttribute('data-split-pos', String(cutPos));
            slotBtn.setAttribute('aria-pressed', isCut ? 'true' : 'false');
            slotBtn.setAttribute('aria-label', 'Split between ' + wordStr.charAt(li) + ' and ' + wordStr.charAt(li + 1));
            (function (pos) {
              slotBtn.addEventListener('click', function () {
                markUserActive();
                var cur = state.tactileDraft.splits.indexOf(pos);
                if (cur >= 0) state.tactileDraft.splits.splice(cur, 1);
                else state.tactileDraft.splits.push(pos);
                renderStage();
              });
            }(cutPos));
            splitRow.appendChild(slotBtn);
          }
        }
        wrap.appendChild(splitRow);

        var spRow = el('div', 'pw-alert-actions');
        var spCheck = el('button', 'pw-btn pw-btn-primary', 'Check syllable split');
        spCheck.type = 'button';
        spCheck.disabled = state.tactileDraft.splits.length === 0;
        spCheck.addEventListener('click', function () {
          var cuts = state.tactileDraft.splits.slice();
          state.tactileDraft = { splits: [] };
          handlePracticeChoice({ splitIndices: cuts });
        });
        var spClr = el('button', 'pw-btn pw-btn-quiet', 'Reset splits');
        spClr.type = 'button';
        spClr.addEventListener('click', function () { state.tactileDraft.splits = []; renderStage(); });
        spRow.appendChild(spCheck);
        spRow.appendChild(spClr);
        wrap.appendChild(spRow);
        host.appendChild(wrap);
        return;
      }

      // Tactile Renderer 3: 2-Bucket Pattern Sort
      if (iType === 'pattern_sort_2bin') {
        if (!state.tactileDraft || typeof state.tactileDraft.cardIdx !== 'number') state.tactileDraft = { cardIdx: 0, right: 0 };
        var cards = Array.isArray(it.sortCards) ? it.sortCards : [];
        var curCard = cards[state.tactileDraft.cardIdx];
        if (curCard) {
          wrap.appendChild(el('p', 'hint', 'Word ' + (state.tactileDraft.cardIdx + 1) + ' of ' + cards.length + ' — click a bucket or press 1 / 2'));
          wrap.appendChild(el('div', 'pw-sort-card', curCard.word));
          addPracticeReplay(wrap, it, 'Hear this word', narration.label(curCard.word), 'sort-word');
          var binsRow = el('div', 'pw-sort-bins');
          (it.bins || []).forEach(function (binLabel, binIdx) {
            var bb = el('button', 'pw-choice-btn', (binIdx + 1) + '. ' + narration.display(binLabel));
            bb.type = 'button';
            bb.setAttribute('data-sort-bin', String(binIdx));
            bb.addEventListener('click', function () {
              markUserActive();
              if (binIdx === curCard.bin) state.tactileDraft.right += 1;
              if (!state.tactileDraft.picks) state.tactileDraft.picks = [];
              state.tactileDraft.picks.push(binIdx);
              if (state.tactileDraft.cardIdx + 1 < cards.length) {
                state.tactileDraft.cardIdx += 1;
                renderStage();
              } else {
                var gotRight = state.tactileDraft.right;
                var sortPicks = state.tactileDraft.picks.slice();
                state.tactileDraft = { cardIdx: 0, right: 0 };
                handlePracticeChoice({ sortCorrectCount: gotRight, sortTotal: cards.length, sortPicks: sortPicks });
              }
            });
            binsRow.appendChild(bb);
          });
          wrap.appendChild(binsRow);
        }
        host.appendChild(wrap);
        return;
      }

      // Tactile Renderer 4: Word Chaining Ladder (word_chain_swap)
      if (iType === 'word_chain_swap') {
        var chain = Array.isArray(it.chain) ? it.chain : [];
        if (!state.tactileDraft || typeof state.tactileDraft.rungIdx !== 'number') {
          state.tactileDraft = { rungIdx: 0, completedWords: [chain[0] ? chain[0].word : ''] };
        }
        var draft = state.tactileDraft;
        var curRung = chain[draft.rungIdx];
        var chainBox = el('div', 'pw-chain-box');
        var rungsRow = el('div', 'pw-chain-rungs');
        draft.completedWords.forEach(function (w, idx) {
          if (idx > 0) rungsRow.appendChild(el('span', 'hint', '→'));
          rungsRow.appendChild(el('span', 'pw-chain-rung is-done', w));
        });
        chainBox.appendChild(rungsRow);
        if (curRung) {
          var instruction = el('p', '', 'Change ' + (draft.rungIdx + 1) + ' of ' + chain.length + '. ' + narration.display(curRung.clue));
          instruction.tabIndex = -1;
          instruction.id = 'pw-chain-instruction';
          chainBox.appendChild(instruction);
          addPracticeReplay(chainBox, it, 'Hear the change', narration.change(curRung), 'change');

          // Keep the learner's original answer. A modeled word starts the
          // next change but never counts as the learner's own response.
          var advance = function () {
            if (draft !== state.tactileDraft || br !== state.branchState || !chainBox.isConnected) return;
            markUserActive();
            draft.completedWords.push(curRung.targetWord);
            draft.correction = '';
            if (draft.rungIdx + 1 < chain.length) {
              draft.rungIdx += 1;
              renderStage();
              focusReadingHeading('pw-chain-instruction');
              if (state.autoRead && !isSrQuiet()) playPractice(narration.change(chain[draft.rungIdx]), it.step, clearSpeakingHighlights);
            } else {
              state.tactileDraft = null;
              handlePracticeChoice({ chainPicks: draft.picks.slice() });
            }
          };
          if (draft.correction) {
            var explain = el('div', 'pw-scaffold-box');
            explain.id = 'pw-chain-correction';
            explain.tabIndex = -1;
            explain.appendChild(el('p', '', 'You chose “' + draft.correction + '”.'));
            explain.appendChild(el('strong', '', 'Make the change in “' + curRung.word + '” to get “' + curRung.targetWord + '”.'));
            var actions = el('div', 'pw-alert-actions');
            addPracticeReplay(actions, it, 'Hear the correction', narration.correctChange(curRung, draft.correction), 'correction');
            var onward = el('button', 'pw-btn pw-btn-primary', draft.rungIdx + 1 < chain.length ? 'Next change' : 'Try with help');
            onward.type = 'button';
            onward.id = 'pw-chain-next';
            onward.addEventListener('click', advance);
            actions.appendChild(onward);
            explain.appendChild(actions);
            chainBox.appendChild(explain);
          } else {
            var rungGrid = el('div', 'pw-choices-grid');
            var rungOpts = isGuided ? curRung.guidedOptions : curRung.options;
            rungOpts.forEach(function (optWord, number) {
              var rb = el('button', 'pw-choice-btn', optWord);
              rb.type = 'button';
              rb.setAttribute('data-pw-choice', String(number));
              rb.addEventListener('click', function () {
                if (!rb.isConnected || draft !== state.tactileDraft || br !== state.branchState) return;
                markUserActive();
                if (!draft.picks) draft.picks = [];
                draft.picks.push(optWord);
                if (optWord === curRung.targetWord) { advance(); return; }
                draft.correction = optWord;
                renderStage();
                focusReadingHeading('pw-chain-correction');
                if ((state.autoRead || br.listenRequested) && !isSrQuiet()) {
                  playPractice(narration.correctChange(curRung, optWord), it.step, clearSpeakingHighlights);
                }
              });
              rungGrid.appendChild(rb);
            });
            chainBox.appendChild(rungGrid);
          }
        }
        wrap.appendChild(chainBox);
        host.appendChild(wrap);
        return;
      }

      // Tactile Renderer 5: Sentence Cloze Builder (sentence_cloze)
      if (iType === 'sentence_cloze') {
        var sentBox = el('div', 'pw-cloze-sentence');
        sentBox.appendChild(document.createTextNode(it.sentenceBefore || ''));
        sentBox.appendChild(el('span', 'pw-cloze-blank', '______'));
        sentBox.appendChild(document.createTextNode(it.sentenceAfter || ''));
        wrap.appendChild(sentBox);
        var clGrid = el('div', 'pw-choices-grid');
        list.forEach(function (ch, idx) {
          var cb = el('button', 'pw-choice-btn', ch);
          cb.type = 'button';
          cb.setAttribute('data-pw-choice', String(idx));
          cb.setAttribute('aria-keyshortcuts', String(idx + 1));
          cb.addEventListener('click', function () { markUserActive(); handlePracticeChoice({ choiceIndex: idx }); });
          clGrid.appendChild(cb);
        });
        wrap.appendChild(clGrid);
        host.appendChild(wrap);
        return;
      }

      if (iType === 'picture_sound_match') {
        wrap.appendChild(buildPictureGrid(isGuided ? it.guidedPictureChoices : it.pictureChoices));
        host.appendChild(wrap);
        mountListening(wrap, it, br);
        return;
      }

      // Tactile Renderer 7: Fluency Phrase-Scoop Prosody (fluency_phrase_scoop)
      if (iType === 'fluency_phrase_scoop') {
        if (!state.tactileDraft || !Array.isArray(state.tactileDraft.breaks)) state.tactileDraft = { breaks: [] };
        var pWords = Array.isArray(it.phraseWords) ? it.phraseWords : [];
        var scoopRow = el('div', 'pw-scoop-row');
        scoopRow.setAttribute('role', 'group');
        scoopRow.setAttribute('aria-label', 'Tap between words to scoop smooth reading phrases');
        pWords.forEach(function (w, wIdx) {
          scoopRow.appendChild(el('span', 'pw-scoop-word', w));
          if (wIdx < pWords.length - 1) {
            var hasBreak = state.tactileDraft.breaks.indexOf(wIdx) >= 0;
            var sBtn = el('button', 'pw-split-slot' + (hasBreak ? ' is-cut' : ''), hasBreak ? '/' : '·');
            sBtn.type = 'button';
            sBtn.setAttribute('data-scoop-after', String(wIdx));
            sBtn.setAttribute('aria-pressed', hasBreak ? 'true' : 'false');
            sBtn.setAttribute('aria-label', 'Pause after ' + w);
            (function (idxBreak) {
              sBtn.addEventListener('click', function () {
                markUserActive();
                var cur = state.tactileDraft.breaks.indexOf(idxBreak);
                if (cur >= 0) state.tactileDraft.breaks.splice(cur, 1);
                else state.tactileDraft.breaks.push(idxBreak);
                renderStage();
              });
            }(wIdx));
            scoopRow.appendChild(sBtn);
          }
        });
        wrap.appendChild(scoopRow);
        var scActions = el('div', 'pw-alert-actions');
        var scChk = el('button', 'pw-btn pw-btn-primary', 'Check smooth phrasing');
        scChk.type = 'button';
        scChk.disabled = state.tactileDraft.breaks.length === 0;
        scChk.addEventListener('click', function () {
          var brks = state.tactileDraft.breaks.slice();
          state.tactileDraft = { breaks: [] };
          handlePracticeChoice({ breakIndices: brks });
        });
        var scClr = el('button', 'pw-btn pw-btn-quiet', 'Reset scoops');
        scClr.type = 'button';
        scClr.addEventListener('click', function () { state.tactileDraft.breaks = []; renderStage(); });
        scActions.appendChild(scChk);
        scActions.appendChild(scClr);
        wrap.appendChild(scActions);
        host.appendChild(wrap);
        return;
      }

      // Tactile Renderer 8: Audio Dictation Orthographic Mapping (audio_dictation_spell)
      if (iType === 'audio_dictation_spell') {
        if (!state.tactileDraft || !Array.isArray(state.tactileDraft.tiles)) state.tactileDraft = { tiles: [] };
        wrap.appendChild(el('div', 'pw-stimulus', narration.display(it.stimulus)));
        var dSlots = el('div', 'pw-sound-boxes');
        var dCount = (it.graphemes || []).length;
        for (var di = 0; di < dCount; di += 1) {
          var dFilled = state.tactileDraft.tiles[di] || '';
          var dBox = el('div', 'pw-sound-slot' + (dFilled ? ' is-filled' : ''), dFilled || String(di + 1));
          dBox.setAttribute('data-dict-slot', String(di));
          dSlots.appendChild(dBox);
        }
        wrap.appendChild(dSlots);
        var dPool = el('div', 'pw-tile-bank');
        (it.tileBank || []).forEach(function (tileTxt, tIdx) {
          var tb = el('button', 'pw-tile-btn', tileTxt);
          tb.type = 'button';
          tb.setAttribute('data-dict-tile', tileTxt);
          tb.disabled = state.tactileDraft.tiles.length >= dCount;
          tb.addEventListener('click', function () {
            markUserActive();
            if (state.tactileDraft.tiles.length < dCount) {
              state.tactileDraft.tiles.push(tileTxt);
              renderStage();
            }
          });
          dPool.appendChild(tb);
        });
        wrap.appendChild(dPool);
        var dActs = el('div', 'pw-alert-actions');
        var dChk = el('button', 'pw-btn pw-btn-primary', 'Check spelling');
        dChk.type = 'button';
        dChk.id = 'pw-dict-check';
        dChk.disabled = state.tactileDraft.tiles.length < dCount;
        dChk.addEventListener('click', function () {
          var vals = state.tactileDraft.tiles.slice();
          state.tactileDraft = { tiles: [] };
          handlePracticeChoice({ tileValues: vals });
        });
        var dUndo = el('button', 'pw-btn pw-btn-quiet', 'Remove last tile');
        dUndo.type = 'button';
        dUndo.addEventListener('click', function () { state.tactileDraft.tiles.pop(); renderStage(); });
        var dClr = el('button', 'pw-btn pw-btn-quiet', 'Clear');
        dClr.type = 'button';
        dClr.addEventListener('click', function () { state.tactileDraft.tiles = []; renderStage(); });
        dActs.appendChild(dChk);
        dActs.appendChild(dUndo);
        dActs.appendChild(dClr);
        wrap.appendChild(dActs);
        host.appendChild(wrap);
        return;
      }

      // Tactile Renderer 9: Reading Studio Academic Clause Assembly (clause_assemble)
      if (iType === 'clause_assemble') {
        if (!state.tactileDraft || !Array.isArray(state.tactileDraft.chunks)) state.tactileDraft = { chunks: [] };
        wrap.appendChild(el('p', 'hint', narration.display(it.stimulus)));
        var chosenRow = el('div', 'pw-clause-slots');
        chosenRow.setAttribute('aria-label', 'Assembled academic sentence');
        if (!state.tactileDraft.chunks.length) {
          chosenRow.appendChild(el('span', 'hint', 'Tap clause chunks below in logical order to build the sentence...'));
        } else {
          state.tactileDraft.chunks.forEach(function (chTxt, cIdx) {
            var cBtn = el('button', 'pw-clause-chip', chTxt);
            cBtn.type = 'button';
            cBtn.addEventListener('click', function () {
              state.tactileDraft.chunks.splice(cIdx, 1);
              renderStage();
            });
            chosenRow.appendChild(cBtn);
          });
        }
        wrap.appendChild(chosenRow);

        var bankRow = el('div', 'pw-alert-actions');
        (it.shuffledChunks || []).forEach(function (chTxt, bIdx) {
          var used = state.tactileDraft.chunks.indexOf(chTxt) >= 0;
          var bb = el('button', 'pw-clause-chip', chTxt);
          bb.type = 'button';
          bb.setAttribute('data-clause-idx', String(bIdx));
          bb.disabled = used;
          bb.addEventListener('click', function () {
            markUserActive();
            if (!used) {
              state.tactileDraft.chunks.push(chTxt);
              renderStage();
            }
          });
          bankRow.appendChild(bb);
        });
        wrap.appendChild(bankRow);

        var cActs = el('div', 'pw-alert-actions');
        var cChk = el('button', 'pw-btn pw-btn-primary', 'Check assembled sentence');
        cChk.type = 'button';
        cChk.id = 'pw-clause-check';
        cChk.disabled = state.tactileDraft.chunks.length < (it.expectedChunks || []).length;
        cChk.addEventListener('click', function () {
          var built = state.tactileDraft.chunks.slice();
          state.tactileDraft = { chunks: [] };
          handlePracticeChoice({ chunks: built });
        });
        var cClr = el('button', 'pw-btn pw-btn-quiet', 'Reset sentence');
        cClr.type = 'button';
        cClr.addEventListener('click', function () { state.tactileDraft.chunks = []; renderStage(); });
        cActs.appendChild(cChk);
        cActs.appendChild(cClr);
        wrap.appendChild(cActs);
        host.appendChild(wrap);
        return;
      }

      // Default Renderer: Multiple Choice
      if (it.passage && root.AlloPathwayPassage) {
        root.AlloPathwayPassage.mount(wrap, it, br, {
          el: el,
          stop: stopNarration,
          speech: speech,
          slow: state.slowPace,
          playWord: function (word, done) {
            markUserActive();
            playWordClip(word, '', done);
          }
        });
      } else if (it.passage) {
        wrap.appendChild(el('h4', '', it.passage.title));
        it.passage.paragraphs.forEach(function (p, i) {
          wrap.appendChild(el('p', '', (i + 1) + '. ' + p.join(' ')));
        });
      } else if (preview && !modeled) wrap.appendChild(el('div', 'pw-stimulus', preview));
      var grid = el('div', 'pw-choices-grid');
      if (list.every(function (word) { return String(word).length <= 8; })) grid.classList.add('pw-short-choices');
      list.forEach(function (ch, idx) {
        var b = el('button', 'pw-choice-btn', ch);
        b.type = 'button';
        b.setAttribute('data-pw-choice', String(idx));
        b.setAttribute('aria-keyshortcuts', String(idx + 1));
        b.addEventListener('click', function () { markUserActive(); handlePracticeChoice(idx); });
        appendChoice(grid, b, ch, idx, it);
      });
      wrap.appendChild(grid);
      host.appendChild(wrap);
      mountListening(wrap, it, br);
    }

    function handlePracticeChoice(choiceIndex) {
      var it = state.activeItem;
      var br = state.branchState;
      if (!it || !br) return;
      var res = engine.submitBranchChoice(br, it, choiceIndex);
      if (res.phase !== 'done') {
        setFeedback(res.message, '');
        renderAll();
        focusReadingHeading('pw-stage-heading');
        // Continue a requested listen after a miss without starting a
        // second recording over automatic narration.
        if (br.listenRequested && !isSrQuiet() && (!listeningTask(it) || listenPrefs.auto) && !autoReadPractice() &&
            (it.listening || it.letterKey || narration.model(it))) {
          if (it.listening) readPictureRound(it, br.phase);
          else playPractice(br.phase === 'guided' ? narration.hint(it) : narration.lesson(it), it.step, clearSpeakingHighlights);
        }
        return;
      }
      var responseMs = state.itemShownAtTs ? Math.max(0, Date.now() - state.itemShownAtTs) : 0;
      var prevStep = it.step;
      var prevUnitsDone = (typeof engine.getStepUnits === 'function')
        ? (engine.getStepUnits(profile, prevStep).unitsDone || 0)
        : 0;
      var progress = engine.recordOutcome(profile, it, res, { responseMs: responseMs, l1Module: l1Phonology });
      var nextUnitsDone = (typeof engine.getStepUnits === 'function')
        ? (engine.getStepUnits(profile, prevStep).unitsDone || 0)
        : prevUnitsDone;
      persistIfEnabled();
      // Opt-in district sync: completely dormant unless district IT configured a hub endpoint
      if (syncClient && syncClient.isConfigured() && (progress.advanced || res.outcome === 'needs_teacher_pivot' || profile.attemptHistory.length % 5 === 0)) {
        flushSyncNow();
      }

      var feedbackKind = res.correct ? 'good' : (res.outcome === 'needs_teacher_pivot' ? 'pivot' : '');
      var msg = progress.practice && res.correct ? 'Practice complete. Your first result stays the same.' : res.message;
      if (progress.advanced) {
        var nextMs = getMs(progress.currentStep);
        if (progress.currentStep >= 11) profile.skin = 'cards';
        msg += ' Milestone complete! Unlocked Step ' + nextMs.step + ' (' + nextMs.name + ').';
        state.celebration = {
          kind: 'step',
          step: prevStep,
          nextStep: nextMs.step,
          title: 'Lantern Lit! Step ' + prevStep + ' Complete',
          subtitle: 'You met your Step ' + prevStep + ' goal and unlocked Step ' + nextMs.step + ' (' + nextMs.name + ').',
        };
        playChime('step');
      } else if (progress.unlockedSecondary) {
        msg += ' Step 10 complete. Step 11 (Reading Bridge I) and Secondary Tracks are now unlocked.';
        state.celebration = {
          kind: 'step',
          step: prevStep,
          nextStep: 11,
          title: 'Lantern Lit! Core Trail Complete',
          subtitle: 'You completed Step 10 and unlocked Reading Bridge I and Secondary Tracks.',
        };
        playChime('step');
      } else if (nextUnitsDone > prevUnitsDone) {
        state.celebration = {
          kind: 'unit',
          step: prevStep,
          nextStep: prevStep,
          title: 'Lantern Lit! Unit ' + nextUnitsDone + ' Complete',
          subtitle: 'Steady progress on Step ' + prevStep + ' (' + getMs(prevStep).name + ').',
        };
        playChime('unit');
      } else if (res.correct) {
        playChime('correct');
      }
      var remaining = it._secondarySkill ? state.secondaryRound.slice(1) : [];
      if (it._secondarySkill && !remaining.length) msg += ' Back to Step ' + profile.currentStep + ' on your map.';
      setFeedback(msg, feedbackKind);
      setViewMode(state.viewMode);
    populateStepSelect();
      loadNextPracticeItem({
        step: profile.currentStep,
        secondaryRound: remaining,
        excludeItemId: it.id,
        confidencePivot: res.outcome === 'needs_teacher_pivot',
        avoidStrand: res.outcome === 'needs_teacher_pivot' ? it.strand : '',
      });
      focusReadingHeading('pw-stage-heading');
    }

    function renderSecondaryHandoff() {
      var sec = $('pw-secondary-section');
      var sum = $('pw-secondary-summary');
      var links = $('pw-secondary-links');
      var plan = $('pw-secondary-plan');
      if (!sec || !sum || !links) return;
      clear(links);
      if (plan) { clear(plan); plan.hidden = true; }
      if (!profile.secondaryHandoff) {
        sec.hidden = true;
        sum.textContent = '';
        return;
      }
      var info = profile.secondaryHandoff.info || bank.SECONDARY_TRACKS.builder;
      sec.hidden = false;
      sum.textContent = 'Recommended Secondary Track: ' + info.label + ' — ' + info.summary;
      var rows = profile.secondaryHandoff.strands || {};
      var keys = Object.keys(secondaryNames).filter(function (key) { return rows[key]; });
      function practice(round) {
        if (round.some(function (key) { return !rows[key].override || !rows[key].decision; })) {
          sum.textContent = 'With a teacher, choose a practice level and a reason for each skill you want to try.';
          var missing = round.find(function (key) { return !rows[key].override || !rows[key].decision; });
          var field = $((rows[missing].override ? 'pw-reason-' : 'pw-level-') + missing);
          if (field) field.focus();
          return;
        }
        var available = round.filter(function (key) { return engine.selectSecondaryItem(profile, key, state.extraItems); });
        if (!available.length) {
          sum.textContent = 'These skills are waiting for a teacher check-in. Open Teacher Check-Ins below to see the examples.';
          return;
        }
        var count = available.length;
        setFeedback((count === 1 ? 'One activity' : count + ' activities') + ' before returning to your map.' +
          (count < round.length ? ' Skills waiting for a teacher check-in are paused.' : ''), '');
        loadNextPracticeItem({ secondaryRound: available });
        focusReadingHeading('pw-stage-heading');
      }
      if (plan && keys.length) {
        plan.hidden = false;
        sum.textContent = 'These scores are provisional. Review a new sample with a teacher and choose a level and reason for each skill. Your main step stays the same.';
        keys.forEach(function (key) {
          var row = rows[key];
          var name = secondaryNames[key];
          var card = el('div', 'pw-secondary-start');
          card.appendChild(el('strong', '', name + ' · ' + (row.complete && !row.legacy && row.supported === 0 ? bank.SECONDARY_TRACKS[row.track].label + ' (suggested)' : 'Choose with a teacher')));
          card.appendChild(el('span', 'hint', row.correct + ' of ' + row.total + ' right' +
            (row.supported === null ? ' · summary only' : row.supported ? ' · tools used on ' + row.supported : ' · no tools recorded') +
            (row.date ? ' · ' + row.date : '')));
          card.appendChild(el('span', 'hint', row.reason + (row.form ? ' · Form ' + row.form : '')));
          var label = el('label', '', 'Practice level');
          var select = el('select', '');
          select.id = 'pw-level-' + key;
          label.htmlFor = select.id;
          select.setAttribute('aria-label', name + ' practice level');
          ['', 'bridge', 'builder', 'advanced'].forEach(function (track) {
            var opt = el('option', '', track ? bank.SECONDARY_TRACKS[track].label : 'Choose level');
            opt.value = track;
            select.appendChild(opt);
          });
          select.value = row.override;
          var reasonLabel = el('label', '', 'Reason for this start');
          var reason = el('select');
          reason.id = 'pw-reason-' + key;
          reasonLabel.htmlFor = reason.id;
          reason.setAttribute('aria-label', name + ' reason for this start');
          [''].concat(Object.keys(engine.DECISION_REASONS)).forEach(function (id) {
            var option = el('option', '', id ? engine.DECISION_REASONS[id] : 'Choose reason');
            option.value = id;
            reason.appendChild(option);
          });
          reason.value = row.decision || '';
          function saveChoice() {
            engine.setSecondaryStart(profile, key, select.value, reason.value);
            persistIfEnabled();
          }
          select.addEventListener('change', saveChoice);
          reason.addEventListener('change', saveChoice);
          reasonLabel.appendChild(reason);
          label.appendChild(select);
          card.appendChild(label);
          card.appendChild(reasonLabel);
          var start = el('button', 'pw-btn', 'Practice ' + name.toLowerCase());
          start.type = 'button';
          start.setAttribute('data-pw-secondary-skill', key);
          start.addEventListener('click', function () { practice([key]); });
          card.appendChild(start);
          plan.appendChild(card);
        });
        if (keys.length > 1) {
          var round = el('button', 'pw-btn pw-btn-primary', 'Try all ' + keys.length + ' skills');
          round.type = 'button';
          round.id = 'pw-practice-round';
          round.addEventListener('click', function () { practice(keys); });
          links.appendChild(round);
        }
        var ws = rows.word_study;
        if (ws && ws.track === 'bridge' && ws.supported === 0 &&
            ['word_study', 'grammar', 'comprehension'].every(function (key) { return rows[key] && rows[key].complete && !rows[key].legacy; })) {
          var cat = el('a', 'pw-btn', 'Try Word Reading Check');
          cat.href = 'packets-cat.html';
          links.appendChild(cat);
        }
      }
      var pairs = [
        ['Continue in Step 11 (Reading Bridge I)', '#step=11&skin=cards'],
        ['Plan reading practice with a teacher', 'packets-reading-plan.html'],
        ['Choose a reading pack', 'packets-packs.html'],
        ['Multisyllabic Morphology', info.morphHref],
        ['Grammar & Syntax', info.grammarHref],
        ['Guided Comprehension', info.compHref],
        ['My Reading Progress', 'packets-my-progress.html'],
      ];
      pairs.forEach(function (pair, i) {
        if (i === 0) {
          var btn = el('button', keys.length ? 'pw-btn' : 'pw-btn pw-btn-primary', pair[0]);
          btn.type = 'button';
          btn.addEventListener('click', function () {
            profile.currentStep = 11;
            profile.skin = 'cards';
            if (profile.milestones[11]) profile.milestones[11].unlocked = true;
            setViewMode(state.viewMode);
    populateStepSelect();
            persistIfEnabled();
            loadNextPracticeItem({ step: 11 });
          });
          links.appendChild(btn);
          return;
        }
        var a = el('a', 'pw-btn', pair[0]);
        a.href = pair[1];
        links.appendChild(a);
      });
    }

    function addPlanLink(actions, sheet) {
      var review = sheet && sheet.teacherReview;
      if (!review || !engine.teacherReview) return;
      // Regenerate an allowlisted route, including for restored backpacks.
      var route = engine.teacherReview(review.step, review.skill, review.lessonId);
      if (!route) return;
      var a = el('a', 'pw-btn', route.skill ? 'Plan a group lesson' : 'Plan a follow-up');
      a.href = 'packets-reading-plan.html#guided=' + route.step + '&lesson=' + route.lessonId +
        (route.skill ? '&skill=' + route.skill : '');
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.setAttribute('aria-label', a.textContent + ' for Step ' + route.step + ' in a new tab');
      a.setAttribute('data-plan-lesson', route.lessonId);
      actions.appendChild(a);
    }

    function renderSkillBuilderSheet(sheetData) {
      var host = $('pw-builder-sheet');
      if (!host) return;
      clear(host);
      if (!sheetData) {
        host.hidden = true;
        return;
      }
      state.activeBuilderSheet = sheetData;
      host.hidden = false;
      host.appendChild(el('h2', '', sheetData.title));
      host.appendChild(el('p', '', 'Learner: ' + profile.learnerCode + '    Date: ________________    Focus: ' + sheetData.skillFocus));
      host.appendChild(el('p', 'pw-sheet-goal', sheetData.targetPattern));

      host.appendChild(el('h3', '', 'Model it · 1 minute'));
      host.appendChild(el('p', '', sheetData.iDoScript));
      host.appendChild(el('h3', '', 'Try it together · 2 minutes'));
      var ul = el('ol');
      sheetData.weDoPrompts.forEach(function (p) { ul.appendChild(el('li', '', p)); });
      host.appendChild(ul);
      if (sheetData.youDoWords.length) {
        var wGrid = el('div', 'pw-word-grid');
        sheetData.youDoWords.forEach(function (w) { wGrid.appendChild(el('div', 'pw-word-cell', w)); });
        host.appendChild(wGrid);
      }
      host.appendChild(el('h3', '', 'Try it independently · 2 minutes'));
      sheetData.sentences.forEach(function (s) { host.appendChild(el('p', '', s)); });
      for (var i = 0; i < 3; i += 1) host.appendChild(el('div', 'pw-write-line'));
      var key = el('details', 'pw-check-key pw-no-print');
      key.appendChild(el('summary', '', 'Teacher answer guide'));
      key.appendChild(el('p', '', sheetData.answerKey));
      host.appendChild(key);
      host.appendChild(el('p', 'hint', sheetData.scopeNote));

      var act = el('div', 'pw-alert-actions pw-no-print');
      var prBtn = el('button', 'pw-btn pw-btn-primary', 'Print 1-Page Skill Builder');
      prBtn.type = 'button';
      prBtn.addEventListener('click', function () { window.print(); });
      var closeBtn = el('button', 'pw-btn pw-btn-quiet', 'Hide Skill Builder preview');
      closeBtn.type = 'button';
      closeBtn.addEventListener('click', function () { renderSkillBuilderSheet(null); });
      act.appendChild(prBtn);
      if (sheetData.diStudioHref && sheetData.diStudioLabel) {
        var studio = el('a', 'pw-btn', sheetData.diStudioLabel);
        studio.href = sheetData.diStudioHref;
        studio.target = '_blank';
        studio.rel = 'noopener';
        studio.setAttribute('aria-label', sheetData.diStudioLabel + ' in a new tab');
        act.appendChild(studio);
      }
      addPlanLink(act, sheetData);
      act.appendChild(closeBtn);
      host.appendChild(act);
    }

    var observationLabels = {
      independent: 'Independent', with_support: 'With a prompt',
      revisit: 'Needs another model', not_checked: 'Exit question not tried'
    };

    function renderFollowUps(host) {
      var checks = profile.teacherChecks || [];
      if (!checks.length) return;
      var due = engine.getDueReviews(profile).filter(function (r) { return Number.isFinite(r.teacherCheckAt); });
      var pending = checks.filter(function (c) { return c.followUp === 'pending'; });
      var recent = checks.filter(function (c) { return c.followUp !== 'pending'; }).slice(-5).reverse();
      var wrap = el('div', 'pw-follow-ups');
      wrap.appendChild(el('h3', '', 'Lesson follow-up · ' + due.length + ' due'));
      wrap.appendChild(el('p', 'hint', 'The next check comes up automatically during practice. These observations stay in the reader’s backpack and do not add to the score.'));
      pending.concat(recent).forEach(function (check) {
        var row = el('div', 'pw-check-row');
        row.setAttribute('data-follow-up', check.followUp);
        var body = el('div');
        body.appendChild(el('strong', '', 'Step ' + check.step + ' · ' + check.skillName));
        var observed = new Date(check.taughtAt).toLocaleDateString() + ' · ' + observationLabels[check.observation];
        var isDue = due.some(function (d) { return d.key === check.key && d.teacherCheckAt === check.taughtAt; });
        var outcome = check.followUp === 'independent' ? 'Independent on recheck' :
          (check.followUp === 'needs_practice' ? 'More practice needed' :
          (isDue ? 'Ready for a recheck' : 'Recheck from ' + new Date(check.dueAt).toLocaleDateString()));
        body.appendChild(el('div', 'hint', observed));
        body.appendChild(el('div', 'pw-check-outcome', outcome));
        if (check.followUpPrompt) body.appendChild(el('p', 'hint', [check.followUpPrompt, check.followUpStimulus].filter(Boolean).join(' · ')));
        row.appendChild(body);
        if (isDue) {
          var inProgress = state.activeItem && state.activeItem._reviewKey === check.key;
          var begin = el('button', 'pw-btn', inProgress ? 'Return to check' : 'Start recheck');
          begin.type = 'button';
          begin.disabled = state.mode !== 'practice' || (!inProgress && state.branchState && state.branchState.phase !== 'standard');
          if (begin.disabled) body.appendChild(el('div', 'hint', 'Finish the current activity first.'));
          begin.addEventListener('click', function () {
            if (!inProgress) {
              if (!engine.selectNextItem(profile, { reviewKey: check.key, extraItems: state.extraItems })) {
                body.appendChild(el('p', 'hint', 'No unused matching question remains. Keep this check open. Ask for a new example of the same skill and record the observation in the reading plan.'));
                begin.disabled = true;
                return;
              }
              loadNextPracticeItem({ reviewKey: check.key });
            }
            focusReadingHeading('pw-stage-heading');
          });
          row.appendChild(begin);
        }
        wrap.appendChild(row);
      });
      if (!rememberOn && !state.kioskRoster.length) {
        wrap.appendChild(el('p', 'hint', 'Save the backpack before leaving, then open it next time to keep the recheck.'));
      }
      host.appendChild(wrap);
    }

    function renderTeacherAlerts() {
      var host = $('pw-teacher-alerts');
      if (!host) return;
      clear(host);
      var queue = profile.needsTeacherQueue || [];
      if (!queue.length && !(profile.teacherChecks || []).length) {
        host.appendChild(el('p', 'hint', 'No skills are currently flagged for a 5-minute teacher check-in.'));
      }
      if (queue.length) {
        host.appendChild(el('h3', '', 'Needs a 5-minute teacher lesson (' + queue.length + ')'));
        if (queue.length >= 2) {
          var batchRow = el('div', 'pw-alert-actions pw-no-print');
          var batchBtn = el('button', 'pw-btn', 'Print All Flagged Skill Builders (' + queue.length + ')');
          batchBtn.type = 'button';
          batchBtn.id = 'pw-print-all-builders';
          batchBtn.addEventListener('click', function () {
            var sheetHost = $('pw-builder-sheet');
            if (!sheetHost) return;
            clear(sheetHost);
            sheetHost.hidden = false;
            var batchActs = el('div', 'pw-alert-actions pw-no-print');
            var doPrint = el('button', 'pw-btn pw-btn-primary', 'Print All (' + queue.length + ' Pages)');
            doPrint.type = 'button';
            doPrint.addEventListener('click', function () { window.print(); });
            var hideAll = el('button', 'pw-btn pw-btn-quiet', 'Hide preview');
            hideAll.type = 'button';
            hideAll.addEventListener('click', function () { sheetHost.hidden = true; });
            batchActs.appendChild(doPrint);
            batchActs.appendChild(hideAll);
            sheetHost.appendChild(batchActs);
            queue.forEach(function (itemAl, idx) {
              var p = engine.buildSkillBuilderSheet(itemAl);
              if (!p) return;
              var sec = el('section', 'pw-batch-builder-page');
              if (idx > 0) sec.style.breakBefore = 'page';
              sec.appendChild(el('h2', '', p.title));
              sec.appendChild(el('p', '', 'Learner: ' + profile.learnerCode + '    Date: ________________    Focus: ' + p.skillFocus));
              sec.appendChild(el('p', 'pw-sheet-goal', p.targetPattern));
              sec.appendChild(el('h3', '', 'Model it · 1 minute'));
              sec.appendChild(el('p', '', p.iDoScript));
              sec.appendChild(el('h3', '', 'Try it together · 2 minutes'));
              var ol = el('ol');
              (p.weDoPrompts || []).forEach(function (pr) { ol.appendChild(el('li', '', pr)); });
              sec.appendChild(ol);
              if (p.youDoWords && p.youDoWords.length) {
                var wg = el('div', 'pw-word-grid');
                p.youDoWords.forEach(function (w) { wg.appendChild(el('div', 'pw-word-cell', w)); });
                sec.appendChild(wg);
              }
              sec.appendChild(el('h3', '', 'Try it independently · 2 minutes'));
              (p.sentences || []).forEach(function (s) { sec.appendChild(el('p', '', s)); });
              sheetHost.appendChild(sec);
            });
            focusReadingHeading('pw-builder-sheet');
          });
          batchRow.appendChild(batchBtn);
          host.appendChild(batchRow);
        }
      }
      queue.forEach(function (al) {
        var plan = engine.buildSkillBuilderSheet(al);
        if (!plan) return;
        var card = el('div', 'pw-alert-card');
        card.setAttribute('data-teacher-alert', al.id);
        card.appendChild(el('strong', '', 'Step ' + plan.step + ' · ' + plan.skillFocus));
        card.appendChild(el('p', '', plan.targetPattern));
        var evidence = el('details', 'pw-check-evidence');
        evidence.appendChild(el('summary', '', 'See the responses · ' + al.microLessonCycles + ' lesson cycles'));
        function compare(prompt, stimulus, answer, expected, stage) {
          if (!answer) return;
          evidence.appendChild(el('strong', '', stage));
          if (prompt) evidence.appendChild(el('p', '', prompt));
          if (stimulus && stimulus !== prompt) evidence.appendChild(el('p', 'hint', stimulus));
          evidence.appendChild(el('p', 'pw-answer-given', 'Reader chose “' + answer + '”'));
          if (expected) evidence.appendChild(el('p', '', 'Expected “' + expected + '”'));
        }
        compare(al.prompt, al.stimulus, al.firstResponse, al.expectedResponse, al.firstPhase === 'guided' ? 'First response with a clue' : 'First response');
        if (al.markedParagraph) evidence.appendChild(el('p', '', 'The reader marked paragraph ' + al.markedParagraph + '.'));
        compare(al.checkPrompt, al.checkStimulus, al.checkResponse, al.checkExpected, 'After the mini-lesson');
        if (!al.firstResponse && !al.checkResponse) {
          evidence.appendChild(el('p', '', al.missedWords && al.missedWords.length ?
            'Practice targets · ' + al.missedWords.join(', ') : 'This backpack has no individual choices for this skill.'));
        }
        card.appendChild(evidence);
        if (al.l1TransferNote) {
          var l1b = el('p', 'pw-l1-badge', 'Optional listening comparison · ' + al.l1TransferNote);
          l1b.setAttribute('data-l1-alert-note', al.l1Language || 'l1');
          card.appendChild(l1b);
        }
        var actions = el('div', 'pw-alert-actions');
        var sbBtn = el('button', 'pw-btn pw-btn-primary', 'Preview 5-minute lesson');
        sbBtn.type = 'button';
        sbBtn.addEventListener('click', function () {
          renderSkillBuilderSheet(plan);
          focusReadingHeading('pw-builder-sheet');
        });
        actions.appendChild(sbBtn);
        if (powerUp && typeof powerUp.findMiniLessonForSkill === 'function') {
          var matchedMl = powerUp.findMiniLessonForSkill(al.skillCode, al.step, al.strand);
          if (matchedMl) {
            var mlBtn = el('button', 'pw-btn', '5-Min Mini-Lesson: ' + matchedMl.title);
            mlBtn.type = 'button';
            mlBtn.setAttribute('data-alert-minilesson', matchedMl.id);
            mlBtn.addEventListener('click', function () {
              state.miniLessonsOpen = true;
              state.miniLessonsFilter = 'stalled';
              state.activeMiniLessonId = matchedMl.id;
              renderMiniLessonsDrawer();
              var dr = $('pw-minilessons-drawer');
              if (dr && typeof dr.scrollIntoView === 'function') dr.scrollIntoView();
            });
            actions.appendChild(mlBtn);
          }
        }
        var diLink = el('a', 'pw-btn', plan.diStudioLabel);
        diLink.href = plan.diStudioHref;
        diLink.target = '_blank';
        diLink.rel = 'noopener';
        diLink.setAttribute('aria-label', plan.diStudioLabel + ' in a new tab');
        actions.appendChild(diLink);
        var lbPreset = Number(plan.step) >= 9 ? 'morphology_upper_20' : 'literacy_k3_20';
        var lbWords = (al.missedWords && al.missedWords.length ? al.missedWords : (plan.youDoWords || [])).slice(0, 10).join(', ');
        var lbLink = el('a', 'pw-btn', 'Launch Small-Group Lesson Block');
        lbLink.setAttribute('data-alert-lesson-block', al.id);
        lbLink.href = 'packets-lesson-block.html#preset=' + encodeURIComponent(lbPreset)
          + '&title=' + encodeURIComponent('Step ' + plan.step + ' — ' + plan.skillFocus)
          + (profile.learnerCode ? '&learners=' + encodeURIComponent(profile.learnerCode) : '')
          + (lbWords ? '&words=' + encodeURIComponent(lbWords) : '');
        lbLink.target = '_blank';
        lbLink.rel = 'noopener noreferrer';
        actions.appendChild(lbLink);
        addPlanLink(actions, plan);
        card.appendChild(actions);

        var finish = el('div', 'pw-lesson-finish');
        var label = el('label', '', 'How did the independent question go?');
        var choice = el('select');
        choice.setAttribute('data-lesson-observation', '');
        var none = el('option', '', 'Choose an observation');
        none.value = '';
        choice.appendChild(none);
        Object.keys(observationLabels).forEach(function (value) {
          var opt = el('option', '', observationLabels[value]);
          opt.value = value;
          choice.appendChild(opt);
        });
        label.appendChild(choice);
        finish.appendChild(label);
        var doneBtn = el('button', 'pw-btn', 'Record lesson & recheck tomorrow');
        doneBtn.type = 'button';
        doneBtn.disabled = true;
        choice.addEventListener('change', function () { doneBtn.disabled = !choice.value; });
        doneBtn.addEventListener('click', function () {
          if (!engine.recordTeacherCheck(profile, al.id, { observation: choice.value })) return;
          setFeedback('Lesson recorded. The next practice day will include a recheck.', 'good');
          persistIfEnabled();
          renderSkillBuilderSheet(null);
          renderTeacherAlerts();
          renderMap();
          focusReadingHeading('pw-teacher-heading');
        });
        finish.appendChild(doneBtn);
        card.appendChild(finish);
        var dismiss = el('button', 'pw-btn pw-btn-quiet', 'Unlock without recording a lesson');
        dismiss.type = 'button';
        dismiss.addEventListener('click', function () {
          if (!engine.resolveTeacherAlert(profile, al.id)) return;
          persistIfEnabled();
          renderTeacherAlerts();
          renderMap();
          focusReadingHeading('pw-teacher-heading');
        });
        card.appendChild(dismiss);
        host.appendChild(card);
      });
      renderFollowUps(host);
    }

    var importRequest = 0;
    function handleImportedFile(file) {
      if (!file) return;
      var owner = profile;
      var view = learnerView, request = ++importRequest;
      var progress = versionOf(owner);
      var reflection = owner.udlReflection;
      var status = $('pw-import-status');
      function report(message) {
        if (status) status.textContent = message;
        state.studentBackpackStatus = message;
        if ($('pw-student-backpack-status')) $('pw-student-backpack-status').textContent = message;
      }
      function currentImport() {
        if (request !== importRequest || view !== learnerView || owner !== profile) return false;
        if (progress === versionOf(owner) && reflection === owner.udlReflection) return true;
        report('Your work changed while the file was opening. Save your new work before opening it again.');
        return false;
      }
      var fileReader = new FileReader();
      fileReader.onerror = fileReader.onabort = function () {
        if (currentImport()) report('Could not read this file. Your current progress is unchanged.');
      };
      fileReader.onload = function () {
        if (!currentImport()) return;
        var raw = String(fileReader.result || '');
        // 1. Check if it is a Pathway Backpack JSON
        var bp = engine.importBackpack(raw);
        if (bp.ok) {
          if (!changeReader(bp.profile.learnerCode, bp.profile)) {
            report('This backpack belongs to another reader. Open it with the matching code.');
            return;
          }
          if ($('pw-learner-code')) $('pw-learner-code').value = profile.learnerCode;
          setViewMode(state.viewMode);
          populateStepSelect();
          persistIfEnabled();
          report('Loaded backpack for ' + profile.learnerCode + ' (Step ' + profile.currentStep + ').');
          state.studentDrawerOpen = false;
          setFeedback('Welcome back, ' + profile.learnerCode + ' — picked up at Step ' + profile.currentStep + '.', 'good');
          loadNextPracticeItem({ step: profile.currentStep });
          return;
        }
        if (bp.error && /writing|recording|draft|observation/i.test(bp.error)) {
          report(bp.error);
          return;
        }
        // 2. Otherwise parse via packets_results_reader.js (CAT, Sound Skills Check, or Secondary Placement)
        ensureOptionalScript('packets_results_reader.js').then(function (loadedReader) {
          if (!currentImport()) return;
          var reader = loadedReader || root.AlloPacketResults || root.AlloPacketResultsReader;
          if (reader && typeof reader.read === 'function') {
            return Promise.resolve(reader.read(raw, { name: file.name })).then(function (parsed) {
              if (!currentImport()) return;
              var sessions = [];
              if (parsed && parsed.session) sessions.push(parsed.session);
              if (parsed && Array.isArray(parsed.sessions)) sessions = sessions.concat(parsed.sessions);
              if (new Set(sessions.map(function (s) { return s.learner || ''; })).size > 1) {
                report('Use one reader’s placement here. Group files open in Add up results.');
                return;
              }
              for (var i = sessions.length - 1; i >= 0; i -= 1) {
                var placed = engine.placeFromExternalSession(sessions[i]);
                if (placed) {
                  if (sessions[i].learner) {
                    if (!changeReader(String(sessions[i].learner).trim().slice(0, 40))) {
                      report('This placement belongs to another reader.');
                      return;
                    }
                    if ($('pw-learner-code')) $('pw-learner-code').value = profile.learnerCode;
                  }
                  engine.applyPlacement(profile, placed);
                  setViewMode(state.viewMode);
                  populateStepSelect();
                  persistIfEnabled();
                  report(placed.reason);
                  state.studentDrawerOpen = false;
                  setFeedback(placed.reason, 'good');
                  loadNextPracticeItem({ step: profile.currentStep });
                  if (placed.secondaryStrands && !state.zenMode) focusReadingHeading('pw-secondary-heading');
                  return;
                }
              }
              report('Could not find a Pathway Backpack, CAT, Sound Check, or Placement result in that file.');
            });
          }
          report('Could not load the results reader. Check the local files and try again.');
        }).catch(function () {
          if (currentImport()) report('Could not read that saved file.');
        });
      };
      try { fileReader.readAsText(file); } catch (_) { fileReader.onerror(); }
    }

    function renderDiagnostics() {
      var host = $('pw-diagnostics-host');
      if (!host) return;
      clear(host);
      var wuHist = Array.isArray(profile.warmUpHistory) ? profile.warmUpHistory : [];
      if (wuHist.length) {
        var lastWu = wuHist[wuHist.length - 1];
        var wuCard = el('div', 'pw-diag-card');
        wuCard.setAttribute('data-diag-code', 'warmup_summary');
        wuCard.appendChild(el('strong', '', 'Latest Automaticity Warm-Up (Step ' + lastWu.step + ', ' + lastWu.total + ' cards)'));
        wuCard.appendChild(el('p', '', lastWu.automatic + ' correct within 2.5 seconds · ' + lastWu.building + ' correct after 2.5 seconds · ' + lastWu.review + ' to revisit. Check oral reading separately.'));
        host.appendChild(wuCard);
      }
      if (typeof engine.analyzeErrorPatterns !== 'function') return;
      var diag = engine.analyzeErrorPatterns(profile);
      if (!diag || !diag.patterns.length) return;
      host.appendChild(el('h3', '', 'Patterns to check together'));
      diag.patterns.forEach(function (pat) {
        var card = el('div', 'pw-diag-card');
        card.setAttribute('data-diag-code', pat.code);
        card.appendChild(el('strong', '', pat.label + ' (' + pat.count + ')'));
        card.appendChild(el('p', '', pat.prescription));
        var a = el('a', 'pw-btn pw-btn-quiet', 'Open Matched Practice / DI Studio');
        a.href = pat.diHref || 'packets-chain-teach.html';
        card.appendChild(a);
        host.appendChild(card);
      });
    }

    var PPS_CERT_LANGUAGES = [
      { code: 'en', label: 'English', dir: 'ltr', headline: 'Reading Milestone Achievement', note: 'Celebrated steady reading growth and completed milestone practice.' },
      { code: 'es', label: 'Español (Spanish)', dir: 'ltr', headline: 'Logro de Lectura', note: '¡Felicidades! Este estudiante completó una meta importante de lectura.' },
      { code: 'fr', label: 'Français (French)', dir: 'ltr', headline: 'Réussite en Lecture', note: 'Félicitations ! Cet élève a franchi une étape importante en lecture.' },
      { code: 'pt', label: 'Português (Portuguese)', dir: 'ltr', headline: 'Conquista na Leitura', note: 'Parabéns! Este estudante completou uma etapa importante de leitura.' },
      { code: 'ar', label: 'العربية (Arabic)', dir: 'rtl', headline: 'إنجاز في مهارات القراءة', note: 'تهانينا! أكمل هذا الطالب مرحلة مهمة في برنامج القراءة.' },
      { code: 'so', label: 'Soomaali (Somali)', dir: 'ltr', headline: 'Guul Wax-Akhris', note: 'Hambalyo! Ardaygan wuxuu dhammeeyay marxalad muhiim ah oo wax-akhris ah.' },
      { code: 'ln', label: 'Lingála (Lingala)', dir: 'ltr', headline: 'Elonga ya Botángi', note: 'Longonya! Moyekoli oyo asilisi eteni moko ya ntina na botángi.' },
      { code: 'rw', label: 'Ikinyarwanda (Kinyarwanda)', dir: 'ltr', headline: 'Intsinzi mu Gusoma', note: 'Amashyi! Uyu munyeshuri yarangije icyiciro cy’ingenzi mu gusoma.' },
      { code: 'vi', label: 'Tiếng Việt (Vietnamese)', dir: 'ltr', headline: 'Thành Tích Đọc Hiểu', note: 'Chúc mừng! Học sinh đã hoàn thành một cột mốc đọc hiểu quan trọng.' },
      { code: 'zh', label: '中文 (Chinese)', dir: 'ltr', headline: '阅读阶段成就奖', note: '祝贺！该学生完成了一个重要的阅读成长阶段。' },
      { code: 'km', label: 'ខ្មែរ (Khmer)', dir: 'ltr', headline: 'សមិទ្ធផលការអាន', note: 'សូមអបអរសាទរ! សិស្សនេះបានបញ្ចប់ដំណាក់កាលសំខាន់នៃការអាន។' },
      { code: 'uk', label: 'Українська (Ukrainian)', dir: 'ltr', headline: 'Досягнення у читанні', note: 'Вітаємо! Учень успішно завершив важливий етап розвитку читання.' }
    ];

    function findPpsCertLang(code) {
      var c = String(code || 'en').trim().toLowerCase().split(/[-_]/)[0];
      for (var i = 0; i < PPS_CERT_LANGUAGES.length; i += 1) {
        if (PPS_CERT_LANGUAGES[i].code === c) return PPS_CERT_LANGUAGES[i];
      }
      return PPS_CERT_LANGUAGES[0];
    }

    function renderPrintableCertificate(cert, langOverride) {
      var host = $('pw-builder-sheet');
      if (!host || !cert) return;
      var activeLang = findPpsCertLang(langOverride || (profile && profile.homeLanguage) || 'en');
      clear(host);
      host.hidden = false;
      var frame = el('div', 'pw-cert-frame');
      frame.setAttribute('data-print-kind', 'certificate');
      frame.setAttribute('data-cert-lang', activeLang.code);
      frame.appendChild(el('h2', '', cert.headline));
      frame.appendChild(el('h3', '', cert.learnerCode));
      frame.appendChild(el('p', '', cert.statement));
      if (activeLang.code !== 'en') {
        var biBox = el('div', 'pw-cert-bilingual');
        biBox.setAttribute('lang', activeLang.code);
        biBox.setAttribute('dir', activeLang.dir);
        biBox.appendChild(el('strong', 'pw-cert-bilingual-head', activeLang.headline));
        biBox.appendChild(el('p', 'pw-cert-bilingual-note', activeLang.note));
        frame.appendChild(biBox);
      }
      frame.appendChild(el('p', 'hint', 'Strands practiced: ' + (cert.strandsSummary || []).join(' · ')));
      frame.appendChild(el('p', 'hint', 'Issued: ' + cert.issuedDate + ' · ' + cert.disclaimer));
      host.appendChild(frame);
      var actions = el('div', 'pw-alert-actions pw-no-print');
      var langLabel = el('label', 'pw-cert-lang-label', 'Family Language ');
      langLabel.setAttribute('for', 'pw-cert-lang');
      var langSelect = el('select', 'pw-inline-select');
      langSelect.id = 'pw-cert-lang';
      langSelect.setAttribute('aria-label', 'Certificate family language (12 PPS languages)');
      PPS_CERT_LANGUAGES.forEach(function (entry) {
        var opt = el('option', '', entry.label);
        opt.value = entry.code;
        if (entry.code === activeLang.code) opt.selected = true;
        langSelect.appendChild(opt);
      });
      langSelect.addEventListener('change', function () {
        renderPrintableCertificate(cert, langSelect.value);
        var nextSel = $('pw-cert-lang');
        if (nextSel) nextSel.focus();
      });
      langLabel.appendChild(langSelect);
      var pr = el('button', 'pw-btn pw-btn-primary', 'Print Certificate');
      pr.type = 'button';
      pr.addEventListener('click', function () { window.print(); });
      var hd = el('button', 'pw-btn pw-btn-quiet', 'Hide preview');
      hd.type = 'button';
      hd.addEventListener('click', function () { host.hidden = true; });
      actions.appendChild(langLabel);
      actions.appendChild(pr);
      actions.appendChild(hd);
      host.appendChild(actions);
    }

    function renderPrintableFamilyNote(note) {
      var host = $('pw-builder-sheet');
      if (!host || !note) return;
      clear(host);
      host.hidden = false;
      var box = el('div');
      box.setAttribute('data-print-kind', 'family_note');
      if (note.languageCode) {
        box.setAttribute('lang', note.languageCode);
        if (note.dir === 'rtl' || /^(?:ar|fa|ps|ur)$/.test(String(note.languageCode || '').toLowerCase())) {
          box.setAttribute('dir', 'rtl');
        }
      }
      box.appendChild(el('h2', '', note.title));
      box.appendChild(el('p', '', (note.readerLabel || 'Reader') + ': ' + note.learnerCode + ' · ' + note.workingOnLabel + ': Step ' + note.step + ' (' + note.milestoneName + ')'));
      box.appendChild(el('p', '', (note.weeklyLabel || 'Weekly reading practice') + (note.weeklyMinutes == null ? ' · Time unavailable' : ': ' + note.weeklyMinutes + ' / ' + note.weeklyGoalMin + ' min')));
      if (note.sampleWords && note.sampleWords.length) {
        box.appendChild(el('p', '', (note.wordsLabel || 'Words to notice together') + ': ' + note.sampleWords.join(', ')));
      }
      box.appendChild(el('h3', '', note.gamesTitle));
      var ol = el('ol');
      (note.homeGames || []).forEach(function (g) { ol.appendChild(el('li', '', g)); });
      box.appendChild(ol);
      box.appendChild(el('p', '', note.closing));
      box.appendChild(el('p', 'hint', note.disclaimer));
      host.appendChild(box);
      var actions = el('div', 'pw-alert-actions pw-no-print');
      var pr = el('button', 'pw-btn pw-btn-primary', 'Print Family Note');
      pr.type = 'button';
      pr.addEventListener('click', function () { window.print(); });
      var hd = el('button', 'pw-btn pw-btn-quiet', 'Hide preview');
      hd.type = 'button';
      hd.addEventListener('click', function () { host.hidden = true; });
      actions.appendChild(pr);
      actions.appendChild(hd);
      host.appendChild(actions);
    }

    function renderHeatmap() {
      var host = $('pw-heatmap-grid');
      if (!host) return;
      clear(host);
      allMilestones.forEach(function (ms) {
        var mState = profile.milestones[ms.step] || {};
        var uInfo = typeof engine.getStepUnits === 'function' ? engine.getStepUnits(profile, ms.step) : { unitsDone: 0, totalUnits: 5 };
        var hasAlert = (profile.needsTeacherQueue || []).some(function (a) { return a.step === ms.step; });
        var hasCap = Array.isArray(profile.capstoneCompletedSteps) && profile.capstoneCompletedSteps.indexOf(ms.step) >= 0;
        if (profile.schoolMode) hasCap = engine.coverageFor(profile, ms.step).story;
        var cls = 'pw-hm-cell' + ((profile.schoolMode ? uInfo.allUnitsComplete && !hasAlert : mState.mastered) ? ' is-mastered' : (hasAlert ? ' is-flagged' : ''));
        var cell = el('div', cls);
        cell.setAttribute('data-hm-step', String(ms.step));
        cell.appendChild(el('strong', '', 'Step ' + ms.step + ' · ' + ms.name));
        cell.appendChild(el('div', 'hint', 'Units: ' + uInfo.unitsDone + '/' + uInfo.totalUnits + (hasCap ? ' · Story ✓' : '') + (hasAlert ? ' · 5-min DI' : '')));
        host.appendChild(cell);
      });
    }

    function renderPrintableMiniBook(book, shortText) {
      var host = $('pw-builder-sheet');
      if (!host || !book || !miniBooksApi) return;
      clear(host);
      host.hidden = false;
      host.setAttribute('data-print-kind', shortText ? 'pattern' : 'minibook');
      if (shortText) {
        host.appendChild(el('h2', '', shortText.title));
        host.appendChild(el('p', 'pw-pattern-copy', shortText.text));
        host.appendChild(el('p', 'hint', 'Ask an adult to read this question.'));
        host.appendChild(el('p', '', shortText.retell));
        host.appendChild(el('p', 'hint', 'Share your answer aloud, sign, point, draw or write.'));
        host.appendChild(el('div', 'pw-write-line'));
        host.appendChild(el('div', 'pw-write-line'));
      } else {
        host.appendChild(el('h2', '', 'Printable 4-Page Take-Home Mini-Book: ' + book.title + ' (Step ' + book.step + ')'));
        host.appendChild(el('p', 'hint', 'Pattern focus: ' + book.patternFocus + ' · Print this page, fold into four quarters, and read aloud together.'));
        var pGrid = el('div', 'pw-minibook-print-grid');
        (book.pages || []).forEach(function (pg, idx) {
          var box = el('div', 'pw-minibook-print-page');
          box.appendChild(el('strong', '', 'Page ' + (idx + 1)));
          var svg = miniBooksApi.buildSceneSvg(document, pg.scene);
          if (svg) box.appendChild(svg);
          box.appendChild(el('p', '', pg.text));
          if (pg.focusWords && pg.focusWords.length) {
            box.appendChild(el('p', 'hint', 'Focus words: ' + pg.focusWords.join(', ')));
          }
          pGrid.appendChild(box);
        });
        host.appendChild(pGrid);
      }
      var actions = el('div', 'pw-alert-actions pw-no-print');
      var pr = el('button', 'pw-btn pw-btn-primary', shortText ? 'Print short reading' : 'Print Mini-Book');
      pr.type = 'button';
      pr.addEventListener('click', function () { window.print(); });
      var hd = el('button', 'pw-btn pw-btn-quiet', 'Hide preview');
      hd.type = 'button';
      hd.addEventListener('click', function () { host.hidden = true; });
      actions.appendChild(pr);
      actions.appendChild(hd);
      host.appendChild(actions);
    }

    function renderSoundWallDrawer() {
      var host = $('pw-soundwall-drawer');
      if (!host || !soundWallApi) return;
      clear(host);
      var toggleBtn = $('pw-open-soundwall');
      if (toggleBtn) toggleBtn.setAttribute('aria-expanded', state.soundWallOpen ? 'true' : 'false');
      if (!state.soundWallOpen) {
        host.hidden = true;
        return;
      }
      host.hidden = false;
      var topRow = el('div', 'pw-sw-top-row');
      topRow.appendChild(el('h2', '', 'Science-of-Reading Sound Wall (34 Articulation Cards)'));
      var closeSw = el('button', 'pw-btn pw-btn-quiet', 'Hide Sound Wall');
      closeSw.type = 'button';
      closeSw.addEventListener('click', function () {
        state.soundWallOpen = false;
        renderSoundWallDrawer();
      });
      topRow.appendChild(closeSw);
      host.appendChild(topRow);
      host.appendChild(el('p', 'hint', 'Choose a picture to hear its sound. Look at the mouth, then try it. Voice ON means you can feel a hum in your throat.'));

      var tabs = el('div', 'pw-sw-tabs');
      var filterDefs = [{ id: 'all', label: 'All 34 Sounds' }].concat(soundWallApi.ARTICULATION_GROUPS.map(function (g) { return { id: g.id, label: g.label }; }));
      var lang = profile.homeLanguage || 'en';
      if (lang !== 'en') {
        filterDefs.splice(1, 0, { id: 'l1_watch', label: 'Home-Language Watch (' + lang.toUpperCase() + ')' });
      }
      filterDefs.forEach(function (fd) {
        var b = el('button', 'pw-btn ' + (state.soundWallGroup === fd.id ? 'pw-btn-primary' : 'pw-btn-quiet'), fd.label);
        b.type = 'button';
        b.setAttribute('data-sw-filter', fd.id);
        b.addEventListener('click', function () {
          state.soundWallGroup = fd.id;
          renderSoundWallDrawer();
        });
        tabs.appendChild(b);
      });
      host.appendChild(tabs);

      var cards = state.soundWallGroup === 'l1_watch'
        ? soundWallApi.getCardsForL1(lang)
        : soundWallApi.getCardsByGroup(state.soundWallGroup);
      var grid = el('div', 'pw-sw-grid');
      cards.forEach(function (card) {
        var isL1 = lang !== 'en' && Array.isArray(card.l1Watch) && card.l1Watch.indexOf(lang) >= 0;
        var btn = el('button', 'pw-sw-card' + (isL1 ? ' is-l1-watch' : ''));
        btn.type = 'button';
        btn.setAttribute('data-sw-card', card.id);
        var head = el('div', 'pw-sw-head');
        head.appendChild(el('span', 'pw-sw-symbol', card.anchor));
        head.appendChild(el('span', 'pw-sw-voice' + (card.voiced ? '' : ' is-unvoiced'), card.voiced ? 'Voice ON' : 'Voice OFF'));
        btn.appendChild(head);
        var images = el('span', 'pw-sw-images');
        appendPicture(images, card.anchor);
        var svg = soundWallApi.buildArticulationSvg(document, card);
        if (svg) images.appendChild(svg);
        btn.appendChild(images);
        btn.appendChild(el('span', 'pw-sw-meta', 'Hear the sound'));
        btn.appendChild(el('span', 'pw-sw-spell', 'Spellings: ' + card.spellings.join(', ')));
        btn.appendChild(el('span', 'hint', card.mouthCue.replace(/\/([a-zāēīōūăĕĭŏŭ]+)\//gi, '$1')));
        if (isL1) {
          btn.appendChild(el('span', 'pw-sw-l1-tag', 'L1 Contrast (' + lang.toUpperCase() + ')'));
        }
        btn.addEventListener('click', function () {
          markUserActive();
          playPhonemeClip(card.phonemeKey, card.anchor);
        });
        grid.appendChild(btn);
      });
      host.appendChild(grid);
    }

    function renderPrintableMiniLessonPreview(lesson, stalledReason) {
      var host = $('pw-builder-sheet');
      if (!host || !lesson) return;
      clear(host);
      host.hidden = false;
      host.setAttribute('data-print-kind', 'mini_lesson');
      host.setAttribute('data-ml-preview-id', lesson.id);
      var stepText = Array.isArray(lesson.steps) && lesson.steps.length
        ? (lesson.steps.length === 1 ? ('Step ' + lesson.steps[0]) : ('Steps ' + lesson.steps[0] + '–' + lesson.steps[lesson.steps.length - 1]))
        : 'Guided Pathway';
      host.appendChild(el('h2', '', '5-Minute Mini-Lesson: ' + lesson.title));
      host.appendChild(el('p', 'hint', lesson.targetSkillTag + ' · ' + stepText + ' · Strand: ' + lesson.strand + ' · Learner: ' + profile.learnerCode));
      if (stalledReason) host.appendChild(el('p', 'pw-sheet-goal', 'Priority Match: ' + stalledReason));
      host.appendChild(el('p', '', 'Objective: ' + lesson.objective));

      host.appendChild(el('h3', '', lesson.warmUp.title));
      host.appendChild(el('p', '', lesson.warmUp.script));
      host.appendChild(el('p', 'hint', 'Prompt: ' + lesson.warmUp.prompt + ' · Materials: ' + lesson.warmUp.materials));

      host.appendChild(el('h3', '', lesson.iDo.title));
      host.appendChild(el('p', '', lesson.iDo.script));
      host.appendChild(el('p', 'pw-sheet-goal', lesson.iDo.boardModel));
      host.appendChild(el('p', 'hint', 'Think-Aloud: "' + lesson.iDo.thinkAloud + '"'));

      host.appendChild(el('h3', '', lesson.weDo.title));
      host.appendChild(el('p', '', lesson.weDo.script));
      var weList = el('ol');
      (lesson.weDo.prompts || []).forEach(function (pr) { weList.appendChild(el('li', '', pr)); });
      host.appendChild(weList);
      host.appendChild(el('p', 'hint', 'Corrective cue: ' + lesson.weDo.correctiveCue));

      host.appendChild(el('h3', '', lesson.youDo.title));
      host.appendChild(el('p', '', lesson.youDo.script));
      host.appendChild(el('p', '', 'Exit Check: ' + lesson.youDo.exitItem));
      host.appendChild(el('p', 'hint', 'Answer Key: ' + lesson.youDo.answerKey + ' · Look-For: ' + lesson.youDo.masteryLookFor));

      host.appendChild(el('h3', '', 'Multilingual & UDL Scaffolds'));
      var scList = el('ul');
      scList.appendChild(el('li', '', 'Multilingual: ' + lesson.scaffolds.multilingual));
      scList.appendChild(el('li', '', 'UDL Representation: ' + lesson.scaffolds.udlRepresentation));
      scList.appendChild(el('li', '', 'UDL Expression: ' + lesson.scaffolds.udlExpression));
      scList.appendChild(el('li', '', 'Stretch Extension: ' + lesson.scaffolds.extension));
      host.appendChild(scList);

      var actions = el('div', 'pw-alert-actions pw-no-print');
      var prBtn = el('button', 'pw-btn pw-btn-primary', 'Print 5-Min Mini-Lesson');
      prBtn.type = 'button';
      prBtn.addEventListener('click', function () { window.print(); });
      var dlBtn = el('button', 'pw-btn', 'Download Printable HTML (Zero-Script)');
      dlBtn.type = 'button';
      dlBtn.addEventListener('click', function () {
        if (!powerUp || typeof powerUp.buildPrintableMiniLessonHtml !== 'function') return;
        var htmlDoc = powerUp.buildPrintableMiniLessonHtml(lesson, {
          learnerCode: profile.learnerCode,
          stalledReason: stalledReason || '',
        });
        var fname = 'mini-lesson-' + safeFileStem(lesson.id) + '.html';
        var ok = downloadBlob(fname, htmlDoc, 'text/html;charset=utf-8');
        if ($('pw-export-status')) {
          $('pw-export-status').textContent = ok
            ? ('Downloaded standalone zero-script printable lesson: ' + fname)
            : 'Printable download did not start. Try again or print directly.';
        }
      });
      var hdBtn = el('button', 'pw-btn pw-btn-quiet', 'Hide preview');
      hdBtn.type = 'button';
      hdBtn.addEventListener('click', function () { host.hidden = true; });
      actions.appendChild(prBtn);
      actions.appendChild(dlBtn);
      actions.appendChild(hdBtn);
      host.appendChild(actions);
    }

    function renderMiniLessonsDrawer() {
      var host = $('pw-minilessons-drawer');
      if (!host || !powerUp || !Array.isArray(powerUp.MINI_LESSONS)) return;
      clear(host);
      var toggleBtn = $('pw-open-minilessons');
      if (toggleBtn) toggleBtn.setAttribute('aria-expanded', state.miniLessonsOpen ? 'true' : 'false');
      if (!state.miniLessonsOpen) {
        host.hidden = true;
        return;
      }
      host.hidden = false;
      var matched = typeof powerUp.matchMiniLessonsForProfile === 'function'
        ? powerUp.matchMiniLessonsForProfile(profile)
        : powerUp.MINI_LESSONS.map(function (ml) { return { lesson: ml, stalled: false, currentStepMatch: false, priority: 0, reasons: [] }; });
      var stalledEntries = matched.filter(function (m) { return m.stalled; });

      var topRow = el('div', 'pw-sw-top-row');
      topRow.appendChild(el('h2', '', '5-Minute Skill-Group Intervention Mini-Lessons (' + powerUp.MINI_LESSONS.length + ' Scripted Lessons)'));
      var closeBtn = el('button', 'pw-btn pw-btn-quiet', 'Hide Mini-Lessons');
      closeBtn.type = 'button';
      closeBtn.addEventListener('click', function () {
        state.miniLessonsOpen = false;
        renderMiniLessonsDrawer();
      });
      topRow.appendChild(closeBtn);
      host.appendChild(topRow);
      host.appendChild(el('p', 'hint', 'Teacher-led 5-minute small-group routines (1-Min Warm-Up · 2-Min I Do · 1-Min We Do · 1-Min You Do) with Multilingual & UDL scaffolds and 1-click zero-script printable HTML export.'));

      if (stalledEntries.length) {
        var alertBanner = el('div', 'pw-alert-card');
        alertBanner.setAttribute('data-ml-stalled-summary', String(stalledEntries.length));
        alertBanner.appendChild(el('strong', '', 'Auto-Highlighted Stalled Skills (' + stalledEntries.length + ' matched for ' + profile.learnerCode + ')'));
        alertBanner.appendChild(el('p', 'hint', stalledEntries.map(function (e) { return e.lesson.title; }).join(' · ')));
        host.appendChild(alertBanner);
      }

      var tabs = el('div', 'pw-sw-tabs');
      [
        { id: 'all', label: 'All 16 Mini-Lessons' },
        { id: 'stalled', label: 'Stalled / Priority (' + stalledEntries.length + ')' },
        { id: 'core', label: 'Foundational Core (Steps 1–10)' },
        { id: 'powerup', label: 'Reading Studio (Steps 11–16)' },
      ].forEach(function (fd) {
        var tb = el('button', 'pw-btn ' + (state.miniLessonsFilter === fd.id ? 'pw-btn-primary' : 'pw-btn-quiet'), fd.label);
        tb.type = 'button';
        tb.setAttribute('data-ml-filter', fd.id);
        tb.addEventListener('click', function () {
          state.miniLessonsFilter = fd.id;
          renderMiniLessonsDrawer();
        });
        tabs.appendChild(tb);
      });
      host.appendChild(tabs);

      var visible = matched.filter(function (entry) {
        if (state.miniLessonsFilter === 'stalled') return entry.stalled || entry.currentStepMatch;
        if (state.miniLessonsFilter === 'core') return entry.lesson.steps.some(function (s) { return s <= 10; });
        if (state.miniLessonsFilter === 'powerup') return entry.lesson.steps.some(function (s) { return s >= 11; });
        return true;
      });

      if (!visible.length) {
        host.appendChild(el('p', 'hint', 'No stalled skills flagged yet — switch to "All 16 Mini-Lessons" to browse or print any skill-group lesson.'));
        return;
      }

      visible.forEach(function (entry) {
        var ml = entry.lesson;
        var card = el('div', entry.stalled ? 'pw-alert-card' : 'pw-card');
        card.setAttribute('data-ml-card', ml.id);
        card.setAttribute('data-ml-stalled', entry.stalled ? 'true' : 'false');

        var headRow = el('div', 'pw-stage-head');
        headRow.appendChild(el('strong', '', ml.order + '. ' + ml.title));
        var pillWrap = el('div', 'pw-alert-actions');
        if (entry.stalled) pillWrap.appendChild(el('span', 'pw-pill pw-pill-alert', 'Stalled Skill Match'));
        else if (entry.currentStepMatch) pillWrap.appendChild(el('span', 'pw-pill', 'Current Step Match'));
        pillWrap.appendChild(el('span', 'pw-pill pw-pill-lesson', ml.targetSkillTag));
        var stepStr = ml.steps.length === 1 ? ('Step ' + ml.steps[0]) : ('Steps ' + ml.steps[0] + '–' + ml.steps[ml.steps.length - 1]);
        pillWrap.appendChild(el('span', 'pw-pill', stepStr + ' · 5 Min'));
        headRow.appendChild(pillWrap);
        card.appendChild(headRow);

        if (entry.reasons && entry.reasons.length) {
          card.appendChild(el('p', 'hint', entry.reasons.join(' · ')));
        }
        card.appendChild(el('p', '', ml.objective));

        var det = el('details');
        if (state.activeMiniLessonId === ml.id) det.open = true;
        det.appendChild(el('summary', '', 'View 5-Minute Script (Warm-Up · I Do · We Do · You Do · UDL Scaffolds)'));
        det.appendChild(el('p', '', ml.warmUp.title + ': ' + ml.warmUp.script + ' Prompt: ' + ml.warmUp.prompt));
        det.appendChild(el('p', '', ml.iDo.title + ': ' + ml.iDo.script + ' Model: ' + ml.iDo.boardModel));
        det.appendChild(el('p', '', ml.weDo.title + ': ' + ml.weDo.script));
        var weOl = el('ol');
        (ml.weDo.prompts || []).forEach(function (pr) { weOl.appendChild(el('li', '', pr)); });
        det.appendChild(weOl);
        det.appendChild(el('p', '', ml.youDo.title + ': ' + ml.youDo.exitItem + ' (Key: ' + ml.youDo.answerKey + ')'));
        det.appendChild(el('p', 'hint', 'Multilingual: ' + ml.scaffolds.multilingual + ' · UDL: ' + ml.scaffolds.udlRepresentation));
        card.appendChild(det);

        var actRow = el('div', 'pw-alert-actions');
        var prevBtn = el('button', 'pw-btn pw-btn-primary', 'Preview & Print');
        prevBtn.type = 'button';
        prevBtn.setAttribute('data-ml-print-preview', ml.id);
        prevBtn.addEventListener('click', function () {
          renderPrintableMiniLessonPreview(ml, (entry.reasons || []).join(' · '));
          focusReadingHeading('pw-builder-sheet');
        });
        var exportBtn = el('button', 'pw-btn', 'Download Printable HTML (1-Click)');
        exportBtn.type = 'button';
        exportBtn.setAttribute('data-ml-export-html', ml.id);
        exportBtn.addEventListener('click', function () {
          var htmlDoc = powerUp.buildPrintableMiniLessonHtml(ml, {
            learnerCode: profile.learnerCode,
            stalledReason: (entry.reasons || []).join(' · '),
          });
          var fname = 'mini-lesson-' + safeFileStem(ml.id) + '.html';
          var started = downloadBlob(fname, htmlDoc, 'text/html;charset=utf-8');
          setFeedback(started
            ? ('Downloaded 1-click zero-script printable lesson: ' + fname)
            : 'Could not start printable HTML download. Use Preview & Print instead.', started ? 'good' : '');
        });
        actRow.appendChild(prevBtn);
        actRow.appendChild(exportBtn);
        card.appendChild(actRow);
        host.appendChild(card);
      });
    }

    function exportSkillPracticePacket(opts) {
      if (!powerUp || typeof powerUp.buildPrintableSkillPracticePacketHtml !== 'function') return false;
      var o = opts || {};
      var plan = typeof powerUp.recommendPracticeStrandsForProfile === 'function'
        ? powerUp.recommendPracticeStrandsForProfile(profile, o)
        : null;
      var htmlDoc = powerUp.buildPrintableSkillPracticePacketHtml({
        profile: profile,
        learnerCode: profile.learnerCode,
        passageId: o.passageId || '',
        strands: Array.isArray(o.strands) && o.strands.length ? o.strands : undefined,
        step: o.step || undefined,
      });
      if (!htmlDoc) return false;
      var stem = (plan && plan.passages && plan.passages[0] && plan.passages[0].id) || ('step-' + (profile.currentStep || 11));
      var fname = 'skill-practice-packet-' + safeFileStem(stem) + '.html';
      var ok = downloadBlob(fname, htmlDoc, 'text/html;charset=utf-8');
      var statusMsg = ok
        ? ('Downloaded zero-script printable Skill Practice Packet with Teacher Answer Key: ' + fname)
        : 'Printable Skill Practice Packet download did not start. Try Preview & Print instead.';
      if ($('pw-export-status')) $('pw-export-status').textContent = statusMsg;
      setFeedback(statusMsg, ok ? 'good' : '');
      return ok;
    }

    function renderPrintableSkillPacketPreview(opts) {
      var host = $('pw-builder-sheet');
      if (!host || !powerUp || typeof powerUp.recommendPracticeStrandsForProfile !== 'function') return;
      var o = opts || {};
      var plan = powerUp.recommendPracticeStrandsForProfile(profile, o);
      var passage = plan && plan.passages && plan.passages[0];
      if (!passage) return;
      clear(host);
      host.hidden = false;
      host.setAttribute('data-print-kind', 'skill_practice_packet');
      host.setAttribute('data-packet-passage-id', passage.id);
      host.appendChild(el('h2', '', 'Targeted Skill Practice Packet: ' + passage.title));
      host.appendChild(el('p', 'hint', 'Student: ' + profile.learnerCode + ' · Step ' + passage.step + ' · Strands: ' + plan.targetStrands.join(', ') + ' · ' + passage.standardTags.join(' · ')));
      host.appendChild(el('p', 'pw-sheet-goal', (plan.autoAssigned ? 'Auto-Assigned Focus: ' : 'Assigned Focus: ') + plan.reasons.join(' · ')));
      var pSec = el('div', 'pw-capstone-passage');
      passage.sentences.forEach(function (sent, idx) {
        pSec.appendChild(el('p', '', '(' + (idx + 1) + ') ' + sent));
      });
      host.appendChild(pSec);
      plan.targetStrands.forEach(function (stKey) {
        var item = passage[stKey];
        if (!item) return;
        host.appendChild(el('h3', '', item.skillName + ' (' + item.standardTag + ')'));
        host.appendChild(el('p', '', item.prompt));
        host.appendChild(el('p', 'hint', 'Strategy Cue: ' + item.visualCue + ' · Transfer Check: ' + item.microLesson.checkPrompt));
      });
      host.appendChild(el('h3', '', 'Teacher Answer Key (Separate Printed Page in HTML Export)'));
      var keyList = el('ul');
      plan.targetStrands.forEach(function (stKey) {
        var item = passage[stKey];
        if (!item) return;
        var extra = stKey === 'comprehension'
          ? (' | Evidence: Sentence ' + (item.evidenceSentenceIndex + 1))
          : (stKey === 'grammar' && item.combinedModel ? (' | Model: ' + item.combinedModel) : '');
        keyList.appendChild(el('li', '', item.skillName + ': ' + item.choices[item.answer] + extra));
      });
      host.appendChild(keyList);
      var actions = el('div', 'pw-alert-actions pw-no-print');
      var prBtn = el('button', 'pw-btn pw-btn-primary', 'Print Skill Packet');
      prBtn.type = 'button';
      prBtn.addEventListener('click', function () { window.print(); });
      var dlBtn = el('button', 'pw-btn', 'Download Printable HTML (Zero-Script + Answer Key)');
      dlBtn.type = 'button';
      dlBtn.addEventListener('click', function () { exportSkillPracticePacket(o); });
      var hdBtn = el('button', 'pw-btn pw-btn-quiet', 'Hide preview');
      hdBtn.type = 'button';
      hdBtn.addEventListener('click', function () { host.hidden = true; });
      actions.appendChild(prBtn);
      actions.appendChild(dlBtn);
      actions.appendChild(hdBtn);
      host.appendChild(actions);
    }

    function selectHiLoPassage(passageId, strandKey) {
      state.activeHiLoId = passageId;
      state.hiLoStrand = strandKey || 'wordStudy';
      state.hiLoPhase = 'standard';
      state.hiLoMessage = '';
      state.hiLoCombinedChunks = [];
      state.hiLoEvidencePicked = -1;
      state.hiLoEvidenceCorrect = null;
      renderHiLoDrawer();
    }

    function renderHiLoDrawer() {
      var host = $('pw-hilo-drawer');
      if (!host || !powerUp || !Array.isArray(powerUp.HILO_PASSAGES)) return;
      clear(host);
      var toggleBtn = $('pw-open-hilo');
      if (toggleBtn) toggleBtn.setAttribute('aria-expanded', state.hiLoOpen ? 'true' : 'false');
      if (!state.hiLoOpen) {
        host.hidden = true;
        return;
      }
      host.hidden = false;

      var topRow = el('div', 'pw-sw-top-row');
      topRow.appendChild(el('h2', '', 'High School Hi-Lo Reading Studio (' + powerUp.HILO_PASSAGES.length + ' Secondary Articles)'));
      var closeBtn = el('button', 'pw-btn pw-btn-quiet', 'Hide Hi-Lo Studio');
      closeBtn.type = 'button';
      closeBtn.addEventListener('click', function () {
        state.hiLoOpen = false;
        renderHiLoDrawer();
      });
      topRow.appendChild(closeBtn);
      host.appendChild(topRow);
      host.appendChild(el('p', 'hint', 'Age-respectful teen & young-adult articles paired with Word Study morphology, Academic Sentence Combining, and Evidence-Based Comprehension with 3-step error-branching support.'));

      var tabs = el('div', 'pw-sw-tabs');
      [
        { id: 'all', label: 'All ' + powerUp.HILO_PASSAGES.length + ' Articles' },
        { id: 'bridge', label: 'Bridge (Steps 11–12)' },
        { id: 'builder', label: 'Builder (Steps 13–14)' },
        { id: 'stretch', label: 'Stretch (Steps 15–16)' },
      ].forEach(function (fd) {
        var b = el('button', 'pw-btn ' + (state.hiLoTrack === fd.id ? 'pw-btn-primary' : 'pw-btn-quiet'), fd.label);
        b.type = 'button';
        b.setAttribute('data-hilo-track', fd.id);
        b.addEventListener('click', function () {
          state.hiLoTrack = fd.id;
          renderHiLoDrawer();
        });
        tabs.appendChild(b);
      });
      host.appendChild(tabs);

      var list = state.hiLoTrack === 'all'
        ? powerUp.HILO_PASSAGES
        : powerUp.getHiLoPassages({ track: state.hiLoTrack });
      var activePassage = (state.activeHiLoId && powerUp.getHiLoPassageById(state.activeHiLoId)) || list[0] || powerUp.HILO_PASSAGES[0];
      if (activePassage && !state.activeHiLoId) state.activeHiLoId = activePassage.id;

      var pickerGrid = el('div', 'pw-map-grid');
      list.forEach(function (p) {
        var isCur = activePassage && p.id === activePassage.id;
        var cardBtn = el('button', 'pw-milestone-btn is-powerup' + (isCur ? ' is-current' : ''));
        cardBtn.type = 'button';
        cardBtn.setAttribute('data-hilo-card', p.id);
        var msTop = el('span', 'pw-ms-top');
        msTop.appendChild(el('span', '', 'Step ' + p.step + ' · ' + p.track.toUpperCase()));
        msTop.appendChild(el('span', '', p.wordCount + ' words'));
        cardBtn.appendChild(msTop);
        cardBtn.appendChild(el('span', 'pw-ms-title', p.topic));
        cardBtn.appendChild(el('span', 'pw-ms-sub', p.title));
        cardBtn.addEventListener('click', function () { selectHiLoPassage(p.id, 'wordStudy'); });
        pickerGrid.appendChild(cardBtn);
      });
      host.appendChild(pickerGrid);

      if (!activePassage) return;
      var work = el('div', 'pw-card');
      work.setAttribute('data-hilo-active', activePassage.id);
      var wHead = el('div', 'pw-stage-head');
      wHead.appendChild(el('h3', '', activePassage.title));
      wHead.appendChild(el('span', 'pw-pill', activePassage.topic + ' · Step ' + activePassage.step));
      work.appendChild(wHead);

      if (typeof powerUp.recommendPracticeStrandsForProfile === 'function' && typeof powerUp.buildPrintableSkillPracticePacketHtml === 'function') {
        var packetPlan = powerUp.recommendPracticeStrandsForProfile(profile, {
          passageId: activePassage.id,
          strands: Array.isArray(state.hiLoPacketStrands) && state.hiLoPacketStrands.length ? state.hiLoPacketStrands : undefined,
        });
        var packetBox = el('div', 'pw-scaffold-box');
        packetBox.setAttribute('data-hilo-packet-box', activePassage.id);
        packetBox.appendChild(el('strong', '', 'Auto-Assigned Printable Skill Practice Packet'));
        packetBox.appendChild(el('p', 'hint', (packetPlan.autoAssigned ? 'Auto-detected focus from learner progress: ' : 'Selected practice strands: ') + packetPlan.reasons.join(' · ')));
        var strandChecks = el('div', 'pw-alert-actions');
        [
          ['wordStudy', 'Word Study'],
          ['grammar', 'Grammar & Syntax'],
          ['comprehension', 'Comprehension & Evidence'],
        ].forEach(function (pair) {
          var sKey = pair[0], sLbl = pair[1];
          var lbl = el('label', 'pw-check-inline');
          var cb = document.createElement('input');
          cb.type = 'checkbox';
          cb.checked = packetPlan.targetStrands.indexOf(sKey) >= 0;
          cb.setAttribute('data-hilo-packet-strand', sKey);
          cb.addEventListener('change', function () {
            var cur = (Array.isArray(state.hiLoPacketStrands) && state.hiLoPacketStrands.length)
              ? state.hiLoPacketStrands.slice()
              : packetPlan.targetStrands.slice();
            var idx = cur.indexOf(sKey);
            if (cb.checked && idx < 0) cur.push(sKey);
            else if (!cb.checked && idx >= 0 && cur.length > 1) cur.splice(idx, 1);
            state.hiLoPacketStrands = cur;
            renderHiLoDrawer();
          });
          lbl.appendChild(cb);
          lbl.appendChild(document.createTextNode(' ' + sLbl));
          strandChecks.appendChild(lbl);
        });
        packetBox.appendChild(strandChecks);
        var pktActs = el('div', 'pw-alert-actions');
        var dlPktBtn = el('button', 'pw-btn pw-btn-primary', 'Download Printable Skill Packet (.html)');
        dlPktBtn.type = 'button';
        dlPktBtn.setAttribute('data-hilo-export-packet', activePassage.id);
        dlPktBtn.addEventListener('click', function () {
          exportSkillPracticePacket({
            passageId: activePassage.id,
            strands: packetPlan.targetStrands,
          });
        });
        var prevPktBtn = el('button', 'pw-btn', 'Preview & Print Skill Packet');
        prevPktBtn.type = 'button';
        prevPktBtn.setAttribute('data-hilo-preview-packet', activePassage.id);
        prevPktBtn.addEventListener('click', function () {
          renderPrintableSkillPacketPreview({
            passageId: activePassage.id,
            strands: packetPlan.targetStrands,
          });
          focusReadingHeading('pw-builder-sheet');
        });
        pktActs.appendChild(dlPktBtn);
        pktActs.appendChild(prevPktBtn);
        packetBox.appendChild(pktActs);
        work.appendChild(packetBox);
      }

      // Passage text (interactive sentence evidence selector on Comprehension strand + pre-baked Studio Voice MP3 with local fallback)
      var hiLoAudioRow = el('div', 'pw-audio-row');
      var hiLoListenPassageBtn = el('button', 'pw-btn pw-btn-quiet pw-btn-listen', '🔊 Listen (Studio Voice)');
      hiLoListenPassageBtn.type = 'button';
      hiLoListenPassageBtn.setAttribute('data-hilo-listen', 'passage');
      hiLoListenPassageBtn.setAttribute('data-hilo-audio-src', 'phs_hilo_audio/' + activePassage.id + '.mp3');
      var hiLoStudioBadge = el('span', 'pw-pill', 'Studio MP3 · Age-Respectful');
      var hiLoStopBtn = el('button', 'pw-btn pw-btn-quiet', 'Stop audio');
      hiLoStopBtn.type = 'button';
      var stopHiLoStudioAudio = function () {
        if (state.hiLoAudioEl) {
          try { state.hiLoAudioEl.pause(); } catch (_) {}
          try { state.hiLoAudioEl.currentTime = 0; } catch (_) {}
          state.hiLoAudioEl = null;
        }
        if (state.hiLoAudioBlobUrl) {
          try { if (window.URL && window.URL.revokeObjectURL) window.URL.revokeObjectURL(state.hiLoAudioBlobUrl); } catch (_) {}
          state.hiLoAudioBlobUrl = '';
        }
        stopNarration();
      };
      hiLoStopBtn.addEventListener('click', stopHiLoStudioAudio);
      hiLoAudioRow.appendChild(hiLoListenPassageBtn);
      hiLoAudioRow.appendChild(hiLoStudioBadge);
      hiLoAudioRow.appendChild(hiLoStopBtn);
      work.appendChild(hiLoAudioRow);

      var passageBox = el('div', 'pw-capstone-passage');
      var hiLoSentNodes = [];
      activePassage.sentences.forEach(function (sent, sIdx) {
        if (state.hiLoStrand === 'comprehension') {
          var sBtn = el('button', 'pw-btn pw-btn-quiet' + (state.hiLoEvidencePicked === sIdx ? ' pw-btn-primary' : ''), (sIdx + 1) + '. ' + sent);
          sBtn.type = 'button';
          sBtn.setAttribute('data-hilo-evidence-idx', String(sIdx));
          sBtn.addEventListener('click', function () {
            state.hiLoEvidencePicked = sIdx;
            state.hiLoEvidenceCorrect = sIdx === activePassage.comprehension.evidenceSentenceIndex;
            renderHiLoDrawer();
          });
          passageBox.appendChild(sBtn);
          hiLoSentNodes.push(sBtn);
        } else {
          var pNode = el('p', '', (sIdx + 1) + '. ' + sent);
          passageBox.appendChild(pNode);
          hiLoSentNodes.push(pNode);
        }
      });
      hiLoListenPassageBtn.addEventListener('click', function () {
        stopHiLoStudioAudio();
        var ticket = audioTicket;
        var runFallbackSpeech = function () {
          if (ticket !== audioTicket) return;
          var sIdx = 0;
          var readNextSent = function () {
            if (ticket !== audioTicket || sIdx >= activePassage.sentences.length) {
              clearSpeakingHighlights();
              return;
            }
            clearSpeakingHighlights();
            var targetEl = hiLoSentNodes[sIdx];
            if (targetEl) targetEl.classList.add('is-speaking');
            var textToSpeak = activePassage.sentences[sIdx];
            sIdx += 1;
            speakText(textToSpeak, function () {
              if (ticket === audioTicket) afterSpeech(readNextSent);
            }, targetEl);
          };
          readNextSent();
        };
        if (typeof window !== 'undefined' && typeof window.fetch === 'function' && typeof window.Audio === 'function' && window.URL && typeof window.URL.createObjectURL === 'function') {
          var mp3Url = 'phs_hilo_audio/' + activePassage.id + '.mp3';
          window.fetch(mp3Url, { credentials: 'omit' }).then(function (res) {
            if (!res || !res.ok) throw new Error('HTTP ' + (res ? res.status : 0));
            return res.blob();
          }).then(function (blob) {
            if (ticket !== audioTicket || !blob || !blob.size) return;
            var objUrl = window.URL.createObjectURL(blob);
            state.hiLoAudioBlobUrl = objUrl;
            var studioAudio = new window.Audio(objUrl);
            var rate = profile && profile.slowPace ? 0.85 : 1.0;
            try { studioAudio.playbackRate = rate; } catch (_) {}
            state.hiLoAudioEl = studioAudio;
            var releaseBlob = function () {
              if (state.hiLoAudioEl === studioAudio) state.hiLoAudioEl = null;
              if (state.hiLoAudioBlobUrl === objUrl) {
                state.hiLoAudioBlobUrl = '';
                try { window.URL.revokeObjectURL(objUrl); } catch (_) {}
              }
            };
            studioAudio.onended = function () { releaseBlob(); clearSpeakingHighlights(); };
            studioAudio.onerror = function () { releaseBlob(); runFallbackSpeech(); };
            var pPlay = studioAudio.play();
            if (pPlay && typeof pPlay.catch === 'function') {
              pPlay.catch(function () { releaseBlob(); runFallbackSpeech(); });
            }
          }).catch(function () {
            runFallbackSpeech();
          });
          return;
        }
        runFallbackSpeech();
      });
      work.appendChild(passageBox);

      // 3 Reading Studio Strand Tabs
      var strandRow = el('div', 'pw-sw-tabs');
      [
        { id: 'wordStudy', label: '1. Word Study (Morphology)' },
        { id: 'grammar', label: '2. Grammar & Sentence Combining' },
        { id: 'comprehension', label: '3. Comprehension & Inference' },
      ].forEach(function (st) {
        var sb = el('button', 'pw-btn ' + (state.hiLoStrand === st.id ? 'pw-btn-primary' : 'pw-btn-quiet'), st.label);
        sb.type = 'button';
        sb.setAttribute('data-hilo-strand', st.id);
        sb.addEventListener('click', function () { selectHiLoPassage(activePassage.id, st.id); });
        strandRow.appendChild(sb);
      });
      work.appendChild(strandRow);

      var strandObj = activePassage[state.hiLoStrand] || activePassage.wordStudy;
      var phaseLabel = state.hiLoPhase === 'standard' ? 'Step 1 · Independent Check'
        : (state.hiLoPhase === 'guided' ? 'Step 2 · Guided Support'
        : (state.hiLoPhase === 'direct_instruction' ? 'Step 3 · Direct Instruction & Mastery Check' : 'Mastered ✓'));
      var phaseCls = state.hiLoPhase === 'guided' ? 'pw-pill pw-pill-guided'
        : (state.hiLoPhase === 'direct_instruction' ? 'pw-pill pw-pill-lesson' : 'pw-pill');
      var metaRow = el('div', 'pw-stage-head');
      metaRow.appendChild(el('strong', '', strandObj.skillName + ' (' + strandObj.standardTag + ')'));
      metaRow.appendChild(el('span', phaseCls, phaseLabel));
      work.appendChild(metaRow);

      // Strand-specific interactive builder (Morphology chips OR Syntax combiner)
      if (state.hiLoStrand === 'wordStudy' && Array.isArray(strandObj.morphemes)) {
        var morphRow = el('div', 'pw-step-units');
        morphRow.setAttribute('data-hilo-morphemes', strandObj.targetWord);
        strandObj.morphemes.forEach(function (m) {
          morphRow.appendChild(el('span', 'pw-unit-pill', m.part + ' (' + m.role + '): ' + m.meaning));
        });
        work.appendChild(morphRow);
      } else if (state.hiLoStrand === 'grammar' && Array.isArray(strandObj.shuffledChunks)) {
        var combineBox = el('div', 'pw-scaffold-box');
        combineBox.setAttribute('data-hilo-syntax-builder', activePassage.id);
        combineBox.appendChild(el('strong', '', 'Interactive Sentence Combiner'));
        combineBox.appendChild(el('p', 'hint', 'Base sentences: ' + (strandObj.baseSentences || []).join(' ')));
        combineBox.appendChild(el('p', '', 'Built sentence: ' + (state.hiLoCombinedChunks.length ? state.hiLoCombinedChunks.join(' ') : '(Tap clause chunks in order below)')));
        var chunkRow = el('div', 'pw-alert-actions');
        strandObj.shuffledChunks.forEach(function (ch) {
          var used = state.hiLoCombinedChunks.indexOf(ch) >= 0;
          var cb = el('button', 'pw-btn ' + (used ? 'pw-btn-primary' : 'pw-btn-quiet'), ch);
          cb.type = 'button';
          cb.setAttribute('data-hilo-chunk', ch);
          cb.addEventListener('click', function () {
            var pos = state.hiLoCombinedChunks.indexOf(ch);
            if (pos >= 0) state.hiLoCombinedChunks.splice(pos, 1);
            else state.hiLoCombinedChunks.push(ch);
            renderHiLoDrawer();
          });
          chunkRow.appendChild(cb);
        });
        combineBox.appendChild(chunkRow);
        var checkComb = el('button', 'pw-btn', 'Check Combined Sentence');
        checkComb.type = 'button';
        checkComb.setAttribute('data-hilo-check-combine', 'true');
        checkComb.addEventListener('click', function () {
          var ev = powerUp.evaluateHiLoSyntaxCombine(activePassage.id, state.hiLoCombinedChunks);
          state.hiLoMessage = ev.ok
            ? ('Clean academic combination! Model: ' + ev.expectedModel)
            : ('Try reordering the chunks (leave out the distractor). Cue: ' + strandObj.visualCue);
          renderHiLoDrawer();
        });
        var clearComb = el('button', 'pw-btn pw-btn-quiet', 'Reset Chunks');
        clearComb.type = 'button';
        clearComb.addEventListener('click', function () {
          state.hiLoCombinedChunks = [];
          state.hiLoMessage = '';
          renderHiLoDrawer();
        });
        var combAct = el('div', 'pw-alert-actions');
        combAct.appendChild(checkComb);
        combAct.appendChild(clearComb);
        combineBox.appendChild(combAct);
        work.appendChild(combineBox);
      } else if (state.hiLoStrand === 'comprehension') {
        work.appendChild(el('p', 'hint', 'Evidence Check: ' + strandObj.evidencePrompt));
        if (state.hiLoEvidenceCorrect === true) {
          work.appendChild(el('p', 'pw-feedback', 'Direct text evidence verified (Sentence ' + (strandObj.evidenceSentenceIndex + 1) + ').'));
        } else if (state.hiLoEvidenceCorrect === false) {
          work.appendChild(el('p', 'hint', 'That sentence gives context — check which sentence directly proves the inference.'));
        }
      }

      if (state.hiLoMessage) {
        work.appendChild(el('p', 'pw-feedback', state.hiLoMessage));
      }

      // 3-step error-branching scaffolding interaction
      var scaf = strandObj.scaffolding;
      var activePrompt = strandObj.prompt;
      var activeChoices = strandObj.choices;
      var activeAnswer = strandObj.answer;

      if (state.hiLoPhase === 'guided') {
        var gBox = el('div', 'pw-scaffold-box');
        gBox.setAttribute('data-hilo-phase', 'guided');
        gBox.appendChild(el('strong', '', 'Guided Support Clue: ' + scaf.step2GuidedSupport.visualCue));
        gBox.appendChild(el('p', '', scaf.step2GuidedSupport.hint));
        work.appendChild(gBox);
        activeChoices = scaf.step2GuidedSupport.choices;
        activeAnswer = scaf.step2GuidedSupport.answer;
      } else if (state.hiLoPhase === 'direct_instruction') {
        var di = scaf.step3DirectInstruction;
        var diBox = el('div', 'pw-scaffold-box');
        diBox.setAttribute('data-hilo-phase', 'direct_instruction');
        diBox.appendChild(el('strong', '', 'Direct Instruction: ' + di.ruleTitle));
        diBox.appendChild(el('p', '', di.ruleBody));
        diBox.appendChild(el('p', 'hint', 'Clue: ' + di.clue + ' · Mastery Check: ' + di.masteryCheck.stimulus));
        work.appendChild(diBox);
        activePrompt = di.masteryCheck.prompt;
        activeChoices = di.masteryCheck.choices;
        activeAnswer = di.masteryCheck.answer;
      }

      work.appendChild(el('p', '', activePrompt));
      if (state.hiLoPhase === 'mastered') {
        var nextRow = el('div', 'pw-alert-actions');
        var nextStrand = state.hiLoStrand === 'wordStudy' ? 'grammar' : (state.hiLoStrand === 'grammar' ? 'comprehension' : '');
        if (nextStrand) {
          var nextBtn = el('button', 'pw-btn pw-btn-primary', 'Next Strand ->');
          nextBtn.type = 'button';
          nextBtn.addEventListener('click', function () { selectHiLoPassage(activePassage.id, nextStrand); });
          nextRow.appendChild(nextBtn);
        }
        var retryBtn = el('button', 'pw-btn pw-btn-quiet', 'Practice Again');
        retryBtn.type = 'button';
        retryBtn.addEventListener('click', function () { selectHiLoPassage(activePassage.id, state.hiLoStrand); });
        nextRow.appendChild(retryBtn);
        work.appendChild(nextRow);
      } else {
        var cGrid = el('div', 'pw-choices-grid');
        activeChoices.forEach(function (ch, cIdx) {
          var btn = el('button', 'pw-choice-btn', ch);
          btn.type = 'button';
          btn.setAttribute('data-hilo-choice', String(cIdx));
          btn.addEventListener('click', function () {
            markUserActive();
            if (cIdx === activeAnswer) {
              state.hiLoPhase = 'mastered';
              state.hiLoMessage = 'Accurate! You mastered this ' + strandObj.skillName + ' check.';
              playChime('correct');
            } else if (state.hiLoPhase === 'standard') {
              state.hiLoPhase = 'guided';
              state.hiLoMessage = 'Let’s narrow to two choices with a Guided Support clue.';
            } else if (state.hiLoPhase === 'guided') {
              state.hiLoPhase = 'direct_instruction';
              state.hiLoMessage = 'Review the Direct Instruction rule below, then complete the fresh Mastery Check.';
            } else {
              state.hiLoMessage = 'Re-read the Direct Instruction clue above and try the Mastery Check again.';
            }
            renderHiLoDrawer();
          });
          cGrid.appendChild(btn);
        });
        work.appendChild(cGrid);
      }
      host.appendChild(work);
    }

    function startMiniBook(stepNum) {
      if (!miniBooksApi || state.mode !== 'practice' || (state.kioskRoster.length && !state.kioskActiveCode)) return;
      clearSpeakingHighlights();
      var bk = miniBooksApi.getMiniBook(stepNum || profile.currentStep || 1);
      state.mode = 'minibook';
      state.miniBookState = { book: bk, pageIdx: 0, practiceMs: Math.max(0, Date.now() - (state.itemShownAtTs || Date.now())) };
      setFeedback('Opened Mini-Book "' + bk.title + '" (Step ' + bk.step + '). Tap any word to hear it aloud!', '');
      renderAll();
    }

    function releaseOral() {
      var panel = state.oralState;
      state.oralState = null;
      if (panel) panel.destroy();
    }

    function startOralCheck() {
      if (state.kioskRoster.length && !state.kioskActiveCode) return;
      var tools = root.AlloPathwayReadingTools, oral = root.AlloPathwayOral;
      if (!tools || !oral || !oral.get(profile.currentStep, 'A')) {
        setFeedback('Open the complete Guided Reading folder for oral reading samples.', '');
        renderAll();
        return;
      }
      stopNarration();
      releaseOral();
      var owner = profile;
      state.mode = 'oral_check';
      function alive() { return profile === owner && state.mode === 'oral_check' && state.oralState === panel; }
      var panel = tools.oralScreen({
        profile: owner, alive: alive, persist: function () { persistIfEnabled(true); },
        keep: function (raw) {
          if (!alive()) return null;
          var clip = oral.keep(owner, raw);
          if (clip) { renderLocalClips(); writingWarnings(); }
          return clip;
        },
        done: function (entry) {
          if (!alive()) return;
          if (entry) {
            var rec = engine.recordOralReadingCheck(owner, entry);
            if (!rec) {
              setFeedback('Check the time, stopping point and teacher confirmation before saving.', '');
              renderAll();
              return;
            }
            persistIfEnabled();
            flushSyncNow();
            var details = [oral.label(rec), rec.passageTitle];
            if (rec.wcpm != null) details.push(rec.wcpm + ' WCPM');
            if (rec.accuracyPct != null) details.push(rec.accuracyPct + '% accuracy');
            if (rec.retell) details.push(rec.retell);
            setFeedback('Saved teacher observation. ' + details.join(' · ') + '.', 'good');
          } else setFeedback('Returned to practice without saving an observation.', '');
          loadNextPracticeItem({ step: owner.currentStep });
          if ($('pw-open-oral-check')) $('pw-open-oral-check').focus();
        }
      });
      state.oralState = panel;
      setFeedback('A teacher can record what they hear here. The microphone is optional.', '');
      renderAll();
      var first = panel.node.querySelector('select,button');
      if (first) first.focus();
    }

    // The ordinary result, device, and sync paths always omit voice. Download
    // a full file with voice only from this reader's separate, visible control.
    function renderLocalClips() {
      var host = $('pw-local-clips');
      if (!host) return;
      clear(host);
      var owner = profile, clips = owner.oralClips || [];
      host.hidden = !clips.length || !!(state.kioskRoster.length && !state.kioskActiveCode);
      if (host.hidden) return;
      var count = clips.length + (clips.length === 1 ? ' recording' : ' recordings');
      host.appendChild(el('strong', '', count + ' in this open page for ' + owner.learnerCode));
      host.appendChild(el('p', 'hint', 'Ordinary saves, turn-ins and district sync leave voice out. Closing or reloading loses recordings kept here. Only include them with permission. Anyone who gets the file can hear them.'));
      clips.forEach(function (clip) {
        var row = el('div', 'pw-alert-actions');
        var label = 'Step ' + clip.step + ' · ' + clip.title + ' (' + clip.durationSec + 's)';
        row.appendChild(el('span', '', label));
        var listen = el('audio');
        listen.setAttribute('aria-label', 'Listen to ' + label);
        listen.controls = true;
        listen.preload = 'none';
        listen.src = clip.dataUrl;
        row.appendChild(listen);
        var remove = el('button', 'pw-btn pw-btn-quiet', 'Remove recording');
        remove.type = 'button';
        remove.setAttribute('aria-label', 'Remove recording for ' + label);
        remove.addEventListener('click', function () {
          if (owner !== profile || !remove.isConnected) return;
          owner.oralClips = clips.filter(function (c) { return c !== clip; });
          renderLocalClips();
          writingWarnings();
          if ($('pw-export-status')) $('pw-export-status').textContent = 'Recording removed from this page.';
          (host.querySelector('button') || $('pw-export-backpack')).focus();
        });
        row.appendChild(remove);
        host.appendChild(row);
      });
      var save = el('button', 'pw-btn', 'Download local backpack with ' + count + ' (.json)');
      save.type = 'button';
      save.id = 'pw-export-with-voice';
      save.addEventListener('click', function () {
        if (!save.isConnected || profile !== owner || clips !== owner.oralClips) return;
        var filename = 'pathway-with-voice-' + safeFileStem(owner.learnerCode) + '.json';
        var started = downloadBlob(filename, engine.exportBackpack(owner, false, { includeVoice: true }), 'application/json');
        if (started) backupOf.set(owner, versionOf(owner));
        if ($('pw-export-status')) $('pw-export-status').textContent = started
          ? 'Local download started with ' + count + ' in ' + filename + '. Store this file securely.'
          : 'Download did not start. Keep this page open and try again.';
      });
      host.appendChild(save);
    }

    function flushSyncNow() {
      if (!syncClient || !syncClient.isConfigured()) return;
      try {
        var result = engine.buildTakeHomeResult(profile);
        if (result.items.length && (!state.kioskRoster.length || state.kioskActiveCode)) {
          var saved = syncClient.enqueueSession(result, engine.forSync(profile));
          syncIssue = saved && saved.ok ? '' : 'This return could not be queued.';
        }
        updateUsageStrip();
        Promise.resolve(syncClient.flushQueue()).then(updateUsageStrip, updateUsageStrip);
      } catch (_) {
        syncIssue = 'Could not confirm the school return.';
        updateUsageStrip();
      }
    }

    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') {
        if (state.mode === 'practice' && listeningTask(state.activeItem)) stopNarration();
        if (state.oralState) state.oralState.suspend();
        persistIfEnabled();
        flushSyncNow();
      }
    });
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('beforeunload', function (event) {
        var readers = state.kioskRoster.length ? state.kioskProfiles : profilesHere;
        if (!needsBackup(profile) && !Object.keys(readers).some(function (k) { return needsBackup(readers[k]); })) return;
        event.preventDefault();
        event.returnValue = '';
      });
      window.addEventListener('pagehide', function () {
        if (state.oralState) state.oralState.suspend();
        persistIfEnabled();
        flushSyncNow();
      });
      window.addEventListener('online', function () {
        if (syncClient && syncClient.isConfigured()) {
          try {
            Promise.resolve(syncClient.flushQueue()).then(function () { updateUsageStrip(); }).catch(function () {});
          } catch (_) {}
        }
      });
    }

    function applyPendingHubOverrides() {
      if (!syncClient || !syncClient.isConfigured() || (state.kioskRoster.length && !state.kioskActiveCode)) return;
      var owner = profile;
      syncClient.pullBackpack(profile.learnerCode).then(function (resp) {
        if (owner !== profile) return;
        if (!resp || resp.ok === false) return;
        var hydrated = false;
        if (resp.backpack && typeof resp.backpack === 'object' && (!profile.attemptHistory || !profile.attemptHistory.length)) {
          try {
            var imp = engine.importBackpack(JSON.stringify(resp.backpack));
            if (imp && imp.ok && imp.profile) {
              var keepCode = profile.learnerCode;
              var keepSkin = hash.skin ? profile.skin : imp.profile.skin;
              var keepStep = hash.step ? Math.max(profile.currentStep, imp.profile.currentStep) : imp.profile.currentStep;
              Object.assign(profile, imp.profile);
              profile.learnerCode = keepCode;
              profile.skin = keepSkin;
              profile.currentStep = keepStep;
              for (var hu = 1; hu <= profile.currentStep; hu += 1) {
                if (profile.milestones[hu]) profile.milestones[hu].unlocked = true;
              }
              hydrated = true;
            }
          } catch (_) {}
        }

        var overrides = Array.isArray(resp.pendingOverrides) ? resp.pendingOverrides : [];
        if (!hydrated && !overrides.length) return;
        var changed = false;
        var appliedIds = [];
        overrides.forEach(function (ov) {
          if (!ov || !ov.action) return;
          var pl = (ov.payload && typeof ov.payload === 'object') ? ov.payload : {};
          if (ov.action === 'set_step' && pl.step) {
            var nextS = Math.max(1, Math.min(maxStepNum, Math.round(Number(pl.step) || 1)));
            profile.currentStep = nextS;
            if (nextS >= 11) profile.skin = 'cards';
            for (var su = 1; su <= nextS; su += 1) {
              if (profile.milestones[su]) profile.milestones[su].unlocked = true;
            }
            changed = true;
            if (ov.id != null) appliedIds.push(ov.id);
          } else if (ov.action === 'set_weekly_goal' && pl.weeklyGoalMin) {
            profile.weeklyGoalMin = Math.max(15, Math.min(120, Math.round(Number(pl.weeklyGoalMin) || 45)));
            changed = true;
            if (ov.id != null) appliedIds.push(ov.id);
          } else if (ov.action === 'mark_retaught' && pl.alertId) {
            var rawId = String(pl.alertId).trim();
            var normId = rawId.replace(/^step[_\s-]+(\d+):/i, 'step$1:');
            engine.resolveTeacherAlert(profile, rawId);
            if (normId !== rawId) engine.resolveTeacherAlert(profile, normId);
            changed = true;
            if (ov.id != null) appliedIds.push(ov.id);
          } else if (ov.action === 'set_accommodations') {
            if (typeof pl.untimedMode === 'boolean') {
              profile.untimedMode = pl.untimedMode;
            }
            var rawHomeLang = String(pl.homeLanguage || '').trim().toLowerCase();
            var allowedHomeLangs = ['en', 'es', 'fr', 'zh', 'ar', 'vi', 'pt', 'ht', 'so', 'ru', 'uk'];
            if (rawHomeLang && allowedHomeLangs.indexOf(rawHomeLang) >= 0) {
              profile.homeLanguage = rawHomeLang;
            }
            changed = true;
            if (ov.id != null) appliedIds.push(ov.id);
          }
        });

        if (hydrated || changed) {
          persistIfEnabled();
          setViewMode(state.viewMode);
          populateStepSelect();
          if ($('pw-weekly-goal')) $('pw-weekly-goal').value = String(profile.weeklyGoalMin || 45);
          if ($('pw-toggle-untimed')) $('pw-toggle-untimed').setAttribute('aria-pressed', profile.untimedMode ? 'true' : 'false');
          if ($('pw-open-warmup')) $('pw-open-warmup').setAttribute('aria-disabled', profile.untimedMode ? 'true' : 'false');
          if ($('pw-home-lang') && profile.homeLanguage) {
            var langSelEl = $('pw-home-lang');
            var hasLangOpt = false;
            for (var li = 0; li < langSelEl.options.length; li += 1) {
              if (langSelEl.options[li].value === profile.homeLanguage) { hasLangOpt = true; break; }
            }
            if (!hasLangOpt) {
              var extraOpt = el('option', '', profile.homeLanguage.toUpperCase());
              extraOpt.value = profile.homeLanguage;
              langSelEl.appendChild(extraOpt);
            }
            langSelEl.value = profile.homeLanguage;
          }
          renderBilingualNote();
          if (changed) setFeedback('Applied updated teacher settings from your district hub.', 'good');
          loadNextPracticeItem({ step: profile.currentStep });
          if (changed && typeof syncClient.saveBackpack === 'function') {
            Promise.resolve(syncClient.saveBackpack(profile.learnerCode, profile, appliedIds)).catch(function () {});
          }
        }
      }).catch(function () {});
    }

    function renderStoryTrailLink() {
      var link = $('pw-story-trail-link');
      if (!link) return;
      var step = profile.currentStep;
      var milestone = getMs(step);
      var items = step <= 10 ? bank.getItemsForStep(step)
        : (powerUp ? powerUp.POWERUP_ITEMS.filter(function (item) { return item.step === step; }) : []);
      var words = [];
      items.forEach(function (item) {
        // Keep spaces in phrase targets. Only trim punctuation around grammar examples.
        var word = String(item.targetWord || item.word || '').toLowerCase()
          .replace(/^[\s;:,]+|[\s;:,]+$/g, '').replace(/\s+/g, ' ');
        if (word && words.indexOf(word) < 0) words.push(word);
      });
      link.hidden = !milestone || !words.length;
      if (link.hidden) {
        link.removeAttribute('href');
        return;
      }
      link.href = 'packets-story-trail.html#subject=' + (step <= 10 ? 'phonics' : 'vocab')
        + '&pathway=reading&step=' + step + '&title=' + encodeURIComponent('Step ' + step + ': ' + milestone.name)
        + '&words=' + encodeURIComponent(words.join(', '));
      link.textContent = 'Practice Step ' + step + ' ' + (step <= 10 ? 'words' : 'vocabulary') + ' in Story Trail (opens a new tab)';
    }

    function updateDueReviewPill() {
      var due = (typeof engine.getDueReviews === 'function') ? engine.getDueReviews(profile) : [];
      var count = Array.isArray(due) ? due.length : 0;
      var label = count > 0 ? ('Skill Refresh (' + count + ' due)') : 'Skill Refresh';
      ['pw-open-review', 'pw-zen-review'].forEach(function (id) {
        var btn = $(id);
        if (!btn) return;
        btn.hidden = count < 1;
        btn.textContent = label;
        btn.setAttribute('data-due-count', String(count));
      });
    }

    function startDueReviewWarmup() {
      if ($('pw-zen-tools')) $('pw-zen-tools').open = false;
      var due = (typeof engine.getDueReviews === 'function') ? engine.getDueReviews(profile) : [];
      if (!due.length) {
        setFeedback('All mastered skills are fresh right now. Keep practicing your current step.', '');
        return;
      }
      var top = due[0];
      state.studentDrawerOpen = false;
      loadNextPracticeItem({ step: top.step || profile.currentStep, reviewKey: top.key });
      if (!state.activeItem) {
        loadNextPracticeItem({ step: top.step || profile.currentStep });
      }
      var skillLabel = (state.activeItem && state.activeItem.skillName) || top.skillCode || 'prior skill';
      setFeedback('Skill Refresh (' + due.length + ' due): calm check on Step ' + (top.step || profile.currentStep) + ' · ' + skillLabel + '.', '');
      focusReadingHeading('pw-stage-heading');
    }

    function syncDuplicateUdlControls() {
      var comfortBar = $('udl-comfort-bar');
      var hasUnified = Boolean(comfortBar && window.AlloPacketUdl);
      var controlsBar = document.querySelector('.pw-controls-bar');
      if (controlsBar) {
        if (hasUnified) controlsBar.setAttribute('data-pw-udl-deduped', '1');
        else controlsBar.removeAttribute('data-pw-udl-deduped');
      }
      if ($('pw-toggle-large')) $('pw-toggle-large').hidden = hasUnified;
      if ($('pw-toggle-hc')) $('pw-toggle-hc').hidden = hasUnified;
      var langSel = $('pw-home-lang');
      if (langSel && langSel.parentNode && langSel.parentNode.classList && langSel.parentNode.classList.contains('pw-learner-box')) {
        langSel.parentNode.hidden = hasUnified;
      }
    }

    function renderAll() {
      if (state.oralState && (state.oralState.owner !== profile || state.mode !== 'oral_check')) releaseOral();
      if ($('pw-toggle-untimed')) $('pw-toggle-untimed').disabled = !!state.oralState;
      if ($('pw-open-oral-check')) $('pw-open-oral-check').disabled = state.mode !== 'practice';
      renderLocalClips();
      if (currentStoryPanel) { currentStoryPanel.stop(); currentStoryPanel = null; }
      if ($('pw-zen-book')) $('pw-zen-book').hidden = state.mode !== 'practice';
      if ($('pw-zen-story')) $('pw-zen-story').hidden = state.mode !== 'practice';
      if ($('pw-open-capstone')) $('pw-open-capstone').disabled = state.mode !== 'practice';
      if ($('pw-open-minibook')) $('pw-open-minibook').disabled = state.mode !== 'practice';
      setZenMode(state.zenMode);
      renderCelebration();
      renderSkinControls();
      renderWorldScene();
      renderStepUnits();
      renderBilingualNote();
      updateUsageStrip();
      updateDueReviewPill();
      syncDuplicateUdlControls();
      renderStage();
      renderMap();
      renderStrands();
      renderHeatmap();
      renderWriting();
      recoveryNotice();
      if ($('pw-start-placement')) {
        $('pw-start-placement').textContent = profile.placementProgress ? 'Continue placement check' : 'Start Quick Placement Check';
        $('pw-start-placement').disabled = state.mode !== 'practice';
      }
      renderSecondaryHandoff();
      renderStoryTrailLink();
      renderTeacherAlerts();
      renderDiagnostics();
      renderStudentDrawer();
      if (state.miniLessonsOpen) renderMiniLessonsDrawer();
      if (state.hiLoOpen) renderHiLoDrawer();
      updateMailboxUi();
      if ($('pw-open-warmup')) {
        $('pw-open-warmup').setAttribute('aria-disabled', !narration || profile.untimedMode ? 'true' : 'false');
      }
      if (!narration) {
        ['pw-open-warmup', 'pw-open-review', 'pw-zen-review', 'pw-open-capstone', 'pw-zen-story',
          'pw-start-placement', 'pw-window-audio', 'pw-download-window'].forEach(function (id) {
          if ($(id)) $(id).disabled = true;
        });
      }
      if ($('pw-toggle-untimed')) {
        $('pw-toggle-untimed').setAttribute('aria-pressed', profile.untimedMode ? 'true' : 'false');
      }
      if ($('pw-toggle-chimes')) {
        $('pw-toggle-chimes').setAttribute('aria-pressed', state.quietChimes ? 'false' : 'true');
        $('pw-toggle-chimes').textContent = state.quietChimes ? 'Chimes off' : 'Soft chimes';
      }
      if ($('pw-toggle-audiofirst')) $('pw-toggle-audiofirst').setAttribute('aria-pressed', state.audioFirstK1 ? 'true' : 'false');
      if ($('pw-toggle-autoread')) $('pw-toggle-autoread').setAttribute('aria-pressed', state.autoRead ? 'true' : 'false');
      if ($('pw-toggle-slow')) $('pw-toggle-slow').setAttribute('aria-pressed', state.slowPace ? 'true' : 'false');
      if ($('pw-toggle-strict-units')) $('pw-toggle-strict-units').setAttribute('aria-pressed', profile.strictUnitGates ? 'true' : 'false');
      if (!isSrQuiet()) {
        if (state.autoRead && profile.schoolMode && state.mode === 'capstone' && state.capstoneState && state.capstoneState.capstone.step > 2) {
          var hearQuestion = document.querySelector('#pw-stage-host [data-pw-listen="question"]');
          if (hearQuestion) hearQuestion.click();
        } else if (state.mode === 'practice' ? autoReadPractice() : state.autoRead) {
          speakCurrentActivePrompt(true);
        }
      }
    }

    // Wire controls
    if ($('pw-learner-code')) {
      $('pw-learner-code').value = profile.learnerCode;
      $('pw-learner-code').readOnly = !!(assignedCode || state.kioskRoster.length);
      $('pw-learner-code').addEventListener('change', function (e) {
        var code = String(e.target.value || '').trim().slice(0, 40);
        if (code && code !== profile.learnerCode && changeReader(code)) {
          setFeedback('Now practicing as ' + profile.learnerCode + '. Each reader has separate progress.', 'good');
          loadNextPracticeItem({ step: profile.currentStep });
        }
        e.target.value = profile.learnerCode;
      });
    }
    if ($('pw-skin-cottage')) {
      $('pw-skin-cottage').addEventListener('click', function () {
        profile.skin = 'cottage';
        persistIfEnabled();
        renderAll();
      });
    }
    if ($('pw-skin-cards')) {
      $('pw-skin-cards').addEventListener('click', function () {
        profile.skin = 'cards';
        persistIfEnabled();
        renderAll();
      });
    }
    if ($('pw-toggle-large')) {
      $('pw-toggle-large').addEventListener('click', function (e) {
        var on = !document.body.classList.contains('pw-large-text');
        if (window.AlloPacketUdl && typeof window.AlloPacketUdl.setPref === 'function') {
          window.AlloPacketUdl.setPref('large', on);
        } else {
          document.body.classList.toggle('pw-large-text', on);
        }
        e.currentTarget.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    if ($('pw-toggle-hc')) {
      $('pw-toggle-hc').addEventListener('click', function (e) {
        var on = !document.body.classList.contains('pw-high-contrast');
        if (window.AlloPacketUdl && typeof window.AlloPacketUdl.setPref === 'function') {
          window.AlloPacketUdl.setPref('hc', on);
        } else {
          document.body.classList.toggle('pw-high-contrast', on);
        }
        e.currentTarget.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    if ($('pw-toggle-autoread')) {
      $('pw-toggle-autoread').addEventListener('click', function (e) {
        state.autoRead = profile.autoRead = !state.autoRead;
        persistIfEnabled();
        e.currentTarget.setAttribute('aria-pressed', state.autoRead ? 'true' : 'false');
        if (state.autoRead && !isSrQuiet()) {
          listenPrefs.auto = true;
          if (listening) renderStage();
          speakCurrentActivePrompt(true);
        }
        else stopNarration();
      });
    }
    if ($('pw-toggle-audiofirst')) {
      $('pw-toggle-audiofirst').setAttribute('aria-pressed', state.audioFirstK1 ? 'true' : 'false');
      $('pw-toggle-audiofirst').addEventListener('click', function (e) {
        state.audioFirstK1 = !state.audioFirstK1;
        listenPrefs.auto = state.audioFirstK1 || state.autoRead;
        listenPrefs.words = !state.audioFirstK1;
        e.currentTarget.setAttribute('aria-pressed', state.audioFirstK1 ? 'true' : 'false');
        // This setting changes presentation. Keep the same choice order,
        // first response and guided turn even if the reader switches it twice.
        stopNarration();
        if (state.mode === 'practice' && state.activeItem && state.branchState && !state.celebration) {
          if (state.activeItem.pictureChoices || listening) renderStage();
          if (state.audioFirstK1 && state.activeItem.step <= 2 && !isSrQuiet()) speakCurrentActivePrompt(true);
        }
      });
    }
    if ($('pw-toggle-strict-units')) {
      $('pw-toggle-strict-units').setAttribute('aria-pressed', profile.strictUnitGates ? 'true' : 'false');
      $('pw-toggle-strict-units').disabled = schoolLink;
      $('pw-toggle-strict-units').addEventListener('click', function (e) {
        if (schoolLink) return;
        profile.strictUnitGates = !profile.strictUnitGates;
        profile.schoolMode = profile.strictUnitGates;
        e.currentTarget.setAttribute('aria-pressed', profile.strictUnitGates ? 'true' : 'false');
        persistIfEnabled();
        setFeedback(profile.strictUnitGates ? 'School checks require two new independent responses in each strand and a Story Check.' : 'Free practice is on. Practice badges stay separate from school checks.', '');
      });
    }
    if ($('pw-toggle-slow')) {
      $('pw-toggle-slow').addEventListener('click', function (e) {
        state.slowPace = profile.slowPace = !state.slowPace;
        persistIfEnabled();
        e.currentTarget.setAttribute('aria-pressed', state.slowPace ? 'true' : 'false');
      });
    }
    document.addEventListener('keydown', function (e) {
      if (state.kioskRoster.length && !state.kioskActiveCode) return;
      markUserActive();
      if (!e || e.defaultPrevented || e.repeat || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
      var tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
      if (e.key === 'Escape') {
        if (state.studentDrawerOpen) {
          e.preventDefault();
          var prevTab = state.studentDrawerTab;
          state.studentDrawerOpen = false;
          renderStudentDrawer();
          var focusTarget = state.zenMode
            ? ($('pw-zen-tools') && $('pw-zen-tools').querySelector('summary'))
            : (prevTab === 'backpack' ? $('pw-open-backpack') : $('pw-open-step-picker'));
          if (focusTarget && typeof focusTarget.focus === 'function') {
            try { focusTarget.focus({ preventScroll: true }); } catch (_) {}
          } else {
            focusReadingHeading('pw-stage-heading');
          }
          return;
        }
        if (state.soundWallOpen) {
          e.preventDefault();
          state.soundWallOpen = false;
          renderSoundWallDrawer();
          var swTarget = state.zenMode ? ($('pw-zen-tools') && $('pw-zen-tools').querySelector('summary')) : $('pw-open-soundwall');
          if (swTarget && typeof swTarget.focus === 'function') {
            try { swTarget.focus({ preventScroll: true }); } catch (_) {}
          } else {
            focusReadingHeading('pw-stage-heading');
          }
          return;
        }
        if ($('pw-zen-tools') && $('pw-zen-tools').open) {
          e.preventDefault();
          $('pw-zen-tools').open = false;
          var sumEl = $('pw-zen-tools').querySelector('summary');
          if (sumEl && typeof sumEl.focus === 'function') {
            try { sumEl.focus({ preventScroll: true }); } catch (_) {}
          }
          return;
        }
        if (state.celebration) {
          e.preventDefault();
          state.celebration = null;
          renderCelebration();
          var stageFocus = document.querySelector('#pw-stage-host button:not([disabled]), #pw-stage-host [tabindex]:not([tabindex="-1"])');
          if (stageFocus && typeof stageFocus.focus === 'function') {
            try { stageFocus.focus({ preventScroll: true }); } catch (_) {}
          }
          return;
        }
        var printSheet = $('pw-builder-sheet');
        if (printSheet && !printSheet.hidden) {
          e.preventDefault();
          printSheet.hidden = true;
          return;
        }
        stopNarration();
        return;
      }
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable)) return;
      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        if (state.mode === 'warmup' && state.warmUpState && !state.warmUpState.done) {
          var wuBtn = document.querySelector('#pw-stage-host .pw-warmup-box .pw-btn-listen');
          if (wuBtn) wuBtn.click();
        } else {
          speakCurrentActivePrompt();
        }
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        var clue = document.querySelector('#pw-stage-host [data-pw-help="clue"]');
        if (state.mode === 'practice' && state.branchState && state.branchState.phase === 'standard' && clue && !clue.disabled) {
          clue.click();
        } else if (state.mode === 'practice' && state.branchState && state.branchState.phase === 'guided' && state.activeItem) {
          if (state.activeItem.itemType === 'picture_sound_match') {
            playPictureAudio('lines', state.activeItem.guidedHint);
            return;
          }
          playPractice(narration.hint(state.activeItem), state.activeItem.step, clearSpeakingHighlights);
        } else {
          speakCurrentActivePrompt();
        }
        return;
      }
      if (/^[1-4]$/.test(e.key) && state.mode === 'warmup' && state.warmUpState && !state.warmUpState.done) {
        var wuChoice = document.querySelector('#pw-stage-host [data-wu-choice="' + (Number(e.key) - 1) + '"]');
        if (wuChoice) { e.preventDefault(); wuChoice.click(); return; }
      }
      if ((e.key === '1' || e.key === '2') && state.activeItem && state.activeItem.itemType === 'pattern_sort_2bin' && state.branchState && state.branchState.phase !== 'micro_lesson') {
        var btn = document.querySelector('#pw-stage-host [data-sort-bin="' + (Number(e.key) - 1) + '"]');
        if (btn) { e.preventDefault(); btn.click(); return; }
      }
      var readingTask = !state.celebration && state.mode === 'practice' && document.querySelector('#pw-stage-host .pw-reading-task');
      if (readingTask && e.key === 'Backspace') {
        var undo = readingTask.querySelector('[data-task-action="undo"]:not(:disabled)');
        if (undo) { e.preventDefault(); undo.click(); }
        return;
      }
      if ((/^[1-4]$/.test(e.key) || (readingTask && /^[5-9]$/.test(e.key))) && !state.celebration && (state.mode === 'practice' || state.mode === 'capstone' || state.mode === 'placement')) {
        var cIdx = Number(e.key) - 1;
        var pChoice = document.querySelector('#pw-stage-host [data-pw-choice="' + cIdx + '"]')
          || document.querySelectorAll('#pw-stage-host .pw-choices-grid .pw-choice-btn')[cIdx];
        if (pChoice && !pChoice.disabled) { e.preventDefault(); pChoice.click(); return; }
      }
      if (e.key === 'Backspace' && !state.celebration && state.mode === 'practice' && state.tactileDraft) {
        if (Array.isArray(state.tactileDraft.tiles) && state.tactileDraft.tiles.length) {
          e.preventDefault();
          state.tactileDraft.tiles.pop();
          renderStage();
          return;
        }
        if (Array.isArray(state.tactileDraft.chunks) && state.tactileDraft.chunks.length) {
          e.preventDefault();
          state.tactileDraft.chunks.pop();
          renderStage();
          return;
        }
      }
      // Enter on a focused tile, undo or read-aloud button activates that control.
      if (e.key === 'Enter' && (tag === 'BUTTON' || tag === 'A' || tag === 'SUMMARY')) return;
      if (e.key === 'Enter' && !state.celebration && state.mode === 'practice' && state.tactileDraft) {
        if (readingTask) {
          var check = readingTask.querySelector('[data-reading-task-check]:not(:disabled)');
          if (check) { e.preventDefault(); check.click(); }
          return;
        }
        var subBtn = $('pw-dict-check') || $('pw-clause-check') || document.querySelector('#pw-stage-host .pw-btn-primary');
        if (subBtn && !subBtn.disabled) { e.preventDefault(); subBtn.click(); }
      }
    });
    document.addEventListener('pointerdown', markUserActive);
    if ($('pw-home-lang')) {
      populateLanguageSelect();
      if (profile.homeLanguage && profile.homeLanguage !== 'en' && window.AlloPacketUdl && typeof window.AlloPacketUdl.setLang === 'function') {
        window.AlloPacketUdl.setLang(profile.homeLanguage, { fromPageSelect: true, persist: false });
      } else if ((!profile.homeLanguage || profile.homeLanguage === 'en') && window.AlloPacketUdl && typeof window.AlloPacketUdl.getLang === 'function') {
        var initialUdlLang = String(window.AlloPacketUdl.getLang() || 'en').trim().toLowerCase();
        if (initialUdlLang && initialUdlLang !== 'en' && $('pw-home-lang').querySelector('option[value="' + initialUdlLang + '"]')) {
          profile.homeLanguage = initialUdlLang;
          $('pw-home-lang').value = initialUdlLang;
          renderBilingualNote();
        }
      }
      $('pw-home-lang').addEventListener('change', function (e) {
        profile.homeLanguage = String(e.target.value || 'en');
        persistIfEnabled();
        renderBilingualNote();
        if (window.AlloPacketUdl && typeof window.AlloPacketUdl.setLang === 'function') {
          window.AlloPacketUdl.setLang(profile.homeLanguage, { fromPageSelect: true, persist: false });
        }
      });
    }
    function onUdlChange(ev) {
      if (isSrQuiet()) stopNarration();
      var nextLang = (ev && ev.detail && typeof ev.detail.lang === 'string')
        ? ev.detail.lang
        : (window.AlloPacketUdl && typeof window.AlloPacketUdl.getLang === 'function' ? window.AlloPacketUdl.getLang() : '');
      if (!nextLang) return;
      nextLang = String(nextLang).trim().toLowerCase() || 'en';
      var sel = $('pw-home-lang');
      if (nextLang !== 'en' && sel && !sel.querySelector('option[value="' + nextLang + '"]')) return;
      var changed = profile.homeLanguage !== nextLang;
      profile.homeLanguage = nextLang;
      if (sel && sel.value !== nextLang) sel.value = nextLang;
      if (changed) persistIfEnabled();
      renderBilingualNote();
    }
    window.addEventListener('alloflow-udl-change', onUdlChange);
    window.addEventListener('alloflow:udl-change', onUdlChange);
    if ($('pw-weekly-goal')) {
      $('pw-weekly-goal').value = String(profile.weeklyGoalMin || 45);
      $('pw-weekly-goal').addEventListener('change', function (e) {
        profile.weeklyGoalMin = Math.max(15, Math.min(120, Number(e.target.value) || 45));
        persistIfEnabled();
        updateUsageStrip();
      });
    }
    if ($('pw-toggle-untimed')) {
      $('pw-toggle-untimed').setAttribute('aria-pressed', profile.untimedMode ? 'true' : 'false');
      $('pw-toggle-untimed').addEventListener('click', function () {
        profile.untimedMode = !profile.untimedMode;
        $('pw-toggle-untimed').setAttribute('aria-pressed', profile.untimedMode ? 'true' : 'false');
        if ($('pw-open-warmup')) $('pw-open-warmup').setAttribute('aria-disabled', profile.untimedMode ? 'true' : 'false');
        if (profile.untimedMode && state.mode === 'warmup') {
          state.warmUpState = null;
          state.mode = 'practice';
          setFeedback('Untimed fluency turned on — warm-up skipped so practice stays relaxed.', '');
        }
        persistIfEnabled();
        renderStage();
      });
    }
    if ($('pw-load-cat-pool')) $('pw-load-cat-pool').addEventListener('click', loadNextCatPool);
    if ($('pw-open-capstone')) $('pw-open-capstone').addEventListener('click', function () { startCapstone(profile.currentStep); });
    if ($('pw-zen-story')) $('pw-zen-story').addEventListener('click', function () {
      if ($('pw-zen-tools')) $('pw-zen-tools').open = false;
      startCapstone(profile.currentStep);
    });
    if ($('pw-open-minibook')) $('pw-open-minibook').addEventListener('click', function () { startMiniBook(profile.currentStep); });
    if ($('pw-zen-book')) $('pw-zen-book').addEventListener('click', function () {
      if ($('pw-zen-tools')) $('pw-zen-tools').open = false;
      if (state.mode !== 'minibook') startMiniBook(stageStep());
      if ($('pw-stage-heading')) $('pw-stage-heading').focus();
    });
    if ($('pw-open-oral-check')) $('pw-open-oral-check').addEventListener('click', function () { startOralCheck(profile.currentStep); });
    if ($('pw-open-warmup')) $('pw-open-warmup').addEventListener('click', startWarmUp);
    if ($('pw-open-review')) $('pw-open-review').addEventListener('click', startDueReviewWarmup);
    if ($('pw-zen-review')) $('pw-zen-review').addEventListener('click', startDueReviewWarmup);
    if ($('pw-enter-zen')) {
      $('pw-enter-zen').addEventListener('click', function () {
        setZenMode(!state.zenMode);
        if (state.zenMode && $('pw-zen-tools')) {
          $('pw-zen-tools').open = false;
          $('pw-zen-tools').querySelector('summary').focus();
        }
      });
    }
    if ($('pw-toggle-zen')) {
      $('pw-toggle-zen').addEventListener('click', function () {
        setZenMode(!state.zenMode);
        if (!state.zenMode && $('pw-enter-zen') && typeof $('pw-enter-zen').focus === 'function') {
          try { $('pw-enter-zen').focus(); } catch (_) {}
        }
      });
    }
    if ($('pw-toggle-chimes')) {
      $('pw-toggle-chimes').addEventListener('click', function () {
        state.quietChimes = !state.quietChimes;
        $('pw-toggle-chimes').setAttribute('aria-pressed', state.quietChimes ? 'false' : 'true');
        $('pw-toggle-chimes').textContent = state.quietChimes ? 'Chimes off' : 'Soft chimes';
      });
    }
    if ($('pw-open-soundwall')) {
      $('pw-open-soundwall').addEventListener('click', function () {
        state.soundWallOpen = !state.soundWallOpen;
        renderSoundWallDrawer();
      });
    }
    if ($('pw-open-step-picker')) {
      $('pw-open-step-picker').addEventListener('click', function () { openStudentDrawer('steps'); });
    }
    if ($('pw-zen-step-picker')) {
      $('pw-zen-step-picker').addEventListener('click', function () { openStudentDrawer('steps'); });
    }
    if ($('pw-open-backpack')) {
      $('pw-open-backpack').addEventListener('click', function () { openStudentDrawer('backpack'); });
    }
    if ($('pw-zen-backpack')) {
      $('pw-zen-backpack').addEventListener('click', function () { openStudentDrawer('backpack'); });
    }
    if ($('pw-mode-student')) {
      $('pw-mode-student').addEventListener('click', function () {
        setViewMode('student');
      });
    }
    if ($('pw-mode-teacher')) {
      $('pw-mode-teacher').addEventListener('click', function () {
        setViewMode('teacher');
      });
    }
    if ($('pw-return-student')) {
      $('pw-return-student').addEventListener('click', function () {
        setViewMode('student');
        if ($('pw-mode-student') && typeof $('pw-mode-student').focus === 'function') {
          try { $('pw-mode-student').focus(); } catch (_) {}
        }
      });
    }
    if ($('pw-open-minilessons')) {
      $('pw-open-minilessons').addEventListener('click', function () {
        state.miniLessonsOpen = !state.miniLessonsOpen;
        if (state.miniLessonsOpen && state.viewMode !== 'teacher') setViewMode('teacher');
        renderMiniLessonsDrawer();
      });
    }
    if ($('pw-teacher-open-minilessons')) {
      $('pw-teacher-open-minilessons').addEventListener('click', function () {
        state.miniLessonsOpen = true;
        if (state.viewMode !== 'teacher') setViewMode('teacher');
        renderMiniLessonsDrawer();
        var dr = $('pw-minilessons-drawer');
        if (dr && typeof dr.scrollIntoView === 'function') dr.scrollIntoView();
      });
    }
    if ($('pw-download-skill-packet')) {
      $('pw-download-skill-packet').addEventListener('click', function () {
        exportSkillPracticePacket({});
      });
    }
    if ($('pw-open-hilo')) {
      $('pw-open-hilo').addEventListener('click', function () {
        state.hiLoOpen = !state.hiLoOpen;
        if (state.hiLoOpen && state.viewMode !== 'teacher') setViewMode('teacher');
        renderHiLoDrawer();
      });
    }
    if ($('pw-print-cert')) {
      $('pw-print-cert').addEventListener('click', function () {
        renderPrintableCertificate(engine.buildMilestoneCertificate(profile, profile.currentStep));
      });
    }
    if ($('pw-print-family')) {
      $('pw-print-family').addEventListener('click', function () {
        renderPrintableFamilyNote(engine.buildFamilyProgressNote(profile, profile.homeLanguage));
      });
    }

    // Idle-aware weekly active timer (ticks every 5s; pauses automatically after 45s idle or hidden tab)
    if (typeof window.setInterval === 'function' && typeof engine.recordActiveSeconds === 'function') {
      window.setInterval(function () {
        if (document.hidden || (!narration && state.mode === 'practice')) return;
        if (Date.now() - state.lastActivityTs > 45000 || (state.kioskRoster.length && !state.kioskActiveCode)) return;
        engine.recordActiveSeconds(profile, 5);
        updateUsageStrip();
      }, 5000);
    }
    if ($('pw-start-placement')) $('pw-start-placement').addEventListener('click', startPlacement);
    if ($('pw-jump-step')) {
      var stepButton = $('pw-jump-step');
      stepButton.parentNode.insertBefore(firstTaskPicker($('pw-step-select'), 'pw-first-task'), stepButton);
      $('pw-jump-step').addEventListener('click', function () {
        var sel = $('pw-step-select');
        var step = sel ? Number(sel.value) : 1;
        jumpToStep(step, false, $('pw-first-task').value);
      });
    }
    if ($('pw-import-file')) {
      $('pw-import-file').addEventListener('change', function (e) {
        if (e.target.files && e.target.files[0]) handleImportedFile(e.target.files[0]);
        e.target.value = '';
      });
    }
    if ($('pw-download-window') && builder) {
      $('pw-download-window').addEventListener('click', async function () {
        var button = $('pw-download-window');
        var check = $('pw-window-audio');
        var status = $('pw-export-status');
        if (button.disabled || (state.kioskRoster.length && !state.kioskActiveCode)) return;
        var view = learnerView;
        var owner = profile;
        var code = owner.learnerCode;
        var step = owner.currentStep;
        var includeAudio = !!(check && check.checked);
        var steps = builder.computeWindowSteps(step, 1, maxStepNum);
        var label = 'Steps ' + steps[0] + ' to ' + steps[steps.length - 1];
        var audio = {}, practice = {};
        var allRecorded = steps.every(hasQuestionAudio);
        button.disabled = true;
        if (check) check.disabled = true;
        if (status) status.textContent = includeAudio ? 'Preparing recorded reading activities for ' + label + '…' : 'Preparing ' + label + '…';
        try {
          var loads = [];
          if (includeAudio) {
            loads = steps.map(function (s) {
              return loadCheckAudio(s).then(function (recordings) { if (recordings) audio[s] = recordings; });
            });
            // Requests in the same four-book group share one in-flight load.
            steps.forEach(function (s) {
              loads.push(loadBookAudio(s));
              if (hasQuestionAudio(s)) loads.push(loadPracticeAudio(s).then(function (recordings) {
                if (!recordings) throw Error('The lesson audio did not load.');
                practice[s] = recordings;
              }));
            });
            if (steps[0] <= 2) loads.push(loadPictureAudio());
          }
          loads.push(ensureOptionalScript('word_sounds_take_home_loader.js'));
          await Promise.all(loads);
          if (view !== learnerView) return;
          if (owner !== profile || code !== profile.learnerCode || step !== profile.currentStep ||
              (state.kioskRoster.length && !state.kioskActiveCode)) {
            if (status && status.textContent.indexOf('Preparing') === 0) status.textContent = 'Reader or step changed. Make a new packet for the current reader.';
            return;
          }
          var html = builder.buildOfflineWindowHtml({
            learnerCode: code, currentStep: step, radius: 1, schoolMode: profile.schoolMode,
            skin: profile.skin, zenMode: state.zenMode, untimedMode: profile.untimedMode,
            checkAudio: audio, requireCheckAudio: includeAudio,
            bookAudio: includeAudio && root.AlloPathwayBookAudio,
            pictureAudio: includeAudio && root.AlloPathwayPictureAudio,
            practiceAudio: practice, requirePracticeAudio: includeAudio && allRecorded,
            requireActivityAudio: includeAudio
          });
          var fname = 'guided-pathway-' + safeFileStem(code) + '-steps-' + steps[0] + '-to-' + steps[steps.length - 1] + '.html';
          if (!downloadBlob(fname, html, 'text/html;charset=utf-8')) {
            if (status) status.textContent = 'The download could not start. Check your browser’s download settings and try again.';
            return;
          }
          if (status) status.textContent = 'Download started for ' + label + (includeAudio ? (allRecorded ? ' with recorded questions, mini-books and Story Checks' : ' with mini-books and Story Checks') +
            (steps[0] <= 2 ? ' plus picture activities.' : '.') : ' without recordings.');
        } catch (_) {
          if (status && view === learnerView && owner === profile) status.textContent = includeAudio ?
            'Could not prepare all the recordings. Try again or clear the recording option for a smaller file.' :
            'The packet could not be prepared. Try again in this browser.';
        } finally {
          if (view === learnerView) {
            button.disabled = false;
            if (check) check.disabled = false;
          }
        }
      });
    }

    function canExport(result) {
      if (result.items.length) return true;
      if ($('pw-export-status')) $('pw-export-status').textContent = profile.writingDrafts.length ? 'Save your draft for review to include it in results. You can also save a backpack.' : 'Answer a question before saving results. You can save a backpack at any time.';
      return false;
    }

    function saveReturn(result, name, text, type) {
      if (!canExport(result)) return;
      if (!downloadBlob(name, text, type)) {
        if ($('pw-export-status')) $('pw-export-status').textContent = 'The download did not start. Try again or save your backpack.';
        return;
      }
      engine.markReturned(profile, result);
      persistIfEnabled();
      if ($('pw-export-status')) $('pw-export-status').textContent = 'Download started for ' + name + '.' + (profile.returnSequence > result.returnSequence
        ? ' Download again to include your newer work in a separate file.' : ' New answers will go in a separate return.');
    }

    if ($('pw-export-csv')) {
      $('pw-export-csv').addEventListener('click', async function () {
        if (state.csvExport) return;
        var owner = profile;
        var result = resultForFile();
        if (!canExport(result)) return;
        var status = $('pw-export-status');
        state.csvExport = result;
        try {
          var loader = root.AlloWordSoundsTakeHome;
          if (!loader) {
            if (status) status.textContent = 'Loading CSV export tools…';
            loader = await ensureOptionalScript('word_sounds_take_home_loader.js');
          }
          if (state.csvExport !== result || profile !== owner || owner.resultWindow.id !== result.sessionId) return;
          if (!loader || !loader.resultsCsv || !loader.sha256) throw new Error('CSV unavailable');
          var table = loader.resultsCsv(result);
          var text = table.text({ method: 'sha256', value: loader.sha256(table.basis).hex });
          saveReturn(result, 'pathway-results-' + safeFileStem(owner.learnerCode) + '.csv', text, 'text/csv;charset=utf-8');
        } catch (_) {
          if (state.csvExport === result && status) status.textContent = 'CSV tools are unavailable. Try again or save JSON instead.';
        } finally {
          if (state.csvExport === result) state.csvExport = null;
        }
      });
    }
    if ($('pw-export-json')) {
      $('pw-export-json').addEventListener('click', function () {
        var resObj = resultForFile();
        var fname = 'pathway-results-' + safeFileStem(profile.learnerCode) + '.json';
        saveReturn(resObj, fname, JSON.stringify(resObj, null, 2), 'application/json');
      });
    }
    function resultForFile() {
      var pending = state.mailbox.pending;
      // A backup of an unconfirmed return needs the same session ID and items.
      // Once saved, a second export can pick up work done during the retry.
      if (pending && !profile.resultWindow.closed && pending.sessionId === profile.resultWindow.id) return pending;
      return engine.buildTakeHomeResult(profile, { mode: state.mailbox.config && state.mailbox.config.mode });
    }

    if ($('pw-send-results')) {
      $('pw-send-results').addEventListener('click', async function () {
        var view = learnerView;
        var owner = profile;
        var result = resultForFile();
        if (!canExport(result)) return;
        var fname = 'pathway-results-' + safeFileStem(owner.learnerCode) + '.json';
        var content = JSON.stringify(result, null, 2);
        var button = this;
        button.disabled = true;
        try {
          await getMailboxLiteApi().openResultsTab(fname, content);
          engine.markReturned(owner, result);
          if (owner === profile) {
            persistIfEnabled();
            if (view === learnerView && $('pw-export-status')) $('pw-export-status').textContent = 'Sent your file to Add up results in another tab.' +
              (owner.returnSequence > result.returnSequence ? ' Open the next part to include the rest of your work.' : '');
          } else if (state.kioskRoster.length) saveKioskSession();
        } catch (_) {
          if (view === learnerView && owner === profile && owner.resultWindow.id === result.sessionId) saveReturn(result, fname, content, 'application/json');
        } finally {
          button.disabled = false;
        }
      });
    }
    if ($('pw-export-backpack')) {
      $('pw-export-backpack').addEventListener('click', exportStudentBackpack);
    }
    if ($('pw-print-current-builder')) {
      $('pw-print-current-builder').addEventListener('click', function () {
        renderSkillBuilderSheet(engine.buildSkillBuilderSheet(profile.currentStep));
        var sheet = $('pw-builder-sheet');
        if (sheet && typeof sheet.scrollIntoView === 'function') sheet.scrollIntoView();
      });
    }
    if (rememberBox) {
      rememberBox.addEventListener('change', function () {
        setRememberOnDevice(rememberBox.checked);
      });
    }
    if ($('pw-tab-restore')) $('pw-tab-restore').addEventListener('click', function () {
      if (!tab || !tab.clear()) {
        if ($('pw-export-status')) $('pw-export-status').textContent = 'This tab could not clear its recovery copy. Close the tab before sharing the device.';
        return;
      }
      tabSave = false;
      recoveryNotice();
      if ($('pw-export-status')) $('pw-export-status').textContent = 'Recovery cleared. This page still has your work. Close it before handing over the device.';
    });
    if ($('pw-erase-device')) {
      $('pw-erase-device').addEventListener('click', function () {
        if (forgetReader() && $('pw-export-status')) $('pw-export-status').textContent = 'Erased the saved progress for this reader from this browser.';
      });
    }

    function setMailboxStatus(msg, feedbackKind) {
      var st = $('pw-mailbox-status');
      if (st) st.textContent = msg || '';
      if (msg && (state.zenMode || feedbackKind)) {
        setFeedback(msg, feedbackKind || '');
      }
    }

    function updateMailboxUi() {
      var cfg = state.mailbox.config;
      var sending = state.mailbox.sending;
      var sent = !!(cfg && state.mailbox.sentThrough === profile.returnSequence);
      var ready = !!(cfg && (state.mailbox.pending || profile.returnSequence > 0) &&
        (!state.kioskRoster.length || state.kioskActiveCode));
      var sentLabel = cfg && cfg.mode === 'lite' ? 'Sent to room' : 'Turned in';
      ['pw-mailbox-clear', 'pw-mailbox-apply-manual', 'pw-mailbox-load-link'].forEach(function (id) {
        if ($(id)) $(id).disabled = sending;
      });
      var summary = $('pw-mailbox-summary');
      var clearBtn = $('pw-mailbox-clear');
      var submitBtn = $('pw-mailbox-submit');
      var retryBtn = $('pw-mailbox-retry');
      var zenBtn = $('pw-zen-turnin');

      if (summary) {
        if (cfg) {
          summary.hidden = false;
          summary.textContent = cfg.mode === 'lite'
            ? ('Connected for this tab: Google Mailbox Lite · Room ' + cfg.code)
            : ('Connected for this tab: Full Google Class Mailbox · Pack ' + cfg.packId.slice(0, 14) + '…');
        } else {
          summary.hidden = true;
          summary.textContent = '';
        }
      }
      if (clearBtn) clearBtn.hidden = !cfg;
      if (submitBtn) {
        submitBtn.disabled = !ready || sending || sent;
        submitBtn.textContent = sending
          ? 'Turning in session…'
          : (cfg && cfg.mode === 'lite'
            ? ('Turn in to Mailbox Lite (Room ' + cfg.code + ')')
            : 'Turn in to Class Mailbox');
        if (sent) submitBtn.textContent = sentLabel;
        else if (cfg && !ready) submitBtn.textContent = 'Answer a question to turn in';
      }
      if (retryBtn) {
        retryBtn.hidden = !(cfg && state.mailbox.lastError && !sending);
      }
      if (zenBtn) {
        zenBtn.hidden = !cfg;
        zenBtn.disabled = !ready || sending || sent;
        if (sending) zenBtn.textContent = 'Turning in…';
        else if (state.mailbox.lastError) zenBtn.textContent = 'Retry turn-in';
        else if (sent) zenBtn.textContent = sentLabel + ' ✓';
        else zenBtn.textContent = 'Turn in session';
      }
    }

    function applyMailboxConfig(cfg, sourceLabel) {
      if (state.mailbox.sending) return;
      var epCheck = validateMailboxEndpoint(cfg && cfg.endpoint);
      if (!epCheck.ok) {
        setMailboxStatus(epCheck.error, '');
        return;
      }
      state.mailbox = { config: cfg, sending: false, lastError: '', lastSentAt: 0 };
      deliveryByProfile.set(profile, state.mailbox);
      updateMailboxUi();
      var readyText = cfg.mode === 'lite'
        ? ('Google Mailbox Lite ready (Room ' + cfg.code + ')' + (sourceLabel ? (' from ' + sourceLabel) : '') + '. Press Turn in when ready.')
        : ('Full Google Class Mailbox ready' + (sourceLabel ? (' from ' + sourceLabel) : '') + '. Press Turn in when ready.');
      setMailboxStatus(readyText, 'good');
    }

    async function turnInToMailbox() {
      var box = state.mailbox;
      var cfg = box.config;
      var owner = profile;
      if (!cfg || box.sending || (state.kioskRoster.length && !state.kioskActiveCode)) return;
      var epCheck = validateMailboxEndpoint(cfg.endpoint);
      if (!epCheck.ok) {
        setMailboxStatus(epCheck.error, '');
        return;
      }
      if (!box.pending && box.sentThrough === owner.returnSequence) return;
      function nextResult() {
        return buildPathwayTurnInResult(engine, owner, cfg.mode === 'full' ? { packId: cfg.packId } : { mode: 'lite' });
      }
      var result = box.pending || nextResult();
      if (!result.items.length) {
        setMailboxStatus('Answer a question before turning in this session.', '');
        return;
      }
      box.sending = true;
      box.lastError = '';
      updateMailboxUi();
      var filename = 'pathway-results-' + safeFileStem(owner.learnerCode) + '.json';
      var current = function () { return owner === profile && box === state.mailbox && cfg === box.config; };
      setMailboxStatus(cfg.mode === 'lite' ? 'Sending to Room ' + cfg.code + '…' : 'Sending to Class Mailbox…', '');
      try {
        var api = getMailboxLiteApi();
        if (!api || !api.sendPathwayReturn) throw new Error('Mailbox tools are unavailable.');
        var sent = await root.AlloPathwayReturns.deliver(owner, box, result, {
          current: current, next: nextResult, persist: persistIfEnabled,
          send: function (part) { return api.sendPathwayReturn(box, part, filename); },
          progress: function (part) { setMailboxStatus('Sending part ' + part + ' of your reading work…', ''); }
        });
        result = sent.result;
        var receipt = sent.receipt;
        box.lastSentAt = Date.now();
        if (current()) {
          var msg = cfg.mode === 'lite'
            ? 'Sent to Room ' + cfg.code + '. Keep a copy until your teacher confirms receipt.'
            : 'Class Mailbox confirmed your file (' + receipt.filename + ').';
          if (sent.parts > 1) msg += ' Sent ' + sent.parts + ' parts.';
          if (owner.returnSequence > result.returnSequence) msg += ' More work is ready. Choose Turn in again for the next part.';
          setMailboxStatus(msg, 'good');
        } else if (state.kioskRoster.length) saveKioskSession();
      } catch (err) {
        box.lastError = err && err.message || 'The room could not confirm your return.';
        if (current()) {
          var message = box.lastError + ' Retry or save the results file on this device.';
          if ((err && err.offlineFallback) || /offline|network|fetch|abort/i.test(box.lastError)) {
            var started = downloadBlob(filename, JSON.stringify(box.pending || result, null, 2), 'application/json');
            message = started ? 'Turn-in not confirmed. Offline backup download started. Retry when connected.'
              : 'Turn-in not confirmed. The backup did not download. Keep this tab open and retry.';
          }
          setMailboxStatus(message, '');
        }
      } finally {
        box.sending = false;
        if (current()) updateMailboxUi();
      }
    }

    if ($('pw-mailbox-load-link')) {
      $('pw-mailbox-load-link').addEventListener('click', function () {
        var inp = $('pw-mailbox-link-input');
        var res = parseMailboxConfigFromInput(inp ? inp.value : '');
        if (!res.ok) {
          setMailboxStatus(res.error || 'Could not read that mailbox turn-in link.', '');
          return;
        }
        if (inp) inp.value = '';
        applyMailboxConfig(res.config, 'pasted link');
      });
    }

    if ($('pw-mailbox-clear')) {
      $('pw-mailbox-clear').addEventListener('click', function () {
        if (state.mailbox.sending) return;
        state.mailbox = { config: null, sending: false, lastError: '', lastSentAt: 0 };
        deliveryByProfile.set(profile, state.mailbox);
        updateMailboxUi();
        setMailboxStatus('Cleared mailbox turn-in destination from this tab.', '');
      });
    }

    if ($('pw-mailbox-mode')) {
      $('pw-mailbox-mode').addEventListener('change', function (e) {
        var isFull = String(e.target.value || 'lite') === 'full';
        if ($('pw-mailbox-lite-fields')) $('pw-mailbox-lite-fields').hidden = isFull;
        if ($('pw-mailbox-full-fields')) $('pw-mailbox-full-fields').hidden = !isFull;
      });
    }

    if ($('pw-mailbox-apply-manual')) {
      $('pw-mailbox-apply-manual').addEventListener('click', function () {
        var modeSel = $('pw-mailbox-mode');
        var mode = modeSel ? String(modeSel.value || 'lite') : 'lite';
        var urlVal = $('pw-mailbox-url') ? $('pw-mailbox-url').value.trim() : '';
        var epCheck = validateMailboxEndpoint(urlVal);
        if (!epCheck.ok) {
          setMailboxStatus(epCheck.error, '');
          return;
        }
        if (mode === 'lite') {
          var codeVal = $('pw-mailbox-code') ? $('pw-mailbox-code').value.trim().toUpperCase() : '';
          var keyVal = $('pw-mailbox-key') ? $('pw-mailbox-key').value.trim() : '';
          if (!MAILBOX_ROOM_CODE_RE.test(codeVal)) {
            setMailboxStatus('Enter a 4 to 8 character Mailbox Lite room code.', '');
            return;
          }
          if (!MAILBOX_ROOM_KEY_RE.test(keyVal)) {
            setMailboxStatus('Enter a valid Mailbox Lite room encryption key starting with L1.', '');
            return;
          }
          if ($('pw-mailbox-key')) $('pw-mailbox-key').value = '';
          if ($('pw-mailbox-manual')) $('pw-mailbox-manual').open = false;
          applyMailboxConfig({ mode: 'lite', endpoint: epCheck.url, code: codeVal, roomKey: keyVal }, 'manual details');
          return;
        }
        var packVal = $('pw-mailbox-pack-id') ? $('pw-mailbox-pack-id').value.trim() : '';
        var secVal = $('pw-mailbox-secret') ? $('pw-mailbox-secret').value.trim() : '';
        if (!MAILBOX_PACK_ID_RE.test(packVal)) {
          setMailboxStatus('Enter a valid Class Mailbox Pack ID starting with PK-.', '');
          return;
        }
        if (!MAILBOX_SECRET_RE.test(secVal)) {
          setMailboxStatus('Enter a valid Class Mailbox pack secret.', '');
          return;
        }
        if ($('pw-mailbox-secret')) $('pw-mailbox-secret').value = '';
        if ($('pw-mailbox-manual')) $('pw-mailbox-manual').open = false;
        applyMailboxConfig({ mode: 'full', endpoint: epCheck.url, packId: packVal, secret: secVal, expiresAt: '' }, 'manual details');
      });
    }

    if ($('pw-mailbox-submit')) $('pw-mailbox-submit').addEventListener('click', function () { turnInToMailbox(); });
    if ($('pw-mailbox-retry')) $('pw-mailbox-retry').addEventListener('click', function () { turnInToMailbox(); });
    if ($('pw-zen-turnin')) $('pw-zen-turnin').addEventListener('click', function () { turnInToMailbox(); });
    if ($('pw-zen-soundwall')) {
      $('pw-zen-soundwall').addEventListener('click', function () {
        if ($('pw-open-soundwall')) {
          $('pw-open-soundwall').click();
          $('pw-zen-soundwall').setAttribute('aria-expanded', $('pw-open-soundwall').getAttribute('aria-expanded') || 'false');
        }
      });
    }
    if ($('pw-zen-switch')) {
      $('pw-zen-switch').addEventListener('click', function () {
        if (state.kioskActiveCode) {
          state.kioskProfiles[state.kioskActiveCode.toLowerCase()] = profile;
        }
        saveKioskSession();
        state.kioskActiveCode = '';
        profile = engine.createProfile({ schoolMode: schoolLink || hash.practice !== '1' });
        resetReaderView();
        loadNextPracticeItem({ step: profile.currentStep });
        renderRosterKiosk();
        var firstTile = $('pw-roster-kiosk') && $('pw-roster-kiosk').querySelector('[data-kiosk-code]');
        if (firstTile && typeof firstTile.focus === 'function') {
          try { firstTile.focus(); } catch (_) {}
        }
      });
    }

    if (mailboxBootError) {
      setMailboxStatus(mailboxBootError, '');
    } else if (state.mailbox.config) {
      setMailboxStatus(state.mailbox.config.mode === 'lite'
        ? ('Google Mailbox Lite ready (Room ' + state.mailbox.config.code + '). Press Turn in when ready.')
        : 'Full Google Class Mailbox ready for this tab. Press Turn in when ready.', 'good');
    }

    // ==================== WAVE E: SHARED CHROMEBOOK RESET, #STD= RETEACH RECEIVER & OFFLINE VECTOR SVG QR ====================
    var PW_QR_EC_L = [
      null,
      [7, 1, 19, 0, 0], [10, 1, 34, 0, 0], [15, 1, 55, 0, 0], [20, 1, 80, 0, 0], [26, 1, 108, 0, 0],
      [18, 2, 68, 0, 0], [20, 2, 78, 0, 0], [24, 2, 97, 0, 0], [30, 2, 116, 0, 0], [18, 2, 68, 2, 69],
      [20, 4, 81, 0, 0], [24, 2, 92, 2, 93], [26, 4, 107, 0, 0], [30, 3, 115, 1, 116], [22, 5, 87, 1, 88],
      [24, 5, 98, 1, 99], [28, 1, 107, 5, 108], [30, 5, 120, 1, 121], [28, 3, 113, 4, 114], [28, 3, 107, 5, 108],
    ];
    var PW_QR_ALIGN = [
      null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34],
      [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50], [6, 30, 54], [6, 32, 58], [6, 34, 62],
      [6, 26, 46, 66], [6, 26, 48, 70], [6, 26, 50, 74], [6, 30, 54, 78], [6, 30, 56, 82], [6, 30, 58, 86], [6, 34, 62, 90],
    ];
    var PW_GF_EXP = new Uint8Array(512);
    var PW_GF_LOG = new Uint8Array(256);
    (function () {
      var x = 1;
      for (var i = 0; i < 255; i++) { PW_GF_EXP[i] = x; PW_GF_LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11d; }
      for (var j = 255; j < 512; j++) PW_GF_EXP[j] = PW_GF_EXP[j - 255];
    })();
    function pwGfMul(a, b) { return a && b ? PW_GF_EXP[PW_GF_LOG[a] + PW_GF_LOG[b]] : 0; }
    function pwRsEncode(data, ecLen) {
      var poly = new Uint8Array(ecLen + 1);
      poly[0] = 1;
      for (var i = 0; i < ecLen; i++) {
        var r = PW_GF_EXP[i];
        for (var j = i + 1; j > 0; j--) poly[j] = poly[j] ^ pwGfMul(poly[j - 1], r);
      }
      var rem = new Uint8Array(ecLen);
      for (var d = 0; d < data.length; d++) {
        var f = data[d] ^ rem[0];
        for (var k = 0; k < ecLen - 1; k++) rem[k] = rem[k + 1] ^ pwGfMul(poly[k + 1], f);
        rem[ecLen - 1] = pwGfMul(poly[ecLen], f);
      }
      return rem;
    }
    function pwBchFormat(mask) {
      var data = (1 << 3) | mask, rem = data;
      for (var i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >> 9) * 0x537);
      return ((data << 10) | rem) ^ 0x5412;
    }
    function pwBchVersion(ver) {
      var rem = ver;
      for (var i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >> 11) * 0x1f25);
      return (ver << 12) | rem;
    }
    function pwUtf8Bytes(str) {
      var s = String(str == null ? '' : str);
      if (typeof TextEncoder === 'function') return new TextEncoder().encode(s);
      var out = [];
      for (var i = 0; i < s.length; i++) {
        var c = s.charCodeAt(i);
        if (c < 0x80) out.push(c);
        else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
        else out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
      }
      return new Uint8Array(out);
    }
    function pwEncodeQrMatrix(text) {
      var rawBytes = pwUtf8Bytes(text);
      var ver = 0, dataCap = 0;
      for (var v = 1; v <= 20; v++) {
        var info = PW_QR_EC_L[v];
        var capBytes = info[1] * info[2] + info[3] * info[4];
        var ccBits = v < 10 ? 8 : 16;
        if (4 + ccBits + rawBytes.length * 8 <= capBytes * 8) { ver = v; dataCap = capBytes; break; }
      }
      if (!ver) { ver = 20; dataCap = PW_QR_EC_L[20][1] * PW_QR_EC_L[20][2] + PW_QR_EC_L[20][3] * PW_QR_EC_L[20][4]; rawBytes = rawBytes.subarray(0, dataCap - 4); }
      var bits = [];
      var pushBits = function (val, len) { for (var b = len - 1; b >= 0; b--) bits.push((val >>> b) & 1); };
      pushBits(4, 4);
      pushBits(rawBytes.length, ver < 10 ? 8 : 16);
      for (var bi = 0; bi < rawBytes.length; bi++) pushBits(rawBytes[bi], 8);
      var capBits = dataCap * 8;
      pushBits(0, Math.min(4, capBits - bits.length));
      while (bits.length % 8) bits.push(0);
      var pad = [0xec, 0x11], pi = 0;
      while (bits.length < capBits) { pushBits(pad[pi & 1], 8); pi++; }
      var dataCw = new Uint8Array(dataCap);
      for (var ci = 0; ci < dataCap; ci++) {
        var by = 0;
        for (var bit = 0; bit < 8; bit++) by = (by << 1) | bits[ci * 8 + bit];
        dataCw[ci] = by;
      }
      var ecInfo = PW_QR_EC_L[ver], ecLen = ecInfo[0], blocks = [], ecs = [], off = 0;
      for (var g = 0; g < 2; g++) {
        var bCnt = g === 0 ? ecInfo[1] : ecInfo[3], bLen = g === 0 ? ecInfo[2] : ecInfo[4];
        for (var b = 0; b < bCnt; b++) {
          var blk = dataCw.subarray(off, off + bLen); off += bLen;
          blocks.push(blk); ecs.push(pwRsEncode(blk, ecLen));
        }
      }
      var interleaved = [], maxBlk = Math.max(ecInfo[2], ecInfo[4]);
      for (var r = 0; r < maxBlk; r++) for (var b2 = 0; b2 < blocks.length; b2++) if (r < blocks[b2].length) interleaved.push(blocks[b2][r]);
      for (var e = 0; e < ecLen; e++) for (var b3 = 0; b3 < ecs.length; b3++) interleaved.push(ecs[b3][e]);
      var size = ver * 4 + 17;
      var func = new Uint8Array(size * size), base = new Uint8Array(size * size);
      var setFn = function (x, y, dark) { if (x >= 0 && y >= 0 && x < size && y < size) { func[y * size + x] = 1; base[y * size + x] = dark ? 1 : 0; } };
      var finder = function (cx, cy) {
        for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) {
          var d = Math.max(Math.abs(dx), Math.abs(dy));
          setFn(cx + dx, cy + dy, d !== 2 && d !== 4);
        }
      };
      finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
      var aligns = PW_QR_ALIGN[ver];
      for (var ay = 0; ay < aligns.length; ay++) for (var ax = 0; ax < aligns.length; ax++) {
        if ((ax === 0 && ay === 0) || (ax === 0 && ay === aligns.length - 1) || (ax === aligns.length - 1 && ay === 0)) continue;
        for (var dy2 = -2; dy2 <= 2; dy2++) for (var dx2 = -2; dx2 <= 2; dx2++) setFn(aligns[ax] + dx2, aligns[ay] + dy2, Math.max(Math.abs(dx2), Math.abs(dy2)) !== 1);
      }
      for (var ti = 8; ti < size - 8; ti++) { setFn(ti, 6, (ti & 1) === 0); setFn(6, ti, (ti & 1) === 0); }
      for (var fi = 0; fi <= 8; fi++) { if (fi !== 6) { setFn(8, fi, false); setFn(fi, 8, false); } }
      for (var fi2 = 0; fi2 < 8; fi2++) { setFn(size - 1 - fi2, 8, false); setFn(8, size - 1 - fi2, false); }
      setFn(8, size - 8, true);
      if (ver >= 7) {
        var vBits = pwBchVersion(ver);
        for (var vi = 0; vi < 18; vi++) {
          var darkV = !!((vBits >>> vi) & 1), a2 = size - 11 + (vi % 3), b4 = Math.floor(vi / 3);
          setFn(a2, b4, darkV); setFn(b4, a2, darkV);
        }
      }
      var bitIdx = 0, totalBits = interleaved.length * 8;
      for (var right = size - 1; right >= 1; right -= 2) {
        if (right === 6) right = 5;
        for (var vert = 0; vert < size; vert++) {
          var y = (((right + 1) & 2) === 0) ? (size - 1 - vert) : vert;
          for (var j2 = 0; j2 < 2; j2++) {
            var x = right - j2;
            if (!func[y * size + x] && bitIdx < totalBits) {
              base[y * size + x] = (interleaved[bitIdx >> 3] >>> (7 - (bitIdx & 7))) & 1;
              bitIdx++;
            }
          }
        }
      }
      var bestMask = 0, bestPen = 1e9, bestMod = null;
      for (var m = 0; m < 8; m++) {
        var mod = new Uint8Array(base);
        for (var my = 0; my < size; my++) for (var mx = 0; mx < size; mx++) {
          if (func[my * size + mx]) continue;
          var inv = m === 0 ? ((mx + my) % 2 === 0) : m === 1 ? (my % 2 === 0) : m === 2 ? (mx % 3 === 0) : m === 3 ? ((mx + my) % 3 === 0)
            : m === 4 ? ((Math.floor(my / 2) + Math.floor(mx / 3)) % 2 === 0) : m === 5 ? (((mx * my) % 2) + ((mx * my) % 3) === 0)
            : m === 6 ? ((((mx * my) % 2) + ((mx * my) % 3)) % 2 === 0) : ((((mx + my) % 2) + ((mx * my) % 3)) % 2 === 0);
          if (inv) mod[my * size + mx] ^= 1;
        }
        var fBits = pwBchFormat(m);
        for (var k2 = 0; k2 < 6; k2++) mod[k2 * size + 8] = (fBits >>> k2) & 1;
        mod[7 * size + 8] = (fBits >>> 6) & 1; mod[8 * size + 8] = (fBits >>> 7) & 1; mod[8 * size + 7] = (fBits >>> 8) & 1;
        for (var k3 = 9; k3 < 15; k3++) mod[8 * size + (14 - k3)] = (fBits >>> k3) & 1;
        for (var k4 = 0; k4 < 8; k4++) mod[8 * size + (size - 1 - k4)] = (fBits >>> k4) & 1;
        for (var k5 = 8; k5 < 15; k5++) mod[(size - 15 + k5) * size + 8] = (fBits >>> k5) & 1;
        var pen = 0, darkCnt = 0;
        for (var py = 0; py < size; py++) {
          var rRun = 1, cRun = 1;
          for (var px = 0; px < size; px++) {
            var vRow = mod[py * size + px]; if (vRow) darkCnt++;
            if (px > 0) { if (vRow === mod[py * size + px - 1]) { rRun++; if (rRun === 5) pen += 3; else if (rRun > 5) pen++; } else rRun = 1; }
            if (px > 0) { if (mod[px * size + py] === mod[(px - 1) * size + py]) { cRun++; if (cRun === 5) pen += 3; else if (cRun > 5) pen++; } else cRun = 1; }
            if (px > 0 && py > 0 && vRow === mod[py * size + px - 1] && vRow === mod[(py - 1) * size + px] && vRow === mod[(py - 1) * size + px - 1]) pen += 3;
          }
        }
        var ratio = Math.abs(Math.round(darkCnt * 100 / (size * size)) - 50);
        pen += Math.floor(ratio / 5) * 10;
        if (pen < bestPen) { bestPen = pen; bestMask = m; bestMod = mod; }
      }
      return { version: ver, size: size, mask: bestMask, modules: bestMod };
    }
    function buildPwQrSvg(text, ariaLabel) {
      var NS = 'http://www.w3.org/2000/svg';
      var qr = pwEncodeQrMatrix(text);
      var qz = 4;
      var total = qr.size + qz * 2;
      var svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '0 0 ' + total + ' ' + total);
      svg.setAttribute('role', 'img');
      svg.setAttribute('focusable', 'false');
      svg.setAttribute('aria-label', ariaLabel || 'Offline vector QR code for Guided Reading Pathway');
      svg.setAttribute('shape-rendering', 'crispEdges');
      svg.setAttribute('class', 'pw-assign-qr-svg');
      svg.setAttribute('data-qr-version', String(qr.version));
      svg.setAttribute('data-qr-size', String(qr.size));
      var bg = document.createElementNS(NS, 'rect');
      bg.setAttribute('x', '0');
      bg.setAttribute('y', '0');
      bg.setAttribute('width', String(total));
      bg.setAttribute('height', String(total));
      bg.setAttribute('fill', '#ffffff');
      svg.appendChild(bg);
      var parts = [];
      for (var y = 0; y < qr.size; y++) {
        var x = 0;
        while (x < qr.size) {
          if (!qr.modules[y * qr.size + x]) { x++; continue; }
          var run = 1;
          while (x + run < qr.size && qr.modules[y * qr.size + x + run]) run++;
          parts.push('M' + (x + qz) + ' ' + (y + qz) + 'h' + run + 'v1h-' + run + 'z');
          x += run;
        }
      }
      var pathNode = document.createElementNS(NS, 'path');
      pathNode.setAttribute('d', parts.join(''));
      pathNode.setAttribute('fill', '#000000');
      svg.appendChild(pathNode);
      return svg;
    }

    var PW_STRAND_LABELS = {
      phonological: 'Phonological Awareness',
      phonics: 'Phonics & Word Patterns',
      structural: 'Word Structure & Academic Syntax',
      fluency: 'Fluency & Prosody',
      vocabulary: 'Academic Vocabulary',
      comprehension: 'Reading Comprehension & Evidence',
    };

    function sanitizeReadingStd(raw) {
      return String(raw || '').replace(/[^A-Za-z0-9.\-_ ]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 48);
    }

    function lookupReadingMiniLesson(id) {
      if (!powerUp || !Array.isArray(powerUp.MINI_LESSONS)) return null;
      for (var i = 0; i < powerUp.MINI_LESSONS.length; i++) {
        if (powerUp.MINI_LESSONS[i].id === id) return powerUp.MINI_LESSONS[i];
      }
      return null;
    }

    function mapReadingStandardToTarget(rawCode) {
      var clean = sanitizeReadingStd(rawCode);
      if (!clean) return null;
      var norm = clean.toUpperCase()
        .replace(/^CCSS\.(?:ELA-LITERACY\.|ELA\.)?/, '')
        .replace(/^ELA\./, '')
        .replace(/^STD:/, '')
        .trim();
      var segs = norm.replace(/-/g, '.').split('.').filter(Boolean);
      var prefix = segs[0] || '';
      var hasGrade = segs.length >= 2 && /^(?:K|1[0-2]|[1-9])$/.test(segs[1]);
      var gradeNum = hasGrade ? (segs[1] === 'K' ? 0 : Number(segs[1])) : -1;
      // Handle grade bands like 9-10 or 11-12 (split into two tokens by '-')
      var stdIdx = hasGrade ? 2 : 1;
      if (hasGrade && segs[stdIdx] && /^(?:10|12)$/.test(segs[stdIdx]) && (gradeNum === 9 || gradeNum === 11)) {
        stdIdx += 1;
      }
      var stdNum = segs[stdIdx] || '';
      var subPart = segs[stdIdx + 1] || '';
      var step = 11;
      var strand = 'comprehension';
      var miniLessonId = 'ml_13_main_idea_evidence';

      if (prefix === 'RF') {
        if (stdNum === '2' || gradeNum === 0) {
          step = 1; strand = 'phonological'; miniLessonId = 'ml_01_phonemic_blend_segment';
        } else if (stdNum === '4') {
          step = gradeNum >= 4 ? 9 : 7; strand = 'fluency'; miniLessonId = 'ml_09_fluency_phrasing_prosody';
        } else if (gradeNum === 1) {
          step = 3; strand = 'phonics'; miniLessonId = 'ml_02_short_long_vowels_digraphs';
        } else if (gradeNum === 2) {
          step = 6; strand = 'phonics'; miniLessonId = 'ml_04_silent_e_vowel_teams';
        } else if (gradeNum === 3) {
          step = 9; strand = 'structural'; miniLessonId = 'ml_06_multisyllabic_syllable_types';
        } else if (gradeNum >= 4) {
          step = 10; strand = 'structural'; miniLessonId = 'ml_07_multisyllabic_prefix_suffix';
        } else {
          step = 4; strand = 'phonics'; miniLessonId = 'ml_02_short_long_vowels_digraphs';
        }
      } else if (prefix === 'RL') {
        if (stdNum === '4') {
          step = 12; strand = 'vocabulary'; miniLessonId = 'ml_10_context_clues_tier2';
        } else if (stdNum === '5' || stdNum === '6') {
          step = 14; strand = 'comprehension'; miniLessonId = 'ml_15_author_purpose_counterclaim';
        } else if (stdNum === '7' || stdNum === '9') {
          step = 15; strand = 'comprehension'; miniLessonId = 'ml_16_cross_text_synthesis';
        } else if (stdNum === '2' || stdNum === '3') {
          step = 11; strand = 'comprehension'; miniLessonId = 'ml_13_main_idea_evidence';
        } else {
          step = gradeNum >= 7 ? 13 : 12; strand = 'comprehension'; miniLessonId = 'ml_14_inference_text_clues';
        }
      } else if (prefix === 'RI') {
        if (stdNum === '4') {
          step = 12; strand = 'vocabulary'; miniLessonId = 'ml_10_context_clues_tier2';
        } else if (stdNum === '6' || stdNum === '8') {
          step = 14; strand = 'comprehension'; miniLessonId = 'ml_15_author_purpose_counterclaim';
        } else if (stdNum === '7' || stdNum === '9') {
          step = 15; strand = 'comprehension'; miniLessonId = 'ml_16_cross_text_synthesis';
        } else {
          step = 11; strand = 'comprehension'; miniLessonId = 'ml_13_main_idea_evidence';
        }
      } else if (prefix === 'L') {
        if (stdNum === '4' && subPart === 'B') {
          step = 12; strand = 'structural'; miniLessonId = 'ml_08_latin_greek_roots';
        } else if (stdNum === '4' || stdNum === '5' || stdNum === '6') {
          step = 12; strand = 'vocabulary'; miniLessonId = 'ml_10_context_clues_tier2';
        } else if (gradeNum >= 7) {
          step = 13; strand = 'structural'; miniLessonId = 'ml_12_academic_syntax_clauses';
        } else {
          step = 11; strand = 'structural'; miniLessonId = 'ml_11_complete_clauses_sva';
        }
      } else if (prefix === 'W') {
        if (stdNum === '1') {
          step = 15; strand = 'comprehension'; miniLessonId = 'ml_15_author_purpose_counterclaim';
        } else if (stdNum === '2' || stdNum === '9') {
          step = 13; strand = 'comprehension'; miniLessonId = 'ml_13_main_idea_evidence';
        } else {
          step = 13; strand = 'structural'; miniLessonId = 'ml_12_academic_syntax_clauses';
        }
      }

      step = Math.max(1, Math.min(maxStepNum, step));
      var ml = lookupReadingMiniLesson(miniLessonId);
      return {
        code: clean,
        step: step,
        strand: strand,
        strandLabel: PW_STRAND_LABELS[strand] || 'Reading Practice',
        miniLessonId: miniLessonId,
        miniLessonTitle: ml ? ml.title : 'Targeted 5-Minute Mini-Lesson',
      };
    }

    function renderPwReteachBanner() {
      var banner = $('pw-reteach-banner');
      if (!banner) return;
      var target = state.reteachTarget;
      if (!target || !state.reteachStd) {
        banner.hidden = true;
        banner.removeAttribute('data-reteach-std');
        banner.removeAttribute('data-reteach-strand');
        banner.removeAttribute('data-reteach-lesson');
        banner.removeAttribute('data-reteach-step');
        return;
      }
      banner.hidden = false;
      banner.setAttribute('data-reteach-std', target.code);
      banner.setAttribute('data-reteach-strand', target.strand);
      banner.setAttribute('data-reteach-lesson', target.miniLessonId);
      banner.setAttribute('data-reteach-step', String(target.step));
      if ($('pw-reteach-title')) $('pw-reteach-title').textContent = 'Reteach Mode: ' + target.code;
      if ($('pw-reteach-detail')) {
        $('pw-reteach-detail').textContent = 'Step ' + target.step + ' \u00b7 ' + target.strandLabel + ' \u00b7 Mini-Lesson: ' + target.miniLessonTitle;
      }
    }

    function applyReadingStandardFromCode(rawCode) {
      var target = mapReadingStandardToTarget(rawCode);
      if (!target) return false;
      state.reteachStd = target.code;
      state.reteachTarget = target;
      state.activeMiniLessonId = target.miniLessonId;
      profile.currentStep = target.step;
      if (target.step >= 11) profile.skin = 'cards';
      for (var s = 1; s <= target.step; s += 1) {
        if (profile.milestones[s]) profile.milestones[s].unlocked = true;
      }
      renderPwReteachBanner();
      loadNextPracticeItem({ step: target.step, preferredStrand: target.strand });
      return true;
    }

    function checkReadingStdHash() {
      var currentHash = parseHashParams();
      if (currentHash.std) {
        applyReadingStandardFromCode(currentHash.std);
      }
    }

    function buildPwAssignInfo() {
      var baseUrl = (typeof window !== 'undefined' && window.location && /^https?:/.test(window.location.protocol))
        ? (window.location.origin + window.location.pathname)
        : 'packets-pathway.html';
      var stepNow = stageStep();
      var ms = getMs(stepNow);
      var frag = '#step=' + encodeURIComponent(String(stepNow)) + '&zen=1';
      if (state.reteachStd) frag += '&std=' + encodeURIComponent(state.reteachStd);
      var cfg = state.mailbox && state.mailbox.config;
      var liteApi = getMailboxLiteApi();
      if (cfg && cfg.mode === 'lite' && liteApi && typeof liteApi.buildStudentTurnInUrl === 'function') {
        var liteHref = liteApi.buildStudentTurnInUrl(baseUrl, { endpoint: cfg.endpoint, code: cfg.code, roomKey: cfg.roomKey });
        var mLite = /#lite-turnin=([^&]+)/.exec(liteHref);
        if (mLite) frag += '&lite-turnin=' + mLite[1];
      }
      var url = baseUrl + frag;
      var titleLabel = 'Guided Reading Pathway \u2014 Step ' + stepNow + (ms && ms.name ? (' (' + ms.name + ')') : '') + (state.reteachStd ? (' \u00b7 ' + state.reteachStd) : '');
      var blurb = [
        titleLabel,
        '1. Open this link or scan the board QR code: ' + url,
        '2. Enter your class code name and work through your reading practice step.',
        '3. Press Save or Turn in when finished (no account required).',
      ].join('\n');
      return { url: url, titleLabel: titleLabel, blurb: blurb };
    }

    function setPwAssignFullscreen(on) {
      var modal = $('pw-assign-modal');
      var btn = $('pw-assign-fullscreen-qr');
      if (!modal) return;
      var next = !!on;
      modal.classList.toggle('is-qr-fullscreen', next);
      modal.setAttribute('data-fullscreen', next ? 'true' : 'false');
      if (btn) {
        btn.setAttribute('aria-pressed', next ? 'true' : 'false');
        btn.textContent = next ? 'Exit Fullscreen QR' : 'Fullscreen Board QR Code';
      }
      if (next && typeof modal.requestFullscreen === 'function') {
        try { modal.requestFullscreen().catch(function () {}); } catch (_) {}
      } else if (!next && document.fullscreenElement === modal && typeof document.exitFullscreen === 'function') {
        try { document.exitFullscreen().catch(function () {}); } catch (_) {}
      }
    }

    function openPwAssignModal() {
      var modal = $('pw-assign-modal');
      if (!modal) return;
      var info = buildPwAssignInfo();
      var host = $('pw-assign-qr-host');
      if (host) {
        clear(host);
        host.appendChild(buildPwQrSvg(info.url, 'QR code for ' + info.titleLabel));
      }
      if ($('pw-assign-qr-caption')) $('pw-assign-qr-caption').textContent = info.titleLabel;
      if ($('pw-assign-url-preview')) $('pw-assign-url-preview').value = info.url;
      if ($('pw-assign-blurb-preview')) $('pw-assign-blurb-preview').value = info.blurb;
      if ($('pw-assign-status')) $('pw-assign-status').textContent = '';
      setPwAssignFullscreen(false);
      modal.hidden = false;
      if ($('pw-assign-close') && typeof $('pw-assign-close').focus === 'function') {
        try { $('pw-assign-close').focus(); } catch (_) {}
      }
    }

    function closePwAssignModal() {
      var modal = $('pw-assign-modal');
      if (!modal || modal.hidden) return;
      setPwAssignFullscreen(false);
      modal.hidden = true;
      if ($('pw-assign-qr-btn') && typeof $('pw-assign-qr-btn').focus === 'function') {
        try { $('pw-assign-qr-btn').focus(); } catch (_) {}
      }
    }

    function copyPwAssignText(text, okMsg) {
      if (navigator && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(text).then(function () {
          if ($('pw-assign-status')) $('pw-assign-status').textContent = okMsg;
        }, function () {
          if ($('pw-assign-status')) $('pw-assign-status').textContent = 'Ready to copy from the box above.';
        });
      } else if ($('pw-assign-status')) {
        $('pw-assign-status').textContent = okMsg + ' (Select and copy from the box above if clipboard is unavailable.)';
      }
    }

    function resetForNextStudent() {
      stopNarration();
      releaseOral();
      if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') {
        try { window.speechSynthesis.cancel(); } catch (_) {}
      }
      var audioNodes = document.querySelectorAll ? document.querySelectorAll('audio') : [];
      for (var ai = 0; ai < audioNodes.length; ai++) {
        try { if (typeof audioNodes[ai].pause === 'function') audioNodes[ai].pause(); } catch (_) {}
      }
      if (tab && !tab.clear()) {
        var warning = 'Could not clear the reading recovery copy. Save your backpack and close this tab before sharing the device.';
        setFeedback(warning, '');
        if ($('pw-reset-status')) $('pw-reset-status').textContent = warning;
        return;
      }
      tabSave = false;
      recoveryNotice();
      closePwAssignModal();
      var keepStep = profile.currentStep || 1;
      profilesHere = Object.create(null);
      state.kioskActiveCode = '';
      state.miniLessonsOpen = false;
      state.hiLoOpen = false;
      state.soundWallOpen = false;
      state.studentDrawerOpen = false;
      state.studentBackpackStatus = '';
      state.placementSession = null;
      state.capstoneState = null;
      state.branchState = null;
      state.tactileDraft = null;
      state.activeItem = null;
      state.mode = 'practice';
      profile = profileFor('', true);
      profile.currentStep = keepStep;
      for (var s = 1; s <= keepStep; s += 1) {
        if (profile.milestones[s]) profile.milestones[s].unlocked = true;
      }
      state.viewMode = 'student';
      resetReaderView();
      setViewMode('student');
      if (state.zenMode) setZenMode(false);
      renderMiniLessonsDrawer();
      renderSoundWallDrawer();
      renderHiLoDrawer();
      renderStudentDrawer();
      loadNextPracticeItem({ step: profile.currentStep, preferredStrand: state.reteachTarget ? state.reteachTarget.strand : undefined });
      var cleared = state.kioskRoster.length || root.AlloPathwayReturns.setFreshStart(true);
      var msg = cleared ? 'Screen cleared for the next student. Ready in Student Practice mode.'
        : 'Screen cleared, but refreshing may reopen saved work. Close this tab before sharing the device.';
      setFeedback(msg, cleared ? 'good' : '');
      if ($('pw-reset-status')) $('pw-reset-status').textContent = msg;
    }

    if ($('pw-next-student-btn')) $('pw-next-student-btn').addEventListener('click', resetForNextStudent);
    if ($('pw-reteach-dismiss')) {
      $('pw-reteach-dismiss').addEventListener('click', function () {
        state.reteachStd = '';
        state.reteachTarget = null;
        renderPwReteachBanner();
      });
    }
    if ($('pw-reteach-open-lesson')) {
      $('pw-reteach-open-lesson').addEventListener('click', function () {
        setViewMode('teacher');
        state.miniLessonsOpen = true;
        state.miniLessonsFilter = 'all';
        if (state.reteachTarget && state.reteachTarget.miniLessonId) {
          state.activeMiniLessonId = state.reteachTarget.miniLessonId;
        }
        renderMiniLessonsDrawer();
        var dr = $('pw-minilessons-drawer');
        if (dr && typeof dr.scrollIntoView === 'function') {
          try { dr.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (_) {}
        }
      });
    }
    if ($('pw-assign-qr-btn')) $('pw-assign-qr-btn').addEventListener('click', openPwAssignModal);
    if ($('pw-assign-close')) $('pw-assign-close').addEventListener('click', closePwAssignModal);
    if ($('pw-assign-modal')) {
      $('pw-assign-modal').addEventListener('click', function (ev) {
        if (ev.target === $('pw-assign-modal')) closePwAssignModal();
      });
    }
    if ($('pw-assign-copy-link')) {
      $('pw-assign-copy-link').addEventListener('click', function () {
        var info = buildPwAssignInfo();
        copyPwAssignText(info.url, 'Copied student practice link.');
      });
    }
    if ($('pw-assign-fullscreen-qr')) {
      $('pw-assign-fullscreen-qr').addEventListener('click', function () {
        var modal = $('pw-assign-modal');
        setPwAssignFullscreen(!(modal && modal.classList.contains('is-qr-fullscreen')));
      });
    }
    if ($('pw-assign-copy-classroom')) {
      $('pw-assign-copy-classroom').addEventListener('click', function () {
        var info = buildPwAssignInfo();
        copyPwAssignText(info.blurb, 'Copied Google Classroom assignment blurb.');
      });
    }
    document.addEventListener('keydown', function (ev) {
      var modal = $('pw-assign-modal');
      if (ev.key === 'Escape' && modal && !modal.hidden) {
        ev.preventDefault();
        if (modal.classList.contains('is-qr-fullscreen')) setPwAssignFullscreen(false);
        else closePwAssignModal();
      }
    });
    window.addEventListener('hashchange', checkReadingStdHash);

    setViewMode(state.viewMode);
    populateStepSelect();
    renderRosterKiosk();
    if (hash.std) {
      applyReadingStandardFromCode(hash.std);
    } else if (!state.kioskRoster.length && !profile.placement && (hash.step === 'place' || hash.placement === '1')) {
      startPlacement();
    } else {
      loadNextPracticeItem({ step: profile.currentStep });
    }
    if (hash.book === '1' && !state.kioskRoster.length) startMiniBook(profile.currentStep);
    updateMailboxUi();
    applyPendingHubOverrides();
    if (returnedSheet) {
      var sheet = engine.returnedSkillSheet(Number(hash.step), hash.task, hash.skill, state.extraItems);
      if (sheet) renderSkillBuilderSheet(sheet);
      else {
        var host = $('pw-builder-sheet');
        clear(host);
        host.hidden = false;
        host.appendChild(el('h2', '', 'Check the original skill with the teacher'));
        host.appendChild(el('p', '', 'This version could not match the activity to a single lesson. Open the original packet and confirm the skill before choosing new work.'));
      }
      focusReadingHeading('pw-builder-sheet');
    } else if (hash.builder === '1') {
      renderSkillBuilderSheet(engine.buildSkillBuilderSheet(profile.currentStep));
    } else if (hash.print === 'cert') {
      renderPrintableCertificate(engine.buildMilestoneCertificate(profile, profile.currentStep), hash.lang || profile.homeLanguage);
    } else if (hash.print === 'family') {
      renderPrintableFamilyNote(engine.buildFamilyProgressNote(profile, profile.homeLanguage));
    }
    if (hash.minilesson) {
      setViewMode('teacher');
      state.miniLessonsOpen = true;
      state.miniLessonsFilter = hash.minilesson === '1' ? 'all' : 'all';
      if (hash.minilesson !== '1') {
        state.activeMiniLessonId = String(hash.minilesson);
      } else if (powerUp && typeof powerUp.matchMiniLessonsForProfile === 'function') {
        var bootMatched = powerUp.matchMiniLessonsForProfile(profile);
        if (bootMatched && bootMatched[0] && bootMatched[0].lesson) {
          state.activeMiniLessonId = bootMatched[0].lesson.id;
        }
      }
      renderMiniLessonsDrawer();
    }
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  }
}(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this)));
