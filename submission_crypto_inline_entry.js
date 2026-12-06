// submission_crypto_inline_entry.js — Source for the self-contained inline
// offline-worksheet encryptor (bundled by _build_submission_crypto_module.js
// into SubmissionCrypto.INLINE_ENCRYPT_SCRIPT).
//
// Hybrid Post-Quantum KEM + AEAD:
//   - X-Wing (NIST FIPS 203 ML-KEM-768 + RFC 7748 X25519, IETF draft-connolly-cfrg-xwing-kem)
//   - HKDF-SHA-256 transcript-bound key derivation (salt = kemCt || iv)
//   - AES-256-GCM authenticated encryption (WebCrypto subtle when available,
//     audited @noble/ciphers AES-256-GCM fallback on non-secure file:// contexts)
//
// Zero network, zero external runtime dependencies, zero decapsulation/keygen code.
import { ml_kem768_x25519 } from '@noble/post-quantum/hybrid.js';
import { hkdf } from '@noble/hashes/hkdf.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { gcm } from '@noble/ciphers/aes.js';

const XWING_PUBLIC_KEY_BYTES = 1216;
const XWING_ENCAP_RAND_BYTES = 64;
const MAX_PLAINTEXT_BYTES = 24 * 1024 * 1024;
const MAX_JWK_FIELD_CHARS = 8192;
const HKDF_INFO = 'AlloFlow|submission|v2|X-Wing|AES-256-GCM';
const ENVELOPE_VERSION = 2;
const ENVELOPE_ALG = 'X-Wing+AES-256-GCM';

function _isPlainObject(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
  const proto = Object.getPrototypeOf(v);
  if (proto === Object.prototype || proto === null) return true;
  return Object.prototype.toString.call(v) === '[object Object]' && Object.getPrototypeOf(proto) === null;
}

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

function _b64urlEncode(bytes) {
  return _b64encode(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function _b64urlDecode(s, expectedBytes) {
  if (typeof s !== 'string' || !s || s.length > MAX_JWK_FIELD_CHARS || !/^[A-Za-z0-9_-]+$/.test(s)) {
    throw new Error('Invalid class public key: malformed base64url field.');
  }
  const rem = s.length % 4;
  if (rem === 1) throw new Error('Invalid class public key: malformed base64url field.');
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/') + (rem === 2 ? '==' : rem === 3 ? '=' : '');
  let bytes;
  if (typeof atob === 'function') {
    const bin = atob(b64);
    bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  } else if (typeof Buffer === 'function') {
    bytes = new Uint8Array(Buffer.from(b64, 'base64'));
  } else {
    throw new Error('Base64 decoder unavailable.');
  }
  if (bytes.byteLength !== expectedBytes || _b64urlEncode(bytes) !== s) {
    throw new Error('Invalid class public key: unexpected key length or non-canonical encoding.');
  }
  return bytes;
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

function _concat(a, b) {
  const out = new Uint8Array(a.length + b.length);
  out.set(a, 0);
  out.set(b, a.length);
  return out;
}

function _encodeUtf8(str) {
  if (typeof TextEncoder === 'function') return new TextEncoder().encode(str);
  if (typeof Buffer === 'function') return new Uint8Array(Buffer.from(str, 'utf8'));
  throw new Error('UTF-8 encoder unavailable.');
}

function _getCrypto() {
  const w = (typeof window !== 'undefined' && window && (typeof window === 'object' || typeof window === 'function')) ? window : null;
  const g = (typeof globalThis !== 'undefined' && globalThis && typeof globalThis === 'object') ? globalThis : null;
  const c = (w && w.crypto) ? w.crypto : (g && g.crypto ? g.crypto : null);
  if (!c || typeof c.getRandomValues !== 'function') {
    throw new Error('Secure random generator unavailable (crypto.getRandomValues missing). This worksheet needs a modern browser to save.');
  }
  return c;
}

function _validatePublicJwk(publicJwk) {
  if (!_isPlainObject(publicJwk)) {
    throw new Error('Invalid class public key: expected an X-Wing AKP JWK.');
  }
  if (publicJwk.priv !== undefined || publicJwk.d !== undefined || publicJwk.p !== undefined ||
      publicJwk.q !== undefined || publicJwk.dp !== undefined || publicJwk.dq !== undefined ||
      publicJwk.qi !== undefined || publicJwk.oth !== undefined) {
    throw new Error('Invalid class public key: private key parameters must not be supplied for encryption.');
  }
  if (publicJwk.kty !== 'AKP' || publicJwk.alg !== 'X-Wing' || typeof publicJwk.pub !== 'string' || !publicJwk.pub) {
    throw new Error('Invalid class public key: expected an X-Wing AKP JWK.');
  }
  const pubBytes = _b64urlDecode(publicJwk.pub, XWING_PUBLIC_KEY_BYTES);
  if (_isAllZero(pubBytes.subarray(1184, 1216))) {
    throw new Error('Invalid class public key: low-order X25519 component.');
  }
  return pubBytes;
}

async function _aesGcmEncrypt(aesKeyBytes, iv, plaintext, aad, subtle) {
  if (subtle) {
    try {
      const aesKey = await subtle.importKey('raw', aesKeyBytes, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
      return new Uint8Array(await subtle.encrypt({ name: 'AES-GCM', iv, tagLength: 128, additionalData: aad }, aesKey, plaintext));
    } catch (_) {
      // Fall back to pure-JS audited AES-256-GCM if subtle rejects on restricted/offline frames.
    }
  }
  return gcm(aesKeyBytes, iv, aad).encrypt(plaintext);
}

const _host = (typeof window !== 'undefined' && window) ? window : globalThis;
_host.__alloflowEncryptSubmission = async function (payloadObj, publicJwk) {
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
    const pubFp = _toHex(sha256(pubBytes).subarray(0, 8));
    const aad = _encodeUtf8(HKDF_INFO + '|' + pubFp);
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
};
