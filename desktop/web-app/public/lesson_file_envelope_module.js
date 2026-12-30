(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    root.AlloLessonFileEnvelope = api;
    root.AlloModules = root.AlloModules || {};
    root.AlloModules.LessonFileEnvelope = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function () {
  'use strict';

  var FORMAT = 'alloflow-lesson-file';
  var VERSION = 1;
  var DEFAULT_APP_URL = 'https://alloflow.dev/app/';
  var DEFAULT_LAUNCHER_URL = 'https://alloflow.dev/launch.html';
  var MAX_HTML_BYTES = 55 * 1024 * 1024;
  var MAX_LESSON_BYTES = 50 * 1024 * 1024;

  var _nodeCrypto = null;
  try {
    if (typeof require === 'function' && typeof process !== 'undefined' && process && process.versions && process.versions.node) {
      _nodeCrypto = require('node:crypto');
    }
  } catch (_) {
    _nodeCrypto = null;
  }

  function utf8Bytes(str) {
    var text = String(str == null ? '' : str);
    if (typeof TextEncoder !== 'undefined') {
      return new TextEncoder().encode(text);
    }
    if (typeof Buffer !== 'undefined') {
      return new Uint8Array(Buffer.from(text, 'utf8'));
    }
    var out = [];
    for (var i = 0; i < text.length; i += 1) {
      var code = text.charCodeAt(i);
      if (code < 0x80) {
        out.push(code);
      } else if (code < 0x800) {
        out.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
      } else if (code >= 0xd800 && code <= 0xdbff && i + 1 < text.length) {
        var lo = text.charCodeAt(i + 1);
        if (lo >= 0xdc00 && lo <= 0xdfff) {
          var cp = 0x10000 + (((code - 0xd800) << 10) | (lo - 0xdc00));
          out.push(
            0xf0 | (cp >> 18),
            0x80 | ((cp >> 12) & 0x3f),
            0x80 | ((cp >> 6) & 0x3f),
            0x80 | (cp & 0x3f)
          );
          i += 1;
        } else {
          out.push(0xef, 0xbf, 0xbd);
        }
      } else {
        out.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
      }
    }
    return new Uint8Array(out);
  }

  function utf8ByteLength(str) {
    var text = String(str == null ? '' : str);
    if (typeof Buffer !== 'undefined') return Buffer.byteLength(text, 'utf8');
    return utf8Bytes(text).length;
  }

  // Standard FIPS 180-4 SHA-256 fallback so build() and read() stay synchronous
  // and deterministic across file:// pages, non-HTTPS dev origins, and jsdom.
  var _SHA256_K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ]);

  function _pureSha256Bytes(bytes) {
    var len = bytes.length;
    var bitLenHi = Math.floor((len * 8) / 0x100000000);
    var bitLenLo = (len * 8) >>> 0;
    var totalLen = ((len + 9 + 63) & ~63);
    var buf = new Uint8Array(totalLen);
    buf.set(bytes);
    buf[len] = 0x80;
    var dv = new DataView(buf.buffer);
    dv.setUint32(totalLen - 8, bitLenHi, false);
    dv.setUint32(totalLen - 4, bitLenLo, false);

    var h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
    var h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
    var w = new Uint32Array(64);

    for (var offset = 0; offset < totalLen; offset += 64) {
      for (var i = 0; i < 16; i += 1) {
        w[i] = dv.getUint32(offset + i * 4, false);
      }
      for (var j = 16; j < 64; j += 1) {
        var s0 = ((w[j - 15] >>> 7) | (w[j - 15] << 25)) ^ ((w[j - 15] >>> 18) | (w[j - 15] << 14)) ^ (w[j - 15] >>> 3);
        var s1 = ((w[j - 2] >>> 17) | (w[j - 2] << 15)) ^ ((w[j - 2] >>> 19) | (w[j - 2] << 13)) ^ (w[j - 2] >>> 10);
        w[j] = (w[j - 16] + s0 + w[j - 7] + s1) >>> 0;
      }
      var a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
      for (var k = 0; k < 64; k += 1) {
        var S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        var ch = (e & f) ^ (~e & g);
        var temp1 = (h + S1 + ch + _SHA256_K[k] + w[k]) >>> 0;
        var S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        var maj = (a & b) ^ (a & c) ^ (b & c);
        var temp2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + temp1) >>> 0;
        d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
      }
      h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
      h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
    }

    var digest = new Uint8Array(32);
    var out = new DataView(digest.buffer);
    out.setUint32(0, h0, false); out.setUint32(4, h1, false);
    out.setUint32(8, h2, false); out.setUint32(12, h3, false);
    out.setUint32(16, h4, false); out.setUint32(20, h5, false);
    out.setUint32(24, h6, false); out.setUint32(28, h7, false);
    return digest;
  }

  function _pureSha256Hex(str) {
    var bytes = _pureSha256Bytes(utf8Bytes(String(str == null ? '' : str)));
    var hex = '';
    for (var i = 0; i < bytes.length; i += 1) {
      hex += (bytes[i] < 16 ? '0' : '') + bytes[i].toString(16);
    }
    return hex;
  }

  function computeSha256Hex(str) {
    var text = String(str == null ? '' : str);
    if (_nodeCrypto) {
      return _nodeCrypto.createHash('sha256').update(text, 'utf8').digest('hex');
    }
    return _pureSha256Hex(text);
  }

  function computeSha256Base64(str) {
    var text = String(str == null ? '' : str);
    if (_nodeCrypto) {
      return _nodeCrypto.createHash('sha256').update(text, 'utf8').digest('base64');
    }
    var bytes = _pureSha256Bytes(utf8Bytes(text));
    var bin = '';
    for (var i = 0; i < bytes.length; i += 1) bin += String.fromCharCode(bytes[i]);
    if (typeof btoa === 'function') return btoa(bin);
    if (typeof Buffer !== 'undefined') return Buffer.from(bytes).toString('base64');
    throw new Error('Base64 encoding is unavailable');
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Valid JSON that never contains raw '<' (blocks </script> and <!--) or raw JS line separators.
  function escapeJsonForScript(jsonText) {
    return String(jsonText == null ? '' : jsonText)
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .replace(/</g, '\\u003c')
      .replace(/\u2028/g, '\\u2028')
      .replace(/\u2029/g, '\\u2029');
  }

  function isAllowedTargetUrl(rawUrl) {
    if (!rawUrl || typeof rawUrl !== 'string') return false;
    try {
      var u = new URL(rawUrl.trim());
      if (u.protocol === 'https:') return true;
      if (u.protocol === 'http:' && (u.hostname === 'localhost' || u.hostname === '127.0.0.1')) return true;
      return false;
    } catch (_) {
      return false;
    }
  }

  function normalizeAppUrl(rawUrl) {
    var candidate = String(rawUrl || '').trim();
    if (!isAllowedTargetUrl(candidate)) return DEFAULT_APP_URL;
    try {
      var u = new URL(candidate);
      u.hash = '';
      u.search = '';
      if (!u.pathname.endsWith('/')) {
        u.pathname = u.pathname.replace(/\/[^/]*\.[^/]*$/, '/') ;
        if (!u.pathname.endsWith('/')) u.pathname += '/';
      }
      return u.toString();
    } catch (_) {
      return DEFAULT_APP_URL;
    }
  }

  function resolveCurrentAppUrl(opts) {
    var options = opts && typeof opts === 'object' ? opts : {};
    var win = typeof window !== 'undefined' ? window : null;
    var locHref = options.locationHref || (win && win.location && win.location.href) || '';
    var configured = options.configuredAppUrl || '';
    var notReachable = typeof options.isHostUnreachable === 'function' ? options.isHostUnreachable : null;

    if (locHref) {
      try {
        var cur = new URL(locHref);
        var host = String(cur.hostname || '').toLowerCase();
        var isGeminiOrLocal = cur.protocol !== 'https:'
          || host === 'localhost'
          || host === '127.0.0.1'
          || host.endsWith('.usercontent.goog')
          || host.indexOf('gemini.google') !== -1
          || host.indexOf('idx.google') !== -1
          || host.indexOf('code-server') !== -1
          || (notReachable && notReachable(cur));
        if (!isGeminiOrLocal) {
          return normalizeAppUrl(cur.origin + cur.pathname);
        }
      } catch (_) {}
    }
    if (configured && isAllowedTargetUrl(configured)) {
      return normalizeAppUrl(configured);
    }
    return DEFAULT_APP_URL;
  }

  // Plain, short, unminified opener script identical in every v1 lesson file.
  // Its SHA-256 hash is pinned in the Content-Security-Policy header.
  var OPENER_SCRIPT = [
    '(function () {',
    '  "use strict";',
    '  var titleEl = document.getElementById("lesson-title");',
    '  var staticHelp = document.getElementById("static-help");',
    '  var openBtn = document.getElementById("open");',
    '  var statusEl = document.getElementById("status");',
    '  var geminiLink = document.getElementById("gemini-link");',
    '  var downloadJsonBtn = document.getElementById("download-json");',
    '  var metaEl = document.getElementById("alloflow-lesson-meta");',
    '  var lessonEl = document.getElementById("alloflow-lesson");',
    '  var meta = null;',
    '  var lessonText = lessonEl ? String(lessonEl.textContent || "") : "";',
    '  try {',
    '    meta = metaEl ? JSON.parse(String(metaEl.textContent || "null")) : null;',
    '  } catch (err) {',
    '    meta = null;',
    '  }',
    '  if (titleEl && meta && typeof meta.title === "string" && meta.title.trim()) {',
    '    titleEl.textContent = meta.title.trim();',
    '  }',
    '  function isSafeAppUrl(raw) {',
    '    if (!raw || typeof raw !== "string") return false;',
    '    try {',
    '      var u = new URL(raw);',
    '      if (u.protocol === "https:") return true;',
    '      if (u.protocol === "http:" && (u.hostname === "localhost" || u.hostname === "127.0.0.1")) return true;',
    '      return false;',
    '    } catch (err) {',
    '      return false;',
    '    }',
    '  }',
    '  function makeNonce() {',
    '    if (window.crypto && typeof window.crypto.randomUUID === "function") {',
    '      return window.crypto.randomUUID();',
    '    }',
    '    var bytes = new Uint8Array(16);',
    '    if (window.crypto && typeof window.crypto.getRandomValues === "function") {',
    '      window.crypto.getRandomValues(bytes);',
    '    } else {',
    '      for (var i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);',
    '    }',
    '    var hex = "";',
    '    for (var j = 0; j < bytes.length; j += 1) {',
    '      hex += (bytes[j] < 16 ? "0" : "") + bytes[j].toString(16);',
    '    }',
    '    return hex;',
    '  }',
    '  function setStatus(message, linkUrl, linkLabel) {',
    '    if (!statusEl) return;',
    '    statusEl.textContent = message || "";',
    '    if (linkUrl && isSafeAppUrl(linkUrl)) {',
    '      statusEl.appendChild(document.createTextNode(" "));',
    '      var a = document.createElement("a");',
    '      a.href = linkUrl;',
    '      a.target = "_blank";',
    '      a.rel = "noopener noreferrer";',
    '      a.textContent = linkLabel || linkUrl;',
    '      statusEl.appendChild(a);',
    '    }',
    '  }',
    '  var appUrl = meta && typeof meta.app === "string" ? meta.app : "";',
    '  var launcherUrl = meta && typeof meta.launcher === "string" ? meta.launcher : "";',
    '  if (downloadJsonBtn && lessonText) {',
    '    downloadJsonBtn.hidden = false;',
    '    downloadJsonBtn.addEventListener("click", function () {',
    '      var base = (meta && meta.title ? String(meta.title) : "alloflow-project")',
    '        .replace(/[^a-zA-Z0-9 _-]+/g, "").trim().replace(/\\s+/g, "-") || "alloflow-project";',
    '      var isEncrypted = !!(meta && typeof meta.fileName === "string" && /\\.enc\\.(?:html|htm|json)$/i.test(meta.fileName));',
    '      var blob = new Blob([lessonText], { type: "application/json;charset=utf-8" });',
    '      var url = URL.createObjectURL(blob);',
    '      var a = document.createElement("a");',
    '      a.href = url;',
    '      a.download = base + (isEncrypted ? ".enc.json" : ".json");',
    '      document.body.appendChild(a);',
    '      a.click();',
    '      document.body.removeChild(a);',
    '      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);',
    '    });',
    '  }',
    '  if (geminiLink && isSafeAppUrl(launcherUrl)) {',
    '    geminiLink.href = launcherUrl;',
    '    geminiLink.hidden = false;',
    '    geminiLink.addEventListener("click", function () {',
    '      setStatus("When AlloFlow opens in Gemini, choose Load Project and pick this same file.");',
    '    });',
    '  }',
    '  if (!meta || !lessonText || !isSafeAppUrl(appUrl)) {',
    '    return;',
    '  }',
    '  var targetOrigin = new URL(appUrl).origin;',
    '  if (staticHelp) staticHelp.hidden = true;',
    '  if (openBtn) openBtn.hidden = false;',
    '  var activeCleanup = null;',
    '  openBtn.addEventListener("click", function () {',
    '    if (typeof activeCleanup === "function") activeCleanup();',
    '    var nonce = makeNonce();',
    '    var handoffUrl = appUrl.split("#")[0] + "#allo_lesson_handoff=" + encodeURIComponent(nonce);',
    '    var childWin = null;',
    '    try {',
    '      childWin = window.open(handoffUrl, "_blank");',
    '    } catch (err) {',
    '      childWin = null;',
    '    }',
    '    if (!childWin) {',
    '      setStatus("Your browser blocked the new tab. Allow pop-ups for this file, or open AlloFlow and use Load Project.", appUrl, "Open AlloFlow");',
    '      return;',
    '    }',
    '    setStatus("Opening AlloFlow…");',
    '    var sent = false;',
    '    var finished = false;',
    '    var readyTimer = null;',
    '    var ackTimer = null;',
    '    function cleanup() {',
    '      if (readyTimer) { clearTimeout(readyTimer); readyTimer = null; }',
    '      if (ackTimer) { clearTimeout(ackTimer); ackTimer = null; }',
    '      window.removeEventListener("message", onMessage);',
    '      activeCleanup = null;',
    '    }',
    '    function onMessage(event) {',
    '      if (finished) return;',
    '      if (event.source !== childWin || event.origin !== targetOrigin) return;',
    '      var data = event.data;',
    '      if (!data || typeof data !== "object" || data.v !== 1 || data.nonce !== nonce) return;',
    '      if (data.type === "alloflow-lesson-ready" && !sent) {',
    '        sent = true;',
    '        if (readyTimer) { clearTimeout(readyTimer); readyTimer = null; }',
    '        var fileName = (meta && meta.fileName) || ((meta && meta.title ? meta.title : "AlloFlow lesson") + ".html");',
    '        childWin.postMessage({',
    '          type: "alloflow-lesson",',
    '          v: 1,',
    '          nonce: nonce,',
    '          name: fileName,',
    '          kind: (meta && meta.kind) || "lesson",',
    '          title: (meta && meta.title) || "",',
    '          text: lessonText',
    '        }, targetOrigin);',
    '        setStatus("Sent to AlloFlow. Confirm the prompt in the AlloFlow tab.");',
    '        ackTimer = setTimeout(function () {',
    '          if (finished) return;',
    '          finished = true;',
    '          cleanup();',
    '        }, 600000);',
    '        return;',
    '      }',
    '      if (data.type === "alloflow-lesson-received" && sent) {',
    '        finished = true;',
    '        cleanup();',
    '        if (data.ok) {',
    '          setStatus("Opened in AlloFlow. You can close this tab.");',
    '        } else {',
    '          setStatus(data.reason || "Could not open this file in AlloFlow. Use Load Project with this file instead.");',
    '        }',
    '      }',
    '    }',
    '    activeCleanup = cleanup;',
    '    window.addEventListener("message", onMessage);',
    '    readyTimer = setTimeout(function () {',
    '      if (finished || sent) return;',
    '      finished = true;',
    '      cleanup();',
    '      setStatus("AlloFlow did not answer in time. Open AlloFlow, choose Load Project, and pick this file.", appUrl, "Open AlloFlow");',
    '    }, 20000);',
    '  });',
    '})();'
  ].join('\n');

  var OPENER_SCRIPT_SHA256 = computeSha256Base64(OPENER_SCRIPT);

  // Strip every student-work / submission item from history when creating a
  // shareable Lesson-Only file (Update Dec 2 in spec).
  var _STUDENT_HISTORY_TYPES = {
    'fluency-record': true,
    'socratic-checkin': true,
    'persona-reflection': true,
    'persona-summary': true,
    'persona-transcript': true,
    'persona-session': true,
    'persona-session-read-aloud': true,
    'storyforge-submission': true,
    'poettree-submission': true,
    'litlab-submission': true,
    'lingua-submission': true
  };

  function sanitizeHistoryForLessonFile(history) {
    if (!Array.isArray(history)) return [];
    var out = [];
    for (var i = 0; i < history.length; i += 1) {
      var item = history[i];
      if (!item || typeof item !== 'object') continue;
      var type = String(item.type || '').trim().toLowerCase();
      if (_STUDENT_HISTORY_TYPES[type] || /-submission$/.test(type)) continue;
      var data = item.data && typeof item.data === 'object' ? item.data : null;
      if (data && (data.submissionCopy || data.isStudentSubmission)) continue;
      if (type === 'adventure' && data && (data.kind === 'student-story' || data.kind === 'offline-adventure' || data.kind === 'offline-reflection')) continue;

      var cleanItem = item;
      var itemCloned = false;
      var ensureItemClone = function () {
        if (!itemCloned) { cleanItem = Object.assign({}, item); itemCloned = true; }
      };
      if (Object.prototype.hasOwnProperty.call(item, 'karaokeStudentAudio')) {
        ensureItemClone();
        delete cleanItem.karaokeStudentAudio;
      }
      if (item.audio && typeof item.audio === 'object' && item.audio.source === 'human-student') {
        ensureItemClone();
        delete cleanItem.audio;
      }

      if (type === 'persona' && Array.isArray(data)) {
        var personaArrChanged = false;
        var cleanPersonaArr = data.map(function (p) {
          if (!p || typeof p !== 'object' || Array.isArray(p)) return p;
          if (!Object.prototype.hasOwnProperty.call(p, 'chatHistory') && !Object.prototype.hasOwnProperty.call(p, 'savedDialogue')) return p;
          personaArrChanged = true;
          var cp = Object.assign({}, p);
          delete cp.chatHistory;
          delete cp.savedDialogue;
          return cp;
        });
        if (personaArrChanged) {
          ensureItemClone();
          cleanItem.data = cleanPersonaArr;
        }
      }

      if (data && !Array.isArray(data)) {
        var needsScrub = (type === 'adventure' && Object.prototype.hasOwnProperty.call(data, 'snapshot'))
          || (type === 'persona' && (Object.prototype.hasOwnProperty.call(data, 'chatHistory') || Object.prototype.hasOwnProperty.call(data, 'savedDialogue')))
          || (type === 'word-sounds' && (data.audioRecording || data.studentAudio || data.attempts))
          || (type === 'memory-aid' && (Array.isArray(data.cards) || Object.prototype.hasOwnProperty.call(data, 'practiceAttempts') || Object.prototype.hasOwnProperty.call(data, 'retrievalAttempts')))
          || ((type === 'note-taking' || type === 'guided-notes') && (Array.isArray(data.blanks) || Object.prototype.hasOwnProperty.call(data, 'notesExtra') || Object.prototype.hasOwnProperty.call(data, 'studentNotes')))
          || type === 'applied-challenge'
          || Object.prototype.hasOwnProperty.call(data, 'karaokeStudentAudio')
          || Object.prototype.hasOwnProperty.call(data, 'studentResponses')
          || Object.prototype.hasOwnProperty.call(data, 'learnerResponses');
        if (needsScrub) {
          var cleanData = Object.assign({}, data);
          if (type === 'adventure') delete cleanData.snapshot;
          if (type === 'persona') {
            delete cleanData.chatHistory;
            delete cleanData.savedDialogue;
          }
          if (type === 'word-sounds') {
            delete cleanData.audioRecording;
            delete cleanData.studentAudio;
            delete cleanData.attempts;
          }
          if (type === 'memory-aid') {
            delete cleanData.practiceAttempts;
            delete cleanData.retrievalAttempts;
            if (Array.isArray(cleanData.cards)) {
              cleanData.cards = cleanData.cards.map(function (c) {
                if (!c || typeof c !== 'object') return c;
                var cc = Object.assign({}, c);
                delete cc.studentDraft;
                delete cc.studentReasoning;
                delete cc.studentConnections;
                delete cc.feedback;
                delete cc.attempts;
                delete cc.practiceAttempts;
                delete cc.retrievalAttempts;
                return cc;
              });
            }
          }
          if (type === 'note-taking' || type === 'guided-notes') {
            delete cleanData.notesExtra;
            delete cleanData.studentNotes;
            if (Array.isArray(cleanData.blanks)) {
              cleanData.blanks = cleanData.blanks.map(function (b) {
                if (!b || typeof b !== 'object') return b;
                var cb = Object.assign({}, b);
                delete cb.studentAnswer;
                return cb;
              });
            }
          }
          if (type === 'applied-challenge') {
            delete cleanData.workspace;
            delete cleanData.evidenceLedger;
            delete cleanData.selfCheck;
            delete cleanData.validationCycles;
            delete cleanData.sourceRecords;
            delete cleanData.reasoningReferences;
            delete cleanData.feedback;
            delete cleanData.teacherComment;
          }
          delete cleanData.karaokeStudentAudio;
          delete cleanData.studentResponses;
          delete cleanData.learnerResponses;
          ensureItemClone();
          cleanItem.data = cleanData;
        }
      }
      out.push(cleanItem);
    }
    return out;
  }

  // Strict allowlist for shareable lesson files: never copies class/student data.
  function buildLessonOnlyPayload(input) {
    var src = input && typeof input === 'object' ? input : {};
    var cleanHistory = sanitizeHistoryForLessonFile(src.history);
    var title = String(src.title || src.sourceTopic || '').trim();
    if (!title && cleanHistory.length && cleanHistory[0] && cleanHistory[0].title) {
      title = String(cleanHistory[0].title).trim();
    }
    var payload = {
      mode: src.isIndependentMode ? 'independent' : 'teacher',
      sourceTopic: String(src.sourceTopic || title || ''),
      allopack: {
        spec: '1.0',
        title: title || 'AlloFlow Lesson',
        gradeLevel: src.gradeLevel || null,
        language: src.language || null,
        createdAt: new Date().toISOString()
      },
      history: cleanHistory,
      selStations: src.selStations || null,
      builderDraft: src.builderDraft || null,
      timestamp: new Date().toISOString()
    };
    return payload;
  }

  function sanitizeFilenamePart(title, fallback) {
    var cleaned = String(title || '')
      .replace(/[<>:"/\\|?*\u0000-\u001f]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 96);
    return cleaned || fallback || 'AlloFlow lesson';
  }

  function suggestFileName(title, kind, opts) {
    var options = opts && typeof opts === 'object' ? opts : {};
    var k = kind === 'student' || kind === 'backup' ? kind : 'lesson';
    var base = sanitizeFilenamePart(title, k === 'student' ? 'AlloFlow student project' : (k === 'backup' ? 'AlloFlow backup' : 'AlloFlow lesson'));
    if (k === 'lesson' && !/alloflow lesson$/i.test(base)) {
      base = base + ' - AlloFlow lesson';
    }
    var suffix = '';
    if (options.confidential && !/CONFIDENTIAL/i.test(base)) suffix += '_CONFIDENTIAL';
    if (options.encrypted && !/\.enc$/i.test(base)) suffix += '.enc';
    return base + suffix + '.html';
  }

  function build(lessonText, metaInput) {
    var rawText = typeof lessonText === 'string' ? lessonText : JSON.stringify(lessonText);
    var escapedLesson = escapeJsonForScript(rawText);
    var lessonBytes = utf8ByteLength(escapedLesson);
    if (lessonBytes > MAX_LESSON_BYTES) {
      throw new Error('Lesson payload exceeds the 50 MB safety limit.');
    }
    var sha256 = computeSha256Hex(escapedLesson);
    var m = metaInput && typeof metaInput === 'object' ? metaInput : {};
    var kind = m.kind === 'student' || m.kind === 'backup' ? m.kind : 'lesson';
    var title = String(m.title || '').trim() || (kind === 'student' ? 'AlloFlow Student Project' : (kind === 'backup' ? 'AlloFlow Teacher Backup' : 'AlloFlow Lesson'));
    var rawApp = (typeof m.app === 'string' && m.app.trim())
      ? m.app.trim()
      : ((typeof m.appUrl === 'string' && m.appUrl.trim()) ? m.appUrl.trim() : '');
    var appUrl = rawApp || DEFAULT_APP_URL;
    var launcherUrl = typeof m.launcher === 'string' && m.launcher.trim() ? m.launcher.trim() : DEFAULT_LAUNCHER_URL;
    var meta = {
      format: FORMAT,
      v: VERSION,
      kind: kind,
      app: appUrl,
      launcher: launcherUrl,
      title: title,
      fileName: m.fileName || suggestFileName(title, kind),
      savedAt: m.savedAt || new Date().toISOString(),
      appVersion: String(m.appVersion || '1.26'),
      bytes: lessonBytes,
      sha256: sha256
    };
    var escapedMeta = escapeJsonForScript(JSON.stringify(meta));
    var csp = "default-src 'none'; script-src 'sha256-" + OPENER_SCRIPT_SHA256 + "'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'";
    var subtitle = kind === 'student'
      ? 'This is an AlloFlow student project file, not a printable worksheet.'
      : (kind === 'backup'
        ? 'This is an AlloFlow teacher backup file, not a printable worksheet.'
        : 'This is an AlloFlow lesson file, not a printable worksheet.');
    var staticMsg = kind === 'student'
      ? 'This is an AlloFlow student project file. To open it, go to AlloFlow, choose Load Project and pick this file.'
      : 'This is an AlloFlow lesson file. To open it, go to AlloFlow, choose Load Project and pick this file.';
    var titleSuffix = kind === 'student' ? 'AlloFlow student project' : (kind === 'backup' ? 'AlloFlow backup' : 'AlloFlow lesson');
    var includeAttribution = m.includeAttribution !== false;

    var html = [
      '<!doctype html>',
      '<html lang="en">',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta name="alloflow-lesson-file" content="' + VERSION + '">',
      '<meta http-equiv="Content-Security-Policy" content="' + csp + '">',
      '<title>' + escapeHtml(title) + ' \u00b7 ' + titleSuffix + '</title>',
      '<style>',
      '*{box-sizing:border-box}',
      'body{margin:0;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;font-family:system-ui,-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;background:#f8fafc;color:#0f172a;line-height:1.5}',
      'main{width:100%;max-width:460px;background:#ffffff;border:1px solid #cbd5e1;border-radius:16px;padding:28px 24px;box-shadow:0 12px 32px rgba(15,23,42,.08);text-align:center}',
      'h1{margin:0 0 8px;font-size:1.35rem;line-height:1.3;color:#1e1b4b;word-break:break-word}',
      'p{margin:8px 0 0;font-size:.92rem;color:#475569}',
      '#not-worksheet{font-size:.82rem;color:#64748b}',
      '#open{margin-top:20px;width:100%;min-height:48px;border:0;border-radius:12px;background:#4338ca;color:#ffffff;font-size:1rem;font-weight:700;cursor:pointer;padding:12px 18px}',
      '#open:hover{background:#3730a3}',
      '#open:focus-visible,a:focus-visible,#download-json:focus-visible{outline:3px solid #6366f1;outline-offset:2px}',
      '#status{margin-top:14px;min-height:1.4em;font-size:.88rem;font-weight:600;color:#1e293b}',
      '.alt-actions{margin-top:18px;padding-top:14px;border-top:1px solid #e2e8f0;display:flex;flex-wrap:wrap;gap:12px;justify-content:center;align-items:center;font-size:.82rem}',
      'a{color:#4338ca;font-weight:600;text-decoration:underline}',
      '#download-json{background:transparent;border:0;color:#475569;font-size:.82rem;font-weight:600;text-decoration:underline;cursor:pointer;padding:4px 6px}',
      '.af-credit{margin-top:16px;font-size:.8rem;color:#475569;text-align:center}',
      '@media (prefers-color-scheme:dark){body{background:#0f172a;color:#e2e8f0}main{background:#1e293b;border-color:#334155}h1{color:#e0e7ff}p,#not-worksheet,#download-json,.af-credit{color:#cbd5e1}#status{color:#f8fafc}.alt-actions{border-color:#334155}a{color:#a5b4fc}}',
      '@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}',
      '@media (forced-colors: active){body,main{background:Canvas!important;color:CanvasText!important;border:1px solid CanvasText!important;box-shadow:none!important;forced-color-adjust:auto!important}#open,#download-json{border:1px solid ButtonText!important;color:ButtonText!important}#open:focus-visible,a:focus-visible,#download-json:focus-visible{outline:3px solid Highlight!important;outline-offset:2px!important}}',
      '</style>',
      '</head>',
      '<body>',
      '<main>',
      '<h1 id="lesson-title">' + escapeHtml(title) + '</h1>',
      '<p id="not-worksheet">' + subtitle + '</p>',
      '<p id="static-help">' + staticMsg + '</p>',
      '<button id="open" type="button" hidden>Open in AlloFlow</button>',
      '<p id="status" role="status" aria-live="polite"></p>',
      '<div class="alt-actions">',
      '<a id="gemini-link" href="' + escapeHtml(isAllowedTargetUrl(launcherUrl) ? launcherUrl : DEFAULT_LAUNCHER_URL) + '" target="_blank" rel="noopener noreferrer" hidden>Use AlloFlow in Gemini instead</a>',
      '<button id="download-json" type="button" hidden>Download raw .json</button>',
      '</div>',
      '</main>',
      includeAttribution ? '<footer class="af-credit" data-af-credit>Made free with AlloFlow &middot; make your own at alloflow.dev</footer>' : '',
      '<script type="application/json" id="alloflow-lesson-meta">' + escapedMeta + '</script>',
      '<script type="application/json" id="alloflow-lesson">' + escapedLesson + '</script>',
      '<script>' + OPENER_SCRIPT + '</script>',
      '</body>',
      '</html>'
    ].join('\n');

    return html;
  }

  function _extractWithDomParser(htmlText) {
    if (typeof DOMParser !== 'function') return null;
    var doc = new DOMParser().parseFromString(htmlText, 'text/html');
    var marker = doc.querySelector('meta[name="alloflow-lesson-file"]');
    var metaNode = doc.querySelector('script#alloflow-lesson-meta[type="application/json"]');
    var lessonNode = doc.querySelector('script#alloflow-lesson[type="application/json"]');
    return {
      hasMarker: !!marker,
      metaText: metaNode ? String(metaNode.textContent || '') : null,
      lessonText: lessonNode ? String(lessonNode.textContent || '') : null
    };
  }

  function _extractWithoutDom(htmlText) {
    var hasMarker = /<meta\b[^>]*\bname\s*=\s*["']alloflow-lesson-file["'][^>]*>/i.test(htmlText);
    var metaMatch = htmlText.match(/<script\b(?=[^>]*\btype\s*=\s*["']application\/json["'])(?=[^>]*\bid\s*=\s*["']alloflow-lesson-meta["'])[^>]*>([\s\S]*?)<\/script>/i);
    var lessonMatch = htmlText.match(/<script\b(?=[^>]*\btype\s*=\s*["']application\/json["'])(?=[^>]*\bid\s*=\s*["']alloflow-lesson["'])[^>]*>([\s\S]*?)<\/script>/i);
    return {
      hasMarker: hasMarker,
      metaText: metaMatch ? metaMatch[1] : null,
      lessonText: lessonMatch ? lessonMatch[1] : null
    };
  }

  function isHtmlText(rawText) {
    var trimmed = String(rawText == null ? '' : rawText).replace(/^\uFEFF/, '').trimStart();
    return trimmed.charAt(0) === '<';
  }

  function read(htmlText) {
    var raw = String(htmlText == null ? '' : htmlText);
    if (utf8ByteLength(raw) > MAX_HTML_BYTES) {
      return { ok: false, code: 'too-large', error: 'This lesson file exceeds the 55 MB safety limit.' };
    }
    var extracted = _extractWithDomParser(raw) || _extractWithoutDom(raw);
    if (!extracted.hasMarker) {
      return {
        ok: false,
        code: 'not-lesson-file',
        error: 'This is a printable page, not a lesson file. Choose the lesson file or a .json project.'
      };
    }
    if (extracted.metaText == null || extracted.lessonText == null) {
      return {
        ok: false,
        code: 'damaged',
        error: 'This lesson file is damaged or incomplete. Ask for a new copy.'
      };
    }
    var meta;
    try {
      meta = JSON.parse(extracted.metaText, function (k, v) {
        if (k === '__proto__' || k === 'constructor' || k === 'prototype') {
          throw new Error('Unsafe metadata key');
        }
        return v;
      });
    } catch (_) {
      return {
        ok: false,
        code: 'damaged',
        error: 'This lesson file is damaged or incomplete. Ask for a new copy.'
      };
    }
    if (!meta || typeof meta !== 'object' || meta.format !== FORMAT) {
      return {
        ok: false,
        code: 'damaged',
        error: 'This lesson file is damaged or incomplete. Ask for a new copy.'
      };
    }
    var versionNum = Number(meta.v);
    if (!Number.isFinite(versionNum) || versionNum < 1) {
      return {
        ok: false,
        code: 'damaged',
        error: 'This lesson file is damaged or incomplete. Ask for a new copy.'
      };
    }
    if (versionNum > VERSION) {
      return {
        ok: false,
        code: 'newer-version',
        error: 'This lesson file was made by a newer AlloFlow. Update AlloFlow, then try again.'
      };
    }
    var lessonText = String(extracted.lessonText).replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    var actualBytes = utf8ByteLength(lessonText);
    if (actualBytes > MAX_LESSON_BYTES) {
      return {
        ok: false,
        code: 'too-large',
        error: 'Project file exceeds the 50 MB safety limit.'
      };
    }
    if (typeof meta.bytes !== 'number' || meta.bytes !== actualBytes) {
      return {
        ok: false,
        code: 'damaged',
        error: 'This lesson file is damaged or incomplete. Ask for a new copy.'
      };
    }
    var actualSha = computeSha256Hex(lessonText);
    if (typeof meta.sha256 !== 'string' || meta.sha256.toLowerCase() !== actualSha) {
      return {
        ok: false,
        code: 'damaged',
        error: 'This lesson file is damaged or incomplete. Ask for a new copy.'
      };
    }
    return {
      ok: true,
      text: lessonText,
      meta: meta
    };
  }

  (function injectLessonEnvelopeA11yCss() {
    try {
      if (typeof document === 'undefined') return;
      var host = document.head || document.documentElement;
      if (!host || typeof host.appendChild !== 'function' || document.getElementById('allo-lesson-envelope-a11y-css')) return;
      var st = document.createElement('style');
      st.id = 'allo-lesson-envelope-a11y-css';
      st.textContent = [
        '[data-allo-lesson-envelope] :is(button, a, input, select, [tabindex]):focus-visible { outline: 3px solid #6366f1; outline-offset: 2px; }',
        '@media (prefers-reduced-motion: reduce) { [data-allo-lesson-envelope], [data-allo-lesson-envelope] * { animation: none !important; transition: none !important; scroll-behavior: auto !important; } }',
        '@media (forced-colors: active) { [data-allo-lesson-envelope] { background: Canvas !important; color: CanvasText !important; border: 1px solid CanvasText !important; forced-color-adjust: auto !important; } [data-allo-lesson-envelope] :is(button, a, input, select, [tabindex]):focus-visible { outline: 3px solid Highlight !important; outline-offset: 2px !important; } }'
      ].join('\n');
      host.appendChild(st);
    } catch (_) {}
  })();

  return {
    FORMAT: FORMAT,
    VERSION: VERSION,
    DEFAULT_APP_URL: DEFAULT_APP_URL,
    DEFAULT_LAUNCHER_URL: DEFAULT_LAUNCHER_URL,
    MAX_HTML_BYTES: MAX_HTML_BYTES,
    MAX_LESSON_BYTES: MAX_LESSON_BYTES,
    OPENER_SCRIPT: OPENER_SCRIPT,
    OPENER_SCRIPT_SHA256: OPENER_SCRIPT_SHA256,
    utf8ByteLength: utf8ByteLength,
    _pureSha256Hex: _pureSha256Hex,
    computeSha256Hex: computeSha256Hex,
    computeSha256Base64: computeSha256Base64,
    escapeJsonForScript: escapeJsonForScript,
    isAllowedTargetUrl: isAllowedTargetUrl,
    normalizeAppUrl: normalizeAppUrl,
    resolveCurrentAppUrl: resolveCurrentAppUrl,
    sanitizeHistoryForLessonFile: sanitizeHistoryForLessonFile,
    buildLessonOnlyPayload: buildLessonOnlyPayload,
    suggestFileName: suggestFileName,
    isHtmlText: isHtmlText,
    build: build,
    read: read
  };
});
