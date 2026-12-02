// AlloFlow — Live Class Share (Zero-Setup Direct WebRTC P2P + Zero-Storage Handshake)
//
// Privacy & FERPA invariants:
// 1. Lessons, images, codenames, hand-raises, and student answers travel ONLY over
//    encrypted WebRTC DataChannels (DTLS) directly between teacher and student browsers.
// 2. The optional Cloudflare Handshake Worker relays ONLY WebRTC connection notes
//    (offer, answer, ICE candidate, bye, ping) in memory with zero storage and zero logs.
// 3. No AlloFlow-run TURN relay: Cloudflare STUN is used by default; districts that need
//    a relay enter their own TURN config in Settings (merged via window.__alloRtcConfig).
// 4. All student responses live solely in teacher browser memory until exported or cleared.
// 5. Live Share QRs explicitly strip Firebase handoff parameters so zero cloud writes occur.

const LIVE_SHARE_CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const LIVE_SHARE_SECRET_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-';
const LIVE_SHARE_MATCHMAKER_STORAGE_KEY = 'alloflow_live_share_matchmaker_url';
const LIVE_SHARE_TURN_STORAGE_KEY = 'alloflow_live_share_turn_config';
const LIVE_SHARE_DEFAULT_MATCHMAKER_URL = 'wss://alloflow-live-share-matchmaker.aaron-pomeranz.workers.dev/ws';
const LIVE_SHARE_DEFAULT_STUN = 'stun:stun.cloudflare.com:3478';
const LIVE_SHARE_DEFAULT_CHUNK_CHARS = 60000;
const LIVE_SHARE_FANOUT_CONCURRENCY = 6;
const LIVE_SHARE_SESSION_RESUME_KEY = 'alloflow_live_share_active_room';
const LIVE_SHARE_IMG_MIN_BYTES = 350000; // Leave SVGs & crisp images <= 350 KB 100% lossless untouched
const LIVE_SHARE_IMG_MAX_DIM = 1440;     // Crisp retina-friendly ceiling so visual quality stays high
const LIVE_SHARE_IMG_QUALITY = 0.86;     // Visually indistinguishable WebP/JPEG quality

function _lsSaveActiveRoomState(info) {
  try {
    if (typeof sessionStorage === 'undefined') return;
    if (!info) sessionStorage.removeItem(LIVE_SHARE_SESSION_RESUME_KEY);
    else sessionStorage.setItem(LIVE_SHARE_SESSION_RESUME_KEY, JSON.stringify(info));
  } catch (_) {}
}

function getSavedLiveShareRoomState() {
  try {
    if (typeof sessionStorage === 'undefined') return null;
    const raw = sessionStorage.getItem(LIVE_SHARE_SESSION_RESUME_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.code || !parsed.secret || !parsed.matchmakerUrl) return null;
    if (parsed.expiresAt && Date.now() > parsed.expiresAt) {
      sessionStorage.removeItem(LIVE_SHARE_SESSION_RESUME_KEY);
      return null;
    }
    return parsed;
  } catch (_) {
    return null;
  }
}

const LIVE_SHARE_CODENAME_ADJECTIVES = [
  'Bright', 'Calm', 'Clever', 'Cosmic', 'Curious', 'Gentle', 'Golden', 'Happy',
  'Kind', 'Lively', 'Lucky', 'Mighty', 'Nimble', 'Quiet', 'Rapid', 'Silver',
  'Solar', 'Steady', 'Sunny', 'Swift', 'Warm', 'Wise'
];
const LIVE_SHARE_CODENAME_ANIMALS = [
  'Badger', 'Dolphin', 'Eagle', 'Falcon', 'Fox', 'Gecko', 'Heron', 'Koala',
  'Lynx', 'Otter', 'Owl', 'Panda', 'Puffin', 'Rabbit', 'Robin', 'Seal',
  'Sparrow', 'Tiger', 'Turtle', 'Whale', 'Wolf', 'Wren'
];

function _lsRandomBytes(count) {
  const arr = new Uint8Array(count);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(arr);
  } else {
    for (let i = 0; i < count; i += 1) arr[i] = Math.floor(Math.random() * 256);
  }
  return arr;
}

function generateLiveShareCode(length = 5) {
  const bytes = _lsRandomBytes(length);
  let out = '';
  for (let i = 0; i < length; i += 1) {
    out += LIVE_SHARE_CODE_ALPHABET[bytes[i] % LIVE_SHARE_CODE_ALPHABET.length];
  }
  return out;
}

function generateLiveShareSecret(length = 24) {
  const bytes = _lsRandomBytes(length);
  let out = '';
  for (let i = 0; i < length; i += 1) {
    out += LIVE_SHARE_SECRET_ALPHABET[bytes[i] % LIVE_SHARE_SECRET_ALPHABET.length];
  }
  return out;
}

function generateLiveSharePin() {
  const bytes = _lsRandomBytes(4);
  let out = '';
  for (let i = 0; i < 4; i += 1) out += String(bytes[i] % 10);
  return out;
}

function listLiveShareCodenameChoices(count = 12) {
  const bytes = _lsRandomBytes(count * 2);
  const used = new Set();
  const list = [];
  for (let i = 0; i < count * 3 && list.length < count; i += 1) {
    const a = LIVE_SHARE_CODENAME_ADJECTIVES[bytes[(i * 2) % bytes.length] % LIVE_SHARE_CODENAME_ADJECTIVES.length];
    const b = LIVE_SHARE_CODENAME_ANIMALS[bytes[(i * 2 + 1) % bytes.length] % LIVE_SHARE_CODENAME_ANIMALS.length];
    const name = `${a} ${b}`;
    if (!used.has(name)) {
      used.add(name);
      list.push(name);
    }
  }
  return list;
}

function sanitizeLiveShareMatchmakerUrl(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  try {
    const u = new URL(trimmed);
    const isLocal = u.hostname === 'localhost' || u.hostname === '127.0.0.1';
    if (u.protocol === 'https:') u.protocol = 'wss:';
    else if (u.protocol === 'http:' && isLocal) u.protocol = 'ws:';
    if (u.protocol !== 'wss:' && !(u.protocol === 'ws:' && isLocal)) return '';
    u.hash = '';
    u.search = '';
    const cleanedPath = u.pathname.replace(/\/+$/, '');
    u.pathname = cleanedPath.endsWith('/ws') ? cleanedPath : `${cleanedPath}/ws`;
    return u.toString();
  } catch (_) {
    return '';
  }
}

function getStoredLiveShareMatchmakerUrl() {
  try {
    const fromGlobal = typeof window !== 'undefined' && typeof window.__alloLiveShareMatchmakerUrl === 'string'
      ? window.__alloLiveShareMatchmakerUrl
      : '';
    const fromStorage = typeof localStorage !== 'undefined'
      ? (localStorage.getItem(LIVE_SHARE_MATCHMAKER_STORAGE_KEY) || '')
      : '';
    return sanitizeLiveShareMatchmakerUrl(fromStorage || fromGlobal || LIVE_SHARE_DEFAULT_MATCHMAKER_URL);
  } catch (_) {
    return LIVE_SHARE_DEFAULT_MATCHMAKER_URL;
  }
}

function saveLiveShareMatchmakerUrl(url) {
  const clean = sanitizeLiveShareMatchmakerUrl(url);
  try {
    if (typeof localStorage !== 'undefined') {
      if (clean) localStorage.setItem(LIVE_SHARE_MATCHMAKER_STORAGE_KEY, clean);
      else localStorage.removeItem(LIVE_SHARE_MATCHMAKER_STORAGE_KEY);
    }
  } catch (_) {}
  return clean;
}

function getLiveShareRtcConfig(customTurnJson = '') {
  // Single-vendor STUN default (Cloudflare STUN) so districts do not pick up a second
  // STUN vendor alongside Cloudflare Workers; zero AlloFlow-hosted TURN relays.
  const base = { iceServers: [{ urls: [LIVE_SHARE_DEFAULT_STUN] }] };
  const extraServers = [];

  try {
    if (typeof window !== 'undefined' && window.__alloRtcConfig && typeof window.__alloRtcConfig === 'object') {
      if (Array.isArray(window.__alloRtcConfig.iceServers)) {
        extraServers.push(...window.__alloRtcConfig.iceServers);
      }
    }
  } catch (_) {}

  let rawTurn = String(customTurnJson || '').trim();
  if (!rawTurn) {
    try {
      rawTurn = typeof localStorage !== 'undefined' ? (localStorage.getItem(LIVE_SHARE_TURN_STORAGE_KEY) || '') : '';
    } catch (_) { rawTurn = ''; }
  }
  if (rawTurn) {
    try {
      const parsed = JSON.parse(rawTurn, (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v));
      const list = Array.isArray(parsed) ? parsed : (Array.isArray(parsed?.iceServers) ? parsed.iceServers : (parsed?.urls ? [parsed] : []));
      for (const entry of list) {
        if (entry && entry.urls) extraServers.push(entry);
      }
    } catch (_) {}
  }

  return extraServers.length ? { iceServers: [...base.iceServers, ...extraServers] } : base;
}

function buildLiveShareUrl({ baseUrl = '', code = '', secret = '', matchmakerUrl = '', pinRequired = false, allowFirstNames = false } = {}) {
  const cleanCode = String(code || '').toUpperCase().replace(/[^A-HJ-NP-Z2-9]/g, '');
  const cleanSecret = String(secret || '').trim();
  if (!cleanCode || cleanSecret.length < 16) return '';

  let rawBase = String(baseUrl || '').trim();
  if (!rawBase && typeof window !== 'undefined') {
    try {
      const configured = typeof window._alloGetConfiguredStudentBaseUrl === 'function'
        ? window._alloGetConfiguredStudentBaseUrl()
        : '';
      rawBase = configured || window.location.href;
    } catch (_) {}
  }
  if (!rawBase) rawBase = 'https://alloflow.dev/app/';

  let u;
  try {
    u = new URL(rawBase);
  } catch (_) {
    return '';
  }

  // Strip ALL prior params and hashes so Firebase handoff / Canvas config / mailbox URLs
  // can NEVER leak into a Live Class Share QR link.
  u.search = '';
  u.hash = '';
  u.searchParams.set('liveShare', cleanCode);
  u.searchParams.set('s', cleanSecret);
  if (pinRequired) u.searchParams.set('pin', '1');
  if (allowFirstNames) u.searchParams.set('fn', '1');
  const cleanMm = sanitizeLiveShareMatchmakerUrl(matchmakerUrl);
  if (cleanMm) u.searchParams.set('mm', cleanMm);
  return u.toString();
}

function parseLiveShareParams(locationLike = null) {
  try {
    const loc = locationLike || (typeof window !== 'undefined' ? window.location : null);
    if (!loc) return null;
    const search = new URLSearchParams(loc.search || '');
    const hash = loc.hash && loc.hash.length > 1 ? new URLSearchParams(loc.hash.replace(/^#/, '')) : null;
    const get = (k) => search.get(k) || (hash ? hash.get(k) : '') || '';
    const code = get('liveShare').toUpperCase().replace(/[^A-HJ-NP-Z2-9]/g, '');
    const secret = get('s').trim();
    if (!code || secret.length < 16) return null;
    const mm = sanitizeLiveShareMatchmakerUrl(get('mm'));
    const pinRequired = get('pin') === '1';
    const allowFirstNames = get('fn') === '1';
    return { code, secret, matchmakerUrl: mm || getStoredLiveShareMatchmakerUrl(), pinRequired, allowFirstNames };
  } catch (_) {
    return null;
  }
}

async function _lsOptimizeOneImageDataUri(dataUri, opts = {}) {
  const minBytes = typeof opts.minBytes === 'number' ? opts.minBytes : LIVE_SHARE_IMG_MIN_BYTES;
  const maxDim = typeof opts.maxDim === 'number' ? opts.maxDim : LIVE_SHARE_IMG_MAX_DIM;
  const quality = typeof opts.quality === 'number' ? opts.quality : LIVE_SHARE_IMG_QUALITY;
  const minSavingsRatio = typeof opts.minSavingsRatio === 'number' ? opts.minSavingsRatio : 0.8;

  if (typeof dataUri !== 'string') return dataUri;
  // Never alter SVGs or small/crisp images below threshold — 100% lossless passthrough!
  if (!/^data:image\/(png|jpeg|jpg|webp);base64,/i.test(dataUri)) return dataUri;
  if (dataUri.length < minBytes) return dataUri;
  if (typeof opts.transcodeImage === 'function') {
    try {
      const out = await opts.transcodeImage(dataUri, { maxDim, quality });
      if (typeof out === 'string' && out.startsWith('data:image/') && out.length <= dataUri.length * minSavingsRatio) {
        return out;
      }
      return dataUri;
    } catch (_) {
      return dataUri;
    }
  }
  if (typeof Image === 'undefined' || typeof document === 'undefined') return dataUri;

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const w = img.naturalWidth || img.width || 0;
        const h = img.naturalHeight || img.height || 0;
        if (!w || !h) { resolve(dataUri); return; }
        const scale = Math.min(1, maxDim / Math.max(w, h));
        const tw = Math.max(1, Math.round(w * scale));
        const th = Math.max(1, Math.round(h * scale));
        const canvas = document.createElement('canvas');
        canvas.width = tw;
        canvas.height = th;
        const ctx = canvas.getContext('2d');
        if (!ctx) { resolve(dataUri); return; }
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, tw, th);
        let candidate = '';
        try { candidate = canvas.toDataURL('image/webp', quality); } catch (_) {}
        if (!candidate || !candidate.startsWith('data:image/webp')) {
          try { candidate = canvas.toDataURL('image/jpeg', quality); } catch (_) {}
        }
        if (candidate && candidate.length <= dataUri.length * minSavingsRatio) {
          resolve(candidate);
        } else {
          resolve(dataUri);
        }
      } catch (_) {
        resolve(dataUri);
      }
    };
    img.onerror = () => resolve(dataUri);
    img.src = dataUri;
  });
}

// Gently optimizes only oversized raster data URIs (>350 KB) inside a cloned lesson pack
// while preserving SVGs, text, and smaller images 100% lossless.
async function optimizePackMediaForP2P(item, opts = {}) {
  const seen = new WeakSet();
  const walk = async (val) => {
    if (typeof val === 'string') {
      if (val.length >= (opts.minBytes ?? LIVE_SHARE_IMG_MIN_BYTES) && val.startsWith('data:image/')) {
        return _lsOptimizeOneImageDataUri(val, opts);
      }
      return val;
    }
    if (!val || typeof val !== 'object') return val;
    if (seen.has(val)) return val;
    seen.add(val);
    if (Array.isArray(val)) {
      const out = new Array(val.length);
      for (let i = 0; i < val.length; i += 1) out[i] = await walk(val[i]);
      return out;
    }
    const out = {};
    for (const k of Object.keys(val)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      out[k] = await walk(val[k]);
    }
    return out;
  };
  return walk(item);
}

function _lsBytesToBase64(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin);
}

function _lsBase64ToBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
  return out;
}

async function _lsDefaultEncodePack(item) {
  const optimized = await optimizePackMediaForP2P(item);
  const json = JSON.stringify(optimized);
  if (typeof window !== 'undefined' && typeof window._alloEncodeAlloPack === 'function') {
    return window._alloEncodeAlloPack(json);
  }
  // Lossless deflate-raw compression fallback when host encoder is absent
  if (typeof CompressionStream !== 'undefined' && typeof TextEncoder !== 'undefined' && typeof btoa === 'function' && json.length > 1024) {
    try {
      const cs = new CompressionStream('deflate-raw');
      const writer = cs.writable.getWriter();
      writer.write(new TextEncoder().encode(json));
      writer.close();
      const buf = new Uint8Array(await new Response(cs.readable).arrayBuffer());
      const compressed = 'LSZ1:' + _lsBytesToBase64(buf);
      if (compressed.length < json.length) return compressed;
    } catch (_) {}
  }
  return json;
}

async function _lsDefaultDecodePack(encoded) {
  if (typeof encoded === 'string' && encoded.startsWith('LSZ1:') && typeof DecompressionStream !== 'undefined' && typeof atob === 'function') {
    const bytes = _lsBase64ToBytes(encoded.slice(5));
    const ds = new DecompressionStream('deflate-raw');
    const writer = ds.writable.getWriter();
    writer.write(bytes);
    writer.close();
    const text = await new Response(ds.readable).text();
    return JSON.parse(text);
  }
  if (typeof window !== 'undefined' && typeof window._alloDecodeAlloPack === 'function') {
    const decoded = await window._alloDecodeAlloPack(encoded);
    return typeof decoded === 'string' ? JSON.parse(decoded) : decoded;
  }
  return typeof encoded === 'string' ? JSON.parse(encoded) : encoded;
}

function _lsDefaultSplitChunks(str, maxChars = LIVE_SHARE_DEFAULT_CHUNK_CHARS) {
  if (typeof window !== 'undefined' && typeof window._alloSplitPackChunks === 'function') {
    return window._alloSplitPackChunks(str);
  }
  const s = String(str || '');
  const parts = [];
  for (let i = 0; i < s.length; i += maxChars) parts.push(s.slice(i, i + maxChars));
  return parts.length ? parts : [''];
}

async function _lsDefaultDrainSend(dc, text, highWaterMark = 4 * 1024 * 1024) {
  if (typeof window !== 'undefined' && typeof window._alloDcSendDrained === 'function') {
    return window._alloDcSendDrained(dc, text, highWaterMark);
  }
  while (dc && dc.readyState === 'open' && (dc.bufferedAmount || 0) > highWaterMark) {
    await new Promise(resolve => setTimeout(resolve, 60));
  }
  if (!dc || dc.readyState !== 'open') throw new Error('DataChannel closed');
  dc.send(text);
  return true;
}

async function detectPeerTransportKind(pc) {
  if (!pc || typeof pc.getStats !== 'function') return 'unknown';
  try {
    const stats = await pc.getStats();
    let activePair = null;
    const candidates = new Map();
    stats.forEach((report) => {
      if (!report) return;
      if (report.type === 'local-candidate' || report.type === 'remote-candidate') {
        candidates.set(report.id, report);
      } else if (report.type === 'transport' && report.selectedCandidatePairId) {
        activePair = { id: report.selectedCandidatePairId };
      } else if (report.type === 'candidate-pair' && (report.nominated || report.selected) && report.state === 'succeeded') {
        activePair = report;
      }
    });
    if (activePair && !activePair.localCandidateId && activePair.id) {
      stats.forEach((report) => {
        if (report && report.id === activePair.id) activePair = report;
      });
    }
    if (!activePair) return 'unknown';
    const local = candidates.get(activePair.localCandidateId);
    const remote = candidates.get(activePair.remoteCandidateId);
    if (local?.candidateType === 'relay' || remote?.candidateType === 'relay') return 'relayed';
    if (local?.candidateType || remote?.candidateType) return 'direct';
    return 'unknown';
  } catch (_) {
    return 'unknown';
  }
}

function _lsCsvCell(val) {
  let str = val === null || val === undefined
    ? ''
    : (typeof val === 'object' ? JSON.stringify(val) : String(val));
  // Neutralize spreadsheet formula injection when opened in Excel / Google Sheets.
  if (/^[=+\-@\t\r]/.test(str)) str = "'" + str;
  if (/[",\r\n]/.test(str)) str = '"' + str.replace(/"/g, '""') + '"';
  return str;
}

function formatLiveShareResponsesCsv(rows = []) {
  const header = ['timestamp', 'codename', 'resourceId', 'answer'].join(',');
  const lines = [header];
  for (const row of (Array.isArray(rows) ? rows : [])) {
    if (!row || typeof row !== 'object') continue;
    const rawTs = row.receivedAt || row.at;
    const ts = rawTs ? new Date(rawTs).toISOString() : '';
    const payload = row.payload && typeof row.payload === 'object' && 'choice' in row.payload && Object.keys(row.payload).length === 1
      ? row.payload.choice
      : row.payload;
    lines.push([
      _lsCsvCell(ts),
      _lsCsvCell(row.codename || ''),
      _lsCsvCell(row.resourceId || ''),
      _lsCsvCell(payload)
    ].join(','));
  }
  return lines.join('\r\n');
}

// Zero-server, zero-PII in-browser WebRTC & STUN self-test.
// Verifies whether this browser (or Gemini Canvas iframe) permits RTCPeerConnection +
// encrypted RTCDataChannel delivery and whether local (host) / STUN (srflx) ICE
// candidates gather cleanly on the current network.
async function runLiveShareSelfTest(options = {}) {
  const {
    RTCPeerConnectionImpl = (typeof RTCPeerConnection !== 'undefined' ? RTCPeerConnection : null),
    rtcConfig = getLiveShareRtcConfig(options.customTurnJson || ''),
    timeoutMs = 3500
  } = options || {};

  const result = {
    webrtcAvailable: typeof RTCPeerConnectionImpl === 'function',
    dataChannelOk: false,
    rttMs: null,
    hostCandidate: false,
    srflxCandidate: false,
    relayCandidate: false,
    verdict: 'blocked', // ready | lan_only | blocked
    summary: '',
    error: ''
  };

  if (!result.webrtcAvailable) {
    result.summary = 'WebRTC is disabled or unavailable in this browser frame. Use Lesson File fallback.';
    result.error = 'RTCPeerConnection unavailable';
    return result;
  }

  let pcA = null;
  let pcB = null;
  let probePc = null;
  const startedAt = Date.now();

  try {
    // 1. Loopback DTLS DataChannel test (tests iframe / Canvas permissions directly)
    const dcPromise = new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('DataChannel handshake timed out')), timeoutMs);
      const finish = (ok, err) => {
        clearTimeout(timer);
        if (ok) resolve(true);
        else reject(err || new Error('DataChannel test failed'));
      };
      pcA = new RTCPeerConnectionImpl({ iceServers: [] });
      pcB = new RTCPeerConnectionImpl({ iceServers: [] });
      const nonce = 'allo-ping-' + Math.random().toString(36).slice(2, 10);

      pcA.onicecandidate = (ev) => {
        if (ev && ev.candidate && pcB) {
          Promise.resolve(pcB.addIceCandidate(ev.candidate)).catch(() => {});
        }
      };
      pcB.onicecandidate = (ev) => {
        if (ev && ev.candidate && pcA) {
          Promise.resolve(pcA.addIceCandidate(ev.candidate)).catch(() => {});
        }
      };
      pcB.ondatachannel = (ev) => {
        const chB = ev && ev.channel;
        if (!chB) return;
        chB.onmessage = (m) => {
          if (String(m.data || '') === nonce) {
            try { chB.send('pong:' + nonce); } catch (_) {}
          }
        };
      };
      const chA = pcA.createDataChannel('alloflow-selftest', { ordered: true });
      const sendAt = { t: 0 };
      chA.onopen = () => {
        sendAt.t = Date.now();
        try { chA.send(nonce); } catch (e) { finish(false, e); }
      };
      chA.onmessage = (m) => {
        if (String(m.data || '') === 'pong:' + nonce) {
          result.dataChannelOk = true;
          result.rttMs = Math.max(1, Date.now() - (sendAt.t || startedAt));
          finish(true);
        }
      };

      Promise.resolve()
        .then(() => pcA.createOffer())
        .then(async (offer) => {
          await pcA.setLocalDescription(offer);
          await pcB.setRemoteDescription(offer);
          const answer = await pcB.createAnswer();
          await pcB.setLocalDescription(answer);
          await pcA.setRemoteDescription(answer);
        })
        .catch((err) => finish(false, err));
    });

    // 2. Concurrent ICE / Cloudflare STUN candidate probe
    const icePromise = new Promise((resolve) => {
      let done = false;
      const settle = () => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        resolve();
      };
      const timer = setTimeout(settle, timeoutMs);
      try {
        probePc = new RTCPeerConnectionImpl(rtcConfig);
        probePc.createDataChannel('alloflow-ice-probe');
        probePc.onicecandidate = (ev) => {
          const cand = ev && ev.candidate ? String(ev.candidate.candidate || '') : '';
          if (!cand) {
            settle();
            return;
          }
          if (/\btyp host\b/.test(cand)) result.hostCandidate = true;
          if (/\btyp srflx\b/.test(cand)) result.srflxCandidate = true;
          if (/\btyp relay\b/.test(cand)) result.relayCandidate = true;
          if (result.hostCandidate && (result.srflxCandidate || result.relayCandidate)) {
            settle();
          }
        };
        probePc.onicegatheringstatechange = () => {
          if (probePc && probePc.iceGatheringState === 'complete') settle();
        };
        Promise.resolve(probePc.createOffer())
          .then((offer) => probePc.setLocalDescription(offer))
          .catch(settle);
      } catch (_) {
        settle();
      }
    });

    await Promise.allSettled([dcPromise, icePromise]);
  } catch (err) {
    result.error = String(err && err.message ? err.message : err || 'Self-test error');
  } finally {
    try { pcA && pcA.close(); } catch (_) {}
    try { pcB && pcB.close(); } catch (_) {}
    try { probePc && probePc.close(); } catch (_) {}
  }

  if (result.dataChannelOk && (result.srflxCandidate || result.relayCandidate)) {
    result.verdict = 'ready';
    result.summary = `Ready for Live Class Share! Direct DataChannel works (${result.rttMs} ms) and ${result.relayCandidate ? 'district relay + ' : ''}Cloudflare STUN succeeded.`;
  } else if (result.dataChannelOk && result.hostCandidate) {
    result.verdict = 'lan_only';
    result.summary = `Direct DataChannel works (${result.rttMs} ms) on local Wi-Fi, but STUN was blocked. Same-Wi-Fi rooms may still work; if student Wi-Fi isolates devices, use Lesson File fallback or District TURN.`;
  } else if (result.dataChannelOk) {
    result.verdict = 'lan_only';
    result.summary = `Direct DataChannel works (${result.rttMs} ms), but network ICE candidates were restricted. Test with a student device on your school Wi-Fi.`;
  } else {
    result.verdict = 'blocked';
    result.summary = 'This browser frame blocked WebRTC DataChannels. Use Lesson File fallback or open AlloFlow outside the sandboxed frame.';
  }
  return result;
}

// ── Unified Single-Channel Session Adapter ──────────────────────────────────
// Mirrors _applyMbSessionAdapter / _applyLanSessionAdapter so Live Polling,
// Live Quiz, hand-raises, and roster sync ride directly on the SINGLE open
// Teacher↔Student WebRTC DataChannel with zero Firebase calls and zero second
// RTCPeerConnection.
function createLiveShareSessionAdapter({ role, code, getDocStore, sendDocEnvelope, subscribeDocEnvelope }) {
  const listeners = new Map(); // path -> Set<fn>
  const cleanCode = String(code || '').toUpperCase();

  const normalizeRefPath = (args) => {
    const flat = args
      .map(a => (typeof a === 'string' ? a : (a && typeof a.path === 'string' ? a.path : '')))
      .filter(Boolean)
      .join('/')
      .replace(/\/+/g, '/');
    const sessIdx = flat.indexOf(`sessions/${cleanCode}`);
    if (sessIdx !== -1) return flat.slice(sessIdx);
    const sigMatch = flat.match(/((?:quiz-|pictionary-)?signaling\/[A-Z0-9]+(?:\/.*)?)$/);
    if (sigMatch && sigMatch[1].includes(cleanCode)) return sigMatch[1];
    return null;
  };

  const makeSnap = (ref, data) => ({
    id: ref.id || ref.path.split('/').pop(),
    ref,
    exists: () => data !== undefined && data !== null,
    data: () => (data !== undefined && data !== null ? structuredClone(data) : undefined)
  });

  const emitPath = (path) => {
    const store = getDocStore();
    const val = store.get(path);
    const fns = listeners.get(path);
    if (fns) {
      const ref = { __alloLiveShareRef: true, path, id: path.split('/').pop() };
      fns.forEach(fn => {
        try { fn(makeSnap(ref, val)); } catch (_) {}
      });
    }
    // Also notify collection-prefix listeners (e.g., signaling/{code}/peers)
    const parent = path.includes('/') ? path.slice(0, path.lastIndexOf('/')) : '';
    const colFns = parent ? listeners.get(`col:${parent}`) : null;
    if (colFns) {
      const docs = [];
      for (const [k, v] of store.entries()) {
        if (k.startsWith(parent + '/') && !k.slice(parent.length + 1).includes('/') && v !== undefined && v !== null) {
          const r = { __alloLiveShareRef: true, path: k, id: k.slice(parent.length + 1) };
          docs.push(makeSnap(r, v));
        }
      }
      colFns.forEach(fn => {
        try { fn({ docs, empty: docs.length === 0, size: docs.length, forEach: (cb) => docs.forEach(cb) }); } catch (_) {}
      });
    }
  };

  const applyIncomingDoc = (envelope) => {
    if (!envelope || typeof envelope.path !== 'string') return;
    const store = getDocStore();
    if (envelope.op === 'delete') {
      store.delete(envelope.path);
    } else if (envelope.op === 'merge') {
      const prev = store.get(envelope.path);
      store.set(envelope.path, Object.assign({}, (prev && typeof prev === 'object') ? prev : {}, envelope.data || {}));
    } else {
      store.set(envelope.path, envelope.data);
    }
    emitPath(envelope.path);
  };

  const unsubscribeIncoming = typeof subscribeDocEnvelope === 'function'
    ? subscribeDocEnvelope(applyIncomingDoc)
    : () => {};

  return {
    role,
    code: cleanCode,
    applyIncomingDoc,
    refFromArgs(args) {
      const p = normalizeRefPath(args);
      if (!p) return null;
      return { __alloLiveShareRef: true, path: p, id: p.split('/').pop() };
    },
    colFromArgs(args) {
      const p = normalizeRefPath(args);
      if (!p) return null;
      return { __alloLiveShareCol: true, path: p };
    },
    async getDoc(ref) {
      const store = getDocStore();
      return makeSnap(ref, store.get(ref.path));
    },
    async setDoc(ref, data, opts = {}) {
      const op = opts && opts.merge ? 'merge' : 'set';
      const env = { kind: 'doc', op, path: ref.path, data: structuredClone(data) };
      applyIncomingDoc(env);
      if (typeof sendDocEnvelope === 'function') sendDocEnvelope(env);
    },
    async updateDoc(ref, patch) {
      const env = { kind: 'doc', op: 'merge', path: ref.path, data: structuredClone(patch) };
      applyIncomingDoc(env);
      if (typeof sendDocEnvelope === 'function') sendDocEnvelope(env);
    },
    async deleteDoc(ref) {
      const env = { kind: 'doc', op: 'delete', path: ref.path };
      applyIncomingDoc(env);
      if (typeof sendDocEnvelope === 'function') sendDocEnvelope(env);
    },
    onSnapshot(target, callback) {
      const key = target.__alloLiveShareCol ? `col:${target.path}` : target.path;
      if (!listeners.has(key)) listeners.set(key, new Set());
      listeners.get(key).add(callback);
      // Fire initial snapshot asynchronously-safe
      if (target.__alloLiveShareCol) {
        const store = getDocStore();
        const docs = [];
        for (const [k, v] of store.entries()) {
          if (k.startsWith(target.path + '/') && !k.slice(target.path.length + 1).includes('/') && v !== undefined && v !== null) {
            const r = { __alloLiveShareRef: true, path: k, id: k.slice(target.path.length + 1) };
            docs.push(makeSnap(r, v));
          }
        }
        try { callback({ docs, empty: docs.length === 0, size: docs.length, forEach: (cb) => docs.forEach(cb) }); } catch (_) {}
      } else {
        try { callback(makeSnap(target, getDocStore().get(target.path))); } catch (_) {}
      }
      return () => {
        const set = listeners.get(key);
        if (set) {
          set.delete(callback);
          if (!set.size) listeners.delete(key);
        }
      };
    },
    destroy() {
      unsubscribeIncoming();
      listeners.clear();
    }
  };
}

// ── Teacher P2P Hub Engine ──────────────────────────────────────────────────
function createLiveShareTeacherHub(options = {}) {
  const {
    code = generateLiveShareCode(),
    secret = generateLiveShareSecret(),
    pin = '',
    allowFirstNames = false,
    matchmakerUrl = getStoredLiveShareMatchmakerUrl(),
    rtcConfig = getLiveShareRtcConfig(),
    WebSocketImpl = (typeof WebSocket !== 'undefined' ? WebSocket : null),
    RTCPeerConnectionImpl = (typeof RTCPeerConnection !== 'undefined' ? RTCPeerConnection : null),
    encodePack = _lsDefaultEncodePack,
    splitChunks = _lsDefaultSplitChunks,
    drainSend = _lsDefaultDrainSend,
    fanoutConcurrency = LIVE_SHARE_FANOUT_CONCURRENCY,
    registerGlobalAdapter = true,
    persistSession = true,
    initialHostToken = '',
    reconnectBaseMs = 1200,
    onStateChange = () => {},
    onResponse = () => {}
  } = options;

  let ws = null;
  let hostToken = String(initialHostToken || '');
  let status = 'idle'; // idle | connecting | live | ended | error
  let reconnecting = false;
  let reconnectAttempts = 0;
  let reconnectTimer = null;
  let onlineListener = null;
  let lastError = '';
  let expiresAt = 0;
  let statsTimer = null;
  let ended = false;
  let activePulse = null; // { id, question, options: string[], replies: Map<peerId, { codename, choice, at }> }

  const peers = new Map(); // peerId -> peer record
  const docStore = new Map(); // path -> value (RAM only!)
  const responses = []; // RAM only until teacher exports or clears!
  const sentResources = []; // latest pushed resources for late joiners
  const docListeners = new Set();

  const buildPulseSnapshot = () => {
    if (!activePulse) return null;
    const counts = {};
    for (const opt of activePulse.options) counts[opt] = 0;
    const replies = [];
    for (const [peerId, rec] of activePulse.replies.entries()) {
      if (rec.choice in counts) counts[rec.choice] += 1;
      replies.push({ peerId, codename: rec.codename, choice: rec.choice, at: rec.at });
    }
    return {
      id: activePulse.id,
      question: activePulse.question,
      options: activePulse.options.slice(),
      counts,
      totalReplies: replies.length,
      replies
    };
  };

  const snapshot = () => ({
    code,
    secret,
    pin,
    allowFirstNames,
    matchmakerUrl,
    status,
    reconnecting,
    lastError,
    expiresAt,
    peers: Array.from(peers.values()).map(p => ({
      peerId: p.peerId,
      codename: p.codename || 'Connecting…',
      state: p.state,
      transport: p.transport,
      handRaised: !!p.handRaised,
      answerCount: p.answerCount || 0,
      verified: !!p.verified,
      joinedAt: p.joinedAt
    })),
    responses: responses.slice(),
    resourceCount: sentResources.length,
    activePulse: buildPulseSnapshot()
  });

  const notify = () => {
    try { onStateChange(snapshot()); } catch (_) {}
  };

  const sendSignal = (obj) => {
    if (!ws || ws.readyState !== 1) return false;
    try {
      ws.send(JSON.stringify(obj));
      return true;
    } catch (_) {
      return false;
    }
  };

  const sendToPeer = (peer, obj) => {
    if (!peer || !peer.dc || peer.dc.readyState !== 'open') return false;
    try {
      peer.dc.send(JSON.stringify(obj));
      return true;
    } catch (_) {
      return false;
    }
  };

  const broadcastDoc = (envelope) => {
    for (const peer of peers.values()) {
      if (peer.verified && peer.dc && peer.dc.readyState === 'open') {
        sendToPeer(peer, envelope);
      }
    }
  };

  const sessionAdapter = createLiveShareSessionAdapter({
    role: 'teacher',
    code,
    getDocStore: () => docStore,
    sendDocEnvelope: broadcastDoc,
    subscribeDocEnvelope: (cb) => {
      docListeners.add(cb);
      return () => docListeners.delete(cb);
    }
  });

  const handlePeerDataMessage = (peer, raw) => {
    let msg;
    try {
      msg = JSON.parse(String(raw || ''), (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v));
    } catch (_) { return; }
    if (!msg || typeof msg !== 'object') return;

    if (msg.kind === 'hello') {
      if (pin && String(msg.pin || '').trim() !== String(pin)) {
        sendToPeer(peer, { kind: 'pin-rejected' });
        removePeer(peer.peerId, 'wrong_pin');
        return;
      }
      const rawName = String(msg.codename || '').trim().slice(0, 48);
      peer.codename = rawName || 'Learner';
      peer.verified = true;
      peer.state = 'open';
      sendToPeer(peer, { kind: 'welcome-p2p', code, codename: peer.codename, allowFirstNames });
      // Sync current session doc state to newly verified student over the direct channel.
      for (const [path, data] of docStore.entries()) {
        sendToPeer(peer, { kind: 'doc', op: 'set', path, data });
      }
      // Send active Quick Pulse to late joiner if one is open.
      if (activePulse) {
        sendToPeer(peer, {
          kind: 'pulse-open',
          id: activePulse.id,
          question: activePulse.question,
          options: activePulse.options
        });
      }
      // Send pushed pack resources to late joiner (earlier items quiet, latest opened).
      if (sentResources.length > 0) {
        (async () => {
          for (let i = 0; i < sentResources.length; i += 1) {
            const rec = sentResources[i];
            const isLast = i === sentResources.length - 1;
            await pushResourceToSinglePeer(peer, rec.item, rec.encoded, rec.parts, rec.rid, { open: isLast, quiet: !isLast });
          }
        })().catch(() => {});
      }
      notify();
      return;
    }

    if (!peer.verified) return;

    if (msg.kind === 'hand') {
      peer.handRaised = !!msg.raised;
      notify();
      return;
    }

    if (msg.kind === 'pulse-reply' && activePulse && msg.pulseId === activePulse.id) {
      const choice = String(msg.choice || '').trim();
      if (activePulse.options.includes(choice)) {
        const now = Date.now();
        activePulse.replies.set(peer.peerId, { codename: peer.codename, choice, at: now });
        const entry = {
          id: 'pls_' + now.toString(36) + '_' + Math.random().toString(36).slice(2, 6),
          peerId: peer.peerId,
          codename: peer.codename,
          resourceId: `pulse:${activePulse.question.slice(0, 40)}`,
          payload: { choice },
          at: now,
          receivedAt: now
        };
        responses.push(entry);
        peer.answerCount = (peer.answerCount || 0) + 1;
        notify();
      }
      return;
    }

    if (msg.kind === 'answer') {
      const entry = {
        id: 'ans_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
        peerId: peer.peerId,
        codename: peer.codename,
        resourceId: String(msg.resourceId || ''),
        payload: msg.payload,
        at: Date.now()
      };
      responses.push(entry);
      peer.answerCount = (peer.answerCount || 0) + 1;
      try { onResponse(entry); } catch (_) {}
      notify();
      return;
    }

    if (msg.kind === 'doc' && typeof msg.path === 'string') {
      // Student writes go strictly to teacher's RAM store (never relayed to other students).
      docListeners.forEach(fn => {
        try { fn(msg); } catch (_) {}
      });
    }
  };

  const attachPeer = async (peerId) => {
    if (!RTCPeerConnectionImpl) {
      lastError = 'WebRTC is not available in this browser.';
      notify();
      return;
    }
    if (peers.has(peerId)) removePeer(peerId, 'replaced');

    const pc = new RTCPeerConnectionImpl(rtcConfig);
    const dc = pc.createDataChannel('alloflow-live-share', { ordered: true });
    const peer = {
      peerId,
      pc,
      dc,
      state: 'connecting',
      transport: 'unknown',
      codename: '',
      verified: false,
      handRaised: false,
      answerCount: 0,
      joinedAt: Date.now()
    };
    peers.set(peerId, peer);
    notify();

    pc.onicecandidate = (ev) => {
      if (ev && ev.candidate) {
        sendSignal({
          type: 'candidate',
          to: peerId,
          candidate: ev.candidate.candidate || '',
          sdpMid: ev.candidate.sdpMid ?? undefined,
          sdpMLineIndex: typeof ev.candidate.sdpMLineIndex === 'number' ? ev.candidate.sdpMLineIndex : undefined
        });
      }
    };

    pc.oniceconnectionstatechange = async () => {
      const st = pc.iceConnectionState;
      if (st === 'connected' || st === 'completed') {
        peer.transport = await detectPeerTransportKind(pc);
        notify();
      } else if (st === 'failed') {
        peer.state = 'failed';
        peer.transport = 'not_connected';
        notify();
      } else if (st === 'disconnected' || st === 'closed') {
        if (peer.state !== 'closed') peer.state = 'disconnected';
        notify();
      }
    };

    dc.onopen = async () => {
      peer.state = 'open';
      peer.transport = await detectPeerTransportKind(pc);
      notify();
    };

    dc.onmessage = (ev) => handlePeerDataMessage(peer, ev.data);

    dc.onclose = () => {
      peer.state = 'closed';
      notify();
    };

    try {
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      sendSignal({ type: 'offer', to: peerId, sdp: offer.sdp });
    } catch (_) {
      peer.state = 'failed';
      notify();
    }
  };

  const removePeer = (peerId, reason = 'removed') => {
    const peer = peers.get(peerId);
    if (!peer) return;
    try { sendToPeer(peer, { kind: 'kicked', reason }); } catch (_) {}
    try { sendSignal({ type: 'bye', to: peerId, reason }); } catch (_) {}
    try { peer.dc && peer.dc.close(); } catch (_) {}
    try { peer.pc && peer.pc.close(); } catch (_) {}
    peers.delete(peerId);
    notify();
  };

  const pushResourceToSinglePeer = async (peer, item, encoded, parts, rid, flags) => {
    if (!peer || !peer.dc || peer.dc.readyState !== 'open') return false;
    for (let i = 0; i < parts.length; i += 1) {
      await drainSend(peer.dc, JSON.stringify({
        kind: 'res',
        rid,
        part: i + 1,
        of: parts.length,
        data: parts[i],
        open: flags.open !== false,
        quiet: flags.quiet === true
      }));
    }
    return true;
  };

  const pushResource = async (item, opts = {}) => {
    if (!item || !item.id) return { delivered: 0, failed: 0, total: 0 };
    const encoded = await encodePack(item);
    const parts = splitChunks(encoded);
    const rid = 'L' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const flags = { open: opts.open !== false, quiet: opts.quiet === true };

    // Keep latest copy in RAM for late-joining students (bounded to 12 items).
    const existingIdx = sentResources.findIndex(r => r.item.id === item.id);
    const record = { item, encoded, parts, rid };
    if (existingIdx >= 0) sentResources.splice(existingIdx, 1);
    sentResources.push(record);
    if (sentResources.length > 12) sentResources.shift();

    const targets = Array.from(peers.values()).filter(p => p.verified && p.dc && p.dc.readyState === 'open');
    let delivered = 0;
    let failed = 0;

    // Bounded concurrent fan-out so one slow student never stalls the rest of the class!
    let cursor = 0;
    const workerCount = Math.min(Math.max(1, fanoutConcurrency), Math.max(1, targets.length));
    const workers = Array.from({ length: workerCount }, async () => {
      while (cursor < targets.length) {
        const peer = targets[cursor++];
        try {
          const ok = await pushResourceToSinglePeer(peer, item, encoded, parts, rid, flags);
          if (ok) delivered += 1;
          else failed += 1;
        } catch (_) {
          failed += 1;
        }
      }
    });
    await Promise.all(workers);
    notify();
    return { delivered, failed, total: targets.length };
  };

  const pushAllResources = async (items = [], opts = {}) => {
    const valid = (Array.isArray(items) ? items : []).filter(it => it && it.id);
    if (valid.length === 0) return { itemsSent: 0, delivered: 0, failed: 0, total: 0 };
    const openId = opts.openId || valid[valid.length - 1].id;
    let totalDelivered = 0;
    let totalFailed = 0;
    let lastTargets = 0;
    for (let i = 0; i < valid.length; i += 1) {
      const it = valid[i];
      const shouldOpen = it.id === openId;
      const res = await pushResource(it, { open: shouldOpen, quiet: !shouldOpen });
      totalDelivered += res.delivered;
      totalFailed += res.failed;
      lastTargets = res.total;
    }
    return { itemsSent: valid.length, delivered: totalDelivered, failed: totalFailed, total: lastTargets };
  };

  const sendPulsePrompt = ({ question = 'How are you feeling about this?', options: opts = ['✅ Got it', '⏳ Need a moment', '❓ Question'] } = {}) => {
    const cleanQ = String(question || '').trim().slice(0, 140) || 'Quick check-in';
    const cleanOpts = (Array.isArray(opts) ? opts : []).map(o => String(o || '').trim().slice(0, 48)).filter(Boolean).slice(0, 6);
    if (cleanOpts.length < 2) return null;
    const id = 'P' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    activePulse = { id, question: cleanQ, options: cleanOpts, replies: new Map() };
    for (const peer of peers.values()) {
      if (peer.verified && peer.dc && peer.dc.readyState === 'open') {
        sendToPeer(peer, { kind: 'pulse-open', id, question: cleanQ, options: cleanOpts });
      }
    }
    notify();
    return buildPulseSnapshot();
  };

  const clearPulsePrompt = () => {
    if (!activePulse) return;
    const closedId = activePulse.id;
    activePulse = null;
    for (const peer of peers.values()) {
      if (peer.verified && peer.dc && peer.dc.readyState === 'open') {
        sendToPeer(peer, { kind: 'pulse-close', id: closedId });
      }
    }
    notify();
  };

  const clearReconnectTimer = () => {
    if (reconnectTimer) { clearTimeout(reconnectTimer); reconnectTimer = null; }
  };

  const scheduleSignalReconnect = (cleanMm) => {
    if (ended || reconnectTimer) return;
    reconnecting = true;
    const delay = Math.min(15000, Math.round(reconnectBaseMs * (2 ** Math.min(reconnectAttempts, 4)) + Math.random() * 400));
    reconnectAttempts += 1;
    notify();
    reconnectTimer = setTimeout(() => {
      reconnectTimer = null;
      if (!ended) openSignalSocket(cleanMm);
    }, delay);
  };

  const openSignalSocket = (cleanMm) => {
    if (ended) return;
    try { if (ws && ws.readyState < 2) ws.close(); } catch (_) {}
    const wsUrl = `${cleanMm}?room=${encodeURIComponent(code)}&role=teacher&secret=${encodeURIComponent(secret)}${hostToken ? `&hostToken=${encodeURIComponent(hostToken)}` : ''}`;
    const socket = new WebSocketImpl(wsUrl);
    ws = socket;

    socket.onmessage = async (ev) => {
      if (socket !== ws) return;
      let msg;
      try { msg = JSON.parse(String(ev.data || '')); } catch (_) { return; }
      if (!msg || typeof msg !== 'object') return;

      if (msg.type === 'welcome' && msg.role === 'teacher') {
        hostToken = msg.hostToken || hostToken;
        expiresAt = msg.expiresAt || 0;
        status = 'live';
        reconnecting = false;
        reconnectAttempts = 0;
        lastError = '';
        if (persistSession) {
          _lsSaveActiveRoomState({ code, secret, hostToken, matchmakerUrl: cleanMm, pin, allowFirstNames, expiresAt });
        }
        if (registerGlobalAdapter && typeof window !== 'undefined') {
          window.__alloActiveLiveShareAdapter = sessionAdapter;
        }
        notify();
        return;
      }
      if (msg.type === 'peer-joined' && msg.peerId) {
        await attachPeer(msg.peerId);
        return;
      }
      if (msg.type === 'peer-left' && msg.peerId) {
        const peer = peers.get(msg.peerId);
        if (peer && peer.state !== 'open') {
          peers.delete(msg.peerId);
          notify();
        }
        return;
      }
      if (msg.type === 'answer' && msg.from && msg.sdp) {
        const peer = peers.get(msg.from);
        if (peer && peer.pc) {
          try { await peer.pc.setRemoteDescription({ type: 'answer', sdp: msg.sdp }); } catch (_) {}
        }
        return;
      }
      if (msg.type === 'candidate' && msg.from && typeof msg.candidate === 'string') {
        const peer = peers.get(msg.from);
        if (peer && peer.pc) {
          try {
            await peer.pc.addIceCandidate({
              candidate: msg.candidate,
              sdpMid: msg.sdpMid,
              sdpMLineIndex: msg.sdpMLineIndex
            });
          } catch (_) {}
        }
        return;
      }
      if (msg.type === 'error') {
        lastError = msg.code || 'matchmaker_error';
        notify();
      }
    };

    socket.onerror = () => {
      if (socket !== ws || ended) return;
      if (status !== 'live') {
        status = 'error';
        lastError = 'Could not reach the Live Share matchmaker. Check network or URL.';
        notify();
      }
    };

    socket.onclose = () => {
      if (socket !== ws || ended) return;
      if (status === 'live') {
        // Keep existing direct student WebRTC links alive while reclaiming signaling room via hostToken!
        scheduleSignalReconnect(cleanMm);
      } else if (status === 'connecting') {
        status = 'error';
        lastError = lastError || 'Connection to matchmaker closed.';
        notify();
      }
    };
  };

  const start = async () => {
    if (ended) return snapshot();
    const cleanMm = sanitizeLiveShareMatchmakerUrl(matchmakerUrl);
    if (!cleanMm) {
      status = 'error';
      lastError = 'Enter a Live Share Matchmaker URL (wss://...) in Settings to start a room.';
      notify();
      return snapshot();
    }
    if (!WebSocketImpl) {
      status = 'error';
      lastError = 'WebSocket is unavailable in this environment.';
      notify();
      return snapshot();
    }
    status = 'connecting';
    lastError = '';
    notify();

    openSignalSocket(cleanMm);

    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function' && !onlineListener) {
      onlineListener = () => {
        if (!ended && status === 'live' && (!ws || ws.readyState !== 1)) {
          clearReconnectTimer();
          reconnectAttempts = 0;
          openSignalSocket(cleanMm);
        }
      };
      window.addEventListener('online', onlineListener);
    }

    if (typeof setInterval === 'function' && !statsTimer) {
      statsTimer = setInterval(async () => {
        let changed = false;
        for (const peer of peers.values()) {
          if (peer.pc && peer.state === 'open') {
            const nextKind = await detectPeerTransportKind(peer.pc);
            if (nextKind !== peer.transport) {
              peer.transport = nextKind;
              changed = true;
            }
          }
        }
        if (changed) notify();
      }, 5000);
    }

    return snapshot();
  };

  const clearClassData = () => {
    responses.length = 0;
    if (activePulse) activePulse.replies.clear();
    for (const peer of peers.values()) {
      peer.handRaised = false;
      peer.answerCount = 0;
    }
    notify();
  };

  const endSession = () => {
    ended = true;
    status = 'ended';
    reconnecting = false;
    activePulse = null;
    clearReconnectTimer();
    if (onlineListener && typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
      window.removeEventListener('online', onlineListener);
      onlineListener = null;
    }
    if (statsTimer) { clearInterval(statsTimer); statsTimer = null; }
    for (const peer of peers.values()) {
      try { sendToPeer(peer, { kind: 'session-ended' }); } catch (_) {}
      try { peer.dc && peer.dc.close(); } catch (_) {}
      try { peer.pc && peer.pc.close(); } catch (_) {}
    }
    peers.clear();
    try { sendSignal({ type: 'bye', reason: 'session_ended' }); } catch (_) {}
    try { ws && ws.close(1000, 'session_ended'); } catch (_) {}
    ws = null;
    docStore.clear();
    sessionAdapter.destroy();
    if (persistSession) _lsSaveActiveRoomState(null);
    if (registerGlobalAdapter && typeof window !== 'undefined' && window.__alloActiveLiveShareAdapter === sessionAdapter) {
      window.__alloActiveLiveShareAdapter = null;
    }
    notify();
  };

  return {
    start,
    pushResource,
    pushAllResources,
    sendPulsePrompt,
    clearPulsePrompt,
    removePeer,
    clearClassData,
    endSession,
    getSnapshot: snapshot,
    sessionAdapter,
    getResponses: () => responses.slice(),
    buildJoinUrl: (baseUrl) => buildLiveShareUrl({ baseUrl, code, secret, matchmakerUrl, pinRequired: Boolean(pin), allowFirstNames: Boolean(allowFirstNames) })
  };
}

// ── Student P2P Client Engine ───────────────────────────────────────────────
function createLiveShareStudentClient(options = {}) {
  const {
    code = '',
    secret = '',
    codename = 'Curious Fox',
    pin = '',
    matchmakerUrl = getStoredLiveShareMatchmakerUrl(),
    rtcConfig = getLiveShareRtcConfig(),
    connectTimeoutMs = 12000,
    reconnectBaseMs = 1500,
    maxReconnectAttempts = 6,
    WebSocketImpl = (typeof WebSocket !== 'undefined' ? WebSocket : null),
    RTCPeerConnectionImpl = (typeof RTCPeerConnection !== 'undefined' ? RTCPeerConnection : null),
    decodePack = _lsDefaultDecodePack,
    registerGlobalAdapter = true,
    onStateChange = () => {},
    onResource = () => {}
  } = options;

  let ws = null;
  let pc = null;
  let dc = null;
  let status = 'connecting'; // connecting | connected | reconnecting | pin_rejected | blocked | teacher_offline | ended
  let transport = 'unknown';
  let handRaised = false;
  let hasConnectedOnce = false;
  let activePulse = null; // { id, question, options }
  let myPulseChoice = '';
  let connectTimer = null;
  let reconnectTimer = null;
  let reconnectAttempts = 0;
  let onlineListener = null;
  let manuallyEnded = false;
  const docStore = new Map();
  const docListeners = new Set();
  const reassembly = new Map(); // rid -> { of, chunks: [] }

  const snapshot = () => ({
    code,
    codename,
    status,
    transport,
    handRaised,
    hasConnectedOnce,
    activePulse: activePulse ? { ...activePulse, options: activePulse.options.slice() } : null,
    myPulseChoice
  });

  const notify = () => {
    try { onStateChange(snapshot()); } catch (_) {}
  };

  const clearTimer = () => {
    if (connectTimer) { clearTimeout(connectTimer); connectTimer = null; }
  };

  const clearReconnectTimer = () => {
    if (reconnectTimer) { clearTimeout(reconnectTimer); reconnectTimer = null; }
  };

  const sendSignal = (obj) => {
    if (!ws || ws.readyState !== 1) return false;
    try { ws.send(JSON.stringify(obj)); return true; } catch (_) { return false; }
  };

  const sendData = (obj) => {
    if (!dc || dc.readyState !== 'open') return false;
    try { dc.send(JSON.stringify(obj)); return true; } catch (_) { return false; }
  };

  const sessionAdapter = createLiveShareSessionAdapter({
    role: 'student',
    code,
    getDocStore: () => docStore,
    sendDocEnvelope: sendData,
    subscribeDocEnvelope: (cb) => {
      docListeners.add(cb);
      return () => docListeners.delete(cb);
    }
  });

  const handleDataMessage = async (raw) => {
    let msg;
    try {
      msg = JSON.parse(String(raw || ''), (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v));
    } catch (_) { return; }
    if (!msg || typeof msg !== 'object') return;

    if (msg.kind === 'welcome-p2p') {
      clearTimer();
      clearReconnectTimer();
      reconnectAttempts = 0;
      hasConnectedOnce = true;
      status = 'connected';
      transport = await detectPeerTransportKind(pc);
      if (registerGlobalAdapter && typeof window !== 'undefined') {
        window.__alloActiveLiveShareAdapter = sessionAdapter;
      }
      notify();
      return;
    }

    if (msg.kind === 'pin-rejected') {
      clearTimer();
      clearReconnectTimer();
      status = 'pin_rejected';
      notify();
      return;
    }

    if (msg.kind === 'session-ended' || msg.kind === 'kicked') {
      clearTimer();
      clearReconnectTimer();
      if (status === 'pin_rejected') return;
      status = msg.reason === 'wrong_pin' ? 'pin_rejected' : 'ended';
      activePulse = null;
      notify();
      return;
    }

    if (msg.kind === 'pulse-open' && msg.id && Array.isArray(msg.options)) {
      activePulse = {
        id: String(msg.id),
        question: String(msg.question || 'Quick check-in'),
        options: msg.options.map(o => String(o || '')).filter(Boolean)
      };
      myPulseChoice = '';
      notify();
      return;
    }

    if (msg.kind === 'pulse-close') {
      if (!msg.id || (activePulse && activePulse.id === msg.id)) {
        activePulse = null;
        myPulseChoice = '';
        notify();
      }
      return;
    }

    if (msg.kind === 'doc' && typeof msg.path === 'string') {
      docListeners.forEach(fn => {
        try { fn(msg); } catch (_) {}
      });
      return;
    }

    if (msg.kind === 'res' && msg.rid && typeof msg.part === 'number' && typeof msg.of === 'number') {
      let bucket = reassembly.get(msg.rid);
      if (!bucket) {
        bucket = { of: msg.of, chunks: new Array(msg.of), count: 0 };
        reassembly.set(msg.rid, bucket);
      }
      if (!bucket.chunks[msg.part - 1]) bucket.count += 1;
      bucket.chunks[msg.part - 1] = String(msg.data || '');
      if (bucket.count === bucket.of) {
        reassembly.delete(msg.rid);
        try {
          const item = await decodePack(bucket.chunks.join(''));
          onResource(item, { open: msg.open !== false, quiet: msg.quiet === true });
        } catch (_) {}
      }
    }
  };

  const cleanupTransport = () => {
    clearTimer();
    try { dc && dc.close(); } catch (_) {}
    try { pc && pc.close(); } catch (_) {}
    try { ws && ws.close(); } catch (_) {}
    dc = null;
    pc = null;
    ws = null;
  };

  const scheduleReconnect = () => {
    if (manuallyEnded || status === 'pin_rejected' || status === 'ended') return;
    if (!hasConnectedOnce) return;
    if (reconnectAttempts >= maxReconnectAttempts) {
      status = 'teacher_offline';
      notify();
      return;
    }
    if (reconnectTimer) return;
    status = 'reconnecting';
    notify();
    const delay = Math.min(12000, Math.round(reconnectBaseMs * (2 ** Math.min(reconnectAttempts, 3)) + Math.random() * 400));
    reconnectAttempts += 1;
    reconnectTimer = setTimeout(() => {
      reconnectTimer = null;
      if (!manuallyEnded && status !== 'ended' && status !== 'pin_rejected') {
        openAttempt();
      }
    }, delay);
  };

  const openAttempt = () => {
    cleanupTransport();
    const cleanMm = sanitizeLiveShareMatchmakerUrl(matchmakerUrl);
    if (!cleanMm || !WebSocketImpl || !RTCPeerConnectionImpl) {
      status = hasConnectedOnce ? 'teacher_offline' : 'blocked';
      notify();
      return;
    }
    status = hasConnectedOnce ? 'reconnecting' : 'connecting';
    notify();

    clearTimer();
    connectTimer = setTimeout(() => {
      if (status === 'connecting') {
        status = 'blocked';
        notify();
      } else if (status === 'reconnecting') {
        scheduleReconnect();
      }
    }, connectTimeoutMs);

    const localPc = new RTCPeerConnectionImpl(rtcConfig);
    pc = localPc;
    localPc.onicecandidate = (ev) => {
      if (localPc !== pc) return;
      if (ev && ev.candidate) {
        sendSignal({
          type: 'candidate',
          to: 'teacher',
          candidate: ev.candidate.candidate || '',
          sdpMid: ev.candidate.sdpMid ?? undefined,
          sdpMLineIndex: typeof ev.candidate.sdpMLineIndex === 'number' ? ev.candidate.sdpMLineIndex : undefined
        });
      }
    };
    localPc.oniceconnectionstatechange = async () => {
      if (localPc !== pc) return;
      const st = localPc.iceConnectionState;
      if (st === 'failed') {
        clearTimer();
        if (status !== 'pin_rejected' && status !== 'ended') {
          if (hasConnectedOnce) scheduleReconnect();
          else {
            status = 'blocked';
            notify();
          }
        }
      } else if (st === 'disconnected' && status === 'connected') {
        scheduleReconnect();
      } else if ((st === 'connected' || st === 'completed') && (status === 'teacher_offline' || status === 'reconnecting')) {
        clearReconnectTimer();
        reconnectAttempts = 0;
        status = 'connected';
        transport = await detectPeerTransportKind(localPc);
        notify();
      }
    };
    localPc.ondatachannel = (ev) => {
      if (localPc !== pc) return;
      dc = ev.channel;
      dc.onopen = () => {
        if (localPc !== pc) return;
        // Privacy rule: codename and PIN are sent ONLY after the encrypted direct link opens!
        sendData({ kind: 'hello', codename, pin });
      };
      dc.onmessage = (m) => { if (localPc === pc) handleDataMessage(m.data); };
      dc.onclose = () => {
        if (localPc === pc && status === 'connected' && !manuallyEnded) {
          scheduleReconnect();
        }
      };
    };

    const wsUrl = `${cleanMm}?room=${encodeURIComponent(code)}&role=student&secret=${encodeURIComponent(secret)}`;
    const localWs = new WebSocketImpl(wsUrl);
    ws = localWs;
    localWs.onmessage = async (ev) => {
      if (localWs !== ws) return;
      let msg;
      try { msg = JSON.parse(String(ev.data || '')); } catch (_) { return; }
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'offer' && msg.sdp) {
        try {
          await localPc.setRemoteDescription({ type: 'offer', sdp: msg.sdp });
          const answer = await localPc.createAnswer();
          await localPc.setLocalDescription(answer);
          sendSignal({ type: 'answer', to: 'teacher', sdp: answer.sdp });
        } catch (_) {
          clearTimer();
          if (hasConnectedOnce) scheduleReconnect();
          else { status = 'blocked'; notify(); }
        }
      } else if (msg.type === 'candidate' && typeof msg.candidate === 'string') {
        try {
          await localPc.addIceCandidate({
            candidate: msg.candidate,
            sdpMid: msg.sdpMid,
            sdpMLineIndex: msg.sdpMLineIndex
          });
        } catch (_) {}
      } else if (msg.type === 'bye') {
        clearTimer();
        clearReconnectTimer();
        if (status === 'pin_rejected') return;
        status = msg.reason === 'wrong_pin' ? 'pin_rejected' : 'ended';
        notify();
      }
    };
    localWs.onerror = () => {
      if (localWs !== ws) return;
      if (status === 'connecting') {
        clearTimer();
        status = 'blocked';
        notify();
      } else if (status === 'reconnecting') {
        scheduleReconnect();
      }
    };
  };

  const connect = () => {
    manuallyEnded = false;
    reconnectAttempts = 0;
    clearReconnectTimer();
    openAttempt();
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function' && !onlineListener) {
      onlineListener = () => {
        if (!manuallyEnded && hasConnectedOnce && (status === 'reconnecting' || status === 'teacher_offline')) {
          clearReconnectTimer();
          reconnectAttempts = 0;
          openAttempt();
        }
      };
      window.addEventListener('online', onlineListener);
    }
  };

  const reconnectNow = () => {
    if (manuallyEnded) return;
    clearReconnectTimer();
    reconnectAttempts = 0;
    openAttempt();
  };

  const setHandRaised = (raised) => {
    handRaised = !!raised;
    sendData({ kind: 'hand', raised: handRaised });
    notify();
  };

  const sendAnswer = (resourceId, payload) => sendData({ kind: 'answer', resourceId, payload });

  const sendPulseReply = (choice) => {
    if (!activePulse) return false;
    const clean = String(choice || '').trim();
    if (!activePulse.options.includes(clean)) return false;
    myPulseChoice = clean;
    const ok = sendData({ kind: 'pulse-reply', pulseId: activePulse.id, choice: clean });
    notify();
    return ok;
  };

  const disconnect = () => {
    manuallyEnded = true;
    clearTimer();
    clearReconnectTimer();
    if (onlineListener && typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
      window.removeEventListener('online', onlineListener);
      onlineListener = null;
    }
    status = 'ended';
    activePulse = null;
    try { sendSignal({ type: 'bye', reason: 'student_left' }); } catch (_) {}
    cleanupTransport();
    sessionAdapter.destroy();
    if (registerGlobalAdapter && typeof window !== 'undefined' && window.__alloActiveLiveShareAdapter === sessionAdapter) {
      window.__alloActiveLiveShareAdapter = null;
    }
    notify();
  };

  return {
    connect,
    reconnectNow,
    setHandRaised,
    sendAnswer,
    sendPulseReply,
    disconnect,
    getSnapshot: snapshot,
    sessionAdapter
  };
}

const LIVE_SHARE_THEME_CSS = `
.theme-dark .allo-live-share-dialog { background: #0f172a !important; color: #f1f5f9 !important; border: 1px solid #334155 !important; }
.theme-dark .allo-live-share-dialog h2, .theme-dark .allo-live-share-dialog h3, .theme-dark .allo-live-share-dialog strong { color: #f8fafc !important; }
.theme-dark .allo-live-share-dialog p, .theme-dark .allo-live-share-dialog label, .theme-dark .allo-live-share-dialog summary { color: #cbd5e1 !important; }
.theme-dark .allo-live-share-card { background: #1e293b !important; border-color: #334155 !important; color: #e2e8f0 !important; }
.theme-dark .allo-live-share-input { background: #0b1220 !important; border-color: #475569 !important; color: #f8fafc !important; }
.theme-dark .allo-live-share-soft-btn { background: #1e293b !important; border-color: #475569 !important; color: #f1f5f9 !important; }
.theme-dark .allo-live-share-soft-btn:hover { background: #334155 !important; }
.theme-contrast .allo-live-share-dialog { background: #000 !important; color: #fff !important; border: 2px solid #facc15 !important; }
.theme-contrast .allo-live-share-dialog h2, .theme-contrast .allo-live-share-dialog h3, .theme-contrast .allo-live-share-dialog strong { color: #fef08a !important; }
.theme-contrast .allo-live-share-dialog p, .theme-contrast .allo-live-share-dialog label, .theme-contrast .allo-live-share-dialog summary { color: #fff !important; }
.theme-contrast .allo-live-share-card { background: #09090b !important; border: 2px solid #fff !important; color: #fff !important; }
.theme-contrast .allo-live-share-input { background: #000 !important; border: 2px solid #facc15 !important; color: #fff !important; }
.theme-contrast .allo-live-share-soft-btn { background: #000 !important; border: 2px solid #facc15 !important; color: #fef08a !important; }
`;

function _lsSvgToDataUrl(svgText) {
  const s = String(svgText || '').trim();
  if (!s || !s.startsWith('<svg')) return '';
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
}

// ── Teacher Live Share Panel UI ─────────────────────────────────────────────
function LiveSharePanel(props) {
  const {
    onClose = () => {},
    activeResource = null,
    history = [],
    onExportLessonFile = null,
    onOpenMailbox = null,
    addToast = () => {},
    createHub = createLiveShareTeacherHub,
    selfTestRunner = runLiveShareSelfTest,
    t = () => ''
  } = props || {};

  const tx = (key, fallback) => {
    try {
      const val = typeof t === 'function' ? t(key) : '';
      return val && val !== key ? val : fallback;
    } catch (_) {
      return fallback;
    }
  };

  const [matchmakerInput, setMatchmakerInput] = React.useState(() => getStoredLiveShareMatchmakerUrl());
  const [turnInput, setTurnInput] = React.useState(() => {
    try { return localStorage.getItem(LIVE_SHARE_TURN_STORAGE_KEY) || ''; } catch (_) { return ''; }
  });
  const [requirePin, setRequirePin] = React.useState(false);
  const [pinCode, setPinCode] = React.useState(() => generateLiveSharePin());
  const [allowFirstNames, setAllowFirstNames] = React.useState(false);
  const [hubState, setHubState] = React.useState(null);
  const [pushStatus, setPushStatus] = React.useState('');
  const [copied, setCopied] = React.useState(false);
  const [minimized, setMinimized] = React.useState(false);
  const [projectorOpen, setProjectorOpen] = React.useState(false);
  const [qrDataUrl, setQrDataUrl] = React.useState('');
  const [selectedResourceId, setSelectedResourceId] = React.useState('');
  const [pulseQuestionInput, setPulseQuestionInput] = React.useState('');
  const [savedRoom, setSavedRoom] = React.useState(() => getSavedLiveShareRoomState());
  const [selfTestState, setSelfTestState] = React.useState({ running: false, result: null });
  const hubRef = React.useRef(null);

  const safeHistory = React.useMemo(
    () => (Array.isArray(history) ? history.filter(item => item && item.id) : []),
    [history]
  );

  const targetResource = React.useMemo(() => {
    if (selectedResourceId) {
      const found = safeHistory.find(item => item.id === selectedResourceId);
      if (found) return found;
    }
    if (activeResource && activeResource.id) return activeResource;
    return safeHistory.length ? safeHistory[safeHistory.length - 1] : null;
  }, [selectedResourceId, safeHistory, activeResource]);

  const isLive = Boolean(hubState && (hubState.status === 'live' || hubState.status === 'connecting'));
  const joinUrl = hubState && hubRef.current ? hubRef.current.buildJoinUrl() : '';

  React.useEffect(() => {
    let cancelled = false;
    if (!joinUrl) {
      setQrDataUrl('');
      return () => { cancelled = true; };
    }
    (async () => {
      try {
        if (typeof window !== 'undefined' && typeof window.__alloMakeQrSvg === 'function') {
          const svg = await window.__alloMakeQrSvg(joinUrl, 'Student join QR code');
          if (!cancelled) setQrDataUrl(_lsSvgToDataUrl(svg));
          return;
        }
        if (typeof window !== 'undefined' && typeof window.qrcode === 'function') {
          const qr = window.qrcode(0, 'M');
          qr.addData(joinUrl);
          qr.make();
          const svg = qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true, title: 'Student join QR code' });
          if (!cancelled) setQrDataUrl(_lsSvgToDataUrl(svg));
        }
      } catch (_) {
        if (!cancelled) setQrDataUrl('');
      }
    })();
    return () => { cancelled = true; };
  }, [joinUrl]);

  React.useEffect(() => {
    if (!projectorOpen) return undefined;
    const onKey = (ev) => {
      if (ev.key === 'Escape') setProjectorOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [projectorOpen]);

  React.useEffect(() => () => {
    if (hubRef.current) {
      hubRef.current.endSession();
      hubRef.current = null;
    }
  }, []);

  const handleRunSelfTest = async () => {
    setSelfTestState({ running: true, result: null });
    try {
      const res = await selfTestRunner({ customTurnJson: turnInput });
      setSelfTestState({ running: false, result: res });
    } catch (err) {
      setSelfTestState({
        running: false,
        result: {
          webrtcAvailable: false,
          dataChannelOk: false,
          hostCandidate: false,
          srflxCandidate: false,
          relayCandidate: false,
          verdict: 'blocked',
          summary: String(err && err.message ? err.message : 'Self-test failed.')
        }
      });
    }
  };

  const handleStartLiveShare = async () => {
    const cleanMm = saveLiveShareMatchmakerUrl(matchmakerInput);
    try {
      if (turnInput.trim()) localStorage.setItem(LIVE_SHARE_TURN_STORAGE_KEY, turnInput.trim());
      else localStorage.removeItem(LIVE_SHARE_TURN_STORAGE_KEY);
    } catch (_) {}

    if (!cleanMm) {
      addToast(tx('live_share.need_worker', 'Enter a Live Share Matchmaker WebSocket URL (wss://...) first — or self-host services/live-share-matchmaker.'), 'warning');
      return;
    }
    const hub = createHub({
      pin: requirePin ? pinCode : '',
      allowFirstNames,
      matchmakerUrl: cleanMm,
      rtcConfig: getLiveShareRtcConfig(turnInput),
      onStateChange: (snap) => setHubState(snap),
      onResponse: (entry) => addToast(`${entry.codename} submitted a response`, 'info')
    });
    hubRef.current = hub;
    setSavedRoom(null);
    setMinimized(false);
    setHubState(hub.getSnapshot());
    await hub.start();
  };

  const handleResumeSavedRoom = async () => {
    if (!savedRoom) return;
    const hub = createHub({
      code: savedRoom.code,
      secret: savedRoom.secret,
      initialHostToken: savedRoom.hostToken || '',
      pin: savedRoom.pin || '',
      allowFirstNames: !!savedRoom.allowFirstNames,
      matchmakerUrl: savedRoom.matchmakerUrl,
      rtcConfig: getLiveShareRtcConfig(turnInput),
      onStateChange: (snap) => setHubState(snap),
      onResponse: (entry) => addToast(`${entry.codename} submitted a response`, 'info')
    });
    hubRef.current = hub;
    setSavedRoom(null);
    setMinimized(false);
    setHubState(hub.getSnapshot());
    await hub.start();
  };

  const handleLaunchPulse = (preset) => {
    if (!hubRef.current || typeof hubRef.current.sendPulsePrompt !== 'function') return;
    const customQ = pulseQuestionInput.trim();
    if (preset === 'abcd') {
      hubRef.current.sendPulsePrompt({
        question: customQ || 'Quick multiple-choice check',
        options: ['A', 'B', 'C', 'D']
      });
    } else {
      hubRef.current.sendPulsePrompt({
        question: customQ || 'How are you feeling about this?',
        options: ['✅ Got it', '⏳ Need a moment', '❓ Question']
      });
    }
    setPulseQuestionInput('');
  };

  const handlePushTarget = async () => {
    if (!hubRef.current || !targetResource) return;
    setPushStatus('Sending directly to students…');
    const res = await hubRef.current.pushResource(targetResource, { open: true });
    setPushStatus(`Sent "${targetResource.title || 'lesson'}" directly to ${res.delivered} of ${res.total} device(s).`);
  };

  const handlePushAll = async () => {
    if (!hubRef.current || safeHistory.length === 0) return;
    setPushStatus(`Sending ${safeHistory.length} lesson item(s) directly to students…`);
    const openId = targetResource?.id || safeHistory[safeHistory.length - 1]?.id;
    const res = await hubRef.current.pushAllResources(safeHistory, { openId });
    setPushStatus(`Sent ${res.itemsSent} lesson item(s) directly to ${res.total} connected device(s).`);
  };

  const handleClearData = () => {
    if (!hubRef.current) return;
    hubRef.current.clearClassData();
    addToast(tx('live_share.cleared', 'Class responses cleared from this browser.'), 'success');
  };

  const _downloadBlob = (content, mime, filename) => {
    try {
      const blob = new Blob([content], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (_) {}
  };

  const handleExportResponsesJson = () => {
    if (!hubRef.current) return;
    const rows = hubRef.current.getResponses();
    _downloadBlob(
      JSON.stringify({ exportedAt: new Date().toISOString(), room: hubState?.code, responses: rows }, null, 2),
      'application/json',
      `alloflow-live-share-${hubState?.code || 'class'}.json`
    );
  };

  const handleExportResponsesCsv = () => {
    if (!hubRef.current) return;
    const rows = hubRef.current.getResponses();
    _downloadBlob(
      formatLiveShareResponsesCsv(rows),
      'text/csv;charset=utf-8',
      `alloflow-live-share-${hubState?.code || 'class'}.csv`
    );
  };

  const handleEnd = () => {
    setProjectorOpen(false);
    setMinimized(false);
    if (hubRef.current) {
      hubRef.current.endSession();
      hubRef.current = null;
    }
    setHubState(null);
    setPushStatus('');
  };

  const handleDismissPanel = () => {
    if (isLive) {
      setProjectorOpen(false);
      setMinimized(true);
    } else {
      onClose();
    }
  };

  const copyJoinUrl = async () => {
    if (!joinUrl) return;
    try {
      await navigator.clipboard.writeText(joinUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (_) {}
  };

  const transportBadge = (peer) => {
    if (peer.state === 'failed' || peer.transport === 'not_connected') {
      return { label: 'Not connected', cls: 'bg-rose-100 text-rose-900 border-rose-300' };
    }
    if (peer.transport === 'relayed') {
      return { label: 'Relayed', cls: 'bg-amber-100 text-amber-950 border-amber-300' };
    }
    if (peer.state === 'open') {
      return { label: 'Direct', cls: 'bg-emerald-100 text-emerald-950 border-emerald-300' };
    }
    return { label: 'Connecting…', cls: 'bg-slate-100 text-slate-700 border-slate-300' };
  };

  const verifiedCount = (hubState?.peers || []).filter(p => p.verified).length;
  const raisedCount = (hubState?.peers || []).filter(p => p.handRaised).length;

  // Compact floating dock when teacher minimizes while live (keeps WebRTC hub alive across Lesson Map & viewers!)
  if (isLive && minimized) {
    return (
      <>
        <style>{LIVE_SHARE_THEME_CSS}</style>
        <div
          data-live-share-dock
          role="region"
          aria-label="Live Class Share active controls"
          className="allo-live-share-dialog fixed bottom-20 right-4 z-[265] flex flex-wrap items-center gap-2 rounded-2xl border-2 border-emerald-500 bg-white px-3.5 py-2.5 shadow-2xl no-print"
        >
          <span className="inline-flex items-center gap-1.5 text-xs font-black text-emerald-800">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
            <span>Room {hubState.code}</span>
          </span>
          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-black text-emerald-950">
            {verifiedCount} joined
          </span>
          {raisedCount > 0 && (
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-black text-amber-950">
              ✋ {raisedCount}
            </span>
          )}
          <button
            type="button"
            data-live-share-dock-push
            disabled={!targetResource || verifiedCount === 0}
            onClick={handlePushTarget}
            className="min-h-9 rounded-xl bg-emerald-700 px-3 py-1 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-50"
          >
            Push page
          </button>
          <button
            type="button"
            data-live-share-dock-expand
            onClick={() => setMinimized(false)}
            className="allo-live-share-soft-btn min-h-9 rounded-xl border border-slate-300 bg-white px-3 py-1 text-xs font-bold text-slate-800 hover:bg-slate-100"
          >
            Open panel
          </button>
        </div>
      </>
    );
  }

  // Whiteboard full-screen QR projector overlay
  if (isLive && projectorOpen) {
    return (
      <>
        <style>{LIVE_SHARE_THEME_CSS}</style>
        <div
          data-live-share-projector
          role="dialog"
          aria-modal="true"
          aria-label="Live Class Share Whiteboard QR"
          className="fixed inset-0 z-[10060] flex flex-col items-center justify-center bg-slate-950/95 p-6 text-white no-print"
        >
          <button
            type="button"
            data-live-share-projector-close
            onClick={() => setProjectorOpen(false)}
            className="absolute right-5 top-5 min-h-11 rounded-xl border border-white/30 bg-white/10 px-4 py-2 text-sm font-bold text-white hover:bg-white/20"
          >
            Close projector view (Esc)
          </button>
          <div className="max-w-lg w-full rounded-3xl bg-white p-8 text-center text-slate-900 shadow-2xl space-y-5">
            <div className="text-xs font-black uppercase tracking-widest text-indigo-700">
              Scan to join AlloFlow Live Class Share
            </div>
            <div className="mx-auto flex h-72 w-72 items-center justify-center rounded-2xl border-2 border-slate-200 bg-white p-3">
              {qrDataUrl ? (
                <img src={qrDataUrl} alt="Large student join QR code" className="h-full w-full object-contain" />
              ) : (
                <span className="text-xs font-semibold text-slate-500">Generating QR…</span>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <div className="rounded-2xl bg-indigo-700 px-5 py-2 font-mono text-3xl font-black tracking-[0.25em] text-white">
                {hubState.code}
              </div>
              {hubState.pin && (
                <div className="rounded-2xl border-2 border-amber-400 bg-amber-50 px-4 py-2 font-mono text-2xl font-black text-amber-950">
                  PIN {hubState.pin}
                </div>
              )}
            </div>
            <p className="text-sm font-bold text-slate-600">
              {verifiedCount} student device(s) connected directly · Zero student data stored by AlloFlow
            </p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{LIVE_SHARE_THEME_CSS}</style>
      <div role="dialog" aria-modal="true" aria-labelledby="live-share-title" data-live-share-panel className="fixed inset-0 z-[10050] flex items-center justify-center bg-black/70 p-4 no-print">
        <div className="allo-docsuite allo-live-share-dialog relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl space-y-4">
          <div className="absolute right-3 top-3 flex items-center gap-1">
            {isLive && (
              <button
                type="button"
                data-live-share-minimize
                onClick={() => setMinimized(true)}
                className="allo-live-share-soft-btn min-h-10 rounded-xl border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-100"
              >
                Minimize &amp; keep live
              </button>
            )}
            <button
              type="button"
              data-live-share-close
              onClick={handleDismissPanel}
              aria-label={isLive ? 'Minimize Live Share panel' : tx('common.close', 'Close')}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            >
              ✕
            </button>
          </div>

          <div className="pr-14">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wider text-emerald-900">
              Zero-Storage Direct P2P
            </div>
            <h2 id="live-share-title" className="mt-1 text-xl font-black text-slate-900">
              {tx('live_share.title', 'Live Class Share')}
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              {tx('live_share.subtitle', 'Send lessons straight from your browser to student devices and get answers back over an encrypted direct link. AlloFlow stores no student data.')}
            </p>
          </div>

          {!hubState || hubState.status === 'idle' || hubState.status === 'ended' ? (
            <div className="space-y-3">
              {savedRoom && (
                <div data-live-share-resume-banner className="allo-live-share-card flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs text-emerald-950">
                  <div>
                    <strong>Previous room {savedRoom.code} still open?</strong>
                    <div className="text-[11px] opacity-85">Reclaim it so existing QR codes and students reconnect cleanly.</div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      data-live-share-resume-room
                      onClick={handleResumeSavedRoom}
                      className="min-h-9 rounded-lg bg-emerald-700 px-3 py-1 font-bold text-white hover:bg-emerald-800"
                    >
                      Resume {savedRoom.code}
                    </button>
                    <button
                      type="button"
                      onClick={() => { _lsSaveActiveRoomState(null); setSavedRoom(null); }}
                      className="allo-live-share-soft-btn min-h-9 rounded-lg border border-emerald-300 bg-white px-2 py-1 font-bold text-emerald-900"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              )}
              <label className="block text-xs font-bold text-slate-700">
                {tx('live_share.matchmaker_label', 'Handshake Matchmaker URL (Cloudflare Worker wss://...)')}
                <input
                  type="url"
                  data-live-share-matchmaker-input
                  value={matchmakerInput}
                  onChange={(e) => setMatchmakerInput(e.target.value)}
                  placeholder="wss://alloflow-live-share-matchmaker.<your-subdomain>.workers.dev/ws"
                  className="allo-live-share-input mt-1 w-full min-h-11 rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </label>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <label className="allo-live-share-card flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800">
                  <input type="checkbox" checked={requirePin} onChange={(e) => setRequirePin(e.target.checked)} />
                  <span>Require 4-digit join PIN ({pinCode})</span>
                </label>
                <label className="allo-live-share-card flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800">
                  <input type="checkbox" checked={allowFirstNames} onChange={(e) => setAllowFirstNames(e.target.checked)} />
                  <span>Allow first names (default: codenames only)</span>
                </label>
              </div>

              {/* 1-Click Browser / Gemini Canvas WebRTC Readiness Check */}
              <div className="allo-live-share-card rounded-xl border border-indigo-200 bg-indigo-50/50 p-3 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs">
                    <strong className="text-slate-900">Browser &amp; network readiness check</strong>
                    <p className="text-[11px] text-slate-600">
                      Tests WebRTC DataChannel &amp; Cloudflare STUN locally — works inside Gemini Canvas with zero server needed.
                    </p>
                  </div>
                  <button
                    type="button"
                    data-live-share-selftest
                    disabled={selfTestState.running}
                    onClick={handleRunSelfTest}
                    className="allo-live-share-soft-btn min-h-10 rounded-xl border border-indigo-300 bg-white px-3 py-1.5 text-xs font-bold text-indigo-900 hover:bg-indigo-100 disabled:opacity-50"
                  >
                    {selfTestState.running ? 'Testing…' : 'Test WebRTC here'}
                  </button>
                </div>
                {selfTestState.result && (
                  <div data-live-share-selftest-result role="status" className="space-y-1.5 pt-1 border-t border-indigo-200/70 text-xs">
                    <div className="flex flex-wrap gap-1.5">
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-black ${selfTestState.result.dataChannelOk ? 'bg-emerald-100 text-emerald-950' : 'bg-rose-100 text-rose-900'}`}>
                        {selfTestState.result.dataChannelOk ? `✓ DataChannel (${selfTestState.result.rttMs} ms)` : '✕ DataChannel blocked'}
                      </span>
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-black ${selfTestState.result.hostCandidate ? 'bg-emerald-100 text-emerald-950' : 'bg-slate-200 text-slate-800'}`}>
                        {selfTestState.result.hostCandidate ? '✓ Local Wi-Fi (host)' : '• Local Wi-Fi unseen'}
                      </span>
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-black ${selfTestState.result.srflxCandidate ? 'bg-emerald-100 text-emerald-950' : 'bg-amber-100 text-amber-950'}`}>
                        {selfTestState.result.srflxCandidate ? '✓ Cloudflare STUN' : '⚠ STUN blocked'}
                      </span>
                    </div>
                    <p className="font-semibold text-slate-800 leading-relaxed">{selfTestState.result.summary}</p>
                  </div>
                )}
              </div>

              <details className="allo-live-share-card rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700">
                <summary className="cursor-pointer font-bold text-slate-900">
                  District relay (TURN) &amp; privacy details (optional — empty by default)
                </summary>
                <div className="mt-2 space-y-2">
                  <p className="leading-relaxed">
                    AlloFlow runs <strong>no relay server</strong>. Direct Wi-Fi links use WebRTC DTLS encryption with Cloudflare STUN only. If your district runs its own TURN relay for isolated Wi-Fi, paste its JSON ICE server config below:
                  </p>
                  <textarea
                    rows={2}
                    data-live-share-turn-input
                    value={turnInput}
                    onChange={(e) => setTurnInput(e.target.value)}
                    placeholder='{"urls":"turns:turn.school.org:443","username":"...","credential":"..."}'
                    className="allo-live-share-input w-full rounded-lg border border-slate-300 bg-white p-2 font-mono text-[11px] text-slate-900"
                  />
                </div>
              </details>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  data-live-share-start
                  onClick={handleStartLiveShare}
                  className="min-h-11 flex-1 rounded-xl bg-indigo-700 px-4 py-2 text-sm font-black text-white hover:bg-indigo-800"
                >
                  Start Live Class Share
                </button>
                {typeof onOpenMailbox === 'function' && (
                  <button
                    type="button"
                    onClick={() => { onClose(); onOpenMailbox(); }}
                    className="allo-live-share-soft-btn min-h-11 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    Use Class Mailbox instead
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {hubState.reconnecting && (
                <div data-live-share-reconnecting role="status" className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-950">
                  Wi-Fi hiccup — reconnecting to matchmaker for new students. Existing direct student links stay open.
                </div>
              )}
              {hubState.lastError && (
                <div role="alert" className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-900">
                  {hubState.lastError}
                </div>
              )}

              <div className="allo-live-share-card flex flex-wrap items-center gap-4 rounded-2xl border border-indigo-200 bg-indigo-50/60 p-4">
                <div className="flex h-44 w-44 shrink-0 items-center justify-center rounded-xl border border-white bg-white p-2 shadow-sm">
                  {qrDataUrl ? (
                    <img data-live-share-qr-img src={qrDataUrl} alt="Student join QR code" className="h-full w-full object-contain" />
                  ) : (
                    <span className="px-2 text-center text-[11px] font-semibold text-slate-500">
                      QR ready when link loads
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-800">Room Code</span>
                    <span data-live-share-code className="rounded-lg bg-indigo-700 px-2.5 py-0.5 font-mono text-lg font-black tracking-widest text-white">
                      {hubState.code}
                    </span>
                    {hubState.pin && (
                      <span className="rounded-lg bg-amber-100 px-2 py-0.5 font-mono text-xs font-black text-amber-950">
                        PIN: {hubState.pin}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-700">
                    Minimize this panel anytime to keep teaching while the direct class stays live. Zero teacher credentials or Firebase keys are included in this QR.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      data-live-share-copy-url
                      onClick={copyJoinUrl}
                      className="allo-live-share-soft-btn min-h-10 rounded-xl border border-indigo-300 bg-white px-3 py-1.5 text-xs font-bold text-indigo-900 hover:bg-indigo-100"
                    >
                      {copied ? '✓ Link copied' : 'Copy student link'}
                    </button>
                    <button
                      type="button"
                      data-live-share-project-qr
                      onClick={() => setProjectorOpen(true)}
                      className="allo-live-share-soft-btn min-h-10 rounded-xl border border-indigo-300 bg-white px-3 py-1.5 text-xs font-bold text-indigo-900 hover:bg-indigo-100"
                    >
                      Project QR
                    </button>
                    {typeof onExportLessonFile === 'function' && (
                      <button
                        type="button"
                        data-live-share-file-fallback
                        onClick={onExportLessonFile}
                        className="allo-live-share-soft-btn min-h-10 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                      >
                        Lesson file fallback
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="allo-live-share-card space-y-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0 flex-1 text-xs text-slate-700">
                    {safeHistory.length > 1 ? (
                      <label className="block font-bold">
                        Lesson to push:
                        <select
                          data-live-share-resource-select
                          value={targetResource?.id || ''}
                          onChange={(e) => setSelectedResourceId(e.target.value)}
                          className="allo-live-share-input mt-1 w-full min-h-9 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-900"
                        >
                          {safeHistory.map((item) => (
                            <option key={item.id} value={item.id}>
                              {item.title || item.type || 'Untitled lesson'}
                            </option>
                          ))}
                        </select>
                      </label>
                    ) : (
                      <div>
                        <strong>Active resource:</strong> {targetResource?.title || 'Open or generate a resource to push'}
                      </div>
                    )}
                    {pushStatus && <div className="mt-1 font-bold text-emerald-800">{pushStatus}</div>}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      data-live-share-push
                      disabled={!targetResource || verifiedCount === 0}
                      onClick={handlePushTarget}
                      className="min-h-10 rounded-xl bg-emerald-700 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-50"
                    >
                      Push page directly
                    </button>
                    {safeHistory.length > 1 && (
                      <button
                        type="button"
                        data-live-share-push-all
                        disabled={verifiedCount === 0}
                        onClick={handlePushAll}
                        className="allo-live-share-soft-btn min-h-10 rounded-xl border border-emerald-300 bg-white px-3 py-1.5 text-xs font-bold text-emerald-900 hover:bg-emerald-50 disabled:opacity-50"
                      >
                        Push all ({safeHistory.length})
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Quick 1-Tap Classroom Pulse Check-In */}
              <div data-live-share-pulse-box className="allo-live-share-card space-y-2.5 rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-black uppercase tracking-wider text-indigo-900">
                    Quick Pulse Check-In
                  </div>
                  {hubState.activePulse && (
                    <button
                      type="button"
                      data-live-share-pulse-close
                      onClick={() => hubRef.current && hubRef.current.clearPulsePrompt && hubRef.current.clearPulsePrompt()}
                      className="allo-live-share-soft-btn min-h-8 rounded-lg border border-indigo-300 bg-white px-2.5 py-1 text-[11px] font-bold text-indigo-900 hover:bg-indigo-100"
                    >
                      Close check-in
                    </button>
                  )}
                </div>
                {hubState.activePulse ? (
                  <div data-live-share-pulse-results className="space-y-2">
                    <div className="text-xs font-bold text-slate-900">
                      {hubState.activePulse.question}{' '}
                      <span className="font-semibold text-slate-500">
                        ({hubState.activePulse.totalReplies} {hubState.activePulse.totalReplies === 1 ? 'reply' : 'replies'})
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      {hubState.activePulse.options.map((opt) => {
                        const count = hubState.activePulse.counts[opt] || 0;
                        const pct = hubState.activePulse.totalReplies > 0
                          ? Math.round((count / hubState.activePulse.totalReplies) * 100)
                          : 0;
                        return (
                          <div key={opt} className="space-y-0.5 text-xs">
                            <div className="flex items-center justify-between font-semibold text-slate-800">
                              <span>{opt}</span>
                              <span>{count} ({pct}%)</span>
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-indigo-100">
                              <div className="h-full rounded-full bg-indigo-600 transition-all" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <input
                      type="text"
                      data-live-share-pulse-input
                      maxLength={140}
                      value={pulseQuestionInput}
                      onChange={(e) => setPulseQuestionInput(e.target.value)}
                      placeholder="Optional 1-line check-in question (or click a preset below)"
                      className="allo-live-share-input w-full min-h-9 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-900"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        data-live-share-pulse-status
                        disabled={verifiedCount === 0}
                        onClick={() => handleLaunchPulse('status')}
                        className="allo-live-share-soft-btn min-h-9 rounded-lg border border-indigo-300 bg-white px-2.5 py-1 text-xs font-bold text-indigo-900 hover:bg-indigo-100 disabled:opacity-50"
                      >
                        ✅ Got it / ⏳ Need a moment / ❓
                      </button>
                      <button
                        type="button"
                        data-live-share-pulse-abcd
                        disabled={verifiedCount === 0}
                        onClick={() => handleLaunchPulse('abcd')}
                        className="allo-live-share-soft-btn min-h-9 rounded-lg border border-indigo-300 bg-white px-2.5 py-1 text-xs font-bold text-indigo-900 hover:bg-indigo-100 disabled:opacity-50"
                      >
                        Quick A / B / C / D
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Connection & Roster Panel */}
              <div data-live-share-roster className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-700">
                    Connected Students ({hubState.peers.length})
                  </h3>
                  <span className="text-[11px] font-semibold text-slate-500">
                    Direct: {hubState.peers.filter(p => p.transport === 'direct').length} · Relayed: {hubState.peers.filter(p => p.transport === 'relayed').length}
                  </span>
                </div>
                {hubState.peers.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-slate-300 p-3 text-center text-xs text-slate-500">
                    Waiting for students to scan the QR code or open the link…
                  </p>
                ) : (
                  <ul className="space-y-1.5">
                    {hubState.peers.map((peer) => {
                      const badge = transportBadge(peer);
                      return (
                        <li key={peer.peerId} className="allo-live-share-card flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs">
                          <div className="flex items-center gap-2 font-bold text-slate-900">
                            {peer.handRaised && <span aria-label="Hand raised">✋</span>}
                            <span>{peer.codename}</span>
                            {peer.answerCount > 0 && (
                              <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-black text-indigo-900">
                                {peer.answerCount} ans
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`rounded-full border px-2 py-0.5 text-[10px] font-black ${badge.cls}`}>
                              {badge.label}
                            </span>
                            <button
                              type="button"
                              onClick={() => hubRef.current && hubRef.current.removePeer(peer.peerId)}
                              className="allo-live-share-soft-btn min-h-8 rounded-lg border border-slate-200 px-2 py-0.5 text-[11px] font-bold text-slate-600 hover:bg-rose-50 hover:text-rose-800"
                            >
                              Remove
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    data-live-share-export-csv
                    disabled={hubState.responses.length === 0}
                    onClick={handleExportResponsesCsv}
                    className="allo-live-share-soft-btn min-h-10 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  >
                    Export CSV ({hubState.responses.length})
                  </button>
                  <button
                    type="button"
                    data-live-share-export-responses
                    disabled={hubState.responses.length === 0}
                    onClick={handleExportResponsesJson}
                    className="allo-live-share-soft-btn min-h-10 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  >
                    Save JSON
                  </button>
                  <button
                    type="button"
                    data-live-share-clear-data
                    onClick={handleClearData}
                    className="min-h-10 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-950 hover:bg-amber-100"
                  >
                    Clear class data
                  </button>
                </div>
                <button
                  type="button"
                  data-live-share-end
                  onClick={handleEnd}
                  className="min-h-10 rounded-xl bg-rose-700 px-4 py-1.5 text-xs font-bold text-white hover:bg-rose-800"
                >
                  End class
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

// ── Student Live Share Join & Fallback UI ───────────────────────────────────
function LiveShareStudentJoin(props) {
  const {
    params,
    onResource = () => {},
    onOpenLessonFileFallback = null,
    onExit = () => {},
    createClient = createLiveShareStudentClient
  } = props || {};

  const codenameChoices = React.useMemo(() => listLiveShareCodenameChoices(12), []);
  const [selectedCodename, setSelectedCodename] = React.useState(codenameChoices[0] || 'Curious Fox');
  const [firstNameInput, setFirstNameInput] = React.useState('');
  const [pinInput, setPinInput] = React.useState('');
  const [clientState, setClientState] = React.useState(null);
  const [receivedItems, setReceivedItems] = React.useState([]);
  const [activeItemId, setActiveItemId] = React.useState('');
  const clientRef = React.useRef(null);

  React.useEffect(() => () => {
    if (clientRef.current) {
      clientRef.current.disconnect();
      clientRef.current = null;
    }
  }, []);

  const handleIncomingResource = (item, flags) => {
    if (item && item.id) {
      setReceivedItems((prev) => {
        const idx = prev.findIndex(x => x.id === item.id);
        const rec = { id: item.id, title: item.title || item.type || 'Lesson', type: item.type || '', item };
        if (idx >= 0) return prev.map((x, i) => (i === idx ? rec : x));
        return [...prev, rec];
      });
      if (flags?.open !== false) setActiveItemId(item.id);
    }
    onResource(item, flags);
  };

  const joinRoom = () => {
    if (clientRef.current) clientRef.current.disconnect();
    const cleanedFirst = params?.allowFirstNames ? firstNameInput.trim().slice(0, 24) : '';
    const client = createClient({
      code: params.code,
      secret: params.secret,
      codename: cleanedFirst || selectedCodename,
      pin: pinInput.trim(),
      matchmakerUrl: params.matchmakerUrl,
      onStateChange: (snap) => setClientState(snap),
      onResource: handleIncomingResource
    });
    clientRef.current = client;
    setClientState(client.getSnapshot());
    client.connect();
  };

  const showStickyStudentBar = Boolean(
    clientState && (
      clientState.status === 'connected' ||
      (clientState.hasConnectedOnce && (clientState.status === 'reconnecting' || clientState.status === 'teacher_offline'))
    )
  );

  if (showStickyStudentBar) {
    const isReconnecting = clientState.status === 'reconnecting' || clientState.status === 'teacher_offline';
    return (
      <>
        <style>{LIVE_SHARE_THEME_CSS}</style>
        <div data-live-share-student-bar className="sticky top-0 z-30 shadow-sm no-print">
          <div className={`flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2 text-xs ${isReconnecting ? 'border-amber-300 bg-amber-50 text-amber-950' : 'border-emerald-200 bg-emerald-50 text-emerald-950'}`}>
            <div className="flex flex-wrap items-center gap-2 font-bold">
              <span className={`inline-block h-2.5 w-2.5 rounded-full ${isReconnecting ? 'bg-amber-500 animate-pulse' : 'bg-emerald-600'}`} aria-hidden="true" />
              <span>Live Share · Room {clientState.code}</span>
              <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-black text-emerald-900 border border-emerald-200">
                {clientState.codename}
              </span>
              {isReconnecting ? (
                <span className="text-[11px] font-semibold">
                  {clientState.status === 'reconnecting'
                    ? 'Reconnecting to teacher… your open work stays safe'
                    : 'Teacher appears offline — your open work stays safe'}
                </span>
              ) : (
                <span className="text-[11px] opacity-80">
                  ({clientState.transport === 'relayed' ? 'Relayed' : 'Direct encrypted'})
                </span>
              )}
              {receivedItems.length > 1 && (
                <div data-live-share-student-pack-switcher className="flex flex-wrap items-center gap-1 pl-1">
                  {receivedItems.map((rec) => {
                    const isActive = rec.id === activeItemId;
                    return (
                      <button
                        key={rec.id}
                        type="button"
                        data-live-share-student-pack-chip={rec.id}
                        aria-current={isActive ? 'page' : undefined}
                        onClick={() => { setActiveItemId(rec.id); onResource(rec.item, { open: true, quiet: false }); }}
                        className={`min-h-8 max-w-[150px] truncate rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${isActive ? 'border-indigo-600 bg-indigo-700 text-white' : 'border-emerald-300 bg-white text-emerald-950 hover:bg-emerald-100'}`}
                      >
                        {rec.title}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              {isReconnecting && (
                <button
                  type="button"
                  data-live-share-reconnect-now
                  onClick={() => clientRef.current && clientRef.current.reconnectNow && clientRef.current.reconnectNow()}
                  className="min-h-9 rounded-lg border border-amber-500 bg-white px-3 py-1 font-bold text-amber-950 hover:bg-amber-100"
                >
                  Reconnect now
                </button>
              )}
              <button
                type="button"
                data-live-share-raise-hand
                aria-pressed={clientState.handRaised}
                disabled={isReconnecting}
                onClick={() => clientRef.current && clientRef.current.setHandRaised(!clientState.handRaised)}
                className={`min-h-9 rounded-lg border px-3 py-1 font-bold disabled:opacity-50 ${clientState.handRaised ? 'border-amber-500 bg-amber-400 text-amber-950' : 'border-emerald-300 bg-white text-emerald-900 hover:bg-emerald-100'}`}
              >
                {clientState.handRaised ? '✋ Hand raised' : '✋ Raise hand'}
              </button>
              <button
                type="button"
                onClick={() => { clientRef.current && clientRef.current.disconnect(); onExit(); }}
                className="min-h-9 rounded-lg border border-slate-300 bg-white px-3 py-1 font-bold text-slate-700 hover:bg-slate-100"
              >
                Leave
              </button>
            </div>
          </div>

          {clientState.activePulse && !isReconnecting && (
            <div
              data-live-share-student-pulse
              role="region"
              aria-label="Teacher quick check-in"
              className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-200 bg-indigo-50 px-4 py-2 text-xs text-indigo-950"
            >
              <strong className="font-black">Quick check-in: {clientState.activePulse.question}</strong>
              <div className="flex flex-wrap items-center gap-1.5">
                {clientState.activePulse.options.map((opt) => {
                  const chosen = clientState.myPulseChoice === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      data-live-share-pulse-choice={opt}
                      aria-pressed={chosen}
                      onClick={() => clientRef.current && clientRef.current.sendPulseReply && clientRef.current.sendPulseReply(opt)}
                      className={`min-h-9 rounded-xl border px-3 py-1 font-bold transition-colors ${chosen ? 'border-indigo-700 bg-indigo-700 text-white' : 'border-indigo-300 bg-white text-indigo-950 hover:bg-indigo-100'}`}
                    >
                      {chosen ? '✓ ' : ''}{opt}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </>
    );
  }

  return (
    <>
      <style>{LIVE_SHARE_THEME_CSS}</style>
      <div data-live-share-student-join className="fixed inset-0 z-[10050] flex items-center justify-center bg-slate-950/80 p-4 no-print">
        <div className="allo-live-share-dialog w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
          <div>
            <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wider text-indigo-900">
              Room {params?.code}
            </span>
            <h2 className="mt-1.5 text-xl font-black text-slate-900">Join Live Class Share</h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Pick a codename to connect directly to your teacher&apos;s device. No account needed.
            </p>
          </div>

          {clientState?.status === 'blocked' ? (
            <div data-live-share-blocked role="alert" className="space-y-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
              <strong className="block text-sm">This network blocked direct class connection</strong>
              <p className="leading-relaxed">
                Some school Wi-Fi networks keep devices separate. You can retry, or ask your teacher to share this lesson as a file instead.
              </p>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={joinRoom} className="min-h-10 rounded-xl bg-indigo-700 px-3.5 py-1.5 font-bold text-white hover:bg-indigo-800">
                  Try direct link again
                </button>
                {typeof onOpenLessonFileFallback === 'function' && (
                  <button type="button" data-live-share-get-file onClick={onOpenLessonFileFallback} className="min-h-10 rounded-xl border border-amber-400 bg-white px-3.5 py-1.5 font-bold text-amber-950 hover:bg-amber-100">
                    Get this as a file
                  </button>
                )}
              </div>
            </div>
          ) : clientState?.status === 'teacher_offline' ? (
            <div role="status" className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs font-semibold text-amber-950">
              Teacher appears offline — your open work stays safe on this device.
            </div>
          ) : clientState?.status === 'ended' ? (
            <div role="status" className="space-y-2 rounded-xl border border-slate-300 bg-slate-50 p-3 text-xs text-slate-800">
              <strong>Class session ended.</strong>
              <div>
                <button type="button" onClick={onExit} className="mt-1 min-h-9 rounded-lg bg-indigo-700 px-3 py-1 font-bold text-white">Return to AlloFlow</button>
              </div>
            </div>
          ) : (
            <>
              {clientState?.status === 'pin_rejected' && (
                <div role="alert" className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-900">
                  That PIN did not match. Ask your teacher for the 4-digit PIN.
                </div>
              )}
              <div className="space-y-1.5">
                <div className="text-xs font-bold text-slate-700">Choose your codename</div>
                <div className="grid grid-cols-2 gap-1.5" role="radiogroup" aria-label="Choose a codename">
                  {codenameChoices.map((name) => (
                    <button
                      key={name}
                      type="button"
                      role="radio"
                      aria-checked={selectedCodename === name}
                      onClick={() => setSelectedCodename(name)}
                      className={`allo-live-share-card min-h-10 rounded-xl border px-2.5 py-1.5 text-xs font-bold text-left ${selectedCodename === name ? 'border-indigo-600 bg-indigo-50 text-indigo-950' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}
                    >
                      {selectedCodename === name ? '✓ ' : ''}{name}
                    </button>
                  ))}
                </div>
              </div>

              {params?.allowFirstNames && (
                <label className="block text-xs font-bold text-slate-700">
                  Or type your first name (optional — sent directly to teacher only)
                  <input
                    type="text"
                    data-live-share-first-name-input
                    maxLength={24}
                    value={firstNameInput}
                    onChange={(e) => setFirstNameInput(e.target.value)}
                    placeholder="First name only (leave blank to use codename)"
                    className="allo-live-share-input mt-1 w-full min-h-11 rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  />
                </label>
              )}

              {params?.pinRequired && (
                <label className="block text-xs font-bold text-slate-700">
                  4-digit class PIN
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                    placeholder="1234"
                    className="allo-live-share-input mt-1 w-full min-h-11 rounded-xl border border-slate-300 px-3 py-2 font-mono text-base tracking-widest text-slate-900"
                  />
                </label>
              )}

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  data-live-share-join-btn
                  disabled={clientState?.status === 'connecting' || (params?.pinRequired && pinInput.trim().length < 4)}
                  onClick={joinRoom}
                  className="min-h-11 flex-1 rounded-xl bg-indigo-700 px-4 py-2 text-sm font-black text-white hover:bg-indigo-800 disabled:opacity-50"
                >
                  {clientState?.status === 'connecting' ? 'Connecting directly…' : 'Join class'}
                </button>
                <button
                  type="button"
                  onClick={onExit}
                  className="allo-live-share-soft-btn min-h-11 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}

const LiveShareView = {
  LiveSharePanel,
  LiveShareStudentJoin,
  createLiveShareTeacherHub,
  createLiveShareStudentClient,
  createLiveShareSessionAdapter,
  buildLiveShareUrl,
  parseLiveShareParams,
  generateLiveShareCode,
  generateLiveShareSecret,
  generateLiveSharePin,
  listLiveShareCodenameChoices,
  getLiveShareRtcConfig,
  sanitizeLiveShareMatchmakerUrl,
  detectPeerTransportKind,
  formatLiveShareResponsesCsv,
  runLiveShareSelfTest,
  optimizePackMediaForP2P,
  getSavedLiveShareRoomState
};
