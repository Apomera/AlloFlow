// Tightly scoped, opt-in offline home Service Worker for AlloPedia K–3 (2026-12-28).
// Registered ONLY when the user explicitly clicks "Save Offline" in allopedia-k3.html.
// Never auto-registered on page load. Caches ONLY:
//   - ./allopedia-k3.html
//   - ./allopedia_audio/manifest.json
//   - ./allopedia_audio/<articleId>-<lang>.mp3 verified against manifest.json (en|es|fr|pt|ar|so)
// Never caches query strings, non-GET requests, external URLs, or any student/user data.
(function (sw) {
  'use strict';

  var CACHE_PREFIX = 'alloflow-allopedia-offline-';
  var CACHE_NAME = 'alloflow-allopedia-offline-v1';
  var STUDIO_LANGS = ['en', 'es', 'fr', 'pt', 'ar', 'so'];
  var SUPPORTED_LANGS = ['en', 'es', 'fr', 'pt', 'ar', 'so'];
  var BATCH_SIZE = 6;
  var MP3_RE = /^allopedia_audio\/(?:cat-(animals|maine|science|earth-space|biographies|communities|health)-(en|es|fr|pt|ar|so)|([a-z0-9-]+)-(en|es|fr|pt|ar|so)(?:-(title|t[1-4]|g[0-2]|act))?)\.mp3$/;
  var PACK_INDEX_REL = 'allopedia_audio/packs/index.json';
  var PACK_RE = /^allopedia_audio\/packs\/(en|es|fr|pt|ar|so)-(animals|maine|science|earth-space|biographies|communities|health)\.mp3pack$/;
  var VALID_CATS = ['animals', 'maine', 'science', 'earth-space', 'biographies', 'communities', 'health'];
  var ID_RE = /^[a-z0-9-]+$/;

  var allowedMp3Set = null;
  var allowedMp3ByLang = null;
  var packIndexCache = null;

  function own(obj, key) {
    return !!obj && Object.prototype.hasOwnProperty.call(obj, key);
  }

  function safeParseJson(raw) {
    return JSON.parse(raw, function (key, value) {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') return undefined;
      return value;
    });
  }

  function basePathOf() {
    return new URL('./', sw.location.href).pathname;
  }

  function relPathOf(urlString) {
    try {
      var u = new URL(urlString, sw.location.href);
      if (u.origin !== sw.location.origin) return '';
      if (u.search) return '';
      var basePath = basePathOf();
      if (u.pathname.indexOf(basePath) !== 0) return '';
      var rel = u.pathname.slice(basePath.length);
      if (!rel || rel.indexOf('..') >= 0) return '';
      if (u.pathname !== new URL('./' + rel, sw.location.href).pathname) return '';
      if (rel === 'allopedia-k3.html' || rel === 'allopedia_audio/manifest.json' || rel === PACK_INDEX_REL) return rel;
      if (MP3_RE.test(rel) || PACK_RE.test(rel)) return rel;
      return '';
    } catch (_) {
      return '';
    }
  }

  function isValidSameOriginResponse(resp) {
    if (!resp || !resp.ok) return false;
    if (typeof resp.status === 'number' && resp.status !== 200) return false;
    if (resp.type && resp.type !== 'basic' && resp.type !== 'default') return false;
    return true;
  }

  function parseManifestAllowlist(manifest) {
    if (!manifest || typeof manifest !== 'object' || !Array.isArray(manifest.articleIds)) {
      throw new Error('Invalid AlloPedia audio manifest');
    }
    var clips = manifest.clips && typeof manifest.clips === 'object' ? manifest.clips : null;
    var byLang = Object.create(null);
    for (var i = 0; i < STUDIO_LANGS.length; i++) {
      byLang[STUDIO_LANGS[i]] = [];
    }
    var set = new Set();
    var validArticleIds = new Set();
    for (var a = 0; a < manifest.articleIds.length; a++) {
      var id = manifest.articleIds[a];
      if (typeof id === 'string' && ID_RE.test(id)) validArticleIds.add(id);
    }
    if (clips) {
      var clipKeys = Object.keys(clips);
      for (var k = 0; k < clipKeys.length; k++) {
        var entry = clips[clipKeys[k]];
        if (!entry || typeof entry !== 'object') continue;
        var eId = entry.articleId;
        var eCat = entry.category;
        var eLang = entry.lang;
        var eFile = entry.file;
        if (typeof eLang !== 'string' || STUDIO_LANGS.indexOf(eLang) < 0) continue;
        if (typeof eFile !== 'string') continue;
        var relPath = 'allopedia_audio/' + eFile;
        var mFile = MP3_RE.exec(relPath);
        if (!mFile) continue;
        if (mFile[1]) {
          // Category clip: cat-<category>-<lang>.mp3
          if (typeof eCat !== 'string' || VALID_CATS.indexOf(eCat) < 0 || mFile[1] !== eCat || mFile[2] !== eLang) continue;
        } else {
          // Article clip: <articleId>-<lang>(-<section>)?.mp3
          if (typeof eId !== 'string' || !validArticleIds.has(eId) || mFile[3] !== eId || mFile[4] !== eLang) continue;
        }
        if (!set.has(relPath)) {
          set.add(relPath);
          byLang[eLang].push(relPath);
        }
      }
    } else {
      for (var ai = 0; ai < manifest.articleIds.length; ai++) {
        var artId = manifest.articleIds[ai];
        if (typeof artId !== 'string' || !ID_RE.test(artId)) continue;
        for (var l = 0; l < STUDIO_LANGS.length; l++) {
          var code = STUDIO_LANGS[l];
          var rel = 'allopedia_audio/' + artId + '-' + code + '.mp3';
          if (!set.has(rel)) {
            set.add(rel);
            byLang[code].push(rel);
          }
        }
      }
    }
    allowedMp3Set = set;
    allowedMp3ByLang = byLang;
    return { set: set, byLang: byLang };
  }

  function loadManifestFromNetworkAndCache(cache) {
    return sw.fetch('./allopedia_audio/manifest.json').then(function (resp) {
      if (!isValidSameOriginResponse(resp)) {
        throw new Error('Failed to load audio manifest');
      }
      var copy = resp.clone();
      return resp.text().then(function (raw) {
        var parsed = safeParseJson(raw);
        var lists = parseManifestAllowlist(parsed);
        return cache.put('./allopedia_audio/manifest.json', copy).then(function () {
          return lists;
        });
      });
    });
  }

  function ensureManifestAllowlist(cache) {
    if (allowedMp3Set && allowedMp3ByLang) {
      return Promise.resolve({ set: allowedMp3Set, byLang: allowedMp3ByLang });
    }
    return cache.match('./allopedia_audio/manifest.json').then(function (cached) {
      if (!cached) return null;
      return cached.clone().text().then(function (raw) {
        return parseManifestAllowlist(safeParseJson(raw));
      });
    }).catch(function () {
      return null;
    });
  }

  function postToClient(event, payload) {
    try {
      if (event && event.ports && event.ports[0] && typeof event.ports[0].postMessage === 'function') {
        event.ports[0].postMessage(payload);
      }
    } catch (_) {}
    try {
      if (event && event.source && typeof event.source.postMessage === 'function') {
        event.source.postMessage(payload);
        return Promise.resolve();
      }
    } catch (_) {}
    if (sw.clients && typeof sw.clients.matchAll === 'function') {
      return sw.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
        for (var i = 0; i < list.length; i++) {
          try {
            if (list[i] && typeof list[i].postMessage === 'function') list[i].postMessage(payload);
          } catch (_) {}
        }
      }).catch(function () {});
    }
    return Promise.resolve();
  }

  function ensurePackIndex(cache) {
    if (packIndexCache) return Promise.resolve(packIndexCache);
    return cache.match('./' + PACK_INDEX_REL).then(function (cached) {
      if (!cached) return null;
      return cached.clone().text().then(function (raw) {
        var parsed = safeParseJson(raw);
        if (parsed && parsed.format === 'alloflow-allopedia-mp3pack/1' && parsed.packs && parsed.clips) {
          packIndexCache = parsed;
          return parsed;
        }
        return null;
      });
    }).catch(function () { return null; });
  }

  function tryLoadPackIndexFromNetwork(cache) {
    return sw.fetch('./' + PACK_INDEX_REL).then(function (resp) {
      if (!isValidSameOriginResponse(resp)) return null;
      var copy = resp.clone();
      return resp.text().then(function (raw) {
        var parsed = safeParseJson(raw);
        if (!parsed || parsed.format !== 'alloflow-allopedia-mp3pack/1' || !parsed.packs || !parsed.clips) return null;
        packIndexCache = parsed;
        return cache.put('./' + PACK_INDEX_REL, copy).then(function () { return parsed; });
      });
    }).catch(function () { return null; });
  }

  function matchClipFromPacks(cache, relMp3) {
    var fileName = relMp3.replace(/^allopedia_audio\//, '');
    return ensurePackIndex(cache).then(function (idx) {
      if (!idx || !idx.clips || !own(idx.clips, fileName)) return null;
      var tuple = idx.clips[fileName];
      if (!Array.isArray(tuple) || tuple.length !== 3) return null;
      var packId = tuple[0], offset = Number(tuple[1]), length = Number(tuple[2]);
      var pm = idx.packs && own(idx.packs, packId) ? idx.packs[packId] : null;
      if (!pm || !pm.file || !(length > 0) || offset < 0) return null;
      var packRel = 'allopedia_audio/packs/' + pm.file;
      if (!PACK_RE.test(packRel)) return null;
      return cache.match('./' + packRel).then(function (packResp) {
        if (!packResp || typeof packResp.arrayBuffer !== 'function') return null;
        return packResp.arrayBuffer().then(function (ab) {
          if (!ab || offset + length > ab.byteLength) return null;
          var slice = ab.slice(offset, offset + length);
          if (typeof sw.Response === 'function') {
            return new sw.Response(slice, {
              status: 200,
              headers: { 'Content-Type': 'audio/mpeg', 'Content-Length': String(length) }
            });
          }
          return null;
        });
      });
    }).catch(function () { return null; });
  }

  function inspectOfflineCache() {
    var empty = { cachedCount: 0, cachedLanguages: [], hasHtml: false, audioByLang: {} };
    if (!sw.caches || typeof sw.caches.open !== 'function') return Promise.resolve(empty);
    var checkExists = typeof sw.caches.has === 'function'
      ? sw.caches.has(CACHE_NAME)
      : Promise.resolve(true);
    return checkExists.then(function (exists) {
      if (!exists) return empty;
      return sw.caches.open(CACHE_NAME).then(function (cache) {
        return Promise.all([cache.keys(), ensurePackIndex(cache)]);
      }).then(function (pair) {
        var list = Array.isArray(pair[0]) ? pair[0] : [];
        var packIdx = pair[1];
        var hasHtml = false;
        var audioByLang = Object.create(null);
        for (var i = 0; i < list.length; i++) {
          var reqUrl = list[i] && list[i].url ? list[i].url : String(list[i] || '');
          var rel = relPathOf(reqUrl);
          if (!rel) continue;
          if (rel === 'allopedia-k3.html') {
            hasHtml = true;
            continue;
          }
          var m = MP3_RE.exec(rel);
          if (m) {
            var code = m[2] || m[4];
            audioByLang[code] = (audioByLang[code] || 0) + 1;
            continue;
          }
          var pm = PACK_RE.exec(rel);
          if (pm && packIdx && packIdx.packs) {
            var pid = pm[1] + '-' + pm[2];
            var pmeta = own(packIdx.packs, pid) ? packIdx.packs[pid] : null;
            if (pmeta && pmeta.clips > 0) {
              audioByLang[pm[1]] = (audioByLang[pm[1]] || 0) + pmeta.clips;
            }
          }
        }
        var cachedLanguages = STUDIO_LANGS.filter(function (code) {
          return (audioByLang[code] || 0) > 0;
        });
        var plainAudioByLang = {};
        for (var j = 0; j < cachedLanguages.length; j++) {
          plainAudioByLang[cachedLanguages[j]] = audioByLang[cachedLanguages[j]];
        }
        return {
          cachedCount: list.length,
          cachedLanguages: cachedLanguages,
          hasHtml: hasHtml,
          audioByLang: plainAudioByLang
        };
      });
    }).catch(function () {
      return empty;
    });
  }

  function cacheSingleUrl(cache, relUrl) {
    return cache.match(relUrl).then(function (existing) {
      if (existing) return true;
      return sw.fetch(relUrl).then(function (resp) {
        if (!isValidSameOriginResponse(resp)) return false;
        return cache.put(relUrl, resp.clone()).then(function () { return true; });
      });
    }).catch(function () {
      return false;
    });
  }

  function cacheLanguage(event, lang) {
    if (SUPPORTED_LANGS.indexOf(lang) < 0) {
      return postToClient(event, {
        type: 'ALLOPEDIA_OFFLINE_ERROR',
        lang: String(lang || ''),
        error: 'Unsupported language'
      });
    }

    return sw.caches.open(CACHE_NAME).then(function (cache) {
      // Always refresh allopedia-k3.html when user explicitly opts in
      return sw.fetch('./allopedia-k3.html').then(function (htmlResp) {
        if (!isValidSameOriginResponse(htmlResp)) {
          throw new Error('Could not fetch allopedia-k3.html');
        }
        return cache.put('./allopedia-k3.html', htmlResp.clone());
      }).then(function () {
        return Promise.all([loadManifestFromNetworkAndCache(cache), tryLoadPackIndexFromNetwork(cache)]).then(function (pair) {
          var lists = pair[0];
          var packIdx = pair[1];
          var langPacks = [];
          if (packIdx && packIdx.packs) {
            for (var ci = 0; ci < VALID_CATS.length; ci++) {
              var pid = lang + '-' + VALID_CATS[ci];
              var pmeta = own(packIdx.packs, pid) ? packIdx.packs[pid] : null;
              if (pmeta && pmeta.file && PACK_RE.test('allopedia_audio/packs/' + pmeta.file)) {
                langPacks.push({ rel: 'allopedia_audio/packs/' + pmeta.file, clips: pmeta.clips || 0 });
              }
            }
          }
          if (langPacks.length === VALID_CATS.length) {
            var totalClips = langPacks.reduce(function (s, p) { return s + p.clips; }, 0);
            var pTotal = 3 + langPacks.length;
            var pCached = 3;
            var pAudio = 0;
            var pFailed = 0;
            return postToClient(event, {
              type: 'ALLOPEDIA_OFFLINE_PROGRESS',
              cached: pCached,
              total: pTotal,
              lang: lang,
              audioCount: pAudio,
              audioTotal: totalClips,
              packed: true
            }).then(function () {
              var pi = 0;
              function nextPack() {
                if (pi >= langPacks.length) return Promise.resolve();
                var pk = langPacks[pi++];
                return cacheSingleUrl(cache, './' + pk.rel).then(function (ok) {
                  if (ok) { pCached += 1; pAudio += pk.clips; }
                  else { pFailed += 1; }
                  return postToClient(event, {
                    type: 'ALLOPEDIA_OFFLINE_PROGRESS',
                    cached: pCached,
                    total: pTotal,
                    lang: lang,
                    audioCount: pAudio,
                    audioTotal: totalClips,
                    packed: true
                  });
                }).then(nextPack);
              }
              return nextPack();
            }).then(function () {
              return inspectOfflineCache().then(function (status) {
                if (pFailed > 0) {
                  return postToClient(event, {
                    type: 'ALLOPEDIA_OFFLINE_ERROR',
                    cached: pCached,
                    total: pTotal,
                    lang: lang,
                    audioCount: pAudio,
                    audioTotal: totalClips,
                    failedCount: pFailed,
                    cachedCount: status.cachedCount,
                    cachedLanguages: status.cachedLanguages,
                    hasHtml: status.hasHtml,
                    error: 'Some audio packs could not be saved.'
                  });
                }
                return postToClient(event, {
                  type: 'ALLOPEDIA_OFFLINE_READY',
                  cached: pCached,
                  total: pTotal,
                  lang: lang,
                  audioCount: pAudio,
                  audioTotal: totalClips,
                  cachedCount: status.cachedCount,
                  cachedLanguages: status.cachedLanguages,
                  hasHtml: status.hasHtml,
                  audioByLang: status.audioByLang,
                  packed: true
                });
              });
            });
          }

          var relFiles = (lists.byLang[lang] || []).slice();
          var total = 2 + relFiles.length;
          var cached = 2;
          var audioCount = 0;
          var failedCount = 0;

          return postToClient(event, {
            type: 'ALLOPEDIA_OFFLINE_PROGRESS',
            cached: cached,
            total: total,
            lang: lang,
            audioCount: audioCount,
            audioTotal: relFiles.length
          }).then(function () {
            var index = 0;
            function nextBatch() {
              if (index >= relFiles.length) return Promise.resolve();
              var slice = relFiles.slice(index, index + BATCH_SIZE);
              index += slice.length;
              return Promise.all(slice.map(function (rel) {
                return cacheSingleUrl(cache, './' + rel);
              })).then(function (results) {
                for (var r = 0; r < results.length; r++) {
                  if (results[r]) {
                    cached += 1;
                    audioCount += 1;
                  } else {
                    failedCount += 1;
                  }
                }
                return postToClient(event, {
                  type: 'ALLOPEDIA_OFFLINE_PROGRESS',
                  cached: cached,
                  total: total,
                  lang: lang,
                  audioCount: audioCount,
                  audioTotal: relFiles.length
                });
              }).then(nextBatch);
            }
            return nextBatch();
          }).then(function () {
            return inspectOfflineCache().then(function (status) {
              if (failedCount > 0) {
                return postToClient(event, {
                  type: 'ALLOPEDIA_OFFLINE_ERROR',
                  cached: cached,
                  total: total,
                  lang: lang,
                  audioCount: audioCount,
                  audioTotal: relFiles.length,
                  failedCount: failedCount,
                  cachedCount: status.cachedCount,
                  cachedLanguages: status.cachedLanguages,
                  hasHtml: status.hasHtml,
                  error: 'Some audio files could not be saved.'
                });
              }
              return postToClient(event, {
                type: 'ALLOPEDIA_OFFLINE_READY',
                cached: cached,
                total: total,
                lang: lang,
                audioCount: audioCount,
                audioTotal: relFiles.length,
                cachedCount: status.cachedCount,
                cachedLanguages: status.cachedLanguages,
                hasHtml: status.hasHtml,
                audioByLang: status.audioByLang
              });
            });
          });
        });
      });
    }).catch(function () {
      return postToClient(event, {
        type: 'ALLOPEDIA_OFFLINE_ERROR',
        lang: lang,
        error: 'Could not save offline copy.'
      });
    });
  }

  function clearOfflineCache(event) {
    allowedMp3Set = null;
    allowedMp3ByLang = null;
    packIndexCache = null;
    return sw.caches.keys().then(function (keys) {
      var targets = keys.filter(function (k) {
        return k === CACHE_NAME || k.indexOf(CACHE_PREFIX) === 0;
      });
      if (targets.indexOf(CACHE_NAME) < 0) targets.push(CACHE_NAME);
      return Promise.all(targets.map(function (k) {
        return sw.caches.delete(k).catch(function () { return false; });
      }));
    }).catch(function () {
      return sw.caches.delete(CACHE_NAME).catch(function () { return false; });
    }).then(function () {
      return postToClient(event, {
        type: 'ALLOPEDIA_OFFLINE_CLEARED',
        cachedCount: 0,
        cachedLanguages: [],
        hasHtml: false,
        audioByLang: {}
      });
    });
  }

  sw.addEventListener('install', function (event) {
    event.waitUntil(sw.skipWaiting());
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
        return sw.clients.claim();
      })
    );
  });

  sw.addEventListener('fetch', function (event) {
    if (!event || !event.request || event.request.method !== 'GET') return;
    var rel = relPathOf(event.request.url);
    if (!rel) return;

    if (MP3_RE.test(rel)) {
      // Cache-first for immutable manifest-verified studio MP3s (loose or sliced from cached .mp3pack)
      event.respondWith(
        sw.caches.open(CACHE_NAME).then(function (cache) {
          return cache.match('./' + rel).then(function (cached) {
            if (cached) return cached;
            return matchClipFromPacks(cache, rel).then(function (packedResp) {
              if (packedResp) return packedResp;
              return sw.fetch(event.request).then(function (resp) {
                if (isValidSameOriginResponse(resp)) {
                  var copy = resp.clone();
                  ensureManifestAllowlist(cache).then(function (lists) {
                    if (lists && lists.set && lists.set.has(rel)) {
                      return cache.put('./' + rel, copy);
                    }
                    return null;
                  }).catch(function () {});
                }
                return resp;
              });
            });
          });
        })
      );
      return;
    }

    // Network-first with cache fallback for allopedia-k3.html and allopedia_audio/manifest.json
    event.respondWith(
      sw.fetch(event.request).then(function (resp) {
        if (isValidSameOriginResponse(resp)) {
          var copy = resp.clone();
          sw.caches.open(CACHE_NAME).then(function (cache) {
            return cache.put('./' + rel, copy);
          }).catch(function () {});
        }
        return resp;
      }).catch(function () {
        return sw.caches.open(CACHE_NAME).then(function (cache) {
          return cache.match('./' + rel);
        });
      })
    );
  });

  sw.addEventListener('message', function (event) {
    if (!event || !event.data || typeof event.data !== 'object') return;
    if (event.origin && sw.location && event.origin !== sw.location.origin) return;
    if (event.source && event.source.url && sw.location) {
      try {
        if (new URL(event.source.url).origin !== sw.location.origin) return;
      } catch (_) {
        return;
      }
    }
    var type = event.data.type;
    if (type === 'CACHE_ALLOPEDIA_LANG') {
      event.waitUntil(cacheLanguage(event, String(event.data.lang || '')));
    } else if (type === 'CLEAR_ALLOPEDIA_OFFLINE') {
      event.waitUntil(clearOfflineCache(event));
    } else if (type === 'CHECK_ALLOPEDIA_OFFLINE') {
      event.waitUntil(
        inspectOfflineCache().then(function (status) {
          return postToClient(event, {
            type: 'ALLOPEDIA_OFFLINE_STATUS',
            cachedCount: status.cachedCount,
            cachedLanguages: status.cachedLanguages,
            hasHtml: status.hasHtml,
            audioByLang: status.audioByLang
          });
        })
      );
    }
  });
})(self);
