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

  function normalizePathwayStep(raw, isMath) {
    if (raw === undefined || raw === null || raw === '') return 'place';
    var str = String(raw).trim().toLowerCase();
    if (!str || str === 'place' || str === 'placement' || str === 'auto') return 'place';
    var num = Number(str);
    if (!Number.isFinite(num) || num < 1) return 'place';
    return String(Math.max(1, Math.min(isMath ? 17 : 16, Math.round(num))));
  }

  var KIOSK_CODE_RE = null;
  try {
    KIOSK_CODE_RE = new RegExp('^[\\p{L}\\p{M}\\p{N} ._-]{1,40}$', 'u');
  } catch (_) {
    KIOSK_CODE_RE = /^[\w .-]{1,40}$/;
  }

  function encodeKioskRosterParam(codes, isMath, defaultStep) {
    var roster = Array.isArray(codes) ? codes : [];
    if (!roster.length) return '';
    if (roster.length > 40) throw new Error('Use up to 40 different codes for a shared station.');
    var used = Object.create(null);
    return roster.map(function (entry) {
      var isObj = !!(entry && typeof entry === 'object');
      var rawCode = String((isObj ? entry.code : entry) || '');
      var code = (rawCode.normalize ? rawCode.normalize('NFC') : rawCode).trim();
      if (!KIOSK_CODE_RE.test(code) || used[code.toLowerCase()]) {
        throw new Error('Use different station codes of up to 40 letters, numbers, spaces, periods, underscores or dashes.');
      }
      used[code.toLowerCase()] = true;
      var target = entry.step || opts.step;
      var level = target === 'place' ? 'place' : Math.max(1, Math.min(math ? 20 : 16, Math.round(Number(target) || 1)));
      return encodeURIComponent(code) + ':' + level;
    }).join(',');
  }

  function buildOfflineClassKioskUrl(baseHref, codes, opts) {
    var url = new URL(baseHref || 'packets-pathway.html', (root && root.location && root.location.href) || 'https://packets.local/');
    var math = /packets-math-pathway\.html$/i.test(url.pathname);
    url.search = '';
    var rosterVal = encodeKioskRosterParam(codes, math, opts && opts.step);
    url.hash = rosterVal ? ('zen=1&' + (math ? 'kiosk' : 'roster') + '=' + rosterVal) : 'zen=1';
    return url.href;
  }

  function buildOfflinePerStudentLinks(baseHref, codes, opts) {
    var url = new URL(baseHref || 'packets-pathway.html', (root && root.location && root.location.href) || 'https://packets.local/');
    var math = /packets-math-pathway\.html$/i.test(url.pathname);
    url.search = '';
    url.hash = '';
    var prefix = url.href;
    var list = Array.isArray(codes) ? codes : [];
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      var isObj = !!(item && typeof item === 'object');
      var code = String((isObj ? item.code : item) || '').trim().slice(0, 40);
      if (!code) continue;
      var rawStep = (isObj && item.step !== undefined) ? item.step : (opts && opts.step);
      var stepVal = normalizePathwayStep(rawStep, math);
      var suffix = stepVal === 'place' ? '&step=place&placement=1&zen=1' : ('&step=' + stepVal + '&zen=1');
      out.push({ code: code, url: prefix + '#student=' + encodeURIComponent(code) + suffix });
    }
    return out;
  }

  function buildClassKioskTurnInUrl(baseHref, opts, codes) {
    var full = new URL(buildStudentTurnInUrl(baseHref || 'packets-pathway.html', opts));
    var math = /packets-math-pathway\.html$/i.test(full.pathname);
    var rosterVal = encodeKioskRosterParam(codes, math, opts && opts.step);
    if (!rosterVal) return full.href;
    full.hash = 'zen=1&' + (math ? 'kiosk' : 'roster') + '=' + rosterVal + '&' + full.hash.slice(1);
    return full.href;
  }

  function buildPerStudentTurnInLinks(baseHref, opts, codes) {
    var baseUrl = buildStudentTurnInUrl(baseHref, opts);
    var hashIdx = baseUrl.indexOf('#');
    var prefix = hashIdx >= 0 ? baseUrl.slice(0, hashIdx) : baseUrl;
    var turnInParam = hashIdx >= 0 ? baseUrl.slice(hashIdx + 1) : '';
    var pageName = String(baseHref || 'packets-open.html').toLowerCase();
    var isStoryTrail = pageName.indexOf('packets-story-trail') >= 0;
    var isMathPathway = pageName.indexOf('packets-math-pathway') >= 0;
    var isPathway = pageName.indexOf('packets-pathway') >= 0 || isMathPathway;
    var list = Array.isArray(codes) ? codes : [];
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var entry = list[i];
      var code = String((entry && typeof entry === 'object' ? entry.code : entry) || '').trim().slice(0, 40);
      if (!code) continue;
      var url;
      if (isPathway) {
        var step = entry && entry.step;
        var target = step === 'place' ? '&step=place&placement=1' :
          Number.isInteger(step) && step > 0 && step <= (pageName.indexOf('packets-math-pathway') >= 0 ? 20 : 16) ? '&step=' + step : '';
        url = prefix + '#student=' + encodeURIComponent(code) + target + '&' + turnInParam;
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
    var keys = new URLSearchParams(raw.replace(/^.*?#/, '')).getAll('lite-turnin');
    if (keys.length !== 1) return null;
    var encoded = keys[0];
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
    var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = ctrl && setTimeout(function () { ctrl.abort(); }, MAILBOX_REQUEST_TIMEOUT_MS);
    var text;
    try {
      var res = await fn(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(body),
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        cache: 'no-store',
        signal: ctrl ? ctrl.signal : undefined
      });
      if (!res.ok) throw new Error('Mailbox Lite returned HTTP ' + res.status + '.');
      text = await res.text();
    } finally {
      if (timer) clearTimeout(timer);
    }
    var data = safeJsonParse(text);
    if (!data || typeof data !== 'object') throw new Error('Mailbox Lite returned an unreadable response.');
    return data;
  }

  async function openSession(opts) {
    var check = validateEndpoint(opts && opts.endpoint);
    if (!check.ok) throw new Error(check.error);
    var admin = String((opts && opts.adminToken) || '').trim();
    var verified = await testConnection(opts);
    var code = String((opts && opts.code) || generateRoomCode()).trim().toUpperCase();
    var roomKey = String((opts && opts.roomKey) || generateRoomKey()).trim();
    var joinProof = await deriveJoinProof(code, roomKey);
    var res = await postJson(check.url, { a: 'open', admin: admin, c: code, k: joinProof, packetSeconds: 21600 }, opts && opts.fetch);
    if (!res.ok) {
      if (res.e === 'not-admin') throw new Error('Admin token was rejected by this Mailbox Lite deployment.');
      if (res.e === 'busy') throw new Error('Mailbox Lite is busy. Try again in a moment.');
      throw new Error('Could not open Mailbox Lite session (' + String(res.e || 'error') + ').');
    }
    return { endpoint: check.url, code: code, roomKey: roomKey, openedAt: Date.now(), guarded: verified.guarded };
  }

  // 2026-12-14: a check a teacher can run before class. Says in plain words which part is wrong: the address,
  // the kind of script, or the token. Opens no room and sends nothing about students.
  async function testConnection(opts) {
    var check = validateEndpoint(opts && opts.endpoint);
    if (!check.ok) throw new Error(check.error);
    var admin = String((opts && opts.adminToken) || '').trim();
    if (!admin) throw new Error('Enter your private token. Use admin from Script properties, or PRECONFIGURED_ADMIN_TOKEN from a new Lite project.');
    if (!ADMIN_TOKEN_RE.test(admin)) throw new Error('Use the private Mailbox Lite token starting with lite1_.');
    getCrypto();
    var hello;
    try {
      hello = await postJson(check.url, { a: 'hello' }, opts && opts.fetch);
    } catch (err) {
      throw new Error('Could not reach that address. In Google, check Deploy > Manage deployments: the web app must be deployed, and Who has access must allow your students (Anyone, if your school IT approves). Then copy the address ending in /exec again.');
    }
    if (!hello || hello.ok !== true || hello.lite !== true) throw new Error('That address answered, but it is not a Mailbox Lite script. If it is your full Class Mailbox, use "Make private links with automatic returns" above instead.');
    if (hello.liteCrypto !== 1 || !Number.isSafeInteger(Number(hello.v)) || Number(hello.v) < 8) throw new Error('Update your Mailbox Lite script before class. This deployment cannot confirm encrypted turn-in support.');
    var auth = await postJson(check.url, { a: 'auth', admin: admin }, opts && opts.fetch);
    if (!auth || auth.ok !== true || auth.admin !== true) {
      if (auth && auth.claimed === false) throw new Error('The script answered, but it has no token inside it. Choose Make my script here, paste that copy over the code in Google, then Deploy > Manage deployments > edit > New version.');
      throw new Error('The script answered, but it did not accept this token. Use the current admin value in Project Settings > Script properties. After rotation the original token no longer works.');
    }
    return { ok: true, endpoint: check.url, version: Number(hello.v) || 0, guarded: hello.closeCursor === 1 && hello.packetWindow === 1 };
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
      if (res.e === 'no-session') throw makeMailboxError('This live turn-in session has ended or expired.', { code: 'no-session' });
      if (res.e === 'busy') return { nextSince: since, items: [], busy: true };
      throw new Error('Could not check Mailbox Lite (' + String(res.e || 'error') + ').');
    }
    var up = res.b && res.b.up;
    if (!up || !Array.isArray(up.m) || !Number.isSafeInteger(Number(up.n)) || Number(up.n) < since) {
      throw new Error('The room did not return a complete collection status. Check again.');
    }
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
    return { nextSince: Number(up.n), items: items, busy: false, more: Number(up.latest) > Number(up.n),
      unavailable: Math.max(0, Number(up.n) - since - items.length) };
  }

  async function closeSession(opts) {
    var check = validateEndpoint(opts && opts.endpoint);
    if (!check.ok) throw new Error(check.error);
    var request = {
      a: 'end',
      admin: String((opts && opts.adminToken) || '').trim(),
      c: String((opts && opts.code) || '').trim().toUpperCase()
    };
    if (opts.roomKey) request.k = await deriveJoinProof(request.c, opts.roomKey);
    if (Number.isSafeInteger(opts.receivedThrough)) request.receivedThrough = opts.receivedThrough;
    var res = await postJson(check.url, request, opts && opts.fetch);
    if (res && res.e === 'pending-returns') {
      var pending = new Error('New work arrived during closure. Check now, then end live turn-in again.');
      pending.code = res.e;
      throw pending;
    }
    return !!(res && res.ok === true);
  }

  async function sendStudentResult(opts) {
    var check = validateEndpoint(opts && opts.endpoint);
    if (!check.ok) throw new Error(check.error);
    var code = String((opts && opts.code) || '').trim().toUpperCase();
    var roomKey = String((opts && opts.roomKey) || '').trim();
    var file = opts && (opts.file || opts);
    if (!file || typeof file.name !== 'string' || !/\.(csv|json)$/i.test(file.name) ||
        typeof file.text !== 'string' || !file.text.trim()) {
      throw new Error('No finished results file to send.');
    }
    if (!ROOM_CODE_RE.test(code) || !ROOM_KEY_RE.test(roomKey)) throw new Error('Invalid room link. Ask for a new link.');
    var parsedResult = /\.json$/i.test(file.name) && safeJsonParse(file.text);
    if (parsedResult && parsedResult.kind === 'alloflow-take-home-result' &&
        (!Array.isArray(parsedResult.items) || !parsedResult.items.length)) {
      throw new Error('Answer a question before turning in this session.');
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
    if (!sent.ok || !Number.isSafeInteger(Number(sent.i)) || Number(sent.i) < 1) {
      if (sent.e === 'busy') throw new Error('Live turn-in is busy. Press Send again in a moment.');
      if (sent.ok) throw new Error('The room did not confirm this return. Retry or save your results on this device.');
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

  var activeTeacherSession = null;

  function getActiveTeacherSession() {
    if (!activeTeacherSession) return null;
    return {
      endpoint: activeTeacherSession.endpoint,
      code: activeTeacherSession.code,
      roomKey: activeTeacherSession.roomKey
    };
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
    var openConsoleBtn = $('lite-open-console');
    var downloadAllBtn = $('lite-download-all');
    var activeBox = $('lite-active-box');
    var receivedBox = $('lite-received-box');
    var storageNote = $('lite-storage-note');
    var retryFolderBtn = $('lite-save-pending');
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
      checking: null,
      ending: false,
      roomCode: '',
      unavailable: 0,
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
      var pending = state.collected.length - state.savedCount;
      if (receivedBox) receivedBox.hidden = !state.session && !state.collected.length && !state.unavailable;
      if (retryFolderBtn) retryFolderBtn.hidden = !(state.dirHandle && state.dirPerm === 'granted' && pending);
      if (countEl) {
        countEl.textContent = 'Room ' + state.roomCode + ' · ' + state.collected.length + ' received · ' + state.savedCount + ' saved to a folder'
          + (pending ? ' · ' + pending + ' in this tab only' : '');
      }
      if (storageNote) {
        storageNote.textContent = (state.unavailable ? state.unavailable + ' messages could not be read or had expired. Check who is missing and ask for a file. ' : '')
          + (pending ? 'Download the ZIP or save to a folder before closing or reloading this tab.' : '');
      }
      if (openReceivedBtn) openReceivedBtn.disabled = state.collected.length === 0;
      if (openConsoleBtn) openConsoleBtn.disabled = state.collected.length === 0;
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

    function collectedZip(files) {
      var zip = root && root.AlloPacketZip;
      if (!zip || typeof zip.create !== 'function') throw new Error('ZIP tools are unavailable. Keep this tab open and choose a results folder.');
      var writer = zip.create();
      files.forEach(function (f) {
        writer.add(f.savedAs || (f.id ? buildStoredFilename(f) : f.name), utf8Encode(f.text));
      });
      return new Blob(writer.finish(), { type: 'application/zip' });
    }

    async function handoffToResults(files, targetPage, targetLabel) {
      if (!files || !files.length) {
        say('No collected results to open yet.');
        return;
      }
      var dest = targetPage || 'packets-results.html';
      var label = targetLabel || 'Add up results';
      try {
        await openInTarget('Packets-live-results.zip', collectedZip(files), dest);
        say('Sent ' + files.length + ' result file(s) to ' + label + ' in another tab.');
      } catch (_) {
        if (downloadCollectedBundle(files)) say('Could not open another tab. ZIP download started. Open it in ' + label + '.');
      }
    }

    function downloadCollectedBundle(files) {
      if (!files || !files.length) return;
      var url;
      var a = d.createElement('a');
      var nowD = new Date();
      var localDay = nowD.getFullYear() + '-' + String(nowD.getMonth() + 1).padStart(2, '0') + '-' + String(nowD.getDate()).padStart(2, '0');
      a.download = 'packets-lite-returns-' + localDay + '.zip';
      a.hidden = true;
      var okD = false;
      try {
        url = URL.createObjectURL(collectedZip(files));
        a.href = url;
        d.body.appendChild(a);
        a.click();
        okD = true;
        say('ZIP download started for ' + files.length + ' result file(s). Check the file before closing this tab.');
      } catch (err) {
        say(err.message || 'The ZIP download did not start. Keep this tab open and try again.');
      } finally {
        if (a.parentNode) a.parentNode.removeChild(a);
        if (url) setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, okD ? 30000 : 0);
      }
      return okD;
    }

    function keepPreviousRoom() {
      var box = $('lite-previous-rooms');
      if (!state.collected.length || !box) return;
      var previous = state.collected.slice();
      var button = d.createElement('button');
      button.type = 'button';
      button.className = 'btn';
      button.textContent = 'Download earlier Room ' + state.roomCode + ' (' + previous.length + ' files in this tab)';
      button.addEventListener('click', function () { downloadCollectedBundle(previous); });
      box.appendChild(button);
    }

    async function saveToFolder(item) {
      if (item.savedAs || item.saving || !state.dirHandle || state.dirPerm !== 'granted') return;
      item.saving = true;
      try {
        item.savedAs = await saveResultToFolder(state.dirHandle, item);
        if (state.collected.indexOf(item) >= 0) state.savedCount++;
      } catch (_) {
        item.savedAs = '';
      } finally {
        item.saving = false;
      }
    }

    if (retryFolderBtn) retryFolderBtn.addEventListener('click', async function () {
      retryFolderBtn.disabled = true;
      var files = state.collected.slice();
      for (var i = 0; i < files.length; i++) await saveToFolder(files[i]);
      retryFolderBtn.disabled = false;
      renderReceived();
      say(files.some(function (it) { return !it.savedAs; }) ?
        'Some files could not be written. Reconnect the folder or download the ZIP.' : 'The selected files are saved in a folder.');
    });

    function notifySessionChange() {
      activeTeacherSession = state.session
        ? { endpoint: state.session.endpoint, code: state.session.code, roomKey: state.session.roomKey }
        : null;
      try {
        if (d && typeof d.dispatchEvent === 'function' && root && typeof root.Event === 'function') {
          d.dispatchEvent(new root.Event('alloflow-lite-session-change'));
        }
      } catch (_) {}
    }

    function finishRoom(message) {
      stopPolling();
      state.session = null;
      state.adminToken = '';
      notifySessionChange();
      if (startBtn) startBtn.disabled = false;
      if (activeBox) activeBox.hidden = true;
      if (studentLinkInput) studentLinkInput.value = '';
      renderReceived();
      say(message + (state.collected.length ? ' You can still review or download the files in this tab.' : ''));
    }

    async function collectRoom(room) {
      try {
        var added = 0;
        var pages = 0;
        do {
          var res = await pollReturns({
            endpoint: room.endpoint, adminToken: state.adminToken, code: room.code,
            roomKey: room.roomKey, since: state.since
          });
          if (room !== state.session) return false;
          if (res.busy || (res.more && res.nextSince === state.since)) {
            say('The room is busy. Check again before ending turn-in.');
            return false;
          }
          state.unavailable += res.unavailable || 0;
          for (var i = 0; i < res.items.length; i++) {
            var item = res.items[i];
            if (state.seenIds[item.id]) continue;
            state.seenIds[item.id] = true;
            state.collected.push(item);
            added++;
            await saveToFolder(item);
          }
          state.since = res.nextSince;
          renderReceived();
        } while (res.more && ++pages < 8);
        if (res.more) {
          say('More files are arriving. Check again before ending the room.');
          return false;
        }
        if (added) say('Received ' + added + ' new result file(s).' +
          (state.dirHandle && state.collected.length > state.savedCount ? ' Some are still in this tab only.' : ''));
        return true;
      } catch (err) {
        if (err && err.code === 'no-session') {
          finishRoom('This room has ended or expired. The final collection could not be verified.');
          return false;
        }
        say(err && err.message ? err.message : 'Could not check Mailbox Lite.');
        return false;
      }
    }

    function pollOnce() {
      if (!state.session || state.ending) return Promise.resolve(false);
      if (state.checking) return state.checking;
      if (checkBtn) checkBtn.disabled = true;
      state.checking = collectRoom(state.session).finally(function () {
        state.checking = null;
        if (checkBtn) checkBtn.disabled = state.ending;
      });
      return state.checking;
    }

    function resumePolling() {
      if (state.session && !state.ending && !state.pollTimer) state.pollTimer = setInterval(pollOnce, 5000);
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
          var endpoint = endpointInput ? endpointInput.value.trim() : '';
          var token = tokenInput ? tokenInput.value.trim() : '';
          var tested = await testConnection({ endpoint: endpoint, adminToken: token });
          if (endpointInput.value.trim() !== endpoint || tokenInput.value.trim() !== token) {
            say('The address or token changed. Test the current connection before saving it.');
            return;
          }
          say('Connected. Your Mailbox Lite' + (tested.version ? ' (version ' + tested.version + ')' : '') + ' supports encryption and accepted your token.' + (tested.guarded ? ' You are ready to start live turn-in.' : ' Older script. Collect frequently and have students stop sending before closing. Update for safer closure and longer storage.') + (remember(endpoint, token) ? ' This computer remembers it for next time.' : ' Save a private connection file to reuse it.'));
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
      if (rememberBox && endpointInput && endpointInput.value.trim() !== check.url) rememberBox.checked = false;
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
        var tok = parsed && parsed.kind === 'alloflow-session-mailbox' && parsed.v === 1 ? parsed.admin :
          parsed && parsed.kind === 'alloflow-mailbox-connection/1' && parsed.version === 1 ? parsed.adminToken : null;
        if (typeof tok !== 'string' || (parsed.admin != null && parsed.adminToken != null && parsed.admin !== parsed.adminToken) ||
            !useConnection(parsed.url, tok, 'your connection file')) {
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
    function remember(endpoint, token) {
      if (!rememberBox || !rememberBox.checked) return false;
      var check = validateEndpoint(endpointInput ? endpointInput.value.trim() : '');
      var tok = tokenInput ? tokenInput.value.trim() : '';
      if (!check.ok || !ADMIN_TOKEN_RE.test(tok) || check.url !== endpoint || tok !== token) return false;
      try { root.localStorage.setItem(REMEMBER_KEY, JSON.stringify({ v: 1, url: check.url, token: tok })); return true; } catch (_) { return false; }
    }
    if (rememberBox) {
      rememberBox.addEventListener('change', function () {
        if (!rememberBox.checked) {
          var shown = validateEndpoint(endpointInput ? endpointInput.value.trim() : '');
          var removed = false;
          try {
            [REMEMBER_KEY, OTHER_KEY].forEach(function (key) {
              var saved = safeJsonParse(root.localStorage.getItem(key) || '');
              if (shown.ok && saved && saved.url === shown.url && ADMIN_TOKEN_RE.test(String(saved.token || ''))) {
                root.localStorage.removeItem(key);
                removed = true;
              }
            });
          } catch (_) {
            say('Could not remove the saved connection. Check browser storage before sharing this computer.');
            return;
          }
          say(removed ? 'Forgotten. Packets no longer keeps this Mailbox Lite address and token.'
            : 'This address and token will not be saved. Other saved connections are unchanged.');
          return;
        }
        say('This browser will save the address and token after a successful connection test or room start.');
      });
      var kept = readKept(REMEMBER_KEY) || readKept(OTHER_KEY);
      if (endpointInput) endpointInput.addEventListener('input', function () {
        var saved = readKept(REMEMBER_KEY) || readKept(OTHER_KEY);
        if (saved && saved.url !== endpointInput.value.trim()) rememberBox.checked = false;
      });
      if (kept) {
        if (endpointInput) endpointInput.value = validateEndpoint(kept.url).url;
        if (tokenInput) tokenInput.value = kept.token;
        rememberBox.checked = true;
        say('Your remembered Mailbox Lite is filled in. Choose Start live turn-in.');
      }
    }

    if (startBtn) {
      startBtn.addEventListener('click', async function () {
        if (state.session || state.ending || startBtn.disabled) return;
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
          keepPreviousRoom();
          state.session = opened;
          state.roomCode = opened.code;
          state.unavailable = 0;
          state.adminToken = tok;
          notifySessionChange();
          var keptRoom = remember(ep, tok);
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
            copyClassLinksBtn.hidden = !(activeCodes && activeCodes.length > 0 && targetPage !== 'packets-open.html');
            if (copyKioskLinkBtn) {
              copyKioskLinkBtn.hidden = !(activeCodes && activeCodes.length > 0 && /packets-(?:math-)?pathway\.html$/i.test(targetPage));
            }
          }
          if (activeBox) activeBox.hidden = false;
          // Older copies of the site have the story reader without a turn-in adapter.
          var storyTarget = $('lite-story-target');
          if (storyTarget && storyTarget.disabled && root.fetch && root.location && /^https?:$/.test(root.location.protocol)) {
            Promise.resolve().then(function () {
              return root.fetch('packets-story-trail.html', { credentials: 'omit', referrerPolicy: 'no-referrer' });
            }).then(function (resp) { return resp.ok ? resp.text() : ''; }).then(function (html) {
              if (/<script\b[^>]*\bsrc=["'](?:\.\/)?packets_mailbox_lite_turnin\.js(?:\?[^"']*)?["']/i.test(html)) {
                storyTarget.hidden = false;
                storyTarget.disabled = false;
              }
            }).catch(function () {});
          }
          renderReceived();
          stopPolling();
          resumePolling();
          say('Live turn-in open (Room ' + opened.code + '). Keep this tab open and save files as they arrive. ' +
            (opened.guarded ? 'This temporary room closes in 6 hours. Files may expire earlier.' : 'Older script. Files can expire after 45 minutes. Have everyone stop sending before you end the room.') +
            (rememberBox && rememberBox.checked && !keptRoom ? ' Could not save this connection. Save a private connection file.' : ''));
        } catch (err) {
          say(err && err.message ? err.message : 'Could not start live turn-in.');
        } finally {
          startBtn.disabled = !!state.session;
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
          copyClassLinksBtn.hidden = !(activeCodes && activeCodes.length > 0 && targetPage !== 'packets-open.html');
          if (copyKioskLinkBtn) {
            copyKioskLinkBtn.hidden = !(activeCodes && activeCodes.length > 0 && /packets-(?:math-)?pathway\.html$/i.test(targetPage));
          }
        }
        say('Updated turn-in link for ' + targetPageSel.options[targetPageSel.selectedIndex].text + '.');
      });
    }

    function rosterEntriesForTarget(targetPage) {
      var isMath = /packets-math-pathway\.html$/i.test(String(targetPage || ''));
      var isPathway = /packets-(?:math-)?pathway\.html$/i.test(String(targetPage || ''));
      if (isPathway && root && typeof root.AlloPacketClassPathwayRoster === 'function') {
        var rich = root.AlloPacketClassPathwayRoster(isMath ? 'math' : 'reading');
        if (Array.isArray(rich) && rich.length) return rich;
      }
      return (root && typeof root.AlloPacketClassActiveCodes === 'function') ? root.AlloPacketClassActiveCodes() : [];
    }

    if (copyKioskLinkBtn) {
      copyKioskLinkBtn.addEventListener('click', async function () {
        if (!state.session) return;
        var targetPage = (targetPageSel && targetPageSel.value) ? targetPageSel.value : 'packets-pathway.html';
        var entries = rosterEntriesForTarget(targetPage);
        if (!entries.length) {
          say('Open or enter a class roster first to copy a Chromebook Kiosk link.');
          return;
        }
        var url;
        try { url = buildClassKioskTurnInUrl(targetPage, state.session, entries); }
        catch (err) { say(err.message); return; }
        var ok = await copyTextSafe(url);
        say(ok
          ? ('Copied shared Chromebook Kiosk link (' + entries.length + ' animal tiles + Room ' + state.session.code + ' turn-in).')
          : 'Could not copy Kiosk link automatically.');
      });
    }

    if (copyClassLinksBtn) {
      copyClassLinksBtn.addEventListener('click', async function () {
        if (!state.session) return;
        var targetPage = (targetPageSel && targetPageSel.value) ? targetPageSel.value : 'packets-open.html';
        var entries = rosterEntriesForTarget(targetPage);
        if (!entries.length) {
          say('Open or enter a class roster first to copy per-student links.');
          return;
        }
        var rows = buildPerStudentTurnInLinks(targetPage, state.session, entries);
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
          ? (targetPageSel && targetPageSel.value !== 'packets-open.html'
            ? 'Copied the link. Students answer questions, then choose Turn in.'
            : 'Copied the link. Students open the activity file and save results to send them to the room.')
          : 'Could not copy automatically. Select the turn-in link above and press Ctrl+C (or Cmd+C).');
      });
    }

    if (checkBtn) checkBtn.addEventListener('click', pollOnce);
    if (openReceivedBtn) openReceivedBtn.addEventListener('click', function () { handoffToResults(state.collected, 'packets-results.html', 'Add up results'); });
    if (openConsoleBtn) openConsoleBtn.addEventListener('click', function () { handoffToResults(state.collected, 'packets-district-console.html', 'Classroom Console'); });
    if (downloadAllBtn) downloadAllBtn.addEventListener('click', function () { downloadCollectedBundle(state.collected); });

    if (stopBtn) {
      stopBtn.addEventListener('click', async function () {
        if (state.ending || !state.session) return;
        var room = state.session;
        state.ending = true;
        stopBtn.disabled = true;
        if (checkBtn) checkBtn.disabled = true;
        stopPolling();
        say('Checking for final returns before closing the room…');
        try {
          if (state.checking) await state.checking;
          if (state.session !== room || !await collectRoom(room)) {
            if (state.session === room) say('Final collection could not be confirmed. Check the room and try ending it again.');
            return;
          }
          var closed = await closeSession({ endpoint: room.endpoint, adminToken: state.adminToken, code: room.code,
            roomKey: room.roomKey, receivedThrough: state.since });
          if (!closed) throw new Error('Unconfirmed close');
          finishRoom('Live turn-in ended.');
        } catch (err) {
          if (err && err.code === 'pending-returns') {
            if (await collectRoom(room)) say('New work arrived and was collected. The room stayed open. End live turn-in again when everyone is done.');
          } else say('The room did not confirm closing. Check now or retry End live turn-in.');
        } finally {
          state.ending = false;
          stopBtn.disabled = false;
          if (checkBtn) checkBtn.disabled = false;
          resumePolling();
        }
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
      root.addEventListener('beforeunload', function (event) {
        if (state.session || state.collected.length > state.savedCount || $('lite-previous-rooms')?.childElementCount) {
          event.preventDefault();
          event.returnValue = '';
        }
      });
      root.addEventListener('pagehide', stopPolling);
      root.addEventListener('pageshow', resumePolling);
    }
  }

  var MAILBOX_PACK_ID_RE = /^PK-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  var MAILBOX_SECRET_RE = /^[A-Za-z0-9_-]{12,96}$/;
  var MAILBOX_FULL_CHUNK_CHARS = 60000;
  var MAILBOX_REQUEST_TIMEOUT_MS = 20000;

  function generateFullSubmissionId() {
    var c = (root && root.crypto) || (typeof globalThis !== 'undefined' && globalThis.crypto) || null;
    if (c && typeof c.randomUUID === 'function') {
      return 'SUB-' + c.randomUUID().toLowerCase();
    }
    var bytes = new Uint8Array(16);
    if (c && typeof c.getRandomValues === 'function') {
      c.getRandomValues(bytes);
    } else {
      for (var i = 0; i < 16; i += 1) bytes[i] = Math.floor(Math.random() * 256);
    }
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    var hex = '';
    for (var j = 0; j < 16; j += 1) hex += (bytes[j] < 16 ? '0' : '') + bytes[j].toString(16);
    return 'SUB-' + hex.slice(0, 8) + '-' + hex.slice(8, 12) + '-' + hex.slice(12, 16) + '-' + hex.slice(16, 20) + '-' + hex.slice(20);
  }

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
    if (!MAILBOX_PACK_ID_RE.test(packId) || !MAILBOX_SECRET_RE.test(secret)) return null;
    return { mode: 'full', endpoint: chk.url, packId: packId, secret: secret, expiresAt: expiresAt };
  }



  function makeMailboxError(message, opts) {
    var err = new Error(message);
    if (opts && opts.transient) err.transient = true;
    if (opts && opts.offlineFallback) err.offlineFallback = true;
    if (opts && opts.code) err.code = opts.code;
    return err;
  }

  function waitMs(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  function postMailboxJson(endpoint, body, fetchImpl) {
    var check = validateEndpoint(endpoint);
    if (!check.ok) return Promise.reject(makeMailboxError(check.error, { code: 'bad-endpoint' }));
    var fn = fetchImpl || (root && root.fetch) || (typeof fetch === 'function' ? fetch : null);
    if (!fn) return Promise.reject(makeMailboxError('Network fetch is not available in this browser.', { offlineFallback: true, code: 'no-fetch' }));

    function attemptOnce() {
      var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, MAILBOX_REQUEST_TIMEOUT_MS) : null;
      var clearTimer = function () { if (timer !== null) { clearTimeout(timer); timer = null; } };
      var init = {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        redirect: 'follow',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        body: JSON.stringify(body),
      };
      if (ctrl) init.signal = ctrl.signal;
      return Promise.resolve(fn(check.url, init)).then(function (resp) {
        clearTimer();
        if (!resp || resp.ok === false) {
          var status = resp ? Number(resp.status) || 0 : 0;
          throw makeMailboxError('Class Mailbox returned HTTP ' + (status || 'error') + '.', {
            transient: status === 0 || status >= 500 || status === 429,
            offlineFallback: status === 0 || status >= 500,
            code: 'http-' + status,
          });
        }
        return (typeof resp.text === 'function' ? resp.text().then(safeJsonParse) : resp.json());
      }, function () {
        clearTimer();
        throw makeMailboxError('Could not reach the Class Mailbox. Check your connection and try again.', {
          transient: true,
          offlineFallback: true,
          code: 'network',
        });
      }).then(function (data) {
        if (!data || typeof data !== 'object') {
          throw makeMailboxError('Class Mailbox returned an unreadable response.', { transient: true, code: 'bad-json' });
        }
        if (data.ok === true) return data;
        var reason = String(data.e || 'error');
        if (reason === 'busy') {
          throw makeMailboxError('Class Mailbox is busy right now. Try again in a moment.', { transient: true, code: 'busy' });
        }
        if (reason === 'rate-limited') {
          throw makeMailboxError('Class Mailbox is busy right now. Please wait a minute and retry.', { transient: true, code: 'rate-limited' });
        }
        if (reason === 'expired' || reason === 'no-pack' || reason === 'no-session' || reason === 'denied') {
          throw makeMailboxError('This Class Mailbox link is closed or no longer accepts returns. Save your results file to this device instead.', { code: reason });
        }
        throw makeMailboxError('Could not turn in to Class Mailbox (' + reason + ').', { code: reason });
      });
    }

    return attemptOnce().catch(function (err) {
      if (err && err.transient) {
        return waitMs(450).then(attemptOnce);
      }
      throw err;
    });
  }

  function sendFullClassMailbox(opts) {
    var options = opts || {};
    var check = validateEndpoint(options.endpoint);
    if (!check.ok) return Promise.reject(makeMailboxError(check.error, { code: 'bad-endpoint' }));
    var packId = String(options.packId || '').trim();
    var secret = String(options.secret || '').trim();
    if (!MAILBOX_PACK_ID_RE.test(packId)) {
      return Promise.reject(makeMailboxError('Invalid Class Mailbox Pack ID.', { code: 'bad-pack' }));
    }
    if (!MAILBOX_SECRET_RE.test(secret)) {
      return Promise.reject(makeMailboxError('Invalid Class Mailbox pack secret.', { code: 'bad-secret' }));
    }
    if (options.expiresAt && isFinite(Date.parse(options.expiresAt)) && Date.parse(options.expiresAt) <= Date.now()) {
      return Promise.reject(makeMailboxError('This Class Mailbox link has closed. Save your results file to this device instead.', { code: 'expired' }));
    }
    var resultObj = options.resultObj;
    if (!resultObj || resultObj.kind !== 'alloflow-take-home-result' || !Array.isArray(resultObj.items) || !resultObj.items.length) {
      return Promise.reject(makeMailboxError('No Pathway session results are ready to turn in.', { code: 'bad-result' }));
    }
    var preparedResult = safeJsonParse(JSON.stringify(resultObj)) || resultObj;
    preparedResult.lessonId = packId;
    preparedResult.packet = Object.assign({}, preparedResult.packet || {}, { id: packId });
    preparedResult.finishedAt = preparedResult.finishedAt || preparedResult.finishedLocal || new Date().toISOString();

    var sid = String(options.sid || '').trim();
    if (!/^SUB-[0-9a-f-]{36}$/i.test(sid)) sid = generateFullSubmissionId();

    var submission = {
      kind: 'alloflow-take-home-submission',
      schemaVersion: 1,
      studentName: String(options.studentName || preparedResult.learner || 'Reader1').slice(0, 80),
      assignmentId: packId,
      submissionDate: preparedResult.finishedAt,
      takeHomeResult: preparedResult,
    };
    var serialized = JSON.stringify(submission);
    var parts = [];
    for (var at = 0; at < serialized.length; at += MAILBOX_FULL_CHUNK_CHARS) {
      parts.push(serialized.slice(at, at + MAILBOX_FULL_CHUNK_CHARS));
    }
    if (parts.length > 200) return Promise.reject(new Error('This return is too large for Class Mailbox. Save a file instead.'));
    if (!parts.length) {
      return Promise.reject(makeMailboxError('No Pathway session results are ready to turn in.', { code: 'empty' }));
    }

    var chain = Promise.resolve(null);
    parts.forEach(function (chunk, idx) {
      chain = chain.then(function () {
        return postMailboxJson(check.url, {
          a: 'putsubmission',
          id: packId,
          k: secret,
          sid: sid,
          part: idx + 1,
          of: parts.length,
          data: chunk,
        }, options.fetch);
      });
    });

    return chain.then(function (receipt) {
      if (!receipt || typeof receipt.filename !== 'string' || !receipt.filename.trim()) {
        throw makeMailboxError('Class Mailbox did not return a confirmation receipt. Retry or save the file to your device.', {
          transient: true,
          code: 'missing-receipt',
        });
      }
      return { ok: true, sid: sid, filename: receipt.filename.slice(0, 120), parts: parts.length };
    });
  }


  function stationCsv(tables, files) {
    if (files.length === 1) return files[0];
    // Each learner can have different optional columns (help, writing, oral checks).
    var columns = [];
    tables.forEach(function (table) {
      table.header.forEach(function (key) {
        if (columns.indexOf(key) < 0) columns.push(key);
      });
    });
    return tables.map(function (table, i) {
      var csv = files[i];
      var order = columns.map(function (key) { return table.header.indexOf(key); });
      if (order.some(function (source, target) { return source !== target; })) {
        // Align the temporary table before the standard writer quotes its cells.
        // The original sealed files remain intact for the ZIP fallback.
        table.rows.forEach(function (row, n) {
          table.rows[n] = order.map(function (index) { return index < 0 ? '' : row[index]; });
        });
        table.header.length = 0;
        columns.forEach(function (key) { table.header.push(key); });
        csv = table.text();
      }
      var body = i ? csv.slice(csv.indexOf('\n') + 1) : csv;
      // An individual file's check value does not apply to a combined file.
      return body.replace(/\r?\n"?#integrity"?,[^\n]*\s*$/, '').replace(/\r?\n$/, '');
    }).join('\r\n');
  }

  function stationFile(domain, entries, format) {
    var isCsv = format === 'csv';
    var sessions = entries.map(function (e) { return e.result; });
    var tables = [];
    var files = sessions.map(function (result) {
      if (!isCsv) return JSON.stringify(result);
      var loader = root.AlloWordSoundsTakeHome;
      if (!loader || !loader.resultsCsv) throw new Error('CSV is unavailable. Choose JSON.');
      var table = loader.resultsCsv(result);
      tables.push(table);
      return table.text({ method: 'sha256', value: loader.sha256(table.basis).hex });
    });
    var content = isCsv ? stationCsv(tables, files) : JSON.stringify({
      kind: 'alloflow-kiosk-station-bundle', domain: domain, exportedAt: new Date().toISOString(), sessions: sessions
    });
    var file = {
      name: domain + '-kiosk-station-' + (isCsv ? 'results.csv' : 'bundle.json'),
      type: (isCsv ? 'text/csv' : 'application/json') + ';charset=utf-8', content: content
    };
    // Add up results applies a 2 MiB limit per file, including inside a ZIP.
    if (new BlobCtor([content]).size <= 2 * 1024 * 1024) return file;
    if (!root.AlloPacketZip) throw new Error('This group needs ZIP support. Save the returns individually.');
    var zip = root.AlloPacketZip.create();
    files.forEach(function (text, i) {
      if (new BlobCtor([text]).size > 2 * 1024 * 1024) throw new Error('One return is too large. Try the other format.');
      zip.add(domain + '-results-' + (i + 1) + '.' + format, text);
    });
    return { name: domain + '-kiosk-station.zip', type: 'application/zip', content: new BlobCtor(zip.finish(), { type: 'application/zip' }) };
  }

  function isPracticedProfile(p) {
    if (!p || typeof p !== 'object') return false;
    if (Array.isArray(p.attemptHistory) && p.attemptHistory.length > 0) return true;
    if (Number(p.activeSeconds || 0) > 0) return true;
    if (Array.isArray(p.completedItemIds) && p.completedItemIds.length > 0) return true;
    if (Array.isArray(p.oralChecks) && p.oralChecks.length > 0) return true;
    if (Array.isArray(p.teacherChecks) && p.teacherChecks.length > 0) return true;
    if (Array.isArray(p.needsTeacherQueue) && p.needsTeacherQueue.length > 0) return true;
    if (p.capstones && typeof p.capstones === 'object' && Object.keys(p.capstones).length > 0) return true;
    if (p.placementCompleted || p.placement) return true;
    return false;
  }

  function extractRestoredProfile(engine, rawText) {
    if (!engine || typeof engine.importBackpack !== 'function' || typeof rawText !== 'string' || !rawText.trim()) return null;
    try {
      var res = engine.importBackpack(rawText);
      if (res && res.ok === true && res.profile && res.profile.learnerCode) return res.profile;
      if (res && typeof res === 'object' && res.learnerCode && res.milestones) return res;
    } catch (_) {}
    return null;
  }

  function mountStationExports(host, opts) {
    if (!host || !opts || !opts.profiles || typeof opts.profiles !== 'object') return;
    var profiles = Object.keys(opts.profiles).map(function (k) { return opts.profiles[k]; }).filter(Boolean);
    var canImport = !!(opts.engine && typeof opts.engine.importBackpack === 'function');
    var canExportBackpack = !!(opts.engine && typeof opts.engine.exportBackpack === 'function');
    if (!profiles.length && !canImport) return;
    var d = host.ownerDocument;
    var fold = d.createElement('details');
    fold.className = 'pw-kiosk-teacher-fold';
    var summary = d.createElement('summary');
    summary.textContent = 'Teacher: collect results & manage station';
    fold.appendChild(summary);
    var actions = d.createElement('div');
    actions.className = 'pw-alert-actions';
    var status = d.createElement('p');
    status.className = 'hint';
    status.setAttribute('role', 'status');
    if (opts.initialStatus) status.textContent = String(opts.initialStatus);
    var busy = false;
    function button(label, handler) {
      var b = d.createElement('button');
      b.type = 'button';
      b.className = 'pw-btn';
      b.textContent = label;
      b.addEventListener('click', handler);
      actions.appendChild(b);
      return b;
    }
    function currentProfiles() {
      return Object.keys(opts.profiles).map(function (k) { return opts.profiles[k]; }).filter(Boolean);
    }
    function returns() {
      return currentProfiles().map(function (p) {
        var delivery = opts.deliveries && opts.deliveries.get(p);
        var pending = delivery && delivery.pending;
        var result = pending && p.resultWindow && !p.resultWindow.closed && p.resultWindow.id === pending.sessionId
          ? pending : opts.engine.buildTakeHomeResult(p);
        return { owner: p, result: result };
      }).filter(function (e) {
        var session = e && e.result;
        return !!(session && ((Array.isArray(session.items) && session.items.length > 0) || session.placement));
      });
    }
    async function send(format, openTarget) {
      if (busy) return;
      busy = true;
      var routed = false;
      var destPage = openTarget === true ? 'packets-results.html' : (typeof openTarget === 'string' ? openTarget : '');
      var destLabel = destPage === 'packets-district-console.html' ? 'Classroom Console' : 'Add up results';
      try {
        var group = returns();
        if (format === 'csv' && (!root.AlloWordSoundsTakeHome || !root.AlloWordSoundsTakeHome.resultsCsv) && typeof opts.ensureCsvLoader === 'function') {
          await opts.ensureCsvLoader();
          if (host.hidden || !host.contains(actions)) return;
        }
        var file = stationFile(opts.domain, group, format);
        if (destPage) {
          try {
            await openInTarget(file.name, file.content, destPage);
            routed = true;
          } catch (_) {
            // Only fall back to a group download while the same roster is still on screen.
            if (host.hidden || !host.contains(actions)) return;
          }
        }
        if (!routed && !opts.download(file.name, file.content, file.type)) {
          status.textContent = 'The download did not start. Keep this tab open and try again.';
          return;
        }
        group.forEach(function (e) { opts.engine.markReturned(e.owner, e.result); });
        opts.save();
        status.textContent = routed ? ('Sent the group to ' + destLabel + ' in a new tab.') :
          ('Download started for ' + file.name + '. Open it in ' + destLabel + '.');
        if (group.some(function (e) { return e.result.returnSequence < e.owner.returnSequence; })) {
          status.textContent += ' Export again for newer answers.';
        }
      } catch (err) {
        status.textContent = (err && err.message) || 'Could not prepare results. Keep this tab open and try again.';
      } finally {
        busy = false;
      }
    }
    function downloadStationBackpacks() {
      if (busy || !canExportBackpack) return;
      var list = currentProfiles();
      var practiced = list.filter(isPracticedProfile);
      var targets = practiced.length ? practiced : list;
      if (!targets.length) {
        status.textContent = 'No student backpacks to save yet.';
        return;
      }
      var today = new Date().toISOString().slice(0, 10);
      var domain = String(opts.domain || 'pathway');
      try {
        var zipApi = root && root.AlloPacketZip;
        if (zipApi && typeof zipApi.create === 'function') {
          var zip = zipApi.create();
          targets.forEach(function (p, idx) {
            var stem = sanitizeFilenameSegment(p.learnerCode || ('student-' + (idx + 1)));
            zip.add(stem + '-' + domain + '-backpack.json', String(opts.engine.exportBackpack(p) || ''));
          });
          var BlobCtor = (root && root.Blob) || Blob;
          var blob = new BlobCtor(zip.finish(), { type: 'application/zip' });
          var zname = domain + '-station-backpacks-' + today + '.zip';
          if (opts.download(zname, blob, 'application/zip')) {
            status.textContent = 'Saved ' + targets.length + ' student ' + (targets.length === 1 ? 'backpack' : 'backpacks') + ' (' + zname + '). Restore this file tomorrow to continue right where everyone left off.';
          } else {
            status.textContent = 'The backpack download did not start. Keep this tab open and try again.';
          }
          return;
        }
        var bundleObj = {
          kind: 'alloflow-kiosk-station-backpacks',
          version: 1,
          domain: domain,
          exportedAt: new Date().toISOString(),
          backpacks: targets.map(function (p) { return safeJsonParse(opts.engine.exportBackpack(p)); }).filter(Boolean)
        };
        var jname = domain + '-station-backpacks-' + today + '.json';
        if (opts.download(jname, JSON.stringify(bundleObj, null, 2), 'application/json;charset=utf-8')) {
          status.textContent = 'Saved ' + targets.length + ' student ' + (targets.length === 1 ? 'backpack' : 'backpacks') + ' (' + jname + '). Restore this file tomorrow to continue.';
        } else {
          status.textContent = 'The backpack download did not start. Keep this tab open and try again.';
        }
      } catch (err) {
        status.textContent = (err && err.message) || 'Could not package station backpacks.';
      }
    }
    var count = returns().length;
    if (count) {
      button('Open ' + count + (count === 1 ? ' return' : ' returns') + ' in Add up results', function () { send('json', 'packets-results.html'); })
        .setAttribute('data-kiosk-open-results', '1');
      button('Open in Classroom Console', function () { send('json', 'packets-district-console.html'); })
        .setAttribute('data-kiosk-open-console', '1');
      ['json', 'csv'].forEach(function (ext) {
        button('Download group ' + ext.toUpperCase(), function () { send(ext, false); }).setAttribute('data-kiosk-export-all', ext);
      });
    }
    if (profiles.length && canExportBackpack) {
      var bpLabel = (root && root.AlloPacketZip && typeof root.AlloPacketZip.create === 'function')
        ? 'Download Station Backpacks (.zip)'
        : 'Download Station Backpacks (.json)';
      button(bpLabel, downloadStationBackpacks).setAttribute('data-kiosk-export-backpacks', '1');
    }
    if (canImport) {
      var restoreInput = d.createElement('input');
      restoreInput.type = 'file';
      restoreInput.accept = '.zip,.json,application/zip,application/json';
      restoreInput.multiple = true;
      restoreInput.hidden = true;
      restoreInput.setAttribute('aria-label', 'Restore Station Backpacks (.zip or .json)');
      restoreInput.setAttribute('data-kiosk-restore-input', '1');
      var restoreBtn = button('Restore Station Backpacks (.zip / .json)', function () {
        if (!busy) restoreInput.click();
      });
      restoreBtn.setAttribute('data-kiosk-restore-backpacks', '1');
      restoreInput.addEventListener('change', async function () {
        var fileList = restoreInput.files ? Array.prototype.slice.call(restoreInput.files, 0, 40) : [];
        restoreInput.value = '';
        if (!fileList.length || busy) return;
        busy = true;
        var restoredCodes = [];
        var seenRestored = Object.create(null);
        var skippedCorrupt = 0;
        function ingestText(rawText) {
          var parsed = safeJsonParse(rawText);
          if (parsed && parsed.kind === 'alloflow-kiosk-station-backpacks' && Array.isArray(parsed.backpacks)) {
            parsed.backpacks.slice(0, 40).forEach(function (entry) {
              if (entry && typeof entry === 'object') ingestText(JSON.stringify(entry));
            });
            return;
          }
          var prof = extractRestoredProfile(opts.engine, rawText);
          if (!prof || !prof.learnerCode) return;
          var key = String(prof.learnerCode).trim().toLowerCase();
          if (!key) return;
          opts.profiles[key] = prof;
          if (!seenRestored[key]) {
            seenRestored[key] = true;
            restoredCodes.push(prof.learnerCode);
          }
        }
        try {
          for (var fi = 0; fi < fileList.length; fi++) {
            var file = fileList[fi];
            if (!file || (typeof file.size === 'number' && file.size > 16 * 1024 * 1024)) continue;
            var isZip = /\.zip$/i.test(String(file.name || '')) || /^application\/(?:x-zip-compressed|zip)$/i.test(String(file.type || ''));
            if (isZip) {
              var buf = typeof file.arrayBuffer === 'function' ? await file.arrayBuffer() : null;
              if (!buf) continue;
              var bytes = new Uint8Array(buf);
              var entries = [];
              if (root && root.AlloPacketZip && typeof root.AlloPacketZip.readZip === 'function') {
                entries = root.AlloPacketZip.readZip(bytes) || [];
              }
              if (entries.length) {
                entries.slice(0, 60).forEach(function (ent) {
                  if (!ent || !/\.json$/i.test(String(ent.name || '')) || !ent.bytes) return;
                  if (ent.crcOk === false) {
                    skippedCorrupt += 1;
                    return;
                  }
                  ingestText(utf8Decode(ent.bytes));
                });
              } else if (root && root.AlloPacketResults && typeof root.AlloPacketResults.unpackZip === 'function') {
                var unpacked = await root.AlloPacketResults.unpackZip(bytes, { maxFiles: 60 });
                if (unpacked && Array.isArray(unpacked.entries)) {
                  unpacked.entries.forEach(function (ent) {
                    if (ent && /\.json$/i.test(String(ent.name || '')) && typeof ent.text === 'string') {
                      ingestText(ent.text);
                    }
                  });
                }
              }
            } else {
              if (typeof file.size === 'number' && file.size > 2 * 1024 * 1024) continue;
              var txt = typeof file.text === 'function' ? await file.text() : '';
              if (txt) ingestText(txt);
            }
          }
          if (restoredCodes.length) {
            if (typeof opts.save === 'function') opts.save();
            var rosterKeys = Object.create(null);
            var hasRosterList = false;
            if (Array.isArray(opts.roster) && opts.roster.length) {
              hasRosterList = true;
              opts.roster.forEach(function (entry) {
                var rc = String((entry && typeof entry === 'object' ? entry.code : entry) || '').trim().toLowerCase();
                if (rc) rosterKeys[rc] = true;
              });
            } else {
              var existingTiles = host.querySelectorAll('[data-kiosk-code]');
              if (existingTiles && existingTiles.length) {
                hasRosterList = true;
                Array.prototype.forEach.call(existingTiles, function (tile) {
                  var rc = String(tile.getAttribute('data-kiosk-code') || '').trim().toLowerCase();
                  if (rc) rosterKeys[rc] = true;
                });
              }
            }
            var unmatchedCodes = hasRosterList
              ? restoredCodes.filter(function (c) { return !rosterKeys[String(c || '').trim().toLowerCase()]; })
              : [];
            // Refresh step badges on any visible Kiosk animal cards in host.
            Array.prototype.forEach.call(host.querySelectorAll('[data-kiosk-code]'), function (tile) {
              var codeAttr = String(tile.getAttribute('data-kiosk-code') || '').trim().toLowerCase();
              var p = codeAttr && opts.profiles[codeAttr];
              if (!p) return;
              var stepBadge = tile.querySelector('.pw-kiosk-sub, .pw-kiosk-step');
              if (stepBadge && Number.isFinite(Number(p.currentStep))) {
                stepBadge.textContent = 'Step ' + p.currentStep + ' · Restored';
              }
            });
            var preview = restoredCodes.slice(0, 6).join(', ') + (restoredCodes.length > 6 ? ', …' : '');
            var summaryText = 'Restored ' + restoredCodes.length + ' student ' + (restoredCodes.length === 1 ? 'backpack' : 'backpacks') + ' (' + preview + '). Students can tap their card to pick up where they left off.';
            if (unmatchedCodes.length) {
              var uPreview = unmatchedCodes.slice(0, 4).join(', ') + (unmatchedCodes.length > 4 ? ', …' : '');
              summaryText += ' Warning: ' + unmatchedCodes.length + (unmatchedCodes.length === 1 ? ' restored backpack is' : ' restored backpacks are') + ' not on this station roster (' + uPreview + ').';
            }
            if (skippedCorrupt > 0) {
              summaryText += ' Warning: skipped ' + skippedCorrupt + ' corrupted ZIP ' + (skippedCorrupt === 1 ? 'entry' : 'entries') + ' (CRC check failed).';
            }
            status.textContent = summaryText;
            if (typeof opts.onRestore === 'function') {
              try { opts.onRestore(restoredCodes.slice(), summaryText); } catch (_) {}
            }
          } else if (skippedCorrupt > 0) {
            status.textContent = 'Skipped ' + skippedCorrupt + ' corrupted ZIP ' + (skippedCorrupt === 1 ? 'entry' : 'entries') + ' (CRC check failed). No valid ' + String(opts.domain || 'pathway') + ' student backpacks were found in that file.';
          } else {
            status.textContent = 'No matching ' + String(opts.domain || 'pathway') + ' student backpacks were found in that file.';
          }
        } catch (err) {
          status.textContent = (err && err.message) || 'Could not restore station backpacks from that file.';
        } finally {
          busy = false;
        }
      });
      fold.appendChild(restoreInput);
    }
    if (profiles.length) {
      var reset = button('Reset station', function () {
        if (busy) return;
        if (currentProfiles().some(function (p) { var b = opts.deliveries && opts.deliveries.get(p); return b && b.sending; })) {
          status.textContent = 'Wait for the current turn-in to finish before resetting.';
          return;
        }
        if (confirm.hidden) {
          confirm.hidden = false;
          cancel.hidden = false;
          reset.hidden = true;
          var unreturnedCount = currentProfiles().filter(function (p) {
            if (!p) return false;
            var seq = Number(p.returnSequence || 0);
            if (seq > 0) {
              var win = p.resultWindow;
              return !(win && win.closed && Number(win.through || 0) >= seq);
            }
            return isPracticedProfile(p) && !(p.resultWindow && p.resultWindow.closed);
          }).length;
          status.textContent = unreturnedCount > 0
            ? (unreturnedCount + ' ' + (unreturnedCount === 1 ? 'student has' : 'students have') + ' unreturned work in this tab. Reset removes this group’s progress from the tab. Save any work you want to keep first.')
            : 'No students have unreturned work in this tab. Reset removes this group’s progress from the tab. Save any work you want to keep first.';
          cancel.focus();
        }
      });
      reset.setAttribute('data-kiosk-clear-session', '1');
      var confirm = button('Clear this group', function () { if (!busy) opts.clear(); });
      var cancel = button('Keep working', function () {
        confirm.hidden = cancel.hidden = true;
        reset.hidden = false;
        status.textContent = '';
        reset.focus();
      });
      confirm.hidden = cancel.hidden = true;
    }
    fold.appendChild(actions);
    fold.appendChild(status);
    host.appendChild(fold);
  }

  // Reserve the new tab during the button click. The original station or room
  // remains open even if the browser blocks popups or IndexedDB is unavailable.
  async function openInTarget(name, contents, targetPage) {
    var handoff = root && root.AlloPacketHandoff;
    if (!handoff || !handoff.put) throw new Error('Results handoff is unavailable.');
    var dest = /^packets-[a-z0-9-]+\.html$/i.test(String(targetPage || '')) ? String(targetPage) : 'packets-results.html';
    var tab = root.open('about:blank', '_blank');
    if (!tab) throw new Error('The new tab could not open.');
    try {
      tab.opener = null;
      var bytes = typeof contents === 'string' ? utf8Encode(contents).buffer : await contents.arrayBuffer();
      await handoff.put({ name: name, bytes: bytes });
      tab.location.replace(new URL(dest + (handoff.RESULTS_HASH || '#import-results'), root.location.href).href);
    } catch (err) {
      try { tab.close(); } catch (_) {}
      throw err;
    }
  }

  async function openResultsTab(name, contents) {
    return openInTarget(name, contents, 'packets-results.html');
  }

  // The caller keeps one delivery per learner and connection. A lost receipt
  // must retry the original bytes and ID, even if the child kept practicing.
  async function sendPathwayReturn(delivery, result, name) {
    var cfg = delivery.config;
    if (!cfg || !result || !result.items || !result.items.length) throw new Error('Answer a question before turning in.');
    if (!delivery.pending) delivery.pending = JSON.parse(JSON.stringify(result));
    var snapshot = delivery.pending;
    if (!delivery.submissionId) {
      delivery.submissionId = cfg.mode === 'lite' ? generateSubmissionId() : generateFullSubmissionId();
    }
    if (root && root.navigator && root.navigator.onLine === false) throw new Error('Offline right now.');
    var receipt = cfg.mode === 'lite'
      ? await api.sendStudentResult({
        endpoint: cfg.endpoint, code: cfg.code, roomKey: cfg.roomKey, submissionId: delivery.submissionId,
        file: { name: name, type: 'application/json', text: JSON.stringify(snapshot) }
      })
      : await api.sendFullClassMailbox({
        endpoint: cfg.endpoint, packId: cfg.packId, secret: cfg.secret, expiresAt: cfg.expiresAt,
        sid: delivery.submissionId, resultObj: snapshot, studentName: snapshot.learnerCode || snapshot.learner
      });
    if (!receipt || !receipt.ok || (cfg.mode === 'full' && !receipt.filename)) {
      throw new Error('The mailbox did not confirm this return.');
    }
    delivery.pending = null;
    delivery.submissionId = '';
    delivery.sentThrough = snapshot.returnSequence;
    return receipt;
  }

  var api = {
    HASH_PREFIX: HASH_PREFIX,
    validateEndpoint: validateEndpoint,
    generateRoomKey: generateRoomKey,
    generateRoomCode: generateRoomCode,
    generateSubmissionId: generateSubmissionId,
    deriveJoinProof: deriveJoinProof,
    encryptBox: encryptBox,
    decryptBox: decryptBox,
    buildStudentTurnInUrl: buildStudentTurnInUrl,
    buildPerStudentTurnInLinks: buildPerStudentTurnInLinks,
    buildClassKioskTurnInUrl: buildClassKioskTurnInUrl,
    buildOfflineClassKioskUrl: buildOfflineClassKioskUrl,
    buildOfflinePerStudentLinks: buildOfflinePerStudentLinks,
    normalizePathwayStep: normalizePathwayStep,
    getActiveTeacherSession: getActiveTeacherSession,
    parseStudentTurnInHash: parseStudentTurnInHash,
    parseFullMailboxHash: parseFullMailboxHash,
    sendFullClassMailbox: sendFullClassMailbox,
    sendPathwayReturn: sendPathwayReturn,
    openInTarget: openInTarget,
    openResultsTab: openResultsTab,
    mountStationExports: mountStationExports,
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
