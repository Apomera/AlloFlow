/**
 * AlloFlow Lesson File Handoff Module (v1)
 *
 * App-side receiver for one-click HTML lesson / backup / student project files.
 * Protocol:
 *   1. Opener opens <app>#allo_lesson_handoff=<nonce> with window.opener kept.
 *   2. App verifies both fragment nonce and window.opener, immediately clears
 *      the hash fragment via history.replaceState, starts a 60s expiry timer,
 *      and posts { type: 'alloflow-lesson-ready', v: 1, nonce } to opener.
 *   3. App accepts at most ONE { type: 'alloflow-lesson', v: 1, nonce, ... }
 *      message from event.source === window.opener within 60s, immediately
 *      removes the listener, confirms before replacing the workspace, and
 *      routes the raw text into loadProjectFromText (never bypassing the
 *      existing project importer, size cap, key guard, or password prompt).
 *   4. App replies { type: 'alloflow-lesson-received', v: 1, nonce, ok, reason }.
 *
 * UMD: attaches to window.AlloModules.LessonFileHandoff in browser and exports
 * via module.exports in Node/Vitest.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    root.AlloModules = root.AlloModules || {};
    root.AlloModules.LessonFileHandoff = api;
    try {
      if (typeof console !== 'undefined' && console.log) {
        console.log('[CDN] LessonFileHandoff loaded');
      }
    } catch (_) {}
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function () {
  'use strict';

  var HASH_KEY = 'allo_lesson_handoff';
  var DEFAULT_TIMEOUT_MS = 60000;
  var DEFAULT_MAX_BYTES = 50 * 1024 * 1024;
  var NONCE_RE = /^[A-Za-z0-9_-]{8,128}$/;

  function utf8ByteLength(str) {
    var s = String(str == null ? '' : str);
    if (typeof Buffer !== 'undefined' && typeof Buffer.byteLength === 'function') {
      return Buffer.byteLength(s, 'utf8');
    }
    if (typeof TextEncoder !== 'undefined') {
      return new TextEncoder().encode(s).length;
    }
    var bytes = 0;
    for (var i = 0; i < s.length; i += 1) {
      var code = s.charCodeAt(i);
      if (code < 0x80) {
        bytes += 1;
      } else if (code < 0x800) {
        bytes += 2;
      } else if (code >= 0xd800 && code <= 0xdbff && i + 1 < s.length) {
        var next = s.charCodeAt(i + 1);
        if (next >= 0xdc00 && next <= 0xdfff) {
          bytes += 4;
          i += 1;
        } else {
          bytes += 3;
        }
      } else {
        bytes += 3;
      }
    }
    return bytes;
  }

  function readHandoffNonce(hash) {
    var raw = String(hash == null ? '' : hash).replace(/^#/, '');
    if (!raw) return null;
    var parts = raw.split('&');
    for (var i = 0; i < parts.length; i += 1) {
      var idx = parts[i].indexOf('=');
      if (idx === -1) continue;
      var key = parts[i].slice(0, idx);
      if (key !== HASH_KEY) continue;
      var value = parts[i].slice(idx + 1);
      try { value = decodeURIComponent(value); } catch (_) {}
      if (NONCE_RE.test(value)) return value;
      return null;
    }
    return null;
  }

  function stripHandoffFromHash(hash) {
    var raw = String(hash == null ? '' : hash).replace(/^#/, '');
    if (!raw) return '';
    var kept = raw.split('&').filter(function (part) {
      var idx = part.indexOf('=');
      var key = idx === -1 ? part : part.slice(0, idx);
      return key !== HASH_KEY;
    });
    return kept.length ? ('#' + kept.join('&')) : '';
  }

  function buildConfirmMessage(meta) {
    var kind = meta && (meta.kind === 'student' || meta.kind === 'backup') ? meta.kind : 'lesson';
    var title = String((meta && (meta.title || meta.name)) || 'AlloFlow lesson')
      .replace(/[\u0000-\u001f\u007f]+/g, ' ')
      .trim()
      .slice(0, 140) || 'AlloFlow lesson';
    var base;
    if (kind === 'student') {
      base = 'Open the student project \u201c' + title + '\u201d from a file? This will switch to Student View and replace what is open now.';
    } else if (kind === 'backup') {
      base = 'Open the teacher backup \u201c' + title + '\u201d from a file? It will replace what is open now.';
    } else {
      base = 'Open the lesson \u201c' + title + '\u201d from a file? It will replace what is open now.';
    }
    if (meta && meta.hasUnsavedWork) {
      base += '\n\nYou have unsaved work open right now. Cancel if you want to save your current work first.';
    }
    return base;
  }

  function startLessonFileHandoff(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var win = opts.win || (typeof window !== 'undefined' ? window : null);
    if (!win || !win.location) {
      return { active: false, nonce: null, stop: function () {} };
    }
    var nonce = readHandoffNonce(win.location.hash);
    var opener = win.opener;
    if (!nonce || !opener || opener === win || typeof opener.postMessage !== 'function') {
      return { active: false, nonce: null, stop: function () {} };
    }

    var timeoutMs = typeof opts.timeoutMs === 'number' && opts.timeoutMs > 0 ? opts.timeoutMs : DEFAULT_TIMEOUT_MS;
    var maxBytes = typeof opts.maxBytes === 'number' && opts.maxBytes > 0 ? opts.maxBytes : DEFAULT_MAX_BYTES;
    var stopped = false;
    var handled = false;
    var settled = false;
    var timer = null;

    function notifySettled(info) {
      if (settled) return;
      settled = true;
      try {
        if (typeof opts.onSettled === 'function') opts.onSettled(info || {});
      } catch (_) {}
    }

    function postReply(payload) {
      try {
        opener.postMessage(payload, '*');
      } catch (_) {}
    }

    function cleanup() {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      try {
        if (typeof win.removeEventListener === 'function') {
          win.removeEventListener('message', onMessage);
        }
      } catch (_) {}
    }

    function stop() {
      if (stopped) return;
      stopped = true;
      cleanup();
      notifySettled({ status: 'stopped' });
    }

    // Remove fragment immediately so reloads do not re-trigger the handoff.
    try {
      if (win.history && typeof win.history.replaceState === 'function') {
        var nextHash = stripHandoffFromHash(win.location.hash);
        var cleanUrl = (win.location.pathname || '/') + (win.location.search || '') + nextHash;
        win.history.replaceState(null, '', cleanUrl);
      }
    } catch (_) {}

    function onMessage(event) {
      if (stopped || handled) return;
      if (!event || event.source !== opener) return;
      var data = event.data;
      if (!data || typeof data !== 'object') return;
      if (data.type !== 'alloflow-lesson' || data.v !== 1 || data.nonce !== nonce) return;
      if (typeof data.text !== 'string') return;

      // Single-use: detach immediately before any async prompt or import runs.
      handled = true;
      cleanup();

      if (utf8ByteLength(data.text) > maxBytes) {
        postReply({
          type: 'alloflow-lesson-received',
          v: 1,
          nonce: nonce,
          ok: false,
          reason: 'This file exceeds the 50 MB safety limit.'
        });
        if (typeof opts.addToast === 'function') {
          opts.addToast('This lesson file exceeds the 50 MB safety limit.', 'error');
        }
        notifySettled({ status: 'too-large' });
        return;
      }

      var kind = data.kind === 'student' || data.kind === 'backup' ? data.kind : 'lesson';
      var title = String(data.title || data.name || 'AlloFlow lesson')
        .replace(/[\u0000-\u001f\u007f]+/g, ' ')
        .trim()
        .slice(0, 140) || 'AlloFlow lesson';
      var name = String(data.name || (title + '.json')).trim() || 'lesson.json';
      var unsaved = typeof opts.hasUnsavedWork === 'function'
        ? !!opts.hasUnsavedWork()
        : !!opts.hasUnsavedWork;
      var baseMessage = buildConfirmMessage({ kind: kind, title: title, name: name, hasUnsavedWork: false });
      var detail = unsaved ? 'You have unsaved work open right now. Cancel if you want to save your current work first.' : '';
      var message = buildConfirmMessage({ kind: kind, title: title, name: name, hasUnsavedWork: unsaved });

      Promise.resolve()
        .then(function () {
          if (typeof opts.confirmLoad === 'function') {
            return opts.confirmLoad({
              title: title,
              name: name,
              kind: kind,
              message: message,
              baseMessage: baseMessage,
              detail: detail,
              hasUnsavedWork: unsaved
            });
          }
          if (win.AlloFlowUX && typeof win.AlloFlowUX.confirm === 'function') {
            return win.AlloFlowUX.confirm(baseMessage, {
              title: kind === 'student' ? 'Open student project' : (kind === 'backup' ? 'Open teacher backup' : 'Open lesson file'),
              detail: detail || undefined,
              confirmText: 'Open',
              cancelText: unsaved ? 'Cancel (save current work first)' : 'Cancel',
              tone: unsaved ? 'warning' : 'info'
            });
          }
          return false;
        })
        .then(function (confirmed) {
          if (stopped) {
            notifySettled({ status: 'stopped' });
            return;
          }
          if (!confirmed) {
            postReply({
              type: 'alloflow-lesson-received',
              v: 1,
              nonce: nonce,
              ok: false,
              reason: 'Opening was cancelled in AlloFlow.'
            });
            if (unsaved && typeof opts.addToast === 'function') {
              opts.addToast('Opening cancelled. Your current work is untouched — save it in History before opening the file.', 'info');
            }
            notifySettled({ status: 'cancelled' });
            return;
          }
          if (typeof opts.loadProjectFromText !== 'function') {
            postReply({
              type: 'alloflow-lesson-received',
              v: 1,
              nonce: nonce,
              ok: false,
              reason: 'AlloFlow importer is unavailable.'
            });
            notifySettled({ status: 'unavailable' });
            return;
          }
          return Promise.resolve(opts.loadProjectFromText(data.text, name, {
            kind: kind,
            title: title,
            fromHandoff: true,
            preserveMode: kind === 'lesson'
          })).then(function (result) {
            var ok = !!(result && result.success === true);
            postReply({
              type: 'alloflow-lesson-received',
              v: 1,
              nonce: nonce,
              ok: ok,
              reason: ok ? undefined : String((result && result.error) || 'Could not open this file in AlloFlow.')
            });
            notifySettled({ status: ok ? 'loaded' : 'failed', ok: ok });
          });
        })
        .catch(function (err) {
          postReply({
            type: 'alloflow-lesson-received',
            v: 1,
            nonce: nonce,
            ok: false,
            reason: String((err && err.message) || 'Could not open this file in AlloFlow.')
          });
          notifySettled({ status: 'error', error: err });
        });
    }

    if (typeof win.addEventListener === 'function') {
      win.addEventListener('message', onMessage);
    }
    timer = setTimeout(function () {
      if (handled || stopped) return;
      stopped = true;
      cleanup();
      notifySettled({ status: 'timeout' });
    }, timeoutMs);

    postReply({
      type: 'alloflow-lesson-ready',
      v: 1,
      nonce: nonce
    });

    return {
      active: true,
      nonce: nonce,
      stop: stop
    };
  }

  return {
    HASH_KEY: HASH_KEY,
    DEFAULT_TIMEOUT_MS: DEFAULT_TIMEOUT_MS,
    DEFAULT_MAX_BYTES: DEFAULT_MAX_BYTES,
    readHandoffNonce: readHandoffNonce,
    stripHandoffFromHash: stripHandoffFromHash,
    buildConfirmMessage: buildConfirmMessage,
    startLessonFileHandoff: startLessonFileHandoff
  };
});
