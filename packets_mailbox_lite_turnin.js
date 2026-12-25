// End-to-end encrypted Mailbox Lite live turn-in for AlloFlow Packets + teacher local device folder persistence.
// Zero Google Drive OAuth scopes ("oauthScopes": []). Zero vendor backend.
// Compatible with apps-script/mailbox_lite (packets_mailbox_lite_source.js):
//   - Room key: L1.<64 lowercase hex> (256-bit AES-GCM, kept strictly in URL #fragment)
//   - Join proof: lh1_<43 base64url chars> (SHA-256 of domain-separated roomCode + roomKey)
//   - Encrypted box: E1.<16-char base64url IV>.<base64url ciphertext+tag>
(function (root) {
  'use strict';

  var ENDPOINT_RE = /^https:\/\/script\.google\.com\/(?:a\/macros\/([A-Za-z0-9.-]+)\/|macros\/)s\/[A-Za-z0-9_-]+\/exec$/;
  var ROOM_CODE_RE = /^[A-Z0-9]{4,8}$/;
  var ROOM_KEY_RE = /^L1\.[a-f0-9]{64}$/;
  var LITE_BOX_RE = /^E1\.([A-Za-z0-9_-]{16})\.([A-Za-z0-9_-]{23,})$/;
  var ADMIN_TOKEN_RE = /^lite1_[A-Za-z0-9_-]{18,90}$/;
  var CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  var MAX_BOX_CHARS = 88 * 1024;
  var HASH_PREFIX = '#lite-turnin=';
  var FOLDER_DB_NAME = 'alloflow-packets-lite-storage';
  var FOLDER_STORE_NAME = 'handles';
  var FOLDER_HANDLE_KEY = 'results-dir';

  function getCrypto() {
    var c = (root && root.crypto) || (typeof globalThis !== 'undefined' && globalThis.crypto);
    if (!c || !c.subtle || typeof c.getRandomValues !== 'function') {
      throw new Error('Web Crypto is required for encrypted Mailbox Lite turn-in.');
    }
    return c;
  }

  function bytesToBase64Url(bytes) {
    var arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    if (typeof Buffer !== 'undefined' && typeof Buffer.from === 'function') {
      return Buffer.from(arr).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
    }
    var bin = '';
    for (var i = 0; i < arr.length; i++) bin += String.fromCharCode(arr[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  }

  function base64UrlToBytes(str) {
    var s = String(str || '').replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    if (typeof Buffer !== 'undefined' && typeof Buffer.from === 'function') {
      return new Uint8Array(Buffer.from(s, 'base64'));
    }
    var bin = atob(s);
    var out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function bytesToHex(bytes) {
    var out = '';
    for (var i = 0; i < bytes.length; i++) {
      var h = bytes[i].toString(16);
      out += h.length === 1 ? '0' + h : h;
    }
    return out;
  }

  function hexToBytes(hex) {
    var clean = String(hex || '').toLowerCase();
    if (!/^[a-f0-9]+$/.test(clean) || clean.length % 2 !== 0) {
      throw new Error('Invalid hex key.');
    }
    var out = new Uint8Array(clean.length / 2);
    for (var i = 0; i < out.length; i++) {
      out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
    }
    return out;
  }

  function utf8Encode(str) {
    return new TextEncoder().encode(String(str));
  }

  function utf8Decode(bytes) {
    return new TextDecoder().decode(bytes);
  }

  function safeJsonParse(text) {
    try {
      return JSON.parse(String(text || ''), function (k, v) {
        return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
      });
    } catch (_) {
      return null;
    }
  }

  function allowedDomain() {
    var doc = root && root.document;
    if (!doc || typeof doc.querySelector !== 'function') return '';
    var meta = doc.querySelector('meta[name="alloflow-mailbox-domain"]');
    var val = meta ? String(meta.getAttribute('content') || '').trim().toLowerCase() : '';
    return /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/.test(val) ? val : '';
  }

  function validateEndpoint(url, overrideDomain) {
    var u = String(url || '').trim();
    if (!u || u.length > 1024) return { ok: false, error: 'Enter your Mailbox Lite web app address (/exec).' };
    var m = ENDPOINT_RE.exec(u);
    if (!m) return { ok: false, error: 'Use a Google Apps Script /exec web app address.' };
    try {
      if (new URL(u).href !== u) return { ok: false, error: 'Use a clean https://script.google.com/.../exec address.' };
    } catch (_) {
      return { ok: false, error: 'Use a valid https://script.google.com/.../exec address.' };
    }
    var lock = overrideDomain != null ? String(overrideDomain).trim().toLowerCase() : allowedDomain();
    if (lock && String(m[1] || '').toLowerCase() !== lock) {
      return { ok: false, error: 'This site only allows Mailbox Lite addresses under ' + lock + '.' };
    }
    return { ok: true, url: u, domain: m[1] ? String(m[1]).toLowerCase() : '' };
  }

  function generateRoomKey() {
    var bytes = new Uint8Array(32);
    getCrypto().getRandomValues(bytes);
    return 'L1.' + bytesToHex(bytes);
  }

  function generateRoomCode(len) {
    var n = Math.max(4, Math.min(8, Number(len) || 6));
    var bytes = new Uint8Array(n);
    getCrypto().getRandomValues(bytes);
    var code = '';
    for (var i = 0; i < n; i++) {
      code += CODE_ALPHABET.charAt(bytes[i] % CODE_ALPHABET.length);
    }
    return code;
  }

  function generateSubmissionId() {
    var bytes = new Uint8Array(8);
    getCrypto().getRandomValues(bytes);
    return 'sub-' + bytesToHex(bytes);
  }

  async function deriveJoinProof(roomCode, roomKey) {
    var code = String(roomCode || '').trim().toUpperCase();
    var key = String(roomKey || '').trim();
    if (!ROOM_CODE_RE.test(code)) throw new Error('Invalid room code.');
    if (!ROOM_KEY_RE.test(key)) throw new Error('Invalid room key.');
    var digest = await getCrypto().subtle.digest('SHA-256', utf8Encode('alloflow-lite-join-v1|' + code + '|' + key));
    return 'lh1_' + bytesToBase64Url(new Uint8Array(digest));
  }

  async function importAesKey(roomKey) {
    var key = String(roomKey || '').trim();
    if (!ROOM_KEY_RE.test(key)) throw new Error('Invalid room key.');
    var raw = hexToBytes(key.slice(3));
    return getCrypto().subtle.importKey('raw', raw, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
  }

  async function encryptBox(roomKey, payload) {
    var aesKey = await importAesKey(roomKey);
    var iv = new Uint8Array(12);
    getCrypto().getRandomValues(iv);
    var plaintext = utf8Encode(JSON.stringify(payload));
    var cipherBuf = await getCrypto().subtle.encrypt({ name: 'AES-GCM', iv: iv }, aesKey, plaintext);
    var box = 'E1.' + bytesToBase64Url(iv) + '.' + bytesToBase64Url(new Uint8Array(cipherBuf));
    if (box.length > MAX_BOX_CHARS) {
      throw new Error('This result file is too large for Mailbox Lite (' + Math.ceil(box.length / 1024) + ' KB). Save the file to your device instead.');
    }
    return box;
  }

  async function decryptBox(roomKey, boxStr) {
    var m = LITE_BOX_RE.exec(String(boxStr || '').trim());
    if (!m) return null;
    try {
      var aesKey = await importAesKey(roomKey);
      var iv = base64UrlToBytes(m[1]);
      var ct = base64UrlToBytes(m[2]);
      if (iv.length !== 12 || ct.length < 17) return null;
      var plainBuf = await getCrypto().subtle.decrypt({ name: 'AES-GCM', iv: iv }, aesKey, ct);
      return safeJsonParse(utf8Decode(new Uint8Array(plainBuf)));
    } catch (_) {
      return null;
    }
  }

  function buildStudentTurnInUrl(baseHref, opts) {
    var check = validateEndpoint(opts && opts.endpoint);
    if (!check.ok) throw new Error(check.error);
    var code = String((opts && opts.code) || '').trim().toUpperCase();
    var roomKey = String((opts && opts.roomKey) || '').trim();
    if (!ROOM_CODE_RE.test(code)) throw new Error('Invalid room code.');
    if (!ROOM_KEY_RE.test(roomKey)) throw new Error('Invalid room key.');
    var payload = bytesToBase64Url(utf8Encode(JSON.stringify({ v: 1, u: check.url, c: code, k: roomKey })));
    var url = new URL(baseHref || 'packets-open.html', (root && root.location && root.location.href) || 'https://packets.local/');
    url.search = '';
    url.hash = HASH_PREFIX + payload;
    return url.toString();
  }

  function buildClassKioskTurnInUrl(baseHref, opts, codes) {
    var base = String(baseHref || 'packets-pathway.html').split('#')[0];
    var cleanCodes = (Array.isArray(codes) ? codes : []).map(function (c) { return String(c || '').trim().slice(0, 40); }).filter(Boolean).slice(0, 36);
    if (!cleanCodes.length) return buildStudentTurnInUrl(base, opts);
    var full = buildStudentTurnInUrl(base, opts);
    var hashPos = full.indexOf('#');
    var liteFrag = hashPos >= 0 ? full.slice(hashPos + 1) : '';
    var rosterVal = cleanCodes.map(function (c) { return encodeURIComponent(c) + ':1'; }).join(',');
    var keyParam = /packets-math-pathway\.html$/i.test(base) ? 'kiosk' : 'roster';
    return base + '#zen=1&' + keyParam + '=' + rosterVal + (liteFrag ? ('&' + liteFrag) : '');
  }

  function buildPerStudentTurnInLinks(baseHref, opts, codes) {
    var baseUrl = buildStudentTurnInUrl(baseHref, opts);
    var hashIdx = baseUrl.indexOf('#');
    var prefix = hashIdx >= 0 ? baseUrl.slice(0, hashIdx) : baseUrl;
    var turnInParam = hashIdx >= 0 ? baseUrl.slice(hashIdx + 1) : '';
    var pageName = String(baseHref || 'packets-open.html').toLowerCase();
    var isStoryTrail = pageName.indexOf('packets-story-trail') >= 0;
    var isPathway = pageName.indexOf('packets-pathway') >= 0 || pageName.indexOf('packets-math-pathway') >= 0;
    var list = Array.isArray(codes) ? codes : [];
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var code = String(list[i] || '').trim().slice(0, 40);
      if (!code) continue;
      var url;
      if (isPathway) {
        url = prefix + '#student=' + encodeURIComponent(code) + '&' + turnInParam;
      } else if (isStoryTrail) {
        url = prefix + '#learner=' + encodeURIComponent(code) + '&' + turnInParam;
      } else {
        url = baseUrl;
      }
      out.push({ code: code, url: url });
    }
    return out;
  }

  function parseStudentTurnInHash(hashStr) {
    var raw = String(hashStr || '').trim();
    if (raw.indexOf(HASH_PREFIX) !== 0) return null;
    var encoded = raw.slice(HASH_PREFIX.length);
    if (!encoded || encoded.length > 2048 || !/^[A-Za-z0-9_-]+$/.test(encoded)) return null;
    var parsed = null;
    try {
      parsed = safeJsonParse(utf8Decode(base64UrlToBytes(encoded)));
    } catch (_) {
      return null;
    }
    if (!parsed || parsed.v !== 1) return null;
    var check = validateEndpoint(parsed.u);
    var code = String(parsed.c || '').trim().toUpperCase();
    var roomKey = String(parsed.k || '').trim();
    if (!check.ok || !ROOM_CODE_RE.test(code) || !ROOM_KEY_RE.test(roomKey)) return null;
    return { endpoint: check.url, code: code, roomKey: roomKey };
  }

  async function postJson(endpoint, body, fetchImpl) {
    var fn = fetchImpl || (root && root.fetch) || (typeof fetch === 'function' ? fetch : null);
    if (!fn) throw new Error('Network fetch is not available in this browser.');
    var res = await fn(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(body),
      credentials: 'omit',
      cache: 'no-store'
    });
    if (!res.ok) throw new Error('Mailbox Lite returned HTTP ' + res.status + '.');
    var text = await res.text();
    var data = safeJsonParse(text);
    if (!data || typeof data !== 'object') throw new Error('Mailbox Lite returned an unreadable response.');
    return data;
  }

  async function openSession(opts) {
    var check = validateEndpoint(opts && opts.endpoint);
    if (!check.ok) throw new Error(check.error);
    var admin = String((opts && opts.adminToken) || '').trim();
    if (!admin || admin.length < 10) throw new Error('Enter your Mailbox Lite admin token.');
    var code = String((opts && opts.code) || generateRoomCode()).trim().toUpperCase();
    var roomKey = String((opts && opts.roomKey) || generateRoomKey()).trim();
    var joinProof = await deriveJoinProof(code, roomKey);
    var res = await postJson(check.url, { a: 'open', admin: admin, c: code, k: joinProof }, opts && opts.fetch);
    if (!res.ok) {
      if (res.e === 'not-admin') throw new Error('Admin token was rejected by this Mailbox Lite deployment.');
      if (res.e === 'busy') throw new Error('Mailbox Lite is busy. Try again in a moment.');
      throw new Error('Could not open Mailbox Lite session (' + String(res.e || 'error') + ').');
    }
    return { endpoint: check.url, code: code, roomKey: roomKey, openedAt: Date.now() };
  }

  // 2026-12-14: a check a teacher can run before class. Says in plain words which part is wrong: the address,
  // the kind of script, or the token. Opens no room and sends nothing about students.
  async function testConnection(opts) {
    var check = validateEndpoint(opts && opts.endpoint);
    if (!check.ok) throw new Error(check.error);
    var admin = String((opts && opts.adminToken) || '').trim();
    if (!admin) throw new Error('Enter your private token. It was filled in when you made the script; it is also inside the script you pasted into Google, on the line PRECONFIGURED_ADMIN_TOKEN.');
    var hello;
    try {
      hello = await postJson(check.url, { a: 'hello' }, opts && opts.fetch);
    } catch (err) {
      throw new Error('Could not reach that address. In Google, check Deploy > Manage deployments: the web app must be deployed, and Who has access must allow your students (Anyone, if your school IT approves). Then copy the address ending in /exec again.');
    }
    if (!hello || hello.lite !== true) throw new Error('That address answered, but it is not a Mailbox Lite script. If it is your full Class Mailbox, use "Make private links with automatic returns" above instead.');
    var auth = await postJson(check.url, { a: 'auth', admin: admin }, opts && opts.fetch);
    if (!auth || auth.admin !== true) {
      if (auth && auth.claimed === false) throw new Error('The script answered, but it has no token inside it. Choose Make my script here, paste that copy over the code in Google, then Deploy > Manage deployments > edit > New version.');
      throw new Error('The script answered, but it did not accept this token. Use the token from the script you deployed (the line PRECONFIGURED_ADMIN_TOKEN), or open your saved connection file.');
    }
    return { ok: true, endpoint: check.url, version: Number(hello.v) || 0 };
  }

  async function pollReturns(opts) {
    var check = validateEndpoint(opts && opts.endpoint);
    if (!check.ok) throw new Error(check.error);
    var admin = String((opts && opts.adminToken) || '').trim();
    var code = String((opts && opts.code) || '').trim().toUpperCase();
    var roomKey = String((opts && opts.roomKey) || '').trim();
    var since = Math.max(0, parseInt(opts && opts.since, 10) || 0);
    var res = await postJson(check.url, { a: 'recv', admin: admin, c: code, box: 'up', since: String(since) }, opts && opts.fetch);
    if (!res.ok) {
      if (res.e === 'no-session') throw new Error('This live turn-in session has ended or expired.');
      if (res.e === 'busy') return { nextSince: since, items: [], busy: true };
      throw new Error('Could not check Mailbox Lite (' + String(res.e || 'error') + ').');
    }
    var up = res.b && res.b.up ? res.b.up : { n: since, m: [] };
    var msgs = Array.isArray(up.m) ? up.m : [];
    var items = [];
    for (var i = 0; i < msgs.length; i++) {
      var entry = msgs[i];
      var envelope = Array.isArray(entry) ? entry[1] : null;
      var box = envelope && typeof envelope.v === 'string' ? envelope.v : '';
      if (!box) continue;
      var plain = await decryptBox(roomKey, box);
      if (!plain || plain.kind !== 'packets-lite-return/1') continue;
      if (typeof plain.name !== 'string' || typeof plain.text !== 'string') continue;
      var extMatch = /\.(csv|json)$/i.exec(plain.name);
      if (!extMatch) continue;
      items.push({
        id: typeof plain.id === 'string' && plain.id ? plain.id : ('msg-' + String(entry[0] || i)),
        seq: Array.isArray(entry) ? Number(entry[0]) || 0 : 0,
        name: plain.name.slice(0, 160),
        ext: extMatch[1].toLowerCase(),
        type: extMatch[1].toLowerCase() === 'csv' ? 'text/csv;charset=utf-8' : 'application/json',
        text: plain.text,
        codeName: extractCodeName(plain.name, plain.text, extMatch[1].toLowerCase()),
        sentAt: Number(plain.sentAt) || Number(envelope.t) || Date.now()
      });
    }
    return { nextSince: Math.max(since, Number(up.n) || since), items: items, busy: false };
  }

  async function closeSession(opts) {
    var check = validateEndpoint(opts && opts.endpoint);
    if (!check.ok) throw new Error(check.error);
    var res = await postJson(check.url, {
      a: 'end',
      admin: String((opts && opts.adminToken) || '').trim(),
      c: String((opts && opts.code) || '').trim().toUpperCase()
    }, opts && opts.fetch);
    return !!(res && res.ok);
  }

  async function sendStudentResult(opts) {
    var check = validateEndpoint(opts && opts.endpoint);
    if (!check.ok) throw new Error(check.error);
    var code = String((opts && opts.code) || '').trim().toUpperCase();
    var roomKey = String((opts && opts.roomKey) || '').trim();
    var file = opts && opts.file;
    if (!file || typeof file.name !== 'string' || typeof file.text !== 'string') {
      throw new Error('No finished results file to send.');
    }
    var joinProof = await deriveJoinProof(code, roomKey);
    var joined = await postJson(check.url, { a: 'join', c: code, k: joinProof }, opts && opts.fetch);
    if (!joined.ok || !joined.uid || !joined.pt) {
      if (joined && joined.e === 'no-session') throw new Error('Your teacher\'s live turn-in session is closed. Save the file to your device instead.');
      throw new Error('Could not connect to live turn-in (' + String((joined && joined.e) || 'error') + ').');
    }
    var submissionId = (opts && opts.submissionId) || generateSubmissionId();
    var encrypted = await encryptBox(roomKey, {
      kind: 'packets-lite-return/1',
      id: submissionId,
      name: file.name.slice(0, 160),
      type: file.type || (file.name.toLowerCase().endsWith('.csv') ? 'text/csv;charset=utf-8' : 'application/json'),
      text: file.text,
      sentAt: Date.now()
    });
    var sent = await postJson(check.url, {
      a: 'send',
      c: code,
      uid: joined.uid,
      pt: joined.pt,
      box: 'up',
      v: encrypted
    }, opts && opts.fetch);
    if (!sent.ok) {
      if (sent.e === 'busy') throw new Error('Live turn-in is busy. Press Send again in a moment.');
      throw new Error('Could not send results (' + String(sent.e || 'error') + ').');
    }
    return { ok: true, id: submissionId, seq: sent.i || 0 };
  }

  function extractCodeName(fileName, text, ext) {
    if (ext === 'json') {
      var parsed = safeJsonParse(text);
      if (parsed && typeof parsed === 'object') {
        var candidate = parsed.learner || parsed.student || parsed.codeName || parsed.name || (parsed.meta && parsed.meta.learner);
        if (typeof candidate === 'string' && candidate.trim()) return candidate.trim().slice(0, 48);
      }
    }
    var stem = String(fileName || 'student').replace(/\.(json|csv)$/i, '');
    return stem.slice(0, 48) || 'student';
  }

  function sanitizeFilenameSegment(str) {
    var clean = String(str || '').replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '');
    return clean.slice(0, 48) || 'student';
  }

  function buildStoredFilename(item) {
    var d = new Date(Number(item && item.sentAt) || Date.now());
    var datePart = isFinite(d.getTime())
      ? d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
      : 'results';
    var who = sanitizeFilenameSegment(item && (item.codeName || item.name));
    var idPart = sanitizeFilenameSegment(String((item && item.id) || 'item').replace(/^sub-/, '')).slice(0, 12);
    var ext = (item && item.ext === 'csv') ? 'csv' : 'json';
    return datePart + '_' + who + '_' + idPart + '.' + ext;
  }

  // ---------------------------------------------------------------------------
  // Teacher local device folder persistence across sessions (File System Access API + IndexedDB)
  // ---------------------------------------------------------------------------
  function isFolderStorageSupported() {
    return !!(root && typeof root.showDirectoryPicker === 'function');
  }

  function openHandleDb() {
    return new Promise(function (resolve, reject) {
      if (!root || !root.indexedDB) {
        reject(new Error('IndexedDB is unavailable.'));
        return;
      }
      var req = root.indexedDB.open(FOLDER_DB_NAME, 1);
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains(FOLDER_STORE_NAME)) db.createObjectStore(FOLDER_STORE_NAME);
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error || new Error('Could not open storage database.')); };
    });
  }

  async function persistFolderHandle(handle) {
    var db = await openHandleDb();
    return new Promise(function (resolve, reject) {
      var tx = db.transaction(FOLDER_STORE_NAME, 'readwrite');
      tx.objectStore(FOLDER_STORE_NAME).put(handle, FOLDER_HANDLE_KEY);
      tx.oncomplete = function () { db.close(); resolve(true); };
      tx.onerror = function () { db.close(); reject(tx.error || new Error('Could not save folder handle.')); };
    });
  }

  async function getSavedStorageFolder() {
    if (!isFolderStorageSupported()) return null;
    try {
      var db = await openHandleDb();
      var handle = await new Promise(function (resolve, reject) {
        var tx = db.transaction(FOLDER_STORE_NAME, 'readonly');
        var req = tx.objectStore(FOLDER_STORE_NAME).get(FOLDER_HANDLE_KEY);
        req.onsuccess = function () { db.close(); resolve(req.result || null); };
        req.onerror = function () { db.close(); reject(req.error); };
      });
      if (!handle) return null;
      var perm = typeof handle.queryPermission === 'function'
        ? await handle.queryPermission({ mode: 'readwrite' })
        : 'granted';
      return { name: String(handle.name || 'Saved folder'), handle: handle, permission: perm };
    } catch (_) {
      return null;
    }
  }

  async function pickStorageFolder() {
    if (!isFolderStorageSupported()) {
      throw new Error('This browser does not support automatic folder saving. Use Chrome or Edge, or download collected results.');
    }
    var handle = await root.showDirectoryPicker({ id: 'alloflow-packets-results', mode: 'readwrite' });
    try { await persistFolderHandle(handle); } catch (_) {}
    return { name: String(handle.name || 'Selected folder'), handle: handle, permission: 'granted' };
  }

  async function requestFolderPermission(handle) {
    if (!handle) return 'denied';
    if (typeof handle.requestPermission !== 'function') return 'granted';
    return handle.requestPermission({ mode: 'readwrite' });
  }

  async function clearSavedStorageFolder() {
    try {
      var db = await openHandleDb();
      await new Promise(function (resolve, reject) {
        var tx = db.transaction(FOLDER_STORE_NAME, 'readwrite');
        tx.objectStore(FOLDER_STORE_NAME).delete(FOLDER_HANDLE_KEY);
        tx.oncomplete = function () { db.close(); resolve(true); };
        tx.onerror = function () { db.close(); reject(tx.error); };
      });
    } catch (_) {}
  }

  async function saveResultToFolder(dirHandle, item) {
    if (!dirHandle || typeof dirHandle.getFileHandle !== 'function') {
      throw new Error('No writable folder selected.');
    }
    var filename = buildStoredFilename(item);
    var fileHandle = await dirHandle.getFileHandle(filename, { create: true });
    var writable = await fileHandle.createWritable();
    await writable.write(String(item.text || ''));
    await writable.close();
    return filename;
  }

  async function loadSavedResultsFromFolder(dirHandle, maxFiles) {
    if (!dirHandle || typeof dirHandle.values !== 'function') return [];
    var limit = Math.max(1, Math.min(2000, Number(maxFiles) || 500));
    var files = [];
    for await (var entry of dirHandle.values()) {
      if (files.length >= limit) break;
      if (!entry || entry.kind !== 'file') continue;
      if (!/\.(json|csv)$/i.test(entry.name || '')) continue;
      try {
        var f = await entry.getFile();
        if (typeof f.size === 'number' && f.size > 16 * 1024 * 1024) continue;
        var text = await f.text();
        files.push({
          name: String(entry.name),
          type: /\.csv$/i.test(entry.name) ? 'text/csv;charset=utf-8' : 'application/json',
          text: text,
          lastModified: f.lastModified || 0
        });
      } catch (_) {}
    }
    return files;
  }

  // ---------------------------------------------------------------------------
  // Teacher UI controller for packets-class.html (#lite-turnin-panel)
  // ---------------------------------------------------------------------------
  function mountTeacherPanel(doc) {
    var d = doc || (root && root.document);
    if (!d) return;
    var panel = d.getElementById('lite-turnin-panel');
    if (!panel || panel.dataset.liteMounted === '1') return;
    panel.dataset.liteMounted = '1';

    var $ = function (id) { return d.getElementById(id); };
    var folderStatus = $('lite-folder-status');
    var folderPickBtn = $('lite-folder-pick');
    var folderReconnectBtn = $('lite-folder-reconnect');
    var folderOpenResultsBtn = $('lite-folder-open-results');
    var endpointInput = $('lite-endpoint');
    var tokenInput = $('lite-owner');
    var startBtn = $('lite-start');
    var stopBtn = $('lite-stop');
    var checkBtn = $('lite-check-now');
    var copyLinkBtn = $('lite-copy-link');
    var openReceivedBtn = $('lite-open-received');
    var downloadAllBtn = $('lite-download-all');
    var activeBox = $('lite-active-box');
    var roomCodeEl = $('lite-room-code');
    var targetPageSel = $('lite-target-page');
    var studentLinkInput = $('lite-student-link');
    var copyClassLinksBtn = $('lite-copy-class-links');
    var copyKioskLinkBtn = $('lite-copy-kiosk-link');
    var statusEl = $('lite-status');
    var countEl = $('lite-received-count');
    var listEl = $('lite-received-list');
    var genScriptBtn = $('lite-gen-script');
    var copyCodeBtn = $('lite-copy-code');
    var copyManifestBtn = $('lite-copy-manifest');
    var scriptStatusEl = $('lite-script-status');
    var testBtn = $('lite-test');
    var saveConnBtn = $('lite-save-conn');
    var loadConnBtn = $('lite-load-conn');
    var connFile = $('lite-conn-file');
    var useSavedBtn = $('lite-use-saved');

    var state = {
      dirHandle: null,
      dirName: '',
      dirPerm: 'none',
      session: null,
      adminToken: '',
      since: 0,
      pollTimer: null,
      seenIds: Object.create(null),
      collected: [],
      savedCount: 0,
      generatedCode: '',
      generatedManifest: ''
    };

    function say(msg) {
      if (statusEl) statusEl.textContent = msg;
    }

    function updateFolderUi() {
      if (!folderStatus) return;
      if (!isFolderStorageSupported()) {
        folderStatus.textContent = 'Automatic folder saving needs Chrome or Edge. You can still collect live and click Download all collected results.';
        if (folderPickBtn) folderPickBtn.hidden = true;
        if (folderReconnectBtn) folderReconnectBtn.hidden = true;
        if (folderOpenResultsBtn) folderOpenResultsBtn.hidden = true;
        return;
      }
      if (!state.dirHandle) {
        folderStatus.textContent = 'No folder chosen yet. Choose a folder on this device to auto-save every student return across sessions.';
        if (folderPickBtn) folderPickBtn.textContent = 'Choose folder on this device';
        if (folderReconnectBtn) folderReconnectBtn.hidden = true;
        if (folderOpenResultsBtn) folderOpenResultsBtn.hidden = true;
      } else if (state.dirPerm === 'granted') {
        folderStatus.textContent = 'Auto-saving to device folder: ' + state.dirName + ' (ready across sessions).';
        if (folderPickBtn) folderPickBtn.textContent = 'Change folder';
        if (folderReconnectBtn) folderReconnectBtn.hidden = true;
        if (folderOpenResultsBtn) folderOpenResultsBtn.hidden = false;
      } else {
        folderStatus.textContent = 'Saved device folder: ' + state.dirName + ' (click Reconnect folder to resume auto-saving).';
        if (folderPickBtn) folderPickBtn.textContent = 'Change folder';
        if (folderReconnectBtn) folderReconnectBtn.hidden = false;
        if (folderOpenResultsBtn) folderOpenResultsBtn.hidden = false;
      }
    }

    function renderReceived() {
      if (countEl) {
        var extra = state.dirHandle && state.dirPerm === 'granted'
          ? ' · Saved to ' + state.dirName + ': ' + state.savedCount
          : '';
        countEl.textContent = 'Received this session: ' + state.collected.length + extra;
      }
      if (openReceivedBtn) openReceivedBtn.disabled = state.collected.length === 0;
      if (downloadAllBtn) downloadAllBtn.disabled = state.collected.length === 0;
      if (!listEl) return;
      while (listEl.firstChild) listEl.removeChild(listEl.firstChild);
      state.collected.slice().reverse().forEach(function (item) {
        var li = d.createElement('li');
        var t = new Date(item.sentAt);
        var clock = isFinite(t.getTime()) ? t.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : '';
        li.textContent = item.codeName + ' (' + item.name + ')' + (clock ? ' · ' + clock : '') + (item.savedAs ? ' · saved to folder' : '');
        listEl.appendChild(li);
      });
    }

    async function handoffToResults(files) {
      if (!files || !files.length) {
        say('No collected results to open yet.');
        return;
      }
      var handoff = root && root.AlloPacketHandoff;
      if (handoff && typeof handoff.sendFiles === 'function') {
        try {
          var payloads = files.map(function (f) {
            return { name: f.name, bytes: utf8Encode(f.text) };
          });
          await handoff.sendFiles(payloads);
          window.open('packets-results.html#' + (handoff.RESULTS_HASH || 'import-results'), '_blank', 'noopener');
          say('Opened ' + files.length + ' result file(s) in Add up results.');
          return;
        } catch (_) {}
      }
      downloadCollectedBundle(files);
      say('Downloaded ' + files.length + ' result file(s). Drop them onto Add up results.');
    }

    function downloadCollectedBundle(files) {
      if (!files || !files.length) return;
      var zip = root && root.AlloPacketZip;
      var blob, filename;
      if (zip && typeof zip.create === 'function') {
        var entries = files.map(function (f) { return { name: f.savedAs || buildStoredFilename(f), data: utf8Encode(f.text) }; });
        blob = new Blob([zip.create(entries)], { type: 'application/zip' });
        filename = 'packets-lite-returns-' + new Date().toISOString().slice(0, 10) + '.zip';
      } else {
        blob = new Blob([JSON.stringify(files.map(function (f) { return { name: f.name, text: f.text }; }), null, 2)], { type: 'application/json' });
        filename = 'packets-lite-returns-' + new Date().toISOString().slice(0, 10) + '.json';
      }
      var url = URL.createObjectURL(blob);
      var a = d.createElement('a');
      a.href = url;
      a.download = filename;
      a.hidden = true;
      var okD = false;
      try {
        d.body.appendChild(a);
        a.click();
        okD = true;
      } finally {
        if (a.parentNode) a.parentNode.removeChild(a);
        setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, okD ? 30000 : 0);
      }
    }

    async function pollOnce() {
      if (!state.session) return;
      try {
        var res = await pollReturns({
          endpoint: state.session.endpoint,
          adminToken: state.adminToken,
          code: state.session.code,
          roomKey: state.session.roomKey,
          since: state.since
        });
        state.since = res.nextSince;
        var added = 0;
        for (var i = 0; i < res.items.length; i++) {
          var item = res.items[i];
          if (state.seenIds[item.id]) continue;
          state.seenIds[item.id] = true;
          if (state.dirHandle && state.dirPerm === 'granted') {
            try {
              item.savedAs = await saveResultToFolder(state.dirHandle, item);
              state.savedCount++;
            } catch (_) {}
          }
          state.collected.push(item);
          added++;
        }
        if (added > 0) {
          renderReceived();
          say('Received ' + added + ' new student result(s).');
        }
      } catch (err) {
        say(err && err.message ? err.message : 'Could not check Mailbox Lite.');
      }
    }

    function stopPolling() {
      if (state.pollTimer) {
        clearInterval(state.pollTimer);
        state.pollTimer = null;
      }
    }

    if (folderPickBtn) {
      folderPickBtn.addEventListener('click', async function () {
        try {
          var picked = await pickStorageFolder();
          state.dirHandle = picked.handle;
          state.dirName = picked.name;
          state.dirPerm = picked.permission;
          updateFolderUi();
          renderReceived();
          say('Selected device folder "' + picked.name + '".');
        } catch (err) {
          if (err && err.name === 'AbortError') return;
          say(err && err.message ? err.message : 'Could not select folder.');
        }
      });
    }

    if (folderReconnectBtn) {
      folderReconnectBtn.addEventListener('click', async function () {
        if (!state.dirHandle) return;
        try {
          var perm = await requestFolderPermission(state.dirHandle);
          state.dirPerm = perm;
          updateFolderUi();
          renderReceived();
          say(perm === 'granted' ? 'Reconnected to "' + state.dirName + '".' : 'Folder permission was not granted.');
        } catch (_) {
          say('Could not reconnect folder. Try Choose folder on this device.');
        }
      });
    }

    if (folderOpenResultsBtn) {
      folderOpenResultsBtn.addEventListener('click', async function () {
        if (!state.dirHandle) return;
        try {
          if (state.dirPerm !== 'granted') {
            state.dirPerm = await requestFolderPermission(state.dirHandle);
            updateFolderUi();
            if (state.dirPerm !== 'granted') return;
          }
          var savedFiles = await loadSavedResultsFromFolder(state.dirHandle);
          if (!savedFiles.length) {
            say('No .json or .csv result files found in "' + state.dirName + '" yet.');
            return;
          }
          await handoffToResults(savedFiles);
        } catch (err) {
          say(err && err.message ? err.message : 'Could not read saved folder.');
        }
      });
    }

    if (genScriptBtn) {
      genScriptBtn.addEventListener('click', function () {
        var src = root && (root.AlloMailboxLiteSource || root.ALLOFLOW_MAILBOX_LITE_SOURCE);
        // 2026-12-14: the bundle names the manifest manifestJson (build_mailbox_lite_module.cjs); this read only
        // appsscriptJson, so the button always said the bundle was not loaded.
        var manifestText = src ? (src.manifestJson || src.appsscriptJson) : '';
        if (!src || !src.codeGs || !manifestText) {
          if (scriptStatusEl) scriptStatusEl.textContent = 'Mailbox Lite script bundle is not loaded on this page.';
          return;
        }
        var bytes = new Uint8Array(20);
        getCrypto().getRandomValues(bytes);
        // A token already filled in is kept, so an updated script still matches the page and the deployment.
        var current = tokenInput ? tokenInput.value.trim() : '';
        var kept = ADMIN_TOKEN_RE.test(current);
        var freshToken = kept ? current : 'lite1_' + bytesToHex(bytes);
        state.generatedCode = src.codeGs.replace("var PRECONFIGURED_ADMIN_TOKEN = '';", "var PRECONFIGURED_ADMIN_TOKEN = '" + freshToken + "';");
        state.generatedManifest = manifestText;
        if (tokenInput) tokenInput.value = freshToken;
        if (copyCodeBtn) copyCodeBtn.disabled = false;
        if (copyManifestBtn) copyManifestBtn.disabled = false;
        if (scriptStatusEl) scriptStatusEl.textContent = kept
          ? 'Your script is ready and keeps the token already filled in below. Next: choose Copy the script.'
          : 'Your script is ready, and your private token is filled in below. Next: choose Copy the script, then go on to step 2.';
      });
    }

    async function copyTextSafe(text) {
      if (!text) return false;
      try {
        if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          await navigator.clipboard.writeText(text);
          return true;
        }
      } catch (_) {}
      var prevFocus = doc && doc.activeElement;
      try {
        if (doc && doc.body && typeof doc.execCommand === 'function') {
          var ta = doc.createElement('textarea');
          ta.value = text;
          ta.setAttribute('readonly', '');
          ta.className = 'sr-only';
          doc.body.appendChild(ta);
          ta.focus();
          ta.select();
          var ok = doc.execCommand('copy');
          ta.remove();
          return !!ok;
        }
      } catch (_) {} finally {
        if (prevFocus && typeof prevFocus.focus === 'function') { try { prevFocus.focus(); } catch (_) {} }
      }
      return false;
    }

    if (copyCodeBtn) {
      copyCodeBtn.addEventListener('click', async function () {
        if (!state.generatedCode) return;
        var ok = await copyTextSafe(state.generatedCode);
        if (scriptStatusEl) {
          scriptStatusEl.textContent = ok
            ? 'Script copied. Now paste it into your Apps Script project (step 2).'
            : 'Could not copy automatically. Select the script text below and press Ctrl+C (or Cmd+C).';
        }
      });
    }

    if (copyManifestBtn) {
      copyManifestBtn.addEventListener('click', async function () {
        if (!state.generatedManifest) return;
        var ok = await copyTextSafe(state.generatedManifest);
        if (scriptStatusEl) {
          scriptStatusEl.textContent = ok
            ? 'Settings file copied. Paste it over appsscript.json in your Apps Script project.'
            : 'Could not copy automatically. Select the settings file text below and press Ctrl+C (or Cmd+C).';
        }
      });
    }

    if (testBtn) {
      testBtn.addEventListener('click', async function () {
        testBtn.disabled = true;
        say('Checking your Mailbox Lite…');
        try {
          var tested = await testConnection({ endpoint: endpointInput ? endpointInput.value.trim() : '', adminToken: tokenInput ? tokenInput.value.trim() : '' });
          say('Connected. Your Mailbox Lite' + (tested.version ? ' (version ' + tested.version + ')' : '') + ' answered and accepted your token. You are ready to start live turn-in.' + (remember() ? ' This computer remembers it for next time.' : ' To skip pasting next time, turn on Remember this mailbox or save a connection file.'));
        } catch (err) {
          say(err && err.message ? err.message : 'Could not check that Mailbox Lite.');
        } finally {
          testBtn.disabled = false;
        }
      });
    }

    // The address and token in one private file, in the form the Class Mailbox wizard of this page already uses.
    if (saveConnBtn) {
      saveConnBtn.addEventListener('click', function () {
        var check = validateEndpoint(endpointInput ? endpointInput.value.trim() : '');
        var tok = tokenInput ? tokenInput.value.trim() : '';
        if (!check.ok || !ADMIN_TOKEN_RE.test(tok)) { say('Enter the web app address and your token first, then save.'); return; }
        var payload = JSON.stringify({ kind: 'alloflow-mailbox-connection/1', version: 1, url: check.url, adminToken: tok }, null, 2);
        try {
          var UrlApi = (root && root.URL) || URL, BlobCtor = (root && root.Blob) || Blob;
          var href = UrlApi.createObjectURL(new BlobCtor([payload], { type: 'application/json' }));
          var a = d.createElement('a');
          a.href = href;
          a.download = 'mailbox-lite-connection.json';
          var okD = false;
          try {
            d.body.appendChild(a);
            a.click();
            okD = true;
          } finally {
            if (a.parentNode) a.parentNode.removeChild(a);
            if (root && typeof root.setTimeout === 'function') root.setTimeout(function () { try { UrlApi.revokeObjectURL(href); } catch (_) {} }, okD ? 5000 : 0);
            else { try { UrlApi.revokeObjectURL(href); } catch (_) {} }
          }
          if (okD) say('Saved your connection file. It holds your token, so keep it where you would keep a password, and never share it with students.');
        } catch (_) {
          say('Could not save the connection file on this device.');
        }
      });
    }
    function useConnection(url, tok, from) {
      var check = validateEndpoint(url);
      if (!check.ok || !ADMIN_TOKEN_RE.test(String(tok || '').trim())) return false;
      if (endpointInput) endpointInput.value = check.url;
      if (tokenInput) tokenInput.value = String(tok).trim();
      say('Filled in the address and token from ' + from + '. Choose Test connection to check them.');
      return true;
    }
    if (loadConnBtn && connFile) {
      loadConnBtn.addEventListener('click', function () { connFile.click(); });
      connFile.addEventListener('change', async function () {
        var file = connFile.files && connFile.files[0];
        connFile.value = '';
        if (!file) return;
        if (typeof file.size === 'number' && file.size > 1024 * 1024) {
          say('That connection file is over 1 MB. Choose a Mailbox Lite connection JSON file.');
          return;
        }
        var parsed = null;
        try { parsed = safeJsonParse(await file.text()); } catch (_) { parsed = null; }
        if (!parsed || parsed.kind !== 'alloflow-mailbox-connection/1' || !useConnection(parsed.url, parsed.adminToken, 'your connection file')) {
          say('That file is not a Mailbox Lite connection file. A Mailbox Lite token starts with lite1_.');
        }
      });
    }
    // A Mailbox Lite already connected in the AlloFlow app on this site (packets-class.js reads the same two keys).
    if (useSavedBtn) {
      var savedUrl = '', savedTok = '';
      try {
        savedUrl = String(root.localStorage.getItem('alloflow_session_mailbox_url') || '').trim();
        savedTok = String(root.localStorage.getItem('alloflow_session_mailbox_admin') || '').trim();
      } catch (_) { savedUrl = ''; savedTok = ''; }
      useSavedBtn.hidden = !(validateEndpoint(savedUrl).ok && ADMIN_TOKEN_RE.test(savedTok));
      useSavedBtn.addEventListener('click', function () { useConnection(savedUrl, savedTok, 'the Mailbox Lite you connected in AlloFlow'); });
    }

    // Opt-in only: kept while Remember is on, removed when it is turned off.
    var REMEMBER_KEY = 'alloflow-packets-mailbox-lite/1';
    var OTHER_KEY = 'alloflow-packets-mailbox/1';   // the private-links section of this page; a Lite token works in both
    function readKept(key) {
      try {
        var k = safeJsonParse(root.localStorage.getItem(key) || '');
        return k && validateEndpoint(k.url).ok && ADMIN_TOKEN_RE.test(String(k.token || '')) ? k : null;
      } catch (_) { return null; }
    }
    var rememberBox = $('lite-remember');
    function remember() {
      if (!rememberBox || !rememberBox.checked) return false;
      var check = validateEndpoint(endpointInput ? endpointInput.value.trim() : '');
      var tok = tokenInput ? tokenInput.value.trim() : '';
      if (!check.ok || !ADMIN_TOKEN_RE.test(tok)) return false;
      try { root.localStorage.setItem(REMEMBER_KEY, JSON.stringify({ v: 1, url: check.url, token: tok })); return true; } catch (_) { return false; }
    }
    if (rememberBox) {
      rememberBox.addEventListener('change', function () {
        if (!rememberBox.checked) {
          var other = readKept(OTHER_KEY), shown = validateEndpoint(endpointInput ? endpointInput.value.trim() : '');
          try {
            root.localStorage.removeItem(REMEMBER_KEY);
            if (other && shown.ok && other.url === shown.url) root.localStorage.removeItem(OTHER_KEY);
          } catch (_) {}
          say('Forgotten. This computer no longer keeps your Mailbox Lite address and token.');
          return;
        }
        say(remember() ? 'Remembered on this computer. Next time, your address and token are filled in for you.' : 'Fill in the web app address and your lite1_ token. This computer remembers them once Test connection or Start live turn-in works.');
      });
      var kept = readKept(REMEMBER_KEY) || readKept(OTHER_KEY);
      if (kept) {
        if (endpointInput) endpointInput.value = validateEndpoint(kept.url).url;
        if (tokenInput) tokenInput.value = kept.token;
        rememberBox.checked = true;
        say('Your remembered Mailbox Lite is filled in. Choose Start live turn-in.');
      }
    }

    if (startBtn) {
      startBtn.addEventListener('click', async function () {
        var ep = endpointInput ? endpointInput.value.trim() : '';
        var tok = tokenInput ? tokenInput.value.trim() : '';
        if (tok && !ADMIN_TOKEN_RE.test(tok)) {
          say('Use a Mailbox Lite admin token starting with lite1_.');
          return;
        }
        startBtn.disabled = true;
        say('Opening encrypted live turn-in room…');
        try {
          var opened = await openSession({ endpoint: ep, adminToken: tok });
          state.session = opened;
          state.adminToken = tok;
          remember();
          state.since = 0;
          state.seenIds = Object.create(null);
          state.collected = [];
          state.savedCount = 0;
          var targetPage = (targetPageSel && targetPageSel.value) ? targetPageSel.value : 'packets-open.html';
          var link = buildStudentTurnInUrl(targetPage, opened);
          if (roomCodeEl) roomCodeEl.textContent = opened.code;
          if (studentLinkInput) studentLinkInput.value = link;
          if (copyClassLinksBtn) {
            var activeCodes = (root && typeof root.AlloPacketClassActiveCodes === 'function') ? root.AlloPacketClassActiveCodes() : [];
            copyClassLinksBtn.hidden = !(activeCodes && activeCodes.length > 0);
            if (copyKioskLinkBtn) {
              copyKioskLinkBtn.hidden = !(activeCodes && activeCodes.length > 0 && /packets-(?:math-)?pathway\.html$/i.test(targetPage));
            }
          }
          if (activeBox) activeBox.hidden = false;
          renderReceived();
          stopPolling();
          state.pollTimer = setInterval(pollOnce, 5000);
          say('Live turn-in open (Room ' + opened.code + '). Share the student link below.');
        } catch (err) {
          say(err && err.message ? err.message : 'Could not start live turn-in.');
        } finally {
          startBtn.disabled = false;
        }
      });
    }

    if (targetPageSel) {
      targetPageSel.addEventListener('change', function () {
        if (!state.session || !studentLinkInput) return;
        var targetPage = targetPageSel.value || 'packets-open.html';
        studentLinkInput.value = buildStudentTurnInUrl(targetPage, state.session);
        if (copyClassLinksBtn) {
          var activeCodes = (root && typeof root.AlloPacketClassActiveCodes === 'function') ? root.AlloPacketClassActiveCodes() : [];
          copyClassLinksBtn.hidden = !(activeCodes && activeCodes.length > 0);
          if (copyKioskLinkBtn) {
            copyKioskLinkBtn.hidden = !(activeCodes && activeCodes.length > 0 && /packets-(?:math-)?pathway\.html$/i.test(targetPage));
          }
        }
        say('Updated turn-in link for ' + targetPageSel.options[targetPageSel.selectedIndex].text + '.');
      });
    }

    if (copyKioskLinkBtn) {
      copyKioskLinkBtn.addEventListener('click', async function () {
        if (!state.session) return;
        var activeCodes = (root && typeof root.AlloPacketClassActiveCodes === 'function') ? root.AlloPacketClassActiveCodes() : [];
        if (!activeCodes.length) {
          say('Open or enter a class roster first to copy a Chromebook Kiosk link.');
          return;
        }
        var targetPage = (targetPageSel && targetPageSel.value) ? targetPageSel.value : 'packets-pathway.html';
        var url = buildClassKioskTurnInUrl(targetPage, state.session, activeCodes);
        var ok = await copyTextSafe(url);
        say(ok
          ? ('Copied shared Chromebook Kiosk link (' + activeCodes.length + ' animal tiles + Room ' + state.session.code + ' turn-in).')
          : 'Could not copy Kiosk link automatically.');
      });
    }

    if (copyClassLinksBtn) {
      copyClassLinksBtn.addEventListener('click', async function () {
        if (!state.session) return;
        var activeCodes = (root && typeof root.AlloPacketClassActiveCodes === 'function') ? root.AlloPacketClassActiveCodes() : [];
        if (!activeCodes.length) {
          say('Open or enter a class roster first to copy per-student links.');
          return;
        }
        var targetPage = (targetPageSel && targetPageSel.value) ? targetPageSel.value : 'packets-open.html';
        var rows = buildPerStudentTurnInLinks(targetPage, state.session, activeCodes);
        var text = rows.map(function (r) { return r.code + ': ' + r.url; }).join('\n');
        var ok = await copyTextSafe(text);
        say(ok
          ? ('Copied ' + rows.length + ' personalized student turn-in link(s) for Room ' + state.session.code + '.')
          : 'Could not copy per-student links automatically.');
      });
    }

    if (copyLinkBtn) {
      copyLinkBtn.addEventListener('click', async function () {
        if (!studentLinkInput || !studentLinkInput.value) return;
        var ok = await copyTextSafe(studentLinkInput.value);
        say(ok
          ? 'Copied student turn-in link. Students open this link, choose their activity file, and finished work sends automatically.'
          : 'Could not copy automatically. Select the turn-in link above and press Ctrl+C (or Cmd+C).');
      });
    }

    if (checkBtn) checkBtn.addEventListener('click', pollOnce);
    if (openReceivedBtn) openReceivedBtn.addEventListener('click', function () { handoffToResults(state.collected); });
    if (downloadAllBtn) downloadAllBtn.addEventListener('click', function () { downloadCollectedBundle(state.collected); });

    if (stopBtn) {
      stopBtn.addEventListener('click', async function () {
        stopPolling();
        if (state.session) {
          try {
            await closeSession({
              endpoint: state.session.endpoint,
              adminToken: state.adminToken,
              code: state.session.code
            });
          } catch (_) {}
          state.session = null;
        }
        if (activeBox) activeBox.hidden = true;
        say('Live turn-in ended and Apps Script cache cleared. Collected files remain on your device.');
      });
    }

    getSavedStorageFolder().then(function (saved) {
      if (saved) {
        state.dirHandle = saved.handle;
        state.dirName = saved.name;
        state.dirPerm = saved.permission;
      }
      updateFolderUi();
      renderReceived();
    });
    if (root && typeof root.addEventListener === 'function') {
      root.addEventListener('pagehide', stopPolling);
    }
  }

  var FULL_PACK_ID_RE = /^PK-[0-9a-f-]{8,60}$/i;
  var FULL_SECRET_RE = /^[0-9a-f]{32,128}$/i;
  var FULL_CHUNK_CHARS = 48000;

  function parseFullMailboxHash(rawInput) {
    var s = String(rawInput || '').trim();
    if (!s) return null;
    var hIdx = s.indexOf('#');
    var frag = hIdx >= 0 ? s.slice(hIdx + 1) : s;
    if (!frag) return null;
    var params = Object.create(null);
    frag.split('&').forEach(function (pair) {
      var eq = pair.indexOf('=');
      if (eq <= 0) return;
      var k = pair.slice(0, eq).trim();
      var v = pair.slice(eq + 1).trim();
      try { k = decodeURIComponent(k).trim(); } catch (_) {}
      try { v = decodeURIComponent(v).trim(); } catch (_) {}
      if (k && k !== '__proto__' && k !== 'constructor' && k !== 'prototype') params[k] = v;
    });
    var endpoint = '', packId = '', secret = '', expiresAt = '';
    if (params.mb || params.practice) {
      try {
        var obj = safeJsonParse(utf8Decode(base64UrlToBytes(params.mb || params.practice)));
        if (!obj || typeof obj !== 'object') return null;
        endpoint = String(obj.u || obj.url || obj.endpoint || '').trim();
        packId = String(obj.id || obj.packId || '').trim();
        secret = String(obj.k || obj.secret || '').trim();
        expiresAt = String(obj.exp || obj.expiresAt || '').trim();
      } catch (_) { return null; }
    } else if (String(params.mailbox || '').toLowerCase() === 'full') {
      endpoint = String(params.url || params.endpoint || params.u || '').trim();
      packId = String(params.packId || params.id || '').trim();
      secret = String(params.secret || params.k || '').trim();
      expiresAt = String(params.expiresAt || params.exp || '').trim();
    } else {
      return null;
    }
    var chk = validateEndpoint(endpoint);
    if (!chk.ok) return null;
    if (!FULL_PACK_ID_RE.test(packId) || !FULL_SECRET_RE.test(secret)) return null;
    return { mode: 'full', endpoint: chk.url, packId: packId, secret: secret, expiresAt: expiresAt };
  }

  function sendFullClassMailbox(opts) {
    var o = opts || {};
    var chk = validateEndpoint(o.endpoint);
    if (!chk.ok) return Promise.reject(new Error(chk.why || 'Invalid Class Mailbox URL.'));
    var packId = String(o.packId || '').trim();
    var secret = String(o.secret || '').trim();
    if (!FULL_PACK_ID_RE.test(packId)) return Promise.reject(new Error('Invalid Class Mailbox Pack ID.'));
    if (!FULL_SECRET_RE.test(secret)) return Promise.reject(new Error('Invalid Class Mailbox pack secret.'));
    if (o.expiresAt && isFinite(Date.parse(o.expiresAt)) && Date.parse(o.expiresAt) <= Date.now()) {
      return Promise.reject(new Error('This Class Mailbox link has closed.'));
    }
    var fn = o.fetch || (root && root.fetch) || (typeof fetch === 'function' ? fetch : null);
    if (!fn) return Promise.reject(new Error('Network fetch is unavailable in this browser.'));
    var prepared = safeJsonParse(JSON.stringify(o.resultObj || {})) || {};
    prepared.lessonId = packId;
    prepared.packet = Object.assign({}, prepared.packet || {}, { id: packId });
    var c = (root && root.crypto) || (typeof globalThis !== 'undefined' && globalThis.crypto) || null;
    var sid = (c && typeof c.randomUUID === 'function') ? ('SUB-' + c.randomUUID().toLowerCase()) : ('SUB-' + Date.now().toString(16) + '-' + Math.random().toString(16).slice(2, 10));
    var submission = {
      kind: 'alloflow-take-home-submission',
      schemaVersion: 1,
      studentName: String(o.studentName || prepared.learner || 'Explorer').slice(0, 80),
      assignmentId: packId,
      submissionDate: prepared.finishedAt || new Date().toISOString(),
      takeHomeResult: prepared
    };
    var serialized = JSON.stringify(submission);
    var parts = [];
    for (var at = 0; at < serialized.length; at += FULL_CHUNK_CHARS) parts.push(serialized.slice(at, at + FULL_CHUNK_CHARS));
    var chain = Promise.resolve(null);
    parts.forEach(function (chunk, idx) {
      chain = chain.then(function () {
        return Promise.resolve(fn(chk.url, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          redirect: 'follow',
          credentials: 'omit',
          referrerPolicy: 'no-referrer',
          body: JSON.stringify({ a: 'putsubmission', id: packId, k: secret, sid: sid, part: idx + 1, of: parts.length, data: chunk })
        })).then(function (resp) {
          if (!resp || resp.ok === false) throw new Error('Class Mailbox returned HTTP ' + ((resp && resp.status) || 'error') + '.');
          return typeof resp.text === 'function' ? resp.text().then(safeJsonParse) : resp.json();
        }).then(function (data) {
          if (!data || data.ok !== true) throw new Error('Could not turn in to Class Mailbox (' + ((data && data.e) || 'error') + ').');
          return data;
        });
      });
    });
    return chain.then(function (receipt) {
      return { ok: true, sid: sid, filename: String((receipt && receipt.filename) || '').slice(0, 120), parts: parts.length };
    });
  }

  var api = {
    HASH_PREFIX: HASH_PREFIX,
    validateEndpoint: validateEndpoint,
    generateRoomKey: generateRoomKey,
    generateRoomCode: generateRoomCode,
    deriveJoinProof: deriveJoinProof,
    encryptBox: encryptBox,
    decryptBox: decryptBox,
    buildStudentTurnInUrl: buildStudentTurnInUrl,
    buildPerStudentTurnInLinks: buildPerStudentTurnInLinks,
    buildClassKioskTurnInUrl: buildClassKioskTurnInUrl,
    parseStudentTurnInHash: parseStudentTurnInHash,
    parseFullMailboxHash: parseFullMailboxHash,
    sendFullClassMailbox: sendFullClassMailbox,
    openSession: openSession,
    testConnection: testConnection,
    pollReturns: pollReturns,
    closeSession: closeSession,
    sendStudentResult: sendStudentResult,
    buildStoredFilename: buildStoredFilename,
    isFolderStorageSupported: isFolderStorageSupported,
    pickStorageFolder: pickStorageFolder,
    getSavedStorageFolder: getSavedStorageFolder,
    requestFolderPermission: requestFolderPermission,
    clearSavedStorageFolder: clearSavedStorageFolder,
    saveResultToFolder: saveResultToFolder,
    loadSavedResultsFromFolder: loadSavedResultsFromFolder,
    mountTeacherPanel: mountTeacherPanel
  };

  if (root) {
    root.AlloPacketMailboxLiteTurnIn = api;
    if (root.document && typeof root.document.addEventListener === 'function') {
      if (root.document.readyState === 'loading') {
        root.document.addEventListener('DOMContentLoaded', function () { mountTeacherPanel(root.document); });
      } else {
        mountTeacherPanel(root.document);
      }
    }
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
