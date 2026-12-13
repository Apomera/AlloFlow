/**
 * liblouis_braille_loader.js — AlloFlow UEB Grade 2 braille (liblouis)
 *
 * Upgrades AlloFlow's Electronic Braille (.brf) export from the hand-rolled
 * Grade-1 (uncontracted, English-only) converter to UEB Grade 2 (contracted)
 * using liblouis — the open-source braille translator behind NVDA, JAWS and
 * BrailleBlaster. liblouis-js (Reiner Dolp), GPL-3.0; tables LGPL-2.1+.
 *
 * Exposes a single fallback-safe entry point:
 *     window.AlloBraille.toUEB(text) -> Promise<string|null>
 * Resolves to a BRF-ready ASCII-braille string (UEB Grade 2), or NULL on ANY
 * problem (offline, load failure, unexpected API). The caller MUST fall back
 * to its existing Grade-1 converter when this returns null/throws, so the
 * worst case is exactly today's behaviour — never a regression.
 *
 * Lazy: the ~2 MB liblouis build + tables are fetched only on the first call
 * (i.e. only when a teacher actually exports braille), never at page load.
 *
 * NOTE (2026-07-05): written against the verified liblouis@0.4.0 easy-api
 * (globals window.liblouis / window.LiblouisEasyApi; translateString;
 * enableOnDemandTableLoading) and the liblouis-build tables on jsDelivr, but
 * NOT yet browser-smoke-tested. If liblouis fails to initialise the export
 * silently keeps working via the Grade-1 fallback.
 */

// ── Grade-1 (uncontracted) Braille-ASCII — the offline, no-WASM converter ────
// shared by BOTH .brf export lanes (the PDF remediation view + the Document
// Builder export menu) so they can't drift. Fixes over the old inline copies:
//   - a letter sign (dots 5-6 = ';') after a number so "1a" reads as "1" then
//     "a", not "11" (the digits 1-0 share the a-j cells);
//   - smart-punctuation normalization + NFD accent folding (curly quotes, em/en
//     dashes, e-acute -> e) so accented / typographic text transliterates
//     instead of being silently dropped;
//   - word-aware 40-cell wrapping (no mid-word breaks); and
//   - a dropped-character count (opts.withMeta) so a caller can warn honestly
//     when a script has no Grade-1 English braille equivalent (CJK, Arabic...).
var _G1_DIGIT = Object.assign(Object.create(null), { '1': 'A', '2': 'B', '3': 'C', '4': 'D', '5': 'E', '6': 'F', '7': 'G', '8': 'H', '9': 'I', '0': 'J' });
// Supported UEB symbols expressed as North-American Braille ASCII. Anything
// outside this explicit set is counted and omitted instead of passing raw ASCII
// through as an unrelated braille cell.
var _G1_PUNCT = Object.assign(Object.create(null), {
  ',': '1', ';': '2', ':': '3', '.': '4', '!': '6', '?': '8',
  '(': '"<', ')': '">', "'": "'", '-': '-', '/': '_/',
  '*': '"9', '&': '@&', '+': '"6', '=': '"7', '<': '@<', '>': '@>',
  '%': '.0', '^': '^', '~': '@9', '[': '.<', ']': '.>', '{': '_<', '}': '_>',
  '_': '..-', '@': '@A', '#': '_?', '$': '$', '\\': '_*', '|': '_\\'
});
var _G1_SMART = Object.assign(Object.create(null), {
  '\u2018': "'", '\u2019': "'", '\u2013': '-', '\u2014': '-', '\u2011': '-', '\u2026': '...', '\u00a0': ' ',
  '\u202f': ' ', '\u2009': ' ', '\u2002': ' ', '\u2003': ' ', '\u2007': ' ', '\u00ad': '', '\u200b': '', '\ufeff': '',
  '\u2022': '*', '\u00a9': '(c)', '\u00ae': '(R)', '\u2122': '(TM)', '\u00a7': 'sec. ', '\u20ac': 'EUR ', '\u00a3': 'GBP ', '\u00a2': ' cents', '\u00a5': 'JPY ', '\u2030': ' per mille',
  '\u2032': "'", '\u2033': '"',
  '\u00d7': ' * ', '\u00f7': ' / ', '\u2212': '-', '\u00b1': '+/-', '\u2264': '<=', '\u2265': '>=',
  '\u2260': '!=', '\u2248': '~=', '\u00b0': ' deg', '\u2192': ' -> ', '\u2190': ' <- ',
  '\u2194': ' <-> ', '\u21cc': ' <-> ', '\u21d2': ' => ', '\u21d4': ' <=> ',
  '\u00b2': '^2', '\u00b3': '^3', '\u00b9': '^1',
  '\u2070': '^0', '\u2074': '^4', '\u2075': '^5', '\u2076': '^6', '\u2077': '^7', '\u2078': '^8', '\u2079': '^9',
  '\u207a': '^+', '\u207b': '^-', '\u207d': '^(', '\u207e': '^)',
  '\u2080': '0', '\u2081': '1', '\u2082': '2', '\u2083': '3', '\u2084': '4',
  '\u2085': '5', '\u2086': '6', '\u2087': '7', '\u2088': '8', '\u2089': '9',
  '\u208a': '+', '\u208b': '-', '\u208d': '(', '\u208e': ')',
  '\u03b1': 'alpha', '\u03b2': 'beta', '\u03b3': 'gamma', '\u03b4': 'delta', '\u03b5': 'epsilon',
  '\u03b6': 'zeta', '\u03b7': 'eta', '\u03b8': 'theta', '\u03ba': 'kappa', '\u03bb': 'lambda',
  '\u03bc': 'mu', '\u03bd': 'nu', '\u03c0': 'pi', '\u03c1': 'rho', '\u03c3': 'sigma',
  '\u03c4': 'tau', '\u03c6': 'phi', '\u03c7': 'chi', '\u03c8': 'psi', '\u03c9': 'omega',
  '\u0393': 'Gamma', '\u0394': 'Delta', '\u0398': 'Theta', '\u039b': 'Lambda', '\u03a0': 'Pi',
  '\u03a3': 'Sigma', '\u03a6': 'Phi', '\u03a8': 'Psi', '\u03a9': 'Omega',
  '\u221e': 'infinity', '\u221a': 'sqrt', '\u2211': 'sum ', '\u220f': 'prod ', '\u222b': 'integral ',
  '\u2202': 'partial ', '\u2207': 'nabla ', '\u22c5': ' * ', '\u00b7': ' * ', '\u221d': ' proportional to ',
  '\u2261': ' equiv ', '\u2245': ' congruent to ', '\u223c': ' ~ ',
  '\u2208': ' in ', '\u2209': ' not in ', '\u2282': ' subset ', '\u2286': ' subseteq ',
  '\u222a': ' union ', '\u2229': ' intersect ', '\u2205': 'empty set',
  '\u2200': 'for all ', '\u2203': 'there exists ', '\u00ac': 'not ', '\u2227': ' and ', '\u2228': ' or ', '\u2234': 'therefore ',
  '\u2220': 'angle ', '\u22a5': ' perpendicular to ', '\u2225': ' parallel to ', '\u25b3': 'triangle ',
  '\u00bd': '1/2', '\u00bc': '1/4', '\u00be': '3/4', '\u2153': '1/3', '\u2154': '2/3',
  '\u215b': '1/8', '\u215c': '3/8', '\u215d': '5/8', '\u215e': '7/8'
});
var _G1_SMART_RE = new RegExp('[' + Object.keys(_G1_SMART).map(function (k) { return k.replace(/[\\\]^-]/g, '\\$&'); }).join('') + ']', 'g');
var _G1_PREFIX = /[#,;@_^".]$/;
function _safeBrailleStr(text) {
  if (text == null) return '';
  if (typeof text === 'string') return text;
  try { return String(text); } catch (_) { return ''; }
}
function _g1HardSplit(word, into, cells) {
  // Numeric continuation indicator (dot 5 = ") keeps a divided numeric item
  // in numeric mode on the next braille line.
  if (/^#[A-J14]+$/.test(word)) {
    while (word.length > cells) { into.push(word.slice(0, cells - 1) + '"'); word = word.slice(cells - 1); }
    if (word) into.push(word);
    return;
  }
  while (word.length > cells) {
    var cut = cells;
    while (cut > 1 && _G1_PREFIX.test(word.slice(0, cut))) cut--;
    into.push(word.slice(0, cut));
    word = word.slice(cut);
  }
  if (word) into.push(word);
}
function _g1Wrap(line, into, cells) {
  if (line.length <= cells) { into.push(line); return; }
  var words = line.split(' '), cur = '';
  for (var i = 0; i < words.length; i++) {
    var w = words[i];
    if (!w) continue;
    if (w.length > cells) { if (cur) { into.push(cur); cur = ''; } _g1HardSplit(w, into, cells); continue; }
    if (!cur) cur = w;
    else if (cur.length + 1 + w.length <= cells) cur += ' ' + w;
    else { into.push(cur); cur = w; }
  }
  if (cur) into.push(cur);
}
function toGrade1BRF(text, opts) {
  var src = _safeBrailleStr(text);
  var rawCells = opts && opts.cellsPerLine;
  var cells = Math.max(2, Math.floor(Number.isFinite(Number(rawCells)) && Number(rawCells) > 0 ? Number(rawCells) : 40));
  src = src.replace(_G1_SMART_RE, function (c) { return _G1_SMART[c] || ''; });
  try { src = src.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (_) {}
  var lines = src.replace(/\r\n?/g, '\n').split('\n');
  var out = [], dropped = 0;
  for (var li = 0; li < lines.length; li++) {
    var chars = Array.from(lines[li]), bl = '', numMode = false;
    for (var i = 0; i < chars.length; i++) {
      var ch = chars[i];
      if (ch >= '0' && ch <= '9') { if (!numMode) { bl += '#'; numMode = true; } bl += _G1_DIGIT[ch]; continue; }
      if (numMode && (ch === ',' || ch === '.')) { bl += _G1_PUNCT[ch]; continue; }
      if (numMode && ch >= 'a' && ch <= 'j') bl += ';';
      numMode = false;
      if (ch >= 'a' && ch <= 'z') { bl += ch.toUpperCase(); continue; }
      if (ch >= 'A' && ch <= 'Z') {
        var end = i;
        while (end < chars.length && chars[end] >= 'A' && chars[end] <= 'Z') end++;
        var prevIsLetter = i > 0 && /[A-Za-z]/.test(chars[i - 1]);
        var nextIsLetter = end < chars.length && /[A-Za-z]/.test(chars[end]);
        if (!prevIsLetter && !nextIsLetter && end - i >= 2) { bl += ',,' + chars.slice(i, end).join(''); i = end - 1; }
        else bl += ',' + ch;
        continue;
      }
      if (ch === ' ' || ch === '\t') { bl += ' '; continue; }
      if (ch === '\u201c' || ch === '\u00ab') { bl += '8'; continue; }
      if (ch === '\u201d' || ch === '\u00bb') { bl += '0'; continue; }
      if (ch === '"') {
        var prev = i > 0 ? chars[i - 1] : '';
        bl += (!prev || /\s|[([{]/.test(prev)) ? '8' : '0';
        continue;
      }
      if (_G1_PUNCT[ch] !== undefined) { bl += _G1_PUNCT[ch]; continue; }
      dropped++;
    }
    _g1Wrap(bl, out, cells);
  }
  var brf = out.join('\r\n');
  return (opts && opts.withMeta) ? { brf: brf, dropped: dropped } : brf;
}
function countUntranslatedUEB(brfText) {
  if (typeof brfText !== 'string' || !brfText) return 0;
  var matches = brfText.match(/\\x[0-9a-fA-F]{4,6}\/|_\*x[0-9a-fA-F]{4,6}_\//gi);
  return matches ? matches.length : 0;
}
if (typeof window === 'object' && window) {
  window.AlloBraille = window.AlloBraille || {};
  if (typeof window.AlloBraille.toGrade1BRF !== 'function') window.AlloBraille.toGrade1BRF = toGrade1BRF;
  window.AlloBraille.countUntranslatedUEB = countUntranslatedUEB;
}
if (typeof module !== 'undefined' && module.exports) module.exports = { toGrade1BRF: toGrade1BRF, countUntranslatedUEB: countUntranslatedUEB };

// ── UEB Grade 2 (contracted) via liblouis — browser only, lazy ──────────────
if (typeof window === 'object' && window) (function () {
  'use strict';
  if (window.AlloBraille && typeof window.AlloBraille.toUEB === 'function') return;

  var BUILD_URL = 'https://cdn.jsdelivr.net/npm/liblouis-build@3.2.0-rc/build-no-tables-utf16.js';
  var BUILD_SRI = 'sha384-3Vz78wWt7SvsOjLwy4TxCA4j+7dd+Uvm5v5QAu0nYgfuPbg/cjGOh9CopBroasyS';
  var EASY_URL = 'https://cdn.jsdelivr.net/npm/liblouis@0.4.0/easy-api.js';
  var EASY_SRI = 'sha384-OAr26nwiJiYKNHBnvR/EnsmSQ/QZzaZE31CCJz3XnwgQrfr3ySzBXI52LAJ+HbZ3';
  var TABLES_URL = 'https://cdn.jsdelivr.net/npm/liblouis-build@3.2.0-rc/tables/';
  var SRI_BY_URL = Object.create(null);
  SRI_BY_URL[BUILD_URL] = BUILD_SRI;
  SRI_BY_URL[EASY_URL] = EASY_SRI;
  // UEB Grade 2 (contracted), with the Unicode display table so translateString
  // returns Unicode braille cells that we map to Braille-ASCII below.
  var TABLE_LIST = 'unicode.dis,en-ueb-g2.ctb';
  // liblouis only loads tables on demand inside workers/Node; on the page it threw and every
  // export silently fell back to Grade 1. These pinned tables are preloaded into its memory FS.
  var TABLE_SRI = Object.assign(Object.create(null), {
    'unicode.dis': 'sha384-fBT9bkr3oCmqQb5fyJCc8J3+w43qhDL2hpSmmbsE17g0kPraarYRwIsawqHGetx7',
    'en-ueb-g2.ctb': 'sha384-qwjAaNDQPFi8GG0D/urmky6ffUN+g665PJ8j40eDkYNQJDKhNlsTNdtZP1q0PGug',
    'en-ueb-g1.ctb': 'sha384-QH3fg3obrheQk2zzbWCTVNmOmldmGPWAAHMN/iK93KdlwIcLNPhsvQJekcTabheH',
    'en-ueb-chardefs.uti': 'sha384-ibFw1IymJGp1jzMagSSIFUSwMQYM/9Yi/rcSw6PkGyZUKKuYaU6hwyRmLKR2+0hi',
    'en-ueb-math.ctb': 'sha384-xua4mrwIDKlAEU8TRfhO3ng+w/mJSnAu2urDN0r0tSnKLuuAw14MgUHUHLBh/wGs',
    'braille-patterns.cti': 'sha384-cBOmWAparMMRgiwk0xitr76Z7s45aBw/83J6pv+/qfI8PVYbf7E3J5UcdYIeUXxv',
    'latinLetterDef8Dots.uti': 'sha384-2A1ef/MBSFc6YHAXMLCsSbh2FL1Lc+rbu84SCTrJD1T+OwKlwFhSJVXSW2mc8v6u'
  });
  var _tablePrefix = '';
  function tableList() {
    return _tablePrefix ? TABLE_LIST.split(',').map(function (n) { return _tablePrefix + n; }).join(',') : TABLE_LIST;
  }
  function preloadTables(inst) {
    var FS = inst && typeof inst.getFilesystem === 'function' ? inst.getFilesystem() : null;
    if (!FS || typeof fetch !== 'function') return Promise.reject(new Error('liblouis filesystem unavailable'));
    try { FS.mkdir('/tables'); } catch (_) {}
    var seen = Object.create(null), queue = TABLE_LIST.split(',');
    function next() {
      while (queue.length && seen[queue[0]]) queue.shift();
      if (!queue.length) return Promise.resolve();
      var name = queue.shift();
      seen[name] = true;
      if (!TABLE_SRI[name]) return Promise.reject(new Error('unpinned braille table ' + name));
      return fetch(TABLES_URL + name, { integrity: TABLE_SRI[name], credentials: 'omit', mode: 'cors' }).then(function (res) {
        if (!res.ok) throw new Error('braille table ' + name + ' HTTP ' + res.status);
        return res.text();
      }).then(function (text) {
        FS.writeFile('/tables/' + name, text);
        text.replace(/^[ \t]*include[ \t]+(\S+)/gm, function (m, inc) { if (!seen[inc]) queue.push(inc); return m; });
        return next();
      });
    }
    return next();
  }
  var CELLS_PER_LINE = 40;

  // Unicode braille (U+2800 + 6-bit dot value) → North-American Braille ASCII
  // (0x20–0x5F). Index = dot value (dot1=1,dot2=2,dot3=4,dot4=8,dot5=16,dot6=32).
  var ASCII_BRAILLE = " A1B'K2L@CIF/MSP\"E3H9O6R^DJG>NTQ,*5<-U8V.%[$+X!&;:4\\0Z7(_?W]#Y)=";

  var _readyPromise = null;

  function isRemoteCdnDisabled() {
    return (typeof window === 'object' && window && (
      window._isDesktopBundledApp === true ||
      window.__alloOfflineOnly === true ||
      window.__ALLO_LOCAL_BOX === true ||
      !!window.__alloQrStudentMode ||
      window._alloQrBlocked === true
    )) || (typeof navigator !== 'undefined' && navigator && navigator.onLine === false);
  }

  function isLiblouisModule(mod) {
    return !!(mod && typeof mod === 'object' && typeof mod.ccall === 'function' && (typeof mod._lou_translateString === 'function' || typeof mod._lou_version === 'function'));
  }

  function loadScript(src) {
    if (isRemoteCdnDisabled()) {
      return Promise.reject(new Error('External liblouis CDN is disabled in this mode'));
    }
    if (typeof document !== 'object' || !document || !document.head) {
      return Promise.reject(new Error('DOM unavailable for loading ' + src));
    }
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      if (SRI_BY_URL[src]) s.integrity = SRI_BY_URL[src];
      s.crossOrigin = 'anonymous';
      s.referrerPolicy = 'no-referrer';
      s.src = src;
      s.async = true;
      var settled = false;
      var cleanup = function () { s.onload = null; s.onerror = null; };
      var timer = setTimeout(function () {
        if (settled) return;
        settled = true;
        cleanup();
        try { s.remove(); } catch (_) {}
        reject(new Error('timed out loading ' + src));
      }, 15000);
      s.onload = function () {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        cleanup();
        resolve();
      };
      s.onerror = function () {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        cleanup();
        try { s.remove(); } catch (_) {}
        reject(new Error('failed to load ' + src));
      };
      try {
        document.head.appendChild(s);
      } catch (err) {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          cleanup();
          reject(err);
        }
      }
    });
  }

  function getInstance() {
    // easy-api auto-creates window.liblouis when the build is ready; otherwise
    // construct one from the build global (liblouisBuild / liblouis Module).
    if (window.liblouis && typeof window.liblouis.translateString === 'function') return window.liblouis;
    if (typeof window.LiblouisEasyApi === 'function') {
      try {
        var build = (typeof window.liblouisBuild !== 'undefined') ? window.liblouisBuild
          : (isLiblouisModule(window.Module) ? window.Module : undefined);
        var inst = new window.LiblouisEasyApi(build);
        if (inst && typeof inst.translateString === 'function') { window.liblouis = inst; return inst; }
      } catch (_) {}
    }
    return null;
  }

  function waitForReady(timeoutMs) {
    var deadline = Date.now() + (timeoutMs || 12000);
    return new Promise(function (resolve, reject) {
      (function poll() {
        var inst = getInstance();
        if (inst) {
          try { inst.version(); resolve(inst); return; } catch (_) { /* runtime not up yet */ }
        }
        if (Date.now() > deadline) { reject(new Error('liblouis did not initialise in time')); return; }
        setTimeout(poll, 150);
      })();
    });
  }

  function ensureReady() {
    if (_readyPromise) return _readyPromise;
    var hasBuild = typeof window === 'object' && window && (window.liblouis || window.liblouisBuild || isLiblouisModule(window.Module));
    var hasEasy = typeof window === 'object' && window && (window.liblouis || typeof window.LiblouisEasyApi === 'function');
    _readyPromise = (hasBuild ? Promise.resolve() : loadScript(BUILD_URL))
      .then(function () { return hasEasy ? Promise.resolve() : loadScript(EASY_URL); })
      .then(function () { return waitForReady(12000); })
      .then(function (inst) {
        if (isRemoteCdnDisabled()) return inst;
        try { inst.enableOnDemandTableLoading(TABLES_URL); return inst; } catch (_) { /* page thread: preload instead */ }
        return preloadTables(inst).then(function () { _tablePrefix = '/tables/'; return inst; });
      })
      .catch(function (e) { _readyPromise = null; throw e; }); // allow a later retry
    return _readyPromise;
  }

  function unicodeBrailleToAscii(s) {
    var out = '';
    for (var i = 0; i < s.length; i++) {
      var code = s.charCodeAt(i);
      if (code >= 0x2800 && code <= 0x28ff) {
        out += ASCII_BRAILLE[code & 0x3f] || ' '; // mask to 6 dots (drop dots 7/8 for BRF)
      } else if (code === 0x20 || code === 0x09) {
        out += ' ';
      } else {
        // Any stray literal char liblouis passed through — keep printable ASCII.
        out += (code >= 0x20 && code <= 0x7e) ? s[i] : '';
      }
    }
    return out;
  }

  // Greedy word-wrap at CELLS_PER_LINE, breaking on spaces; hard-split words
  // without stranding UEB prefix indicators. Preserves the embosser's 40-cell default.
  function wrap(asciiLine, into) {
    _g1Wrap(asciiLine, into, CELLS_PER_LINE);
  }

  window.AlloBraille = Object.assign(window.AlloBraille || {}, {
    /**
     * Translate plain text to UEB Grade 2 Braille-ASCII (BRF-ready). Resolves
     * to a string, or NULL if liblouis is unavailable / anything goes wrong.
     */
    toUEB: function (text) {
      var src = _safeBrailleStr(text);
      if (!src.trim()) return Promise.resolve(null);
      return ensureReady().then(function (inst) {
        var lines = src.replace(/\r\n?/g, '\n').split('\n');
        var out = [];
        for (var i = 0; i < lines.length; i++) {
          var line = lines[i];
          if (!line.trim()) { out.push(''); continue; }
          var braille = inst.translateString(tableList(), line);
          if (braille == null) return null; // treat as failure → caller falls back
          wrap(unicodeBrailleToAscii(braille), out);
        }
        var result = out.join('\r\n');
        // Sanity gate: if we somehow produced nothing usable, signal fallback.
        return result && result.replace(/[\s]/g, '').length ? result : null;
      }).catch(function () { return null; });
    },
    _tableList: TABLE_LIST
  });

  if (typeof console === 'object' && console && typeof console.log === 'function') {
    console.log('[AlloBraille] liblouis_braille_loader.js ready — window.AlloBraille.toUEB(text) (lazy UEB Grade 2) + toGrade1BRF(text) (Grade 1)');
  }
})();
