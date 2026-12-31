// Opt-In Offline-First District Sync Client for Packets.
// Plain UMD script for browser pages (window.AlloDistrictSync) and Node (module.exports).
// HARD PRIVACY INVARIANT:
//   Completely dormant on public pages. Zero network calls ever occur unless a district
//   explicitly configures its own endpoint URL (https:// or http://localhost / 127.0.0.1).
//   Queues completed alloflow-take-home-result payloads locally and flushes idempotently
//   by sessionId whenever the device is online.
(function (root) {
  'use strict';

  var VERSION = 'alloflow-district-sync/1';
  var QUEUE_STORAGE_KEY = 'alloflow-district-sync-queue/1';
  var QUARANTINE_STORAGE_KEY = 'alloflow-district-sync-quarantine/1';
  var CONFIG_STORAGE_KEY = 'alloflow-district-sync-config/1';
  var MAX_QUEUE_SIZE = 100;
  var MAX_QUARANTINE_SIZE = 50;
  var MAX_RETRY_ATTEMPTS = 12;
  var PERMANENT_CLIENT_ERROR_CODES = { 400: true, 404: true, 413: true, 422: true };
  var GAS_POST_CONTENT_TYPE = 'text/plain;charset=utf-8';
  var GAS_HTML_DIAGNOSTIC = 'Google Apps Script returned an HTML sign-in or error page instead of JSON. Verify the URL ends in /exec and redeploy the Web App with \'Execute as: Me\' and appropriate \'Who has access\' settings.';
  var GAS_DEV_URL_ERROR = 'Google Apps Script /dev test URLs require editor login and cannot be used by teachers or student Chromebooks. Deploy the Web App and paste the /exec URL instead.';
  var DOMAIN_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;
  var APPS_SCRIPT_ENDPOINT_RE = /^https:\/\/script\.google\.com\/(?:a\/macros\/([A-Za-z0-9.-]+)\/|macros\/)s\/[A-Za-z0-9_-]+\/exec$/;
  var GAS_POST_CONTENT_TYPE = 'text/plain;charset=utf-8';
  var GAS_HTML_DIAGNOSTIC = 'Google Apps Script returned an HTML sign-in or error page instead of JSON. Verify the URL ends in /exec and redeploy the Web App with \'Execute as: Me\' and appropriate \'Who has access\' settings.';
  var GAS_DEV_URL_ERROR = 'Google Apps Script /dev test URLs require editor login and cannot be used by teachers or student Chromebooks. Deploy the Web App and paste the /exec URL instead.';

  function getAllowedMailboxDomain(overrideDomain) {
    if (overrideDomain != null) {
      var ov = String(overrideDomain).trim().toLowerCase();
      return DOMAIN_RE.test(ov) ? ov : '';
    }
    var doc = root && root.document;
    if (!doc || typeof doc.querySelector !== 'function') return '';
    var meta = doc.querySelector('meta[name="alloflow-mailbox-domain"]');
    var val = meta ? String(meta.getAttribute('content') || '').trim().toLowerCase() : '';
    return DOMAIN_RE.test(val) ? val : '';
  }

  function looksLikeHtmlResponse(rawText, resp) {
    var ct = '';
    try {
      if (resp && resp.headers && typeof resp.headers.get === 'function') {
        ct = String(resp.headers.get('content-type') || '').toLowerCase();
      }
    } catch (_) {}
    if (ct.indexOf('text/html') >= 0) return true;
    var s = String(rawText || '').trim();
    return /^<!doctype\s+html/i.test(s)
      || /^<html[\s>]/i.test(s)
      || /accounts\.google\.com/i.test(s)
      || /^<(?:head|body|title|script|div)\b/i.test(s);
  }

  function readResponseJson(resp, isGas) {
    if (resp && typeof resp.text === 'function') {
      return Promise.resolve(resp.text()).then(function (rawText) {
        if (isGas && looksLikeHtmlResponse(rawText, resp)) {
          throw new Error(GAS_HTML_DIAGNOSTIC);
        }
        try {
          return safeParseJson(rawText);
        } catch (err) {
          if (isGas) {
            throw new Error(GAS_HTML_DIAGNOSTIC);
          }
          throw err;
        }
      });
    }
    return Promise.resolve(resp.json()).catch(function (err) {
      if (isGas) {
        var msg = String((err && err.message) || '');
        if (/unexpected token.*<|not valid json|json/i.test(msg) || looksLikeHtmlResponse('', resp)) {
          throw new Error(GAS_HTML_DIAGNOSTIC);
        }
      }
      throw err;
    });
  }

  function safeParseJson(raw) {
    return JSON.parse(raw, function (k, v) {
      return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
    });
  }

  function validateEndpoint(url, options) {
    var raw = String(url || '').trim();
    if (!raw) return { ok: false, error: 'Endpoint URL is empty.' };
    var parsed;
    try { parsed = new URL(raw); } catch (_) { return { ok: false, error: 'Endpoint URL is not valid.' }; }
    var isLocal = parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
    if (parsed.protocol !== 'https:' && !(parsed.protocol === 'http:' && isLocal)) {
      return { ok: false, error: 'District Hub endpoint must use https:// (or http://localhost for local testing).' };
    }
    if (parsed.hostname.toLowerCase() === 'script.google.com' && /\/dev\/?$/i.test(parsed.pathname)) {
      return { ok: false, error: GAS_DEV_URL_ERROR };
    }
    var cleanUrl = raw.replace(/\/+$/, '');
    if (parsed.hostname.toLowerCase() === 'script.google.com' && /\/dev\/?$/i.test(parsed.pathname)) {
      return { ok: false, error: GAS_DEV_URL_ERROR };
    }
    var opts = options || {};
    var isAppsScript = parsed.hostname.toLowerCase() === 'script.google.com' || opts.mode === 'apps_script';
    if (isAppsScript) {
      var lock = getAllowedMailboxDomain(opts.allowedMailboxDomain);
      if (lock) {
        var m = APPS_SCRIPT_ENDPOINT_RE.exec(cleanUrl);
        if (!m || String(m[1] || '').toLowerCase() !== lock) {
          return {
            ok: false,
            error: 'This site only allows Google Apps Script endpoints under ' + lock + ' (/a/macros/' + lock + '/s/.../exec).',
          };
        }
      }
    }
    return { ok: true, origin: parsed.origin, url: cleanUrl };
  }

  function isAppsScriptHost(url) {
    try {
      var host = new URL(String(url || '').trim()).hostname.toLowerCase();
      return host === 'script.google.com' || host === 'script.googleusercontent.com';
    } catch (_) {
      return false;
    }
  }

  function resolveMode(endpointUrl, explicitMode) {
    if (explicitMode === 'apps_script' || explicitMode === 'self_hosted') {
      return explicitMode;
    }
    return isAppsScriptHost(endpointUrl) ? 'apps_script' : 'self_hosted';
  }

  function buildAppsScriptUrl(endpointUrl, route, token, queryObj) {
    var parts = ['route=' + encodeURIComponent(String(route || 'health'))];
    if (token) parts.push('token=' + encodeURIComponent(String(token)));
    if (queryObj && typeof queryObj === 'object') {
      Object.keys(queryObj).forEach(function (k) {
        var v = queryObj[k];
        if (v != null && String(v) !== '') {
          parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(String(v)));
        }
      });
    }
    var sep = endpointUrl.indexOf('?') >= 0 ? '&' : '?';
    return endpointUrl + sep + parts.join('&');
  }

  function buildAppsScriptPostBody(route, token, payload) {
    var out = {};
    if (payload && typeof payload === 'object') {
      Object.keys(payload).forEach(function (k) {
        if (k !== '__proto__' && k !== 'constructor' && k !== 'prototype') {
          out[k] = payload[k];
        }
      });
    }
    out.route = String(route || 'sessions');
    out.token = String(token || '');
    return out;
  }

  function createSyncClient(options) {
    var opts = options || {};
    var storage = opts.storage || null;
    if (!storage && typeof window !== 'undefined') { try { storage = window.localStorage; } catch (_) {} }
    var config = null;
    var activeFlush = null;
    var rerunNeeded = false;
    var rerunExplicit = false;
    var enqueueSeqCounter = 0;

    function getFetchFn() {
      if (opts.fetchFn) return opts.fetchFn;
      if (root && typeof root.fetch === 'function') return root.fetch;
      if (typeof fetch === 'function') return fetch;
      return null;
    }

    function getFetchFn() {
      if (opts.fetchFn) return opts.fetchFn;
      if (root && typeof root.fetch === 'function') return root.fetch;
      if (typeof fetch === 'function') return fetch;
      return null;
    }

    function validateForClient(endpointUrl, mode) {
      return validateEndpoint(endpointUrl, {
        allowedMailboxDomain: opts.allowedMailboxDomain,
        mode: mode,
      });
    }

    function loadConfig() {
      if (config) {
        if (!validateForClient(config.endpointUrl, config.mode).ok) {
          config = null;
          return null;
        }
        return config;
      }
      if (!storage) return null;
      try {
        var raw = storage.getItem(CONFIG_STORAGE_KEY);
        if (raw) {
          var parsed = safeParseJson(raw);
          if (parsed && parsed.endpointUrl && validateForClient(parsed.endpointUrl, parsed.mode).ok) {
            parsed.mode = resolveMode(parsed.endpointUrl, parsed.mode);
            config = parsed;
            return config;
          }
        }
      } catch (_) {}
      return null;
    }

    function configure(nextCfg) {
      if (!nextCfg || !nextCfg.endpointUrl) {
        config = null;
        if (storage) { try { storage.removeItem(CONFIG_STORAGE_KEY); } catch (_) {} }
        return { ok: true, configured: false };
      }
      var resolvedMode = resolveMode(nextCfg.endpointUrl, nextCfg.mode);
      var check = validateForClient(nextCfg.endpointUrl, resolvedMode);
      if (!check.ok) return { ok: false, error: check.error };
      config = {
        mode: resolveMode(check.url, nextCfg.mode),
        endpointUrl: check.url,
        origin: check.origin,
        token: String(nextCfg.token || '').trim(),
        schoolId: String(nextCfg.schoolId || '').trim(),
        classId: String(nextCfg.classId || '').trim(),
        pseudonymousOnly: nextCfg.pseudonymousOnly !== false,
      };
      if (storage && nextCfg.persist === true) {
        try { storage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config)); } catch (_) {}
      }
      return { ok: true, configured: true, config: config };
    }

    function isConfigured() {
      var c = loadConfig();
      return Boolean(c && c.endpointUrl);
    }

    // Apply the same filter to old retries, fresh writes and the wire body.
    // Never mutate a learner's open backpack when preparing a district copy.
    function transportValue(key, value) {
      if (key === 'oralClips' || key === 'writingDrafts' || key === 'cerDrafts') return undefined;
      if (key === 'dataUrl' && typeof value === 'string' && /^data:audio\//i.test(value)) return undefined;
      return value;
    }

    // Match retries to a school and route. Never cache authorization tokens in the queue.
    function destination(c) {
      if (!c || !c.endpointUrl) return '';
      var url = new URL(c.endpointUrl);
      return JSON.stringify([c.mode, url.origin, url.pathname, c.schoolId || '', c.classId || '']);
    }
    var unreadable = false;
    var inFlight = null, revision = 0, inFlightRevision;

    function readQueue() {
      unreadable = false;
      if (!storage) return [];
      try {
        var raw = storage.getItem(QUEUE_STORAGE_KEY) || '[]';
        var arr = safeParseJson(raw);
        if (!Array.isArray(arr)) { unreadable = true; return []; }
        var filtered = JSON.stringify(arr, transportValue);
        if (filtered !== raw) {
          arr = safeParseJson(filtered);
          writeQueue(arr);
        }
        return arr;
      } catch (_) {
        unreadable = true;
        return [];
      }
    }

    function writeQueue(items) {
      if (!storage) return false;
      try {
        storage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(items, transportValue));
        return true;
      } catch (_) { return false; }
    }

    function queueStatus() {
      var dest = destination(loadConfig());
      var list = readQueue();
      return {
        pending: list.filter(function (r) { return r && dest && r.destination === dest; }).length,
        unassigned: list.filter(function (r) { return r && !r.destination; }).length,
        unavailable: unreadable || !storage
      };
    }

    function readQuarantine() {
      if (!storage) return [];
      try {
        var arr = safeParseJson(storage.getItem(QUARANTINE_STORAGE_KEY) || '[]');
        return Array.isArray(arr) ? arr : [];
      } catch (_) {
        return [];
      }
    }

    function writeQuarantine(items) {
      if (!storage) return;
      try {
        storage.setItem(QUARANTINE_STORAGE_KEY, JSON.stringify((items || []).slice(-MAX_QUARANTINE_SIZE)));
      } catch (_) {}
    }

    function appendQuarantine(entries) {
      if (!entries || !entries.length) return;
      var cur = readQuarantine();
      for (var i = 0; i < entries.length; i += 1) {
        cur.push(entries[i]);
      }
      writeQuarantine(cur);
    }

    function entryVersionKey(entry) {
      if (!entry) return '';
      return String(entry.sessionId || '') + '|' + String(entry.queuedAt || '') + '|' + String(entry.enqueueNonce || 0);
    }

    function isPermanentErrorStatus(statusCode) {
      var code = Number(statusCode);
      return Boolean(PERMANENT_CLIENT_ERROR_CODES[code]);
    }

    function enqueueSession(sessionObj, backpackObj) {
      if (!sessionObj || typeof sessionObj !== 'object') return { ok: false, error: 'Session object required.' };
      var dest = destination(loadConfig());
      if (!dest) return { ok: false, error: 'No school destination.' };
      var sid = String(sessionObj.sessionId || ('sess-' + Date.now()));
      enqueueSeqCounter += 1;
      var q = readQueue().filter(function (entry) {
        return !entry || entry.sessionId !== sid || entry.destination !== dest;
      });
      if (unreadable || q.length >= MAX_QUEUE_SIZE) return { ok: false, error: 'No room for another return.' };
      q.push({
        sessionId: sid,
        session: sessionObj,
        backpack: backpackObj || null,
        queuedAt: new Date().toISOString(),
        enqueueNonce: enqueueSeqCounter,
        destination: dest,
        attempts: 0,
      });
      if (!writeQueue(q)) return { ok: false, error: 'Could not save this return on the device.' };
      revision++;
      if (activeFlush) rerunNeeded = true;
      return { ok: true, sessionId: sid, queueLength: q.length };
    }

    function flushQueue() {
      if (inFlight) {
        return inFlightRevision === revision ? inFlight : inFlight.then(flushQueue);
      }
      var c = loadConfig();
      var fn = getFetchFn();
      if (!c || !c.endpointUrl || !fn) {
        return Promise.resolve({ ok: false, sent: 0, remaining: readQueue().length, quarantined: 0, reason: 'not_configured' });
      }
      if (activeFlush) {
        rerunNeeded = true;
        rerunExplicit = true;
        return activeFlush;
      }
      var initialQ = readQueue();
      if (!initialQ.length) {
        return Promise.resolve({ ok: true, sent: 0, remaining: 0, quarantined: 0 });
      }
      // Older unaddressed retries stay on this device. A new classroom link
      // never authorizes sending a previous classroom's results.
      var dest = destination(c);
      var destRows = initialQ.filter(function (row) { return row && (!row.destination || row.destination === dest); });
      if (!destRows.length) {
        return Promise.resolve({ ok: !unreadable, sent: 0, remaining: 0, quarantined: 0 });
      }

      var totalSent = 0;
      var totalQuarantined = 0;
      var lastError = '';
      var attemptedVersions = Object.create(null);
      var passCount = 0;
      var MAX_FLUSH_PASSES = 4;

      function runSinglePass(onlyUnattempted) {
        var snapshot = readQueue().filter(function (row) { return row && (!row.destination || row.destination === dest); });
        var batch = onlyUnattempted
          ? snapshot.filter(function (entry) { return !attemptedVersions[entryVersionKey(entry)]; })
          : snapshot.slice();
        if (!batch.length) {
          return Promise.resolve();
        }

        var sentVersions = new Set();
        var quarantinedVersions = new Set();
        var quarantinedRecords = [];
        var attemptUpdates = Object.create(null);
        var chain = Promise.resolve();

        batch.forEach(function (entry) {
          var vKey = entryVersionKey(entry);
          attemptedVersions[vKey] = true;
          chain = chain.then(function () {
            if (c !== loadConfig()) return;
            var isGas = c.mode === 'apps_script';
            var targetUrl = isGas ? c.endpointUrl : (c.endpointUrl + '/api/v1/sessions');
            var entryDomain = (entry.backpack && (entry.backpack.kind === 'alloflow-math-pathway-backpack' || entry.backpack.domain === 'math'))
              || (entry.session && (entry.session.domain === 'math' || entry.session.activity === 'guided_math_pathway'))
              ? 'math'
              : '';
            var bodyObj = isGas
              ? { route: 'sessions', token: c.token, schoolId: c.schoolId, classId: c.classId, session: entry.session, backpack: entry.backpack }
              : { schoolId: c.schoolId, classId: c.classId, session: entry.session, backpack: entry.backpack };
            if (entryDomain) bodyObj.domain = entryDomain;
            // Google Apps Script Web Apps cannot answer CORS OPTIONS preflights:
            // always POST with text/plain;charset=utf-8 and zero Authorization header.
            var headers = { 'Content-Type': isGas ? GAS_POST_CONTENT_TYPE : 'application/json' };
            if (!isGas && c.token) headers.Authorization = 'Bearer ' + c.token;

            function recordFailure(errMsg, permanent) {
              lastError = errMsg || 'Sync failed.';
              var nextAttempts = (Number(entry.attempts) || 0) + 1;
              if (permanent || nextAttempts >= MAX_RETRY_ATTEMPTS) {
                quarantinedVersions.add(vKey);
                totalQuarantined += 1;
                quarantinedRecords.push({
                  sessionId: entry.sessionId,
                  queuedAt: entry.queuedAt,
                  quarantinedAt: new Date().toISOString(),
                  attempts: nextAttempts,
                  reason: lastError,
                });
              } else {
                attemptUpdates[vKey] = nextAttempts;
              }
            }

            return Promise.resolve(fn(targetUrl, {
              method: 'POST',
              headers: headers,
              body: JSON.stringify(bodyObj, typeof transportValue === 'function' ? transportValue : undefined),
            })).then(function (resp) {
              if (!resp || !resp.ok) {
                var statusNum = resp ? Number(resp.status) : 0;
                var errTxt = 'HTTP ' + (resp ? resp.status : 'error');
                recordFailure(errTxt, isPermanentErrorStatus(statusNum));
                return;
              }
              if (isGas && (typeof resp.text === 'function' || typeof resp.json === 'function')) {
                return readResponseJson(resp, true).then(function (data) {
                  if (!data || data.ok === false || (data.sessionId && data.sessionId !== entry.sessionId)) {
                    var gasStatus = data && data.status ? Number(data.status) : 0;
                    recordFailure((data && data.error) || 'District Hub rejected the session.', isPermanentErrorStatus(gasStatus));
                  } else {
                    sentVersions.add(vKey);
                    totalSent += 1;
                  }
                }).catch(function (err) {
                  recordFailure((err && err.message) || GAS_HTML_DIAGNOSTIC, false);
                });
              }
              sentVersions.add(vKey);
              totalSent += 1;
            }).catch(function (err) {
              recordFailure((err && err.message) || 'Network unavailable.', false);
            });
          });
        });

        return chain.then(function () {
          // Re-read latest queue from storage and merge safely so brand-new sessions
          // enqueued while fetch was in-flight are NEVER overwritten or dropped.
          var latestQ = readQueue();
          var merged = [];
          for (var i = 0; i < latestQ.length; i += 1) {
            var item = latestQ[i];
            var ivk = entryVersionKey(item);
            if (sentVersions.has(ivk) || quarantinedVersions.has(ivk)) {
              continue;
            }
            if (attemptUpdates[ivk] != null) {
              item.attempts = attemptUpdates[ivk];
            }
            merged.push(item);
          }
          writeQueue(merged);
          if (quarantinedRecords.length) {
            appendQuarantine(quarantinedRecords);
          }
        });
      }

      function loopPasses(onlyUnattempted) {
        passCount += 1;
        return runSinglePass(onlyUnattempted).then(function () {
          if (rerunNeeded && passCount < MAX_FLUSH_PASSES) {
            var wasExplicit = rerunExplicit;
            rerunNeeded = false;
            rerunExplicit = false;
            var curQ = readQueue();
            if (curQ.length > 0) {
              return loopPasses(!wasExplicit);
            }
          }
          rerunNeeded = false;
          rerunExplicit = false;
          var finalRemaining = readQueue().length;
          var out = {
            ok: finalRemaining === 0 && totalQuarantined === 0,
            sent: totalSent,
            remaining: finalRemaining,
            quarantined: totalQuarantined,
          };
          if (lastError && (finalRemaining > 0 || totalQuarantined > 0)) {
            out.error = lastError;
          }
          return out;
        });
      }

      activeFlush = Promise.resolve().then(function () {
        return loopPasses(false);
      }).then(function (result) {
        activeFlush = null;
        return result;
      }, function (err) {
        activeFlush = null;
        rerunNeeded = false;
        rerunExplicit = false;
        throw err;
      });

      return activeFlush;
    }

    function fetchJson(path, method, payload, gasSpec) {
      var c = loadConfig();
      var fn = getFetchFn();
      if (!c || !c.endpointUrl || !fn) {
        return Promise.reject(new Error('District Hub is not configured.'));
      }
      var verb = String(method || 'GET').toUpperCase();
      var isGas = c.mode === 'apps_script';
      var url;
      var headers = {};
      var init = { method: verb, headers: headers };

      if (isGas) {
        var hasSpec = !!(gasSpec && typeof gasSpec === 'object' && ('route' in gasSpec || 'method' in gasSpec || 'body' in gasSpec || 'query' in gasSpec || 'noToken' in gasSpec));
        var gasRoute = (hasSpec && gasSpec.route) ? gasSpec.route : path;
        var gasVerb = (hasSpec && gasSpec.method) ? String(gasSpec.method).toUpperCase() : verb;
        var gasQuery = hasSpec ? gasSpec.query : (gasSpec && typeof gasSpec === 'object' ? gasSpec : null);
        init.method = gasVerb;
        if (gasVerb === 'POST') {
          url = c.endpointUrl;
          var postBody = buildAppsScriptPostBody(gasRoute, c.token, (hasSpec && gasSpec.body != null) ? gasSpec.body : payload);
          headers['Content-Type'] = GAS_POST_CONTENT_TYPE;
          init.body = JSON.stringify(postBody);
        } else {
          var gasToken = (hasSpec && gasSpec.noToken) ? '' : c.token;
          url = buildAppsScriptUrl(c.endpointUrl, gasRoute, gasToken, gasQuery);
        }
      } else {
        url = c.endpointUrl + path;
        if (c.token) headers.Authorization = 'Bearer ' + c.token;
        if (payload != null) {
          headers['Content-Type'] = 'application/json';
          init.body = JSON.stringify(payload);
        }
      }

      return Promise.resolve(fn(url, init)).then(function (resp) {
        return readResponseJson(resp, isGas).then(function (data) {
          if (!resp.ok || (isGas && data && data.ok === false)) {
            throw new Error((data && data.error) || ('HTTP ' + resp.status));
          }
          return data;
        });
      });
    }

    function pullBackpack(studentCode, opts) {
      var c = loadConfig();
      if (!c) return Promise.resolve({ ok: false, reason: 'not_configured' });
      var domain = (opts && typeof opts === 'object' && String(opts.domain || '').toLowerCase() === 'math')
        ? 'math'
        : (typeof opts === 'string' && opts.toLowerCase() === 'math' ? 'math' : 'reading');
      var path = '/api/v1/student/' + encodeURIComponent(studentCode) + '/backpack' + (domain === 'math' ? '?domain=math' : '');
      var gasQuery = { code: studentCode };
      if (domain === 'math') gasQuery.domain = 'math';
      return fetchJson(
        path,
        'GET',
        null,
        { route: 'backpack', query: gasQuery }
      );
    }

    function saveBackpack(studentCode, backpackObj, extraOpts) {
      var c = loadConfig();
      if (!c) return Promise.resolve({ ok: false, reason: 'not_configured' });
      var code = String(studentCode || '').trim();
      if (!code || !backpackObj) return Promise.reject(new Error('Student code and backpack required.'));
      var appliedOverrideIds = Array.isArray(extraOpts)
        ? extraOpts
        : (extraOpts && typeof extraOpts === 'object' && Array.isArray(extraOpts.appliedOverrideIds) ? extraOpts.appliedOverrideIds : null);
      var explicitDomain = (!Array.isArray(extraOpts) && extraOpts && typeof extraOpts === 'object' && extraOpts.domain)
        ? String(extraOpts.domain).toLowerCase()
        : (typeof extraOpts === 'string' ? extraOpts.toLowerCase() : '');
      var domain = (explicitDomain === 'math' || explicitDomain === 'reading')
        ? explicitDomain
        : ((backpackObj && (backpackObj.kind === 'alloflow-math-pathway-backpack' || backpackObj.domain === 'math')) ? 'math' : 'reading');
      var body = { studentCode: code, backpack: backpackObj };
      if (domain === 'math') body.domain = 'math';
      if (Array.isArray(appliedOverrideIds) && appliedOverrideIds.length) {
        body.appliedOverrideIds = appliedOverrideIds.slice();
      }
      var path = '/api/v1/student/' + encodeURIComponent(code) + '/backpack' + (domain === 'math' ? '?domain=math' : '');
      return fetchJson(
        path,
        'POST',
        body,
        { route: 'backpack', method: 'POST', body: body }
      );
    }

    function getHealth() {
      var c = loadConfig();
      if (!c) return Promise.reject(new Error('Not configured.'));
      return fetchJson('/api/v1/health', 'GET', null, { route: 'health', noToken: true });
    }

    function listClasses() {
      return fetchJson('/api/v1/classes', 'GET', null, { route: 'classes' });
    }

    function getClassDashboard(classId) {
      return fetchJson(
        '/api/v1/dashboard/class/' + encodeURIComponent(classId),
        'GET',
        null,
        { route: 'dashboard_class', query: classId ? { classId: classId } : null }
      );
    }

    function getClassPulse(classId) {
      return fetchJson(
        '/api/v1/dashboard/pulse/' + encodeURIComponent(classId),
        'GET',
        null,
        { route: 'dashboard_pulse', query: { classId: classId } }
      );
    }

    function getSchoolDashboard(schoolId) {
      return fetchJson(
        '/api/v1/dashboard/school/' + encodeURIComponent(schoolId),
        'GET',
        null,
        { route: 'dashboard_school', query: { schoolId: schoolId } }
      );
    }

    function getDistrictDashboard() {
      return fetchJson('/api/v1/dashboard/district', 'GET', null, { route: 'dashboard_district' });
    }

    function applyOverride(studentCode, overrideObj) {
      var ov = (overrideObj && typeof overrideObj === 'object') ? overrideObj : {};
      var gasBody = { studentCode: studentCode, override: ov };
      Object.keys(ov).forEach(function (k) {
        if (k !== '__proto__' && k !== 'constructor' && k !== 'prototype' && gasBody[k] === undefined) {
          gasBody[k] = ov[k];
        }
      });
      return fetchJson(
        '/api/v1/student/' + encodeURIComponent(studentCode) + '/override',
        'POST',
        ov,
        { route: 'override', body: gasBody }
      );
    }

    function issueStudentSyncToken(studentCode, ttlDays) {
      var code = String(studentCode || '').trim();
      if (!code) return Promise.reject(new Error('Student code required.'));
      var days = Math.max(1, Math.min(30, Math.round(Number(ttlDays) || 7)));
      return fetchJson(
        '/api/v1/student/' + encodeURIComponent(code) + '/sync-token',
        'POST',
        { ttlDays: days },
        { route: 'sync_token', method: 'POST', body: { studentCode: code, ttlDays: days } }
      );
    }

    function revokeStudentSyncTokens(studentCode) {
      var code = String(studentCode || '').trim();
      if (!code) return Promise.reject(new Error('Student code required.'));
      return fetchJson(
        '/api/v1/student/' + encodeURIComponent(code) + '/sync-token',
        'DELETE',
        null,
        { route: 'revoke_sync_tokens', method: 'POST', body: { studentCode: code } }
      );
    }

    function getStudentDetail(studentCode) {
      return fetchJson(
        '/api/v1/student/' + encodeURIComponent(studentCode) + '/detail',
        'GET',
        null,
        { route: 'student_detail', query: { code: studentCode } }
      );
    }

    function getGrowthDashboard(params) {
      var qs = [];
      var gasQuery = {};
      if (params && params.schoolId) {
        qs.push('schoolId=' + encodeURIComponent(params.schoolId));
        gasQuery.schoolId = params.schoolId;
      }
      if (params && params.classId) {
        qs.push('classId=' + encodeURIComponent(params.classId));
        gasQuery.classId = params.classId;
      }
      return fetchJson(
        '/api/v1/dashboard/growth' + (qs.length ? ('?' + qs.join('&')) : ''),
        'GET',
        null,
        { route: 'dashboard_growth', query: gasQuery }
      );
    }

    function getMtssPacket(schoolId) {
      var qs = schoolId ? ('?schoolId=' + encodeURIComponent(schoolId)) : '';
      return fetchJson(
        '/api/v1/report/mtss-packet' + qs,
        'GET',
        null,
        { route: 'mtss_packet', query: schoolId ? { schoolId: schoolId } : {} }
      );
    }

    function importOneRosterCsv(payload) {
      var body = (payload && typeof payload === 'object') ? payload : {};
      return fetchJson(
        '/api/v1/roster/oneroster-csv',
        'POST',
        body,
        { route: 'oneroster_csv', body: body }
      );
    }

    function exportRtiCsv(params) {
      var c = loadConfig();
      var fn = getFetchFn();
      if (!c || !c.endpointUrl || !fn) return Promise.reject(new Error('District Hub is not configured.'));
      var isGas = c.mode === 'apps_script';
      var headers = {};
      var url;
      if (isGas) {
        var gasQuery = {};
        if (params && params.schoolId) gasQuery.schoolId = params.schoolId;
        if (params && params.classId) gasQuery.classId = params.classId;
        url = buildAppsScriptUrl(c.endpointUrl, 'export_rti', c.token, gasQuery);
      } else {
        if (c.token) headers.Authorization = 'Bearer ' + c.token;
        var qs = [];
        if (params && params.schoolId) qs.push('schoolId=' + encodeURIComponent(params.schoolId));
        if (params && params.classId) qs.push('classId=' + encodeURIComponent(params.classId));
        url = c.endpointUrl + '/api/v1/export/rti' + (qs.length ? ('?' + qs.join('&')) : '');
      }
      return Promise.resolve(fn(url, { method: 'GET', headers: headers }))
        .then(function (resp) {
          if (!resp.ok) throw new Error('HTTP ' + resp.status);
          return resp.text().then(function (txt) {
            if (isGas && looksLikeHtmlResponse(txt, resp)) {
              throw new Error(GAS_HTML_DIAGNOSTIC);
            }
            if (isGas && /^\s*\{/.test(txt)) {
              try {
                var maybeErr = safeParseJson(txt);
                if (maybeErr && maybeErr.ok === false) {
                  throw new Error(maybeErr.error || 'RTI export failed.');
                }
              } catch (e) {
                if (e && e.message && e.message !== 'Unexpected token' && !(e instanceof SyntaxError)) throw e;
              }
            }
            return txt;
          });
        });
    }

    return {
      VERSION: VERSION,
      configure: configure,
      isConfigured: isConfigured,
      getConfig: loadConfig,
      readQueue: readQueue,
      readQuarantine: readQuarantine,
      queueStatus: queueStatus,
      enqueueSession: enqueueSession,
      flushQueue: flushQueue,
      pullBackpack: pullBackpack,
      saveBackpack: saveBackpack,
      getHealth: getHealth,
      listClasses: listClasses,
      getClassDashboard: getClassDashboard,
      getClassPulse: getClassPulse,
      getSchoolDashboard: getSchoolDashboard,
      getDistrictDashboard: getDistrictDashboard,
      getStudentDetail: getStudentDetail,
      getGrowthDashboard: getGrowthDashboard,
      getMtssPacket: getMtssPacket,
      importOneRosterCsv: importOneRosterCsv,
      exportRtiCsv: exportRtiCsv,
      applyOverride: applyOverride,
      issueStudentSyncToken: issueStudentSyncToken,
      revokeStudentSyncTokens: revokeStudentSyncTokens,
    };
  }

  var api = {
    VERSION: VERSION,
    QUEUE_STORAGE_KEY: QUEUE_STORAGE_KEY,
    QUARANTINE_STORAGE_KEY: QUARANTINE_STORAGE_KEY,
    MAX_RETRY_ATTEMPTS: MAX_RETRY_ATTEMPTS,
    CONFIG_STORAGE_KEY: CONFIG_STORAGE_KEY,
    getAllowedMailboxDomain: getAllowedMailboxDomain,
    validateEndpoint: validateEndpoint,
    createSyncClient: createSyncClient,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AlloDistrictSync = api;
}(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this)));
