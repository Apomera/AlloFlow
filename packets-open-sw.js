// Tightly scoped, opt-in offline launcher Service Worker for AlloFlow Packets Open page (2026-12-12).
// Registered ONLY when a user presses "Save this launcher for offline use" on packets-open.html.
// Caches ONLY the 8 static shell files of packets-open.html so downloaded student .html packets can still
// be opened on an iPad, phone, or Chromebook after Wi-Fi drops. Never caches student files, results,
// query strings, or any other page. Zero external network calls.
(function (sw) {
  'use strict';

  var CACHE_NAME = 'alloflow-packets-open-shell-v4';
  var NAV_TIMEOUT_MS = 2500;
  // Intentionally omits packets_mailbox_lite_turnin.js (network-only live turn-in; offline launcher guards cleanly when absent).
  var ALLOWED_FILES = [
    'packets-open.html',
    'packets-open.js',
    'packets-page.js',
    'packets.css',
    'packets-open.css',
    'packets-mark.svg',
    'packets_studio_helpers.js',
    'packets_verify_core.js',
    'packets_handoff.js'
  ];

  function fileOf(urlString) {
    try {
      var u = new URL(urlString, sw.location.href);
      if (u.origin !== sw.location.origin) return '';
      if (u.search && !/^\?via=[a-z0-9-]+$/i.test(u.search)) return '';
      var parts = u.pathname.replace(/\/+$/, '').split('/');
      var base = parts[parts.length - 1] || '';
      if (base === 'packets-open') base = 'packets-open.html';
      return ALLOWED_FILES.indexOf(base) >= 0 ? base : '';
    } catch (_) {
      return '';
    }
  }

  function isCacheable(resp) {
    return !!(resp && resp.ok && !resp.redirected && resp.type === 'basic');
  }

  function fetchWithTimeout(req, ms) {
    if (typeof AbortController !== 'function') return sw.fetch(req);
    var ac = new AbortController();
    var t = setTimeout(function () { try { ac.abort(); } catch (_) {} }, ms);
    return sw.fetch(req, { signal: ac.signal }).then(function (r) { clearTimeout(t); return r; }, function (e) { clearTimeout(t); throw e; });
  }

  sw.addEventListener('install', function (event) {
    event.waitUntil(
      sw.caches.open(CACHE_NAME).then(function (cache) {
        return Promise.all(ALLOWED_FILES.map(function (f) {
          var key = './' + f;
          return sw.fetch(key, { cache: 'no-cache' }).then(function (resp) {
            if (isCacheable(resp)) return cache.put(key, resp);
            return null;
          }).catch(function () { return null; });
        }));
      }).then(function () {
        return sw.skipWaiting();
      })
    );
  });

  sw.addEventListener('activate', function (event) {
    event.waitUntil(
      sw.caches.keys().then(function (keys) {
        return Promise.all(keys.map(function (key) {
          if (key.indexOf('alloflow-packets-open-shell-') === 0 && key !== CACHE_NAME) {
            return sw.caches.delete(key);
          }
          return null;
        }));
      }).then(function () {
        return sw.clients.claim();
      })
    );
  });

  sw.addEventListener('fetch', function (event) {
    if (!event || !event.request || event.request.method !== 'GET') return;
    var match = fileOf(event.request.url);
    if (!match) return;
    var key = './' + match;
    event.respondWith(
      fetchWithTimeout(event.request, NAV_TIMEOUT_MS).then(function (resp) {
        if (isCacheable(resp)) {
          var copy = resp.clone();
          sw.caches.open(CACHE_NAME).then(function (cache) { cache.put(key, copy); }).catch(function () {});
          return resp;
        }
        return sw.caches.match(key).then(function (cached) { return cached || resp; });
      }).catch(function () {
        return sw.caches.match(key);
      })
    );
  });

  sw.addEventListener('message', function (event) {
    if (event && event.origin && sw.location && event.origin !== sw.location.origin) return;
    if (event && event.data && (event.data.type === 'CLEAR_OPEN_CACHE' || event.data.type === 'CLEAR_ALL_CACHES')) {
      event.waitUntil(sw.caches.delete(CACHE_NAME));
    }
  });
})(self);
