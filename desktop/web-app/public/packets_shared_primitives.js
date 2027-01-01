// AlloFlow Packets — Shared Zero-Dependency Security, Math-Speech & Accessibility Primitives
// Canonical source for HTML escaping, RFC 4180 + formula-injection-safe CSV cells,
// semantic spoken math, guarded browser storage, and localService-only SpeechSynthesis
// honoring Screen Reader Quiet Mode (`data-udl-sr-quiet="1"` / `data-allo-sr-quiet="1"`).
// Strict-CSP safe: zero eval, zero innerHTML, zero network calls, zero external URLs.
(function (root) {
  'use strict';

  function escHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function csvCell(value) {
    var text = String(value == null ? '' : value).replace(/\r\n|\r|\n/g, ' ');
    if (/^[\s\x00-\x1f\uFEFF]*[=+\-@|\t\r]/.test(text)) {
      text = "'" + text;
    }
    return '"' + text.replace(/"/g, '""') + '"';
  }

  function safeStorageGet(storage, key) {
    try {
      if (!storage || typeof storage.getItem !== 'function') return null;
      return storage.getItem(String(key));
    } catch (_) {
      return null;
    }
  }

  function safeStorageSet(storage, key, value) {
    try {
      if (!storage || typeof storage.setItem !== 'function') return false;
      storage.setItem(String(key), String(value));
      return true;
    } catch (_) {
      return false;
    }
  }

  function safeStorageRemove(storage, key) {
    try {
      if (!storage || typeof storage.removeItem !== 'function') return false;
      storage.removeItem(String(key));
      return true;
    } catch (_) {
      return false;
    }
  }

  function safeJsonParse(raw, fallback) {
    if (typeof raw !== 'string' || !raw.trim()) return fallback === undefined ? null : fallback;
    try {
      return JSON.parse(raw, function (key, value) {
        if (key === '__proto__' || key === 'constructor' || key === 'prototype') return undefined;
        return value;
      });
    } catch (_) {
      return fallback === undefined ? null : fallback;
    }
  }

  function isScreenReaderQuiet(doc) {
    try {
      var d = doc || (root && root.document);
      var de = d && d.documentElement;
      if (de && (de.getAttribute('data-udl-sr-quiet') === '1' || de.getAttribute('data-allo-sr-quiet') === '1')) {
        return true;
      }
      if (root && root.AlloPacketUdl && typeof root.AlloPacketUdl.isScreenReaderQuiet === 'function') {
        return !!root.AlloPacketUdl.isScreenReaderQuiet();
      }
    } catch (_) {}
    return false;
  }

  function toSpokenMath(raw, langCode) {
    var text = String(raw == null ? '' : raw);
    if (!text) return '';
    try {
      var mr = root && (root.AlloPacketsMathRender || root.AlloMathRender);
      if (mr && typeof mr.toSpokenMath === 'function') {
        return mr.toSpokenMath(text, langCode || 'en');
      }
    } catch (_) {}
    var fracWords = {
      '1/2': 'one half',
      '1/3': 'one third',
      '2/3': 'two thirds',
      '1/4': 'one quarter',
      '3/4': 'three quarters',
      '1/5': 'one fifth',
      '2/5': 'two fifths',
      '3/5': 'three fifths',
      '4/5': 'four fifths',
      '1/6': 'one sixth',
      '5/6': 'five sixths',
      '1/8': 'one eighth',
      '3/8': 'three eighths',
      '5/8': 'five eighths',
      '7/8': 'seven eighths',
      '1/10': 'one tenth',
      '3/10': 'three tenths',
      '7/10': 'seven tenths',
      '9/10': 'nine tenths',
    };
    return text
      .replace(/(\d)\s*[\u00D7*]\s*(\d)/g, '$1 times $2')
      .replace(/(\d)\s*\u00F7\s*(\d)/g, '$1 divided by $2')
      .replace(/(\d)\s*\+\s*(\d)/g, '$1 plus $2')
      .replace(/(\d)\s*[\u2212-]\s*(\d)/g, '$1 minus $2')
      .replace(/(\d)\s*=\s*(\d|\?)/g, '$1 equals $2')
      .replace(/([A-Za-z0-9)])\u00B2/g, '$1 squared')
      .replace(/([A-Za-z0-9)])\u00B3/g, '$1 cubed')
      .replace(/\u221A\s*(\d+|[A-Za-z])/g, 'square root of $1')
      .replace(/(^|[^A-Za-z0-9.])(\d+)\/(\d+)(?![A-Za-z0-9]|\.\d)/g, function (_m, pre, n, d) {
        var key = n + '/' + d;
        return pre + (Object.prototype.hasOwnProperty.call(fracWords, key) ? fracWords[key] : (n + ' over ' + d));
      })
      .replace(/\u2264/g, ' less than or equal to ')
      .replace(/\u2265/g, ' greater than or equal to ')
      .replace(/\u2260/g, ' not equal to ')
      .replace(/\u221A\s*(\d+)/g, 'square root of $1')
      .replace(/\^2\b/g, ' squared')
      .replace(/\^3\b/g, ' cubed')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  function pickLocalVoice(synth, langCode) {
    try {
      var voices = Array.isArray(synth)
        ? synth
        : (synth && typeof synth.getVoices === 'function' ? (synth.getVoices() || []) : null);
      if (!voices) return null;
      var locals = voices.filter(function (v) { return v && v.localService === true; });
      if (!locals.length) return null;
      var want = String(langCode || 'en').toLowerCase().split(/[-_]/)[0] || 'en';
      var exact = locals.find(function (v) {
        return String(v.lang || '').toLowerCase().split(/[-_]/)[0] === want;
      });
      if (exact) return exact;
      if (want === 'en') {
        return locals.find(function (v) { return /^en\b/i.test(String(v.lang || '')); }) || locals[0];
      }
      return null;
    } catch (_) {
      return null;
    }
  }

  function speakLocalOnly(text, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var win = o.win || root;
    var doc = o.doc || (win && win.document);
    var clean = String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
    if (!clean) return { ok: false, reason: 'empty' };
    if (o.auto && isScreenReaderQuiet(doc)) {
      return { ok: false, reason: 'sr_quiet' };
    }
    var synth = win && win.speechSynthesis;
    var Utt = win && win.SpeechSynthesisUtterance;
    if (!synth || typeof synth.speak !== 'function' || typeof Utt !== 'function') {
      return { ok: false, reason: 'unsupported' };
    }
    var lang = String(o.lang || 'en').trim() || 'en';
    var voice = pickLocalVoice(synth, lang);
    if (!voice) {
      return { ok: false, reason: 'no_local_voice' };
    }
    try {
      if (typeof synth.cancel === 'function') synth.cancel();
      var u = new Utt(clean);
      u.voice = voice;
      u.lang = voice.lang || lang;
      var rate = Number(o.rate);
      u.rate = isFinite(rate) && rate >= 0.5 && rate <= 2 ? rate : 1;
      if (typeof o.onend === 'function') u.onend = o.onend;
      if (typeof o.onerror === 'function') u.onerror = o.onerror;
      synth.speak(u);
      return { ok: true, voice: voice.name || '', lang: u.lang, utterance: u };
    } catch (_) {
      return { ok: false, reason: 'error' };
    }
  }

  var api = Object.freeze({
    VERSION: 1,
    escHtml: escHtml,
    csvCell: csvCell,
    safeStorageGet: safeStorageGet,
    safeStorageSet: safeStorageSet,
    safeStorageRemove: safeStorageRemove,
    safeJsonParse: safeJsonParse,
    isScreenReaderQuiet: isScreenReaderQuiet,
    toSpokenMath: toSpokenMath,
    pickLocalVoice: pickLocalVoice,
    speakLocalOnly: speakLocalOnly,
  });

  if (root && typeof root === 'object') {
    root.AlloPacketPrimitives = api;
  }
  if (typeof module === 'object' && module && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
