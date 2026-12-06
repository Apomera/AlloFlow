// submission_crypto_source.js — Hybrid Post-Quantum wrapper for the offline-HTML
// student-submission feature. Bundled by _build_submission_crypto_module.js into
// submission_crypto_module.js (self-contained, zero external runtime dependencies).
//
// Threat model:
//   AlloFlow's HTML worksheet exports can be completed offline. Students
//   click "Save my work" in the exported HTML, which encrypts their
//   responses with the class public key before download. The teacher
//   batch-uploads the encrypted submissions, decrypting with the class
//   private key they hold (typically stored in their class Drive folder
//   as `class-key_*.alloflow`). Students never have the private key.
//
// Crypto choice (Post-Quantum Hybrid KEM + AEAD):
//   - X-Wing KEM: NIST FIPS 203 ML-KEM-768 + RFC 7748 X25519 + SHA3-256
//     combiner (IETF draft-connolly-cfrg-xwing-kem, via audited @noble/post-quantum)
//   - HKDF-SHA-256 transcript-bound key derivation (salt = kemCt || iv)
//   - AES-256-GCM authenticated encryption (AAD binds version, algorithm,
//     and class public key fingerprint; uses crypto.subtle when available with
//     audited @noble/ciphers AES-256-GCM fallback for offline file:// contexts)
//
// Wire format:
//   { v: 2, alg: 'X-Wing+AES-256-GCM', wrappedKey, iv, ciphertext }
//   decryptSubmission also accepts outer mailbox/file wrappers that carry
//   wrappedKey, iv, and ciphertext alongside routing metadata.
import { ml_kem768_x25519 } from '@noble/post-quantum/hybrid.js';
import { hkdf } from '@noble/hashes/hkdf.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { gcm } from '@noble/ciphers/aes.js';

const _alloSubmissionCryptoApi = (function () {
  'use strict';
  const _win = (typeof window !== 'undefined' && window && (typeof window === 'object' || typeof window === 'function')) ? window : null;
  const _log = function (msg) {
    try { if (typeof console === 'object' && console && typeof console.log === 'function') console.log(msg); } catch (_) {}
  };
  if (_win && _win.AlloModules && typeof _win.AlloModules === 'object' && _win.AlloModules.SubmissionCrypto) {
    _log('[CDN] SubmissionCrypto already loaded, skipping');
    return _win.AlloModules.SubmissionCrypto;
  }

  const XWING_PUBLIC_KEY_BYTES = 1216;   // 1184 (ML-KEM-768) + 32 (X25519)
  const XWING_SECRET_SEED_BYTES = 32;    // deterministic root seed
  const XWING_CIPHERTEXT_BYTES = 1120;   // 1088 (ML-KEM-768) + 32 (X25519)
  const XWING_ENCAP_RAND_BYTES = 64;     // 32 (ML-KEM-768) + 32 (X25519)
  const ENVELOPE_VERSION = 2;
  const ENVELOPE_ALG = 'X-Wing+AES-256-GCM';
  const HKDF_INFO = 'AlloFlow|submission|v2|X-Wing|AES-256-GCM';

  const MAX_WRAPPED_KEY_B64 = 4096;
  const MAX_IV_B64 = 64;
  const MAX_JWK_FIELD_CHARS = 8192;
  const MAX_PLAINTEXT_BYTES = 24 * 1024 * 1024;
  const MAX_CIPHERTEXT_B64 = Math.ceil((MAX_PLAINTEXT_BYTES + 16) / 3) * 4;

  function _b64encode(bytes) {
    const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    if (typeof btoa === 'function') {
      const parts = [];
      const CHUNK = 8192;
      for (let i = 0; i < u8.byteLength; i += CHUNK) {
        const slice = u8.subarray(i, Math.min(i + CHUNK, u8.byteLength));
        parts.push(String.fromCharCode.apply(null, slice));
      }
      return btoa(parts.join(''));
    }
    if (typeof Buffer === 'function') return Buffer.from(u8.buffer, u8.byteOffset, u8.byteLength).toString('base64');
    throw new Error('Base64 encoder unavailable.');
  }

  function _b64decode(s) {
    if (typeof s !== 'string' || !s || s.length % 4 !== 0 || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(s)) {
      throw new Error('Malformed submission blob: invalid base64.');
    }
    let bytes;
    if (typeof atob === 'function') {
      let bin;
      try { bin = atob(s); } catch (_) { throw new Error('Malformed submission blob: invalid base64.'); }
      bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    } else if (typeof Buffer === 'function') {
      bytes = new Uint8Array(Buffer.from(s, 'base64'));
    } else {
      throw new Error('Base64 decoder unavailable.');
    }
    if (_b64encode(bytes) !== s) {
      throw new Error('Malformed submission blob: non-canonical base64.');
    }
    return bytes;
  }

  function _b64urlEncode(bytes) {
    return _b64encode(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function _b64urlDecode(s, expectedBytes, label) {
    if (typeof s !== 'string' || !s || s.length > MAX_JWK_FIELD_CHARS || !/^[A-Za-z0-9_-]+$/.test(s)) {
      throw new Error('Invalid ' + label + ': malformed base64url field.');
    }
    const rem = s.length % 4;
    if (rem === 1) throw new Error('Invalid ' + label + ': malformed base64url field.');
    const b64 = s.replace(/-/g, '+').replace(/_/g, '/') + (rem === 2 ? '==' : rem === 3 ? '=' : '');
    let bytes;
    if (typeof atob === 'function') {
      let bin;
      try { bin = atob(b64); } catch (_) { throw new Error('Invalid ' + label + ': malformed base64url field.'); }
      bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    } else if (typeof Buffer === 'function') {
      bytes = new Uint8Array(Buffer.from(b64, 'base64'));
    } else {
      throw new Error('Base64 decoder unavailable.');
    }
    if (bytes.byteLength !== expectedBytes || _b64urlEncode(bytes) !== s) {
      throw new Error('Invalid ' + label + ': unexpected key length or non-canonical encoding.');
    }
    return bytes;
  }

  function _isPlainObject(v) {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    const proto = Object.getPrototypeOf(v);
    if (proto === Object.prototype || proto === null) return true;
    return Object.prototype.toString.call(v) === '[object Object]' && Object.getPrototypeOf(proto) === null;
  }

  function _toHex(bytes) {
    let out = '';
    for (let i = 0; i < bytes.length; i++) out += (bytes[i] < 16 ? '0' : '') + bytes[i].toString(16);
    return out;
  }

  function _isAllZero(bytes) {
    let acc = 0;
    for (let i = 0; i < bytes.length; i++) acc |= bytes[i];
    return acc === 0;
  }

  function _timingSafeEqual(a, b) {
    if (a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
    return diff === 0;
  }

  function _concat(a, b) {
    const out = new Uint8Array(a.length + b.length);
    out.set(a, 0);
    out.set(b, a.length);
    return out;
  }

  function _getCrypto() {
    const w = (typeof window !== 'undefined' && window && (typeof window === 'object' || typeof window === 'function')) ? window : null;
    const g = (typeof globalThis !== 'undefined' && globalThis && typeof globalThis === 'object') ? globalThis : null;
    const c = (w && w.crypto) ? w.crypto : (g && g.crypto ? g.crypto : null);
    if (!c || typeof c.getRandomValues !== 'function') {
      throw new Error('Web Crypto random generator unavailable (crypto.getRandomValues missing). Submissions require a modern browser.');
    }
    return c;
  }

  let _encInst = null;
  let _decInst = null;
  function _encodeUtf8(str) {
    if (typeof TextEncoder === 'function') {
      if (!_encInst) _encInst = new TextEncoder();
      return _encInst.encode(str);
    }
    if (typeof Buffer === 'function') return new Uint8Array(Buffer.from(str, 'utf8'));
    throw new Error('UTF-8 encoder unavailable.');
  }
  function _decodeUtf8(buf) {
    if (typeof TextDecoder === 'function') {
      if (!_decInst) _decInst = new TextDecoder('utf-8', { fatal: true });
      return _decInst.decode(buf);
    }
    if (typeof Buffer === 'function') return Buffer.from(buf).toString('utf8');
    throw new Error('UTF-8 decoder unavailable.');
  }

  function _validatePublicJwk(jwk) {
    if (!_isPlainObject(jwk)) {
      throw new Error('Invalid class public key: expected an X-Wing AKP JWK.');
    }
    if (jwk.priv !== undefined || jwk.d !== undefined || jwk.p !== undefined || jwk.q !== undefined ||
        jwk.dp !== undefined || jwk.dq !== undefined || jwk.qi !== undefined || jwk.oth !== undefined) {
      throw new Error('Invalid class public key: private key parameters must not be supplied for encryption.');
    }
    if (jwk.kty !== 'AKP' || jwk.alg !== 'X-Wing' || typeof jwk.pub !== 'string' || !jwk.pub) {
      throw new Error('Invalid class public key: expected an X-Wing AKP JWK.');
    }
    const pubBytes = _b64urlDecode(jwk.pub, XWING_PUBLIC_KEY_BYTES, 'class public key');
    if (_isAllZero(pubBytes.subarray(1184, 1216))) {
      throw new Error('Invalid class public key: low-order X25519 component.');
    }
    return pubBytes;
  }

  function _validatePrivateJwk(jwk) {
    if (!_isPlainObject(jwk) || jwk.kty !== 'AKP' || jwk.alg !== 'X-Wing' || typeof jwk.priv !== 'string' || !jwk.priv) {
      throw new Error('Invalid class private key: expected an X-Wing private JWK.');
    }
    const privBytes = _b64urlDecode(jwk.priv, XWING_SECRET_SEED_BYTES, 'class private key');
    let derived;
    try {
      derived = ml_kem768_x25519.keygen(privBytes);
    } catch (_) {
      privBytes.fill(0);
      throw new Error('Invalid class private key: failed to expand X-Wing seed.');
    }
    if (derived.secretKey && derived.secretKey !== privBytes) derived.secretKey.fill(0);
    const pubBytes = derived.publicKey;
    if (jwk.pub !== undefined) {
      let claimedPub;
      try {
        claimedPub = _b64urlDecode(jwk.pub, XWING_PUBLIC_KEY_BYTES, 'class private key');
      } catch (e) {
        privBytes.fill(0);
        throw e;
      }
      if (!_timingSafeEqual(claimedPub, pubBytes)) {
        privBytes.fill(0);
        throw new Error('Invalid class private key: public and private key halves do not match.');
      }
    }
    return { privBytes, pubBytes };
  }

  function _submissionAad(pubBytes) {
    const pubFp = _toHex(sha256(pubBytes).subarray(0, 8));
    return _encodeUtf8(HKDF_INFO + '|' + pubFp);
  }

  async function _aesGcmEncrypt(aesKeyBytes, iv, plaintext, aad, subtle) {
    if (subtle) {
      try {
        const aesKey = await subtle.importKey('raw', aesKeyBytes, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
        return new Uint8Array(await subtle.encrypt({ name: 'AES-GCM', iv, tagLength: 128, additionalData: aad }, aesKey, plaintext));
      } catch (_) {
        // Fallback to pure-JS audited AES-256-GCM on restricted/offline frames.
      }
    }
    return gcm(aesKeyBytes, iv, aad).encrypt(plaintext);
  }

  async function _aesGcmDecrypt(aesKeyBytes, iv, ciphertext, aad, subtle) {
    if (subtle) {
      try {
        const aesKey = await subtle.importKey('raw', aesKeyBytes, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
        return new Uint8Array(await subtle.decrypt({ name: 'AES-GCM', iv, tagLength: 128, additionalData: aad }, aesKey, ciphertext));
      } catch (err) {
        // Only fall back if subtle itself is unusable; a real GCM auth error must fail closed.
        const name = err && err.name;
        if (name === 'OperationError' || name === 'InvalidAccessError') throw err;
      }
    }
    return gcm(aesKeyBytes, iv, aad).decrypt(ciphertext);
  }

  // ── Public API ────────────────────────────────────────────────────────

  async function generateClassKeypair() {
    const cryptoObj = _getCrypto();
    const seed = new Uint8Array(XWING_SECRET_SEED_BYTES);
    cryptoObj.getRandomValues(seed);
    let pair;
    try {
      pair = ml_kem768_x25519.keygen(seed);
      const pubB64u = _b64urlEncode(pair.publicKey);
      const privB64u = _b64urlEncode(pair.secretKey);
      return {
        publicJwk: {
          kty: 'AKP',
          alg: 'X-Wing',
          pub: pubB64u,
          use: 'enc',
          key_ops: ['encrypt'],
          ext: true,
        },
        privateJwk: {
          kty: 'AKP',
          alg: 'X-Wing',
          pub: pubB64u,
          priv: privB64u,
          use: 'enc',
          key_ops: ['decrypt'],
          ext: true,
        },
      };
    } finally {
      seed.fill(0);
      if (pair && pair.secretKey) pair.secretKey.fill(0);
    }
  }

  async function encryptSubmission(payloadObj, publicJwk) {
    if (!_isPlainObject(payloadObj)) {
      throw new Error('Invalid submission payload: expected a plain object.');
    }
    const pubBytes = _validatePublicJwk(publicJwk);
    const cryptoObj = _getCrypto();
    let jsonStr;
    try { jsonStr = JSON.stringify(payloadObj); } catch (_) {
      throw new Error('Invalid submission payload: expected a serializable plain object.');
    }
    if (typeof jsonStr !== 'string') {
      throw new Error('Invalid submission payload: expected a plain object.');
    }
    const payloadBytes = _encodeUtf8(jsonStr);
    if (payloadBytes.byteLength > MAX_PLAINTEXT_BYTES) {
      throw new Error('Submission payload exceeds maximum supported size.');
    }

    const rand = new Uint8Array(XWING_ENCAP_RAND_BYTES);
    const iv = new Uint8Array(12);
    cryptoObj.getRandomValues(rand);
    cryptoObj.getRandomValues(iv);

    let sharedSecret = null;
    let aesKeyBytes = null;
    try {
      const encap = ml_kem768_x25519.encapsulate(pubBytes, rand);
      sharedSecret = encap.sharedSecret;
      const kemCt = encap.cipherText;
      const salt = _concat(kemCt, iv);
      const info = _encodeUtf8(HKDF_INFO);
      const aad = _submissionAad(pubBytes);
      aesKeyBytes = hkdf(sha256, sharedSecret, salt, info, 32);
      const subtle = (cryptoObj.subtle && typeof cryptoObj.subtle.encrypt === 'function') ? cryptoObj.subtle : null;
      const ciphertextBytes = await _aesGcmEncrypt(aesKeyBytes, iv, payloadBytes, aad, subtle);
      return {
        v: ENVELOPE_VERSION,
        alg: ENVELOPE_ALG,
        wrappedKey: _b64encode(kemCt),
        iv: _b64encode(iv),
        ciphertext: _b64encode(ciphertextBytes),
      };
    } finally {
      rand.fill(0);
      if (sharedSecret) sharedSecret.fill(0);
      if (aesKeyBytes) aesKeyBytes.fill(0);
    }
  }

  async function decryptSubmission(blob, privateJwk) {
    const cryptoObj = _getCrypto();
    if (!_isPlainObject(blob) ||
        !Object.prototype.hasOwnProperty.call(blob, 'wrappedKey') ||
        !Object.prototype.hasOwnProperty.call(blob, 'iv') ||
        !Object.prototype.hasOwnProperty.call(blob, 'ciphertext') ||
        typeof blob.wrappedKey !== 'string' || typeof blob.iv !== 'string' || typeof blob.ciphertext !== 'string' ||
        !blob.wrappedKey || !blob.iv || !blob.ciphertext) {
      throw new Error('Malformed submission blob: missing wrappedKey, iv, or ciphertext.');
    }
    if (Object.prototype.hasOwnProperty.call(blob, 'v') && blob.v !== undefined && blob.v !== ENVELOPE_VERSION) {
      throw new Error('Malformed submission blob: unsupported envelope version.');
    }
    if (Object.prototype.hasOwnProperty.call(blob, 'alg') && blob.alg !== undefined && blob.alg !== ENVELOPE_ALG) {
      throw new Error('Malformed submission blob: unsupported encryption algorithm.');
    }
    if (blob.wrappedKey.length > MAX_WRAPPED_KEY_B64 || blob.iv.length > MAX_IV_B64 || blob.ciphertext.length > MAX_CIPHERTEXT_B64) {
      throw new Error('Malformed submission blob: encrypted field exceeds maximum size.');
    }

    // Validate IV, ciphertext, and X-Wing KEM ciphertext framing before key expansion / decapsulation.
    const iv = _b64decode(blob.iv);
    if (iv.byteLength !== 12) {
      throw new Error('Malformed submission blob: AES-GCM IV must be 12 bytes.');
    }
    const ciphertext = _b64decode(blob.ciphertext);
    if (ciphertext.byteLength < 16) {
      throw new Error('Malformed submission blob: ciphertext too short for AES-GCM tag.');
    }
    const wrappedKeyBytes = _b64decode(blob.wrappedKey);
    if (wrappedKeyBytes.byteLength !== XWING_CIPHERTEXT_BYTES) {
      throw new Error('Malformed submission blob: X-Wing wrapped key must be 1120 bytes (ML-KEM-768 + X25519).');
    }

    const { privBytes, pubBytes } = _validatePrivateJwk(privateJwk);
    let sharedSecret = null;
    let aesKeyBytes = null;
    let payloadBuf;
    try {
      try {
        sharedSecret = ml_kem768_x25519.decapsulate(wrappedKeyBytes, privBytes);
      } catch (_) {
        throw new Error('Could not unwrap the submission key. This usually means the submission was encrypted with a different class key or is corrupted.');
      }
      if (!sharedSecret || sharedSecret.byteLength !== 32) {
        throw new Error('Malformed submission blob: derived key material must be 256 bits.');
      }
      const salt = _concat(wrappedKeyBytes, iv);
      const info = _encodeUtf8(HKDF_INFO);
      const aad = _submissionAad(pubBytes);
      aesKeyBytes = hkdf(sha256, sharedSecret, salt, info, 32);
      const subtle = (cryptoObj.subtle && typeof cryptoObj.subtle.decrypt === 'function') ? cryptoObj.subtle : null;
      try {
        payloadBuf = await _aesGcmDecrypt(aesKeyBytes, iv, ciphertext, aad, subtle);
      } catch (_) {
        // X-Wing uses implicit rejection on wrong key, so wrong class key and
        // tampered ciphertext both surface here as AES-GCM authentication failure.
        throw new Error('Could not unwrap or decrypt the submission payload. This usually means the submission was encrypted with a different class key or was tampered with.');
      }
    } finally {
      privBytes.fill(0);
      if (sharedSecret) sharedSecret.fill(0);
      if (aesKeyBytes) aesKeyBytes.fill(0);
    }

    let parsed;
    try {
      const payloadJson = _decodeUtf8(payloadBuf);
      parsed = JSON.parse(payloadJson, function (key, value) {
        if (key === '__proto__' || key === 'constructor' || key === 'prototype') return undefined;
        return value;
      });
    } catch (_) {
      throw new Error('Malformed submission payload: invalid UTF-8 or JSON.');
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('Malformed submission payload: expected JSON object.');
    }
    return parsed;
  }

  // Replaced at build time by _build_submission_crypto_module.js with the
  // minified self-contained X-Wing + HKDF-SHA-256 + AES-256-GCM encryptor.
  const INLINE_ENCRYPT_SCRIPT = __ALLO_INLINE_ENCRYPT_SCRIPT__;

  const api = Object.freeze({
    generateClassKeypair: generateClassKeypair,
    encryptSubmission: encryptSubmission,
    decryptSubmission: decryptSubmission,
    INLINE_ENCRYPT_SCRIPT: INLINE_ENCRYPT_SCRIPT,
    ALGORITHM: ENVELOPE_ALG,
    KEM: 'X-Wing (ML-KEM-768 + X25519)',
    ENVELOPE_VERSION: ENVELOPE_VERSION,
  });
  if (_win) {
    if (!_win.AlloModules || typeof _win.AlloModules !== 'object') _win.AlloModules = {};
    _win.AlloModules.SubmissionCrypto = api;
  }

  _log('[SubmissionCrypto] Loaded: Post-quantum hybrid X-Wing (ML-KEM-768 + X25519) + HKDF-SHA-256 + AES-256-GCM');
  return api;
})();

export default _alloSubmissionCryptoApi;
