// AlloFlow Packets: Optional Click-to-Play Direct Instruction Audio & Student Model-Refresher Exporter.
// Strictly offline (zero network calls, respects connect-src 'none'). Uses on-device localService voices only.
// Adds:
//   1. Silent-by-default click-to-play audio buttons on Teach Word Chaining:
//      - Hear directions (step prompt)
//      - Hear full word (normal or 0.75x slow)
//      - Hear each sound (steps through grapheme tiles with crisp sound cues; clicking any tile plays its sound)
//   2. Standalone offline Student Refresher + Practice (.html) download:
//      - Part 1: Optional "Review the teacher's model" card with click-to-play Directions, Full Word, and Phonemes
//      - Part 2: Interactive independent sound-swap practice with immediate feedback + standard Packets CSV export
(function (root) {
  'use strict';

  var GRAPHEME_SOUND_MAP = Object.freeze({
    a: 'short a', e: 'short e', i: 'short i', o: 'short o', u: 'short u',
    b: 'buh', c: 'k', d: 'd', f: 'fff', g: 'g', h: 'hhh', j: 'j', k: 'k',
    l: 'lll', m: 'mmm', n: 'nnn', p: 'p', q: 'kw', qu: 'kw', r: 'rrr',
    s: 'sss', t: 't', v: 'vvv', w: 'w', x: 'ks', y: 'y', z: 'zzz',
    sh: 'shhh', ch: 'ch', th: 'thh', wh: 'wh', ph: 'fff', ck: 'k', ng: 'ng',
    ai: 'long a', ay: 'long a', ee: 'long e', ea: 'long e', oa: 'long o', oe: 'long o',
    oo: 'oo', ou: 'ow', ow: 'ow', oi: 'oy', oy: 'oy', au: 'aw', aw: 'aw',
    ar: 'ar', er: 'er', ir: 'er', or: 'or', ur: 'er', igh: 'long i', tch: 'ch', dge: 'j',
    kn: 'nnn', wr: 'rrr', mb: 'mmm'
  });

  function escHtml(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function getMathRender() {
    if (root && root.AlloPacketMathRender && typeof root.AlloPacketMathRender === 'object') return root.AlloPacketMathRender;
    if (typeof require === 'function') {
      try {
        var loaded = require('./packets_math_render.js');
        if (loaded && typeof loaded === 'object') return loaded;
      } catch (_) {}
    }
    return null;
  }

  function getStationBilingual() {
    if (root && root.AlloPacketStationBilingual && typeof root.AlloPacketStationBilingual === 'object') return root.AlloPacketStationBilingual;
    return null;
  }

  function detectActiveStudioLang(doc, btn) {
    var explicit = btn && typeof btn.getAttribute === 'function' ? String(btn.getAttribute('data-speak-lang') || '').trim() : '';
    if (explicit) return explicit.toLowerCase().split('-')[0] || 'en';
    var d = doc || (root && root.document);
    if (d && typeof d.querySelector === 'function') {
      var sel = d.querySelector('select[id$="-home-lang"]');
      var val = sel && sel.value ? String(sel.value).trim() : '';
      if (val) return val.toLowerCase().split('-')[0] || 'en';
    }
    return 'en';
  }

  function pickLocalVoice(langPrefix) {
    if (!root || !root.speechSynthesis || typeof root.speechSynthesis.getVoices !== 'function') return null;
    var voices = root.speechSynthesis.getVoices() || [];
    var local = voices.filter(function (v) { return v && v.localService === true; });
    if (!local.length) return null;
    var target = String(langPrefix || 'en').toLowerCase().split('-')[0] || 'en';
    for (var i = 0; i < local.length; i++) {
      if (String(local[i].lang || '').toLowerCase().indexOf(target) === 0) return local[i];
    }
    if (target !== 'en') {
      for (var j = 0; j < local.length; j++) {
        if (String(local[j].lang || '').toLowerCase().indexOf('en') === 0) return local[j];
      }
    }
    return local[0];
  }

  function udlPlaybackRate() {
    try {
      if (root && root.AlloPacketUdl && typeof root.AlloPacketUdl.getPlaybackRate === 'function') {
        var r = Number(root.AlloPacketUdl.getPlaybackRate());
        if (isFinite(r) && r > 0) return r;
      }
      var docEl = root && root.document && root.document.documentElement;
      if (docEl && docEl.dataset && docEl.dataset.udlSlow === '1') return 0.85;
    } catch (_) {}
    return 1.0;
  }

  function effectiveAudioRate(requested) {
    var base = Number(requested) > 0 ? Number(requested) : 1.0;
    var cap = udlPlaybackRate();
    return cap < 1 ? Math.min(base, cap) : base;
  }

  function isSrQuiet() {
    try {
      if (root && root.AlloPacketUdl && typeof root.AlloPacketUdl.isScreenReaderQuiet === 'function' && root.AlloPacketUdl.isScreenReaderQuiet()) {
        return true;
      }
      var docEl = root && root.document && root.document.documentElement;
      if (docEl && docEl.dataset && (docEl.dataset.udlSrQuiet === '1' || docEl.dataset.alloSrQuiet === '1')) {
        return true;
      }
    } catch (_) {}
    return false;
  }

  function speakLocal(text, opts) {
    var s = String(text || '').trim();
    if (!s || !root || !root.speechSynthesis || typeof root.SpeechSynthesisUtterance !== 'function') return false;
    var o = opts || {};
    if (isSrQuiet() && o.userInitiated !== true) return false;
    var voice = pickLocalVoice(o.lang || 'en');
    if (!voice) return false;
    try {
      if (o.cancel !== false) root.speechSynthesis.cancel();
      var u = new root.SpeechSynthesisUtterance(s);
      u.voice = voice;
      u.lang = voice.lang || o.lang || 'en-US';
      u.rate = effectiveAudioRate(o.rate);
      if (typeof o.onend === 'function') u.onend = o.onend;
      root.speechSynthesis.speak(u);
      return true;
    } catch (_) {
      return false;
    }
  }

  var activeAudioEl = null;
  function stopAudio() {
    if (activeAudioEl) { try { activeAudioEl.pause(); } catch (_) {} activeAudioEl = null; }
    try { if (root && root.speechSynthesis) root.speechSynthesis.cancel(); } catch (_) {}
  }
  if (root && typeof root.addEventListener === 'function') {
    try { root.addEventListener('pagehide', stopAudio); } catch (_) {}
    var onDiUdlChange = function () { if (isSrQuiet()) stopAudio(); };
    try { root.addEventListener('alloflow-udl-change', onDiUdlChange); } catch (_) {}
    try { root.addEventListener('alloflow:udl-change', onDiUdlChange); } catch (_) {}
  }

  function playRecordedUri(uri, opts) {
    if (!uri || typeof uri !== 'string' || uri.indexOf('data:audio/') !== 0 || !root || typeof root.Audio !== 'function') return false;
    var o = opts || {};
    if (isSrQuiet() && o.userInitiated !== true) return false;
    try {
      stopAudio();
      var el = new root.Audio(uri);
      if ('preservesPitch' in el) el.preservesPitch = true;
      else if ('mozPreservesPitch' in el) el.mozPreservesPitch = true;
      else if ('webkitPreservesPitch' in el) el.webkitPreservesPitch = true;
      el.playbackRate = effectiveAudioRate(o.rate);
      if (typeof o.onend === 'function') el.addEventListener('ended', o.onend, { once: true });
      activeAudioEl = el;
      var p = el.play();
      if (p && typeof p.catch === 'function') p.catch(function () {});
      return true;
    } catch (_) {
      return false;
    }
  }

  var SHARD_INDEX_URL = 'packets_di_audio_shards/index.js';
  var SAFE_SHARD_URL_RE = /^packets_di_audio_shards\/[a-z0-9_-]+\.js$/;
  var shardIndexPromise = null;
  var shardPromises = Object.create(null);
  var loadedShards = Object.create(null);
  var pendingPlayToken = 0;

  function loadLocalScript(src, doc) {
    var d = doc || (root && root.document);
    if (!d || typeof d.createElement !== 'function') return Promise.resolve(false);
    var head = d.head || d.documentElement || d.body;
    if (!head || typeof head.appendChild !== 'function') return Promise.resolve(false);
    return new Promise(function (resolve) {
      var el = d.createElement('script');
      el.src = src;
      el.async = true;
      el.onload = function () { resolve(true); };
      el.onerror = function () {
        if (el.parentNode) { try { el.parentNode.removeChild(el); } catch (_) {} }
        resolve(false);
      };
      head.appendChild(el);
    });
  }

  function ensureShardIndex(doc) {
    if (root && root.AlloPacketDiAudioShardIndex && Array.isArray(root.AlloPacketDiAudioShardIndex.shards)) {
      return Promise.resolve(root.AlloPacketDiAudioShardIndex);
    }
    if (shardIndexPromise) return shardIndexPromise;
    shardIndexPromise = loadLocalScript(SHARD_INDEX_URL, doc).then(function (ok) {
      if (ok && root && root.AlloPacketDiAudioShardIndex && Array.isArray(root.AlloPacketDiAudioShardIndex.shards)) {
        return root.AlloPacketDiAudioShardIndex;
      }
      shardIndexPromise = null;
      return null;
    });
    return shardIndexPromise;
  }

  function ensureShard(shardId, doc) {
    var sid = String(shardId || '').trim();
    if (!/^[a-z0-9_-]+$/.test(sid) || sid === '__proto__' || sid === 'constructor' || sid === 'prototype') return Promise.resolve(getRecordedBank());
    if (loadedShards[sid]) return Promise.resolve(getRecordedBank());
    if (shardPromises[sid]) return shardPromises[sid];
    var p = ensureShardIndex(doc).then(function (idx) {
      if (!idx || !Array.isArray(idx.shards)) return getRecordedBank();
      var entry = null;
      for (var i = 0; i < idx.shards.length; i++) {
        if (idx.shards[i] && idx.shards[i].id === sid) { entry = idx.shards[i]; break; }
      }
      if (!entry || typeof entry.url !== 'string' || !SAFE_SHARD_URL_RE.test(entry.url)) return getRecordedBank();
      return loadLocalScript(entry.url, doc).then(function (ok) {
        if (ok) loadedShards[sid] = true;
        else delete shardPromises[sid];
        return getRecordedBank();
      });
    });
    shardPromises[sid] = p;
    return p;
  }

  function getRecordedBank() {
    return (root && root.AlloPacketDiAudioBank) || { words: {}, directions: {}, textIndex: {} };
  }

  function hasLoadedClip(kind, key) {
    var bank = getRecordedBank();
    var bucket = kind === 'word' ? bank.words : bank.directions;
    var k = String(key || '').toLowerCase().trim();
    return !!(bucket && typeof bucket[k] === 'string' && bucket[k].indexOf('data:audio/') === 0);
  }

  function speakOrPlayRecorded(kind, key, fallbackText, opts) {
    var bank = getRecordedBank();
    var bucket = kind === 'word' ? bank.words : bank.directions;
    var k = String(key || '').toLowerCase().trim();
    if (bucket && typeof bucket[k] === 'string' && playRecordedUri(bucket[k], opts)) return true;
    return speakLocal(fallbackText, opts);
  }

  function soundCueForGrapheme(g) {
    var key = String(g || '').toLowerCase().trim();
    return Object.prototype.hasOwnProperty.call(GRAPHEME_SOUND_MAP, key) ? GRAPHEME_SOUND_MAP[key] : key;
  }

  function buildStudentChainRefresherHtml(opts) {
    var o = opts || {};
    var words = Array.isArray(o.words) ? o.words.filter(Boolean) : ['cat', 'chat', 'chap', 'chip', 'ship'];
    var title = String(o.title || 'Word Chaining Practice').slice(0, 100);
    var includeModel = o.includeModel !== false;
    var homeLang = String(o.homeLang || '').trim();
    var chainStudio = root && root.AlloPacketChainTeach;
    var split = (chainStudio && typeof chainStudio.splitGraphemes === 'function')
      ? chainStudio.splitGraphemes
      : function (w) { return String(w || '').toLowerCase().replace(/[^a-z]/g, '').split(''); };
    var diffFn = (chainStudio && typeof chainStudio.computeChainDiff === 'function')
      ? chainStudio.computeChainDiff
      : function (a, b) { return { prevWord: a, nextWord: b, prevTiles: split(a), nextTiles: split(b), changedIndices: [0], summary: 'Change ' + a + ' to ' + b }; };

    var steps = [];
    for (var i = 0; i < words.length; i++) {
      var prev = i === 0 ? '' : words[i - 1];
      var d = diffFn(prev, words[i]);
      steps.push({
        index: i,
        prevWord: prev,
        nextWord: words[i],
        prevTiles: d.prevTiles || split(prev),
        nextTiles: d.nextTiles || split(words[i]),
        changedIndices: Array.isArray(d.changedIndices) ? d.changedIndices : [],
        summary: d.summary || ('Build ' + words[i])
      });
    }
    var bank = getRecordedBank();
    var embeddedAudio = { directions: {}, words: {} };
    ['di_model_intro', 'di_chain_swap', 'di_chain_blend', 'di_chain_retry'].forEach(function (k) {
      if (bank.directions && typeof bank.directions[k] === 'string') embeddedAudio.directions[k] = bank.directions[k];
    });
    words.forEach(function (w) {
      var lw = String(w || '').toLowerCase();
      if (bank.words && typeof bank.words[lw] === 'string') embeddedAudio.words[lw] = bank.words[lw];
    });
    var payloadJson = JSON.stringify({
      title: title,
      includeModel: includeModel,
      homeLang: homeLang,
      steps: steps,
      soundMap: GRAPHEME_SOUND_MAP,
      audio: embeddedAudio
    }).replace(/</g, '\\u003c');

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
      + '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
      + '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; media-src data: blob:; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n'
      + '<meta name="referrer" content="no-referrer">\n'
      + '<title>' + escHtml(title) + ' — Student Refresher &amp; Practice</title>\n'
      + '<style>\n'
      + 'body{margin:0;font:17px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;background:#f5f8f7;color:#172732;}\n'
      + 'main{max-width:720px;margin:24px auto;padding:0 16px 48px;}\n'
      + '.card{background:#fff;border:1px solid #c5d6d2;border-radius:14px;padding:22px;margin-bottom:16px;box-shadow:0 4px 16px rgba(19,83,79,.06);}\n'
      + 'h1{margin:0 0 6px;font-size:1.55rem;color:#113638;} h2{margin:0 0 8px;font-size:1.2rem;color:#13534f;}\n'
      + '.eyebrow{font-size:.82rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:#15665e;margin:0 0 4px;}\n'
      + '.tiles{display:flex;flex-wrap:wrap;gap:10px;margin:16px 0;justify-content:center;}\n'
      + '.tile{min-width:60px;min-height:64px;padding:8px 14px;border:2px solid #13534f;border-radius:12px;background:#fff;font:700 1.6rem/1 system-ui,sans-serif;color:#112a32;cursor:pointer;}\n'
      + '.tile.changed{background:#fef3c7;border-color:#b45309;} .tile.active{outline:3px solid #15665e;outline-offset:2px;}\n'
      + '.row{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0;align-items:center;}\n'
      + 'button.btn{padding:10px 14px;border-radius:8px;border:1.5px solid #13534f;background:#fff;color:#13534f;font:600 .95rem/1.2 system-ui,sans-serif;cursor:pointer;}\n'
      + 'button.btn-primary{background:#13534f;color:#fff;} button.btn:focus-visible,.tile:focus-visible{outline:3px solid #15665e;outline-offset:2px;}\n'
      + '.note{background:#ebf5f2;border-left:4px solid #15665e;padding:10px 14px;border-radius:0 8px 8px 0;font-size:.95rem;}\n'
      + 'input[type="text"]{padding:9px 12px;border:1.5px solid #8ca8a4;border-radius:8px;font-size:1rem;width:240px;max-width:100%;}\n'
      + '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}\n'
      + '@media (forced-colors:active){body,.card,.tile,button.btn,.note,input[type="text"]{background:Canvas;color:CanvasText;border-color:CanvasText}button.btn:focus-visible,.tile:focus-visible{outline:3px solid Highlight}}\n'
      + '</style>\n</head>\n<body>\n<main>\n'
      + '<div class="card">\n'
      + '<p class="eyebrow">Portland\'s Learning Lab &middot; Offline Practice (Zero Internet Needed)</p>\n'
      + '<h1>' + escHtml(title) + '</h1>\n'
      + '<div class="row"><label for="code">Code name (no real name):</label><input id="code" type="text" maxlength="40" autocomplete="off" placeholder="BlueFox"></div>\n'
      + '<div class="row"><button type="button" class="btn" id="slow-btn" aria-pressed="false">Slow voice (0.75x): Off</button></div>\n'
      + '</div>\n'
      + '<section class="card" id="model-card" hidden>\n'
      + '<p class="eyebrow">Step 1 &middot; Optional Teacher Model Refresher</p>\n'
      + '<h2>Review the model first</h2>\n'
      + '<p class="note">Use this quick refresher to remember the routine your teacher modeled in class. Click any audio button to hear directions, the full word, or each sound.</p>\n'
      + '<p id="model-text" style="font-weight:600;margin:12px 0 6px;"></p>\n'
      + '<div id="model-tiles" class="tiles"></div>\n'
      + '<div class="row">\n'
      + '  <button type="button" class="btn" id="m-dir">Hear directions</button>\n'
      + '  <button type="button" class="btn" id="m-word">Hear full word</button>\n'
      + '  <button type="button" class="btn" id="m-sounds">Hear each sound</button>\n'
      + '</div>\n'
      + '<div class="row"><button type="button" class="btn btn-primary" id="start-practice">Start my practice</button></div>\n'
      + '</section>\n'
      + '<section class="card" id="practice-card" hidden>\n'
      + '<p class="eyebrow" id="p-step"></p>\n'
      + '<h2 id="p-prompt"></h2>\n'
      + '<div class="row">\n'
      + '  <button type="button" class="btn" id="p-dir">Hear directions</button>\n'
      + '  <button type="button" class="btn" id="p-word">Hear target word</button>\n'
      + '  <button type="button" class="btn" id="p-sounds">Hear each sound</button>\n'
      + '</div>\n'
      + '<div id="p-tiles" class="tiles" aria-label="Word sound tiles"></div>\n'
      + '<div id="p-choices" class="row" aria-label="Replacement sound choices"></div>\n'
      + '<p id="p-feedback" class="note" role="status" aria-live="polite" hidden></p>\n'
      + '<div class="row"><button type="button" class="btn btn-primary" id="p-next" hidden>Next word</button></div>\n'
      + '</section>\n'
      + '<section class="card" id="done-card" hidden>\n'
      + '<h2>Practice complete!</h2>\n'
      + '<p id="done-summary"></p>\n'
      + '<div class="row"><button type="button" class="btn btn-primary" id="save-csv">Save my results (.csv)</button><button type="button" class="btn" id="try-again">Practice again</button></div>\n'
      + '</section>\n'
      + '</main>\n'
      + '<script type="application/json" id="chain-data">' + payloadJson + '</script>\n'
      + '<script>\n'
      + '(function(){\n'
      + '  var data = JSON.parse(document.getElementById("chain-data").textContent, function(k, v){ return (k === "__proto__" || k === "constructor" || k === "prototype") ? undefined : v; });\n'
      + '  var slow = false, idx = 1, tries = 0, firstTryOk = 0, records = [], startedAt = new Date().toISOString();\n'
      + '  var $ = function(id){ return document.getElementById(id); };\n'
      + '  function pickVoice(){\n'
      + '    if(!window.speechSynthesis) return null;\n'
      + '    var vs = (speechSynthesis.getVoices()||[]).filter(function(v){ return v && v.localService === true; });\n'
      + '    for(var i=0;i<vs.length;i++) if(String(vs[i].lang||"").toLowerCase().indexOf("en")===0) return vs[i];\n'
      + '    return vs[0] || null;\n'
      + '  }\n'
      + '  var activeClip = null;\n'
      + '  function playUri(uri, cb){\n'
      + '    if(!uri || uri.indexOf("data:audio/") !== 0) return false;\n'
      + '    try{\n'
      + '      if(activeClip){ activeClip.pause(); activeClip = null; }\n'
      + '      if(window.speechSynthesis) speechSynthesis.cancel();\n'
      + '      var a = new Audio(uri); var udlSlow = document.documentElement && document.documentElement.dataset && document.documentElement.dataset.udlSlow === "1"; if("preservesPitch" in a) a.preservesPitch = true; a.playbackRate = slow ? 0.75 : (udlSlow ? 0.85 : 1.0);\n'
      + '      if(cb) a.addEventListener("ended", cb, { once: true });\n'
      + '      activeClip = a; var p = a.play(); if(p && p.catch) p.catch(function(){});\n'
      + '      return true;\n'
      + '    }catch(_){ return false; }\n'
      + '  }\n'
      + '  function isQuiet(){ try { return !!(document.documentElement && document.documentElement.dataset && (document.documentElement.dataset.udlSrQuiet === "1" || document.documentElement.dataset.alloSrQuiet === "1")); } catch(_){ return false; } }\n'
      + '  function say(txt, cb, clipKind, clipKey, userInitiated){\n'
      + '    if(isQuiet() && !userInitiated){ if(cb) cb(); return; }\n'
      + '    var bucket = data.audio && clipKind ? data.audio[clipKind] : null;\n'
      + '    if(bucket && clipKey && playUri(bucket[clipKey], cb)) return;\n'
      + '    var v = pickVoice(); if(!v || !txt){ if(cb) cb(); return; }\n'
      + '    if(activeClip){ activeClip.pause(); activeClip = null; }\n'
      + '    speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(String(txt));\n'
      + '    var udlSlow2 = document.documentElement && document.documentElement.dataset && document.documentElement.dataset.udlSlow === "1"; u.voice = v; u.rate = slow ? 0.75 : (udlSlow2 ? 0.85 : 1.0); if(cb) u.onend = cb; speechSynthesis.speak(u);\n'
      + '  }\n'
      + '  window.addEventListener("pagehide", function(){ if(activeClip){ activeClip.pause(); activeClip = null; } if(window.speechSynthesis) speechSynthesis.cancel(); });\n'
      + '  function playTiles(tiles, container){\n'
      + '    var i = 0, btns = container.querySelectorAll(".tile");\n'
      + '    function next(){\n'
      + '      btns.forEach(function(b){ b.classList.remove("active"); });\n'
      + '      if(i >= tiles.length) return;\n'
      + '      if(btns[i]) btns[i].classList.add("active");\n'
      + '      var cue = data.soundMap[tiles[i]] || tiles[i]; i++;\n'
      + '      say(cue, function(){ setTimeout(next, 220); }, null, null, true);\n'
      + '    }\n'
      + '    next();\n'
      + '  }\n'
      + '  $("slow-btn").onclick = function(){\n'
      + '    slow = !slow; this.setAttribute("aria-pressed", String(slow));\n'
      + '    this.textContent = "Slow voice (0.75x): " + (slow ? "On" : "Off");\n'
      + '  };\n'
      + '  function renderModel(){\n'
      + '    var s = data.steps[1] || data.steps[0];\n'
      + '    $("model-text").textContent = "Example: " + s.summary;\n'
      + '    var box = $("model-tiles"); box.innerHTML = "";\n'
      + '    s.nextTiles.forEach(function(t, ti){\n'
      + '      var b = document.createElement("button"); b.type = "button"; b.className = "tile" + (s.changedIndices.indexOf(ti)>=0 ? " changed" : "");\n'
      + '      b.textContent = t; b.onclick = function(){ say(data.soundMap[t] || t, null, null, null, true); }; box.appendChild(b);\n'
      + '    });\n'
      + '    $("m-dir").onclick = function(){ say("Watch how one sound changes. " + s.summary, null, "directions", "di_model_intro", true); };\n'
      + '    $("m-word").onclick = function(){ say(s.nextWord, null, "words", s.nextWord.toLowerCase(), true); };\n'
      + '    $("m-sounds").onclick = function(){ playTiles(s.nextTiles, box); };\n'
      + '    $("model-card").hidden = false;\n'
      + '  }\n'
      + '  function renderStep(){\n'
      + '    if(idx >= data.steps.length){ showDone(); return; }\n'
      + '    var s = data.steps[idx]; tries = 0;\n'
      + '    $("p-step").textContent = "Word " + idx + " of " + (data.steps.length - 1);\n'
      + '    $("p-prompt").textContent = "Change \\"" + s.prevWord + "\\" to \\"" + s.nextWord + "\\". Tap the new sound tile:";\n'
      + '    $("p-feedback").hidden = true; $("p-next").hidden = true;\n'
      + '    var tbox = $("p-tiles"); tbox.innerHTML = "";\n'
      + '    s.prevTiles.forEach(function(t){\n'
      + '      var b = document.createElement("button"); b.type = "button"; b.className = "tile"; b.textContent = t;\n'
      + '      b.onclick = function(){ say(data.soundMap[t] || t, null, null, null, true); }; tbox.appendChild(b);\n'
      + '    });\n'
      + '    var targetTile = s.nextTiles[s.changedIndices[0] || 0] || s.nextTiles[0];\n'
      + '    var pool = [targetTile];\n'
      + '    ["a","e","i","o","u","s","t","m","p","sh","ch","th"].forEach(function(c){ if(pool.length<4 && pool.indexOf(c)<0) pool.push(c); });\n'
      + '    pool.sort();\n'
      + '    var cbox = $("p-choices"); cbox.innerHTML = "";\n'
      + '    pool.forEach(function(ch){\n'
      + '      var btn = document.createElement("button"); btn.type = "button"; btn.className = "btn"; btn.textContent = ch;\n'
      + '      btn.onclick = function(){\n'
      + '        tries++;\n'
      + '        if(ch === targetTile){\n'
      + '          if(tries === 1) firstTryOk++;\n'
      + '          records.push({ item: s.prevWord + " -> " + s.nextWord, firstTry: tries === 1 ? 1 : 0, tries: tries });\n'
      + '          $("p-feedback").textContent = "Nice work! " + s.summary; $("p-feedback").hidden = false;\n'
      + '          tbox.innerHTML = "";\n'
      + '          s.nextTiles.forEach(function(t, ti){\n'
      + '            var b = document.createElement("button"); b.type = "button"; b.className = "tile" + (s.changedIndices.indexOf(ti)>=0?" changed":"");\n'
      + '            b.textContent = t; b.onclick = function(){ say(data.soundMap[t] || t, null, null, null, true); }; tbox.appendChild(b);\n'
      + '          });\n'
      + '          $("p-next").hidden = false;\n'
      + '        } else {\n'
      + '          $("p-feedback").textContent = "Not quite. Listen to the target word again and try another sound."; $("p-feedback").hidden = false;\n'
      + '          say("Not quite. Listen to the target word again and try another sound.", function(){ say(s.nextWord, null, "words", s.nextWord.toLowerCase()); }, "directions", "di_chain_retry");\n'
      + '        }\n'
      + '      };\n'
      + '      cbox.appendChild(btn);\n'
      + '    });\n'
      + '    $("p-dir").onclick = function(){ say("Change " + s.prevWord + " to " + s.nextWord + ". Tap the new sound tile.", null, "directions", "di_chain_swap", true); };\n'
      + '    $("p-word").onclick = function(){ say(s.nextWord, null, "words", s.nextWord.toLowerCase(), true); };\n'
      + '    $("p-sounds").onclick = function(){ playTiles(s.nextTiles, tbox); };\n'
      + '  }\n'
      + '  function showDone(){\n'
      + '    $("practice-card").hidden = true; $("done-card").hidden = false;\n'
      + '    $("done-summary").textContent = "You completed " + records.length + " word swaps (" + firstTryOk + " on the first try).";\n'
      + '  }\n'
      + '  $("start-practice").onclick = function(){ $("model-card").hidden = true; $("practice-card").hidden = false; renderStep(); };\n'
      + '  $("p-next").onclick = function(){ idx++; renderStep(); };\n'
      + '  $("try-again").onclick = function(){ idx = 1; firstTryOk = 0; records = []; $("done-card").hidden = true; $("practice-card").hidden = false; renderStep(); };\n'
      + '  $("save-csv").onclick = function(){\n'
      + '    var code = ($("code").value || "Student").trim().replace(/[",\\r\\n]/g," ");\n'
      + '    var cc = function(v){ var s = String(v == null ? "" : v); if (/^[\\s\\uFEFF]*[=+\\-@|]/.test(s) || /^[\\t\\r\\n]/.test(s)) s = "\'" + s; return "\\"" + s.replace(/"/g, "\\"\\"") + "\\""; };\n'
      + '    var lines = ["learner,activity,title,item,first_try,tries,started_at,finished_at"];\n'
      + '    var fin = new Date().toISOString();\n'
      + '    records.forEach(function(r){ lines.push([code,"manipulation",data.title,r.item,r.firstTry,r.tries,startedAt,fin].map(cc).join(",")); });\n'
      + '    var blob = new Blob([lines.join("\\r\\n")], { type: "text/csv;charset=utf-8" });\n'
      + '    var url = URL.createObjectURL(blob);\n'
      + '    var a = document.createElement("a"); a.href = url; a.hidden = true; a.download = (code.replace(/[^a-zA-Z0-9_-]+/g,"-").replace(/^-+|-+$/g,"") || "student") + "-word-chain.csv";\n'
      + '    document.body.appendChild(a); try { a.click(); } finally { a.remove(); setTimeout(function(){ try { URL.revokeObjectURL(url); } catch(_){} }, 10000); }\n'
      + '  };\n'
      + '  if(data.includeModel && data.steps.length > 1) renderModel(); else { $("practice-card").hidden = false; renderStep(); }\n'
      + '})();\n'
      + '</script>\n</body>\n</html>';
  }

  function mountChainTeachAudio(doc) {
    var d = doc || (root && root.document);
    if (!d) return;
    var bar = d.getElementById('wc-audio-controls');
    if (bar && bar.dataset.diAudioMounted !== '1') {
      bar.dataset.diAudioMounted = '1';
      var slow = false;
      var slowBtn = d.getElementById('wc-audio-slow');
      var dirBtn = d.getElementById('wc-audio-directions');
      var wordBtn = d.getElementById('wc-audio-word');
      var soundsBtn = d.getElementById('wc-audio-sounds');
      var tilesWrap = d.getElementById('wc-tiles');

      function activeWordText() {
        var tiles = tilesWrap ? Array.prototype.map.call(tilesWrap.querySelectorAll('.wc-tile, button, span'), function (el) {
          return String(el.textContent || '').trim();
        }).filter(function (t) { return /^[a-z]{1,4}$/i.test(t); }) : [];
        return tiles.join('');
      }

      function activeTiles() {
        if (!tilesWrap) return [];
        return Array.prototype.slice.call(tilesWrap.children).filter(function (el) {
          return /^[a-z]{1,4}$/i.test(String(el.textContent || '').trim());
        });
      }

      if (slowBtn) {
        slowBtn.addEventListener('click', function () {
          slow = !slow;
          slowBtn.setAttribute('aria-pressed', String(slow));
          slowBtn.textContent = slow ? 'Slow (0.75x): On' : 'Slow (0.75x)';
        });
      }
      if (dirBtn) {
        dirBtn.addEventListener('click', function () {
          var promptEl = d.getElementById('wc-prompt');
          var diffEl = d.getElementById('wc-diff-banner');
          var text = ((promptEl ? promptEl.textContent : '') + ' ' + (diffEl && !diffEl.hidden ? diffEl.textContent : '')).trim();
          var opts = { rate: slow ? 0.75 : 1.0 };
          if (hasLoadedClip('direction', 'di_chain_swap')) {
            speakOrPlayRecorded('direction', 'di_chain_swap', text, opts);
            return;
          }
          var token = ++pendingPlayToken;
          ensureShardIndex(d).then(function (idx) {
            if (token !== pendingPlayToken) return;
            var sid = (idx && idx.directionToShard && idx.directionToShard.di_chain_swap) || 'chain';
            return ensureShard(sid, d).then(function () {
              if (token !== pendingPlayToken) return;
              speakOrPlayRecorded('direction', 'di_chain_swap', text, opts);
            });
          });
        });
      }
      if (wordBtn) {
        wordBtn.addEventListener('click', function () {
          var w = activeWordText();
          if (!w) return;
          var lw = w.toLowerCase();
          var opts = { rate: slow ? 0.75 : 1.0, userInitiated: true };
          if (hasLoadedClip('word', lw)) {
            speakOrPlayRecorded('word', lw, w, opts);
            return;
          }
          var token = ++pendingPlayToken;
          ensureShardIndex(d).then(function (idx) {
            if (token !== pendingPlayToken) return;
            var sid = (idx && idx.wordToShard && idx.wordToShard[lw]) || 'chain';
            return ensureShard(sid, d).then(function () {
              if (token !== pendingPlayToken) return;
              speakOrPlayRecorded('word', lw, w, opts);
            });
          });
        });
      }
      if (soundsBtn) {
        soundsBtn.addEventListener('click', function () {
          var tiles = activeTiles();
          var i = 0;
          function step() {
            tiles.forEach(function (t) { t.classList.remove('wc-tile-speaking'); });
            if (i >= tiles.length) return;
            var el = tiles[i++];
            el.classList.add('wc-tile-speaking');
            var cue = soundCueForGrapheme(el.textContent);
            if (!speakLocal(cue, { rate: slow ? 0.75 : 0.95, userInitiated: true, onend: function () { setTimeout(step, 200); } })) {
              setTimeout(step, 400);
            }
          }
          step();
        });
      }
      if (tilesWrap) {
        tilesWrap.addEventListener('click', function (e) {
          var el = e.target;
          if (!el || el === tilesWrap) return;
          var txt = String(el.textContent || '').trim();
          if (/^[a-z]{1,4}$/i.test(txt)) speakLocal(soundCueForGrapheme(txt), { rate: slow ? 0.75 : 0.95, userInitiated: true });
        });
      }
    }

    var exportBtn = d.getElementById('wc-export-student-refresher');
    if (exportBtn && exportBtn.dataset.diExportMounted !== '1') {
      exportBtn.dataset.diExportMounted = '1';
      exportBtn.addEventListener('click', function () {
        var wordsInput = d.getElementById('wc-words');
        var presetSel = d.getElementById('wc-preset');
        var langSel = d.getElementById('wc-home-lang');
        var chainStudio = root && root.AlloPacketChainTeach;
        var words = (chainStudio && typeof chainStudio.parseChainWords === 'function')
          ? chainStudio.parseChainWords(wordsInput ? wordsInput.value : '')
          : String((wordsInput && wordsInput.value) || '').split(/[\r\n,;->]+/).map(function (s) { return s.trim().toLowerCase(); }).filter(Boolean);
        if (words.length < 2) words = ['cat', 'chat', 'chap', 'chip', 'ship'];
        var title = (presetSel && presetSel.options && presetSel.selectedIndex >= 0 && presetSel.options[presetSel.selectedIndex].text) || 'Word Chaining Practice';
        var homeLang = langSel ? langSel.value : '';
        function finishExport() {
          var html = buildStudentChainRefresherHtml({
            title: title,
            words: words,
            includeModel: true,
            homeLang: homeLang
          });
          var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
          var url = URL.createObjectURL(blob);
          var a = d.createElement('a');
          a.href = url;
          a.download = 'word-chain-student-refresher.html';
          a.hidden = true;
          var okDl = false;
          try {
            d.body.appendChild(a);
            a.click();
            okDl = true;
          } finally {
            if (a.parentNode) a.parentNode.removeChild(a);
            setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, okDl ? 30000 : 0);
          }
          if (okDl) {
            var status = d.getElementById('wc-setup-status');
            if (status) status.textContent = 'Downloaded offline student refresher + practice file (word-chain-student-refresher.html).';
          }
        }
        var requiredDirKeys = ['di_model_intro', 'di_chain_swap', 'di_chain_blend', 'di_chain_retry'];
        var allReady = requiredDirKeys.every(function (k) { return hasLoadedClip('direction', k); })
          && words.every(function (w) { return hasLoadedClip('word', String(w || '').toLowerCase()); });
        if (allReady) {
          finishExport();
          return;
        }
        ensureShardIndex(d).then(function (idx) {
          var needed = Object.create(null);
          needed.chain = true;
          if (idx) {
            requiredDirKeys.forEach(function (k) {
              if (idx.directionToShard && idx.directionToShard[k]) needed[idx.directionToShard[k]] = true;
            });
            words.forEach(function (w) {
              var lw = String(w || '').toLowerCase();
              if (idx.wordToShard && idx.wordToShard[lw]) needed[idx.wordToShard[lw]] = true;
            });
          }
          return Promise.all(Object.keys(needed).map(function (sid) { return ensureShard(sid, d); }));
        }).then(finishExport, finishExport);
      });
    }
  }

  function normLookup(s) {
    return String(s || '').toLowerCase().replace(/___+/g, 'blank').replace(/[^a-z0-9]+/g, ' ').trim();
  }

  function normLookupWithSymbols(s) {
    return normLookup(
      String(s || '')
        .replace(/<\s*,\s*=\s*,\s*or\s*>/gi, ' less than equals or greater than ')
        .replace(/</g, ' less than ')
        .replace(/>/g, ' greater than ')
        .replace(/=/g, ' equals ')
    );
  }

  function normalizeSpokenMathText(raw, langCode, stationBilingual) {
    var s = String(raw || '').trim();
    if (!s) return '';
    var lang = String(langCode || 'en').trim().toLowerCase().split('-')[0] || 'en';
    var bi = stationBilingual || getStationBilingual();
    var mr = getMathRender();
    var prepped = s
      .replace(/_{2,}/g, ' blank ')
      .replace(/\u2192|->/g, ' to ');
    if (lang === 'en') {
      prepped = prepped
        .replace(/<\s*,\s*=\s*,\s*or\s*>/gi, ' less than, equals, or greater than ')
        .replace(/=\s*\?/g, ' equals what ');
    }
    if (mr && typeof mr.toSpokenMath === 'function') {
      return mr.toSpokenMath(prepped, lang, bi);
    }
    return prepped
      .replace(/\u00d7/g, ' times ')
      .replace(/\u00f7/g, ' divided by ')
      .replace(/\u2212/g, ' minus ')
      .replace(/\u2264/g, ' less than or equal to ')
      .replace(/\u2265/g, ' greater than or equal to ')
      .replace(/<\s*,\s*=\s*,\s*or\s*>/gi, ' less than, equals, or greater than ')
      .replace(/</g, ' less than ')
      .replace(/>/g, ' greater than ')
      .replace(/=\s*\?/g, ' equals what ')
      .replace(/=/g, ' equals ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function lookupRecordedUriForText(raw, bank, shardIndex) {
    var b = bank || getRecordedBank();
    var idx = b.textIndex || {};
    var idxKeys = Object.keys(idx);
    var shIdx = (shardIndex && shardIndex.textIndex) || (root && root.AlloPacketDiAudioShardIndex && root.AlloPacketDiAudioShardIndex.textIndex) || null;
    function resolveRef(ref) {
      if (!ref || typeof ref !== 'string') return '';
      var uri = ref.indexOf('w:') === 0 ? (b.words && b.words[ref.slice(2)]) : (b.directions && b.directions[ref.slice(2)]);
      return (typeof uri === 'string' && uri.indexOf('data:audio/') === 0) ? uri : '';
    }
    var candidates = [normLookup(raw)];
    var symNorm = normLookupWithSymbols(raw);
    if (symNorm && symNorm !== candidates[0]) candidates.push(symNorm);
    for (var ci = 0; ci < candidates.length; ci++) {
      var n = candidates[ci];
      if (!n) continue;
      if (idx[n]) {
        var u1 = resolveRef(idx[n]);
        if (u1) return { ref: idx[n], uri: u1 };
      }
      if (shIdx && shIdx[n] && shIdx[n].ref) {
        var uIdx = resolveRef(shIdx[n].ref);
        if (uIdx) return { ref: shIdx[n].ref, uri: uIdx };
      }
      if (b.words && b.words[n]) {
        var u2 = resolveRef('w:' + n);
        if (u2) return { ref: 'w:' + n, uri: u2 };
      }
      for (var i = 0; i < idxKeys.length; i++) {
        var k = idxKeys[i];
        if (k.length >= 16 && (n.indexOf(k) >= 0 || k.indexOf(n) >= 0)) {
          var u3 = resolveRef(idx[k]);
          if (u3) return { ref: idx[k], uri: u3 };
        }
      }
    }
    return null;
  }

  function findRecordedClipsForTexts(texts) {
    var bank = getRecordedBank();
    var uris = [];
    var seen = Object.create(null);
    (texts || []).forEach(function (raw) {
      var hit = lookupRecordedUriForText(raw, bank);
      if (hit && hit.uri && !seen[hit.ref]) {
        seen[hit.ref] = true;
        uris.push(hit.uri);
      }
    });
    return uris;
  }

  function buildSpeakPlan(texts, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var lang = String(o.lang || 'en').trim().toLowerCase().split('-')[0] || 'en';
    var useEnglishClips = !lang || lang === 'en';
    var bi = o.stationBilingual || getStationBilingual();
    var bank = getRecordedBank();
    var seenRef = Object.create(null);
    var plan = [];
    (texts || []).forEach(function (raw) {
      var trimmed = String(raw || '').trim();
      if (!trimmed) return;
      var hit = useEnglishClips ? lookupRecordedUriForText(trimmed, bank) : null;
      if (hit && hit.uri) {
        if (!seenRef[hit.ref]) {
          seenRef[hit.ref] = true;
          plan.push({ kind: 'audio', uri: hit.uri, text: trimmed, lang: 'en' });
        }
      } else {
        var spoken = normalizeSpokenMathText(trimmed, lang, bi);
        if (spoken) plan.push({ kind: 'tts', text: spoken, lang: lang });
      }
    });
    return plan;
  }

  function playSpeakPlan(plan, rate, onDone, opts) {
    if (!plan || !plan.length) { if (onDone) onDone({ playedAny: false, ttsFailed: false }); return false; }
    var o = opts && typeof opts === 'object' ? opts : {};
    var defaultLang = String(o.lang || 'en').trim().toLowerCase().split('-')[0] || 'en';
    var i = 0;
    var r = Number(rate) > 0 ? Number(rate) : 1.0;
    var playedAny = false;
    var ttsFailed = false;
    function next() {
      if (i >= plan.length) { if (onDone) onDone({ playedAny: playedAny, ttsFailed: ttsFailed }); return; }
      var step = plan[i++];
      if (step.kind === 'audio') {
        if (playRecordedUri(step.uri, { rate: r, onend: next })) {
          playedAny = true;
        } else {
          next();
        }
      } else {
        if (speakLocal(step.text, { rate: r, lang: step.lang || defaultLang, cancel: false, onend: next })) {
          playedAny = true;
        } else {
          ttsFailed = true;
          next();
        }
      }
    }
    next();
    return playedAny;
  }

  function findShardIdsForTexts(texts, index) {
    if (!index) return [];
    var idx = index.textIndex || {};
    var wordMap = index.wordToShard || {};
    var idxKeys = Object.keys(idx);
    var seen = Object.create(null);
    var out = [];
    function add(sid) {
      if (sid && !seen[sid] && sid !== '__proto__' && sid !== 'constructor' && sid !== 'prototype') {
        seen[sid] = true;
        out.push(sid);
      }
    }
    (texts || []).forEach(function (raw) {
      var candidates = [normLookup(raw)];
      var symNorm = normLookupWithSymbols(raw);
      if (symNorm && symNorm !== candidates[0]) candidates.push(symNorm);
      for (var ci = 0; ci < candidates.length; ci++) {
        var n = candidates[ci];
        if (!n) continue;
        if (idx[n] && idx[n].shard) { add(idx[n].shard); return; }
        if (wordMap[n]) { add(wordMap[n]); return; }
        for (var i = 0; i < idxKeys.length; i++) {
          var k = idxKeys[i];
          if (k.length >= 16 && (n.indexOf(k) >= 0 || k.indexOf(n) >= 0)) {
            if (idx[k] && idx[k].shard) add(idx[k].shard);
            return;
          }
        }
      }
    });
    return out;
  }

  function playRecordedSequence(uris, rate, onDone) {
    if (!uris || !uris.length) { if (onDone) onDone(); return false; }
    var i = 0;
    function next() {
      if (i >= uris.length) { if (onDone) onDone(); return; }
      playRecordedUri(uris[i++], { rate: rate || 1.0, onend: next });
    }
    next();
    return true;
  }

  function mountGenericDiAudio(doc) {
    var d = doc || (root && root.document);
    if (!d || !d.querySelectorAll) return;
    var btns = d.querySelectorAll('[data-speak-prompt="1"]');
    Array.prototype.forEach.call(btns, function (btn) {
      if (!btn || btn.dataset.diBankWired === '1') return;
      btn.dataset.diBankWired = '1';
      var origLabel = String(btn.textContent || '');
      var swapLabel = /^Read aloud \(S\)$/i.test(origLabel.trim());
      function setActiveUi(on) {
        btn.setAttribute('aria-pressed', String(!!on));
        if (swapLabel) btn.textContent = on ? 'Stop audio (S)' : 'Read aloud (S)';
      }
      function ensureStatusEl() {
        var parent = btn.parentNode;
        if (!parent || typeof d.createElement !== 'function') return null;
        var existing = parent.querySelector && parent.querySelector('[data-di-audio-status="1"]');
        if (existing) return existing;
        var sEl = d.createElement('span');
        sEl.className = 'hint di-audio-status';
        sEl.setAttribute('data-di-audio-status', '1');
        sEl.setAttribute('role', 'status');
        sEl.setAttribute('aria-live', 'polite');
        sEl.hidden = true;
        parent.appendChild(sEl);
        return sEl;
      }
      function setStatusMsg(msg) {
        var sEl = ensureStatusEl();
        if (!sEl) return;
        sEl.textContent = msg || '';
        sEl.hidden = !msg;
      }
      function collectTargetTexts() {
        if (typeof btn._alloGetSpeakTexts === 'function') {
          var custom = btn._alloGetSpeakTexts();
          if (Array.isArray(custom)) return custom.map(function (s) { return String(s || '').trim(); }).filter(Boolean);
          if (typeof custom === 'string' && custom.trim()) return [custom.trim()];
        }
        var ids = String(btn.getAttribute('data-speak-targets') || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
        return ids.map(function (id) {
          var el = d.getElementById(id);
          if (!el) return '';
          var hidden = el.hidden || (el.closest && el.closest('[hidden]'));
          return hidden ? '' : String(el.textContent || '').trim();
        }).filter(Boolean);
      }
      function runPlan(texts, token) {
        if (token !== pendingPlayToken) { setActiveUi(false); return; }
        var activeLang = detectActiveStudioLang(d, btn);
        var planOpts = { lang: activeLang, stationBilingual: getStationBilingual() };
        var plan = buildSpeakPlan(texts, planOpts);
        if (!plan.length) { setActiveUi(false); return; }
        setStatusMsg('');
        playSpeakPlan(plan, 1.0, function (res) {
          if (token === pendingPlayToken) {
            setActiveUi(false);
            if (res && !res.playedAny && res.ttsFailed) {
              setStatusMsg('No offline on-device voice available on this device.');
            }
          }
        }, planOpts);
      }
      btn.addEventListener('click', function (ev) {
        var ids = String(btn.getAttribute('data-speak-targets') || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
        var texts = ids.map(function (id) {
          var el = d.getElementById(id);
          return el && !el.hidden ? String(el.textContent || '').trim() : '';
        }).filter(Boolean);
        var textSig = texts.join('\n');
        if (btn.getAttribute('aria-pressed') === 'true' && (activeAudioEl || pendingPlayToken > 0)) {
          pendingPlayToken++;
          stopAudio();
          if (btn.dataset.diSpokenText === textSig) {
            btn.setAttribute('aria-pressed', 'false');
            btn.dataset.diSpokenText = '';
            ev.stopImmediatePropagation();
            return;
          }
        }
        btn.dataset.diSpokenText = textSig;
        var uris = findRecordedClipsForTexts(texts);
        if (uris.length) {
          ev.stopImmediatePropagation();
          btn.setAttribute('aria-pressed', 'true');
          playRecordedSequence(uris, 1.0, function () { btn.setAttribute('aria-pressed', 'false'); });
          return;
        }
        // Check if every segment that could match a recorded clip is already loaded
        var preloadedIdx = root && root.AlloPacketDiAudioShardIndex && Array.isArray(root.AlloPacketDiAudioShardIndex.shards)
          ? root.AlloPacketDiAudioShardIndex
          : null;
        if (preloadedIdx) {
          var matchIds = findShardIdsForTexts(texts, preloadedIdx);
          if (!matchIds.length) {
            runPlan(texts, token);
            return;
          }
          Promise.all(matchIds.map(function (sid) { return ensureShard(sid, d); })).then(function () {
            runPlan(texts, token);
          }, function () {
            runPlan(texts, token);
          });
          return;
        }
        // If clips already loaded in bank (preloaded back-compat) and no uncached index needed
        var loadedHits = findRecordedClipsForTexts(texts);
        if (loadedHits.length === texts.length) {
          runPlan(texts, token);
          return;
        }
        ensureShardIndex(d).then(function (idx) {
          if (token !== pendingPlayToken) { setActiveUi(false); return; }
          var sids = findShardIdsForTexts(texts, idx);
          if (!sids.length) {
            runPlan(texts, token);
            return;
          }
          return Promise.all(sids.map(function (sid) { return ensureShard(sid, d); })).then(function () {
            runPlan(texts, token);
          });
        }).catch(function () {
          runPlan(texts, token);
        });
      }, true);
    });
  }

  var api = {
    GRAPHEME_SOUND_MAP: GRAPHEME_SOUND_MAP,
    soundCueForGrapheme: soundCueForGrapheme,
    detectActiveStudioLang: detectActiveStudioLang,
    pickLocalVoice: pickLocalVoice,
    speakLocal: speakLocal,
    findRecordedClipsForTexts: findRecordedClipsForTexts,
    findShardIdsForTexts: findShardIdsForTexts,
    buildSpeakPlan: buildSpeakPlan,
    playSpeakPlan: playSpeakPlan,
    normalizeSpokenMathText: normalizeSpokenMathText,
    ensureShardIndex: ensureShardIndex,
    ensureShard: ensureShard,
    buildStudentChainRefresherHtml: buildStudentChainRefresherHtml,
    mountChainTeachAudio: mountChainTeachAudio,
    mountGenericDiAudio: mountGenericDiAudio
  };

  if (root) {
    root.AlloPacketDiAudioRefresher = api;
    if (root.document && typeof root.document.addEventListener === 'function') {
      var boot = function () {
        mountChainTeachAudio(root.document);
        mountGenericDiAudio(root.document);
      };
      if (root.document.readyState === 'loading') {
        root.document.addEventListener('DOMContentLoaded', boot);
      } else {
        boot();
      }
    }
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
