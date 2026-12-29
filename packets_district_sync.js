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
  var CONFIG_STORAGE_KEY = 'alloflow-district-sync-config/1';
  var MAX_QUEUE_SIZE = 100;
  var DOMAIN_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;
  var APPS_SCRIPT_ENDPOINT_RE = /^https:\/\/script\.google\.com\/(?:a\/macros\/([A-Za-z0-9.-]+)\/|macros\/)s\/[A-Za-z0-9_-]+\/exec$/;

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
    var cleanUrl = raw.replace(/\/+$/, '');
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

  function createSyncClient(options) {
    var opts = options || {};
    var storage = opts.storage || null;
    if (!storage && typeof window !== 'undefined') { try { storage = window.localStorage; } catch (_) {} }
    var fetchFn = opts.fetchFn || (typeof fetch === 'function' ? fetch : null);
    var config = null;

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
      var mode = nextCfg.mode === 'apps_script' ? 'apps_script' : 'self_hosted';
      var check = validateForClient(nextCfg.endpointUrl, mode);
      if (!check.ok) return { ok: false, error: check.error };
      config = {
        mode: mode,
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

    function enqueueSession(sessionObj, backpackObj) {
      if (!sessionObj || typeof sessionObj !== 'object') return { ok: false, error: 'Session object required.' };
      var dest = destination(loadConfig());
      if (!dest) return { ok: false, error: 'No school destination.' };
      var sid = String(sessionObj.sessionId || ('sess-' + Date.now()));
      var q = readQueue().filter(function (entry) {
        return !entry || entry.sessionId !== sid || entry.destination !== dest;
      });
      if (unreadable || q.length >= MAX_QUEUE_SIZE) return { ok: false, error: 'No room for another return.' };
      q.push({
        sessionId: sid,
        session: sessionObj,
        backpack: backpackObj || null,
        queuedAt: new Date().toISOString(),
        destination: dest,
        attempts: 0,
      });
      if (!writeQueue(q)) return { ok: false, error: 'Could not save this return on the device.' };
      revision++;
      return { ok: true, sessionId: sid, queueLength: q.length };
    }

    function flushQueue() {
      if (inFlight) {
        return inFlightRevision === revision ? inFlight : inFlight.then(flushQueue);
      }
      var c = loadConfig();
      if (!c || !c.endpointUrl || !fetchFn) {
        return Promise.resolve({ ok: false, sent: 0, remaining: readQueue().length, reason: 'not_configured' });
      }
      // Older unaddressed retries stay on this device. A new classroom link
      // never authorizes sending a previous classroom's results.
      var dest = destination(c);
      var q = readQueue().filter(function (row) { return row && row.destination === dest; });
      if (!q.length) return Promise.resolve({ ok: !unreadable, sent: 0, remaining: 0 });
      inFlightRevision = revision;
      var sent = 0;
      var chain = Promise.resolve();

      q.forEach(function (entry) {
        chain = chain.then(function () {
          if (c !== loadConfig()) return;
          var targetUrl = c.mode === 'apps_script' ? c.endpointUrl : (c.endpointUrl + '/api/v1/sessions');
          var bodyObj = c.mode === 'apps_script'
            ? { route: 'sessions', token: c.token, schoolId: c.schoolId, classId: c.classId, session: entry.session, backpack: entry.backpack }
            : { schoolId: c.schoolId, classId: c.classId, session: entry.session, backpack: entry.backpack };
          var headers = { 'Content-Type': c.mode === 'apps_script' ? 'text/plain;charset=utf-8' : 'application/json' };
          if (c.mode !== 'apps_script' && c.token) headers.Authorization = 'Bearer ' + c.token;
          var snapshot = JSON.stringify(entry);
          if (!readQueue().some(function (row) { return row && row.sessionId === entry.sessionId && JSON.stringify(row) === snapshot; })) return;
          function settle(ok) {
            if (ok) sent++;
            // Keep another tab's entries and newer answers recorded while the upload was in flight.
            var current = readQueue();
            var at = current.findIndex(function (row) { return row && row.sessionId === entry.sessionId && JSON.stringify(row) === snapshot; });
            if (at < 0) return;
            if (ok) current.splice(at, 1);
            else current[at].attempts = (Number(current[at].attempts) || 0) + 1;
            writeQueue(current);
          }
          return Promise.resolve().then(function () {
            return fetchFn(targetUrl, { method: 'POST', headers: headers, body: JSON.stringify(bodyObj, transportValue) });
          }).then(function (resp) {
            if (!resp || !resp.ok) return false;
            // Apps Script can return an error in a successful HTTP response.
            if (typeof resp.json !== 'function') return true;
            return Promise.resolve(resp.json()).then(function (data) {
              return !!data && data.ok === true && (!data.sessionId || data.sessionId === entry.sessionId);
            });
          }).then(settle, function () { settle(false); });
        });
      });

      inFlight = chain.then(function () {
        inFlight = null;
        var left = readQueue().filter(function (row) { return row && row.destination === dest; }).length;
        return { ok: !unreadable && left === 0, sent: sent, remaining: left };
      }, function () {
        inFlight = null;
        return { ok: false, sent: sent, remaining: queueStatus().pending };
      });
      return inFlight;
    }

    function fetchJson(path, method, payload, extraQuery) {
      var c = loadConfig();
      if (!c || !c.endpointUrl || !fetchFn) {
        return Promise.reject(new Error('District Hub is not configured.'));
      }
      var url;
      if (c.mode === 'apps_script') {
        var qs = ['route=' + encodeURIComponent(path), 'token=' + encodeURIComponent(c.token || '')];
        if (extraQuery && typeof extraQuery === 'object') {
          Object.keys(extraQuery).forEach(function (k) {
            if (extraQuery[k] != null && extraQuery[k] !== '') {
              qs.push(encodeURIComponent(k) + '=' + encodeURIComponent(String(extraQuery[k])));
            }
          });
        }
        url = c.endpointUrl + '?' + qs.join('&');
      } else {
        url = c.endpointUrl + path;
      }
      var headers = {};
      if (c.mode !== 'apps_script' && c.token) headers.Authorization = 'Bearer ' + c.token;
      var init = { method: method || 'GET', headers: headers };
      if (payload != null) {
        headers['Content-Type'] = c.mode === 'apps_script' ? 'text/plain;charset=utf-8' : 'application/json';
        init.body = JSON.stringify(payload);
      }
      return Promise.resolve(fetchFn(url, init)).then(function (resp) {
        return resp.json().then(function (data) {
          if (!resp.ok || (data && data.ok === false)) {
            throw new Error((data && data.error) || ('HTTP ' + resp.status));
          }
          return data;
        });
      });
    }

    function pullBackpack(studentCode) {
      var c = loadConfig();
      if (!c) return Promise.resolve({ ok: false, reason: 'not_configured' });
      if (c.mode === 'apps_script') {
        return fetchJson('backpack', 'GET', null, { code: studentCode });
      }
      return fetchJson('/api/v1/student/' + encodeURIComponent(studentCode) + '/backpack', 'GET');
    }

    function getHealth() {
      var c = loadConfig();
      if (!c) return Promise.reject(new Error('Not configured.'));
      return fetchJson(c.mode === 'apps_script' ? 'health' : '/api/v1/health', 'GET');
    }

    function listClasses() {
      return fetchJson('/api/v1/classes', 'GET');
    }

    function getClassDashboard(classId) {
      var c = loadConfig();
      if (c && c.mode === 'apps_script') {
        return fetchJson('dashboard_class', 'GET', null, classId ? { classId: classId } : null);
      }
      return fetchJson('/api/v1/dashboard/class/' + encodeURIComponent(classId), 'GET');
    }

    function getClassPulse(classId) {
      return fetchJson('/api/v1/dashboard/pulse/' + encodeURIComponent(classId), 'GET');
    }

    function getSchoolDashboard(schoolId) {
      return fetchJson('/api/v1/dashboard/school/' + encodeURIComponent(schoolId), 'GET');
    }

    function getDistrictDashboard() {
      var c = loadConfig();
      if (c && c.mode === 'apps_script') {
        return fetchJson('dashboard_district', 'GET');
      }
      return fetchJson('/api/v1/dashboard/district', 'GET');
    }

    function applyOverride(studentCode, overrideObj) {
      return fetchJson('/api/v1/student/' + encodeURIComponent(studentCode) + '/override', 'POST', overrideObj);
    }

    function getStudentDetail(studentCode) {
      return fetchJson('/api/v1/student/' + encodeURIComponent(studentCode) + '/detail', 'GET');
    }

    function getGrowthDashboard(params) {
      var qs = [];
      if (params && params.schoolId) qs.push('schoolId=' + encodeURIComponent(params.schoolId));
      if (params && params.classId) qs.push('classId=' + encodeURIComponent(params.classId));
      return fetchJson('/api/v1/dashboard/growth' + (qs.length ? ('?' + qs.join('&')) : ''), 'GET');
    }

    function getMtssPacket(schoolId) {
      var qs = schoolId ? ('?schoolId=' + encodeURIComponent(schoolId)) : '';
      return fetchJson('/api/v1/report/mtss-packet' + qs, 'GET');
    }

    function importOneRosterCsv(payload) {
      return fetchJson('/api/v1/roster/oneroster-csv', 'POST', payload);
    }

    function exportRtiCsv(params) {
      var c = loadConfig();
      if (!c || !c.endpointUrl || !fetchFn) return Promise.reject(new Error('District Hub is not configured.'));
      var headers = {};
      if (c.token) headers.Authorization = 'Bearer ' + c.token;
      var qs = [];
      if (params && params.schoolId) qs.push('schoolId=' + encodeURIComponent(params.schoolId));
      if (params && params.classId) qs.push('classId=' + encodeURIComponent(params.classId));
      return Promise.resolve(fetchFn(c.endpointUrl + '/api/v1/export/rti' + (qs.length ? ('?' + qs.join('&')) : ''), { method: 'GET', headers: headers }))
        .then(function (resp) {
          if (!resp.ok) throw new Error('HTTP ' + resp.status);
          return resp.text();
        });
    }

    return {
      VERSION: VERSION,
      configure: configure,
      isConfigured: isConfigured,
      getConfig: loadConfig,
      readQueue: readQueue,
      queueStatus: queueStatus,
      enqueueSession: enqueueSession,
      flushQueue: flushQueue,
      pullBackpack: pullBackpack,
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
    };
  }

  var api = {
    VERSION: VERSION,
    QUEUE_STORAGE_KEY: QUEUE_STORAGE_KEY,
    CONFIG_STORAGE_KEY: CONFIG_STORAGE_KEY,
    getAllowedMailboxDomain: getAllowedMailboxDomain,
    validateEndpoint: validateEndpoint,
    createSyncClient: createSyncClient,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AlloDistrictSync = api;
}(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this)));
