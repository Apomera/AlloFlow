/**
 * sre_loader.js - AlloFlow semantic math rendering and speech
 *
 * Converts LaTeX to semantic MathML for visual display and deterministic spoken
 * text before AlloFlow routes
 * that text to Gemini, Kokoro, Piper, an OpenAI-compatible provider, or browser
 * speech synthesis.
 *
 * Offline-first: pinned SRE 4.1.5, locale maps, and Temml 0.14.1 assets ship
 * in ./sre-assets. Pinned CDN URLs are optional recovery sources for incomplete
 * web deployments and can be disabled with configure().
 *
 * SRE configuration is process-global. All engine configuration and rendering
 * is serialized so concurrent requests in different languages cannot race.
 */
(function () {
  'use strict';
  if (typeof window !== 'object' || !window) return;
  if (window.AlloMathRenderer && typeof window.AlloMathRenderer.renderToString === 'function' &&
      window.AlloMathSpeech && typeof window.AlloMathSpeech.toSpeech === 'function') return;

  var SRE_VERSION = '4.1.5';
  var TEMML_VERSION = '0.14.1';
  var SETTINGS_KEY = 'alloflow_math_speech_v1';

  function loaderBaseUrl() {
    try {
      var current = document.currentScript && document.currentScript.src;
      if (current) return new URL('.', current).href;
    } catch (_) {}
    try { return new URL('./', window.location.href).href; }
    catch (_) { return './'; }
  }

  var LOCAL_ASSET_BASE = loaderBaseUrl() + 'sre-assets/';
  var SRE_URLS = [
    LOCAL_ASSET_BASE + 'sre.js',
    'https://cdn.jsdelivr.net/npm/speech-rule-engine@4.1.5/lib/sre.js',
    'https://unpkg.com/speech-rule-engine@4.1.5/lib/sre.js'
  ];
  var MATHMAPS_URLS = [
    LOCAL_ASSET_BASE + 'mathmaps',
    'https://cdn.jsdelivr.net/npm/speech-rule-engine@4.1.5/lib/mathmaps',
    'https://unpkg.com/speech-rule-engine@4.1.5/lib/mathmaps'
  ];
  var TEMML_URLS = [
    LOCAL_ASSET_BASE + 'temml.min.js',
    'https://cdn.jsdelivr.net/npm/temml@0.14.1/dist/temml.min.js',
    'https://unpkg.com/temml@0.14.1/dist/temml.min.js'
  ];
  var TEMML_CSS_URLS = [
    LOCAL_ASSET_BASE + 'Temml-Local.css',
    'https://cdn.jsdelivr.net/npm/temml@0.14.1/dist/Temml-Local.css',
    'https://unpkg.com/temml@0.14.1/dist/Temml-Local.css'
  ];

  // Every speech locale included in the pinned SRE release.
  var SUPPORTED_LOCALES = {
    af: 1, ca: 1, da: 1, de: 1, en: 1, es: 1, fr: 1,
    hi: 1, it: 1, ko: 1, nb: 1, nn: 1, sv: 1
  };
  var LANG_NAME_TO_LOCALE = {
    afrikaans: 'af', catalan: 'ca', danish: 'da', german: 'de',
    english: 'en', spanish: 'es', french: 'fr', hindi: 'hi',
    italian: 'it', korean: 'ko', norwegian: 'nb',
    'norwegian bokmal': 'nb', 'norwegian bokmaal': 'nb',
    'norwegian nynorsk': 'nn', swedish: 'sv'
  };
  var DEFAULT_SETTINGS = {
    domain: 'clearspeak',
    style: 'default',
    unsupportedLocale: 'passthrough',
    allowRemoteFallback: true
  };

  var _scriptPromise = null;
  var _temmlPromise = null;
  var _temmlCssPromise = null;
  var _engineQueue = Promise.resolve();
  var _engineSignature = null;
  var _engineMapBase = null;
  var _engineProfile = null;
  var _sreSource = null;
  var _temmlSource = null;
  var _temmlCssSource = null;

  function readStoredSettings() {
    try {
      var parsed = JSON.parse(window.localStorage.getItem(SETTINGS_KEY) || 'null', function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (_) { return {}; }
  }

  function normalizeSettings(input) {
    var src = input && typeof input === 'object' ? input : {};
    var domain = String(src.domain || DEFAULT_SETTINGS.domain).toLowerCase();
    if (domain !== 'mathspeak' && domain !== 'clearspeak') domain = DEFAULT_SETTINGS.domain;
    var style = String(src.style || src.verbosity || DEFAULT_SETTINGS.style).toLowerCase();
    if (style === 'superbrief' || style === 'super-brief') style = 'sbrief';
    if (style === 'detailed' || style === 'verbose') style = 'default';
    if (style !== 'default' && style !== 'brief' && style !== 'sbrief') style = 'default';
    return {
      domain: domain,
      style: style,
      unsupportedLocale: src.unsupportedLocale === 'english' ? 'english' : 'passthrough',
      allowRemoteFallback: src.allowRemoteFallback !== false
    };
  }

  var _settings = normalizeSettings(readStoredSettings());

  function settingsCopy() {
    return {
      domain: _settings.domain,
      style: _settings.style,
      unsupportedLocale: _settings.unsupportedLocale,
      allowRemoteFallback: _settings.allowRemoteFallback
    };
  }

  function effectiveSettings(opts) {
    var merged = settingsCopy();
    var src = opts && typeof opts === 'object' ? opts : {};
    Object.keys(src).forEach(function (key) { merged[key] = src[key]; });
    return normalizeSettings(merged);
  }

  function sourceUrls(urls, settings) {
    if (typeof window !== 'undefined' && (
      window._isDesktopBundledApp === true ||
      window.__alloOfflineOnly === true ||
      window.__ALLO_LOCAL_BOX === true ||
      !!window.__alloQrStudentMode ||
      window._alloQrBlocked === true
    )) {
      return urls.slice(0, 1);
    }
    return settings.allowRemoteFallback ? urls.slice() : urls.slice(0, 1);
  }

  var CDN_SRI_BY_URL = Object.assign(Object.create(null), {
    'https://cdn.jsdelivr.net/npm/speech-rule-engine@4.1.4/lib/sre.js': 'sha384-RFEHlLg7RolVm5zsqvYvmFpV0NW1O62ov3t5grZyMEdgfyizSH9R2UuIcEFIme6q',
    'https://unpkg.com/speech-rule-engine@4.1.4/lib/sre.js': 'sha384-RFEHlLg7RolVm5zsqvYvmFpV0NW1O62ov3t5grZyMEdgfyizSH9R2UuIcEFIme6q',
    'https://cdn.jsdelivr.net/npm/speech-rule-engine@4.1.5/lib/sre.js': 'sha384-V6pm6tmsS6X3JRrqBMUp1aiYPpyJw3PJGy2mJEyN0cQ60kQaa0gO3v2xO8XPS8YB',
    'https://unpkg.com/speech-rule-engine@4.1.5/lib/sre.js': 'sha384-V6pm6tmsS6X3JRrqBMUp1aiYPpyJw3PJGy2mJEyN0cQ60kQaa0gO3v2xO8XPS8YB',
    'https://cdn.jsdelivr.net/npm/temml@0.10.34/dist/temml.min.js': 'sha384-ISVKFwYYJAOKPcfkYhBVHjUVYLIiuwCEo/+yfuDsetu3KNavSmw5JEelaaIEItLj',
    'https://unpkg.com/temml@0.10.34/dist/temml.min.js': 'sha384-ISVKFwYYJAOKPcfkYhBVHjUVYLIiuwCEo/+yfuDsetu3KNavSmw5JEelaaIEItLj',
    'https://cdn.jsdelivr.net/npm/temml@0.14.1/dist/temml.min.js': 'sha384-rrgXoAeRkjyrFF8sChql+YEBo5IEpurNPomZGI9Wm2M2/ej1uTcA/K7oGIT4tae6',
    'https://unpkg.com/temml@0.14.1/dist/temml.min.js': 'sha384-rrgXoAeRkjyrFF8sChql+YEBo5IEpurNPomZGI9Wm2M2/ej1uTcA/K7oGIT4tae6',
    'https://cdn.jsdelivr.net/npm/temml@0.10.34/dist/Temml-Local.css': 'sha384-xx094ITgUB4ApCj202/MtYiB+v/Be6wjvY5B9h5hUYuLQxcFzQTqe6Sr2kH9OvIJ',
    'https://unpkg.com/temml@0.10.34/dist/Temml-Local.css': 'sha384-xx094ITgUB4ApCj202/MtYiB+v/Be6wjvY5B9h5hUYuLQxcFzQTqe6Sr2kH9OvIJ',
    'https://cdn.jsdelivr.net/npm/temml@0.14.1/dist/Temml-Local.css': 'sha384-wrAonPpTrJ/7uzMC8LnKSeFSXi7NiAzdpkDAI+GD2Y5mFH9JFCJdHlscsQRFVr7x',
    'https://unpkg.com/temml@0.14.1/dist/Temml-Local.css': 'sha384-wrAonPpTrJ/7uzMC8LnKSeFSXi7NiAzdpkDAI+GD2Y5mFH9JFCJdHlscsQRFVr7x'
  });
  CDN_SRI_BY_URL[LOCAL_ASSET_BASE + 'sre.js'] = 'sha384-V6pm6tmsS6X3JRrqBMUp1aiYPpyJw3PJGy2mJEyN0cQ60kQaa0gO3v2xO8XPS8YB';
  CDN_SRI_BY_URL[LOCAL_ASSET_BASE + 'temml.min.js'] = 'sha384-rrgXoAeRkjyrFF8sChql+YEBo5IEpurNPomZGI9Wm2M2/ej1uTcA/K7oGIT4tae6';
  CDN_SRI_BY_URL[LOCAL_ASSET_BASE + 'Temml-Local.css'] = 'sha384-wrAonPpTrJ/7uzMC8LnKSeFSXi7NiAzdpkDAI+GD2Y5mFH9JFCJdHlscsQRFVr7x';

  function loadScriptChain(urls, isReady) {
    return new Promise(function (resolve, reject) {
      (function tryAt(index) {
        if (isReady()) { resolve({ url: 'preloaded', index: -1 }); return; }
        if (index >= urls.length) { reject(new Error('all script sources failed')); return; }
        if (typeof document !== 'object' || !document || !document.head) { reject(new Error('DOM unavailable for script load')); return; }
        var script = document.createElement('script');
        if (index > 0 || (urls[index] && String(urls[index]).indexOf('https://') === 0)) {
          script.crossOrigin = 'anonymous';
          script.referrerPolicy = 'no-referrer';
        }
        if (CDN_SRI_BY_URL[urls[index]]) {
          script.integrity = CDN_SRI_BY_URL[urls[index]];
        }
        script.src = urls[index];
        script.async = true;
        var settled = false;
        var cleanupScript = function () { script.onload = null; script.onerror = null; };
        var timer = setTimeout(function () {
          if (settled) return;
          settled = true;
          cleanupScript();
          try { script.remove(); } catch (_) {}
          tryAt(index + 1);
        }, 15000);
        script.onload = function () {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          cleanupScript();
          if (isReady()) resolve({ url: urls[index], index: index });
          else { try { script.remove(); } catch (_) {} tryAt(index + 1); }
        };
        script.onerror = function () {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          cleanupScript();
          try { script.remove(); } catch (_) {}
          tryAt(index + 1);
        };
        try {
          document.head.appendChild(script);
        } catch (_) {
          if (!settled) {
            settled = true;
            clearTimeout(timer);
            cleanupScript();
            tryAt(index + 1);
          }
        }
      })(0);
    });
  }

  function loadStyleChain(urls) {
    return new Promise(function (resolve, reject) {
      (function tryAt(index) {
        if (index >= urls.length) { reject(new Error('all stylesheet sources failed')); return; }
        if (typeof document !== 'object' || !document || !document.head) { reject(new Error('DOM unavailable for stylesheet load')); return; }
        var existing = null;
        var existingLinks = document.querySelectorAll('link[data-allo-temml-css]');
        for (var i = 0; i < existingLinks.length; i += 1) {
          if (existingLinks[i].getAttribute('data-allo-temml-css') === urls[index]) {
            existing = existingLinks[i];
            break;
          }
        }
        if (existing) { resolve({ url: urls[index], index: index }); return; }
        var link = document.createElement('link');
        link.rel = 'stylesheet';
        if (index > 0 || (urls[index] && String(urls[index]).indexOf('https://') === 0)) {
          link.crossOrigin = 'anonymous';
          link.referrerPolicy = 'no-referrer';
        }
        if (CDN_SRI_BY_URL[urls[index]]) {
          link.integrity = CDN_SRI_BY_URL[urls[index]];
        }
        link.href = urls[index];
        link.setAttribute('data-allo-temml-css', urls[index]);
        var settled = false;
        var cleanupLink = function () { link.onload = null; link.onerror = null; };
        var timer = setTimeout(function () {
          if (settled) return;
          settled = true;
          cleanupLink();
          try { link.remove(); } catch (_) {}
          tryAt(index + 1);
        }, 15000);
        link.onload = function () {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          cleanupLink();
          resolve({ url: urls[index], index: index });
        };
        link.onerror = function () {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          cleanupLink();
          try { link.remove(); } catch (_) {}
          tryAt(index + 1);
        };
        try {
          document.head.appendChild(link);
        } catch (_) {
          if (!settled) {
            settled = true;
            clearTimeout(timer);
            cleanupLink();
            tryAt(index + 1);
          }
        }
      })(0);
    });
  }

  function ensureTemmlStyles(settings) {
    if (_temmlCssSource && typeof document === 'object' && document && document.querySelector('link[data-allo-temml-css]')) return Promise.resolve();
    if (_temmlCssPromise) return _temmlCssPromise;
    _temmlCssPromise = loadStyleChain(sourceUrls(TEMML_CSS_URLS, settings)).then(function (result) {
      _temmlCssSource = result.url;
      _temmlCssPromise = null;
    }).catch(function (error) {
      _temmlCssPromise = null;
      throw error;
    });
    return _temmlCssPromise;
  }
  function ensureSreScript(settings) {
    if (window.SRE && typeof window.SRE.toSpeech === 'function' &&
        typeof window.SRE.setupEngine === 'function') return Promise.resolve();
    if (_scriptPromise) return _scriptPromise;
    _scriptPromise = loadScriptChain(sourceUrls(SRE_URLS, settings), function () {
      return !!(window.SRE && typeof window.SRE.toSpeech === 'function' &&
        typeof window.SRE.setupEngine === 'function');
    }).then(function (result) {
      _sreSource = result.url;
      _scriptPromise = null;
    }).catch(function (error) {
      _scriptPromise = null;
      throw error;
    });
    return _scriptPromise;
  }

  function ensureTemml(settings, includeStyles) {
    var runtime = (window.temml && typeof window.temml.renderToString === 'function')
      ? Promise.resolve()
      : _temmlPromise;
    if (!runtime) {
      _temmlPromise = loadScriptChain(sourceUrls(TEMML_URLS, settings), function () {
        return !!(window.temml && typeof window.temml.renderToString === 'function');
      }).then(function (result) {
        _temmlSource = result.url;
        _temmlPromise = null;
      }).catch(function (error) {
        _temmlPromise = null;
        throw error;
      });
      runtime = _temmlPromise;
    }
    return runtime.then(function () {
      return includeStyles ? ensureTemmlStyles(settings).catch(function () { return null; }) : null;
    });
  }

  function safeStr(v) {
    if (v == null) return '';
    if (typeof v === 'string') return v;
    try { return String(v); } catch (_) { return ''; }
  }

  function normalizedLanguageName(lang) {
    var value = safeStr(lang).toLowerCase().trim();
    try { value = value.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (_) {}
    value = value.replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
    return value.replace(/[_-].*$/, '').trim();
  }

  function resolveLocale(lang, settings) {
    if (!lang) return 'en';
    var name = normalizedLanguageName(lang);
    if (!name) return 'en';
    if (Object.prototype.hasOwnProperty.call(LANG_NAME_TO_LOCALE, name)) return LANG_NAME_TO_LOCALE[name];
    if (name.length === 2 && Object.prototype.hasOwnProperty.call(SUPPORTED_LOCALES, name)) return name;
    return settings.unsupportedLocale === 'english' ? 'en' : null;
  }

  function settleEngine(features) {
    return Promise.resolve()
      .then(function () { return window.SRE.setupEngine(features); })
      .then(function () { return typeof window.SRE.engineReady === 'function' ? window.SRE.engineReady() : undefined; });
  }

  function setupProfiles(locale, settings, mapBase) {
    var base = { json: mapBase, locale: locale, modality: 'speech' };
    var profiles = [
      { json: mapBase, locale: locale, modality: 'speech', domain: settings.domain, style: settings.style },
      { json: mapBase, locale: locale, modality: 'speech', domain: settings.domain },
      base
    ];
    return (function tryProfile(index) {
      if (index >= profiles.length) return Promise.reject(new Error('math speech profile unavailable'));
      return settleEngine(profiles[index]).then(function () {
        _engineProfile = profiles[index];
      }).catch(function () { return tryProfile(index + 1); });
    })(0);
  }

  function setupEngineAt(locale, settings, mapUrls, index) {
    if (index >= mapUrls.length) return Promise.reject(new Error('all mathmaps sources failed'));
    var mapBase = mapUrls[index];
    return setupProfiles(locale, settings, mapBase).then(function () {
      _engineMapBase = mapBase;
      _engineSignature = [locale, settings.domain, settings.style, mapBase].join('|');
    }).catch(function () { return setupEngineAt(locale, settings, mapUrls, index + 1); });
  }

  function ensureEngine(locale, settings) {
    return ensureSreScript(settings).then(function () {
      var expectedPrefix = [locale, settings.domain, settings.style].join('|') + '|';
      if (_engineSignature && _engineSignature.indexOf(expectedPrefix) === 0) {
        if (typeof window.SRE.engineReady === 'function') {
          return Promise.resolve(window.SRE.engineReady()).catch(function (err) {
            _engineSignature = null;
            throw err;
          });
        }
        return Promise.resolve();
      }
      _engineSignature = null;
      return setupEngineAt(locale, settings, sourceUrls(MATHMAPS_URLS, settings), 0);
    });
  }

  function withEngine(locale, settings, render) {
    var task = _engineQueue.catch(function () { return null; })
      .then(function () { return ensureEngine(locale, settings); })
      .then(render);
    _engineQueue = task.catch(function () { return null; });
    return task;
  }

  function stripLatexDelims(src) {
    var value = String(src).trim();
    value = value.replace(/^\$\$([\s\S]*)\$\$$/, '$1');
    value = value.replace(/^\$([\s\S]*)\$$/, '$1');
    value = value.replace(/^\\\[([\s\S]*)\\\]$/, '$1');
    value = value.replace(/^\\\(([\s\S]*)\\\)$/, '$1');
    return value.trim();
  }

  var ALLOWED_MATHML_TAGS = {
    math: 1, mi: 1, mn: 1, mo: 1, ms: 1, mtext: 1, mspace: 1, mrow: 1,
    mfrac: 1, msqrt: 1, mroot: 1, mstyle: 1, mpadded: 1, mphantom: 1,
    mfenced: 1, menclose: 1, msub: 1, msup: 1, msubsup: 1, munder: 1,
    mover: 1, munderover: 1, mmultiscripts: 1, mprescripts: 1, none: 1,
    mtable: 1, mtr: 1, mtd: 1, mlabeledtr: 1, maligngroup: 1, malignmark: 1,
    semantics: 1, annotation: 1
  };
  var ALLOWED_MATHML_ATTRS = {
    xmlns: 1, display: 1, mathvariant: 1, mathsize: 1, mathcolor: 1,
    mathbackground: 1, dir: 1, stretchy: 1, symmetric: 1, fence: 1,
    separator: 1, lspace: 1, rspace: 1, minsize: 1, maxsize: 1, largeop: 1,
    movablelimits: 1, accent: 1, accentunder: 1, linethickness: 1,
    numalign: 1, denomalign: 1, bevelled: 1, columnalign: 1, rowalign: 1,
    columnspacing: 1, rowspacing: 1, columnlines: 1, rowlines: 1, frame: 1,
    framespacing: 1, equalrows: 1, equalcolumns: 1, rowspan: 1, columnspan: 1,
    width: 1, height: 1, depth: 1, voffset: 1, notation: 1, open: 1, close: 1,
    separators: 1, encoding: 1, 'class': 1, 'aria-label': 1, 'aria-hidden': 1,
    role: 1, scriptlevel: 1, displaystyle: 1, form: 1
  };

  function sanitizeMathML(raw) {
    var extracted = extractMathElement(raw);
    if (!extracted) return null;
    if (typeof DOMParser !== 'function') return null;
    try {
      var doc = new DOMParser().parseFromString(extracted, 'text/html');
      var root = doc.body && doc.body.querySelector('math');
      if (!root) return null;
      var walk = function (node) {
        var children = Array.prototype.slice.call(node.childNodes || []);
        for (var i = 0; i < children.length; i += 1) {
          var child = children[i];
          if (child.nodeType === 3) continue;
          if (child.nodeType !== 1) {
            if (child.parentNode) child.parentNode.removeChild(child);
            continue;
          }
          var tag = String(child.tagName || '').toLowerCase();
          if (!Object.prototype.hasOwnProperty.call(ALLOWED_MATHML_TAGS, tag)) {
            if (child.parentNode) child.parentNode.removeChild(child);
            continue;
          }
          var attrs = Array.prototype.slice.call(child.attributes || []);
          for (var j = 0; j < attrs.length; j += 1) {
            var name = String(attrs[j].name || '').toLowerCase();
            var val = String(attrs[j].value || '');
            if (!Object.prototype.hasOwnProperty.call(ALLOWED_MATHML_ATTRS, name) || /(?:javascript|vbscript|data)\s*:/i.test(val)) {
              child.removeAttribute(attrs[j].name);
            }
          }
          walk(child);
        }
      };
      var rootAttrs = Array.prototype.slice.call(root.attributes || []);
      for (var k = 0; k < rootAttrs.length; k += 1) {
        var rName = String(rootAttrs[k].name || '').toLowerCase();
        var rVal = String(rootAttrs[k].value || '');
        if (!Object.prototype.hasOwnProperty.call(ALLOWED_MATHML_ATTRS, rName) || /(?:javascript|vbscript|data)\s*:/i.test(rVal)) {
          root.removeAttribute(rootAttrs[k].name);
        }
      }
      walk(root);
      var out = root.outerHTML;
      if (!out || !/^<math[\s>]/i.test(out)) return null;
      if (/<(?:script|img|svg|iframe|object|embed|style|form|a)\b|<[^>]*\s+on[a-z]+\s*=|<[^>]*\b(?:javascript|vbscript)\s*:/i.test(out)) return null;
      return out;
    } catch (_) {
      return null;
    }
  }

  function extractMathElement(src) {
    var match = String(src).match(/<math[\s>][\s\S]*?<\/math>/i);
    return match ? match[0] : null;
  }

  function latexToMathML(latex, settings, displayMode, includeStyles) {
    return ensureTemml(settings, includeStyles === true).then(function () {
      var html;
      try {
        html = window.temml.renderToString(latex, {
          displayMode: displayMode !== false,
          throwOnError: false,
          strict: 'warn',
          trust: false
        });
      } catch (_) { return null; }
      if (!html || html.indexOf('<math') === -1) return null;
      if (/temml-error|<merror|<script|javascript:/i.test(html)) return null;
      return sanitizeMathML(html);
    });
  }

  function inputDisplayMode(src, opts) {
    if (opts && typeof opts.displayMode === 'boolean') return opts.displayMode;
    var value = String(src || '').trim();
    return /^\$\$[\s\S]*\$\$$/.test(value) || /^\\\[[\s\S]*\\\]$/.test(value);
  }

  function renderMathML(input, opts) {
    var options = opts || {};
    var src = safeStr(input).trim();
    if (!src) return Promise.resolve(null);
    if (/^<math[\s>]/i.test(src)) return Promise.resolve(sanitizeMathML(src));
    var settings = effectiveSettings(options);
    return latexToMathML(stripLatexDelims(src), settings, inputDisplayMode(src, options), true).catch(function () { return null; });
  }

  function withTimeout(work, timeoutMs) {
    return new Promise(function (resolve) {
      var settled = false;
      var timer = setTimeout(function () {
        if (!settled) { settled = true; resolve(null); }
      }, timeoutMs);
      Promise.resolve(work).then(function (value) {
        if (!settled) { settled = true; clearTimeout(timer); resolve(value); }
      }, function () {
        if (!settled) { settled = true; clearTimeout(timer); resolve(null); }
      });
    });
  }

  window.AlloMathRenderer = {
    renderToString: renderMathML,
    preload: function (opts) {
      return ensureTemml(effectiveSettings(opts || {}), true)
        .then(function () { return true; }).catch(function () { return false; });
    },
    ready: function () {
      return !!(window.temml && typeof window.temml.renderToString === 'function');
    },
    diagnostics: function () {
      return {
        ready: !!(window.temml && typeof window.temml.renderToString === 'function'),
        version: TEMML_VERSION,
        temmlSource: _temmlSource,
        temmlCssSource: _temmlCssSource,
        cssSource: _temmlCssSource,
        localAssetBase: LOCAL_ASSET_BASE,
        role: 'semantic-math-renderer',
        replaces: ['regex-display-primary'],
        preserves: ['processMathHTML-fallback', 'AlgebraCAS-grading', 'MathLive-input', 'SRE-speech']
      };
    }
  };
  function prepareMathForSpeech(mathml, locale) {
    // (2026-12-16, Aaron; Roux physics papers) SRE says "normal" for every upright token: units ("0.1 normal V"),
    // upright Greek capitals ("normal Omega", "normal triangle" for Delta) and \mathrm words temml splits into letters
    // ("normal M normal H of normal z"). Speech only; the visible MathML is unchanged.
    if (typeof DOMParser !== 'function') return mathml;
    var doc = new DOMParser().parseFromString(mathml, 'text/html');
    var root = doc.body && doc.body.querySelector('math');
    if (!root) return mathml;
    var UNITS = { V: 1, mV: 1, kV: 1, MV: 1, 'μV': 1, s: 1, ms: 1, 'μs': 1, ns: 1, ps: 1, fs: 1, m: 1, cm: 1, mm: 1, 'μm': 1, nm: 1, pm: 1, km: 1,
      Hz: 1, kHz: 1, MHz: 1, GHz: 1, THz: 1, A: 1, mA: 1, 'μA': 1, nA: 1, K: 1, mK: 1, 'μK': 1, nK: 1, T: 1, mT: 1, 'μT': 1, G: 1, W: 1, mW: 1, 'μW': 1, kW: 1, MW: 1,
      J: 1, kJ: 1, eV: 1, meV: 1, keV: 1, MeV: 1, GeV: 1, TeV: 1, N: 1, Pa: 1, kPa: 1, mbar: 1, bar: 1, Torr: 1, C: 1, F: 1, 'μF': 1, nF: 1, pF: 1, H: 1, 'Ω': 1, 'kΩ': 1, 'MΩ': 1,
      rad: 1, mrad: 1, sr: 1, mol: 1, mmol: 1, cd: 1, kg: 1, g: 1, mg: 1, L: 1, mL: 1, min: 1, h: 1, dB: 1, dBm: 1, S: 1, Wb: 1, lm: 1, lx: 1, Bq: 1, Gy: 1, Sv: 1 };
    var isMi = function (n) { return n && n.nodeType === 1 && n.localName === 'mi'; };
    var normal = function (n) { return isMi(n) && n.getAttribute('mathvariant') === 'normal'; };
    // Temml 0.14+ appends an empty <mspace></mspace> inside upright single-letter <mrow> wrappers
    // and wraps multi-letter \mathrm words in <mpadded>. Ignore empty filler tokens when unwrapping.
    var isFiller = function (c) {
      return c && c.nodeType === 1 && (
        (c.localName === 'mspace' && !c.getAttribute('width') && !c.textContent.trim()) ||
        (c.localName === 'mtext' && !c.textContent.trim())
      );
    };
    // Strip empty Temml 0.14+ italic-correction <mspace></mspace> fillers (no width/text)
    // so SRE sees clean single-token <mrow> wrappers instead of spurious implicit products.
    Array.prototype.slice.call(root.querySelectorAll('mspace')).forEach(function (ms) {
      if (isFiller(ms)) ms.remove();
    });
    var realChildren = function (el) {
      return Array.prototype.filter.call(el.children || [], function (c) { return !isFiller(c); });
    };
    var isWrapper = function (el) { return el && el.nodeType === 1 && (el.localName === 'mrow' || el.localName === 'mpadded'); };
    // temml wraps each letter of a \mathrm word in its own mrow.
    var letterOf = function (n) {
      if (isWrapper(n)) {
        var kids = realChildren(n);
        if (kids.length === 1) n = kids[0];
      }
      return normal(n) && /^[A-Za-z\u00B5\u03BC]$/.test(n.textContent) ? n : null;
    };
    // 1. Re-join a \mathrm word temml split into one-letter tokens ("M","H","z" -> "MHz").
    Array.prototype.slice.call(root.querySelectorAll('mi, mrow')).forEach(function (node) {
      var mi = node.isConnected ? letterOf(node) : null;
      if (!mi || (node.localName === 'mi' && isWrapper(node.parentNode) && realChildren(node.parentNode).length === 1)) return;
      var next = node.nextElementSibling, nextMi;
      while ((nextMi = letterOf(next)) && /^[A-Za-z]$/.test(nextMi.textContent)) { mi.textContent += nextMi.textContent; var gone = next; next = next.nextElementSibling; gone.remove(); }
    });
    // 2. A unit after a number speaks as a unit ("0.1 volts"): SRE's own MathML-Unit marker. Never a
    // subscripted base (Omega_p is a Rabi frequency, not ohms). A one-letter unit must follow its number,
    // or another unit across "/" or a product dot, so a V or Omega later in a long formula stays a symbol.
    var unitOk = function (n) { return n && n.nodeType === 1 && (n.localName === 'mn' || (n.getAttribute('class') === 'MathML-Unit')); };
    var slot = function (n) { // the node that sits in the row: its one-child mrow/mpadded, or the script it is the base of
      for (var p = n; p.parentNode && p.parentNode.nodeType === 1; p = p.parentNode) {
        var par = p.parentNode;
        if (isWrapper(par) && realChildren(par).length === 1) continue;
        if (/^(msup|msub|msubsup|munder|mover|munderover)$/.test(par.localName) && par.firstElementChild === p) { if (par.localName !== 'msup') return null; continue; }
        return p;
      }
      return p;
    };
    var followsNumber = function (n) {
      var s = slot(n), sawOp = false;
      if (!s) return false;
      for (var guard = 0; s && guard < 12; guard++) {
        var prev = s.previousElementSibling;
        if (!prev) { s = isWrapper(s.parentNode) ? (slot(s.parentNode) || null) : null; continue; }
        s = prev;
        var tx = prev.textContent.trim();
        if (prev.localName === 'mspace' || (prev.localName === 'mo' && /^[⁢⁡ (]?$/.test(tx))) continue;
        if ((prev.localName === 'mo' || prev.localName === 'mi') && /^[\/·⋅∕]$/.test(tx)) { if (sawOp) return false; sawOp = true; continue; } // temml writes "/" as mi
        var last = prev.localName === 'mn' || prev.localName === 'mi' ? prev : (prev.querySelector && (function () { var q = prev.querySelectorAll('mn, mi'); return q.length ? q[q.length - 1] : null; })());
        if (prev.localName === 'msup' && prev.firstElementChild) last = prev.firstElementChild.localName === 'mrow' ? prev.firstElementChild.lastElementChild : prev.firstElementChild;
        return unitOk(last) && (!sawOp || last.localName !== 'mn');
      }
      return false;
    };
    var all = Array.prototype.slice.call(root.querySelectorAll('mn, mi'));
    var seenNumber = false;
    all.forEach(function (n) {
      if (n.localName === 'mn') { seenNumber = true; return; }
      var t = n.textContent.trim();
      if (!seenNumber || UNITS[t] !== 1 || !(normal(n) || t.length > 1) || !slot(n)) return;
      if (n.closest('msub > :not(:first-child), msup > :not(:first-child), msubsup > :not(:first-child)')) return;
      if (t.length > 1 || followsNumber(n)) n.setAttribute('class', 'MathML-Unit');
    });
    // temml writes \% as <mi>%</mi>, which SRE reads as "divided by"; as a unit it says "percent".
    Array.prototype.slice.call(root.querySelectorAll('mi')).forEach(function (mi) {
      if (mi.textContent.trim() === '%') mi.setAttribute('class', 'MathML-Unit');
    });
    // Dirac notation: SRE reads |1> as "divides 1 right angle bracket". Say "ket 1", "bra 1"; |x| stays absolute value.
    var bar = function (n) { return n && /^(mo|mi)$/.test(n.localName) && /^[|∣]$/.test(n.textContent.trim()); };
    var isTok = function (n, ch) { return n && /^(mo|mi)$/.test(n.localName) && n.textContent.trim() === ch; };
    var word = function (w) { var t = doc.createElement('mtext'); t.textContent = w; return t; };
    Array.prototype.slice.call(root.querySelectorAll('mrow, math')).forEach(function (row) {
      var kids = Array.prototype.slice.call(row.children), i, j;
      for (i = 0; i < kids.length; i++) {
        if (bar(kids[i]) && kids[i].isConnected) { // |x> : a bar closed by a right angle bracket before any other bar
          for (j = i + 1; j < kids.length && j < i + 8 && !bar(kids[j]) && !isTok(kids[j], '⟨'); j++) {
            if (isTok(kids[j], '⟩')) { kids[i].replaceWith(word('ket')); kids[j].remove(); break; }
          }
        } else if (isTok(kids[i], '⟨') && kids[i].isConnected) { // <x| : an opening bracket closed by a bar
          for (j = i + 1; j < kids.length && j < i + 8 && !isTok(kids[j], '⟩') && !isTok(kids[j], '⟨'); j++) {
            if (bar(kids[j])) {
              kids[i].replaceWith(word('bra'));
              for (var k = j + 1; k < kids.length && k < j + 8 && !bar(kids[k]) && !isTok(kids[k], '⟨'); k++) { // <a|b>
                if (isTok(kids[k], '⟩')) { if (k > j + 1) { row.insertBefore(word('ket'), kids[j + 1]); kids[k].remove(); } break; }
              }
              kids[j].remove(); break;
            }
          }
        }
      }
    });
    // Isotopes: {}^{133}Cs reads "to the 133rd power Cs"; say the element, then its mass number.
    Array.prototype.slice.call(root.querySelectorAll('msup')).forEach(function (sup) {
      var base = sup.firstElementChild, mass = base && base.nextElementSibling, el = sup.nextElementSibling;
      if (!base || base.childElementCount || base.textContent.trim() || !mass || mass.localName !== 'mn' || !el) return;
      if (isWrapper(el)) { // temml: <mrow><mtext></mtext><mi>Cs</mi></mrow> or <mpadded><mi>Cs</mi></mpadded>
        var real = realChildren(el);
        if (real.length !== 1) return;
        el = real[0];
      }
      if (!isMi(el) || !/^[A-Z][a-z]?$/.test(el.textContent.trim())) return;
      sup.remove(); el.parentNode.insertBefore(mass, el.nextSibling);
    });
    // Particle charges (English): pi^+ pi^- is "pi plus pi minus", not "the plus power of pi".
    if (/^en\b/i.test(locale || 'en')) Array.prototype.slice.call(root.querySelectorAll('msup')).forEach(function (sup) {
      var base = sup.firstElementChild, ch = base && base.nextElementSibling;
      if (!base || !ch || ch.localName !== 'mo' || !/^[+\u2212-]$/.test(ch.textContent.trim()) || !isMi(base) || base.textContent.trim().length !== 1) return;
      var row = doc.createElement('mrow'), w = doc.createElement('mtext');
      w.textContent = ch.textContent.trim() === '+' ? 'plus' : 'minus';
      row.appendChild(base); row.appendChild(w); sup.replaceWith(row);
      // pi^+ pi^-(gamma): the bracketed photon is optional, not a product
      var o = row.nextElementSibling, g = o && o.nextElementSibling, c = g && g.nextElementSibling;
      if (o && o.localName === 'mrow') {
        var rk = realChildren(o);
        if (rk.length === 3 && isTok(rk[0], '(') && isMi(rk[1]) && isTok(rk[2], ')')) { o = rk[0]; g = rk[1]; c = rk[2]; }
      }
      if (isTok(o, '(') && isMi(g) && isTok(c, ')')) { var t1 = doc.createElement('mtext'), t2 = doc.createElement('mtext'); t1.textContent = 'open paren'; t2.textContent = 'close paren'; o.replaceWith(t1); c.replaceWith(t2); }
    });
    // theta^* is "theta star" (English), not "theta raised to the asterisk power"; theta_X^* keeps its subscript.
    if (/^en\b/i.test(locale || 'en')) Array.prototype.slice.call(root.querySelectorAll('msup, msubsup')).forEach(function (el) {
      var star = el.lastElementChild;
      if (!star || !/^[*\u2217\u22C6]$/.test(star.textContent.trim()) || star.children.length > 1) return;
      var w = doc.createElement('mtext'); w.textContent = 'star';
      if (el.localName === 'msup') { var row = doc.createElement('mrow'); row.appendChild(el.firstElementChild); row.appendChild(w); el.replaceWith(row); }
      else { var sub = doc.createElement('msub'); sub.appendChild(el.children[0]); sub.appendChild(el.children[0]); var r2 = doc.createElement('mrow'); r2.appendChild(sub); r2.appendChild(w); el.replaceWith(r2); }
    });
    // 3. Any other one-character upright token is just upright type (Omega, d, e): drop the variant SRE reads as "normal".
    Array.prototype.slice.call(root.querySelectorAll('mi[mathvariant="normal"]')).forEach(function (mi) {
      if (mi.getAttribute('class') !== 'MathML-Unit' && mi.textContent.trim().replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, '_').length === 1) mi.removeAttribute('mathvariant');
    });
    return root.outerHTML;
  }
  function polishSpeech(spoken, mathml, locale) {
    var s = String(spoken || '');
    if (!/^en\b/i.test(locale || 'en')) return s;
    // A leading "~" before a magnitude is "approximately" in physics, not a tilde.
    if (/^\s*<math[^>]*>\s*(?:<semantics>\s*)?(?:<mrow>\s*)*<mo>[∼~]<\/mo>/.test(mathml)) s = s.replace(/^tilde\b/, 'approximately');
    // SRE 4.1.4 names capital Delta "triangle", Lambda "Lamda" and h-bar "italic h over two pi". Renamed only when the
    // expression holds that letter and no triangle symbol.
    if (/\u0394/.test(mathml) && !/[\u25B2-\u25BF\u22BF\u2206]/.test(mathml)) s = s.replace(/\btriangle\b/g, 'Delta');
    if (/[\u039B\u03BB]/.test(mathml)) s = s.replace(/\b([Ll])amda\b/g, '$1ambda');
    if (/\u210F/.test(mathml)) s = s.replace(/\bitalic h over two pi\b/g, 'h-bar');
    if (/%/.test(mathml)) s = s.replace(/\s*%(?=\s|$)/g, ' percent');
    // Integrated luminosity: 460 fb^-1 is "460 inverse femtobarns".
    var barns = { ab: 'attobarns', fb: 'femtobarns', pb: 'picobarns', nb: 'nanobarns' };
    s = s.replace(/\b(?:times )?(ab|fb|pb|nb) to the negative 1 power\b/g, function (m, u) { return 'inverse ' + barns[u]; });
    return s;
  }

  window.AlloMathSpeech = {
    toSpeech: function (input, opts) {
      var options = opts || {};
      var src = safeStr(input).trim();
      if (!src) return Promise.resolve(null);
      var settings = effectiveSettings(options);
      var locale = resolveLocale(options.lang || options.locale, settings);
      if (!locale) return Promise.resolve(null);
      var timeoutMs = (typeof options.timeoutMs === 'number' && Number.isFinite(options.timeoutMs) && options.timeoutMs > 0)
        ? Math.min(options.timeoutMs, 60000) : 10000;
      var mathml = /<math[\s>]/i.test(src)
        ? Promise.resolve(typeof DOMParser === 'function' ? sanitizeMathML(src) : extractMathElement(src))
        : latexToMathML(stripLatexDelims(src), settings, true, false);
      var work = mathml.then(function (value) {
        if (!value) return null;
        return withEngine(locale, settings, function () {
          var forSpeech = value;
          try { forSpeech = prepareMathForSpeech(value, locale) || value; } catch (_) { forSpeech = value; }
          var spoken = safeStr(window.SRE.toSpeech(forSpeech)).trim();
          try { spoken = polishSpeech(spoken, value, locale); } catch (_) {}
          return spoken || null;
        });
      });
      return withTimeout(work, timeoutMs);
    },
    ready: function () {
      return !!(window.SRE && typeof window.SRE.toSpeech === 'function');
    },
    preload: function (opts) {
      var options = opts || {};
      var settings = effectiveSettings(options);
      var locale = resolveLocale(options.lang || options.locale || 'en', settings) || 'en';
      return Promise.all([
        ensureTemml(settings, false),
        withEngine(locale, settings, function () { return true; })
      ]).then(function () { return true; }).catch(function () { return false; });
    },
    configure: function (next) {
      _settings = effectiveSettings(next || {});
      _engineSignature = null;
      try { window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(_settings)); } catch (_) {}
      return settingsCopy();
    },
    settings: settingsCopy,
    diagnostics: function () {
      return {
        ready: !!(window.SRE && typeof window.SRE.toSpeech === 'function'),
        sreVersion: SRE_VERSION,
        temmlVersion: TEMML_VERSION,
        sreSource: _sreSource,
        temmlSource: _temmlSource,
        temmlCssSource: _temmlCssSource,
        mathmapsSource: _engineMapBase,
        engineSignature: _engineSignature,
        engineProfile: _engineProfile,
        localAssetBase: LOCAL_ASSET_BASE,
        settings: settingsCopy(),
        supportedLocales: Object.keys(SUPPORTED_LOCALES)
      };
    }
  };

  if (typeof console === 'object' && console && typeof console.log === 'function') {
    console.log('[AlloMathRuntime] offline-first Temml ' + TEMML_VERSION + ' renderer + SRE ' + SRE_VERSION + ' speech ready');
  }
})();
