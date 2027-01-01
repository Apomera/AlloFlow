// AlloFlow Guided Math Pathway — Browser Controller (packets-math-pathway.html).
// Pure DOM construction (zero innerHTML, zero inline handlers, zero AI).
// Embeds AlloPacketManipulatives.ADAPTERS live with automatic CRA scaffold fading:
//   Standard (labelMode='after') -> Guided Clue (labelMode='always') -> 30-second Visual Worked Model.
(function () {
  'use strict';

  var MAILBOX_ENDPOINT_RE = /^https:\/\/script\.google\.com\/(?:a\/macros\/([A-Za-z0-9.-]+)\/|macros\/)s\/[A-Za-z0-9_-]+\/exec$/;
  var MAILBOX_ROOM_CODE_RE = /^[A-Z0-9]{4,8}$/;
  var MAILBOX_ROOM_KEY_RE = /^L1\.[0-9a-f]{64}$/i;
  var MAILBOX_PACK_ID_RE = /^PK-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  var MAILBOX_SECRET_RE = /^[A-Za-z0-9_-]{12,96}$/;
  var OPTIONAL_SCRIPT_LOADS = Object.create(null);
  var ALLOWED_OPTIONAL_SCRIPTS = {
    'word_sounds_take_home_loader.js': function () { return typeof window !== 'undefined' ? (window.AlloWordSoundsTakeHome || null) : null; },
    'packets_results_reader.js': function () { return typeof window !== 'undefined' ? (window.AlloPacketResults || window.AlloPacketResultsReader || null) : null; },
  };

  function ensureOptionalScript(file) {
    var getter = Object.prototype.hasOwnProperty.call(ALLOWED_OPTIONAL_SCRIPTS, file) ? ALLOWED_OPTIONAL_SCRIPTS[file] : null;
    if (!getter) return Promise.resolve(null);
    var ready = getter();
    if (ready) return Promise.resolve(ready);
    if (typeof document === 'undefined' || !document.head) return Promise.resolve(null);
    if (!OPTIONAL_SCRIPT_LOADS[file]) {
      OPTIONAL_SCRIPT_LOADS[file] = new Promise(function (resolve) {
        var settled = false;
        var sc = document.createElement('script');
        var finish = function () {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          sc.onload = sc.onerror = null;
          if (sc.parentNode) sc.parentNode.removeChild(sc);
          var val = getter();
          if (!val) delete OPTIONAL_SCRIPT_LOADS[file];
          resolve(val || null);
        };
        var timer = setTimeout(finish, 8000);
        sc.src = file;
        sc.onload = sc.onerror = finish;
        try {
          document.head.appendChild(sc);
        } catch (_) {
          finish();
        }
      });
    }
    return OPTIONAL_SCRIPT_LOADS[file];
  }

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

  function getAllowedMailboxDomain() {
    var doc = typeof document !== 'undefined' ? document : null;
    if (!doc || typeof doc.querySelector !== 'function') return '';
    var meta = doc.querySelector('meta[name="alloflow-mailbox-domain"]');
    var val = meta ? String(meta.getAttribute('content') || '').trim().toLowerCase() : '';
    return /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/.test(val) ? val : '';
  }

  function validateMailboxEndpoint(rawUrl, overrideDomain) {
    var u = String(rawUrl || '').trim();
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
    var api = typeof window !== 'undefined' && window.AlloPacketMailboxLiteTurnIn;
    if (api && typeof api.validateEndpoint === 'function') {
      var apiRes = api.validateEndpoint(u, overrideDomain);
      if (!apiRes || !apiRes.ok) return apiRes || { ok: false, error: 'Invalid Class Mailbox address.' };
    }
    return { ok: true, url: u, domain: m[1] ? String(m[1]).toLowerCase() : '' };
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

  function submitFullMathMailbox(opts) {
    var api = typeof window !== 'undefined' && window.AlloPacketMailboxLiteTurnIn;
    if (!api || !api.sendFullClassMailbox) return Promise.reject(new Error('Class Mailbox is unavailable. Save the results file instead.'));
    return api.sendFullClassMailbox(opts);
  }

  function parseKioskRoster(raw) {
    var s = String(raw || '').trim();
    if (!s) return [];
    var out = [];
    s.split(',').slice(0, 60).forEach(function (tok) {
      var clean = tok.trim();
      if (!clean) return;
      var parts = clean.split(':');
      var code = String(parts[0] || '').replace(/[^\p{L}\p{M}\p{N} ._-]+/gu, '').trim().slice(0, 40);
      var step = Math.max(1, Math.min(20, Math.round(Number(parts[1]) || 1)));
      if (code && !out.some(function (row) { return row.code.toLowerCase() === code.toLowerCase(); })) out.push({ code: code, step: step, placement: /^(place|placement)$/i.test(parts[1] || '') });
    });
    return out;
  }

  function legacyMathTextToSpeech(raw) {
    var s = String(raw || '').replace(/\s+/g, ' ').trim();
    if (!s) return '';
    var DENOM_SING = { 2: 'half', 3: 'third', 4: 'fourth', 5: 'fifth', 6: 'sixth', 8: 'eighth', 9: 'ninth', 10: 'tenth', 12: 'twelfth' };
    var DENOM_PLUR = { 2: 'halves', 3: 'thirds', 4: 'fourths', 5: 'fifths', 6: 'sixths', 8: 'eighths', 9: 'ninths', 10: 'tenths', 12: 'twelfths' };
    s = s.replace(/\b(\d{1,2})\s*\/\s*(\d{1,2})\b/g, function (full, nStr, dStr) {
      var n = Number(nStr), d = Number(dStr);
      if (DENOM_SING[d]) return n + ' ' + (n === 1 ? DENOM_SING[d] : DENOM_PLUR[d]);
      return n + ' over ' + d;
    });
    s = s.replace(/(^|[\s(,]|(?:at|to|from)\s+)[-−](\d+(?:\.\d+)?)/gi, '$1negative $2');
    s = s.replace(/\b(\d+)([a-zA-Z])\b/g, '$1 $2');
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
    // Secondary / SAT notation: y-hat, theta, degrees, radicals, exponents, superscripts, dot product, trig
    s = s.replace(/ŷ/g, 'y hat');
    s = s.replace(/θ/g, 'theta');
    s = s.replace(/°/g, ' degrees');
    s = s.replace(/(\d)\s*√\s*(\d+(?:\.\d+)?|[a-zA-Z])\b/g, '$1 square root of $2');
    s = s.replace(/√\s*\(([^)]+)\)/g, 'square root of ($1)');
    s = s.replace(/√\s*(\d+(?:\.\d+)?|[a-zA-Z])\b/g, 'square root of $1');
    s = s.replace(/√/g, 'square root of ');
    s = s.replace(/([A-Za-z0-9)])\s*\^\s*([-−])(\d+(?:\.\d+)?)/g, '$1 to the power of negative $3');
    s = s.replace(/([A-Za-z0-9)])\s*\^\s*([-−])([a-zA-Z])\b/g, '$1 to the power of negative $3');
    s = s.replace(/([A-Za-z0-9)])\s*\^\s*\(([^)]+)\)/g, '$1 to the power of ($2)');
    s = s.replace(/([A-Za-z0-9)])\s*\^\s*([A-Za-z0-9]+)/g, '$1 to the power of $2');
    s = s.replace(/²/g, ' squared');
    s = s.replace(/³/g, ' cubed');
    s = s.replace(/\s*·\s*/g, ' times ');
    s = s.replace(/\bsin\b(?=\s*\(|\s+(?:theta\b|\d|[A-Za-z]\b|of\b))/g, 'sine');
    s = s.replace(/\bcos\b(?=\s*\(|\s+(?:theta\b|\d|[A-Za-z]\b|of\b))/g, 'cosine');
    s = s.replace(/\btan\b(?=\s*\(|\s+(?:theta\b|\d|[A-Za-z]\b|of\b))/g, 'tangent');
    // Speak negative signed numbers and negative variables clearly without mangling hyphenated words like "step-2" or "y-intercept"
    s = s.replace(/(^|[\s(,=≤≥<>]|(?:at|to|from)\s+)[-−](\d+(?:\.\d+)?)/gi, '$1negative $2');
    s = s.replace(/(^|[\s(,=≤≥<>]|(?:at|to|from)\s+)[-−]([a-zA-Z])(?![a-zA-Z0-9])/gi, '$1negative $2');
    // Separate algebra coefficients like 2x -> 2 x
    s = s.replace(/\b(\d+)([a-zA-Z])\b/g, '$1 $2');
    // Speak arrows and math operators clearly
    s = s.replace(/\s*->\s*/g, ' to ');
    s = s.replace(/\s*×\s*/g, ' times ');
    s = s.replace(/\s*÷\s*/g, ' divided by ');
    s = s.replace(/\s*\+\s*/g, ' plus ');
    s = s.replace(/\s+[−-]\s+/g, ' minus ');
    s = s.replace(/<,\s*=,\s*or\s*>/g, 'less than, equal to, or greater than');
    s = s.replace(/\s*(?:<=|≤)\s*/g, ' is less than or equal to ');
    s = s.replace(/\s*(?:>=|≥)\s*/g, ' is greater than or equal to ');
    s = s.replace(/\s*<\s*/g, ' is less than ');
    s = s.replace(/\s*>\s*/g, ' is greater than ');
    s = s.replace(/\s*=\s*/g, ' equals ');
    return s.replace(/\s+/g, ' ').trim();
  }

  if (typeof window !== 'undefined') {
    window.AlloMathPathwayMailbox = {
      getAllowedMailboxDomain: getAllowedMailboxDomain,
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
      setTimeout(function () { try { URL.revokeObjectURL(rev); } catch (_) {} }, 15000);
      return true;
    } catch (_) {
      if (a && a.parentNode) { try { a.parentNode.removeChild(a); } catch (__) {} }
      if (url) { try { URL.revokeObjectURL(url); } catch (__) {} }
      return false;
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
          if (typeof v === 'string') {
            v.split(';').forEach(function (decl) {
              var idx = decl.indexOf(':');
              if (idx <= 0) return;
              var prop = decl.slice(0, idx).trim();
              var rawVal = decl.slice(idx + 1).trim();
              if (!prop || !rawVal) return;
              var important = /\s*!important\s*$/i.test(rawVal);
              var val = important ? rawVal.replace(/\s*!important\s*$/i, '').trim() : rawVal;
              if (val) node.style.setProperty(prop, val, important ? 'important' : '');
            });
          } else if (v && typeof v === 'object') {
            Object.keys(v).forEach(function (sk) {
              if (sk.indexOf('--') === 0 || sk.indexOf('-') >= 0) node.style.setProperty(sk, String(v[sk]));
              else node.style[sk] = v[sk];
            });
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

  function init() {
    var bank = window.AlloMathPathwayBank;
    var engine = window.AlloMathPathway;
    var manips = window.AlloPacketManipulatives;
    var liteApi = window.AlloPacketMailboxLiteTurnIn;
    var syncApi = window.AlloDistrictSync;
    if (!bank || !engine || !manips) return;

    var rawHash = (window.location && window.location.hash) || '';
    var hashParams = parseHashParams(rawHash);
    var freshStart = !!(window.history && window.history.state && window.history.state.pathwayFresh);
    var stationEntry = (hashParams.kiosk || hashParams.roster) ? window.AlloPathwayReturns.stationEntry(
      hashParams['lite-turnin'] || hashParams.mb || hashParams.practice || hashParams.mailbox || hashParams.hub) : null;
    var hasSensitiveHash = !!(hashParams.student || hashParams.learner || hashParams['lite-turnin'] || hashParams.mb || hashParams.practice || hashParams.mailbox || hashParams.hub || hashParams.token || hashParams.syncToken || hashParams.kiosk || hashParams.roster);
    if (hasSensitiveHash) {
      try {
        if (window.history && typeof window.history.replaceState === 'function') {
          var keep = [];
          ['student', 'learner', 'step', 'zen', 'kiosk', 'roster', 'from', 'builder', 'print', 'lang', 'std', 'hs', 'domain'].forEach(function (key) {
            if (hashParams[key]) keep.push(key + '=' + encodeURIComponent(hashParams[key]));
          });
          var entry = stationEntry || (freshStart ? { pathwayFresh: true } : null);
          window.history.replaceState(entry, '', window.location.pathname + window.location.search + (keep.length ? '#' + keep.join('&') : ''));
        }
      } catch (_) {}
    }

    var assigned = String(hashParams.student || hashParams.learner || '').trim().slice(0, 40);
    var roster = parseKioskRoster(hashParams.kiosk || hashParams.roster);
    var rememberKey = 'alloflow-packets-math-pathway-remember/1';
    var storageSlot = engine.STORAGE_KEY;
    var remembered = false;
    var profilesHere = Object.create(null);
    var deliveries = new WeakMap();
    var fractionTrail = null;
    var checkingFractionTrail = false;

    function mathProfileFor(code, fresh) {
      var restored = null;
      storageSlot = engine.STORAGE_KEY;
      if (!fresh && !roster.length) {
        try {
          var storage = window.localStorage;
          var primary = storage.getItem(engine.STORAGE_KEY);
          var p = primary && engine.importBackpack(primary);
          if (code && ((p && p.learnerCode !== code) || storage.getItem(engine.STORAGE_KEY + '/' + code))) {
            storageSlot = engine.STORAGE_KEY + '/' + code;
            p = engine.importBackpack(storage.getItem(storageSlot));
          }
          if (p && (!code || code === p.learnerCode) &&
              (storageSlot !== engine.STORAGE_KEY || storage.getItem(rememberKey) === '1')) restored = p;
        } catch (_) {}
      }
      remembered = !!restored;
      return profilesHere[code] || restored || engine.createProfile({ learnerCode: code || 'MathExplorer1' });
    }

    var profile = mathProfileFor(roster.length || freshStart ? '' : assigned, freshStart);
    if (hashParams.step && isFinite(Number(hashParams.step))) {
      var reqStep = Math.max(1, Math.min(bank.MILESTONES.length, Math.round(Number(hashParams.step))));
      profile.currentStep = reqStep;
      if (profile.milestones[reqStep]) profile.milestones[reqStep].unlocked = true;
    }

    var syncClient = null;
    if (hashParams.hub && syncApi && typeof syncApi.createSyncClient === 'function') {
      // Keep a math link's credentials and queue out of the reading hub storage.
      var storageForMath = {
        getItem: function (k) { try { return window.sessionStorage.getItem('math/' + k); } catch (_) { return null; } },
        setItem: function (k, v) { try { window.sessionStorage.setItem('math/' + k, v); } catch (_) {} },
        removeItem: function (k) { try { window.sessionStorage.removeItem('math/' + k); } catch (_) {} },
      };
      syncClient = syncApi.createSyncClient({ storage: storageForMath });
    }
    var bootHubToken = hashParams.syncToken || hashParams.token || '';
    if (syncClient && hashParams.hub && bootHubToken) {
      var bootHubMode = (hashParams.syncMode || hashParams.hubMode) === 'apps_script' ? 'apps_script' : 'self_hosted';
      var bootHubLock = getAllowedMailboxDomain();
      var bootHubBlocked = bootHubLock && (bootHubMode === 'apps_script' || /^https:\/\/script\.google\.com\//i.test(String(hashParams.hub).trim())) && !validateMailboxEndpoint(hashParams.hub).ok;
      if (!bootHubBlocked) {
        try {
          syncClient.configure({
            endpointUrl: hashParams.hub,
            token: bootHubToken,
            mode: bootHubMode,
          });
        } catch (_) {}
      }
    }

    var state = {
      mode: 'practice', // 'practice' | 'placement' | 'warmup' | 'capstone' | 'hs_rti'
      placement: null,
      warmup: null,
      capstone: null,
      hsRti: {
        activeProblem: null,
        hintsShown: 0,
        workedShown: false,
        attemptNo: 0,
        firstSeq: 0,
        startedAtMs: 0,
        lastMisconception: null,
        resolved: false,
      },
      kioskRoster: roster,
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
      viewMode: (hashParams.mode === 'teacher' || hashParams.teacher === '1') ? 'teacher' : 'student',
      zenMode: !!(assigned || roster.length || hashParams['lite-turnin'] || hashParams.mb || hashParams.practice || hashParams.mailbox || hashParams.zen === '1'),
      autoRead: Boolean(profile.autoRead),
      naturalVoice: Boolean(profile.naturalVoice),
      quietChimes: false,
      celebration: null,
      lastActivityTs: Date.now(),
      mailbox: null,
      rememberDevice: remembered,
      reteachStd: '',
      reteachTarget: null,
    };

    if ($('mpw-unit-progress') && window.matchMedia && window.matchMedia('(max-width: 44rem)').matches) $('mpw-unit-progress').open = false;
    // Reopening the same profile still starts a new visit to the station.
    var learnerView = 0;
    function resetMathView() {
      learnerView++;
      ['mpw-download-window', 'mpw-export-csv', 'mpw-hs-export-results-csv'].forEach(function (id) {
        if ($(id)) $(id).disabled = false;
      });
      if ($('mpw-zen-tools')) $('mpw-zen-tools').open = false;
      if ($('mpw-unit-progress')) $('mpw-unit-progress').open = !(window.matchMedia && window.matchMedia('(max-width: 44rem)').matches);
      stopSpeech();
      state.autoRead = Boolean(profile.autoRead);
      state.naturalVoice = Boolean(profile.naturalVoice);
      if (speech) speech.reset();
      state.rememberDevice = !roster.length && remembered;
      var udl = window.AlloPacketUdl;
      if (udl && udl.getLang && udl.setLang && udl.getLang() !== profile.homeLanguage) {
        udl.setLang(profile.homeLanguage || 'en', { fromPageSelect: true, persist: false });
      }
      state.warmup = null;
      state.capstone = null;
      state.celebration = null;
      state.hsRti = {
        activeProblem: null,
        hintsShown: 0,
        workedShown: false,
        attemptNo: 0,
        firstSeq: 0,
        startedAtMs: 0,
        lastMisconception: null,
        resolved: false,
      };
      state.freshItemsByStep = Object.create(null);
      state.freshPoolByStep = Object.create(null);
      state.supportsUsed = [];
      state.lastActivityTs = Date.now();
      if ($('mpw-learner-code')) $('mpw-learner-code').value = profile.learnerCode;
      if ($('mpw-remember-device')) $('mpw-remember-device').checked = state.rememberDevice;
      if ($('mpw-erase-device')) $('mpw-erase-device').disabled = !state.rememberDevice;
      if ($('mpw-scratchpad-input')) $('mpw-scratchpad-input').value = '';
      if ($('mpw-scratchpad-box')) $('mpw-scratchpad-box').hidden = true;
      ['mpw-builder-sheet', 'mpw-mailbox-status', 'mpw-import-status', 'mpw-export-status', 'mpw-hs-export-status'].forEach(function (id) {
        if ($(id)) $(id).textContent = '';
      });
      if ($('mpw-builder-sheet')) $('mpw-builder-sheet').hidden = true;
      setFeedback('', '');
    }

    function markActive() { state.lastActivityTs = Date.now(); }

    function getKioskSessionKey() {
      if (!state.kioskRoster || !state.kioskRoster.length) return '';
      var sig = state.kioskRoster.map(function (r) {
        return String(r.code || '').toLowerCase() + ':' + (r.placement ? 'place' : r.step);
      }).join(',');
      return 'alloflow-kiosk-session/math/' + (stationEntry ? stationEntry.stationId + '/' : '') + sig;
    }

    function saveKioskSession() {
      var key = getKioskSessionKey();
      if (!key) return;
      var warning = $('mpw-storage-warning');
      try {
        if (!window.sessionStorage) throw new Error('Storage unavailable');
        if (state.kioskActiveCode) {
          var ak = state.kioskActiveCode.toLowerCase();
          state.kioskProfiles[ak] = profile;
          if ($('mpw-scratchpad-input')) state.kioskScratchpads[ak] = String($('mpw-scratchpad-input').value || '');
        }
        var serialized = Object.create(null);
        Object.keys(state.kioskProfiles).forEach(function (k) {
          if (state.kioskProfiles[k]) serialized[k] = engine.exportBackpack(state.kioskProfiles[k], true);
        });
        window.sessionStorage.setItem(key, JSON.stringify({
          profiles: serialized,
          scratchpads: state.kioskScratchpads,
        }));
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
        if (!parsed || typeof parsed !== 'object') return;
        var restored = 0;
        if (parsed.profiles && typeof parsed.profiles === 'object') {
          Object.keys(parsed.profiles).forEach(function (k) {
            var p = engine.importBackpack(parsed.profiles[k]);
            if (p && p.learnerCode.toLowerCase() === k && roster.some(function (r) { return r.code === p.learnerCode; })) {
              state.kioskProfiles[k] = p;
              if ((Array.isArray(p.attemptHistory) && p.attemptHistory.length > 0) || Number(p.activeSeconds || 0) > 0 || (p.capstones && Object.keys(p.capstones).length > 0)) {
                restored += 1;
              }
            }
          });
        }
        if (parsed.scratchpads && typeof parsed.scratchpads === 'object') {
          Object.keys(parsed.scratchpads).forEach(function (k) {
            if (state.kioskProfiles[k]) state.kioskScratchpads[k] = String(parsed.scratchpads[k] || '').slice(0, 4000);
          });
        }
        state.kioskRestoredCount = restored;
      } catch (_) {}
    }

    function clearKioskSession() {
      var key = getKioskSessionKey();
      var warning = $('mpw-storage-warning');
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
      state.kioskScratchpads = Object.create(null);
      state.kioskActiveCode = '';
      state.kioskRestoredCount = 0;
      if ($('mpw-scratchpad-input')) $('mpw-scratchpad-input').value = '';
      setFeedback('Cleared this tab\'s station session. Ready for a new group.', '');
      renderRosterKiosk();
    }

    restoreKioskSession();

    function persistIfEnabled() {
      saveKioskSession();
      if (!state.rememberDevice || roster.length) return;
      try {
        var storage = window.localStorage;
        var saved = engine.importBackpack(storage.getItem(storageSlot));
        if (storageSlot === engine.STORAGE_KEY && saved && saved.learnerCode !== profile.learnerCode) storageSlot += '/' + profile.learnerCode;
        window.AlloPathwayReturns.saveDeviceBackpack(storage, storageSlot, engine.exportBackpack(profile, true),
          storageSlot === engine.STORAGE_KEY ? rememberKey : null);
        if ($('mpw-erase-device')) $('mpw-erase-device').disabled = false;
      } catch (_) {
        state.rememberDevice = false;
        if ($('mpw-remember-device')) $('mpw-remember-device').checked = false;
        setFeedback('Could not remember this learner. Save a backpack before leaving.', 'warn');
      }
    }

    function forgetMathProfile() {
      state.rememberDevice = false;
      if ($('mpw-remember-device')) $('mpw-remember-device').checked = false;
      try {
        var stored = engine.importBackpack(window.localStorage.getItem(storageSlot));
        if (stored && stored.learnerCode === profile.learnerCode) {
          window.localStorage.removeItem(storageSlot);
          if (storageSlot === engine.STORAGE_KEY) window.localStorage.removeItem(rememberKey);
        }
      } catch (_) {
        var warning = 'Could not erase the saved math work. Saving is off for this tab. Try erasing again before sharing this device.';
        if ($('mpw-export-status')) $('mpw-export-status').textContent = warning;
        if ($('mpw-erase-device')) $('mpw-erase-device').disabled = false;
        setFeedback(warning, 'warn');
        return false;
      }
      if ($('mpw-erase-device')) $('mpw-erase-device').disabled = true;
      setFeedback('Cleared saved progress for this learner. Your current work is still open.', 'good');
      return true;
    }

    function isSrQuiet() {
      try {
        if (window.AlloPathwaySpeech && typeof window.AlloPathwaySpeech.isScreenReaderQuiet === 'function' && window.AlloPathwaySpeech.isScreenReaderQuiet()) {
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

    function playChime(kind) {
      if (state.quietChimes || isSrQuiet()) return;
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

    var speech = window.AlloPathwaySpeech && window.AlloPathwaySpeech.create('mpw', {
      stop: stopSpeech,
      preview: function () { speakText('Three plus two is five.'); },
      useHeart: function () { return state.naturalVoice; },
      setHeart: function (on) {
        state.naturalVoice = profile.naturalVoice = on;
        persistIfEnabled();
      },
    });

    var narrationShardLoads = Object.create(null);
    var preloadTimers = [];
    var MATH_AUDIO_SHARDS = {
      common: 'packets_math_pathway_audio/common.js',
      steps_01_05: 'packets_math_pathway_audio/steps_01_05.js',
      steps_06_10: 'packets_math_pathway_audio/steps_06_10.js',
      steps_11_14: 'packets_math_pathway_audio/steps_11_14.js',
      steps_15_18: 'packets_math_pathway_audio/steps_15_18.js',
      steps_19_20: 'packets_math_pathway_audio/steps_19_20.js',
    };
    function mathShardForContext(stepNum, mode) {
      if (mode === 'placement' || mode === 'strategy') return 'common';
      var s = Number(stepNum) || 0;
      if (s >= 1 && s <= 5) return 'steps_01_05';
      if (s >= 6 && s <= 10) return 'steps_06_10';
      if (s >= 11 && s <= 14) return 'steps_11_14';
      if (s >= 15 && s <= 18) return 'steps_15_18';
      if (s >= 19 && s <= 20) return 'steps_19_20';
      return 'common';
    }
    function isNarrationShardReady(stepNum, mode) {
      var shardName = mathShardForContext(stepNum, mode);
      var audioBank = window.AlloPathwayNarrationAudio;
      return Boolean((audioBank && audioBank.shards && audioBank.shards[shardName]) || (audioBank && audioBank.clips && !audioBank.shards));
    }
    function ensureNarrationAudio(stepNum, mode) {
      var shardName = mathShardForContext(stepNum, mode);
      var shardFile = MATH_AUDIO_SHARDS[shardName] || MATH_AUDIO_SHARDS.common;
      var audioBank = window.AlloPathwayNarrationAudio;
      if (audioBank && audioBank.shards && audioBank.shards[shardName]) return Promise.resolve(audioBank);
      if (audioBank && audioBank.clips && !audioBank.shards) return Promise.resolve(audioBank);
      if (!narrationShardLoads[shardName]) {
        narrationShardLoads[shardName] = new Promise(function (resolve) {
          try {
            var sc = document.createElement('script');
            var done = function () {
              clearTimeout(tm);
              sc.onload = sc.onerror = null;
              if (sc.parentNode) sc.parentNode.removeChild(sc);
              resolve(window.AlloPathwayNarrationAudio || null);
            };
            var tm = setTimeout(done, 6000);
            sc.src = shardFile;
            sc.onload = sc.onerror = done;
            document.head.appendChild(sc);
          } catch (_) {
            resolve(null);
          }
        });
      }
      return narrationShardLoads[shardName];
    }
    function preloadNarrationAudio(stepNum, mode) {
      if (typeof document === 'undefined' || !document.head) return;
      if (isNarrationShardReady(stepNum, mode)) return;
      var shardName = mathShardForContext(stepNum, mode);
      if (narrationShardLoads[shardName]) return;
      var fire = function () {
        if (!isNarrationShardReady(stepNum, mode)) ensureNarrationAudio(stepNum, mode);
      };
      if (typeof window.requestIdleCallback === 'function') {
        try { window.requestIdleCallback(fire, { timeout: 400 }); return; } catch (_) {}
      }
      var tid = window.setTimeout(fire, 140);
      preloadTimers.push(tid);
    }

    function clearPromptKaraoke() {
      var host = $('mpw-stage-host');
      if (!host || typeof host.querySelectorAll !== 'function') return;
      var lit = host.querySelectorAll('.mpw-prompt-word.is-speaking-word');
      for (var i = 0; i < lit.length; i += 1) {
        lit[i].classList.remove('is-speaking-word');
        lit[i].removeAttribute('data-mpw-speaking-word');
      }
    }

    function countSpokenTokens(str) {
      var m = String(str || '').match(/[A-Za-z0-9]+(?:['\u2019-][A-Za-z0-9]+)*/g);
      return m ? m.length : 0;
    }

    function ensureKaraokeSpans(node) {
      if (!node || typeof node.querySelectorAll !== 'function') return [];
      var existing = node.querySelectorAll('.mpw-prompt-word');
      if (existing.length) return Array.prototype.slice.call(existing);
      var raw = String(node.textContent || '');
      if (!raw.trim()) return [];
      var re = /(\d{1,2}\/\d{1,2}|√\d+(?:\.\d+)?|[A-Za-z0-9]+(?:\^[-−]?[A-Za-z0-9]+)?[²³]?°?(?:['\u2019-][A-Za-z0-9]+)*|[×÷+=≤≥<>·ŷθ°])/g;
      var spans = [];
      var last = 0;
      var m;
      var idx = 0;
      node.textContent = '';
      while ((m = re.exec(raw)) !== null) {
        if (m.index > last) node.appendChild(document.createTextNode(raw.slice(last, m.index)));
        var sp = el('span', 'mpw-prompt-word', m[1]);
        sp.setAttribute('data-mpw-word-idx', String(idx));
        node.appendChild(sp);
        spans.push(sp);
        idx += 1;
        last = m.index + m[1].length;
      }
      if (last < raw.length) node.appendChild(document.createTextNode(raw.slice(last)));
      return spans;
    }

    function buildKaraokeSpanMap(spans, spokenText, markCount) {
      var spanCount = Array.isArray(spans) ? spans.length : 0;
      if (!spanCount) return function () { return -1; };
      var cleanCount = countSpokenTokens(spokenText);
      var spokenTotal = (markCount && markCount > 0)
        ? Math.min(markCount, cleanCount || markCount)
        : cleanCount;
      if (spokenTotal <= 1 || spanCount === 1) return function () { return 0; };
      if (spokenTotal === spanCount) {
        return function (idx) { return Math.max(0, Math.min(spanCount - 1, idx)); };
      }
      var cumWeights = [];
      var totalWeight = 0;
      for (var i = 0; i < spanCount; i += 1) {
        var spTxt = (spans[i] && spans[i].textContent) || '';
        var w = Math.max(1, countSpokenTokens(mathTextToSpeech(spTxt)));
        totalWeight += w;
        cumWeights.push(totalWeight);
      }
      return function (idx) {
        var clamped = Math.max(0, Math.min(spokenTotal - 1, Number(idx) || 0));
        if (clamped === 0) return 0;
        if (clamped >= spokenTotal - 1) return spanCount - 1;
        var pos = ((clamped + 0.5) / spokenTotal) * totalWeight;
        for (var j = 0; j < cumWeights.length; j += 1) {
          if (pos <= cumWeights[j]) return j;
        }
        return spanCount - 1;
      };
    }

    function stopSpeech() {
      clearPromptKaraoke();
      if (speech) speech.cancel();
    }

    function makeKaraokeOpts(spans, cleanText, markCount, bankKey, userInitiated) {
      var opts = {};
      if (bankKey) opts.bankKey = bankKey;
      if (userInitiated) opts.userInitiated = true;
      if (spans.length) {
        var mapIdx = buildKaraokeSpanMap(spans, cleanText, markCount);
        var litIdx = -1;
        opts.onWordIndex = function (idx) {
          var mapped = mapIdx(idx);
          if (mapped < 0 || mapped === litIdx) return;
          if (litIdx >= 0 && spans[litIdx]) {
            spans[litIdx].classList.remove('is-speaking-word');
            spans[litIdx].removeAttribute('data-mpw-speaking-word');
          }
          litIdx = mapped;
          if (spans[mapped]) {
            spans[mapped].classList.add('is-speaking-word');
            spans[mapped].setAttribute('data-mpw-speaking-word', '1');
          }
        };
      }
      return (opts.onWordIndex || opts.bankKey || opts.userInitiated) ? opts : undefined;
    }

    function speakText(text, targetEl, speakOpts) {
      var userInitiated = !!(speakOpts && speakOpts.userInitiated === true);
      if (isSrQuiet() && !userInitiated) return false;
      var clean = mathTextToSpeech(text);
      if (!speech || !clean) return false;
      clearPromptKaraoke();
      var legacyKey = legacyMathTextToSpeech(text);
      var promptNode = targetEl || ($('mpw-stage-host') && $('mpw-stage-host').querySelector('.mn-prompt, [data-mn-prompt]'));
      var spans = promptNode ? ensureKaraokeSpans(promptNode) : [];
      var rate = profile.calmPace ? 0.8 : 0.94;
      var stepForAudio = state.activeStep || (profile && profile.currentStep) || 1;
      var modeForAudio = state.mode === 'placement' ? 'placement' : (state.strategyWallOpen ? 'strategy' : 'practice');
      var lookupFn = window.AlloPathwaySpeech && typeof window.AlloPathwaySpeech.lookupNarrationClip === 'function'
        ? window.AlloPathwaySpeech.lookupNarrationClip
        : null;
      var clipNow = lookupFn ? lookupFn(clean, legacyKey) : null;
      if (clipNow) {
        var clipMarks = Array.isArray(clipNow.marks) ? clipNow.marks.length : 0;
        return !!speech.speak(clean, rate, clearPromptKaraoke, clearPromptKaraoke, makeKaraokeOpts(spans, clean, clipMarks, legacyKey, userInitiated));
      }
      // Warm the active step's pre-baked audio shard in the background without blocking
      // the click gesture so iOS Safari and local/Heart-Fast speech work synchronously.
      if (!isNarrationShardReady(stepForAudio, modeForAudio)) {
        preloadNarrationAudio(stepForAudio, modeForAudio);
      }
      return !!speech.speak(clean, rate, clearPromptKaraoke, clearPromptKaraoke, makeKaraokeOpts(spans, clean, 0, legacyKey, userInitiated));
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
      var usage = engine.getWeeklyUsage(profile);
      var mins = usage.weeklyMinutes;
      var goal = usage.goalMin;
      if ($('mpw-usage-text')) {
        $('mpw-usage-text').textContent = 'Weekly active math time: ' + mins + ' of ' + goal + ' min (pauses automatically when idle)';
      }
      if ($('mpw-zen-meta')) {
        var ms = bank.getMilestone(profile.currentStep);
        var stInfo = profile.milestones[ms.step] || { completedIds: [] };
        var lit = Math.min(ms.items.length, (stInfo.independentIds || []).length);
        var tot = (ms.items || []).length || 3;
        $('mpw-zen-meta').textContent = profile.learnerCode + ' · Step ' + ms.step + ' · ' + lit + '/' + tot + ' lanterns';
      }
      if ($('mpw-open-warmup')) {
        $('mpw-open-warmup').hidden = !!profile.untimedMode;
        $('mpw-open-warmup').disabled = !!profile.untimedMode;
      }
      if ($('mpw-fresh-pool')) {
        var curP = state.freshPoolByStep[state.activeStep || profile.currentStep] || 0;
        $('mpw-fresh-pool').textContent = curP > 0 ? ('Load fresh problems (Pool ' + (curP + 1) + ')') : 'Load fresh problems';
      }
      var weeklyPct = usage.pct;
      if ($('mpw-hs-weekly-text')) $('mpw-hs-weekly-text').textContent = mins + ' of ' + goal + ' min (' + weeklyPct + '%)';
      if ($('mpw-hs-weekly-bar')) $('mpw-hs-weekly-bar').setAttribute('aria-valuenow', String(weeklyPct));
      if ($('mpw-hs-weekly-fill')) $('mpw-hs-weekly-fill').style.width = weeklyPct + '%';
      updateSkillRefreshPills();
    }

    function updateSkillRefreshPills() {
      var due = typeof engine.getDueReviews === 'function' ? engine.getDueReviews(profile) : [];
      var count = Array.isArray(due) ? due.length : 0;
      var label = 'Skill Refresh (' + count + ' due)';
      ['mpw-skill-refresh', 'mpw-zen-skill-refresh'].forEach(function (id) {
        var btn = $(id);
        if (!btn) return;
        btn.hidden = count < 1;
        btn.textContent = label;
        btn.setAttribute('data-due-count', String(count));
        if (count >= 1) {
          btn.setAttribute('aria-label', 'Skill Refresh: ' + count + (count === 1 ? ' mastered skill' : ' mastered skills') + ' due for a quick review warm-up');
        } else {
          btn.removeAttribute('aria-label');
        }
      });
    }

    function launchSkillRefresh() {
      var due = typeof engine.getDueReviews === 'function' ? engine.getDueReviews(profile) : [];
      if (!Array.isArray(due) || !due.length) {
        updateSkillRefreshPills();
        return;
      }
      markActive();
      state.celebration = null;
      state.placement = null;
      state.mode = 'practice';
      setFeedback('Starting Skill Refresh warm-up for Step ' + due[0].step + ' (' + due.length + ' due).', '');
      loadNextPractice({ reviewKey: due[0].key });
      if ($('mpw-zen-tools')) $('mpw-zen-tools').open = false;
    }

    function syncLegacyUdlDuplicates() {
      var hasUnified = Boolean(window.AlloPacketUdl && $('udl-comfort-bar'));
      if ($('mpw-toggle-large')) $('mpw-toggle-large').hidden = hasUnified;
      if ($('mpw-toggle-hc')) $('mpw-toggle-hc').hidden = hasUnified;
      var langSel = $('mpw-home-lang');
      if (langSel) {
        var langBox = typeof langSel.closest === 'function' ? langSel.closest('.pw-learner-box') : langSel.parentNode;
        if (langBox && langBox.classList && langBox.classList.contains('pw-learner-box')) {
          langBox.hidden = hasUnified;
        }
      }
    }

    var RTL_LANGS = { ar: true, fa: true, ps: true, ur: true };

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
        var meta = (typeof bi.getLanguagePack === 'function' ? bi.getLanguagePack(code) : null) || labels[code];
        var label = meta && (meta.nativeName || meta.name)
          ? ((meta.name || code) + (meta.nativeName && meta.nativeName !== meta.name ? (' (' + meta.nativeName + ')') : ''))
          : code.toUpperCase();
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
      var lang = String(profile.homeLanguage || 'en').trim().toLowerCase() || 'en';
      if (lang === 'en' || !bi) {
        note.hidden = true;
        note.textContent = '';
        note.removeAttribute('dir');
        note.removeAttribute('lang');
        return;
      }
      var pack = (typeof bi.getLanguagePack === 'function' ? bi.getLanguagePack(lang) : null) || (bi.LANGUAGES && bi.LANGUAGES[lang]);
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
      if (!dirText && pack && pack.strings && pack.strings.intro) dirText = pack.strings.intro;
      if (!dirText) {
        note.hidden = true;
        note.textContent = '';
        note.removeAttribute('dir');
        note.removeAttribute('lang');
        return;
      }
      var isRtl = Boolean(RTL_LANGS[lang] || (pack && (pack.dir === 'rtl' || pack.rtl)));
      if (isRtl) note.setAttribute('dir', 'rtl');
      else note.removeAttribute('dir');
      note.setAttribute('lang', lang);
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
        misconception_added_denominators: 'Added denominators instead of finding LCD',
        misconception_sign_distribution: 'Sign-distribution error across parentheses',
        misconception_forgot_invert_sign: 'Forgot to invert sign when moving term across "="',
        misconception_swapped_rise_run: 'Swapped rise and run (Δx/Δy instead of Δy/Δx)',
        misconception_swapped_x_y: 'Swapped x and y coordinates in ordered pair',
        misconception_forgot_zero_product_flip: 'Forgot to flip factor signs for quadratic roots',
        misconception_added_legs_directly: 'Added right-triangle legs instead of a² + b² = c²',
        misconception_trig_ratio_inverted: 'Inverted right-triangle trig ratio (SOH-CAH-TOA)',
        misconception_forgot_flip_inequality_sign: 'Forgot to flip inequality sign when dividing by a negative',
        misconception_open_closed_circle: 'Used open vs closed boundary circle inaccurately on number line',
        misconception_joint_instead_of_conditional: 'Used grand total instead of given-group total in conditional probability',
        misconception_reversed_residual_order: 'Computed Predicted − Actual instead of Actual − Predicted for residual',
        misconception_added_sequential_percents: 'Added sequential percents linearly instead of multiplying factors',
        misconception_additive_scaling_system: 'Added instead of multiplying scale factor on parallel system',
        misconception_used_180_instead_of_90: 'Used 180° instead of 90° for complementary right-triangle angles',
      };
      var wrap = el('div', 'mpw-diag-grid');
      var c1 = el('div', 'pw-diag-card');
      c1.appendChild(el('strong', '', 'Solved independently on the first try'));
      c1.appendChild(el('p', '', diag.totalProblems ? (diag.firstTryPct + '% across ' + diag.totalProblems + (diag.totalProblems === 1 ? ' problem' : ' problems') + ' · With a clue ' + diag.guidedWins + ' · After an example ' + diag.lessonWins) : 'Solve a problem to see how much support helped.'));
      wrap.appendChild(c1);

      var c2 = el('div', 'pw-diag-card');
      c2.appendChild(el('strong', '', 'Fluency & Word-Problem Transfer'));
      c2.appendChild(el('p', '', (diag.latestSprint
        ? ('Sprint: ' + diag.latestSprint.automatic + '/' + diag.latestSprint.total + ' automatic (≤3.5s) · ' + diag.latestSprint.buildingSpeed + ' building speed')
        : 'No fluency sprint yet (skipped in Untimed mode)') + ' · Word-Problem Capstones passed: ' + (diag.capstonesPassed || 0) + '/' + bank.MILESTONES.length));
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
      var lit = Math.min(total, (stInfo.independentIds || []).length);
      var themes = {
        number_place_value: { sky: '#e0f2fe', hill1: '#bae6fd', hill2: '#7dd3fc', label: 'Place Value Valley' },
        operations_fluency: { sky: '#dcfce7', hill1: '#bbf7d0', hill2: '#86efac', label: 'Array Meadow' },
        fractions_equivalence: { sky: '#ede9fe', hill1: '#ddd6fe', hill2: '#c4b5fd', label: 'Fraction Bridge' },
        measurement_number_line: { sky: '#fef3c7', hill1: '#fde68a', hill2: '#fcd34d', label: 'Measurement' },
        algebraic_thinking: { sky: '#e0e7ff', hill1: '#c7d2fe', hill2: '#a5b4fc', label: 'Algebra Peak' },
      };
      var th = themes[ms.strand] || themes.number_place_value;
      var area = ms.step >= 11 ? 'Math practice' : th.label;
      var ns = 'http://www.w3.org/2000/svg';
      var svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('viewBox', '0 0 640 120');
      svg.setAttribute('class', 'mpw-world-svg');
      svg.setAttribute('role', 'img');
      svg.setAttribute('focusable', 'false');
      svg.setAttribute('aria-label', area + ' — Step ' + ms.step + ': ' + lit + ' of ' + total + ' math lanterns lit');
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
      add('text', { x: 18, y: 24, fill: '#0f172a', 'font-size': 13, 'font-weight': 700 }, area + ' · Step ' + ms.step);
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
        var needsPlacement = entry.placement && !(savedK && savedK.placement);
        var solvedN = savedK && Array.isArray(savedK.completedItemIds) ? savedK.completedItemIds.length : 0;
        tile.appendChild(el('span', 'pw-kiosk-icon', icons[idx % icons.length]));
        tile.appendChild(el('span', '', entry.code));
        tile.appendChild(el('span', 'pw-kiosk-sub', needsPlacement ? 'Quick Placement' : 'Step ' + showStep + (solvedN ? (' · ' + solvedN + ' solved') : '')));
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
          resetMathView();
          if ($('mpw-scratchpad-input')) $('mpw-scratchpad-input').value = state.kioskScratchpads[kKey] || '';
          if ($('mpw-scratchpad-box')) $('mpw-scratchpad-box').hidden = true;
          if ($('mpw-toggle-scratchpad')) $('mpw-toggle-scratchpad').setAttribute('aria-expanded', 'false');
          if ($('mpw-zen-scratchpad')) $('mpw-zen-scratchpad').setAttribute('aria-expanded', 'false');
          if ($('mpw-learner-code')) $('mpw-learner-code').value = profile.learnerCode;
          saveKioskSession();
          host.hidden = true;
          setZenMode(true);
          if (entry.placement && !profile.placement) startPlacement();
          else loadNextPractice({ step: profile.currentStep });
          var heading = $('mpw-stage-heading');
          if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
        });
        grid.appendChild(tile);
      });
      host.appendChild(grid);
      if (state.kioskActiveCode) state.kioskProfiles[state.kioskActiveCode.toLowerCase()] = profile;
      var station = liteApi;
      if (station && station.mountStationExports) station.mountStationExports(host, {
        domain: 'math', profiles: state.kioskProfiles, deliveries: deliveries, engine: engine,
        download: downloadBlob, save: saveKioskSession, clear: clearKioskSession,
        ensureCsvLoader: function () { return ensureOptionalScript('word_sounds_take_home_loader.js'); }
      });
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
      focusMathStory();
      if (state.autoRead && items[0]) speakText(items[0].prompt);
    }

    function focusMathStory() {
      var prompt = document.querySelector('[data-mpw-capstone] .mn-prompt') || document.querySelector('[data-mpw-capstone]');
      if (prompt) { prompt.tabIndex = -1; prompt.focus(); }
    }

    function renderMathStory(step, milestone) {
      var link = $('mpw-story-trail-link');
      var local = $('mpw-story-problems');
      if (!link || !local) return;
      link.hidden = true;
      link.removeAttribute('href');
      local.hidden = true;
      if (!milestone || (roster.length && !state.kioskActiveCode)) return;
      var facts = (milestone.items || []).map(function (item) {
        var pair = /^(\d+\s*[x+\-]\s*\d+)(?:\s*=\s*\d+)?$/.exec(item.word);
        return pair ? pair[1].replace('x', '×') : '';
      }).filter(Boolean);
      // Older Story Trail builds only support whole-number facts. Keep the
      // local fraction stories available when that page cannot read a step link.
      // On USB file:// opens, skip fetch() to avoid CORS errors and assume
      // sibling packets-story-trail.html is present alongside this page.
      if (step === 7 && fractionTrail === null && !checkingFractionTrail) {
        if (typeof window !== 'undefined' && window.location && window.location.protocol === 'file:') {
          fractionTrail = true;
        } else if (typeof window.fetch === 'function') {
          checkingFractionTrail = true;
          window.fetch('packets-story-trail.html', { credentials: 'omit', redirect: 'error' })
            .then(function (res) { return res.ok ? res.text() : ''; })
            .then(function (html) {
              fractionTrail = /src=["']packets_story_pathway\.js(?:[?"'])/.test(html);
              if (fractionTrail && (state.activeStep || profile.currentStep) === 7) renderMathStory(7, bank.getMilestone(7));
            }).catch(function () { fractionTrail = false; });
        }
      }
      if (facts.length < 2 && !(step === 7 && fractionTrail)) {
        local.hidden = false;
        local.textContent = 'Try Step ' + step + ' story problems in Guided Math';
        return;
      }
      link.href = 'packets-story-trail.html#subject=math&pathway=math&step=' + step
        + '&title=' + encodeURIComponent('Step ' + step + ': ' + milestone.name)
        + '&learner=' + encodeURIComponent(profile.learnerCode)
        + (step === 7 ? '&skill=equivalent-fractions' : '&words=' + encodeURIComponent(facts.join(', ')));
      link.textContent = (step === 7 ? 'Practice equivalent fractions' : 'Practice Step ' + step + ' facts') + ' in Story Trail (new tab)';
      link.hidden = false;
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

    function setViewMode(mode) {
      var next = mode === 'teacher' ? 'teacher' : 'student';
      state.viewMode = next;
      var mainEl = $('main');
      if (mainEl) mainEl.setAttribute('data-mpw-mode', next);
      var stuBtn = $('mpw-mode-student');
      var tchBtn = $('mpw-mode-teacher');
      if (stuBtn) stuBtn.setAttribute('aria-pressed', next === 'student' ? 'true' : 'false');
      if (tchBtn) tchBtn.setAttribute('aria-pressed', next === 'teacher' ? 'true' : 'false');
      var hintEl = $('mpw-mode-hint');
      if (hintEl) {
        hintEl.textContent = next === 'teacher'
          ? 'Review progress, choose a starting step or export results below.'
          : 'Try a problem, choose a step or take placement to find a starting point.';
      }
    }

    function setZenMode(on) {
      state.zenMode = !!on;
      if (speech) speech.moveControls(state.zenMode);
      document.body.classList.toggle('pw-zen-mode', state.zenMode);
      var picking = !!(roster.length && !state.kioskActiveCode);
      if ($('mpw-zen-bar')) $('mpw-zen-bar').hidden = !state.zenMode || picking;
      if ($('mpw-stage-section')) $('mpw-stage-section').hidden = picking;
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
      var pick = engine.pickNextItem(profile, {
        step: step,
        extraItems: (opts && opts.reviewKey) ? null : extraItems,
        reviewKey: opts && opts.reviewKey,
        includeSpiral: Boolean(opts && opts.includeSpiral),
      });
      if (!pick) return;
      state.activeStep = pick.step;
      state.activeItem = pick.item;
      state.activeSpiralReview = pick.isSpiralReview ? {
        step: pick.step,
        reviewKey: pick.reviewKey || ('s' + pick.step),
        reason: pick.reviewReason || 'spaced_review',
      } : null;
      state.branchState = engine.createBranchState(pick.item, pick.step);
      state.supportsUsed = [];
      preloadNarrationAudio(state.activeStep, 'practice');
      renderAll();
      if (state.autoRead && pick.item && pick.item.prompt) speakText(pick.item.prompt);
    }

    var UDL93_FEELINGS = [
      { id: 'ready', label: 'Ready to keep going' },
      { id: 'growing', label: 'Getting the hang of it' },
      { id: 'checkin', label: 'Want a teacher check-in' },
    ];
    var UDL93_FOCUS_GOALS = [
      { id: 'use_hear_again', label: 'Use Hear Again' },
      { id: 'check_worked_example', label: 'Check a Worked Example first' },
      { id: 'take_my_time', label: 'Take my time' },
    ];

    var dismissedReflection = new WeakMap();
    function buildUdl93ReflectionStrip(contextTag, continueButton) {
      if (dismissedReflection.get(profile) === contextTag) return null;
      var strip = el('div', 'pw-udl93-strip pw-no-print');
      strip.setAttribute('data-udl93-strip', '1');
      strip.setAttribute('role', 'region');
      strip.setAttribute('aria-label', 'Optional reflection and focus goal');

      var head = el('div', 'pw-udl93-head');
      head.appendChild(el('strong', '', 'How did that feel?'));
      head.appendChild(el('span', 'hint', ' Optional check-in (not graded)'));
      var skipBtn = el('button', 'pw-btn pw-btn-quiet', 'Skip');
      skipBtn.type = 'button';
      skipBtn.setAttribute('data-udl93-skip', '1');
      skipBtn.addEventListener('click', function () {
        if (!strip.isConnected) return;
        dismissedReflection.set(profile, contextTag);
        var moveFocus = strip.contains(document.activeElement);
        if (strip.parentNode) strip.parentNode.removeChild(strip);
        if (moveFocus && continueButton && continueButton.isConnected) continueButton.focus();
      });
      head.appendChild(skipBtn);
      strip.appendChild(head);

      var curFeeling = (profile.udlReflection && profile.udlReflection.feeling) || '';
      var curGoal = profile.focusGoal || (profile.udlReflection && profile.udlReflection.focusGoal) || '';
      var statusNote = el('p', 'hint', '');
      statusNote.setAttribute('role', 'status');
      statusNote.setAttribute('aria-live', 'polite');

      var feelRow = el('div', 'pw-alert-actions');
      feelRow.setAttribute('role', 'group');
      feelRow.setAttribute('aria-label', 'How did that feel?');
      var feelBtns = [];
      UDL93_FEELINGS.forEach(function (opt) {
        var b = el('button', 'pw-btn pw-btn-quiet', opt.label);
        b.type = 'button';
        b.setAttribute('data-udl93-feeling', opt.id);
        b.setAttribute('aria-pressed', curFeeling === opt.id ? 'true' : 'false');
        b.addEventListener('click', function () {
          if (!strip.isConnected) return;
          curFeeling = curFeeling === opt.id ? '' : opt.id;
          profile.udlReflection = {
            feeling: curFeeling,
            focusGoal: curGoal,
            context: contextTag,
            updatedAt: new Date().toISOString().slice(0, 10),
          };
          feelBtns.forEach(function (btn) {
            btn.setAttribute('aria-pressed', btn.getAttribute('data-udl93-feeling') === curFeeling ? 'true' : 'false');
          });
          statusNote.textContent = curFeeling ? ('Check-in noted: ' + opt.label + '.') : 'Check-in cleared.';
          persistIfEnabled();
        });
        feelBtns.push(b);
        feelRow.appendChild(b);
      });
      strip.appendChild(feelRow);

      var goalWrap = el('div', 'pw-alert-actions');
      goalWrap.setAttribute('role', 'group');
      goalWrap.setAttribute('aria-label', 'Pick a focus goal');
      goalWrap.appendChild(el('span', 'hint', 'Pick a focus goal:'));
      var goalBtns = [];
      UDL93_FOCUS_GOALS.forEach(function (g) {
        var gb = el('button', 'pw-btn pw-btn-quiet', g.label);
        gb.type = 'button';
        gb.setAttribute('data-udl93-goal', g.id);
        gb.setAttribute('aria-pressed', curGoal === g.label ? 'true' : 'false');
        gb.addEventListener('click', function () {
          if (!strip.isConnected) return;
          curGoal = curGoal === g.label ? '' : g.label;
          profile.focusGoal = curGoal;
          profile.udlReflection = {
            feeling: curFeeling,
            focusGoal: curGoal,
            context: contextTag,
            updatedAt: new Date().toISOString().slice(0, 10),
          };
          goalBtns.forEach(function (btn) {
            btn.setAttribute('aria-pressed', btn.textContent === curGoal ? 'true' : 'false');
          });
          statusNote.textContent = curGoal ? ('Focus goal set: ' + curGoal + '.') : 'Focus goal cleared.';
          persistIfEnabled();
        });
        goalBtns.push(gb);
        goalWrap.appendChild(gb);
      });
      strip.appendChild(goalWrap);
      strip.appendChild(statusNote);
      return strip;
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
      var refStrip = buildUdl93ReflectionStrip('milestone-' + c.step, cont);
      if (refStrip) card.appendChild(refStrip);
      host.appendChild(card);
      if (typeof cont.focus === 'function') {
        try { cont.focus({ preventScroll: true }); } catch (_) {}
      }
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
          capBox.appendChild(el('h3', '', cap.entry.passed ? 'Both story problems solved independently' : 'Word-Problem Check Complete'));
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
          var capRef = buildUdl93ReflectionStrip('capstone-' + cap.step, backC);
          if (capRef) capBox.appendChild(capRef);
          host.appendChild(capBox);
          return;
        }
        var curC = cap.items[cap.idx];
        if (pill) pill.textContent = 'Word-Problem Transfer · Step ' + cap.step + ' (' + (cap.idx + 1) + ' of ' + cap.items.length + ')';
        capBox.appendChild(el('span', 'mpw-metric-chip', 'Schema: ' + curC.schema));
        var capPromptEl = el('p', 'mn-prompt', curC.prompt);
        capBox.appendChild(capPromptEl);
        var capReadRow = el('div', 'pw-alert-actions');
        var capReadBtn = el('button', 'pw-btn pw-btn-quiet', 'Read story aloud');
        capReadBtn.type = 'button';
        capReadBtn.setAttribute('data-mpw-capstone-read', 'prompt');
        capReadBtn.addEventListener('click', function () {
          markActive();
          speakText(curC.prompt, capPromptEl);
        });
        capReadRow.appendChild(capReadBtn);
        var capHintEl = null;
        if (cap.hintShown && curC.hint) {
          capHintEl = el('p', 'mpw-phase-banner', 'Visual Strategy Clue: ' + curC.hint);
          var capClueReadBtn = el('button', 'pw-btn pw-btn-quiet', 'Read clue aloud');
          capClueReadBtn.type = 'button';
          capClueReadBtn.setAttribute('data-mpw-capstone-read', 'hint');
          capClueReadBtn.addEventListener('click', function () {
            markActive();
            speakText(curC.hint, capHintEl);
          });
          capReadRow.appendChild(capClueReadBtn);
        }
        capBox.appendChild(capReadRow);
        if (capHintEl) capBox.appendChild(capHintEl);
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
              cap.firstResponse = String(ch);
              setFeedback('Look at the schema clue and try once more!', 'warn');
              renderStage();
              focusMathStory();
              return;
            }
            cap.results.push({ id: curC.id, correct: isOk, usedHint: cap.hintShown, prompt: curC.prompt,
              response: ch, firstResponse: cap.firstResponse || '' });
            cap.firstResponse = '';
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
              updateMailboxUi();
              if (cap.entry.passed) playChime('milestone');
            }
            renderStage();
            focusMathStory();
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
          var wuRef = buildUdl93ReflectionStrip('warmup-' + wu.deck.step, retBtn);
          if (wuRef) boxW.appendChild(wuRef);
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
        standard: 'Practice',
        guided: 'Guided clue',
        micro_lesson: 'Worked example',
      };
      if (pill) pill.textContent = 'Step ' + ms.step + ' · ' + (phaseLabels[bs.phase] || 'Practice');
      if ($('mpw-stage-heading')) $('mpw-stage-heading').textContent = ms.name.replace(/^HS RTI \d+: /, '');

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
          banner.appendChild(el('strong', '', 'Try again with a clue'));
          banner.appendChild(el('span', '', bs.retryClue || 'Use the labels on the model. Choose Show hint if you need another clue.'));
        } else if (state.activeSpiralReview) {
          banner.hidden = false;
          clear(banner);
          banner.setAttribute('data-mpw-spiral-banner', state.activeSpiralReview.reviewKey);
          banner.appendChild(el('strong', '', state.activeSpiralReview.reason === 'repair'
            ? 'Spiral Repair Check · Step ' + state.activeSpiralReview.step
            : 'Spiral Warm-Up Review · Step ' + state.activeSpiralReview.step));
          banner.appendChild(el('span', '', 'Quick cumulative check on a previously practiced skill to keep it fresh.'));
        } else {
          banner.hidden = true;
          banner.removeAttribute('data-mpw-spiral-banner');
        }
      }

      if (item.activity === 'hs_rti_problem' && typeof engine.evaluateHsRtiAttempt === 'function') {
        renderHsRtiProblemStage(host, item, pill);
        return;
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
      var retryClue = null;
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
        announce: function (msg) {
          if (retryClue) {
            retryClue.remove();
            retryClue = null;
          }
          if (msg) {
            setFeedback(msg, '');
            // Keep the live announcement without showing the same hop history twice.
            var lineReadout = manipHost.querySelector('[data-nl-readout]');
            var feedback = $('mpw-feedback');
            if (feedback && lineReadout && lineReadout.textContent === msg) feedback.classList.add('sr-only');
          }
        },
        feedback: function (msg) { if (msg) setFeedback(msg, 'warn'); },
        support: function (tag) {
          if (tag && state.supportsUsed.indexOf(tag) < 0) state.supportsUsed.push(tag);
        },
        isDone: function () { return answered; },
        answer: function (summary, ok, feedbackObj) {
          if (bs !== state.branchState || answered) return 'done';
          markActive();
          var out = engine.evaluateAttempt(profile, bs, item, ok, { response: summary, supports: state.supportsUsed });
          persistIfEnabled();
          if (ok) {
            answered = true;
            if (retryClue) retryClue.remove();
            if (rendered && typeof rendered.reveal === 'function') rendered.reveal();
            playChime(out.stepCompleted ? 'milestone' : 'ok');
            setFeedback((feedbackObj && feedbackObj.correctText) || 'Nice work!', 'good');
            if (out.stepCompleted) {
              state.celebration = {
                step: ms.step,
                title: 'Milestone Complete: Step ' + ms.step + ' (' + ms.name + ')!',
                body: out.stepAdvancedTo ? ('Unlocked Step ' + out.stepAdvancedTo + ' — ' + bank.getMilestone(out.stepAdvancedTo).name + '.')
                  : 'You solved four different problems independently. Try the story problems to use this skill in a new situation.',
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
              nextBtn.focus();
            }
            return 'correct';
          } else {
            var retryMsg = (feedbackObj && feedbackObj.retryText) || 'Check your visual model and try again.';
            if (out.nextPhase === 'guided') {
              // These adapters have already revealed their labels in place.
              // Rebuilding the stage would erase the point, hops or shaded bar.
              if (item.activity === 'manip_number_line' || item.activity === 'manip_fraction_bars') {
                var line = item.activity === 'manip_number_line';
                if (line && /hop to make 10/i.test(item.prompt)) {
                  retryMsg = 'Your point is at ' + summary + '. Look ' + (Number(summary) < 10 ? 'right' : 'left') +
                    ' toward 10. Count the spaces and choose your next hop.';
                }
                bs.retryClue = retryMsg;
                manipHost.setAttribute('data-mpw-label-mode', bs.labelMode);
                if (pill) pill.textContent = 'Step ' + ms.step + ' · Guided clue';
                if (banner) banner.hidden = true;
                setFeedback('', '');
                retryClue = el('p', 'mpw-retry', retryMsg);
                retryClue.tabIndex = -1;
                var before = manipHost.querySelector(line ? '.nl-hop-btns' : '.mn-actions');
                if (before) before.parentNode.insertBefore(retryClue, before);
                else manipHost.appendChild(retryClue);
                retryClue.focus();
                updateUsageStrip();
                return 'retry';
              }
              setFeedback(retryMsg, 'warn');
            } else if (out.nextPhase === 'micro_lesson') {
              setFeedback('Follow the example, then try the problem again.', 'warn');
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
      var dueReviews = typeof engine.getDueReviews === 'function' ? engine.getDueReviews(profile) : [];
      var dueByStep = Object.create(null);
      dueReviews.forEach(function (d) { dueByStep[d.step] = d; });
      if (dueReviews.length) {
        var spiralCard = el('div', 'pw-diag-card');
        spiralCard.setAttribute('data-mpw-spiral-due', String(dueReviews.length));
        spiralCard.appendChild(el('strong', '', 'Spiral Review Due (' + dueReviews.length + ')'));
        spiralCard.appendChild(el('p', 'hint', 'Quick cumulative warm-up on earlier skills so mastery stays strong.'));
        var spBtn = el('button', 'pw-btn pw-btn-primary', 'Start Spiral Review (Step ' + dueReviews[0].step + ')');
        spBtn.type = 'button';
        spBtn.id = 'mpw-spiral-btn';
        spBtn.addEventListener('click', function () {
          markActive();
          state.celebration = null;
          setFeedback('Starting Spiral Review for Step ' + dueReviews[0].step + '.', '');
          loadNextPractice({ reviewKey: dueReviews[0].key });
        });
        spiralCard.appendChild(spBtn);
        grid.appendChild(spiralCard);
      }
      bank.MILESTONES.forEach(function (ms) {
        var st = profile.milestones[ms.step] || {};
        var doneCount = Math.min(ms.items.length, (st.independentIds || []).length);
        var totalCount = ms.items.length;
        var isCurrent = ms.step === state.activeStep;
        var dueTag = dueByStep[ms.step] ? (dueByStep[ms.step].needsRepair ? ' · Repair due' : ' · Review due') : '';
        var card = el('button', 'pw-map-node pw-milestone-btn' + (st.mastered ? ' is-mastered' : '') + (isCurrent ? ' is-current' : ''));
        card.type = 'button';
        if (isCurrent) card.setAttribute('aria-current', 'step');
        card.setAttribute('data-mpw-step', String(ms.step));
        card.appendChild(el('strong', '', 'Step ' + ms.step + ' · ' + ms.name));
        card.appendChild(el('span', 'hint', doneCount + '/' + totalCount + ' solved' + (st.mastered ? ' · Mastered ✓' : '') + dueTag));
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
        var done = Math.min(ms.items.length, (st.independentIds || []).length);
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
      if (requestedLang.indexOf('-') > 0) requestedLang = requestedLang.split('-')[0];
      var note = engine.buildFamilyMathNote(profile, requestedLang);
      var activeLang = (note && note.lang) || requestedLang || 'en';
      var isRtl = (note && note.dir === 'rtl') || /^(?:ar|fa|ps|ur)$/.test(activeLang);
      clear(host);
      host.hidden = false;
      var box = el('div', 'pw-cert-frame');
      box.setAttribute('data-mpw-family-note', activeLang);
      box.setAttribute('lang', activeLang);
      box.setAttribute('dir', isRtl ? 'rtl' : 'ltr');
      box.appendChild(el('h2', '', note.headline));
      box.appendChild(el('p', '', note.stepLine));
      var bi = window.AlloPacketStationBilingual;
      if (activeLang && activeLang !== 'en' && bi && typeof bi.getLanguagePack === 'function') {
        var pack = bi.getLanguagePack(activeLang);
        if (pack) {
          var s = pack.strings || {};
          var bBanner = el('div', 'mpw-phase-banner');
          bBanner.setAttribute('data-mpw-family-home-lang', pack.code || activeLang);
          if (pack.dir === 'rtl' || pack.rtl || isRtl) bBanner.setAttribute('dir', 'rtl');
          bBanner.setAttribute('lang', pack.code || activeLang);
          bBanner.appendChild(el('strong', '', (pack.nativeName || pack.name || activeLang) + ' \u00b7 ' + (s.family_note_heading || s.directions_heading || 'Family Guide')));
          bBanner.appendChild(el('p', '', s.family_note || s.intro || pack.startLine || pack.sayTogether || ''));
          if (s.offline_badge) bBanner.appendChild(el('p', 'hint', s.offline_badge));
          box.appendChild(bBanner);
        }
      }
      box.appendChild(el('h3', '', note.tipsHeading));
      var ul = el('ul');
      if (activeLang !== 'en' && activeLang !== 'es') ul.setAttribute('dir', 'ltr');
      (note.tips || []).forEach(function (t) { ul.appendChild(el('li', '', t)); });
      box.appendChild(ul);
      box.appendChild(el('p', 'hint', note.issuedDate + ' \u00b7 ' + note.disclaimer));
      host.appendChild(box);
      var actions = el('div', 'pw-alert-actions pw-no-print');
      var langSel = el('select', 'pw-select');
      langSel.id = 'mpw-family-lang-select';
      langSel.setAttribute('aria-label', 'Family note language');
      var famLangs = (typeof engine.listFamilyMathLanguages === 'function')
        ? engine.listFamilyMathLanguages()
        : [{ code: 'en', name: 'English', nativeName: 'English', dir: 'ltr' }, { code: 'es', name: 'Spanish', nativeName: 'Espa\u00f1ol', dir: 'ltr' }];
      famLangs.forEach(function (fl) {
        var opt = document.createElement('option');
        opt.value = fl.code;
        opt.setAttribute('data-lang-dir', fl.dir || 'ltr');
        opt.textContent = fl.code === 'en' ? 'English' : (fl.name + ' (' + fl.nativeName + ')');
        if (fl.code === activeLang) opt.selected = true;
        langSel.appendChild(opt);
      });
      langSel.value = activeLang;
      langSel.addEventListener('change', function () {
        renderPrintableFamilyNote(langSel.value || 'en');
      });
      var pr = el('button', 'pw-btn pw-btn-primary', 'Print Family Note');
      pr.type = 'button';
      pr.addEventListener('click', function () { window.print(); });
      var hd = el('button', 'pw-btn pw-btn-quiet', 'Hide preview');
      hd.type = 'button';
      hd.addEventListener('click', function () { host.hidden = true; });
      actions.appendChild(langSel);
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

    async function withDownloadTools(button, status, loading, failure, run) {
      if (button.disabled || (roster.length && !state.kioskActiveCode)) return false;
      var view = learnerView;
      button.disabled = true;
      try {
        var loader = window.AlloWordSoundsTakeHome;
        if (!loader) {
          if (status) status.textContent = loading;
          loader = await ensureOptionalScript('word_sounds_take_home_loader.js');
        }
        if (view !== learnerView) return false;
        if (!loader) throw new Error('Download tools unavailable');
        return run(loader);
      } catch (_) {
        if (view === learnerView && status) status.textContent = failure;
        return false;
      } finally {
        if (view === learnerView) button.disabled = false;
      }
    }

    function downloadOfflineWindow() {
      var status = $('mpw-export-status');
      if (!manips || typeof manips.buildManipulativePacket !== 'function') {
        if (status) status.textContent = 'Offline manipulative packager is not ready on this page.';
        return Promise.resolve(false);
      }
      var step = state.activeStep || profile.currentStep;
      return withDownloadTools($('mpw-download-window'), status, 'Loading offline math packager…',
        'Could not prepare the math packet. Check the local files and try again.', function (loader) {
        if (step !== (state.activeStep || profile.currentStep)) {
          if (status) status.textContent = 'The step changed. Make a new packet for the current step.';
          return false;
        }
        var builtSpec = buildOfflineLessonForStep(step);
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
        if (!htmlOut) throw new Error('Empty math packet');
        var fname = 'math-step-' + builtSpec.ms.step + '-' + safeFileStem(profile.learnerCode) + '.html';
        if (!downloadBlob(fname, htmlOut, 'text/html;charset=utf-8')) {
          if ($('mpw-export-status')) $('mpw-export-status').textContent = 'The packet download did not start. Keep this tab open and try again.';
          return false;
        }
        if ($('mpw-export-status')) $('mpw-export-status').textContent = 'Downloaded standalone offline math packet (' + fname + ', ' + builtSpec.lesson.blocks.length + ' activity block' + (builtSpec.lesson.blocks.length === 1 ? '' : 's') + '). Works completely offline.';
        return true;
      });
    }
    if (window.AlloMathPathwayMailbox) {
      window.AlloMathPathwayMailbox.buildOfflineLessonForStep = buildOfflineLessonForStep;
      window.AlloMathPathwayMailbox.ensureOfflineLoader = function () { return ensureOptionalScript('word_sounds_take_home_loader.js'); };
    }

    function renderTeacherAlerts() {
      var host = $('mpw-teacher-alerts');
      if (!host) return;
      clear(host);
      var activeAlerts = (profile.needsTeacherQueue || []).filter(function (a) { return !a.resolved; });
      if (!activeAlerts.length) {
        host.appendChild(el('p', 'hint', 'No active 5-minute Teacher Check-In alerts right now.'));
        return;
      }
      var batchRow = el('div', 'pw-alert-actions pw-no-print');
      var batchBtn = el('button', 'pw-btn', 'Print All Flagged Math Skill Builders (' + activeAlerts.length + ')');
      batchBtn.type = 'button';
      batchBtn.id = 'mpw-print-all-builders';
      batchBtn.addEventListener('click', function () {
        renderPrintableBatchBuilders(activeAlerts);
      });
      batchRow.appendChild(batchBtn);
      host.appendChild(batchRow);
      activeAlerts.forEach(function (al) {
        var card = el('div', 'pw-diag-card');
        card.appendChild(el('strong', '', '5-Min Teacher Check-In: Step ' + al.step + ' (' + al.milestoneName + ')'));
        var lesson = bank.getMilestone(al.step);
        card.appendChild(el('p', '', 'Work through one example together. Then ask the student to try a new problem and explain the first step.'));
        var row = el('div', 'pw-alert-actions');
        var link = el('a', 'pw-btn pw-btn-primary', 'Open lesson · ' + lesson.studioLabel);
        link.href = lesson.studioHref;
        var lbLink = el('a', 'pw-btn', 'Launch Small-Group Lesson Block');
        lbLink.setAttribute('data-mpw-alert-lesson-block', String(al.step));
        lbLink.href = 'packets-lesson-block.html#preset=math_intervention_15'
          + '&title=' + encodeURIComponent('Math Step ' + al.step + ' — ' + (al.milestoneName || 'Check-In'))
          + (profile.learnerCode ? '&learners=' + encodeURIComponent(profile.learnerCode) : '');
        lbLink.target = '_blank';
        lbLink.rel = 'noopener noreferrer';
        var sbBtn = el('button', 'pw-btn', 'Preview 1-Page Skill Builder');
        sbBtn.type = 'button';
        sbBtn.setAttribute('data-mpw-alert-builder', String(al.step));
        sbBtn.addEventListener('click', function () { renderPrintableBuilder(al.step); });
        var clearBtn = el('button', 'pw-btn pw-btn-quiet', 'Mark checked in');
        clearBtn.type = 'button';
        clearBtn.addEventListener('click', function () {
          al.resolved = true;
          persistIfEnabled();
          renderTeacherAlerts();
        });
        row.appendChild(link);
        row.appendChild(lbLink);
        row.appendChild(sbBtn);
        row.appendChild(clearBtn);
        card.appendChild(row);
        host.appendChild(card);
      });
    }

    function appendMathBuilderContent(container, ms) {
      container.appendChild(el('h2', '', '1-Page Math Skill Builder — Step ' + ms.step + ': ' + ms.name));
      container.appendChild(el('p', 'hint', 'Learner code: ' + profile.learnerCode + ' · Teaching example · ' + ms.studioLabel));
      container.appendChild(el('h3', '', 'Strategy Anchor: ' + ms.miniLessonTitle));
      var ul = el('ul');
      (ms.miniLessonSteps || []).forEach(function (s) { ul.appendChild(el('li', '', s)); });
      container.appendChild(ul);
      container.appendChild(el('h3', '', 'Guided & Independent Practice'));
      var ol = el('ol');
      (ms.skillBuilderPrompts || []).forEach(function (p) { ol.appendChild(el('li', '', p)); });
      container.appendChild(ol);
    }

    function renderPrintableBatchBuilders(alerts) {
      var host = $('mpw-builder-sheet');
      if (!host) return;
      var list = Array.isArray(alerts) && alerts.length
        ? alerts
        : (profile.needsTeacherQueue || []).filter(function (a) { return !a.resolved; });
      if (!list.length) return;
      clear(host);
      host.hidden = false;
      var batchActs = el('div', 'pw-alert-actions pw-no-print');
      var doPrint = el('button', 'pw-btn pw-btn-primary', 'Print All (' + list.length + (list.length === 1 ? ' Page)' : ' Pages)'));
      doPrint.type = 'button';
      doPrint.addEventListener('click', function () { window.print(); });
      var hideAll = el('button', 'pw-btn pw-btn-quiet', 'Hide preview');
      hideAll.type = 'button';
      hideAll.addEventListener('click', function () { host.hidden = true; });
      batchActs.appendChild(doPrint);
      batchActs.appendChild(hideAll);
      host.appendChild(batchActs);
      list.forEach(function (al) {
        var ms = bank.getMilestone(al.step || profile.currentStep);
        if (!ms) return;
        var sec = el('section', 'pw-batch-builder-page');
        sec.setAttribute('data-mpw-batch-step', String(ms.step));
        appendMathBuilderContent(sec, ms);
        host.appendChild(sec);
      });
    }

    function renderPrintableBuilder(stepNum) {
      var host = $('mpw-builder-sheet');
      if (!host) return;
      var ms = bank.getMilestone(stepNum || profile.currentStep);
      clear(host);
      host.hidden = false;
      appendMathBuilderContent(host, ms);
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

    function deliveryForMath() {
      var box = deliveries.get(profile);
      if (!box || box.config !== state.mailbox) {
        box = { config: state.mailbox, sending: false, lastError: '' };
        deliveries.set(profile, box);
      }
      return box;
    }

    function updateMailboxUi() {
      var box = deliveryForMath();
      var cfg = box.config;
      var sent = !!(cfg && box.sentThrough === profile.returnSequence);
      var ready = !!(cfg && (box.pending || profile.returnSequence > 0) && (!roster.length || state.kioskActiveCode));
      var label = sent ? (cfg.mode === 'lite' ? 'Sent to room' : 'Turned in') :
        (box.sending ? 'Turning in…' : (box.lastError ? 'Retry turn-in' : 'Turn in session'));
      var summary = $('mpw-mailbox-summary');
      if (summary) {
        summary.hidden = !cfg;
        summary.textContent = !cfg ? '' : (cfg.mode === 'full'
          ? 'Full Google Class Mailbox · Pack ' + cfg.packId.slice(0, 14) + '…'
          : 'Google Mailbox Lite · Room ' + cfg.code);
      }
      ['mpw-mailbox-clear', 'mpw-mailbox-load-link', 'mpw-mailbox-apply-manual'].forEach(function (id) {
        if ($(id)) $(id).disabled = box.sending;
      });
      ['mpw-mailbox-submit', 'mpw-zen-turnin'].forEach(function (id) {
        if (!$(id)) return;
        $(id).disabled = !ready || sent || box.sending;
        $(id).textContent = cfg && !ready && id === 'mpw-mailbox-submit' ? 'Answer a question to turn in' : label;
      });
      if ($('mpw-mailbox-retry')) $('mpw-mailbox-retry').hidden = !cfg || !box.lastError || box.sending;
      if ($('mpw-mailbox-clear')) $('mpw-mailbox-clear').hidden = !cfg;
      if ($('mpw-zen-turnin')) $('mpw-zen-turnin').hidden = !cfg;
    }

    function mathMailboxStatus(message, tone) {
      if ($('mpw-mailbox-status')) $('mpw-mailbox-status').textContent = message;
      if (state.zenMode) setFeedback(message, tone || '');
    }

    function connectMailboxFromInput(raw) {
      if (deliveryForMath().sending) return false;
      var parsed = parseMathMailboxConfig(raw, liteApi);
      if (!parsed || !parsed.ok || !parsed.config) {
        mathMailboxStatus((parsed && parsed.error) || 'Paste a valid Class Mailbox or Mailbox Lite link.', 'warn');
        return false;
      }
      state.mailbox = parsed.config;
      ['mpw-mailbox-link-input', 'mpw-mailbox-key', 'mpw-mailbox-secret'].forEach(function (id) {
        if ($(id)) $(id).value = '';
      });
      mathMailboxStatus(state.mailbox.mode === 'full' ? 'Connected to Full Class Mailbox.'
        : 'Connected to Mailbox Lite room ' + state.mailbox.code + '.', 'good');
      updateMailboxUi();
      return true;
    }

    async function submitMailboxNow() {
      var owner = profile;
      var box = deliveryForMath();
      var cfg = box.config;
      if (!cfg || box.sending || (roster.length && !state.kioskActiveCode) || box.sentThrough === owner.returnSequence) return;
      function nextResult() { return engine.buildTakeHomeResult(owner, { mode: cfg.mode }); }
      var result = box.pending || nextResult();
      if (!result.items.length) return mathMailboxStatus('Answer a question before turning in your work.');
      var name = 'math-pathway-results-' + safeFileStem(owner.learnerCode) + '.json';
      var current = function () { return profile === owner && cfg === state.mailbox && deliveries.get(owner) === box; };
      box.sending = true;
      box.lastError = '';
      updateMailboxUi();
      mathMailboxStatus('Sending your math results…');
      try {
        if (!liteApi || !liteApi.sendPathwayReturn) throw new Error('Mailbox tools are unavailable.');
        var sent = await window.AlloPathwayReturns.deliver(owner, box, result, {
          current: current, next: nextResult, persist: persistIfEnabled,
          send: function (part) { return liteApi.sendPathwayReturn(box, part, name); },
          progress: function (part) { mathMailboxStatus('Sending part ' + part + ' of your math work…'); }
        });
        result = sent.result;
        var receipt = sent.receipt;
        if (current()) {
          var message = cfg.mode === 'lite' ? 'Sent to Room ' + cfg.code + '. Keep a copy until your teacher confirms receipt.'
            : 'Class Mailbox confirmed your file (' + receipt.filename + ').';
          if (sent.parts > 1) message += ' Sent ' + sent.parts + ' parts.';
          if (owner.returnSequence > result.returnSequence) message += ' More work is ready. Choose Turn in again for the next part.';
          mathMailboxStatus(message, 'good');
        } else if (roster.length) saveKioskSession();
      } catch (err) {
        box.lastError = err && err.message || 'Turn-in was not confirmed.';
        if (current()) {
          var msg = box.lastError + ' Retry or save a results file on this device.';
          if ((err && err.offlineFallback) || /offline|network|fetch|abort/i.test(box.lastError)) {
            msg = downloadBlob(name, JSON.stringify(box.pending || result, null, 2), 'application/json')
              ? 'Turn-in not confirmed. Offline backup download started. Retry when connected.'
              : 'Turn-in not confirmed. The backup did not download. Keep this tab open and retry.';
          }
          mathMailboxStatus(msg, 'warn');
        }
      } finally {
        box.sending = false;
        if (current()) updateMailboxUi();
      }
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
      (stInfo.independentIds || []).forEach(function (id) { doneSet[id] = true; });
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
      ['mpw-step-select', 'mpw-student-step-select', 'mpw-zen-step-select'].forEach(function (sid) {
        if ($(sid)) $(sid).value = String(curStep);
      });
      if ($('mpw-home-lang')) $('mpw-home-lang').value = profile.homeLanguage || 'en';
      if ($('mpw-weekly-goal')) $('mpw-weekly-goal').value = String(profile.weeklyGoalMin || 45);
      if ($('mpw-toggle-untimed')) $('mpw-toggle-untimed').setAttribute('aria-pressed', profile.untimedMode ? 'true' : 'false');
      if ($('mpw-toggle-slow')) $('mpw-toggle-slow').setAttribute('aria-pressed', profile.calmPace ? 'true' : 'false');
      if ($('mpw-toggle-autoread')) $('mpw-toggle-autoread').setAttribute('aria-pressed', state.autoRead ? 'true' : 'false');
      var studioA = $('mpw-current-studio-link');
      var ms = bank.getMilestone(curStep);
      if (studioA) {
        studioA.href = (ms && ms.studioHref) || 'packets-math-studio.html';
        var activityLabel = studioA.getAttribute('href').indexOf('packets-math-secondary.html') === 0 ? 'Open practice' : 'Teach';
        studioA.textContent = activityLabel + ' · Step ' + curStep + ' · ' + ((ms && ms.studioLabel) || 'Math Intervention Studio');
      }
      var manipA = $('mpw-current-manip-link');
      if (manipA && ms && ms.packetHref) {
        manipA.href = ms.packetHref;
        manipA.textContent = ms.packetLabel;
      } else if (manipA) {
        var primaryAct = (ms && Array.isArray(ms.items) && ms.items[0] && ms.items[0].activity) || 'manip_number_line';
        var actMeta = (manips && manips.ADAPTERS && manips.ADAPTERS[primaryAct]) || null;
        manipA.href = 'packets-manipulatives.html#activity=' + encodeURIComponent(primaryAct);
        manipA.textContent = 'Make practice · ' + ((actMeta && actMeta.title) || 'Visual math');
      }
      renderMathStory(curStep, ms);
    }

    function loadHsRtiProblem(domainIdOrStep, opts) {
      if (typeof engine.getHsRtiProblem !== 'function') return;
      var hs = engine.ensureHsRtiState(profile);
      if (domainIdOrStep != null) engine.setHsRtiMode(profile, true, domainIdOrStep);
      else hs.enabled = true;
      var prob = engine.getHsRtiProblem(profile, opts || {});
      if (!prob) return;
      state.mode = 'practice';
      state.placement = null;
      state.warmup = null;
      state.capstone = null;
      state.activeStep = prob.step;
      state.activeItem = prob;
      state.branchState = engine.createBranchState(prob, prob.step);
      state.supportsUsed = [];
      state.hsRti = {
        activeProblem: prob,
        hintsShown: 0,
        workedShown: false,
        attemptNo: 0,
        firstSeq: 0,
        startedAtMs: Date.now(),
        lastMisconception: null,
        resolved: false,
      };
      preloadNarrationAudio(state.activeStep, 'practice');
      renderAll();
      if (state.autoRead && prob.prompt) speakText(prob.prompt);
    }

    function renderHsRtiPanel() {
      var panel = $('mpw-hs-rti-panel');
      var toggleBtn = $('mpw-toggle-hs-rti');
      if (!panel || typeof engine.getHsRtiSkillTreeSummary !== 'function') return;
      var summary = engine.getHsRtiSkillTreeSummary(profile);
      var showPanel = Boolean(summary.enabled || (state.activeStep >= 14));
      panel.hidden = !showPanel;
      if (toggleBtn) toggleBtn.setAttribute('aria-pressed', showPanel ? 'true' : 'false');
      if ($('mpw-zen-hs-track')) $('mpw-zen-hs-track').setAttribute('aria-pressed', showPanel ? 'true' : 'false');

      if ($('mpw-hs-mastery-text')) {
        $('mpw-hs-mastery-text').textContent = summary.overallMasteryPct + '% (' + summary.masteredCount + ' of ' + summary.totalDomains + ' domains mastered)';
      }
      if ($('mpw-hs-mastery-bar')) {
        $('mpw-hs-mastery-bar').setAttribute('aria-valuenow', String(summary.overallMasteryPct));
      }
      if ($('mpw-hs-mastery-fill')) {
        $('mpw-hs-mastery-fill').style.width = summary.overallMasteryPct + '%';
      }
      if ($('mpw-hs-weekly-text')) {
        $('mpw-hs-weekly-text').textContent = summary.weeklyMinutes + ' of ' + summary.weeklyGoalMin + ' min (' + summary.weeklyGoalPct + '%)';
      }
      if ($('mpw-hs-weekly-bar')) {
        $('mpw-hs-weekly-bar').setAttribute('aria-valuenow', String(summary.weeklyGoalPct));
      }
      if ($('mpw-hs-weekly-fill')) {
        $('mpw-hs-weekly-fill').style.width = summary.weeklyGoalPct + '%';
      }

      var rBanner = $('mpw-hs-routing-banner');
      if (rBanner) {
        clear(rBanner);
        if (summary.routingActive && summary.activeRoute) {
          var ar = summary.activeRoute;
          rBanner.hidden = false;
          rBanner.appendChild(el('strong', '', 'Prerequisite Auto-Route Active (Depth ' + ar.depth + '): Remediating ' + ar.prereqLabel + ' to unblock ' + ar.targetLabel));
          rBanner.appendChild(el('p', '', ar.reason + ' · Progress: ' + ar.prereqCorrect + ' of ' + ar.masteryTarget + ' correct to verify mastery and return to re-test ' + ar.targetLabel + '.'));
          var rActs = el('div', 'pw-alert-actions');
          var retBtn = el('button', 'pw-btn pw-btn-quiet', 'Return to ' + ar.targetLabel + ' now');
          retBtn.type = 'button';
          retBtn.setAttribute('data-mpw-hs-return', 'true');
          retBtn.addEventListener('click', function () {
            var targetDom = engine.returnFromPrerequisiteRoute(profile);
            persistIfEnabled();
            if (targetDom) {
              setFeedback('Returned to ' + targetDom.label + '.', '');
              loadHsRtiProblem(targetDom.domainId);
            }
          });
          rActs.appendChild(retBtn);
          rBanner.appendChild(rActs);
        } else {
          rBanner.hidden = true;
        }
      }

      var treeHost = $('mpw-hs-skill-tree');
      if (treeHost) {
        clear(treeHost);
        var statusText = {
          mastered: 'Mastered ✓',
          remediating: 'Remediating (3 to return)',
          blocked: 'Blocked → Prereq active',
          in_progress: 'In progress',
          not_started: 'Ready',
        };
        summary.domains.forEach(function (d) {
          var isAct = summary.activeDomainId === d.domainId;
          var cls = 'mpw-hs-node' + (isAct ? ' is-active' : '') + (d.status !== 'not_started' ? (' is-' + d.status) : '');
          var btn = el('button', cls);
          btn.type = 'button';
          btn.setAttribute('data-hs-domain', d.domainId);
          btn.setAttribute('aria-pressed', isAct ? 'true' : 'false');
          btn.appendChild(el('strong', '', 'Step ' + d.step + ' · ' + d.shortLabel));
          btn.appendChild(el('span', 'mpw-hs-node-meta', d.standards.join(' · ')));
          var preNames = d.prerequisites.map(function (pid) {
            return bank.getHsRtiDomain ? bank.getHsRtiDomain(pid).shortLabel : pid;
          });
          btn.appendChild(el('span', 'mpw-hs-node-meta', preNames.length ? ('Prereq: ' + preNames.join(', ')) : 'Foundational HS RTI rung'));
          btn.appendChild(el('span', 'mpw-hs-node-meta', (statusText[d.status] || d.status) + (d.attempted ? (' · ' + d.masteryPct + '% (' + d.correct + '/' + d.attempted + ')') : '')));
          btn.addEventListener('click', function () {
            markActive();
            setFeedback('Switched HS Math RTI to ' + d.label + ' (' + d.standards.join(', ') + ').', '');
            loadHsRtiProblem(d.domainId);
          });
          treeHost.appendChild(btn);
        });
      }

      var qHost = $('mpw-hs-queue-host');
      if (qHost) {
        clear(qHost);
        var queue = summary.interventionQueue || [];
        if (!queue.length) {
          qHost.appendChild(el('p', 'hint', 'No active HS Math RTI intervention flags right now. Misconceptions and prerequisite blocks appear here automatically.'));
        } else {
          queue.forEach(function (q) {
            var card = el('div', 'pw-diag-card');
            card.setAttribute('data-hs-queue-domain', q.domainId);
            card.appendChild(el('strong', '', profile.learnerCode + ' · Step ' + q.step + ': ' + q.domainLabel + ' (' + (q.standards || []).join(', ') + ')'));
            if (q.topMisconceptionLabel) {
              card.appendChild(el('p', '', 'Diagnosed pattern: ' + q.topMisconceptionLabel));
            }
            card.appendChild(el('p', 'hint', q.recommendedAction));
            qHost.appendChild(card);
          });
        }
      }
    }

    function clipLineToBox(a, b, c, minV, maxV) {
      var pts = [];
      function addIfValid(x, y) {
        if (!Number.isFinite(x) || !Number.isFinite(y)) return;
        if (x < minV - 1e-6 || x > maxV + 1e-6 || y < minV - 1e-6 || y > maxV + 1e-6) return;
        for (var i = 0; i < pts.length; i++) {
          if (Math.abs(pts[i][0] - x) < 1e-5 && Math.abs(pts[i][1] - y) < 1e-5) return;
        }
        pts.push([x, y]);
      }
      if (Math.abs(b) > 1e-9) {
        addIfValid(minV, (c - a * minV) / b);
        addIfValid(maxV, (c - a * maxV) / b);
      }
      if (Math.abs(a) > 1e-9) {
        addIfValid((c - b * minV) / a, minV);
        addIfValid((c - b * maxV) / a, maxV);
      }
      return pts.length >= 2 ? [pts[0], pts[1]] : null;
    }

    function fmtCoordNum(v) {
      var r = Math.round(Number(v) * 2) / 2;
      return Math.abs(r - Math.round(r)) < 1e-9 ? String(Math.round(r)) : String(r);
    }

    function buildInteractiveSvgPlotter(item, hsState, submitFromPlotter) {
      var spec = item && item.plotSpec;
      if (!spec || typeof document.createElementNS !== 'function') return null;
      var isNumberLine = spec.kind === 'number_line_inequality';
      var minVal = Number.isFinite(Number(spec.min)) ? Number(spec.min) : (isNumberLine ? -10 : -8);
      var maxVal = Number.isFinite(Number(spec.max)) ? Number(spec.max) : (isNumberLine ? 10 : 8);
      var maxPts = spec.kind === 'coordinate_line' || spec.kind === 'quadratic_roots'
        ? 2
        : (spec.kind === 'quadratic_features' ? 3 : 1);

      if (!hsState.plot || hsState.plot.itemId !== item.id) {
        hsState.plot = {
          itemId: item.id,
          cursorX: 0,
          cursorY: 0,
          stepInc: 1,
          points: [],
          boundary: null,
          inclusive: true,
          direction: 'right',
          showTarget: false,
          status: '',
          readout: isNumberLine
            ? 'Cursor at 0. Use Left/Right arrows + Enter/Space to place boundary, or click the number line.'
            : 'Cursor at (0, 0). Use Arrow keys + Enter/Space to plot, or click the grid.',
        };
      }
      var pState = hsState.plot;
      var SVG_NS = 'http://www.w3.org/2000/svg';

      function svgEl(tag, attrs, text) {
        var node = document.createElementNS(SVG_NS, tag);
        if (attrs) {
          Object.keys(attrs).forEach(function (k) {
            if (attrs[k] != null) node.setAttribute(k, String(attrs[k]));
          });
        }
        if (text != null) node.textContent = String(text);
        return node;
      }

      var card = el('div', 'mpw-plotter-card');
      card.id = 'mpw-svg-plotter';
      card.setAttribute('data-mpw-plotter', spec.kind);

      var head = el('div', 'mpw-plotter-head');
      head.appendChild(el('p', 'mpw-plotter-prompt', spec.plotPrompt || 'Interactive Vector Graph'));
      var incBtn = el('button', 'pw-btn pw-btn-quiet', 'Grid snap: ' + (pState.stepInc === 0.5 ? '0.5 unit' : '1 unit'));
      incBtn.type = 'button';
      incBtn.setAttribute('data-mpw-plot-step-toggle', 'true');
      incBtn.setAttribute('aria-pressed', pState.stepInc === 0.5 ? 'true' : 'false');
      head.appendChild(incBtn);
      card.appendChild(head);

      var canvasWrap = el('div', 'mpw-plotter-canvas-wrap');
      var W = isNumberLine ? 460 : 400;
      var H = isNumberLine ? 128 : 400;
      var PAD = isNumberLine ? 30 : 32;
      var svg = svgEl('svg', {
        viewBox: '0 0 ' + W + ' ' + H,
        class: 'mpw-plotter-svg' + (isNumberLine ? ' is-number-line' : ''),
        tabindex: '0',
        role: 'application',
        'aria-label': isNumberLine
          ? ('Interactive inequality number line from ' + minVal + ' to ' + maxVal + '. Use Left and Right arrows to move, Enter or Space to set boundary, Backspace to clear.')
          : ('Interactive coordinate plane from ' + minVal + ' to ' + maxVal + ' on x and y axes. Use Arrow keys to move cursor, Enter or Space to place or toggle point, Backspace to remove last point.'),
        'data-mpw-plotter-svg': isNumberLine ? 'number_line' : 'coordinate',
      });
      canvasWrap.appendChild(svg);
      card.appendChild(canvasWrap);

      var readout = el('p', 'mpw-plotter-readout' + (pState.status === 'correct' ? ' is-good' : (pState.status === 'wrong' ? ' is-warn' : '')), pState.readout);
      readout.id = 'mpw-plotter-live';
      readout.setAttribute('role', 'status');
      readout.setAttribute('aria-live', 'polite');
      card.appendChild(readout);

      var toolbar = el('div', 'mpw-plotter-toolbar');
      var openBtn = null, closedBtn = null, leftBtn = null, rightBtn = null;
      if (isNumberLine) {
        openBtn = el('button', 'pw-btn pw-btn-quiet', 'Open circle (○)');
        openBtn.type = 'button';
        openBtn.setAttribute('data-mpw-plot-circle', 'open');
        openBtn.setAttribute('aria-pressed', pState.inclusive ? 'false' : 'true');
        closedBtn = el('button', 'pw-btn pw-btn-quiet', 'Closed circle (●)');
        closedBtn.type = 'button';
        closedBtn.setAttribute('data-mpw-plot-circle', 'closed');
        closedBtn.setAttribute('aria-pressed', pState.inclusive ? 'true' : 'false');
        leftBtn = el('button', 'pw-btn pw-btn-quiet', 'Shade left (←)');
        leftBtn.type = 'button';
        leftBtn.setAttribute('data-mpw-plot-dir', 'left');
        leftBtn.setAttribute('aria-pressed', pState.direction === 'left' ? 'true' : 'false');
        rightBtn = el('button', 'pw-btn pw-btn-quiet', 'Shade right (→)');
        rightBtn.type = 'button';
        rightBtn.setAttribute('data-mpw-plot-dir', 'right');
        rightBtn.setAttribute('aria-pressed', pState.direction === 'right' ? 'true' : 'false');
        toolbar.appendChild(openBtn);
        toolbar.appendChild(closedBtn);
        toolbar.appendChild(leftBtn);
        toolbar.appendChild(rightBtn);
      }

      var checkPlotBtn = el('button', 'pw-btn pw-btn-primary', 'Check Graph');
      checkPlotBtn.type = 'button';
      checkPlotBtn.setAttribute('data-mpw-plot-check', 'true');
      var clearPlotBtn = el('button', 'pw-btn pw-btn-quiet', 'Clear');
      clearPlotBtn.type = 'button';
      clearPlotBtn.setAttribute('data-mpw-plot-clear', 'true');
      var revealBtn = el('button', 'pw-btn pw-btn-quiet', pState.showTarget ? 'Hide Target Overlay' : 'Show Target Overlay');
      revealBtn.type = 'button';
      revealBtn.setAttribute('data-mpw-plot-reveal', 'true');
      revealBtn.setAttribute('aria-pressed', pState.showTarget ? 'true' : 'false');
      toolbar.appendChild(checkPlotBtn);
      toolbar.appendChild(clearPlotBtn);
      toolbar.appendChild(revealBtn);
      card.appendChild(toolbar);

      card.appendChild(el('p', 'mpw-plotter-kbd-tip', isNumberLine
        ? 'Keyboard: ←/→ move cursor (Shift for 0.5) · Enter/Space set boundary · Backspace clear · Click/tap anywhere on the line.'
        : 'Keyboard: Arrow keys move cursor (Shift for 0.5) · Enter/Space place/toggle point · Backspace remove point · Click/tap grid to plot.'));

      var plotDiscWrap = el('div', 'mpw-plotter-disclosure');
      card.appendChild(plotDiscWrap);

      function buildPlotterDisclosureEl(wasOpen) {
        var ptsText = pState.points.length
          ? pState.points.map(function (pt) { return '(' + fmtCoordNum(pt.x) + ', ' + fmtCoordNum(pt.y) + ')'; }).join(', ')
          : ('None yet (0 of ' + maxPts + ')');
        var targetDesc = 'Hidden until Target Overlay is shown';
        if (pState.showTarget) {
          if (isNumberLine) {
            targetDesc = spec.solutionLabel || ('x ' + (spec.direction === 'left' ? (spec.inclusive ? '≤' : '<') : (spec.inclusive ? '≥' : '>')) + ' ' + spec.boundary);
          } else {
            var tParts = [];
            if (spec.solutionLabel) tParts.push(String(spec.solutionLabel));
            if (Array.isArray(spec.vertex) && spec.vertex.length >= 2) tParts.push('Vertex (' + spec.vertex[0] + ', ' + spec.vertex[1] + ')');
            if (Array.isArray(spec.targetPoints) && spec.targetPoints.length) {
              tParts.push('Target points: ' + spec.targetPoints.map(function (tp) { return '(' + tp[0] + ', ' + tp[1] + ')'; }).join(', '));
            }
            targetDesc = tParts.length ? tParts.join(' · ') : 'Target overlay shown on graph';
          }
        }
        var rows = isNumberLine ? [
          ['Axis range', minVal + ' to ' + maxVal + ' (grid snap ' + (pState.stepInc === 0.5 ? '0.5' : '1') + ' unit)'],
          ['Cursor position', fmtCoordNum(pState.cursorX)],
          ['Student boundary', pState.boundary != null ? fmtCoordNum(pState.boundary) : 'Not placed yet'],
          ['Circle type', pState.inclusive ? 'Closed circle (inclusive)' : 'Open circle (exclusive)'],
          ['Shaded direction', pState.direction === 'left' ? 'Left (less than)' : 'Right (greater than)'],
          ['Target overlay', targetDesc],
        ] : [
          ['Axes range', 'x: ' + minVal + ' to ' + maxVal + ', y: ' + minVal + ' to ' + maxVal + ' (grid snap ' + (pState.stepInc === 0.5 ? '0.5' : '1') + ')'],
          ['Cursor position', '(' + fmtCoordNum(pState.cursorX) + ', ' + fmtCoordNum(pState.cursorY) + ')'],
          ['Plotted points', ptsText],
          ['Target overlay', targetDesc],
        ];
        if (!isNumberLine && spec.kind === 'coordinate_line' && pState.points.length >= 2) {
          rows.splice(3, 0, [
            'Connecting line',
            'Line through (' + fmtCoordNum(pState.points[0].x) + ', ' + fmtCoordNum(pState.points[0].y) + ') and (' + fmtCoordNum(pState.points[1].x) + ', ' + fmtCoordNum(pState.points[1].y) + ')',
          ]);
        }
        var summaryText = isNumberLine
          ? ('Number line from ' + minVal + ' to ' + maxVal + '. Cursor at ' + fmtCoordNum(pState.cursorX) + '. ' + (pState.boundary != null ? ('Boundary at ' + fmtCoordNum(pState.boundary) + ' (' + (pState.inclusive ? 'closed' : 'open') + ' circle), shaded ' + pState.direction + '.') : 'No boundary placed yet.'))
          : ('Coordinate plane from ' + minVal + ' to ' + maxVal + ' on x and y axes. Cursor at (' + fmtCoordNum(pState.cursorX) + ', ' + fmtCoordNum(pState.cursorY) + '). Plotted points: ' + ptsText + '.');
        var captionText = isNumberLine ? 'Interactive inequality number line model' : 'Interactive coordinate plane model';
        var mr = (typeof window !== 'undefined' && window.AlloPacketMathRender) || null;
        if (mr && typeof mr.createVisualModelDisclosure === 'function') {
          return mr.createVisualModelDisclosure(document, {
            kind: isNumberLine ? 'inequality_number_line' : 'coordinate_plotter',
            caption: captionText,
            summary: summaryText,
            headers: ['Feature', 'Current value'],
            rows: rows,
          }, { open: wasOpen });
        }
        var det = el('details', 'math-model-table-disclosure');
        det.setAttribute('data-model-kind', isNumberLine ? 'inequality_number_line' : 'coordinate_plotter');
        if (wasOpen) det.open = true;
        det.appendChild(el('summary', '', 'Show visual model as text and table'));
        var body = el('div', 'math-model-table-body');
        body.appendChild(el('p', 'math-model-text-summary', summaryText));
        var tbl = el('table', 'math-model-data-table');
        tbl.appendChild(el('caption', '', captionText));
        var thead = document.createElement('thead');
        var htr = document.createElement('tr');
        ['Feature', 'Current value'].forEach(function (h) {
          var th = document.createElement('th');
          th.setAttribute('scope', 'col');
          th.textContent = h;
          htr.appendChild(th);
        });
        thead.appendChild(htr);
        tbl.appendChild(thead);
        var tbody = document.createElement('tbody');
        rows.forEach(function (r) {
          var tr = document.createElement('tr');
          var th = document.createElement('th');
          th.setAttribute('scope', 'row');
          th.textContent = r[0];
          var td = document.createElement('td');
          td.textContent = r[1];
          tr.appendChild(th);
          tr.appendChild(td);
          tbody.appendChild(tr);
        });
        tbl.appendChild(tbody);
        body.appendChild(tbl);
        det.appendChild(body);
        return det;
      }

      function syncPlotDisclosure() {
        var prev = plotDiscWrap.querySelector('details.math-model-table-disclosure');
        var wasOpen = !!(prev && prev.open);
        clear(plotDiscWrap);
        plotDiscWrap.appendChild(buildPlotterDisclosureEl(wasOpen));
      }

      function toSvgX(v) {
        return PAD + ((v - minVal) / (maxVal - minVal)) * (W - PAD * 2);
      }
      function toSvgY(v) {
        return PAD + ((maxVal - v) / (maxVal - minVal)) * (H - PAD * 2);
      }
      function snapCoord(raw, step) {
        var inc = step || pState.stepInc || 1;
        var snapped = Math.round(raw / inc) * inc;
        snapped = Math.round(snapped * 2) / 2;
        return Math.max(minVal, Math.min(maxVal, snapped));
      }

      function announceReadout(msg, tone) {
        pState.readout = msg;
        pState.status = tone || '';
        readout.textContent = msg;
        readout.className = 'mpw-plotter-readout' + (tone === 'correct' ? ' is-good' : (tone === 'wrong' ? ' is-warn' : ''));
      }

      function syncControlButtons() {
        incBtn.textContent = 'Grid snap: ' + (pState.stepInc === 0.5 ? '0.5 unit' : '1 unit');
        incBtn.setAttribute('aria-pressed', pState.stepInc === 0.5 ? 'true' : 'false');
        revealBtn.textContent = pState.showTarget ? 'Hide Target Overlay' : 'Show Target Overlay';
        revealBtn.setAttribute('aria-pressed', pState.showTarget ? 'true' : 'false');
        if (openBtn) openBtn.setAttribute('aria-pressed', pState.inclusive ? 'false' : 'true');
        if (closedBtn) closedBtn.setAttribute('aria-pressed', pState.inclusive ? 'true' : 'false');
        if (leftBtn) leftBtn.setAttribute('aria-pressed', pState.direction === 'left' ? 'true' : 'false');
        if (rightBtn) rightBtn.setAttribute('aria-pressed', pState.direction === 'right' ? 'true' : 'false');
      }

      function drawSvgContents() {
        clear(svg);
        if (isNumberLine) {
          var axisY = 76;
          // Axis line + arrowheads
          svg.appendChild(svgEl('line', { x1: PAD - 12, y1: axisY, x2: W - PAD + 12, y2: axisY, class: 'mpw-plot-axis' }));
          svg.appendChild(svgEl('polygon', { points: (PAD - 16) + ',' + axisY + ' ' + (PAD - 8) + ',' + (axisY - 5) + ' ' + (PAD - 8) + ',' + (axisY + 5), fill: 'currentColor' }));
          svg.appendChild(svgEl('polygon', { points: (W - PAD + 16) + ',' + axisY + ' ' + (W - PAD + 8) + ',' + (axisY - 5) + ' ' + (W - PAD + 8) + ',' + (axisY + 5), fill: 'currentColor' }));
          // Integer ticks + labels
          for (var t = minVal; t <= maxVal; t += 1) {
            var tx = toSvgX(t);
            var isMajor = t % 2 === 0;
            svg.appendChild(svgEl('line', {
              x1: tx, y1: axisY - (isMajor ? 8 : 5), x2: tx, y2: axisY + (isMajor ? 8 : 5),
              class: t === 0 ? 'mpw-plot-axis' : 'mpw-plot-grid-line',
            }));
            if (isMajor) {
              svg.appendChild(svgEl('text', { x: tx, y: axisY + 24, 'text-anchor': 'middle', class: 'mpw-plot-tick-label' }, String(t)));
            }
          }
          // Target overlay (drawn cleanly above axis when revealed)
          if (pState.showTarget && Number.isFinite(Number(spec.boundary))) {
            var targetY = 38;
            var tbX = toSvgX(Number(spec.boundary));
            var tEnd = spec.direction === 'left' ? (PAD - 10) : (W - PAD + 10);
            svg.appendChild(svgEl('line', { x1: tbX, y1: targetY, x2: tEnd, y2: targetY, class: 'mpw-plot-target-line', 'data-mpw-target-overlay': 'true' }));
            var arrowPts = spec.direction === 'left'
              ? (tEnd - 6) + ',' + targetY + ' ' + (tEnd + 3) + ',' + (targetY - 5) + ' ' + (tEnd + 3) + ',' + (targetY + 5)
              : (tEnd + 6) + ',' + targetY + ' ' + (tEnd - 3) + ',' + (targetY - 5) + ' ' + (tEnd - 3) + ',' + (targetY + 5);
            svg.appendChild(svgEl('polygon', { points: arrowPts, fill: '#15803d', 'data-mpw-target-overlay': 'true' }));
            svg.appendChild(svgEl('circle', {
              cx: tbX, cy: targetY, r: 6.5,
              class: spec.inclusive ? 'mpw-plot-target-point-filled' : 'mpw-plot-target-point-open',
              'data-mpw-target-overlay': 'true',
            }));
            svg.appendChild(svgEl('text', {
              x: W / 2, y: 18, 'text-anchor': 'middle', fill: '#15803d', 'font-size': '12', 'font-weight': '800',
              'data-mpw-target-overlay': 'true',
            }, 'Target: ' + (spec.solutionLabel || ('x ' + (spec.direction === 'left' ? (spec.inclusive ? '≤' : '<') : (spec.inclusive ? '≥' : '>')) + ' ' + spec.boundary))));
          }
          // Student boundary + ray
          if (pState.boundary != null && Number.isFinite(Number(pState.boundary))) {
            var bx = toSvgX(pState.boundary);
            var rayEnd = pState.direction === 'left' ? (PAD - 10) : (W - PAD + 10);
            svg.appendChild(svgEl('line', { x1: bx, y1: axisY, x2: rayEnd, y2: axisY, class: 'mpw-plot-student-line', 'data-mpw-student-ray': pState.direction }));
            var sArrow = pState.direction === 'left'
              ? (rayEnd - 6) + ',' + axisY + ' ' + (rayEnd + 3) + ',' + (axisY - 5) + ' ' + (rayEnd + 3) + ',' + (axisY + 5)
              : (rayEnd + 6) + ',' + axisY + ' ' + (rayEnd - 3) + ',' + (axisY - 5) + ' ' + (rayEnd - 3) + ',' + (axisY + 5);
            svg.appendChild(svgEl('polygon', { points: sArrow, fill: 'var(--accent)' }));
            svg.appendChild(svgEl('circle', {
              cx: bx, cy: axisY, r: 7,
              class: pState.inclusive ? 'mpw-plot-point' : 'mpw-plot-point-open',
              'data-mpw-student-boundary': String(pState.boundary),
            }));
          }
          // Cursor ring
          var curX = toSvgX(pState.cursorX);
          svg.appendChild(svgEl('circle', { cx: curX, cy: axisY, r: 12, class: 'mpw-plot-cursor', 'data-mpw-plot-cursor': fmtCoordNum(pState.cursorX) }));
          syncPlotDisclosure();
          return;
        }

        // Coordinate plane (-8..8 x -8..8)
        for (var g = minVal; g <= maxVal; g += 1) {
          var gx = toSvgX(g);
          var gy = toSvgY(g);
          svg.appendChild(svgEl('line', { x1: gx, y1: PAD, x2: gx, y2: H - PAD, class: g === 0 ? 'mpw-plot-axis' : 'mpw-plot-grid-line' }));
          svg.appendChild(svgEl('line', { x1: PAD, y1: gy, x2: W - PAD, y2: gy, class: g === 0 ? 'mpw-plot-axis' : 'mpw-plot-grid-line' }));
          if (g !== 0 && g % 2 === 0) {
            svg.appendChild(svgEl('text', { x: gx, y: toSvgY(0) + 14, 'text-anchor': 'middle', class: 'mpw-plot-tick-label' }, String(g)));
            svg.appendChild(svgEl('text', { x: toSvgX(0) - 8, y: gy + 4, 'text-anchor': 'end', class: 'mpw-plot-tick-label' }, String(g)));
          }
        }
        svg.appendChild(svgEl('text', { x: W - PAD + 12, y: toSvgY(0) + 4, class: 'mpw-plot-axis-label' }, 'x'));
        svg.appendChild(svgEl('text', { x: toSvgX(0) + 8, y: PAD - 10, class: 'mpw-plot-axis-label' }, 'y'));

        // Target overlay when revealed
        if (pState.showTarget) {
          if (spec.kind === 'coordinate_line') {
            var seg = clipLineToBox(spec.a, spec.b, spec.c, minVal, maxVal);
            if (seg) {
              svg.appendChild(svgEl('line', {
                x1: toSvgX(seg[0][0]), y1: toSvgY(seg[0][1]),
                x2: toSvgX(seg[1][0]), y2: toSvgY(seg[1][1]),
                class: 'mpw-plot-target-line',
                'data-mpw-target-overlay': 'true',
              }));
            }
          }
          if (Array.isArray(spec.referenceLines)) {
            spec.referenceLines.forEach(function (rl) {
              var rSeg = clipLineToBox(rl.a, rl.b, rl.c, minVal, maxVal);
              if (rSeg) {
                svg.appendChild(svgEl('line', {
                  x1: toSvgX(rSeg[0][0]), y1: toSvgY(rSeg[0][1]),
                  x2: toSvgX(rSeg[1][0]), y2: toSvgY(rSeg[1][1]),
                  class: 'mpw-plot-ref-line',
                  'data-mpw-target-overlay': 'true',
                }));
              }
            });
          }
          if (spec.parabola) {
            var pa = Number(spec.parabola.a), pb = Number(spec.parabola.b), pc = Number(spec.parabola.c);
            var curvePts = [];
            for (var px = minVal; px <= maxVal + 1e-6; px += 0.25) {
              var py = pa * px * px + pb * px + pc;
              if (py >= minVal - 0.5 && py <= maxVal + 0.5) {
                curvePts.push(toSvgX(px).toFixed(1) + ',' + toSvgY(Math.max(minVal, Math.min(maxVal, py))).toFixed(1));
              }
            }
            if (curvePts.length >= 2) {
              svg.appendChild(svgEl('polyline', {
                points: curvePts.join(' '),
                class: 'mpw-plot-target-curve',
                'data-mpw-target-overlay': 'true',
              }));
            }
            if (Array.isArray(spec.vertex) && spec.vertex[0] >= minVal && spec.vertex[0] <= maxVal) {
              var vx = toSvgX(spec.vertex[0]);
              svg.appendChild(svgEl('line', { x1: vx, y1: PAD, x2: vx, y2: H - PAD, class: 'mpw-plot-ref-line', 'data-mpw-target-overlay': 'true' }));
              if (spec.vertex[1] >= minVal && spec.vertex[1] <= maxVal) {
                svg.appendChild(svgEl('circle', { cx: vx, cy: toSvgY(spec.vertex[1]), r: 7.5, class: 'mpw-plot-target-point', 'data-mpw-target-overlay': 'true' }));
              }
            }
          }
          if (Array.isArray(spec.targetPoints)) {
            spec.targetPoints.forEach(function (tp) {
              if (tp[0] >= minVal && tp[0] <= maxVal && tp[1] >= minVal && tp[1] <= maxVal) {
                svg.appendChild(svgEl('circle', {
                  cx: toSvgX(tp[0]), cy: toSvgY(tp[1]), r: 8.5,
                  class: 'mpw-plot-target-point',
                  'data-mpw-target-overlay': 'true',
                }));
              }
            });
          }
        }

        // Student connecting line for coordinate_line once 2 points are plotted
        if (spec.kind === 'coordinate_line' && pState.points.length >= 2) {
          var sp1 = pState.points[0], sp2 = pState.points[1];
          var sA = sp2.y - sp1.y;
          var sB = sp1.x - sp2.x;
          var sC = sA * sp1.x + sB * sp1.y;
          var sSeg = clipLineToBox(sA, sB, sC, minVal, maxVal);
          if (sSeg) {
            svg.appendChild(svgEl('line', {
              x1: toSvgX(sSeg[0][0]), y1: toSvgY(sSeg[0][1]),
              x2: toSvgX(sSeg[1][0]), y2: toSvgY(sSeg[1][1]),
              class: 'mpw-plot-student-line',
              'data-mpw-student-line': 'true',
            }));
          }
        }

        // Student plotted points
        pState.points.forEach(function (pt, idx) {
          var sx = toSvgX(pt.x), sy = toSvgY(pt.y);
          svg.appendChild(svgEl('circle', {
            cx: sx, cy: sy, r: 6.5,
            class: 'mpw-plot-point',
            'data-mpw-student-point': fmtCoordNum(pt.x) + ',' + fmtCoordNum(pt.y),
          }));
          svg.appendChild(svgEl('text', {
            x: sx + (pt.x > maxVal - 2 ? -42 : 9),
            y: sy + (pt.y > maxVal - 1 ? 15 : -8),
            class: 'mpw-plot-point-label',
          }, '(' + fmtCoordNum(pt.x) + ', ' + fmtCoordNum(pt.y) + ')'));
        });

        // Keyboard/pointer cursor ring
        svg.appendChild(svgEl('circle', {
          cx: toSvgX(pState.cursorX), cy: toSvgY(pState.cursorY), r: 10,
          class: 'mpw-plot-cursor',
          'data-mpw-plot-cursor': fmtCoordNum(pState.cursorX) + ',' + fmtCoordNum(pState.cursorY),
        }));
        syncPlotDisclosure();
      }

      function toggleOrPlaceAtCursor() {
        markActive();
        if (isNumberLine) {
          pState.boundary = pState.cursorX;
          announceReadout('Boundary set at ' + fmtCoordNum(pState.boundary) + ', ' + (pState.inclusive ? 'closed circle (●)' : 'open circle (○)') + ', shaded ' + pState.direction + '.', '');
          drawSvgContents();
          return;
        }
        var existingIdx = -1;
        for (var i = 0; i < pState.points.length; i++) {
          if (Math.abs(pState.points[i].x - pState.cursorX) < 1e-6 && Math.abs(pState.points[i].y - pState.cursorY) < 1e-6) {
            existingIdx = i;
            break;
          }
        }
        if (existingIdx >= 0) {
          pState.points.splice(existingIdx, 1);
          announceReadout('Removed point (' + fmtCoordNum(pState.cursorX) + ', ' + fmtCoordNum(pState.cursorY) + '). ' + pState.points.length + ' of ' + maxPts + ' points plotted.', '');
        } else {
          if (pState.points.length >= maxPts) pState.points.shift();
          pState.points.push({ x: pState.cursorX, y: pState.cursorY });
          announceReadout('Plotted (' + fmtCoordNum(pState.cursorX) + ', ' + fmtCoordNum(pState.cursorY) + '). ' + pState.points.length + ' of ' + maxPts + ' points plotted.', '');
        }
        drawSvgContents();
      }

      svg.addEventListener('keydown', function (ev) {
        if (!ev) return;
        var inc = ev.shiftKey ? 0.5 : (pState.stepInc || 1);
        if (ev.key === 'ArrowLeft') {
          ev.preventDefault(); ev.stopPropagation();
          pState.cursorX = snapCoord(pState.cursorX - inc, inc);
          announceReadout(isNumberLine ? ('Cursor at ' + fmtCoordNum(pState.cursorX)) : ('Cursor at (' + fmtCoordNum(pState.cursorX) + ', ' + fmtCoordNum(pState.cursorY) + ')'), '');
          drawSvgContents();
        } else if (ev.key === 'ArrowRight') {
          ev.preventDefault(); ev.stopPropagation();
          pState.cursorX = snapCoord(pState.cursorX + inc, inc);
          announceReadout(isNumberLine ? ('Cursor at ' + fmtCoordNum(pState.cursorX)) : ('Cursor at (' + fmtCoordNum(pState.cursorX) + ', ' + fmtCoordNum(pState.cursorY) + ')'), '');
          drawSvgContents();
        } else if (!isNumberLine && ev.key === 'ArrowUp') {
          ev.preventDefault(); ev.stopPropagation();
          pState.cursorY = snapCoord(pState.cursorY + inc, inc);
          announceReadout('Cursor at (' + fmtCoordNum(pState.cursorX) + ', ' + fmtCoordNum(pState.cursorY) + ')', '');
          drawSvgContents();
        } else if (!isNumberLine && ev.key === 'ArrowDown') {
          ev.preventDefault(); ev.stopPropagation();
          pState.cursorY = snapCoord(pState.cursorY - inc, inc);
          announceReadout('Cursor at (' + fmtCoordNum(pState.cursorX) + ', ' + fmtCoordNum(pState.cursorY) + ')', '');
          drawSvgContents();
        } else if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault(); ev.stopPropagation();
          toggleOrPlaceAtCursor();
        } else if (ev.key === 'Backspace' || ev.key === 'Delete') {
          ev.preventDefault(); ev.stopPropagation();
          if (isNumberLine) {
            pState.boundary = null;
            announceReadout('Cleared number-line boundary.', '');
          } else if (pState.points.length) {
            var rm = pState.points.pop();
            announceReadout('Cleared point (' + fmtCoordNum(rm.x) + ', ' + fmtCoordNum(rm.y) + ').', '');
          } else {
            announceReadout('Graph is already clear.', '');
          }
          drawSvgContents();
        }
      });

      svg.addEventListener('click', function (ev) {
        if (!ev) return;
        markActive();
        var rect = typeof svg.getBoundingClientRect === 'function' ? svg.getBoundingClientRect() : null;
        var rw = (rect && rect.width > 0) ? rect.width : W;
        var rh = (rect && rect.height > 0) ? rect.height : H;
        var rl = (rect && rect.width > 0) ? rect.left : 0;
        var rt = (rect && rect.height > 0) ? rect.top : 0;
        var vx = ((ev.clientX - rl) / rw) * W;
        var vy = ((ev.clientY - rt) / rh) * H;
        var mathX = minVal + ((vx - PAD) / (W - PAD * 2)) * (maxVal - minVal);
        pState.cursorX = snapCoord(mathX, pState.stepInc);
        if (!isNumberLine) {
          var mathY = maxVal - ((vy - PAD) / (H - PAD * 2)) * (maxVal - minVal);
          pState.cursorY = snapCoord(mathY, pState.stepInc);
        }
        toggleOrPlaceAtCursor();
      });

      incBtn.addEventListener('click', function () {
        pState.stepInc = pState.stepInc === 1 ? 0.5 : 1;
        syncControlButtons();
        announceReadout('Grid increment set to ' + (pState.stepInc === 0.5 ? 'half-unit (0.5)' : 'integer (1)') + '.', '');
      });

      if (openBtn) {
        openBtn.addEventListener('click', function () {
          pState.inclusive = false;
          syncControlButtons();
          announceReadout('Boundary circle set to OPEN (○) for strict < or >.', '');
          drawSvgContents();
        });
      }
      if (closedBtn) {
        closedBtn.addEventListener('click', function () {
          pState.inclusive = true;
          syncControlButtons();
          announceReadout('Boundary circle set to CLOSED (●) for inclusive ≤ or ≥.', '');
          drawSvgContents();
        });
      }
      if (leftBtn) {
        leftBtn.addEventListener('click', function () {
          pState.direction = 'left';
          syncControlButtons();
          announceReadout('Ray shading set to LEFT (←).', '');
          drawSvgContents();
        });
      }
      if (rightBtn) {
        rightBtn.addEventListener('click', function () {
          pState.direction = 'right';
          syncControlButtons();
          announceReadout('Ray shading set to RIGHT (→).', '');
          drawSvgContents();
        });
      }

      clearPlotBtn.addEventListener('click', function () {
        pState.points = [];
        pState.boundary = null;
        pState.status = '';
        announceReadout('Cleared plotted graph.', '');
        drawSvgContents();
      });

      revealBtn.addEventListener('click', function () {
        pState.showTarget = !pState.showTarget;
        if (pState.showTarget && !hsState.resolved) hsState.targetViewed = true;
        syncControlButtons();
        announceReadout(pState.showTarget ? 'The target is visible. This problem now counts as practice with help.' : 'Target overlay hidden.', '');
        drawSvgContents();
      });

      checkPlotBtn.addEventListener('click', function () {
        markActive();
        if (typeof engine.evaluatePlotAnswer !== 'function') return;
        var submission = isNumberLine
          ? { boundary: pState.boundary, inclusive: pState.inclusive, direction: pState.direction }
          : { points: pState.points.slice() };
        var res = engine.evaluatePlotAnswer(spec, submission);
        if (res.correct) {
          pState.showTarget = true;
          syncControlButtons();
          announceReadout(res.feedback, 'correct');
          drawSvgContents();
          if (typeof submitFromPlotter === 'function') submitFromPlotter(res);
        } else {
          announceReadout(res.feedback, 'wrong');
          drawSvgContents();
        }
      });

      syncControlButtons();
      drawSvgContents();
      return card;
    }

    function renderHsRtiProblemStage(host, item, pill) {
      var hsState = state.hsRti;
      if (!hsState || hsState.activeProblem !== item) {
        state.hsRti = hsState = {
          activeProblem: item,
          hintsShown: 0,
          hintOpenStages: {},
          workedShown: false,
          attemptNo: 0,
          firstSeq: 0,
          startedAtMs: Date.now(),
          lastMisconception: null,
          resolved: false,
          plot: null,
        };
      }
      if (!hsState.hintOpenStages) hsState.hintOpenStages = {};
      var summary = engine.getHsRtiSkillTreeSummary(profile);
      if (pill) {
        var routeSuffix = summary.routingActive && summary.activeRoute && summary.activeRoute.prereqDomainId === item.domainId
          ? (' · Warm-up ' + summary.activeRoute.prereqCorrect + '/' + summary.activeRoute.masteryTarget)
          : '';
        pill.textContent = 'Step ' + item.step + ' · ' + (hsState.resolved ? 'Complete' : 'Practice') + routeSuffix;
      }

      var box = el('div', 'mpw-hs-stage');
      box.setAttribute('data-mpw-activity', 'hs_rti_problem');
      box.setAttribute('data-hs-domain-stage', item.domainId || '');
      box.setAttribute('data-hs-standard', item.standard || '');

      var promptEl = el('p', 'mn-prompt', item.prompt);
      promptEl.id = 'mpw-hs-question';
      promptEl.tabIndex = -1;
      promptEl.setAttribute('data-mn-prompt', 'true');
      box.appendChild(promptEl);
      if (item.expression && item.prompt.length > 115 && item.prompt.indexOf(item.expression) < 0) {
        var recap = el('details', 'mpw-hs-recap');
        recap.appendChild(el('summary', '', 'See the numbers together'));
        recap.appendChild(el('p', 'mpw-hs-expr', item.expression));
        box.appendChild(recap);
      }
      function focusQuestion() {
        var question = $('mpw-hs-question');
        if (question) question.focus();
      }

      var coachingBox = el('div', 'mpw-hs-coaching-box');
      coachingBox.id = 'mpw-hs-coaching-box';
      coachingBox.setAttribute('role', 'status');
      coachingBox.setAttribute('aria-live', 'polite');
      if (hsState.lastMisconception) {
        coachingBox.appendChild(el('strong', '', 'Try this move'));
        coachingBox.appendChild(el('p', '', hsState.lastMisconception.coaching));
      } else {
        coachingBox.hidden = true;
      }
      box.appendChild(coachingBox);

      var stages = typeof engine.buildProgressiveHintStages === 'function'
        ? engine.buildProgressiveHintStages(item)
        : [];
      var totalHints = stages.length || (Array.isArray(item.hints) ? item.hints.length : 3);

      // DeltaMath-Style 3-Stage Progressive Click-to-Reveal Worked Hint Drawer
      var hintDrawer = el('div', 'mpw-hint-drawer');
      hintDrawer.id = 'mpw-hs-hint-drawer';
      hintDrawer.setAttribute('data-mpw-hint-drawer', 'true');
      var hintsBox = el('div', 'hint');
      hintsBox.id = 'mpw-hs-hints-box';
      hintDrawer.appendChild(hintsBox);
      var hintBtn = el('button', 'pw-btn');
      hintBtn.type = 'button';
      hintBtn.id = 'mpw-hs-hint-btn';
      hintBtn.setAttribute('aria-controls', hintDrawer.id);

      // Keep one copy of each hint. Opening help must not replace the input,
      // move the insertion point, or reset a student's graph.
      var hintRows = stages.map(function (stage) {
        var number = stage.stage;
        var row = el('div', 'mpw-hint-stage');
        row.setAttribute('data-hs-hint-stage-wrap', String(number));
        var toggle = el('button', 'mpw-hint-trigger pw-btn pw-btn-quiet');
        toggle.type = 'button';
        toggle.id = 'mpw-hs-hint-stage-' + number;
        toggle.setAttribute('data-hs-hint-stage', String(number));
        var panel = el('div', 'mpw-hint-panel', stage.text);
        panel.id = 'mpw-hs-hint-panel-' + number;
        toggle.setAttribute('aria-controls', panel.id);
        toggle.addEventListener('click', function () {
          markActive();
          if (number > hsState.hintsShown) revealHint(number);
          else {
            hsState.hintOpenStages[number] = !isOpen(number);
            updateHints();
          }
        });
        row.appendChild(toggle);
        row.appendChild(panel);
        hintDrawer.appendChild(row);
        return { row: row, toggle: toggle, panel: panel, number: number };
      });
      function isOpen(number) {
        return number <= hsState.hintsShown && hsState.hintOpenStages[number] !== false;
      }
      function updateHints() {
        var count = hsState.hintsShown;
        hintsBox.hidden = !count;
        hintsBox.textContent = 'Progressive Hints (' + count + ' of ' + totalHints + ')';
        hintDrawer.hidden = !count;
        hintBtn.hidden = hintBtn.disabled = count >= totalHints;
        hintBtn.textContent = count ? 'Show next hint (' + Math.min(count + 1, totalHints) + '/' + totalHints + ')' : 'Show a hint';
        hintRows.forEach(function (view) {
          var open = isOpen(view.number);
          view.row.hidden = view.number > count;
          view.row.classList.toggle('is-revealed', !view.row.hidden);
          view.toggle.setAttribute('aria-expanded', String(open));
          view.toggle.textContent = (open ? 'Hide hint ' : 'Show hint ') + view.number;
          if (open) view.toggle.setAttribute('aria-describedby', view.panel.id);
          else view.toggle.removeAttribute('aria-describedby');
          view.panel.hidden = !open;
        });
      }
      function revealHint(number) {
        for (var n = hsState.hintsShown + 1; n <= number; n++) hsState.hintOpenStages[n] = true;
        hsState.hintsShown = number;
        updateHints();
        var revealed = hintRows[number - 1];
        if (revealed) revealed.toggle.focus();
      }
      hintBtn.addEventListener('click', function () {
        markActive();
        if (hsState.hintsShown < totalHints) revealHint(hsState.hintsShown + 1);
      });
      updateHints();

      var workedBox = el('div', 'mpw-hs-worked-box');
      workedBox.id = 'mpw-hs-worked-box';
      var workedBtn = el('button', 'pw-btn pw-btn-quiet');
      workedBtn.type = 'button';
      workedBtn.id = 'mpw-hs-worked-toggle';
      workedBtn.setAttribute('aria-controls', workedBox.id);
      function updateWorkedModel() {
        workedBox.hidden = !hsState.workedShown;
        workedBtn.setAttribute('aria-expanded', String(hsState.workedShown));
        workedBtn.textContent = hsState.workedShown ? 'Hide worked example' : 'Show steps and answer';
        if (!hsState.workedShown || workedBox.firstChild) return;
        // Closing the example only changes visibility. This problem stays supported.
        hsState.workedViewed = true;
        workedBox.appendChild(el('strong', '', 'Step-by-Step Worked Example'));
        if (hsState.workedAutoExpanded) {
          var cueEl = el('p', 'hint', 'Follow one step at a time. Try the last step yourself.');
          cueEl.setAttribute('data-mpw-hs-worked-cue', '1');
          workedBox.appendChild(cueEl);
        }
        var steps = el('ol');
        (item.workedExampleSteps || [item.workedExample]).forEach(function (line) {
          if (line) steps.appendChild(el('li', '', line));
        });
        workedBox.appendChild(steps);
      }
      workedBtn.addEventListener('click', function () {
        markActive();
        hsState.workedShown = !hsState.workedShown;
        updateWorkedModel();
      });
      updateWorkedModel();

      function submitHsAnswer(rawVal, extraOpts) {
        if (hsState.resolved) return;
        var val = String(rawVal == null ? '' : rawVal).trim();
        if (!val) {
          setFeedback('Type an answer or choose one below.', 'warn');
          inp.setAttribute('aria-invalid', 'true');
          inp.focus();
          return;
        }
        hsState.draft = inp.value;
        var supports = extraOpts && Array.isArray(extraOpts.extraSupports) ? extraOpts.extraSupports.slice() : [];
        if (hsState.targetViewed) supports.push('plot_target');
        markActive();
        hsState.attemptNo += 1;
        var out = engine.evaluateHsRtiAttempt(profile, item, val, {
          hintsUsed: hsState.hintsShown,
          workedExampleShown: !!(hsState.workedViewed || hsState.targetViewed),
          attemptNo: hsState.attemptNo,
          firstSeq: hsState.firstSeq || undefined,
          supports: supports,
          ms: Math.max(0, Date.now() - (hsState.startedAtMs || Date.now())),
        });
        if (!out) return;
        hsState.firstSeq = out.firstSeq;
        persistIfEnabled();

        if (out.correct) {
          hsState.resolved = true;
          hsState.draft = val;
          hsState.lastMisconception = null;
          if (hsState.plot) hsState.plot.showTarget = true;
          playChime((out.prereqMastered || out.domainMastered) ? 'milestone' : 'ok');
          if (out.prereqMastered && out.returnedToDomainId) {
            var retDom = bank.getHsRtiDomain(out.returnedToDomainId);
            setFeedback('Three in a row! Try ' + retDom.label + ' again.', 'good');
            loadHsRtiProblem(out.returnedToDomainId);
            focusQuestion();
            return;
          }
          var msg = 'Correct! ' + item.answer;
          if (out.prereqProgress) {
            msg += ' · Prerequisite check: ' + out.prereqProgress.correct + '/' + out.prereqProgress.target + ' verified.';
          } else if (out.domainMastered) {
            hsState.domainMastered = true;
            msg += ' · Domain mastered!';
          }
          setFeedback(msg, 'good');
          renderAll();
          var nextProblem = host.querySelector('[data-mpw-next]');
          if (nextProblem && !state.celebration) nextProblem.focus();
        } else {
          hsState.lastMisconception = out.misconception || null;
          if (out.nextHintLevel > hsState.hintsShown) {
            hsState.hintsShown = out.nextHintLevel;
            hsState.hintOpenStages[out.nextHintLevel] = true;
          }
          if (out.autoRouted && out.routedToDomainId) {
            var preDom = bank.getHsRtiDomain(out.routedToDomainId);
            setFeedback('Let’s practice ' + preDom.label + ' first. Get three right to return to this topic.', 'warn');
            loadHsRtiProblem(out.routedToDomainId);
            focusQuestion();
            return;
          }
          var hasWorkedSteps = (Array.isArray(item.workedExampleSteps) && item.workedExampleSteps.length > 0) || !!item.workedExample;
          var autoExpandedWorked = false;
          if (hsState.attemptNo >= 2 && hasWorkedSteps && !hsState.workedShown) {
            hsState.workedShown = true;
            hsState.workedAutoExpanded = true;
            autoExpandedWorked = true;
          }
          var coachMsg = autoExpandedWorked ? 'Review the worked steps, then try again.'
            : (out.misconception ? 'Use the tip below and try again.' : 'Try again. A hint is open below the answers.');
          if (!autoExpandedWorked && !out.misconception && !hsState.hintOpenStages[hsState.hintsShown]) {
            coachMsg = 'Try again. Reopen a hint if you need one.';
          }
          if (out.teacherAlerted) coachMsg += ' Your teacher can help with the next step.';
          setFeedback(coachMsg, 'warn');
          renderAll();
          var retry = extraOpts && extraOpts.choice
            ? host.querySelector('[data-mpw-choice-idx="' + extraOpts.choice + '"]') : $('mpw-hs-answer-input');
          if (retry) {
            retry.setAttribute('aria-describedby', 'mpw-feedback ' + (out.misconception ? 'mpw-hs-coaching-box' : 'mpw-hs-hints-box'));
            if (retry.id === 'mpw-hs-answer-input') retry.setAttribute('aria-invalid', 'true');
            retry.focus();
          }
        }
      }

      if (item.plotSpec) {
        var plotterNode = buildInteractiveSvgPlotter(item, hsState, function (plotRes) {
          if (plotRes && plotRes.correct && !hsState.resolved && item.plotSpec.kind !== 'number_line_inequality') {
            submitHsAnswer(item.answer, { extraSupports: ['svg_plotter'] });
          } else if (plotRes && plotRes.correct) {
            setFeedback(plotRes.feedback, 'good');
          }
        });
      }

      var hasChoices = Array.isArray(item.choices) && item.choices.length > 0;
      var label = el('label', 'mpw-hs-answer-label', hasChoices ? 'Type an answer or choose one below' : 'Type your answer');
      label.setAttribute('for', 'mpw-hs-answer-input');
      box.appendChild(label);
      var formatHelp = {
        ordered_pair: 'Use parentheses and a comma, like (x, y).',
        roots: 'Separate the two roots with a comma.',
        expression: 'Use x for the variable. You can type ^ for a power.',
        radical: 'Use √ or type sqrt( ) around the number.',
        scinot: 'Use × 10^ or type e before the exponent.',
        fraction: 'Use / for a fraction. Simplify your answer.'
      };
      var format = formatHelp[item.inputKind];
      if (format) {
        var formatNote = el('p', 'hint', format);
        formatNote.id = 'mpw-hs-format';
        box.appendChild(formatNote);
      }
      var inputRow = el('div', 'mpw-hs-input-row');
      var inp = el('input', 'mpw-hs-input');
      inp.type = 'text';
      inp.id = 'mpw-hs-answer-input';
      inp.autocomplete = 'off';
      inp.spellcheck = false;
      inp.disabled = hsState.resolved;
      inp.value = hsState.draft || '';
      inp.setAttribute('aria-describedby', 'mpw-hs-question' + (format ? ' mpw-hs-format' : ''));
      inp.addEventListener('input', function () {
        hsState.draft = inp.value;
        inp.removeAttribute('aria-invalid');
      });
      inp.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' && !ev.isComposing) { ev.preventDefault(); submitHsAnswer(inp.value); }
      });
      var checkBtn = el('button', 'pw-btn pw-btn-primary', 'Check answer');
      checkBtn.type = 'button';
      checkBtn.id = 'mpw-hs-check-btn';
      checkBtn.disabled = hsState.resolved;
      checkBtn.addEventListener('click', function () { submitHsAnswer(inp.value); });
      inputRow.appendChild(inp);
      inputRow.appendChild(checkBtn);
      box.appendChild(inputRow);

      var symbols = el('details', 'mpw-hs-symbols');
      symbols.open = !!hsState.symbolsOpen;
      symbols.addEventListener('toggle', function () { hsState.symbolsOpen = symbols.open; });
      symbols.appendChild(el('summary', '', 'Math symbols'));
      var symRow = el('div', 'mpw-symbol-row');
      symRow.setAttribute('role', 'group');
      symRow.setAttribute('aria-label', 'Insert math symbols');
      var spoken = ['minus', 'fraction slash', 'square root', 'power', 'open parenthesis', 'close parenthesis', 'times', 'comma'];
      ['-', '/', '√', '^', '(', ')', '×', ','].forEach(function (sym, idx) {
        var sb = el('button', 'pw-btn pw-btn-quiet', sym);
        sb.type = 'button';
        sb.setAttribute('aria-label', 'Insert ' + spoken[idx] + ' ' + sym);
        sb.disabled = hsState.resolved;
        sb.addEventListener('click', function () {
          inp.setRangeText(sym, inp.selectionStart, inp.selectionEnd, 'end');
          hsState.draft = inp.value;
          inp.removeAttribute('aria-invalid');
          inp.focus();
        });
        symRow.appendChild(sb);
      });
      symbols.appendChild(symRow);
      box.appendChild(symbols);

      if (hasChoices) {
        var cGrid = el('div', 'mpw-placement-choices');
        cGrid.setAttribute('role', 'group');
        cGrid.setAttribute('aria-label', 'Choose an answer to check it');
        item.choices.forEach(function (ch, idx) {
          var cb = el('button', '', (idx + 1) + '. ' + ch);
          cb.type = 'button';
          cb.disabled = hsState.resolved;
          cb.setAttribute('data-mpw-choice-idx', String(idx + 1));
          cb.setAttribute('data-hs-choice-val', String(ch));
          cb.addEventListener('click', function () { submitHsAnswer(ch, { choice: idx + 1 }); });
          cGrid.appendChild(cb);
        });
        box.appendChild(cGrid);
      }

      var actRow = el('div', 'pw-alert-actions');
      var readBtn = el('button', 'pw-btn pw-btn-quiet', 'Read aloud');
      readBtn.type = 'button';
      readBtn.addEventListener('click', function () { speakText(item.prompt); });
      actRow.appendChild(readBtn);
      actRow.appendChild(hintBtn);
      actRow.appendChild(workedBtn);
      if (hsState.resolved) {
        var nextBtn = el('button', 'pw-btn pw-btn-primary', 'Next problem');
        nextBtn.type = 'button';
        nextBtn.setAttribute('data-mpw-next', 'true');
        nextBtn.setAttribute('aria-describedby', 'mpw-feedback');
        nextBtn.addEventListener('click', function () {
          setFeedback('', '');
          loadHsRtiProblem(item.domainId);
          focusQuestion();
        });
        actRow.insertBefore(nextBtn, readBtn);
      }
      box.appendChild(actRow);
      box.appendChild(hintDrawer);
      box.appendChild(workedBox);

      if (plotterNode) {
        var graph = el('details', 'mpw-hs-graph');
        var forPractice = item.plotSpec.kind === 'number_line_inequality';
        graph.appendChild(el('summary', '', forPractice ? 'Try a related number line' : 'Answer with a graph'));
        graph.open = !!hsState.graphOpen;
        graph.addEventListener('toggle', function () { hsState.graphOpen = graph.open; });
        graph.appendChild(plotterNode);
        box.appendChild(graph);
      }
      if (!hsState.resolved) {
        var freshBtn = el('button', 'pw-btn pw-btn-quiet', 'Try a different problem');
        freshBtn.type = 'button';
        freshBtn.setAttribute('data-mpw-hs-new', 'true');
        freshBtn.addEventListener('click', function () {
          markActive();
          setFeedback('', '');
          loadHsRtiProblem(item.domainId);
          focusQuestion();
        });
        box.appendChild(freshBtn);
      }
      var info = el('p', 'hint mpw-teacher-only', [item.domainLabel, item.standard, item.seed && ('Seed ' + item.seed)].filter(Boolean).join(' · '));
      box.appendChild(info);
      if (hsState.resolved && hsState.domainMastered) {
        var hsRef = buildUdl93ReflectionStrip('hs-domain-' + (item.domainId || 'mastered'), nextBtn);
        if (hsRef) box.appendChild(hsRef);
      }
      host.appendChild(box);
    }

    function renderAll() {
      renderCelebration();
      renderWorldScene();
      renderStepUnits();
      renderBilingualNote();
      renderHsRtiPanel();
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

    // Populate step selectors (Teacher start card, Student Practice bar, and Zen Tools)
    function jumpToMathStep(stepNum) {
      var targetStep = Math.max(1, Math.min(bank.MILESTONES.length, Math.round(Number(stepNum) || 1)));
      markActive();
      profile.currentStep = targetStep;
      if (profile.milestones[targetStep]) profile.milestones[targetStep].unlocked = true;
      if (targetStep < 11 && profile.hsRti) profile.hsRti.enabled = false;
      persistIfEnabled();
      setFeedback('Opened Step ' + targetStep + ': ' + bank.getMilestone(targetStep).name + '.', '');
      if (targetStep >= 11 && profile.hsRti && profile.hsRti.enabled && typeof engine.getHsRtiProblem === 'function') {
        loadHsRtiProblem(targetStep);
      } else {
        loadNextPractice({ step: targetStep });
      }
      if ($('mpw-zen-tools')) $('mpw-zen-tools').open = false;
    }

    var sel = $('mpw-step-select');
    ['mpw-step-select', 'mpw-student-step-select', 'mpw-zen-step-select'].forEach(function (sid) {
      var sNode = $(sid);
      if (!sNode) return;
      clear(sNode);
      bank.MILESTONES.forEach(function (ms) {
        var opt = document.createElement('option');
        opt.value = String(ms.step);
        opt.textContent = 'Step ' + ms.step + ' — ' + ms.name.replace(/^HS RTI \d+: /, '');
        sNode.appendChild(opt);
      });
      sNode.value = String(profile.currentStep);
    });
    if ($('mpw-student-step-select')) {
      $('mpw-student-step-select').addEventListener('change', function (e) {
        jumpToMathStep(e.target.value);
      });
    }
    if ($('mpw-zen-step-select')) {
      $('mpw-zen-step-select').addEventListener('change', function (e) {
        jumpToMathStep(e.target.value);
      });
    }

    // Wire UI controls
    if ($('mpw-learner-code')) {
      $('mpw-learner-code').value = profile.learnerCode;
      $('mpw-learner-code').readOnly = !!(assigned || roster.length);
      $('mpw-learner-code').addEventListener('change', function (e) {
        var code = String(e.target.value || '').trim().slice(0, 40);
        if (!assigned && !roster.length && code && code !== profile.learnerCode) {
          profilesHere[profile.learnerCode] = profile;
          profile = mathProfileFor(code);
          resetMathView();
          loadNextPractice({ step: profile.currentStep });
          setFeedback('Now practicing as ' + profile.learnerCode + '. Each learner has separate progress.', 'good');
        }
        e.target.value = profile.learnerCode;
      });
    }
    if ($('mpw-toggle-large')) {
      $('mpw-toggle-large').addEventListener('click', function (e) {
        var on = !document.body.classList.contains('pw-large-text');
        if (window.AlloPacketUdl && typeof window.AlloPacketUdl.setPref === 'function') {
          window.AlloPacketUdl.setPref('large', on);
        } else {
          document.body.classList.toggle('pw-large-text', on);
        }
        e.currentTarget.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    if ($('mpw-toggle-hc')) {
      $('mpw-toggle-hc').addEventListener('click', function (e) {
        var on = !document.body.classList.contains('pw-high-contrast');
        if (window.AlloPacketUdl && typeof window.AlloPacketUdl.setPref === 'function') {
          window.AlloPacketUdl.setPref('hc', on);
        } else {
          document.body.classList.toggle('pw-high-contrast', on);
        }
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
        if (state.autoRead && !isSrQuiet()) {
          if ($('mpw-read-prompt')) $('mpw-read-prompt').click();
        } else stopSpeech();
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
    if ($('mpw-story-problems')) $('mpw-story-problems').addEventListener('click', openCapstone);
    if ($('mpw-open-warmup')) $('mpw-open-warmup').addEventListener('click', openWarmup);
    if ($('mpw-toggle-hs-rti')) {
      $('mpw-toggle-hs-rti').addEventListener('click', function () {
        markActive();
        var hs = engine.ensureHsRtiState(profile);
        var nextOn = !hs.enabled;
        engine.setHsRtiMode(profile, nextOn, nextOn ? hs.activeDomainId : null);
        persistIfEnabled();
        if (nextOn) {
          setFeedback('High school math is ready. Use the hints when you need them.', 'good');
          loadHsRtiProblem(hs.activeDomainId);
        } else {
          setFeedback('Returned to K–12 Guided Math Pathway.', '');
          loadNextPractice({ step: profile.currentStep });
        }
      });
    }
    if ($('mpw-hs-export-results-csv')) {
      $('mpw-hs-export-results-csv').addEventListener('click', function () {
        var status = $('mpw-hs-export-status');
        var owner = profile;
        if (!Array.isArray(owner.attemptHistory) || !owner.attemptHistory.length) {
          if (status) status.textContent = 'Solve at least one problem before exporting HS Math RTI results CSV.';
          return;
        }
        withDownloadTools(this, status, 'Loading CSV export tools…',
          'Could not export HS Math RTI results CSV. Try again.', function () {
            var csv = engine.buildHsRtiResultsCsv(owner);
            var fname = 'hs-math-rti-results-' + safeFileStem(owner.learnerCode) + '.csv';
            var ok = downloadBlob(fname, csv, 'text/csv;charset=utf-8');
            if (status) status.textContent = ok
              ? ('Downloaded 24-column Results CSV (' + fname + ') with std:CCSS tags — drop into Add up results for Heatmap & PLAAFP.')
              : 'CSV download did not start. Try again.';
          });
      });
    }
    if ($('mpw-hs-export-queue-csv')) {
      $('mpw-hs-export-queue-csv').addEventListener('click', function () {
        var status = $('mpw-hs-export-status');
        try {
          var csv = engine.buildTeacherInterventionQueueCsv(profile);
          var fname = 'hs-math-rti-intervention-queue-' + safeFileStem(profile.learnerCode) + '.csv';
          var ok = downloadBlob(fname, csv, 'text/csv;charset=utf-8');
          if (status) status.textContent = ok
            ? ('Downloaded Teacher Intervention Queue CSV (' + fname + ', pseudonym only, formula-guarded).')
            : 'Intervention Queue download did not start. Try again.';
        } catch (err) {
          if (status) status.textContent = (err && err.message) || 'Could not export Teacher Intervention Queue CSV.';
        }
      });
    }
    if ($('mpw-home-lang')) {
      populateLanguageSelect();
      if ((!profile.homeLanguage || profile.homeLanguage === 'en') && window.AlloPacketUdl && typeof window.AlloPacketUdl.getLang === 'function') {
        var initUdlLang = String(window.AlloPacketUdl.getLang() || 'en').trim().toLowerCase();
        if (initUdlLang && initUdlLang !== 'en') {
          profile.homeLanguage = initUdlLang;
          $('mpw-home-lang').value = initUdlLang;
        }
      }
      if (profile.homeLanguage && profile.homeLanguage !== 'en' && window.AlloPacketUdl && typeof window.AlloPacketUdl.setLang === 'function') {
        window.AlloPacketUdl.setLang(profile.homeLanguage, { fromPageSelect: true, persist: false });
      }
      $('mpw-home-lang').addEventListener('change', function (e) {
        profile.homeLanguage = String(e.target.value || 'en');
        persistIfEnabled();
        renderBilingualNote();
        if (window.AlloPacketUdl && typeof window.AlloPacketUdl.setLang === 'function') {
          window.AlloPacketUdl.setLang(profile.homeLanguage, { fromPageSelect: true, persist: false });
        }
      });
    }
    function onMathUdlChange(ev) {
      if (isSrQuiet()) stopSpeech();
      var detail = ev && ev.detail;
      if (!detail || typeof detail !== 'object') return;
      var nextLang = String(detail.lang || (detail.prefs && detail.prefs.lang) || 'en').trim().toLowerCase() || 'en';
      if (profile.homeLanguage !== nextLang) {
        profile.homeLanguage = nextLang;
        persistIfEnabled();
      }
      if ($('mpw-home-lang') && $('mpw-home-lang').value !== nextLang) {
        $('mpw-home-lang').value = nextLang;
      }
      if ($('mpw-toggle-large')) {
        var isLarge = detail.prefs ? !!detail.prefs.large : document.body.classList.contains('pw-large-text');
        $('mpw-toggle-large').setAttribute('aria-pressed', isLarge ? 'true' : 'false');
      }
      if ($('mpw-toggle-hc')) {
        var isHc = detail.prefs ? !!detail.prefs.hc : document.body.classList.contains('pw-high-contrast');
        $('mpw-toggle-hc').setAttribute('aria-pressed', isHc ? 'true' : 'false');
      }
      syncLegacyUdlDuplicates();
      renderBilingualNote();
    }
    window.addEventListener('alloflow-udl-change', onMathUdlChange);
    window.addEventListener('alloflow:udl-change', onMathUdlChange);
    if ($('mpw-skill-refresh')) $('mpw-skill-refresh').addEventListener('click', launchSkillRefresh);
    if ($('mpw-zen-skill-refresh')) $('mpw-zen-skill-refresh').addEventListener('click', launchSkillRefresh);
    syncLegacyUdlDuplicates();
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
        if (state.strategyWallOpen) preloadNarrationAudio(1, 'strategy');
        renderStrategyWall();
      });
    }
    if ($('mpw-zen-strategy')) {
      $('mpw-zen-strategy').addEventListener('click', function () {
        if ($('mpw-open-strategy-wall')) $('mpw-open-strategy-wall').click();
        if ($('mpw-zen-tools')) $('mpw-zen-tools').open = false;
      });
    }
    if ($('mpw-zen-read')) {
      $('mpw-zen-read').addEventListener('click', function () {
        if ($('mpw-read-prompt')) $('mpw-read-prompt').click();
      });
    }
    if ($('mpw-student-placement')) {
      $('mpw-student-placement').addEventListener('click', function () {
        if ($('mpw-start-placement')) $('mpw-start-placement').click();
      });
    }
    if ($('mpw-zen-placement')) {
      $('mpw-zen-placement').addEventListener('click', function () {
        if ($('mpw-start-placement')) $('mpw-start-placement').click();
        if ($('mpw-zen-tools')) $('mpw-zen-tools').open = false;
      });
    }
    if ($('mpw-zen-hs-track')) {
      $('mpw-zen-hs-track').addEventListener('click', function () {
        if ($('mpw-toggle-hs-rti')) $('mpw-toggle-hs-rti').click();
        if ($('mpw-zen-tools')) $('mpw-zen-tools').open = false;
      });
    }
    if ($('mpw-student-save-backpack')) {
      $('mpw-student-save-backpack').addEventListener('click', function () {
        if ($('mpw-export-backpack')) $('mpw-export-backpack').click();
      });
    }
    if ($('mpw-zen-save-backpack')) {
      $('mpw-zen-save-backpack').addEventListener('click', function () {
        if ($('mpw-export-backpack')) $('mpw-export-backpack').click();
        if ($('mpw-zen-tools')) $('mpw-zen-tools').open = false;
      });
    }
    if ($('mpw-student-load-backpack')) {
      $('mpw-student-load-backpack').addEventListener('click', function () {
        if ($('mpw-import-file')) $('mpw-import-file').click();
      });
    }
    if ($('mpw-zen-load-backpack')) {
      $('mpw-zen-load-backpack').addEventListener('click', function () {
        if ($('mpw-import-file')) $('mpw-import-file').click();
        if ($('mpw-zen-tools')) $('mpw-zen-tools').open = false;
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
          if (it) speakText(it.prompt, null, { userInitiated: true });
        } else if (state.mode === 'capstone' && state.capstone && !state.capstone.done) {
          var cit = state.capstone.items[state.capstone.idx];
          if (cit) speakText(cit.prompt, null, { userInitiated: true });
        } else if (state.mode === 'warmup' && state.warmup && !state.warmup.done) {
          var wit = state.warmup.deck && state.warmup.deck.cards && state.warmup.deck.cards[state.warmup.idx];
          if (wit) speakText(wit.prompt, null, { userInitiated: true });
        } else if (state.activeItem) {
          speakText(state.activeItem.prompt, null, { userInitiated: true });
        }
      });
    }
    if ($('mpw-mode-student')) {
      $('mpw-mode-student').addEventListener('click', function () {
        setViewMode('student');
      });
    }
    if ($('mpw-mode-teacher')) {
      $('mpw-mode-teacher').addEventListener('click', function () {
        setViewMode('teacher');
      });
    }
    if ($('mpw-return-student')) {
      $('mpw-return-student').addEventListener('click', function () {
        setViewMode('student');
        if ($('mpw-mode-student') && typeof $('mpw-mode-student').focus === 'function') {
          try { $('mpw-mode-student').focus(); } catch (_) {}
        }
      });
    }
    if ($('mpw-enter-zen')) $('mpw-enter-zen').addEventListener('click', function () {
      setZenMode(true);
      if ($('mpw-zen-tools')) {
        $('mpw-zen-tools').open = false;
        $('mpw-zen-tools').querySelector('summary').focus();
      }
    });
    if ($('mpw-toggle-zen')) $('mpw-toggle-zen').addEventListener('click', function () {
      setZenMode(false);
      if ($('mpw-enter-zen')) $('mpw-enter-zen').focus();
    });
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
        profile = engine.createProfile({});
        resetMathView();
        loadNextPractice({ step: profile.currentStep });
        setZenMode(true);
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
      $('mpw-start-placement').addEventListener('click', startPlacement);
    }
    function startPlacement() {
      if (roster.length && !state.kioskActiveCode) return;
      markActive();
      state.mode = 'placement';
      state.placement = engine.startPlacement();
      preloadNarrationAudio(1, 'placement');
      setFeedback('Answer ' + state.placement.items.length + ' quick visual math items to find your recommended starting step.', '');
      renderStage();
      if (state.autoRead && state.placement && state.placement.items && state.placement.items[0]) {
        speakText(state.placement.items[0].prompt);
      }
    }
    if ($('mpw-jump-step')) {
      $('mpw-jump-step').addEventListener('click', function () {
        jumpToMathStep(sel ? sel.value : 1);
      });
    }
    var importRequest = 0;
    if ($('mpw-import-file')) {
      $('mpw-import-file').addEventListener('change', function (e) {
        var file = e.target.files && e.target.files[0];
        e.target.value = '';
        if (!file) return;
        var owner = profile;
        var view = learnerView, request = ++importRequest;
        var sequence = owner.returnSequence;
        var reflection = owner.udlReflection;
        var scratchpad = $('mpw-scratchpad-input');
        var notes = scratchpad && scratchpad.value;
        function reportImportError(message) {
          if ($('mpw-import-status')) $('mpw-import-status').textContent = message;
          setFeedback(message, 'warn');
        }
        function currentImport() {
          if (request !== importRequest || view !== learnerView || owner !== profile) return false;
          if (sequence === owner.returnSequence && reflection === owner.udlReflection &&
              (!scratchpad || notes === scratchpad.value)) return true;
          reportImportError('Your work changed while the file was opening. Save your new work before opening it again.');
          return false;
        }
        var fr = new FileReader();
        fr.onload = function () {
          if (!currentImport()) return;
          var rawTxt = String(fr.result || '');
          var processImport = function () {
            if (!currentImport()) return;
            var imported = typeof engine.importExternalMathResults === 'function'
              ? engine.importExternalMathResults(rawTxt)
              : (function () {
                  var l = engine.importBackpack(rawTxt);
                  return l ? { profile: l, summary: 'Loaded Math Backpack for ' + l.learnerCode + ' (Step ' + l.currentStep + ').' } : null;
                })();
            if (!imported || !imported.profile) {
              reportImportError('Could not read a Math Backpack, Math Placement Check, or Math Results file from that upload.');
              return;
            }
            if ((assigned && assigned !== imported.profile.learnerCode) || (roster.length && state.kioskActiveCode !== imported.profile.learnerCode)) {
              reportImportError('Open this file under its matching learner code.');
              return;
            }
            profilesHere[profile.learnerCode] = profile;
            var prior = mathProfileFor(imported.profile.learnerCode);
            profile = imported.source === 'backpack' ? imported.profile : prior;
            if (imported.source !== 'backpack') {
              profile.currentStep = imported.profile.currentStep;
              profile.milestones[profile.currentStep].unlocked = true;
              if (imported.profile.placement) profile.placement = imported.profile.placement;
            }
            resetMathView();
            if ($('mpw-learner-code')) $('mpw-learner-code').value = profile.learnerCode;
            if ($('mpw-import-status')) $('mpw-import-status').textContent = imported.summary;
            persistIfEnabled();
            loadNextPractice({ step: profile.currentStep });
            setFeedback(imported.summary, 'good');
          };
          var trimmedTxt = rawTxt.replace(/^\uFEFF/, '').trim();
          var needsReader = trimmedTxt.charAt(0) !== '{' && !(window.AlloPacketResults || window.AlloPacketResultsReader);
          if (needsReader) {
            if ($('mpw-import-status')) $('mpw-import-status').textContent = 'Loading results reader…';
            ensureOptionalScript('packets_results_reader.js').then(processImport);
            return;
          }
          processImport();
        };
        fr.onerror = fr.onabort = function () {
          if (currentImport()) reportImportError('Could not read this file. Your current progress is unchanged.');
        };
        try { fr.readAsText(file); } catch (_) { fr.onerror(); }
      });
    }
    function canExport(result) {
      if (result.items.length) return true;
      if ($('mpw-export-status')) $('mpw-export-status').textContent = 'Answer a question before saving results. You can save a backpack at any time.';
      return false;
    }

    function saveReturn(result, name, text, type) {
      if (!canExport(result)) return;
      var status = $('mpw-export-status');
      if (!downloadBlob(name, text, type)) {
        if (status) status.textContent = 'The download did not start. Try again or save your backpack.';
        return;
      }
      engine.markReturned(profile, result);
      persistIfEnabled();
      if (status) status.textContent = 'Download started for ' + name + '.' + (profile.returnSequence > result.returnSequence
        ? ' Download again to include your newer work in a separate file.' : ' New answers will go in a separate return.');
    }

    if ($('mpw-export-csv')) {
      $('mpw-export-csv').addEventListener('click', function () {
        var owner = profile;
        var result = resultForFile();
        if (!canExport(result)) return;
        var status = $('mpw-export-status');
        withDownloadTools(this, status, 'Loading CSV export tools…',
          'CSV tools are unavailable. Try again or save JSON instead.', function () {
            if (owner.resultWindow.id !== result.sessionId) return;
            var fname = 'math-pathway-results-' + safeFileStem(owner.learnerCode) + '.csv';
            saveReturn(result, fname, engine.buildCsvExport(owner, result), 'text/csv;charset=utf-8');
          });
      });
    }
    if ($('mpw-export-json')) {
      $('mpw-export-json').addEventListener('click', function () {
        var result = resultForFile();
        var fname = 'math-pathway-results-' + safeFileStem(profile.learnerCode) + '.json';
        saveReturn(result, fname, JSON.stringify(result, null, 2), 'application/json');
      });
    }
    function resultForFile() {
      var pending = deliveryForMath().pending;
      // A backup of an unconfirmed return needs the same session ID and items.
      // Once saved, a second export can pick up work done during the retry.
      if (pending && !profile.resultWindow.closed && pending.sessionId === profile.resultWindow.id) return pending;
      return engine.buildTakeHomeResult(profile, { mode: state.mailbox && state.mailbox.mode });
    }

    if ($('mpw-send-results')) {
      $('mpw-send-results').addEventListener('click', async function () {
        var view = learnerView;
        var owner = profile;
        var result = resultForFile();
        if (!canExport(result)) return;
        var fname = 'math-pathway-results-' + safeFileStem(owner.learnerCode) + '.json';
        var content = JSON.stringify(result, null, 2);
        var button = this;
        button.disabled = true;
        try {
          await liteApi.openResultsTab(fname, content);
          engine.markReturned(owner, result);
          if (owner === profile) {
            persistIfEnabled();
            if (view === learnerView && $('mpw-export-status')) $('mpw-export-status').textContent = 'Sent your file to Add up results in another tab.' +
              (owner.returnSequence > result.returnSequence ? ' Open the next part to include the rest of your work.' : '');
          } else if (state.kioskRoster.length) saveKioskSession();
        } catch (_) {
          if (view === learnerView && owner === profile && owner.resultWindow.id === result.sessionId) saveReturn(result, fname, content, 'application/json');
        } finally {
          button.disabled = false;
        }
      });
    }
    if ($('mpw-export-backpack')) {
      $('mpw-export-backpack').addEventListener('click', function () {
        var fname = 'math-pathway-backpack-' + safeFileStem(profile.learnerCode) + '.json';
        var started = downloadBlob(fname, engine.exportBackpack(profile), 'application/json;charset=utf-8');
        var msg = started
          ? 'Math Backpack download started (' + fname + ').'
          : 'The backpack download did not start. Keep this tab open and try again.';
        if ($('mpw-export-status')) $('mpw-export-status').textContent = msg;
        setFeedback(msg, started ? 'good' : 'warn');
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
        ['mpw-mailbox-link-input', 'mpw-mailbox-key', 'mpw-mailbox-secret'].forEach(function (id) {
          if ($(id)) $(id).value = '';
        });
        if ($('mpw-mailbox-status')) $('mpw-mailbox-status').textContent = 'Disconnected from Class Mailbox for this tab.';
        updateMailboxUi();
      });
    }
    if ($('mpw-remember-device')) {
      $('mpw-remember-device').disabled = !!roster.length;
      $('mpw-remember-device').checked = state.rememberDevice;
      $('mpw-remember-device').addEventListener('change', function (e) {
        state.rememberDevice = !!e.target.checked;
        if (state.rememberDevice) persistIfEnabled();
        else forgetMathProfile();
      });
    }
    if ($('mpw-erase-device')) {
      $('mpw-erase-device').disabled = !state.rememberDevice;
      $('mpw-erase-device').addEventListener('click', function () {
        if (forgetMathProfile() && $('mpw-export-status')) $('mpw-export-status').textContent = 'Erased saved progress for this learner.';
      });
    }

    document.addEventListener('keydown', function (e) {
      if (roster.length && !state.kioskActiveCode) return;
      markActive();
      if (!e || e.defaultPrevented || e.repeat || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
      var tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable)) return;
      if (e.key === 'Escape') {
        var assignModal = $('mpw-assign-modal');
        if (assignModal && !assignModal.hidden) {
          e.preventDefault();
          if (assignModal.classList.contains('is-qr-fullscreen')) setMpwAssignFullscreen(false);
          else closeMpwAssignModal();
          return;
        }
        if (state.celebration) {
          e.preventDefault();
          state.celebration = null;
          renderCelebration();
          var stageFocus = document.querySelector && document.querySelector('#mpw-stage-host button:not([disabled]), #mpw-stage-host [tabindex]:not([tabindex="-1"])');
          if (stageFocus && typeof stageFocus.focus === 'function') {
            try { stageFocus.focus({ preventScroll: true }); } catch (_) {}
          }
          return;
        }
        if (state.strategyWallOpen && $('mpw-open-strategy-wall')) {
          e.preventDefault();
          $('mpw-open-strategy-wall').click();
          return;
        }
        var printSheet = $('mpw-builder-sheet');
        if (printSheet && !printSheet.hidden) {
          e.preventDefault();
          printSheet.hidden = true;
          return;
        }
        stopSpeech();
        return;
      }
      if (e.key === 'r' || e.key === 'R') {
        if ($('mpw-read-prompt')) { e.preventDefault(); $('mpw-read-prompt').click(); }
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        var hintTarget = $('mpw-hs-hint-btn')
          || (document.querySelector && (document.querySelector('[data-mpw-capstone-read="hint"]')
            || document.querySelector('.mpw-hint-stage:not(.is-revealed) .mpw-hint-trigger')
            || document.querySelector('.mpw-hint-trigger')));
        if (hintTarget && !hintTarget.disabled) {
          e.preventDefault();
          hintTarget.click();
          return;
        }
        if (state.activeItem && state.activeItem.hint) {
          e.preventDefault();
          speakText(state.activeItem.hint);
          return;
        }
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
        if (state.mode === 'placement' || state.mode === 'warmup' || state.mode === 'capstone' || (state.activeItem && state.activeItem.activity === 'hs_rti_problem')) {
          var choiceBtn = document.querySelector && document.querySelector('[data-mpw-choice-idx="' + e.key + '"]');
          if (choiceBtn && !choiceBtn.disabled) { e.preventDefault(); choiceBtn.click(); return; }
        }
      }
      if (e.key === 'w' || e.key === 'W') {
        if ($('mpw-open-strategy-wall')) { e.preventDefault(); $('mpw-open-strategy-wall').click(); }
      }
    });
    document.addEventListener('pointerdown', markActive);

    var activeTimerId = window.setInterval(function () {
      if (document.hidden || (Date.now() - state.lastActivityTs) > 45000 || (roster.length && !state.kioskActiveCode)) return;
      engine.recordActiveSeconds(profile, 5);
      updateUsageStrip();
    }, 5000);

    function flushOnExit() {
      persistIfEnabled();
      if (syncClient && syncClient.isConfigured()) {
        try {
          var result = engine.buildTakeHomeResult(profile);
          if (result.items.length && (!roster.length || state.kioskActiveCode)) syncClient.enqueueSession(result, profile);
          syncClient.flushQueue();
        } catch (_) {}
      }
    }
    window.addEventListener('pagehide', function (event) {
      // The browser freezes this timer in the back/forward cache and resumes it on return.
      if (!event.persisted) window.clearInterval(activeTimerId);
      while (preloadTimers.length) {
        try { clearTimeout(preloadTimers.pop()); } catch (_) {}
      }
      stopSpeech();
      flushOnExit();
    });

    // ==================== WAVE E: SHARED CHROMEBOOK RESET, #STD= RETEACH RECEIVER & OFFLINE VECTOR SVG QR ====================
    var MPW_QR_EC_L = [
      null,
      [7, 1, 19, 0, 0], [10, 1, 34, 0, 0], [15, 1, 55, 0, 0], [20, 1, 80, 0, 0], [26, 1, 108, 0, 0],
      [18, 2, 68, 0, 0], [20, 2, 78, 0, 0], [24, 2, 97, 0, 0], [30, 2, 116, 0, 0], [18, 2, 68, 2, 69],
      [20, 4, 81, 0, 0], [24, 2, 92, 2, 93], [26, 4, 107, 0, 0], [30, 3, 115, 1, 116], [22, 5, 87, 1, 88],
      [24, 5, 98, 1, 99], [28, 1, 107, 5, 108], [30, 5, 120, 1, 121], [28, 3, 113, 4, 114], [28, 3, 107, 5, 108],
    ];
    var MPW_QR_ALIGN = [
      null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34],
      [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50], [6, 30, 54], [6, 32, 58], [6, 34, 62],
      [6, 26, 46, 66], [6, 26, 48, 70], [6, 26, 50, 74], [6, 30, 54, 78], [6, 30, 56, 82], [6, 30, 58, 86], [6, 34, 62, 90],
    ];
    var MPW_GF_EXP = new Uint8Array(512);
    var MPW_GF_LOG = new Uint8Array(256);
    (function () {
      var x = 1;
      for (var i = 0; i < 255; i++) { MPW_GF_EXP[i] = x; MPW_GF_LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11d; }
      for (var j = 255; j < 512; j++) MPW_GF_EXP[j] = MPW_GF_EXP[j - 255];
    })();
    function mpwGfMul(a, b) { return a && b ? MPW_GF_EXP[MPW_GF_LOG[a] + MPW_GF_LOG[b]] : 0; }
    function mpwRsEncode(data, ecLen) {
      var poly = new Uint8Array(ecLen + 1);
      poly[0] = 1;
      for (var i = 0; i < ecLen; i++) {
        var r = MPW_GF_EXP[i];
        for (var j = i + 1; j > 0; j--) poly[j] = poly[j] ^ mpwGfMul(poly[j - 1], r);
      }
      var rem = new Uint8Array(ecLen);
      for (var d = 0; d < data.length; d++) {
        var f = data[d] ^ rem[0];
        for (var k = 0; k < ecLen - 1; k++) rem[k] = rem[k + 1] ^ mpwGfMul(poly[k + 1], f);
        rem[ecLen - 1] = mpwGfMul(poly[ecLen], f);
      }
      return rem;
    }
    function mpwBchFormat(mask) {
      var data = (1 << 3) | mask, rem = data;
      for (var i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >> 9) * 0x537);
      return ((data << 10) | rem) ^ 0x5412;
    }
    function mpwBchVersion(ver) {
      var rem = ver;
      for (var i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >> 11) * 0x1f25);
      return (ver << 12) | rem;
    }
    function mpwUtf8Bytes(str) {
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
    function mpwEncodeQrMatrix(text) {
      var rawBytes = mpwUtf8Bytes(text);
      var ver = 0, dataCap = 0;
      for (var v = 1; v <= 20; v++) {
        var info = MPW_QR_EC_L[v];
        var capBytes = info[1] * info[2] + info[3] * info[4];
        var ccBits = v < 10 ? 8 : 16;
        if (4 + ccBits + rawBytes.length * 8 <= capBytes * 8) { ver = v; dataCap = capBytes; break; }
      }
      if (!ver) { ver = 20; dataCap = MPW_QR_EC_L[20][1] * MPW_QR_EC_L[20][2] + MPW_QR_EC_L[20][3] * MPW_QR_EC_L[20][4]; rawBytes = rawBytes.subarray(0, dataCap - 4); }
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
      var ecInfo = MPW_QR_EC_L[ver], ecLen = ecInfo[0], blocks = [], ecs = [], off = 0;
      for (var g = 0; g < 2; g++) {
        var bCnt = g === 0 ? ecInfo[1] : ecInfo[3], bLen = g === 0 ? ecInfo[2] : ecInfo[4];
        for (var b = 0; b < bCnt; b++) {
          var blk = dataCw.subarray(off, off + bLen); off += bLen;
          blocks.push(blk); ecs.push(mpwRsEncode(blk, ecLen));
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
      var aligns = MPW_QR_ALIGN[ver];
      for (var ay = 0; ay < aligns.length; ay++) for (var ax = 0; ax < aligns.length; ax++) {
        if ((ax === 0 && ay === 0) || (ax === 0 && ay === aligns.length - 1) || (ax === aligns.length - 1 && ay === 0)) continue;
        for (var dy2 = -2; dy2 <= 2; dy2++) for (var dx2 = -2; dx2 <= 2; dx2++) setFn(aligns[ax] + dx2, aligns[ay] + dy2, Math.max(Math.abs(dx2), Math.abs(dy2)) !== 1);
      }
      for (var ti = 8; ti < size - 8; ti++) { setFn(ti, 6, (ti & 1) === 0); setFn(6, ti, (ti & 1) === 0); }
      for (var fi = 0; fi <= 8; fi++) { if (fi !== 6) { setFn(8, fi, false); setFn(fi, 8, false); } }
      for (var fi2 = 0; fi2 < 8; fi2++) { setFn(size - 1 - fi2, 8, false); setFn(8, size - 1 - fi2, false); }
      setFn(8, size - 8, true);
      if (ver >= 7) {
        var vBits = mpwBchVersion(ver);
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
        var fBits = mpwBchFormat(m);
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
    function buildMpwQrSvg(text, ariaLabel) {
      var NS = 'http://www.w3.org/2000/svg';
      var qr = mpwEncodeQrMatrix(text);
      var qz = 4;
      var total = qr.size + qz * 2;
      var svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '0 0 ' + total + ' ' + total);
      svg.setAttribute('role', 'img');
      svg.setAttribute('focusable', 'false');
      svg.setAttribute('aria-label', ariaLabel || 'Offline vector QR code for Guided Math Pathway');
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

    function sanitizeMathStd(raw) {
      return String(raw || '').replace(/[^A-Za-z0-9.\-_ ]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 48);
    }

    function mapMathStandardToTarget(rawCode) {
      var clean = sanitizeMathStd(rawCode);
      if (!clean) return null;
      var norm = clean.toUpperCase()
        .replace(/^CCSS\.(?:MATH\.(?:CONTENT\.)?)?/, '')
        .replace(/^STD:/, '')
        .replace(/_/g, '-')
        .trim();
      var step = 11;
      if (/^SAT[-.]?MATH|^SAT(?:\.|-|$)/.test(norm)) {
        step = 20;
      } else if (/^HSS(?:\.|-|$)|^HS[-.]S(?:\.|-|$)|^[678]\.SP(?:\.|-|$)/.test(norm)) {
        step = 19;
      } else if (/^HSG(?:\.|-|$)|^HS[-.]G(?:\.|-|$)|^[678]\.G(?:\.|-|$)/.test(norm)) {
        step = 18;
      } else if (/^HSA[-.]REI/.test(norm)) {
        if (/\.B\.4(?:\.|$)|REI[-.]B[-.]4/.test(norm)) step = 17;
        else if (/\.C(?:\.|$)|REI[-.]C/.test(norm)) step = 15;
        else step = 15;
      } else if (/^HSA[-.](?:SSE|APR)/.test(norm)) {
        step = 17;
      } else if (/^HSA(?:\.|-|$)/.test(norm)) {
        step = 15;
      } else if (/^HSN(?:\.|-|$)/.test(norm)) {
        step = 16;
      } else if (/^HSF(?:\.|-|$)|^[678]\.EE(?:\.|-|$)|^8\.F(?:\.|-|$)/.test(norm)) {
        step = 14;
      } else if (/^7\.RP(?:\.|-|$)/.test(norm)) {
        step = 13;
      } else if (/^6\.RP(?:\.|-|$)/.test(norm)) {
        step = 12;
      } else if (/^[678]\.NS(?:\.|-|$)/.test(norm)) {
        step = 11;
      } else if (/^K(?:\.|-|$)/.test(norm)) {
        step = 1;
      } else if (/^1(?:\.|-|$)/.test(norm)) {
        step = 2;
      } else if (/^2\.NBT/.test(norm)) {
        step = 4;
      } else if (/^2\.MD\.C\.7/.test(norm)) {
        step = 9;
      } else if (/^2(?:\.|-|$)/.test(norm)) {
        step = 3;
      } else if (/^3\.NBT/.test(norm)) {
        step = 4;
      } else if (/^3\.NF/.test(norm)) {
        step = 7;
      } else if (/^3\.MD|^3\.G/.test(norm)) {
        step = 9;
      } else if (/^3(?:\.|-|$)/.test(norm)) {
        step = 5;
      } else if (/^4\.NF\.A/.test(norm)) {
        step = 7;
      } else if (/^4\.NF/.test(norm)) {
        step = 8;
      } else if (/^4\.MD|^4\.G/.test(norm)) {
        step = 9;
      } else if (/^4\.NBT\.A/.test(norm)) {
        step = 4;
      } else if (/^4(?:\.|-|$)/.test(norm)) {
        step = 6;
      } else if (/^5\.NF/.test(norm)) {
        step = 8;
      } else if (/^5\.MD|^5\.G/.test(norm)) {
        step = 9;
      } else if (/^5\.NBT/.test(norm)) {
        step = 6;
      } else if (/^5(?:\.|-|$)/.test(norm)) {
        step = 10;
      }
      step = Math.max(1, Math.min(bank.MILESTONES.length, step));
      var ms = bank.getMilestone(step);
      var hsDom = step >= 11 && typeof bank.getHsRtiDomain === 'function' ? bank.getHsRtiDomain(step) : null;
      return {
        code: clean,
        step: step,
        domainId: hsDom ? hsDom.domainId : '',
        label: (hsDom && hsDom.shortLabel) || (ms && ms.name) || ('Step ' + step),
      };
    }

    function renderMpwReteachBanner() {
      var banner = $('mpw-reteach-banner');
      if (!banner) return;
      var target = state.reteachTarget;
      if (!target || !state.reteachStd) {
        banner.hidden = true;
        banner.removeAttribute('data-reteach-std');
        banner.removeAttribute('data-reteach-step');
        banner.removeAttribute('data-reteach-domain');
        return;
      }
      banner.hidden = false;
      banner.setAttribute('data-reteach-std', target.code);
      banner.setAttribute('data-reteach-step', String(target.step));
      if (target.domainId) banner.setAttribute('data-reteach-domain', target.domainId);
      else banner.removeAttribute('data-reteach-domain');
      if ($('mpw-reteach-title')) $('mpw-reteach-title').textContent = 'Reteach Mode: ' + target.code;
      if ($('mpw-reteach-detail')) {
        $('mpw-reteach-detail').textContent = 'Step ' + target.step + ' \u00b7 ' + target.label;
      }
    }

    function applyMathStandardFromCode(rawCode) {
      var target = mapMathStandardToTarget(rawCode);
      if (!target) return false;
      state.reteachStd = target.code;
      state.reteachTarget = target;
      profile.currentStep = target.step;
      for (var s = 1; s <= target.step; s += 1) {
        if (profile.milestones[s]) profile.milestones[s].unlocked = true;
      }
      renderMpwReteachBanner();
      if (target.step >= 11) {
        loadHsRtiProblem(target.domainId || target.step);
      } else {
        if (profile.hsRti) profile.hsRti.enabled = false;
        loadNextPractice({ step: target.step });
      }
      return true;
    }

    function checkMathStdHash() {
      var cur = parseHashParams((window.location && window.location.hash) || '');
      if (cur.std) {
        applyMathStandardFromCode(cur.std);
      }
    }

    function buildMpwAssignInfo() {
      var baseUrl = (typeof window !== 'undefined' && window.location && /^https?:/.test(window.location.protocol))
        ? (window.location.origin + window.location.pathname)
        : 'packets-math-pathway.html';
      var stepNow = state.activeStep || profile.currentStep || 1;
      var ms = bank.getMilestone(stepNow);
      var hsDom = stepNow >= 11 && typeof bank.getHsRtiDomain === 'function' ? bank.getHsRtiDomain(stepNow) : null;
      var frag = '#step=' + encodeURIComponent(String(stepNow)) + '&zen=1';
      if (hsDom) frag += '&hs=1&domain=' + encodeURIComponent(hsDom.domainId);
      if (state.reteachStd) frag += '&std=' + encodeURIComponent(state.reteachStd);
      var cfg = state.mailbox;
      if (cfg && cfg.mode === 'lite' && liteApi && typeof liteApi.buildStudentTurnInUrl === 'function') {
        var liteHref = liteApi.buildStudentTurnInUrl(baseUrl, { endpoint: cfg.endpoint, code: cfg.code, roomKey: cfg.roomKey });
        var mL = /#lite-turnin=([^&]+)/.exec(liteHref);
        if (mL) frag += '&lite-turnin=' + mL[1];
      }
      var url = baseUrl + frag;
      var stepTitle = (hsDom && hsDom.shortLabel) || (ms && ms.name) || ('Step ' + stepNow);
      var titleLabel = 'Guided Math Pathway \u2014 Step ' + stepNow + ' (' + stepTitle + ')' + (state.reteachStd ? (' \u00b7 ' + state.reteachStd) : '');
      var blurb = [
        titleLabel,
        '1. Open this link or scan the board QR code: ' + url,
        '2. Enter your class code name and complete the visual math or graphing problems.',
        '3. Use the 3-stage hints if needed and press Save or Turn in when finished (no account required).',
      ].join('\n');
      return { url: url, titleLabel: titleLabel, blurb: blurb };
    }

    function setMpwAssignFullscreen(on) {
      var modal = $('mpw-assign-modal');
      var btn = $('mpw-assign-fullscreen-qr');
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

    function openMpwAssignModal() {
      var modal = $('mpw-assign-modal');
      if (!modal) return;
      var info = buildMpwAssignInfo();
      var host = $('mpw-assign-qr-host');
      if (host) {
        clear(host);
        host.appendChild(buildMpwQrSvg(info.url, 'QR code for ' + info.titleLabel));
      }
      if ($('mpw-assign-qr-caption')) $('mpw-assign-qr-caption').textContent = info.titleLabel;
      if ($('mpw-assign-url-preview')) $('mpw-assign-url-preview').value = info.url;
      if ($('mpw-assign-blurb-preview')) $('mpw-assign-blurb-preview').value = info.blurb;
      if ($('mpw-assign-status')) $('mpw-assign-status').textContent = '';
      setMpwAssignFullscreen(false);
      modal.hidden = false;
      if ($('mpw-assign-close') && typeof $('mpw-assign-close').focus === 'function') {
        try { $('mpw-assign-close').focus(); } catch (_) {}
      }
    }

    function closeMpwAssignModal() {
      var modal = $('mpw-assign-modal');
      if (!modal || modal.hidden) return;
      setMpwAssignFullscreen(false);
      modal.hidden = true;
      if ($('mpw-assign-qr-btn') && typeof $('mpw-assign-qr-btn').focus === 'function') {
        try { $('mpw-assign-qr-btn').focus(); } catch (_) {}
      }
    }

    function copyMpwAssignText(text, okMsg) {
      if (navigator && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(text).then(function () {
          if ($('mpw-assign-status')) $('mpw-assign-status').textContent = okMsg;
        }, function () {
          if ($('mpw-assign-status')) $('mpw-assign-status').textContent = 'Ready to copy from the box above.';
        });
      } else if ($('mpw-assign-status')) {
        $('mpw-assign-status').textContent = okMsg + ' (Select and copy from the box above if clipboard is unavailable.)';
      }
    }

    function resetForNextStudent() {
      stopSpeech();
      if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') {
        try { window.speechSynthesis.cancel(); } catch (_) {}
      }
      var audioNodes = document.querySelectorAll ? document.querySelectorAll('audio') : [];
      for (var ai = 0; ai < audioNodes.length; ai++) {
        try { if (typeof audioNodes[ai].pause === 'function') audioNodes[ai].pause(); } catch (_) {}
      }
      closeMpwAssignModal();
      var keepStep = state.activeStep || profile.currentStep || 1;
      var wasHs = Boolean((profile.hsRti && profile.hsRti.enabled) || (state.activeItem && state.activeItem.activity === 'hs_rti_problem') || keepStep >= 11);
      var keepDomain = (profile.hsRti && profile.hsRti.activeDomainId) || (state.hsRti && state.hsRti.activeProblem && state.hsRti.activeProblem.domainId) || '';
      profilesHere = Object.create(null);
      state.kioskActiveCode = '';
      state.kioskScratchpads = Object.create(null);
      state.strategyWallOpen = false;
      state.placement = null;
      state.activeItem = null;
      state.branchState = null;
      profile = mathProfileFor('', true);
      profile.currentStep = keepStep;
      for (var s = 1; s <= keepStep; s += 1) {
        if (profile.milestones[s]) profile.milestones[s].unlocked = true;
      }
      resetMathView();
      setViewMode('student');
      if (state.zenMode) setZenMode(false);
      if ($('mpw-strategy-wall-drawer')) $('mpw-strategy-wall-drawer').hidden = true;
      if ($('mpw-open-strategy-wall')) $('mpw-open-strategy-wall').setAttribute('aria-expanded', 'false');
      if ($('mpw-toggle-scratchpad')) $('mpw-toggle-scratchpad').setAttribute('aria-expanded', 'false');
      if (wasHs) {
        loadHsRtiProblem(keepDomain || keepStep);
      } else {
        loadNextPractice({ step: keepStep });
      }
      var cleared = roster.length || window.AlloPathwayReturns.setFreshStart(true);
      var msg = cleared ? 'Screen cleared for the next student. Ready in Student Practice mode.'
        : 'Screen cleared, but refreshing may reopen saved work. Close this tab before sharing the device.';
      setFeedback(msg, cleared ? 'good' : 'warn');
      if ($('mpw-reset-status')) $('mpw-reset-status').textContent = msg;
    }

    if ($('mpw-next-student-btn')) $('mpw-next-student-btn').addEventListener('click', resetForNextStudent);
    if ($('mpw-reteach-dismiss')) {
      $('mpw-reteach-dismiss').addEventListener('click', function () {
        state.reteachStd = '';
        state.reteachTarget = null;
        renderMpwReteachBanner();
      });
    }
    if ($('mpw-assign-qr-btn')) $('mpw-assign-qr-btn').addEventListener('click', openMpwAssignModal);
    if ($('mpw-assign-close')) $('mpw-assign-close').addEventListener('click', closeMpwAssignModal);
    if ($('mpw-assign-modal')) {
      $('mpw-assign-modal').addEventListener('click', function (ev) {
        if (ev.target === $('mpw-assign-modal')) closeMpwAssignModal();
      });
    }
    if ($('mpw-assign-copy-link')) {
      $('mpw-assign-copy-link').addEventListener('click', function () {
        var info = buildMpwAssignInfo();
        copyMpwAssignText(info.url, 'Copied student practice link.');
      });
    }
    if ($('mpw-assign-fullscreen-qr')) {
      $('mpw-assign-fullscreen-qr').addEventListener('click', function () {
        var modal = $('mpw-assign-modal');
        setMpwAssignFullscreen(!(modal && modal.classList.contains('is-qr-fullscreen')));
      });
    }
    if ($('mpw-assign-copy-classroom')) {
      $('mpw-assign-copy-classroom').addEventListener('click', function () {
        var info = buildMpwAssignInfo();
        copyMpwAssignText(info.blurb, 'Copied Google Classroom assignment blurb.');
      });
    }
    window.addEventListener('hashchange', checkMathStdHash);

    if (hashParams['lite-turnin'] || hashParams.mb || hashParams.practice || hashParams.mailbox) {
      connectMailboxFromInput(rawHash);
    }
    renderRosterKiosk();
    setViewMode(state.viewMode);
    setZenMode(state.zenMode);
    if (hashParams.std) {
      applyMathStandardFromCode(hashParams.std);
    } else if (!roster.length && !profile.placement && (hashParams.step === 'place' || hashParams.placement === '1')) {
      startPlacement();
    } else if (hashParams.hs === '1' || (profile.hsRti && profile.hsRti.enabled && profile.currentStep >= 14)) {
      loadHsRtiProblem(hashParams.domain || (profile.currentStep >= 11 ? profile.currentStep : 'hs_linear_equations'));
    } else {
      loadNextPractice({ step: profile.currentStep });
    }
    if (hashParams.from === 'alloflow') {
      var bootMs = bank.getMilestone(profile.currentStep);
      setFeedback('Opened from your AlloFlow Math lesson — matched to Step ' + profile.currentStep + ' (' + (bootMs ? bootMs.name : 'Visual Math') + ').', 'good');
    }
    if (syncClient && syncClient.isConfigured() && typeof syncClient.getPendingOverrides === 'function') {
      var requestedProfile = profile;
      Promise.resolve(syncClient.getPendingOverrides(profile.learnerCode)).then(function (resp) {
        if (profile !== requestedProfile) return;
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
