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
  var GAS_POST_CONTENT_TYPE = 'text/plain;charset=utf-8';

  function safeParseJson(raw) {
    return JSON.parse(raw, function (k, v) {
      return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
    });
  }

  function validateEndpoint(url) {
    var raw = String(url || '').trim();
    if (!raw) return { ok: false, error: 'Endpoint URL is empty.' };
    var parsed;
    try { parsed = new URL(raw); } catch (_) { return { ok: false, error: 'Endpoint URL is not valid.' }; }
    var isLocal = parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
    if (parsed.protocol !== 'https:' && !(parsed.protocol === 'http:' && isLocal)) {
      return { ok: false, error: 'District Hub endpoint must use https:// (or http://localhost for local testing).' };
    }
    return { ok: true, origin: parsed.origin, url: raw.replace(/\/+$/, '') };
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
    var storage = opts.storage || (typeof window !== 'undefined' && window.localStorage ? window.localStorage : null);
    var fetchFn = opts.fetchFn || (typeof fetch === 'function' ? fetch : null);
    var config = null;

    function loadConfig() {
      if (config) return config;
      if (!storage) return null;
      try {
        var raw = storage.getItem(CONFIG_STORAGE_KEY);
        if (raw) {
          var parsed = safeParseJson(raw);
          if (parsed && parsed.endpointUrl && validateEndpoint(parsed.endpointUrl).ok) {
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
      var check = validateEndpoint(nextCfg.endpointUrl);
      if (!check.ok) return { ok: false, error: check.error };
      config = {
        mode: nextCfg.mode === 'apps_script' ? 'apps_script' : 'self_hosted',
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

    function readQueue() {
      if (!storage) return [];
      try {
        var arr = safeParseJson(storage.getItem(QUEUE_STORAGE_KEY) || '[]');
        return Array.isArray(arr) ? arr : [];
      } catch (_) {
        return [];
      }
    }

    function writeQueue(items) {
      if (!storage) return;
      try {
        storage.setItem(QUEUE_STORAGE_KEY, JSON.stringify((items || []).slice(-MAX_QUEUE_SIZE)));
      } catch (_) {}
    }

    function enqueueSession(sessionObj, backpackObj) {
      if (!sessionObj || typeof sessionObj !== 'object') return { ok: false, error: 'Session object required.' };
      var sid = String(sessionObj.sessionId || ('sess-' + Date.now()));
      var q = readQueue().filter(function (entry) { return entry.sessionId !== sid; });
      q.push({
        sessionId: sid,
        session: sessionObj,
        backpack: backpackObj || null,
        queuedAt: new Date().toISOString(),
        attempts: 0,
      });
      writeQueue(q);
      return { ok: true, sessionId: sid, queueLength: q.length };
    }

    function flushQueue() {
      var c = loadConfig();
      if (!c || !c.endpointUrl || !fetchFn) {
        return Promise.resolve({ ok: false, sent: 0, remaining: readQueue().length, reason: 'not_configured' });
      }
      var q = readQueue();
      if (!q.length) return Promise.resolve({ ok: true, sent: 0, remaining: 0 });

      var sent = 0;
      var remaining = [];
      var chain = Promise.resolve();

      q.forEach(function (entry) {
        chain = chain.then(function () {
          var isGas = c.mode === 'apps_script';
          var targetUrl = isGas ? c.endpointUrl : (c.endpointUrl + '/api/v1/sessions');
          var bodyObj = isGas
            ? { route: 'sessions', token: c.token, schoolId: c.schoolId, classId: c.classId, session: entry.session, backpack: entry.backpack }
            : { schoolId: c.schoolId, classId: c.classId, session: entry.session, backpack: entry.backpack };
          // Google Apps Script Web Apps cannot answer CORS OPTIONS preflights:
          // always POST with text/plain;charset=utf-8 and zero Authorization header.
          var headers = { 'Content-Type': isGas ? GAS_POST_CONTENT_TYPE : 'application/json' };
          if (!isGas && c.token) headers.Authorization = 'Bearer ' + c.token;

          return Promise.resolve(fetchFn(targetUrl, {
            method: 'POST',
            headers: headers,
            body: JSON.stringify(bodyObj),
          })).then(function (resp) {
            if (!resp || !resp.ok) {
              entry.attempts += 1;
              remaining.push(entry);
              return;
            }
            if (isGas && typeof resp.json === 'function') {
              return Promise.resolve(resp.json()).then(function (data) {
                if (data && data.ok === false) {
                  entry.attempts += 1;
                  remaining.push(entry);
                } else {
                  sent += 1;
                }
              }).catch(function () {
                sent += 1;
              });
            }
            sent += 1;
          }).catch(function () {
            entry.attempts += 1;
            remaining.push(entry);
          });
        });
      });

      return chain.then(function () {
        writeQueue(remaining);
        return { ok: remaining.length === 0, sent: sent, remaining: remaining.length };
      });
    }

    function fetchJson(path, method, payload, gasSpec) {
      var c = loadConfig();
      if (!c || !c.endpointUrl || !fetchFn) {
        return Promise.reject(new Error('District Hub is not configured.'));
      }
      var verb = String(method || 'GET').toUpperCase();
      var isGas = c.mode === 'apps_script';
      var url;
      var headers = {};
      var init = { method: verb, headers: headers };

      if (isGas) {
        var gasRoute = (gasSpec && gasSpec.route) ? gasSpec.route : path;
        if (verb === 'POST') {
          url = c.endpointUrl;
          var postBody = buildAppsScriptPostBody(gasRoute, c.token, (gasSpec && gasSpec.body) != null ? gasSpec.body : payload);
          headers['Content-Type'] = GAS_POST_CONTENT_TYPE;
          init.body = JSON.stringify(postBody);
        } else {
          var gasToken = (gasSpec && gasSpec.noToken) ? '' : c.token;
          url = buildAppsScriptUrl(c.endpointUrl, gasRoute, gasToken, gasSpec && gasSpec.query);
        }
      } else {
        url = c.endpointUrl + path;
        if (c.token) headers.Authorization = 'Bearer ' + c.token;
        if (payload != null) {
          headers['Content-Type'] = 'application/json';
          init.body = JSON.stringify(payload);
        }
      }

      return Promise.resolve(fetchFn(url, init)).then(function (resp) {
        return resp.json().then(function (data) {
          if (!resp.ok || (isGas && data && data.ok === false)) {
            throw new Error((data && data.error) || ('HTTP ' + resp.status));
          }
          return data;
        });
      });
    }

    function pullBackpack(studentCode) {
      var c = loadConfig();
      if (!c) return Promise.resolve({ ok: false, reason: 'not_configured' });
      return fetchJson(
        '/api/v1/student/' + encodeURIComponent(studentCode) + '/backpack',
        'GET',
        null,
        { route: 'backpack', query: { code: studentCode } }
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
        { route: 'dashboard_class', query: { classId: classId } }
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
      if (!c || !c.endpointUrl || !fetchFn) return Promise.reject(new Error('District Hub is not configured.'));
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
      return Promise.resolve(fetchFn(url, { method: 'GET', headers: headers }))
        .then(function (resp) {
          if (!resp.ok) throw new Error('HTTP ' + resp.status);
          return resp.text().then(function (txt) {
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
    validateEndpoint: validateEndpoint,
    createSyncClient: createSyncClient,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AlloDistrictSync = api;
}(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this)));
