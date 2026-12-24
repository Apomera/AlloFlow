// Voice helper for packets-voice.html and packets-read-along.html.
(function (win) {
  'use strict';
  var isFn = function (x) { return typeof x === 'function'; };
  if (!win || (typeof win !== 'object' && !isFn(win))) return;
  var doc = win.document || null, P = Promise, nul = function () { return Object.create(null); };
  var VOICE_FILES = ['packets_audio_kit.js', 'runtime_graph_delivery_policy.js', 'runtime_graph_host.js'];
  var CATALOG = 'engine_runtime_integrity.json', LOADER = 'kokoro_tts_loader.js', FAST_LOADER = 'kokoro_fast_tts_loader.js';
  var kit = function () { return win.AlloPacketAudioKit || null; };
  var setT = function (fn, ms) { return (win.setTimeout || setTimeout)(fn, ms); };
  var clrT = function (id) { if (id != null) (win.clearTimeout || clearTimeout)(id); };
  var mkErr = function (msg, k, v) { var e = new Error(msg); if (k) e[k] = v; return e; };
  var partErr = function (s, src) { return mkErr('A part of the page ' + s + ': ' + src + '.'); };
  var listErr = function (s) { return mkErr('The list of voice files ' + s + '.'); };
  var voiceErr = function (s, k, v) { return mkErr('The voice ' + s, k, v); };
  var abortErr = function () { return voiceErr('was stopped.', 'name', 'AbortError'); };
  var badSound = function () { return voiceErr('gave a sound this page cannot keep.', 'code', 'bad_sound'); };
  var EXPECT = {
    'packets_audio_kit.js': function () { return !!win.AlloPacketAudioKit; },
    'runtime_graph_host.js': function () { return isFn(win._alloInstallRuntimeGraphHost); },
    'kokoro_tts_loader.js': function () { return !!(win._kokoroTTS && isFn(win._kokoroTTS.init)); },
    'kokoro_fast_tts_loader.js': function () { return !!(win._kokoroFastTTS && isFn(win._kokoroFastTTS.init)); },
    'piper_tts_loader.js': function () { return !!(win._piperTTS && isFn(win._piperTTS.init)); },
  };
  var usable = function () { var t = win._kokoroTTS; return !!(t && isFn(t.init) && isFn(t.speak) && t.ready !== false); };
  var usableFast = function () { var t = win._kokoroFastTTS; return !!(t && isFn(t.init) && isFn(t.speak) && t.ready !== false); };
  var ready = nul(), getting = nul(), added = nul();

  function addScript(src) {
    var ok = EXPECT[src];
    if (added[src] === true) { if (!ok || ok()) return P.resolve(); delete added[src]; }
    if (added[src]) return added[src];
    if (!doc || !isFn(doc.createElement)) return P.reject(partErr('did not arrive', src));
    var settled = false;
    var p = new P(function (res, rej) {
      var s = null, done = false, tmr = null;
      var fail = function (err) {
        if (done) return;
        done = settled = true; clrT(tmr); tmr = null;
        if (s) s.onload = s.onerror = null;
        delete added[src];
        try { if (s && s.parentNode) s.parentNode.removeChild(s); } catch (_) {}
        rej(err);
      };
      try {
        s = doc.createElement('script'); s.src = src;
        tmr = setT(function () { fail(partErr('timed out', src)); }, 15000);
        s.onload = function () {
          if (done) return;
          if (ok && !ok()) { fail(src === LOADER && win.__kokoroTTSUnavailableReason ? voiceErr('cannot run in this browser.') : partErr('did not start', src)); return; }
          done = settled = true; clrT(tmr); tmr = null; s.onload = s.onerror = null; added[src] = true; res();
        };
        s.onerror = function () { fail(partErr('did not arrive', src)); };
        var host = doc.head || doc.documentElement;
        if (!host) { fail(partErr('did not arrive', src)); return; }
        host.appendChild(s);
      } catch (_) { fail(partErr('did not arrive', src)); }
    });
    if (!settled) added[src] = p;
    return p;
  }

  var catDone = null;
  function fetchCatalog() {
    if (catDone) return catDone;
    if (!isFn(win.fetch)) return P.reject(listErr('did not arrive'));
    var ctrl = isFn(win.AbortController) ? new win.AbortController() : null, timed = false;
    return (catDone = new P(function (res, rej) {
      var done = false;
      var fin = function (fn, v, e) { clrT(tmr); tmr = null; if (!done) { done = true; if (e) catDone = null; fn(v); } };
      var tmr = setT(function () { timed = true; if (ctrl) try { ctrl.abort(); } catch (_) {} fin(rej, listErr('timed out'), 1); }, 15000);
      P.resolve().then(function () { return win.fetch(CATALOG, ctrl ? { cache: 'no-cache', signal: ctrl.signal } : { cache: 'no-cache' }); }).then(function (r) {
        if (!r || !r.ok) throw listErr('did not arrive');
        return r.json();
      }).then(function (d) { fin(res, d); }, function (err) { fin(rej, timed ? listErr('timed out') : err, 1); });
    }));
  }

  function raceWait(pr, sig, ms) {
    if (sig && sig.aborted) return P.reject(abortErr());
    return new P(function (res, rej) {
      var done = false, tmr = null;
      var clean = function () { clrT(tmr); tmr = null; if (sig && isFn(sig.removeEventListener)) try { sig.removeEventListener('abort', onAbort); } catch (_) {} };
      var fin = function (fn, v) { if (!done) { done = true; clean(); fn(v); } };
      var onAbort = function () { fin(rej, abortErr()); };
      if (sig && isFn(sig.addEventListener)) sig.addEventListener('abort', onAbort, { once: true });
      if (ms > 0) tmr = setT(function () { fin(rej, voiceErr('took too long to answer.', 'code', 'timeout')); }, ms);
      P.resolve(pr).then(function (v) { fin(sig && sig.aborted ? rej : res, sig && sig.aborted ? abortErr() : v); }, function (e) { fin(rej, e); });
    });
  }

  function isFastKey(l) { var s = String(l || '').toLowerCase(); return s === 'en-fast' || /^(?:af_|am_|bf_|bm_)[a-z0-9_]+_fast$/.test(s); }
  function baseLang(l) { var s = String(l || 'en').toLowerCase(); return s === 'en-fast' ? 'af_heart_fast' : (isFastKey(s) ? s : s.split('-')[0]); }
  function isReady(l) {
    var lang = baseLang(l), fast = isFastKey(lang);
    return fast ? (!!ready[lang] && usableFast() && (!isFn(win._kokoroFastTTS.isVoiceReady) || win._kokoroFastTTS.isVoiceReady(lang)))
      : (!!ready[lang] && (lang === 'en' ? usable() : !!(win._piperTTS && win._piperTTS.isLanguageReady(lang))));
  }

  function get(onProg, lng) {
    var lang = baseLang(lng), fast = isFastKey(lang), en = lang === 'en';
    if (!fast && !/^[a-z]{2,3}$/.test(lang)) return P.reject(voiceErr('language is invalid.'));
    if (isReady(lang)) return P.resolve(true);
    if (getting[lang]) return getting[lang];
    var chain = P.resolve();
    VOICE_FILES.forEach(function (src) { chain = chain.then(function () { return addScript(src); }); });
    return (getting[lang] = chain.then(fetchCatalog).then(function (cat) {
      if (!isFn(win._alloInstallRuntimeGraphHost)) throw voiceErr('could not be started in this browser.');
      if (!isFn((en || fast) ? win.__alloCreateVerifiedWorker : win.__alloLoadVerifiedRuntime)) win._alloInstallRuntimeGraphHost(cat, win);
      return addScript(fast ? FAST_LOADER : (en ? LOADER : 'piper_tts_loader.js'));
    }).then(function () {
      if (!en && !fast) {
        if (!win._piperTTS || !win._piperTTS.supportsLanguage(lang)) throw mkErr('The Piper voice is unavailable for this language.');
        return win._piperTTS.init(lang, onProg);
      }
      var eng = fast ? win._kokoroFastTTS : win._kokoroTTS;
      var why = fast ? win.__kokoroFastTTSUnavailableReason : win.__kokoroTTSUnavailableReason;
      if (!eng || !isFn(eng.init)) throw voiceErr(why ? 'cannot run in this browser.' : 'could not be started in this browser.');
      return fast ? eng.init(onProg, lang) : eng.init(onProg);
    }).then(function (ok) {
      if (ok === false || !(fast ? usableFast() : (en ? usable() : win._piperTTS.isLanguageReady(lang)))) throw voiceErr('did not start. Check the connection and try again.');
      return (ready[lang] = true);
    }).finally(function () { delete getting[lang]; }));
  }

  var MAX_WAV = 20 * 1024 * 1024;
  var f4 = function (b, i) { return String.fromCharCode(b[i], b[i + 1], b[i + 2], b[i + 3]); };
  function speak(text, voice, opts) {
    var o = opts || {}, sig = o.signal, ms = Number(o.timeoutMs) > 0 ? Number(o.timeoutMs) : 60000;
    var fast = isFastKey(voice), fvid = fast ? baseLang(voice) : '';
    var piper = !fast && /^piper_([a-z]{2,3})$/.exec(voice);
    if (!isReady(fast ? fvid : (piper ? piper[1] : 'en'))) return P.reject(voiceErr('is not ready.'));
    if (sig && sig.aborted) return P.reject(abortErr());
    return raceWait(P.resolve().then(function () {
      return fast ? win._kokoroFastTTS.speak(text, fvid, 1, { wordRecipe: o.word === true ? { id: 'v1' } : undefined, force: true, signal: sig })
        : piper ? win._piperTTS.speak(text, piper[1], 1, { force: true, signal: sig })
        : win._kokoroTTS.speak(text, voice || 'af_heart', 1, { word: o.word === true, force: true, signal: sig });
    }), sig, ms).then(function (url) {
      if (sig && sig.aborted) throw abortErr();
      if (!url) throw voiceErr('gave no sound.', 'code', 'no_sound');
      if (typeof url !== 'string' || !/^(?:blob|data):/i.test(url)) throw badSound();
      if (/^data:/i.test(url)) { var k = kit(), dec = k && k.fromDataUri ? k.fromDataUri(url) : null; if (!dec) throw badSound(); return dec; }
      if (!isFn(win.fetch)) throw voiceErr('audio could not be read.');
      var real = !!(sig && win.AbortSignal && sig instanceof win.AbortSignal);
      return raceWait((real ? win.fetch(url, { signal: sig }) : win.fetch(url)).then(function (r) {
        if (!r || r.ok === false || !isFn(r.arrayBuffer)) throw voiceErr('audio could not be read.');
        var cl = Number(r.headers && isFn(r.headers.get) ? r.headers.get('content-length') : NaN);
        if (isFinite(cl) && cl > MAX_WAV) throw badSound();
        return r.arrayBuffer();
      }), sig, ms).then(function (buf) { return new Uint8Array(buf); });
    }).then(function (b) {
      if (sig && sig.aborted) throw abortErr();
      var k = kit(), info = k && k.wavInfo ? k.wavInfo(b) : null;
      if (!b || b.length < 44 || b.length > MAX_WAV || f4(b, 0) !== 'RIFF' || f4(b, 8) !== 'WAVE' || (k && (!info || !(info.size > 0) || !(info.byteRate > 0)))) throw badSound();
      return b;
    });
  }

  var need = function (n) { return function () { var k = kit(); if (!k || !isFn(k[n])) throw mkErr('The sound helpers did not arrive.'); return k[n].apply(k, arguments); }; };
  var wavInfo = need('wavInfo'), wavMs = need('wavMs'), toDataUri = need('toDataUri'), wavToMp3 = need('wavToMp3');
  function getMp3() {
    var lk = kit() ? P.resolve() : addScript('packets_audio_kit.js');
    return lk.then(function () { return kit() && isFn(kit().getMp3) ? kit().getMp3() : false; }, function () { return false; });
  }

  win.AlloPacketVoiceEngine = { get: get, isReady: isReady, speak: speak, wavInfo: wavInfo, wavMs: wavMs, toDataUri: toDataUri, getMp3: getMp3, wavToMp3: wavToMp3 };
})(typeof window === 'object' && window ? window : (typeof globalThis === 'object' && globalThis ? globalThis : null));
