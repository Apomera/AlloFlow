// Zero-network authenticated encryption + QR encoder for AlloFlow Packets (AFPK1 / AFQR1).
// One plain script for browser pages (window.AlloPacketQrCrypto) and Node (module.exports).
// No imports, no network, no cookies, no storage, no external libraries.
//
// Primitives (all IETF RFC standards, pure JS so they work identically on file://, sandboxed frames, and HTTPS):
//   - X25519 Diffie-Hellman key agreement (RFC 7748)
//   - HKDF-SHA-256 key derivation (RFC 5869) with transcript binding (ephemeralPub || teacherPub || nonce)
//   - ChaCha20-Poly1305 AEAD (RFC 8439) with AAD ("AFQR1|" + teacherKeyFingerprint)
//   - RFC 4648 Base32 payload ("AFQR1:<A-Z2-7>") for ISO 18004 QR Alphanumeric Mode (not a URL)
//   - Pure-JS ISO 18004 QR matrix & 1-bit PNG renderer (Versions 1-30, EC level L, zero innerHTML, zero URLs)
(function (root) {
  'use strict';

  // Self-contained student-side runtime (encryption + ISO 18004 QR SVG only; no decryption).
  // Serialized via Function.prototype.toString() ONLY into packets that opt into a teacher QR public key.
  function buildStudentQrRuntime(host) {
    var PK_PREFIX = 'AFPK1.';
    var PK2_PREFIX = 'AFPK2.';
    var HKDF_INFO2 = 'alloflow-packet-qr-v2';
    var QR_PREFIX = 'AFQR1:';
    var HKDF_INFO = 'alloflow-packet-qr-v1';
    var MAX_QR_PLAINTEXT = 1050;
    // 2026-11-28: once a result needs compaction (level >= 1), keep truncated payloads <= 680 B (~Version 17)
    // so 45-56 blank Maze checks scan reliably on 720p Chromebook webcams instead of jumping to Version 24-25.
    var SCAN_QR_PLAINTEXT = 680;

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
    function randomBytes(n) {
      var buf = new Uint8Array(n);
      var c = (host && host.crypto) || (typeof crypto !== 'undefined' ? crypto : null);
      if (!c || typeof c.getRandomValues !== 'function') throw new Error('Secure random generator is unavailable in this browser.');
      c.getRandomValues(buf);
      return buf;
    }
    function toHex(bytes) {
      var out = '';
      for (var i = 0; i < bytes.length; i++) out += (bytes[i] < 16 ? '0' : '') + bytes[i].toString(16);
      return out;
    }

    var B64U = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
    function toBase64Url(bytes) {
      var out = '', i = 0, n = bytes.length;
      for (; i + 2 < n; i += 3) {
        var v = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];
        out += B64U[(v >> 18) & 63] + B64U[(v >> 12) & 63] + B64U[(v >> 6) & 63] + B64U[v & 63];
      }
      if (i < n) {
        var v1 = bytes[i] << 16;
        if (i + 1 < n) v1 |= bytes[i + 1] << 8;
        out += B64U[(v1 >> 18) & 63] + B64U[(v1 >> 12) & 63] + (i + 1 < n ? B64U[(v1 >> 6) & 63] : '');
      }
      return out;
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
      return out;
    }
    var B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    function toBase32(bytes) {
      var out = '', bits = 0, held = 0;
      for (var i = 0; i < bytes.length; i++) {
        held = (held << 8) | bytes[i];
        bits += 8;
        while (bits >= 5) { bits -= 5; out += B32[(held >> bits) & 31]; }
      }
      if (bits > 0) out += B32[(held << (5 - bits)) & 31];
      return out;
    }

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
    function hmacSha256(key, msg) {
      var k = key.length > 64 ? sha256(key) : key;
      var ipad = new Uint8Array(64), opad = new Uint8Array(64);
      for (var i = 0; i < 64; i++) { var kb = i < k.length ? k[i] : 0; ipad[i] = kb ^ 0x36; opad[i] = kb ^ 0x5c; }
      return sha256(concatBytes([opad, sha256(concatBytes([ipad, msg]))]));
    }
    function hkdfSha256(ikm, salt, info, len) {
      var s = salt && salt.length ? salt : new Uint8Array(32);
      var prk = hmacSha256(s, ikm);
      var n = Math.ceil(len / 32), out = new Uint8Array(len), prev = new Uint8Array(0), pos = 0;
      for (var ctr = 1; ctr <= n; ctr++) {
        prev = hmacSha256(prk, concatBytes([prev, info, new Uint8Array([ctr])]));
        var take = Math.min(32, len - pos);
        out.set(prev.subarray(0, take), pos);
        pos += take;
      }
      return out;
    }

    var P25519 = (BigInt(1) << BigInt(255)) - BigInt(19);
    var A24 = BigInt(121665);
    var MASK255 = (BigInt(1) << BigInt(255)) - BigInt(1);
    var X25519_BASE = (function () { var b = new Uint8Array(32); b[0] = 9; return b; })();

    function modP(a) { var r = a % P25519; return r < BigInt(0) ? r + P25519 : r; }
    function modPowP(base, exp) {
      var res = BigInt(1), b = modP(base), e = exp;
      while (e > BigInt(0)) {
        if (e & BigInt(1)) res = (res * b) % P25519;
        b = (b * b) % P25519;
        e >>= BigInt(1);
      }
      return res;
    }
    function decodeLE(bytes) {
      var out = BigInt(0);
      for (var i = bytes.length - 1; i >= 0; i--) out = (out << BigInt(8)) | BigInt(bytes[i]);
      return out;
    }
    function encodeLE32(v) {
      var out = new Uint8Array(32), x = modP(v);
      for (var i = 0; i < 32; i++) { out[i] = Number(x & BigInt(255)); x >>= BigInt(8); }
      return out;
    }
    function x25519(scalarBytes, uBytes) {
      if (!scalarBytes || scalarBytes.length !== 32 || !uBytes || uBytes.length !== 32) throw new Error('X25519 requires 32-byte inputs.');
      var kArr = new Uint8Array(scalarBytes);
      kArr[0] &= 248; kArr[31] &= 127; kArr[31] |= 64;
      var k = decodeLE(kArr);
      var u = decodeLE(uBytes) & MASK255;
      var x1 = u, x2 = BigInt(1), z2 = BigInt(0), x3 = u, z3 = BigInt(1), swap = BigInt(0);
      for (var t = 254; t >= 0; t--) {
        var kt = (k >> BigInt(t)) & BigInt(1);
        swap ^= kt;
        if (swap) { var tx = x2; x2 = x3; x3 = tx; var tz = z2; z2 = z3; z3 = tz; }
        swap = kt;
        var A = modP(x2 + z2), AA = modP(A * A), B = modP(x2 - z2), BB = modP(B * B), E = modP(AA - BB);
        var C = modP(x3 + z3), D = modP(x3 - z3), DA = modP(D * A), CB = modP(C * B);
        x3 = modP((DA + CB) * (DA + CB));
        z3 = modP(x1 * modP((DA - CB) * (DA - CB)));
        x2 = modP(AA * BB);
        z2 = modP(E * modP(AA + modP(A24 * E)));
      }
      if (swap) { var fx = x2; x2 = x3; x3 = fx; var fz = z2; z2 = z3; z3 = fz; }
      return encodeLE32(modP(x2 * modPowP(z2, P25519 - BigInt(2))));
    }
    function x25519Public(secretBytes) { return x25519(secretBytes, X25519_BASE); }
    function isAllZero(bytes) { var acc = 0; for (var i = 0; i < bytes.length; i++) acc |= bytes[i]; return acc === 0; }

    function rotl32(v, n) { return ((v << n) | (v >>> (32 - n))) >>> 0; }
    function u32le(b, i) { return (b[i] | (b[i + 1] << 8) | (b[i + 2] << 16) | (b[i + 3] << 24)) >>> 0; }
    function chacha20Block(key32, counter, nonce12) {
      var s = new Uint32Array(16);
      s[0] = 0x61707865; s[1] = 0x3320646e; s[2] = 0x79622d32; s[3] = 0x6b206574;
      for (var i = 0; i < 8; i++) s[4 + i] = u32le(key32, i * 4);
      s[12] = counter >>> 0;
      s[13] = u32le(nonce12, 0); s[14] = u32le(nonce12, 4); s[15] = u32le(nonce12, 8);
      var w = new Uint32Array(s);
      var qr = function (a, b, c, d) {
        w[a] = (w[a] + w[b]) >>> 0; w[d] = rotl32(w[d] ^ w[a], 16);
        w[c] = (w[c] + w[d]) >>> 0; w[b] = rotl32(w[b] ^ w[c], 12);
        w[a] = (w[a] + w[b]) >>> 0; w[d] = rotl32(w[d] ^ w[a], 8);
        w[c] = (w[c] + w[d]) >>> 0; w[b] = rotl32(w[b] ^ w[c], 7);
      };
      for (var r = 0; r < 10; r++) {
        qr(0, 4, 8, 12); qr(1, 5, 9, 13); qr(2, 6, 10, 14); qr(3, 7, 11, 15);
        qr(0, 5, 10, 15); qr(1, 6, 11, 12); qr(2, 7, 8, 13); qr(3, 4, 9, 14);
      }
      var out = new Uint8Array(64);
      for (var j = 0; j < 16; j++) {
        var v = (w[j] + s[j]) >>> 0;
        out[j * 4] = v & 255; out[j * 4 + 1] = (v >>> 8) & 255; out[j * 4 + 2] = (v >>> 16) & 255; out[j * 4 + 3] = (v >>> 24) & 255;
      }
      return out;
    }
    function chacha20Xor(key32, counter, nonce12, data) {
      var out = new Uint8Array(data.length), ctr = counter >>> 0;
      for (var pos = 0; pos < data.length; pos += 64, ctr = (ctr + 1) >>> 0) {
        var ks = chacha20Block(key32, ctr, nonce12);
        var end = Math.min(64, data.length - pos);
        for (var i = 0; i < end; i++) out[pos + i] = data[pos + i] ^ ks[i];
      }
      return out;
    }
    var P1305 = (BigInt(1) << BigInt(130)) - BigInt(5);
    var R_CLAMP = BigInt('0x0ffffffc0ffffffc0ffffffc0fffffff');
    function poly1305(otk32, msg) {
      var r = decodeLE(otk32.subarray(0, 16)) & R_CLAMP;
      var s = decodeLE(otk32.subarray(16, 32));
      var acc = BigInt(0);
      for (var pos = 0; pos < msg.length; pos += 16) {
        var end = Math.min(pos + 16, msg.length), len = end - pos;
        var chunk = decodeLE(msg.subarray(pos, end)) | (BigInt(1) << BigInt(len * 8));
        acc = ((acc + chunk) * r) % P1305;
      }
      acc += s;
      var tag = new Uint8Array(16);
      for (var i = 0; i < 16; i++) { tag[i] = Number(acc & BigInt(255)); acc >>= BigInt(8); }
      return tag;
    }
    function poly1305MacData(aad, ct) {
      var padA = (16 - (aad.length % 16)) % 16, padC = (16 - (ct.length % 16)) % 16;
      var lens = new Uint8Array(16), dv = new DataView(lens.buffer);
      dv.setUint32(0, aad.length >>> 0, true); dv.setUint32(4, Math.floor(aad.length / 4294967296), true);
      dv.setUint32(8, ct.length >>> 0, true); dv.setUint32(12, Math.floor(ct.length / 4294967296), true);
      return concatBytes([aad, new Uint8Array(padA), ct, new Uint8Array(padC), lens]);
    }
    function wipeBytes(buf) {
      if (buf && typeof buf.fill === 'function') buf.fill(0);
    }
    function aeadSeal(key32, nonce12, plaintext, aad) {
      if (!key32 || key32.length !== 32) throw new Error('ChaCha20-Poly1305 requires a 32-byte key.');
      if (!nonce12 || nonce12.length !== 12) throw new Error('ChaCha20-Poly1305 requires a 12-byte nonce.');
      var otkBlock = chacha20Block(key32, 0, nonce12);
      var otk = otkBlock.subarray(0, 32);
      try {
        var ct = chacha20Xor(key32, 1, nonce12, plaintext);
        var tag = poly1305(otk, poly1305MacData(aad || new Uint8Array(0), ct));
        return concatBytes([ct, tag]);
      } finally {
        wipeBytes(otkBlock);
      }
    }

    function fingerprintOf(pubBytes) {
      return toHex(sha256(concatBytes([utf8Encode('AFPK1|'), pubBytes]))).slice(0, 8);
    }
    // 2026-11-29: a key made from the teacher's password (AFPK2.<kdf>.<public key>). The student file holds only this
    // lock-only public key and the password settings (kdf: 1 byte for the method, then a 16-byte random salt); the
    // private key is made again from the password on the teacher's device and is never stored. The QR carries the
    // settings, so any device that scans it and is given the password can open it.
    function parsePublicKey(raw) {
      var clean = String(raw || '').trim();
      if (clean.indexOf(PK2_PREFIX) === 0) {
        var parts2 = clean.slice(PK2_PREFIX.length).split('.');
        if (parts2.length !== 2) return null;
        var kdf = fromBase64Url(parts2[0]), pub2 = fromBase64Url(parts2[1]);
        if (!kdf || kdf.length !== 17 || kdf[0] !== 1 || !pub2 || pub2.length !== 32 || isAllZero(pub2)) return null;
        return { publicKey: PK2_PREFIX + toBase64Url(kdf) + '.' + toBase64Url(pub2), bytes: pub2, fingerprint: fingerprintOf(pub2), kdf: kdf, password: true };
      }
      if (clean.indexOf(PK_PREFIX) !== 0) return null;
      var bytes = fromBase64Url(clean.slice(PK_PREFIX.length));
      if (!bytes || bytes.length !== 32 || isAllZero(bytes)) return null;
      return { publicKey: PK_PREFIX + toBase64Url(bytes), bytes: bytes, fingerprint: fingerprintOf(bytes) };
    }

    // Payload version 2 (2026-11-23). Version 1 kept only the missed items of a long result and the teacher page
    // filled the rest in, so the reader counted a wrong score. Rule of version 2: EVERY item is always carried with
    // what is counted from it (right, first try, done, practice, tries, digits, activity, flag). Only what describes
    // an item may be left out to fit one code, in this order, and the payload says which (c):
    //   c absent  nothing left out: the teacher page rebuilds the same rows the student's own results file has
    //   c 1       the time on each item
    //   c 2       also the wording (word, target, answers) of the items right at the first try
    //   c 3       also the wording of the missed items that do not fit, and the per-item helps (totals stay)
    // A result whose counted part alone does not fit is refused (code "too_long"): the student saves the file.
    var B36 = '0123456789abcdefghijklmnopqrstuvwxyz';
    var QR_UNITS = ['', 'digits_correct_per_minute', 'items_correct'];
    function qrText(v, max) { return (v == null ? '' : String(v)).slice(0, max); }
    function qrTrimRow(row, keep) {
      while (row.length > keep && (row[row.length - 1] == null || row[row.length - 1] === '' || row[row.length - 1] === 0)) row.pop();
      return row;
    }
    // Question-meta rows store helpLevel (0..5, or -1 when absent) at index 6; preserve explicit 0 while trimming absent -1.
    function qrTrimQmRow(row, keep) {
      while (row.length > keep) {
        var idx = row.length - 1;
        var val = row[idx];
        var empty = val == null || val === '' || (idx === 6 ? val === -1 : val === 0);
        if (!empty) break;
        row.pop();
      }
      return row;
    }
    function compactScore(sc) {
      var o = {};
      var put = function (k, v, dflt) { if (v != null && v !== dflt) o[k] = v; };
      var unit = qrText(sc.scoreUnit != null ? sc.scoreUnit : sc.unit, 40);
      var rawScore = sc.score != null ? sc.score : (sc.value != null ? sc.value : null);
      var ic = sc.itemsCorrect != null ? sc.itemsCorrect : sc.correct;
      var ia = sc.itemsAttempted != null ? sc.itemsAttempted : sc.attempted;
      put('m', qrText(sc.measure, 40), '');
      put('s', rawScore, null);
      put('u', QR_UNITS.indexOf(unit) > 0 ? QR_UNITS.indexOf(unit) : unit, '');
      put('dc', sc.digitsCorrect != null ? sc.digitsCorrect : null, null);
      put('dp', sc.digitsPossible != null ? sc.digitsPossible : null, null);
      put('ic', Number(ic) || 0, 0);
      put('ia', Number(ia) || 0, 0);
      put('tl', sc.timeLimitS != null ? sc.timeLimitS : null, null);
      put('el', Number(sc.elapsedS) || 0, 0);
      put('hd', Number(sc.hiddenS) || 0, 0);
      put('ps', Number(sc.pausedS) || 0, 0);
      put('pn', Number(sc.pauses) || 0, 0);
      put('dh', Number(sc.directionsHeard) || 0, 0);
      put('cm', qrText(sc.completion === 'stopped' ? 'ended_early' : sc.completion, 24), '');
      put('pr', sc.prorated ? 1 : 0, 0);
      put('nr', qrText(sc.noScoreReason, 32), '');
      put('sv', sc.scoringVersion != null ? sc.scoringVersion : 3, 3);
      put('fv', sc.formVersion != null ? sc.formVersion : 2, 2);
      put('at', Number(sc.attempt) || 1, 1);
      if (sc.estimatedTier != null && isFinite(Number(sc.estimatedTier))) o.et = Math.round(Number(sc.estimatedTier));
      if (sc.tierLow != null && isFinite(Number(sc.tierLow))) o.tlw = Math.round(Number(sc.tierLow));
      if (sc.tierHigh != null && isFinite(Number(sc.tierHigh))) o.thi = Math.round(Number(sc.tierHigh));
      if (sc.theta != null && isFinite(Number(sc.theta))) o.th = Number(Number(sc.theta).toFixed(3));
      if (sc.se != null && isFinite(Number(sc.se))) o.se = Number(Number(sc.se).toFixed(3));
      if (sc.automatic != null && isFinite(Number(sc.automatic))) o.au = Math.max(0, Math.round(Number(sc.automatic)));
      if (sc.teachNextTier != null && isFinite(Number(sc.teachNextTier))) o.nt = Math.round(Number(sc.teachNextTier));
      if (sc.teachNextLevel != null && isFinite(Number(sc.teachNextLevel))) o.nl = Math.round(Number(sc.teachNextLevel));
      put('dm', qrText(sc.deliveryMode, 16), '');
      if (sc.startTier != null && isFinite(Number(sc.startTier))) o.st = Math.round(Number(sc.startTier));
      if (sc.startLevel != null && isFinite(Number(sc.startLevel))) o.sl = Math.round(Number(sc.startLevel));
      put('pi', qrText(sc.poolId, 24), '');
      put('sr', qrText(sc.stopReason, 32), '');
      put('rp', Number(sc.replays) || 0, 0);
      put('af', Number(sc.audioFailures) || 0, 0);
      put('vf', Number(sc.voiceFallbacks) || 0, 0);
      put('cl', Number(sc.choiceListens) || 0, 0);
      if (sc.slowAudioUsed) o.sa = 1;
      if (sc.warmupResult && sc.warmupResult !== 'none') put('wr', qrText(sc.warmupResult, 16), '');
      if (sc.homeLanguageOn) o.hl = 1;
      put('ev', qrText(sc.engineVersion, 48), '');
      if (Array.isArray(sc.flags) && sc.flags.length) o.fl = sc.flags.slice(0, 8).map(function (x) { return qrText(x, 24); });
      if (Array.isArray(sc.tools) && sc.tools.length) o.tl2 = sc.tools.slice(0, 8).map(function (x) { return qrText(x, 24); });
      if (sc.untimed) { o.un = 1; if (sc.usualTimeLimitS != null) o.ut = sc.usualTimeLimitS; }
      if (sc.floorReached) o.fr = 1;
      return o;
    }
    function compactResult(file) {
      var f = file || {};
      var pkt = (f.packet && typeof f.packet === 'object') ? f.packet : {};
      var mode = (pkt.mode === 'check' || pkt.mode === 'probe') ? 'check' : 'practice';
      var sum = f.summary || {};
      var items = (Array.isArray(f.items) ? f.items : []).map(function (it) { return it && typeof it === 'object' ? it : {}; });
      var titles = f.activityTitles && typeof f.activityTitles === 'object' ? f.activityTitles : {};
      var acts = [], actAt = {}, seq = {}, at = {};
      var K = '', G = '', D = '', O = '', X = {}, P = [], supKeys = [], supAt = {}, supTotals = {};
      var anyDigits = false, anyRole = false, anySup = false, anyX = false;
      var ids = [], rows = [], plain = [], focus = [], recall = [];
      var shortWriting = false;
      var digit = function (v, x, key) {
        if (v == null || v === '' || !isFinite(Number(v))) return '-';
        var n = Math.max(0, Math.round(Number(v)));
        anyDigits = true;
        if (n < 36) return B36.charAt(n);
        x[key] = n;
        return '-';
      };
      var blockedKey = function (k) { return k === '__proto__' || k === 'constructor' || k === 'prototype'; };
      var baseHm = qrText(pkt.helpMode, 20);
      if (!baseHm && items.length) {
        var firstHm = qrText(items[0].helpMode, 20);
        if (firstHm && items.every(function (row) { return qrText(row.helpMode, 20) === firstHm; })) baseHm = firstHm;
      }
      var basePh = qrText(pkt.phase || f.phase, 32);
      if (!basePh && items.length) {
        var firstPh = qrText(items[0].phase, 32);
        if (firstPh && items.every(function (row) { return qrText(row.phase, 32) === firstPh; })) basePh = firstPh;
      }
      var SUP_SHORT = { contrast_pair: 'cp', throat_buzz: 'tb', mouth_contrast: 'mc', stretch_sound: 'ss', short_vowel: 'sv', box_highlight: 'bh', l1_bridge: 'l1', mouth_tip: 'mt', key_word: 'kw', say_with_me: 'sw', your_turn: 'yt', word_model: 'wm', reminder: 'rm' };
      var STEP_SHORT = { again: 'a', slower: 's', cue: 'c', model: 'm', letter: 'l', reveal: 'r', hint: 'h', show: 'w' };
      var hasExplicitTeach = items.some(function (row) { return row && row.part === 'teaching'; });
      // 2026-12-07: said once for the whole result when most items share it: dp (an item with no part is a pretest
      // item), so (the sound source), tk (a teaching item with no kind was a full one), h5 (a finished, missed item
      // with no help level had level 5). An item that differs says so itself ("-" for none). Older payloads have none.
      var PART_OK = { pretest: 1, teaching: 1, posttest: 1, transfer: 1 };
      var TF_SHORT = { isolation: 'i', blending: 'b', segmentation: 's', manipulation: 'm' };
      var TT_SHORT = { near: 'n', farther: 'f', 'made-up': 'm', nonword: 'm' };
      var okKey = function (map, k) { return typeof k === 'string' && Object.prototype.hasOwnProperty.call(map, k); };
      var pretestN = 0, noPartN = 0, srcN = { t: 0, d: 0 }, noSrcN = 0, fullN = 0, noKindN = 0, miss5N = 0, missNoLevelN = 0;
      items.forEach(function (row) {
        var rp = qrText(row.part, 16);
        if (rp === 'pretest') pretestN++; else if (!okKey(PART_OK, rp)) noPartN++;
        if (row.soundSource === 'teacher') srcN.t++; else if (row.soundSource === 'dictionary') srcN.d++; else noSrcN++;
        if (rp === 'teaching') {
          var rk = qrText(row.teachKind, 8);
          if (rk === 'full') fullN++; else if (rk !== 'short' && rk !== 'adult') noKindN++;
        } else if (!row.practice && row.done && !row.correct) {
          if (row.helpLevel === '' || row.helpLevel == null || !isFinite(Number(row.helpLevel))) missNoLevelN++;
          else if (Math.round(Number(row.helpLevel)) >= 5) miss5N++;
        }
      });
      var basePart = pretestN > 0 && pretestN >= noPartN;
      var baseSo = srcN.t >= srcN.d ? 't' : 'd';
      if (srcN[baseSo] === 0 || srcN[baseSo] < items.length - srcN[baseSo]) baseSo = '';
      var baseTk = fullN > 0 && fullN >= noKindN;
      var baseH5 = !!baseHm && baseHm !== 'check' && miss5N > 0 && missNoLevelN === 0;
      var teachAtOf = function (teach) { return teach && teach.at != null && isFinite(Number(teach.at)) ? Math.max(0, Math.round(Number(teach.at))) : null; };
      // Codes of one length are written as one string ("ascm", "cptbbh"); any other value keeps the list.
      var joinCodes = function (list, len) {
        for (var ci = 0; ci < list.length; ci++) if (typeof list[ci] !== 'string' || list[ci].length !== len || !/^[a-z0-9]+$/.test(list[ci])) return list;
        return list.join('');
      };
      // 2026-12-07 (round 3): kept for the tight form below.
      var fullIds = [], ssOf = [], spOf = [], missOf = [], pracOf = [];
      items.forEach(function (it, i) {
        var act = qrText(it.activity, 40), key = 'a:' + act;
        if (actAt[key] == null) {
          if (acts.length >= 36) { var many = new Error('Too many activities for one QR code.'); many.code = 'too_long'; throw many; }
          actAt[key] = acts.length; acts.push(act); seq[key] = [0, 0];
          if (!blockedKey(act) && Object.prototype.hasOwnProperty.call(titles, act) && titles[act] != null && titles[act] !== '') at[act] = qrText(titles[act], 60);
        }
        var practice = !!it.practice || it.part === 'teaching';
        var tries = Math.max(0, Math.round(Number(it.attempts) || 0));
        var x = {};
        K += B64U.charAt((it.firstTry ? 1 : 0) | (it.correct ? 2 : 0) | (it.done ? 4 : 0) | (practice ? 8 : 0) | (Math.min(tries, 3) << 4));
        G += B36.charAt(actAt[key]);
        if (tries > 3) x.at = tries;
        if (it.n != null && Number(it.n) > 0 && Number(it.n) !== i + 1) x.n = Number(it.n);
        if (practice && typeof it.practice === 'string' && it.practice !== 'practice' && it.part !== 'teaching') x.p = qrText(it.practice, 24);
        if (it.flag) x.f = qrText(it.flag, 24);
        var itemHm = qrText(it.helpMode, 20);
        if (itemHm && itemHm !== baseHm) x.hm = itemHm;
        if (it.helpLevel !== '' && it.helpLevel != null && isFinite(Number(it.helpLevel))) {
          var hlNum = Math.max(0, Math.min(5, Math.round(Number(it.helpLevel))));
          var implicitZero = hlNum === 0 && baseHm && baseHm !== 'check' && !practice && !!it.firstTry && !!it.correct && !!it.done;
          var implicitFive = baseH5 && hlNum === 5 && !practice && !!it.done && !it.correct;
          if (!implicitZero && !implicitFive) x.hl = hlNum;
        }
        var ssList = Array.isArray(it.stepsSeen)
          ? it.stepsSeen.slice(0, 8).map(function (s) {
              var cs = qrText(s, 20);
              return (cs && Object.prototype.hasOwnProperty.call(STEP_SHORT, cs)) ? STEP_SHORT[cs] : cs;
            }).filter(Boolean)
          : (typeof it.stepsSeen === 'string' && it.stepsSeen.trim()
            ? it.stepsSeen.split('>').map(function (s) {
                var cs = qrText(s.trim(), 20);
                return (cs && Object.prototype.hasOwnProperty.call(STEP_SHORT, cs)) ? STEP_SHORT[cs] : cs;
              }).filter(Boolean).slice(0, 8)
            : []);
        if (ssList.length) x.ss = joinCodes(ssList, 1);
        if (it.modeledFirst === true) x.mf = 1;
        var itemSo = it.soundSource === 'teacher' || it.soundSource === 'dictionary' ? it.soundSource.charAt(0) : '';
        if (it.part === 'teaching' ? !!itemSo : itemSo !== baseSo) x.so = itemSo || '-';
        var itemPh = qrText(it.phase, 60);
        if (itemPh && itemPh !== basePh) x.ph = itemPh;
        var partStr = qrText(it.part, 16);
        var isFollow = partStr === 'transfer' || partStr === 'posttest';
        if (partStr === 'pretest' || partStr === 'teaching') {
          if (!(basePart && partStr === 'pretest')) x.pt = partStr === 'pretest' ? 'pr' : 'te';
        } else if (basePart && !isFollow) x.pt = '-';
        // 2026-12-07: tk on a teaching row: f full, s short reminder, a adult flag, - none. ms on a missed row: the
        // sound the miss points to. fu on a follow-up row, five fields in one string: part (p posttest, t transfer),
        // kind of word (n f m, - none), where the miss happened (i b s m, = this activity, - not said), items since
        // teaching, ":" and the taught sound. "pn=1:sh": posttest, close word, same activity, first item after /sh/.
        var tkStr = qrText(it.teachKind, 8);
        if (partStr === 'teaching') {
          if (tkStr === 'full' || tkStr === 'short' || tkStr === 'adult') { if (!(baseTk && tkStr === 'full')) x.tk = tkStr.charAt(0); }
          else if (baseTk) x.tk = '-';
        }
        var msStr = qrText(it.missedSound, 16);
        if (!it.correct && partStr !== 'teaching' && /^[a-z][a-z0-9_]{0,11}$/.test(msStr)) x.ms = msStr;
        var teachObj = it.teach && typeof it.teach === 'object' ? it.teach : null;
        var taughtSnd = qrText(it.taughtSound || (teachObj && teachObj.sound), 16);
        // A teaching row with its sound needs no t: its teach record is rebuilt from the row.
        if (teachObj && teachObj.sound && !(partStr === 'teaching' && taughtSnd)) x.t = 1;
        var pickedSnd = qrText(it.pickedSound || (teachObj && teachObj.picked), 16);
        var taughtAt = teachAtOf(teachObj);
        // t 2: the item that led to teaching, when its teaching row is next with the same sound, picked sound and
        // place: the three are written once, on the teaching row.
        var nextRow = items[i + 1];
        if (x.t === 1 && nextRow && nextRow.part === 'teaching') {
          var nextTeach = nextRow.teach && typeof nextRow.teach === 'object' ? nextRow.teach : null;
          if (taughtSnd && qrText(nextRow.taughtSound || (nextTeach && nextTeach.sound), 16) === taughtSnd &&
              qrText(nextRow.pickedSound || (nextTeach && nextTeach.picked), 16) === pickedSnd && teachAtOf(nextTeach) === taughtAt) x.t = 2;
        }
        if (x.t !== 2) {
          if (taughtSnd && !isFollow) x.ts = taughtSnd;
          if (pickedSnd) x.ps = pickedSnd;
          if (taughtAt != null) x.ta = taughtAt;
        }
        var rawSu = Array.isArray(it.supportsUsed) ? it.supportsUsed : (teachObj && Array.isArray(teachObj.supports) ? teachObj.supports : []);
        var skipDupSu = hasExplicitTeach && partStr !== 'teaching' && (x.t === 1 || x.t === 2);
        var cleanSu = skipDupSu ? [] : rawSu.slice(0, 8).map(function (s) {
          var cs = qrText(s, 24);
          return (cs && Object.prototype.hasOwnProperty.call(SUP_SHORT, cs)) ? SUP_SHORT[cs] : cs;
        }).filter(Boolean);
        if (cleanSu.length) x.su = joinCodes(cleanSu, 2);
        var ttStr = qrText(it.transferType, 16);
        var ttLong = okKey(TT_SHORT, ttStr) ? (ttStr === 'nonword' ? 'made-up' : ttStr) : '';
        var iaNum = (it.itemsAfterTeaching != null && isFinite(Number(it.itemsAfterTeaching)) && Number(it.itemsAfterTeaching) >= 1)
          ? Math.min(200, Math.round(Number(it.itemsAfterTeaching)))
          : 0;
        if (isFollow) {
          var tfStr = qrText(it.taughtFrom, 16);
          x.fu = (partStr === 'posttest' ? 'p' : 't') + (ttLong ? TT_SHORT[ttLong] : '-') +
            (!okKey(TF_SHORT, tfStr) ? '-' : tfStr === act ? '=' : TF_SHORT[tfStr]) + (iaNum || '') + ':' + taughtSnd;
        } else {
          if (ttLong) x.tt = ttLong;
          if (iaNum) x.ia = iaNum;
        }
        if (Array.isArray(it.questionMeta) && it.questionMeta.length) {
          var qmPacked = [];
          it.questionMeta.slice(0, 12).forEach(function (qm) {
            if (!qm || typeof qm !== 'object') return;
            var qss = Array.isArray(qm.stepsSeen)
              ? qm.stepsSeen.slice(0, 8).map(function (s) { return qrText(s, 20); }).filter(Boolean)
              : (typeof qm.stepsSeen === 'string' && qm.stepsSeen.trim()
                ? qm.stepsSeen.split('>').map(function (s) { return qrText(s.trim(), 20); }).filter(Boolean).slice(0, 8)
                : []);
            var qhl = (qm.helpLevel !== '' && qm.helpLevel != null && isFinite(Number(qm.helpLevel)))
              ? Math.max(0, Math.min(5, Math.round(Number(qm.helpLevel))))
              : -1;
            qmPacked.push(qrTrimQmRow([
              Math.max(1, Math.round(Number(qm.n) || (qmPacked.length + 1))),
              qrText(qm.id, 40),
              Math.max(1, Math.round(Number(qm.page) || 1)),
              qrText(qm.kind || 'open', 16),
              qrText(qm.skill, 40),
              qrText(qm.helpMode, 20),
              qhl,
              qss.length ? qss : 0,
              qrText(qm.source, 40),
              qrText(qm.prompt, 80),
            ], 4));
          });
          if (qmPacked.length) x.qm = qmPacked;
        }
        D += digit(it.digitsCorrect, x, 'dc') + digit(it.digitsPossible, x, 'dp');
        var dflt = (practice ? 'p' : '') + seq[key][practice ? 1 : 0]++;
        var full = qrText(it.itemId, 80);
        var suffix = act && full.indexOf(act + '-') === 0 ? full.slice(act.length + 1) : '=' + full;
        // A follow-up item's id is made of its fields ("tr-sh-near-shed-post"): written "~" and its ending ("~p", "~i3").
        if (suffix.charAt(0) === '~') suffix = '=' + full;
        if (isFollow && taughtSnd && ttLong) {
          var idStem = 'tr-' + taughtSnd + '-' + ttLong + '-' + qrText(it.word, 240);
          var idTail = full.indexOf(idStem) === 0 ? full.slice(idStem.length) : null;
          if (idTail === '') suffix = '~';
          else if (idTail === '-post') suffix = '~p';
          // 2026-12-07 (round 3): any plain ending ("-i3", and "-blend-i14" of a Blend Sounds follow-up item), not "-p",
          // which is how "-post" is written. The reader adds "-" and the ending back, as it always did.
          else if (idTail != null && /^-(?!p$)[a-z0-9]+(?:-[a-z0-9]+){0,3}$/.test(idTail)) suffix = '~' + idTail.slice(1);
        }
        ids.push(suffix === dflt ? 0 : suffix);
        var low = full.toLowerCase();
        var agree = /-(match|conflict)(?:-new|-known)?$/.exec(low);
        var role = (agree ? (agree[1] === 'match' ? 3 : 6) : 0) + (/-new$/.test(low) ? 1 : /-known$/.test(low) ? 2 : 0);
        if (role) anyRole = true;
        O += String(role);
        var sp = it.supports && typeof it.supports === 'object' ? it.supports : null;
        var pairs = [], spNorm = {};
        if (sp) Object.keys(sp).slice(0, 12).forEach(function (k) {
          var name = qrText(k, 24), v = sp[k];
          if (!name || blockedKey(name)) return;
          spNorm[name] = typeof v === 'number' ? v : qrText(v, 24);
          if (supAt['s:' + name] == null) { supAt['s:' + name] = supKeys.length; supKeys.push(name); }
          pairs.push(supAt['s:' + name], typeof v === 'number' ? v : qrText(v, 24));
          var n = Number(v) || 0;
          if (n > 0) supTotals[name] = (Object.prototype.hasOwnProperty.call(supTotals, name) ? supTotals[name] : 0) + n;
        });
        if (pairs.length) anySup = true;
        P.push(pairs.length ? pairs : 0);
        var target = qrText(it.target, 240);
        var resp = Array.isArray(it.responses) ? it.responses.slice(0, 12).map(function (r) {
          var clipped = qrText(r, 260);
          if (typeof r === 'string' && r.length > clipped.length) {
            shortWriting = true;
            if (/[\uD800-\uDBFF]$/.test(clipped)) clipped = clipped.slice(0, -1);
          }
          return clipped;
        }) : [];
        rows.push([qrText(it.word, 240), target, !resp.length ? 0 : (resp.length === 1 && target !== '' && resp[0] === target) ? 1 : resp, Math.max(0, Math.round(Number(it.ms) || 0))]);
        var hasReadAlongAns = act === 'read_along' && (resp.length > 0 || (Array.isArray(x.qm) && x.qm.length > 0));
        var isDynFocus = partStr === 'transfer' || partStr === 'posttest';
        var isPlain = !practice && !hasReadAlongAns && !isDynFocus && !!it.done && !!it.correct && !!it.firstTry && !it.flag;
        plain.push(isPlain);
        focus.push(hasReadAlongAns || isDynFocus || (!practice && !isPlain && (tries > 0 || !!it.done)));
        if (!practice && act !== 'letter_tracing' && it.firstTry && it.recallMs != null && isFinite(Number(it.recallMs)) && Number(it.recallMs) >= 0) recall.push(Math.round(Number(it.recallMs)));
        fullIds.push(full); ssOf.push(ssList); spOf.push(spNorm); pracOf.push(practice); missOf.push(!practice && !!it.done && !it.correct && tries >= 3);
        if (Object.keys(x).length) { X[i] = x; anyX = true; }
      });
      var started = qrText(f.startedLocal || f.startedAt, 32), finished = qrText(f.finishedLocal || f.finishedAt, 32);
      var sameDay = started.length === 25 && finished.length === 25 && finished.slice(0, 11) === started.slice(0, 11) && finished.slice(19) === started.slice(19);
      var base = {
        v: 2,
        sid: qrText(f.sessionId, 48),
        pid: qrText(pkt.id || f.lessonId, 64),
        rev: qrText(pkt.version || f.revision, 24),
        t: qrText(f.lessonTitle, 120),
        l: qrText(f.learner != null && f.learner !== '' ? f.learner : f.learnerName, 40),
        s: started,
        e: sameDay ? finished.slice(11, 19) : finished,
        du: Math.max(0, Math.round((Number(f.durationMs) || 0) / 1000)),
        sum: [Number(sum.items) || 0, Number(sum.done) || 0, Number(sum.firstTry) || 0, Number(sum.afterRetry) || 0, Number(sum.missed) || 0, Number(sum.practised) || 0],
        A: acts,
        K: K,
      };
      if (shortWriting) base.wcut = 1;
      if (mode === 'check') base.m = 1;
      if (pkt.form) base.f = qrText(pkt.form, 16);
      if (baseHm) base.hm = baseHm;
      if (basePh) base.ph = basePh;
      if (basePart) base.dp = 1;
      if (baseSo) base.so = baseSo;
      if (baseTk) base.tk = 1;
      if (baseH5) base.h5 = 1;
      if (f.activeMs != null && f.activeMs !== '' && isFinite(Number(f.activeMs))) base.a = Math.max(0, Math.round(Number(f.activeMs) / 1000));
      if (Object.keys(at).length) base.at = at;
      if (mode === 'check' && f.score && typeof f.score === 'object') base.sc = compactScore(f.score);
      if (acts.length > 1) base.G = G;
      if (anyDigits) base.D = D;
      if (anyX) base.X = X;
      if (recall.length) {
        recall.sort(function (p, q) { return p - q; });
        var mid = recall.length >> 1;
        base.rs = [recall.length, Math.round(recall.length % 2 ? recall[mid] : (recall[mid - 1] + recall[mid]) / 2)];
      }
      // 2026-12-07 (round 3), z 8: the rows as one string, or null when a cell holds "," or "|" or is "=" itself.
      var rowsText = function (list) {
        var out = [];
        for (var ri = 0; ri < list.length; ri++) {
          var row = list[ri], cells = [];
          if (Array.isArray(row)) {
            for (var ci = 0; ci < row.length; ci++) {
              var cv = row[ci];
              if (cv === 0 || cv == null) cells.push('');
              else if (cv === 1 && ci > 0) cells.push('=');
              else if (typeof cv === 'number') cells.push(String(cv));
              else if (typeof cv === 'string' && cv !== '=' && cv !== '' && !/[,|]/.test(cv)) cells.push(cv);
              else if (cv === '') cells.push('');
              else return null;
            }
          }
          out.push(cells.join(',').replace(/,+$/, ''));
        }
        return out.join('|');
      };
      var packed = function () {
        if (!stringRows || !Array.isArray(base.R)) return JSON.stringify(base);
        var keep = base.R, text = rowsText(keep);
        if (text == null) return JSON.stringify(base);
        base.R = text;
        if (base.z != null) base.z |= 8;
        var json = JSON.stringify(base);
        base.R = keep;
        if (base.z != null) base.z &= ~8;
        return json;
      };
      var done = function (level) { return { payload: JSON.parse(packed(), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }), truncated: level > 0 || shortWriting, level: level }; };
      var fits = function () { return utf8Encode(packed()).length <= MAX_QR_PLAINTEXT; };
      var fitsScan = function () { return utf8Encode(packed()).length <= SCAN_QR_PLAINTEXT; };
      var wording = function (i, timed) { return [ids[i], rows[i][0], rows[i][1], rows[i][2]].concat(timed ? [rows[i][3]] : []); };
      if (anySup) { base.S = supKeys; base.P = P; }
      base.R = items.map(function (_, i) { return qrTrimRow(wording(i, true), 0); });
      if (fits()) return { payload: base, truncated: shortWriting, level: 0 };
      // 2026-12-07 (round 3): the tight form. A result that fits one code in full is written above exactly as before.
      // A longer result with teaching in it (teaching rows or follow-up items) is first written shorter, with nothing
      // left out, and only then goes down the levels. Each rule is used only when the reader gets back exactly what
      // the file holds (plainFormOf and expandItemsV2 undo them):
      //   xd [tries, steps]  said once: a finished, missed item with three or more tries and no tries or steps of
      //                      its own had these. An item that differs says its own (steps "-" for none).
      //   T                  every teaching row in order, one piece each: kind (f s a, - none), place in the word,
      //                      ":" taught sound, ">" picked sound, "/" supports. "f1:i>f/svbhmtkwswyt". Then no X entry
      //                      and no tk for them.
      //   z 1                the helps on each item are the help steps it shows, so S and P are not written.
      //   z 2                a teaching row has the word and id of the row before it (an adult row's id ends
      //                      "-adult-" and the sound) and its target is the taught sound: its wording is not written.
      //   z 4                in R, a target that is the word itself is 1, and a list of plain answers is one string.
      //   z 8                R is one string: rows apart by "|", cells by ",". An empty cell is 0 and "=" is 1.
      //   F                  the follow-up fields (fu) of every follow-up item in one string: item number, then the
      //                      fields. "3tn=2:i,7tf=4:i". Then no fu in X.
      //   M                  the missed sound (ms) and picked sound (ps) of the items that have one, in one string:
      //                      item number, missed sound, ">" picked sound. "0i>sh,15sh>l". Then no ms or ps in X.
      //   z 16               the item right before a full or short teaching row led to it (t 2) unless it says t 0.
      //   z 32               a session id that is a UUID is "~" and its 16 bytes in base64url.
      var rebuilt = {}, shortRows = false, stringRows = false, fuAt = {};
      var teachingIn = hasExplicitTeach || items.some(function (row) { return row.part === 'transfer' || row.part === 'posttest'; });
      if (teachingIn) {
        var z = 0;
        var STEP_BACK = {};
        Object.keys(STEP_SHORT).forEach(function (k) { STEP_BACK[STEP_SHORT[k]] = k; });
        var helpsOf = function (list) {
          var o = {};
          list.slice(0, 8).forEach(function (c) {
            var name = 'help_' + (Object.prototype.hasOwnProperty.call(STEP_BACK, c) ? STEP_BACK[c] : c);
            o[name] = (Object.prototype.hasOwnProperty.call(o, name) ? o[name] : 0) + 1;
          });
          return o;
        };
        if (anySup && items.every(function (_, i) { return JSON.stringify(spOf[i]) === JSON.stringify(helpsOf(ssOf[i])); })) {
          delete base.S; delete base.P; anySup = false; z |= 1;
        }
        var atSeen = {}, ssSeen = {}, dAt = 0, dSs = '', missN = 0;
        items.forEach(function (_, i) {
          if (!missOf[i]) return;
          missN++;
          var mx = X[i] || {};
          if (mx.at > 3) { atSeen[mx.at] = (atSeen[mx.at] || 0) + 1; if (!dAt || atSeen[mx.at] > atSeen[dAt]) dAt = mx.at; }
          if (typeof mx.ss === 'string') { ssSeen[mx.ss] = (ssSeen[mx.ss] || 0) + 1; if (!dSs || ssSeen[mx.ss] > ssSeen[dSs]) dSs = mx.ss; }
        });
        // Each default is used only when it saves room: an item it does not fit has to say so.
        var atGain = 0, ssGain = 0;
        items.forEach(function (_, i) {
          if (!missOf[i]) return;
          var mx = X[i] || {};
          if (dAt) atGain += mx.at === dAt ? 8 : mx.at == null ? -12 : 0;
          if (dSs) ssGain += mx.ss === dSs ? 13 : mx.ss == null ? -14 : 0;
        });
        if (atGain <= 0) dAt = 0;
        if (ssGain <= 0) dSs = '';
        if ((dAt ? atGain : 0) + (dSs ? ssGain : 0) > 20) {
          base.xd = [dAt, dSs];
          items.forEach(function (it, i) {
            if (!missOf[i]) return;
            var mx = X[i] || (X[i] = {});
            if (dAt) { if (mx.at === dAt) delete mx.at; else if (mx.at == null) mx.at = Math.min(3, Math.max(0, Math.round(Number(it.attempts) || 0))); }
            if (dSs) { if (mx.ss === dSs) delete mx.ss; else if (mx.ss == null) mx.ss = '-'; }
            if (!Object.keys(mx).length) delete X[i];
          });
        }
        var pieces = [], kinds = {}, allTeach = true;
        items.forEach(function (it, i) {
          if (!pracOf[i] || !allTeach) return;
          var tx = X[i] || {}, okKeys = { pt: 1, tk: 1, ts: 1, ps: 1, ta: 1, su: 1 };
          var kind = it.part !== 'teaching' ? '' : tx.tk != null ? tx.tk : (baseTk ? 'f' : '-');
          if (!kind || tx.pt !== 'te' || !/^[fsa-]$/.test(kind) || !Object.keys(tx).every(function (k) { return okKeys[k] === 1; }) ||
              !/^[a-z0-9_]{1,16}$/.test(tx.ts || '') || (tx.ps != null && !/^[a-z0-9_]{1,16}$/.test(tx.ps)) ||
              (tx.su != null && !(typeof tx.su === 'string' && /^[a-z0-9]{2,16}$/.test(tx.su))) ||
              (tx.ta != null && !(tx.ta === Math.floor(tx.ta) && tx.ta >= 0 && tx.ta <= 999))) { allTeach = false; return; }
          kinds[i] = kind;
          pieces.push(kind + (tx.ta != null ? tx.ta : '') + ':' + tx.ts + (tx.ps != null ? '>' + tx.ps : '') + (tx.su != null ? '/' + tx.su : ''));
        });
        if (allTeach && pieces.length) {
          base.T = pieces.join(',');
          delete base.tk;
          var wordsBack = true;
          items.forEach(function (_, i) {
            if (!pracOf[i]) return;
            var ts = X[i].ts;
            if (!(i > 0 && rows[i][0] !== '' && rows[i][0] === rows[i - 1][0] && rows[i][1] === ts && rows[i][2] === 0 && rows[i][3] === 0 &&
                fullIds[i] === fullIds[i - 1] + (kinds[i] === 'a' ? '-adult-' + ts : ''))) wordsBack = false;
          });
          // z 16, counted before it is used: an item it does not fit has to say t 0.
          var ledGain = 0, ledAt = [];
          items.forEach(function (_, i) {
            if (pracOf[i] || !pracOf[i + 1] || (kinds[i + 1] !== 'f' && kinds[i + 1] !== 's')) return;
            ledAt.push(i);
            ledGain += X[i] && X[i].t === 2 ? 12 : -13;
          });
          if (ledGain > 0) {
            ledAt.forEach(function (i) {
              var lx = X[i] || (X[i] = {});
              if (lx.t === 2) delete lx.t; else if (lx.t == null) lx.t = 0;
              if (!Object.keys(lx).length) delete X[i];
            });
            z |= 16;
          }
          items.forEach(function (_, i) { if (pracOf[i]) { delete X[i]; if (wordsBack) rebuilt[i] = 1; } });
          if (wordsBack) z |= 2;
        }
        var fuList = [], fuPlain = true;
        items.forEach(function (_, i) {
          var fx = X[i];
          if (!fx || fx.fu == null) return;
          if (/^[pt][nfm-][ibsm=-][0-9]{0,3}:[a-z0-9_]{0,16}$/.test(fx.fu)) fuList.push(i + fx.fu); else fuPlain = false;
        });
        if (fuPlain && fuList.length) {
          base.F = fuList.join(',');
          items.forEach(function (_, i) {
            var fx = X[i];
            if (!fx || fx.fu == null) return;
            fuAt[i] = 1;
            delete fx.fu;
            if (!Object.keys(fx).length) delete X[i];
          });
        }
        var mList = [], mPlain = true;
        items.forEach(function (_, i) {
          var mx = X[i];
          if (!mx || pracOf[i] || (mx.ms == null && mx.ps == null)) return;
          if ((mx.ms == null || /^[a-z][a-z0-9_]{0,11}$/.test(mx.ms)) && (mx.ps == null || /^[a-z0-9_]{1,16}$/.test(mx.ps))) {
            mList.push(i + (mx.ms != null ? mx.ms : '') + (mx.ps != null ? '>' + mx.ps : ''));
          } else mPlain = false;
        });
        if (mPlain && mList.length >= 2) {
          base.M = mList.join(',');
          items.forEach(function (_, i) {
            var mx = X[i];
            if (!mx || pracOf[i]) return;
            delete mx.ms; delete mx.ps;
            if (!Object.keys(mx).length) delete X[i];
          });
        }
        if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(base.sid)) {
          var sidHex = base.sid.replace(/-/g, ''), sidBytes = new Uint8Array(16);
          for (var sb = 0; sb < 16; sb++) sidBytes[sb] = parseInt(sidHex.slice(sb * 2, sb * 2 + 2), 16);
          base.sid = '~' + toBase64Url(sidBytes);
          z |= 32;
        }
        shortRows = true; stringRows = true; z |= 4;
        base.z = z;
        anyX = Object.keys(X).length > 0;
        if (anyX) base.X = X; else delete base.X;
        delete base.R;
      }
      var cell = function (i, timed) {
        var w = wording(i, timed);
        if (shortRows) {
          if (w[2] !== '' && w[2] === w[1]) w[2] = 1;
          if (Array.isArray(w[3]) && w[3].every(function (r) { return /^[A-Za-z0-9'_-]+$/.test(r); })) w[3] = w[3].join(' ');
        }
        return w;
      };
      // How many items come back with no wording: a rebuilt teaching row has its wording when the row before it has.
      // In the tight form a teaching row is not counted: the teacher page calls the count "questions".
      var blankCount = function () {
        var has = {}, blank = 0;
        base.R.forEach(function (row) { has[row[0]] = 1; });
        items.forEach(function (it, i) {
          if (!has[i] && rebuilt[i] && i > 0 && has[i - 1]) has[i] = 1;
          if (!has[i] && !(teachingIn && it.part === 'teaching')) blank++;
        });
        return blank;
      };
      if (teachingIn) {
        base.R = items.map(function (_, i) { return rebuilt[i] ? 0 : qrTrimRow(cell(i, true), 0); });
        if (fits()) return done(0);
      }
      base.c = 1;
      base.R = items.map(function (_, i) { return rebuilt[i] ? 0 : qrTrimRow(cell(i, false), 0); });
      if (fitsScan()) return done(1);
      // The small size is for a weak camera. A result with teaching that cannot reach it by leaving out the words of
      // first-try items uses the room of one full code: every word stays when only the times have to go.
      var roomy = false;
      if (teachingIn) {
        var everyRow = base.R;
        base.c = 2;
        base.R = [];
        items.forEach(function (_, i) { if (!plain[i] && !rebuilt[i]) base.R.push(qrTrimRow([i].concat(cell(i, false)), 1)); });
        base.cn = [blankCount(), 0];
        roomy = !fitsScan();
        base.c = 1; base.R = everyRow; delete base.cn;
        if (roomy && fits()) return done(1);
      }
      base.c = 2;
      if (anyRole) base.O = O;
      if (anyX) {
        Object.keys(X).forEach(function (xi) {
          if (X[xi] && Array.isArray(X[xi].qm)) {
            X[xi].qm = X[xi].qm.map(function (row) { return qrTrimQmRow(row.slice(0, 9), 4); });
          }
        });
      }
      var listed = [];
      items.forEach(function (_, i) { if (!plain[i] && !rebuilt[i]) listed.push(i); });
      base.R = listed.map(function (i) { return qrTrimRow([i].concat(cell(i, false)), 1); });
      base.cn = [blankCount(), 0];
      if (fits()) {
        // The wording of as many first-try items as still fit within the webcam-friendly scan cap, in order.
        var misses = 0;
        for (var pi = 0; pi < items.length && misses < 3; pi++) {
          if (!plain[pi]) continue;
          base.R.push(qrTrimRow([pi].concat(cell(pi, false)), 1));
          base.cn = [blankCount(), 0];
          if (roomy ? fits() : fitsScan()) misses = 0;
          else { base.R.pop(); base.cn = [blankCount(), 0]; misses++; }
        }
        return done(2);
      }
      base.c = 3;
      delete base.S; delete base.P;
      if (anySup) base.pt = supTotals;
      listed = [];
      items.forEach(function (_, i) { if (focus[i]) listed.push(i); });
      var focusCount = listed.length;
      base.R = listed.map(function (i) { return qrTrimRow([i].concat(cell(i, false)), 1); });
      base.cn = [blankCount(), 0];
      var mixedSo = !!base.X && Object.keys(base.X).some(function (xi) { return !!(base.X[xi] && base.X[xi].so); });
      if (!fits() && mixedSo) {
        // Where items differ in their sound source, it goes for every item together. One shared source stays.
        delete base.so;
        if (base.X) {
          Object.keys(base.X).forEach(function (xi) {
            var rowX = base.X[xi];
            if (!rowX) return;
            delete rowX.so;
            if (!Object.keys(rowX).length) delete base.X[xi];
          });
          if (!Object.keys(base.X).length) delete base.X;
        }
      }
      if (!fits() && base.X) {
        Object.keys(base.X).forEach(function (xi) {
          var rowX = base.X[xi];
          if (!rowX) return;
          if (rowX.pt !== 'te') delete rowX.su;
          // In the tight form the helps on an item are read from its steps (z 1), so the steps stay.
          if (rowX.hl === 0 && !(base.z & 1)) delete rowX.ss;
          // 2026-12-07: part "pretest" stays: without it a Test, teach, retest miss read as a miss after every help step.
          if (!Object.keys(rowX).length) delete base.X[xi];
        });
        if (!Object.keys(base.X).length) delete base.X;
      }
      while (base.R.length && !fits()) {
        var dropIdx = -1;
        for (var ri = base.R.length - 1; ri >= 0; ri--) {
          var rowIdx = base.R[ri][0];
          var rx = base.X && base.X[rowIdx];
          if (!fuAt[rowIdx] && (!rx || !rx.fu)) { dropIdx = ri; break; }
        }
        if (dropIdx >= 0) base.R.splice(dropIdx, 1);
        else base.R.pop();
        base.cn = [blankCount(), focusCount - base.R.length];
      }
      if (fits()) return done(3);
      var err = new Error('This result is too long for one QR code.');
      err.code = 'too_long';
      throw err;
    }

    function sealResult(resultFile, publicKeyStr, opts) {
      var pk = parsePublicKey(publicKeyStr);
      if (!pk) throw new Error('Invalid teacher QR public key (expected AFPK1.... or AFPK2....).');
      var packed = compactResult(resultFile);
      var pt = utf8Encode(JSON.stringify(packed.payload));
      var ephSk = (opts && opts.ephemeralSecret) ? new Uint8Array(opts.ephemeralSecret) : randomBytes(32);
      if (ephSk.length !== 32) throw new Error('Ephemeral secret must be 32 bytes.');
      var nonce = (opts && opts.nonce) ? new Uint8Array(opts.nonce) : randomBytes(12);
      if (nonce.length !== 12) throw new Error('Nonce must be 12 bytes.');
      var shared = null, aeadKey = null;
      try {
        ephSk[0] &= 248; ephSk[31] &= 127; ephSk[31] |= 64;
        var ephPk = x25519Public(ephSk);
        shared = x25519(ephSk, pk.bytes);
        if (isAllZero(shared)) throw new Error('Key agreement rejected low-order public key.');
        var fpBytes = new Uint8Array(4);
        for (var i = 0; i < 4; i++) fpBytes[i] = parseInt(pk.fingerprint.slice(i * 2, i * 2 + 2), 16);
        var wire;
        if (pk.kdf) {
          // Wire version 2: [2][key ID 4][password settings 17][one-time public key 32][nonce 12][sealed result + tag].
          // The password settings are bound into the key schedule and the associated data, so they cannot be swapped.
          aeadKey = hkdfSha256(shared, concatBytes([ephPk, pk.bytes, nonce, pk.kdf]), utf8Encode(HKDF_INFO2), 32);
          var ctTag2 = aeadSeal(aeadKey, nonce, pt, utf8Encode('AFQR2|' + pk.fingerprint + '|' + toHex(pk.kdf)));
          wire = concatBytes([new Uint8Array([2]), fpBytes, pk.kdf, ephPk, nonce, ctTag2]);
        } else {
          var salt = concatBytes([ephPk, pk.bytes, nonce]);
          aeadKey = hkdfSha256(shared, salt, utf8Encode(HKDF_INFO), 32);
          var aad = utf8Encode('AFQR1|' + pk.fingerprint);
          var ctTag = aeadSeal(aeadKey, nonce, pt, aad);
          wire = concatBytes([new Uint8Array([1]), fpBytes, ephPk, nonce, ctTag]);
        }
        return { code: QR_PREFIX + toBase32(wire), fingerprint: pk.fingerprint, bytes: wire.length, truncated: packed.truncated, level: packed.level };
      } finally {
        wipeBytes(ephSk);
        wipeBytes(shared);
        wipeBytes(aeadKey);
      }
      return { code: QR_PREFIX + toBase32(wire), fingerprint: pk.fingerprint, bytes: wire.length, truncated: packed.truncated, level: packed.level, writingShort: packed.payload.wcut === 1 };
    }

    var ALNUM = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:';
    var QR_EC_L = [
      null,
      [7, 1, 19, 0, 0], [10, 1, 34, 0, 0], [15, 1, 55, 0, 0], [20, 1, 80, 0, 0], [26, 1, 108, 0, 0],
      [18, 2, 68, 0, 0], [20, 2, 78, 0, 0], [24, 2, 97, 0, 0], [30, 2, 116, 0, 0], [18, 2, 68, 2, 69],
      [20, 4, 81, 0, 0], [24, 2, 92, 2, 93], [26, 4, 107, 0, 0], [30, 3, 115, 1, 116], [22, 5, 87, 1, 88],
      [24, 5, 98, 1, 99], [28, 1, 107, 5, 108], [30, 5, 120, 1, 121], [28, 3, 113, 4, 114], [28, 3, 107, 5, 108],
      [28, 4, 116, 4, 117], [28, 2, 111, 7, 112], [30, 4, 121, 5, 122], [30, 6, 117, 4, 118], [26, 8, 106, 4, 107],
      [28, 10, 114, 2, 115], [30, 8, 122, 4, 123], [30, 3, 117, 10, 118], [30, 7, 116, 7, 117], [30, 5, 115, 10, 116],
    ];
    var QR_ALIGN = [
      null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34],
      [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50], [6, 30, 54], [6, 32, 58], [6, 34, 62],
      [6, 26, 46, 66], [6, 26, 48, 70], [6, 26, 50, 74], [6, 30, 54, 78], [6, 30, 56, 82], [6, 30, 58, 86], [6, 34, 62, 90],
      [6, 28, 50, 72, 94], [6, 26, 50, 74, 98], [6, 30, 54, 78, 102], [6, 28, 54, 80, 106], [6, 32, 58, 84, 110], [6, 30, 58, 86, 114], [6, 34, 62, 90, 118],
      [6, 26, 50, 74, 98, 122], [6, 30, 54, 78, 102, 126], [6, 26, 52, 78, 104, 130],
    ];
    var GF_EXP = new Uint8Array(512), GF_LOG = new Uint8Array(256);
    (function () {
      var x = 1;
      for (var i = 0; i < 255; i++) { GF_EXP[i] = x; GF_LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11d; }
      for (var j = 255; j < 512; j++) GF_EXP[j] = GF_EXP[j - 255];
    })();
    function gfMul(a, b) { return a && b ? GF_EXP[GF_LOG[a] + GF_LOG[b]] : 0; }
    function rsEncode(data, ecLen) {
      var poly = new Uint8Array(ecLen + 1); poly[0] = 1;
      for (var i = 0; i < ecLen; i++) {
        var rootVal = GF_EXP[i];
        for (var j = i + 1; j > 0; j--) poly[j] = poly[j] ^ gfMul(poly[j - 1], rootVal);
      }
      var rem = new Uint8Array(ecLen);
      for (var d = 0; d < data.length; d++) {
        var factor = data[d] ^ rem[0];
        for (var k = 0; k < ecLen - 1; k++) rem[k] = rem[k + 1] ^ gfMul(poly[k + 1], factor);
        rem[ecLen - 1] = gfMul(poly[ecLen], factor);
      }
      return rem;
    }
    function bchFormat(mask) {
      var data = (1 << 3) | mask, rem = data;
      for (var i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >> 9) * 0x537);
      return ((data << 10) | rem) ^ 0x5412;
    }
    function bchVersion(ver) {
      var rem = ver;
      for (var i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >> 11) * 0x1f25);
      return (ver << 12) | rem;
    }
    function qrMatrix(text) {
      var s = String(text || '');
      var isAlnum = true;
      for (var i = 0; i < s.length; i++) if (ALNUM.indexOf(s.charAt(i)) < 0) { isAlnum = false; break; }
      var rawBytes = isAlnum ? null : utf8Encode(s);
      var ver = 0, dataCap = 0;
      for (var v = 1; v <= 30; v++) {
        // 2026-11-23: version 23 is never used: jsQR 1.4.0 (the page's reader where the browser has none) cannot read
        // it, from this encoder or from qrcode.js. A larger version is always allowed, so the code steps to 24.
        if (v === 23) continue;
        var info = QR_EC_L[v];
        var capBytes = info[1] * info[2] + info[3] * info[4];
        var ccBits = isAlnum ? (v < 10 ? 9 : v < 27 ? 11 : 13) : (v < 10 ? 8 : 16);
        var payloadBits = isAlnum ? (Math.floor(s.length / 2) * 11 + (s.length % 2) * 6) : (rawBytes.length * 8);
        if (4 + ccBits + payloadBits <= capBytes * 8) { ver = v; dataCap = capBytes; break; }
      }
      if (!ver) throw new Error('Payload too large for QR version 1-30.');
      var bits = [];
      var pushBits = function (val, len) { for (var b = len - 1; b >= 0; b--) bits.push((val >>> b) & 1); };
      if (isAlnum) {
        pushBits(2, 4);
        pushBits(s.length, ver < 10 ? 9 : ver < 27 ? 11 : 13);
        for (var ai = 0; ai + 1 < s.length; ai += 2) pushBits(ALNUM.indexOf(s.charAt(ai)) * 45 + ALNUM.indexOf(s.charAt(ai + 1)), 11);
        if (s.length % 2) pushBits(ALNUM.indexOf(s.charAt(s.length - 1)), 6);
      } else {
        pushBits(4, 4);
        pushBits(rawBytes.length, ver < 10 ? 8 : 16);
        for (var bi = 0; bi < rawBytes.length; bi++) pushBits(rawBytes[bi], 8);
      }
      var capBits = dataCap * 8;
      pushBits(0, Math.min(4, capBits - bits.length));
      while (bits.length % 8) bits.push(0);
      var pad = [0xec, 0x11], pi = 0;
      while (bits.length < capBits) { pushBits(pad[pi & 1], 8); pi++; }
      var dataCw = new Uint8Array(dataCap);
      for (var ci = 0; ci < dataCap; ci++) {
        var byte = 0;
        for (var bit = 0; bit < 8; bit++) byte = (byte << 1) | bits[ci * 8 + bit];
        dataCw[ci] = byte;
      }
      var ecInfo = QR_EC_L[ver], ecLen = ecInfo[0], blocks = [], ecs = [], off = 0;
      for (var g = 0; g < 2; g++) {
        var bCnt = g === 0 ? ecInfo[1] : ecInfo[3], bLen = g === 0 ? ecInfo[2] : ecInfo[4];
        for (var b = 0; b < bCnt; b++) {
          var blk = dataCw.subarray(off, off + bLen); off += bLen;
          blocks.push(blk); ecs.push(rsEncode(blk, ecLen));
        }
      }
      var interleaved = [], maxBlk = Math.max(ecInfo[2], ecInfo[4]);
      for (var r = 0; r < maxBlk; r++) for (var b2 = 0; b2 < blocks.length; b2++) if (r < blocks[b2].length) interleaved.push(blocks[b2][r]);
      for (var e = 0; e < ecLen; e++) for (var b3 = 0; b3 < ecs.length; b3++) interleaved.push(ecs[b3][e]);

      var size = ver * 4 + 17;
      var func = new Uint8Array(size * size), base = new Uint8Array(size * size);
      var setFn = function (x, y, dark) { if (x >= 0 && y >= 0 && x < size && y < size) { func[y * size + x] = 1; base[y * size + x] = dark ? 1 : 0; } };
      var finder = function (cx, cy) {
        for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) {
          var d = Math.max(Math.abs(dx), Math.abs(dy));
          setFn(cx + dx, cy + dy, d !== 2 && d !== 4);
        }
      };
      finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
      var aligns = QR_ALIGN[ver];
      for (var ay = 0; ay < aligns.length; ay++) for (var ax = 0; ax < aligns.length; ax++) {
        if ((ax === 0 && ay === 0) || (ax === 0 && ay === aligns.length - 1) || (ax === aligns.length - 1 && ay === 0)) continue;
        for (var dy2 = -2; dy2 <= 2; dy2++) for (var dx2 = -2; dx2 <= 2; dx2++) setFn(aligns[ax] + dx2, aligns[ay] + dy2, Math.max(Math.abs(dx2), Math.abs(dy2)) !== 1);
      }
      for (var ti = 8; ti < size - 8; ti++) { setFn(ti, 6, (ti & 1) === 0); setFn(6, ti, (ti & 1) === 0); }
      for (var fi = 0; fi <= 8; fi++) { if (fi !== 6) { setFn(8, fi, false); setFn(fi, 8, false); } }
      for (var fi2 = 0; fi2 < 8; fi2++) { setFn(size - 1 - fi2, 8, false); setFn(8, size - 1 - fi2, false); }
      setFn(8, size - 8, true);
      if (ver >= 7) {
        var vBits = bchVersion(ver);
        for (var vi = 0; vi < 18; vi++) {
          var darkV = !!((vBits >>> vi) & 1), a2 = size - 11 + (vi % 3), b4 = Math.floor(vi / 3);
          setFn(a2, b4, darkV); setFn(b4, a2, darkV);
        }
      }
      var bitIdx = 0, totalBits = interleaved.length * 8;
      for (var right = size - 1; right >= 1; right -= 2) {
        if (right === 6) right = 5;
        for (var vert = 0; vert < size; vert++) {
          var y = (((right + 1) & 2) === 0) ? (size - 1 - vert) : vert;
          for (var j2 = 0; j2 < 2; j2++) {
            var x = right - j2;
            if (!func[y * size + x] && bitIdx < totalBits) {
              base[y * size + x] = (interleaved[bitIdx >> 3] >>> (7 - (bitIdx & 7))) & 1;
              bitIdx++;
            }
          }
        }
      }
      var bestMask = 0, bestPen = 1e9, bestMod = null;
      for (var m = 0; m < 8; m++) {
        var mod = new Uint8Array(base);
        for (var my = 0; my < size; my++) for (var mx = 0; mx < size; mx++) {
          if (func[my * size + mx]) continue;
          var inv = m === 0 ? ((mx + my) % 2 === 0) : m === 1 ? (my % 2 === 0) : m === 2 ? (mx % 3 === 0) : m === 3 ? ((mx + my) % 3 === 0)
            : m === 4 ? ((Math.floor(my / 2) + Math.floor(mx / 3)) % 2 === 0) : m === 5 ? (((mx * my) % 2) + ((mx * my) % 3) === 0)
            : m === 6 ? ((((mx * my) % 2) + ((mx * my) % 3)) % 2 === 0) : ((((mx + my) % 2) + ((mx * my) % 3)) % 2 === 0);
          if (inv) mod[my * size + mx] ^= 1;
        }
        var fBits = bchFormat(m);
        for (var k2 = 0; k2 < 6; k2++) mod[k2 * size + 8] = (fBits >>> k2) & 1;
        mod[7 * size + 8] = (fBits >>> 6) & 1; mod[8 * size + 8] = (fBits >>> 7) & 1; mod[8 * size + 7] = (fBits >>> 8) & 1;
        for (var k3 = 9; k3 < 15; k3++) mod[8 * size + (14 - k3)] = (fBits >>> k3) & 1;
        for (var k4 = 0; k4 < 8; k4++) mod[8 * size + (size - 1 - k4)] = (fBits >>> k4) & 1;
        for (var k5 = 8; k5 < 15; k5++) mod[(size - 15 + k5) * size + 8] = (fBits >>> k5) & 1;

        var pen = 0, darkCnt = 0;
        for (var py = 0; py < size; py++) {
          var rRun = 1, cRun = 1;
          for (var px = 0; px < size; px++) {
            var vRow = mod[py * size + px]; if (vRow) darkCnt++;
            if (px > 0) { if (vRow === mod[py * size + px - 1]) { rRun++; if (rRun === 5) pen += 3; else if (rRun > 5) pen++; } else rRun = 1; }
            if (px > 0) { if (mod[px * size + py] === mod[(px - 1) * size + py]) { cRun++; if (cRun === 5) pen += 3; else if (cRun > 5) pen++; } else cRun = 1; }
            if (px > 0 && py > 0 && vRow === mod[py * size + px - 1] && vRow === mod[(py - 1) * size + px] && vRow === mod[(py - 1) * size + px - 1]) pen += 3;
          }
        }
        var ratio = Math.abs(Math.round(darkCnt * 100 / (size * size)) - 50);
        pen += Math.floor(ratio / 5) * 10;
        if (pen < bestPen) { bestPen = pen; bestMask = m; bestMod = mod; }
      }
      return { version: ver, size: size, mask: bestMask, modules: bestMod };
    }

    var B64S = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    function toBase64(bytes) {
      var out = '', i = 0, n = bytes.length;
      for (; i + 2 < n; i += 3) {
        var v = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];
        out += B64S[(v >> 18) & 63] + B64S[(v >> 12) & 63] + B64S[(v >> 6) & 63] + B64S[v & 63];
      }
      if (i < n) {
        var v1 = bytes[i] << 16;
        if (i + 1 < n) v1 |= bytes[i + 1] << 8;
        out += B64S[(v1 >> 18) & 63] + B64S[(v1 >> 12) & 63] + (i + 1 < n ? B64S[(v1 >> 6) & 63] : '=') + '=';
      }
      return out;
    }
    var CRC_TABLE = (function () {
      var t = new Uint32Array(256);
      for (var n = 0; n < 256; n++) {
        var c = n;
        for (var b = 0; b < 8; b++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
        t[n] = c >>> 0;
      }
      return t;
    })();
    function crc32(bytes) {
      var c = 0xffffffff;
      for (var i = 0; i < bytes.length; i++) {
        c = (c >>> 8) ^ CRC_TABLE[(c ^ bytes[i]) & 0xff];
      }
      return (c ^ 0xffffffff) >>> 0;
    }
    function pngChunk(type, data) {
      var len = data.length, out = new Uint8Array(12 + len), dv = new DataView(out.buffer);
      dv.setUint32(0, len, false);
      for (var i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
      out.set(data, 8);
      dv.setUint32(8 + len, crc32(out.subarray(4, 8 + len)), false);
      return out;
    }
    function qrPngDataUrl(text, scale) {
      var qr = qrMatrix(text), qz = 4, total = qr.size + qz * 2;
      var s = scale || (total <= 85 ? 4 : 3);
      var px = total * s, rowBytes = Math.ceil(px / 8), stride = 1 + rowBytes;
      var raw = new Uint8Array(px * stride);
      for (var my = 0; my < total; my++) {
        var qy = my - qz, row = new Uint8Array(rowBytes);
        row.fill(255);
        if (qy >= 0 && qy < qr.size) {
          for (var mx = 0; mx < qr.size; mx++) {
            if (!qr.modules[qy * qr.size + mx]) continue;
            var x0 = (mx + qz) * s;
            for (var dx = 0; dx < s; dx++) {
              var x = x0 + dx;
              row[x >> 3] &= ~(128 >> (x & 7));
            }
          }
        }
        var extra = px & 7;
        if (extra) row[rowBytes - 1] &= (0xff << (8 - extra)) & 0xff;
        for (var dy = 0; dy < s; dy++) {
          var off = (my * s + dy) * stride;
          raw[off] = 0;
          raw.set(row, off + 1);
        }
      }
      var s1 = 1, s2 = 0;
      for (var a = 0; a < raw.length; a++) { s1 = (s1 + raw[a]) % 65521; s2 = (s2 + s1) % 65521; }
      var blocks = [new Uint8Array([0x78, 0x01])];
      for (var pos = 0; pos < raw.length; pos += 65535) {
        var end = Math.min(pos + 65535, raw.length), blen = end - pos, nlen = (~blen) & 0xffff;
        blocks.push(new Uint8Array([end >= raw.length ? 1 : 0, blen & 255, blen >> 8, nlen & 255, nlen >> 8]));
        blocks.push(raw.subarray(pos, end));
      }
      var adler = new Uint8Array(4);
      new DataView(adler.buffer).setUint32(0, ((s2 << 16) | s1) >>> 0, false);
      blocks.push(adler);
      var ihdr = new Uint8Array(13), iv = new DataView(ihdr.buffer);
      iv.setUint32(0, px, false); iv.setUint32(4, px, false); ihdr[8] = 1; ihdr[9] = 0;
      var png = concatBytes([
        new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
        pngChunk('IHDR', ihdr),
        pngChunk('IDAT', concatBytes(blocks)),
        pngChunk('IEND', new Uint8Array(0)),
      ]);
      return { url: 'data:image/png;base64,' + toBase64(png), width: px, height: px, version: qr.version, size: qr.size, bytes: png };
    }
    function qrImgEl(doc, text, ariaLabel, scale) {
      var p = qrPngDataUrl(text, scale);
      var img = doc.createElement('img');
      img.className = 'qr-img';
      img.src = p.url;
      img.width = p.width;
      img.height = p.height;
      img.alt = ariaLabel || 'Sealed result QR code';
      img.setAttribute('data-qr-version', String(p.version));
      return img;
    }

    return {
      PK_PREFIX: PK_PREFIX, PK2_PREFIX: PK2_PREFIX, QR_PREFIX: QR_PREFIX, HKDF_INFO: HKDF_INFO, HKDF_INFO2: HKDF_INFO2, MAX_QR_PLAINTEXT: MAX_QR_PLAINTEXT, QR_UNITS: QR_UNITS,
      utf8Encode: utf8Encode, concatBytes: concatBytes, randomBytes: randomBytes, toHex: toHex,
      toBase64Url: toBase64Url, fromBase64Url: fromBase64Url, toBase32: toBase32,
      sha256: sha256, hmacSha256: hmacSha256, hkdfSha256: hkdfSha256,
      x25519: x25519, x25519Public: x25519Public, isAllZero: isAllZero,
      chacha20Block: chacha20Block, chacha20Xor: chacha20Xor, poly1305: poly1305, poly1305MacData: poly1305MacData, aeadSeal: aeadSeal, wipeBytes: wipeBytes,
      fingerprintOf: fingerprintOf, parsePublicKey: parsePublicKey, compactResult: compactResult,
      sealResult: sealResult, qrMatrix: qrMatrix, qrPngDataUrl: qrPngDataUrl, qrImgEl: qrImgEl,
    };
  }

  // Teacher-side decryption, keypair generation, Base32 decoding, and result expansion.
  var st = buildStudentQrRuntime(root);
  var SK_PREFIX = 'AFSK1.';
  var B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

  function utf8Decode(bytes) {
    if (typeof TextDecoder === 'function') return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    var out = '', i = 0;
    while (i < bytes.length) {
      var b0 = bytes[i++];
      if (b0 < 0x80) out += String.fromCharCode(b0);
      else if ((b0 & 0xe0) === 0xc0) out += String.fromCharCode(((b0 & 31) << 6) | (bytes[i++] & 63));
      else if ((b0 & 0xf0) === 0xe0) out += String.fromCharCode(((b0 & 15) << 12) | ((bytes[i++] & 63) << 6) | (bytes[i++] & 63));
      else {
        var cp = (((b0 & 7) << 18) | ((bytes[i++] & 63) << 12) | ((bytes[i++] & 63) << 6) | (bytes[i++] & 63)) - 0x10000;
        out += String.fromCharCode(0xd800 | (cp >> 10), 0xdc00 | (cp & 0x3ff));
      }
    }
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
  function aeadUnseal(key32, nonce12, sealed, aad) {
    if (!key32 || key32.length !== 32 || !nonce12 || nonce12.length !== 12 || !sealed || sealed.length < 16) return null;
    var ct = sealed.subarray(0, sealed.length - 16), tag = sealed.subarray(sealed.length - 16);
    var otkBlock = st.chacha20Block(key32, 0, nonce12);
    var otk = otkBlock.subarray(0, 32);
    try {
      var want = st.poly1305(otk, st.poly1305MacData(aad || new Uint8Array(0), ct));
      var diff = 0;
      for (var i = 0; i < 16; i++) diff |= tag[i] ^ want[i];
      if (diff !== 0) return null;
      return st.chacha20Xor(key32, 1, nonce12, ct);
    } finally {
      st.wipeBytes(otkBlock);
    }
  }
  function parseSecretKey(raw) {
    var text = raw;
    if (raw && typeof raw === 'object' && typeof raw.secretKey === 'string') text = raw.secretKey;
    var clean = String(text || '').trim();
    if (clean.indexOf(SK_PREFIX) !== 0) return null;
    var bytes = st.fromBase64Url(clean.slice(SK_PREFIX.length));
    if (!bytes || bytes.length !== 32 || st.isAllZero(bytes)) return null;
    var pub = st.x25519Public(bytes);
    return { secretKey: SK_PREFIX + st.toBase64Url(bytes), bytes: bytes, publicBytes: pub, publicKey: st.PK_PREFIX + st.toBase64Url(pub), fingerprint: st.fingerprintOf(pub) };
  }
  function generateKeyPair(label) {
    var sk = st.randomBytes(32);
    sk[0] &= 248; sk[31] &= 127; sk[31] |= 64;
    var pk = st.x25519Public(sk);
    return {
      kind: 'alloflow-packet-qr-key',
      version: 1,
      label: String(label || '').trim().slice(0, 80),
      createdAt: new Date().toISOString(),
      fingerprint: st.fingerprintOf(pk),
      publicKey: st.PK_PREFIX + st.toBase64Url(pk),
      secretKey: SK_PREFIX + st.toBase64Url(sk),
    };
  }
  // What a version 2 payload leaves out, in plain words for the teacher page (level 0: nothing).
  function leftOutOf(p) {
    var c = Math.max(0, Math.min(3, Math.round(Number(p.c) || 0)));
    var cn = Array.isArray(p.cn) ? p.cn : [0, 0];
    var omitted = { level: c, times: c >= 1, noWording: c >= 2 ? Math.max(0, Number(cn[0]) || 0) : 0, missedNoWording: c >= 3 ? Math.max(0, Number(cn[1]) || 0) : 0, helpsAsTotals: c >= 3 && !!p.pt };
    if (p.wcut === 1) omitted.writing = true;
    return omitted;
  }
  // 2026-12-07 (round 3): a long result with teaching may come in the tight form (compactResult: xd, T, z). It is
  // turned back into the plain version 2 form here, so everything below reads one form. A payload with none of the
  // three is returned as it is: a code sealed before this build reads exactly as it did.
  function plainFormOf(p) {
    if (p.z == null && p.xd == null && p.T == null && p.F == null && p.M == null) return p;
    var B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
    var K = typeof p.K === 'string' ? p.K : '', n = K.length;
    if (n > 2000) return null;
    var q = {}, X = {}, i, k, x;
    Object.keys(p).forEach(function (key) { q[key] = p[key]; });
    if (p.X && typeof p.X === 'object') Object.keys(p.X).forEach(function (xi) {
      var from = p.X[xi];
      if (!from || typeof from !== 'object' || Array.isArray(from) || xi === '__proto__' || xi === 'constructor' || xi === 'prototype') return;
      var to = {};
      Object.keys(from).forEach(function (key) { if (key !== '__proto__' && key !== 'constructor' && key !== 'prototype') to[key] = from[key]; });
      X[xi] = to;
    });
    var z = isFinite(Number(p.z)) ? Math.max(0, Math.round(Number(p.z))) : 0;
    var own = function (o, key) { return Object.prototype.hasOwnProperty.call(o, key); };
    if (Array.isArray(p.xd)) {
      var dAt = Number(p.xd[0]), dSs = typeof p.xd[1] === 'string' ? p.xd[1].slice(0, 8) : '';
      for (i = 0; i < n; i++) {
        k = B64.indexOf(K.charAt(i));
        if (k < 0) return null;
        if ((k & 8) || !(k & 4) || (k & 2) || ((k >> 4) & 3) !== 3) continue;
        x = own(X, i) ? X[i] : (X[i] = {});
        if (x.at == null && isFinite(dAt) && dAt > 3) x.at = Math.round(dAt);
        if (x.ss == null) { if (dSs) x.ss = dSs; } else if (x.ss === '-') delete x.ss;
      }
    }
    if (typeof p.T === 'string') {
      var pieces = p.T ? p.T.split(',') : [], used = 0;
      for (i = 0; i < n; i++) {
        k = B64.indexOf(K.charAt(i));
        if (k < 0) return null;
        if (!(k & 8)) continue;
        var m = /^([fsa-])([0-9]{0,3}):([a-z0-9_]{1,16})(?:>([a-z0-9_]{1,16}))?(?:\/([a-z0-9]{2,16}))?$/.exec(pieces[used++] || '');
        if (!m) return null;
        x = { pt: 'te', tk: m[1], ts: m[3] };
        if (m[2] !== '') x.ta = Number(m[2]);
        if (m[4]) x.ps = m[4];
        if (m[5]) x.su = m[5];
        X[i] = x;
      }
      if (used !== pieces.length) return null;
      delete q.T; delete q.tk;
    }
    if (z & 16) {
      for (i = 0; i + 1 < n; i++) {
        var here = B64.indexOf(K.charAt(i)), next = B64.indexOf(K.charAt(i + 1)), nx = own(X, i + 1) ? X[i + 1] : null;
        if (here < 0 || next < 0) return null;
        if ((here & 8) || !(next & 8) || !nx || nx.pt !== 'te' || (nx.tk !== 'f' && nx.tk !== 's')) continue;
        x = own(X, i) ? X[i] : (X[i] = {});
        if (x.t == null) x.t = 2; else if (x.t === 0) delete x.t;
      }
    }
    if (typeof p.F === 'string') {
      var fuPieces = p.F ? p.F.split(',') : [];
      for (i = 0; i < fuPieces.length; i++) {
        var fm = /^([0-9]{1,4})([pt][nfm-][ibsm=-][0-9]{0,3}:[a-z0-9_]{0,16})$/.exec(fuPieces[i]);
        if (!fm || Number(fm[1]) >= n) return null;
        x = own(X, Number(fm[1])) ? X[Number(fm[1])] : (X[Number(fm[1])] = {});
        x.fu = fm[2];
      }
      delete q.F;
    }
    if (typeof p.M === 'string') {
      var mPieces = p.M ? p.M.split(',') : [];
      for (i = 0; i < mPieces.length; i++) {
        var mm = /^([0-9]{1,4})([a-z][a-z0-9_]{0,11})?(?:>([a-z0-9_]{1,16}))?$/.exec(mPieces[i]);
        if (!mm || Number(mm[1]) >= n) return null;
        x = own(X, Number(mm[1])) ? X[Number(mm[1])] : (X[Number(mm[1])] = {});
        if (mm[2]) x.ms = mm[2];
        if (mm[3]) x.ps = mm[3];
      }
      delete q.M;
    }
    if ((z & 32) && typeof p.sid === 'string' && p.sid.charAt(0) === '~') {
      var sidBytes = st.fromBase64Url(p.sid.slice(1));
      if (!sidBytes || sidBytes.length !== 16) return null;
      var hex = '';
      for (i = 0; i < 16; i++) hex += (sidBytes[i] < 16 ? '0' : '') + sidBytes[i].toString(16);
      q.sid = hex.slice(0, 8) + '-' + hex.slice(8, 12) + '-' + hex.slice(12, 16) + '-' + hex.slice(16, 20) + '-' + hex.slice(20);
    }
    if (z & 1) {
      var STEP_LONG = { a: 'again', s: 'slower', c: 'cue', m: 'model', l: 'letter', r: 'reveal', h: 'hint', w: 'show' };
      var S = [], sAt = {}, P = [], any = false;
      for (i = 0; i < n; i++) {
        x = own(X, i) ? X[i] : null;
        var codes = !x ? [] : Array.isArray(x.ss) ? x.ss : (typeof x.ss === 'string' ? x.ss.slice(0, 8).split('') : []);
        var names = [], counts = {};
        codes.slice(0, 8).forEach(function (code) {
          var cs = String(code || '').slice(0, 20);
          if (!cs) return;
          var name = 'help_' + (own(STEP_LONG, cs) ? STEP_LONG[cs] : cs);
          if (!own(counts, name)) { counts[name] = 0; names.push(name); }
          counts[name]++;
        });
        var pairs = [];
        names.forEach(function (name) {
          if (!own(sAt, name)) { sAt[name] = S.length; S.push(name); }
          pairs.push(sAt[name], counts[name]);
        });
        if (pairs.length) any = true;
        P.push(pairs.length ? pairs : 0);
      }
      if (any) { q.S = S; q.P = P; }
    }
    var at = (Math.round(Number(p.c)) || 0) >= 2 ? 3 : 2;
    var rowsIn = p.R;
    if ((z & 8) && typeof p.R === 'string') {
      // One string: an empty cell is 0 and "=" is 1. The item number (from level 2) and the time are numbers.
      rowsIn = (p.R === '' && (at === 3 || n === 0) ? [] : p.R.split('|')).map(function (text) {
        if (text === '') return 0;
        return text.split(',').map(function (cv, ci) {
          if (cv === '') return ci === at - 1 ? '' : 0;
          if (cv === '=') return 1;
          if ((at === 3 && ci === 0) || (at === 2 && ci === 4)) return Number(cv);
          return cv;
        });
      });
      if (rowsIn.length > 2000) return null;
      q.R = rowsIn;
    }
    if ((z & 4) && Array.isArray(rowsIn)) {
      q.R = rowsIn.map(function (row) {
        if (!Array.isArray(row)) return row;
        var r = row.slice();
        if (r[at] === 1) r[at] = r[at - 1];
        if (typeof r[at + 1] === 'string') r[at + 1] = r[at + 1] ? r[at + 1].split(' ') : 0;
        return r;
      });
    }
    if (Object.keys(X).length) q.X = X; else delete q.X;
    delete q.xd; delete q.z;
    return q;
  }
  // Version 2 (2026-11-23): every item comes back with what is counted from it; see compactResult.
  // wordsBack (z 2 of the tight form): a teaching row's wording is built again from the row before it, below.
  function expandItemsV2(p, wordsBack) {
    var B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', B36 = '0123456789abcdefghijklmnopqrstuvwxyz';
    var K = typeof p.K === 'string' ? p.K : '', n = K.length;
    if (n > 2000) return null;
    var acts = Array.isArray(p.A) ? p.A.map(String) : [];
    var G = typeof p.G === 'string' ? p.G : '', D = typeof p.D === 'string' ? p.D : '', O = typeof p.O === 'string' ? p.O : '';
    if ((G && G.length !== n) || (D && D.length !== 2 * n) || (O && O.length !== n)) return null;
    var X = p.X && typeof p.X === 'object' ? p.X : {};
    var S = Array.isArray(p.S) ? p.S.map(String) : [], P = Array.isArray(p.P) ? p.P : null;
    if (P && P.length !== n) return null;
    var c = leftOutOf(p).level;
    var R = Array.isArray(p.R) ? p.R : [];
    var detail = {};
    if (c <= 1) {
      if (R.length !== n) return null;
      R.forEach(function (row, i) { detail[i] = Array.isArray(row) ? row : []; });
    } else {
      for (var j = 0; j < R.length; j++) {
        var row = R[j];
        if (!Array.isArray(row) || typeof row[0] !== 'number' || row[0] !== Math.floor(row[0]) || row[0] < 0 || row[0] >= n || detail[row[0]]) return null;
        detail[row[0]] = row.slice(1);
      }
    }
    var seq = {}, items = [];
    for (var i = 0; i < n; i++) {
      var k = B64.indexOf(K.charAt(i));
      var act = acts[G ? B36.indexOf(G.charAt(i)) : 0];
      if (k < 0 || act == null) return null;
      var practice = !!(k & 8);
      var x = X[i] && typeof X[i] === 'object' ? X[i] : {};
      var slot = seq['a:' + act] || (seq['a:' + act] = [0, 0]);
      var dflt = (practice ? 'p' : '') + slot[practice ? 1 : 0]++;
      var d = detail[i] || null;
      var itemId;
      if (d && typeof d[0] === 'string' && d[0] !== '') itemId = d[0].charAt(0) === '=' ? d[0].slice(1) : act + '-' + d[0];
      else {
        itemId = act + '-' + dflt;
        // An item with no wording keeps the part of its id that is counted from: new or known, matching or conflicting.
        if (!d && O) {
          var o = Number(O.charAt(i)) || 0, agree = Math.floor(o / 3), role = o % 3;
          itemId += (agree === 1 ? '-match' : agree === 2 ? '-conflict' : '') + (role === 1 ? '-new' : role === 2 ? '-known' : '');
        }
      }
      var target = d && d[2] != null && d[2] !== 0 && d[2] !== '' ? String(d[2]) : '';
      var r = d ? d[3] : 0;
      var supports = {};
      var pairs = P && Array.isArray(P[i]) ? P[i] : [];
      for (var s = 0; s + 1 < pairs.length; s += 2) {
        var sk = S[pairs[s]];
        if (typeof sk !== 'string' || !sk || sk === '__proto__' || sk === 'constructor' || sk === 'prototype') continue;
        var sv = pairs[s + 1];
        if (typeof sv === 'number' || typeof sv === 'boolean' || typeof sv === 'string') supports[sk] = sv;
      }
      var item = {
        n: Number(x.n) > 0 ? Number(x.n) : i + 1,
        itemId: itemId,
        activity: act,
        word: d && d[1] != null && d[1] !== 0 ? String(d[1]) : '',
        target: target === '' ? null : target,
        responses: r === 1 ? [target] : Array.isArray(r) ? r.map(String) : [],
        attempts: Number(x.at) > 3 ? Math.round(Number(x.at)) : (k >> 4) & 3,
        firstTry: !!(k & 1),
        correct: !!(k & 2),
        done: !!(k & 4),
        ms: c === 0 && d ? Math.max(0, Number(d[4]) || 0) : 0,
        supports: supports,
        practice: practice ? (typeof x.p === 'string' && x.p ? x.p : (x.pt === 'te' ? 'teaching' : 'practice')) : null,
        flag: typeof x.f === 'string' ? x.f : '',
      };
      if (typeof x.hm === 'string' && x.hm) item.helpMode = x.hm.slice(0, 20);
      else if (typeof p.hm === 'string' && p.hm && (x.hl != null || x.pt || x.fu || x.ts || x.t === 1 || x.t === 2 || p.hm === 'dynamic' || p.hm === 'practice' || p.hm === 'check' || p.hm === 'custom')) item.helpMode = p.hm.slice(0, 20);
      if (x.hl !== '' && x.hl != null && isFinite(Number(x.hl))) {
        item.helpLevel = Math.max(0, Math.min(5, Math.round(Number(x.hl))));
      } else if (typeof p.hm === 'string' && p.hm && p.hm !== 'check' && !practice && item.firstTry && item.correct && item.done) {
        item.helpLevel = 0;
      } else if (p.h5 === 1 && typeof p.hm === 'string' && p.hm && p.hm !== 'check' && !practice && item.done && !item.correct) {
        // 2026-12-07: p.h5 says a finished, missed item with no level of its own had help level 5.
        item.helpLevel = 5;
      }
      // 2026-12-07: step and support codes may come as one string ("ascm", "cptbbh") in place of a list.
      var ssCodes = Array.isArray(x.ss) ? x.ss : (typeof x.ss === 'string' ? x.ss.slice(0, 8).split('') : []);
      if (ssCodes.length) {
        var STEP_LONG = { a: 'again', s: 'slower', c: 'cue', m: 'model', l: 'letter', r: 'reveal', h: 'hint', w: 'show' };
        item.stepsSeen = ssCodes.slice(0, 8).map(function (s) {
          var cs = String(s || '').slice(0, 20);
          return (cs && Object.prototype.hasOwnProperty.call(STEP_LONG, cs)) ? STEP_LONG[cs] : cs;
        }).filter(Boolean);
      }
      if (x.mf === 1 || x.mf === true) item.modeledFirst = true;
      // 2026-12-07: p.so is the sound source of the whole result; an item's own x.so wins ("-" is none). A teaching
      // item has a source only when it names one.
      var soCode = typeof x.so === 'string' && x.so ? x.so : ((p.so === 't' || p.so === 'd') && x.pt !== 'te' ? p.so : '');
      if (soCode === 't' || soCode === 'teacher') item.soundSource = 'teacher';
      else if (soCode === 'd' || soCode === 'dictionary') item.soundSource = 'dictionary';
      if (typeof x.ph === 'string' && x.ph) item.phase = x.ph.slice(0, 60);
      else if (typeof p.ph === 'string' && p.ph) item.phase = p.ph.slice(0, 32);
      // 2026-12-07 (see compactResult): p.dp === 1 makes an item with no part a pretest item; x.fu holds a follow-up
      // item's part, kind of word, where the miss happened, items since teaching and taught sound; x.tk is teachKind
      // (p.tk === 1: "full" when not said); x.ms is missedSound. Anything that is not a known code is left out.
      var TK_LONG = { f: 'full', s: 'short', a: 'adult' }, TF_LONG = { i: 'isolation', b: 'blending', s: 'segmentation', m: 'manipulation' };
      var fu = typeof x.fu === 'string' ? /^([pt])([nfm-])([ibsm=-])([0-9]{0,3}):([\s\S]{0,16})$/.exec(x.fu) : null;
      if (fu) {
        item.part = fu[1] === 'p' ? 'posttest' : 'transfer';
      } else if (typeof x.pt === 'string' && x.pt) {
        var ptMap = { pr: 'pretest', te: 'teaching', po: 'posttest', tr: 'transfer', pretest: 'pretest', teaching: 'teaching', posttest: 'posttest', transfer: 'transfer' };
        if (Object.prototype.hasOwnProperty.call(ptMap, x.pt)) item.part = ptMap[x.pt];
      } else if (p.dp === 1) item.part = 'pretest';
      if (fu && fu[5]) item.taughtSound = fu[5];
      else if (typeof x.ts === 'string' && x.ts) item.taughtSound = x.ts.slice(0, 16);
      if (typeof x.ps === 'string' && x.ps) item.pickedSound = x.ps.slice(0, 16);
      if (item.part === 'teaching') {
        if (typeof x.tk === 'string' && Object.prototype.hasOwnProperty.call(TK_LONG, x.tk)) item.teachKind = TK_LONG[x.tk];
        else if (x.tk == null && p.tk === 1) item.teachKind = 'full';
      }
      if (fu) {
        if (fu[3] === '=') { if (Object.prototype.hasOwnProperty.call({ isolation: 1, blending: 1, segmentation: 1, manipulation: 1 }, act)) item.taughtFrom = act; }
        else if (fu[3] !== '-') item.taughtFrom = TF_LONG[fu[3]];
      }
      if (typeof x.ms === 'string' && /^[a-z][a-z0-9_]{0,11}$/.test(x.ms) && !item.correct) item.missedSound = x.ms;
      var suCodes = Array.isArray(x.su) ? x.su : (typeof x.su === 'string' ? (x.su.slice(0, 16).match(/[a-z0-9]{2}/g) || []) : []);
      if (suCodes.length) {
        var SUP_LONG = { cp: 'contrast_pair', tb: 'throat_buzz', mc: 'mouth_contrast', ss: 'stretch_sound', sv: 'short_vowel', bh: 'box_highlight', l1: 'l1_bridge', mt: 'mouth_tip', kw: 'key_word', sw: 'say_with_me', yt: 'your_turn', wm: 'word_model', rm: 'reminder' };
        item.supportsUsed = suCodes.slice(0, 8).map(function (s) {
          var cs = String(s || '').slice(0, 24);
          return (cs && Object.prototype.hasOwnProperty.call(SUP_LONG, cs)) ? SUP_LONG[cs] : cs;
        }).filter(Boolean);
      }
      if (x.t === 1 || (item.part === 'teaching' && item.taughtSound)) {
        item.teach = {
          sound: item.taughtSound || '',
          picked: item.pickedSound || null,
          at: x.ta != null && isFinite(Number(x.ta)) ? Math.max(0, Math.round(Number(x.ta))) : null,
          supports: Array.isArray(item.supportsUsed) ? item.supportsUsed.slice() : [],
        };
      }
      if (fu) {
        if (fu[2] !== '-') item.transferType = fu[2] === 'n' ? 'near' : fu[2] === 'f' ? 'farther' : 'made-up';
        if (fu[4] && Number(fu[4]) >= 1) item.itemsAfterTeaching = Math.min(200, Number(fu[4]));
        // The id of a follow-up item written as "~" and its ending is built again from the sound, kind and word.
        if (d && typeof d[0] === 'string' && d[0].charAt(0) === '~' && item.taughtSound && item.transferType) {
          var tail = d[0].slice(1);
          item.itemId = 'tr-' + item.taughtSound + '-' + item.transferType + '-' + item.word + (tail === 'p' ? '-post' : tail ? '-' + tail : '');
        }
      } else {
        if (typeof x.tt === 'string' && /^(near|farther|made-up|nonword)$/.test(x.tt)) {
          item.transferType = x.tt === 'nonword' ? 'made-up' : x.tt;
        }
        if (x.ia != null && isFinite(Number(x.ia)) && Number(x.ia) >= 1) {
          item.itemsAfterTeaching = Math.min(200, Math.round(Number(x.ia)));
        }
      }
      if (Array.isArray(x.qm) && x.qm.length) {
        var qmOut = [];
        x.qm.slice(0, 12).forEach(function (row) {
          if (!Array.isArray(row)) return;
          var entry = {
            n: Math.max(1, Math.round(Number(row[0]) || (qmOut.length + 1))),
            id: row[1] ? String(row[1]).slice(0, 40) : '',
            page: Math.max(1, Math.round(Number(row[2]) || 1)),
            kind: row[3] ? String(row[3]).slice(0, 16) : 'open',
            prompt: row[9] ? String(row[9]).slice(0, 240) : '',
          };
          if (row[4]) entry.skill = String(row[4]).slice(0, 40);
          if (row[5]) entry.helpMode = String(row[5]).slice(0, 20);
          if (row[6] !== '' && row[6] != null && Number(row[6]) >= 0 && isFinite(Number(row[6]))) {
            entry.helpLevel = Math.max(0, Math.min(5, Math.round(Number(row[6]))));
          }
          if (Array.isArray(row[7]) && row[7].length) {
            entry.stepsSeen = row[7].slice(0, 8).map(function (s) { return String(s || '').slice(0, 20); }).filter(Boolean);
          }
          if (row[8]) entry.source = String(row[8]).slice(0, 40);
          qmOut.push(entry);
        });
        if (qmOut.length) item.questionMeta = qmOut;
      }
      if (!d) item.qrNoWording = true;
      if (D) {
        var dc = D.charAt(2 * i), dp = D.charAt(2 * i + 1);
        item.digitsCorrect = x.dc != null ? Number(x.dc) : dc === '-' ? null : B36.indexOf(dc);
        item.digitsPossible = x.dp != null ? Number(x.dp) : dp === '-' ? null : B36.indexOf(dp);
        if (item.digitsCorrect !== null && !(item.digitsCorrect >= 0)) return null;
        if (item.digitsPossible !== null && !(item.digitsPossible >= 0)) return null;
      }
      items.push(item);
    }
    // 2026-12-07: x.t === 2: the sound, picked sound and place are read from the teaching row that comes next.
    for (var li = 0; li + 1 < items.length; li++) {
      var ledX = X[li] && typeof X[li] === 'object' ? X[li] : null, taughtRow = items[li + 1];
      if (!ledX || ledX.t !== 2 || items[li].part === 'teaching' || taughtRow.part !== 'teaching' || !taughtRow.taughtSound) continue;
      items[li].taughtSound = taughtRow.taughtSound;
      if (taughtRow.pickedSound) items[li].pickedSound = taughtRow.pickedSound;
      items[li].teach = { sound: taughtRow.taughtSound, picked: taughtRow.pickedSound || null, at: taughtRow.teach ? taughtRow.teach.at : null, supports: [] };
    }
    // Re-hydrate deduplicated item.teach.supports from the matching explicit teaching row.
    for (var ti = 0; ti < items.length; ti++) {
      var curT = items[ti];
      if (!curT || curT.part === 'teaching' || !curT.teach || !curT.teach.sound || (Array.isArray(curT.teach.supports) && curT.teach.supports.length)) continue;
      for (var tj = ti + 1; tj < items.length; tj++) {
        var nextT = items[tj];
        if (nextT && nextT.part === 'teaching' && nextT.taughtSound === curT.teach.sound && Array.isArray(nextT.supportsUsed) && nextT.supportsUsed.length) {
          curT.teach.supports = nextT.supportsUsed.slice();
          break;
        }
      }
    }
    if (wordsBack) {
      for (var wi = 1; wi < items.length; wi++) {
        var tw = items[wi], pw = items[wi - 1];
        if (tw.part !== 'teaching' || tw.word !== '' || !tw.taughtSound || pw.qrNoWording || pw.word === '') continue;
        tw.word = pw.word;
        tw.target = tw.taughtSound;
        tw.itemId = pw.itemId + (tw.teachKind === 'adult' ? '-adult-' + tw.taughtSound : '');
        delete tw.qrNoWording;
      }
    }
    // The recall time is carried as the two numbers the results file states (how many facts, their middle time), and
    // given back to that many first-try facts, so the rebuilt summary states the same two numbers.
    if (Array.isArray(p.rs) && Number(p.rs[0]) > 0 && Number(p.rs[1]) >= 0) {
      var left = Math.round(Number(p.rs[0]));
      items.forEach(function (it) { if (left > 0 && !it.practice && it.activity !== 'letter_tracing' && it.firstTry) { it.recallMs = Math.round(Number(p.rs[1])); left--; } });
    }
    return items;
  }
  function expandResult(p) {
    if (!p || typeof p !== 'object' || (p.v !== 1 && p.v !== 2)) return null;
    var v2 = p.v === 2;
    var wordsBack = false;
    if (v2) {
      wordsBack = !!((isFinite(Number(p.z)) ? Math.round(Number(p.z)) : 0) & 2);
      p = plainFormOf(p);
      if (!p) return null;
    }
    var mode = (v2 ? p.m === 1 : p.m === 'check') ? 'check' : 'practice';
    var sum = Array.isArray(p.sum) ? p.sum : [0, 0, 0, 0, 0, 0];
    var items;
    if (v2) {
      items = expandItemsV2(p, wordsBack);
      if (!items) return null;
    } else {
      // Version 1 (files sealed before 2026-11-23). A condensed version 1 code (p.tr) holds only some of the missed
      // items: unsealResult refuses it, because no right score can be counted from it.
      items = (Array.isArray(p.it) ? p.it : []).map(function (row, idx) {
        var r = Array.isArray(row) ? row : [];
        var item = {
          n: Number(r[0]) || (idx + 1),
          itemId: String(r[1] || 'item') + '-' + idx,
          activity: String(r[1] || ''),
          word: String(r[2] || ''),
          target: r[3] != null && r[3] !== '' ? String(r[3]) : null,
          responses: Array.isArray(r[4]) ? r[4].map(String) : [],
          attempts: Number(r[5]) || 0,
          firstTry: !!r[6],
          correct: !!r[7],
          done: true,
          ms: Number(r[8]) || 0,
          supports: {},
          practice: r[12] || null,
          flag: String(r[9] || ''),
        };
        if (r[10] != null) item.digitsCorrect = Number(r[10]);
        if (r[11] != null) item.digitsPossible = Number(r[11]);
        return item;
      });
    }
    var totals = {};
    if (v2) {
      if (p.pt && typeof p.pt === 'object') Object.keys(p.pt).slice(0, 24).forEach(function (k) {
        if (!k || k === '__proto__' || k === 'constructor' || k === 'prototype') return;
        totals[k] = Number(p.pt[k]) || 0;
      });
      else items.forEach(function (it) {
        Object.keys(it.supports).forEach(function (k) {
          if (!k || k === '__proto__' || k === 'constructor' || k === 'prototype') return;
          var n = Number(it.supports[k]) || 0;
          if (n > 0) totals[k] = (Object.prototype.hasOwnProperty.call(totals, k) ? totals[k] : 0) + n;
        });
      });
    } else if (p.sup && typeof p.sup === 'object') {
      Object.keys(p.sup).slice(0, 24).forEach(function (k) {
        if (!k || k === '__proto__' || k === 'constructor' || k === 'prototype') return;
        var v = p.sup[k];
        if (typeof v === 'number' || typeof v === 'boolean' || typeof v === 'string') totals[k] = v;
      });
    }
    var started = String(p.s || '');
    var finished = String(p.e || '');
    if (v2 && finished.length === 8 && started.length === 25) finished = started.slice(0, 11) + finished + started.slice(19);
    var activeMs = Math.max(0, Number(p.a) || 0) * 1000;
    var pktOut = { id: String(p.pid || ''), version: String(p.rev || ''), engine: 'alloflow-packet/1', form: String(p.f || ''), mode: mode };
    if (typeof p.hm === 'string' && p.hm) pktOut.helpMode = p.hm.slice(0, 20);
    if (typeof p.ph === 'string' && p.ph) pktOut.phase = p.ph.slice(0, 32);
    var safeAt = {};
    if (p.at && typeof p.at === 'object' && !Array.isArray(p.at)) {
      Object.keys(p.at).slice(0, 40).forEach(function (k) {
        if (!k || k === '__proto__' || k === 'constructor' || k === 'prototype') return;
        if (typeof p.at[k] === 'string') safeAt[k] = p.at[k].slice(0, 60);
      });
    }
    var out = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      player: 'alloflow-word-sounds-take-home/2',
      sessionId: String(p.sid || ''),
      packet: pktOut,
      lessonId: String(p.pid || ''),
      revision: String(p.rev || ''),
      lessonTitle: String(p.t || ''),
      activityTitles: safeAt,
      learner: String(p.l || ''),
      learnerName: String(p.l || ''),
      startedAt: started,
      finishedAt: finished,
      startedLocal: started,
      finishedLocal: finished,
      durationMs: v2 ? Math.max(0, Number(p.du) || 0) * 1000 : activeMs,
      timesAreFromTheLearnerDevice: true,
      items: items,
      summary: { items: Number(sum[0]) || 0, done: Number(sum[1]) || 0, firstTry: Number(sum[2]) || 0, afterRetry: Number(sum[3]) || 0, missed: Number(sum[4]) || 0, practised: Number(sum[5]) || 0 },
      qrLeftOut: v2 ? leftOutOf(p) : { level: p.tr ? 9 : 0, times: false, noWording: 0, missedNoWording: 0, helpsAsTotals: false },
      qrTruncated: v2 ? leftOutOf(p).level > 0 || p.wcut === 1 : !!p.tr,
      qrSupports: totals,
    };
    if (!v2 || p.a != null) out.activeMs = activeMs;
    if (mode === 'check' && p.sc && typeof p.sc === 'object') {
      var sc = p.sc;
      out.score = {
        measure: sc.m || '', score: sc.s != null ? sc.s : null, scoreUnit: (typeof sc.u === 'number' ? st.QR_UNITS[sc.u] : sc.u) || '',
        digitsCorrect: sc.dc != null ? sc.dc : null, digitsPossible: sc.dp != null ? sc.dp : null,
        itemsCorrect: Number(sc.ic) || 0, itemsAttempted: Number(sc.ia) || 0,
        timeLimitS: sc.tl != null ? sc.tl : null, elapsedS: Number(sc.el) || 0,
        hiddenS: Number(sc.hd) || 0, pausedS: Number(sc.ps) || 0, pauses: Number(sc.pn) || 0,
        directionsHeard: Number(sc.dh) || 0, completion: sc.cm || '', prorated: !!sc.pr,
        noScoreReason: sc.nr || '', scoringVersion: sc.sv || 3, formVersion: sc.fv || 2,
        attempt: Number(sc.at) || 1, flags: Array.isArray(sc.fl) ? sc.fl : [], tools: Array.isArray(sc.tl2) ? sc.tl2 : [],
      };
      if (sc.un) { out.score.untimed = true; out.score.usualTimeLimitS = sc.ut != null ? sc.ut : null; }
      if (sc.et != null) out.score.estimatedTier = Number(sc.et);
      if (sc.tlw != null) out.score.tierLow = Number(sc.tlw);
      if (sc.thi != null) out.score.tierHigh = Number(sc.thi);
      if (sc.th != null) out.score.theta = Number(sc.th);
      if (sc.se != null) out.score.se = Number(sc.se);
      if (sc.au != null) out.score.automatic = Number(sc.au);
      if (sc.nt != null) out.score.teachNextTier = Number(sc.nt);
      if (sc.nl != null) out.score.teachNextLevel = Number(sc.nl);
      if (sc.dm) out.score.deliveryMode = String(sc.dm);
      if (sc.st != null) out.score.startTier = Number(sc.st);
      if (sc.sl != null) out.score.startLevel = Number(sc.sl);
      if (sc.pi) out.score.poolId = String(sc.pi);
      if (sc.sr) out.score.stopReason = String(sc.sr);
      if (sc.rp != null) out.score.replays = Number(sc.rp);
      if (sc.af != null) out.score.audioFailures = Number(sc.af);
      if (sc.vf != null) out.score.voiceFallbacks = Number(sc.vf);
      if (sc.cl != null) out.score.choiceListens = Number(sc.cl);
      if (sc.sa) out.score.slowAudioUsed = true;
      if (sc.wr) out.score.warmupResult = String(sc.wr);
      if (sc.hl) out.score.homeLanguageOn = true;
      if (sc.ev) out.score.engineVersion = String(sc.ev);
      if (sc.fr) out.score.floorReached = true;
    }
    return out;
  }
  function unsealResult(qrCodeStr, secretKeyStr) {
    var sk = parseSecretKey(secretKeyStr);
    if (!sk) return { ok: false, reason: 'invalid_key' };
    var clean = String(qrCodeStr || '').trim().toUpperCase().replace(/\s+/g, '');
    if (clean.indexOf(st.QR_PREFIX) !== 0) return { ok: false, reason: 'format' };
    var body = clean.slice(st.QR_PREFIX.length);
    var wire = fromBase32(body);
    if (!wire) return { ok: false, reason: /^[A-Z2-7]{108,}$/.test(body.replace(/[=-]+/g, '')) ? 'tampered' : 'format' };
    if (wire.length < 1 + 4 + 32 + 12 + 16 + 2) return { ok: false, reason: wire.length && (wire[0] === 1 || wire[0] === 2) ? 'damaged' : 'format' };
    if (wire[0] !== 1 && wire[0] !== 2) return { ok: false, reason: 'version' };
    var v2w = wire[0] === 2;
    if (v2w && wire.length < 1 + 4 + 17 + 32 + 12 + 16 + 2) return { ok: false, reason: 'damaged' };
    var targetFp = st.toHex(wire.subarray(1, 5));
    if (targetFp !== sk.fingerprint) return { ok: false, reason: v2w ? 'wrong_password' : 'wrong_key', expectedFingerprint: targetFp };
    var at = v2w ? 22 : 5;
    var kdf = v2w ? wire.subarray(5, 22) : null;
    var ephPk = wire.subarray(at, at + 32);
    var nonce = wire.subarray(at + 32, at + 44);
    var ctTag = wire.subarray(at + 44);
    if (st.isAllZero(ephPk)) { st.wipeBytes(sk.bytes); return { ok: false, reason: 'tampered' }; }
    var shared = null, aeadKey = null, pt = null;
    try {
      shared = st.x25519(sk.bytes, ephPk);
      if (st.isAllZero(shared)) return { ok: false, reason: 'tampered' };
      var aad;
      if (v2w) {
        aeadKey = st.hkdfSha256(shared, st.concatBytes([ephPk, sk.publicBytes, nonce, kdf]), st.utf8Encode(st.HKDF_INFO2), 32);
        aad = st.utf8Encode('AFQR2|' + sk.fingerprint + '|' + st.toHex(kdf));
      } else {
        aeadKey = st.hkdfSha256(shared, st.concatBytes([ephPk, sk.publicBytes, nonce]), st.utf8Encode(st.HKDF_INFO), 32);
        aad = st.utf8Encode('AFQR1|' + sk.fingerprint);
      }
      pt = aeadUnseal(aeadKey, nonce, ctTag, aad);
    } finally {
      st.wipeBytes(sk.bytes);
      st.wipeBytes(shared);
      st.wipeBytes(aeadKey);
    }
    if (!pt) return { ok: false, reason: 'tampered' };
    var parsed;
    try {
      parsed = JSON.parse(utf8Decode(pt), function (k, v) { return k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v; });
    } catch (_) { return { ok: false, reason: 'tampered' }; }
    // A condensed code from a file sealed before 2026-11-23 holds only some of the missed questions. No right score
    // can be counted from it, so it is refused: the teacher asks for the saved results file, or seals the file again.
    if (parsed && parsed.v === 1 && parsed.tr) return { ok: false, reason: 'old_condensed' };
    var result = expandResult(parsed);
    if (!result) return { ok: false, reason: 'format' };
    return { ok: true, result: result, compact: parsed, fingerprint: sk.fingerprint, truncated: !!result.qrTruncated, leftOut: result.qrLeftOut };
  }
  // ---- Password keys (2026-11-29) ----------------------------------------------------------------------------------
  // The teacher turns on "Show a QR code at the end" and types a password. A random 16-byte salt is drawn, and
  // PBKDF2-HMAC-SHA-256 (600,000 rounds) turns the password and salt into the X25519 private key. Only the public key and
  // the salt go into the student file (AFPK2.<settings>.<public key>), and every QR carries the salt, so a teacher device
  // that scans it and is given the same password makes the same private key again. Nothing that opens a result by itself
  // is ever stored: not the password, not the private key. Anyone holding a file or a QR can still guess passwords
  // offline (each guess costs the 600,000 rounds), which is why the page asks for a longer password.
  var KDF_PBKDF2_600K = 1;
  var PBKDF2_ROUNDS = 600000;
  var PASSWORD_MIN = 8;
  var KDF_SALT_LABEL = 'alloflow-qr-password-v1|';
  // Case, extra spaces and look-alike Unicode forms do not matter, so a phone's automatic capital letter cannot lock a
  // teacher out.
  function normalizePassword(raw) {
    var t = String(raw == null ? '' : raw);
    if (typeof t.normalize === 'function') t = t.normalize('NFKC');
    return t.replace(/\s+/g, ' ').trim().toLowerCase();
  }
  // Plain-words advice for the page. ok is false only when it is shorter than PASSWORD_MIN.
  function checkPassword(raw) {
    var t = normalizePassword(raw);
    var len = Array.from ? Array.from(t).length : t.length;
    var words = t ? t.split(' ').length : 0;
    if (len < PASSWORD_MIN) return { ok: false, strong: false, length: len, words: words, reason: 'short' };
    return { ok: true, strong: words >= 3 || len >= 16, length: len, words: words, reason: '' };
  }
  // SHA-256 compression on 32-bit words, for a fast pure-JavaScript PBKDF2 where WebCrypto is missing.
  var SHA_K2 = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
  var SHA_IV = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  var shaW = new Int32Array(64);
  function shaCompress(state, block, out) {
    var w = shaW, i;
    for (i = 0; i < 16; i++) w[i] = block[i];
    for (i = 16; i < 64; i++) {
      var x = w[i - 15], y = w[i - 2];
      w[i] = (w[i - 16] + ((x >>> 7 | x << 25) ^ (x >>> 18 | x << 14) ^ (x >>> 3)) + w[i - 7] + ((y >>> 17 | y << 15) ^ (y >>> 19 | y << 13) ^ (y >>> 10))) | 0;
    }
    var a = state[0], b = state[1], c = state[2], d = state[3], e = state[4], f = state[5], g = state[6], h = state[7];
    for (i = 0; i < 64; i++) {
      var t1 = (h + ((e >>> 6 | e << 26) ^ (e >>> 11 | e << 21) ^ (e >>> 25 | e << 7)) + ((e & f) ^ (~e & g)) + SHA_K2[i] + w[i]) | 0;
      var t2 = (((a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    out[0] = (state[0] + a) | 0; out[1] = (state[1] + b) | 0; out[2] = (state[2] + c) | 0; out[3] = (state[3] + d) | 0;
    out[4] = (state[4] + e) | 0; out[5] = (state[5] + f) | 0; out[6] = (state[6] + g) | 0; out[7] = (state[7] + h) | 0;
    return out;
  }
  function wordsOf(bytes) {
    var out = new Int32Array(bytes.length >> 2);
    for (var i = 0; i < out.length; i++) out[i] = (bytes[i * 4] << 24) | (bytes[i * 4 + 1] << 16) | (bytes[i * 4 + 2] << 8) | bytes[i * 4 + 3];
    return out;
  }
  // PBKDF2-HMAC-SHA-256 (RFC 8018) in plain JavaScript: two compressions a round from the HMAC pad states.
  function pbkdf2Sha256Js(password, salt, rounds, len) {
    var key = password.length > 64 ? st.sha256(password) : password;
    var kb = new Uint8Array(64), ip = new Uint8Array(64), op = new Uint8Array(64), i, j;
    kb.set(key);
    for (i = 0; i < 64; i++) { ip[i] = kb[i] ^ 0x36; op[i] = kb[i] ^ 0x5c; }
    var iv = Int32Array.from(SHA_IV);
    var ipState = shaCompress(iv, wordsOf(ip), new Int32Array(8));
    var opState = shaCompress(iv, wordsOf(op), new Int32Array(8));
    var block = new Int32Array(16), inner = new Int32Array(8), u = new Int32Array(8), acc = new Int32Array(8);
    var out = new Uint8Array(len), blocks = Math.ceil(len / 32);
    for (var bi = 1; bi <= blocks; bi++) {
      var u1 = st.hmacSha256(password, st.concatBytes([salt, new Uint8Array([bi >>> 24, (bi >>> 16) & 255, (bi >>> 8) & 255, bi & 255])]));
      u = wordsOf(u1); acc = Int32Array.from(u);
      for (j = 1; j < rounds; j++) {
        block.fill(0); block.set(u); block[8] = 0x80000000 | 0; block[15] = 768;
        shaCompress(ipState, block, inner);
        block.fill(0); block.set(inner); block[8] = 0x80000000 | 0; block[15] = 768;
        shaCompress(opState, block, u);
        for (i = 0; i < 8; i++) acc[i] ^= u[i];
      }
      for (i = 0; i < 8 && (bi - 1) * 32 + i * 4 < len; i++) {
        var at = (bi - 1) * 32 + i * 4;
        out[at] = (acc[i] >>> 24) & 255; if (at + 1 < len) out[at + 1] = (acc[i] >>> 16) & 255;
        if (at + 2 < len) out[at + 2] = (acc[i] >>> 8) & 255; if (at + 3 < len) out[at + 3] = acc[i] & 255;
      }
    }
    st.wipeBytes(kb); st.wipeBytes(ip); st.wipeBytes(op);
    st.wipeBytes(ipState); st.wipeBytes(opState); st.wipeBytes(block); st.wipeBytes(inner); st.wipeBytes(u); st.wipeBytes(acc);
    return out;
  }
  // Async-chunked PBKDF2-HMAC-SHA-256 fallback so low-end 4GB Chromebooks on file:// or HTTP LAN never freeze the UI.
  function pbkdf2Sha256JsAsync(password, salt, rounds, len, chunkSize) {
    var slice = Math.max(1000, Number(chunkSize) || 5000);
    var later = (root && typeof root.setTimeout === 'function') ? root.setTimeout.bind(root) : setTimeout;
    return new Promise(function (resolve, reject) {
      try {
        var key = password.length > 64 ? st.sha256(password) : password;
        var kb = new Uint8Array(64), ip = new Uint8Array(64), op = new Uint8Array(64), i;
        kb.set(key);
        for (i = 0; i < 64; i++) { ip[i] = kb[i] ^ 0x36; op[i] = kb[i] ^ 0x5c; }
        var iv = Int32Array.from(SHA_IV);
        var ipState = shaCompress(iv, wordsOf(ip), new Int32Array(8));
        var opState = shaCompress(iv, wordsOf(op), new Int32Array(8));
        var block = new Int32Array(16), inner = new Int32Array(8), u = new Int32Array(8), acc = new Int32Array(8);
        var out = new Uint8Array(len), blocks = Math.ceil(len / 32);
        var bi = 1, j = 1, needInit = true;
        var cleanup = function () {
          st.wipeBytes(kb); st.wipeBytes(ip); st.wipeBytes(op);
          st.wipeBytes(ipState); st.wipeBytes(opState); st.wipeBytes(block); st.wipeBytes(inner); st.wipeBytes(u); st.wipeBytes(acc);
        };
        var step = function () {
          try {
            if (bi > blocks) { cleanup(); resolve(out); return; }
            if (needInit) {
              var u1 = st.hmacSha256(password, st.concatBytes([salt, new Uint8Array([bi >>> 24, (bi >>> 16) & 255, (bi >>> 8) & 255, bi & 255])]));
              u = wordsOf(u1); acc = Int32Array.from(u);
              st.wipeBytes(u1);
              j = 1; needInit = false;
            }
            var end = Math.min(rounds, j + slice);
            for (; j < end; j++) {
              block.fill(0); block.set(u); block[8] = 0x80000000 | 0; block[15] = 768;
              shaCompress(ipState, block, inner);
              block.fill(0); block.set(inner); block[8] = 0x80000000 | 0; block[15] = 768;
              shaCompress(opState, block, u);
              for (i = 0; i < 8; i++) acc[i] ^= u[i];
            }
            if (j >= rounds) {
              for (i = 0; i < 8 && (bi - 1) * 32 + i * 4 < len; i++) {
                var at = (bi - 1) * 32 + i * 4;
                out[at] = (acc[i] >>> 24) & 255; if (at + 1 < len) out[at + 1] = (acc[i] >>> 16) & 255;
                if (at + 2 < len) out[at + 2] = (acc[i] >>> 8) & 255; if (at + 3 < len) out[at + 3] = acc[i] & 255;
              }
              bi++; needInit = true;
            }
            later(step, 0);
          } catch (err) {
            cleanup();
            reject(err);
          }
        };
        later(step, 0);
      } catch (err) {
        reject(err);
      }
    });
  }
  function subtleOf() {
    var c = root && root.crypto ? root.crypto : (typeof crypto !== 'undefined' ? crypto : null);
    return c && c.subtle && typeof c.subtle.deriveBits === 'function' ? c.subtle : null;
  }
  // The 32 key bytes from a password and the 17-byte settings. WebCrypto where the browser has it (well under a
  // second); async-chunked plain JavaScript otherwise (keeps 4GB Chromebooks responsive). opts.noSubtle forces plain JS.
  function passwordBytes(password, kdf, opts) {
    if (!kdf || kdf.length !== 17 || kdf[0] !== KDF_PBKDF2_600K) return Promise.reject(new Error('Unknown password settings.'));
    var pw = st.utf8Encode(normalizePassword(password));
    var salt = st.concatBytes([st.utf8Encode(KDF_SALT_LABEL), kdf.subarray(1)]);
    var subtle = opts && opts.noSubtle ? null : subtleOf();
    var done = function (res) { st.wipeBytes(pw); return res; };
    if (subtle) {
      return Promise.resolve().then(function () {
        return subtle.importKey('raw', pw, 'PBKDF2', false, ['deriveBits']);
      }).then(function (k) {
        return subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: salt, iterations: PBKDF2_ROUNDS }, k, 256);
      }).then(function (bits) { return done(new Uint8Array(bits)); }, function () {
        return pbkdf2Sha256JsAsync(pw, salt, PBKDF2_ROUNDS, 32, opts && opts.chunkSize).then(done, function (e) { st.wipeBytes(pw); throw e; });
      });
    }
    return pbkdf2Sha256JsAsync(pw, salt, PBKDF2_ROUNDS, 32, opts && opts.chunkSize).then(done, function (e) { st.wipeBytes(pw); throw e; });
  }
  function keyFromPasswordBytes(bytes, kdf) {
    var sk = new Uint8Array(bytes);
    try {
      sk[0] &= 248; sk[31] &= 127; sk[31] |= 64;
      var pk = st.x25519Public(sk);
      var fp = st.fingerprintOf(pk);
      return { fingerprint: fp, publicKey: st.PK2_PREFIX + st.toBase64Url(kdf) + '.' + st.toBase64Url(pk), secretKey: SK_PREFIX + st.toBase64Url(sk) };
    } finally {
      st.wipeBytes(sk);
    }
  }
  // A lock-only key for a new file from the teacher's password. Resolves { publicKey, fingerprint, secretKey } (the
  // secret is for this page's memory only, never to be saved). opts.salt (16 bytes) is for tests.
  function keyFromPassword(password, opts) {
    var check = checkPassword(password);
    if (!check.ok) return Promise.reject(Object.assign(new Error('The password is too short.'), { code: 'short' }));
    var kdf = new Uint8Array(17);
    kdf[0] = KDF_PBKDF2_600K;
    kdf.set(opts && opts.salt ? opts.salt : st.randomBytes(16), 1);
    return passwordBytes(password, kdf, opts).then(function (bytes) {
      try { return keyFromPasswordBytes(bytes, kdf); } finally { st.wipeBytes(bytes); }
    });
  }
  function clearKeyCache(cache) {
    if (!cache || typeof cache !== 'object') return 0;
    var keys = Object.keys(cache);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i], entry = cache[k];
      if (entry && typeof entry === 'object') {
        if (entry.bytes) st.wipeBytes(entry.bytes);
        if (entry.secretKey) entry.secretKey = '';
      }
      delete cache[k];
    }
    return keys.length;
  }
  // What a sealed code says about itself, without opening it.
  function peekSealed(qrCodeStr) {
    var clean = String(qrCodeStr || '').trim().toUpperCase().replace(/\s+/g, '');
    if (clean.indexOf(st.QR_PREFIX) !== 0) return { ok: false, reason: 'format' };
    var peekBody = clean.slice(st.QR_PREFIX.length);
    var wire = fromBase32(peekBody);
    if (!wire || !wire.length) return { ok: false, reason: /^[A-Z2-7]{16,}$/.test(peekBody.replace(/[=-]+/g, '')) ? 'damaged' : 'format' };
    if (wire.length < 1 + 4 + 32 + 12 + 16 + 2) return { ok: false, reason: wire[0] === 1 || wire[0] === 2 ? 'damaged' : 'format' };
    if (wire[0] === 1) return { ok: true, version: 1, fingerprint: st.toHex(wire.subarray(1, 5)), password: false };
    if (wire[0] === 2 && wire.length >= 1 + 4 + 17 + 32 + 12 + 16 + 2) return { ok: true, version: 2, fingerprint: st.toHex(wire.subarray(1, 5)), password: true, kdf: new Uint8Array(wire.subarray(5, 22)), kdfHex: st.toHex(wire.subarray(5, 22)) };
    if (wire[0] === 2) return { ok: false, reason: 'damaged' };
    return { ok: false, reason: 'version' };
  }
  // Open a code made with a password key. cache (an object kept in the page's memory) saves the slow step for every
  // later code from the same file. Resolves what unsealResult gives; reason 'wrong_password' when the password does
  // not make that file's key, 'needs_key' for a code from an older file (opened with the teacher key instead).
  function unsealWithPassword(qrCodeStr, password, cache, opts) {
    var peek = peekSealed(qrCodeStr);
    if (!peek.ok) return Promise.resolve({ ok: false, reason: peek.reason });
    if (!peek.password) return Promise.resolve({ ok: false, reason: 'needs_key', expectedFingerprint: peek.fingerprint });
    if (!checkPassword(password).ok) return Promise.resolve({ ok: false, reason: 'wrong_password', expectedFingerprint: peek.fingerprint });
    var memo = cache && typeof cache === 'object' ? cache : {};
    var slot = st.toHex(st.sha256(st.utf8Encode(peek.kdfHex + '|' + normalizePassword(password))));
    var keyP = memo[slot] || (memo[slot] = passwordBytes(password, peek.kdf, opts).then(function (b) {
      try { return keyFromPasswordBytes(b, peek.kdf); } finally { st.wipeBytes(b); }
    }));
    return keyP.then(function (key) {
      if (key.fingerprint !== peek.fingerprint) return { ok: false, reason: 'wrong_password', expectedFingerprint: peek.fingerprint };
      return unsealResult(qrCodeStr, key.secretKey);
    }, function () { delete memo[slot]; return { ok: false, reason: 'error' }; });
  }

  // The student-side code as text. It needs BigInt (Safari and iOS 14 or later). Where that is missing, the file must
  // still start: the stand-in below fails only when the QR is asked for, and the file then says to save the results file.
  function studentEmbedSource() {
    var runtime = buildStudentQrRuntime.toString().replace(/^[ \t]*\/\/[^\n]*\n/gm, '').replace(/\n +/g, '\n');
    return '(function(w){try{return(' + runtime + ')(w)}catch(e){var no=function(){throw e};return{sealResult:no,qrImgEl:no}}})(window)';
  }

  var api = {
    PK_PREFIX: st.PK_PREFIX,
    SK_PREFIX: SK_PREFIX,
    QR_PREFIX: st.QR_PREFIX,
    MAX_QR_PLAINTEXT: st.MAX_QR_PLAINTEXT,
    sha256: st.sha256,
    hmacSha256: st.hmacSha256,
    hkdfSha256: st.hkdfSha256,
    x25519: st.x25519,
    x25519Public: st.x25519Public,
    aeadSeal: st.aeadSeal,
    aeadUnseal: aeadUnseal,
    toBase32: st.toBase32,
    fromBase32: fromBase32,
    toBase64Url: st.toBase64Url,
    fromBase64Url: st.fromBase64Url,
    generateKeyPair: generateKeyPair,
    parsePublicKey: st.parsePublicKey,
    parseSecretKey: parseSecretKey,
    compactResult: st.compactResult,
    expandResult: expandResult,
    leftOutOf: leftOutOf,
    sealResult: st.sealResult,
    unsealResult: unsealResult,
    qrMatrix: st.qrMatrix,
    qrPngDataUrl: st.qrPngDataUrl,
    qrImgEl: st.qrImgEl,
    studentEmbedSource: studentEmbedSource,
    PK2_PREFIX: st.PK2_PREFIX,
    PASSWORD_MIN: PASSWORD_MIN,
    PBKDF2_ROUNDS: PBKDF2_ROUNDS,
    normalizePassword: normalizePassword,
    checkPassword: checkPassword,
    pbkdf2Sha256Js: pbkdf2Sha256Js,
    pbkdf2Sha256JsAsync: pbkdf2Sha256JsAsync,
    clearKeyCache: clearKeyCache,
    keyFromPassword: keyFromPassword,
    peekSealed: peekSealed,
    unsealWithPassword: unsealWithPassword,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.AlloPacketQrCrypto = api;
})(typeof window !== 'undefined' ? window : globalThis);
