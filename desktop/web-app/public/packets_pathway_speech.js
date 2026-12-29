// Shared Listen controls for Guided Reading and Guided Math. The standalone
// pages use installed voices. A host can also supply a ready Heart Fast voice.
(function (root) {
  'use strict';
  var HEART = 'af_heart_fast';

  function readyVoice() {
    try {
      var voice = root._kokoroFastTTS || root.AlloKokoroFastTTS;
      return voice && typeof voice.speak === 'function' && typeof voice.isVoiceReady === 'function' &&
        voice.isVoiceReady(HEART) ? voice : null;
    } catch (_) { return null; }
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
    var cleanup = null;
    var deadline = null;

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
    function notice(msg) {
      if (status) {
        status.textContent = msg;
        status.hidden = !msg;
      }
    }
    function cancel() {
      ticket++;
      root.clearTimeout(deadline);
      if (playing) { try { playing.pause(); } catch (_) {} playing = null; }
      if (cleanup) { cleanup(); cleanup = null; }
      try { if (synth) synth.cancel(); } catch (_) {}
      setPlaying(false);
      notice('');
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
    function device(text, rate, finished, failed, langOpt) {
      var id = ticket;
      var settled = false;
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
        utterance.rate = rate;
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
    function speak(text, rate, finished, failed, langOpt) {
      cancel();
      var reqLang = langOpt ? normLangPrefix(langOpt) : currentLang();
      var voice = reqLang === 'en' && owner.useHeart() && readyVoice();
      if (!voice) return device(text, rate, finished, failed, reqLang);
      var id = ticket;
      function fallback() {
        if (ticket !== id) return;
        cancel();
        notice('Heart Fast could not play. Trying device speech.');
        device(text, rate, finished, failed, reqLang);
      }
      deadline = root.setTimeout(fallback, 8000);
      Promise.resolve().then(function () {
        if (ticket === id) return voice.speak(text, HEART, rate);
      }).then(function (out) {
        if (ticket !== id) return;
        var src = out;
        if (out instanceof root.Blob && root.URL && root.URL.createObjectURL) {
          src = root.URL.createObjectURL(out);
          cleanup = function () { root.URL.revokeObjectURL(src); };
        }
        if (typeof src !== 'string' || !/^(?:blob:|data:audio\/)/i.test(src)) return fallback();
        playing = new root.Audio(src);
        playing.onerror = fallback;
        playing.onplaying = function () {
          if (ticket === id) {
            root.clearTimeout(deadline);
            notice('');
            setPlaying(true);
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
  root.AlloPathwaySpeech = { create: create, readyVoice: readyVoice };
})(window);
