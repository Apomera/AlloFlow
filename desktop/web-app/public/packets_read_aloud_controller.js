// Unified Karaoke Read-Aloud Controller for AlloFlow Packets (zero AI, strict-CSP, pure DOM).
// Provides shared Pause/Resume, speed presets (0.75x / 0.9x / 1.0x / 1.15x + UDL 0.85x sync),
// syllable/character-weighted word highlighting, Space/Escape controls, pagehide cleanup,
// and automatic Screen-Reader Quiet Mode (data-udl-sr-quiet="1") compliance.
(function (root) {
  'use strict';

  var RATES = [0.75, 0.9, 1.0, 1.15];

  function clampRate(rate) {
    var n = Number(rate);
    if (!Number.isFinite(n) || n <= 0) return 1.0;
    return Math.max(0.5, Math.min(2.0, Math.round(n * 100) / 100));
  }

  function isScreenReaderQuiet(doc) {
    try {
      var d = doc || (typeof document !== 'undefined' ? document : null);
      return !!(d && d.documentElement && d.documentElement.getAttribute('data-udl-sr-quiet') === '1');
    } catch (_) {
      return false;
    }
  }

  function isSlowVoicePref(doc) {
    try {
      var d = doc || (typeof document !== 'undefined' ? document : null);
      return !!(d && d.documentElement && d.documentElement.getAttribute('data-udl-slow') === '1');
    } catch (_) {
      return false;
    }
  }

  function tokenizeWords(text) {
    var raw = String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
    if (!raw) return [];
    var parts = raw.split(' ');
    var tokens = [];
    var charOffset = 0;
    for (var i = 0; i < parts.length; i++) {
      var w = parts[i];
      var clean = w.replace(/[^A-Za-z0-9\u00C0-\u024F\u0600-\u06FF]/g, '');
      var weight = Math.max(1.5, clean.length || 2);
      if (/[.!?]$/.test(w)) weight += 2.2;
      else if (/[,;:]$/.test(w)) weight += 1.1;
      tokens.push({ index: i, word: w, charStart: charOffset, charEnd: charOffset + w.length, weight: weight });
      charOffset += w.length + 1;
    }
    var totalW = tokens.reduce(function (acc, t) { return acc + t.weight; }, 0) || 1;
    var acc = 0;
    for (var j = 0; j < tokens.length; j++) {
      tokens[j].startRatio = acc / totalW;
      acc += tokens[j].weight;
      tokens[j].endRatio = acc / totalW;
    }
    return tokens;
  }

  function findWordIndexAtRatio(tokens, ratio) {
    if (!Array.isArray(tokens) || !tokens.length) return -1;
    var r = Math.max(0, Math.min(1, Number(ratio) || 0));
    for (var i = 0; i < tokens.length; i++) {
      if (r < tokens[i].endRatio || i === tokens.length - 1) return i;
    }
    return tokens.length - 1;
  }

  function createController(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var win = opts.window || (typeof window !== 'undefined' ? window : root);
    var doc = opts.document || (win && win.document) || (typeof document !== 'undefined' ? document : null);
    var state = 'idle'; // idle | playing | paused | stopped
    var rate = opts.rate != null ? clampRate(opts.rate) : (isSlowVoicePref(doc) ? 0.85 : 1.0);
    var queue = [];
    var itemIdx = 0;
    var activeAudio = null;
    var activeTimer = null;
    var activeRunId = 0;
    var pausedElapsedMs = 0;
    var segmentStartMs = 0;
    var activeTokens = [];
    var activeEstMs = 0;
    var activeWordIdx = -1;
    var callbacks = {
      onStateChange: typeof opts.onStateChange === 'function' ? opts.onStateChange : null,
      onHighlight: typeof opts.onHighlight === 'function' ? opts.onHighlight : null,
      onComplete: typeof opts.onComplete === 'function' ? opts.onComplete : null,
      onBlocked: typeof opts.onBlocked === 'function' ? opts.onBlocked : null,
    };

    function emitState(next) {
      state = next;
      if (callbacks.onStateChange) {
        try { callbacks.onStateChange(getState()); } catch (_) {}
      }
    }

    function emitHighlight(idx, wordIdx) {
      var item = queue[idx];
      var tok = (wordIdx >= 0 && activeTokens[wordIdx]) ? activeTokens[wordIdx] : null;
      activeWordIdx = wordIdx;
      if (callbacks.onHighlight) {
        try {
          callbacks.onHighlight({
            itemIndex: idx,
            wordIndex: wordIdx,
            word: tok ? tok.word : '',
            text: item ? item.text : '',
            progress: tok ? tok.endRatio : 0,
            totalItems: queue.length,
          });
        } catch (_) {}
      }
    }

    function clearTimers() {
      if (activeTimer && win && typeof win.clearInterval === 'function') {
        try { win.clearInterval(activeTimer); } catch (_) {}
      }
      activeTimer = null;
    }

    function stopMediaOnly() {
      clearTimers();
      if (activeAudio) {
        try {
          activeAudio.onended = null;
          activeAudio.onerror = null;
          activeAudio.ontimeupdate = null;
          if (typeof activeAudio.pause === 'function') activeAudio.pause();
        } catch (_) {}
        activeAudio = null;
      }
      try {
        if (win && win.speechSynthesis && typeof win.speechSynthesis.cancel === 'function') {
          win.speechSynthesis.cancel();
        }
      } catch (_) {}
    }

    function finishQueue(runId) {
      if (runId !== activeRunId) return;
      stopMediaOnly();
      activeWordIdx = -1;
      emitState('idle');
      if (callbacks.onComplete) {
        try { callbacks.onComplete(); } catch (_) {}
      }
    }

    function startTimedHighlight(runId, idx, estMs, offsetMs) {
      clearTimers();
      activeEstMs = Math.max(400, estMs);
      segmentStartMs = Date.now() - (offsetMs || 0);
      emitHighlight(idx, 0);
      if (!win || typeof win.setInterval !== 'function') return;
      activeTimer = win.setInterval(function () {
        if (runId !== activeRunId || state !== 'playing') return;
        var elapsed = Date.now() - segmentStartMs;
        var ratio = Math.min(1, elapsed / activeEstMs);
        var wi = findWordIndexAtRatio(activeTokens, ratio);
        if (wi !== activeWordIdx) emitHighlight(idx, wi);
      }, 80);
    }

    function playCurrent(runId) {
      if (runId !== activeRunId) return;
      if (itemIdx >= queue.length) {
        finishQueue(runId);
        return;
      }
      stopMediaOnly();
      var item = queue[itemIdx];
      activeTokens = tokenizeWords(item.text);
      activeWordIdx = -1;
      pausedElapsedMs = 0;

      if (item.audioUri && win && typeof win.Audio === 'function') {
        var aud = new win.Audio();
        activeAudio = aud;
        aud.src = item.audioUri;
        aud.playbackRate = rate;
        var estFallbackMs = Math.max(700, Math.round((activeTokens.length * 360) / rate));
        aud.ontimeupdate = function () {
          if (runId !== activeRunId || state !== 'playing') return;
          var dur = Number(aud.duration);
          if (Number.isFinite(dur) && dur > 0) {
            var wi = findWordIndexAtRatio(activeTokens, aud.currentTime / dur);
            if (wi !== activeWordIdx) emitHighlight(itemIdx, wi);
          }
        };
        aud.onended = function () {
          if (runId !== activeRunId) return;
          clearTimers();
          itemIdx++;
          playCurrent(runId);
        };
        aud.onerror = function () {
          if (runId !== activeRunId) return;
          clearTimers();
          itemIdx++;
          playCurrent(runId);
        };
        startTimedHighlight(runId, itemIdx, estFallbackMs, 0);
        try {
          var p = aud.play();
          if (p && typeof p.catch === 'function') {
            p.catch(function () {
              if (runId !== activeRunId) return;
              clearTimers();
              itemIdx++;
              playCurrent(runId);
            });
          }
        } catch (_) {
          clearTimers();
          itemIdx++;
          playCurrent(runId);
        }
        return;
      }

      // Local SpeechSynthesis fallback (never selects non-local/cloud voices)
      if (win && win.speechSynthesis && typeof win.SpeechSynthesisUtterance === 'function') {
        try {
          var utt = new win.SpeechSynthesisUtterance(item.text);
          utt.lang = item.lang || 'en-US';
          utt.rate = rate;
          if (typeof win.speechSynthesis.getVoices === 'function') {
            var voices = win.speechSynthesis.getVoices() || [];
            var prefix = String(utt.lang).toLowerCase().split(/[-_]/)[0];
            var localVoice = voices.find(function (v) {
              return v && v.localService === true && String(v.lang || '').toLowerCase().indexOf(prefix) === 0;
            });
            if (localVoice) utt.voice = localVoice;
          }
          var estMs = Math.max(700, Math.round((activeTokens.length * 380) / rate));
          utt.onboundary = function (ev) {
            if (runId !== activeRunId || state !== 'playing') return;
            var ci = Number(ev && ev.charIndex);
            if (!Number.isFinite(ci)) return;
            for (var k = 0; k < activeTokens.length; k++) {
              if (ci <= activeTokens[k].charEnd) {
                if (k !== activeWordIdx) emitHighlight(itemIdx, k);
                break;
              }
            }
          };
          utt.onend = function () {
            if (runId !== activeRunId) return;
            clearTimers();
            itemIdx++;
            playCurrent(runId);
          };
          utt.onerror = function () {
            if (runId !== activeRunId) return;
            clearTimers();
            itemIdx++;
            playCurrent(runId);
          };
          startTimedHighlight(runId, itemIdx, estMs, 0);
          win.speechSynthesis.speak(utt);
          return;
        } catch (_) {}
      }

      // Pure silent timed karaoke fallback when no audio engine exists (e.g., headless/quiet devices)
      var silentMs = Math.max(600, Math.round((activeTokens.length * 350) / rate));
      startTimedHighlight(runId, itemIdx, silentMs, 0);
      if (win && typeof win.setTimeout === 'function') {
        win.setTimeout(function () {
          if (runId !== activeRunId || state !== 'playing') return;
          clearTimers();
          itemIdx++;
          playCurrent(runId);
        }, silentMs);
      }
    }

    function play(items, playOpts) {
      var po = playOpts && typeof playOpts === 'object' ? playOpts : {};
      if (isScreenReaderQuiet(doc) && !po.explicitClick) {
        if (callbacks.onBlocked) {
          try { callbacks.onBlocked('sr-quiet'); } catch (_) {}
        }
        return false;
      }
      var list = Array.isArray(items) ? items : [items];
      queue = list.map(function (it) {
        if (typeof it === 'string') return { text: it, audioUri: '', lang: 'en-US' };
        return {
          text: String((it && (it.text || it.spoken || it.prompt)) || '').trim(),
          audioUri: String((it && (it.audioUri || it.clip || it.src)) || '').trim(),
          lang: String((it && it.lang) || 'en-US').trim(),
        };
      }).filter(function (it) { return !!(it.text || it.audioUri); });
      if (!queue.length) return false;
      if (po.rate != null) rate = clampRate(po.rate);
      itemIdx = Math.max(0, Math.min(queue.length - 1, Math.floor(Number(po.startIndex) || 0)));
      activeRunId++;
      emitState('playing');
      playCurrent(activeRunId);
      return true;
    }

    function pause() {
      if (state !== 'playing') return false;
      pausedElapsedMs = Math.max(0, Date.now() - segmentStartMs);
      clearTimers();
      if (activeAudio && typeof activeAudio.pause === 'function') {
        try { activeAudio.pause(); } catch (_) {}
      }
      try {
        if (win && win.speechSynthesis && typeof win.speechSynthesis.pause === 'function') {
          win.speechSynthesis.pause();
        }
      } catch (_) {}
      emitState('paused');
      return true;
    }

    function resume() {
      if (state !== 'paused') return false;
      emitState('playing');
      if (activeAudio && typeof activeAudio.play === 'function') {
        activeAudio.playbackRate = rate;
        startTimedHighlight(activeRunId, itemIdx, activeEstMs, pausedElapsedMs);
        try {
          var p = activeAudio.play();
          if (p && typeof p.catch === 'function') p.catch(function () {});
        } catch (_) {}
        return true;
      }
      try {
        if (win && win.speechSynthesis && typeof win.speechSynthesis.resume === 'function') {
          startTimedHighlight(activeRunId, itemIdx, activeEstMs, pausedElapsedMs);
          win.speechSynthesis.resume();
          return true;
        }
      } catch (_) {}
      playCurrent(activeRunId);
      return true;
    }

    function togglePause() {
      if (state === 'playing') return pause();
      if (state === 'paused') return resume();
      return false;
    }

    function stop() {
      activeRunId++;
      stopMediaOnly();
      queue = [];
      itemIdx = 0;
      activeWordIdx = -1;
      pausedElapsedMs = 0;
      emitState('stopped');
      return true;
    }

    function setRate(nextRate) {
      rate = clampRate(nextRate);
      if (activeAudio) {
        try { activeAudio.playbackRate = rate; } catch (_) {}
      }
      if (callbacks.onStateChange) {
        try { callbacks.onStateChange(getState()); } catch (_) {}
      }
      return rate;
    }

    function getState() {
      return {
        state: state,
        rate: rate,
        itemIndex: itemIdx,
        wordIndex: activeWordIdx,
        totalItems: queue.length,
        srQuiet: isScreenReaderQuiet(doc),
      };
    }

    function onUdlChange(ev) {
      var detail = ev && ev.detail;
      if (detail && detail.srQuiet && (state === 'playing' || state === 'paused')) {
        stop();
      }
      if (detail && detail.prefs && typeof detail.prefs.slow === 'boolean' && state === 'idle') {
        setRate(detail.prefs.slow ? 0.85 : 1.0);
      }
    }

    function onPageHide() {
      if (state === 'playing' || state === 'paused') stop();
    }

    if (win && typeof win.addEventListener === 'function') {
      win.addEventListener('alloflow-udl-change', onUdlChange);
      win.addEventListener('pagehide', onPageHide);
    }

    function destroy() {
      stop();
      if (win && typeof win.removeEventListener === 'function') {
        win.removeEventListener('alloflow-udl-change', onUdlChange);
        win.removeEventListener('pagehide', onPageHide);
      }
    }

    function mountControls(container, mountOpts) {
      if (!container || !doc) return null;
      var mo = mountOpts && typeof mountOpts === 'object' ? mountOpts : {};
      var bar = doc.createElement('div');
      bar.className = 'allo-ra-bar no-print';
      bar.setAttribute('role', 'region');
      bar.setAttribute('aria-label', mo.label || 'Read aloud controls');

      var playPauseBtn = doc.createElement('button');
      playPauseBtn.type = 'button';
      playPauseBtn.className = 'btn btn-small';
      playPauseBtn.setAttribute('data-ra-action', 'toggle');
      playPauseBtn.textContent = 'Read aloud';

      var stopBtn = doc.createElement('button');
      stopBtn.type = 'button';
      stopBtn.className = 'btn btn-small';
      stopBtn.setAttribute('data-ra-action', 'stop');
      stopBtn.textContent = 'Stop';
      stopBtn.disabled = true;

      var speedLbl = doc.createElement('label');
      speedLbl.className = 'allo-ra-speed-wrap';
      var speedSpan = doc.createElement('span');
      speedSpan.textContent = 'Speed ';
      var speedSel = doc.createElement('select');
      speedSel.setAttribute('data-ra-action', 'rate');
      speedSel.setAttribute('aria-label', 'Reading speed');
      RATES.forEach(function (r) {
        var opt = doc.createElement('option');
        opt.value = String(r);
        opt.textContent = r.toFixed(2).replace(/0$/, '') + '\u00d7';
        if (Math.abs(r - rate) < 0.01) opt.selected = true;
        speedSel.appendChild(opt);
      });
      speedLbl.append(speedSpan, speedSel);

      var statusEl = doc.createElement('span');
      statusEl.className = 'hint allo-ra-status';
      statusEl.setAttribute('role', 'status');
      statusEl.setAttribute('aria-live', 'polite');

      function syncUi() {
        var st = getState();
        if (st.state === 'playing') {
          playPauseBtn.textContent = 'Pause';
          playPauseBtn.setAttribute('aria-pressed', 'true');
          stopBtn.disabled = false;
          statusEl.textContent = 'Reading aloud (' + st.rate + '\u00d7).';
        } else if (st.state === 'paused') {
          playPauseBtn.textContent = 'Resume';
          playPauseBtn.setAttribute('aria-pressed', 'false');
          stopBtn.disabled = false;
          statusEl.textContent = 'Paused.';
        } else {
          playPauseBtn.textContent = 'Read aloud';
          playPauseBtn.setAttribute('aria-pressed', 'false');
          stopBtn.disabled = true;
        }
      }

      var prevStateCb = callbacks.onStateChange;
      callbacks.onStateChange = function (st) {
        syncUi();
        if (prevStateCb) prevStateCb(st);
      };

      playPauseBtn.addEventListener('click', function () {
        if (state === 'playing' || state === 'paused') {
          togglePause();
        } else if (typeof mo.getItems === 'function') {
          var items = mo.getItems();
          play(items, { explicitClick: true });
        }
      });
      stopBtn.addEventListener('click', function () {
        stop();
        statusEl.textContent = 'Stopped reading aloud.';
      });
      speedSel.addEventListener('change', function () {
        var r = setRate(speedSel.value);
        statusEl.textContent = 'Reading speed set to ' + r + '\u00d7.';
      });
      bar.addEventListener('keydown', function (ev) {
        if (!ev || ev.isComposing) return;
        if (ev.key === 'Escape' && (state === 'playing' || state === 'paused')) {
          ev.preventDefault();
          stop();
          statusEl.textContent = 'Stopped reading aloud.';
        }
      });

      bar.append(playPauseBtn, stopBtn, speedLbl, statusEl);
      container.appendChild(bar);
      syncUi();
      return { bar: bar, playPauseBtn: playPauseBtn, stopBtn: stopBtn, speedSel: speedSel, statusEl: statusEl };
    }

    return {
      play: play,
      pause: pause,
      resume: resume,
      togglePause: togglePause,
      stop: stop,
      setRate: setRate,
      getState: getState,
      mountControls: mountControls,
      destroy: destroy,
    };
  }

  var api = Object.freeze({
    VERSION: 1,
    RATES: Object.freeze(RATES.slice()),
    tokenizeWords: tokenizeWords,
    findWordIndexAtRatio: findWordIndexAtRatio,
    isScreenReaderQuiet: isScreenReaderQuiet,
    createController: createController,
  });

  if (root) root.AlloPacketReadAloudController = api;
  if (typeof module === 'object' && module && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
