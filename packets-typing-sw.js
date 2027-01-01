// Tightly scoped, opt-in offline Service Worker for AlloFlow Accessible Typing Practice (packets-typing.html).
// Registered ONLY when a user presses "Save offline" on packets-typing.html.
// Caches only the static local files required for zero-AI standalone typing practice so Chromebooks and iPads
// keep working seamlessly if Wi-Fi drops mid-class. Never caches student data, results, query strings, or external URLs.
(function (sw) {
  'use strict';

  var CACHE_NAME = 'alloflow-packets-typing-shell-v9';
  var NAV_TIMEOUT_MS = 2500;
  var ALLOWED_PATHS = [
    'packets-typing.html',
    'packets-typing.css',
    'packets-guided-reader.css',
    'packets_guided_reader.js',
    'packets-typing.js',
    'packets-offline-client.js',
    'packets-typing-vpat.html',
    'packets-vpat.html',
    'packets-vpat.css',
    'packets-vpat.js',
    'packets_vpat_data.js',
    'packets-fonts.css',
    'packets_at_report.js',
    'packets_family_privacy.js',
    'packets.css',
    'packets-page.js',
    'packets-mark.svg',
    'packets_qr_crypto.js',
    'packets_mailbox_lite_turnin.js',
    'vendor/react.production.min.js',
    'vendor/react-dom.production.min.js',
    'vendor/fonts/Lexend-latin.woff2',
    'vendor/fonts/AtkinsonHyperlegible-latin.woff2',
    'packets_runtime/stem_lab/stem_tool_typingpractice.js'
  ];

  var VANITY_MAP = {
    'typing': 'packets-typing.html',
    'typing-vpat': 'packets-typing-vpat.html',
    'vpat': 'packets-vpat.html'
  };

  function allowedPathOf(urlString) {
    try {
      var u = new URL(urlString, sw.location.href);
      if (u.origin !== sw.location.origin) return '';
      if (u.search && !/^\?via=[a-z0-9-]+$/i.test(u.search)) return '';
      var pathname = u.pathname.replace(/^\/+/, '').replace(/\/+$/, '');
      if (Object.prototype.hasOwnProperty.call(VANITY_MAP, pathname)) return VANITY_MAP[pathname];
      var lastSeg = pathname.split('/').pop() || '';
      var candidate = /^packets-[a-z0-9-]+$/i.test(lastSeg) ? (pathname + '.html') : pathname;
      for (var i = 0; i < ALLOWED_PATHS.length; i++) {
        var rel = ALLOWED_PATHS[i];
        if (candidate === rel || candidate.slice(-(rel.length + 1)) === '/' + rel) return rel;
      }
      return '';
    } catch (_) {
      return '';
    }
  }

  function isSwrAsset(relPath) {
    return relPath.indexOf('vendor/') === 0 || relPath.indexOf('stem_lab/') === 0 || /\.(?:woff2|svg)$/i.test(relPath);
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
        return Promise.all(ALLOWED_PATHS.map(function (p) {
          var key = './' + p;
          return sw.fetch(key, { cache: 'no-cache' }).then(function (resp) {
            if (resp.redirected && /\.html$/.test(p)) return sw.fetch(key.slice(0, -5), { cache: 'no-cache' });
            return resp;
          }).then(function (resp) {
            if (!isCacheable(resp)) throw new Error('Could not save typing resource ' + p);
            return cache.put(key, resp);
          });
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
          if (key.indexOf('alloflow-packets-typing-shell-') === 0 && key !== CACHE_NAME) {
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
    var match = allowedPathOf(event.request.url);
    if (!match) return;
    var key = './' + match;
    if (isSwrAsset(match)) {
      event.respondWith(
        sw.caches.open(CACHE_NAME).then(function (cache) {
          return cache.match(key).then(function (cached) {
            var net = sw.fetch(event.request).then(function (resp) {
              if (isCacheable(resp)) cache.put(key, resp.clone()).catch(function () {});
              return resp;
            }).catch(function () { return null; });
            if (cached) { event.waitUntil(net); return cached; }
            return net.then(function (resp) { return resp || sw.caches.match(key); });
          });
        })
      );
      return;
    }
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
    if (event && event.data && (event.data.type === 'CLEAR_TYPING_CACHE' || event.data.type === 'CLEAR_ALL_CACHES')) {
      event.waitUntil(sw.caches.delete(CACHE_NAME));
    }
  });
})(self);
