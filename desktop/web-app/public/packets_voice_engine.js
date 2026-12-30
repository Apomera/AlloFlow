// Voice helper for packets-voice.html and packets-read-along.html.
(function (win) {
  'use strict';
  function isFn(x) { return typeof x === 'function'; }
  if (!win || (typeof win !== 'object' && !isFn(win))) return;
  var doc = win.document, P = Promise;
  var KIT = 'packets_audio_kit.js', HOST = 'runtime_graph_host.js';
  var VOICE_FILES = [KIT, 'runtime_graph_delivery_policy.js', HOST];
  var LOADER = 'kokoro_tts_loader.js', FAST = 'kokoro_fast_tts_loader.js', PIPER = 'piper_tts_loader.js';
  function nul() { return Object.create(null); }
  function kit() { return win.AlloPacketAudioKit || null; }
  function setT(fn, ms) { return (win.setTimeout || setTimeout)(fn, ms); }
  function clrT(id) { if (id != null) (win.clearTimeout || clearTimeout)(id); }
  function partErr(s, src) { return new Error('A part of the page ' + s + ': ' + src + '.'); }
  function listErr(s) { return new Error('The list of voice files ' + s + '.'); }
  function voiceErr(s, k, v) {
    var err = new Error('The voice ' + s);
    if (k) err[k] = v;
    return err;
  }
  function abortErr() { return voiceErr('was stopped.', 'name', 'AbortError'); }
  function badSound() { return voiceErr('gave a sound this page cannot keep.', 'code', 'bad_sound'); }
  function kokoro(fast) { return fast ? win._kokoroFastTTS : win._kokoroTTS; }
  function usable(t) { return !!(t && isFn(t.init) && isFn(t.speak) && t.ready !== false); }
  function loaded(src) {
    if (src === KIT) return !!kit();
    if (src === HOST) return isFn(win._alloInstallRuntimeGraphHost);
    if (src === LOADER || src === FAST || src === PIPER) {
      var t = src === PIPER ? win._piperTTS : kokoro(src === FAST);
      return t && isFn(t.init);
    }
    return true;
  }
  var ready = nul(), getting = nul(), added = nul();

  function addScript(src) {
    if (added[src] === true) {
      if (loaded(src)) return P.resolve();
      delete added[src];
    }
    if (added[src]) return added[src];
    var settled = false;
    var p = new P(function (res, rej) {
      var s, tmr;
      function finish(err) {
        if (settled) return;
        settled = true;
        clrT(tmr);
        if (s) s.onload = s.onerror = null;
        if (!err) { added[src] = true; res(); return; }
        delete added[src];
        try { if (s && s.parentNode) s.parentNode.removeChild(s); } catch (_) {}
        rej(err);
      }
      function missing() { finish(partErr('did not arrive', src)); }
      try {
        s = doc.createElement('script');
        s.src = src;
        tmr = setT(function () { finish(partErr('timed out', src)); }, 15000);
        s.onload = function () {
          if (settled) return;
          if (loaded(src)) finish();
          else finish(src === LOADER && win.__kokoroTTSUnavailableReason
            ? voiceErr('cannot run in this browser.') : partErr('did not start', src));
        };
        s.onerror = missing;
        (doc.head || doc.documentElement).appendChild(s);
      } catch (_) { missing(); }
    });
    if (!settled) added[src] = p;
    return p;
  }

  var catDone = null;
  function fetchCatalog() {
    if (catDone) return catDone;
    if (!isFn(win.fetch)) return P.reject(listErr('did not arrive'));
    var ctrl = isFn(win.AbortController) ? new win.AbortController() : null;
    var opts = { cache: 'no-cache' };
    if (ctrl) opts.signal = ctrl.signal;
    var request = P.resolve().then(function () {
      return win.fetch('engine_runtime_integrity.json', opts);
    }).then(function (r) {
      if (!r || !r.ok) throw listErr('did not arrive');
      return r.json();
    });
    catDone = raceWait(request, null, 15000, function () {
      if (ctrl) try { ctrl.abort(); } catch (_) {}
      return listErr('timed out');
    }).catch(function (err) { catDone = null; throw err; });
    return catDone;
  }

  function raceWait(pr, sig, ms, timeout) {
    if (sig && sig.aborted) return P.reject(abortErr());
    return new P(function (res, rej) {
      var done = false;
      function finish(fn, value) {
        if (done) return;
        done = true;
        clrT(tmr);
        if (sig && isFn(sig.removeEventListener)) try { sig.removeEventListener('abort', onAbort); } catch (_) {}
        fn(value);
      }
      function onAbort() { finish(rej, abortErr()); }
      if (sig && isFn(sig.addEventListener)) sig.addEventListener('abort', onAbort, { once: true });
      var tmr = setT(function () {
        finish(rej, timeout ? timeout() : voiceErr('took too long to answer.', 'code', 'timeout'));
      }, ms);
      P.resolve(pr).then(function (v) {
        if (sig && sig.aborted) onAbort();
        else finish(res, v);
      }, function (e) { finish(rej, e); });
    });
  }

  function isOfflineOnly() {
    if (!doc || !isFn(doc.querySelector)) return false;
    var meta = doc.querySelector('meta[name="alloflow-offline-only"]');
    return !!(meta && String(meta.getAttribute('content') || '').trim() === '1');
  }
  function isFastKey(l) { return /^(en-fast|[ab][fm]_[a-z0-9_]+_fast)$/i.test(String(l)); }
  function baseLang(l) {
    var s = String(l || 'en').toLowerCase();
    return s === 'en-fast' ? 'af_heart_fast' : isFastKey(s) ? s : s.split('-')[0];
  }
  function isReady(l) {
    var lang = baseLang(l);
    if (!ready[lang]) return false;
    if (lang === 'en') return usable(kokoro(false));
    if (!isFastKey(lang)) return !!(win._piperTTS && win._piperTTS.isLanguageReady(lang));
    var t = kokoro(true);
    return usable(t) && (!isFn(t.isVoiceReady) || t.isVoiceReady(lang));
  }

  function get(onProg, lng) {
    var lang = baseLang(lng), fast = isFastKey(lang), piper = !fast && lang !== 'en';
    if (!fast && !/^[a-z]{2,3}$/.test(lang)) return P.reject(voiceErr('language is invalid.'));
    if (isOfflineOnly() && !fast) return P.reject(voiceErr('download from Hugging Face is turned off on this air-gapped site.'));
    if (isReady(lang)) return P.resolve(true);
    if (getting[lang]) return getting[lang];
    var chain = P.resolve();
    VOICE_FILES.forEach(function (src) {
      chain = chain.then(function () { return addScript(src); });
    });
    return (getting[lang] = chain.then(fetchCatalog).then(function (cat) {
      if (!isFn(win._alloInstallRuntimeGraphHost)) throw voiceErr('could not be started in this browser.');
      if (!isFn(piper ? win.__alloLoadVerifiedRuntime : win.__alloCreateVerifiedWorker)) win._alloInstallRuntimeGraphHost(cat, win);
      return addScript(piper ? PIPER : fast ? FAST : LOADER);
    }).then(function () {
      if (piper) {
        if (!win._piperTTS || !win._piperTTS.supportsLanguage(lang)) throw new Error('The Piper voice is unavailable for this language.');
        return win._piperTTS.init(lang, onProg);
      }
      var eng = kokoro(fast);
      var why = fast ? win.__kokoroFastTTSUnavailableReason : win.__kokoroTTSUnavailableReason;
      if (!eng || !isFn(eng.init)) throw voiceErr(why ? 'cannot run in this browser.' : 'could not be started in this browser.');
      return fast ? eng.init(onProg, lang) : eng.init(onProg);
    }).then(function (ok) {
      if (ok === false || !(piper ? win._piperTTS.isLanguageReady(lang) : usable(kokoro(fast)))) throw voiceErr('did not start. Check the connection and try again.');
      return (ready[lang] = true);
    }).finally(function () { delete getting[lang]; }));
  }

  var MAX_WAV = 20 * 1024 * 1024;
  function f4(b, i) { return String.fromCharCode(b[i], b[i + 1], b[i + 2], b[i + 3]); }
  function speak(text, voice, opts) {
    var o = opts || {}, sig = o.signal, ms = Number(o.timeoutMs);
    if (!(ms > 0)) ms = 60000;
    var fast = isFastKey(voice), piper = !fast && /^piper_([a-z]{2,3})$/.exec(voice);
    var lang = fast ? baseLang(voice) : piper ? piper[1] : 'en';
    if (!isReady(lang)) return P.reject(voiceErr('is not ready.'));
    if (sig && sig.aborted) return P.reject(abortErr());
    return raceWait(P.resolve().then(function () {
      var t = piper ? win._piperTTS : kokoro(fast);
      var args = { force: true, signal: sig };
      if (fast) args.wordRecipe = o.word === true ? { id: 'v1' } : undefined;
      else if (!piper) args.word = o.word === true;
      return t.speak(text, fast || piper ? lang : voice || 'af_heart', 1, args);
    }), sig, ms).then(function (url) {
      if (sig && sig.aborted) throw abortErr();
      if (!url) throw voiceErr('gave no sound.', 'code', 'no_sound');
      if (typeof url !== 'string' || !/^(?:blob|data):/i.test(url)) throw badSound();
      if (/^data:/i.test(url)) { var k = kit(), dec = k && k.fromDataUri ? k.fromDataUri(url) : null; if (!dec) throw badSound(); return dec; }
      if (!isFn(win.fetch)) throw voiceErr('audio could not be read.');
      var real = sig && win.AbortSignal && sig instanceof win.AbortSignal;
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

  function need(name) {
    return function () {
      var k = kit();
      if (!k || !isFn(k[name])) throw new Error('The sound helpers did not arrive.');
      return k[name].apply(k, arguments);
    };
  }
  function getMp3() {
    return (kit() ? P.resolve() : addScript(KIT)).then(function () {
      var k = kit();
      return k && isFn(k.getMp3) ? k.getMp3() : false;
    }, function () { return false; });
  }
  win.AlloPacketVoiceEngine = {
    get: get, isReady: isReady, isOfflineOnly: isOfflineOnly, speak: speak, getMp3: getMp3,
    wavInfo: need('wavInfo'), wavMs: need('wavMs'), toDataUri: need('toDataUri'), wavToMp3: need('wavToMp3')
  };
})(typeof window === 'object' && window ? window : (typeof globalThis === 'object' && globalThis ? globalThis : null));
