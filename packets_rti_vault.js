// Locks an RTI study file so a copy on a laptop, a synced folder or an email cannot be read without a key.
// One plain script for browser pages (window.AlloRTIVault) and Node (module.exports). It needs AlloPacketQrCrypto,
// which already supplies the pieces Packets trusts for sealed QR codes: ChaCha20-Poly1305, HKDF-SHA-256, X25519 and
// PBKDF2-HMAC-SHA-256 at 600,000 rounds. Nothing here talks to a network or remembers anything.
//
// The study is encrypted once with a random 32-byte data key. That key is then locked separately for each way in:
//   - passphrase: the teacher's passphrase, stretched with PBKDF2 (600,000 rounds, random salt);
//   - recovery:   a 20-character recovery code shown once at first save (100 random bits), through HKDF;
//   - district:   optional. A district that hosts its own copy can put its public key on the page; the data key is then
//                 also sealed to that key (X25519 + HKDF), so district IT can open a study with its private key.
// Any one of them opens the file. Re-saving the same study keeps the same locks, so the recovery code keeps working.
(function (root) {
  'use strict';

  var KIND = 'packets-rti-locked/1';
  var PASSPHRASE_SALT_LABEL = 'alloflow-rti-passphrase-v1|';
  var RECOVERY_INFO = 'alloflow-rti-recovery-v1';
  var DISTRICT_INFO = 'alloflow-rti-district-v1';
  var BODY_INFO = 'alloflow-rti-body-v1';
  var ABOUT = 'Locked AlloFlow RTI study. Open it on the RTI studies page with the study passphrase or recovery code.';
  var CODE_ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; // Crockford base32: no I, L, O or U.
  var CODE_LENGTH = 20;

  function qr() {
    var q = root && root.AlloPacketQrCrypto;
    if (!q && typeof require === 'function') { try { q = require('./packets_qr_crypto.js'); } catch (_) { q = null; } }
    if (!q) throw new Error('The study lock needs packets_qr_crypto.js.');
    return q;
  }
  function cryptoOf() {
    var c = root && root.crypto ? root.crypto : (typeof crypto !== 'undefined' ? crypto : null);
    if (!c || typeof c.getRandomValues !== 'function') throw new Error('This browser has no secure random generator, so the study cannot be locked.');
    return c;
  }
  function random(n) { var b = new Uint8Array(n); cryptoOf().getRandomValues(b); return b; }
  function utf8(s) { return new TextEncoder().encode(String(s)); }
  function fromUtf8(b) { return new TextDecoder('utf-8', { fatal: true }).decode(b); }
  function concat(list) {
    var n = 0, i, out, at = 0;
    for (i = 0; i < list.length; i++) n += list[i].length;
    out = new Uint8Array(n);
    for (i = 0; i < list.length; i++) { out.set(list[i], at); at += list[i].length; }
    return out;
  }
  function b64(bytes) { return qr().toBase64Url(bytes); }
  function unb64(text, len) {
    if (typeof text !== 'string' || (len && text.length !== Math.ceil(len * 4 / 3)) ||
        text.length > 67108864 || /[^A-Za-z0-9_-]/.test(text)) throw damaged();
    var b = qr().fromBase64Url(text);
    if (!b || (len && b.length !== len)) throw damaged();
    // The final partial group is the only place noncanonical padding bits can hide.
    var tail = b.length % 3;
    if (tail && !text.endsWith(b64(b.subarray(b.length - tail)))) throw damaged();
    return b;
  }
  function damaged() { return lockError('damaged', 'This locked study is damaged or was changed. Use another saved copy.'); }
  function lockError(code, message) { return Object.assign(new Error(message), { code: code }); }

  function seal(key, plain, aad) {
    var nonce = random(12);
    return { nonce: b64(nonce), box: b64(qr().aeadSeal(key, nonce, plain, utf8(aad))) };
  }
  function open(key, item, aad) {
    var out = qr().aeadUnseal(key, unb64(item.nonce, 12), unb64(item.box), utf8(aad));
    return out || null;
  }

  // Passphrase. Same rules as the QR password: case and spacing do not matter, at least 8 characters.
  function checkPassphrase(raw) { return qr().checkPassword(raw); }
  function passphraseKey(passphrase, salt, rounds) {
    var q = qr(), pw = utf8(q.normalizePassword(passphrase));
    var s = concat([utf8(PASSPHRASE_SALT_LABEL), salt]);
    var c = root && root.crypto ? root.crypto : (typeof crypto !== 'undefined' ? crypto : null);
    var subtle = c && c.subtle && typeof c.subtle.deriveBits === 'function' ? c.subtle : null;
    var plain = function () { return q.pbkdf2Sha256Js(pw, s, rounds, 32); };
    if (!subtle) return Promise.resolve().then(plain);
    return Promise.resolve()
      .then(function () { return subtle.importKey('raw', pw, 'PBKDF2', false, ['deriveBits']); })
      .then(function (k) { return subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: s, iterations: rounds }, k, 256); })
      .then(function (bits) { return new Uint8Array(bits); }, plain);
  }

  // Recovery code: 20 Crockford characters in groups of four, such as 7K2M-9QXD-... Look-alikes are accepted.
  function newRecoveryCode() {
    var b = random(CODE_LENGTH), s = '';
    for (var i = 0; i < CODE_LENGTH; i++) s += CODE_ALPHABET[b[i] & 31];
    return s.match(/.{4}/g).join('-');
  }
  function normalizeRecoveryCode(raw) {
    var t = String(raw == null ? '' : raw).toUpperCase().replace(/[\s-]+/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
    return /^[0-9A-HJKMNP-TV-Z]{20}$/.test(t) ? t : '';
  }
  function recoveryKey(code, salt) {
    return qr().hkdfSha256(utf8('RC|' + code), salt, utf8(RECOVERY_INFO), 32);
  }

  // District key: an AFPK1 public key from AlloPacketQrCrypto.generateKeyPair, kept by district IT with its AFSK1 secret.
  function parseDistrictKey(raw) {
    var t = String(raw == null ? '' : raw).trim();
    if (!t) return null;
    var pk = qr().parsePublicKey(t);
    if (!pk || pk.kdf) throw lockError('district_key', 'The district recovery key on this page is not a valid public key. Ask district IT to check it.');
    return pk;
  }
  function districtWrapKey(shared, ephPub, pub) {
    var bits = 0;
    for (var i = 0; i < shared.length; i++) bits |= shared[i];
    if (!bits) throw lockError('district_key', 'The district key is unusable. Ask district IT to check it.');
    return qr().hkdfSha256(shared, concat([ephPub, pub]), utf8(DISTRICT_INFO), 32);
  }

  // A session holds the data key and the locks in this tab's memory only, so later saves need no passphrase.
  function session(dataKey, locks) { return { dataKey: dataKey, locks: locks }; }

  // First lock for a study. Resolves { session, recoveryCode }.
  function create(passphrase, opts) {
    var check = checkPassphrase(passphrase);
    if (!check.ok) return Promise.reject(lockError('short', 'Use a passphrase of at least 8 characters. Three or more words are best.'));
    var q, dataKey, code, locks = [], district, pSalt, rounds;
    try {
      q = qr(); dataKey = random(32); code = newRecoveryCode();
      district = parseDistrictKey(opts && opts.districtKey);
      pSalt = random(16); rounds = q.PBKDF2_ROUNDS;
    } catch (e) { return Promise.reject(e); }
    return passphraseKey(passphrase, pSalt, rounds).then(function (pKey) {
      locks.push(Object.assign({ type: 'passphrase', kdf: 'pbkdf2-sha256', rounds: rounds, salt: b64(pSalt) },
        seal(pKey, dataKey, 'AFRTI1|passphrase')));
      var rSalt = random(16);
      locks.push(Object.assign({ type: 'recovery', kdf: 'hkdf-sha256', salt: b64(rSalt) },
        seal(recoveryKey(normalizeRecoveryCode(code), rSalt), dataKey, 'AFRTI1|recovery')));
      if (district) {
        var eph = random(32), ephPub = q.x25519Public(eph), shared = q.x25519(eph, district.bytes);
        locks.push(Object.assign({ type: 'district', fingerprint: district.fingerprint, eph: b64(ephPub) },
          seal(districtWrapKey(shared, ephPub, district.bytes), dataKey, 'AFRTI1|district|' + district.fingerprint)));
      }
      return { session: session(dataKey, locks), recoveryCode: code };
    });
  }

  // Authenticate the complete recovery policy, including slots other than the
  // one used to open the study. Normalize field order for JSON round trips.
  function header(locks) {
    if (!Array.isArray(locks) || (locks.length !== 2 && locks.length !== 3)) throw damaged();
    var slots = locks.map(function (l, index) {
      if (!l || l.type !== ['passphrase', 'recovery', 'district'][index]) throw damaged();
      var fields = ['type', 'nonce', 'box'];
      unb64(l.nonce, 12);
      unb64(l.box, 48);
      if (l.type === 'district') {
        if (typeof l.fingerprint !== 'string' || !/^[0-9a-f]{8}$/i.test(l.fingerprint)) throw damaged();
        unb64(l.eph, 32);
        fields.push('fingerprint', 'eph');
      } else {
        unb64(l.salt, 16);
        fields.push('kdf', 'salt');
        if (l.type === 'passphrase') {
          if (l.kdf !== 'pbkdf2-sha256' || l.rounds !== qr().PBKDF2_ROUNDS) throw damaged();
          fields.push('rounds');
        } else if (l.kdf !== 'hkdf-sha256') throw damaged();
      }
      if (Object.keys(l).length !== fields.length) throw damaged();
      return fields.map(function (field) { return l[field]; });
    });
    return 'AFRTI1|study|' + KIND + '|' + JSON.stringify(slots);
  }
  // A distinct subkey on every save also separates parallel copies of a study.
  function bodyKey(dataKey, salt) {
    return qr().hkdfSha256(dataKey, salt, utf8(BODY_INFO), 32);
  }
  function lock(file, s) {
    if (!s || !s.dataKey || !Array.isArray(s.locks)) throw lockError('no_session', 'Choose a passphrase before saving.');
    var salt = random(32);
    var body = seal(bodyKey(s.dataKey, salt), utf8(JSON.stringify(file)), header(s.locks));
    return {
      kind: KIND, about: ABOUT, salt: b64(salt),
      nonce: body.nonce, data: body.box,
      locks: s.locks.map(function (l) { return Object.assign({}, l); })
    };
  }

  function isLocked(obj) { return !!obj && typeof obj === 'object' && obj.kind === KIND; }

  function readBody(vault, dataKey, allowMiss) {
    var plain = open(bodyKey(dataKey, unb64(vault.salt, 32)), { nonce: vault.nonce, box: vault.data }, header(vault.locks));
    if (!plain && allowMiss) return null;
    if (!plain) throw damaged();
    try { return JSON.parse(fromUtf8(plain), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); } catch (_) { throw lockError('damaged', 'This locked study is damaged. Use another saved copy.'); }
  }
  function check(vault) {
    if (!isLocked(vault)) throw lockError('format', 'Choose a locked RTI study file.');
    if (Object.keys(vault).length !== 6 || vault.about !== ABOUT || typeof vault.data !== 'string' ||
        vault.data.length < 24 || vault.data.length > 67108864) throw damaged();
    unb64(vault.nonce, 12);
    unb64(vault.salt, 32);
    header(vault.locks);
  }

  // Open with the key this tab already holds (for Verify saved copy and companion files). Returns null when it is a
  // different study's key.
  function openWithSession(vault, s) {
    check(vault);
    if (!s || !s.dataKey) return null;
    var file = readBody(vault, s.dataKey, true);
    return file ? { file: file, session: s, via: 'session' } : null;
  }

  // Open with what a person typed: a recovery code, a passphrase or (district IT) an AFSK1 private key.
  // Resolves { file, session, via }. Rejects with code 'wrong_secret' when nothing matches.
  function unlock(vault, secret) {
    try { check(vault); } catch (e) { return Promise.reject(e); }
    var q = qr(), raw = String(secret == null ? '' : secret).trim();
    var code = normalizeRecoveryCode(raw), sk = /^AFSK1\./.test(raw) ? q.parseSecretKey(raw) : null;
    var tries = [];
    vault.locks.forEach(function (l) {
      if (!l || typeof l !== 'object') return;
      if (l.type === 'recovery' && code) tries.push({ lock: l, aad: 'AFRTI1|recovery', key: function () { return recoveryKey(code, unb64(l.salt, 16)); } });
      if (l.type === 'district' && sk && sk.fingerprint === l.fingerprint) tries.push({ lock: l, aad: 'AFRTI1|district|' + l.fingerprint, key: function () {
        var ephPub = unb64(l.eph, 32);
        return districtWrapKey(q.x25519(sk.bytes, ephPub), ephPub, sk.publicBytes);
      } });
      if (l.type === 'passphrase' && !sk && checkPassphrase(raw).ok) tries.push({ lock: l, aad: 'AFRTI1|passphrase', key: function () {
        return passphraseKey(raw, unb64(l.salt, 16), l.rounds);
      } });
    });
    // Codes and keys are quick to try; a passphrase costs 600,000 rounds, so it goes last.
    tries.sort(function (a, b) { return (a.lock.type === 'passphrase') - (b.lock.type === 'passphrase'); });
    var i = 0;
    function next() {
      if (i >= tries.length) return Promise.reject(lockError('wrong_secret', sk
        ? 'That district key does not open this study.'
        : 'That passphrase or recovery code does not open this study. Check it and try again.'));
      var t = tries[i++];
      return Promise.resolve().then(t.key).then(function (wrapKey) {
        var dataKey = open(wrapKey, t.lock, t.aad);
        if (!dataKey || dataKey.length !== 32) return next();
        return { file: readBody(vault, dataKey), session: session(dataKey, vault.locks.map(function (x) { return Object.assign({}, x); })), via: t.lock.type };
      });
    }
    return next();
  }

  var api = {
    KIND: KIND,
    checkPassphrase: checkPassphrase,
    newRecoveryCode: newRecoveryCode,
    normalizeRecoveryCode: normalizeRecoveryCode,
    parseDistrictKey: parseDistrictKey,
    create: create,
    lock: lock,
    isLocked: isLocked,
    unlock: unlock,
    openWithSession: openWithSession,
    hasDistrictLock: function (s) { return !!(s && s.locks && s.locks.some(function (l) { return l.type === 'district'; })); }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.AlloRTIVault = api;
})(typeof window !== 'undefined' ? window : globalThis);
