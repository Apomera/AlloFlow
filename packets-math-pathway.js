// AlloFlow Guided Math Pathway — Browser Controller (packets-math-pathway.html).
// Pure DOM construction (zero innerHTML, zero inline handlers, zero AI).
// Embeds AlloPacketManipulatives.ADAPTERS live with automatic CRA scaffold fading:
//   Standard (labelMode='after') -> Guided Clue (labelMode='always') -> 30-second Visual Worked Model.
(function () {
  'use strict';

  var HEART_FAST_VOICE_ID = 'af_heart_fast';
  var heartFastLoaderPromise = null;
  var MAILBOX_ROOM_CODE_RE = /^[A-Z0-9]{4,8}$/;
  var MAILBOX_ROOM_KEY_RE = /^L1\.[0-9a-f]{64}$/i;
  var MAILBOX_PACK_ID_RE = /^PK-[0-9a-f-]{8,60}$/i;
  var MAILBOX_SECRET_RE = /^[0-9a-f]{32,128}$/i;
  var MAILBOX_FULL_CHUNK_CHARS = 48000;
  var MAILBOX_TIMEOUT_MS = 18000;

  function safeJsonParse(raw) {
    try {
      return JSON.parse(String(raw || ''), function (k, v) {
        return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
      });
    } catch (_) {
      return null;
    }
  }

  function decodeBase64UrlJson(encoded) {
    try {
      var clean = String(encoded || '').replace(/-/g, '+').replace(/_/g, '/');
      while (clean.length % 4) clean += '=';
      var bin = typeof atob === 'function' ? atob(clean) : Buffer.from(clean, 'base64').toString('binary');
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      var txt = typeof TextDecoder === 'function' ? new TextDecoder().decode(bytes) : bin;
      return safeJsonParse(txt);
    } catch (_) {
      return null;
    }
  }

  function validateMailboxEndpoint(rawUrl) {
    var trimmed = String(rawUrl || '').trim();
    if (!trimmed) return { ok: false, error: 'Enter your Google Apps Script web app URL (ends in /exec).' };
    try {
      var u = new URL(trimmed);
      if (u.protocol !== 'https:' || u.hostname !== 'script.google.com') {
        return { ok: false, error: 'Mailbox URL must start with https://script.google.com/.' };
      }
      if (!/\/macros\/(?:u\/\d+\/|a\/[^/]+\/)?s\/[A-Za-z0-9_-]+\/exec$/.test(u.pathname)) {
        return { ok: false, error: 'Mailbox URL must be a Google Apps Script web app address ending in /exec.' };
      }
      return { ok: true, url: u.origin + u.pathname };
    } catch (_) {
      return { ok: false, error: 'Enter a valid https://script.google.com/.../exec address.' };
    }
  }

  function parseMathMailboxConfig(rawInput, liteApi) {
    var str = String(rawInput || '').trim();
    if (!str) return { ok: false, error: 'Paste a teacher turn-in link (#lite-turnin=…, #mb=…, or #mailbox=…).' };
    var hIdx = str.indexOf('#');
    var frag = hIdx >= 0 ? str.slice(hIdx + 1) : str;
    if (!frag) return { ok: false, error: 'Could not find a turn-in link fragment.' };
    var params = parseHashParams('#' + frag);
    if (params['lite-turnin']) {
      if (liteApi && typeof liteApi.parseStudentTurnInHash === 'function') {
        var parsedLite = liteApi.parseStudentTurnInHash('#lite-turnin=' + params['lite-turnin']);
        if (parsedLite && parsedLite.endpoint) {
          var chk = validateMailboxEndpoint(parsedLite.endpoint);
          if (!chk.ok) return { ok: false, error: chk.error };
          return { ok: true, config: { mode: 'lite', endpoint: chk.url, code: parsedLite.code, roomKey: parsedLite.roomKey } };
        }
      }
      return { ok: false, error: 'Could not read a valid Mailbox Lite turn-in link (#lite-turnin=…).' };
    }
    if (params.mb || params.practice) {
      var obj = decodeBase64UrlJson(params.mb || params.practice);
      var url = obj && (obj.u || obj.url || obj.endpoint);
      var packId = obj && String(obj.id || obj.packId || '').trim();
      var secret = obj && String(obj.k || obj.secret || '').trim();
      var exp = obj && String(obj.exp || obj.expiresAt || '').trim();
      var chkFull = validateMailboxEndpoint(url);
      if (!chkFull.ok) return { ok: false, error: chkFull.error };
      if (!MAILBOX_PACK_ID_RE.test(packId)) return { ok: false, error: 'Invalid Class Mailbox Pack ID (PK-…).' };
      if (!MAILBOX_SECRET_RE.test(secret)) return { ok: false, error: 'Invalid Class Mailbox pack secret.' };
      return { ok: true, config: { mode: 'full', endpoint: chkFull.url, packId: packId, secret: secret, expiresAt: exp || '' } };
    }
    if (params.mailbox) {
      var mode = String(params.mailbox).toLowerCase();
      var ep = params.url || params.endpoint || params.u || '';
      var chkM = validateMailboxEndpoint(ep);
      if (!chkM.ok) return { ok: false, error: chkM.error };
      if (mode === 'lite') {
        var code = String(params.code || params.c || '').trim().toUpperCase();
        var key = String(params.key || params.roomKey || params.k || '').trim();
        if (!MAILBOX_ROOM_CODE_RE.test(code)) return { ok: false, error: 'Enter a 4 to 8 character Mailbox Lite room code.' };
        if (!MAILBOX_ROOM_KEY_RE.test(key)) return { ok: false, error: 'Enter a valid Mailbox Lite room encryption key (L1.…).' };
        return { ok: true, config: { mode: 'lite', endpoint: chkM.url, code: code, roomKey: key } };
      }
      if (mode === 'full') {
        var pid = String(params.packId || params.id || '').trim();
        var sec = String(params.secret || params.k || '').trim();
        var expM = String(params.expiresAt || params.exp || '').trim();
        if (!MAILBOX_PACK_ID_RE.test(pid)) return { ok: false, error: 'Enter a valid Class Mailbox Pack ID (PK-…).' };
        if (!MAILBOX_SECRET_RE.test(sec)) return { ok: false, error: 'Enter a valid Class Mailbox pack secret.' };
        return { ok: true, config: { mode: 'full', endpoint: chkM.url, packId: pid, secret: sec, expiresAt: expM || '' } };
      }
    }
    return { ok: false, error: 'Could not find a Class Mailbox or Mailbox Lite link.' };
  }

  function generateSubmissionId() {
    var c = (typeof window !== 'undefined' && window.crypto) || (typeof globalThis !== 'undefined' && globalThis.crypto) || null;
    if (c && typeof c.randomUUID === 'function') return 'SUB-' + c.randomUUID().toLowerCase();
    var bytes = new Uint8Array(16);
    if (c && typeof c.getRandomValues === 'function') c.getRandomValues(bytes);
    else { for (var i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256); }
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    var hex = '';
    for (var j = 0; j < 16; j++) hex += (bytes[j] < 16 ? '0' : '') + bytes[j].toString(16);
    return 'SUB-' + hex.slice(0, 8) + '-' + hex.slice(8, 12) + '-' + hex.slice(12, 16) + '-' + hex.slice(16, 20) + '-' + hex.slice(20);
  }

  function submitFullMathMailbox(opts) {
    var o = opts || {};
    var chk = validateMailboxEndpoint(o.endpoint);
    if (!chk.ok) return Promise.reject(new Error(chk.error));
    var packId = String(o.packId || '').trim();
    var secret = String(o.secret || '').trim();
    if (!MAILBOX_PACK_ID_RE.test(packId)) return Promise.reject(new Error('Invalid Class Mailbox Pack ID.'));
    if (!MAILBOX_SECRET_RE.test(secret)) return Promise.reject(new Error('Invalid Class Mailbox pack secret.'));
    if (o.expiresAt && isFinite(Date.parse(o.expiresAt)) && Date.parse(o.expiresAt) <= Date.now()) {
      return Promise.reject(new Error('This Class Mailbox link has closed. Save your results file to this device instead.'));
    }
    var fn = o.fetch || (typeof window !== 'undefined' && window.fetch) || (typeof fetch === 'function' ? fetch : null);
    if (!fn) return Promise.reject(new Error('Network fetch is not available in this browser.'));
    var prepared = safeJsonParse(JSON.stringify(o.resultObj || {})) || {};
    prepared.lessonId = packId;
    prepared.packet = Object.assign({}, prepared.packet || {}, { id: packId, domain: 'math' });
    var sid = /^SUB-[0-9a-f-]{36}$/i.test(String(o.sid || '')) ? String(o.sid) : generateSubmissionId();
    var submission = {
      kind: 'alloflow-take-home-submission',
      schemaVersion: 1,
      studentName: String(o.studentName || prepared.learner || 'MathExplorer1').slice(0, 80),
      assignmentId: packId,
      submissionDate: prepared.finishedAt || new Date().toISOString(),
      takeHomeResult: prepared,
    };
    var serialized = JSON.stringify(submission);
    var parts = [];
    for (var at = 0; at < serialized.length; at += MAILBOX_FULL_CHUNK_CHARS) {
      parts.push(serialized.slice(at, at + MAILBOX_FULL_CHUNK_CHARS));
    }
    var chain = Promise.resolve(null);
    parts.forEach(function (chunk, idx) {
      chain = chain.then(function () {
        var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
        var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, MAILBOX_TIMEOUT_MS) : null;
        var init = {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          redirect: 'follow',
          credentials: 'omit',
          referrerPolicy: 'no-referrer',
          body: JSON.stringify({
            a: 'putsubmission',
            id: packId,
            k: secret,
            sid: sid,
            part: idx + 1,
            of: parts.length,
            data: chunk,
          }),
        };
        if (ctrl) init.signal = ctrl.signal;
        return Promise.resolve(fn(chk.url, init)).then(function (resp) {
          if (timer !== null) clearTimeout(timer);
          if (!resp || resp.ok === false) throw new Error('Class Mailbox returned HTTP ' + ((resp && resp.status) || 'error') + '.');
          return typeof resp.text === 'function' ? resp.text().then(safeJsonParse) : resp.json();
        }, function () {
          if (timer !== null) clearTimeout(timer);
          var e = new Error('Could not reach Class Mailbox. Saved an offline JSON backup to this device.');
          e.offlineFallback = true;
          throw e;
        }).then(function (data) {
          if (!data || data.ok !== true) throw new Error('Could not turn in to Class Mailbox (' + ((data && data.e) || 'error') + ').');
          return data;
        });
      });
    });
    return chain.then(function (receipt) {
      return { ok: true, sid: sid, filename: String((receipt && receipt.filename) || '').slice(0, 120), parts: parts.length };
    });
  }

  function parseKioskRoster(raw) {
    var s = String(raw || '').trim();
    if (!s) return [];
    var out = [];
    s.split(',').slice(0, 36).forEach(function (tok) {
      var clean = tok.trim();
      if (!clean) return;
      var parts = clean.split(':');
      var code = String(parts[0] || '').replace(/[^\w .-]+/g, '').trim().slice(0, 40);
      var step = Math.max(1, Math.min(13, Math.round(Number(parts[1]) || 1)));
      if (code) out.push({ code: code, step: step });
    });
    return out;
  }

  function mathTextToSpeech(raw) {
    var s = String(raw || '').replace(/\s+/g, ' ').trim();
    if (!s) return '';
    var DENOM_SING = { 2: 'half', 3: 'third', 4: 'fourth', 5: 'fifth', 6: 'sixth', 8: 'eighth', 9: 'ninth', 10: 'tenth', 12: 'twelfth' };
    var DENOM_PLUR = { 2: 'halves', 3: 'thirds', 4: 'fourths', 5: 'fifths', 6: 'sixths', 8: 'eighths', 9: 'ninths', 10: 'tenths', 12: 'twelfths' };
    // Speak fractions naturally (avoid "February third" or "two slash three")
    s = s.replace(/\b(\d{1,2})\s*\/\s*(\d{1,2})\b/g, function (full, nStr, dStr) {
      var n = Number(nStr), d = Number(dStr);
      if (DENOM_SING[d]) return n + ' ' + (n === 1 ? DENOM_SING[d] : DENOM_PLUR[d]);
      return n + ' over ' + d;
    });
    // Speak negative signed numbers clearly (e.g. "-4 + 7" -> "negative 4 plus 7")
    s = s.replace(/(^|[\s(,(?:at|to|from)\s])[-−](\d+(?:\.\d+)?)/g, '$1negative $2');
    // Separate algebra coefficients like 2x -> 2 x
    s = s.replace(/\b(\d+)([a-zA-Z])\b/g, '$1 $2');
    // Speak arrows and math operators clearly
    s = s.replace(/\s*->\s*/g, ' to ');
    s = s.replace(/\s*×\s*/g, ' times ');
    s = s.replace(/\s*÷\s*/g, ' divided by ');
    s = s.replace(/\s*\+\s*/g, ' plus ');
    s = s.replace(/\s+[−-]\s+/g, ' minus ');
    s = s.replace(/<,\s*=,\s*or\s*>/g, 'less than, equal to, or greater than');
    s = s.replace(/\s*<=\s*/g, ' is less than or equal to ');
    s = s.replace(/\s*>=\s*/g, ' is greater than or equal to ');
    s = s.replace(/\s*<\s*/g, ' is less than ');
    s = s.replace(/\s*>\s*/g, ' is greater than ');
    s = s.replace(/\s*=\s*/g, ' equals ');
    return s.replace(/\s+/g, ' ').trim();
  }

  if (typeof window !== 'undefined') {
    window.AlloMathPathwayMailbox = {
      validateEndpoint: validateMailboxEndpoint,
      parseConfig: parseMathMailboxConfig,
      submitFullMailbox: submitFullMathMailbox,
      parseKioskRoster: parseKioskRoster,
      mathTextToSpeech: mathTextToSpeech,
    };
  }

  function $(id) { return document.getElementById(id); }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = String(text);
    return node;
  }

  function clear(node) {
    while (node && node.firstChild) node.removeChild(node.firstChild);
  }

  function safeFileStem(s) {
    return String(s || 'mathexplorer').toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32) || 'mathexplorer';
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
      var rev = url;
      url = '';
      setTimeout(function () { try { URL.revokeObjectURL(rev); } catch (_) {} }, 2500);
    } catch (_) {
      if (a && a.parentNode) { try { a.parentNode.removeChild(a); } catch (__) {} }
      if (url) { try { URL.revokeObjectURL(url); } catch (__) {} }
    }
  }

  function parseHashParams(rawHash) {
    var out = Object.create(null);
    var clean = String(rawHash || '').replace(/^#/, '').trim();
    if (!clean) return out;
    clean.split('&').forEach(function (pair) {
      var idx = pair.indexOf('=');
      if (idx <= 0) return;
      var k = pair.slice(0, idx).trim();
      var v = pair.slice(idx + 1).trim();
      try { k = decodeURIComponent(k).trim(); } catch (_) {}
      try { v = decodeURIComponent(v).trim(); } catch (_) {}
      if (k && k !== '__proto__' && k !== 'constructor' && k !== 'prototype') out[k] = v;
    });
    return out;
  }

  function createAdapterEl(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs && typeof attrs === 'object') {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v == null) return;
        if (k === 'text') { node.textContent = String(v); return; }
        if (k === 'class') { node.className = String(v); return; }
        if (k === 'on' && typeof v === 'object') {
          Object.keys(v).forEach(function (ev) {
            if (typeof v[ev] === 'function') node.addEventListener(ev, v[ev]);
          });
          return;
        }
        if (k === 'hidden' || k === 'disabled' || k === 'checked' || k === 'readOnly' || k === 'required') {
          node[k] = !!v;
          return;
        }
        if (k === 'style') {
          if (typeof v === 'string') node.setAttribute('style', v);
          else if (v && typeof v === 'object') {
            Object.keys(v).forEach(function (sk) { node.style[sk] = v[sk]; });
          }
          return;
        }
        if (k === 'value') { node.value = String(v); return; }
        if (k === 'tabIndex' || k === 'tabindex') { node.tabIndex = Number(v); return; }
        node.setAttribute(k, String(v));
      });
    }
    if (Array.isArray(children)) {
      children.forEach(function (ch) {
        if (ch == null || ch === false) return;
        node.appendChild(typeof ch === 'string' ? document.createTextNode(ch) : ch);
      });
    }
    return node;
  }

  function ensureHeartFastVoice() {
    var existing = window._kokoroFastTTS || window.AlloKokoroFastTTS;
    if (existing && typeof existing.speak === 'function') {
      return Promise.resolve(existing);
    }
    if (heartFastLoaderPromise) return heartFastLoaderPromise;
    heartFastLoaderPromise = new Promise(function (resolve) {
      try {
        var s = document.createElement('script');
        s.src = 'kokoro_fast_tts_loader.js';
        s.async = true;
        s.onload = function () {
          var loaded = window._kokoroFastTTS || window.AlloKokoroFastTTS;
          resolve((loaded && typeof loaded.speak === 'function') ? loaded : null);
        };
        s.onerror = function () { resolve(null); };
        document.head.appendChild(s);
      } catch (_) {
        resolve(null);
      }
    });
    return heartFastLoaderPromise;
  }

  function init() {
    var bank = window.AlloMathPathwayBank;
    var engine = window.AlloMathPathway;
    var manips = window.AlloPacketManipulatives;
    var liteApi = window.AlloPacketMailboxLiteTurnIn;
    var syncApi = window.AlloDistrictSync;
    if (!bank || !engine || !manips) return;

    var rawHash = (window.location && window.location.hash) || '';
    var hashParams = parseHashParams(rawHash);
    var hasSensitiveHash = !!(hashParams.student || hashParams.learner || hashParams['lite-turnin'] || hashParams.mb || hashParams.practice || hashParams.mailbox || hashParams.hub || hashParams.token || hashParams.syncToken || hashParams.kiosk || hashParams.roster);
    if (hasSensitiveHash) {
      try {
        if (window.history && typeof window.history.replaceState === 'function') {
          window.history.replaceState(null, '', window.location.pathname + window.location.search);
        }
      } catch (_) {}
    }

    var profile = null;
    try {
      var savedRaw = window.localStorage ? window.localStorage.getItem(engine.STORAGE_KEY) : null;
      if (savedRaw) profile = engine.importBackpack(savedRaw);
    } catch (_) {}
    if (!profile) {
      profile = engine.createProfile({
        learnerCode: hashParams.student || hashParams.learner || 'MathExplorer1',
        startStep: Number(hashParams.step) || 1,
      });
    } else {
      if (hashParams.student || hashParams.learner) {
        profile.learnerCode = String(hashParams.student || hashParams.learner).trim().slice(0, 40) || profile.learnerCode;
      }
      if (hashParams.step && isFinite(Number(hashParams.step))) {
        var reqStep = Math.max(1, Math.min(bank.MILESTONES.length, Math.round(Number(hashParams.step))));
        profile.currentStep = reqStep;
        if (profile.milestones && profile.milestones[reqStep]) profile.milestones[reqStep].unlocked = true;
      }
    }

    var syncClient = (syncApi && typeof syncApi.createClient === 'function') ? syncApi.createClient() : null;
    var bootHubToken = hashParams.syncToken || hashParams.token || '';
    if (syncClient && hashParams.hub && bootHubToken) {
      try {
        syncClient.configure({
          endpointUrl: hashParams.hub,
          token: bootHubToken,
          mode: (hashParams.syncMode || hashParams.hubMode) === 'apps_script' ? 'apps_script' : 'self_hosted',
        });
      } catch (_) {}
    }

    var state = {
      mode: 'practice', // 'practice' | 'placement' | 'warmup' | 'capstone'
      placement: null,
      warmup: null,
      capstone: null,
      kioskRoster: parseKioskRoster(hashParams.kiosk || hashParams.roster),
      kioskProfiles: Object.create(null),
      kioskScratchpads: Object.create(null),
      kioskActiveCode: '',
      kioskRestoredCount: 0,
      freshPoolByStep: Object.create(null),
      freshItemsByStep: Object.create(null),
      strategyWallOpen: false,
      activeStep: profile.currentStep,
      activeItem: null,
      branchState: null,
      supportsUsed: [],
      zenMode: !!(hashParams.student || hashParams.learner || hashParams['lite-turnin'] || hashParams.mb || hashParams.mailbox || hashParams.zen === '1'),
      autoRead: Boolean(profile.autoRead),
      naturalVoice: Boolean(profile.naturalVoice),
      quietChimes: false,
      celebration: null,
      lastActivityTs: Date.now(),
      mailbox: null,
      sendingMailbox: false,
      lastMailboxFailed: false,
      rememberDevice: false,
    };

    try {
      state.rememberDevice = !!(window.localStorage && window.localStorage.getItem(engine.STORAGE_KEY));
    } catch (_) {}

    function markActive() { state.lastActivityTs = Date.now(); }

    function getKioskSessionKey() {
      if (!state.kioskRoster || !state.kioskRoster.length) return '';
      var sig = state.kioskRoster.map(function (r) {
        return String(r.code || '').toLowerCase() + ':' + r.step;
      }).join(',').slice(0, 180);
      return 'alloflow-kiosk-session/math/' + sig;
    }

    function saveKioskSession() {
      var key = getKioskSessionKey();
      if (!key) return;
      try {
        if (!window.sessionStorage) return;
        if (state.kioskActiveCode) {
          var ak = state.kioskActiveCode.toLowerCase();
          state.kioskProfiles[ak] = profile;
          if ($('mpw-scratchpad-input')) state.kioskScratchpads[ak] = String($('mpw-scratchpad-input').value || '');
        }
        var serialized = Object.create(null);
        Object.keys(state.kioskProfiles).forEach(function (k) {
          if (state.kioskProfiles[k]) serialized[k] = engine.exportBackpack(state.kioskProfiles[k]);
        });
        window.sessionStorage.setItem(key, JSON.stringify({
          profiles: serialized,
          scratchpads: state.kioskScratchpads,
        }));
      } catch (_) {}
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
        if (!parsed || typeof parsed !== 'object') return;
        var restored = 0;
        if (parsed.profiles && typeof parsed.profiles === 'object') {
          Object.keys(parsed.profiles).forEach(function (k) {
            var p = engine.importBackpack(parsed.profiles[k]);
            if (p) {
              state.kioskProfiles[k] = p;
              if ((Array.isArray(p.attemptHistory) && p.attemptHistory.length > 0) || Number(p.activeSeconds || 0) > 0 || (p.capstones && Object.keys(p.capstones).length > 0)) {
                restored += 1;
              }
            }
          });
        }
        if (parsed.scratchpads && typeof parsed.scratchpads === 'object') {
          Object.keys(parsed.scratchpads).forEach(function (k) {
            state.kioskScratchpads[k] = String(parsed.scratchpads[k] || '').slice(0, 4000);
          });
        }
        state.kioskRestoredCount = restored;
      } catch (_) {}
    }

    function clearKioskSession() {
      var key = getKioskSessionKey();
      state.kioskProfiles = Object.create(null);
      state.kioskScratchpads = Object.create(null);
      state.kioskActiveCode = '';
      state.kioskRestoredCount = 0;
      if ($('mpw-scratchpad-input')) $('mpw-scratchpad-input').value = '';
      try { if (key && window.sessionStorage) window.sessionStorage.removeItem(key); } catch (_) {}
      setFeedback('Cleared this tab\'s station session. Ready for a new group.', '');
      renderRosterKiosk();
    }

    restoreKioskSession();

    function persistIfEnabled() {
      saveKioskSession();
      if (!state.rememberDevice) return;
      try {
        if (window.localStorage) window.localStorage.setItem(engine.STORAGE_KEY, engine.exportBackpack(profile));
      } catch (_) {}
    }

    function playChime(kind) {
      if (state.quietChimes) return;
      try {
        var Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        var ctx = new Ctx();
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = 'sine';
        var freqs = kind === 'milestone' ? [523.25, 659.25, 783.99] : [587.33, 783.99];
        var t = ctx.currentTime;
        freqs.forEach(function (f, i) { osc.frequency.setValueAtTime(f, t + i * 0.11); });
        gain.gain.setValueAtTime(0.08, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + freqs.length * 0.12 + 0.15);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + freqs.length * 0.12 + 0.18);
        setTimeout(function () { try { ctx.close(); } catch (_) {} }, 700);
      } catch (_) {}
    }

    function stopSpeech() {
      try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (_) {}
      try {
        var ft = window._kokoroFastTTS || window.AlloKokoroFastTTS;
        if (ft && typeof ft.stop === 'function') ft.stop();
      } catch (_) {}
    }

    function speakText(text) {
      var clean = mathTextToSpeech(text);
      if (!clean) return;
      stopSpeech();
      var voiceRate = profile.calmPace ? 0.8 : 0.96;
      if (state.naturalVoice) {
        ensureHeartFastVoice().then(function (tts) {
          if (tts && typeof tts.speak === 'function') {
            var readyP = (typeof tts.init === 'function' && (!tts.isVoiceReady || !tts.isVoiceReady(HEART_FAST_VOICE_ID)))
              ? Promise.resolve(tts.init(null, HEART_FAST_VOICE_ID)).catch(function () { return null; })
              : Promise.resolve(true);
            readyP.then(function () {
              return Promise.resolve(tts.speak(clean, HEART_FAST_VOICE_ID, voiceRate)).then(function (url) {
                if (typeof url === 'string' && typeof tts.play === 'function') tts.play(url, 1.0, 1.0);
              });
            }).catch(function () { speakBrowser(clean); });
            return;
          }
          speakBrowser(clean);
        });
      } else {
        speakBrowser(clean);
      }
    }

    function speakBrowser(text) {
      try {
        if (!window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== 'function') return;
        var u = new window.SpeechSynthesisUtterance(text);
        u.lang = 'en-US';
        u.rate = profile.calmPace ? 0.8 : 0.94;
        window.speechSynthesis.speak(u);
      } catch (_) {}
    }

    function setFeedback(msg, tone) {
      var box = $('mpw-feedback');
      if (!box) return;
      if (!msg) { box.hidden = true; box.textContent = ''; box.className = 'pw-feedback'; return; }
      box.hidden = false;
      box.textContent = msg;
      box.className = 'pw-feedback' + (tone ? (' is-' + tone) : '');
    }

    function updateUsageStrip() {
      var mins = engine.getWeeklyActiveMinutes(profile);
      var goal = profile.weeklyGoalMin || 45;
      if ($('mpw-usage-text')) {
        $('mpw-usage-text').textContent = 'Weekly active math time: ' + mins + ' of ' + goal + ' min (pauses automatically when idle)';
      }
      if ($('mpw-zen-meta')) {
        var ms = bank.getMilestone(profile.currentStep);
        var stInfo = profile.milestones[ms.step] || { completedIds: [] };
        var lit = (stInfo.completedIds || []).length;
        var tot = (ms.items || []).length || 3;
        $('mpw-zen-meta').textContent = profile.learnerCode + ' · Step ' + ms.step + ': ' + ms.name + ' · ' + lit + '/' + tot + ' lanterns';
      }
      if ($('mpw-open-warmup')) {
        $('mpw-open-warmup').hidden = !!profile.untimedMode;
        $('mpw-open-warmup').disabled = !!profile.untimedMode;
      }
      if ($('mpw-fresh-pool')) {
        var curP = state.freshPoolByStep[state.activeStep || profile.currentStep] || 0;
        $('mpw-fresh-pool').textContent = curP > 0 ? ('Load fresh problems (Pool ' + (curP + 1) + ')') : 'Load fresh problems';
      }
    }

    function populateLanguageSelect() {
      var selL = $('mpw-home-lang');
      var bi = window.AlloPacketStationBilingual;
      if (!selL || !bi) return;
      clear(selL);
      var enOpt = el('option', '', 'English');
      enOpt.value = 'en';
      selL.appendChild(enOpt);
      var langs = Array.isArray(bi.ALL_LANGUAGES) ? bi.ALL_LANGUAGES : (Array.isArray(bi.SUPPORTED_LANGUAGES) ? bi.SUPPORTED_LANGUAGES : []);
      var labels = bi.LANGUAGES || {};
      langs.forEach(function (code) {
        var meta = labels[code];
        var label = meta && (meta.nativeName || meta.name) ? ((meta.name || code) + (meta.nativeName ? (' (' + meta.nativeName + ')') : '')) : code.toUpperCase();
        var opt = el('option', '', label);
        opt.value = code;
        if (profile.homeLanguage === code) opt.selected = true;
        selL.appendChild(opt);
      });
    }

    function renderBilingualNote() {
      var note = $('mpw-bilingual-note');
      var bi = window.AlloPacketStationBilingual;
      if (!note) return;
      var lang = profile.homeLanguage || 'en';
      if (lang === 'en' || !bi) {
        note.hidden = true;
        note.textContent = '';
        return;
      }
      var actId = (state.activeItem && state.activeItem.activity) || 'manip_fraction_bars';
      var dirText = '';
      try {
        if (typeof bi.bilingualBundle === 'function') {
          var bnd = bi.bilingualBundle([lang], null, [actId], 'file');
          if (bnd && bnd.packs && bnd.packs[lang] && bnd.packs[lang].directions && bnd.packs[lang].directions[actId]) {
            dirText = bnd.packs[lang].directions[actId];
          }
        }
      } catch (_) {}
      if (!dirText && bi.CHECK_INTROS && bi.CHECK_INTROS[lang]) dirText = bi.CHECK_INTROS[lang];
      if (!dirText) {
        note.hidden = true;
        note.textContent = '';
        return;
      }
      note.hidden = false;
      note.textContent = dirText;
    }

    function renderStrategyWall() {
      var drawer = $('mpw-strategy-wall-drawer');
      if (!drawer) return;
      clear(drawer);
      if (!state.strategyWallOpen) {
        drawer.hidden = true;
        return;
      }
      drawer.hidden = false;
      drawer.appendChild(el('h2', '', 'Visual Math Strategy Anchor Wall'));
      drawer.appendChild(el('p', 'hint', 'Non-spoiler Concrete → Visual → Abstract reminders across all 5 math strands. Listen aloud or jump directly to practice any strategy.'));
      var grid = el('div', 'mpw-strategy-grid');
      (bank.STRATEGY_CARDS || []).forEach(function (card) {
        var box = el('article', 'mpw-strategy-card');
        box.setAttribute('data-strategy-card', card.id);
        box.appendChild(el('h3', '', card.title));
        box.appendChild(el('p', '', 'Concrete: ' + card.concrete));
        box.appendChild(el('p', '', 'Visual: ' + card.visual));
        box.appendChild(el('p', '', 'Abstract: ' + card.abstract));
        box.appendChild(el('p', 'hint', 'Watch for: ' + card.watchFor));
        var row = el('div', 'pw-alert-actions');
        var hearBtn = el('button', 'pw-btn pw-btn-quiet', 'Hear strategy');
        hearBtn.type = 'button';
        hearBtn.addEventListener('click', function () {
          speakText(card.title + '. ' + card.concrete + ' ' + card.visual + ' ' + card.abstract);
        });
        var goBtn = el('button', 'pw-btn', 'Practice Step ' + card.step);
        goBtn.type = 'button';
        goBtn.addEventListener('click', function () {
          profile.currentStep = card.step;
          if (profile.milestones[card.step]) profile.milestones[card.step].unlocked = true;
          state.strategyWallOpen = false;
          if ($('mpw-open-strategy-wall')) $('mpw-open-strategy-wall').setAttribute('aria-expanded', 'false');
          renderStrategyWall();
          loadNextPractice({ step: card.step });
        });
        row.appendChild(hearBtn);
        row.appendChild(goBtn);
        box.appendChild(row);
        grid.appendChild(box);
      });
      drawer.appendChild(grid);
    }

    function renderDiagnostics() {
      var host = $('mpw-diagnostics-host');
      if (!host || typeof engine.summarizeDiagnostics !== 'function') return;
      clear(host);
      var diag = engine.summarizeDiagnostics(profile);
      var FRIENDLY_TAGS = {
        diag_added_denoms: 'Added denominators instead of finding common piece size',
        diag_additive_equiv: 'Added same amount to top & bottom instead of matching shaded length',
        showDigital: 'Used digital clock peek scaffold before solving',
      };
      var wrap = el('div', 'mpw-diag-grid');
      var c1 = el('div', 'pw-diag-card');
      c1.appendChild(el('strong', '', 'First-Try Independent CRA Mastery'));
      c1.appendChild(el('p', '', diag.totalAttempts ? (diag.firstTryPct + '% across ' + diag.totalAttempts + ' attempt(s) · Guided wins: ' + diag.guidedWins + ' · Worked-model wins: ' + diag.lessonWins) : 'Solve visual math problems to build diagnostic telemetry.'));
      wrap.appendChild(c1);

      var c2 = el('div', 'pw-diag-card');
      c2.appendChild(el('strong', '', 'Fluency & Word-Problem Transfer'));
      c2.appendChild(el('p', '', (diag.latestSprint
        ? ('Sprint: ' + diag.latestSprint.automatic + '/' + diag.latestSprint.total + ' automatic (≤3.5s) · ' + diag.latestSprint.buildingSpeed + ' building speed')
        : 'No fluency sprint yet (skipped in Untimed mode)') + ' · Word-Problem Capstones passed: ' + (diag.capstonesPassed || 0) + '/13'));
      wrap.appendChild(c2);

      var tagKeys = Object.keys(diag.supportTagCounts || {});
      if (tagKeys.length) {
        var c3 = el('div', 'pw-diag-card');
        c3.appendChild(el('strong', '', 'Detected Concept Scaffolds & Misconceptions'));
        var ul = el('ul');
        tagKeys.forEach(function (k) {
          ul.appendChild(el('li', '', (FRIENDLY_TAGS[k] || k) + ' (' + diag.supportTagCounts[k] + '×)'));
        });
        c3.appendChild(ul);
        wrap.appendChild(c3);
      }
      host.appendChild(wrap);
    }

    function renderWorldScene() {
      var host = $('mpw-world-scene');
      if (!host) return;
      clear(host);
      if (typeof document.createElementNS !== 'function') return;
      var ms = bank.getMilestone(state.activeStep || profile.currentStep);
      var stInfo = profile.milestones[ms.step] || { completedIds: [] };
      var total = Math.max(1, (ms.items || []).length);
      var lit = Math.min(total, (stInfo.completedIds || []).length);
      var themes = {
        number_place_value: { sky: '#e0f2fe', hill1: '#bae6fd', hill2: '#7dd3fc', label: 'Place Value Valley' },
        operations_arrays: { sky: '#dcfce7', hill1: '#bbf7d0', hill2: '#86efac', label: 'Array Meadow' },
        fractions_equivalence: { sky: '#ede9fe', hill1: '#ddd6fe', hill2: '#c4b5fd', label: 'Fraction Bridge' },
        time_measurement: { sky: '#fef3c7', hill1: '#fde68a', hill2: '#fcd34d', label: 'Clockwork Harbor' },
        algebra_integers: { sky: '#e0e7ff', hill1: '#c7d2fe', hill2: '#a5b4fc', label: 'Algebra Peak' },
      };
      var th = themes[ms.strand] || themes.number_place_value;
      var ns = 'http://www.w3.org/2000/svg';
      var svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('viewBox', '0 0 640 120');
      svg.setAttribute('class', 'mpw-world-svg');
      svg.setAttribute('role', 'img');
      svg.setAttribute('aria-label', th.label + ' — Step ' + ms.step + ': ' + lit + ' of ' + total + ' math lanterns lit');
      function add(tag, attrs, txt) {
        var n = document.createElementNS(ns, tag);
        Object.keys(attrs).forEach(function (k) { n.setAttribute(k, String(attrs[k])); });
        if (txt != null) n.textContent = txt;
        svg.appendChild(n);
        return n;
      }
      add('rect', { x: 0, y: 0, width: 640, height: 120, fill: th.sky });
      add('path', { d: 'M0,92 Q160,54 320,84 T640,78 L640,120 L0,120 Z', fill: th.hill1 });
      add('path', { d: 'M0,104 Q210,76 420,98 T640,94 L640,120 L0,120 Z', fill: th.hill2 });
      add('path', { d: 'M54,84 Q320,66 586,84', fill: 'none', stroke: '#475569', 'stroke-width': 2.5, 'stroke-dasharray': '6 5' });
      add('text', { x: 18, y: 24, fill: '#0f172a', 'font-size': 13, 'font-weight': 700 }, th.label + ' · Step ' + ms.step + ': ' + ms.name);
      add('text', { x: 622, y: 24, fill: '#334155', 'font-size': 12, 'font-weight': 700, 'text-anchor': 'end' }, lit + '/' + total + ' lanterns lit');
      for (var i = 0; i < total; i++) {
        var cx = total === 1 ? 320 : Math.round(96 + (i / (total - 1)) * 448);
        var cy = 72;
        var isLit = i < lit;
        if (isLit) add('circle', { cx: cx, cy: cy, r: 22, fill: '#fde047', opacity: '0.45' });
        add('rect', { x: cx - 10, y: cy - 13, width: 20, height: 24, rx: 6, fill: isLit ? '#f59e0b' : '#ffffff', stroke: '#334155', 'stroke-width': 2 });
        add('circle', { cx: cx, cy: cy - 1, r: 4.5, fill: isLit ? '#fffbeb' : '#cbd5e1' });
        add('text', { x: cx, y: cy + 28, fill: '#0f172a', 'font-size': 11, 'font-weight': 700, 'text-anchor': 'middle' }, String(i + 1));
      }
      host.appendChild(svg);
    }

    function renderRosterKiosk() {
      var host = $('mpw-roster-kiosk');
      if (!host) return;
      clear(host);
      if (!state.kioskRoster || !state.kioskRoster.length) {
        host.hidden = true;
        return;
      }
      host.hidden = false;
      host.appendChild(el('h2', '', 'Tap Your Math Explorer Card to Start'));
      host.appendChild(el('p', 'hint', 'Shared Chromebook Quick Picker — tap your code card to launch straight into your visual math step.'));
      if (state.kioskRestoredCount > 0) {
        host.appendChild(el('p', 'hint', 'Restored ' + state.kioskRestoredCount + ' ' + (state.kioskRestoredCount === 1 ? 'learner' : 'learners') + ' from this tab\'s station session (wipes automatically when tab closes).'));
      }
      var icons = ['🦊', '🦉', '🐢', '🐬', '🐻', '🦋', '🦌', '🐧', '🐝', '🐋', '🐦', '🦝'];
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
            var prevKey = state.kioskActiveCode.toLowerCase();
            state.kioskProfiles[prevKey] = profile;
            if ($('mpw-scratchpad-input')) state.kioskScratchpads[prevKey] = String($('mpw-scratchpad-input').value || '');
          }
          if (state.kioskProfiles[kKey]) {
            profile = state.kioskProfiles[kKey];
          } else {
            profile = engine.createProfile({
              learnerCode: entry.code,
              startStep: entry.step,
              homeLanguage: profile.homeLanguage,
              untimedMode: profile.untimedMode,
              naturalVoice: state.naturalVoice,
              calmPace: profile.calmPace,
              autoRead: state.autoRead,
            });
            state.kioskProfiles[kKey] = profile;
          }
          state.kioskActiveCode = entry.code;
          state.celebration = null;
          state.lastMailboxFailed = false;
          state.supportsUsed = [];
          if ($('mpw-scratchpad-input')) $('mpw-scratchpad-input').value = state.kioskScratchpads[kKey] || '';
          if ($('mpw-scratchpad-box')) $('mpw-scratchpad-box').hidden = true;
          if ($('mpw-toggle-scratchpad')) $('mpw-toggle-scratchpad').setAttribute('aria-expanded', 'false');
          if ($('mpw-zen-scratchpad')) $('mpw-zen-scratchpad').setAttribute('aria-expanded', 'false');
          if ($('mpw-learner-code')) $('mpw-learner-code').value = profile.learnerCode;
          saveKioskSession();
          host.hidden = true;
          setZenMode(true);
          setFeedback('Welcome, ' + profile.learnerCode + '! Starting at Step ' + profile.currentStep + '.', 'good');
          loadNextPractice({ step: profile.currentStep });
        });
        grid.appendChild(tile);
      });
      host.appendChild(grid);
      if (state.kioskActiveCode) state.kioskProfiles[state.kioskActiveCode.toLowerCase()] = profile;
      var practicedProfiles = Object.keys(state.kioskProfiles).map(function (k) { return state.kioskProfiles[k]; }).filter(function (p) {
        return p && ((Array.isArray(p.attemptHistory) && p.attemptHistory.length > 0)
          || Number(p.activeSeconds || 0) > 0
          || (p.capstones && Object.keys(p.capstones).length > 0));
      });
      if (practicedProfiles.length) {
        var kFoot = el('div', 'pw-alert-actions');
        var csvAllBtn = el('button', 'pw-btn', 'Download All Station Results (.csv · ' + practicedProfiles.length + ' ' + (practicedProfiles.length === 1 ? 'learner' : 'learners') + ')');
        csvAllBtn.type = 'button';
        csvAllBtn.setAttribute('data-kiosk-export-all', 'csv');
        csvAllBtn.addEventListener('click', function () {
          var header = '';
          var bodyLines = [];
          practicedProfiles.forEach(function (p) {
            var lines = String(engine.buildCsvExport(p) || '').split(/\r?\n/).filter(Boolean);
            if (!lines.length) return;
            if (!header) header = lines[0];
            bodyLines = bodyLines.concat(lines.slice(1));
          });
          if (header) {
            downloadBlob('math-kiosk-station-results.csv', [header].concat(bodyLines).join('\r\n') + '\r\n', 'text/csv;charset=utf-8');
          }
        });
        var jsonAllBtn = el('button', 'pw-btn pw-btn-quiet', 'Download All Station Bundle (.json)');
        jsonAllBtn.type = 'button';
        jsonAllBtn.setAttribute('data-kiosk-export-all', 'json');
        jsonAllBtn.addEventListener('click', function () {
          var bundle = {
            kind: 'alloflow-kiosk-station-bundle',
            domain: 'math',
            exportedAt: new Date().toISOString(),
            sessions: practicedProfiles.map(function (p) { return engine.buildTakeHomeResult(p); }),
          };
          downloadBlob('math-kiosk-station-bundle.json', JSON.stringify(bundle, null, 2), 'application/json;charset=utf-8');
        });
        var clearSessBtn = el('button', 'pw-btn pw-btn-quiet', 'Reset Station Session');
        clearSessBtn.type = 'button';
        clearSessBtn.setAttribute('data-kiosk-clear-session', '1');
        clearSessBtn.addEventListener('click', clearKioskSession);
        kFoot.appendChild(csvAllBtn);
        kFoot.appendChild(jsonAllBtn);
        kFoot.appendChild(clearSessBtn);
        host.appendChild(kFoot);
      }
    }

    function openCapstone() {
      if (typeof bank.getCapstoneForStep !== 'function') return;
      var s = state.activeStep || profile.currentStep || 1;
      var items = bank.getCapstoneForStep(s);
      if (!items.length) return;
      state.mode = 'capstone';
      state.capstone = {
        step: s,
        items: items,
        idx: 0,
        results: [],
        hintShown: false,
        done: false,
        entry: null,
      };
      setFeedback('Apply Step ' + s + ' visual math strategies to 2 real-world word problems.', '');
      renderStage();
      if (state.autoRead && items[0]) speakText(items[0].prompt);
    }

    function openWarmup() {
      if (profile.untimedMode) {
        setFeedback('Untimed mode is on, so timed fluency warm-ups are skipped.', '');
        return;
      }
      var deck = engine.buildAutomaticityWarmup(state.activeStep || profile.currentStep);
      state.mode = 'warmup';
      state.warmup = {
        deck: deck,
        idx: 0,
        results: [],
        cardStartTs: Date.now(),
        done: false,
        summary: null,
      };
      setFeedback('Calm 10-card mental-math warm-up: accuracy always comes first!', '');
      renderStage();
      if (state.autoRead && deck && Array.isArray(deck.cards) && deck.cards[0]) {
        speakText(deck.cards[0].prompt);
      }
    }

    function setZenMode(on) {
      state.zenMode = !!on;
      document.body.classList.toggle('pw-zen-mode', state.zenMode);
      if ($('mpw-zen-bar')) $('mpw-zen-bar').hidden = !state.zenMode;
      if ($('mpw-start-section')) $('mpw-start-section').hidden = state.zenMode;
      if ($('mpw-enter-zen')) $('mpw-enter-zen').setAttribute('aria-pressed', state.zenMode ? 'true' : 'false');
      if ($('mpw-toggle-zen')) $('mpw-toggle-zen').setAttribute('aria-expanded', state.zenMode ? 'false' : 'true');
      if ($('mpw-zen-switch')) $('mpw-zen-switch').hidden = !(state.kioskRoster && state.kioskRoster.length);
      updateUsageStrip();
    }

    function loadNextPractice(opts) {
      state.mode = 'practice';
      state.placement = null;
      var step = (opts && opts.step) || profile.currentStep || 1;
      var extraItems = state.freshItemsByStep[step] || null;
      var pick = engine.pickNextItem(profile, { step: step, extraItems: extraItems });
      if (!pick) return;
      state.activeStep = pick.step;
      state.activeItem = pick.item;
      state.branchState = engine.createBranchState(pick.item, pick.step);
      state.supportsUsed = [];
      renderAll();
      if (state.autoRead && pick.item && pick.item.prompt) speakText(pick.item.prompt);
    }

    function renderCelebration() {
      var host = $('mpw-celebration-host');
      if (!host) return;
      clear(host);
      if (!state.celebration) { host.hidden = true; return; }
      host.hidden = false;
      var c = state.celebration;
      var card = el('div', 'pw-celebration-card');
      card.appendChild(el('strong', '', c.title));
      card.appendChild(el('p', '', c.body));
      var actions = el('div', 'pw-alert-actions');
      var cont = el('button', 'pw-btn pw-btn-primary', 'Continue to Step ' + profile.currentStep);
      cont.type = 'button';
      cont.addEventListener('click', function () {
        state.celebration = null;
        loadNextPractice({ step: profile.currentStep });
      });
      var certBtn = el('button', 'pw-btn pw-btn-quiet', 'Preview Milestone Certificate');
      certBtn.type = 'button';
      certBtn.addEventListener('click', function () {
        renderPrintableCertificate(engine.buildMilestoneCertificate(profile, c.step));
      });
      var capBtn = el('button', 'pw-btn', 'Try Step ' + c.step + ' Word-Problem Check');
      capBtn.type = 'button';
      capBtn.addEventListener('click', function () {
        state.celebration = null;
        state.activeStep = c.step;
        openCapstone();
      });
      actions.appendChild(cont);
      actions.appendChild(capBtn);
      actions.appendChild(certBtn);
      card.appendChild(actions);
      host.appendChild(card);
    }

    function renderStage() {
      var host = $('mpw-stage-host');
      var pill = $('mpw-phase-pill');
      var banner = $('mpw-phase-banner');
      if (!host) return;
      clear(host);

      if (state.mode === 'capstone' && state.capstone) {
        if (banner) banner.hidden = true;
        var cap = state.capstone;
        var capBox = el('div', 'mpw-warmup-box');
        capBox.setAttribute('data-mpw-capstone', String(cap.step));
        if (cap.done && cap.entry) {
          if (pill) pill.textContent = 'Word-Problem Transfer Complete · Step ' + cap.step;
          capBox.appendChild(el('h3', '', cap.entry.passed ? 'Word-Problem Transfer Mastered!' : 'Word-Problem Check Complete'));
          capBox.appendChild(el('p', '', 'Solved ' + cap.entry.correct + ' of ' + cap.entry.total + ' real-world problems for Step ' + cap.step + '.'));
          var cActs = el('div', 'pw-alert-actions');
          var backC = el('button', 'pw-btn pw-btn-primary', 'Return to Visual Math Stage');
          backC.type = 'button';
          backC.addEventListener('click', function () {
            state.capstone = null;
            loadNextPractice({ step: profile.currentStep });
          });
          var retryC = el('button', 'pw-btn', 'Try Word-Problem Check again');
          retryC.type = 'button';
          retryC.addEventListener('click', openCapstone);
          cActs.appendChild(backC);
          cActs.appendChild(retryC);
          capBox.appendChild(cActs);
          host.appendChild(capBox);
          return;
        }
        var curC = cap.items[cap.idx];
        if (pill) pill.textContent = 'Word-Problem Transfer · Step ' + cap.step + ' (' + (cap.idx + 1) + ' of ' + cap.items.length + ')';
        capBox.appendChild(el('span', 'mpw-metric-chip', 'Schema: ' + curC.schema));
        capBox.appendChild(el('p', 'mn-prompt', curC.prompt));
        if (cap.hintShown && curC.hint) {
          capBox.appendChild(el('p', 'mpw-phase-banner', 'Visual Strategy Clue: ' + curC.hint));
        }
        var cGrid = el('div', 'mpw-placement-choices');
        curC.choices.forEach(function (ch, idx) {
          var b = el('button', '', (idx + 1) + '. ' + ch);
          b.type = 'button';
          b.setAttribute('data-mpw-choice-idx', String(idx + 1));
          b.addEventListener('click', function () {
            markActive();
            var isOk = String(ch) === String(curC.answer);
            if (!isOk && !cap.hintShown) {
              cap.hintShown = true;
              setFeedback('Look at the schema clue and try once more!', 'warn');
              renderStage();
              return;
            }
            cap.results.push({ id: curC.id, correct: isOk });
            playChime(isOk ? 'ok' : '');
            setFeedback(isOk ? ('Nice transfer! ' + curC.explain) : ('Strategy check: ' + curC.explain), isOk ? 'good' : 'warn');
            cap.idx += 1;
            cap.hintShown = false;
            if (cap.idx >= cap.items.length) {
              cap.done = true;
              cap.entry = typeof engine.recordCapstoneAttempt === 'function'
                ? engine.recordCapstoneAttempt(profile, cap.step, cap.results)
                : { step: cap.step, correct: cap.results.filter(function (r) { return r.correct; }).length, total: cap.results.length, passed: cap.results.every(function (r) { return r.correct; }) };
              persistIfEnabled();
              renderDiagnostics();
              if (cap.entry.passed) playChime('milestone');
            }
            renderStage();
            if (state.autoRead && !cap.done && cap.items[cap.idx]) speakText(cap.items[cap.idx].prompt);
          });
          cGrid.appendChild(b);
        });
        capBox.appendChild(cGrid);
        var cFoot = el('div', 'pw-alert-actions');
        var readC = el('button', 'pw-btn pw-btn-quiet', 'Read problem aloud');
        readC.type = 'button';
        readC.addEventListener('click', function () { speakText(curC.prompt); });
        var exitC = el('button', 'pw-btn pw-btn-quiet', 'Back to Visual Manipulatives');
        exitC.type = 'button';
        exitC.addEventListener('click', function () {
          state.capstone = null;
          loadNextPractice({ step: state.activeStep });
        });
        cFoot.appendChild(readC);
        cFoot.appendChild(exitC);
        capBox.appendChild(cFoot);
        host.appendChild(capBox);
        return;
      }

      if (state.mode === 'warmup' && state.warmup) {
        if (banner) banner.hidden = true;
        var wu = state.warmup;
        var boxW = el('div', 'mpw-warmup-box');
        boxW.setAttribute('data-mpw-warmup', 'true');
        if (wu.done && wu.summary) {
          if (pill) pill.textContent = 'Warm-Up Complete · ' + wu.deck.title;
          boxW.appendChild(el('h3', '', 'Fluency Warm-Up Complete!'));
          var sumW = el('div', 'mpw-warmup-summary');
          var chips = el('div', 'mpw-warmup-metrics');
          chips.appendChild(el('span', 'mpw-metric-chip', 'Accurate & automatic (≤3.5s): ' + wu.summary.automatic + '/' + wu.summary.total));
          chips.appendChild(el('span', 'mpw-metric-chip', 'Accurate, building speed: ' + wu.summary.buildingSpeed));
          chips.appendChild(el('span', 'mpw-metric-chip', 'Practice again: ' + wu.summary.needsReview));
          sumW.appendChild(chips);
          boxW.appendChild(sumW);
          var wActs = el('div', 'pw-alert-actions');
          var retBtn = el('button', 'pw-btn pw-btn-primary', 'Return to Visual Math Stage');
          retBtn.type = 'button';
          retBtn.addEventListener('click', function () {
            state.warmup = null;
            loadNextPractice({ step: profile.currentStep });
          });
          var againBtn = el('button', 'pw-btn', 'Run another warm-up');
          againBtn.type = 'button';
          againBtn.addEventListener('click', openWarmup);
          wActs.appendChild(retBtn);
          wActs.appendChild(againBtn);
          boxW.appendChild(wActs);
          host.appendChild(boxW);
          return;
        }
        var card = wu.deck.cards[wu.idx];
        if (pill) pill.textContent = wu.deck.title + ' · Card ' + (wu.idx + 1) + ' of ' + wu.deck.cards.length;
        boxW.appendChild(el('p', 'mpw-warmup-prompt', card.prompt));
        var wGrid = el('div', 'mpw-placement-choices');
        card.choices.forEach(function (ch, idx) {
          var b = el('button', '', (idx + 1) + '. ' + ch);
          b.type = 'button';
          b.setAttribute('data-mpw-choice-idx', String(idx + 1));
          b.addEventListener('click', function () {
            markActive();
            var msTaken = Math.max(50, Date.now() - wu.cardStartTs);
            var isOk = String(ch) === String(card.answer);
            wu.results.push({ id: card.id, correct: isOk, ms: msTaken });
            playChime(isOk ? 'ok' : '');
            if (!isOk && card.hint) setFeedback('Tip: ' + card.hint, 'warn');
            else setFeedback('', '');
            wu.idx += 1;
            if (wu.idx >= wu.deck.cards.length) {
              wu.done = true;
              wu.summary = engine.recordWarmupSprint(profile, wu.results, wu.deck.step);
              persistIfEnabled();
              playChime('milestone');
            } else {
              wu.cardStartTs = Date.now();
            }
            renderStage();
            if (state.autoRead && !wu.done && wu.deck && Array.isArray(wu.deck.cards) && wu.deck.cards[wu.idx]) {
              speakText(wu.deck.cards[wu.idx].prompt);
            }
          });
          wGrid.appendChild(b);
        });
        boxW.appendChild(wGrid);
        var wFoot = el('div', 'pw-alert-actions');
        var readW = el('button', 'pw-btn pw-btn-quiet', 'Read aloud');
        readW.type = 'button';
        readW.setAttribute('data-mpw-warmup-read', 'true');
        readW.addEventListener('click', function () { speakText(card.prompt); });
        var exitW = el('button', 'pw-btn pw-btn-quiet', 'Back to Visual Manipulatives');
        exitW.type = 'button';
        exitW.addEventListener('click', function () {
          state.warmup = null;
          loadNextPractice({ step: state.activeStep });
        });
        wFoot.appendChild(readW);
        wFoot.appendChild(exitW);
        boxW.appendChild(wFoot);
        host.appendChild(boxW);
        return;
      }

      if (state.mode === 'placement' && state.placement) {
        if (banner) banner.hidden = true;
        var pl = state.placement;
        if (pl.done) {
          if (pill) pill.textContent = 'Placement Complete';
          var recMs = bank.getMilestone(pl.recommendedStep);
          var rightCount = pl.answers.filter(function (a) { return a.correct; }).length;
          var box = el('div', 'mpw-mini-lesson');
          box.appendChild(el('h3', '', 'Recommended Starting Point: Step ' + recMs.step + ' — ' + recMs.name));
          box.appendChild(el('p', '', 'You answered ' + rightCount + ' of ' + pl.answers.length + ' placement items accurately. You can start here or choose any step anytime.'));
          var goBtn = el('button', 'pw-btn pw-btn-primary', 'Start Step ' + recMs.step);
          goBtn.type = 'button';
          goBtn.addEventListener('click', function () {
            engine.applyPlacement(profile, pl.recommendedStep, { correctCount: rightCount, totalCount: pl.answers.length });
            persistIfEnabled();
            setFeedback('Placed at Step ' + recMs.step + ': ' + recMs.name + '.', 'good');
            loadNextPractice({ step: recMs.step });
          });
          box.appendChild(goBtn);
          host.appendChild(box);
          return;
        }
        var curPl = pl.items[pl.idx];
        if (pill) pill.textContent = 'Quick Math Placement · ' + (pl.idx + 1) + ' of ' + pl.items.length;
        var pWrap = el('div', 'mpw-placement-box');
        pWrap.appendChild(el('p', 'mn-prompt', curPl.prompt));
        var pReadRow = el('div', 'pw-alert-actions');
        var pReadBtn = el('button', 'pw-btn pw-btn-quiet', 'Read aloud');
        pReadBtn.type = 'button';
        pReadBtn.setAttribute('data-mpw-placement-read', 'true');
        pReadBtn.addEventListener('click', function () { speakText(curPl.prompt); });
        pReadRow.appendChild(pReadBtn);
        pWrap.appendChild(pReadRow);
        var grid = el('div', 'mpw-placement-choices');
        curPl.choices.forEach(function (ch, idx) {
          var b = el('button', '', (idx + 1) + '. ' + ch);
          b.type = 'button';
          b.setAttribute('data-mpw-choice-idx', String(idx + 1));
          b.addEventListener('click', function () {
            markActive();
            engine.recordPlacementAnswer(pl, ch);
            renderStage();
            if (state.autoRead && !pl.done && pl.items[pl.idx]) speakText(pl.items[pl.idx].prompt);
          });
          grid.appendChild(b);
        });
        pWrap.appendChild(grid);
        host.appendChild(pWrap);
        return;
      }

      var item = state.activeItem;
      var bs = state.branchState;
      var ms = bank.getMilestone(state.activeStep);
      if (!item || !bs) return;

      var phaseLabels = {
        standard: 'Standard (Anti-Spoiler)',
        guided: 'Guided Clue (Visual Scaffolds On)',
        micro_lesson: '30-Second Visual Worked Model',
      };
      if (pill) pill.textContent = 'Step ' + ms.step + ' · ' + (phaseLabels[bs.phase] || 'Practice');

      if (bs.phase === 'micro_lesson') {
        if (banner) banner.hidden = true;
        var ml = el('div', 'mpw-mini-lesson');
        ml.setAttribute('data-mpw-micro-lesson', 'true');
        ml.appendChild(el('h3', '', '30-Second Visual Worked Model: ' + ms.miniLessonTitle));
        var ol = el('ol');
        (ms.miniLessonSteps || []).forEach(function (st) { ol.appendChild(el('li', '', st)); });
        ml.appendChild(ol);
        if (item.workedExample) {
          ml.appendChild(el('p', '', 'Worked example for this problem: ' + item.workedExample));
        }
        var mlActions = el('div', 'pw-alert-actions');
        var hearBtn = el('button', 'pw-btn pw-btn-quiet', 'Read model aloud');
        hearBtn.type = 'button';
        hearBtn.addEventListener('click', function () {
          speakText(ms.miniLessonTitle + '. ' + (ms.miniLessonSteps || []).join(' ') + (item.workedExample ? (' ' + item.workedExample) : ''));
        });
        var tryAgainBtn = el('button', 'pw-btn pw-btn-primary', 'Try with visual labels on');
        tryAgainBtn.type = 'button';
        tryAgainBtn.addEventListener('click', function () {
          bs.phase = 'guided';
          bs.labelMode = 'always';
          renderStage();
        });
        mlActions.appendChild(hearBtn);
        mlActions.appendChild(tryAgainBtn);
        if (bs.pivotSuggested) {
          var pivotStep = Math.max(1, ms.step - 1);
          var pivBtn = el('button', 'pw-btn', 'Practice Step ' + pivotStep + ' warm-up instead');
          pivBtn.type = 'button';
          pivBtn.addEventListener('click', function () {
            setFeedback('Flagged Step ' + ms.step + ' for a 5-minute teacher check-in and switched to a confidence warm-up.', '');
            loadNextPractice({ step: pivotStep });
          });
          mlActions.appendChild(pivBtn);
        }
        ml.appendChild(mlActions);
        host.appendChild(ml);
        return;
      }

      if (banner) {
        if (bs.phase === 'guided') {
          banner.hidden = false;
          clear(banner);
          banner.appendChild(el('strong', '', 'Guided Clue — Visual scaffolds unlocked'));
          banner.appendChild(el('span', '', item.hint || ms.miniLessonSteps[0]));
        } else {
          banner.hidden = true;
        }
      }

      var adapter = manips.ADAPTERS && manips.ADAPTERS[item.activity];
      if (!adapter || typeof adapter.render !== 'function') return;

      var manipHost = el('div', 'mpw-manip-host');
      manipHost.setAttribute('data-mpw-activity', item.activity);
      manipHost.setAttribute('data-mpw-label-mode', bs.labelMode);
      host.appendChild(manipHost);

      var clonedItem = JSON.parse(JSON.stringify(item));
      if (item.activity === 'manip_fraction_bars') clonedItem.fractionLabelMode = bs.labelMode;
      else clonedItem.manipLabelMode = bs.labelMode;

      var answered = false;
      var adapterCtx = {
        root: manipHost,
        L: {},
        check: false,
        fractionLabelMode: bs.labelMode,
        manipLabelMode: bs.labelMode,
        lesson: { fractionLabelMode: bs.labelMode, manipLabelMode: bs.labelMode },
        el: createAdapterEl,
        readAloud: function (cfg) {
          var handle = (cfg && cfg.handle) || {};
          try {
            var wrapEl = manipHost.querySelector && manipHost.querySelector((cfg && cfg.wrapSelector) || '.mn-wrap');
            if (wrapEl) {
              var row = createAdapterEl('div', { class: (cfg && cfg.rowClass) || 'mn-read-row' });
              var readBtn = createAdapterEl('button', {
                type: 'button',
                class: 'pw-btn pw-btn-quiet',
                'data-read-aloud-btn': 'true',
                text: 'Read aloud',
                on: {
                  click: function () {
                    var txt = (cfg && typeof cfg.getText === 'function') ? cfg.getText() : (clonedItem.prompt || '');
                    speakText(txt);
                  },
                },
              });
              row.appendChild(readBtn);
              var anchor = null;
              var sels = (cfg && Array.isArray(cfg.anchorSelectors)) ? cfg.anchorSelectors : ['[data-mn-prompt]'];
              for (var si = 0; si < sels.length; si++) {
                anchor = wrapEl.querySelector && wrapEl.querySelector(sels[si]);
                if (anchor) break;
              }
              if (anchor && anchor.parentNode && typeof anchor.parentNode.insertBefore === 'function') {
                anchor.parentNode.insertBefore(row, anchor.nextSibling || null);
              } else {
                wrapEl.appendChild(row);
              }
            }
          } catch (_) {}
          return handle;
        },
        announce: function (msg) { if (msg) setFeedback(msg, ''); },
        feedback: function (msg) { if (msg) setFeedback(msg, 'warn'); },
        support: function (tag) {
          if (tag && state.supportsUsed.indexOf(tag) < 0) state.supportsUsed.push(tag);
        },
        isDone: function () { return answered; },
        answer: function (summary, ok, feedbackObj) {
          markActive();
          var out = engine.evaluateAttempt(profile, bs, item, ok, { response: summary, supports: state.supportsUsed });
          persistIfEnabled();
          if (ok) {
            answered = true;
            playChime(out.stepCompleted ? 'milestone' : 'ok');
            setFeedback((feedbackObj && feedbackObj.correctText) || 'Nice work!', 'good');
            if (out.stepCompleted) {
              state.celebration = {
                step: ms.step,
                title: 'Milestone Complete: Step ' + ms.step + ' (' + ms.name + ')!',
                body: out.stepAdvancedTo ? ('Unlocked Step ' + out.stepAdvancedTo + ' — ' + bank.getMilestone(out.stepAdvancedTo).name + '.') : 'You completed all 13 milestones on the Guided Math Pathway!',
              };
            }
            renderCelebration();
            renderWorldScene();
            renderStepUnits();
            renderMap();
            renderStrands();
            renderHeatmap();
            renderTeacherAlerts();
            renderDiagnostics();
            updateUsageStrip();
            updateMailboxUi();
            if (!out.stepCompleted && !host.querySelector('[data-mpw-next]')) {
              var nextBtn = el('button', 'pw-btn pw-btn-primary', 'Next problem');
              nextBtn.type = 'button';
              nextBtn.setAttribute('data-mpw-next', 'true');
              nextBtn.addEventListener('click', function () {
                setFeedback('', '');
                loadNextPractice({ step: profile.currentStep });
              });
              var nextRow = el('div', 'pw-alert-actions');
              nextRow.appendChild(nextBtn);
              host.appendChild(nextRow);
            }
            return 'correct';
          } else {
            var retryMsg = (feedbackObj && feedbackObj.retryText) || 'Check your visual model and try again.';
            if (out.nextPhase === 'guided') {
              setFeedback(retryMsg + ' Visual scaffolds and labels are now unlocked to help you.', 'warn');
            } else if (out.nextPhase === 'micro_lesson') {
              setFeedback('Let’s look at a 30-second visual worked model together, then try again.', 'warn');
            }
            renderAll();
            return 'retry';
          }
        },
      };

      var rendered = adapter.render(clonedItem, adapterCtx);
      if (rendered && rendered.nodeType === 1 && !manipHost.contains(rendered)) manipHost.appendChild(rendered);
    }

    function renderMap() {
      var grid = $('mpw-map-grid');
      if (!grid) return;
      clear(grid);
      bank.MILESTONES.forEach(function (ms) {
        var st = profile.milestones[ms.step] || {};
        var doneCount = Array.isArray(st.completedIds) ? st.completedIds.length : 0;
        var totalCount = ms.items.length;
        var isCurrent = ms.step === state.activeStep;
        var card = el('button', 'pw-map-node' + (st.mastered ? ' is-mastered' : '') + (isCurrent ? ' is-current' : ''));
        card.type = 'button';
        card.setAttribute('role', 'listitem');
        card.setAttribute('data-mpw-step', String(ms.step));
        card.appendChild(el('strong', '', 'Step ' + ms.step + ' · ' + ms.name));
        card.appendChild(el('span', 'hint', doneCount + '/' + totalCount + ' solved' + (st.mastered ? ' · Mastered ✓' : '')));
        card.addEventListener('click', function () {
          markActive();
          profile.currentStep = ms.step;
          if (profile.milestones[ms.step]) profile.milestones[ms.step].unlocked = true;
          state.celebration = null;
          setFeedback('Switched to Step ' + ms.step + ': ' + ms.name + '.', '');
          loadNextPractice({ step: ms.step });
        });
        grid.appendChild(card);
      });
    }

    function renderStrands() {
      var grid = $('mpw-strands-grid');
      if (!grid) return;
      clear(grid);
      bank.STRANDS.forEach(function (stDef) {
        var s = profile.strands[stDef.id] || { attempted: 0, mastered: 0, guided: 0, microLesson: 0 };
        var card = el('div', 'pw-strand-card');
        card.appendChild(el('strong', '', stDef.label));
        card.appendChild(el('p', 'hint', 'First-try: ' + s.mastered + ' · Guided: ' + s.guided + ' · Worked model: ' + s.microLesson));
        grid.appendChild(card);
      });
    }

    function renderHeatmap() {
      var grid = $('mpw-heatmap-grid');
      if (!grid) return;
      clear(grid);
      bank.MILESTONES.forEach(function (ms) {
        var st = profile.milestones[ms.step] || { completedIds: [], mastered: false, unlocked: false };
        var hasAlert = (profile.needsTeacherQueue || []).some(function (a) { return a.step === ms.step && !a.resolved; });
        var done = (st.completedIds || []).length;
        var total = (ms.items || []).length || 3;
        var status = hasAlert ? 'needs-teacher' : (st.mastered ? 'mastered' : (done > 0 || ms.step === profile.currentStep ? 'in-progress' : 'locked'));
        var cell = el('button', 'pw-heat-cell is-' + status);
        cell.type = 'button';
        cell.setAttribute('data-heat-step', String(ms.step));
        cell.setAttribute('data-heat-status', status);
        cell.appendChild(el('strong', '', 'S' + ms.step));
        cell.appendChild(el('span', '', done + '/' + total));
        cell.title = 'Step ' + ms.step + ': ' + ms.name + ' (' + status + ')';
        cell.addEventListener('click', function () {
          profile.currentStep = ms.step;
          if (profile.milestones[ms.step]) profile.milestones[ms.step].unlocked = true;
          loadNextPractice({ step: ms.step });
        });
        grid.appendChild(cell);
      });
    }

    function renderPrintableFamilyNote(lang) {
      var host = $('mpw-builder-sheet');
      if (!host) return;
      var requestedLang = String(lang || profile.homeLanguage || 'en').trim().toLowerCase() || 'en';
      var activeLang = requestedLang === 'es' ? 'es' : 'en';
      var note = engine.buildFamilyMathNote(profile, activeLang);
      clear(host);
      host.hidden = false;
      var box = el('div', 'pw-cert-frame');
      box.setAttribute('data-mpw-family-note', requestedLang);
      box.appendChild(el('h2', '', note.headline));
      box.appendChild(el('p', '', note.stepLine));
      var bi = window.AlloPacketStationBilingual;
      if (requestedLang && requestedLang !== 'en' && requestedLang !== activeLang && bi && typeof bi.getLanguagePack === 'function') {
        var pack = bi.getLanguagePack(requestedLang);
        if (pack) {
          var s = pack.strings || {};
          var bBanner = el('div', 'mpw-phase-banner');
          bBanner.setAttribute('data-mpw-family-home-lang', pack.code || requestedLang);
          if (pack.dir === 'rtl' || pack.rtl) bBanner.setAttribute('dir', 'rtl');
          bBanner.setAttribute('lang', pack.code || requestedLang);
          bBanner.appendChild(el('strong', '', (pack.nativeName || pack.name || requestedLang) + ' · ' + (s.family_note_heading || s.directions_heading || 'Family Guide')));
          bBanner.appendChild(el('p', '', s.family_note || s.intro || pack.startLine || pack.sayTogether || ''));
          if (s.offline_badge) bBanner.appendChild(el('p', 'hint', s.offline_badge));
          box.appendChild(bBanner);
        }
      }
      box.appendChild(el('h3', '', note.tipsHeading));
      var ul = el('ul');
      (note.tips || []).forEach(function (t) { ul.appendChild(el('li', '', t)); });
      box.appendChild(ul);
      box.appendChild(el('p', 'hint', note.issuedDate + ' · ' + note.disclaimer));
      host.appendChild(box);
      var actions = el('div', 'pw-alert-actions pw-no-print');
      var toggleLang = el('button', 'pw-btn', activeLang === 'es' ? 'Switch to English' : 'Cambiar a Español');
      toggleLang.type = 'button';
      toggleLang.addEventListener('click', function () { renderPrintableFamilyNote(activeLang === 'es' ? 'en' : 'es'); });
      var pr = el('button', 'pw-btn pw-btn-primary', 'Print Family Note');
      pr.type = 'button';
      pr.addEventListener('click', function () { window.print(); });
      var hd = el('button', 'pw-btn pw-btn-quiet', 'Hide preview');
      hd.type = 'button';
      hd.addEventListener('click', function () { host.hidden = true; });
      actions.appendChild(toggleLang);
      actions.appendChild(pr);
      actions.appendChild(hd);
      host.appendChild(actions);
    }

    function buildOfflineLessonForStep(stepNum) {
      var loader = window.AlloWordSoundsTakeHome;
      var ms = bank.getMilestone(stepNum || state.activeStep || profile.currentStep);
      var sourceItems = (state.freshItemsByStep[ms.step] && state.freshItemsByStep[ms.step].length)
        ? state.freshItemsByStep[ms.step]
        : ms.items;
      var order = [];
      var grouped = Object.create(null);
      (sourceItems || []).forEach(function (it) {
        var act = (it && it.activity) || 'manip_fraction_bars';
        if (!grouped[act]) { grouped[act] = []; order.push(act); }
        grouped[act].push(JSON.parse(JSON.stringify(it)));
      });
      var primaryAct = order[0] || 'manip_fraction_bars';
      var homeLangs = (profile.homeLanguage && profile.homeLanguage !== 'en') ? [profile.homeLanguage] : [];
      var lesson = manips.lessonFromManipulatives({
        loader: loader,
        activity: primaryAct,
        mode: 'practice',
        title: 'Guided Math Step ' + ms.step + ': ' + ms.name,
        items: grouped[primaryAct] || [],
        fractionLabelMode: 'after',
        manipLabelMode: 'after',
        homeLanguages: homeLangs,
      });
      if (order.length > 1) {
        lesson.blocks = order.map(function (act, idx) {
          var meta = (manips.ACTIVITIES && manips.ACTIVITIES[act]) || {};
          return {
            id: 'b' + (idx + 1),
            activity: act,
            title: meta.title || act,
            items: grouped[act],
          };
        });
        lesson.activityTitles = {};
        order.forEach(function (act) {
          var meta = (manips.ACTIVITIES && manips.ACTIVITIES[act]) || {};
          lesson.activityTitles[act] = meta.title || act;
        });
      }
      return { ms: ms, lesson: lesson, homeLangs: homeLangs };
    }

    function downloadOfflineWindow() {
      var loader = window.AlloWordSoundsTakeHome;
      if (!manips || typeof manips.buildManipulativePacket !== 'function' || !loader) {
        if ($('mpw-export-status')) $('mpw-export-status').textContent = 'Offline manipulative packager is not ready on this page.';
        return;
      }
      var builtSpec = buildOfflineLessonForStep(state.activeStep || profile.currentStep);
      var built = manips.buildManipulativePacket({
        loader: loader,
        lesson: builtSpec.lesson,
        learner: profile.learnerCode,
        homeLanguages: builtSpec.homeLangs,
        stationBilingual: window.AlloPacketStationBilingual,
        fractionLabelMode: 'after',
        manipLabelMode: 'after',
      });
      var htmlOut = (built && built.html) || '';
      if (!htmlOut) return;
      var fname = 'math-step-' + builtSpec.ms.step + '-' + safeFileStem(profile.learnerCode) + '.html';
      downloadBlob(fname, htmlOut, 'text/html;charset=utf-8');
      if ($('mpw-export-status')) $('mpw-export-status').textContent = 'Downloaded standalone offline math packet (' + fname + ', ' + builtSpec.lesson.blocks.length + ' activity block' + (builtSpec.lesson.blocks.length === 1 ? '' : 's') + '). Works completely offline.';
    }
    if (window.AlloMathPathwayMailbox) window.AlloMathPathwayMailbox.buildOfflineLessonForStep = buildOfflineLessonForStep;

    function renderTeacherAlerts() {
      var host = $('mpw-teacher-alerts');
      if (!host) return;
      clear(host);
      var activeAlerts = (profile.needsTeacherQueue || []).filter(function (a) { return !a.resolved; });
      if (!activeAlerts.length) {
        host.appendChild(el('p', 'hint', 'No active 5-minute Teacher Check-In alerts right now.'));
        return;
      }
      activeAlerts.forEach(function (al) {
        var card = el('div', 'pw-diag-card');
        card.appendChild(el('strong', '', '5-Min Teacher Check-In: Step ' + al.step + ' (' + al.milestoneName + ')'));
        card.appendChild(el('p', '', 'Paused after 2 visual worked-model cycles. Teach live for 5 minutes in the matched studio, then resume.'));
        var row = el('div', 'pw-alert-actions');
        var link = el('a', 'pw-btn pw-btn-primary', 'Open ' + (al.studioLabel || 'Math Teach Studio'));
        link.href = al.studioHref || 'packets-math-studio.html';
        var clearBtn = el('button', 'pw-btn pw-btn-quiet', 'Mark checked in');
        clearBtn.type = 'button';
        clearBtn.addEventListener('click', function () {
          al.resolved = true;
          persistIfEnabled();
          renderTeacherAlerts();
        });
        row.appendChild(link);
        row.appendChild(clearBtn);
        card.appendChild(row);
        host.appendChild(card);
      });
    }

    function renderPrintableBuilder(stepNum) {
      var host = $('mpw-builder-sheet');
      if (!host) return;
      var ms = bank.getMilestone(stepNum || profile.currentStep);
      clear(host);
      host.hidden = false;
      host.appendChild(el('h2', '', '1-Page Math Skill Builder — Step ' + ms.step + ': ' + ms.name));
      host.appendChild(el('p', 'hint', 'Learner code: ' + profile.learnerCode + ' · Live studio: ' + ms.studioLabel));
      host.appendChild(el('h3', '', 'Strategy Anchor: ' + ms.miniLessonTitle));
      var ul = el('ul');
      (ms.miniLessonSteps || []).forEach(function (s) { ul.appendChild(el('li', '', s)); });
      host.appendChild(ul);
      host.appendChild(el('h3', '', 'Guided & Independent Practice'));
      var ol = el('ol');
      (ms.skillBuilderPrompts || []).forEach(function (p) { ol.appendChild(el('li', '', p)); });
      host.appendChild(ol);
      var actions = el('div', 'pw-alert-actions pw-no-print');
      var pr = el('button', 'pw-btn pw-btn-primary', 'Print Skill Builder');
      pr.type = 'button';
      pr.addEventListener('click', function () { window.print(); });
      var hd = el('button', 'pw-btn pw-btn-quiet', 'Hide preview');
      hd.type = 'button';
      hd.addEventListener('click', function () { host.hidden = true; });
      actions.appendChild(pr);
      actions.appendChild(hd);
      host.appendChild(actions);
    }

    function renderPrintableCertificate(cert) {
      var host = $('mpw-builder-sheet');
      if (!host || !cert) return;
      clear(host);
      host.hidden = false;
      var frame = el('div', 'pw-cert-frame');
      frame.appendChild(el('h2', '', cert.headline));
      frame.appendChild(el('h3', '', cert.learnerCode));
      frame.appendChild(el('p', '', cert.statement));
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

    function updateMailboxUi() {
      var conn = !!state.mailbox;
      if ($('mpw-mailbox-summary')) {
        $('mpw-mailbox-summary').hidden = !conn;
        if (conn) {
          $('mpw-mailbox-summary').textContent = state.mailbox.mode === 'full'
            ? ('Connected for this tab: Full Google Class Mailbox · Pack ' + state.mailbox.packId)
            : ('Connected for this tab: Google Mailbox Lite · Room ' + state.mailbox.code + ' (encryption key stays in memory only).');
        }
      }
      if ($('mpw-mailbox-submit')) $('mpw-mailbox-submit').disabled = !conn || state.sendingMailbox;
      if ($('mpw-mailbox-retry')) $('mpw-mailbox-retry').hidden = !conn || !state.lastMailboxFailed || state.sendingMailbox;
      if ($('mpw-mailbox-clear')) $('mpw-mailbox-clear').hidden = !conn;
      if ($('mpw-zen-turnin')) {
        $('mpw-zen-turnin').hidden = !conn;
        $('mpw-zen-turnin').disabled = !conn || state.sendingMailbox;
      }
    }

    function connectMailboxFromInput(raw) {
      var parsed = parseMathMailboxConfig(raw, liteApi);
      if (!parsed || !parsed.ok || !parsed.config) {
        if ($('mpw-mailbox-status')) $('mpw-mailbox-status').textContent = (parsed && parsed.error) || 'Paste a valid Class Mailbox or Mailbox Lite link.';
        return false;
      }
      state.mailbox = parsed.config;
      state.lastMailboxFailed = false;
      if ($('mpw-mailbox-link-input')) $('mpw-mailbox-link-input').value = '';
      if ($('mpw-mailbox-status')) {
        $('mpw-mailbox-status').textContent = state.mailbox.mode === 'full'
          ? ('Connected to Full Class Mailbox (Pack ' + state.mailbox.packId + ').')
          : ('Connected to Mailbox Lite room ' + state.mailbox.code + '.');
      }
      updateMailboxUi();
      return true;
    }

    function submitMailboxNow() {
      if (!state.mailbox || state.sendingMailbox) return;
      state.sendingMailbox = true;
      state.lastMailboxFailed = false;
      updateMailboxUi();
      var res = engine.buildTakeHomeResult(profile);
      var fname = 'math-pathway-' + safeFileStem(profile.learnerCode) + '.json';
      var promise;
      if (state.mailbox.mode === 'full') {
        if ($('mpw-mailbox-status')) $('mpw-mailbox-status').textContent = 'Sending math session to Full Class Mailbox (Pack ' + state.mailbox.packId + ')…';
        promise = submitFullMathMailbox({
          endpoint: state.mailbox.endpoint,
          packId: state.mailbox.packId,
          secret: state.mailbox.secret,
          expiresAt: state.mailbox.expiresAt,
          studentName: profile.learnerCode,
          resultObj: res,
        });
      } else {
        if (!liteApi || typeof liteApi.sendStudentResult !== 'function') {
          state.sendingMailbox = false;
          updateMailboxUi();
          return;
        }
        if ($('mpw-mailbox-status')) $('mpw-mailbox-status').textContent = 'Encrypting and turning in math session to room ' + state.mailbox.code + '…';
        promise = Promise.resolve(liteApi.sendStudentResult({
          endpoint: state.mailbox.endpoint,
          code: state.mailbox.code,
          roomKey: state.mailbox.roomKey,
          codeName: profile.learnerCode,
          name: fname,
          text: JSON.stringify(res, null, 2),
        }));
      }
      promise.then(function () {
        state.sendingMailbox = false;
        state.lastMailboxFailed = false;
        updateMailboxUi();
        if ($('mpw-mailbox-status')) {
          $('mpw-mailbox-status').textContent = state.mailbox.mode === 'full'
            ? ('Turned in to Full Class Mailbox (Pack ' + state.mailbox.packId + ') as ' + profile.learnerCode + '!')
            : ('Turned in to room ' + state.mailbox.code + ' as ' + profile.learnerCode + '!');
        }
      }, function (err) {
        state.sendingMailbox = false;
        state.lastMailboxFailed = true;
        updateMailboxUi();
        var backupSaved = false;
        try {
          downloadBlob(fname, JSON.stringify(res, null, 2), 'application/json;charset=utf-8');
          backupSaved = true;
        } catch (_) {}
        var errDetail = (err && err.message) ? err.message : 'Could not reach Class Mailbox.';
        var msg = backupSaved
          ? (errDetail + ' Saved an offline JSON backup (' + fname + ') to this device so your work is safe — you can retry turning in when back online.')
          : (errDetail + ' Save CSV/JSON as backup.');
        if ($('mpw-mailbox-status')) $('mpw-mailbox-status').textContent = msg;
        if (state.zenMode) setFeedback(msg, 'warn');
      });
    }

    function renderStepUnits() {
      var host = $('mpw-step-units');
      if (!host) return;
      clear(host);
      var s = state.activeStep || profile.currentStep || 1;
      var ms = bank.getMilestone(s);
      var items = (state.freshItemsByStep[s] && state.freshItemsByStep[s].length) ? state.freshItemsByStep[s] : (ms.items || []);
      var stInfo = profile.milestones[s] || { completedIds: [] };
      var doneSet = Object.create(null);
      (stInfo.completedIds || []).forEach(function (id) { doneSet[id] = true; });
      items.forEach(function (it, idx) {
        var isDone = !!doneSet[it.id];
        var isCur = state.mode === 'practice' && state.activeItem && state.activeItem.id === it.id;
        var cls = 'mpw-unit-pill' + (isCur ? ' is-current' : (isDone ? ' is-done' : ''));
        var pill = el('button', cls, 'Problem ' + (idx + 1) + (isDone ? ' ✓' : ''));
        pill.type = 'button';
        pill.setAttribute('data-mpw-unit-idx', String(idx));
        pill.setAttribute('aria-current', isCur ? 'step' : 'false');
        pill.addEventListener('click', function () {
          markActive();
          state.mode = 'practice';
          state.placement = null;
          state.warmup = null;
          state.capstone = null;
          state.activeStep = s;
          state.activeItem = it;
          state.branchState = engine.createBranchState(it, s);
          state.supportsUsed = [];
          renderAll();
          if (state.autoRead && it && it.prompt) speakText(it.prompt);
        });
        host.appendChild(pill);
      });
      var capDone = !!(profile.capstones && profile.capstones[s] && profile.capstones[s].passed);
      var capCur = state.mode === 'capstone';
      var capPill = el('button', 'mpw-unit-pill' + (capCur ? ' is-current' : (capDone ? ' is-done' : '')), 'Word-Problem Check' + (capDone ? ' ✓' : ''));
      capPill.type = 'button';
      capPill.setAttribute('data-mpw-unit-capstone', 'true');
      capPill.addEventListener('click', openCapstone);
      host.appendChild(capPill);
    }

    function syncProfileControls() {
      var curStep = state.activeStep || profile.currentStep || 1;
      if ($('mpw-step-select')) $('mpw-step-select').value = String(curStep);
      if ($('mpw-home-lang')) $('mpw-home-lang').value = profile.homeLanguage || 'en';
      if ($('mpw-weekly-goal')) $('mpw-weekly-goal').value = String(profile.weeklyGoalMin || 45);
      if ($('mpw-toggle-untimed')) $('mpw-toggle-untimed').setAttribute('aria-pressed', profile.untimedMode ? 'true' : 'false');
      if ($('mpw-toggle-slow')) $('mpw-toggle-slow').setAttribute('aria-pressed', profile.calmPace ? 'true' : 'false');
      if ($('mpw-toggle-autoread')) $('mpw-toggle-autoread').setAttribute('aria-pressed', state.autoRead ? 'true' : 'false');
      if ($('mpw-toggle-natural-voice')) $('mpw-toggle-natural-voice').setAttribute('aria-pressed', state.naturalVoice ? 'true' : 'false');
      var studioA = $('mpw-current-studio-link');
      var ms = bank.getMilestone(curStep);
      if (studioA) {
        studioA.href = (ms && ms.studioHref) || 'packets-math-studio.html';
        studioA.textContent = 'Live Studio (Step ' + curStep + '): ' + ((ms && ms.studioLabel) || 'Math Intervention Studio');
      }
      var manipA = $('mpw-current-manip-link');
      if (manipA) {
        var primaryAct = (ms && Array.isArray(ms.items) && ms.items[0] && ms.items[0].activity) || 'manip_number_line';
        var actMeta = (manips && manips.ADAPTERS && manips.ADAPTERS[primaryAct]) || null;
        manipA.href = 'packets-manipulatives.html#activity=' + encodeURIComponent(primaryAct);
        manipA.textContent = 'Build Custom ' + ((actMeta && actMeta.title) || 'Visual Math') + ' Packet';
      }
      var mstLink = $('mpw-story-trail-link');
      if (mstLink) {
        mstLink.href = 'packets-story-trail.html#subject=math&title=' + encodeURIComponent('Step ' + curStep + ': ' + ((ms && ms.name) || 'Math Story Trail'));
        mstLink.textContent = 'Play Step ' + curStep + ' in Math Story Trail';
      }
    }

    function renderAll() {
      renderCelebration();
      renderWorldScene();
      renderStepUnits();
      renderBilingualNote();
      renderStage();
      renderMap();
      renderStrands();
      renderHeatmap();
      renderTeacherAlerts();
      renderDiagnostics();
      syncProfileControls();
      updateUsageStrip();
      updateMailboxUi();
    }

    // Populate step selector
    var sel = $('mpw-step-select');
    if (sel) {
      bank.MILESTONES.forEach(function (ms) {
        var opt = document.createElement('option');
        opt.value = String(ms.step);
        opt.textContent = 'Step ' + ms.step + ' — ' + ms.name;
        sel.appendChild(opt);
      });
      sel.value = String(profile.currentStep);
    }

    // Wire UI controls
    if ($('mpw-learner-code')) {
      $('mpw-learner-code').value = profile.learnerCode;
      $('mpw-learner-code').addEventListener('input', function (e) {
        profile.learnerCode = String(e.target.value || 'MathExplorer1').trim().slice(0, 40) || 'MathExplorer1';
        persistIfEnabled();
        updateUsageStrip();
      });
    }
    if ($('mpw-toggle-large')) {
      $('mpw-toggle-large').addEventListener('click', function (e) {
        var on = document.body.classList.toggle('pw-large-text');
        e.currentTarget.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    if ($('mpw-toggle-hc')) {
      $('mpw-toggle-hc').addEventListener('click', function (e) {
        var on = document.body.classList.toggle('pw-high-contrast');
        e.currentTarget.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    if ($('mpw-toggle-autoread')) {
      $('mpw-toggle-autoread').setAttribute('aria-pressed', state.autoRead ? 'true' : 'false');
      $('mpw-toggle-autoread').addEventListener('click', function (e) {
        state.autoRead = !state.autoRead;
        profile.autoRead = state.autoRead;
        persistIfEnabled();
        e.currentTarget.setAttribute('aria-pressed', state.autoRead ? 'true' : 'false');
        if (state.autoRead) {
          if ($('mpw-read-prompt')) $('mpw-read-prompt').click();
        } else stopSpeech();
      });
    }
    if ($('mpw-toggle-natural-voice')) {
      $('mpw-toggle-natural-voice').setAttribute('aria-pressed', state.naturalVoice ? 'true' : 'false');
      $('mpw-toggle-natural-voice').addEventListener('click', function (e) {
        state.naturalVoice = !state.naturalVoice;
        profile.naturalVoice = state.naturalVoice;
        persistIfEnabled();
        e.currentTarget.setAttribute('aria-pressed', state.naturalVoice ? 'true' : 'false');
        if (state.naturalVoice) {
          ensureHeartFastVoice().then(function (tts) {
            setFeedback(tts ? 'Heart Fast on-device voice ready.' : 'Heart Fast unavailable here — using built-in device speech voice.', '');
          });
        } else {
          setFeedback('Using built-in device speech voice.', '');
        }
      });
    }
    if ($('mpw-toggle-slow')) {
      $('mpw-toggle-slow').setAttribute('aria-pressed', profile.calmPace ? 'true' : 'false');
      $('mpw-toggle-slow').addEventListener('click', function (e) {
        profile.calmPace = !profile.calmPace;
        e.currentTarget.setAttribute('aria-pressed', profile.calmPace ? 'true' : 'false');
        persistIfEnabled();
        setFeedback(profile.calmPace ? 'Calm reading pace (0.8×) enabled.' : 'Standard reading pace restored.', '');
      });
    }
    if ($('mpw-toggle-untimed')) {
      $('mpw-toggle-untimed').setAttribute('aria-pressed', profile.untimedMode ? 'true' : 'false');
      $('mpw-toggle-untimed').addEventListener('click', function (e) {
        profile.untimedMode = !profile.untimedMode;
        e.currentTarget.setAttribute('aria-pressed', profile.untimedMode ? 'true' : 'false');
        persistIfEnabled();
        updateUsageStrip();
        if (profile.untimedMode && state.mode === 'warmup') {
          state.warmup = null;
          loadNextPractice({ step: state.activeStep });
        }
      });
    }
    if ($('mpw-open-capstone')) $('mpw-open-capstone').addEventListener('click', openCapstone);
    if ($('mpw-open-warmup')) $('mpw-open-warmup').addEventListener('click', openWarmup);
    if ($('mpw-home-lang')) {
      populateLanguageSelect();
      $('mpw-home-lang').addEventListener('change', function (e) {
        profile.homeLanguage = String(e.target.value || 'en');
        persistIfEnabled();
        renderBilingualNote();
      });
    }
    if ($('mpw-fresh-pool')) {
      $('mpw-fresh-pool').addEventListener('click', function () {
        markActive();
        var s = state.activeStep || profile.currentStep || 1;
        var nextPool = (state.freshPoolByStep[s] || 0) + 1;
        if (typeof bank.generateFreshItems === 'function') {
          state.freshPoolByStep[s] = nextPool;
          state.freshItemsByStep[s] = bank.generateFreshItems(s, nextPool);
          setFeedback('Loaded fresh visual math practice set (Pool ' + nextPool + ') for Step ' + s + '.', 'good');
          loadNextPractice({ step: s });
        }
      });
    }
    if ($('mpw-open-strategy-wall')) {
      $('mpw-open-strategy-wall').addEventListener('click', function (e) {
        state.strategyWallOpen = !state.strategyWallOpen;
        e.currentTarget.setAttribute('aria-expanded', state.strategyWallOpen ? 'true' : 'false');
        if ($('mpw-zen-strategy')) $('mpw-zen-strategy').setAttribute('aria-expanded', state.strategyWallOpen ? 'true' : 'false');
        renderStrategyWall();
      });
    }
    if ($('mpw-zen-strategy')) {
      $('mpw-zen-strategy').addEventListener('click', function () {
        if ($('mpw-open-strategy-wall')) $('mpw-open-strategy-wall').click();
      });
    }
    if ($('mpw-zen-read')) {
      $('mpw-zen-read').addEventListener('click', function () {
        if ($('mpw-read-prompt')) $('mpw-read-prompt').click();
      });
    }
    if ($('mpw-toggle-scratchpad')) {
      $('mpw-toggle-scratchpad').addEventListener('click', function (e) {
        var box = $('mpw-scratchpad-box');
        if (!box) return;
        box.hidden = !box.hidden;
        var expanded = box.hidden ? 'false' : 'true';
        e.currentTarget.setAttribute('aria-expanded', expanded);
        if ($('mpw-zen-scratchpad')) $('mpw-zen-scratchpad').setAttribute('aria-expanded', expanded);
        if (!box.hidden && $('mpw-scratchpad-input')) {
          try { $('mpw-scratchpad-input').focus(); } catch (_) {}
        }
      });
    }
    if ($('mpw-zen-scratchpad')) {
      $('mpw-zen-scratchpad').addEventListener('click', function () {
        if ($('mpw-toggle-scratchpad')) $('mpw-toggle-scratchpad').click();
      });
    }
    if ($('mpw-scratchpad-clear')) {
      $('mpw-scratchpad-clear').addEventListener('click', function () {
        if ($('mpw-scratchpad-input')) {
          $('mpw-scratchpad-input').value = '';
          try { $('mpw-scratchpad-input').focus(); } catch (_) {}
        }
      });
    }
    if (typeof document.querySelectorAll === 'function') {
      document.querySelectorAll('[data-mpw-sym]').forEach(function (symBtn) {
        symBtn.addEventListener('click', function () {
          var ta = $('mpw-scratchpad-input');
          if (!ta) return;
          var sym = symBtn.getAttribute('data-mpw-sym') || '';
          ta.value = String(ta.value || '') + sym;
          try { ta.focus(); } catch (_) {}
        });
      });
    }
    if ($('mpw-weekly-goal')) {
      $('mpw-weekly-goal').value = String(profile.weeklyGoalMin || 45);
      $('mpw-weekly-goal').addEventListener('change', function (e) {
        profile.weeklyGoalMin = Math.max(15, Math.min(120, Number(e.target.value) || 45));
        persistIfEnabled();
        updateUsageStrip();
      });
    }
    if ($('mpw-read-prompt')) {
      $('mpw-read-prompt').addEventListener('click', function () {
        if (state.mode === 'placement' && state.placement && !state.placement.done) {
          var it = state.placement.items[state.placement.idx];
          if (it) speakText(it.prompt);
        } else if (state.mode === 'capstone' && state.capstone && !state.capstone.done) {
          var cit = state.capstone.items[state.capstone.idx];
          if (cit) speakText(cit.prompt);
        } else if (state.mode === 'warmup' && state.warmup && !state.warmup.done) {
          var wit = state.warmup.deck && state.warmup.deck.cards && state.warmup.deck.cards[state.warmup.idx];
          if (wit) speakText(wit.prompt);
        } else if (state.activeItem) {
          speakText(state.activeItem.prompt);
        }
      });
    }
    if ($('mpw-enter-zen')) $('mpw-enter-zen').addEventListener('click', function () { setZenMode(!state.zenMode); });
    if ($('mpw-toggle-zen')) $('mpw-toggle-zen').addEventListener('click', function () { setZenMode(!state.zenMode); });
    if ($('mpw-zen-switch')) {
      $('mpw-zen-switch').addEventListener('click', function () {
        if (state.kioskActiveCode) {
          var prevK = state.kioskActiveCode.toLowerCase();
          state.kioskProfiles[prevK] = profile;
          if ($('mpw-scratchpad-input')) {
            state.kioskScratchpads[prevK] = String($('mpw-scratchpad-input').value || '');
          }
        }
        saveKioskSession();
        state.kioskActiveCode = '';
        if ($('mpw-scratchpad-input')) $('mpw-scratchpad-input').value = '';
        if ($('mpw-scratchpad-box')) $('mpw-scratchpad-box').hidden = true;
        if ($('mpw-toggle-scratchpad')) $('mpw-toggle-scratchpad').setAttribute('aria-expanded', 'false');
        if ($('mpw-zen-scratchpad')) $('mpw-zen-scratchpad').setAttribute('aria-expanded', 'false');
        stopSpeech();
        renderRosterKiosk();
        var firstTile = $('mpw-roster-kiosk') && $('mpw-roster-kiosk').querySelector('[data-kiosk-code]');
        if (firstTile && typeof firstTile.focus === 'function') {
          try { firstTile.focus(); } catch (_) {}
        }
      });
    }
    if ($('mpw-toggle-chimes')) {
      $('mpw-toggle-chimes').addEventListener('click', function (e) {
        state.quietChimes = !state.quietChimes;
        e.currentTarget.setAttribute('aria-pressed', state.quietChimes ? 'false' : 'true');
        e.currentTarget.textContent = state.quietChimes ? 'Chimes off' : 'Soft chimes';
      });
    }
    if ($('mpw-start-placement')) {
      $('mpw-start-placement').addEventListener('click', function () {
        markActive();
        state.mode = 'placement';
        state.placement = engine.startPlacement();
        setFeedback('Answer 8 quick visual math items to find your recommended starting step.', '');
        renderStage();
        if (state.autoRead && state.placement && state.placement.items && state.placement.items[0]) {
          speakText(state.placement.items[0].prompt);
        }
      });
    }
    if ($('mpw-jump-step')) {
      $('mpw-jump-step').addEventListener('click', function () {
        var step = sel ? Number(sel.value) : 1;
        profile.currentStep = Math.max(1, Math.min(bank.MILESTONES.length, step || 1));
        if (profile.milestones[profile.currentStep]) profile.milestones[profile.currentStep].unlocked = true;
        persistIfEnabled();
        setFeedback('Opened Step ' + profile.currentStep + ': ' + bank.getMilestone(profile.currentStep).name + '.', '');
        loadNextPractice({ step: profile.currentStep });
      });
    }
    if ($('mpw-import-file')) {
      $('mpw-import-file').addEventListener('change', function (e) {
        var file = e.target.files && e.target.files[0];
        e.target.value = '';
        if (!file) return;
        var fr = new FileReader();
        fr.onload = function () {
          var rawTxt = String(fr.result || '');
          var imported = typeof engine.importExternalMathResults === 'function'
            ? engine.importExternalMathResults(rawTxt)
            : (function () {
                var l = engine.importBackpack(rawTxt);
                return l ? { profile: l, summary: 'Loaded Math Backpack for ' + l.learnerCode + ' (Step ' + l.currentStep + ').' } : null;
              })();
          if (!imported || !imported.profile) {
            if ($('mpw-import-status')) $('mpw-import-status').textContent = 'Could not read a Math Backpack, Math Placement Check, or Math Results file from that upload.';
            return;
          }
          profile = imported.profile;
          state.autoRead = Boolean(profile.autoRead);
          state.naturalVoice = Boolean(profile.naturalVoice);
          if ($('mpw-learner-code')) $('mpw-learner-code').value = profile.learnerCode;
          if ($('mpw-import-status')) $('mpw-import-status').textContent = imported.summary;
          persistIfEnabled();
          loadNextPractice({ step: profile.currentStep });
        };
        fr.readAsText(file);
      });
    }
    if ($('mpw-export-csv')) {
      $('mpw-export-csv').addEventListener('click', function () {
        var fname = 'math-pathway-results-' + safeFileStem(profile.learnerCode) + '.csv';
        downloadBlob(fname, engine.buildCsvExport(profile), 'text/csv;charset=utf-8');
        if ($('mpw-export-status')) $('mpw-export-status').textContent = 'Saved standard CSV results (' + fname + ').';
      });
    }
    if ($('mpw-export-json')) {
      $('mpw-export-json').addEventListener('click', function () {
        var fname = 'math-pathway-results-' + safeFileStem(profile.learnerCode) + '.json';
        downloadBlob(fname, JSON.stringify(engine.buildTakeHomeResult(profile), null, 2), 'application/json;charset=utf-8');
        if ($('mpw-export-status')) $('mpw-export-status').textContent = 'Saved standard JSON results (' + fname + ').';
      });
    }
    if ($('mpw-send-results')) {
      $('mpw-send-results').addEventListener('click', function () {
        var handoff = window.AlloPacketHandoff;
        var fname = 'math-pathway-results-' + safeFileStem(profile.learnerCode) + '.json';
        var txt = JSON.stringify(engine.buildTakeHomeResult(profile), null, 2);
        if (handoff && typeof handoff.sendFiles === 'function') {
          var bytes = typeof TextEncoder === 'function' ? new TextEncoder().encode(txt) : txt;
          Promise.resolve(handoff.sendFiles([{ name: fname, bytes: bytes }])).then(function () {
            window.open('packets-results.html#' + (handoff.RESULTS_HASH || 'import-results'), '_blank', 'noopener');
          }, function () {
            downloadBlob(fname, txt, 'application/json;charset=utf-8');
          });
        } else {
          downloadBlob(fname, txt, 'application/json;charset=utf-8');
        }
      });
    }
    if ($('mpw-export-backpack')) {
      $('mpw-export-backpack').addEventListener('click', function () {
        var fname = 'math-pathway-backpack-' + safeFileStem(profile.learnerCode) + '.json';
        downloadBlob(fname, engine.exportBackpack(profile), 'application/json;charset=utf-8');
        if ($('mpw-export-status')) $('mpw-export-status').textContent = 'Saved portable Math Backpack (' + fname + ').';
      });
    }
    if ($('mpw-download-window')) $('mpw-download-window').addEventListener('click', downloadOfflineWindow);
    if ($('mpw-print-builder')) $('mpw-print-builder').addEventListener('click', function () { renderPrintableBuilder(state.activeStep); });
    if ($('mpw-print-cert')) $('mpw-print-cert').addEventListener('click', function () { renderPrintableCertificate(engine.buildMilestoneCertificate(profile, state.activeStep)); });
    if ($('mpw-print-family')) $('mpw-print-family').addEventListener('click', function () { renderPrintableFamilyNote(profile.homeLanguage || 'en'); });
    if ($('mpw-mailbox-load-link')) $('mpw-mailbox-load-link').addEventListener('click', function () { connectMailboxFromInput($('mpw-mailbox-link-input') ? $('mpw-mailbox-link-input').value : ''); });
    if ($('mpw-mailbox-mode')) {
      $('mpw-mailbox-mode').addEventListener('change', function (e) {
        var isFull = e.target.value === 'full';
        if ($('mpw-mailbox-lite-fields')) $('mpw-mailbox-lite-fields').hidden = isFull;
        if ($('mpw-mailbox-full-fields')) $('mpw-mailbox-full-fields').hidden = !isFull;
      });
    }
    if ($('mpw-mailbox-apply-manual')) {
      $('mpw-mailbox-apply-manual').addEventListener('click', function () {
        var mode = ($('mpw-mailbox-mode') && $('mpw-mailbox-mode').value === 'full') ? 'full' : 'lite';
        var url = $('mpw-mailbox-url') ? $('mpw-mailbox-url').value : '';
        var q = mode === 'full'
          ? ('#mailbox=full&url=' + encodeURIComponent(url) + '&packId=' + encodeURIComponent($('mpw-mailbox-pack-id') ? $('mpw-mailbox-pack-id').value : '') + '&secret=' + encodeURIComponent($('mpw-mailbox-secret') ? $('mpw-mailbox-secret').value : ''))
          : ('#mailbox=lite&url=' + encodeURIComponent(url) + '&code=' + encodeURIComponent($('mpw-mailbox-code') ? $('mpw-mailbox-code').value : '') + '&key=' + encodeURIComponent($('mpw-mailbox-key') ? $('mpw-mailbox-key').value : ''));
        connectMailboxFromInput(q);
      });
    }
    if ($('mpw-mailbox-submit')) $('mpw-mailbox-submit').addEventListener('click', submitMailboxNow);
    if ($('mpw-mailbox-retry')) $('mpw-mailbox-retry').addEventListener('click', submitMailboxNow);
    if ($('mpw-zen-turnin')) $('mpw-zen-turnin').addEventListener('click', submitMailboxNow);
    if ($('mpw-copy-student-link')) {
      $('mpw-copy-student-link').addEventListener('click', function () {
        var baseUrl = (typeof window !== 'undefined' && window.location && /^https?:/.test(window.location.protocol))
          ? (window.location.origin + window.location.pathname)
          : 'packets-math-pathway.html';
        var frag = '#student=' + encodeURIComponent(profile.learnerCode) + '&step=' + encodeURIComponent(String(state.activeStep || profile.currentStep)) + '&zen=1';
        var cfg = state.mailbox;
        if (cfg && cfg.mode === 'lite' && liteApi && typeof liteApi.buildStudentTurnInUrl === 'function') {
          var liteHref = liteApi.buildStudentTurnInUrl(baseUrl, { endpoint: cfg.endpoint, code: cfg.code, roomKey: cfg.roomKey });
          var mL = /#lite-turnin=([^&]+)/.exec(liteHref);
          if (mL) frag += '&lite-turnin=' + mL[1];
        } else if (cfg && cfg.mode === 'full') {
          frag += '&mailbox=full&url=' + encodeURIComponent(cfg.endpoint) + '&packId=' + encodeURIComponent(cfg.packId) + '&secret=' + encodeURIComponent(cfg.secret);
        }
        var fullUrl = baseUrl + frag;
        var doneMsg = 'Copied 1-click Math Zen Mode link for ' + profile.learnerCode + ' (Step ' + (state.activeStep || profile.currentStep) + (cfg ? ' + Mailbox connected' : '') + ').';
        if (navigator && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(fullUrl).then(function () {
            if ($('mpw-mailbox-status')) $('mpw-mailbox-status').textContent = doneMsg;
          }, function () {
            if ($('mpw-mailbox-status')) $('mpw-mailbox-status').textContent = fullUrl;
          });
        } else if ($('mpw-mailbox-status')) {
          $('mpw-mailbox-status').textContent = fullUrl;
        }
      });
    }
    if ($('mpw-mailbox-clear')) {
      $('mpw-mailbox-clear').addEventListener('click', function () {
        state.mailbox = null;
        state.lastMailboxFailed = false;
        if ($('mpw-mailbox-status')) $('mpw-mailbox-status').textContent = 'Disconnected from Class Mailbox for this tab.';
        updateMailboxUi();
      });
    }
    if ($('mpw-remember-device')) {
      $('mpw-remember-device').checked = state.rememberDevice;
      $('mpw-remember-device').addEventListener('change', function (e) {
        state.rememberDevice = !!e.target.checked;
        if (state.rememberDevice) persistIfEnabled();
        else { try { if (window.localStorage) window.localStorage.removeItem(engine.STORAGE_KEY); } catch (_) {} }
      });
    }
    if ($('mpw-erase-device')) {
      $('mpw-erase-device').addEventListener('click', function () {
        state.rememberDevice = false;
        if ($('mpw-remember-device')) $('mpw-remember-device').checked = false;
        try { if (window.localStorage) window.localStorage.removeItem(engine.STORAGE_KEY); } catch (_) {}
        if ($('mpw-export-status')) $('mpw-export-status').textContent = 'Erased saved progress from this device.';
      });
    }

    document.addEventListener('keydown', function (e) {
      markActive();
      if (!e || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      var tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'Escape') {
        if (state.celebration) { state.celebration = null; renderCelebration(); return; }
        if (state.strategyWallOpen && $('mpw-open-strategy-wall')) { $('mpw-open-strategy-wall').click(); return; }
      }
      if (e.key === 'r' || e.key === 'R') {
        if ($('mpw-read-prompt')) { e.preventDefault(); $('mpw-read-prompt').click(); }
        return;
      }
      if (e.key === 'n' || e.key === 'N') {
        var nextBtn = document.querySelector && document.querySelector('[data-mpw-next]');
        if (nextBtn) { e.preventDefault(); nextBtn.click(); }
        return;
      }
      if (e.key === 's' || e.key === 'S') {
        if ($('mpw-toggle-scratchpad')) { e.preventDefault(); $('mpw-toggle-scratchpad').click(); }
        return;
      }
      if (e.key === '1' || e.key === '2' || e.key === '3' || e.key === '4') {
        if (state.mode === 'placement' || state.mode === 'warmup' || state.mode === 'capstone') {
          var choiceBtn = document.querySelector && document.querySelector('[data-mpw-choice-idx="' + e.key + '"]');
          if (choiceBtn) { e.preventDefault(); choiceBtn.click(); return; }
        }
      }
      if (e.key === 'w' || e.key === 'W') {
        if ($('mpw-open-strategy-wall')) { e.preventDefault(); $('mpw-open-strategy-wall').click(); }
      }
    });
    document.addEventListener('pointerdown', markActive);

    var activeTimerId = window.setInterval(function () {
      if (document.hidden || (Date.now() - state.lastActivityTs) > 45000) return;
      engine.recordActiveSeconds(profile, 5);
      updateUsageStrip();
    }, 5000);

    function flushOnExit() {
      persistIfEnabled();
      if (syncClient && syncClient.isConfigured()) {
        try {
          syncClient.enqueueSession(engine.buildTakeHomeResult(profile), profile);
          syncClient.flushQueue();
        } catch (_) {}
      }
    }
    window.addEventListener('pagehide', function () {
      try { clearInterval(activeTimerId); } catch (_) {}
      flushOnExit();
    });

    if (hashParams['lite-turnin'] || hashParams.mb || hashParams.practice || hashParams.mailbox) {
      connectMailboxFromInput(rawHash);
    }
    renderRosterKiosk();
    setZenMode(state.zenMode);
    loadNextPractice({ step: profile.currentStep });
    if (hashParams.from === 'alloflow') {
      var bootMs = bank.getMilestone(profile.currentStep);
      setFeedback('Opened from your AlloFlow Math lesson — matched to Step ' + profile.currentStep + ' (' + (bootMs ? bootMs.name : 'Visual Math') + ').', 'good');
    }
    if (syncClient && syncClient.isConfigured() && typeof syncClient.getPendingOverrides === 'function') {
      Promise.resolve(syncClient.getPendingOverrides(profile.learnerCode)).then(function (resp) {
        var list = (resp && Array.isArray(resp.overrides)) ? resp.overrides : [];
        if (!list.length) return;
        var changed = false;
        list.forEach(function (ov) {
          if (!ov) return;
          if (ov.action === 'set_step' && Number(ov.step) >= 1) {
            profile.currentStep = Math.max(1, Math.min(bank.MILESTONES.length, Math.round(Number(ov.step))));
            if (profile.milestones[profile.currentStep]) profile.milestones[profile.currentStep].unlocked = true;
            changed = true;
          } else if (ov.action === 'set_weekly_goal' && Number(ov.weeklyGoalMin) >= 15) {
            profile.weeklyGoalMin = Math.max(15, Math.min(120, Math.round(Number(ov.weeklyGoalMin))));
            changed = true;
          }
        });
        if (changed) {
          persistIfEnabled();
          loadNextPractice({ step: profile.currentStep });
        }
      }).catch(function () {});
    }
    if (hashParams.builder === '1') renderPrintableBuilder(profile.currentStep);
    else if (hashParams.print === 'cert') renderPrintableCertificate(engine.buildMilestoneCertificate(profile, profile.currentStep));
    else if (hashParams.print === 'family') renderPrintableFamilyNote(hashParams.lang || profile.homeLanguage || 'en');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
