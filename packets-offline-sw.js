// Unified, opt-in modular offline Service Worker for AlloFlow Packets (2026-12-28).
// Eliminates root-scope SW clobbering between Accessible Typing Practice, 10-Lab NGSS STEM Suite,
// and Open a Practice File. Registered ONLY when a user explicitly clicks "Save offline".
// Never caches student data, results, sensitive query strings, or external hosts.
(function (sw) {
  'use strict';

  var CACHE_PREFIX = 'alloflow-packets-offline-';
  var CACHE_NAME = CACHE_PREFIX + 'v8';
  var NAV_TIMEOUT_MS = 2500;

  var CORE_ASSETS = [
    'packets.css',
    'packets-page.js',
    'packets-mark.svg',
    'packets-fonts.css',
    'packets-offline-client.js',
    'vendor/fonts/Lexend-latin.woff2',
    'vendor/fonts/AtkinsonHyperlegible-latin.woff2'
  ];

  var OPEN_ASSETS = [
    'packets-open.html',
    'packets-open.css',
    'packets-open.js',
    'packets-page.js',
    'packets.css',
    'packets-mark.svg',
    'packets_studio_helpers.js',
    'packets_verify_core.js',
    'packets_handoff.js',
    'packets_mailbox_lite_turnin.js'
  ];

  var TYPING_ASSETS = CORE_ASSETS.concat([
    'packets-typing.html',
    'packets-typing.css',
    'packets-guided-reader.css',
    'packets_guided_reader.js',
    'packets-typing.js',
    'packets-typing-vpat.html',
    'packets-vpat.html',
    'packets-vpat.css',
    'packets-vpat.js',
    'packets_vpat_data.js',
    'packets_at_report.js',
    'packets_family_privacy.js',
    'packets_qr_crypto.js',
    'packets_mailbox_lite_turnin.js',
    'vendor/react.production.min.js',
    'vendor/react-dom.production.min.js',
    'packets_runtime/stem_lab/stem_tool_typingpractice.js'
  ]);

  var STEM_HOST_BASE = CORE_ASSETS.concat([
    'packets-stem-host.css',
    'packets-stem-host.js',
    'packets-stem-utils.css',
    'packets_qr_crypto.js',
    'packets_mailbox_lite_turnin.js',
    'vendor/react.production.min.js',
    'vendor/react-dom.production.min.js'
  ]);

  var STEM_SUITE_ASSETS = STEM_HOST_BASE.concat([
    'packets-literacy.html',
    'packets-literacy.css',
    'packets-literacy.js',
    'packets-math.html',
    'packets-math.css',
    'packets-math.js',
    'packets-stem-suite.html',
    'packets-stem-suite.css',
    'packets-stem-suite.js',
    'packets-desk-cards.html',
    'packets-desk-cards.css',
    'packets-desk-cards.js',
    'packets-projector.html',
    'packets-projector.css',
    'packets-projector.js',
    'packets-pilot-kit.html',
    'packets-pilot-kit.css',
    'packets-pilot-kit.js',
    'packets-vpat.html',
    'packets-vpat.css',
    'packets-vpat.js',
    'packets_vpat_data.js',
    'packets_at_report.js',
    'packets_family_privacy.js',
    'packets_zip.js',
    'packets_runtime/stem_lab/stem_graph_access.js'
  ]);

  var STEM_TOOL_PACKS = {
    graphCalc: ['packets-graphcalc.html', 'packets_runtime/stem_lab/stem_tool_graphcalc.js', 'packets_runtime/stem_lab/stem_graph_access.js'],
    algebraCAS: ['packets-algebra.html', 'packets_runtime/stem_lab/stem_tool_algebracas.js', 'packets_runtime/stem_lab/stem_graph_access.js'],
    statsLab: ['packets-stats.html', 'packets_runtime/stem_lab/stem_tool_statslab.js', 'packets_runtime/stem_lab/stem_graph_access.js'],
    calculus: ['packets-calculus.html', 'packets_runtime/stem_lab/stem_tool_calculus.js', 'packets_runtime/stem_lab/stem_graph_access.js'],
    opticsLab: ['packets-optics.html', 'packets_runtime/stem_lab/stem_tool_optics.js', 'packets_runtime/stem_lab/stem_graph_access.js'],
    magnetism: ['packets-magnetism.html', 'packets_runtime/stem_lab/stem_tool_magnetism.js'],
    chemBalance: ['packets-chemistry.html', 'packets_runtime/stem_lab/stem_tool_chembalance.js'],
    punnett: ['packets-genetics.html', 'packets_runtime/stem_lab/stem_tool_punnett.js'],
    dnaLab: ['packets-dna.html', 'packets_runtime/stem_lab/stem_tool_dna.js', 'packets_runtime/stem_lab/stem_graph_access.js'],
    physics: ['packets-physics.html', 'packets_runtime/stem_lab/stem_tool_physics.js', 'packets_runtime/stem_lab/stem_graph_access.js']
  };

  var STEM_TOOL_ALIASES = {
    graphcalc: 'graphCalc',
    algebracas: 'algebraCAS',
    algebra: 'algebraCAS',
    statslab: 'statsLab',
    stats: 'statsLab',
    calculus: 'calculus',
    opticslab: 'opticsLab',
    optics: 'opticsLab',
    magnetism: 'magnetism',
    chembalance: 'chemBalance',
    chemistry: 'chemBalance',
    punnett: 'punnett',
    genetics: 'punnett',
    dnalab: 'dnaLab',
    dna: 'dnaLab',
    physics: 'physics'
  };

  var VANITY_TO_HTML = {
    'literacy': 'packets-literacy.html',
    'reading': 'packets-literacy.html',
    'math': 'packets-math.html',
    'typing': 'packets-typing.html',
    'typing-vpat': 'packets-typing-vpat.html',
    'vpat': 'packets-vpat.html',
    'desk-cards': 'packets-desk-cards.html',
    'graphcalc': 'packets-graphcalc.html',
    'algebra': 'packets-algebra.html',
    'stats': 'packets-stats.html',
    'optics': 'packets-optics.html',
    'magnetism': 'packets-magnetism.html',
    'physics': 'packets-physics.html',
    'chemistry': 'packets-chemistry.html',
    'genetics': 'packets-genetics.html',
    'dna': 'packets-dna.html',
    'calculus': 'packets-calculus.html',
    'stem-suite': 'packets-stem-suite.html',
    'pilot': 'packets-pilot-kit.html',
    'projector': 'packets-projector.html'
  };

  function dedupe(list) {
    var seen = Object.create(null);
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      if (item && !seen[item]) {
        seen[item] = true;
        out.push(item);
      }
    }
    return out;
  }

  var ALL_STEM_TOOL_FILES = [];
  Object.keys(STEM_TOOL_PACKS).forEach(function (k) {
    ALL_STEM_TOOL_FILES = ALL_STEM_TOOL_FILES.concat(STEM_TOOL_PACKS[k]);
  });

  var ALLOWED_PATHS = dedupe(OPEN_ASSETS.concat(TYPING_ASSETS, STEM_SUITE_ASSETS, ALL_STEM_TOOL_FILES));
  var ALLOWED_SET = Object.create(null);
  ALLOWED_PATHS.forEach(function (p) { ALLOWED_SET[p] = true; });

  function isSafeQuery(search) {
    if (!search) return true;
    return /^\?via=[a-z0-9-]+$/i.test(search);
  }

  function allowedPathOf(urlString) {
    try {
      var u = new URL(urlString, sw.location.href);
      if (u.origin !== sw.location.origin) return '';
      if (!isSafeQuery(u.search)) return '';
      var pathname = u.pathname.replace(/^\/+/, '').replace(/\/+$/, '');
      if (!pathname) return '';
      if (Object.prototype.hasOwnProperty.call(VANITY_TO_HTML, pathname)) {
        var mapped = VANITY_TO_HTML[pathname];
        return ALLOWED_SET[mapped] ? mapped : '';
      }
      var lastSeg = pathname.split('/').pop() || '';
      if (Object.prototype.hasOwnProperty.call(VANITY_TO_HTML, lastSeg) && pathname === lastSeg) {
        var mappedSeg = VANITY_TO_HTML[lastSeg];
        return ALLOWED_SET[mappedSeg] ? mappedSeg : '';
      }
      // Cloudflare Pages clean URL normalization (/packets-graphcalc -> packets-graphcalc.html)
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
    return relPath.indexOf('vendor/') === 0 ||
      relPath.indexOf('packets_runtime/stem_lab/') === 0 ||
      /\.woff2$/i.test(relPath) ||
      /\.svg$/i.test(relPath);
  }

  function packAssets(packName) {
    var raw = String(packName || '').trim();
    if (!raw) return [];
    var low = raw.toLowerCase();
    if (low === 'open') return OPEN_ASSETS.slice();
    if (low === 'typing') return TYPING_ASSETS.slice();
    if (low === 'stem-all' || low === 'stem') return dedupe(STEM_SUITE_ASSETS.concat(ALL_STEM_TOOL_FILES));
    if (low === 'stem-core' || low === 'stem-suite') return STEM_SUITE_ASSETS.slice();
    if (low.indexOf('stem:') === 0) {
      var idPart = raw.slice(5).trim();
      var canonical = Object.prototype.hasOwnProperty.call(STEM_TOOL_PACKS, idPart)
        ? idPart
        : STEM_TOOL_ALIASES[idPart.toLowerCase()];
      if (canonical && STEM_TOOL_PACKS[canonical]) {
        return dedupe(STEM_HOST_BASE.concat(STEM_TOOL_PACKS[canonical]));
      }
      return STEM_HOST_BASE.slice();
    }
    return [];
  }

  function fetchWithTimeout(req, timeoutMs) {
    if (typeof AbortController !== 'function') return sw.fetch(req);
    var controller = new AbortController();
    var timer = setTimeout(function () { try { controller.abort(); } catch (_) {} }, timeoutMs);
    return sw.fetch(req, { signal: controller.signal }).then(function (resp) {
      clearTimeout(timer);
      return resp;
    }, function (err) {
      clearTimeout(timer);
      throw err;
    });
  }

  function isCacheableResponse(resp) {
    return !!(resp && resp.ok && !resp.redirected && resp.type === 'basic');
  }

  function cachePackAssets(packName) {
    var list = packAssets(packName);
    if (!list.length) return Promise.resolve({ pack: packName, cached: 0, failed: 0, total: 0 });
    return sw.caches.open(CACHE_NAME).then(function (cache) {
      var cached = 0;
      var failed = 0;
      return Promise.all(list.map(function (rel) {
        var key = './' + rel;
        return sw.fetch(key, { cache: 'no-cache' }).then(function (resp) {
          // Static hosts may redirect the .html path to the clean URL. Fetch that URL directly
          // so the cached navigation response is safe to serve to either address.
          if (resp.redirected && /\.html$/.test(rel)) return sw.fetch(key.slice(0, -5), { cache: 'no-cache' });
          return resp;
        }).then(function (resp) {
          if (isCacheableResponse(resp)) {
            return cache.put(key, resp).then(function () { cached++; });
          }
          failed++;
          return null;
        }).catch(function () {
          failed++;
          return null;
        });
      })).then(function () {
        return { pack: packName, cached: cached, failed: failed, total: list.length };
      });
    });
  }

  function clearPackExclusive(packName) {
    var dropList = [];
    if (packName === 'open') {
      dropList = ['packets-open.html', 'packets-open.css', 'packets-open.js', 'packets_studio_helpers.js', 'packets_verify_core.js', 'packets_handoff.js'];
    } else if (packName === 'typing') {
      dropList = ['packets-typing.html', 'packets-typing.css', 'packets-guided-reader.css', 'packets_guided_reader.js', 'packets-typing.js', 'packets-typing-vpat.html', 'packets_runtime/stem_lab/stem_tool_typingpractice.js'];
    } else if (packName === 'stem') {
      dropList = ALL_STEM_TOOL_FILES.concat([
        'packets-stem-suite.html', 'packets-stem-suite.css', 'packets-stem-suite.js',
        'packets-stem-host.css', 'packets-stem-host.js', 'packets-stem-utils.css',
        'packets-desk-cards.html', 'packets-desk-cards.css', 'packets-desk-cards.js',
        'packets-projector.html', 'packets-projector.css', 'packets-projector.js',
        'packets-pilot-kit.html', 'packets-pilot-kit.css', 'packets-pilot-kit.js'
      ]);
    }
    var legacyPrefixes = {
      open: 'alloflow-packets-open-shell-',
      typing: 'alloflow-packets-typing-shell-',
      stem: 'alloflow-packets-stem-shell-'
    };
    var legacyPrefix = legacyPrefixes[packName] || '';
    return sw.caches.open(CACHE_NAME).then(function (cache) {
      return Promise.all(dropList.map(function (rel) {
        return cache.delete('./' + rel).catch(function () {});
      }));
    }).then(function () {
      if (!legacyPrefix) return null;
      return sw.caches.keys().then(function (keys) {
        return Promise.all(keys.map(function (k) {
          return k.indexOf(legacyPrefix) === 0 ? sw.caches.delete(k) : null;
        }));
      });
    });
  }

  function clearAllCaches() {
    return sw.caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k.indexOf(CACHE_PREFIX) === 0 ||
            k.indexOf('alloflow-packets-open-shell-') === 0 ||
            k.indexOf('alloflow-packets-typing-shell-') === 0 ||
            k.indexOf('alloflow-packets-stem-shell-') === 0) {
          return sw.caches.delete(k);
        }
        return null;
      }));
    });
  }

  function replyTo(event, payload) {
    try {
      if (event && event.ports && event.ports[0]) {
        event.ports[0].postMessage(payload);
      } else if (event && event.source && typeof event.source.postMessage === 'function') {
        event.source.postMessage(payload);
      }
    } catch (_) {}
  }

  // A version change must keep the other packs already saved on this device.
  // Only carry over exact, query-free static paths from the last installed cache.
  function upgradeSavedPacks(cache) {
    return sw.caches.keys().then(function (names) {
      var prior = names.filter(function (name) {
        return name.indexOf(CACHE_PREFIX) === 0 && name !== CACHE_NAME;
      }).pop();
      if (!prior) return;
      return sw.caches.open(prior).then(function (previous) {
        return previous.keys().then(function (requests) {
          var savedTyping = false;
          var copies = requests.map(function (request) {
            var rel = allowedPathOf(request.url);
            if (!rel || request.url !== new URL('./' + rel, sw.location.href).href) return null;
            if (rel === 'packets-typing.html') savedTyping = true;
            return previous.match(request).then(function (response) {
              if (isCacheableResponse(response)) return cache.put('./' + rel, response);
            });
          });
          return Promise.all(copies).then(function () {
            if (!savedTyping) return;
            // A partial refresh must leave the old worker and its working pack active.
            return cachePackAssets('typing').then(function (result) {
              if (result.failed) throw new Error('Could not refresh saved typing practice.');
            });
          });
        });
      });
    });
  }

  sw.addEventListener('install', function (event) {
    event.waitUntil(
      sw.caches.open(CACHE_NAME).then(function (cache) {
        return upgradeSavedPacks(cache).then(function () {
          return Promise.all(CORE_ASSETS.map(function (rel) {
            var key = './' + rel;
            return sw.fetch(key, { cache: 'no-cache' }).then(function (resp) {
              if (isCacheableResponse(resp)) return cache.put(key, resp);
              return null;
            }).catch(function () { return null; });
          }));
        });
      }).then(function () {
        return sw.skipWaiting();
      })
    );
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
    var match = allowedPathOf(event.request.url);
    if (!match) return;
    var cacheKey = './' + match;

    if (isSwrAsset(match)) {
      // Stale-While-Revalidate for heavy/immutable static assets (vendor/*, stem_lab/*, fonts, icons)
      event.respondWith(
        sw.caches.open(CACHE_NAME).then(function (cache) {
          return cache.match(cacheKey).then(function (cached) {
            var netPromise = sw.fetch(event.request).then(function (resp) {
              if (isCacheableResponse(resp)) {
                cache.put(cacheKey, resp.clone()).catch(function () {});
              }
              return resp;
            }).catch(function () { return null; });
            if (cached) {
              event.waitUntil(netPromise);
              return cached;
            }
            return netPromise.then(function (resp) {
              return resp || sw.caches.match(cacheKey);
            });
          });
        })
      );
      return;
    }

    // Network-First with 2.5s timeout + non-redirected check for HTML navigations & shell scripts/styles
    event.respondWith(
      fetchWithTimeout(event.request, NAV_TIMEOUT_MS).then(function (resp) {
        if (isCacheableResponse(resp)) {
          var copy = resp.clone();
          sw.caches.open(CACHE_NAME).then(function (cache) {
            return cache.put(cacheKey, copy);
          }).catch(function () {});
          return resp;
        }
        return sw.caches.match(cacheKey).then(function (cached) {
          return cached || resp;
        });
      }).catch(function () {
        return sw.caches.match(cacheKey);
      })
    );
  });

  sw.addEventListener('message', function (event) {
    if (event && event.origin && sw.location && event.origin !== sw.location.origin) return;
    var data = event && event.data;
    if (!data || typeof data !== 'object') return;
    if (data.type === 'CACHE_PACK' && data.pack) {
      event.waitUntil(
        cachePackAssets(data.pack).then(function (res) {
          replyTo(event, { type: 'PACK_CACHED', pack: res.pack, cached: res.cached, failed: res.failed, total: res.total });
        })
      );
    } else if (data.type === 'CLEAR_ALL_CACHES') {
      event.waitUntil(
        clearAllCaches().then(function () {
          replyTo(event, { type: 'CACHE_CLEARED', scope: 'all' });
        })
      );
    } else if (data.type === 'CLEAR_OPEN_CACHE') {
      event.waitUntil(
        clearPackExclusive('open').then(function () {
          replyTo(event, { type: 'CACHE_CLEARED', scope: 'open' });
        })
      );
    } else if (data.type === 'CLEAR_TYPING_CACHE') {
      event.waitUntil(
        clearPackExclusive('typing').then(function () {
          replyTo(event, { type: 'CACHE_CLEARED', scope: 'typing' });
        })
      );
    } else if (data.type === 'CLEAR_STEM_CACHE') {
      event.waitUntil(
        clearPackExclusive('stem').then(function () {
          replyTo(event, { type: 'CACHE_CLEARED', scope: 'stem' });
        })
      );
    } else if (data.type === 'GET_STATUS') {
      event.waitUntil(
        sw.caches.open(CACHE_NAME).then(function (cache) { return cache.keys(); }).then(function (keys) {
          replyTo(event, { type: 'STATUS', cacheName: CACHE_NAME, count: Array.isArray(keys) ? keys.length : 0 });
        }).catch(function () {
          replyTo(event, { type: 'STATUS', cacheName: CACHE_NAME, count: 0 });
        })
      );
    }
  });
})(self);
