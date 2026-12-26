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
    var choices = [];
    var ticket = 0;
    var playing = null;
    var cleanup = null;
    var deadline = null;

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
      notice('');
    }
    function refresh() {
      var selected = select && select.value;
      try {
        choices = Array.from(synth && synth.getVoices ? synth.getVoices() : []).filter(function (v) {
          return v.localService === true && /^en(?:[-_]|$)/i.test(v.lang);
        });
      } catch (_) { choices = []; }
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
      var available = !!readyVoice();
      var active = available && owner.useHeart();
      if (toggle) {
        toggle.hidden = !available;
        toggle.setAttribute('aria-pressed', active ? 'true' : 'false');
      }
      if (select) select.disabled = active;
    }
    function device(text, rate, finished, failed) {
      var id = ticket;
      var settled = false;
      var unavailable = function () {
        if (ticket === id && !settled) {
          settled = true;
          notice('Speech is unavailable. Check the English voices on this device or ask someone to read with you.');
          if (failed) failed();
        }
        return false;
      };
      try {
        if (!synth || typeof root.SpeechSynthesisUtterance !== 'function') return unavailable();
        // Some browsers initially list no voices. Never give a browser the
        // text with an unspecified voice, which could use a remote service.
        if (!choices.length) refresh();
        var selected = choices[select ? select.selectedIndex : 0];
        if (!selected || selected.localService !== true) return unavailable();
        var utterance = new root.SpeechSynthesisUtterance(text);
        utterance.voice = selected;
        utterance.lang = selected.lang;
        utterance.rate = rate;
        utterance.onerror = unavailable;
        utterance.onend = function () {
          if (ticket !== id || settled) return;
          settled = true;
          if (finished) finished();
        };
        synth.speak(utterance);
        return true;
      } catch (_) { return unavailable(); }
    }
    function speak(text, rate, finished, failed) {
      cancel();
      var voice = owner.useHeart() && readyVoice();
      if (!voice) return device(text, rate, finished, failed);
      var id = ticket;
      function fallback() {
        if (ticket !== id) return;
        cancel();
        notice('Heart Fast could not play. Trying device speech.');
        device(text, rate, finished, failed);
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
        playing.onplaying = function () { if (ticket === id) root.clearTimeout(deadline); };
        playing.onended = function () {
          if (ticket !== id) return;
          cancel();
          if (finished) finished();
        };
        return playing.play();
      }).catch(fallback);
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
