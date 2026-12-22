// Tightly scoped, opt-in offline launcher Service Worker for AlloFlow Packets Open page (2026-12-12).
// Registered ONLY when a user presses "Save this launcher for offline use" on packets-open.html.
// Caches ONLY the 8 static shell files of packets-open.html so downloaded student .html packets can still
// be opened on an iPad, phone, or Chromebook after Wi-Fi drops. Never caches student files, results,
// query strings, or any other page. Zero external network calls.
(function (sw) {
  'use strict';

  var CACHE_NAME = 'alloflow-packets-open-shell-v2';
  // Intentionally omits packets_mailbox_lite_turnin.js (network-only live turn-in; offline launcher guards cleanly when absent).
  var ALLOWED_FILES = [
    'packets-open.html',
    'packets-open.js',
    'packets-page.js',
    'packets.css',
    'packets-open.css',
    'packets-mark.svg',
    'packets_verify_core.js',
    'packets_handoff.js'
  ];

  function fileOf(urlString) {
    try {
      var u = new URL(urlString, sw.location.href);
      if (u.origin !== sw.location.origin) return '';
      if (u.search) return '';
      var parts = u.pathname.split('/');
      var base = parts[parts.length - 1] || '';
      return ALLOWED_FILES.indexOf(base) >= 0 ? base : '';
    } catch (_) {
      return '';
    }
  }

  sw.addEventListener('install', function (event) {
    event.waitUntil(
      sw.caches.open(CACHE_NAME).then(function (cache) {
        return cache.addAll(ALLOWED_FILES.map(function (f) { return './' + f; }));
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
    event.respondWith(
      sw.fetch(event.request).then(function (resp) {
        if (resp && resp.ok && resp.type === 'basic') {
          var copy = resp.clone();
          sw.caches.open(CACHE_NAME).then(function (cache) { cache.put('./' + match, copy); }).catch(function () {});
        }
        return resp;
      }).catch(function () {
        return sw.caches.match('./' + match);
      })
    );
  });

  sw.addEventListener('message', function (event) {
    if (event && event.origin && sw.location && event.origin !== sw.location.origin) return;
    if (event && event.data && event.data.type === 'CLEAR_OPEN_CACHE') {
      event.waitUntil(sw.caches.delete(CACHE_NAME));
    }
  });
})(self);
