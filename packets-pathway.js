// Interactive UI controller for packets-pathway.html (Guided Reading Pathway).
// Pure DOM (zero markup injection, zero inline handlers, zero network calls, zero AI).
// Wires adaptive placement, 3-step branching + micro-lessons, anti-frustration teacher alerts,
// 1-page printable Skill Builders, portable backpack JSON, offline window compiler, and
// sealed alloflow-packet-result/1 CSV + schemaVersion 3 JSON exports.
(function (root) {
  'use strict';

  var REMEMBER_KEY = 'alloflow-packets-pathway-remember/1';
  var TAB_MAILBOX_KEY = 'alloflow-pathway-mailbox-tab/1';
  var TAB_SESSION_KEY = 'alloflow-pathway-tab-session/1';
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

  function pctBucket(pct) {
    var p = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
    var b = Math.round(p / 5) * 5;
    if (p > 0 && b === 0) b = 5;
    return Math.max(0, Math.min(100, b));
  }

  function escapeHtmlText(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function csvEscapeCell(v) {
    var s = String(v == null ? '' : v);
    if (/^[\s\u00A0\uFEFF]*(?:[=+@|\t\r]|-(?!\d+(?:\.\d+)?$))/.test(s)) s = "'" + s;
    return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  function appendHighlightedPattern(parent, text) {
    var str = String(text == null ? '' : text);
    if (!parent || !str) return parent;
    var parts = str.split(/(\[[^\]]+\])/);
    parts.forEach(function (part) {
      if (!part) return;
      if (part.charAt(0) === '[' && part.charAt(part.length - 1) === ']' && part.length > 2) {
        parent.appendChild(el('mark', 'pw-pattern-hl', part.slice(1, -1)));
      } else {
        parent.appendChild(document.createTextNode(part));
      }
    });
    return parent;
  }

  function appendWordChainDiff(parent, prevWord, curWord) {
    var cur = String(curWord || '');
    var prev = String(prevWord || '');
    if (!parent || !cur) return parent;
    if (!prev || prev.toLowerCase() === cur.toLowerCase()) {
      parent.appendChild(document.createTextNode(cur));
      return parent;
    }
    var pLow = prev.toLowerCase();
    var cLow = cur.toLowerCase();
    var pre = 0;
    var maxPre = Math.min(pLow.length, cLow.length);
    while (pre < maxPre && pLow.charAt(pre) === cLow.charAt(pre)) pre += 1;
    var suf = 0;
    var maxSuf = Math.min(pLow.length - pre, cLow.length - pre);
    while (suf < maxSuf && pLow.charAt(pLow.length - 1 - suf) === cLow.charAt(cLow.length - 1 - suf)) suf += 1;
    var midStart = pre;
    var midEnd = cur.length - suf;
    if (midEnd <= midStart) {
      midStart = Math.max(0, Math.min(pre, cur.length - 1));
      midEnd = Math.min(cur.length, midStart + 1);
    }
    if (midStart > 0) parent.appendChild(document.createTextNode(cur.slice(0, midStart)));
    parent.appendChild(el('mark', 'pw-chain-diff', cur.slice(midStart, midEnd)));
    if (midEnd < cur.length) parent.appendChild(document.createTextNode(cur.slice(midEnd)));
    return parent;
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
    var rawRoster = String(hash.roster || hash.kiosk || '').trim();
    var rememberBox = $('pw-remember-device');
    var rememberOn = false;
    var restoredTabSession = false;
    var profilesHere = Object.create(null);
    var deliveryByProfile = new WeakMap();
    var assignedCode = String(hash.student || hash.learner || '').trim().slice(0, 40);
    var storageSlot = engine.STORAGE_KEY;

    function profileFor(code, fresh) {
      var wanted = String(code || '').trim().slice(0, 40);
      var loadedProfile = null;
      rememberOn = false;
      storageSlot = engine.STORAGE_KEY;
      try {
        var storage = window.localStorage;
        if (!rawRoster && storage) {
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
      if (!loadedProfile && !rawRoster) {
        try {
          var tabRaw = window.sessionStorage && window.sessionStorage.getItem(TAB_SESSION_KEY);
          if (tabRaw) {
            var tabLoaded = engine.importBackpack(tabRaw);
            if (tabLoaded && tabLoaded.ok && (!wanted || tabLoaded.profile.learnerCode === wanted)) {
              loadedProfile = tabLoaded.profile;
              restoredTabSession = true;
            }
          }
        } catch (_) {}
      }
      if (rememberBox) {
        rememberBox.disabled = !!rawRoster;
        rememberBox.checked = rememberOn;
      }
      if ($('pw-erase-device')) $('pw-erase-device').disabled = !rememberOn;
      return profilesHere[wanted] || loadedProfile || engine.createProfile({ learnerCode: wanted || 'Reader1' });
    }
    var profile = profileFor(rawRoster ? '' : assignedCode);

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
    if (hash.untimed === '1') profile.untimedMode = true;
    else if (hash.untimed === '0') profile.untimedMode = false;
    if (hash.strict === '1') profile.strictUnitGates = true;
    else if (hash.strict === '0') profile.strictUnitGates = false;
    if (hash.autoread === '1') profile.autoRead = true;
    else if (hash.autoread === '0') profile.autoRead = false;
    if (hash.slow === '1') profile.slowPace = true;
    else if (hash.slow === '0') profile.slowPace = false;
    if (hash.lang && /^[a-z]{2,3}(?:-[a-z]{2,4})?$/i.test(String(hash.lang).trim())) {
      profile.homeLanguage = String(hash.lang).trim().toLowerCase();
    }
    if (hash.goal) {
      var hashGoal = Math.round(Number(hash.goal));
      if (isFinite(hashGoal) && hashGoal >= 15 && hashGoal <= 120) profile.weeklyGoalMin = hashGoal;
    }

    var kioskRoster = [];
    if (rawRoster) {
      rawRoster.split(',').slice(0, 40).forEach(function (entry) {
        var parts = entry.split(':');
        var code = String(parts[0] || '').trim().slice(0, 40);
        var rawStep = String(parts[1] || '').trim().toLowerCase();
        var needsPlacement = rawStep === 'place' || rawStep === 'placement';
        var stp = needsPlacement ? 1 : Math.max(1, Math.min(maxStepNum, Math.round(Number(parts[1]) || 1)));
        if (code && !kioskRoster.some(function (r) { return r.code.toLowerCase() === code.toLowerCase(); })) {
          kioskRoster.push({ code: code, step: stp, placement: needsPlacement });
        }
      });
    }

    function getTodayLocalKey() {
      var d = new Date();
      var pad = function (v) { return v < 10 ? '0' + v : String(v); };
      return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    }

    var kioskDefaults = Object.freeze({
      homeLanguage: profile.homeLanguage || 'en',
      untimedMode: Boolean(profile.untimedMode),
      strictUnitGates: Boolean(profile.strictUnitGates),
      weeklyGoalMin: Number(profile.weeklyGoalMin) || 45,
      calmPace: Boolean(profile.slowPace),
      wideSpacing: Boolean(hash.spacing === '1'),
      autoRead: Boolean(profile.autoRead),
      naturalVoice: Boolean(profile.naturalVoice || hash.voice === 'af_heart_fast' || hash.voice === 'heart_fast'),
    });

    var audioFirstExplicit = (hash.audiofirst === '1' || hash.audiofirst === '0');
    var initialZen = hash.zen === '0' ? false : Boolean(assignedCode || hash.zen === '1' || kioskRoster.length > 0);
    var showWelcomeOnBoot = Boolean(
      initialZen &&
      !assignedCode &&
      !hash.step &&
      !rawRoster &&
      hash.placement !== '1' &&
      hash.book !== '1' &&
      !rememberOn &&
      !restoredTabSession
    );

    var state = {
      mode: 'practice',           // 'practice' | 'placement' | 'capstone' | 'oral_check' | 'minibook' | 'warmup'
      placementSession: null,
      capstoneState: null,
      oralState: null,
      miniBookState: null,
      soundWallOpen: false,
      soundWallGroup: 'all',
      soundWallFocusId: '',
      soundWallOpener: null,
      progressDrawerOpen: false,
      progressDrawerOpener: null,
      drawerCertStep: null,
      builderSheetOpener: null,
      powerUpStrandFilter: '',
      wideSpacing: hash.spacing === '1',
      sessionStartSeq: Number(profile.returnSequence) || 0,
      sessionStartActiveSec: Number(profile.activeSeconds) || 0,
      sessionStartTodayLogSec: Number((profile.weeklyLog && profile.weeklyLog[getTodayLocalKey()]) || 0),
      sessionStreak: 0,
      tileClipPlaying: false,
      lessonStep: 0,
      lessonExIdx: 0,
      tileKeyLast: null,
      activeItem: null,
      branchState: null,
      tactileDraft: null,
      extraItems: [],
      loadedCatPoolNum: 0,
      lastActivityTs: Date.now(),
      hasUserGesture: false,
      audioPlaying: false,
      feedbackText: hash.from === 'cat'
        ? ('Placed at Step ' + profile.currentStep + ' from Word Reading Check. Ready for calm guided practice.')
        : '',
      feedbackKind: hash.from === 'cat' ? 'good' : '',
      activeBuilderSheet: null,
      autoRead: Boolean(profile.autoRead),
      naturalVoice: Boolean(profile.naturalVoice || hash.voice === 'af_heart_fast' || hash.voice === 'heart_fast'),
      audioFirstK1: audioFirstExplicit ? (hash.audiofirst === '1') : (profile.currentStep <= 2),
      audioFirstUserSet: audioFirstExplicit,
      slowPace: Boolean(profile.slowPace),
      quietChimes: false,
      zenMode: initialZen,
      showWelcomeGate: showWelcomeOnBoot,
      welcomeResumeOpen: false,
      welcomeBandStart: 1,
      welcomeBandKey: 'k2',
      zenFinishOpen: false,
      zenFinishStatus: '',
      backpackSavedSeq: -1,
      celebration: null,
      pendingNextOpts: null,
      warmUpState: null,
      speakSeqTimer: null,
      kioskDefaults: kioskDefaults,
      kioskRoster: kioskRoster,
      kioskProfiles: Object.create(null),
      kioskActiveCode: '',
      kioskRestoredCount: 0,
      kioskRestoreStatus: '',
      kioskSearchQuery: '',
      kioskWaitingOnly: false,
      mailbox: {
        config: null,
        sending: false,
        lastSid: '',
        lastLiteSubId: '',
        lastSentAt: 0,
        lastSentResult: null,
        lastError: '',
      },
    };

    function validateTabMailboxConfig(cfg) {
      if (!cfg || typeof cfg !== 'object') return null;
      var ep = validateMailboxEndpoint(cfg.endpoint);
      if (!ep.ok) return null;
      if (cfg.mode === 'lite') {
        var c = String(cfg.code || '').trim().toUpperCase();
        var k = String(cfg.roomKey || '').trim();
        if (!MAILBOX_ROOM_CODE_RE.test(c) || !MAILBOX_ROOM_KEY_RE.test(k)) return null;
        return { mode: 'lite', endpoint: ep.url, code: c, roomKey: k };
      }
      if (cfg.mode === 'full') {
        var pid = String(cfg.packId || '').trim();
        var sec = String(cfg.secret || '').trim();
        var exp = String(cfg.expiresAt || '').trim();
        if (!MAILBOX_PACK_ID_RE.test(pid) || !MAILBOX_SECRET_RE.test(sec)) return null;
        if (exp && !isFinite(Date.parse(exp))) return null;
        return { mode: 'full', endpoint: ep.url, packId: pid, secret: sec, expiresAt: exp || '' };
      }
      return null;
    }

    function saveTabMailboxConfig(cfg) {
      if (kioskRoster.length) return;
      try {
        if (!window.sessionStorage) return;
        if (cfg) window.sessionStorage.setItem(TAB_MAILBOX_KEY, JSON.stringify(cfg));
        else window.sessionStorage.removeItem(TAB_MAILBOX_KEY);
      } catch (_) {}
    }

    function loadTabMailboxConfig() {
      if (kioskRoster.length) return null;
      try {
        var raw = window.sessionStorage && window.sessionStorage.getItem(TAB_MAILBOX_KEY);
        if (!raw) return null;
        return validateTabMailboxConfig(safeJsonParse(raw));
      } catch (_) {
        return null;
      }
    }

    var generators = root.AlloReadingPathwayGenerators || null;
    var deepBanks = root.AlloReadingPathwayDeepBanks || null;
    var expandedModes = root.AlloReadingPathwayExpandedModes || null;
    var miniBooksApi = root.AlloReadingPathwayMiniBooks || null;
    var soundWallApi = root.AlloReadingPathwaySoundWall || root.AlloPathwaySoundWall || null;
    var wordlistApi = (root.AlloModules && root.AlloModules.WordSoundsWordlist) || null;
    var morphBank = root.AlloMorphologyBank || root.AlloPacketsMorphologyBank || null;
    var grammarBank = root.AlloGrammarBank || null;
    var compBank = root.AlloCompPassages || null;
    var bilingual = root.AlloPacketStationBilingual || null;
    var l1Phonology = root.AlloPathwayL1 || root.AlloPacketL1Phonology || null;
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
      saveTabMailboxConfig(parsedMailboxBoot.config);
      state.feedbackText = parsedMailboxBoot.config.mode === 'lite'
        ? ('Google Mailbox Lite turn-in ready (Room ' + parsedMailboxBoot.config.code + '). Press Turn in session when finished.')
        : 'Google Class Mailbox turn-in ready for this tab. Press Turn in session when finished.';
      state.feedbackKind = 'good';
    } else if (parsedMailboxBoot && parsedMailboxBoot.ok === false) {
      mailboxBootError = parsedMailboxBoot.error || 'That mailbox turn-in link could not be loaded.';
    } else if (!kioskRoster.length) {
      var restoredMailbox = loadTabMailboxConfig();
      if (restoredMailbox) {
        state.mailbox.config = restoredMailbox;
      }
    }

    // Optional one-scan QR Hub sync from URL fragment ONLY (#hub=...&syncToken=...).
    // Explicit #hubMode= (or legacy #syncMode=) wins; otherwise AlloDistrictSync auto-detects
    // script.google.com / script.googleusercontent.com as apps_script for zero-preflight sync.
    var bootSyncToken = hash.syncToken || hash.token || '';
    if (hash.hub && bootSyncToken && syncClient) {
      var syncCfg = {
        endpointUrl: hash.hub,
        token: bootSyncToken,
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
      hash.hub || hash.syncToken || hash.token || hash.syncMode || hash.hubMode ||
      hash['lite-turnin'] || hash.mb || hash.practice || hash.mailbox ||
      hash.key || hash.roomKey || hash.secret || hash.packId || hash.url || hash.endpoint ||
      parsedMailboxBoot
    );
    if (hasSensitiveHash && typeof window !== 'undefined' && window.history && typeof window.history.replaceState === 'function') {
      try {
        var cleanParts = [];
        ['step', 'student', 'learner', 'skin', 'zen', 'from', 'builder', 'print', 'voice', 'roster', 'kiosk', 'book', 'placement', 'untimed', 'lang', 'autoread', 'slow', 'strict', 'goal', 'audiofirst', 'spacing'].forEach(function (keepKey) {
          if (hash[keepKey]) cleanParts.push(keepKey + '=' + encodeURIComponent(hash[keepKey]));
        });
        var cleanUrl = window.location.pathname + window.location.search + (cleanParts.length ? ('#' + cleanParts.join('&')) : '');
        window.history.replaceState(stationEntry, '', cleanUrl);
      } catch (_) {}
    }
    var currentStoryPanel = null;
    var listening = null;
    var listenPrefs = { auto: true, words: false };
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
          if (morphBank && s >= 6 && s <= 10) {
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
      state.hasUserGesture = true;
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

    function getDailyUsage(prof) {
      var p = prof || profile;
      var weeklyGoal = Math.max(15, Math.min(120, Number(p && p.weeklyGoalMin) || 45));
      var dailyTargetMin = Math.max(10, Math.round(weeklyGoal / 4));
      var dailyTargetSec = dailyTargetMin * 60;
      var tKey = getTodayLocalKey();
      var log = (p && p.weeklyLog && typeof p.weeklyLog === 'object') ? p.weeklyLog : {};
      var loggedTodaySec = Math.max(0, Number(log[tKey]) || 0);
      var sessionDeltaSec = p === profile
        ? Math.max(0, (Number(p.activeSeconds) || 0) - Number(state.sessionStartActiveSec || 0))
        : 0;
      var baseLoggedToday = p === profile ? Number(state.sessionStartTodayLogSec || 0) : loggedTodaySec;
      var todayActiveSec = Math.max(loggedTodaySec, baseLoggedToday + sessionDeltaSec);
      var todayMinutes = Math.round(todayActiveSec / 60);
      var pct = Math.min(100, Math.round((todayActiveSec / dailyTargetSec) * 100));
      var remainingMinutes = Math.max(0, dailyTargetMin - todayMinutes);
      return {
        todayActiveSec: todayActiveSec,
        todayMinutes: todayMinutes,
        dailyTargetMin: dailyTargetMin,
        remainingMinutes: remainingMinutes,
        pct: pct,
        met: todayActiveSec >= dailyTargetSec,
      };
    }

    function buildMiniGoalRingSvg(pct) {
      var ns = 'http://www.w3.org/2000/svg';
      var clamped = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
      var r = 9;
      var circ = 2 * Math.PI * r;
      var offset = circ * (1 - clamped / 100);
      var svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('width', '24');
      svg.setAttribute('height', '24');
      svg.setAttribute('class', 'pw-zen-goal-ring-svg');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('focusable', 'false');

      var track = document.createElementNS(ns, 'circle');
      track.setAttribute('class', 'pw-goal-ring-track');
      track.setAttribute('cx', '12');
      track.setAttribute('cy', '12');
      track.setAttribute('r', String(r));
      track.setAttribute('fill', 'none');
      track.setAttribute('stroke-width', '3');
      svg.appendChild(track);

      var fill = document.createElementNS(ns, 'circle');
      fill.setAttribute('class', 'pw-goal-ring-fill');
      fill.setAttribute('cx', '12');
      fill.setAttribute('cy', '12');
      fill.setAttribute('r', String(r));
      fill.setAttribute('fill', 'none');
      fill.setAttribute('stroke-width', '3');
      fill.setAttribute('stroke-linecap', 'round');
      fill.setAttribute('stroke-dasharray', circ.toFixed(2));
      fill.setAttribute('stroke-dashoffset', offset.toFixed(2));
      fill.setAttribute('transform', 'rotate(-90 12 12)');
      svg.appendChild(fill);
      return svg;
    }

    function isUpperBand() {
      return (Number(profile.currentStep) || 1) >= 11 || profile.skin === 'cards';
    }

    function updateZenGoalAndMomentum() {
      var daily = getDailyUsage(profile);
      var goalPill = $('pw-zen-goal-pill');
      if (goalPill) {
        clear(goalPill);
        if (typeof document.createElementNS === 'function') {
          goalPill.appendChild(buildMiniGoalRingSvg(daily.pct));
        }
        var labelTxt = 'Today ' + daily.todayMinutes + '/' + daily.dailyTargetMin + 'm' + (daily.met ? ' ✓' : '');
        goalPill.appendChild(el('span', 'pw-zen-goal-label', labelTxt));
        goalPill.classList.toggle('is-goal-met', daily.met);
        goalPill.setAttribute('aria-expanded', state.progressDrawerOpen ? 'true' : 'false');
        goalPill.setAttribute(
          'aria-label',
          'Today\'s reading goal: ' + daily.todayMinutes + ' of ' + daily.dailyTargetMin + ' minutes. Open '
            + (isUpperBand() ? 'My Progress and Milestones.' : 'My Trail and Badges.')
        );
      }
      var momEl = $('pw-zen-momentum');
      if (momEl) {
        var streak = Number(state.sessionStreak) || 0;
        var momText = '';
        var isGoal = false;
        if (daily.met) {
          momText = 'Today\'s goal reached!';
          isGoal = true;
        } else if (streak >= 8) {
          momText = '8 in a row!';
        } else if (streak >= 5) {
          momText = '5 in a row!';
        } else if (streak >= 3) {
          momText = '3 in a row!';
        }
        momEl.hidden = !momText;
        momEl.textContent = momText;
        momEl.classList.toggle('is-goal', isGoal);
      }
    }

    var homeLangSelectEl = $('pw-home-lang');
    var homeLangWrapEl = homeLangSelectEl && homeLangSelectEl.parentNode;
    var homeLangAnchorParent = homeLangWrapEl && homeLangWrapEl.parentNode;
    var homeLangAnchorNext = homeLangWrapEl && homeLangWrapEl.nextSibling;
    var zenOptionsHostEl = $('pw-zen-tools') && $('pw-zen-tools').querySelector('.pw-zen-options');

    function moveHomeLangControl(studentMode) {
      if (!homeLangWrapEl || !homeLangAnchorParent) return;
      if (studentMode && zenOptionsHostEl) {
        if (homeLangWrapEl.parentNode !== zenOptionsHostEl) zenOptionsHostEl.appendChild(homeLangWrapEl);
      } else if (homeLangWrapEl.parentNode !== homeLangAnchorParent) {
        if (homeLangAnchorNext && homeLangAnchorNext.parentNode === homeLangAnchorParent) {
          homeLangAnchorParent.insertBefore(homeLangWrapEl, homeLangAnchorNext);
        } else {
          homeLangAnchorParent.appendChild(homeLangWrapEl);
        }
      }
    }

    function syncHomeLangSelectValue() {
      var sel = $('pw-home-lang');
      if (!sel) return;
      var langVal = profile.homeLanguage || 'en';
      var found = false;
      for (var i = 0; i < sel.options.length; i += 1) {
        if (sel.options[i].value === langVal) { found = true; break; }
      }
      if (!found && /^[a-z]{2,3}(?:-[a-z]{2,4})?$/i.test(langVal)) {
        var extraOpt = el('option', '', langVal.toUpperCase());
        extraOpt.value = langVal;
        sel.appendChild(extraOpt);
      }
      sel.value = langVal;
    }

    function applyBootClearAlerts(rawClearAlert) {
      var raw = String(rawClearAlert || '').trim();
      if (!raw || !Array.isArray(profile.needsTeacherQueue) || !profile.needsTeacherQueue.length) return 0;
      var tokens = raw.split(',').map(function (t) { return t.trim(); }).filter(Boolean);
      if (!tokens.length) return 0;
      var toResolve = [];
      profile.needsTeacherQueue.forEach(function (alert) {
        if (!alert) return;
        var aid = String(alert.id || '').trim();
        var sc = String(alert.skillCode || '').trim();
        var canonical = 'step' + alert.step + ':' + sc;
        var matched = tokens.some(function (tok) {
          if (tok.toLowerCase() === 'all') return true;
          var norm = tok.replace(/^step[_\s-]+(\d+):/i, 'step$1:');
          return tok === aid || norm === aid || tok === canonical || norm === canonical || (sc && tok === sc);
        });
        if (matched && toResolve.indexOf(alert) < 0) toResolve.push(alert);
      });
      var clearedCount = 0;
      toResolve.forEach(function (alert) {
        var did = false;
        if (typeof engine.recordAdHocTeacherCheck === 'function') {
          var chk = engine.recordAdHocTeacherCheck(profile, {
            step: alert.step,
            strand: alert.strand,
            skillCode: alert.skillCode,
            skillName: alert.skillName || alert.skillCode,
            observation: 'independent',
            note: 'Cleared via teacher override link.',
          });
          if (chk) did = true;
        }
        if (typeof engine.resolveTeacherAlert === 'function') {
          if (engine.resolveTeacherAlert(profile, alert.id)) did = true;
        }
        if (did) clearedCount += 1;
      });
      if (clearedCount > 0) {
        persistIfEnabled();
        var clearMsg = 'Teacher cleared ' + clearedCount + (clearedCount === 1 ? ' check-in alert' : ' check-in alerts') + ' — ready for calm practice.';
        setFeedback(clearMsg, 'good');
      }
      return clearedCount;
    }

    function updateUsageStrip() {
      updateZenGoalAndMomentum();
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
      clear(note);
      var rawLang = String(profile.homeLanguage || 'en').trim().toLowerCase();
      var baseLang = rawLang.split(/[-_]/)[0] || 'en';
      var dirText = (bilingual && bilingual.CHECK_INTROS)
        ? (bilingual.CHECK_INTROS[rawLang] || bilingual.CHECK_INTROS[baseLang] || '')
        : '';
      if (baseLang === 'en' || !dirText) {
        note.hidden = true;
        note.removeAttribute('dir');
        note.removeAttribute('lang');
        return;
      }
      var langMeta = bilingual && ((bilingual.LANGUAGES && (bilingual.LANGUAGES[rawLang] || bilingual.LANGUAGES[baseLang]))
        || (bilingual.WORD_SOUND_TEXT_PACKS && (bilingual.WORD_SOUND_TEXT_PACKS[rawLang] || bilingual.WORD_SOUND_TEXT_PACKS[baseLang])));
      var isRtl = Boolean((langMeta && (langMeta.dir === 'rtl' || langMeta.rtl)) || /^(?:ar|fa|ps|ur|he)$/.test(baseLang));
      note.hidden = false;
      note.setAttribute('lang', baseLang);
      note.setAttribute('dir', isRtl ? 'rtl' : 'ltr');
      note.appendChild(el('span', 'pw-bilingual-text', dirText));
      var listenBtn = el('button', 'pw-btn pw-btn-quiet pw-btn-listen pw-bilingual-listen');
      listenBtn.type = 'button';
      listenBtn.id = 'pw-bilingual-listen';
      listenBtn.setAttribute('data-pw-bilingual-listen', baseLang);
      listenBtn.setAttribute('dir', 'ltr');
      var iconSpan = el('span', '', '🔊 ');
      iconSpan.setAttribute('aria-hidden', 'true');
      listenBtn.appendChild(iconSpan);
      listenBtn.appendChild(document.createTextNode('Listen (Directions)'));
      listenBtn.addEventListener('click', function () {
        markUserActive();
        speakDirectionsInHomeLanguage(dirText, baseLang);
      });
      note.appendChild(listenBtn);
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
      var forms = generators.getCapstonesForStep(s);
      if (s >= 11 && Array.isArray(forms) && forms.length) {
        var storyHist = (profile.attemptHistory || []).filter(function (h) {
          return h && h.step === s && h.outcome === 'story_check' && h.storyForm;
        });
        var completedForms = Object.create(null);
        var hasFormD = false;
        storyHist.forEach(function (h) {
          if (h.storyForm === 'D') hasFormD = true;
          var mf = forms.find(function (f) { return f.form === h.storyForm; });
          var qLen = mf && Array.isArray(mf.questions) ? mf.questions.length : 2;
          if (h.storyIndex == null || Number(h.storyIndex) >= qLen - 1) {
            completedForms[h.storyForm] = true;
          }
        });
        if (hasFormD || forms.every(function (f) { return completedForms[f.form]; })) {
          forms = generators.getCapstonesForStep(s, { includeAlt: true });
        }
      }
      var cs = engine.openStoryCheck(profile, forms);
      if (!cs) {
        setFeedback('No Story Check found for this step.', '');
        return;
      }
      stopNarration();
      collapseStartFold();
      state.showWelcomeGate = false;
      state.celebration = null;
      state.pendingNextOpts = null;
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
      if (result.correct) state.sessionStreak += 1;
      else state.sessionStreak = 0;
      updateZenGoalAndMomentum();
      if (!result.complete) {
        persistIfEnabled();
        setFeedback(result.correct ? 'Check the next question.' : 'Reread the story for the next question.', result.correct ? 'good' : '');
        renderAll();
        if (currentStoryPanel) currentStoryPanel.heading.focus();
        return;
      }
      var passed = result.passed;
      var message = (result.practice ? 'Story practice' : 'Story Check') + ' finished. ' + cs.right + ' of ' + cap.questions.length + ' right.';
      var firstMissed = cs.answers.find(function (a) { return !a.correct; });
      if (result.practice) message += ' Your first result is saved. Come back another day for a new check.';
      else if (passed) message += ' Step ' + cap.step + ' Story badge earned!';
      else message += ' Reread and look for a clue about this question.' + (firstMissed && firstMissed.prompt ? (' ' + firstMissed.prompt) : '');
      var unlockedNewStep = profile.currentStep !== cap.step;
      if (unlockedNewStep) {
        if (profile.currentStep >= 11) profile.skin = 'cards';
        var nextMs = getMs(profile.currentStep);
        var useMilestoneTone = (profile.skin === 'cards' || cap.step >= 11);
        message += ' You unlocked Step ' + profile.currentStep + '.';
        populateStepSelect();
        state.mode = 'practice';
        state.capstoneState = null;
        state.celebration = {
          kind: 'step',
          step: cap.step,
          nextStep: nextMs ? nextMs.step : profile.currentStep,
          title: useMilestoneTone ? ('Milestone Complete! Step ' + cap.step + ' Done') : ('Lantern Lit! Step ' + cap.step + ' Complete'),
          subtitle: 'You earned your Step ' + cap.step + ' Story badge and unlocked Step ' + (nextMs ? nextMs.step : profile.currentStep) + (nextMs && nextMs.name ? (' (' + nextMs.name + ')') : '') + '.',
        };
        state.pendingNextOpts = { step: profile.currentStep };
        playChime('step');
      }
      persistIfEnabled();
      flushSyncNow();
      setFeedback(message, passed ? 'good' : '');
      if (unlockedNewStep && state.celebration) {
        stopNarration();
        renderAll();
      } else {
        loadNextPracticeItem({ step: profile.currentStep });
        focusReadingHeading('pw-stage-heading');
      }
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
    function setAudioPlayingUi(playing) {
      state.audioPlaying = Boolean(playing);
      var stopBtn = $('pw-zen-stop-audio');
      if (stopBtn) stopBtn.hidden = !state.audioPlaying;
    }

    function playRecording(uri, fallbackText, ticket, finished, fallbackFinished) {
      if (ticket !== audioTicket) return false;
      if (isSrQuiet() && !userInitiated) return false;
      var failed = false;
      function fallback(err) {
        if (failed || ticket !== audioTicket) return false;
        failed = true;
        setAudioPlayingUi(false);
        if (err && err.name === 'NotAllowedError') {
          clearSpeakingHighlights();
          if (speech && speech.notice) speech.notice('Tap the listen button to start audio.');
          return false;
        }
        return speakText(fallbackText, afterFallback, clearSpeakingHighlights);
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
          setAudioPlayingUi(false);
          if (finished) finished();
          else clearSpeakingHighlights();
        };
        setAudioPlayingUi(true);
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
    var TILE_PHONEME_ALIASES = {
      ai: 'ay', ea: 'ee', oi: 'oy', ou: 'ow', tch: 'ch', dge: 'j',
      kn: 'n', wr: 'r', igh: 'ie', ew: 'ue',
      'a_e': 'ay', 'a-e': 'ay', 'e_e': 'ee', 'e-e': 'ee',
      'i_e': 'ie', 'i-e': 'ie', 'o_e': 'oa', 'o-e': 'oa',
      'u_e': 'ue', 'u-e': 'ue', ff: 'f', ll: 'l', ss: 's', zz: 'z',
    };
    var TILE_PHONEME_SPEECH = {
      a: 'short a', e: 'short e', i: 'short i', o: 'short o', u: 'short u',
      ay: 'long a', ee: 'long e', ie: 'long i', oa: 'long o', ue: 'long u',
      oo_short: 'short oo', oo: 'oo', oi: 'oy', oy: 'oy', ou: 'ow', ow: 'ow',
      ar: 'ar', er: 'er', ir: 'er', ur: 'er', or: 'or',
      sh: 'shh', ch: 'ch', th: 'th', wh: 'wh', ng: 'ng', ck: 'k', ph: 'f',
      schwa: 'uh',
    };
    function playTilePhonemeCue(tile) {
      var raw = String(tile || '').trim();
      if (!raw || state.quietChimes) return;
      if ((state.audioPlaying || (activeAudioEl && !activeAudioEl.paused)) && !state.tileClipPlaying) return;
      if (typeof window !== 'undefined' && window.speechSynthesis && window.speechSynthesis.speaking && !state.tileClipPlaying) return;
      var low = raw.toLowerCase();
      var key = Object.prototype.hasOwnProperty.call(TILE_PHONEME_ALIASES, low) ? TILE_PHONEME_ALIASES[low] : low;
      if (key.length > 4 && key !== 'schwa' && key !== 'oo_short') return;
      loadPhonemeBank().then(function (pBank) {
        if (state.quietChimes) return;
        if ((state.audioPlaying || (activeAudioEl && !activeAudioEl.paused)) && !state.tileClipPlaying) return;
        if (typeof window !== 'undefined' && window.speechSynthesis && window.speechSynthesis.speaking && !state.tileClipPlaying) return;
        if (pBank && pBank[key]) {
          playPhonemeClip(key, raw, function () {
            state.tileClipPlaying = false;
            clearSpeakingHighlights();
          });
          state.tileClipPlaying = true;
          return;
        }
        var cueSpeech = Object.prototype.hasOwnProperty.call(TILE_PHONEME_SPEECH, key) ? TILE_PHONEME_SPEECH[key] : raw;
        var started = speakText(cueSpeech, function () {
          state.tileClipPlaying = false;
          clearSpeakingHighlights();
        }, function () {
          state.tileClipPlaying = false;
          if (speech && typeof speech.notice === 'function') speech.notice('');
          clearSpeakingHighlights();
        });
        if (started) state.tileClipPlaying = true;
      }).catch(function () {});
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
          if (!uri) return speakText([phrase].concat(order).join(' '), finished, clearSpeakingHighlights);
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
        .replace(/(^|[^a-zA-Z0-9])\/([a-zA-Z]{1,4})\/(?![a-zA-Z0-9])/g, '$1sound $2')
        .replace(/([a-zA-Z][a-zA-Z0-9'-]*)\s*\/\s*(?=[a-zA-Z])/g, '$1 or ')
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

    function playPathwayRecordedLine(shardName, clipKey, fallbackSpeakFn, finishedFn) {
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
            a.addEventListener('ended', function () {
              if (myToken !== activePlaybackToken) return;
              activeAudioEl = null;
              setAudioPlayingUi(false);
              if (typeof finishedFn === 'function') finishedFn();
              else clearSpeakingHighlights();
            });
            a.addEventListener('error', function () {
              if (myToken === activePlaybackToken) {
                setAudioPlayingUi(false);
                fallback();
              }
            });
            setAudioPlayingUi(true);
            var p = a.play();
            if (p && typeof p.catch === 'function') {
              p.catch(function (err) {
                if (myToken !== activePlaybackToken) return;
                setAudioPlayingUi(false);
                if (err && err.name === 'NotAllowedError') {
                  clearSpeakingHighlights();
                  if (speech && speech.notice) speech.notice('Tap the listen button to start audio.');
                  return;
                }
                fallback();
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

    // ==================== ROUND 2: PRE-RECORDED DEEP-BANK AUDIO SHARD BRIDGE ====================
    // Lazily loads bundled pre-recorded audio from packets_comp_audio_shards/,
    // packets_gram_audio_shards/, and packets_morph_context_audio.js for Pathway items,
    // with clean fallback to speechSynthesis when a clip or shard is unavailable.
    var DEEP_GRAM_SHARDS = {
      elem: 'packets_gram_audio_shards/elem.js',
      bridge: 'packets_gram_audio_shards/bridge.js',
      builder: 'packets_gram_audio_shards/builder.js',
      advanced: 'packets_gram_audio_shards/advanced.js',
    };
    var deepGramPromises = Object.create(null);
    var deepMorphPromise = null;
    var deepCompIndexPromise = null;
    var deepCompShardPromises = Object.create(null);
    var deepCompShardCache = Object.create(null);

    function loadLazyScriptOnce(src, cacheMap, key) {
      if (cacheMap && cacheMap[key]) return cacheMap[key];
      var host = typeof document !== 'undefined' ? (document.head || document.body || document.documentElement) : null;
      if (!host || typeof document.createElement !== 'function') return Promise.resolve(false);
      var p = new Promise(function (resolve) {
        try {
          var s = document.createElement('script');
          s.src = src;
          s.async = true;
          s.addEventListener('load', function () { resolve(true); });
          s.addEventListener('error', function () {
            if (cacheMap) delete cacheMap[key];
            resolve(false);
          });
          host.appendChild(s);
        } catch (_) {
          if (cacheMap) delete cacheMap[key];
          resolve(false);
        }
      });
      if (cacheMap) cacheMap[key] = p;
      return p;
    }

    function inferGramAudioZone(item) {
      var unitId = String((item && item.skillCode) || '').replace(/^syntax_(?:edit_)?/, '');
      if (unitId.indexOf('gram_elem_') === 0) return 'elem';
      if (/_z1_/.test(unitId)) return 'bridge';
      if (/_z2_/.test(unitId)) return 'builder';
      if (/_z3_/.test(unitId)) return 'advanced';
      var st = Number(item && item.step) || 9;
      if (st <= 8) return 'elem';
      if (st <= 12) return 'bridge';
      if (st <= 14) return 'builder';
      return 'advanced';
    }

    function ensureGramAudioShard(zone) {
      var z = DEEP_GRAM_SHARDS[zone] ? zone : 'bridge';
      if (root.AlloGramModelAudio && root.AlloGramModelAudio.loadedZones && root.AlloGramModelAudio.loadedZones[z]) {
        return Promise.resolve(true);
      }
      return loadLazyScriptOnce(DEEP_GRAM_SHARDS[z], deepGramPromises, z);
    }

    function ensureMorphContextAudio() {
      if (root.AlloMorphContextAudio && root.AlloMorphContextAudio.sets) return Promise.resolve(true);
      if (deepMorphPromise) return deepMorphPromise;
      deepMorphPromise = loadLazyScriptOnce('packets_morph_context_audio.js', null, '');
      return deepMorphPromise;
    }

    function ensureCompAudioShard(passageId) {
      var pid = String(passageId || '').trim();
      if (!pid || typeof fetch !== 'function') return Promise.resolve(null);
      if (deepCompShardCache[pid]) return Promise.resolve(deepCompShardCache[pid]);
      if (deepCompShardPromises[pid]) return deepCompShardPromises[pid];
      if (!deepCompIndexPromise) {
        deepCompIndexPromise = fetch('packets_comp_audio_shards/index.json')
          .then(function (r) { return r && r.ok ? r.json() : null; })
          .catch(function () { return null; });
      }
      deepCompShardPromises[pid] = deepCompIndexPromise.then(function (idx) {
        var entry = idx && idx.passages && idx.passages[pid];
        if (!entry || !entry.file) return null;
        return fetch('packets_comp_audio_shards/' + entry.file)
          .then(function (r) { return r && r.ok ? r.json() : null; })
          .then(function (sh) {
            if (sh && sh.clips) deepCompShardCache[pid] = sh;
            return sh && sh.clips ? sh : null;
          })
          .catch(function () { return null; });
      });
      return deepCompShardPromises[pid];
    }

    function resolveDeepBankAudioClip(item, opts) {
      if (!item || typeof item !== 'object') return Promise.resolve('');
      var o = opts || {};
      var src = String(item.source || '');
      if (src === 'grammar_bank') {
        var zone = inferGramAudioZone(item);
        return ensureGramAudioShard(zone).then(function () {
          var store = root.AlloGramModelAudio;
          if (!store) return '';
          var origId = String(item.id || '').replace(/^(?:pu_s\d+_)?gram_(?:cloze|mc|spot)_/, '');
          var rec = store.items && store.items[origId];
          if (rec && typeof rec.audio === 'string' && rec.audio.indexOf('data:audio/') === 0) return rec.audio;
          var unitId = String(item.skillCode || '').replace(/^syntax_(?:edit_)?/, '');
          var uRec = store.units && store.units[unitId];
          if (uRec && typeof uRec.before === 'string' && uRec.before.indexOf('data:audio/') === 0) return uRec.before;
          return '';
        });
      }
      if (src === 'morphology_bank') {
        var wordKey = String(item.targetWord || '').trim().toLowerCase();
        if (!wordKey) return Promise.resolve('');
        return ensureMorphContextAudio().then(function () {
          var store = root.AlloMorphContextAudio;
          if (!store || !store.sets) return '';
          var setKeys = Object.keys(store.sets);
          for (var i = 0; i < setKeys.length; i += 1) {
            var setObj = store.sets[setKeys[i]];
            var clip = setObj && setObj.clips && setObj.clips[wordKey];
            if (typeof clip === 'string' && clip.indexOf('data:audio/') === 0) return clip;
          }
          return '';
        });
      }
      if (src === 'comp_passages' && item.passage && item.passage.id) {
        return ensureCompAudioShard(item.passage.id).then(function (sh) {
          if (!sh || !sh.clips) return '';
          var pIdx = Math.max(0, Number(o.paragraphIndex != null ? o.paragraphIndex : (item.passage.evidenceParagraph || 1)) - 1);
          var sIdx = Math.max(0, Number(o.sentenceIndex != null ? o.sentenceIndex : 0));
          var candKeys = ['s_' + pIdx + '_' + sIdx, 's_' + pIdx + '_0', 's_0_0'];
          for (var k = 0; k < candKeys.length; k += 1) {
            var uri = sh.clips[candKeys[k]];
            if (typeof uri === 'string' && uri.indexOf('data:audio/') === 0) return uri;
          }
          return '';
        });
      }
      return Promise.resolve('');
    }

    function playDeepBankAudio(item, opts, fallbackFn, finishedFn) {
      var fallback = typeof fallbackFn === 'function' ? fallbackFn : function () {};
      stopAudio();
      var myToken = activePlaybackToken;
      return resolveDeepBankAudioClip(item, opts).then(function (uri) {
        if (myToken !== activePlaybackToken) return false;
        if (uri && typeof Audio === 'function') {
          try {
            var a = new Audio(uri);
            a.playbackRate = state.slowPace ? 0.85 : 1.0;
            activeAudioEl = a;
            a.addEventListener('ended', function () {
              if (myToken !== activePlaybackToken) return;
              activeAudioEl = null;
              setAudioPlayingUi(false);
              if (typeof finishedFn === 'function') finishedFn();
              else clearSpeakingHighlights();
            });
            a.addEventListener('error', function () {
              if (myToken === activePlaybackToken) {
                setAudioPlayingUi(false);
                fallback();
              }
            });
            setAudioPlayingUi(true);
            var p = a.play();
            if (p && typeof p.catch === 'function') {
              p.catch(function (err) {
                if (myToken !== activePlaybackToken) return;
                setAudioPlayingUi(false);
                if (err && err.name === 'NotAllowedError') {
                  clearSpeakingHighlights();
                  if (speech && speech.notice) speech.notice('Tap the listen button to start audio.');
                  return;
                }
                fallback();
              });
            }
            return true;
          } catch (_) {
            setAudioPlayingUi(false);
          }
        }
        if (myToken === activePlaybackToken) fallback();
        return false;
      }).catch(function () {
        if (myToken === activePlaybackToken) fallback();
        return false;
      });
    }

    root.AlloReadingPathwayDeepAudio = {
      inferGramAudioZone: inferGramAudioZone,
      ensureGramAudioShard: ensureGramAudioShard,
      ensureMorphContextAudio: ensureMorphContextAudio,
      ensureCompAudioShard: ensureCompAudioShard,
      resolveDeepBankAudioClip: resolveDeepBankAudioClip,
    };

    var speech = root.AlloPathwaySpeech && root.AlloPathwaySpeech.create('pw', {
      stop: stopNarration,
      preview: function () { speakText('Let us read together.'); },
      useHeart: function () { return state.naturalVoice; },
      setHeart: function (on) {
        state.naturalVoice = profile.naturalVoice = on;
        persistIfEnabled();
      },
      onStateChange: setAudioPlayingUi,
    });

    function stopAudio() {
      activePlaybackToken += 1;
      audioTicket++;
      state.tileClipPlaying = false;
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
      setAudioPlayingUi(false);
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

    function speakText(text, finished, failed) {
      var cleaned = cleanForSpeech(text);
      if (!cleaned) {
        clearSpeakingHighlights();
        if (failed) failed();
        return false;
      }
      stopAudio();
      var onDone = function () {
        setAudioPlayingUi(false);
        if (finished) finished();
        else clearSpeakingHighlights();
      };
      var onFail = function () {
        setAudioPlayingUi(false);
        clearSpeakingHighlights();
        if (failed) failed();
      };
      if (speech) {
        return speech.speak(cleaned, state.slowPace ? 0.85 : 0.96, onDone, onFail);
      }
      // Fallback when packets_pathway_speech.js is not loaded (e.g. minimal unit harness)
      var myToken = activePlaybackToken;
      if (state.naturalVoice && root._kokoroFastTTS && typeof root._kokoroFastTTS.speak === 'function') {
        try {
          var res = root._kokoroFastTTS.speak(cleaned, 'af_heart_fast', state.slowPace ? 0.85 : 1.0);
          if (res && typeof res.then === 'function') {
            setAudioPlayingUi(true);
            res.then(function (out) {
              if (myToken !== activePlaybackToken) return;
              if (typeof out === 'string' && typeof Audio === 'function') {
                var a = new Audio(out);
                activeAudioEl = a;
                a.addEventListener('ended', onDone);
                a.addEventListener('error', onFail);
                var p = a.play();
                if (p && typeof p.catch === 'function') p.catch(onFail);
              } else onDone();
            }).catch(onFail);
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
          utt.onend = onDone;
          utt.onerror = onFail;
          setAudioPlayingUi(true);
          window.speechSynthesis.speak(utt);
          return true;
        }
      } catch (_) {}
      onFail();
      return false;
    }

    function speakDirectionsInHomeLanguage(text, langCode) {
      var cleaned = String(text || '').trim();
      var reqLang = String(langCode || profile.homeLanguage || 'en').trim().toLowerCase().split(/[-_]/)[0] || 'en';
      if (!cleaned) return false;
      stopAudio();
      var rate = state.slowPace ? 0.85 : 0.96;
      var onDone = function () { setAudioPlayingUi(false); };
      var onFail = function () { setAudioPlayingUi(false); };
      if (speech && typeof speech.speak === 'function') {
        return speech.speak(cleaned, rate, onDone, onFail, reqLang);
      }
      try {
        if (window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
          var voices = Array.from(window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : []);
          var re = new RegExp('^' + reqLang.replace(/[^a-z]/g, '') + '(?:[-_]|$)', 'i');
          var match = voices.find(function (v) { return v && v.localService === true && re.test(String(v.lang || '')); });
          if (match) {
            var utt = new window.SpeechSynthesisUtterance(cleaned);
            utt.voice = match;
            utt.lang = match.lang;
            utt.rate = rate;
            utt.onend = onDone;
            utt.onerror = onFail;
            setAudioPlayingUi(true);
            window.speechSynthesis.speak(utt);
            return true;
          }
        }
      } catch (_) {}
      var st = $('pw-speech-status');
      if (st) {
        st.textContent = 'Speech is unavailable — no local on-device voice is installed for this language. Check your device voices or ask someone to read with you.';
        st.hidden = false;
      }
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

    function buildAudioRow(config) {
      var row = el('div', 'pw-audio-row');
      var listenBtn = el('button', 'pw-btn pw-btn-quiet pw-btn-listen', config.promptLabel || 'Listen to question');
      listenBtn.type = 'button';
      listenBtn.setAttribute('data-pw-listen', 'prompt');
      function playPromptChain() {
        var afterWord = clearSpeakingHighlights;
        if (config.chainChoicesOnPrompt && Array.isArray(config.choices) && config.choices.length) {
          afterWord = function () { afterSpeech(function () { speakChoicesWithHighlight(config.choices); }); };
        }
        if (config.promptWord && config.promptSpeech) {
          speakText(
            config.promptSpeech,
            function () { afterSpeech(function () { playWordClip(config.promptWord, config.audioDataUri || '', afterWord); }); },
            function () { playWordClip(config.promptWord, config.audioDataUri || '', afterWord); }
          );
        } else if (config.promptWord) playWordClip(config.promptWord, config.audioDataUri || '', afterWord);
        else if (config.pictureLines) playPictureAudio('lines', config.pictureLines);
        else speakText(config.promptSpeech);
      }
      listenBtn.addEventListener('click', function () {
        if (config.fullQuestion) { speakCurrentActivePrompt(); return; }
        if (config.onListen) config.onListen();
        if (config.recordedShard && config.recordedKey) {
          playPathwayRecordedLine(config.recordedShard, config.recordedKey, playPromptChain);
        } else if (config.deepAudioItem) {
          playDeepBankAudio(config.deepAudioItem, config.deepAudioOpts, playPromptChain);
        } else {
          playPromptChain();
        }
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
      document.querySelectorAll('#pw-stage-host .is-speaking, #pw-soundwall-drawer .is-speaking').forEach(function (n) {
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

    function speakCurrentActivePrompt(automatic) {
      clearSpeakingHighlights();
      if (state.showWelcomeGate || state.celebration) return;
      if (state.kioskRoster.length && !state.kioskActiveCode) return;
      if (state.mode !== 'placement' && state.mode !== 'practice') {
        var listen = document.querySelector('#pw-stage-host [data-pw-listen="prompt"]');
        if (listen) listen.click();
        return;
      }
      var h3 = document.querySelector('#pw-stage-host h3');
      if (h3) h3.classList.add('is-speaking');
      if (state.mode === 'placement' && state.placementSession && !state.placementSession.done) {
        var pi = engine.getCurrentPlacementItem(state.placementSession);
        if (pi) speakText(pi.prompt + '. ' + pi.stimulus, clearSpeakingHighlights, clearSpeakingHighlights);
        else clearSpeakingHighlights();
        return;
      }
      var it = state.activeItem;
      var br = state.branchState;
      if (!it || !br) {
        clearSpeakingHighlights();
        return;
      }
      if (it.itemType === 'picture_sound_match') {
        readPictureRound(it, br.phase);
        return;
      }
      if (br.phase === 'micro_lesson') {
        var ml = it.microLesson;
        var mlFallback = function () {
          speakText(ml.ruleTitle + '. ' + ml.ruleBody + '. ' + ml.checkPrompt + '. ' + (ml.checkAudioWord || ml.checkStimulus || ''), clearSpeakingHighlights, clearSpeakingHighlights);
        };
        if (it.id) {
          playPathwayRecordedLine(Number(it.step) >= 11 ? 'powerup_rules' : 'core_rules', 'rule:' + it.id, mlFallback, clearSpeakingHighlights);
        } else {
          mlFallback();
        }
      } else if (br.phase === 'guided') {
        var scaf = document.querySelector('#pw-stage-host .pw-scaffold-box');
        if (scaf) scaf.classList.add('is-speaking');
        speakText(it.prompt + '. Tip: ' + it.guidedHint, clearSpeakingHighlights, clearSpeakingHighlights);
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
            speakText(dictFilled || it.prompt, done, clearSpeakingHighlights);
          }, done);
        } else if (it.letterKey && it.targetWord) {
          var targetWord = it.targetWord;
          speakText(
            it.prompt,
            function () { afterSpeech(function () { playWordClip(targetWord, '', done); }); },
            function () { playWordClip(targetWord, '', done); }
          );
        } else if (it.phonemeKey) {
          playPhonemeClip(it.phonemeKey, it.prompt, done);
        } else {
          speakText(it.prompt + '. ' + (it.guidedPreview ? '' : (it.stimulus || '')), done, clearSpeakingHighlights);
        }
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
              || (Array.isArray(loaded.profile.completedItemIds) && loaded.profile.completedItemIds.length > 0)
              || (Array.isArray(loaded.profile.oralChecks) && loaded.profile.oralChecks.length > 0)
              || Boolean(loaded.profile.placement)) {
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
      state.kioskRestoreStatus = '';
      state.kioskSearchQuery = '';
      state.kioskWaitingOnly = false;
      setFeedback('Cleared this tab\'s station session. Ready for a new reading group.', '');
      renderRosterKiosk();
    }

    restoreKioskSession();

    function persistIfEnabled() {
      saveKioskSession();
      if (!state.kioskRoster.length) {
        try {
          if (window.sessionStorage) {
            window.sessionStorage.setItem(TAB_SESSION_KEY, engine.exportBackpack(profile, true));
          }
        } catch (_) {}
      }
      if (!rememberOn || state.kioskRoster.length) return;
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
      } catch (_) {
        syncRememberControls(false);
        setFeedback('Could not remember this reader on this device. Save a backpack before leaving.', '');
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
        if (window.sessionStorage) window.sessionStorage.removeItem(TAB_SESSION_KEY);
      } catch (_) { setFeedback('Could not erase this saved reader.', ''); return false; }
      rememberOn = false;
      if (rememberBox) rememberBox.checked = false;
      if ($('pw-erase-device')) $('pw-erase-device').disabled = true;
      if ($('pw-erase-confirm')) $('pw-erase-confirm').hidden = true;
      return true;
    }

    function collapseStartFold() {
      var fold = $('pw-start-fold');
      if (fold) fold.open = false;
    }

    function closeDrawers(exceptId) {
      if (exceptId !== 'pw-soundwall-drawer' && state.soundWallOpen) {
        state.soundWallOpen = false;
        state.soundWallFocusId = '';
        renderSoundWallDrawer();
      }
      if (exceptId !== 'pw-progress-drawer' && state.progressDrawerOpen) {
        state.progressDrawerOpen = false;
        state.drawerCertStep = null;
        renderProgressDrawer();
      }
      if (exceptId !== 'pw-zen-finish-panel' && state.zenFinishOpen) {
        state.zenFinishOpen = false;
        state.zenFinishStatus = '';
        renderZenFinishPanel();
      }
      if (exceptId !== 'pw-minibook-drawer') {
        var mbDrawer = $('pw-minibook-drawer');
        if (mbDrawer) mbDrawer.hidden = true;
      }
    }

    function formatActiveDuration(sec) {
      var s = Math.max(0, Math.round(Number(sec) || 0));
      var m = Math.floor(s / 60);
      var r = s % 60;
      return m > 0 ? (m + 'm ' + r + 's') : (r + 's');
    }

    var SW_PATTERN_ALIASES = {
      a: 'short_a', e: 'short_e', i: 'short_i', o: 'short_o', u: 'short_u',
      short_a: 'short_a', short_e: 'short_e', short_i: 'short_i', short_o: 'short_o', short_u: 'short_u',
      ay: 'long_a', ai: 'long_a', a_e: 'long_a', long_a: 'long_a',
      ee: 'long_e', ea: 'long_e', e_e: 'long_e', long_e: 'long_e',
      ie: 'long_i', igh: 'long_i', i_e: 'long_i', long_i: 'long_i',
      oa: 'long_o', ow: 'long_o', o_e: 'long_o', long_o: 'long_o',
      oo: 'long_u', ue: 'long_u', ew: 'long_u', u_e: 'long_u', long_u: 'long_u',
      oi: 'oi', oy: 'oi', ar: 'ar',
      sh: 'sh', ch: 'ch', tch: 'ch', th: 'th', ng: 'ng', ck: 'k', ph: 'f',
      wh: 'w', kn: 'n', wr: 'r', dge: 'j',
      p: 'p', b: 'b', t: 't', d: 'd', k: 'k', g: 'g', m: 'm', n: 'n',
      f: 'f', v: 'v', s: 's', z: 'z', h: 'h', j: 'j', l: 'l', r: 'r', w: 'w', y: 'y',
    };

    function resolveSoundWallCardForItem(it) {
      var swApi = soundWallApi || root.AlloReadingPathwaySoundWall || root.AlloPathwaySoundWall;
      if (!it || !swApi || !Array.isArray(swApi.SOUND_CARDS)) return null;
      var stepNum = Number(it.step) || 1;
      if (stepNum >= 11) return null;
      if (it.strand === 'comprehension') return null;
      if ((it.strand === 'vocabulary' || it.strand === 'structural') && !it.phonemeKey) return null;
      var cards = swApi.SOUND_CARDS;
      var findCardById = function (id) {
        if (!id) return null;
        var low = String(id).toLowerCase().trim();
        for (var i = 0; i < cards.length; i += 1) {
          if (String(cards[i].id || '').toLowerCase() === low) return cards[i];
        }
        return null;
      };
      var matchToken = function (rawTok) {
        var tok = String(rawTok || '').toLowerCase().trim().replace(/^\/+|\/+$/g, '').replace(/^-+/, '');
        if (!tok) return null;
        if (Object.prototype.hasOwnProperty.call(SW_PATTERN_ALIASES, tok)) {
          var aliased = findCardById(SW_PATTERN_ALIASES[tok]);
          if (aliased) return aliased;
        }
        for (var i = 0; i < cards.length; i += 1) {
          var c = cards[i];
          if (String(c.id || '').toLowerCase() === tok || String(c.phonemeKey || '').toLowerCase() === tok) return c;
          var sp = Array.isArray(c.spellings) ? c.spellings : (Array.isArray(c.graphemes) ? c.graphemes : []);
          for (var j = 0; j < sp.length; j += 1) {
            var cleanSp = String(sp[j] || '').toLowerCase().replace(/\s*\([^)]*\)/g, '').replace(/^-/, '').trim();
            if (cleanSp && cleanSp === tok) return c;
          }
        }
        return null;
      };
      if (it.phonemeKey) {
        var byPk = matchToken(it.phonemeKey);
        if (byPk) return byPk;
      }
      var textSources = [
        it.visualCue,
        it.stimulus,
        it.microLesson && it.microLesson.ruleTitle,
        it.microLesson && it.microLesson.ruleBody,
      ];
      if (it.microLesson && Array.isArray(it.microLesson.workedExamples)) {
        it.microLesson.workedExamples.forEach(function (ex) {
          if (ex && ex.breakdown) textSources.push(ex.breakdown);
          if (ex && ex.cue) textSources.push(ex.cue);
        });
      }
      for (var ti = 0; ti < textSources.length; ti += 1) {
        var srcTxt = String(textSources[ti] || '');
        if (!srcTxt || srcTxt.indexOf('[') < 0) continue;
        var re = /\[([^\]]{1,8})\]/g;
        var m;
        while ((m = re.exec(srcTxt)) !== null) {
          var byBracket = matchToken(m[1]);
          if (byBracket) return byBracket;
        }
      }
      if (it.letterKey) {
        var byLt = matchToken(it.letterKey);
        if (byLt) return byLt;
      }
      var sk = String(it.skillCode || '').toLowerCase();
      if (sk) {
        var skMatch = /(?:^|_)(short_[aeiou]|long_[aeiou]|vce_[aeiou]|silent_e_[aeiou]|a_e|e_e|i_e|o_e|u_e|sh|ch|tch|th|wh|ck|ng|dge|ai|ay|ee|ea|oa|oo|oi|oy|ar|kn|wr|ph)(?:_|$)/.exec(sk);
        if (skMatch) {
          var normSk = skMatch[1].replace(/^vce_/, 'long_').replace(/^silent_e_/, 'long_');
          var bySk = matchToken(normSk);
          if (bySk) return bySk;
        }
        if (/soft_c/.test(sk)) return findCardById('s');
        if (/soft_g/.test(sk)) return findCardById('j');
        var singleSk = /(?:initial|final|letter|sound|pic_match)_([a-z])(?:_|$)/.exec(sk);
        if (singleSk) {
          var bySingle = matchToken(singleSk[1]);
          if (bySingle) return bySingle;
        }
      }
      return null;
    }

    function openSoundWallAtCard(cardId, openerEl) {
      if (!soundWallApi && !(root.AlloReadingPathwaySoundWall || root.AlloPathwaySoundWall)) return;
      closeDrawers('pw-soundwall-drawer');
      state.soundWallOpen = true;
      state.soundWallGroup = 'all';
      state.soundWallFocusId = String(cardId || '');
      state.soundWallOpener = openerEl || null;
      renderSoundWallDrawer();
      var drawer = $('pw-soundwall-drawer');
      var targetBtn = drawer && state.soundWallFocusId
        ? drawer.querySelector('[data-sw-phoneme="' + state.soundWallFocusId + '"]')
        : null;
      var targetCard = drawer && state.soundWallFocusId
        ? drawer.querySelector('[data-sw-card="' + state.soundWallFocusId + '"]')
        : null;
      if (targetCard && typeof targetCard.scrollIntoView === 'function') {
        try { targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (_) {}
      }
      if (targetBtn && typeof targetBtn.focus === 'function') {
        try { targetBtn.focus({ preventScroll: true }); } catch (_) {}
      } else {
        focusReadingHeading('pw-soundwall-heading');
      }
    }

    function buildSoundWallJumpButton(it) {
      var card = resolveSoundWallCardForItem(it);
      if (!card) return null;
      var label = card.label || card.symbol || ('/' + card.phonemeKey + '/');
      var btn = el('button', 'pw-btn pw-btn-quiet pw-sw-jump-btn', 'See ' + label + ' on Sound Wall');
      btn.type = 'button';
      btn.setAttribute('data-pw-sw-jump', card.id);
      btn.addEventListener('click', function () {
        markUserActive();
        openSoundWallAtCard(card.id, btn);
      });
      return btn;
    }

    function buildOralTrendSvg(checks) {
      if (typeof document.createElementNS !== 'function' || !Array.isArray(checks) || !checks.length) return null;
      var recent = checks.slice(-6);
      var ns = 'http://www.w3.org/2000/svg';
      var w = 360;
      var h = 128;
      var padL = 34;
      var padR = 20;
      var padT = 22;
      var padB = 26;
      var plotW = w - padL - padR;
      var plotH = h - padT - padB;
      var vals = recent.map(function (c) { return Math.max(0, Number(c.wcpm) || 0); });
      var minV = Math.min.apply(null, vals);
      var maxV = Math.max.apply(null, vals);
      var lo = Math.max(0, Math.floor((minV - 10) / 10) * 10);
      var hi = Math.max(lo + 20, Math.ceil((maxV + 10) / 10) * 10);

      var mk = function (tag, attrs) {
        var n = document.createElementNS(ns, tag);
        if (attrs) Object.keys(attrs).forEach(function (k) { n.setAttribute(k, String(attrs[k])); });
        return n;
      };
      var summaryDesc = recent.map(function (c, i) {
        var dt = String(c.recordedAt || '').slice(0, 10) || ('Check ' + (i + 1));
        return dt + ': ' + c.wcpm + ' WCPM (' + c.accuracyPct + '% accuracy)';
      }).join('; ');
      var svg = mk('svg', {
        viewBox: '0 0 ' + w + ' ' + h,
        class: 'pw-oral-trend-svg',
        role: 'img',
        'aria-label': 'Oral reading WCPM trend across last ' + recent.length + ' checks: ' + summaryDesc,
      });
      // Baseline + top guide
      svg.appendChild(mk('line', { x1: padL, y1: padT, x2: w - padR, y2: padT, stroke: '#e2e8f0', 'stroke-width': 1 }));
      svg.appendChild(mk('line', { x1: padL, y1: h - padB, x2: w - padR, y2: h - padB, stroke: '#cbd5e1', 'stroke-width': 1.5 }));
      var hiLbl = mk('text', { x: padL - 6, y: padT + 4, 'text-anchor': 'end', 'font-size': '10', fill: '#475569' });
      hiLbl.textContent = String(hi);
      svg.appendChild(hiLbl);
      var loLbl = mk('text', { x: padL - 6, y: h - padB + 4, 'text-anchor': 'end', 'font-size': '10', fill: '#475569' });
      loLbl.textContent = String(lo);
      svg.appendChild(loLbl);

      var pts = recent.map(function (c, idx) {
        var x = recent.length === 1 ? (padL + plotW / 2) : (padL + (plotW * idx) / (recent.length - 1));
        var ratio = (vals[idx] - lo) / Math.max(1, hi - lo);
        var y = (h - padB) - ratio * plotH;
        return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)), wcpm: vals[idx], date: String(c.recordedAt || '').slice(5, 10) || ('#' + (idx + 1)) };
      });
      if (pts.length >= 2) {
        var pathStr = pts.map(function (p, i) { return (i === 0 ? 'M ' : 'L ') + p.x + ' ' + p.y; }).join(' ');
        svg.appendChild(mk('path', { d: pathStr, fill: 'none', stroke: '#0f766e', 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      }
      pts.forEach(function (p) {
        svg.appendChild(mk('circle', { cx: p.x, cy: p.y, r: 4.5, fill: '#0f766e', stroke: '#ffffff', 'stroke-width': 1.5 }));
        var valTxt = mk('text', { x: p.x, y: Math.max(12, p.y - 8), 'text-anchor': 'middle', 'font-size': '10', 'font-weight': '700', fill: '#0f172a' });
        valTxt.textContent = String(p.wcpm);
        svg.appendChild(valTxt);
        var dtTxt = mk('text', { x: p.x, y: h - 8, 'text-anchor': 'middle', 'font-size': '9.5', fill: '#475569' });
        dtTxt.textContent = p.date;
        svg.appendChild(dtTxt);
      });
      return svg;
    }

    function resetReaderView() {
      if ($('pw-zen-tools')) $('pw-zen-tools').open = false;
      if ($('pw-teacher-exit-fold')) $('pw-teacher-exit-fold').open = false;
      if ($('pw-zen-finish-panel')) $('pw-zen-finish-panel').hidden = true;
      if ($('pw-unit-progress')) $('pw-unit-progress').open = !(window.matchMedia && window.matchMedia('(max-width: 44rem)').matches);
      stopAudio();
      clearSpeakingHighlights();
      closeDrawers();
      state.miniBookState = null;
      state.warmUpState = null;
      state.celebration = null;
      state.pendingNextOpts = null;
      state.zenFinishOpen = false;
      state.progressDrawerOpen = false;
      state.drawerCertStep = null;
      state.soundWallFocusId = '';
      state.soundWallOpener = null;
      state.builderSheetOpener = null;
      state.sessionStartSeq = Number(profile.returnSequence) || 0;
      state.sessionStartActiveSec = Number(profile.activeSeconds) || 0;
      state.sessionStartTodayLogSec = Number((profile.weeklyLog && profile.weeklyLog[getTodayLocalKey()]) || 0);
      state.sessionStreak = 0;
      state.powerUpStrandFilter = '';
      state.lessonStep = 0;
      state.lessonExIdx = 0;
      state.tileKeyLast = null;
      state.showWelcomeGate = false;
      state.activeBuilderSheet = null;
      state.loadedCatPoolNum = 0;
      if (!state.audioFirstUserSet) state.audioFirstK1 = profile.currentStep <= 2;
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
        { config: state.mailbox.config, sending: false, lastError: '', lastSentAt: 0, lastSentResult: null };
      deliveryByProfile.set(profile, state.mailbox);
      ['pw-mailbox-status', 'pw-import-status', 'pw-export-status', 'pw-builder-sheet'].forEach(function (id) {
        if ($(id)) $(id).textContent = '';
      });
      if ($('pw-builder-sheet')) $('pw-builder-sheet').hidden = true;
      setFeedback('', '');
      if ($('pw-learner-code')) $('pw-learner-code').value = profile.learnerCode;
      syncHomeLangSelectValue();
      if ($('pw-weekly-goal')) $('pw-weekly-goal').value = String(profile.weeklyGoalMin || 45);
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
      } else if (item.itemType === 'elkonin_sound_tap') {
        state.tactileDraft = { tapped: [], tiles: [] };
      } else if (item.itemType === 'syllable_tap_split') {
        state.tactileDraft = { splits: [] };
      } else if (item.itemType === 'pattern_sort_2bin') {
        state.tactileDraft = { cardIdx: 0, right: 0, lastFeedback: null };
      } else if (item.itemType === 'word_chain_swap') {
        state.tactileDraft = {
          rungIdx: 0,
          right: 0,
          completedRungs: item.chain && item.chain[0] ? [{ word: item.chain[0].word, ok: true, start: true }] : [],
          lastFeedback: null,
        };
      } else if (item.itemType === 'fluency_phrase_scoop') {
        state.tactileDraft = { breaks: [] };
      } else if (item.itemType === 'audio_dictation_spell') {
        state.tactileDraft = { tiles: [] };
      } else if (item.itemType === 'clause_assemble') {
        state.tactileDraft = { chosenIndices: [] };
      } else if (item.itemType === 'text_evidence_click') {
        state.tactileDraft = { selectedIdx: null };
      } else if (item.itemType === 'morpheme_tile_build') {
        state.tactileDraft = { chosenIndices: [] };
      } else if (item.itemType === 'organizer_slot_match') {
        state.tactileDraft = { activeCardId: null, assignments: {} };
      } else {
        state.tactileDraft = null;
      }
      state.tileKeyLast = null;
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
      if (state.oralState && state.oralState.recTimerId) {
        clearInterval(state.oralState.recTimerId);
        state.oralState.recTimerId = null;
      }
      if (state.oralState && state.oralState.recording && state.oralState.recorder) {
        try { state.oralState.recorder.stop(); } catch (_) {}
      }
      if (state.oralState && state.oralState.audioUrl) {
        try { URL.revokeObjectURL(state.oralState.audioUrl); } catch (_) {}
      }
      if (state.miniBookState && state.miniBookState.recTimerId) {
        clearInterval(state.miniBookState.recTimerId);
        state.miniBookState.recTimerId = null;
      }
      if (state.miniBookState && state.miniBookState.recording && state.miniBookState.recorder) {
        try { state.miniBookState.recorder.stop(); } catch (_) {}
      }
      if (state.miniBookState && state.miniBookState.audioUrl) {
        try { URL.revokeObjectURL(state.miniBookState.audioUrl); } catch (_) {}
      }
      state.mode = 'practice';
      state.placementSession = null;
      state.capstoneState = null;
      state.oralState = null;
      state.lessonStep = 0;
      state.lessonExIdx = 0;
      state.tileKeyLast = null;
      state.itemShownAtTs = Date.now();
      var reqOpts = options || {};
      var targetStep = reqOpts.step != null ? Number(reqOpts.step) : stageStep();
      if (targetStep < 11) state.powerUpStrandFilter = '';
      var activePuStrand = reqOpts.powerUpStrand !== undefined
        ? reqOpts.powerUpStrand
        : (targetStep >= 11 ? state.powerUpStrandFilter : '');
      var selectOpts = Object.assign({
        balanceStrands: true,
        preferPictureFirst: Boolean(state.audioFirstK1 && profile.currentStep <= 2),
        powerUpStrand: activePuStrand,
      }, reqOpts, { extraItems: state.extraItems, powerUpStrand: activePuStrand });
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

    function startPlacement(startStep, opts) {
      collapseStartFold();
      state.showWelcomeGate = false;
      state.celebration = null;
      state.pendingNextOpts = null;
      state.mode = 'placement';
      var sStep = Math.max(1, Math.min(maxStepNum, Math.round(Number(startStep) || 3)));
      state.placementSession = engine.createPlacementSession(sStep, opts || {});
      setFeedback('Quick Placement Check started — take your time, there is no timer.', '');
      renderAll();
      focusReadingHeading('pw-stage-heading');
    }

    function renderSkinControls() {
      var cotBtn = $('pw-skin-cottage');
      var cardBtn = $('pw-skin-cards');
      var mapSec = $('pw-map-section');
      var mapHead = $('pw-map-heading');
      var mapSub = $('pw-map-subtitle');
      var isCottage = profile.skin !== 'cards';
      if (cotBtn) cotBtn.setAttribute('aria-pressed', isCottage ? 'true' : 'false');
      if (cardBtn) cardBtn.setAttribute('aria-pressed', isCottage ? 'false' : 'true');
      if (mapSec) mapSec.className = 'pw-card pw-no-print' + (isCottage ? ' pw-map-cottage' : '');
      if (mapHead) mapHead.textContent = isCottage ? 'Wordwright\'s Trail Map (Steps 1–10 Core & Steps 11–16 PowerUp)' : 'Reading Milestones (Steps 1–10 Core & Steps 11–16 PowerUp)';
      if (mapSub) {
        mapSub.textContent = isCottage
          ? 'Ten foundational milestones (Listening Meadow to Word-Parts Summit) plus six Secondary PowerUp tracks (Steps 11 to 16). Complete a step\'s units to light its lanterns or complete its milestones and unlock the next step.'
          : 'Sixteen reading milestones (Steps 1–10 core phonics and fluency plus Steps 11–16 PowerUp morphology, syntax, and comprehension). Complete a step\'s units to finish each milestone and unlock the next step.';
      }
    }

    function renderWorldScene() {
      var host = $('pw-world-scene');
      if (!host) return;
      clear(host);
      var showPracticeChrome = (state.mode === 'practice' && !state.showWelcomeGate);
      host.hidden = !showPracticeChrome;
      if (!showPracticeChrome) return;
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
      $('pw-unit-progress').hidden = enabled || state.mode !== 'practice' || state.showWelcomeGate;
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

    function renderZenFinishPanel() {
      var panel = $('pw-zen-finish-panel');
      var saveBtn = $('pw-zen-save');
      if (!panel) return;
      var open = Boolean(state.zenFinishOpen && state.zenMode && !(state.kioskRoster.length && !state.kioskActiveCode));
      if (saveBtn) saveBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      clear(panel);
      if (!open) {
        panel.hidden = true;
        return;
      }
      panel.hidden = false;
      var usage = (typeof engine.getWeeklyUsage === 'function') ? engine.getWeeklyUsage(profile) : null;
      var resultNow = resultForFile();
      var itemCount = resultNow && Array.isArray(resultNow.items) ? resultNow.items.length : 0;
      var sessionRows = (profile.attemptHistory || []).filter(function (h) {
        return h && Number(h.seq || 0) > Number(state.sessionStartSeq || 0);
      });
      var itemsDone = sessionRows.length;
      var firstTryCount = sessionRows.filter(function (h) { return h.firstTry === true; }).length;
      var activeDeltaSec = Math.max(0, (Number(profile.activeSeconds) || 0) - Number(state.sessionStartActiveSec || 0));
      var curS = stageStep();
      var curMs = getMs(curS);
      var nextStepNum = (profile.milestones[curS] && profile.milestones[curS].mastered && curS < maxStepNum) ? (curS + 1) : curS;
      var nextMs = getMs(nextStepNum);

      panel.appendChild(el('h3', '', 'Save or Finish Your Session'));
      var recapGrid = el('div', 'pw-session-recap-grid');
      recapGrid.setAttribute('aria-label', 'Today\'s session summary');
      [
        [String(itemsDone), 'Practiced'],
        [String(firstTryCount), 'First-try'],
        [formatActiveDuration(activeDeltaSec), 'Active time'],
      ].forEach(function (pair) {
        var statCard = el('div', 'pw-session-recap-stat');
        statCard.appendChild(el('strong', '', pair[0]));
        statCard.appendChild(el('span', '', pair[1]));
        recapGrid.appendChild(statCard);
      });
      panel.appendChild(recapGrid);
      panel.appendChild(el('p', 'pw-session-next-up', 'Next up: Step ' + nextStepNum + ' — ' + (nextMs ? nextMs.name : (curMs ? curMs.name : ('Step ' + nextStepNum)))));

      var summaryTxt = profile.learnerCode + ' · Step ' + curS + ' · ' + itemCount + (itemCount === 1 ? ' activity recorded' : ' activities recorded');
      if (usage) summaryTxt += ' · ' + usage.weeklyMinutes + ' of ' + usage.goalMin + ' min this week';
      panel.appendChild(el('p', 'hint', summaryTxt));
      if (!itemCount) {
        panel.appendChild(el('p', 'hint', 'Answer at least 1 question to save a results file. You can save your Backpack anytime to pick up where you left off.'));
      }
      var isKioskMode = Boolean(state.kioskRoster && state.kioskRoster.length > 0);
      var statusLine = el('p', 'hint', state.zenFinishStatus || '');
      statusLine.setAttribute('role', 'status');
      var row = el('div', 'pw-alert-actions');
      var saveWorkBtn = el('button', isKioskMode ? 'pw-btn' : 'pw-btn pw-btn-primary', 'Save my work (.json)');
      saveWorkBtn.type = 'button';
      saveWorkBtn.id = 'pw-zen-finish-work';
      saveWorkBtn.disabled = itemCount < 1;
      saveWorkBtn.addEventListener('click', function () {
        var resObj = resultForFile();
        var fname = 'pathway-results-' + safeFileStem(profile.learnerCode) + '.json';
        saveReturn(resObj, fname, JSON.stringify(resObj, null, 2), 'application/json');
        state.zenFinishStatus = ($('pw-export-status') && $('pw-export-status').textContent) || ('Saved ' + fname + '.');
        renderZenFinishPanel();
      });
      var saveBpBtn = el('button', 'pw-btn', 'Save my Backpack (.json)');
      saveBpBtn.type = 'button';
      saveBpBtn.id = 'pw-zen-finish-backpack';
      saveBpBtn.addEventListener('click', function () {
        var fname = 'pathway-backpack-' + safeFileStem(profile.learnerCode) + '.json';
        var started = downloadBlob(fname, engine.exportBackpack(profile), 'application/json');
        if (started) state.backpackSavedSeq = profile.returnSequence;
        state.zenFinishStatus = started
          ? ('Saved Backpack (' + fname + '). Load it next time to pick up at Step ' + profile.currentStep + '.')
          : 'The Backpack download did not start. Keep this tab open and try again.';
        statusLine.textContent = state.zenFinishStatus;
      });
      var keepBtn = el('button', 'pw-btn pw-btn-quiet', 'Keep practicing');
      keepBtn.type = 'button';
      keepBtn.id = 'pw-zen-finish-close';
      keepBtn.addEventListener('click', function () {
        state.zenFinishOpen = false;
        state.zenFinishStatus = '';
        renderZenFinishPanel();
        if (saveBtn && typeof saveBtn.focus === 'function') {
          try { saveBtn.focus({ preventScroll: true }); } catch (_) {}
        }
      });
      if (isKioskMode) {
        var kioskDoneBtn = el('button', 'pw-btn pw-btn-primary', 'I\'m Done — Next Student (Saved to Station)');
        kioskDoneBtn.type = 'button';
        kioskDoneBtn.id = 'pw-zen-kiosk-done';
        kioskDoneBtn.addEventListener('click', function () {
          state.zenFinishOpen = false;
          state.zenFinishStatus = '';
          returnToKioskPicker();
        });
        row.appendChild(kioskDoneBtn);
        row.appendChild(keepBtn);
        panel.appendChild(row);
        var teacherFileFold = el('details', 'pw-teacher-exit-fold pw-kiosk-finish-teacher-fold');
        teacherFileFold.appendChild(el('summary', '', 'Teacher: download this student\'s file separately'));
        teacherFileFold.appendChild(el('p', 'hint', 'Station work is already saved for the group download. Downloading an individual results file marks this student as returned separately.'));
        var teacherRow = el('div', 'pw-alert-actions');
        teacherRow.appendChild(saveWorkBtn);
        teacherRow.appendChild(saveBpBtn);
        teacherFileFold.appendChild(teacherRow);
        panel.appendChild(teacherFileFold);
      } else {
        row.appendChild(saveWorkBtn);
        row.appendChild(saveBpBtn);
        row.appendChild(keepBtn);
        panel.appendChild(row);
      }
      panel.appendChild(statusLine);
    }

    function setZenMode(enabled) {
      state.zenMode = Boolean(enabled);
      var picFocus = Boolean(
        state.zenMode && !state.showWelcomeGate && !state.celebration &&
        state.mode === 'practice' && state.activeItem &&
        state.activeItem.itemType === 'picture_sound_match' &&
        state.branchState && state.branchState.phase !== 'micro_lesson'
      );
      setPictureLayout(picFocus);
      var showPracticeChrome = (state.mode === 'practice' && !state.showWelcomeGate);
      if ($('pw-world-scene')) $('pw-world-scene').hidden = !showPracticeChrome;
      if ($('pw-unit-progress')) $('pw-unit-progress').hidden = !showPracticeChrome || picFocus;
      if (speech) speech.moveControls(state.zenMode);
      moveHomeLangControl(state.zenMode);
      if (document.body && document.body.classList) {
        document.body.classList.toggle('pw-zen-mode', state.zenMode);
      }
      var bar = $('pw-zen-bar');
      var picking = !!(state.kioskRoster.length && !state.kioskActiveCode);
      if (bar) bar.hidden = !state.zenMode || picking;
      if ($('pw-stage-section')) $('pw-stage-section').hidden = picking;
      if (!state.zenMode && $('pw-teacher-exit-fold')) $('pw-teacher-exit-fold').open = false;
      var meta = $('pw-zen-meta');
      if (meta) {
        var sStep = stageStep();
        var useMilestoneWord = (profile.skin === 'cards' || sStep >= 11);
        var metricWord = useMilestoneWord ? 'milestones' : 'lanterns';
        var uInfo = (typeof engine.getStepUnits === 'function')
          ? engine.getStepUnits(profile, sStep)
          : { unitsDone: 0, totalUnits: 5 };
        var usage = (typeof engine.getWeeklyUsage === 'function')
          ? engine.getWeeklyUsage(profile)
          : null;
        var goal = engine.getStepGoal(profile, sStep);
        var metricCount = profile.strictUnitGates ? uInfo.unitsDone : Math.min(goal.count, goal.target);
        var metricTarget = profile.strictUnitGates ? uInfo.totalUnits : goal.target;
        var extra = ' · ' + metricCount + '/' + metricTarget + ' ' + metricWord;
        if (usage) extra += ' · ' + usage.weeklyMinutes + '/' + usage.goalMin + ' min';
        meta.textContent = profile.learnerCode + ' · Step ' + sStep + extra;
      }
      var exitBtn = $('pw-toggle-zen');
      if (exitBtn) exitBtn.setAttribute('aria-expanded', state.zenMode ? 'false' : 'true');
      var enterBtn = $('pw-enter-zen');
      if (enterBtn) enterBtn.setAttribute('aria-pressed', state.zenMode ? 'true' : 'false');
      if ($('pw-zen-switch')) $('pw-zen-switch').hidden = !(state.kioskRoster && state.kioskRoster.length);
      if ($('pw-zen-save')) $('pw-zen-save').hidden = Boolean(state.mailbox && state.mailbox.config);
      if ($('pw-zen-warmup')) $('pw-zen-warmup').hidden = Boolean(profile.untimedMode);
      if ($('pw-print-minibook')) $('pw-print-minibook').hidden = state.zenMode;
      if ($('pw-download-minibook')) $('pw-download-minibook').hidden = state.zenMode;
      if ($('pw-print-paper-minibook')) $('pw-print-paper-minibook').hidden = state.zenMode;
      var raLink = document.querySelector('[data-minibook-readalong]');
      if (raLink) raLink.hidden = state.zenMode;
      if (!state.zenMode) {
        state.zenFinishOpen = false;
        state.zenFinishStatus = '';
        if (state.showWelcomeGate) {
          state.showWelcomeGate = false;
        }
      }
      var upperCopy = isUpperBand();
      var folioStep = (stageStep() >= 11 || (Number(profile.currentStep) || 1) >= 11);
      if ($('pw-zen-progress')) $('pw-zen-progress').textContent = upperCopy ? 'My Progress & Milestones' : 'My Trail & Badges';
      if ($('pw-progress-drawer')) $('pw-progress-drawer').setAttribute('aria-label', upperCopy ? 'My Progress and Milestones' : 'My Trail and Badges');
      var bookBtnLabel = folioStep ? 'Read Step Folio' : 'Read Mini-Book';
      if ($('pw-open-minibook')) $('pw-open-minibook').textContent = bookBtnLabel;
      if ($('pw-zen-book')) $('pw-zen-book').textContent = bookBtnLabel;
      updateKbdHint();
      updateZenGoalAndMomentum();
      renderZenFinishPanel();
      if (state.soundWallOpen) renderSoundWallDrawer();
      if (state.progressDrawerOpen) renderProgressDrawer();
    }

    function updateKbdHint() {
      var hint = $('pw-kbd-hint');
      if (!hint) return;
      var hidden = Boolean(state.showWelcomeGate || state.celebration || state.mode === 'oral_check' || state.mode === 'minibook');
      hint.hidden = hidden;
      if (hidden) return;
      clear(hint);
      hint.appendChild(document.createTextNode('Shortcuts: '));
      function addShortcut(keys, desc, first) {
        if (!first) hint.appendChild(document.createTextNode(' · '));
        keys.forEach(function (k, idx) {
          if (idx > 0) hint.appendChild(document.createTextNode(' / '));
          hint.appendChild(el('strong', '', k));
        });
        hint.appendChild(document.createTextNode(' ' + desc));
      }
      addShortcut(['1–4'], 'choose', true);
      addShortcut(['R', 'Alt+R'], 'listen', false);
      addShortcut(['H'], 'clue', false);
      if (state.mode === 'practice' && stageStep() <= 10) {
        addShortcut(['W'], 'sound wall', false);
      } else if (state.mode === 'practice' && stageStep() >= 11 && document.querySelector('#pw-stage-host .pw-reading')) {
        addShortcut(['P'], 'read/pause passage', false);
      }
      addShortcut(['Esc'], 'close', false);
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

    function dismissCelebration() {
      if (!state.celebration) return;
      var nextOpts = state.pendingNextOpts;
      state.celebration = null;
      state.pendingNextOpts = null;
      renderCelebration();
      if (nextOpts) {
        loadNextPracticeItem(nextOpts);
      } else {
        renderAll();
      }
      focusReadingHeading('pw-stage-heading');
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
      var omitLantern = (profile.skin === 'cards' || Number(cel.step) >= 11);
      if (!omitLantern && typeof document.createElementNS === 'function') {
        var vig = (powerUp && typeof powerUp.buildCelebrationVignetteSvg === 'function')
          ? powerUp.buildCelebrationVignetteSvg(document, cel.step || profile.currentStep, cel.kind, profile.skin === 'cards')
          : null;
        card.appendChild(vig || buildLanternSvg());
      }
      var copy = el('div', 'pw-celebration-copy');
      copy.appendChild(el('h3', '', cel.title));
      copy.appendChild(el('p', '', cel.subtitle));
      card.appendChild(copy);
      var actions = el('div', 'pw-alert-actions');
      var celSpeech = String(cel.title || '') + '. ' + String(cel.subtitle || '');
      var celListenBtn = el('button', 'pw-btn pw-btn-quiet pw-btn-listen');
      celListenBtn.type = 'button';
      celListenBtn.id = 'pw-celebration-listen';
      celListenBtn.setAttribute('data-pw-listen', 'celebration');
      var celIc = el('span', '', '🔊 ');
      celIc.setAttribute('aria-hidden', 'true');
      celListenBtn.appendChild(celIc);
      celListenBtn.appendChild(document.createTextNode('Listen'));
      celListenBtn.addEventListener('click', function () {
        markUserActive();
        speakText(celSpeech, clearSpeakingHighlights, clearSpeakingHighlights);
      });
      actions.appendChild(celListenBtn);
      if (cel.kind === 'step') {
        var certBtn = el('button', 'pw-btn', 'Preview Certificate');
        certBtn.type = 'button';
        certBtn.addEventListener('click', function () {
          if (state.zenMode) {
            closeDrawers('pw-progress-drawer');
            state.progressDrawerOpen = true;
            state.progressDrawerOpener = certBtn;
            state.drawerCertStep = cel.step;
            renderProgressDrawer();
            focusReadingHeading('pw-progress-drawer-heading');
          } else {
            renderPrintableCertificate(engine.buildMilestoneCertificate(profile, cel.step), certBtn);
            focusReadingHeading('pw-builder-sheet');
          }
        });
        actions.appendChild(certBtn);
      }
      var celStepNum = Math.max(1, Math.min(maxStepNum, Number(cel.step || profile.currentStep || 1)));
      if (miniBooksApi && celStepNum <= 10) {
        var b1Info = miniBooksApi.getMiniBook(celStepNum);
        var b2Info = (deepBanks && typeof deepBanks.getBonusMiniBook === 'function') ? deepBanks.getBonusMiniBook(celStepNum) : null;
        if (b1Info && b2Info) {
          var bookRow = el('div', 'pw-celebration-books');
          bookRow.setAttribute('data-celebration-books', String(celStepNum));
          bookRow.appendChild(el('span', 'pw-celebration-books-label', 'Step ' + celStepNum + ' Decodable Books:'));
          var openBook1 = el('button', 'pw-btn pw-btn-small pw-btn-quiet', 'Read Book 1: ' + b1Info.title);
          openBook1.type = 'button';
          openBook1.id = 'pw-celebration-book-1';
          openBook1.setAttribute('data-celebration-book', 'primary');
          openBook1.addEventListener('click', function () {
            markUserActive();
            state.celebration = null;
            state.pendingNextOpts = null;
            renderCelebration();
            startMiniBook(celStepNum, 'primary');
          });
          var openBook2 = el('button', 'pw-btn pw-btn-small', 'Read Bonus Book 2: ' + b2Info.title);
          openBook2.type = 'button';
          openBook2.id = 'pw-celebration-book-2';
          openBook2.setAttribute('data-celebration-book', 'bonus');
          openBook2.addEventListener('click', function () {
            markUserActive();
            state.celebration = null;
            state.pendingNextOpts = null;
            renderCelebration();
            startMiniBook(celStepNum, 'bonus');
          });
          bookRow.appendChild(openBook1);
          bookRow.appendChild(openBook2);
          copy.appendChild(bookRow);
        }
      }
      var nextBtn = el('button', 'pw-btn pw-btn-primary', cel.kind === 'step' ? ('Start Step ' + cel.nextStep) : 'Keep Going');
      nextBtn.type = 'button';
      nextBtn.id = 'pw-celebration-continue';
      nextBtn.addEventListener('click', dismissCelebration);
      actions.appendChild(nextBtn);
      card.appendChild(actions);
      host.appendChild(card);
      if (typeof nextBtn.focus === 'function') {
        try { nextBtn.focus({ preventScroll: true }); } catch (_) {}
      }
    }

    function shuffleWarmUpCard(it, seedNum) {
      var indexed = it.choices.map(function (c, i) { return { text: c, isAns: i === it.answer }; });
      var s = (Math.abs(Number(seedNum) || 1) + 31) >>> 0;
      for (var i = indexed.length - 1; i > 0; i -= 1) {
        s = (Math.imul ? Math.imul(s, 1664525) : (s * 1664525)) + 1013904223;
        s = s >>> 0;
        var j = s % (i + 1);
        var tmp = indexed[i];
        indexed[i] = indexed[j];
        indexed[j] = tmp;
      }
      var newAnswer = 0;
      var newChoices = indexed.map(function (row, idx) {
        if (row.isAns) newAnswer = idx;
        return row.text;
      });
      var wordCount = (String(it.prompt || '') + ' ' + String(it.stimulus || '')).trim().split(/\s+/).filter(Boolean).length;
      return Object.assign({}, it, { choices: newChoices, answer: newAnswer, _isLongWarmUp: wordCount > 20 || Boolean(it.passage) });
    }

    function isRapidWarmUpCandidate(it, allowLongFallback) {
      if (!it || !it.id || !Array.isArray(it.choices) || it.choices.length < 2) return false;
      if (typeof it.answer !== 'number' || it.answer < 0 || it.answer >= it.choices.length) return false;
      var t = it.itemType || 'mc';
      if (t !== 'mc' && t !== 'sentence_cloze') return false;
      if (it.passage) return false;
      if (it.guidedPreview === true) return false;
      var combined = (String(it.prompt || '') + ' ' + String(it.stimulus || '')).trim();
      var sentences = String(it.stimulus || '').split(/[.!?]+/).filter(function (s) { return s.trim().length > 0; }).length;
      if (!allowLongFallback && (combined.length > 150 || sentences > 1)) return false;
      return true;
    }

    function startWarmUp() {
      if (profile.untimedMode) {
        setFeedback('Automaticity Warm-Up is skipped while Untimed fluency is on — all practice stays relaxed.', '');
        return;
      }
      var pool = [];
      var seen = Object.create(null);
      function addCandidate(it, allowLong) {
        if (!it || !it.id || seen[it.id] || !isRapidWarmUpCandidate(it, allowLong)) return;
        seen[it.id] = true;
        pool.push(it);
      }
      var allItems = (Array.isArray(bank.ITEMS) ? bank.ITEMS : [])
        .concat(powerUp && Array.isArray(powerUp.POWERUP_ITEMS) ? powerUp.POWERUP_ITEMS : [])
        .concat(state.extraItems || []);
      allItems.filter(function (it) { return Number(it.step) === Number(profile.currentStep); }).forEach(function (it) { addCandidate(it, false); });
      if (pool.length < 10) {
        allItems.filter(function (it) { return Math.abs(Number(it.step) - Number(profile.currentStep)) <= 2; }).forEach(function (it) { addCandidate(it, false); });
      }
      if (pool.length < 10) allItems.forEach(function (it) { addCandidate(it, false); });
      if (pool.length < 10) {
        allItems.filter(function (it) { return Number(it.step) === Number(profile.currentStep); }).forEach(function (it) { addCandidate(it, true); });
      }
      var baseSeed = (profile.warmUpHistory ? profile.warmUpHistory.length * 97 : 13) + (Number(profile.currentStep) || 1) * 19;
      var cards = pool.slice(0, 10).map(function (it, idx) {
        var h = baseSeed + idx * 53;
        var idStr = String(it.id || '');
        for (var ci = 0; ci < idStr.length; ci += 1) h = ((h * 31) + idStr.charCodeAt(ci)) >>> 0;
        return shuffleWarmUpCard(it, h);
      });
      if (!cards.length) {
        setFeedback('No warm-up cards are available for this step right now.', '');
        return;
      }
      state.mode = 'warmup';
      state.showWelcomeGate = false;
      state.celebration = null;
      state.pendingNextOpts = null;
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
      if (heading) heading.textContent = state.zenMode ? 'Quick Word Warm-Up' : 'Pattern Automaticity Warm-Up';
      if (pill) {
        pill.textContent = ws.done ? 'Warm-Up Complete' : ('Card ' + (ws.index + 1) + ' of ' + ws.cards.length);
        pill.className = 'pw-pill';
      }
      var box = el('div', 'pw-warmup-box');
      box.setAttribute('data-pw-warmup', ws.done ? 'done' : 'active');
      if (ws.done) {
        var automatic = ws.results.filter(function (r) { return r.correct && (r.isLong || r.latencyMs <= 2500); }).length;
        var building = ws.results.filter(function (r) { return r.correct && !r.isLong && r.latencyMs > 2500; }).length;
        var review = ws.results.filter(function (r) { return !r.correct; }).length;
        box.appendChild(el('h3', '', 'Warm-Up Complete!'));
        box.appendChild(el('p', 'hint', 'Nice warm-up! Here is how your quick word recognition went today — ready to jump into practice?'));
        var sg = el('div', 'pw-warmup-summary-grid');
        [
          [String(automatic), 'Quick & right'],
          [String(building), 'Right, taking your time'],
          [String(review), 'Good ones to practice next'],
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
          focusReadingHeading('pw-stage-heading');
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
        else speakText((cardItem.prompt ? (cardItem.prompt + '. ') : '') + (cardItem.guidedPreview ? '' : (cardItem.stimulus || cardItem.targetWord || '')));
      });
      wuAudioRow.appendChild(wuListen);
      box.appendChild(wuAudioRow);
      if (!cardItem.guidedPreview && (cardItem.stimulus || cardItem.targetWord)) {
        box.appendChild(el('div', 'pw-stimulus', cardItem.stimulus || cardItem.targetWord));
      }
      var grid = el('div', 'pw-choices-grid');
      cardItem.choices.forEach(function (ch, idx) {
        var btn = el('button', 'pw-choice-btn', ch);
        btn.type = 'button';
        btn.setAttribute('data-wu-choice', String(idx));
        btn.setAttribute('aria-keyshortcuts', String(idx + 1));
        btn.addEventListener('click', function () {
          if (ws.done) return;
          markUserActive();
          var nowMs = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
          var latencyMs = Math.max(0, Math.round(nowMs - ws.shownAtMs));
          var ok = idx === cardItem.answer;
          ws.results.push({ id: cardItem.id, word: cardItem.targetWord || cardItem.stimulus || '', correct: ok, latencyMs: latencyMs, isLong: Boolean(cardItem._isLongWarmUp) });
          if (ok) playChime('correct');
          ws.index += 1;
          if (ws.index >= ws.cards.length) {
            ws.done = true;
            if (!Array.isArray(profile.warmUpHistory)) profile.warmUpHistory = [];
            var autoCnt = ws.results.filter(function (r) { return r.correct && (r.isLong || r.latencyMs <= 2500); }).length;
            var buildCnt = ws.results.filter(function (r) { return r.correct && !r.isLong && r.latencyMs > 2500; }).length;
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
          focusReadingHeading('pw-stage-heading');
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
        focusReadingHeading('pw-stage-heading');
      });
      skipRow.appendChild(exitBtn);
      box.appendChild(skipRow);
      host.appendChild(box);
    }

    function computeKioskCardStatus(entry, savedK) {
      var needsKioskPlace = Boolean(entry.placement && !(savedK && savedK.placement));
      var showStep = savedK ? (Number(savedK.currentStep) || entry.step) : entry.step;
      var attemptCount = savedK && Array.isArray(savedK.attemptHistory) ? savedK.attemptHistory.length : 0;
      var completedCount = savedK && Array.isArray(savedK.completedItemIds) ? savedK.completedItemIds.length : 0;
      var oralCount = savedK && Array.isArray(savedK.oralChecks) ? savedK.oralChecks.length : 0;
      var hasCapstones = Boolean(
        savedK && (
          (Array.isArray(savedK.capstoneCompletedSteps) && savedK.capstoneCompletedSteps.length > 0) ||
          (savedK.capstones && typeof savedK.capstones === 'object' && Object.keys(savedK.capstones).length > 0)
        )
      );
      var activeSec = savedK ? Math.max(0, Number(savedK.activeSeconds) || 0) : 0;
      var activeMin = Math.round(activeSec / 60);
      var itemsCount = Math.max(attemptCount, completedCount);
      if (itemsCount === 0 && oralCount > 0) itemsCount = oralCount;
      var hasPlacement = Boolean(savedK && savedK.placement);
      var hasPracticed = Boolean(savedK && (attemptCount > 0 || activeSec > 0 || completedCount > 0 || hasCapstones || oralCount > 0 || hasPlacement));
      var win = savedK && savedK.resultWindow;
      var seq = savedK ? Number(savedK.returnSequence || 0) : 0;
      var turnedIn = Boolean(win && win.closed && (seq === 0 || Number(win.through || 0) >= seq) && hasPracticed);
      var daily = savedK ? getDailyUsage(savedK) : null;
      var dailyGoalMet = Boolean(hasPracticed && daily && daily.met);

      var status = 'waiting';
      var cardClass = 'is-waiting';
      var pillText = needsKioskPlace ? 'Quick Check' : ('Step ' + showStep);

      if (turnedIn) {
        status = 'turned_in';
        cardClass = 'is-turned-in';
        pillText = '✓ Turned in';
      } else if (dailyGoalMet) {
        status = 'goal_met';
        cardClass = 'is-goal-met';
        pillText = '✓ Step ' + showStep + ' · ' + daily.todayMinutes + ' min';
      } else if (hasPracticed) {
        status = 'in_progress';
        cardClass = 'is-in-progress';
        if (hasPlacement && itemsCount === 0 && activeSec === 0 && !hasCapstones && oralCount === 0) {
          pillText = 'Placed · Step ' + showStep;
        } else {
          pillText = 'Step ' + showStep + ' · ' + activeMin + ' min' + (itemsCount > 0 ? (' · ' + itemsCount + (itemsCount === 1 ? ' item' : ' items')) : '');
        }
      }

      return {
        status: status,
        cardClass: cardClass,
        pillText: pillText,
        needsKioskPlace: needsKioskPlace,
        hasPracticed: hasPracticed,
        turnedIn: turnedIn,
      };
    }

    function returnToKioskPicker() {
      if (state.kioskActiveCode) {
        state.kioskProfiles[state.kioskActiveCode.toLowerCase()] = profile;
      }
      saveKioskSession();
      state.kioskActiveCode = '';
      var kd = state.kioskDefaults;
      profile = engine.createProfile({
        homeLanguage: kd.homeLanguage,
        untimedMode: kd.untimedMode,
        strictUnitGates: kd.strictUnitGates,
        weeklyGoalMin: kd.weeklyGoalMin,
        naturalVoice: kd.naturalVoice,
        autoRead: kd.autoRead,
        slowPace: kd.calmPace,
      });
      applyWideSpacing(kd.wideSpacing);
      resetReaderView();
      state.activeItem = null;
      state.branchState = null;
      state.mode = 'practice';
      renderAll();
      renderRosterKiosk();
      var firstTile = $('pw-roster-kiosk') && $('pw-roster-kiosk').querySelector('[data-kiosk-code]:not([hidden])');
      if (firstTile && typeof firstTile.focus === 'function') {
        try { firstTile.focus(); } catch (_) {}
      }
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
      var hasUpperRoster = state.kioskRoster.some(function (entry) {
        var saved = state.kioskProfiles[entry.code.toLowerCase()];
        return Number((saved && saved.currentStep) || entry.step || 1) >= 11;
      });
      host.appendChild(el('h2', '', hasUpperRoster ? 'Tap Your Code Name to Start' : 'Tap Your Reader Card to Start'));
      host.appendChild(el('p', 'hint', hasUpperRoster
        ? 'Shared Chromebook Quick Picker — tap your code name to jump straight to your reading step.'
        : 'Shared Chromebook Quick Picker — tap your code card to jump straight to your reading step.'));
      if (state.kioskRestoreStatus) {
        var restoreBanner = el('p', 'pw-feedback is-good', state.kioskRestoreStatus);
        restoreBanner.id = 'pw-kiosk-restore-status';
        restoreBanner.setAttribute('role', 'status');
        host.appendChild(restoreBanner);
      } else if (state.kioskRestoredCount > 0) {
        host.appendChild(el('p', 'hint', 'Restored ' + state.kioskRestoredCount + ' ' + (state.kioskRestoredCount === 1 ? 'reader' : 'readers') + ' from this tab\'s station session (wipes automatically when tab closes).'));
      }

      var cardInfos = state.kioskRoster.map(function (entry) {
        var kKey = entry.code.toLowerCase();
        var savedK = state.kioskProfiles[kKey];
        return { entry: entry, kKey: kKey, savedK: savedK, info: computeKioskCardStatus(entry, savedK) };
      });
      var totalCount = cardInfos.length;
      var practicedCount = cardInfos.filter(function (c) { return c.info.hasPracticed || c.info.turnedIn; }).length;
      var turnedInCount = cardInfos.filter(function (c) { return c.info.turnedIn; }).length;
      var stationPct = totalCount ? Math.round((practicedCount / totalCount) * 100) : 0;

      var summaryBar = el('div', 'pw-kiosk-summary-bar');
      summaryBar.setAttribute('data-kiosk-summary', '1');
      var summaryText = el('span', 'pw-kiosk-summary-text', practicedCount + ' of ' + totalCount + ' practiced today · ' + turnedInCount + ' turned in');
      summaryText.id = 'pw-kiosk-summary-label';
      summaryBar.appendChild(summaryText);
      var progTrack = el('div', 'pw-bar-track pw-kiosk-progress-track');
      progTrack.setAttribute('role', 'progressbar');
      progTrack.setAttribute('aria-valuemin', '0');
      progTrack.setAttribute('aria-valuemax', '100');
      progTrack.setAttribute('aria-valuenow', String(stationPct));
      progTrack.setAttribute('aria-labelledby', 'pw-kiosk-summary-label');
      progTrack.appendChild(el('div', 'pw-bar-fill pw-pct-' + pctBucket(stationPct)));
      summaryBar.appendChild(progTrack);
      host.appendChild(summaryBar);

      var filterEmpty = el('p', 'hint', 'No matching reader cards found.');
      filterEmpty.id = 'pw-kiosk-filter-empty';
      filterEmpty.setAttribute('role', 'status');
      filterEmpty.hidden = true;

      var grid = el('div', 'pw-kiosk-grid');
      function applyKioskCardFilter() {
        var q = String(state.kioskSearchQuery || '').trim().toLowerCase();
        var waitingOnly = Boolean(state.kioskWaitingOnly);
        var visibleCount = 0;
        Array.prototype.forEach.call(grid.querySelectorAll('[data-kiosk-code]'), function (tile) {
          var codeLow = String(tile.getAttribute('data-kiosk-code') || '').toLowerCase();
          var st = String(tile.getAttribute('data-kiosk-status') || 'waiting');
          var matchText = !q || codeLow.indexOf(q) >= 0;
          var matchWait = !waitingOnly || st === 'waiting';
          var show = matchText && matchWait;
          tile.hidden = !show;
          if (show) visibleCount += 1;
        });
        filterEmpty.hidden = visibleCount > 0;
      }

      if (totalCount >= 12) {
        var filterRow = el('div', 'pw-kiosk-filter-row');
        var searchInput = el('input', 'pw-kiosk-search-input');
        searchInput.type = 'search';
        searchInput.id = 'pw-kiosk-search';
        searchInput.value = state.kioskSearchQuery || '';
        searchInput.placeholder = 'Find code name…';
        searchInput.setAttribute('aria-label', 'Filter student cards by code name');
        searchInput.addEventListener('input', function () {
          state.kioskSearchQuery = String(searchInput.value || '');
          applyKioskCardFilter();
        });
        var waitingBtn = el('button', 'pw-btn pw-btn-quiet pw-kiosk-filter-chip', 'Waiting only');
        waitingBtn.type = 'button';
        waitingBtn.id = 'pw-kiosk-waiting-only';
        waitingBtn.setAttribute('aria-pressed', state.kioskWaitingOnly ? 'true' : 'false');
        waitingBtn.addEventListener('click', function () {
          state.kioskWaitingOnly = !state.kioskWaitingOnly;
          waitingBtn.setAttribute('aria-pressed', state.kioskWaitingOnly ? 'true' : 'false');
          applyKioskCardFilter();
        });
        filterRow.appendChild(searchInput);
        filterRow.appendChild(waitingBtn);
        host.appendChild(filterRow);
      }

      var icons = ['🦊', '🦉', '🐦', '🐻', '🐢', '🐬', '🦋', '🦌', '🐝', '🐋', '🐧', '🦝'];
      cardInfos.forEach(function (ci, idx) {
        var entry = ci.entry;
        var kKey = ci.kKey;
        var info = ci.info;
        var tile = el('button', 'pw-kiosk-tile ' + info.cardClass);
        tile.type = 'button';
        tile.setAttribute('data-kiosk-code', entry.code);
        tile.setAttribute('data-kiosk-status', info.status);
        tile.appendChild(el('span', 'pw-kiosk-icon', icons[idx % icons.length]));
        tile.appendChild(el('span', '', entry.code));
        tile.appendChild(el('span', 'pw-kiosk-sub', info.pillText));
        tile.addEventListener('click', function () {
          if (state.kioskActiveCode) {
            state.kioskProfiles[state.kioskActiveCode.toLowerCase()] = profile;
          }
          var existingK = state.kioskProfiles[kKey];
          if (existingK) {
            profile = existingK;
          } else {
            var kd = state.kioskDefaults;
            profile = engine.createProfile({
              learnerCode: entry.code,
              startStep: entry.step,
              skin: entry.step >= 11 ? 'cards' : 'cottage',
              homeLanguage: kd.homeLanguage,
              untimedMode: kd.untimedMode,
              strictUnitGates: kd.strictUnitGates,
              weeklyGoalMin: kd.weeklyGoalMin,
              naturalVoice: kd.naturalVoice,
              autoRead: kd.autoRead,
              slowPace: kd.calmPace,
            });
            state.kioskProfiles[kKey] = profile;
          }
          var launchPlacement = Boolean(entry.placement && !profile.placement);
          state.kioskActiveCode = entry.code;
          applyWideSpacing(state.kioskDefaults.wideSpacing);
          resetReaderView();
          saveKioskSession();
          host.hidden = true;
          setZenMode(true);
          updateMailboxUi();
          if (launchPlacement) {
            setFeedback('Welcome, ' + profile.learnerCode + '! Let us find your starting step.', 'good');
            startPlacement(3);
          } else {
            setFeedback('Welcome, ' + profile.learnerCode + '! Starting at Step ' + profile.currentStep + '.', 'good');
            loadNextPracticeItem({ step: profile.currentStep });
          }
          var heading = $('pw-stage-heading');
          if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
        });
        grid.appendChild(tile);
      });
      host.appendChild(grid);
      host.appendChild(filterEmpty);
      if (totalCount >= 12) applyKioskCardFilter();
      if (state.kioskActiveCode) state.kioskProfiles[state.kioskActiveCode.toLowerCase()] = profile;
      var station = getMailboxLiteApi();
      if (station && station.mountStationExports) {
        station.mountStationExports(host, {
          domain: 'reading',
          roster: state.kioskRoster,
          initialStatus: state.kioskRestoreStatus,
          profiles: state.kioskProfiles,
          deliveries: deliveryByProfile,
          engine: engine,
          download: downloadBlob,
          save: saveKioskSession,
          clear: clearKioskSession,
          onRestore: function (restoredCodes, summaryText) {
            if (Array.isArray(restoredCodes) && restoredCodes.length) {
              state.kioskRestoredCount = restoredCodes.length;
            }
            if (typeof summaryText === 'string') {
              state.kioskRestoreStatus = summaryText;
            }
            renderRosterKiosk();
          }
        });
      } else {
        var practicedRead = Object.keys(state.kioskProfiles).map(function (k) { return state.kioskProfiles[k]; }).filter(function (p) {
          return p && (
            (Array.isArray(p.attemptHistory) && p.attemptHistory.length > 0) ||
            Number(p.activeSeconds || 0) > 0 ||
            (Array.isArray(p.completedItemIds) && p.completedItemIds.length > 0) ||
            (Array.isArray(p.oralChecks) && p.oralChecks.length > 0) ||
            Boolean(p.placement)
          );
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
          collapseStartFold();
          state.showWelcomeGate = false;
          state.celebration = null;
          state.pendingNextOpts = null;
          profile.currentStep = ms.step;
          if (ms.step >= 11) profile.skin = 'cards';
          if (!state.audioFirstUserSet) state.audioFirstK1 = ms.step <= 2;
          if (profile.milestones[ms.step]) profile.milestones[ms.step].unlocked = true;
          setFeedback('Switched to Step ' + ms.step + ' — ' + ms.name + '.', '');
          populateStepSelect();
          persistIfEnabled();
          loadNextPracticeItem({ step: ms.step });
        });
        host.appendChild(btn);
      });
    }

    function renderStageNotice() {
      var notice = $('pw-stage-notice');
      if (!notice) return;
      clear(notice);
      notice.className = 'pw-stage-notice';
      if (state.mode !== 'practice' || state.showWelcomeGate || state.celebration) {
        notice.hidden = true;
        return;
      }
      var sStep = stageStep();
      var mState = profile.milestones[sStep] || {};
      var goal = engine.getStepGoal(profile, sStep);
      var hasTeacherAlert = (profile.needsTeacherQueue || []).some(function (a) { return a.step === sStep; });
      var hasPendingCheck = (profile.teacherChecks || []).some(function (c) { return c.step === sStep && c.followUp === 'pending'; });
      if (!mState.mastered && goal.target > 0 && goal.count >= goal.target && (hasTeacherAlert || hasPendingCheck)) {
        notice.hidden = false;
        notice.classList.add('is-pause');
        var bookNoun = sStep >= 11 ? 'a Step Folio' : 'a Mini-Book';
        var waitText = sStep < maxStepNum
          ? ('Nice work on Step ' + sStep + '! Your teacher has a quick 5-minute tip before Step ' + (sStep + 1) + ' opens — keep practicing or try ' + bookNoun + ' while you wait.')
          : 'Nice work on Step 16! Your teacher has a quick 5-minute tip to finish this milestone — keep practicing or try a Step Folio while you wait.';
        notice.appendChild(el('span', '', waitText));
        if (miniBooksApi) {
          var mbBtn = el('button', 'pw-btn pw-btn-quiet', sStep >= 11 ? 'Read Step Folio' : 'Read Mini-Book');
          mbBtn.type = 'button';
          mbBtn.addEventListener('click', function () { startMiniBook(sStep); });
          notice.appendChild(mbBtn);
        }
        return;
      }
      if (profile.strictUnitGates && !mState.mastered && typeof engine.getStepUnits === 'function') {
        var uInfo = engine.getStepUnits(profile, sStep);
        var skillUnits = (uInfo.units || []).filter(function (u) { return u.strand !== 'capstone'; });
        var capUnit = (uInfo.units || []).find(function (u) { return u.strand === 'capstone'; });
        if (skillUnits.length && skillUnits.every(function (u) { return u.done; }) && capUnit && !capUnit.done) {
          notice.hidden = false;
          notice.appendChild(el('span', '', 'Ready for your Step ' + sStep + ' Story Check! Complete the short story to unlock Step ' + Math.min(maxStepNum, sStep + 1) + '.'));
          var stBtn = el('button', 'pw-btn pw-btn-primary', 'Start Story Check');
          stBtn.type = 'button';
          stBtn.addEventListener('click', function () { startCapstone(sStep); });
          notice.appendChild(stBtn);
          return;
        }
      }
      notice.hidden = true;
    }

    function renderStageMeter() {
      var meter = $('pw-stage-meter');
      var labelEl = $('pw-stage-meter-label');
      var fillEl = $('pw-stage-meter-fill');
      var trackEl = meter ? meter.querySelector('.pw-stage-meter-track') : null;
      if (!meter || !labelEl || !fillEl) return;
      if (state.showWelcomeGate || (state.kioskRoster.length && !state.kioskActiveCode)) {
        meter.hidden = true;
        return;
      }
      meter.hidden = false;
      var label = '';
      var pct = 0;
      if (state.mode === 'placement' && state.placementSession) {
        var sess = state.placementSession;
        if (sess.done) {
          label = 'Step Check · Complete';
          pct = 100;
        } else {
          var qNum = (Array.isArray(sess.responses) ? sess.responses.length : 0) + 1;
          label = 'Step Check · Question ' + qNum;
          pct = Math.min(95, Math.round((qNum / 10) * 100));
        }
      } else if (state.mode === 'warmup' && state.warmUpState) {
        var ws = state.warmUpState;
        var wTot = (ws.cards && ws.cards.length) || 10;
        if (ws.done) {
          label = 'Warm-Up · Card ' + wTot + ' of ' + wTot;
          pct = 100;
        } else {
          var wCur = Math.min(wTot, (ws.index || 0) + 1);
          label = 'Warm-Up · Card ' + wCur + ' of ' + wTot;
          pct = Math.round((wCur / wTot) * 100);
        }
      } else if (state.mode === 'capstone' && state.capstoneState) {
        var cs = state.capstoneState;
        var cTot = (cs.capstone && cs.capstone.questions && cs.capstone.questions.length) || 2;
        var cCur = Math.min(cTot, (cs.index || 0) + 1);
        label = 'Story Check · Question ' + cCur + ' of ' + cTot;
        pct = Math.round((cCur / cTot) * 100);
      } else if (state.mode === 'minibook' && state.miniBookState) {
        var mbs = state.miniBookState;
        var bTot = (mbs.book && mbs.book.pages && mbs.book.pages.length) || 4;
        if (mbs.phase === 'check') {
          var qList = (mbs.book && Array.isArray(mbs.book.checkQuestions)) ? mbs.book.checkQuestions : [];
          var ansDone = (mbs.checkAnswers || []).filter(function (a) { return a != null; }).length;
          label = 'Mini-Book · Quick Check (' + ansDone + '/' + Math.max(1, qList.length) + ')';
          pct = qList.length ? Math.round(((bTot + ansDone) / (bTot + qList.length)) * 100) : 100;
        } else {
          var bCur = Math.min(bTot, (mbs.pageIdx || 0) + 1);
          label = 'Mini-Book · Page ' + bCur + ' of ' + bTot;
          pct = Math.round((bCur / bTot) * 100);
        }
      } else if (state.mode === 'oral_check' && state.oralState) {
        var os = state.oralState;
        label = 'Read-Aloud · Step ' + (os.step || stageStep());
        pct = (os.lastWordMarked || os.elapsedSec >= 60) ? 100 : Math.min(100, Math.round(((os.elapsedSec || 0) / 60) * 100));
      } else {
        var sStep = stageStep();
        var goal = engine.getStepGoal(profile, sStep);
        var cur = Math.min(goal.count, goal.target);
        var tot = Math.max(1, goal.target);
        label = 'Step ' + sStep + ' · ' + cur + ' of ' + tot;
        pct = Math.min(100, Math.round((cur / tot) * 100));
      }
      labelEl.textContent = label;
      if (trackEl) trackEl.setAttribute('aria-valuenow', String(pct));
      fillEl.className = 'pw-bar-fill pw-pct-' + pctBucket(pct);
    }

    function renderStepUnits() {
      var host = $('pw-step-units');
      if (!host) return;
      clear(host);
      var sStep = stageStep();
      if (sStep >= 11 && typeof engine.getPowerUpStrandProgress === 'function') {
        var bandKey = sStep <= 12 ? 'foundational' : (sStep <= 14 ? 'intermediate' : 'advanced');
        var puProg = engine.getPowerUpStrandProgress(profile, { extraItems: state.extraItems });
        var allDone = 0;
        var allTot = 0;
        (puProg.list || []).forEach(function (st) {
          var b = st && st[bandKey];
          if (b) { allDone += b.completed; allTot += b.total; }
        });
        var defs = [
          { key: '', label: 'All Strands', doneCount: allDone, totalCount: allTot, done: allTot > 0 && allDone >= allTot },
        ];
        ['word_study', 'grammar', 'comprehension'].forEach(function (k) {
          var st = puProg.strands && puProg.strands[k];
          var b = st && st[bandKey];
          defs.push({
            key: k,
            label: (st && st.label) || secondaryNames[k] || k,
            doneCount: b ? b.completed : 0,
            totalCount: b ? b.total : 0,
            done: Boolean(b && b.done),
          });
        });
        defs.forEach(function (d) {
          var active = state.powerUpStrandFilter === d.key;
          var txt = d.label + (d.totalCount > 0 ? (' · ' + d.doneCount + '/' + d.totalCount) : '') + (d.done ? ' ✓' : '');
          var pillBtn = el('button', 'pw-powerup-pill' + (d.done ? ' is-done' : ''), txt);
          pillBtn.type = 'button';
          pillBtn.setAttribute('data-powerup-strand', d.key);
          pillBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
          pillBtn.disabled = state.mode !== 'practice';
          pillBtn.addEventListener('click', function () {
            markUserActive();
            state.powerUpStrandFilter = d.key;
            loadNextPracticeItem({ step: sStep, powerUpStrand: state.powerUpStrandFilter });
          });
          host.appendChild(pillBtn);
        });
        var capDone = Boolean(Array.isArray(profile.capstoneCompletedSteps) && profile.capstoneCompletedSteps.indexOf(sStep) >= 0);
        var passBtn = el('button', 'pw-powerup-pill pw-powerup-passage-btn' + (capDone ? ' is-done' : ''), 'Passage Check' + (capDone ? ' ✓' : ''));
        passBtn.type = 'button';
        passBtn.setAttribute('data-step-unit', 'capstone');
        passBtn.disabled = state.mode !== 'practice';
        passBtn.addEventListener('click', function () { startCapstone(sStep); });
        host.appendChild(passBtn);
        if (state.activeItem && state.activeItem._isSpacedReview) {
          host.appendChild(el('span', 'pw-unit-pill is-review', state.zenMode ? 'Quick Review' : 'Spaced Retention Check'));
        }
        renderStageNotice();
        return;
      }
      var uInfo = typeof engine.getStepUnits === 'function'
        ? engine.getStepUnits(profile, sStep)
        : { units: (typeof engine.getStepStrandChecklist === 'function' ? engine.getStepStrandChecklist(profile, sStep) : []) };
      (uInfo.units || []).forEach(function (u) {
        var txt = u.label + ': ' + Math.min(u.completed, u.target) + '/' + u.target + (u.done ? ' ✓' : '');
        if (u.strand === 'capstone') {
          var capPill = el('button', 'pw-unit-pill pw-unit-btn' + (u.done ? ' is-done' : ''), txt);
          capPill.type = 'button';
          capPill.setAttribute('data-step-unit', u.strand);
          capPill.disabled = state.mode !== 'practice';
          capPill.addEventListener('click', function () { startCapstone(sStep); });
          host.appendChild(capPill);
        } else {
          var pill = el('span', 'pw-unit-pill' + (u.done ? ' is-done' : ''), txt);
          pill.setAttribute('data-step-unit', u.strand);
          host.appendChild(pill);
        }
      });
      if (state.activeItem && state.activeItem._isSpacedReview) {
        host.appendChild(el('span', 'pw-unit-pill is-review', state.zenMode ? 'Quick Review' : 'Spaced Retention Check'));
      }
      renderStageNotice();
    }

    function renderStrands() {
      var host = $('pw-strands-grid');
      if (!host) return;
      clear(host);
      bank.STRANDS.forEach(function (st) {
        var stat = profile.strands[st.id] || { attempted: 0, mastered: 0, guided: 0, microLesson: 0 };
        var completed = stat.mastered + stat.guided + stat.microLesson;
        var pct = stat.attempted ? Math.round((completed / stat.attempted) * 100) : 0;
        var bucket = Math.max(0, Math.min(100, Math.round(pct / 5) * 5));
        if (pct > 0 && bucket === 0) bucket = 5;
        var card = el('div', 'pw-strand-card');
        card.appendChild(el('div', 'pw-strand-name', st.label));
        card.appendChild(el('div', 'pw-strand-stat', stat.attempted
          ? (completed + ' of ' + stat.attempted + ' completed (' + stat.mastered + ' first-try)')
          : 'Ready when you reach this strand'));
        var track = el('div', 'pw-bar-track');
        var fill = el('div', 'pw-bar-fill pw-pct-' + bucket);
        fill.setAttribute('data-pct', String(pct));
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
        cardBtn.setAttribute('aria-keyshortcuts', String(idx + 1));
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
        listen.appendChild(document.createTextNode('Hear'));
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

    function focusStageControl(selector, fallbackSelector) {
      var target = (selector && document.querySelector('#pw-stage-host ' + selector))
        || (fallbackSelector && document.querySelector('#pw-stage-host ' + fallbackSelector))
        || $('pw-stage-heading');
      if (target && typeof target.focus === 'function') {
        try { target.focus({ preventScroll: true }); } catch (_) {}
      }
    }

    function applyWelcomeCodeName(rawVal) {
      var code = String(rawVal || '').trim().slice(0, 40);
      if (!code || code === profile.learnerCode) return;
      if (assignedCode || state.kioskRoster.length) return;
      if (profilesHere[code]) {
        changeReader(code);
        return;
      }
      profile.learnerCode = code;
      if ($('pw-learner-code')) $('pw-learner-code').value = profile.learnerCode;
      syncHomeLangSelectValue();
      if ($('pw-weekly-goal')) $('pw-weekly-goal').value = String(profile.weeklyGoalMin || 45);
      rebuildExtraItems(null);
      persistIfEnabled();
    }

    function renderWelcomeGate(host, pill, heading) {
      if (heading) heading.textContent = 'Welcome to Guided Reading';
      if (pill) { pill.textContent = 'Get Started'; pill.className = 'pw-pill'; }
      var card = el('div', 'pw-welcome-gate pw-welcome-card');
      card.setAttribute('data-pw-welcome-gate', '1');
      card.appendChild(el('h3', '', 'Ready to read?'));
      card.appendChild(el('p', 'hint', 'Enter a code name (no real names needed), then take a quick check to find your step or load your Backpack.'));
      var welcomeSpeech = 'Welcome to Guided Reading. Ready to read? Enter a code name, choose where to begin, then press Start Quick Placement or Start Practicing.';
      var welcomeAudioRow = el('div', 'pw-audio-row');
      var welcomeListenBtn = el('button', 'pw-btn pw-btn-quiet pw-btn-listen');
      welcomeListenBtn.type = 'button';
      welcomeListenBtn.id = 'pw-welcome-listen';
      welcomeListenBtn.setAttribute('data-pw-listen', 'welcome');
      var wIc = el('span', '', '🔊 ');
      wIc.setAttribute('aria-hidden', 'true');
      welcomeListenBtn.appendChild(wIc);
      welcomeListenBtn.appendChild(document.createTextNode('Listen'));
      welcomeListenBtn.addEventListener('click', function () {
        markUserActive();
        speakText(welcomeSpeech, clearSpeakingHighlights, clearSpeakingHighlights);
      });
      welcomeAudioRow.appendChild(welcomeListenBtn);
      card.appendChild(welcomeAudioRow);

      var field = el('div', 'pw-welcome-field');
      var codeLbl = el('label', '', 'Code name');
      codeLbl.htmlFor = 'pw-welcome-code';
      var codeInput = document.createElement('input');
      codeInput.type = 'text';
      codeInput.id = 'pw-welcome-code';
      codeInput.maxLength = 40;
      codeInput.autocomplete = 'off';
      codeInput.placeholder = 'e.g. RiverFox4';
      codeInput.value = profile.learnerCode === 'Reader1' ? '' : profile.learnerCode;
      field.appendChild(codeLbl);
      field.appendChild(codeInput);
      card.appendChild(field);

      var bandsFs = document.createElement('fieldset');
      bandsFs.className = 'pw-welcome-bands';
      bandsFs.appendChild(el('legend', '', 'Choose where to begin'));
      var bandRow = el('div', 'pw-welcome-band-row');
      var bandDefs = [
        { key: 'k2', startStep: 1, label: 'Early Sounds & Words (Steps 1–2)' },
        { key: 'g35', startStep: 3, label: 'Word Patterns & Stories (Steps 3–10)' },
        { key: 'g612', startStep: 11, label: 'Roots, Syntax & Passages (Steps 11–16)' },
      ];
      bandDefs.forEach(function (bd) {
        var bBtn = el('button', 'pw-btn pw-btn-quiet pw-welcome-band-btn', bd.label);
        bBtn.type = 'button';
        bBtn.setAttribute('data-welcome-band', bd.key);
        bBtn.setAttribute('aria-pressed', state.welcomeBandKey === bd.key ? 'true' : 'false');
        bBtn.addEventListener('click', function () {
          markUserActive();
          state.welcomeBandKey = bd.key;
          state.welcomeBandStart = bd.startStep;
          bandRow.querySelectorAll('[data-welcome-band]').forEach(function (node) {
            node.setAttribute('aria-pressed', node.getAttribute('data-welcome-band') === bd.key ? 'true' : 'false');
          });
        });
        bandRow.appendChild(bBtn);
      });
      bandsFs.appendChild(bandRow);
      card.appendChild(bandsFs);

      var actRow = el('div', 'pw-alert-actions');
      var placeBtn = el('button', 'pw-btn pw-btn-primary', 'Start Quick Placement');
      placeBtn.type = 'button';
      placeBtn.id = 'pw-welcome-placement';
      placeBtn.addEventListener('click', function () {
        markUserActive();
        applyWelcomeCodeName(codeInput.value);
        startPlacement(state.welcomeBandStart, { band: state.welcomeBandKey });
      });
      var startNowBtn = el('button', 'pw-btn', 'Start Practicing');
      startNowBtn.type = 'button';
      startNowBtn.id = 'pw-welcome-start';
      startNowBtn.addEventListener('click', function () {
        markUserActive();
        applyWelcomeCodeName(codeInput.value);
        state.showWelcomeGate = false;
        var startS = Math.max(1, Math.min(maxStepNum, Number(state.welcomeBandStart) || 1));
        profile.currentStep = startS;
        if (startS >= 11) profile.skin = 'cards';
        if (!state.audioFirstUserSet) state.audioFirstK1 = startS <= 2;
        if (profile.milestones[startS]) profile.milestones[startS].unlocked = true;
        populateStepSelect();
        persistIfEnabled();
        loadNextPracticeItem({ step: startS });
        focusReadingHeading('pw-stage-heading');
      });
      var resumeToggle = el('button', 'pw-btn pw-btn-quiet', 'Load Backpack or Pick a Step');
      resumeToggle.type = 'button';
      resumeToggle.id = 'pw-welcome-resume-toggle';
      resumeToggle.setAttribute('aria-expanded', state.welcomeResumeOpen ? 'true' : 'false');
      resumeToggle.addEventListener('click', function () {
        markUserActive();
        applyWelcomeCodeName(codeInput.value);
        state.welcomeResumeOpen = !state.welcomeResumeOpen;
        renderStage();
        focusStageControl(state.welcomeResumeOpen ? '#pw-welcome-step-select' : '#pw-welcome-resume-toggle');
      });
      actRow.appendChild(placeBtn);
      actRow.appendChild(startNowBtn);
      actRow.appendChild(resumeToggle);
      card.appendChild(actRow);

      if (state.welcomeResumeOpen) {
        var resumeBox = el('div', 'pw-welcome-resume');
        var bpLbl = el('label', 'pw-drop-label', 'Choose a saved Backpack or result file (.json / .csv)');
        bpLbl.htmlFor = 'pw-welcome-import';
        var bpInput = document.createElement('input');
        bpInput.type = 'file';
        bpInput.id = 'pw-welcome-import';
        bpInput.className = 'pw-sr-input';
        bpInput.accept = '.csv,.json,text/csv,application/json';
        bpInput.addEventListener('change', function (ev) {
          if (ev.target.files && ev.target.files[0]) handleImportedFile(ev.target.files[0]);
          ev.target.value = '';
        });
        resumeBox.appendChild(bpLbl);
        resumeBox.appendChild(bpInput);

        var stepRow = el('div', 'pw-step-select-row');
        var stepLbl = el('label', 'pw-sr-input', 'Pick any step');
        stepLbl.htmlFor = 'pw-welcome-step-select';
        var stepSel = document.createElement('select');
        stepSel.id = 'pw-welcome-step-select';
        stepSel.className = 'pw-inline-select';
        allMilestones.forEach(function (ms) {
          var opt = el('option', '', 'Step ' + ms.step + ' — ' + ms.name);
          opt.value = String(ms.step);
          if (ms.step === profile.currentStep) opt.selected = true;
          stepSel.appendChild(opt);
        });
        var goStepBtn = el('button', 'pw-btn pw-btn-primary', 'Practice this step');
        goStepBtn.type = 'button';
        goStepBtn.id = 'pw-welcome-go-step';
        goStepBtn.addEventListener('click', function () {
          markUserActive();
          applyWelcomeCodeName(codeInput.value);
          state.showWelcomeGate = false;
          var chosen = Math.max(1, Math.min(maxStepNum, Number(stepSel.value) || 1));
          profile.currentStep = chosen;
          if (chosen >= 11) profile.skin = 'cards';
          if (!state.audioFirstUserSet) state.audioFirstK1 = chosen <= 2;
          if (profile.milestones[chosen]) profile.milestones[chosen].unlocked = true;
          populateStepSelect();
          persistIfEnabled();
          loadNextPracticeItem({ step: chosen });
          focusReadingHeading('pw-stage-heading');
        });
        stepRow.appendChild(stepLbl);
        stepRow.appendChild(stepSel);
        stepRow.appendChild(goStepBtn);
        resumeBox.appendChild(stepRow);
        card.appendChild(resumeBox);
      }
      host.appendChild(card);
    }

    function renderStage(opts) {
      if (!(opts && opts.keepAudio)) stopNarration();
      renderStageMeter();
      var host = $('pw-stage-host');
      var pill = $('pw-phase-pill');
      var heading = $('pw-stage-heading');
      if (!host) return;
      clear(host);

      if (state.showWelcomeGate) {
        renderWelcomeGate(host, pill, heading);
        return;
      }

      if (state.celebration) {
        var celStep = Number(state.celebration.step) || stageStep();
        if (pill) {
          pill.textContent = (profile.skin === 'cards' || celStep >= 11)
            ? ('Step ' + celStep + ' · Milestone Complete')
            : ('Step ' + celStep + ' · Progress');
          pill.className = 'pw-pill';
        }
        return;
      }

      if (state.mode === 'warmup' && state.warmUpState) {
        renderWarmUpStage(host, pill, heading);
        return;
      }

      function pickRecorderMime() {
        if (typeof window === 'undefined' || typeof window.MediaRecorder !== 'function' || typeof window.MediaRecorder.isTypeSupported !== 'function') return '';
        var prefs = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/ogg'];
        for (var i = 0; i < prefs.length; i += 1) {
          try { if (window.MediaRecorder.isTypeSupported(prefs[i])) return prefs[i]; } catch (_) {}
        }
        return '';
      }

      function encodeBlobToDataUrl(blob) {
        return new Promise(function (resolve, reject) {
          if (typeof FileReader !== 'function') { reject(new Error('FileReader unavailable')); return; }
          var fr = new FileReader();
          fr.onload = function () { resolve(typeof fr.result === 'string' ? fr.result : ''); };
          fr.onerror = function () { reject(new Error('Could not read audio clip')); };
          fr.readAsDataURL(blob);
        });
      }

      function buildOralClipFilename(stepNum) {
        var today = new Date().toISOString().slice(0, 10);
        return 'oral-reading-' + safeFileStem(profile && profile.learnerCode) + '-step' + Math.max(1, Number(stepNum) || 1) + '-' + today + '.webm';
      }

      function mountOralClipControls(audioSlot, recHost, cfg) {
        var maxSec = (engine && engine.MAX_ORAL_CLIP_SEC) || 45;
        var maxClips = (engine && engine.MAX_ORAL_CLIPS) || 3;
        var maxDataUrlLen = (engine && engine.MAX_ORAL_CLIP_DATAURL_LEN) || 360000;
        var idPrefix = cfg.idPrefix || 'pw-oral';
        var getAlive = cfg.isAlive || function () { return true; };

        function renderAudioSlot() {
          clear(audioSlot);
          var attachedList = Array.isArray(profile.oralClips) ? profile.oralClips : [];
          if (recHost.audioUrl) {
            var aud = document.createElement('audio');
            aud.controls = true;
            aud.src = recHost.audioUrl;
            aud.setAttribute('aria-label', 'Recorded oral reading playback');
            audioSlot.appendChild(aud);

            var actRow = el('div', 'pw-oral-clip-actions');
            var attachBtn = el('button', 'pw-btn pw-btn-primary', recHost.attachedClipId ? 'Attached to Turn-In JSON ✓' : 'Attach Clip to Turn-In JSON');
            attachBtn.type = 'button';
            attachBtn.id = idPrefix + '-attach-clip';
            attachBtn.setAttribute('data-oral-attach-clip', cfg.source || 'oral_check');
            attachBtn.disabled = !recHost.audioBlob || Boolean(recHost.attachedClipId);
            attachBtn.addEventListener('click', function () {
              markUserActive();
              if (!recHost.audioBlob || typeof engine.recordOralClip !== 'function') return;
              attachBtn.disabled = true;
              encodeBlobToDataUrl(recHost.audioBlob).then(function (dataUrl) {
                if (!getAlive()) return;
                if (!dataUrl || dataUrl.length > maxDataUrlLen) {
                  attachBtn.disabled = false;
                  setFeedback('Clip is larger than the offline Turn-In JSON limit (~270 KB). Record a shorter 30-45s clip or use Download audio (.webm).', '');
                  return;
                }
                var fullText = String(cfg.getText() || '').trim();
                var wordsArr = fullText.split(/\s+/).filter(Boolean);
                var saved = engine.recordOralClip(profile, {
                  step: cfg.step,
                  title: cfg.title,
                  source: cfg.source || 'oral_check',
                  text: fullText,
                  words: wordsArr,
                  durationSec: Math.max(1, Math.min(maxSec, Math.round(recHost.audioDurationSec || 1))),
                  mime: recHost.audioMime || 'audio/webm',
                  dataUrl: dataUrl,
                  byteLength: recHost.audioBlob.size || 0,
                });
                if (!saved) {
                  attachBtn.disabled = false;
                  setFeedback('Could not validate that audio clip for Turn-In JSON — use Download audio (.webm) instead.', '');
                  return;
                }
                recHost.attachedClipId = saved.id;
                persistIfEnabled();
                setFeedback('Attached ' + saved.durationSec + 's audio clip to Turn-In JSON (' + profile.oralClips.length + '/' + maxClips + ' clips ready offline; zero network).', 'good');
                renderAudioSlot();
              }).catch(function () {
                attachBtn.disabled = false;
                setFeedback('Could not encode audio clip — use Download audio (.webm) instead.', '');
              });
            });
            actRow.appendChild(attachBtn);

            if (recHost.attachedClipId && typeof engine.removeOralClip === 'function') {
              var rmBtn = el('button', 'pw-btn pw-btn-quiet', 'Remove Clip');
              rmBtn.type = 'button';
              rmBtn.id = idPrefix + '-remove-clip';
              rmBtn.addEventListener('click', function () {
                markUserActive();
                engine.removeOralClip(profile, recHost.attachedClipId);
                recHost.attachedClipId = '';
                persistIfEnabled();
                setFeedback('Removed audio clip from Turn-In JSON.', '');
                renderAudioSlot();
              });
              actRow.appendChild(rmBtn);
            }

            var dlBtn = el('button', 'pw-btn pw-btn-quiet', 'Download Audio (.webm)');
            dlBtn.type = 'button';
            dlBtn.id = idPrefix + '-download-clip';
            dlBtn.setAttribute('data-oral-download-clip', cfg.source || 'oral_check');
            dlBtn.disabled = !recHost.audioBlob;
            dlBtn.addEventListener('click', function () {
              markUserActive();
              if (!recHost.audioBlob) return;
              var fname = buildOralClipFilename(cfg.step);
              downloadBlob(fname, recHost.audioBlob, recHost.audioMime || 'audio/webm');
              setFeedback('Downloaded ' + fname + ' to your device (zero network, zero PII).', 'good');
            });
            actRow.appendChild(dlBtn);
            audioSlot.appendChild(actRow);
          }

          if (attachedList.length) {
            var badge = el('p', 'hint pw-oral-clip-badge', 'Turn-In JSON has ' + attachedList.length + ' of ' + maxClips + ' async oral reading ' + (attachedList.length === 1 ? 'clip' : 'clips') + ' attached (stays offline until you save/turn in).');
            badge.setAttribute('data-oral-clips-count', String(attachedList.length));
            audioSlot.appendChild(badge);
          }
        }

        var recBtn = null;
        if (typeof navigator !== 'undefined' && navigator.mediaDevices && typeof window.MediaRecorder === 'function') {
          var idleLabel = cfg.idleLabel || ('Record Read-Aloud (max ' + maxSec + 's · stays offline)');
          recBtn = el('button', 'pw-btn pw-btn-quiet', recHost.recording ? ('Stop Recording (' + (recHost.recSec || 0) + 's / ' + maxSec + 's)') : idleLabel);
          recBtn.type = 'button';
          recBtn.id = idPrefix + '-record-clip';
          recBtn.setAttribute('data-oral-record-btn', cfg.source || 'oral_check');
          recBtn.addEventListener('click', function () {
            markUserActive();
            if (recHost.recording && recHost.recorder) {
              if (recHost.recTimerId) { clearInterval(recHost.recTimerId); recHost.recTimerId = null; }
              try { recHost.recorder.stop(); } catch (_) {}
              recHost.recording = false;
              recBtn.textContent = idleLabel;
              return;
            }
            navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
              if (!getAlive()) { stream.getTracks().forEach(function (t) { t.stop(); }); return; }
              var chunks = [];
              var mime = pickRecorderMime();
              var mr;
              try {
                var mrOpts = { audioBitsPerSecond: 24000 };
                if (mime) mrOpts.mimeType = mime;
                mr = new window.MediaRecorder(stream, mrOpts);
              } catch (_) {
                mr = new window.MediaRecorder(stream);
              }
              recHost.recorder = mr;
              recHost.recording = true;
              recHost.recSec = 0;
              recHost.recStartedAt = Date.now();
              recHost.attachedClipId = '';
              recBtn.textContent = 'Stop Recording (0s / ' + maxSec + 's)';
              if (recHost.recTimerId) clearInterval(recHost.recTimerId);
              recHost.recTimerId = setInterval(function () {
                if (!getAlive() || !recHost.recording) {
                  clearInterval(recHost.recTimerId);
                  recHost.recTimerId = null;
                  return;
                }
                recHost.recSec = Math.min(maxSec, Math.round((Date.now() - recHost.recStartedAt) / 1000));
                recBtn.textContent = 'Stop Recording (' + recHost.recSec + 's / ' + maxSec + 's)';
                if (recHost.recSec >= maxSec) {
                  clearInterval(recHost.recTimerId);
                  recHost.recTimerId = null;
                  try { mr.stop(); } catch (_) {}
                }
              }, 500);
              mr.ondataavailable = function (ev) { if (ev.data && ev.data.size) chunks.push(ev.data); };
              mr.onstop = function () {
                if (recHost.recTimerId) { clearInterval(recHost.recTimerId); recHost.recTimerId = null; }
                stream.getTracks().forEach(function (t) { t.stop(); });
                if (!getAlive()) return;
                var usedMime = mr.mimeType || mime || 'audio/webm';
                var blob = new Blob(chunks, { type: usedMime });
                if (recHost.audioUrl) { try { URL.revokeObjectURL(recHost.audioUrl); } catch (_) {} }
                recHost.audioBlob = blob;
                recHost.audioMime = usedMime;
                recHost.audioDurationSec = Math.max(1, Math.min(maxSec, Math.round((Date.now() - (recHost.recStartedAt || Date.now())) / 1000) || recHost.recSec || 1));
                recHost.audioUrl = URL.createObjectURL(blob);
                recHost.recording = false;
                recBtn.textContent = idleLabel;
                renderAudioSlot();
              };
              mr.start();
            }).catch(function () {
              setFeedback('Microphone is unavailable or blocked — you can still use the Teacher-Tap scorer or continue offline.', '');
            });
          });
        }
        renderAudioSlot();
        return { recBtn: recBtn, renderAudioSlot: renderAudioSlot };
      }

      if (state.mode === 'minibook' && state.miniBookState && miniBooksApi) {
        var mbs = state.miniBookState;
        var bk = mbs.book;
        var isBonusBook = bk.bookVariant === 'bonus';
        var checkQs = Array.isArray(bk.checkQuestions) ? bk.checkQuestions : [];
        if (heading) heading.textContent = (isBonusBook ? 'Bonus Read: ' : 'Mini-Book: ') + bk.title + ' (Step ' + bk.step + ')';

        function leaveBook(finished, checkStats) {
          if (state.miniBookState !== mbs) return;
          stopNarration();
          if (mbs.recTimerId) { clearInterval(mbs.recTimerId); mbs.recTimerId = null; }
          if (mbs.recording && mbs.recorder) { try { mbs.recorder.stop(); } catch (_) {} }
          if (mbs.audioUrl) { try { URL.revokeObjectURL(mbs.audioUrl); } catch (_) {} }
          if (finished && typeof engine.recordMiniBookComplete === 'function') {
            if (checkStats && checkStats.compTotal > 0) {
              engine.recordMiniBookComplete(profile, bk.step, {
                compRight: checkStats.compRight,
                compTotal: checkStats.compTotal,
              });
            } else {
              engine.recordMiniBookComplete(profile, bk.step);
            }
            persistIfEnabled();
            flushSyncNow();
          }
          state.miniBookState = null;
          state.mode = 'practice';
          var finishMsg = finished
            ? ('Finished “' + bk.title + '”' + (checkStats && checkStats.compTotal > 0 ? (' (' + checkStats.compRight + ' of ' + checkStats.compTotal + ' on Quick Check)') : '') + '. Try the next question when you are ready.')
            : '';
          setFeedback(finishMsg, finished ? 'good' : '');
          if (state.activeItem && state.branchState && !state.branchState.resolved) {
            state.itemShownAtTs = Date.now() - mbs.practiceMs;
            renderAll();
          } else loadNextPracticeItem({ step: profile.currentStep });
          if (heading) heading.focus();
        }

        if (mbs.phase === 'check' && checkQs.length) {
          if (pill) { pill.textContent = 'Quick Check · ' + bk.title; pill.className = 'pw-pill'; }
          var cFrame = el('div', 'pw-book-frame');
          cFrame.setAttribute('data-minibook-step', String(bk.step));
          cFrame.setAttribute('data-minibook-check', '1');
          cFrame.appendChild(el('h3', '', 'Quick Check: ' + bk.title));
          cFrame.appendChild(el('p', 'hint', 'Answer ' + checkQs.length + ' quick questions about the book you just read.'));

          if (!Array.isArray(mbs.checkAnswers)) mbs.checkAnswers = [];
          var qWrap = el('div', 'pw-book-check-box');
          checkQs.forEach(function (cq, qIdx) {
            var qCard = el('div', 'pw-book-check-q');
            qCard.setAttribute('data-book-check-question', String(qIdx));
            qCard.appendChild(el('h4', '', (qIdx + 1) + '. ' + cq.prompt));
            var listenRow = el('div', 'pw-audio-row');
            var qListen = el('button', 'pw-btn pw-btn-quiet pw-btn-listen', '🔊 Listen to question');
            qListen.type = 'button';
            qListen.addEventListener('click', function () {
              markUserActive();
              var chRead = (cq.choices || []).map(function (c, ci) { return 'Choice ' + (ci + 1) + ': ' + c; }).join('. ');
              speakText(cq.prompt + '. ' + chRead, clearSpeakingHighlights, clearSpeakingHighlights);
            });
            listenRow.appendChild(qListen);
            qCard.appendChild(listenRow);

            var picked = mbs.checkAnswers[qIdx];
            var answered = picked != null;
            var chGrid = el('div', 'pw-choices-grid');
            (cq.choices || []).forEach(function (chTxt, cIdx) {
              var isPicked = answered && picked === cIdx;
              var isRightAns = cIdx === cq.answer;
              var btnCls = 'pw-choice-btn';
              if (answered && isPicked) btnCls += isRightAns ? ' is-picked-right' : ' is-picked-retry';
              else if (answered && isRightAns) btnCls += ' is-picked-right';
              var cb = el('button', btnCls, chTxt);
              cb.type = 'button';
              cb.disabled = answered;
              cb.setAttribute('data-book-check-q', String(qIdx));
              cb.setAttribute('data-book-check-choice', String(cIdx));
              cb.setAttribute('aria-pressed', isPicked ? 'true' : 'false');
              cb.addEventListener('click', function () {
                markUserActive();
                if (mbs.checkAnswers[qIdx] != null) return;
                mbs.checkAnswers[qIdx] = cIdx;
                if (cIdx === cq.answer) playChime('correct');
                var fbReadText = (cIdx === cq.answer ? 'Nice catch! ' : 'Good try — ') + (cq.feedback || ('The best answer is: ' + (cq.choices[cq.answer] || '') + '.'));
                renderStage();
                if (state.autoRead || state.audioFirstK1) {
                  speakText(fbReadText, clearSpeakingHighlights, clearSpeakingHighlights);
                }
                var nextQ = document.querySelector('#pw-stage-host [data-book-check-q="' + (qIdx + 1) + '"]') || $('pw-book-finish-check');
                if (nextQ && typeof nextQ.focus === 'function') {
                  try { nextQ.focus({ preventScroll: true }); } catch (_) {}
                }
              });
              chGrid.appendChild(cb);
            });
            qCard.appendChild(chGrid);

            if (answered) {
              var wasRight = picked === cq.answer;
              var fbText = (wasRight ? 'Nice catch! ' : 'Good try — ') + (cq.feedback || ('The best answer is: ' + (cq.choices[cq.answer] || '') + '.'));
              var fbWrap = el('div', 'pw-book-check-feedback ' + (wasRight ? 'is-right' : 'is-retry'));
              fbWrap.appendChild(el('p', 'pw-book-check-feedback-text', fbText));
              var fbListenBtn = el('button', 'pw-btn pw-btn-quiet pw-btn-listen pw-book-check-listen');
              fbListenBtn.type = 'button';
              fbListenBtn.setAttribute('data-book-check-listen', String(qIdx));
              fbListenBtn.setAttribute('aria-label', 'Listen to feedback for question ' + (qIdx + 1));
              var fbIc = el('span', '', '🔊 ');
              fbIc.setAttribute('aria-hidden', 'true');
              fbListenBtn.appendChild(fbIc);
              fbListenBtn.appendChild(document.createTextNode('Listen'));
              fbListenBtn.addEventListener('click', function () {
                markUserActive();
                speakText(fbText, clearSpeakingHighlights, clearSpeakingHighlights);
              });
              fbWrap.appendChild(fbListenBtn);
              qCard.appendChild(fbWrap);
            }
            qWrap.appendChild(qCard);
          });
          cFrame.appendChild(qWrap);

          var answeredCount = checkQs.filter(function (_, qi) { return mbs.checkAnswers[qi] != null; }).length;
          var rightCount = checkQs.filter(function (cq, qi) { return mbs.checkAnswers[qi] === cq.answer; }).length;
          var allDone = answeredCount >= checkQs.length;
          if (allDone) {
            cFrame.appendChild(el('p', 'pw-feedback is-good', 'Quick Check complete: ' + rightCount + ' of ' + checkQs.length + ' right.'));
          }

          var cNav = el('div', 'pw-book-nav');
          var reviewPagesBtn = el('button', 'pw-btn pw-btn-quiet', 'Review story pages');
          reviewPagesBtn.type = 'button';
          reviewPagesBtn.id = 'pw-book-review-pages';
          reviewPagesBtn.addEventListener('click', function () {
            clearSpeakingHighlights();
            mbs.phase = 'read';
            mbs.pageIdx = 0;
            renderStage();
            focusReadingHeading('pw-stage-heading');
          });
          var finishChkBtn = el('button', 'pw-btn pw-btn-primary', 'Finish Book & Practice');
          finishChkBtn.type = 'button';
          finishChkBtn.id = 'pw-book-finish-check';
          finishChkBtn.disabled = !allDone;
          finishChkBtn.addEventListener('click', function () {
            leaveBook(true, { compRight: rightCount, compTotal: checkQs.length });
          });
          var backChkBtn = el('button', 'pw-btn pw-btn-quiet', 'Back to practice');
          backChkBtn.type = 'button';
          backChkBtn.id = 'pw-book-return';
          backChkBtn.addEventListener('click', function () { leaveBook(false); });
          cNav.appendChild(reviewPagesBtn);
          cNav.appendChild(finishChkBtn);
          cNav.appendChild(backChkBtn);
          cFrame.appendChild(cNav);
          host.appendChild(cFrame);
          return;
        }

        var pg = bk.pages[mbs.pageIdx] || bk.pages[0];
        if (pill) { pill.textContent = 'Page ' + (mbs.pageIdx + 1) + ' of ' + bk.pages.length + ' · ' + bk.patternFocus; pill.className = 'pw-pill'; }

        var bFrame = el('div', 'pw-book-frame');
        bFrame.setAttribute('data-minibook-step', String(bk.step));
        bFrame.setAttribute('data-minibook-variant', isBonusBook ? 'bonus' : 'primary');

        // 32-Book Decodable Library Switcher (Primary Book 1 + Bonus Read Book 2 per Step 1-16)
        if (deepBanks && typeof deepBanks.getBonusMiniBook === 'function') {
          var primBook = miniBooksApi.getMiniBook(bk.step);
          var bonusBook = deepBanks.getBonusMiniBook(bk.step);
          if (primBook && bonusBook) {
            var swBar = el('div', 'pw-book-library-switch pw-no-print');
            swBar.setAttribute('role', 'group');
            swBar.setAttribute('aria-label', 'Step ' + bk.step + ' decodable books (2 reads per step · 32-book library)');
            swBar.setAttribute('data-minibook-library-switch', String(bk.step));
            var b1Btn = el('button', 'pw-btn pw-btn-small' + (!isBonusBook ? ' pw-btn-primary' : ' pw-btn-quiet'), 'Book 1: ' + primBook.title);
            b1Btn.type = 'button';
            b1Btn.setAttribute('data-minibook-pick', 'primary');
            b1Btn.setAttribute('aria-pressed', !isBonusBook ? 'true' : 'false');
            b1Btn.addEventListener('click', function () { if (isBonusBook) startMiniBook(bk.step, 'primary'); });
            var b2Btn = el('button', 'pw-btn pw-btn-small' + (isBonusBook ? ' pw-btn-primary' : ' pw-btn-quiet'), 'Book 2 (Bonus): ' + bonusBook.title);
            b2Btn.type = 'button';
            b2Btn.setAttribute('data-minibook-pick', 'bonus');
            b2Btn.setAttribute('aria-pressed', isBonusBook ? 'true' : 'false');
            b2Btn.addEventListener('click', function () { if (!isBonusBook) startMiniBook(bk.step, 'bonus'); });
            swBar.appendChild(b1Btn);
            swBar.appendChild(b2Btn);
            bFrame.appendChild(swBar);
          }
        }

        if (mbs.pageIdx === 0 && Array.isArray(bk.focusWords) && bk.focusWords.length) {
          var wuStrip = el('div', 'pw-book-warmup');
          wuStrip.setAttribute('data-book-warmup', String(bk.step));
          wuStrip.appendChild(el('p', 'pw-book-warmup-title', 'Warm-Up Words — tap any word to hear it before reading:'));
          var wuPills = el('div', 'pw-book-warmup-pills');
          bk.focusWords.forEach(function (fw) {
            var cleanFw = String(fw || '').trim();
            if (!cleanFw) return;
            var pillBtn = el('button', 'pw-book-warmup-pill', cleanFw);
            pillBtn.type = 'button';
            pillBtn.setAttribute('data-book-warmup-word', cleanFw);
            pillBtn.addEventListener('click', function () {
              markUserActive();
              stopNarration();
              var ticket = audioTicket;
              pillBtn.classList.add('is-speaking');
              var cleanKey = cleanFw.replace(/[^a-zA-Z'-]/g, '').toLowerCase();
              if (isBonusBook) {
                playWordClip(cleanKey || cleanFw, '', clearSpeakingHighlights);
              } else {
                loadBookAudio(bk.step).then(function (bkAudio) {
                  if (ticket !== audioTicket) return;
                  var src = bkAudio && bkAudio.words && bkAudio.words[cleanKey];
                  playWordClip(cleanKey || cleanFw, src, clearSpeakingHighlights);
                });
              }
            });
            wuPills.appendChild(pillBtn);
          });
          wuStrip.appendChild(wuPills);
          bFrame.appendChild(wuStrip);
        }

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
            if (isBonusBook) {
              playWordClip(cleanW, '', clearSpeakingHighlights);
            } else {
              ensurePathwayAudioShard('minibooks');
              loadBookAudio(bk.step).then(function (bank) {
                if (ticket !== audioTicket) return;
                var src = bank && bank.words && bank.words[cleanW.toLowerCase()];
                playWordClip(cleanW, src, clearSpeakingHighlights);
              });
            }
          });
          wordWrap.appendChild(wb);
        });
        bFrame.appendChild(wordWrap);
        bFrame.appendChild(el('p', 'hint pw-book-caption', 'Tap any word to hear it aloud. Indigo words highlight today\'s target pattern (' + bk.patternFocus + ').'));

        var dotsRow = el('div', 'pw-book-dots');
        dotsRow.setAttribute('aria-label', 'Page ' + (mbs.pageIdx + 1) + ' of ' + bk.pages.length);
        bk.pages.forEach(function (_, pIdx) {
          var dot = el('span', 'pw-book-dot' + (pIdx === mbs.pageIdx ? ' is-current' : (pIdx < mbs.pageIdx ? ' is-visited' : '')));
          dot.setAttribute('aria-hidden', 'true');
          dotsRow.appendChild(dot);
        });
        bFrame.appendChild(dotsRow);

        var navRow = el('div', 'pw-book-nav');
        var prevB = el('button', 'pw-btn pw-btn-quiet', 'Previous Page');
        prevB.type = 'button';
        prevB.id = 'pw-book-prev';
        prevB.disabled = mbs.pageIdx <= 0;
        prevB.addEventListener('click', function () {
          clearSpeakingHighlights();
          mbs.pageIdx = Math.max(0, mbs.pageIdx - 1);
          renderStage();
          focusReadingHeading('pw-stage-heading');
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
          if (isBonusBook) {
            // Bonus Reads use per-word bundled audio shards without colliding with primary 16-book mb:<step>:<pageIdx> indices
            walkWord();
            return;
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

        var backBtn = el('button', 'pw-btn pw-btn-quiet', 'Back to practice');
        backBtn.type = 'button';
        backBtn.id = 'pw-book-return';
        backBtn.addEventListener('click', function () { leaveBook(false); });
        var printBkBtn = el('button', 'pw-btn', 'Print 4-Page Take-Home Mini-Book');
        printBkBtn.type = 'button';
        printBkBtn.id = 'pw-print-minibook';
        printBkBtn.hidden = state.zenMode;
        printBkBtn.addEventListener('click', function () {
          renderPrintableMiniBook(bk, printBkBtn);
          focusReadingHeading('pw-builder-sheet');
        });

        var dlBkBtn = el('button', 'pw-btn', 'Download Offline Decodable Packet (.html)');
        dlBkBtn.type = 'button';
        dlBkBtn.id = 'pw-download-minibook';
        dlBkBtn.hidden = state.zenMode;
        dlBkBtn.addEventListener('click', function () {
          dlBkBtn.disabled = true;
          var ensureMod = function (src, getter) {
            if (getter()) return Promise.resolve(getter());
            return new Promise(function (resolve, reject) {
              var s = document.createElement('script');
              s.src = src;
              s.async = true;
              s.onload = function () {
                var got = getter();
                if (got) resolve(got);
                else reject(new Error(src + ' loaded without API.'));
              };
              s.onerror = function () { reject(new Error('Could not load ' + src)); };
              (document.head || document.body || document.documentElement).appendChild(s);
            });
          };
          Promise.all([
            ensureMod('packets_heart_words_en.js', function () { return root.AlloPacketHeartWords; }),
            ensureMod('packet_read_along_builder.js', function () { return root.AlloPacketReadAlong; }),
            ensureMod('packets_decodable_studio.js', function () { return root.AlloPacketDecodableStudio; }),
          ]).then(function () {
            var decApi = root.AlloPacketDecodableStudio;
            var loaderApi = root.AlloWordSoundsTakeHome;
            if (!decApi || !loaderApi) throw new Error('Decodable Mini-Book builder unavailable.');
            var res = decApi.buildDecodableMiniBookPacket({
              loader: loaderApi,
              step: bk.step || profile.currentStep || 1,
              minibooks: root.AlloReadingPathwayMiniBooks,
              heartWords: root.AlloPacketHeartWords,
              readAlongBuilder: root.AlloPacketReadAlong,
              learner: (profile && profile.learnerCode && profile.learnerCode !== 'Reader') ? profile.learnerCode : '',
            });
            downloadBlob(res.fileName, res.html, 'text/html;charset=utf-8');
            if ($('pw-export-status')) $('pw-export-status').textContent = 'Downloaded offline Decodable Mini-Book packet (' + res.fileName + ').';
          }).catch(function (err) {
            if ($('pw-export-status')) $('pw-export-status').textContent = 'Could not export Decodable Mini-Book: ' + String((err && err.message) || err);
          }).finally(function () {
            dlBkBtn.disabled = false;
          });
        });

        var dlPaperBtn = el('button', 'pw-btn', 'Download Printable Paper Mini-Book (.html)');
        dlPaperBtn.type = 'button';
        dlPaperBtn.id = 'pw-print-paper-minibook';
        dlPaperBtn.hidden = state.zenMode;
        dlPaperBtn.addEventListener('click', function () {
          dlPaperBtn.disabled = true;
          var ensureMod = function (src, getter) {
            if (getter()) return Promise.resolve(getter());
            return new Promise(function (resolve, reject) {
              var s = document.createElement('script');
              s.src = src;
              s.async = true;
              s.onload = function () {
                var got = getter();
                if (got) resolve(got);
                else reject(new Error(src + ' loaded without API.'));
              };
              s.onerror = function () { reject(new Error('Could not load ' + src)); };
              (document.head || document.body || document.documentElement).appendChild(s);
            });
          };
          Promise.all([
            ensureMod('packets_heart_words_en.js', function () { return root.AlloPacketHeartWords; }),
            ensureMod('packets_decodable_studio.js', function () { return root.AlloPacketDecodableStudio; }),
          ]).then(function () {
            var decApi = root.AlloPacketDecodableStudio;
            if (!decApi || typeof decApi.buildPrintableMiniBookHtml !== 'function') throw new Error('Printable Mini-Book builder unavailable.');
            var res = decApi.buildPrintableMiniBookHtml({
              step: bk.step || profile.currentStep || 1,
              minibooks: root.AlloReadingPathwayMiniBooks,
              heartWords: root.AlloPacketHeartWords,
            });
            downloadBlob(res.fileName, res.html, 'text/html;charset=utf-8');
            if ($('pw-export-status')) $('pw-export-status').textContent = 'Downloaded printable cut-and-staple Paper Mini-Book (' + res.fileName + ').';
          }).catch(function (err) {
            if ($('pw-export-status')) $('pw-export-status').textContent = 'Could not export Printable Paper Mini-Book: ' + String((err && err.message) || err);
          }).finally(function () {
            dlPaperBtn.disabled = false;
          });
        });

        var raPassage = (bk.pages || []).map(function (p) { return String((p && p.text) || '').trim(); }).filter(Boolean).join('\n\n');
        var raLink = el('a', 'pw-btn pw-btn-quiet', 'Send to Read-Along Packet');
        raLink.href = 'packets-read-along.html#title=' + encodeURIComponent(bk.title || ('Step ' + bk.step + ' Mini-Book'))
          + '&lang=en&passage=' + encodeURIComponent(raPassage.slice(0, 3200)) + '&from=alloflow';
        raLink.target = '_blank';
        raLink.rel = 'noopener noreferrer';
        raLink.setAttribute('data-minibook-readalong', '1');
        raLink.hidden = state.zenMode;

        var isLastPage = mbs.pageIdx + 1 >= bk.pages.length;
        var nextLabel = !isLastPage
          ? 'Next Page'
          : (checkQs.length ? ('Quick Check (' + checkQs.length + ' Questions)') : 'Finish Book & Practice');
        var nextB = el('button', 'pw-btn pw-btn-primary', nextLabel);
        nextB.type = 'button';
        nextB.id = 'pw-book-next';
        nextB.addEventListener('click', function () {
          clearSpeakingHighlights();
          if (!isLastPage) {
            mbs.pageIdx += 1;
            renderStage();
            focusReadingHeading('pw-stage-heading');
          } else if (checkQs.length) {
            mbs.phase = 'check';
            mbs.checkAnswers = [];
            renderStage();
            focusReadingHeading('pw-stage-heading');
          } else {
            leaveBook(true);
          }
        });

        var bookAudioSlot = el('div', 'pw-oral-audio-slot pw-no-print');
        var bookRecCtrl = mountOralClipControls(bookAudioSlot, mbs, {
          idPrefix: 'pw-book',
          source: 'minibook',
          step: bk.step,
          title: bk.title,
          idleLabel: 'Record Read-Aloud Clip (max 45s)',
          getText: function () { return raPassage || (pg && pg.text) || ''; },
          isAlive: function () { return state.miniBookState === mbs; },
        });

        navRow.appendChild(prevB);
        navRow.appendChild(readPageBtn);
        navRow.appendChild(pauseBtn);
        if (bookRecCtrl.recBtn) navRow.appendChild(bookRecCtrl.recBtn);
        navRow.appendChild(printBkBtn);
        if (!isBonusBook) navRow.appendChild(dlBkBtn);
        if (!isBonusBook) navRow.appendChild(dlPaperBtn);
        navRow.appendChild(raLink);
        navRow.appendChild(nextB);
        navRow.appendChild(backBtn);
        bFrame.appendChild(navRow);
        bFrame.appendChild(bookAudioSlot);
        host.appendChild(bFrame);
        return;
      }

      if (state.mode === 'oral_check' && state.oralState) {
        var os = state.oralState;
        if (!os.sc || typeof os.sc !== 'object') os.sc = {};
        if (!os.tapMode) os.tapMode = os.markLastMode ? 'last' : 'error';
        var isUntimedOral = Boolean(os.untimed || profile.untimedMode);
        if (heading) {
          heading.textContent = isUntimedOral
            ? ('Untimed Read-Aloud Check — Step ' + os.step)
            : ('1-Minute Oral Reading Fluency Check — Step ' + os.step);
        }
        if (pill) {
          pill.textContent = isUntimedOral ? 'Read-Aloud · Accuracy (Untimed)' : 'Oral Fluency · WCPM & Accuracy';
          pill.className = 'pw-pill';
        }

        var tbar = el('div', 'pw-oral-timer-bar pw-no-print');
        var clock = null;
        var startStopBtn = null;
        if (isUntimedOral) {
          tbar.appendChild(el('span', 'pw-oral-clock', 'Untimed'));
          var finishOralBtn = el('button', 'pw-btn pw-btn-primary', os.lastWordMarked ? 'Reading Complete ✓' : 'Finished Reading');
          finishOralBtn.type = 'button';
          finishOralBtn.id = 'pw-oral-finish-untimed';
          finishOralBtn.setAttribute('aria-pressed', os.lastWordMarked ? 'true' : 'false');
          finishOralBtn.addEventListener('click', function () {
            markUserActive();
            os.lastWordMarked = true;
            finishOralBtn.textContent = 'Reading Complete ✓';
            finishOralBtn.setAttribute('aria-pressed', 'true');
            syncOralUi();
          });
          tbar.appendChild(finishOralBtn);
        } else {
          clock = el('span', 'pw-oral-clock', (os.elapsedSec || 0) + 's / 60s');
          clock.id = 'pw-oral-clock';
          tbar.appendChild(clock);

          startStopBtn = el('button', 'pw-btn pw-btn-primary', os.running ? 'Pause Timer' : (os.elapsedSec > 0 ? 'Resume Timer' : 'Start 1-Min Timer'));
          startStopBtn.type = 'button';
          startStopBtn.id = 'pw-oral-timer-toggle';
          startStopBtn.addEventListener('click', function () {
            markUserActive();
            if (os.running) {
              os.running = false;
              if (os.timerId) { clearInterval(os.timerId); os.timerId = null; }
            } else {
              os.timerStarted = true;
              os.running = true;
              os.timerId = setInterval(function () {
                os.elapsedSec += 1;
                if (clock) clock.textContent = os.elapsedSec + 's / 60s';
                if (os.elapsedSec >= 60) {
                  os.running = false;
                  clearInterval(os.timerId);
                  os.timerId = null;
                }
                syncOralUi();
              }, 1000);
            }
            syncOralUi();
          });
          tbar.appendChild(startStopBtn);
        }

        var modeGroup = el('div', 'pw-oral-mode-bar');
        modeGroup.setAttribute('role', 'group');
        modeGroup.setAttribute('aria-label', 'Word tap mode');
        var modeDefs = [
          { key: 'error', id: 'pw-oral-mode-error', label: 'Mark Error (E)' },
          { key: 'sc', id: 'pw-oral-mode-sc', label: 'Mark Self-Correction (SC)' },
          { key: 'last', id: 'pw-oral-mode-last', label: 'Mark Last Word' },
        ];
        var modeBtns = {};
        modeDefs.forEach(function (md) {
          var mb = el('button', 'pw-btn pw-btn-quiet', md.label);
          mb.type = 'button';
          mb.id = md.id;
          mb.setAttribute('data-oral-tap-mode', md.key);
          mb.setAttribute('aria-pressed', os.tapMode === md.key ? 'true' : 'false');
          mb.addEventListener('click', function () {
            markUserActive();
            os.tapMode = md.key;
            os.markLastMode = md.key === 'last';
            syncOralUi();
          });
          modeBtns[md.key] = mb;
          modeGroup.appendChild(mb);
        });
        tbar.appendChild(modeGroup);

        var audioSlot = el('div', 'pw-oral-audio-slot pw-no-print');
        var oralRecCtrl = mountOralClipControls(audioSlot, os, {
          idPrefix: 'pw-oral',
          source: 'oral_check',
          step: os.step,
          title: os.title,
          idleLabel: 'Record Read-Aloud (max 45s · stays offline)',
          getText: function () { return os.words.join(' '); },
          isAlive: function () { return state.oralState === os; },
        });
        if (oralRecCtrl.recBtn) tbar.appendChild(oralRecCtrl.recBtn);
        host.appendChild(tbar);

        host.appendChild(el('p', 'hint pw-no-print', isUntimedOral
          ? 'Teacher / Partner Guide (Untimed): Tap misread words in Mark Error mode, mark self-corrections with SC (does not lower accuracy), and set Mark Last Word or click Finished Reading when done.'
          : 'Teacher / Partner Guide: Start the 1-Min Timer or set Mark Last Word, tap misread words in Error mode, and tap self-corrected words in SC mode (self-corrections do not lower WCPM or accuracy).'));

        var pBox = el('div', 'pw-oral-passage pw-no-print');
        var wordBtns = [];
        os.words.forEach(function (w, idx) {
          var isErr = os.errors[idx] === true;
          var isSc = os.sc[idx] === true && !isErr;
          var isLast = idx === os.lastReadIdx;
          var wb = el('button', 'pw-oral-word' + (isErr ? ' is-error' : '') + (isSc ? ' is-sc' : '') + (isLast ? ' is-last-read' : ''), w);
          wb.type = 'button';
          wb.setAttribute('data-oral-word-idx', String(idx));
          wb.setAttribute('aria-pressed', (isErr || isSc) ? 'true' : 'false');
          wb.addEventListener('click', function () {
            markUserActive();
            if (os.tapMode === 'last') {
              os.lastReadIdx = idx;
              os.lastWordMarked = true;
              os.tapMode = 'error';
              os.markLastMode = false;
            } else if (os.tapMode === 'sc') {
              os.sc[idx] = !os.sc[idx];
              if (os.sc[idx]) os.errors[idx] = false;
            } else {
              os.errors[idx] = !os.errors[idx];
              if (os.errors[idx]) os.sc[idx] = false;
            }
            syncOralUi();
          });
          wordBtns.push(wb);
          pBox.appendChild(wb);
        });
        host.appendChild(pBox);

        oralRecCtrl.renderAudioSlot();
        host.appendChild(audioSlot);

        var tallyLine = el('p', 'pw-no-print', '');
        tallyLine.id = 'pw-oral-tally';
        host.appendChild(tallyLine);

        var saveHint = el('p', 'hint pw-no-print', '');
        saveHint.id = 'pw-oral-save-hint';

        function collectOralStats() {
          var wordsReadNow = os.lastReadIdx + 1;
          var errWords = [];
          var scWords = [];
          for (var wi = 0; wi <= os.lastReadIdx && wi < os.words.length; wi += 1) {
            if (os.errors[wi] === true) errWords.push(os.words[wi]);
            else if (os.sc[wi] === true) scWords.push(os.words[wi]);
          }
          var errCount = errWords.length;
          var scCount = scWords.length;
          var secsNow = isUntimedOral ? 60 : Math.max(5, os.elapsedSec || 60);
          var wordsCorrect = Math.max(0, wordsReadNow - errCount);
          var previewWcpm = Math.round((wordsCorrect / secsNow) * 60);
          var previewAcc = wordsReadNow ? Math.round((wordsCorrect / wordsReadNow) * 100) : 100;
          var scRatio = scCount > 0 ? ('1 : ' + Math.max(1, Math.round((errCount + scCount) / scCount))) : '';
          return {
            wordsReadNow: wordsReadNow,
            errCount: errCount,
            scCount: scCount,
            errWords: errWords,
            scWords: scWords,
            secsNow: secsNow,
            previewWcpm: previewWcpm,
            previewAcc: previewAcc,
            scRatio: scRatio,
          };
        }

        var oActs = el('div', 'pw-alert-actions pw-no-print');
        var saveBtn = el('button', 'pw-btn pw-btn-primary', '');
        saveBtn.type = 'button';
        saveBtn.id = 'pw-oral-save';
        saveBtn.addEventListener('click', function () {
          if (os.timerId) { clearInterval(os.timerId); os.timerId = null; }
          os.running = false;
          var st = collectOralStats();
          var rec = engine.recordOralReadingCheck(profile, {
            step: os.step,
            passageTitle: os.title,
            wordsRead: st.wordsReadNow,
            errors: st.errCount,
            selfCorrections: st.scCount,
            errorWords: st.errWords,
            scWords: st.scWords,
            seconds: st.secsNow,
          });
          persistIfEnabled();
          if (syncClient && syncClient.isConfigured()) {
            syncClient.enqueueSession(engine.buildTakeHomeResult(profile), profile);
            syncClient.flushQueue();
          }
          var scNote = rec && rec.selfCorrections > 0 ? (' · ' + rec.selfCorrections + ' SC') : '';
          setFeedback(isUntimedOral
            ? ('Saved Untimed Read-Aloud Check for Step ' + rec.step + ': ' + rec.accuracyPct + '% accuracy (' + rec.wordsCorrect + ' of ' + rec.wordsRead + ' words' + scNote + ').')
            : ('Saved Oral Fluency Check for Step ' + rec.step + ': ' + rec.wcpm + ' WCPM at ' + rec.accuracyPct + '% accuracy' + scNote + '.'), 'good');
          loadNextPracticeItem({ step: profile.currentStep });
          focusReadingHeading('pw-stage-heading');
        });
        oActs.appendChild(saveBtn);

        function syncOralUi() {
          var st = collectOralStats();
          wordBtns.forEach(function (btn, wIdx) {
            var isErrNow = os.errors[wIdx] === true;
            var isScNow = os.sc[wIdx] === true && !isErrNow;
            var isLastNow = wIdx === os.lastReadIdx;
            btn.classList.toggle('is-error', isErrNow);
            btn.classList.toggle('is-sc', isScNow);
            btn.classList.toggle('is-last-read', isLastNow);
            btn.setAttribute('aria-pressed', (isErrNow || isScNow) ? 'true' : 'false');
            var tagParts = [os.words[wIdx]];
            if (isErrNow) tagParts.push('marked error');
            if (isScNow) tagParts.push('marked self-correction');
            if (isLastNow) tagParts.push('last word read');
            btn.setAttribute('aria-label', tagParts.join(', '));
          });
          if (startStopBtn) {
            startStopBtn.textContent = os.running ? 'Pause Timer' : (os.elapsedSec > 0 ? 'Resume Timer' : 'Start 1-Min Timer');
          }
          Object.keys(modeBtns).forEach(function (k) {
            modeBtns[k].setAttribute('aria-pressed', os.tapMode === k ? 'true' : 'false');
          });
          var scPart = ' · ' + st.scCount + ' SC' + (st.scRatio ? (' (ratio ' + st.scRatio + ')') : '');
          tallyLine.textContent = isUntimedOral
            ? ('Live Tally: ' + st.wordsReadNow + ' words · ' + st.errCount + (st.errCount === 1 ? ' error' : ' errors') + scPart + ' · ' + st.previewAcc + '% accuracy (untimed)')
            : ('Live Tally: ' + st.wordsReadNow + ' words read · ' + st.errCount + (st.errCount === 1 ? ' error' : ' errors') + scPart + ' · ' + st.previewWcpm + ' WCPM · ' + st.previewAcc + '% accuracy (' + st.secsNow + 's)');
          var readyToSave = st.wordsReadNow >= 1 && (os.timerStarted || os.lastWordMarked);
          saveBtn.disabled = !readyToSave;
          saveBtn.textContent = isUntimedOral
            ? ('Save Read-Aloud Check (' + st.previewAcc + '% accuracy)')
            : ('Save Oral Fluency Check (' + st.previewWcpm + ' WCPM)');
          saveHint.hidden = readyToSave;
          saveHint.textContent = readyToSave
            ? ''
            : (isUntimedOral
              ? 'Tap Mark Last Word or click Finished Reading before saving.'
              : 'Start the timer or tap Mark Last Word before saving.');
        }
        syncOralUi();

        var oralRaLink = el('a', 'pw-btn pw-btn-quiet', 'Send Passage to Read-Along Packet');
        oralRaLink.href = 'packets-read-along.html#title=' + encodeURIComponent(os.title || ('Step ' + os.step + ' Read-Aloud Passage'))
          + '&lang=en&passage=' + encodeURIComponent(os.words.join(' ').slice(0, 3200)) + '&from=alloflow';
        oralRaLink.target = '_blank';
        oralRaLink.rel = 'noopener noreferrer';
        oralRaLink.setAttribute('data-oral-readalong', '1');
        oActs.appendChild(oralRaLink);

        var backBtn = el('button', 'pw-btn pw-btn-quiet', 'Back to Practice');
        backBtn.type = 'button';
        backBtn.addEventListener('click', function () {
          loadNextPracticeItem({ step: profile.currentStep });
          focusReadingHeading('pw-stage-heading');
        });
        oActs.appendChild(backBtn);
        host.appendChild(oActs);
        host.appendChild(saveHint);

        if (Array.isArray(profile.oralChecks) && profile.oralChecks.length) {
          var checks = profile.oralChecks;
          var latest = checks[checks.length - 1];
          var prev = checks.length >= 2 ? checks[checks.length - 2] : null;
          var recSheet = el('div', 'pw-oral-record-sheet');
          recSheet.id = 'pw-oral-record-sheet';
          recSheet.appendChild(el('h3', '', 'Oral Reading Fluency Record — ' + profile.learnerCode));

          var hist = el('div', 'pw-oral-history');
          var latestSc = Number(latest.selfCorrections) || 0;
          hist.appendChild(document.createTextNode(
            'Latest recorded check: Step ' + latest.step + ' (' + latest.passageTitle + ') — '
            + (isUntimedOral ? '' : (latest.wcpm + ' WCPM · '))
            + latest.accuracyPct + '% accuracy · ' + latestSc + ' SC (' + checks.length + ' total logged).'
          ));
          if (prev && !isUntimedOral) {
            var delta = Number(latest.wcpm || 0) - Number(prev.wcpm || 0);
            var deltaStr = (delta > 0 ? '+' : '') + delta + ' WCPM vs. previous check';
            var deltaPill = el('span', 'pw-oral-delta', deltaStr);
            deltaPill.setAttribute('data-oral-wcpm-delta', String(delta));
            hist.appendChild(deltaPill);
          }
          recSheet.appendChild(hist);

          if (!isUntimedOral) {
            var trendSvg = buildOralTrendSvg(checks);
            if (trendSvg) recSheet.appendChild(trendSvg);
          }

          var recent6 = checks.slice(-6).reverse();
          var tblWrap = el('div', 'pw-oral-table-wrap');
          var tbl = el('table', 'pw-oral-table');
          var thead = el('thead');
          var hr = el('tr');
          ['Date', 'Passage', 'WCPM', 'Accuracy', 'SC'].forEach(function (col) {
            hr.appendChild(el('th', '', col));
          });
          thead.appendChild(hr);
          tbl.appendChild(thead);
          var tbody = el('tbody');
          recent6.forEach(function (row) {
            var tr = el('tr');
            tr.appendChild(el('td', '', String(row.recordedAt || '').slice(0, 10) || 'Today'));
            tr.appendChild(el('td', '', 'Step ' + row.step + ' · ' + row.passageTitle));
            tr.appendChild(el('td', '', isUntimedOral ? 'Untimed' : String(row.wcpm)));
            tr.appendChild(el('td', '', row.accuracyPct + '%'));
            tr.appendChild(el('td', '', String(Number(row.selfCorrections) || 0)));
            tbody.appendChild(tr);
          });
          tbl.appendChild(tbody);
          tblWrap.appendChild(tbl);
          recSheet.appendChild(tblWrap);

          var printRow = el('div', 'pw-alert-actions pw-no-print');
          var printOralBtn = el('button', 'pw-btn', 'Print 1-Page Oral Fluency Record');
          printOralBtn.type = 'button';
          printOralBtn.id = 'pw-oral-print-record';
          printOralBtn.addEventListener('click', function () {
            document.body.dataset.printKind = 'oral_record';
            try { window.print(); } finally {
              setTimeout(function () { delete document.body.dataset.printKind; }, 400);
            }
          });
          printRow.appendChild(printOralBtn);
          recSheet.appendChild(printRow);
          host.appendChild(recSheet);
        }
        return;
      }

      if (state.mode === 'capstone' && state.capstoneState) {
        var cs = state.capstoneState;
        var cap = cs.capstone;
        if (heading) heading.textContent = 'Step ' + cap.step + ' Story Check — ' + cap.title;
        if (pill) {
          pill.textContent = (state.zenMode ? 'Story Check · ' : 'Connected Reading · Question ') + (cs.index + 1) + ' of ' + cap.questions.length;
          pill.className = 'pw-pill';
        }
        var q = cap.questions[cs.index];
        currentStoryPanel = builder.storyPanel(host, cap, cs.index, {
          rate: function () { return state.slowPace ? 0.85 : 1; },
          isSlow: function () { return state.slowPace; },
          onStateChange: setAudioPlayingUi,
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
          focusReadingHeading('pw-stage-heading');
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
            focusReadingHeading('pw-stage-heading');
          });
          row.appendChild(goBtn);
          host.appendChild(row);
          return;
        }
        var pItem = engine.getCurrentPlacementItem(sess);
        if (!pItem) return;
        if (heading) heading.textContent = 'Quick Placement Check (Item ' + (sess.responses.length + 1) + ')';
        if (pill) { pill.textContent = state.zenMode ? 'Step Check' : ('Checking Step ' + pItem.step); pill.className = 'pw-pill'; }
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
          b.setAttribute('data-pw-choice', String(idx));
          b.setAttribute('aria-keyshortcuts', String(idx + 1));
          b.addEventListener('click', function () {
            markUserActive();
            var out = engine.answerPlacementItem(sess, idx);
            if (out.done && out.result) {
              engine.applyPlacement(profile, out.result);
              populateStepSelect();
              persistIfEnabled();
              setFeedback('Quick Placement Check finished — recommended start is Step ' + out.result.recommendedStep + '.', 'good');
            }
            renderAll();
            focusReadingHeading('pw-stage-heading');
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
        if (pill) {
          pill.textContent = state.zenMode
            ? ('Step ' + it.step + ' · Quick Lesson')
            : ('Step ' + it.step + ' · 30-Second Mini-Lesson');
          pill.className = 'pw-pill pw-pill-lesson';
        }
        var ml = it.microLesson;
        var box = el('div', 'pw-lesson-box');
        box.setAttribute('data-branch-phase', 'micro_lesson');
        box.appendChild(el('h3', '', 'Mini-Lesson: ' + ml.ruleTitle));
        var examples = Array.isArray(ml.workedExamples) ? ml.workedExamples : [];
        var lessonSpeech = 'Mini-lesson: ' + ml.ruleTitle + '. ' + ml.ruleBody + '. '
          + examples.map(function (ex) { return ex.word + ': ' + ex.cue; }).join('. ')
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
        if (it.itemType === 'picture_sound_match') {
          var picRuleP = el('p', 'pw-lesson-rule-body');
          appendHighlightedPattern(picRuleP, ml.ruleBody);
          box.appendChild(picRuleP);
          var picSwJump = buildSoundWallJumpButton(it);
          if (picSwJump) box.appendChild(picSwJump);
          box.appendChild(el('h3', '', ml.checkPrompt));
          box.appendChild(buildPictureGrid(ml.checkChoices));
          host.appendChild(box);
          return;
        }
        var curExIdx = Math.max(0, Math.min(Math.max(0, examples.length - 1), Number(state.lessonExIdx) || 0));
        state.lessonExIdx = curExIdx;
        var curStep = Math.max(0, Math.min(2, Number(state.lessonStep) || 0));
        state.lessonStep = curStep;

        var stepBar = el('div', 'pw-lesson-steps');
        stepBar.setAttribute('role', 'group');
        stepBar.setAttribute('aria-label', 'Mini-lesson steps');
        var stepDefs = [
          { idx: 0, label: '1. Rule' },
          { idx: 1, label: examples.length ? ('2. Examples (' + (curExIdx + 1) + '/' + examples.length + ')') : '2. Examples' },
          { idx: 2, label: '3. Quick Check' },
        ];
        stepDefs.forEach(function (sd) {
          var sb = el('button', 'pw-lesson-step-pill' + (curStep === sd.idx ? ' is-active' : ''), sd.label);
          sb.type = 'button';
          sb.setAttribute('data-lesson-step', String(sd.idx));
          sb.setAttribute('aria-pressed', curStep === sd.idx ? 'true' : 'false');
          sb.addEventListener('click', function () {
            markUserActive();
            state.lessonStep = sd.idx;
            renderStage();
            focusStageControl('[data-lesson-step="' + sd.idx + '"]');
          });
          stepBar.appendChild(sb);
        });
        box.appendChild(stepBar);

        var ruleSec = el('div', 'pw-lesson-section' + (curStep === 0 ? ' is-active-lesson-step' : ''));
        ruleSec.setAttribute('data-lesson-panel', '0');
        var ruleP = el('p', 'pw-lesson-rule-body');
        appendHighlightedPattern(ruleP, ml.ruleBody);
        ruleSec.appendChild(ruleP);
        if (curStep === 0 && examples.length > 0) {
          var toExBtn = el('button', 'pw-btn pw-btn-quiet pw-lesson-advance', 'Next: See examples');
          toExBtn.type = 'button';
          toExBtn.addEventListener('click', function () {
            markUserActive();
            state.lessonStep = 1;
            renderStage();
            focusStageControl('[data-lesson-step="1"]');
          });
          ruleSec.appendChild(toExBtn);
        }
        box.appendChild(ruleSec);

        var exSec = el('div', 'pw-lesson-section' + (curStep === 1 ? ' is-active-lesson-step' : ''));
        exSec.setAttribute('data-lesson-panel', '1');
        var ul = el('ul', 'pw-example-list');
        examples.forEach(function (ex, exIdx) {
          var li = el('li', 'pw-example-item' + (exIdx === curExIdx ? ' is-current-example' : ''));
          li.setAttribute('data-lesson-example', String(exIdx));
          var copyWrap = el('div', 'pw-example-copy');
          var wordStrong = el('strong', '');
          appendHighlightedPattern(wordStrong, ex.word + ': ');
          copyWrap.appendChild(wordStrong);
          appendHighlightedPattern(copyWrap, ex.breakdown + ' — ' + ex.cue);
          li.appendChild(copyWrap);
          var hearExBtn = el('button', 'pw-btn pw-btn-quiet pw-btn-listen pw-ex-hear-btn', '🔊 Hear example');
          hearExBtn.type = 'button';
          hearExBtn.setAttribute('data-lesson-hear-ex', String(exIdx));
          hearExBtn.addEventListener('click', function () {
            markUserActive();
            state.lessonStep = 1;
            state.lessonExIdx = exIdx;
            clearSpeakingHighlights();
            li.classList.add('is-speaking');
            speakText(ex.word + '. ' + ex.breakdown + '. ' + ex.cue, clearSpeakingHighlights, clearSpeakingHighlights);
          });
          li.appendChild(hearExBtn);
          ul.appendChild(li);
        });
        exSec.appendChild(ul);
        if (examples.length > 1) {
          var exNav = el('div', 'pw-lesson-ex-nav');
          var exPrev = el('button', 'pw-btn pw-btn-quiet', 'Previous example');
          exPrev.type = 'button';
          exPrev.id = 'pw-lesson-ex-prev';
          exPrev.disabled = curExIdx <= 0;
          exPrev.addEventListener('click', function () {
            markUserActive();
            state.lessonStep = 1;
            state.lessonExIdx = Math.max(0, curExIdx - 1);
            renderStage();
            focusStageControl(state.lessonExIdx > 0 ? '#pw-lesson-ex-prev' : '#pw-lesson-ex-next');
          });
          var exNext = el('button', 'pw-btn pw-btn-quiet', 'Next example');
          exNext.type = 'button';
          exNext.id = 'pw-lesson-ex-next';
          exNext.disabled = curExIdx >= examples.length - 1;
          exNext.addEventListener('click', function () {
            markUserActive();
            state.lessonStep = 1;
            state.lessonExIdx = Math.min(examples.length - 1, curExIdx + 1);
            renderStage();
            focusStageControl(state.lessonExIdx < examples.length - 1 ? '#pw-lesson-ex-next' : '#pw-lesson-ex-prev');
          });
          exNav.appendChild(exPrev);
          exNav.appendChild(el('span', 'hint', 'Example ' + (curExIdx + 1) + ' of ' + examples.length));
          exNav.appendChild(exNext);
          exSec.appendChild(exNav);
        }
        if (curStep === 1) {
          var toCheckBtn = el('button', 'pw-btn pw-btn-primary pw-lesson-advance', 'Next: Try Quick Check');
          toCheckBtn.type = 'button';
          toCheckBtn.id = 'pw-lesson-to-check';
          toCheckBtn.addEventListener('click', function () {
            markUserActive();
            state.lessonStep = 2;
            renderStage();
            focusStageControl('[data-pw-choice="0"]', '[data-lesson-step="2"]');
          });
          exSec.appendChild(toCheckBtn);
        }
        box.appendChild(exSec);

        var checkSec = el('div', 'pw-lesson-section' + (curStep === 2 ? ' is-active-lesson-step' : ''));
        checkSec.setAttribute('data-lesson-panel', '2');
        checkSec.appendChild(el('h3', '', ml.checkPrompt));
        var mlStimEl = el('div', 'pw-stimulus');
        appendHighlightedPattern(mlStimEl, ml.checkStimulus || '');
        checkSec.appendChild(mlStimEl);
        var cGrid = el('div', 'pw-choices-grid');
        ml.checkChoices.forEach(function (ch, idx) {
          var b = el('button', 'pw-choice-btn', ch);
          b.type = 'button';
          b.setAttribute('data-pw-choice', String(idx));
          b.setAttribute('aria-keyshortcuts', String(idx + 1));
          b.addEventListener('click', function () { markUserActive(); handlePracticeChoice(idx); });
          cGrid.appendChild(b);
        });
        checkSec.appendChild(cGrid);
        var mlSwJump = buildSoundWallJumpButton(it);
        if (mlSwJump) box.appendChild(mlSwJump);
        box.appendChild(checkSec);
        host.appendChild(box);
        return;
      }

      var isGuided = br.phase === 'guided';
      var iType = it.itemType || 'mc';
      if (pill) {
        var zenTags = {
          sound_box_map: 'Sound Boxes',
          elkonin_sound_tap: 'Tap & Map Sounds',
          syllable_tap_split: 'Split Syllables',
          pattern_sort_2bin: 'Word Sort',
          word_chain_swap: 'Word Ladder',
          sentence_cloze: 'Fill the Blank',
          picture_sound_match: 'Listen & Pick',
          fluency_phrase_scoop: 'Smooth Reading',
          audio_dictation_spell: 'Hear & Spell',
          clause_assemble: 'Build the Sentence',
          text_evidence_click: 'Tap Text Evidence',
          morpheme_tile_build: 'Build the Word',
          organizer_slot_match: 'Map Key Ideas',
        };
        var stdTags = {
          sound_box_map: 'Sound Boxes',
          elkonin_sound_tap: 'Elkonin Sound Tap',
          syllable_tap_split: 'Syllable Split',
          pattern_sort_2bin: 'Pattern Sort',
          word_chain_swap: 'Word Chain Swap',
          sentence_cloze: 'Sentence Cloze',
          picture_sound_match: 'Picture Sound Match',
          fluency_phrase_scoop: 'Phrase Scoop Fluency',
          audio_dictation_spell: 'Hear & Spell Mapping',
          clause_assemble: 'Academic Clause Builder',
          text_evidence_click: 'Click-a-Sentence Evidence',
          morpheme_tile_build: 'Morpheme Tile Builder',
          organizer_slot_match: 'Graphic Organizer Match',
        };
        var tagMap = state.zenMode ? zenTags : stdTags;
        var typeTag = tagMap[iType] || (it.strand === 'fluency'
          ? (state.zenMode ? (profile.untimedMode ? 'Heart Words' : 'Word Speed') : (profile.untimedMode ? 'Heart Word (Untimed)' : 'Fluency Automaticity'))
          : 'Practice');
        pill.textContent = 'Step ' + it.step + ' · ' + typeTag + (isGuided ? (state.zenMode ? ' · Clue' : ' · Guided Clue') : '');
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
      var isLetterAudioFirst = Boolean(it.letterKey && target);
      var audioRow = buildAudioRow({
        picture: iType === 'picture_sound_match',
        promptLabel: isDictation ? '🔊 Listen to sentence' : '🔊 Listen to question',
        pictureLines: iType === 'picture_sound_match' ? [it.prompt] : null,
        pictureHint: iType === 'picture_sound_match' && isGuided ? it.guidedHint : '',
        promptSpeech: isDictation
          ? (dictFilledSpeech || it.prompt)
          : (isLetterAudioFirst
            ? it.prompt
            : (it.prompt + (iType === 'picture_sound_match' || !preview ? '' : ('. ' + preview)))),
        recordedShard: isDictation && it.id ? 'dictation_soundwall' : '',
        recordedKey: isDictation && it.id ? ('dict:' + it.id) : '',
        deepAudioItem: (it.source === 'grammar_bank' || it.source === 'morphology_bank' || it.source === 'comp_passages') ? it : null,
        deepAudioOpts: it.source === 'comp_passages' && it.passage ? { paragraphIndex: isGuided ? (it.passage.evidenceParagraph || 1) : 1, sentenceIndex: 0 } : null,
        phonemeKey: it.phonemeKey || '',
        hideSoundLabel: !!it.letterKey && !isGuided,
        letterKey: isGuided ? it.letterKey : '',
        promptWord: isLetterAudioFirst ? target : '',
        singleWord: isLetterAudioFirst ? target : singleTarget,
        wordLabel: '🔊 Hear word',
        chainChoicesOnPrompt: Boolean(isLetterAudioFirst && state.audioFirstK1 && it.step <= 2),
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
        var cueLine = el('p', 'pw-cue-line');
        cueLine.appendChild(document.createTextNode('Visual clue: '));
        appendHighlightedPattern(cueLine, it.visualCue);
        scaf.appendChild(cueLine);
        var gTip = guideTip(it);
        if (gTip) {
          var tipP = el('p', '');
          tipP.appendChild(document.createTextNode('Strategy tip: '));
          appendHighlightedPattern(tipP, gTip);
          scaf.appendChild(tipP);
        }
        var targetedClue = br.targetedClue || (br.lastDiagnosis && br.lastDiagnosis.targetedClue) || '';
        if (targetedClue) {
          var tcBox = el('div', 'pw-targeted-clue');
          tcBox.setAttribute('data-pw-targeted-clue', '1');
          tcBox.appendChild(el('strong', '', 'Closer look: '));
          appendHighlightedPattern(tcBox, targetedClue);
          scaf.appendChild(tcBox);
        }
        var l1Clue = typeof engine.evaluateL1Transfer === 'function' ? engine.evaluateL1Transfer(profile.homeLanguage, it, l1Phonology) : null;
        if (l1Clue) {
          var l1Box = el('div', 'pw-l1-box');
          l1Box.setAttribute('data-l1-clue', l1Clue.patternId || l1Clue.languageCode);
          l1Box.appendChild(el('strong', '', l1Clue.studentTip));
          l1Box.appendChild(el('p', 'hint', l1Clue.note));
          scaf.appendChild(l1Box);
        }
        var scafSwJump = buildSoundWallJumpButton(it);
        if (scafSwJump) scaf.appendChild(scafSwJump);
        wrap.appendChild(scaf);
      }

      // Tactile Renderer 1: Elkonin Sound-Box Map
      if (iType === 'sound_box_map') {
        if (!state.tactileDraft || !Array.isArray(state.tactileDraft.tiles)) state.tactileDraft = { tiles: [] };
        var boxCount = (it.boxes || []).length;
        var nextBoxIdx = state.tactileDraft.tiles.length;
        var boxesRow = el('div', 'pw-boxes-row');
        boxesRow.setAttribute('role', 'group');
        boxesRow.setAttribute('aria-label', 'Sound boxes');
        for (var bi = 0; bi < boxCount; bi += 1) {
          var filledVal = state.tactileDraft.tiles[bi] || '';
          var boxBtn = el('button', 'pw-sound-box' + (filledVal ? ' is-filled' : '') + (!filledVal && bi === nextBoxIdx ? ' is-next-slot' : ''), filledVal || String(bi + 1));
          boxBtn.type = 'button';
          boxBtn.setAttribute('data-sound-box', String(bi));
          boxBtn.setAttribute('aria-label', 'Sound box ' + (bi + 1) + (filledVal ? (': ' + filledVal + ', click to remove') : ': empty'));
          (function (idxToRemove) {
            boxBtn.addEventListener('click', function () {
              markUserActive();
              if (state.tactileDraft.tiles[idxToRemove] != null) {
                var removedVal = state.tactileDraft.tiles.splice(idxToRemove, 1)[0];
                state.tactileDraft.lastAnnounce = 'Removed ' + removedVal + ' from sound box ' + (idxToRemove + 1) + '.';
                renderStage({ keepAudio: true });
                focusStageControl('[data-sound-box="' + idxToRemove + '"]', '[data-sound-tile]');
              }
            });
          }(bi));
          boxesRow.appendChild(boxBtn);
        }
        wrap.appendChild(boxesRow);

        var tray = el('div', 'pw-tile-tray');
        var trayTiles = isGuided && Array.isArray(it.guidedTiles) ? it.guidedTiles : (it.tileTray || []);
        trayTiles.forEach(function (tile, tIdx) {
          var tb = el('button', 'pw-tile-btn', tile);
          tb.type = 'button';
          tb.setAttribute('data-sound-tile', String(tIdx));
          tb.disabled = state.tactileDraft.tiles.length >= boxCount;
          tb.addEventListener('click', function () {
            markUserActive();
            if (state.tactileDraft.tiles.length < boxCount) {
              playTilePhonemeCue(tile);
              state.tactileDraft.tiles.push(tile);
              state.tactileDraft.lastAnnounce = 'Added ' + tile + ' to sound box ' + state.tactileDraft.tiles.length + ' of ' + boxCount + '.';
              var isFull = state.tactileDraft.tiles.length >= boxCount;
              renderStage({ keepAudio: true });
              focusStageControl(isFull ? '#pw-sound-check' : ('[data-sound-tile="' + tIdx + '"]'), '#pw-sound-check');
            }
          });
          tray.appendChild(tb);
        });
        wrap.appendChild(tray);

        var sbDraftSr = el('p', 'sr-only pw-draft-status', state.tactileDraft.lastAnnounce || '');
        sbDraftSr.setAttribute('role', 'status');
        wrap.appendChild(sbDraftSr);

        var actRow = el('div', 'pw-alert-actions');
        var chkBtn = el('button', 'pw-btn pw-btn-primary', 'Check sound boxes');
        chkBtn.type = 'button';
        chkBtn.id = 'pw-sound-check';
        chkBtn.disabled = state.tactileDraft.tiles.length < boxCount;
        chkBtn.addEventListener('click', function () {
          var vals = state.tactileDraft.tiles.slice();
          state.tactileDraft = { tiles: [] };
          handlePracticeChoice({ tileValues: vals });
        });
        var undoBoxBtn = el('button', 'pw-btn pw-btn-quiet', 'Remove last tile');
        undoBoxBtn.type = 'button';
        undoBoxBtn.id = 'pw-sound-undo';
        undoBoxBtn.disabled = state.tactileDraft.tiles.length === 0;
        undoBoxBtn.addEventListener('click', function () {
          markUserActive();
          var poppedTile = state.tactileDraft.tiles.pop();
          state.tactileDraft.lastAnnounce = poppedTile ? ('Removed ' + poppedTile + '.') : 'Removed last tile.';
          renderStage({ keepAudio: true });
          focusStageControl('[data-sound-tile="0"]');
        });
        var clrBtn = el('button', 'pw-btn pw-btn-quiet', 'Clear boxes');
        clrBtn.type = 'button';
        clrBtn.addEventListener('click', function () {
          state.tactileDraft.tiles = [];
          state.tactileDraft.lastAnnounce = 'Cleared sound boxes.';
          renderStage({ keepAudio: true });
          focusStageControl('[data-sound-tile="0"]');
        });
        actRow.appendChild(chkBtn);
        actRow.appendChild(undoBoxBtn);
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
        splitRow.addEventListener('keydown', function (ev) {
          if (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') return;
          var slots = Array.prototype.slice.call(splitRow.querySelectorAll('[data-split-pos]'));
          var curIdx = slots.indexOf(ev.target);
          if (curIdx < 0) return;
          ev.preventDefault();
          var nextIdx = ev.key === 'ArrowRight' ? Math.min(slots.length - 1, curIdx + 1) : Math.max(0, curIdx - 1);
          if (slots[nextIdx] && typeof slots[nextIdx].focus === 'function') slots[nextIdx].focus();
        });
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
                if (cur >= 0) {
                  state.tactileDraft.splits.splice(cur, 1);
                  state.tactileDraft.lastAnnounce = 'Removed split at position ' + pos + '.';
                } else {
                  state.tactileDraft.splits.push(pos);
                  state.tactileDraft.lastAnnounce = 'Added split at position ' + pos + '.';
                }
                renderStage({ keepAudio: true });
                focusStageControl('[data-split-pos="' + pos + '"]');
              });
            }(cutPos));
            splitRow.appendChild(slotBtn);
          }
        }
        wrap.appendChild(splitRow);

        var sortedSplits = state.tactileDraft.splits.slice().sort(function (a, b) { return a - b; });
        var splitChunks = [];
        var splitStart = 0;
        sortedSplits.forEach(function (pos) {
          if (pos > splitStart && pos < wordStr.length) {
            splitChunks.push(wordStr.slice(splitStart, pos));
            splitStart = pos;
          }
        });
        if (splitStart < wordStr.length) splitChunks.push(wordStr.slice(splitStart));
        var splitBar = el('div', 'pw-split-preview-bar');
        var splitPreview = el('div', 'pw-split-preview');
        splitPreview.setAttribute('role', 'status');
        splitPreview.setAttribute('aria-label', 'Current syllable chunks');
        splitChunks.forEach(function (chunk, chIdx) {
          if (chIdx > 0) {
            var sep = el('span', 'pw-split-sep', ' · ');
            sep.setAttribute('aria-hidden', 'true');
            splitPreview.appendChild(sep);
          }
          splitPreview.appendChild(el('span', 'pw-split-chunk', chunk));
        });
        splitBar.appendChild(splitPreview);
        var splitHearBtn = el('button', 'pw-btn pw-btn-quiet pw-btn-listen pw-inline-hear', '🔊 Hear word');
        splitHearBtn.type = 'button';
        splitHearBtn.setAttribute('data-pw-listen', 'split-word');
        splitHearBtn.addEventListener('click', function () {
          markUserActive();
          playWordClip(it.targetWord || wordStr);
        });
        splitBar.appendChild(splitHearBtn);
        wrap.appendChild(splitBar);

        var spDraftSr = el('p', 'sr-only pw-draft-status', state.tactileDraft.lastAnnounce || '');
        spDraftSr.setAttribute('role', 'status');
        wrap.appendChild(spDraftSr);

        var spRow = el('div', 'pw-alert-actions');
        var spCheck = el('button', 'pw-btn pw-btn-primary', 'Check syllable split');
        spCheck.type = 'button';
        spCheck.id = 'pw-split-check';
        spCheck.disabled = state.tactileDraft.splits.length === 0;
        spCheck.addEventListener('click', function () {
          var cuts = state.tactileDraft.splits.slice();
          state.tactileDraft = { splits: [] };
          handlePracticeChoice({ splitIndices: cuts });
        });
        var spClr = el('button', 'pw-btn pw-btn-quiet', 'Reset splits');
        spClr.type = 'button';
        spClr.addEventListener('click', function () {
          state.tactileDraft.splits = [];
          state.tactileDraft.lastAnnounce = 'Cleared syllable splits.';
          renderStage({ keepAudio: true });
          focusStageControl('[data-split-pos]');
        });
        spRow.appendChild(spCheck);
        spRow.appendChild(spClr);
        wrap.appendChild(spRow);
        host.appendChild(wrap);
        return;
      }

      // Tactile Renderer 3: 2-Bucket Pattern Sort
      if (iType === 'pattern_sort_2bin') {
        if (!state.tactileDraft || typeof state.tactileDraft.cardIdx !== 'number') {
          state.tactileDraft = { cardIdx: 0, right: 0, lastFeedback: null };
        }
        var cards = Array.isArray(it.sortCards) ? it.sortCards : [];
        var curCard = cards[state.tactileDraft.cardIdx];
        if (state.tactileDraft.lastFeedback) {
          var sNote = el('p', 'pw-tactile-note ' + (state.tactileDraft.lastFeedback.ok ? 'is-good' : 'is-miss'), state.tactileDraft.lastFeedback.text);
          sNote.setAttribute('role', 'status');
          wrap.appendChild(sNote);
        }
        if (curCard) {
          wrap.appendChild(el('p', 'hint', 'Word ' + (state.tactileDraft.cardIdx + 1) + ' of ' + cards.length + ' — click a bucket or press 1 / 2'));
          var sortCardBox = el('div', 'pw-sort-card');
          sortCardBox.appendChild(el('span', 'pw-sort-word', curCard.word));
          var sortHearBtn = el('button', 'pw-btn pw-btn-quiet pw-btn-listen pw-inline-hear', '🔊 Hear word');
          sortHearBtn.type = 'button';
          sortHearBtn.setAttribute('data-pw-listen', 'sort-word');
          sortHearBtn.addEventListener('click', function () {
            markUserActive();
            playWordClip(curCard.word);
          });
          sortCardBox.appendChild(sortHearBtn);
          wrap.appendChild(sortCardBox);
          var binsRow = el('div', 'pw-sort-bins');
          (it.bins || []).forEach(function (binLabel, binIdx) {
            var bb = el('button', 'pw-choice-btn', binLabel);
            bb.type = 'button';
            bb.setAttribute('data-sort-bin', String(binIdx));
            bb.setAttribute('aria-keyshortcuts', String(binIdx + 1));
            bb.addEventListener('click', function () {
              markUserActive();
              var ok = binIdx === curCard.bin;
              if (ok) {
                state.tactileDraft.right += 1;
                playChime('correct');
              }
              if (!state.tactileDraft.picks) state.tactileDraft.picks = [];
              state.tactileDraft.picks.push(binIdx);
              var rightBinName = (it.bins && it.bins[curCard.bin]) || ('Bucket ' + (curCard.bin + 1));
              state.tactileDraft.lastFeedback = {
                ok: ok,
                text: ok
                  ? ('✓ "' + curCard.word + '" belongs in ' + rightBinName + '.')
                  : ('Not quite — "' + curCard.word + '" belongs in ' + rightBinName + '.'),
              };
              if (state.tactileDraft.cardIdx + 1 < cards.length) {
                state.tactileDraft.cardIdx += 1;
                renderStage();
                focusStageControl('[data-sort-bin="0"]');
              } else {
                var gotRight = state.tactileDraft.right;
                var sortPicks = state.tactileDraft.picks.slice();
                state.tactileDraft = { cardIdx: 0, right: 0, lastFeedback: null };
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

      // Helper: PowerUp Steps 11-16 Quick Evidence Write (pathway_cer_write, deterministic zero-AI self-check)
      function mountCerQuickWriteCard(container, item) {
        if (!item || Number(item.step) < 11 || item.strand !== 'comprehension' || typeof engine.evaluateCerQuickWrite !== 'function') return;
        var pTitle = (item.passage && item.passage.title) || item.passageTitle || item.stimulus || ('Step ' + item.step + ' Reading');
        var pText = '';
        if (item.passage && Array.isArray(item.passage.paragraphs)) {
          pText = item.passage.paragraphs.map(function (p) { return Array.isArray(p) ? p.join(' ') : String(p || ''); }).join(' ');
        } else if (Array.isArray(item.sentences)) {
          pText = item.sentences.join(' ');
        } else if (typeof item.passage === 'string') {
          pText = item.passage;
        }
        var cerKey = 'cer_' + String(item.id || ('s' + item.step));
        var existing = (Array.isArray(profile.cerWrites) ? profile.cerWrites : []).find(function (c) { return c && c.id === cerKey; });
        var det = el('details', 'pw-cer-card pw-no-print');
        det.open = true;
        det.setAttribute('data-pw-cer-card', '1');
        det.setAttribute('data-cer-step', String(item.step));
        var sum = el('summary', 'pw-cer-summary', 'Quick Evidence Write (1\u20132 sentences · Claim, Evidence & Reasoning)');
        det.appendChild(sum);
        det.appendChild(el('p', 'hint pw-cer-hint', 'Optional transfer check: state your Claim, include a short text Evidence quote or citation, and explain your Reasoning (because/therefore). Zero AI — deterministic check below.'));
        var lbl = el('label', 'sr-only', 'Write 1 to 2 sentences with Claim, Evidence, and Reasoning');
        lbl.setAttribute('for', 'pw-cer-input');
        det.appendChild(lbl);
        var ta = document.createElement('textarea');
        ta.id = 'pw-cer-input';
        ta.className = 'pw-cer-textarea';
        ta.rows = 3;
        ta.maxLength = 400;
        ta.placeholder = 'Example: The passage shows ... According to the text, "..." This proves ... because ...';
        ta.value = existing ? existing.text : '';
        det.appendChild(ta);

        var pillRow = el('div', 'pw-cer-pills');
        pillRow.setAttribute('role', 'status');
        pillRow.setAttribute('aria-live', 'polite');
        var pillClaim = el('span', 'pw-cer-pill', 'Claim');
        pillClaim.setAttribute('data-cer-pill', 'claim');
        var pillEv = el('span', 'pw-cer-pill', 'Evidence quote');
        pillEv.setAttribute('data-cer-pill', 'evidence');
        var pillReas = el('span', 'pw-cer-pill', 'Reasoning');
        pillReas.setAttribute('data-cer-pill', 'reasoning');
        var charCount = el('span', 'hint pw-cer-count', '0 / 400');
        pillRow.appendChild(pillClaim);
        pillRow.appendChild(pillEv);
        pillRow.appendChild(pillReas);
        pillRow.appendChild(charCount);
        det.appendChild(pillRow);

        var statusLine = el('p', 'hint pw-cer-status', existing ? 'Saved to Turn-In JSON ✓' : '');
        statusLine.id = 'pw-cer-status';
        statusLine.setAttribute('role', 'status');

        var saveBtn = el('button', 'pw-btn pw-btn-quiet', existing ? 'Update Quick Write' : 'Save Quick Evidence Write');
        saveBtn.type = 'button';
        saveBtn.id = 'pw-cer-save';

        function syncCerChecks() {
          var ev = engine.evaluateCerQuickWrite(ta.value, { passageTitle: pTitle, passageText: pText });
          pillClaim.classList.toggle('is-ok', ev.claim);
          pillClaim.textContent = (ev.claim ? '✓ ' : '') + 'Claim';
          pillEv.classList.toggle('is-ok', ev.evidence);
          pillEv.textContent = (ev.evidence ? '✓ ' : '') + 'Evidence quote';
          pillReas.classList.toggle('is-ok', ev.reasoning);
          pillReas.textContent = (ev.reasoning ? '✓ ' : '') + 'Reasoning';
          charCount.textContent = ev.length + ' / 400';
          saveBtn.disabled = ev.length < 8;
        }
        ta.addEventListener('input', function () {
          markUserActive();
          syncCerChecks();
        });
        saveBtn.addEventListener('click', function () {
          markUserActive();
          if (typeof engine.recordCerQuickWrite !== 'function') return;
          var saved = engine.recordCerQuickWrite(profile, {
            itemId: cerKey,
            step: item.step,
            passageTitle: pTitle,
            passageText: pText,
            prompt: item.prompt,
            text: ta.value,
          });
          if (!saved) {
            statusLine.textContent = 'Write at least one short sentence before saving.';
            return;
          }
          persistIfEnabled();
          saveBtn.textContent = 'Update Quick Write';
          var gotN = (saved.checks.claim ? 1 : 0) + (saved.checks.evidence ? 1 : 0) + (saved.checks.reasoning ? 1 : 0);
          statusLine.textContent = 'Saved Quick Evidence Write to Turn-In JSON (' + gotN + '/3 CER checks).';
        });
        syncCerChecks();

        var cRow = el('div', 'pw-cer-actions');
        cRow.appendChild(saveBtn);
        cRow.appendChild(statusLine);
        det.appendChild(cRow);
        container.appendChild(det);
      }

      // Tactile Renderer 0: K-2 Elkonin Sound-Box Tap & Map (elkonin_sound_tap, Steps 1-4)
      if (iType === 'elkonin_sound_tap') {
        var elkBoxes = Array.isArray(it.boxes) ? it.boxes : [];
        var elkBank = (isGuided && Array.isArray(it.guidedTileBank) && it.guidedTileBank.length)
          ? it.guidedTileBank
          : (Array.isArray(it.tileBank) ? it.tileBank : elkBoxes);
        if (!state.tactileDraft || !Array.isArray(state.tactileDraft.tapped) || !Array.isArray(state.tactileDraft.tiles)) {
          state.tactileDraft = { tapped: [], tiles: [] };
        }
        if (it.stimulus) wrap.appendChild(el('p', 'hint', it.stimulus));
        var tappedCount = state.tactileDraft.tapped.length;
        var allTapped = tappedCount >= elkBoxes.length;

        var stepBanner = el('p', 'pw-elkonin-step-note', allTapped
          ? ('Step 2: All ' + elkBoxes.length + ' sound boxes lit! Now tap letter tiles below to map each sound.')
          : ('Step 1: Tap each Elkonin box (' + tappedCount + ' of ' + elkBoxes.length + ' sounds tapped) as you say the word slowly.'));
        wrap.appendChild(stepBanner);

        var elkRow = el('div', 'pw-elkonin-boxes');
        elkRow.setAttribute('role', 'group');
        elkRow.setAttribute('aria-label', 'Elkonin sound boxes for ' + elkBoxes.length + ' phonemes');
        elkBoxes.forEach(function (expSound, bIdx) {
          var isLit = state.tactileDraft.tapped.indexOf(bIdx) >= 0;
          var placed = state.tactileDraft.tiles[bIdx] || '';
          var boxBtn = el('button', 'pw-elkonin-box' + (isLit ? ' is-lit' : '') + (placed ? ' is-filled' : ''));
          boxBtn.type = 'button';
          boxBtn.setAttribute('data-elkonin-tap-box', String(bIdx));
          boxBtn.setAttribute('aria-pressed', isLit ? 'true' : 'false');
          boxBtn.setAttribute('aria-label', placed
            ? ('Sound box ' + (bIdx + 1) + ' filled with ' + placed + '. Activate to remove tile.')
            : (isLit ? ('Sound box ' + (bIdx + 1) + ' tapped and ready for tile') : ('Tap sound box ' + (bIdx + 1) + ' to count sound')));
          var dot = el('span', 'pw-elkonin-dot', isLit ? '●' : '○');
          dot.setAttribute('aria-hidden', 'true');
          boxBtn.appendChild(dot);
          boxBtn.appendChild(el('span', 'pw-elkonin-val', placed || (isGuided && bIdx === 0 && !placed ? (expSound + '?') : ('Box ' + (bIdx + 1)))));
          boxBtn.addEventListener('click', function () {
            markUserActive();
            if (placed) {
              state.tactileDraft.tiles.splice(bIdx, 1);
              state.tactileDraft.lastAnnounce = 'Removed ' + placed + ' from sound box ' + (bIdx + 1) + '.';
            } else if (!isLit) {
              state.tactileDraft.tapped.push(bIdx);
              playChime('correct');
              state.tactileDraft.lastAnnounce = 'Tapped sound box ' + (bIdx + 1) + ' (' + state.tactileDraft.tapped.length + ' of ' + elkBoxes.length + ').';
            }
            renderStage({ keepAudio: true });
            var nextFocus = state.tactileDraft.tapped.length >= elkBoxes.length
              ? '[data-elkonin-tile-idx="0"]'
              : '[data-elkonin-tap-box="' + Math.min(elkBoxes.length - 1, bIdx + 1) + '"]';
            focusStageControl(nextFocus, '#pw-elkonin-check');
          });
          elkRow.appendChild(boxBtn);
        });
        wrap.appendChild(elkRow);

        var elkTray = el('div', 'pw-elkonin-tray');
        elkTray.setAttribute('role', 'group');
        elkTray.setAttribute('aria-label', 'Grapheme tiles for Elkonin boxes');
        elkBank.forEach(function (tileTxt, tIdx) {
          var tb = el('button', 'pw-sound-tile pw-elkonin-tile', tileTxt);
          tb.type = 'button';
          tb.disabled = !allTapped || state.tactileDraft.tiles.length >= elkBoxes.length;
          tb.setAttribute('data-elkonin-tile-idx', String(tIdx));
          if (!tb.disabled && tIdx < 9) tb.setAttribute('aria-keyshortcuts', String(tIdx + 1));
          tb.addEventListener('click', function () {
            markUserActive();
            if (!allTapped || state.tactileDraft.tiles.length >= elkBoxes.length) return;
            state.tactileDraft.tiles.push(tileTxt);
            state.tactileDraft.lastAnnounce = 'Placed tile ' + tileTxt + ' into box ' + state.tactileDraft.tiles.length + '.';
            var fullNow = state.tactileDraft.tiles.length >= elkBoxes.length;
            renderStage({ keepAudio: true });
            focusStageControl(fullNow ? '#pw-elkonin-check' : '[data-elkonin-tile-idx="0"]', '#pw-elkonin-check');
          });
          elkTray.appendChild(tb);
        });
        wrap.appendChild(elkTray);

        var elkSr = el('p', 'sr-only pw-draft-status', state.tactileDraft.lastAnnounce || '');
        elkSr.setAttribute('role', 'status');
        wrap.appendChild(elkSr);

        var elkActs = el('div', 'pw-alert-actions');
        var elkChk = el('button', 'pw-btn pw-btn-primary', 'Check Sound Boxes');
        elkChk.type = 'button';
        elkChk.id = 'pw-elkonin-check';
        elkChk.disabled = !allTapped || state.tactileDraft.tiles.length < elkBoxes.length;
        elkChk.addEventListener('click', function () {
          var vals = state.tactileDraft.tiles.slice();
          var tappedN = state.tactileDraft.tapped.length;
          state.tactileDraft = { tapped: [], tiles: [] };
          handlePracticeChoice({ tappedCount: tappedN, tileValues: vals });
        });
        var elkClr = el('button', 'pw-btn pw-btn-quiet', 'Reset Boxes');
        elkClr.type = 'button';
        elkClr.addEventListener('click', function () {
          state.tactileDraft = { tapped: [], tiles: [], lastAnnounce: 'Reset Elkonin sound boxes.' };
          renderStage({ keepAudio: true });
          focusStageControl('[data-elkonin-tap-box="0"]');
        });
        elkActs.appendChild(elkChk);
        elkActs.appendChild(elkClr);
        wrap.appendChild(elkActs);
        host.appendChild(wrap);
        return;
      }

      // Tactile Renderer 4: Word Chaining Ladder — True 1-Sound Letter-Tile Slot Swap (word_chain_swap)
      if (iType === 'word_chain_swap') {
        var chain = Array.isArray(it.chain) ? it.chain : [];
        if (!state.tactileDraft || typeof state.tactileDraft.rungIdx !== 'number') {
          state.tactileDraft = {
            rungIdx: 0,
            right: 0,
            completedRungs: chain[0] ? [{ word: chain[0].word, ok: true, start: true }] : [],
            lastFeedback: null,
            selectedSlot: null,
            pickedTile: '',
          };
        }
        if (!Array.isArray(state.tactileDraft.completedRungs)) {
          state.tactileDraft.completedRungs = (state.tactileDraft.completedWords || []).map(function (w, i) {
            return { word: w, ok: true, start: i === 0 };
          });
        }
        var curRung = chain[state.tactileDraft.rungIdx];
        var chainBox = el('div', 'pw-chain-box');
        var rungsRow = el('div', 'pw-chain-rungs');
        state.tactileDraft.completedRungs.forEach(function (rungObj, idx) {
          if (idx > 0) rungsRow.appendChild(el('span', 'hint', '→'));
          var rungEl = el('span', 'pw-chain-rung ' + (rungObj.ok ? 'is-done' : 'is-miss'));
          if (rungObj.start) {
            rungEl.textContent = rungObj.word;
          } else {
            rungEl.appendChild(document.createTextNode(rungObj.ok ? '✓ ' : '✗ '));
            var prevRungWord = state.tactileDraft.completedRungs[idx - 1] ? state.tactileDraft.completedRungs[idx - 1].word : '';
            appendWordChainDiff(rungEl, prevRungWord, rungObj.word);
          }
          rungsRow.appendChild(rungEl);
        });
        chainBox.appendChild(rungsRow);
        if (state.tactileDraft.lastFeedback) {
          var cNote = el('p', 'pw-tactile-note ' + (state.tactileDraft.lastFeedback.ok ? 'is-good' : 'is-miss'), state.tactileDraft.lastFeedback.text);
          cNote.setAttribute('role', 'status');
          chainBox.appendChild(cNote);
        }
        if (curRung) {
          var splitFn = (generators && typeof generators.splitGraphemes === 'function')
            ? generators.splitGraphemes
            : function (w) { return String(w || '').split(''); };
          var baseWord = String(curRung.word || '').toLowerCase();
          var targWord = String(curRung.targetWord || '').toLowerCase();
          var baseSlots = splitFn(baseWord);
          var targSlots = splitFn(targWord);
          var swapSlots = baseSlots.slice();
          var targetSlotIdx = 0;
          var targetSwapSound = targSlots[0] || '';
          if (baseSlots.length === targSlots.length) {
            for (var si = 0; si < baseSlots.length; si += 1) {
              if (baseSlots[si] !== targSlots[si]) { targetSlotIdx = si; targetSwapSound = targSlots[si]; break; }
            }
          } else if (targWord.indexOf(baseWord) === targWord.length - baseWord.length && targWord.length > baseWord.length) {
            swapSlots = [''].concat(baseSlots);
            targetSlotIdx = 0;
            targetSwapSound = targWord.slice(0, targWord.length - baseWord.length);
          } else if (targWord.indexOf(baseWord) === 0 && targWord.length > baseWord.length) {
            swapSlots = baseSlots.concat(['']);
            targetSlotIdx = swapSlots.length - 1;
            targetSwapSound = targWord.slice(baseWord.length);
          } else {
            swapSlots = baseWord.split('');
            var tChars = targWord.split('');
            if (tChars.length > swapSlots.length) { swapSlots.push(''); }
            targetSlotIdx = 0;
            for (var ci = 0; ci < Math.max(swapSlots.length, tChars.length); ci += 1) {
              if ((swapSlots[ci] || '') !== (tChars[ci] || '')) {
                targetSlotIdx = Math.min(ci, swapSlots.length - 1);
                targetSwapSound = tChars[ci] || '';
                break;
              }
            }
          }
          if (state.tactileDraft.selectedSlot == null && isGuided) {
            state.tactileDraft.selectedSlot = targetSlotIdx;
          }
          var tilePool = [targetSwapSound];
          var addCand = function (s) {
            var cl = String(s || '').toLowerCase().trim();
            if (cl && cl !== (swapSlots[targetSlotIdx] || '') && tilePool.indexOf(cl) < 0) tilePool.push(cl);
          };
          (curRung.options || []).forEach(function (optW) {
            var ow = String(optW || '').toLowerCase();
            if (ow === targWord) return;
            var oSlots = splitFn(ow);
            if (oSlots.length === swapSlots.length && oSlots[targetSlotIdx]) addCand(oSlots[targetSlotIdx]);
            else if (ow.length > baseWord.length && targetSlotIdx === 0) addCand(ow.slice(0, ow.length - baseWord.length));
            else if (ow.length > baseWord.length && targetSlotIdx === swapSlots.length - 1) addCand(ow.slice(baseWord.length));
          });
          ['a', 'e', 'i', 'o', 'u', 't', 'p', 'm', 's', 'h', 'sh', 'ch'].forEach(function (fb) {
            if (tilePool.length < (isGuided ? 2 : 4)) addCand(fb);
          });
          var swapTiles = tilePool.slice(0, isGuided ? 2 : 4);
          var rot = (state.tactileDraft.rungIdx + targWord.charCodeAt(0)) % swapTiles.length;
          swapTiles = swapTiles.slice(rot).concat(swapTiles.slice(0, rot));

          var clueRow = el('div', 'pw-chain-clue-row');
          clueRow.appendChild(el('p', '', 'Rung ' + (state.tactileDraft.rungIdx + 1) + ' of ' + chain.length + ': ' + curRung.clue));
          if (curRung.word) {
            var chainHearBtn = el('button', 'pw-btn pw-btn-quiet pw-btn-listen pw-inline-hear', '🔊 Hear word');
            chainHearBtn.type = 'button';
            chainHearBtn.setAttribute('data-pw-listen', 'chain-word');
            chainHearBtn.addEventListener('click', function () {
              markUserActive();
              playWordClip(curRung.word);
            });
            clueRow.appendChild(chainHearBtn);
          }
          chainBox.appendChild(clueRow);

          chainBox.appendChild(el('p', 'hint', state.tactileDraft.selectedSlot == null
            ? '1) Select the sound slot in the word to change, then 2) pick the new sound tile.'
            : 'Now tap the replacement sound tile below to swap the highlighted slot.'));

          var slotRow = el('div', 'pw-chain-slots');
          slotRow.setAttribute('role', 'group');
          slotRow.setAttribute('aria-label', 'Sound slots in ' + baseWord + ' — select one slot to swap');
          swapSlots.forEach(function (slTxt, slIdx) {
            var isSel = state.tactileDraft.selectedSlot === slIdx;
            var dispTxt = (isSel && state.tactileDraft.pickedTile) ? state.tactileDraft.pickedTile : (slTxt || '+');
            var sBtn = el('button', 'pw-chain-slot' + (isSel ? ' is-selected' : '') + (isGuided && slIdx === targetSlotIdx ? ' is-guided-hint' : ''), dispTxt);
            sBtn.type = 'button';
            sBtn.setAttribute('data-chain-slot', String(slIdx));
            sBtn.setAttribute('aria-pressed', isSel ? 'true' : 'false');
            sBtn.setAttribute('aria-label', 'Slot ' + (slIdx + 1) + ': ' + (slTxt ? ('sound ' + slTxt) : 'add sound'));
            sBtn.addEventListener('click', function () {
              markUserActive();
              state.tactileDraft.selectedSlot = slIdx;
              state.tactileDraft.pickedTile = '';
              state.tactileDraft.lastAnnounce = 'Selected slot ' + (slIdx + 1) + ' (' + (slTxt || 'add sound') + '). Pick a replacement sound tile.';
              renderStage({ keepAudio: true });
              focusStageControl('[data-chain-swap-tile="0"]');
            });
            slotRow.appendChild(sBtn);
          });
          chainBox.appendChild(slotRow);

          var previewSlots = swapSlots.slice();
          if (state.tactileDraft.selectedSlot != null && state.tactileDraft.pickedTile) {
            previewSlots[state.tactileDraft.selectedSlot] = state.tactileDraft.pickedTile;
          }
          var builtWord = previewSlots.join('');
          var canSubmitRung = state.tactileDraft.selectedSlot != null && Boolean(state.tactileDraft.pickedTile);

          var tileRow = el('div', 'pw-chain-swap-tiles');
          tileRow.setAttribute('role', 'group');
          tileRow.setAttribute('aria-label', 'Replacement sound tiles');
          swapTiles.forEach(function (tStr, tIdx) {
            var isChosen = canSubmitRung && state.tactileDraft.pickedTile === tStr;
            var tBtn = el('button', 'pw-sound-tile pw-chain-swap-tile' + (isChosen ? ' is-chosen' : ''), tStr);
            tBtn.type = 'button';
            tBtn.disabled = state.tactileDraft.selectedSlot == null;
            tBtn.setAttribute('data-chain-swap-tile', String(tIdx));
            tBtn.setAttribute('aria-pressed', isChosen ? 'true' : 'false');
            if (!tBtn.disabled && tIdx < 9) tBtn.setAttribute('aria-keyshortcuts', String(tIdx + 1));
            tBtn.addEventListener('click', function () {
              markUserActive();
              if (state.tactileDraft.selectedSlot == null) return;
              state.tactileDraft.pickedTile = tStr;
              var nextBuilt = swapSlots.map(function (v, idx) { return idx === state.tactileDraft.selectedSlot ? tStr : v; }).join('');
              state.tactileDraft.lastAnnounce = 'Swapped to ' + nextBuilt + '. Press Check New Word.';
              renderStage({ keepAudio: true });
              focusStageControl('#pw-chain-swap-check');
            });
            tileRow.appendChild(tBtn);
          });
          chainBox.appendChild(tileRow);

          var chainSr = el('p', 'sr-only pw-draft-status', state.tactileDraft.lastAnnounce || '');
          chainSr.setAttribute('role', 'status');
          chainBox.appendChild(chainSr);

          var chActs = el('div', 'pw-alert-actions');
          var chSub = el('button', 'pw-btn pw-btn-primary', canSubmitRung ? ('Check New Word: ' + builtWord) : 'Check New Word');
          chSub.type = 'button';
          chSub.id = 'pw-chain-swap-check';
          chSub.disabled = !canSubmitRung;
          chSub.addEventListener('click', function () {
            markUserActive();
            var ok = builtWord.toLowerCase() === targWord;
            if (ok) {
              state.tactileDraft.right += 1;
              playChime('correct');
            }
            if (!state.tactileDraft.picks) state.tactileDraft.picks = [];
            state.tactileDraft.picks.push(builtWord);
            state.tactileDraft.completedRungs.push({ word: curRung.targetWord, chosen: builtWord, ok: ok, start: false });
            state.tactileDraft.lastFeedback = {
              ok: ok,
              text: ok
                ? ('✓ Built "' + curRung.targetWord + '"!')
                : ('Target word was "' + curRung.targetWord + '" (you built "' + builtWord + '"). Keep climbing!'),
            };
            state.tactileDraft.selectedSlot = null;
            state.tactileDraft.pickedTile = '';
            if (state.tactileDraft.rungIdx + 1 < chain.length) {
              state.tactileDraft.rungIdx += 1;
              renderStage();
              focusStageControl('[data-chain-slot="0"]');
            } else {
              var got = state.tactileDraft.right;
              var chainPicks = state.tactileDraft.picks.slice();
              state.tactileDraft = null;
              handlePracticeChoice({ chainCorrectCount: got, chainTotal: chain.length, chainPicks: chainPicks });
            }
          });
          chActs.appendChild(chSub);
          chainBox.appendChild(chActs);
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
        scoopRow.addEventListener('keydown', function (ev) {
          if (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') return;
          var slots = Array.prototype.slice.call(scoopRow.querySelectorAll('[data-scoop-after]'));
          var curIdx = slots.indexOf(ev.target);
          if (curIdx < 0) return;
          ev.preventDefault();
          var nextIdx = ev.key === 'ArrowRight' ? Math.min(slots.length - 1, curIdx + 1) : Math.max(0, curIdx - 1);
          if (slots[nextIdx] && typeof slots[nextIdx].focus === 'function') slots[nextIdx].focus();
        });
        pWords.forEach(function (w, wIdx) {
          scoopRow.appendChild(el('span', 'pw-scoop-word', w));
          if (wIdx < pWords.length - 1) {
            var hasBreak = state.tactileDraft.breaks.indexOf(wIdx) >= 0;
            var sBtn = el('button', 'pw-split-slot' + (hasBreak ? ' is-cut' : ''), hasBreak ? '/' : '·');
            sBtn.type = 'button';
            sBtn.setAttribute('data-scoop-after', String(wIdx));
            sBtn.setAttribute('aria-pressed', hasBreak ? 'true' : 'false');
            sBtn.setAttribute('aria-label', 'Pause after ' + w);
            (function (idxBreak, wordAtBreak) {
              sBtn.addEventListener('click', function () {
                markUserActive();
                var cur = state.tactileDraft.breaks.indexOf(idxBreak);
                if (cur >= 0) {
                  state.tactileDraft.breaks.splice(cur, 1);
                  state.tactileDraft.lastAnnounce = 'Removed pause after ' + wordAtBreak + '.';
                } else {
                  state.tactileDraft.breaks.push(idxBreak);
                  state.tactileDraft.lastAnnounce = 'Added pause after ' + wordAtBreak + '.';
                }
                renderStage({ keepAudio: true });
                focusStageControl('[data-scoop-after="' + idxBreak + '"]');
              });
            }(wIdx, w));
            scoopRow.appendChild(sBtn);
          }
        });
        wrap.appendChild(scoopRow);

        var sortedBreaks = state.tactileDraft.breaks.slice().sort(function (a, b) { return a - b; });
        var phraseChunks = [];
        var chunkStart = 0;
        sortedBreaks.forEach(function (bIdx) {
          if (bIdx >= chunkStart && bIdx < pWords.length) {
            phraseChunks.push(pWords.slice(chunkStart, bIdx + 1).join(' '));
            chunkStart = bIdx + 1;
          }
        });
        if (chunkStart < pWords.length) phraseChunks.push(pWords.slice(chunkStart).join(' '));
        if (phraseChunks.length) {
          var scoopPreview = el('div', 'pw-scoop-preview');
          scoopPreview.setAttribute('aria-label', 'Live phrase scoops preview');
          phraseChunks.forEach(function (phraseTxt) {
            scoopPreview.appendChild(el('span', 'pw-scoop-group', phraseTxt));
          });
          wrap.appendChild(scoopPreview);
        }

        var scDraftSr = el('p', 'sr-only pw-draft-status', state.tactileDraft.lastAnnounce || '');
        scDraftSr.setAttribute('role', 'status');
        wrap.appendChild(scDraftSr);

        var scActions = el('div', 'pw-alert-actions');
        var scChk = el('button', 'pw-btn pw-btn-primary', 'Check smooth phrasing');
        scChk.type = 'button';
        scChk.id = 'pw-scoop-check';
        scChk.disabled = state.tactileDraft.breaks.length === 0;
        scChk.addEventListener('click', function () {
          var brks = state.tactileDraft.breaks.slice();
          state.tactileDraft = { breaks: [] };
          handlePracticeChoice({ breakIndices: brks });
        });
        var scClr = el('button', 'pw-btn pw-btn-quiet', 'Reset scoops');
        scClr.type = 'button';
        scClr.addEventListener('click', function () {
          state.tactileDraft.breaks = [];
          state.tactileDraft.lastAnnounce = 'Cleared phrase scoops.';
          renderStage({ keepAudio: true });
          focusStageControl('[data-scoop-after]');
        });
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
        dSlots.setAttribute('role', 'group');
        dSlots.setAttribute('aria-label', 'Spelling sound slots');
        var dCount = (it.graphemes || []).length;
        var nextDictIdx = state.tactileDraft.tiles.length;
        for (var di = 0; di < dCount; di += 1) {
          var dFilled = state.tactileDraft.tiles[di] || '';
          var dBox = el('button', 'pw-sound-slot' + (dFilled ? ' is-filled' : '') + (!dFilled && di === nextDictIdx ? ' is-next-slot' : ''), dFilled || String(di + 1));
          dBox.type = 'button';
          dBox.setAttribute('data-dict-slot', String(di));
          dBox.setAttribute('aria-label', 'Sound slot ' + (di + 1) + (dFilled ? (': ' + dFilled + ', click to remove') : ': empty'));
          (function (slotIdx) {
            dBox.addEventListener('click', function () {
              markUserActive();
              if (state.tactileDraft.tiles[slotIdx] != null) {
                var removedDict = state.tactileDraft.tiles.splice(slotIdx, 1)[0];
                state.tactileDraft.lastAnnounce = 'Removed ' + removedDict + ' from spelling slot ' + (slotIdx + 1) + '.';
                renderStage({ keepAudio: true });
                focusStageControl('[data-dict-slot="' + slotIdx + '"]', '[data-dict-tile-idx]');
              }
            });
          }(di));
          dSlots.appendChild(dBox);
        }
        wrap.appendChild(dSlots);
        var dPool = el('div', 'pw-tile-bank');
        (it.tileBank || []).forEach(function (tileTxt, tIdx) {
          var tb = el('button', 'pw-tile-btn', tileTxt);
          tb.type = 'button';
          tb.setAttribute('data-dict-tile', tileTxt);
          tb.setAttribute('data-dict-tile-idx', String(tIdx));
          tb.disabled = state.tactileDraft.tiles.length >= dCount;
          tb.addEventListener('click', function () {
            markUserActive();
            if (state.tactileDraft.tiles.length < dCount) {
              playTilePhonemeCue(tileTxt);
              state.tactileDraft.tiles.push(tileTxt);
              state.tactileDraft.lastAnnounce = 'Added ' + tileTxt + ' to spelling slot ' + state.tactileDraft.tiles.length + ' of ' + dCount + '.';
              var isFull = state.tactileDraft.tiles.length >= dCount;
              renderStage({ keepAudio: true });
              focusStageControl(isFull ? '#pw-dict-check' : ('[data-dict-tile-idx="' + tIdx + '"]'), '#pw-dict-check');
            }
          });
          dPool.appendChild(tb);
        });
        wrap.appendChild(dPool);

        var dDraftSr = el('p', 'sr-only pw-draft-status', state.tactileDraft.lastAnnounce || '');
        dDraftSr.setAttribute('role', 'status');
        wrap.appendChild(dDraftSr);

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
        dUndo.disabled = state.tactileDraft.tiles.length === 0;
        dUndo.addEventListener('click', function () {
          var poppedDict = state.tactileDraft.tiles.pop();
          state.tactileDraft.lastAnnounce = poppedDict ? ('Removed ' + poppedDict + '.') : 'Removed last tile.';
          renderStage({ keepAudio: true });
          focusStageControl('[data-dict-tile-idx="0"]');
        });
        var dClr = el('button', 'pw-btn pw-btn-quiet', 'Clear');
        dClr.type = 'button';
        dClr.addEventListener('click', function () {
          state.tactileDraft.tiles = [];
          state.tactileDraft.lastAnnounce = 'Cleared spelling slots.';
          renderStage({ keepAudio: true });
          focusStageControl('[data-dict-tile-idx="0"]');
        });
        dActs.appendChild(dChk);
        dActs.appendChild(dUndo);
        dActs.appendChild(dClr);
        wrap.appendChild(dActs);
        host.appendChild(wrap);
        return;
      }

      // Tactile Renderer 9: Secondary PowerUp Academic Clause Assembly (clause_assemble)
      if (iType === 'clause_assemble') {
        if (!state.tactileDraft || !Array.isArray(state.tactileDraft.chosenIndices)) state.tactileDraft = { chosenIndices: [] };
        var shuffledChunks = Array.isArray(it.shuffledChunks) ? it.shuffledChunks : [];
        wrap.appendChild(el('p', 'hint', it.stimulus));
        var chosenRow = el('div', 'pw-clause-slots');
        chosenRow.setAttribute('aria-label', 'Assembled academic sentence');
        if (!state.tactileDraft.chosenIndices.length) {
          chosenRow.appendChild(el('span', 'hint', 'Tap clause chunks below in logical order to build the sentence...'));
        } else {
          state.tactileDraft.chosenIndices.forEach(function (bankIdx, cIdx) {
            var chTxt = shuffledChunks[bankIdx] || '';
            var cBtn = el('button', 'pw-clause-chip', chTxt);
            cBtn.type = 'button';
            cBtn.setAttribute('data-clause-chosen', String(cIdx));
            cBtn.setAttribute('aria-label', 'Remove clause: ' + chTxt);
            cBtn.addEventListener('click', function () {
              markUserActive();
              state.tactileDraft.chosenIndices.splice(cIdx, 1);
              state.tactileDraft.lastAnnounce = 'Removed clause: ' + chTxt + '.';
              renderStage({ keepAudio: true });
              focusStageControl('[data-clause-chosen="' + Math.max(0, cIdx - 1) + '"]', '[data-clause-idx]:not([disabled])');
            });
            chosenRow.appendChild(cBtn);
          });
        }
        wrap.appendChild(chosenRow);

        var bankRow = el('div', 'pw-alert-actions');
        var availShortcut = 0;
        shuffledChunks.forEach(function (chTxt, bIdx) {
          var used = state.tactileDraft.chosenIndices.indexOf(bIdx) >= 0;
          var bb = el('button', 'pw-clause-chip', chTxt);
          bb.type = 'button';
          bb.setAttribute('data-clause-idx', String(bIdx));
          bb.disabled = used;
          if (!used) {
            availShortcut += 1;
            if (availShortcut <= 9) bb.setAttribute('aria-keyshortcuts', String(availShortcut));
          }
          bb.addEventListener('click', function () {
            markUserActive();
            if (state.tactileDraft.chosenIndices.indexOf(bIdx) < 0) {
              state.tactileDraft.chosenIndices.push(bIdx);
              state.tactileDraft.lastAnnounce = 'Added clause: ' + chTxt + '.';
              var isFull = state.tactileDraft.chosenIndices.length >= (it.expectedChunks || []).length;
              renderStage({ keepAudio: true });
              focusStageControl(isFull ? '#pw-clause-check' : '[data-clause-idx]:not([disabled])', '#pw-clause-check');
            }
          });
          bankRow.appendChild(bb);
        });
        wrap.appendChild(bankRow);

        var clDraftSr = el('p', 'sr-only pw-draft-status', state.tactileDraft.lastAnnounce || '');
        clDraftSr.setAttribute('role', 'status');
        wrap.appendChild(clDraftSr);

        var cActs = el('div', 'pw-alert-actions');
        var cChk = el('button', 'pw-btn pw-btn-primary', 'Check assembled sentence');
        cChk.type = 'button';
        cChk.id = 'pw-clause-check';
        cChk.disabled = state.tactileDraft.chosenIndices.length < (it.expectedChunks || []).length;
        cChk.addEventListener('click', function () {
          var built = state.tactileDraft.chosenIndices.map(function (bIdx) { return shuffledChunks[bIdx]; });
          state.tactileDraft = { chosenIndices: [] };
          handlePracticeChoice({ chunks: built });
        });
        var cClr = el('button', 'pw-btn pw-btn-quiet', 'Reset sentence');
        cClr.type = 'button';
        cClr.addEventListener('click', function () {
          state.tactileDraft.chosenIndices = [];
          state.tactileDraft.lastAnnounce = 'Cleared assembled sentence.';
          renderStage({ keepAudio: true });
          focusStageControl('[data-clause-idx="0"]');
        });
        cActs.appendChild(cChk);
        cActs.appendChild(cClr);
        wrap.appendChild(cActs);
        host.appendChild(wrap);
        return;
      }

      // Tactile Renderer 10: Click-a-Sentence Text Evidence (text_evidence_click, Steps 8-16)
      if (iType === 'text_evidence_click') {
        if (!state.tactileDraft || typeof state.tactileDraft !== 'object') state.tactileDraft = { selectedIdx: null };
        var evSents = Array.isArray(it.sentences) ? it.sentences : [];
        var guidedSet = (isGuided && Array.isArray(it.guidedSentenceIndices) && it.guidedSentenceIndices.length)
          ? it.guidedSentenceIndices
          : null;
        var evBox = el('div', 'pw-evidence-round-box');
        evBox.setAttribute('data-evidence-round', it.id || '1');
        if (it.passageTitle) {
          var evHead = el('div', 'pw-evidence-round-head');
          evHead.appendChild(el('h4', '', it.passageTitle));
          var evListen = el('button', 'pw-btn pw-btn-quiet pw-btn-listen', '🔊 Listen to passage');
          evListen.type = 'button';
          evListen.addEventListener('click', function () {
            markUserActive();
            speakText((it.passageTitle ? it.passageTitle + '. ' : '') + evSents.join(' '), clearSpeakingHighlights, clearSpeakingHighlights);
          });
          evHead.appendChild(evListen);
          evBox.appendChild(evHead);
        }
        evBox.appendChild(el('p', 'hint', guidedSet
          ? 'Guided Clue: compare the highlighted candidate sentences below and tap the one that proves the answer.'
          : 'Tap the exact sentence in the passage that proves your answer, then confirm.'));
        var sentList = el('div', 'pw-evidence-sentence-list');
        sentList.setAttribute('role', 'group');
        sentList.setAttribute('aria-label', 'Passage sentences — select the sentence that proves the answer');
        evSents.forEach(function (sTxt, sIdx) {
          var isMuted = Boolean(guidedSet && guidedSet.indexOf(sIdx) < 0);
          var isSel = state.tactileDraft.selectedIdx === sIdx;
          var sBtn = el('button', 'pw-evidence-round-btn' + (isSel ? ' is-selected' : '') + (isMuted ? ' is-muted' : ''));
          sBtn.type = 'button';
          sBtn.disabled = isMuted;
          sBtn.setAttribute('data-evidence-idx', String(sIdx));
          sBtn.setAttribute('aria-pressed', isSel ? 'true' : 'false');
          if (!isMuted && sIdx < 9) sBtn.setAttribute('aria-keyshortcuts', String(sIdx + 1));
          var badge = el('span', 'pw-evidence-num', 'S' + (sIdx + 1));
          sBtn.appendChild(badge);
          sBtn.appendChild(el('span', 'pw-evidence-txt', sTxt));
          sBtn.addEventListener('click', function () {
            markUserActive();
            state.tactileDraft.selectedIdx = sIdx;
            state.tactileDraft.lastAnnounce = 'Selected Sentence ' + (sIdx + 1) + '.';
            renderStage({ keepAudio: true });
            focusStageControl('#pw-evidence-check', '[data-evidence-idx="' + sIdx + '"]');
          });
          sentList.appendChild(sBtn);
        });
        evBox.appendChild(sentList);
        wrap.appendChild(evBox);

        var evSr = el('p', 'sr-only pw-draft-status', state.tactileDraft.lastAnnounce || '');
        evSr.setAttribute('role', 'status');
        wrap.appendChild(evSr);

        var evActs = el('div', 'pw-alert-actions');
        var evChk = el('button', 'pw-btn pw-btn-primary', 'Confirm Text Evidence');
        evChk.type = 'button';
        evChk.id = 'pw-evidence-check';
        evChk.disabled = state.tactileDraft.selectedIdx == null;
        evChk.addEventListener('click', function () {
          var picked = state.tactileDraft.selectedIdx;
          state.tactileDraft = { selectedIdx: null };
          handlePracticeChoice({ sentenceIndex: picked });
        });
        var evClr = el('button', 'pw-btn pw-btn-quiet', 'Clear Selection');
        evClr.type = 'button';
        evClr.addEventListener('click', function () {
          state.tactileDraft.selectedIdx = null;
          state.tactileDraft.lastAnnounce = 'Cleared sentence selection.';
          renderStage({ keepAudio: true });
          focusStageControl('[data-evidence-idx]:not([disabled])');
        });
        evActs.appendChild(evChk);
        evActs.appendChild(evClr);
        wrap.appendChild(evActs);
        mountCerQuickWriteCard(wrap, it);
        host.appendChild(wrap);
        return;
      }

      // Tactile Renderer 11: Morpheme Tile Builder (morpheme_tile_build, Steps 7-16)
      if (iType === 'morpheme_tile_build') {
        if (!state.tactileDraft || !Array.isArray(state.tactileDraft.chosenIndices)) state.tactileDraft = { chosenIndices: [] };
        var expMorphs = Array.isArray(it.expectedMorphemes) ? it.expectedMorphemes : [];
        var mBank = (isGuided && Array.isArray(it.guidedTileBank) && it.guidedTileBank.length)
          ? it.guidedTileBank
          : (Array.isArray(it.tileBank) ? it.tileBank : []);
        if (it.stimulus) wrap.appendChild(el('p', 'hint', it.stimulus));

        var mSlotsRow = el('div', 'pw-morph-slots');
        mSlotsRow.setAttribute('aria-label', 'Built word morpheme slots');
        expMorphs.forEach(function (expPart, slotIdx) {
          var role = (expPart && expPart.role) || 'part';
          var roleLabel = role.charAt(0).toUpperCase() + role.slice(1);
          var chosenBankIdx = state.tactileDraft.chosenIndices[slotIdx];
          var filledTile = chosenBankIdx != null ? mBank[chosenBankIdx] : null;
          var slotBtn = el('button', 'pw-morph-slot pw-morph-role-' + role + (filledTile ? ' is-filled' : ''));
          slotBtn.type = 'button';
          slotBtn.setAttribute('data-morph-slot', String(slotIdx));
          slotBtn.disabled = !filledTile;
          slotBtn.setAttribute('aria-label', filledTile
            ? ('Remove ' + roleLabel + ' tile ' + filledTile.text + ' from slot ' + (slotIdx + 1))
            : (roleLabel + ' slot ' + (slotIdx + 1) + ' (empty)'));
          slotBtn.appendChild(el('span', 'pw-morph-role-badge', roleLabel));
          slotBtn.appendChild(el('span', 'pw-morph-slot-text', filledTile ? filledTile.text : '___'));
          slotBtn.addEventListener('click', function () {
            markUserActive();
            state.tactileDraft.chosenIndices.splice(slotIdx, 1);
            state.tactileDraft.lastAnnounce = 'Removed morpheme tile ' + (filledTile ? filledTile.text : '') + '.';
            renderStage({ keepAudio: true });
            focusStageControl('[data-morph-tile-idx]:not([disabled])');
          });
          mSlotsRow.appendChild(slotBtn);
        });
        wrap.appendChild(mSlotsRow);

        var builtParts = state.tactileDraft.chosenIndices.map(function (bi) { return (mBank[bi] && mBank[bi].text) || ''; }).filter(Boolean);
        var previewLine = el('p', 'pw-morph-preview', builtParts.length
          ? ('Built word: ' + builtParts.join(' + ') + ' → ' + builtParts.join(''))
          : 'Tap morpheme tiles below in order to assemble the target word.');
        wrap.appendChild(previewLine);

        var mBankRow = el('div', 'pw-morph-bank');
        mBankRow.setAttribute('role', 'group');
        mBankRow.setAttribute('aria-label', 'Morpheme tile choices');
        var mShort = 0;
        mBank.forEach(function (tile, bIdx) {
          var used = state.tactileDraft.chosenIndices.indexOf(bIdx) >= 0;
          var role = (tile && tile.role) || 'part';
          var tBtn = el('button', 'pw-morph-tile pw-morph-role-' + role);
          tBtn.type = 'button';
          tBtn.disabled = used || state.tactileDraft.chosenIndices.length >= expMorphs.length;
          tBtn.setAttribute('data-morph-tile-idx', String(bIdx));
          if (!tBtn.disabled) {
            mShort += 1;
            if (mShort <= 9) tBtn.setAttribute('aria-keyshortcuts', String(mShort));
          }
          tBtn.appendChild(el('span', 'pw-morph-tile-main', tile.text));
          var subTxt = role + (isGuided && tile.meaning ? (' · "' + tile.meaning + '"') : '');
          tBtn.appendChild(el('span', 'pw-morph-tile-sub', subTxt));
          tBtn.addEventListener('click', function () {
            markUserActive();
            if (state.tactileDraft.chosenIndices.indexOf(bIdx) < 0 && state.tactileDraft.chosenIndices.length < expMorphs.length) {
              state.tactileDraft.chosenIndices.push(bIdx);
              state.tactileDraft.lastAnnounce = 'Placed ' + tile.text + ' (' + role + ').';
              var isFull = state.tactileDraft.chosenIndices.length >= expMorphs.length;
              renderStage({ keepAudio: true });
              focusStageControl(isFull ? '#pw-morph-check' : '[data-morph-tile-idx]:not([disabled])', '#pw-morph-check');
            }
          });
          mBankRow.appendChild(tBtn);
        });
        wrap.appendChild(mBankRow);

        var mSr = el('p', 'sr-only pw-draft-status', state.tactileDraft.lastAnnounce || '');
        mSr.setAttribute('role', 'status');
        wrap.appendChild(mSr);

        var mActs = el('div', 'pw-alert-actions');
        var mChk = el('button', 'pw-btn pw-btn-primary', 'Check Built Word');
        mChk.type = 'button';
        mChk.id = 'pw-morph-check';
        mChk.disabled = state.tactileDraft.chosenIndices.length < expMorphs.length;
        mChk.addEventListener('click', function () {
          var assembled = state.tactileDraft.chosenIndices.map(function (bi) { return (mBank[bi] && mBank[bi].text) || ''; });
          state.tactileDraft = { chosenIndices: [] };
          handlePracticeChoice({ morphemes: assembled });
        });
        var mClr = el('button', 'pw-btn pw-btn-quiet', 'Clear Tiles');
        mClr.type = 'button';
        mClr.addEventListener('click', function () {
          state.tactileDraft.chosenIndices = [];
          state.tactileDraft.lastAnnounce = 'Cleared morpheme tiles.';
          renderStage({ keepAudio: true });
          focusStageControl('[data-morph-tile-idx="0"]');
        });
        mActs.appendChild(mChk);
        mActs.appendChild(mClr);
        wrap.appendChild(mActs);
        host.appendChild(wrap);
        return;
      }

      // Tactile Renderer 12: Mini Graphic-Organizer Slot Match (organizer_slot_match, Steps 8-16)
      if (iType === 'organizer_slot_match') {
        if (!state.tactileDraft || typeof state.tactileDraft !== 'object') state.tactileDraft = { activeCardId: null, assignments: {} };
        if (!state.tactileDraft.assignments || typeof state.tactileDraft.assignments !== 'object') state.tactileDraft.assignments = {};
        var orgSlots = Array.isArray(it.slots) ? it.slots : [];
        var allCards = Array.isArray(it.cards) ? it.cards : [];
        var visCards = isGuided ? allCards.filter(function (c) { return c && !c.distractor; }) : allCards;
        var cardById = {};
        visCards.forEach(function (c) { if (c && c.id) cardById[c.id] = c; });
        var assignedCardIds = {};
        Object.keys(state.tactileDraft.assignments).forEach(function (sid) {
          var cid = state.tactileDraft.assignments[sid];
          if (cid && cardById[cid]) assignedCardIds[cid] = sid;
          else delete state.tactileDraft.assignments[sid];
        });
        var unassigned = visCards.filter(function (c) { return c && !assignedCardIds[c.id]; });
        if (!state.tactileDraft.activeCardId || assignedCardIds[state.tactileDraft.activeCardId] || !cardById[state.tactileDraft.activeCardId]) {
          state.tactileDraft.activeCardId = unassigned.length ? unassigned[0].id : null;
        }

        var orgFrame = el('div', 'pw-org-frame');
        orgFrame.setAttribute('data-org-type', it.organizerType || 'main_idea');
        if (it.organizerTitle) orgFrame.appendChild(el('p', 'pw-org-title', it.organizerTitle));
        if (it.passage) {
          var orgPass = el('p', 'pw-org-passage', it.passage);
          orgFrame.appendChild(orgPass);
        }

        var slotGrid = el('div', 'pw-org-slots');
        slotGrid.setAttribute('role', 'group');
        slotGrid.setAttribute('aria-label', 'Graphic organizer target slots');
        orgSlots.forEach(function (sl, sIdx) {
          var placedId = state.tactileDraft.assignments[sl.id] || '';
          var placedCard = placedId ? cardById[placedId] : null;
          var slBtn = el('button', 'pw-org-slot' + (placedCard ? ' is-filled' : (state.tactileDraft.activeCardId ? ' is-ready' : '')));
          slBtn.type = 'button';
          slBtn.setAttribute('data-org-slot', sl.id);
          slBtn.setAttribute('aria-pressed', placedCard ? 'true' : 'false');
          slBtn.appendChild(el('span', 'pw-org-slot-label', (sIdx + 1) + '. ' + sl.label));
          slBtn.appendChild(el('span', 'pw-org-slot-val', placedCard
            ? placedCard.text
            : (state.tactileDraft.activeCardId ? 'Tap to place selected card here' : 'Empty slot')));
          slBtn.addEventListener('click', function () {
            markUserActive();
            if (placedCard) {
              delete state.tactileDraft.assignments[sl.id];
              state.tactileDraft.activeCardId = placedCard.id;
              state.tactileDraft.lastAnnounce = 'Removed card from ' + sl.label + '.';
            } else if (state.tactileDraft.activeCardId) {
              var cidNow = state.tactileDraft.activeCardId;
              state.tactileDraft.assignments[sl.id] = cidNow;
              state.tactileDraft.activeCardId = null;
              state.tactileDraft.lastAnnounce = 'Placed card into ' + sl.label + '.';
            }
            var allFilled = orgSlots.every(function (x) { return Boolean(state.tactileDraft.assignments[x.id]); });
            renderStage({ keepAudio: true });
            focusStageControl(allFilled ? '#pw-org-check' : '[data-org-slot="' + sl.id + '"]', '#pw-org-check');
          });
          slotGrid.appendChild(slBtn);
        });
        orgFrame.appendChild(slotGrid);

        var cardTray = el('div', 'pw-org-cards');
        cardTray.setAttribute('role', 'group');
        cardTray.setAttribute('aria-label', 'Detail cards to place in organizer slots');
        cardTray.appendChild(el('p', 'hint', '1) Select a detail card below (or use the highlighted card), then 2) tap its matching organizer slot above.'));
        var cShort = 0;
        visCards.forEach(function (cd) {
          var isUsed = Boolean(assignedCardIds[cd.id]);
          var isAct = !isUsed && state.tactileDraft.activeCardId === cd.id;
          var cBtn = el('button', 'pw-org-card' + (isAct ? ' is-active' : '') + (isUsed ? ' is-used' : ''), cd.text);
          cBtn.type = 'button';
          cBtn.disabled = isUsed;
          cBtn.setAttribute('data-org-card', cd.id);
          cBtn.setAttribute('aria-pressed', isAct ? 'true' : 'false');
          if (!isUsed) {
            cShort += 1;
            if (cShort <= 9) cBtn.setAttribute('aria-keyshortcuts', String(cShort));
          }
          cBtn.addEventListener('click', function () {
            markUserActive();
            state.tactileDraft.activeCardId = cd.id;
            state.tactileDraft.lastAnnounce = 'Selected detail card. Now tap an organizer slot above.';
            renderStage({ keepAudio: true });
            focusStageControl('[data-org-slot]:not([aria-pressed="true"])', '[data-org-slot]');
          });
          cardTray.appendChild(cBtn);
        });
        orgFrame.appendChild(cardTray);
        wrap.appendChild(orgFrame);

        var orgSr = el('p', 'sr-only pw-draft-status', state.tactileDraft.lastAnnounce || '');
        orgSr.setAttribute('role', 'status');
        wrap.appendChild(orgSr);

        var orgAllFilled = orgSlots.length > 0 && orgSlots.every(function (sl) { return Boolean(state.tactileDraft.assignments[sl.id]); });
        var oActs = el('div', 'pw-alert-actions');
        var oChk = el('button', 'pw-btn pw-btn-primary', 'Check Organizer');
        oChk.type = 'button';
        oChk.id = 'pw-org-check';
        oChk.disabled = !orgAllFilled;
        oChk.addEventListener('click', function () {
          var snap = Object.assign({}, state.tactileDraft.assignments);
          state.tactileDraft = { activeCardId: null, assignments: {} };
          handlePracticeChoice({ slotAssignments: snap });
        });
        var oClr = el('button', 'pw-btn pw-btn-quiet', 'Reset Slots');
        oClr.type = 'button';
        oClr.addEventListener('click', function () {
          state.tactileDraft.assignments = {};
          state.tactileDraft.activeCardId = visCards[0] ? visCards[0].id : null;
          state.tactileDraft.lastAnnounce = 'Reset all organizer slots.';
          renderStage({ keepAudio: true });
          focusStageControl('[data-org-card]');
        });
        oActs.appendChild(oChk);
        oActs.appendChild(oClr);
        wrap.appendChild(oActs);
        mountCerQuickWriteCard(wrap, it);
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
          isSlow: function () { return state.slowPace; },
          onStateChange: setAudioPlayingUi,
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
      mountCerQuickWriteCard(wrap, it);
      host.appendChild(wrap);
      mountListening(wrap, it, br);
    }

    function handlePracticeChoice(choiceIndex) {
      var it = state.activeItem;
      var br = state.branchState;
      if (!it || !br) return;
      collapseStartFold();
      var res = engine.submitBranchChoice(br, it, choiceIndex);
      if (res.phase !== 'done') {
        state.sessionStreak = 0;
        updateZenGoalAndMomentum();
        if (res.phase === 'guided') {
          br.targetedClue = res.targetedClue || '';
          br.misconceptionLabel = res.misconceptionLabel || '';
        } else if (res.phase === 'micro_lesson') {
          state.lessonStep = 0;
          state.lessonExIdx = 0;
        }
        setFeedback(res.message, '');
        renderAll();
        focusReadingHeading('pw-stage-heading');
        return;
      }
      if (res.correct) state.sessionStreak += 1;
      else state.sessionStreak = 0;
      updateZenGoalAndMomentum();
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
      var useMilestoneTone = (profile.skin === 'cards' || prevStep >= 11);
      if (progress.advanced) {
        var nextMs = getMs(progress.currentStep);
        if (progress.currentStep >= 11) profile.skin = 'cards';
        msg += ' Milestone complete! Unlocked Step ' + nextMs.step + ' (' + nextMs.name + ').';
        state.celebration = {
          kind: 'step',
          step: prevStep,
          nextStep: nextMs.step,
          title: useMilestoneTone ? ('Milestone Complete! Step ' + prevStep + ' Done') : ('Lantern Lit! Step ' + prevStep + ' Complete'),
          subtitle: 'You met your Step ' + prevStep + ' goal and unlocked Step ' + nextMs.step + ' (' + nextMs.name + ').',
        };
        playChime('step');
      } else if (progress.unlockedSecondary) {
        msg += ' Step 10 complete. Step 11 (PowerUp Bridge I) and Secondary Tracks are now unlocked.';
        state.celebration = {
          kind: 'step',
          step: prevStep,
          nextStep: 11,
          title: useMilestoneTone ? 'Milestone Complete! Core Steps Done' : 'Lantern Lit! Core Trail Complete',
          subtitle: 'You completed Step 10 and unlocked PowerUp Bridge I and Secondary Tracks.',
        };
        playChime('step');
      } else if (nextUnitsDone > prevUnitsDone) {
        state.celebration = {
          kind: 'unit',
          step: prevStep,
          nextStep: prevStep,
          title: useMilestoneTone ? ('Milestone Complete! Unit ' + nextUnitsDone + ' Done') : ('Lantern Lit! Unit ' + nextUnitsDone + ' Complete'),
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
      var nextOpts = {
        step: profile.currentStep,
        secondaryRound: remaining,
        excludeItemId: it.id,
        confidencePivot: res.outcome === 'needs_teacher_pivot',
        avoidStrand: res.outcome === 'needs_teacher_pivot' ? it.strand : '',
      };
      if (state.celebration) {
        state.pendingNextOpts = nextOpts;
        stopNarration();
        renderAll();
      } else {
        loadNextPracticeItem(nextOpts);
        focusReadingHeading('pw-stage-heading');
      }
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

    function closeBuilderSheet(restoreFocus) {
      var host = $('pw-builder-sheet');
      if (host) {
        clear(host);
        host.hidden = true;
      }
      state.activeBuilderSheet = null;
      var opener = state.builderSheetOpener;
      state.builderSheetOpener = null;
      if (restoreFocus && opener && typeof opener.focus === 'function') {
        try { opener.focus({ preventScroll: true }); } catch (_) {}
      }
    }

    function buildStandaloneSkillBuilderHtml(sheetData, learnerCode) {
      var esc = escapeHtmlText;
      var code = String(learnerCode || 'Reader');
      var answerText = (sheetData.masteryCheck && sheetData.masteryCheck.answerKey) || sheetData.answerKey || '';
      var mcItems = sheetData.masteryCheck && Array.isArray(sheetData.masteryCheck.items) && sheetData.masteryCheck.items.length
        ? sheetData.masteryCheck.items
        : null;
      var css = [
        '@page{size:letter;margin:10mm}',
        '*{box-sizing:border-box}',
        'body{margin:0;padding:12px 16px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;font-size:10pt;line-height:1.34;color:#0f172a;background:#fff}',
        'main{max-width:7.5in;margin:0 auto}',
        'h1{font-size:14pt;margin:0 0 4pt}',
        'h2{font-size:10.5pt;margin:8pt 0 3pt;color:#0f766e}',
        'p,ol,ul{margin:3pt 0}',
        'ol,ul{padding-left:16pt}',
        '.sb-meta{display:flex;flex-wrap:wrap;justify-content:space-between;gap:6pt;font-size:9.5pt;padding-bottom:4pt;border-bottom:1.5px solid #cbd5e1}',
        '.sb-goal{font-weight:700;margin:5pt 0}',
        '.sb-badge-box{border:1px solid #cbd5e1;border-left:4px solid #0f766e;border-radius:6px;padding:5pt 7pt;margin:5pt 0;background:#f8fafc}',
        '.sb-badge-box.is-stuck{border-left-color:#b45309;background:#fffbeb}',
        '.sb-badge{display:inline-block;padding:1pt 5pt;border-radius:4px;font-size:8.5pt;font-weight:800;margin-right:5pt;background:#0f766e;color:#fff}',
        '.sb-badge-box.is-stuck .sb-badge{background:#b45309;color:#fff}',
        '.sb-note{padding:4pt 6pt;border-left:3px solid #0284c7;background:#f0f9ff;border-radius:4px;font-size:9pt;margin:4pt 0}',
        '.sb-contrast{padding:4pt 6pt;border-left:3px solid #b45309;background:#fef3c7;border-radius:4px;font-size:9pt;margin:4pt 0;font-weight:600}',
        '.sb-pairs{display:grid;grid-template-columns:repeat(2,1fr);gap:5pt;margin:4pt 0}',
        '.sb-pair{border:1px solid #cbd5e1;border-radius:6px;padding:4pt 6pt;background:#f8fafc}',
        '.sb-pair-head{font-weight:700}',
        '.sb-pair-cue{font-size:8.8pt;color:#334155;margin:2pt 0 0}',
        '.sb-key{border:1.5px solid #0f766e;border-radius:6px;padding:5pt 8pt;margin:6pt 0;background:#f0fdfa}',
        '.sb-key-title{font-weight:800;color:#0f766e;margin:0 0 2pt}',
        '.sb-exit-rule{font-size:9pt;margin:3pt 0 0;color:#1e293b}',
        '.sb-clipboard{display:flex;flex-wrap:wrap;align-items:center;gap:10pt;padding:5pt 8pt;border:1px solid #94a3b8;border-radius:6px;margin:5pt 0;font-weight:700;font-size:9.5pt}',
        '.sb-scope{font-size:8.5pt;color:#475569;margin:3pt 0 0}',
        '.sb-tear{border-top:2px dashed #334155;margin:10pt 0 6pt;padding-top:3pt;text-align:center;font-size:8.5pt;font-weight:700;letter-spacing:.03em;color:#334155}',
        '.sb-strip{break-inside:avoid;page-break-inside:avoid}',
        '.sb-strip-head{font-size:9.5pt;font-weight:700;color:#1e293b;margin:0 0 4pt}',
        '.sb-words{display:grid;grid-template-columns:repeat(4,1fr);gap:4pt;margin:4pt 0}',
        '.sb-word{border:1px solid #94a3b8;border-radius:5px;padding:3pt 4pt;text-align:center;font-weight:700;font-size:9.5pt;overflow-wrap:anywhere}',
        '.sb-prac{display:grid;grid-template-columns:repeat(2,1fr);gap:4pt;list-style:none;padding:0;margin:4pt 0}',
        '.sb-prac li{border:1px solid #cbd5e1;border-radius:5px;padding:3pt 6pt;font-weight:600;font-size:9.2pt}',
        '.sb-write{border-bottom:1px solid #64748b;height:16pt;margin:4pt 0}',
        '@media print{body{padding:0}}'
      ].join('');
      var parts = [
        '<!doctype html>',
        '<html lang="en">',
        '<head>',
        '<meta charset="utf-8">',
        '<meta name="viewport" content="width=device-width,initial-scale=1">',
        '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">',
        '<meta name="referrer" content="no-referrer">',
        '<title>' + esc(sheetData.title || '1-Page Skill Builder') + '</title>',
        '<style>' + css + '</style>',
        '</head>',
        '<body>',
        '<main>',
        '<section class="sb-teacher-guide">',
        '<h1>' + esc(sheetData.title || '1-Page Skill Builder') + '</h1>',
        '<div class="sb-meta"><span>Learner: ' + esc(code) + ' &middot; Focus: ' + esc(sheetData.skillFocus || '') + '</span><span>Date: ____________ &nbsp; Led by (Initials): ______</span></div>',
        '<p class="sb-goal">' + esc(sheetData.targetPattern || '') + '</p>'
      ];
      if (sheetData.observedContrast) parts.push('<p class="sb-contrast">' + esc(sheetData.observedContrast) + '</p>');
      if (sheetData.l1TransferNote) parts.push('<p class="sb-note">' + esc(sheetData.l1TransferNote) + '</p>');
      if (sheetData.sayAloudCue) {
        parts.push('<div class="sb-badge-box"><span class="sb-badge">Say Aloud</span>' + esc(sheetData.sayAloudCue) + '</div>');
      }
      if (sheetData.warmUpHook) {
        parts.push('<h2>Warm-Up Hook &middot; 30 seconds</h2><p>' + esc(sheetData.warmUpHook) + '</p>');
      }
      if (Array.isArray(sheetData.contrastingPairs) && sheetData.contrastingPairs.length) {
        parts.push('<h2>Contrasting Pairs</h2><div class="sb-pairs">');
        sheetData.contrastingPairs.forEach(function (pair) {
          if (!pair) return;
          parts.push('<div class="sb-pair"><div class="sb-pair-head">' + esc(pair.a || '') + ' vs. ' + esc(pair.b || '') + '</div>'
            + (pair.cue ? ('<p class="sb-pair-cue">' + esc(pair.cue) + '</p>') : '') + '</div>');
        });
        parts.push('</div>');
      }
      parts.push('<h2>Model it &middot; 1 minute</h2><p>' + esc(sheetData.iDoScript || '') + '</p>');
      if (sheetData.ifStuckCue) {
        parts.push('<div class="sb-badge-box is-stuck"><span class="sb-badge">If Stuck, Say:</span>' + esc(sheetData.ifStuckCue) + '</div>');
      }
      parts.push('<h2>Try it together &middot; 2 minutes</h2><ol>');
      (sheetData.weDoPrompts || []).forEach(function (p) { parts.push('<li>' + esc(p) + '</li>'); });
      parts.push('</ol>');
      parts.push('<div class="sb-key"><p class="sb-key-title">Teacher Answer Guide</p><p>' + esc(answerText) + '</p>'
        + (sheetData.exitRule ? ('<p class="sb-exit-rule"><strong>Exit Rule:</strong> ' + esc(sheetData.exitRule) + '</p>') : '') + '</div>');
      parts.push('<div class="sb-clipboard"><span>Mastery Check:</span><span>&#9744; Independent</span><span>&#9744; Needed 1 Cue</span><span>&#9744; Revisit Tomorrow</span></div>');
      if (sheetData.scopeNote) parts.push('<p class="sb-scope">' + esc(sheetData.scopeNote) + '</p>');
      parts.push('</section>');
      parts.push('<div class="sb-tear">&#9986; Fold back or tear off &mdash; Student Practice Strip</div>');
      parts.push('<section class="sb-strip">');
      parts.push('<p class="sb-strip-head">Student Practice Strip &mdash; ' + esc(sheetData.title || '') + ' &middot; Reader: ' + esc(code) + '</p>');
      if (Array.isArray(sheetData.youDoWords) && sheetData.youDoWords.length) {
        parts.push('<div class="sb-words">');
        sheetData.youDoWords.forEach(function (w) { parts.push('<div class="sb-word">' + esc(w) + '</div>'); });
        parts.push('</div>');
      }
      if (Array.isArray(sheetData.practiceItems) && sheetData.practiceItems.length) {
        parts.push('<h2>Guided Practice Items</h2><ul class="sb-prac">');
        sheetData.practiceItems.forEach(function (pi) { parts.push('<li>' + esc(pi) + '</li>'); });
        parts.push('</ul>');
      }
      parts.push('<h2>Try it independently &middot; Mastery Check (2 minutes)</h2>');
      if (mcItems) {
        parts.push('<ol>');
        mcItems.forEach(function (mi) { if (mi && mi.prompt) parts.push('<li>' + esc(mi.prompt) + '</li>'); });
        parts.push('</ol>');
      } else {
        (sheetData.sentences || []).forEach(function (s) { parts.push('<p>' + esc(s) + '</p>'); });
      }
      parts.push('<div class="sb-write"></div><div class="sb-write"></div><div class="sb-write"></div>');
      parts.push('</section></main></body></html>');
      return parts.join('\n');
    }

    function renderSkillBuilderSheet(sheetData, openerEl) {
      var host = $('pw-builder-sheet');
      if (!host) return;
      clear(host);
      if (!sheetData) {
        closeBuilderSheet(false);
        return;
      }
      state.activeBuilderSheet = sheetData;
      state.builderSheetOpener = openerEl || (document.activeElement && document.activeElement !== document.body ? document.activeElement : null);
      host.hidden = false;
      host.setAttribute('data-print-kind', 'skill_builder');

      var guideSec = el('div', 'pw-builder-teacher-guide');
      guideSec.setAttribute('data-builder-section', 'teacher_guide');
      guideSec.appendChild(el('h2', '', sheetData.title));
      guideSec.appendChild(el('p', 'pw-builder-meta-line', 'Learner: ' + profile.learnerCode + ' · Focus: ' + sheetData.skillFocus));
      guideSec.appendChild(el('p', 'pw-builder-leader-row', 'Date: ________________    Led by (Initials): ________'));
      guideSec.appendChild(el('p', 'pw-sheet-goal', sheetData.targetPattern));
      if (sheetData.observedContrast) {
        guideSec.appendChild(el('p', 'pw-misconception-badge', sheetData.observedContrast));
      }
      if (sheetData.l1TransferNote) {
        var l1NoteBox = el('p', 'pw-builder-l1-note', sheetData.l1TransferNote);
        l1NoteBox.setAttribute('data-builder-section', 'l1');
        guideSec.appendChild(l1NoteBox);
      }

      if (sheetData.sayAloudCue) {
        var sayBox = el('div', 'pw-builder-cue-box is-say-aloud');
        sayBox.setAttribute('data-builder-section', 'say_aloud');
        sayBox.appendChild(el('span', 'pw-builder-cue-badge is-say-aloud', 'Say Aloud'));
        sayBox.appendChild(el('span', 'pw-builder-cue-text', sheetData.sayAloudCue));
        guideSec.appendChild(sayBox);
      }

      if (sheetData.warmUpHook) {
        var wuSec = el('div');
        wuSec.setAttribute('data-builder-section', 'warmup');
        wuSec.appendChild(el('h3', '', 'Warm-Up Hook · 30 seconds'));
        wuSec.appendChild(el('p', '', sheetData.warmUpHook));
        guideSec.appendChild(wuSec);
      }

      if (Array.isArray(sheetData.contrastingPairs) && sheetData.contrastingPairs.length) {
        var pairsSec = el('div');
        pairsSec.setAttribute('data-builder-section', 'pairs');
        pairsSec.appendChild(el('h3', '', 'Contrasting Pairs'));
        var pGrid = el('div', 'pw-builder-pairs');
        sheetData.contrastingPairs.forEach(function (pair) {
          if (!pair) return;
          var pCard = el('div', 'pw-builder-pair-card');
          var pHead = el('div', 'pw-builder-pair-head');
          pHead.appendChild(el('span', '', pair.a || ''));
          pHead.appendChild(el('span', 'pw-builder-pair-vs', 'vs.'));
          pHead.appendChild(el('span', '', pair.b || ''));
          pCard.appendChild(pHead);
          if (pair.cue) pCard.appendChild(el('p', 'hint', pair.cue));
          pGrid.appendChild(pCard);
        });
        pairsSec.appendChild(pGrid);
        guideSec.appendChild(pairsSec);
      }

      guideSec.appendChild(el('h3', '', 'Model it · 1 minute'));
      guideSec.appendChild(el('p', '', sheetData.iDoScript));

      if (sheetData.ifStuckCue) {
        var stuckBox = el('div', 'pw-builder-cue-box is-if-stuck');
        stuckBox.setAttribute('data-builder-section', 'if_stuck');
        stuckBox.appendChild(el('span', 'pw-builder-cue-badge is-if-stuck', 'If Stuck, Say:'));
        stuckBox.appendChild(el('span', 'pw-builder-cue-text', sheetData.ifStuckCue));
        guideSec.appendChild(stuckBox);
      }

      guideSec.appendChild(el('h3', '', 'Try it together · 2 minutes'));
      var ul = el('ol');
      (sheetData.weDoPrompts || []).forEach(function (p) { ul.appendChild(el('li', '', p)); });
      guideSec.appendChild(ul);

      var key = el('details', 'pw-check-key');
      key.open = true;
      key.appendChild(el('summary', '', 'Teacher answer guide'));
      key.appendChild(el('p', '', (sheetData.masteryCheck && sheetData.masteryCheck.answerKey) || sheetData.answerKey || ''));
      if (sheetData.exitRule) {
        var exitP = el('p', 'pw-builder-exit-rule');
        exitP.appendChild(el('strong', '', 'Exit Rule: '));
        exitP.appendChild(document.createTextNode(sheetData.exitRule));
        key.appendChild(exitP);
      }
      guideSec.appendChild(key);

      var clipRow = el('div', 'pw-builder-clipboard-row');
      clipRow.setAttribute('data-builder-section', 'clipboard');
      clipRow.appendChild(el('span', 'pw-clipboard-label', 'Mastery Check:'));
      clipRow.appendChild(el('span', 'pw-clipboard-box', '☐ Independent'));
      clipRow.appendChild(el('span', 'pw-clipboard-box', '☐ Needed 1 Cue'));
      clipRow.appendChild(el('span', 'pw-clipboard-box', '☐ Revisit Tomorrow'));
      guideSec.appendChild(clipRow);
      guideSec.appendChild(el('p', 'hint', sheetData.scopeNote));
      host.appendChild(guideSec);

      var tearLine = el('div', 'pw-builder-tear-line');
      tearLine.setAttribute('data-builder-section', 'tear_line');
      tearLine.appendChild(el('span', '', '✂ Fold back or tear off — Student Practice Strip'));
      host.appendChild(tearLine);

      var studentStrip = el('div', 'pw-builder-student-strip');
      studentStrip.setAttribute('data-builder-section', 'student_strip');
      studentStrip.appendChild(el('p', 'pw-builder-strip-head', 'Student Practice Strip — ' + sheetData.title + ' · Reader: ' + profile.learnerCode));
      if (Array.isArray(sheetData.youDoWords) && sheetData.youDoWords.length) {
        var wGrid = el('div', 'pw-word-grid');
        sheetData.youDoWords.forEach(function (w) { wGrid.appendChild(el('div', 'pw-word-cell', w)); });
        studentStrip.appendChild(wGrid);
      }
      if (Array.isArray(sheetData.practiceItems) && sheetData.practiceItems.length) {
        var pracSec = el('div');
        pracSec.setAttribute('data-builder-section', 'practice');
        pracSec.appendChild(el('h3', '', 'Guided Practice Items'));
        var pracList = el('ul', 'pw-builder-practice-grid');
        sheetData.practiceItems.forEach(function (pi) {
          pracList.appendChild(el('li', '', pi));
        });
        pracSec.appendChild(pracList);
        studentStrip.appendChild(pracSec);
      }

      var masterySec = el('div');
      masterySec.setAttribute('data-builder-section', 'mastery');
      masterySec.appendChild(el('h3', '', 'Try it independently · Mastery Check (2 minutes)'));
      var mcItems = sheetData.masteryCheck && Array.isArray(sheetData.masteryCheck.items) && sheetData.masteryCheck.items.length
        ? sheetData.masteryCheck.items
        : null;
      if (mcItems) {
        var mcOl = el('ol', 'pw-builder-mastery-list');
        mcItems.forEach(function (mi) {
          if (mi && mi.prompt) mcOl.appendChild(el('li', '', mi.prompt));
        });
        masterySec.appendChild(mcOl);
      } else {
        (sheetData.sentences || []).forEach(function (s) { masterySec.appendChild(el('p', '', s)); });
      }
      for (var i = 0; i < 3; i += 1) masterySec.appendChild(el('div', 'pw-write-line'));
      studentStrip.appendChild(masterySec);
      host.appendChild(studentStrip);

      var act = el('div', 'pw-alert-actions pw-no-print');
      var prBtn = el('button', 'pw-btn pw-btn-primary', 'Print 1-Page Skill Builder');
      prBtn.type = 'button';
      prBtn.addEventListener('click', function () { window.print(); });
      var dlBtn = el('button', 'pw-btn', 'Download Printable Skill Builder (.html)');
      dlBtn.type = 'button';
      dlBtn.id = 'pw-builder-download-html';
      dlBtn.addEventListener('click', function () {
        var htmlDoc = buildStandaloneSkillBuilderHtml(sheetData, profile.learnerCode);
        var fname = 'skill-builder-step-' + (sheetData.step || profile.currentStep || 1) + '-' + safeFileStem(profile.learnerCode) + '.html';
        var started = downloadBlob(fname, htmlDoc, 'text/html;charset=utf-8');
        if ($('pw-export-status')) {
          $('pw-export-status').textContent = started
            ? ('Downloaded printable Skill Builder (' + fname + ').')
            : 'Skill Builder download did not start. Please try again.';
        }
      });
      var closeBtn = el('button', 'pw-btn pw-btn-quiet', 'Hide Skill Builder preview');
      closeBtn.type = 'button';
      closeBtn.addEventListener('click', function () { closeBuilderSheet(true); });
      act.appendChild(prBtn);
      act.appendChild(dlBtn);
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
        if (check.note) body.appendChild(el('div', 'pw-check-note', 'Note: ' + check.note));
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
        var plan = engine.buildSkillBuilderSheet(al, { homeLanguage: profile.homeLanguage, l1Module: l1Phonology });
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
        if (al.misconceptionNote || al.misconceptionLabel) {
          var mcEl = el('p', 'pw-misconception-badge', al.misconceptionNote || al.misconceptionLabel);
          mcEl.setAttribute('data-misconception-note', al.misconceptionCode || 'contrast');
          card.appendChild(mcEl);
        }
        if (al.l1TransferNote) {
          var l1b = el('p', 'pw-l1-badge', 'Optional listening comparison · ' + al.l1TransferNote);
          l1b.setAttribute('data-l1-alert-note', al.l1Language || 'l1');
          card.appendChild(l1b);
        }
        var actions = el('div', 'pw-alert-actions');
        var sbBtn = el('button', 'pw-btn pw-btn-primary', 'Preview 5-minute lesson');
        sbBtn.type = 'button';
        sbBtn.addEventListener('click', function () {
          renderSkillBuilderSheet(plan, sbBtn);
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

        var recheckLbl = el('label', '', 'Recheck in');
        var recheckSel = el('select');
        recheckSel.setAttribute('data-lesson-recheck-days', '');
        [
          [1, '1 day (tomorrow)'],
          [2, '2 days'],
          [3, '3 days'],
          [5, '5 days'],
          [7, '7 days'],
        ].forEach(function (pair) {
          var rOpt = el('option', '', pair[1]);
          rOpt.value = String(pair[0]);
          if (pair[0] === 1) rOpt.selected = true;
          recheckSel.appendChild(rOpt);
        });
        recheckLbl.appendChild(recheckSel);
        finish.appendChild(recheckLbl);

        var noteLbl = el('label', '', 'Optional 1-line note');
        var noteInput = document.createElement('input');
        noteInput.type = 'text';
        noteInput.maxLength = 160;
        noteInput.className = 'pw-lesson-note-input';
        noteInput.setAttribute('data-lesson-note', '');
        noteInput.placeholder = 'Optional 1-line confer note...';
        noteLbl.appendChild(noteInput);
        finish.appendChild(noteLbl);

        var doneBtn = el('button', 'pw-btn', 'Record lesson & recheck tomorrow');
        doneBtn.type = 'button';
        doneBtn.disabled = true;
        recheckSel.addEventListener('change', function () {
          var dVal = Number(recheckSel.value) || 1;
          doneBtn.textContent = dVal === 1 ? 'Record lesson & recheck tomorrow' : ('Record lesson & recheck in ' + dVal + ' days');
        });
        choice.addEventListener('change', function () { doneBtn.disabled = !choice.value; });
        doneBtn.addEventListener('click', function () {
          var daysVal = Number(recheckSel.value) || 1;
          if (!engine.recordTeacherCheck(profile, al.id, {
            observation: choice.value,
            note: noteInput.value.trim(),
            recheckDays: daysVal,
          })) return;
          setFeedback(daysVal === 1
            ? 'Lesson recorded. The next practice day will include a recheck.'
            : ('Lesson recorded. A recheck is scheduled in ' + daysVal + ' days.'), 'good');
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

      // Collapsible 30-second ad-hoc confer check logger
      if (typeof engine.recordAdHocTeacherCheck === 'function') {
        var adhocFold = el('details', 'pw-adhoc-check-fold');
        adhocFold.id = 'pw-adhoc-check-fold';
        adhocFold.appendChild(el('summary', '', 'Log a 30-second confer check'));
        var adhocGrid = el('div', 'pw-adhoc-grid');

        var ahStepLbl = el('label', '', 'Step');
        var ahStepSel = el('select');
        ahStepSel.id = 'pw-adhoc-step';
        allMilestones.forEach(function (ms) {
          var o = el('option', '', 'Step ' + ms.step + ' — ' + ms.name);
          o.value = String(ms.step);
          if (ms.step === profile.currentStep) o.selected = true;
          ahStepSel.appendChild(o);
        });
        ahStepLbl.appendChild(ahStepSel);
        adhocGrid.appendChild(ahStepLbl);

        var ahStrandLbl = el('label', '', 'Strand');
        var ahStrandSel = el('select');
        ahStrandSel.id = 'pw-adhoc-strand';
        (bank.STRANDS || []).forEach(function (st) {
          var o = el('option', '', st.label);
          o.value = st.id;
          ahStrandSel.appendChild(o);
        });
        ahStrandLbl.appendChild(ahStrandSel);
        adhocGrid.appendChild(ahStrandLbl);

        var ahSkillLbl = el('label', '', 'Skill / focus');
        var ahSkillInp = document.createElement('input');
        ahSkillInp.type = 'text';
        ahSkillInp.id = 'pw-adhoc-skill';
        ahSkillInp.maxLength = 80;
        ahSkillInp.className = 'pw-lesson-note-input';
        ahSkillInp.placeholder = 'e.g. Silent-e contrast or main idea';
        ahSkillLbl.appendChild(ahSkillInp);
        adhocGrid.appendChild(ahSkillLbl);

        var ahObsLbl = el('label', '', 'Observation');
        var ahObsSel = el('select');
        ahObsSel.id = 'pw-adhoc-observation';
        Object.keys(observationLabels).forEach(function (val) {
          var o = el('option', '', observationLabels[val]);
          o.value = val;
          ahObsSel.appendChild(o);
        });
        ahObsLbl.appendChild(ahObsSel);
        adhocGrid.appendChild(ahObsLbl);

        var ahRecheckLbl = el('label', '', 'Recheck in');
        var ahRecheckSel = el('select');
        ahRecheckSel.id = 'pw-adhoc-recheck-days';
        [
          [1, '1 day (tomorrow)'],
          [2, '2 days'],
          [3, '3 days'],
          [5, '5 days'],
          [7, '7 days'],
        ].forEach(function (pair) {
          var o = el('option', '', pair[1]);
          o.value = String(pair[0]);
          if (pair[0] === 1) o.selected = true;
          ahRecheckSel.appendChild(o);
        });
        ahRecheckLbl.appendChild(ahRecheckSel);
        adhocGrid.appendChild(ahRecheckLbl);

        var ahNoteLbl = el('label', '', 'Optional 1-line note');
        var ahNoteInp = document.createElement('input');
        ahNoteInp.type = 'text';
        ahNoteInp.id = 'pw-adhoc-note';
        ahNoteInp.maxLength = 160;
        ahNoteInp.className = 'pw-lesson-note-input';
        ahNoteInp.placeholder = 'Optional 1-line confer note...';
        ahNoteLbl.appendChild(ahNoteInp);
        adhocGrid.appendChild(ahNoteLbl);

        adhocFold.appendChild(adhocGrid);
        var ahActs = el('div', 'pw-alert-actions');
        var ahSaveBtn = el('button', 'pw-btn pw-btn-primary', 'Save 30-second confer check');
        ahSaveBtn.type = 'button';
        ahSaveBtn.id = 'pw-adhoc-submit';
        ahSaveBtn.addEventListener('click', function () {
          var chosenStep = Number(ahStepSel.value) || profile.currentStep;
          var skillTxt = ahSkillInp.value.trim();
          var slug = skillTxt.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 64);
          var daysVal = Number(ahRecheckSel.value) || 1;
          var savedCheck = engine.recordAdHocTeacherCheck(profile, {
            step: chosenStep,
            strand: ahStrandSel.value,
            skillCode: slug || ('confer_' + ahStrandSel.value),
            skillName: skillTxt || (getMs(chosenStep) ? getMs(chosenStep).name : ('Step ' + chosenStep)),
            observation: ahObsSel.value,
            note: ahNoteInp.value.trim(),
            recheckDays: daysVal,
          });
          if (!savedCheck) return;
          persistIfEnabled();
          setFeedback('Logged 30-second confer check for Step ' + savedCheck.step + ' (' + savedCheck.skillName + ').', 'good');
          renderTeacherAlerts();
          renderMap();
        });
        ahActs.appendChild(ahSaveBtn);
        adhocFold.appendChild(ahActs);
        host.appendChild(adhocFold);
      }

      if (typeof engine.buildRtiLogRows === 'function') {
        var rtiBar = el('div', 'pw-alert-actions pw-rti-export-bar');
        var rtiHtmlBtn = el('button', 'pw-btn', 'Download RTI Intervention Log (.html)');
        rtiHtmlBtn.type = 'button';
        rtiHtmlBtn.id = 'pw-export-rti-html';
        rtiHtmlBtn.addEventListener('click', function () {
          var rows = engine.buildRtiLogRows(profile);
          var trHtml = rows.length
            ? rows.map(function (r) {
              return '<tr>'
                + '<td>' + escapeHtmlText(r.date) + '</td>'
                + '<td>' + escapeHtmlText(r.domain) + '</td>'
                + '<td>Step ' + escapeHtmlText(r.step) + '</td>'
                + '<td>' + escapeHtmlText(r.skillName) + '</td>'
                + '<td>' + escapeHtmlText(observationLabels[r.observation] || r.observation) + '</td>'
                + '<td>' + escapeHtmlText(r.note) + '</td>'
                + '<td>' + escapeHtmlText(r.nextRecheckDate) + '</td>'
                + '<td>' + escapeHtmlText(r.status) + '</td>'
                + '</tr>';
            }).join('\n')
            : '<tr><td colspan="8">No teacher check-ins or alerts logged yet.</td></tr>';
          var docHtml = [
            '<!doctype html>',
            '<html lang="en">',
            '<head>',
            '<meta charset="utf-8">',
            '<meta name="viewport" content="width=device-width,initial-scale=1">',
            '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">',
            '<meta name="referrer" content="no-referrer">',
            '<title>RTI Intervention Log — ' + escapeHtmlText(profile.learnerCode) + '</title>',
            '<style>body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;margin:1.5rem;color:#1e293b;line-height:1.45}h1{margin:0 0 .25rem;font-size:1.35rem}p{margin:.25rem 0 .9rem;color:#475569;font-size:.92rem}table{width:100%;border-collapse:collapse;font-size:.9rem}th,td{border:1px solid #cbd5e1;padding:.45rem .55rem;text-align:left;vertical-align:top}th{background:#f1f5f9;font-weight:700}@media print{body{margin:.5in}}</style>',
            '</head>',
            '<body>',
            '<h1>RTI Intervention Log — ' + escapeHtmlText(profile.learnerCode) + '</h1>',
            '<p>Current Step: Step ' + escapeHtmlText(profile.currentStep) + ' · Exported: ' + escapeHtmlText(new Date().toISOString().slice(0, 10)) + ' · Informal reading practice log (no account, runs locally).</p>',
            '<table><thead><tr><th>Date</th><th>Domain</th><th>Step</th><th>Skill</th><th>Observation</th><th>Note</th><th>Next Recheck</th><th>Status</th></tr></thead><tbody>',
            trHtml,
            '</tbody></table>',
            '</body></html>',
          ].join('\n');
          var fname = 'rti-intervention-log-' + safeFileStem(profile.learnerCode) + '.html';
          var ok = downloadBlob(fname, docHtml, 'text/html;charset=utf-8');
          if ($('pw-export-status')) {
            $('pw-export-status').textContent = ok
              ? ('Downloaded RTI Intervention Log (' + fname + ', ' + rows.length + ' ' + (rows.length === 1 ? 'entry' : 'entries') + ').')
              : 'The RTI log download did not start. Try again.';
          }
        });

        var rtiCsvBtn = el('button', 'pw-btn', 'Export RTI Log (.csv)');
        rtiCsvBtn.type = 'button';
        rtiCsvBtn.id = 'pw-export-rti-csv';
        rtiCsvBtn.addEventListener('click', function () {
          var rows = engine.buildRtiLogRows(profile);
          var header = ['date', 'learner', 'domain', 'step', 'skill_name', 'observation', 'note', 'next_recheck_date', 'status'];
          var lines = [header.join(',')];
          rows.forEach(function (r) {
            lines.push([
              r.date, profile.learnerCode, r.domain, r.step, r.skillName,
              r.observation, r.note, r.nextRecheckDate, r.status,
            ].map(csvEscapeCell).join(','));
          });
          var fname = 'rti-intervention-log-' + safeFileStem(profile.learnerCode) + '.csv';
          var ok = downloadBlob(fname, lines.join('\n') + '\n', 'text/csv;charset=utf-8');
          if ($('pw-export-status')) {
            $('pw-export-status').textContent = ok
              ? ('Exported RTI Log CSV (' + fname + ', ' + rows.length + ' ' + (rows.length === 1 ? 'entry' : 'entries') + ').')
              : 'The RTI CSV download did not start. Try again.';
          }
        });
        rtiBar.appendChild(rtiHtmlBtn);
        rtiBar.appendChild(rtiCsvBtn);
        host.appendChild(rtiBar);
      }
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
          if (/^[\s\u00A0\uFEFF]*(?:[=+@|\t\r]|-(?!\d+(?:\.\d+)?$))/.test(s)) s = "'" + s;
          return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
        }).join(','));
      });
      return { text: lines.join('\n') + '\n', resultObj: resultObj };
    }

    function renderDomainMismatchPrompt(targetEl, rawText, sourceName, msg) {
      if (!targetEl) return;
      clear(targetEl);
      targetEl.hidden = false;
      targetEl.appendChild(document.createTextNode(msg || 'This is a Guided Math Pathway backpack. Open Guided Math Pathway to resume it.'));
      var mathLink = el('a', 'pw-btn pw-btn-primary pw-inline-handoff-link', 'Open Guided Math Pathway');
      mathLink.href = 'packets-math-pathway.html';
      mathLink.setAttribute('data-domain-mismatch-link', 'math');
      mathLink.addEventListener('click', function (ev) {
        var handoffApi = root.AlloPacketHandoff;
        if (!handoffApi || typeof handoffApi.redirect !== 'function' || !rawText) return;
        try {
          var bytes = typeof TextEncoder === 'function'
            ? new TextEncoder().encode(String(rawText)).buffer
            : null;
          if (!bytes) return;
          ev.preventDefault();
          Promise.resolve(handoffApi.redirect({
            name: String(sourceName || 'math-pathway-backpack.json').slice(0, 160),
            bytes: bytes,
          }, 'packets-math-pathway.html', '#import-backpack')).catch(function () {
            if (window.location) window.location.href = 'packets-math-pathway.html';
          });
        } catch (_) {}
      });
      targetEl.appendChild(document.createTextNode(' '));
      targetEl.appendChild(mathLink);
    }

    function applyImportedBackpackRaw(raw, sourceName) {
      var status = $('pw-import-status');
      var bp = engine.importBackpack(raw);
      if (bp && bp.ok) {
        if (!changeReader(bp.profile.learnerCode, bp.profile)) {
          if (status) status.textContent = 'This backpack belongs to another reader. Open it with the matching code.';
          return { handled: true, ok: false };
        }
        collapseStartFold();
        state.showWelcomeGate = false;
        state.autoRead = Boolean(profile.autoRead);
        state.slowPace = Boolean(profile.slowPace);
        state.naturalVoice = Boolean(profile.naturalVoice);
        if ($('pw-learner-code')) $('pw-learner-code').value = profile.learnerCode;
        populateStepSelect();
        persistIfEnabled();
        var loadedMsg = 'Loaded backpack for ' + profile.learnerCode + ' (Step ' + profile.currentStep + ').';
        if (status) status.textContent = loadedMsg;
        setFeedback('Welcome back, ' + profile.learnerCode + ' — picked up at Step ' + profile.currentStep + '.', 'good');
        loadNextPracticeItem({ step: profile.currentStep });
        return { handled: true, ok: true };
      }
      if (bp && bp.domainMismatch === 'math') {
        var mismatchMsg = bp.error || 'That is a Guided Math Pathway backpack. Open Guided Math Pathway to resume it.';
        renderDomainMismatchPrompt(status, raw, sourceName, mismatchMsg);
        var fb = $('pw-feedback');
        if (fb) {
          fb.className = 'pw-feedback is-pivot';
          renderDomainMismatchPrompt(fb, raw, sourceName, mismatchMsg);
        }
        return { handled: true, ok: false, domainMismatch: 'math' };
      }
      return { handled: false, ok: false, error: bp && bp.error };
    }

    function decodeHandoffBytes(bytes) {
      if (typeof bytes === 'string') return bytes;
      if (!bytes) return '';
      try {
        var view = null;
        if (bytes.buffer && typeof bytes.byteLength === 'number' && typeof bytes.byteOffset === 'number') {
          view = new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength);
        } else if (typeof bytes.byteLength === 'number') {
          view = new Uint8Array(bytes);
        }
        if (!view) return '';
        if (typeof TextDecoder === 'function') return new TextDecoder('utf-8').decode(view);
        var out = '';
        for (var i = 0; i < view.length; i += 1) out += String.fromCharCode(view[i]);
        return out;
      } catch (_) {
        return '';
      }
    }

    function clearImportBackpackHash() {
      if (typeof window === 'undefined' || !window.location) return;
      var rawH = String(window.location.hash || '');
      if (!/(?:^#|&)import-backpack(?:=|&|$)/i.test(rawH)) return;
      var parts = rawH.replace(/^#/, '').split('&').filter(function (seg) {
        return seg && !/^import-backpack(?:=|$)/i.test(seg);
      });
      var nextUrl = window.location.pathname + window.location.search + (parts.length ? ('#' + parts.join('&')) : '');
      if (window.history && typeof window.history.replaceState === 'function') {
        try { window.history.replaceState(null, '', nextUrl); } catch (_) {}
      }
    }

    function consumeBackpackHandoff() {
      var rawH = (typeof window !== 'undefined' && window.location && window.location.hash) ? String(window.location.hash) : '';
      if (!/(?:^#|&)import-backpack(?:=|&|$)/i.test(rawH)) return;
      clearImportBackpackHash();
      var handoffApi = root.AlloPacketHandoff;
      var status = $('pw-import-status');
      if (!handoffApi || typeof handoffApi.take !== 'function') {
        var noApiMsg = 'Could not read the handed-off backpack. Choose your backpack file in Import below.';
        if (status) status.textContent = noApiMsg;
        setFeedback(noApiMsg, '');
        return;
      }
      var owner = profile;
      Promise.resolve(handoffApi.take()).then(function (file) {
        if (owner !== profile) return;
        if (!file || !file.bytes) {
          var emptyMsg = 'No waiting backpack file was found. Choose your saved backpack in Import below.';
          if (status) status.textContent = emptyMsg;
          setFeedback(emptyMsg, '');
          return;
        }
        var text = decodeHandoffBytes(file.bytes);
        var res = applyImportedBackpackRaw(text, file.name);
        if (!res.handled) {
          var errMsg = res.error || 'That handed-off file is not a Guided Reading Pathway backpack.';
          if (status) status.textContent = errMsg;
          setFeedback(errMsg, 'pivot');
        }
      }).catch(function () {
        var failMsg = 'Could not open the handed-off backpack. Choose your saved backpack file in Import below.';
        if (status) status.textContent = failMsg;
        setFeedback(failMsg, '');
      });
    }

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
        function tryImportOfflineSession(sess) {
          if (!sess || typeof engine.importOfflineResult !== 'function') return false;
          var sessMeasure = String(sess.measure || (sess.packet && sess.packet.measure) || '').toLowerCase();
          var hasPathwayItems = Array.isArray(sess.items) && sess.items.some(function (it) {
            return it && /^pathway_/.test(String(it.activity || '').toLowerCase());
          });
          if (sessMeasure !== 'guided_pathway' && !hasPathwayItems) return false;
          if (sess.learner) {
            if (!changeReader(String(sess.learner).trim().slice(0, 40))) {
              if (status) status.textContent = 'This offline result belongs to another reader.';
              return true;
            }
            if ($('pw-learner-code')) $('pw-learner-code').value = profile.learnerCode;
          }
          var impRes = engine.importOfflineResult(profile, sess);
          if (!impRes || !impRes.ok) return false;
          collapseStartFold();
          state.showWelcomeGate = false;
          state.celebration = null;
          state.pendingNextOpts = null;
          if (!state.audioFirstUserSet) state.audioFirstK1 = profile.currentStep <= 2;
          populateStepSelect();
          persistIfEnabled();
          var impMsg = impRes.duplicate
            ? ('Offline Guided Pathway result was already imported for ' + profile.learnerCode + ' (Step ' + profile.currentStep + ').')
            : ('Imported offline Guided Pathway results for ' + profile.learnerCode + ' (' + impRes.addedCount + ' items merged · Step ' + profile.currentStep + ').');
          if (status) status.textContent = impMsg;
          setFeedback(impMsg, 'good');
          loadNextPracticeItem({ step: profile.currentStep });
          return true;
        }
        // 1. Check if it is a Pathway Backpack JSON (including Math domain mismatch!)
        var bpRes = applyImportedBackpackRaw(raw, file.name);
        if (bpRes.handled) return;
        // 2. Otherwise parse via packets_results_reader.js (CAT, Sound Check, Secondary Placement, or Offline Guided Pathway result)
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
                collapseStartFold();
                state.showWelcomeGate = false;
                engine.applyPlacement(profile, placed);
                populateStepSelect();
                persistIfEnabled();
                if (status) status.textContent = placed.reason;
                setFeedback(placed.reason, 'good');
                loadNextPracticeItem({ step: profile.currentStep });
                if (placed.secondaryStrands && !state.zenMode) focusReadingHeading('pw-secondary-heading');
                return;
              }
              if (tryImportOfflineSession(sessions[i])) return;
            }
            var rawFallback = safeJsonParse(raw);
            if (rawFallback && tryImportOfflineSession(rawFallback)) return;
            if (status) status.textContent = 'Could not find a Pathway Backpack, offline Pathway result, CAT, Sound Check, or Placement result in that file.';
          }).catch(function () {
            var rawFallback = safeJsonParse(raw);
            if (rawFallback && tryImportOfflineSession(rawFallback)) return;
            if (status) status.textContent = 'Could not read that saved file.';
          });
          return;
        }
        var rawDirect = safeJsonParse(raw);
        if (rawDirect && tryImportOfflineSession(rawDirect)) return;
        if (status) status.textContent = 'Could not find a Pathway Backpack, offline Pathway result, CAT, Sound Check, or Placement result in that file.';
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

    function renderPrintableCertificate(cert, openerEl) {
      var host = $('pw-builder-sheet');
      if (!host || !cert) return;
      clear(host);
      state.builderSheetOpener = openerEl || (document.activeElement && document.activeElement !== document.body ? document.activeElement : null);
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
      hd.addEventListener('click', function () { closeBuilderSheet(true); });
      actions.appendChild(pr);
      actions.appendChild(hd);
      host.appendChild(actions);
    }

    function renderPrintableFamilyNote(note, openerEl) {
      var host = $('pw-builder-sheet');
      if (!host || !note) return;
      clear(host);
      state.builderSheetOpener = openerEl || (document.activeElement && document.activeElement !== document.body ? document.activeElement : null);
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
      hd.addEventListener('click', function () { closeBuilderSheet(true); });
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

    function renderPrintableMiniBook(book, openerEl) {
      var host = $('pw-builder-sheet');
      if (!host || !book || !miniBooksApi) return;
      clear(host);
      state.builderSheetOpener = openerEl || (document.activeElement && document.activeElement !== document.body ? document.activeElement : null);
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
      hd.addEventListener('click', function () { closeBuilderSheet(true); });
      actions.appendChild(pr);
      actions.appendChild(hd);
      host.appendChild(actions);
    }

    function renderSoundWallDrawer() {
      var host = $('pw-soundwall-drawer');
      var swApi = soundWallApi || root.AlloReadingPathwaySoundWall || root.AlloPathwaySoundWall;
      if (!host || !swApi) return;
      clear(host);
      var toggleBtn = $('pw-open-soundwall');
      var zenSwBtn = $('pw-zen-soundwall');
      if (toggleBtn) toggleBtn.setAttribute('aria-expanded', state.soundWallOpen ? 'true' : 'false');
      if (zenSwBtn) zenSwBtn.setAttribute('aria-expanded', state.soundWallOpen ? 'true' : 'false');
      if (!state.soundWallOpen) {
        host.hidden = true;
        return;
      }
      host.hidden = false;
      function closeSoundWallAndRestoreFocus(preferQuestion) {
        var opener = state.soundWallOpener;
        state.soundWallOpen = false;
        state.soundWallFocusId = '';
        state.soundWallOpener = null;
        renderSoundWallDrawer();
        var retTarget = opener
          || (preferQuestion ? $('pw-stage-heading') : null)
          || (state.zenMode ? ($('pw-zen-tools') && $('pw-zen-tools').querySelector('summary')) : $('pw-open-soundwall'));
        if (retTarget && typeof retTarget.focus === 'function') {
          try { retTarget.focus({ preventScroll: true }); } catch (_) {}
        }
      }
      var topRow = el('div', 'pw-sw-top-row');
      var swTitle = el('h2', '', state.zenMode ? 'Sound Wall (34 Sounds)' : 'Science-of-Reading Sound Wall (34 Articulation Cards)');
      swTitle.id = 'pw-soundwall-heading';
      swTitle.tabIndex = -1;
      topRow.appendChild(swTitle);
      var swHeaderActs = el('div', 'pw-sw-header-actions');
      if (state.soundWallOpener || state.activeItem) {
        var backQBtn = el('button', 'pw-btn pw-btn-primary', 'Back to question');
        backQBtn.type = 'button';
        backQBtn.id = 'pw-soundwall-back';
        backQBtn.addEventListener('click', function () { closeSoundWallAndRestoreFocus(true); });
        swHeaderActs.appendChild(backQBtn);
      }
      var closeSw = el('button', 'pw-btn pw-btn-quiet', 'Hide Sound Wall');
      closeSw.type = 'button';
      closeSw.id = 'pw-close-soundwall';
      closeSw.addEventListener('click', function () { closeSoundWallAndRestoreFocus(false); });
      swHeaderActs.appendChild(closeSw);
      topRow.appendChild(swHeaderActs);
      host.appendChild(topRow);
      host.appendChild(el('p', 'hint', state.zenMode
        ? 'Tap any sound card to hear the sound and see how your mouth makes it.'
        : 'Organized by how the mouth and voice form each sound. Tap any card to hear the isolated phoneme and review mouth placement and spelling choices.'));

      var tabs = el('div', 'pw-sw-tabs');
      var filterDefs = [{ id: 'all', label: 'All 34 Sounds' }].concat(swApi.ARTICULATION_GROUPS.map(function (g) {
        return { id: g.id, label: (state.zenMode && g.friendlyLabel) ? g.friendlyLabel : g.label };
      }));
      var lang = String(profile.homeLanguage || 'en').trim().toLowerCase().split(/[-_]/)[0] || 'en';
      var l1Mod = root.AlloPathwayL1 || l1Phonology || root.AlloPacketL1Phonology || null;
      var l1MatchedCards = lang !== 'en' ? swApi.getCardsForL1(lang, l1Mod) : [];
      var l1WatchIdSet = Object.create(null);
      l1MatchedCards.forEach(function (c) { if (c && c.id) l1WatchIdSet[c.id] = true; });
      if (state.soundWallGroup === 'l1_watch' && (lang === 'en' || l1MatchedCards.length === 0)) {
        state.soundWallGroup = 'all';
      }
      if (lang !== 'en' && l1MatchedCards.length > 0) {
        filterDefs.splice(1, 0, {
          id: 'l1_watch',
          label: 'Home-Language Watch (' + lang.toUpperCase() + ' · ' + l1MatchedCards.length + ')',
        });
      }
      filterDefs.forEach(function (fd) {
        var b = el('button', 'pw-btn ' + (state.soundWallGroup === fd.id ? 'pw-btn-primary' : 'pw-btn-quiet'), fd.label);
        b.type = 'button';
        b.setAttribute('data-sw-filter', fd.id);
        b.setAttribute('aria-pressed', state.soundWallGroup === fd.id ? 'true' : 'false');
        b.addEventListener('click', function () {
          state.soundWallGroup = fd.id;
          renderSoundWallDrawer();
          var activeTab = host.querySelector('[data-sw-filter="' + fd.id + '"]');
          if (activeTab && typeof activeTab.focus === 'function') {
            try { activeTab.focus({ preventScroll: true }); } catch (_) {}
          }
        });
        tabs.appendChild(b);
      });
      host.appendChild(tabs);

      if (lang !== 'en' && l1MatchedCards.length === 0) {
        host.appendChild(el(
          'p',
          'hint pw-sw-l1-empty',
          'No mapped home-language sound contrasts for ' + lang.toUpperCase() + ' yet — showing all articulation groups.'
        ));
      }

      var activeGroupObj = null;
      if (Array.isArray(swApi.ARTICULATION_GROUPS)) {
        for (var gi = 0; gi < swApi.ARTICULATION_GROUPS.length; gi += 1) {
          if (swApi.ARTICULATION_GROUPS[gi] && swApi.ARTICULATION_GROUPS[gi].id === state.soundWallGroup) {
            activeGroupObj = swApi.ARTICULATION_GROUPS[gi];
            break;
          }
        }
      }
      if (activeGroupObj && activeGroupObj.cue) {
        var groupCueEl = el('div', 'pw-sw-group-cue');
        groupCueEl.setAttribute('role', 'note');
        var cueHeading = (state.zenMode && activeGroupObj.friendlyLabel) ? activeGroupObj.friendlyLabel : activeGroupObj.label;
        groupCueEl.appendChild(el('strong', '', cueHeading + ': '));
        groupCueEl.appendChild(document.createTextNode(activeGroupObj.cue));
        host.appendChild(groupCueEl);
      }

      var cards = state.soundWallGroup === 'l1_watch'
        ? l1MatchedCards
        : swApi.getCardsByGroup(state.soundWallGroup);
      var grid = el('div', 'pw-sw-grid');
      cards.forEach(function (card) {
        var isL1 = lang !== 'en' && (Boolean(l1WatchIdSet[card.id]) || (Array.isArray(card.l1Watch) && card.l1Watch.indexOf(lang) >= 0));
        var isFocused = Boolean(state.soundWallFocusId && card.id === state.soundWallFocusId);
        var cardEl = el('div', 'pw-sw-card' + (isL1 ? ' is-l1-watch' : '') + (isFocused ? ' is-focused-sound' : ''));
        cardEl.setAttribute('data-sw-card', card.id);
        var playCardPhoneme = function () {
          markUserActive();
          clearSpeakingHighlights();
          cardEl.classList.add('is-speaking');
          playPhonemeClip(card.phonemeKey, card.anchor, clearSpeakingHighlights);
        };
        cardEl.addEventListener('click', function (ev) {
          if (ev.target && typeof ev.target.closest === 'function' && ev.target.closest('button')) return;
          playCardPhoneme();
        });
        var head = el('div', 'pw-sw-head');
        head.appendChild(el('span', 'pw-sw-symbol', card.symbol));
        head.appendChild(el('span', 'pw-sw-voice' + (card.voiced ? '' : ' is-unvoiced'), card.voiced ? 'Voice ON' : 'Voice OFF'));
        cardEl.appendChild(head);
        var svg = swApi.buildArticulationSvg(document, card);
        if (svg) cardEl.appendChild(svg);
        cardEl.appendChild(el('span', 'pw-sw-meta', 'Anchor: ' + card.anchor));
        cardEl.appendChild(el('span', 'pw-sw-spell', 'Spellings: ' + card.spellings.join(', ')));
        cardEl.appendChild(el('span', 'hint', card.mouthCue));
        if (isL1) {
          cardEl.appendChild(el('span', 'pw-sw-l1-tag', 'L1 Contrast (' + lang.toUpperCase() + ')'));
        }
        function makeSwAudioBtn(visibleLabel, ariaLabel, attrName, onClick) {
          var btn = el('button', 'pw-btn pw-btn-quiet pw-btn-listen');
          btn.type = 'button';
          btn.setAttribute(attrName, card.id);
          btn.setAttribute('aria-label', ariaLabel);
          var ic = el('span', '', '🔊 ');
          ic.setAttribute('aria-hidden', 'true');
          btn.appendChild(ic);
          btn.appendChild(document.createTextNode(visibleLabel));
          btn.addEventListener('click', onClick);
          return btn;
        }
        var swActs = el('div', 'pw-audio-row pw-sw-actions');
        var soundBtn = makeSwAudioBtn(
          'Sound',
          'Hear sound ' + card.symbol + ' as in ' + card.anchor,
          'data-sw-phoneme',
          playCardPhoneme
        );
        var wordBtn = makeSwAudioBtn(
          'Word',
          'Hear word ' + card.anchor,
          'data-sw-word',
          function () {
            markUserActive();
            clearSpeakingHighlights();
            cardEl.classList.add('is-speaking');
            playWordClip(card.anchor, '', clearSpeakingHighlights);
          }
        );
        var cueBtn = makeSwAudioBtn(
          'Mouth cue',
          'Hear mouth cue for ' + card.symbol,
          'data-sw-cue',
          function () {
            markUserActive();
            clearSpeakingHighlights();
            cardEl.classList.add('is-speaking');
            playPathwayRecordedLine('dictation_soundwall', 'sw:' + card.id, function () {
              speakText(card.mouthCue, clearSpeakingHighlights, clearSpeakingHighlights);
            }, clearSpeakingHighlights);
          }
        );
        swActs.appendChild(soundBtn);
        swActs.appendChild(wordBtn);
        swActs.appendChild(cueBtn);
        cardEl.appendChild(swActs);
        grid.appendChild(cardEl);
      });
      host.appendChild(grid);
    }

    function buildGoalRingSvg(pct) {
      var ns = 'http://www.w3.org/2000/svg';
      var clamped = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
      var r = 34;
      var circ = 2 * Math.PI * r;
      var offset = circ * (1 - clamped / 100);
      var svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('viewBox', '0 0 84 84');
      svg.setAttribute('width', '84');
      svg.setAttribute('height', '84');
      svg.setAttribute('class', 'pw-goal-ring-svg');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('focusable', 'false');

      var track = document.createElementNS(ns, 'circle');
      track.setAttribute('class', 'pw-goal-ring-track');
      track.setAttribute('cx', '42');
      track.setAttribute('cy', '42');
      track.setAttribute('r', String(r));
      track.setAttribute('fill', 'none');
      track.setAttribute('stroke-width', '8');
      svg.appendChild(track);

      var fill = document.createElementNS(ns, 'circle');
      fill.setAttribute('class', 'pw-goal-ring-fill');
      fill.setAttribute('cx', '42');
      fill.setAttribute('cy', '42');
      fill.setAttribute('r', String(r));
      fill.setAttribute('fill', 'none');
      fill.setAttribute('stroke-width', '8');
      fill.setAttribute('stroke-linecap', 'round');
      fill.setAttribute('stroke-dasharray', circ.toFixed(2));
      fill.setAttribute('stroke-dashoffset', offset.toFixed(2));
      fill.setAttribute('transform', 'rotate(-90 42 42)');
      svg.appendChild(fill);

      var pctText = document.createElementNS(ns, 'text');
      pctText.setAttribute('x', '42');
      pctText.setAttribute('y', '47');
      pctText.setAttribute('text-anchor', 'middle');
      pctText.setAttribute('class', 'pw-goal-ring-pct');
      pctText.textContent = clamped + '%';
      svg.appendChild(pctText);
      return svg;
    }

    function renderProgressDrawer() {
      var host = $('pw-progress-drawer');
      var openBtn = $('pw-zen-progress');
      var goalPillBtn = $('pw-zen-goal-pill');
      if (openBtn) openBtn.setAttribute('aria-expanded', state.progressDrawerOpen ? 'true' : 'false');
      if (goalPillBtn) goalPillBtn.setAttribute('aria-expanded', state.progressDrawerOpen ? 'true' : 'false');
      if (!host) return;
      clear(host);
      if (!state.progressDrawerOpen) {
        host.hidden = true;
        return;
      }
      host.hidden = false;
      var curStep = stageStep();
      var upperCopy = isUpperBand();
      var isPowerUpStep = curStep >= 11;
      host.setAttribute('aria-label', upperCopy ? 'My Progress and Milestones' : 'My Trail and Badges');

      var topRow = el('div', 'pw-progress-head');
      var titleEl = el('h2', '', upperCopy ? 'My Progress & Milestones' : 'My Trail & Badges');
      titleEl.id = 'pw-progress-drawer-heading';
      titleEl.tabIndex = -1;
      topRow.appendChild(titleEl);
      var closeBtn = el('button', 'pw-btn pw-btn-quiet', 'Close');
      closeBtn.type = 'button';
      closeBtn.id = 'pw-close-progress-drawer';
      closeBtn.addEventListener('click', function () {
        state.progressDrawerOpen = false;
        state.drawerCertStep = null;
        renderProgressDrawer();
        var retTarget = state.progressDrawerOpener
          || (state.zenMode ? ($('pw-zen-tools') && $('pw-zen-tools').querySelector('summary')) : $('pw-zen-progress'));
        state.progressDrawerOpener = null;
        if (retTarget && typeof retTarget.focus === 'function') {
          try { retTarget.focus({ preventScroll: true }); } catch (_) {}
        }
      });
      topRow.appendChild(closeBtn);
      host.appendChild(topRow);

      // 1. Today + This Week Goal Rings
      var daily = getDailyUsage(profile);
      var usage = typeof engine.getWeeklyUsage === 'function'
        ? engine.getWeeklyUsage(profile)
        : { weeklyMinutes: 0, goalMin: 45, remainingMinutes: 45, pct: 0, met: false };
      var ringsGrid = el('div', 'pw-goal-rings-grid');

      var todayRingBlock = el('div', 'pw-goal-ring-block');
      todayRingBlock.setAttribute('data-goal-ring', 'today');
      if (typeof document.createElementNS === 'function') {
        todayRingBlock.appendChild(buildGoalRingSvg(daily.pct));
      }
      var todayCopy = el('div', 'pw-goal-ring-copy');
      todayCopy.appendChild(el('strong', '', 'Today: ' + daily.todayMinutes + ' / ' + daily.dailyTargetMin + ' min'));
      todayCopy.appendChild(el('p', daily.met ? 'pw-goal-met-line' : 'hint', daily.met
        ? 'Today\'s goal reached!'
        : (daily.remainingMinutes + ' min left for today\'s calm target')));
      todayRingBlock.appendChild(todayCopy);
      ringsGrid.appendChild(todayRingBlock);

      var ringBlock = el('div', 'pw-goal-ring-block');
      ringBlock.setAttribute('data-goal-ring', 'week');
      if (typeof document.createElementNS === 'function') {
        ringBlock.appendChild(buildGoalRingSvg(usage.pct));
      }
      var ringCopy = el('div', 'pw-goal-ring-copy');
      ringCopy.appendChild(el('strong', '', 'This Week: ' + usage.weeklyMinutes + ' / ' + usage.goalMin + ' min'));
      ringCopy.appendChild(el('p', usage.met ? 'pw-goal-met-line' : 'hint', usage.met
        ? 'Weekly goal met!'
        : (usage.remainingMinutes + ' min left this week (pauses automatically when idle)')));
      ringBlock.appendChild(ringCopy);
      ringsGrid.appendChild(ringBlock);
      host.appendChild(ringsGrid);

      // 2. Compact 16-Step Visual Trail Strip
      var trailSec = el('div', 'pw-trail-section');
      trailSec.appendChild(el('h3', '', upperCopy ? '16-Step Reading Milestones' : '16-Step Reading Trail'));
      var bandsDef = [
        { label: 'Steps 1–10 · Core Trail', list: allMilestones.filter(function (m) { return m.step <= 10; }), powerUp: false },
        { label: 'Steps 11–16 · PowerUp Tracks', list: allMilestones.filter(function (m) { return m.step >= 11; }), powerUp: true },
      ];
      bandsDef.forEach(function (band) {
        if (!band.list.length) return;
        trailSec.appendChild(el('p', 'hint pw-trail-band-label', band.label));
        var strip = el('div', 'pw-trail-strip' + (band.powerUp ? ' is-powerup-strip' : ''));
        strip.setAttribute('role', 'list');
        strip.setAttribute('aria-label', band.label);
        band.list.forEach(function (ms) {
          var mState = profile.milestones[ms.step] || { mastered: false, unlocked: false };
          var isInteractive = Boolean(mState.unlocked || mState.mastered || ms.step <= curStep);
          var statusCls = mState.mastered ? 'is-mastered' : (ms.step === curStep ? 'is-current' : (isInteractive ? 'is-unlocked' : 'is-upcoming'));
          var itemWrap = el('div', 'pw-trail-item');
          itemWrap.setAttribute('role', 'listitem');
          var node = el(isInteractive ? 'button' : 'span', 'pw-trail-node ' + statusCls + (ms.step >= 11 ? ' is-powerup' : ''));
          if (isInteractive) node.type = 'button';
          node.setAttribute('data-trail-step', String(ms.step));
          var statusWord = mState.mastered ? 'Complete' : (ms.step === curStep ? 'Current' : (isInteractive ? 'Unlocked' : 'Upcoming'));
          node.setAttribute('aria-label', 'Step ' + ms.step + ': ' + ms.name + ' (' + statusWord + ')' + (isInteractive ? ' — open step' : ''));
          node.appendChild(el('span', 'pw-trail-num', 'Step ' + ms.step));
          node.appendChild(el('span', 'pw-trail-mark', mState.mastered ? '✓' : (ms.step === curStep ? '●' : '○')));
          if (isInteractive) {
            node.addEventListener('click', function () {
              markUserActive();
              collapseStartFold();
              state.showWelcomeGate = false;
              state.celebration = null;
              state.pendingNextOpts = null;
              profile.currentStep = ms.step;
              if (ms.step >= 11) profile.skin = 'cards';
              if (!state.audioFirstUserSet) state.audioFirstK1 = ms.step <= 2;
              if (profile.milestones[ms.step]) profile.milestones[ms.step].unlocked = true;
              state.progressDrawerOpen = false;
              state.drawerCertStep = null;
              state.progressDrawerOpener = null;
              setFeedback('Switched to Step ' + ms.step + ' — ' + ms.name + '.', '');
              populateStepSelect();
              persistIfEnabled();
              renderProgressDrawer();
              loadNextPracticeItem({ step: ms.step });
              focusReadingHeading('pw-stage-heading');
            });
          }
          itemWrap.appendChild(node);
          strip.appendChild(itemWrap);
        });
        trailSec.appendChild(strip);
      });
      host.appendChild(trailSec);

      // 3. Earned Badges & Certificates
      var badgeSec = el('div', 'pw-badges-section');
      badgeSec.appendChild(el('h3', '', upperCopy ? 'Milestone Certificates' : 'Earned Badges & Certificates'));
      var masteredList = allMilestones.filter(function (ms) {
        return profile.milestones[ms.step] && profile.milestones[ms.step].mastered;
      });
      var capSteps = Array.isArray(profile.capstoneCompletedSteps) ? profile.capstoneCompletedSteps.slice().sort(function (a, b) { return a - b; }) : [];
      var bookSteps = Array.isArray(profile.miniBooksCompleted) ? profile.miniBooksCompleted.slice().sort(function (a, b) { return a - b; }) : [];

      var summaryPills = el('div', 'pw-badge-summary');
      summaryPills.appendChild(el('span', 'pw-unit-pill' + (masteredList.length ? ' is-done' : ''), 'Mastered Steps: ' + masteredList.length));
      summaryPills.appendChild(el('span', 'pw-unit-pill' + (capSteps.length ? ' is-done' : ''), 'Story Checks Passed: ' + capSteps.length));
      summaryPills.appendChild(el('span', 'pw-unit-pill' + (bookSteps.length ? ' is-done' : ''), (upperCopy ? 'Folios Finished: ' : 'Mini-Books Finished: ') + bookSteps.length));
      badgeSec.appendChild(summaryPills);

      if (masteredList.length) {
        var certList = el('div', 'pw-cert-badges-list');
        masteredList.forEach(function (ms) {
          var row = el('div', 'pw-cert-badge-row');
          row.appendChild(el('span', '', 'Step ' + ms.step + ' · ' + ms.name + ' ✓'));
          var certBtn = el('button', 'pw-btn pw-btn-quiet', state.drawerCertStep === ms.step ? 'Hide Certificate' : 'View Certificate');
          certBtn.type = 'button';
          certBtn.setAttribute('data-drawer-cert-step', String(ms.step));
          certBtn.setAttribute('aria-pressed', state.drawerCertStep === ms.step ? 'true' : 'false');
          certBtn.addEventListener('click', function () {
            markUserActive();
            state.drawerCertStep = (state.drawerCertStep === ms.step) ? null : ms.step;
            renderProgressDrawer();
          });
          row.appendChild(certBtn);
          certList.appendChild(row);
        });
        badgeSec.appendChild(certList);
      } else {
        badgeSec.appendChild(el('p', 'hint', 'Finish your Step ' + curStep + ' goal to earn your first Milestone Certificate.'));
      }
      if (capSteps.length) {
        badgeSec.appendChild(el('p', 'hint', 'Story Checks passed: ' + capSteps.map(function (s) { return 'Step ' + s; }).join(', ')));
      }
      if (bookSteps.length) {
        badgeSec.appendChild(el('p', 'hint', (upperCopy ? 'Folios finished: ' : 'Mini-Books finished: ') + bookSteps.map(function (s) { return 'Step ' + s; }).join(', ')));
      }
      host.appendChild(badgeSec);

      if (state.drawerCertStep) {
        var certObj = engine.buildMilestoneCertificate(profile, state.drawerCertStep);
        var certBox = el('div', 'pw-cert-frame pw-drawer-cert-frame');
        certBox.setAttribute('data-drawer-cert-preview', String(state.drawerCertStep));
        certBox.appendChild(el('h3', '', certObj.headline));
        certBox.appendChild(el('strong', '', certObj.learnerCode));
        certBox.appendChild(el('p', '', certObj.statement));
        if (certObj.strandsSummary && certObj.strandsSummary.length) {
          certBox.appendChild(el('p', 'hint', 'Strands practiced: ' + certObj.strandsSummary.join(' · ')));
        }
        certBox.appendChild(el('p', 'hint', 'Issued: ' + certObj.issuedDate + ' · ' + certObj.disclaimer));
        var cActs = el('div', 'pw-alert-actions pw-no-print');
        var prCert = el('button', 'pw-btn pw-btn-primary', 'Print Certificate');
        prCert.type = 'button';
        prCert.id = 'pw-drawer-print-cert';
        prCert.addEventListener('click', function () {
          document.body.classList.add('pw-print-drawer-cert');
          try { window.print(); } finally {
            setTimeout(function () { document.body.classList.remove('pw-print-drawer-cert'); }, 400);
          }
        });
        var hideCert = el('button', 'pw-btn pw-btn-quiet', 'Hide Certificate');
        hideCert.type = 'button';
        hideCert.addEventListener('click', function () {
          var prevStep = state.drawerCertStep;
          state.drawerCertStep = null;
          renderProgressDrawer();
          var retBtn = host.querySelector('[data-drawer-cert-step="' + prevStep + '"]');
          if (retBtn && typeof retBtn.focus === 'function') {
            try { retBtn.focus({ preventScroll: true }); } catch (_) {}
          }
        });
        cActs.appendChild(prCert);
        cActs.appendChild(hideCert);
        certBox.appendChild(cActs);
        host.appendChild(certBox);
      }

      // 4. Strand Bars (6 strands for Steps 1-10; PowerUp 3-Strand Progress for Steps 11-16)
      var strandSec = el('div', 'pw-drawer-strands');
      if (isPowerUpStep && typeof engine.getPowerUpStrandProgress === 'function') {
        strandSec.appendChild(el('h3', '', 'PowerUp 3-Strand Progress'));
        var puData = engine.getPowerUpStrandProgress(profile, { extraItems: state.extraItems });
        var puGrid = el('div', 'pw-strands-grid');
        (puData.list || []).forEach(function (st) {
          var card = el('div', 'pw-strand-card pw-powerup-strand-card');
          card.setAttribute('data-drawer-powerup-strand', st.strand);
          card.appendChild(el('div', 'pw-strand-name', st.label));
          card.appendChild(el('div', 'pw-strand-stat', st.completed + ' of ' + st.total + ' completed (' + st.independent + ' independent)'));
          var track = el('div', 'pw-bar-track');
          var fill = el('div', 'pw-bar-fill pw-pct-' + pctBucket(st.pct));
          track.appendChild(fill);
          card.appendChild(track);
          var levelsRow = el('div', 'pw-powerup-levels');
          ['foundational', 'intermediate', 'advanced'].forEach(function (bKey) {
            var b = st[bKey];
            if (!b) return;
            var chipCls = 'pw-level-chip' + (b.done ? ' is-done' : (st.currentBand === bKey ? ' is-current' : ''));
            levelsRow.appendChild(el('span', chipCls, b.label + ' ' + b.completed + '/' + b.total + (b.done ? ' ✓' : '')));
          });
          card.appendChild(levelsRow);
          puGrid.appendChild(card);
        });
        strandSec.appendChild(puGrid);
      } else {
        strandSec.appendChild(el('h3', '', 'Progress across 6 reading strands'));
        var stGrid = el('div', 'pw-strands-grid');
        bank.STRANDS.forEach(function (st) {
          var stat = profile.strands[st.id] || { attempted: 0, mastered: 0, guided: 0, microLesson: 0 };
          var completed = stat.mastered + stat.guided + stat.microLesson;
          var pct = stat.attempted ? Math.round((completed / stat.attempted) * 100) : 0;
          var card = el('div', 'pw-strand-card');
          card.appendChild(el('div', 'pw-strand-name', st.label));
          card.appendChild(el('div', 'pw-strand-stat', stat.attempted ? (completed + ' of ' + stat.attempted + ' completed') : 'Ready to explore'));
          var track = el('div', 'pw-bar-track');
          var fill = el('div', 'pw-bar-fill pw-pct-' + pctBucket(pct));
          track.appendChild(fill);
          card.appendChild(track);
          stGrid.appendChild(card);
        });
        strandSec.appendChild(stGrid);
      }
      host.appendChild(strandSec);
    }

    function startMiniBook(stepNum, variant) {
      if (!miniBooksApi || (state.mode !== 'practice' && state.mode !== 'minibook') || (state.kioskRoster.length && !state.kioskActiveCode)) return;
      clearSpeakingHighlights();
      if (state.miniBookState && state.miniBookState.recTimerId) { clearInterval(state.miniBookState.recTimerId); state.miniBookState.recTimerId = null; }
      if (state.miniBookState && state.miniBookState.recording && state.miniBookState.recorder) { try { state.miniBookState.recorder.stop(); } catch (_) {} }
      if (state.miniBookState && state.miniBookState.audioUrl) { try { URL.revokeObjectURL(state.miniBookState.audioUrl); } catch (_) {} }
      closeDrawers('pw-minibook-drawer');
      collapseStartFold();
      state.showWelcomeGate = false;
      state.celebration = null;
      state.pendingNextOpts = null;
      var s = stepNum || profile.currentStep || 1;
      var bk = (variant === 'bonus' && deepBanks && typeof deepBanks.getBonusMiniBook === 'function')
        ? deepBanks.getBonusMiniBook(s)
        : miniBooksApi.getMiniBook(s);
      state.mode = 'minibook';
      state.miniBookState = {
        book: bk,
        pageIdx: 0,
        phase: 'read',
        checkAnswers: [],
        practiceMs: Math.max(0, Date.now() - (state.itemShownAtTs || Date.now())),
        recording: false,
        recorder: null,
        recTimerId: null,
        recSec: 0,
        audioUrl: '',
        audioBlob: null,
        audioMime: '',
        audioDurationSec: 0,
        attachedClipId: '',
      };
      setFeedback('Opened ' + (bk.bookVariant === 'bonus' ? 'Bonus Read' : 'Mini-Book') + ' "' + bk.title + '" (Step ' + bk.step + '). Tap any word to hear it aloud!', '');
      renderAll();
    }

    function startOralCheck(stepNum) {
      var s = Math.max(1, Math.min(maxStepNum, Math.round(Number(stepNum || profile.currentStep || 1))));
      collapseStartFold();
      state.showWelcomeGate = false;
      state.celebration = null;
      state.pendingNextOpts = null;
      var oralPassage = (miniBooksApi && typeof miniBooksApi.getOralPassageForStep === 'function')
        ? miniBooksApi.getOralPassageForStep(s)
        : null;
      var cap = (!oralPassage && generators) ? generators.getCapstoneForStep(s, 0) : null;
      var text = (oralPassage && oralPassage.text)
        ? oralPassage.text
        : ((cap && cap.passage) ? cap.passage : (getMs(s).skillBuilderSentences || ['Sam can tap the map and sit by the sunlit brook.']).join(' '));
      var title = (oralPassage && oralPassage.title)
        ? oralPassage.title
        : ((cap && cap.title) || ('Step ' + s + ' Read-Aloud Passage'));
      var words = String(text).split(/\s+/).filter(Boolean);
      state.mode = 'oral_check';
      state.oralState = {
        step: s,
        title: title,
        words: words,
        errors: {},
        sc: {},
        tapMode: 'error',
        lastReadIdx: words.length - 1,
        markLastMode: false,
        untimed: Boolean(profile.untimedMode),
        timerStarted: false,
        lastWordMarked: false,
        elapsedSec: 0,
        running: false,
        timerId: null,
        recording: false,
        recorder: null,
        audioUrl: '',
      };
      setFeedback(profile.untimedMode
        ? ('Untimed Read-Aloud Check ready for Step ' + s + '. Tap any misread words, then click Finished Reading or Tap Last Word Read to save accuracy.')
        : ('1-Minute Oral Reading Check ready for Step ' + s + '. Start the timer (or tap Last Word Read), tap any misread words, and save WCPM.'), '');
      renderAll();
    }

    function flushSyncNow() {
      if (!syncClient || !syncClient.isConfigured()) return;
      try {
        if (!state.kioskRoster.length || state.kioskActiveCode) {
          var res = engine.buildTakeHomeResult(profile);
          if (res && Array.isArray(res.items) && res.items.length) {
            syncClient.enqueueSession(res, profile);
          }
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
    function profileHasUnreturnedWork(p) {
      if (!p || !(p.returnSequence > 0)) return false;
      var win = p.resultWindow;
      if (win && win.closed && Number(win.through || 0) >= p.returnSequence) return false;
      return true;
    }

    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('beforeunload', function (e) {
        var unsaved = false;
        if (state.kioskRoster.length) {
          var list = Object.keys(state.kioskProfiles).map(function (k) { return state.kioskProfiles[k]; });
          if (state.kioskActiveCode && list.indexOf(profile) < 0) list.push(profile);
          unsaved = list.some(profileHasUnreturnedWork);
        } else if (!rememberOn) {
          unsaved = profileHasUnreturnedWork(profile) && state.backpackSavedSeq !== profile.returnSequence;
        }
        if (unsaved) {
          e.preventDefault();
          e.returnValue = '';
        }
      });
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
      window.addEventListener('afterprint', function () {
        if (document.body) {
          delete document.body.dataset.printKind;
          document.body.classList.remove('pw-print-drawer-cert');
        }
      });
      window.addEventListener('hashchange', function () {
        consumeBackpackHandoff();
        var latestHash = parseHashParams();
        if (latestHash.clearAlert && applyBootClearAlerts(latestHash.clearAlert) > 0) {
          renderAll();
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
            if (pl.domain && pl.domain !== 'reading') return;
            var rawId = String(pl.alertId).trim();
            var normId = rawId.replace(/^step[_\s-]+(\d+):/i, 'step$1:');
            var tc = (pl.teacherCheck && typeof pl.teacherCheck === 'object' && !Array.isArray(pl.teacherCheck))
              ? pl.teacherCheck : null;
            var recorded = null;
            if (tc) {
              var allowedObs = ['independent', 'with_support', 'revisit', 'not_checked'];
              var tcObs = String(tc.observation || tc.outcome || '').trim();
              if (allowedObs.indexOf(tcObs) < 0) tcObs = 'with_support';
              var tcOpts = {
                observation: tcObs,
                note: tc.note || '',
              };
              if (tc.recheckDays != null && Number.isFinite(Number(tc.recheckDays))) {
                tcOpts.recheckDays = Number(tc.recheckDays);
              }
              if (typeof engine.recordTeacherCheck === 'function') {
                recorded = engine.recordTeacherCheck(profile, rawId, tcOpts);
                if (!recorded && normId !== rawId) {
                  recorded = engine.recordTeacherCheck(profile, normId, tcOpts);
                }
              }
              if (!recorded && typeof engine.recordAdHocTeacherCheck === 'function') {
                var idMatch = /^step(\d+):(.+)$/i.exec(normId);
                var tcStep = Number(tc.step) || (idMatch ? Number(idMatch[1]) : profile.currentStep) || 1;
                var tcSkillCode = String(tc.skillCode || (idMatch ? idMatch[2] : '') || '').trim();
                var adHocOpts = Object.assign({
                  step: tcStep,
                  strand: tc.strand || '',
                  skillCode: tcSkillCode,
                  skillName: tc.skillName || '',
                  recheckDays: tcOpts.recheckDays != null ? tcOpts.recheckDays : 1,
                }, tcOpts);
                recorded = engine.recordAdHocTeacherCheck(profile, adHocOpts);
              }
            }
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
          if ($('pw-zen-warmup')) $('pw-zen-warmup').hidden = Boolean(profile.untimedMode);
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
      var storyHref = 'packets-story-trail.html#subject=' + (step <= 10 ? 'phonics' : 'vocab')
        + '&pathway=reading&step=' + step + '&title=' + encodeURIComponent('Step ' + step + ': ' + milestone.name)
        + '&words=' + encodeURIComponent(words.join(', '))
        + '&seed=' + encodeURIComponent('reading-step-' + step);
      if (state.slowPace) storyHref += '&rate=0.8';
      var homeBase = String(profile.homeLanguage || 'en').trim().toLowerCase().split(/[-_]/)[0];
      var storyTrailLangs = ['es', 'fr', 'ar', 'zh', 'vi', 'pt', 'so', 'uk', 'hi'];
      if (storyTrailLangs.indexOf(homeBase) >= 0) {
        storyHref += '&homelang=' + encodeURIComponent(homeBase);
      }
      link.href = storyHref;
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
      updateKbdHint();
      renderStageMeter();
      renderProgressDrawer();
      renderSecondaryHandoff();
      renderStoryTrailLink();
      renderTeacherAlerts();
      renderDiagnostics();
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
      if ($('pw-zen-warmup')) {
        $('pw-zen-warmup').hidden = Boolean(profile.untimedMode);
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
      if (state.hasUserGesture && state.celebration && !state.showWelcomeGate && !(state.kioskRoster.length && !state.kioskActiveCode)) {
        if ((state.autoRead || state.audioFirstK1) && !state.celebration._spoken) {
          state.celebration._spoken = true;
          speakText(
            String(state.celebration.title || '') + '. ' + String(state.celebration.subtitle || ''),
            clearSpeakingHighlights,
            clearSpeakingHighlights
          );
        }
      } else if (state.hasUserGesture && !state.showWelcomeGate && !state.celebration && !(state.kioskRoster.length && !state.kioskActiveCode) &&
          (state.autoRead || (state.audioFirstK1 && stageStep() <= 2 && state.mode === 'practice'))) {
        speakCurrentActivePrompt();
      }
    }

    // Wire controls
    function toggleLargeText() {
      var on = document.body.classList.toggle('pw-large-text');
      if ($('pw-toggle-large')) $('pw-toggle-large').setAttribute('aria-pressed', on ? 'true' : 'false');
      if ($('pw-zen-large')) $('pw-zen-large').setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    function toggleHighContrast() {
      var on = document.body.classList.toggle('pw-high-contrast');
      if ($('pw-toggle-hc')) $('pw-toggle-hc').setAttribute('aria-pressed', on ? 'true' : 'false');
      if ($('pw-zen-hc')) $('pw-zen-hc').setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    function applyWideSpacing(on) {
      state.wideSpacing = Boolean(on);
      if (document.body && document.body.classList) {
        document.body.classList.toggle('pw-wide-spacing', state.wideSpacing);
      }
      if ($('pw-toggle-spacing')) $('pw-toggle-spacing').setAttribute('aria-pressed', state.wideSpacing ? 'true' : 'false');
      if ($('pw-zen-spacing')) $('pw-zen-spacing').setAttribute('aria-pressed', state.wideSpacing ? 'true' : 'false');
    }
    function toggleWideSpacing() {
      applyWideSpacing(!state.wideSpacing);
    }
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
    if ($('pw-toggle-large')) $('pw-toggle-large').addEventListener('click', toggleLargeText);
    if ($('pw-zen-large')) $('pw-zen-large').addEventListener('click', toggleLargeText);
    if ($('pw-toggle-hc')) $('pw-toggle-hc').addEventListener('click', toggleHighContrast);
    if ($('pw-zen-hc')) $('pw-zen-hc').addEventListener('click', toggleHighContrast);
    if ($('pw-toggle-spacing')) $('pw-toggle-spacing').addEventListener('click', toggleWideSpacing);
    if ($('pw-zen-spacing')) $('pw-zen-spacing').addEventListener('click', toggleWideSpacing);
    if ($('pw-zen-stop-audio')) {
      $('pw-zen-stop-audio').addEventListener('click', function () {
        stopNarration();
      });
    }
    if ($('pw-zen-save')) {
      $('pw-zen-save').addEventListener('click', function () {
        var opening = !state.zenFinishOpen;
        if (opening) closeDrawers('pw-zen-finish-panel');
        state.zenFinishOpen = opening;
        if (!state.zenFinishOpen) state.zenFinishStatus = '';
        renderZenFinishPanel();
        if (state.zenFinishOpen) {
          var focusBtn = $('pw-zen-kiosk-done')
            || (($('pw-zen-finish-work') && !$('pw-zen-finish-work').disabled)
              ? $('pw-zen-finish-work')
              : $('pw-zen-finish-backpack'));
          if (focusBtn && typeof focusBtn.focus === 'function') {
            try { focusBtn.focus({ preventScroll: true }); } catch (_) {}
          }
        }
      });
    }
    if ($('pw-zen-backup')) {
      $('pw-zen-backup').addEventListener('click', function () {
        var resObj = (state.mailbox && state.mailbox.lastSentResult) || resultForFile();
        var fname = 'pathway-results-' + safeFileStem(profile.learnerCode) + '.json';
        var started = downloadBlob(fname, JSON.stringify(resObj, null, 2), 'application/json');
        setMailboxStatus(started
          ? ('Saved backup copy (' + fname + ') on this device.')
          : 'The backup download did not start. Keep this tab open and try again.', started ? 'good' : '');
      });
    }
    if ($('pw-toggle-autoread')) {
      $('pw-toggle-autoread').setAttribute('aria-pressed', state.autoRead ? 'true' : 'false');
      $('pw-toggle-autoread').addEventListener('click', function (e) {
        markUserActive();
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
        markUserActive();
        state.audioFirstK1 = !state.audioFirstK1;
        state.audioFirstUserSet = true;
        e.currentTarget.setAttribute('aria-pressed', state.audioFirstK1 ? 'true' : 'false');
        if (state.audioFirstK1 && profile.currentStep <= 2 && state.mode === 'practice' &&
            (!state.activeItem || state.activeItem.itemType !== 'picture_sound_match')) {
          loadNextPracticeItem({ step: profile.currentStep });
        } else {
          if (!state.audioFirstK1) stopNarration();
          renderAll();
        }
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
        markUserActive();
        state.slowPace = profile.slowPace = !state.slowPace;
        persistIfEnabled();
        e.currentTarget.setAttribute('aria-pressed', state.slowPace ? 'true' : 'false');
        if (activeAudioEl) {
          try { activeAudioEl.playbackRate = state.slowPace ? 0.85 : 1; } catch (_) {}
        }
        if (root.AlloPathwayPassage && typeof root.AlloPathwayPassage.setSlow === 'function') {
          root.AlloPathwayPassage.setSlow(state.slowPace);
        }
        if (currentStoryPanel && typeof currentStoryPanel.setSlow === 'function') {
          currentStoryPanel.setSlow(state.slowPace);
        }
        var paceMsg = state.slowPace ? 'Calm pace (0.85x) enabled.' : 'Standard pace restored.';
        if (speech && typeof speech.notice === 'function') {
          speech.notice(paceMsg);
        } else if ($('pw-speech-status')) {
          $('pw-speech-status').textContent = paceMsg;
          $('pw-speech-status').hidden = false;
        }
        renderStoryTrailLink();
      });
    }
    function handleTileKeyboardTyping(e) {
      if (state.showWelcomeGate || state.celebration || state.mode !== 'practice') return false;
      var it = state.activeItem;
      var br = state.branchState;
      if (!it || !br || br.phase === 'micro_lesson') return false;
      if (it.itemType !== 'audio_dictation_spell' && it.itemType !== 'sound_box_map') return false;
      if (!/^[a-zA-Z]$/.test(e.key)) return false;

      var ch = e.key.toLowerCase();
      var now = Date.now();
      var allTiles = Array.prototype.slice.call(document.querySelectorAll('#pw-stage-host [data-dict-tile], #pw-stage-host [data-sound-tile]'));
      if (!allTiles.length) return false;
      function tileVal(btn) {
        return String(btn.getAttribute('data-dict-tile') || btn.textContent || '').trim().toLowerCase();
      }
      function findTile(txt, requireEnabled) {
        for (var ti = 0; ti < allTiles.length; ti += 1) {
          var b = allTiles[ti];
          if (tileVal(b) === txt && (!requireEnabled || !b.disabled)) return b;
        }
        return null;
      }

      if (state.tileKeyLast && (now - state.tileKeyLast.ts) <= 350) {
        var combo = state.tileKeyLast.key + ch;
        if (state.tileKeyLast.clickedSingle) {
          var upgradeTile = findTile(combo, false);
          if (upgradeTile && state.tactileDraft && Array.isArray(state.tactileDraft.tiles) && state.tactileDraft.tiles.length > 0) {
            e.preventDefault();
            state.tactileDraft.tiles.pop();
            renderStage({ keepAudio: true });
            var freshTiles = Array.prototype.slice.call(document.querySelectorAll('#pw-stage-host [data-dict-tile], #pw-stage-host [data-sound-tile]'));
            var targetBtn = freshTiles.find(function (b) { return !b.disabled && tileVal(b) === combo; });
            state.tileKeyLast = { key: combo, ts: now, clickedSingle: Boolean(targetBtn) };
            if (targetBtn) targetBtn.click();
            return true;
          }
        } else {
          var comboBtn = findTile(combo, true);
          if (comboBtn) {
            e.preventDefault();
            state.tileKeyLast = { key: combo, ts: now, clickedSingle: true };
            comboBtn.click();
            return true;
          }
          if (allTiles.some(function (b) { return !b.disabled && tileVal(b).indexOf(combo) === 0 && tileVal(b).length > combo.length; })) {
            e.preventDefault();
            state.tileKeyLast = { key: combo, ts: now, clickedSingle: false };
            return true;
          }
        }
      }

      var singleBtn = findTile(ch, true);
      if (singleBtn) {
        e.preventDefault();
        state.tileKeyLast = { key: ch, ts: now, clickedSingle: true };
        singleBtn.click();
        return true;
      }
      if (allTiles.some(function (b) { return !b.disabled && tileVal(b).indexOf(ch) === 0 && tileVal(b).length > 1; })) {
        e.preventDefault();
        state.tileKeyLast = { key: ch, ts: now, clickedSingle: false };
        return true;
      }
      state.tileKeyLast = null;
      return false;
    }

    function replayActiveStageAudio() {
      if (state.showWelcomeGate && $('pw-welcome-listen')) {
        $('pw-welcome-listen').click();
      } else if (state.celebration && $('pw-celebration-listen')) {
        $('pw-celebration-listen').click();
      } else if (state.mode === 'minibook' && $('pw-book-read-aloud')) {
        $('pw-book-read-aloud').click();
      } else if (state.mode === 'minibook') {
        var mbChkBtn = document.querySelector('#pw-stage-host .pw-book-check-q .pw-btn-listen');
        if (mbChkBtn) mbChkBtn.click();
      } else if (state.mode === 'warmup' && state.warmUpState && !state.warmUpState.done) {
        var wuBtn = document.querySelector('#pw-stage-host .pw-warmup-box .pw-btn-listen');
        if (wuBtn) wuBtn.click();
      } else {
        speakCurrentActivePrompt();
      }
    }

    document.addEventListener('keydown', function (e) {
      if (state.kioskRoster.length && !state.kioskActiveCode) return;
      markUserActive();
      if (!e || e.defaultPrevented || e.repeat || e.isComposing || e.ctrlKey || e.metaKey) return;
      var tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable)) return;
      if (e.altKey) {
        if ((e.key === 'r' || e.key === 'R' || e.code === 'KeyR') &&
            !state.progressDrawerOpen && !state.soundWallOpen && !state.zenFinishOpen && !state.miniBookOpen &&
            !($('pw-builder-sheet') && !$('pw-builder-sheet').hidden) &&
            !($('pw-minibook-drawer') && !$('pw-minibook-drawer').hidden)) {
          e.preventDefault();
          replayActiveStageAudio();
        }
        return;
      }
      if (e.key === 'Escape') {
        if (state.celebration) {
          e.preventDefault();
          dismissCelebration();
          return;
        }
        if (state.zenFinishOpen) {
          e.preventDefault();
          state.zenFinishOpen = false;
          state.zenFinishStatus = '';
          renderZenFinishPanel();
          if ($('pw-zen-save') && typeof $('pw-zen-save').focus === 'function') {
            try { $('pw-zen-save').focus({ preventScroll: true }); } catch (_) {}
          }
          return;
        }
        if (state.progressDrawerOpen) {
          e.preventDefault();
          state.progressDrawerOpen = false;
          state.drawerCertStep = null;
          renderProgressDrawer();
          var progRet = state.progressDrawerOpener
            || (state.zenMode ? ($('pw-zen-tools') && $('pw-zen-tools').querySelector('summary')) : $('pw-zen-progress'));
          state.progressDrawerOpener = null;
          if (progRet && typeof progRet.focus === 'function') {
            try { progRet.focus({ preventScroll: true }); } catch (_) {}
          }
          return;
        }
        if (state.soundWallOpen) {
          e.preventDefault();
          var swOpener = state.soundWallOpener;
          state.soundWallOpen = false;
          state.soundWallFocusId = '';
          state.soundWallOpener = null;
          renderSoundWallDrawer();
          var swRet = swOpener || (state.zenMode ? ($('pw-zen-tools') && $('pw-zen-tools').querySelector('summary')) : $('pw-open-soundwall'));
          if (swRet && typeof swRet.focus === 'function') {
            try { swRet.focus({ preventScroll: true }); } catch (_) {}
          }
          return;
        }
        if ($('pw-builder-sheet') && !$('pw-builder-sheet').hidden) {
          e.preventDefault();
          closeBuilderSheet(true);
          return;
        }
        if ($('pw-zen-tools') && $('pw-zen-tools').open) {
          e.preventDefault();
          if ($('pw-teacher-exit-fold')) $('pw-teacher-exit-fold').open = false;
          $('pw-zen-tools').open = false;
          var sumEl = $('pw-zen-tools').querySelector('summary');
          if (sumEl && typeof sumEl.focus === 'function') {
            try { sumEl.focus({ preventScroll: true }); } catch (_) {}
          }
          return;
        }
        if ($('pw-erase-confirm') && !$('pw-erase-confirm').hidden) {
          e.preventDefault();
          $('pw-erase-confirm').hidden = true;
          if ($('pw-erase-device') && typeof $('pw-erase-device').focus === 'function') {
            try { $('pw-erase-device').focus({ preventScroll: true }); } catch (_) {}
          }
          return;
        }
        return;
      }
      var otherOverlayOpen = Boolean(
        state.progressDrawerOpen ||
        state.zenFinishOpen ||
        state.miniBookOpen ||
        ($('pw-builder-sheet') && !$('pw-builder-sheet').hidden) ||
        ($('pw-minibook-drawer') && !$('pw-minibook-drawer').hidden)
      );
      if (state.soundWallOpen) {
        if (!otherOverlayOpen && (e.key === 'w' || e.key === 'W')) {
          e.preventDefault();
          var swKeyOpener = state.soundWallOpener;
          state.soundWallOpen = false;
          state.soundWallFocusId = '';
          state.soundWallOpener = null;
          renderSoundWallDrawer();
          var swKeyRet = swKeyOpener || (state.zenMode ? ($('pw-zen-tools') && $('pw-zen-tools').querySelector('summary')) : $('pw-open-soundwall'));
          if (swKeyRet && typeof swKeyRet.focus === 'function') {
            try { swKeyRet.focus({ preventScroll: true }); } catch (_) {}
          }
        }
        return;
      }
      if (otherOverlayOpen) {
        return;
      }
      if (state.showWelcomeGate) {
        if (e.key === 'r' || e.key === 'R') {
          e.preventDefault();
          replayActiveStageAudio();
        }
        return;
      }
      if (handleTileKeyboardTyping(e)) return;
      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        replayActiveStageAudio();
        return;
      }
      if ((e.key === 'w' || e.key === 'W') && !state.celebration && state.mode === 'practice' && stageStep() <= 10) {
        e.preventDefault();
        closeDrawers('pw-soundwall-drawer');
        state.soundWallFocusId = '';
        state.soundWallOpener = (document.activeElement && document.activeElement !== document.body) ? document.activeElement : null;
        state.soundWallOpen = true;
        renderSoundWallDrawer();
        focusReadingHeading('pw-soundwall-heading');
        return;
      }
      if ((e.key === 'p' || e.key === 'P') && !state.celebration && state.mode === 'practice' && stageStep() >= 11) {
        var passageRegion = document.querySelector('#pw-stage-host .pw-reading');
        if (passageRegion) {
          var pPauseBtn = passageRegion.querySelector('[data-passage-action="pause"]');
          var pPlayBtn = passageRegion.querySelector('[data-passage-action="play"]');
          if (pPauseBtn && !pPauseBtn.hidden) {
            e.preventDefault();
            pPauseBtn.click();
            return;
          }
          if (pPlayBtn) {
            e.preventDefault();
            pPlayBtn.click();
            return;
          }
        }
      }
      if (state.mode === 'oral_check') {
        if ((e.key === 't' || e.key === 'T' || (e.key === ' ' && !(e.target && typeof e.target.closest === 'function' && e.target.closest('button,a[href]')))) && $('pw-oral-timer-toggle')) {
          e.preventDefault();
          $('pw-oral-timer-toggle').click();
          return;
        }
        if ((e.key === 'e' || e.key === 'E') && $('pw-oral-mode-error')) {
          e.preventDefault();
          $('pw-oral-mode-error').click();
          return;
        }
        if ((e.key === 's' || e.key === 'S') && $('pw-oral-mode-sc')) {
          e.preventDefault();
          $('pw-oral-mode-sc').click();
          return;
        }
        if ((e.key === 'l' || e.key === 'L') && $('pw-oral-mode-last')) {
          e.preventDefault();
          $('pw-oral-mode-last').click();
          return;
        }
      }
      if (state.mode === 'minibook' && state.miniBookState && miniBooksApi) {
        if (state.miniBookState.phase === 'check') {
          if (/^[1-4]$/.test(e.key)) {
            var qCheckQs = (state.miniBookState.book && Array.isArray(state.miniBookState.book.checkQuestions))
              ? state.miniBookState.book.checkQuestions : [];
            var qAnsArr = Array.isArray(state.miniBookState.checkAnswers) ? state.miniBookState.checkAnswers : [];
            var firstOpenIdx = -1;
            for (var qi = 0; qi < qCheckQs.length; qi += 1) {
              if (qAnsArr[qi] == null) { firstOpenIdx = qi; break; }
            }
            if (firstOpenIdx >= 0) {
              var mbChoiceBtn = document.querySelector(
                '#pw-stage-host [data-book-check-q="' + firstOpenIdx + '"][data-book-check-choice="' + (Number(e.key) - 1) + '"]:not([disabled])'
              );
              if (mbChoiceBtn) {
                e.preventDefault();
                mbChoiceBtn.click();
                return;
              }
            }
          }
        } else {
          if (e.key === ' ' && !(e.target && typeof e.target.closest === 'function' && e.target.closest('button,a[href],summary'))) {
            e.preventDefault();
            var bPause = $('pw-book-pause');
            if (bPause && !bPause.hidden) {
              bPause.click();
            } else if (activeAudioEl) {
              if (!activeAudioEl.paused) {
                activeAudioEl.pause();
              } else {
                var rp = activeAudioEl.play();
                if (rp && rp.catch) rp.catch(function () {});
              }
            } else if ($('pw-book-read-aloud')) {
              $('pw-book-read-aloud').click();
            }
            return;
          }
          if (e.key === 'ArrowLeft' && state.miniBookState.pageIdx > 0) {
            e.preventDefault();
            clearSpeakingHighlights();
            state.miniBookState.pageIdx -= 1;
            renderStage();
            focusReadingHeading('pw-stage-heading');
            return;
          }
          if (e.key === 'ArrowRight' && $('pw-book-next')) {
            e.preventDefault();
            $('pw-book-next').click();
            return;
          }
        }
      }
      if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        if (state.mode === 'practice' && state.branchState && state.branchState.phase === 'guided' && state.activeItem) {
          if (state.activeItem.itemType === 'picture_sound_match') {
            playPictureAudio('lines', state.activeItem.guidedHint);
            return;
          }
          speakText(spokenClue(state.activeItem), clearSpeakingHighlights, clearSpeakingHighlights);
        } else if (state.mode === 'practice' && state.branchState && state.branchState.phase === 'standard') {
          var helpClueBtn = document.querySelector('#pw-stage-host [data-pw-help="clue"]');
          if (helpClueBtn) helpClueBtn.click();
          else speakCurrentActivePrompt();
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
      if (/^[1-9]$/.test(e.key) && !state.celebration && state.mode === 'practice' && state.activeItem && state.activeItem.itemType === 'clause_assemble' && state.branchState && state.branchState.phase !== 'micro_lesson') {
        var clBtn = document.querySelector('#pw-stage-host [data-clause-idx][aria-keyshortcuts="' + e.key + '"]:not([disabled])');
        if (clBtn) { e.preventDefault(); clBtn.click(); return; }
      }
      if (/^[1-9]$/.test(e.key) && !state.celebration && state.mode === 'practice' && state.activeItem && state.activeItem.itemType === 'text_evidence_click' && state.branchState && state.branchState.phase !== 'micro_lesson') {
        var evBtn = document.querySelector('#pw-stage-host [data-evidence-idx][aria-keyshortcuts="' + e.key + '"]:not([disabled])');
        if (evBtn) { e.preventDefault(); evBtn.click(); return; }
      }
      if (/^[1-9]$/.test(e.key) && !state.celebration && state.mode === 'practice' && state.activeItem && state.activeItem.itemType === 'morpheme_tile_build' && state.branchState && state.branchState.phase !== 'micro_lesson') {
        var mBtn = document.querySelector('#pw-stage-host [data-morph-tile-idx][aria-keyshortcuts="' + e.key + '"]:not([disabled])');
        if (mBtn) { e.preventDefault(); mBtn.click(); return; }
      }
      if (/^[1-9]$/.test(e.key) && !state.celebration && state.mode === 'practice' && state.activeItem && state.activeItem.itemType === 'organizer_slot_match' && state.branchState && state.branchState.phase !== 'micro_lesson') {
        var oBtn = document.querySelector('#pw-stage-host [data-org-card][aria-keyshortcuts="' + e.key + '"]:not([disabled])');
        if (oBtn) { e.preventDefault(); oBtn.click(); return; }
      }
      if (/^[1-9]$/.test(e.key) && !state.celebration && state.mode === 'practice' && state.activeItem && state.activeItem.itemType === 'elkonin_sound_tap' && state.branchState && state.branchState.phase !== 'micro_lesson') {
        var eBtn = document.querySelector('#pw-stage-host [data-elkonin-tile-idx][aria-keyshortcuts="' + e.key + '"]:not([disabled])');
        if (eBtn) { e.preventDefault(); eBtn.click(); return; }
      }
      if (/^[1-9]$/.test(e.key) && !state.celebration && state.mode === 'practice' && state.activeItem && state.activeItem.itemType === 'word_chain_swap' && state.branchState && state.branchState.phase !== 'micro_lesson') {
        var csBtn = document.querySelector('#pw-stage-host [data-chain-swap-tile][aria-keyshortcuts="' + e.key + '"]:not([disabled])');
        if (csBtn) { e.preventDefault(); csBtn.click(); return; }
      }
      if (/^[1-4]$/.test(e.key) && !state.celebration && (state.mode === 'practice' || state.mode === 'capstone' || state.mode === 'placement')) {
        var cIdx = Number(e.key) - 1;
        var pChoice = document.querySelector('#pw-stage-host [data-pw-choice="' + cIdx + '"]')
          || document.querySelectorAll('#pw-stage-host .pw-choices-grid .pw-choice-btn')[cIdx];
        if (pChoice && !pChoice.disabled) { e.preventDefault(); pChoice.click(); return; }
      }
      if (e.key === 'Backspace' && !state.celebration && state.mode === 'practice' && state.tactileDraft &&
          (!state.branchState || state.branchState.phase !== 'micro_lesson')) {
        if (Array.isArray(state.tactileDraft.tiles) && state.tactileDraft.tiles.length) {
          e.preventDefault();
          var bsTile = state.tactileDraft.tiles.pop();
          state.tileKeyLast = null;
          state.tactileDraft.lastAnnounce = bsTile ? ('Removed ' + bsTile + '.') : 'Removed last tile.';
          renderStage({ keepAudio: true });
          focusStageControl('[data-dict-tile-idx="0"]', '[data-sound-tile="0"]');
          return;
        }
        if (Array.isArray(state.tactileDraft.chosenIndices) && state.tactileDraft.chosenIndices.length) {
          e.preventDefault();
          var isMorphMode = state.activeItem && state.activeItem.itemType === 'morpheme_tile_build';
          var bsIdx = state.tactileDraft.chosenIndices.pop();
          var bsLabel = isMorphMode
            ? 'morpheme tile'
            : ((state.activeItem && Array.isArray(state.activeItem.shuffledChunks) && state.activeItem.shuffledChunks[bsIdx]) || 'clause');
          state.tactileDraft.lastAnnounce = 'Removed ' + bsLabel + '.';
          renderStage({ keepAudio: true });
          focusStageControl(isMorphMode ? '[data-morph-tile-idx]:not([disabled])' : '[data-clause-idx]:not([disabled])');
          return;
        }
        if (Array.isArray(state.tactileDraft.splits) && state.tactileDraft.splits.length) {
          e.preventDefault();
          var bsSplitPos = state.tactileDraft.splits.pop();
          state.tactileDraft.lastAnnounce = 'Removed split at position ' + bsSplitPos + '.';
          renderStage({ keepAudio: true });
          focusStageControl('[data-split-pos="' + bsSplitPos + '"]', '[data-split-pos]');
          return;
        }
        if (Array.isArray(state.tactileDraft.breaks) && state.tactileDraft.breaks.length) {
          e.preventDefault();
          var bsBreakIdx = state.tactileDraft.breaks.pop();
          state.tactileDraft.lastAnnounce = 'Removed pause scoop.';
          renderStage({ keepAudio: true });
          focusStageControl('[data-scoop-after="' + bsBreakIdx + '"]', '[data-scoop-after]');
          return;
        }
      }
      if (e.key === 'Enter' && !state.celebration && state.mode === 'practice' && state.tactileDraft) {
        if (e.target && typeof e.target.closest === 'function' && e.target.closest('button, a[href], summary')) return;
        var subBtn = $('pw-dict-check') || $('pw-clause-check') || $('pw-sound-check') || $('pw-split-check') || $('pw-scoop-check') || document.querySelector('#pw-stage-host .pw-btn-primary');
        if (subBtn && !subBtn.disabled) { e.preventDefault(); subBtn.click(); }
      }
    });
    document.addEventListener('pointerdown', markUserActive);
    document.addEventListener('click', markUserActive, true);
    if ($('pw-home-lang')) {
      populateLanguageSelect();
      syncHomeLangSelectValue();
      $('pw-home-lang').addEventListener('change', function (e) {
        profile.homeLanguage = String(e.target.value || 'en');
        persistIfEnabled();
        renderBilingualNote();
        renderStoryTrailLink();
        if (state.soundWallOpen) renderSoundWallDrawer();
        if (state.mode === 'practice' && state.branchState && state.branchState.phase === 'guided') renderStage();
      });
    }
    if ($('pw-weekly-goal')) {
      $('pw-weekly-goal').value = String(profile.weeklyGoalMin || 45);
      $('pw-weekly-goal').addEventListener('change', function (e) {
        profile.weeklyGoalMin = Math.max(15, Math.min(120, Number(e.target.value) || 45));
        persistIfEnabled();
        updateUsageStrip();
        if (state.progressDrawerOpen) renderProgressDrawer();
      });
    }
    if ($('pw-toggle-untimed')) {
      $('pw-toggle-untimed').setAttribute('aria-pressed', profile.untimedMode ? 'true' : 'false');
      $('pw-toggle-untimed').addEventListener('click', function () {
        profile.untimedMode = !profile.untimedMode;
        $('pw-toggle-untimed').setAttribute('aria-pressed', profile.untimedMode ? 'true' : 'false');
        if ($('pw-open-warmup')) $('pw-open-warmup').setAttribute('aria-disabled', profile.untimedMode ? 'true' : 'false');
        if ($('pw-zen-warmup')) $('pw-zen-warmup').hidden = Boolean(profile.untimedMode);
        if (profile.untimedMode && state.mode === 'warmup') {
          state.warmUpState = null;
          state.mode = 'practice';
          setFeedback('Untimed fluency turned on — warm-up skipped so practice stays relaxed.', '');
        }
        if (state.mode === 'oral_check' && state.oralState) {
          if (state.oralState.timerId) { clearInterval(state.oralState.timerId); state.oralState.timerId = null; }
          state.oralState.running = false;
          state.oralState.untimed = Boolean(profile.untimedMode);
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
        if ($('pw-teacher-exit-fold')) $('pw-teacher-exit-fold').open = false;
        if ($('pw-zen-tools')) $('pw-zen-tools').open = false;
        var wasWelcome = state.showWelcomeGate;
        setZenMode(!state.zenMode);
        if (!state.zenMode && wasWelcome) renderAll();
        if (!state.zenMode && $('pw-enter-zen') && typeof $('pw-enter-zen').focus === 'function') {
          try { $('pw-enter-zen').focus(); } catch (_) {}
        }
      });
    }
    if ($('pw-confirm-teacher-cancel')) {
      $('pw-confirm-teacher-cancel').addEventListener('click', function () {
        var fold = $('pw-teacher-exit-fold');
        if (fold) {
          fold.open = false;
          var foldSum = fold.querySelector('summary');
          if (foldSum && typeof foldSum.focus === 'function') {
            try { foldSum.focus({ preventScroll: true }); } catch (_) {}
          }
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
      $('pw-open-soundwall').addEventListener('click', function (e) {
        var opening = !state.soundWallOpen;
        if (opening) {
          closeDrawers('pw-soundwall-drawer');
          state.soundWallFocusId = '';
          state.soundWallOpener = e.currentTarget;
        } else {
          state.soundWallFocusId = '';
          state.soundWallOpener = null;
        }
        state.soundWallOpen = opening;
        renderSoundWallDrawer();
        if (state.soundWallOpen) focusReadingHeading('pw-soundwall-heading');
      });
    }
    if ($('pw-print-cert')) {
      $('pw-print-cert').addEventListener('click', function (e) {
        renderPrintableCertificate(engine.buildMilestoneCertificate(profile, profile.currentStep), e.currentTarget);
        focusReadingHeading('pw-builder-sheet');
      });
    }
    if ($('pw-print-family')) {
      $('pw-print-family').addEventListener('click', function (e) {
        renderPrintableFamilyNote(engine.buildFamilyProgressNote(profile, profile.homeLanguage), e.currentTarget);
        focusReadingHeading('pw-builder-sheet');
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
    if ($('pw-start-placement')) $('pw-start-placement').addEventListener('click', function () { startPlacement(); });
    if ($('pw-jump-step')) {
      $('pw-jump-step').addEventListener('click', function () {
        collapseStartFold();
        state.showWelcomeGate = false;
        state.celebration = null;
        state.pendingNextOpts = null;
        var sel = $('pw-step-select');
        var step = sel ? Number(sel.value) : 1;
        profile.currentStep = Math.max(1, Math.min(maxStepNum, step || 1));
        if (profile.currentStep >= 11) profile.skin = 'cards';
        if (!state.audioFirstUserSet) state.audioFirstK1 = profile.currentStep <= 2;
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
        var view = learnerView;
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
            homeLanguage: profile.homeLanguage, slowPace: state.slowPace,
            wideSpacing: !!state.wideSpacing,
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
      $('pw-export-backpack').addEventListener('click', function () {
        var fname = 'pathway-backpack-' + safeFileStem(profile.learnerCode) + '.json';
        var started = downloadBlob(fname, engine.exportBackpack(profile), 'application/json');
        if (started) state.backpackSavedSeq = profile.returnSequence;
        if ($('pw-export-status')) $('pw-export-status').textContent = started
          ? 'Backpack download started (' + fname + '). Load it on any device to pick up at Step ' + profile.currentStep + '.'
          : 'The backpack download did not start. Keep this tab open and try again.';
      });
    }
    if ($('pw-print-current-builder')) {
      $('pw-print-current-builder').addEventListener('click', function (e) {
        renderSkillBuilderSheet(engine.buildSkillBuilderSheet(profile.currentStep, { homeLanguage: profile.homeLanguage, l1Module: l1Phonology }), e.currentTarget);
        focusReadingHeading('pw-builder-sheet');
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
        var confirmBar = $('pw-erase-confirm');
        if (confirmBar) {
          var opening = confirmBar.hidden;
          confirmBar.hidden = !opening;
          if ($('pw-erase-confirm-text')) {
            $('pw-erase-confirm-text').textContent = 'Erase saved progress for ' + profile.learnerCode + ' from this device?';
          }
          if (opening && $('pw-erase-confirm-no') && typeof $('pw-erase-confirm-no').focus === 'function') {
            try { $('pw-erase-confirm-no').focus({ preventScroll: true }); } catch (_) {}
          }
          return;
        }
        if (forgetReader() && $('pw-export-status')) $('pw-export-status').textContent = 'Erased the saved progress for this reader from this browser.';
      });
    }
    if ($('pw-erase-confirm-yes')) {
      $('pw-erase-confirm-yes').addEventListener('click', function () {
        if (forgetReader() && $('pw-export-status')) $('pw-export-status').textContent = 'Erased the saved progress for this reader from this browser.';
        if ($('pw-remember-device') && typeof $('pw-remember-device').focus === 'function') {
          try { $('pw-remember-device').focus({ preventScroll: true }); } catch (_) {}
        }
      });
    }
    if ($('pw-erase-confirm-no')) {
      $('pw-erase-confirm-no').addEventListener('click', function () {
        if ($('pw-erase-confirm')) $('pw-erase-confirm').hidden = true;
        if ($('pw-erase-device') && typeof $('pw-erase-device').focus === 'function') {
          try { $('pw-erase-device').focus({ preventScroll: true }); } catch (_) {}
        }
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
      var zenBackupBtn = $('pw-zen-backup');
      var zenSaveBtn = $('pw-zen-save');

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
      if (zenBackupBtn) {
        zenBackupBtn.hidden = !(cfg && cfg.mode === 'lite' && state.mailbox.lastSentAt > 0 && state.mailbox.lastSentResult);
      }
      if (zenSaveBtn) {
        zenSaveBtn.hidden = Boolean(cfg);
      }
    }

    function applyMailboxConfig(cfg, sourceLabel) {
      if (state.mailbox.sending) return;
      state.mailbox = { config: cfg, sending: false, lastError: '', lastSentAt: 0, lastSentResult: null };
      deliveryByProfile.set(profile, state.mailbox);
      saveTabMailboxConfig(cfg);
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
        box.lastSentResult = result;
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
        state.mailbox = { config: null, sending: false, lastError: '', lastSentAt: 0, lastSentResult: null };
        deliveryByProfile.set(profile, state.mailbox);
        saveTabMailboxConfig(null);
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
    if ($('pw-zen-goal-pill')) {
      $('pw-zen-goal-pill').addEventListener('click', function (e) {
        markUserActive();
        if ($('pw-zen-tools')) $('pw-zen-tools').open = false;
        var opening = !state.progressDrawerOpen;
        if (opening) {
          closeDrawers('pw-progress-drawer');
          state.progressDrawerOpener = e.currentTarget;
        } else {
          state.drawerCertStep = null;
          state.progressDrawerOpener = null;
        }
        state.progressDrawerOpen = opening;
        renderProgressDrawer();
        if (state.progressDrawerOpen) focusReadingHeading('pw-progress-drawer-heading');
      });
    }
    if ($('pw-zen-progress')) {
      $('pw-zen-progress').addEventListener('click', function (e) {
        if ($('pw-zen-tools')) $('pw-zen-tools').open = false;
        var opening = !state.progressDrawerOpen;
        if (opening) {
          closeDrawers('pw-progress-drawer');
          state.progressDrawerOpener = state.zenMode
            ? ($('pw-zen-tools') && $('pw-zen-tools').querySelector('summary'))
            : e.currentTarget;
        } else {
          state.drawerCertStep = null;
          state.progressDrawerOpener = null;
        }
        state.progressDrawerOpen = opening;
        renderProgressDrawer();
        if (state.progressDrawerOpen) focusReadingHeading('pw-progress-drawer-heading');
      });
    }
    if ($('pw-zen-warmup')) {
      $('pw-zen-warmup').addEventListener('click', function () {
        if ($('pw-zen-tools')) $('pw-zen-tools').open = false;
        closeDrawers();
        startWarmUp();
      });
    }
    if ($('pw-zen-soundwall')) {
      $('pw-zen-soundwall').addEventListener('click', function (e) {
        if ($('pw-zen-tools')) $('pw-zen-tools').open = false;
        var opening = !state.soundWallOpen;
        if (opening) {
          closeDrawers('pw-soundwall-drawer');
          state.soundWallFocusId = '';
          state.soundWallOpener = state.zenMode
            ? ($('pw-zen-tools') && $('pw-zen-tools').querySelector('summary'))
            : e.currentTarget;
        } else {
          state.soundWallFocusId = '';
          state.soundWallOpener = null;
        }
        state.soundWallOpen = opening;
        renderSoundWallDrawer();
        if (state.soundWallOpen) focusReadingHeading('pw-soundwall-heading');
      });
    }
    if ($('pw-zen-switch')) {
      $('pw-zen-switch').addEventListener('click', function () {
        returnToKioskPicker();
      });
    }

    if (mailboxBootError) {
      setMailboxStatus(mailboxBootError, '');
    } else if (state.mailbox.config) {
      setMailboxStatus(state.mailbox.config.mode === 'lite'
        ? ('Google Mailbox Lite ready (Room ' + state.mailbox.config.code + '). Press Turn in when ready.')
        : 'Full Google Class Mailbox ready for this tab. Press Turn in when ready.', 'good');
    }

    function copyStudentZenLink(statusId) {
      var baseUrl = (typeof window !== 'undefined' && window.location && /^https?:/.test(window.location.protocol))
        ? (window.location.origin + window.location.pathname)
        : 'packets-pathway.html';
      var frag = '#student=' + encodeURIComponent(profile.learnerCode) + '&step=' + encodeURIComponent(String(profile.currentStep)) + '&zen=1';
      if (profile.untimedMode) frag += '&untimed=1';
      if (profile.homeLanguage && profile.homeLanguage !== 'en') frag += '&lang=' + encodeURIComponent(profile.homeLanguage);
      if (state.autoRead) frag += '&autoread=1';
      if (state.slowPace) frag += '&slow=1';
      if (state.wideSpacing) frag += '&spacing=1';
      if (profile.strictUnitGates) frag += '&strict=1';
      if (profile.weeklyGoalMin && profile.weeklyGoalMin !== 45) frag += '&goal=' + encodeURIComponent(String(profile.weeklyGoalMin));
      if (state.audioFirstUserSet) frag += '&audiofirst=' + (state.audioFirstK1 ? '1' : '0');
      if (profile.skin === 'cards' && profile.currentStep <= 10) frag += '&skin=cards';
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
      var isDefaultCode = String(profile.learnerCode || '').trim().toLowerCase() === 'reader1';
      var warnSuffix = isDefaultCode ? ' Tip: change Code name from Reader1 before sharing so each student has their own link.' : '';
      var doneMsg = 'Copied 1-click Zen Mode link for ' + profile.learnerCode + ' (Step ' + profile.currentStep + (cfg ? ' + Mailbox connected' : '') + ').' + warnSuffix;
      var report = function (txt, kind) {
        if (statusId === 'pw-export-status') {
          if ($('pw-export-status')) $('pw-export-status').textContent = txt;
          if (kind) setFeedback(txt, kind);
        } else {
          setMailboxStatus(txt, kind);
        }
      };
      if (navigator && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(fullUrl).then(
          function () { report(doneMsg, isDefaultCode ? '' : 'good'); },
          function () { report(fullUrl + warnSuffix, ''); }
        );
      } else {
        report(fullUrl + warnSuffix, '');
      }
    }

    if ($('pw-share-student-link')) {
      $('pw-share-student-link').addEventListener('click', function () { copyStudentZenLink('pw-export-status'); });
    }
    if ($('pw-copy-student-link')) {
      $('pw-copy-student-link').addEventListener('click', function () { copyStudentZenLink('pw-mailbox-status'); });
    }

    if (hash.clearAlert && !state.kioskRoster.length) {
      applyBootClearAlerts(hash.clearAlert);
    }
    applyWideSpacing(state.wideSpacing);
    populateStepSelect();
    renderRosterKiosk();
    if (state.kioskRoster.length && !state.kioskActiveCode) {
      state.activeItem = null;
      state.branchState = null;
      renderAll();
    } else if (hash.placement === '1') {
      startPlacement(hash.step ? Number(hash.step) : 3);
    } else {
      loadNextPracticeItem({ step: profile.currentStep });
      if (hash.book === '1') startMiniBook(profile.currentStep);
    }
    updateMailboxUi();
    applyPendingHubOverrides();
    consumeBackpackHandoff();
    if (hash.builder === '1') {
      renderSkillBuilderSheet(engine.buildSkillBuilderSheet(profile.currentStep, { homeLanguage: profile.homeLanguage, l1Module: l1Phonology }));
      focusReadingHeading('pw-builder-sheet');
    } else if (hash.print === 'cert') {
      renderPrintableCertificate(engine.buildMilestoneCertificate(profile, profile.currentStep));
      focusReadingHeading('pw-builder-sheet');
    } else if (hash.print === 'family') {
      renderPrintableFamilyNote(engine.buildFamilyProgressNote(profile, profile.homeLanguage));
      focusReadingHeading('pw-builder-sheet');
    }
  }


  /* === Merged Staging Optional Script Loader, Word Pictures & Karaoke === */
  var PW_OPTIONAL_SCRIPTS = ['word_sounds_take_home_loader.js', 'packets_results_reader.js', 'word_sounds_wordlist_en.js', 'packets_grammar_bank.js', 'packets_comp_passages.js'];
  var PW_WORD_PICTURES_SVG = 'packets_pathway_word_pictures.svg';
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

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  }
}(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this)));
