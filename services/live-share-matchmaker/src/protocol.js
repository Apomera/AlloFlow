// AlloFlow Live Class Share — Strict Signaling-Only Protocol & Validator
//
// Privacy invariant: ONLY WebRTC connection notes (offer, answer, ICE candidate,
// bye, ping) ever cross the matchmaker. Any message larger than 16 KB or carrying
// non-whitelisted fields (names, nicknames, lesson content, answers) is rejected
// at the edge before forwarding.

export const MAX_SIGNAL_BYTES = 16384; // 16 KB hard cap
export const MAX_SDP_BYTES = 14336;    // 14 KB SDP cap
export const MAX_CANDIDATE_BYTES = 1024;
export const DEFAULT_MAX_ROOM_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours
export const DEFAULT_MAX_PEERS_PER_ROOM = 60;

export const ROOM_CODE_RE = /^(?:[A-HJ-NP-Z2-9]{5,8}|b_[A-Za-z0-9_-]{20,44})$/;
export const SECRET_RE = /^[A-Za-z0-9_-]{16,64}$/;
export const PEER_ID_RE = /^(?:teacher|p_[a-f0-9]{8,24})$/;
const BASE64_SAFE_RE = /^[A-Za-z0-9+/_=-]+$/;

const ALLOWED_SIGNAL_TYPES = new Set(['offer', 'answer', 'candidate', 'sealed', 'bye', 'ping']);
const ALLOWED_ENVELOPE_KEYS = new Set([
  'type',
  'to',
  'sdp',
  'candidate',
  'sdpMid',
  'sdpMLineIndex',
  'ct',
  'iv',
  'v',
  'reason'
]);

export function utf8ByteLength(str) {
  if (typeof str !== 'string') return Infinity;
  if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(str).byteLength;
  return str.length * 3;
}

export function constantTimeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function isValidRoomCode(code) {
  return typeof code === 'string' && ROOM_CODE_RE.test(code);
}

export function isValidSecret(secret) {
  return typeof secret === 'string' && SECRET_RE.test(secret);
}

export function isOriginAllowed(origin, allowedCsv = '', allowCanvasOrigins = true) {
  if (!origin || typeof origin !== 'string') return false;
  let parsed;
  try {
    parsed = new URL(origin);
  } catch (_) {
    return false;
  }
  const normalized = `${parsed.protocol}//${parsed.host}`.toLowerCase();
  const entries = String(allowedCsv || '')
    .split(',')
    .map(s => s.trim().toLowerCase())
    .filter(Boolean);
  if (entries.includes('*')) return true;
  if (entries.includes(normalized)) return true;
  if (allowCanvasOrigins && parsed.protocol === 'https:') {
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'gemini.google.com' ||
      host.endsWith('.googleusercontent.com') ||
      host.endsWith('.scf.usercontent.goog') ||
      host.endsWith('.usercontent.goog') ||
      host.endsWith('.gstatic.com') ||
      host.endsWith('.alloflow-cdn.pages.dev')
    ) {
      return true;
    }
  }
  return false;
}

export function validateSignalEnvelope(raw) {
  if (typeof raw !== 'string') {
    return { ok: false, error: 'binary_not_allowed' };
  }
  if (utf8ByteLength(raw) > MAX_SIGNAL_BYTES) {
    return { ok: false, error: 'payload_too_large' };
  }
  let parsed;
  try {
    parsed = JSON.parse(raw, (key, value) => (
      key === '__proto__' || key === 'constructor' || key === 'prototype' ? undefined : value
    ));
  } catch (_) {
    return { ok: false, error: 'invalid_json' };
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'invalid_envelope' };
  }
  const keys = Object.keys(parsed);
  for (let i = 0; i < keys.length; i += 1) {
    if (!ALLOWED_ENVELOPE_KEYS.has(keys[i])) {
      return { ok: false, error: 'disallowed_field' };
    }
  }
  const type = parsed.type;
  if (typeof type !== 'string' || !ALLOWED_SIGNAL_TYPES.has(type)) {
    return { ok: false, error: 'disallowed_type' };
  }

  if (parsed.to !== undefined) {
    if (typeof parsed.to !== 'string' || !PEER_ID_RE.test(parsed.to)) {
      return { ok: false, error: 'invalid_target' };
    }
  }

  if (type === 'ping') {
    return { ok: true, value: { type: 'ping' } };
  }

  if (type === 'bye') {
    const out = { type: 'bye' };
    if (parsed.to) out.to = parsed.to;
    if (typeof parsed.reason === 'string' && parsed.reason.length <= 48 && /^[a-z0-9_-]+$/i.test(parsed.reason)) {
      out.reason = parsed.reason;
    }
    return { ok: true, value: out };
  }

  if (type === 'offer' || type === 'answer') {
    if (typeof parsed.sdp !== 'string' || !parsed.sdp.startsWith('v=0') || utf8ByteLength(parsed.sdp) > MAX_SDP_BYTES) {
      return { ok: false, error: 'invalid_sdp' };
    }
    const out = { type, sdp: parsed.sdp };
    if (parsed.to) out.to = parsed.to;
    return { ok: true, value: out };
  }

  if (type === 'candidate') {
    if (typeof parsed.candidate !== 'string' || utf8ByteLength(parsed.candidate) > MAX_CANDIDATE_BYTES) {
      return { ok: false, error: 'invalid_candidate' };
    }
    const out = { type: 'candidate', candidate: parsed.candidate };
    if (parsed.to) out.to = parsed.to;
    if (typeof parsed.sdpMid === 'string' && parsed.sdpMid.length <= 32) {
      out.sdpMid = parsed.sdpMid;
    }
    if (typeof parsed.sdpMLineIndex === 'number' && Number.isInteger(parsed.sdpMLineIndex) && parsed.sdpMLineIndex >= 0 && parsed.sdpMLineIndex <= 16) {
      out.sdpMLineIndex = parsed.sdpMLineIndex;
    }
    return { ok: true, value: out };
  }

  if (type === 'sealed') {
    if (
      typeof parsed.ct !== 'string' ||
      parsed.ct.length < 16 ||
      utf8ByteLength(parsed.ct) > MAX_SDP_BYTES ||
      !BASE64_SAFE_RE.test(parsed.ct)
    ) {
      return { ok: false, error: 'invalid_sealed_payload' };
    }
    if (
      typeof parsed.iv !== 'string' ||
      parsed.iv.length < 12 ||
      parsed.iv.length > 32 ||
      !BASE64_SAFE_RE.test(parsed.iv)
    ) {
      return { ok: false, error: 'invalid_sealed_iv' };
    }
    const out = { type: 'sealed', v: parsed.v === 1 ? 1 : 1, iv: parsed.iv, ct: parsed.ct };
    if (parsed.to) out.to = parsed.to;
    return { ok: true, value: out };
  }

  return { ok: false, error: 'disallowed_type' };
}

export function randomHex(bytes = 8) {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return Array.from(arr, b => b.toString(16).padStart(2, '0')).join('');
}
