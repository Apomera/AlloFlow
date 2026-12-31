// AlloFlow Guided Math Pathway — Browser Controller (packets-math-pathway.html).
// Pure DOM construction (zero innerHTML, zero inline handlers, zero AI).
// Embeds AlloPacketManipulatives.ADAPTERS live with automatic CRA scaffold fading:
//   Standard (labelMode='after') -> Guided Clue (labelMode='always') -> 30-second Visual Worked Model.
(function () {
  'use strict';

  var MAILBOX_ROOM_CODE_RE = /^[A-Z0-9]{4,8}$/;
  var MAILBOX_ROOM_KEY_RE = /^L1\.[0-9a-f]{64}$/i;
  var MAILBOX_PACK_ID_RE = /^PK-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  var MAILBOX_SECRET_RE = /^[A-Za-z0-9_-]{12,96}$/;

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
    var api = typeof window !== 'undefined' && window.AlloPacketMailboxLiteTurnIn;
    return api && api.validateEndpoint ? api.validateEndpoint(rawUrl) :
      { ok: false, error: 'Mailbox tools are unavailable. Save the results on this device.' };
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
      var code = String(parts[0] || '').replace(/[^\w .-]+/g, '').trim().slice(0, 40);
      var rawStep = String(parts[1] || '').trim().toLowerCase();
      var wantsPlacement = rawStep === 'place' || rawStep === 'placement' || rawStep === 'check';
      var step = wantsPlacement ? 1 : Math.max(1, Math.min(17, Math.round(Number(parts[1]) || 1)));
      if (code && !out.some(function (row) { return row.code.toLowerCase() === code.toLowerCase(); })) {
        var row = { code: code, step: step };
        if (wantsPlacement) row.place = true;
        out.push(row);
      }
    });
    return out;
  }

  function mathTextToSpeech(raw, lang) {
    var s = String(raw || '').replace(/\s+/g, ' ').trim();
    if (!s) return '';
    var langCode = String(lang || 'en').trim().toLowerCase().split(/[-_]/)[0] || 'en';
    var mr = (typeof window !== 'undefined' && window.AlloPacketMathRender) || null;
    var bi = (typeof window !== 'undefined' && window.AlloPacketStationBilingual) || null;
    if (mr && typeof mr.toSpokenMath === 'function') {
      try {
        var spoken = mr.toSpokenMath(s, langCode, bi);
        if (spoken) return spoken;
      } catch (_) {}
    }
    if (langCode !== 'en') return s;
    var DENOM_SING = { 2: 'half', 3: 'third', 4: 'fourth', 5: 'fifth', 6: 'sixth', 7: 'seventh', 8: 'eighth', 9: 'ninth', 10: 'tenth', 11: 'eleventh', 12: 'twelfth' };
    var DENOM_PLUR = { 2: 'halves', 3: 'thirds', 4: 'fourths', 5: 'fifths', 6: 'sixths', 7: 'sevenths', 8: 'eighths', 9: 'ninths', 10: 'tenths', 11: 'elevenths', 12: 'twelfths' };
    // Speak fractions naturally (avoid "February third" or "two slash three")
    s = s.replace(/\b(\d{1,2})\s*\/\s*(\d{1,2})\b/g, function (full, nStr, dStr) {
      var n = Number(nStr), d = Number(dStr);
      if (DENOM_SING[d]) return n + ' ' + (n === 1 ? DENOM_SING[d] : DENOM_PLUR[d]);
      return n + ' over ' + d;
    });
    // Speak negative signed numbers clearly (e.g. "-4 + 7" -> "negative 4 plus 7")
    s = s.replace(/(^|[\s(,=]|\b(?:at|to|from)\s+)[-−](\d+(?:\.\d+)?)/gi, '$1negative $2');
    // Separate algebra coefficients like 2x -> 2 x without splitting ordinals (3rd, 5th) or units (20m, 5cm)
    s = s.replace(/\b(\d+)([a-zA-Z])\b/g, function (full, num, ch) {
      if (ch === 'm' || ch === 'g' || ch === 'l' || ch === 'L' || ch === 's' || ch === 'h') return full;
      return num + ' ' + ch;
    });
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

  function escapeHtmlText(raw) {
    return String(raw == null ? '' : raw)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escapeCsvCell(raw) {
    var s = String(raw == null ? '' : raw).replace(/\r?\n/g, ' ');
    if (/^[\s\u00A0\uFEFF]*[=+\-@|\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }

  function focusEl(node) {
    if (node && typeof node.focus === 'function') {
      try { node.focus({ preventScroll: true }); } catch (_) {}
    }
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
          if (v && typeof v === 'object') {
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

  function init() {
    var bank = window.AlloMathPathwayBank;
    var engine = window.AlloMathPathway;
    var manips = window.AlloPacketManipulatives;
    var liteApi = window.AlloPacketMailboxLiteTurnIn;
    var syncApi = window.AlloDistrictSync;
    if (!bank || !engine || !manips) return;

    var rawHash = (window.location && window.location.hash) || '';
    var hashParams = parseHashParams(rawHash);
    function hasImportBackpackHash(raw) {
      return /(?:^#|&)import-backpack(?:=|&|$)/i.test(String(raw || ''));
    }
    var bootImportBackpack = hasImportBackpackHash(rawHash);
    var bootWideSpacing = hashParams.spacing === '1' || hashParams.spacing === 'true';
    var bootStrictUnitGates = hashParams.strictUnitGates === '1' || hashParams.strictUnitGates === 'true' || hashParams.strict === '1' || hashParams.strict === 'true';
    var bootClearAlerts = String(hashParams.clearAlert || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
    var bootBand = String(hashParams.band || '').trim().toLowerCase();
    if (bootBand !== 'k2' && bootBand !== 'g35' && bootBand !== 'g612') bootBand = 'k2';
    var stationEntry = (hashParams.kiosk || hashParams.roster) && window.AlloPathwayReturns ? window.AlloPathwayReturns.stationEntry(
      hashParams['lite-turnin'] || hashParams.mb || hashParams.practice || hashParams.mailbox || hashParams.hub) : null;
    var hasSensitiveHash = !!(hashParams.student || hashParams.learner || hashParams['lite-turnin'] || hashParams.mb || hashParams.practice || hashParams.mailbox || hashParams.hub || hashParams.hubMode || hashParams.syncMode || hashParams.token || hashParams.syncToken || hashParams.kiosk || hashParams.roster || hashParams.key || hashParams.roomKey || hashParams.secret || hashParams.packId || hashParams.url || hashParams.endpoint || hashParams.clearAlert);
    if (hasSensitiveHash) {
      try {
        if (window.history && typeof window.history.replaceState === 'function') {
          var keep = [];
          ['student', 'learner', 'step', 'zen', 'placement', 'band', 'kiosk', 'roster', 'from', 'builder', 'print', 'lang', 'untimed', 'autoread', 'slow', 'spacing', 'goal', 'strictUnitGates'].forEach(function (key) {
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
    var mailboxTabKey = 'alloflow-math-mailbox-tab/1';
    var tabSessionKey = 'alloflow-math-pathway-tab/1';
    var storageSlot = engine.STORAGE_KEY;
    var remembered = false;
    var restoredTabSession = false;
    var profilesHere = Object.create(null);
    var deliveries = new WeakMap();
    var homeLangSelectEl = $('mpw-home-lang');
    var homeLangBoxEl = homeLangSelectEl ? homeLangSelectEl.parentNode : null;
    var homeLangHomeParent = homeLangBoxEl ? homeLangBoxEl.parentNode : null;
    var homeLangNextSibling = homeLangBoxEl ? homeLangBoxEl.nextSibling : null;

    function normalizeLangCode(raw) {
      var code = String(raw || '').trim().toLowerCase().slice(0, 12);
      if (!code || code === 'en') return 'en';
      if (/^[a-z]{2,3}(?:-[a-z0-9]{2,4})?$/.test(code)) return code;
      return '';
    }

    function applyHashAccommodations(targetProfile) {
      if (!targetProfile) return;
      if (hashParams.untimed === '1' || hashParams.untimed === 'true') targetProfile.untimedMode = true;
      else if (hashParams.untimed === '0' || hashParams.untimed === 'false') targetProfile.untimedMode = false;
      if (hashParams.lang) {
        var normLang = normalizeLangCode(hashParams.lang);
        if (normLang) targetProfile.homeLanguage = normLang;
      }
      if (hashParams.autoread === '1' || hashParams.autoread === 'true') targetProfile.autoRead = true;
      else if (hashParams.autoread === '0' || hashParams.autoread === 'false') targetProfile.autoRead = false;
      if (hashParams.slow === '1' || hashParams.slow === 'true') targetProfile.calmPace = true;
      else if (hashParams.slow === '0' || hashParams.slow === 'false') targetProfile.calmPace = false;
      if (hashParams.goal && isFinite(Number(hashParams.goal))) {
        targetProfile.weeklyGoalMin = Math.max(15, Math.min(120, Math.round(Number(hashParams.goal))));
      }
      if (bootStrictUnitGates) targetProfile.strictUnitGates = true;
    }

    function applyClearAlertOverride(targetProfile, alertIds) {
      if (!targetProfile || !Array.isArray(alertIds) || !alertIds.length) return false;
      var cleared = false;
      alertIds.forEach(function (aid) {
        var cleanId = String(aid || '').trim();
        if (!cleanId) return;
        if (cleanId.toLowerCase() === 'all') {
          if (Array.isArray(targetProfile.needsTeacherQueue)) {
            targetProfile.needsTeacherQueue.forEach(function (a) {
              if (a && !a.resolved) {
                a.resolved = true;
                if (targetProfile.skillCycles && typeof targetProfile.skillCycles === 'object') {
                  targetProfile.skillCycles['s' + a.step] = 0;
                }
                cleared = true;
              }
            });
          }
          return;
        }
        if (typeof engine.resolveTeacherAlert === 'function') {
          if (engine.resolveTeacherAlert(targetProfile, cleanId)) cleared = true;
        } else if (Array.isArray(targetProfile.needsTeacherQueue)) {
          targetProfile.needsTeacherQueue.forEach(function (a) {
            if (a && !a.resolved && a.id === cleanId) {
              a.resolved = true;
              if (targetProfile.skillCycles && typeof targetProfile.skillCycles === 'object') {
                targetProfile.skillCycles['s' + a.step] = 0;
              }
              cleared = true;
            }
          });
        }
      });
      return cleared;
    }

    function extractImportedSessionsFromRaw(rawText) {
      var parsed = safeJsonParse(rawText);
      if (parsed && Array.isArray(parsed.importedSessionIds)) {
        return parsed.importedSessionIds.filter(function (s) { return typeof s === 'string' && s.length <= 200; }).slice(-200);
      }
      return [];
    }

    function mathProfileFor(code, fresh) {
      var restored = null;
      var restoredImportedIds = [];
      var fromDevice = false;
      storageSlot = engine.STORAGE_KEY;
      if (!fresh && !roster.length) {
        try {
          var storage = window.localStorage;
          var primary = storage.getItem(engine.STORAGE_KEY);
          var rawSlot = primary;
          var p = primary && engine.importBackpack(primary);
          if (code && ((p && p.learnerCode !== code) || storage.getItem(engine.STORAGE_KEY + '/' + code))) {
            storageSlot = engine.STORAGE_KEY + '/' + code;
            rawSlot = storage.getItem(storageSlot);
            p = engine.importBackpack(rawSlot);
          }
          if (p && (!code || code === p.learnerCode) &&
              (storageSlot !== engine.STORAGE_KEY || storage.getItem(rememberKey) === '1')) {
            restored = p;
            restoredImportedIds = extractImportedSessionsFromRaw(rawSlot);
            fromDevice = true;
          }
        } catch (_) {}
        if (!restored) {
          try {
            var tabRaw = window.sessionStorage && window.sessionStorage.getItem(tabSessionKey);
            var tabP = tabRaw && engine.importBackpack(tabRaw);
            if (tabP && (!code || code === tabP.learnerCode)) {
              restored = tabP;
              restoredImportedIds = extractImportedSessionsFromRaw(tabRaw);
              restoredTabSession = true;
            }
          } catch (_) {}
        }
      }
      if (restored && restoredImportedIds.length) {
        restored.importedSessionIds = restoredImportedIds;
      }
      remembered = fromDevice;
      return profilesHere[code] || restored || engine.createProfile({ learnerCode: code || 'MathExplorer1' });
    }

    var profile = mathProfileFor(roster.length ? '' : assigned);
    applyHashAccommodations(profile);
    var bootAlertCleared = applyClearAlertOverride(profile, bootClearAlerts);
    var kioskDefaults = Object.freeze({
      homeLanguage: profile.homeLanguage || 'en',
      untimedMode: Boolean(profile.untimedMode),
      strictUnitGates: Boolean(bootStrictUnitGates),
      weeklyGoalMin: Number(profile.weeklyGoalMin) || 45,
      calmPace: Boolean(profile.calmPace),
      autoRead: Boolean(profile.autoRead),
      naturalVoice: Boolean(profile.naturalVoice),
      wideSpacing: Boolean(bootWideSpacing),
    });
    if (hashParams.step && isFinite(Number(hashParams.step))) {
      var reqStep = Math.max(1, Math.min(bank.MILESTONES.length, Math.round(Number(hashParams.step))));
      profile.currentStep = reqStep;
      for (var us = 1; us <= reqStep; us += 1) {
        if (profile.milestones[us]) profile.milestones[us].unlocked = true;
      }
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
      try {
        var explicitHubMode = String(hashParams.hubMode || hashParams.syncMode || '').trim();
        var hubCfg = {
          endpointUrl: hashParams.hub,
          token: bootHubToken,
        };
        if (explicitHubMode === 'apps_script' || explicitHubMode === 'self_hosted') {
          hubCfg.mode = explicitHubMode;
        }
        syncClient.configure(hubCfg);
      } catch (_) {}
    }

    var explicitZen = hashParams.zen === '1' ? true : (hashParams.zen === '0' ? false : null);
    var defaultZen = !!(assigned || roster.length || hashParams['lite-turnin'] || hashParams.mb || hashParams.practice || hashParams.mailbox);
    var bootZenMode = explicitZen !== null ? explicitZen : defaultZen;
    var shouldShowWelcomeGate = Boolean(
      bootZenMode
      && hashParams.zen === '1'
      && !assigned
      && !roster.length
      && !hashParams.step
      && hashParams.placement !== '1'
      && !remembered
      && !restoredTabSession
      && !(profile.attemptHistory && profile.attemptHistory.length)
      && !hashParams.builder
      && !hashParams.print
      && !bootImportBackpack
      && hashParams.from !== 'alloflow'
    );

    var state = {
      mode: 'practice', // 'practice' | 'placement' | 'warmup' | 'capstone'
      welcomeGate: shouldShowWelcomeGate,
      welcomeChooseOpen: false,
      welcomeBandKey: bootBand,
      welcomeBandStart: bootBand === 'g612' ? 11 : (bootBand === 'g35' ? 5 : 1),
      zenFinishOpen: false,
      zenFinishStatus: '',
      sessionStartSeq: Number(profile.returnSequence) || 0,
      sessionStartActiveSec: Number(profile.activeSeconds) || 0,
      sessionStreak: 0,
      progressDrawerOpen: false,
      progressDrawerOpener: null,
      drawerCertStep: null,
      audioPlaying: false,
      placement: null,
      warmup: null,
      capstone: null,
      kioskRoster: roster,
      kioskDefaults: kioskDefaults,
      kioskProfiles: Object.create(null),
      kioskScratchpads: Object.create(null),
      kioskActiveCode: '',
      kioskRestoredCount: 0,
      kioskRestoreStatus: '',
      kioskSearch: '',
      kioskWaitingOnly: false,
      freshPoolByStep: Object.create(null),
      freshItemsByStep: Object.create(null),
      strategyWallOpen: false,
      strategyWallOpener: null,
      strategyWallHighlightId: '',
      strategyWallFromProblem: false,
      strategyWallFilter: 'all',
      hadUserGesture: false,
      activeStep: profile.currentStep,
      activeItem: null,
      branchState: null,
      mathLessonStep: 0,
      lastMisconception: null,
      supportsUsed: [],
      zenMode: bootZenMode,
      wideSpacing: bootWideSpacing,
      autoRead: Boolean(profile.autoRead),
      naturalVoice: Boolean(profile.naturalVoice),
      quietChimes: false,
      celebration: null,
      lastActivityTs: Date.now(),
      mailbox: null,
      rememberDevice: remembered,
    };

    function resetSessionBaseline() {
      state.sessionStartSeq = Number(profile && profile.returnSequence) || 0;
      state.sessionStartActiveSec = Number(profile && profile.activeSeconds) || 0;
      state.zenFinishStatus = '';
    }

    if ($('mpw-unit-progress') && window.matchMedia && window.matchMedia('(max-width: 44rem)').matches) $('mpw-unit-progress').open = false;
    // Reopening the same profile still starts a new visit to the station.
    var learnerView = 0;
    function resetMathView() {
      learnerView++;
      ['mpw-download-window', 'mpw-export-csv', 'mpw-hs-export-results-csv'].forEach(function (id) {
        if ($(id)) $(id).disabled = false;
      });
      if ($('mpw-zen-tools')) $('mpw-zen-tools').open = false;
      if ($('mpw-teacher-exit-fold')) $('mpw-teacher-exit-fold').open = false;
      if ($('mpw-erase-confirm')) $('mpw-erase-confirm').hidden = true;
      if ($('mpw-unit-progress')) $('mpw-unit-progress').open = !(window.matchMedia && window.matchMedia('(max-width: 44rem)').matches);
      stopSpeech();
      closeDrawers();
      resetSessionBaseline();
      state.sessionStreak = 0;
      state.mathLessonStep = 0;
      state.lastMisconception = null;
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
      state.freshItemsByStep = Object.create(null);
      state.freshPoolByStep = Object.create(null);
      state.supportsUsed = [];
      state.lastActivityTs = Date.now();
      if ($('mpw-learner-code')) $('mpw-learner-code').value = profile.learnerCode;
      if ($('mpw-remember-device')) $('mpw-remember-device').checked = state.rememberDevice;
      if ($('mpw-erase-device')) $('mpw-erase-device').disabled = !state.rememberDevice;
      if ($('mpw-scratchpad-input')) $('mpw-scratchpad-input').value = '';
      if ($('mpw-scratchpad-box')) $('mpw-scratchpad-box').hidden = true;
      ['mpw-mailbox-status', 'mpw-import-status', 'mpw-export-status'].forEach(function (id) {
        if ($(id)) $(id).textContent = '';
      });
      setFeedback('', '');
    }

    function markActive() {
      state.lastActivityTs = Date.now();
      state.hadUserGesture = true;
    }

    function getKioskSessionKey() {
      if (!state.kioskRoster || !state.kioskRoster.length) return '';
      var sig = state.kioskRoster.map(function (r) {
        return String(r.code || '').toLowerCase() + ':' + (r.place ? 'place' : r.step);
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
              if ((Array.isArray(p.attemptHistory) && p.attemptHistory.length > 0) || Number(p.activeSeconds || 0) > 0 || (p.capstones && Object.keys(p.capstones).length > 0) || Boolean(p.placement)) {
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
      state.kioskRestoreStatus = '';
      state.kioskSearch = '';
      state.kioskWaitingOnly = false;
      if ($('mpw-scratchpad-input')) $('mpw-scratchpad-input').value = '';
      setFeedback('Cleared this tab\'s station session. Ready for a new group.', '');
      renderRosterKiosk();
    }

    restoreKioskSession();

    function persistIfEnabled() {
      saveKioskSession();
      if (!roster.length) {
        try {
          if (window.sessionStorage) {
            window.sessionStorage.setItem(tabSessionKey, engine.exportBackpack(profile, true));
          }
        } catch (_) {}
      }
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
        if (window.sessionStorage) window.sessionStorage.removeItem(tabSessionKey);
      } catch (_) { setFeedback('Could not erase this saved learner.', 'warn'); return false; }
      state.rememberDevice = false;
      if ($('mpw-remember-device')) $('mpw-remember-device').checked = false;
      if ($('mpw-erase-device')) $('mpw-erase-device').disabled = true;
      if ($('mpw-erase-confirm')) $('mpw-erase-confirm').hidden = true;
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

    var activeSpeakingStrategyCardId = '';

    function setSpeakingStrategyCard(cardId) {
      activeSpeakingStrategyCardId = cardId ? String(cardId) : '';
      var swDrawer = $('mpw-strategy-wall-drawer');
      if (!swDrawer || typeof swDrawer.querySelectorAll !== 'function') return;
      swDrawer.querySelectorAll('.mpw-strategy-card').forEach(function (node) {
        var match = Boolean(activeSpeakingStrategyCardId && node.getAttribute('data-strategy-card') === activeSpeakingStrategyCardId);
        node.classList.toggle('is-speaking', match);
      });
    }

    function setAudioPlayingUi(playing) {
      state.audioPlaying = Boolean(playing);
      var stopBtn = $('mpw-zen-stop-audio');
      if (stopBtn) stopBtn.hidden = !state.audioPlaying;
      if (!state.audioPlaying) setSpeakingStrategyCard('');
    }

    var speech = window.AlloPathwaySpeech && window.AlloPathwaySpeech.create('mpw', {
      stop: stopSpeech,
      preview: function () { speakText('Three plus two is five.', 'en'); },
      getLang: function () { return (profile && profile.homeLanguage) || 'en'; },
      onStateChange: setAudioPlayingUi,
      useHeart: function () { return state.naturalVoice; },
      setHeart: function (on) {
        state.naturalVoice = profile.naturalVoice = on;
        persistIfEnabled();
      },
    });

    function setSpeechStatus(msg) {
      if (speech && typeof speech.notice === 'function') {
        speech.notice(msg || '');
      } else if ($('mpw-speech-status')) {
        $('mpw-speech-status').textContent = msg || '';
        $('mpw-speech-status').hidden = !msg;
      }
    }

    var manipAudioEl = null;
    var manipReadAloudPromise = null;
    var speechTicket = 0;

    function stopActiveAudioHandles() {
      if (manipAudioEl) {
        try { manipAudioEl.pause(); } catch (_) {}
        manipAudioEl = null;
      }
      if (speech) {
        speech.cancel();
      } else {
        try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (_) {}
        try {
          var ft = window._kokoroFastTTS || window.AlloKokoroFastTTS;
          if (ft && typeof ft.stop === 'function') ft.stop();
        } catch (_) {}
      }
    }

    function stopSpeech() {
      speechTicket += 1;
      stopActiveAudioHandles();
      setAudioPlayingUi(false);
    }

    function ensureManipReadAloud() {
      var hasClips = function () {
        return !!(window.AlloPacketReadAloudClips && window.AlloPacketReadAloudClips.manipulatives);
      };
      if (hasClips()) return Promise.resolve(true);
      if (typeof navigator !== 'undefined' && /jsdom/i.test(String(navigator.userAgent || ''))) {
        return Promise.resolve(false);
      }
      if (manipReadAloudPromise) return manipReadAloudPromise;
      manipReadAloudPromise = new Promise(function (resolve) {
        var settled = false;
        var timer = 0;
        var sc = null;
        var finish = function () {
          if (settled) return;
          settled = true;
          if (timer) { try { window.clearTimeout(timer); } catch (_) {} timer = 0; }
          var ok = hasClips();
          if (!ok) {
            manipReadAloudPromise = null;
            try { if (sc && sc.parentNode) sc.parentNode.removeChild(sc); } catch (_) {}
          }
          resolve(ok);
        };
        try {
          var existing = document.querySelector && document.querySelector('script[data-allo-ra-manip="1"]');
          if (existing) {
            sc = existing;
            existing.addEventListener('load', finish);
            existing.addEventListener('error', finish);
            timer = window.setTimeout(finish, 4000);
            return;
          }
          sc = document.createElement('script');
          sc.setAttribute('src', 'packets_read_aloud_manipulatives.js');
          sc.async = true;
          sc.setAttribute('data-allo-ra-manip', '1');
          sc.onload = finish;
          sc.onerror = finish;
          (document.head || document.documentElement || document.body).appendChild(sc);
          timer = window.setTimeout(finish, 12000);
        } catch (_) {
          if (timer) { try { window.clearTimeout(timer); } catch (_) {} timer = 0; }
          manipReadAloudPromise = null;
          resolve(false);
        }
      });
      return manipReadAloudPromise;
    }

    function lookupManipReadAloudClip(rawText) {
      var pack = window.AlloPacketReadAloudClips && window.AlloPacketReadAloudClips.manipulatives;
      if (!pack || typeof pack !== 'object') return '';
      var map = pack.clips || pack.audio || null;
      if (!map || typeof map !== 'object') return '';
      var raw = String(rawText || '').replace(/\s+/g, ' ').trim();
      if (!raw) return '';
      var stripped = raw.replace(/[.?!]+$/, '').trim();
      var candidates = [raw, stripped];
      for (var i = 0; i < candidates.length; i++) {
        var k = candidates[i];
        if (k && Object.prototype.hasOwnProperty.call(map, k)) {
          var uri = map[k];
          if (typeof uri === 'string' && uri.indexOf('data:audio/') === 0) return uri;
        }
      }
      return '';
    }

    function speakViaDeviceOrHeart(clean, lang, activeTicket) {
      if (activeTicket != null && activeTicket !== speechTicket) return false;
      var rate = profile.calmPace ? 0.85 : 0.94;
      if (speech) return !!speech.speak(clean, rate, null, null, lang);
      stopActiveAudioHandles();
      try {
        if (window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
          var voice = pickLocalFallbackVoice(lang);
          if (!voice) {
            var isEnReq = !lang || String(lang).toLowerCase().indexOf('en') === 0;
            setSpeechStatus(isEnReq
              ? 'Speech is unavailable — no local English voice is installed on this device.'
              : 'Speech is unavailable — no local on-device voice is installed for this language.');
            setAudioPlayingUi(false);
            return false;
          }
          var u = new window.SpeechSynthesisUtterance(clean);
          u.voice = voice;
          u.lang = voice.lang || 'en-US';
          u.rate = rate;
          u.onstart = function () {
            if (activeTicket != null && activeTicket !== speechTicket) return;
            setSpeechStatus('');
            setAudioPlayingUi(true);
          };
          u.onend = function () {
            if (activeTicket != null && activeTicket !== speechTicket) return;
            setAudioPlayingUi(false);
          };
          u.onerror = function () {
            if (activeTicket != null && activeTicket !== speechTicket) return;
            setAudioPlayingUi(false);
          };
          setAudioPlayingUi(true);
          window.speechSynthesis.speak(u);
          return true;
        }
      } catch (_) {}
      setAudioPlayingUi(false);
      return false;
    }

    function pickLocalFallbackVoice(langPrefix) {
      if (!window.speechSynthesis || typeof window.speechSynthesis.getVoices !== 'function') return null;
      var voices = [];
      try { voices = window.speechSynthesis.getVoices() || []; } catch (_) { return null; }
      var local = voices.filter(function (v) { return v && v.localService === true; });
      if (!local.length) return null;
      var target = String(langPrefix || 'en').toLowerCase().split(/[-_]/)[0].replace(/[^a-z]/g, '') || 'en';
      var re = new RegExp('^' + target + '(?:[-_]|$)', 'i');
      for (var i = 0; i < local.length; i++) {
        if (re.test(String(local[i].lang || ''))) return local[i];
      }
      return null;
    }

    function speakText(text, langOverride) {
      var lang = (typeof langOverride === 'string' && langOverride.trim())
        ? (normalizeLangCode(langOverride) || 'en')
        : 'en';
      var isEn = lang === 'en' || String(lang).toLowerCase().indexOf('en-') === 0;
      var clean = mathTextToSpeech(text, lang);
      if (!clean) return false;
      stopSpeech();
      var ticket = ++speechTicket;
      if (isEn && typeof window.Audio === 'function') {
        var playClipOrFallback = function () {
          if (ticket !== speechTicket) return false;
          var clipUri = lookupManipReadAloudClip(text);
          if (!clipUri) return speakViaDeviceOrHeart(clean, lang, ticket);
          stopActiveAudioHandles();
          var fellBack = false;
          try {
            var a = new window.Audio(clipUri);
            a.playbackRate = profile.calmPace ? 0.85 : 1.0;
            manipAudioEl = a;
            a.onplaying = function () {
              if (ticket !== speechTicket) return;
              setSpeechStatus('');
              setAudioPlayingUi(true);
            };
            a.onended = function () {
              if (ticket !== speechTicket) return;
              if (manipAudioEl === a) manipAudioEl = null;
              setAudioPlayingUi(false);
            };
            a.onerror = function () {
              if (ticket !== speechTicket) return;
              if (manipAudioEl === a) manipAudioEl = null;
              setAudioPlayingUi(false);
              if (!fellBack) {
                fellBack = true;
                speakViaDeviceOrHeart(clean, lang, ticket);
              }
            };
            setAudioPlayingUi(true);
            var p = a.play();
            if (p && typeof p.catch === 'function') {
              p.catch(function (err) {
                if (ticket !== speechTicket) return;
                if (manipAudioEl === a) manipAudioEl = null;
                setAudioPlayingUi(false);
                if (err && err.name === 'NotAllowedError') {
                  fellBack = true;
                  setSpeechStatus('Tap Listen to start audio.');
                  return;
                }
                if (!fellBack) {
                  fellBack = true;
                  speakViaDeviceOrHeart(clean, lang, ticket);
                }
              });
            }
            return true;
          } catch (_) {
            if (ticket !== speechTicket) return false;
            manipAudioEl = null;
            return speakViaDeviceOrHeart(clean, lang, ticket);
          }
        };
        if (window.AlloPacketReadAloudClips && window.AlloPacketReadAloudClips.manipulatives) {
          return playClipOrFallback();
        }
        var isJsdom = typeof navigator !== 'undefined' && /jsdom/i.test(String(navigator.userAgent || ''));
        if (isJsdom || state.naturalVoice) {
          return speakViaDeviceOrHeart(clean, lang, ticket);
        }
        ensureManipReadAloud().then(function () {
          if (ticket !== speechTicket) return;
          playClipOrFallback();
        });
        return true;
      }
      return speakViaDeviceOrHeart(clean, lang, ticket);
    }

    function setFeedback(msg, tone) {
      var box = $('mpw-feedback');
      if (!box) return;
      if (!msg) { box.hidden = true; box.textContent = ''; box.className = 'pw-feedback'; return; }
      box.hidden = false;
      box.textContent = msg;
      box.className = 'pw-feedback' + (tone ? (' is-' + tone) : '');
    }

    var srLiveTimer = null;
    function announceSrLive(msg) {
      var node = $('mpw-sr-live');
      var txt = String(msg || '').trim();
      if (!node || !txt) return;
      if (srLiveTimer) {
        clearTimeout(srLiveTimer);
        srLiveTimer = null;
      }
      node.textContent = '';
      srLiveTimer = setTimeout(function () {
        srLiveTimer = null;
        if (node) node.textContent = txt;
      }, 20);
    }

    function getLocalTodayKey() {
      var d = new Date();
      var pad = function (v) { return v < 10 ? '0' + v : String(v); };
      return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    }

    function getTodayActiveSeconds(prof) {
      var p = prof || profile;
      if (!p || !p.weeklyLog || typeof p.weeklyLog !== 'object') return 0;
      var raw = Number(p.weeklyLog[getLocalTodayKey()]);
      return Number.isFinite(raw) && raw > 0 ? raw : 0;
    }

    function getDailyGoalMinutes(prof) {
      var p = prof || profile;
      return Math.max(10, Math.round(((p && Number(p.weeklyGoalMin)) || 45) / 4));
    }

    function getMomentumLabel(todayMin, dailyGoalMin, streak) {
      if (todayMin >= dailyGoalMin) return "Today's goal reached!";
      if (streak >= 8) return streak + ' in a row';
      if (streak >= 5) return '5 in a row';
      if (streak >= 3) return '3 in a row';
      return '';
    }

    function isUpperBand() {
      return (Number(profile && profile.currentStep) || 1) >= 11;
    }

    function renderZenGoalPill() {
      var pillBtn = $('mpw-zen-goal-pill');
      if (!pillBtn) return;
      var todaySec = getTodayActiveSeconds(profile);
      var todayMin = Math.round(todaySec / 60);
      var dailyGoal = getDailyGoalMinutes(profile);
      var todayPct = Math.max(0, Math.min(100, Math.round((todaySec / (dailyGoal * 60)) * 100)));
      var goalMet = todayMin >= dailyGoal;
      pillBtn.classList.toggle('is-goal-met', goalMet);
      pillBtn.setAttribute('aria-expanded', state.progressDrawerOpen ? 'true' : 'false');
      pillBtn.setAttribute(
        'aria-label',
        'Today ' + todayMin + ' of ' + dailyGoal + ' minutes (' + todayPct + '%). Open '
          + (isUpperBand() ? 'My Math Progress and Milestones.' : 'My Math Trail and Badges.')
      );

      var ringHost = $('mpw-zen-goal-ring');
      if (ringHost && typeof document.createElementNS === 'function') {
        clear(ringHost);
        var ns = 'http://www.w3.org/2000/svg';
        var svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('width', '24');
        svg.setAttribute('height', '24');
        svg.setAttribute('class', 'pw-mini-ring-svg');
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('focusable', 'false');
        var r = 9;
        var circ = Math.round(2 * Math.PI * r * 100) / 100;
        var offset = Math.round(circ * (1 - todayPct / 100) * 100) / 100;
        var bg = document.createElementNS(ns, 'circle');
        bg.setAttribute('cx', '12');
        bg.setAttribute('cy', '12');
        bg.setAttribute('r', String(r));
        bg.setAttribute('fill', 'none');
        bg.setAttribute('stroke-width', '3');
        bg.setAttribute('class', 'pw-mini-ring-bg');
        svg.appendChild(bg);
        var fg = document.createElementNS(ns, 'circle');
        fg.setAttribute('cx', '12');
        fg.setAttribute('cy', '12');
        fg.setAttribute('r', String(r));
        fg.setAttribute('fill', 'none');
        fg.setAttribute('stroke-width', '3');
        fg.setAttribute('stroke-linecap', 'round');
        fg.setAttribute('stroke-dasharray', String(circ));
        fg.setAttribute('stroke-dashoffset', String(offset));
        fg.setAttribute('transform', 'rotate(-90 12 12)');
        fg.setAttribute('class', 'pw-mini-ring-fg');
        svg.appendChild(fg);
        ringHost.appendChild(svg);
      }

      var lbl = $('mpw-zen-goal-label');
      if (lbl) lbl.textContent = 'Today ' + todayMin + '/' + dailyGoal + 'm';

      var mom = $('mpw-zen-momentum');
      if (mom) {
        var momText = getMomentumLabel(todayMin, dailyGoal, Number(state.sessionStreak) || 0);
        mom.textContent = momText;
        mom.hidden = !momText;
      }
    }

    function updateUsageStrip() {
      var mins = engine.getWeeklyActiveMinutes(profile);
      var goal = profile.weeklyGoalMin || 45;
      if ($('mpw-usage-text')) {
        $('mpw-usage-text').textContent = 'Weekly active math time: ' + mins + ' of ' + goal + ' min (pauses automatically when idle)';
      }
      if ($('mpw-zen-meta')) {
        var ms = bank.getMilestone(state.activeStep || profile.currentStep);
        var stInfo = profile.milestones[ms.step] || { completedIds: [] };
        var lit = Math.min(ms.items.length, (stInfo.independentIds || []).length);
        var tot = (ms.items || []).length || 3;
        var unitWord = ms.step >= 11 ? 'milestones' : 'lanterns';
        $('mpw-zen-meta').textContent = profile.learnerCode + ' · Step ' + ms.step + ' · ' + lit + '/' + tot + ' ' + unitWord + ' · ' + mins + '/' + goal + ' min';
      }
      if ($('mpw-zen-progress')) {
        $('mpw-zen-progress').textContent = isUpperBand() ? 'My Progress & Milestones' : 'My Trail & Badges';
      }
      renderZenGoalPill();
      ['mpw-open-warmup', 'mpw-zen-warmup'].forEach(function (wId) {
        if ($(wId)) {
          $(wId).hidden = !!profile.untimedMode;
          $(wId).disabled = !!profile.untimedMode;
        }
      });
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

    function glossaryTopicForActivity(actId) {
      var a = String(actId || '').toLowerCase();
      if (a === 'manip_base_ten') return 'place_value';
      if (a === 'manip_number_line') return 'number_line';
      if (a === 'manip_area_model') return 'area_model';
      if (a === 'manip_fraction_bars') return 'fractions';
      if (a === 'manip_clock') return 'time';
      if (a === 'manip_balance_scale') return 'balance';
      return 'math_facts';
    }

    function renderBilingualNote() {
      var note = $('mpw-bilingual-note');
      var bi = window.AlloPacketStationBilingual;
      if (!note) return;
      var lang = String(profile.homeLanguage || 'en').trim().toLowerCase().split(/[-_]/)[0] || 'en';
      clear(note);
      if (lang === 'en' || !bi) {
        note.hidden = true;
        note.removeAttribute('dir');
        note.removeAttribute('lang');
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
      var gloss = null;
      var topicKey = glossaryTopicForActivity(actId);
      try {
        if (typeof bi.getMathGlossary === 'function') gloss = bi.getMathGlossary(topicKey, lang);
        else if (typeof bi.getMathTerms === 'function') gloss = bi.getMathTerms(topicKey, lang);
      } catch (_) { gloss = null; }
      var terms = Array.isArray(gloss) ? gloss : (gloss && Array.isArray(gloss.terms) ? gloss.terms : []);
      if (!dirText && !terms.length) {
        note.hidden = true;
        note.removeAttribute('dir');
        note.removeAttribute('lang');
        return;
      }
      var langMeta = bi.LANGUAGES && bi.LANGUAGES[lang];
      var isRtl = Boolean((gloss && (gloss.dir === 'rtl' || gloss.rtl)) || (langMeta && (langMeta.dir === 'rtl' || langMeta.rtl)) || /^(?:ar|fa|ps|ur)$/.test(lang));
      note.setAttribute('dir', isRtl ? 'rtl' : 'ltr');
      note.setAttribute('lang', lang);
      if (dirText) {
        var dirRow = el('div', 'mpw-bilingual-dir-row');
        dirRow.appendChild(el('p', 'pw-bilingual-dir', dirText));
        var listenDirBtn = el('button', 'pw-btn pw-btn-quiet mpw-bilingual-listen', 'Listen (Directions)');
        listenDirBtn.type = 'button';
        listenDirBtn.setAttribute('dir', 'ltr');
        listenDirBtn.setAttribute('lang', 'en');
        listenDirBtn.setAttribute('data-mpw-listen-directions', lang);
        listenDirBtn.setAttribute('aria-label', 'Listen to directions in ' + ((langMeta && langMeta.name) || lang));
        listenDirBtn.addEventListener('click', function () {
          markActive();
          speakText(dirText, lang);
        });
        dirRow.appendChild(listenDirBtn);
        note.appendChild(dirRow);
      }
      if (terms.length) {
        var gWrap = el('p', 'pw-bilingual-gloss');
        gWrap.appendChild(el('strong', '', (gloss && gloss.heading) ? String(gloss.heading) + ' ' : 'Key math words: '));
        terms.slice(0, 6).forEach(function (t, idx) {
          var en = typeof t === 'string' ? t : (t.en || t.term || t.word || '');
          var tr = typeof t === 'string' ? '' : (t.tr || t.translation || t.text || t.value || '');
          if (!en && !tr) return;
          if (idx > 0) gWrap.appendChild(document.createTextNode(' · '));
          gWrap.appendChild(el('span', 'studio-gloss-item', tr ? (en + ' = ' + tr) : en));
        });
        note.appendChild(gWrap);
      }
      note.hidden = false;
    }

    var STRATEGY_CARD_BY_STEP_NUM = {
      1: 'strat-number-line',
      2: 'strat-place-value',
      3: 'strat-number-line',
      4: 'strat-place-value',
      5: 'strat-area-model',
      6: 'strat-area-model',
      7: 'strat-fractions',
      8: 'strat-fractions',
      9: 'strat-clock',
      10: 'strat-balance',
      11: 'strat-number-line',
      12: 'strat-area-model',
      13: 'strat-balance',
      14: 'strat-ratios',
      15: 'strat-slope',
      16: 'strat-geometry',
      17: 'strat-data-stats',
    };

    var STRATEGY_CARD_BY_ACTIVITY = {
      manip_base_ten: 'strat-place-value',
      manip_number_line: 'strat-number-line',
      manip_area_model: 'strat-area-model',
      manip_fraction_bars: 'strat-fractions',
      manip_clock: 'strat-clock',
      manip_balance_scale: 'strat-balance',
    };

    function resolveStrategyCardForItem(item, step) {
      var cards = Array.isArray(bank.STRATEGY_CARDS) ? bank.STRATEGY_CARDS : [];
      if (!cards.length) return null;
      function byId(id) {
        if (!id) return null;
        for (var i = 0; i < cards.length; i += 1) {
          if (cards[i] && cards[i].id === id) return cards[i];
        }
        return null;
      }
      var s = Number(step) || (item && Number(item.step)) || Number(state.activeStep) || Number(profile && profile.currentStep) || 1;
      if (s >= 14 && s <= 17 && STRATEGY_CARD_BY_STEP_NUM[s]) {
        var secCard = byId(STRATEGY_CARD_BY_STEP_NUM[s]);
        if (secCard) return secCard;
      }
      var act = item && typeof item.activity === 'string' ? item.activity.trim() : '';
      if (act && Object.prototype.hasOwnProperty.call(STRATEGY_CARD_BY_ACTIVITY, act)) {
        var actCard = byId(STRATEGY_CARD_BY_ACTIVITY[act]);
        if (actCard) return actCard;
      }
      if (STRATEGY_CARD_BY_STEP_NUM[s]) {
        var stepCard = byId(STRATEGY_CARD_BY_STEP_NUM[s]);
        if (stepCard) return stepCard;
      }
      var msDef = bank.getMilestone ? bank.getMilestone(s) : null;
      if (msDef && msDef.strand) {
        for (var j = 0; j < cards.length; j += 1) {
          if (cards[j] && cards[j].strand === msDef.strand) return cards[j];
        }
      }
      return cards[0] || null;
    }

    function syncStrategyWallExpanded() {
      var val = state.strategyWallOpen ? 'true' : 'false';
      if ($('mpw-open-strategy-wall')) $('mpw-open-strategy-wall').setAttribute('aria-expanded', val);
      if ($('mpw-zen-strategy')) $('mpw-zen-strategy').setAttribute('aria-expanded', val);
    }

    function closeDrawers(exceptId) {
      if (exceptId !== 'strategy') {
        state.strategyWallOpen = false;
        state.strategyWallHighlightId = '';
        state.strategyWallFromProblem = false;
        syncStrategyWallExpanded();
        var swDrawer = $('mpw-strategy-wall-drawer');
        if (swDrawer) {
          clear(swDrawer);
          swDrawer.hidden = true;
        }
      }
      if (exceptId !== 'progress') {
        state.progressDrawerOpen = false;
        state.drawerCertStep = null;
        if ($('mpw-zen-progress')) $('mpw-zen-progress').setAttribute('aria-expanded', 'false');
        if ($('mpw-zen-goal-pill')) $('mpw-zen-goal-pill').setAttribute('aria-expanded', 'false');
        var prDrawer = $('mpw-progress-drawer');
        if (prDrawer) {
          clear(prDrawer);
          prDrawer.hidden = true;
        }
      }
      if (exceptId !== 'builder') {
        var sbSheet = $('mpw-builder-sheet');
        if (sbSheet) {
          clear(sbSheet);
          sbSheet.hidden = true;
        }
      }
      if (exceptId !== 'finish') {
        state.zenFinishOpen = false;
        state.zenFinishStatus = '';
        if ($('mpw-zen-save')) $('mpw-zen-save').setAttribute('aria-expanded', 'false');
        var fnPanel = $('mpw-zen-finish-panel');
        if (fnPanel) {
          clear(fnPanel);
          fnPanel.hidden = true;
        }
      }
    }

    var STRATEGY_WORKED_EXAMPLES = {
      'strat-place-value': 'Example: 1 ten + 14 ones → trade 10 ones for 1 ten → 2 tens + 4 ones = 24',
      'strat-number-line': 'Example: 18 + 15 → hop +2 to 20, +10 to 30, +3 to 33',
      'strat-area-model': 'Example: 16 × 4 = (10 × 4) + (6 × 4) = 40 + 24 = 64',
      'strat-fractions': 'Example: 1/3 = (1 × 2)/(3 × 2) = 2/6 (same shaded length)',
      'strat-clock': 'Example: 1:40 + 35 min → +20 min to 2:00, +15 min → 2:15',
      'strat-balance': 'Example: 2x + 5 = 13 → subtract 5 (2x = 8) → divide by 2 (x = 4)',
      'strat-ratios': 'Example: 4 miles : 2 hours → unit rate 2 mi/hr → 5 hours = 10 miles',
      'strat-slope': 'Formula: m = rise ÷ run = (y₂ − y₁) ÷ (x₂ − x₁) · e.g., rise 8, run 4 → m = 2',
      'strat-geometry': 'Formulas: Area = l × w (cm²) · Perimeter = sum of sides (cm) · Volume = B × h (cm³)',
      'strat-data-stats': 'Formulas: Mean = sum ÷ count · Range = max − min · IQR = Q3 − Q1',
    };

    function strategyCardMatchesFilter(card, filterId) {
      if (!card) return false;
      var fid = String(filterId || 'all');
      if (fid === 'all') return true;
      if (fid === 'core') return Number(card.step) <= 10;
      if (fid === 'secondary') return Number(card.step) >= 11;
      if (fid.indexOf('strand:') === 0) return card.strand === fid.slice(7);
      return true;
    }

    function openStrategyWall(opts) {
      var o = opts || {};
      closeDrawers('strategy');
      state.strategyWallOpen = true;
      state.strategyWallOpener = o.opener || null;
      state.strategyWallHighlightId = o.cardId ? String(o.cardId) : '';
      state.strategyWallFromProblem = Boolean(o.fromProblem || o.cardId);
      if (state.strategyWallHighlightId) {
        var targetObj = (bank.STRATEGY_CARDS || []).find(function (c) { return c && c.id === state.strategyWallHighlightId; });
        if (targetObj && !strategyCardMatchesFilter(targetObj, state.strategyWallFilter)) {
          state.strategyWallFilter = 'all';
        }
      }
      syncStrategyWallExpanded();
      renderStrategyWall();
      var drawer = $('mpw-strategy-wall-drawer');
      if (drawer && state.strategyWallHighlightId) {
        var targetCard = drawer.querySelector && drawer.querySelector('[data-strategy-card="' + state.strategyWallHighlightId + '"]');
        if (targetCard) {
          try {
            if (typeof targetCard.scrollIntoView === 'function') {
              targetCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
          } catch (_) {}
          focusEl(targetCard);
          return;
        }
      }
      focusEl($('mpw-strategy-wall-heading') || $('mpw-strategy-wall-close'));
    }

    function closeStrategyWall(restoreFocus) {
      var opener = state.strategyWallOpener;
      var wasFromProblem = state.strategyWallFromProblem;
      state.strategyWallOpen = false;
      state.strategyWallHighlightId = '';
      state.strategyWallFromProblem = false;
      state.strategyWallOpener = null;
      syncStrategyWallExpanded();
      renderStrategyWall();
      if (restoreFocus !== false) {
        var fallback = wasFromProblem
          ? $('mpw-stage-heading')
          : (state.zenMode ? ($('mpw-zen-tools') && $('mpw-zen-tools').querySelector('summary')) : $('mpw-open-strategy-wall'));
        if (opener && typeof opener.focus === 'function' && (!document.contains || document.contains(opener))) {
          focusEl(opener);
        } else {
          focusEl(fallback);
        }
      }
    }

    function createStrategyJumpButton(item, step) {
      var card = resolveStrategyCardForItem(item, step);
      if (!card) return null;
      var btn = el('button', 'pw-btn pw-btn-quiet mpw-strategy-jump-btn', 'See "' + card.title + '" Strategy Card');
      btn.type = 'button';
      btn.setAttribute('data-mpw-strategy-jump', card.id);
      btn.addEventListener('click', function () {
        markActive();
        openStrategyWall({ cardId: card.id, opener: btn, fromProblem: true });
      });
      return btn;
    }

    function renderStrategyWall() {
      var drawer = $('mpw-strategy-wall-drawer');
      if (!drawer) return;
      syncStrategyWallExpanded();
      clear(drawer);
      if (!state.strategyWallOpen) {
        drawer.hidden = true;
        return;
      }
      drawer.hidden = false;
      var head = el('div', 'pw-drawer-head');
      var heading = el('h2', '', 'Visual Math Strategy Anchor Wall');
      heading.id = 'mpw-strategy-wall-heading';
      heading.tabIndex = -1;
      var headActs = el('div', 'pw-drawer-head-actions');
      var printBtn = el('button', 'pw-btn pw-btn-quiet', 'Print Strategy Wall');
      printBtn.type = 'button';
      printBtn.id = 'mpw-strategy-wall-print';
      printBtn.addEventListener('click', function () {
        markActive();
        document.body.classList.add('mpw-print-strategy-wall');
        var cleanPrint = function () {
          document.body.classList.remove('mpw-print-strategy-wall');
        };
        if (typeof window.addEventListener === 'function') {
          window.addEventListener('afterprint', cleanPrint, { once: true });
        }
        try {
          window.print();
        } catch (_) {
          cleanPrint();
        }
      });
      var closeBtn = el('button', 'pw-btn pw-btn-quiet', state.strategyWallFromProblem ? 'Back to problem' : 'Hide Strategy Wall');
      closeBtn.type = 'button';
      closeBtn.id = 'mpw-strategy-wall-close';
      closeBtn.addEventListener('click', function () {
        closeStrategyWall(true);
      });
      headActs.appendChild(printBtn);
      headActs.appendChild(closeBtn);
      head.appendChild(heading);
      head.appendChild(headActs);
      drawer.appendChild(head);
      drawer.appendChild(el('p', 'hint', 'Non-spoiler Concrete → Visual → Abstract reminders across all 5 math strands. Listen aloud, filter by band or strand, or jump directly to practice any strategy.'));

      var allCards = Array.isArray(bank.STRATEGY_CARDS) ? bank.STRATEGY_CARDS : [];
      var activeFilter = state.strategyWallFilter || 'all';
      var filterDefs = [
        { id: 'all', label: 'All ' + allCards.length },
        { id: 'core', label: 'Core Steps 1–10' },
        { id: 'secondary', label: 'Secondary Steps 11–17' },
      ];
      (bank.STRANDS || []).forEach(function (stDef) {
        if (!stDef || !stDef.id) return;
        filterDefs.push({ id: 'strand:' + stDef.id, label: stDef.shortLabel || stDef.label || stDef.id });
      });

      var filterRow = el('div', 'mpw-strategy-filters');
      filterRow.setAttribute('role', 'group');
      filterRow.setAttribute('aria-label', 'Filter strategy cards');
      filterDefs.forEach(function (fd) {
        var pressed = activeFilter === fd.id;
        var fBtn = el('button', 'pw-btn pw-btn-quiet mpw-strategy-filter-pill' + (pressed ? ' is-active' : ''), fd.label);
        fBtn.type = 'button';
        fBtn.setAttribute('data-strategy-filter', fd.id);
        fBtn.setAttribute('aria-pressed', pressed ? 'true' : 'false');
        fBtn.addEventListener('click', function () {
          markActive();
          state.strategyWallFilter = fd.id;
          renderStrategyWall();
          var nextBtn = drawer.querySelector && drawer.querySelector('[data-strategy-filter="' + fd.id + '"]');
          focusEl(nextBtn);
        });
        filterRow.appendChild(fBtn);
      });
      drawer.appendChild(filterRow);

      var visibleCards = allCards.filter(function (card) {
        if (strategyCardMatchesFilter(card, activeFilter)) return true;
        return Boolean(state.strategyWallFromProblem && state.strategyWallHighlightId && card && card.id === state.strategyWallHighlightId);
      });
      var grid = el('div', 'mpw-strategy-grid');
      visibleCards.forEach(function (card) {
        var isHighlighted = Boolean(state.strategyWallHighlightId && card.id === state.strategyWallHighlightId);
        var isSpeaking = Boolean(state.audioPlaying && activeSpeakingStrategyCardId && card.id === activeSpeakingStrategyCardId);
        var box = el('article', 'mpw-strategy-card' + (isHighlighted ? ' is-highlighted' : '') + (isSpeaking ? ' is-speaking' : ''));
        box.setAttribute('data-strategy-card', card.id);
        if (isHighlighted) {
          box.tabIndex = -1;
          box.setAttribute('aria-current', 'true');
        }
        box.appendChild(el('h3', '', card.title));
        box.appendChild(el('p', '', 'Concrete: ' + card.concrete));
        box.appendChild(el('p', '', 'Visual: ' + card.visual));
        box.appendChild(el('p', '', 'Abstract: ' + card.abstract));
        var exText = STRATEGY_WORKED_EXAMPLES[card.id] || card.abstract || '';
        if (exText) {
          var exChip = el('p', 'mpw-strategy-example', exText);
          exChip.setAttribute('data-strategy-example', card.id);
          box.appendChild(exChip);
        }
        box.appendChild(el('p', 'hint', 'Watch for: ' + card.watchFor));
        var row = el('div', 'pw-alert-actions');
        var hearBtn = el('button', 'pw-btn pw-btn-quiet', 'Hear strategy');
        hearBtn.type = 'button';
        hearBtn.setAttribute('aria-label', 'Hear strategy: ' + card.title);
        hearBtn.addEventListener('click', function () {
          markActive();
          var started = speakText(card.title + '. ' + card.concrete + ' ' + card.visual + ' ' + card.abstract, 'en');
          setSpeakingStrategyCard(started ? card.id : '');
        });
        var goBtn = el('button', 'pw-btn', 'Practice Step ' + card.step);
        goBtn.type = 'button';
        goBtn.addEventListener('click', function () {
          profile.currentStep = card.step;
          if (profile.milestones[card.step]) profile.milestones[card.step].unlocked = true;
          closeStrategyWall(false);
          loadNextPractice({ step: card.step, focusHeading: true });
        });
        row.appendChild(hearBtn);
        row.appendChild(goBtn);
        box.appendChild(row);
        grid.appendChild(box);
      });
      drawer.appendChild(grid);
    }

    function buildGoalRingSvg(valueNum, targetNum, unitLabel, ariaLabel) {
      if (typeof document.createElementNS !== 'function') return null;
      var ns = 'http://www.w3.org/2000/svg';
      var safeTarget = Math.max(1, Number(targetNum) || 1);
      var safeVal = Math.max(0, Number(valueNum) || 0);
      var pct = Math.max(0, Math.min(100, Math.round((safeVal / safeTarget) * 100)));
      var svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('viewBox', '0 0 110 110');
      svg.setAttribute('class', 'pw-goal-ring-svg');
      svg.setAttribute('role', 'img');
      svg.setAttribute('aria-label', ariaLabel);
      var radius = 44;
      var circ = Math.round(2 * Math.PI * radius * 100) / 100;
      var offset = Math.round(circ * (1 - pct / 100) * 100) / 100;
      var bg = document.createElementNS(ns, 'circle');
      bg.setAttribute('cx', '55');
      bg.setAttribute('cy', '55');
      bg.setAttribute('r', String(radius));
      bg.setAttribute('fill', 'none');
      bg.setAttribute('stroke-width', '10');
      bg.setAttribute('class', 'pw-ring-bg');
      svg.appendChild(bg);
      var fg = document.createElementNS(ns, 'circle');
      fg.setAttribute('cx', '55');
      fg.setAttribute('cy', '55');
      fg.setAttribute('r', String(radius));
      fg.setAttribute('fill', 'none');
      fg.setAttribute('stroke-width', '10');
      fg.setAttribute('stroke-linecap', 'round');
      fg.setAttribute('stroke-dasharray', String(circ));
      fg.setAttribute('stroke-dashoffset', String(offset));
      fg.setAttribute('transform', 'rotate(-90 55 55)');
      fg.setAttribute('class', 'pw-ring-fg');
      svg.appendChild(fg);
      var numTxt = document.createElementNS(ns, 'text');
      numTxt.setAttribute('x', '55');
      numTxt.setAttribute('y', '53');
      numTxt.setAttribute('text-anchor', 'middle');
      numTxt.setAttribute('class', 'pw-ring-num');
      numTxt.textContent = safeVal + '/' + safeTarget;
      svg.appendChild(numTxt);
      var subTxt = document.createElementNS(ns, 'text');
      subTxt.setAttribute('x', '55');
      subTxt.setAttribute('y', '69');
      subTxt.setAttribute('text-anchor', 'middle');
      subTxt.setAttribute('class', 'pw-ring-sub');
      subTxt.textContent = unitLabel;
      svg.appendChild(subTxt);
      return svg;
    }

    function renderProgressDrawer() {
      var drawer = $('mpw-progress-drawer');
      if (!drawer) return;
      if ($('mpw-zen-progress')) {
        $('mpw-zen-progress').setAttribute('aria-expanded', state.progressDrawerOpen ? 'true' : 'false');
      }
      if ($('mpw-zen-goal-pill')) {
        $('mpw-zen-goal-pill').setAttribute('aria-expanded', state.progressDrawerOpen ? 'true' : 'false');
      }
      clear(drawer);
      if (!state.progressDrawerOpen) {
        drawer.hidden = true;
        return;
      }
      drawer.hidden = false;

      var upper = isUpperBand();
      drawer.setAttribute('aria-label', upper ? 'My Math Progress and Milestones' : 'My Math Trail and Badges');
      var head = el('div', 'pw-drawer-head');
      head.appendChild(el('h2', '', upper ? 'My Math Progress & Milestones' : 'My Math Trail & Badges'));
      var closeBtn = el('button', 'pw-btn pw-btn-quiet', 'Close');
      closeBtn.type = 'button';
      closeBtn.id = 'mpw-progress-drawer-close';
      closeBtn.addEventListener('click', function () {
        state.progressDrawerOpen = false;
        state.drawerCertStep = null;
        renderProgressDrawer();
        focusEl(state.progressDrawerOpener || (state.zenMode ? ($('mpw-zen-goal-pill') || ($('mpw-zen-tools') && $('mpw-zen-tools').querySelector('summary'))) : $('mpw-zen-progress')));
      });
      head.appendChild(closeBtn);
      drawer.appendChild(head);

      // Today + This Week Goal SVG Rings (pure SVG attributes, zero inline style=)
      var todaySec = getTodayActiveSeconds(profile);
      var todayMin = Math.round(todaySec / 60);
      var dailyGoal = getDailyGoalMinutes(profile);
      var todayPct = Math.max(0, Math.min(100, Math.round((todaySec / (dailyGoal * 60)) * 100)));
      var mins = engine.getWeeklyActiveMinutes(profile);
      var goal = Math.max(1, Number(profile.weeklyGoalMin) || 45);
      var goalPct = Math.max(0, Math.min(100, Math.round((mins / goal) * 100)));
      var totalSteps = bank.MILESTONES.length;
      var masteredList = bank.MILESTONES.filter(function (ms) {
        return profile.milestones[ms.step] && profile.milestones[ms.step].mastered;
      });

      var topRow = el('div', 'pw-drawer-top');
      var ringsWrap = el('div', 'pw-drawer-rings');

      var todayRingItem = el('div', 'pw-drawer-ring-item');
      todayRingItem.setAttribute('data-goal-ring', 'today');
      var todaySvg = buildGoalRingSvg(todayMin, dailyGoal, 'min', 'Today math goal: ' + todayMin + ' of ' + dailyGoal + ' minutes (' + todayPct + '%)');
      if (todaySvg) todayRingItem.appendChild(todaySvg);
      todayRingItem.appendChild(el('span', 'pw-drawer-ring-caption', 'Today'));
      ringsWrap.appendChild(todayRingItem);

      var weekRingItem = el('div', 'pw-drawer-ring-item');
      weekRingItem.setAttribute('data-goal-ring', 'week');
      var weekSvg = buildGoalRingSvg(mins, goal, 'min', 'This week math goal: ' + mins + ' of ' + goal + ' minutes (' + goalPct + '%)');
      if (weekSvg) weekRingItem.appendChild(weekSvg);
      weekRingItem.appendChild(el('span', 'pw-drawer-ring-caption', 'This Week'));
      ringsWrap.appendChild(weekRingItem);

      var ringMeta = el('div', 'pw-goal-ring-meta');
      ringMeta.appendChild(el('strong', '', profile.learnerCode + ' · Step ' + (state.activeStep || profile.currentStep) + ' of ' + totalSteps));
      ringMeta.appendChild(el('p', '', 'Today: ' + todayMin + ' of ' + dailyGoal + ' min (' + todayPct + '%)'));
      ringMeta.appendChild(el('p', '', 'This Week: ' + mins + ' of ' + goal + ' min (' + goalPct + '%)'));
      ringMeta.appendChild(el('p', 'hint', masteredList.length + ' of ' + totalSteps + ' milestones mastered'));
      topRow.appendChild(ringsWrap);
      topRow.appendChild(ringMeta);
      drawer.appendChild(topRow);

      // Compact 17-step Visual Math Trail Strip
      drawer.appendChild(el('h3', '', upper ? '17-Step Math Milestones' : '17-Step Visual Math Trail'));
      var trail = el('div', 'pw-drawer-trail');
      trail.setAttribute('role', 'list');
      trail.setAttribute('aria-label', upper ? 'Seventeen-step math milestones' : 'Seventeen-step math trail');
      bank.MILESTONES.forEach(function (ms) {
        var st = profile.milestones[ms.step] || {};
        var isCurrent = ms.step === (state.activeStep || profile.currentStep);
        var statusWord = st.mastered ? 'Mastered' : (isCurrent ? 'Current step' : (st.unlocked ? 'Available' : 'Locked'));
        var cls = 'pw-drawer-node'
          + (st.mastered ? ' is-mastered' : '')
          + (isCurrent ? ' is-current' : '')
          + (ms.step >= 11 ? ' is-academic' : '');
        var itemWrap = el('div', 'pw-drawer-node-item');
        itemWrap.setAttribute('role', 'listitem');
        var btn = el('button', cls);
        btn.type = 'button';
        btn.setAttribute('data-drawer-step', String(ms.step));
        btn.setAttribute('aria-label', 'Step ' + ms.step + ': ' + ms.name + ' (' + statusWord + ') — open step');
        btn.title = 'Step ' + ms.step + ': ' + ms.name + (st.mastered ? ' (Mastered)' : '');
        btn.appendChild(el('strong', '', 'S' + ms.step));
        btn.appendChild(el('span', '', st.mastered ? '✓' : (isCurrent ? 'Now' : (ms.step >= 11 ? 'M' + ms.step : '○'))));
        btn.addEventListener('click', function () {
          markActive();
          profile.currentStep = ms.step;
          if (profile.milestones[ms.step]) profile.milestones[ms.step].unlocked = true;
          state.progressDrawerOpen = false;
          state.drawerCertStep = null;
          renderProgressDrawer();
          loadNextPractice({ step: ms.step, focusHeading: true });
        });
        itemWrap.appendChild(btn);
        trail.appendChild(itemWrap);
      });
      drawer.appendChild(trail);

      // Earned Badges + Inline Certificate Preview (stays inside Zen Mode!)
      drawer.appendChild(el('h3', '', (upper ? 'Milestone Certificates (' : 'Earned Milestone Badges (') + masteredList.length + ')'));
      if (!masteredList.length) {
        drawer.appendChild(el(
          'p',
          'hint',
          upper
            ? 'Solve all independent problems in any step to earn your first milestone certificate.'
            : 'Solve all independent problems in any step to earn your first milestone badge and printable certificate.'
        ));
      } else {
        var badgeGrid = el('div', 'pw-drawer-badges');
        masteredList.forEach(function (ms) {
          var st = profile.milestones[ms.step] || {};
          var bCard = el('div', 'pw-drawer-badge');
          bCard.setAttribute('data-drawer-badge-step', String(ms.step));
          var bCopy = el('div');
          bCopy.appendChild(el('strong', '', 'Step ' + ms.step + ' · ' + ms.name));
          if (st.badgeEarnedAt) {
            bCopy.appendChild(el('span', 'hint', 'Earned ' + String(st.badgeEarnedAt).slice(0, 10)));
          }
          var viewCertBtn = el('button', 'pw-btn pw-btn-quiet', 'View Certificate');
          viewCertBtn.type = 'button';
          viewCertBtn.setAttribute('data-drawer-cert-step', String(ms.step));
          viewCertBtn.addEventListener('click', function () {
            state.drawerCertStep = (state.drawerCertStep === ms.step) ? null : ms.step;
            renderProgressDrawer();
          });
          bCard.appendChild(bCopy);
          bCard.appendChild(viewCertBtn);
          badgeGrid.appendChild(bCard);
        });
        drawer.appendChild(badgeGrid);
      }

      if (state.drawerCertStep) {
        var certObj = engine.buildMilestoneCertificate(profile, state.drawerCertStep);
        var certBox = el('div', 'pw-cert-frame pw-drawer-cert-frame');
        certBox.setAttribute('data-drawer-cert-preview', String(state.drawerCertStep));
        certBox.appendChild(el('h3', '', certObj.headline));
        certBox.appendChild(el('strong', '', certObj.learnerCode));
        certBox.appendChild(el('p', '', certObj.statement));
        certBox.appendChild(el('p', 'hint', 'Issued: ' + certObj.issuedDate + ' · ' + certObj.disclaimer));
        var cActs = el('div', 'pw-alert-actions pw-no-print');
        var prCert = el('button', 'pw-btn pw-btn-primary', 'Print Certificate');
        prCert.type = 'button';
        prCert.addEventListener('click', function () {
          document.body.classList.add('mpw-print-drawer-cert');
          try { window.print(); } finally {
            setTimeout(function () { document.body.classList.remove('mpw-print-drawer-cert'); }, 250);
          }
        });
        var hideCert = el('button', 'pw-btn pw-btn-quiet', 'Hide Certificate');
        hideCert.type = 'button';
        hideCert.addEventListener('click', function () {
          state.drawerCertStep = null;
          renderProgressDrawer();
        });
        cActs.appendChild(prCert);
        cActs.appendChild(hideCert);
        certBox.appendChild(cActs);
        drawer.appendChild(certBox);
      }

      // 5 Math Strand Progress Bars (CSP-safe .pw-pct-0..100)
      drawer.appendChild(el('h3', '', '5 Math Strands'));
      var strandList = el('div', 'pw-drawer-strands');
      bank.STRANDS.forEach(function (stDef) {
        var strandMs = bank.MILESTONES.filter(function (m) { return m.strand === stDef.id; });
        var totalPossible = strandMs.reduce(function (acc, m) { return acc + (m.items ? m.items.length : 4); }, 0) || 4;
        var masteredCount = strandMs.reduce(function (acc, m) {
          var st = profile.milestones[m.step];
          return acc + Math.min(m.items ? m.items.length : 4, (st && Array.isArray(st.independentIds)) ? st.independentIds.length : 0);
        }, 0);
        var pct = Math.max(0, Math.min(100, Math.round((masteredCount / totalPossible) * 100)));
        var bucket = Math.round(pct / 5) * 5;
        var row = el('div', 'pw-strand-card');
        row.appendChild(el('strong', 'pw-strand-name', stDef.label + ' (' + pct + '%)'));
        var track = el('div', 'pw-bar-track');
        track.setAttribute('role', 'progressbar');
        track.setAttribute('aria-valuemin', '0');
        track.setAttribute('aria-valuemax', '100');
        track.setAttribute('aria-valuenow', String(pct));
        track.setAttribute('aria-label', stDef.label + ' ' + pct + '%');
        track.appendChild(el('div', 'pw-bar-fill pw-pct-' + bucket));
        row.appendChild(track);
        strandList.appendChild(row);
      });
      drawer.appendChild(strandList);
    }

    function renderStageMeter() {
      var meter = $('mpw-stage-meter');
      var lbl = $('mpw-stage-meter-label');
      var fill = $('mpw-stage-meter-fill');
      var track = meter && meter.querySelector ? meter.querySelector('.pw-stage-meter-track') : null;
      if (!meter || !lbl || !fill || !track) return;
      if (state.welcomeGate && state.mode === 'practice') {
        meter.hidden = true;
        return;
      }
      var pct = 0;
      var text = '';
      if (state.mode === 'placement' && state.placement) {
        var pl = state.placement;
        var pTot = Math.max(1, (pl.items || []).length - (pl.probedDown ? 0 : (Number(pl.startIdx) || 0)));
        var answeredN = Array.isArray(pl.answers) ? pl.answers.length : 0;
        var pDone = pl.done ? pTot : Math.min(pTot, answeredN);
        pct = Math.round((pDone / pTot) * 100);
        text = pl.done
          ? ('Quick Math Placement complete (' + answeredN + ' items)')
          : ('Quick Math Placement: Question ' + (answeredN + 1) + ' of ' + pTot);
      } else if (state.mode === 'warmup' && state.warmup) {
        var wu = state.warmup;
        var wTot = Math.max(1, (wu.deck && wu.deck.cards && wu.deck.cards.length) || 10);
        var wDone = wu.done ? wTot : Math.min(wTot, wu.idx);
        pct = Math.round((wDone / wTot) * 100);
        text = wu.done
          ? ('Fluency Warm-Up complete (' + wTot + ' of ' + wTot + ')')
          : ('Fluency Warm-Up: Card ' + (wu.idx + 1) + ' of ' + wTot);
      } else if (state.mode === 'capstone' && state.capstone) {
        var cap = state.capstone;
        var cTot = Math.max(1, (cap.items || []).length);
        var cDone = cap.done ? cTot : Math.min(cTot, cap.idx);
        pct = Math.round((cDone / cTot) * 100);
        text = cap.done
          ? ('Step ' + cap.step + ' Word-Problem Check complete')
          : ('Step ' + cap.step + ' Word-Problem Check: Problem ' + (cap.idx + 1) + ' of ' + cTot);
      } else {
        var s = state.activeStep || profile.currentStep || 1;
        var ms = bank.getMilestone(s);
        var stInfo = profile.milestones[s] || {};
        var tot = Math.max(1, (ms.items || []).length);
        var lit = Math.min(tot, (stInfo.independentIds || []).length);
        pct = Math.round((lit / tot) * 100);
        var unitTxt = s >= 11 ? 'milestones' : 'independent problems';
        text = 'Step ' + s + ' progress: ' + lit + ' of ' + tot + ' ' + unitTxt + (stInfo.mastered ? ' ✓' : '');
      }
      var bucket = Math.round(Math.max(0, Math.min(100, pct)) / 5) * 5;
      meter.hidden = false;
      lbl.textContent = text;
      track.setAttribute('aria-valuenow', String(pct));
      fill.className = 'pw-bar-fill pw-pct-' + bucket;
    }

    function renderStageNotice() {
      var notice = $('mpw-stage-notice');
      if (!notice) return;
      clear(notice);
      notice.className = 'pw-stage-notice';
      if (state.mode !== 'practice' || state.welcomeGate || state.celebration) {
        notice.hidden = true;
        return;
      }
      var s = state.activeStep || profile.currentStep || 1;
      var ms = bank.getMilestone(s);
      var stInfo = profile.milestones[s] || {};
      var tot = Math.max(1, (ms.items || []).length);
      var done = Math.min(tot, (stInfo.independentIds || []).length);
      var hasTeacherAlert = (profile.needsTeacherQueue || []).some(function (a) { return a && !a.resolved && a.step === s; });
      var hasPendingCheck = (profile.teacherChecks || []).some(function (c) { return c && c.step === s && c.followUp === 'pending'; });
      if (!stInfo.mastered && (hasTeacherAlert || (done >= tot && hasPendingCheck))) {
        notice.hidden = false;
        notice.classList.add('is-pause');
        var msg = hasTeacherAlert
          ? ('Step ' + s + ' is paused for a quick 5-minute teacher check-in. You can keep practicing, open the Strategy Wall, or try a warm-up step while you wait.')
          : ('Nice work on Step ' + s + '! Your teacher has a quick follow-up check-in before Step ' + Math.min(bank.MILESTONES.length, s + 1) + ' opens — keep practicing or open the Strategy Wall while you wait.');
        notice.appendChild(el('span', '', msg));
        var nActs = el('div', 'pw-alert-actions');
        var wallBtn = el('button', 'pw-btn pw-btn-quiet', 'Open Strategy Wall');
        wallBtn.type = 'button';
        wallBtn.addEventListener('click', function () {
          var matchedCard = resolveStrategyCardForItem(state.activeItem, s);
          openStrategyWall({ opener: wallBtn, fromProblem: true, cardId: matchedCard ? matchedCard.id : '' });
        });
        nActs.appendChild(wallBtn);
        if (s > 1) {
          var prevBtn = el('button', 'pw-btn pw-btn-quiet', 'Warm up on Step ' + (s - 1));
          prevBtn.type = 'button';
          prevBtn.addEventListener('click', function () {
            loadNextPractice({ step: s - 1, focusHeading: true });
          });
          nActs.appendChild(prevBtn);
        }
        notice.appendChild(nActs);
        return;
      }
      notice.hidden = true;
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
      c1.appendChild(el('strong', '', 'Solved independently on the first try'));
      c1.appendChild(el('p', '', diag.totalProblems ? (diag.firstTryPct + '% across ' + diag.totalProblems + (diag.totalProblems === 1 ? ' problem' : ' problems') + ' · With a clue ' + diag.guidedWins + ' · After an example ' + diag.lessonWins) : 'Solve a problem to see how much support helped.'));
      wrap.appendChild(c1);

      var c2 = el('div', 'pw-diag-card');
      c2.appendChild(el('strong', '', 'Fluency & Word-Problem Transfer'));
      c2.appendChild(el('p', '', (diag.latestSprint
        ? ('Sprint: ' + diag.latestSprint.automatic + '/' + diag.latestSprint.total + ' automatic (≤3.5s) · ' + diag.latestSprint.buildingSpeed + ' building speed')
        : 'No fluency sprint yet (skipped in Untimed mode)') + ' · Word-Problem Capstones passed: ' + (diag.capstonesPassed || 0) + '/' + bank.MILESTONES.length));
      wrap.appendChild(c2);

      var miscList = Array.isArray(diag.misconceptionSummary) ? diag.misconceptionSummary : [];
      if (miscList.length) {
        var cMisc = el('div', 'pw-diag-card');
        cMisc.setAttribute('data-mpw-misconception-summary', 'true');
        cMisc.appendChild(el('strong', '', 'Detected Math Misconception Patterns'));
        var ulM = el('ul');
        miscList.slice(0, 6).forEach(function (m) {
          ulM.appendChild(el('li', '', m.label + ' (' + m.count + '×)' + (m.teacherNote ? (' — ' + m.teacherNote) : '')));
        });
        cMisc.appendChild(ulM);
        wrap.appendChild(cMisc);
      }

      var tagKeys = Object.keys(diag.supportTagCounts || {});
      if (tagKeys.length) {
        var c3 = el('div', 'pw-diag-card');
        c3.appendChild(el('strong', '', 'Detected Concept Scaffolds'));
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
      var ns = 'http://www.w3.org/2000/svg';
      function mkSvg(tag, attrs, txt) {
        var n = document.createElementNS(ns, tag);
        Object.keys(attrs).forEach(function (k) { n.setAttribute(k, String(attrs[k])); });
        if (txt != null) n.textContent = txt;
        return n;
      }

      // Age-respectful academic milestone track for Steps 11-17 (zero elementary cottage lanterns)
      if (ms.step >= 11) {
        var svgAc = mkSvg('svg', {
          viewBox: '0 0 640 92',
          class: 'mpw-world-svg pw-world-svg-academic',
          role: 'img',
          'aria-label': 'Step ' + ms.step + ': ' + ms.name + ' — ' + lit + ' of ' + total + ' milestones complete',
        });
        svgAc.appendChild(mkSvg('rect', { x: 0, y: 0, width: 640, height: 92, rx: 12, fill: '#f8fafc', stroke: '#cbd5e1', 'stroke-width': 1.5 }));
        svgAc.appendChild(mkSvg('text', { x: 20, y: 24, fill: '#0f172a', 'font-size': 13, 'font-weight': 700 }, 'Step ' + ms.step + ' · ' + ms.name));
        svgAc.appendChild(mkSvg('text', { x: 620, y: 24, fill: '#334155', 'font-size': 12, 'font-weight': 700, 'text-anchor': 'end' }, lit + '/' + total + ' milestones'));
        svgAc.appendChild(mkSvg('line', { x1: 72, y1: 58, x2: 568, y2: 58, stroke: '#cbd5e1', 'stroke-width': 3.5 }));
        if (lit > 1 && total > 1) {
          var fillEnd = 72 + Math.round((496 / (total - 1)) * Math.min(total - 1, lit - 1));
          svgAc.appendChild(mkSvg('line', { x1: 72, y1: 58, x2: fillEnd, y2: 58, stroke: '#1d4ed8', 'stroke-width': 3.5 }));
        }
        for (var a = 0; a < total; a += 1) {
          var ax = total === 1 ? 320 : Math.round(72 + (a / (total - 1)) * 496);
          var doneNode = a < lit;
          var activeNode = a === lit && lit < total;
          if (activeNode) {
            svgAc.appendChild(mkSvg('circle', { cx: ax, cy: 58, r: 20, fill: '#dbeafe', opacity: '0.9' }));
          }
          svgAc.appendChild(mkSvg('circle', {
            cx: ax,
            cy: 58,
            r: 15,
            fill: doneNode ? '#1d4ed8' : '#ffffff',
            stroke: (doneNode || activeNode) ? '#1d4ed8' : '#94a3b8',
            'stroke-width': activeNode ? 3 : 2,
          }));
          svgAc.appendChild(mkSvg('text', {
            x: ax,
            y: 63,
            'text-anchor': 'middle',
            'font-size': 11,
            'font-weight': 700,
            fill: doneNode ? '#ffffff' : (activeNode ? '#1d4ed8' : '#475569'),
          }, doneNode ? '✓' : ('M' + (a + 1))));
        }
        host.appendChild(svgAc);
        return;
      }

      var themes = {
        number_place_value: { sky: '#e0f2fe', hill1: '#bae6fd', hill2: '#7dd3fc', label: 'Place Value Valley' },
        operations_fluency: { sky: '#dcfce7', hill1: '#bbf7d0', hill2: '#86efac', label: 'Array Meadow' },
        fractions_equivalence: { sky: '#ede9fe', hill1: '#ddd6fe', hill2: '#c4b5fd', label: 'Fraction Bridge' },
        measurement_number_line: { sky: '#fef3c7', hill1: '#fde68a', hill2: '#fcd34d', label: 'Clockwork Harbor' },
        algebraic_thinking: { sky: '#e0e7ff', hill1: '#c7d2fe', hill2: '#a5b4fc', label: 'Algebra Peak' },
      };
      var th = themes[ms.strand] || themes.number_place_value;
      var svg = mkSvg('svg', {
        viewBox: '0 0 640 120',
        class: 'mpw-world-svg',
        role: 'img',
        'aria-label': th.label + ' — Step ' + ms.step + ': ' + lit + ' of ' + total + ' math lanterns lit',
      });
      function add(tag, attrs, txt) {
        var n = mkSvg(tag, attrs, txt);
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

    function getKioskEntryStatus(entry) {
      var kKey = entry.code.toLowerCase();
      var savedK = state.kioskProfiles[kKey];
      var showStep = savedK ? savedK.currentStep : entry.step;
      var solvedN = savedK ? Math.max(
        Array.isArray(savedK.completedItemIds) ? savedK.completedItemIds.length : 0,
        Array.isArray(savedK.attemptHistory) ? savedK.attemptHistory.filter(function (a) { return a && a.correct; }).length : 0
      ) : 0;
      var attemptedN = savedK && Array.isArray(savedK.attemptHistory) ? savedK.attemptHistory.length : 0;
      var capN = savedK && savedK.capstones ? Object.keys(savedK.capstones).length : 0;
      var secN = savedK ? (Number(savedK.activeSeconds) || 0) : 0;
      var minN = Math.round(secN / 60);
      var itemCount = Math.max(solvedN, attemptedN);
      var practiced = Boolean(savedK && (attemptedN > 0 || secN > 0 || capN > 0 || solvedN > 0));
      var box = savedK ? deliveries.get(savedK) : null;
      var turnedIn = Boolean(savedK && practiced && (
        (box && box.config && savedK.returnSequence > 0 && box.sentThrough >= savedK.returnSequence)
        || (savedK.resultWindow && savedK.resultWindow.closed && savedK.returnSequence > 0 && savedK.resultWindow.through >= savedK.returnSequence)
      ));
      var dailyTarget = getDailyGoalMinutes(savedK || { weeklyGoalMin: state.kioskDefaults.weeklyGoalMin });
      var todaySec = savedK ? getTodayActiveSeconds(savedK) : 0;
      var hitGoal = practiced && (Math.round(todaySec / 60) >= dailyTarget || solvedN >= 4);
      var needsPlace = Boolean(entry.place && !(savedK && savedK.placement));
      var pillText = '';
      var toneClass = 'is-waiting';
      if (turnedIn) {
        pillText = '✓ Turned in';
        toneClass = 'is-turned-in';
      } else if (hitGoal) {
        pillText = '✓ Step ' + showStep + ' · ' + Math.max(1, minN) + ' min';
        toneClass = 'is-goal';
      } else if (practiced) {
        pillText = 'Step ' + showStep + ' · ' + minN + ' min · ' + itemCount + ' ' + (itemCount === 1 ? 'item' : 'items');
        toneClass = 'is-practiced';
      } else if (needsPlace) {
        pillText = 'Quick Check';
        toneClass = 'is-waiting';
      } else {
        pillText = 'Step ' + showStep;
        toneClass = 'is-waiting';
      }
      return {
        savedK: savedK,
        showStep: showStep,
        practiced: practiced,
        turnedIn: turnedIn,
        waiting: !practiced,
        pillText: pillText,
        toneClass: toneClass,
      };
    }

    function switchBackToKioskPicker() {
      if (state.kioskActiveCode) {
        var prevK = state.kioskActiveCode.toLowerCase();
        state.kioskProfiles[prevK] = profile;
        if ($('mpw-scratchpad-input')) {
          state.kioskScratchpads[prevK] = String($('mpw-scratchpad-input').value || '');
        }
      }
      saveKioskSession();
      state.kioskActiveCode = '';
      state.zenFinishOpen = false;
      state.zenFinishStatus = '';
      var kd = state.kioskDefaults;
      profile = engine.createProfile({
        homeLanguage: kd.homeLanguage,
        untimedMode: kd.untimedMode,
        weeklyGoalMin: kd.weeklyGoalMin,
        calmPace: kd.calmPace,
        autoRead: kd.autoRead,
        naturalVoice: kd.naturalVoice,
      });
      if (kd.strictUnitGates) profile.strictUnitGates = true;
      resetMathView();
      state.activeStep = profile.currentStep;
      state.activeItem = null;
      state.branchState = null;
      applyWideSpacing(kd.wideSpacing);
      setZenMode(true);
      if ($('mpw-scratchpad-input')) $('mpw-scratchpad-input').value = '';
      if ($('mpw-scratchpad-box')) $('mpw-scratchpad-box').hidden = true;
      if ($('mpw-toggle-scratchpad')) $('mpw-toggle-scratchpad').setAttribute('aria-expanded', 'false');
      if ($('mpw-zen-scratchpad')) $('mpw-zen-scratchpad').setAttribute('aria-expanded', 'false');
      stopSpeech();
      renderRosterKiosk();
      var firstTile = $('mpw-roster-kiosk') && $('mpw-roster-kiosk').querySelector('[data-kiosk-code]:not([hidden])');
      if (firstTile && typeof firstTile.focus === 'function') {
        try { firstTile.focus(); } catch (_) {}
      }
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
      if (state.kioskActiveCode) state.kioskProfiles[state.kioskActiveCode.toLowerCase()] = profile;

      var hasUpperRoster = state.kioskRoster.some(function (entry) {
        var savedK = state.kioskProfiles[entry.code.toLowerCase()];
        var stNum = savedK ? Number(savedK.currentStep || 1) : Number(entry.step || 1);
        return stNum >= 11;
      });
      host.appendChild(el('h2', '', hasUpperRoster ? 'Tap Your Code Name to Start' : 'Tap Your Math Explorer Card to Start'));
      host.appendChild(el(
        'p',
        'hint',
        hasUpperRoster
          ? 'Shared Chromebook Quick Picker — tap your code name to launch straight into your math step.'
          : 'Shared Chromebook Quick Picker — tap your code card to launch straight into your visual math step.'
      ));

      var statuses = state.kioskRoster.map(getKioskEntryStatus);
      var practicedCount = statuses.filter(function (st) { return st.practiced; }).length;
      var turnedInCount = statuses.filter(function (st) { return st.turnedIn; }).length;
      var summaryStrip = el('p', 'mpw-kiosk-summary', practicedCount + ' of ' + state.kioskRoster.length + ' practiced today · ' + turnedInCount + ' turned in');
      summaryStrip.id = 'mpw-kiosk-summary';
      summaryStrip.setAttribute('role', 'status');
      host.appendChild(summaryStrip);

      if (state.kioskRestoreStatus) {
        var restoreNotice = el('p', 'pw-feedback is-good', state.kioskRestoreStatus);
        restoreNotice.id = 'mpw-kiosk-restore-status';
        restoreNotice.setAttribute('role', 'status');
        host.appendChild(restoreNotice);
      } else if (state.kioskRestoredCount > 0) {
        host.appendChild(el('p', 'hint', 'Restored ' + state.kioskRestoredCount + ' ' + (state.kioskRestoredCount === 1 ? 'learner' : 'learners') + ' from this tab\'s station session (wipes automatically when tab closes).'));
      }

      var tileRecords = [];
      var emptyMsg = null;

      function applyKioskCardFilter() {
        var q = String(state.kioskSearch || '').trim().toLowerCase();
        var waitOnly = Boolean(state.kioskWaitingOnly);
        var shown = 0;
        tileRecords.forEach(function (rec) {
          var matchQ = !q || rec.codeLower.indexOf(q) >= 0;
          var matchWait = !waitOnly || rec.waiting;
          var visible = matchQ && matchWait;
          rec.tile.hidden = !visible;
          if (visible) shown += 1;
        });
        if (emptyMsg) emptyMsg.hidden = shown > 0;
      }

      if (state.kioskRoster.length >= 12) {
        var toolbar = el('div', 'mpw-kiosk-toolbar');
        var searchLbl = el('label', 'pw-sr-input', 'Find your code name');
        searchLbl.htmlFor = 'mpw-kiosk-search';
        var searchInput = el('input', 'mpw-kiosk-search');
        searchInput.type = 'search';
        searchInput.id = 'mpw-kiosk-search';
        searchInput.placeholder = 'Find your code name…';
        searchInput.autocomplete = 'off';
        searchInput.value = state.kioskSearch || '';
        searchInput.addEventListener('input', function (e) {
          state.kioskSearch = String(e.target.value || '');
          applyKioskCardFilter();
        });
        var waitBtn = el('button', 'pw-btn pw-btn-quiet mpw-kiosk-filter-chip', 'Waiting only');
        waitBtn.type = 'button';
        waitBtn.id = 'mpw-kiosk-waiting-only';
        waitBtn.setAttribute('aria-pressed', state.kioskWaitingOnly ? 'true' : 'false');
        waitBtn.classList.toggle('is-active', Boolean(state.kioskWaitingOnly));
        waitBtn.addEventListener('click', function () {
          state.kioskWaitingOnly = !state.kioskWaitingOnly;
          waitBtn.setAttribute('aria-pressed', state.kioskWaitingOnly ? 'true' : 'false');
          waitBtn.classList.toggle('is-active', Boolean(state.kioskWaitingOnly));
          applyKioskCardFilter();
        });
        toolbar.appendChild(searchLbl);
        toolbar.appendChild(searchInput);
        toolbar.appendChild(waitBtn);
        host.appendChild(toolbar);
      }

      var icons = ['🦊', '🦉', '🐢', '🐬', '🐻', '🦋', '🦌', '🐧', '🐝', '🐋', '🐦', '🦝'];
      var grid = el('div', 'pw-kiosk-grid');
      state.kioskRoster.forEach(function (entry, idx) {
        var st = statuses[idx];
        var tile = el('button', 'pw-kiosk-tile ' + st.toneClass);
        tile.type = 'button';
        tile.setAttribute('data-kiosk-code', entry.code);
        var kKey = entry.code.toLowerCase();
        tile.appendChild(el('span', 'pw-kiosk-icon', icons[idx % icons.length]));
        tile.appendChild(el('span', 'mpw-kiosk-name', entry.code));
        var pillEl = el('span', 'pw-kiosk-sub mpw-kiosk-pill ' + st.toneClass, st.pillText);
        tile.appendChild(pillEl);
        tile.addEventListener('click', function () {
          if (state.kioskActiveCode) {
            var prevKey = state.kioskActiveCode.toLowerCase();
            state.kioskProfiles[prevKey] = profile;
            if ($('mpw-scratchpad-input')) state.kioskScratchpads[prevKey] = String($('mpw-scratchpad-input').value || '');
          }
          if (state.kioskProfiles[kKey]) {
            profile = state.kioskProfiles[kKey];
          } else {
            var kd = state.kioskDefaults;
            profile = engine.createProfile({
              learnerCode: entry.code,
              startStep: entry.step,
              homeLanguage: kd.homeLanguage,
              untimedMode: kd.untimedMode,
              naturalVoice: kd.naturalVoice,
              calmPace: kd.calmPace,
              autoRead: kd.autoRead,
              weeklyGoalMin: kd.weeklyGoalMin,
            });
            if (kd.strictUnitGates) profile.strictUnitGates = true;
            state.kioskProfiles[kKey] = profile;
          }
          if (bootClearAlerts.length) applyClearAlertOverride(profile, bootClearAlerts);
          state.kioskActiveCode = entry.code;
          state.welcomeGate = false;
          resetMathView();
          applyWideSpacing(profile.wideSpacing != null ? Boolean(profile.wideSpacing) : state.kioskDefaults.wideSpacing);
          if ($('mpw-scratchpad-input')) $('mpw-scratchpad-input').value = state.kioskScratchpads[kKey] || '';
          if ($('mpw-scratchpad-box')) $('mpw-scratchpad-box').hidden = true;
          if ($('mpw-toggle-scratchpad')) $('mpw-toggle-scratchpad').setAttribute('aria-expanded', 'false');
          if ($('mpw-zen-scratchpad')) $('mpw-zen-scratchpad').setAttribute('aria-expanded', 'false');
          if ($('mpw-learner-code')) $('mpw-learner-code').value = profile.learnerCode;
          saveKioskSession();
          host.hidden = true;
          setZenMode(true);
          if (entry.place && !profile.placement) {
            startPlacementFlow();
          } else {
            loadNextPractice({ step: profile.currentStep });
          }
          applyPendingHubOverrides();
          var heading = $('mpw-stage-heading');
          if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
        });
        grid.appendChild(tile);
        tileRecords.push({ tile: tile, codeLower: kKey, waiting: st.waiting });
      });
      host.appendChild(grid);

      if (state.kioskRoster.length >= 12) {
        emptyMsg = el('p', 'hint', 'No student cards match this filter.');
        emptyMsg.id = 'mpw-kiosk-empty';
        emptyMsg.hidden = true;
        host.appendChild(emptyMsg);
        applyKioskCardFilter();
      }

      var station = liteApi;
      if (station && station.mountStationExports) {
        station.mountStationExports(host, {
          domain: 'math', profiles: state.kioskProfiles, deliveries: deliveries, engine: engine,
          download: downloadBlob, save: saveKioskSession, clear: clearKioskSession,
          onRestore: function (restoredCodes, summaryText) {
            if (Array.isArray(restoredCodes) && restoredCodes.length) {
              state.kioskRestoredCount = restoredCodes.length;
              var preview = restoredCodes.slice(0, 6).join(', ') + (restoredCodes.length > 6 ? ', …' : '');
              state.kioskRestoreStatus = (typeof summaryText === 'string' && summaryText.trim())
                ? summaryText.trim()
                : ('Restored ' + restoredCodes.length + ' student ' + (restoredCodes.length === 1 ? 'backpack' : 'backpacks') + ' (' + preview + '). Students can tap their card to pick up where they left off.');
            } else if (typeof summaryText === 'string' && summaryText.trim()) {
              state.kioskRestoreStatus = summaryText.trim();
            }
            renderRosterKiosk();
          }
        });
      } else {
        var practicedProfiles = Object.keys(state.kioskProfiles).map(function (k) { return state.kioskProfiles[k]; }).filter(function (p) {
          return p && ((Array.isArray(p.attemptHistory) && p.attemptHistory.length > 0)
            || Number(p.activeSeconds || 0) > 0
            || (p.capstones && Object.keys(p.capstones).length > 0)
            || Boolean(p.placement));
        });
        if (practicedProfiles.length) {
          var kFoot = el('div', 'pw-alert-actions');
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
          kFoot.appendChild(jsonAllBtn);
          kFoot.appendChild(clearSessBtn);
          host.appendChild(kFoot);
        }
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
      focusMathHeading('mpw-stage-heading');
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
      var stepNum = Math.max(1, Math.min(bank.MILESTONES.length, Math.round(Number(step) || milestone.step || 1)));
      var facts = (milestone.items || []).map(function (item) {
        var pair = /^(\d+\s*[x+\-]\s*\d+)(?:\s*=\s*\d+)?$/.exec(item.word);
        return pair ? pair[1].replace('x', '×') : '';
      }).filter(Boolean);
      var hasFractionSkill = (stepNum === 7 || stepNum === 8);
      var href = 'packets-story-trail.html#subject=math&pathway=math&step=' + stepNum
        + '&seed=' + encodeURIComponent('math-step-' + stepNum)
        + '&title=' + encodeURIComponent('Step ' + stepNum + ': ' + milestone.name);
      if (hasFractionSkill) {
        href += '&skill=equivalent-fractions';
      } else if (facts.length >= 2) {
        href += '&words=' + encodeURIComponent(facts.join(', '));
      }
      if (profile && profile.calmPace) {
        href += '&rate=0.8';
      }
      var storyTrailLangs = { es: 1, fr: 1, ar: 1, zh: 1, vi: 1, pt: 1, so: 1, uk: 1, hi: 1 };
      var rawStoryLang = String((profile && profile.homeLanguage) || 'en').trim().toLowerCase().split(/[-_]/)[0];
      if (rawStoryLang && Object.prototype.hasOwnProperty.call(storyTrailLangs, rawStoryLang)) {
        href += '&homelang=' + encodeURIComponent(rawStoryLang);
      }
      link.href = href;
      link.textContent = (hasFractionSkill ? 'Practice Step ' + stepNum + ' fractions' : 'Practice Step ' + stepNum + ' math facts') + ' in Story Trail (new tab)';
      link.hidden = false;
      if (typeof bank.getCapstoneForStep === 'function' && bank.getCapstoneForStep(stepNum).length > 0) {
        local.hidden = false;
        local.textContent = 'Try Step ' + stepNum + ' story problems in Guided Math';
      }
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
      focusMathHeading('mpw-stage-heading');
      if (state.autoRead && deck && Array.isArray(deck.cards) && deck.cards[0]) {
        speakText(deck.cards[0].prompt);
      }
    }

    function computeSessionRecap() {
      var hist = Array.isArray(profile.attemptHistory) ? profile.attemptHistory : [];
      var startSeq = Number(state.sessionStartSeq) || 0;
      var byProblem = Object.create(null);
      var problemOrder = [];
      hist.forEach(function (row, idx) {
        if (!row) return;
        var seq = Number(row.seq);
        if (Number.isFinite(seq) && seq <= startSeq) return;
        if (!Number.isFinite(seq) && startSeq > 0) return;
        var key = row.firstSeq ? ('f:' + row.firstSeq) : ('s:' + (Number.isFinite(seq) ? seq : idx));
        var prev = byProblem[key];
        var supports = prev ? prev.supports.slice() : [];
        (Array.isArray(row.supports) ? row.supports : []).forEach(function (t) {
          if (supports.indexOf(t) < 0) supports.push(t);
        });
        var merged = {
          correct: Boolean(row.correct),
          practice: Boolean(row.practice || (prev && prev.practice)),
          phase: (prev && prev.phase === 'micro_lesson') ? 'micro_lesson' : String(row.phase || 'standard'),
          attempts: Number(row.attemptNo) || (prev ? prev.attempts + 1 : 1),
          supports: supports,
        };
        if (!prev) problemOrder.push(key);
        byProblem[key] = merged;
      });
      var practiced = problemOrder.length;
      var firstTry = 0;
      problemOrder.forEach(function (k) {
        var p = byProblem[k];
        var clean = p && p.correct && !p.practice && p.phase === 'standard' && !(p.attempts > 1)
          && !p.supports.some(function (tag) { return tag === 'hint' || tag === 'workedExample'; });
        if (clean) firstTry += 1;
      });
      var secDelta = Math.max(0, (Number(profile.activeSeconds) || 0) - (Number(state.sessionStartActiveSec) || 0));
      var timeLabel = secDelta >= 60
        ? (Math.round(secDelta / 60) + ' min')
        : (secDelta > 0 ? (secDelta + ' sec') : '0 min');
      var curStep = Math.max(1, Math.min(bank.MILESTONES.length, Number(profile.currentStep) || Number(state.activeStep) || 1));
      var curSt = (profile.milestones && profile.milestones[curStep]) || {};
      var nextStep = (curSt.mastered && curStep < bank.MILESTONES.length) ? (curStep + 1) : curStep;
      var nextMs = bank.getMilestone(nextStep);
      return {
        practiced: practiced,
        firstTry: firstTry,
        activeSec: secDelta,
        timeLabel: timeLabel,
        nextStep: nextMs ? nextMs.step : nextStep,
        nextName: nextMs ? nextMs.name : ('Step ' + nextStep),
      };
    }

    function renderZenFinishPanel() {
      var panel = $('mpw-zen-finish-panel');
      var saveBtn = $('mpw-zen-save');
      if (!panel) return;
      var picking = !!(roster.length && !state.kioskActiveCode);
      var open = Boolean(state.zenFinishOpen && state.zenMode && !picking);
      if (saveBtn) saveBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      clear(panel);
      if (!open) {
        panel.hidden = true;
        return;
      }
      panel.hidden = false;
      var resNow = resultForFile();
      var itemCount = (resNow && Array.isArray(resNow.items)) ? resNow.items.length : 0;
      var alreadySaved = Boolean(profile.resultWindow && profile.resultWindow.closed && profile.resultWindow.through >= profile.returnSequence);
      var canSaveNewWork = itemCount > 0 && !alreadySaved;
      var mins = engine.getWeeklyActiveMinutes(profile);
      var goal = profile.weeklyGoalMin || 45;
      var recap = computeSessionRecap();
      panel.appendChild(el('h3', '', 'Save or Finish Your Math Session'));
      panel.appendChild(el('p', '', profile.learnerCode + ' · Step ' + (state.activeStep || profile.currentStep) + ' · ' + mins + ' of ' + goal + ' min this week'));

      var recapGrid = el('div', 'pw-session-recap-grid');
      recapGrid.setAttribute('aria-label', 'This session recap');
      [
        { key: 'practiced', label: 'Practiced', value: recap.practiced + (recap.practiced === 1 ? ' problem' : ' problems') },
        { key: 'first-try', label: 'First-try', value: recap.practiced ? (recap.firstTry + ' of ' + recap.practiced) : '0' },
        { key: 'active-time', label: 'Active time', value: recap.timeLabel },
      ].forEach(function (stat) {
        var cell = el('div', 'pw-session-recap-stat');
        cell.setAttribute('data-recap-stat', stat.key);
        cell.appendChild(el('span', 'pw-session-recap-label', stat.label));
        cell.appendChild(el('strong', 'pw-session-recap-val', stat.value));
        recapGrid.appendChild(cell);
      });
      panel.appendChild(recapGrid);

      var nextLine = el('p', 'pw-session-next-up');
      nextLine.appendChild(el('strong', '', 'Next up: '));
      nextLine.appendChild(document.createTextNode('Step ' + recap.nextStep + ' — ' + recap.nextName));
      panel.appendChild(nextLine);

      var isKiosk = Boolean(state.kioskRoster && state.kioskRoster.length > 0);
      if (isKiosk) {
        panel.appendChild(el('p', 'hint', 'Your work is saved to this shared station for your teacher\'s class export.'));
      } else if (!itemCount) {
        panel.appendChild(el('p', 'hint', 'Answer at least 1 problem to save a results file. You can save your Math Backpack anytime to pick up where you left off.'));
      }
      var statusLine = el('p', 'hint', state.zenFinishStatus || '');
      statusLine.id = 'mpw-zen-finish-status';
      statusLine.setAttribute('role', 'status');
      statusLine.setAttribute('aria-live', 'polite');

      var dlJsonBtn = el('button', isKiosk ? 'pw-btn' : 'pw-btn pw-btn-primary', alreadySaved ? 'Work saved (.json)' : 'Save my work (.json)');
      dlJsonBtn.type = 'button';
      dlJsonBtn.id = 'mpw-zen-finish-work';
      dlJsonBtn.disabled = !canSaveNewWork;
      dlJsonBtn.addEventListener('click', function () {
        if ($('mpw-export-json')) $('mpw-export-json').click();
        state.zenFinishStatus = ($('mpw-export-status') && $('mpw-export-status').textContent) || 'Saved your math results file (.json).';
        renderZenFinishPanel();
        var workNow = $('mpw-zen-finish-work');
        if (workNow && !workNow.disabled) focusEl(workNow);
        else focusEl($('mpw-zen-finish-close'));
      });
      var dlBpBtn = el('button', 'pw-btn', 'Save Math Backpack (.json)');
      dlBpBtn.type = 'button';
      dlBpBtn.id = 'mpw-zen-finish-backpack';
      dlBpBtn.addEventListener('click', function () {
        if ($('mpw-export-backpack')) $('mpw-export-backpack').click();
        state.zenFinishStatus = ($('mpw-export-status') && $('mpw-export-status').textContent) || 'Saved your Math Backpack (.json).';
        var stEl = $('mpw-zen-finish-status');
        if (stEl) stEl.textContent = state.zenFinishStatus;
      });
      var openResBtn = el('button', 'pw-btn', 'Open in Add up results');
      openResBtn.type = 'button';
      openResBtn.id = 'mpw-zen-finish-results';
      openResBtn.disabled = !canSaveNewWork;
      openResBtn.addEventListener('click', function () {
        if ($('mpw-send-results')) $('mpw-send-results').click();
      });
      var keepBtn = el('button', 'pw-btn pw-btn-quiet', 'Keep practicing');
      keepBtn.type = 'button';
      keepBtn.id = 'mpw-zen-finish-close';
      keepBtn.addEventListener('click', function () {
        state.zenFinishOpen = false;
        state.zenFinishStatus = '';
        renderZenFinishPanel();
        if (saveBtn && typeof saveBtn.focus === 'function') {
          try { saveBtn.focus({ preventScroll: true }); } catch (_) {}
        }
      });

      var sActs = el('div', 'pw-alert-actions');
      if (isKiosk) {
        var kioskDoneBtn = el('button', 'pw-btn pw-btn-primary', "I'm Done — Next Student (Saved to Station)");
        kioskDoneBtn.type = 'button';
        kioskDoneBtn.id = 'mpw-zen-kiosk-done';
        kioskDoneBtn.addEventListener('click', function () {
          switchBackToKioskPicker();
        });
        sActs.appendChild(kioskDoneBtn);
        sActs.appendChild(keepBtn);
        panel.appendChild(sActs);

        var tFold = el('details', 'mpw-kiosk-teacher-fold');
        tFold.appendChild(el('summary', '', 'Teacher individual file options'));
        tFold.appendChild(el('p', 'hint', 'Use the Kiosk picker to download the whole group together. Saving one file here closes this student\'s current station window.'));
        var tActs = el('div', 'pw-alert-actions');
        tActs.appendChild(dlJsonBtn);
        tActs.appendChild(dlBpBtn);
        tActs.appendChild(openResBtn);
        tFold.appendChild(tActs);
        panel.appendChild(tFold);
      } else {
        sActs.appendChild(dlJsonBtn);
        sActs.appendChild(dlBpBtn);
        sActs.appendChild(openResBtn);
        sActs.appendChild(keepBtn);
        panel.appendChild(sActs);
      }
      panel.appendChild(statusLine);
    }

    function moveHomeLangPicker(toZen) {
      if (!homeLangBoxEl || !homeLangHomeParent) return;
      var zenOpts = $('mpw-zen-tools') && $('mpw-zen-tools').querySelector('.pw-zen-options');
      if (toZen) {
        if (zenOpts && homeLangBoxEl.parentNode !== zenOpts) {
          zenOpts.appendChild(homeLangBoxEl);
        }
      } else if (homeLangBoxEl.parentNode !== homeLangHomeParent) {
        if (homeLangNextSibling && homeLangNextSibling.parentNode === homeLangHomeParent) {
          homeLangHomeParent.insertBefore(homeLangBoxEl, homeLangNextSibling);
        } else {
          homeLangHomeParent.appendChild(homeLangBoxEl);
        }
      }
    }

    function setZenMode(on) {
      state.zenMode = !!on;
      if (!state.zenMode) {
        state.zenFinishOpen = false;
        if (state.welcomeGate) {
          state.welcomeGate = false;
          renderStage();
        }
      }
      if (speech) speech.moveControls(state.zenMode);
      moveHomeLangPicker(state.zenMode);
      document.body.classList.toggle('pw-zen-mode', state.zenMode);
      var picking = !!(roster.length && !state.kioskActiveCode);
      if ($('mpw-zen-bar')) $('mpw-zen-bar').hidden = !state.zenMode || picking;
      if ($('mpw-stage-section')) $('mpw-stage-section').hidden = picking;
      if ($('mpw-start-section')) $('mpw-start-section').hidden = state.zenMode;
      if ($('mpw-start-fold')) $('mpw-start-fold').hidden = state.zenMode;
      if ($('mpw-enter-zen')) $('mpw-enter-zen').setAttribute('aria-pressed', state.zenMode ? 'true' : 'false');
      if ($('mpw-toggle-zen')) $('mpw-toggle-zen').setAttribute('aria-expanded', state.zenMode ? 'false' : 'true');
      if ($('mpw-teacher-exit-fold')) $('mpw-teacher-exit-fold').open = false;
      if ($('mpw-zen-switch')) $('mpw-zen-switch').hidden = !(state.kioskRoster && state.kioskRoster.length);
      updateUsageStrip();
      updateMailboxUi();
      renderZenFinishPanel();
    }

    function startPlacementFlow(opts) {
      markActive();
      closeDrawers();
      state.welcomeGate = false;
      state.mode = 'placement';
      var rawBand = opts && typeof opts === 'object' && opts.band ? String(opts.band).trim().toLowerCase() : (bootBand || 'k2');
      var bandArg = (rawBand === 'k2' || rawBand === 'g35' || rawBand === 'g612') ? rawBand : 'k2';
      state.placement = engine.startPlacement({ band: bandArg });
      var plCount = Math.max(1, ((state.placement && state.placement.items && state.placement.items.length) || 12) - (Number(state.placement && state.placement.startIdx) || 0));
      setFeedback('Answer up to ' + plCount + ' quick visual math items (stops early once we find your starting step).', '');
      renderAll();
      focusMathHeading('mpw-stage-heading');
      var firstPlItem = state.placement && state.placement.items && state.placement.items[state.placement.idx];
      if (state.autoRead && firstPlItem) {
        speakText(firstPlItem.prompt);
      }
    }

    function loadNextPractice(opts) {
      state.mode = 'practice';
      state.placement = null;
      var step = (opts && opts.step) || profile.currentStep || 1;
      var extraItems = state.freshItemsByStep[step] || null;
      var pick = engine.pickNextItem(profile, {
        step: step,
        extraItems: extraItems,
        reviewKey: opts && opts.reviewKey,
        skipReviews: opts && opts.skipReviews,
        excludeItemId: opts && opts.excludeItemId,
        excludeWord: opts && opts.excludeWord,
      });
      if (!pick) return;
      state.activeStep = pick.step;
      state.activeItem = pick.item;
      state.branchState = engine.createBranchState(pick.item, pick.step);
      state.mathLessonStep = 0;
      state.lastMisconception = null;
      state.supportsUsed = [];
      renderAll();
      if (opts && opts.focusHeading) focusMathHeading('mpw-stage-heading');
      if (!state.welcomeGate && state.autoRead && pick.item && pick.item.prompt) speakText(pick.item.prompt);
    }

    function dismissMathCelebration() {
      if (!state.celebration) return;
      state.celebration = null;
      renderCelebration();
      loadNextPractice({ step: profile.currentStep, focusHeading: true });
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
      cont.id = 'mpw-celebration-continue';
      cont.addEventListener('click', dismissMathCelebration);
      var listenCelBtn = el('button', 'pw-btn pw-btn-quiet', 'Listen');
      listenCelBtn.type = 'button';
      listenCelBtn.id = 'mpw-celebration-listen';
      listenCelBtn.setAttribute('data-mpw-celebration-listen', 'true');
      listenCelBtn.addEventListener('click', function () {
        markActive();
        speakText(c.title + ' ' + c.body, 'en');
      });
      var certBtn = el('button', 'pw-btn pw-btn-quiet', 'Preview Milestone Certificate');
      certBtn.type = 'button';
      certBtn.addEventListener('click', function () {
        if (state.zenMode) {
          closeDrawers('progress');
          state.progressDrawerOpen = true;
          state.drawerCertStep = c.step;
          renderProgressDrawer();
        } else {
          renderPrintableCertificate(engine.buildMilestoneCertificate(profile, c.step));
        }
      });
      var capBtn = el('button', 'pw-btn', 'Try Step ' + c.step + ' Word-Problem Check');
      capBtn.type = 'button';
      capBtn.addEventListener('click', function () {
        state.celebration = null;
        renderCelebration();
        state.activeStep = c.step;
        openCapstone();
      });
      actions.appendChild(cont);
      actions.appendChild(listenCelBtn);
      actions.appendChild(capBtn);
      actions.appendChild(certBtn);
      card.appendChild(actions);
      host.appendChild(card);
      focusEl(cont);
      if (state.autoRead && state.hadUserGesture && !c._autoSpoken) {
        c._autoSpoken = true;
        speakText(c.title + ' ' + c.body, 'en');
      }
    }

    function buildSecondaryCraSvg(item, ms, opts) {
      if (!item || !ms || typeof document.createElementNS !== 'function') return null;
      var stepNum = Number(ms.step) || 0;
      var kind = String(ms.modelKind || '').trim();
      if (!kind) {
        if (stepNum === 14) kind = 'double_number_line';
        else if (stepNum === 15) kind = 'coordinate_plane';
        else if (stepNum === 16) kind = 'geometry_area_volume';
        else if (stepNum === 17) kind = 'data_dot_plot';
      }
      if (kind !== 'double_number_line' && kind !== 'coordinate_plane' && kind !== 'geometry_area_volume' && kind !== 'data_dot_plot') {
        return null;
      }
      var reveal = Boolean(opts && opts.revealAnswer);
      var phaseName = String((opts && opts.phase) || (reveal ? 'micro_lesson' : 'standard')).toLowerCase();
      var showGuidedCue = reveal || phaseName === 'guided' || phaseName === 'micro_lesson';
      var ns = 'http://www.w3.org/2000/svg';
      var svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('role', 'img');
      svg.setAttribute('focusable', 'false');
      svg.setAttribute('class', 'mpw-cra-svg');
      svg.setAttribute('data-cra-model', kind);
      svg.setAttribute('data-cra-step', String(stepNum));
      svg.setAttribute('data-cra-phase', phaseName);
      svg.setAttribute('data-cra-reveal', reveal ? 'true' : 'false');

      function add(tag, attrs, text) {
        var n = document.createElementNS(ns, tag);
        if (attrs) {
          Object.keys(attrs).forEach(function (k) {
            if (attrs[k] != null) n.setAttribute(k, String(attrs[k]));
          });
        }
        if (text != null) n.textContent = String(text);
        svg.appendChild(n);
        return n;
      }

      var act = String(item.activity || '');
      var promptLc = String(item.prompt || '').toLowerCase();

      if (kind === 'double_number_line') {
        svg.setAttribute('viewBox', '0 0 420 152');
        add('rect', { x: 2, y: 2, width: 416, height: 148, rx: 10, class: 'mpw-cra-bg' });

        var topTitle = 'Quantity A';
        var botTitle = 'Quantity B';
        var marks = []; // { x, top, bot, unknown }
        var scaleFactorTxt = '';
        var scaleDir = 'right';
        var ariaDesc = '';

        if (act === 'manip_fraction_bars' && Array.isArray(item.referenceBars) && item.referenceBars[0]) {
          var rb = item.referenceBars[0];
          topTitle = 'Part';
          botTitle = 'Whole';
          var ansTop = reveal ? String(item.targetNum) : '?';
          var baseDen = Number(rb.den) || 1;
          var tgtDen = Number(item.targetDen) || baseDen;
          if (tgtDen >= baseDen && baseDen > 0) {
            var multK = tgtDen / baseDen;
            scaleFactorTxt = '× ' + (Number.isInteger(multK) ? multK : Number(multK.toFixed(2)));
            scaleDir = 'right';
          } else if (tgtDen > 0) {
            var divK = baseDen / tgtDen;
            scaleFactorTxt = '÷ ' + (Number.isInteger(divK) ? divK : Number(divK.toFixed(2)));
            scaleDir = 'right';
          }
          marks = [
            { x: 96, top: '0', bot: '0', unknown: false },
            { x: 214, top: String(rb.num), bot: String(rb.den), unknown: false },
            { x: 344, top: ansTop, bot: String(item.targetDen), unknown: !reveal },
          ];
          ariaDesc = 'Double number line aligned at 0 showing base ratio ' + rb.num + ' to ' + rb.den
            + ' scaled to ' + item.targetDen + ' with target ' + ansTop + '.';
        } else if (act === 'manip_balance_scale') {
          var a14 = Number(item.a) || 3;
          var c14 = Number(item.c) || 18;
          var x14 = Number.isFinite(Number(item.targetX)) ? Number(item.targetX) : (c14 / a14);
          topTitle = promptLc.indexOf('$') >= 0 || promptLc.indexOf('cost') >= 0 ? 'Cost ($)' : (promptLc.indexOf('mile') >= 0 ? 'Miles' : 'Total');
          botTitle = promptLc.indexOf('ticket') >= 0 ? 'Tickets' : (promptLc.indexOf('hour') >= 0 ? 'Hours' : 'Groups');
          var unitVal = reveal ? String(x14) : '?';
          scaleFactorTxt = '÷ ' + a14;
          scaleDir = 'left';
          marks = [
            { x: 96, top: '0', bot: '0', unknown: false },
            { x: 196, top: unitVal, bot: '1', unknown: !reveal },
            { x: 344, top: String(c14), bot: String(a14), unknown: false },
          ];
          ariaDesc = 'Double number line aligned at 0 showing ' + c14 + ' across ' + a14 + ' ' + botTitle.toLowerCase()
            + ' with unit rate for 1 shown as ' + unitVal + '.';
        } else {
          var r14 = Number(item.targetRows || item.factorA) || 3;
          var c14b = Number(item.targetCols || item.factorB) || 4;
          topTitle = promptLc.indexOf('cup') >= 0 ? 'Cups' : 'Total';
          botTitle = promptLc.indexOf('batch') >= 0 ? 'Batches' : 'Groups';
          var prodVal = reveal ? String(r14 * c14b) : '?';
          scaleFactorTxt = '× ' + c14b;
          scaleDir = 'right';
          marks = [
            { x: 96, top: '0', bot: '0', unknown: false },
            { x: 186, top: String(r14), bot: '1', unknown: false },
            { x: 344, top: prodVal, bot: String(c14b), unknown: !reveal },
          ];
          ariaDesc = 'Double number line aligned at 0 showing ' + r14 + ' per 1 scaled to ' + c14b
            + ' with total ' + prodVal + '.';
        }

        svg.setAttribute('aria-label', ariaDesc);
        add('text', { x: 14, y: 22, class: 'mpw-cra-label-muted' }, 'Double Number Line · Align 0 & scale both lines');
        add('text', { x: 14, y: 66, class: 'mpw-cra-label-strong' }, topTitle);
        add('text', { x: 14, y: 118, class: 'mpw-cra-label-strong' }, botTitle);

        // Parallel rays with arrowheads
        add('line', { x1: 88, y1: 62, x2: 392, y2: 62, class: 'mpw-cra-axis' });
        add('polygon', { points: '392,57 402,62 392,67', class: 'mpw-cra-arrow' });
        add('line', { x1: 88, y1: 114, x2: 392, y2: 114, class: 'mpw-cra-axis' });
        add('polygon', { points: '392,109 402,114 392,119', class: 'mpw-cra-arrow' });

        // Vertical alignment guides and labels
        marks.forEach(function (mk) {
          add('line', { x1: mk.x, y1: 62, x2: mk.x, y2: 114, class: mk.unknown ? 'mpw-cra-dashed-accent' : 'mpw-cra-dashed' });
          add('line', { x1: mk.x, y1: 55, x2: mk.x, y2: 69, class: 'mpw-cra-axis' });
          add('line', { x1: mk.x, y1: 107, x2: mk.x, y2: 121, class: 'mpw-cra-axis' });
          if (mk.unknown) {
            add('rect', { x: mk.x - 18, y: 31, width: 36, height: 22, rx: 6, class: 'mpw-cra-box-accent' });
            add('text', { x: mk.x, y: 46, 'text-anchor': 'middle', class: 'mpw-cra-label-accent' }, mk.top);
          } else {
            add('text', { x: mk.x, y: 47, 'text-anchor': 'middle', class: 'mpw-cra-label-strong' }, mk.top);
          }
          add('text', { x: mk.x, y: 138, 'text-anchor': 'middle', class: 'mpw-cra-label-strong' }, mk.bot);
        });

        // Curved scale jump arc between second and third marks
        if (marks.length >= 3) {
          var xLeft = marks[1].x;
          var xRight = marks[2].x;
          var midX = Math.round((xLeft + xRight) / 2);
          add('path', {
            d: 'M ' + xLeft + ' 76 Q ' + midX + ' 96 ' + xRight + ' 76',
            fill: 'none',
            class: 'mpw-cra-dashed-accent',
          });
          if (showGuidedCue && scaleFactorTxt) {
            if (scaleDir === 'left') {
              add('polygon', {
                points: (xLeft + 8) + ',74 ' + xLeft + ',76 ' + (xLeft + 5) + ',83',
                class: 'mpw-cra-arrow-accent',
                'data-cra-scale-dir': 'left',
              });
            } else {
              add('polygon', {
                points: (xRight - 8) + ',74 ' + xRight + ',76 ' + (xRight - 5) + ',83',
                class: 'mpw-cra-arrow-accent',
                'data-cra-scale-dir': 'right',
              });
            }
            add('rect', { x: midX - 24, y: 81, width: 48, height: 20, rx: 5, class: 'mpw-cra-box-accent' });
            add('text', {
              x: midX,
              y: 95,
              'text-anchor': 'middle',
              class: 'mpw-cra-label-accent',
              'data-cra-scale-factor': scaleFactorTxt,
            }, scaleFactorTxt);
          } else {
            add('text', { x: midX, y: 95, 'text-anchor': 'middle', class: 'mpw-cra-label-muted' }, 'same scale');
          }
        }
        return svg;
      }

      if (kind === 'coordinate_plane') {
        svg.setAttribute('viewBox', '0 0 420 184');
        add('rect', { x: 2, y: 2, width: 416, height: 180, rx: 10, class: 'mpw-cra-bg' });

        // Light gridlines
        for (var gx = 56; gx <= 368; gx += 32) {
          add('line', { x1: gx, y1: 24, x2: gx, y2: 164, class: 'mpw-cra-grid' });
        }
        for (var gy = 30; gy <= 158; gy += 26) {
          add('line', { x1: 42, y1: gy, x2: 382, y2: gy, class: 'mpw-cra-grid' });
        }

        if (act === 'manip_number_line') {
          var startY = Number.isFinite(Number(item.start)) ? Number(item.start) : -3;
          var endY = Number.isFinite(Number(item.targetValue)) ? Number(item.targetValue) : 3;
          var riseAmt = endY - startY;
          var riseTxt = (riseAmt >= 0 ? '+' : '−') + Math.abs(riseAmt);
          var landTxt = reveal ? String(endY) : '?';
          svg.setAttribute('aria-label', 'Coordinate y-axis starting at (0, ' + startY + ') with vertical rise ' + riseTxt + ' landing at (0, ' + landTxt + ').');
          add('text', { x: 14, y: 19, class: 'mpw-cra-label-muted' }, 'Coordinate Plane · Vertical rise along y-axis');
          // Axes centered so negative & positive y are both visible
          add('line', { x1: 42, y1: 96, x2: 382, y2: 96, class: 'mpw-cra-axis' });
          add('line', { x1: 184, y1: 24, x2: 184, y2: 166, class: 'mpw-cra-axis' });
          add('text', { x: 386, y: 100, class: 'mpw-cra-label-strong' }, 'x');
          add('text', { x: 192, y: 30, class: 'mpw-cra-label-strong' }, 'y');
          add('text', { x: 170, y: 110, 'text-anchor': 'end', class: 'mpw-cra-label-muted' }, '0');

          var maxAbsY = Math.max(4, Math.abs(startY), Math.abs(endY));
          var startPy = Math.round(96 - (startY / maxAbsY) * 52);
          var endPy = Math.round(96 - (endY / maxAbsY) * 52);
          if (endPy !== startPy) {
            var goingUp = endPy < startPy;
            add('line', {
              x1: 184,
              y1: startPy,
              x2: 184,
              y2: goingUp ? (endPy + 6) : (endPy - 6),
              class: 'mpw-cra-dashed-accent',
            });
            add('polygon', {
              points: goingUp
                ? ('179,' + (endPy + 10) + ' 184,' + endPy + ' 189,' + (endPy + 10))
                : ('179,' + (endPy - 10) + ' 184,' + endPy + ' 189,' + (endPy - 10)),
              class: 'mpw-cra-arrow-accent',
              'data-rise-dir': goingUp ? 'up' : 'down',
            });
          }
          add('circle', { cx: 184, cy: startPy, r: 5.5, class: 'mpw-cra-dot', 'data-cra-start-y': String(startPy) });
          add('text', { x: 198, y: startPy + 4, class: 'mpw-cra-label-strong' }, 'Start (0, ' + startY + ')');
          add('circle', { cx: 184, cy: endPy, r: 6, class: reveal ? 'mpw-cra-dot' : 'mpw-cra-dot-unknown', 'data-cra-end-y': String(endPy) });
          add('text', { x: 198, y: endPy + 4, class: 'mpw-cra-label-accent' }, 'Land (0, ' + landTxt + ')');
          add('rect', { x: 66, y: 54, width: 98, height: 24, rx: 6, class: 'mpw-cra-box-accent', 'data-cra-rise-pill': '1' });
          add('text', { x: 115, y: 70, 'text-anchor': 'middle', class: 'mpw-cra-label-accent' }, 'rise = ' + riseTxt);
          return svg;
        }

        var a15 = Number(item.a) || 2;
        var b15 = Number(item.b) || 0;
        var c15 = Number(item.c) || 12;
        var x15 = Number.isFinite(Number(item.targetX)) ? Number(item.targetX) : ((c15 - b15) / a15);

        if (b15 === 0) {
          var slopeVal = reveal ? String(x15) : '?';
          svg.setAttribute('aria-label', 'Coordinate plane slope triangle from (0, 0) with horizontal run ' + a15 + ' and vertical rise ' + c15 + '. Slope m = ' + slopeVal + '.');
          add('text', { x: 14, y: 19, class: 'mpw-cra-label-muted' }, 'Coordinate Plane · Slope Triangle (m = rise ÷ run)');
          add('line', { x1: 68, y1: 148, x2: 382, y2: 148, class: 'mpw-cra-axis' });
          add('line', { x1: 88, y1: 24, x2: 88, y2: 164, class: 'mpw-cra-axis' });
          add('text', { x: 388, y: 152, class: 'mpw-cra-label-strong' }, 'x');
          add('text', { x: 96, y: 30, class: 'mpw-cra-label-strong' }, 'y');
          add('text', { x: 76, y: 162, 'text-anchor': 'end', class: 'mpw-cra-label-muted' }, '0');

          // Line from origin (88, 148) to (256, 48)
          add('line', { x1: 88, y1: 148, x2: 280, y2: 34, class: 'mpw-cra-line' });
          add('line', { x1: 88, y1: 148, x2: 256, y2: 148, class: 'mpw-cra-dashed-accent' });
          add('line', { x1: 256, y1: 148, x2: 256, y2: 48, class: 'mpw-cra-dashed-accent' });
          add('rect', { x: 246, y: 138, width: 10, height: 10, fill: 'none', class: 'mpw-cra-axis' });
          add('circle', { cx: 88, cy: 148, r: 5, class: 'mpw-cra-dot' });
          add('circle', { cx: 256, cy: 48, r: 5.5, class: 'mpw-cra-dot' });
          add('text', { x: 172, y: 166, 'text-anchor': 'middle', class: 'mpw-cra-label-accent' }, 'run = ' + a15);
          add('text', { x: 266, y: 102, class: 'mpw-cra-label-accent' }, 'rise = ' + c15);
          add('rect', { x: 274, y: 122, width: 132, height: 24, rx: 6, class: 'mpw-cra-box-accent' });
          add('text', { x: 340, y: 138, 'text-anchor': 'middle', class: 'mpw-cra-label-accent' }, 'slope m = ' + slopeVal);
          return svg;
        }

        var eqSign = b15 >= 0 ? ('+ ' + b15) : ('− ' + Math.abs(b15));
        var ptLabel = reveal ? ('(' + x15 + ', ' + c15 + ')') : ('(?, ' + c15 + ')');
        svg.setAttribute('aria-label', 'Coordinate graph of line y = ' + a15 + 'x ' + eqSign + ' with y-intercept (0, ' + b15 + '), slope rise +' + a15 + ' per run 1, and target point ' + ptLabel + '.');
        add('text', { x: 14, y: 19, class: 'mpw-cra-label-muted' }, 'Coordinate Plane · Line y = ' + a15 + 'x ' + eqSign);

        var xAxisY = b15 < 0 ? 120 : 148;
        var yIntPy = b15 < 0 ? 142 : 114;
        var rayX2 = 314;
        var rayY2 = 34;
        var slopePx = (rayY2 - yIntPy) / (rayX2 - 88);
        var refX = 160;
        var refY = Number((yIntPy + (refX - 88) * slopePx).toFixed(2));
        var tgtX = 286;
        var tgtY = Number((yIntPy + (tgtX - 88) * slopePx).toFixed(2));

        add('line', { x1: 42, y1: xAxisY, x2: 382, y2: xAxisY, class: 'mpw-cra-axis' });
        add('line', { x1: 88, y1: 24, x2: 88, y2: 164, class: 'mpw-cra-axis' });
        add('text', { x: 388, y: xAxisY + 4, class: 'mpw-cra-label-strong' }, 'x');
        add('text', { x: 96, y: 30, class: 'mpw-cra-label-strong' }, 'y');
        add('text', { x: 78, y: xAxisY + 14, 'text-anchor': 'end', class: 'mpw-cra-label-muted' }, '0');

        // Horizontal target line y = c
        add('line', { x1: 88, y1: tgtY, x2: tgtX, y2: tgtY, class: 'mpw-cra-dashed' });
        add('text', { x: 80, y: tgtY + 4, 'text-anchor': 'end', class: 'mpw-cra-label-strong' }, 'y=' + c15);

        // Linear ray + slope triangle from y-intercept (collinear vertices on drawn ray)
        add('line', { x1: 88, y1: yIntPy, x2: rayX2, y2: rayY2, class: 'mpw-cra-line', 'data-cra-ray': '1' });
        add('line', { x1: 88, y1: yIntPy, x2: refX, y2: yIntPy, class: 'mpw-cra-dashed-accent' });
        add('line', { x1: refX, y1: yIntPy, x2: refX, y2: refY, class: 'mpw-cra-dashed-accent', 'data-cra-slope-rise': '1' });
        add('circle', { cx: 88, cy: yIntPy, r: 5.5, class: 'mpw-cra-dot' });
        add('text', { x: 80, y: yIntPy + 4, 'text-anchor': 'end', class: 'mpw-cra-label-strong' }, '(0,' + b15 + ')');
        add('text', { x: 124, y: yIntPy + 14, 'text-anchor': 'middle', class: 'mpw-cra-label-accent', 'data-cra-run-label': '1' }, 'run +1');
        add('text', { x: refX + 6, y: Math.round((yIntPy + refY) / 2) + 4, class: 'mpw-cra-label-accent' }, 'rise +' + a15);

        add('circle', { cx: tgtX, cy: tgtY, r: 6, class: reveal ? 'mpw-cra-dot' : 'mpw-cra-dot-unknown', 'data-cra-target-pt': '1' });
        add('text', { x: tgtX + 10, y: tgtY + 4, class: 'mpw-cra-label-accent' }, ptLabel);
        return svg;
      }

      if (kind === 'geometry_area_volume') {
        svg.setAttribute('viewBox', '0 0 420 156');
        add('rect', { x: 2, y: 2, width: 416, height: 152, rx: 10, class: 'mpw-cra-bg' });

        if (act === 'manip_area_model' && item.task === 'partial') {
          var baseB = Number(item.factorA) || 24;
          var heightH = Number(item.factorB) || 5;
          var volTxt = reveal ? (String(baseB * heightH) + ' cm³') : '? cm³';
          svg.setAttribute('aria-label', 'Rectangular prism sketch with base area ' + baseB + ' square centimeters, height ' + heightH + ' centimeters, and volume ' + volTxt + '.');
          add('text', { x: 14, y: 20, class: 'mpw-cra-label-muted' }, 'Geometry · Rectangular Prism Volume (V = B × h)');
          // Isometric 3D prism
          add('polygon', { points: '104,54 224,54 260,34 140,34', class: 'mpw-cra-box' });
          add('polygon', { points: '224,54 260,34 260,114 224,134', class: 'mpw-cra-box' });
          add('rect', { x: 104, y: 54, width: 120, height: 80, class: 'mpw-cra-box' });
          // Highlighted base layer
          add('polygon', { points: '104,116 224,116 260,96 260,114 224,134 104,134', class: 'mpw-cra-box-fill' });
          add('text', { x: 164, y: 129, 'text-anchor': 'middle', class: 'mpw-cra-label-strong' }, 'Base B = ' + baseB + ' sq cm');
          add('text', { x: 272, y: 84, class: 'mpw-cra-label-strong' }, 'h = ' + heightH + ' cm');
          add('rect', { x: 274, y: 108, width: 132, height: 26, rx: 6, class: 'mpw-cra-box-accent' });
          add('text', { x: 340, y: 125, 'text-anchor': 'middle', class: 'mpw-cra-label-accent' }, 'V = ' + volTxt);
          return svg;
        }

        if (act === 'manip_area_model') {
          var sideA = Number(item.factorA) || 12;
          var sideB = Number(item.factorB) || 15;
          var areaTxt = reveal ? (String(sideA * sideB) + ' sq cm') : '? sq cm';
          svg.setAttribute('aria-label', 'Rectangle diagram with side lengths ' + sideA + ' cm and ' + sideB + ' cm and area ' + areaTxt + '.');
          add('text', { x: 14, y: 20, class: 'mpw-cra-label-muted' }, 'Geometry · Rectangle Area (A = length × width)');
          add('rect', { x: 108, y: 46, width: 196, height: 86, rx: 4, class: 'mpw-cra-box-fill' });
          // Subtle decomposition dashed lines
          add('line', { x1: 232, y1: 46, x2: 232, y2: 132, class: 'mpw-cra-dashed' });
          add('line', { x1: 108, y1: 102, x2: 304, y2: 102, class: 'mpw-cra-dashed' });
          add('text', { x: 206, y: 39, 'text-anchor': 'middle', class: 'mpw-cra-label-strong' }, sideB + ' cm');
          add('text', { x: 96, y: 93, 'text-anchor': 'end', class: 'mpw-cra-label-strong' }, sideA + ' cm');
          add('rect', { x: 144, y: 74, width: 124, height: 26, rx: 6, class: 'mpw-cra-box-accent' });
          add('text', { x: 206, y: 91, 'text-anchor': 'middle', class: 'mpw-cra-label-accent' }, 'Area = ' + areaTxt);
          return svg;
        }

        var a16 = Number(item.a) || 2;
        var b16 = Number(item.b) || 4;
        var c16 = Number(item.c) || 18;
        var x16 = Number.isFinite(Number(item.targetX)) ? Number(item.targetX) : ((c16 - b16) / a16);
        var unkSide = reveal ? String(x16) : '?';

        if (a16 === 1) {
          var isRightAngle = c16 === 90;
          var isStraightAngle = c16 === 180;
          var unkDeg = reveal ? (String(x16) + '°') : '?°';
          var angleTitle = isRightAngle
            ? ('Complementary Angles (x + ' + b16 + '° = 90°)')
            : (isStraightAngle
              ? ('Supplementary Angles (x + ' + b16 + '° = 180°)')
              : ('Angle Pair (x + ' + b16 + '° = ' + c16 + '°)'));
          svg.setAttribute('aria-label', 'Angle-pair diagram with known angle ' + b16 + ' degrees, unknown angle ' + unkDeg + ', and total ' + c16 + ' degrees.');
          add('text', { x: 14, y: 20, class: 'mpw-cra-label-muted' }, 'Geometry · ' + angleTitle);
          if (isRightAngle) {
            var vxR = 132;
            var vyR = 128;
            var degClamped = Math.max(20, Math.min(70, b16));
            var radR = (degClamped * Math.PI) / 180;
            var rxR = Math.round(vxR + Math.cos(radR) * 108);
            var ryR = Math.round(vyR - Math.sin(radR) * 86);
            add('line', { x1: vxR, y1: vyR, x2: 274, y2: vyR, class: 'mpw-cra-axis', 'data-cra-shape': 'angle-pair' });
            add('line', { x1: vxR, y1: vyR, x2: vxR, y2: 36, class: 'mpw-cra-axis' });
            add('rect', { x: vxR, y: vyR - 14, width: 14, height: 14, fill: 'none', class: 'mpw-cra-axis' });
            add('line', { x1: vxR, y1: vyR, x2: rxR, y2: ryR, class: 'mpw-cra-line' });
            add('path', { d: 'M ' + (vxR + 46) + ' ' + vyR + ' A 46 46 0 0 0 ' + vxR + ' ' + (vyR - 46), fill: 'none', class: 'mpw-cra-dashed-accent' });
            add('circle', { cx: vxR, cy: vyR, r: 4.5, class: 'mpw-cra-dot' });
            add('text', { x: vxR + 62, y: vyR - 10, class: 'mpw-cra-label-strong' }, b16 + '°');
            add('text', { x: vxR + 18, y: vyR - 64, class: 'mpw-cra-label-accent' }, 'x = ' + unkDeg);
          } else {
            var vxS = 186;
            var vyS = 124;
            var fracS = Math.max(0.22, Math.min(0.78, b16 / Math.max(1, c16)));
            var radS = fracS * Math.PI;
            var rxS = Math.round(vxS + Math.cos(radS) * 90);
            var ryS = Math.round(vyS - Math.sin(radS) * 82);
            add('line', { x1: 68, y1: vyS, x2: 294, y2: vyS, class: 'mpw-cra-axis', 'data-cra-shape': 'angle-pair' });
            add('line', { x1: vxS, y1: vyS, x2: rxS, y2: ryS, class: 'mpw-cra-line' });
            add('path', { d: 'M ' + (vxS + 48) + ' ' + vyS + ' A 48 48 0 0 0 ' + (vxS - 48) + ' ' + vyS, fill: 'none', class: 'mpw-cra-dashed-accent' });
            add('circle', { cx: vxS, cy: vyS, r: 4.5, class: 'mpw-cra-dot' });
            add('text', { x: vxS + 56, y: vyS - 18, class: 'mpw-cra-label-strong' }, b16 + '°');
            add('text', { x: vxS - 64, y: vyS - 26, 'text-anchor': 'middle', class: 'mpw-cra-label-accent' }, 'x = ' + unkDeg);
          }
          add('rect', { x: 300, y: 68, width: 108, height: 26, rx: 6, class: 'mpw-cra-box-accent' });
          add('text', { x: 354, y: 85, 'text-anchor': 'middle', class: 'mpw-cra-label-strong' }, 'Total = ' + c16 + '°');
          return svg;
        }

        if (a16 === 2) {
          var knownW = b16 / 2;
          svg.setAttribute('aria-label', 'Rectangle perimeter sketch with total perimeter ' + c16 + ', two known sides of width ' + knownW + ', and unknown length ' + unkSide + '.');
          add('text', { x: 14, y: 20, class: 'mpw-cra-label-muted' }, 'Geometry · Rectangle Perimeter (2x + ' + b16 + ' = ' + c16 + ')');
          add('rect', { x: 104, y: 48, width: 176, height: 78, rx: 4, class: 'mpw-cra-box-fill' });
          add('text', { x: 192, y: 41, 'text-anchor': 'middle', class: 'mpw-cra-label-accent' }, 'x = ' + unkSide);
          add('text', { x: 192, y: 143, 'text-anchor': 'middle', class: 'mpw-cra-label-accent' }, 'x = ' + unkSide);
          add('text', { x: 94, y: 91, 'text-anchor': 'end', class: 'mpw-cra-label-strong' }, String(knownW));
          add('text', { x: 290, y: 91, class: 'mpw-cra-label-strong' }, String(knownW));
          add('rect', { x: 306, y: 74, width: 102, height: 26, rx: 6, class: 'mpw-cra-box-accent' });
          add('text', { x: 357, y: 91, 'text-anchor': 'middle', class: 'mpw-cra-label-strong' }, 'P = ' + c16);
          return svg;
        }

        // 3 equal sides + 1 known base (quadrilateral perimeter)
        svg.setAttribute('aria-label', 'Quadrilateral perimeter sketch with three equal unknown sides labeled ' + unkSide + ', one known side of ' + b16 + ' cm, and total perimeter ' + c16 + ' cm.');
        add('text', { x: 14, y: 20, class: 'mpw-cra-label-muted' }, 'Geometry · Polygon Perimeter (' + a16 + 'x + ' + b16 + ' = ' + c16 + ')');
        add('polygon', { points: '132,48 232,48 268,124 96,124', class: 'mpw-cra-box-fill' });
        add('text', { x: 182, y: 41, 'text-anchor': 'middle', class: 'mpw-cra-label-accent' }, 'x = ' + unkSide);
        add('text', { x: 102, y: 88, 'text-anchor': 'end', class: 'mpw-cra-label-accent' }, 'x');
        add('text', { x: 262, y: 88, class: 'mpw-cra-label-accent' }, 'x');
        add('text', { x: 182, y: 142, 'text-anchor': 'middle', class: 'mpw-cra-label-strong' }, b16 + ' cm');
        add('rect', { x: 294, y: 74, width: 114, height: 26, rx: 6, class: 'mpw-cra-box-accent' });
        add('text', { x: 351, y: 91, 'text-anchor': 'middle', class: 'mpw-cra-label-strong' }, 'P = ' + c16 + ' cm');
        return svg;
      }

      // Step 17: data_dot_plot
      svg.setAttribute('viewBox', '0 0 420 156');
      add('rect', { x: 2, y: 2, width: 416, height: 152, rx: 10, class: 'mpw-cra-bg' });

      if (act === 'manip_number_line') {
        var isIqr = promptLc.indexOf('iqr') >= 0 || promptLc.indexOf('quartile') >= 0 || String(item.word || '').indexOf('-') >= 0;
        if (isIqr) {
          var q3Val = Number(item.start) || 32;
          var mSub = /-\s*(\d+)/.exec(String(item.word || ''));
          var q1Val = mSub ? Number(mSub[1]) : (q3Val - (Number(item.targetValue) || 14));
          var iqrTxt = reveal ? String(item.targetValue) : '?';
          svg.setAttribute('aria-label', 'Dot plot and quartile span bar from Q1 = ' + q1Val + ' to Q3 = ' + q3Val + ' with median divider and interquartile range IQR = ' + iqrTxt + '.');
          add('text', { x: 14, y: 20, class: 'mpw-cra-label-muted' }, 'Data & Statistics · Interquartile Range (IQR = Q3 − Q1)');
          add('line', { x1: 42, y1: 118, x2: 378, y2: 118, class: 'mpw-cra-axis' });
          // Sample dots showing distribution around Q1 and Q3
          [78, 128, 128, 174, 209, 209, 246, 290, 290, 336].forEach(function (dx, idx) {
            var stacked = idx > 0 && [78, 128, 128, 174, 209, 209, 246, 290, 290, 336][idx - 1] === dx;
            add('circle', { cx: dx, cy: stacked ? 95 : 107, r: 4.5, class: 'mpw-cra-dot' });
          });
          // Q1..Q3 shaded quartile box with median vertical line & "Med" label
          add('rect', { x: 128, y: 66, width: 162, height: 20, rx: 4, class: 'mpw-cra-box-fill' });
          add('line', { x1: 209, y1: 66, x2: 209, y2: 86, class: 'mpw-cra-line', 'data-cra-median': '1' });
          add('text', { x: 215, y: 80, class: 'mpw-cra-label-muted', 'data-cra-median-label': '1' }, 'Med');
          add('line', { x1: 128, y1: 60, x2: 128, y2: 124, class: 'mpw-cra-dashed-accent' });
          add('line', { x1: 290, y1: 60, x2: 290, y2: 124, class: 'mpw-cra-dashed-accent' });
          add('text', { x: 128, y: 139, 'text-anchor': 'middle', class: 'mpw-cra-label-strong' }, 'Q1 = ' + q1Val);
          add('text', { x: 290, y: 139, 'text-anchor': 'middle', class: 'mpw-cra-label-strong' }, 'Q3 = ' + q3Val);
          if (showGuidedCue) {
            add('line', { x1: 290, y1: 58, x2: 136, y2: 58, class: 'mpw-cra-dashed-accent', 'data-cra-bridge': 'iqr' });
            add('polygon', { points: '138,54 128,58 138,62', class: 'mpw-cra-arrow-accent' });
            add('rect', { x: 64, y: 28, width: 152, height: 22, rx: 6, class: 'mpw-cra-box-accent' });
            add('text', { x: 140, y: 43, 'text-anchor': 'middle', class: 'mpw-cra-label-accent', 'data-cra-bridge-label': '1' }, 'Q3 − Q1 (' + q3Val + ' − ' + q1Val + ')');
            add('rect', { x: 226, y: 28, width: 112, height: 22, rx: 6, class: 'mpw-cra-box-accent' });
            add('text', { x: 282, y: 43, 'text-anchor': 'middle', class: 'mpw-cra-label-accent' }, 'IQR = ' + iqrTxt);
          } else {
            add('rect', { x: 152, y: 32, width: 114, height: 24, rx: 6, class: 'mpw-cra-box-accent' });
            add('text', { x: 209, y: 48, 'text-anchor': 'middle', class: 'mpw-cra-label-accent' }, 'IQR = ' + iqrTxt);
          }
          return svg;
        }
        var minVal = Number(item.start) || 14;
        var mAdd = /\+\s*(\d+)/.exec(String(item.word || ''));
        var rngVal = mAdd ? Number(mAdd[1]) : (Number(item.targetValue) - minVal);
        var maxTxt = reveal ? String(item.targetValue) : '?';
        svg.setAttribute('aria-label', 'Dot plot number line starting at minimum ' + minVal + ' with range +' + rngVal + ' and maximum ' + maxTxt + '.');
        add('text', { x: 14, y: 20, class: 'mpw-cra-label-muted' }, 'Data & Statistics · Dot Plot Range (Max = Min + Range)');
        add('line', { x1: 42, y1: 116, x2: 378, y2: 116, class: 'mpw-cra-axis' });
        [92, 92, 140, 184, 224, 224, 270, 326].forEach(function (dx, idx) {
          var st = idx > 0 && [92, 92, 140, 184, 224, 224, 270, 326][idx - 1] === dx;
          add('circle', { cx: dx, cy: st ? 93 : 105, r: 4.5, class: dx === 326 && !reveal ? 'mpw-cra-dot-unknown' : 'mpw-cra-dot' });
        });
        add('line', { x1: 92, y1: 68, x2: 326, y2: 68, class: 'mpw-cra-dashed-accent' });
        add('line', { x1: 92, y1: 62, x2: 92, y2: 122, class: 'mpw-cra-axis' });
        add('line', { x1: 326, y1: 62, x2: 326, y2: 122, class: 'mpw-cra-dashed-accent' });
        add('rect', { x: 148, y: 38, width: 122, height: 24, rx: 6, class: 'mpw-cra-box-accent' });
        add('text', { x: 209, y: 54, 'text-anchor': 'middle', class: 'mpw-cra-label-accent' }, 'Range = +' + rngVal);
        add('text', { x: 92, y: 138, 'text-anchor': 'middle', class: 'mpw-cra-label-strong' }, 'Min = ' + minVal);
        add('text', { x: 326, y: 138, 'text-anchor': 'middle', class: 'mpw-cra-label-accent' }, 'Max = ' + maxTxt);
        return svg;
      }

      // Mean / Fair-Share dot plot bar (manip_balance_scale)
      var cnt17 = Math.max(2, Math.min(6, Number(item.a) || 4));
      var bonus17 = Number(item.b) || 0;
      var tot17 = Number(item.c) || 24;
      var mean17 = Number.isFinite(Number(item.targetX)) ? Number(item.targetX) : ((tot17 - bonus17) / cnt17);
      var eachTxt = reveal ? String(mean17) : '?';
      svg.setAttribute('aria-label', 'Equal-share data model showing ' + cnt17 + ' equal scores'
        + (bonus17 > 0 ? (' plus ' + bonus17 + ' bonus points') : '')
        + ' summing to ' + tot17 + ' with each score shown as ' + eachTxt + '.');
      add('text', { x: 14, y: 20, class: 'mpw-cra-label-muted' }, 'Data & Statistics · Fair-Share Mean Model (Total = ' + tot17 + ')');

      var slots = cnt17 + (bonus17 > 0 ? 1 : 0);
      var barW = Math.min(72, Math.floor(332 / slots) - 8);
      var totalW = slots * (barW + 8) - 8;
      var startX = Math.round((420 - totalW) / 2);
      for (var bi = 0; bi < cnt17; bi += 1) {
        var bx = startX + bi * (barW + 8);
        add('rect', { x: bx, y: 52, width: barW, height: 48, rx: 6, class: 'mpw-cra-box-fill' });
        add('text', { x: bx + barW / 2, y: 81, 'text-anchor': 'middle', class: 'mpw-cra-label-accent' }, eachTxt);
        add('text', { x: bx + barW / 2, y: 116, 'text-anchor': 'middle', class: 'mpw-cra-label-muted' }, 'S' + (bi + 1));
      }
      if (bonus17 > 0) {
        var bonusX = startX + cnt17 * (barW + 8);
        add('rect', { x: bonusX, y: 66, width: barW, height: 34, rx: 6, class: 'mpw-cra-box' });
        add('text', { x: bonusX + barW / 2, y: 87, 'text-anchor': 'middle', class: 'mpw-cra-label-strong' }, '+' + bonus17);
        add('text', { x: bonusX + barW / 2, y: 116, 'text-anchor': 'middle', class: 'mpw-cra-label-muted' }, 'Bonus');
      }
      add('line', { x1: startX, y1: 126, x2: startX + totalW, y2: 126, class: 'mpw-cra-axis' });
      add('text', { x: 210, y: 144, 'text-anchor': 'middle', class: 'mpw-cra-label-strong' }, 'Total = ' + tot17 + ' · ' + (bonus17 > 0 ? 'Each score = ' : 'Mean = ') + eachTxt);
      return svg;
    }

    function createSecondaryCraFrame(item, ms, phase) {
      var reveal = phase === 'micro_lesson';
      var svg = buildSecondaryCraSvg(item, ms, { revealAnswer: reveal, phase: phase || 'standard' });
      if (!svg) return null;
      var fig = el('figure', 'mpw-cra-diagram');
      fig.setAttribute('data-mpw-cra-phase', String(phase || 'standard'));
      var capText = reveal
        ? ('Visual Model — Step ' + ms.step + ' Worked Reference')
        : ('Visual Model — Step ' + ms.step + ' Structure');
      fig.appendChild(el('figcaption', 'mpw-cra-caption', capText));
      fig.appendChild(svg);
      if (phase === 'standard') {
        var fold = el('details', 'mpw-cra-details');
        fold.setAttribute('data-mpw-cra-toggle', 'true');
        fold.appendChild(el('summary', '', 'Show visual model'));
        fold.appendChild(fig);
        return fold;
      }
      return fig;
    }

    function getWelcomeSpokenText() {
      return 'Welcome to Guided Math. Ready to start visual math? No sign-in needed. Type your code name if you have one, choose where to begin, then press Find my starting math step or Start Practicing.';
    }

    function renderStage() {
      var host = $('mpw-stage-host');
      var pill = $('mpw-phase-pill');
      var banner = $('mpw-phase-banner');
      if (!host) return;
      clear(host);
      renderStageMeter();
      renderStageNotice();

      var hideWelcomeChrome = Boolean(state.welcomeGate && state.mode === 'practice');
      if ($('mpw-world-scene')) $('mpw-world-scene').hidden = hideWelcomeChrome;
      if ($('mpw-unit-progress')) $('mpw-unit-progress').hidden = hideWelcomeChrome;

      if (hideWelcomeChrome) {
        if (banner) banner.hidden = true;
        if (pill) pill.textContent = 'Welcome · Choose how to begin';
        if ($('mpw-stage-heading')) $('mpw-stage-heading').textContent = 'Welcome to Guided Math';
        var wCard = el('div', 'pw-welcome-card mpw-welcome-card');
        wCard.setAttribute('data-mpw-welcome-gate', 'true');
        var wHead = el('div', 'mpw-welcome-head');
        wHead.appendChild(el('h3', '', 'Ready to start visual math?'));
        var wListenBtn = el('button', 'pw-btn pw-btn-quiet', 'Listen');
        wListenBtn.type = 'button';
        wListenBtn.id = 'mpw-welcome-listen';
        wListenBtn.setAttribute('data-mpw-welcome-listen', 'true');
        wListenBtn.addEventListener('click', function () {
          markActive();
          speakText(getWelcomeSpokenText(), 'en');
        });
        wHead.appendChild(wListenBtn);
        wCard.appendChild(wHead);
        wCard.appendChild(el('p', 'hint', 'No sign-in needed. Type your code name (optional), then find your starting math step or start practicing right away.'));
        var codeRow = el('div', 'mpw-welcome-field');
        var codeLbl = el('label', '', 'Code name (optional)');
        codeLbl.htmlFor = 'mpw-welcome-code';
        var codeInp = el('input', 'pw-mailbox-input');
        codeInp.type = 'text';
        codeInp.id = 'mpw-welcome-code';
        codeInp.maxLength = 40;
        codeInp.autocomplete = 'off';
        codeInp.placeholder = 'e.g. OakOtter';
        codeInp.value = profile.learnerCode === 'MathExplorer1' ? '' : profile.learnerCode;
        codeRow.appendChild(codeLbl);
        codeRow.appendChild(codeInp);
        wCard.appendChild(codeRow);

        function applyWelcomeCode() {
          var entered = String(codeInp.value || '').trim().slice(0, 40);
          if (entered && entered !== profile.learnerCode) {
            profilesHere[profile.learnerCode] = profile;
            var loaded = mathProfileFor(entered);
            applyHashAccommodations(loaded);
            profile = loaded;
            if ($('mpw-learner-code')) $('mpw-learner-code').value = profile.learnerCode;
          }
        }

        var bandsFs = document.createElement('fieldset');
        bandsFs.className = 'pw-welcome-bands';
        bandsFs.appendChild(el('legend', '', 'Choose where to begin'));
        var bandRow = el('div', 'pw-welcome-band-row');
        var bandDefs = [
          { key: 'k2', startStep: 1, label: 'Foundations: Make-10 & Place Value (Steps 1–4)' },
          { key: 'g35', startStep: 5, label: 'Multiplication, Area Models & Fractions (Steps 5–10)' },
          { key: 'g612', startStep: 11, label: 'Integers, Equations, Ratios, Slope & Data (Steps 11–17)' },
        ];
        bandDefs.forEach(function (bd) {
          var bBtn = el('button', 'pw-btn pw-btn-quiet pw-welcome-band-btn', bd.label);
          bBtn.type = 'button';
          bBtn.setAttribute('data-mpw-welcome-band', bd.key);
          bBtn.setAttribute('aria-pressed', state.welcomeBandKey === bd.key ? 'true' : 'false');
          bBtn.addEventListener('click', function () {
            markActive();
            state.welcomeBandKey = bd.key;
            state.welcomeBandStart = bd.startStep;
            bandRow.querySelectorAll('[data-mpw-welcome-band]').forEach(function (node) {
              node.setAttribute('aria-pressed', node.getAttribute('data-mpw-welcome-band') === bd.key ? 'true' : 'false');
            });
            var wSel = $('mpw-welcome-step-select');
            if (wSel) wSel.value = String(bd.startStep);
          });
          bandRow.appendChild(bBtn);
        });
        bandsFs.appendChild(bandRow);
        wCard.appendChild(bandsFs);

        var btnRow = el('div', 'pw-alert-actions');
        var placeBtn = el('button', 'pw-btn pw-btn-primary', 'Find my starting math step (Quick Check)');
        placeBtn.type = 'button';
        placeBtn.setAttribute('data-mpw-welcome', 'placement');
        placeBtn.addEventListener('click', function () {
          applyWelcomeCode();
          startPlacementFlow({ band: state.welcomeBandKey || 'k2' });
        });
        var startNowBtn = el('button', 'pw-btn', 'Start Practicing');
        startNowBtn.type = 'button';
        startNowBtn.id = 'mpw-welcome-start';
        startNowBtn.setAttribute('data-mpw-welcome', 'start');
        startNowBtn.addEventListener('click', function () {
          markActive();
          applyWelcomeCode();
          var chosenStep = Math.max(1, Math.min(bank.MILESTONES.length, Number(state.welcomeBandStart) || 1));
          profile.currentStep = chosenStep;
          for (var s = 1; s <= chosenStep; s += 1) {
            if (profile.milestones[s]) profile.milestones[s].unlocked = true;
          }
          state.welcomeGate = false;
          state.welcomeChooseOpen = false;
          persistIfEnabled();
          loadNextPractice({ step: chosenStep, focusHeading: true });
        });
        var chooseBtn = el('button', 'pw-btn pw-btn-quiet', 'I know my step or have a Math Backpack');
        chooseBtn.type = 'button';
        chooseBtn.setAttribute('data-mpw-welcome', 'choose');
        chooseBtn.setAttribute('aria-expanded', state.welcomeChooseOpen ? 'true' : 'false');
        chooseBtn.addEventListener('click', function () {
          applyWelcomeCode();
          state.welcomeChooseOpen = !state.welcomeChooseOpen;
          renderStage();
        });
        btnRow.appendChild(placeBtn);
        btnRow.appendChild(startNowBtn);
        btnRow.appendChild(chooseBtn);
        wCard.appendChild(btnRow);

        if (state.welcomeChooseOpen) {
          var pickPanel = el('div', 'mpw-welcome-choose');
          var stepRow = el('div', 'pw-step-select-row');
          var stepLbl = el('label', '', 'Pick your step');
          stepLbl.htmlFor = 'mpw-welcome-step-select';
          var stepSel = el('select');
          stepSel.id = 'mpw-welcome-step-select';
          var preferredStartStep = profile.currentStep > 1 ? profile.currentStep : (Number(state.welcomeBandStart) || 1);
          bank.MILESTONES.forEach(function (ms) {
            var opt = el('option', '', 'Step ' + ms.step + ' — ' + ms.name);
            opt.value = String(ms.step);
            if (ms.step === preferredStartStep) opt.selected = true;
            stepSel.appendChild(opt);
          });
          var startStepBtn = el('button', 'pw-btn pw-btn-primary', 'Start practicing');
          startStepBtn.type = 'button';
          startStepBtn.setAttribute('data-mpw-welcome-start', 'true');
          startStepBtn.addEventListener('click', function () {
            applyWelcomeCode();
            var chosenStep = Math.max(1, Math.min(bank.MILESTONES.length, Number(stepSel.value) || 1));
            profile.currentStep = chosenStep;
            for (var s = 1; s <= chosenStep; s += 1) {
              if (profile.milestones[s]) profile.milestones[s].unlocked = true;
            }
            state.welcomeGate = false;
            state.welcomeChooseOpen = false;
            persistIfEnabled();
            loadNextPractice({ step: chosenStep, focusHeading: true });
          });
          stepRow.appendChild(stepLbl);
          stepRow.appendChild(stepSel);
          stepRow.appendChild(startStepBtn);
          pickPanel.appendChild(stepRow);

          var bpRow = el('div', 'pw-alert-actions');
          var loadBpBtn = el('button', 'pw-btn pw-btn-quiet', 'Load a saved Math Backpack (.json/.csv)');
          loadBpBtn.type = 'button';
          loadBpBtn.setAttribute('data-mpw-welcome-import', 'true');
          loadBpBtn.addEventListener('click', function () {
            if ($('mpw-import-file')) $('mpw-import-file').click();
          });
          bpRow.appendChild(loadBpBtn);
          pickPanel.appendChild(bpRow);
          wCard.appendChild(pickPanel);
        }

        host.appendChild(wCard);
        return;
      }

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
            loadNextPractice({ step: profile.currentStep, focusHeading: true });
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
        var cReadRow = el('div', 'pw-alert-actions');
        var readC = el('button', 'pw-btn pw-btn-quiet', 'Read aloud');
        readC.type = 'button';
        readC.setAttribute('data-mpw-capstone-read', 'true');
        readC.addEventListener('click', function () { speakText(curC.prompt); });
        cReadRow.appendChild(readC);
        capBox.appendChild(cReadRow);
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
              cap.firstResponse = String(ch);
              state.sessionStreak = 0;
              updateUsageStrip();
              setFeedback('Look at the schema clue and try once more!', 'warn');
              renderStage();
              focusMathStory();
              return;
            }
            if (isOk) state.sessionStreak = (Number(state.sessionStreak) || 0) + 1;
            else state.sessionStreak = 0;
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
              if (syncClient && syncClient.isConfigured()) flushSyncNow();
              renderDiagnostics();
              updateMailboxUi();
              if (state.zenFinishOpen) renderZenFinishPanel();
              if (cap.entry.passed) playChime('milestone');
            }
            updateUsageStrip();
            renderStage();
            focusMathStory();
            if (state.autoRead && !cap.done && cap.items[cap.idx]) speakText(cap.items[cap.idx].prompt);
          });
          cGrid.appendChild(b);
        });
        capBox.appendChild(cGrid);
        var cFoot = el('div', 'pw-alert-actions');
        var exitC = el('button', 'pw-btn pw-btn-quiet', 'Back to Visual Manipulatives');
        exitC.type = 'button';
        exitC.addEventListener('click', function () {
          state.capstone = null;
          loadNextPractice({ step: state.activeStep, focusHeading: true });
        });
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
            loadNextPractice({ step: profile.currentStep, focusHeading: true });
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
        var wReadRow = el('div', 'pw-alert-actions');
        var readW = el('button', 'pw-btn pw-btn-quiet', 'Read aloud');
        readW.type = 'button';
        readW.setAttribute('data-mpw-warmup-read', 'true');
        readW.addEventListener('click', function () { speakText(card.prompt); });
        wReadRow.appendChild(readW);
        boxW.appendChild(wReadRow);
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
            if (wu.done) {
              focusEl((host.querySelector && host.querySelector('.pw-btn-primary')) || $('mpw-stage-heading'));
            } else {
              focusMathHeading('mpw-stage-heading');
            }
            if (state.autoRead && !wu.done && wu.deck && Array.isArray(wu.deck.cards) && wu.deck.cards[wu.idx]) {
              speakText(wu.deck.cards[wu.idx].prompt);
            }
          });
          wGrid.appendChild(b);
        });
        boxW.appendChild(wGrid);
        var wFoot = el('div', 'pw-alert-actions');
        var exitW = el('button', 'pw-btn pw-btn-quiet', 'Back to Visual Manipulatives');
        exitW.type = 'button';
        exitW.addEventListener('click', function () {
          state.warmup = null;
          loadNextPractice({ step: state.activeStep, focusHeading: true });
        });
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
          box.appendChild(el('p', '', (pl.reason ? (pl.reason + ' ') : '') + 'You answered ' + rightCount + ' of ' + pl.answers.length + ' placement items accurately. You can start here or choose any step anytime.'));
          var goBtn = el('button', 'pw-btn pw-btn-primary', 'Start Step ' + recMs.step);
          goBtn.type = 'button';
          goBtn.addEventListener('click', function () {
            engine.applyPlacement(profile, pl.recommendedStep, { correctCount: rightCount, totalCount: pl.answers.length, reviewSteps: pl.reviewSteps });
            persistIfEnabled();
            setFeedback('Placed at Step ' + recMs.step + ': ' + recMs.name + '.', 'good');
            loadNextPractice({ step: recMs.step, focusHeading: true });
          });
          box.appendChild(goBtn);
          host.appendChild(box);
          return;
        }
        var curPl = pl.items[pl.idx];
        var plTotal = Math.max(1, (pl.items || []).length - (pl.probedDown ? 0 : (Number(pl.startIdx) || 0)));
        var plQNum = (Array.isArray(pl.answers) ? pl.answers.length : 0) + 1;
        if (pill) pill.textContent = 'Quick Math Placement · Question ' + plQNum + ' (up to ' + plTotal + ')';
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
            if (pl.done) {
              focusEl((host.querySelector && host.querySelector('.pw-btn-primary')) || $('mpw-stage-heading'));
            } else {
              focusMathHeading('mpw-stage-heading');
            }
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
        standard: item._isSpacedReview ? 'Follow-up recheck' : 'Practice',
        guided: 'Guided clue',
        micro_lesson: 'Worked example',
      };
      if (pill) pill.textContent = 'Step ' + ms.step + ' · ' + (phaseLabels[bs.phase] || 'Practice');
      if ($('mpw-stage-heading')) $('mpw-stage-heading').textContent = ms.name;

      if (bs.phase === 'micro_lesson') {
        if (banner) banner.hidden = true;
        var ml = el('div', 'mpw-mini-lesson');
        ml.setAttribute('data-mpw-micro-lesson', 'true');
        ml.appendChild(el('h3', '', '30-Second Visual Worked Model: ' + ms.miniLessonTitle));

        var rawSteps = Array.isArray(ms.miniLessonSteps) ? ms.miniLessonSteps : [];
        var cvaLabels = ['Concrete', 'Visual', 'Abstract'];
        var cvaSteps = [];
        for (var cs = 0; cs < Math.max(3, rawSteps.length); cs += 1) {
          var rawLine = String(rawSteps[cs] || '').trim();
          if (!rawLine) continue;
          var labelName = cvaLabels[cs] || ('Step ' + (cs + 1));
          var bodyText = rawLine.replace(/^(?:Concrete|Visual|Abstract)\s*:\s*/i, '');
          cvaSteps.push({
            key: labelName.toLowerCase(),
            label: labelName,
            text: bodyText,
            spoken: labelName + '. ' + bodyText,
          });
        }
        var workedParts = item.workedExample
          ? String(item.workedExample).split(/\s*(?:;|->|→)\s*/).map(function (seg) { return seg.trim(); }).filter(Boolean)
          : [];
        if (item.workedExample) {
          cvaSteps.push({
            key: 'worked',
            label: 'Worked Example',
            text: String(item.workedExample),
            spoken: 'Worked example for this problem. ' + String(item.workedExample),
            isWorked: true,
          });
        }
        if (state.mathLessonStep < 0 || state.mathLessonStep >= cvaSteps.length) {
          state.mathLessonStep = 0;
        }

        if (cvaSteps.length) {
          var pillBar = el('div', 'mpw-cva-pills');
          pillBar.setAttribute('role', 'group');
          pillBar.setAttribute('aria-label', 'Concrete to Visual to Abstract steps');
          pillBar.addEventListener('keydown', function (ev) {
            if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft' && ev.key !== 'Home' && ev.key !== 'End') return;
            ev.preventDefault();
            var nextIdx = state.mathLessonStep;
            if (ev.key === 'ArrowRight') nextIdx = (state.mathLessonStep + 1) % cvaSteps.length;
            else if (ev.key === 'ArrowLeft') nextIdx = (state.mathLessonStep - 1 + cvaSteps.length) % cvaSteps.length;
            else if (ev.key === 'Home') nextIdx = 0;
            else if (ev.key === 'End') nextIdx = cvaSteps.length - 1;
            state.mathLessonStep = nextIdx;
            renderStage();
            var refBtn = host.querySelector && host.querySelector('[data-mpw-cva-step="' + nextIdx + '"]');
            focusEl(refBtn);
            if (state.autoRead && cvaSteps[nextIdx]) speakText(cvaSteps[nextIdx].spoken);
          });
          cvaSteps.forEach(function (stepObj, sIdx) {
            var isAct = sIdx === state.mathLessonStep;
            var pBtn = el('button', 'mpw-cva-pill' + (isAct ? ' is-active' : ''));
            pBtn.type = 'button';
            pBtn.setAttribute('data-mpw-cva-step', String(sIdx));
            pBtn.setAttribute('aria-pressed', isAct ? 'true' : 'false');
            pBtn.appendChild(el('span', 'mpw-cva-badge', String(sIdx + 1)));
            pBtn.appendChild(document.createTextNode(' ' + stepObj.label));
            pBtn.addEventListener('click', function () {
              state.mathLessonStep = sIdx;
              renderStage();
              var refBtn = host.querySelector && host.querySelector('[data-mpw-cva-step="' + sIdx + '"]');
              focusEl(refBtn);
              if (state.autoRead && cvaSteps[sIdx]) speakText(cvaSteps[sIdx].spoken);
            });
            pillBar.appendChild(pBtn);
          });
          ml.appendChild(pillBar);

          var activeStepObj = cvaSteps[state.mathLessonStep];
          var panel = el('div', 'mpw-cva-panel');
          panel.setAttribute('data-mpw-cva-active', String(state.mathLessonStep));
          var panelHead = el('div', 'mpw-cva-panel-head');
          var stepHeading = el('strong', '', (state.mathLessonStep + 1) + '. ' + activeStepObj.label);
          stepHeading.id = 'mpw-cva-step-heading';
          stepHeading.tabIndex = -1;
          panelHead.appendChild(stepHeading);
          var hearStepBtn = el('button', 'pw-btn pw-btn-quiet', 'Hear step');
          hearStepBtn.type = 'button';
          hearStepBtn.setAttribute('data-mpw-hear-step', String(state.mathLessonStep));
          hearStepBtn.addEventListener('click', function () {
            speakText(activeStepObj.spoken);
          });
          panelHead.appendChild(hearStepBtn);
          panel.appendChild(panelHead);
          panel.appendChild(el('p', 'mpw-cva-text', activeStepObj.text));

          if (cvaSteps.length > 1) {
            var navRow = el('div', 'pw-alert-actions');
            var prevStepBtn = el('button', 'pw-btn pw-btn-quiet', 'Previous step');
            prevStepBtn.type = 'button';
            prevStepBtn.setAttribute('data-mpw-cva-prev', 'true');
            prevStepBtn.disabled = state.mathLessonStep <= 0;
            prevStepBtn.addEventListener('click', function () {
              if (state.mathLessonStep > 0) {
                state.mathLessonStep -= 1;
                renderStage();
                var nextPrev = host.querySelector && host.querySelector('[data-mpw-cva-prev]');
                if (nextPrev && !nextPrev.disabled) focusEl(nextPrev);
                else focusEl((host.querySelector && host.querySelector('#mpw-cva-step-heading')) || $('mpw-stage-heading'));
                if (state.autoRead && cvaSteps[state.mathLessonStep]) speakText(cvaSteps[state.mathLessonStep].spoken);
              }
            });
            var nextStepBtn = el('button', 'pw-btn pw-btn-quiet', 'Next step');
            nextStepBtn.type = 'button';
            nextStepBtn.setAttribute('data-mpw-cva-next', 'true');
            nextStepBtn.disabled = state.mathLessonStep >= cvaSteps.length - 1;
            nextStepBtn.addEventListener('click', function () {
              if (state.mathLessonStep < cvaSteps.length - 1) {
                state.mathLessonStep += 1;
                renderStage();
                var nextNext = host.querySelector && host.querySelector('[data-mpw-cva-next]');
                if (nextNext && !nextNext.disabled) focusEl(nextNext);
                else focusEl((host.querySelector && host.querySelector('#mpw-cva-step-heading')) || $('mpw-stage-heading'));
                if (state.autoRead && cvaSteps[state.mathLessonStep]) speakText(cvaSteps[state.mathLessonStep].spoken);
              }
            });
            navRow.appendChild(prevStepBtn);
            navRow.appendChild(nextStepBtn);
            panel.appendChild(navRow);
          }
          ml.appendChild(panel);
        }

        var mlCraFig = createSecondaryCraFrame(item, ms, 'micro_lesson');
        if (mlCraFig) ml.appendChild(mlCraFig);

        if (workedParts.length) {
          var wkWrap = el('div', 'mpw-worked-steps' + (cvaSteps[state.mathLessonStep] && cvaSteps[state.mathLessonStep].isWorked ? ' is-spotlight' : ''));
          wkWrap.appendChild(el('strong', 'mpw-worked-steps-title', 'Worked example for this problem:'));
          var chipList = el('div', 'mpw-worked-chip-row');
          workedParts.forEach(function (partTxt, pIdx) {
            var chip = el('span', 'mpw-worked-step-chip');
            chip.appendChild(el('span', 'mpw-worked-step-num', String(pIdx + 1)));
            chip.appendChild(document.createTextNode(' ' + partTxt));
            chipList.appendChild(chip);
          });
          wkWrap.appendChild(chipList);
          ml.appendChild(wkWrap);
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
          focusMathHeading('mpw-stage-heading');
        });
        mlActions.appendChild(hearBtn);
        mlActions.appendChild(tryAgainBtn);
        var mlStratBtn = createStrategyJumpButton(item, ms.step);
        if (mlStratBtn) mlActions.appendChild(mlStratBtn);
        if (bs.pivotSuggested) {
          var pivotStep = Math.max(1, ms.step - 1);
          var pivBtn = el('button', 'pw-btn', 'Practice Step ' + pivotStep + ' warm-up instead');
          pivBtn.type = 'button';
          pivBtn.addEventListener('click', function () {
            setFeedback('Flagged Step ' + ms.step + ' for a 5-minute teacher check-in and switched to a confidence warm-up.', '');
            loadNextPractice({ step: pivotStep, focusHeading: true });
          });
          mlActions.appendChild(pivBtn);
        }
        ml.appendChild(mlActions);
        host.appendChild(ml);
        return;
      }

      if (ms && ms.step >= 14 && ms.step <= 17) {
        var STRAT_14_17 = {
          14: {
            title: 'Ratio Table & Unit-Rate Check',
            steps: ['Scale both rows by the same multiplier (never add).', 'Divide to find per 1 unit first.', 'Verify 0 aligns with 0 on both lines.'],
          },
          15: {
            title: 'Coordinate & Slope Check',
            steps: ['Run horizontally (x) first, then rise vertically (y).', 'Check slope sign: rising left-to-right is positive.', 'Substitute (x, y) back into y = mx + b to verify.'],
          },
          16: {
            title: 'Geometry Formula & Units Check',
            steps: ['Perimeter walks outside (units); Area tiles inside (sq units).', 'Prism Volume stacks base layers: V = B × h (cubic units).', 'Right angles sum to 90°; straight lines & triangles sum to 180°.'],
          },
          17: {
            title: 'Data, Median & IQR Check',
            steps: ['Sort all values least-to-greatest BEFORE picking the Median.', 'Mean = sum ÷ count (sensitive to outliers).', 'Split sorted halves for Q1 & Q3, then IQR = Q3 − Q1.'],
          },
        };
        var sHint = STRAT_14_17[ms.step];
        if (sHint) {
          var strip = el('aside', 'mpw-strategy-strip');
          strip.setAttribute('data-mpw-strategy-strip', String(ms.step));
          strip.setAttribute('aria-label', 'Step ' + ms.step + ' ' + sHint.title);
          strip.appendChild(el('p', 'mpw-strategy-strip-title', 'Strategy Check · ' + sHint.title));
          var chipList = el('ul', 'mpw-strategy-strip-chips');
          sHint.steps.forEach(function (stTxt) {
            chipList.appendChild(el('li', 'mpw-strategy-chip', stTxt));
          });
          strip.appendChild(chipList);
          host.appendChild(strip);
        }
      }

      if (banner) {
        if (bs.phase === 'guided') {
          banner.hidden = false;
          clear(banner);
          banner.appendChild(el('strong', '', 'Guided Clue — Visual scaffolds unlocked'));
          if (state.lastMisconception && state.lastMisconception.guidedClue) {
            var mClue = el('span', 'mpw-misconception-clue', state.lastMisconception.guidedClue);
            mClue.setAttribute('data-mpw-misconception-clue', state.lastMisconception.code || '1');
            banner.appendChild(mClue);
          }
          banner.appendChild(el('span', '', item.hint || ms.miniLessonSteps[0]));
          var guidedStratBtn = createStrategyJumpButton(item, ms.step);
          if (guidedStratBtn) {
            var bannerActs = el('div', 'mpw-banner-actions');
            bannerActs.appendChild(guidedStratBtn);
            banner.appendChild(bannerActs);
          }
        } else if (item._isSpacedReview) {
          banner.hidden = false;
          clear(banner);
          banner.appendChild(el('strong', '', 'Follow-up Recheck — Show what you remember'));
          banner.appendChild(el('span', '', 'Solve this Step ' + ms.step + ' problem independently to lock in the skill.'));
        } else {
          banner.hidden = true;
        }
      }

      var adapter = manips.ADAPTERS && manips.ADAPTERS[item.activity];
      if (!adapter || typeof adapter.render !== 'function') return;

      var stageCraFrame = createSecondaryCraFrame(item, ms, bs.phase);
      if (stageCraFrame) host.appendChild(stageCraFrame);

      var manipHost = el('div', 'mpw-manip-host');
      manipHost.setAttribute('data-mpw-activity', item.activity);
      manipHost.setAttribute('data-mpw-label-mode', bs.labelMode);
      host.appendChild(manipHost);

      var clonedItem = JSON.parse(JSON.stringify(item));
      if (bs.phase === 'standard') {
        delete clonedItem.workedExample;
      }
      if (item.activity === 'manip_fraction_bars') clonedItem.fractionLabelMode = bs.labelMode;
      else clonedItem.manipLabelMode = bs.labelMode;

      var answered = false;
      var rendered = null;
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
        announce: function (msg) { if (msg) announceSrLive(msg); },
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
          if (syncClient && syncClient.isConfigured() && (out.stepCompleted || out.teacherAlerted || profile.attemptHistory.length % 5 === 0)) {
            flushSyncNow();
          }
          if (ok) {
            answered = true;
            if (rendered && typeof rendered.reveal === 'function') {
              try { rendered.reveal(true); } catch (_) {}
            }
            state.lastMisconception = null;
            state.sessionStreak = (Number(state.sessionStreak) || 0) + 1;
            playChime(out.stepCompleted ? 'milestone' : 'ok');
            var goodMsg = out.practice
              ? 'Good extra practice! Press Next problem for a fresh problem toward mastery credit.'
              : ((feedbackObj && feedbackObj.correctText) || 'Nice work!');
            setFeedback(goodMsg, 'good');
            if (out.stepCompleted) {
              state.celebration = {
                step: ms.step,
                title: 'Milestone Complete: Step ' + ms.step + ' (' + ms.name + ')!',
                body: out.stepAdvancedTo ? ('Unlocked Step ' + out.stepAdvancedTo + ' — ' + bank.getMilestone(out.stepAdvancedTo).name + '.')
                  : 'You solved four different problems independently. Try the story problems to use this skill in a new situation.',
              };
            }
            renderCelebration();
            renderStageMeter();
            renderStageNotice();
            renderWorldScene();
            renderStepUnits();
            renderMap();
            renderStrands();
            renderHeatmap();
            renderTeacherAlerts();
            renderDiagnostics();
            updateUsageStrip();
            updateMailboxUi();
            if (state.progressDrawerOpen) renderProgressDrawer();
            if (state.zenFinishOpen) renderZenFinishPanel();
            if (!out.stepCompleted && !host.querySelector('[data-mpw-next]')) {
              var nextBtn = el('button', 'pw-btn pw-btn-primary', 'Next problem');
              nextBtn.type = 'button';
              nextBtn.setAttribute('data-mpw-next', 'true');
              nextBtn.addEventListener('click', function () {
                setFeedback('', '');
                loadNextPractice({
                  step: profile.currentStep,
                  excludeItemId: item.id,
                  excludeWord: item.word,
                  focusHeading: true,
                });
              });
              var nextRow = el('div', 'pw-alert-actions');
              nextRow.appendChild(nextBtn);
              host.appendChild(nextRow);
              focusEl(nextBtn);
            }
            return 'correct';
          } else {
            state.sessionStreak = 0;
            state.lastMisconception = out.misconception || null;
            var miscClue = (out.misconception && out.misconception.guidedClue) ? out.misconception.guidedClue : '';
            var retryMsg = miscClue || (feedbackObj && feedbackObj.retryText) || 'Check your visual model and try again.';
            if (out.nextPhase === 'guided') {
              setFeedback(retryMsg + ' Visual scaffolds and labels are now unlocked to help you.', 'warn');
            } else if (out.nextPhase === 'micro_lesson') {
              state.mathLessonStep = 0;
              setFeedback((miscClue ? (miscClue + ' ') : '') + 'Let’s look at a 30-second visual worked model together, then try again.', 'warn');
            }
            renderAll();
            focusMathHeading('mpw-stage-heading');
            return 'retry';
          }
        },
      };

      rendered = adapter.render(clonedItem, adapterCtx);
      if (rendered && rendered.nodeType === 1 && !manipHost.contains(rendered)) manipHost.appendChild(rendered);
      if (bs.phase === 'standard') {
        var stdHintBtn = manipHost.querySelector && manipHost.querySelector('[data-mn-hint-btn]');
        if (stdHintBtn) {
          stdHintBtn.addEventListener('click', function () {
            if (stdHintBtn.getAttribute('aria-expanded') === 'true') {
              setFeedback("Using a clue turns this into guided practice — you'll get a fresh independent try next.", '');
            }
          });
        }
      }
    }

    function resolveLiveStudioForStep(ms) {
      if (!ms) return { href: 'packets-math-studio.html', label: 'Open Live Teach Studio' };
      if (ms.step === 14) return { href: 'packets-ratio-teach.html', label: 'Open Ratios & DNL Studio' };
      if (ms.step === 15) return { href: 'packets-coord-teach.html', label: 'Open Coordinate Plane Studio' };
      if (ms.step === 16) return { href: 'packets-geom-teach.html', label: 'Open Geometry & Volume Studio' };
      if (ms.step === 17) return { href: 'packets-data-teach.html', label: 'Open Data & Statistics Studio' };
      return { href: ms.studioHref || 'packets-math-studio.html', label: 'Open Live Teach Studio' };
    }

    function escCertHtml(s) {
      return String(s == null ? '' : s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function buildPathwayCertificateHtml(prof) {
      var p = prof || profile || {};
      var code = String(p.learnerCode || 'MathExplorer1').slice(0, 40);
      var allMs = (bank && Array.isArray(bank.MILESTONES)) ? bank.MILESTONES : [];
      var mastered = allMs.filter(function (m) { return p.milestones && p.milestones[m.step] && p.milestones[m.step].mastered; });
      var spiralCompleted = allMs.filter(function (m) {
        var st = p.milestones && p.milestones[m.step];
        return st && st.mastered && Number(st.reviewIntervalDays || 0) >= 4;
      }).length;
      var strandRows = (bank && Array.isArray(bank.STRANDS) ? bank.STRANDS : []).map(function (sd) {
        var sMs = allMs.filter(function (m) { return m.strand === sd.id; });
        var sDone = sMs.filter(function (m) { return p.milestones && p.milestones[m.step] && p.milestones[m.step].mastered; }).length;
        return '<li><strong>' + escCertHtml(sd.label) + ':</strong> ' + sDone + ' of ' + sMs.length + ' milestones mastered</li>';
      }).join('');
      var masteredList = mastered.length
        ? mastered.map(function (m) { return '<li>Step ' + m.step + ' — ' + escCertHtml(m.name) + '</li>'; }).join('')
        : '<li>Currently building Step ' + (p.currentStep || 1) + ' visual mastery</li>';
      var dateStr = new Date().toISOString().slice(0, 10);
      var crestSvg = '<svg viewBox="0 0 80 80" width="72" height="72" role="img" aria-label="Calm Math Mastery Crest" xmlns="http://www.w3.org/2000/svg">'
        + '<circle cx="40" cy="40" r="36" fill="none" stroke="#111111" stroke-width="3"/>'
        + '<circle cx="40" cy="40" r="29" fill="none" stroke="#111111" stroke-width="1.2" stroke-dasharray="4 3"/>'
        + '<polygon points="40,16 46,32 63,32 49,42 54,58 40,48 26,58 31,42 17,32 34,32" fill="none" stroke="#111111" stroke-width="2.2"/>'
        + '</svg>';
      return '<!doctype html><html lang="en"><head><meta charset="utf-8">'
        + '<meta name="viewport" content="width=device-width, initial-scale=1">'
        + '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">'
        + '<meta name="referrer" content="no-referrer">'
        + '<title>AlloFlow Calm Math Mastery Certificate</title>'
        + '<style>body{font-family:Georgia,serif;color:#111;background:#fff;margin:2rem auto;max-width:720px;padding:0 1rem}'
        + '.cert{border:4px double #111;border-radius:14px;padding:2rem;text-align:center}'
        + 'h1{margin:.5rem 0 .25rem;font-size:1.75rem}.code{font-size:1.35rem;font-weight:700;margin:.5rem 0 1rem}'
        + '.cols{display:grid;grid-template-columns:1fr 1fr;gap:1.25rem;text-align:left;margin:1.25rem 0}'
        + 'ul{padding-left:1.2rem;margin:.4rem 0;line-height:1.5}.meta{font-size:.9rem;color:#333;margin-top:1rem}'
        + '@media print{body{margin:0}}</style></head><body><main class="cert">'
        + crestSvg
        + '<h1>Calm Math Mastery Certificate</h1>'
        + '<p class="code">Learner Code: ' + escCertHtml(code) + '</p>'
        + '<p>Recognizes steady visual math effort and independent CRA mastery across the AlloFlow Guided Math Pathway.</p>'
        + '<p><strong>Mastered Milestones:</strong> ' + mastered.length + ' / ' + allMs.length
        + ' &nbsp;·&nbsp; <strong>Leitner Spiral Reviews Advanced:</strong> ' + spiralCompleted + '</p>'
        + '<div class="cols"><div><h2>Mastered Steps</h2><ul>' + masteredList + '</ul></div>'
        + '<div><h2>DAG Strand Progress</h2><ul>' + strandRows + '</ul></div></div>'
        + '<p class="meta">Issued ' + escCertHtml(dateStr) + ' · Offline &amp; Zero-PII (code name only) · Informal learning recognition, not an official grade or diagnosis.</p>'
        + '</main></body></html>';
    }

    function renderMap() {
      var grid = $('mpw-map-grid');
      if (!grid) return;
      if ($('mpw-map-heading')) {
        $('mpw-map-heading').textContent = isUpperBand()
          ? 'Math Pathway Milestones (Steps 1–10 Core & Steps 11–17 Bridge & Secondary)'
          : 'Math Pathway Trail (Steps 1–10 Core & Steps 11–17 Bridge & Secondary)';
      }
      clear(grid);
      var unlockedList = typeof engine.getUnlockedSteps === 'function' ? engine.getUnlockedSteps(profile) : [];
      var unlockedSet = Object.create(null);
      unlockedList.forEach(function (u) { unlockedSet[u] = true; });
      var dueSpiralList = typeof engine.getDueSpiralMilestones === 'function' ? engine.getDueSpiralMilestones(profile) : [];
      var dueSpiralSet = Object.create(null);
      dueSpiralList.forEach(function (d) { if (d && d.step) dueSpiralSet[d.step] = true; });

      var certBar = el('div', 'mpw-cert-toolbar');
      var certBtn = el('button', 'pw-btn pw-btn-quiet', 'Print / Save Calm Mastery Certificate');
      certBtn.type = 'button';
      certBtn.setAttribute('data-mpw-certificate', '1');
      certBtn.addEventListener('click', function () {
        var certHtml = buildPathwayCertificateHtml(profile);
        downloadBlob('alloflow-math-mastery-certificate-' + safeFileStem(profile.learnerCode) + '.html', certHtml, 'text/html;charset=utf-8');
        if (typeof renderPrintableCertificate === 'function') {
          renderPrintableCertificate(engine.buildMilestoneCertificate(profile, profile.currentStep));
        }
        setFeedback('Saved Calm Mastery Certificate (.html) for ' + profile.learnerCode + ' (zero PII, code-name only).', 'good');
      });
      certBar.appendChild(certBtn);
      grid.appendChild(certBar);

      if (dueSpiralList.length) {
        var spiralBanner = el('div', 'mpw-spiral-banner');
        spiralBanner.setAttribute('data-mpw-spiral-due', '1');
        spiralBanner.setAttribute('role', 'region');
        spiralBanner.setAttribute('aria-label', 'Spaced spiral review due');
        spiralBanner.appendChild(el('strong', '', 'Spiral review due (' + dueSpiralList.length + (dueSpiralList.length === 1 ? ' milestone' : ' milestones') + ')'));
        spiralBanner.appendChild(el('p', 'hint', 'Quick 1-problem retention check on previously mastered Step ' + dueSpiralList[0].step + ' to lock in long-term memory.'));
        var goSpiral = el('button', 'pw-btn pw-btn-primary', 'Start due spiral review');
        goSpiral.type = 'button';
        goSpiral.setAttribute('data-mpw-start-spiral', '1');
        goSpiral.addEventListener('click', function () {
          markActive();
          loadNextPractice({ focusHeading: true });
        });
        spiralBanner.appendChild(goSpiral);
        grid.appendChild(spiralBanner);
      }

      bank.MILESTONES.forEach(function (ms) {
        if (ms.step === 14) {
          var bridgeHead = el('div', 'mpw-bridge-heading', 'Bridge to Secondary Math (Steps 14–17)');
          bridgeHead.setAttribute('data-mpw-bridge-heading', '1');
          grid.appendChild(bridgeHead);
        }
        var st = profile.milestones[ms.step] || {};
        var doneCount = Math.min(ms.items.length, (st.independentIds || []).length);
        var totalCount = ms.items.length;
        var isCurrent = ms.step === state.activeStep;
        var isUnlocked = !!unlockedSet[ms.step] || !!st.unlocked || ms.step <= profile.currentStep;
        var isDecay = !!st.silentDecay;
        var isSpiralDue = !!dueSpiralSet[ms.step];
        var cls = 'pw-map-node'
          + (st.mastered ? ' is-mastered' : '')
          + (isCurrent ? ' is-current' : '')
          + (isUnlocked ? ' is-unlocked' : ' is-locked')
          + (isDecay ? ' is-decay' : '');
        var wrap = el('div', 'mpw-map-item');
        wrap.setAttribute('role', 'listitem');
        var card = el('button', cls);
        card.type = 'button';
        card.setAttribute('data-mpw-step', String(ms.step));
        card.setAttribute('data-mpw-unlocked', isUnlocked ? '1' : '0');
        card.appendChild(el('strong', '', 'Step ' + ms.step + ' · ' + ms.name));
        card.appendChild(el('span', 'hint', doneCount + '/' + totalCount + ' solved' + (st.mastered ? ' · Mastered ✓' : '')));
        if (isDecay) {
          var dBadge = el('span', 'mpw-decay-badge', 'Needs refresh');
          dBadge.setAttribute('data-mpw-decay-badge', '1');
          card.appendChild(dBadge);
        } else if (isSpiralDue) {
          var sBadge = el('span', 'mpw-spiral-badge', 'Spiral review due');
          sBadge.setAttribute('data-mpw-spiral-badge', '1');
          card.appendChild(sBadge);
        }
        var prereqs = Array.isArray(ms.prereqs) ? ms.prereqs : [];
        if (!isUnlocked && prereqs.length) {
          var pChip = el('span', 'mpw-prereq-chip', 'Prereq: ' + prereqs.map(function (r) { return 'S' + r; }).join(', '));
          pChip.setAttribute('data-mpw-prereqs', prereqs.join(','));
          card.appendChild(pChip);
        }
        card.addEventListener('click', function () {
          markActive();
          profile.currentStep = ms.step;
          if (profile.milestones[ms.step]) profile.milestones[ms.step].unlocked = true;
          state.celebration = null;
          setFeedback('Switched to Step ' + ms.step + ': ' + ms.name + '.', '');
          loadNextPractice({ step: ms.step, focusHeading: true });
        });
        wrap.appendChild(card);
        var studioInfo = resolveLiveStudioForStep(ms);
        var studioLink = el('a', 'mpw-studio-link', studioInfo.label);
        studioLink.href = studioInfo.href;
        studioLink.setAttribute('data-mpw-studio-link', String(ms.step));
        wrap.appendChild(studioLink);
        grid.appendChild(wrap);
      });
    }

    function renderStrands() {
      var grid = $('mpw-strands-grid');
      if (!grid) return;
      clear(grid);
      bank.STRANDS.forEach(function (stDef) {
        var s = profile.strands[stDef.id] || { attempted: 0, mastered: 0, guided: 0, microLesson: 0 };
        var strandMs = bank.MILESTONES.filter(function (m) { return m.strand === stDef.id; });
        var totalPossible = strandMs.reduce(function (acc, m) { return acc + (m.items ? m.items.length : 4); }, 0) || 4;
        var masteredCount = strandMs.reduce(function (acc, m) {
          var st = profile.milestones[m.step];
          return acc + Math.min(m.items ? m.items.length : 4, (st && Array.isArray(st.independentIds)) ? st.independentIds.length : 0);
        }, 0);
        var pct = Math.max(0, Math.min(100, Math.round((masteredCount / totalPossible) * 100)));
        var bucket = Math.round(pct / 5) * 5;
        var card = el('div', 'pw-strand-card');
        card.appendChild(el('strong', 'pw-strand-name', stDef.label));
        card.appendChild(el('p', 'pw-strand-stat', 'First-try: ' + s.mastered + ' · Guided: ' + s.guided + ' · Worked model: ' + s.microLesson + ' (' + masteredCount + '/' + totalPossible + ')'));
        var track = el('div', 'pw-bar-track');
        track.setAttribute('role', 'progressbar');
        track.setAttribute('aria-valuemin', '0');
        track.setAttribute('aria-valuemax', '100');
        track.setAttribute('aria-valuenow', String(pct));
        track.setAttribute('aria-label', stDef.label + ' mastery ' + pct + '%');
        var fill = el('div', 'pw-bar-fill pw-pct-' + bucket);
        track.appendChild(fill);
        card.appendChild(track);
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
        var status = hasAlert ? 'needs-teacher' : (st.silentDecay ? 'decay' : (st.mastered ? 'mastered' : (done > 0 || ms.step === profile.currentStep ? 'in-progress' : 'locked')));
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
          loadNextPractice({ step: ms.step, focusHeading: true });
        });
        grid.appendChild(cell);
      });
    }

    var FAMILY_NOTE_LANG_NAMES = {
      en: 'English',
      es: 'Español (Spanish)',
      fr: 'Français (French)',
      pt: 'Português (Portuguese)',
      vi: 'Tiếng Việt (Vietnamese)',
      zh: '中文 (Chinese)',
      ar: 'العربية (Arabic)',
      so: 'Soomaali (Somali)',
      ht: 'Kreyòl Ayisyen (Haitian Creole)',
      sw: 'Kiswahili (Swahili)',
      fa: 'فارسی (Farsi)',
    };

    function renderPrintableFamilyNote(lang) {
      var host = $('mpw-builder-sheet');
      if (!host) return;
      closeDrawers('builder');
      var requestedLang = String(lang || profile.homeLanguage || 'en').trim().toLowerCase() || 'en';
      var note = engine.buildFamilyMathNote(profile, requestedLang);
      var activeLang = note.lang || 'en';
      clear(host);
      host.hidden = false;
      var box = el('div', 'pw-cert-frame');
      box.setAttribute('data-mpw-family-note', requestedLang);
      if (note.dir === 'rtl') box.setAttribute('dir', 'rtl');
      box.setAttribute('lang', activeLang);
      box.appendChild(el('h2', '', note.headline));
      box.appendChild(el('p', '', note.stepLine));
      var bi = window.AlloPacketStationBilingual;
      if (requestedLang && requestedLang !== 'en' && (!Object.prototype.hasOwnProperty.call(FAMILY_NOTE_LANG_NAMES, requestedLang) || requestedLang !== activeLang) && bi && typeof bi.getLanguagePack === 'function') {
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
      if (Array.isArray(note.keyTerms) && note.keyTerms.length) {
        var glossP = el('p', 'hint');
        glossP.appendChild(el('strong', '', 'Key math words: '));
        note.keyTerms.slice(0, 6).forEach(function (kt, idx) {
          if (idx > 0) glossP.appendChild(document.createTextNode(' · '));
          glossP.appendChild(document.createTextNode(kt.term + ' = ' + kt.translation));
        });
        box.appendChild(glossP);
      }
      box.appendChild(el('p', 'hint', note.issuedDate + ' · ' + note.disclaimer));
      host.appendChild(box);
      var actions = el('div', 'pw-alert-actions pw-no-print');
      var langLabel = el('label', 'pw-learner-box');
      langLabel.appendChild(document.createTextNode('Note language '));
      var langPicker = el('select', 'pw-inline-select');
      langPicker.setAttribute('aria-label', 'Family note language');
      Object.keys(FAMILY_NOTE_LANG_NAMES).forEach(function (code) {
        var opt = el('option', '', FAMILY_NOTE_LANG_NAMES[code]);
        opt.value = code;
        if (code === activeLang) opt.selected = true;
        langPicker.appendChild(opt);
      });
      langPicker.addEventListener('change', function () { renderPrintableFamilyNote(langPicker.value); });
      langLabel.appendChild(langPicker);
      var pr = el('button', 'pw-btn pw-btn-primary', 'Print Family Note');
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

    function buildOfflineLessonForStep(stepNum) {
      var loader = window.AlloWordSoundsTakeHome;
      var s = stepNum || state.activeStep || profile.currentStep;
      var ms = bank.getMilestone(s);
      var extraItems = (state.freshItemsByStep[ms.step] && state.freshItemsByStep[ms.step].length)
        ? state.freshItemsByStep[ms.step]
        : undefined;
      var bundle = typeof engine.buildOfflineStepBundle === 'function'
        ? engine.buildOfflineStepBundle(profile, ms.step, { extraItems: extraItems })
        : null;
      var homeLangs = (profile.homeLanguage && profile.homeLanguage !== 'en') ? [profile.homeLanguage] : [];
      var blocks = (bundle && Array.isArray(bundle.blocks) && bundle.blocks.length)
        ? bundle.blocks
        : [{
            id: 'b1',
            activity: (ms.items && ms.items[0] && ms.items[0].activity) || 'manip_fraction_bars',
            title: ((manips.ADAPTERS && ms.items && ms.items[0] && manips.ADAPTERS[ms.items[0].activity] && manips.ADAPTERS[ms.items[0].activity].title) || 'Interactive Math Practice'),
            items: JSON.parse(JSON.stringify(extraItems || ms.items || [])),
          }];
      var primaryAct = (bundle && bundle.primaryActivity) || blocks[0].activity || 'manip_fraction_bars';
      var labelMode = (bundle && bundle.labelMode) || 'after';
      var miniSteps = Array.isArray((bundle && bundle.miniLessonSteps) || ms.miniLessonSteps)
        ? ((bundle && bundle.miniLessonSteps) || ms.miniLessonSteps).slice()
        : [];
      var scaffoldHints = {};
      var scaffoldExamples = {};
      blocks.forEach(function (blk) {
        if (!blk || !blk.activity) return;
        var bItems = Array.isArray(blk.items) ? blk.items : [];
        bItems.forEach(function (it) {
          if (!it || typeof it !== 'object') return;
          var skillKey = String(it.skill || it.skillTag || it.tag || blk.activity || '').trim();
          if (typeof it.hint === 'string' && it.hint.trim()) {
            if (skillKey && !scaffoldHints[skillKey]) scaffoldHints[skillKey] = it.hint.trim();
            if (!scaffoldHints[blk.activity]) scaffoldHints[blk.activity] = it.hint.trim();
          }
          if (typeof it.workedExample === 'string' && it.workedExample.trim()) {
            if (skillKey && !scaffoldExamples[skillKey]) scaffoldExamples[skillKey] = it.workedExample.trim();
            if (!scaffoldExamples[blk.activity]) scaffoldExamples[blk.activity] = it.workedExample.trim();
          }
        });
        if (!scaffoldHints[blk.activity] && miniSteps.length) {
          scaffoldHints[blk.activity] = miniSteps[0];
        }
        if (!scaffoldExamples[blk.activity] && miniSteps.length) {
          scaffoldExamples[blk.activity] = miniSteps.join(' ');
        }
      });
      var adaptiveScaffold = {
        missThreshold: 2,
        streakThreshold: 4,
        maxReinforcements: 4,
        miniLessonTitle: (bundle && bundle.miniLessonTitle) || ms.miniLessonTitle || '',
        miniLessonSteps: miniSteps,
        hints: scaffoldHints,
        workedExamples: scaffoldExamples,
      };
      var lesson = manips.lessonFromManipulatives({
        loader: loader,
        activity: primaryAct,
        mode: 'practice',
        title: (bundle && bundle.title) || ('Guided Math Step ' + ms.step + ': ' + ms.name),
        items: blocks[0].items || [],
        fractionLabelMode: labelMode,
        manipLabelMode: labelMode,
        homeLanguages: homeLangs,
        pathwayStep: ms.step,
        pathwayDomain: 'math',
        adaptiveScaffold: adaptiveScaffold,
      });
      var rev = String(lesson.revision || 'v1').replace(/[^a-zA-Z0-9_-]+/g, '').slice(0, 12) || 'v1';
      lesson.lessonId = 'guided-math-pathway-step-' + ms.step + '-' + rev;
      lesson.pathwayStep = ms.step;
      lesson.pathwayDomain = 'math';
      lesson.adaptiveScaffold = adaptiveScaffold;
      lesson.blocks = blocks.map(function (blk, idx) {
        return {
          id: blk.id || ('b' + (idx + 1)),
          activity: blk.activity,
          title: blk.title,
          isSpiralWarmup: Boolean(blk.isSpiralWarmup),
          step: blk.step || ms.step,
          items: JSON.parse(JSON.stringify(blk.items || [])),
        };
      });
      lesson.activityTitles = (bundle && bundle.activityTitles) ? JSON.parse(JSON.stringify(bundle.activityTitles)) : {};
      lesson.blocks.forEach(function (blk) {
        if (!lesson.activityTitles[blk.activity]) {
          var ad = manips.ADAPTERS && manips.ADAPTERS[blk.activity];
          lesson.activityTitles[blk.activity] = (ad && ad.title) || blk.title || blk.activity;
        }
      });
      if (bundle) {
        lesson.miniLessonTitle = bundle.miniLessonTitle || '';
        lesson.miniLessonSteps = Array.isArray(bundle.miniLessonSteps) ? bundle.miniLessonSteps.slice() : [];
        lesson.capstones = Array.isArray(bundle.capstones) ? JSON.parse(JSON.stringify(bundle.capstones)) : [];
        lesson.hasSpiralWarmup = Boolean(bundle.hasSpiralWarmup);
        lesson.spiralWarmupStep = bundle.spiralWarmupStep || null;
      }
      return { ms: ms, bundle: bundle, lesson: lesson, homeLangs: homeLangs, labelMode: labelMode, adaptiveScaffold: adaptiveScaffold };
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
      var loader = window.AlloWordSoundsTakeHome;
      if (!manips || typeof manips.buildManipulativePacket !== 'function' || !loader) {
        if ($('mpw-export-status')) $('mpw-export-status').textContent = 'Offline manipulative packager is not ready on this page.';
        return;
      }
      var builtSpec = buildOfflineLessonForStep(state.activeStep || profile.currentStep);
      var resolvedLabelMode = (builtSpec.bundle && builtSpec.bundle.labelMode) || builtSpec.labelMode || 'after';
      var built = manips.buildManipulativePacket({
        loader: loader,
        lesson: builtSpec.lesson,
        learner: profile.learnerCode,
        homeLanguages: builtSpec.homeLangs,
        stationBilingual: window.AlloPacketStationBilingual,
        fractionLabelMode: resolvedLabelMode,
        manipLabelMode: resolvedLabelMode,
        pathwayStep: builtSpec.ms.step,
        adaptiveScaffold: builtSpec.adaptiveScaffold || builtSpec.lesson.adaptiveScaffold,
      });
      var htmlOut = (built && built.html) || '';
      if (!htmlOut) return;
      var fname = 'math-step-' + builtSpec.ms.step + '-' + safeFileStem(profile.learnerCode) + '.html';
      if (!downloadBlob(fname, htmlOut, 'text/html;charset=utf-8')) {
        if ($('mpw-export-status')) $('mpw-export-status').textContent = 'The packet download did not start. Keep this tab open and try again.';
        return;
      }
      var spiralTxt = (builtSpec.bundle && builtSpec.bundle.hasSpiralWarmup)
        ? (', including Step ' + builtSpec.bundle.spiralWarmupStep + ' spiral warm-up')
        : '';
      if ($('mpw-export-status')) $('mpw-export-status').textContent = 'Downloaded standalone offline math packet (' + fname + ', ' + builtSpec.lesson.blocks.length + ' activity block' + (builtSpec.lesson.blocks.length === 1 ? '' : 's') + spiralTxt + '). Works completely offline.';
    }
    if (window.AlloMathPathwayMailbox) window.AlloMathPathwayMailbox.buildOfflineLessonForStep = buildOfflineLessonForStep;

    var observationLabels = {
      independent: 'Independent',
      with_support: 'With a prompt',
      revisit: 'Needs another model',
      not_checked: 'Exit problem not tried',
    };

    function focusMathHeading(id) {
      var node = $(id);
      if (node) {
        node.tabIndex = -1;
        try { node.focus({ preventScroll: true }); } catch (_) {}
      }
    }

    function buildRtiLogHtmlDocument(rows) {
      var todayStr = new Date().toISOString().slice(0, 10);
      var learnerSafe = escapeHtmlText(profile.learnerCode);
      var rowHtml = rows.map(function (r) {
        return '<tr>'
          + '<td>' + escapeHtmlText(r.date) + '</td>'
          + '<td>Step ' + escapeHtmlText(r.step) + '</td>'
          + '<td>' + escapeHtmlText(r.skillName) + '</td>'
          + '<td>' + escapeHtmlText(r.observationLabel || r.observation) + (r.adHoc ? ' (Confer check)' : '') + '</td>'
          + '<td>' + escapeHtmlText(r.note || '—') + '</td>'
          + '<td>' + escapeHtmlText(r.nextRecheckDate || '—') + '</td>'
          + '<td>' + escapeHtmlText(r.followUp) + (r.followUpDate ? (' (' + escapeHtmlText(r.followUpDate) + ')') : '') + '</td>'
          + '</tr>';
      }).join('\n');
      return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
        + '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
        + '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">\n'
        + '<meta name="referrer" content="no-referrer">\n'
        + '<title>Math RTI Intervention Log — ' + learnerSafe + '</title>\n'
        + '<style>body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0f172a;background:#fff;margin:24px;line-height:1.45}'
        + 'h1{margin:0 0 6px;font-size:1.4rem}.meta{color:#475569;margin:0 0 16px;font-size:.92rem}'
        + 'table{width:100%;border-collapse:collapse;font-size:.9rem}th,td{border:1px solid #cbd5e1;padding:8px 10px;text-align:left;vertical-align:top}'
        + 'th{background:#f8fafc;font-weight:700}tr:nth-child(even) td{background:#fcfdff}'
        + '.note{margin-top:16px;color:#475569;font-size:.85rem}@media print{body{margin:10mm}}</style>\n'
        + '</head>\n<body>\n'
        + '<h1>Guided Math RTI Intervention Log — ' + learnerSafe + '</h1>\n'
        + '<p class="meta">Exported ' + escapeHtmlText(todayStr) + ' · ' + escapeHtmlText(rows.length) + ' check-in ' + (rows.length === 1 ? 'record' : 'records') + '</p>\n'
        + '<table><thead><tr><th>Date</th><th>Step</th><th>Skill</th><th>Observation</th><th>Teacher Note</th><th>Scheduled Recheck</th><th>Follow-Up</th></tr></thead>\n'
        + '<tbody>\n' + rowHtml + '\n</tbody></table>\n'
        + '<p class="note">' + escapeHtmlText(engine.DISCLAIMER || 'Informal math practice. Use these results to guide teaching. They do not establish a grade or diagnosis.') + '</p>\n'
        + '</body>\n</html>\n';
    }

    function buildRtiLogCsv(rows) {
      var headers = ['date', 'learnerCode', 'domain', 'step', 'strand', 'skillName', 'observation', 'observationLabel', 'note', 'adHoc', 'recheckDays', 'nextRecheckDate', 'followUp', 'followUpDate'];
      var lines = [headers.map(escapeCsvCell).join(',')];
      rows.forEach(function (r) {
        lines.push([
          r.date, r.learnerCode, r.domain, r.step, r.strand, r.skillName,
          r.observation, r.observationLabel, r.note, r.adHoc ? 'yes' : 'no',
          r.recheckDays, r.nextRecheckDate, r.followUp, r.followUpDate,
        ].map(escapeCsvCell).join(','));
      });
      return lines.join('\r\n') + '\r\n';
    }

    function renderFollowUps(host) {
      var checks = Array.isArray(profile.teacherChecks) ? profile.teacherChecks : [];
      var rtiRows = typeof engine.buildRtiLogRows === 'function' ? engine.buildRtiLogRows(profile) : [];
      var due = typeof engine.getDueReviews === 'function'
        ? engine.getDueReviews(profile).filter(function (r) { return Number.isFinite(r.teacherCheckAt); })
        : [];
      var pending = checks.filter(function (c) { return c && c.followUp === 'pending'; });
      var recent = checks.filter(function (c) { return c && c.followUp !== 'pending'; }).slice(-5).reverse();
      var wrap = el('div', 'pw-follow-ups');
      wrap.appendChild(el('h3', '', 'Lesson follow-up & 30-second confer log · ' + due.length + ' due'));
      wrap.appendChild(el('p', 'hint', 'Scheduled rechecks appear automatically during practice. Teacher observations stay in the learner’s backpack and do not change scores.'));

      // Misconception summary inline for quick conferring
      var diag = typeof engine.summarizeDiagnostics === 'function' ? engine.summarizeDiagnostics(profile) : null;
      if (diag && Array.isArray(diag.misconceptionSummary) && diag.misconceptionSummary.length) {
        var topMisc = diag.misconceptionSummary.slice(0, 3).map(function (m) {
          return m.label + ' (' + m.count + '×)';
        }).join(' · ');
        wrap.appendChild(el('p', 'hint', 'Recent misconception patterns: ' + topMisc));
      }

      // Collapsible ad-hoc 30-second confer check logger
      var adHocFold = el('details', 'pw-adhoc-check-fold');
      adHocFold.setAttribute('data-mpw-adhoc-fold', 'true');
      adHocFold.appendChild(el('summary', '', 'Log a 30-second confer check'));
      var adBody = el('div', 'pw-rti-fields');

      var stepLbl = el('label', '', 'Step ');
      var stepSel = el('select', 'pw-inline-select');
      stepSel.setAttribute('data-adhoc-step', '');
      bank.MILESTONES.forEach(function (ms) {
        var opt = el('option', '', 'Step ' + ms.step + ' — ' + ms.name);
        opt.value = String(ms.step);
        if (ms.step === (state.activeStep || profile.currentStep)) opt.selected = true;
        stepSel.appendChild(opt);
      });
      stepLbl.appendChild(stepSel);
      adBody.appendChild(stepLbl);

      var adObsLbl = el('label', '', 'Observation ');
      var adObsSel = el('select', 'pw-inline-select');
      adObsSel.setAttribute('data-adhoc-observation', '');
      var adNone = el('option', '', 'Choose an observation');
      adNone.value = '';
      adObsSel.appendChild(adNone);
      Object.keys(observationLabels).forEach(function (val) {
        var o = el('option', '', observationLabels[val]);
        o.value = val;
        adObsSel.appendChild(o);
      });
      adObsLbl.appendChild(adObsSel);
      adBody.appendChild(adObsLbl);

      var adDaysLbl = el('label', '', 'Recheck in ');
      var adDaysSel = el('select', 'pw-inline-select');
      adDaysSel.setAttribute('data-adhoc-recheck-days', '');
      for (var d = 1; d <= 7; d += 1) {
        var dOpt = el('option', '', d + (d === 1 ? ' day' : ' days'));
        dOpt.value = String(d);
        if (d === 1) dOpt.selected = true;
        adDaysSel.appendChild(dOpt);
      }
      adDaysLbl.appendChild(adDaysSel);
      adBody.appendChild(adDaysLbl);

      var adNoteLbl = el('label', '', 'Optional 1-line note ');
      var adNoteInp = el('input', 'pw-rti-note-input');
      adNoteInp.type = 'text';
      adNoteInp.maxLength = 160;
      adNoteInp.placeholder = 'e.g. Modeled trading 10 ones -> 1 ten on mat';
      adNoteInp.setAttribute('data-adhoc-note', '');
      adNoteLbl.appendChild(adNoteInp);
      adBody.appendChild(adNoteLbl);

      var adSaveBtn = el('button', 'pw-btn pw-btn-primary', 'Save confer check');
      adSaveBtn.type = 'button';
      adSaveBtn.disabled = true;
      adSaveBtn.setAttribute('data-adhoc-save', 'true');
      adObsSel.addEventListener('change', function () { adSaveBtn.disabled = !adObsSel.value; });
      adSaveBtn.addEventListener('click', function () {
        if (typeof engine.recordAdHocTeacherCheck !== 'function') return;
        var chosenStep = Number(stepSel.value) || state.activeStep || profile.currentStep || 1;
        var chosenMs = bank.getMilestone(chosenStep);
        var savedChk = engine.recordAdHocTeacherCheck(profile, {
          step: chosenStep,
          strand: chosenMs ? chosenMs.strand : '',
          skillName: chosenMs ? chosenMs.name : ('Step ' + chosenStep),
          observation: adObsSel.value,
          note: adNoteInp.value,
          recheckDays: Number(adDaysSel.value) || 1,
        });
        if (!savedChk) return;
        setFeedback('Logged 30-second confer check for Step ' + chosenStep + ' (recheck scheduled in ' + savedChk.recheckDays + (savedChk.recheckDays === 1 ? ' day' : ' days') + ').', 'good');
        persistIfEnabled();
        renderStageNotice();
        renderTeacherAlerts();
        renderDiagnostics();
        renderMap();
        renderHeatmap();
        focusMathHeading('mpw-teacher-heading');
      });
      adBody.appendChild(adSaveBtn);
      adHocFold.appendChild(adBody);
      wrap.appendChild(adHocFold);

      pending.concat(recent).forEach(function (check) {
        var row = el('div', 'pw-check-row');
        row.setAttribute('data-follow-up', check.followUp);
        var body = el('div');
        body.appendChild(el('strong', '', 'Step ' + check.step + ' · ' + (check.milestoneName || check.skillName || ('Step ' + check.step)) + (check.adHoc ? ' · Confer check' : '')));
        var observed = new Date(check.taughtAt).toLocaleDateString() + ' · ' + (observationLabels[check.observation] || check.observation);
        var isDue = due.some(function (d) { return d.key === check.key && d.teacherCheckAt === check.taughtAt; });
        var outcome = check.followUp === 'independent' ? 'Independent on recheck'
          : (check.followUp === 'needs_practice' ? 'More practice needed'
            : (isDue ? 'Ready for a recheck' : ('Recheck from ' + new Date(check.dueAt).toLocaleDateString())));
        body.appendChild(el('div', 'hint', observed));
        if (check.note) {
          body.appendChild(el('div', 'pw-check-note', 'Note: ' + check.note));
        }
        body.appendChild(el('div', 'pw-check-outcome', outcome));
        row.appendChild(body);
        if (isDue) {
          var inProgress = state.activeItem && state.activeItem._reviewKey === check.key;
          var begin = el('button', 'pw-btn', inProgress ? 'Return to check' : 'Start recheck');
          begin.type = 'button';
          begin.disabled = state.mode !== 'practice' || (!inProgress && state.branchState && state.branchState.phase !== 'standard');
          if (begin.disabled) body.appendChild(el('div', 'hint', 'Finish the current activity first.'));
          begin.addEventListener('click', function () {
            state.welcomeGate = false;
            if (!inProgress) {
              loadNextPractice({ reviewKey: check.key, step: check.step });
            }
            focusMathHeading('mpw-stage-heading');
          });
          row.appendChild(begin);
        }
        wrap.appendChild(row);
      });

      var rtiActions = el('div', 'pw-alert-actions');
      var rtiHtmlBtn = el('button', 'pw-btn pw-btn-quiet', 'Download RTI Intervention Log (.html)');
      rtiHtmlBtn.type = 'button';
      rtiHtmlBtn.setAttribute('data-mpw-export-rti', 'html');
      rtiHtmlBtn.disabled = rtiRows.length === 0;
      rtiHtmlBtn.addEventListener('click', function () {
        var rowsNow = engine.buildRtiLogRows(profile);
        if (!rowsNow.length) return;
        var fname = 'math-rti-log-' + safeFileStem(profile.learnerCode) + '.html';
        var okDl = downloadBlob(fname, buildRtiLogHtmlDocument(rowsNow), 'text/html;charset=utf-8');
        if ($('mpw-export-status')) {
          $('mpw-export-status').textContent = okDl
            ? ('Downloaded RTI Intervention Log (' + fname + ', ' + rowsNow.length + ' rows).')
            : 'RTI log download did not start. Keep this tab open and try again.';
        }
      });
      var rtiCsvBtn = el('button', 'pw-btn pw-btn-quiet', 'Export RTI Log (.csv)');
      rtiCsvBtn.type = 'button';
      rtiCsvBtn.setAttribute('data-mpw-export-rti', 'csv');
      rtiCsvBtn.disabled = rtiRows.length === 0;
      rtiCsvBtn.addEventListener('click', function () {
        var rowsNow = engine.buildRtiLogRows(profile);
        if (!rowsNow.length) return;
        var fname = 'math-rti-log-' + safeFileStem(profile.learnerCode) + '.csv';
        var okDl = downloadBlob(fname, buildRtiLogCsv(rowsNow), 'text/csv;charset=utf-8');
        if ($('mpw-export-status')) {
          $('mpw-export-status').textContent = okDl
            ? ('Exported RTI Intervention Log CSV (' + fname + ', ' + rowsNow.length + ' rows).')
            : 'RTI log CSV download did not start. Keep this tab open and try again.';
        }
      });
      rtiActions.appendChild(rtiHtmlBtn);
      rtiActions.appendChild(rtiCsvBtn);
      wrap.appendChild(rtiActions);

      if (checks.length && !state.rememberDevice && !state.kioskRoster.length) {
        wrap.appendChild(el('p', 'hint', 'Save the Math Backpack before leaving, then open it next time to keep the recheck.'));
      }
      host.appendChild(wrap);
    }

    function renderTeacherAlerts() {
      var host = $('mpw-teacher-alerts');
      if (!host) return;
      clear(host);
      var activeAlerts = (profile.needsTeacherQueue || []).filter(function (a) { return a && !a.resolved; });
      if (!activeAlerts.length) {
        host.appendChild(el('p', 'hint', 'No active 5-minute Teacher Check-In alerts right now.'));
      } else {
        host.appendChild(el('h3', '', 'Needs a 5-minute teacher lesson (' + activeAlerts.length + ')'));
      }
      activeAlerts.forEach(function (al) {
        var card = el('div', 'pw-alert-card');
        card.setAttribute('data-teacher-alert', al.id);
        card.appendChild(el('strong', '', '5-Min Teacher Check-In: Step ' + al.step + ' (' + (al.milestoneName || ('Step ' + al.step)) + ')'));
        card.appendChild(el('p', '', 'Paused after ' + (al.microLessonCycles || 2) + ' visual worked-model cycles. Teach live for 5 minutes in the matched studio, then record an observation below.'));

        var evidence = el('details', 'pw-check-evidence');
        evidence.appendChild(el('summary', '', 'See the missed problem & responses · ' + (al.microLessonCycles || 2) + ' lesson cycles'));
        if (al.prompt) {
          evidence.appendChild(el('strong', '', 'Problem prompt'));
          evidence.appendChild(el('p', '', al.prompt));
        }
        if (al.firstResponse) {
          evidence.appendChild(el('p', 'pw-answer-given', 'First learner response: “' + al.firstResponse + '”'));
        }
        if (al.lastResponse && al.lastResponse !== al.firstResponse) {
          evidence.appendChild(el('p', 'pw-answer-given', 'Latest learner response: “' + al.lastResponse + '”'));
        }
        if (Array.isArray(al.missedResponses) && al.missedResponses.length > 1) {
          evidence.appendChild(el('p', 'hint', 'All recorded attempts: ' + al.missedResponses.join(' · ')));
        }
        if (al.expectedResponse) {
          evidence.appendChild(el('p', '', 'Target model: “' + al.expectedResponse + '”'));
        }
        if (al.misconceptionLabel) {
          evidence.appendChild(el('strong', '', 'Detected pattern: ' + al.misconceptionLabel));
          if (al.misconceptionNote) evidence.appendChild(el('p', 'hint', al.misconceptionNote));
        }
        if (!al.prompt && !al.firstResponse && !al.lastResponse) {
          evidence.appendChild(el('p', 'hint', 'This backpack did not record individual item responses for this alert.'));
        }
        card.appendChild(evidence);

        var row = el('div', 'pw-alert-actions');
        var sbBtn = el('button', 'pw-btn pw-btn-primary', 'Preview 1-Page Math Skill Builder');
        sbBtn.type = 'button';
        sbBtn.setAttribute('data-mpw-alert-builder', String(al.step));
        sbBtn.addEventListener('click', function () {
          renderPrintableBuilder(al);
          focusMathHeading('mpw-builder-sheet');
        });
        row.appendChild(sbBtn);

        var link = el('a', 'pw-btn', 'Open ' + (al.studioLabel || 'Math Teach Studio'));
        link.href = al.studioHref || 'packets-math-studio.html';
        link.target = '_blank';
        link.rel = 'noopener';
        link.setAttribute('aria-label', 'Open ' + (al.studioLabel || 'Math Teach Studio') + ' in a new tab');
        row.appendChild(link);
        card.appendChild(row);

        var finish = el('div', 'pw-lesson-finish');
        var obsLabel = el('label', '', 'How did the guided math check-in go? ');
        var choice = el('select');
        choice.setAttribute('data-lesson-observation', '');
        var none = el('option', '', 'Choose an observation');
        none.value = '';
        choice.appendChild(none);
        Object.keys(observationLabels).forEach(function (val) {
          var opt = el('option', '', observationLabels[val]);
          opt.value = val;
          choice.appendChild(opt);
        });
        obsLabel.appendChild(choice);
        finish.appendChild(obsLabel);

        var daysLabel = el('label', '', 'Recheck in ');
        var daysSel = el('select', 'pw-inline-select');
        daysSel.setAttribute('data-lesson-recheck-days', '');
        for (var rd = 1; rd <= 7; rd += 1) {
          var rdOpt = el('option', '', rd + (rd === 1 ? ' day' : ' days'));
          rdOpt.value = String(rd);
          if (rd === 1) rdOpt.selected = true;
          daysSel.appendChild(rdOpt);
        }
        daysLabel.appendChild(daysSel);
        finish.appendChild(daysLabel);

        var noteLabel = el('label', '', 'Note (optional) ');
        var noteInp = el('input', 'pw-rti-note-input');
        noteInp.type = 'text';
        noteInp.maxLength = 160;
        noteInp.placeholder = '1-line confer note (optional)';
        noteInp.setAttribute('data-lesson-note', '');
        noteLabel.appendChild(noteInp);
        finish.appendChild(noteLabel);

        var doneBtn = el('button', 'pw-btn', 'Record lesson & schedule recheck');
        doneBtn.type = 'button';
        doneBtn.disabled = true;
        choice.addEventListener('change', function () { doneBtn.disabled = !choice.value; });
        doneBtn.addEventListener('click', function () {
          var rDays = Number(daysSel.value) || 1;
          if (typeof engine.recordTeacherCheck === 'function') {
            if (!engine.recordTeacherCheck(profile, al.id, { observation: choice.value, note: noteInp.value, recheckDays: rDays })) return;
          } else {
            al.resolved = true;
            profile.skillCycles['s' + al.step] = 0;
          }
          setFeedback('Lesson recorded. A math recheck is scheduled in ' + rDays + (rDays === 1 ? ' day.' : ' days.'), 'good');
          persistIfEnabled();
          renderStageNotice();
          renderTeacherAlerts();
          renderMap();
          renderHeatmap();
          focusMathHeading('mpw-teacher-heading');
        });
        finish.appendChild(doneBtn);
        card.appendChild(finish);

        var dismiss = el('button', 'pw-btn pw-btn-quiet', 'Unlock without recording');
        dismiss.type = 'button';
        dismiss.addEventListener('click', function () {
          if (typeof engine.resolveTeacherAlert === 'function') {
            engine.resolveTeacherAlert(profile, al.id);
          } else {
            al.resolved = true;
          }
          profile.skillCycles['s' + al.step] = 0;
          persistIfEnabled();
          renderStageNotice();
          renderTeacherAlerts();
          renderMap();
          renderHeatmap();
          focusMathHeading('mpw-teacher-heading');
        });
        card.appendChild(dismiss);
        host.appendChild(card);
      });
      renderFollowUps(host);
    }

    function buildSkillBuilderHtmlDocument(sheet) {
      if (!sheet) return '';
      var learnerSafe = escapeHtmlText(sheet.learnerCode || profile.learnerCode || 'MathExplorer1');
      var metaBits = [
        'Learner code: ' + (sheet.learnerCode || profile.learnerCode || 'MathExplorer1'),
        'Tier: ' + (sheet.tier || 'Core CRA'),
        'Strand: ' + (sheet.strandLabel || sheet.strand || 'Math'),
        'Live studio: ' + (sheet.studioLabel || 'Math Intervention Studio'),
      ];
      var weAns = Array.isArray(sheet.weDoAnswers) ? sheet.weDoAnswers : [];
      var youAns = Array.isArray(sheet.youDoAnswers) ? sheet.youDoAnswers : [];
      var fullKey = (weAns.length || youAns.length)
        ? weAns.concat(youAns)
        : (Array.isArray(sheet.answerKey) ? sheet.answerKey : []);

      var parts = [];
      parts.push('<header class="sb-head">');
      parts.push('<h1>' + escapeHtmlText(sheet.title || ('Step ' + sheet.step + ' Skill Builder')) + '</h1>');
      parts.push('<p class="sb-meta">' + escapeHtmlText(metaBits.join(' · ')) + '</p>');
      parts.push('</header>');

      if (sheet.sayAloudCue || sheet.ifStuckCue || sheet.exitRule) {
        parts.push('<section class="sb-sec sb-para"><h2>Teacher / Paraprofessional Script &amp; Exit Rule</h2>');
        if (sheet.sayAloudCue) parts.push('<p><strong>Read aloud:</strong> ' + escapeHtmlText(sheet.sayAloudCue) + '</p>');
        if (sheet.ifStuckCue) parts.push('<p><strong>If stuck:</strong> ' + escapeHtmlText(sheet.ifStuckCue) + '</p>');
        if (sheet.exitRule) parts.push('<p><strong>Exit rule:</strong> ' + escapeHtmlText(sheet.exitRule) + '</p>');
        parts.push('</section>');
      }
      if (sheet.warmUpHook) {
        parts.push('<section class="sb-sec"><h2>1. Concrete / Visual Warm-Up</h2><p>' + escapeHtmlText(sheet.warmUpHook) + '</p></section>');
      }
      if (sheet.observedContrast) {
        parts.push('<section class="sb-sec sb-contrast"><h2>Observed Error Pattern &amp; Coaching Focus</h2><p>' + escapeHtmlText(sheet.observedContrast) + '</p></section>');
      }
      if (sheet.iDoModel) {
        parts.push('<section class="sb-sec"><h2>2. I Do — Explicit CRA Model: ' + escapeHtmlText(sheet.iDoModel.title || '') + '</h2>');
        if (sheet.iDoModel.problem) {
          parts.push('<p><strong>Model problem' + (sheet.iDoModel.activityTitle ? (' (' + escapeHtmlText(sheet.iDoModel.activityTitle) + ')') : '') + ':</strong> ' + escapeHtmlText(sheet.iDoModel.problem) + '</p>');
        }
        if (Array.isArray(sheet.iDoModel.steps) && sheet.iDoModel.steps.length) {
          parts.push('<ul>' + sheet.iDoModel.steps.map(function (stLine) { return '<li>' + escapeHtmlText(stLine) + '</li>'; }).join('') + '</ul>');
        }
        if (sheet.iDoModel.teacherScript) {
          parts.push('<p><strong>Teacher model:</strong> ' + escapeHtmlText(sheet.iDoModel.teacherScript) + '</p>');
        }
        parts.push('</section>');
      }
      if (fullKey.length) {
        parts.push('<section class="sb-sec sb-key"><h2>Teacher / Para Answer Key (We Do &amp; You Do)</h2><ul>');
        fullKey.forEach(function (ak) {
          var tail = (ak.explanation && ak.explanation !== ak.answer) ? (' — ' + ak.explanation) : '';
          parts.push('<li><strong>' + escapeHtmlText(ak.label) + ':</strong> ' + escapeHtmlText(ak.answer + tail) + '</li>');
        });
        parts.push('</ul></section>');
      }
      parts.push('<section class="sb-clip">');
      parts.push('<div class="sb-clip-checks"><span>&#9744; Independent</span><span>&#9744; Needed 1 Cue</span><span>&#9744; Revisit Tomorrow</span></div>');
      parts.push('<div class="sb-clip-meta"><span>Date: ______________________</span><span>Led by (Initials): ______________</span></div>');
      parts.push('</section>');

      parts.push('<div class="sb-fold">&#9986; Fold back or tear off — Student Practice Strip</div>');

      parts.push('<div class="sb-student">');
      parts.push('<p class="sb-student-head">Student Practice Strip · Learner code: ' + learnerSafe + ' · Step ' + escapeHtmlText(sheet.step) + ' — ' + escapeHtmlText(sheet.milestoneName || '') + '</p>');
      if (Array.isArray(sheet.weDoPrompts) && sheet.weDoPrompts.length) {
        parts.push('<section class="sb-sec"><h2>3. We Do — Guided Practice (' + sheet.weDoPrompts.length + ' prompts)</h2><ol>');
        sheet.weDoPrompts.forEach(function (wp) {
          parts.push('<li><p class="sb-prompt">' + escapeHtmlText(wp.prompt + (wp.activityTitle ? (' [' + wp.activityTitle + ']') : '')) + '</p>');
          if (wp.coachingCue) parts.push('<p class="sb-cue">Coaching cue: ' + escapeHtmlText(wp.coachingCue) + '</p>');
          parts.push('<div class="sb-line"></div></li>');
        });
        parts.push('</ol></section>');
      }
      if (Array.isArray(sheet.youDoProblems) && sheet.youDoProblems.length) {
        parts.push('<section class="sb-sec"><h2>4. You Do — Independent Check (' + sheet.youDoProblems.length + ' problems)</h2><ol>');
        sheet.youDoProblems.forEach(function (yp) {
          var tagTxt = yp.type === 'capstone_transfer' && yp.schema ? ('[' + yp.schema + '] ') : (yp.activityTitle ? ('[' + yp.activityTitle + '] ') : '');
          parts.push('<li><p class="sb-prompt">' + escapeHtmlText(tagTxt + yp.prompt) + '</p>');
          if (Array.isArray(yp.choices) && yp.choices.length) {
            parts.push('<p class="sb-cue">Choices: ' + escapeHtmlText(yp.choices.join('   ·   ')) + '</p>');
          }
          parts.push('<div class="sb-line"></div></li>');
        });
        parts.push('</ol></section>');
      }
      if (sheet.disclaimer) {
        parts.push('<p class="sb-disc">' + escapeHtmlText(sheet.disclaimer) + '</p>');
      }
      parts.push('</div>');

      var css = [
        '@page { size: letter; margin: 10mm; }',
        '* { box-sizing: border-box; }',
        'body { margin: 0; padding: 14px; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: #0f172a; background: #ffffff; font-size: 10.5pt; line-height: 1.35; }',
        '.sb-wrap { max-width: 780px; margin: 0 auto; }',
        '.sb-head { border-bottom: 2px solid #1d4ed8; padding-bottom: 6px; margin-bottom: 8px; }',
        '.sb-head h1 { margin: 0 0 3px; font-size: 14pt; }',
        '.sb-meta { margin: 0; font-size: 9pt; color: #334155; }',
        '.sb-sec { margin: 7px 0; padding: 7px 10px; border: 1px solid #94a3b8; border-radius: 6px; break-inside: avoid; }',
        '.sb-sec h2 { margin: 0 0 4px; font-size: 10.8pt; }',
        '.sb-sec p { margin: 0 0 4px; }',
        '.sb-sec p:last-child { margin-bottom: 0; }',
        '.sb-sec ul, .sb-sec ol { margin: 3px 0 0; padding-left: 1.3rem; }',
        '.sb-sec li { margin-bottom: 5px; break-inside: avoid; }',
        '.sb-para { border-left: 4px solid #1d4ed8; background: #f8fafc; }',
        '.sb-contrast { border-left: 4px solid #b45309; background: #fffbeb; }',
        '.sb-key { border-style: dashed; background: #f8fafc; }',
        '.sb-clip { margin: 8px 0; padding: 7px 10px; border: 1.5px solid #0f172a; border-radius: 6px; break-inside: avoid; }',
        '.sb-clip-checks { display: flex; flex-wrap: wrap; gap: 14px; font-weight: 700; margin-bottom: 5px; }',
        '.sb-clip-meta { display: flex; flex-wrap: wrap; gap: 18px; font-size: 9.2pt; color: #334155; }',
        '.sb-fold { margin: 12px 0; padding-top: 6px; border-top: 2px dashed #0f172a; text-align: center; font-size: 9pt; font-weight: 800; letter-spacing: 0.04em; text-transform: uppercase; break-after: avoid; page-break-after: avoid; }',
        '.sb-student { break-inside: avoid; page-break-inside: avoid; }',
        '.sb-student-head { margin: 0 0 6px; font-size: 9.2pt; font-weight: 700; color: #334155; break-after: avoid; page-break-after: avoid; }',
        '.sb-prompt { font-weight: 600; margin: 0 0 2px; }',
        '.sb-cue { font-size: 9pt; color: #334155; margin: 0 0 3px; }',
        '.sb-line { height: 18pt; border-bottom: 1pt dashed #475569; margin-top: 3px; }',
        '.sb-disc { margin: 8px 0 0; font-size: 8.5pt; color: #475569; }',
        '@media print { body { padding: 0; } .sb-sec, .sb-para, .sb-contrast, .sb-key { background: #ffffff; border-color: #000000; } }',
      ].join('\n');

      return [
        '<!doctype html>',
        '<html lang="en">',
        '<head>',
        '<meta charset="utf-8">',
        '<meta name="viewport" content="width=device-width, initial-scale=1">',
        '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">',
        '<meta name="referrer" content="no-referrer">',
        '<title>' + escapeHtmlText(sheet.title || 'Math Skill Builder') + ' — ' + learnerSafe + '</title>',
        '<style>',
        css,
        '</style>',
        '</head>',
        '<body>',
        '<main class="sb-wrap">',
        parts.join('\n'),
        '</main>',
        '</body>',
        '</html>',
      ].join('\n');
    }

    function renderPrintableBuilder(stepOrAlert) {
      var host = $('mpw-builder-sheet');
      if (!host) return;
      closeDrawers('builder');
      var targetArg = stepOrAlert;
      if (typeof targetArg === 'number' || typeof targetArg === 'string' || targetArg == null) {
        var reqStep = Number(targetArg) || state.activeStep || profile.currentStep || 1;
        var matchingAlert = (profile.needsTeacherQueue || []).find(function (a) {
          return a && !a.resolved && a.step === reqStep;
        });
        targetArg = matchingAlert || reqStep;
      }
      var sheet = typeof engine.buildSkillBuilderSheet === 'function'
        ? engine.buildSkillBuilderSheet(targetArg, { learnerCode: profile.learnerCode })
        : null;
      clear(host);
      host.hidden = false;
      if (!sheet) {
        var msFallback = bank.getMilestone(Number(stepOrAlert) || profile.currentStep);
        host.appendChild(el('h2', '', '1-Page Math Skill Builder — Step ' + msFallback.step + ': ' + msFallback.name));
        host.appendChild(el('p', 'hint', 'Learner code: ' + profile.learnerCode + ' · Live studio: ' + msFallback.studioLabel));
        host.appendChild(el('h3', '', 'Strategy Anchor: ' + msFallback.miniLessonTitle));
        var ulFb = el('ul');
        (msFallback.miniLessonSteps || []).forEach(function (s) { ulFb.appendChild(el('li', '', s)); });
        host.appendChild(ulFb);
        host.appendChild(el('h3', '', 'Guided & Independent Practice'));
        var olFb = el('ol');
        (msFallback.skillBuilderPrompts || []).forEach(function (p) { olFb.appendChild(el('li', '', p)); });
        host.appendChild(olFb);
      } else {
        var head = el('div', 'mpw-sb-head');
        head.appendChild(el('h2', '', sheet.title));
        var metaBits = [
          'Learner code: ' + (sheet.learnerCode || profile.learnerCode),
          'Tier: ' + (sheet.tier || 'Core CRA'),
          'Strand: ' + (sheet.strandLabel || sheet.strand),
          'Live studio: ' + (sheet.studioLabel || 'Math Intervention Studio'),
        ];
        head.appendChild(el('p', 'hint mpw-sb-meta', metaBits.join(' · ')));
        host.appendChild(head);

        if (sheet.sayAloudCue || sheet.ifStuckCue || sheet.exitRule) {
          var paraSec = el('section', 'mpw-sb-section mpw-sb-para-box');
          paraSec.setAttribute('data-mpw-sb', 'para-script');
          paraSec.appendChild(el('h3', '', 'Teacher / Paraprofessional Script & Exit Rule'));
          if (sheet.sayAloudCue) {
            var sayP = el('p', 'mpw-sb-say');
            sayP.appendChild(el('strong', '', 'Read aloud: '));
            sayP.appendChild(document.createTextNode(sheet.sayAloudCue));
            paraSec.appendChild(sayP);
          }
          if (sheet.ifStuckCue) {
            var stuckP = el('p', 'mpw-sb-stuck');
            stuckP.appendChild(el('strong', '', 'If stuck: '));
            stuckP.appendChild(document.createTextNode(sheet.ifStuckCue));
            paraSec.appendChild(stuckP);
          }
          if (sheet.exitRule) {
            var exitP = el('p', 'mpw-sb-exit');
            exitP.appendChild(el('strong', '', 'Exit rule: '));
            exitP.appendChild(document.createTextNode(sheet.exitRule));
            paraSec.appendChild(exitP);
          }
          host.appendChild(paraSec);
        }

        if (sheet.warmUpHook) {
          var warmSec = el('section', 'mpw-sb-section');
          warmSec.setAttribute('data-mpw-sb', 'warmup');
          warmSec.appendChild(el('h3', '', '1. Concrete / Visual Warm-Up'));
          warmSec.appendChild(el('p', '', sheet.warmUpHook));
          host.appendChild(warmSec);
        }

        if (sheet.observedContrast) {
          var contrastSec = el('section', 'mpw-sb-section mpw-sb-contrast');
          contrastSec.setAttribute('data-mpw-sb', 'contrast');
          contrastSec.appendChild(el('h3', '', 'Observed Error Pattern & Coaching Focus'));
          contrastSec.appendChild(el('p', '', sheet.observedContrast));
          host.appendChild(contrastSec);
        }

        if (sheet.iDoModel) {
          var iDoSec = el('section', 'mpw-sb-section');
          iDoSec.setAttribute('data-mpw-sb', 'ido');
          iDoSec.appendChild(el('h3', '', '2. I Do — Explicit CRA Model: ' + sheet.iDoModel.title));
          if (sheet.iDoModel.problem) {
            var pLine = el('p', 'mpw-sb-model-prob');
            pLine.appendChild(el('strong', '', 'Model problem' + (sheet.iDoModel.activityTitle ? (' (' + sheet.iDoModel.activityTitle + ')') : '') + ': '));
            pLine.appendChild(document.createTextNode(sheet.iDoModel.problem));
            iDoSec.appendChild(pLine);
          }
          if (Array.isArray(sheet.iDoModel.steps) && sheet.iDoModel.steps.length) {
            var craUl = el('ul', 'mpw-sb-cra-list');
            sheet.iDoModel.steps.forEach(function (stLine) {
              craUl.appendChild(el('li', '', stLine));
            });
            iDoSec.appendChild(craUl);
          }
          if (sheet.iDoModel.teacherScript) {
            var scriptP = el('p', 'mpw-sb-script');
            scriptP.appendChild(el('strong', '', 'Teacher model: '));
            scriptP.appendChild(document.createTextNode(sheet.iDoModel.teacherScript));
            iDoSec.appendChild(scriptP);
          }
          host.appendChild(iDoSec);
        }

        var weAnswersList = Array.isArray(sheet.weDoAnswers) ? sheet.weDoAnswers : [];
        var youAnswersList = Array.isArray(sheet.youDoAnswers) ? sheet.youDoAnswers : [];
        var combinedKey = (weAnswersList.length || youAnswersList.length)
          ? weAnswersList.concat(youAnswersList)
          : (Array.isArray(sheet.answerKey) ? sheet.answerKey : []);
        if (combinedKey.length) {
          var keySec = el('section', 'mpw-sb-section mpw-sb-answer-key');
          keySec.setAttribute('data-mpw-sb', 'answer-key');
          keySec.appendChild(el('h3', '', 'Teacher / Para Answer Key (We Do & You Do)'));
          var keyUl = el('ul', 'mpw-sb-key-list');
          combinedKey.forEach(function (ak) {
            var li = el('li');
            li.appendChild(el('strong', '', ak.label + ': '));
            li.appendChild(document.createTextNode(ak.answer + (ak.explanation && ak.explanation !== ak.answer ? (' — ' + ak.explanation) : '')));
            keyUl.appendChild(li);
          });
          keySec.appendChild(keyUl);
          host.appendChild(keySec);
        }

        var clipSec = el('section', 'mpw-sb-clipboard');
        clipSec.setAttribute('data-mpw-sb', 'clipboard');
        var clipChecks = el('div', 'mpw-sb-clipboard-checks');
        clipChecks.appendChild(el('span', '', '\u2610 Independent'));
        clipChecks.appendChild(el('span', '', '\u2610 Needed 1 Cue'));
        clipChecks.appendChild(el('span', '', '\u2610 Revisit Tomorrow'));
        clipSec.appendChild(clipChecks);
        var clipMeta = el('div', 'mpw-sb-clipboard-meta');
        clipMeta.appendChild(el('span', '', 'Date: ______________________'));
        clipMeta.appendChild(el('span', '', 'Led by (Initials): ______________'));
        clipSec.appendChild(clipMeta);
        host.appendChild(clipSec);

        var foldLine = el('div', 'mpw-sb-fold-line', '\u2702 Fold back or tear off \u2014 Student Practice Strip');
        foldLine.setAttribute('data-mpw-sb', 'fold-line');
        host.appendChild(foldLine);

        var studentStrip = el('div', 'mpw-sb-student-strip');
        studentStrip.setAttribute('data-mpw-sb', 'student-strip');
        studentStrip.appendChild(el(
          'p',
          'mpw-sb-student-head',
          'Student Practice Strip · Learner code: ' + (sheet.learnerCode || profile.learnerCode) + ' · Step ' + sheet.step + ' — ' + (sheet.milestoneName || '')
        ));

        if (Array.isArray(sheet.weDoPrompts) && sheet.weDoPrompts.length) {
          var weDoSec = el('section', 'mpw-sb-section');
          weDoSec.setAttribute('data-mpw-sb', 'wedo');
          weDoSec.appendChild(el('h3', '', '3. We Do — Guided Practice (' + sheet.weDoPrompts.length + ' prompts)'));
          var weOl = el('ol', 'mpw-sb-list');
          sheet.weDoPrompts.forEach(function (wp) {
            var li = el('li', 'mpw-sb-item');
            li.appendChild(el('p', 'mpw-sb-prompt', wp.prompt + (wp.activityTitle ? (' [' + wp.activityTitle + ']') : '')));
            if (wp.coachingCue) {
              li.appendChild(el('p', 'hint mpw-sb-cue', 'Coaching cue: ' + wp.coachingCue));
            }
            li.appendChild(el('div', 'mpw-sb-write-line'));
            weOl.appendChild(li);
          });
          weDoSec.appendChild(weOl);
          studentStrip.appendChild(weDoSec);
        }

        if (Array.isArray(sheet.youDoProblems) && sheet.youDoProblems.length) {
          var youDoSec = el('section', 'mpw-sb-section');
          youDoSec.setAttribute('data-mpw-sb', 'youdo');
          youDoSec.appendChild(el('h3', '', '4. You Do — Independent Check (' + sheet.youDoProblems.length + ' problems)'));
          var youOl = el('ol', 'mpw-sb-list');
          sheet.youDoProblems.forEach(function (yp) {
            var li = el('li', 'mpw-sb-item');
            var tagTxt = yp.type === 'capstone_transfer' && yp.schema ? ('[' + yp.schema + '] ') : (yp.activityTitle ? ('[' + yp.activityTitle + '] ') : '');
            li.appendChild(el('p', 'mpw-sb-prompt', tagTxt + yp.prompt));
            if (Array.isArray(yp.choices) && yp.choices.length) {
              li.appendChild(el('p', 'hint mpw-sb-choices', 'Choices: ' + yp.choices.join('   ·   ')));
            }
            li.appendChild(el('div', 'mpw-sb-write-line'));
            youOl.appendChild(li);
          });
          youDoSec.appendChild(youOl);
          studentStrip.appendChild(youDoSec);
        }

        if (sheet.disclaimer) {
          var discP = el('p', 'hint mpw-sb-disclaimer', sheet.disclaimer);
          discP.setAttribute('data-mpw-sb', 'disclaimer');
          studentStrip.appendChild(discP);
        }
        host.appendChild(studentStrip);
      }
      var actions = el('div', 'pw-alert-actions pw-no-print');
      var pr = el('button', 'pw-btn pw-btn-primary', 'Print Skill Builder');
      pr.type = 'button';
      pr.addEventListener('click', function () { window.print(); });
      var hd = el('button', 'pw-btn pw-btn-quiet', 'Hide preview');
      hd.type = 'button';
      hd.id = 'mpw-builder-sheet-close';
      hd.addEventListener('click', function () {
        host.hidden = true;
        clear(host);
      });
      actions.appendChild(pr);
      if (sheet) {
        var dlHtmlBtn = el('button', 'pw-btn', 'Download Printable Skill Builder (.html)');
        dlHtmlBtn.type = 'button';
        dlHtmlBtn.id = 'mpw-builder-download-html';
        dlHtmlBtn.addEventListener('click', function () {
          var docHtml = buildSkillBuilderHtmlDocument(sheet);
          var fname = 'math-skill-builder-step-' + sheet.step + '-' + safeFileStem(sheet.learnerCode || profile.learnerCode) + '.html';
          downloadBlob(fname, docHtml, 'text/html;charset=utf-8');
          setFeedback('Saved standalone Printable Math Skill Builder (' + fname + ').', 'good');
        });
        actions.appendChild(dlHtmlBtn);
      }
      if (sheet && sheet.studioHref) {
        var stHref = String(sheet.studioHref);
        var stHashBits = [];
        var sbLearner = String(sheet.learnerCode || profile.learnerCode || '').trim();
        if (sbLearner) stHashBits.push('learners=' + encodeURIComponent(sbLearner));
        var sbProblems = [];
        if (sheet.iDoModel && sheet.iDoModel.problem) sbProblems.push(sheet.iDoModel.problem);
        (sheet.weDoPrompts || []).forEach(function (wp) { if (wp && wp.prompt) sbProblems.push(wp.prompt); });
        (sheet.youDoProblems || []).forEach(function (yp) { if (yp && yp.prompt) sbProblems.push(yp.prompt); });
        if (sbProblems.length) stHashBits.push('problems=' + encodeURIComponent(sbProblems.slice(0, 6).join('\n')));
        if (stHashBits.length) {
          stHref += (stHref.indexOf('#') >= 0 ? '&' : '#') + stHashBits.join('&');
        }
        var stLink = el('a', 'pw-btn', 'Open ' + (sheet.studioLabel || 'Live Studio'));
        stLink.href = stHref;
        stLink.target = '_blank';
        stLink.rel = 'noopener';
        actions.appendChild(stLink);
      }
      actions.appendChild(hd);
      host.appendChild(actions);
    }

    function renderPrintableCertificate(cert) {
      var host = $('mpw-builder-sheet');
      if (!host || !cert) return;
      closeDrawers('builder');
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
        box = { config: state.mailbox, sending: false, lastError: '', lastSentAt: 0, lastSentResult: null };
        deliveries.set(profile, box);
      }
      return box;
    }

    function saveMailboxToTabSession(cfg) {
      // Never write shared kiosk room keys into sessionStorage (preserves station secrecy across classrooms).
      if (roster.length) return;
      try {
        if (!window.sessionStorage) return;
        if (cfg) window.sessionStorage.setItem(mailboxTabKey, JSON.stringify(cfg));
        else window.sessionStorage.removeItem(mailboxTabKey);
      } catch (_) {}
    }

    function restoreMailboxFromTabSession() {
      if (roster.length) return null;
      try {
        var raw = window.sessionStorage && window.sessionStorage.getItem(mailboxTabKey);
        if (!raw) return null;
        var parsed = safeJsonParse(raw);
        if (!parsed || typeof parsed !== 'object') return null;
        var chk = validateMailboxEndpoint(parsed.endpoint);
        if (!chk.ok) return null;
        if (parsed.mode === 'lite' && MAILBOX_ROOM_CODE_RE.test(String(parsed.code || '')) && MAILBOX_ROOM_KEY_RE.test(String(parsed.roomKey || ''))) {
          return { mode: 'lite', endpoint: chk.url, code: String(parsed.code), roomKey: String(parsed.roomKey) };
        }
        if (parsed.mode === 'full' && MAILBOX_PACK_ID_RE.test(String(parsed.packId || '')) && MAILBOX_SECRET_RE.test(String(parsed.secret || ''))) {
          return { mode: 'full', endpoint: chk.url, packId: String(parsed.packId), secret: String(parsed.secret), expiresAt: String(parsed.expiresAt || '') };
        }
      } catch (_) {}
      return null;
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
      if ($('mpw-zen-backup')) {
        $('mpw-zen-backup').hidden = !(cfg && cfg.mode === 'lite' && box.lastSentAt > 0 && box.lastSentResult);
      }
      if ($('mpw-zen-save')) {
        var picking = !!(roster.length && !state.kioskActiveCode);
        $('mpw-zen-save').hidden = !!cfg || picking;
      }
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
      saveMailboxToTabSession(state.mailbox);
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
        box.lastSentAt = Date.now();
        box.lastSentResult = result;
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
      if ($('mpw-step-select')) $('mpw-step-select').value = String(curStep);
      if ($('mpw-home-lang')) $('mpw-home-lang').value = profile.homeLanguage || 'en';
      if ($('mpw-weekly-goal')) $('mpw-weekly-goal').value = String(profile.weeklyGoalMin || 45);
      if ($('mpw-toggle-untimed')) $('mpw-toggle-untimed').setAttribute('aria-pressed', profile.untimedMode ? 'true' : 'false');
      if ($('mpw-toggle-slow')) $('mpw-toggle-slow').setAttribute('aria-pressed', profile.calmPace ? 'true' : 'false');
      if ($('mpw-toggle-autoread')) $('mpw-toggle-autoread').setAttribute('aria-pressed', state.autoRead ? 'true' : 'false');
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
      renderMathStory(curStep, ms);
    }

    function renderAll() {
      renderCelebration();
      renderStageMeter();
      renderStageNotice();
      renderWorldScene();
      renderStepUnits();
      renderBilingualNote();
      renderStage();
      renderMap();
      renderStrands();
      renderHeatmap();
      renderTeacherAlerts();
      renderDiagnostics();
      if (state.progressDrawerOpen) renderProgressDrawer();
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
      $('mpw-learner-code').readOnly = !!(assigned || roster.length);
      $('mpw-learner-code').addEventListener('change', function (e) {
        var code = String(e.target.value || '').trim().slice(0, 40);
        if (!assigned && !roster.length && code && code !== profile.learnerCode) {
          profilesHere[profile.learnerCode] = profile;
          profile = mathProfileFor(code);
          resetMathView();
          loadNextPractice({ step: profile.currentStep });
          applyPendingHubOverrides();
          setFeedback('Now practicing as ' + profile.learnerCode + '. Each learner has separate progress.', 'good');
        }
        e.target.value = profile.learnerCode;
      });
    }
    function toggleLargeText() {
      var on = document.body.classList.toggle('pw-large-text');
      if ($('mpw-toggle-large')) $('mpw-toggle-large').setAttribute('aria-pressed', on ? 'true' : 'false');
      if ($('mpw-zen-large')) $('mpw-zen-large').setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    function toggleHighContrast() {
      var on = document.body.classList.toggle('pw-high-contrast');
      if ($('mpw-toggle-hc')) $('mpw-toggle-hc').setAttribute('aria-pressed', on ? 'true' : 'false');
      if ($('mpw-zen-hc')) $('mpw-zen-hc').setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    function applyWideSpacing(on) {
      state.wideSpacing = !!on;
      document.body.classList.toggle('pw-wide-spacing', state.wideSpacing);
      if ($('mpw-toggle-spacing')) $('mpw-toggle-spacing').setAttribute('aria-pressed', state.wideSpacing ? 'true' : 'false');
      if ($('mpw-zen-spacing')) $('mpw-zen-spacing').setAttribute('aria-pressed', state.wideSpacing ? 'true' : 'false');
    }
    function toggleWideSpacing() {
      applyWideSpacing(!state.wideSpacing);
      if (state.kioskActiveCode && profile) profile.wideSpacing = state.wideSpacing;
    }
    if ($('mpw-toggle-large')) $('mpw-toggle-large').addEventListener('click', toggleLargeText);
    if ($('mpw-zen-large')) $('mpw-zen-large').addEventListener('click', toggleLargeText);
    if ($('mpw-toggle-hc')) $('mpw-toggle-hc').addEventListener('click', toggleHighContrast);
    if ($('mpw-zen-hc')) $('mpw-zen-hc').addEventListener('click', toggleHighContrast);
    if ($('mpw-toggle-spacing')) $('mpw-toggle-spacing').addEventListener('click', toggleWideSpacing);
    if ($('mpw-zen-spacing')) $('mpw-zen-spacing').addEventListener('click', toggleWideSpacing);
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
    if ($('mpw-toggle-slow')) {
      $('mpw-toggle-slow').setAttribute('aria-pressed', profile.calmPace ? 'true' : 'false');
      $('mpw-toggle-slow').addEventListener('click', function (e) {
        profile.calmPace = !profile.calmPace;
        e.currentTarget.setAttribute('aria-pressed', profile.calmPace ? 'true' : 'false');
        if (manipAudioEl) {
          try { manipAudioEl.playbackRate = profile.calmPace ? 0.85 : 1.0; } catch (_) {}
        }
        persistIfEnabled();
        var curS = state.activeStep || profile.currentStep || 1;
        renderMathStory(curS, bank.getMilestone(curS));
        setFeedback(profile.calmPace ? 'Calm reading pace (0.85×) enabled.' : 'Standard reading pace restored.', '');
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
    if ($('mpw-zen-progress')) {
      $('mpw-zen-progress').addEventListener('click', function (e) {
        markActive();
        var opening = !state.progressDrawerOpen;
        if (opening) {
          closeDrawers('progress');
          state.progressDrawerOpen = true;
          state.progressDrawerOpener = state.zenMode ? ($('mpw-zen-tools') && $('mpw-zen-tools').querySelector('summary')) : e.currentTarget;
          if ($('mpw-zen-tools')) $('mpw-zen-tools').open = false;
        } else {
          state.progressDrawerOpen = false;
          state.drawerCertStep = null;
        }
        renderProgressDrawer();
        if (state.progressDrawerOpen) focusEl($('mpw-progress-drawer-close'));
      });
    }
    if ($('mpw-zen-goal-pill')) {
      $('mpw-zen-goal-pill').addEventListener('click', function (e) {
        markActive();
        var opening = !state.progressDrawerOpen;
        if (opening) {
          closeDrawers('progress');
          state.progressDrawerOpen = true;
          state.progressDrawerOpener = e.currentTarget;
          if ($('mpw-zen-tools')) $('mpw-zen-tools').open = false;
        } else {
          state.progressDrawerOpen = false;
          state.drawerCertStep = null;
        }
        renderProgressDrawer();
        if (state.progressDrawerOpen) focusEl($('mpw-progress-drawer-close'));
      });
    }
    if ($('mpw-zen-capstone')) {
      $('mpw-zen-capstone').addEventListener('click', function () {
        if ($('mpw-zen-tools')) $('mpw-zen-tools').open = false;
        openCapstone();
      });
    }
    if ($('mpw-zen-warmup')) {
      $('mpw-zen-warmup').addEventListener('click', function () {
        if ($('mpw-zen-tools')) $('mpw-zen-tools').open = false;
        openWarmup();
      });
    }
    if ($('mpw-zen-backup')) {
      $('mpw-zen-backup').addEventListener('click', function () {
        var box = deliveryForMath();
        var resObj = (box && box.lastSentResult) || resultForFile();
        var fname = 'math-pathway-results-' + safeFileStem(profile.learnerCode) + '.json';
        var started = downloadBlob(fname, JSON.stringify(resObj, null, 2), 'application/json');
        mathMailboxStatus(started
          ? ('Saved backup copy (' + fname + ') on this device.')
          : 'The backup download did not start. Keep this tab open and try again.', started ? 'good' : 'warn');
      });
    }
    if ($('mpw-home-lang')) {
      populateLanguageSelect();
      $('mpw-home-lang').addEventListener('change', function (e) {
        profile.homeLanguage = String(e.target.value || 'en');
        if (speech && typeof speech.setLang === 'function') speech.setLang(profile.homeLanguage);
        persistIfEnabled();
        renderBilingualNote();
        var curSLang = state.activeStep || profile.currentStep || 1;
        renderMathStory(curSLang, bank.getMilestone(curSLang));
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
    function toggleStrategyWallFromToolbar(openerEl) {
      if (state.strategyWallOpen) {
        closeStrategyWall(true);
      } else {
        openStrategyWall({ opener: openerEl, fromProblem: false, cardId: '' });
      }
    }
    if ($('mpw-open-strategy-wall')) {
      $('mpw-open-strategy-wall').addEventListener('click', function (e) {
        markActive();
        var opener = state.zenMode ? ($('mpw-zen-tools') && $('mpw-zen-tools').querySelector('summary')) : e.currentTarget;
        toggleStrategyWallFromToolbar(opener);
      });
    }
    if ($('mpw-zen-strategy')) {
      $('mpw-zen-strategy').addEventListener('click', function () {
        markActive();
        if ($('mpw-zen-tools')) $('mpw-zen-tools').open = false;
        var opener = $('mpw-zen-tools') && $('mpw-zen-tools').querySelector('summary');
        toggleStrategyWallFromToolbar(opener);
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
        if (state.progressDrawerOpen) renderProgressDrawer();
      });
    }
    if ($('mpw-read-prompt')) {
      $('mpw-read-prompt').addEventListener('click', function () {
        markActive();
        if (state.welcomeGate && state.mode === 'practice') {
          speakText(getWelcomeSpokenText(), 'en');
        } else if (state.celebration) {
          speakText(state.celebration.title + ' ' + state.celebration.body, 'en');
        } else if (state.mode === 'placement' && state.placement && !state.placement.done) {
          var it = state.placement.items[state.placement.idx];
          if (it) speakText(it.prompt);
        } else if (state.mode === 'capstone' && state.capstone && !state.capstone.done) {
          var cit = state.capstone.items[state.capstone.idx];
          if (cit) speakText(cit.prompt);
        } else if (state.mode === 'warmup' && state.warmup && !state.warmup.done) {
          var wit = state.warmup.deck && state.warmup.deck.cards && state.warmup.deck.cards[state.warmup.idx];
          if (wit) speakText(wit.prompt);
        } else if (state.activeItem) {
          var bsNow = state.branchState;
          if (bsNow && bsNow.phase === 'micro_lesson') {
            var hearStepEl = document.querySelector && document.querySelector('#mpw-stage-host [data-mpw-hear-step]');
            if (hearStepEl && typeof hearStepEl.click === 'function') {
              hearStepEl.click();
            } else {
              var activeCvaText = document.querySelector && document.querySelector('#mpw-stage-host .mpw-cva-text');
              var activeMsNow = bank.getMilestone(state.activeStep);
              speakText((activeCvaText && activeCvaText.textContent) || (activeMsNow && activeMsNow.miniLessonTitle) || state.activeItem.prompt);
            }
          } else if (bsNow && bsNow.phase === 'guided') {
            var guidedClueTxt = (state.lastMisconception && state.lastMisconception.guidedClue) || state.activeItem.hint || '';
            speakText(guidedClueTxt ? (state.activeItem.prompt + ' Clue: ' + guidedClueTxt) : state.activeItem.prompt);
          } else {
            speakText(state.activeItem.prompt);
          }
        }
      });
    }
    if ($('mpw-zen-stop-audio')) {
      $('mpw-zen-stop-audio').addEventListener('click', function () {
        stopSpeech();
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
    if ($('mpw-confirm-teacher-cancel')) {
      $('mpw-confirm-teacher-cancel').addEventListener('click', function () {
        var fold = $('mpw-teacher-exit-fold');
        if (fold) {
          fold.open = false;
          var sum = fold.querySelector('summary');
          if (sum && typeof sum.focus === 'function') {
            try { sum.focus({ preventScroll: true }); } catch (_) {}
          }
        }
      });
    }
    if ($('mpw-zen-switch')) {
      $('mpw-zen-switch').addEventListener('click', function () {
        switchBackToKioskPicker();
      });
    }
    if ($('mpw-toggle-chimes')) {
      $('mpw-toggle-chimes').addEventListener('click', function (e) {
        state.quietChimes = !state.quietChimes;
        e.currentTarget.setAttribute('aria-pressed', state.quietChimes ? 'false' : 'true');
        e.currentTarget.textContent = state.quietChimes ? 'Chimes off' : 'Soft chimes';
      });
    }
    if ($('mpw-start-placement')) $('mpw-start-placement').addEventListener('click', function () { startPlacementFlow(); });
    if ($('mpw-quick-placement')) $('mpw-quick-placement').addEventListener('click', function () { startPlacementFlow(); });
    if ($('mpw-zen-save')) {
      $('mpw-zen-save').addEventListener('click', function () {
        markActive();
        var opening = !state.zenFinishOpen;
        if (opening) {
          closeDrawers('finish');
          state.zenFinishOpen = true;
        } else {
          state.zenFinishOpen = false;
          state.zenFinishStatus = '';
        }
        renderZenFinishPanel();
        if (state.zenFinishOpen && $('mpw-zen-kiosk-done')) {
          focusEl($('mpw-zen-kiosk-done'));
        } else if (state.zenFinishOpen && $('mpw-zen-finish-work') && !$('mpw-zen-finish-work').disabled) {
          focusEl($('mpw-zen-finish-work'));
        } else if (state.zenFinishOpen && $('mpw-zen-finish-backpack')) {
          focusEl($('mpw-zen-finish-backpack'));
        }
      });
    }
    if ($('mpw-jump-step')) {
      $('mpw-jump-step').addEventListener('click', function () {
        var step = sel ? Number(sel.value) : 1;
        state.welcomeGate = false;
        profile.currentStep = Math.max(1, Math.min(bank.MILESTONES.length, step || 1));
        if (profile.milestones[profile.currentStep]) profile.milestones[profile.currentStep].unlocked = true;
        persistIfEnabled();
        setFeedback('Opened Step ' + profile.currentStep + ': ' + bank.getMilestone(profile.currentStep).name + '.', '');
        loadNextPractice({ step: profile.currentStep, focusHeading: true });
      });
    }
    function showReadingMismatchNotice(customMsg) {
      var msgText = (customMsg ? String(customMsg) : 'That file is a Guided Reading Pathway backpack, not a Math Backpack.') + ' ';
      var statusEl = $('mpw-import-status');
      if (statusEl) {
        clear(statusEl);
        statusEl.appendChild(document.createTextNode(msgText));
        var link = el('a', 'pw-btn pw-btn-quiet', 'Open Guided Reading Pathway');
        link.href = 'packets-pathway.html';
        link.setAttribute('data-mpw-reading-link', 'true');
        statusEl.appendChild(link);
      }
      var fb = $('mpw-feedback');
      if (fb) {
        clear(fb);
        fb.hidden = false;
        fb.className = 'pw-feedback is-warn';
        fb.appendChild(document.createTextNode(msgText));
        var fbLink = el('a', 'pw-btn pw-btn-quiet', 'Open Guided Reading Pathway');
        fbLink.href = 'packets-pathway.html';
        fbLink.setAttribute('data-mpw-reading-link', 'true');
        fb.appendChild(fbLink);
      }
      if ($('mpw-start-fold') && !state.zenMode) $('mpw-start-fold').open = true;
    }

    function extractExternalImportSessionId(rawTxt, imported) {
      var trimmed = String(rawTxt || '').trim();
      if (trimmed.charAt(0) === '{') {
        var parsed = safeJsonParse(trimmed);
        if (parsed && parsed.kind === 'alloflow-take-home-submission') parsed = parsed.takeHomeResult;
        if (parsed && typeof parsed === 'object') {
          var sid = String(parsed.sessionId || parsed.id || '').trim();
          if (sid) return 'json:' + sid;
          var fallbackStamp = String(parsed.finishedLocal || parsed.startedLocal || '').trim();
          if (fallbackStamp) {
            return 'json:' + String(parsed.learner || imported.profile.learnerCode || '') + '|' + fallbackStamp + '|' + (imported.completedItemIds || []).join(',') + '|' + (Number(imported.activeMs) || 0);
          }
        }
      } else {
        var reader = window.AlloPacketResults || window.AlloPacketResultsReader;
        if (reader && typeof reader.readCsv === 'function') {
          try {
            var data = reader.readCsv(trimmed);
            if (data && data.ok && Array.isArray(data.sessions) && data.sessions[0]) {
              var s0 = data.sessions[0];
              if (s0.sessionId) return 'csv:' + String(s0.sessionId).trim();
            }
          } catch (_) {}
        }
      }
      var idsSig = Array.isArray(imported.completedItemIds) ? imported.completedItemIds.join(',') : '';
      return 'ext:' + String(imported.profile.learnerCode || '') + '|s' + String(imported.profile.currentStep || 1) + '|' + idsSig + '|' + (Number(imported.activeMs) || 0);
    }

    function resolveStepForItemId(itemId, fallbackStep) {
      var cid = String(itemId || '').trim();
      if (cid) {
        var allMs = Array.isArray(bank.MILESTONES) ? bank.MILESTONES : [];
        for (var i = 0; i < allMs.length; i += 1) {
          var m = allMs[i];
          if (m && Array.isArray(m.items) && m.items.some(function (it) { return it && it.id === cid; })) {
            return m.step;
          }
        }
        var mId = /^mp-s(\d{1,2})-/i.exec(cid);
        if (mId) {
          var parsedStep = Number(mId[1]);
          if (parsedStep >= 1 && parsedStep <= allMs.length) return parsedStep;
        }
      }
      return Math.max(1, Math.min(bank.MILESTONES.length, Number(fallbackStep) || 1));
    }

    function handleImportedText(rawTxt, opts) {
      var fromHandoff = Boolean(opts && opts.fromHandoff);
      if (typeof engine.detectBackpackMismatch === 'function' && engine.detectBackpackMismatch(rawTxt) === 'reading') {
        showReadingMismatchNotice('That file is a Guided Reading Pathway backpack. Open Guided Reading Pathway to resume it.');
        return false;
      }
      var imported = typeof engine.importExternalMathResults === 'function'
        ? engine.importExternalMathResults(rawTxt)
        : (function () {
            var l = engine.importBackpack(rawTxt);
            return l ? { source: 'backpack', profile: l, summary: 'Loaded Math Backpack for ' + l.learnerCode + ' (Step ' + l.currentStep + ').' } : null;
          })();
      if (imported && imported.domainMismatch === 'reading') {
        showReadingMismatchNotice(imported.error);
        return false;
      }
      if (!imported || !imported.profile) {
        var failMsg = 'Could not read a Math Backpack, Math Placement Check, or Math Results file from that upload.';
        if ($('mpw-import-status')) $('mpw-import-status').textContent = failMsg;
        if (fromHandoff || state.zenMode) setFeedback(failMsg, 'warn');
        return false;
      }
      if ((assigned && assigned !== imported.profile.learnerCode) || (roster.length && state.kioskActiveCode !== imported.profile.learnerCode)) {
        var codeMsg = 'Open this file under its matching learner code.';
        if ($('mpw-import-status')) $('mpw-import-status').textContent = codeMsg;
        if (fromHandoff || state.zenMode) setFeedback(codeMsg, 'warn');
        return false;
      }
      profilesHere[profile.learnerCode] = profile;
      var prior = mathProfileFor(imported.profile.learnerCode);
      profile = imported.source === 'backpack' ? imported.profile : prior;
      var summaryOut = imported.summary;
      if (imported.source !== 'backpack') {
        profile.currentStep = imported.profile.currentStep;
        if (profile.milestones[profile.currentStep]) profile.milestones[profile.currentStep].unlocked = true;
        if (imported.profile.placement) profile.placement = imported.profile.placement;

        if (!Array.isArray(profile.importedSessionIds)) profile.importedSessionIds = [];
        if (!Array.isArray(profile.completedItemIds)) profile.completedItemIds = [];
        var extSessionKey = extractExternalImportSessionId(rawTxt, imported);
        var alreadyCreditedSession = Boolean(extSessionKey && profile.importedSessionIds.indexOf(extSessionKey) >= 0);

        var creditedItems = 0;
        var extItemIds = Array.isArray(imported.completedItemIds) ? imported.completedItemIds : [];
        extItemIds.forEach(function (rawCid) {
          var cid = String(rawCid || '').trim();
          if (!cid) return;
          var tStep = resolveStepForItemId(cid, imported.profile.currentStep);
          var msState = profile.milestones && profile.milestones[tStep];
          if (!msState) return;
          msState.unlocked = true;
          if (!Array.isArray(msState.completedIds)) msState.completedIds = [];
          if (!Array.isArray(msState.independentIds)) msState.independentIds = [];
          var newlyAdded = false;
          if (profile.completedItemIds.indexOf(cid) < 0) {
            profile.completedItemIds.push(cid);
            newlyAdded = true;
          }
          if (msState.completedIds.indexOf(cid) < 0) {
            msState.completedIds.push(cid);
            newlyAdded = true;
          }
          if (msState.independentIds.indexOf(cid) < 0) {
            msState.independentIds.push(cid);
            newlyAdded = true;
          }
          if (newlyAdded) {
            creditedItems += 1;
            msState.attempted = (Number(msState.attempted) || 0) + 1;
            msState.firstTryRight = (Number(msState.firstTryRight) || 0) + 1;
            var msDef = bank.getMilestone(tStep);
            var reqCount = (msDef && Array.isArray(msDef.items) && msDef.items.length) ? msDef.items.length : 4;
            if (msState.independentIds.length >= reqCount && !msState.mastered) {
              msState.mastered = true;
              msState.badgeEarnedAt = msState.badgeEarnedAt || new Date().toISOString().slice(0, 19);
              if (tStep < bank.MILESTONES.length && profile.milestones[tStep + 1]) {
                profile.milestones[tStep + 1].unlocked = true;
              }
            }
          }
        });

        var creditedSec = 0;
        var rawActiveMs = Number(imported.activeMs) || 0;
        if (!alreadyCreditedSession && rawActiveMs > 0) {
          creditedSec = Math.max(1, Math.round(rawActiveMs / 1000));
          if (typeof engine.recordActiveSeconds === 'function') {
            engine.recordActiveSeconds(profile, creditedSec);
          } else {
            profile.activeSeconds = (Number(profile.activeSeconds) || 0) + creditedSec;
            profile.activeMinutes = Math.floor(profile.activeSeconds / 60);
            var tdKey = getLocalTodayKey();
            if (!profile.weeklyLog || typeof profile.weeklyLog !== 'object') profile.weeklyLog = {};
            profile.weeklyLog[tdKey] = (Number(profile.weeklyLog[tdKey]) || 0) + creditedSec;
          }
        }
        if (extSessionKey && !alreadyCreditedSession) {
          profile.importedSessionIds.push(extSessionKey);
          if (profile.importedSessionIds.length > 200) {
            profile.importedSessionIds = profile.importedSessionIds.slice(-200);
          }
        }
        if (creditedItems > 0 || creditedSec > 0) {
          var creditBits = [];
          if (creditedItems > 0) creditBits.push(creditedItems + ' ' + (creditedItems === 1 ? 'item' : 'items'));
          if (creditedSec > 0) creditBits.push(creditedSec >= 60 ? (Math.round(creditedSec / 60) + ' min') : (creditedSec + ' sec'));
          summaryOut += ' Credited ' + creditBits.join(' and ') + '.';
        } else if (alreadyCreditedSession) {
          summaryOut += ' Session already credited (no duplicates added).';
        }
      }
      state.welcomeGate = false;
      resetMathView();
      if ($('mpw-learner-code')) $('mpw-learner-code').value = profile.learnerCode;
      if ($('mpw-import-status')) $('mpw-import-status').textContent = summaryOut;
      setFeedback(summaryOut, 'good');
      persistIfEnabled();
      loadNextPractice({ step: profile.currentStep, focusHeading: fromHandoff });
      applyPendingHubOverrides();
      return true;
    }

    function clearImportBackpackHash() {
      try {
        var cur = String((window.location && window.location.hash) || '');
        if (!hasImportBackpackHash(cur)) return;
        var parts = cur.replace(/^#/, '').split('&').filter(function (part) {
          return part && !/^import-backpack(?:=|$)/i.test(part.trim());
        });
        if (window.history && typeof window.history.replaceState === 'function') {
          window.history.replaceState(null, '', window.location.pathname + window.location.search + (parts.length ? '#' + parts.join('&') : ''));
        }
      } catch (_) {}
    }

    function decodeHandoffBytes(bytes) {
      if (typeof bytes === 'string') return bytes;
      if (!bytes) return '';
      try {
        var view = bytes instanceof Uint8Array
          ? bytes
          : (bytes.buffer ? new Uint8Array(bytes.buffer, bytes.byteOffset || 0, bytes.byteLength || 0) : new Uint8Array(bytes));
        if (typeof TextDecoder === 'function') return new TextDecoder('utf-8').decode(view);
        var out = '';
        for (var i = 0; i < view.length; i += 1) out += String.fromCharCode(view[i]);
        return out;
      } catch (_) {
        return '';
      }
    }

    function consumeHandoffBackpack(force) {
      var curHash = String((window.location && window.location.hash) || '');
      if (!force && !hasImportBackpackHash(curHash)) return;
      clearImportBackpackHash();
      var handoff = window.AlloPacketHandoff;
      if (!handoff || typeof handoff.take !== 'function') {
        setFeedback('Could not load the handed-off Math Backpack. Choose the file directly instead.', 'warn');
        return;
      }
      var owner = profile;
      Promise.resolve(handoff.take()).then(function (file) {
        if (profile !== owner) return;
        if (!file || !file.bytes) {
          setFeedback('No waiting Math Backpack was found. Choose your saved Math Backpack file to resume.', 'warn');
          return;
        }
        var rawTxt = decodeHandoffBytes(file.bytes);
        handleImportedText(rawTxt, { fromHandoff: true, fileName: file.name || '' });
      }).catch(function () {
        if (profile === owner) {
          setFeedback('Could not read the handed-off Math Backpack. Choose your saved file directly instead.', 'warn');
        }
      });
    }

    if ($('mpw-import-file')) {
      $('mpw-import-file').addEventListener('change', function (e) {
        var file = e.target.files && e.target.files[0];
        e.target.value = '';
        if (!file) return;
        var owner = profile;
        var fr = new FileReader();
        fr.onload = function () {
          if (owner !== profile) return;
          handleImportedText(String(fr.result || ''), { fromHandoff: false, fileName: file.name || '' });
        };
        fr.onerror = function () {
          if (owner === profile && $('mpw-import-status')) $('mpw-import-status').textContent = 'Could not read this file. Your current progress is unchanged.';
        };
        fr.readAsText(file);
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
        var result = resultForFile();
        var fname = 'math-pathway-results-' + safeFileStem(profile.learnerCode) + '.csv';
        try {
          saveReturn(result, fname, engine.buildCsvExport(profile, result), 'text/csv;charset=utf-8');
        } catch (_) {
          if ($('mpw-export-status')) $('mpw-export-status').textContent = 'CSV tools are unavailable. Save JSON instead.';
        }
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
            var sentMsg = 'Sent your file to Add up results in another tab.' +
              (owner.returnSequence > result.returnSequence ? ' Open the next part to include the rest of your work.' : '');
            if ($('mpw-export-status')) $('mpw-export-status').textContent = sentMsg;
            if (state.zenFinishOpen) {
              state.zenFinishStatus = sentMsg;
              renderZenFinishPanel();
              var resNowBtn = $('mpw-zen-finish-results');
              if (resNowBtn && !resNowBtn.disabled) focusEl(resNowBtn);
              else focusEl($('mpw-zen-finish-close'));
            }
          } else if (state.kioskRoster.length) saveKioskSession();
        } catch (_) {
          if (owner === profile) {
            saveReturn(result, fname, content, 'application/json');
            if (state.zenFinishOpen) {
              state.zenFinishStatus = ($('mpw-export-status') && $('mpw-export-status').textContent) || 'Saved your math results file (.json).';
              renderZenFinishPanel();
              focusEl($('mpw-zen-finish-close'));
            }
          }
        } finally {
          button.disabled = false;
        }
      });
    }
    if ($('mpw-export-backpack')) {
      $('mpw-export-backpack').addEventListener('click', function () {
        var fname = 'math-pathway-backpack-' + safeFileStem(profile.learnerCode) + '.json';
        var started = downloadBlob(fname, engine.exportBackpack(profile), 'application/json;charset=utf-8');
        if ($('mpw-export-status')) $('mpw-export-status').textContent = started
          ? 'Math Backpack download started (' + fname + ').'
          : 'The backpack download did not start. Keep this tab open and try again.';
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
    function copyStudentZenLink() {
      var baseUrl = (typeof window !== 'undefined' && window.location && /^https?:/.test(window.location.protocol))
        ? (window.location.origin + window.location.pathname)
        : 'packets-math-pathway.html';
      var frag = '#student=' + encodeURIComponent(profile.learnerCode)
        + '&step=' + encodeURIComponent(String(state.activeStep || profile.currentStep))
        + '&zen=1';
      if (profile.untimedMode) frag += '&untimed=1';
      if (profile.homeLanguage && profile.homeLanguage !== 'en') frag += '&lang=' + encodeURIComponent(profile.homeLanguage);
      if (state.autoRead || profile.autoRead) frag += '&autoread=1';
      if (profile.calmPace) frag += '&slow=1';
      if (state.wideSpacing) frag += '&spacing=1';
      if (profile.weeklyGoalMin && Number(profile.weeklyGoalMin) !== 45) frag += '&goal=' + encodeURIComponent(String(profile.weeklyGoalMin));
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
      function reportLink(msg) {
        if ($('mpw-export-status')) $('mpw-export-status').textContent = msg;
        if ($('mpw-mailbox-status')) $('mpw-mailbox-status').textContent = msg;
      }
      if (navigator && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(fullUrl).then(function () { reportLink(doneMsg); }, function () { reportLink(fullUrl); });
      } else {
        reportLink(fullUrl);
      }
    }
    if ($('mpw-copy-student-link')) $('mpw-copy-student-link').addEventListener('click', copyStudentZenLink);
    if ($('mpw-mailbox-copy-link')) $('mpw-mailbox-copy-link').addEventListener('click', copyStudentZenLink);
    if ($('mpw-mailbox-clear')) {
      $('mpw-mailbox-clear').addEventListener('click', function () {
        state.mailbox = null;
        saveMailboxToTabSession(null);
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
        var confirmBar = $('mpw-erase-confirm');
        if (confirmBar) {
          var opening = confirmBar.hidden;
          confirmBar.hidden = !opening;
          if ($('mpw-erase-confirm-text')) {
            $('mpw-erase-confirm-text').textContent = 'Erase saved progress for ' + profile.learnerCode + ' from this device?';
          }
          if (opening) focusEl($('mpw-erase-confirm-no'));
          return;
        }
        if (forgetMathProfile() && $('mpw-export-status')) $('mpw-export-status').textContent = 'Erased saved progress for this learner.';
      });
    }
    if ($('mpw-erase-confirm-yes')) {
      $('mpw-erase-confirm-yes').addEventListener('click', function () {
        if (forgetMathProfile() && $('mpw-export-status')) {
          $('mpw-export-status').textContent = 'Erased saved progress for this learner from this device.';
        }
        focusEl($('mpw-remember-device'));
      });
    }
    if ($('mpw-erase-confirm-no')) {
      $('mpw-erase-confirm-no').addEventListener('click', function () {
        if ($('mpw-erase-confirm')) $('mpw-erase-confirm').hidden = true;
        focusEl($('mpw-erase-device'));
      });
    }

    document.addEventListener('keydown', function (e) {
      if (roster.length && !state.kioskActiveCode) return;
      markActive();
      if (!e || e.defaultPrevented || e.repeat || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
      var tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable)) return;
      if (e.key === 'Escape') {
        if (state.celebration) {
          e.preventDefault();
          dismissMathCelebration();
          return;
        }
        if (state.zenFinishOpen) {
          e.preventDefault();
          state.zenFinishOpen = false;
          state.zenFinishStatus = '';
          renderZenFinishPanel();
          focusEl($('mpw-zen-save'));
          return;
        }
        if (state.progressDrawerOpen) {
          e.preventDefault();
          state.progressDrawerOpen = false;
          state.drawerCertStep = null;
          renderProgressDrawer();
          focusEl(state.progressDrawerOpener || (state.zenMode ? ($('mpw-zen-tools') && $('mpw-zen-tools').querySelector('summary')) : $('mpw-zen-progress')));
          return;
        }
        if (state.strategyWallOpen) {
          e.preventDefault();
          closeStrategyWall(true);
          return;
        }
        if ($('mpw-builder-sheet') && !$('mpw-builder-sheet').hidden) {
          e.preventDefault();
          $('mpw-builder-sheet').hidden = true;
          clear($('mpw-builder-sheet'));
          focusEl($('mpw-print-builder') || $('mpw-teacher-heading'));
          return;
        }
        if ($('mpw-teacher-exit-fold') && $('mpw-teacher-exit-fold').open) {
          e.preventDefault();
          $('mpw-teacher-exit-fold').open = false;
          focusEl($('mpw-teacher-exit-fold').querySelector('summary'));
          return;
        }
        if ($('mpw-zen-tools') && $('mpw-zen-tools').open) {
          e.preventDefault();
          $('mpw-zen-tools').open = false;
          focusEl($('mpw-zen-tools').querySelector('summary'));
          return;
        }
        if ($('mpw-erase-confirm') && !$('mpw-erase-confirm').hidden) {
          e.preventDefault();
          $('mpw-erase-confirm').hidden = true;
          focusEl($('mpw-erase-device'));
          return;
        }
        if (state.mode === 'warmup' || state.mode === 'capstone') {
          e.preventDefault();
          state.warmup = null;
          state.capstone = null;
          loadNextPractice({ step: state.activeStep || profile.currentStep, focusHeading: true });
          return;
        }
        return;
      }
      if (state.progressDrawerOpen || state.strategyWallOpen || state.zenFinishOpen
          || ($('mpw-builder-sheet') && !$('mpw-builder-sheet').hidden)) {
        return;
      }
      if (e.key === 'r' || e.key === 'R') {
        if ($('mpw-read-prompt')) { e.preventDefault(); $('mpw-read-prompt').click(); }
        return;
      }
      if (state.welcomeGate && state.mode === 'practice') return;
      if (e.key === 'h' || e.key === 'H') {
        var hintBtn = document.querySelector && document.querySelector('#mpw-stage-host [data-mn-hint-btn]');
        if (hintBtn) { e.preventDefault(); hintBtn.click(); }
        return;
      }
      if (e.key === '<' || e.key === '=' || e.key === '>') {
        var cmpBtn = document.querySelector && document.querySelector('#mpw-stage-host [data-fb-cmp="' + e.key + '"]');
        if (cmpBtn && !cmpBtn.disabled) { e.preventDefault(); cmpBtn.click(); }
        return;
      }
      if (e.key === 'Enter') {
        var interactive = tag === 'BUTTON' || tag === 'A' || tag === 'SUMMARY'
          || (e.target && typeof e.target.closest === 'function' && e.target.closest('button,a[href],summary,input,textarea,select'));
        if (!interactive) {
          var subBtn = document.querySelector && document.querySelector('#mpw-stage-host [data-mn-submit]');
          if (subBtn && !subBtn.disabled) { e.preventDefault(); subBtn.click(); }
        }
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
        } else if (state.mode === 'practice' && (e.key === '1' || e.key === '2' || e.key === '3')) {
          var cmpMap = { '1': '<', '2': '=', '3': '>' };
          var numCmpBtn = document.querySelector && document.querySelector('#mpw-stage-host [data-fb-cmp="' + cmpMap[e.key] + '"]');
          if (numCmpBtn && !numCmpBtn.disabled) { e.preventDefault(); numCmpBtn.click(); return; }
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

    function flushSyncNow() {
      if (!syncClient || !syncClient.isConfigured()) return;
      try {
        var result = engine.buildTakeHomeResult(profile);
        if (result.items.length && (!roster.length || state.kioskActiveCode)) {
          syncClient.enqueueSession(result, profile);
        }
        syncClient.flushQueue();
      } catch (_) {}
    }

    function flushOnExit() {
      persistIfEnabled();
      flushSyncNow();
    }

    function profileHasUnreturnedWork(p) {
      if (!p || !(p.returnSequence > 0)) return false;
      var win = p.resultWindow || {};
      if (win.closed && win.through >= p.returnSequence) return false;
      var box = deliveries.get(p);
      if (box && box.config && box.sentThrough === p.returnSequence) return false;
      return true;
    }

    function hasUnreturnedWork() {
      if (roster.length) {
        if (state.kioskActiveCode && profileHasUnreturnedWork(profile)) return true;
        return Object.keys(state.kioskProfiles).some(function (k) { return profileHasUnreturnedWork(state.kioskProfiles[k]); });
      }
      if (!profileHasUnreturnedWork(profile)) return false;
      return Boolean(state.mailbox || !state.rememberDevice);
    }

    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') {
        flushOnExit();
      }
    });
    window.addEventListener('pagehide', function () {
      try { clearInterval(activeTimerId); } catch (_) {}
      flushOnExit();
    });
    window.addEventListener('online', function () {
      if (syncClient && syncClient.isConfigured()) {
        try {
          Promise.resolve(syncClient.flushQueue()).then(function () { updateUsageStrip(); }).catch(function () {});
        } catch (_) {}
      }
    });
    window.addEventListener('afterprint', function () {
      document.body.classList.remove('mpw-print-strategy-wall');
      document.body.classList.remove('mpw-print-drawer-cert');
    });
    window.addEventListener('beforeunload', function (e) {
      if (!hasUnreturnedWork()) return;
      e.preventDefault();
      e.returnValue = '';
    });

    function applyPendingHubOverrides() {
      if (!syncClient || !syncClient.isConfigured() || typeof syncClient.pullBackpack !== 'function') return;
      if (state.kioskRoster.length && !state.kioskActiveCode) return;
      var owner = profile;
      Promise.resolve(syncClient.pullBackpack(profile.learnerCode, { domain: 'math' })).then(function (resp) {
        if (profile !== owner) return;
        if (!resp || resp.ok === false) return;
        var hydrated = false;
        if (resp.backpack && typeof resp.backpack === 'object') {
          try {
            var imp = engine.importBackpack(JSON.stringify(resp.backpack));
            var localEmpty = !(profile.attemptHistory && profile.attemptHistory.length);
            var localTs = Date.parse(profile.updatedAt || '') || 0;
            var remoteTs = imp ? (Date.parse(imp.updatedAt || '') || 0) : 0;
            var remoteRicher = Boolean(imp && (
              localEmpty
              || (remoteTs > localTs && (imp.returnSequence >= profile.returnSequence || (imp.attemptHistory || []).length >= (profile.attemptHistory || []).length))
            ));
            if (imp && remoteRicher) {
              var keepCode = profile.learnerCode;
              var keepStep = hashParams.step ? Math.max(profile.currentStep, imp.currentStep) : imp.currentStep;
              Object.assign(profile, imp);
              profile.learnerCode = keepCode;
              profile.currentStep = keepStep;
              applyHashAccommodations(profile);
              for (var hu = 1; hu <= profile.currentStep; hu += 1) {
                if (profile.milestones[hu]) profile.milestones[hu].unlocked = true;
              }
              state.autoRead = Boolean(profile.autoRead);
              state.naturalVoice = Boolean(profile.naturalVoice);
              if (profile.attemptHistory && profile.attemptHistory.length) state.welcomeGate = false;
              hydrated = true;
            }
          } catch (_) {}
        }

        var overrides = Array.isArray(resp.pendingOverrides)
          ? resp.pendingOverrides
          : (Array.isArray(resp.overrides) ? resp.overrides : []);
        var changed = false;
        var appliedIds = [];
        overrides.forEach(function (ov) {
          if (!ov || !ov.action) return;
          var pl = (ov.payload && typeof ov.payload === 'object') ? ov.payload : {};
          var ovDomain = pl.domain || ov.domain;
          if (ovDomain && ovDomain !== 'math') return;
          if (ov.action === 'set_step') {
            var rawStep = pl.step != null ? pl.step : ov.step;
            if (Number(rawStep) >= 1) {
              var nextS = Math.max(1, Math.min(bank.MILESTONES.length, Math.round(Number(rawStep))));
              profile.currentStep = nextS;
              for (var su = 1; su <= nextS; su += 1) {
                if (profile.milestones[su]) profile.milestones[su].unlocked = true;
              }
              changed = true;
              if (ov.id != null) appliedIds.push(ov.id);
            }
          } else if (ov.action === 'set_weekly_goal') {
            var rawGoal = pl.weeklyGoalMin != null ? pl.weeklyGoalMin : ov.weeklyGoalMin;
            if (Number(rawGoal) >= 15) {
              profile.weeklyGoalMin = Math.max(15, Math.min(120, Math.round(Number(rawGoal))));
              changed = true;
              if (ov.id != null) appliedIds.push(ov.id);
            }
          } else if (ov.action === 'mark_retaught') {
            var rawAlertId = String((pl.alertId != null ? pl.alertId : ov.alertId) || '').trim();
            var tc = (pl.teacherCheck && typeof pl.teacherCheck === 'object')
              ? pl.teacherCheck
              : ((ov.teacherCheck && typeof ov.teacherCheck === 'object') ? ov.teacherCheck : null);
            var rawAlertStep = Number(pl.step != null ? pl.step : (ov.step != null ? ov.step : (tc && tc.step != null ? tc.step : 0))) || 0;
            var stepFromId = /(?:di-math-s|math_s|step[_\s-]*)(\d{1,2})/i.exec(rawAlertId);
            var resetStep = rawAlertStep || (stepFromId ? Number(stepFromId[1]) : 0);
            var recordedCheck = null;
            if (tc && tc.observation) {
              var tcOpts = {
                observation: tc.observation,
                note: tc.note || '',
                recheckDays: tc.recheckDays,
              };
              if (rawAlertId && typeof engine.recordTeacherCheck === 'function') {
                recordedCheck = engine.recordTeacherCheck(profile, rawAlertId, tcOpts);
              }
              if (!recordedCheck && resetStep >= 1 && Array.isArray(profile.needsTeacherQueue) && typeof engine.recordTeacherCheck === 'function') {
                var matchedAlert = profile.needsTeacherQueue.find(function (a) { return a && !a.resolved && a.step === resetStep; });
                if (matchedAlert) recordedCheck = engine.recordTeacherCheck(profile, matchedAlert.id, tcOpts);
              }
              if (!recordedCheck && typeof engine.recordAdHocTeacherCheck === 'function') {
                recordedCheck = engine.recordAdHocTeacherCheck(profile, {
                  step: resetStep || tc.step || profile.currentStep || 1,
                  strand: tc.strand || pl.strand || '',
                  skillName: tc.skillName || pl.skillName || '',
                  observation: tc.observation,
                  note: tc.note || '',
                  recheckDays: tc.recheckDays,
                });
              }
            }
            if (typeof engine.resolveTeacherAlert === 'function') {
              if (rawAlertId) engine.resolveTeacherAlert(profile, rawAlertId);
              if (resetStep >= 1) engine.resolveTeacherAlert(profile, 's' + resetStep);
            }
            if (resetStep >= 1 && profile.skillCycles) profile.skillCycles['s' + resetStep] = 0;
            changed = true;
            if (ov.id != null) appliedIds.push(ov.id);
          } else if (ov.action === 'set_accommodations') {
            var uVal = pl.untimedMode != null ? pl.untimedMode : ov.untimedMode;
            if (typeof uVal === 'boolean') profile.untimedMode = uVal;
            var rawHomeLang = normalizeLangCode(pl.homeLanguage != null ? pl.homeLanguage : ov.homeLanguage);
            if (rawHomeLang) profile.homeLanguage = rawHomeLang;
            var arVal = pl.autoRead != null ? pl.autoRead : ov.autoRead;
            if (typeof arVal === 'boolean') {
              profile.autoRead = arVal;
              state.autoRead = arVal;
            }
            var cpVal = pl.calmPace != null ? pl.calmPace : (pl.slowPace != null ? pl.slowPace : (ov.calmPace != null ? ov.calmPace : ov.slowPace));
            if (typeof cpVal === 'boolean') {
              profile.calmPace = cpVal;
              if (manipAudioEl) {
                try { manipAudioEl.playbackRate = profile.calmPace ? 0.85 : 1.0; } catch (_) {}
              }
            }
            changed = true;
            if (ov.id != null) appliedIds.push(ov.id);
          }
        });

        if (hydrated || changed) {
          if (hydrated) resetSessionBaseline();
          if (changed) state.welcomeGate = false;
          persistIfEnabled();
          var langSelEl = $('mpw-home-lang');
          if (langSelEl && profile.homeLanguage) {
            var hasLangOpt = false;
            for (var li = 0; li < langSelEl.options.length; li += 1) {
              if (langSelEl.options[li].value === profile.homeLanguage) { hasLangOpt = true; break; }
            }
            if (!hasLangOpt) {
              var extraOpt = el('option', '', profile.homeLanguage.toUpperCase());
              extraOpt.value = profile.homeLanguage;
              langSelEl.appendChild(extraOpt);
            }
          }
          syncProfileControls();
          renderBilingualNote();
          if (changed) setFeedback('Applied updated teacher settings from your district hub.', 'good');
          loadNextPractice({ step: profile.currentStep });
          if (changed && typeof syncClient.saveBackpack === 'function') {
            Promise.resolve(syncClient.saveBackpack(profile.learnerCode, profile, { domain: 'math', appliedOverrideIds: appliedIds })).catch(function () {});
          }
        }
      }).catch(function () {});
    }

    if (hashParams['lite-turnin'] || hashParams.mb || hashParams.practice || hashParams.mailbox) {
      connectMailboxFromInput(rawHash);
    } else {
      var restoredMailbox = restoreMailboxFromTabSession();
      if (restoredMailbox) state.mailbox = restoredMailbox;
    }
    applyWideSpacing(state.wideSpacing);
    renderRosterKiosk();
    setZenMode(state.zenMode);
    if (hashParams.placement === '1' && !roster.length) {
      startPlacementFlow({ band: bootBand });
    } else {
      loadNextPractice({ step: profile.currentStep });
    }
    if (bootAlertCleared) {
      persistIfEnabled();
    }
    if (hashParams.from === 'alloflow') {
      var bootMs = bank.getMilestone(profile.currentStep);
      setFeedback('Opened from your AlloFlow Math lesson — matched to Step ' + profile.currentStep + ' (' + (bootMs ? bootMs.name : 'Visual Math') + ').', 'good');
    } else if (bootAlertCleared) {
      setFeedback('Teacher check-in cleared — ready to continue practicing.', 'good');
    }
    consumeHandoffBackpack(bootImportBackpack);
    window.addEventListener('hashchange', function () {
      var liveParams = parseHashParams((window.location && window.location.hash) || '');
      if (liveParams.clearAlert) {
        var liveAlerts = String(liveParams.clearAlert).split(',').map(function (s) { return s.trim(); }).filter(Boolean);
        try {
          var cleanedParts = String((window.location && window.location.hash) || '').replace(/^#/, '').split('&').filter(function (part) {
            return part && !/^clearAlert=/i.test(part.trim());
          });
          if (window.history && typeof window.history.replaceState === 'function') {
            window.history.replaceState(null, '', window.location.pathname + window.location.search + (cleanedParts.length ? '#' + cleanedParts.join('&') : ''));
          }
        } catch (_) {}
        if (applyClearAlertOverride(profile, liveAlerts)) {
          persistIfEnabled();
          renderAll();
          setFeedback('Teacher check-in cleared — ready to continue practicing.', 'good');
        }
      }
      consumeHandoffBackpack(false);
    });
    applyPendingHubOverrides();
    window.AlloMathPathwayUi = {
      buildPathwayCertificateHtml: buildPathwayCertificateHtml,
      buildSkillBuilderHtmlDocument: buildSkillBuilderHtmlDocument,
      resolveLiveStudioForStep: resolveLiveStudioForStep,
      resolveStrategyCardForItem: resolveStrategyCardForItem,
      buildSecondaryCraSvg: buildSecondaryCraSvg,
    };

    if (hashParams.builder === '1') renderPrintableBuilder(profile.currentStep);
    else if (hashParams.print === 'cert') renderPrintableCertificate(engine.buildMilestoneCertificate(profile, profile.currentStep));
    else if (hashParams.print === 'family') renderPrintableFamilyNote(hashParams.lang || profile.homeLanguage || 'en');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  /* === Merged Staging Gemini Math Audio, UDL 9.3 Reflection & HS Math RTI SVG Plotter === */
  var _mpwOptionalScripts = Object.create(null);
  var _mpwNarrationShards = Object.create(null);
  var MATH_AUDIO_SHARDS = {
      common: 'packets_math_pathway_audio/common.js',
      steps_01_05: 'packets_math_pathway_audio/steps_01_05.js',
      steps_06_10: 'packets_math_pathway_audio/steps_06_10.js',
      steps_11_14: 'packets_math_pathway_audio/steps_11_14.js',
      steps_15_18: 'packets_math_pathway_audio/steps_15_18.js',
      steps_19_20: 'packets_math_pathway_audio/steps_19_20.js',
    };
  var MATH_NARRATION_SHARD_FILES = [
    'packets_math_pathway_audio/common.js',
    'packets_math_pathway_audio/steps_01_05.js',
    'packets_math_pathway_audio/steps_06_10.js',
    'packets_math_pathway_audio/steps_11_14.js',
    'packets_math_pathway_audio/steps_15_18.js',
    'packets_math_pathway_audio/steps_19_20.js'
  ];
  var MATH_OPTIONAL_SCRIPTS = ['word_sounds_take_home_loader.js', 'packets_results_reader.js'];
  function getAllowedMailboxDomain() {
    var doc = typeof document !== 'undefined' ? document : null;
    if (!doc || typeof doc.querySelector !== 'function') return '';
    var meta = doc.querySelector('meta[name="alloflow-mailbox-domain"]');
    var val = meta ? String(meta.getAttribute('content') || '').trim().toLowerCase() : '';
    return /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/.test(val) ? val : '';
  }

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

    function buildUdl93ReflectionStrip(contextTag) {
      if (state.udl93DismissedContext === contextTag) return null;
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
        state.udl93DismissedContext = contextTag;
        if (strip.parentNode) strip.parentNode.removeChild(strip);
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
        syncControlButtons();
        announceReadout(pState.showTarget ? 'Showing green target overlay.' : 'Target overlay hidden.', '');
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
          ? (' · Prereq Check ' + summary.activeRoute.prereqCorrect + '/' + summary.activeRoute.masteryTarget)
          : '';
        pill.textContent = 'Step ' + item.step + ' · HS RTI · ' + (item.standard || '') + routeSuffix;
      }

      var box = el('div', 'mpw-hs-stage');
      box.setAttribute('data-mpw-activity', 'hs_rti_problem');
      box.setAttribute('data-hs-domain-stage', item.domainId || '');
      box.setAttribute('data-hs-standard', item.standard || '');

      var metaRow = el('div', 'mpw-hs-stage-meta');
      var tags = el('div', 'mpw-warmup-metrics');
      tags.appendChild(el('span', 'mpw-metric-chip', item.domainLabel || 'HS Math RTI'));
      if (item.standard) tags.appendChild(el('span', 'mpw-metric-chip', 'std:' + item.standard));
      if (item.seed) tags.appendChild(el('span', 'mpw-metric-chip', 'Seed #' + item.seed));
      metaRow.appendChild(tags);

      var freshBtn = el('button', 'pw-btn pw-btn-quiet', 'New infinite problem');
      freshBtn.type = 'button';
      freshBtn.setAttribute('data-mpw-hs-new', 'true');
      freshBtn.addEventListener('click', function () {
        markActive();
        setFeedback('', '');
        loadHsRtiProblem(item.domainId);
      });
      metaRow.appendChild(freshBtn);
      box.appendChild(metaRow);

      var promptEl = el('p', 'mn-prompt', item.prompt);
      promptEl.setAttribute('data-mn-prompt', 'true');
      box.appendChild(promptEl);

      if (item.expression) {
        box.appendChild(el('p', 'mpw-hs-expr', item.expression));
      }

      var coachingBox = el('div', 'mpw-hs-coaching-box');
      coachingBox.id = 'mpw-hs-coaching-box';
      coachingBox.setAttribute('role', 'status');
      coachingBox.setAttribute('aria-live', 'polite');
      if (hsState.lastMisconception) {
        coachingBox.appendChild(el('strong', '', 'Misconception Check: ' + hsState.lastMisconception.label));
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
      var drawerHead = el('div', 'mpw-hint-drawer-head');
      drawerHead.appendChild(el('strong', '', 'Step-by-Step Progressive Hint Drawer'));
      drawerHead.appendChild(el('span', 'hint', hsState.hintsShown + ' of ' + totalHints + ' stages revealed'));
      hintDrawer.appendChild(drawerHead);

      stages.forEach(function (stObj) {
        var stNum = stObj.stage;
        var isRevealed = hsState.hintsShown >= stNum;
        var isOpen = isRevealed && hsState.hintOpenStages[stNum] !== false;
        var stageWrap = el('div', 'mpw-hint-stage' + (isRevealed ? ' is-revealed' : ''));
        stageWrap.setAttribute('data-hs-hint-stage-wrap', String(stNum));
        var trig = el('button', 'mpw-hint-trigger');
        trig.type = 'button';
        trig.id = 'mpw-hs-hint-stage-' + stNum;
        trig.setAttribute('data-hs-hint-stage', String(stNum));
        trig.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        trig.setAttribute('aria-controls', 'mpw-hs-hint-panel-' + stNum);
        trig.appendChild(el('span', '', stObj.title));
        trig.appendChild(el('span', 'mpw-hint-badge', isOpen ? 'Shown' : (isRevealed ? 'Show' : 'Reveal')));
        trig.addEventListener('click', function () {
          markActive();
          if (hsState.hintsShown < stNum) {
            hsState.hintsShown = stNum;
            for (var sIdx = 1; sIdx <= stNum; sIdx++) hsState.hintOpenStages[sIdx] = true;
          } else {
            hsState.hintOpenStages[stNum] = !isOpen;
          }
          renderStage();
        });
        var panel = el('div', 'mpw-hint-panel', stObj.text);
        panel.id = 'mpw-hs-hint-panel-' + stNum;
        panel.hidden = !isOpen;
        stageWrap.appendChild(trig);
        stageWrap.appendChild(panel);
        hintDrawer.appendChild(stageWrap);
      });
      box.appendChild(hintDrawer);

      var hintsBox = el('div', 'mpw-hs-hints-box');
      hintsBox.id = 'mpw-hs-hints-box';
      if (hsState.hintsShown > 0 && Array.isArray(item.hints)) {
        hintsBox.appendChild(el('strong', '', 'Progressive Hints (' + hsState.hintsShown + ' of ' + item.hints.length + ')'));
        var hol = el('ol');
        for (var hi = 0; hi < Math.min(hsState.hintsShown, item.hints.length); hi++) {
          hol.appendChild(el('li', '', stages[hi] ? (stages[hi].title + ' — ' + stages[hi].text) : item.hints[hi]));
        }
        hintsBox.appendChild(hol);
      } else {
        hintsBox.hidden = true;
      }
      box.appendChild(hintsBox);

      var workedBox = el('div', 'mpw-hs-worked-box');
      workedBox.id = 'mpw-hs-worked-box';
      if (hsState.workedShown) {
        workedBox.appendChild(el('strong', '', 'Step-by-Step Worked Example'));
        if (hsState.workedAutoExpanded) {
          var cueEl = el('p', 'hint', 'Let\'s walk through a worked model together — review each step at your own pace, then try again when ready.');
          cueEl.setAttribute('data-mpw-hs-worked-cue', '1');
          workedBox.appendChild(cueEl);
        }
        var wol = el('ol');
        (item.workedExampleSteps || [item.workedExample]).forEach(function (stLine) {
          if (stLine) wol.appendChild(el('li', '', stLine));
        });
        workedBox.appendChild(wol);
      } else {
        workedBox.hidden = true;
      }
      box.appendChild(workedBox);

      function submitHsAnswer(rawVal, extraOpts) {
        if (hsState.resolved) return;
        var val = String(rawVal == null ? '' : rawVal).trim();
        if (!val) {
          setFeedback('Enter an answer or choose one of the options below.', 'warn');
          return;
        }
        markActive();
        hsState.attemptNo += 1;
        var out = engine.evaluateHsRtiAttempt(profile, item, val, {
          hintsUsed: hsState.hintsShown,
          workedExampleShown: hsState.workedShown,
          attemptNo: hsState.attemptNo,
          firstSeq: hsState.firstSeq || undefined,
          supports: extraOpts && Array.isArray(extraOpts.extraSupports) ? extraOpts.extraSupports : undefined,
          ms: Math.max(0, Date.now() - (hsState.startedAtMs || Date.now())),
        });
        if (!out) return;
        hsState.firstSeq = out.firstSeq;
        persistIfEnabled();

        if (out.correct) {
          hsState.resolved = true;
          hsState.lastMisconception = null;
          if (hsState.plot) hsState.plot.showTarget = true;
          playChime((out.prereqMastered || out.domainMastered) ? 'milestone' : 'ok');
          if (out.prereqMastered && out.returnedToDomainId) {
            var retDom = bank.getHsRtiDomain(out.returnedToDomainId);
            setFeedback('Prerequisite mastered (3/3)! Routing back to re-test ' + retDom.label + '.', 'good');
            loadHsRtiProblem(out.returnedToDomainId);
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
        } else {
          hsState.lastMisconception = out.misconception || null;
          if (out.nextHintLevel > hsState.hintsShown) {
            hsState.hintsShown = out.nextHintLevel;
            hsState.hintOpenStages[out.nextHintLevel] = true;
          }
          if (out.autoRouted && out.routedToDomainId) {
            var preDom = bank.getHsRtiDomain(out.routedToDomainId);
            setFeedback('2 misses in a row — auto-routing down to blocking prerequisite: ' + preDom.label + ' (get 3 correct to verify & return).', 'warn');
            loadHsRtiProblem(out.routedToDomainId);
            return;
          }
          var hasWorkedSteps = (Array.isArray(item.workedExampleSteps) && item.workedExampleSteps.length > 0) || !!item.workedExample;
          var autoExpandedWorked = false;
          if (hsState.attemptNo >= 2 && hasWorkedSteps && !hsState.workedShown) {
            hsState.workedShown = true;
            hsState.workedAutoExpanded = true;
            autoExpandedWorked = true;
          }
          var coachMsg = out.misconception
            ? (out.misconception.label + ': ' + out.misconception.coaching)
            : ('Not quite yet. Review Hint ' + hsState.hintsShown + ' and try again.');
          if (autoExpandedWorked) {
            coachMsg += ' Step-by-Step Worked Example opened below — walk through the model and try again when ready.';
          }
          if (out.teacherAlerted) coachMsg += ' Flagged for a 5-minute Teacher Check-In.';
          setFeedback(coachMsg, 'warn');
          renderAll();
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
        if (plotterNode) box.appendChild(plotterNode);
      }

      // Free-response answer row + symbol helpers
      var inputRow = el('div', 'mpw-hs-input-row');
      var lbl = el('label', 'pw-sr-input', 'Type your math answer');
      lbl.setAttribute('for', 'mpw-hs-answer-input');
      var inp = el('input', 'mpw-hs-input');
      inp.type = 'text';
      inp.id = 'mpw-hs-answer-input';
      inp.autocomplete = 'off';
      inp.spellcheck = false;
      inp.disabled = hsState.resolved;
      inp.placeholder = item.inputKind === 'ordered_pair' ? 'e.g., (2, -5)'
        : (item.inputKind === 'roots' ? 'e.g., -3, 5'
          : (item.inputKind === 'expression' ? 'e.g., -6x + 12'
            : (item.inputKind === 'radical' ? 'e.g., 6√2 or 6sqrt(2)'
              : (item.inputKind === 'scinot' ? 'e.g., 1.2 × 10^8 or 1.2e8' : 'Type simplified answer…'))));
      inp.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') { ev.preventDefault(); submitHsAnswer(inp.value); }
      });
      var checkBtn = el('button', 'pw-btn pw-btn-primary', 'Check answer');
      checkBtn.type = 'button';
      checkBtn.id = 'mpw-hs-check-btn';
      checkBtn.disabled = hsState.resolved;
      checkBtn.addEventListener('click', function () { submitHsAnswer(inp.value); });
      inputRow.appendChild(lbl);
      inputRow.appendChild(inp);
      inputRow.appendChild(checkBtn);
      box.appendChild(inputRow);

      var symRow = el('div', 'mpw-symbol-row');
      symRow.setAttribute('role', 'group');
      symRow.setAttribute('aria-label', 'Insert algebra symbols');
      ['-', '/', '√', '^', '(', ')', '×'].forEach(function (sym) {
        var sb = el('button', 'pw-btn pw-btn-quiet', sym);
        sb.type = 'button';
        sb.disabled = hsState.resolved;
        sb.addEventListener('click', function () {
          inp.value = String(inp.value || '') + sym;
          try { inp.focus(); } catch (_) {}
        });
        symRow.appendChild(sb);
      });
      box.appendChild(symRow);

      // 4 accessible choices (works with mouse, touch, and keyboard 1-4)
      if (Array.isArray(item.choices) && item.choices.length) {
        var cGrid = el('div', 'mpw-placement-choices');
        item.choices.forEach(function (ch, idx) {
          var cb = el('button', '', (idx + 1) + '. ' + ch);
          cb.type = 'button';
          cb.disabled = hsState.resolved;
          cb.setAttribute('data-mpw-choice-idx', String(idx + 1));
          cb.setAttribute('data-hs-choice-val', String(ch));
          cb.addEventListener('click', function () { submitHsAnswer(ch); });
          cGrid.appendChild(cb);
        });
        box.appendChild(cGrid);
      }

      // Scaffold & Action bar: 3-Step Progressive Hint + Worked Example Toggle + Read Aloud + Next
      var actRow = el('div', 'pw-alert-actions');
      var hintBtn = el('button', 'pw-btn', hsState.hintsShown >= totalHints
        ? ('All ' + totalHints + ' hints shown')
        : ('Show Hint (' + (hsState.hintsShown + 1) + '/' + totalHints + ')'));
      hintBtn.type = 'button';
      hintBtn.id = 'mpw-hs-hint-btn';
      hintBtn.disabled = hsState.hintsShown >= totalHints;
      hintBtn.addEventListener('click', function () {
        markActive();
        hsState.hintsShown = Math.min(totalHints, hsState.hintsShown + 1);
        hsState.hintOpenStages[hsState.hintsShown] = true;
        renderStage();
      });
      var workedBtn = el('button', 'pw-btn pw-btn-quiet', hsState.workedShown ? 'Hide Worked Example' : 'Show Worked Example');
      workedBtn.type = 'button';
      workedBtn.id = 'mpw-hs-worked-toggle';
      workedBtn.setAttribute('aria-expanded', hsState.workedShown ? 'true' : 'false');
      workedBtn.addEventListener('click', function () {
        markActive();
        hsState.workedShown = !hsState.workedShown;
        renderStage();
      });
      var readBtn = el('button', 'pw-btn pw-btn-quiet', 'Read aloud');
      readBtn.type = 'button';
      readBtn.addEventListener('click', function () { speakText(item.prompt); });
      actRow.appendChild(hintBtn);
      actRow.appendChild(workedBtn);
      actRow.appendChild(readBtn);

      if (hsState.resolved) {
        var nextBtn = el('button', 'pw-btn pw-btn-primary', 'Next infinite problem');
        nextBtn.type = 'button';
        nextBtn.setAttribute('data-mpw-next', 'true');
        nextBtn.addEventListener('click', function () {
          setFeedback('', '');
          loadHsRtiProblem(engine.ensureHsRtiState(profile).activeDomainId || item.domainId);
        });
        actRow.appendChild(nextBtn);
      }
      box.appendChild(actRow);
      if (hsState.resolved && hsState.domainMastered) {
        var hsRef = buildUdl93ReflectionStrip('hs-domain-' + (item.domainId || 'mastered'));
        if (hsRef) box.appendChild(hsRef);
      }
      host.appendChild(box);
    }

      function submitHsAnswer(rawVal, extraOpts) {
        if (hsState.resolved) return;
        var val = String(rawVal == null ? '' : rawVal).trim();
        if (!val) {
          setFeedback('Enter an answer or choose one of the options below.', 'warn');
          return;
        }
        markActive();
        hsState.attemptNo += 1;
        var out = engine.evaluateHsRtiAttempt(profile, item, val, {
          hintsUsed: hsState.hintsShown,
          workedExampleShown: hsState.workedShown,
          attemptNo: hsState.attemptNo,
          firstSeq: hsState.firstSeq || undefined,
          supports: extraOpts && Array.isArray(extraOpts.extraSupports) ? extraOpts.extraSupports : undefined,
          ms: Math.max(0, Date.now() - (hsState.startedAtMs || Date.now())),
        });
        if (!out) return;
        hsState.firstSeq = out.firstSeq;
        persistIfEnabled();

        if (out.correct) {
          hsState.resolved = true;
          hsState.lastMisconception = null;
          if (hsState.plot) hsState.plot.showTarget = true;
          playChime((out.prereqMastered || out.domainMastered) ? 'milestone' : 'ok');
          if (out.prereqMastered && out.returnedToDomainId) {
            var retDom = bank.getHsRtiDomain(out.returnedToDomainId);
            setFeedback('Prerequisite mastered (3/3)! Routing back to re-test ' + retDom.label + '.', 'good');
            loadHsRtiProblem(out.returnedToDomainId);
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
        } else {
          hsState.lastMisconception = out.misconception || null;
          if (out.nextHintLevel > hsState.hintsShown) {
            hsState.hintsShown = out.nextHintLevel;
            hsState.hintOpenStages[out.nextHintLevel] = true;
          }
          if (out.autoRouted && out.routedToDomainId) {
            var preDom = bank.getHsRtiDomain(out.routedToDomainId);
            setFeedback('2 misses in a row — auto-routing down to blocking prerequisite: ' + preDom.label + ' (get 3 correct to verify & return).', 'warn');
            loadHsRtiProblem(out.routedToDomainId);
            return;
          }
          var hasWorkedSteps = (Array.isArray(item.workedExampleSteps) && item.workedExampleSteps.length > 0) || !!item.workedExample;
          var autoExpandedWorked = false;
          if (hsState.attemptNo >= 2 && hasWorkedSteps && !hsState.workedShown) {
            hsState.workedShown = true;
            hsState.workedAutoExpanded = true;
            autoExpandedWorked = true;
          }
          var coachMsg = out.misconception
            ? (out.misconception.label + ': ' + out.misconception.coaching)
            : ('Not quite yet. Review Hint ' + hsState.hintsShown + ' and try again.');
          if (autoExpandedWorked) {
            coachMsg += ' Step-by-Step Worked Example opened below — walk through the model and try again when ready.';
          }
          if (out.teacherAlerted) coachMsg += ' Flagged for a 5-minute Teacher Check-In.';
          setFeedback(coachMsg, 'warn');
          renderAll();
        }
      }
  try { var _hsBtn = document.getElementById('mpw-toggle-hs-rti'); if (_hsBtn && typeof renderHsRtiPanel === 'function') { _hsBtn.addEventListener('click', function () { var p = document.getElementById('mpw-hs-rti-panel'); if (p) { p.hidden = !p.hidden; if (!p.hidden) renderHsRtiPanel(); } }); } } catch (_) {}
})();
