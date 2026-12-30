// Tightly scoped, opt-in offline Service Worker for AlloFlow PAE Learning Lab (Wave G).
// Registered ONLY when a learner or coach explicitly clicks "Save for Offline Home Use" on pae-study.html.
// Strictly allowlists ONLY pae-study.html, pae_audio/manifest.json, and pae_audio/<id>.mp3 entries listed
// in pae_audio/manifest.json. Never caches query strings, POST requests, other pages, or student CSVs.
// Zero external network calls.
(function (sw) {
  'use strict';

  var CACHE_PREFIX = 'alloflow-pae-offline-';
  var CACHE_NAME = 'alloflow-pae-offline-v1';
  var BATCH_SIZE = 6;
  var STATIC_FILES = [
    'pae-study.html',
    'pae_audio/manifest.json',
    'pae_multilingual_audio/manifest.json',
    'pae_prelit_audio/manifest.json'
  ];
  var MP3_FILE_RE = /^[a-z0-9][a-z0-9_-]*\.mp3$/;
  var MP3_REL_RE = /^pae_audio\/[a-z0-9][a-z0-9_-]*\.mp3$/;
  var MULTI_MP3_FILE_RE = /^[a-z]{2}\/[a-z0-9][a-z0-9_-]*\.mp3$/;
  var MULTI_MP3_REL_RE = /^pae_multilingual_audio\/[a-z]{2}\/[a-z0-9][a-z0-9_-]*\.mp3$/;
  var PRELIT_MP3_REL_RE = /^pae_prelit_audio\/[a-z]{2}\/[a-z0-9][a-z0-9_-]*\.mp3$/;
  var LANG_CODE_RE = /^[a-z]{2}$/;

  var allowedMp3Set = null;
  var allowedMultiMp3Set = null;
  var allowedPrelitMp3Set = null;
  var cachingPromise = null;
  var cacheGeneration = 0;

  function baseDir() {
    try {
      return new URL('./', sw.location.href).pathname;
    } catch (_) {
      return '/';
    }
  }

  function relPathOf(urlString) {
    try {
      var u = new URL(urlString, sw.location.href);
      if (u.origin !== sw.location.origin) return '';
      if (u.search) return '';
      var dir = baseDir();
      if (u.pathname.indexOf(dir) !== 0) return '';
      var rel = u.pathname.slice(dir.length);
      if (!rel) return '';
      if (STATIC_FILES.indexOf(rel) < 0 && !MP3_REL_RE.test(rel) && !MULTI_MP3_REL_RE.test(rel) && !PRELIT_MP3_REL_RE.test(rel)) return '';
      if (u.pathname !== new URL('./' + rel, sw.location.href).pathname) return '';
      return rel;
    } catch (_) {
      return '';
    }
  }

  function isSafeSameOriginResponse(resp) {
    if (!resp || !resp.ok) return false;
    if (resp.type && resp.type !== 'basic' && resp.type !== 'default') return false;
    return true;
  }

  function extractAllowedMp3Paths(manifest) {
    if (!manifest || typeof manifest !== 'object' || !manifest.clips || typeof manifest.clips !== 'object') {
      return [];
    }
    var seen = Object.create(null);
    var list = [];
    var keys = Object.keys(manifest.clips);
    for (var i = 0; i < keys.length; i += 1) {
      var key = keys[i];
      var entry = manifest.clips[key];
      var file = (entry && typeof entry.file === 'string') ? entry.file : (key + '.mp3');
      if (!MP3_FILE_RE.test(file)) continue;
      var rel = 'pae_audio/' + file;
      if (!seen[rel]) {
        seen[rel] = true;
        list.push(rel);
      }
    }
    return list;
  }

  function extractAllowedMultilingualMp3Paths(manifest, filterLang) {
    if (!manifest || typeof manifest !== 'object' || !manifest.clips || typeof manifest.clips !== 'object') {
      return [];
    }
    var safeLang = (typeof filterLang === 'string' && LANG_CODE_RE.test(filterLang)) ? filterLang : '';
    var seen = Object.create(null);
    var list = [];
    var keys = Object.keys(manifest.clips);
    for (var i = 0; i < keys.length; i += 1) {
      var key = keys[i];
      var entry = manifest.clips[key];
      var file = (entry && typeof entry.file === 'string') ? entry.file : (key + '.mp3');
      if (!MULTI_MP3_FILE_RE.test(file)) continue;
      if (safeLang && file.indexOf(safeLang + '/') !== 0) continue;
      var rel = 'pae_multilingual_audio/' + file;
      if (!seen[rel]) {
        seen[rel] = true;
        list.push(rel);
      }
    }
    return list;
  }

  function isCacheActive() {
    if (!sw.caches) return Promise.resolve(false);
    if (typeof sw.caches.has === 'function') {
      return sw.caches.has(CACHE_NAME).catch(function () { return false; });
    }
    if (typeof sw.caches.keys === 'function') {
      return sw.caches.keys().then(function (keys) {
        return Array.isArray(keys) && keys.indexOf(CACHE_NAME) >= 0;
      }).catch(function () { return false; });
    }
    return Promise.resolve(false);
  }

  function loadAllowedMp3Set() {
    if (allowedMp3Set) return Promise.resolve(allowedMp3Set);
    return isCacheActive().then(function (active) {
      if (!active) return new Set();
      return sw.caches.open(CACHE_NAME).then(function (cache) {
        return cache.match('./pae_audio/manifest.json');
      }).then(function (resp) {
        if (!resp) return new Set();
        return resp.clone().json().then(function (manifest) {
          var paths = extractAllowedMp3Paths(manifest);
          allowedMp3Set = new Set(paths);
          return allowedMp3Set;
        });
      });
    }).catch(function () {
      return new Set();
    });
  }

  function loadAllowedMultiMp3Set() {
    if (allowedMultiMp3Set) return Promise.resolve(allowedMultiMp3Set);
    return isCacheActive().then(function (active) {
      if (!active) return new Set();
      return sw.caches.open(CACHE_NAME).then(function (cache) {
        return cache.match('./pae_multilingual_audio/manifest.json');
      }).then(function (resp) {
        if (!resp) return new Set();
        return resp.clone().json().then(function (manifest) {
          var paths = extractAllowedMultilingualMp3Paths(manifest, '');
          allowedMultiMp3Set = new Set(paths);
          return allowedMultiMp3Set;
        });
      });
    }).catch(function () {
      return new Set();
    });
  }

  function extractAllowedPrelitMp3Paths(manifest, filterLang) {
    if (!manifest || typeof manifest !== 'object' || !manifest.clips || typeof manifest.clips !== 'object') {
      return [];
    }
    var safeLang = (typeof filterLang === 'string' && LANG_CODE_RE.test(filterLang)) ? filterLang : '';
    var seen = Object.create(null);
    var list = [];
    var keys = Object.keys(manifest.clips);
    for (var i = 0; i < keys.length; i += 1) {
      var key = keys[i];
      var entry = manifest.clips[key];
      var file = (entry && typeof entry.file === 'string') ? entry.file : (key + '.mp3');
      if (!MULTI_MP3_FILE_RE.test(file)) continue;
      if (safeLang && file.indexOf(safeLang + '/') !== 0) continue;
      var rel = 'pae_prelit_audio/' + file;
      if (!seen[rel]) {
        seen[rel] = true;
        list.push(rel);
      }
    }
    return list;
  }

  function loadAllowedPrelitMp3Set() {
    if (allowedPrelitMp3Set) return Promise.resolve(allowedPrelitMp3Set);
    return isCacheActive().then(function (active) {
      if (!active) return new Set();
      return sw.caches.open(CACHE_NAME).then(function (cache) {
        return cache.match('./pae_prelit_audio/manifest.json');
      }).then(function (resp) {
        if (!resp) return new Set();
        return resp.clone().json().then(function (manifest) {
          var paths = extractAllowedPrelitMp3Paths(manifest, '');
          allowedPrelitMp3Set = new Set(paths);
          return allowedPrelitMp3Set;
        });
      });
    }).catch(function () {
      return new Set();
    });
  }

  function isSameOriginMessage(event) {
    if (!event || !sw.location) return false;
    if (event.origin && event.origin !== sw.location.origin) return false;
    if (event.source && event.source.url) {
      try {
        if (new URL(event.source.url, sw.location.href).origin !== sw.location.origin) return false;
      } catch (_) {
        return false;
      }
    }
    return true;
  }

  function replyToClient(event, payload) {
    if (event && event.source && typeof event.source.postMessage === 'function') {
      try {
        event.source.postMessage(payload);
        return Promise.resolve();
      } catch (_) {}
    }
    if (sw.clients && typeof sw.clients.matchAll === 'function') {
      return sw.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (clients) {
        for (var i = 0; i < clients.length; i += 1) {
          var c = clients[i];
          if (!c || typeof c.postMessage !== 'function') continue;
          if (c.url && sw.location) {
            try {
              if (new URL(c.url, sw.location.href).origin !== sw.location.origin) continue;
            } catch (_) {
              continue;
            }
          }
          try { c.postMessage(payload); } catch (_) {}
        }
      }).catch(function () {});
    }
    return Promise.resolve();
  }

  function handleCachePaeOffline(event) {
    if (cachingPromise) return cachingPromise;
    var gen = cacheGeneration;
    var rawHomeLang = (event && event.data && typeof event.data.homeLang === 'string')
      ? event.data.homeLang.trim().toLowerCase()
      : '';
    var homeLang = (LANG_CODE_RE.test(rawHomeLang) && rawHomeLang !== 'en') ? rawHomeLang : '';
    var run = sw.caches.open(CACHE_NAME).then(function (cache) {
      return sw.fetch('./pae_audio/manifest.json', { credentials: 'omit', cache: 'no-cache' }).then(function (manifestResp) {
        if (!isSafeSameOriginResponse(manifestResp)) {
          throw new Error('Could not load audio manifest.');
        }
        var manifestClone = manifestResp.clone();
        return manifestResp.json().then(function (manifest) {
          if (gen !== cacheGeneration) return;
          var mp3Paths = extractAllowedMp3Paths(manifest);
          if (!mp3Paths.length) {
            throw new Error('Audio manifest contains no valid MP3 entries.');
          }
          allowedMp3Set = new Set(mp3Paths);

          // Optionally cache ONLY the active home language's phrasebook + pre-literate gloss clips when requested.
          // Default English stays exact 239/239 (pae-study.html + manifest + 237 pae_audio clips).
          var loadOptionalMulti = homeLang
            ? sw.fetch('./pae_multilingual_audio/manifest.json', { credentials: 'omit', cache: 'no-cache' })
                .then(function (multiResp) {
                  if (!isSafeSameOriginResponse(multiResp)) return { clone: null, paths: [] };
                  var multiClone = multiResp.clone();
                  return multiResp.json().then(function (multiManifest) {
                    var langPaths = extractAllowedMultilingualMp3Paths(multiManifest, homeLang);
                    if (langPaths.length) {
                      allowedMultiMp3Set = new Set(extractAllowedMultilingualMp3Paths(multiManifest, ''));
                    }
                    return { clone: langPaths.length ? multiClone : null, paths: langPaths };
                  });
                })
                .catch(function () { return { clone: null, paths: [] }; })
            : Promise.resolve({ clone: null, paths: [] });

          var loadOptionalPrelit = homeLang
            ? sw.fetch('./pae_prelit_audio/manifest.json', { credentials: 'omit', cache: 'no-cache' })
                .then(function (prelitResp) {
                  if (!isSafeSameOriginResponse(prelitResp)) return { clone: null, paths: [] };
                  var prelitClone = prelitResp.clone();
                  return prelitResp.json().then(function (prelitManifest) {
                    var langPaths = extractAllowedPrelitMp3Paths(prelitManifest, homeLang);
                    if (langPaths.length) {
                      allowedPrelitMp3Set = new Set(extractAllowedPrelitMp3Paths(prelitManifest, ''));
                    }
                    return { clone: langPaths.length ? prelitClone : null, paths: langPaths };
                  });
                })
                .catch(function () { return { clone: null, paths: [] }; })
            : Promise.resolve({ clone: null, paths: [] });

          return Promise.all([loadOptionalMulti, loadOptionalPrelit]).then(function (extras) {
            if (gen !== cacheGeneration) return;
            var multiExtra = extras[0];
            var prelitExtra = extras[1];
            var allMp3Paths = mp3Paths.concat(multiExtra.paths, prelitExtra.paths);
            var total = 2 + (multiExtra.clone ? 1 : 0) + (prelitExtra.clone ? 1 : 0) + allMp3Paths.length;
            var cached = 0;
            replyToClient(event, { type: 'PAE_OFFLINE_PROGRESS', cached: cached, total: total });

            return cache.put('./pae_audio/manifest.json', manifestClone).then(function () {
              if (gen !== cacheGeneration) return;
              cached += 1;
              if (multiExtra.clone) {
                return cache.put('./pae_multilingual_audio/manifest.json', multiExtra.clone).then(function () {
                  if (gen !== cacheGeneration) return;
                  cached += 1;
                });
              }
            }).then(function () {
              if (gen !== cacheGeneration) return;
              if (prelitExtra.clone) {
                return cache.put('./pae_prelit_audio/manifest.json', prelitExtra.clone).then(function () {
                  if (gen !== cacheGeneration) return;
                  cached += 1;
                });
              }
            }).then(function () {
              if (gen !== cacheGeneration) return;
              return sw.fetch('./pae-study.html', { credentials: 'omit', cache: 'no-cache' });
            }).then(function (pageResp) {
              if (gen !== cacheGeneration) return;
              if (!isSafeSameOriginResponse(pageResp)) {
                throw new Error('Could not load PAE Learning Lab page.');
              }
              return cache.put('./pae-study.html', pageResp).then(function () {
                if (gen !== cacheGeneration) return;
                cached += 1;
                replyToClient(event, { type: 'PAE_OFFLINE_PROGRESS', cached: cached, total: total });
              });
            }).then(function () {
              var index = 0;
              function nextBatch() {
                if (gen !== cacheGeneration) return Promise.resolve();
                if (index >= allMp3Paths.length) {
                  return replyToClient(event, { type: 'PAE_OFFLINE_READY', cached: cached, total: total });
                }
                var batch = allMp3Paths.slice(index, index + BATCH_SIZE);
                index += batch.length;
                return Promise.all(batch.map(function (rel) {
                  var key = './' + rel;
                  return cache.match(key).then(function (existing) {
                    if (existing) return;
                    return sw.fetch(key, { credentials: 'omit' }).then(function (resp) {
                      if (gen !== cacheGeneration) return;
                      if (!isSafeSameOriginResponse(resp)) {
                        throw new Error('Could not load ' + rel);
                      }
                      return cache.put(key, resp);
                    });
                  });
                })).then(function () {
                  if (gen !== cacheGeneration) return;
                  cached += batch.length;
                  replyToClient(event, { type: 'PAE_OFFLINE_PROGRESS', cached: cached, total: total });
                  return nextBatch();
                });
              }
              return nextBatch();
            });
          });
        });
      });
    }).catch(function (err) {
      if (gen !== cacheGeneration) return;
      var msg = (err && err.message) ? String(err.message) : 'Offline download failed.';
      return replyToClient(event, { type: 'PAE_OFFLINE_ERROR', message: msg });
    }).then(function () {
      cachingPromise = null;
    });
    cachingPromise = run;
    return run;
  }

  function handleClearPaeOffline(event) {
    cacheGeneration += 1;
    allowedMp3Set = null;
    allowedMultiMp3Set = null;
    allowedPrelitMp3Set = null;
    cachingPromise = null;
    return sw.caches.delete(CACHE_NAME).catch(function () { return false; }).then(function () {
      return replyToClient(event, { type: 'PAE_OFFLINE_CLEARED' });
    });
  }

  function handleCheckPaeOffline(event) {
    return isCacheActive().then(function (active) {
      if (!active) {
        return replyToClient(event, { type: 'PAE_OFFLINE_STATUS', cached: 0, total: 0, ready: false });
      }
      return sw.caches.open(CACHE_NAME).then(function (cache) {
        return Promise.all([
          cache.keys(),
          cache.match('./pae-study.html'),
          cache.match('./pae_audio/manifest.json')
        ]).then(function (results) {
          var keys = Array.isArray(results[0]) ? results[0] : [];
          var hasPage = !!results[1];
          var manifestResp = results[2];
          var cached = keys.length;
          if (!manifestResp) {
            return replyToClient(event, { type: 'PAE_OFFLINE_STATUS', cached: cached, total: 0, ready: false });
          }
          return manifestResp.clone().json().then(function (manifest) {
            var mp3Paths = extractAllowedMp3Paths(manifest);
            allowedMp3Set = new Set(mp3Paths);
            var total = mp3Paths.length > 0 ? 2 + mp3Paths.length : 0;
            var ready = !!(hasPage && total > 0 && cached >= total);
            return replyToClient(event, { type: 'PAE_OFFLINE_STATUS', cached: cached, total: total, ready: ready });
          }).catch(function () {
            return replyToClient(event, { type: 'PAE_OFFLINE_STATUS', cached: cached, total: 0, ready: false });
          });
        });
      });
    }).catch(function () {
      return replyToClient(event, { type: 'PAE_OFFLINE_STATUS', cached: 0, total: 0, ready: false });
    });
  }

  sw.addEventListener('install', function (event) {
    // Opt-in only: do NOT download 10 MB of MP3s during install; wait for CACHE_PAE_OFFLINE message.
    if (event && typeof event.waitUntil === 'function' && typeof sw.skipWaiting === 'function') {
      event.waitUntil(sw.skipWaiting());
    }
  });

  sw.addEventListener('activate', function (event) {
    event.waitUntil(
      sw.caches.keys().then(function (keys) {
        return Promise.all(keys.map(function (key) {
          if (key.indexOf(CACHE_PREFIX) === 0 && key !== CACHE_NAME) {
            return sw.caches.delete(key);
          }
          return null;
        }));
      }).then(function () {
        return sw.clients && typeof sw.clients.claim === 'function' ? sw.clients.claim() : null;
      })
    );
  });

  sw.addEventListener('fetch', function (event) {
    if (!event || !event.request || event.request.method !== 'GET') return;
    var rel = relPathOf(event.request.url);
    if (!rel) return;

    if (STATIC_FILES.indexOf(rel) >= 0) {
      // Network-first with cache fallback for HTML shell and audio manifests
      event.respondWith(
        sw.fetch(event.request).then(function (resp) {
          if (isSafeSameOriginResponse(resp)) {
            var copy = resp.clone();
            isCacheActive().then(function (active) {
              if (!active) return;
              return sw.caches.open(CACHE_NAME).then(function (cache) {
                return cache.put('./' + rel, copy);
              });
            }).catch(function () {});
          }
          return resp;
        }).catch(function () {
          return isCacheActive().then(function (active) {
            if (!active) return undefined;
            return sw.caches.open(CACHE_NAME).then(function (cache) {
              return cache.match('./' + rel);
            });
          });
        })
      );
      return;
    }

    // Cache-first ONLY for immutable allowlisted MP3 entries listed in the cached manifests
    var allowSetPromise = MULTI_MP3_REL_RE.test(rel)
      ? loadAllowedMultiMp3Set()
      : (PRELIT_MP3_REL_RE.test(rel) ? loadAllowedPrelitMp3Set() : loadAllowedMp3Set());
    event.respondWith(
      allowSetPromise.then(function (allowedSet) {
        if (!allowedSet || !allowedSet.has(rel)) {
          return sw.fetch(event.request);
        }
        return isCacheActive().then(function (active) {
          if (!active) return sw.fetch(event.request);
          return sw.caches.open(CACHE_NAME).then(function (cache) {
            return cache.match('./' + rel).then(function (cachedResp) {
              if (cachedResp) return cachedResp;
              return sw.fetch(event.request).then(function (resp) {
                if (isSafeSameOriginResponse(resp)) {
                  cache.put('./' + rel, resp.clone()).catch(function () {});
                }
                return resp;
              });
            });
          });
        });
      })
    );
  });

  sw.addEventListener('message', function (event) {
    if (!isSameOriginMessage(event)) return;
    if (!event.data || typeof event.data !== 'object') return;
    var type = event.data.type;
    if (type === 'CACHE_PAE_OFFLINE') {
      event.waitUntil(handleCachePaeOffline(event));
    } else if (type === 'CLEAR_PAE_OFFLINE') {
      event.waitUntil(handleClearPaeOffline(event));
    } else if (type === 'CHECK_PAE_OFFLINE') {
      event.waitUntil(handleCheckPaeOffline(event));
    }
  });
})(self);
