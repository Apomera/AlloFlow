/* Same-origin word-audio shard loader for the Story Trail teacher hub.
 * Loads packets_story_trail_words_delta.js first, then fetches only the
 * requested word shards from word_audio_shards/ (with optional future
 * R2 base URL override via window.__alloMediaBaseUrl and local fallback).
 * Exported single-file student HTMLs do NOT include this script and keep
 * connect-src 'none' with lesson audio embedded inline.
 */
(function (root) {
  'use strict';

  var DELTA_SCRIPT = 'packets_story_trail_words_delta.js';
  var SHARD_DIR = 'word_audio_shards/';
  var SHARD_INDEX = 'word_audio_shards/index.json';
  var SAFE_SHARD_FILE_RE = /^[a-z0-9][a-z0-9._-]*\.json$/i;
  var SAFE_AUDIO_URI_RE = /^data:audio\/(?:wav|x-wav|wave|mpeg|mp3|ogg|webm)(?:;[a-z0-9.=+-]+)?;base64,[A-Za-z0-9+/=]+$/i;
  var PROTO_BLOCK = Object.create(null);
  PROTO_BLOCK.__proto__ = true;
  PROTO_BLOCK.constructor = true;
  PROTO_BLOCK.prototype = true;

  function safeParseJson(raw) {
    return JSON.parse(raw, function (k, v) {
      return PROTO_BLOCK[k] ? undefined : v;
    });
  }

  function safeAudioUri(uri) {
    if (typeof uri !== 'string') return '';
    var trimmed = uri.trim();
    return SAFE_AUDIO_URI_RE.test(trimmed) ? trimmed : '';
  }

  function mediaBaseUrls(win) {
    var bases = [];
    var override = win && typeof win.__alloMediaBaseUrl === 'string' ? win.__alloMediaBaseUrl.trim() : '';
    if (override && /^https:\/\/[a-z0-9.-]+(?:\/[a-z0-9._~/-]*)?$/i.test(override)) {
      bases.push(override.replace(/\/+$/, '') + '/');
    }
    bases.push('');
    return bases;
  }

  function fetchJsonWithFallback(win, relPath) {
    if (!win || typeof win.fetch !== 'function') return Promise.resolve(null);
    var isFileProto = !!(win.location && win.location.protocol === 'file:');
    var bases = mediaBaseUrls(win).filter(function (base) {
      return !(isFileProto && !base);
    });
    if (!bases.length) return Promise.resolve(null);
    function attempt(idx) {
      if (idx >= bases.length) return Promise.resolve(null);
      return win.fetch(bases[idx] + relPath, { credentials: 'omit' })
        .then(function (resp) {
          if (!resp || !resp.ok) return attempt(idx + 1);
          return resp.text().then(function (text) {
            try { return safeParseJson(text); } catch (_) { return attempt(idx + 1); }
          });
        })
        .catch(function () { return attempt(idx + 1); });
    }
    return attempt(0);
  }

  function loadDeltaScript(doc, win, bank) {
    var host = doc && (doc.head || doc.body || doc.documentElement);
    if (!host || !win || typeof doc.createElement !== 'function') return Promise.resolve(false);
    var rev = bank && typeof bank.packRevision === 'string' ? bank.packRevision : '';
    if (win.__stDeltaLoadedRev === rev) return Promise.resolve(true);
    if (win.__stDeltaPromise && win.__stDeltaPromiseRev === rev) return win.__stDeltaPromise;
    var src = DELTA_SCRIPT + (rev ? ('?v=' + encodeURIComponent(rev)) : '');
    var promise = new Promise(function (resolve) {
      try {
        var el = doc.createElement('script');
        el.src = src;
        el.async = true;
        var finish = function (ok) {
          if (el.parentNode) el.parentNode.removeChild(el);
          if (ok) win.__stDeltaLoadedRev = rev;
          win.__stDeltaPromise = null;
          win.__stDeltaPromiseRev = null;
          resolve(ok);
        };
        el.addEventListener('load', function () { finish(true); });
        el.addEventListener('error', function () { finish(false); });
        host.appendChild(el);
      } catch (_) {
        win.__stDeltaPromise = null;
        win.__stDeltaPromiseRev = null;
        resolve(false);
      }
    });
    win.__stDeltaPromise = promise;
    win.__stDeltaPromiseRev = rev;
    return promise;
  }

  function ensureShardIndex(win) {
    if (win.__stShardIndex) return Promise.resolve(win.__stShardIndex);
    if (win.__stShardIndexPromise) return win.__stShardIndexPromise;
    var p = fetchJsonWithFallback(win, SHARD_INDEX).then(function (data) {
      win.__stShardIndexPromise = null;
      if (data && data.words && data.shards) {
        win.__stShardIndex = data;
        return data;
      }
      return null;
    });
    win.__stShardIndexPromise = p;
    return p;
  }

  function fetchShardMap(win, file) {
    if (!SAFE_SHARD_FILE_RE.test(file)) return Promise.resolve(null);
    var cache = win.__stShardData || (win.__stShardData = Object.create(null));
    if (cache[file]) return Promise.resolve(cache[file]);
    var pending = win.__stShardPending || (win.__stShardPending = Object.create(null));
    if (pending[file]) return pending[file];
    var p = fetchJsonWithFallback(win, SHARD_DIR + file).then(function (parsed) {
      delete pending[file];
      // Flat shards can contain a recording of the word "words" (w-20).
      // Only unwrap a nested dictionary, never a clip with that name.
      var map = parsed && parsed.words && typeof parsed.words === 'object' ? parsed.words : parsed;
      if (map && typeof map === 'object' && !Array.isArray(map)) {
        cache[file] = map;
        return map;
      }
      return null;
    });
    pending[file] = p;
    return p;
  }

  function loadWordClips(words, bank, doc, win) {
    var targetWin = win || root;
    if (!bank || !bank.words || !targetWin) return Promise.resolve(false);
    var list = Array.isArray(words) ? words.map(function (raw) {
      return String(raw || '').trim().toLowerCase();
    }).filter(function (w) { return w && !PROTO_BLOCK[w]; }) : [];
    if (!list.length) return Promise.resolve(true);

    return loadDeltaScript(doc, targetWin, bank).then(function () {
      var remaining = list.filter(function (w) { return !bank.words[w]; });
      if (!remaining.length) return true;
      return ensureShardIndex(targetWin).then(function (index) {
        if (!index) return false;
        var neededFiles = Object.create(null);
        var fileToWords = Object.create(null);
        remaining.forEach(function (w) {
          var shardId = Object.prototype.hasOwnProperty.call(index.words, w) ? index.words[w] : '';
          var entry = shardId && Object.prototype.hasOwnProperty.call(index.shards, shardId) ? index.shards[shardId] : null;
          var file = entry && typeof entry.file === 'string' ? entry.file : '';
          if (!file || !SAFE_SHARD_FILE_RE.test(file)) return;
          neededFiles[file] = true;
          if (!fileToWords[file]) fileToWords[file] = [];
          fileToWords[file].push(w);
        });
        var files = Object.keys(neededFiles);
        if (!files.length) return false;
        return Promise.all(files.map(function (file) {
          return fetchShardMap(targetWin, file).then(function (map) {
            if (!map) return;
            fileToWords[file].forEach(function (w) {
              if (!bank.words[w] && Object.prototype.hasOwnProperty.call(map, w)) {
                var uri = safeAudioUri(map[w]);
                if (uri) bank.words[w] = uri;
              }
            });
          });
        })).then(function () {
          return list.every(function (w) { return !!bank.words[w]; });
        });
      });
    });
  }

  if (root) root.__stLoadWordClips = loadWordClips;
  if (typeof module === 'object' && module.exports) module.exports = { loadWordClips: loadWordClips, safeAudioUri: safeAudioUri };
})(typeof window !== 'undefined' ? window : null);
