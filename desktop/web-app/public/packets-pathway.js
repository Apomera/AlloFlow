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
    var oralList = (profile && Array.isArray(profile.oralChecks)) ? profile.oralChecks : [];
    var latestOral = oralList.length ? oralList[oralList.length - 1] : null;
    res.pathwaySummary = {
      currentStep: step,
      masteredSteps: masteredSteps,
      activeMinutes: profile ? Number(profile.activeMinutes || Math.round((Number(profile.activeSeconds) || 0) / 60)) : 0,
      weeklyMinutes: usage ? usage.weeklyMinutes : 0,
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
      setTimeout(function () { try { URL.revokeObjectURL(revokeUrl); } catch (_) {} }, 2500);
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
    if (!bank || !engine) return;
    initialized = true;

    var hash = parseHashParams();
    var rememberBox = $('pw-remember-device');
    var rememberOn = false;
    var profilesHere = Object.create(null);
    var deliveryByProfile = new WeakMap();
    var assignedCode = String(hash.student || '').trim().slice(0, 40);
    var storageSlot = engine.STORAGE_KEY;

    function profileFor(code) {
      var wanted = String(code || '').trim().slice(0, 40);
      var loadedProfile = null;
      rememberOn = false;
      storageSlot = engine.STORAGE_KEY;
      try {
        var storage = window.localStorage;
        if (!hash.roster && storage) {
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
      return profilesHere[wanted] || loadedProfile || engine.createProfile({ learnerCode: wanted || 'Reader1' });
    }
    var profile = profileFor(hash.roster ? '' : assignedCode);

    // Apply URL hash deep-link overrides (e.g. #from=cat&step=5&student=RiverFox4&skin=cards&roster=...)
    var powerUp = root.AlloReadingPathwayPowerUp || null;
    var allMilestones = (typeof engine.getAllMilestones === 'function') ? engine.getAllMilestones(bank) : bank.MILESTONES;
    var maxStepNum = allMilestones.length || 10;
    function getMs(s) {
      return (typeof engine.getMilestoneAny === 'function') ? engine.getMilestoneAny(bank, s) : bank.getMilestone(s);
    }

    if (hash.skin === 'cards' || hash.skin === 'cottage') profile.skin = hash.skin;
    if (hash.step) {
      var hashStep = Math.max(1, Math.min(maxStepNum, Math.round(Number(hash.step) || 1)));
      profile.currentStep = hashStep;
      if (hashStep >= 11 && !hash.skin) profile.skin = 'cards';
      for (var hs = 1; hs <= hashStep; hs += 1) {
        if (profile.milestones[hs]) profile.milestones[hs].unlocked = true;
      }
    }

    var kioskRoster = [];
    if (hash.roster) {
      String(hash.roster).split(',').slice(0, 40).forEach(function (entry) {
        var parts = entry.split(':');
        var code = String(parts[0] || '').trim().slice(0, 40);
        var stp = Math.max(1, Math.min(maxStepNum, Math.round(Number(parts[1]) || 1)));
        if (code && !kioskRoster.some(function (r) { return r.code.toLowerCase() === code.toLowerCase(); })) kioskRoster.push({ code: code, step: stp });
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
      naturalVoice: Boolean(profile.naturalVoice || hash.voice === 'af_heart_fast' || hash.voice === 'heart_fast'),
      audioFirstK1: profile.currentStep <= 2,
      slowPace: Boolean(profile.slowPace),
      quietChimes: false,
      zenMode: Boolean(hash.student || hash.zen === '1' || kioskRoster.length > 0),
      celebration: null,
      warmUpState: null,
      speakSeqTimer: null,
      kioskRoster: kioskRoster,
      kioskProfiles: Object.create(null),
      kioskActiveCode: '',
      kioskRestoredCount: 0,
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
    var stationEntry = kioskRoster.length && root.AlloPathwayReturns ? root.AlloPathwayReturns.stationEntry(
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
        ['step', 'student', 'skin', 'zen', 'from', 'builder', 'print', 'voice', 'roster'].forEach(function (keepKey) {
          if (hash[keepKey]) cleanParts.push(keepKey + '=' + encodeURIComponent(hash[keepKey]));
        });
        var cleanUrl = window.location.pathname + window.location.search + (cleanParts.length ? ('#' + cleanParts.join('&')) : '');
        window.history.replaceState(stationEntry, '', cleanUrl);
      } catch (_) {}
    }
    var currentStoryPanel = null;
    var cachedWlBuckets = null;

    function rebuildExtraItems(catPoolJson) {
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
    }

    rebuildExtraItems(null);

    function markUserActive() {
      state.lastActivityTs = Date.now();
    }

    function getPendingSyncCount() {
      if (!syncClient || !syncClient.isConfigured()) return 0;
      try {
        var raw = window.localStorage && window.localStorage.getItem('alloflow-district-sync-queue/1');
        if (!raw) return 0;
        var arr = JSON.parse(raw);
        return Array.isArray(arr) ? arr.length : 0;
      } catch (_) {
        return 0;
      }
    }

    function updateUsageStrip() {
      var textEl = $('pw-usage-text');
      if (!textEl || typeof engine.getWeeklyUsage !== 'function') return;
      var u = engine.getWeeklyUsage(profile);
      var statusNote = u.met ? 'Weekly goal met!' : (u.remainingMinutes + ' min left this week');
      var qCount = getPendingSyncCount();
      var syncNote = qCount > 0 ? (' · ' + qCount + (qCount === 1 ? ' session queued for Wi-Fi' : ' sessions queued for Wi-Fi')) : '';
      textEl.textContent = 'Weekly active time: ' + u.weeklyMinutes + ' of ' + u.goalMin + ' min (' + statusNote + ' · pauses when idle' + syncNote + ')';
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
              Promise.resolve(syncClient.flushQueue()).then(function (res) {
                updateUsageStrip();
                var left = getPendingSyncCount();
                if (left === 0) {
                  setFeedback('Synced queued sessions to your district hub.', 'good');
                } else if (res && res.error && /Apps Script|HTML|\/exec/i.test(res.error)) {
                  setFeedback(res.error + ' (' + left + ' session(s) remain queued on this device.)', 'pivot');
                } else {
                  setFeedback('Still offline — ' + left + ' session(s) remain queued on this device.', '');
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

    function renderBilingualNote() {
      var note = $('pw-bilingual-note');
      if (!note) return;
      var lang = profile.homeLanguage || 'en';
      if (lang === 'en' || !bilingual || !bilingual.CHECK_INTROS || !bilingual.CHECK_INTROS[lang]) {
        note.hidden = true;
        note.textContent = '';
        return;
      }
      note.hidden = false;
      note.textContent = bilingual.CHECK_INTROS[lang];
    }

    function populateLanguageSelect() {
      var sel = $('pw-home-lang');
      if (!sel || !bilingual) return;
      clear(sel);
      sel.appendChild(el('option', '', 'English')).value = 'en';
      var langs = Array.isArray(bilingual.SUPPORTED_LANGUAGES) ? bilingual.SUPPORTED_LANGUAGES : [];
      var labels = bilingual.LANGUAGES || {};
      langs.forEach(function (code) {
        var meta = labels[code];
        var label = meta && (meta.nativeName || meta.name) ? ((meta.name || code) + (meta.nativeName ? (' (' + meta.nativeName + ')') : '')) : code.toUpperCase();
        var opt = el('option', '', label);
        opt.value = code;
        if (profile.homeLanguage === code) opt.selected = true;
        sel.appendChild(opt);
      });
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
      var intro = cs.practice ? 'You already tried this story today. This round is practice.' :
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
      if (result.practice) message += ' Your first result is saved. Come back another day for a new check.';
      else if (passed) message += ' Step ' + cap.step + ' Story badge earned!';
      else message += ' Reread and look for a clue about this question. ' + cs.answers.find(function (a) { return !a.correct; }).prompt;
      if (profile.currentStep !== cap.step) {
        if (profile.currentStep >= 11) profile.skin = 'cards';
        message += ' You unlocked Step ' + profile.currentStep + '.';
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
    function loadPhonemeBank() {
      if (phonemeBankPromise) return phonemeBankPromise;
      if (typeof fetch !== 'function' || (window.location && window.location.protocol === 'file:')) {
        phonemeBankPromise = Promise.resolve(null);
        return phonemeBankPromise;
      }
      phonemeBankPromise = fetch('audio_bank/phonemes.json')
        .then(function (r) { return r && r.ok ? r.json() : null; })
        .catch(function () { return null; });
      return phonemeBankPromise;
    }
    function loadLetterBank() {
      if (letterBankPromise) return letterBankPromise;
      if (typeof fetch !== 'function' || (window.location && window.location.protocol === 'file:')) {
        letterBankPromise = Promise.resolve(null);
        return letterBankPromise;
      }
      letterBankPromise = fetch('audio_bank/letters.json')
        .then(function (r) { return r && r.ok ? r.json() : null; })
        .catch(function () { return null; });
      return letterBankPromise;
    }
    function playRecording(uri, fallbackText, ticket, finished, fallbackFinished) {
      if (ticket !== audioTicket) return false;
      var failed = false;
      function fallback(err) {
        if (failed || ticket !== audioTicket) return false;
        failed = true;
        if (err && err.name === 'NotAllowedError') {
          clearSpeakingHighlights();
          if (speech && speech.notice) speech.notice('Tap the listen button to start audio.');
          return false;
        }
        return speakText(fallbackText, afterFallback);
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
          if (finished) finished();
        };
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
        return playRecording(bank && bank[k], fallbackWord || k, ticket, finished);
      });
    }
    function playLetterClip(key, finished) {
      var k = String(key || '').toLowerCase().trim();
      if (!k) return Promise.resolve(false);
      stopAudio();
      var ticket = audioTicket;
      return loadLetterBank().then(function (bank) {
        return playRecording(bank && bank[k], 'letter ' + k, ticket, finished);
      });
    }

    // Layered local spoken read-aloud:
    // 1. Pre-recorded local word clips from word_audio_shards/index.json ('self' only, lazy cached).
    // 2. On-device browser speechSynthesis for full prompt sentences, choices, hints, and micro-lessons.
    var audioIndexPromise = null;
    var shardCache = Object.create(null);
    var activeAudioEl = null;
    var audioTicket = 0;
    var bookHighlightTimer = null;
    var bookBankLoads = Object.create(null);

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

    function loadPictureAudio() {
      return loadAudioScript('pictures', 'packets_pathway_picture_audio.js', function () {
        return root.AlloPathwayPictureAudio;
      });
    }

    function playPictureAudio(group, entries, finished) {
      stopAudio();
      var ticket = audioTicket;
      var order = Array.isArray(entries) ? entries.slice() : [entries];
      return loadPictureAudio().then(function (bank) {
        function next() {
          if (ticket !== audioTicket || !order.length) return false;
          var phrase = order.shift();
          var uri = bank && bank[group] && bank[group][phrase];
          var done = order.length ? function () { afterSpeech(next); } : finished;
          // Ordinary speech is only the fallback for missing or damaged recordings.
          // A phoneme uses the existing recorded sound bank even on fallback.
          if (!uri && group === 'sounds') return playPhonemeClip(phrase, phrase, done);
          if (!uri && group === 'words') return playWordClip(phrase, '', done);
          if (!uri) return speakText([phrase].concat(order).join(' '), finished);
          return playRecording(uri, [phrase].concat(order).join(' '), ticket, done, finished);
        }
        return next();
      });
    }

    function readPictureRound(it, phase) {
      var lesson = it.microLesson;
      var lines = phase === 'micro_lesson' ? [it.guidedHint, lesson.checkPrompt]
        : phase === 'guided' ? [it.prompt, it.guidedHint] : [it.prompt];
      var answers = phase === 'micro_lesson' ? lesson.checkChoices
        : phase === 'guided' ? it.guidedPictureChoices : it.pictureChoices;
      playPictureAudio('lines', lines, function () {
        if (state.audioFirstK1) afterSpeech(function () { speakChoicesWithHighlight(answers); });
        else clearSpeakingHighlights();
      });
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

    var activePlaybackToken = 0;
    var PATHWAY_AUDIO_SHARDS = {
      core_rules: 'packets_pathway_audio_shards/core_rules.js',
      powerup_rules: 'packets_pathway_audio_shards/powerup_rules.js',
      minibooks: 'packets_pathway_audio_shards/minibooks.js',
      dictation_soundwall: 'packets_pathway_audio_shards/dictation_soundwall.js',
    };
    var pathwayShardPromises = Object.create(null);

    function ensurePathwayAudioShard(shardName) {
      var rel = PATHWAY_AUDIO_SHARDS[shardName];
      if (!rel) return Promise.resolve(false);
      if (root.AlloPathwayAudio && root.AlloPathwayAudio.loadedShards && root.AlloPathwayAudio.loadedShards[shardName]) {
        return Promise.resolve(true);
      }
      if (pathwayShardPromises[shardName]) return pathwayShardPromises[shardName];
      var host = typeof document !== 'undefined' ? (document.head || document.body || document.documentElement) : null;
      if (!host || typeof document.createElement !== 'function') return Promise.resolve(false);
      pathwayShardPromises[shardName] = new Promise(function (resolve) {
        try {
          var s = document.createElement('script');
          s.src = rel;
          s.async = true;
          s.addEventListener('load', function () { resolve(true); });
          s.addEventListener('error', function () {
            delete pathwayShardPromises[shardName];
            resolve(false);
          });
          host.appendChild(s);
        } catch (_) {
          delete pathwayShardPromises[shardName];
          resolve(false);
        }
      });
      return pathwayShardPromises[shardName];
    }

    function playPathwayRecordedLine(shardName, clipKey, fallbackSpeakFn) {
      var fallback = typeof fallbackSpeakFn === 'function' ? fallbackSpeakFn : function () {};
      stopAudio();
      var myToken = activePlaybackToken;
      return ensurePathwayAudioShard(shardName).then(function (ok) {
        if (myToken !== activePlaybackToken) return false;
        var store = root.AlloPathwayAudio;
        var entry = ok && store && store.clips && store.clips[clipKey];
        var uri = entry && typeof entry.audio === 'string' && entry.audio.indexOf('data:audio/') === 0
          ? entry.audio
          : (ok && store && store.byHash && typeof store.byHash[clipKey] === 'string' ? store.byHash[clipKey] : '');
        if (uri && typeof Audio === 'function') {
          try {
            var a = new Audio(uri);
            a.playbackRate = state.slowPace ? 0.85 : 1.0;
            activeAudioEl = a;
            a.addEventListener('error', function () {
              if (myToken === activePlaybackToken) fallback();
            });
            var p = a.play();
            if (p && typeof p.catch === 'function') {
              p.catch(function () {
                if (myToken === activePlaybackToken) fallback();
              });
            }
            return true;
          } catch (_) {}
        }
        if (myToken === activePlaybackToken) fallback();
        return false;
      }).catch(function () {
        if (myToken === activePlaybackToken) fallback();
        return false;
      });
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
      activePlaybackToken += 1;
      audioTicket++;
      if (currentStoryPanel) currentStoryPanel.stop();
      if (root.AlloPathwayPassage) root.AlloPathwayPassage.stop();
      if (bookHighlightTimer != null) {
        clearInterval(bookHighlightTimer);
        bookHighlightTimer = null;
      }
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
      if (speech) {
        speech.cancel();
      } else {
        try {
          if (root._kokoroFastTTS && typeof root._kokoroFastTTS.stop === 'function') root._kokoroFastTTS.stop();
        } catch (_) {}
        try {
          if (window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') window.speechSynthesis.cancel();
        } catch (_) {}
      }
    }

    function stopNarration() {
      clearSpeakingHighlights();
      stopAudio();
    }

    function speakText(text, finished) {
      var cleaned = cleanForSpeech(text);
      if (!cleaned) return false;
      stopAudio();
      if (speech) {
        return speech.speak(cleaned, state.slowPace ? 0.85 : 0.96, finished);
      }
      // Fallback when packets_pathway_speech.js is not loaded (e.g. minimal unit harness)
      var myToken = activePlaybackToken;
      if (state.naturalVoice && root._kokoroFastTTS && typeof root._kokoroFastTTS.speak === 'function') {
        try {
          var res = root._kokoroFastTTS.speak(cleaned, 'af_heart_fast', state.slowPace ? 0.85 : 1.0);
          if (res && typeof res.then === 'function') {
            res.then(function (out) {
              if (myToken !== activePlaybackToken) return;
              if (typeof out === 'string' && typeof Audio === 'function') {
                var a = new Audio(out);
                activeAudioEl = a;
                if (finished) a.addEventListener('ended', finished);
                var p = a.play();
                if (p && typeof p.catch === 'function') p.catch(function () {});
              } else if (finished) finished();
            }).catch(function () { if (finished) finished(); });
            return true;
          }
          return true;
        } catch (_) {}
      }
      try {
        if (window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
          var utt = new window.SpeechSynthesisUtterance(cleaned);
          utt.lang = 'en-US';
          utt.rate = state.slowPace ? 0.85 : 0.96;
          if (finished) utt.onend = finished;
          window.speechSynthesis.speak(utt);
          return true;
        }
      } catch (_) {}
      return false;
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

    function playWordClip(word, directUri, finished) {
      var clean = String(word || '').toLowerCase().replace(/[^a-z'-]/g, '').trim();
      if (!clean && !directUri) return Promise.resolve(false);
      stopAudio();
      var ticket = audioTicket;
      function play(uri) { return playRecording(uri, clean, ticket, finished); }
      if (directUri) return Promise.resolve(play(directUri));
      return loadAudioIndex().then(function (idx) {
        if (ticket !== audioTicket) return false;
        var shardId = idx && idx.words ? idx.words[clean] : '';
        var name = idx && idx.shards && idx.shards[shardId] && idx.shards[shardId].file;
        if (!name || !/^[a-z0-9_][a-z0-9_-]*\.json$/.test(name)) return play('');
        if (!shardCache[name]) {
          shardCache[name] = fetch('word_audio_shards/' + name)
            .then(function (resp) { return resp && resp.ok ? resp.json() : null; })
            .catch(function () { return null; })
            .then(function (data) {
              if (!data) delete shardCache[name];
              return data;
            });
        }
        return shardCache[name].then(function (shard) { return play(shard && shard[clean]); });
      }).catch(function () { return play(''); });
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

    function buildAudioRow(config) {
      var row = el('div', 'pw-audio-row');
      var listenBtn = el('button', 'pw-btn pw-btn-quiet pw-btn-listen', config.promptLabel || 'Listen to question');
      listenBtn.type = 'button';
      listenBtn.setAttribute('data-pw-listen', 'prompt');
      listenBtn.addEventListener('click', function () {
        if (config.onListen) config.onListen();
        if (config.recordedShard && config.recordedKey) {
          playPathwayRecordedLine(config.recordedShard, config.recordedKey, function () {
            if (config.promptWord) playWordClip(config.promptWord);
            else if (config.pictureLines) playPictureAudio('lines', config.pictureLines);
            else speakText(config.promptSpeech);
          });
        } else if (config.promptWord) playWordClip(config.promptWord);
        else if (config.pictureLines) playPictureAudio('lines', config.pictureLines);
        else speakText(config.promptSpeech);
      });
      row.appendChild(listenBtn);

      if (config.phonemeKey) {
        var phBtn = el('button', 'pw-btn pw-btn-quiet pw-btn-listen', config.hideSoundLabel ? '🔊 Hear sound' : '🔊 Hear sound /' + config.phonemeKey + '/');
        phBtn.type = 'button';
        phBtn.setAttribute('data-pw-listen', 'phoneme');
        phBtn.addEventListener('click', function () {
          if (config.pictureLines) playPictureAudio('sounds', config.phonemeKey);
          else playPhonemeClip(config.phonemeKey, config.promptWord || config.singleWord || config.phonemeKey);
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
          speakChoicesWithHighlight(config.choices);
        });
        row.appendChild(chBtn);
      }

      if (config.extraLabel && config.extraSpeech) {
        var exBtn = el('button', 'pw-btn pw-btn-quiet', config.extraLabel);
        exBtn.type = 'button';
        exBtn.setAttribute('data-pw-listen', 'extra');
        exBtn.addEventListener('click', function () {
          if (config.pictureHint) playPictureAudio('lines', config.pictureHint);
          else speakText(config.extraSpeech);
        });
        row.appendChild(exBtn);
      }
      if (config.picture) {
        var labels = { prompt: 'Question', phoneme: 'Sound /' + config.phonemeKey + '/', choices: 'Choices', extra: 'Tip' };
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
      document.querySelectorAll('#pw-stage-host .is-speaking').forEach(function (n) {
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

    function speakChoicesWithHighlight(choices) {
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

    function speakCurrentActivePrompt() {
      clearSpeakingHighlights();
      if (state.mode !== 'placement' && state.mode !== 'practice') {
        var listen = document.querySelector('#pw-stage-host [data-pw-listen="prompt"]');
        if (listen) listen.click();
        return;
      }
      var h3 = document.querySelector('#pw-stage-host h3');
      if (h3) h3.classList.add('is-speaking');
      if (state.mode === 'placement' && state.placementSession && !state.placementSession.done) {
        var pi = engine.getCurrentPlacementItem(state.placementSession);
        if (pi) speakText(pi.prompt + '. ' + pi.stimulus);
        return;
      }
      var it = state.activeItem;
      var br = state.branchState;
      if (!it || !br) return;
      if (it.itemType === 'picture_sound_match') {
        readPictureRound(it, br.phase);
        return;
      }
      if (br.phase === 'micro_lesson') {
        var ml = it.microLesson;
        var mlFallback = function () {
          speakText(ml.ruleTitle + '. ' + ml.ruleBody + '. ' + ml.checkPrompt + '. ' + (ml.checkAudioWord || ml.checkStimulus || ''));
        };
        if (it.id) {
          playPathwayRecordedLine(Number(it.step) >= 11 ? 'powerup_rules' : 'core_rules', 'rule:' + it.id, mlFallback);
        } else {
          mlFallback();
        }
      } else if (br.phase === 'guided') {
        var scaf = document.querySelector('#pw-stage-host .pw-scaffold-box');
        if (scaf) scaf.classList.add('is-speaking');
        speakText(it.prompt + '. Tip: ' + it.guidedHint);
      } else {
        var done = clearSpeakingHighlights;
        if (state.audioFirstK1 && it.step <= 2) {
          var chList = it.itemType === 'picture_sound_match' ? it.pictureChoices : it.choices;
          if (Array.isArray(chList) && chList.length) {
            done = function () { afterSpeech(function () { speakChoicesWithHighlight(chList); }); };
          }
        }
        if (it.itemType === 'audio_dictation_spell' && it.id) {
          var dictFilled = String(it.stimulus || '').replace(/_{2,}/g, String(it.targetWord || ''));
          playPathwayRecordedLine('dictation_soundwall', 'dict:' + it.id, function () {
            speakText(dictFilled || it.prompt, done);
          });
        } else if (it.letterKey && it.targetWord) {
          playWordClip(it.targetWord, '', done);
        } else if (it.phonemeKey) {
          playPhonemeClip(it.phonemeKey, it.prompt, done);
        } else {
          speakText(it.prompt + '. ' + (it.guidedPreview ? '' : (it.stimulus || '')), done);
        }
      }
    }

    function getKioskSessionKey() {
      if (!state.kioskRoster || !state.kioskRoster.length) return '';
      var sig = state.kioskRoster.map(function (r) {
        return String(r.code || '').toLowerCase() + ':' + r.step;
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
      } catch (_) { if (warning) warning.hidden = false; }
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
      state.kioskProfiles = Object.create(null);
      state.kioskActiveCode = '';
      state.kioskRestoredCount = 0;
      setFeedback('Cleared this tab\'s station session. Ready for a new reading group.', '');
      renderRosterKiosk();
    }

    restoreKioskSession();

    function persistIfEnabled() {
      saveKioskSession();
      if (!rememberOn || state.kioskRoster.length) return;
      try {
        var storage = window.localStorage;
        if (storageSlot === engine.STORAGE_KEY) {
          var previous = storage.getItem(storageSlot);
          var other = previous && engine.importBackpack(previous);
          if (other && other.ok && other.profile.learnerCode !== profile.learnerCode) storageSlot += '/' + profile.learnerCode;
        }
        storage.setItem(storageSlot, engine.exportBackpack(profile, true));
        if (storageSlot === engine.STORAGE_KEY) storage.setItem(REMEMBER_KEY, '1');
        if ($('pw-erase-device')) $('pw-erase-device').disabled = false;
      } catch (_) {
        rememberOn = false;
        if (rememberBox) rememberBox.checked = false;
        setFeedback('Could not remember this reader on this device. Save a backpack before leaving.', '');
      }
    }

    function forgetReader() {
      try {
        var stored = engine.importBackpack(window.localStorage.getItem(storageSlot));
        if (stored.ok && stored.profile.learnerCode === profile.learnerCode) {
          window.localStorage.removeItem(storageSlot);
          if (storageSlot === engine.STORAGE_KEY) window.localStorage.removeItem(REMEMBER_KEY);
        }
      } catch (_) { setFeedback('Could not erase this saved reader.', ''); return false; }
      rememberOn = false;
      if (rememberBox) rememberBox.checked = false;
      if ($('pw-erase-device')) $('pw-erase-device').disabled = true;
      return true;
    }

    function resetReaderView() {
      if ($('pw-zen-tools')) $('pw-zen-tools').open = false;
      if ($('pw-unit-progress')) $('pw-unit-progress').open = !(window.matchMedia && window.matchMedia('(max-width: 44rem)').matches);
      stopAudio();
      clearSpeakingHighlights();
      state.miniBookState = null;
      state.warmUpState = null;
      state.celebration = null;
      state.activeBuilderSheet = null;
      state.loadedCatPoolNum = 0;
      state.audioFirstK1 = profile.currentStep <= 2;
      state.autoRead = !!profile.autoRead;
      state.slowPace = !!profile.slowPace;
      state.naturalVoice = !!profile.naturalVoice;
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
      populateStepSelect();
    }

    function changeReader(code, replacement) {
      if (state.kioskRoster.length && code !== state.kioskActiveCode) return false;
      if (assignedCode && code !== assignedCode) return false;
      profilesHere[profile.learnerCode] = profile;
      deliveryByProfile.set(profile, state.mailbox);
      var previous = profile;
      profile = profileFor(code);
      if (replacement) profile = replacement;
      if (profile !== previous) resetReaderView();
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
      var sel = $('pw-step-select');
      if (!sel) return;
      clear(sel);
      allMilestones.forEach(function (ms) {
        var prefix = ms.step >= 11 ? ('Step ' + ms.step + ' (PowerUp) — ') : ('Step ' + ms.step + ' — ');
        var opt = el('option', '', prefix + ms.name);
        opt.value = String(ms.step);
        if (ms.step === profile.currentStep) opt.selected = true;
        sel.appendChild(opt);
      });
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
        state.tactileDraft = { rungIdx: 0, right: 0, completedWords: [item.chain && item.chain[0] ? item.chain[0].word : ''] };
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
      if (state.oralState && state.oralState.timerId) {
        clearInterval(state.oralState.timerId);
        state.oralState.timerId = null;
      }
      if (state.oralState && state.oralState.recording && state.oralState.recorder) {
        try { state.oralState.recorder.stop(); } catch (_) {}
      }
      if (state.oralState && state.oralState.audioUrl) {
        try { URL.revokeObjectURL(state.oralState.audioUrl); } catch (_) {}
      }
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
      if (item) {
        var key = 'step' + item.step + ':' + item.skillCode;
        state.branchState = engine.createBranchState(item, profile.skillCycles[key] || 0);
      } else {
        state.branchState = null;
      }
      renderAll();
    }

    function startPlacement() {
      state.mode = 'placement';
      state.placementSession = engine.createPlacementSession(3);
      setFeedback('Quick Placement Check started — take your time, there is no timer.', '');
      renderAll();
    }

    function renderSkinControls() {
      var cotBtn = $('pw-skin-cottage');
      var cardBtn = $('pw-skin-cards');
      var mapSec = $('pw-map-section');
      var mapHead = $('pw-map-heading');
      var isCottage = profile.skin !== 'cards';
      if (cotBtn) cotBtn.setAttribute('aria-pressed', isCottage ? 'true' : 'false');
      if (cardBtn) cardBtn.setAttribute('aria-pressed', isCottage ? 'false' : 'true');
      if (mapSec) mapSec.className = 'pw-card pw-no-print' + (isCottage ? ' pw-map-cottage' : '');
      if (mapHead) mapHead.textContent = isCottage ? 'Wordwright\'s Trail Map (Steps 1–10 Core & Steps 11–16 PowerUp)' : 'Reading Milestones (Steps 1–10 Core & Steps 11–16 PowerUp)';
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
    // Move existing nodes only when entering or leaving a picture round. Keep
    // the live status, step details and the active exercise intact.
    function setPictureLayout(enabled) {
      var details = $('pw-picture-progress');
      if (!details || details.hidden !== enabled) return;
      var stage = $('pw-stage-section');
      var feedback = $('pw-feedback');
      var scene = $('pw-world-scene');
      var units = $('pw-step-units');
      var meta = $('pw-zen-meta');
      var phase = $('pw-phase-pill');
      details.hidden = !enabled;
      $('pw-unit-progress').hidden = enabled;
      stage.classList.toggle('pw-picture-focus', enabled);
      if (enabled) {
        details.appendChild(phase);
        details.appendChild(meta);
        details.appendChild(units);
        stage.insertBefore(feedback, details);
        stage.insertBefore(scene, details);
      } else {
        $('pw-stage-heading').parentNode.appendChild(phase);
        $('pw-zen-bar').insertBefore(meta, $('pw-zen-bar').firstChild);
        stage.insertBefore(scene, $('pw-unit-progress'));
        $('pw-unit-progress').appendChild(units);
        stage.insertBefore(feedback, $('pw-stage-host'));
      }
    }

    function setZenMode(enabled) {
      state.zenMode = Boolean(enabled);
      setPictureLayout(!!(state.zenMode && state.mode === 'practice' && state.activeItem &&
        state.activeItem.itemType === 'picture_sound_match' && state.branchState && state.branchState.phase !== 'micro_lesson'));
      if (speech) speech.moveControls(state.zenMode);
      if (document.body && document.body.classList) {
        document.body.classList.toggle('pw-zen-mode', state.zenMode);
      }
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
        var extra = profile.strictUnitGates ? '' : ' · ' + Math.min(goal.count, goal.target) + '/' + goal.target + ' ' + goal.label;
        extra += ' · ' + uInfo.unitsDone + '/' + uInfo.totalUnits + ' lanterns';
        if (usage) extra += ' · ' + usage.weeklyMinutes + '/' + usage.goalMin + ' min';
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
      if (state.quietChimes || typeof window === 'undefined') return false;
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
      var pool = [];
      var seen = Object.create(null);
      function addCandidate(it) {
        if (!it || !it.id || seen[it.id] || !Array.isArray(it.choices) || it.choices.length < 2) return;
        if (typeof it.answer !== 'number' || it.answer < 0 || it.answer >= it.choices.length) return;
        seen[it.id] = true;
        pool.push(it);
      }
      var allItems = (Array.isArray(bank.ITEMS) ? bank.ITEMS : []).concat(state.extraItems || []);
      allItems.filter(function (it) { return Number(it.step) === Number(profile.currentStep); }).forEach(addCandidate);
      if (pool.length < 10) {
        allItems.filter(function (it) { return Math.abs(Number(it.step) - Number(profile.currentStep)) <= 2; }).forEach(addCandidate);
      }
      if (pool.length < 10) allItems.forEach(addCandidate);
      var cards = pool.slice(0, 10);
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
        box.appendChild(el('p', 'hint', 'Instructional check (no timer shown to learner): separate fluent recognition from patterns to practice next.'));
        var sg = el('div', 'pw-warmup-summary-grid');
        [
          [String(automatic), 'Accurate & fluent'],
          [String(building), 'Accurate, building speed'],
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
      box.appendChild(el('p', 'pw-cue-line', cardItem.prompt || 'Choose the best match:'));
      var wuAudioRow = el('div', 'pw-audio-row');
      var wuListen = el('button', 'pw-btn pw-btn-quiet pw-btn-listen', '🔊 Listen (R)');
      wuListen.type = 'button';
      wuListen.addEventListener('click', function () {
        markUserActive();
        if (cardItem.targetWord && !(state.naturalVoice && root.AlloPathwaySpeech && root.AlloPathwaySpeech.readyVoice())) playWordClip(cardItem.targetWord);
        else speakText((cardItem.prompt ? (cardItem.prompt + '. ') : '') + (cardItem.stimulus || cardItem.targetWord || ''));
      });
      wuAudioRow.appendChild(wuListen);
      box.appendChild(wuAudioRow);
      if (cardItem.stimulus || cardItem.targetWord) {
        box.appendChild(el('div', 'pw-stimulus', cardItem.stimulus || cardItem.targetWord));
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
          ws.results.push({ id: cardItem.id, word: cardItem.targetWord || cardItem.stimulus || '', correct: ok, latencyMs: latencyMs });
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
        var solvedN = savedK && Array.isArray(savedK.completedItemIds) ? savedK.completedItemIds.length : 0;
        tile.appendChild(el('span', 'pw-kiosk-icon', icons[idx % icons.length]));
        tile.appendChild(el('span', '', entry.code));
        tile.appendChild(el('span', 'pw-kiosk-sub', 'Step ' + showStep + (solvedN ? (' · ' + solvedN + ' solved') : '')));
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
              strictUnitGates: profile.strictUnitGates,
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
          setFeedback('Welcome, ' + profile.learnerCode + '! Starting at Step ' + profile.currentStep + '.', 'good');
          loadNextPracticeItem({ step: profile.currentStep });
          var heading = $('pw-stage-heading');
          if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
        });
        grid.appendChild(tile);
      });
      host.appendChild(grid);
      if (state.kioskActiveCode) state.kioskProfiles[state.kioskActiveCode.toLowerCase()] = profile;
      var station = getMailboxLiteApi();
      if (station && station.mountStationExports) {
        station.mountStationExports(host, {
          domain: 'reading', profiles: state.kioskProfiles, deliveries: deliveryByProfile, engine: engine,
          download: downloadBlob, save: saveKioskSession, clear: clearKioskSession
        });
      } else {
        var practicedRead = Object.keys(state.kioskProfiles).map(function (k) { return state.kioskProfiles[k]; }).filter(function (p) {
          return p && ((Array.isArray(p.attemptHistory) && p.attemptHistory.length > 0) || Number(p.activeSeconds || 0) > 0 || (Array.isArray(p.completedItemIds) && p.completedItemIds.length > 0));
        });
        if (practicedRead.length > 0) {
          var rFoot = el('div', 'pw-actions');
          var rBundleBtn = el('button', 'pw-btn pw-btn-quiet', 'Download Station Bundle (' + practicedRead.length + ' ' + (practicedRead.length === 1 ? 'reader' : 'readers') + ', JSON)');
          rBundleBtn.type = 'button';
          rBundleBtn.setAttribute('data-kiosk-export-all', 'json');
          rBundleBtn.addEventListener('click', function () {
            var bundle = {
              kind: 'alloflow-kiosk-station-bundle',
              domain: 'reading',
              exportedAt: new Date().toISOString(),
              sessions: practicedRead.map(function (p) { return engine.buildTakeHomeResult(p); }),
            };
            downloadBlob('reading-kiosk-station-bundle.json', JSON.stringify(bundle, null, 2), 'application/json;charset=utf-8');
          });
          var rClearBtn = el('button', 'pw-btn pw-btn-quiet', 'Reset Station Session');
          rClearBtn.type = 'button';
          rClearBtn.setAttribute('data-kiosk-clear-session', '1');
          rClearBtn.addEventListener('click', clearKioskSession);
          rFoot.appendChild(rBundleBtn);
          rFoot.appendChild(rClearBtn);
          host.appendChild(rFoot);
        }
      }
    }

    function renderMap() {
      var host = $('pw-map-grid');
      if (!host) return;
      clear(host);
      var isCottage = profile.skin !== 'cards';
      allMilestones.forEach(function (ms) {
        var mState = profile.milestones[ms.step] || { completedIds: [], mastered: false };
        var goal = engine.getStepGoal(profile, ms.step);
        var hasAlert = (profile.needsTeacherQueue || []).some(function (a) { return a.step === ms.step; });
        var cls = 'pw-milestone-btn' + (ms.step >= 11 ? ' is-powerup' : '');
        if (ms.step === profile.currentStep) cls += ' is-current';
        if (mState.mastered) cls += ' is-mastered';
        if (hasAlert) cls += ' has-alert';

        var btn = el('button', cls);
        btn.type = 'button';
        btn.setAttribute('role', 'listitem');
        btn.setAttribute('data-milestone-step', String(ms.step));
        var top = el('span', 'pw-ms-top');
        top.appendChild(el('span', '', ms.step >= 11 ? ('Step ' + ms.step + ' · PowerUp') : ('Step ' + ms.step)));
        var badge = mState.mastered ? 'Complete' : (hasAlert ? 'Teacher tip' :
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
    function buildPictureGrid(picList) {
      var picSpecs = (expandedModes && expandedModes.PICTURE_SPECS) || {};
      var picGrid = el('div', 'pw-pic-grid');
      picList.forEach(function (wordKey, idx) {
        var spec = picSpecs[wordKey];
        var cardBtn = el('button', 'pw-pic-card');
        cardBtn.type = 'button';
        cardBtn.setAttribute('data-picture-word', wordKey);
        cardBtn.setAttribute('data-pw-choice', String(idx));
        cardBtn.setAttribute('aria-label', wordKey);
        if (spec && typeof document.createElementNS === 'function') {
          var ns = 'http://www.w3.org/2000/svg';
          var svg = document.createElementNS(ns, 'svg');
          svg.setAttribute('viewBox', '0 0 64 64');
          svg.setAttribute('class', 'pw-pic-svg');
          svg.setAttribute('aria-hidden', 'true');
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
        if (!state.audioFirstK1) cardBtn.appendChild(el('span', '', wordKey));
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
          clearSpeakingHighlights();
          cardBtn.classList.add('is-speaking');
          playPictureAudio('words', wordKey, clearSpeakingHighlights);
        });
        cardBtn.addEventListener('focus', function () {
          if (cardBtn.matches(':focus-visible')) playPictureAudio('words', wordKey);
        });
        cardBtn.addEventListener('click', function () { markUserActive(); handlePracticeChoice(idx); });
        pair.appendChild(cardBtn);
        pair.appendChild(listen);
        picGrid.appendChild(pair);
      });
      return picGrid;
    }

    function renderStage() {
      stopNarration();
      var host = $('pw-stage-host');
      var pill = $('pw-phase-pill');
      var heading = $('pw-stage-heading');
      if (!host) return;
      clear(host);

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
            ensurePathwayAudioShard('minibooks');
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
          ensurePathwayAudioShard('minibooks');
          loadBookAudio(bk.step).then(function (bank) {
            if (ticket !== audioTicket) return;
            var pages = bank && bank.books && bank.books[bk.step];
            var take = pages && pages[mbs.pageIdx];
            if (!take || take.text !== pg.text || !Array.isArray(take.marks) || take.marks.length !== btns.length) {
              playPathwayRecordedLine('minibooks', 'mb:' + bk.step + ':' + mbs.pageIdx, walkWord);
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

        var raPassage = (bk.pages || []).map(function (p) { return String((p && p.text) || '').trim(); }).filter(Boolean).join('\n\n');
        var raLink = el('a', 'pw-btn pw-btn-quiet', 'Send to Read-Along Packet');
        raLink.href = 'packets-read-along.html#title=' + encodeURIComponent(bk.title || ('Step ' + bk.step + ' Mini-Book'))
          + '&lang=en&passage=' + encodeURIComponent(raPassage.slice(0, 3200)) + '&from=alloflow';
        raLink.target = '_blank';
        raLink.rel = 'noopener noreferrer';
        raLink.setAttribute('data-minibook-readalong', '1');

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
        navRow.appendChild(raLink);
        navRow.appendChild(nextB);
        navRow.appendChild(backBtn);
        bFrame.appendChild(navRow);
        host.appendChild(bFrame);
        return;
      }

      if (state.mode === 'oral_check' && state.oralState) {
        var os = state.oralState;
        if (heading) heading.textContent = '1-Minute Oral Reading Fluency Check — Step ' + os.step;
        if (pill) { pill.textContent = 'Oral Fluency · WCPM & Accuracy'; pill.className = 'pw-pill'; }

        var tbar = el('div', 'pw-oral-timer-bar');
        var clock = el('span', 'pw-oral-clock', (os.elapsedSec || 0) + 's / 60s');
        clock.id = 'pw-oral-clock';
        tbar.appendChild(clock);

        var startStopBtn = el('button', 'pw-btn pw-btn-primary', os.running ? 'Pause Timer' : 'Start 1-Min Timer');
        startStopBtn.type = 'button';
        startStopBtn.id = 'pw-oral-timer-toggle';
        startStopBtn.addEventListener('click', function () {
          if (os.running) {
            os.running = false;
            if (os.timerId) { clearInterval(os.timerId); os.timerId = null; }
          } else {
            os.running = true;
            os.timerId = setInterval(function () {
              os.elapsedSec += 1;
              var ck = $('pw-oral-clock');
              if (ck) ck.textContent = os.elapsedSec + 's / 60s';
              if (os.elapsedSec >= 60) {
                os.running = false;
                clearInterval(os.timerId);
                os.timerId = null;
                renderStage();
              }
            }, 1000);
          }
          renderStage();
        });
        tbar.appendChild(startStopBtn);

        var modeBtn = el('button', 'pw-btn pw-btn-quiet', os.markLastMode ? 'Mode: Tap Last Word Read (active)' : 'Mode: Tap Misread Words');
        modeBtn.type = 'button';
        modeBtn.addEventListener('click', function () {
          os.markLastMode = !os.markLastMode;
          renderStage();
        });
        tbar.appendChild(modeBtn);

        // Optional local RAM-only microphone self-check (never uploaded, never stored)
        if (typeof navigator !== 'undefined' && navigator.mediaDevices && typeof window.MediaRecorder === 'function') {
          var recBtn = el('button', 'pw-btn pw-btn-quiet', os.recording ? 'Stop Local Mic Check' : 'Record Voice Self-Check (stays on device)');
          recBtn.type = 'button';
          recBtn.addEventListener('click', function () {
            if (os.recording && os.recorder) {
              try { os.recorder.stop(); } catch (_) {}
              os.recording = false;
              renderStage();
              return;
            }
            navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
              if (state.oralState !== os) { stream.getTracks().forEach(function (t) { t.stop(); }); return; }
              var chunks = [];
              var mr = new window.MediaRecorder(stream);
              os.recorder = mr;
              os.recording = true;
              mr.ondataavailable = function (ev) { if (ev.data && ev.data.size) chunks.push(ev.data); };
              mr.onstop = function () {
                stream.getTracks().forEach(function (t) { t.stop(); });
                if (state.oralState !== os) return;
                var blob = new Blob(chunks, { type: 'audio/webm' });
                if (os.audioUrl) { try { URL.revokeObjectURL(os.audioUrl); } catch (_) {} }
                os.audioUrl = URL.createObjectURL(blob);
                os.recording = false;
                renderStage();
              };
              mr.start();
              renderStage();
            }).catch(function () {
              setFeedback('Microphone is unavailable or blocked — you can still use the Teacher-Tap 1-Min WCPM scorer below.', '');
            });
          });
          tbar.appendChild(recBtn);
        }
        host.appendChild(tbar);

        host.appendChild(el('p', 'hint', 'Teacher / Partner Guide: Tap any misread or skipped word (red strike). Switch to "Tap Last Word Read" to set the stopping point, then click Save Oral Fluency Check. Optional voice checks stay on this device and are never uploaded.'));

        var pBox = el('div', 'pw-oral-passage');
        os.words.forEach(function (w, idx) {
          var isErr = os.errors[idx] === true;
          var isLast = idx === os.lastReadIdx;
          var wb = el('button', 'pw-oral-word' + (isErr ? ' is-error' : '') + (isLast ? ' is-last-read' : ''), w);
          wb.type = 'button';
          wb.setAttribute('data-oral-word-idx', String(idx));
          wb.addEventListener('click', function () {
            if (os.markLastMode) {
              os.lastReadIdx = idx;
              os.markLastMode = false;
            } else {
              os.errors[idx] = !os.errors[idx];
            }
            renderStage();
          });
          pBox.appendChild(wb);
        });
        host.appendChild(pBox);

        if (os.audioUrl) {
          var aud = document.createElement('audio');
          aud.controls = true;
          aud.src = os.audioUrl;
          host.appendChild(aud);
        }

        var wordsReadNow = os.lastReadIdx + 1;
        var errCount = Object.keys(os.errors).filter(function (k) { return os.errors[k] && Number(k) <= os.lastReadIdx; }).length;
        var secsNow = Math.max(5, os.elapsedSec || 60);
        var previewWcpm = Math.round((Math.max(0, wordsReadNow - errCount) / secsNow) * 60);
        var previewAcc = wordsReadNow ? Math.round((Math.max(0, wordsReadNow - errCount) / wordsReadNow) * 100) : 100;
        host.appendChild(el('p', '', 'Live Tally: ' + wordsReadNow + ' words read · ' + errCount + (errCount === 1 ? ' error' : ' errors') + ' · ' + previewWcpm + ' WCPM · ' + previewAcc + '% accuracy (' + secsNow + 's)'));

        var oActs = el('div', 'pw-alert-actions');
        var saveBtn = el('button', 'pw-btn pw-btn-primary', 'Save Oral Fluency Check (' + previewWcpm + ' WCPM)');
        saveBtn.type = 'button';
        saveBtn.id = 'pw-oral-save';
        saveBtn.disabled = wordsReadNow < 1;
        saveBtn.addEventListener('click', function () {
          if (os.timerId) { clearInterval(os.timerId); os.timerId = null; }
          os.running = false;
          var rec = engine.recordOralReadingCheck(profile, {
            step: os.step,
            passageTitle: os.title,
            wordsRead: wordsReadNow,
            errors: errCount,
            seconds: secsNow,
          });
          persistIfEnabled();
          if (syncClient && syncClient.isConfigured()) {
            syncClient.enqueueSession(engine.buildTakeHomeResult(profile), profile);
            syncClient.flushQueue();
          }
          setFeedback('Saved Oral Fluency Check for Step ' + rec.step + ': ' + rec.wcpm + ' WCPM at ' + rec.accuracyPct + '% accuracy.', 'good');
          loadNextPracticeItem({ step: profile.currentStep });
        });
        oActs.appendChild(saveBtn);

        var oralRaLink = el('a', 'pw-btn pw-btn-quiet', 'Send Passage to Read-Along Packet');
        oralRaLink.href = 'packets-read-along.html#title=' + encodeURIComponent(os.title || ('Step ' + os.step + ' Read-Aloud Passage'))
          + '&lang=en&passage=' + encodeURIComponent(os.words.join(' ').slice(0, 3200)) + '&from=alloflow';
        oralRaLink.target = '_blank';
        oralRaLink.rel = 'noopener noreferrer';
        oralRaLink.setAttribute('data-oral-readalong', '1');
        oActs.appendChild(oralRaLink);

        var backBtn = el('button', 'pw-btn pw-btn-quiet', 'Back to Practice');
        backBtn.type = 'button';
        backBtn.addEventListener('click', function () { loadNextPracticeItem({ step: profile.currentStep }); });
        oActs.appendChild(backBtn);
        host.appendChild(oActs);

        if (Array.isArray(profile.oralChecks) && profile.oralChecks.length) {
          var hist = el('div', 'pw-oral-history');
          var latest = profile.oralChecks[profile.oralChecks.length - 1];
          hist.textContent = 'Latest recorded check: Step ' + latest.step + ' (' + latest.passageTitle + ') — ' + latest.wcpm + ' WCPM · ' + latest.accuracyPct + '% accuracy (' + profile.oralChecks.length + ' total logged).';
          host.appendChild(hist);
        }
        return;
      }

      if (state.mode === 'capstone' && state.capstoneState) {
        var cs = state.capstoneState;
        var cap = cs.capstone;
        if (heading) heading.textContent = 'Step ' + cap.step + ' Story Check — ' + cap.title;
        if (pill) { pill.textContent = 'Connected Reading · Question ' + (cs.index + 1) + ' of ' + cap.questions.length; pill.className = 'pw-pill'; }
        var q = cap.questions[cs.index];
        currentStoryPanel = builder.storyPanel(host, cap, cs.index, {
          rate: state.slowPace ? 0.85 : 1,
          before: stopNarration,
          listen: function () { cs.listenRequested = true; },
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
          if (pill) { pill.textContent = 'Recommended: Step ' + res.recommendedStep; pill.className = 'pw-pill'; }
          host.appendChild(el('h3', '', 'Suggested Start: Step ' + res.recommendedStep + ' — ' + res.milestoneName));
          host.appendChild(el('p', '', res.reason));
          host.appendChild(el('p', 'hint', res.totalRight + ' of ' + res.itemsGiven + ' right across steps ' + res.checkedSteps.join(', ') + '.'));
          var row = el('div', 'pw-alert-actions');
          var goBtn = el('button', 'pw-btn pw-btn-primary', 'Begin Practice at Step ' + res.recommendedStep);
          goBtn.type = 'button';
          goBtn.addEventListener('click', function () {
            engine.applyPlacement(profile, res);
            populateStepSelect();
            persistIfEnabled();
            setFeedback('Starting at Step ' + res.recommendedStep + ' — ' + res.milestoneName + '.', 'good');
            loadNextPracticeItem({ step: res.recommendedStep });
          });
          row.appendChild(goBtn);
          host.appendChild(row);
          return;
        }
        var pItem = engine.getCurrentPlacementItem(sess);
        if (!pItem) return;
        if (heading) heading.textContent = 'Quick Placement Check (Item ' + (sess.responses.length + 1) + ')';
        if (pill) { pill.textContent = 'Checking Step ' + pItem.step; pill.className = 'pw-pill'; }
        host.appendChild(el('h3', '', pItem.prompt));
        host.appendChild(buildAudioRow({
          promptLabel: 'Listen to question',
          promptSpeech: pItem.prompt + '. ' + pItem.stimulus,
          singleWord: /^[a-zA-Z]{2,18}$/.test(String(pItem.stimulus || '').trim()) ? String(pItem.stimulus).trim() : '',
          choices: pItem.choices,
        }));
        host.appendChild(el('div', 'pw-stimulus', pItem.stimulus));
        var pGrid = el('div', 'pw-choices-grid');
        pItem.choices.forEach(function (ch, idx) {
          var b = el('button', 'pw-choice-btn', ch);
          b.type = 'button';
          b.addEventListener('click', function () {
            var out = engine.answerPlacementItem(sess, idx);
            if (out.done && out.result) {
              engine.applyPlacement(profile, out.result);
              populateStepSelect();
              persistIfEnabled();
              setFeedback('Quick Placement Check finished — recommended start is Step ' + out.result.recommendedStep + '.', 'good');
            }
            renderAll();
          });
          pGrid.appendChild(b);
        });
        host.appendChild(pGrid);
        return;
      }

      var it = state.activeItem;
      var br = state.branchState;
      var ms = getMs(stageStep());
      var focusLabel = it && it._secondarySkill ? secondaryNames[it._secondarySkill] + ' · ' : '';
      if (heading) heading.textContent = focusLabel + 'Step ' + ms.step + ' — ' + ms.name;
      if (!it || !br) {
        host.appendChild(el('p', '', 'All items in this step are complete. Pick another step on the map or export your results below.'));
        return;
      }

      if (engine.isPracticeRepeat && engine.isPracticeRepeat(profile, it)) {
        var again = el('p', 'pw-hint', 'You tried this question today. This turn is for practice and keeps your first result.');
        again.setAttribute('data-pw-retry', '1');
        host.appendChild(again);
      }

      if (br.phase === 'micro_lesson') {
        if (pill) { pill.textContent = 'Step ' + it.step + ' · 30-Second Mini-Lesson'; pill.className = 'pw-pill pw-pill-lesson'; }
        var ml = it.microLesson;
        var box = el('div', 'pw-lesson-box');
        box.setAttribute('data-branch-phase', 'micro_lesson');
        box.appendChild(el('h3', '', 'Mini-Lesson: ' + ml.ruleTitle));
        var lessonSpeech = 'Mini-lesson: ' + ml.ruleTitle + '. ' + ml.ruleBody + '. '
          + ml.workedExamples.map(function (ex) { return ex.word + ': ' + ex.cue; }).join('. ')
          + '. ' + ml.checkPrompt + '. ' + (ml.checkAudioWord || ml.checkStimulus || '');
        var ruleShard = Number(it.step) >= 11 ? 'powerup_rules' : 'core_rules';
        var ruleKey = it.id ? ('rule:' + it.id) : '';
        box.appendChild(buildAudioRow({
          promptLabel: 'Listen to mini-lesson',
          picture: it.itemType === 'picture_sound_match',
          pictureLines: it.itemType === 'picture_sound_match' ? [it.guidedHint, ml.checkPrompt] : null,
          promptSpeech: lessonSpeech,
          recordedShard: ruleKey ? ruleShard : '',
          recordedKey: ruleKey,
          singleWord: ml.checkAudioWord || '',
          wordLabel: '🔊 Hear new word',
          choices: ml.checkChoices,
        }));
        box.appendChild(el('p', '', ml.ruleBody));
        if (it.itemType === 'picture_sound_match') {
          box.appendChild(el('h3', '', ml.checkPrompt));
          box.appendChild(buildPictureGrid(ml.checkChoices));
          host.appendChild(box);
          return;
        }
        var ul = el('ul', 'pw-example-list');
        ml.workedExamples.forEach(function (ex) {
          var li = el('li');
          li.appendChild(el('strong', '', ex.word + ': '));
          li.appendChild(document.createTextNode(ex.breakdown + ' — ' + ex.cue));
          ul.appendChild(li);
        });
        box.appendChild(ul);
        box.appendChild(el('h3', '', ml.checkPrompt));
        box.appendChild(el('div', 'pw-stimulus', ml.checkStimulus));
        var cGrid = el('div', 'pw-choices-grid');
        ml.checkChoices.forEach(function (ch, idx) {
          var b = el('button', 'pw-choice-btn', ch);
          b.type = 'button';
          b.addEventListener('click', function () { handlePracticeChoice(idx); });
          cGrid.appendChild(b);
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
        pill.textContent = 'Step ' + it.step + ' · ' + typeTag + (isGuided ? ' · Guided Clue' : '');
        pill.className = 'pw-pill' + (isGuided ? ' pw-pill-guided' : '');
      }
      var wrap = el('div');
      wrap.setAttribute('data-branch-phase', br.phase);
      wrap.setAttribute('data-item-type', iType);
      wrap.appendChild(el('h3', '', it.prompt));
      var list = isGuided ? it.guidedChoices : it.choices;
      var target = String(it.targetWord || '').trim();
      var auditoryTask = iType === 'audio_dictation_spell' || it.source === 'wordlist_bank';
      var preview = !isGuided && it.guidedPreview ? '' : it.stimulus;
      var singleTarget = iType !== 'picture_sound_match' && /^[a-zA-Z]{2,18}$/.test(target) &&
        (auditoryTask || String(preview || '').toLowerCase().trim() === target.toLowerCase()) ? target : '';
      var isDictation = iType === 'audio_dictation_spell';
      var dictFilledSpeech = isDictation ? String(it.stimulus || '').replace(/_{2,}/g, String(it.targetWord || '')) : '';
      var audioRow = buildAudioRow({
        picture: iType === 'picture_sound_match',
        promptLabel: it.letterKey ? '🔊 Hear the word' : (isDictation ? '🔊 Listen to sentence' : '🔊 Listen to question'),
        pictureLines: iType === 'picture_sound_match' ? [it.prompt] : null,
        pictureHint: iType === 'picture_sound_match' && isGuided ? it.guidedHint : '',
        promptSpeech: isDictation
          ? (dictFilledSpeech || it.prompt)
          : (it.prompt + (iType === 'picture_sound_match' || !preview ? '' : ('. ' + preview))),
        recordedShard: isDictation && it.id ? 'dictation_soundwall' : '',
        recordedKey: isDictation && it.id ? ('dict:' + it.id) : '',
        phonemeKey: it.phonemeKey || '',
        hideSoundLabel: !!it.letterKey && !isGuided,
        letterKey: isGuided ? it.letterKey : '',
        promptWord: it.letterKey ? target : '',
        singleWord: it.letterKey ? '' : singleTarget,
        audioDataUri: it.audioDataUri || '',
        choices: (iType === 'mc' || iType === 'sentence_cloze')
          ? list
          : (iType === 'picture_sound_match' ? (isGuided ? (it.guidedPictureChoices || list) : (it.pictureChoices || list)) : null),
        extraLabel: isGuided ? '🔊 Listen to tip' : '',
        extraSpeech: isGuided ? spokenClue(it) : '',
      });
      if (!isGuided && engine.requestClue) {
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
        });
        audioRow.appendChild(clue);
      }
      wrap.appendChild(audioRow);
      if (isGuided) {
        var scaf = el('div', 'pw-scaffold-box');
        scaf.appendChild(el('p', 'pw-cue-line', 'Visual clue: ' + it.visualCue));
        if (guideTip(it)) scaf.appendChild(el('p', '', 'Strategy tip: ' + it.guidedHint));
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
          var binsRow = el('div', 'pw-sort-bins');
          (it.bins || []).forEach(function (binLabel, binIdx) {
            var bb = el('button', 'pw-choice-btn', (binIdx + 1) + '. ' + binLabel);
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
          state.tactileDraft = { rungIdx: 0, right: 0, completedWords: [chain[0] ? chain[0].word : ''] };
        }
        var curRung = chain[state.tactileDraft.rungIdx];
        var chainBox = el('div', 'pw-chain-box');
        var rungsRow = el('div', 'pw-chain-rungs');
        (state.tactileDraft.completedWords || []).forEach(function (w, idx) {
          if (idx > 0) rungsRow.appendChild(el('span', 'hint', '→'));
          rungsRow.appendChild(el('span', 'pw-chain-rung is-done', w));
        });
        chainBox.appendChild(rungsRow);
        if (curRung) {
          chainBox.appendChild(el('p', '', 'Rung ' + (state.tactileDraft.rungIdx + 1) + ' of ' + chain.length + ': ' + curRung.clue));
          var rungGrid = el('div', 'pw-choices-grid');
          var rungOpts = isGuided ? [curRung.targetWord, (curRung.options || []).find(function (o) { return o !== curRung.targetWord; }) || 'other'] : (curRung.options || []);
          if (isGuided && state.tactileDraft.rungIdx % 2 === 0) rungOpts.reverse();
          rungOpts.forEach(function (optWord) {
            var rb = el('button', 'pw-choice-btn', optWord);
            rb.type = 'button';
            rb.addEventListener('click', function () {
              markUserActive();
              if (optWord === curRung.targetWord) state.tactileDraft.right += 1;
              if (!state.tactileDraft.picks) state.tactileDraft.picks = [];
              state.tactileDraft.picks.push(optWord);
              state.tactileDraft.completedWords.push(curRung.targetWord);
              if (state.tactileDraft.rungIdx + 1 < chain.length) {
                state.tactileDraft.rungIdx += 1;
                renderStage();
              } else {
                var got = state.tactileDraft.right;
                var chainPicks = state.tactileDraft.picks.slice();
                state.tactileDraft = null;
                handlePracticeChoice({ chainCorrectCount: got, chainTotal: chain.length, chainPicks: chainPicks });
              }
            });
            rungGrid.appendChild(rb);
          });
          chainBox.appendChild(rungGrid);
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
        wrap.appendChild(el('div', 'pw-stimulus', it.stimulus));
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

      // Tactile Renderer 9: Secondary PowerUp Academic Clause Assembly (clause_assemble)
      if (iType === 'clause_assemble') {
        if (!state.tactileDraft || !Array.isArray(state.tactileDraft.chunks)) state.tactileDraft = { chunks: [] };
        wrap.appendChild(el('p', 'hint', it.stimulus));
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
          el: el, stop: stopNarration, speech: speech, slow: state.slowPace
        });
      } else if (it.passage) {
        wrap.appendChild(el('h4', '', it.passage.title));
        it.passage.paragraphs.forEach(function (p, i) {
          wrap.appendChild(el('p', '', (i + 1) + '. ' + p.join(' ')));
        });
      } else if (preview) wrap.appendChild(el('div', 'pw-stimulus', preview));
      var grid = el('div', 'pw-choices-grid');
      if (list.every(function (word) { return String(word).length <= 8; })) grid.classList.add('pw-short-choices');
      list.forEach(function (ch, idx) {
        var b = el('button', 'pw-choice-btn', ch);
        b.type = 'button';
        b.setAttribute('data-pw-choice', String(idx));
        b.setAttribute('aria-keyshortcuts', String(idx + 1));
        b.addEventListener('click', function () { markUserActive(); handlePracticeChoice(idx); });
        grid.appendChild(b);
      });
      wrap.appendChild(grid);
      host.appendChild(wrap);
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
        syncClient.enqueueSession(engine.buildTakeHomeResult(profile), profile);
        syncClient.flushQueue();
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
        msg += ' Step 10 complete. Step 11 (PowerUp Bridge I) and Secondary Tracks are now unlocked.';
        state.celebration = {
          kind: 'step',
          step: prevStep,
          nextStep: 11,
          title: 'Lantern Lit! Core Trail Complete',
          subtitle: 'You completed Step 10 and unlocked PowerUp Bridge I and Secondary Tracks.',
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
        sum.textContent = 'Your practice can start at a different level for each skill. Change a practice level here without changing your check results.';
        keys.forEach(function (key) {
          var row = rows[key];
          var name = secondaryNames[key];
          var card = el('div', 'pw-secondary-start');
          card.appendChild(el('strong', '', name + ' · ' + bank.SECONDARY_TRACKS[row.track].label));
          card.appendChild(el('span', 'hint', row.correct + ' of ' + row.total + ' right' +
            (row.supported === null ? ' · summary only' : row.supported ? ' · tools used on ' + row.supported : ' · no tools recorded') +
            (row.date ? ' · ' + row.date : '')));
          var label = el('label', '', 'Practice level');
          var select = el('select', '');
          select.id = 'pw-level-' + key;
          label.htmlFor = select.id;
          select.setAttribute('aria-label', name + ' practice level');
          ['', 'bridge', 'builder', 'advanced'].forEach(function (track) {
            var opt = el('option', '', track ? bank.SECONDARY_TRACKS[track].label : 'Use recommendation');
            opt.value = track;
            select.appendChild(opt);
          });
          select.value = row.override;
          select.addEventListener('change', function () {
            row.override = select.value;
            persistIfEnabled();
          });
          label.appendChild(select);
          card.appendChild(label);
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
        if (ws && ws.track === 'bridge') {
          var cat = el('a', 'pw-btn', 'Try Word Reading Check');
          cat.href = 'packets-cat.html';
          links.appendChild(cat);
        }
      }
      var pairs = [
        ['Continue in Step 11 (PowerUp Bridge I)', '#step=11&skin=cards'],
        ['Open ' + info.label + ' Packs', info.packsHref],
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
                body.appendChild(el('p', 'hint', 'No matching question is available here. Use the full pathway or check the skill together.'));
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
      if (queue.length) host.appendChild(el('h3', '', 'Needs a 5-minute teacher lesson (' + queue.length + ')'));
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
        var diLink = el('a', 'pw-btn', plan.diStudioLabel);
        diLink.href = plan.diStudioHref;
        diLink.target = '_blank';
        diLink.rel = 'noopener';
        diLink.setAttribute('aria-label', plan.diStudioLabel + ' in a new tab');
        actions.appendChild(diLink);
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

    function buildSealedCsvText() {
      var resultObj = resultForFile();
      var loader = root.AlloWordSoundsTakeHome;
      if (loader && typeof loader.resultsCsv === 'function' && typeof loader.sha256 === 'function') {
        var table = loader.resultsCsv(resultObj);
        var hash = loader.sha256(table.basis).hex;
        return { text: table.text({ method: 'sha256', value: hash }), resultObj: resultObj };
      }
      var cols = ['format', 'session_id', 'learner', 'packet_id', 'packet_version', 'started_local', 'finished_local', 'activity', 'word', 'correct', 'first_try', 'tries', 'item_id', 'target', 'scored', 'help_mode', 'help_level', 'steps_seen', 'missed_sound', 'teach_kind', 'taught_from'];
      var lines = [cols.join(',')];
      resultObj.items.forEach(function (it) {
        lines.push(['alloflow-packet-result/1', resultObj.sessionId, resultObj.learner, resultObj.packet.id, resultObj.packet.version,
          resultObj.startedLocal, resultObj.finishedLocal, it.activity, it.word, it.correct ? 1 : 0, it.firstTry ? 1 : 0,
          it.attempts, it.itemId, it.target, it.scored === false ? 0 : 1, it.helpMode, it.helpLevel, (it.stepsSeen || []).join('>'),
          it.missedSound, it.teachKind, it.taughtFrom].map(function (v) {
          var s = String(v == null ? '' : v);
          if (/^[=+@\t\r]|^-(?!\d+(?:\.\d+)?$)/.test(s)) s = "'" + s;
          return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
        }).join(','));
      });
      return { text: lines.join('\n') + '\n', resultObj: resultObj };
    }

    function handleImportedFile(file) {
      if (!file) return;
      var owner = profile;
      var status = $('pw-import-status');
      var fileReader = new FileReader();
      fileReader.onload = function () {
        if (owner !== profile) return;
        var raw = String(fileReader.result || '');
        // 1. Check if it is a Pathway Backpack JSON
        var bp = engine.importBackpack(raw);
        if (bp.ok) {
          if (!changeReader(bp.profile.learnerCode, bp.profile)) {
            if (status) status.textContent = 'This backpack belongs to another reader. Open it with the matching code.';
            return;
          }
          state.autoRead = Boolean(profile.autoRead);
          state.slowPace = Boolean(profile.slowPace);
          state.naturalVoice = Boolean(profile.naturalVoice);
          if ($('pw-learner-code')) $('pw-learner-code').value = profile.learnerCode;
          populateStepSelect();
          persistIfEnabled();
          if (status) status.textContent = 'Loaded backpack for ' + profile.learnerCode + ' (Step ' + profile.currentStep + ').';
          setFeedback('Welcome back, ' + profile.learnerCode + ' — picked up at Step ' + profile.currentStep + '.', 'good');
          loadNextPracticeItem({ step: profile.currentStep });
          return;
        }
        // 2. Otherwise parse via packets_results_reader.js (CAT, Sound Skills Check, or Secondary Placement)
        var reader = root.AlloPacketResults || root.AlloPacketResultsReader;
        if (reader && typeof reader.read === 'function') {
          Promise.resolve(reader.read(raw, { name: file.name })).then(function (parsed) {
            if (owner !== profile) return;
            var sessions = [];
            if (parsed && parsed.session) sessions.push(parsed.session);
            if (parsed && Array.isArray(parsed.sessions)) sessions = sessions.concat(parsed.sessions);
            if (new Set(sessions.map(function (s) { return s.learner || ''; })).size > 1) {
              if (status) status.textContent = 'Use one reader’s placement here. Group files open in Add up results.';
              return;
            }
            for (var i = sessions.length - 1; i >= 0; i -= 1) {
              var placed = engine.placeFromExternalSession(sessions[i]);
              if (placed) {
                if (sessions[i].learner) {
                  if (!changeReader(String(sessions[i].learner).trim().slice(0, 40))) {
                    if (status) status.textContent = 'This placement belongs to another reader.';
                    return;
                  }
                  if ($('pw-learner-code')) $('pw-learner-code').value = profile.learnerCode;
                }
                engine.applyPlacement(profile, placed);
                populateStepSelect();
                persistIfEnabled();
                if (status) status.textContent = placed.reason;
                setFeedback(placed.reason, 'good');
                loadNextPracticeItem({ step: profile.currentStep });
                if (placed.secondaryStrands && !state.zenMode) focusReadingHeading('pw-secondary-heading');
                return;
              }
            }
            if (status) status.textContent = 'Could not find a Pathway Backpack, CAT, Sound Check, or Placement result in that file.';
          }).catch(function () {
            if (status) status.textContent = 'Could not read that saved file.';
          });
          return;
        }
        if (status) status.textContent = 'Could not find a Pathway Backpack, CAT, Sound Check, or Placement result in that file.';
      };
      fileReader.readAsText(file);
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
        wuCard.appendChild(el('p', '', lastWu.automatic + ' accurate & fluent · ' + lastWu.building + ' accurate, building speed · ' + lastWu.review + ' pattern practice next.'));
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

    function renderPrintableCertificate(cert) {
      var host = $('pw-builder-sheet');
      if (!host || !cert) return;
      clear(host);
      host.hidden = false;
      var frame = el('div', 'pw-cert-frame');
      frame.setAttribute('data-print-kind', 'certificate');
      frame.appendChild(el('h2', '', cert.headline));
      frame.appendChild(el('h3', '', cert.learnerCode));
      frame.appendChild(el('p', '', cert.statement));
      frame.appendChild(el('p', 'hint', 'Strands practiced: ' + (cert.strandsSummary || []).join(' · ')));
      frame.appendChild(el('p', 'hint', 'Issued: ' + cert.issuedDate + ' · ' + cert.disclaimer));
      host.appendChild(frame);
      var actions = el('div', 'pw-alert-actions pw-no-print');
      var pr = el('button', 'pw-btn pw-btn-primary', 'Print Certificate');
      pr.type = 'button';
      pr.addEventListener('click', function () { window.print(); });
      var hd = el('button', 'pw-btn pw-btn-quiet', 'Hide preview');
      hd.type = 'button';
      hd.addEventListener('click', function () { host.hidden = true; });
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
      box.appendChild(el('h2', '', note.title));
      box.appendChild(el('p', '', (note.readerLabel || 'Reader') + ': ' + note.learnerCode + ' · ' + note.workingOnLabel + ': Step ' + note.step + ' (' + note.milestoneName + ')'));
      box.appendChild(el('p', '', (note.weeklyLabel || 'Weekly reading practice') + ': ' + note.weeklyMinutes + ' / ' + note.weeklyGoalMin + ' min'));
      var homeLangCode = String(profile.homeLanguage || '').toLowerCase();
      var bi = window.AlloPacketStationBilingual;
      if (homeLangCode && homeLangCode !== 'en' && homeLangCode !== String(note.lang || '').toLowerCase() && bi && typeof bi.getLanguagePack === 'function') {
        var hPack = bi.getLanguagePack(homeLangCode);
        if (hPack) {
          var hs = hPack.strings || {};
          var hBox = el('div', 'pw-bilingual-note');
          hBox.setAttribute('data-pw-family-home-lang', hPack.code || homeLangCode);
          if (hPack.dir === 'rtl' || hPack.rtl) hBox.setAttribute('dir', 'rtl');
          hBox.setAttribute('lang', hPack.code || homeLangCode);
          hBox.appendChild(el('strong', '', (hPack.nativeName || hPack.name || homeLangCode) + ' · ' + (hs.family_note_heading || hs.directions_heading || 'Family Guide')));
          hBox.appendChild(el('p', '', hs.family_note || hs.intro || hPack.startLine || hPack.sayTogether || ''));
          if (hs.offline_badge) hBox.appendChild(el('p', 'hint', hs.offline_badge));
          box.appendChild(hBox);
        }
      }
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
        var cls = 'pw-hm-cell' + (mState.mastered ? ' is-mastered' : (hasAlert ? ' is-flagged' : ''));
        var cell = el('div', cls);
        cell.setAttribute('data-hm-step', String(ms.step));
        cell.appendChild(el('strong', '', 'Step ' + ms.step + ' · ' + ms.name));
        cell.appendChild(el('div', 'hint', 'Units: ' + uInfo.unitsDone + '/' + uInfo.totalUnits + (hasCap ? ' · Story ✓' : '') + (hasAlert ? ' · 5-min DI' : '')));
        host.appendChild(cell);
      });
    }

    function renderPrintableMiniBook(book) {
      var host = $('pw-builder-sheet');
      if (!host || !book || !miniBooksApi) return;
      clear(host);
      host.hidden = false;
      host.setAttribute('data-print-kind', 'minibook');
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
      var actions = el('div', 'pw-alert-actions pw-no-print');
      var pr = el('button', 'pw-btn pw-btn-primary', 'Print Mini-Book');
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
      host.appendChild(el('p', 'hint', 'Organized by how the mouth and voice form each sound. Tap any card to hear the isolated phoneme and review mouth placement and spelling choices.'));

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
        var cardEl = el('div', 'pw-sw-card' + (isL1 ? ' is-l1-watch' : ''));
        cardEl.setAttribute('data-sw-card', card.id);
        var head = el('div', 'pw-sw-head');
        head.appendChild(el('span', 'pw-sw-symbol', card.symbol));
        head.appendChild(el('span', 'pw-sw-voice' + (card.voiced ? '' : ' is-unvoiced'), card.voiced ? 'Voice ON' : 'Voice OFF'));
        cardEl.appendChild(head);
        var svg = soundWallApi.buildArticulationSvg(document, card);
        if (svg) cardEl.appendChild(svg);
        cardEl.appendChild(el('span', 'pw-sw-meta', 'Anchor: ' + card.anchor));
        cardEl.appendChild(el('span', 'pw-sw-spell', 'Spellings: ' + card.spellings.join(', ')));
        cardEl.appendChild(el('span', 'hint', card.mouthCue));
        if (isL1) {
          cardEl.appendChild(el('span', 'pw-sw-l1-tag', 'L1 Contrast (' + lang.toUpperCase() + ')'));
        }
        var swActs = el('div', 'pw-audio-row');
        var soundBtn = el('button', 'pw-btn pw-btn-quiet pw-btn-listen', '🔊 Sound');
        soundBtn.type = 'button';
        soundBtn.setAttribute('data-sw-phoneme', card.id);
        soundBtn.addEventListener('click', function () {
          markUserActive();
          playPhonemeClip(card.phonemeKey, card.anchor);
        });
        var cueBtn = el('button', 'pw-btn pw-btn-quiet pw-btn-listen', '🔊 Mouth cue');
        cueBtn.type = 'button';
        cueBtn.setAttribute('data-sw-cue', card.id);
        cueBtn.addEventListener('click', function () {
          markUserActive();
          playPathwayRecordedLine('dictation_soundwall', 'sw:' + card.id, function () {
            speakText(card.mouthCue);
          });
        });
        swActs.appendChild(soundBtn);
        swActs.appendChild(cueBtn);
        cardEl.appendChild(swActs);
        grid.appendChild(cardEl);
      });
      host.appendChild(grid);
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

    function startOralCheck(stepNum) {
      var s = Math.max(1, Math.min(maxStepNum, Math.round(Number(stepNum || profile.currentStep || 1))));
      var cap = generators ? generators.getCapstoneForStep(s, 0) : null;
      var text = (cap && cap.passage) ? cap.passage : (getMs(s).skillBuilderSentences || ['Sam can tap the map and sit by the sunlit brook.']).join(' ');
      var words = String(text).split(/\s+/).filter(Boolean);
      state.mode = 'oral_check';
      state.oralState = {
        step: s,
        title: (cap && cap.title) || ('Step ' + s + ' Read-Aloud Passage'),
        words: words,
        errors: {},
        lastReadIdx: words.length - 1,
        markLastMode: false,
        elapsedSec: 0,
        running: false,
        timerId: null,
        recording: false,
        recorder: null,
        audioUrl: '',
      };
      setFeedback('1-Minute Oral Reading Check ready for Step ' + s + '. Tap Start Timer, tap any misread words, and save WCPM.', '');
      renderAll();
    }

    function flushSyncNow() {
      if (!syncClient || !syncClient.isConfigured()) return;
      try {
        if (!state.kioskRoster.length || state.kioskActiveCode) {
          syncClient.enqueueSession(engine.buildTakeHomeResult(profile), profile);
        }
        syncClient.flushQueue();
      } catch (_) {}
    }

    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') {
        persistIfEnabled();
        flushSyncNow();
      }
    });
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('pagehide', function () {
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
        : (powerUp ? powerUp.POWERUP_ITEMS.filter(function (item) { return item.step === step; }).slice(0, 6) : []);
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

    function renderAll() {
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
      renderMap();
      renderStrands();
      renderHeatmap();
      renderStage();
      renderSecondaryHandoff();
      renderStoryTrailLink();
      renderTeacherAlerts();
      renderDiagnostics();
      updateMailboxUi();
      if ($('pw-open-warmup')) {
        $('pw-open-warmup').setAttribute('aria-disabled', profile.untimedMode ? 'true' : 'false');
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
      if (!speech && $('pw-toggle-natural-voice')) $('pw-toggle-natural-voice').setAttribute('aria-pressed', state.naturalVoice ? 'true' : 'false');
      if ($('pw-toggle-strict-units')) $('pw-toggle-strict-units').setAttribute('aria-pressed', profile.strictUnitGates ? 'true' : 'false');
      if (state.autoRead || (state.audioFirstK1 && profile.currentStep <= 2 && state.mode === 'practice')) {
        speakCurrentActivePrompt();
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
        var on = document.body.classList.toggle('pw-large-text');
        e.currentTarget.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    if ($('pw-toggle-hc')) {
      $('pw-toggle-hc').addEventListener('click', function (e) {
        var on = document.body.classList.toggle('pw-high-contrast');
        e.currentTarget.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    if ($('pw-toggle-autoread')) {
      $('pw-toggle-autoread').setAttribute('aria-pressed', state.autoRead ? 'true' : 'false');
      $('pw-toggle-autoread').addEventListener('click', function (e) {
        state.autoRead = profile.autoRead = !state.autoRead;
        persistIfEnabled();
        e.currentTarget.setAttribute('aria-pressed', state.autoRead ? 'true' : 'false');
        if (state.autoRead) speakCurrentActivePrompt();
        else stopNarration();
      });
    }
    if (!speech && $('pw-toggle-natural-voice')) {
      $('pw-toggle-natural-voice').addEventListener('click', function (e) {
        state.naturalVoice = profile.naturalVoice = !state.naturalVoice;
        persistIfEnabled();
        e.currentTarget.setAttribute('aria-pressed', state.naturalVoice ? 'true' : 'false');
        setFeedback(state.naturalVoice ? 'Heart Fast on-device voice active for prompts and mini-lessons.' : 'Switched back to built-in device speech voice.', state.naturalVoice ? 'good' : '');
      });
    }
    if ($('pw-toggle-audiofirst')) {
      $('pw-toggle-audiofirst').setAttribute('aria-pressed', state.audioFirstK1 ? 'true' : 'false');
      $('pw-toggle-audiofirst').addEventListener('click', function (e) {
        state.audioFirstK1 = !state.audioFirstK1;
        e.currentTarget.setAttribute('aria-pressed', state.audioFirstK1 ? 'true' : 'false');
        if (state.audioFirstK1) loadNextPracticeItem({ step: profile.currentStep });
        else stopNarration();
      });
    }
    if ($('pw-toggle-strict-units')) {
      $('pw-toggle-strict-units').setAttribute('aria-pressed', profile.strictUnitGates ? 'true' : 'false');
      $('pw-toggle-strict-units').addEventListener('click', function (e) {
        profile.strictUnitGates = !profile.strictUnitGates;
        e.currentTarget.setAttribute('aria-pressed', profile.strictUnitGates ? 'true' : 'false');
        persistIfEnabled();
        setFeedback(profile.strictUnitGates ? '5-Unit Mastery Gate enabled: all 4 strand units plus the Story Check must complete before unlocking the next step.' : 'Flexible advancement restored.', '');
      });
    }
    if ($('pw-toggle-slow')) {
      $('pw-toggle-slow').setAttribute('aria-pressed', state.slowPace ? 'true' : 'false');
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
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable)) return;
      if (e.key === 'Escape' && state.celebration) {
        e.preventDefault();
        state.celebration = null;
        renderCelebration();
        return;
      }
      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        if (state.mode === 'minibook' && $('pw-book-read-aloud')) {
          $('pw-book-read-aloud').click();
        } else if (state.mode === 'warmup' && state.warmUpState && !state.warmUpState.done) {
          var wuBtn = document.querySelector('#pw-stage-host .pw-warmup-box .pw-btn-listen');
          if (wuBtn) wuBtn.click();
        } else {
          speakCurrentActivePrompt();
        }
        return;
      }
      if (state.mode === 'oral_check' && $('pw-oral-timer-toggle')) {
        if (e.key === 't' || e.key === 'T' || (e.key === ' ' && !(e.target && typeof e.target.closest === 'function' && e.target.closest('button,a[href]')))) {
          e.preventDefault();
          $('pw-oral-timer-toggle').click();
          return;
        }
      }
      if (state.mode === 'minibook' && state.miniBookState && miniBooksApi) {
        if (e.key === 'ArrowLeft' && state.miniBookState.pageIdx > 0) {
          e.preventDefault();
          clearSpeakingHighlights();
          state.miniBookState.pageIdx -= 1;
          renderStage();
          return;
        }
        if (e.key === 'ArrowRight' && $('pw-book-next')) {
          e.preventDefault();
          $('pw-book-next').click();
          return;
        }
      }
      if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        if (state.mode === 'practice' && state.branchState && state.branchState.phase === 'guided' && state.activeItem) {
          if (state.activeItem.itemType === 'picture_sound_match') {
            playPictureAudio('lines', state.activeItem.guidedHint);
            return;
          }
          speakText(spokenClue(state.activeItem));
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
      if (/^[1-4]$/.test(e.key) && !state.celebration && (state.mode === 'practice' || state.mode === 'capstone')) {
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
      if (e.key === 'Enter' && !state.celebration && state.mode === 'practice' && state.tactileDraft) {
        var subBtn = $('pw-dict-check') || $('pw-clause-check') || document.querySelector('#pw-stage-host .pw-btn-primary');
        if (subBtn && !subBtn.disabled) { e.preventDefault(); subBtn.click(); }
      }
    });
    document.addEventListener('pointerdown', markUserActive);
    if ($('pw-home-lang')) {
      populateLanguageSelect();
      $('pw-home-lang').addEventListener('change', function (e) {
        profile.homeLanguage = String(e.target.value || 'en');
        persistIfEnabled();
        renderBilingualNote();
      });
    }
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
        if (document.hidden) return;
        if (Date.now() - state.lastActivityTs > 45000 || (state.kioskRoster.length && !state.kioskActiveCode)) return;
        engine.recordActiveSeconds(profile, 5);
        updateUsageStrip();
      }, 5000);
    }
    if ($('pw-start-placement')) $('pw-start-placement').addEventListener('click', startPlacement);
    if ($('pw-jump-step')) {
      $('pw-jump-step').addEventListener('click', function () {
        var sel = $('pw-step-select');
        var step = sel ? Number(sel.value) : 1;
        profile.currentStep = Math.max(1, Math.min(maxStepNum, step || 1));
        if (profile.currentStep >= 11) profile.skin = 'cards';
        if (profile.currentStep <= 2) state.audioFirstK1 = true;
        if (profile.milestones[profile.currentStep]) profile.milestones[profile.currentStep].unlocked = true;
        setFeedback('Opened Step ' + profile.currentStep + ' — ' + getMs(profile.currentStep).name + '.', '');
        persistIfEnabled();
        loadNextPracticeItem({ step: profile.currentStep });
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
        var owner = profile;
        var code = owner.learnerCode;
        var step = owner.currentStep;
        var includeAudio = !!(check && check.checked);
        var steps = builder.computeWindowSteps(step, 1, maxStepNum);
        var label = 'Steps ' + steps[0] + ' to ' + steps[steps.length - 1];
        var audio = {};
        button.disabled = true;
        if (check) check.disabled = true;
        if (status) status.textContent = includeAudio ? 'Preparing recorded reading activities for ' + label + '…' : 'Preparing ' + label + '…';
        try {
          if (includeAudio) {
            var loads = steps.map(function (s) {
              return loadCheckAudio(s).then(function (recordings) { if (recordings) audio[s] = recordings; });
            });
            // Requests in the same four-book group share one in-flight load.
            steps.forEach(function (s) { loads.push(loadBookAudio(s)); });
            if (steps[0] <= 2) loads.push(loadPictureAudio());
            await Promise.all(loads);
          }
          if (owner !== profile || code !== profile.learnerCode || step !== profile.currentStep ||
              (state.kioskRoster.length && !state.kioskActiveCode)) {
            if (status && status.textContent.indexOf('Preparing') === 0) status.textContent = 'Reader or step changed. Make a new packet for the current reader.';
            return;
          }
          var html = builder.buildOfflineWindowHtml({
            learnerCode: code, currentStep: step, radius: 1,
            skin: profile.skin, zenMode: state.zenMode, untimedMode: profile.untimedMode,
            checkAudio: audio, requireCheckAudio: includeAudio,
            bookAudio: includeAudio && root.AlloPathwayBookAudio,
            pictureAudio: includeAudio && root.AlloPathwayPictureAudio,
            requireActivityAudio: includeAudio
          });
          var fname = 'guided-pathway-' + safeFileStem(code) + '-steps-' + steps[0] + '-to-' + steps[steps.length - 1] + '.html';
          if (!downloadBlob(fname, html, 'text/html;charset=utf-8')) {
            if (status) status.textContent = 'The download could not start. Check your browser’s download settings and try again.';
            return;
          }
          if (status) status.textContent = 'Download started for ' + label + (includeAudio ? ' with recorded mini-books and Story Checks' +
            (steps[0] <= 2 ? ' plus picture activities.' : '.') : ' without recordings.');
        } catch (_) {
          if (status && owner === profile) status.textContent = includeAudio ?
            'Could not prepare all the recordings. Try again or clear the recording option for a smaller file.' :
            'The packet could not be prepared. Try again in this browser.';
        } finally {
          button.disabled = false;
          if (check) check.disabled = false;
        }
      });
    }

    function canExport(result) {
      if (result.items.length) return true;
      if ($('pw-export-status')) $('pw-export-status').textContent = 'Answer a question before saving results. You can save a backpack at any time.';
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
      $('pw-export-csv').addEventListener('click', function () {
        var built = buildSealedCsvText();
        var fname = 'pathway-results-' + safeFileStem(profile.learnerCode) + '.csv';
        saveReturn(built.resultObj, fname, built.text, 'text/csv;charset=utf-8');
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
            if ($('pw-export-status')) $('pw-export-status').textContent = 'Sent your file to Add up results in another tab.' +
              (owner.returnSequence > result.returnSequence ? ' Open the next part to include the rest of your work.' : '');
          } else if (state.kioskRoster.length) saveKioskSession();
        } catch (_) {
          if (owner === profile) saveReturn(result, fname, content, 'application/json');
        } finally {
          button.disabled = false;
        }
      });
    }
    if ($('pw-export-backpack')) {
      $('pw-export-backpack').addEventListener('click', function () {
        var fname = 'pathway-backpack-' + safeFileStem(profile.learnerCode) + '.json';
        var started = downloadBlob(fname, engine.exportBackpack(profile), 'application/json');
        if ($('pw-export-status')) $('pw-export-status').textContent = started
          ? 'Backpack download started (' + fname + '). Load it on any device to pick up at Step ' + profile.currentStep + '.'
          : 'The backpack download did not start. Keep this tab open and try again.';
      });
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
        rememberOn = !!rememberBox.checked;
        if (rememberOn) persistIfEnabled();
        else forgetReader();
      });
    }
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
        profile = engine.createProfile({});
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

    if ($('pw-copy-student-link')) {
      $('pw-copy-student-link').addEventListener('click', function () {
        var baseUrl = (typeof window !== 'undefined' && window.location && /^https?:/.test(window.location.protocol))
          ? (window.location.origin + window.location.pathname)
          : 'packets-pathway.html';
        var frag = '#student=' + encodeURIComponent(profile.learnerCode) + '&step=' + encodeURIComponent(String(profile.currentStep)) + '&zen=1';
        var cfg = state.mailbox && state.mailbox.config;
        var liteApi = getMailboxLiteApi();
        if (cfg && cfg.mode === 'lite' && liteApi && typeof liteApi.buildStudentTurnInUrl === 'function') {
          var liteHref = liteApi.buildStudentTurnInUrl(baseUrl, { endpoint: cfg.endpoint, code: cfg.code, roomKey: cfg.roomKey });
          var mL = /#lite-turnin=([^&]+)/.exec(liteHref);
          if (mL) frag += '&lite-turnin=' + mL[1];
        } else if (cfg && cfg.mode === 'full') {
          frag += '&mailbox=full&url=' + encodeURIComponent(cfg.endpoint) + '&packId=' + encodeURIComponent(cfg.packId) + '&secret=' + encodeURIComponent(cfg.secret);
        }
        var fullUrl = baseUrl + frag;
        var doneMsg = 'Copied 1-click Zen Mode link for ' + profile.learnerCode + ' (Step ' + profile.currentStep + (cfg ? ' + Mailbox connected' : '') + ').';
        if (navigator && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(fullUrl).then(function () { setMailboxStatus(doneMsg, 'good'); }, function () { setMailboxStatus(fullUrl, ''); });
        } else {
          setMailboxStatus(fullUrl, '');
        }
      });
    }

    populateStepSelect();
    renderRosterKiosk();
    loadNextPracticeItem({ step: profile.currentStep });
    if (hash.book === '1' && !state.kioskRoster.length) startMiniBook(profile.currentStep);
    updateMailboxUi();
    applyPendingHubOverrides();
    if (hash.builder === '1') {
      renderSkillBuilderSheet(engine.buildSkillBuilderSheet(profile.currentStep));
    } else if (hash.print === 'cert') {
      renderPrintableCertificate(engine.buildMilestoneCertificate(profile, profile.currentStep));
    } else if (hash.print === 'family') {
      renderPrintableFamilyNote(engine.buildFamilyProgressNote(profile, profile.homeLanguage));
    }
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  }
}(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this)));
