// "Change this file" on the page that opens a practice file (packets-open.html) hands the file to the maker that
// made it, in the same tab: the file is put in this site's browser storage (IndexedDB) for a moment, the maker opens
// with #open-file, takes it and deletes it. One plain script for a browser page (window.AlloPacketHandoff) and for
// node (module.exports). Nothing is sent anywhere.
//
//   put({ name, bytes }) -> Promise          bytes: an ArrayBuffer; replaces any file waiting
//   take() -> Promise<{ name, bytes } | null> the waiting file, deleted as it is read; a file older than
//                                             LIFETIME_MS is deleted and not given
//   clear() -> Promise                        deletes a waiting file
(function (root) {
  'use strict';

  var DB_NAME = 'alloflow-packets-handoff';
  var STORE = 'files';
  var KEY = 'waiting';
  var DRAFT_KEY = 'draft';
  var RETURN_DRAFT_KEY = 'alloflow-packets-return-practice/1';
  var RETURN_MAKERS = { word_sounds: 'packets-make.html', vocab: 'packets-vocab.html', math_practice: 'packets-math-practice.html' };
  var PLAYLIST_KEY = 'playlist-stage';
  var TEACHER_QR_KEY_ID = 'teacher-qr-key';
  var LIFETIME_MS = 10 * 60 * 1000;
  var MAX_BYTES = 60 * 1024 * 1024;
  var MAX_DRAFT_BYTES = 30 * 1024 * 1024;
  var HASH = '#open-file';
  var RESULTS_HASH = '#import-results';
  var DRAFT_HASH = '#import-draft';
  var PLAYLIST_HASH = '#add-playlist-stage';
  var PREVIEW_CHANNEL = 'alloflow-packets-preview';
  var LIVE_RESULTS_CHANNEL = 'alloflow-packets-results-live';

  function prefersReducedMotion(win) {
    var w = win || root;
    try {
      return !!(w && typeof w.matchMedia === 'function' && w.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }
  function scrollIntoViewRespectingMotion(node, opts, win) {
    if (!node || typeof node.scrollIntoView !== 'function') return;
    var w = win || (node.ownerDocument && node.ownerDocument.defaultView) || root;
    var behavior = prefersReducedMotion(w) ? 'auto' : ((opts && opts.behavior) || 'smooth');
    var block = (opts && opts.block) || 'nearest';
    try { node.scrollIntoView({ behavior: behavior, block: block }); }
    catch (_) { try { node.scrollIntoView(); } catch (__) {} }
  }
  function isCvdPaletteActive(doc) {
    var d = doc || (root && root.document) || (typeof document === 'object' ? document : null);
    return !!(d && d.documentElement && d.documentElement.getAttribute('data-cvd-palette') === 'okabe-ito');
  }
  function applyCvdPalette(doc, on) {
    var d = doc || (root && root.document) || (typeof document === 'object' ? document : null);
    var active = !!on;
    if (d && d.documentElement) {
      if (active) d.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
      else d.documentElement.removeAttribute('data-cvd-palette');
    }
    if (d && typeof d.querySelectorAll === 'function') {
      Array.prototype.forEach.call(d.querySelectorAll('[data-cvd-toggle="1"]'), function (btn) {
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      Array.prototype.forEach.call(d.querySelectorAll('[data-readiness-bar="1"], [data-cvd-cue="handoff-followup"]'), function (el) {
        if (active) el.setAttribute('data-cvd-palette', 'okabe-ito');
        else el.removeAttribute('data-cvd-palette');
      });
    }
    return active;
  }
  function ensureHandoffSrStatus(doc) {
    var d = doc || (root && root.document) || (typeof document === 'object' ? document : null);
    if (!d || !d.body || typeof d.getElementById !== 'function') return null;
    var node = d.getElementById('packets-sr-status') || d.getElementById('handoff-sr-status');
    if (!node) {
      node = d.createElement('div');
      node.id = 'handoff-sr-status';
      node.className = 'sr-only';
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      node.setAttribute('aria-atomic', 'true');
      d.body.appendChild(node);
    } else {
      if (!node.getAttribute('role')) node.setAttribute('role', 'status');
      if (!node.getAttribute('aria-live')) node.setAttribute('aria-live', 'polite');
      if (!node.getAttribute('aria-atomic')) node.setAttribute('aria-atomic', 'true');
    }
    return node;
  }
  function announceHandoff(doc, message) {
    var node = ensureHandoffSrStatus(doc);
    if (node) node.textContent = String(message == null ? '' : message);
  }
  function wireHandoffEscape(doc) {
    var d = doc || (root && root.document) || (typeof document === 'object' ? document : null);
    if (!d || !d.documentElement || typeof d.addEventListener !== 'function') return;
    if (d.documentElement.getAttribute('data-handoff-escape-wired') === '1') return;
    d.documentElement.setAttribute('data-handoff-escape-wired', '1');
    d.addEventListener('keydown', function (ev) {
      if (!ev || ev.defaultPrevented || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (ev.key !== 'Escape') return;
      var held = d.querySelector('[data-qr-save-held="1"]');
      if (held && held.parentNode) {
        ev.preventDefault();
        held.remove();
        announceHandoff(d, 'Dismissed QR lock notice.');
        return;
      }
      var errNote = d.querySelector('[data-handoff-error="1"]');
      if (errNote && !errNote.hidden && errNote.parentNode) {
        ev.preventDefault();
        errNote.remove();
        announceHandoff(d, 'Dismissed handoff notice.');
        return;
      }
      var prob = d.getElementById('build-problem');
      if (prob && !prob.hidden) {
        ev.preventDefault();
        prob.hidden = true;
        announceHandoff(d, 'Dismissed build problem notice.');
        return;
      }
      var warn = d.getElementById('size-warn');
      if (warn && !warn.hidden) {
        ev.preventDefault();
        warn.hidden = true;
        announceHandoff(d, 'Dismissed file size warning.');
      }
    });
  }

  function prevent(event) {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
  }
  function isQuotaError(error) {
    var name = error && error.name;
    return name === 'QuotaExceededError' || name === 'NS_ERROR_DOM_QUOTA_REACHED' || !!(error && error.code === 22);
  }
  function mapIdbError(error) {
    if (isQuotaError(error)) return new Error('This browser does not have enough storage space to hand the file over.');
    return error || new Error('This browser cannot keep the file for a moment.');
  }

  function open() {
    return new Promise(function (resolve, reject) {
      var idb = null;
      try { idb = root.indexedDB; } catch (_) { idb = null; }
      if (!idb) { reject(new Error('This browser cannot keep the file for a moment.')); return; }
      var request;
      try { request = idb.open(DB_NAME, 1); } catch (error) { reject(mapIdbError(error)); return; }
      request.onupgradeneeded = function () { if (!request.result.objectStoreNames.contains(STORE)) request.result.createObjectStore(STORE, { keyPath: 'id' }); };
      request.onsuccess = function () { resolve(request.result); };
      request.onerror = function (event) { prevent(event); reject(mapIdbError(request.error || (event && event.target && event.target.error))); };
      request.onblocked = function () { reject(new Error('Another tab of this site is busy. Close it and try again.')); };
    });
  }
  // One transaction; work(store) may return a request whose result is the answer.
  function run(mode, work) {
    return open().then(function (db) {
      return new Promise(function (resolve, reject) {
        var answer, tx;
        try {
          tx = db.transaction(STORE, mode);
          var request = work(tx.objectStore(STORE));
          if (request) {
            request.onsuccess = function () { answer = request.result; };
            request.onerror = prevent;
          }
        } catch (error) { db.close(); reject(mapIdbError(error)); return; }
        tx.oncomplete = function () { db.close(); resolve(answer); };
        tx.onerror = tx.onabort = function (event) {
          prevent(event);
          var err = tx.error || (event && event.target && event.target.error);
          db.close();
          reject(mapIdbError(err));
        };
      });
    });
  }

  function put(file) {
    var name = String((file && file.name) || 'file.html').slice(0, 160);
    var bytes = file && file.bytes;
    var openScript = !!(file && file.openScript === true);
    if (!bytes || typeof bytes.byteLength !== 'number') return Promise.reject(new Error('There is no file to hand over.'));
    if (bytes.byteLength > MAX_BYTES) return Promise.reject(new Error('This file is too large to hand over here.'));
    return run('readwrite', function (store) {
      var row = { id: KEY, name: name, bytes: bytes, at: Date.now() };
      if (openScript) row.openScript = true;
      var req = store.put(row);
      if (req) req.onerror = prevent;
      return null;
    }).then(function () { return true; });
  }
  function take() {
    return run('readwrite', function (store) {
      var request = store.get(KEY);
      var del = store.delete(KEY);
      if (del) del.onerror = prevent;
      return request;
    }).then(function (row) {
      if (!row || typeof row !== 'object' || !row.bytes || typeof row.bytes.byteLength !== 'number') return null;
      if (!(Date.now() - Number(row.at) < LIFETIME_MS)) return null;
      var out = { name: String(row.name || 'file.html'), bytes: row.bytes };
      if (row.openScript === true) out.openScript = true;
      return out;
    });
  }
  function clear() {
    return run('readwrite', function (store) {
      var del = store.delete(KEY);
      if (del) del.onerror = prevent;
      return null;
    });
  }

  function redirect(file, href, hash) {
    var target = String(href || '').trim();
    if (!/^packets[\w-]*\.html$/.test(target)) return Promise.reject(new Error('This page cannot hand the file over there.'));
    var suffix = typeof hash === 'string' && /^#[a-z0-9-]+$/i.test(hash) ? hash : HASH;
    return api.put(file).then(function () {
      if (root && root.document) announceHandoff(root.document, 'Opening ' + target + ' with handed-off packet.');
      if (root.location) root.location.href = target + suffix;
      return true;
    });
  }

  function putPlaylistStage(file) {
    var name = String((file && file.name) || 'packet.html').slice(0, 160);
    var bytes = file && file.bytes;
    var Enc = (root && typeof root.TextEncoder === 'function' && root.TextEncoder) || (typeof TextEncoder === 'function' ? TextEncoder : null);
    if (typeof bytes === 'string' && Enc) {
      bytes = new Enc().encode(bytes).buffer;
    } else if (bytes && bytes.buffer && typeof bytes.byteLength === 'number') {
      bytes = bytes.buffer.slice(bytes.byteOffset || 0, (bytes.byteOffset || 0) + bytes.byteLength);
    }
    if (!bytes || typeof bytes.byteLength !== 'number') return Promise.reject(new Error('There is no packet file to add to a playlist.'));
    if (bytes.byteLength > MAX_BYTES) return Promise.reject(new Error('This file is too large to hand over to Unit Playlists.'));
    return run('readwrite', function (store) {
      var req = store.put({ id: PLAYLIST_KEY, name: name, bytes: bytes, at: Date.now() });
      if (req) req.onerror = prevent;
      return null;
    }).then(function () { return true; });
  }
  function takePlaylistStage() {
    return run('readwrite', function (store) {
      var request = store.get(PLAYLIST_KEY);
      var del = store.delete(PLAYLIST_KEY);
      if (del) del.onerror = prevent;
      return request;
    }).then(function (row) {
      if (!row || typeof row !== 'object' || !row.bytes || typeof row.bytes.byteLength !== 'number') return null;
      if (!(Date.now() - Number(row.at) < LIFETIME_MS)) return null;
      return { name: String(row.name || 'packet.html'), bytes: row.bytes };
    });
  }
  function sendToPlaylist(file) {
    return api.putPlaylistStage(file).then(function () {
      if (root && root.document) announceHandoff(root.document, 'Opening Unit Playlists with this packet.');
      if (root.location) root.location.href = 'packets-playlist.html' + PLAYLIST_HASH;
      return true;
    });
  }
  function normalizeTransferBytes(raw) {
    var bytes = raw;
    var Enc = (root && typeof root.TextEncoder === 'function' && root.TextEncoder) || (typeof TextEncoder === 'function' ? TextEncoder : null);
    if (typeof bytes === 'string' && Enc) {
      bytes = new Enc().encode(bytes).buffer;
    } else if (bytes && bytes.buffer && typeof bytes.byteLength === 'number') {
      bytes = bytes.buffer.slice(bytes.byteOffset || 0, (bytes.byteOffset || 0) + bytes.byteLength);
    }
    return bytes && typeof bytes.byteLength === 'number' ? bytes : null;
  }
  function isOfflineOnlyDoc(doc) {
    var d = doc || (typeof document !== 'undefined' ? document : null);
    var m = d && typeof d.querySelector === 'function' ? d.querySelector('meta[name="alloflow-offline-only"]') : null;
    return !!(m && String(m.getAttribute('content') || '').trim() === '1');
  }
  function sendToDrive(file) {
    if (isOfflineOnlyDoc()) return Promise.reject(new Error('Send to Google Drive is disabled on this air-gapped offline site.'));
    var name = String((file && file.name) || 'packet.html').slice(0, 160);
    var bytes = normalizeTransferBytes(file && file.bytes);
    if (!bytes) return Promise.reject(new Error('There is no file to send to Google Drive.'));
    return api.redirect({ name: name, bytes: bytes }, 'packets-drive.html', '#deliver-file');
  }
  function reportHandoffError(doc, container, err, opts) {
    if (opts && typeof opts.onError === 'function') {
      opts.onError(err);
      return;
    }
    var msg = String((err && err.message) || err || 'Could not hand off this file. Please try again.');
    if (!doc) return;
    var box = doc.getElementById('build-problem');
    var txt = doc.getElementById('build-problem-text');
    if (box && txt) {
      txt.textContent = msg;
      box.hidden = false;
      return;
    }
    if (container) {
      var note = container.querySelector('[data-handoff-error]');
      if (!note) {
        note = doc.createElement('p');
        note.setAttribute('data-handoff-error', '1');
        note.setAttribute('role', 'alert');
        note.className = 'actions-note';
        container.appendChild(note);
      }
      note.textContent = msg;
    }
  }
  function mountSendToDriveButton(container, getFile, options) {
    if (!container || typeof getFile !== 'function') return null;
    var doc = container.ownerDocument || (typeof document !== 'undefined' ? document : null);
    if (!doc || isOfflineOnlyDoc(doc)) return null;
    var existing = container.querySelector('[data-send-to-drive]');
    if (existing) return existing;
    var opts = options && typeof options === 'object' ? options : {};
    var btn = doc.createElement('button');
    btn.type = 'button';
    btn.className = opts.className || 'btn btn-text btn-small';
    btn.setAttribute('data-send-to-drive', '1');
    btn.setAttribute('data-cvd-cue', 'handoff-drive');
    btn.textContent = opts.label || 'Send to Google Drive';
    wireHandoffEscape(doc);
    btn.addEventListener('click', function () {
      var file = null;
      try { file = getFile(); } catch (_) { file = null; }
      if (!file || !file.bytes) return;
      btn.disabled = true;
      announceHandoff(doc, 'Sending packet to Google Drive handoff.');
      api.sendToDrive(file).catch(function (err) {
        btn.disabled = false;
        reportHandoffError(doc, container, err, opts);
      });
    });
    container.appendChild(btn);
    return btn;
  }
  function mountAddToPlaylistButton(container, getFile, options) {
    if (!container || typeof getFile !== 'function' || typeof document === 'undefined') return null;
    var existing = container.querySelector('[data-add-to-playlist]');
    if (existing) {
      if (!(options && options.includeDrive === false)) mountSendToDriveButton(container, getFile, { onError: options && options.onError });
      return existing;
    }
    var opts = options && typeof options === 'object' ? options : {};
    var doc = container.ownerDocument || document;
    var btn = doc.createElement('button');
    btn.type = 'button';
    btn.className = opts.className || 'btn btn-small';
    btn.setAttribute('data-add-to-playlist', '1');
    btn.setAttribute('data-cvd-cue', 'handoff-playlist');
    btn.textContent = opts.label || 'Add to Unit Playlist';
    wireHandoffEscape(doc);
    btn.addEventListener('click', function () {
      var file = null;
      try { file = getFile(); } catch (_) { file = null; }
      if (!file || !file.bytes) return;
      btn.disabled = true;
      announceHandoff(doc, 'Adding packet to Unit Playlist.');
      api.sendToPlaylist(file).catch(function (err) {
        btn.disabled = false;
        reportHandoffError(doc, container, err, opts);
      });
    });
    container.appendChild(btn);
    if (opts.includeDrive !== false) {
      mountSendToDriveButton(container, getFile, { onError: opts.onError });
    }
    return btn;
  }
  function mountClassroomRosterButton(container, onCodes, options) {
    if (!container || typeof onCodes !== 'function') return null;
    var doc = container.ownerDocument || (typeof document !== 'undefined' ? document : null);
    var win = (doc && doc.defaultView) || root;
    if (!doc || !win || !win.location || isOfflineOnlyDoc(doc)) return null;
    var proto = String(win.location.protocol || '');
    var host = String(win.location.hostname || '');
    var okOrigin = proto === 'https:' || (proto === 'http:' && /^(?:localhost|127\.0\.0\.1|\[::1\])$/i.test(host));
    if (!okOrigin) return null;
    var existing = container.querySelector('[data-classroom-import]');
    if (existing) return existing;
    var opts = options && typeof options === 'object' ? options : {};
    var maxNames = Number(opts.maxNames) > 0 ? Math.floor(Number(opts.maxNames)) : 40;
    var btn = doc.createElement('button');
    btn.type = 'button';
    btn.className = opts.className || 'btn btn-text btn-small';
    btn.setAttribute('data-classroom-import', '1');
    btn.setAttribute('data-cvd-cue', 'handoff-classroom');
    btn.textContent = opts.label || 'Import from Google Classroom';
    var popup = null;
    var listening = false;
    function onMsg(event) {
      if (!popup || event.source !== popup || event.origin !== win.location.origin) return;
      var data = event.data;
      if (!data || typeof data !== 'object' || data.type !== 'alloflow-classroom-roster' || data.protocol !== 1 || typeof data.json !== 'string') return;
      var reply = function (ok, message) {
        try { popup.postMessage({ type: 'alloflow-classroom-roster-received', ok: ok, message: message }, win.location.origin); } catch (_) {}
      };
      if (data.json.length > 512 * 1024) {
        reply(false, 'That Classroom roster file is too large to import here.');
        return;
      }
      var parsed = null;
      try {
        parsed = JSON.parse(data.json, function (k, v) { return isUnsafeKey(k) ? undefined : v; });
      } catch (_) { parsed = null; }
      var raw = parsed && parsed.students && typeof parsed.students === 'object' && !Array.isArray(parsed.students)
        ? Object.keys(parsed.students) : [];
      var codes = cleanStudentCodes(raw).slice(0, maxNames);
      if (!codes.length) {
        reply(false, 'No valid student code names were found in that Classroom roster.');
        return;
      }
      onCodes(codes);
      var importedMsg = 'Imported ' + codes.length + ' code name' + (codes.length === 1 ? '' : 's') + '.';
      announceHandoff(doc, importedMsg);
      reply(true, importedMsg);
    }
    btn.addEventListener('click', function () {
      if (!listening && typeof win.addEventListener === 'function') {
        listening = true;
        win.addEventListener('message', onMsg);
      }
      popup = typeof win.open === 'function' ? win.open('classroom-import.html', '_blank') : null;
      if (!popup && typeof opts.onBlocked === 'function') {
        opts.onBlocked('Allow the Google Classroom import window to open, or open classroom-import.html directly.');
      }
    });
    container.appendChild(btn);
    return btn;
  }

  function isUnsafeKey(key) {
    return key === '__proto__' || key === 'constructor' || key === 'prototype';
  }
  function utf8ByteLength(str) {
    if (typeof root.TextEncoder === 'function') {
      try { return new root.TextEncoder().encode(str).byteLength; } catch (_) {}
    }
    try { return unescape(encodeURIComponent(str)).length; } catch (_) { return str.length * 2; }
  }
  var SAFE_IMG_URI_RE = /^data:image\/(?:png|jpeg|webp|gif|svg\+xml)[;,]/i;
  var MAX_IMG_URI_LEN = Math.floor(1.5 * 1024 * 1024);
  function isSafeHandoffSvgDataUri(uri) {
    if (typeof uri !== 'string' || uri.length > 512 * 1024) return false;
    if (uri.indexOf('\\') >= 0) return false;
    var comma = uri.indexOf(',');
    if (comma < 0) return false;
    var head = uri.slice(0, comma).toLowerCase();
    var body = uri.slice(comma + 1);
    var decoded = '';
    try {
      if (/;base64/i.test(head)) {
        if (typeof atob === 'function') decoded = atob(body.replace(/\s+/g, ''));
        else if (typeof Buffer !== 'undefined') decoded = Buffer.from(body, 'base64').toString('utf8');
        else return false;
      } else {
        decoded = decodeURIComponent(body);
      }
    } catch (_) { return false; }
    if (!decoded || decoded.length > 512 * 1024) return false;
    if (decoded.indexOf('\\') >= 0 || /<\?(?!xml\s)/i.test(decoded)) return false;
    var trimmed = decoded.replace(/^\uFEFF/, '').replace(/^(?:\s*<\?xml\s[^>]*\?>|\s*<!--[\s\S]*?-->)+/i, '').trim();
    if (!/^<svg[\s>]/i.test(trimmed) || !/<\/svg>\s*$/i.test(trimmed)) return false;
    if (/<!(?:DOCTYPE|ENTITY)\b/i.test(trimmed) || /<\?(?!xml\s)/i.test(trimmed)) return false;
    if (/&#/i.test(trimmed) || /&(colon|tab|newline);/i.test(trimmed)) return false;
    if (/<\s*(?:[^\s<>"'=/:]+:)?(?:script|foreignObject|iframe|frame|object|embed|audio|video|set|animate\w*|handler|listener|use|style|meta|link|base)\b/i.test(trimmed)) return false;
    if (/[\s"'\/]on[a-z]+\s*=/i.test(trimmed) || /\bxml:base\s*=/i.test(trimmed)) return false;
    if (/[\s"'\/]src(?:doc)?\s*=/i.test(trimmed) || /(?:-(?:webkit|moz)-)?image-set\s*\(/i.test(trimmed)) return false;
    var packed = trimmed.replace(/[\x00-\x20]+/g, '');
    if (/(?:java|vb|live)script:/i.test(packed) || /data:(?:text\/html|image\/svg\+xml|application\/xhtml\+xml)/i.test(packed)) return false;
    if (/@import\b|@font-face\b|@namespace\b|expression\s*\(/i.test(trimmed)) return false;
    var bare = function (value) { return String(value || '').replace(/[\x00-\x20]+/g, ''); };
    var m, hrefRe = /(?:[\s"'\/])(?:[^\s<>"'=/:]+:)?href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]*))/gi;
    while ((m = hrefRe.exec(trimmed))) {
      if (bare(m[1] != null ? m[1] : m[2] != null ? m[2] : m[3]).charAt(0) !== '#') return false;
    }
    var urlRe = /url\s*\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))/gi;
    while ((m = urlRe.exec(trimmed))) {
      if (bare(m[1] != null ? m[1] : m[2] != null ? m[2] : m[3]).charAt(0) !== '#') return false;
    }
    return true;
  }
  function sanitizeImgUri(uri) {
    if (typeof uri !== 'string') return '';
    var s = uri.trim();
    if (!s || s.length > MAX_IMG_URI_LEN) return '';
    if (!SAFE_IMG_URI_RE.test(s)) return '';
    if (/^data:image\/svg\+xml/i.test(s)) return isSafeHandoffSvgDataUri(s) ? s : '';
    return s;
  }
  function sanitizeLang(value) {
    if (typeof value !== 'string') return '';
    var lang = value.trim();
    return /^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})?$/i.test(lang) ? lang.toLowerCase() : '';
  }
  function cleanStudentCodes(list) {
    var out = [];
    if (!Array.isArray(list)) return out;
    for (var i = 0; i < list.length && out.length < 40; i++) {
      var c = String(list[i] == null ? '' : list[i]).replace(/\s+/g, ' ').trim().slice(0, 40);
      if (c && out.indexOf(c) < 0) out.push(c);
    }
    return out;
  }
  function sanitizeHomeLangs(list) {
    if (!Array.isArray(list)) return [];
    var out = [];
    for (var i = 0; i < list.length && out.length < 12; i++) {
      var lc = typeof list[i] === 'string' ? list[i].trim().toLowerCase() : '';
      if (lc && /^[a-z]{2,8}$/.test(lc) && out.indexOf(lc) < 0) out.push(lc);
    }
    return out;
  }
  function sanitizeDraftGlossary(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    var out = {}, gKeys = Object.keys(raw), gKept = 0;
    for (var gi = 0; gi < gKeys.length && gKept < 60; gi++) {
      var gk = gKeys[gi];
      if (!gk || isUnsafeKey(gk)) continue;
      var cleanTerm = String(gk).replace(/\s+/g, ' ').trim().slice(0, 80);
      if (!cleanTerm || isUnsafeKey(cleanTerm)) continue;
      var rawMap = raw[gk];
      if (!rawMap || typeof rawMap !== 'object' || Array.isArray(rawMap)) continue;
      var langMap = {}, lKeys = Object.keys(rawMap), lKept = 0;
      for (var li = 0; li < lKeys.length && lKept < 12; li++) {
        var lc = String(lKeys[li] || '').trim().toLowerCase();
        if (!lc || !/^[a-z]{2,8}$/.test(lc) || isUnsafeKey(lc)) continue;
        var val = typeof rawMap[lKeys[li]] === 'string' ? rawMap[lKeys[li]].replace(/\s+/g, ' ').trim().slice(0, 120) : '';
        if (val) { langMap[lc] = val; lKept++; }
      }
      if (lKept) { out[cleanTerm] = langMap; gKept++; }
    }
    return gKept ? out : null;
  }
  function sanitizeDraft(draft) {
    if (!draft || typeof draft !== 'object' || Array.isArray(draft)) return null;
    var kind = typeof draft.kind === 'string' ? draft.kind.trim() : '';
    if (!kind || !/^[a-z0-9_-]{1,40}$/i.test(kind)) return null;
    if (kind === 'read_along') {
      var text = typeof draft.text === 'string' ? draft.text : '';
      if (!text.trim()) return null;
      var out = {
        kind: 'read_along',
        title: typeof draft.title === 'string' ? draft.title.slice(0, 120) : '',
        text: text.slice(0, 20000),
      };
      var raLang = sanitizeLang(draft.lang);
      if (raLang) out.lang = raLang;
      if (Array.isArray(draft.customSupports)) {
        var sups = [];
        for (var i = 0; i < draft.customSupports.length && sups.length < 120; i++) {
          var sr = draft.customSupports[i];
          if (!sr || typeof sr !== 'object' || Array.isArray(sr)) continue;
          var sText = typeof sr.text === 'string' ? sr.text.trim().slice(0, 500) : '';
          if (!sText) continue;
          var item = { text: sText };
          if (sr.line != null && sr.line !== '' && isFinite(Number(sr.line)) && Number(sr.line) >= 0) {
            item.line = Math.floor(Number(sr.line));
          }
          if (typeof sr.quote === 'string' && sr.quote.trim()) item.quote = sr.quote.trim().slice(0, 120);
          var cleanImg = sanitizeImgUri(sr.imgUri);
          if (cleanImg && cleanImg.length <= 512 * 1024) {
            item.imgUri = cleanImg;
          }
          if (typeof sr.alt === 'string' && sr.alt.trim()) item.alt = sr.alt.trim().slice(0, 120);
          if (typeof sr.audioUri === 'string' && /^data:audio\/(?:mpeg|mp3|wav);base64,[A-Za-z0-9+/]+=*$/i.test(sr.audioUri) && sr.audioUri.length <= 3 * 1024 * 1024) {
            item.audioUri = sr.audioUri;
          }
          if (sr.audioSource === 'teacher' || sr.audioSource === 'computer') item.audioSource = sr.audioSource;
          sups.push(item);
        }
        if (sups.length) out.customSupports = sups;
      }
      if (draft.clips && typeof draft.clips === 'object' && !Array.isArray(draft.clips)) {
        var clipsOut = {}, clipKeys = Object.keys(draft.clips), kept = 0;
        for (var ci = 0; ci < clipKeys.length && kept < 120; ci++) {
          var ck = clipKeys[ci];
          if (!ck || isUnsafeKey(ck)) continue;
          var rawClip = draft.clips[ck];
          if (typeof rawClip === 'string') {
            if (/^data:audio\/(?:mpeg|mp3|wav);base64,[A-Za-z0-9+/]+=*$/i.test(rawClip) && rawClip.length <= 3 * 1024 * 1024) {
              clipsOut[ck.slice(0, 500)] = rawClip;
              kept++;
            }
          } else if (rawClip && typeof rawClip === 'object' && !Array.isArray(rawClip) && typeof rawClip.uri === 'string') {
            if (/^data:audio\/(?:mpeg|mp3|wav);base64,[A-Za-z0-9+/]+=*$/i.test(rawClip.uri) && rawClip.uri.length <= 3 * 1024 * 1024) {
              var entry = { uri: rawClip.uri };
              if (rawClip.source === 'teacher' || rawClip.source === 'computer') entry.source = rawClip.source;
              clipsOut[ck.slice(0, 500)] = entry;
              kept++;
            }
          }
        }
        if (kept) out.clips = clipsOut;
      }
      var raCodes = cleanStudentCodes(draft.studentCodes);
      if (raCodes.length) out.studentCodes = raCodes;
      var raHomeLangs = sanitizeHomeLangs(draft.homeLanguages);
      if (raHomeLangs.length) out.homeLanguages = raHomeLangs;
      var raGloss = sanitizeDraftGlossary(draft.bilingualGlossary);
      if (raGloss) out.bilingualGlossary = raGloss;
      if (draft.stationMode === true) out.stationMode = true;
      if (typeof draft.mode === 'string' && /^(practice|probe|check)$/i.test(draft.mode.trim())) out.mode = draft.mode.trim().toLowerCase();
      if (typeof draft.helpMode === 'string' && /^(standard|practice|dynamic|check|custom)$/i.test(draft.helpMode.trim())) out.helpMode = draft.helpMode.trim().toLowerCase();
      if (typeof draft.qrPublicKey === 'string' && draft.qrPublicKey.trim()) out.qrPublicKey = draft.qrPublicKey.trim().slice(0, 200);
      if (typeof draft.focusSummary === 'string' && draft.focusSummary.trim()) out.focusSummary = draft.focusSummary.replace(/\s+/g, ' ').trim().slice(0, 240);
      return out;
    }
    if (kind === 'vocab') {
      if (!Array.isArray(draft.entries)) return null;
      var entriesOut = [];
      for (var vi = 0; vi < draft.entries.length && entriesOut.length < 100; vi++) {
        var ve = draft.entries[vi];
        if (!ve || typeof ve !== 'object' || Array.isArray(ve)) continue;
        var vWord = typeof ve.word === 'string' ? ve.word.trim().slice(0, 80) : '';
        if (!vWord) continue;
        var vItem = {
          word: vWord,
          meaning: typeof ve.meaning === 'string' ? ve.meaning.trim().slice(0, 500) : '',
          example: typeof ve.example === 'string' ? ve.example.trim().slice(0, 500) : '',
          pos: typeof ve.pos === 'string' ? ve.pos.trim().slice(0, 40) : '',
          tier: typeof ve.tier === 'string' ? ve.tier.trim().slice(0, 40) : '',
          imgUri: sanitizeImgUri(ve.imgUri),
          alt: typeof ve.alt === 'string' ? ve.alt.trim().slice(0, 160) : '',
        };
        entriesOut.push(vItem);
      }
      if (!entriesOut.length) return null;
      var vocabOut = {
        kind: 'vocab',
        title: typeof draft.title === 'string' ? draft.title.trim().slice(0, 120) : '',
        lang: sanitizeLang(draft.lang) || 'en',
        entries: entriesOut,
      };
      var vocCodes = cleanStudentCodes(draft.studentCodes);
      if (vocCodes.length) vocabOut.studentCodes = vocCodes;
      var vocLangs = sanitizeHomeLangs(draft.homeLanguages);
      if (vocLangs.length) vocabOut.homeLanguages = vocLangs;
      var vocGloss = sanitizeDraftGlossary(draft.bilingualGlossary);
      if (vocGloss) vocabOut.bilingualGlossary = vocGloss;
      if (draft.stationMode === true) vocabOut.stationMode = true;
      if (typeof draft.mode === 'string' && /^(practice|probe|check)$/i.test(draft.mode.trim())) vocabOut.mode = draft.mode.trim().toLowerCase();
      if (typeof draft.qrPublicKey === 'string' && draft.qrPublicKey.trim()) vocabOut.qrPublicKey = draft.qrPublicKey.trim().slice(0, 200);
      if (typeof draft.focusSummary === 'string' && draft.focusSummary.trim()) vocabOut.focusSummary = draft.focusSummary.replace(/\s+/g, ' ').trim().slice(0, 240);
      return vocabOut;
    }
    if (kind === 'word_sounds') {
      if (!Array.isArray(draft.words)) return null;
      var wordsOut = [], seenWord = Object.create(null);
      for (var wi = 0; wi < draft.words.length && wordsOut.length < 120; wi++) {
        if (typeof draft.words[wi] !== 'string') continue;
        var wStr = draft.words[wi].trim().slice(0, 60);
        if (!wStr) continue;
        var wLow = wStr.toLowerCase();
        if (seenWord[wLow]) continue;
        seenWord[wLow] = true;
        wordsOut.push(wStr);
      }
      if (!wordsOut.length) return null;
      var actsOut = [], seenAct = Object.create(null);
      if (Array.isArray(draft.activities)) {
        for (var ai = 0; ai < draft.activities.length && actsOut.length < 40; ai++) {
          if (typeof draft.activities[ai] !== 'string') continue;
          var actId = draft.activities[ai].trim();
          if (!actId || !/^[a-z0-9_-]{1,40}$/i.test(actId) || seenAct[actId]) continue;
          seenAct[actId] = true;
          actsOut.push(actId);
        }
      }
      var picsOut = {};
      if (draft.pictures && typeof draft.pictures === 'object' && !Array.isArray(draft.pictures)) {
        var picKeys = Object.keys(draft.pictures), picKept = 0;
        for (var pi = 0; pi < picKeys.length && picKept < 120; pi++) {
          var pk = picKeys[pi];
          if (!pk || isUnsafeKey(pk)) continue;
          var pkNorm = String(pk).trim().toLowerCase().slice(0, 60);
          if (!pkNorm || isUnsafeKey(pkNorm)) continue;
          var cleanPic = sanitizeImgUri(draft.pictures[pk]);
          if (cleanPic) {
            picsOut[pkNorm] = cleanPic;
            picKept++;
          }
        }
      }
      var wsOut = {
        kind: 'word_sounds',
        title: typeof draft.title === 'string' ? draft.title.trim().slice(0, 120) : '',
        lang: sanitizeLang(draft.lang) || 'en',
        words: wordsOut,
        pattern: typeof draft.pattern === 'string' ? draft.pattern.trim().slice(0, 60) : '',
        activities: actsOut,
        pictures: picsOut,
      };
      var wsCodes = cleanStudentCodes(draft.studentCodes);
      if (wsCodes.length) wsOut.studentCodes = wsCodes;
      var wsHomeLangs = sanitizeHomeLangs(draft.homeLanguages);
      if (wsHomeLangs.length) wsOut.homeLanguages = wsHomeLangs;
      var wsGloss = sanitizeDraftGlossary(draft.bilingualGlossary);
      if (wsGloss) wsOut.bilingualGlossary = wsGloss;
      if (draft.stationMode === true) wsOut.stationMode = true;
      if (typeof draft.helpMode === 'string' && /^(practice|dynamic|check|custom)$/i.test(draft.helpMode.trim())) wsOut.helpMode = draft.helpMode.trim().toLowerCase();
      // 2026-12-07: what a result asks the maker to teach next: the format of Dynamic practice, the target sound and
      // the sound picked instead. Plain sound names only; the maker checks them against the sounds it knows.
      if (typeof draft.dynamicFormat === 'string' && /^(graduated|sandwich)$/i.test(draft.dynamicFormat.trim())) wsOut.dynamicFormat = draft.dynamicFormat.trim().toLowerCase();
      if (typeof draft.sound === 'string' && /^[a-z_]{1,16}$/i.test(draft.sound.trim())) wsOut.sound = draft.sound.trim().toLowerCase();
      if (typeof draft.confused === 'string' && /^[a-z_]{1,16}$/i.test(draft.confused.trim())) wsOut.confused = draft.confused.trim().toLowerCase();
      // 2026-12-07 (round 5): the home language whose sound bridge the maker turns on (a starter pack's). A plain
      // language code only; the maker uses it only when it is one of its own home languages.
      if (typeof draft.l1 === 'string' && /^[a-z]{2,3}$/i.test(draft.l1.trim())) wsOut.l1 = draft.l1.trim().toLowerCase();
      if (draft.helpPlan && typeof draft.helpPlan === 'object' && !Array.isArray(draft.helpPlan)) {
        var hpOut = {};
        if (typeof draft.helpPlan.mode === 'string' && /^(practice|dynamic|check|custom)$/i.test(draft.helpPlan.mode.trim())) hpOut.mode = draft.helpPlan.mode.trim().toLowerCase();
        if (typeof draft.helpPlan.before === 'boolean') hpOut.before = draft.helpPlan.before;
        if (typeof draft.helpPlan.afterMiss === 'boolean') hpOut.afterMiss = draft.helpPlan.afterMiss;
        if (typeof draft.helpPlan.afterItem === 'boolean') hpOut.afterItem = draft.helpPlan.afterItem;
        if (typeof draft.helpPlan.shortLadder === 'boolean') hpOut.shortLadder = draft.helpPlan.shortLadder;
        if (Object.keys(hpOut).length) wsOut.helpPlan = hpOut;
      }
      if (typeof draft.qrPublicKey === 'string' && draft.qrPublicKey.trim()) wsOut.qrPublicKey = draft.qrPublicKey.trim().slice(0, 200);
      if (typeof draft.focusSummary === 'string' && draft.focusSummary.trim()) wsOut.focusSummary = draft.focusSummary.replace(/\s+/g, ' ').trim().slice(0, 240);
      return wsOut;
    }
    try {
      var cloned = safeJsonParse(JSON.stringify(draft));
      if (!cloned || typeof cloned !== 'object' || Array.isArray(cloned)) return null;
      cloned.kind = kind;
      return cloned;
    } catch (_) { return null; }
  }
  // Results can open a fresh editor or carry the same inputs in a file.
  // Never pass the analysis object, a learner-specific title or the shared
  // draft slot. A second launch must not consume the first teacher's draft.
  var followup = (function () {
    var KEY = 'alloflow-packets-followup/1';
    var pages = {
      comprehension: 'packets-comprehension.html', math_practice: 'packets-math-practice.html',
      word_sounds: 'packets-make.html', cbm_nwf: 'packets-make.html', vocab: 'packets-vocab.html'
    };
    var labels = {
      comprehension: 'Guided Comprehension', math_practice: 'Math Facts',
      word_sounds: 'Word Sounds', cbm_nwf: 'Word Sounds', vocab: 'Vocabulary'
    };
    var own = function (o, key) { return Object.prototype.hasOwnProperty.call(o, key); };
    function supports(spec) {
      var kind = spec && spec.draft && spec.draft.kind;
      return typeof kind === 'string' && own(pages, kind) && (!spec.href || pages[kind] === spec.href);
    }
    function check(ok) {
      if (!ok) throw new Error('Choose a complete follow-up draft saved from Results.');
    }
    function facts(list) {
      check(Array.isArray(list) && list.length <= 30);
      return list.map(function (token) {
        var m = typeof token === 'string' && /^(\d{1,3})\s*([-+xX*/:\u2212\u00D7\u00F7])\s*(\d{1,3})$/.exec(token.trim());
        check(m);
        var a = Number(m[1]), b = Number(m[3]), op = m[2];
        if (/[-\u2212]/.test(op)) check(a >= b);
        if (/[xX*\u00D7]/.test(op)) check(a * b <= 9999);
        if (/[\/:\u00F7]/.test(op)) check(b && a % b === 0);
        return m[0];
      });
    }
    function project(spec) {
      check(supports(spec));
      var source = spec.draft, d = { kind: source.kind };
      function option(key, choices) {
        if (source[key] == null || source[key] === '') return;
        check(typeof source[key] === 'string' && choices.test(source[key]));
        d[key] = source[key];
      }
      function flags(names) {
        names.split(' ').forEach(function (key) {
          if (!own(source, key)) return;
          check(typeof source[key] === 'boolean');
          d[key] = source[key];
        });
      }
      if (source.homeLanguages) d.homeLanguages = sanitizeHomeLangs(source.homeLanguages);
      flags('stationMode');
      if (d.kind === 'comprehension') {
        option('zone', /^(?:hilo|ms|hs|bridge|builder|advanced|all)$/);
        option('genre', /^(?:informational|literary|argumentative|paired_synthesis|all)$/);
        option('passageId', /^comp_[a-z0-9_]{1,90}$/);
        option('mode', /^(?:practice|probe|check)$/);
        option('form', /^(?:Form )?[A-Z0-9]{1,3}$/);
        flags('allowReadAloudInCheck includeOrganizer includeReflect readAloud useAudioShards');
        // Keep any proposed reading level editable. A score is not a teacher decision.
      } else if (d.kind === 'math_practice') {
        d.facts = facts(source.missedFacts && source.missedFacts.length ? source.missedFacts : source.facts);
        d.reviewFacts = facts(source.reviewFacts || source.knownFacts || []);
        check(d.facts.length && d.facts.length + d.reviewFacts.length <= 30);
        option('method', /^(?:ccc|rehearsal)$/);
        flags('teachMissed repeatMissed recallFirst openScript');
      } else if (d.kind === 'cbm_nwf') {
        option('activityHint', /^(?:mapping|blending)$/);
        d.activities = (source.activities || []).filter(function (id) { return id === 'mapping' || id === 'blending'; });
        if (source.words && source.words.length) {
          var exercise = sanitizeDraft({ kind: 'word_sounds', words: source.words });
          check(exercise && exercise.words.length <= 40);
          d.words = exercise.words;
        }
        flags('openScript');
      } else {
        var clean = sanitizeDraft(source);
        check(clean);
        d.lang = clean.lang;
        if (clean.bilingualGlossary) d.bilingualGlossary = clean.bilingualGlossary;
        flags('openScript');
        if (d.kind === 'word_sounds') {
          check(clean.words.length <= 40);
          d.words = clean.words;
          d.activities = clean.activities;
          d.pictures = {};
          d.words.forEach(function (word) {
            var key = word.toLowerCase();
            if (own(clean.pictures, key)) d.pictures[key] = clean.pictures[key];
          });
          ['helpMode', 'helpPlan', 'dynamicFormat', 'sound', 'l1'].forEach(function (key) {
            if (own(clean, key)) d[key] = clean[key];
          });
        } else {
          check(clean.entries.length <= 40);
          d.entries = clean.entries;
          option('mode', /^(?:practice|check)$/);
          flags('teachMissed repeatMissed previewWords readAloud allowReadAloudInCheck');
        }
      }
      return { href: pages[d.kind], draft: d };
    }
    function encode(spec) {
      var clean = project(spec), kind = clean.draft.kind;
      var body = JSON.stringify({ kind: KEY, draft: clean.draft });
      if (utf8ByteLength(body) > MAX_DRAFT_BYTES) throw new Error('This draft is too large. Choose fewer materials.');
      return { kind: kind, name: 'Packets-follow-up-' + kind.replace(/_/g, '-') + '.json',
        body: body, href: clean.href, openHref: clean.href + '#open-followup' };
    }
    function decode(body) {
      check(typeof body === 'string' && body.length <= MAX_DRAFT_BYTES && utf8ByteLength(body) <= MAX_DRAFT_BYTES);
      var data = safeJsonParse(body.replace(/^\uFEFF/, ''));
      check(data && data.kind === KEY && data.draft);
      return project({ draft: data.draft });
    }
    function save(doc, spec) {
      var file = encode(spec);
      if (!startDownload(doc, file.body, file.name, 'application/json')) {
        throw new Error('The browser could not start the download. Your results are still open.');
      }
      return file;
    }
    function launch(spec) {
      var file = encode(spec), tab;
      try {
        tab = root.open('', '_blank');
        if (!tab || tab.closed) throw new Error();
        tab.opener = null;
        var payload = JSON.stringify({ at: Date.now(), body: file.body });
        tab.sessionStorage.setItem(KEY, payload);
        if (tab.sessionStorage.getItem(KEY) !== payload) throw new Error();
        tab.location.replace(file.href + '#import-followup');
      } catch (_) {
        if (tab) {
          try { tab.sessionStorage.removeItem(KEY); } catch (ignore) {}
          try { tab.close(); } catch (ignore) {}
        }
        throw new Error('This browser could not open the follow-up. Your results are still here. Save the draft and open it in the editor.');
      }
      return true;
    }
    function take() {
      var raw = null;
      try {
        raw = root.sessionStorage.getItem(KEY);
        root.sessionStorage.removeItem(KEY);
      } catch (_) {
        raw = null;
      }
      var transfer = raw && safeJsonParse(raw);
      var age = transfer && Date.now() - transfer.at;
      check(transfer && age >= 0 && age < LIFETIME_MS);
      return decode(transfer.body);
    }
    function isEditor() {
      return !!root.location && /^#(?:open|import)-followup$/.test(root.location.hash);
    }
    // A real link also works from an extracted folder or when script-opened
    // tabs are blocked. There is no draft text, code or key in its URL.
    function offer(doc, host, spec, say) {
      if (!supports(spec)) return;
      var kind = spec.draft.kind;
      var row = doc.createElement('div');
      row.className = 'row';
      row.setAttribute('data-followup-files', kind);
      var saveButton = doc.createElement('button');
      saveButton.type = 'button';
      saveButton.className = 'btn btn-small';
      saveButton.textContent = 'Save follow-up draft';
      saveButton.setAttribute('aria-label', 'Save follow-up draft for ' + labels[kind]);
      var link = doc.createElement('a');
      link.href = pages[kind] + '#open-followup';
      link.target = '_blank';
      link.rel = 'noopener';
      link.className = 'btn btn-small';
      link.textContent = 'Open draft';
      link.setAttribute('aria-label', 'Open draft in ' + labels[kind]);
      saveButton.addEventListener('click', function () {
        try {
          var file = save(doc, spec);
          say('Look for ' + file.name + ' in Downloads. Choose Open draft in ' + labels[kind] + ' and select that file.');
        } catch (error) { say(error.message); }
      });
      row.appendChild(saveButton);
      row.appendChild(link);
      host.appendChild(row);
      return row;
    }
    // Only mounted on dedicated follow-up launches. Keep the ordinary editor
    // out of reach until the single incoming file has been reviewed. No
    // delayed file read or second import can overwrite edits in this tab.
    function mount(doc, kind, apply, choose, incoming) {
      var host = doc.getElementById('main') || doc.querySelector('main');
      if (!host || !host.parentNode) return;
      host.hidden = true;
      host.inert = true;
      var panel = doc.createElement('section');
      panel.className = 'maker';
      panel.setAttribute('aria-labelledby', 'followup-heading');
      panel.setAttribute('data-cvd-cue', 'handoff-followup');
      if (isCvdPaletteActive(doc)) panel.setAttribute('data-cvd-palette', 'okabe-ito');
      host.parentNode.insertBefore(panel, host);
      wireHandoffEscape(doc);
      function add(tag, cls, text) {
        var el = doc.createElement(tag);
        el.className = cls;
        el.textContent = text;
        panel.appendChild(el);
        return el;
      }
      var title = add('h2', '', labels[kind] + ' follow-up');
      title.id = 'followup-heading';
      title.tabIndex = -1;
      var status = add('p', 'note', 'This draft opens separately. Your saved work will stay in your usual editor.');
      status.setAttribute('role', 'status');
      status.setAttribute('aria-live', 'polite');
      status.setAttribute('aria-atomic', 'true');
      var entry = add('label', '', 'Open draft');
      var picker = doc.createElement('input');
      picker.type = 'file';
      picker.accept = '.json,application/json';
      picker.setAttribute('data-followup-file', kind);
      entry.appendChild(picker);
      var review = add('div', 'sheet', '');
      review.hidden = true;
      var closed = false;
      function onFollowupKeydown(ev) {
        if (!ev || ev.defaultPrevented || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
        if (ev.key !== 'Escape' || closed) return;
        if (!review.hidden) {
          ev.preventDefault();
          review.hidden = true;
          entry.hidden = false;
          picker.disabled = false;
          status.textContent = 'Follow-up preview dismissed. Choose a follow-up draft file when ready.';
          announceHandoff(doc, status.textContent);
          try { picker.focus(); } catch (_) {}
        }
      }
      doc.addEventListener('keydown', onFollowupKeydown);
      function problem(message) {
        if (closed) return;
        review.hidden = true;
        entry.hidden = false;
        picker.disabled = false;
        status.textContent = message + ' Your saved work is unchanged.';
        announceHandoff(doc, status.textContent);
      }
      function accept(draft) {
        if (closed) return;
        host.hidden = false;
        host.inert = false;
        try {
          if (apply(draft) === false) throw new Error();
        } catch (_) {
          host.hidden = true;
          host.inert = true;
          problem('This editor could not use those materials. Check the draft and try again.');
          return;
        }
        closed = true;
        doc.removeEventListener('keydown', onFollowupKeydown);
        entry.remove();
        review.remove();
        status.textContent = 'Only this tab has the new activity. Save a complete draft to keep your edits. Your previous browser draft is unchanged.';
        announceHandoff(doc, labels[kind] + ' follow-up draft applied in this tab.');
        title.focus();
      }
      function present(spec) {
        if (closed) return;
        if (spec.href !== pages[kind]) {
          problem('That file belongs in ' + labels[spec.draft.kind] + '. Choose a ' + labels[kind] + ' draft here.');
          return;
        }
        entry.hidden = true;
        if (!choose) return accept(spec.draft);
        review.textContent = '';
        review.hidden = false;
        announceHandoff(doc, labels[kind] + ' follow-up draft ready to review.');
        choose(review, spec.draft, accept);
      }
      function read(text) {
        try { present(decode(text)); }
        catch (_) { problem('Choose a complete follow-up file saved from Results.'); }
      }
      picker.addEventListener('change', function () {
        var file = picker.files && picker.files[0];
        if (!file || picker.disabled || closed) return;
        picker.value = '';
        if (!file.size || file.size > MAX_DRAFT_BYTES) return problem('Choose a nonempty follow-up draft under 30 MB.');
        picker.disabled = true;
        function failed() { problem('This file could not be read. Choose the saved follow-up draft.'); }
        try {
          var reader = new root.FileReader();
          reader.onload = function () { read(reader.result); };
          reader.onerror = reader.onabort = failed;
          reader.readAsText(file);
        } catch (_) { failed(); }
      });
      title.focus();
      function missing() {
        problem('No follow-up was received. Go back to Results, choose Save follow-up draft, then choose the downloaded file here.');
      }
      if (incoming) {
        entry.hidden = true;
        Promise.resolve(incoming).then(present).catch(missing);
      } else if (root.location.hash === '#import-followup') {
        try { present(take()); } catch (_) { missing(); }
      }
    }
    return { supports: supports, encode: encode, decode: decode, save: save, open: launch,
      isEditor: isEditor, mount: mount, offer: offer };
  })();

  function putDraft(draft) {
    if (!draft || typeof draft !== 'object' || Array.isArray(draft)) return Promise.reject(new Error('There is no draft to hand over.'));
    var rawJson;
    try { rawJson = JSON.stringify(draft); } catch (_) { return Promise.reject(new Error('This draft could not be prepared to hand over.')); }
    if (typeof rawJson !== 'string') return Promise.reject(new Error('There is no draft to hand over.'));
    if (utf8ByteLength(rawJson) > MAX_DRAFT_BYTES) return Promise.reject(new Error('This draft is too large to hand over here.'));
    var clean = sanitizeDraft(draft);
    if (!clean) return Promise.reject(new Error('This draft is missing required details to hand over.'));
    var cleanJson;
    try { cleanJson = JSON.stringify(clean); } catch (_) { return Promise.reject(new Error('This draft could not be prepared to hand over.')); }
    if (utf8ByteLength(cleanJson) > MAX_DRAFT_BYTES) return Promise.reject(new Error('This draft is too large to hand over here.'));
    return run('readwrite', function (store) {
      var req = store.put({ id: DRAFT_KEY, draft: clean, at: Date.now() });
      if (req) req.onerror = prevent;
      return null;
    }).then(function () { return true; });
  }
  // A class selection belongs to one maker tab. Keep it out of the shared
  // draft slot, even when two teachers' drafts open in quick succession.
  function openReturnPractice(draft) {
    var clean = sanitizeDraft(draft);
    if (!clean || !Object.prototype.hasOwnProperty.call(RETURN_MAKERS, clean.kind)) throw new Error('Choose a practice activity first.');
    var codes = classList(Array.isArray(clean.studentCodes) ? clean.studentCodes.join('\n') : '', 40);
    if (codes.error || !Array.isArray(draft.studentCodes) || codes.names.length !== draft.studentCodes.length) throw new Error('Choose up to 40 distinct student code names.');
    clean.studentCodes = codes.names;
    var tab;
    try { tab = root.open('', '_blank'); } catch (_) {}
    if (!tab) throw new Error('Allow a new tab for this site, then try again. Your results are still here.');
    try {
      tab.opener = null;
      tab.sessionStorage.setItem(RETURN_DRAFT_KEY, JSON.stringify({ at: Date.now(), draft: clean }));
      tab.location.replace(RETURN_MAKERS[clean.kind] + '?from=returns' + DRAFT_HASH);
    } catch (_) {
      try { tab.sessionStorage.removeItem(RETURN_DRAFT_KEY); } catch (_) {}
      try { tab.close(); } catch (_) {}
      throw new Error('This browser could not open the practice tab. Your results are still here.');
    }
  }
  // A teacher can open these pages from a lesson in another same-origin tab.
  // The invitation is consumed once. Only packet identifiers and totals travel back.
  function takeLessonTab(kind) {
    if ((kind !== 'maker' && kind !== 'results') || !root.location) return null;
    var key = 'alloflow-lesson-tab/1/' + kind;
    var invite;
    try {
      var raw = root.sessionStorage.getItem(key);
      if (!raw) return null;
      root.sessionStorage.removeItem(key);
      invite = raw.length <= 12000 && safeJsonParse(raw);
    } catch (_) { return null; }
    var age = invite && Date.now() - invite.at;
    if (!invite || !(age >= 0 && age < LIFETIME_MS) || !/^[a-f0-9]{32}$/.test(invite.channel)) return null;
    function validPacket(p) {
      return p && typeof p.id === 'string' && /^[a-zA-Z0-9_.-]{1,80}$/.test(p.id) &&
        typeof p.version === 'string' && /^[a-zA-Z0-9_.-]{1,40}$/.test(p.version);
    }
    function send(data, done) {
      var ch, timer;
      function finish(ok) {
        if (timer) root.clearTimeout(timer);
        if (ch) ch.close();
        if (done) done(ok);
      }
      try {
        ch = new root.BroadcastChannel('alloflow-lesson-tab/1/' + invite.channel);
        if (done) {
          ch.onmessage = function (event) { if (event.data === 'received') finish(true); };
          timer = root.setTimeout(function () { finish(false); }, 3000);
        }
        ch.postMessage(data);
        if (!done) finish(true);
      } catch (_) { finish(false); }
    }
    if (kind === 'maker') {
      return {
        words: typeof invite.words === 'string' ? invite.words.slice(0, 4000) : '',
        languages: Array.isArray(invite.languages) ? invite.languages.slice(0, 1) : [],
        prepared: function (packets, files) {
          if (!Array.isArray(packets) || !packets.length || packets.length > 12 || !packets.every(validPacket)) return;
          send({ type: 'prepared', files: files, packets: packets.map(function (p) { return { id: p.id, version: p.version }; }) });
        }
      };
    }
    var packets = invite.packets;
    if (!Array.isArray(packets) || !packets.length || packets.length > 12 || !packets.every(validPacket)) return null;
    return {
      matches: function (session) {
        return session && session.mode === 'practice' && !session.form && packets.some(function (p) {
          return session.packetId === p.id && session.packetVersion === p.version;
        });
      },
      sendTotals: function (totals, done) {
        var data = { type: 'totals' };
        ['expected', 'received', 'repeats', 'scored', 'retried', 'review', 'unfinished', 'unscored'].forEach(function (k) {
          data[k] = totals[k];
        });
        send(data, done);
      }
    };
  }

  function takeDraft() {
    if (root.location && root.location.search === '?from=returns') {
      try {
        var payload = root.sessionStorage.getItem(RETURN_DRAFT_KEY);
        root.sessionStorage.removeItem(RETURN_DRAFT_KEY);
        var saved = payload && safeJsonParse(payload);
        var age = saved && Date.now() - saved.at;
        return Promise.resolve(saved && age >= 0 && age < LIFETIME_MS ? sanitizeDraft(saved.draft) : null);
      } catch (_) { return Promise.resolve(null); }
    }
    return run('readwrite', function (store) {
      var request = store.get(DRAFT_KEY);
      var del = store.delete(DRAFT_KEY);
      if (del) del.onerror = prevent;
      return request;
    }).then(function (row) {
      if (!row || typeof row !== 'object') return null;
      if (!(Date.now() - Number(row.at) < LIFETIME_MS)) return null;
      var candidate = (row.draft && typeof row.draft === 'object') ? row.draft : (typeof row.kind === 'string' ? row : null);
      return sanitizeDraft(candidate);
    });
  }
  function redirectDraft(draft, href, openNewTab) {
    var target = String(href || '').trim();
    if (!/^packets[\w-]*\.html$/.test(target)) return Promise.reject(new Error('This page cannot hand the draft over there.'));
    return api.putDraft(draft).then(function () {
      var url = target + DRAFT_HASH;
      if (openNewTab === true && typeof root.open === 'function') {
        var winRef = null;
        try { winRef = root.open(url, '_blank'); } catch (_) { winRef = null; }
        if (winRef) {
          try { winRef.opener = null; } catch (_) {}
        } else if (root.location) {
          root.location.href = url;
        }
      } else if (root.location) {
        root.location.href = url;
      }
      return true;
    });
  }

  function safeJsonParse(raw) {
    return JSON.parse(raw, function (k, v) {
      return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
    });
  }

  function readJsonBlock(html, id) {
    var needle = '<script type="application/json" id="' + id + '">';
    var from = String(html || '').indexOf(needle);
    if (from < 0) return null;
    from += needle.length;
    var to = html.indexOf('</script>', from);
    if (to < 0) return null;
    try { return safeJsonParse(html.slice(from, to)); } catch (_) { return null; }
  }

  function readLessonBlock(html) {
    var fromTag = readJsonBlock(html, 'packet-lesson');
    if (fromTag) return fromTag;
    var text = String(html || '');
    var start = text.indexOf('\nvar lesson=');
    var prefixLen = 12;
    if (start < 0) {
      start = text.indexOf('var lesson=');
      prefixLen = 11;
    }
    if (start < 0) return null;
    start += prefixLen;
    var end = text.indexOf(';\nvar labels=', start);
    if (end < 0) end = text.indexOf(';\r\nvar labels=', start);
    if (end < 0) return null;
    try { return safeJsonParse(text.slice(start, end)); } catch (_) { return null; }
  }

  function lessonInfo(html, describe) {
    var lesson = readLessonBlock(html);
    var manifest = readJsonBlock(html, 'packet-manifest') || {};
    var storageKey = '';
    if (lesson && lesson.lessonId && lesson.revision) {
      storageKey = 'alloflow-take-home:' + lesson.lessonId + ':' + lesson.revision;
      if (typeof manifest.learner === 'string' && manifest.learner.trim()) {
        storageKey += ':' + encodeURIComponent(manifest.learner.trim().slice(0, 60).toLowerCase());
      }
    }
    var custom = typeof describe === 'function' ? describe(lesson, manifest) : null;
    var items = Array.isArray(custom) ? custom : [];
    if (!custom && lesson && Array.isArray(lesson.blocks)) {
      lesson.blocks.forEach(function (block) {
        (Array.isArray(block.items) ? block.items : []).forEach(function (item) {
          items.push({
            itemId: String(item.id || ''),
            activity: String(block.activity || ''),
            word: String(item.word || ''),
            sample: !!item.practice,
            label: String(item.word || item.id || ''),
            canSwap: false,
            canTogglePicture: false,
            noPicture: false,
          });
        });
      });
    }
    // 2026-11-18: in the file's own order (lesson.sequence), as its player shows them, so the bar names the question on
    // screen and an edit changes that one. Used, as the player uses it, only when it names each question once.
    if (lesson && Array.isArray(lesson.sequence) && lesson.mode !== 'probe' && lesson.sequence.length === items.length) {
      var byId = Object.create(null), taken = Object.create(null);
      items.forEach(function (it) { byId[String(it.itemId)] = it; });
      var ordered = lesson.sequence.map(function (id) { var k = String(id), it = byId[k]; if (!it || taken[k]) return null; taken[k] = true; return it; });
      if (ordered.every(Boolean)) items = ordered;
    }
    return { lesson: lesson, manifest: manifest, storageKey: storageKey, items: items, isCheck: !!(lesson && lesson.mode === 'probe') };
  }

  function buildResumeSnapshot(info, prevParsed, clampedIndex) {
    if (!info.storageKey || !prevParsed || !prevParsed.startedAt) return {};
    if (info.isCheck && (!prevParsed.check || prevParsed.check.phase !== 'run')) return {};
    var nextState = {
      name: typeof prevParsed.name === 'string' ? prevParsed.name : '',
      index: clampedIndex,
      startedAt: prevParsed.startedAt,
      startedLocal: prevParsed.startedLocal || '',
      finishedAt: null,
      savedFile: null,
      sent: null,
      sessionId: prevParsed.sessionId || ('preview-' + Date.now().toString(36)),
      items: info.items.map(function (it, i) {
        return { itemId: it.itemId, activity: it.activity, responses: [], attempts: i < clampedIndex ? 1 : 0, firstTry: false, correct: i < clampedIndex, done: i < clampedIndex, supports: {} };
      }),
    };
    if (prevParsed.tools && typeof prevParsed.tools === 'object') nextState.tools = prevParsed.tools;
    if (info.isCheck) {
      nextState.tries = prevParsed.tries && typeof prevParsed.tries === 'object' ? prevParsed.tries : { preview: 1 };
      nextState.check = Object.assign({}, prevParsed.check, { seen: Date.now(), pausedFrom: null, hiddenFrom: null });
    }
    var snapshot = {};
    snapshot[info.storageKey] = JSON.stringify(nextState);
    return snapshot;
  }

  // Host a live teacher preview session over BroadcastChannel for an open maker tab.
  // Options: { url, html, describe(lesson, manifest), onAction({ action, index, item }), Channel? }
  var CODENAME_ADJECTIVES = ['Alpine','Arctic','Bold','Brave','Bright','Calm','Clever','Cool','Cosmic','Daring','Eager','Epic','Fair','Fast','Fierce','Gentle','Grand','Happy','Heroic','Hyper','Jolly','Kind','Lively','Lucky','Magic','Mighty','Neon','Noble','Proud','Quick','Rapid','Royal','Silent','Smart','Solar','Sonic','Steady','Super','Swift','Tough','Turbo','Unique','Vivid','Wild','Wise','Zealous'];
  var CODENAME_ANIMALS = ['Badger','Bear','Beaver','Bison','Cat','Cobra','Cougar','Crane','Crow','Deer','Dingo','Dolphin','Dragon','Eagle','Elk','Falcon','Ferret','Fox','Gecko','Goat','Hawk','Heron','Horse','Husky','Ibex','Jaguar','Koala','Lemur','Leopard','Lion','Lizard','Lynx','Moose','Otter','Owl','Panda','Panther','Parrot','Penguin','Puma','Rabbit','Raven','Ray','Rhino','Seal','Shark','Sloth','Snake','Spider','Swan','Tiger','Turtle','Viper','Wolf'];

  function makeCodeNames(n) {
    var total = Math.max(1, Math.min(40, Math.floor(Number(n) || 1)));
    var out = [], seen = Object.create(null);
    var seed = Date.now() & 0xffff;
    var guard = 0;
    while (out.length < total && guard < total * 20) {
      guard++;
      var a = CODENAME_ADJECTIVES[(seed + guard * 7 + out.length * 13) % CODENAME_ADJECTIVES.length];
      var b = CODENAME_ANIMALS[(seed + guard * 11 + out.length * 17) % CODENAME_ANIMALS.length];
      var pair = a + ' ' + b;
      if (!seen[pair]) { seen[pair] = true; out.push(pair); }
    }
    return out;
  }

  function encodeHtmlBytes(html) {
    var text = String(html || '');
    if (typeof root.TextEncoder === 'function') return new root.TextEncoder().encode(text).buffer;
    var out = new Uint8Array(text.length);
    for (var i = 0; i < text.length; i++) out[i] = text.charCodeAt(i) & 255;
    return out.buffer;
  }

  function openPracticeNow(file) {
    var html = file && typeof file.html === 'string' ? file.html : '';
    var name = String((file && file.name) || 'practice-file.html').slice(0, 160);
    var bytes = file && file.bytes && typeof file.bytes.byteLength === 'number' ? file.bytes : (html ? encodeHtmlBytes(html) : null);
    if (!bytes) return Promise.reject(new Error('There is no file to open yet.'));
    return api.put({ name: name, bytes: bytes }).then(function () {
      if (root.location) root.location.href = 'packets-open.html' + HASH;
      return true;
    });
  }

  function syncPracticeNowButton(latestFile) {
    try {
      var doc = root.document;
      if (!doc || !latestFile || typeof latestFile.html !== 'string') return;
      var tryEl = doc.getElementById('try');
      if (!tryEl || !tryEl.parentNode) return;
      // Rename the existing preview link to "Preview for teachers" and place "Practice now" beside it.
      tryEl.textContent = '';
      tryEl.appendChild(doc.createTextNode('Preview for teachers '));
      var sr = doc.createElement('span');
      sr.className = 'sr-only';
      sr.textContent = '(opens in a new tab)';
      tryEl.appendChild(sr);
      tryEl.classList.add('btn-small');
      var pBtn = doc.getElementById('practice-now');
      if (!pBtn) {
        pBtn = doc.createElement('button');
        pBtn.type = 'button';
        pBtn.id = 'practice-now';
        pBtn.className = 'btn push';
        pBtn.textContent = 'Practice now';
        pBtn.setAttribute('aria-describedby', 'practice-now-hint');
        tryEl.classList.remove('push');
        tryEl.parentNode.insertBefore(pBtn, tryEl);
        var hint = doc.getElementById('practice-now-hint');
        if (!hint) {
          hint = doc.createElement('span');
          hint.id = 'practice-now-hint';
          hint.className = 'hint practice-now-hint';
          hint.textContent = 'Do it here in this browser. Nothing to download.';
          if (tryEl.parentNode.parentNode) {
            tryEl.parentNode.parentNode.insertBefore(hint, tryEl.parentNode.nextSibling);
          }
        }
        pBtn.addEventListener('click', function () {
          var cur = pBtn._alloPracticeFile;
          if (!cur || !cur.html) return;
          openPracticeNow(cur).catch(function () {
            if (root.location) root.location.href = 'packets-open.html';
          });
        });
      }
      pBtn._alloPracticeFile = { name: latestFile.name || 'practice-file.html', html: latestFile.html };
      pBtn.hidden = false;
    } catch (_) {}
  }

  function hostPreview(options) {
    var opts = options || {};
    var ChannelCtor = opts.Channel || root.BroadcastChannel;
    if (typeof ChannelCtor !== 'function' || !opts.url || typeof opts.html !== 'string') {
      return { update: function () {}, stop: function () {} };
    }
    var channel = null;
    try { channel = new ChannelCtor(PREVIEW_CHANNEL); } catch (_) { return { update: function () {}, stop: function () {} }; }
    if (typeof channel.unref === 'function') channel.unref();

    var MAX_KNOWN_IDS = 32;
    var MAX_LIVE_IDS = 12;
    var currentId = String(opts.url);
    var ids = [currentId];
    var liveIds = [];
    var info = lessonInfo(opts.html, opts.describe);
    var state = { index: 0, finished: false, parsed: null, said: '', busy: false, closed: false };

    function rememberId(id) {
      if (!id) return;
      var s = String(id);
      currentId = s;
      var at = ids.indexOf(s);
      if (at >= 0) ids.splice(at, 1);
      ids.push(s);
      if (ids.length > MAX_KNOWN_IDS) ids.splice(0, ids.length - MAX_KNOWN_IDS);
    }
    function markLive(id) {
      if (typeof id !== 'string' || !id) return;
      var at = liveIds.indexOf(id);
      if (at >= 0) liveIds.splice(at, 1);
      liveIds.push(id);
      if (liveIds.length > MAX_LIVE_IDS) liveIds.splice(0, liveIds.length - MAX_LIVE_IDS);
    }
    function knows(id) {
      return typeof id === 'string' && (liveIds.indexOf(id) >= 0 || id === currentId || ids.indexOf(id) >= 0);
    }
    function targetIds() {
      var list = liveIds.slice();
      if (currentId && list.indexOf(currentId) < 0) list.push(currentId);
      return list;
    }

    function navItem(item, i) {
      var raw = String(item.label || '');
      var dash = raw.indexOf(' \u2014 ');
      var label = item.sample
        ? (raw ? 'Sample: ' + raw : 'Sample')
        : (raw ? (i + 1) + '. ' + raw : 'Question ' + (i + 1));
      var quietLabel = (item.sample ? 'Sample' : 'Question ' + (i + 1))
        + (dash > 0 ? ': ' + raw.slice(0, dash) : '');
      return { index: i, label: label, quietLabel: quietLabel };
    }

    function makeBar() {
      var items = info.items;
      var total = items.length;
      var started = !!(state.parsed && (state.parsed.startedAt || (state.parsed.check && state.parsed.check.phase)));
      var navItems = items.map(navItem);
      if (!total) {
        return {
          hidden: false,
          where: 'No questions in this file yet.',
          buttons: [],
          said: state.said,
          busy: state.busy,
          nav: { index: 0, total: 0, canPrev: false, canNext: false, finished: false, started: false, items: [] },
        };
      }
      if (state.finished) {
        return {
          hidden: false,
          where: 'End of file. Press Start over to go through questions.',
          buttons: [],
          said: state.said,
          busy: state.busy,
          nav: { index: total, total: total, canPrev: total > 0, canNext: false, finished: true, started: true, items: navItems },
        };
      }
      var cur = Math.max(0, Math.min(isFinite(state.index) ? Math.floor(state.index) : 0, total - 1));
      var item = items[cur];
      var realCount = items.filter(function (x) { return !x.sample; }).length;
      var where = (item.sample ? 'Sample: ' : 'Question ' + (cur + 1) + ' of ' + total + ': ') + item.label;
      // Without the word ("Activity — word": in Word Sounds and vocabulary the word is the answer), for "Hide answers".
      // When describe is absent (dash < 0), only math prompts (where word is the problem, not the answer) stay shown.
      var dash = String(item.label).indexOf(' \u2014 ');
      var isMathPrompt = /^(?:math_|quantity_discrimination$|missing_number$)/.test(String(item.activity || ''));
      var quiet = (item.sample ? 'Sample' : 'Question ' + (cur + 1) + ' of ' + total)
        + (dash > 0 ? ': ' + String(item.label).slice(0, dash) : (dash < 0 && isMathPrompt && item.label) ? ': ' + item.label : '');
      var buttons = [];
      if (typeof opts.onAction === 'function') {
        buttons.push({ action: 'remove', label: 'Remove question', disabled: !!(item.sample || realCount <= 1) });
        if (!item.sample && item.canSwap) buttons.push({ action: 'swap', label: 'Change wrong answers', disabled: false });
        if (!item.sample && item.canTogglePicture) buttons.push({ action: 'picture', label: item.noPicture ? 'Include picture' : 'Leave out picture', disabled: false });
      }
      return {
        hidden: false,
        where: where,
        whereQuiet: quiet,
        buttons: buttons,
        said: state.said,
        busy: state.busy,
        nav: { index: cur, total: total, canPrev: started && cur > 0, canNext: total > 0, finished: false, started: started, items: navItems },
      };
    }

    function sendAll(payloadForId) {
      targetIds().forEach(function (id) {
        try { channel.postMessage(Object.assign({ id: id }, payloadForId)); } catch (_) {}
      });
    }

    channel.onmessage = function (event) {
      if (state.closed) return;
      var msg = event && event.data;
      if (!msg || typeof msg !== 'object' || !knows(msg.id)) return;
      if (msg.type === 'preview-hello') {
        markLive(msg.id);
        try { channel.postMessage({ type: 'preview-bar', id: msg.id, bar: makeBar() }); } catch (_) {}
        return;
      }
      if (msg.type === 'preview-store') {
        markLive(msg.id);
        if (typeof msg.key !== 'string' || (info.storageKey && msg.key !== info.storageKey)) return;
        if (msg.value == null) { state.index = 0; state.finished = false; state.parsed = null; }
        else {
          try {
            var parsed = safeJsonParse(String(msg.value));
            if (parsed && typeof parsed === 'object') {
              state.parsed = parsed;
              if (typeof parsed.index === 'number' && isFinite(parsed.index)) {
                state.index = Math.max(0, Math.min(Math.floor(parsed.index), Math.max(0, info.items.length - 1)));
              }
              state.finished = !!(parsed.finishedAt || (parsed.check && parsed.check.phase === 'done'));
            }
          } catch (_) {}
        }
        sendAll({ type: 'preview-bar', bar: makeBar() });
        return;
      }
      if (msg.type === 'preview-act') {
        markLive(msg.id);
        if (state.busy || typeof opts.onAction !== 'function' || state.finished || !info.items.length) return;
        var cur = Math.max(0, Math.min(isFinite(state.index) ? Math.floor(state.index) : 0, info.items.length - 1));
        var item = info.items[cur];
        if (!item) return;
        state.busy = true;
        state.said = '';
        sendAll({ type: 'preview-bar', bar: makeBar() });
        Promise.resolve().then(function () {
          return opts.onAction({ action: String(msg.action || ''), index: cur, item: item });
        }).then(function (res) {
          if (state.closed) return;
          state.busy = false;
          if (!res || typeof res.html !== 'string') {
            state.said = (res && res.said) || 'No change made.';
            sendAll({ type: 'preview-bar', bar: makeBar() });
            return;
          }
          if (res.url) rememberId(res.url);
          info = lessonInfo(res.html, opts.describe);
          var clamped = info.items.length ? Math.max(0, Math.min(cur, info.items.length - 1)) : 0;
          state.index = clamped;
          state.finished = false;
          state.said = String(res.said || '');
          var snapshot = buildResumeSnapshot(info, state.parsed, clamped);
          if (info.storageKey && snapshot[info.storageKey]) {
            try { state.parsed = safeJsonParse(snapshot[info.storageKey]); } catch (_) {}
          }
          sendAll({ type: 'preview-reload', html: res.html, snapshot: snapshot, bar: makeBar() });
        }, function (err) {
          if (state.closed) return;
          state.busy = false;
          state.said = String((err && err.message) || 'Could not update the file.');
          sendAll({ type: 'preview-bar', bar: makeBar() });
        });
      }
    };

    if (typeof opts.html === 'string') {
      syncPracticeNowButton({ name: opts.name || 'practice-file.html', html: opts.html });
    }
    return {
      update: function (next) {
        if (state.closed || !next) return;
        if (next.url) rememberId(next.url);
        if (typeof next.html === 'string') {
          info = lessonInfo(next.html, opts.describe);
          state.index = info.items.length ? Math.max(0, Math.min(isFinite(state.index) ? Math.floor(state.index) : 0, info.items.length - 1)) : 0;
          syncPracticeNowButton({ name: next.name || opts.name || 'practice-file.html', html: next.html });
        }
        if (next.said != null) state.said = String(next.said);
        sendAll({ type: 'preview-bar', bar: makeBar() });
      },
      stop: function () {
        if (state.closed) return;
        state.closed = true;
        sendAll({ type: 'preview-stop' });
        try { channel.close(); } catch (_) {}
      },
    };
  }

  var OWNER_PAGES = {
    words: { href: 'packets-make.html', name: 'Make phonics and sound practice', hash: HASH },
    sound_check: { href: 'packets-sound-check.html', name: 'Sound Skills Check', hash: HASH },
    word_reading_cat: { href: 'packets-cat.html', name: 'Word Reading Check', hash: HASH },
    vocab: { href: 'packets-vocab.html', name: 'Make vocabulary practice', hash: HASH },
    symbol: { href: 'packets-symbol-runner.html', name: 'Make quick-naming practice', hash: HASH },
    math: { href: 'packets-math-practice.html', name: 'Make math fact practice', hash: HASH },
    check: { href: 'packets-check.html', name: 'Make a math check', hash: HASH },
    read: { href: 'packets-read-along.html', name: 'Make a read-along', hash: HASH },
    choice: { href: 'packets-choice.html', name: 'Choice, Sort & Write', hash: HASH },
    maze: { href: 'packets-maze.html', name: 'CBM-Maze Reading', hash: HASH },
    comprehension: { href: 'packets-comprehension.html', name: 'Grades 6–12 Comprehension', hash: HASH },
    grammar: { href: 'packets-grammar.html', name: 'Grades 6–12 Grammar & Sentences', hash: HASH },
    morphology: { href: 'packets-morphology.html', name: 'Grades 6–12 Word Study & Morphology', hash: HASH },
    hs_placement: { href: 'packets-packs.html', name: 'Starter Pack Library (6–12 Placement)', hash: '' },
    manipulatives: { href: 'packets-manipulatives.html', name: 'Visual Math Manipulatives', hash: HASH },
    stem: { href: 'packets-stem-lab.html', name: 'STEM Labs', hash: HASH },
    life: { href: 'packets-life-skills.html', name: 'Life Skills & Transition', hash: HASH },
    aac: { href: 'packets-aac.html', name: 'AAC Boards', hash: HASH },
    sel: { href: 'packets-sel.html', name: 'Focus & Calm-Down Tools', hash: HASH },
    playlist: { href: 'packets-playlist.html', name: 'Unit Playlists', hash: HASH },
    compile: { href: 'packets-compile.html', name: 'Compile Activity', hash: HASH },
    results: { href: 'packets-results.html', name: 'Add up results', hash: RESULTS_HASH },
  };

  function ownerPage(input, verifyCore) {
    var parts = input;
    var isPartsObj = !!(parts && typeof parts === 'object' && !Array.isArray(parts) && (typeof parts.ok === 'boolean' || typeof parts.kind === 'string'));
    if (!isPartsObj) {
      var vc = verifyCore || (root && root.AlloPacketVerify);
      if (!vc || typeof vc.readParts !== 'function') return null;
      parts = vc.readParts(input);
    }
    if (!parts || typeof parts !== 'object') return null;
    if (parts.kind === 'results') {
      return { kind: 'results', href: OWNER_PAGES.results.href, name: OWNER_PAGES.results.name, hash: OWNER_PAGES.results.hash };
    }
    if (!parts.ok || !parts.lesson || typeof parts.lesson !== 'object') return null;
    var lesson = parts.lesson;
    var m = (parts.manifest && typeof parts.manifest === 'object' && !Array.isArray(parts.manifest)) ? parts.manifest : {};
    var blocks = Array.isArray(lesson.blocks) ? lesson.blocks.filter(function (b) { return b && typeof b.activity === 'string' && Array.isArray(b.items); }) : [];
    var checkMeasure = m.check && typeof m.check === 'object' ? String(m.check.measure || '') : '';
    var builderName = m.builder && typeof m.builder === 'object' ? String(m.builder.name || '') : '';
    var every = function (re) { return blocks.length > 0 && blocks.every(function (b) { return re.test(b.activity); }); };
    var some = function (re) { return blocks.some(function (b) { return re.test(b.activity); }); };
    if ((lesson.soundCheck && typeof lesson.soundCheck === 'object') || checkMeasure === 'sound_skills_check' || /sound_check/i.test(builderName) || every(/^sound_(?:skills_)?check$/)) {
      return { kind: 'sound_check', href: OWNER_PAGES.sound_check.href, name: OWNER_PAGES.sound_check.name, hash: OWNER_PAGES.sound_check.hash };
    }
    if ((lesson.cat && typeof lesson.cat === 'object') || checkMeasure === 'word_reading_cat' || /word_reading_cat|cat_builder/i.test(builderName) || every(/^word_reading_cat$/)) {
      return { kind: 'word_reading_cat', href: OWNER_PAGES.word_reading_cat.href, name: OWNER_PAGES.word_reading_cat.name, hash: OWNER_PAGES.word_reading_cat.hash };
    }
    if (!blocks.length) return null;
    var check = !!(m.check || lesson.mode === 'probe');
    var isPlaylist = some(/^playlist_roadmap$/) || !!(m.builder && typeof m.builder === 'object' && /playlist/i.test(String(m.builder.name || '')));
    var isCompiled = !!(m.compiled && typeof m.compiled === 'object' && m.compiled.sourceKind) || some(/^(?:compiled_quiz|compiled_cloze|branching_adventure|anchor_study)$/);
    var kind = isPlaylist ? 'playlist'
      : isCompiled ? 'compile'
      : every(/^vocab_/) ? 'vocab'
      : every(/^symbol_runner$/) ? 'symbol'
      : every(/^read_along$/) ? 'read'
      : every(/^maze_reading$/) ? 'maze'
      : every(/^comp_/) ? 'comprehension'
      : every(/^gram_/) ? 'grammar'
      : every(/^morph_/) ? 'morphology'
      : every(/^hs_placement_/) ? 'hs_placement'
      : every(/^(?:choice_board|concept_sort|sequence_order|tiered_writing)$/) ? 'choice'
      : every(/^manip_/) ? 'manipulatives'
      : every(/^stem_/) ? 'stem'
      : every(/^life_/) ? 'life'
      : every(/^aac_board$/) ? 'aac'
      : every(/^sel_/) ? 'sel'
      : check ? 'check'
      : every(/^math_/) ? 'math'
      : 'words';
    var entry = OWNER_PAGES[kind];
    return entry ? { kind: kind, href: entry.href, name: entry.name, hash: entry.hash } : null;
  }

  var QR_PUB_STORE_KEY = 'alloflow-packets-qr-pubkey:v1';

  function cleanQrText(raw) {
    return String(raw == null ? '' : raw).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120);
  }

  function validateQrPublicKey(raw, qrCrypto) {
    var trimmed = cleanQrText(raw);
    if (!trimmed) return { ok: false, reason: 'empty', key: '' };
    if (/^AFSK1[.:]/i.test(trimmed)) return { ok: false, reason: 'secret', key: '' };
    var cryptoMod = qrCrypto || (root && root.AlloPacketQrCrypto) || null;
    if (cryptoMod && typeof cryptoMod.parsePublicKey === 'function') {
      try {
        var parsed = cryptoMod.parsePublicKey(trimmed);
        if (parsed) return { ok: true, reason: '', key: trimmed };
      } catch (_) {}
      return { ok: false, reason: 'invalid', key: '' };
    }
    if (/^AFPK1\.[A-Za-z0-9_-]{40,64}$/.test(trimmed) || /^AFPK2\.[A-Za-z0-9_-]{20,30}\.[A-Za-z0-9_-]{40,64}$/.test(trimmed)) return { ok: true, reason: '', key: trimmed };
    return { ok: false, reason: 'invalid', key: '' };
  }

  function getSavedQrPublicKey(qrCrypto) {
    try {
      var stored = root && root.localStorage ? root.localStorage.getItem(QR_PUB_STORE_KEY) : '';
      var check = validateQrPublicKey(stored, qrCrypto);
      return check.ok ? check.key : '';
    } catch (_) {
      return '';
    }
  }

  function saveQrPublicKey(raw, qrCrypto) {
    var check = validateQrPublicKey(raw, qrCrypto);
    if (!check.ok) return check;
    try {
      if (root && root.localStorage) root.localStorage.setItem(QR_PUB_STORE_KEY, check.key);
      return { ok: true, reason: '', key: check.key };
    } catch (_) {
      return { ok: false, reason: 'storage', key: '' };
    }
  }

  function clearSavedQrPublicKey() {
    try {
      if (root && root.localStorage) root.localStorage.removeItem(QR_PUB_STORE_KEY);
      return true;
    } catch (_) {
      return false;
    }
  }

  // Browser-local Teacher Class Key (IndexedDB only, never sent anywhere): a key made or loaded in step 1 of Collect by
  // sealed QR is kept here, both parts, so that page can unlock older (AFPK1) codes without the .json file.
  // 2026-11-29: the makers' "Show QR code at end" switch no longer uses it; it makes a lock-only key from the teacher's
  // QR password instead, and nothing that opens those codes is stored.
  var qrCryptoLoadPromise = null;
  function ensureQrCryptoScript(doc) {
    if (root && root.AlloPacketQrCrypto && typeof root.AlloPacketQrCrypto.generateKeyPair === 'function') {
      return Promise.resolve(root.AlloPacketQrCrypto);
    }
    var d = doc || (root && root.document);
    if (!d || !d.head) return Promise.reject(new Error('Encrypted QR module is not loaded on this page.'));
    if (qrCryptoLoadPromise) return qrCryptoLoadPromise;
    qrCryptoLoadPromise = new Promise(function (resolve, reject) {
      var settled = false;
      var timer = null;
      var clearTimer = function () { if (timer != null) { try { (root.clearTimeout || clearTimeout)(timer); } catch (_) {} timer = null; } };
      var finish = function () {
        if (settled) return;
        settled = true;
        clearTimer();
        if (root && root.AlloPacketQrCrypto && typeof root.AlloPacketQrCrypto.generateKeyPair === 'function') {
          resolve(root.AlloPacketQrCrypto);
        } else {
          qrCryptoLoadPromise = null;
          reject(new Error('Could not load the encrypted QR module.'));
        }
      };
      var failLoad = function (node, msg) {
        if (settled) return;
        settled = true;
        clearTimer();
        qrCryptoLoadPromise = null;
        if (node && node.parentNode && node.getAttribute('data-qr-crypto-dynamic') === '1') {
          try { node.parentNode.removeChild(node); } catch (_) {}
        }
        reject(new Error(msg || 'Could not load packets_qr_crypto.js.'));
      };
      var existing = d.querySelector('script[src$="packets_qr_crypto.js"]');
      if (existing) {
        if (root && root.AlloPacketQrCrypto) { finish(); return; }
        if (existing.getAttribute('data-qr-crypto-failed') === '1' && existing.parentNode) {
          try { existing.parentNode.removeChild(existing); } catch (_) {}
          existing = null;
        }
      }
      if (existing) {
        timer = (root.setTimeout || setTimeout)(function () { failLoad(existing, 'Timed out loading packets_qr_crypto.js.'); }, 15000);
        existing.addEventListener('load', finish, { once: true });
        existing.addEventListener('error', function () {
          try { existing.setAttribute('data-qr-crypto-failed', '1'); } catch (_) {}
          failLoad(existing, 'Could not load packets_qr_crypto.js.');
        }, { once: true });
        return;
      }
      var s = d.createElement('script');
      s.src = 'packets_qr_crypto.js';
      s.async = false;
      s.setAttribute('data-qr-crypto-dynamic', '1');
      timer = (root.setTimeout || setTimeout)(function () { failLoad(s, 'Timed out loading packets_qr_crypto.js.'); }, 15000);
      s.addEventListener('load', finish, { once: true });
      s.addEventListener('error', function () { failLoad(s, 'Could not load packets_qr_crypto.js.'); }, { once: true });
      d.head.appendChild(s);
    });
    return qrCryptoLoadPromise;
  }

  function sanitizeAutoKey(raw, qrCrypto) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    var cryptoMod = qrCrypto || (root && root.AlloPacketQrCrypto) || null;
    if (cryptoMod && typeof cryptoMod.parseSecretKey === 'function') {
      var parsed = cryptoMod.parseSecretKey(raw.secretKey || raw);
      if (!parsed) return null;
      return {
        kind: 'alloflow-packet-qr-key',
        version: 1,
        label: typeof raw.label === 'string' ? raw.label.trim().slice(0, 80) : 'This browser',
        createdAt: typeof raw.createdAt === 'string' && raw.createdAt ? raw.createdAt : new Date().toISOString(),
        fingerprint: parsed.fingerprint,
        publicKey: parsed.publicKey,
        secretKey: parsed.secretKey,
      };
    }
    var pk = typeof raw.publicKey === 'string' ? raw.publicKey.trim() : '';
    var sk = typeof raw.secretKey === 'string' ? raw.secretKey.trim() : '';
    var fp = typeof raw.fingerprint === 'string' ? raw.fingerprint.trim().toLowerCase() : '';
    if (!/^AFPK1\.[A-Za-z0-9_-]{40,64}$/.test(pk) || !/^AFSK1\.[A-Za-z0-9_-]{40,64}$/.test(sk) || !/^[0-9a-f]{8}$/.test(fp)) return null;
    return {
      kind: 'alloflow-packet-qr-key',
      version: 1,
      label: typeof raw.label === 'string' ? raw.label.trim().slice(0, 80) : 'This browser',
      createdAt: typeof raw.createdAt === 'string' && raw.createdAt ? raw.createdAt : new Date().toISOString(),
      fingerprint: fp,
      publicKey: pk,
      secretKey: sk,
    };
  }

  function getAutoQrKey(qrCrypto) {
    return run('readonly', function (store) {
      return store.get(TEACHER_QR_KEY_ID);
    }).then(function (row) {
      if (!row || typeof row !== 'object') return null;
      return sanitizeAutoKey(row.key || row, qrCrypto);
    }, function () {
      return null;
    });
  }

  function saveAutoQrKey(keyObj, qrCrypto) {
    var clean = sanitizeAutoKey(keyObj, qrCrypto);
    if (!clean) return Promise.reject(new Error('Invalid class key.'));
    return run('readwrite', function (store) {
      var req = store.put({ id: TEACHER_QR_KEY_ID, key: clean, at: Date.now() });
      if (req) req.onerror = prevent;
      return null;
    }).then(function () { return clean; });
  }

  function clearAutoQrKey() {
    return run('readwrite', function (store) {
      var req = store.delete(TEACHER_QR_KEY_ID);
      if (req) req.onerror = prevent;
      return null;
    }).then(function () { return true; }, function () { return false; });
  }

  function ensureAutoQrKey(qrCrypto, label) {
    var cryptoMod = qrCrypto || (root && root.AlloPacketQrCrypto) || null;
    return getAutoQrKey(cryptoMod).then(function (existing) {
      if (existing) return existing;
      if (!cryptoMod || typeof cryptoMod.generateKeyPair !== 'function') {
        return Promise.reject(new Error('Encrypted QR module is unavailable in this browser.'));
      }
      var fresh = cryptoMod.generateKeyPair(label || 'This browser');
      return saveAutoQrKey(fresh, cryptoMod).then(function (saved) { return saved; }, function () { return fresh; });
    });
  }

  function mountQrKeyHelper(inputEl, options) {
    if (!inputEl || !inputEl.parentNode || !inputEl.ownerDocument) return null;
    if (inputEl._alloQrHelper && inputEl.parentNode.querySelector('[data-qr-key-bar="1"]')) {
      inputEl._alloQrHelper.sync();
      return inputEl._alloQrHelper;
    }
    var doc = inputEl.ownerDocument;
    var o = options || {};
    var existing = inputEl.parentNode.querySelector('[data-qr-key-bar="1"]');
    if (existing) existing.remove();

    // 2026-11-29: the checkbox that used to sit above this box ("Show a QR code at the end for teacher scanning")
    // is gone. The "Show QR code at end" switch in the last step (mountStep3AutoQrToggle, linked to this box) is
    // the one control for that. This box stays as the place to paste a key made on another computer.
    var bar = doc.createElement('div');
    bar.className = 'row qr-key-bar';
    bar.setAttribute('data-qr-key-bar', '1');

    var lbl = doc.createElement('label');
    lbl.className = 'qr-check-opt';
    var cb = doc.createElement('input');
    cb.type = 'checkbox';
    cb.setAttribute('data-qr-remember', '1');
    lbl.appendChild(cb);
    lbl.appendChild(doc.createTextNode(' Remember class public key on this device'));

    var useBtn = doc.createElement('button');
    useBtn.type = 'button';
    useBtn.className = 'btn btn-text btn-small';
    useBtn.setAttribute('data-qr-use', '1');
    useBtn.textContent = 'Use saved class key';
    useBtn.hidden = true;

    var forgetBtn = doc.createElement('button');
    forgetBtn.type = 'button';
    forgetBtn.className = 'btn btn-text btn-small';
    forgetBtn.setAttribute('data-qr-forget', '1');
    forgetBtn.textContent = 'Forget saved key';
    forgetBtn.hidden = true;

    var said = doc.createElement('span');
    said.className = 'hint qr-key-said';
    said.setAttribute('role', 'status');
    said.setAttribute('data-qr-said', '1');

    bar.appendChild(lbl);
    bar.appendChild(useBtn);
    bar.appendChild(forgetBtn);
    bar.appendChild(said);
    inputEl.parentNode.insertBefore(bar, inputEl.nextSibling);

    function sync(msg) {
      var saved = getSavedQrPublicKey(o.qrCrypto);
      var current = cleanQrText(inputEl.value);
      cb.checked = !!(saved && current && saved === current);
      useBtn.hidden = !(saved && current !== saved);
      forgetBtn.hidden = !saved;
      if (msg != null) said.textContent = msg;
    }

    cb.addEventListener('change', function () {
      if (cb.checked) {
        var res = saveQrPublicKey(inputEl.value, o.qrCrypto);
        if (!res.ok) {
          cb.checked = false;
          if (res.reason === 'secret') sync('Only a public key (AFPK1. or AFPK2.) can be saved here, never a private key.');
          else sync('Paste a valid class public key (AFPK1. or AFPK2.) first.');
          return;
        }
        sync('Class public key saved on this device. Only the lock-only public key is saved here.');
      } else {
        clearSavedQrPublicKey();
        sync('Saved class key removed from this device.');
      }
    });

    useBtn.addEventListener('click', function () {
      var saved = getSavedQrPublicKey(o.qrCrypto);
      if (!saved) { sync(''); return; }
      inputEl.value = saved;
      try {
        var WinEv = (doc.defaultView && doc.defaultView.Event) || Event;
        inputEl.dispatchEvent(new WinEv('input', { bubbles: true }));
      } catch (_) {}
      sync('Filled saved class public key.');
    });

    forgetBtn.addEventListener('click', function () {
      clearSavedQrPublicKey();
      sync('Saved class key removed from this device.');
    });

    inputEl.addEventListener('input', function () {
      var val = cleanQrText(inputEl.value);
      if (/^AFSK1[.:]/i.test(val)) {
        sync('Only a public key (AFPK1. or AFPK2.) belongs here, never a private key.');
        return;
      }
      if (cb.checked && val) {
        var res = saveQrPublicKey(val, o.qrCrypto);
        if (res.ok) { sync('Updated saved class public key.'); return; }
      }
      sync('');
    });

    sync('');
    var ctrl = { node: bar, sync: sync };
    inputEl._alloQrHelper = ctrl;
    return ctrl;
  }

  // 2026-11-29: the QR password box that the "Show QR code at end" switch shows. The teacher types a password; a
  // lock-only key is made from it (packets_qr_crypto.js keyFromPassword) and only that public key goes into the student
  // file. The password and the private key stay in this page's memory and are never stored, so nothing in browser
  // storage opens results, and a cleared browser loses nothing: the same password opens the QR codes on any device.
  var qrPwSeq = 0;
  var qrPwMemo = { norm: '', key: null };
  var QR_PW_HINT = 'You will type this password again when you scan the QR codes, on any computer or iPad. Capital letters do not matter. It is never saved in the student file or in this browser, and it cannot be recovered, so keep it somewhere safe.';
  // holdState (from the switch): what blocks a Save right now ('pending', 'empty', 'short', 'error'), or '' when none.
  function makeQrPasswordBox(doc, o, onKey, holdState) {
    var id = 'qr-pw-' + (++qrPwSeq);
    var box = doc.createElement('div');
    box.className = 'qr-pw-box';
    box.setAttribute('data-qr-password-box', '1');
    box.hidden = true;
    var lbl = doc.createElement('label');
    lbl.setAttribute('for', id);
    lbl.textContent = 'QR password';
    var row = doc.createElement('div');
    row.className = 'row';
    var input = doc.createElement('input');
    input.type = 'password';
    input.id = id;
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('autocapitalize', 'off');
    input.setAttribute('spellcheck', 'false');
    input.setAttribute('maxlength', '200');
    input.setAttribute('data-qr-password', '1');
    var hintId = id + '-hint';
    input.setAttribute('aria-describedby', hintId);
    var showBtn = doc.createElement('button');
    showBtn.type = 'button';
    showBtn.className = 'btn btn-text btn-small';
    showBtn.setAttribute('aria-pressed', 'false');
    showBtn.setAttribute('data-qr-password-show', '1');
    showBtn.textContent = 'Show';
    showBtn.addEventListener('click', function () {
      var showing = input.type === 'text';
      input.type = showing ? 'password' : 'text';
      showBtn.setAttribute('aria-pressed', showing ? 'false' : 'true');
      showBtn.textContent = showing ? 'Show' : 'Hide';
    });
    row.appendChild(input);
    row.appendChild(showBtn);
    var hint = doc.createElement('p');
    hint.className = 'hint';
    hint.id = hintId;
    hint.textContent = QR_PW_HINT;
    var meter = doc.createElement('p');
    meter.className = 'hint';
    meter.setAttribute('role', 'status');
    meter.setAttribute('data-qr-password-meter', '1');
    box.appendChild(lbl);
    box.appendChild(row);
    box.appendChild(hint);
    box.appendChild(meter);
    var gen = 0, timer = 0;
    var win = doc.defaultView || root;
    // A Save pressed while the switch is on but no QR lock is ready would hand out a file with no QR code: hold that
    // click and say so beside the button (the switch sits at the bottom of the step, out of view of Save).
    // 2026-11-30: also when no password (or a short one) was typed, not only while the key is being made.
    var pending = false;
    var heldNote = null;
    var HELD_SAID = {
      pending: 'Wait a moment: the QR lock is still being set up. Then press Save again.',
      empty: 'Show QR code at end is on, but no QR password is typed yet, so this file would have no QR code. Type a QR password (8 or more characters) in the box under the switch, or turn the switch off.',
      short: 'The QR password is too short, so this file would have no QR code. Use at least 8 characters, or turn Show QR code at end off.',
      error: 'The QR lock could not be set up in this browser, so this file would have no QR code. Reload the page and try again, or turn Show QR code at end off.',
    };
    function clearHeld() {
      if (heldNote && heldNote.parentNode) heldNote.parentNode.removeChild(heldNote);
      heldNote = null;
      input.removeAttribute('aria-invalid');
    }
    function report(kp, st) { pending = st === 'pending'; if (st === 'ready') clearHeld(); onKey(kp, st); }
    doc.addEventListener('click', function (e) {
      if (box.hidden) return;
      var why = typeof holdState === 'function' ? holdState() : (pending ? 'pending' : '');
      if (!why) return;
      var t = e.target && e.target.closest ? e.target.closest('#save, #batch-make, #download-bundle, #sr-save-html, #sr-batch-make, #sc-save-offline, #sc-batch-zip, #cat-save-offline, #cat-batch-zip') : null;
      if (!t) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      var said = HELD_SAID[why] || HELD_SAID.empty;
      meter.textContent = said;
      clearHeld();
      var row = t.parentNode;
      if (row && row.parentNode) {
        heldNote = doc.createElement('p');
        heldNote.className = 'hint';
        heldNote.setAttribute('role', 'alert');
        heldNote.setAttribute('data-qr-save-held', '1');
        heldNote.textContent = said;
        row.parentNode.insertBefore(heldNote, row.nextSibling);
      }
      if (why !== 'pending') {
        input.setAttribute('aria-invalid', 'true');
        scrollIntoViewRespectingMotion(input, { block: 'center' }, doc.defaultView || root);
        try { input.focus(); } catch (_) {}
      }
    }, true);
    // The value the last key step was started for. A blur fires 'change' for a value that is already done (or still
    // being made): running the step again would drop the key for a moment, so the page made the file again and the
    // Save under the pointer vanished before the click landed.
    var settledRaw = null;
    function settle() {
      var my = ++gen;
      var raw = input.value;
      settledRaw = raw;
      var loadCrypto = o.qrCrypto && typeof o.qrCrypto.keyFromPassword === 'function' ? Promise.resolve(o.qrCrypto) : ensureQrCryptoScript(doc);
      loadCrypto.then(function (cryptoMod) {
        if (my !== gen) return null;
        if (!cryptoMod || typeof cryptoMod.keyFromPassword !== 'function') throw new Error('old module');
        var check = cryptoMod.checkPassword(raw);
        if (!check.ok) {
          meter.textContent = raw ? 'Use at least ' + cryptoMod.PASSWORD_MIN + ' characters. Three or four words is best.' : '';
          report(null, raw ? 'short' : 'empty');
          return null;
        }
        meter.textContent = check.strong ? 'Good password. Setting up the QR lock...' : 'This works, but a longer one is safer: three or four words, like “purple tiger reads maps”. Setting up the QR lock...';
        var norm = cryptoMod.normalizePassword(raw);
        var keyP = qrPwMemo.norm === norm && qrPwMemo.key ? Promise.resolve(qrPwMemo.key) : cryptoMod.keyFromPassword(raw);
        report(null, 'pending');
        return keyP.then(function (kp) {
          if (my !== gen) return;
          qrPwMemo = { norm: norm, key: kp };
          meter.textContent = (check.strong ? 'Good password.' : 'This works, but a longer one is safer: three or four words, like “purple tiger reads maps”.') + ' QR lock ready (Key ID ' + kp.fingerprint + ').';
          report(kp, 'ready');
        });
      }).then(null, function () {
        if (my !== gen) return;
        settledRaw = null;
        meter.textContent = 'Could not set up the QR lock in this browser. Reload the page and try again, or hand out the file without a QR code.';
        report(null, 'error');
      });
    }
    input.addEventListener('input', function () {
      gen++;
      settledRaw = null;
      report(null, 'pending');
      if (timer) win.clearTimeout(timer);
      timer = win.setTimeout(function () { timer = 0; settle(); }, 250);
    });
    input.addEventListener('change', function () {
      if (!timer && settledRaw !== null && input.value === settledRaw) return;
      if (timer) win.clearTimeout(timer);
      timer = 0;
      settle();
    });
    return {
      node: box,
      input: input,
      show: function (on) { box.hidden = !on; if (!on) clearHeld(); },
      clear: function () {
        gen++;
        if (timer) win.clearTimeout(timer);
        timer = 0;
        settledRaw = null;
        clearHeld();
        input.value = '';
        meter.textContent = '';
        input.type = 'password';
        showBtn.textContent = 'Show';
        showBtn.setAttribute('aria-pressed', 'false');
      },
      settle: settle,
    };
  }

  // The "Show QR code at end" switch in the last step of every maker: the six core makers (Word Sounds, Math Check,
  // Vocabulary, Read-Along, Symbol Runner, Math Fact Practice), the two adaptive checks, and the nine newer makers. It
  // stays an accessible button[role="switch"] so static checkbox inventories and proof-bar script counts do not change.
  // 2026-11-29: turned on, it shows a QR password box; the file gets a lock-only key made from that password
  // (AFPK2). It no longer makes a key that lives in this browser. With the switch on and no usable password yet, files
  // are made with no QR code and the status line says so.
  // options.input (the nine newer makers: Choice, Maze, Manipulatives, STEM Lab, Life Skills, SEL, AAC, Playlist,
  // Compile): that maker's own "Sealed QR public key" box. One rule: the box is what goes into the file. The switch
  // fills the box with the password key and empties it when turned off, and it reads its own state from the box, so a
  // key the teacher pasted (or a key in a reopened file or saved choices) shows the switch as on and is the key used,
  // until the teacher types a new QR password.
  var AUTO_QR_OFF_SAID = 'Turn this on so the student sees a QR code at the end. You pick a QR password; scan the codes on Collect by sealed QR and type the same password, on any device.';
  var AUTO_QR_READY_SAID = 'QR code on. Files you make now show a QR code at the end, locked with this password.';
  var AUTO_QR_WAIT_SAID = 'Type a QR password, or files made now will have no QR code.';
  var AUTO_QR_PENDING_SAID = 'Setting up the QR lock...';
  function mountStep3AutoQrToggle(anchorEl, options) {
    if (!anchorEl || !anchorEl.parentNode || !anchorEl.ownerDocument) return null;
    if (anchorEl._alloAutoQrToggle) return anchorEl._alloAutoQrToggle;
    var doc = anchorEl.ownerDocument;
    var o = options || {};
    var linked = o.input && o.input.ownerDocument === doc ? o.input : null;
    var on = false;
    var activePubKey = '';
    var activeFp = '';
    var keyState = 'empty';
    // pwKey: the key made from the password box (this page's memory only). source: where activePubKey came from,
    // 'password' or 'box' (a key that was already in the maker's box).
    var pwKey = null;
    var source = '';
    var notifiedPubKey = '';
    var filling = false;

    var box = doc.createElement('div');
    box.className = linked ? 'block auto-qr-box no-print' : 'block auto-qr-box';
    box.setAttribute('data-auto-qr-box', '1');

    var row = doc.createElement('div');
    row.className = 'row';

    var btn = doc.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-small';
    btn.setAttribute('role', 'switch');
    btn.setAttribute('aria-checked', 'false');
    btn.setAttribute('data-auto-qr-toggle', '1');
    btn.textContent = 'Show QR code at end: Off';

    var scanLink = doc.createElement('a');
    scanLink.href = 'packets-qr.html#scan';
    scanLink.className = 'btn btn-text btn-small';
    scanLink.textContent = 'Open QR scanner';
    scanLink.hidden = true;

    var status = doc.createElement('p');
    status.className = 'hint';
    status.setAttribute('role', 'status');
    status.setAttribute('data-auto-qr-status', '1');
    status.textContent = AUTO_QR_OFF_SAID;

    function fillLinked(val) {
      if (!linked || linked.value === val) return;
      filling = true;
      linked.value = val;
      try {
        var WinEv = (doc.defaultView && doc.defaultView.Event) || Event;
        linked.dispatchEvent(new WinEv('input', { bubbles: true }));
      } catch (_) {}
      filling = false;
    }
    function fingerprintOf(key) {
      var cryptoMod = o.qrCrypto || (root && root.AlloPacketQrCrypto) || null;
      try {
        var parsed = cryptoMod && typeof cryptoMod.parsePublicKey === 'function' ? cryptoMod.parsePublicKey(key) : null;
        return parsed && parsed.fingerprint ? String(parsed.fingerprint) : '';
      } catch (_) { return ''; }
    }
    function use(key, fp, from) {
      activePubKey = key || '';
      activeFp = key ? (fp || fingerprintOf(key)) : '';
      source = key ? from : (from === 'password' ? 'password' : '');
      fillLinked(activePubKey);
    }
    // Tell the page only when the key itself changes, not at every keystroke.
    function notify() {
      if (activePubKey === notifiedPubKey) return;
      notifiedPubKey = activePubKey;
      if (typeof o.onChange === 'function') o.onChange({ on: !!activePubKey, publicKey: activePubKey, fingerprint: activeFp });
    }
    // What the status line says about a key that was already in the maker's box.
    function boxKeySaid() {
      var isPw = /^AFPK2\./.test(activePubKey);
      return isPw
        ? 'QR code on (Key ID ' + activeFp + '), locked with the QR password picked when this key was made. To use a new password, type it below.'
        : 'Locked QR on' + (activeFp ? ' (Key ID ' + activeFp + ')' : '') + ', with the teacher key in the Sealed QR box. Open its codes on Collect by sealed QR with that key file (step 1). To use a QR password instead, type it below.';
    }

    var pw = makeQrPasswordBox(doc, o, function (kp, state) {
      keyState = state;
      pwKey = kp || null;
      if (!on) return;
      if (kp) {
        use(kp.publicKey, kp.fingerprint, 'password');
        syncUi(AUTO_QR_READY_SAID);
      } else {
        // A password is being typed, is too short, or was deleted: no password key is ready, so files made now have no
        // QR code. (A key that was in the box is dropped once the teacher starts typing a new password.)
        use('', '', 'password');
        syncUi(state === 'pending' ? AUTO_QR_PENDING_SAID : state === 'error' ? 'Could not set up the QR lock in this browser, so files made now will have no QR code.' : AUTO_QR_WAIT_SAID);
      }
      notify();
    }, function () { return on && !activePubKey ? (keyState === 'ready' ? 'pending' : keyState || 'empty') : ''; });

    row.appendChild(btn);
    row.appendChild(scanLink);
    box.appendChild(row);
    box.appendChild(pw.node);
    box.appendChild(status);
    anchorEl.parentNode.insertBefore(box, anchorEl);

    function syncUi(msg) {
      btn.setAttribute('aria-checked', on ? 'true' : 'false');
      btn.className = on ? 'btn btn-primary btn-small' : 'btn btn-small';
      btn.textContent = on ? 'Show QR code at end: On' : 'Show QR code at end: Off';
      scanLink.hidden = !(on && activePubKey);
      pw.show(on);
      if (msg != null) status.textContent = msg;
    }

    function switchOff(msg) {
      on = false;
      pwKey = null;
      keyState = 'empty';
      pw.clear();
      use('', '', '');
      syncUi(msg);
    }

    // The box changed (typed, pasted, filled, emptied or set by the page): take the switch state from it.
    function readLinked() {
      if (filling) return;
      var check = validateQrPublicKey(linked.value, o.qrCrypto);
      var nextKey = check.ok ? check.key : '';
      if (nextKey) {
        if (on && nextKey === activePubKey) return;
        on = true;
        activePubKey = nextKey;
        activeFp = fingerprintOf(nextKey);
        source = pwKey && pwKey.publicKey === nextKey ? 'password' : 'box';
        notifiedPubKey = nextKey;
        syncUi(source === 'password' ? AUTO_QR_READY_SAID : boxKeySaid());
        return;
      }
      // On and waiting for a password: an empty box is expected.
      if (!on || !activePubKey) return;
      // The key was taken out of the box (by the teacher, or the page forgot saved choices): the switch goes off.
      notifiedPubKey = '';
      switchOff(AUTO_QR_OFF_SAID);
    }
    if (linked) {
      linked.addEventListener('input', readLinked);
      readLinked();
    }

    btn.addEventListener('click', function () {
      if (on) {
        switchOff('Student QR code turned off for this file.');
        notifiedPubKey = '';
        if (typeof o.onChange === 'function') o.onChange({ on: false, publicKey: '', fingerprint: '' });
        return;
      }
      on = true;
      keyState = 'empty';
      syncUi(AUTO_QR_WAIT_SAID);
      try { pw.input.focus(); } catch (_) {}
    });

    function wrapLoader(baseLoader) {
      if (!on || !activePubKey || !baseLoader || typeof baseLoader.buildHtml !== 'function') return baseLoader;
      return Object.assign({}, baseLoader, {
        buildHtml: function (lessonArg, optsArg) {
          var merged = Object.assign({}, optsArg || {});
          if (!merged.qrPublicKey) merged.qrPublicKey = activePubKey;
          if (!merged.qrCrypto && root && root.AlloPacketQrCrypto) merged.qrCrypto = root.AlloPacketQrCrypto;
          return baseLoader.buildHtml(lessonArg, merged);
        },
      });
    }

    var ctrl = {
      node: box,
      isOn: function () { return on && !!activePubKey; },
      // True while the switch is on but no QR lock is ready (no password yet, too short, or still being set up).
      isWaiting: function () { return on && !activePubKey; },
      state: function () { return !on ? 'off' : activePubKey ? 'ready' : keyState; },
      getPublicKey: function () { return on ? activePubKey : ''; },
      getFingerprint: function () { return on ? activeFp : ''; },
      wrapLoader: wrapLoader,
      reset: function () {
        on = false;
        activePubKey = '';
        activeFp = '';
        source = '';
        pwKey = null;
        keyState = 'empty';
        notifiedPubKey = '';
        pw.clear();
        syncUi(AUTO_QR_OFF_SAID);
      },
      // Linked makers call this when they move between steps or forget saved choices: value is the key the page
      // holds (its state), put back in the box without an input event, then the switch is read from the box.
      sync: function (value) {
        if (!linked) return;
        if (typeof value === 'string' && linked.value !== value) linked.value = value;
        readLinked();
      },
    };
    anchorEl._alloAutoQrToggle = ctrl;
    return ctrl;
  }

  // Step 3 helpers for the nine newer makers (2026-11-29), which had shown the raw exception text when a build
  // failed, had no large-file warning and showed "Saved" without checking that the browser can save a file.
  var LARGE_FILE_BYTES = 10e6;
  var LARGE_FILE_SAID = 'This file is over 10 MB. Some email and school platforms block large files, and older phones open them slowly. Use fewer or smaller pictures and recordings, or shorten the activity, to make it smaller.';
  var CANNOT_SAVE_SAID = 'This browser cannot save files from a page. Open this page in Chrome, Edge, Firefox or Safari.';
  var BUILD_FAILED_SAID = 'The file could not be made. Press Try again. If it still does not work, press Change the choices and look for a box that is empty or has a mistake. Your choices are kept.';

  // Shows #build-problem with a plain message. The technical text of the error goes to the console and into a
  // closed "Technical details" fold under the message, never into the message itself.
  function showBuildProblem(doc, error, said) {
    var d = doc || (root && root.document);
    if (!d) return;
    var box = d.getElementById('build-problem');
    var text = d.getElementById('build-problem-text');
    var detail = error && error.message ? String(error.message) : (typeof error === 'string' ? error : '');
    try { if (error && root.console && typeof root.console.error === 'function') root.console.error(error); } catch (_) {}
    if (text) text.textContent = said || BUILD_FAILED_SAID;
    if (!box) return;
    box.setAttribute('data-cvd-cue', 'problem');
    wireHandoffEscape(d);
    var old = box.querySelector('[data-build-problem-details="1"]');
    if (old) old.remove();
    if (detail && text && text.parentNode === box) {
      var fold = d.createElement('details');
      fold.className = 'hint';
      fold.setAttribute('data-build-problem-details', '1');
      var sum = d.createElement('summary');
      sum.textContent = 'Technical details';
      var line = d.createElement('p');
      line.textContent = detail.slice(0, 600);
      fold.appendChild(sum);
      fold.appendChild(line);
      box.insertBefore(fold, text.nextSibling);
    }
    box.hidden = false;
    announceHandoff(d, said || BUILD_FAILED_SAID);
  }

  // Called when a file was made: shows the large-file warning under the summary line when the file is at or over
  // LARGE_FILE_BYTES (the limit and first two sentences the older makers use), hides it otherwise, and removes the
  // technical details left by an earlier failed build. Returns true when the warning is showing.
  function showSizeWarning(doc, bytes) {
    var d = doc || (root && root.document);
    if (!d) return false;
    var stale = d.querySelector('#build-problem [data-build-problem-details="1"]');
    if (stale) stale.remove();
    var big = Number(bytes) >= LARGE_FILE_BYTES;
    var note = d.getElementById('size-warn');
    if (!note && big) {
      var facts = d.getElementById('summary-facts');
      if (!facts || !facts.parentNode) return big;
      note = d.createElement('p');
      note.id = 'size-warn';
      note.className = 'note';
      facts.parentNode.insertBefore(note, facts.nextSibling);
    }
    if (note) {
      note.setAttribute('data-cvd-cue', 'warning');
      note.textContent = big ? LARGE_FILE_SAID : '';
      note.hidden = !big;
      if (big) {
        wireHandoffEscape(d);
        announceHandoff(d, LARGE_FILE_SAID);
      }
    }
    return big;
  }

  // Starts a download of content (a Blob, or text with a mime type) as name. Returns true only when the download
  // was started, false when this browser cannot make a file from a page, so a maker never says "Saved" for nothing.
  function startDownload(doc, content, name, mime) {
    var d = doc || (root && root.document);
    var url = '';
    try {
      var isBlob = !!content && typeof content === 'object' && ((typeof root.Blob === 'function' && content instanceof root.Blob)
        || (typeof content.size === 'number' && typeof content.type === 'string'));
      var blob = isBlob ? content : new root.Blob([content], { type: mime || 'application/octet-stream' });
      url = root.URL.createObjectURL(blob);
    } catch (_) { url = ''; }
    if (!url || typeof url !== 'string' || !d || !d.body) return false;
    try {
      var a = d.createElement('a');
      a.href = url;
      a.download = String(name || 'file');
      try {
        d.body.appendChild(a);
        a.click();
      } finally {
        if (a.parentNode) a.parentNode.removeChild(a);
      }
    } catch (_) {
      try { root.URL.revokeObjectURL(url); } catch (__) {}
      return false;
    }
    try { root.setTimeout(function () { try { root.URL.revokeObjectURL(url); } catch (_) {} }, 60000); } catch (_) {}
    try {
      var nm = String(name || '');
      var afterSave = d.getElementById && d.getElementById('after-save');
      var locPath = String((root && root.location && root.location.pathname) || '');
      var skipPage = /packets-(?:playlist|sound-check|cat|results|qr|open|verify|literacy-cbm)\.html$/i.test(locPath);
      if (afterSave && !skipPage && /\.html?$/i.test(nm) && !/worksheet|passport|cornell|print|cards|audio-player/i.test(nm)) {
        afterSave._alloLastPacket = { name: nm, blob: blob };
        if (!afterSave.querySelector('[data-add-to-playlist]')) {
          var row = d.createElement('p');
          row.className = 'row';
          var pBtn = d.createElement('button');
          pBtn.type = 'button';
          pBtn.className = 'btn btn-small';
          pBtn.setAttribute('data-add-to-playlist', '1');
          pBtn.textContent = 'Add to Unit Playlist';
          pBtn.addEventListener('click', function () {
            var last = afterSave._alloLastPacket;
            if (!last || !last.blob) return;
            pBtn.disabled = true;
            var toBuf = typeof last.blob.arrayBuffer === 'function'
              ? last.blob.arrayBuffer()
              : new Promise(function (res, rej) {
                var fr = new root.FileReader();
                fr.onload = function () { res(fr.result); };
                fr.onerror = function () { rej(fr.error); };
                fr.readAsArrayBuffer(last.blob);
              });
            toBuf.then(function (buf) {
              return api.sendToPlaylist({ name: last.name, bytes: buf });
            }).catch(function () { pBtn.disabled = false; });
          });
          row.appendChild(pBtn);
          afterSave.appendChild(row);
        }
      }
    } catch (_) {}
    return true;
  }

  var BATCH_HEADER_RE = /^(?:student|student[_ ]?code|student[_ ]?name|code|code[_ ]?name|learner|learner[_ ]?code|name|initials)$/i;
  var MAX_BATCH_FILE_BYTES = 512 * 1024;

  function parseCsvFirstCell(line) {
    var s = String(line || '').trim();
    if (!s) return '';
    if (s.charAt(0) === '"') {
      var out = '', i = 1;
      while (i < s.length) {
        if (s.charAt(i) === '"') {
          if (s.charAt(i + 1) === '"') { out += '"'; i += 2; continue; }
          break;
        }
        out += s.charAt(i++);
      }
      return out.trim();
    }
    var comma = s.indexOf(',');
    var tab = s.indexOf('\t');
    var cut = comma >= 0 && tab >= 0 ? Math.min(comma, tab) : (comma >= 0 ? comma : tab);
    return (cut >= 0 ? s.slice(0, cut) : s).trim();
  }

  function cleanCodeName(raw) {
    var s = String(raw || ''), out = '';
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      out += c < 32 || c === 127 ? ' ' : s.charAt(i);
    }
    return out.replace(/\s+/g, ' ').trim().slice(0, 40);
  }

  function parseBatchListText(raw, maxNames) {
    var cap = Number(maxNames) > 0 ? Math.floor(Number(maxNames)) : 40;
    var text = String(raw || '').replace(/^\uFEFF/, '');
    var lines = text.split(/\r?\n/);
    var names = [], seen = Object.create(null);
    var skippedDuplicates = 0, trimmedCount = 0;
    var firstNonEmptySeen = false;
    for (var i = 0; i < lines.length; i++) {
      var rawLine = String(lines[i] || '').trim();
      if (!rawLine) continue;
      var hasDelim = rawLine.indexOf(',') >= 0 || rawLine.indexOf('\t') >= 0 || rawLine.charAt(0) === '"';
      var cell = cleanCodeName(hasDelim ? parseCsvFirstCell(rawLine) : rawLine);
      if (!cell) continue;
      if (!firstNonEmptySeen) {
        firstNonEmptySeen = true;
        if (BATCH_HEADER_RE.test(cell)) continue;
      }
      var low = cell.toLowerCase();
      if (seen[low]) { skippedDuplicates++; continue; }
      seen[low] = true;
      if (names.length < cap) names.push(cell);
      else trimmedCount++;
    }
    return { names: names, skippedDuplicates: skippedDuplicates, trimmedCount: trimmedCount };
  }

  // Teacher lists are plain text. Do not silently merge two codes that Results
  // would count as one learner, or export a code the student file would change.
  function classList(raw, limit) {
    var names = [], keys = Object.create(null);
    var lines = String(raw || '').replace(/^\uFEFF/, '').split(/\r\n?|\n/);
    for (var i = 0; i < lines.length; i++) {
      var code = lines[i].trim().normalize('NFC').replace(/ +/g, ' ');
      if (!code) continue;
      var key = code.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
      if (!key || code.length > 40 || /[^\p{L}\p{M}\p{N} ._-]/u.test(code) || /^(?:\d{1,3}\.|-) /.test(code)) {
        return { error: 'Check line ' + (i + 1) + '. Use one code name per line, up to 40 characters. Letters, numbers, spaces, dots, underscores and hyphens are OK.' };
      }
      if (keys[key]) return { error: 'Lines ' + keys[key] + ' and ' + (i + 1) + ' match the same student. Give each student a distinct code name.' };
      keys[key] = i + 1;
      names.push(code);
      if (names.length > limit) return { error: 'Use up to ' + limit + ' code names at a time. Split this list into smaller groups.' };
    }
    return names.length ? { names: names } : { error: 'Add at least one code name.' };
  }

  // Keep the full list in this editor only. The existing maker still builds
  // the files from its own textarea, including its single-student preview.
  function mountClassList(input, tools) {
    if (!input || !tools || input._packetClassList) return;
    var doc = input.ownerDocument, fold = input.closest('details');
    if (!fold) return;
    var base = [], selected = [], lastValue, applying = false, paused = null;
    function node(tag, cls, text) {
      var child = doc.createElement(tag);
      child.className = cls;
      if (text) child.textContent = text;
      return child;
    }
    function action(text, parent, run) {
      var b = node('button', 'btn btn-small', text);
      b.type = 'button';
      b.addEventListener('click', run);
      parent.appendChild(b);
      return b;
    }
    var open = tools.querySelector('[data-batch-load], #batch-load, #sr-batch-load');
    if (open) open.textContent = 'Open class list';
    var panel = node('div', 'class-list-panel');
    var row = tools.closest('.field') || tools;
    row.parentNode.insertBefore(panel, row.nextSibling);
    var note = node('p', 'hint class-list-note');
    note.setAttribute('role', 'status');
    var file = tools.querySelector('input[type="file"]');
    if (file) file.addEventListener('change', function (event) {
      var chosenFile = file.files && file.files[0];
      if (!chosenFile || /\.(txt|csv)$/i.test(chosenFile.name)) return;
      event.stopImmediatePropagation();
      file.value = '';
      note.textContent = 'Choose a class list of code names. In AlloFlow, open Roster and select Packets class list.';
    }, true);
    var picker = node('fieldset', 'class-list-picker');
    picker.hidden = true;
    var legend = node('legend', '', 'Who should get a file?');
    var grid = node('div', 'class-list-grid');
    var actions = node('div', 'class-list-tools');
    picker.append(legend, grid, actions);
    panel.append(picker, note);
    var pick = action('Choose students', tools, begin);
    pick.setAttribute('aria-expanded', 'false');
    var save = action('Save this list', tools, function () {
      var checked = classList(input.value, 40);
      if (checked.error) { note.textContent = checked.error; return; }
      note.textContent = startDownload(doc, checked.names.join('\r\n') + '\r\n', 'Packets-class-list.txt', 'text/plain;charset=utf-8')
        ? 'Keep this list for yourself. Open it again in another activity or in Add up results to check who turned it in.'
        : 'This browser could not save the list. Copy the code names into a text file instead.';
    });
    save.setAttribute('data-save-class-list', '');
    mountClassroomRosterButton(tools, function (codes) {
      change(codes.join('\n'));
      note.textContent = 'Imported ' + codes.length + ' code name' + (codes.length === 1 ? '' : 's') + ' from Google Classroom.';
    }, {
      maxNames: 40,
      className: 'btn btn-text btn-small',
      onBlocked: function (msg) { note.textContent = msg; }
    });
    var clear = tools.querySelector('[data-batch-clear]') || action('Clear list', tools, function () {
      change('');
      input.focus();
    });
    function change(value) {
      input.value = value;
      input.dispatchEvent(new doc.defaultView.Event('input', { bubbles: true }));
    }
    function finish() {
      fold.classList.remove('choosing-students');
      pick.setAttribute('aria-expanded', 'false');
      picker.hidden = true;
      grid.textContent = '';
    }
    function chosen() {
      return base.filter(function (_, index) { return grid.children[index].firstChild.checked; });
    }
    function countPicked() {
      var n = chosen().length;
      apply.textContent = 'Use ' + n + (n === 1 ? ' student' : ' students');
      apply.disabled = !n || n > 40;
    }
    function applySelection(names) {
      applying = true;
      try { change(names.join('\n')); } finally { applying = false; }
    }
    var apply = action('Use these students', actions, function () {
      if (input.disabled || input.value !== lastValue) { sync(); return; }
      applySelection(chosen());
      finish();
      pick.focus();
    });
    apply.classList.add('class-list-apply');
    function markAll(on) {
      Array.prototype.forEach.call(grid.querySelectorAll('input'), function (box) { box.checked = on; });
      countPicked();
    }
    action('Select all', actions, function () { markAll(true); });
    action('Clear selection', actions, function () { markAll(false); });
    action('Cancel', actions, function () { finish(); pick.focus(); });
    picker.addEventListener('keydown', function (ev) {
      if (!ev || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (ev.key === 'Escape' && !picker.hidden) {
        ev.preventDefault();
        finish();
        pick.focus();
      }
    });
    grid.addEventListener('change', countPicked);
    function begin() {
      if (!picker.hidden) { finish(); return; }
      sync();
      if (!base.length || input.disabled) return;
      base.forEach(function (code) {
        var label = node('label', ''), box = node('input', '');
        box.type = 'checkbox';
        box.checked = selected.indexOf(code) >= 0;
        label.append(box, node('span', '', code));
        grid.appendChild(label);
      });
      picker.hidden = false;
      fold.classList.add('choosing-students');
      pick.setAttribute('aria-expanded', 'true');
      countPicked();
      grid.querySelector('input').focus();
    }
    var single = doc.getElementById('save') || doc.getElementById('sr-save-html');
    var line, jump, status, back, switchMode;
    function forgetPaused() {
      if (!paused) return;
      paused = null;
      lastValue = null;
      sync();
    }
    if (single && single.parentNode.classList.contains('actions-file')) {
      line = node('div', 'class-list-entry');
      status = node('span', '');
      status.setAttribute('role', 'status');
      line.appendChild(status);
      jump = action('Use a class or small group', line, function () {
        if (paused) { forgetPaused(); return; }
        fold.open = true;
        sync();
        (open || input).focus();
        scrollIntoViewRespectingMotion(fold, { block: 'start' }, doc.defaultView || root);
      });
      jump.classList.add('btn-text');
      jump.setAttribute('aria-controls', fold.id);
      // Switching output is reversible. Only the active textarea is read by the maker.
      switchMode = action('Use one shared file', line, function () {
        if (input.disabled || input.value !== lastValue) { sync(); return; }
        var batch = fold.querySelector('#batch-make, #sr-batch-make');
        if (batch && batch.disabled && !batch.hidden) {
          fold.open = true;
          note.textContent = 'Wait until the student files are ready before switching.';
          var stop = fold.querySelector('#batch-stop');
          if (stop && !stop.hidden) stop.focus();
          return;
        }
        var restore = paused;
        paused = restore ? null : selected;
        applySelection(restore || []);
        fold.open = false;
        switchMode.focus();
      });
      switchMode.classList.add('btn-text');
      switchMode.setAttribute('data-class-switch', '');
      ['forget', 'sr-forget', 'back-3', 'sr-back-3'].forEach(function (id) {
        var control = doc.getElementById(id);
        if (control) control.addEventListener('click', forgetPaused);
      });
      ['reopen-file', 'sr-reopen-file'].forEach(function (id) {
        var control = doc.getElementById(id);
        if (control) control.addEventListener('change', forgetPaused);
      });
      single.parentNode.parentNode.insertBefore(line, single.parentNode);
      back = action('Back to the save button', tools, function () {
        if (!single.hidden && !single.disabled) single.focus();
        else jump.focus();
      });
    }
    function sync() {
      if (lastValue === input.value) return;
      lastValue = input.value;
      finish();
      var has = !!lastValue.trim(), parsed = classList(lastValue, 40);
      selected = parsed.names || [];
      if (!applying) { base = selected.slice(); paused = null; }
      clear.hidden = !has;
      pick.hidden = !!paused || base.length < 2;
      save.hidden = !selected.length;
      note.textContent = !has ? 'From AlloFlow, open Roster → Packets class list. Or type code names here and save your own list.'
        : parsed.error || (base.length > selected.length ? selected.length + ' of ' + base.length + ' selected. ' : '') +
          'Save this list for checking returns. Keep it separate from student files.';
      if (line) {
        status.textContent = !has ? 'One shared file' : parsed.error ? 'Review the class list'
          : selected.length === 1 ? 'One personalized file' : selected.length + ' individual files';
        jump.textContent = paused ? 'Forget list' : !has ? 'Use a class or small group' : selected.length > 1 ? 'Review and save student files' : 'Edit class list';
        switchMode.hidden = !paused && !selected.length;
        switchMode.textContent = paused ? (paused.length === 1 ? 'Restore student file' : 'Restore group of ' + paused.length) : 'Use one shared file';
        jump.classList.toggle('class-list-apply', selected.length > 1);
        jump.classList.toggle('btn-text', selected.length <= 1);
        single.classList.toggle('class-list-shared', selected.length > 1);
        back.hidden = selected.length !== 1;
      }
    }
    input._packetClassList = { sync: sync };
    input.addEventListener('input', sync);
    fold.addEventListener('toggle', function () { if (!fold.open) finish(); sync(); });
    // Some makers load a previous file or clear their draft without an input event.
    var batchStatus = tools.hasAttribute('data-batch-helper') && fold.querySelector('#batch-said');
    if (batchStatus && doc.defaultView.MutationObserver) {
      new doc.defaultView.MutationObserver(sync).observe(batchStatus, { childList: true });
    }
    sync();
  }

  function mountBatchListHelper(textareaEl, options) {
    if (!textareaEl || !textareaEl.parentNode || !textareaEl.ownerDocument) return null;
    if (textareaEl._alloBatchHelper && textareaEl.parentNode.querySelector('[data-batch-helper="1"]')) {
      textareaEl._alloBatchHelper.sync();
      return textareaEl._alloBatchHelper;
    }
    var doc = textareaEl.ownerDocument;
    var o = options || {};
    var maxNames = Number(o.maxNames) > 0 ? Math.floor(Number(o.maxNames)) : 40;
    var existing = textareaEl.parentNode.querySelector('[data-batch-helper="1"]');
    if (existing) existing.remove();

    var bar = doc.createElement('div');
    bar.className = 'row batch-helper-bar';
    bar.setAttribute('data-batch-helper', '1');

    var loadBtn = doc.createElement('button');
    loadBtn.type = 'button';
    loadBtn.className = 'btn btn-text btn-small';
    loadBtn.setAttribute('data-batch-load', '1');
    loadBtn.textContent = 'Load list from .txt or .csv';

    var fileInput = doc.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = '.txt,.csv,text/plain,text/csv';
    fileInput.hidden = true;
    fileInput.setAttribute('aria-label', 'Load student code names from a text or CSV file');
    fileInput.setAttribute('data-batch-file', '1');

    var genCount = doc.createElement('input');
    genCount.type = 'number';
    genCount.min = '2';
    genCount.max = String(maxNames);
    genCount.value = String(Math.min(20, maxNames));
    genCount.className = 'batch-gen-count';
    genCount.setAttribute('aria-label', 'How many student code names to make');
    genCount.setAttribute('data-batch-gen-count', '1');

    var genBtn = doc.createElement('button');
    genBtn.type = 'button';
    genBtn.className = 'btn btn-text btn-small';
    genBtn.setAttribute('data-batch-gen', '1');
    genBtn.textContent = 'Make code names';

    var copyBtn = doc.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'btn btn-text btn-small';
    copyBtn.setAttribute('data-batch-copy', '1');
    copyBtn.textContent = 'Copy code names';
    copyBtn.hidden = true;

    var cleanBtn = doc.createElement('button');
    cleanBtn.type = 'button';
    cleanBtn.className = 'btn btn-text btn-small';
    cleanBtn.setAttribute('data-batch-dedupe', '1');
    cleanBtn.textContent = 'Clean list';
    cleanBtn.hidden = true;

    var clearBtn = doc.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'btn btn-text btn-small';
    clearBtn.setAttribute('data-batch-clear', '1');
    clearBtn.textContent = 'Clear list';
    clearBtn.hidden = true;

    var countEl = doc.createElement('span');
    countEl.className = 'hint batch-helper-count';
    countEl.setAttribute('data-batch-count', '1');
    countEl.hidden = true;

    var said = doc.createElement('span');
    said.className = 'hint batch-helper-said';
    said.setAttribute('role', 'status');
    said.setAttribute('data-batch-helper-said', '1');

    bar.appendChild(loadBtn);
    bar.appendChild(fileInput);
    bar.appendChild(genCount);
    bar.appendChild(genBtn);
    mountClassroomRosterButton(bar, function (codes) {
      textareaEl.value = codes.join('\n');
      textareaEl.dispatchEvent(new (doc.defaultView || root).Event('input', { bubbles: true }));
      refreshStats();
      var msg = 'Imported ' + codes.length + ' code name' + (codes.length === 1 ? '' : 's') + ' from Google Classroom.';
      said.textContent = msg;
      if (typeof o.announce === 'function') o.announce(msg);
    }, {
      maxNames: maxNames,
      className: 'btn btn-text btn-small',
      onBlocked: function (msg) {
        said.textContent = msg;
        if (typeof o.announce === 'function') o.announce(msg);
      }
    });
    bar.appendChild(copyBtn);
    bar.appendChild(cleanBtn);
    bar.appendChild(clearBtn);
    bar.appendChild(countEl);
    bar.appendChild(said);
    textareaEl.parentNode.insertBefore(bar, textareaEl.nextSibling);

    var copyTimer = 0;

    function refreshStats() {
      var raw = String(textareaEl.value || '');
      var hasText = !!raw.trim();
      var parsed = hasText ? parseBatchListText(raw, maxNames) : { names: [], skippedDuplicates: 0, trimmedCount: 0 };
      copyBtn.hidden = !parsed.names.length;
      clearBtn.hidden = !hasText;
      cleanBtn.hidden = !(parsed.skippedDuplicates > 0 || parsed.trimmedCount > 0);
      if (!parsed.names.length) {
        countEl.textContent = '';
        countEl.hidden = true;
      } else {
        var meta = parsed.names.length + ' ' + (parsed.names.length === 1 ? 'code name' : 'code names');
        if (parsed.skippedDuplicates) meta += ' \u00b7 ' + parsed.skippedDuplicates + ' duplicate' + (parsed.skippedDuplicates === 1 ? '' : 's') + ' skipped';
        if (parsed.trimmedCount) meta += ' \u00b7 max ' + maxNames + ' (' + parsed.trimmedCount + ' over limit)';
        countEl.textContent = meta + '.';
        countEl.hidden = false;
      }
      return parsed;
    }

    genBtn.addEventListener('click', function () {
      var want = Math.max(2, Math.min(maxNames, Math.floor(Number(genCount.value) || 20)));
      genCount.value = String(want);
      var made = makeCodeNames(want);
      textareaEl.value = made.join('\n');
      dispatchInput();
      var gMsg = 'Made ' + made.length + ' distinct code names.';
      sync(gMsg);
      if (typeof o.announce === 'function') o.announce(gMsg);
    });

    function sync(msg) {
      refreshStats();
      if (textareaEl._packetClassList) textareaEl._packetClassList.sync();
      if (msg != null) said.textContent = msg;
    }

    cleanBtn.addEventListener('click', function () {
      var parsed = parseBatchListText(textareaEl.value, maxNames);
      textareaEl.value = parsed.names.join('\n');
      dispatchInput();
      var clMsg = 'Cleaned list to ' + parsed.names.length + ' distinct ' + (parsed.names.length === 1 ? 'code name' : 'code names') + '.';
      sync(clMsg);
      if (typeof o.announce === 'function') o.announce(clMsg);
      try { textareaEl.focus(); } catch (_) {}
    });

    copyBtn.addEventListener('click', function () {
      var parsed = parseBatchListText(textareaEl.value, maxNames);
      if (!parsed.names.length) return;
      var payload = parsed.names.join('\n');
      var winObj = doc.defaultView || root;
      var onCopied = function () {
        copyBtn.textContent = 'Copied';
        if (copyTimer && winObj && typeof winObj.clearTimeout === 'function') winObj.clearTimeout(copyTimer);
        if (winObj && typeof winObj.setTimeout === 'function') {
          copyTimer = winObj.setTimeout(function () { copyBtn.textContent = 'Copy code names'; }, 2000);
        }
        var cMsg = 'Copied ' + parsed.names.length + ' ' + (parsed.names.length === 1 ? 'code name' : 'code names') + ' to paste into your private teacher key.';
        sync(cMsg);
        if (typeof o.announce === 'function') o.announce(cMsg);
      };
      var onFail = function () {
        var fMsg = 'Could not copy code names on this browser.';
        sync(fMsg);
        if (typeof o.announce === 'function') o.announce(fMsg);
      };
      var execFallback = function () {
        var prevFocus = doc && doc.activeElement;
        var tmp = null;
        var ok = false;
        try {
          if (doc.body && typeof doc.execCommand === 'function') {
            tmp = doc.createElement('textarea');
            tmp.value = payload;
            tmp.setAttribute('readonly', '');
            tmp.style.position = 'fixed';
            tmp.style.top = '0';
            tmp.style.left = '-9999px';
            tmp.style.opacity = '0';
            doc.body.appendChild(tmp);
            tmp.focus();
            tmp.select();
            ok = doc.execCommand('copy');
          }
        } catch (_) {
        } finally {
          if (tmp && tmp.parentNode) tmp.parentNode.removeChild(tmp);
          try { if (prevFocus && prevFocus !== doc.body && typeof prevFocus.focus === 'function') prevFocus.focus(); } catch (_) {}
        }
        if (ok) { onCopied(); return; }
        onFail();
      };
      try {
        var nav = (winObj && winObj.navigator) || (typeof navigator !== 'undefined' ? navigator : null);
        if (nav && nav.clipboard && typeof nav.clipboard.writeText === 'function') {
          nav.clipboard.writeText(payload).then(onCopied, execFallback);
        } else {
          execFallback();
        }
      } catch (_) {
        execFallback();
      }
    });

    function dispatchInput() {
      try {
        var WinEv = (doc.defaultView && doc.defaultView.Event) || Event;
        textareaEl.dispatchEvent(new WinEv('input', { bubbles: true }));
      } catch (_) {}
    }

    function readText(file) {
      if (file && typeof file.text === 'function') return file.text();
      return new Promise(function (resolve, reject) {
        try {
          var FR = (doc.defaultView && doc.defaultView.FileReader) || FileReader;
          var reader = new FR();
          reader.onload = function () { resolve(String(reader.result || '')); };
          reader.onerror = function () { reject(new Error('unreadable')); };
          reader.readAsText(file);
        } catch (err) { reject(err); }
      });
    }

    loadBtn.addEventListener('click', function () { fileInput.click(); });
    fileInput.addEventListener('change', function () {
      var file = fileInput.files && fileInput.files[0];
      fileInput.value = '';
      if (!file) return;
      if (Number(file.size) > MAX_BATCH_FILE_BYTES) {
        var bigMsg = 'That file is larger than 512 KB. Choose a plain .txt or .csv list of code names.';
        sync(bigMsg);
        if (typeof o.announce === 'function') o.announce(bigMsg);
        return;
      }
      readText(file).then(function (text) {
        var parsed = parseBatchListText(text, maxNames);
        if (!parsed.names.length) {
          var emptyMsg = 'No code names were found in that file.';
          sync(emptyMsg);
          if (typeof o.announce === 'function') o.announce(emptyMsg);
          return;
        }
        textareaEl.value = parsed.names.join('\n');
        dispatchInput();
        var fileName = cleanCodeName(file.name || 'file');
        var msg = 'Loaded ' + parsed.names.length + ' ' + (parsed.names.length === 1 ? 'code name' : 'code names') + ' from ' + fileName + '.';
        if (parsed.skippedDuplicates) msg += ' Skipped ' + parsed.skippedDuplicates + ' duplicate' + (parsed.skippedDuplicates === 1 ? '' : 's') + '.';
        if (parsed.trimmedCount) msg += ' Kept the first ' + maxNames + '.';
        sync(msg);
        if (typeof o.announce === 'function') o.announce(msg);
      }, function () {
        var errMsg = 'This browser could not read that list file.';
        sync(errMsg);
        if (typeof o.announce === 'function') o.announce(errMsg);
      });
    });

    clearBtn.addEventListener('click', function () {
      textareaEl.value = '';
      dispatchInput();
      sync('Cleared code name list.');
      if (typeof o.announce === 'function') o.announce('Cleared code name list.');
      try { textareaEl.focus(); } catch (_) {}
    });

    textareaEl.addEventListener('input', function () {
      var parsed = refreshStats();
      var hasText = !!String(textareaEl.value || '').trim();
      if (!hasText && !parsed.names.length && said.textContent && (said.textContent.indexOf('Loaded ') === 0 || said.textContent.indexOf('Copied ') === 0 || said.textContent.indexOf('Cleaned ') === 0)) {
        said.textContent = '';
      }
    });

    sync('');
    var ctrl = { node: bar, sync: sync };
    textareaEl._alloBatchHelper = ctrl;
    mountClassList(textareaEl, bar);
    return ctrl;
  }

  // Reusable pure-DOM visual card/row editor synced live with any pipe-delimited maker <textarea>.
  // Keeps the original <textarea> intact inside a collapsible "Edit as bulk text" fold so power users,
  // copy/paste workflows, reopen flows, and automated tests keep full compatibility with zero extra scripts.
  function mountPipeRowEditor(textareaEl, options) {
    if (!textareaEl || !textareaEl.parentNode || typeof document === 'undefined') return null;
    var o = options || {};
    var doc = textareaEl.ownerDocument || document;
    var existing = textareaEl._alloPipeEditor;
    if (existing) {
      if (o.columns !== undefined) existing.setOptions(o);
      existing.sync();
      return existing;
    }

    var cfg = {
      itemLabel: String(o.itemLabel || 'Item'),
      minRows: o.minRows != null ? Math.max(0, Math.floor(Number(o.minRows) || 0)) : 1,
      maxRows: Math.max(1, Math.min(40, Number(o.maxRows) || 20)),
      emptyLabel: o.emptyLabel ? String(o.emptyLabel) : '',
      extraLabel: o.extraLabel ? String(o.extraLabel) : 'Extra options (pipe-separated)',
      columns: o.columns || [{ label: 'Text', placeholder: '' }],
      defaultRow: o.defaultRow || '',
      delimiter: ' | ',
    };
    var getCols = function () {
      var list = typeof cfg.columns === 'function' ? cfg.columns() : cfg.columns;
      return Array.isArray(list) && list.length ? list : [{ label: 'Text', placeholder: '' }];
    };
    var getDefaultRow = function () {
      if (typeof cfg.defaultRow === 'function') return String(cfg.defaultRow() || '');
      if (cfg.defaultRow) return String(cfg.defaultRow);
      var cols = getCols();
      return cols.map(function (c) { return c.defaultValue || ''; }).join(cfg.delimiter);
    };

    var mk = function (tag, cls, text) {
      var n = doc.createElement(tag);
      if (cls) n.className = cls;
      if (text != null) n.textContent = String(text);
      return n;
    };

    var wrap = mk('div', 'pipe-editor');
    wrap.setAttribute('data-pipe-editor-for', textareaEl.id || '');
    var head = mk('div', 'pipe-editor-head');
    var countEl = mk('span', 'hint pipe-editor-count', '');
    var addBtn = mk('button', 'btn btn-small', '+ Add ' + cfg.itemLabel.toLowerCase());
    addBtn.type = 'button';
    addBtn.setAttribute('data-pipe-add', textareaEl.id || '');
    head.appendChild(countEl);
    head.appendChild(addBtn);

    var listEl = mk('div', 'pipe-editor-list');
    var bulkFold = mk('details', 'why pipe-bulk-fold');
    var bulkSum = mk('summary', '', 'Edit as bulk text (one line per ' + cfg.itemLabel.toLowerCase() + ')');
    bulkFold.appendChild(bulkSum);

    var parent = textareaEl.parentNode;
    parent.insertBefore(wrap, textareaEl);
    wrap.appendChild(head);
    wrap.appendChild(listEl);
    wrap.appendChild(bulkFold);
    bulkFold.appendChild(textareaEl);

    var rows = [];
    var writing = false;

    var parseLines = function () {
      var raw = String(textareaEl.value || '').replace(/\r\n?/g, '\n');
      return raw.split('\n').map(function (l) { return l.trim(); }).filter(Boolean).map(function (line) {
        return line.split('|').map(function (s) { return s.trim(); });
      });
    };

    var serializeRows = function () {
      return rows.map(function (parts) {
        var copy = parts.slice();
        while (copy.length > 1 && !String(copy[copy.length - 1] || '').trim()) copy.pop();
        return copy.join(cfg.delimiter);
      }).filter(function (line) { return !!line.replace(/\|/g, '').trim(); }).join('\n');
    };

    var commit = function () {
      writing = true;
      textareaEl.value = serializeRows();
      try {
        var Evt = (doc.defaultView && doc.defaultView.Event) || (typeof Event === 'function' ? Event : null);
        if (Evt) textareaEl.dispatchEvent(new Evt('input', { bubbles: true }));
      } catch (_) {}
      writing = false;
      updateMeta();
    };

    var updateMeta = function () {
      var n = rows.length;
      if (n === 0 && cfg.emptyLabel) countEl.textContent = cfg.emptyLabel;
      else countEl.textContent = n + ' ' + (n === 1 ? cfg.itemLabel.toLowerCase() : (cfg.itemLabel.toLowerCase() + 's'));
      addBtn.disabled = n >= cfg.maxRows;
    };

    var render = function () {
      listEl.textContent = '';
      var cols = getCols();
      rows.forEach(function (parts, rIdx) {
        var card = mk('div', 'pipe-card');
        card.setAttribute('data-pipe-row', String(rIdx));

        var cardBar = mk('div', 'pipe-card-bar');
        cardBar.appendChild(mk('span', 'pipe-card-num', cfg.itemLabel + ' ' + (rIdx + 1)));

        var actions = mk('span', 'pipe-card-actions');
        var upBtn = mk('button', 'btn btn-text btn-small', 'Up');
        upBtn.type = 'button';
        upBtn.disabled = rIdx === 0;
        upBtn.setAttribute('aria-label', 'Move ' + cfg.itemLabel.toLowerCase() + ' ' + (rIdx + 1) + ' up');
        upBtn.addEventListener('click', function () {
          if (rIdx <= 0) return;
          var targetIdx = rIdx - 1;
          var tmp = rows[targetIdx];
          rows[targetIdx] = rows[rIdx];
          rows[rIdx] = tmp;
          commit();
          render();
          var cardNow = listEl.querySelector('[data-pipe-row="' + targetIdx + '"]');
          var nextFocus = cardNow && (cardNow.querySelector('.pipe-card-actions button:nth-child(1):not([disabled])') || cardNow.querySelector('.pipe-card-actions button:nth-child(2):not([disabled])'));
          if (nextFocus && typeof nextFocus.focus === 'function') { try { nextFocus.focus(); } catch (_) {} }
        });

        var dnBtn = mk('button', 'btn btn-text btn-small', 'Down');
        dnBtn.type = 'button';
        dnBtn.disabled = rIdx >= rows.length - 1;
        dnBtn.setAttribute('aria-label', 'Move ' + cfg.itemLabel.toLowerCase() + ' ' + (rIdx + 1) + ' down');
        dnBtn.addEventListener('click', function () {
          if (rIdx >= rows.length - 1) return;
          var targetIdx = rIdx + 1;
          var tmp = rows[targetIdx];
          rows[targetIdx] = rows[rIdx];
          rows[rIdx] = tmp;
          commit();
          render();
          var cardNow = listEl.querySelector('[data-pipe-row="' + targetIdx + '"]');
          var nextFocus = cardNow && (cardNow.querySelector('.pipe-card-actions button:nth-child(2):not([disabled])') || cardNow.querySelector('.pipe-card-actions button:nth-child(1):not([disabled])'));
          if (nextFocus && typeof nextFocus.focus === 'function') { try { nextFocus.focus(); } catch (_) {} }
        });

        var rmBtn = mk('button', 'btn btn-text btn-small', 'Remove');
        rmBtn.type = 'button';
        rmBtn.disabled = rows.length <= cfg.minRows;
        rmBtn.setAttribute('aria-label', 'Remove ' + cfg.itemLabel.toLowerCase() + ' ' + (rIdx + 1));
        rmBtn.addEventListener('click', function () {
          if (rows.length <= cfg.minRows) return;
          rows.splice(rIdx, 1);
          commit();
          render();
          var targetIdx = Math.min(rIdx, rows.length - 1);
          var cardNow = targetIdx >= 0 ? listEl.querySelector('[data-pipe-row="' + targetIdx + '"]') : null;
          var nextFocus = (cardNow && (cardNow.querySelector('.pipe-card-actions button:nth-child(3):not([disabled])') || cardNow.querySelector('input'))) || addBtn;
          if (nextFocus && typeof nextFocus.focus === 'function') { try { nextFocus.focus(); } catch (_) {} }
        });

        actions.appendChild(upBtn);
        actions.appendChild(dnBtn);
        actions.appendChild(rmBtn);
        cardBar.appendChild(actions);
        card.appendChild(cardBar);

        var fields = mk('div', 'pipe-card-fields');
        cols.forEach(function (col, cIdx) {
          var cell = mk('label', 'pipe-cell');
          cell.appendChild(mk('span', 'pipe-cell-label', col.label || ('Field ' + (cIdx + 1))));
          var inp = doc.createElement('input');
          inp.type = 'text';
          inp.value = parts[cIdx] != null ? parts[cIdx] : '';
          if (col.placeholder) inp.placeholder = col.placeholder;
          inp.setAttribute('data-pipe-col', String(cIdx));
          inp.setAttribute('aria-label', cfg.itemLabel + ' ' + (rIdx + 1) + ': ' + (col.label || ('Field ' + (cIdx + 1))));
          inp.addEventListener('input', function () {
            while (parts.length <= cIdx) parts.push('');
            parts[cIdx] = inp.value.replace(/[\r\n|]+/g, ' ').trim();
            commit();
          });
          cell.appendChild(inp);
          fields.appendChild(cell);
        });

        if (parts.length > cols.length) {
          var extraCell = mk('label', 'pipe-cell pipe-cell-wide');
          extraCell.appendChild(mk('span', 'pipe-cell-label', cfg.extraLabel));
          var extraInp = doc.createElement('input');
          extraInp.type = 'text';
          extraInp.value = parts.slice(cols.length).join(' | ');
          extraInp.setAttribute('aria-label', cfg.itemLabel + ' ' + (rIdx + 1) + ': ' + cfg.extraLabel);
          extraInp.addEventListener('input', function () {
            var tail = extraInp.value.split('|').map(function (s) { return s.replace(/[\r\n]+/g, ' ').trim(); });
            while (parts.length < cols.length) parts.push('');
            parts.splice(cols.length, parts.length - cols.length);
            tail.forEach(function (seg) { parts.push(seg); });
            commit();
          });
          extraCell.appendChild(extraInp);
          fields.appendChild(extraCell);
        }

        card.appendChild(fields);
        listEl.appendChild(card);
      });
      updateMeta();
    };

    var sync = function () {
      if (writing) return;
      rows = parseLines();
      render();
    };

    addBtn.addEventListener('click', function () {
      if (rows.length >= cfg.maxRows) return;
      var def = getDefaultRow();
      rows.push(def ? def.split('|').map(function (s) { return s.trim(); }) : getCols().map(function () { return ''; }));
      commit();
      render();
      var lastCard = listEl.lastElementChild;
      var firstInp = lastCard && lastCard.querySelector('input');
      if (firstInp && typeof firstInp.focus === 'function') { try { firstInp.focus(); } catch (_) {} }
    });

    textareaEl.addEventListener('input', function () {
      if (writing) return;
      sync();
    });

    var ctrl = {
      node: wrap,
      sync: sync,
      setOptions: function (next) {
        if (!next || typeof next !== 'object') return;
        if (next.itemLabel) {
          cfg.itemLabel = String(next.itemLabel);
          addBtn.textContent = '+ Add ' + cfg.itemLabel.toLowerCase();
          bulkSum.textContent = 'Edit as bulk text (one line per ' + cfg.itemLabel.toLowerCase() + ')';
        }
        if (next.minRows !== undefined) cfg.minRows = Math.max(0, Math.floor(Number(next.minRows) || 0));
        if (next.maxRows) cfg.maxRows = Math.max(1, Math.min(40, Number(next.maxRows) || 20));
        if (next.emptyLabel !== undefined) cfg.emptyLabel = next.emptyLabel ? String(next.emptyLabel) : '';
        if (next.extraLabel !== undefined) cfg.extraLabel = next.extraLabel ? String(next.extraLabel) : 'Extra options (pipe-separated)';
        if (next.columns !== undefined) cfg.columns = next.columns;
        if (next.defaultRow !== undefined) cfg.defaultRow = next.defaultRow;
      },
    };
    textareaEl._alloPipeEditor = ctrl;
    sync();
    return ctrl;
  }

  // Visual card editor for optional bilingual glossary fields (English term | es:Spanish | ar:Arabic ...).
  function mountGlossaryEditor(textareaEl) {
    if (!textareaEl) return null;
    return mountPipeRowEditor(textareaEl, {
      itemLabel: 'Term',
      minRows: 0,
      maxRows: 30,
      emptyLabel: 'No glossary terms yet (optional)',
      extraLabel: 'More languages (pipe-separated)',
      columns: [
        { label: 'English term', placeholder: 'e.g. habitat' },
        { label: 'Home language (code:word)', placeholder: 'e.g. es:h\u00e1bitat' },
        { label: '2nd language (optional)', placeholder: 'e.g. ar:\u0645\u0648\u0637\u0646' },
      ],
      defaultRow: 'word | es:palabra',
    });
  }

  // Shared 1-click "Load unit glossary (N terms)" helper mounted right above a #f-glossary field.
  function mountStarterGlossaryButton(textareaEl, opts) {
    if (!textareaEl || !textareaEl.ownerDocument) return null;
    var doc = textareaEl.ownerDocument;
    var field = (typeof textareaEl.closest === 'function' && textareaEl.closest('.field')) || textareaEl.parentNode;
    if (!field) return null;
    var cfg = opts && typeof opts === 'object' ? opts : {};
    var btnId = String(cfg.buttonId || 'load-starter-glossary');
    var rowId = btnId + '-row';
    var row = doc.getElementById(rowId);
    var btn = doc.getElementById(btnId);
    if (!row) {
      row = doc.createElement('p');
      row.className = 'row';
      row.id = rowId;
      btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-small';
      btn.id = btnId;
      btn.setAttribute('data-load-starter-glossary', '1');
      btn.addEventListener('click', function () {
        var cur = btn._alloStarterGlossaryCfg || {};
        var src = typeof cur.getGlossary === 'function' ? cur.getGlossary() : null;
        if (!src || typeof src !== 'object' || Array.isArray(src)) return;
        var wanted = typeof cur.getSelectedLanguages === 'function' ? cur.getSelectedLanguages() : [];
        if (!Array.isArray(wanted)) wanted = [];
        var picked = {};
        var loadedCodes = [];
        Object.keys(src).slice(0, 60).forEach(function (term) {
          if (!term || isUnsafeKey(term)) return;
          var map = src[term] && typeof src[term] === 'object' && !Array.isArray(src[term]) ? src[term] : null;
          if (!map) return;
          var codes = Object.keys(map).filter(function (c) { return !isUnsafeKey(c) && typeof map[c] === 'string' && map[c].trim(); });
          var matching = wanted.length ? codes.filter(function (c) { return wanted.indexOf(c) >= 0; }) : codes;
          var useCodes = matching.length ? matching : codes;
          var entry = {};
          useCodes.forEach(function (c) {
            entry[c] = map[c].trim();
            if (loadedCodes.indexOf(c) < 0) loadedCodes.push(c);
          });
          if (Object.keys(entry).length) picked[term] = entry;
        });
        var termKeys = Object.keys(picked);
        if (!termKeys.length) return;
        var formatted = termKeys.map(function (t) {
          var m = picked[t];
          return [t].concat(Object.keys(m).map(function (c) { return c + ':' + m[c]; })).join(' | ');
        }).join('\n');
        textareaEl.value = formatted;
        mountGlossaryEditor(textareaEl);
        if (typeof cur.onLoad === 'function') cur.onLoad(picked, loadedCodes, formatted, termKeys.length);
      });
      row.appendChild(btn);
      var lbl = textareaEl.id ? field.querySelector('label[for="' + textareaEl.id + '"]') : null;
      if (lbl && lbl.nextSibling) field.insertBefore(row, lbl.nextSibling);
      else field.insertBefore(row, field.firstChild);
    }
    btn._alloStarterGlossaryCfg = cfg;
    var activeGloss = typeof cfg.getGlossary === 'function' ? cfg.getGlossary() : null;
    var count = activeGloss && typeof activeGloss === 'object' && !Array.isArray(activeGloss) ? Object.keys(activeGloss).length : 0;
    row.hidden = !count;
    if (count) {
      btn.textContent = typeof cfg.getLabel === 'function' ? cfg.getLabel(count) : ('Load unit glossary (' + count + ' terms)');
    }
    return btn;
  }

  function normalizePaperGlossaryEntries(glossary, opts) {
    if (!glossary || typeof glossary !== 'object' || Array.isArray(glossary)) return [];
    var cfg = opts && typeof opts === 'object' ? opts : {};
    if (cfg.mode === 'probe' || cfg.mode === 'check') return [];
    var pref = Array.isArray(cfg.homeLanguages)
      ? cfg.homeLanguages.map(function (c) { return String(c || '').trim().toLowerCase(); }).filter(Boolean)
      : (typeof cfg.bilingualLang === 'string' && cfg.bilingualLang.trim() ? [cfg.bilingualLang.trim().toLowerCase()] : []);
    var out = [];
    Object.keys(glossary).slice(0, 24).forEach(function (rawTerm) {
      if (!rawTerm || isUnsafeKey(rawTerm)) return;
      var term = String(rawTerm).replace(/\s+/g, ' ').trim();
      var map = glossary[rawTerm];
      if (!term || !map || typeof map !== 'object' || Array.isArray(map)) return;
      var codes = Object.keys(map).filter(function (c) {
        return !isUnsafeKey(c) && typeof map[c] === 'string' && map[c].trim();
      });
      if (!codes.length) return;
      var matched = pref.length ? codes.filter(function (c) { return pref.indexOf(c.toLowerCase()) >= 0; }) : [];
      var useCodes = matched.length ? matched : codes.slice(0, 3);
      out.push({
        term: term,
        pairs: useCodes.map(function (c) {
          var lc = String(c).trim().toLowerCase();
          return { code: lc, value: map[c].trim(), rtl: lc === 'ar' || lc === 'fa' || lc === 'ps' || lc === 'ur' };
        }),
      });
    });
    return out;
  }

  // Shared print-friendly RTL-aware bilingual glossary card for maker paper previews & standalone HTML worksheets (Wave 99).
  function renderPaperGlossaryCard(doc, glossary, opts) {
    if (!doc || typeof doc.createElement !== 'function') return null;
    var entries = normalizePaperGlossaryEntries(glossary, opts);
    if (!entries.length) return null;
    var box = doc.createElement('aside');
    box.className = 'paper-glossary';
    box.setAttribute('data-paper-glossary', '1');
    box.setAttribute('aria-label', 'Key vocabulary bilingual glossary');
    var head = doc.createElement('p');
    head.className = 'paper-glossary-head';
    head.textContent = 'Key Vocabulary / Bilingual Glossary';
    box.appendChild(head);
    var ul = doc.createElement('ul');
    ul.className = 'paper-glossary-grid';
    entries.forEach(function (entry) {
      var li = doc.createElement('li');
      li.className = 'paper-glossary-item';
      var strong = doc.createElement('strong');
      strong.textContent = entry.term;
      li.appendChild(strong);
      li.appendChild(doc.createTextNode(' \u2014 '));
      entry.pairs.forEach(function (pair, pi) {
        if (pi > 0) li.appendChild(doc.createTextNode(' / '));
        var sp = doc.createElement('span');
        sp.setAttribute('lang', pair.code);
        if (pair.rtl) sp.setAttribute('dir', 'rtl');
        sp.textContent = pair.value;
        li.appendChild(sp);
      });
      ul.appendChild(li);
    });
    box.appendChild(ul);
    return box;
  }

  function renderPaperGlossaryHtml(glossary, opts) {
    var entries = normalizePaperGlossaryEntries(glossary, opts);
    if (!entries.length) return '';
    var esc = function (s) {
      return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    };
    var items = entries.map(function (entry) {
      var vals = entry.pairs.map(function (p) {
        return '<span lang="' + esc(p.code) + '"' + (p.rtl ? ' dir="rtl"' : '') + '>' + esc(p.value) + '</span>';
      }).join(' / ');
      return '<li class="paper-glossary-item"><strong>' + esc(entry.term) + '</strong> \u2014 ' + vals + '</li>';
    }).join('');
    return '<aside class="paper-glossary" data-paper-glossary="1" aria-label="Key vocabulary bilingual glossary">'
      + '<p class="paper-glossary-head">Key Vocabulary / Bilingual Glossary</p>'
      + '<ul class="paper-glossary-grid">' + items + '</ul>'
      + '</aside>';
  }

  // Shared print-friendly Practice-only Worked Example Reference box (Wave 102).
  // Strictly returns null / '' when mode === 'probe' so Check printouts never show worked examples.
  function normalizePaperWorkedExamples(raw, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    if (o.mode === 'probe' || o.mode === 'check') return [];
    var list = Array.isArray(raw) ? raw : (raw ? [raw] : []);
    var max = Math.max(1, Math.min(6, Number(o.max) || 3));
    var seen = Object.create(null);
    var out = [];
    list.forEach(function (entry) {
      if (out.length >= max) return;
      var label = '';
      var text = '';
      if (typeof entry === 'string') {
        text = entry;
      } else if (entry && typeof entry === 'object') {
        label = String(entry.label || entry.title || '').replace(/\s+/g, ' ').trim().slice(0, 60);
        text = String(entry.text || entry.workedExample || '').replace(/\s+/g, ' ').trim();
      }
      text = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 280);
      if (!text) return;
      var key = text.toLowerCase();
      if (seen[key]) return;
      seen[key] = true;
      out.push({ label: label, text: text });
    });
    return out;
  }

  function renderPaperWorkedExamplesCard(doc, raw, opts) {
    if (!doc || typeof doc.createElement !== 'function') return null;
    var entries = normalizePaperWorkedExamples(raw, opts);
    if (!entries.length) return null;
    var heading = (opts && opts.heading) ? String(opts.heading) : 'Worked Example Reference (Practice)';
    var box = doc.createElement('aside');
    box.className = 'paper-examples';
    box.setAttribute('data-paper-examples', '1');
    box.setAttribute('aria-label', heading);
    var head = doc.createElement('p');
    head.className = 'paper-examples-head';
    head.textContent = heading;
    box.appendChild(head);
    var ul = doc.createElement('ul');
    ul.className = 'paper-examples-list';
    entries.forEach(function (entry) {
      var li = doc.createElement('li');
      li.className = 'paper-examples-item';
      if (entry.label) {
        var strong = doc.createElement('strong');
        strong.textContent = entry.label + ': ';
        li.appendChild(strong);
      }
      li.appendChild(doc.createTextNode(entry.text));
      ul.appendChild(li);
    });
    box.appendChild(ul);
    return box;
  }

  function renderPaperWorkedExamplesHtml(raw, opts) {
    var entries = normalizePaperWorkedExamples(raw, opts);
    if (!entries.length) return '';
    var esc = function (s) {
      return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    };
    var heading = (opts && opts.heading) ? String(opts.heading) : 'Worked Example Reference (Practice)';
    var items = entries.map(function (entry) {
      return '<li class="paper-examples-item">'
        + (entry.label ? '<strong>' + esc(entry.label) + ': </strong>' : '')
        + esc(entry.text) + '</li>';
    }).join('');
    return '<aside class="paper-examples" data-paper-examples="1" aria-label="' + esc(heading) + '">'
      + '<p class="paper-examples-head">' + esc(heading) + '</p>'
      + '<ul class="paper-examples-list">' + items + '</ul>'
      + '</aside>';
  }

  function toArrayBufferLike(v) {
    if (!v || typeof v !== 'object') return null;
    if (typeof v.byteLength === 'number' && !v.buffer) return v.byteLength > 0 ? v : null;
    if (v.buffer && typeof v.buffer.byteLength === 'number') {
      var len = typeof v.byteLength === 'number' ? v.byteLength : v.buffer.byteLength;
      if (len <= 0) return null;
      var off = typeof v.byteOffset === 'number' ? v.byteOffset : 0;
      if (off === 0 && len === v.buffer.byteLength) return v.buffer;
      return typeof v.buffer.slice === 'function' ? v.buffer.slice(off, off + len) : v.buffer;
    }
    return null;
  }

  // 2026-11-30: live cross-tab bridge between Collect by sealed QR and an already-open Add up results tab.
  // Uses same-origin BroadcastChannel only (in memory, no network, no disk persistence).
  function listenLiveResults(onZip) {
    if (typeof root.BroadcastChannel !== 'function' || typeof onZip !== 'function') return function () {};
    var ch = null;
    try { ch = new root.BroadcastChannel(LIVE_RESULTS_CHANNEL); } catch (_) { return function () {}; }
    ch.onmessage = function (ev) {
      var msg = ev && ev.data;
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'ping') {
        try { ch.postMessage({ type: 'pong', reqId: msg.reqId }); } catch (_) {}
      } else if (msg.type === 'append-zip' && msg.bytes) {
        var buf = toArrayBufferLike(msg.bytes);
        if (!buf) return;
        var sendAck = function () {
          try { if (ch) ch.postMessage({ type: 'ack', reqId: msg.reqId }); } catch (_) {}
        };
        try {
          var res = onZip({ name: String(msg.name || 'sealed-qr-results.zip').slice(0, 160), bytes: buf });
          if (res && typeof res.then === 'function') {
            res.then(sendAck, function () {});
          } else {
            sendAck();
          }
        } catch (_) {}
      }
    };
    var close = function () { if (ch) { try { ch.close(); } catch (_) {} ch = null; } };
    if (typeof root.addEventListener === 'function') {
      root.addEventListener('pagehide', close);
    }
    return close;
  }

  function sendLiveResults(file) {
    if (typeof root.BroadcastChannel !== 'function' || !file || !file.bytes) return Promise.resolve(false);
    var buf = toArrayBufferLike(file.bytes);
    if (!buf) return Promise.resolve(false);
    return new Promise(function (resolve) {
      var ch = null;
      var done = false;
      var sent = false;
      var reqId = 'qr-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
      var pingTimer = 0;
      var ackTimer = 0;
      var finish = function (ok) {
        if (done) return;
        done = true;
        if (pingTimer) root.clearTimeout(pingTimer);
        if (ackTimer) root.clearTimeout(ackTimer);
        if (ch) { try { ch.close(); } catch (_) {} ch = null; }
        resolve(!!ok);
      };
      try { ch = new root.BroadcastChannel(LIVE_RESULTS_CHANNEL); } catch (_) { finish(false); return; }
      ch.onmessage = function (ev) {
        var msg = ev && ev.data;
        if (!msg || typeof msg !== 'object' || msg.reqId !== reqId) return;
        if (msg.type === 'pong') {
          if (sent) return;
          sent = true;
          if (pingTimer) { root.clearTimeout(pingTimer); pingTimer = 0; }
          try {
            ch.postMessage({ type: 'append-zip', reqId: reqId, name: String(file.name || 'sealed-qr-results.zip').slice(0, 160), bytes: buf });
            ackTimer = root.setTimeout(function () { finish(false); }, 4500);
          } catch (_) { finish(false); }
        } else if (msg.type === 'ack') {
          finish(true);
        }
      };
      try {
        ch.postMessage({ type: 'ping', reqId: reqId });
        pingTimer = root.setTimeout(function () { finish(false); }, 150);
      } catch (_) { finish(false); }
    });
  }

  // Compact live export readiness bar rendered right above .actions-file across makers (Wave 72).
  function formatReadinessBytes(n) {
    var v = Number(n);
    if (!isFinite(v) || v <= 0) return '';
    if (v >= 1024 * 1024) return (v / (1024 * 1024)).toFixed(1) + ' MB';
    return Math.max(1, Math.round(v / 1024)) + ' KB';
  }

  function renderReadinessBar(anchorEl, info) {
    if (!anchorEl || !anchorEl.parentNode || !anchorEl.ownerDocument) return null;
    var doc = anchorEl.ownerDocument;
    var prev = anchorEl.previousElementSibling;
    var bar = (prev && typeof prev.getAttribute === 'function' && prev.getAttribute('data-readiness-bar') === '1') ? prev : null;
    if (!bar) {
      bar = doc.createElement('div');
      bar.className = 'readiness-bar';
      bar.setAttribute('data-readiness-bar', '1');
      bar.setAttribute('data-cvd-cue', 'readiness-bar');
      bar.setAttribute('role', 'status');
      bar.setAttribute('aria-live', 'polite');
      bar.setAttribute('aria-label', 'File readiness summary');
      anchorEl.parentNode.insertBefore(bar, anchorEl);
    }
    if (isCvdPaletteActive(doc)) bar.setAttribute('data-cvd-palette', 'okabe-ito');
    else bar.removeAttribute('data-cvd-palette');
    var cfg = info && typeof info === 'object' ? info : null;
    if (!cfg || cfg.hidden) {
      bar.textContent = '';
      bar.hidden = true;
      return bar;
    }
    var chips = [];
    var sizeTxt = formatReadinessBytes(cfg.bytes);
    chips.push({ text: sizeTxt ? ('Offline .html \u00b7 ' + sizeTxt) : 'Offline .html', accent: false });
    if (cfg.extra && String(cfg.extra).trim()) {
      chips.push({ text: String(cfg.extra).trim(), accent: false });
    }
    var rawLangs = Array.isArray(cfg.homeLanguages) ? cfg.homeLanguages : [];
    var langs = [];
    rawLangs.forEach(function (c) {
      var code = String(c || '').trim().toUpperCase();
      if (code && langs.indexOf(code) < 0) langs.push(code);
    });
    chips.push({
      text: langs.length ? ('English + ' + langs.join(', ')) : 'English only',
      accent: langs.length > 0,
    });
    if (cfg.stationMode) chips.push({ text: 'Station Mode on', accent: true });
    if (cfg.qrSealed) chips.push({ text: 'Sealed QR on', accent: true });
    if (cfg.nonScored) chips.push({ text: 'Non-scored support', accent: false });

    bar.textContent = '';
    bar.hidden = false;
    chips.forEach(function (c) {
      var sp = doc.createElement('span');
      sp.className = 'readiness-chip' + (c.accent ? ' is-accent' : '');
      sp.setAttribute('data-cvd-cue', c.accent ? 'readiness-accent' : 'readiness-info');
      sp.textContent = c.text;
      bar.appendChild(sp);
    });
    return bar;
  }

  // 1-click "Copy activity summary" control shared across Step 3 makers (Wave 87).
  function mountSummaryCopyButton(anchorEl, opts) {
    if (!anchorEl || !anchorEl.parentNode || !anchorEl.ownerDocument) return null;
    var doc = anchorEl.ownerDocument;
    var cfg = opts && typeof opts === 'object' ? opts : {};
    var id = String(cfg.id || 'copy-activity-summary');
    var label = String(cfg.label || 'Copy activity summary');
    var copiedLabel = String(cfg.copiedLabel || 'Copied');
    var copiedSaid = String(cfg.copiedSaid || 'Copied activity summary to clipboard.');
    var failSaid = String(cfg.failSaid || 'Could not copy activity summary on this browser.');
    var btn = doc.getElementById(id);
    var said = doc.getElementById(id + '-said');
    var wrap = doc.getElementById(id + '-row');
    if (said) said.textContent = '';
    if (!btn) {
      wrap = doc.createElement('p');
      wrap.className = 'row';
      wrap.id = id + '-row';
      btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-text btn-small';
      btn.id = id;
      btn.textContent = label;
      btn.setAttribute('data-copy-activity-summary', '1');
      said = doc.createElement('span');
      said.className = 'hint';
      said.id = id + '-said';
      said.setAttribute('role', 'status');
      btn.addEventListener('click', function () {
        var getFn = btn._alloCopyGetText;
        var text = typeof getFn === 'function' ? String(getFn() || '') : '';
        if (!text) return;
        var ann = btn._alloCopyAnnounce;
        var onCopied = function () {
          btn.textContent = copiedLabel;
          root.setTimeout(function () { btn.textContent = label; }, 2000);
          if (said) said.textContent = copiedSaid;
          if (typeof ann === 'function') ann(copiedSaid);
        };
        var execFallback = function () {
          var prevFocus = doc && doc.activeElement;
          var ta = null;
          var ok = false;
          try {
            if (doc.body && typeof doc.execCommand === 'function') {
              ta = doc.createElement('textarea');
              ta.value = text;
              ta.setAttribute('readonly', '');
              ta.style.position = 'fixed';
              ta.style.top = '0';
              ta.style.left = '-9999px';
              ta.style.opacity = '0';
              doc.body.appendChild(ta);
              ta.focus();
              ta.select();
              ok = doc.execCommand('copy');
            }
          } catch (_) {
          } finally {
            if (ta && ta.parentNode) ta.parentNode.removeChild(ta);
            try { if (prevFocus && prevFocus !== doc.body && typeof prevFocus.focus === 'function') prevFocus.focus(); } catch (_) {}
          }
          if (ok) { onCopied(); return; }
          if (said) said.textContent = failSaid;
        };
        try {
          if (root.navigator && root.navigator.clipboard && typeof root.navigator.clipboard.writeText === 'function') {
            root.navigator.clipboard.writeText(text).then(onCopied, execFallback);
          } else {
            execFallback();
          }
        } catch (_) { execFallback(); }
      });
      wrap.appendChild(btn);
      wrap.appendChild(said);
      if (cfg.append) anchorEl.appendChild(wrap);
      else anchorEl.parentNode.insertBefore(wrap, anchorEl.nextSibling);
    }
    btn._alloCopyGetText = typeof cfg.getText === 'function' ? cfg.getText : null;
    btn._alloCopyAnnounce = typeof cfg.announce === 'function' ? cfg.announce : null;
    if (wrap) wrap.hidden = !!cfg.hidden;
    return btn;
  }

  var FAMILY_SUMMARY_COPY = {
    es: {
      dir: 'ltr',
      heading: 'Family Summary / Resumen para la familia',
      about: 'Muestra pr\u00e1ctica reciente en clase y comprobaciones breves. Es una foto del momento para guiar el apoyo, no una calificaci\u00f3n ni una etiqueta.',
      celebrate: 'Elogie el intento, la paciencia y cada paso constante hacia adelante.',
      supportsLabel: 'Apoyos de estudio que ayudaron en la pr\u00e1ctica: ',
      workedExampleNote: 'Us\u00f3 ejemplos resueltos paso a paso durante la pr\u00e1ctica (solo en pr\u00e1ctica, no en comprobaciones).',
    },
    fr: {
      dir: 'ltr',
      heading: 'Family Summary / R\u00e9sum\u00e9 pour la famille',
      about: 'Pr\u00e9sente les exercices r\u00e9cents en classe et de courtes v\u00e9rifications. C\u2019est un aper\u00e7u pour guider le soutien, pas une note ni une \u00e9tiquette.',
      celebrate: 'F\u00e9licitez la pers\u00e9v\u00e9rance, les essais et chaque petit progr\u00e8s r\u00e9gulier.',
      supportsLabel: 'Outils d\u2019aide utilis\u00e9s pendant la pratique : ',
      workedExampleNote: 'A consult\u00e9 des exemples r\u00e9solus \u00e9tape par \u00e9tape pendant la pratique (pratique uniquement, pas dans les v\u00e9rifications).',
    },
    zh: {
      dir: 'ltr',
      heading: 'Family Summary / \u5bb6\u5ead\u6458\u8981',
      about: '\u8fd9\u4efd\u6458\u8981\u8bb0\u5f55\u4e86\u8fd1\u671f\u8bfe\u5802\u7ec3\u4e60\u548c\u7b80\u77ed\u68c0\u6d4b\uff0c\u7528\u4e8e\u6307\u5bfc\u5b66\u4e60\u652f\u6301\uff0c\u4e0d\u662f\u6210\u7ee9\u6216\u6807\u7b7e\u3002',
      celebrate: '\u8bf7\u80af\u5b9a\u5b69\u5b50\u7684\u52aa\u529b\u3001\u8010\u5fc3\u4ee5\u53ca\u6bcf\u4e00\u6b65\u7a33\u6b65\u8fdb\u6b65\u3002',
      supportsLabel: '\u7ec3\u4e60\u4e2d\u4f7f\u7528\u7684\u5b66\u4e60\u652f\u6301\uff1a',
      workedExampleNote: '\u5728\u7ec3\u4e60\u4e2d\u4f7f\u7528\u4e86\u5206\u6b65\u793a\u4f8b\uff08\u4ec5\u9650\u7ec3\u4e60\uff0c\u68c0\u6d4b\u4e2d\u4e0d\u63d0\u4f9b\uff09\u3002',
    },
    ar: {
      dir: 'rtl',
      heading: '\u0645\u0644\u062e\u0635 \u0644\u0644\u0639\u0627\u0626\u0644\u0629 (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)',
      about: '\u064a\u0639\u0631\u0636 \u0647\u0630\u0627 \u0627\u0644\u0645\u0644\u062e\u0635 \u0627\u0644\u062a\u062f\u0631\u064a\u0628\u0627\u062a \u0627\u0644\u0635\u0641\u064a\u0629 \u0627\u0644\u0623\u062e\u064a\u0631\u0629 \u0648\u0627\u0644\u0641\u062d\u0648\u0635\u0627\u062a \u0627\u0644\u0642\u0635\u064a\u0631\u0629 \u0644\u062a\u0648\u062c\u064a\u0647 \u0627\u0644\u062f\u0639\u0645\u060c \u0648\u0644\u064a\u0633 \u062f\u0631\u062c\u0629 \u0623\u0648 \u062a\u0635\u0646\u064a\u0641\u064b\u0627.',
      celebrate: '\u0634\u062c\u0651\u0639\u0648\u0627 \u0627\u0644\u0645\u062d\u0627\u0648\u0644\u0629 \u0648\u0627\u0644\u0635\u0628\u0631 \u0648\u0643\u0644 \u062e\u0637\u0648\u0629 \u062b\u0627\u0628\u062a\u0629 \u0625\u0644\u0649 \u0627\u0644\u0623\u0645\u0627\u0645.',
      supportsLabel: '\u0623\u062f\u0648\u0627\u062a \u0627\u0644\u062f\u0639\u0645 \u0627\u0644\u0645\u0633\u062a\u062e\u062f\u0645\u0629 \u0623\u062b\u0646\u0627\u0621 \u0627\u0644\u062a\u062f\u0631\u064a\u0628: ',
      workedExampleNote: '\u0627\u0633\u062a\u0639\u0627\u0646 \u0628\u0623\u0645\u062b\u0644\u0629 \u0645\u062d\u0644\u0648\u0644\u0629 \u062e\u0637\u0648\u0629 \u0628\u062e\u0637\u0648\u0629 \u0623\u062b\u0646\u0627\u0621 \u0627\u0644\u062a\u062f\u0631\u064a\u0628 (\u0641\u064a \u0627\u0644\u062a\u062f\u0631\u064a\u0628 \u0641\u0642\u0637 \u0648\u0644\u064a\u0633 \u0641\u064a \u0627\u0644\u0641\u062d\u0648\u0635\u0627\u062a).',
    },
    vi: {
      dir: 'ltr',
      heading: 'Family Summary / T\u00f3m t\u1eaft d\u00e0nh cho gia \u0111\u00ecnh',
      about: 'Ghi l\u1ea1i c\u00e1c b\u00e0i luy\u1ec7n t\u1eadp g\u1ea7n \u0111\u00e2y tr\u00ean l\u1edbp v\u00e0 c\u00e1c b\u00e0i ki\u1ec3m tra ng\u1eafn \u0111\u1ec3 h\u1ed7 tr\u1ee3 vi\u1ec7c h\u1ecdc, kh\u00f4ng ph\u1ea3i \u0111i\u1ec3m s\u1ed1 hay g\u1eafn nh\u00e3n.',
      celebrate: 'H\u00e3y khen ng\u1ee3i s\u1ef1 c\u1ed1 g\u1eafng, ki\u00ean tr\u00ec v\u00e0 t\u1eebng b\u01b0\u1edbc ti\u1ebfn v\u1eefng v\u00e0ng c\u1ee7a em.',
      supportsLabel: 'C\u00e1c c\u00f4ng c\u1ee5 h\u1ed7 tr\u1ee3 \u0111\u00e3 d\u00f9ng khi luy\u1ec7n t\u1eadp: ',
      workedExampleNote: '\u0110\u00e3 xem v\u00ed d\u1ee5 h\u01b0\u1edbng d\u1eabn t\u1eebng b\u01b0\u1edbc khi luy\u1ec7n t\u1eadp (ch\u1ec9 c\u00f3 trong b\u00e0i luy\u1ec7n t\u1eadp, kh\u00f4ng c\u00f3 trong b\u00e0i ki\u1ec3m tra).',
    },
    pt: {
      dir: 'ltr',
      heading: 'Family Summary / Resumo para a fam\u00edlia',
      about: 'Mostra pr\u00e1ticas recentes em sala de aula e verifica\u00e7\u00f5es r\u00e1pidas para orientar o apoio, n\u00e3o uma nota nem um r\u00f3tulo.',
      celebrate: 'Elogie a dedica\u00e7\u00e3o, as tentativas e cada passo constante para a frente.',
      supportsLabel: 'Apoios de estudo usados na pr\u00e1tica: ',
      workedExampleNote: 'Usou exemplos resolvidos passo a passo durante a pr\u00e1tica (somente na pr\u00e1tica, n\u00e3o nas verifica\u00e7\u00f5es).',
    },
    so: {
      dir: 'ltr',
      heading: 'Family Summary / Koobidda qoyska',
      about: 'Waxay muujinaysaa tababarkii u dambeeyay ee fasalka iyo hubin gaaban si loo hago taageerada, ma aha darajo ama calaamadayn.',
      celebrate: 'Ammaan isku dayga, dulqaadka, iyo tallaabo kasta oo joogto ah oo horay loo qaado.',
      supportsLabel: 'Qalabka taageerada ee la adeegsaday intii lagu jiray tababarka: ',
      workedExampleNote: 'Waxa la adeegsaday tusaalooyin tallaabo-tallaabo ah intii lagu jiray tababarka (tababarka oo keliya, ma aha hubinta).',
    },
    ht: {
      dir: 'ltr',
      heading: 'Family Summary / Rezime pou fanmi an',
      about: 'Li montre pratik klas ki sot f\u00e8t yo ak ti verifikasyon kout pou gide sip\u00f2 a, pa yon n\u00f2t ni yon etik\u00e8t.',
      celebrate: 'Felisite ef\u00f2 a, pasyans lan, ak chak ti pa ki f\u00e8t pou avanse.',
      supportsLabel: 'Zouti sip\u00f2 ki te ede pandan pratik la: ',
      workedExampleNote: 'Li te s\u00e8vi ak egzanp etap pa etap pandan pratik la (pratik s\u00e8lman, pa nan verifikasyon).',
    },
    sw: {
      dir: 'ltr',
      heading: 'Family Summary / Muhtasari wa familia',
      about: 'Inaonesha mazoezi ya karibuni darasani na ukaguzi mfupi ili kuongoza msaada, si alama wala lebo.',
      celebrate: 'Pongeza bidii, uvumilivu, na kila hatua thabiti ya kusonga mbele.',
      supportsLabel: 'Vifaa vya msaada vilivyotumika wakati wa mazoezi: ',
      workedExampleNote: 'Alitumia mifano iliyotatuliwa hatua kwa hatua wakati wa mazoezi (mazoezi pekee, si kwenye ukaguzi).',
    },
    fa: {
      dir: 'rtl',
      heading: '\u062e\u0644\u0627\u0635\u0647 \u0628\u0631\u0627\u06cc \u062e\u0627\u0646\u0648\u0627\u062f\u0647 (\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc)',
      about: '\u0627\u06cc\u0646 \u062e\u0644\u0627\u0635\u0647 \u062a\u0645\u0631\u06cc\u0646\u200c\u0647\u0627\u06cc \u0627\u062e\u06cc\u0631 \u06a9\u0644\u0627\u0633 \u0648 \u0628\u0631\u0631\u0633\u06cc\u200c\u0647\u0627\u06cc \u06a9\u0648\u062a\u0627\u0647 \u0631\u0627 \u0628\u0631\u0627\u06cc \u0631\u0627\u0647\u0646\u0645\u0627\u06cc\u06cc \u062d\u0645\u0627\u06cc\u062a \u0622\u0645\u0648\u0632\u0634\u06cc \u0646\u0634\u0627\u0646 \u0645\u06cc\u200c\u062f\u0647\u062f\u060c \u0646\u0647 \u0646\u0645\u0631\u0647 \u06cc\u0627 \u0628\u0631\u0686\u0633\u0628.',
      celebrate: '\u062a\u0644\u0627\u0634\u060c \u0635\u0628\u0631 \u0648 \u0647\u0631 \u06af\u0627\u0645 \u067e\u06cc\u0648\u0633\u062a\u0647 \u0631\u0648 \u0628\u0647 \u062c\u0644\u0648 \u0631\u0627 \u062a\u0634\u0648\u06cc\u0642 \u06a9\u0646\u06cc\u062f.',
      supportsLabel: '\u0627\u0628\u0632\u0627\u0631\u0647\u0627\u06cc \u06a9\u0645\u06a9\u06cc \u0627\u0633\u062a\u0641\u0627\u062f\u0647\u200c\u0634\u062f\u0647 \u062f\u0631 \u062a\u0645\u0631\u06cc\u0646: ',
      workedExampleNote: '\u062f\u0631 \u062d\u06cc\u0646 \u062a\u0645\u0631\u06cc\u0646 \u0627\u0632 \u0646\u0645\u0648\u0646\u0647\u200c\u0647\u0627\u06cc \u062d\u0644\u200c\u0634\u062f\u0647 \u06af\u0627\u0645\u200c\u0628\u0647\u200c\u06af\u0627\u0645 \u0627\u0633\u062a\u0641\u0627\u062f\u0647 \u06a9\u0631\u062f (\u0641\u0642\u0637 \u062f\u0631 \u062a\u0645\u0631\u06cc\u0646\u060c \u0646\u0647 \u062f\u0631 \u0628\u0631\u0631\u0633\u06cc\u200c\u0647\u0627).',
    },
    ln: {
      dir: 'ltr',
      heading: 'Family Summary / Lisolo na mokuse mpo na libota',
      about: 'Ezali kolakisa mosala ya komesana oyo esalemaki na kelasi mik\u0254l\u0254 oyo eleki mpe botali ya mokuse. Ezali lokola f\u0254t\u0254 ya lelo mpo na kosalisa ndenge ya kopesa lisungi; ezali noti te mpe elembo ya kotya na mwana te.',
      celebrate: 'Kumis\u00e1 komeka na ye, motema molai na ye, mpe litambe mokomoko oyo azali kosala mpo na kokende liboso.',
      supportsLabel: 'Bisaleli ya lisungi oyo esalisaki na nt\u00e1ngo ya komesana: ',
      workedExampleNote: 'Asalelaki bandakisa oyo esalami litambe na litambe na nt\u00e1ngo ya komesana (kaka na komesana, na botali te).'
    },
    rw: {
      dir: 'ltr',
      heading: 'Family Summary / Incamake igenewe umuryango',
      about: 'Yerekana imyitozo iherutse gukorerwa mu ishuri n\'amagenzura magufi. Ni ifoto y\'uko ibintu bimeze ubu, igamije kuyobora ubufasha; si amanota kandi si ikirango cy\'umwana.',
      celebrate: 'Shimira umwana ku bwo kugerageza, kwihangana, na buri ntambwe ihamye ateye imbere.',
      supportsLabel: 'Ubufasha bwamufashije mu myitozo: ',
      workedExampleNote: 'Yakoresheje ingero zisobanuye intambwe ku yindi mu gihe cy\'imyitozo (mu myitozo gusa, si mu igenzura).'
    },
    rn: {
      dir: 'ltr',
      heading: 'Family Summary / Incamake yagenewe umuryango',
      about: 'Yerekana imyimenyerezo iheruka gukorerwa mw\'ishure n\'amasuzuma matoyi. Ni ifoto y\'ingene ibintu vyifashe ubu, igamije kuyobora imfashanyo; si amanota kandi si ikiranga c\'umwana.',
      celebrate: 'Shimira umwana kubera kugerageza, ukwihangana, n\'intambwe yose ihamye atera imbere.',
      supportsLabel: 'Imfashanyo zamufashije mu myimenyerezo: ',
      workedExampleNote: 'Yakoresheje uturorero dusobanuye intambwe ku yindi mu gihe c\'imyimenyerezo (mu myimenyerezo gusa, si mu masuzuma).'
    },
    ps: {
      dir: 'rtl',
      heading: '\u062f \u06a9\u0648\u0631\u0646\u06cd \u0644\u067e\u0627\u0631\u0647 \u0644\u0646\u0689\u06cc\u0632 (\u067e\u069a\u062a\u0648)',
      about: '\u062f\u0627 \u0644\u0646\u0689\u06cc\u0632 \u067e\u0647 \u067c\u0648\u0644\u06ab\u064a \u06a9\u06d0 \u0648\u0631\u0648\u0633\u062a\u064a \u062a\u0645\u0631\u06cc\u0646\u0648\u0646\u0647 \u0627\u0648 \u0644\u0646\u0689\u06d0 \u06a9\u062a\u0646\u06d0 \u069a\u064a\u064a \u062a\u0631\u0685\u0648 \u062f \u0645\u0631\u0633\u062a\u06d0 \u0644\u067e\u0627\u0631\u0647 \u0644\u0627\u0631 \u0648\u069a\u064a\u064a\u060c \u0646\u0647 \u0646\u0645\u0631\u0647 \u062f\u0647 \u0627\u0648 \u0646\u0647 \u067c\u0627\u067e\u0647.',
      celebrate: '\u0647\u0685\u0647\u060c \u0635\u0628\u0631 \u0627\u0648 \u0645\u062e \u062a\u0647 \u0647\u0631 \u0645\u0646\u0638\u0645 \u06ab\u0627\u0645 \u0648\u0633\u062a\u0627\u06cc\u0626.',
      supportsLabel: '\u062f \u0632\u062f\u0647 \u06a9\u0693\u06d0 \u0645\u0631\u0633\u062a\u0646\u062f\u0648\u06cc\u0647 \u0648\u0633\u0627\u06cc\u0644 \u0686\u06d0 \u067e\u0647 \u062a\u0645\u0631\u06cc\u0646 \u06a9\u06d0 \u06cc\u06d0 \u0645\u0631\u0633\u062a\u0647 \u0648\u06a9\u0693\u0647: ',
      workedExampleNote: '\u062f \u062a\u0645\u0631\u06cc\u0646 \u067e\u0631 \u0645\u0647\u0627\u0644 \u06cc\u06d0 \u06ab\u0627\u0645 \u067e\u0647 \u06ab\u0627\u0645 \u062d\u0644 \u0634\u0648\u064a \u0645\u062b\u0627\u0644\u0648\u0646\u0647 \u0648\u06a9\u0627\u0631\u0648\u0644 (\u06cc\u0648\u0627\u0632\u06d0 \u067e\u0647 \u062a\u0645\u0631\u06cc\u0646 \u06a9\u06d0\u060c \u0646\u0647 \u067e\u0647 \u06a9\u062a\u0646\u0648 \u06a9\u06d0).'
    },
    uk: {
      dir: 'ltr',
      heading: "Family Summary / Підсумок для родини",
      about: "Показує нещодавню практику в класі та короткі перевірки. Це орієнтир для підтримки навчання, а не оцінка чи ярлик.",
      celebrate: "Хваліть за старання, терпіння і кожен упевнений крок уперед.",
      supportsLabel: "Навчальні опори, які допомогли під час практики: ",
      workedExampleNote: "Використовував(ла) покрокові приклади під час практики (лише в практиці, не на перевірках).",
    },
    ru: {
      dir: 'ltr',
      heading: "Family Summary / Сводка для семьи",
      about: "Показывает недавнюю практику в классе и короткие проверки. Это ориентир для поддержки обучения, а не оценка и не ярлык.",
      celebrate: "Хвалите за попытки, терпение и каждый уверенный шаг вперёд.",
      supportsLabel: "Учебные опоры, которые помогли во время практики: ",
      workedExampleNote: "Использовал(а) пошаговые примеры во время практики (только в практике, не на проверках).",
    },
    hi: {
      dir: 'ltr',
      heading: "Family Summary / परिवार के लिए सारांश",
      about: "यह कक्षा के हालिया अभ्यास और छोटी जाँच को दिखाता है। यह सहायता तय करने की झलक है, कोई अंक या लेबल नहीं।",
      celebrate: "कोशिश, धैर्य और आगे बढ़ने के हर छोटे कदम की सराहना करें।",
      supportsLabel: "अभ्यास में मदद करने वाले अध्ययन साधन: ",
      workedExampleNote: "अभ्यास के दौरान चरण-दर-चरण हल किए गए उदाहरण देखे (केवल अभ्यास में, जाँच में नहीं)।",
    },
    bn: {
      dir: 'ltr',
      heading: "Family Summary / পরিবারের জন্য সারসংক্ষেপ",
      about: "এতে শ্রেণিকক্ষের সাম্প্রতিক অনুশীলন ও সংক্ষিপ্ত যাচাই দেখানো হয়েছে। এটি শেখার সহায়তার দিকনির্দেশনা, কোনো নম্বর বা তকমা নয়।",
      celebrate: "চেষ্টা, ধৈর্য এবং সামনে এগিয়ে যাওয়ার প্রতিটি ছোট পদক্ষেপের প্রশংসা করুন।",
      supportsLabel: "অনুশীলনে সহায়ক শেখার উপকরণ: ",
      workedExampleNote: "অনুশীলনের সময় ধাপে ধাপে সমাধান করা উদাহরণ দেখেছে (শুধু অনুশীলনে, যাচাইয়ে নয়)।",
    },
    ur: {
      dir: 'rtl',
      heading: "خاندان کے لیے خلاصہ (اردو)",
      about: "یہ کلاس کی حالیہ مشق اور مختصر جانچ کو دکھاتا ہے۔ یہ سیکھنے میں مدد کے لیے ایک جھلک ہے، کوئی نمبر یا لیبل نہیں۔",
      celebrate: "کوشش، صبر اور آگے بڑھنے کے ہر مستقل قدم کی تعریف کریں۔",
      supportsLabel: "مشق کے دوران مدد دینے والے تعلیمی ذرائع: ",
      workedExampleNote: "مشق کے دوران مرحلہ وار حل شدہ مثالیں دیکھیں (صرف مشق میں، جانچ میں نہیں)۔",
    },
    ne: {
      dir: 'ltr',
      heading: "Family Summary / परिवारका लागि सारांश",
      about: "यसमा कक्षाको हालैको अभ्यास र छोटो जाँच देखाइएको छ। यो सहयोगको मार्गदर्शनका लागि झलक हो, अंक वा चिनारी होइन।",
      celebrate: "प्रयास, धैर्य र अगाडि बढ्ने हरेक सानो कदमको प्रशंसा गर्नुहोस्।",
      supportsLabel: "अभ्यासमा मद्दत गर्ने अध्ययन साधनहरू: ",
      workedExampleNote: "अभ्यासका बेला चरणबद्ध उदाहरणहरू प्रयोग गरियो (अभ्यासमा मात्र, जाँचमा होइन)।",
    },
    ko: {
      dir: 'ltr',
      heading: "Family Summary / 가족 요약",
      about: "최근 수업 연습과 짧은 확인 활동을 보여 줍니다. 학습 지원을 돕기 위한 참고 자료이며 성적이나 평가 등급이 아닙니다.",
      celebrate: "시도하는 마음, 끈기, 그리고 꾸준히 나아가는 한 걸음 한 걸음을 칭찬해 주세요.",
      supportsLabel: "연습에 도움이 된 학습 지원 도구: ",
      workedExampleNote: "연습 중 단계별 풀이 예시를 활용했습니다(연습 전용이며 확인 평가에서는 제공되지 않습니다).",
    },
    tl: {
      dir: 'ltr',
      heading: "Family Summary / Buod para sa pamilya",
      about: "Ipinapakita nito ang kamakailang pagsasanay sa klase at maiikling pagsusuri. Gabay ito sa pagsuporta sa pagkatuto, hindi marka o tatak.",
      celebrate: "Purihin ang pagsubok, pagtitiyaga, at bawat matatag na hakbang pasulong.",
      supportsLabel: "Mga tulong sa pag-aaral na ginamit sa pagsasanay: ",
      workedExampleNote: "Gumamit ng sunod-sunod na halimbawa sa pagsasanay (para sa pagsasanay lang, hindi sa pagsusuri).",
    },
  };

  function formatFamilySummaryLines(langCode, opts) {
    var code = String(langCode == null ? '' : langCode).trim().toLowerCase().split(/[-_]/)[0];
    if (!code || !Object.prototype.hasOwnProperty.call(FAMILY_SUMMARY_COPY, code)) return [];
    var pack = FAMILY_SUMMARY_COPY[code];
    var o = opts && typeof opts === 'object' ? opts : {};
    var lines = [pack.heading, pack.about, pack.celebrate];
    var rawSups = Array.isArray(o.supports) ? o.supports : [];
    var seen = Object.create(null);
    var labels = [];
    var hasWorkedEx = !!o.hasWorkedExample;
    rawSups.forEach(function (item) {
      var clean = String(item || '').replace(/\s+/g, ' ').trim();
      if (!clean) return;
      if (/worked\s*example/i.test(clean)) hasWorkedEx = true;
      var k = clean.toLowerCase();
      if (seen[k]) return;
      seen[k] = true;
      labels.push(clean);
    });
    if ((hasWorkedEx || labels.length) && pack.supportsLabel) {
      var bits = [];
      if (hasWorkedEx && pack.workedExampleNote) bits.push(pack.workedExampleNote);
      if (labels.length) bits.push(labels.slice(0, 5).join(', '));
      lines.push(pack.supportsLabel + bits.join(' \u00b7 '));
    }
    return lines;
  }

  var BILINGUAL_PRINT_DIRECTIONS_CSS = '.ws-bilingual-box{margin:8px 0 12px;padding:8px 10px;border:1.5px solid #000000;border-left:4px solid #000000;background:#ffffff;color:#000000;break-inside:avoid;page-break-inside:avoid}'
    + '.ws-bilingual-box[dir="rtl"]{direction:rtl;text-align:right;border-left:1.5px solid #000000;border-right:4px solid #000000}'
    + '.ws-bilingual-head{margin:0 0 3px;font-weight:700;font-size:max(12pt,1em);line-height:1.5;overflow-wrap:anywhere;color:#000000}'
    + '.ws-bilingual-text{margin:0;font-size:max(12pt,1em);line-height:1.5;overflow-wrap:anywhere;color:#000000}';

  var BILINGUAL_PRINT_DIRECTIONS = {
    math: {
      es: { heading: 'Instrucciones (Espa\u00f1ol)', text: 'Resuelve cada problema de matem\u00e1ticas en orden con claridad. Si es una comprobaci\u00f3n con tiempo, trabaja a paso constante hasta que termine el tiempo.' },
      fr: { heading: 'Consignes (Fran\u00e7ais)', text: 'R\u00e9sous chaque calcul dans l\u2019ordre et \u00e9cris ta r\u00e9ponse clairement. Si l\u2019exercice est chronom\u00e9tr\u00e9, travaille r\u00e9guli\u00e8rement jusqu\u2019\u00e0 la fin du temps.' },
      zh: { heading: '\u6570\u5b66\u7ec3\u4e60\u8bf4\u660e\uff08\u7b80\u4f53\u4e2d\u6587\uff09', text: '\u8bf7\u6309\u987a\u5e8f\u6e05\u6670\u5730\u5b8c\u6210\u6bcf\u9053\u6570\u5b66\u9898\u3002\u5982\u679c\u662f\u8ba1\u65f6\u6d4b\u9a8c\uff0c\u8bf7\u4fdd\u6301\u7a33\u5b9a\u8282\u594f\u76f4\u5230\u65f6\u95f4\u7ed3\u675f\u3002' },
      ar: { heading: '\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)', text: '\u062d\u0644\u0651 \u0643\u0644 \u0645\u0633\u0623\u0644\u0629 \u062d\u0633\u0627\u0628\u064a\u0629 \u0628\u0627\u0644\u062a\u0631\u062a\u064a\u0628 \u0648\u0627\u0643\u062a\u0628 \u0625\u062c\u0627\u0628\u062a\u0643 \u0628\u0648\u0636\u0648\u062d. \u0625\u0630\u0627 \u0643\u0627\u0646 \u0627\u0644\u0641\u062d\u0635 \u0645\u0648\u0642\u0648\u062a\u064b\u0627\u060c \u0641\u0627\u0639\u0645\u0644 \u0628\u062b\u0628\u0627\u062a \u062d\u062a\u0649 \u064a\u0646\u062a\u0647\u064a \u0627\u0644\u0648\u0642\u062a.' },
      vi: { heading: 'H\u01b0\u1edbng d\u1eabn (Ti\u1ebfng Vi\u1ec7t)', text: 'Gi\u1ea3i t\u1eebng b\u00e0i to\u00e1n theo th\u1ee9 t\u1ef1 v\u00e0 vi\u1ebft r\u00f5 \u0111\u00e1p \u00e1n. N\u1ebfu l\u00e0 b\u00e0i ki\u1ec3m tra t\u00ednh gi\u1edd, l\u00e0m \u0111\u1ec1u tay \u0111\u1ebfn khi h\u1ebft gi\u1edd.' },
      pt: { heading: 'Instru\u00e7\u00f5es (Portugu\u00eas)', text: 'Resolva cada problema de matem\u00e1tica em ordem com clareza. Se for cronometrado, trabalhe em ritmo constante at\u00e9 o tempo acabar.' },
      so: { heading: 'Tilmaamaha (Soomaali)', text: 'Si nadiif ah u xalli xisaab kasta siday u kala horreeyaan. Haddii wakhti xaddidan jiro, si deggan oo joogto ah u shaqee ilaa wakhtigu dhammaado.' },
      ht: { heading: 'Enstriksyon (Krey\u00f2l Ayisyen)', text: 'Rezoud chak pwobl\u00e8m matematik nan l\u00f2d epi ekri repons ou kl\u00e8. Si li gen tan limite, travay ak yon ritm regilye jiskaske tan an fini.' },
      sw: { heading: 'Maelekezo (Kiswahili)', text: 'Kokotoa kila swali la hesabu kwa mpangilio na uandike jibu kwa uwazi. Kama kuna muda maalum, fanya kwa utulivu hadi muda uishe.' },
      fa: { heading: '\u0631\u0627\u0647\u0646\u0645\u0627 (\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc)', text: '\u0647\u0631 \u0645\u0633\u0626\u0644\u0647 \u0631\u06cc\u0627\u0636\u06cc \u0631\u0627 \u0628\u0647 \u062a\u0631\u062a\u06cc\u0628 \u0648 \u0628\u0627 \u062e\u0637 \u062e\u0648\u0627\u0646\u0627 \u062d\u0644 \u06a9\u0646\u06cc\u062f. \u0627\u06af\u0631 \u0632\u0645\u0627\u0646\u200c\u062f\u0627\u0631 \u0627\u0633\u062a\u060c \u0628\u0627 \u0631\u0648\u0646\u062f \u067e\u06cc\u0648\u0633\u062a\u0647 \u062a\u0627 \u067e\u0627\u06cc\u0627\u0646 \u0632\u0645\u0627\u0646 \u0627\u062f\u0627\u0645\u0647 \u062f\u0647\u06cc\u062f.' },
      ln: { heading: 'Malako (Ling\u00e1la)', text: 'Sal\u00e1 motuna mokomoko ya matematiki na mol\u0254ng\u0254 mpe kom\u00e1 eyano na yo polele. Soki nt\u00e1ngo ezali na ndelo, sal\u00e1 na mbangu moko kino nt\u00e1ngo esila.' },
      rw: { heading: 'Amabwiriza (Ikinyarwanda)', text: 'Kemura buri kibazo cy\'imibare ukurikije uko bikurikirana, kandi wandike igisubizo cyawe neza. Niba ari igenzura rifite igihe, kora ku muvuduko udahinduka kugeza igihe kirangiye.' },
      rn: { heading: 'Amabwirizwa (Ikirundi)', text: 'Torera umuti ikibazo c\'imibare cose ukurikije urutonde, kandi wandike inyishu yawe neza. Nimba ari isuzuma rifise umwanya ntarengwa, kora ku muvuduko udahinduka gushika umwanya uheze.' },
      ps: { heading: '\u0644\u0627\u0631\u069a\u0648\u0648\u0646\u06d0 (\u067e\u069a\u062a\u0648)', text: '\u062f \u0631\u06cc\u0627\u0636\u064a \u0647\u0631\u0647 \u0645\u0633\u0626\u0644\u0647 \u067e\u0647 \u062a\u0631\u062a\u06cc\u0628 \u0633\u0631\u0647 \u0627\u0648 \u067e\u0647 \u0631\u0648\u069a\u0627\u0646\u0647 \u0689\u0648\u0644 \u062d\u0644 \u06a9\u0693\u0626. \u06a9\u0647 \u0648\u062e\u062a \u0648\u0631\u062a\u0647 \u067c\u0627\u06a9\u0644 \u0634\u0648\u06cc \u0648\u064a\u060c \u067e\u0647 \u06cc\u0648 \u0634\u0627\u0646 \u0631\u0641\u062a\u0627\u0631 \u06a9\u0627\u0631 \u062a\u0647 \u062f\u0648\u0627\u0645 \u0648\u0631\u06a9\u0693\u0626 \u062a\u0631 \u0647\u063a\u0647 \u0686\u06d0 \u0648\u062e\u062a \u067e\u0627\u06cc \u062a\u0647 \u0648\u0631\u0633\u06d0\u0696\u064a.' },
      uk: { heading: "Вказівки (Українська)", text: "Розв’язуй кожну математичну задачу по порядку й записуй відповідь чітко. Якщо є обмеження часу, працюй у спокійному ритмі до завершення часу." },
      ru: { heading: "Инструкции (Русский)", text: "Решай каждую математическую задачу по порядку и записывай ответ чётко. Если время ограничено, работай в ровном темпе до конца времени." },
      hi: { heading: "निर्देश (हिन्दी)", text: "हर गणित का सवाल क्रम से और साफ़-साफ़ हल करो। अगर समय तय है, तो समय पूरा होने तक समान गति से काम करते रहो।" },
      bn: { heading: "নির্দেশনা (বাংলা)", text: "প্রতিটি গণিতের সমস্যা ক্রম অনুযায়ী পরিষ্কার করে সমাধান করো। সময় নির্দিষ্ট থাকলে সময় শেষ না হওয়া পর্যন্ত স্থির গতিতে কাজ করো।" },
      ur: { heading: "ہدایات (اردو)", text: "ریاضی کا ہر سوال ترتیب اور صفائی سے حل کرو۔ اگر وقت مقرر ہے تو وقت ختم ہونے تک یکساں رفتار سے کام جاری رکھو۔" },
      ne: { heading: "निर्देशन (नेपाली)", text: "हरेक गणितको प्रश्न क्रमशः र सफासँग हल गर। समय तोकिएको भए समय सकिँदासम्म एउटै गतिमा काम गर्दै जाऊ।" },
      ko: { heading: "안내 (한국어)", text: "각 수학 문제를 순서대로 또렷하게 풀어 보세요. 제한 시간이 있다면 시간이 끝날 때까지 일정한 속도로 풀어 주세요." },
      tl: { heading: "Mga tagubilin (Tagalog)", text: "Sagutin nang sunod-sunod at malinaw ang bawat tanong sa matematika. Kung may takdang oras, magtuloy-tuloy sa maayos na bilis hanggang matapos ang oras." }
    },
    read_along: {
      es: { heading: 'Instrucciones (Espa\u00f1ol)', text: 'Lee el texto en voz alta o en silencio, usa las notas de lectura cuando las necesites y responde cada pregunta con oraciones completas.' },
      fr: { heading: 'Consignes (Fran\u00e7ais)', text: 'Lis le texte \u00e0 voix haute ou en silence, utilise les notes de lecture au besoin et r\u00e9ponds aux questions par des phrases compl\u00e8tes.' },
      zh: { heading: '\u9605\u8bfb\u8bf4\u660e\uff08\u7b80\u4f53\u4e2d\u6587\uff09', text: '\u8bf7\u6717\u8bfb\u6216\u9ed8\u8bfb\u77ed\u6587\uff0c\u6309\u9700\u4f7f\u7528\u9605\u8bfb\u63d0\u793a\uff0c\u5e76\u7528\u5b8c\u6574\u7684\u53e5\u5b50\u56de\u7b54\u95ee\u9898\u3002' },
      ar: { heading: '\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)', text: '\u0627\u0642\u0631\u0623 \u0627\u0644\u0646\u0635 \u0628\u0635\u0648\u062a \u0645\u0633\u0645\u0648\u0639 \u0623\u0648 \u0628\u0647\u062f\u0648\u0621\u060c \u0648\u0627\u0633\u062a\u0639\u0646 \u0628\u0645\u0644\u0627\u062d\u0638\u0627\u062a \u0627\u0644\u0642\u0631\u0627\u0621\u0629 \u0639\u0646\u062f \u0627\u0644\u062d\u0627\u062c\u0629\u060c \u062b\u0645 \u0623\u062c\u0628 \u0639\u0646 \u0627\u0644\u0623\u0633\u0626\u0644\u0629 \u0628\u062c\u0645\u0644 \u0643\u0627\u0645\u0644\u0629.' },
      vi: { heading: 'H\u01b0\u1edbng d\u1eabn (Ti\u1ebfng Vi\u1ec7t)', text: '\u0110\u1ecdc to ho\u1eb7c \u0111\u1ecdc th\u1ea7m \u0111o\u1ea1n v\u0103n, s\u1eed d\u1ee5ng ghi ch\u00fa \u0111\u1ecdc khi c\u1ea7n v\u00e0 tr\u1ea3 l\u1eddi c\u00e1c c\u00e2u h\u1ecfi b\u1eb1ng c\u00e2u ho\u00e0n ch\u1ec9nh.' },
      pt: { heading: 'Instru\u00e7\u00f5es (Portugu\u00eas)', text: 'Leia o texto em voz alta ou em sil\u00eancio, use as notas de leitura quando precisar e responda \u00e0s perguntas com frases completas.' },
      so: { heading: 'Tilmaamaha (Soomaali)', text: 'Qoraalka kor u akhri ama si aamusan u akhri, adeegso qoraallada caawinta haddii loo baahdo, kaddibna ku jawaab weero dhammaystiran.' },
      ht: { heading: 'Enstriksyon (Krey\u00f2l Ayisyen)', text: 'Li t\u00e8ks la awotvwa oswa an silans, s\u00e8vi ak n\u00f2t lekti yo l\u00e8 ou bezwen, epi reponn kesyon yo ak fraz konpl\u00e8.' },
      sw: { heading: 'Maelekezo (Kiswahili)', text: 'Soma kifungu kwa sauti au kimya kimya, tumia maelezo ya usomaji inapohitajika, kisha jibu maswali kwa sentensi kamili.' },
      fa: { heading: '\u0631\u0627\u0647\u0646\u0645\u0627 (\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc)', text: '\u0645\u062a\u0646 \u0631\u0627 \u0628\u0627 \u0635\u062f\u0627\u06cc \u0628\u0644\u0646\u062f \u06cc\u0627 \u062f\u0631 \u0633\u06a9\u0648\u062a \u0628\u062e\u0648\u0627\u0646\u06cc\u062f\u060c \u062f\u0631 \u0635\u0648\u0631\u062a \u0646\u06cc\u0627\u0632 \u0627\u0632 \u06cc\u0627\u062f\u062f\u0627\u0634\u062a\u200c\u0647\u0627\u06cc \u062e\u0648\u0627\u0646\u062f\u0646 \u06a9\u0645\u06a9 \u0628\u06af\u06cc\u0631\u06cc\u062f \u0648 \u0628\u0647 \u067e\u0631\u0633\u0634\u200c\u0647\u0627 \u0628\u0627 \u062c\u0645\u0644\u0647\u200c\u0647\u0627\u06cc \u06a9\u0627\u0645\u0644 \u067e\u0627\u0633\u062e \u062f\u0647\u06cc\u062f.' },
      ln: { heading: 'Malako (Ling\u00e1la)', text: 'T\u00e1ng\u00e1 lisolo na mongongo makasi to na motema, salel\u00e1 makomi ya lisungi ya bot\u00e1ngi soki osengeli, mpe yanol\u00e1 motuna mokomoko na bafraze mobimba.' },
      rw: { heading: 'Amabwiriza (Ikinyarwanda)', text: 'Soma umwandiko mu ijwi riranguruye cyangwa bucece, ukoreshe inyandiko zifasha gusoma igihe uzikeneye, kandi usubize buri kibazo mu nteruro zuzuye.' },
      rn: { heading: 'Amabwirizwa (Ikirundi)', text: 'Soma igisomwa n\'ijwi rirenga canke ucecetse, ukoreshe inyandiko zifasha gusoma igihe uzikeneye, kandi wishure ikibazo cose mu nteruro zuzuye.' },
      ps: { heading: '\u0644\u0627\u0631\u069a\u0648\u0648\u0646\u06d0 (\u067e\u069a\u062a\u0648)', text: '\u0645\u062a\u0646 \u067e\u0647 \u0644\u0648\u0693 \u063a\u0696 \u06cc\u0627 \u067e\u0647 \u0686\u0648\u067e\u062a\u06cc\u0627 \u0633\u0631\u0647 \u0648\u0644\u0648\u0644\u0626\u060c \u06a9\u0644\u0647 \u0686\u06d0 \u0627\u0693\u062a\u06cc\u0627 \u0648\u064a \u062f \u0644\u0648\u0633\u062a\u0644\u0648 \u06cc\u0627\u062f\u069a\u062a\u0648\u0646\u0647 \u0648\u06a9\u0627\u0631\u0648\u0626\u060c \u0627\u0648 \u0647\u0631\u06d0 \u067e\u0648\u069a\u062a\u0646\u06d0 \u062a\u0647 \u067e\u0647 \u0628\u0634\u067e\u0693\u0648 \u062c\u0645\u0644\u0648 \u0681\u0648\u0627\u0628 \u0648\u0631\u06a9\u0693\u0626.' },
      uk: { heading: "Вказівки (Українська)", text: "Прочитай текст уголос або про себе, за потреби скористайся нотатками для читання та дай відповіді повними реченнями." },
      ru: { heading: "Инструкции (Русский)", text: "Прочитай текст вслух или про себя, при необходимости используй заметки для чтения и ответь на вопросы полными предложениями." },
      hi: { heading: "निर्देश (हिन्दी)", text: "पाठ को ज़ोर से या मन में पढ़ो, ज़रूरत पड़ने पर पढ़ने के नोट्स का उपयोग करो और हर सवाल का जवाब पूरे वाक्य में दो।" },
      bn: { heading: "নির্দেশনা (বাংলা)", text: "লেখাটি জোরে বা মনে মনে পড়ো, প্রয়োজনে পড়ার নোট ব্যবহার করো এবং প্রতিটি প্রশ্নের উত্তর পূর্ণ বাক্যে লেখো।" },
      ur: { heading: "ہدایات (اردو)", text: "متن کو بلند آواز میں یا دل میں پڑھو، ضرورت پڑنے پر پڑھنے کے نوٹس استعمال کرو اور ہر سوال کا جواب مکمل جملوں میں دو۔" },
      ne: { heading: "निर्देशन (नेपाली)", text: "पाठलाई ठूलो स्वरमा वा मनमनै पढ, आवश्यक परे पढाइका टिपोट प्रयोग गर अनि हरेक प्रश्नको उत्तर पूरा वाक्यमा लेख।" },
      ko: { heading: "안내 (한국어)", text: "글을 소리 내어 읽거나 눈으로 읽고, 필요할 때 읽기 메모를 참고하여 각 질문에 완전한 문장으로 답해 보세요." },
      tl: { heading: "Mga tagubilin (Tagalog)", text: "Basahin ang teksto nang malakas o nang tahimik, gamitin ang mga tala sa pagbasa kung kailangan, at sagutin ang bawat tanong nang buong pangungusap." }
    },
    read_along_check: {
      es: { heading: 'Instrucciones (Espa\u00f1ol)', text: 'Lee el texto con atenci\u00f3n y responde cada pregunta por tu cuenta con oraciones completas.' },
      fr: { heading: 'Consignes (Fran\u00e7ais)', text: 'Lis le texte attentivement et r\u00e9ponds \u00e0 chaque question en autonomie par des phrases compl\u00e8tes.' },
      zh: { heading: '\u9605\u8bfb\u8bf4\u660e\uff08\u7b80\u4f53\u4e2d\u6587\uff09', text: '\u8bf7\u4ed4\u7ec6\u9605\u8bfb\u77ed\u6587\uff0c\u72ec\u7acb\u7528\u5b8c\u6574\u7684\u53e5\u5b50\u56de\u7b54\u6bcf\u9053\u95ee\u9898\u3002' },
      ar: { heading: '\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)', text: '\u0627\u0642\u0631\u0623 \u0627\u0644\u0646\u0635 \u0628\u0639\u0646\u0627\u064a\u0629 \u0648\u0623\u062c\u0628 \u0639\u0646 \u0643\u0644 \u0633\u0624\u0627\u0644 \u0628\u0645\u0641\u0631\u062f\u0643 \u0648\u0628\u062c\u0645\u0644 \u0643\u0627\u0645\u0644\u0629.' },
      vi: { heading: 'H\u01b0\u1edbng d\u1eabn (Ti\u1ebfng Vi\u1ec7t)', text: '\u0110\u1ecdc k\u1ef9 \u0111o\u1ea1n v\u0103n v\u00e0 t\u1ef1 tr\u1ea3 l\u1eddi t\u1eebng c\u00e2u h\u1ecfi b\u1eb1ng c\u00e2u ho\u00e0n ch\u1ec9nh.' },
      pt: { heading: 'Instru\u00e7\u00f5es (Portugu\u00eas)', text: 'Leia o texto com aten\u00e7\u00e3o e responda a cada pergunta por conta pr\u00f3pria com frases completas.' },
      so: { heading: 'Tilmaamaha (Soomaali)', text: 'Si taxaddar leh u akhri qoraalka oo si madax-bannaan su\u2019aal kasta ugu jawaab weero dhammaystiran.' },
      ht: { heading: 'Enstriksyon (Krey\u00f2l Ayisyen)', text: 'Li t\u00e8ks la av\u00e8k atansyon epi reponn chak kesyon pou kont ou ak fraz konpl\u00e8.' },
      sw: { heading: 'Maelekezo (Kiswahili)', text: 'Soma kifungu kwa makini kisha jibu kila swali kwa kujitegemea kwa sentensi kamili.' },
      fa: { heading: '\u0631\u0627\u0647\u0646\u0645\u0627 (\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc)', text: '\u0645\u062a\u0646 \u0631\u0627 \u0628\u0627 \u062f\u0642\u062a \u0628\u062e\u0648\u0627\u0646\u06cc\u062f \u0648 \u0628\u0647\u200c\u0635\u0648\u0631\u062a \u0645\u0633\u062a\u0642\u0644 \u0628\u0647 \u0647\u0631 \u067e\u0631\u0633\u0634 \u0628\u0627 \u062c\u0645\u0644\u0647\u200c\u0647\u0627\u06cc \u06a9\u0627\u0645\u0644 \u067e\u0627\u0633\u062e \u062f\u0647\u06cc\u062f.' },
      ln: { heading: 'Malako (Ling\u00e1la)', text: 'T\u00e1ng\u00e1 lisolo mal\u00e1mu mpe yanol\u00e1 motuna mokomoko yo moko na bafraze mobimba.' },
      rw: { heading: 'Amabwiriza (Ikinyarwanda)', text: 'Soma umwandiko witonze, maze usubize buri kibazo wenyine mu nteruro zuzuye.' },
      rn: { heading: 'Amabwirizwa (Ikirundi)', text: 'Soma igisomwa witonze, maze wishure ikibazo cose wenyene mu nteruro zuzuye.' },
      ps: { heading: '\u0644\u0627\u0631\u069a\u0648\u0648\u0646\u06d0 (\u067e\u069a\u062a\u0648)', text: '\u0645\u062a\u0646 \u067e\u0647 \u067e\u0627\u0645 \u0633\u0631\u0647 \u0648\u0644\u0648\u0644\u0626 \u0627\u0648 \u0647\u0631\u06d0 \u067e\u0648\u069a\u062a\u0646\u06d0 \u062a\u0647 \u067e\u062e\u067e\u0644\u0647 \u067e\u0647 \u0628\u0634\u067e\u0693\u0648 \u062c\u0645\u0644\u0648 \u0681\u0648\u0627\u0628 \u0648\u0631\u06a9\u0693\u0626.' },
      uk: { heading: "Вказівки (Українська)", text: "Уважно прочитай текст і самостійно дай відповідь на кожне запитання повними реченнями." },
      ru: { heading: "Инструкции (Русский)", text: "Внимательно прочитай текст и самостоятельно ответь на каждый вопрос полными предложениями." },
      hi: { heading: "निर्देश (हिन्दी)", text: "पाठ को ध्यान से पढ़ो और अपने आप हर सवाल का जवाब पूरे वाक्य में दो।" },
      bn: { heading: "নির্দেশনা (বাংলা)", text: "লেখাটি মন দিয়ে পড়ো এবং নিজে নিজে প্রতিটি প্রশ্নের উত্তর পূর্ণ বাক্যে লেখো।" },
      ur: { heading: "ہدایات (اردو)", text: "متن کو غور سے پڑھو اور خود ہر سوال کا جواب مکمل جملوں میں دو۔" },
      ne: { heading: "निर्देशन (नेपाली)", text: "पाठलाई ध्यान दिएर पढ अनि आफैँ हरेक प्रश्नको उत्तर पूरा वाक्यमा लेख।" },
      ko: { heading: "안내 (한국어)", text: "글을 주의 깊게 읽고 스스로 각 질문에 완전한 문장으로 답해 보세요." },
      tl: { heading: "Mga tagubilin (Tagalog)", text: "Basahin nang mabuti ang teksto at sagutin nang mag-isa ang bawat tanong nang buong pangungusap." }
    },
    vocab: {
      es: { heading: 'Instrucciones (Espa\u00f1ol)', text: 'Usa el banco de palabras para relacionar cada palabra con su significado y completa cada oraci\u00f3n con las pistas del contexto.' },
      fr: { heading: 'Consignes (Fran\u00e7ais)', text: 'Utilise la banque de mots pour associer chaque mot \u00e0 sa d\u00e9finition et compl\u00e8te chaque phrase \u00e0 l\u2019aide du contexte.' },
      zh: { heading: '\u8bcd\u6c47\u7ec3\u4e60\u8bf4\u660e\uff08\u7b80\u4f53\u4e2d\u6587\uff09', text: '\u8bf7\u4f7f\u7528\u8bcd\u5e93\u5c06\u6bcf\u4e2a\u8bcd\u8bed\u4e0e\u5176\u91ca\u4e49\u914d\u5bf9\uff0c\u5e76\u6839\u636e\u4e0a\u4e0b\u6587\u7ebf\u7d22\u5b8c\u6210\u53e5\u5b50\u586b\u7a7a\u3002' },
      ar: { heading: '\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)', text: '\u0627\u0633\u062a\u062e\u062f\u0645 \u0628\u0646\u0643 \u0627\u0644\u0643\u0644\u0645\u0627\u062a \u0644\u0631\u0628\u0637 \u0643\u0644 \u0643\u0644\u0645\u0629 \u0628\u0645\u0639\u0646\u0627\u0647\u0627 \u0648\u0623\u0643\u0645\u0644 \u0643\u0644 \u062c\u0645\u0644\u0629 \u0628\u0627\u0633\u062a\u062e\u062f\u0627\u0645 \u062f\u0644\u0627\u0644\u0627\u062a \u0627\u0644\u0633\u064a\u0627\u0642.' },
      vi: { heading: 'H\u01b0\u1edbng d\u1eabn (Ti\u1ebfng Vi\u1ec7t)', text: 'D\u00f9ng kho t\u1eeb \u0111\u1ec3 n\u1ed1i m\u1ed7i t\u1eeb v\u1edbi ngh\u0129a \u0111\u00fang v\u00e0 \u0111i\u1ec1n v\u00e0o ch\u1ed7 tr\u1ed1ng theo ng\u1eef c\u1ea3nh.' },
      pt: { heading: 'Instru\u00e7\u00f5es (Portugu\u00eas)', text: 'Use o banco de palavras para ligar cada palavra ao seu significado e complete cada frase usando o contexto.' },
      so: { heading: 'Tilmaamaha (Soomaali)', text: 'Adeegso kaydka erayada si aad eray kasta ugu xirto macnihiisa, kaddibna dhammaystir weedh kasta adigoo eegaya macnaha guud.' },
      ht: { heading: 'Enstriksyon (Krey\u00f2l Ayisyen)', text: 'S\u00e8vi ak bank mo a pou mare chak mo ak sans li epi konplete chak fraz ak endis ki nan kont\u00e8ks la.' },
      sw: { heading: 'Maelekezo (Kiswahili)', text: 'Tumia benki ya maneno kuoanisha kila neno na maana yake kisha kamilisha kila sentensi kwa kutumia muktadha.' },
      fa: { heading: '\u0631\u0627\u0647\u0646\u0645\u0627 (\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc)', text: '\u0627\u0632 \u0628\u0627\u0646\u06a9 \u0648\u0627\u0698\u06af\u0627\u0646 \u0628\u0631\u0627\u06cc \u0648\u0635\u0644 \u06a9\u0631\u062f\u0646 \u0647\u0631 \u0648\u0627\u0698\u0647 \u0628\u0647 \u0645\u0639\u0646\u0627\u06cc \u0622\u0646 \u0627\u0633\u062a\u0641\u0627\u062f\u0647 \u06a9\u0646\u06cc\u062f \u0648 \u0647\u0631 \u062c\u0645\u0644\u0647 \u0631\u0627 \u0628\u0627 \u0633\u0631\u0646\u062e\u200c\u0647\u0627\u06cc \u0645\u062a\u0646 \u06a9\u0627\u0645\u0644 \u06a9\u0646\u06cc\u062f.' },
      ln: { heading: 'Malako (Ling\u00e1la)', text: 'Salel\u00e1 lisanga ya maloba mpo na kosangisa liloba mokomoko na ndimbola na yango, mpe silis\u00e1 fraze mokomoko na lisungi ya maloba oyo ezali pembeni.' },
      rw: { heading: 'Amabwiriza (Ikinyarwanda)', text: 'Koresha ububiko bw\'amagambo uhuze buri jambo n\'igisobanuro cyaryo, kandi wuzuze buri nteruro wifashishije andi magambo ari muri iyo nteruro.' },
      rn: { heading: 'Amabwirizwa (Ikirundi)', text: 'Koresha ububiko bw\'amajambo uhuze ijambo ryose n\'insobanuro yaryo, kandi wuzuze interuro yose wifashishije ayandi majambo ari muri iyo nteruro.' },
      ps: { heading: '\u0644\u0627\u0631\u069a\u0648\u0648\u0646\u06d0 (\u067e\u069a\u062a\u0648)', text: '\u062f \u06a9\u0644\u0645\u0648 \u0628\u0627\u0646\u06a9 \u0648\u06a9\u0627\u0631\u0648\u0626 \u0627\u0648 \u0647\u0631\u0647 \u06a9\u0644\u0645\u0647 \u062f \u0647\u063a\u06d0 \u0644\u0647 \u0645\u0639\u0646\u0627 \u0633\u0631\u0647 \u0648\u0646\u069a\u0644\u0648\u0626\u060c \u0627\u0648 \u0647\u0631\u0647 \u062c\u0645\u0644\u0647 \u062f \u0645\u062a\u0646 \u062f \u0627\u0634\u0627\u0631\u0648 \u067e\u0647 \u0645\u0631\u0633\u062a\u0647 \u0628\u0634\u067e\u0693\u0647 \u06a9\u0693\u0626.' },
      uk: { heading: "Вказівки (Українська)", text: "Скористайся банком слів, щоб поєднати кожне слово з його значенням, і доповни кожне речення за контекстом." },
      ru: { heading: "Инструкции (Русский)", text: "Используй банк слов, чтобы соединить каждое слово с его значением, и дополни каждое предложение по контексту." },
      hi: { heading: "निर्देश (हिन्दी)", text: "शब्द बैंक की मदद से हर शब्द को उसके अर्थ से मिलाओ और संदर्भ के संकेत से हर वाक्य पूरा करो।" },
      bn: { heading: "নির্দেশনা (বাংলা)", text: "শব্দভাণ্ডার ব্যবহার করে প্রতিটি শব্দকে তার অর্থের সঙ্গে মেলাও এবং প্রসঙ্গের ইঙ্গিত দিয়ে প্রতিটি বাক্য সম্পূর্ণ করো।" },
      ur: { heading: "ہدایات (اردو)", text: "الفاظ کے بینک کی مدد سے ہر لفظ کو اس کے مطلب سے ملاؤ اور سیاق و سباق کے اشاروں سے ہر جملہ پورا کرو۔" },
      ne: { heading: "निर्देशन (नेपाली)", text: "शब्दकोशको मद्दतले हरेक शब्दलाई त्यसको अर्थसँग मिलाऊ अनि सन्दर्भको संकेत प्रयोग गरी हरेक वाक्य पूरा गर।" },
      ko: { heading: "안내 (한국어)", text: "낱말 상자를 보고 각 낱말을 뜻과 연결한 뒤 문맥 단서를 활용해 각 문장을 완성해 보세요." },
      tl: { heading: "Mga tagubilin (Tagalog)", text: "Gamitin ang bank ng mga salita upang itugma ang bawat salita sa kahulugan nito at kumpletuhin ang bawat pangungusap gamit ang konteksto." }
    },
    vocab_check: {
      es: { heading: 'Instrucciones (Espa\u00f1ol)', text: 'Relaciona cada palabra con su significado y completa cada oraci\u00f3n por tu cuenta.' },
      fr: { heading: 'Consignes (Fran\u00e7ais)', text: 'Associe chaque mot \u00e0 sa d\u00e9finition et compl\u00e8te chaque phrase en autonomie.' },
      zh: { heading: '\u8bcd\u6c47\u6d4b\u9a8c\u8bf4\u660e\uff08\u7b80\u4f53\u4e2d\u6587\uff09', text: '\u8bf7\u72ec\u7acb\u5c06\u6bcf\u4e2a\u8bcd\u8bed\u4e0e\u5176\u91ca\u4e49\u914d\u5bf9\uff0c\u5e76\u5b8c\u6210\u6bcf\u9053\u53e5\u5b50\u586b\u7a7a\u3002' },
      ar: { heading: '\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)', text: '\u0627\u0631\u0628\u0637 \u0643\u0644 \u0643\u0644\u0645\u0629 \u0628\u0645\u0639\u0646\u0627\u0647\u0627 \u0648\u0623\u0643\u0645\u0644 \u0643\u0644 \u062c\u0645\u0644\u0629 \u0628\u0645\u0641\u0631\u062f\u0643.' },
      vi: { heading: 'H\u01b0\u1edbng d\u1eabn (Ti\u1ebfng Vi\u1ec7t)', text: 'T\u1ef1 n\u1ed1i m\u1ed7i t\u1eeb v\u1edbi ngh\u0129a \u0111\u00fang v\u00e0 \u0111i\u1ec1n v\u00e0o ch\u1ed7 tr\u1ed1ng trong m\u1ed7i c\u00e2u.' },
      pt: { heading: 'Instru\u00e7\u00f5es (Portugu\u00eas)', text: 'Ligue cada palavra ao seu significado e complete cada frase por conta pr\u00f3pria.' },
      so: { heading: 'Tilmaamaha (Soomaali)', text: 'Si madax-bannaan eray kasta ugu xir macnihiisa oo dhammaystir weedh kasta.' },
      ht: { heading: 'Enstriksyon (Krey\u00f2l Ayisyen)', text: 'Mare chak mo ak sans li epi konplete chak fraz pou kont ou.' },
      sw: { heading: 'Maelekezo (Kiswahili)', text: 'Oanisha kila neno na maana yake kisha kamilisha kila sentensi kwa kujitegemea.' },
      fa: { heading: '\u0631\u0627\u0647\u0646\u0645\u0627 (\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc)', text: '\u0647\u0631 \u0648\u0627\u0698\u0647 \u0631\u0627 \u0628\u0647\u200c\u0635\u0648\u0631\u062a \u0645\u0633\u062a\u0642\u0644 \u0628\u0647 \u0645\u0639\u0646\u0627\u06cc \u0622\u0646 \u0648\u0635\u0644 \u06a9\u0646\u06cc\u062f \u0648 \u0647\u0631 \u062c\u0645\u0644\u0647 \u0631\u0627 \u06a9\u0627\u0645\u0644 \u06a9\u0646\u06cc\u062f.' },
      ln: { heading: 'Malako (Ling\u00e1la)', text: 'Sangis\u00e1 liloba mokomoko na ndimbola na yango mpe silis\u00e1 fraze mokomoko yo moko.' },
      rw: { heading: 'Amabwiriza (Ikinyarwanda)', text: 'Huza buri jambo n\'igisobanuro cyaryo, kandi wuzuze buri nteruro wenyine.' },
      rn: { heading: 'Amabwirizwa (Ikirundi)', text: 'Huza ijambo ryose n\'insobanuro yaryo, kandi wuzuze interuro yose wenyene.' },
      ps: { heading: '\u0644\u0627\u0631\u069a\u0648\u0648\u0646\u06d0 (\u067e\u069a\u062a\u0648)', text: '\u0647\u0631\u0647 \u06a9\u0644\u0645\u0647 \u062f \u0647\u063a\u06d0 \u0644\u0647 \u0645\u0639\u0646\u0627 \u0633\u0631\u0647 \u0648\u0646\u069a\u0644\u0648\u0626 \u0627\u0648 \u0647\u0631\u0647 \u062c\u0645\u0644\u0647 \u067e\u062e\u067e\u0644\u0647 \u0628\u0634\u067e\u0693\u0647 \u06a9\u0693\u0626.' },
      uk: { heading: "Вказівки (Українська)", text: "Самостійно поєднай кожне слово з його значенням і доповни кожне речення." },
      ru: { heading: "Инструкции (Русский)", text: "Самостоятельно соедини каждое слово с его значением и дополни каждое предложение." },
      hi: { heading: "निर्देश (हिन्दी)", text: "अपने आप हर शब्द को उसके अर्थ से मिलाओ और हर वाक्य पूरा करो।" },
      bn: { heading: "নির্দেশনা (বাংলা)", text: "নিজে নিজে প্রতিটি শব্দকে তার অর্থের সঙ্গে মেলাও এবং প্রতিটি বাক্য সম্পূর্ণ করো।" },
      ur: { heading: "ہدایات (اردو)", text: "خود ہر لفظ کو اس کے مطلب سے ملاؤ اور ہر جملہ پورا کرو۔" },
      ne: { heading: "निर्देशन (नेपाली)", text: "आफैँ हरेक शब्दलाई त्यसको अर्थसँग मिलाऊ अनि हरेक वाक्य पूरा गर।" },
      ko: { heading: "안내 (한국어)", text: "스스로 각 낱말을 뜻과 연결하고 각 문장을 완성해 보세요." },
      tl: { heading: "Mga tagubilin (Tagalog)", text: "Itugma nang mag-isa ang bawat salita sa kahulugan nito at kumpletuhin ang bawat pangungusap." }
    },
    aac: {
      es: { heading: 'C\u00f3mo usar este tablero (Espa\u00f1ol)', text: 'Se\u00f1ala los s\u00edmbolos en orden para formar frases mientras dices cada palabra en voz alta con calma, sin guiar la mano del estudiante.' },
      fr: { heading: 'Mode d\u2019emploi du tableau (Fran\u00e7ais)', text: 'Montre les symboles dans l\u2019ordre pour former des phrases en disant chaque mot calmement \u00e0 voix haute, sans guider la main.' },
      zh: { heading: '\u6c9f\u901a\u677f\u4f7f\u7528\u8bf4\u660e\uff08\u7b80\u4f53\u4e2d\u6587\uff09', text: '\u8bf7\u6309\u987a\u5e8f\u6307\u5411\u7b26\u53f7\u7ec4\u6210\u77ed\u8bed\uff0c\u540c\u65f6\u5e73\u9759\u81ea\u7136\u5730\u8bfb\u51fa\u6bcf\u4e2a\u8bcd\uff0c\u65e0\u9700\u7275\u624b\u5f15\u5bfc\u3002' },
      ar: { heading: '\u0643\u064a\u0641\u064a\u0629 \u0627\u0633\u062a\u062e\u062f\u0627\u0645 \u0647\u0630\u0647 \u0627\u0644\u0644\u0648\u062d\u0629 (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)', text: '\u0623\u0634\u0631 \u0625\u0644\u0649 \u0627\u0644\u0631\u0645\u0648\u0632 \u0628\u0627\u0644\u062a\u0631\u062a\u064a\u0628 \u0644\u062a\u0643\u0648\u064a\u0646 \u0639\u0628\u0627\u0631\u0627\u062a \u0623\u062b\u0646\u0627\u0621 \u0646\u0637\u0642 \u0643\u0644 \u0643\u0644\u0645\u0629 \u0628\u0647\u062f\u0648\u0621 \u0648\u0628\u0635\u0648\u062a \u0645\u0633\u0645\u0648\u0639\u060c \u062f\u0648\u0646 \u062a\u0648\u062c\u064a\u0647 \u0627\u0644\u064a\u062f.' },
      vi: { heading: 'C\u00e1ch d\u00f9ng b\u1ea3ng giao ti\u1ebfp (Ti\u1ebfng Vi\u1ec7t)', text: 'Ch\u1ec9 v\u00e0o c\u00e1c bi\u1ec3u t\u01b0\u1ee3ng theo th\u1ee9 t\u1ef1 \u0111\u1ec3 t\u1ea1o c\u1ee5m t\u1eeb v\u00e0 \u0111\u1ecdc t\u1ef1 nhi\u00ean t\u1eebng t\u1eeb, kh\u00f4ng c\u1ea7n c\u1ea7m tay \u0111i\u1ec1u h\u01b0\u1edbng.' },
      pt: { heading: 'Como usar este quadro (Portugu\u00eas)', text: 'Aponte os s\u00edmbolos em ordem para formar frases enquanto diz cada palavra em voz alta com calma, sem guiar a m\u00e3o do estudante.' },
      so: { heading: 'Sida loo isticmaalo sabbuuraddan (Soomaali)', text: 'Tilmaan calaamadaha siday u kala horreeyaan si aad weedho u samayso adigoo si deggan kor ugu dhawaaqaya eray kasta, iyadoon gacanta la jiidin.' },
      ht: { heading: 'Kijan pou itilize tablo sa a (Krey\u00f2l Ayisyen)', text: 'Montre senb\u00f2l yo nan l\u00f2d pou f\u00f2me fraz pandan ou ap di chak mo awotvwa ak kalm, san f\u00f2se men el\u00e8v la.' },
      sw: { heading: 'Jinsi ya kutumia ubao huu (Kiswahili)', text: 'Onyesha alama kwa mpangilio kutengeneza sentensi huku ukisema kila neno kwa utulivu na kwa sauti, bila kulazimisha mkono.' },
      fa: { heading: '\u0631\u0627\u0647\u0646\u0645\u0627\u06cc \u0627\u0633\u062a\u0641\u0627\u062f\u0647 \u0627\u0632 \u062a\u0627\u0628\u0644\u0648 (\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc)', text: '\u0628\u0631\u0627\u06cc \u0633\u0627\u062e\u062a \u0639\u0628\u0627\u0631\u062a\u200c\u0647\u0627 \u0628\u0647 \u062a\u0631\u062a\u06cc\u0628 \u0628\u0647 \u0646\u0645\u0627\u062f\u0647\u0627 \u0627\u0634\u0627\u0631\u0647 \u06a9\u0646\u06cc\u062f \u0648 \u0647\u0631 \u0648\u0627\u0698\u0647 \u0631\u0627 \u0628\u0627 \u0622\u0631\u0627\u0645\u0634 \u0648 \u0635\u062f\u0627\u06cc \u0628\u0644\u0646\u062f \u0628\u06af\u0648\u06cc\u06cc\u062f\u060c \u0628\u062f\u0648\u0646 \u0647\u062f\u0627\u06cc\u062a \u062f\u0633\u062a.' },
      ln: { heading: 'Ndenge ya kosalela tablo oyo (Ling\u00e1la)', text: 'Lakis\u00e1 bilembo na mol\u0254ng\u0254 mpo na kosala bafraze, wana ozali koloba liloba mokomoko na mongongo makasi mpe na kimya, kozanga kokamba lob\u0254k\u0254 ya moyekoli.' },
      rw: { heading: 'Uko wakoresha iki kibaho (Ikinyarwanda)', text: 'Erekana ibimenyetso uko bikurikirana kugira ngo mukore interuro, uvuga buri jambo mu ijwi riranguruye kandi utuje, utayoboye ukuboko k\'umunyeshuri.' },
      rn: { heading: 'Ingene wokoresha iki kibaho (Ikirundi)', text: 'Erekana ibimenyetso uko bikurikirana kugira ngo mutunganye interuro, uvuga ijambo ryose n\'ijwi rirenga kandi witonze, ata kuyobora ukuboko kw\'umunyeshure.' },
      ps: { heading: '\u062f \u062a\u062e\u062a\u06d0 \u062f \u06a9\u0627\u0631\u0648\u0644\u0648 \u0644\u0627\u0631\u069a\u0648\u062f (\u067e\u069a\u062a\u0648)', text: '\u062f \u062c\u0645\u0644\u0648 \u062c\u0648\u0693\u0648\u0644\u0648 \u0644\u067e\u0627\u0631\u0647 \u067e\u0647 \u062a\u0631\u062a\u06cc\u0628 \u0633\u0631\u0647 \u0633\u0645\u0628\u0648\u0644\u0648\u0646\u0648 \u062a\u0647 \u06ab\u0648\u062a\u0647 \u0648\u0646\u06cc\u0633\u0626 \u0627\u0648 \u0647\u0631\u0647 \u06a9\u0644\u0645\u0647 \u067e\u0647 \u0627\u0631\u0627\u0645\u06cd \u0627\u0648 \u0644\u0648\u0693 \u063a\u0696 \u0648\u0648\u0627\u06cc\u0627\u0633\u062a\u060c \u062f \u0632\u062f\u0647 \u06a9\u0648\u0648\u0646\u06a9\u064a \u0644\u0627\u0633 \u0645\u0647 \u0631\u0647\u0628\u0631\u064a \u06a9\u0648\u0626.' },
      uk: { heading: "Як користуватися дошкою (Українська)", text: "Показуй символи по порядку, щоб складати фрази, спокійно промовляючи кожне слово вголос і не спрямовуючи руку учня." },
      ru: { heading: "Как пользоваться доской (Русский)", text: "Показывай символы по порядку, чтобы составлять фразы, спокойно произнося каждое слово вслух и не направляя руку ученика." },
      hi: { heading: "इस बोर्ड का उपयोग कैसे करें (हिन्दी)", text: "वाक्यांश बनाने के लिए प्रतीकों पर क्रम से उँगली रखो और हर शब्द शांति से ज़ोर से बोलो, छात्र का हाथ पकड़े बिना।" },
      bn: { heading: "এই বোর্ডটি কীভাবে ব্যবহার করবেন (বাংলা)", text: "বাক্যাংশ তৈরি করতে ক্রম অনুযায়ী চিহ্নগুলোতে আঙুল রাখো এবং শিক্ষার্থীর হাত না ধরে শান্তভাবে প্রতিটি শব্দ জোরে বলো।" },
      ur: { heading: "اس بورڈ کو کیسے استعمال کریں (اردو)", text: "جملے بنانے کے لیے ترتیب سے علامتوں کی طرف اشارہ کرو اور طالب علم کا ہاتھ پکڑے بغیر ہر لفظ سکون سے بلند آواز میں بولو۔" },
      ne: { heading: "यो बोर्ड कसरी प्रयोग गर्ने (नेपाली)", text: "वाक्यांश बनाउन क्रमशः चिन्हहरू देखाऊ र विद्यार्थीको हात नडोर्याई हरेक शब्द शान्त स्वरमा ठूलो स्वरले भन।" },
      ko: { heading: "이 의사소통판 사용 방법 (한국어)", text: "학생의 손을 이끌지 말고, 순서대로 상징을 가리키며 각 낱말을 차분하게 소리 내어 말해 문장을 만들어 보세요." },
      tl: { heading: "Paano gamitin ang board na ito (Tagalog)", text: "Ituro ang mga simbolo nang sunod-sunod upang makabuo ng parirala habang binibigkas nang mahinahon at malakas ang bawat salita, nang hindi ginagabayan ang kamay ng mag-aaral." }
    },
    playlist: {
      es: { heading: 'Instrucciones de la unidad (Espa\u00f1ol)', text: 'Completa cada etapa en orden y marca tus casillas al empezar y terminar. Las etapas de Pr\u00e1ctica incluyen ayudas; las etapas de Comprobaci\u00f3n se hacen de forma independiente.' },
      fr: { heading: 'Consignes de l\u2019unit\u00e9 (Fran\u00e7ais)', text: 'Compl\u00e8te chaque \u00e9tape dans l\u2019ordre et coche tes cases au fur et \u00e0 mesure. Les \u00e9tapes de Pratique offrent des aides ; les \u00e9tapes de V\u00e9rification se font en autonomie.' },
      zh: { heading: '\u5355\u5143\u5b66\u4e60\u8bf4\u660e\uff08\u7b80\u4f53\u4e2d\u6587\uff09', text: '\u8bf7\u6309\u987a\u5e8f\u5b8c\u6210\u6bcf\u4e2a\u9636\u6bb5\u5e76\u52fe\u9009\u8fdb\u5ea6\u3002\u7ec3\u4e60\u9636\u6bb5\u63d0\u4f9b\u5b66\u4e60\u652f\u6301\uff1b\u6d4b\u9a8c\u9636\u6bb5\u8bf7\u72ec\u7acb\u5b8c\u6210\u3002' },
      ar: { heading: '\u062a\u0639\u0644\u064a\u0645\u0627\u062a \u0627\u0644\u0648\u062d\u062f\u0629 (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)', text: '\u0623\u0643\u0645\u0644 \u0643\u0644 \u0645\u0631\u062d\u0644\u0629 \u0628\u0627\u0644\u062a\u0631\u062a\u064a\u0628 \u0648\u0636\u0639 \u0639\u0644\u0627\u0645\u0629 \u0639\u0644\u0649 \u062a\u0642\u062f\u0645\u0643. \u062a\u062a\u0636\u0645\u0646 \u0645\u0631\u0627\u062d\u0644 \u0627\u0644\u062a\u062f\u0631\u064a\u0628 \u0623\u062f\u0648\u0627\u062a \u062f\u0639\u0645\u060c \u0623\u0645\u0627 \u0645\u0631\u0627\u062d\u0644 \u0627\u0644\u0641\u062d\u0635 \u0641\u062a\u064f\u0646\u062c\u0632 \u0628\u0634\u0643\u0644 \u0645\u0633\u062a\u0642\u0644.' },
      vi: { heading: 'H\u01b0\u1edbng d\u1eabn b\u00e0i h\u1ecdc (Ti\u1ebfng Vi\u1ec7t)', text: 'Ho\u00e0n th\u00e0nh t\u1eebng ch\u1eb7ng theo th\u1ee9 t\u1ef1 v\u00e0 \u0111\u00e1nh d\u1ea5u ti\u1ebfn \u0111\u1ed9. Ch\u1eb7ng Luy\u1ec7n t\u1eadp c\u00f3 g\u1ee3i \u00fd h\u1ed7 tr\u1ee3; ch\u1eb7ng Ki\u1ec3m tra l\u00e0m \u0111\u1ed9c l\u1eadp.' },
      pt: { heading: 'Instru\u00e7\u00f5es da unidade (Portugu\u00eas)', text: 'Complete cada etapa em ordem e marque seu progresso. As etapas de Pr\u00e1tica oferecem apoios; as etapas de Verifica\u00e7\u00e3o s\u00e3o feitas de forma independente.' },
      so: { heading: 'Tilmaamaha cutubka (Soomaali)', text: 'Dhammaystir marxalad kasta siday u kala horreeyaan oo calaamadee horumarkaaga. Marxaladaha Tababarka waxay leeyihiin taageero; marxaladaha Hubinta waxaa loo qabtaa si madax-bannaan.' },
      ht: { heading: 'Enstriksyon inite a (Krey\u00f2l Ayisyen)', text: 'Fini chak etap nan l\u00f2d epi make pwogr\u00e8 ou. Etap Pratik yo gen sip\u00f2; etap Verifikasyon yo f\u00e8t pou kont ou.' },
      sw: { heading: 'Maelekezo ya somo (Kiswahili)', text: 'Kamilisha kila hatua kwa mpangilio na uweke alama ya maendeleo yako. Hatua za Mazoezi zina msaada; hatua za Ukaguzi zinafanywa kwa kujitegemea.' },
      fa: { heading: '\u0631\u0627\u0647\u0646\u0645\u0627\u06cc \u0648\u0627\u062d\u062f \u062f\u0631\u0633\u06cc (\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc)', text: '\u0647\u0631 \u0645\u0631\u062d\u0644\u0647 \u0631\u0627 \u0628\u0647 \u062a\u0631\u062a\u06cc\u0628 \u06a9\u0627\u0645\u0644 \u06a9\u0646\u06cc\u062f \u0648 \u067e\u06cc\u0634\u0631\u0641\u062a \u062e\u0648\u062f \u0631\u0627 \u0639\u0644\u0627\u0645\u062a \u0628\u0632\u0646\u06cc\u062f. \u0645\u0631\u0627\u062d\u0644 \u062a\u0645\u0631\u06cc\u0646 \u0634\u0627\u0645\u0644 \u0631\u0627\u0647\u0646\u0645\u0627\u06cc\u06cc \u0627\u0633\u062a \u0648 \u0645\u0631\u0627\u062d\u0644 \u0628\u0631\u0631\u0633\u06cc \u0628\u0647\u200c\u0635\u0648\u0631\u062a \u0645\u0633\u062a\u0642\u0644 \u0627\u0646\u062c\u0627\u0645 \u0645\u06cc\u200c\u0634\u0648\u062f.' },
      ln: { heading: 'Malako ya mateya (Ling\u00e1la)', text: 'Silis\u00e1 eteni mokomoko na mol\u0254ng\u0254 mpe ty\u00e1 elembo na bakare na yo ndenge ozali kokende liboso. Na biteni ya Komesana, ozali na lisungi; biteni ya Botali, osalaka yango yo moko.' },
      rw: { heading: 'Amabwiriza y\'isomo (Ikinyarwanda)', text: 'Rangiza buri ntambwe ukurikije uko zikurikirana, kandi ushyire akamenyetso mu dusanduku twawe igihe utangiye n\'igihe urangije. Intambwe z\'Imyitozo zifite ubufasha; intambwe z\'Igenzura uzikora wenyine.' },
      rn: { heading: 'Amabwirizwa y\'icigwa (Ikirundi)', text: 'Heza intambwe yose ukurikije urutonde, kandi ushire akamenyetso mu dusandugu twawe igihe utanguye n\'igihe uhejeje. Intambwe z\'Imyimenyerezo zirimwo imfashanyo; intambwe z\'Isuzuma uzikora wenyene.' },
      ps: { heading: '\u062f \u062f\u0631\u0633\u064a \u0648\u0627\u062d\u062f \u0644\u0627\u0631\u069a\u0648\u0648\u0646\u06d0 (\u067e\u069a\u062a\u0648)', text: '\u0647\u0631 \u067e\u0693\u0627\u0648 \u067e\u0647 \u062a\u0631\u062a\u06cc\u0628 \u0633\u0631\u0647 \u0628\u0634\u067e\u0693 \u06a9\u0693\u0626 \u0627\u0648 \u06a9\u0644\u0647 \u0686\u06d0 \u06cc\u06d0 \u067e\u06cc\u0644 \u0627\u0648 \u067e\u0627\u06cc \u062a\u0647 \u0631\u0633\u0648\u0626\u060c \u062e\u067e\u0644\u06d0 \u062e\u0627\u0646\u06d0 \u0646\u069a\u0647 \u06a9\u0693\u0626. \u062f \u062a\u0645\u0631\u06cc\u0646 \u067e\u0693\u0627\u0648\u0648\u0646\u0647 \u0645\u0631\u0633\u062a\u0647 \u0644\u0631\u064a\u061b \u062f \u06a9\u062a\u0646\u06d0 \u067e\u0693\u0627\u0648\u0648\u0646\u0647 \u062a\u0627\u0633\u0648 \u067e\u062e\u067e\u0644\u0647 \u062a\u0631\u0633\u0631\u0647 \u06a9\u0648\u0626.' },
      uk: { heading: "Вказівки до розділу (Українська)", text: "Виконуй кожен етап по порядку та позначай клітинки під час виконання. Етапи практики мають підказки; етапи перевірки виконуються самостійно." },
      ru: { heading: "Инструкции к разделу (Русский)", text: "Выполняй каждый этап по порядку и отмечай выполненные шаги. На этапах практики есть подсказки; этапы проверки выполняются самостоятельно." },
      hi: { heading: "इकाई के निर्देश (हिन्दी)", text: "हर चरण को क्रम से पूरा करो और आगे बढ़ते हुए बॉक्स पर निशान लगाओ। अभ्यास के चरणों में सहायता मिलती है; जाँच के चरण अकेले करने हैं।" },
      bn: { heading: "অধ্যায়ের নির্দেশনা (বাংলা)", text: "প্রতিটি ধাপ ক্রম অনুযায়ী সম্পন্ন করো এবং এগিয়ে যাওয়ার সঙ্গে সঙ্গে ঘরগুলোতে চিহ্ন দাও। অনুশীলনের ধাপে সহায়তা থাকে; যাচাইয়ের ধাপ নিজে করতে হয়।" },
      ur: { heading: "سبق کی ہدایات (اردو)", text: "ہر مرحلہ ترتیب سے مکمل کرو اور آگے بڑھتے ہوئے خانوں پر نشان لگاؤ۔ مشق کے مراحل میں مدد موجود ہے؛ جانچ کے مراحل خود مکمل کرنے ہیں۔" },
      ne: { heading: "एकाइका निर्देशनहरू (नेपाली)", text: "हरेक चरण क्रमशः पूरा गर र अघि बढ्दै जाँदा कोठामा चिन्ह लगाऊ। अभ्यासका चरणमा सहायता हुन्छ; जाँचका चरण आफैँ पूरा गर्नुपर्छ।" },
      ko: { heading: "단원 안내 (한국어)", text: "각 단계를 순서대로 완료하고 진행 상황을 표시하세요. 연습 단계에는 도움이 제공되며, 확인 단계는 스스로 해결합니다." },
      tl: { heading: "Mga tagubilin sa yunit (Tagalog)", text: "Tapusin ang bawat yugto nang sunod-sunod at lagyan ng tsek ang iyong pag-usad. May gabay ang mga yugto ng Pagsasanay; mag-isang ginagawa ang mga yugto ng Pagsusuri." }
    },
    general: {
      es: { heading: 'Instrucciones (Espa\u00f1ol)', text: 'Sigue cada secci\u00f3n en orden, escribe tus respuestas con claridad y marca cada casilla a medida que termines.' },
      fr: { heading: 'Consignes (Fran\u00e7ais)', text: 'Suis chaque section dans l\u2019ordre, \u00e9cris tes r\u00e9ponses proprement et coche chaque case au fur et \u00e0 mesure.' },
      zh: { heading: '\u7ec3\u4e60\u8bf4\u660e\uff08\u7b80\u4f53\u4e2d\u6587\uff09', text: '\u8bf7\u6309\u987a\u5e8f\u5b8c\u6210\u6bcf\u4e2a\u90e8\u5206\uff0c\u5de5\u6574\u5199\u51fa\u7b54\u6848\uff0c\u5e76\u5728\u5b8c\u6210\u540e\u52fe\u9009\u5bf9\u5e94\u65b9\u6846\u3002' },
      ar: { heading: '\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)', text: '\u0627\u062a\u0651\u0628\u0639 \u0643\u0644 \u0642\u0633\u0645 \u0628\u0627\u0644\u062a\u0631\u062a\u064a\u0628\u060c \u0648\u0627\u0643\u062a\u0628 \u0625\u062c\u0627\u0628\u0627\u062a\u0643 \u0628\u062e\u0637 \u0645\u0631\u062a\u0628\u060c \u0648\u0636\u0639 \u0639\u0644\u0627\u0645\u0629 \u0641\u064a \u0643\u0644 \u0645\u0631\u0628\u0639 \u0639\u0646\u062f \u0627\u0644\u0627\u0646\u062a\u0647\u0627\u0621.' },
      vi: { heading: 'H\u01b0\u1edbng d\u1eabn (Ti\u1ebfng Vi\u1ec7t)', text: 'L\u00e0m t\u1eebng ph\u1ea7n theo th\u1ee9 t\u1ef1, vi\u1ebft c\u00e2u tr\u1ea3 l\u1eddi g\u1ecdn g\u00e0ng v\u00e0 \u0111\u00e1nh d\u1ea5u v\u00e0o m\u1ed7i \u00f4 khi ho\u00e0n th\u00e0nh.' },
      pt: { heading: 'Instru\u00e7\u00f5es (Portugu\u00eas)', text: 'Siga cada se\u00e7\u00e3o em ordem, escreva suas respostas com capricho e marque cada quadro ao terminar.' },
      so: { heading: 'Tilmaamaha (Soomaali)', text: 'Qayb kasta siday u kala horreeyaan u raac, jawaabahaaga si nadiif ah u qor, oo sax sanduuq kasta marka aad dhammayso.' },
      ht: { heading: 'Enstriksyon (Krey\u00f2l Ayisyen)', text: 'Swiv chak seksyon nan l\u00f2d, ekri repons ou yo pw\u00f2p, epi tcheke chak kare pandan ou ap fini.' },
      sw: { heading: 'Maelekezo (Kiswahili)', text: 'Fuata kila sehemu kwa mpangilio, andika majibu yako kwa unadhifu, na weka alama kwenye kila kisanduku ukimaliza.' },
      fa: { heading: '\u0631\u0627\u0647\u0646\u0645\u0627 (\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc)', text: '\u0647\u0631 \u0628\u062e\u0634 \u0631\u0627 \u0628\u0647 \u062a\u0631\u062a\u06cc\u0628 \u0627\u0646\u062c\u0627\u0645 \u062f\u0647\u06cc\u062f\u060c \u067e\u0627\u0633\u062e\u200c\u0647\u0627\u06cc \u062e\u0648\u062f \u0631\u0627 \u062e\u0648\u0627\u0646\u0627 \u0628\u0646\u0648\u06cc\u0633\u06cc\u062f \u0648 \u067e\u0633 \u0627\u0632 \u067e\u0627\u06cc\u0627\u0646 \u0647\u0631 \u0642\u0633\u0645\u062a \u0622\u0646 \u0631\u0627 \u062a\u06cc\u06a9 \u0628\u0632\u0646\u06cc\u062f.' },
      ln: { heading: 'Malako (Ling\u00e1la)', text: 'Land\u00e1 eteni mokomoko na mol\u0254ng\u0254, kom\u00e1 biyano na yo polele, mpe ty\u00e1 elembo na kare mokomoko soki osilisi yango.' },
      rw: { heading: 'Amabwiriza (Ikinyarwanda)', text: 'Kurikiza buri gice ukurikije uko bikurikirana, wandike ibisubizo byawe neza, kandi ushyire akamenyetso muri buri gasanduku uko urangije.' },
      rn: { heading: 'Amabwirizwa (Ikirundi)', text: 'Kurikiza igice cose ukurikije urutonde, wandike inyishu zawe neza, kandi ushire akamenyetso mu gasandugu kose uko uheza.' },
      ps: { heading: '\u0644\u0627\u0631\u069a\u0648\u0648\u0646\u06d0 (\u067e\u069a\u062a\u0648)', text: '\u0647\u0631\u0647 \u0628\u0631\u062e\u0647 \u067e\u0647 \u062a\u0631\u062a\u06cc\u0628 \u0633\u0631\u0647 \u062a\u0631\u0633\u0631\u0647 \u06a9\u0693\u0626\u060c \u062e\u067e\u0644 \u0681\u0648\u0627\u0628\u0648\u0646\u0647 \u067e\u0647 \u0631\u0648\u069a\u0627\u0646\u0647 \u0689\u0648\u0644 \u0648\u0644\u06cc\u06a9\u0626\u060c \u0627\u0648 \u06a9\u0644\u0647 \u0686\u06d0 \u0647\u0631\u0647 \u0628\u0631\u062e\u0647 \u0628\u0634\u067e\u0693\u0647 \u06a9\u0693\u0626\u060c \u062e\u0627\u0646\u0647 \u06cc\u06d0 \u0646\u069a\u0647 \u06a9\u0693\u0626.' },
      uk: { heading: "Вказівки (Українська)", text: "Виконуй кожен розділ по порядку, охайно записуй відповіді та позначай клітинки після завершення." },
      ru: { heading: "Инструкции (Русский)", text: "Выполняй каждый раздел по порядку, аккуратно записывай ответы и отмечай выполненные пункты." },
      hi: { heading: "निर्देश (हिन्दी)", text: "हर भाग को क्रम से पूरा करो, अपने उत्तर साफ़-साफ़ लिखो और पूरा होने पर हर बॉक्स पर निशान लगाओ।" },
      bn: { heading: "নির্দেশনা (বাংলা)", text: "প্রতিটি অংশ ক্রম অনুযায়ী সম্পন্ন করো, পরিষ্কার করে উত্তর লেখো এবং শেষ হলে প্রতিটি ঘরে চিহ্ন দাও।" },
      ur: { heading: "ہدایات (اردو)", text: "ہر حصہ ترتیب سے مکمل کرو، اپنے جوابات صفائی سے لکھو اور مکمل ہونے پر ہر خانے پر نشان لگاؤ۔" },
      ne: { heading: "निर्देशन (नेपाली)", text: "हरेक खण्ड क्रमशः पूरा गर, उत्तर सफासँग लेख अनि सकिएपछि हरेक कोठामा चिन्ह लगाऊ।" },
      ko: { heading: "안내 (한국어)", text: "각 부분을 순서대로 완료하고 답을 또렷하게 쓴 뒤 마칠 때마다 확인란에 표시하세요." },
      tl: { heading: "Mga tagubilin (Tagalog)", text: "Sundan ang bawat bahagi nang sunod-sunod, isulat nang malinaw ang mga sagot, at lagyan ng tsek ang bawat kahon pagkatapos." }
    }
  };

  function normalizeBilingualDirCodes(rawLangs) {
    var src = Array.isArray(rawLangs) ? rawLangs : (typeof rawLangs === 'string' && rawLangs.trim() ? [rawLangs] : []);
    var seen = Object.create(null);
    var out = [];
    src.forEach(function (item) {
      var code = String(item || '').trim().toLowerCase().split(/[-_]/)[0];
      if (!/^(es|fr|zh|ar|vi|pt|so|ht|sw|fa|ln|rw|rn|ps|uk|ru|hi|bn|ur|ne|ko|tl)$/.test(code) || seen[code]) return;
      seen[code] = true;
      out.push(code);
    });
    return out;
  }

  function renderBilingualDirectionsHtml(rawLangs, kind, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var k = Object.prototype.hasOwnProperty.call(BILINGUAL_PRINT_DIRECTIONS, String(kind || '').trim().toLowerCase())
      ? String(kind || '').trim().toLowerCase()
      : 'general';
    var isCheck = o.allCheck === true || o.mode === 'probe' || o.mode === 'check';
    if (k === 'playlist' && isCheck) return '';
    if (isCheck && (k === 'read_along' || k === 'vocab') && Object.prototype.hasOwnProperty.call(BILINGUAL_PRINT_DIRECTIONS, k + '_check')) {
      k = k + '_check';
    }
    var codes = normalizeBilingualDirCodes(rawLangs);
    if (!codes.length) return '';
    var table = BILINGUAL_PRINT_DIRECTIONS[k] || BILINGUAL_PRINT_DIRECTIONS.general;
    var esc = function (s) {
      return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    };
    return codes.map(function (code) {
      var entry = table[code];
      if (!entry) return '';
      var dir = (code === 'ar' || code === 'fa' || code === 'ps' || code === 'ur') ? 'rtl' : 'ltr';
      return '<div class="ws-bilingual-box" lang="' + esc(code) + '" dir="' + dir + '" data-bilingual-lang="' + esc(code) + '">'
        + '<p class="ws-bilingual-head">' + esc(entry.heading) + '</p>'
        + '<p class="ws-bilingual-text">' + esc(entry.text) + '</p>'
        + '</div>';
    }).filter(Boolean).join('\n');
  }

  function buildBundleReadme(spec) {
    var s = spec && typeof spec === 'object' ? spec : {};
    var title = String(s.title || 'AlloFlow Packet').replace(/\s+/g, ' ').trim() || 'AlloFlow Packet';
    var productEl = (typeof document !== 'undefined' && document && typeof document.getElementById === 'function')
      ? document.getElementById('product-name') : null;
    var defaultBrand = (productEl && productEl.textContent && productEl.textContent.trim()) || 'AlloFlow';
    var maker = String(s.maker || defaultBrand).replace(/\s+/g, ' ').trim();
    var modeRaw = String(s.mode || 'practice').trim().toLowerCase();
    var isCheck = modeRaw === 'probe' || modeRaw === 'check';
    var modeText = s.modeLabel
      ? String(s.modeLabel).trim()
      : (isCheck
        ? 'Check (assessment — hints, worked examples, and bilingual glossary omitted)'
        : 'Practice (student supports enabled as configured)');
    var udlBits = [];
    if (s.fontFamily) udlBits.push('Font: ' + String(s.fontFamily).trim());
    if (s.pageSize) udlBits.push('Page: ' + (String(s.pageSize).trim().toLowerCase() === 'a4' ? 'A4' : 'US Letter'));
    var langs = normalizeBilingualDirCodes(s.homeLanguages || s.bilingualLang);
    if (langs.length) udlBits.push('Home language(s): ' + langs.join(', '));
    if (s.selfReflection === true) udlBits.push('Student self-reflection: On');
    if (s.stationMode === true) udlBits.push('Shared-Device Station Mode: On');

    var lines = [
      defaultBrand.toUpperCase() + ' — CLASSROOM BUNDLE',
      '===================================',
      'Title: ' + title,
      'Maker: ' + maker,
      'Mode: ' + modeText,
    ];
    if (udlBits.length) lines.push('Print & UDL Settings: ' + udlBits.join(' | '));
    lines.push('');
    lines.push('FILES IN THIS BUNDLE');
    lines.push('--------------------');
    var files = Array.isArray(s.files) ? s.files : [];
    files.forEach(function (entry) {
      if (!entry) return;
      if (typeof entry === 'string') {
        lines.push('- ' + entry);
        return;
      }
      var name = String(entry.name || '').trim();
      if (!name) return;
      var role = entry.role ? (' [' + String(entry.role).trim() + ']') : '';
      var note = entry.note ? (' — ' + String(entry.note).trim()) : '';
      lines.push('- ' + name + role + note);
    });
    // 2026-12-07: a bundle with a Teacher script says how the script, the student file and a Check fit into one lesson.
    var roleFile = function (wanted) {
      for (var fi = 0; fi < files.length; fi++) {
        var f = files[fi];
        if (f && typeof f === 'object' && String(f.role || '').trim() === wanted && String(f.name || '').trim()) return String(f.name).trim();
      }
      return '';
    };
    var scriptFile = roleFile('Teacher script');
    if (scriptFile && !isCheck) {
      var studentFile = roleFile('Student digital');
      lines.push('');
      lines.push('LESSON ORDER');
      lines.push('------------');
      lines.push('1. Teach with the Teacher script (' + scriptFile + ').');
      lines.push('2. Students do the file' + (studentFile ? ' (' + studentFile + ')' : '') + '.');
      lines.push('3. Re-check with a Check form. Make one in the maker: choose Check in step 1.');
    }
    lines.push('');
    lines.push('DISTRIBUTION TIPS');
    lines.push('-----------------');
    lines.push('- Student digital file: Share the 01-*.html file via LMS, shared drive, or USB. In Google Classroom / Drive, students download the HTML file first and open it in a browser (Drive preview does not run offline interactive files).');
    lines.push('- Paper & Word copies: Print student sheets in black and white at 100% scale. Keep Teacher Answer Keys separate from student copies.');
    if (isCheck) {
      lines.push('- Check-mode integrity: Hints, worked examples, and content glossaries are omitted from both digital and printable student copies.');
    }
    lines.push('- Privacy: 100% offline. No student accounts, no trackers, and no student data leaves the device.');
    lines.push('');
    return lines.join('\r\n');
  }

  // ---------------------------------------------------------------------------
  // 2026-12-12: Shared monochrome printable CRA Direct Instruction Teacher Script
  // builders for Visual Math Manipulatives and Quick Naming math/number modes.
  // Lives in packets_handoff.js (already loaded on every maker page) so zero
  // new <script> tags are added to any maker HTML page.
  // ---------------------------------------------------------------------------
  var MANIP_DI_GUIDES = {
    manip_base_ten: {
      name: 'Base-Ten Blocks',
      objective: 'Build multi-digit numbers and regroup place-value units (10 ones trade for 1 ten; 10 tens trade for 1 hundred).',
      parallelDemo: 'Build 42 -> place 4 tens rods and 2 ones cubes (40 + 2 = 42). Whenever a column reaches 10, press Trade before checking.',
      concreteCue: 'Say: "How many hundreds? How many tens? How many ones? Place the largest units first, then trade any column with 10 or more."',
      misconceptions: [
        ['Swaps tens and ones digits (e.g., builds 43 for 34)', 'Point to the tens digit first: "How many tens? Put the tens rods down first, then the ones cubes."'],
        ['Skips a zero placeholder (e.g., builds 24 for 204)', 'Point to the 0: "Zero in the tens place means 0 tens rods. Leave tens empty and place 2 hundreds flats."'],
        ['Correct total value, but forgot to regroup/trade', 'Count the column together: "There are 10 or more here. Press Trade so every column stays between 0 and 9."'],
      ],
    },
    manip_fraction_bars: {
      name: 'Fraction Bars',
      objective: 'Represent, compare, find equivalents for, and combine fractions using equal-length visual bars.',
      parallelDemo: 'Equivalent to 1/3 -> cut the bar into 3 equal parts and shade 1. Cut a matching bar into 6 equal parts and shade 2 -> 1/3 and 2/6 end at the exact same line.',
      concreteCue: 'Say: "The bottom number tells how many equal parts cut the whole bar. The top number tells how many parts to shade from left to right."',
      misconceptions: [
        ['Whole-number bias (picks 1/8 > 1/4 because 8 > 4)', 'Compare bar pieces side-by-side: "A larger denominator cuts the whole into smaller pieces. Compare the shaded lengths."'],
        ['Additive equivalence (adds the same number to top and bottom)', 'Line up the right edges: "Adding to top and bottom changes the size. Keep the shaded length lined up with the target bar."'],
        ['Adds denominators when combining fractions (1/4 + 1/4 = 2/8)', 'Point to the piece size: "Keep the piece size the same (fourths). Only count how many shaded pieces you have altogether."'],
      ],
    },
    manip_number_line: {
      name: 'Interactive Number Line',
      objective: 'Locate numbers and model addition, subtraction, fractions, and signed integers as directional hops along intervals.',
      parallelDemo: 'Start at 2 and hop +3 -> count 3 spaces to the right (3, 4, 5) to land on 5. For subtraction or negatives, hop left.',
      concreteCue: 'Say: "Put your finger on the start dot. That dot is 0 jumps. Count each space as you hop forward or backward."',
      misconceptions: [
        ['Counts line marks instead of spaces (off by 1)', 'Trace the first arc: "Your starting dot is 0 jumps. Count the spaces between marks: 1, 2, 3."'],
        ['Hops the right distance in the wrong direction', 'Check the sign aloud: "Plus or positive moves right (greater); minus or negative moves left (less)."'],
        ['Misreads fractional intervals between whole numbers', 'Count spaces from 0 to 1 first: "How many equal spaces make 1 whole? That tells the size of each hop."'],
      ],
    },
    manip_balance_scale: {
      name: 'Algebra Balance Scale',
      objective: 'Solve linear equations (ax + b = c) by applying the same inverse operation to both pans so the beam stays level.',
      parallelDemo: 'Solve 2x + 3 = 13 -> subtract 3 from both pans (2x = 10), then split both pans into 2 equal groups (x = 5).',
      concreteCue: 'Say: "Whatever you do to the left pan, do to the right pan. Clear the loose unit weights first, then split the x bags into equal groups."',
      misconceptions: [
        ['Uses the same operation instead of the inverse (adds instead of subtracts)', 'Ask: "How do we clear +3 from the x-pan? Use the opposite operation: subtract 3 from both pans."'],
        ['Stops before dividing by the coefficient (2x = 10 -> answers 10)', 'Point to the x bags: "That is 2 bags of x. Split both pans into 2 equal groups to find one x."'],
        ['Tries to divide while loose unit weights remain on the x-pan', 'Point to the loose weights: "Clear the loose units on the left pan first so Split into equal groups unlocks."'],
      ],
    },
    manip_clock: {
      name: 'Interactive Clock',
      objective: 'Read and set analog times and compute elapsed time using the short hour hand and 5-minute intervals on the minute hand.',
      parallelDemo: 'Set 2:20 -> point the short hour hand just past 2; skip-count by 5s around the dial (5, 10, 15, 20) to place the long minute hand on 4.',
      concreteCue: 'Say: "Short hand first for the hour, then count by 5s from 12 for the long minute hand."',
      misconceptions: [
        ['Reads big numerals as minutes (sets :04 instead of :20)', 'Point to 1, 2, 3, 4: "Each big number counts 5 minutes (1 = :05, 2 = :10, 3 = :15, 4 = :20)."'],
        ['Hour-hand drift near :45-:55 (reads the next hour early)', 'Trace the hour zone: "Until the minute hand reaches 12, the hour is still the number the short hand just passed."'],
        ['Swaps hour and minute hands', 'Compare lengths: "Short hand = hour; long hand = minutes. Set the hour first, then sweep the long hand."'],
      ],
    },
    manip_area_model: {
      name: 'Multiplication Area Model',
      objective: 'Model multiplication as equal rows/columns and decompose two-digit factors into tens and ones partial products.',
      parallelDemo: 'Solve 13 \u00D7 5 -> split 13 into 10 + 3. Tens box: 10 \u00D7 5 = 50. Ones box: 3 \u00D7 5 = 15. Total: 50 + 15 = 65.',
      concreteCue: 'Say: "Split the larger factor into tens and ones, multiply each rectangle, then add the two partial products."',
      misconceptions: [
        ['Drops the zero on the tens partial product (writes 1 \u00D7 5 = 5 instead of 10 \u00D7 5 = 50)', 'Point to the tens digit: "That 1 stands for 10, not 1. Multiply 10 \u00D7 5 = 50."'],
        ['Adds the two sides instead of multiplying', 'Trace rows and columns: "Area counts equal rows, so multiply the side lengths rather than adding them."'],
        ['Loses count on arrays larger than 5', 'Use the bold 5-group line: "See 5 rows first, multiply 5 times the columns, then add the extra rows."'],
      ],
    },
  };

  var DI_FAMILY_LANG_META = {
    es: { name: 'Spanish / Espa\u00f1ol', dir: 'ltr', general: 'Pr\u00e1ctica en casa (5\u201310 min): modele un ejemplo en voz alta, hagan el primero juntos y luego deje que el estudiante intente solo. Corrija con calma y repita juntos.', aac: 'En casa: se\u00f1ale 2 o 3 palabras clave en el tablero mientras habla de forma natural y espere 5 segundos en silencio. Celebre cualquier intento de comunicaci\u00f3n.', sel: 'En casa: practique estos pasos cuando el estudiante est\u00e9 tranquilo, no durante un momento dif\u00edcil. Empiece por el primer paso concreto juntos.' },
    fr: { name: 'French / Fran\u00e7ais', dir: 'ltr', general: 'Pratique \u00e0 la maison (5\u201310 min) : montrez un exemple \u00e0 voix haute, faites le premier ensemble, puis laissez l\u2019\u00e9l\u00e8ve essayer seul. Corrigez calmement et r\u00e9p\u00e9tez ensemble.', aac: '\u00c0 la maison : pointez 2 \u00e0 3 mots-cl\u00e9s sur le tableau en parlant naturellement, puis attendez 5 secondes. Valorisez chaque tentative.', sel: '\u00c0 la maison : exercez ces \u00e9tapes dans un moment calme. Commencez par la premi\u00e8re petite \u00e9tape ensemble.' },
    ar: { name: 'Arabic / \u0627\u0644\u0639\u0631\u0628\u064a\u0629', dir: 'rtl', general: '\u0627\u0644\u062a\u062f\u0631\u064a\u0628 \u0641\u064a \u0627\u0644\u0645\u0646\u0632\u0644 (5\u201310 \u062f\u0642\u0627\u0626\u0642): \u0642\u062f\u0651\u0645 \u0645\u062b\u0627\u0644\u0627\u064b \u0628\u0635\u0648\u062a \u0645\u0633\u0645\u0648\u0639\u060c \u062b\u0645 \u062d\u0644\u0651\u0627 \u0627\u0644\u0633\u0624\u0627\u0644 \u0627\u0644\u0623\u0648\u0644 \u0645\u0639\u0627\u064b\u060c \u062b\u0645 \u062f\u0639 \u0627\u0644\u0637\u0627\u0644\u0628 \u064a\u062d\u0627\u0648\u0644 \u0628\u0645\u0641\u0631\u062f\u0647.', aac: '\u0641\u064a \u0627\u0644\u0645\u0646\u0632\u0644: \u0623\u0634\u0631 \u0625\u0644\u0649 \u0643\u0644\u0645\u062a\u064a\u0646 \u0623\u0648 \u062b\u0644\u0627\u062b \u0639\u0644\u0649 \u0627\u0644\u0644\u0648\u062d\u0629 \u0623\u062b\u0646\u0627\u0621 \u0627\u0644\u0643\u0644\u0627\u0645 \u0627\u0644\u0637\u0628\u064a\u0639\u064a \u0648\u0627\u0646\u062a\u0638\u0631 5 \u062b\u0648\u0627\u0646\u064d \u0628\u0647\u062f\u0648\u0621.', sel: '\u0641\u064a \u0627\u0644\u0645\u0646\u0632\u0644: \u062a\u062f\u0631\u0651\u0628 \u0639\u0644\u0649 \u0647\u0630\u0647 \u0627\u0644\u062e\u0637\u0648\u0627\u062a \u0641\u064a \u0648\u0642\u062a \u0647\u0627\u062f\u0626 \u0642\u0628\u0644 \u0623\u064a \u0645\u0648\u0642\u0641 \u0635\u0639\u0628.' },
    zh: { name: 'Chinese / \u7b80\u4f53\u4e2d\u6587', dir: 'ltr', general: '\u5bb6\u5ead\u7ec3\u4e60\uff085\u201310\u5206\u949f\uff09\uff1a\u5148\u5927\u58f0\u793a\u8303\u4e00\u4e2a\u4f8b\u5b50\uff0c\u4e00\u8d77\u5b8c\u6210\u7b2c\u4e00\u9898\uff0c\u518d\u8ba9\u5b69\u5b50\u72ec\u7acb\u5c1d\u8bd5\u3002\u9047\u5230\u9519\u8bef\u65f6\u5e73\u9759\u793a\u8303\u5e76\u4e00\u8d77\u91cd\u8bfb\u3002', aac: '\u5728\u5bb6\u4e2d\uff1a\u81ea\u7136\u8bf4\u8bdd\u65f6\u70b9\u63072\u20133\u4e2a\u6838\u5fc3\u8bcd\uff0c\u7136\u540e\u5b89\u9759\u7b49\u5f855\u79d2\uff0c\u9f13\u52b1\u6bcf\u4e00\u6b21\u6c9f\u901a\u5c1d\u8bd5\u3002', sel: '\u5728\u5bb6\u4e2d\uff1a\u5728\u5b69\u5b50\u60c5\u7eea\u5e73\u9759\u65f6\u4e00\u8d77\u7ec3\u4e60\u8fd9\u4e9b\u6b65\u9aa4\uff0c\u4ece\u7b2c\u4e00\u4e2a\u5c0f\u6b65\u9aa4\u5f00\u59cb\u3002' },
    vi: { name: 'Vietnamese / Ti\u1ebfng Vi\u1ec7t', dir: 'ltr', general: 'Luy\u1ec7n t\u1eadp \u1edf nh\u00e0 (5\u201310 ph\u00fat): l\u00e0m m\u1eabu to m\u1ed9t v\u00ed d\u1ee5, c\u00f9ng l\u00e0m b\u00e0i \u0111\u1ea7u ti\u00ean, r\u1ed3i \u0111\u1ec3 h\u1ecdc sinh t\u1ef1 th\u1eed. S\u1eeda nh\u1eb9 nh\u00e0ng v\u00e0 nh\u1eafc l\u1ea1i c\u00f9ng nhau.', aac: '\u1ede nh\u00e0: ch\u1ec9 v\u00e0o 2\u20133 t\u1eeb c\u1ed1t l\u00f5i tr\u00ean b\u1ea3ng khi n\u00f3i chuy\u1ec7n t\u1ef1 nhi\u00ean v\u00e0 ch\u1edd 5 gi\u00e2y.', sel: '\u1ede nh\u00e0: luy\u1ec7n t\u1eadp c\u00e1c b\u01b0\u1edbc n\u00e0y khi tr\u1ebb \u0111ang b\u00ecnh t\u0129nh, b\u1eaft \u0111\u1ea7u t\u1eeb b\u01b0\u1edbc \u0111\u1ea7u ti\u00ean.' },
    pt: { name: 'Portuguese / Portugu\u00eas', dir: 'ltr', general: 'Pr\u00e1tica em casa (5\u201310 min): demonstre um exemplo em voz alta, fa\u00e7am o primeiro juntos e depois deixe o estudante tentar sozinho.', aac: 'Em casa: aponte para 2 ou 3 palavras-chave na prancha enquanto fala normalmente e aguarde 5 segundos.', sel: 'Em casa: pratique estes passos quando o estudante estiver calmo, come\u00e7ando pelo primeiro passo.' },
    fa: { name: 'Farsi / Dari (\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc)', dir: 'rtl', general: '\u062a\u0645\u0631\u06cc\u0646 \u062f\u0631 \u062e\u0627\u0646\u0647 (5\u201310 \u062f\u0642\u06cc\u0642\u0647): \u0627\u0628\u062a\u062f\u0627 \u06cc\u06a9 \u0646\u0645\u0648\u0646\u0647 \u0631\u0627 \u0628\u0627 \u0635\u062f\u0627\u06cc \u0628\u0644\u0646\u062f \u0646\u0634\u0627\u0646 \u062f\u0647\u06cc\u062f\u060c \u0627\u0648\u0644\u06cc\u0646 \u0645\u0648\u0631\u062f \u0631\u0627 \u0628\u0627 \u0647\u0645 \u0627\u0646\u062c\u0627\u0645 \u062f\u0647\u06cc\u062f \u0648 \u0633\u067e\u0633 \u0627\u062c\u0627\u0632\u0647 \u062f\u0647\u06cc\u062f \u062f\u0627\u0646\u0634\u200c\u0622\u0645\u0648\u0632 \u0628\u0647 \u062a\u0646\u0647\u0627\u06cc\u06cc \u062a\u0644\u0627\u0634 \u06a9\u0646\u062f.' },
    ur: { name: 'Urdu / \u0627\u0631\u062f\u0648', dir: 'rtl', general: '\u06af\u06be\u0631 \u067e\u0631 \u0645\u0634\u0642 (5\u201310 \u0645\u0646\u0679): \u067e\u06c1\u0644\u06d2 \u0627\u06cc\u06a9 \u0645\u062b\u0627\u0644 \u0628\u0644\u0646\u062f \u0622\u0648\u0627\u0632 \u0633\u06d2 \u062f\u06a9\u06be\u0627\u0626\u06cc\u06ba\u060c \u067e\u06c1\u0644\u0627 \u0633\u0648\u0627\u0644 \u0645\u0644 \u06a9\u0631 \u06a9\u0631\u06cc\u06ba\u060c \u067e\u06be\u0631 \u0637\u0627\u0644\u0628 \u0639\u0644\u0645 \u06a9\u0648 \u062e\u0648\u062f \u06a9\u0648\u0634\u0634 \u06a9\u0631\u0646\u06d2 \u062f\u06cc\u06ba\u06d4' },
    ps: { name: 'Pashto / \u067e\u069a\u062a\u0648', dir: 'rtl', general: '\u067e\u0647 \u06a9\u0648\u0631 \u06a9\u06d0 \u062a\u0645\u0631\u06cc\u0646 (5\u201310 \u062f\u0642\u06cc\u0642\u06d0): \u0644\u0648\u0645\u0693\u06cc \u06cc\u0648 \u0645\u062b\u0627\u0644 \u067e\u0647 \u0644\u0648\u0693 \u063a\u0696 \u0648\u069a\u064a\u0626\u060c \u0644\u0648\u0645\u0693\u06cc \u067e\u0648\u069a\u062a\u0646\u0647 \u064a\u0648\u0681\u0627\u06cc \u062d\u0644 \u06a9\u0693\u0626\u060c \u0628\u06cc\u0627 \u0632\u062f\u0647 \u06a9\u0648\u0648\u0646\u06a9\u064a \u062a\u0647 \u0648\u062e\u062a \u0648\u0631\u06a9\u0693\u0626\u06d4' },
    so: { name: 'Somali / Soomaali', dir: 'ltr', general: 'Ku-celcelinta guriga (5\u201310 daqiiqo): tusaale u sheeg cod dheer, kan koowaad wada sameeya, dabadeed ardaygu keligiis ha isku dayo.' },
    ht: { name: 'Haitian Creole / Krey\u00f2l Ayisyen', dir: 'ltr', general: 'Pratik lakay (5\u201310 minit): montre yon egzanp a vwa wo, f\u00e8 premye a ansanm, epi kite el\u00e8v la eseye pou kont li.' },
    sw: { name: 'Swahili / Kiswahili', dir: 'ltr', general: 'Mazoezi nyumbani (dakika 5\u201310): onyesha mfano mmoja kwa sauti, fanyeni swali la kwanza pamoja, kisha mwache mwanafunzi ajaribu mwenyewe.' },
    ln: { name: 'Lingala', dir: 'ltr', general: 'Komeka na ndako (miniti 5\u201310): lakisa ndakisa moko na mongongo makasi, b\u00f3sala ya liboso elongo, sima tika mwana ameka ye moko.' },
    rw: { name: 'Kinyarwanda', dir: 'ltr', general: 'Imyitozo mu rugo (iminota 5\u201310): tanga urugero mu ijwi riranguruye, mukorane ikibazo cya mbere, hanyuma umunyeshuri agerageze wenyine.' },
    rn: { name: 'Kirundi', dir: 'ltr', general: 'Imyimenyerezo muhira (iminota 5\u201310): tanga akarorero mw\u2019ijwi riranguruye, mukorane ica mbere, hanyuma umunyeshure agerageze wenyene.' },
    uk: { name: 'Ukrainian / \u0423\u043a\u0440\u0430\u0457\u043d\u0441\u044c\u043a\u0430', dir: 'ltr', general: '\u041f\u0440\u0430\u043a\u0442\u0438\u043a\u0430 \u0432\u0434\u043e\u043c\u0430 (5\u201310 \u0445\u0432): \u043f\u043e\u043a\u0430\u0436\u0456\u0442\u044c \u043e\u0434\u0438\u043d \u043f\u0440\u0438\u043a\u043b\u0430\u0434 \u0443\u0433\u043e\u043b\u043e\u0441, \u0432\u0438\u043a\u043e\u043d\u0430\u0439\u0442\u0435 \u043f\u0435\u0440\u0448\u0435 \u0437\u0430\u0432\u0434\u0430\u043d\u043d\u044f \u0440\u0430\u0437\u043e\u043c, \u0430 \u043f\u043e\u0442\u0456\u043c \u0434\u0430\u0439\u0442\u0435 \u0443\u0447\u043d\u044e \u0441\u043f\u0440\u043e\u0431\u0443\u0432\u0430\u0442\u0438 \u0441\u0430\u043c\u043e\u0441\u0442\u0456\u0439\u043d\u043e.' },
    ru: { name: 'Russian / \u0420\u0443\u0441\u0441\u043a\u0438\u0439', dir: 'ltr', general: '\u041f\u0440\u0430\u043a\u0442\u0438\u043a\u0430 \u0434\u043e\u043c\u0430 (5\u201310 \u043c\u0438\u043d): \u043f\u043e\u043a\u0430\u0436\u0438\u0442\u0435 \u043e\u0434\u0438\u043d \u043f\u0440\u0438\u043c\u0435\u0440 \u0432\u0441\u043b\u0443\u0445, \u0432\u044b\u043f\u043e\u043b\u043d\u0438\u0442\u0435 \u043f\u0435\u0440\u0432\u043e\u0435 \u0437\u0430\u0434\u0430\u043d\u0438\u0435 \u0432\u043c\u0435\u0441\u0442\u0435, \u0437\u0430\u0442\u0435\u043c \u0434\u0430\u0439\u0442\u0435 \u0443\u0447\u0435\u043d\u0438\u043a\u0443 \u043f\u043e\u043f\u0440\u043e\u0431\u043e\u0432\u0430\u0442\u044c \u0441\u0430\u043c\u043e\u043c\u0443.' },
    hi: { name: 'Hindi / \u0939\u093f\u0928\u094d\u0926\u0940', dir: 'ltr', general: '\u0918\u0930 \u092a\u0930 \u0905\u092d\u094d\u092f\u093e\u0938 (5\u201310 \u092e\u093f\u0928\u091f): \u090f\u0915 \u0909\u0926\u093e\u0939\u0930\u0923 \u092c\u094b\u0932\u0915\u0930 \u0926\u093f\u0916\u093e\u090f\u0901, \u092a\u0939\u0932\u093e \u092a\u094d\u0930\u0936\u094d\u0928 \u0938\u093e\u0925 \u0915\u0930\u0947\u0902, \u092b\u093f\u0930 \u091b\u093e\u0924\u094d\u0930 \u0915\u094b \u0938\u094d\u0935\u092f\u0902 \u092a\u094d\u0930\u092f\u093e\u0938 \u0915\u0930\u0928\u0947 \u0926\u0947\u0902\u0964' },
    bn: { name: 'Bengali / \u09ac\u09be\u0982\u09b2\u09be', dir: 'ltr', general: '\u09ac\u09be\u09a1\u09bc\u09bf\u09a4\u09c7 \u0985\u09a8\u09c1\u09b6\u09c0\u09b2\u09a8 (5\u201310 \u09ae\u09bf\u09a8\u09bf\u099f): \u098f\u0995\u099f\u09bf \u0989\u09a6\u09be\u09b9\u09b0\u09a3 \u099c\u09cb\u09b0\u09c7 \u09a6\u09c7\u0996\u09be\u09a8, \u09aa\u09cd\u09b0\u09a5\u09ae\u099f\u09bf \u098f\u0995\u09b8\u0999\u09cd\u0997\u09c7 \u0995\u09b0\u09c1\u09a8, \u09a4\u09be\u09b0\u09aa\u09b0 \u09b6\u09bf\u0995\u09cd\u09b7\u09be\u09b0\u09cd\u09a5\u09c0\u0995\u09c7 \u09a8\u09bf\u099c\u09c7 \u099a\u09c7\u09b7\u09cd\u099f\u09be \u0995\u09b0\u09a4\u09c7 \u09a6\u09bf\u09a8\u0964' },
    ne: { name: 'Nepali / \u0928\u0947\u092a\u093e\u0932\u0940', dir: 'ltr', general: '\u0918\u0930\u092e\u093e \u0905\u092d\u094d\u092f\u093e\u0938 (5\u201310 \u092e\u093f\u0928\u0947\u091f): \u090f\u0909\u091f\u093e \u0909\u0926\u093e\u0939\u0930\u0923 \u092c\u094b\u0932\u0947\u0930 \u0926\u0947\u0916\u093e\u0909\u0928\u0941\u0939\u094b\u0938\u094d, \u092a\u0939\u093f\u0932\u094b \u0938\u0901\u0917\u0948 \u0917\u0930\u094d\u0928\u0941\u0939\u094b\u0938\u094d, \u0905\u0928\u093f \u0935\u093f\u0926\u094d\u092f\u093e\u0930\u094d\u0925\u0940\u0932\u093e\u0908 \u0906\u092b\u0948\u0901 \u092a\u094d\u0930\u092f\u093e\u0938 \u0917\u0930\u094d\u0928 \u0926\u093f\u0928\u0941\u0939\u094b\u0938\u094d\u0964' },
    ko: { name: 'Korean / \ud55c\uad6d\uc5b4', dir: 'ltr', general: '\uac00\uc815 \uc5f0\uc2b5(5\u201310\ubd84): \ud55c \uc608\uc2dc\ub97c \uc18c\ub9ac \ub0b4\uc5b4 \ubcf4\uc5ec \uc8fc\uace0, \uccab \ubb38\uc81c\ub97c \ud568\uaed8 \ud47c \ub4a4 \ud559\uc0dd\uc774 \uc2a4\uc2a4\ub85c \uc2dc\ub3c4\ud558\ub3c4\ub85d \ud574 \uc8fc\uc138\uc694.' },
    tl: { name: 'Tagalog / Filipino', dir: 'ltr', general: 'Pagsasanay sa bahay (5\u201310 minuto): ipakita nang malakas ang isang halimbawa, gawin nang sabay ang una, at hayaang subukan ng mag-aaral nang mag-isa.' },
  };

  function getBilingualFamilyDiCues(homeLanguages, domain) {
    var list = Array.isArray(homeLanguages) ? homeLanguages : (typeof homeLanguages === 'string' && homeLanguages.trim() ? homeLanguages.split(/[,\s]+/) : []);
    var seen = Object.create(null);
    var codes = [];
    list.forEach(function (raw) {
      var code = String(raw || '').trim().toLowerCase().split(/[-_]/)[0];
      if (code && DI_FAMILY_LANG_META[code] && !seen[code] && codes.length < 4) {
        seen[code] = true;
        codes.push(code);
      }
    });
    if (!codes.length) return [];
    var modeKey = domain === 'aac' ? 'aac' : (domain === 'sel' ? 'sel' : 'general');
    return codes.map(function (c) {
      var m = DI_FAMILY_LANG_META[c];
      return { code: c, name: m.name, dir: m.dir, text: m[modeKey] || m.general };
    });
  }

  function buildBilingualFamilyDiCueBlock(homeLanguages, domain) {
    var cues = getBilingualFamilyDiCues(homeLanguages, domain);
    if (!cues.length) return '';
    var esc = function (s) {
      return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    };
    var rows = cues.map(function (c) {
      return '<div class="box" lang="' + esc(c.code) + '" dir="' + esc(c.dir) + '"><strong>' + esc(c.name) + ':</strong> ' + esc(c.text) + '</div>';
    }).join('\n');
    return '\n<section data-di-family-bridge="1">\n<h2>Home-Language Family Carryover Note</h2>\n' + rows + '\n</section>\n';
  }

  function buildManipulativeDiScriptHtml(cfg) {
    var o = cfg && typeof cfg === 'object' ? cfg : {};
    var modeRaw = String(o.mode || 'practice').trim().toLowerCase();
    if (modeRaw === 'probe' || modeRaw === 'check' || o.check === true) return '';
    var actId = String(o.activity || 'manip_base_ten').trim();
    var guide = Object.prototype.hasOwnProperty.call(MANIP_DI_GUIDES, actId) ? MANIP_DI_GUIDES[actId] : MANIP_DI_GUIDES.manip_base_ten;
    var title = String(o.title || guide.name).replace(/\s+/g, ' ').trim() || guide.name;
    var items = Array.isArray(o.items) ? o.items.filter(Boolean) : [];
    var stretch = Array.isArray(o.stretchItems) ? o.stretchItems.filter(Boolean) : [];
    var esc = function (s) {
      return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    };
    var firstItem = items[0] || null;
    var firstPrompt = firstItem ? String(firstItem.prompt || firstItem.word || '').trim() : '';
    var demoLine = String(o.workedExample || (firstItem && firstItem.workedExample) || guide.parallelDemo).trim();
    var css = '@page{margin:11mm}*{box-sizing:border-box}' +
      'body{margin:0;padding:12px 16px;font-family:system-ui,-apple-system,"Segoe UI",Arial,sans-serif;font-size:12.5px;line-height:1.38;color:#000000;background:#ffffff}' +
      'h1{font-size:1.38em;margin:0 0 2px}h2{font-size:1.05em;margin:10px 0 4px;border-bottom:1px solid #000000;padding-bottom:2px}p{margin:3px 0}' +
      '.sub{color:#333333}.box{border:1px solid #808080;border-radius:5px;padding:6px 8px;margin-top:6px;break-inside:avoid}' +
      '.tag{display:inline-block;border:1px solid #000000;border-radius:3px;padding:0 4px;font-size:.82em;font-weight:700;margin-right:4px}' +
      'ol{margin:4px 0 0;padding-left:1.4em}ol li{margin:3px 0}' +
      'table{width:100%;border-collapse:collapse;margin-top:4px;font-size:.95em}' +
      'th,td{border:1px solid #808080;padding:4px 6px;text-align:left;vertical-align:top}' +
      'th{font-weight:700;background:#ffffff}' +
      '.items{list-style:none;margin:4px 0 0;padding:0}' +
      '.items li{border-top:1px solid #808080;padding:4px 0;display:flex;justify-content:space-between;gap:8px;break-inside:avoid}' +
      '.item-main{flex:1 1 auto}.item-cue{display:block;font-size:.92em;color:#333333}' +
      '.tally{flex:0 0 auto;white-space:nowrap;font-family:ui-monospace,Consolas,monospace;font-size:.92em}' +
      '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}' +
      '@media (forced-colors:active){body,.box,.tag,table,th,td{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}' +
      '@media print{.screen{display:none}body{padding:0}}';
    var miscRows = guide.misconceptions.map(function (pair) {
      return '<tr><td>' + esc(pair[0]) + '</td><td>' + esc(pair[1]) + '</td></tr>';
    }).join('\n');
    var itemRows = items.map(function (it, idx) {
      var pTxt = String(it.prompt || it.word || ('Item ' + (idx + 1))).trim();
      var cueTxt = typeof it.workedExample === 'string' && it.workedExample.trim() ? it.workedExample.trim() : '';
      return '<li><div class="item-main"><strong>' + (idx + 1) + '. ' + esc(pTxt) + '</strong>' +
        (cueTxt ? '<span class="item-cue">' + esc(cueTxt) + '</span>' : '') + '</div>' +
        '<span class="tally" aria-label="Tally boxes">[ + ] [ \u2212 ]</span></li>';
    }).join('\n');
    var stretchHtml = stretch.length
      ? '<div class="box" data-di-stretch="1"><strong>Stretch items (do not pre-teach today; keep fresh for after mastery)</strong><ul>' +
        stretch.map(function (sIt) { return '<li>' + esc(String(sIt.prompt || sIt.word || '')) + '</li>'; }).join('') +
        '</ul></div>\n'
      : '';
    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; script-src \'none\'; object-src \'none\'">\n' +
      '<title>' + esc('Teacher DI script: ' + title) + '</title>\n<style>' + css + '</style>\n</head>\n<body>\n<main>\n' +
      '<h1>Teacher DI script: ' + esc(title) + '</h1>\n' +
      '<p class="sub">' + esc(guide.name) + ' &middot; CRA Direct Instruction (For the adult; do not hand to the student.)</p>\n' +
      '<p class="screen">To print this page, use Print in your browser&rsquo;s menu.</p>\n' +
      '<h2>1. Objective &amp; Manipulative Setup</h2>\n' +
      '<p>' + esc(guide.objective) + ' Use Practice mode for guided builds with misconception feedback; switch to a separate Check file when you want independent verification.</p>\n' +
      '<h2>2. I Do (My Turn) &mdash; Parallel Board Demo</h2>\n' +
      '<div class="box" data-di-demo="1"><p><span class="tag">I Do</span><strong>Model with different numbers so Problem 1 stays unspoiled:</strong></p>' +
      '<p>' + esc(demoLine) + '</p>' +
      '<p>' + esc(guide.concreteCue) + '</p></div>\n' +
      '<h2>3. We Do &amp; You Do &mdash; Guided Concrete-to-Abstract Bridge</h2>\n' +
      '<ol data-di-steps="1">\n' +
      '<li><span class="tag">I Do</span><strong>Watch me.</strong> Model the parallel example above on the board or interactive screen, naming each place value, part, hop, or step aloud.</li>\n' +
      '<li><span class="tag">We Do</span><strong>Do it with me.</strong> ' + (firstPrompt ? 'Open Problem 1 (&ldquo;' + esc(firstPrompt) + '&rdquo;) together. Ask the student to state the first step before moving pieces.' : 'Work Problem 1 together, asking the student to name each move aloud.') + '</li>\n' +
      '<li><span class="tag">You Do</span><strong>Your turn.</strong> Have the student build and submit the remaining problems independently while explaining why the model matches the number or equation.</li>\n' +
      '<li><span class="tag">3-Step Fix</span><strong>If a student misses:</strong> (1) Model the matching fix from the table below, (2) guide the student to rebuild it with you, and (3) go back 1 problem before retrying independently.</li>\n' +
      '</ol>\n' +
      '<h2>4. Watch-For Misconceptions &amp; Fixes</h2>\n' +
      '<table data-di-misconceptions="1" aria-label="Watch-for misconceptions and instructional fixes"><thead><tr><th scope="col">If the student...</th><th scope="col">What to say and show</th></tr></thead><tbody>\n' +
      miscRows + '\n</tbody></table>\n' +
      '<h2>5. Problem List &amp; Clipboard Tally</h2>\n' +
      '<p class="sub">Clipboard key: circle + if built accurately on the first try; circle \u2212 if guided or retried; star \u2212 when accurate after going back 1 problem.</p>\n' +
      '<ul class="items" data-di-items="1">\n' + itemRows + '\n</ul>\n' +
      stretchHtml +
      buildBilingualFamilyDiCueBlock(o.homeLanguages, 'general') +
      '</main>\n</body>\n</html>\n';
  }

  var QN_MATH_DI_GUIDES = {
    digits_single: { name: 'Single Digits (0-9)', cue: 'Name each digit smoothly left-to-right; contrast look-alike shapes (6 vs. 9, 2 vs. 5) before timing.' },
    digits_teen_decade: { name: 'Teen vs. Decade Numbers', cue: 'Model contrast pairs aloud before starting: 13 ("thir-TEEN", 1 ten) vs. 30 ("thir-TY", 3 tens); 14 vs. 40; 17 vs. 70.' },
    subitize_dots: { name: 'Subitize Dot Patterns', cue: 'Model 5-group chunking: "Spot the 5-group immediately, then add the extra dots (5 and 2 = 7) without counting one by one."' },
    math_make_10: { name: 'Make-10 Facts', cue: 'Model filling a ten-frame: "I see 6, so 4 empty spaces remain -> 6 + 4 = 10."' },
    math_doubles: { name: 'Doubles Facts', cue: 'Model equal pairs: "Double 4 is 4 + 4 = 8; picture two matching rows."' },
    math_mult_2_5_10: { name: 'Friendly Multiplication (×2, ×5, ×10)', cue: 'Review the three anchors first: ×2 doubles, ×5 skip-counts by 5s, ×10 places a 0 in the ones place.' },
    math_squares: { name: 'Square Facts', cue: 'Model equal rows and columns: "4 × 4 makes a 4-by-4 square of 16."' },
    quantity_stroop: { name: 'Quantity Stroop (Count Items, Ignore Digit)', cue: 'Model suppressing the numeral: "Three 5s -> count how many symbols you see (3), not the digit printed."' },
    number_size_stroop: { name: 'Number Size Stroop (Value vs. Font Size)', cue: 'Model comparing quantity value: "Tiny 9 beats giant 2 because 9 is the greater value."' },
  };

  function buildQuickNamingMathDiScriptHtml(cfg) {
    var o = cfg && typeof cfg === 'object' ? cfg : {};
    var modeRaw = String(o.mode || 'practice').trim().toLowerCase();
    if (modeRaw === 'probe' || modeRaw === 'check' || o.check === true) return '';
    var modeId = String(o.modeId || 'digits_teen_decade').trim();
    var guide = Object.prototype.hasOwnProperty.call(QN_MATH_DI_GUIDES, modeId) ? QN_MATH_DI_GUIDES[modeId] : QN_MATH_DI_GUIDES.digits_teen_decade;
    var title = String(o.title || guide.name).replace(/\s+/g, ' ').trim() || guide.name;
    var syms = Array.isArray(o.symbols) ? o.symbols.filter(Boolean).slice(0, 40) : [];
    var esc = function (s) {
      return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    };
    var css = '@page{margin:11mm}*{box-sizing:border-box}body{margin:0;padding:12px 16px;font-family:system-ui,-apple-system,"Segoe UI",Arial,sans-serif;font-size:13px;line-height:1.4;color:#000000;background:#ffffff}h1{font-size:1.38em;margin:0 0 2px}h2{font-size:1.05em;margin:10px 0 4px;border-bottom:1px solid #000000;padding-bottom:2px}.box{border:1px solid #808080;border-radius:5px;padding:6px 8px;margin-top:6px}.tag{display:inline-block;border:1px solid #000000;border-radius:3px;padding:0 4px;font-size:.82em;font-weight:700;margin-right:4px}.syms{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:6px;list-style:none;padding:0}.syms li{border:1px solid #808080;padding:4px 6px;display:flex;justify-content:space-between;font-weight:700}@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}@media (forced-colors:active){body,.box,.tag,.syms li{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}@media print{.screen{display:none}body{padding:0}}';
    var symHtml = syms.length
      ? '<h2>Items &amp; Tally</h2><ul class="syms" data-qn-di-items="1">' + syms.map(function (s) {
        var lbl = typeof s === 'string' ? s : String(s.display || s.label || s.answer || '');
        return '<li><span>' + esc(lbl) + '</span><span>[ + ][ \u2212 ]</span></li>';
      }).join('') + '</ul>'
      : '';
    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; script-src \'none\'; object-src \'none\'">\n' +
      '<title>' + esc('Teacher DI script: ' + title) + '</title>\n<style>' + css + '</style>\n</head>\n<body>\n<main>\n' +
      '<h1>Teacher DI script: ' + esc(title) + '</h1>\n' +
      '<p>' + esc(guide.name) + ' &middot; Quick Naming Math Warm-Up (For the adult.)</p>\n' +
      '<div class="box" data-qn-di-cue="1"><p><span class="tag">I Do</span><strong>Strategy focus:</strong> ' + esc(guide.cue) + '</p></div>\n' +
      '<h2>Routine (2 minutes before student practice)</h2>\n' +
      '<ol><li><span class="tag">I Do</span>Model 2 parallel examples aloud using the strategy cue above.</li>' +
      '<li><span class="tag">We Do</span>Point under Row 1 together and name 4 items in steady rhythm without rushing.</li>' +
      '<li><span class="tag">You Do</span>Student completes the Quick Naming file or sheet independently.</li>' +
      '<li><span class="tag">Fix</span>If the student hesitates or swaps a pair, stop calmly, model the exact contrast, say it together, and go back 2 items.</li></ol>\n' +
      symHtml + buildBilingualFamilyDiCueBlock(o.homeLanguages, 'general') + '\n</main>\n</body>\n</html>\n';
  }

  var STEM_DI_GUIDES = {
    stem_circuit: {
      name: 'Simple Circuit Lab',
      objective: 'Analyze series vs. parallel circuits and compute total resistance and current using Ohm\u2019s law (I = V / R).',
      parallelDemo: 'Series loop with 12 V battery and two 3-ohm bulbs: total R = 3 + 3 = 6 ohms, so current I = 12 / 6 = 2 A. If one switch opens, the entire series loop opens.',
      concreteCue: 'Say: "Trace the path from the battery (+) around to (-). In series, resistances add (R1 + R2); in parallel, each branch gets full battery voltage."',
      misconceptions: [
        ['Adds parallel resistances like series (R_total = R1 + R2)', 'Compare brightness: "Each parallel branch has its own path to the battery, so opening one branch leaves the other lit and total resistance is smaller than one branch."'],
        ['Divides R by V instead of V by R for current', 'Write the triangle: "Current I equals Voltage divided by Resistance (I = V / R). Put voltage on top."'],
        ['Forgets to close the main switch before reading current', 'Trace the gap: "An open switch breaks the loop, so current drops to 0 A until the path closes."'],
      ],
    },
    stem_data_explorer: {
      name: 'Data & Graph Explorer',
      objective: 'Filter grouped datasets, compare Bar vs. Dot/Range views, and compute range, median, and mean from recorded values.',
      parallelDemo: 'Dataset values 4, 6, 8, 10: Range = 10 - 4 = 6; Median = middle of 6 and 8 = 7; Mean = (4 + 6 + 8 + 10) / 4 = 7.',
      concreteCue: 'Say: "Check the active group filter first. Order values least to greatest for Range (max - min) and Median (middle); sum and divide by Count for Mean."',
      misconceptions: [
        ['Confuses median (middle value) with mean (average)', 'Point to the sorted list: "Median is the middle position when ordered; Mean shares the total equally across all trials."'],
        ['Reads All Groups instead of filtering to the named group', 'Point to the Filter bar: "Re-read which group the question asks for and tap that group button first."'],
        ['Computes range as max + min instead of max - min', 'Trace the Dot/Range span: "Range measures spread from lowest to highest: subtract Min from Max."'],
      ],
    },
    stem_geometry_grid: {
      name: 'Geometry Area, Perimeter & Angle Lab',
      objective: 'Construct target areas and perimeters on unit grids, adjust rectangle/triangle dimensions, and classify or build angles using the 90-degree benchmark.',
      parallelDemo: 'A 3 by 4 rectangle has Area = 3 \u00d7 4 = 12 square units (squares inside) and Perimeter = 3 + 4 + 3 + 4 = 14 units (edges around the outside).',
      concreteCue: 'Say: "Area counts the shaded squares inside. Perimeter walks around the outside boundary edges. For angles, compare the ray to the dashed 90-degree corner."',
      misconceptions: [
        ['Swaps Area and Perimeter on the unit tile grid', 'Trace the border vs. inside: "Tap inside each shaded square to count Area; walk your finger along the bold outer edges to count Perimeter."'],
        ['Leaves shaded tiles in disconnected pieces', 'Check edge-to-edge sharing: "Connect every shaded tile along a full side so it forms one continuous shape."'],
        ['Forgets to divide by 2 for right triangle area (uses b \u00d7 h)', 'Show the half-rectangle: "A right triangle is half of a rectangle: multiply base \u00d7 height, then divide by 2."'],
        ['Confuses acute (< 90 deg) and obtuse (> 90 deg)', 'Point to the dashed 90-degree corner: "Inside the corner is acute (< 90); wider than the corner is obtuse (91-179)."'],
      ],
    },
    stem_forces_lever: {
      name: 'Balanced Forces & Simple Machines Lab',
      objective: 'Balance seesaw levers by equating torque (Force \u00d7 Distance) and calculate inclined plane IMA (Length / Height) and effort force (Load / IMA).',
      parallelDemo: 'Left side: 4 N at notch 3 gives torque 4 \u00d7 3 = 12. Right side balances at notch 2 with 6 N (6 \u00d7 2 = 12). On a 6 m ramp rising 2 m, IMA = 6 / 2 = 3.',
      concreteCue: 'Say: "Multiply Force times Distance on each side of the fulcrum until both torques match. For ramps, divide Length by Height for IMA, then divide Load by IMA."',
      misconceptions: [
        ['Matches weights only and ignores notch distance', 'Point to the fulcrum notches: "A smaller weight farther from the fulcrum can balance a heavier weight closer in: multiply weight \u00d7 distance."'],
        ['Computes IMA as Height / Length instead of Length / Height', 'Check reasonableness: "A longer gentle ramp makes lifting easier, so IMA is greater than 1: Length divided by Height."'],
        ['Multiplies Load by IMA instead of dividing for effort force', 'Ask: "Does a ramp make the push smaller or larger? Smaller, so divide Load by IMA."'],
      ],
    },
  };

  function buildStemMathDiScriptHtml(cfg) {
    var o = cfg && typeof cfg === 'object' ? cfg : {};
    var modeRaw = String(o.mode || 'practice').trim().toLowerCase();
    if (modeRaw === 'probe' || modeRaw === 'check' || o.check === true) return '';
    var actId = String(o.activity || 'stem_geometry_grid').trim();
    var guide = Object.prototype.hasOwnProperty.call(STEM_DI_GUIDES, actId) ? STEM_DI_GUIDES[actId] : STEM_DI_GUIDES.stem_geometry_grid;
    var title = String(o.title || guide.name).replace(/\s+/g, ' ').trim() || guide.name;
    var items = Array.isArray(o.items) ? o.items.filter(Boolean) : [];
    var esc = function (s) {
      return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    };
    var firstPrompt = items[0] ? String(items[0].prompt || items[0].word || '').trim() : '';
    var css = '@page{margin:11mm}*{box-sizing:border-box}body{margin:0;padding:12px 16px;font-family:system-ui,-apple-system,"Segoe UI",Arial,sans-serif;font-size:12.5px;line-height:1.38;color:#000000;background:#ffffff}h1{font-size:1.38em;margin:0 0 2px}h2{font-size:1.05em;margin:10px 0 4px;border-bottom:1px solid #000000;padding-bottom:2px}p{margin:3px 0}.sub{color:#333333}.box{border:1px solid #808080;border-radius:5px;padding:6px 8px;margin-top:6px;break-inside:avoid}.tag{display:inline-block;border:1px solid #000000;border-radius:3px;padding:0 4px;font-size:.82em;font-weight:700;margin-right:4px}ol{margin:4px 0 0;padding-left:1.4em}ol li{margin:3px 0}table{width:100%;border-collapse:collapse;margin-top:4px;font-size:.95em}th,td{border:1px solid #808080;padding:4px 6px;text-align:left;vertical-align:top}.items{list-style:none;margin:4px 0 0;padding:0}.items li{border-top:1px solid #808080;padding:4px 0;display:flex;justify-content:space-between;gap:8px;break-inside:avoid}.tally{flex:0 0 auto;white-space:nowrap;font-family:ui-monospace,Consolas,monospace;font-size:.92em}@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}@media (forced-colors:active){body,.box,.tag,table,th,td{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}@media print{.screen{display:none}body{padding:0}}';
    var miscRows = guide.misconceptions.map(function (pair) {
      return '<tr><td>' + esc(pair[0]) + '</td><td>' + esc(pair[1]) + '</td></tr>';
    }).join('\n');
    var itemRows = items.map(function (it, idx) {
      return '<li><span><strong>' + (idx + 1) + '. ' + esc(String(it.prompt || it.word || ('Task ' + (idx + 1))).trim()) + '</strong></span><span class="tally">[ + ] [ \u2212 ]</span></li>';
    }).join('\n');
    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; script-src \'none\'; object-src \'none\'">\n' +
      '<title>' + esc('Teacher DI script: ' + title) + '</title>\n<style>' + css + '</style>\n</head>\n<body>\n<main>\n' +
      '<h1>Teacher DI script: ' + esc(title) + '</h1>\n' +
      '<p class="sub">' + esc(guide.name) + ' &middot; STEM Math Direct Instruction (For the adult; do not hand to the student.)</p>\n' +
      '<p class="screen">To print this page, use Print in your browser&rsquo;s menu.</p>\n' +
      '<h2>1. Objective &amp; Lab Setup</h2>\n<p>' + esc(guide.objective) + '</p>\n' +
      '<h2>2. I Do (My Turn) &mdash; Parallel Board Demo</h2>\n' +
      '<div class="box" data-stem-di-demo="1"><p><span class="tag">I Do</span><strong>Parallel example (different numbers):</strong> ' + esc(guide.parallelDemo) + '</p>' +
      '<p>' + esc(guide.concreteCue) + '</p></div>\n' +
      '<h2>3. We Do &amp; You Do Routine</h2>\n<ol data-stem-di-steps="1">\n' +
      '<li><span class="tag">I Do</span>Model the parallel example aloud, naming the formula or visual benchmark before reading any number.</li>\n' +
      '<li><span class="tag">We Do</span>' + (firstPrompt ? 'Explore Task 1 (&ldquo;' + esc(firstPrompt) + '&rdquo;) together; ask the student to predict the outcome before clicking.' : 'Work Task 1 together, asking the student to predict first and verify on screen.') + '</li>\n' +
      '<li><span class="tag">You Do</span>Student completes the remaining lab tasks independently and explains the evidence or calculation aloud.</li>\n' +
      '<li><span class="tag">3-Step Fix</span>If the student misses: model the matching fix below, rebuild together, then test on a fresh trial.</li>\n</ol>\n' +
      '<h2>4. Watch-For Misconceptions &amp; Fixes</h2>\n<table data-stem-di-misconceptions="1" aria-label="STEM watch-for misconceptions and fixes"><thead><tr><th scope="col">If the student...</th><th scope="col">What to say and show</th></tr></thead><tbody>\n' +
      miscRows + '\n</tbody></table>\n' +
      '<h2>5. Task List &amp; Clipboard Tally</h2>\n<ul class="items" data-stem-di-items="1">\n' + itemRows + '\n</ul>\n' +
      buildBilingualFamilyDiCueBlock(o.homeLanguages, 'general') + '</main>\n</body>\n</html>\n';
  }

  var LIFE_DI_GUIDES = {
    life_money: {
      name: 'Making Change & Budgeting',
      objective: 'Count out exact dollar-and-cent totals, make change using the count-up strategy, and build baskets that stay within a budget.',
      parallelDemo: 'Making change for $4.65 paid with $10.00: count UP from $4.65 -> +10\u00a2 ($4.75) -> +25\u00a2 ($5.00) -> +$5.00 ($10.00). Total change = $5.35.',
      concreteCue: 'Say: "Always start at the cost and count UP to the next friendly coin, then the next dollar, then the bill paid. For budgets, pick needed items first and round up to estimate."',
      misconceptions: [
        ['Subtracts across zeros incorrectly when making change', 'Use the cashier count-up strip: "Skip borrowing across zeros. Add coins to reach the next whole dollar, then add dollar bills up to the amount paid."'],
        ['Picks coins before larger bills or loses track of coin values', 'Sort largest to smallest: "Count bills ($20, $10, $5, $1) first, then quarters (25\u00a2), dimes (10\u00a2), nickels (5\u00a2), pennies (1\u00a2)."'],
        ['Exceeds budget or forgets a required item', 'Check constraints first: "Put the (needed) items in the basket first, estimate dollars left, then pick items that fit."'],
      ],
    },
    life_transit: {
      name: 'Transit & Schedule Reading',
      objective: 'Read transit rows and stop columns, calculate travel duration, and select departures that arrive on time.',
      parallelDemo: 'Need to reach Central Station by 9:00 AM: scan the Central Station column for the latest time at or before 9:00 AM (8:48 AM), then trace left across that same row to find your departure time.',
      concreteCue: 'Say: "Find your destination stop column FIRST, pick an arrival time on or before the deadline, then trace straight across that row to your starting stop."',
      misconceptions: [
        ['Picks a departure time instead of checking the arrival column', 'Use the table highlight: "Highlight your destination column first so you verify arrival before reading departure."'],
        ['Reads across the wrong row when tracing back to the start stop', 'Tap the run row header: "Highlight the whole row so your eyes stay locked on the same bus or train."'],
      ],
    },
    life_calendar: {
      name: 'Calendar, Schedule & Appointments',
      objective: 'Spot open time slots and double-bookings, subtract travel/prep time to find leave-by times, and track due dates.',
      parallelDemo: 'Appointment at 2:30 PM with 35 minutes of travel: count back 30 min to 2:00 PM, then 5 min more -> leave by 1:55 PM.',
      concreteCue: 'Say: "Find the appointment time on the calendar, check for overlapping events, and count backward in friendly chunks (30m, 15m, 5m) for leave-by times."',
      misconceptions: [
        ['Adds travel time instead of subtracting for a leave-by time', 'Ask: "Do you leave BEFORE or AFTER the appointment starts? Before, so count backward from the start time."'],
        ['Misses a conflict on the same day', 'Highlight every event on that day and compare start-to-end windows side by side.'],
      ],
    },
    life_kitchen: {
      name: 'Kitchen & Home Safety',
      objective: 'Identify safe food-handling, stove, and microwave decisions and sequence multi-step kitchen routines in safe order.',
      parallelDemo: 'Safe sequencing: check what prevents hazard FIRST (wash hands / unplug / check microwave-safe container) before heating or handling food.',
      concreteCue: 'Say: "Ask: What hazard could happen here (heat, electricity, germs)? Pick the step that stops the hazard first."',
      misconceptions: [
        ['Puts cooking before prep/safety checks in step ordering', 'Ask: "What MUST happen before turning on heat or touching food? Lock step 1 and the final step first."'],
      ],
    },
    life_laundry: {
      name: 'Laundry & Care Sorting',
      objective: 'Match garment colors and care-tag badges (Cold, Delicate, Do Not Bleach, Air Dry) to the right load and machine settings.',
      parallelDemo: 'Dark wool sweater tagged Cold Wash + Flat Dry -> sort into Delicates (Cold), never Hot/High Dry.',
      concreteCue: 'Say: "Check care tags before color: delicate or special drying tags override normal hot/warm cycles."',
      misconceptions: [
        ['Sorts strictly by color and misses a Cold/Delicate tag', 'Read every badge aloud: "Check all care badges first — a delicate tag goes to the Delicate/Cold load."'],
      ],
    },
    life_signs: {
      name: 'Community & Emergency Signs',
      objective: 'Recognize high-contrast community, hazard, and emergency signs and match each sign to the safest real-world action.',
      parallelDemo: 'Yellow CAUTION Wet Floor -> slow down and walk around the flagged area rather than running across.',
      concreteCue: 'Say: "Look at the color, symbol, and bold keyword together, then state the exact safe action aloud."',
      misconceptions: [
        ['Confuses Caution (slow/careful) with Danger/911 (stop/evacuate/call emergency)', 'Contrast severity: "Red Danger/Emergency means stop immediately or get help; yellow Caution means proceed carefully."'],
      ],
    },
    mixed: {
      name: 'Community Transition Mix',
      objective: 'Apply real-world money, transit, calendar, safety, and independent-living problem solving across mixed daily scenarios.',
      parallelDemo: 'Before answering each card, name the domain aloud ("Money", "Transit", "Calendar", "Safety") and state the one rule you will check first.',
      concreteCue: 'Say: "Read the scenario goal first, check the receipt, timetable, calendar, or tag, and double-check units or times before submitting."',
      misconceptions: [
        ['Rushes from one domain rule into the next without resetting', 'Pause 3 seconds at each new card: "What tool is on screen? Name the rule before clicking."'],
      ],
    },
  };

  function buildLifeSkillsMathDiScriptHtml(cfg) {
    var o = cfg && typeof cfg === 'object' ? cfg : {};
    var modeRaw = String(o.mode || 'practice').trim().toLowerCase();
    if (modeRaw === 'probe' || modeRaw === 'check' || o.check === true) return '';
    var actId = String(o.activity || 'life_money').trim();
    var guide = Object.prototype.hasOwnProperty.call(LIFE_DI_GUIDES, actId) ? LIFE_DI_GUIDES[actId] : LIFE_DI_GUIDES.life_money;
    var title = String(o.title || guide.name).replace(/\s+/g, ' ').trim() || guide.name;
    var items = Array.isArray(o.items) ? o.items.filter(Boolean) : [];
    if (!items.length && Array.isArray(o.blocks)) {
      o.blocks.forEach(function (b) { if (b && Array.isArray(b.items)) items = items.concat(b.items); });
    }
    var esc = function (s) {
      return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    };
    var firstPrompt = items[0] ? String(items[0].prompt || items[0].word || '').trim() : '';
    var css = '@page{margin:11mm}*{box-sizing:border-box}body{margin:0;padding:12px 16px;font-family:system-ui,-apple-system,"Segoe UI",Arial,sans-serif;font-size:12.5px;line-height:1.38;color:#000000;background:#ffffff}h1{font-size:1.38em;margin:0 0 2px}h2{font-size:1.05em;margin:10px 0 4px;border-bottom:1px solid #000000;padding-bottom:2px}p{margin:3px 0}.sub{color:#333333}.box{border:1px solid #808080;border-radius:5px;padding:6px 8px;margin-top:6px;break-inside:avoid}.tag{display:inline-block;border:1px solid #000000;border-radius:3px;padding:0 4px;font-size:.82em;font-weight:700;margin-right:4px}ol{margin:4px 0 0;padding-left:1.4em}ol li{margin:3px 0}table{width:100%;border-collapse:collapse;margin-top:4px;font-size:.95em}th,td{border:1px solid #808080;padding:4px 6px;text-align:left;vertical-align:top}.items{list-style:none;margin:4px 0 0;padding:0}.items li{border-top:1px solid #808080;padding:4px 0;display:flex;justify-content:space-between;gap:8px;break-inside:avoid}.tally{flex:0 0 auto;white-space:nowrap;font-family:ui-monospace,Consolas,monospace;font-size:.92em}@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}@media (forced-colors:active){body,.box,.tag,table,th,td{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}@media print{.screen{display:none}body{padding:0}}';
    var miscRows = guide.misconceptions.map(function (pair) {
      return '<tr><td>' + esc(pair[0]) + '</td><td>' + esc(pair[1]) + '</td></tr>';
    }).join('\n');
    var itemRows = items.map(function (it, idx) {
      return '<li><span><strong>' + (idx + 1) + '. ' + esc(String(it.prompt || it.word || ('Scenario ' + (idx + 1))).trim()) + '</strong></span><span class="tally">[ + ] [ \u2212 ]</span></li>';
    }).join('\n');
    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; script-src \'none\'; object-src \'none\'">\n' +
      '<title>' + esc('Teacher DI script: ' + title) + '</title>\n<style>' + css + '</style>\n</head>\n<body>\n<main>\n' +
      '<h1>Teacher DI script: ' + esc(title) + '</h1>\n' +
      '<p class="sub">' + esc(guide.name) + ' &middot; Functional Life Skills Direct Instruction (For the adult / job coach.)</p>\n' +
      '<p class="screen">To print this page, use Print in your browser&rsquo;s menu.</p>\n' +
      '<h2>1. Objective &amp; Real-World Setup</h2>\n<p>' + esc(guide.objective) + '</p>\n' +
      '<h2>2. I Do (My Turn) &mdash; Parallel Model</h2>\n' +
      '<div class="box" data-life-di-demo="1"><p><span class="tag">I Do</span><strong>Parallel example:</strong> ' + esc(guide.parallelDemo) + '</p>' +
      '<p>' + esc(guide.concreteCue) + '</p></div>\n' +
      '<h2>3. We Do &amp; You Do Routine</h2>\n<ol data-life-di-steps="1">\n' +
      '<li><span class="tag">I Do</span>Demonstrate the parallel scenario aloud using real or on-screen bills, schedules, or tags.</li>\n' +
      '<li><span class="tag">We Do</span>' + (firstPrompt ? 'Walk through Scenario 1 (&ldquo;' + esc(firstPrompt) + '&rdquo;) together; have the student talk through each step before pressing Check.' : 'Walk through Scenario 1 together before independent practice.') + '</li>\n' +
      '<li><span class="tag">You Do</span>Student completes the remaining scenarios independently, fading verbal prompts as confidence builds.</li>\n' +
      '<li><span class="tag">3-Step Fix</span>If the student misses: model the matching fix below, practice one step together, then retry independently.</li>\n</ol>\n' +
      '<h2>4. Watch-For Errors &amp; Coaching Fixes</h2>\n<table data-life-di-misconceptions="1" aria-label="Life skills errors and coaching fixes"><thead><tr><th scope="col">If the student...</th><th scope="col">What to say and show</th></tr></thead><tbody>\n' +
      miscRows + '\n</tbody></table>\n' +
      '<h2>5. Scenario List &amp; Independence Tally</h2>\n<ul class="items" data-life-di-items="1">\n' + itemRows + '\n</ul>\n' +
      buildBilingualFamilyDiCueBlock(o.homeLanguages, 'general') + '</main>\n</body>\n</html>\n';
  }

  function buildAacPartnerScriptHtml(cfg) {
    var o = cfg && typeof cfg === 'object' ? cfg : {};
    var title = String(o.title || 'AAC Communication Board').replace(/\s+/g, ' ').trim() || 'AAC Communication Board';
    var rawCells = Array.isArray(o.cells) ? o.cells : [];
    var coreWords = [];
    var fringeWords = [];
    rawCells.forEach(function (c) {
      if (!c) return;
      var lbl = String(c.label || c.text || c.word || '').replace(/\s+/g, ' ').trim();
      if (!lbl) return;
      var cat = String(c.category || c.pos || c.group || '').toLowerCase();
      if (cat === 'core' || cat === 'pronoun' || cat === 'verb' || cat === 'action' || /^(i|want|more|help|stop|go|like|look|turn|open|finished|all done|yes|no|please|wait|different|my turn)$/i.test(lbl)) {
        if (coreWords.indexOf(lbl) < 0) coreWords.push(lbl);
      } else if (fringeWords.indexOf(lbl) < 0) {
        fringeWords.push(lbl);
      }
    });
    if (!coreWords.length) coreWords = ['want', 'more', 'help', 'look', 'stop', 'go'];
    if (!fringeWords.length) fringeWords = ['this', 'break', 'turn', 'book', 'water'];
    var phrases = [];
    var addPhrase = function (p) { if (p && phrases.indexOf(p) < 0 && phrases.length < 8) phrases.push(p); };
    for (var i = 0; i < Math.min(coreWords.length, 4); i++) {
      var cw = coreWords[i];
      var fw = fringeWords[i % fringeWords.length];
      if (cw.toLowerCase() !== fw.toLowerCase()) addPhrase(cw + ' + ' + fw);
    }
    if (coreWords.length >= 2) addPhrase(coreWords[0] + ' + ' + coreWords[1]);
    if (fringeWords.length >= 2) addPhrase(coreWords[0] + ' + ' + fringeWords[1]);
    var esc = function (s) {
      return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    };
    var css = '@page{margin:11mm}*{box-sizing:border-box}body{margin:0;padding:12px 16px;font-family:system-ui,-apple-system,"Segoe UI",Arial,sans-serif;font-size:12.5px;line-height:1.4;color:#000000;background:#ffffff}h1{font-size:1.38em;margin:0 0 2px}h2{font-size:1.05em;margin:10px 0 4px;border-bottom:1px solid #000000;padding-bottom:2px}p{margin:3px 0}.sub{color:#333333}.box{border:1px solid #808080;border-radius:5px;padding:6px 8px;margin-top:6px;break-inside:avoid}.tag{display:inline-block;border:1px solid #000000;border-radius:3px;padding:0 4px;font-size:.82em;font-weight:700;margin-right:4px}ol{margin:4px 0 0;padding-left:1.4em}ol li{margin:3px 0}table{width:100%;border-collapse:collapse;margin-top:4px;font-size:.95em}th,td{border:1px solid #808080;padding:4px 6px;text-align:left;vertical-align:top}.items{list-style:none;margin:4px 0 0;padding:0}.items li{border-top:1px solid #808080;padding:4px 0;display:flex;justify-content:space-between;gap:8px;break-inside:avoid}.tally{flex:0 0 auto;white-space:nowrap;font-family:ui-monospace,Consolas,monospace;font-size:.92em}@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}@media (forced-colors:active){body,.box,.tag,table,th,td{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}@media print{.screen{display:none}body{padding:0}}';
    var phraseRows = phrases.map(function (ph, idx) {
      return '<li><span><strong>' + (idx + 1) + '. ' + esc(ph) + '</strong> &mdash; point to each symbol naturally while speaking the full sentence</span><span class="tally">[ ] Modeled &nbsp; [ ] Student initiated</span></li>';
    }).join('\n');
    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; script-src \'none\'; object-src \'none\'">\n' +
      '<title>' + esc('AAC Partner Modeling Script (ALS): ' + title) + '</title>\n<style>' + css + '</style>\n</head>\n<body>\n<main>\n' +
      '<h1>AAC Partner Modeling Script: ' + esc(title) + '</h1>\n' +
      '<p class="sub">Aided Language Stimulation (ALS) Guide &middot; For communication partners, teachers, and families</p>\n' +
      '<p class="screen">To print this guide, use Print in your browser&rsquo;s menu.</p>\n' +
      '<h2>1. Core Aided Language Stimulation Rules</h2>\n' +
      '<ol data-aac-als-rules="1">\n' +
      '<li><span class="tag">Model Without Expectation</span>Point to 1&ndash;2 key symbols on this board while you talk naturally; do not quiz or demand an immediate tap back.</li>\n' +
      '<li><span class="tag">10-Second Expectant Pause</span>After asking a question or modeling a phrase, lean slightly forward and wait silently up to 10 seconds to give motor and language processing time.</li>\n' +
      '<li><span class="tag">Expand +1 Word</span>When the student activates one word (e.g., &ldquo;' + esc(coreWords[0]) + '&rdquo;), honor it immediately and model one word longer (&ldquo;' + esc(phrases[0] || (coreWords[0] + ' + ' + fringeWords[0])) + '&rdquo;).</li>\n' +
      '<li><span class="tag">Respect Autonomy</span>Never grab or force the student&rsquo;s hand (avoid hand-over-hand prompting). Model on the board or point near the quadrant instead.</li>\n' +
      '</ol>\n' +
      '<h2>2. Ready-to-Model Phrases From This Board</h2>\n' +
      '<div class="box"><p><strong>Core words available:</strong> ' + esc(coreWords.slice(0, 12).join(', ')) + '</p>' +
      '<p><strong>Fringe / topic words:</strong> ' + esc(fringeWords.slice(0, 12).join(', ')) + '</p></div>\n' +
      '<ul class="items" data-aac-als-phrases="1">\n' + phraseRows + '\n</ul>\n' +
      '<h2>3. Quick Troubleshooting</h2>\n' +
      '<table aria-label="AAC partner troubleshooting responses"><thead><tr><th scope="col">If the student...</th><th scope="col">Partner response</th></tr></thead><tbody>\n' +
      '<tr><td>Taps repeatedly or explores buttons playfully</td><td>Attribute natural meaning to one tap (&ldquo;Oh, you found ' + esc(coreWords[0]) + '!&rdquo;) and keep the interaction warm and low-pressure.</td></tr>\n' +
      '<tr><td>Does not respond within 5 seconds</td><td>Wait the full 10 seconds, then gently model the target symbol yourself without testing.</td></tr>\n' +
      '<tr><td>Communicates by gesture, vocalization, or gaze</td><td>Honor all communication modes as valid, then map the meaning onto the AAC board (&ldquo;You pointed there &mdash; ' + esc(phrases[0] || 'look') + '!&rdquo;).</td></tr>\n' +
      '</tbody></table>\n' +
      buildBilingualFamilyDiCueBlock(o.homeLanguages, 'aac') +
      '</main>\n</body>\n</html>\n';
  }

  function buildSelCoachingScriptHtml(cfg) {
    var o = cfg && typeof cfg === 'object' ? cfg : {};
    var title = String(o.title || 'Focus, Calm & UDL Toolkit').replace(/\s+/g, ' ').trim() || 'Focus, Calm & UDL Toolkit';
    var activities = Array.isArray(o.activities) ? o.activities.slice() : [];
    var steps = Array.isArray(o.steps) ? o.steps.filter(Boolean) : [];
    var esc = function (s) {
      return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    };
    var css = '@page{margin:11mm}*{box-sizing:border-box}body{margin:0;padding:12px 16px;font-family:system-ui,-apple-system,"Segoe UI",Arial,sans-serif;font-size:12.5px;line-height:1.4;color:#000000;background:#ffffff}h1{font-size:1.38em;margin:0 0 2px}h2{font-size:1.05em;margin:10px 0 4px;border-bottom:1px solid #000000;padding-bottom:2px}p{margin:3px 0}.sub{color:#333333}.box{border:1px solid #808080;border-radius:5px;padding:6px 8px;margin-top:6px;break-inside:avoid}.tag{display:inline-block;border:1px solid #000000;border-radius:3px;padding:0 4px;font-size:.82em;font-weight:700;margin-right:4px}ol{margin:4px 0 0;padding-left:1.4em}ol li{margin:3px 0}table{width:100%;border-collapse:collapse;margin-top:4px;font-size:.95em}th,td{border:1px solid #808080;padding:4px 6px;text-align:left;vertical-align:top}.items{list-style:none;margin:4px 0 0;padding:0}.items li{border-top:1px solid #808080;padding:4px 0;display:flex;justify-content:space-between;gap:8px;break-inside:avoid}.tally{flex:0 0 auto;white-space:nowrap;font-family:ui-monospace,Consolas,monospace;font-size:.92em}@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}@media (forced-colors:active){body,.box,.tag,table,th,td{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}@media print{.screen{display:none}body{padding:0}}';
    var routineList = steps.length ? steps : [
      'Notice one body cue while calm (e.g., shoulders tight, fast breath, restless hands).',
      'Practice choosing one tool on screen (First-Then step, focus timer, or paced breathing).',
      'Walk through one 30-second dry run so the buttons feel familiar before a hard moment.',
      'Agree on a quiet, private visual cue for requesting a reset break without embarrassment.',
    ];
    var stepRows = routineList.map(function (st, idx) {
      return '<li><span><strong>' + (idx + 1) + '. ' + esc(typeof st === 'string' ? st : (st.text || st.label || '')) + '</strong></span><span class="tally">[ ] Modeled &nbsp; [ ] Rehearsed calm</span></li>';
    }).join('\n');
    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; script-src \'none\'; object-src \'none\'">\n' +
      '<title>' + esc('Teach-When-Calm Coaching Script: ' + title) + '</title>\n<style>' + css + '</style>\n</head>\n<body>\n<main>\n' +
      '<h1>Teach-When-Calm Coaching Script: ' + esc(title) + '</h1>\n' +
      '<p class="sub">Direct Instruction for Executive Function &amp; Regulation &middot; Non-scored, private student toolkit</p>\n' +
      '<p class="screen">To print this guide, use Print in your browser&rsquo;s menu.</p>\n' +
      '<h2>1. Golden Rule: Teach When Calm</h2>\n' +
      '<div class="box" data-sel-di-rule="1"><p>Introduce and rehearse every tool in this toolkit during a <strong>calm, low-stress moment</strong> (2&ndash;3 minutes). Never teach a brand-new coping strategy for the first time during frustration or overload.</p>' +
      (activities.length ? '<p><strong>Tools included:</strong> ' + esc(activities.join(', ')) + '</p>' : '') + '</div>\n' +
      '<h2>2. I Do &middot; We Do &middot; You Do Rehearsal</h2>\n' +
      '<ol data-sel-di-steps="1">\n' +
      '<li><span class="tag">I Do</span>Think aloud calmly: &ldquo;When my brain feels busy, I check my First-Then strip or take one paced breath before starting Step 1.&rdquo;</li>\n' +
      '<li><span class="tag">We Do</span>Do one 30-second dry run together on the toolkit while calm so the student knows exactly where each button lives.</li>\n' +
      '<li><span class="tag">You Do</span>Invite the student to pick their preferred reset tool privately (remind them reflection notes stay private unless they choose to share).</li>\n' +
      '<li><span class="tag">Quiet Cue</span>In a busy moment later, keep language brief and neutral: point to the First-Then card or whisper &ldquo;Check your toolkit.&rdquo;</li>\n' +
      '</ol>\n' +
      '<h2>3. Rehearsal Checklist</h2>\n' +
      '<ul class="items" data-sel-di-items="1">\n' + stepRows + '\n</ul>\n' +
      '<h2>4. Coaching Watch-Fors</h2>\n' +
      '<table aria-label="SEL coaching watch-fors and adult responses"><thead><tr><th scope="col">If the student...</th><th scope="col">Supportive adult response</th></tr></thead><tbody>\n' +
      '<tr><td>Refuses the toolkit while already overwhelmed</td><td>Drop verbal demands, offer space or a single quiet choice, and revisit the toolkit later when calm.</td></tr>\n' +
      '<tr><td>Gets stuck on Step 1 of a multi-step task</td><td>Shrink Step 1 into a 60-second micro-step (&ldquo;Write your name and read line 1&rdquo;) and celebrate starting.</td></tr>\n' +
      '<tr><td>Treats a break pass as a punishment or avoidance</td><td>Frame breaks neutrally as an energy tool everyone uses to reset and return to Step 1.</td></tr>\n' +
      '</tbody></table>\n' +
      buildBilingualFamilyDiCueBlock(o.homeLanguages, 'sel') +
      '</main>\n</body>\n</html>\n';
  }

  function buildCompileDiScriptHtml(cfg) {
    var o = cfg && typeof cfg === 'object' ? cfg : {};
    var modeRaw = String(o.mode || 'practice').trim().toLowerCase();
    if (modeRaw === 'probe' || modeRaw === 'check' || o.check === true) return '';
    var title = String(o.title || 'Compiled Activity').replace(/\s+/g, ' ').trim() || 'Compiled Activity';
    var kind = String(o.kind || 'activity').replace(/\s+/g, ' ').trim();
    var items = Array.isArray(o.items) ? o.items.filter(Boolean) : [];
    var esc = function (s) {
      return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    };
    var steps = (o.steps && typeof o.steps === 'object') ? o.steps : {};
    var iDoText = String(steps.iDo || 'Preview the activity directions and think aloud through one parallel example so students see how to check evidence before clicking.');
    var weDoText = String(steps.weDo || 'Work through Item 1 together aloud; ask students to explain why distractor choices do not fit.');
    var youDoText = String(steps.youDo || 'Students complete the remaining items independently on their device or paper sheet.');
    var fixText = String(steps.fix || 'On any miss: give the model immediately, rehearse it together, have the student repeat it independently, and recheck 2 items later.');
    var css = '@page{margin:11mm}*{box-sizing:border-box}body{margin:0;padding:12px 16px;font-family:system-ui,-apple-system,"Segoe UI",Arial,sans-serif;font-size:12.5px;line-height:1.4;color:#000000;background:#ffffff}h1{font-size:1.38em;margin:0 0 2px}h2{font-size:1.05em;margin:10px 0 4px;border-bottom:1px solid #000000;padding-bottom:2px}p{margin:3px 0}.sub{color:#333333}.box{border:1px solid #808080;border-radius:5px;padding:6px 8px;margin-top:6px;break-inside:avoid}.tag{display:inline-block;border:1px solid #000000;border-radius:3px;padding:0 4px;font-size:.82em;font-weight:700;margin-right:4px}ol{margin:4px 0 0;padding-left:1.4em}ol li{margin:3px 0}.items{list-style:none;margin:4px 0 0;padding:0}.items li{border-top:1px solid #808080;padding:4px 0;display:flex;justify-content:space-between;gap:8px;break-inside:avoid}.tally{flex:0 0 auto;white-space:nowrap;font-family:ui-monospace,Consolas,monospace;font-size:.92em}.di-paper-log{border:1px solid #444;border-radius:6px;padding:6px 9px;margin:10px 0 4px;font-size:12px;break-inside:avoid;page-break-inside:avoid}@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}@media (forced-colors:active){body,.box,.tag,.di-paper-log{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}@media print{.screen{display:none}body{padding:0}}';
    var itemRows = items.slice(0, 30).map(function (it, idx) {
      var p = typeof it === 'string' ? it : String(it.prompt || it.title || it.word || ('Item ' + (idx + 1))).trim();
      var ans = (it && typeof it === 'object' && it.answer) ? (' — Key: ' + String(it.answer).trim()) : '';
      return '<li><span><strong>' + (idx + 1) + '. ' + esc(p) + '</strong>' + (ans ? '<br><small>' + esc(ans) + '</small>' : '') + '</span><span class="tally">[ + ] [ \u2212 ]</span></li>';
    }).join('\n');
    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; script-src \'none\'; object-src \'none\'">\n' +
      '<title>' + esc('Teacher DI script: ' + title) + '</title>\n<style>' + css + '</style>\n</head>\n<body>\n<main>\n' +
      '<h1>Teacher DI script: ' + esc(title) + '</h1>\n' +
      '<p class="sub">Compiled ' + esc(kind) + ' &middot; Direct Instruction Launch Guide (For the teacher.)</p>\n' +
      '<p class="screen">To print this page, use Print in your browser&rsquo;s menu.</p>\n' +
      '<h2>1. I Do &middot; We Do &middot; You Do Routine</h2>\n' +
      '<ol data-compile-di-steps="1">\n' +
      '<li><span class="tag">I Do</span>' + esc(iDoText) + '</li>\n' +
      '<li><span class="tag">We Do</span>' + esc(weDoText) + '</li>\n' +
      '<li><span class="tag">You Do</span>' + esc(youDoText) + '</li>\n' +
      '<li><span class="tag">4-Step Fix</span>' + esc(fixText) + '</li>\n' +
      '</ol>\n' +
      '<h2>2. Item Walkthrough &amp; Tally</h2>\n' +
      '<ul class="items" data-compile-di-items="1">\n' + (itemRows || '<li><span>Walk through each screen or section in order with the student.</span><span class="tally">[ + ] [ \u2212 ]</span></li>') + '\n</ul>\n' +
      buildBilingualFamilyDiCueBlock(o.homeLanguages, 'general') +
      '<div class="di-paper-log" data-di-paper-log="1"><p><strong>Quick session log</strong> &mdash; Date: ____________ &nbsp; Group / code: ________________ &nbsp; Got it (+): ____ / ____</p><p>Ask again next session: ___________________________________________________________</p></div>\n' +
      '</main>\n</body>\n</html>\n';
  }

  function buildPackDiScriptHtml(pack) {
    if (!pack || typeof pack !== 'object') return '';
    var cfg = pack.buildConfig || {};
    var feats = Array.isArray(pack.features) ? pack.features : [];
    var isCheckPack = (cfg.mode === 'probe' || cfg.mode === 'check')
      || (pack.draft && (pack.draft.mode === 'probe' || pack.draft.mode === 'check' || (pack.draft.helpPlan && pack.draft.helpPlan.mode === 'check')))
      || (feats.indexOf('Check') >= 0 && feats.indexOf('Practice') < 0);
    if (isCheckPack) return '';
    var kind = String(pack.buildKind || '').toLowerCase();
    var packLangs = cfg.homeLanguages || (pack.draft && pack.draft.homeLanguages) || null;
    if (kind === 'aac') {
      return buildAacPartnerScriptHtml({ title: pack.title, cells: (cfg.cells || (pack.draft && pack.draft.cells) || []), homeLanguages: packLangs });
    }
    if (kind === 'sel') {
      return buildSelCoachingScriptHtml({ title: pack.title, activities: cfg.activities || [], steps: cfg.steps || [], homeLanguages: packLangs });
    }
    if (kind === 'manipulatives') {
      return buildManipulativeDiScriptHtml({ title: pack.title, mode: 'practice', activity: cfg.activity || 'manip_base_ten', items: cfg.items || [], homeLanguages: packLangs });
    }
    if (kind === 'stem_lab' || kind === 'stem') {
      return buildStemMathDiScriptHtml({ title: pack.title, mode: 'practice', activity: cfg.activity || 'stem_data_explorer', items: cfg.items || [], homeLanguages: packLangs });
    }
    if (kind === 'life_skills' || kind === 'life') {
      return buildLifeSkillsMathDiScriptHtml({ title: pack.title, mode: 'practice', activity: cfg.activity || 'life_money', items: cfg.items || [], homeLanguages: packLangs });
    }
    if (kind === 'symbol_runner' && /math|subit|number|digit/i.test(String(cfg.modeId || cfg.mode || pack.subject || ''))) {
      return buildQuickNamingMathDiScriptHtml({ title: pack.title, mode: 'practice', modeId: cfg.modeId || cfg.mode || 'math_make_10', items: cfg.items || [], homeLanguages: packLangs });
    }
    var rawItems = [];
    if (Array.isArray(cfg.items)) rawItems = cfg.items;
    else if (Array.isArray(cfg.facts)) rawItems = cfg.facts.map(function (f) { return { prompt: String(f) }; });
    else if (pack.draft && Array.isArray(pack.draft.words)) rawItems = pack.draft.words.map(function (w) { return { prompt: String(w) }; });
    else if (pack.draft && Array.isArray(pack.draft.entries)) rawItems = pack.draft.entries.map(function (e) { return { prompt: (e.word || '') + (e.def ? ' \u2014 ' + e.def : '') }; });
    else if (pack.draft && typeof pack.draft.text === 'string' && pack.draft.text.trim()) {
      rawItems = (pack.draft.text.replace(/\s+/g, ' ').trim().match(/[^.!?]+[.!?]*/g) || []).map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 8).map(function (s, idx) {
        return { prompt: 'Sentence ' + (idx + 1) + ': ' + s.slice(0, 110) };
      });
    } else if (pack.draft && Array.isArray(pack.draft.symbols) && pack.draft.symbols.length) {
      rawItems = pack.draft.symbols.slice(0, 14).map(function (sym) { return { prompt: 'Quick naming symbol: ' + String(sym) }; });
    }
    var litSteps = null;
    if (kind === 'word_sounds' || kind === 'phonics') {
      litSteps = {
        iDo: 'Say each sound cleanly (no extra "uh"), then slide the sounds smoothly together to read the first target word aloud.',
        weDo: 'Tap and blend the next 2 words together with the group so every student hears and says each sound in order.',
        youDo: 'Students read and build the remaining words independently; mark + (first try) or \u2212 (ask again).',
        fix: 'On a miss: say the exact sound or word immediately, blend it together once, have the student read it alone, and return after 2 words.',
      };
    } else if (kind === 'vocab') {
      litSteps = {
        iDo: 'Pronounce the first word clearly, give a brief student-friendly meaning, and use it in a short example sentence.',
        weDo: 'Check understanding together with one quick example and one non-example before moving to the next word.',
        youDo: 'Students explain or match each word independently on their device or worksheet; tally + or \u2212.',
        fix: 'On a miss: restate the crisp meaning right away, say the word together in a sentence, check solo, and revisit after 2 words.',
      };
    } else if (kind === 'read_along') {
      litSteps = {
        iDo: 'Preview tricky words first, then read the opening sentence aloud with smooth phrasing while tracking the print.',
        weDo: 'Use Echo Reading on the next 2 sentences and pause together to point to the exact sentence that answers a check question.',
        youDo: 'Students read aloud or follow with voice support independently and justify answers with text evidence.',
        fix: 'On a word or comprehension miss: give the word or point back to the exact evidence sentence, reread together, and check again.',
      };
    } else if (kind === 'maze') {
      litSteps = {
        iDo: 'Read the first sentence past the blank, test all 3 word choices aloud, and explain why the best word makes sense.',
        weDo: 'Read the next Maze blank together and have students tell which clue words rule out the two distractors.',
        youDo: 'Students read the remaining Maze sentences independently, checking meaning and grammar before choosing.',
        fix: 'On a miss: reread the sentence aloud with the student\'s choice, model the best fit, reread together, and recheck 2 items later.',
      };
    } else if (kind === 'symbol_runner') {
      litSteps = {
        iDo: 'Point to each new letter or symbol and model its clean name or pure sound immediately.',
        weDo: 'Choral-name 2 or 3 symbols together at a steady pace, folding any tricky symbol in among known ones.',
        youDo: 'Students name each item independently; mark + for crisp accuracy or \u2212 to fold into Incremental Rehearsal.',
        fix: 'On any hesitation or miss: model immediately, say it together, have the student repeat it alone, then fold it after 1, 2, and 3 known symbols.',
      };
    }
    return buildCompileDiScriptHtml({
      title: pack.title || 'Starter Pack',
      kind: (pack.subject || 'Practice') + ' (' + (pack.makerName || kind || 'Packet') + ')',
      mode: 'practice',
      items: rawItems.length ? rawItems : [{ prompt: pack.summary || 'Complete the starter pack items in order.' }],
      steps: litSteps,
      homeLanguages: cfg.homeLanguages || (pack.draft && pack.draft.homeLanguages) || null,
    });
  }

  function getDiGuides() {
    return {
      manip: MANIP_DI_GUIDES,
      qnMath: QN_MATH_DI_GUIDES,
      stem: STEM_DI_GUIDES,
      life: LIFE_DI_GUIDES,
    };
  }

  var printCardsPromises = typeof WeakMap === 'function' ? new WeakMap() : null;
  function ensurePrintCards(docArg, winArg) {
    var win = winArg || (typeof window !== 'undefined' ? window : null);
    var doc = docArg || (win && win.document) || (typeof document !== 'undefined' ? document : null);
    if (!win || !doc) return Promise.reject(new Error('No browser document available'));
    if (doc.head && !doc.querySelector('link[href="packets-print-cards.css"]')) {
      var lk = doc.createElement('link');
      lk.rel = 'stylesheet';
      lk.href = 'packets-print-cards.css';
      doc.head.appendChild(lk);
    }
    if (win.AlloPacketPrintCards && typeof win.AlloPacketPrintCards.openCustomDiScript === 'function') {
      return Promise.resolve(win.AlloPacketPrintCards);
    }
    if (printCardsPromises && printCardsPromises.has(win)) return printCardsPromises.get(win);
    var p = new Promise(function (resolve, reject) {
      var settled = false, timer = 0;
      var clearT = function () { if (timer) { try { win.clearTimeout(timer); } catch (_) {} timer = 0; } };
      var fail = function (msg) {
        if (settled) return;
        settled = true; clearT();
        if (printCardsPromises) printCardsPromises.delete(win);
        reject(new Error(msg || 'Teacher script helper did not load'));
      };
      var finish = function () {
        if (settled) return;
        settled = true; clearT();
        if (win.AlloPacketPrintCards && typeof win.AlloPacketPrintCards.openDirectInstructionScript === 'function') {
          resolve(win.AlloPacketPrintCards);
        } else {
          if (printCardsPromises) printCardsPromises.delete(win);
          reject(new Error('Teacher script helper did not initialize'));
        }
      };
      var existing = doc.querySelector('script[data-allo-print-cards="1"]');
      if (existing) {
        if (existing.getAttribute('data-loaded') === '1') { finish(); return; }
        existing.addEventListener('load', finish, { once: true });
        existing.addEventListener('error', function () { fail('Could not load packets-print-cards.js'); }, { once: true });
        if (typeof win.setTimeout === 'function') timer = win.setTimeout(function () { fail('Timed out loading packets-print-cards.js'); }, 12000);
        return;
      }
      var s = doc.createElement('script');
      s.src = 'packets-print-cards.js';
      s.async = true;
      s.setAttribute('data-allo-print-cards', '1');
      s.addEventListener('load', function () { s.setAttribute('data-loaded', '1'); finish(); }, { once: true });
      s.addEventListener('error', function () { fail('Could not load packets-print-cards.js'); }, { once: true });
      (doc.head || doc.body || doc.documentElement).appendChild(s);
      if (typeof win.setTimeout === 'function') timer = win.setTimeout(function () { fail('Timed out loading packets-print-cards.js'); }, 12000);
    });
    if (printCardsPromises) printCardsPromises.set(win, p);
    return p;
  }

  function buildHashHref(page, pairsOrFirst, extraPairs) {
    var base = String(page || '');
    if (Array.isArray(pairsOrFirst)) {
      var parts = [];
      pairsOrFirst.forEach(function (pair) {
        if (!Array.isArray(pair) || pair.length < 2) return;
        var k = String(pair[0] || '').trim();
        var v = pair[1] == null ? '' : String(pair[1]);
        if (!k) return;
        parts.push(k + '=' + encodeURIComponent(v));
      });
      return parts.length ? base + '#' + parts.join('&') : base;
    }
    var out = base + encodeURIComponent(pairsOrFirst == null ? '' : String(pairsOrFirst));
    (Array.isArray(extraPairs) ? extraPairs : []).forEach(function (pair) {
      if (!Array.isArray(pair) || pair.length < 2) return;
      var k = String(pair[0] || '').trim();
      var v = pair[1] == null ? '' : String(pair[1]);
      if (!k) return;
      out += '&' + k + '=' + encodeURIComponent(v);
    });
    return out;
  }

  var api = { put: put, take: take, clear: clear, redirect: redirect, buildHashHref: buildHashHref, putPlaylistStage: putPlaylistStage, takePlaylistStage: takePlaylistStage, sendToPlaylist: sendToPlaylist, sendToDrive: sendToDrive, mountSendToDriveButton: mountSendToDriveButton, mountClassroomRosterButton: mountClassroomRosterButton, mountAddToPlaylistButton: mountAddToPlaylistButton, renderReadinessBar: renderReadinessBar, mountSummaryCopyButton: mountSummaryCopyButton, formatFamilySummaryLines: formatFamilySummaryLines, FAMILY_SUMMARY_COPY: FAMILY_SUMMARY_COPY, BILINGUAL_PRINT_DIRECTIONS: BILINGUAL_PRINT_DIRECTIONS, BILINGUAL_PRINT_DIRECTIONS_CSS: BILINGUAL_PRINT_DIRECTIONS_CSS, renderBilingualDirectionsHtml: renderBilingualDirectionsHtml, buildBundleReadme: buildBundleReadme, buildManipulativeDiScriptHtml: buildManipulativeDiScriptHtml, buildQuickNamingMathDiScriptHtml: buildQuickNamingMathDiScriptHtml, buildStemMathDiScriptHtml: buildStemMathDiScriptHtml, buildLifeSkillsMathDiScriptHtml: buildLifeSkillsMathDiScriptHtml, buildAacPartnerScriptHtml: buildAacPartnerScriptHtml, buildSelCoachingScriptHtml: buildSelCoachingScriptHtml, buildCompileDiScriptHtml: buildCompileDiScriptHtml, buildPackDiScriptHtml: buildPackDiScriptHtml, getBilingualFamilyDiCues: getBilingualFamilyDiCues, buildBilingualFamilyDiCueBlock: buildBilingualFamilyDiCueBlock, getDiGuides: getDiGuides, ensurePrintCards: ensurePrintCards, listenLiveResults: listenLiveResults, sendLiveResults: sendLiveResults, openPracticeNow: openPracticeNow, makeCodeNames: makeCodeNames, CODENAME_ADJECTIVES: CODENAME_ADJECTIVES, CODENAME_ANIMALS: CODENAME_ANIMALS, putDraft: putDraft, takeDraft: takeDraft, redirectDraft: redirectDraft, sanitizeDraft: sanitizeDraft, hostPreview: hostPreview, ownerPage: ownerPage, validateQrPublicKey: validateQrPublicKey, getSavedQrPublicKey: getSavedQrPublicKey, saveQrPublicKey: saveQrPublicKey, clearSavedQrPublicKey: clearSavedQrPublicKey, ensureQrCryptoScript: ensureQrCryptoScript, getAutoQrKey: getAutoQrKey, saveAutoQrKey: saveAutoQrKey, clearAutoQrKey: clearAutoQrKey, ensureAutoQrKey: ensureAutoQrKey, mountQrKeyHelper: mountQrKeyHelper, mountStep3AutoQrToggle: mountStep3AutoQrToggle, parseBatchListText: parseBatchListText, mountBatchListHelper: mountBatchListHelper, mountPipeRowEditor: mountPipeRowEditor, mountGlossaryEditor: mountGlossaryEditor, mountStarterGlossaryButton: mountStarterGlossaryButton, renderPaperGlossaryCard: renderPaperGlossaryCard, renderPaperGlossaryHtml: renderPaperGlossaryHtml, normalizePaperWorkedExamples: normalizePaperWorkedExamples, renderPaperWorkedExamplesCard: renderPaperWorkedExamplesCard, renderPaperWorkedExamplesHtml: renderPaperWorkedExamplesHtml, cleanStudentCodes: cleanStudentCodes, QR_PUB_STORE_KEY: QR_PUB_STORE_KEY, TEACHER_QR_KEY_ID: TEACHER_QR_KEY_ID, HASH: HASH, RESULTS_HASH: RESULTS_HASH, DRAFT_HASH: DRAFT_HASH, PLAYLIST_HASH: PLAYLIST_HASH, PREVIEW_CHANNEL: PREVIEW_CHANNEL, LIVE_RESULTS_CHANNEL: LIVE_RESULTS_CHANNEL, DB_NAME: DB_NAME, LIFETIME_MS: LIFETIME_MS, MAX_BYTES: MAX_BYTES, MAX_DRAFT_BYTES: MAX_DRAFT_BYTES,
    classList: classList, mountClassList: mountClassList, openReturnPractice: openReturnPractice,
    takeLessonTab: takeLessonTab, followup: followup,
    showBuildProblem: showBuildProblem, showSizeWarning: showSizeWarning, startDownload: startDownload, QR_SWITCH_LINKS_BOX: true,
    prefersReducedMotion: prefersReducedMotion, scrollIntoViewRespectingMotion: scrollIntoViewRespectingMotion,
    isCvdPaletteActive: isCvdPaletteActive, applyCvdPalette: applyCvdPalette,
    announceHandoff: announceHandoff, wireHandoffEscape: wireHandoffEscape,
    LARGE_FILE_BYTES: LARGE_FILE_BYTES, LARGE_FILE_SAID: LARGE_FILE_SAID, CANNOT_SAVE_SAID: CANNOT_SAVE_SAID, BUILD_FAILED_SAID: BUILD_FAILED_SAID };
  root.AlloPacketHandoff = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
