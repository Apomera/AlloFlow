// Shared Listen controls for Guided Reading and Guided Math. Checks any optional
// pre-baked Vertex AI Gemini narration bank first, then an optional host Heart Fast
// voice, then installed local device voices — with synchronized word tracking and multilingual voice filtering.
(function (root) {
  'use strict';
  var HEART = 'af_heart_fast';
  var UDL_KEY = 'alloflow-packets-udl/1';
  var SLOW_VOICE_RATE = 0.85;
  var WORD_RE = /[A-Za-z0-9]+(?:['\u2019-][A-Za-z0-9]+)*/g;

  function isSlowVoiceEnabled() {
    try {
      var doc = root.document;
      if (doc && doc.documentElement && doc.documentElement.dataset && doc.documentElement.dataset.udlSlow === '1') {
        return true;
      }
      var api = root.AlloPacketUdl;
      if (api && typeof api.getPrefs === 'function') {
        return !!(api.getPrefs() || {}).slow;
      }
      var st = root.localStorage;
      if (st && typeof st.getItem === 'function') {
        var raw = st.getItem(UDL_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object' && parsed.slow === true) return true;
        }
      }
    } catch (_) {}
    return false;
  }

  function isScreenReaderQuiet() {
    try {
      var doc = root.document;
      if (doc && doc.documentElement && doc.documentElement.dataset) {
        if (doc.documentElement.dataset.udlSrQuiet === '1' || doc.documentElement.dataset.alloSrQuiet === '1') {
          return true;
        }
      }
      var api = root.AlloPacketUdl;
      if (api && typeof api.isScreenReaderQuiet === 'function' && api.isScreenReaderQuiet()) {
        return true;
      }
      if (api && typeof api.getPrefs === 'function' && !!(api.getPrefs() || {}).srQuiet) {
        return true;
      }
      var st = root.localStorage;
      if (st && typeof st.getItem === 'function') {
        var raw = st.getItem(UDL_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object' && parsed.srQuiet === true) return true;
        }
        var mainQuiet = st.getItem('allo_sr_quiet_mode');
        if (mainQuiet === '1' || mainQuiet === 'true') return true;
      }
    } catch (_) {}
    return false;
  }

  function effectiveRate(rate) {
    var base = Number(rate);
    if (!isFinite(base) || base <= 0) base = 1;
    var capped = isSlowVoiceEnabled() ? Math.min(base, SLOW_VOICE_RATE) : base;
    return Math.max(0.6, Math.min(1.4, capped));
  }

  function applyAudioPlaybackRate(audio, rate) {
    if (!audio) return;
    var r = effectiveRate(rate);
    try {
      if ('preservesPitch' in audio) audio.preservesPitch = true;
      if ('mozPreservesPitch' in audio) audio.mozPreservesPitch = true;
      if ('webkitPreservesPitch' in audio) audio.webkitPreservesPitch = true;
      audio.defaultPlaybackRate = r;
      audio.playbackRate = r;
    } catch (_) {}
  }

  function readyVoice() {
    try {
      var voice = root._kokoroFastTTS || root.AlloKokoroFastTTS;
      return voice && typeof voice.speak === 'function' && typeof voice.isVoiceReady === 'function' &&
        voice.isVoiceReady(HEART) ? voice : null;
    } catch (_) { return null; }
  }

  function lookupNarrationClip(text, bankKey) {
    try {
      var bank = root.AlloPathwayNarrationAudio;
      if (!bank || !bank.clips || typeof bank.clips !== 'object') return null;
      var alias = (bank.aliases && typeof bank.aliases === 'object')
        ? ((bankKey && Object.prototype.hasOwnProperty.call(bank.aliases, bankKey) && bank.aliases[bankKey]) ||
           (text && Object.prototype.hasOwnProperty.call(bank.aliases, text) && bank.aliases[text]) || '')
        : '';
      var hit = (bankKey && Object.prototype.hasOwnProperty.call(bank.clips, bankKey) && bank.clips[bankKey]) ||
        (text && Object.prototype.hasOwnProperty.call(bank.clips, text) && bank.clips[text]) ||
        (alias && Object.prototype.hasOwnProperty.call(bank.clips, alias) && bank.clips[alias]) || null;
      if (!hit) return null;
      if (typeof hit === 'string' && /^(?:data:audio\/|blob:)/i.test(hit)) return { src: hit, marks: null };
      if (hit && typeof hit === 'object' && typeof hit.src === 'string' && /^(?:data:audio\/|blob:)/i.test(hit.src)) {
        return { src: hit.src, marks: Array.isArray(hit.marks) ? hit.marks : null };
      }
      return null;
    } catch (_) { return null; }
  }

  function computeWordTimeline(text) {
    var src = String(text || '');
    var tokens = [];
    var m;
    WORD_RE.lastIndex = 0;
    while ((m = WORD_RE.exec(src)) !== null) {
      var raw = m[0];
      var weight = Math.max(2, raw.replace(/[^A-Za-z0-9]/g, '').length) + 1.4;
      var tail = src.slice(m.index + raw.length, m.index + raw.length + 2);
      if (/^[.,!?;:]/.test(tail)) weight += 2.2;
      tokens.push({ word: raw, start: m.index, end: m.index + raw.length, weight: weight });
    }
    var total = 0;
    for (var i = 0; i < tokens.length; i += 1) total += tokens[i].weight;
    var acc = 0;
    for (var j = 0; j < tokens.length; j += 1) {
      tokens[j].fracStart = total > 0 ? acc / total : 0;
      acc += tokens[j].weight;
      tokens[j].fracEnd = total > 0 ? acc / total : 1;
    }
    return tokens;
  }

  function wordIndexForProgress(timeline, progress) {
    if (!Array.isArray(timeline) || !timeline.length) return -1;
    var p = Math.max(0, Math.min(0.9999, Number(progress) || 0));
    for (var i = 0; i < timeline.length; i += 1) {
      if (p < timeline[i].fracEnd) return i;
    }
    return timeline.length - 1;
  }

  function wordIndexForChar(timeline, charIndex) {
    if (!Array.isArray(timeline) || !timeline.length) return -1;
    var c = Math.max(0, Number(charIndex) || 0);
    for (var i = 0; i < timeline.length; i += 1) {
      if (c <= timeline[i].end) return i;
    }
    return timeline.length - 1;
  }

  function create(prefix, owner) {
    var doc = root.document;
    var get = function (id) { return doc.getElementById(prefix + '-' + id); };
    var controls = get('speech-controls');
    var anchor = controls && controls.parentNode;
    var tools = get('zen-tools') && get('zen-tools').querySelector('.pw-zen-options');
    var status = get('speech-status');
    var select = get('speech-voice');
    var toggle = get('toggle-natural-voice');
    var synth = root.speechSynthesis;
    var allLocalVoices = [];
    var choices = [];
    var activeLang = 'en';
    var ticket = 0;
    var playing = null;
    var playingRate = 1;
    var playingIsPrebaked = false;
    var cleanup = null;
    var deadline = null;
    var wordTimer = null;

    function normLangPrefix(raw) {
      var s = String(raw || '').trim().toLowerCase().replace(/_/g, '-');
      var base = s.split('-')[0];
      return base && /^[a-z]{2,3}$/.test(base) ? base : 'en';
    }
    function currentLang() {
      var fromOwner = owner && typeof owner.getLang === 'function' ? owner.getLang() : '';
      return normLangPrefix(fromOwner || activeLang);
    }
    function voicesForLang(langPrefix) {
      var prefix = normLangPrefix(langPrefix);
      var re = new RegExp('^' + prefix + '(?:[-_]|$)', 'i');
      return allLocalVoices.filter(function (v) { return re.test(String(v.lang || '')); });
    }
    function setPlaying(on) {
      if (owner && typeof owner.onStateChange === 'function') {
        try { owner.onStateChange(Boolean(on)); } catch (_) {}
      }
    }
    function clearWordTimer() {
      if (wordTimer != null) {
        root.clearInterval(wordTimer);
        wordTimer = null;
      }
    }
    function notice(msg) {
      if (status) {
        status.textContent = msg;
        status.hidden = !msg;
      }
    }
    function cancel() {
      ticket++;
      root.clearTimeout(deadline);
      clearWordTimer();
      if (playing) { try { playing.pause(); } catch (_) {} playing = null; playingIsPrebaked = false; }
      if (cleanup) { cleanup(); cleanup = null; }
      try { if (synth) synth.cancel(); } catch (_) {}
      setPlaying(false);
      notice('');
    }
    function startAudioWordSync(audio, id, text, marks, opts) {
      if (!opts || typeof opts.onWordIndex !== 'function') return;
      var timeline = computeWordTimeline(text);
      if (!timeline.length) return;
      var lastIdx = -1;
      function emit(idx) {
        if (idx !== lastIdx && idx >= 0 && idx < timeline.length) {
          lastIdx = idx;
          try { opts.onWordIndex(idx, timeline[idx]); } catch (_) {}
        }
      }
      function tick() {
        if (ticket !== id || !audio || audio.paused) return;
        if (Array.isArray(marks) && marks.length) {
          var ms = (audio.currentTime || 0) * 1000;
          var wi = 0;
          while (wi + 1 < marks.length && marks[wi + 1] <= ms) wi += 1;
          emit(wi);
        } else if (isFinite(audio.duration) && audio.duration > 0) {
          emit(wordIndexForProgress(timeline, (audio.currentTime || 0) / audio.duration));
        }
      }
      emit(0);
      clearWordTimer();
      wordTimer = root.setInterval(tick, 55);
    }
    function refresh() {
      var selected = select && select.value;
      try {
        allLocalVoices = Array.from(synth && synth.getVoices ? synth.getVoices() : []).filter(function (v) {
          return v && v.localService === true;
        });
      } catch (_) { allLocalVoices = []; }
      choices = voicesForLang(currentLang());
      if (select) {
        select.textContent = '';
        choices.forEach(function (v, index) {
          var option = doc.createElement('option');
          option.value = v.voiceURI || v.name;
          option.textContent = v.name + ' (' + v.lang + ')';
          select.appendChild(option);
          if ((!selected && v.default) || selected === option.value) select.selectedIndex = index;
        });
        select.parentNode.hidden = choices.length < 2;
      }
      update();
    }
    function update() {
      var available = currentLang() === 'en' && !!readyVoice();
      var active = available && owner.useHeart();
      if (toggle) {
        toggle.hidden = !available;
        toggle.setAttribute('aria-pressed', active ? 'true' : 'false');
      }
      if (select) select.disabled = active;
    }
    function device(text, rate, finished, failed, langOrOpts) {
      var id = ticket;
      var settled = false;
      var opts = (langOrOpts && typeof langOrOpts === 'object') ? langOrOpts : null;
      var langOpt = typeof langOrOpts === 'string' ? langOrOpts : (opts && opts.lang ? opts.lang : '');
      var reqLang = langOpt ? normLangPrefix(langOpt) : currentLang();
      var unavailable = function (customMsg) {
        if (ticket === id && !settled) {
          settled = true;
          setPlaying(false);
          notice(typeof customMsg === 'string' && customMsg
            ? customMsg
            : 'Speech is unavailable. Check the local voices on this device or ask someone to read with you.');
          if (failed) failed();
        }
        return false;
      };
      try {
        if (!synth || typeof root.SpeechSynthesisUtterance !== 'function') return unavailable();
        // Some browsers initially list no voices. Never give a browser the
        // text with an unspecified voice, which could use a remote service.
        if (!allLocalVoices.length) refresh();
        var pool = voicesForLang(reqLang);
        var selected = (reqLang === currentLang() && select && choices[select.selectedIndex])
          ? choices[select.selectedIndex]
          : pool[0];
        if (!selected || selected.localService !== true) {
          var msg = reqLang === 'en'
            ? 'Speech is unavailable — no local English voice is installed on this device. Check your device voices or ask someone to read with you.'
            : 'Speech is unavailable — no local on-device voice is installed for this language. Check your device voices or ask someone to read with you.';
          return unavailable(msg);
        }
        var utterance = new root.SpeechSynthesisUtterance(text);
        utterance.voice = selected;
        utterance.lang = selected.lang;
        utterance.rate = effectiveRate(rate);
        if (opts && (typeof opts.onWordIndex === 'function' || typeof opts.onWordChar === 'function')) {
          var timeline = computeWordTimeline(text);
          var lastIdx = -1;
          utterance.onboundary = function (ev) {
            if (ticket !== id || settled || !ev) return;
            if (ev.name && ev.name !== 'word') return;
            if (typeof ev.charIndex !== 'number') return;
            if (typeof opts.onWordChar === 'function') {
              try { opts.onWordChar(ev.charIndex); } catch (_) {}
            }
            if (typeof opts.onWordIndex === 'function' && timeline.length) {
              var idx = wordIndexForChar(timeline, ev.charIndex);
              if (idx !== lastIdx && idx >= 0) {
                lastIdx = idx;
                try { opts.onWordIndex(idx, timeline[idx]); } catch (_) {}
              }
            }
          };
        }
        utterance.onstart = function () {
          if (ticket !== id || settled) return;
          notice('');
          setPlaying(true);
        };
        utterance.onerror = function () { unavailable(); };
        utterance.onend = function () {
          if (ticket !== id || settled) return;
          settled = true;
          notice('');
          setPlaying(false);
          if (finished) finished();
        };
        setPlaying(true);
        synth.speak(utterance);
        return true;
      } catch (_) { return unavailable(); }
    }
    function speak(text, rate, finished, failed, opts) {
      if (isScreenReaderQuiet() && !(opts && (opts.userInitiated === true || opts.allowInSrQuiet === true))) {
        cancel();
        return false;
      }
      cancel();
      var id = ticket;
      var opts = (langOrOpts && typeof langOrOpts === 'object') ? langOrOpts : null;
      var langOpt = typeof langOrOpts === 'string' ? langOrOpts : (opts && opts.lang ? opts.lang : '');
      var reqLang = langOpt ? normLangPrefix(langOpt) : currentLang();
      var devArg = opts || reqLang;
      var reqRate = Number(rate);
      if (!isFinite(reqRate) || reqRate <= 0) reqRate = 1;
      var resolvedRate = effectiveRate(reqRate);
      var prebaked = (reqLang === 'en' || (opts && opts.bankKey)) ? lookupNarrationClip(text, opts && opts.bankKey) : null;
      if (prebaked && typeof root.Audio === 'function') {
        try {
          var clip = new root.Audio(prebaked.src);
          playing = clip;
          playingRate = reqRate;
          playingIsPrebaked = true;
          applyAudioPlaybackRate(clip, reqRate);
          clip.onerror = function () {
            if (ticket !== id) return;
            clearWordTimer();
            playing = null;
            playingIsPrebaked = false;
            device(text, reqRate, finished, failed, devArg);
          };
          clip.onplaying = function () {
            if (ticket === id) {
              notice('');
              setPlaying(true);
              startAudioWordSync(clip, id, text, prebaked.marks, opts);
            }
          };
          clip.onended = function () {
            if (ticket !== id) return;
            cancel();
            if (finished) finished();
          };
          var playRes = clip.play();
          if (playRes && typeof playRes.catch === 'function') {
            playRes.catch(function (err) {
              if (ticket !== id) return;
              if (err && err.name === 'NotAllowedError') {
                cancel();
                if (failed) failed();
                notice('Tap Listen to start audio.');
                return;
              }
              clearWordTimer();
              playing = null;
              playingIsPrebaked = false;
              device(text, reqRate, finished, failed, devArg);
            });
          }
          return true;
        } catch (_) { playing = null; playingIsPrebaked = false; }
      }
      var voice = reqLang === 'en' && owner.useHeart() && readyVoice();
      if (!voice) return device(text, reqRate, finished, failed, devArg);
      function fallback() {
        if (ticket !== id) return;
        cancel();
        notice('Heart Fast could not play. Trying device speech.');
        device(text, reqRate, finished, failed, devArg);
      }
      deadline = root.setTimeout(fallback, 8000);
      Promise.resolve().then(function () {
        if (ticket === id) return voice.speak(text, HEART, resolvedRate);
      }).then(function (out) {
        if (ticket !== id) return;
        var src = out;
        if (out instanceof root.Blob && root.URL && root.URL.createObjectURL) {
          src = root.URL.createObjectURL(out);
          cleanup = function () { root.URL.revokeObjectURL(src); };
        }
        if (typeof src !== 'string' || !/^(?:blob:|data:audio\/)/i.test(src)) return fallback();
        playing = new root.Audio(src);
        playingRate = reqRate;
        playingIsPrebaked = false;
        playing.onerror = fallback;
        playing.onplaying = function () {
          if (ticket === id) {
            root.clearTimeout(deadline);
            notice('');
            setPlaying(true);
            startAudioWordSync(playing, id, text, null, opts);
          }
        };
        playing.onended = function () {
          if (ticket !== id) return;
          cancel();
          if (finished) finished();
        };
        return playing.play();
      }).catch(function (err) {
        if (ticket !== id) return;
        if (err && err.name === 'NotAllowedError') {
          cancel();
          if (failed) failed();
          notice('Tap Listen to start audio.');
          return;
        }
        fallback();
      });
      return true;
    }
    if (toggle) toggle.addEventListener('click', function () {
      owner.stop();
      owner.setHeart(!owner.useHeart() && !!readyVoice());
      update();
      notice(owner.useHeart() ? 'Heart Fast is ready.' : 'Using device speech.');
    });
    if (select) select.addEventListener('change', owner.preview);
    if (get('speech-stop')) get('speech-stop').addEventListener('click', owner.stop);
    if (synth && synth.addEventListener) synth.addEventListener('voiceschanged', refresh);
    root.addEventListener('pagehide', owner.stop);
    function handleUdlChange() {
      if (isScreenReaderQuiet()) {
        cancel();
        return;
      }
      if (playing && playingIsPrebaked) applyAudioPlaybackRate(playing, playingRate);
    }
    root.addEventListener('alloflow-udl-change', handleUdlChange);
    root.addEventListener('alloflow:udl-change', handleUdlChange);
    refresh();

    return {
      notice: notice,
      speak: speak,
      cancel: cancel,
      setLang: function (lang) {
        activeLang = normLangPrefix(lang);
        refresh();
      },
      reset: function () {
        if (select) select.value = '';
        refresh();
      },
      moveControls: function (studentMode) {
        var host = studentMode ? tools : anchor;
        if (host && controls && controls.parentNode !== host) host.appendChild(controls);
        update();
      }
    };
  }
  root.AlloPathwaySpeech = {
    create: create,
    readyVoice: readyVoice,
    lookupNarrationClip: lookupNarrationClip,
    computeWordTimeline: computeWordTimeline,
    wordIndexForProgress: wordIndexForProgress,
    wordIndexForChar: wordIndexForChar,
    isSlowVoiceEnabled: isSlowVoiceEnabled,
    isScreenReaderQuiet: isScreenReaderQuiet,
    effectiveRate: effectiveRate
  };
})(window);
