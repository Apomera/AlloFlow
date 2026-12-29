// Standalone, opt-in security core for future district-hosted Google Classroom packet turn-in.
// Zero external dependencies. Zero network calls. Does NOT activate Google sign-in, OAuth clients,
// or background submission queues in any public AlloFlow page.
//
// Closes all 5 shared-device security blockers documented in docs/packets-classroom-turn-in-review.md:
//   1. Per-submission isolation & account scoping (keyed by (accountKey, submissionId), forbidTokenFields)
//   2. Exact district origin + exact result path + sealed AFQR1 envelope validation (lesson/recipient binding)
//   3. Hard per-account unsent queue cap (default 50) — stops before eviction with file/QR recovery options
//   4. Explicit Classroom courseWorkId + courseId + origin + path + packetId binding (fail closed on ambiguity)
//   5. Scoped Service Worker player cache pruning (strict owned prefix only; never touches sibling app caches)
//   + User-initiated retry state machine ('saved-offline' | 'needs-user-signin' | 'submitting' | 'turned-in')
//     with pre-retry submission read/dedupe and confirmation-only 'turned-in' status.
(function (root) {
  'use strict';

  var DEFAULT_MAX_UNSENT_PER_ACCOUNT = 50;
  var MAX_CONFIGURABLE_QUEUE_CAP = 500;
  var DEFAULT_MAX_URL_LENGTH = 4096;
  var DEFAULT_MAX_SEALED_CODE_LENGTH = 8192;
  var MAX_SEALED_CODE_LENGTH_CAP = 65536;
  var MAX_COURSEWORK_URL_LENGTH = 32768;
  var MAX_PRACTICE_PARAM_LENGTH = 8192;
  var DEFAULT_CLOCK_SKEW_MS = 5 * 60 * 1000;
  var DEFAULT_MAX_STREAM_BYTES = 8 * 1024 * 1024;
  var DEFAULT_PLAYER_CACHE_PREFIX = 'alloflow-packets-player-';
  var DEFAULT_ALLOWED_FRAGMENT_PARAMS = ['result', 'sealed', 'r'];
  var RECOVERY_OPTIONS = Object.freeze(['download-file', 'show-qr']);
  var MAILBOX_DOMAIN_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;
  var APPS_SCRIPT_MAILBOX_RE = /^https:\/\/script\.google\.com\/(?:a\/macros\/([A-Za-z0-9.-]+)\/|macros\/)s\/[A-Za-z0-9_-]+\/exec$/;

  var FORBIDDEN_PLAINTEXT_RESULT_KEYS = Object.create(null);
  [
    'learner',
    'learnername',
    'studentname',
    'studentemail',
    'email',
    'responses',
    'answers',
    'items',
    'score',
    'summary',
    'plaintext',
    'plaintextresult',
    'rawresult',
    'resultjson',
    'unsealed',
    'unsealedresult',
    'rubric',
    'grade',
    'grades',
  ].forEach(function (k) { FORBIDDEN_PLAINTEXT_RESULT_KEYS[k] = true; });

  // RFC 7748 X25519 low-order u-coordinates (with bit 255 cleared) that yield an all-zero shared secret.
  var LOW_ORDER_X25519_HEX = Object.create(null);
  [
    '0000000000000000000000000000000000000000000000000000000000000000',
    '0100000000000000000000000000000000000000000000000000000000000000',
    'e0eb7a7c3b41b8ae1656e3faf19fc46ada098deb9c32b1fd866205165f49b800',
    '5f9c95bca3508c24b1d0b1559c83ef5b04445cc4581c8e86d8224eddd09f1157',
    'ecffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7f',
    'edffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7f',
    'eeffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff7f',
  ].forEach(function (h) { LOW_ORDER_X25519_HEX[h] = true; });

  var TURN_IN_STATES = Object.freeze({
    SAVED_OFFLINE: 'saved-offline',
    NEEDS_USER_SIGNIN: 'needs-user-signin',
    SUBMITTING: 'submitting',
    TURNED_IN: 'turned-in',
  });

  var VALID_STATES = Object.create(null);
  VALID_STATES[TURN_IN_STATES.SAVED_OFFLINE] = true;
  VALID_STATES[TURN_IN_STATES.NEEDS_USER_SIGNIN] = true;
  VALID_STATES[TURN_IN_STATES.SUBMITTING] = true;
  VALID_STATES[TURN_IN_STATES.TURNED_IN] = true;

  var DANGEROUS_KEYS = Object.create(null);
  DANGEROUS_KEYS['__proto__'] = true;
  DANGEROUS_KEYS['constructor'] = true;
  DANGEROUS_KEYS['prototype'] = true;

  var FORBIDDEN_TOKEN_KEYS = Object.create(null);
  [
    'accesstoken',
    'refreshtoken',
    'idtoken',
    'oauthtoken',
    'bearertoken',
    'authtoken',
    'sessiontoken',
    'token',
    'authorization',
    'cookie',
    'setcookie',
    'secretkey',
    'privatekey',
    'clientsecret',
    'credential',
    'credentials',
    'password',
    'passphrase',
  ].forEach(function (k) { FORBIDDEN_TOKEN_KEYS[k] = true; });

  var FORBIDDEN_URL_PARAM_KEYS = Object.create(null);
  [
    'access_token',
    'accesstoken',
    'id_token',
    'idtoken',
    'refresh_token',
    'refreshtoken',
    'oauth_token',
    'token',
    'auth',
    'authorization',
    'secret_key',
    'secretkey',
  ].forEach(function (k) { FORBIDDEN_URL_PARAM_KEYS[k] = true; });

  var ALLOWED_PRACTICE_LESSON_KEYS = Object.create(null);
  [
    'schema',
    'lessonId',
    'revision',
    'title',
    'mode',
    'classCode',
    'blocks',
    'helpPlan',
    'homeLanguages',
    'defaultTools',
    'classCredits',
    'audio',
    'images',
    'classReading',
    'phase',
    'notes',
    'directionsLanguage',
  ].forEach(function (k) { ALLOWED_PRACTICE_LESSON_KEYS[k] = true; });

  var FORBIDDEN_LESSON_KEYS = Object.create(null);
  [
    'students',
    'roster',
    'studentRecords',
    'profile',
    'profiles',
    'admin',
    'staff',
    'staffOnly',
    'staffSettings',
    'html',
    'stationMode',
    'submit',
    'qr',
    'secretKey',
    'accessToken',
    'oauth',
    'tokens',
  ].forEach(function (k) { FORBIDDEN_LESSON_KEYS[k] = true; });

  var PK_PREFIX = 'AFPK1.';
  var PK2_PREFIX = 'AFPK2.';
  var QR_PREFIX = 'AFQR1:';
  var B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  var B64U = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  var SHA_K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];

  var fallbackSeq = 0;

  function hasOwn(obj, key) {
    return Object.prototype.hasOwnProperty.call(obj, key);
  }

  function isPlainObject(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
    var proto = Object.getPrototypeOf(value);
    return proto === null || Object.getPrototypeOf(proto) === null;
  }

  // Wave 35 prototype-pollution-safe JSON reviver.
  function safeJsonReviver(key, value) {
    return DANGEROUS_KEYS[key] ? undefined : value;
  }

  function safeJsonParse(text) {
    if (typeof text !== 'string') return null;
    try {
      return JSON.parse(text, safeJsonReviver);
    } catch (_) {
      return null;
    }
  }

  function normalizeKeyToken(key) {
    return String(key || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  }

  function looksLikeSecretTokenValue(str) {
    if (typeof str !== 'string' || !str) return false;
    if (/\bya29\.[A-Za-z0-9._-]{10,}/.test(str)) return true;
    if (/\b1\/\/0[A-Za-z0-9_-]{10,}/.test(str)) return true;
    if (/^\s*Bearer\s+[A-Za-z0-9._~+/-]{8,}=*\s*$/i.test(str)) return true;
    if (/^\s*Basic\s+[A-Za-z0-9+/]{8,}={0,2}\s*$/i.test(str)) return true;
    if (/\bAFSK[12]\.[A-Za-z0-9_-]{10,}/.test(str)) return true;
    if (/\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/.test(str)) return true;
    if (/[?&#](?:access_token|id_token|refresh_token|oauth_token|secret_key)=/i.test(str)) return true;
    return false;
  }

  function findDangerousKeys(value, basePath, seen, hits, depth, maxDepth) {
    var d = depth || 0;
    var limit = maxDepth || 32;
    if (d > limit) {
      hits.push((basePath || '$') + '.__max_depth_exceeded__');
      return hits;
    }
    if (!value || typeof value !== 'object') return hits;
    if (seen.has(value)) return hits;
    seen.add(value);
    if (Array.isArray(value)) {
      for (var i = 0; i < value.length; i++) {
        findDangerousKeys(value[i], basePath + '[' + i + ']', seen, hits, d + 1, limit);
      }
      return hits;
    }
    var keys = Object.getOwnPropertyNames(value);
    for (var k = 0; k < keys.length; k++) {
      var key = keys[k];
      var nextPath = basePath ? basePath + '.' + key : key;
      if (DANGEROUS_KEYS[key]) {
        hits.push(nextPath);
        continue;
      }
      findDangerousKeys(value[key], nextPath, seen, hits, d + 1, limit);
    }
    return hits;
  }

  function forbidPlaintextResultFields(value) {
    if (!isPlainObject(value)) return { ok: true, fields: [] };
    var hits = [];
    var keys = Object.getOwnPropertyNames(value);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (FORBIDDEN_PLAINTEXT_RESULT_KEYS[normalizeKeyToken(k)]) {
        hits.push(k);
      }
    }
    if (hits.length) {
      return {
        ok: false,
        code: 'PLAINTEXT_PERSISTENCE_BLOCKED',
        fields: hits,
        message: 'Refused to persist unsealed or plaintext student result fields on a shared device.',
      };
    }
    return { ok: true, fields: [] };
  }

  function parseTimestampMs(val) {
    if (typeof val === 'number') {
      return Number.isFinite(val) ? val : null;
    }
    if (typeof val !== 'string' || !val.trim()) return null;
    var trimmed = val.trim();
    if (!/^\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/.test(trimmed)) {
      return null;
    }
    var ms = Date.parse(trimmed);
    return Number.isFinite(ms) ? ms : null;
  }

  function isQuotaExceededError(err) {
    if (!err || typeof err !== 'object') return false;
    return err.name === 'QuotaExceededError'
      || err.name === 'NS_ERROR_DOM_QUOTA_REACHED'
      || err.code === 22
      || err.code === 1014
      || err.code === 'STORAGE_QUOTA_EXCEEDED'
      || err.code === 'QUOTA_EXCEEDED';
  }

  // Explicitly inspects values for OAuth access/refresh/ID tokens, Bearer headers, JWTs,
  // teacher secret keys (AFSK1.), or token-named fields before any persistence or queue write.
  function forbidTokenFields(value, opts) {
    var violations = [];
    var seen = new Set();
    var maxDepth = (opts && Number.isInteger(opts.maxDepth) && opts.maxDepth > 0) ? opts.maxDepth : 16;

    function walk(node, path, depth) {
      if (depth > maxDepth) {
        violations.push({ path: path || '$', reason: 'max_depth_exceeded' });
        return;
      }
      if (typeof node === 'string') {
        if (looksLikeSecretTokenValue(node)) {
          violations.push({ path: path || '$', reason: 'token_like_value' });
        }
        return;
      }
      if (!node || typeof node !== 'object') return;
      if (seen.has(node)) return;
      seen.add(node);

      if (Array.isArray(node)) {
        for (var i = 0; i < node.length; i++) {
          walk(node[i], (path || '$') + '[' + i + ']', depth + 1);
        }
        return;
      }

      var keys = Object.getOwnPropertyNames(node);
      for (var j = 0; j < keys.length; j++) {
        var key = keys[j];
        var nextPath = path ? path + '.' + key : key;
        if (DANGEROUS_KEYS[key]) {
          violations.push({ path: nextPath, reason: 'prototype_pollution_key' });
          continue;
        }
        var norm = normalizeKeyToken(key);
        if (FORBIDDEN_TOKEN_KEYS[norm]) {
          violations.push({ path: nextPath, reason: 'forbidden_token_field' });
          continue;
        }
        walk(node[key], nextPath, depth + 1);
      }
    }

    walk(value, '', 0);
    if (violations.length) {
      return {
        ok: false,
        code: 'FORBIDDEN_TOKEN_FIELD',
        violations: violations,
        fields: violations.map(function (v) { return v.path; }),
        message: 'Refused to persist OAuth tokens, credentials, or unsafe object keys.',
      };
    }
    return { ok: true, violations: [], fields: [] };
  }

  // Deep-clones a plain structure while stripping dangerous prototype keys and token fields/values.
  function stripTokenFields(value, opts) {
    var maxDepth = (opts && Number.isInteger(opts.maxDepth) && opts.maxDepth > 0) ? opts.maxDepth : 16;
    var stripped = [];

    function clone(node, path, depth) {
      if (depth > maxDepth) return undefined;
      if (typeof node === 'string') {
        if (looksLikeSecretTokenValue(node)) {
          stripped.push(path || '$');
          return undefined;
        }
        return node;
      }
      if (node === null || typeof node !== 'object') return node;
      if (Array.isArray(node)) {
        var arr = [];
        for (var i = 0; i < node.length; i++) {
          var v = clone(node[i], (path || '$') + '[' + i + ']', depth + 1);
          if (v !== undefined) arr.push(v);
        }
        return arr;
      }
      var out = Object.create(null);
      var keys = Object.getOwnPropertyNames(node);
      for (var j = 0; j < keys.length; j++) {
        var key = keys[j];
        var nextPath = path ? path + '.' + key : key;
        if (DANGEROUS_KEYS[key] || FORBIDDEN_TOKEN_KEYS[normalizeKeyToken(key)]) {
          stripped.push(nextPath);
          continue;
        }
        var child = clone(node[key], nextPath, depth + 1);
        if (child !== undefined) out[key] = child;
      }
      return out;
    }

    var clean = clone(value, '', 0);
    return { value: clean, stripped: stripped };
  }

  function isSafeIdentifier(val, maxLen) {
    if (typeof val !== 'string') return false;
    var limit = maxLen || 160;
    if (!val.length || val.length > limit) return false;
    if (val !== val.trim()) return false;
    if (DANGEROUS_KEYS[val]) return false;
    if (/[\x00-\x1f\x7f\s]/.test(val)) return false;
    if (looksLikeSecretTokenValue(val)) return false;
    return true;
  }

  function encodeCompoundKey(accountKey, submissionId) {
    return accountKey.length + ':' + accountKey + ':' + submissionId;
  }

  function generateSubmissionId() {
    var c = (root && root.crypto) || (typeof crypto !== 'undefined' ? crypto : null);
    if (c && typeof c.randomUUID === 'function') {
      return 'SUB-' + c.randomUUID();
    }
    if (c && typeof c.getRandomValues === 'function') {
      var bytes = new Uint8Array(16);
      c.getRandomValues(bytes);
      return 'SUB-' + toHex(bytes);
    }
    fallbackSeq += 1;
    return 'SUB-' + Date.now().toString(36) + '-' + fallbackSeq.toString(36);
  }

  // ---- Pure-JS crypto / encoding helpers matching packets_qr_crypto.js ----

  function utf8Encode(str) {
    var s = String(str == null ? '' : str);
    if (typeof TextEncoder === 'function') return new TextEncoder().encode(s);
    var out = [];
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
      else if (c >= 0xd800 && c <= 0xdbff && i + 1 < s.length) {
        var c2 = s.charCodeAt(++i);
        var cp = 0x10000 + (((c & 0x3ff) << 10) | (c2 & 0x3ff));
        out.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 63), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63));
      } else out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    }
    return new Uint8Array(out);
  }

  function concatBytes(list) {
    var total = 0, i;
    for (i = 0; i < list.length; i++) total += list[i].length;
    var out = new Uint8Array(total), pos = 0;
    for (i = 0; i < list.length; i++) { out.set(list[i], pos); pos += list[i].length; }
    return out;
  }

  function toHex(bytes) {
    var out = '';
    for (var i = 0; i < bytes.length; i++) out += (bytes[i] < 16 ? '0' : '') + bytes[i].toString(16);
    return out;
  }

  function isAllZero(bytes) {
    var acc = 0;
    for (var i = 0; i < bytes.length; i++) acc |= bytes[i];
    return acc === 0;
  }

  function isLowOrderX25519Point(bytes) {
    if (!bytes || bytes.length !== 32) return true;
    if (isAllZero(bytes)) return true;
    var masked = new Uint8Array(32);
    masked.set(bytes);
    masked[31] &= 0x7f;
    return !!LOW_ORDER_X25519_HEX[toHex(masked)];
  }

  function fromBase64Url(str) {
    var clean = String(str || '').replace(/\s+/g, '');
    if (!clean || clean.length % 4 === 1 || /[^A-Za-z0-9_-]/.test(clean)) return null;
    var out = new Uint8Array(Math.floor(clean.length * 3 / 4));
    var bits = 0, held = 0, pos = 0;
    for (var i = 0; i < clean.length; i++) {
      var idx = B64U.indexOf(clean.charAt(i));
      if (idx < 0) return null;
      held = (held << 6) | idx;
      bits += 6;
      if (bits >= 8) { bits -= 8; out[pos++] = (held >> bits) & 255; }
    }
    if (bits > 0 && (held & ((1 << bits) - 1)) !== 0) return null;
    return out;
  }

  function fromBase32(str) {
    var clean = String(str || '').toUpperCase().replace(/[\s=-]+/g, '');
    if (!clean || /[^A-Z2-7]/.test(clean)) return null;
    var rem = clean.length % 8;
    if (rem === 1 || rem === 3 || rem === 6) return null;
    var out = new Uint8Array(Math.floor(clean.length * 5 / 8));
    var bits = 0, held = 0, pos = 0;
    for (var i = 0; i < clean.length; i++) {
      var idx = B32.indexOf(clean.charAt(i));
      if (idx < 0) return null;
      held = (held << 5) | idx;
      bits += 5;
      if (bits >= 8) { bits -= 8; out[pos++] = (held >> bits) & 255; }
    }
    if (bits > 0 && (held & ((1 << bits) - 1)) !== 0) return null;
    return out;
  }

  function sha256(bytes) {
    var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    var w = new Int32Array(64), n = bytes.length, i;
    var block = function (view, at) {
      for (i = 0; i < 16; i++) w[i] = view.getInt32(at + i * 4, false);
      for (i = 16; i < 64; i++) {
        var x = w[i - 15], y = w[i - 2];
        w[i] = (w[i - 16] + ((x >>> 7 | x << 25) ^ (x >>> 18 | x << 14) ^ (x >>> 3)) + w[i - 7] + ((y >>> 17 | y << 15) ^ (y >>> 19 | y << 13) ^ (y >>> 10))) | 0;
      }
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (i = 0; i < 64; i++) {
        var t1 = (h + ((e >>> 6 | e << 26) ^ (e >>> 11 | e << 21) ^ (e >>> 25 | e << 7)) + ((e & f) ^ (~e & g)) + SHA_K[i] + w[i]) | 0;
        var t2 = (((a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    };
    var whole = n - (n % 64), at;
    var view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    for (at = 0; at < whole; at += 64) block(view, at);
    var rest = n - whole;
    var tail = new Uint8Array(rest + 9 > 64 ? 128 : 64);
    tail.set(bytes.subarray(whole));
    tail[rest] = 0x80;
    var tv = new DataView(tail.buffer);
    tv.setUint32(tail.length - 8, Math.floor(n / 536870912), false);
    tv.setUint32(tail.length - 4, (n << 3) >>> 0, false);
    for (at = 0; at < tail.length; at += 64) block(tv, at);
    var out = new Uint8Array(32), ov = new DataView(out.buffer);
    for (i = 0; i < 8; i++) ov.setInt32(i * 4, H[i], false);
    return out;
  }

  function fingerprintOfPublicKeyBytes(pubBytes) {
    return toHex(sha256(concatBytes([utf8Encode('AFPK1|'), pubBytes]))).slice(0, 8);
  }

  function parseTeacherPublicKey(raw) {
    if (typeof raw !== 'string') return null;
    var clean = raw.trim();
    if (!clean || clean.length > 128) return null;
    if (clean.indexOf(PK2_PREFIX) === 0) {
      var parts = clean.slice(PK2_PREFIX.length).split('.');
      if (parts.length !== 2) return null;
      var kdf = fromBase64Url(parts[0]);
      var pub2 = fromBase64Url(parts[1]);
      if (!kdf || kdf.length !== 17 || kdf[0] !== 1 || !pub2 || pub2.length !== 32 || isLowOrderX25519Point(pub2)) return null;
      return { publicKey: clean, bytes: pub2, fingerprint: fingerprintOfPublicKeyBytes(pub2), kdfHex: toHex(kdf), password: true, version: 2 };
    }
    if (clean.indexOf(PK_PREFIX) === 0) {
      var pub1 = fromBase64Url(clean.slice(PK_PREFIX.length));
      if (!pub1 || pub1.length !== 32 || isLowOrderX25519Point(pub1)) return null;
      return { publicKey: clean, bytes: pub1, fingerprint: fingerprintOfPublicKeyBytes(pub1), kdfHex: null, password: false, version: 1 };
    }
    return null;
  }

  // ---- Origin & Path Normalization (fail-closed) ----

  function getAllowedMailboxDomain(overrideDomain) {
    if (overrideDomain != null) {
      var ov = String(overrideDomain).trim().toLowerCase();
      return MAILBOX_DOMAIN_RE.test(ov) ? ov : '';
    }
    var doc = root && root.document;
    if (!doc || typeof doc.querySelector !== 'function') return '';
    var meta = doc.querySelector('meta[name="alloflow-mailbox-domain"]');
    var val = meta ? String(meta.getAttribute('content') || '').trim().toLowerCase() : '';
    return MAILBOX_DOMAIN_RE.test(val) ? val : '';
  }

  function validateMailboxEndpoint(url, opts) {
    var u = String(url || '').trim();
    if (!u || u.length > 1024 || /[\x00-\x1f\x7f\s\\]/.test(u)) {
      return { ok: false, code: 'INVALID_MAILBOX_ENDPOINT', message: 'Enter a valid https://script.google.com/.../exec Class Mailbox address.' };
    }
    var m = APPS_SCRIPT_MAILBOX_RE.exec(u);
    if (!m) {
      return { ok: false, code: 'INVALID_MAILBOX_ENDPOINT', message: 'Only https://script.google.com/.../exec Class Mailbox addresses are allowed.' };
    }
    try {
      if (new URL(u).href !== u) {
        return { ok: false, code: 'INVALID_MAILBOX_ENDPOINT', message: 'Use a clean https://script.google.com/.../exec address without query parameters or fragments.' };
      }
    } catch (_) {
      return { ok: false, code: 'INVALID_MAILBOX_ENDPOINT', message: 'Use a valid https://script.google.com/.../exec address.' };
    }
    var lock = getAllowedMailboxDomain(opts && opts.allowedMailboxDomain);
    var domain = m[1] ? String(m[1]).toLowerCase() : '';
    if (lock && domain !== lock) {
      return {
        ok: false,
        code: 'MAILBOX_DOMAIN_MISMATCH',
        expectedDomain: lock,
        actualDomain: domain,
        message: 'This site only allows Class Mailbox addresses under ' + lock + ' (/a/macros/' + lock + '/s/.../exec).',
      };
    }
    return { ok: true, url: u, domain: domain };
  }

  function checkScriptGoogleDomainLock(parsedUrl, overrideDomain) {
    if (!parsedUrl || String(parsedUrl.hostname || '').toLowerCase() !== 'script.google.com') {
      return { ok: true };
    }
    var lock = getAllowedMailboxDomain(overrideDomain);
    if (!lock) return { ok: true };
    var pathMatch = /^\/a\/macros\/([A-Za-z0-9.-]+)\/s\/[A-Za-z0-9_-]+\/exec$/i.exec(String(parsedUrl.pathname || ''));
    var actual = pathMatch && pathMatch[1] ? String(pathMatch[1]).toLowerCase() : '';
    if (actual !== lock) {
      return {
        ok: false,
        code: 'MAILBOX_DOMAIN_MISMATCH',
        expectedDomain: lock,
        actualDomain: actual,
        message: 'Google Apps Script links on this site must use the school domain ' + lock + ' (/a/macros/' + lock + '/s/.../exec).',
      };
    }
    return { ok: true, domain: actual };
  }

  function normalizeDistrictOrigin(rawOrigin, opts) {
    if (typeof rawOrigin !== 'string' || !rawOrigin.trim() || rawOrigin !== rawOrigin.trim()) {
      return { ok: false, code: 'INVALID_DISTRICT_ORIGIN', message: 'District origin must be a canonical HTTPS origin.' };
    }
    if (/[\x00-\x1f\x7f\s\\]/.test(rawOrigin)) {
      return { ok: false, code: 'INVALID_DISTRICT_ORIGIN', message: 'District origin contains invalid characters.' };
    }
    var parsed;
    try {
      parsed = new URL(rawOrigin);
    } catch (_) {
      return { ok: false, code: 'INVALID_DISTRICT_ORIGIN', message: 'District origin could not be parsed as a URL.' };
    }
    if (parsed.username || parsed.password || parsed.search || parsed.hash || parsed.pathname !== '/') {
      return { ok: false, code: 'INVALID_DISTRICT_ORIGIN', message: 'District origin must contain only scheme, host, and optional port.' };
    }
    var allowLoopbackHttp = !!(opts && opts.allowLoopbackHttp === true);
    var isLoopback = parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1' || parsed.hostname === '[::1]';
    if (parsed.protocol !== 'https:' && !(allowLoopbackHttp && parsed.protocol === 'http:' && isLoopback)) {
      return { ok: false, code: 'INSECURE_ORIGIN', message: 'District origin must use HTTPS.' };
    }
    if (parsed.origin === 'null') {
      return { ok: false, code: 'INVALID_DISTRICT_ORIGIN', message: 'Opaque null origins are not permitted.' };
    }
    var strippedRaw = rawOrigin.endsWith('/') ? rawOrigin.slice(0, -1) : rawOrigin;
    if (strippedRaw !== parsed.origin) {
      return { ok: false, code: 'INVALID_DISTRICT_ORIGIN', message: 'District origin must be canonical.' };
    }
    return { ok: true, origin: parsed.origin };
  }

  function normalizeExactPath(rawPath, codeOnError) {
    var errCode = codeOnError || 'INVALID_PATH';
    if (typeof rawPath !== 'string' || !rawPath.length || rawPath.charAt(0) !== '/') {
      return { ok: false, code: errCode, message: 'Configured path must start with "/".' };
    }
    if (/[\x00-\x1f\x7f\s?&#\\]/.test(rawPath)) {
      return { ok: false, code: errCode, message: 'Configured path contains disallowed characters.' };
    }
    if (rawPath.indexOf('//') >= 0 || /(?:^|\/)\.\.?(?:\/|$)/.test(rawPath) || /%2e|%2f|%5c/i.test(rawPath)) {
      return { ok: false, code: errCode, message: 'Configured path must be normalized without traversal segments.' };
    }
    return { ok: true, pathname: rawPath };
  }

  function extractRawPathname(urlString, parsed) {
    if (typeof urlString !== 'string' || urlString.indexOf(parsed.origin) !== 0) return null;
    var rest = urlString.slice(parsed.origin.length);
    var cut = rest.length;
    var q = rest.indexOf('?');
    var h = rest.indexOf('#');
    if (q >= 0 && q < cut) cut = q;
    if (h >= 0 && h < cut) cut = h;
    var rawPath = rest.slice(0, cut);
    return rawPath === '' ? '/' : rawPath;
  }

  function hasForbiddenUrlParams(paramString) {
    if (!paramString) return false;
    var cleaned = paramString.charAt(0) === '?' || paramString.charAt(0) === '#' ? paramString.slice(1) : paramString;
    if (!cleaned) return false;
    var parts = cleaned.split('&');
    for (var i = 0; i < parts.length; i++) {
      var seg = parts[i];
      if (!seg) continue;
      var eq = seg.indexOf('=');
      var k = eq >= 0 ? seg.slice(0, eq) : seg;
      var v = eq >= 0 ? seg.slice(eq + 1) : '';
      var decodedK;
      try { decodedK = decodeURIComponent(k); } catch (_) { decodedK = k; }
      var decodedV;
      try { decodedV = decodeURIComponent(v); } catch (_) { decodedV = v; }
      if (FORBIDDEN_URL_PARAM_KEYS[decodedK.toLowerCase()] || FORBIDDEN_TOKEN_KEYS[normalizeKeyToken(decodedK)]) {
        return true;
      }
      if (looksLikeSecretTokenValue(decodedV)) return true;
    }
    return false;
  }

  // ---- Blocker 2: Sealed Envelope & Result URL Validation ----

  function validateSealedEnvelope(sealedCode, opts) {
    var options = opts || {};
    var maxSealedLen = (Number.isInteger(options.maxSealedLength) && options.maxSealedLength >= 128 && options.maxSealedLength <= MAX_SEALED_CODE_LENGTH_CAP)
      ? options.maxSealedLength : DEFAULT_MAX_SEALED_CODE_LENGTH;
    if (typeof sealedCode !== 'string' || !sealedCode.trim()) {
      return { ok: false, code: 'INVALID_SEALED_PAYLOAD', reason: 'empty', message: 'Sealed result code is required.' };
    }
    if (sealedCode.length > maxSealedLen) {
      return {
        ok: false,
        code: 'SEALED_PAYLOAD_TOO_LARGE',
        reason: 'too_large',
        maxLength: maxSealedLen,
        message: 'Sealed payload exceeds the maximum permitted size.',
      };
    }
    if (looksLikeSecretTokenValue(sealedCode)) {
      return { ok: false, code: 'FORBIDDEN_TOKEN_FIELD', reason: 'token_like_value', message: 'Sealed payload must not contain OAuth tokens or secret keys.' };
    }
    // Enforce recipient policy: teacher key only by default; multi-recipient requires explicit district approval.
    if (Array.isArray(options.recipients) && options.recipients.length > 1 && options.districtMultiRecipientApproved !== true) {
      return {
        ok: false,
        code: 'MULTI_RECIPIENT_NOT_APPROVED',
        message: 'A second recipient requires an explicit district access decision.',
      };
    }

    var clean = sealedCode.trim().toUpperCase();
    if (/\s/.test(clean) || clean.indexOf(QR_PREFIX) !== 0) {
      return { ok: false, code: 'INVALID_SEALED_PAYLOAD', reason: 'format', message: 'Expected an AFQR1: sealed result envelope.' };
    }
    var body = clean.slice(QR_PREFIX.length);
    if (!body || /[^A-Z2-7]/.test(body)) {
      return { ok: false, code: 'INVALID_SEALED_PAYLOAD', reason: 'base32_chars', message: 'Sealed payload contains invalid Base32 characters.' };
    }
    var wire = fromBase32(body);
    if (!wire || !wire.length) {
      return { ok: false, code: 'INVALID_SEALED_PAYLOAD', reason: 'base32_decode', message: 'Sealed payload failed strict Base32 decoding.' };
    }

    var version = wire[0];
    if (version !== 1 && version !== 2) {
      return { ok: false, code: 'INVALID_SEALED_VERSION', reason: 'version', message: 'Unsupported sealed payload wire version.' };
    }
    var minLen = version === 2 ? (1 + 4 + 17 + 32 + 12 + 16 + 2) : (1 + 4 + 32 + 12 + 16 + 2);
    if (wire.length < minLen) {
      return { ok: false, code: 'DAMAGED_SEALED_PAYLOAD', reason: 'truncated', message: 'Sealed payload is shorter than the minimum authenticated wire envelope.' };
    }

    var fingerprint = toHex(wire.subarray(1, 5));
    var kdfHex = null;
    var at = 5;
    if (version === 2) {
      var kdf = wire.subarray(5, 22);
      if (kdf[0] !== 1) {
        return { ok: false, code: 'INVALID_SEALED_PAYLOAD', reason: 'unsupported_kdf', message: 'Unsupported KDF identifier in v2 sealed payload.' };
      }
      kdfHex = toHex(kdf);
      at = 22;
    }

    var ephPk = wire.subarray(at, at + 32);
    if (isLowOrderX25519Point(ephPk)) {
      return { ok: false, code: 'INVALID_SEALED_PAYLOAD', reason: 'low_order_ephemeral_key', message: 'Sealed payload carries a low-order ephemeral key.' };
    }
    var nonce = wire.subarray(at + 32, at + 44);
    if (isAllZero(nonce)) {
      return { ok: false, code: 'INVALID_SEALED_PAYLOAD', reason: 'zero_nonce', message: 'Sealed payload carries an all-zero AEAD nonce.' };
    }
    var ephemeralKeyHex = toHex(ephPk);
    var nonceHex = toHex(nonce);
    var envelopeHash = toHex(sha256(wire));

    // Optional cross-check with packets_qr_crypto.js if provided by caller.
    var qrCrypto = options.qrCrypto || null;
    if (qrCrypto && typeof qrCrypto.peekSealed === 'function') {
      var peek = qrCrypto.peekSealed(clean);
      if (!peek || !peek.ok || peek.fingerprint !== fingerprint || peek.version !== version) {
        return {
          ok: false,
          code: 'INVALID_SEALED_PAYLOAD',
          reason: (peek && peek.reason) || 'qr_crypto_mismatch',
          message: 'packets_qr_crypto.peekSealed rejected the sealed payload.',
        };
      }
    }

    // Optional recipient binding against configured teacher public key or fingerprint.
    var expectedFp = '';
    var parsedPk = null;
    if (typeof options.expectedRecipientFingerprint === 'string' && options.expectedRecipientFingerprint.trim()) {
      expectedFp = options.expectedRecipientFingerprint.trim().toLowerCase();
      if (!/^[0-9a-f]{8}$/.test(expectedFp)) {
        return { ok: false, code: 'INVALID_RECIPIENT_CONFIG', message: 'Expected recipient fingerprint must be 8 hex characters.' };
      }
    }
    if (typeof options.teacherPublicKey === 'string' && options.teacherPublicKey.trim()) {
      parsedPk = parseTeacherPublicKey(options.teacherPublicKey);
      if (!parsedPk) {
        return { ok: false, code: 'INVALID_RECIPIENT_CONFIG', message: 'Teacher public key must be a valid AFPK1 or AFPK2 key.' };
      }
      if (expectedFp && expectedFp !== parsedPk.fingerprint) {
        return { ok: false, code: 'INVALID_RECIPIENT_CONFIG', message: 'Configured fingerprint does not match teacherPublicKey.' };
      }
      expectedFp = parsedPk.fingerprint;
    }
    if (expectedFp && fingerprint !== expectedFp) {
      return {
        ok: false,
        code: 'RECIPIENT_MISMATCH',
        expectedFingerprint: expectedFp,
        actualFingerprint: fingerprint,
        message: 'Sealed payload recipient key fingerprint does not match the intended teacher key.',
      };
    }
    if (parsedPk) {
      if (parsedPk.version !== version) {
        return {
          ok: false,
          code: 'RECIPIENT_MISMATCH',
          expectedVersion: parsedPk.version,
          actualVersion: version,
          message: 'Sealed payload wire version does not match the intended teacher public key type.',
        };
      }
      if (version === 2 && parsedPk.kdfHex && parsedPk.kdfHex !== kdfHex) {
        return {
          ok: false,
          code: 'RECIPIENT_MISMATCH',
          message: 'Sealed payload v2 KDF parameters do not match the intended teacher password key.',
        };
      }
    }

    return {
      ok: true,
      sealedCode: clean,
      version: version,
      fingerprint: fingerprint,
      passwordKey: version === 2,
      kdfHex: kdfHex,
      ephemeralKeyHex: ephemeralKeyHex,
      nonceHex: nonceHex,
      envelopeHash: envelopeHash,
      bytes: wire.length,
    };
  }

  function extractSealedCodeFromFragment(hash, allowedParams) {
    if (typeof hash !== 'string' || hash.length < 2 || hash.charAt(0) !== '#') return null;
    var raw = hash.slice(1);
    if (raw.indexOf(QR_PREFIX) === 0 || /^AFQR1%3A/i.test(raw)) {
      var decodedDirect;
      try { decodedDirect = decodeURIComponent(raw); } catch (_) { return { error: 'MALFORMED_FRAGMENT_ENCODING' }; }
      return { param: null, value: decodedDirect };
    }
    var allowMap = Object.create(null);
    var list = Array.isArray(allowedParams) && allowedParams.length ? allowedParams : DEFAULT_ALLOWED_FRAGMENT_PARAMS;
    for (var i = 0; i < list.length; i++) allowMap[String(list[i])] = true;

    var parts = raw.split('&');
    var found = [];
    for (var j = 0; j < parts.length; j++) {
      var seg = parts[j];
      if (!seg) continue;
      var eq = seg.indexOf('=');
      if (eq < 0) continue;
      var key = seg.slice(0, eq);
      var val = seg.slice(eq + 1);
      if (!allowMap[key]) continue;
      var decoded;
      try { decoded = decodeURIComponent(val); } catch (_) { return { error: 'MALFORMED_FRAGMENT_ENCODING' }; }
      found.push({ param: key, value: decoded });
    }
    if (found.length === 0) return null;
    if (found.length > 1) return { error: 'AMBIGUOUS_SEALED_FRAGMENT' };
    return found[0];
  }

  function validateSealedResultUrl(resultUrl, config) {
    var cfg = config || {};
    var originCheck = normalizeDistrictOrigin(cfg.districtOrigin, cfg);
    if (!originCheck.ok) return originCheck;
    var pathCheck = normalizeExactPath(cfg.resultPath, 'INVALID_RESULT_PATH_CONFIG');
    if (!pathCheck.ok) return pathCheck;

    var maxUrlLen = (Number.isInteger(cfg.maxUrlLength) && cfg.maxUrlLength >= 128 && cfg.maxUrlLength <= 32768)
      ? cfg.maxUrlLength : DEFAULT_MAX_URL_LENGTH;

    if (typeof resultUrl !== 'string' || !resultUrl.length) {
      return { ok: false, code: 'INVALID_RESULT_URL', message: 'Result link must be a non-empty URL string.' };
    }
    if (resultUrl.length > maxUrlLen) {
      return { ok: false, code: 'URL_TOO_LONG', message: 'Result link exceeds maximum permitted length.' };
    }
    if (/[\x00-\x1f\x7f\s\\]/.test(resultUrl)) {
      return { ok: false, code: 'INVALID_RESULT_URL', message: 'Result link contains disallowed whitespace, backslash, or control characters.' };
    }
    if (looksLikeSecretTokenValue(resultUrl)) {
      return { ok: false, code: 'FORBIDDEN_TOKEN_FIELD', message: 'Result link must not carry OAuth tokens or secret keys.' };
    }

    var parsed;
    try {
      parsed = new URL(resultUrl);
    } catch (_) {
      return { ok: false, code: 'INVALID_RESULT_URL', message: 'Result link is not a valid URL.' };
    }

    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return { ok: false, code: 'INVALID_RESULT_URL', message: 'Result link must use an HTTPS URL.' };
    }
    if (parsed.origin === 'null' || parsed.username || parsed.password) {
      return { ok: false, code: 'INVALID_RESULT_URL', message: 'Result link must not contain embedded credentials or an opaque origin.' };
    }
    if (parsed.origin !== originCheck.origin) {
      return {
        ok: false,
        code: 'ORIGIN_MISMATCH',
        expectedOrigin: originCheck.origin,
        actualOrigin: parsed.origin,
        message: 'Result link origin does not match the configured district origin.',
      };
    }

    var rawPath = extractRawPathname(resultUrl, parsed);
    if (rawPath !== pathCheck.pathname || parsed.pathname !== pathCheck.pathname) {
      return {
        ok: false,
        code: 'PATH_MISMATCH',
        expectedPath: pathCheck.pathname,
        actualPath: rawPath || parsed.pathname,
        message: 'Result link path does not match the configured district result path.',
      };
    }

    var mailboxLockCheck = checkScriptGoogleDomainLock(parsed, cfg.allowedMailboxDomain);
    if (!mailboxLockCheck.ok) return mailboxLockCheck;

    if (hasForbiddenUrlParams(parsed.search) || hasForbiddenUrlParams(parsed.hash)) {
      return { ok: false, code: 'FORBIDDEN_TOKEN_FIELD', message: 'Result link parameters must not include token fields.' };
    }

    // Reject query strings on sealed result URLs so sealed payloads or identifiers never leak to HTTP logs.
    if (parsed.search && parsed.search.length > 0) {
      var hasSealedInQuery = /[?&](?:result|sealed|r)=AFQR1:/i.test(parsed.search) || parsed.search.indexOf(QR_PREFIX) >= 0;
      return {
        ok: false,
        code: hasSealedInQuery ? 'SEALED_PAYLOAD_IN_QUERY' : 'UNEXPECTED_QUERY_PARAMS',
        message: 'Sealed result links must carry the sealed payload in the URL fragment, not the query string.',
      };
    }

    var extracted = extractSealedCodeFromFragment(parsed.hash, cfg.allowedFragmentParams);
    if (!extracted) {
      return { ok: false, code: 'MISSING_SEALED_PAYLOAD', message: 'Result link fragment does not contain a sealed AFQR1 payload.' };
    }
    if (extracted.error) {
      return { ok: false, code: extracted.error, message: 'Result link fragment is malformed or ambiguous.' };
    }

    var env = validateSealedEnvelope(extracted.value, cfg);
    if (!env.ok) return env;

    // Optional strict packetId fragment check if present in fragment alongside sealed payload.
    var fragmentPacketId = extractPacketIdFromFragmentParams(parsed.hash);
    if (fragmentPacketId && fragmentPacketId.error) {
      return { ok: false, code: 'AMBIGUOUS_PACKET_ID', message: 'Result link fragment contains conflicting packet IDs.' };
    }
    if (cfg.expectedPacketId && fragmentPacketId && fragmentPacketId.packetId !== cfg.expectedPacketId) {
      return {
        ok: false,
        code: 'PACKET_ID_MISMATCH',
        expectedPacketId: cfg.expectedPacketId,
        actualPacketId: fragmentPacketId.packetId,
        message: 'Result link packet ID does not match the bound lesson packet.',
      };
    }

    return {
      ok: true,
      resultUrl: resultUrl,
      origin: parsed.origin,
      pathname: parsed.pathname,
      fragmentParam: extracted.param,
      sealedCode: env.sealedCode,
      wireVersion: env.version,
      fingerprint: env.fingerprint,
      passwordKey: env.passwordKey,
      ephemeralKeyHex: env.ephemeralKeyHex,
      nonceHex: env.nonceHex,
      envelopeHash: env.envelopeHash,
      bytes: env.bytes,
    };
  }

  // Teacher-side verification after opening with packets_qr_crypto.js:
  // Checks cryptographic authenticity, intended recipient fingerprint, intended lesson/packet ID,
  // optional clock-skew/expiry boundaries, and optional duplicate-nonce replay guard.
  function verifyOpenedSealedResult(sealedCodeOrUrl, secretKey, binding, qrCrypto) {
    var bind = binding || {};
    var cryptoMod = qrCrypto || (root && root.AlloPacketQrCrypto) || null;
    if (!cryptoMod || typeof cryptoMod.unsealResult !== 'function') {
      return { ok: false, code: 'QR_CRYPTO_UNAVAILABLE', message: 'packets_qr_crypto.js is required to open sealed results.' };
    }
    var codeToOpen = sealedCodeOrUrl;
    var envMeta = null;
    if (typeof sealedCodeOrUrl === 'string' && /^https?:\/\//i.test(sealedCodeOrUrl)) {
      var urlRes = validateSealedResultUrl(sealedCodeOrUrl, bind);
      if (!urlRes.ok) return urlRes;
      codeToOpen = urlRes.sealedCode;
      envMeta = urlRes;
    } else {
      var envRes = validateSealedEnvelope(sealedCodeOrUrl, Object.assign({}, bind, { qrCrypto: cryptoMod }));
      if (!envRes.ok) return envRes;
      codeToOpen = envRes.sealedCode;
      envMeta = envRes;
    }

    var seenNonces = bind.seenNonces && typeof bind.seenNonces.has === 'function' ? bind.seenNonces : null;
    var nonceReplayKey = envMeta ? (envMeta.fingerprint + ':' + envMeta.nonceHex) : '';
    var ephNonceReplayKey = envMeta ? (envMeta.ephemeralKeyHex + ':' + envMeta.nonceHex) : '';
    if (seenNonces && (seenNonces.has(nonceReplayKey) || seenNonces.has(ephNonceReplayKey))) {
      return {
        ok: false,
        code: 'DUPLICATE_ENVELOPE_NONCE',
        nonceHex: envMeta.nonceHex,
        message: 'Refused replayed sealed result carrying a previously seen envelope nonce.',
      };
    }

    var opened = cryptoMod.unsealResult(codeToOpen, secretKey);
    if (!opened || !opened.ok || !opened.result) {
      return {
        ok: false,
        code: 'UNSEAL_FAILED',
        reason: (opened && opened.reason) || 'tampered',
        expectedFingerprint: opened && opened.expectedFingerprint ? opened.expectedFingerprint : null,
        message: 'Failed to authenticate and open the sealed result.',
      };
    }

    var res = opened.result;
    if (res.kind !== 'alloflow-take-home-result' || !res.packet || typeof res.packet !== 'object') {
      return { ok: false, code: 'INVALID_RESULT_PAYLOAD', message: 'Unsealed payload is not a valid take-home result.' };
    }
    if (bind.expectedRecipientFingerprint && opened.fingerprint !== String(bind.expectedRecipientFingerprint).toLowerCase()) {
      return {
        ok: false,
        code: 'RECIPIENT_MISMATCH',
        expectedFingerprint: String(bind.expectedRecipientFingerprint).toLowerCase(),
        actualFingerprint: opened.fingerprint,
        message: 'Opened result recipient fingerprint does not match.',
      };
    }
    if (bind.expectedPacketId) {
      if (res.lessonId !== bind.expectedPacketId || res.packet.id !== bind.expectedPacketId) {
        return {
          ok: false,
          code: 'LESSON_BINDING_MISMATCH',
          expectedPacketId: bind.expectedPacketId,
          actualLessonId: res.lessonId || '',
          actualPacketId: (res.packet && res.packet.id) || '',
          message: 'Opened result does not match the intended lesson packet ID.',
        };
      }
    }
    if (bind.expectedSessionId && res.sessionId !== bind.expectedSessionId) {
      return {
        ok: false,
        code: 'SESSION_BINDING_MISMATCH',
        expectedSessionId: bind.expectedSessionId,
        actualSessionId: res.sessionId || '',
        message: 'Opened result session ID does not match the expected submission.',
      };
    }

    var enforceTime = bind.enforceTimestamps === true
      || bind.maxAgeMs !== undefined
      || bind.maxFutureSkewMs !== undefined
      || bind.expiresAt !== undefined
      || bind.notBefore !== undefined;
    if (enforceTime) {
      var nowRaw = typeof bind.now === 'function' ? bind.now() : (bind.now !== undefined ? bind.now : Date.now());
      var nowMs = parseTimestampMs(nowRaw);
      if (nowMs === null) {
        return { ok: false, code: 'INVALID_CLOCK_CONFIG', message: 'Configured verification clock is invalid.' };
      }
      var skewMs = (typeof bind.maxFutureSkewMs === 'number' && Number.isFinite(bind.maxFutureSkewMs) && bind.maxFutureSkewMs >= 0)
        ? bind.maxFutureSkewMs : DEFAULT_CLOCK_SKEW_MS;
      var finishedMs = parseTimestampMs(res.finishedAt);
      var startedMs = parseTimestampMs(res.startedAt);
      var refMs = finishedMs !== null ? finishedMs : startedMs;
      if (refMs === null) {
        return { ok: false, code: 'INVALID_RESULT_TIMESTAMP', message: 'Opened result is missing a valid ISO-8601 timestamp.' };
      }
      if (startedMs !== null && finishedMs !== null && startedMs > finishedMs + skewMs) {
        return { ok: false, code: 'INVALID_RESULT_TIMESTAMP', message: 'Opened result startedAt is later than finishedAt.' };
      }
      if (refMs > nowMs + skewMs) {
        return { ok: false, code: 'CLOCK_SKEW_REJECTED', message: 'Opened result timestamp exceeds allowed future clock skew.' };
      }
      if (bind.notBefore !== undefined) {
        var notBeforeMs = parseTimestampMs(bind.notBefore);
        if (notBeforeMs === null) {
          return { ok: false, code: 'INVALID_CLOCK_CONFIG', message: 'Configured notBefore timestamp is invalid.' };
        }
        if (refMs + skewMs < notBeforeMs) {
          return { ok: false, code: 'RESULT_NOT_YET_VALID', message: 'Opened result predates the assignment opening window.' };
        }
      }
      if (bind.expiresAt !== undefined) {
        var expiresAtMs = parseTimestampMs(bind.expiresAt);
        if (expiresAtMs === null) {
          return { ok: false, code: 'INVALID_CLOCK_CONFIG', message: 'Configured expiresAt timestamp is invalid.' };
        }
        if (nowMs > expiresAtMs + skewMs || refMs > expiresAtMs + skewMs) {
          return { ok: false, code: 'RESULT_EXPIRED', message: 'Opened result falls past the configured assignment expiration window.' };
        }
      }
      if (bind.maxAgeMs !== undefined) {
        if (typeof bind.maxAgeMs !== 'number' || !Number.isFinite(bind.maxAgeMs) || bind.maxAgeMs < 0) {
          return { ok: false, code: 'INVALID_CLOCK_CONFIG', message: 'Configured maxAgeMs must be a non-negative number.' };
        }
        if (nowMs - refMs > bind.maxAgeMs) {
          return { ok: false, code: 'RESULT_EXPIRED', message: 'Opened result is older than the maximum permitted age.' };
        }
      }
    }

    // Record nonce ONLY after full AEAD authentication + binding + timestamp validation pass.
    if (seenNonces && typeof seenNonces.add === 'function') {
      seenNonces.add(nonceReplayKey);
      seenNonces.add(ephNonceReplayKey);
    }

    return {
      ok: true,
      result: res,
      fingerprint: opened.fingerprint,
      nonceHex: envMeta ? envMeta.nonceHex : null,
      envelopeHash: envMeta ? envMeta.envelopeHash : null,
      truncated: !!opened.truncated,
      leftOut: opened.leftOut,
    };
  }

  // ---- Practice-only lesson & bounded streaming helpers (mirrors packets_class_mailbox.js) ----

  function validatePracticeLesson(lesson, opts) {
    var options = opts || {};
    if (!isPlainObject(lesson)) {
      return { ok: false, code: 'INVALID_LESSON', message: 'Lesson must be a plain object.' };
    }
    var tokenCheck = forbidTokenFields(lesson);
    if (!tokenCheck.ok) return tokenCheck;

    var keys = Object.getOwnPropertyNames(lesson);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (FORBIDDEN_LESSON_KEYS[k]) {
        return {
          ok: false,
          code: 'FORBIDDEN_LESSON_FIELD',
          field: k,
          message: 'Practice lessons must not contain rosters, student records, or staff-only fields (' + k + ').',
        };
      }
      if (k === 'qrPublicKey' && options.allowQrPublicKey === true) {
        if (!parseTeacherPublicKey(lesson.qrPublicKey)) {
          return { ok: false, code: 'INVALID_RECIPIENT_KEY', field: 'qrPublicKey', message: 'qrPublicKey must be a valid AFPK1/AFPK2 teacher public key.' };
        }
        continue;
      }
      if (!ALLOWED_PRACTICE_LESSON_KEYS[k]) {
        return {
          ok: false,
          code: 'DISALLOWED_LESSON_FIELD',
          field: k,
          message: 'Lesson field "' + k + '" is not on the practice-player allowlist.',
        };
      }
    }

    if (lesson.schema !== 'alloflow-take-home-lesson/v2') {
      return { ok: false, code: 'INVALID_LESSON_SCHEMA', message: 'Expected alloflow-take-home-lesson/v2 schema.' };
    }
    if (lesson.mode != null && lesson.mode !== 'practice') {
      return { ok: false, code: 'NON_PRACTICE_MODE', message: 'Only practice-mode lessons are allowed.' };
    }
    if (lesson.helpPlan && typeof lesson.helpPlan === 'object' && lesson.helpPlan.mode === 'check') {
      return { ok: false, code: 'NON_PRACTICE_MODE', message: 'Check-mode helpPlan is not allowed in practice delivery.' };
    }
    if (typeof lesson.classCode !== 'string' || lesson.classCode.length > 40
      || !/^[\p{L}\p{N}\p{M} ._-]+$/u.test(lesson.classCode)
      || !/[\p{L}\p{N}]/u.test(lesson.classCode)
      || lesson.classCode !== lesson.classCode.trim().replace(/\s+/g, ' ').normalize('NFC')) {
      return { ok: false, code: 'INVALID_CLASS_CODE', message: 'Practice lesson requires a normalized classCode (<= 40 chars).' };
    }
    if (!Array.isArray(lesson.blocks) || !lesson.blocks.length || !lesson.blocks.every(function (b) {
      return isPlainObject(b) && typeof b.activity === 'string' && b.activity.length > 0 && Array.isArray(b.items) && b.items.length > 0;
    })) {
      return { ok: false, code: 'INVALID_LESSON_BLOCKS', message: 'Practice lesson must contain at least one activity block with items.' };
    }

    return { ok: true };
  }

  // Bounds decompressed/streamed payload size incrementally so oversized inputs stop immediately.
  async function readBoundedStream(chunksOrIterable, opts) {
    var maxBytes = (opts && Number.isInteger(opts.maxBytes) && opts.maxBytes > 0)
      ? opts.maxBytes : DEFAULT_MAX_STREAM_BYTES;
    var parts = [];
    var total = 0;

    function pushChunk(chunk) {
      var bytes;
      if (chunk instanceof Uint8Array) bytes = chunk;
      else if (typeof chunk === 'string') bytes = utf8Encode(chunk);
      else if (chunk && typeof chunk === 'object' && chunk.buffer instanceof ArrayBuffer) {
        bytes = new Uint8Array(chunk.buffer, chunk.byteOffset || 0, chunk.byteLength);
      } else {
        return { ok: false, code: 'INVALID_STREAM_CHUNK', message: 'Stream chunk must be a Uint8Array or string.' };
      }
      total += bytes.length;
      if (total > maxBytes) {
        return {
          ok: false,
          code: 'PAYLOAD_TOO_LARGE',
          bytesRead: total,
          maxBytes: maxBytes,
          message: 'Decompressed payload exceeded the ' + maxBytes + '-byte streaming cap.',
        };
      }
      parts.push(bytes);
      return null;
    }

    if (chunksOrIterable && typeof chunksOrIterable.getReader === 'function') {
      var reader = chunksOrIterable.getReader();
      try {
        while (true) {
          var step = await reader.read();
          if (step.done) break;
          var err = pushChunk(step.value);
          if (err) {
            if (typeof reader.cancel === 'function') {
              try { await reader.cancel('PAYLOAD_TOO_LARGE'); } catch (_) {}
            }
            return err;
          }
        }
      } finally {
        if (typeof reader.releaseLock === 'function') {
          try { reader.releaseLock(); } catch (_) {}
        }
      }
    } else if (chunksOrIterable && typeof chunksOrIterable[Symbol.asyncIterator] === 'function') {
      for await (var aChunk of chunksOrIterable) {
        var aErr = pushChunk(aChunk);
        if (aErr) return aErr;
      }
    } else if (chunksOrIterable && typeof chunksOrIterable[Symbol.iterator] === 'function' && typeof chunksOrIterable !== 'string') {
      for (var sChunk of chunksOrIterable) {
        var sErr = pushChunk(sChunk);
        if (sErr) return sErr;
      }
    } else {
      return { ok: false, code: 'INVALID_STREAM', message: 'Expected a ReadableStream or iterable of chunks.' };
    }

    return { ok: true, bytes: concatBytes(parts), byteLength: total };
  }

  // ---- Blocker 4: Classroom Coursework ID + Origin + Path + Packet ID Binding ----

  function extractPacketIdFromParams(paramStr) {
    if (!paramStr) return null;
    var cleaned = paramStr.charAt(0) === '?' || paramStr.charAt(0) === '#' ? paramStr.slice(1) : paramStr;
    if (!cleaned) return null;
    var paramNames = Object.create(null);
    paramNames['packet'] = true;
    paramNames['packetid'] = true;
    paramNames['pid'] = true;
    paramNames['lessonid'] = true;
    paramNames['lesson'] = true;
    paramNames['p'] = true;

    var found = [];
    var practiceExpiresAt = null;
    var parts = cleaned.split('&');
    for (var i = 0; i < parts.length; i++) {
      var seg = parts[i];
      if (!seg) continue;
      var eq = seg.indexOf('=');
      if (eq < 0) continue;
      var rawK = seg.slice(0, eq);
      var rawV = seg.slice(eq + 1);
      var k = rawK.toLowerCase();
      if (k === 'practice') {
        if (rawV.length > MAX_PRACTICE_PARAM_LENGTH) return { error: 'PRACTICE_PARAM_TOO_LARGE' };
        var decodedBytes = fromBase64Url(rawV);
        if (decodedBytes && typeof TextDecoder === 'function') {
          try {
            var arr = safeJsonParse(new TextDecoder('utf-8', { fatal: true }).decode(decodedBytes));
            if (Array.isArray(arr) && arr.length >= 2 && typeof arr[1] === 'string' && isSafeIdentifier(arr[1].trim())) {
              found.push(arr[1].trim());
              if (arr.length >= 4 && typeof arr[3] === 'string' && arr[3].trim()) {
                practiceExpiresAt = arr[3].trim();
              }
            }
          } catch (_) {}
        }
        continue;
      }
      if (!paramNames[k]) continue;
      var val;
      try { val = decodeURIComponent(rawV).trim(); } catch (_) { return { error: 'MALFORMED_PARAM' }; }
      if (val) {
        if (!isSafeIdentifier(val)) return { error: 'INVALID_PACKET_ID' };
        found.push(val);
      }
    }
    if (!found.length) return null;
    for (var j = 1; j < found.length; j++) {
      if (found[j] !== found[0]) return { error: 'CONFLICTING_PACKET_IDS' };
    }
    return { packetId: found[0], practiceExpiresAt: practiceExpiresAt };
  }

  function extractPacketIdFromFragmentParams(hash) {
    return extractPacketIdFromParams(hash);
  }

  function extractPacketIdFromMaterialUrl(parsed) {
    var fromHash = extractPacketIdFromParams(parsed.hash);
    if (fromHash && fromHash.error) return fromHash;
    var fromQuery = extractPacketIdFromParams(parsed.search);
    if (fromQuery && fromQuery.error) return fromQuery;
    if (fromHash && fromQuery && fromHash.packetId !== fromQuery.packetId) {
      return { error: 'CONFLICTING_PACKET_IDS' };
    }
    if (fromHash && fromQuery) {
      return { packetId: fromHash.packetId, practiceExpiresAt: fromHash.practiceExpiresAt || fromQuery.practiceExpiresAt || null };
    }
    return fromHash || fromQuery || null;
  }

  function getMaterialUrl(material) {
    if (!material || typeof material !== 'object') return null;
    if (material.link && typeof material.link === 'object' && typeof material.link.url === 'string') {
      return material.link.url;
    }
    if (typeof material.url === 'string') return material.url;
    return null;
  }

  function resolveCourseWorkMaterial(params) {
    var p = params || {};
    var dangerousParams = findDangerousKeys(p, '', new Set(), []);
    if (dangerousParams.length) {
      return {
        ok: false,
        code: 'PROTOTYPE_POLLUTION_BLOCKED',
        fields: dangerousParams,
        message: 'Refused Classroom coursework manifest containing unsafe prototype keys.',
      };
    }
    var originCheck = normalizeDistrictOrigin(p.districtOrigin, p);
    if (!originCheck.ok) return originCheck;
    var pathCheck = normalizeExactPath(p.lessonPath || p.packetPath, 'INVALID_LESSON_PATH_CONFIG');
    if (!pathCheck.ok) return pathCheck;

    if (!isSafeIdentifier(p.courseId)) {
      return { ok: false, code: 'MISSING_COURSE_ID', message: 'Explicit Classroom courseId is required.' };
    }
    if (!isSafeIdentifier(p.courseWorkId)) {
      return { ok: false, code: 'MISSING_COURSEWORK_ID', message: 'Explicit returned Classroom courseWorkId is required; matching by packetId alone is forbidden.' };
    }
    if (!isSafeIdentifier(p.packetId)) {
      return { ok: false, code: 'MISSING_PACKET_ID', message: 'Explicit packetId is required.' };
    }

    var cwList = [];
    if (Array.isArray(p.courseWorkItems)) {
      cwList = p.courseWorkItems;
    } else if (p.courseWork && typeof p.courseWork === 'object') {
      cwList = [p.courseWork];
    } else {
      return { ok: false, code: 'INVALID_COURSEWORK_LIST', message: 'Provide courseWork or courseWorkItems to verify material binding.' };
    }

    var boundItems = [];
    var wrongCourseItems = [];
    var otherOriginCourseWorkHits = [];

    for (var i = 0; i < cwList.length; i++) {
      var cw = cwList[i];
      if (!cw || typeof cw !== 'object') continue;
      var cwId = typeof cw.id === 'string' ? cw.id : (typeof cw.courseWorkId === 'string' ? cw.courseWorkId : '');
      var cwCourseId = typeof cw.courseId === 'string' ? cw.courseId : '';
      if (cwId === p.courseWorkId) {
        if (cwCourseId === p.courseId) boundItems.push(cw);
        else wrongCourseItems.push(cw);
      } else if (p.rejectCrossCourseworkCollisions === true && Array.isArray(cw.materials)) {
        for (var oi = 0; oi < cw.materials.length; oi++) {
          var oUrl = getMaterialUrl(cw.materials[oi]);
          if (!oUrl) continue;
          try {
            var oParsed = new URL(oUrl);
            var oPid = extractPacketIdFromMaterialUrl(oParsed);
            if (oPid && oPid.packetId === p.packetId && oParsed.origin !== originCheck.origin) {
              otherOriginCourseWorkHits.push({ courseWorkId: cwId, origin: oParsed.origin, url: oUrl });
            }
          } catch (_) {}
        }
      }
    }

    if (boundItems.length === 0) {
      if (wrongCourseItems.length > 0) {
        return {
          ok: false,
          code: 'COURSE_MISMATCH',
          expectedCourseId: p.courseId,
          courseWorkId: p.courseWorkId,
          message: 'Returned courseWorkId does not belong to the expected Classroom course.',
        };
      }
      return {
        ok: false,
        code: 'COURSEWORK_NOT_FOUND',
        courseId: p.courseId,
        courseWorkId: p.courseWorkId,
        message: 'No Classroom coursework item matched the bound courseId and courseWorkId.',
      };
    }
    if (boundItems.length > 1) {
      return {
        ok: false,
        code: 'AMBIGUOUS_MATERIAL_MATCH',
        reason: 'duplicate_coursework_id',
        courseId: p.courseId,
        courseWorkId: p.courseWorkId,
        message: 'Multiple coursework items matched the same courseWorkId.',
      };
    }

    var target = boundItems[0];
    var materials = Array.isArray(target.materials) ? target.materials : [];
    var exactMatches = [];
    var foreignOriginMatches = [];
    var wrongPathMatches = [];
    var domainMismatchMatches = [];
    var conflictingPacketMatches = [];

    for (var m = 0; m < materials.length; m++) {
      var rawUrl = getMaterialUrl(materials[m]);
      if (!rawUrl || rawUrl.length > MAX_COURSEWORK_URL_LENGTH || /[\x00-\x1f\x7f\s\\]/.test(rawUrl)) continue;
      var parsed;
      try { parsed = new URL(rawUrl); } catch (_) { continue; }
      if (parsed.username || parsed.password) continue;

      var pidInfo = extractPacketIdFromMaterialUrl(parsed);
      if (!pidInfo) continue;
      if (pidInfo.error) {
        conflictingPacketMatches.push(rawUrl);
        continue;
      }
      if (pidInfo.packetId !== p.packetId) continue;

      var rawPath = extractRawPathname(rawUrl, parsed);
      var matDomainCheck = checkScriptGoogleDomainLock(parsed, p.allowedMailboxDomain);
      if (!matDomainCheck.ok) {
        domainMismatchMatches.push({ url: rawUrl, expectedDomain: matDomainCheck.expectedDomain, actualDomain: matDomainCheck.actualDomain });
      } else if (parsed.origin !== originCheck.origin) {
        foreignOriginMatches.push({ url: rawUrl, origin: parsed.origin, pathname: rawPath || parsed.pathname });
      } else if (rawPath !== pathCheck.pathname || parsed.pathname !== pathCheck.pathname) {
        wrongPathMatches.push({ url: rawUrl, origin: parsed.origin, pathname: rawPath || parsed.pathname });
      } else {
        exactMatches.push({
          materialIndex: m,
          url: rawUrl,
          origin: parsed.origin,
          pathname: parsed.pathname,
          packetId: pidInfo.packetId,
          practiceExpiresAt: pidInfo.practiceExpiresAt || null,
        });
      }
    }

    if (domainMismatchMatches.length > 0 && exactMatches.length === 0) {
      return {
        ok: false,
        code: 'MAILBOX_DOMAIN_MISMATCH',
        expectedDomain: domainMismatchMatches[0].expectedDomain,
        actualDomain: domainMismatchMatches[0].actualDomain,
        courseId: p.courseId,
        courseWorkId: p.courseWorkId,
        packetId: p.packetId,
        message: 'Matching Google Apps Script material does not belong to the configured school mailbox domain.',
      };
    }

    if (conflictingPacketMatches.length > 0) {
      return {
        ok: false,
        code: 'AMBIGUOUS_MATERIAL_MATCH',
        reason: 'conflicting_packet_params',
        courseId: p.courseId,
        courseWorkId: p.courseWorkId,
        message: 'A Classroom material link carries conflicting packet identifiers.',
      };
    }
    if (foreignOriginMatches.length > 0 && exactMatches.length === 0) {
      return {
        ok: false,
        code: 'ORIGIN_MISMATCH',
        expectedOrigin: originCheck.origin,
        actualOrigins: foreignOriginMatches.map(function (x) { return x.origin; }),
        courseId: p.courseId,
        courseWorkId: p.courseWorkId,
        packetId: p.packetId,
        message: 'Matching packet material points to a non-district origin.',
      };
    }
    if (foreignOriginMatches.length > 0 && exactMatches.length > 0) {
      return {
        ok: false,
        code: 'AMBIGUOUS_MATERIAL_MATCH',
        reason: 'cross_origin_collision',
        expectedOrigin: originCheck.origin,
        collidingOrigins: foreignOriginMatches.map(function (x) { return x.origin; }),
        courseId: p.courseId,
        courseWorkId: p.courseWorkId,
        packetId: p.packetId,
        message: 'Multiple origins share the same packet ID on this Classroom assignment; refusing ambiguous match.',
      };
    }
    if (otherOriginCourseWorkHits.length > 0) {
      return {
        ok: false,
        code: 'AMBIGUOUS_MATERIAL_MATCH',
        reason: 'cross_coursework_origin_collision',
        expectedOrigin: originCheck.origin,
        collisions: otherOriginCourseWorkHits,
        courseId: p.courseId,
        courseWorkId: p.courseWorkId,
        packetId: p.packetId,
        message: 'Another coursework item references the same packet ID on a different origin.',
      };
    }
    if (wrongPathMatches.length > 0 && exactMatches.length === 0) {
      return {
        ok: false,
        code: 'PATH_MISMATCH',
        expectedPath: pathCheck.pathname,
        actualPaths: wrongPathMatches.map(function (x) { return x.pathname; }),
        courseId: p.courseId,
        courseWorkId: p.courseWorkId,
        packetId: p.packetId,
        message: 'Matching packet material does not point to the configured district player path.',
      };
    }
    if (wrongPathMatches.length > 0 && exactMatches.length > 0) {
      return {
        ok: false,
        code: 'AMBIGUOUS_MATERIAL_MATCH',
        reason: 'multiple_paths_same_packet',
        courseId: p.courseId,
        courseWorkId: p.courseWorkId,
        packetId: p.packetId,
        message: 'Multiple paths share the same packet ID on this Classroom assignment.',
      };
    }
    if (exactMatches.length > 1) {
      return {
        ok: false,
        code: 'AMBIGUOUS_MATERIAL_MATCH',
        reason: 'duplicate_material_match',
        matchCount: exactMatches.length,
        courseId: p.courseId,
        courseWorkId: p.courseWorkId,
        packetId: p.packetId,
        message: 'Multiple Classroom materials matched the same packet ID; refusing ambiguous match.',
      };
    }
    if (exactMatches.length === 0) {
      return {
        ok: false,
        code: 'MATERIAL_NOT_FOUND',
        courseId: p.courseId,
        courseWorkId: p.courseWorkId,
        packetId: p.packetId,
        message: 'Bound Classroom coursework contains no matching packet material.',
      };
    }

    var match = exactMatches[0];
    if (match.practiceExpiresAt && (p.enforcePracticeExpiry === true || p.now !== undefined)) {
      var expMs = parseTimestampMs(match.practiceExpiresAt);
      if (expMs === null) {
        return {
          ok: false,
          code: 'INVALID_PRACTICE_EXPIRY',
          courseId: p.courseId,
          courseWorkId: p.courseWorkId,
          packetId: p.packetId,
          message: 'Practice material link carries an invalid expiry timestamp.',
        };
      }
      var checkNowRaw = typeof p.now === 'function' ? p.now() : (p.now !== undefined ? p.now : Date.now());
      var checkNowMs = parseTimestampMs(checkNowRaw);
      if (checkNowMs === null) {
        return { ok: false, code: 'INVALID_CLOCK_CONFIG', message: 'Configured verification clock is invalid.' };
      }
      var linkSkewMs = (typeof p.maxClockSkewMs === 'number' && Number.isFinite(p.maxClockSkewMs) && p.maxClockSkewMs >= 0)
        ? p.maxClockSkewMs : 0;
      if (checkNowMs > expMs + linkSkewMs) {
        return {
          ok: false,
          code: 'PRACTICE_LINK_EXPIRED',
          courseId: p.courseId,
          courseWorkId: p.courseWorkId,
          packetId: p.packetId,
          expiresAt: match.practiceExpiresAt,
          message: 'Practice material link has expired.',
        };
      }
    }
    return {
      ok: true,
      courseId: p.courseId,
      courseWorkId: p.courseWorkId,
      packetId: p.packetId,
      materialIndex: match.materialIndex,
      materialUrl: match.url,
      origin: match.origin,
      pathname: match.pathname,
    };
  }

  // ---- Blocker 5: Scoped Service Worker Cache Pruning & Scope Validation ----

  function validateCachePrefix(prefix) {
    if (typeof prefix !== 'string' || !/^[a-z0-9][a-z0-9._-]{4,63}[-_:]$/.test(prefix.toLowerCase())) {
      return {
        ok: false,
        code: 'INVALID_CACHE_PREFIX',
        message: 'Owned cache prefix must be at least 6 characters and end with a delimiter ("-", "_", or ":").',
      };
    }
    return { ok: true, ownedPrefix: prefix };
  }

  async function pruneOwnedPlayerCaches(cacheStorage, activeCacheName, ownedPrefix) {
    var prefix = ownedPrefix === undefined ? DEFAULT_PLAYER_CACHE_PREFIX : ownedPrefix;
    var prefixCheck = validateCachePrefix(prefix);
    if (!prefixCheck.ok) {
      return { ok: false, code: prefixCheck.code, message: prefixCheck.message, deleted: [], kept: [], foreignUntouched: [] };
    }
    if (!cacheStorage || typeof cacheStorage.keys !== 'function' || typeof cacheStorage.delete !== 'function') {
      return {
        ok: false,
        code: 'INVALID_CACHE_STORAGE',
        message: 'CacheStorage adapter with keys() and delete() is required.',
        deleted: [],
        kept: [],
        foreignUntouched: [],
      };
    }
    if (typeof activeCacheName !== 'string' || activeCacheName.indexOf(prefix) !== 0 || activeCacheName.length <= prefix.length) {
      return {
        ok: false,
        code: 'ACTIVE_CACHE_OUTSIDE_PREFIX',
        activeCacheName: activeCacheName,
        ownedPrefix: prefix,
        message: 'Active cache name must strictly start with the owned prefix and include a version suffix.',
        deleted: [],
        kept: [],
        foreignUntouched: [],
      };
    }

    var allKeys = await cacheStorage.keys();
    if (!Array.isArray(allKeys)) {
      return {
        ok: false,
        code: 'INVALID_CACHE_KEYS',
        message: 'cacheStorage.keys() did not return an array.',
        deleted: [],
        kept: [],
        foreignUntouched: [],
      };
    }

    var deleted = [];
    var kept = [];
    var foreignUntouched = [];

    for (var i = 0; i < allKeys.length; i++) {
      var name = allKeys[i];
      if (typeof name !== 'string') {
        kept.push(name);
        continue;
      }
      if (name === activeCacheName) {
        kept.push(name);
        continue;
      }
      if (name.indexOf(prefix) === 0) {
        var didDelete = await cacheStorage.delete(name);
        if (didDelete !== false) deleted.push(name);
        else kept.push(name);
      } else {
        kept.push(name);
        foreignUntouched.push(name);
      }
    }

    return {
      ok: true,
      activeCacheName: activeCacheName,
      ownedPrefix: prefix,
      deleted: deleted,
      kept: kept,
      foreignUntouched: foreignUntouched,
    };
  }

  function validatePlayerServiceWorkerScope(scopeUrl, config) {
    var cfg = config || {};
    var originCheck = normalizeDistrictOrigin(cfg.districtOrigin, cfg);
    if (!originCheck.ok) return originCheck;
    var pathCheck = normalizeExactPath(cfg.playerScopePath, 'INVALID_SCOPE_CONFIG');
    if (!pathCheck.ok) return pathCheck;
    if (pathCheck.pathname === '/' || !pathCheck.pathname.endsWith('/')) {
      return {
        ok: false,
        code: 'INVALID_SCOPE_CONFIG',
        message: 'playerScopePath must be a dedicated player subdirectory ending with "/" (never root "/").',
      };
    }
    if (typeof scopeUrl !== 'string' || /[\x00-\x1f\x7f\s\\]/.test(scopeUrl)) {
      return { ok: false, code: 'INVALID_SCOPE_URL', message: 'Service worker scope must be a valid URL.' };
    }
    var parsed;
    try { parsed = new URL(scopeUrl); } catch (_) {
      return { ok: false, code: 'INVALID_SCOPE_URL', message: 'Service worker scope could not be parsed.' };
    }
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return { ok: false, code: 'INVALID_SCOPE_URL', message: 'Service worker scope must use an HTTPS URL.' };
    }
    if (parsed.origin === 'null' || parsed.username || parsed.password) {
      return { ok: false, code: 'INVALID_SCOPE_URL', message: 'Service worker scope must not contain embedded credentials or an opaque origin.' };
    }
    if (parsed.origin !== originCheck.origin) {
      return {
        ok: false,
        code: 'ORIGIN_MISMATCH',
        expectedOrigin: originCheck.origin,
        actualOrigin: parsed.origin,
        message: 'Service worker scope origin does not match districtOrigin.',
      };
    }
    var rawPath = extractRawPathname(scopeUrl, parsed);
    if (parsed.pathname === '/' || rawPath === '/') {
      return {
        ok: false,
        code: 'SCOPE_TOO_BROAD',
        message: 'Practice player service worker must not register at the root "/" scope beside sibling apps.',
      };
    }
    if (rawPath !== parsed.pathname || parsed.pathname.indexOf(pathCheck.pathname) !== 0 || parsed.search || parsed.hash) {
      return {
        ok: false,
        code: 'SCOPE_MISMATCH',
        expectedScopePath: pathCheck.pathname,
        actualScopePath: rawPath || parsed.pathname,
        message: 'Service worker scope must remain strictly inside the dedicated player path.',
      };
    }
    return { ok: true, origin: parsed.origin, scopePath: parsed.pathname };
  }

  // ---- Blockers 1 & 3: Account-Scoped Storage Adapters & Queue ----

  function cloneRecord(rec) {
    if (!rec || typeof rec !== 'object') return null;
    // Strict allowlisted record copy — guarantees no unknown or token fields ever cross storage boundaries.
    var copy = {
      accountKey: String(rec.accountKey),
      submissionId: String(rec.submissionId),
      courseId: String(rec.courseId),
      courseWorkId: String(rec.courseWorkId),
      packetId: String(rec.packetId),
      resultUrl: String(rec.resultUrl),
      sealedCode: String(rec.sealedCode),
      fingerprint: String(rec.fingerprint),
      wireVersion: Number(rec.wireVersion),
      state: String(rec.state),
      attempts: Number(rec.attempts) || 0,
      createdAt: String(rec.createdAt),
      updatedAt: String(rec.updatedAt),
      lastErrorCode: rec.lastErrorCode ? String(rec.lastErrorCode) : null,
      classroomSubmissionId: rec.classroomSubmissionId ? String(rec.classroomSubmissionId) : null,
      turnedInAt: rec.turnedInAt ? String(rec.turnedInAt) : null,
    };
    if (typeof rec.nonceHex === 'string' && /^[0-9a-f]{24}$/i.test(rec.nonceHex)) {
      copy.nonceHex = rec.nonceHex.toLowerCase();
    }
    if (typeof rec.ephemeralKeyHex === 'string' && /^[0-9a-f]{64}$/i.test(rec.ephemeralKeyHex)) {
      copy.ephemeralKeyHex = rec.ephemeralKeyHex.toLowerCase();
    }
    return copy;
  }

  // Enforces strict zero-plaintext persistence at the storage boundary itself so even direct store.put()
  // calls can never write unsealed student answers, query-leaked URLs, or invalid state records.
  function assertSealedStorageRecord(accountKey, record, opts) {
    if (!record || typeof record !== 'object' || record.accountKey !== accountKey) {
      throw Object.assign(new Error('Account mismatch on storage write.'), { code: 'ACCOUNT_MISMATCH' });
    }
    var tokenCheck = forbidTokenFields(record);
    if (!tokenCheck.ok) {
      throw Object.assign(new Error(tokenCheck.message), { code: tokenCheck.code });
    }
    var plaintextCheck = forbidPlaintextResultFields(record);
    if (!plaintextCheck.ok) {
      throw Object.assign(new Error(plaintextCheck.message), { code: plaintextCheck.code });
    }
    if (!isSafeIdentifier(record.accountKey)
      || !isSafeIdentifier(record.submissionId)
      || !isSafeIdentifier(record.courseId)
      || !isSafeIdentifier(record.courseWorkId)
      || !isSafeIdentifier(record.packetId)) {
      throw Object.assign(new Error('Storage record is missing required safe identifiers.'), { code: 'PLAINTEXT_PERSISTENCE_BLOCKED' });
    }
    if (!VALID_STATES[record.state]) {
      throw Object.assign(new Error('Storage record carries an invalid turn-in state.'), { code: 'INVALID_STATE' });
    }
    var env = validateSealedEnvelope(record.sealedCode);
    if (!env.ok) {
      throw Object.assign(new Error('Refused to persist an unsealed or invalid result payload.'), { code: 'PLAINTEXT_PERSISTENCE_BLOCKED' });
    }
    if (record.fingerprint !== env.fingerprint || Number(record.wireVersion) !== env.version) {
      throw Object.assign(new Error('Storage record metadata does not match sealed envelope.'), { code: 'PLAINTEXT_PERSISTENCE_BLOCKED' });
    }
    if (typeof record.resultUrl !== 'string' || !record.resultUrl.length || record.resultUrl.length > 32768 || /[\x00-\x1f\x7f\s\\]/.test(record.resultUrl)) {
      throw Object.assign(new Error('Storage record resultUrl is invalid.'), { code: 'PLAINTEXT_PERSISTENCE_BLOCKED' });
    }
    var parsedUrl;
    try { parsedUrl = new URL(record.resultUrl); } catch (_) {
      throw Object.assign(new Error('Storage record resultUrl must be a valid URL.'), { code: 'PLAINTEXT_PERSISTENCE_BLOCKED' });
    }
    if ((parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:')
      || parsedUrl.origin === 'null' || parsedUrl.username || parsedUrl.password
      || (parsedUrl.search && parsedUrl.search.length > 0)) {
      throw Object.assign(new Error('Storage record resultUrl must be a fragment-only HTTP(S) URL without query strings or credentials.'), { code: 'PLAINTEXT_PERSISTENCE_BLOCKED' });
    }
    var allowedParams = (opts && Array.isArray(opts.allowedFragmentParams) && opts.allowedFragmentParams.length)
      ? opts.allowedFragmentParams : undefined;
    var frag = extractSealedCodeFromFragment(parsedUrl.hash, allowedParams);
    if (!frag || frag.error || String(frag.value || '').trim().toUpperCase() !== env.sealedCode) {
      throw Object.assign(new Error('Storage record resultUrl fragment does not match sealedCode.'), { code: 'PLAINTEXT_PERSISTENCE_BLOCKED' });
    }
    return env;
  }

  function createMemoryStore(opts) {
    var options = opts || {};
    var maxBytes = (Number.isInteger(options.maxBytes) && options.maxBytes > 0) ? options.maxBytes : null;
    var maxTotalEntries = (Number.isInteger(options.maxTotalEntries) && options.maxTotalEntries > 0) ? options.maxTotalEntries : null;
    var allowedFragmentParams = Array.isArray(options.allowedFragmentParams) && options.allowedFragmentParams.length
      ? options.allowedFragmentParams.slice() : undefined;
    var records = new Map();
    function measureTotalBytes(exceptKey) {
      var total = 0;
      records.forEach(function (val, key) {
        if (key !== exceptKey) total += utf8Encode(JSON.stringify(val)).length;
      });
      return total;
    }
    return {
      kind: 'memory',
      get: async function (accountKey, submissionId) {
        var key = encodeCompoundKey(accountKey, submissionId);
        var rec = records.get(key);
        if (!rec || rec.accountKey !== accountKey) return null;
        return cloneRecord(rec);
      },
      put: async function (accountKey, record) {
        var env = assertSealedStorageRecord(accountKey, record, allowedFragmentParams ? { allowedFragmentParams: allowedFragmentParams } : undefined);
        var clean = cloneRecord(record);
        if (!clean.nonceHex) clean.nonceHex = env.nonceHex;
        if (!clean.ephemeralKeyHex) clean.ephemeralKeyHex = env.ephemeralKeyHex;
        var storageKey = encodeCompoundKey(accountKey, clean.submissionId);
        if (maxTotalEntries !== null && !records.has(storageKey) && records.size >= maxTotalEntries) {
          var countErr = new Error('Browser storage quota exceeded.');
          countErr.name = 'QuotaExceededError';
          countErr.code = 'STORAGE_QUOTA_EXCEEDED';
          throw countErr;
        }
        if (maxBytes !== null) {
          var nextBytes = utf8Encode(JSON.stringify(clean)).length;
          if (measureTotalBytes(storageKey) + nextBytes > maxBytes) {
            var quotaErr = new Error('Browser storage quota exceeded.');
            quotaErr.name = 'QuotaExceededError';
            quotaErr.code = 'STORAGE_QUOTA_EXCEEDED';
            throw quotaErr;
          }
        }
        records.set(storageKey, clean);
        return cloneRecord(clean);
      },
      delete: async function (accountKey, submissionId) {
        var key = encodeCompoundKey(accountKey, submissionId);
        var rec = records.get(key);
        if (!rec || rec.accountKey !== accountKey) return false;
        return records.delete(key);
      },
      listByAccount: async function (accountKey) {
        var out = [];
        records.forEach(function (rec) {
          if (rec && rec.accountKey === accountKey) out.push(cloneRecord(rec));
        });
        out.sort(function (a, b) {
          return a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : (a.submissionId < b.submissionId ? -1 : 1);
        });
        return out;
      },
      clearAccount: async function (accountKey) {
        var removed = 0;
        var toDelete = [];
        records.forEach(function (rec, key) {
          if (rec && rec.accountKey === accountKey) toDelete.push(key);
        });
        for (var i = 0; i < toDelete.length; i++) {
          if (records.delete(toDelete[i])) removed += 1;
        }
        return removed;
      },
    };
  }

  // Account-scoped IndexedDB transaction adapter (opt-in for district browser deployments).
  function createIndexedDbStore(opts) {
    var options = opts || {};
    var idb = options.indexedDB || (root && root.indexedDB) || null;
    var dbName = typeof options.dbName === 'string' && options.dbName.trim()
      ? options.dbName.trim() : 'alloflow-packets-classroom-turn-in-v1';
    var storeName = typeof options.storeName === 'string' && options.storeName.trim()
      ? options.storeName.trim() : 'account_submissions';
    var allowedFragmentParams = Array.isArray(options.allowedFragmentParams) && options.allowedFragmentParams.length
      ? options.allowedFragmentParams.slice() : undefined;

    function openDb() {
      return new Promise(function (resolve, reject) {
        if (!idb || typeof idb.open !== 'function') {
          var err = new Error('IndexedDB is unavailable in this environment.');
          err.code = 'IDB_UNAVAILABLE';
          reject(err);
          return;
        }
        var req = idb.open(dbName, 1);
        req.onupgradeneeded = function () {
          var db = req.result;
          if (!db.objectStoreNames || !db.objectStoreNames.contains(storeName)) {
            var store = db.createObjectStore(storeName, { keyPath: 'storageKey' });
            if (typeof store.createIndex === 'function') {
              store.createIndex('by_account', 'accountKey', { unique: false });
            }
          }
        };
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { reject(req.error || new Error('Failed to open IndexedDB.')); };
      });
    }

    function runTx(mode, fn) {
      return openDb().then(function (db) {
        return new Promise(function (resolve, reject) {
          var tx = db.transaction(storeName, mode);
          var store = tx.objectStore(storeName);
          var resultValue;
          var failed = false;
          function fail(err) {
            if (failed) return;
            failed = true;
            try { if (typeof db.close === 'function') db.close(); } catch (_) {}
            reject(err);
          }
          tx.oncomplete = function () {
            try { if (typeof db.close === 'function') db.close(); } catch (_) {}
            if (!failed) resolve(resultValue);
          };
          tx.onerror = function () { fail(tx.error || new Error('IndexedDB transaction failed.')); };
          tx.onabort = function () { fail(tx.error || new Error('IndexedDB transaction aborted.')); };
          try {
            fn(store, function (val) { resultValue = val; }, fail);
          } catch (e) {
            try { if (typeof tx.abort === 'function') tx.abort(); } catch (_) {}
            fail(e);
          }
        });
      });
    }

    return {
      kind: 'indexeddb',
      get: function (accountKey, submissionId) {
        var key = encodeCompoundKey(accountKey, submissionId);
        return runTx('readonly', function (store, setResult, fail) {
          var req = store.get(key);
          req.onsuccess = function () {
            var rec = req.result;
            if (!rec || rec.accountKey !== accountKey) setResult(null);
            else setResult(cloneRecord(rec));
          };
          req.onerror = function () { fail(req.error || new Error('IDB get failed.')); };
        });
      },
      put: function (accountKey, record) {
        var env;
        try {
          env = assertSealedStorageRecord(accountKey, record, allowedFragmentParams ? { allowedFragmentParams: allowedFragmentParams } : undefined);
        } catch (err) {
          return Promise.reject(err);
        }
        var clean = cloneRecord(record);
        if (!clean.nonceHex) clean.nonceHex = env.nonceHex;
        if (!clean.ephemeralKeyHex) clean.ephemeralKeyHex = env.ephemeralKeyHex;
        var stored = Object.assign({ storageKey: encodeCompoundKey(accountKey, clean.submissionId) }, clean);
        return runTx('readwrite', function (store, setResult, fail) {
          var req = store.put(stored);
          req.onsuccess = function () { setResult(cloneRecord(clean)); };
          req.onerror = function () { fail(req.error || new Error('IDB put failed.')); };
        });
      },
      delete: function (accountKey, submissionId) {
        var key = encodeCompoundKey(accountKey, submissionId);
        return runTx('readwrite', function (store, setResult, fail) {
          var getReq = store.get(key);
          getReq.onsuccess = function () {
            var rec = getReq.result;
            if (!rec || rec.accountKey !== accountKey) {
              setResult(false);
              return;
            }
            var delReq = store.delete(key);
            delReq.onsuccess = function () { setResult(true); };
            delReq.onerror = function () { fail(delReq.error || new Error('IDB delete failed.')); };
          };
          getReq.onerror = function () { fail(getReq.error || new Error('IDB get before delete failed.')); };
        });
      },
      listByAccount: function (accountKey) {
        return runTx('readonly', function (store, setResult, fail) {
          var req = (typeof store.index === 'function')
            ? store.index('by_account').getAll(accountKey)
            : store.getAll();
          req.onsuccess = function () {
            var rows = Array.isArray(req.result) ? req.result : [];
            var out = [];
            for (var i = 0; i < rows.length; i++) {
              if (rows[i] && rows[i].accountKey === accountKey) out.push(cloneRecord(rows[i]));
            }
            out.sort(function (a, b) {
              return a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : (a.submissionId < b.submissionId ? -1 : 1);
            });
            setResult(out);
          };
          req.onerror = function () { fail(req.error || new Error('IDB list failed.')); };
        });
      },
      clearAccount: function (accountKey) {
        return runTx('readwrite', function (store, setResult, fail) {
          var req = (typeof store.index === 'function')
            ? store.index('by_account').getAll(accountKey)
            : store.getAll();
          req.onsuccess = function () {
            var rows = Array.isArray(req.result) ? req.result : [];
            var matching = rows.filter(function (r) { return r && r.accountKey === accountKey; });
            var removed = 0;
            if (!matching.length) { setResult(0); return; }
            matching.forEach(function (row) {
              var d = store.delete(row.storageKey || encodeCompoundKey(accountKey, row.submissionId));
              d.onsuccess = function () {
                removed += 1;
                if (removed === matching.length) setResult(removed);
              };
              d.onerror = function () { fail(d.error || new Error('IDB clear failed.')); };
            });
          };
          req.onerror = function () { fail(req.error || new Error('IDB clear list failed.')); };
        });
      },
    };
  }

  function createTurnInQueue(config) {
    var cfg = config || {};
    var originCheck = normalizeDistrictOrigin(cfg.districtOrigin, cfg);
    if (!originCheck.ok) {
      throw Object.assign(new Error(originCheck.message), { code: originCheck.code });
    }
    var pathCheck = normalizeExactPath(cfg.resultPath, 'INVALID_RESULT_PATH_CONFIG');
    if (!pathCheck.ok) {
      throw Object.assign(new Error(pathCheck.message), { code: pathCheck.code });
    }
    var maxUnsent = cfg.maxUnsentPerAccount === undefined ? DEFAULT_MAX_UNSENT_PER_ACCOUNT : cfg.maxUnsentPerAccount;
    if (!Number.isInteger(maxUnsent) || maxUnsent < 1 || maxUnsent > MAX_CONFIGURABLE_QUEUE_CAP) {
      throw Object.assign(new Error('maxUnsentPerAccount must be an integer between 1 and ' + MAX_CONFIGURABLE_QUEUE_CAP + '.'), { code: 'INVALID_QUEUE_CAP' });
    }

    function resolveRecipientPin(teacherPubKey, expectedFp) {
      var fp = '';
      if (expectedFp !== undefined && expectedFp !== null && expectedFp !== '') {
        if (typeof expectedFp !== 'string' || !/^[0-9a-f]{8}$/i.test(expectedFp.trim())) {
          return { ok: false, code: 'INVALID_RECIPIENT_CONFIG', message: 'Expected recipient fingerprint must be 8 hex characters.' };
        }
        fp = expectedFp.trim().toLowerCase();
      }
      var canonicalPub = '';
      if (teacherPubKey !== undefined && teacherPubKey !== null && teacherPubKey !== '') {
        if (typeof teacherPubKey !== 'string') {
          return { ok: false, code: 'INVALID_RECIPIENT_CONFIG', message: 'Teacher public key must be a valid AFPK1 or AFPK2 key.' };
        }
        var parsedPk = parseTeacherPublicKey(teacherPubKey);
        if (!parsedPk) {
          return { ok: false, code: 'INVALID_RECIPIENT_CONFIG', message: 'Teacher public key must be a valid AFPK1 or AFPK2 key.' };
        }
        if (fp && fp !== parsedPk.fingerprint) {
          return { ok: false, code: 'INVALID_RECIPIENT_CONFIG', message: 'Configured fingerprint does not match teacherPublicKey.' };
        }
        fp = parsedPk.fingerprint;
        canonicalPub = parsedPk.publicKey;
      }
      return { ok: true, fingerprint: fp, teacherPublicKey: canonicalPub };
    }

    var queuePin = resolveRecipientPin(cfg.teacherPublicKey, cfg.expectedRecipientFingerprint);
    if (!queuePin.ok) {
      throw Object.assign(new Error(queuePin.message), { code: queuePin.code });
    }

    var coursePins = Object.create(null);
    if (cfg.courseRecipientKeys !== undefined && cfg.courseRecipientKeys !== null) {
      if (!isPlainObject(cfg.courseRecipientKeys)) {
        throw Object.assign(new Error('courseRecipientKeys must be a plain object mapping courseId to teacher key config.'), { code: 'INVALID_RECIPIENT_CONFIG' });
      }
      var cpkDangerous = findDangerousKeys(cfg.courseRecipientKeys, 'courseRecipientKeys', new Set(), []);
      if (cpkDangerous.length) {
        throw Object.assign(new Error('courseRecipientKeys contains unsafe prototype keys.'), { code: 'PROTOTYPE_POLLUTION_BLOCKED' });
      }
      var courseKeyNames = Object.getOwnPropertyNames(cfg.courseRecipientKeys);
      for (var cki = 0; cki < courseKeyNames.length; cki++) {
        var cid = courseKeyNames[cki];
        if (!isSafeIdentifier(cid)) {
          throw Object.assign(new Error('Invalid courseId in courseRecipientKeys.'), { code: 'INVALID_RECIPIENT_CONFIG' });
        }
        var rawEntry = cfg.courseRecipientKeys[cid];
        var pinRes = typeof rawEntry === 'string'
          ? resolveRecipientPin(rawEntry, null)
          : (isPlainObject(rawEntry) ? resolveRecipientPin(rawEntry.teacherPublicKey, rawEntry.expectedRecipientFingerprint) : { ok: false, code: 'INVALID_RECIPIENT_CONFIG', message: 'Invalid course recipient key entry.' });
        if (!pinRes.ok || !pinRes.fingerprint) {
          throw Object.assign(new Error(pinRes.message || 'Each courseRecipientKeys entry requires a valid teacher key or fingerprint.'), { code: pinRes.code || 'INVALID_RECIPIENT_CONFIG' });
        }
        if (queuePin.fingerprint && pinRes.fingerprint !== queuePin.fingerprint) {
          throw Object.assign(new Error('courseRecipientKeys conflicts with queue-pinned teacher key.'), { code: 'RECIPIENT_MISMATCH' });
        }
        coursePins[cid] = Object.freeze({ fingerprint: pinRes.fingerprint, teacherPublicKey: pinRes.teacherPublicKey || undefined });
      }
    }

    var maxEntryAgeMs = null;
    if (cfg.maxEntryAgeMs !== undefined && cfg.maxEntryAgeMs !== null) {
      if (typeof cfg.maxEntryAgeMs !== 'number' || !Number.isFinite(cfg.maxEntryAgeMs) || cfg.maxEntryAgeMs < 1) {
        throw Object.assign(new Error('maxEntryAgeMs must be a positive number.'), { code: 'INVALID_CLOCK_CONFIG' });
      }
      maxEntryAgeMs = cfg.maxEntryAgeMs;
    }
    var maxClockSkewMs = DEFAULT_CLOCK_SKEW_MS;
    if (cfg.maxClockSkewMs !== undefined && cfg.maxClockSkewMs !== null) {
      if (typeof cfg.maxClockSkewMs !== 'number' || !Number.isFinite(cfg.maxClockSkewMs) || cfg.maxClockSkewMs < 0) {
        throw Object.assign(new Error('maxClockSkewMs must be a non-negative number.'), { code: 'INVALID_CLOCK_CONFIG' });
      }
      maxClockSkewMs = cfg.maxClockSkewMs;
    }

    var allowedFragmentParams = Array.isArray(cfg.allowedFragmentParams) && cfg.allowedFragmentParams.length
      ? cfg.allowedFragmentParams.slice() : undefined;
    var store = cfg.store || createMemoryStore(allowedFragmentParams ? { allowedFragmentParams: allowedFragmentParams } : undefined);
    var nowFn = typeof cfg.now === 'function' ? cfg.now : function () { return new Date().toISOString(); };
    var urlConfig = Object.freeze({
      districtOrigin: originCheck.origin,
      resultPath: pathCheck.pathname,
      allowLoopbackHttp: cfg.allowLoopbackHttp === true,
      maxUrlLength: cfg.maxUrlLength,
      allowedFragmentParams: allowedFragmentParams,
      expectedRecipientFingerprint: queuePin.fingerprint || undefined,
      teacherPublicKey: queuePin.teacherPublicKey || undefined,
      recipients: Array.isArray(cfg.recipients) ? cfg.recipients.slice() : undefined,
      districtMultiRecipientApproved: cfg.districtMultiRecipientApproved === true,
      qrCrypto: cfg.qrCrypto || null,
    });

    function buildAuthoritativeUrlConfig(extra) {
      var ex = (extra && typeof extra === 'object') ? extra : {};
      if (ex.districtOrigin !== undefined && ex.districtOrigin !== urlConfig.districtOrigin) {
        return {
          ok: false,
          code: 'ORIGIN_MISMATCH',
          expectedOrigin: urlConfig.districtOrigin,
          actualOrigin: ex.districtOrigin,
          message: 'Per-item or per-call options cannot override queue-pinned districtOrigin.',
        };
      }
      if (ex.resultPath !== undefined && ex.resultPath !== urlConfig.resultPath) {
        return {
          ok: false,
          code: 'PATH_MISMATCH',
          expectedPath: urlConfig.resultPath,
          actualPath: ex.resultPath,
          message: 'Per-item or per-call options cannot override queue-pinned resultPath.',
        };
      }
      if (ex.allowLoopbackHttp !== undefined && ex.allowLoopbackHttp !== urlConfig.allowLoopbackHttp) {
        return {
          ok: false,
          code: 'INVALID_DISTRICT_ORIGIN',
          message: 'Per-item or per-call options cannot override queue-pinned allowLoopbackHttp policy.',
        };
      }
      if (ex.districtMultiRecipientApproved === true && urlConfig.districtMultiRecipientApproved !== true) {
        return {
          ok: false,
          code: 'MULTI_RECIPIENT_NOT_APPROVED',
          message: 'Per-item or per-call options cannot self-approve multi-recipient policy.',
        };
      }
      var extraPin = resolveRecipientPin(ex.teacherPublicKey, ex.expectedRecipientFingerprint);
      if (!extraPin.ok) return extraPin;

      var coursePin = (typeof ex.courseId === 'string' && coursePins[ex.courseId]) ? coursePins[ex.courseId] : null;
      var pinnedFp = urlConfig.expectedRecipientFingerprint || (coursePin ? coursePin.fingerprint : undefined);
      var pinnedPub = urlConfig.teacherPublicKey || (coursePin ? coursePin.teacherPublicKey : undefined);

      var effectiveFp = pinnedFp;
      var effectivePub = pinnedPub;
      if (pinnedFp) {
        if (extraPin.fingerprint && extraPin.fingerprint !== pinnedFp) {
          return {
            ok: false,
            code: 'RECIPIENT_MISMATCH',
            expectedFingerprint: pinnedFp,
            actualFingerprint: extraPin.fingerprint,
            message: 'Per-item or per-call recipient key conflicts with pinned course or queue teacher key.',
          };
        }
        if (pinnedPub && extraPin.teacherPublicKey && extraPin.teacherPublicKey !== pinnedPub) {
          return {
            ok: false,
            code: 'RECIPIENT_MISMATCH',
            expectedFingerprint: pinnedFp,
            actualFingerprint: extraPin.fingerprint,
            message: 'Per-item or per-call teacherPublicKey conflicts with pinned course or queue teacher key.',
          };
        }
      } else if (extraPin.fingerprint) {
        effectiveFp = extraPin.fingerprint;
        effectivePub = extraPin.teacherPublicKey || undefined;
      }

      var effective = {
        districtOrigin: urlConfig.districtOrigin,
        resultPath: urlConfig.resultPath,
        allowLoopbackHttp: urlConfig.allowLoopbackHttp,
        maxUrlLength: urlConfig.maxUrlLength,
        allowedFragmentParams: urlConfig.allowedFragmentParams,
        expectedRecipientFingerprint: effectiveFp,
        teacherPublicKey: effectivePub,
        recipients: Array.isArray(ex.recipients) ? ex.recipients.slice() : urlConfig.recipients,
        districtMultiRecipientApproved: urlConfig.districtMultiRecipientApproved,
        qrCrypto: urlConfig.qrCrypto,
      };
      if (typeof ex.expectedPacketId === 'string' && ex.expectedPacketId.length) {
        effective.expectedPacketId = ex.expectedPacketId;
      }
      return { ok: true, config: effective };
    }

    function validateResultUrlForQueue(resultUrl, extraCfg) {
      var resolvedCfg = buildAuthoritativeUrlConfig(extraCfg);
      if (!resolvedCfg.ok) return resolvedCfg;
      return validateSealedResultUrl(resultUrl, resolvedCfg.config);
    }

    function mapStoreWriteError(err) {
      if (isQuotaExceededError(err)) {
        return {
          ok: false,
          code: 'STORAGE_QUOTA_EXCEEDED',
          evicted: false,
          recovery: RECOVERY_OPTIONS.slice(),
          message: 'Device storage is full. No earlier work was removed. Download the result file or show the sealed QR code to your teacher.',
        };
      }
      if (err && (err.code === 'FORBIDDEN_TOKEN_FIELD' || err.code === 'PLAINTEXT_PERSISTENCE_BLOCKED' || err.code === 'ACCOUNT_MISMATCH' || err.code === 'INVALID_STATE')) {
        return { ok: false, code: err.code, message: err.message };
      }
      return {
        ok: false,
        code: 'STORAGE_WRITE_FAILED',
        evicted: false,
        recovery: RECOVERY_OPTIONS.slice(),
        message: 'Could not save the sealed result to device storage. Download the result file or show the sealed QR code to your teacher.',
      };
    }

    async function enqueue(activeAccountKey, input) {
      if (!isSafeIdentifier(activeAccountKey)) {
        return { ok: false, code: 'INVALID_ACCOUNT_KEY', message: 'A valid opaque accountKey is required.' };
      }
      if (!isPlainObject(input)) {
        return { ok: false, code: 'INVALID_QUEUE_ITEM', message: 'Queue item must be a plain object.' };
      }
      var dangerous = findDangerousKeys(input, '', new Set(), []);
      if (dangerous.length) {
        return {
          ok: false,
          code: 'PROTOTYPE_POLLUTION_BLOCKED',
          fields: dangerous,
          message: 'Refused queue item containing unsafe prototype keys.',
        };
      }
      var tokenCheck = forbidTokenFields(input);
      if (!tokenCheck.ok) return tokenCheck;
      var plaintextCheck = forbidPlaintextResultFields(input);
      if (!plaintextCheck.ok) return plaintextCheck;

      if (input.accountKey !== undefined && input.accountKey !== activeAccountKey) {
        return {
          ok: false,
          code: 'ACCOUNT_MISMATCH',
          message: 'Queue item accountKey does not match the active signed-in account.',
        };
      }
      if (!isSafeIdentifier(input.courseId)) {
        return { ok: false, code: 'MISSING_COURSE_ID', message: 'courseId is required.' };
      }
      if (!isSafeIdentifier(input.courseWorkId)) {
        return { ok: false, code: 'MISSING_COURSEWORK_ID', message: 'Explicit returned Classroom courseWorkId is required.' };
      }
      if (!isSafeIdentifier(input.packetId)) {
        return { ok: false, code: 'MISSING_PACKET_ID', message: 'packetId is required.' };
      }

      var submissionId = input.submissionId === undefined ? generateSubmissionId() : input.submissionId;
      if (!isSafeIdentifier(submissionId)) {
        return { ok: false, code: 'INVALID_SUBMISSION_ID', message: 'submissionId must be a valid opaque identifier.' };
      }

      // Blocker 2: validate exact district origin, exact result path, and sealed envelope BEFORE persistence.
      // Queue-level security policy (origin, path, recipient pin, course pin, multi-recipient approval) stays authoritative.
      var validUrl = validateResultUrlForQueue(input.resultUrl, {
        courseId: input.courseId,
        expectedPacketId: input.packetId,
        expectedRecipientFingerprint: input.expectedRecipientFingerprint,
        teacherPublicKey: input.teacherPublicKey,
        recipients: input.recipients,
        districtMultiRecipientApproved: input.districtMultiRecipientApproved,
      });
      if (!validUrl.ok) return validUrl;

      // Blocker 1: per-submission isolation — never silently overwrite an existing submission with different data.
      var existing = await store.get(activeAccountKey, submissionId);
      if (existing) {
        if (existing.resultUrl === validUrl.resultUrl
          && existing.courseId === input.courseId
          && existing.courseWorkId === input.courseWorkId
          && existing.packetId === input.packetId) {
          return { ok: true, deduplicated: true, entry: existing };
        }
        return {
          ok: false,
          code: 'DUPLICATE_SUBMISSION_ID',
          submissionId: submissionId,
          message: 'A different result is already queued under this submissionId; refusing to overwrite earlier work.',
        };
      }

      // Blocker 3 + Replay/Duplicate-Nonce resistance within the active account:
      var accountEntries = await store.listByAccount(activeAccountKey);
      var unsentCount = 0;
      for (var i = 0; i < accountEntries.length; i++) {
        var row = accountEntries[i];
        if (!row) continue;
        if (row.submissionId !== submissionId) {
          if (row.sealedCode === validUrl.sealedCode) {
            return {
              ok: false,
              code: 'REPLAYED_SEALED_PAYLOAD',
              existingSubmissionId: row.submissionId,
              message: 'This sealed result is already queued under another submissionId.',
            };
          }
          var rowNonce = row.nonceHex;
          var rowEph = row.ephemeralKeyHex;
          if (!rowNonce && typeof row.sealedCode === 'string') {
            var rowEnv = validateSealedEnvelope(row.sealedCode);
            if (rowEnv.ok) {
              rowNonce = rowEnv.nonceHex;
              rowEph = rowEnv.ephemeralKeyHex;
            }
          }
          if (rowNonce && validUrl.nonceHex && rowNonce === validUrl.nonceHex
            && (row.fingerprint === validUrl.fingerprint || (rowEph && rowEph === validUrl.ephemeralKeyHex))) {
            return {
              ok: false,
              code: 'DUPLICATE_ENVELOPE_NONCE',
              existingSubmissionId: row.submissionId,
              nonceHex: validUrl.nonceHex,
              message: 'Refused sealed result reusing an AEAD nonce already queued for this account.',
            };
          }
        }
        if (row.state !== TURN_IN_STATES.TURNED_IN) unsentCount += 1;
      }
      if (unsentCount >= maxUnsent) {
        return {
          ok: false,
          code: 'QUEUE_FULL',
          accountKey: activeAccountKey,
          unsentCount: unsentCount,
          maxUnsent: maxUnsent,
          evicted: false,
          recovery: RECOVERY_OPTIONS.slice(),
          message: 'Your saved turn-in queue is full (' + maxUnsent + ' unsent results). No earlier work was removed. Download the result file or show the sealed QR code to your teacher.',
        };
      }

      var ts = String(nowFn());
      var record = {
        accountKey: activeAccountKey,
        submissionId: submissionId,
        courseId: input.courseId,
        courseWorkId: input.courseWorkId,
        packetId: input.packetId,
        resultUrl: validUrl.resultUrl,
        sealedCode: validUrl.sealedCode,
        fingerprint: validUrl.fingerprint,
        wireVersion: validUrl.wireVersion,
        nonceHex: validUrl.nonceHex,
        ephemeralKeyHex: validUrl.ephemeralKeyHex,
        state: TURN_IN_STATES.SAVED_OFFLINE,
        attempts: 0,
        createdAt: ts,
        updatedAt: ts,
        lastErrorCode: null,
        classroomSubmissionId: null,
        turnedInAt: null,
      };

      var saved;
      try {
        saved = await store.put(activeAccountKey, record);
      } catch (writeErr) {
        return mapStoreWriteError(writeErr);
      }
      return {
        ok: true,
        deduplicated: false,
        unsentCount: unsentCount + 1,
        maxUnsent: maxUnsent,
        entry: saved,
      };
    }

    async function listForAccount(activeAccountKey, opts) {
      if (!isSafeIdentifier(activeAccountKey)) {
        return { ok: false, code: 'INVALID_ACCOUNT_KEY', entries: [] };
      }
      var rows = await store.listByAccount(activeAccountKey);
      var onlyUnsent = !!(opts && opts.onlyUnsent === true);
      var filtered = [];
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        if (!r || r.accountKey !== activeAccountKey) continue;
        if (!VALID_STATES[r.state]) continue;
        if (typeof r.sealedCode !== 'string' || r.sealedCode.indexOf(QR_PREFIX) !== 0) continue;
        if (!forbidTokenFields(r).ok) continue;
        if (onlyUnsent && r.state === TURN_IN_STATES.TURNED_IN) continue;
        filtered.push(cloneRecord(r));
      }
      return { ok: true, accountKey: activeAccountKey, entries: filtered };
    }

    async function getEntry(activeAccountKey, submissionId) {
      if (!isSafeIdentifier(activeAccountKey) || !isSafeIdentifier(submissionId)) return null;
      var rec = await store.get(activeAccountKey, submissionId);
      if (!rec || rec.accountKey !== activeAccountKey) return null;
      if (!VALID_STATES[rec.state]) return null;
      if (typeof rec.sealedCode !== 'string' || rec.sealedCode.indexOf(QR_PREFIX) !== 0) return null;
      if (!forbidTokenFields(rec).ok) return null;
      return cloneRecord(rec);
    }

    async function updateState(activeAccountKey, submissionId, nextState, context) {
      if (!isSafeIdentifier(activeAccountKey)) {
        return { ok: false, code: 'INVALID_ACCOUNT_KEY', message: 'Valid accountKey is required.' };
      }
      if (!isSafeIdentifier(submissionId)) {
        return { ok: false, code: 'INVALID_SUBMISSION_ID', message: 'Valid submissionId is required.' };
      }
      if (context !== undefined && context !== null) {
        if (!isPlainObject(context)) {
          return { ok: false, code: 'INVALID_STATE_CONTEXT', message: 'State transition context must be a plain object.' };
        }
        var ctxDangerous = findDangerousKeys(context, '', new Set(), []);
        if (ctxDangerous.length) {
          return { ok: false, code: 'PROTOTYPE_POLLUTION_BLOCKED', fields: ctxDangerous, message: 'Refused transition context containing unsafe prototype keys.' };
        }
        var ctxTokenCheck = forbidTokenFields(context);
        if (!ctxTokenCheck.ok) return ctxTokenCheck;
      }
      var current = await store.get(activeAccountKey, submissionId);
      if (!current) {
        return { ok: false, code: 'ENTRY_NOT_FOUND', message: 'No queued submission found for this signed-in account.' };
      }
      if (current.accountKey !== activeAccountKey) {
        return { ok: false, code: 'ACCOUNT_MISMATCH', message: 'Refused to modify another account\'s queued submission.' };
      }
      var ctx = Object.assign({}, context || {}, {
        activeAccountKey: activeAccountKey,
        entryAccountKey: current.accountKey,
        expectedCourseId: current.courseId,
        expectedCourseWorkId: current.courseWorkId,
      });
      var check = transitionTurnInState(current.state, nextState, ctx);
      if (!check.ok) return check;

      var ts = String(nowFn());
      var updated = Object.assign({}, current, {
        state: nextState,
        updatedAt: ts,
        attempts: nextState === TURN_IN_STATES.SUBMITTING ? (current.attempts + 1) : current.attempts,
        lastErrorCode: ctx.errorCode ? String(ctx.errorCode) : (nextState === TURN_IN_STATES.TURNED_IN ? null : current.lastErrorCode),
        classroomSubmissionId: (ctx.classroomConfirmation && ctx.classroomConfirmation.classroomSubmissionId)
          ? String(ctx.classroomConfirmation.classroomSubmissionId)
          : current.classroomSubmissionId,
        turnedInAt: nextState === TURN_IN_STATES.TURNED_IN
          ? String((ctx.classroomConfirmation && ctx.classroomConfirmation.confirmedAt) || ts)
          : current.turnedInAt,
      });
      var persisted;
      try {
        persisted = await store.put(activeAccountKey, updated);
      } catch (writeErr) {
        return mapStoreWriteError(writeErr);
      }
      return { ok: true, entry: persisted };
    }

    async function removeEntry(activeAccountKey, submissionId) {
      if (!isSafeIdentifier(activeAccountKey) || !isSafeIdentifier(submissionId)) {
        return { ok: false, code: 'INVALID_IDENTIFIER', removed: false };
      }
      var removed = await store.delete(activeAccountKey, submissionId);
      return { ok: true, removed: !!removed };
    }

    async function clearAccount(activeAccountKey) {
      if (!isSafeIdentifier(activeAccountKey)) {
        return { ok: false, code: 'INVALID_ACCOUNT_KEY', removed: 0 };
      }
      var removed = await store.clearAccount(activeAccountKey);
      return { ok: true, removed: removed };
    }

    return {
      config: Object.freeze({
        districtOrigin: originCheck.origin,
        resultPath: pathCheck.pathname,
        allowLoopbackHttp: urlConfig.allowLoopbackHttp,
        allowedFragmentParams: urlConfig.allowedFragmentParams ? Object.freeze(urlConfig.allowedFragmentParams.slice()) : undefined,
        maxUnsentPerAccount: maxUnsent,
        maxEntryAgeMs: maxEntryAgeMs,
        maxClockSkewMs: maxClockSkewMs,
      }),
      enqueue: enqueue,
      listForAccount: listForAccount,
      getEntry: getEntry,
      updateState: updateState,
      removeEntry: removeEntry,
      clearAccount: clearAccount,
      validateResultUrl: validateResultUrlForQueue,
      now: nowFn,
    };
  }

  // ---- User-Initiated Retry State Machine & Dedupe Turn-In Orchestrator ----

  function transitionTurnInState(currentState, nextState, context) {
    var ctx = context || {};
    if (!VALID_STATES[currentState] || !VALID_STATES[nextState]) {
      return { ok: false, code: 'INVALID_STATE', message: 'Unknown turn-in state.' };
    }
    if (ctx.entryAccountKey && ctx.activeAccountKey && ctx.entryAccountKey !== ctx.activeAccountKey) {
      return {
        ok: false,
        code: 'ACCOUNT_MISMATCH',
        message: 'Cannot retry or transition a queued result that belongs to another signed-in account.',
      };
    }

    if (currentState === TURN_IN_STATES.TURNED_IN) {
      if (nextState === TURN_IN_STATES.TURNED_IN) {
        return { ok: true, state: TURN_IN_STATES.TURNED_IN, unchanged: true };
      }
      if (ctx.explicitTeacherAndStudentOverride === true) {
        return { ok: true, state: nextState, overridden: true };
      }
      return {
        ok: false,
        code: 'ALREADY_TURNED_IN',
        message: 'Keep the first confirmed turn-in unless the teacher and student explicitly choose otherwise.',
      };
    }

    if (nextState === TURN_IN_STATES.SUBMITTING) {
      if (currentState !== TURN_IN_STATES.SAVED_OFFLINE && currentState !== TURN_IN_STATES.NEEDS_USER_SIGNIN) {
        return { ok: false, code: 'INVALID_TRANSITION', message: 'Cannot start submitting from state "' + currentState + '".' };
      }
      if (ctx.userInitiated !== true) {
        return {
          ok: false,
          code: 'USER_ACTION_REQUIRED',
          message: 'Turning in or retrying saved work requires an explicit user action.',
        };
      }
      if (currentState === TURN_IN_STATES.NEEDS_USER_SIGNIN && ctx.freshTokenAcquired !== true) {
        return {
          ok: false,
          code: 'NEEDS_USER_SIGNIN',
          actionLabel: 'Turn in my saved work',
          message: 'A new user-initiated sign-in is required before retrying turn-in.',
        };
      }
      return { ok: true, state: TURN_IN_STATES.SUBMITTING };
    }

    if (nextState === TURN_IN_STATES.TURNED_IN) {
      if (currentState !== TURN_IN_STATES.SUBMITTING) {
        return {
          ok: false,
          code: 'INVALID_TRANSITION',
          message: 'A submission can enter "turned-in" only after an active submitting attempt receives Classroom confirmation.',
        };
      }
      var conf = ctx.classroomConfirmation;
      if (!conf || typeof conf !== 'object'
        || conf.confirmed !== true
        || conf.state !== 'TURNED_IN'
        || !isSafeIdentifier(conf.classroomSubmissionId)) {
        return {
          ok: false,
          code: 'TURN_IN_UNCONFIRMED',
          message: 'Show "Turned in" only after Google Classroom explicitly confirms state=TURNED_IN.',
        };
      }
      if (ctx.expectedCourseId && conf.courseId && conf.courseId !== ctx.expectedCourseId) {
        return { ok: false, code: 'COURSE_MISMATCH', message: 'Classroom confirmation courseId mismatch.' };
      }
      if (ctx.expectedCourseWorkId && conf.courseWorkId && conf.courseWorkId !== ctx.expectedCourseWorkId) {
        return { ok: false, code: 'COURSEWORK_MISMATCH', message: 'Classroom confirmation courseWorkId mismatch.' };
      }
      return { ok: true, state: TURN_IN_STATES.TURNED_IN };
    }

    if (nextState === TURN_IN_STATES.NEEDS_USER_SIGNIN) {
      if (currentState === TURN_IN_STATES.SAVED_OFFLINE || currentState === TURN_IN_STATES.SUBMITTING || currentState === TURN_IN_STATES.NEEDS_USER_SIGNIN) {
        return { ok: true, state: TURN_IN_STATES.NEEDS_USER_SIGNIN, actionLabel: 'Turn in my saved work' };
      }
    }

    if (nextState === TURN_IN_STATES.SAVED_OFFLINE) {
      if (currentState === TURN_IN_STATES.SUBMITTING || currentState === TURN_IN_STATES.NEEDS_USER_SIGNIN || currentState === TURN_IN_STATES.SAVED_OFFLINE) {
        return { ok: true, state: TURN_IN_STATES.SAVED_OFFLINE };
      }
    }

    return { ok: false, code: 'INVALID_TRANSITION', message: 'Invalid turn-in transition from "' + currentState + '" to "' + nextState + '".' };
  }

  function getTurnInDisplayStatus(state) {
    if (state === TURN_IN_STATES.TURNED_IN) {
      return { state: state, showTurnedIn: true, requiresUserAction: false, actionLabel: null, label: 'Turned in' };
    }
    if (state === TURN_IN_STATES.NEEDS_USER_SIGNIN) {
      return {
        state: state,
        showTurnedIn: false,
        requiresUserAction: true,
        actionLabel: 'Turn in my saved work',
        label: 'Sign in needed to turn in saved work',
      };
    }
    if (state === TURN_IN_STATES.SUBMITTING) {
      return { state: state, showTurnedIn: false, requiresUserAction: false, actionLabel: null, label: 'Turning in saved work...' };
    }
    return {
      state: TURN_IN_STATES.SAVED_OFFLINE,
      showTurnedIn: false,
      requiresUserAction: false,
      actionLabel: 'Turn in my saved work',
      label: 'Saved on this device (not turned in yet)',
    };
  }

  function isAuthExpiredError(err) {
    if (!err || typeof err !== 'object') return false;
    return err.code === 'AUTH_EXPIRED' || err.code === 'TOKEN_EXPIRED' || err.status === 401 || err.status === 403;
  }

  function listAttachmentUrls(remoteSubmission) {
    var urls = [];
    if (!remoteSubmission || typeof remoteSubmission !== 'object') return urls;
    var list = Array.isArray(remoteSubmission.attachments)
      ? remoteSubmission.attachments
      : (remoteSubmission.assignmentSubmission && Array.isArray(remoteSubmission.assignmentSubmission.attachments)
        ? remoteSubmission.assignmentSubmission.attachments
        : []);
    for (var i = 0; i < list.length; i++) {
      var u = getMaterialUrl(list[i]);
      if (u) urls.push(u);
    }
    return urls;
  }

  // Executes a single user-initiated turn-in / retry using an injected Classroom adapter (zero built-in network).
  // Always verifies account ownership, re-validates origin/path/sealed payload, reads remote submission BEFORE
  // retrying (dedupe), keeps prior confirmed turn-ins intact, and marks 'turned-in' only after explicit confirmation.
  async function runUserInitiatedTurnIn(options) {
    var opts = options || {};
    if (opts.userInitiated !== true) {
      return {
        ok: false,
        code: 'USER_ACTION_REQUIRED',
        message: 'Background or automatic retry is forbidden; require a visible user action ("Turn in my saved work").',
      };
    }
    // Reject accidental token fields passed anywhere in options (tokens stay inside caller adapter closure, never here).
    var optInspect = Object.create(null);
    var optKeys = Object.getOwnPropertyNames(opts);
    for (var okIdx = 0; okIdx < optKeys.length; okIdx++) {
      var okName = optKeys[okIdx];
      if (okName === 'queue' || okName === 'adapter') continue;
      if (typeof opts[okName] === 'function') continue;
      optInspect[okName] = opts[okName];
    }
    var optCheck = forbidTokenFields(optInspect);
    if (!optCheck.ok) return optCheck;

    if (!opts.queue || typeof opts.queue.getEntry !== 'function') {
      return { ok: false, code: 'INVALID_QUEUE', message: 'A turn-in queue instance is required.' };
    }
    if (!isSafeIdentifier(opts.activeAccountKey)) {
      return { ok: false, code: 'INVALID_ACCOUNT_KEY', message: 'Active signed-in accountKey is required.' };
    }
    if (!isSafeIdentifier(opts.submissionId)) {
      return { ok: false, code: 'INVALID_SUBMISSION_ID', message: 'submissionId is required.' };
    }

    var entry = await opts.queue.getEntry(opts.activeAccountKey, opts.submissionId);
    if (!entry) {
      return {
        ok: false,
        code: 'ENTRY_NOT_FOUND_OR_WRONG_ACCOUNT',
        message: 'No queued submission matches this submissionId for the currently signed-in account.',
      };
    }
    if (entry.accountKey !== opts.activeAccountKey) {
      return {
        ok: false,
        code: 'ACCOUNT_MISMATCH',
        message: 'Refused to send a previous user\'s queued work.',
      };
    }

    if (opts.expectedCourseId !== undefined && entry.courseId !== opts.expectedCourseId) {
      return {
        ok: false,
        code: 'COURSE_MISMATCH',
        expectedCourseId: opts.expectedCourseId,
        actualCourseId: entry.courseId,
        message: 'Queued submission belongs to a different Classroom course.',
      };
    }
    if (opts.expectedCourseWorkId !== undefined && entry.courseWorkId !== opts.expectedCourseWorkId) {
      return {
        ok: false,
        code: 'COURSEWORK_MISMATCH',
        expectedCourseWorkId: opts.expectedCourseWorkId,
        actualCourseWorkId: entry.courseWorkId,
        message: 'Queued submission belongs to a different Classroom assignment.',
      };
    }
    if (opts.expectedPacketId !== undefined && entry.packetId !== opts.expectedPacketId) {
      return {
        ok: false,
        code: 'PACKET_ID_MISMATCH',
        expectedPacketId: opts.expectedPacketId,
        actualPacketId: entry.packetId,
        message: 'Queued submission belongs to a different packet.',
      };
    }

    // Optional queue entry expiry / clock-skew boundary check.
    var effectiveMaxAgeMs = opts.maxEntryAgeMs !== undefined
      ? opts.maxEntryAgeMs
      : (opts.queue.config && opts.queue.config.maxEntryAgeMs != null ? opts.queue.config.maxEntryAgeMs : null);
    if (effectiveMaxAgeMs !== null || opts.enforceClockSkew === true || opts.maxClockSkewMs !== undefined) {
      var nowClockRaw = opts.now !== undefined
        ? (typeof opts.now === 'function' ? opts.now() : opts.now)
        : (typeof opts.queue.now === 'function' ? opts.queue.now() : Date.now());
      var nowClockMs = parseTimestampMs(nowClockRaw);
      var entryCreatedMs = parseTimestampMs(entry.createdAt);
      if (nowClockMs === null || entryCreatedMs === null) {
        return {
          ok: false,
          code: 'INVALID_TIMESTAMP',
          recovery: RECOVERY_OPTIONS.slice(),
          message: 'Queued submission carries an invalid creation timestamp.',
        };
      }
      var effectiveSkewMs = opts.maxClockSkewMs !== undefined
        ? opts.maxClockSkewMs
        : (opts.queue.config && typeof opts.queue.config.maxClockSkewMs === 'number' ? opts.queue.config.maxClockSkewMs : DEFAULT_CLOCK_SKEW_MS);
      if (entryCreatedMs > nowClockMs + effectiveSkewMs) {
        return {
          ok: false,
          code: 'CLOCK_SKEW_FUTURE',
          recovery: RECOVERY_OPTIONS.slice(),
          message: 'Queued submission timestamp exceeds permitted future clock skew.',
        };
      }
      if (effectiveMaxAgeMs !== null && (nowClockMs - entryCreatedMs) > effectiveMaxAgeMs) {
        return {
          ok: false,
          code: 'SUBMISSION_EXPIRED',
          recovery: RECOVERY_OPTIONS.slice(),
          message: 'Queued submission has expired; download the file or show the sealed QR code to your teacher.',
        };
      }
    }

    // Re-validate origin, path, and sealed envelope before any Classroom call (Blocker 2 defense-in-depth).
    // Only pass defined per-call recipient fields so queue-pinned and course-pinned recipient keys can never be clobbered.
    var recheckCfg = { courseId: entry.courseId, expectedPacketId: entry.packetId };
    if (opts.expectedRecipientFingerprint !== undefined) recheckCfg.expectedRecipientFingerprint = opts.expectedRecipientFingerprint;
    if (opts.teacherPublicKey !== undefined) recheckCfg.teacherPublicKey = opts.teacherPublicKey;
    var urlValid = opts.queue.validateResultUrl(entry.resultUrl, recheckCfg);
    if (!urlValid.ok) return urlValid;
    if (urlValid.fingerprint !== entry.fingerprint || urlValid.sealedCode !== entry.sealedCode) {
      return {
        ok: false,
        code: 'TAMPERED_QUEUE_ENTRY',
        message: 'Stored queue metadata does not match the validated sealed result URL.',
      };
    }

    // Optional Blocker 4 coursework binding check before sending.
    if (opts.courseWorkItems || opts.courseWork) {
      var cwRes = resolveCourseWorkMaterial({
        courseId: entry.courseId,
        courseWorkId: entry.courseWorkId,
        packetId: entry.packetId,
        districtOrigin: opts.queue.config.districtOrigin,
        lessonPath: opts.lessonPath || opts.queue.config.resultPath,
        allowLoopbackHttp: opts.allowLoopbackHttp === true || !!(opts.queue.config && opts.queue.config.allowLoopbackHttp === true),
        courseWorkItems: opts.courseWorkItems,
        courseWork: opts.courseWork,
        rejectCrossCourseworkCollisions: opts.rejectCrossCourseworkCollisions === true,
      });
      if (!cwRes.ok) return cwRes;
    }

    if (entry.state === TURN_IN_STATES.TURNED_IN && opts.explicitTeacherAndStudentOverride !== true) {
      return {
        ok: true,
        deduped: true,
        alreadyTurnedIn: true,
        state: TURN_IN_STATES.TURNED_IN,
        display: getTurnInDisplayStatus(TURN_IN_STATES.TURNED_IN),
        entry: entry,
      };
    }

    if (opts.hasValidSession === false) {
      var needRes = await opts.queue.updateState(opts.activeAccountKey, entry.submissionId, TURN_IN_STATES.NEEDS_USER_SIGNIN, {
        errorCode: 'TOKEN_EXPIRED',
      });
      return {
        ok: false,
        code: 'NEEDS_USER_SIGNIN',
        state: TURN_IN_STATES.NEEDS_USER_SIGNIN,
        actionLabel: 'Turn in my saved work',
        display: getTurnInDisplayStatus(TURN_IN_STATES.NEEDS_USER_SIGNIN),
        entry: needRes.ok ? needRes.entry : entry,
        message: 'Sign in again and click "Turn in my saved work" to submit your saved result.',
      };
    }

    var adapter = opts.adapter;
    if (!adapter || typeof adapter.readSubmission !== 'function'
      || typeof adapter.attachResult !== 'function'
      || typeof adapter.turnIn !== 'function') {
      return { ok: false, code: 'INVALID_ADAPTER', message: 'Classroom adapter requires readSubmission, attachResult, and turnIn methods.' };
    }

    if (entry.state === TURN_IN_STATES.SUBMITTING && opts.userInitiated === true && opts.recoverInterruptedSubmitting !== false) {
      var recovered = await opts.queue.updateState(opts.activeAccountKey, entry.submissionId, TURN_IN_STATES.SAVED_OFFLINE, {
        errorCode: 'INTERRUPTED_SUBMIT_RECOVERED',
      });
      if (!recovered.ok) return recovered;
      entry = recovered.entry;
    }

    var freshTokenOk = entry.state === TURN_IN_STATES.NEEDS_USER_SIGNIN
      ? (opts.freshTokenAcquired === true || (opts.hasValidSession === true && opts.freshTokenAcquired !== false))
      : (opts.freshTokenAcquired !== false);
    var startSub = await opts.queue.updateState(opts.activeAccountKey, entry.submissionId, TURN_IN_STATES.SUBMITTING, {
      userInitiated: true,
      freshTokenAcquired: freshTokenOk,
      explicitTeacherAndStudentOverride: opts.explicitTeacherAndStudentOverride === true,
    });
    if (!startSub.ok) return startSub;

    // 1. Read remote Classroom submission BEFORE attaching or retrying (dedupe after interrupted request).
    var remote;
    try {
      remote = await adapter.readSubmission({
        accountKey: opts.activeAccountKey,
        courseId: entry.courseId,
        courseWorkId: entry.courseWorkId,
        submissionId: entry.submissionId,
      });
    } catch (readErr) {
      if (isAuthExpiredError(readErr)) {
        var authHold = await opts.queue.updateState(opts.activeAccountKey, entry.submissionId, TURN_IN_STATES.NEEDS_USER_SIGNIN, {
          errorCode: 'AUTH_EXPIRED',
        });
        return {
          ok: false,
          code: 'NEEDS_USER_SIGNIN',
          state: TURN_IN_STATES.NEEDS_USER_SIGNIN,
          actionLabel: 'Turn in my saved work',
          display: getTurnInDisplayStatus(TURN_IN_STATES.NEEDS_USER_SIGNIN),
          entry: authHold.ok ? authHold.entry : startSub.entry,
          message: 'Session expired before reading the submission. Click "Turn in my saved work" to sign in and retry.',
        };
      }
      var netHold = await opts.queue.updateState(opts.activeAccountKey, entry.submissionId, TURN_IN_STATES.SAVED_OFFLINE, {
        errorCode: 'READ_SUBMISSION_FAILED',
      });
      return {
        ok: false,
        code: 'RETRY_LATER',
        state: TURN_IN_STATES.SAVED_OFFLINE,
        recovery: RECOVERY_OPTIONS.slice(),
        display: getTurnInDisplayStatus(TURN_IN_STATES.SAVED_OFFLINE),
        entry: netHold.ok ? netHold.entry : startSub.entry,
        message: 'Could not read Classroom submission status. Your result remains saved safely on this device.',
      };
    }

    if (!remote || typeof remote !== 'object'
      || findDangerousKeys(remote, '', new Set(), []).length > 0
      || !forbidTokenFields(remote).ok
      || !isSafeIdentifier(remote.id)) {
      var badRemote = await opts.queue.updateState(opts.activeAccountKey, entry.submissionId, TURN_IN_STATES.SAVED_OFFLINE, {
        errorCode: 'INVALID_REMOTE_SUBMISSION',
      });
      return {
        ok: false,
        code: 'INVALID_REMOTE_SUBMISSION',
        state: TURN_IN_STATES.SAVED_OFFLINE,
        display: getTurnInDisplayStatus(TURN_IN_STATES.SAVED_OFFLINE),
        entry: badRemote.ok ? badRemote.entry : startSub.entry,
        message: 'Classroom did not return a valid student submission identifier.',
      };
    }

    var attachedUrls = listAttachmentUrls(remote);
    var alreadyAttached = attachedUrls.indexOf(entry.resultUrl) >= 0;

    // If Classroom already shows TURNED_IN:
    if (remote.state === 'TURNED_IN') {
      if (alreadyAttached) {
        var dedupedDone = await opts.queue.updateState(opts.activeAccountKey, entry.submissionId, TURN_IN_STATES.TURNED_IN, {
          classroomConfirmation: {
            confirmed: true,
            state: 'TURNED_IN',
            classroomSubmissionId: remote.id,
            courseId: entry.courseId,
            courseWorkId: entry.courseWorkId,
            confirmedAt: remote.updateTime || undefined,
          },
        });
        return {
          ok: true,
          deduped: true,
          dedupedAttachment: true,
          alreadyTurnedIn: true,
          state: TURN_IN_STATES.TURNED_IN,
          display: getTurnInDisplayStatus(TURN_IN_STATES.TURNED_IN),
          entry: dedupedDone.ok ? dedupedDone.entry : startSub.entry,
        };
      }
      if (opts.explicitTeacherAndStudentOverride !== true) {
        var keepFirst = await opts.queue.updateState(opts.activeAccountKey, entry.submissionId, TURN_IN_STATES.SAVED_OFFLINE, {
          errorCode: 'PRIOR_TURN_IN_EXISTS',
        });
        return {
          ok: false,
          code: 'PRIOR_TURN_IN_EXISTS',
          state: TURN_IN_STATES.SAVED_OFFLINE,
          recovery: RECOVERY_OPTIONS.slice(),
          display: getTurnInDisplayStatus(TURN_IN_STATES.SAVED_OFFLINE),
          entry: keepFirst.ok ? keepFirst.entry : startSub.entry,
          message: 'This assignment already has a confirmed turn-in. Keeping the first turn-in unless the teacher and student explicitly choose otherwise.',
        };
      }
    }

    // 2. Attach sealed result link ONLY if not already attached (prevents duplicate attachments after interrupted request).
    if (!alreadyAttached) {
      try {
        var attachRes = await adapter.attachResult({
          accountKey: opts.activeAccountKey,
          courseId: entry.courseId,
          courseWorkId: entry.courseWorkId,
          classroomSubmissionId: remote.id,
          resultUrl: entry.resultUrl,
        });
        if (!attachRes || attachRes.ok === false) {
          throw Object.assign(new Error('Attachment failed.'), { code: (attachRes && attachRes.code) || 'ATTACH_FAILED' });
        }
      } catch (attachErr) {
        if (isAuthExpiredError(attachErr)) {
          var aHold = await opts.queue.updateState(opts.activeAccountKey, entry.submissionId, TURN_IN_STATES.NEEDS_USER_SIGNIN, {
            errorCode: 'AUTH_EXPIRED',
          });
          return {
            ok: false,
            code: 'NEEDS_USER_SIGNIN',
            state: TURN_IN_STATES.NEEDS_USER_SIGNIN,
            actionLabel: 'Turn in my saved work',
            display: getTurnInDisplayStatus(TURN_IN_STATES.NEEDS_USER_SIGNIN),
            entry: aHold.ok ? aHold.entry : startSub.entry,
            message: 'Session expired during attachment. Click "Turn in my saved work" to sign in and retry safely.',
          };
        }
        var aNet = await opts.queue.updateState(opts.activeAccountKey, entry.submissionId, TURN_IN_STATES.SAVED_OFFLINE, {
          errorCode: 'ATTACH_INTERRUPTED',
        });
        return {
          ok: false,
          code: 'RETRY_LATER',
          state: TURN_IN_STATES.SAVED_OFFLINE,
          recovery: RECOVERY_OPTIONS.slice(),
          display: getTurnInDisplayStatus(TURN_IN_STATES.SAVED_OFFLINE),
          entry: aNet.ok ? aNet.entry : startSub.entry,
          message: 'Attachment was interrupted. Your work is still saved; retrying will check Classroom first to avoid duplicates.',
        };
      }
    }

    // 3. Call Classroom turnIn and mark 'turned-in' ONLY upon explicit confirmation.
    var turnInRes;
    try {
      turnInRes = await adapter.turnIn({
        accountKey: opts.activeAccountKey,
        courseId: entry.courseId,
        courseWorkId: entry.courseWorkId,
        classroomSubmissionId: remote.id,
      });
    } catch (turnErr) {
      if (isAuthExpiredError(turnErr)) {
        var tHold = await opts.queue.updateState(opts.activeAccountKey, entry.submissionId, TURN_IN_STATES.NEEDS_USER_SIGNIN, {
          errorCode: 'AUTH_EXPIRED',
        });
        return {
          ok: false,
          code: 'NEEDS_USER_SIGNIN',
          state: TURN_IN_STATES.NEEDS_USER_SIGNIN,
          actionLabel: 'Turn in my saved work',
          display: getTurnInDisplayStatus(TURN_IN_STATES.NEEDS_USER_SIGNIN),
          entry: tHold.ok ? tHold.entry : startSub.entry,
          message: 'Session expired before turn-in confirmation. Click "Turn in my saved work" to finish safely.',
        };
      }
      var tNet = await opts.queue.updateState(opts.activeAccountKey, entry.submissionId, TURN_IN_STATES.SAVED_OFFLINE, {
        errorCode: 'TURN_IN_INTERRUPTED',
      });
      return {
        ok: false,
        code: 'RETRY_LATER',
        state: TURN_IN_STATES.SAVED_OFFLINE,
        recovery: RECOVERY_OPTIONS.slice(),
        display: getTurnInDisplayStatus(TURN_IN_STATES.SAVED_OFFLINE),
        entry: tNet.ok ? tNet.entry : startSub.entry,
        message: 'Turn-in was interrupted before confirmation. Your work remains saved; retry will dedupe before resending.',
      };
    }

    var badTurnInShape = !turnInRes || typeof turnInRes !== 'object'
      || findDangerousKeys(turnInRes, '', new Set(), []).length > 0
      || !forbidTokenFields(turnInRes).ok;
    var confirmation = !badTurnInShape ? {
      confirmed: turnInRes.confirmed === true && turnInRes.state === 'TURNED_IN',
      state: turnInRes.state,
      classroomSubmissionId: turnInRes.classroomSubmissionId || remote.id,
      courseId: turnInRes.courseId || entry.courseId,
      courseWorkId: turnInRes.courseWorkId || entry.courseWorkId,
      confirmedAt: turnInRes.confirmedAt || undefined,
    } : null;

    if (!confirmation || confirmation.confirmed !== true || confirmation.classroomSubmissionId !== remote.id) {
      var unconf = await opts.queue.updateState(opts.activeAccountKey, entry.submissionId, TURN_IN_STATES.SAVED_OFFLINE, {
        errorCode: 'TURN_IN_UNCONFIRMED',
      });
      return {
        ok: false,
        code: 'TURN_IN_UNCONFIRMED',
        state: TURN_IN_STATES.SAVED_OFFLINE,
        recovery: RECOVERY_OPTIONS.slice(),
        display: getTurnInDisplayStatus(TURN_IN_STATES.SAVED_OFFLINE),
        entry: unconf.ok ? unconf.entry : startSub.entry,
        message: 'Google Classroom did not confirm TURNED_IN. Not displaying "Turned in".',
      };
    }

    var finalized = await opts.queue.updateState(opts.activeAccountKey, entry.submissionId, TURN_IN_STATES.TURNED_IN, {
      classroomConfirmation: confirmation,
    });
    if (!finalized.ok) return finalized;

    return {
      ok: true,
      deduped: false,
      dedupedAttachment: alreadyAttached,
      alreadyTurnedIn: false,
      state: TURN_IN_STATES.TURNED_IN,
      display: getTurnInDisplayStatus(TURN_IN_STATES.TURNED_IN),
      entry: finalized.entry,
    };
  }

  var api = Object.freeze({
    VERSION: '1.0.0',
    DEFAULT_MAX_UNSENT_PER_ACCOUNT: DEFAULT_MAX_UNSENT_PER_ACCOUNT,
    DEFAULT_MAX_SEALED_CODE_LENGTH: DEFAULT_MAX_SEALED_CODE_LENGTH,
    DEFAULT_PLAYER_CACHE_PREFIX: DEFAULT_PLAYER_CACHE_PREFIX,
    DEFAULT_MAX_STREAM_BYTES: DEFAULT_MAX_STREAM_BYTES,
    RECOVERY_OPTIONS: RECOVERY_OPTIONS,
    TURN_IN_STATES: TURN_IN_STATES,
    safeJsonReviver: safeJsonReviver,
    safeJsonParse: safeJsonParse,
    forbidTokenFields: forbidTokenFields,
    forbidPlaintextResultFields: forbidPlaintextResultFields,
    stripTokenFields: stripTokenFields,
    parseTeacherPublicKey: parseTeacherPublicKey,
    getAllowedMailboxDomain: getAllowedMailboxDomain,
    validateMailboxEndpoint: validateMailboxEndpoint,
    normalizeDistrictOrigin: normalizeDistrictOrigin,
    validateSealedEnvelope: validateSealedEnvelope,
    validateSealedResultUrl: validateSealedResultUrl,
    verifyOpenedSealedResult: verifyOpenedSealedResult,
    validatePracticeLesson: validatePracticeLesson,
    readBoundedStream: readBoundedStream,
    resolveCourseWorkMaterial: resolveCourseWorkMaterial,
    pruneOwnedPlayerCaches: pruneOwnedPlayerCaches,
    validatePlayerServiceWorkerScope: validatePlayerServiceWorkerScope,
    createMemoryStore: createMemoryStore,
    createIndexedDbStore: createIndexedDbStore,
    createTurnInQueue: createTurnInQueue,
    transitionTurnInState: transitionTurnInState,
    getTurnInDisplayStatus: getTurnInDisplayStatus,
    runUserInitiatedTurnIn: runUserInitiatedTurnIn,
  });

  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.AlloPacketClassroomTurnIn = api;
})(typeof window === 'object' ? window : globalThis);
