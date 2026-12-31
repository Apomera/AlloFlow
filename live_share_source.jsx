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
const LIVE_SHARE_DEFAULT_MATCHMAKER_URL = 'wss://signal.alloflow.dev/ws';
const LIVE_SHARE_LEGACY_DEFAULT_MATCHMAKER_URL = 'wss://alloflow-live-share-matchmaker.aaron-pomeranz.workers.dev/ws';
const LIVE_SHARE_DEPLOY_WORKER_URL = 'https://deploy.workers.cloudflare.com/?url=https://github.com/Apomera/AlloFlow/tree/main/services/live-share-matchmaker';
const LIVE_SHARE_PRIVACY_DOC_URL = 'https://apomera.github.io/AlloFlow/privacy-architecture.html';
const LIVE_SHARE_DISABLE_DEFAULT_MM_STORAGE_KEY = 'alloflow_disable_default_matchmaker';
const LIVE_SHARE_DEFAULT_STUN = 'stun:stun.cloudflare.com:3478';
const LIVE_SHARE_DEFAULT_CHUNK_CHARS = 60000;
const LIVE_SHARE_MAX_DECODED_BYTES = 50 * 1024 * 1024;
const LIVE_SHARE_MAX_PACK_CHUNKS = 2048;
const LIVE_SHARE_MAX_INFLIGHT_PACKS = 64;
const LIVE_SHARE_FANOUT_CONCURRENCY = 6;
const LIVE_SHARE_SESSION_RESUME_KEY = 'alloflow_live_share_active_room';
const LIVE_SHARE_STUDENT_SESSION_KEY = 'alloflow_live_share_student_join';
const LIVE_SHARE_IMG_MIN_BYTES = 350000; // Leave SVGs & crisp images <= 350 KB 100% lossless untouched
const LIVE_SHARE_IMG_MAX_DIM = 1440;     // Crisp retina-friendly ceiling so visual quality stays high
const LIVE_SHARE_IMG_QUALITY = 0.86;     // Visually indistinguishable WebP/JPEG quality

function _lsSafeJsonReviver(k, v) {
  return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
}

function _lsSafeJsonParse(rawText) {
  return JSON.parse(rawText, _lsSafeJsonReviver);
}

function _lsSaveStudentJoinMemory(code, info) {
  try {
    if (typeof sessionStorage === 'undefined' || !code) return;
    const key = `${LIVE_SHARE_STUDENT_SESSION_KEY}:${String(code).toUpperCase()}`;
    if (!info) sessionStorage.removeItem(key);
    else sessionStorage.setItem(key, JSON.stringify({ codename: String(info.codename || '').slice(0, 48), adjectiveLength: info.adjectiveLength, pin: String(info.pin || '').slice(0, 8), at: Date.now() }));
  } catch (_) {}
}

function _lsLoadStudentJoinMemory(code) {
  try {
    if (typeof sessionStorage === 'undefined' || !code) return null;
    const key = `${LIVE_SHARE_STUDENT_SESSION_KEY}:${String(code).toUpperCase()}`;
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const parsed = _lsSafeJsonParse(raw);
    if (!parsed || !parsed.codename) return null;
    if (parsed.at && Date.now() - parsed.at > 6 * 3600_000) {
      sessionStorage.removeItem(key);
      return null;
    }
    return parsed;
  } catch (_) {
    return null;
  }
}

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
    const parsed = _lsSafeJsonParse(raw);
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
  'Alpine', 'Arctic', 'Bold', 'Brave', 'Bright', 'Calm', 'Clever', 'Cool',
  'Cosmic', 'Daring', 'Eager', 'Epic', 'Fair', 'Fast', 'Fierce', 'Gentle',
  'Grand', 'Happy', 'Heroic', 'Hyper', 'Jolly', 'Kind', 'Lively', 'Lucky',
  'Magic', 'Mighty', 'Neon', 'Noble', 'Proud', 'Quick', 'Rapid', 'Royal',
  'Silent', 'Smart', 'Solar', 'Sonic', 'Steady', 'Super', 'Swift', 'Tough',
  'Turbo', 'Unique', 'Vivid', 'Wild', 'Wise', 'Zealous'
];
const LIVE_SHARE_CODENAME_ANIMALS = [
  'Badger', 'Bear', 'Beaver', 'Bison', 'Cat', 'Cobra', 'Cougar', 'Crane',
  'Crow', 'Deer', 'Dingo', 'Dolphin', 'Dragon', 'Eagle', 'Elk', 'Falcon',
  'Ferret', 'Fox', 'Gecko', 'Goat', 'Hawk', 'Heron', 'Horse', 'Husky',
  'Ibex', 'Jaguar', 'Koala', 'Lemur', 'Leopard', 'Lion', 'Lizard', 'Lynx',
  'Moose', 'Otter', 'Owl', 'Panda', 'Panther', 'Parrot', 'Penguin', 'Puma',
  'Rabbit', 'Raven', 'Ray', 'Rhino', 'Seal', 'Shark', 'Sloth', 'Snake',
  'Spider', 'Swan', 'Tiger', 'Turtle', 'Viper', 'Wolf'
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

function generateLiveShareSecret(length = 43) {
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

const LIVE_SHARE_GROUP_COLORS = ['#4338ca', '#0f766e', '#b45309', '#be185d', '#0369a1', '#6d28d9'];
const LIVE_SHARE_GROUP_COLOR_META = Object.freeze([
  { hex: '#4338ca', key: 'live_share.color_indigo', fallback: 'Indigo' },
  { hex: '#0f766e', key: 'live_share.color_teal', fallback: 'Teal' },
  { hex: '#b45309', key: 'live_share.color_amber', fallback: 'Amber' },
  { hex: '#be185d', key: 'live_share.color_rose', fallback: 'Rose' },
  { hex: '#0369a1', key: 'live_share.color_blue', fallback: 'Ocean blue' },
  { hex: '#6d28d9', key: 'live_share.color_violet', fallback: 'Violet' }
]);
const LIVE_SHARE_GROUP_PRESETS_KEY = 'alloflow_live_share_group_presets_v1';
const LIVE_SHARE_MAX_GROUP_PRESETS = 24;
const _LS_CODENAME_ADJ_SET = new Set(LIVE_SHARE_CODENAME_ADJECTIVES.map(w => w.toLowerCase()));
const _LS_CODENAME_ANIMAL_SET = new Set(LIVE_SHARE_CODENAME_ANIMALS.map(w => w.toLowerCase()));

function normalizeLiveShareGroupColor(color, fallbackIdx = 0) {
  const clean = String(color || '').trim().toLowerCase();
  if (LIVE_SHARE_GROUP_COLORS.includes(clean)) return clean;
  return LIVE_SHARE_GROUP_COLORS[Math.abs(Math.floor(Number(fallbackIdx) || 0)) % LIVE_SHARE_GROUP_COLORS.length];
}

function getLiveShareGroupColorLabel(hex, tx) {
  const clean = String(hex || '').trim().toLowerCase();
  const meta = LIVE_SHARE_GROUP_COLOR_META.find(m => m.hex === clean) || LIVE_SHARE_GROUP_COLOR_META[0];
  return typeof tx === 'function' ? tx(meta.key, meta.fallback) : meta.fallback;
}

// FERPA strict allowlist: only AlloFlow generated "<Adjective> <Animal>" session codenames
// (optionally with a numeric suffix) may be stored in local group presets — never real names,
// emails, or external student IDs.
function isLiveShareNonPiiCodename(raw) {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 48) return false;
  if (/[@:/\\<>|]/.test(trimmed)) return false;
  const parts = trimmed.split(/\s+/);
  if (parts.length < 2 || parts.length > 3) return false;
  if (!_LS_CODENAME_ADJ_SET.has(parts[0].toLowerCase())) return false;
  if (!_LS_CODENAME_ANIMAL_SET.has(parts[1].toLowerCase())) return false;
  if (parts.length === 3 && !/^#?\d{1,3}$/.test(parts[2])) return false;
  return true;
}

function _lsSanitizeGroupPresetEntry(raw, idx = 0) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const name = String(raw.name || '').trim().replace(/\s+/g, ' ').slice(0, 60);
  if (!name) return null;
  const rawGroups = Array.isArray(raw.groups) ? raw.groups : [];
  const cleanGroups = [];
  for (let i = 0; i < rawGroups.length && cleanGroups.length < 16; i += 1) {
    const g = rawGroups[i];
    if (!g || typeof g !== 'object') continue;
    const gName = String(g.name || '').trim().slice(0, 36);
    if (!gName) continue;
    cleanGroups.push({
      name: gName,
      color: normalizeLiveShareGroupColor(g.color, cleanGroups.length)
    });
  }
  if (!cleanGroups.length) return null;
  const codenameBindings = {};
  if (raw.codenameBindings && typeof raw.codenameBindings === 'object' && !Array.isArray(raw.codenameBindings)) {
    let count = 0;
    for (const [rawCode, rawGroupIdx] of Object.entries(raw.codenameBindings)) {
      if (count >= 120) break;
      if (rawCode === '__proto__' || rawCode === 'constructor' || rawCode === 'prototype') continue;
      if (!isLiveShareNonPiiCodename(rawCode)) continue;
      const gIdx = Number(rawGroupIdx);
      if (!Number.isInteger(gIdx) || gIdx < 0 || gIdx >= cleanGroups.length) continue;
      const normKey = rawCode.trim().toLowerCase().replace(/\s+/g, ' ');
      codenameBindings[normKey] = gIdx;
      count += 1;
    }
  }
  const rawId = typeof raw.id === 'string' && /^[a-z0-9_-]{3,48}$/i.test(raw.id.trim())
    ? raw.id.trim()
    : `preset_${Date.now().toString(36)}_${idx}`;
  const savedAt = Number.isFinite(Number(raw.savedAt)) && Number(raw.savedAt) > 0
    ? Math.floor(Number(raw.savedAt))
    : Date.now();
  return {
    id: rawId,
    name,
    savedAt,
    groups: cleanGroups,
    codenameBindings
  };
}

function readLiveShareGroupPresets() {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(LIVE_SHARE_GROUP_PRESETS_KEY);
    if (!raw) return [];
    const parsed = _lsSafeJsonParse(raw);
    if (!Array.isArray(parsed)) return [];
    const out = [];
    const seenIds = new Set();
    for (let i = 0; i < parsed.length && out.length < LIVE_SHARE_MAX_GROUP_PRESETS; i += 1) {
      const clean = _lsSanitizeGroupPresetEntry(parsed[i], i);
      if (!clean || seenIds.has(clean.id)) continue;
      seenIds.add(clean.id);
      out.push(clean);
    }
    return out;
  } catch (_) {
    return [];
  }
}

function _lsWriteLiveShareGroupPresets(list) {
  try {
    if (typeof localStorage === 'undefined') return false;
    if (typeof window !== 'undefined' && typeof window.__alloSafeSetItem === 'function') window.__alloSafeSetItem(LIVE_SHARE_GROUP_PRESETS_KEY, JSON.stringify(list));
    else localStorage.setItem(LIVE_SHARE_GROUP_PRESETS_KEY, JSON.stringify(list));
    return true;
  } catch (_) {
    return false;
  }
}

function saveLiveShareGroupPreset({ name = '', groups = [], codenameBindings = null, id = '' } = {}) {
  const existing = readLiveShareGroupPresets();
  const cleanName = String(name || '').trim().replace(/\s+/g, ' ').slice(0, 60);
  if (!cleanName) return null;
  const matchByName = existing.find(p => p.name.toLowerCase() === cleanName.toLowerCase());
  const presetId = (typeof id === 'string' && /^[a-z0-9_-]{3,48}$/i.test(id.trim()))
    ? id.trim()
    : (matchByName ? matchByName.id : `preset_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`);
  const entry = _lsSanitizeGroupPresetEntry({
    id: presetId,
    name: cleanName,
    savedAt: Date.now(),
    groups,
    codenameBindings: codenameBindings || {}
  });
  if (!entry) return null;
  const next = [entry, ...existing.filter(p => p.id !== entry.id && p.name.toLowerCase() !== entry.name.toLowerCase())].slice(0, LIVE_SHARE_MAX_GROUP_PRESETS);
  _lsWriteLiveShareGroupPresets(next);
  return { preset: entry, presets: next };
}

function deleteLiveShareGroupPreset(presetId) {
  const cleanId = String(presetId || '').trim();
  const existing = readLiveShareGroupPresets();
  const next = existing.filter(p => p.id !== cleanId);
  _lsWriteLiveShareGroupPresets(next);
  return next;
}

// Strict WCAG 2.1.4 editable-target guard: suppresses shortcuts while typing in any
// input, textarea, select, or contenteditable element (or inside a contenteditable ancestor).
function _lsIsEditableNode(node) {
  if (!node) return false;
  let el = node.nodeType === 1 ? node : node.parentElement;
  if (!el) return false;
  const tag = String(el.tagName || '').toUpperCase();
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (el.isContentEditable === true) return true;
  let cur = el;
  while (cur && cur.nodeType === 1) {
    if (cur.isContentEditable === true) return true;
    const ce = typeof cur.getAttribute === 'function' ? cur.getAttribute('contenteditable') : null;
    if (ce !== null) {
      const lower = String(ce).trim().toLowerCase();
      if (lower === 'false') return false;
      if (lower === '' || lower === 'true' || lower === 'plaintext-only') return true;
    }
    cur = cur.parentElement;
  }
  return false;
}

function isLiveShareEditableTarget(ev) {
  const targetNode = ev && typeof ev === 'object' && 'target' in ev ? ev.target : ev;
  if (_lsIsEditableNode(targetNode)) return true;
  if (typeof document !== 'undefined' && document.activeElement && document.activeElement !== targetNode) {
    if (_lsIsEditableNode(document.activeElement)) return true;
  }
  return false;
}

function sanitizeLiveShareMatchmakerUrl(raw) {
  let trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  // IT will often paste just the host ("signal.district.org"); treat that as wss://host/ws.
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) && /^[a-z0-9.-]+\.[a-z]{2,}(:\d+)?(\/.*)?$/i.test(trimmed)) {
    trimmed = 'wss://' + trimmed;
  }
  try {
    const u = new URL(trimmed);
    if (u.username || u.password) return '';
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

function isDefaultMatchmakerDisabled() {
  try {
    if (typeof window !== 'undefined') {
      if (window.__alloDisableDefaultMatchmaker === true || window.ALLOFLOW_DISABLE_DEFAULT_MATCHMAKER === true) return true;
      if (String(window.__alloDisableDefaultMatchmaker || '').toLowerCase() === 'true') return true;
      if (String(window.ALLOFLOW_DISABLE_DEFAULT_MATCHMAKER || '').toLowerCase() === 'true') return true;
    }
    if (typeof process !== 'undefined' && process && process.env) {
      if (String(process.env.ALLOFLOW_DISABLE_DEFAULT_MATCHMAKER || '').toLowerCase() === 'true') return true;
      if (String(process.env.REACT_APP_ALLOFLOW_DISABLE_DEFAULT_MATCHMAKER || '').toLowerCase() === 'true') return true;
    }
    if (typeof localStorage !== 'undefined') {
      if (String(localStorage.getItem(LIVE_SHARE_DISABLE_DEFAULT_MM_STORAGE_KEY) || '').toLowerCase() === 'true') return true;
    }
  } catch (_) {}
  return false;
}

function isCommunityDefaultMatchmakerUrl(url) {
  const clean = sanitizeLiveShareMatchmakerUrl(url);
  if (!clean) return false;
  return clean === sanitizeLiveShareMatchmakerUrl(LIVE_SHARE_DEFAULT_MATCHMAKER_URL)
    || clean === sanitizeLiveShareMatchmakerUrl(LIVE_SHARE_LEGACY_DEFAULT_MATCHMAKER_URL);
}

function getStoredLiveShareMatchmakerUrl() {
  const defaultDisabled = isDefaultMatchmakerDisabled();
  try {
    const fromGlobal = typeof window !== 'undefined' && typeof window.__alloLiveShareMatchmakerUrl === 'string'
      ? window.__alloLiveShareMatchmakerUrl
      : '';
    const fromStorage = typeof localStorage !== 'undefined'
      ? (localStorage.getItem(LIVE_SHARE_MATCHMAKER_STORAGE_KEY) || '')
      : '';
    const cleanStorage = sanitizeLiveShareMatchmakerUrl(fromStorage);
    const cleanGlobal = sanitizeLiveShareMatchmakerUrl(fromGlobal);
    const defaultClean = sanitizeLiveShareMatchmakerUrl(LIVE_SHARE_DEFAULT_MATCHMAKER_URL);
    // A district link was saved but is not valid: return it as typed so the setup screen
    // shows the error, instead of quietly switching this teacher to the shared relay.
    if (String(fromStorage).trim() && !cleanStorage) return String(fromStorage).trim();
    if (defaultDisabled) {
      const customStorage = cleanStorage && !isCommunityDefaultMatchmakerUrl(cleanStorage) ? cleanStorage : '';
      const customGlobal = cleanGlobal && !isCommunityDefaultMatchmakerUrl(cleanGlobal) ? cleanGlobal : '';
      return customStorage || customGlobal || '';
    }
    // Transparently upgrade any cached legacy personal workers.dev URL to signal.alloflow.dev.
    const migratedStorage = cleanStorage && cleanStorage === sanitizeLiveShareMatchmakerUrl(LIVE_SHARE_LEGACY_DEFAULT_MATCHMAKER_URL)
      ? defaultClean
      : cleanStorage;
    return migratedStorage || cleanGlobal || defaultClean;
  } catch (_) {
    return defaultDisabled ? '' : LIVE_SHARE_DEFAULT_MATCHMAKER_URL;
  }
}

function saveLiveShareMatchmakerUrl(url) {
  const raw = String(url || '').trim();
  const clean = sanitizeLiveShareMatchmakerUrl(raw);
  try {
    if (typeof localStorage !== 'undefined') {
      if (clean) (typeof window !== 'undefined' && typeof window.__alloSafeSetItem === 'function' ? window.__alloSafeSetItem(LIVE_SHARE_MATCHMAKER_STORAGE_KEY, clean) : localStorage.setItem(LIVE_SHARE_MATCHMAKER_STORAGE_KEY, clean));
      else if (!raw) localStorage.removeItem(LIVE_SHARE_MATCHMAKER_STORAGE_KEY);
      // An invalid link is kept as typed so the teacher sees it and can fix it.
      else (typeof window !== 'undefined' && typeof window.__alloSafeSetItem === 'function' ? window.__alloSafeSetItem(LIVE_SHARE_MATCHMAKER_STORAGE_KEY, raw) : localStorage.setItem(LIVE_SHARE_MATCHMAKER_STORAGE_KEY, raw));
    }
  } catch (_) {}
  return clean;
}

// Checks the relay the teacher will actually use: is it reachable, is it an AlloFlow relay,
// and does it accept this site? Uses the relay's /health page with a bounded timeout (no room opened).
function _lsColumnLabel(column, tx) {
  // Keep shared column IDs stable when classmates use different languages.
  if (column === 'Ideas') return tx('live_share.column_ideas', 'Ideas');
  if (column === 'Evidence') return tx('live_share.column_evidence', 'Evidence');
  if (column === 'Draft Response') return tx('live_share.column_response', 'Draft Response');
  return column;
}

// Isolate names from surrounding punctuation without modifying copied text.
function _lsGroupMessage(template, name) {
  return template.split('{group}').map((part, i) => (
    <React.Fragment key={i}>{i > 0 && <bdi>{name}</bdi>}{part}</React.Fragment>
  ));
}

function _lsTranslate(t) {
  return (key, fallback, params) => {
    let message = fallback;
    try {
      const value = typeof t === 'function' ? t(key) : '';
      if (typeof value === 'string' && value && value !== key) message = value;
    } catch (_) {}
    return params ? message.replace(/\{(\w+)\}/g, (match, key) => Object.prototype.hasOwnProperty.call(params, key) ? String(params[key]) : match) : message;
  };
}

async function checkLiveShareRelay(matchmakerUrl, options = {}) {
  const tx = _lsTranslate(options.t);
  const fetchImpl = options.fetchImpl || (typeof fetch === 'function' ? fetch : null);
  const timeoutMs = Number.isFinite(options.timeoutMs) && options.timeoutMs > 0 ? options.timeoutMs : 6000;
  const clean = sanitizeLiveShareMatchmakerUrl(matchmakerUrl);
  if (!String(matchmakerUrl || '').trim()) return { status: 'missing', summary: tx('live_share.relay_missing', 'No relay link is set.') };
  if (!clean) return { status: 'invalid', summary: tx('live_share.relay_invalid', 'This relay link is not valid. It should look like wss://signal.yourdistrict.org/ws.') };
  if (!fetchImpl) return { status: 'unknown', summary: tx('live_share.relay_unknown', 'This browser cannot test the relay.') };
  const u = new URL(clean);
  u.protocol = u.protocol === 'ws:' ? 'http:' : 'https:';
  u.pathname = u.pathname.replace(/\/ws$/, '') + '/health';
  const healthUrl = u.toString();
  const host = u.host;
  const fetchWithTimeout = async (url, init) => {
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller && typeof setTimeout === 'function'
      ? setTimeout(() => { try { controller.abort(); } catch (_) {} }, timeoutMs)
      : null;
    try {
      return await fetchImpl(url, controller ? { ...init, signal: controller.signal } : init);
    } finally {
      if (timer) clearTimeout(timer);
    }
  };
  try {
    const resp = await fetchWithTimeout(healthUrl, { cache: 'no-store' });
    const body = resp && resp.ok ? await resp.json().catch(() => null) : null;
    if (!body || body.service !== 'alloflow-live-share-matchmaker') {
      return { status: 'not_relay', host, summary: tx('live_share.relay_wrong', '{host} answered, but it is not an AlloFlow relay. Check the link with IT.', { host }) };
    }
    const sealed = Array.isArray(body.features) && body.features.includes('sealed-e2ee');
    return { status: 'ok', host, sealed, summary: tx('live_share.relay_ok', 'Relay {host} is reachable and accepts this site.', { host }) };
  } catch (_) {
    // A CORS failure and an unreachable host look the same; a no-cors probe tells them apart.
    try {
      await fetchWithTimeout(healthUrl, { mode: 'no-cors', cache: 'no-store' });
      const origin = typeof location !== 'undefined' ? location.origin : 'this site';
      return { status: 'origin_not_allowed', host, summary: tx('live_share.relay_denied', 'Relay {host} answered, but this browser could not read it from {origin}. Ask IT to add {origin} to ALLOWED_ORIGINS (or check if a school web filter blocked the response).', { host, origin }) };
    } catch (_) {
      return { status: 'unreachable', host, summary: tx('live_share.relay_down', 'Could not reach {host}. Check the spelling, or ask IT whether the relay is deployed.', { host }) };
    }
  }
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

// ── District relay fallback (TURN), off by default ──────────────────────────
// Some school networks block the direct connection Live Share uses. A district's own relay worker can then hand
// out short-lived TURN credentials, only for a class that is open on it, so the encrypted data can travel through
// the district's relay over ordinary secure web traffic. Teachers set nothing: it rides on the relay link IT already
// gave them. AlloFlow's shared test relay is never asked, and nothing here reaches a server AlloFlow runs.
const _LS_DISTRICT_ICE_OFF = Object.freeze({ servers: [], final: true });
function _lsDistrictIceUrl(matchmakerUrl) {
  const clean = sanitizeLiveShareMatchmakerUrl(matchmakerUrl);
  if (!clean) return '';
  try {
    const u = new URL(clean);
    const shared = [LIVE_SHARE_DEFAULT_MATCHMAKER_URL, LIVE_SHARE_LEGACY_DEFAULT_MATCHMAKER_URL].some((d) => {
      try { return new URL(d).hostname === u.hostname.replace(/\.+$/, ''); } catch (_) { return true; }
    });
    if (shared || u.protocol !== 'wss:') return '';
    u.protocol = 'https:';
    u.pathname = u.pathname.replace(/\/ws$/, '') + '/ice';
    u.search = '';
    u.hash = '';
    return u.toString();
  } catch (_) {
    return '';
  }
}
function _lsValidTurnUrl(value) {
  if (typeof value !== 'string' || value.length > 256) return false;
  const match = /^turns?:(?:[a-z0-9.-]+|\[[0-9a-f:]+\])(?::(\d{1,5}))?(?:\?transport=(?:tcp|udp))?$/i.exec(value);
  if (!match || (match[1] && (+match[1] < 1 || +match[1] === 53 || +match[1] > 65535))) return false;
  return !(/^turns:/i.test(value) && /transport=udp$/i.test(value));
}
function _lsCleanIceServers(list) {
  const out = [];
  for (const entry of (Array.isArray(list) ? list : (list && typeof list === 'object' ? [list] : []))) {
    if (!entry || typeof entry !== 'object' || out.length >= 4) continue;
    const urls = (Array.isArray(entry.urls) ? entry.urls : [entry.urls])
      .filter(_lsValidTurnUrl)
      .slice(0, 8);
    if (!urls.length || typeof entry.username !== 'string' || !entry.username || entry.username.length > 512 ||
        typeof entry.credential !== 'string' || !entry.credential || entry.credential.length > 512) continue;
    out.push({ urls, username: entry.username, credential: entry.credential });
  }
  return out;
}
// Resolves { servers, final }. final false means "try again later" (the class was not open yet, or the
// network failed); final true with no servers means the district has not turned the fallback on.
async function _lsFetchDistrictIce(matchmakerUrl, relayRoom, relayToken, fetchImpl, timeoutMs = 3000) {
  const url = _lsDistrictIceUrl(matchmakerUrl);
  if (!url || !relayRoom || !relayToken || typeof fetchImpl !== 'function' || typeof AbortController !== 'function') return _LS_DISTRICT_ICE_OFF;
  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => { try { controller.abort(); } catch (_) {} }, timeoutMs) : null;
  try {
    const resp = await fetchImpl(url, {
      method: 'POST',
      cache: 'no-store',
      redirect: 'error',
      referrerPolicy: 'no-referrer',
      credentials: 'omit',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ room: relayRoom, secret: relayToken }),
      ...(controller ? { signal: controller.signal } : {})
    });
    if (resp && resp.status === 404) return _LS_DISTRICT_ICE_OFF; // An older relay without the fallback.
    if (!resp?.ok || resp.redirected || !resp.body?.getReader) return { servers: [], final: false };
    const reader = resp.body.getReader();
    const decoder = new TextDecoder();
    let size = 0, text = '';
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 16384) { controller.abort(); return { servers: [], final: false }; }
      text += decoder.decode(value, { stream: true });
    }
    const body = JSON.parse(text + decoder.decode());
    if (body.turn === false) return _LS_DISTRICT_ICE_OFF;
    if (body.turn !== true || !Number.isInteger(body.ttl) || body.ttl <= 0 || body.ttl > 21600) return { servers: [], final: false };
    const servers = _lsCleanIceServers(body.iceServers);
    return { servers, final: servers.length > 0, renewAt: Date.now() + Math.max(0, body.ttl - 60) * 1000 };
  } catch (_) {
    return { servers: [], final: false };
  } finally {
    if (timer) clearTimeout(timer);
  }
}
// Waits briefly for the district's relay servers and adds them after the usual ones, so a direct link is still
// tried first and the relay is used only when it is needed.
async function _lsWithDistrictIce(rtcConfig, icePromise, waitMs = 3000) {
  if (!icePromise) return rtcConfig;
  let got = null;
  let waitTimer = null;
  try {
    got = await Promise.race([icePromise, new Promise((resolve) => { waitTimer = setTimeout(() => resolve(null), waitMs); })]);
  } catch (_) {
    got = null;
  } finally {
    if (waitTimer) clearTimeout(waitTimer);
  }
  const extra = got && Array.isArray(got.servers) ? got.servers : [];
  if (!extra.length) return rtcConfig;
  const base = rtcConfig && Array.isArray(rtcConfig.iceServers) ? rtcConfig.iceServers : [];
  return { ...(rtcConfig || {}), iceServers: [...base, ...extra] };
}

function _lsIsUnreachableStudentHost(urlObj) {
  if (!urlObj) return true;
  const proto = String(urlObj.protocol || '').toLowerCase();
  if (proto !== 'https:' && proto !== 'http:') return true;
  const host = String(urlObj.hostname || '').toLowerCase();
  const href = String(urlObj.href || '').toLowerCase();
  if (!host || href.startsWith('blob:') || href.startsWith('about:')) return true;
  if (host === 'localhost' || host === '127.0.0.1' || host === '::1' || host === '[::1]' || host.endsWith('.local')) return true;
  if (/(?:^|\.)(?:scf\.usercontent\.goog|usercontent\.goog|googleusercontent\.com|gemini\.google\.com|idx\.google\.com|webcontainer\.io|stackblitz\.io|codesandbox\.io|csb\.app)$/i.test(host)) return true;
  return false;
}

function buildLiveShareUrl({ baseUrl = '', code = '', secret = '', teacherPublicKey = '', matchmakerUrl = '', pinRequired = false, allowFirstNames = false } = {}) {
  const cleanCode = String(code || '').toUpperCase().replace(/[^A-HJ-NP-Z2-9]/g, '');
  const cleanSecret = String(secret || '').trim();
  const cleanTeacherKey = String(teacherPublicKey || '').trim();
  if (!cleanCode || cleanSecret.length < 16) return '';

  let rawBase = String(baseUrl || '').trim();
  if (!rawBase && typeof window !== 'undefined') {
    try {
      let configured = '';
      if (typeof window._alloGetConfiguredStudentBaseUrl === 'function') {
        configured = String(window._alloGetConfiguredStudentBaseUrl() || '').trim();
      } else if (typeof window.__ALLOFLOW_STUDENT_BASE_URL === 'string' && window.__ALLOFLOW_STUDENT_BASE_URL.trim()) {
        configured = window.__ALLOFLOW_STUDENT_BASE_URL.trim();
      } else {
        try {
          const stored = window.localStorage && window.localStorage.getItem('alloflow_student_base_url');
          if (stored && String(stored).trim()) configured = String(stored).trim();
        } catch (_) {}
      }
      if (configured) {
        try {
          const parsedCfg = new URL(configured);
          if (!_lsIsUnreachableStudentHost(parsedCfg)) rawBase = parsedCfg.toString();
        } catch (_) {}
      }
      if (!rawBase && window.location && window.location.href) {
        try {
          const parsedLoc = new URL(window.location.href);
          if (!_lsIsUnreachableStudentHost(parsedLoc)) rawBase = parsedLoc.toString();
        } catch (_) {}
      }
    } catch (_) {}
  }
  if (!rawBase) rawBase = 'https://alloflow.dev/app/';

  let u;
  try {
    u = new URL(rawBase);
  } catch (_) {
    return '';
  }
  // Never emit a student QR/join link pointing to an ephemeral Canvas sandbox or loopback host
  // unless an explicit reachable baseUrl was supplied.
  if (!baseUrl && _lsIsUnreachableStudentHost(u)) {
    try { u = new URL('https://alloflow.dev/app/'); } catch (_) { return ''; }
  }

  // Strip ALL prior params and hashes so Firebase handoff / Canvas config / mailbox URLs
  // can NEVER leak into a Live Class Share QR link.
  // Privacy hardening: carry room code, join secret, and teacher public key exclusively in
  // the URL #hash fragment (never in ?query) so Cloudflare Pages logs and school HTTP proxies never see them.
  u.search = '';
  const frag = new URLSearchParams();
  frag.set('liveShare', cleanCode);
  frag.set('s', cleanSecret);
  if (cleanTeacherKey) frag.set('tk', cleanTeacherKey);
  if (pinRequired) frag.set('pin', '1');
  if (allowFirstNames) frag.set('fn', '1');
  const cleanMm = sanitizeLiveShareMatchmakerUrl(matchmakerUrl);
  if (cleanMm) frag.set('mm', cleanMm);
  u.hash = frag.toString();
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
    const teacherPublicKey = get('tk').trim();
    const rawMm = get('mm').trim();
    const mm = sanitizeLiveShareMatchmakerUrl(rawMm);
    const pinRequired = get('pin') === '1';
    const allowFirstNames = get('fn') === '1';
    // If the link names a relay we cannot use, leave it empty (join shows "blocked")
    // rather than sending this student through a different relay than the teacher's.
    const matchmakerUrl = rawMm ? mm : getStoredLiveShareMatchmakerUrl();
    return { code, secret, teacherPublicKey, matchmakerUrl, pinRequired, allowFirstNames };
  } catch (_) {
    return null;
  }
}

// Builds a shareable 1-click district relay setup link (#relay=wss://...) for IT admins.
function buildLiveShareRelaySetupUrl({ baseUrl = '', matchmakerUrl = '' } = {}) {
  const cleanMm = sanitizeLiveShareMatchmakerUrl(matchmakerUrl);
  if (!cleanMm) return '';
  let rawBase = String(baseUrl || '').trim();
  if (!rawBase && typeof window !== 'undefined') {
    try {
      let configured = '';
      if (typeof window._alloGetConfiguredStudentBaseUrl === 'function') {
        configured = String(window._alloGetConfiguredStudentBaseUrl() || '').trim();
      } else if (typeof window.__ALLOFLOW_STUDENT_BASE_URL === 'string' && window.__ALLOFLOW_STUDENT_BASE_URL.trim()) {
        configured = window.__ALLOFLOW_STUDENT_BASE_URL.trim();
      }
      if (configured) {
        try {
          const parsedCfg = new URL(configured);
          if (!_lsIsUnreachableStudentHost(parsedCfg)) rawBase = parsedCfg.toString();
        } catch (_) {}
      }
      if (!rawBase && window.location && window.location.href) {
        try {
          const parsedLoc = new URL(window.location.href);
          if (!_lsIsUnreachableStudentHost(parsedLoc)) rawBase = parsedLoc.toString();
        } catch (_) {}
      }
    } catch (_) {}
  }
  if (!rawBase) rawBase = 'https://alloflow.dev/app/';
  let u;
  try {
    u = new URL(rawBase);
  } catch (_) {
    return '';
  }
  if (!baseUrl && _lsIsUnreachableStudentHost(u)) {
    try { u = new URL('https://alloflow.dev/app/'); } catch (_) { return ''; }
  }
  u.search = '';
  const frag = new URLSearchParams();
  frag.set('relay', cleanMm);
  u.hash = frag.toString();
  return u.toString();
}

// Parses a district IT one-click relay setup link (#relay=wss://signal.district.org/ws).
// Never saves automatically — LiveSharePanel asks the teacher to confirm first.
function parseLiveShareRelaySetupParam(locationLike = null) {
  try {
    const loc = locationLike || (typeof window !== 'undefined' ? window.location : null);
    if (!loc) return null;
    const hash = loc.hash && loc.hash.length > 1 ? new URLSearchParams(loc.hash.replace(/^#/, '')) : null;
    const search = new URLSearchParams(loc.search || '');
    const raw = (hash ? hash.get('relay') : '') || search.get('relay') || '';
    const trimmed = String(raw || '').trim();
    if (!trimmed) return null;
    const url = sanitizeLiveShareMatchmakerUrl(trimmed);
    if (!url) return null;
    if (isDefaultMatchmakerDisabled() && isCommunityDefaultMatchmakerUrl(url)) return null;
    const host = new URL(url).host;
    return { url, host };
  } catch (_) {
    return null;
  }
}

function _lsClearRelaySetupParamFromLocation() {
  try {
    if (typeof window === 'undefined' || !window.location || !window.history || typeof window.history.replaceState !== 'function') return;
    const u = new URL(window.location.href);
    let changed = false;
    if (u.searchParams.has('relay')) {
      u.searchParams.delete('relay');
      changed = true;
    }
    if (u.hash && u.hash.length > 1) {
      const hp = new URLSearchParams(u.hash.replace(/^#/, ''));
      if (hp.has('relay')) {
        hp.delete('relay');
        const nextHash = hp.toString();
        u.hash = nextHash ? '#' + nextHash : '';
        changed = true;
      }
    }
    if (changed) window.history.replaceState(null, '', u.toString());
  } catch (_) {}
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

async function _lsDefaultDecodePack(encoded, maxBytes = LIVE_SHARE_MAX_DECODED_BYTES) {
  const byteLimit = Number.isFinite(maxBytes) && maxBytes > 0 ? maxBytes : LIVE_SHARE_MAX_DECODED_BYTES;
  if (typeof encoded === 'string' && encoded.startsWith('LSZ1:') && typeof DecompressionStream !== 'undefined' && typeof atob === 'function') {
    const bytes = _lsBase64ToBytes(encoded.slice(5));
    const ds = new DecompressionStream('deflate-raw');
    const writer = ds.writable.getWriter();
    writer.write(bytes).catch(() => {});
    writer.close().catch(() => {});
    const reader = ds.readable.getReader();
    const chunks = [];
    let totalBytes = 0;
    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        if (value) {
          totalBytes += value.byteLength;
          if (totalBytes > byteLimit) {
            try { await reader.cancel('Pack exceeds maximum decoded size'); } catch (_) {}
            throw new Error('Live Share pack exceeds maximum decoded size');
          }
          chunks.push(value);
        }
      }
    } finally {
      try { reader.releaseLock(); } catch (_) {}
    }
    const merged = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) {
      merged.set(chunk, offset);
      offset += chunk.byteLength;
    }
    const text = new TextDecoder().decode(merged);
    return _lsSafeJsonParse(text);
  }
  if (typeof window !== 'undefined' && typeof window._alloDecodeAlloPack === 'function') {
    const decoded = await window._alloDecodeAlloPack(encoded);
    if (typeof decoded === 'string') {
      if (decoded.length > byteLimit) throw new Error('Live Share pack exceeds maximum decoded size');
      return _lsSafeJsonParse(decoded);
    }
    return decoded;
  }
  if (typeof encoded === 'string') {
    if (encoded.length > byteLimit) throw new Error('Live Share pack exceeds maximum decoded size');
    return _lsSafeJsonParse(encoded);
  }
  return encoded;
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
  // Neutralize spreadsheet formula injection (including leading whitespace, pipe, and control chars) when opened in Excel / Google Sheets.
  if (typeof val !== 'number' && /^(?:[\t\r\n\v\f\u00A0\uFEFF ]*[=+\-@|]|[\t\r\n])/.test(str)) str = "'" + str;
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
    const payload = row.payload && typeof row.payload === 'object' && Object.keys(row.payload).length === 1
      ? ('choice' in row.payload ? row.payload.choice : ('answer' in row.payload ? row.payload.answer : row.payload))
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
  const tx = _lsTranslate(options.t);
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
    result.summary = tx('live_share.test_unavailable', 'WebRTC is disabled or unavailable in this browser frame. Use Lesson File fallback.');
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
    result.summary = tx('live_share.test_ready', 'Ready for Live Class Share device testing. This browser passed its local check ({ms} ms). Confirm with a student device on student Wi-Fi.', { ms: result.rttMs });
  } else if (result.dataChannelOk && result.hostCandidate) {
    result.verdict = 'lan_only';
    result.summary = tx('live_share.test_local', 'Direct DataChannel works ({ms} ms) on local Wi-Fi, but STUN was blocked. Same-Wi-Fi rooms may still work; if student Wi-Fi isolates devices, use Lesson File fallback or District TURN.', { ms: result.rttMs });
  } else if (result.dataChannelOk) {
    result.verdict = 'lan_only';
    result.summary = tx('live_share.test_restricted', 'Direct DataChannel works ({ms} ms), but network ICE candidates were restricted. Test with a student device on your school Wi-Fi.', { ms: result.rttMs });
  } else {
    result.verdict = 'blocked';
    result.summary = tx('live_share.test_blocked', 'This browser frame blocked WebRTC DataChannels. Use Lesson File fallback or open AlloFlow outside the sandboxed frame.');
  }
  return result;
}

const _LS_BLOCKED_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const _LS_DELETE_SENTINEL = '__ALLO_LS_DELETE_FIELD__';
const _LS_TEACHER_ONLY_TYPES = new Set([
  'lesson-plan', 'udl-advice', 'alignment-report', 'video-ref',
  'persona', 'persona-reflection', 'persona-summary', 'gemini-bridge', 'socratic-checkin'
]);

const _lsIsStudentSafeResource = (item) => {
  if (!item || typeof item !== 'object' || !item.id) return false;
  if (item.data && typeof item.data === 'object' && item.data.submissionCopy) return false;
  const type = String(item.type || '').trim();
  if (!type) return true;
  if (type === 'lesson-plan') {
    const mode = item.config && item.config.generationInputs && item.config.generationInputs.mode;
    return mode === 'study' || mode === 'family';
  }
  if (_LS_TEACHER_ONLY_TYPES.has(type)) return false;
  return true;
};

const _lsFilterStudentSafeResources = (items, getStudentSafeResources) => {
  const raw = (Array.isArray(items) ? items : []).filter(item => item && typeof item === 'object' && item.id && !(item.data && typeof item.data === 'object' && item.data.submissionCopy));
  if (typeof getStudentSafeResources === 'function') {
    try {
      const filtered = getStudentSafeResources(raw);
      if (Array.isArray(filtered)) {
        return filtered.filter(item => item && item.id && !(item.data && typeof item.data === 'object' && item.data.submissionCopy));
      }
    } catch (_) {}
  }
  return raw.filter(_lsIsStudentSafeResource);
};

const _lsSanitizeDocValue = (value, depth = 0) => {
  if (depth > 16) return null;
  if (value === null || value === undefined) return value;
  if (typeof value === 'function' || typeof value === 'symbol') return undefined;
  if (typeof value !== 'object') return value;
  if (value._methodName === 'deleteField' || value.type === 'delete') return _LS_DELETE_SENTINEL;
  if (value._methodName === 'serverTimestamp' || value.type === 'serverTimestamp') return Date.now();
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) return value.map(v => _lsSanitizeDocValue(v, depth + 1)).filter(v => v !== undefined);
  const out = {};
  for (const key of Object.keys(value)) {
    if (_LS_BLOCKED_KEYS.has(key)) continue;
    const clean = _lsSanitizeDocValue(value[key], depth + 1);
    if (clean !== undefined) out[key] = clean;
  }
  return out;
};

const _lsCloneClean = (value) => {
  const sanitized = _lsSanitizeDocValue(value);
  if (typeof structuredClone === 'function') {
    try { return structuredClone(sanitized); } catch (_) {}
  }
  try { return JSON.parse(JSON.stringify(sanitized)); } catch (_) { return sanitized; }
};

const _lsMergeFirestorePatch = (prev, patch) => {
  const base = (prev && typeof prev === 'object' && !Array.isArray(prev)) ? _lsCloneClean(prev) : {};
  const src = (patch && typeof patch === 'object' && !Array.isArray(patch)) ? _lsSanitizeDocValue(patch) : {};
  const applyInto = (target, obj) => {
    if (!obj || typeof obj !== 'object') return;
    for (const rawKey of Object.keys(obj)) {
      const val = obj[rawKey];
      if (rawKey.includes('.')) {
        const parts = rawKey.split('.').filter(Boolean);
        if (!parts.length || parts.some(seg => _LS_BLOCKED_KEYS.has(seg))) continue;
        let cur = target;
        for (let i = 0; i < parts.length - 1; i += 1) {
          const seg = parts[i];
          if (!cur[seg] || typeof cur[seg] !== 'object' || Array.isArray(cur[seg])) {
            cur[seg] = {};
          }
          cur = cur[seg];
        }
        const leaf = parts[parts.length - 1];
        if (val === _LS_DELETE_SENTINEL) delete cur[leaf];
        else cur[leaf] = val;
      } else {
        if (_LS_BLOCKED_KEYS.has(rawKey)) continue;
        if (val === _LS_DELETE_SENTINEL) {
          delete target[rawKey];
        } else if (val && typeof val === 'object' && !Array.isArray(val) && target[rawKey] && typeof target[rawKey] === 'object' && !Array.isArray(target[rawKey])) {
          applyInto(target[rawKey], val);
        } else {
          target[rawKey] = val;
        }
      }
    }
  };
  applyInto(base, src);
  return base;
};

const _lsScreenPulseTextSafety = (text) => {
  const raw = String(text || '').trim();
  if (!raw) return { flagged: false, crisis: false, result: null };
  try {
    const sel = typeof window !== 'undefined' && window.SelHub;
    if (sel && typeof sel.safeRehearseCheck === 'function') {
      const res = sel.safeRehearseCheck(raw);
      if (res && (res.action === 'crisis' || res.action === 'block' || res.isCrisis)) {
        return { flagged: true, crisis: res.action === 'crisis' || !!res.isCrisis, result: res };
      }
    }
  } catch (_) {}
  try {
    const checker = typeof window !== 'undefined' && ((window.__alloShared && window.__alloShared.SafetyContentChecker) || window.SafetyContentChecker);
    if (checker && typeof checker.check === 'function') {
      const res = checker.check(raw);
      const hit = Array.isArray(res)
        ? res.find((f) => f && (f.severity === 'critical' || f.severity === 'high' || f.category === 'self_harm' || f.isUnsafe || f.flagged))
        : (res && (res.isUnsafe || res.flagged || res.severity === 'critical' || res.severity === 'high') ? res : null);
      if (hit) {
        return { flagged: true, crisis: hit.severity === 'critical' || hit.category === 'self_harm' || !!hit.crisis, result: hit };
      }
    }
  } catch (_) {}
  return { flagged: false, crisis: false, result: null };
};

// ── Unified Single-Channel Session Adapter ──────────────────────────────────
// Mirrors _applyMbSessionAdapter / _applyLanSessionAdapter so Live Polling,
// Live Quiz, hand-raises, and roster sync ride directly on the SINGLE open
// Teacher↔Student WebRTC DataChannel with zero Firebase calls and zero second
// RTCPeerConnection.
function createLiveShareSessionAdapter({ role, code, getDocStore, sendDocEnvelope, subscribeDocEnvelope }) {
  const listeners = new Map(); // path -> Set<fn>
  const cleanCode = String(code || '').toUpperCase();
  const fallbackDocStore = new Map();
  const resolveDocStore = typeof getDocStore === 'function' ? getDocStore : () => fallbackDocStore;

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
    data: () => (data !== undefined && data !== null ? _lsCloneClean(data) : undefined)
  });

  const emitPath = (path) => {
    const store = resolveDocStore();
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
    const store = resolveDocStore();
    if (envelope.op === 'delete') {
      store.delete(envelope.path);
    } else if (envelope.op === 'merge') {
      const prev = store.get(envelope.path);
      store.set(envelope.path, _lsMergeFirestorePatch(prev, envelope.data || {}));
    } else {
      store.set(envelope.path, _lsMergeFirestorePatch({}, envelope.data || {}));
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
    doc(...args) {
      return this.refFromArgs(args);
    },
    collection(...args) {
      return this.colFromArgs(args);
    },
    deleteField() {
      return { _methodName: 'deleteField' };
    },
    serverTimestamp() {
      return { _methodName: 'serverTimestamp' };
    },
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
      const store = resolveDocStore();
      return makeSnap(ref, store.get(ref.path));
    },
    async setDoc(ref, data, opts = {}) {
      const op = opts && opts.merge ? 'merge' : 'set';
      const env = { kind: 'doc', op, path: ref.path, data: _lsCloneClean(data) };
      applyIncomingDoc(env);
      if (typeof sendDocEnvelope === 'function') sendDocEnvelope(env);
    },
    async updateDoc(ref, patch) {
      const env = { kind: 'doc', op: 'merge', path: ref.path, data: _lsCloneClean(patch) };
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
        const store = resolveDocStore();
        const docs = [];
        for (const [k, v] of store.entries()) {
          if (k.startsWith(target.path + '/') && !k.slice(target.path.length + 1).includes('/') && v !== undefined && v !== null) {
            const r = { __alloLiveShareRef: true, path: k, id: k.slice(target.path.length + 1) };
            docs.push(makeSnap(r, v));
          }
        }
        try { callback({ docs, empty: docs.length === 0, size: docs.length, forEach: (cb) => docs.forEach(cb) }); } catch (_) {}
      } else {
        try { callback(makeSnap(target, resolveDocStore().get(target.path))); } catch (_) {}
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

// ── E2EE Handshake Sealing (HKDF-SHA256 + AES-256-GCM) ─────────────────────
// Derives an AES-256-GCM key from the room join secret (never leaving the browsers)
// so SDP offers, answers, and ICE candidates cross upgraded matchmakers as opaque
// ciphertext ('sealed') rather than plaintext connection metadata.
function _lsBytesToB64(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 1) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function _lsB64ToBytes(b64) {
  const bin = atob(String(b64 || ''));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
  return out;
}

function _lsBytesToB64Url(bytes) {
  return _lsBytesToB64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function _lsB64UrlToBytes(b64u) {
  const clean = String(b64u || '').trim();
  if (!clean || !/^[A-Za-z0-9_-]+$/.test(clean)) return null;
  const padded = clean.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (clean.length % 4)) % 4);
  try {
    return _lsB64ToBytes(padded);
  } catch (_) {
    return null;
  }
}

// ── Ephemeral Teacher Identity Authentication (ECDSA P-256) ────────────────
// Binds every teacher signaling handshake (SDP offer / DTLS fingerprint + ICE
// candidates) to an ephemeral teacher-only signing keypair whose 65-byte public
// key travels in the QR #hash (`tk`). Even a malicious student holding the room
// secret who colludes with the relay cannot spoof a teacher offer to classmates.
async function _lsCreateTeacherAuthKeypair(savedJwk = null) {
  try {
    const subtle = typeof crypto !== 'undefined' && crypto && crypto.subtle;
    if (!subtle) return null;
    if (savedJwk && typeof savedJwk === 'object' && savedJwk.kty === 'EC' && savedJwk.crv === 'P-256' && savedJwk.x && savedJwk.y && savedJwk.d) {
      try {
        const privateKey = await subtle.importKey(
          'jwk',
          { kty: 'EC', crv: 'P-256', x: savedJwk.x, y: savedJwk.y, d: savedJwk.d, ext: true },
          { name: 'ECDSA', namedCurve: 'P-256' },
          true,
          ['sign']
        );
        const publicKey = await subtle.importKey(
          'jwk',
          { kty: 'EC', crv: 'P-256', x: savedJwk.x, y: savedJwk.y, ext: true },
          { name: 'ECDSA', namedCurve: 'P-256' },
          true,
          ['verify']
        );
        const rawPub = new Uint8Array(await subtle.exportKey('raw', publicKey));
        if (rawPub.byteLength === 65 && rawPub[0] === 0x04) {
          return {
            privateKey,
            publicKeyB64u: _lsBytesToB64Url(rawPub),
            privateJwk: { kty: 'EC', crv: 'P-256', x: savedJwk.x, y: savedJwk.y, d: savedJwk.d }
          };
        }
      } catch (_) {}
    }
    const pair = await subtle.generateKey(
      { name: 'ECDSA', namedCurve: 'P-256' },
      true,
      ['sign', 'verify']
    );
    const [rawPubBuf, jwk] = await Promise.all([
      subtle.exportKey('raw', pair.publicKey),
      subtle.exportKey('jwk', pair.privateKey)
    ]);
    const rawPub = new Uint8Array(rawPubBuf);
    if (rawPub.byteLength !== 65 || rawPub[0] !== 0x04) return null;
    return {
      privateKey: pair.privateKey,
      publicKeyB64u: _lsBytesToB64Url(rawPub),
      privateJwk: { kty: 'EC', crv: 'P-256', x: jwk.x, y: jwk.y, d: jwk.d }
    };
  } catch (_) {
    return null;
  }
}

async function _lsImportTeacherPublicKey(publicKeyB64u) {
  try {
    const subtle = typeof crypto !== 'undefined' && crypto && crypto.subtle;
    if (!subtle) return null;
    const raw = _lsB64UrlToBytes(publicKeyB64u);
    if (!raw || raw.byteLength !== 65 || raw[0] !== 0x04) return null;
    return await subtle.importKey(
      'raw',
      raw,
      { name: 'ECDSA', namedCurve: 'P-256' },
      false,
      ['verify']
    );
  } catch (_) {
    return null;
  }
}

function _lsTeacherSignalTranscript(code, innerObj) {
  const payload = [
    'alloflow-ls-teacher-auth-v1',
    String(code || '').toUpperCase(),
    String(innerObj && innerObj.type || ''),
    typeof (innerObj && innerObj.sdp) === 'string' ? innerObj.sdp : '',
    typeof (innerObj && innerObj.candidate) === 'string' ? innerObj.candidate : '',
    innerObj && innerObj.sdpMid !== undefined && innerObj.sdpMid !== null ? String(innerObj.sdpMid) : '',
    innerObj && innerObj.sdpMLineIndex !== undefined && innerObj.sdpMLineIndex !== null ? String(innerObj.sdpMLineIndex) : ''
  ].join('|');
  return new TextEncoder().encode(payload);
}

async function _lsSignTeacherSignal(privateKey, code, innerObj) {
  try {
    const subtle = typeof crypto !== 'undefined' && crypto && crypto.subtle;
    if (!subtle || !privateKey || typeof TextEncoder === 'undefined') return '';
    const sigBuf = await subtle.sign(
      { name: 'ECDSA', hash: 'SHA-256' },
      privateKey,
      _lsTeacherSignalTranscript(code, innerObj)
    );
    const sigBytes = new Uint8Array(sigBuf);
    if (sigBytes.byteLength !== 64) return '';
    return _lsBytesToB64Url(sigBytes);
  } catch (_) {
    return '';
  }
}

async function _lsVerifyTeacherSignal(verifyKey, code, innerObj) {
  try {
    const subtle = typeof crypto !== 'undefined' && crypto && crypto.subtle;
    if (!subtle || !verifyKey || !innerObj || typeof innerObj.sig !== 'string' || typeof TextEncoder === 'undefined') return false;
    const sigBytes = _lsB64UrlToBytes(innerObj.sig);
    if (!sigBytes || sigBytes.byteLength !== 64) return false;
    return await subtle.verify(
      { name: 'ECDSA', hash: 'SHA-256' },
      verifyKey,
      sigBytes,
      _lsTeacherSignalTranscript(code, innerObj)
    );
  } catch (_) {
    return false;
  }
}

async function _lsDeriveSignalKey(code, secret) {
  try {
    const subtle = typeof crypto !== 'undefined' && crypto && crypto.subtle;
    if (!subtle || typeof TextEncoder === 'undefined' || !secret) return null;
    const enc = new TextEncoder();
    const baseKey = await subtle.importKey('raw', enc.encode(String(secret)), 'HKDF', false, ['deriveKey']);
    return await subtle.deriveKey(
      {
        name: 'HKDF',
        hash: 'SHA-256',
        salt: enc.encode('alloflow-live-share-salt:' + String(code || '').toUpperCase()),
        info: enc.encode('alloflow-live-share-signal-e2ee-v1')
      },
      baseKey,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  } catch (_) {
    return null;
  }
}

// The relay must never see the join secret or human room code, because both the signaling
// key and the PQ DataChannel key are derived from (code, secret). Both browsers send the
// relay a domain-separated one-way auth hash and an opaque `b_...` room bucket instead, so
// the relay can route and admit students without being able to derive any encryption key.
async function _lsDeriveRelayToken(code, secret) {
  try {
    const subtle = typeof crypto !== 'undefined' && crypto && crypto.subtle;
    if (!subtle || typeof TextEncoder === 'undefined' || !secret) return '';
    const normCode = String(code || '').toUpperCase();
    const digest = await subtle.digest(
      'SHA-256',
      new TextEncoder().encode('alloflow-live-share-relay-auth-v1:' + normCode + ':' + String(secret))
    );
    return _lsBytesToB64(new Uint8Array(digest)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch (_) {
    return '';
  }
}

async function _lsDeriveRelayRoom(code, secret) {
  try {
    const subtle = typeof crypto !== 'undefined' && crypto && crypto.subtle;
    if (!subtle || typeof TextEncoder === 'undefined' || !code || !secret) return '';
    const normCode = String(code || '').toUpperCase();
    const digest = await subtle.digest(
      'SHA-256',
      new TextEncoder().encode('alloflow-live-share-room-bucket-v1:' + normCode + ':' + String(secret))
    );
    const b64u = _lsBytesToB64(new Uint8Array(digest)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return 'b_' + b64u.slice(0, 32);
  } catch (_) {
    return '';
  }
}

const _LS_HANDSHAKE_TYPES = { offer: true, answer: true, candidate: true };

async function _lsSealSignalPayload(keyPromise, code, obj, senderRole, teacherAuthPromise = null) {
  try {
    const key = await keyPromise;
    const subtle = typeof crypto !== 'undefined' && crypto && crypto.subtle;
    if (!key || !subtle || typeof TextEncoder === 'undefined') return null;
    const iv = new Uint8Array(12);
    crypto.getRandomValues(iv);
    const roleTag = senderRole === 'teacher' ? 't' : 's';
    const inner = { type: obj.type, r: roleTag };
    if (typeof obj.sdp === 'string') inner.sdp = obj.sdp;
    if (typeof obj.candidate === 'string') inner.candidate = obj.candidate;
    if (obj.sdpMid !== undefined) inner.sdpMid = obj.sdpMid;
    if (obj.sdpMLineIndex !== undefined) inner.sdpMLineIndex = obj.sdpMLineIndex;
    if (senderRole === 'teacher' && teacherAuthPromise) {
      const auth = await teacherAuthPromise;
      const signKey = auth && auth.privateKey ? auth.privateKey : auth;
      const sig = await _lsSignTeacherSignal(signKey, code, inner);
      if (!sig) return null;
      inner.sig = sig;
    }
    const enc = new TextEncoder();
    const aad = enc.encode('alloflow-ls-sig:' + String(code || '').toUpperCase() + ':' + roleTag);
    const ctBuf = await subtle.encrypt(
      { name: 'AES-GCM', iv, additionalData: aad },
      key,
      enc.encode(JSON.stringify(inner))
    );
    const out = { type: 'sealed', v: 1, iv: _lsBytesToB64(iv), ct: _lsBytesToB64(new Uint8Array(ctBuf)) };
    if (obj.to) out.to = obj.to;
    return out;
  } catch (_) {
    return null;
  }
}

async function _lsUnsealSignalPayload(keyPromise, code, msg, expectedSenderRole, teacherVerifyKeyPromise = null) {
  try {
    if (!msg || msg.type !== 'sealed' || typeof msg.ct !== 'string' || typeof msg.iv !== 'string') return null;
    const key = await keyPromise;
    const subtle = typeof crypto !== 'undefined' && crypto && crypto.subtle;
    if (!key || !subtle || typeof TextEncoder === 'undefined' || typeof TextDecoder === 'undefined') return null;
    const expectedRoleTag = expectedSenderRole === 'teacher' ? 't' : 's';
    const enc = new TextEncoder();
    const aad = enc.encode('alloflow-ls-sig:' + String(code || '').toUpperCase() + ':' + expectedRoleTag);
    const plainBuf = await subtle.decrypt(
      { name: 'AES-GCM', iv: _lsB64ToBytes(msg.iv), additionalData: aad },
      key,
      _lsB64ToBytes(msg.ct)
    );
    const inner = _lsSafeJsonParse(new TextDecoder().decode(plainBuf));
    if (!inner || typeof inner !== 'object') return null;
    if (inner.type !== 'offer' && inner.type !== 'answer' && inner.type !== 'candidate') return null;
    // Refuse a handshake bounced back at its own sender (only the other side can send to us).
    if (inner.r !== expectedRoleTag) return null;
    if (expectedSenderRole === 'teacher' && teacherVerifyKeyPromise) {
      const verifyKey = await teacherVerifyKeyPromise;
      if (!verifyKey) return null;
      const verified = await _lsVerifyTeacherSignal(verifyKey, code, inner);
      if (!verified) return null;
    }
    const out = { type: inner.type, from: msg.from };
    if (typeof inner.sdp === 'string') out.sdp = inner.sdp;
    if (typeof inner.candidate === 'string') out.candidate = inner.candidate;
    if (inner.sdpMid !== undefined) out.sdpMid = inner.sdpMid;
    if (inner.sdpMLineIndex !== undefined) out.sdpMLineIndex = inner.sdpMLineIndex;
    return out;
  } catch (_) {
    return null;
  }
}

// ── Post-Quantum Application-Layer DataChannel E2EE (HKDF-SHA256 + AES-256-GCM) ──
// Wraps every WebRTC DataChannel message under an AES-256-GCM key derived from
// the out-of-band QR #hash secret (258 bits), giving browser-independent
// post-quantum confidentiality even if a browser's WebRTC DTLS falls back to
// classical ECDHE. Direction-bound AAD ('t2s' / 's2t') blocks reflection.
async function _lsDeriveDataKey(code, secret) {
  try {
    const subtle = typeof crypto !== 'undefined' && crypto && crypto.subtle;
    if (!subtle || typeof TextEncoder === 'undefined' || !secret) return null;
    const enc = new TextEncoder();
    const baseKey = await subtle.importKey('raw', enc.encode(String(secret)), 'HKDF', false, ['deriveKey']);
    return await subtle.deriveKey(
      {
        name: 'HKDF',
        hash: 'SHA-256',
        salt: enc.encode('alloflow-live-share-dc-salt:' + String(code || '').toUpperCase()),
        info: enc.encode('alloflow-live-share-dc-e2ee-v1')
      },
      baseKey,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  } catch (_) {
    return null;
  }
}

async function _lsSealDataPayload(keyPromise, code, dir, obj) {
  try {
    const key = await keyPromise;
    const subtle = typeof crypto !== 'undefined' && crypto && crypto.subtle;
    if (!key || !subtle || typeof TextEncoder === 'undefined') return null;
    const iv = new Uint8Array(12);
    crypto.getRandomValues(iv);
    const enc = new TextEncoder();
    const aad = enc.encode('AlloFlow|live-share-dc|v1|' + String(code || '').toUpperCase() + '|' + dir);
    const ctBuf = await subtle.encrypt(
      { name: 'AES-GCM', iv, tagLength: 128, additionalData: aad },
      key,
      enc.encode(JSON.stringify(obj))
    );
    return { kind: 'pqc-sealed', v: 1, iv: _lsBytesToB64(iv), ct: _lsBytesToB64(new Uint8Array(ctBuf)) };
  } catch (_) {
    return null;
  }
}

async function _lsUnsealDataPayload(keyPromise, code, expectedDir, msg) {
  try {
    if (!msg || msg.kind !== 'pqc-sealed' || msg.v !== 1 || typeof msg.ct !== 'string' || typeof msg.iv !== 'string') return null;
    const key = await keyPromise;
    const subtle = typeof crypto !== 'undefined' && crypto && crypto.subtle;
    if (!key || !subtle || typeof TextEncoder === 'undefined' || typeof TextDecoder === 'undefined') return null;
    const iv = _lsB64ToBytes(msg.iv);
    if (iv.byteLength !== 12) return null;
    const enc = new TextEncoder();
    const aad = enc.encode('AlloFlow|live-share-dc|v1|' + String(code || '').toUpperCase() + '|' + expectedDir);
    const plainBuf = await subtle.decrypt(
      { name: 'AES-GCM', iv, tagLength: 128, additionalData: aad },
      key,
      _lsB64ToBytes(msg.ct)
    );
    const inner = _lsSafeJsonParse(new TextDecoder().decode(plainBuf));
    return (inner && typeof inner === 'object' && !Array.isArray(inner)) ? inner : null;
  } catch (_) {
    return null;
  }
}

// ── HTTPS Long-Poll Signaling Shim (Gemini Canvas & WS-Blocked Firewalls) ──
// Implements the subset of the WebSocket interface used by Teacher Hub and
// Student Client over regular HTTPS fetch() against /signal/open, /signal/poll,
// and /signal/send on the same zero-storage Live Share matchmaker Worker.
// Uses queryless POST JSON bodies by default (zero secrets in URLs), with automatic
// v1 query-parameter fallback when talking to an un-upgraded Worker.
function _lsWsUrlToHttpOrigin(wsUrl) {
  try {
    const u = new URL(String(wsUrl || ''));
    u.protocol = u.protocol === 'ws:' ? 'http:' : 'https:';
    return { origin: u.origin, params: u.searchParams };
  } catch (_) {
    return null;
  }
}

function createLiveShareHttpSignalSocket(wsUrl, { fetchImpl = (typeof fetch === 'function' ? fetch.bind(globalThis) : null), pollWaitMs = 20000 } = {}) {
  const parsed = _lsWsUrlToHttpOrigin(wsUrl);
  let closed = false;
  let pollController = null;
  let peerId = '';
  let hostToken = parsed ? (parsed.params.get('hostToken') || '') : '';
  let usePostBodyMode = true;
  let sendChain = Promise.resolve();
  const pendingSends = [];

  const sock = {
    readyState: 0, // 0=CONNECTING, 1=OPEN, 2=CLOSING, 3=CLOSED
    transport: 'http',
    onmessage: null,
    onerror: null,
    onclose: null,
    send(raw) {
      if (closed || sock.readyState >= 2) return;
      const body = String(raw || '');
      if (sock.readyState === 0) {
        pendingSends.push(body);
        return;
      }
      enqueueSend(body, true);
    },
    close() {
      if (closed) return;
      closed = true;
      sock.readyState = 3;
      try { if (pollController) pollController.abort(); } catch (_) {}
      pollController = null;
    }
  };

  if (!parsed || typeof fetchImpl !== 'function') {
    queueMicrotask(() => {
      if (closed) return;
      sock.readyState = 3;
      try { if (typeof sock.onerror === 'function') sock.onerror(new Error('HTTP signaling unavailable')); } catch (_) {}
      try { if (typeof sock.onclose === 'function') sock.onclose({ code: 1006, reason: 'http_unavailable' }); } catch (_) {}
    });
    return sock;
  }

  const room = parsed.params.get('room') || '';
  const role = parsed.params.get('role') || '';
  const secret = parsed.params.get('secret') || '';

  const buildAuthPayload = (extra = {}) => {
    const payload = { room, role, secret };
    if (hostToken) payload.hostToken = hostToken;
    if (peerId && role === 'student') payload.peerId = peerId;
    for (const [k, v] of Object.entries(extra)) {
      if (v !== undefined && v !== null && v !== '') payload[k] = v;
    }
    return payload;
  };

  const buildLegacyEndpoint = (path, extra = {}) => {
    const u = new URL(path, parsed.origin);
    u.searchParams.set('room', room);
    u.searchParams.set('role', role);
    u.searchParams.set('secret', secret);
    if (hostToken) u.searchParams.set('hostToken', hostToken);
    if (peerId && role === 'student') u.searchParams.set('peerId', peerId);
    for (const [k, v] of Object.entries(extra)) {
      if (v !== undefined && v !== null && v !== '') u.searchParams.set(k, String(v));
    }
    return u.toString();
  };

  const enqueueSend = (body, allowAfterClose = false) => {
    sendChain = sendChain.then(async () => {
      if (closed && !allowAfterClose) return;
      try {
        if (usePostBodyMode) {
          await fetchImpl(new URL('/signal/send', parsed.origin).toString(), {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(buildAuthPayload({ envelope: body })),
            cache: 'no-store'
          });
        } else {
          await fetchImpl(buildLegacyEndpoint('/signal/send'), {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body,
            cache: 'no-store'
          });
        }
      } catch (_) {}
    });
  };

  const runPollLoop = async () => {
    let consecutiveErrors = 0;
    while (!closed && sock.readyState === 1) {
      try {
        pollController = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const resp = usePostBodyMode
          ? await fetchImpl(new URL('/signal/poll', parsed.origin).toString(), {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify(buildAuthPayload({ waitMs: pollWaitMs })),
              cache: 'no-store',
              signal: pollController ? pollController.signal : undefined
            })
          : await fetchImpl(buildLegacyEndpoint('/signal/poll', { waitMs: pollWaitMs }), {
              method: 'GET',
              cache: 'no-store',
              signal: pollController ? pollController.signal : undefined
            });
        pollController = null;
        if (closed) return;
        if (!resp || !resp.ok) {
          if (resp && (resp.status === 403 || resp.status === 404 || resp.status === 410)) {
            closed = true;
            sock.readyState = 3;
            try { if (typeof sock.onclose === 'function') sock.onclose({ code: 1000, reason: 'http_' + resp.status }); } catch (_) {}
            return;
          }
          throw new Error('poll_status_' + (resp ? resp.status : '0'));
        }
        consecutiveErrors = 0;
        const payload = await resp.json();
        const msgs = Array.isArray(payload && payload.messages) ? payload.messages : [];
        for (const msg of msgs) {
          if (closed) return;
          try { if (typeof sock.onmessage === 'function') sock.onmessage({ data: JSON.stringify(msg) }); } catch (_) {}
        }
        if (payload && payload.closed) {
          closed = true;
          sock.readyState = 3;
          try { if (typeof sock.onclose === 'function') sock.onclose({ code: 1000, reason: 'session_closed' }); } catch (_) {}
          return;
        }
      } catch (_) {
        pollController = null;
        if (closed) return;
        consecutiveErrors += 1;
        if (consecutiveErrors >= 3) {
          closed = true;
          sock.readyState = 3;
          try { if (typeof sock.onclose === 'function') sock.onclose({ code: 1006, reason: 'poll_failed' }); } catch (_) {}
          return;
        }
        await new Promise((r) => setTimeout(r, 1000 * consecutiveErrors));
      }
    }
  };

  (async () => {
    try {
      let resp = await fetchImpl(new URL('/signal/open', parsed.origin).toString(), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(buildAuthPayload()),
        cache: 'no-store'
      });
      if (closed) return;
      // Seamless backwards compatibility with v1 Workers expecting query params.
      if (resp && (resp.status === 400 || resp.status === 405)) {
        usePostBodyMode = false;
        resp = await fetchImpl(buildLegacyEndpoint('/signal/open'), {
          method: 'POST',
          cache: 'no-store'
        });
      }
      if (closed) return;
      if (!resp || !resp.ok) {
        closed = true;
        sock.readyState = 3;
        try { if (typeof sock.onerror === 'function') sock.onerror(new Error('open_failed_' + (resp ? resp.status : '0'))); } catch (_) {}
        try { if (typeof sock.onclose === 'function') sock.onclose({ code: 1006, reason: 'open_failed' }); } catch (_) {}
        return;
      }
      const welcome = await resp.json();
      if (closed) return;
      if (welcome && welcome.hostToken) hostToken = String(welcome.hostToken);
      if (welcome && welcome.peerId) peerId = String(welcome.peerId);
      sock.readyState = 1;
      try { if (typeof sock.onmessage === 'function') sock.onmessage({ data: JSON.stringify(welcome) }); } catch (_) {}
      while (pendingSends.length && !closed) {
        enqueueSend(pendingSends.shift());
      }
      runPollLoop();
    } catch (err) {
      if (closed) return;
      closed = true;
      sock.readyState = 3;
      try { if (typeof sock.onerror === 'function') sock.onerror(err); } catch (_) {}
      try { if (typeof sock.onclose === 'function') sock.onclose({ code: 1006, reason: 'open_error' }); } catch (_) {}
    }
  })();

  return sock;
}

// ── Teacher P2P Hub Engine ──────────────────────────────────────────────────
function createLiveShareTeacherHub(options = {}) {
  const tx = _lsTranslate(options.t);
  const {
    code = generateLiveShareCode(),
    secret = generateLiveShareSecret(),
    pin = '',
    allowFirstNames = false,
    matchmakerUrl = getStoredLiveShareMatchmakerUrl(),
    rtcConfig = getLiveShareRtcConfig(),
    WebSocketImpl = (typeof WebSocket !== 'undefined' ? WebSocket : null),
    fetchImpl = (typeof fetch === 'function' ? fetch.bind(globalThis) : null),
    RTCPeerConnectionImpl = (typeof RTCPeerConnection !== 'undefined' ? RTCPeerConnection : null),
    encodePack = _lsDefaultEncodePack,
    splitChunks = _lsDefaultSplitChunks,
    drainSend = _lsDefaultDrainSend,
    fanoutConcurrency = LIVE_SHARE_FANOUT_CONCURRENCY,
    registerGlobalAdapter = true,
    persistSession = true,
    initialHostToken = '',
    initialTeacherAuthJwk = null,
    reconnectBaseMs = 1200,
    onStateChange = () => {},
    onResponse = () => {},
    onSafetyFlag = null,
    getStudentSafeResources = null
  } = options;

  let ws = null;
  let useHttpSignalFallback = false;
  let signalTransport = 'ws';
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
  let attentionPaused = false;
  let attentionMessage = 'Eyes up — teacher is speaking';
  let followTeacher = false;
  let lastFocusedResourceId = '';
  let roomLocked = false;
  let activeTimer = null; // { endsAt, label }
  let groupSeq = 1;
  let activeGroupWorkspace = null;

  const LIVE_SHARE_DEFAULT_WORKSPACE_COLUMNS = ['Ideas', 'Evidence', 'Draft Response'];
  const LIVE_SHARE_MAX_GROUPS = 16;
  const LIVE_SHARE_MAX_CARDS_PER_GROUP = 40;
  const LIVE_SHARE_MAX_CARD_CHARS = 280;
  const LIVE_SHARE_MAX_DRAFT_CHARS = 1200;

  const peers = new Map(); // peerId -> peer record
  const groups = new Map(); // groupId -> { id, name, color, resourceId, resourceTitle, lastPushedRecord, workspaceLocked }
  const peerGroupByCodename = new Map(); // normalized codename -> groupId (survives tab refresh/reconnect!)
  const workspaceOpRates = new Map(); // peerId -> recent op timestamps
  const docStore = new Map(); // path -> value (RAM only!)
  const teacherDocStore = new Map(); // path -> teacher-authored value only (sole source for late-joiner replay)
  const studentDocOwners = new Map(); // student-subcollection path -> owning peerId
  const STUDENT_WRITABLE_SUBCOLLECTIONS = new Set(['boardAnswers', 'studentProgress', 'arcadeSubmissions', 'responses', 'submissions', 'participants']);
  const responses = []; // RAM only until teacher exports or clears!
  const sentResources = []; // latest pushed resources for late joiners
  const docListeners = new Set();

  const _lsNormCodenameKey = (name) => String(name || '').trim().toLowerCase();

  const getGroupMembers = (groupId) => {
    if (!groupId) return [];
    const list = [];
    for (const p of peers.values()) {
      if (p.verified && p.groupId === groupId) {
        list.push({ peerId: p.peerId, codename: p.codename || 'Learner' });
      }
    }
    return list;
  };

  const buildGroupSummaries = () => Array.from(groups.values()).map((g) => {
    const members = getGroupMembers(g.id);
    return {
      id: g.id,
      name: g.name,
      color: g.color,
      resourceId: g.resourceId || '',
      resourceTitle: g.resourceTitle || '',
      memberCount: members.length,
      members,
      workspaceLocked: Boolean(g.workspaceLocked)
    };
  });

  const ensureWorkspaceBoard = (groupId) => {
    if (!activeGroupWorkspace || !groupId) return null;
    let board = activeGroupWorkspace.boards.get(groupId);
    if (!board) {
      board = { cards: [], draft: '', draftAuthor: '', draftAt: 0, submittedAt: 0, submittedBy: '', resourceId: activeGroupWorkspace.resourceId || '', resourceTitle: activeGroupWorkspace.resourceTitle || '' };
      activeGroupWorkspace.boards.set(groupId, board);
    }
    return board;
  };

  const buildGroupWorkspaceForPeer = (groupId) => {
    if (!activeGroupWorkspace || !groupId) return null;
    const g = groups.get(groupId);
    if (!g) return null;
    const board = ensureWorkspaceBoard(groupId);
    const members = getGroupMembers(groupId).map(m => m.codename);
    return {
      id: activeGroupWorkspace.id,
      prompt: activeGroupWorkspace.prompt,
      resourceId: board.resourceId || '',
      resourceTitle: board.resourceTitle || '',
      columns: activeGroupWorkspace.columns.slice(),
      groupId: g.id,
      groupName: g.name,
      groupColor: g.color,
      members,
      locked: Boolean(activeGroupWorkspace.locked || g.workspaceLocked),
      cards: board.cards
        .filter(c => !c.quarantined)
        .map(c => ({
          id: c.id,
          column: c.column,
          text: c.text,
          author: c.author,
          at: c.at,
          votes: c.votes.slice()
        })),
      draft: board.draft,
      draftAuthor: board.draftAuthor,
      draftAt: board.draftAt,
      submittedAt: board.submittedAt,
      submittedBy: board.submittedBy
    };
  };

  const buildGroupWorkspaceTeacherSnapshot = () => {
    if (!activeGroupWorkspace) return null;
    const groupBoards = Array.from(groups.values()).map((g) => {
      const board = ensureWorkspaceBoard(g.id);
      const members = getGroupMembers(g.id);
      return {
        groupId: g.id,
        groupName: g.name,
        color: g.color,
        locked: Boolean(activeGroupWorkspace.locked || g.workspaceLocked),
        groupLocked: Boolean(g.workspaceLocked),
        memberCount: members.length,
        members: members.map(m => m.codename),
        resourceId: board.resourceId || '',
        resourceTitle: board.resourceTitle || '',
        cards: board.cards.map(c => ({
          id: c.id,
          column: c.column,
          text: c.text,
          author: c.author,
          at: c.at,
          votes: c.votes.slice(),
          quarantined: Boolean(c.quarantined)
        })),
        draft: board.draft,
        draftAuthor: board.draftAuthor,
        draftAt: board.draftAt,
        submittedAt: board.submittedAt,
        submittedBy: board.submittedBy
      };
    });
    return {
      id: activeGroupWorkspace.id,
      prompt: activeGroupWorkspace.prompt,
      resourceId: activeGroupWorkspace.resourceId || '',
      resourceTitle: activeGroupWorkspace.resourceTitle || '',
      columns: activeGroupWorkspace.columns.slice(),
      locked: Boolean(activeGroupWorkspace.locked),
      submittedCount: groupBoards.filter(b => b.submittedAt > 0).length,
      groups: groupBoards
    };
  };

  const sendGroupAssignmentToPeer = (peer) => {
    if (!peer || !peer.verified || !peer.dc || peer.dc.readyState !== 'open') return;
    const g = peer.groupId ? groups.get(peer.groupId) : null;
    const members = g ? getGroupMembers(g.id).map(m => m.codename) : [];
    sendToPeer(peer, {
      kind: 'group-assigned',
      groupId: g ? g.id : '',
      groupName: g ? g.name : '',
      groupColor: g ? g.color : '',
      members
    });
  };

  const syncGroupMembershipPeers = (groupIds) => {
    const idSet = new Set((Array.isArray(groupIds) ? groupIds : [groupIds]).filter(Boolean));
    for (const p of peers.values()) {
      if (p.verified && p.groupId && idSet.has(p.groupId)) {
        sendGroupAssignmentToPeer(p);
      }
    }
  };

  const broadcastGroupWorkspaceToGroup = (groupId) => {
    if (!activeGroupWorkspace || !groupId || !groups.has(groupId)) return;
    const payload = buildGroupWorkspaceForPeer(groupId);
    if (!payload) return;
    for (const p of peers.values()) {
      if (p.verified && p.groupId === groupId && p.dc && p.dc.readyState === 'open') {
        sendToPeer(p, { kind: 'group-workspace-state', workspace: payload });
      }
    }
  };

  const buildPulseSnapshot = () => {
    if (!activePulse) return null;
    const isText = activePulse.responseType === 'text';
    const counts = {};
    const countsByIndex = !isText ? activePulse.options.map(() => 0) : [];
    if (!isText) {
      for (const opt of activePulse.options) counts[opt] = 0;
    }
    const replies = [];
    for (const [peerId, rec] of activePulse.replies.entries()) {
      const optIdx = !isText
        ? (Number.isInteger(rec.optionIndex) && rec.optionIndex >= 0 && rec.optionIndex < activePulse.options.length
          ? rec.optionIndex
          : activePulse.options.indexOf(rec.choice))
        : -1;
      if (!isText && optIdx >= 0) {
        countsByIndex[optIdx] += 1;
        const canonicalOpt = activePulse.options[optIdx];
        counts[canonicalOpt] = (counts[canonicalOpt] || 0) + 1;
      } else if (!isText && rec.choice in counts) {
        counts[rec.choice] += 1;
      }
      replies.push({
        peerId,
        codename: rec.codename,
        choice: rec.choice,
        optionIndex: optIdx,
        at: rec.at,
        safetyFlag: !!rec.safetyFlag,
        quarantined: !!rec.quarantined
      });
    }
    return {
      id: activePulse.id,
      presetId: activePulse.presetId || '',
      question: activePulse.question,
      questionKey: activePulse.questionKey || '',
      responseType: isText ? 'text' : 'choice',
      options: activePulse.options.slice(),
      optionKeys: Array.isArray(activePulse.optionKeys) ? activePulse.optionKeys.slice() : [],
      counts,
      countsByIndex,
      totalReplies: replies.length,
      replies
    };
  };

  const snapshot = () => ({
    code,
    secret,
    teacherPublicKey,
    pin,
    allowFirstNames,
    matchmakerUrl,
    signalTransport,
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
      needsMoreTime: !!p.needsMoreTime,
      answerCount: p.answerCount || 0,
      lastResourceTitle: p.lastResourceTitle || '',
      groupId: p.groupId || '',
      verified: !!p.verified,
      joinedAt: p.joinedAt
    })),
    groups: buildGroupSummaries(),
    activeGroupWorkspace: buildGroupWorkspaceTeacherSnapshot(),
    responses: responses.slice(),
    resourceCount: sentResources.length,
    sentResourceIds: sentResources.map(r => r.item.id),
    activePulse: buildPulseSnapshot(),
    attentionPaused,
    attentionMessage,
    followTeacher,
    roomLocked,
    activeTimer: activeTimer ? { ...activeTimer } : null
  });

  const notify = () => {
    try { onStateChange(snapshot()); } catch (_) {}
  };

  // Handshakes are ALWAYS sealed and teacher-signed. The relay cannot switch this off,
  // never receives the join secret or plain room code, and any handshake that fails to seal
  // or sign is dropped.
  const signalKeyPromise = _lsDeriveSignalKey(code, secret);
  const dataKeyPromise = _lsDeriveDataKey(code, secret);
  const relayTokenPromise = _lsDeriveRelayToken(code, secret);
  const relayRoomPromise = _lsDeriveRelayRoom(code, secret);
  const teacherAuthPromise = _lsCreateTeacherAuthKeypair(initialTeacherAuthJwk);
  let relayToken = '';
  let relayRoom = '';
  let districtIcePromise = null, districtTurn = false, renewIceAt = 0;
  let teacherPublicKey = '';
  let teacherAuthJwk = null;
  let signalSendChain = Promise.resolve();
  let signalRecvChain = Promise.resolve();

  const sendSignal = (obj) => {
    if (!ws || ws.readyState !== 1) return false;
    const targetWs = ws;
    if (obj && _LS_HANDSHAKE_TYPES[obj.type]) {
      signalSendChain = signalSendChain.catch(() => {}).then(async () => {
        const sealed = await _lsSealSignalPayload(signalKeyPromise, code, obj, 'teacher', teacherAuthPromise);
        if (!sealed) {
          lastError = tx('live_share.hub_setup', 'This browser could not encrypt the connection setup, so it was not sent.');
          notify();
          return;
        }
        if (targetWs !== ws || !ws || ws.readyState !== 1) return;
        try { ws.send(JSON.stringify(sealed)); } catch (_) {}
      });
      return true;
    }
    signalSendChain = signalSendChain.catch(() => {}).then(() => {
      if (targetWs !== ws || !ws || ws.readyState !== 1) return;
      try { ws.send(JSON.stringify(obj)); } catch (_) {}
    });
    return true;
  };

  const sendToPeer = (peer, obj) => {
    if (!peer || peer._closing || !peer.dc || peer.dc.readyState !== 'open') return false;
    const targetDc = peer.dc;
    const prev = peer._sendChain || Promise.resolve();
    peer._sendChain = prev.catch(() => {}).then(async () => {
      if (!targetDc || targetDc.readyState !== 'open') return;
      const key = await dataKeyPromise;
      const wire = key ? await _lsSealDataPayload(dataKeyPromise, code, 't2s', obj) : obj;
      if (key && !wire) return;
      if (!targetDc || targetDc.readyState !== 'open') return;
      try { targetDc.send(JSON.stringify(wire)); } catch (_) {}
    });
    return true;
  };

  const broadcastDoc = (envelope) => {
    // Track teacher-authored writes separately so late joiners ONLY receive
    // authoritative teacher documents and never student-supplied doc payloads.
    if (envelope && typeof envelope.path === 'string') {
      if (envelope.op === 'delete') {
        teacherDocStore.delete(envelope.path);
      } else if (envelope.op === 'merge') {
        const prev = teacherDocStore.get(envelope.path);
        teacherDocStore.set(envelope.path, _lsMergeFirestorePatch(prev, envelope.data || {}));
      } else {
        teacherDocStore.set(envelope.path, _lsMergeFirestorePatch({}, envelope.data || {}));
      }
    }
    for (const peer of peers.values()) {
      if (peer.verified && peer.dc && peer.dc.readyState === 'open') {
        sendToPeer(peer, envelope);
      }
    }
  };

  const validateStudentDocEnvelope = (peer, msg) => {
    if (!peer || !peer.verified || !msg || typeof msg.path !== 'string') return null;
    const normPath = msg.path.replace(/^\/+|\/+$/g, '');
    if (!normPath || normPath.includes('..')) return null;
    const activeCode = String(code || '').toUpperCase();
    // Case A: student-owned subcollection under THIS active session (never root sessions/{code} or boardHost).
    const sessMatch = /^sessions\/([^/]+)\/([A-Za-z0-9_-]+)\/([A-Za-z0-9_.:-]+)$/.exec(normPath);
    if (sessMatch) {
      if (msg.op !== 'set' && msg.op !== 'merge') return null; // Students may never delete session docs.
      if (!msg.data || typeof msg.data !== 'object' || Array.isArray(msg.data)) return null;
      const [, pathCode, subcol] = sessMatch;
      if (String(pathCode || '').toUpperCase() !== activeCode) return null;
      if (!STUDENT_WRITABLE_SUBCOLLECTIONS.has(subcol)) return null;
      if (teacherDocStore.has(normPath)) return null;
      const existingOwner = studentDocOwners.get(normPath);
      if (existingOwner && existingOwner !== peer.peerId) return null;
      studentDocOwners.set(normPath, peer.peerId);
      return {
        kind: 'doc',
        op: msg.op,
        path: normPath,
        data: Object.assign({}, msg.data, { _peerId: peer.peerId, _codename: peer.codename })
      };
    }
    // Case B: student's own peer signaling document for Live Polling / Quiz / Pictionary.
    const sigMatch = /^(?:quiz-|pictionary-)?signaling\/([^/]+)\/peers\/([A-Za-z0-9_.:-]+)$/.exec(normPath);
    if (sigMatch) {
      const [, pathCode] = sigMatch;
      if (String(pathCode || '').toUpperCase() !== activeCode) return null;
      if (teacherDocStore.has(normPath)) return null;
      const existingOwner = studentDocOwners.get(normPath);
      if (existingOwner && existingOwner !== peer.peerId) return null;
      if (msg.op === 'delete') {
        if (existingOwner !== peer.peerId) return null;
        studentDocOwners.delete(normPath);
        return { kind: 'doc', op: 'delete', path: normPath };
      }
      if (msg.op !== 'set' && msg.op !== 'merge') return null;
      if (!msg.data || typeof msg.data !== 'object' || Array.isArray(msg.data)) return null;
      studentDocOwners.set(normPath, peer.peerId);
      return {
        kind: 'doc',
        op: msg.op,
        path: normPath,
        data: Object.assign({}, msg.data, { _peerId: peer.peerId, _codename: peer.codename })
      };
    }
    return null;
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
    const prev = peer._recvChain || Promise.resolve();
    peer._recvChain = prev.catch(() => {}).then(async () => {
      let msg;
      try {
        msg = JSON.parse(String(raw || ''), (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v));
      } catch (_) { return; }
      if (!msg || typeof msg !== 'object') return;
      const dataKey = await dataKeyPromise;
      if (dataKey) {
        if (msg.kind !== 'pqc-sealed') return;
        msg = await _lsUnsealDataPayload(dataKeyPromise, code, 's2t', msg);
        if (!msg) return;
      } else if (msg.kind === 'pqc-sealed') {
        return;
      }
      _processPeerDataMessage(peer, msg);
    });
  };

  const sendTimerToPeer = peer => sendToPeer(peer, {
    kind: 'timer', ...(activeTimer || { endsAt: 0, label: '' }), sentAt: Date.now()
  });

  const _processPeerDataMessage = (peer, msg) => {

    if (msg.kind === 'hello') {
      if (roomLocked && !peer.verified) {
        sendToPeer(peer, { kind: 'kicked', reason: 'room_locked' });
        removePeer(peer.peerId, 'room_locked');
        return;
      }
      if (pin && String(msg.pin || '').trim() !== String(pin)) {
        sendToPeer(peer, { kind: 'pin-rejected' });
        removePeer(peer.peerId, 'wrong_pin');
        return;
      }
      const rawName = String(msg.codename || '').trim().slice(0, 48);
      peer.codename = rawName || 'Learner';
      peer.verified = true;
      peer.state = 'open';
      const restoredGroupId = peerGroupByCodename.get(_lsNormCodenameKey(peer.codename)) || '';
      peer.groupId = restoredGroupId && groups.has(restoredGroupId) ? restoredGroupId : '';
      // Prune any stale closed/disconnected ghost peer left behind if this student refreshed their tab.
      for (const [otherId, other] of peers.entries()) {
        if (otherId !== peer.peerId && other.codename === peer.codename && other.state !== 'open') {
          if (other.closeTimer) { clearTimeout(other.closeTimer); other.closeTimer = null; }
          try { other.dc && other.dc.close(); } catch (_) {}
          try { other.pc && other.pc.close(); } catch (_) {}
          peers.delete(otherId);
        }
      }
      sendToPeer(peer, { kind: 'welcome-p2p', code, codename: peer.codename, allowFirstNames });
      if (peer.groupId) {
        syncGroupMembershipPeers([peer.groupId]);
        if (activeGroupWorkspace) broadcastGroupWorkspaceToGroup(peer.groupId);
      }
      // Sync ONLY authoritative teacher-authored session docs to newly verified student.
      for (const [path, data] of teacherDocStore.entries()) {
        sendToPeer(peer, { kind: 'doc', op: 'set', path, data });
      }
      // Send active Quick Pulse to late joiner if one is open.
      if (activePulse) {
        const latePulseMsg = {
          kind: 'pulse-open',
          id: activePulse.id,
          question: activePulse.question,
          responseType: activePulse.responseType || 'choice',
          options: activePulse.options
        };
        if (activePulse.presetId) latePulseMsg.presetId = activePulse.presetId;
        if (activePulse.questionKey) latePulseMsg.questionKey = activePulse.questionKey;
        if (Array.isArray(activePulse.optionKeys) && activePulse.optionKeys.length === activePulse.options.length) {
          latePulseMsg.optionKeys = activePulse.optionKeys;
        }
        sendToPeer(peer, latePulseMsg);
      }
      // Sync active Eyes-Up pause screen to late joiner if teacher currently has screens paused.
      if (attentionPaused) {
        sendToPeer(peer, { kind: 'attention', paused: true, message: attentionMessage });
      }
      // Sync Follow-Teacher screen lock to late joiner if enabled.
      if (followTeacher) {
        sendToPeer(peer, { kind: 'follow-teacher', enabled: true, activeResourceId: lastFocusedResourceId });
      }
      // Sync active classroom countdown timer to late joiner if still running.
      if (activeTimer && (activeTimer.paused || activeTimer.endsAt > Date.now())) sendTimerToPeer(peer);
      // Send pushed pack resources (and assigned group resource if any) to late joiner.
      const assignedGroup = peer.groupId ? groups.get(peer.groupId) : null;
      const groupRec = assignedGroup && assignedGroup.lastPushedRecord ? assignedGroup.lastPushedRecord : null;
      if (sentResources.length > 0 || groupRec) {
        (async () => {
          // Pack order can end with a quiet companion. Replay the last class
          // selection when it is still available, with a group assignment
          // continuing to take priority over every class-wide item.
          const replay = sentResources.slice();
          const selected = groupRec ? null : replay.find(rec => String(rec.item.id) === lastFocusedResourceId)
            || replay[replay.length - 1];
          for (const rec of replay) {
            const open = rec === selected;
            await pushResourceToSinglePeer(peer, rec.item, rec.encoded, rec.parts, rec.rid, { open, quiet: !open });
          }
          if (groupRec) {
            await pushResourceToSinglePeer(peer, groupRec.item, groupRec.encoded, groupRec.parts, groupRec.rid, { open: true, quiet: false });
          }
        })().catch(() => {});
      }
      notify();
      return;
    }

    if (!peer.verified) return;

    if (msg.kind === 'timer-probe') {
      const now = Date.now();
      if (activeTimer && Number.isSafeInteger(msg.at) && msg.at > 0 && now - (peer.lastTimerProbe || 0) >= 250) {
        peer.lastTimerProbe = now;
        sendToPeer(peer, { kind: 'timer-clock', echo: msg.at, sentAt: now });
      }
      return;
    }

    if (msg.kind === 'hand') {
      peer.handRaised = !!msg.raised;
      notify();
      return;
    }

    // Private student-to-teacher pace signal — NEVER broadcast to other students.
    if (msg.kind === 'pace-signal' || msg.type === 'pace-signal') {
      peer.needsMoreTime = !!msg.needsMoreTime;
      notify();
      return;
    }

    if (msg.kind === 'student-left') {
      if (peer.closeTimer) { clearTimeout(peer.closeTimer); peer.closeTimer = null; }
      try { peer.dc && peer.dc.close(); } catch (_) {}
      try { peer.pc && peer.pc.close(); } catch (_) {}
      peers.delete(peer.peerId);
      notify();
      return;
    }

    if (msg.kind === 'pulse-reply' && activePulse && msg.pulseId === activePulse.id) {
      const isText = activePulse.responseType === 'text';
      const rawChoice = String(msg.choice || '').trim().slice(0, isText ? 240 : 60);
      let resolvedIdx = -1;
      if (!isText) {
        if (Number.isInteger(msg.optionIndex) && msg.optionIndex >= 0 && msg.optionIndex < activePulse.options.length) {
          resolvedIdx = msg.optionIndex;
        } else if (rawChoice) {
          resolvedIdx = activePulse.options.indexOf(rawChoice);
        }
      }
      const validChoice = isText ? Boolean(rawChoice) : (resolvedIdx >= 0);
      if (validChoice) {
        const canonicalChoice = isText
          ? rawChoice
          : (Array.isArray(activePulse.optionKeys) && activePulse.optionKeys[resolvedIdx]
            ? tx(activePulse.optionKeys[resolvedIdx], activePulse.options[resolvedIdx])
            : activePulse.options[resolvedIdx]);
        const now = Date.now();
        const safety = isText ? _lsScreenPulseTextSafety(rawChoice) : { flagged: false, crisis: false, result: null };
        const hadPriorReply = activePulse.replies.has(peer.peerId);
        activePulse.replies.set(peer.peerId, {
          codename: peer.codename,
          choice: safety.flagged ? '[Held for private teacher safety review]' : canonicalChoice,
          optionIndex: resolvedIdx,
          at: now,
          safetyFlag: safety.flagged,
          quarantined: safety.flagged
        });
        // Auto-link pacing/feeling poll replies to private peer.needsMoreTime status (teacher-only, synced only back to this student).
        if (!isText) {
          const isPacingPoll = activePulse.presetId === 'pacing'
            || (Array.isArray(activePulse.optionKeys) && activePulse.optionKeys[1] === 'live_share.poll_pacing_more_time');
          const isFeelingPoll = activePulse.presetId === 'feeling'
            || (Array.isArray(activePulse.optionKeys) && activePulse.optionKeys[1] === 'live_share.poll_wait');
          if (isPacingPoll || isFeelingPoll) {
            if (resolvedIdx === 1) {
              peer.needsMoreTime = true;
              sendToPeer(peer, { kind: 'pace-sync', needsMoreTime: true });
            } else if (resolvedIdx === 0 && peer.needsMoreTime) {
              peer.needsMoreTime = false;
              sendToPeer(peer, { kind: 'pace-sync', needsMoreTime: false });
            }
          }
        }
        const entry = {
          id: 'pls_' + now.toString(36) + '_' + Math.random().toString(36).slice(2, 6),
          pulseId: activePulse.id,
          peerId: peer.peerId,
          codename: peer.codename,
          resourceId: `pulse:${activePulse.question.slice(0, 40)}`,
          payload: isText
            ? { answer: safety.flagged ? '[Held for private teacher safety review]' : rawChoice, safetyFlag: safety.flagged, quarantined: safety.flagged }
            : { choice: canonicalChoice, optionIndex: resolvedIdx },
          safetyFlag: safety.flagged,
          quarantined: safety.flagged,
          at: now,
          receivedAt: now
        };
        const existingIdx = responses.findIndex(r => r && r.pulseId === activePulse.id && r.peerId === peer.peerId);
        if (existingIdx >= 0) {
          responses[existingIdx] = Object.assign({}, responses[existingIdx], entry, { id: responses[existingIdx].id });
        } else {
          responses.push(entry);
        }
        if (!hadPriorReply) {
          peer.answerCount = (peer.answerCount || 0) + 1;
        }
        if (safety.flagged && typeof onSafetyFlag === 'function') {
          try {
            onSafetyFlag({
              source: 'live-share-pulse',
              student: peer.codename,
              text: rawChoice,
              crisis: safety.crisis,
              result: safety.result
            });
          } catch (_) {}
        }
        try { onResponse(entry); } catch (_) {}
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

    if (msg.kind === 'group-workspace-op' && activeGroupWorkspace && msg.workspaceId === activeGroupWorkspace.id) {
      // Never trust client-supplied groupId: always derive authoritative group membership on Teacher Hub!
      const gid = peer.groupId;
      const g = gid ? groups.get(gid) : null;
      if (!g) return;
      if (activeGroupWorkspace.locked || g.workspaceLocked) return;
      const now = Date.now();
      const recentOps = (workspaceOpRates.get(peer.peerId) || []).filter(ts => now - ts < 10_000);
      if (recentOps.length >= 20) return;
      recentOps.push(now);
      workspaceOpRates.set(peer.peerId, recentOps);

      const board = ensureWorkspaceBoard(gid);
      const op = String(msg.op || '');
      let changed = false;

      if (op === 'add_card') {
        const text = String(msg.text || '').trim().slice(0, LIVE_SHARE_MAX_CARD_CHARS);
        if (!text || board.cards.length >= LIVE_SHARE_MAX_CARDS_PER_GROUP) return;
        const requestedCol = String(msg.column || '').trim();
        const column = activeGroupWorkspace.columns.includes(requestedCol) ? requestedCol : activeGroupWorkspace.columns[0];
        const safety = _lsScreenPulseTextSafety(text);
        const card = {
          id: 'crd_' + now.toString(36) + '_' + Math.random().toString(36).slice(2, 6),
          column,
          text: safety.flagged ? '[Held for private teacher safety review]' : text,
          author: peer.codename,
          authorPeerId: peer.peerId,
          at: now,
          votes: [],
          quarantined: Boolean(safety.flagged)
        };
        board.cards.push(card);
        changed = true;
        if (safety.flagged && typeof onSafetyFlag === 'function') {
          try {
            onSafetyFlag({
              source: 'live-share-group-workspace',
              student: peer.codename,
              groupName: g.name,
              text,
              crisis: safety.crisis,
              result: safety.result
            });
          } catch (_) {}
        }
      } else if (op === 'toggle_vote') {
        const cardId = String(msg.cardId || '');
        const card = board.cards.find(c => c.id === cardId && !c.quarantined);
        if (!card) return;
        const idx = card.votes.indexOf(peer.codename);
        if (idx >= 0) card.votes.splice(idx, 1);
        else card.votes.push(peer.codename);
        changed = true;
      } else if (op === 'remove_own_card') {
        const cardId = String(msg.cardId || '');
        const idx = board.cards.findIndex(c => c.id === cardId && c.authorPeerId === peer.peerId && !c.quarantined);
        if (idx < 0) return;
        board.cards.splice(idx, 1);
        changed = true;
      } else if (op === 'update_draft') {
        const nextDraft = String(msg.draft || '').slice(0, LIVE_SHARE_MAX_DRAFT_CHARS);
        const safety = _lsScreenPulseTextSafety(nextDraft);
        if (safety.flagged) {
          if (typeof onSafetyFlag === 'function') {
            try {
              onSafetyFlag({
                source: 'live-share-group-workspace',
                student: peer.codename,
                groupName: g.name,
                text: nextDraft,
                crisis: safety.crisis,
                result: safety.result
              });
            } catch (_) {}
          }
          return;
        }
        board.draft = nextDraft;
        board.draftAuthor = peer.codename;
        board.draftAt = now;
        changed = true;
      } else if (op === 'submit_response') {
        const hasContent = Boolean(board.draft.trim() || board.cards.some(c => !c.quarantined));
        if (!hasContent) return;
        board.submittedAt = now;
        board.submittedBy = peer.codename;
        const memberNames = getGroupMembers(gid).map(m => m.codename).join(', ');
        const safeCards = board.cards.filter(c => !c.quarantined).map(c => `[${c.column}] ${c.author}: ${c.text}`);
        const summaryText = board.draft.trim() || safeCards.join(' | ');
        const entry = {
          id: 'grpws_' + now.toString(36) + '_' + Math.random().toString(36).slice(2, 6),
          workspaceId: activeGroupWorkspace.id,
          groupId: gid,
          peerId: peer.peerId,
          codename: `${g.name}${memberNames ? ` (${memberNames})` : ''}`,
          resourceId: board.resourceId || `group-workspace:${activeGroupWorkspace.prompt.slice(0, 40)}`,
          payload: {
            answer: summaryText,
            groupId: gid,
            groupName: g.name,
            prompt: activeGroupWorkspace.prompt,
            resourceTitle: board.resourceTitle || '',
            draft: board.draft.trim(),
            cardCount: safeCards.length,
            submittedBy: peer.codename
          },
          at: now,
          receivedAt: now
        };
        const existingIdx = responses.findIndex(r => r && r.workspaceId === activeGroupWorkspace.id && r.groupId === gid);
        if (existingIdx >= 0) responses[existingIdx] = Object.assign({}, responses[existingIdx], entry, { id: responses[existingIdx].id });
        else responses.push(entry);
        peer.answerCount = (peer.answerCount || 0) + 1;
        try { onResponse(entry); } catch (_) {}
        changed = true;
      }

      if (changed) {
        broadcastGroupWorkspaceToGroup(gid);
        notify();
      }
      return;
    }

    if (msg.kind === 'doc' && typeof msg.path === 'string') {
      // Strictly isolate student doc writes: reject any mutation to teacher/root session docs
      // or other students' subcollection entries, and never replay student writes to late joiners.
      const safeEnv = validateStudentDocEnvelope(peer, msg);
      if (!safeEnv) return;
      docListeners.forEach(fn => {
        try { fn(safeEnv); } catch (_) {}
      });
    }
  };

  // Asked once the class is open on the relay. A temporary failure is asked again for the next student.
  const districtIce = () => {
    if (!districtTurn) return null;
    if (renewIceAt && Date.now() >= renewIceAt) districtIcePromise = null;
    if (!districtIcePromise && relayRoom && relayToken) {
      renewIceAt = 0;
      const pending = _lsFetchDistrictIce(matchmakerUrl, relayRoom, relayToken, fetchImpl).then((r) => {
        if (districtIcePromise === pending) {
          renewIceAt = r.renewAt || 0;
          if (!r.final) districtIcePromise = null;
        }
        return r;
      });
      districtIcePromise = pending;
    }
    return districtIcePromise;
  };

  const attachPeer = async (peerId) => {
    if (!RTCPeerConnectionImpl) {
      lastError = tx('live_share.hub_rtc', 'WebRTC is not available in this browser.');
      notify();
      return;
    }
    const existing = peers.get(peerId);
    if (existing) {
      // Never tear down an already-healthy direct P2P DataChannel on teacher signaling reconnect!
      if (existing.state === 'open' && existing.dc && existing.dc.readyState === 'open') {
        return;
      }
      if (existing.closeTimer) { clearTimeout(existing.closeTimer); existing.closeTimer = null; }
      try { existing.dc && existing.dc.close(); } catch (_) {}
      try { existing.pc && existing.pc.close(); } catch (_) {}
      peers.delete(peerId);
    }

    const activeSocket = ws;
    const pcConfig = districtTurn ? await _lsWithDistrictIce(rtcConfig, districtIce()) : rtcConfig;
    if (ended || activeSocket !== ws || roomLocked) return;
    let pc;
    try { pc = new RTCPeerConnectionImpl(pcConfig); }
    catch (error) {
      if (pcConfig === rtcConfig) throw error;
      pc = new RTCPeerConnectionImpl(rtcConfig);
    }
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
      needsMoreTime: false,
      answerCount: 0,
      lastResourceTitle: '',
      groupId: '',
      joinedAt: Date.now(),
      _closing: false,
      _sendChain: Promise.resolve(),
      _recvChain: Promise.resolve()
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
      if (!peer.closeTimer && typeof setTimeout === 'function') {
        peer.closeTimer = setTimeout(() => {
          peer.closeTimer = null;
          if (peers.get(peerId) === peer && peer.state === 'closed') {
            peers.delete(peerId);
            notify();
          }
        }, 12_000);
      }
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
    if (peer.closeTimer) { clearTimeout(peer.closeTimer); peer.closeTimer = null; }
    try { sendToPeer(peer, { kind: 'kicked', reason }); } catch (_) {}
    peer._closing = true;
    const pendingSend = peer._sendChain || Promise.resolve();
    const closingDc = peer.dc;
    const closingPc = peer.pc;
    try { sendSignal({ type: 'bye', to: peerId, reason }); } catch (_) {}
    pendingSend.catch(() => {}).finally(() => {
      try { closingDc && closingDc.close(); } catch (_) {}
      try { closingPc && closingPc.close(); } catch (_) {}
    });
    peers.delete(peerId);
    notify();
  };

  const pushResourceToSinglePeer = async (peer, item, encoded, parts, rid, flags) => {
    if (!peer || peer._closing || !peer.dc || peer.dc.readyState !== 'open') return false;
    const dataKey = await dataKeyPromise;
    for (let i = 0; i < parts.length; i += 1) {
      const chunkObj = {
        kind: 'res',
        rid,
        part: i + 1,
        of: parts.length,
        data: parts[i],
        open: flags.open !== false,
        quiet: flags.quiet === true
      };
      const wire = dataKey ? await _lsSealDataPayload(dataKeyPromise, code, 't2s', chunkObj) : chunkObj;
      if (dataKey && !wire) throw new Error('Failed to seal DataChannel resource chunk');
      const serialized = JSON.stringify(wire);
      const prev = peer._sendChain || Promise.resolve();
      const step = prev.catch(() => {}).then(() => drainSend(peer.dc, serialized));
      peer._sendChain = step.catch(() => {});
      await step;
    }
    if (flags.open !== false && item && (item.title || item.type)) {
      peer.lastResourceTitle = String(item.title || item.type).slice(0, 48);
    }
    return true;
  };

  const pushResource = async (item, opts = {}) => {
    if (!item || !item.id) return { delivered: 0, failed: 0, total: 0 };
    if (_lsFilterStudentSafeResources([item], getStudentSafeResources).length === 0) {
      return { delivered: 0, failed: 0, total: 0, blocked: true, reason: 'teacher_or_private_resource' };
    }
    const encoded = await encodePack(item);
    const parts = splitChunks(encoded);
    const rid = 'L' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const flags = { open: opts.open !== false, quiet: opts.quiet === true };
    const targetedPeerIds = Array.isArray(opts.peerIds) ? new Set(opts.peerIds) : null;

    // Keep latest class-wide copy in RAM for late-joining students (bounded to 12 items).
    // Private individual UDL pushes (opts.peerIds) stay private and do NOT join the class-wide queue.
    if (!targetedPeerIds) {
      const existingIdx = sentResources.findIndex(r => r.item.id === item.id);
      const record = { item, encoded, parts, rid };
      if (existingIdx >= 0) sentResources.splice(existingIdx, 1);
      sentResources.push(record);
      if (sentResources.length > 12) sentResources.shift();
      if (flags.open !== false) lastFocusedResourceId = String(item.id);
    }

    const targets = Array.from(peers.values()).filter(p => (
      p.verified && p.dc && p.dc.readyState === 'open' && (!targetedPeerIds || targetedPeerIds.has(p.peerId))
    ));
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
    const valid = _lsFilterStudentSafeResources(items, getStudentSafeResources);
    if (valid.length === 0) return { itemsSent: 0, delivered: 0, failed: 0, total: 0, blockedCount: (Array.isArray(items) ? items.length : 0) };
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

  const focusResource = (resourceId, title = '', opts = {}) => {
    const cleanId = String(resourceId || '').trim();
    if (!cleanId) return { focused: 0, total: 0 };
    const targetedPeerIds = opts && Array.isArray(opts.peerIds) ? new Set(opts.peerIds) : null;
    if (!targetedPeerIds) lastFocusedResourceId = cleanId;
    const cleanTitle = String(title || '').trim().slice(0, 48);
    let focused = 0;
    let total = 0;
    for (const peer of peers.values()) {
      if (peer.verified && peer.dc && peer.dc.readyState === 'open' && (!targetedPeerIds || targetedPeerIds.has(peer.peerId))) {
        total += 1;
        if (sendToPeer(peer, { kind: 'focus-resource', resourceId: cleanId, title: cleanTitle })) {
          focused += 1;
          if (cleanTitle) peer.lastResourceTitle = cleanTitle;
        }
      }
    }
    if (focused > 0) notify();
    return { focused, total };
  };

  const sendPulsePrompt = ({ question = 'How are you feeling about this?', responseType = 'choice', options: opts = ['✅ Got it', '⏳ Need a moment', '❓ Question'], presetId = '', questionKey = '', optionKeys = [] } = {}) => {
    const cleanQ = String(question || '').trim().slice(0, 140) || 'Quick check-in';
    const isText = responseType === 'text';
    const cleanOpts = isText
      ? []
      : (Array.isArray(opts) ? opts : []).map(o => String(o || '').trim().slice(0, 48)).filter(Boolean).slice(0, 6);
    if (!isText && cleanOpts.length < 2) return null;
    const cleanPresetId = typeof presetId === 'string' && /^[a-z0-9_-]{1,24}$/i.test(presetId.trim()) ? presetId.trim() : '';
    const cleanQuestionKey = typeof questionKey === 'string' && /^live_share\.[a-z0-9_]{1,64}$/i.test(questionKey.trim()) ? questionKey.trim() : '';
    const rawOptKeys = !isText && Array.isArray(optionKeys) && optionKeys.length === cleanOpts.length
      ? optionKeys.map(k => (typeof k === 'string' && /^live_share\.[a-z0-9_]{1,64}$/i.test(k.trim()) ? k.trim() : ''))
      : [];
    const cleanOptionKeys = rawOptKeys.some(Boolean) ? rawOptKeys : [];
    const id = 'P' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    activePulse = {
      id,
      presetId: cleanPresetId,
      question: cleanQ,
      questionKey: cleanQuestionKey,
      responseType: isText ? 'text' : 'choice',
      options: cleanOpts,
      optionKeys: cleanOptionKeys,
      replies: new Map()
    };
    const wirePulse = {
      kind: 'pulse-open',
      id,
      question: cleanQ,
      responseType: activePulse.responseType,
      options: cleanOpts
    };
    if (cleanPresetId) wirePulse.presetId = cleanPresetId;
    if (cleanQuestionKey) wirePulse.questionKey = cleanQuestionKey;
    if (cleanOptionKeys.length) wirePulse.optionKeys = cleanOptionKeys;
    for (const peer of peers.values()) {
      if (peer.verified && peer.dc && peer.dc.readyState === 'open') {
        sendToPeer(peer, wirePulse);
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
    const wsUrl = `${cleanMm}?room=${encodeURIComponent(relayRoom)}&role=teacher&secret=${encodeURIComponent(relayToken)}${hostToken ? `&hostToken=${encodeURIComponent(hostToken)}` : ''}`;
    let socket = null;
    if (!useHttpSignalFallback && WebSocketImpl) {
      try {
        socket = new WebSocketImpl(wsUrl);
        signalTransport = 'ws';
      } catch (_) {
        // Gemini Canvas sandbox throws SecurityError on new WebSocket(...); seamlessly fall back to HTTPS signaling.
        if (typeof fetchImpl === 'function') {
          useHttpSignalFallback = true;
          signalTransport = 'http';
          socket = createLiveShareHttpSignalSocket(wsUrl, { fetchImpl });
        } else {
          status = 'error';
          lastError = tx('live_share.hub_https', 'WebSocket is blocked in this environment and HTTPS signaling is unavailable.');
          notify();
          return;
        }
      }
    } else if (typeof fetchImpl === 'function') {
      useHttpSignalFallback = true;
      signalTransport = 'http';
      socket = createLiveShareHttpSignalSocket(wsUrl, { fetchImpl });
    } else {
      status = 'error';
      lastError = tx('live_share.hub_socket', 'WebSocket is unavailable in this environment.');
      notify();
      return;
    }
    ws = socket;

    socket.onmessage = (ev) => {
      signalRecvChain = signalRecvChain.catch(() => {}).then(async () => {
        if (socket !== ws) return;
        let msg;
        try { msg = _lsSafeJsonParse(String(ev.data || '')); } catch (_) { return; }
        if (!msg || typeof msg !== 'object') return;

        if (msg.type === 'welcome' && msg.role === 'teacher') {
          districtTurn = msg.districtTurn === true && !!_lsDistrictIceUrl(cleanMm);
          districtIcePromise = null;
          renewIceAt = 0;
          hostToken = msg.hostToken || hostToken;
          expiresAt = msg.expiresAt || 0;
          status = 'live';
          reconnecting = false;
          reconnectAttempts = 0;
          lastError = '';
          if (persistSession) {
            _lsSaveActiveRoomState({ code, secret, hostToken, teacherAuthJwk, matchmakerUrl: cleanMm, pin, allowFirstNames, expiresAt });
          }
          if (registerGlobalAdapter && typeof window !== 'undefined') {
            window.__alloActiveLiveShareAdapter = sessionAdapter;
          }
          notify();
          return;
        }
        if (msg.type === 'peer-joined' && msg.peerId) {
          const existingPeer = peers.get(msg.peerId);
          if (existingPeer && existingPeer.state === 'open' && existingPeer.dc && existingPeer.dc.readyState === 'open') {
            return;
          }
          if (roomLocked) {
            sendSignal({ type: 'bye', to: msg.peerId, reason: 'room_locked' });
            return;
          }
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
        if (msg.type === 'sealed' && msg.from) {
          const unsealed = await _lsUnsealSignalPayload(signalKeyPromise, code, msg, 'student');
          if (!unsealed) return;
          msg = unsealed;
        } else if (_LS_HANDSHAKE_TYPES[msg.type]) {
          return; // Plaintext handshakes are refused: only the sealed form is trusted.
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
          lastError = tx('live_share.hub_rejected', 'The relay rejected this request ({code}).', { code: msg.code || 'matchmaker_error' });
          notify();
        }
      });
    };

    socket.onerror = () => {
      if (socket !== ws || ended) return;
      if (status !== 'live') {
        // If WebSocket handshake was blocked by a firewall before opening, retry once over HTTPS signaling!
        if (!useHttpSignalFallback && typeof fetchImpl === 'function') {
          useHttpSignalFallback = true;
          openSignalSocket(cleanMm);
          return;
        }
        status = 'error';
        lastError = tx('live_share.hub_network', 'Could not reach the Live Share matchmaker. Check network or URL.');
        notify();
      }
    };

    socket.onclose = () => {
      if (socket !== ws || ended) return;
      if (status === 'live') {
        // Keep existing direct student WebRTC links alive while reclaiming signaling room via hostToken!
        scheduleSignalReconnect(cleanMm);
      } else if (status === 'connecting') {
        if (!useHttpSignalFallback && typeof fetchImpl === 'function') {
          useHttpSignalFallback = true;
          openSignalSocket(cleanMm);
          return;
        }
        status = 'error';
        lastError = lastError || tx('live_share.hub_closed', 'Connection to matchmaker closed.');
        notify();
      }
    };
  };

  const start = async () => {
    if (ended) return snapshot();
    const cleanMm = sanitizeLiveShareMatchmakerUrl(matchmakerUrl);
    if (!cleanMm) {
      status = 'error';
      lastError = tx('live_share.hub_url', 'Enter a Live Share Matchmaker URL (wss://...) in Settings to start a room.');
      notify();
      return snapshot();
    }
    if (!WebSocketImpl && typeof fetchImpl !== 'function') {
      status = 'error';
      lastError = tx('live_share.hub_socket', 'WebSocket is unavailable in this environment.');
      notify();
      return snapshot();
    }
    status = 'connecting';
    lastError = '';
    notify();

    const [derivedToken, derivedRoom, derivedSignalKey, derivedDataKey, derivedTeacherAuth] = await Promise.all([
      relayTokenPromise,
      relayRoomPromise,
      signalKeyPromise,
      dataKeyPromise,
      teacherAuthPromise
    ]);
    if (ended) return snapshot();
    relayToken = derivedToken;
    relayRoom = derivedRoom;
    teacherPublicKey = derivedTeacherAuth && derivedTeacherAuth.publicKeyB64u ? derivedTeacherAuth.publicKeyB64u : '';
    teacherAuthJwk = derivedTeacherAuth && derivedTeacherAuth.privateJwk ? derivedTeacherAuth.privateJwk : null;
    if (!relayToken || !relayRoom || !derivedSignalKey || !derivedDataKey || !teacherPublicKey) {
      status = 'error';
      lastError = tx('live_share.hub_crypto', 'This browser cannot encrypt Live Class Share. Open AlloFlow over https in a current browser, or use a Lesson File.');
      notify();
      return snapshot();
    }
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

  const setRoomLocked = (locked) => {
    roomLocked = Boolean(locked);
    notify();
    return roomLocked;
  };

  const setClassTimer = (timer) => {
    const label = String(timer?.label || '').trim().slice(0, 80);
    const next = timer?.paused && Number.isFinite(timer.remainingMs) && timer.remainingMs > 0
      ? { paused: true, remainingMs: timer.remainingMs, label }
      : Number.isFinite(timer?.endsAt) && timer.endsAt > 0 ? { endsAt: timer.endsAt, label } : null;
    if (!next && !activeTimer) return null;
    activeTimer = next;
    for (const peer of peers.values()) {
      if (peer.verified && peer.dc && peer.dc.readyState === 'open') sendTimerToPeer(peer);
    }
    notify();
    return activeTimer ? { ...activeTimer } : null;
  };

  const startTimer = (durationMs, label = '') => {
    const ms = Math.max(1000, Math.min(3 * 3600_000, Number(durationMs) || 0));
    if (!Number.isFinite(ms) || ms <= 0) return null;
    return setClassTimer({ endsAt: Date.now() + ms, label: String(label || '').trim().slice(0, 60) });
  };

  const extendTimer = (addMs = 60_000) => {
    const delta = Math.max(1000, Math.min(3600_000, Number(addMs) || 0));
    if (!Number.isFinite(delta) || delta <= 0) return null;
    if (activeTimer?.paused) return setClassTimer({ ...activeTimer, remainingMs: activeTimer.remainingMs + delta });
    const now = Date.now();
    const base = activeTimer && activeTimer.endsAt > now ? activeTimer.endsAt : now;
    return setClassTimer({ endsAt: base + delta, label: activeTimer?.label || '' });
  };

  const clearTimer = () => { setClassTimer(null); };

  const setAttentionPause = (paused, message = 'Eyes up — teacher is speaking') => {
    attentionPaused = Boolean(paused);
    const cleanMsg = String(message || '').trim().slice(0, 120);
    if (cleanMsg) attentionMessage = cleanMsg;
    for (const peer of peers.values()) {
      if (peer.verified && peer.dc && peer.dc.readyState === 'open') {
        sendToPeer(peer, { kind: 'attention', paused: attentionPaused, message: attentionMessage });
      }
    }
    notify();
    return attentionPaused;
  };

  const setFollowTeacher = (enabled, resourceId = '') => {
    followTeacher = Boolean(enabled);
    const cleanId = String(resourceId || '').trim();
    if (cleanId) lastFocusedResourceId = cleanId;
    for (const peer of peers.values()) {
      if (peer.verified && peer.dc && peer.dc.readyState === 'open') {
        sendToPeer(peer, { kind: 'follow-teacher', enabled: followTeacher, activeResourceId: lastFocusedResourceId });
      }
    }
    notify();
    return followTeacher;
  };

  const lowerHand = (peerId) => {
    const peer = peers.get(peerId);
    if (!peer || !peer.handRaised) return;
    peer.handRaised = false;
    sendToPeer(peer, { kind: 'hand-reset' });
    notify();
  };

  const lowerAllHands = () => {
    let changed = false;
    for (const peer of peers.values()) {
      if (peer.handRaised) {
        peer.handRaised = false;
        sendToPeer(peer, { kind: 'hand-reset' });
        changed = true;
      }
    }
    if (changed) notify();
  };

  const clearNeedsMoreTime = (peerId) => {
    const peer = peers.get(peerId);
    if (!peer || !peer.needsMoreTime) return;
    peer.needsMoreTime = false;
    sendToPeer(peer, { kind: 'pace-reset' });
    notify();
  };

  const clearAllNeedsMoreTime = () => {
    let changed = false;
    for (const peer of peers.values()) {
      if (peer.needsMoreTime) {
        peer.needsMoreTime = false;
        sendToPeer(peer, { kind: 'pace-reset' });
        changed = true;
      }
    }
    if (changed) notify();
  };

  const createGroup = (name = '', color = '') => {
    if (groups.size >= LIVE_SHARE_MAX_GROUPS) return null;
    const cleanName = String(name || '').trim().slice(0, 36) || `Group ${groupSeq}`;
    const id = 'grp_' + (groupSeq++) + '_' + Math.random().toString(36).slice(2, 5);
    const resolvedColor = color
      ? normalizeLiveShareGroupColor(color, groups.size)
      : LIVE_SHARE_GROUP_COLORS[(groups.size) % LIVE_SHARE_GROUP_COLORS.length];
    const rec = { id, name: cleanName, color: resolvedColor, resourceId: '', resourceTitle: '', lastPushedRecord: null, workspaceLocked: false };
    groups.set(id, rec);
    if (activeGroupWorkspace) ensureWorkspaceBoard(id);
    notify();
    return { id: rec.id, name: rec.name, color: rec.color, resourceId: '', resourceTitle: '', memberCount: 0, members: [], workspaceLocked: false };
  };

  const setGroupColor = (groupId, color) => {
    const g = groups.get(groupId);
    const cleanColor = String(color || '').trim().toLowerCase();
    if (!g || !LIVE_SHARE_GROUP_COLORS.includes(cleanColor)) return false;
    if (g.color === cleanColor) return true;
    g.color = cleanColor;
    syncGroupMembershipPeers([groupId]);
    if (activeGroupWorkspace) broadcastGroupWorkspaceToGroup(groupId);
    notify();
    return true;
  };

  const renameGroup = (groupId, name) => {
    const g = groups.get(groupId);
    const cleanName = String(name || '').trim().slice(0, 36);
    if (!g || !cleanName) return false;
    g.name = cleanName;
    syncGroupMembershipPeers([groupId]);
    if (activeGroupWorkspace) broadcastGroupWorkspaceToGroup(groupId);
    notify();
    return true;
  };

  const deleteGroup = (groupId) => {
    if (!groups.has(groupId)) return false;
    groups.delete(groupId);
    for (const [k, v] of peerGroupByCodename.entries()) {
      if (v === groupId) peerGroupByCodename.delete(k);
    }
    if (activeGroupWorkspace) activeGroupWorkspace.boards.delete(groupId);
    for (const p of peers.values()) {
      if (p.groupId === groupId) {
        p.groupId = '';
        sendGroupAssignmentToPeer(p);
        if (activeGroupWorkspace && p.verified && p.dc && p.dc.readyState === 'open') {
          sendToPeer(p, { kind: 'group-workspace-close', id: activeGroupWorkspace.id });
        }
      }
    }
    notify();
    return true;
  };

  const assignPeerToGroup = (peerId, groupId = '') => {
    const peer = peers.get(peerId);
    if (!peer) return false;
    const nextGroupId = groupId && groups.has(groupId) ? groupId : '';
    const prevGroupId = peer.groupId || '';
    if (prevGroupId === nextGroupId) return true;
    peer.groupId = nextGroupId;
    const cnKey = _lsNormCodenameKey(peer.codename);
    if (cnKey) {
      if (nextGroupId) peerGroupByCodename.set(cnKey, nextGroupId);
      else peerGroupByCodename.delete(cnKey);
    }
    sendGroupAssignmentToPeer(peer);
    syncGroupMembershipPeers([prevGroupId, nextGroupId]);
    if (activeGroupWorkspace) {
      if (prevGroupId) broadcastGroupWorkspaceToGroup(prevGroupId);
      if (nextGroupId) {
        broadcastGroupWorkspaceToGroup(nextGroupId);
      } else if (peer.verified && peer.dc && peer.dc.readyState === 'open') {
        sendToPeer(peer, { kind: 'group-workspace-close', id: activeGroupWorkspace.id });
      }
    }
    const assignedGroup = nextGroupId ? groups.get(nextGroupId) : null;
    if (assignedGroup && assignedGroup.lastPushedRecord && peer.verified && peer.dc && peer.dc.readyState === 'open') {
      const rec = assignedGroup.lastPushedRecord;
      pushResourceToSinglePeer(peer, rec.item, rec.encoded, rec.parts, rec.rid, { open: true, quiet: false }).catch(() => {});
    }
    notify();
    return true;
  };

  const _makeUniqueNumberedGroupName = (startIdx = 1) => {
    const used = new Set(Array.from(groups.values()).map(g => String(g.name || '').trim().toLowerCase()));
    let n = Math.max(1, startIdx);
    while (used.has(`group ${n}`)) n += 1;
    return `Group ${n}`;
  };

  const autoBalanceGroups = (options = {}) => {
    const opts = typeof options === 'number' ? { count: options } : (options && typeof options === 'object' ? options : {});
    const maxCap = Number.isInteger(opts._maxCount) ? opts._maxCount : 6;
    const useExisting = Boolean(opts.useExisting) && groups.size > 0;
    const verifiedList = Array.from(peers.values())
      .filter(p => p.verified)
      .sort((a, b) => ((a.joinedAt || 0) - (b.joinedAt || 0))
        || String(a.codename || '').localeCompare(String(b.codename || ''))
        || String(a.peerId || '').localeCompare(String(b.peerId || '')));
    let targetGroupIds;
    if (useExisting) {
      targetGroupIds = Array.from(groups.keys());
    } else {
      const requested = Math.max(2, Math.min(maxCap, Math.floor(Number(opts.count) || (groups.size >= 2 ? groups.size : 2))));
      while (groups.size < requested) {
        createGroup(_makeUniqueNumberedGroupName(groups.size + 1));
      }
      targetGroupIds = Array.from(groups.keys()).slice(0, requested);
    }
    if (targetGroupIds.length === 0) {
      return { assignedCount: 0, groupCount: 0, groupIds: [], groups: buildGroupSummaries() };
    }
    const allGroupIds = Array.from(groups.keys());
    verifiedList.forEach((p, idx) => {
      const gid = targetGroupIds[idx % targetGroupIds.length];
      p.groupId = gid;
      const cnKey = _lsNormCodenameKey(p.codename);
      if (cnKey) peerGroupByCodename.set(cnKey, gid);
    });
    syncGroupMembershipPeers(allGroupIds);
    if (activeGroupWorkspace) {
      allGroupIds.forEach(gid => broadcastGroupWorkspaceToGroup(gid));
    }
    notify();
    return {
      assignedCount: verifiedList.length,
      groupCount: targetGroupIds.length,
      groupIds: targetGroupIds,
      groups: buildGroupSummaries()
    };
  };

  const autoSplitGroups = (count = 2) => {
    const res = autoBalanceGroups({ count, _maxCount: 8 });
    return res.groups;
  };

  const applyGroupPreset = (rawPreset) => {
    const clean = _lsSanitizeGroupPresetEntry(rawPreset);
    if (!clean || !clean.groups.length) {
      return { groupCount: 0, matchedCount: 0, unmatchedCount: 0, groups: buildGroupSummaries() };
    }
    groups.clear();
    peerGroupByCodename.clear();
    if (activeGroupWorkspace) activeGroupWorkspace.boards.clear();
    const createdIds = [];
    clean.groups.forEach((gDef, idx) => {
      const id = 'grp_' + (groupSeq++) + '_' + Math.random().toString(36).slice(2, 5);
      const rec = {
        id,
        name: gDef.name,
        color: normalizeLiveShareGroupColor(gDef.color, idx),
        resourceId: '',
        resourceTitle: '',
        lastPushedRecord: null,
        workspaceLocked: false
      };
      groups.set(id, rec);
      createdIds.push(id);
      if (activeGroupWorkspace) ensureWorkspaceBoard(id);
    });
    const bindings = clean.codenameBindings || {};
    const bindingKeys = Object.keys(bindings);
    const matchedBindings = new Set();
    for (const [normCode, gIdx] of Object.entries(bindings)) {
      if (gIdx >= 0 && gIdx < createdIds.length) {
        peerGroupByCodename.set(normCode, createdIds[gIdx]);
      }
    }
    let matchedCount = 0;
    for (const p of peers.values()) {
      const norm = _lsNormCodenameKey(p.codename).replace(/\s+/g, ' ');
      const gIdx = Object.prototype.hasOwnProperty.call(bindings, norm) ? bindings[norm] : -1;
      if (p.verified && isLiveShareNonPiiCodename(p.codename) && gIdx >= 0 && gIdx < createdIds.length) {
        p.groupId = createdIds[gIdx];
        matchedCount += 1;
        matchedBindings.add(norm);
      } else {
        p.groupId = '';
      }
      sendGroupAssignmentToPeer(p);
      if (activeGroupWorkspace && !p.groupId && p.verified && p.dc && p.dc.readyState === 'open') {
        sendToPeer(p, { kind: 'group-workspace-close', id: activeGroupWorkspace.id });
      }
    }
    syncGroupMembershipPeers(createdIds);
    if (activeGroupWorkspace) {
      createdIds.forEach(gid => broadcastGroupWorkspaceToGroup(gid));
    }
    notify();
    return {
      groupCount: createdIds.length,
      matchedCount,
      unmatchedCount: Math.max(0, bindingKeys.length - matchedBindings.size),
      groups: buildGroupSummaries()
    };
  };

  const pushResourceToGroup = async (groupId, item, opts = {}) => {
    const g = groups.get(groupId);
    if (!g || !item || !item.id) return { delivered: 0, failed: 0, total: 0 };
    if (_lsFilterStudentSafeResources([item], getStudentSafeResources).length === 0) {
      return { delivered: 0, failed: 0, total: 0, blocked: true, reason: 'teacher_or_private_resource' };
    }
    const encoded = await encodePack(item);
    const parts = splitChunks(encoded);
    const rid = 'G' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    g.resourceId = String(item.id);
    g.resourceTitle = String(item.title || item.type || 'Lesson').slice(0, 48);
    g.lastPushedRecord = { item, encoded, parts, rid };
    if (activeGroupWorkspace) {
      const board = ensureWorkspaceBoard(groupId);
      if (board.resourceId !== g.resourceId || board.resourceTitle !== g.resourceTitle) {
        board.resourceId = g.resourceId;
        board.resourceTitle = g.resourceTitle;
        broadcastGroupWorkspaceToGroup(groupId);
      }
    }
    const memberIds = getGroupMembers(groupId).map(m => m.peerId);
    if (memberIds.length === 0) {
      notify();
      return { delivered: 0, failed: 0, total: 0, staged: true };
    }
    const res = await pushResource(item, Object.assign({}, opts, { peerIds: memberIds }));
    notify();
    return res;
  };

  const openGroupWorkspace = ({ prompt = 'Collaborate with your group and submit a shared response', resourceId = '', resourceTitle = '', item = null, columns = LIVE_SHARE_DEFAULT_WORKSPACE_COLUMNS } = {}) => {
    if (groups.size === 0) return null;
    // Passing the resource itself (item) attaches the workspace to it: it is named on each group's
    // board, opened on the members' devices, and sent first to any group that does not hold it.
    // A resource students may not see is not attached, and its title is not sent.
    let attachItem = null;
    if (item && item.id) {
      if (_lsFilterStudentSafeResources([item], getStudentSafeResources).length > 0) {
        attachItem = item;
        resourceId = String(item.id);
        resourceTitle = String(item.title || item.type || resourceTitle || '');
      } else {
        resourceId = '';
        resourceTitle = '';
      }
    }
    const cleanPrompt = String(prompt || '').trim().slice(0, 180) || 'Collaborate with your group and submit a shared response';
    const cleanCols = (Array.isArray(columns) ? columns : LIVE_SHARE_DEFAULT_WORKSPACE_COLUMNS)
      .map(c => String(c || '').trim().slice(0, 32))
      .filter(Boolean)
      .slice(0, 4);
    activeGroupWorkspace = {
      id: 'GWS_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5),
      prompt: cleanPrompt,
      resourceId: String(resourceId || ''),
      resourceTitle: String(resourceTitle || '').slice(0, 64),
      columns: cleanCols.length ? cleanCols : LIVE_SHARE_DEFAULT_WORKSPACE_COLUMNS.slice(),
      locked: false,
      boards: new Map()
    };
    for (const gid of groups.keys()) {
      ensureWorkspaceBoard(gid);
      broadcastGroupWorkspaceToGroup(gid);
    }
    if (attachItem) {
      const attachId = String(attachItem.id);
      const classHasIt = sentResources.some(r => r && r.item && String(r.item.id) === attachId);
      for (const [gid, g] of groups) {
        const groupHasIt = Boolean(g.lastPushedRecord && g.lastPushedRecord.item && String(g.lastPushedRecord.item.id) === attachId);
        if (classHasIt || groupHasIt) continue;
        Promise.resolve().then(() => pushResourceToGroup(gid, attachItem, { open: true })).catch(() => {});
      }
    }
    notify();
    return buildGroupWorkspaceTeacherSnapshot();
  };

  const closeGroupWorkspace = () => {
    if (!activeGroupWorkspace) return;
    const closedId = activeGroupWorkspace.id;
    activeGroupWorkspace = null;
    for (const p of peers.values()) {
      if (p.verified && p.dc && p.dc.readyState === 'open') {
        sendToPeer(p, { kind: 'group-workspace-close', id: closedId });
      }
    }
    notify();
  };

  const setGroupWorkspaceLocked = (locked, groupId = '') => {
    if (!activeGroupWorkspace) return false;
    const nextLocked = Boolean(locked);
    if (groupId && groups.has(groupId)) {
      groups.get(groupId).workspaceLocked = nextLocked;
      broadcastGroupWorkspaceToGroup(groupId);
    } else {
      activeGroupWorkspace.locked = nextLocked;
      for (const gid of groups.keys()) broadcastGroupWorkspaceToGroup(gid);
    }
    notify();
    return nextLocked;
  };

  const removeWorkspaceCard = (groupId, cardId) => {
    if (!activeGroupWorkspace || !groupId || !cardId) return false;
    const board = activeGroupWorkspace.boards.get(groupId);
    if (!board) return false;
    const idx = board.cards.findIndex(c => c.id === cardId);
    if (idx < 0) return false;
    board.cards.splice(idx, 1);
    broadcastGroupWorkspaceToGroup(groupId);
    notify();
    return true;
  };

  const exportGroupWorkspaces = () => {
    const snap = buildGroupWorkspaceTeacherSnapshot();
    return snap ? snap.groups : [];
  };

  const clearClassData = () => {
    responses.length = 0;
    if (activePulse) activePulse.replies.clear();
    if (activeGroupWorkspace) {
      for (const gid of groups.keys()) {
        activeGroupWorkspace.boards.set(gid, { cards: [], draft: '', draftAuthor: '', draftAt: 0, submittedAt: 0, submittedBy: '' });
        broadcastGroupWorkspaceToGroup(gid);
      }
    }
    for (const peer of peers.values()) {
      if (peer.handRaised) sendToPeer(peer, { kind: 'hand-reset' });
      peer.handRaised = false;
      if (peer.needsMoreTime) sendToPeer(peer, { kind: 'pace-reset' });
      peer.needsMoreTime = false;
      peer.answerCount = 0;
    }
    notify();
  };

  const endSession = () => {
    ended = true;
    status = 'ended';
    reconnecting = false;
    activePulse = null;
    activeGroupWorkspace = null;
    groups.clear();
    peerGroupByCodename.clear();
    workspaceOpRates.clear();
    attentionPaused = false;
    followTeacher = false;
    lastFocusedResourceId = '';
    roomLocked = false;
    activeTimer = null;
    clearReconnectTimer();
    if (onlineListener && typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
      window.removeEventListener('online', onlineListener);
      onlineListener = null;
    }
    if (statsTimer) { clearInterval(statsTimer); statsTimer = null; }
    for (const peer of peers.values()) {
      if (peer.closeTimer) { clearTimeout(peer.closeTimer); peer.closeTimer = null; }
      try { sendToPeer(peer, { kind: 'session-ended' }); } catch (_) {}
      peer._closing = true;
      const pendingSend = peer._sendChain || Promise.resolve();
      const closingDc = peer.dc;
      const closingPc = peer.pc;
      pendingSend.catch(() => {}).finally(() => {
        try { closingDc && closingDc.close(); } catch (_) {}
        try { closingPc && closingPc.close(); } catch (_) {}
      });
    }
    peers.clear();
    try { sendSignal({ type: 'bye', reason: 'session_ended' }); } catch (_) {}
    try { ws && ws.close(1000, 'session_ended'); } catch (_) {}
    ws = null;
    docStore.clear();
    teacherDocStore.clear();
    studentDocOwners.clear();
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
    pushResourceToGroup,
    pushAllResources,
    focusResource,
    createGroup,
    setGroupColor,
    renameGroup,
    deleteGroup,
    assignPeerToGroup,
    autoSplitGroups,
    autoBalanceGroups,
    applyGroupPreset,
    openGroupWorkspace,
    closeGroupWorkspace,
    setGroupWorkspaceLocked,
    removeWorkspaceCard,
    exportGroupWorkspaces,
    sendPulsePrompt,
    clearPulsePrompt,
    setAttentionPause,
    setFollowTeacher,
    setRoomLocked,
    setClassTimer,
    startTimer,
    extendTimer,
    clearTimer,
    lowerHand,
    lowerAllHands,
    clearNeedsMoreTime,
    clearAllNeedsMoreTime,
    removePeer,
    clearClassData,
    endSession,
    getSnapshot: snapshot,
    sessionAdapter,
    getResponses: () => responses.slice(),
    buildJoinUrl: (baseUrl) => buildLiveShareUrl({ baseUrl, code, secret, teacherPublicKey, matchmakerUrl, pinRequired: Boolean(pin), allowFirstNames: Boolean(allowFirstNames) })
  };
}

// ── Student P2P Client Engine ───────────────────────────────────────────────
function createLiveShareStudentClient(options = {}) {
  const {
    code = '',
    secret = '',
    teacherPublicKey = '',
    codename = 'Curious Fox',
    pin = '',
    matchmakerUrl = getStoredLiveShareMatchmakerUrl(),
    rtcConfig = getLiveShareRtcConfig(),
    connectTimeoutMs = 12000,
    connectGraceMs = Math.round(connectTimeoutMs * 1.5),
    reconnectBaseMs = 1500,
    maxReconnectAttempts = 6,
    WebSocketImpl = (typeof WebSocket !== 'undefined' ? WebSocket : null),
    fetchImpl = (typeof fetch === 'function' ? fetch.bind(globalThis) : null),
    RTCPeerConnectionImpl = (typeof RTCPeerConnection !== 'undefined' ? RTCPeerConnection : null),
    decodePack = _lsDefaultDecodePack,
    registerGlobalAdapter = true,
    onStateChange = () => {},
    onResource = () => {},
    onFocusResource = () => {}
  } = options;

  let ws = null;
  let useHttpSignalFallback = false;
  let signalTransport = 'ws';
  let pc = null;
  let dc = null;
  let status = 'connecting'; // connecting | connected | reconnecting | pin_rejected | blocked | not_found | teacher_offline | ended
  let transport = 'unknown';
  let handRaised = false;
  let needsMoreTime = false;
  let hasConnectedOnce = false;
  let activePulse = null; // { id, presetId, question, questionKey, options, optionKeys }
  let myPulseChoice = '';
  let myPulseOptionIndex = -1;
  let attentionPaused = false;
  let attentionMessage = 'Eyes up — teacher is speaking';
  let followTeacher = false;
  let lockedResourceId = '';
  let activeTimer = null; // { endsAt, label, clockOffsetMs }
  let pendingTimerProbe = 0;
  let groupId = '';
  let groupName = '';
  let groupColor = '';
  let groupMembers = [];
  let groupWorkspace = null;
  let connectTimer = null;
  let signalReleaseTimer = null;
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
    signalTransport,
    handRaised,
    needsMoreTime,
    hasConnectedOnce,
    activePulse: activePulse ? {
      ...activePulse,
      options: activePulse.options.slice(),
      optionKeys: Array.isArray(activePulse.optionKeys) ? activePulse.optionKeys.slice() : []
    } : null,
    myPulseChoice,
    myPulseOptionIndex,
    attentionPaused,
    attentionMessage,
    followTeacher,
    lockedResourceId,
    activeTimer: activeTimer ? { ...activeTimer } : null,
    groupId,
    groupName,
    groupColor,
    groupMembers: groupMembers.slice(),
    groupWorkspace: groupWorkspace ? {
      ...groupWorkspace,
      columns: Array.isArray(groupWorkspace.columns) ? groupWorkspace.columns.slice() : [],
      members: Array.isArray(groupWorkspace.members) ? groupWorkspace.members.slice() : [],
      cards: Array.isArray(groupWorkspace.cards) ? groupWorkspace.cards.map(c => ({ ...c, votes: Array.isArray(c.votes) ? c.votes.slice() : [] })) : []
    } : null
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

  const signalKeyPromise = _lsDeriveSignalKey(code, secret);
  const dataKeyPromise = _lsDeriveDataKey(code, secret);
  const relayTokenPromise = _lsDeriveRelayToken(code, secret);
  const relayRoomPromise = _lsDeriveRelayRoom(code, secret);
  const rawTeacherPublicKey = String(teacherPublicKey || '').trim();
  const teacherVerifyKeyPromise = rawTeacherPublicKey ? _lsImportTeacherPublicKey(rawTeacherPublicKey) : null;
  let signalSendChain = Promise.resolve();
  let signalRecvChain = Promise.resolve();
  let dcSendChain = Promise.resolve();
  let dcRecvChain = Promise.resolve();

  const sendSignal = (obj) => {
    if (!ws || ws.readyState !== 1) return false;
    const targetWs = ws;
    if (obj && _LS_HANDSHAKE_TYPES[obj.type]) {
      signalSendChain = signalSendChain.catch(() => {}).then(async () => {
        const sealed = await _lsSealSignalPayload(signalKeyPromise, code, obj, 'student');
        if (!sealed) return; // never fall back to a plaintext handshake
        if (targetWs !== ws || !ws || ws.readyState !== 1) return;
        try { ws.send(JSON.stringify(sealed)); } catch (_) {}
      });
      return true;
    }
    signalSendChain = signalSendChain.catch(() => {}).then(() => {
      if (targetWs !== ws || !ws || ws.readyState !== 1) return;
      try { ws.send(JSON.stringify(obj)); } catch (_) {}
    });
    return true;
  };

  const sendData = (obj) => {
    if (!dc || dc.readyState !== 'open') return false;
    const targetDc = dc;
    dcSendChain = dcSendChain.catch(() => {}).then(async () => {
      if (!targetDc || targetDc.readyState !== 'open') return;
      const key = await dataKeyPromise;
      const wire = key ? await _lsSealDataPayload(dataKeyPromise, code, 's2t', obj) : obj;
      if (key && !wire) return;
      if (!targetDc || targetDc.readyState !== 'open') return;
      try { targetDc.send(JSON.stringify(wire)); } catch (_) {}
    });
    return true;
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

  const handleDataMessage = (raw) => {
    dcRecvChain = dcRecvChain.catch(() => {}).then(async () => {
      let msg;
      try {
        msg = JSON.parse(String(raw || ''), (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v));
      } catch (_) { return; }
      if (!msg || typeof msg !== 'object') return;
      const dataKey = await dataKeyPromise;
      if (dataKey) {
        if (msg.kind !== 'pqc-sealed') return;
        msg = await _lsUnsealDataPayload(dataKeyPromise, code, 't2s', msg);
        if (!msg) return;
      } else if (msg.kind === 'pqc-sealed') {
        return;
      }
      await _processDataMessage(msg);
    });
  };

  const _processDataMessage = async (msg) => {

    if (msg.kind === 'welcome-p2p') {
      // The welcome is followed by the active timer, if any. A timer
      // cancelled during disconnection must not survive a reconnection.
      activeTimer = null;
      pendingTimerProbe = 0;
      clearTimer();
      clearReconnectTimer();
      reconnectAttempts = 0;
      hasConnectedOnce = true;
      status = 'connected';
      transport = await detectPeerTransportKind(pc);
      if (registerGlobalAdapter && typeof window !== 'undefined') {
        window.__alloActiveLiveShareAdapter = sessionAdapter;
      }
      // True "introduce and forget": close the temporary signaling WebSocket shortly after the
      // direct encrypted DataChannel opens so zero Worker socket slots remain occupied.
      if (signalReleaseTimer) { clearTimeout(signalReleaseTimer); signalReleaseTimer = null; }
      const releaseDelay = typeof options.signalReleaseMs === 'number' ? options.signalReleaseMs : 3000;
      if (releaseDelay >= 0 && typeof setTimeout === 'function') {
        signalReleaseTimer = setTimeout(() => {
          signalReleaseTimer = null;
          if (status === 'connected' && dc && dc.readyState === 'open' && ws) {
            const oldWs = ws;
            ws = null;
            try { oldWs.close(1000, 'p2p_established'); } catch (_) {}
          }
        }, releaseDelay);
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
      if (status === 'pin_rejected' || status === 'room_locked') return;
      status = msg.reason === 'wrong_pin' ? 'pin_rejected' : (msg.reason === 'room_locked' ? 'room_locked' : 'ended');
      activePulse = null;
      myPulseChoice = '';
      myPulseOptionIndex = -1;
      needsMoreTime = false;
      attentionPaused = false;
      followTeacher = false;
      lockedResourceId = '';
      activeTimer = null;
      groupId = '';
      groupName = '';
      groupColor = '';
      groupMembers = [];
      groupWorkspace = null;
      notify();
      return;
    }

    if (msg.kind === 'group-assigned') {
      groupId = String(msg.groupId || '');
      groupName = String(msg.groupName || '').slice(0, 36);
      groupColor = String(msg.groupColor || '');
      groupMembers = Array.isArray(msg.members) ? msg.members.map(m => String(m || '')).filter(Boolean) : [];
      if (!groupId) groupWorkspace = null;
      notify();
      return;
    }

    if (msg.kind === 'group-workspace-state' && msg.workspace && typeof msg.workspace === 'object') {
      groupWorkspace = msg.workspace;
      if (msg.workspace.groupId) groupId = String(msg.workspace.groupId);
      if (msg.workspace.groupName) groupName = String(msg.workspace.groupName);
      if (msg.workspace.groupColor) groupColor = String(msg.workspace.groupColor);
      if (Array.isArray(msg.workspace.members)) groupMembers = msg.workspace.members.slice();
      notify();
      return;
    }

    if (msg.kind === 'group-workspace-close') {
      if (!msg.id || (groupWorkspace && groupWorkspace.id === msg.id)) {
        groupWorkspace = null;
        notify();
      }
      return;
    }

    if (msg.kind === 'attention') {
      attentionPaused = Boolean(msg.paused);
      const cleanMsg = String(msg.message || '').trim().slice(0, 120);
      if (cleanMsg) attentionMessage = cleanMsg;
      notify();
      return;
    }

    if (msg.kind === 'follow-teacher') {
      followTeacher = Boolean(msg.enabled);
      const cleanId = String(msg.activeResourceId || '').trim();
      if (cleanId) lockedResourceId = cleanId;
      notify();
      if (followTeacher && lockedResourceId) {
        try { onFocusResource(lockedResourceId, ''); } catch (_) {}
      }
      return;
    }

    if (msg.kind === 'timer') {
      const endsAt = Number(msg.endsAt || 0);
      const now = Date.now();
      const timed = Number.isSafeInteger(msg.sentAt) && msg.sentAt > 0;
      const skew = timed ? msg.sentAt - now : 0;
      const clockOffsetMs = activeTimer?.clockOffsetMs ?? (Math.abs(skew) > 750 ? skew : 0);
      const label = String(msg.label || '').trim().slice(0, 80);
      activeTimer = msg.paused === true && Number.isFinite(msg.remainingMs) && msg.remainingMs > 0
        ? { paused: true, remainingMs: msg.remainingMs, label, clockOffsetMs }
        : Number.isFinite(endsAt) && endsAt > 0 ? { endsAt, label, clockOffsetMs } : null;
      if (!activeTimer) pendingTimerProbe = 0;
      else if (timed && (!pendingTimerProbe || now - pendingTimerProbe > 3000)) {
        pendingTimerProbe = now;
        sendData({ kind: 'timer-probe', at: now });
      }
      notify();
      return;
    }

    if (msg.kind === 'timer-clock') {
      if (!activeTimer || !pendingTimerProbe || msg.echo !== pendingTimerProbe) return;
      pendingTimerProbe = 0;
      const rtt = Date.now() - msg.echo;
      if (rtt >= 0 && rtt <= 3000 && Number.isSafeInteger(msg.sentAt) && msg.sentAt > 0) {
        const clockOffsetMs = msg.sentAt - Math.round(msg.echo + rtt / 2);
        if (activeTimer.clockOffsetMs !== clockOffsetMs) {
          activeTimer = { ...activeTimer, clockOffsetMs };
          notify();
        }
      }
      return;
    }

    if (msg.kind === 'hand-reset') {
      if (handRaised) {
        handRaised = false;
        notify();
      }
      return;
    }

    if (msg.kind === 'pace-reset') {
      if (needsMoreTime) {
        needsMoreTime = false;
        notify();
      }
      return;
    }

    if (msg.kind === 'pace-sync') {
      const nextPace = !!msg.needsMoreTime;
      if (needsMoreTime !== nextPace) {
        needsMoreTime = nextPace;
        notify();
      }
      return;
    }

    if (msg.kind === 'pulse-open' && msg.id && (msg.responseType === 'text' || Array.isArray(msg.options))) {
      const opts = Array.isArray(msg.options) ? msg.options.map(o => String(o || '')).filter(Boolean) : [];
      const rawOptKeys = Array.isArray(msg.optionKeys) ? msg.optionKeys.map(k => (typeof k === 'string' && /^live_share\.[a-z0-9_]{1,64}$/i.test(k.trim()) ? k.trim() : '')) : [];
      activePulse = {
        id: String(msg.id),
        presetId: typeof msg.presetId === 'string' && /^[a-z0-9_-]{1,24}$/i.test(msg.presetId.trim()) ? msg.presetId.trim() : '',
        question: String(msg.question || 'Quick check-in'),
        questionKey: typeof msg.questionKey === 'string' && /^live_share\.[a-z0-9_]{1,64}$/i.test(msg.questionKey.trim()) ? msg.questionKey.trim() : '',
        responseType: msg.responseType === 'text' ? 'text' : 'choice',
        options: opts,
        optionKeys: rawOptKeys.length === opts.length && rawOptKeys.some(Boolean) ? rawOptKeys : []
      };
      myPulseChoice = '';
      myPulseOptionIndex = -1;
      notify();
      return;
    }

    if (msg.kind === 'pulse-close') {
      if (!msg.id || (activePulse && activePulse.id === msg.id)) {
        activePulse = null;
        myPulseChoice = '';
        myPulseOptionIndex = -1;
        notify();
      }
      return;
    }

    if (msg.kind === 'group-workspace-op' && activeGroupWorkspace && msg.workspaceId === activeGroupWorkspace.id) {
      // Never trust client-supplied groupId: always derive authoritative group membership on Teacher Hub!
      const gid = peer.groupId;
      const g = gid ? groups.get(gid) : null;
      if (!g) return;
      if (activeGroupWorkspace.locked || g.workspaceLocked) return;
      const now = Date.now();
      const recentOps = (workspaceOpRates.get(peer.peerId) || []).filter(ts => now - ts < 10_000);
      if (recentOps.length >= 20) return;
      recentOps.push(now);
      workspaceOpRates.set(peer.peerId, recentOps);

      const board = ensureWorkspaceBoard(gid);
      const op = String(msg.op || '');
      let changed = false;

      if (op === 'add_card') {
        const text = String(msg.text || '').trim().slice(0, LIVE_SHARE_MAX_CARD_CHARS);
        if (!text || board.cards.length >= LIVE_SHARE_MAX_CARDS_PER_GROUP) return;
        const requestedCol = String(msg.column || '').trim();
        const column = activeGroupWorkspace.columns.includes(requestedCol) ? requestedCol : activeGroupWorkspace.columns[0];
        const safety = _lsScreenPulseTextSafety(text);
        const card = {
          id: 'crd_' + now.toString(36) + '_' + Math.random().toString(36).slice(2, 6),
          column,
          text: safety.flagged ? '[Held for private teacher safety review]' : text,
          author: peer.codename,
          authorPeerId: peer.peerId,
          at: now,
          votes: [],
          quarantined: Boolean(safety.flagged)
        };
        board.cards.push(card);
        changed = true;
        if (safety.flagged && typeof onSafetyFlag === 'function') {
          try {
            onSafetyFlag({
              source: 'live-share-group-workspace',
              student: peer.codename,
              groupName: g.name,
              text,
              crisis: safety.crisis,
              result: safety.result
            });
          } catch (_) {}
        }
      } else if (op === 'toggle_vote') {
        const cardId = String(msg.cardId || '');
        const card = board.cards.find(c => c.id === cardId && !c.quarantined);
        if (!card) return;
        const idx = card.votes.indexOf(peer.codename);
        if (idx >= 0) card.votes.splice(idx, 1);
        else card.votes.push(peer.codename);
        changed = true;
      } else if (op === 'remove_own_card') {
        const cardId = String(msg.cardId || '');
        const idx = board.cards.findIndex(c => c.id === cardId && c.authorPeerId === peer.peerId && !c.quarantined);
        if (idx < 0) return;
        board.cards.splice(idx, 1);
        changed = true;
      } else if (op === 'update_draft') {
        const nextDraft = String(msg.draft || '').slice(0, LIVE_SHARE_MAX_DRAFT_CHARS);
        const safety = _lsScreenPulseTextSafety(nextDraft);
        if (safety.flagged) {
          if (typeof onSafetyFlag === 'function') {
            try {
              onSafetyFlag({
                source: 'live-share-group-workspace',
                student: peer.codename,
                groupName: g.name,
                text: nextDraft,
                crisis: safety.crisis,
                result: safety.result
              });
            } catch (_) {}
          }
          return;
        }
        board.draft = nextDraft;
        board.draftAuthor = peer.codename;
        board.draftAt = now;
        changed = true;
      } else if (op === 'submit_response') {
        const hasContent = Boolean(board.draft.trim() || board.cards.some(c => !c.quarantined));
        if (!hasContent) return;
        board.submittedAt = now;
        board.submittedBy = peer.codename;
        const memberNames = getGroupMembers(gid).map(m => m.codename).join(', ');
        const safeCards = board.cards.filter(c => !c.quarantined).map(c => `[${c.column}] ${c.author}: ${c.text}`);
        const summaryText = board.draft.trim() || safeCards.join(' | ');
        const entry = {
          id: 'grpws_' + now.toString(36) + '_' + Math.random().toString(36).slice(2, 6),
          workspaceId: activeGroupWorkspace.id,
          groupId: gid,
          peerId: peer.peerId,
          codename: `${g.name}${memberNames ? ` (${memberNames})` : ''}`,
          resourceId: `group-workspace:${activeGroupWorkspace.prompt.slice(0, 40)}`,
          payload: {
            answer: summaryText,
            groupId: gid,
            groupName: g.name,
            draft: board.draft.trim(),
            cardCount: safeCards.length,
            submittedBy: peer.codename
          },
          at: now,
          receivedAt: now
        };
        const existingIdx = responses.findIndex(r => r && r.workspaceId === activeGroupWorkspace.id && r.groupId === gid);
        if (existingIdx >= 0) responses[existingIdx] = Object.assign({}, responses[existingIdx], entry, { id: responses[existingIdx].id });
        else responses.push(entry);
        peer.answerCount = (peer.answerCount || 0) + 1;
        try { onResponse(entry); } catch (_) {}
        changed = true;
      }

      if (changed) {
        broadcastGroupWorkspaceToGroup(gid);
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

    if (msg.kind === 'focus-resource' && msg.resourceId) {
      try { onFocusResource(String(msg.resourceId), String(msg.title || '')); } catch (_) {}
      return;
    }

    if (msg.kind === 'res' && msg.rid && typeof msg.part === 'number' && typeof msg.of === 'number') {
      const partNum = Math.floor(msg.part);
      const totalParts = Math.floor(msg.of);
      if (!Number.isFinite(msg.part) || !Number.isFinite(msg.of) || partNum !== msg.part || totalParts !== msg.of || totalParts < 1 || totalParts > LIVE_SHARE_MAX_PACK_CHUNKS || partNum < 1 || partNum > totalParts) {
        return;
      }
      const ridKey = String(msg.rid).slice(0, 128);
      let bucket = reassembly.get(ridKey);
      if (!bucket) {
        if (reassembly.size >= LIVE_SHARE_MAX_INFLIGHT_PACKS) {
          const oldestKey = reassembly.keys().next().value;
          if (oldestKey !== undefined) reassembly.delete(oldestKey);
        }
        bucket = { of: totalParts, chunks: new Array(totalParts), count: 0 };
        reassembly.set(ridKey, bucket);
      }
      if (partNum > bucket.of) return;
      if (bucket.chunks[partNum - 1] === undefined) bucket.count += 1;
      bucket.chunks[partNum - 1] = String(msg.data || '');
      if (bucket.count === bucket.of) {
        reassembly.delete(ridKey);
        try {
          const item = await decodePack(bucket.chunks.join(''));
          onResource(item, { open: msg.open !== false, quiet: msg.quiet === true });
        } catch (_) {}
      }
    }
  };

  const cleanupTransport = () => {
    clearTimer();
    if (signalReleaseTimer) { clearTimeout(signalReleaseTimer); signalReleaseTimer = null; }
    try { dc && dc.close(); } catch (_) {}
    try { pc && pc.close(); } catch (_) {}
    try { ws && ws.close(); } catch (_) {}
    dc = null;
    pc = null;
    ws = null;
  };

  const scheduleReconnect = () => {
    if (manuallyEnded || status === 'pin_rejected' || status === 'room_locked' || status === 'ended') return;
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
    if (!cleanMm || (!WebSocketImpl && typeof fetchImpl !== 'function') || !RTCPeerConnectionImpl) {
      status = hasConnectedOnce ? 'teacher_offline' : 'blocked';
      notify();
      return;
    }
    status = hasConnectedOnce ? 'reconnecting' : 'connecting';
    notify();

    let attemptLink = null;
    // A first join whose direct link is already forming (teacher's offer applied, link not failed)
    // is not "blocked" yet. Saying so at the first deadline showed the blocked-network message on
    // phones that connected a moment later. It keeps "connecting" until the link fails or the
    // longer deadline passes.
    const linkStillForming = () => {
      if (!attemptLink || attemptLink !== pc) return false;
      const ice = String(attemptLink.iceConnectionState || '');
      return Boolean(attemptLink.remoteDescription) && ice !== 'failed' && ice !== 'closed';
    };
    const armConnectTimer = (ms, last) => {
      clearTimer();
      connectTimer = setTimeout(() => {
        connectTimer = null;
        if (status === 'connecting') {
          if (!last && connectGraceMs > 0 && linkStillForming()) {
            armConnectTimer(connectGraceMs, true);
            return;
          }
          status = 'blocked';
          notify();
        } else if (status === 'reconnecting') {
          scheduleReconnect();
        }
      }, ms);
    };
    armConnectTimer(connectTimeoutMs, false);

    let districtIcePromise = null;
    const localPc = new RTCPeerConnectionImpl(rtcConfig);
    pc = localPc;
    attemptLink = localPc;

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

    let wsUrl = '';
    const attachStudentSignalSocket = () => {
      let localWs = null;
      if (!useHttpSignalFallback && WebSocketImpl) {
        try {
          localWs = new WebSocketImpl(wsUrl);
          signalTransport = 'ws';
        } catch (_) {
          if (typeof fetchImpl === 'function') {
            useHttpSignalFallback = true;
            signalTransport = 'http';
            localWs = createLiveShareHttpSignalSocket(wsUrl, { fetchImpl });
          } else {
            clearTimer();
            status = hasConnectedOnce ? 'teacher_offline' : 'blocked';
            notify();
            return;
          }
        }
      } else if (typeof fetchImpl === 'function') {
        useHttpSignalFallback = true;
        signalTransport = 'http';
        localWs = createLiveShareHttpSignalSocket(wsUrl, { fetchImpl });
      } else {
        clearTimer();
        status = hasConnectedOnce ? 'teacher_offline' : 'blocked';
        notify();
        return;
      }
      ws = localWs;
      localWs.onmessage = (ev) => {
        signalRecvChain = signalRecvChain.catch(() => {}).then(async () => {
          if (localWs !== ws) return;
          let msg;
          try { msg = _lsSafeJsonParse(String(ev.data || '')); } catch (_) { return; }
          if (!msg || typeof msg !== 'object') return;
          if (msg.type === 'welcome' && msg.role === 'student') {
            if (msg.districtTurn === true && _lsDistrictIceUrl(cleanMm) && !districtIcePromise) {
              districtIcePromise = Promise.all([relayRoomPromise, relayTokenPromise])
                .then(([room, token]) => _lsFetchDistrictIce(cleanMm, room, token, fetchImpl))
                .catch(() => _LS_DISTRICT_ICE_OFF);
            }
            return;
          }
          if (msg.type === 'sealed') {
            const unsealed = await _lsUnsealSignalPayload(signalKeyPromise, code, msg, 'teacher', teacherVerifyKeyPromise);
            if (!unsealed) return;
            msg = unsealed;
          } else if (_LS_HANDSHAKE_TYPES[msg.type]) {
            return; // Plaintext handshakes are refused: only the sealed form is trusted.
          }
          if (msg.type === 'offer' && msg.sdp) {
            try {
              await localPc.setRemoteDescription({ type: 'offer', sdp: msg.sdp });
              const withRelay = districtIcePromise ? await _lsWithDistrictIce(rtcConfig, districtIcePromise) : rtcConfig;
              if (localPc !== pc || localWs !== ws || manuallyEnded) return;
              if (withRelay !== rtcConfig && typeof localPc.setConfiguration === 'function') {
                try { localPc.setConfiguration(withRelay); } catch (_) {}
              }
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
            if (status === 'pin_rejected' || status === 'room_locked') return;
            // If our direct encrypted DataChannel is STILL open, ignore transient signaling closes
            // caused by teacher Wi-Fi hiccups — genuine class end arrives over DTLS ('session-ended').
            if ((msg.reason === 'teacher_closed' || msg.reason === 'teacher_offline') && status === 'connected' && dc && dc.readyState === 'open') {
              return;
            }
            if (msg.reason === 'wrong_pin') {
              status = 'pin_rejected';
            } else if (msg.reason === 'room_locked') {
              status = 'room_locked';
            } else if ((msg.reason === 'teacher_closed' || msg.reason === 'teacher_offline') && hasConnectedOnce) {
              scheduleReconnect();
              return;
            } else {
              status = 'ended';
            }
            notify();
          }
        });
      };
      localWs.onerror = (err) => {
        if (localWs !== ws) return;
        if (!useHttpSignalFallback && typeof fetchImpl === 'function' && (status === 'connecting' || status === 'reconnecting')) {
          useHttpSignalFallback = true;
          try { localWs.close(); } catch (_) {}
          attachStudentSignalSocket();
          return;
        }
        if (status === 'connecting') {
          // The relay has done its job once the offer is applied; the connect timer decides from here.
          if (linkStillForming()) return;
          clearTimer();
          // The relay answered and said no such class (ended, old code, or the two devices run
          // different app versions). That is not a blocked network, so it gets its own status.
          status = /open_failed_(403|404|410)$/.test(String((err && err.message) || '')) ? 'not_found' : 'blocked';
          notify();
        } else if (status === 'reconnecting') {
          scheduleReconnect();
        }
      };
    };
    const attemptPc = localPc;
    Promise.all([
      relayTokenPromise,
      relayRoomPromise,
      signalKeyPromise,
      dataKeyPromise,
      teacherVerifyKeyPromise || Promise.resolve(null)
    ]).then(([relayToken, relayRoom, signalKey, dataKey, teacherVerifyKey]) => {
      if (attemptPc !== pc || manuallyEnded) return;
      if (!relayToken || !relayRoom || !signalKey || !dataKey || (rawTeacherPublicKey && !teacherVerifyKey)) {
        clearTimer();
        status = 'blocked';
        notify();
        return;
      }
      wsUrl = `${cleanMm}?room=${encodeURIComponent(relayRoom)}&role=student&secret=${encodeURIComponent(relayToken)}`;
      attachStudentSignalSocket();
    });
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

  const setNeedsMoreTime = (needed) => {
    needsMoreTime = !!needed;
    sendData({ kind: 'pace-signal', type: 'pace-signal', needsMoreTime });
    notify();
  };

  const sendAnswer = (resourceId, payload) => sendData({ kind: 'answer', resourceId, payload });

  const sendPulseReply = (choice, optionIndex = undefined) => {
    if (!activePulse) return false;
    const isText = activePulse.responseType === 'text';
    if (isText) {
      const clean = String(choice || '').trim().slice(0, 240);
      if (!clean) return false;
      myPulseChoice = clean;
      myPulseOptionIndex = -1;
      const ok = sendData({ kind: 'pulse-reply', pulseId: activePulse.id, choice: clean });
      notify();
      return ok;
    }
    let resolvedIdx = -1;
    if (Number.isInteger(optionIndex) && optionIndex >= 0 && optionIndex < activePulse.options.length) {
      resolvedIdx = optionIndex;
    } else if (typeof choice === 'number' && Number.isInteger(choice) && choice >= 0 && choice < activePulse.options.length) {
      resolvedIdx = choice;
    } else {
      const clean = String(choice || '').trim().slice(0, 60);
      if (!clean) return false;
      resolvedIdx = activePulse.options.indexOf(clean);
    }
    if (resolvedIdx < 0) return false;
    const canonicalChoice = activePulse.options[resolvedIdx];
    myPulseChoice = canonicalChoice;
    myPulseOptionIndex = resolvedIdx;
    const ok = sendData({ kind: 'pulse-reply', pulseId: activePulse.id, choice: canonicalChoice, optionIndex: resolvedIdx });
    notify();
    return ok;
  };

  const addWorkspaceCard = (column, text) => {
    if (!groupWorkspace || groupWorkspace.locked) return false;
    const cleanText = String(text || '').trim().slice(0, 280);
    if (!cleanText) return false;
    return sendData({
      kind: 'group-workspace-op',
      workspaceId: groupWorkspace.id,
      op: 'add_card',
      column: String(column || ''),
      text: cleanText
    });
  };

  const toggleWorkspaceCardVote = (cardId) => {
    if (!groupWorkspace || groupWorkspace.locked || !cardId) return false;
    return sendData({
      kind: 'group-workspace-op',
      workspaceId: groupWorkspace.id,
      op: 'toggle_vote',
      cardId: String(cardId)
    });
  };

  const removeOwnWorkspaceCard = (cardId) => {
    if (!groupWorkspace || groupWorkspace.locked || !cardId) return false;
    return sendData({
      kind: 'group-workspace-op',
      workspaceId: groupWorkspace.id,
      op: 'remove_own_card',
      cardId: String(cardId)
    });
  };

  const updateWorkspaceDraft = (draft) => {
    if (!groupWorkspace || groupWorkspace.locked) return false;
    return sendData({
      kind: 'group-workspace-op',
      workspaceId: groupWorkspace.id,
      op: 'update_draft',
      draft: String(draft || '').slice(0, 1200)
    });
  };

  const submitGroupWorkspaceResponse = () => {
    if (!groupWorkspace || groupWorkspace.locked) return false;
    return sendData({
      kind: 'group-workspace-op',
      workspaceId: groupWorkspace.id,
      op: 'submit_response'
    });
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
    myPulseChoice = '';
    myPulseOptionIndex = -1;
    needsMoreTime = false;
    attentionPaused = false;
    followTeacher = false;
    lockedResourceId = '';
    activeTimer = null;
    groupId = '';
    groupName = '';
    groupColor = '';
    groupMembers = [];
    groupWorkspace = null;
    try { sendData({ kind: 'student-left' }); } catch (_) {}
    try { sendSignal({ type: 'bye', reason: 'student_left' }); } catch (_) {}
    clearTimer();
    if (signalReleaseTimer) { clearTimeout(signalReleaseTimer); signalReleaseTimer = null; }
    const pendingSend = dcSendChain;
    const closingDc = dc;
    const closingPc = pc;
    const closingWs = ws;
    dc = null;
    pc = null;
    ws = null;
    pendingSend.catch(() => {}).finally(() => {
      try { closingDc && closingDc.close(); } catch (_) {}
      try { closingPc && closingPc.close(); } catch (_) {}
      try { closingWs && closingWs.close(); } catch (_) {}
    });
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
    setNeedsMoreTime,
    sendAnswer,
    sendPulseReply,
    addWorkspaceCard,
    toggleWorkspaceCardVote,
    removeOwnWorkspaceCard,
    updateWorkspaceDraft,
    submitGroupWorkspaceResponse,
    disconnect,
    getSnapshot: snapshot,
    sessionAdapter
  };
}

const LIVE_SHARE_THEME_CSS = `
[data-live-share-student-workspace] { max-height: calc(100vh - 10rem); max-height: calc(100dvh - 10rem); overflow-y: auto; overscroll-behavior: contain; }
.theme-dark .allo-live-share-dialog { background: #0f172a !important; color: #f1f5f9 !important; border: 1px solid #334155 !important; }
.theme-dark .allo-live-share-dialog :is(h2, h3, strong, .text-slate-900, .text-slate-800, .text-slate-700, .text-indigo-950, .text-indigo-900, .text-indigo-800, .text-emerald-950, .text-emerald-900) { color: #f8fafc !important; }
.theme-dark .allo-live-share-dialog :is(p, label, summary, .text-slate-600, .text-slate-500) { color: #cbd5e1 !important; }
.theme-dark .allo-live-share-dialog :is(.text-emerald-800, .text-emerald-700) { color: #6ee7b7 !important; }
.theme-dark .allo-live-share-card { background: #1e293b !important; border-color: #334155 !important; color: #e2e8f0 !important; }
.theme-dark .allo-live-share-dialog :is([data-live-share-workspace-card], [data-live-share-workspace-draft-preview], [data-live-share-peer-resource], .bg-slate-50, .bg-slate-100, .bg-indigo-100, .bg-emerald-100, .bg-amber-100) { background: #0f172a !important; border-color: #475569 !important; color: #f1f5f9 !important; }
.theme-dark .allo-live-share-dialog .bg-white > span { color: #1e293b !important; }
.theme-dark .allo-live-share-dialog [data-live-share-workspace-card] span,
.theme-dark .allo-live-share-dialog [data-live-share-workspace-draft-preview] * { color: #e2e8f0 !important; }
.theme-dark .allo-live-share-input { background: #0b1220 !important; border-color: #475569 !important; color: #f8fafc !important; }
.theme-dark .allo-live-share-soft-btn { background: #1e293b !important; border-color: #475569 !important; color: #f1f5f9 !important; }
.theme-dark .allo-live-share-soft-btn:hover { background: #334155 !important; }
.theme-dark [data-live-share-student-bar] .allo-live-share-student-strip { background: #064e3b !important; border-color: #10b981 !important; color: #ecfdf5 !important; }
.theme-dark [data-live-share-student-bar] .allo-live-share-student-strip-warn { background: #451a03 !important; border-color: #f59e0b !important; color: #fef3c7 !important; }
.theme-dark [data-live-share-student-pulse] { background: #1e1b4b !important; border-color: #6366f1 !important; color: #e0e7ff !important; }
.theme-dark [data-live-share-student-workspace] { background: #0f172a !important; border-color: #6366f1 !important; color: #f1f5f9 !important; }
.theme-dark [data-live-share-student-workspace] :is(strong, p, span, label, div) { color: #f1f5f9 !important; }
.theme-dark [data-live-share-student-workspace] .allo-live-share-card { background: #1e293b !important; border-color: #334155 !important; color: #f1f5f9 !important; }
.theme-dark [data-live-share-student-workspace] :is([data-live-share-student-workspace-card], .bg-indigo-100, .bg-slate-50) { background: #0f172a !important; border-color: #475569 !important; color: #f1f5f9 !important; }
.theme-dark [data-live-share-student-bar] .allo-live-share-student-chip { background: #0f172a !important; border-color: #475569 !important; color: #f1f5f9 !important; }
.theme-contrast .allo-live-share-dialog { background: #000 !important; color: #fff !important; border: 2px solid #facc15 !important; }
.theme-contrast .allo-live-share-dialog :is(h2, h3, strong, .text-indigo-950, .text-indigo-900, .text-indigo-800) { color: #fef08a !important; }
.theme-contrast .allo-live-share-dialog :is(p, label, summary, div, span, .text-slate-900, .text-slate-800, .text-slate-700, .text-slate-600, .text-slate-500, .text-emerald-950, .text-emerald-800) { color: #fff !important; }
.theme-contrast .allo-live-share-card { background: #000 !important; border: 2px solid #fff !important; color: #fff !important; }
.theme-contrast .allo-live-share-dialog :is([data-live-share-workspace-card], [data-live-share-workspace-draft-preview], [data-live-share-peer-resource], .bg-slate-50, .bg-slate-100, .bg-indigo-100, .bg-emerald-100, .bg-amber-100) { background: #000 !important; border: 1px solid #fff !important; color: #fff !important; }
.theme-contrast .allo-live-share-dialog .bg-white > span { color: #000 !important; }
.theme-contrast .allo-live-share-dialog button:is(.bg-indigo-700, .bg-emerald-700):not(:disabled):not([aria-disabled="true"]) { background: #facc15 !important; border: 2px solid #facc15 !important; color: #000 !important; }
.theme-contrast .allo-live-share-input { background: #000 !important; border: 2px solid #facc15 !important; color: #fff !important; }
.theme-contrast .allo-live-share-soft-btn { background: #000 !important; border: 2px solid #facc15 !important; color: #fef08a !important; }
.theme-contrast [data-live-share-student-bar] .allo-live-share-student-strip,
.theme-contrast [data-live-share-student-bar] .allo-live-share-student-strip-warn,
.theme-contrast [data-live-share-student-pulse],
.theme-contrast [data-live-share-student-workspace] { background: #000 !important; border-color: #facc15 !important; color: #fff !important; }
.theme-contrast [data-live-share-student-workspace] :is(strong, p, span, label, div) { color: #fff !important; }
.theme-contrast [data-live-share-student-workspace] :is(.allo-live-share-card, [data-live-share-student-workspace-card], .bg-indigo-100, .bg-slate-50) { background: #000 !important; border: 2px solid #fff !important; color: #fff !important; }
.theme-contrast [data-live-share-student-workspace] button:is(.bg-indigo-700, .bg-emerald-700):not(:disabled):not([aria-disabled="true"]) { background: #facc15 !important; border: 2px solid #facc15 !important; color: #000 !important; }
.theme-contrast [data-live-share-student-bar] .allo-live-share-student-chip { background: #000 !important; border: 2px solid #facc15 !important; color: #fef08a !important; }
.allo-live-share-color-swatch { border: 2px solid rgba(15, 23, 42, 0.25); }
.allo-live-share-color-swatch[aria-pressed="true"] { border-color: #0f172a; box-shadow: 0 0 0 2px #ffffff, 0 0 0 4px #0f172a; }
.theme-dark .allo-live-share-color-swatch { border: 2px solid rgba(255, 255, 255, 0.7); }
.theme-dark .allo-live-share-color-swatch[aria-pressed="true"] { border-color: #ffffff; box-shadow: 0 0 0 2px #0f172a, 0 0 0 4px #ffffff; }
.theme-contrast .allo-live-share-color-swatch { border: 2px solid #ffffff !important; }
.theme-contrast .allo-live-share-color-swatch[aria-pressed="true"] { border-color: #facc15 !important; box-shadow: 0 0 0 2px #000000, 0 0 0 4px #facc15 !important; }
.allo-live-share-color-dot { border: 1.5px solid rgba(15, 23, 42, 0.28); }
.theme-dark .allo-live-share-color-dot { border: 1.5px solid rgba(255, 255, 255, 0.78); }
.theme-contrast .allo-live-share-color-dot { border: 1.5px solid #ffffff !important; }
[data-ls-end="3"] { inset-inline-end: 0.75rem; }
[data-ls-end="4"] { inset-inline-end: 1rem; }
[data-ls-end="5"] { inset-inline-end: 1.25rem; }
[data-ls-pe-14] { padding-inline-end: 3.5rem; }
:is(.theme-dark, html.dark, [data-reading-theme="dark"]) :is(.allo-live-share-dialog, [data-live-share-student-workspace], [data-live-share-student-bar]) button:is(:disabled, [aria-disabled="true"]) { background: #0f172a !important; border: 1px dashed #64748b !important; color: #94a3b8 !important; opacity: 1 !important; }
:is(.theme-dark, html.dark, [data-reading-theme="dark"]) :is(.allo-live-share-dialog, [data-live-share-student-workspace], [data-live-share-student-bar]) button:is(:disabled, [aria-disabled="true"]) * { color: #94a3b8 !important; }
:is(.theme-contrast, [data-reading-theme="highContrast"]) :is(.allo-live-share-dialog, [data-live-share-student-workspace], [data-live-share-student-bar]) button:hover:not(:disabled):not([aria-disabled="true"]) { background: #facc15 !important; border-color: #facc15 !important; color: #000 !important; }
:is(.theme-contrast, [data-reading-theme="highContrast"]) :is(.allo-live-share-dialog, [data-live-share-student-workspace], [data-live-share-student-bar]) button:hover:not(:disabled):not([aria-disabled="true"]) * { color: #000 !important; }
:is(.theme-contrast, [data-reading-theme="highContrast"]) :is(.allo-live-share-dialog, [data-live-share-student-workspace], [data-live-share-student-bar]) button:is(.bg-indigo-700, .bg-emerald-700, [aria-pressed="true"]):hover:not(:disabled):not([aria-disabled="true"]) { background: #000 !important; border-color: #facc15 !important; color: #fef08a !important; outline: 2px solid #fff !important; outline-offset: 1px !important; }
:is(.theme-contrast, [data-reading-theme="highContrast"]) :is(.allo-live-share-dialog, [data-live-share-student-workspace], [data-live-share-student-bar]) button:is(.bg-indigo-700, .bg-emerald-700, [aria-pressed="true"]):hover:not(:disabled):not([aria-disabled="true"]) * { color: #fef08a !important; }
:is(.theme-contrast, [data-reading-theme="highContrast"]) :is(.allo-live-share-dialog, [data-live-share-student-workspace], [data-live-share-student-bar]) button:is(:disabled, [aria-disabled="true"]) { background: #000 !important; border: 2px dashed #94a3b8 !important; color: #cbd5e1 !important; opacity: 1 !important; }
:is(.theme-contrast, [data-reading-theme="highContrast"]) :is(.allo-live-share-dialog, [data-live-share-student-workspace], [data-live-share-student-bar]) button:is(:disabled, [aria-disabled="true"]) * { color: #cbd5e1 !important; }
:is(.allo-live-share-dialog, [data-live-share-student-workspace], [data-live-share-student-bar]) :is(button, a, input, select, textarea, summary, [tabindex]):focus-visible { outline: 3px solid #2563eb !important; outline-offset: 2px !important; }
@media (forced-colors: active) {
  .allo-live-share-dialog,
  .allo-live-share-card,
  [data-live-share-student-bar] .allo-live-share-student-strip,
  [data-live-share-student-bar] .allo-live-share-student-strip-warn,
  [data-live-share-student-pulse],
  [data-live-share-student-workspace],
  [data-live-share-student-bar] .allo-live-share-student-chip { background: Canvas !important; color: CanvasText !important; border: 2px solid CanvasText !important; forced-color-adjust: auto; }
  :is(.allo-live-share-dialog, [data-live-share-student-bar], [data-live-share-student-workspace], [data-live-share-student-join]) :where(button, input, select, textarea) { background: ButtonFace !important; color: ButtonText !important; border: 2px solid ButtonText !important; }
  :is(.allo-live-share-dialog, [data-live-share-student-bar], [data-live-share-student-workspace], [data-live-share-student-join]) button:is([aria-pressed="true"], [aria-selected="true"]) { forced-color-adjust: none; background: Highlight !important; color: HighlightText !important; border: 2px solid Highlight !important; }
  .allo-live-share-color-swatch[aria-pressed="true"] { forced-color-adjust: none; outline: 3px solid Highlight !important; outline-offset: 2px !important; }
  :is(.allo-live-share-dialog, [data-live-share-student-bar], [data-live-share-student-workspace], [data-live-share-student-join]) :is(button, a, input, select, textarea, summary, [tabindex]):focus-visible,
  :is(.allo-live-share-dialog, [data-live-share-student-bar], [data-live-share-student-workspace], [data-live-share-student-join]) :focus-visible { outline: 3px solid Highlight !important; outline-offset: 2px !important; }
}
@media (prefers-reduced-motion: reduce) {
  :is(.allo-live-share-dialog, [data-live-share-dock], [data-live-share-panel], [data-live-share-student-bar], [data-live-share-student-pulse], [data-live-share-student-workspace], [data-live-share-attention-overlay], [data-live-share-student-join]),
  :is(.allo-live-share-dialog, [data-live-share-dock], [data-live-share-panel], [data-live-share-student-bar], [data-live-share-student-pulse], [data-live-share-student-workspace], [data-live-share-attention-overlay], [data-live-share-student-join]) * { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; }
}
@media print {
  .allo-live-share-dialog,
  [data-live-share-dock],
  [data-live-share-panel],
  [data-live-share-shortcuts-popover],
  [data-live-share-student-shortcuts-popover],
  [data-live-share-student-bar],
  [data-live-share-student-pulse],
  [data-live-share-student-workspace],
  [data-live-share-attention-overlay],
  [data-live-share-student-join] { display: none !important; }
}
`;

function ensureLiveShareA11yCss() {
  try {
    if (typeof document === 'undefined' || !document.head) return null;
    let style = document.getElementById('allo-live-share-a11y-css');
    if (!style) {
      style = document.createElement('style');
      style.id = 'allo-live-share-a11y-css';
      style.textContent = LIVE_SHARE_THEME_CSS;
      document.head.appendChild(style);
    }
    return style;
  } catch (_) {
    return null;
  }
}

function ensureLiveShareStatusRegion() {
  try {
    if (typeof document === 'undefined' || !document.body) return null;
    let region = document.getElementById('allo-live-share-status');
    if (!region) {
      region = document.createElement('div');
      region.id = 'allo-live-share-status';
      region.setAttribute('role', 'status');
      region.setAttribute('aria-live', 'polite');
      region.setAttribute('aria-atomic', 'true');
      region.setAttribute('data-live-share-status-region', 'true');
      region.style.cssText = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;';
      document.body.appendChild(region);
    }
    return region;
  } catch (_) {
    return null;
  }
}

function announceLiveShareStatus(message) {
  const clean = String(message == null ? '' : message).trim();
  if (!clean) return '';
  try {
    const region = ensureLiveShareStatusRegion();
    if (region) {
      region.textContent = '';
      region.textContent = clean;
    }
    if (typeof window !== 'undefined' && typeof window.announceToSR === 'function') {
      window.announceToSR(clean);
    }
  } catch (_) {}
  return clean;
}

ensureLiveShareA11yCss();

function _lsSvgToDataUrl(svgText) {
  const s = String(svgText || '').trim();
  if (!s || !s.startsWith('<svg')) return '';
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
}

function _lsFormatRemaining(expiresAt) {
  const ms = Number(expiresAt || 0) - Date.now();
  if (!Number.isFinite(ms) || ms <= 0) return '';
  const totalMins = Math.max(1, Math.round(ms / 60000));
  const hrs = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  if (hrs > 0) return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
  return `${mins}m`;
}

// Both panels tick at the teacher's second boundaries. A late packet or
// a backgrounded tab must not leave the two displays a second apart.
function useLiveShareTimerNow(timer) {
  const endsAt = timer?.endsAt;
  const offset = timer?.clockOffsetMs || 0;
  const [now, setNow] = React.useState(() => Date.now() + offset);
  React.useEffect(() => {
    if (!endsAt) return undefined;
    let timeout;
    const tick = () => {
      clearTimeout(timeout);
      const current = Date.now() + offset;
      setNow(current);
      const left = endsAt - current;
      if (left > 0) timeout = setTimeout(tick, left % 1000 || 1000);
    };
    tick();
    document.addEventListener('visibilitychange', tick);
    window.addEventListener('pageshow', tick);
    return () => {
      clearTimeout(timeout);
      document.removeEventListener('visibilitychange', tick);
      window.removeEventListener('pageshow', tick);
    };
  }, [endsAt, offset]);
  return now;
}

function _lsTimerLabel(timer, now, tx) {
  if (timer.paused) return tx('session.timer_paused', 'Paused') + ' ' + _lsFormatCountdown(timer.remainingMs, 0);
  return timer.endsAt <= now ? tx('live_share.times_up', "Time's up") : _lsFormatCountdown(timer.endsAt, now);
}

function _lsFormatCountdown(endsAt, nowMs = Date.now()) {
  const remSec = Math.ceil((Number(endsAt || 0) - nowMs) / 1000);
  if (!Number.isFinite(remSec)) return '';
  if (remSec <= 0) return '00:00';
  const mins = Math.floor(remSec / 60);
  const secs = remSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function formatLiveShareSelfTestReport(result, matchmakerUrl = '') {
  if (!result || typeof result !== 'object') return '';
  let mmHost = 'not configured';
  try { if (matchmakerUrl) mmHost = new URL(matchmakerUrl).host; } catch (_) {}
  const inIframe = typeof window !== 'undefined' && window.self !== window.top;
  return [
    'AlloFlow Live Class Share — WebRTC Readiness Report (zero PII / zero IPs)',
    `Frame: ${inIframe ? 'embedded iframe (e.g. Gemini Canvas)' : 'top-level browser tab'}`,
    `Verdict: ${result.verdict || 'unknown'}`,
    `DataChannel loopback: ${result.dataChannelOk ? `OK (${result.rttMs || 0} ms)` : 'BLOCKED'}`,
    `ICE candidates: local Wi-Fi (host)=${result.hostCandidate ? 'yes' : 'no'}, Cloudflare STUN (srflx)=${result.srflxCandidate ? 'yes' : 'no'}, district TURN (relay)=${result.relayCandidate ? 'yes' : 'no'}`,
    `Matchmaker host: ${mmHost}`,
    ...(result.relay ? [`Relay check: ${result.relay.status} — ${result.relay.summary || ''}`] : []),
    `Summary: ${result.summary || ''}`
  ].join('\n');
}

function _lsFormatAnswerPreview(payload) {
  if (payload === null || payload === undefined) return '';
  if (typeof payload === 'string' || typeof payload === 'number' || typeof payload === 'boolean') {
    return String(payload).slice(0, 120);
  }
  if (typeof payload === 'object') {
    if ('choice' in payload && payload.choice != null) return String(payload.choice).slice(0, 120);
    if ('answer' in payload && payload.answer != null) return String(payload.answer).slice(0, 120);
    if ('text' in payload && payload.text != null) return String(payload.text).slice(0, 120);
    try { return JSON.stringify(payload).slice(0, 120); } catch (_) { return ''; }
  }
  return '';
}

const LIVE_SHARE_RECENT_PULSES_KEY = 'alloflow_live_share_recent_pulses';
const LIVE_SHARE_PULSE_STARTERS = [
  'How confident do you feel?',
  'Ready to move on?',
  'One key takeaway from today'
];

function _lsReadRecentPulses() {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = _lsSafeJsonParse(localStorage.getItem(LIVE_SHARE_RECENT_PULSES_KEY) || '[]');
    return Array.isArray(raw) ? raw.filter(x => typeof x === 'string' && x.trim()).slice(0, 3) : [];
  } catch (_) {
    return [];
  }
}

function _lsSaveRecentPulse(question) {
  const clean = String(question || '').trim().slice(0, 140);
  if (!clean) return _lsReadRecentPulses();
  const next = [clean, ..._lsReadRecentPulses().filter(x => x.toLowerCase() !== clean.toLowerCase())].slice(0, 3);
  try {
    if (typeof window !== 'undefined' && typeof window.__alloSafeSetItem === 'function') window.__alloSafeSetItem(LIVE_SHARE_RECENT_PULSES_KEY, JSON.stringify(next));
    else if (typeof localStorage !== 'undefined') localStorage.setItem(LIVE_SHARE_RECENT_PULSES_KEY, JSON.stringify(next));
  } catch (_) {}
  return next;
}

function _lsPlayHandChime() {
  try {
    if (typeof window === 'undefined') return;
    if (window.__alloMuted || window.isGlobalMuted) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes = [659.25, 880]; // gentle E5 -> A5 two-note chime
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.11);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.11 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.11 + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.11);
      osc.stop(now + idx * 0.11 + 0.2);
    });
    setTimeout(() => { try { ctx.close(); } catch (_) {} }, 500);
  } catch (_) {}
}

// ── Teacher Live Share Panel UI ─────────────────────────────────────────────
function LiveSharePanel(props) {
  const {
    onClose = () => {},
    activeResource = null,
    history = [],
    onExportLessonFile = null,
    onOpenMailbox = null,
    onOpenGroupModal = null,
    onOpenLiveDock = null,
    addToast = () => {},
    getStudentSafeResources = null,
    onSafetyFlag = null,
    createHub = createLiveShareTeacherHub,
    selfTestRunner = runLiveShareSelfTest,
    relayChecker = checkLiveShareRelay,
    t = () => ''
  } = props || {};

  const tx = _lsTranslate(t);
  const tr = tx;

  const [matchmakerInput, setMatchmakerInput] = React.useState(() => getStoredLiveShareMatchmakerUrl());
  const [pendingRelaySetup, setPendingRelaySetup] = React.useState(() => {
    const parsed = parseLiveShareRelaySetupParam();
    if (!parsed) return null;
    const currentClean = sanitizeLiveShareMatchmakerUrl(getStoredLiveShareMatchmakerUrl());
    return parsed.url === currentClean ? null : parsed;
  });
  const [blurRelayCheck, setBlurRelayCheck] = React.useState({ checking: false, result: null });
  const lastCheckedRelayRef = React.useRef(null);
  const blurRelaySeqRef = React.useRef(0);
  if (lastCheckedRelayRef.current === null) {
    lastCheckedRelayRef.current = String(matchmakerInput || '').trim();
  }
  const [turnInput, setTurnInput] = React.useState(() => {
    try { return localStorage.getItem(LIVE_SHARE_TURN_STORAGE_KEY) || ''; } catch (_) { return ''; }
  });
  const [requirePin, setRequirePin] = React.useState(false);
  const [pinCode, setPinCode] = React.useState(() => generateLiveSharePin());
  const [allowFirstNames, setAllowFirstNames] = React.useState(false);
  const [autoPushOnStart, setAutoPushOnStart] = React.useState(false);
  const [hidePulseNames, setHidePulseNames] = React.useState(false);
  const [hubState, setHubState] = React.useState(null);
  const [pushStatus, setPushStatus] = React.useState('');
  const [copied, setCopied] = React.useState(false);
  const [inviteCopied, setInviteCopied] = React.useState(false);
  const [minimized, setMinimized] = React.useState(false);
  const [dockCollapsed, setDockCollapsed] = React.useState(false);
  const [handAlertSound, setHandAlertSound] = React.useState(true);
  const prevRaisedPeerIdsRef = React.useRef(new Set());
  const [projectorOpen, setProjectorOpen] = React.useState(false);
  const projectorFromDockRef = React.useRef(false);
  const [qrDataUrl, setQrDataUrl] = React.useState('');
  const [selectedResourceId, setSelectedResourceId] = React.useState('');
  const [pulseQuestionInput, setPulseQuestionInput] = React.useState('');
  const [recentPulses, setRecentPulses] = React.useState(() => _lsReadRecentPulses());
  const [selectedPeerIds, setSelectedPeerIds] = React.useState([]);
  const [targetMode, setTargetMode] = React.useState('all'); // 'all' | 'custom'
  const [stagedEmptyGroupId, setStagedEmptyGroupId] = React.useState('');
  const [preferredGroupTargetId, setPreferredGroupTargetId] = React.useState('');
  const [bulkAssignGroupId, setBulkAssignGroupId] = React.useState('');
  const [includeSelectedInNewGroup, setIncludeSelectedInNewGroup] = React.useState(true);
  const [rosterFilter, setRosterFilter] = React.useState('');
  const [activeGroupFilter, setActiveGroupFilter] = React.useState('all');
  const [newGroupNameInput, setNewGroupNameInput] = React.useState('');
  const [newGroupColor, setNewGroupColor] = React.useState(LIVE_SHARE_GROUP_COLORS[0]);
  const [editingColorGroupId, setEditingColorGroupId] = React.useState('');
  const [autoBalanceCount, setAutoBalanceCount] = React.useState(2);
  const [groupPresets, setGroupPresets] = React.useState(() => readLiveShareGroupPresets());
  const [presetNameInput, setPresetNameInput] = React.useState('');
  const [includePresetCodenames, setIncludePresetCodenames] = React.useState(true);
  const [shortcutsOpen, setShortcutsOpen] = React.useState(false);
  const [liveAnnouncement, setLiveAnnouncement] = React.useState({ text: '', seq: 0 });
  const teacherShortcutHandlersRef = React.useRef(null);
  const [workspacePromptInput, setWorkspacePromptInput] = React.useState('');
  const [confirmEndClass, setConfirmEndClass] = React.useState(false);
  const [recovery, setRecovery] = React.useState('');
  const [waitingForJoin, setWaitingForJoin] = React.useState(false);
  const [savedRoom, setSavedRoom] = React.useState(() => getSavedLiveShareRoomState());
  const [selfTestState, setSelfTestState] = React.useState({ running: false, result: null });
  const selfTestSeqRef = React.useRef(0);
  const [selfTestCopied, setSelfTestCopied] = React.useState(false);
  const [relayLinkCopied, setRelayLinkCopied] = React.useState(false);
  const timerNow = useLiveShareTimerNow(hubState?.activeTimer);
  const hubRef = React.useRef(null);

  const safeHistory = React.useMemo(
    () => _lsFilterStudentSafeResources(history, getStudentSafeResources),
    [history, getStudentSafeResources]
  );

  const safeActiveResource = React.useMemo(() => {
    if (!activeResource || !activeResource.id) return null;
    const ok = _lsFilterStudentSafeResources([activeResource], getStudentSafeResources);
    return ok.find(item => item.id === activeResource.id) || null;
  }, [activeResource, getStudentSafeResources]);

  const targetResource = React.useMemo(() => {
    if (selectedResourceId) {
      const found = safeHistory.find(item => item.id === selectedResourceId);
      if (found) return found;
    }
    if (safeActiveResource && safeActiveResource.id) return safeActiveResource;
    return safeHistory.length ? safeHistory[safeHistory.length - 1] : null;
  }, [selectedResourceId, safeHistory, safeActiveResource]);

  const isLive = Boolean(hubState && (hubState.status === 'live' || hubState.status === 'connecting'));
  React.useEffect(() => {
    if (typeof props.onLiveRoomStateChange !== 'function') return undefined;
    props.onLiveRoomStateChange({ isLive, code: isLive ? String(hubState?.code || '') : '' });
    return undefined;
  }, [isLive, hubState?.code, props.onLiveRoomStateChange]);
  React.useEffect(() => () => {
    if (typeof props.onLiveRoomStateChange === 'function') {
      props.onLiveRoomStateChange({ isLive: false, code: '' });
    }
  }, [props.onLiveRoomStateChange]);
  React.useEffect(() => {
    if (props.expandRequestId && minimized) setMinimized(false);
  }, [props.expandRequestId]);

  React.useEffect(() => {
    if (!isLive || !Array.isArray(hubState?.responses) || hubState.responses.length === 0) return undefined;
    const onBeforeUnload = (ev) => {
      ev.preventDefault();
      ev.returnValue = '';
      return '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [isLive, hubState?.responses?.length]);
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
          const svg = await window.__alloMakeQrSvg(joinUrl, tx('live_share.join_qr_alt', 'Student join QR code'));
          if (!cancelled) setQrDataUrl(_lsSvgToDataUrl(svg));
          return;
        }
        if (typeof window !== 'undefined' && typeof window.qrcode === 'function') {
          const qr = window.qrcode(0, 'M');
          qr.addData(joinUrl);
          qr.make();
          const svg = qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true, title: tx('live_share.join_qr_alt', 'Student join QR code') });
          if (!cancelled) setQrDataUrl(_lsSvgToDataUrl(svg));
        }
      } catch (_) {
        if (!cancelled) setQrDataUrl('');
      }
    })();
    return () => { cancelled = true; };
  }, [joinUrl]);

  const closeProjector = React.useCallback(() => {
    setProjectorOpen(false);
    if (projectorFromDockRef.current) {
      projectorFromDockRef.current = false;
      setMinimized(true);
    }
  }, []);

  const announcePolite = React.useCallback((text) => {
    const clean = String(text || '').trim();
    if (!clean) return;
    setLiveAnnouncement(prev => ({ text: clean, seq: prev.seq + 1 }));
  }, []);

  React.useEffect(() => {
    if (minimized && !shortcutsOpen) return undefined;
    const onKey = (ev) => {
      if (ev.defaultPrevented) return;
      if (ev.isComposing || (ev.nativeEvent && ev.nativeEvent.isComposing) || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (ev.key !== 'Escape') return;
      if (typeof document !== 'undefined' && document.querySelector('[data-allo-reading-settings]')) return;
      try { if (ev.target && typeof ev.target.matches === 'function' && ev.target.matches('select:open')) return; } catch (_) {}
      const openDetails = (ev.target && typeof ev.target.closest === 'function' && ev.target.closest('details[open]')) || (typeof document !== 'undefined' && document.activeElement && typeof document.activeElement.closest === 'function' && document.activeElement.closest('details[open]'));
      if (openDetails) {
        ev.preventDefault();
        openDetails.open = false;
        openDetails.querySelector(':scope > summary')?.focus?.();
        return;
      }
      if (shortcutsOpen) {
        ev.preventDefault();
        setShortcutsOpen(false);
        return;
      }
      if (projectorOpen) {
        closeProjector();
        return;
      }
      if (isLive) setMinimized(true);
      else onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [projectorOpen, minimized, shortcutsOpen, isLive, onClose, closeProjector]);

  // Strict WCAG 2.1.4 input-safe teacher keyboard shortcuts (Alt+Shift+P/F/L/M/Slash)
  React.useEffect(() => {
    if (!isLive) return undefined;
    const onShortcutKey = (ev) => {
      if (ev.defaultPrevented) return;
      if (ev.isComposing || (ev.nativeEvent && ev.nativeEvent.isComposing) || ev.keyCode === 229) return;
      if (!ev.altKey || !ev.shiftKey || ev.ctrlKey || ev.metaKey) return;
      if (isLiveShareEditableTarget(ev)) return;
      const handlers = teacherShortcutHandlersRef.current;
      if (!handlers) return;
      const k = String(ev.key || '').toLowerCase();
      const code = String(ev.code || '');
      if (k === 'p' || code === 'KeyP') {
        ev.preventDefault();
        handlers.push();
      } else if (k === 'f' || code === 'KeyF') {
        ev.preventDefault();
        handlers.focus();
      } else if (k === 'l' || code === 'KeyL') {
        ev.preventDefault();
        handlers.toggleScreenLock();
      } else if (k === 'm' || code === 'KeyM') {
        ev.preventDefault();
        handlers.toggleMinimize();
      } else if (k === '/' || k === '?' || code === 'Slash') {
        ev.preventDefault();
        handlers.toggleShortcutsHelp();
      }
    };
    window.addEventListener('keydown', onShortcutKey);
    return () => window.removeEventListener('keydown', onShortcutKey);
  }, [isLive]);

  React.useEffect(() => () => {
    selfTestSeqRef.current += 1;
    blurRelaySeqRef.current += 1;
    if (hubRef.current) {
      hubRef.current.endSession();
      hubRef.current = null;
    }
  }, []);

  const triggerRelayBlurCheck = (candidateUrl) => {
    const trimmed = String(candidateUrl || '').trim();
    const clean = sanitizeLiveShareMatchmakerUrl(trimmed);
    if (!trimmed || !clean) {
      lastCheckedRelayRef.current = trimmed;
      setBlurRelayCheck({ checking: false, result: null });
      return;
    }
    if (trimmed === lastCheckedRelayRef.current) return;
    lastCheckedRelayRef.current = trimmed;
    const seq = ++blurRelaySeqRef.current;
    setBlurRelayCheck({ checking: true, result: null });
    Promise.resolve(relayChecker(trimmed, { t })).catch(() => null).then((res) => {
      if (blurRelaySeqRef.current !== seq) return;
      setBlurRelayCheck({ checking: false, result: res });
    });
  };

  const handleAcceptRelaySetup = () => {
    if (!pendingRelaySetup) return;
    const nextUrl = saveLiveShareMatchmakerUrl(pendingRelaySetup.url) || pendingRelaySetup.url;
    setMatchmakerInput(nextUrl);
    _lsClearRelaySetupParamFromLocation();
    const host = pendingRelaySetup.host;
    setPendingRelaySetup(null);
    lastCheckedRelayRef.current = '';
    triggerRelayBlurCheck(nextUrl);
    addToast(tr('live_share.relay_setup_saved', 'Live Class Share relay set to {host}.', { host }), 'success');
  };

  const handleDismissRelaySetup = () => {
    _lsClearRelaySetupParamFromLocation();
    setPendingRelaySetup(null);
  };

  const handleRunSelfTest = async () => {
    const seq = ++selfTestSeqRef.current;
    setSelfTestState({ running: true, result: null });
    const relayPromise = Promise.resolve(relayChecker(matchmakerInput, { t })).catch(() => null);
    try {
      const res = await selfTestRunner({ customTurnJson: turnInput, t });
      if (selfTestSeqRef.current !== seq) return;
      setSelfTestState({ running: false, result: res });
      relayPromise.then((relay) => {
        if (!relay || selfTestSeqRef.current !== seq) return;
        setSelfTestState((prev) => (prev && prev.result ? { ...prev, result: { ...prev.result, relay } } : prev));
      });
    } catch (err) {
      if (selfTestSeqRef.current !== seq) return;
      setSelfTestState({
        running: false,
        result: {
          webrtcAvailable: false,
          dataChannelOk: false,
          hostCandidate: false,
          srflxCandidate: false,
          relayCandidate: false,
          verdict: 'blocked',
          summary: tx('live_share.test_failed', 'Self-test failed.')
        }
      });
    }
  };

  const handleStartLiveShare = async () => {
    const cleanMm = saveLiveShareMatchmakerUrl(matchmakerInput);
    try {
      if (turnInput.trim()) (typeof window !== 'undefined' && typeof window.__alloSafeSetItem === 'function' ? window.__alloSafeSetItem(LIVE_SHARE_TURN_STORAGE_KEY, turnInput.trim()) : localStorage.setItem(LIVE_SHARE_TURN_STORAGE_KEY, turnInput.trim()));
      else localStorage.removeItem(LIVE_SHARE_TURN_STORAGE_KEY);
    } catch (_) {}

    const defaultMmDisabled = isDefaultMatchmakerDisabled();
    if (defaultMmDisabled && (!cleanMm || isCommunityDefaultMatchmakerUrl(cleanMm))) {
      addToast(tr('live_share.default_mm_disabled_toast', 'District policy disables the default community matchmaker. Enter your district\'s self-hosted Matchmaker URL (wss://...) first.'), 'warning');
      return;
    }
    if (!cleanMm && String(matchmakerInput || '').trim()) {
      addToast(tr('live_share.bad_relay_link', 'That relay link does not look right. It should look like wss://signal.yourdistrict.org/ws. Nothing was started.'), 'error');
      return;
    }
    if (!cleanMm) {
      addToast(tr('live_share.need_worker', 'Enter a Live Share Matchmaker WebSocket URL (wss://...) first — or self-host services/live-share-matchmaker.'), 'warning');
      return;
    }
    const hub = createHub({
      t,
      pin: requirePin ? pinCode : '',
      allowFirstNames,
      matchmakerUrl: cleanMm,
      rtcConfig: getLiveShareRtcConfig(turnInput),
      getStudentSafeResources,
      onSafetyFlag,
      onStateChange: (snap) => setHubState(snap),
      onResponse: (entry) => addToast(
        entry.safetyFlag
          ? tr('live_share.safety_held', '⚠️ Safety review needed: a response from {name} was held privately.', { name: entry.codename })
          : tr('live_share.response_received', '{name} submitted a response', { name: entry.codename }),
        entry.safetyFlag ? 'warning' : 'info'
      )
    });
    hubRef.current = hub;
    setSavedRoom(null);
    setMinimized(false);
    setHidePulseNames(Boolean(allowFirstNames));
    setHubState(hub.getSnapshot());
    await hub.start();
    if (hubRef.current !== hub) return;
    if (autoPushOnStart && targetResource && typeof hub.pushResource === 'function') {
      await hub.pushResource(targetResource, { open: true });
      setPushStatus(tx('live_share.lesson_queued', 'Queued "{title}" — students receive it automatically as they join.', { title: targetResource.title || tx('live_share.lesson_label', 'lesson') }));
    }
  };

  const handleResumeSavedRoom = async () => {
    if (!savedRoom) return;
    const hub = createHub({
      t,
      code: savedRoom.code,
      secret: savedRoom.secret,
      initialHostToken: savedRoom.hostToken || '',
      initialTeacherAuthJwk: savedRoom.teacherAuthJwk || null,
      pin: savedRoom.pin || '',
      allowFirstNames: !!savedRoom.allowFirstNames,
      matchmakerUrl: savedRoom.matchmakerUrl,
      rtcConfig: getLiveShareRtcConfig(turnInput),
      getStudentSafeResources,
      onSafetyFlag,
      onStateChange: (snap) => setHubState(snap),
      onResponse: (entry) => addToast(
        entry.safetyFlag
          ? tr('live_share.safety_held', '⚠️ Safety review needed: a response from {name} was held privately.', { name: entry.codename })
          : tr('live_share.response_received', '{name} submitted a response', { name: entry.codename }),
        entry.safetyFlag ? 'warning' : 'info'
      )
    });
    hubRef.current = hub;
    setSavedRoom(null);
    setMinimized(false);
    setHidePulseNames(Boolean(savedRoom.allowFirstNames));
    setHubState(hub.getSnapshot());
    await hub.start();
    addToast(tr('live_share.resumed_ram_notice', 'Reconnected room code. Earlier responses from before reload are not stored on the server — re-push lesson items if needed.'), 'info');
  };

  const handleLaunchPulse = (preset) => {
    if (!hubRef.current || typeof hubRef.current.sendPulsePrompt !== 'function') return;
    const customQ = pulseQuestionInput.trim();
    if (preset === 'pacing') {
      hubRef.current.sendPulsePrompt({
        presetId: 'pacing',
        question: customQ || tx('live_share.poll_pacing_q', 'Need more time on this step?'),
        questionKey: customQ ? '' : 'live_share.poll_pacing_q',
        options: [
          tx('live_share.poll_pacing_ready', '✅ Ready to move on'),
          tx('live_share.poll_pacing_more_time', '⏳ Need more time'),
          tx('live_share.poll_pacing_hint', '🛟 Need a hint')
        ],
        optionKeys: [
          'live_share.poll_pacing_ready',
          'live_share.poll_pacing_more_time',
          'live_share.poll_pacing_hint'
        ]
      });
    } else if (preset === 'abcd') {
      hubRef.current.sendPulsePrompt({
        presetId: 'abcd',
        question: customQ || tx('live_share.poll_quick', 'Quick multiple-choice check'),
        questionKey: customQ ? '' : 'live_share.poll_quick',
        options: ['A', 'B', 'C', 'D']
      });
    } else if (preset === 'tf') {
      hubRef.current.sendPulsePrompt({
        presetId: 'tf',
        question: customQ || tx('live_share.poll_boolean', 'True or False?'),
        questionKey: customQ ? '' : 'live_share.poll_boolean',
        options: [tx('live_share.poll_true', '👍 True / Agree'), tx('live_share.poll_false', '👎 False / Disagree')],
        optionKeys: ['live_share.poll_true', 'live_share.poll_false']
      });
    } else if (preset === 'text') {
      hubRef.current.sendPulsePrompt({
        presetId: 'text',
        question: customQ || tx('live_share.poll_exit', 'Exit ticket: Share one key takeaway in your own words.'),
        questionKey: customQ ? '' : 'live_share.poll_exit',
        responseType: 'text',
        options: []
      });
    } else {
      hubRef.current.sendPulsePrompt({
        presetId: 'feeling',
        question: customQ || tx('live_share.poll_feeling', 'How are you feeling about this?'),
        questionKey: customQ ? '' : 'live_share.poll_feeling',
        options: [tx('live_share.poll_ok', '✅ Got it'), tx('live_share.poll_wait', '⏳ Need a moment'), tx('live_share.poll_question', '❓ Question')],
        optionKeys: ['live_share.poll_ok', 'live_share.poll_wait', 'live_share.poll_question']
      });
    }
    if (customQ) setRecentPulses(_lsSaveRecentPulse(customQ));
    setPulseQuestionInput('');
  };

  const handleFocusTarget = (peerIdsOverride = null) => {
    if (!hubRef.current || !targetResource || typeof hubRef.current.focusResource !== 'function') return;
    const title = targetResource.title || targetResource.type || tx('live_share.lesson_label', 'lesson');
    const res = Array.isArray(peerIdsOverride)
      ? hubRef.current.focusResource(targetResource.id, title, { peerIds: peerIdsOverride })
      : hubRef.current.focusResource(targetResource.id, title);
    const msg = tx('live_share.focus_result', 'Brought {count} of {total} device(s) to "{title}".', { count: res.focused, total: res.total, title });
    setPushStatus(msg);
    announcePolite(msg);
  };

  const handlePushTarget = async () => {
    if (!hubRef.current || !targetResource) return;
    setPushStatus(tx('live_share.sending_direct', 'Sending directly to students…'));
    const res = await hubRef.current.pushResource(targetResource, { open: true });
    if (res && res.blocked) {
      addToast(tr('live_share.blocked_teacher_resource', 'Teacher-only guides and private student submissions cannot be broadcast to students.'), 'warning');
      const blockedMsg = tx('live_share.private_blocked', 'Blocked teacher-only or private submission item from student broadcast.');
      setPushStatus(blockedMsg);
      announcePolite(blockedMsg);
      return;
    }
    const sentMsg = tx('live_share.sent_direct', 'Sent "{title}" directly to {count} of {total} device(s).', { title: targetResource.title || tx('live_share.lesson_label', 'lesson'), count: res.delivered, total: res.total });
    setPushStatus(sentMsg);
    announcePolite(sentMsg);
  };

  const handlePushToPeer = async (peer) => {
    if (!hubRef.current || !targetResource || !peer || !peer.peerId) return;
    setPushStatus(tx('live_share.sending_private', 'Sending "{title}" privately to {name}…', { title: targetResource.title || tx('live_share.lesson_label', 'lesson'), name: peer.codename }));
    const res = await hubRef.current.pushResource(targetResource, { open: true, peerIds: [peer.peerId] });
    const msg = res.delivered > 0
      ? tx('live_share.sent_private', 'Sent "{title}" privately to {name}.', { title: targetResource.title || tx('live_share.lesson_label', 'lesson'), name: peer.codename })
      : tx('live_share.delivery_pending', 'Could not deliver to {name} yet.', { name: peer.codename });
    setPushStatus(msg);
    announcePolite(msg);
  };

  const handlePushToSelected = async (peerIds) => {
    if (!hubRef.current || !targetResource || !Array.isArray(peerIds) || !peerIds.length) return;
    setPushStatus(tx('live_share.sending_selected', 'Sending "{title}" privately to {count} selected student(s)…', { title: targetResource.title || tx('live_share.lesson_label', 'lesson'), count: peerIds.length }));
    const res = await hubRef.current.pushResource(targetResource, { open: true, peerIds });
    const msg = tx('live_share.sent_selected', 'Sent "{title}" privately to {count} of {total} selected student(s).', { title: targetResource.title || tx('live_share.lesson_label', 'lesson'), count: res.delivered, total: res.total });
    setPushStatus(msg);
    announcePolite(msg);
  };

  const handleCreateP2pGroup = () => {
    if (!hubRef.current || typeof hubRef.current.createGroup !== 'function') return;
    const created = hubRef.current.createGroup(newGroupNameInput, newGroupColor);
    if (created) {
      if (includeSelectedInNewGroup && selectedVerifiedPeerIds.length > 0 && typeof hubRef.current.assignPeerToGroup === 'function') {
        selectedVerifiedPeerIds.forEach((pid) => hubRef.current.assignPeerToGroup(pid, created.id));
        const assignMsg = tr('live_share.bulk_assigned_toast', 'Assigned {count} student(s) to {group}.', { count: selectedVerifiedPeerIds.length, group: created.name });
        addToast(assignMsg, 'success');
        announcePolite(assignMsg);
      }
      setNewGroupNameInput('');
      const curIdx = LIVE_SHARE_GROUP_COLORS.indexOf(newGroupColor);
      setNewGroupColor(LIVE_SHARE_GROUP_COLORS[(curIdx + 1) % LIVE_SHARE_GROUP_COLORS.length]);
      setActiveGroupFilter(created.id);
    }
  };

  const handleChangeGroupColor = (groupId, hex) => {
    if (!hubRef.current || typeof hubRef.current.setGroupColor !== 'function') return;
    const ok = hubRef.current.setGroupColor(groupId, hex);
    if (!ok) return;
    const grp = (hubState?.groups || []).find(g => g.id === groupId);
    const colorLabel = getLiveShareGroupColorLabel(hex, tr);
    const msg = tr('live_share.group_color_updated', 'Updated {group} color to {color}.', {
      group: grp?.name || tr('live_share.group_fallback', 'Group'),
      color: colorLabel
    });
    setEditingColorGroupId('');
    addToast(msg, 'success');
    announcePolite(msg);
  };

  const handleAutoBalanceGroups = (modeOrCount) => {
    if (!hubRef.current || typeof hubRef.current.autoBalanceGroups !== 'function') return;
    const res = modeOrCount === 'existing'
      ? hubRef.current.autoBalanceGroups({ useExisting: true })
      : hubRef.current.autoBalanceGroups({ count: Number(modeOrCount) || autoBalanceCount });
    if (!res) return;
    setStagedEmptyGroupId('');
    setPreferredGroupTargetId('');
    if (res.assignedCount === 0) {
      const msg = tr('live_share.auto_balance_empty_toast', 'No connected students yet — {groups} groups are ready.', { groups: res.groupCount });
      addToast(msg, 'info');
      announcePolite(msg);
    } else {
      const msg = tr('live_share.auto_balance_done_toast', 'Auto-balanced {count} students across {groups} groups.', { count: res.assignedCount, groups: res.groupCount });
      addToast(msg, 'success');
      announcePolite(msg);
    }
  };

  const handleSaveGroupPreset = () => {
    const cleanName = String(presetNameInput || '').trim();
    const currentGroups = Array.isArray(hubState?.groups) ? hubState.groups : [];
    if (!cleanName || currentGroups.length === 0) {
      const warn = tr('live_share.preset_need_groups_toast', 'Add at least one group and enter a preset name before saving.');
      addToast(warn, 'warning');
      announcePolite(warn);
      return;
    }
    const groupDefs = currentGroups.map(g => ({ name: g.name, color: g.color }));
    const codenameBindings = {};
    // Strict FERPA privacy: only save non-PII session codenames (never real student names/IDs)
    if (includePresetCodenames && !hubState?.allowFirstNames) {
      for (const peer of (hubState?.peers || [])) {
        if (!peer.verified || !peer.groupId) continue;
        if (!isLiveShareNonPiiCodename(peer.codename)) continue;
        const gIdx = currentGroups.findIndex(g => g.id === peer.groupId);
        if (gIdx >= 0) {
          codenameBindings[String(peer.codename).trim().toLowerCase().replace(/\s+/g, ' ')] = gIdx;
        }
      }
    }
    const saved = saveLiveShareGroupPreset({ name: cleanName, groups: groupDefs, codenameBindings });
    if (!saved) {
      const warn = tr('live_share.preset_need_groups_toast', 'Add at least one group and enter a preset name before saving.');
      addToast(warn, 'warning');
      announcePolite(warn);
      return;
    }
    setGroupPresets(saved.presets);
    setPresetNameInput('');
    const msg = tr('live_share.preset_saved_toast', 'Saved group preset "{name}" ({groups} groups) locally.', {
      name: saved.preset.name,
      groups: saved.preset.groups.length
    });
    addToast(msg, 'success');
    announcePolite(msg);
  };

  const handleLoadGroupPreset = (preset) => {
    if (!hubRef.current || typeof hubRef.current.applyGroupPreset !== 'function' || !preset) return;
    const res = hubRef.current.applyGroupPreset(preset);
    setActiveGroupFilter('all');
    setEditingColorGroupId('');
    setStagedEmptyGroupId('');
    setPreferredGroupTargetId('');
    setBulkAssignGroupId('');
    const msg = tr('live_share.preset_loaded_toast', 'Loaded preset "{name}" ({groups} groups, {matched} matched).', {
      name: preset.name,
      groups: res.groupCount,
      matched: res.matchedCount
    });
    addToast(msg, 'success');
    announcePolite(msg);
  };

  const handleDeleteGroupPreset = (preset) => {
    if (!preset) return;
    const next = deleteLiveShareGroupPreset(preset.id);
    setGroupPresets(next);
    const msg = tr('live_share.preset_deleted_toast', 'Deleted group preset "{name}".', { name: preset.name });
    addToast(msg, 'info');
    announcePolite(msg);
  };

  const handleBulkAssignGroup = (peerIdsToAssign, groupId) => {
    if (!hubRef.current || typeof hubRef.current.assignPeerToGroup !== 'function') return;
    const ids = Array.isArray(peerIdsToAssign) ? peerIdsToAssign.filter(Boolean) : [];
    if (!ids.length) return;
    ids.forEach((pid) => hubRef.current.assignPeerToGroup(pid, groupId || ''));
    if (groupId) {
      const grp = (hubState?.groups || []).find(g => g.id === groupId);
      addToast(tr('live_share.bulk_assigned_toast', 'Assigned {count} student(s) to {group}.', { count: ids.length, group: grp?.name || tx('live_share.group_fallback', 'Group') }), 'success');
    } else {
      addToast(tr('live_share.bulk_cleared_toast', 'Cleared group for {count} student(s).', { count: ids.length }), 'success');
    }
  };

  const handlePushToGroup = async (groupId) => {
    if (!hubRef.current || !targetResource || !groupId || typeof hubRef.current.pushResourceToGroup !== 'function') return;
    const grp = (hubState?.groups || []).find(g => g.id === groupId);
    const label = grp?.name || tx('live_share.group_fallback', 'Group');
    setPushStatus(_lsGroupMessage(tx('live_share.group_sending', 'Sending to {group}…'), label));
    const res = await hubRef.current.pushResourceToGroup(groupId, targetResource, { open: true });
    if (res?.blocked) {
      const blockedMsg = tx('live_share.blocked_private', 'Teacher-only notes stay private and cannot be sent.');
      setPushStatus(blockedMsg);
      announcePolite(blockedMsg);
    } else if (res?.staged) {
      setPushStatus(_lsGroupMessage(tx('live_share.group_queued', 'Staged for {group} — students assigned to this group will receive it automatically.'), label));
      announcePolite(tx('live_share.group_queued', 'Staged for {group} — students assigned to this group will receive it automatically.', { group: label }));
    } else {
      setPushStatus(_lsGroupMessage(tx('live_share.group_delivered', 'Delivered to {group} ({count}/{total}).', { count: res.delivered, total: res.total }), label));
      announcePolite(tx('live_share.group_delivered', 'Delivered to {group} ({count}/{total}).', { group: label, count: res.delivered, total: res.total }));
    }
  };

  const handleOpenGroupWorkspace = () => {
    if (!hubRef.current || typeof hubRef.current.openGroupWorkspace !== 'function') return;
    const promptText = workspacePromptInput.trim() || tx('live_share.workspace_default_prompt', 'Collaborate with your group and submit a shared response');
    hubRef.current.openGroupWorkspace({
      prompt: promptText,
      resourceId: targetResource?.id || '',
      resourceTitle: targetResource?.title || targetResource?.type || '',
      item: targetResource || null
    });
  };

  const togglePeerSelected = (peerId) => {
    setStagedEmptyGroupId('');
    setPreferredGroupTargetId('');
    if (targetMode === 'all') {
      setTargetMode('custom');
      setSelectedPeerIds([peerId]);
      return;
    }
    setSelectedPeerIds(prev => (prev.includes(peerId) ? prev.filter(id => id !== peerId) : [...prev, peerId]));
  };

  const handlePushAll = async () => {
    if (!hubRef.current || safeHistory.length === 0) return;
    setPushStatus(tx('live_share.sending_items', 'Sending {count} lesson item(s) directly to students…', { count: safeHistory.length }));
    const openId = targetResource?.id || safeHistory[safeHistory.length - 1]?.id;
    const res = await hubRef.current.pushAllResources(safeHistory, { openId });
    setPushStatus(tx('live_share.sent_items', 'Sent {count} lesson item(s) directly to {total} connected device(s).', { count: res.itemsSent, total: res.total }));
  };

  const handleClearData = () => {
    if (!hubRef.current) return;
    hubRef.current.clearClassData();
    addToast(tr('live_share.cleared', 'Class responses cleared from this browser.'), 'success');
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
      '\uFEFF' + formatLiveShareResponsesCsv(rows),
      'text/csv;charset=utf-8',
      `alloflow-live-share-${hubState?.code || 'class'}.csv`
    );
  };

  const handleEnd = () => {
    setRecovery('');
    setWaitingForJoin(false);
    setProjectorOpen(false);
    setMinimized(false);
    setDockCollapsed(false);
    setShortcutsOpen(false);
    setEditingColorGroupId('');
    prevRaisedPeerIdsRef.current.clear();
    setConfirmEndClass(false);
    setSelectedPeerIds([]);
    setTargetMode('all');
    setStagedEmptyGroupId('');
    setPreferredGroupTargetId('');
    setBulkAssignGroupId('');
    setRosterFilter('');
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

  const _lsCopyText = async (value) => {
    const str = String(value == null ? '' : value);
    if (!str) return false;
    try {
      if (typeof window !== 'undefined' && typeof window.alloCopyText === 'function') {
        return !!(await window.alloCopyText(str));
      }
    } catch (_) {}
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(str);
        return true;
      }
    } catch (_) {}
    try {
      if (typeof document !== 'undefined' && document.body) {
        const ta = document.createElement('textarea');
        ta.value = str;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;left:-9999px;top:0';
        document.body.appendChild(ta);
        ta.select();
        const ok = !!(typeof document.execCommand === 'function' && document.execCommand('copy'));
        document.body.removeChild(ta);
        return ok;
      }
    } catch (_) {}
    return false;
  };

  const copyJoinUrl = async () => {
    if (!joinUrl) return;
    if (await _lsCopyText(joinUrl)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const copyClassInvite = async () => {
    if (!joinUrl || !hubState?.code) return;
    const invite = [
      tx('live_share.invite_title', 'Join AlloFlow Live Class Share'),
      tx('live_share.invite_link', 'Link: {url}', { url: joinUrl }),
      hubState.pin ? tx('live_share.invite_room_pin', 'Room Code: {code} · PIN: {pin}', { code: hubState.code, pin: hubState.pin }) : tx('live_share.invite_room', 'Room Code: {code}', { code: hubState.code })
    ].join('\n');
    if (await _lsCopyText(invite)) {
      setInviteCopied(true);
      setTimeout(() => setInviteCopied(false), 2000);
    }
  };

  const transportBadge = (peer) => {
    if (peer.state === 'failed' || peer.transport === 'not_connected') {
      return { label: tx('live_share.transport_offline', 'Not connected'), cls: 'bg-rose-100 text-rose-900 border-rose-300' };
    }
    if (peer.transport === 'relayed') {
      return { label: tx('live_share.transport_relay', 'Relayed'), cls: 'bg-amber-100 text-amber-950 border-amber-300' };
    }
    if (peer.state === 'open') {
      return { label: tx('live_share.transport_direct', 'Direct'), cls: 'bg-emerald-100 text-emerald-950 border-emerald-300' };
    }
    return { label: tx('live_share.transport_connecting', 'Connecting…'), cls: 'bg-slate-100 text-slate-700 border-slate-300' };
  };

  const verifiedPeers = (hubState?.peers || []).filter(p => p.verified);
  const verifiedCount = verifiedPeers.length;
  React.useEffect(() => {
    setWaitingForJoin(false);
    if (hubState?.status !== 'live' || verifiedCount) return;
    const timer = setTimeout(() => setWaitingForJoin(true), 30000);
    return () => clearTimeout(timer);
  }, [hubState?.status, hubState?.code, verifiedCount]);
  const recoveryOpen = recovery === 'help' || (!recovery && (waitingForJoin || hubState?.status === 'error' || hubState?.lastError));
  const recoveryLabels = {
    retry: tx('live_share.recovery_retry', 'Return to direct setup'),
    mailbox: tx('live_share.recovery_mailbox', 'Open Class Mailbox'),
    file: tx('live_share.recovery_file', 'Export a lesson file')
  };
  const confirmRecovery = () => {
    const next = recovery;
    handleEnd();
    if (next === 'mailbox') onOpenMailbox();
    if (next === 'file') onExportLessonFile();
  };
  const verifiedPeerIdSet = new Set(verifiedPeers.map(p => p.peerId));
  const selectedVerifiedPeerIds = selectedPeerIds.filter(id => verifiedPeerIdSet.has(id));
  const selectedVerifiedSet = new Set(selectedVerifiedPeerIds);
  const p2pGroups = Array.isArray(hubState?.groups) ? hubState.groups : [];
  const activeGroupObj = p2pGroups.find(g => g.id === activeGroupFilter) || null;
  const effectiveGroupFilter = activeGroupFilter === 'all' || activeGroupFilter === 'unassigned' || activeGroupObj ? activeGroupFilter : 'all';
  const unassignedPeerCount = (hubState?.peers || []).filter(p => !p.groupId).length;
  const unassignedVerifiedPeerIds = verifiedPeers.filter(p => !p.groupId).map(p => p.peerId);
  const raisedCount = (hubState?.peers || []).filter(p => p.handRaised).length;
  const raisedVerifiedPeers = verifiedPeers.filter(p => p.handRaised);
  const needsMoreTimePeers = verifiedPeers.filter(p => p.needsMoreTime);
  const needsMoreTimeCount = needsMoreTimePeers.length;
  const readyVerifiedPeers = verifiedPeers.filter(p => !p.needsMoreTime);
  const verifiedMembersForGroup = (gid) => verifiedPeers.filter(p => p.groupId === gid);
  const stagedEmptyGroup = stagedEmptyGroupId
    ? (p2pGroups.find(g => g.id === stagedEmptyGroupId && verifiedMembersForGroup(g.id).length === 0) || null)
    : null;
  const exactTargetedGroup = (() => {
    if (targetMode !== 'custom') return null;
    if (stagedEmptyGroup && selectedVerifiedPeerIds.length === 0) return stagedEmptyGroup;
    if (!preferredGroupTargetId || selectedVerifiedPeerIds.length === 0) return null;
    const preferred = p2pGroups.find(g => g.id === preferredGroupTargetId);
    if (!preferred) return null;
    const members = verifiedMembersForGroup(preferred.id);
    if (members.length > 0
      && members.length === selectedVerifiedPeerIds.length
      && members.every(m => selectedVerifiedSet.has(m.peerId))) {
      return preferred;
    }
    return null;
  })();
  const exactTargetedGroupVerifiedCount = exactTargetedGroup ? verifiedMembersForGroup(exactTargetedGroup.id).length : 0;
  const activeTargetPeerIds = targetMode === 'all'
    ? verifiedPeers.map(p => p.peerId)
    : selectedVerifiedPeerIds;
  const isTargetingWholeClass = targetMode === 'all'
    || (!exactTargetedGroup && verifiedCount > 0 && activeTargetPeerIds.length === verifiedCount);
  const isTargetingExceptPace = targetMode === 'custom'
    && needsMoreTimeCount > 0
    && readyVerifiedPeers.length > 0
    && activeTargetPeerIds.length === readyVerifiedPeers.length
    && readyVerifiedPeers.every(p => selectedVerifiedSet.has(p.peerId));
  const isTargetingOnlyPace = targetMode === 'custom'
    && needsMoreTimeCount > 0
    && activeTargetPeerIds.length === needsMoreTimeCount
    && needsMoreTimePeers.every(p => selectedVerifiedSet.has(p.peerId));
  const isTargetingOnlyHands = targetMode === 'custom'
    && raisedVerifiedPeers.length > 0
    && activeTargetPeerIds.length === raisedVerifiedPeers.length
    && raisedVerifiedPeers.every(p => selectedVerifiedSet.has(p.peerId));
  const bulkAssignPeerIds = selectedVerifiedPeerIds.length > 0
    ? selectedVerifiedPeerIds
    : (effectiveGroupFilter === 'unassigned' ? unassignedVerifiedPeerIds : []);
  const effectiveBulkAssignGroupId = p2pGroups.some(g => g.id === bulkAssignGroupId)
    ? bulkAssignGroupId
    : (p2pGroups[0]?.id || '');

  const handleToggleWholeClassTarget = () => {
    setStagedEmptyGroupId('');
    setPreferredGroupTargetId('');
    if (isTargetingWholeClass) {
      setTargetMode('custom');
      setSelectedPeerIds([]);
    } else {
      setTargetMode('custom');
      setSelectedPeerIds(verifiedPeers.map(p => p.peerId));
    }
  };

  const handleToggleGroupTarget = (grp) => {
    if (!grp) return;
    const memberIds = verifiedMembersForGroup(grp.id).map(p => p.peerId);
    if (memberIds.length === 0) {
      if (stagedEmptyGroupId === grp.id && targetMode === 'custom' && selectedVerifiedPeerIds.length === 0) {
        setStagedEmptyGroupId('');
        setPreferredGroupTargetId('');
        setTargetMode('all');
        setSelectedPeerIds([]);
      } else {
        setTargetMode('custom');
        setSelectedPeerIds([]);
        setStagedEmptyGroupId(grp.id);
        setPreferredGroupTargetId(grp.id);
      }
      return;
    }
    setStagedEmptyGroupId('');
    if (targetMode === 'all') {
      setTargetMode('custom');
      setSelectedPeerIds(memberIds);
      setPreferredGroupTargetId(grp.id);
      return;
    }
    const memberSet = new Set(memberIds);
    const allIn = memberIds.every(id => selectedVerifiedSet.has(id));
    if (allIn) {
      const next = selectedVerifiedPeerIds.filter(id => !memberSet.has(id));
      const nextSet = new Set(next);
      const remainingMatches = next.length > 0
        ? p2pGroups.filter((g) => {
            const members = verifiedMembersForGroup(g.id);
            return members.length > 0
              && members.length === next.length
              && members.every(m => nextSet.has(m.peerId));
          })
        : [];
      setSelectedPeerIds(next);
      setPreferredGroupTargetId(remainingMatches.length === 1 ? remainingMatches[0].id : '');
    } else {
      const next = Array.from(new Set([...selectedVerifiedPeerIds, ...memberIds]));
      setSelectedPeerIds(next);
      setPreferredGroupTargetId(next.length === memberIds.length ? grp.id : '');
    }
  };

  const handleSelectExceptPace = () => {
    setStagedEmptyGroupId('');
    setPreferredGroupTargetId('');
    setTargetMode('custom');
    setSelectedPeerIds(readyVerifiedPeers.map(p => p.peerId));
  };

  const handleSelectOnlyPace = () => {
    setStagedEmptyGroupId('');
    setPreferredGroupTargetId('');
    setTargetMode('custom');
    setSelectedPeerIds(needsMoreTimePeers.map(p => p.peerId));
  };

  const handleSelectOnlyHands = () => {
    setStagedEmptyGroupId('');
    setPreferredGroupTargetId('');
    setTargetMode('custom');
    setSelectedPeerIds(raisedVerifiedPeers.map(p => p.peerId));
  };

  const handleClearRecipientSelection = () => {
    setTargetMode('all');
    setSelectedPeerIds([]);
    setStagedEmptyGroupId('');
    setPreferredGroupTargetId('');
  };

  const handleUnifiedPush = () => {
    if (!hubRef.current || !targetResource) return;
    if (exactTargetedGroup) return handlePushToGroup(exactTargetedGroup.id);
    if (isTargetingWholeClass) return handlePushTarget();
    if (activeTargetPeerIds.length > 0) return handlePushToSelected(activeTargetPeerIds);
  };

  const handleUnifiedFocus = () => {
    if (isTargetingWholeClass) return handleFocusTarget();
    if (activeTargetPeerIds.length > 0) return handleFocusTarget(activeTargetPeerIds);
  };
  const targetAlreadySent = Boolean(
    targetResource && Array.isArray(hubState?.sentResourceIds) && hubState.sentResourceIds.includes(targetResource.id)
  );
  const targetNeedsPushForFollow = Boolean(
    isLive && hubState?.followTeacher && targetResource && !targetAlreadySent && verifiedCount > 0
  );

  const handleToggleScreenLock = () => {
    if (!hubRef.current || typeof hubRef.current.setFollowTeacher !== 'function') return;
    const nextLocked = !Boolean(hubState?.followTeacher);
    hubRef.current.setFollowTeacher(nextLocked, targetAlreadySent ? targetResource?.id : '');
    announcePolite(
      nextLocked
        ? tr('live_share.shortcut_lock_on', 'Follow-teacher screen lock turned on.')
        : tr('live_share.shortcut_lock_off', 'Follow-teacher screen lock turned off.')
    );
  };

  teacherShortcutHandlersRef.current = {
    push: () => {
      if (!targetResource) {
        announcePolite(tr('live_share.open_resource', 'Open or generate a resource to push'));
        return;
      }
      if (!exactTargetedGroup && activeTargetPeerIds.length === 0) {
        announcePolite(tr('live_share.target_none_selected', 'Select at least one student or group to push'));
        return;
      }
      handleUnifiedPush();
    },
    focus: () => {
      if (!targetResource || activeTargetPeerIds.length === 0) return;
      handleUnifiedFocus();
    },
    toggleScreenLock: () => {
      handleToggleScreenLock();
    },
    toggleMinimize: () => {
      const nextMin = !minimized;
      setShortcutsOpen(false);
      setMinimized(nextMin);
      announcePolite(
        nextMin
          ? tr('live_share.minimize_panel', 'Minimize Live Share panel')
          : tr('live_share.expand_dock_aria', 'Expand Live Class Share controls')
      );
    },
    toggleShortcutsHelp: () => {
      setShortcutsOpen((prev) => {
        const next = !prev;
        announcePolite(tr('live_share.shortcuts_heading', 'Keyboard shortcuts'));
        return next;
      });
    }
  };

  const renderTeacherShortcutsPopover = () => (
    shortcutsOpen ? (
      <div
        data-live-share-shortcuts-popover
        role="dialog"
        aria-label={tr('live_share.shortcuts_heading', 'Keyboard shortcuts')}
        data-ls-end="4" className="allo-live-share-dialog fixed end-4 top-16 z-[10070] w-80 max-w-[calc(100vw-2rem)] rounded-2xl border-2 border-indigo-400 bg-white p-4 text-xs text-slate-900 shadow-2xl no-print"
      >
        <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-2">
          <h3 className="text-sm font-black text-indigo-950">{tr('live_share.shortcuts_heading', 'Keyboard shortcuts')}</h3>
          <button
            type="button"
            data-live-share-shortcuts-close
            onClick={() => setShortcutsOpen(false)}
            aria-label={tr('common.close', 'Close')}
            className="allo-live-share-soft-btn inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-2 text-xs font-bold text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
          >
            ✕
          </button>
        </div>
        <ul className="mt-2.5 space-y-1.5">
          {[
            { keys: 'Alt+Shift+P', desc: tr('live_share.shortcut_push_desc', 'Push active resource to current target') },
            { keys: 'Alt+Shift+F', desc: tr('live_share.shortcut_focus_desc', 'Bring current target to active resource') },
            { keys: 'Alt+Shift+L', desc: tr('live_share.shortcut_screen_lock_desc', 'Toggle follow-teacher screen lock') },
            { keys: 'Alt+Shift+M', desc: tr('live_share.shortcut_minimize_desc', 'Toggle minimized teacher dock') },
            { keys: 'Alt+Shift+/', desc: tr('live_share.shortcut_help_desc', 'Toggle keyboard shortcuts help') }
          ].map((row) => (
            <li key={row.keys} className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 allo-live-share-card">
              <span className="font-semibold text-slate-800">{row.desc}</span>
              <kbd dir="ltr" className="shrink-0 rounded-md border border-indigo-300 bg-white px-1.5 py-0.5 font-mono text-xs font-black text-indigo-950 allo-live-share-soft-btn">
                {row.keys}
              </kbd>
            </li>
          ))}
        </ul>
        <p className="mt-2.5 text-xs text-slate-600 leading-relaxed">
          {tr('live_share.shortcuts_input_guard_note', 'Shortcuts pause automatically while typing in text fields, menus, or editors.')}
        </p>
      </div>
    ) : null
  );

  const liveAnnouncerNode = (
    <div
      data-live-share-live-announce
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="sr-only"
    >
      {liveAnnouncement.text}
    </div>
  );

  // Notify teacher with a gentle toast + optional soft chime when a new hand goes up while minimized/collapsed.
  React.useEffect(() => {
    const raisedPeers = (hubState?.peers || []).filter(p => p.verified && p.handRaised);
    const currentIds = new Set(raisedPeers.map(p => p.peerId));
    const newlyRaised = raisedPeers.filter(p => !prevRaisedPeerIdsRef.current.has(p.peerId));
    prevRaisedPeerIdsRef.current = currentIds;
    if (isLive && minimized && newlyRaised.length > 0) {
      const names = newlyRaised.map(p => p.codename).slice(0, 3).join(', ');
      const suffix = newlyRaised.length > 3 ? ` +${newlyRaised.length - 3}` : '';
      addToast(tr('live_share.hand_raised_banner', '✋ {names}{suffix} raised a hand', { names, suffix }), 'info');
      if (handAlertSound) _lsPlayHandChime();
    }
  }, [isLive, minimized, handAlertSound, hubState?.peers]);

  // When Follow Teacher is on, switching to another already-pushed resource automatically brings targeted students along (zero re-upload).
  React.useEffect(() => {
    if (!hubState?.followTeacher || !activeResource?.id || !hubRef.current?.focusResource) return;
    if (!Array.isArray(hubState?.sentResourceIds) || !hubState.sentResourceIds.includes(activeResource.id)) return;
    const title = activeResource.title || activeResource.type || '';
    if (isTargetingWholeClass) {
      hubRef.current.focusResource(activeResource.id, title);
    } else if (activeTargetPeerIds.length > 0) {
      hubRef.current.focusResource(activeResource.id, title, { peerIds: activeTargetPeerIds });
    }
  }, [hubState?.followTeacher, activeResource?.id]);

  // Host projections may create a new object on every render. Keep the
  // latest selection for dock actions without publishing another adapter
  // (and causing another parent render) for a resource-only change.
  const dockActionsRef = React.useRef(null);
  React.useLayoutEffect(() => {
    dockActionsRef.current = { safeActiveResource, handleUnifiedPush, handleToggleScreenLock };
  });

  React.useEffect(() => {
    if (typeof props.onLiveAdapterChange !== 'function') return undefined;
    if (!isLive || !hubState?.code) {
      props.onLiveAdapterChange(null);
      return undefined;
    }
    props.onLiveAdapterChange({
      transport: 'p2p',
      code: String(hubState.code || ''),
      joinUrl: String(joinUrl || ''),
      peers: Array.isArray(hubState.peers) ? hubState.peers : [],
      followTeacher: Boolean(hubState.followTeacher),
      attentionPaused: Boolean(hubState.attentionPaused),
      roomLocked: Boolean(hubState.roomLocked),
      handChime: Boolean(handAlertSound),
      activeTimer: hubState.activeTimer || null,
      setClassTimer: timer => hubRef.current?.setClassTimer?.(timer),
      openConnectionDrawer: () => { setMinimized(false); },
      openProjectorQr: () => { setMinimized(false); setProjectorOpen(true); },
      copyJoinUrl: () => { try { copyJoinUrl(); } catch (_) {} },
      toggleFollowTeacher: () => { try { dockActionsRef.current?.handleToggleScreenLock(); } catch (_) {} },
      toggleAttentionPause: () => { try { hubRef.current?.setAttentionPause?.(!hubState.attentionPaused); } catch (_) {} },
      toggleRoomLock: () => { try { hubRef.current?.setRoomLocked?.(!hubState.roomLocked); } catch (_) {} },
      toggleHandChime: () => setHandAlertSound(v => !v),
      pushCurrentResource: (peerId) => {
        try {
          const actions = dockActionsRef.current;
          if (!peerId) return actions?.handleUnifiedPush();
          // A missing/private resource must never turn a single-student
          // request into a send to the entire class.
          if (actions?.safeActiveResource) {
            return hubRef.current?.pushResource?.(actions.safeActiveResource, { peerIds: [peerId] });
          }
        } catch (_) {}
      },
      removeStudent: (peerId) => { try { if (peerId) hubRef.current?.removePeer?.(peerId); } catch (_) {} },
      endSession: () => { try { hubRef.current?.endSession?.(); } catch (_) {} },
    });
    return undefined;
  }, [isLive, hubState?.code, hubState?.peers, hubState?.followTeacher, hubState?.attentionPaused, hubState?.roomLocked, hubState?.activeTimer, handAlertSound, joinUrl, props.onLiveAdapterChange]);
  React.useEffect(() => () => {
    if (typeof props.onLiveAdapterChange === 'function') props.onLiveAdapterChange(null);
  }, [props.onLiveAdapterChange]);

  // Compact floating dock when teacher minimizes while live (keeps WebRTC hub alive across Lesson Map & viewers!)
  if (isLive && minimized) {
    if (props.hideMinimizedDock || props.unifiedDockMode) return liveAnnouncerNode;
    if (dockCollapsed) {
      return (
        <>
          <style>{LIVE_SHARE_THEME_CSS}</style>
          {liveAnnouncerNode}
          {renderTeacherShortcutsPopover()}
          <div
            data-live-share-dock
            data-live-share-dock-collapsed="true"
            role="region"
            aria-label={tx('live_share.dock_aria', 'Live Class Share active controls')}
            data-ls-end="3" className="fixed bottom-3 end-3 z-[10040] no-print"
          >
            <button
              type="button"
              data-live-share-dock-uncollapse
              data-help-key="live_share_dock"
              aria-expanded="false"
              onClick={() => setDockCollapsed(false)}
              title={tx('live_share.expand_dock_title', 'Expand Live Class Share controls')}
              aria-label={`${tx('live_share.expand_dock_aria', 'Expand Live Class Share controls')} (${tx('live_share.room_label', 'Room')} ${hubState.code}, ${verifiedCount} ${tx('live_share.joined', 'joined')}${raisedCount > 0 ? `, ${raisedCount} ${tx('live_share.hands_raised', 'hand raised')}` : ''})`}
              className="allo-live-share-dialog inline-flex min-h-11 items-center gap-1.5 rounded-full border-2 border-emerald-500 bg-white/95 px-2.5 py-1 text-xs font-black text-emerald-900 shadow-lg backdrop-blur-sm hover:bg-emerald-50"
            >
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse motion-reduce:animate-none" aria-hidden="true" />
              <span>{tx('live_share.live_short', 'Live')}</span>
              <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-xs font-black text-emerald-950">
                {verifiedCount}
              </span>
              {raisedCount > 0 && (
                <span data-live-share-dock-hands className="rounded-full bg-amber-100 px-1.5 py-0.5 text-xs font-black text-amber-950">
                  ✋ {raisedCount}
                </span>
              )}
              {needsMoreTimeCount > 0 && (
                <span data-live-share-dock-pace className="rounded-full bg-amber-100 px-1.5 py-0.5 text-xs font-black text-amber-950">
                  ⏳ {needsMoreTimeCount}
                </span>
              )}
              {targetNeedsPushForFollow && (
                <span
                  data-live-share-dock-follow-nudge
                  title={tx('live_share.follow_expand_tooltip', 'Follow teacher is ON — expand and click Push to sync this new page')}
                  className="rounded-full bg-indigo-100 px-1.5 py-0.5 text-xs font-black text-indigo-950"
                >
                  📌
                </span>
              )}
              {(hubState.activeTimer?.endsAt > 0 || hubState.activeTimer?.paused) && (
                <span data-live-share-dock-timer role="timer" aria-live="off" className={`rounded-full px-1.5 py-0.5 font-mono text-[11px] font-black ${hubState.activeTimer.endsAt - timerNow <= 30000 ? 'bg-amber-200 text-amber-950' : 'bg-indigo-100 text-indigo-950'}`}>
                  ⏱ {_lsTimerLabel(hubState.activeTimer, timerNow, tx)}
                </span>
              )}
              <span aria-hidden="true" className="text-xs opacity-70">▴</span>
            </button>
          </div>
        </>
      );
    }
    return (
      <>
        <style>{LIVE_SHARE_THEME_CSS}</style>
        {liveAnnouncerNode}
        {renderTeacherShortcutsPopover()}
        <div
          data-live-share-dock
          data-help-key="live_share_dock"
          role="region"
          aria-label={tx('live_share.dock_aria', 'Live Class Share active controls')}
          data-ls-end="4" className="allo-live-share-dialog fixed bottom-20 end-4 z-[10040] flex flex-wrap items-center gap-2 rounded-2xl border-2 border-emerald-500 bg-white px-3.5 py-2.5 shadow-2xl no-print"
        >
          <span className="inline-flex items-center gap-1.5 text-xs font-black text-emerald-800">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse motion-reduce:animate-none" aria-hidden="true" />
            <span>{tx('live_share.room_label', 'Room')} <bdi dir="ltr">{hubState.code}</bdi></span>
          </span>
          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-black text-emerald-950">
            {verifiedCount} {tx('live_share.joined', 'joined')}
          </span>
          {raisedCount > 0 && (() => {
            const raisedNames = (hubState?.peers || []).filter(p => p.handRaised).map(p => p.codename).join(', ');
            return (
              <button
                type="button"
                data-live-share-dock-hands
                onClick={() => setMinimized(false)}
                title={`${raisedNames} — ${tx('live_share.click_open_roster', 'click to open roster')}`}
                className="min-h-11 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-black text-amber-950 hover:bg-amber-200"
              >
                ✋ {raisedCount}
              </button>
            );
          })()}
          {needsMoreTimeCount > 0 && (() => {
            const paceNames = needsMoreTimePeers.map(p => p.codename).join(', ');
            return (
              <button
                type="button"
                data-live-share-dock-pace
                onClick={() => setMinimized(false)}
                title={`${paceNames} — ${tx('live_share.click_open_roster', 'click to open roster')}`}
                className="min-h-11 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-black text-amber-950 hover:bg-amber-200"
              >
                ⏳ {tx('live_share.pace_dock_badge', '{count} need time', { count: needsMoreTimeCount })}
              </button>
            );
          })()}
          {(hubState.activeTimer?.endsAt > 0 || hubState.activeTimer?.paused) && (
            <span data-live-share-dock-timer role="timer" aria-live="off" className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-black ${hubState.activeTimer.endsAt - timerNow <= 30000 ? 'bg-amber-200 text-amber-950' : 'bg-indigo-100 text-indigo-950'}`}>
              ⏱ {_lsTimerLabel(hubState.activeTimer, timerNow, tx)}
            </span>
          )}
          <button
            type="button"
            data-live-share-dock-copy
            data-help-key="live_share_copy_link"
            onClick={copyJoinUrl}
            className="allo-live-share-soft-btn min-h-11 rounded-xl border border-indigo-300 bg-white px-2.5 py-1 text-xs font-bold text-indigo-900 hover:bg-indigo-50"
          >
            {copied ? tx('live_share.copied_short', '✓ Copied') : tx('live_share.copy_link_short', 'Copy link')}
          </button>
          <button
            type="button"
            data-live-share-dock-qr
            data-help-key="live_share_project_qr"
            onClick={() => {
              projectorFromDockRef.current = true;
              setMinimized(false);
              setProjectorOpen(true);
            }}
            title={tx('live_share.dock_qr_title', 'Project full-screen join QR on whiteboard')}
            className="allo-live-share-soft-btn min-h-11 rounded-xl border border-indigo-300 bg-white px-2.5 py-1 text-xs font-bold text-indigo-900 hover:bg-indigo-50"
          >
            {tx('live_share.dock_qr_short', 'QR')}
          </button>
          <button
            type="button"
            data-live-share-dock-attention
            data-help-key="live_share_attention_pause"
            disabled={verifiedCount === 0}
            aria-pressed={Boolean(hubState.attentionPaused)}
            onClick={() => hubRef.current && hubRef.current.setAttentionPause && hubRef.current.setAttentionPause(!hubState.attentionPaused)}
            className={`min-h-11 rounded-xl border px-2.5 py-1 text-xs font-bold disabled:opacity-50 ${hubState.attentionPaused ? 'border-amber-500 bg-amber-400 text-amber-950 hover:bg-amber-300' : 'allo-live-share-soft-btn border-slate-300 bg-white text-slate-800 hover:bg-slate-100'}`}
          >
            {hubState.attentionPaused ? tx('live_share.resume_screens_short', '▶ Resume') : tx('live_share.pause_screens_short', '⏸ Eyes up')}
          </button>
          <button
            type="button"
            data-live-share-dock-follow
            data-help-key="live_share_follow_teacher"
            aria-pressed={Boolean(hubState.followTeacher)}
            onClick={handleToggleScreenLock}
            title={tx('live_share.follow_teacher_title', 'Lock students to the page you push or focus')}
            className={`min-h-11 rounded-xl border px-2.5 py-1 text-xs font-bold ${hubState.followTeacher ? 'border-indigo-500 bg-indigo-600 text-white hover:bg-indigo-700' : 'allo-live-share-soft-btn border-slate-300 bg-white text-slate-800 hover:bg-slate-100'}`}
          >
            {hubState.followTeacher ? tx('live_share.following_short', '📌 Following') : tx('live_share.follow_short', '🧭 Follow')}
          </button>
          {targetAlreadySent && (
            <button
              type="button"
              data-live-share-dock-focus
              data-help-key="live_share_push_resource"
              disabled={activeTargetPeerIds.length === 0}
              onClick={handleUnifiedFocus}
              title={isTargetingWholeClass
                ? tx('live_share.dock_focus_title', 'Switch all students back to this already-sent page (instant, zero re-send)')
                : tx('live_share.bring_target_title', 'Switch only the targeted students to this already-sent page (instant, zero re-send)')}
              className="allo-live-share-soft-btn min-h-11 rounded-xl border border-emerald-400 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-950 hover:bg-emerald-100 disabled:opacity-50"
            >
              🎯 {tx('live_share.bring_here_short', 'Focus here')}
            </button>
          )}
          <button
            type="button"
            data-live-share-dock-push
            data-help-key="live_share_push_resource"
            data-live-share-follow-nudge={targetNeedsPushForFollow ? 'true' : undefined}
            disabled={!targetResource || (!exactTargetedGroup && activeTargetPeerIds.length === 0)}
            onClick={handleUnifiedPush}
            title={targetNeedsPushForFollow ? tx('live_share.follow_push_tooltip', 'Follow teacher is ON — click to push this new page to students (unpushed pages stay private)') : undefined}
            className={`min-h-11 rounded-xl px-3 py-1 text-xs font-bold text-white disabled:opacity-50 ${targetNeedsPushForFollow ? 'bg-indigo-700 hover:bg-indigo-800 ring-2 ring-indigo-300' : 'bg-emerald-700 hover:bg-emerald-800'}`}
          >
            {targetNeedsPushForFollow ? tx('live_share.push_to_sync', '📌 Push to sync') : tx('live_share.push_page', 'Push page')}
          </button>
          <button
            type="button"
            data-live-share-dock-expand
            onClick={() => setMinimized(false)}
            className="allo-live-share-soft-btn min-h-11 rounded-xl border border-slate-300 bg-white px-3 py-1 text-xs font-bold text-slate-800 hover:bg-slate-100"
          >
            {tx('live_share.open_panel', 'Open panel')}
          </button>
          <button
            type="button"
            data-live-share-shortcuts-btn
            aria-expanded={shortcutsOpen}
            onClick={() => setShortcutsOpen(v => !v)}
            title={tr('live_share.shortcuts_heading', 'Keyboard shortcuts')}
            aria-label={tr('live_share.shortcuts_heading', 'Keyboard shortcuts')}
            className="allo-live-share-soft-btn inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-indigo-300 bg-white px-2 py-1 text-xs font-black text-indigo-900 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
          >
            ?
          </button>
          <button
            type="button"
            data-live-share-dock-collapse
            aria-expanded="true"
            onClick={() => setDockCollapsed(true)}
            title={tx('live_share.collapse_dock_title', 'Collapse Live Share bar to corner tab')}
            aria-label={tx('live_share.collapse_dock_aria', 'Collapse Live Share bar')}
            className="allo-live-share-soft-btn min-h-11 min-w-11 inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-2 py-1 text-xs font-black text-slate-700 hover:bg-slate-100"
          >
            <span aria-hidden="true">▾</span>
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
          aria-label={tx('live_share.projector_label', 'Live Class Share Whiteboard QR')}
          className="fixed inset-0 z-[10060] flex flex-col items-center justify-center bg-slate-950/95 p-6 text-white no-print"
        >
          <button
            type="button"
            data-live-share-projector-close
            data-help-key="live_share_project_qr"
            onClick={closeProjector}
            data-ls-end="5" className="absolute end-5 top-5 min-h-11 rounded-xl border border-white/30 bg-white/10 px-4 py-2 text-sm font-bold text-white hover:bg-white/20"
          >
            {tx('live_share.projector_close', 'Close projector view (Esc)')}
          </button>
          <div className="max-w-lg w-full rounded-3xl bg-white p-8 text-center text-slate-900 shadow-2xl space-y-5">
            <div className="text-xs font-black uppercase tracking-widest text-indigo-700">
              {tx('live_share.projector_scan', 'Scan to join AlloFlow Live Class Share')}
            </div>
            <div className="mx-auto flex h-72 w-72 items-center justify-center rounded-2xl border-2 border-slate-200 bg-white p-3">
              {qrDataUrl ? (
                <img src={qrDataUrl} alt={tx('live_share.projector_alt', 'Large student join QR code')} className="h-full w-full object-contain" />
              ) : (
                <span className="text-xs font-semibold text-slate-500">{tx('live_share.qr_generating', 'Generating QR…')}</span>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <div className="rounded-2xl bg-indigo-700 px-5 py-2 font-mono text-3xl font-black tracking-[0.25em] text-white">
                <bdi dir="ltr">{hubState.code}</bdi>
              </div>
              {hubState.pin && (
                <div className="rounded-2xl border-2 border-amber-400 bg-amber-50 px-4 py-2 font-mono text-2xl font-black text-amber-950">
                  {tx('live_share.projector_pin', 'PIN {pin}', { pin: hubState.pin })}
                </div>
              )}
            </div>
            <p className="text-sm font-bold text-slate-600">
              {verifiedCount} {tx('live_share.projector_connected', 'student device(s) connected directly · Zero student data stored by AlloFlow')}
            </p>
            {hubState.roomLocked && (
              <div data-live-share-projector-locked role="alert" className="flex flex-wrap items-center justify-center gap-2 rounded-xl border-2 border-amber-400 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-950">
                <span>🔒 {tx('live_share.projector_locked_warn', 'Room is locked — unlock so new students can scan')}</span>
                <button
                  type="button"
                  data-live-share-projector-unlock
                  data-help-key="live_share_lock_room"
                  onClick={() => hubRef.current && hubRef.current.setRoomLocked && hubRef.current.setRoomLocked(false)}
                  className="min-h-11 rounded-lg bg-amber-700 px-3 py-1 font-bold text-white hover:bg-amber-800"
                >
                  {tx('live_share.unlock_now', 'Unlock room')}
                </button>
              </div>
            )}
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{LIVE_SHARE_THEME_CSS}</style>
      {liveAnnouncerNode}
      {renderTeacherShortcutsPopover()}
      <div role="dialog" aria-modal="true" aria-labelledby="live-share-title" data-live-share-panel data-help-key="live_share_panel" className="fixed inset-0 z-[10050] flex items-center justify-center bg-black/70 p-4 no-print">
        <div className="allo-docsuite allo-live-share-dialog relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl space-y-4">
          <div data-ls-end="3" className="absolute end-3 top-3 flex items-center gap-1">
            {isLive && (
              <>
                <button
                  type="button"
                  data-live-share-shortcuts-btn
                  aria-expanded={shortcutsOpen}
                  onClick={() => setShortcutsOpen(v => !v)}
                  title={tr('live_share.shortcuts_heading', 'Keyboard shortcuts')}
                  aria-label={tr('live_share.shortcuts_heading', 'Keyboard shortcuts')}
                  className="allo-live-share-soft-btn inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-indigo-300 bg-white px-2 py-1 text-xs font-black text-indigo-900 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                >
                  ?
                </button>
                <button
                  type="button"
                  data-live-share-minimize
                  data-help-key="live_share_minimize"
                  onClick={() => setMinimized(true)}
                  className="allo-live-share-soft-btn min-h-11 rounded-xl border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-100"
                >
                  {tx('live_share.minimize_keep_live', 'Minimize & keep live')}
                </button>
              </>
            )}
            <button
              type="button"
              data-live-share-close
              onClick={handleDismissPanel}
              aria-label={isLive ? tx('live_share.minimize_panel', 'Minimize Live Share panel') : tx('common.close', 'Close')}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            >
              ✕
            </button>
          </div>

          <div data-ls-pe-14="" className="pe-14">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-black uppercase tracking-wider text-emerald-900">
              {tx('live_share.direct_badge', 'Zero-Storage Direct P2P')}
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
                    <strong>{tx('live_share.previous_room', 'Previous room {code} still open?', { code: savedRoom.code })}</strong>
                    <div className="text-xs opacity-85">{tx('live_share.resume_help', 'Reclaim it so existing QR codes and students reconnect cleanly.')}</div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      data-live-share-resume-room
                      data-help-key="live_share_resume_room"
                      onClick={handleResumeSavedRoom}
                      className="min-h-11 rounded-lg bg-emerald-700 px-3 py-1 font-bold text-white hover:bg-emerald-800"
                    >
                      {tx('live_share.resume_action', 'Resume')} <bdi dir="ltr">{savedRoom.code}</bdi>
                    </button>
                    <button
                      type="button"
                      onClick={() => { _lsSaveActiveRoomState(null); setSavedRoom(null); }}
                      className="allo-live-share-soft-btn min-h-11 rounded-lg border border-emerald-300 bg-white px-2 py-1 font-bold text-emerald-900"
                    >
                      {tx('live_share.dismiss_room', 'Dismiss')}
                    </button>
                  </div>
                </div>
              )}
              {pendingRelaySetup && (
                <div data-live-share-relay-setup-prompt role="region" aria-label={tx('live_share.relay_setup_label', 'District relay setup confirmation')} className="rounded-xl border-2 border-indigo-400 bg-indigo-50 p-3 space-y-2 text-xs text-slate-900">
                  <div className="space-y-1">
                    <p className="font-black text-indigo-950">
                      {tx('live_share.relay_setup_title', 'Use {host} as your Live Class Share relay?', { host: pendingRelaySetup.host })}
                    </p>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {tx('live_share.relay_setup_body', 'This setup link points to a district relay. Only ~2-second encrypted handshakes use this relay—lessons and student answers stay end-to-end encrypted directly between browsers.')}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      data-live-share-relay-setup-accept
                      onClick={handleAcceptRelaySetup}
                      className="min-h-11 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700"
                    >
                      {tx('live_share.relay_setup_use', 'Use {host}', { host: pendingRelaySetup.host })}
                    </button>
                    <button
                      type="button"
                      data-live-share-relay-setup-dismiss
                      onClick={handleDismissRelaySetup}
                      className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-100"
                    >
                      {tx('live_share.relay_setup_keep', 'Keep current relay')}
                    </button>
                  </div>
                </div>
              )}
              {isDefaultMatchmakerDisabled() && (
                <div data-live-share-policy-notice role="status" aria-live="polite" aria-atomic="true" className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-950">
                  <strong>{tx('live_share.policy_title', 'Managed district policy active:')}</strong>{' '}
                  {tx('live_share.relay_policy_body', 'The default shared test relay is disabled. Enter your district\'s self-hosted Cloudflare Worker URL below (or use Class Mailbox).')}
                </div>
              )}
              <label className="block text-xs font-bold text-slate-700">
                {tx('live_share.handshake_relay_label', 'Handshake Relay URL (Cloudflare Worker wss://...)')}
                <input dir="ltr"
                  type="url"
                  data-live-share-matchmaker-input
                  data-help-key="live_share_relay_url"
                  value={matchmakerInput}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setMatchmakerInput(nextVal);
                    if (!String(nextVal || '').trim() || !sanitizeLiveShareMatchmakerUrl(nextVal)) {
                      setBlurRelayCheck({ checking: false, result: null });
                    }
                  }}
                  onBlur={() => triggerRelayBlurCheck(matchmakerInput)}
                  placeholder={tr('live_share.relay_url_placeholder', 'wss://signal.yourdistrict.org/ws')}
                  aria-invalid={Boolean(String(matchmakerInput || '').trim() && !sanitizeLiveShareMatchmakerUrl(matchmakerInput))}
                  className="allo-live-share-input mt-1 w-full min-h-11 rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </label>
              {String(matchmakerInput || '').trim() && !sanitizeLiveShareMatchmakerUrl(matchmakerInput) && (
                <p data-live-share-bad-relay role="alert" className="text-xs font-semibold text-rose-800">
                  {tx('live_share.bad_relay_inline', 'This relay link is not valid, so Live Class Share will not start. It should look like wss://signal.yourdistrict.org/ws.')}
                </p>
              )}
              {!isDefaultMatchmakerDisabled() && isCommunityDefaultMatchmakerUrl(matchmakerInput) && (
                <p data-live-share-default-relay-note className="text-xs text-slate-600 leading-relaxed">
                  {tx('live_share.default_relay_note', 'Using the shared test relay (signal.alloflow.dev) — great for trying Live Class Share right away. For regular classroom use, districts can deploy their own 3-minute Cloudflare Worker relay below.')}
                </p>
              )}
              {(blurRelayCheck.checking || blurRelayCheck.result) && (
                <div data-live-share-blur-relay-status role="status" aria-live="polite" aria-atomic="true" className="text-xs">
                  {blurRelayCheck.checking ? (
                    <span className="font-semibold text-slate-600">{tx('live_share.checking_relay', 'Checking relay…')}</span>
                  ) : blurRelayCheck.result && blurRelayCheck.result.status === 'ok' ? (
                    <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-black text-emerald-950">
                      {tx('live_share.relay_reachable', '✓ Relay {host} reachable', { host: blurRelayCheck.result.host })}
                    </span>
                  ) : blurRelayCheck.result ? (
                    <p className="font-semibold text-rose-800">✕ {blurRelayCheck.result.summary}</p>
                  ) : null}
                </div>
              )}
              {sanitizeLiveShareMatchmakerUrl(matchmakerInput) && !isCommunityDefaultMatchmakerUrl(matchmakerInput) && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-indigo-50/40 px-3 py-2 text-xs text-slate-700">
                  <span>{tx('live_share.copy_relay_link_hint', 'District IT: share a 1-click setup link so teachers can switch to this relay without typing the URL.')}</span>
                  <button
                    type="button"
                    data-live-share-copy-relay-link
                    data-help-key="live_share_relay_url"
                    onClick={async () => {
                      const setupUrl = buildLiveShareRelaySetupUrl({ matchmakerUrl: matchmakerInput });
                      if (setupUrl && await _lsCopyText(setupUrl)) {
                        setRelayLinkCopied(true);
                        addToast(tr('live_share.relay_link_copied_toast', 'Copied 1-click teacher relay setup link.'), 'success');
                        setTimeout(() => setRelayLinkCopied(false), 2000);
                      }
                    }}
                    className="allo-live-share-soft-btn shrink-0 min-h-11 rounded-lg border border-indigo-300 bg-white px-2.5 py-1 text-xs font-bold text-indigo-900 hover:bg-indigo-100"
                  >
                    {relayLinkCopied ? tx('live_share.relay_link_copied', '✓ Setup link copied') : tx('live_share.copy_relay_link', 'Copy teacher setup link')}
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <label data-help-key="live_share_privacy_options" className="allo-live-share-card flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800">
                  <input type="checkbox" checked={requirePin} onChange={(e) => setRequirePin(e.target.checked)} />
                  <span>{tx('live_share.require_pin', 'Require 4-digit join PIN ({pin})', { pin: pinCode })}</span>
                </label>
                <label data-help-key="live_share_privacy_options" className="allo-live-share-card flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800">
                  <input type="checkbox" checked={allowFirstNames} onChange={(e) => setAllowFirstNames(e.target.checked)} />
                  <span>{tx('live_share.allow_first_names', 'Allow first names (default: codenames only)')}</span>
                </label>
              </div>
              {targetResource && (
                <label data-help-key="live_share_privacy_options" className="allo-live-share-card flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/50 px-3 py-2 text-xs font-semibold text-slate-800">
                  <input
                    type="checkbox"
                    data-live-share-auto-push
                    checked={autoPushOnStart}
                    onChange={(e) => setAutoPushOnStart(e.target.checked)}
                  />
                  <span>
                    {tx('live_share.auto_push_on_join', 'Auto-send active lesson as students join')} ({String(targetResource.title || targetResource.type || 'lesson').slice(0, 40)})
                  </span>
                </label>
              )}

              {/* 1-Click Browser / Gemini Canvas WebRTC Readiness Check */}
              <div className="allo-live-share-card rounded-xl border border-indigo-200 bg-indigo-50/50 p-3 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs">
                    <strong className="text-slate-900">{tx('live_share.check_heading', 'Browser & network readiness check')}</strong>
                    <p className="text-xs text-slate-600">
                      {tx('live_share.check_description', 'Tests WebRTC DataChannel, Cloudflare STUN, and your relay link — zero student data sent.')}
                    </p>
                  </div>
                  <button
                    type="button"
                    data-live-share-selftest
                    data-help-key="live_share_selftest"
                    disabled={selfTestState.running}
                    onClick={handleRunSelfTest}
                    className="allo-live-share-soft-btn min-h-11 rounded-xl border border-indigo-300 bg-white px-3 py-1.5 text-xs font-bold text-indigo-900 hover:bg-indigo-100 disabled:opacity-50"
                  >
                    {selfTestState.running ? tx('live_share.test_busy', 'Testing…') : tx('live_share.test_action', 'Test my connection')}
                  </button>
                </div>
                {selfTestState.result && (
                  <div data-live-share-selftest-result role="status" aria-live="polite" aria-atomic="true" className="space-y-1.5 pt-1 border-t border-indigo-200/70 text-xs">
                    <div className="flex flex-wrap gap-1.5">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-black ${selfTestState.result.dataChannelOk ? 'bg-emerald-100 text-emerald-950' : 'bg-rose-100 text-rose-900'}`}>
                        {selfTestState.result.dataChannelOk ? tx('live_share.test_channel', '✓ DataChannel ({ms} ms)', { ms: selfTestState.result.rttMs }) : tx('live_share.test_no_channel', '✕ DataChannel blocked')}
                      </span>
                      <span className={`rounded-full px-2 py-0.5 text-xs font-black ${selfTestState.result.hostCandidate ? 'bg-emerald-100 text-emerald-950' : 'bg-slate-200 text-slate-800'}`}>
                        {selfTestState.result.hostCandidate ? tx('live_share.test_wifi', '✓ Local Wi-Fi (host)') : tx('live_share.test_no_wifi', '• Local Wi-Fi unseen')}
                      </span>
                      <span className={`rounded-full px-2 py-0.5 text-xs font-black ${selfTestState.result.srflxCandidate ? 'bg-emerald-100 text-emerald-950' : 'bg-amber-100 text-amber-950'}`}>
                        {selfTestState.result.srflxCandidate ? tx('live_share.test_stun', '✓ Cloudflare STUN') : tx('live_share.test_no_stun', '⚠ STUN blocked')}
                      </span>
                      {selfTestState.result.relay && (
                        <span data-live-share-relay-check className={`rounded-full px-2 py-0.5 text-xs font-black ${selfTestState.result.relay.status === 'ok' ? 'bg-emerald-100 text-emerald-950' : 'bg-rose-100 text-rose-900'}`}>
                          {selfTestState.result.relay.status === 'ok' ? tx('live_share.test_relay', '✓ Relay {host}', { host: selfTestState.result.relay.host }) : tx('live_share.test_no_relay', '✕ Relay problem')}
                        </span>
                      )}
                    </div>
                    {selfTestState.result.relay && selfTestState.result.relay.status !== 'ok' && (
                      <p className="font-semibold text-rose-800">{selfTestState.result.relay.summary}</p>
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-slate-800 leading-relaxed flex-1 min-w-[200px]">{selfTestState.result.summary}</p>
                      <button
                        type="button"
                        data-live-share-copy-selftest
                        data-help-key="live_share_selftest"
                        onClick={async () => {
                          if (await _lsCopyText(formatLiveShareSelfTestReport(selfTestState.result, matchmakerInput))) {
                            setSelfTestCopied(true);
                            setTimeout(() => setSelfTestCopied(false), 2000);
                          }
                        }}
                        className="allo-live-share-soft-btn shrink-0 min-h-11 rounded-lg border border-indigo-300 bg-white px-2.5 py-1 text-xs font-bold text-indigo-900 hover:bg-indigo-100"
                      >
                        {selfTestCopied ? tx('live_share.report_copied', '✓ Report copied') : tx('live_share.copy_it_report', 'Copy IT report')}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <details className="allo-live-share-card rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700">
                <summary className="cursor-pointer font-bold text-slate-900">
                  {tx('live_share.privacy_title', 'District relay (TURN) & privacy details (optional — empty by default)')}
                </summary>
                <div className="mt-2 space-y-2">
                  <p className="leading-relaxed">
                    {tx('live_share.privacy_detail', 'AlloFlow runs no database and no TURN media relay. Lessons, codenames, PINs, and student answers travel directly peer-to-peer over DTLS-encrypted WebRTC DataChannels. The optional matchmaker handles only a ~2-second encrypted WebRTC handshake (zero storage, zero logging, join secrets kept in URL #hash fragments only). Want 100% district-owned signaling without hosting the whole app?')}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-0.5">
                    <a
                      href={LIVE_SHARE_DEPLOY_WORKER_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-live-share-deploy-worker-link
                      className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-indigo-300 bg-white px-2.5 py-1 text-xs font-bold text-indigo-900 hover:bg-indigo-50"
                    >
                      ☁️ {tx('live_share.deploy_worker_link', '1-click self-host relay (Cloudflare)')}
                    </a>
                    <a
                      href={LIVE_SHARE_PRIVACY_DOC_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-live-share-privacy-doc-link
                      className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-800 hover:bg-slate-100"
                    >
                      📄 {tx('live_share.privacy_doc_link', '1-page District Privacy & Architecture Brief')}
                    </a>
                  </div>
                  <p className="leading-relaxed">
                    {tx('live_share.turn_help', 'If your district runs its own TURN relay for isolated Wi-Fi, paste its JSON ICE server config below:')}
                  </p>
                  <textarea dir="ltr"
                    rows={2}
                    data-live-share-turn-input
                    data-help-key="live_share_turn_config"
                    aria-label={tx('live_share.turn_config_label', 'District relay (TURN) JSON ICE server config')}
                    value={turnInput}
                    onChange={(e) => setTurnInput(e.target.value)}
                    placeholder={tr('live_share.turn_config_placeholder', '{"urls":"turns:turn.school.org:443","username":"...","credential":"..."}')}
                    className="allo-live-share-input w-full rounded-lg border border-slate-300 bg-white p-2 font-mono text-xs text-slate-900"
                  />
                </div>
              </details>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    data-live-share-start
                    data-help-key="live_share_start_btn"
                    onClick={handleStartLiveShare}
                    className="min-h-11 flex-1 rounded-xl bg-indigo-700 px-4 py-2 text-sm font-black text-white hover:bg-indigo-800"
                  >
                    {tx('live_share.start_btn', 'Start Live Class Share')}
                  </button>
                  {typeof onOpenMailbox === 'function' && (
                    <button
                      type="button"
                      onClick={() => { onClose(); onOpenMailbox(); }}
                      className="allo-live-share-soft-btn min-h-11 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      {tx('live_share.use_mailbox_instead', 'Use Class Mailbox instead')}
                    </button>
                  )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <section data-live-share-recovery className="allo-live-share-card rounded-xl border border-slate-300 bg-white px-3 text-xs text-slate-800">
                {Object.prototype.hasOwnProperty.call(recoveryLabels, recovery) ? (
                  <div className="py-3 space-y-2">
                    <p role="alert" className="font-bold">{tx('live_share.recovery_end', 'End this room? The invitation will stop working. Connected students and past responses will not transfer.')}</p>
                    <p>{tx('live_share.recovery_counts', '{students} connected · {answers} responses. Export CSV first if you need to keep responses.', { students: verifiedCount, answers: hubState.responses?.length || 0 })}</p>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" data-recovery-cancel onClick={() => setRecovery('closed')} className="min-h-11 rounded-lg border px-3 font-bold">{tx('live_share.recovery_keep', 'Keep this room')}</button>
                      <button type="button" data-recovery-confirm onClick={confirmRecovery} className="min-h-11 rounded-lg bg-rose-700 px-3 font-bold text-white">{tx('live_share.recovery_confirm', 'End room')} · {recoveryLabels[recovery]}</button>
                    </div>
                  </div>
                ) : (
                  <>
                    <button type="button" className="min-h-11 font-bold underline" data-recovery-toggle data-help-key="live_share_recovery" aria-expanded={Boolean(recoveryOpen)} onClick={() => setRecovery(recoveryOpen ? 'closed' : 'help')}>
                      {tx('live_share.recovery_help', 'Trouble joining?')} {recoveryOpen ? '−' : '+'}
                    </button>
                    {recoveryOpen && <div className="space-y-2 pb-3 leading-relaxed">
                      <p>{tx('live_share.recovery_first', 'Keep this room open to retry. If scanning fails, use Copy link. If the page opens, have one student retry on student Wi-Fi. An empty roster alone does not mean the network is blocked.')}</p>
                      <p>{tx('live_share.recovery_choices', 'For blocked direct connections, Class Mailbox uses Google Apps Script. Choose Lite for live teaching or use your saved mailbox. Share the new invitation. A lesson file works without a live room.')}</p>
                      <div className="flex flex-wrap gap-2">
                        {['retry', ...(typeof onOpenMailbox === 'function' ? ['mailbox'] : []), ...(typeof onExportLessonFile === 'function' ? ['file'] : [])].map(action =>
                          <button key={action} type="button" data-recovery-choice={action} onClick={() => setRecovery(action)} className="allo-live-share-soft-btn min-h-11 rounded-lg border border-indigo-300 bg-white px-3 font-bold text-indigo-900">{recoveryLabels[action]}</button>)}
                      </div>
                    </div>}
                  </>
                )}
              </section>
              {hubState.reconnecting && (
                <div data-live-share-reconnecting role="status" aria-live="polite" aria-atomic="true" className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-950">
                  {tx('live_share.reconnecting_wifi', 'Wi-Fi hiccup — reconnecting to matchmaker for new students. Existing direct student links stay open.')}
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
                    <img data-live-share-qr-img src={qrDataUrl} alt={tx('live_share.join_qr_alt', 'Student join QR code')} className="h-full w-full object-contain" />
                  ) : (
                    <span className="px-2 text-center text-xs font-semibold text-slate-500">
                      {tx('live_share.qr_pending', 'QR ready when link loads')}
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-800">{tx('live_share.room_code_label', 'Room Code')}</span>
                    <span data-live-share-code className="rounded-lg bg-indigo-700 px-2.5 py-0.5 font-mono text-lg font-black tracking-widest text-white">
                      <bdi dir="ltr">{hubState.code}</bdi>
                    </span>
                    {hubState.pin && (
                      <span className="rounded-lg bg-amber-100 px-2 py-0.5 font-mono text-xs font-black text-amber-950">
                        {tx('live_share.join_pin_label', 'PIN: {pin}', { pin: hubState.pin })}
                      </span>
                    )}
                    {_lsFormatRemaining(hubState.expiresAt) && (
                      <span data-live-share-ttl-pill className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700">
                        ⏱ {tx('live_share.auto_clears_in', 'Auto-clears in')} {_lsFormatRemaining(hubState.expiresAt)}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-700">
                    {tx('live_share.qr_privacy_note', 'Minimize this panel anytime to keep teaching while the direct class stays live. Zero teacher credentials or Firebase keys are included in this QR.')}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      data-live-share-copy-url
                      data-help-key="live_share_copy_link"
                      onClick={copyJoinUrl}
                      className="allo-live-share-soft-btn min-h-11 rounded-xl border border-indigo-300 bg-white px-3 py-1.5 text-xs font-bold text-indigo-900 hover:bg-indigo-100"
                    >
                      {copied ? tx('live_share.link_copied', '✓ Link copied') : tx('live_share.copy_student_link', 'Copy student link')}
                    </button>
                    {hubState.pin && (
                      <button
                        type="button"
                        data-live-share-copy-invite
                        data-help-key="live_share_copy_link"
                        onClick={copyClassInvite}
                        className="allo-live-share-soft-btn min-h-11 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-950 hover:bg-amber-100"
                      >
                        {inviteCopied ? tx('live_share.invite_copied', '✓ Invite copied') : tx('live_share.copy_invite_pin', 'Copy invite (link + PIN)')}
                      </button>
                    )}
                    <button
                      type="button"
                      data-live-share-project-qr
                      data-help-key="live_share_project_qr"
                      onClick={() => setProjectorOpen(true)}
                      className="allo-live-share-soft-btn min-h-11 rounded-xl border border-indigo-300 bg-white px-3 py-1.5 text-xs font-bold text-indigo-900 hover:bg-indigo-100"
                    >
                      {tx('live_share.project_qr', 'Project QR')}
                    </button>
                    <button
                      type="button"
                      data-live-share-attention-toggle
                      data-help-key="live_share_attention_pause"
                      disabled={verifiedCount === 0}
                      aria-pressed={Boolean(hubState.attentionPaused)}
                      onClick={() => hubRef.current && hubRef.current.setAttentionPause && hubRef.current.setAttentionPause(!hubState.attentionPaused)}
                      className={`min-h-11 rounded-xl border px-3 py-1.5 text-xs font-bold disabled:opacity-50 ${hubState.attentionPaused ? 'border-amber-500 bg-amber-400 text-amber-950 hover:bg-amber-300' : 'allo-live-share-soft-btn border-slate-300 bg-white text-slate-800 hover:bg-slate-100'}`}
                    >
                      {hubState.attentionPaused ? tx('live_share.resume_screens', '▶ Resume student screens') : tx('live_share.pause_screens', '⏸ Pause screens (Eyes up)')}
                    </button>
                    <button
                      type="button"
                      data-live-share-follow-teacher
                      data-help-key="live_share_follow_teacher"
                      aria-pressed={Boolean(hubState.followTeacher)}
                      onClick={handleToggleScreenLock}
                      title={tx('live_share.follow_lock_detail', 'Lock students to the page you push or focus (prevents switching to other resources)')}
                      className={`min-h-11 rounded-xl border px-3 py-1.5 text-xs font-bold ${hubState.followTeacher ? 'border-indigo-600 bg-indigo-600 text-white hover:bg-indigo-700' : 'allo-live-share-soft-btn border-slate-300 bg-white text-slate-800 hover:bg-slate-100'}`}
                    >
                      {hubState.followTeacher ? tx('live_share.following_teacher', '📌 Following teacher screen') : tx('live_share.follow_teacher', '🧭 Follow teacher screen')}
                    </button>
                    <button
                      type="button"
                      data-live-share-lock-toggle
                      data-help-key="live_share_lock_room"
                      aria-pressed={Boolean(hubState.roomLocked)}
                      onClick={() => hubRef.current && hubRef.current.setRoomLocked && hubRef.current.setRoomLocked(!hubState.roomLocked)}
                      className={`min-h-11 rounded-xl border px-3 py-1.5 text-xs font-bold ${hubState.roomLocked ? 'border-rose-400 bg-rose-100 text-rose-950 hover:bg-rose-200' : 'allo-live-share-soft-btn border-slate-300 bg-white text-slate-800 hover:bg-slate-100'}`}
                    >
                      {hubState.roomLocked ? tx('live_share.unlock_room', '🔒 Room locked') : tx('live_share.lock_room', '🔓 Lock room')}
                    </button>
                    <button
                      type="button"
                      data-live-share-hand-sound-toggle
                      data-help-key="live_share_hand_chime"
                      aria-pressed={Boolean(handAlertSound)}
                      onClick={() => setHandAlertSound(v => !v)}
                      title={handAlertSound ? tx('live_share.hand_chime_on_title', 'Soft hand-raise chime is ON when minimized (click to mute)') : tx('live_share.hand_chime_off_title', 'Hand-raise chime is muted (click to turn on)')}
                      className={`allo-live-share-soft-btn min-h-11 rounded-xl border px-3 py-1.5 text-xs font-bold ${handAlertSound ? 'border-amber-300 bg-amber-50 text-amber-950 hover:bg-amber-100' : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-100'}`}
                    >
                      {handAlertSound ? tx('live_share.hand_chime_on', '🔔 Hand chime') : tx('live_share.hand_chime_off', '🔕 Chime muted')}
                    </button>
                  </div>
                </div>
              </div>

              <div className="allo-live-share-card space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0 flex-1 text-xs text-slate-700">
                    {safeHistory.length > 1 ? (
                      <label className="block font-bold">
                        {tx('live_share.resource_label', 'Resource to push:')}
                        <select
                          data-live-share-resource-select
                          data-help-key="live_share_push_resource"
                          value={targetResource?.id || ''}
                          onChange={(e) => setSelectedResourceId(e.target.value)}
                          className="allo-live-share-input mt-1 w-full min-h-11 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-900"
                        >
                          {safeHistory.map((item) => (
                            <option key={item.id} value={item.id}>
                              {item.title || item.type || tx('live_share.untitled', 'Untitled lesson')}
                            </option>
                          ))}
                        </select>
                      </label>
                    ) : (
                      <div>
                        <strong>{tx('live_share.active_label', 'Active resource:')}</strong> {targetResource?.title || tx('live_share.open_resource', 'Open or generate a resource to push')}
                      </div>
                    )}
                    {pushStatus && <div role="status" aria-live="polite" aria-atomic="true" className="mt-1 font-bold text-emerald-800">{pushStatus}</div>}
                    {targetNeedsPushForFollow && (
                      <div data-live-share-follow-unpushed-note className="mt-1 font-semibold text-indigo-800">
                        📌 {tx('live_share.follow_unpushed_note', 'Follow teacher is ON — this page stays private until you click Push page.')}
                      </div>
                    )}
                  </div>
                </div>

                {/* Unified Recipient & Group Targeting Bar */}
                <div data-live-share-audience-bar className="space-y-2 border-t border-slate-200/80 pt-2">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="text-xs font-black uppercase tracking-wider text-slate-700">
                      {tx('live_share.target_heading', 'Who gets this push?')}
                    </span>
                    {targetMode === 'custom' && (selectedVerifiedPeerIds.length > 0 || stagedEmptyGroup) && (
                      <button
                        type="button"
                        data-live-share-audience-reset
                        onClick={handleClearRecipientSelection}
                        className="allo-live-share-soft-btn min-h-11 rounded-lg border border-slate-300 bg-white px-2 py-0.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                      >
                        {tx('live_share.target_whole_class', 'Whole class ({count})', { count: verifiedCount })}
                      </button>
                    )}
                  </div>
                  <div role="group" aria-label={tx('live_share.target_aria', 'Choose who receives this push')} className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      data-live-share-target-all
                      aria-pressed={isTargetingWholeClass}
                      disabled={verifiedCount === 0}
                      onClick={handleToggleWholeClassTarget}
                      className={`min-h-11 rounded-full border px-3 py-1 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:opacity-50 ${isTargetingWholeClass ? 'border-emerald-700 bg-emerald-700 text-white' : 'allo-live-share-soft-btn border-slate-300 bg-white text-slate-800 hover:bg-slate-100'}`}
                    >
                      {tx('live_share.target_whole_class', 'Whole class ({count})', { count: verifiedCount })}
                    </button>
                    {p2pGroups.map((grp) => {
                      const gMembers = verifiedMembersForGroup(grp.id);
                      const isGroupPressed = targetMode === 'custom' && (
                        (gMembers.length === 0 && stagedEmptyGroup?.id === grp.id)
                        || (gMembers.length > 0 && gMembers.every(m => selectedVerifiedSet.has(m.peerId)))
                      );
                      return (
                        <button
                          key={grp.id}
                          type="button"
                          data-live-share-target-group={grp.id}
                          aria-pressed={isGroupPressed}
                          title={tx('live_share.target_group_toggle_aria', 'Toggle {group} ({count}) in push recipients', { group: grp.name, count: gMembers.length })}
                          onClick={() => handleToggleGroupTarget(grp)}
                          className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${isGroupPressed ? 'border-indigo-700 bg-indigo-700 text-white' : 'allo-live-share-soft-btn border-indigo-300 bg-white text-indigo-950 hover:bg-indigo-100'}`}
                        >
                          <span
                            data-live-share-target-group-color={grp.color}
                            aria-hidden="true"
                            className="allo-live-share-color-dot inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: grp.color }}
                          />
                          <span><bdi>{grp.name}</bdi> ({gMembers.length})</span>
                        </button>
                      );
                    })}
                    {needsMoreTimeCount > 0 && (
                      <>
                        <button
                          type="button"
                          data-live-share-target-except-pace
                          aria-pressed={isTargetingExceptPace}
                          disabled={readyVerifiedPeers.length === 0}
                          onClick={handleSelectExceptPace}
                          className={`min-h-11 rounded-full border px-3 py-1 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 disabled:opacity-50 ${isTargetingExceptPace ? 'border-emerald-700 bg-emerald-700 text-white' : 'allo-live-share-soft-btn border-emerald-400 bg-emerald-50 text-emerald-950 hover:bg-emerald-100'}`}
                        >
                          ✅ {tx('live_share.target_except_pace', 'Everyone except needing time ({count})', { count: readyVerifiedPeers.length })}
                        </button>
                        <button
                          type="button"
                          data-live-share-target-only-pace
                          aria-pressed={isTargetingOnlyPace}
                          onClick={handleSelectOnlyPace}
                          className={`min-h-11 rounded-full border px-3 py-1 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 ${isTargetingOnlyPace ? 'border-amber-600 bg-amber-500 text-amber-950' : 'allo-live-share-soft-btn border-amber-400 bg-amber-50 text-amber-950 hover:bg-amber-100'}`}
                        >
                          ⏳ {tx('live_share.target_only_pace', 'Only needing time ({count})', { count: needsMoreTimeCount })}
                        </button>
                      </>
                    )}
                    {raisedVerifiedPeers.length > 0 && (
                      <button
                        type="button"
                        data-live-share-target-hands
                        aria-pressed={isTargetingOnlyHands}
                        onClick={handleSelectOnlyHands}
                        className={`min-h-11 rounded-full border px-3 py-1 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 ${isTargetingOnlyHands ? 'border-amber-600 bg-amber-500 text-amber-950' : 'allo-live-share-soft-btn border-amber-300 bg-amber-50 text-amber-950 hover:bg-amber-100'}`}
                      >
                        ✋ {tx('live_share.target_only_hands', 'Only raised hands ({count})', { count: raisedVerifiedPeers.length })}
                      </button>
                    )}
                  </div>
                  {targetMode === 'custom' && activeTargetPeerIds.length === 0 && !exactTargetedGroup && verifiedCount > 0 && (
                    <p data-live-share-target-empty-note role="status" aria-live="polite" aria-atomic="true" className="text-xs font-semibold text-amber-900">
                      {tx('live_share.target_none_selected', 'Select at least one student or group to push')}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  <button
                    type="button"
                    data-live-share-push
                    data-live-share-push-group={exactTargetedGroup ? exactTargetedGroup.id : undefined}
                    data-help-key="live_share_push_resource"
                    disabled={!targetResource || (!exactTargetedGroup && activeTargetPeerIds.length === 0)}
                    onClick={handleUnifiedPush}
                    className={`min-h-11 rounded-xl px-3.5 py-1.5 text-xs font-bold text-white disabled:opacity-50 ${exactTargetedGroup ? 'bg-indigo-700 hover:bg-indigo-800' : 'bg-emerald-700 hover:bg-emerald-800'}`}
                  >
                    {exactTargetedGroup
                      ? (exactTargetedGroupVerifiedCount === 0
                        ? _lsGroupMessage(tx('live_share.push_cta_stage_group', 'Stage for {group} (0)'), exactTargetedGroup.name)
                        : _lsGroupMessage(tx('live_share.push_cta_group', 'Push to {group} ({count})', { count: exactTargetedGroupVerifiedCount }), exactTargetedGroup.name))
                      : isTargetingWholeClass
                        ? tx('live_share.push_cta_whole_class', 'Push to whole class ({count})', { count: verifiedCount })
                        : isTargetingExceptPace
                          ? tx('live_share.push_cta_excl_pace', 'Push to {count} of {total} students (excl. {excluded} needing time)', { count: activeTargetPeerIds.length, total: verifiedCount, excluded: needsMoreTimeCount })
                          : activeTargetPeerIds.length > 0
                            ? tx('live_share.push_cta_subset', 'Push to {count} of {total} students', { count: activeTargetPeerIds.length, total: verifiedCount })
                            : tx('live_share.push_page_directly', 'Push page directly')}
                  </button>
                  {targetAlreadySent && (
                    <button
                      type="button"
                      data-live-share-focus-here
                      data-help-key="live_share_push_resource"
                      disabled={activeTargetPeerIds.length === 0}
                      onClick={handleUnifiedFocus}
                      title={isTargetingWholeClass
                        ? tx('live_share.dock_focus_title', 'Switch all students back to this already-sent page (instant, zero re-send)')
                        : tx('live_share.bring_target_title', 'Switch only the targeted students to this already-sent page (instant, zero re-send)')}
                      className="allo-live-share-soft-btn min-h-11 rounded-xl border border-emerald-400 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-950 hover:bg-emerald-100 disabled:opacity-50"
                    >
                      🎯 {isTargetingWholeClass
                        ? tx('live_share.bring_class_here', 'Bring class here')
                        : tx('live_share.bring_target_here', 'Bring {count} here', { count: activeTargetPeerIds.length })}
                    </button>
                  )}
                  {safeHistory.length > 1 && (
                    <button
                      type="button"
                      data-live-share-push-all
                      data-help-key="live_share_push_resource"
                      disabled={verifiedCount === 0}
                      onClick={handlePushAll}
                      className="allo-live-share-soft-btn min-h-11 rounded-xl border border-emerald-300 bg-white px-3 py-1.5 text-xs font-bold text-emerald-900 hover:bg-emerald-50 disabled:opacity-50"
                    >
                      {tx('live_share.push_count', 'Push all ({count})', { count: safeHistory.length })}
                    </button>
                  )}
                </div>
              </div>

              {/* Synchronized Classroom Focus Timer */}
              <div data-live-share-timer-box data-help-key="live_share_timer" className="allo-live-share-card flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs">
                <div className="flex items-center gap-2 font-bold text-slate-800">
                  <span>⏱ {tx('live_share.timer_heading', 'Classroom Timer')}</span>
                  {(hubState.activeTimer?.endsAt > 0 || hubState.activeTimer?.paused) && (
                    <>
                      <span
                        data-live-share-timer-badge
                        role="timer"
                        aria-live="off"
                        className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-black ${hubState.activeTimer.endsAt - timerNow <= 30000 ? 'bg-amber-200 text-amber-950' : 'bg-indigo-100 text-indigo-950'}`}
                      >
                        {_lsTimerLabel(hubState.activeTimer, timerNow, tx)}
                      </span>
                      {hubState.activeTimer.endsAt <= timerNow && (
                        <span role="status" aria-live="polite" className="sr-only">
                          {tx('live_share.times_up_sr', 'Classroom timer finished.')}
                        </span>
                      )}
                    </>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {[2, 5, 10].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      data-live-share-timer-preset={mins}
                      disabled={verifiedCount === 0}
                      onClick={() => props.onClassTimerAction ? props.onClassTimerAction('start', mins * 60) : hubRef.current?.startTimer?.(mins * 60_000)}
                      className="allo-live-share-soft-btn min-h-11 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-800 hover:bg-indigo-50 disabled:opacity-50"
                    >
                      {mins}m
                    </button>
                  ))}
                  {(hubState.activeTimer?.endsAt > 0 || hubState.activeTimer?.paused) && (
                    <>
                      <button
                        type="button"
                        data-live-share-timer-extend
                        onClick={() => props.onClassTimerAction ? props.onClassTimerAction('extend') : hubRef.current?.extendTimer?.(60_000)}
                        className="allo-live-share-soft-btn min-h-11 rounded-lg border border-indigo-300 bg-indigo-50 px-2.5 py-1 text-[11px] font-bold text-indigo-900 hover:bg-indigo-100"
                      >
                        +1m
                      </button>
                      <button
                        type="button"
                        data-live-share-timer-clear
                        onClick={() => props.onClassTimerAction ? props.onClassTimerAction('clear') : hubRef.current?.clearTimer?.()}
                        className="allo-live-share-soft-btn min-h-11 rounded-lg border border-rose-300 bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-900 hover:bg-rose-100"
                      >
                        {tx('live_share.clear_timer', 'Clear')}
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Quick 1-Tap Classroom Pulse Check-In */}
              <div data-live-share-pulse-box data-help-key="live_share_pulse_checkin" className="allo-live-share-card space-y-2.5 rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-black uppercase tracking-wider text-indigo-900">
                    {tx('live_share.quick_pulse_heading', 'Quick Pulse Check-In')}
                  </div>
                  {hubState.activePulse && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        data-live-share-toggle-pulse-names
                        aria-pressed={hidePulseNames}
                        onClick={() => setHidePulseNames(v => !v)}
                        className="allo-live-share-soft-btn min-h-11 rounded-lg border border-indigo-300 bg-white px-2.5 py-1 text-xs font-bold text-indigo-900 hover:bg-indigo-100"
                      >
                        {hidePulseNames ? tx('live_share.show_names', '👁 Show names') : tx('live_share.hide_names', '🙈 Hide names')}
                      </button>
                      <button
                        type="button"
                        data-live-share-pulse-close
                        onClick={() => hubRef.current && hubRef.current.clearPulsePrompt && hubRef.current.clearPulsePrompt()}
                        className="allo-live-share-soft-btn min-h-11 rounded-lg border border-indigo-300 bg-white px-2.5 py-1 text-xs font-bold text-indigo-900 hover:bg-indigo-100"
                      >
                        {tx('live_share.close_checkin', 'Close check-in')}
                      </button>
                    </div>
                  )}
                </div>
                {hubState.activePulse ? (
                  <div data-live-share-pulse-results className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-900">
                      <span>{hubState.activePulse.questionKey ? tx(hubState.activePulse.questionKey, hubState.activePulse.question) : hubState.activePulse.question}</span>
                      <span data-live-share-pulse-participation className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-black text-indigo-900">
                        {verifiedCount > 0
                          ? `${hubState.activePulse.totalReplies} / ${verifiedCount} ${tx('live_share.replied_short', 'replied')}`
                          : `${hubState.activePulse.totalReplies} ${hubState.activePulse.totalReplies === 1 ? 'reply' : 'replies'}`}
                      </span>
                    </div>
                    {hubState.activePulse.responseType === 'text' ? (
                      <div data-live-share-pulse-text-results className="space-y-1.5">
                        {(!hubState.activePulse.replies || hubState.activePulse.replies.length === 0) ? (
                          <p className="rounded-lg border border-dashed border-indigo-200 p-2 text-center text-xs text-slate-600">
                            {tx('live_share.waiting_short_answers', 'Waiting for students to type their response…')}
                          </p>
                        ) : (
                          <ul className="max-h-40 space-y-1.5 overflow-y-auto">
                            {hubState.activePulse.replies.slice().reverse().map((rep, rIdx, arr) => (
                              <li key={rep.peerId || rep.codename || rIdx} className={`allo-live-share-card rounded-lg border px-2.5 py-1.5 text-xs ${rep.quarantined ? 'border-rose-300 bg-rose-50' : 'border-indigo-200 bg-white'}`}>
                                <strong className="text-indigo-950">
                                  {hidePulseNames ? `${tx('live_share.anon_student', 'Student')} #${arr.length - rIdx}` : rep.codename}:
                                </strong>{' '}
                                <span className={rep.quarantined ? 'font-bold text-rose-900' : 'text-slate-800'}>
                                  {rep.quarantined ? tx('live_share.review_private', '⚠️ Held for private teacher safety review (hidden from shared screen)') : rep.choice}
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ) : (
                      <>
                        <div className="space-y-1.5">
                          {hubState.activePulse.options.map((opt, optIdx) => {
                            const optKey = Array.isArray(hubState.activePulse.optionKeys) ? hubState.activePulse.optionKeys[optIdx] : '';
                            const displayOpt = optKey ? tx(optKey, opt) : opt;
                            const count = Array.isArray(hubState.activePulse.countsByIndex) && optIdx < hubState.activePulse.countsByIndex.length
                              ? (hubState.activePulse.countsByIndex[optIdx] || 0)
                              : (hubState.activePulse.counts[opt] || 0);
                            const pct = hubState.activePulse.totalReplies > 0
                              ? Math.round((count / hubState.activePulse.totalReplies) * 100)
                              : 0;
                            return (
                              <div key={optIdx} data-live-share-pulse-bar={optIdx} className="space-y-0.5 text-xs">
                                <div className="flex items-center justify-between font-semibold text-slate-800">
                                  <span>{displayOpt}</span>
                                  <span>{count} ({pct}%)</span>
                                </div>
                                <div className="h-2 w-full overflow-hidden rounded-full bg-indigo-100">
                                  <div className="h-full rounded-full bg-indigo-600 transition-all" style={{ width: `${pct}%` }} />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        {Array.isArray(hubState.activePulse.replies) && hubState.activePulse.replies.length > 0 && (
                          <details data-live-share-pulse-details className="pt-1 text-xs">
                            <summary className="cursor-pointer font-bold text-indigo-900">
                              {tx('live_share.pulse_who_answered', 'See individual replies')} ({hubState.activePulse.replies.length})
                            </summary>
                            <ul className="mt-1.5 max-h-36 space-y-1 overflow-y-auto">
                              {hubState.activePulse.replies.map((rep, rIdx) => {
                                const repOptIdx = Number.isInteger(rep.optionIndex) ? rep.optionIndex : -1;
                                const repOptKey = repOptIdx >= 0 && Array.isArray(hubState.activePulse.optionKeys)
                                  ? hubState.activePulse.optionKeys[repOptIdx]
                                  : '';
                                const repFallback = repOptIdx >= 0 && hubState.activePulse.options[repOptIdx]
                                  ? hubState.activePulse.options[repOptIdx]
                                  : rep.choice;
                                const displayReply = repOptKey ? tx(repOptKey, repFallback) : rep.choice;
                                return (
                                  <li key={rep.peerId || rep.codename || rIdx} className="flex items-center justify-between gap-2 rounded-lg border border-indigo-200/70 bg-white/80 px-2.5 py-1 text-xs font-semibold text-slate-800 allo-live-share-card">
                                    <span>{hidePulseNames ? `${tx('live_share.anon_student', 'Student')} #${rIdx + 1}` : rep.codename}</span>
                                    <span className="font-bold text-indigo-900">{displayReply}</span>
                                  </li>
                                );
                              })}
                            </ul>
                          </details>
                        )}
                      </>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <input dir="auto"
                      type="text"
                      data-live-share-pulse-input
                      aria-label={tx('live_share.pulse_question_label', 'Check-in question')}
                      maxLength={140}
                      value={pulseQuestionInput}
                      onChange={(e) => setPulseQuestionInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229) return;
                        if (e.key === 'Enter' && !e.shiftKey && verifiedCount > 0) {
                          e.preventDefault();
                          handleLaunchPulse('status');
                        }
                      }}
                      placeholder={tx('live_share.pulse_placeholder', 'Optional 1-line check-in question (or click a preset below)')}
                      className="allo-live-share-input w-full min-h-11 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-900"
                    />
                    <div data-live-share-pulse-presets className="flex flex-wrap items-center gap-1">
                      {Array.from(new Set([...recentPulses, ...LIVE_SHARE_PULSE_STARTERS])).slice(0, 5).map((qPrompt, pIdx) => {
                        const isRecent = recentPulses.includes(qPrompt);
                        return (
                          <button
                            key={qPrompt}
                            type="button"
                            data-live-share-pulse-starter={pIdx}
                            onClick={() => setPulseQuestionInput(qPrompt)}
                            className="allo-live-share-soft-btn min-h-11 rounded-full border border-indigo-200 bg-white px-2.5 py-0.5 text-xs font-semibold text-indigo-900 hover:bg-indigo-100"
                          >
                            {isRecent ? '🕒 ' : ''}{qPrompt}
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        data-live-share-pulse-pacing
                        disabled={verifiedCount === 0}
                        onClick={() => handleLaunchPulse('pacing')}
                        className="allo-live-share-soft-btn min-h-11 rounded-lg border border-amber-400 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-950 hover:bg-amber-100 disabled:opacity-50"
                      >
                        {tx('live_share.poll_pacing_preset', '⏱ Need more time?')}
                      </button>
                      <button
                        type="button"
                        data-live-share-pulse-status
                        disabled={verifiedCount === 0}
                        onClick={() => handleLaunchPulse('status')}
                        className="allo-live-share-soft-btn min-h-11 rounded-lg border border-indigo-300 bg-white px-2.5 py-1 text-xs font-bold text-indigo-900 hover:bg-indigo-100 disabled:opacity-50"
                      >
                        {tx('live_share.poll_quick_feedback', '✅ Got it / ⏳ Need a moment / ❓')}
                      </button>
                      <button
                        type="button"
                        data-live-share-pulse-abcd
                        disabled={verifiedCount === 0}
                        onClick={() => handleLaunchPulse('abcd')}
                        className="allo-live-share-soft-btn min-h-11 rounded-lg border border-indigo-300 bg-white px-2.5 py-1 text-xs font-bold text-indigo-900 hover:bg-indigo-100 disabled:opacity-50"
                      >
                        {tx('live_share.poll_quick_choice', 'Quick A / B / C / D')}
                      </button>
                      <button
                        type="button"
                        data-live-share-pulse-tf
                        disabled={verifiedCount === 0}
                        onClick={() => handleLaunchPulse('tf')}
                        className="allo-live-share-soft-btn min-h-11 rounded-lg border border-indigo-300 bg-white px-2.5 py-1 text-xs font-bold text-indigo-900 hover:bg-indigo-100 disabled:opacity-50"
                      >
                        {tx('live_share.poll_quick_boolean', '👍 True / Agree · 👎 False')}
                      </button>
                      <button
                        type="button"
                        data-live-share-pulse-text
                        disabled={verifiedCount === 0}
                        onClick={() => handleLaunchPulse('text')}
                        className="allo-live-share-soft-btn min-h-11 rounded-lg border border-indigo-300 bg-white px-2.5 py-1 text-xs font-bold text-indigo-900 hover:bg-indigo-100 disabled:opacity-50"
                      >
                        💬 {tx('live_share.short_answer_preset', 'Short answer')}
                      </button>
                    </div>
                    <p className="text-xs font-medium text-slate-600">
                      {tx('live_share.poll_multilingual_hint', "Built-in check-ins display in each student's app language.")}
                    </p>
                  </div>
                )}
              </div>

              {/* Groups, Group-Targeted Sending & Real-Time Collaborative Group Workspaces */}
              <div data-live-share-groups-box data-help-key="live_share_groups" className="allo-live-share-card space-y-2.5 rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-black uppercase tracking-wider text-indigo-900">
                    👥 {tx('live_share.groups_heading', 'Groups & Targeted Delivery')} ({p2pGroups.length})
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {verifiedCount >= 2 && (
                      <div className="flex items-center gap-1">
                        <span className="text-xs font-bold text-slate-600">{tx('live_share.auto_split_label', 'Auto-split:')}</span>
                        {[2, 3, 4].map((cnt) => (
                          <button
                            key={cnt}
                            type="button"
                            data-live-share-auto-split={cnt}
                            onClick={() => handleAutoBalanceGroups(cnt)}
                            className="allo-live-share-soft-btn min-h-11 min-w-11 rounded-lg border border-indigo-300 bg-white px-2 py-0.5 text-xs font-bold text-indigo-900 hover:bg-indigo-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                          >
                            {cnt}
                          </button>
                        ))}
                      </div>
                    )}
                    {typeof onOpenGroupModal === 'function' && (
                      <button
                        type="button"
                        data-live-share-open-group-modal
                        onClick={() => { setMinimized(true); onOpenGroupModal(); }}
                        className="allo-live-share-soft-btn min-h-11 rounded-lg border border-indigo-300 bg-white px-2.5 py-0.5 text-xs font-bold text-indigo-900 hover:bg-indigo-100"
                      >
                        {tx('live_share.open_session_groups', 'Session groups')}
                      </button>
                    )}
                    {typeof onOpenLiveDock === 'function' && (
                      <button
                        type="button"
                        data-live-share-open-live-dock
                        onClick={() => { setMinimized(true); onOpenLiveDock(); }}
                        className="allo-live-share-soft-btn min-h-11 rounded-lg border border-slate-300 bg-white px-2.5 py-0.5 text-xs font-bold text-slate-800 hover:bg-slate-100"
                      >
                        {tx('live_share.open_live_dock', 'Live Dashboard')}
                      </button>
                    )}
                  </div>
                </div>

                {/* 1-Click Auto-Balance Students into 2–6 or Existing Groups */}
                <div data-live-share-auto-balance-bar className="flex flex-wrap items-center gap-1.5 rounded-lg border border-indigo-200/80 bg-white/80 px-2.5 py-2 allo-live-share-card">
                  <select
                    data-live-share-auto-balance-select
                    value={autoBalanceCount}
                    onChange={(e) => setAutoBalanceCount(Math.max(2, Math.min(6, Number(e.target.value) || 2)))}
                    aria-label={tr('live_share.auto_balance_count_aria', 'Number of groups for auto-balance')}
                    className="allo-live-share-input min-h-11 rounded-lg border border-indigo-300 bg-white px-2.5 py-1 text-xs font-bold text-indigo-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                  >
                    {[2, 3, 4, 5, 6].map((cnt) => (
                      <option key={cnt} value={cnt}>
                        {tr('live_share.auto_balance_option', '{count} groups', { count: cnt })}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    data-live-share-auto-balance-btn
                    onClick={() => handleAutoBalanceGroups(autoBalanceCount)}
                    className="min-h-11 rounded-lg bg-indigo-700 px-3 py-1 text-xs font-bold text-white hover:bg-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                  >
                    ⚖️ {tr('live_share.auto_balance_btn', 'Auto-balance')}
                  </button>
                  {p2pGroups.length >= 2 && (
                    <button
                      type="button"
                      data-live-share-auto-balance-existing
                      onClick={() => handleAutoBalanceGroups('existing')}
                      aria-label={tr('live_share.auto_balance_existing_aria', 'Evenly distribute connected students across {count} existing groups', { count: p2pGroups.length })}
                      className="allo-live-share-soft-btn min-h-11 rounded-lg border border-indigo-300 bg-white px-2.5 py-1 text-xs font-bold text-indigo-950 hover:bg-indigo-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                    >
                      {tr('live_share.auto_balance_existing_btn', 'Balance existing ({count})', { count: p2pGroups.length })}
                    </button>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <input dir="auto"
                      type="text"
                      data-live-share-group-name-input
                      maxLength={36}
                      value={newGroupNameInput}
                      onChange={(e) => setNewGroupNameInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229) return;
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleCreateP2pGroup();
                        }
                      }}
                      placeholder={tx('live_share.new_group_placeholder', 'New group name (e.g., Reading Group A)…')}
                      aria-label={tx('live_share.new_group_aria', 'New group name')}
                      className="allo-live-share-input min-h-11 flex-1 min-w-[160px] rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-900"
                    />
                    <button
                      type="button"
                      data-live-share-create-group
                      onClick={handleCreateP2pGroup}
                      className="min-h-11 rounded-lg bg-indigo-700 px-3 py-1 text-xs font-bold text-white hover:bg-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                    >
                      + {tx('live_share.add_group_btn', 'Add group')}
                    </button>
                    {selectedVerifiedPeerIds.length > 0 && (
                      <label
                        title={tx('live_share.new_group_from_selected_aria', 'Assign the {count} selected students to this new group', { count: selectedVerifiedPeerIds.length })}
                        className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg border border-indigo-300 bg-white px-2.5 py-1 text-xs font-bold text-indigo-950"
                      >
                        <input
                          type="checkbox"
                          data-live-share-new-group-from-selected
                          checked={includeSelectedInNewGroup}
                          onChange={(e) => setIncludeSelectedInNewGroup(e.target.checked)}
                        />
                        <span>{tx('live_share.new_group_from_selected', 'Include {count} selected', { count: selectedVerifiedPeerIds.length })}</span>
                      </label>
                    )}
                  </div>
                  <div
                    data-live-share-new-group-colors
                    role="group"
                    aria-label={tr('live_share.group_color_picker_aria', 'Choose group color')}
                    className="flex flex-wrap items-center gap-1.5"
                  >
                    {LIVE_SHARE_GROUP_COLOR_META.map((item) => {
                      const isSelected = newGroupColor === item.hex;
                      const colorLabel = tr(item.key, item.fallback);
                      const ariaText = tr('live_share.group_color_select_aria', 'Select {color} group color', { color: colorLabel });
                      return (
                        <button
                          key={item.hex}
                          type="button"
                          data-live-share-new-group-color={item.hex}
                          aria-pressed={isSelected}
                          aria-label={ariaText}
                          title={colorLabel}
                          onClick={() => setNewGroupColor(item.hex)}
                          className="allo-live-share-color-swatch inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-xs font-black text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
                          style={{ backgroundColor: item.hex }}
                        >
                          <span aria-hidden="true">{isSelected ? '✓' : ''}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {p2pGroups.length > 0 && (
                  <div className="space-y-1.5">
                    <div data-live-share-group-pills role="group" aria-label={tx('live_share.group_filter_aria', 'Filter students and target by group')} className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        data-live-share-group-filter="all"
                        aria-pressed={effectiveGroupFilter === 'all'}
                        onClick={() => setActiveGroupFilter('all')}
                        className={`min-h-11 rounded-full border px-2.5 py-0.5 text-xs font-bold ${effectiveGroupFilter === 'all' ? 'border-indigo-700 bg-indigo-700 text-white' : 'allo-live-share-soft-btn border-slate-300 bg-white text-slate-800 hover:bg-slate-100'}`}
                      >
                        {tx('live_share.filter_all_students', 'All')} ({hubState.peers.length})
                      </button>
                      {p2pGroups.map((grp) => {
                        const active = effectiveGroupFilter === grp.id;
                        const isEditingColor = editingColorGroupId === grp.id;
                        return (
                          <div key={grp.id} className="inline-flex items-center gap-0.5">
                            <button
                              type="button"
                              data-live-share-edit-group-color={grp.id}
                              aria-expanded={isEditingColor}
                              onClick={() => setEditingColorGroupId(isEditingColor ? '' : grp.id)}
                              title={tr('live_share.edit_group_color_aria', 'Change color for {group}', { group: grp.name })}
                              aria-label={tr('live_share.edit_group_color_aria', 'Change color for {group}', { group: grp.name })}
                              className="allo-live-share-soft-btn inline-flex min-h-11 min-w-11 items-center justify-center rounded-s-full border border-indigo-300 bg-white px-2 hover:bg-indigo-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                            >
                              <span
                                data-live-share-group-color-dot={grp.color}
                                aria-hidden="true"
                                className="allo-live-share-color-dot inline-block h-3.5 w-3.5 rounded-full"
                                style={{ backgroundColor: grp.color }}
                              />
                            </button>
                            <button
                              type="button"
                              data-live-share-group-filter={grp.id}
                              aria-pressed={active}
                              onClick={() => setActiveGroupFilter(active ? 'all' : grp.id)}
                              className={`min-h-11 border-y border-e px-2.5 py-0.5 text-xs font-bold ${active ? 'border-indigo-700 bg-indigo-700 text-white' : 'allo-live-share-soft-btn border-indigo-300 bg-white text-indigo-950 hover:bg-indigo-100'}`}
                            >
                              <bdi>{grp.name}</bdi> ({grp.memberCount}){grp.resourceTitle ? ` · 📄 ${grp.resourceTitle.slice(0, 18)}` : ''}
                            </button>
                            <button
                              type="button"
                              data-live-share-group-send-quick={grp.id}
                              disabled={!targetResource}
                              onClick={() => handlePushToGroup(grp.id)}
                              title={tx('live_share.send_group_quick_title', 'Send selected lesson to this group')}
                              aria-label={tx('live_share.send_named_group', 'Send to {group}', { group: grp.name })}
                              className="allo-live-share-soft-btn min-h-11 border-y border-e border-emerald-400 bg-emerald-50 px-2 py-0.5 text-xs font-black text-emerald-950 hover:bg-emerald-100 disabled:opacity-45"
                            >
                              →
                            </button>
                            <button
                              type="button"
                              data-live-share-delete-group={grp.id}
                              onClick={() => {
                                if (activeGroupFilter === grp.id) setActiveGroupFilter('all');
                                if (editingColorGroupId === grp.id) setEditingColorGroupId('');
                                if (stagedEmptyGroupId === grp.id) setStagedEmptyGroupId('');
                                if (preferredGroupTargetId === grp.id) setPreferredGroupTargetId('');
                                if (bulkAssignGroupId === grp.id) setBulkAssignGroupId('');
                                hubRef.current && hubRef.current.deleteGroup && hubRef.current.deleteGroup(grp.id);
                              }}
                              title={tx('live_share.delete_group_title', 'Remove group')}
                              aria-label={tx('live_share.remove_named_group', 'Remove group {group}', { group: grp.name })}
                              className="allo-live-share-soft-btn min-h-11 rounded-e-full border-y border-e border-slate-300 bg-white px-2 py-0.5 text-xs font-bold text-slate-600 hover:bg-rose-50 hover:text-rose-800"
                            >
                              ×
                            </button>
                          </div>
                        );
                      })}
                      {unassignedPeerCount > 0 && (
                        <button
                          type="button"
                          data-live-share-group-filter="unassigned"
                          aria-pressed={effectiveGroupFilter === 'unassigned'}
                          onClick={() => setActiveGroupFilter(effectiveGroupFilter === 'unassigned' ? 'all' : 'unassigned')}
                          className={`min-h-11 rounded-full border px-2.5 py-0.5 text-xs font-bold ${effectiveGroupFilter === 'unassigned' ? 'border-amber-700 bg-amber-700 text-white' : 'allo-live-share-soft-btn border-amber-300 bg-amber-50 text-amber-950 hover:bg-amber-100'}`}
                        >
                          {tx('live_share.unassigned_label', 'Unassigned')} ({unassignedPeerCount})
                        </button>
                      )}
                    </div>
                    {editingColorGroupId && (() => {
                      const editGrp = p2pGroups.find(g => g.id === editingColorGroupId);
                      if (!editGrp) return null;
                      return (
                        <div
                          data-live-share-group-color-editor={editGrp.id}
                          role="group"
                          aria-label={tr('live_share.edit_group_color_aria', 'Change color for {group}', { group: editGrp.name })}
                          className="allo-live-share-card flex flex-wrap items-center gap-1.5 rounded-lg border border-indigo-300 bg-white px-2.5 py-2"
                        >
                          <span className="font-bold text-indigo-950">
                            <bdi>{editGrp.name}</bdi>:
                          </span>
                          {LIVE_SHARE_GROUP_COLOR_META.map((item) => {
                            const isCurrent = String(editGrp.color || '').toLowerCase() === item.hex;
                            const colorLabel = tr(item.key, item.fallback);
                            const ariaText = tr('live_share.group_color_select_aria', 'Select {color} group color', { color: colorLabel });
                            return (
                              <button
                                key={item.hex}
                                type="button"
                                data-live-share-set-group-color={item.hex}
                                aria-pressed={isCurrent}
                                aria-label={ariaText}
                                title={colorLabel}
                                onClick={() => handleChangeGroupColor(editGrp.id, item.hex)}
                                className="allo-live-share-color-swatch inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-xs font-black text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
                                style={{ backgroundColor: item.hex }}
                              >
                                <span aria-hidden="true">{isCurrent ? '✓' : ''}</span>
                              </button>
                            );
                          })}
                        </div>
                      );
                    })()}
                  </div>
                )}

                {/* FERPA-Safe Local-Only Named Period Group Presets */}
                <div data-live-share-presets-box className="space-y-2 border-t border-indigo-200/80 pt-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <strong className="text-xs font-black text-indigo-950">
                      💾 {tr('live_share.presets_heading', 'Period Group Presets')} ({groupPresets.length})
                    </strong>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {tr('live_share.presets_privacy_note', 'Saved locally in this browser only — stores preset names, group labels/colors, and optional non-PII codenames (never student names or IDs).')}
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <input dir="auto"
                      type="text"
                      data-live-share-preset-name-input
                      maxLength={60}
                      value={presetNameInput}
                      onChange={(e) => setPresetNameInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229) return;
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSaveGroupPreset();
                        }
                      }}
                      placeholder={tr('live_share.preset_name_placeholder', 'Preset name (e.g., Period 2 — Reading Tables)…')}
                      aria-label={tr('live_share.preset_name_aria', 'Period group preset name')}
                      className="allo-live-share-input min-h-11 flex-1 min-w-[170px] rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-900"
                    />
                    <button
                      type="button"
                      data-live-share-preset-save
                      disabled={p2pGroups.length === 0 || !presetNameInput.trim()}
                      onClick={handleSaveGroupPreset}
                      className="min-h-11 rounded-lg bg-indigo-700 px-3 py-1 text-xs font-bold text-white hover:bg-indigo-800 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                    >
                      {tr('live_share.preset_save_btn', 'Save preset')}
                    </button>
                  </div>
                  <label className={`inline-flex min-h-11 cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-700 ${hubState.allowFirstNames ? 'opacity-60' : ''}`}>
                    <input
                      type="checkbox"
                      data-live-share-preset-include-codenames
                      disabled={Boolean(hubState.allowFirstNames)}
                      checked={Boolean(includePresetCodenames && !hubState.allowFirstNames)}
                      onChange={(e) => setIncludePresetCodenames(e.target.checked)}
                    />
                    <span>{tr('live_share.preset_include_codenames', 'Include non-PII codename seats')}</span>
                  </label>
                  {groupPresets.length > 0 && (
                    <ul data-live-share-preset-list className="space-y-1.5">
                      {groupPresets.map((preset) => (
                        <li
                          key={preset.id}
                          data-live-share-preset-item={preset.id}
                          className="allo-live-share-card flex flex-wrap items-center justify-between gap-2 rounded-lg border border-indigo-200 bg-white px-2.5 py-1.5"
                        >
                          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
                            <span className="font-bold text-slate-900"><bdi>{preset.name}</bdi></span>
                            <span className="inline-flex items-center gap-1" aria-hidden="true">
                              {preset.groups.slice(0, 6).map((gDef, gIdx) => (
                                <span
                                  key={gIdx}
                                  className="allo-live-share-color-dot inline-block h-2.5 w-2.5 rounded-full"
                                  style={{ backgroundColor: gDef.color }}
                                />
                              ))}
                            </span>
                            <span className="text-xs font-semibold text-slate-600">({preset.groups.length})</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              data-live-share-preset-load={preset.id}
                              onClick={() => handleLoadGroupPreset(preset)}
                              aria-label={tr('live_share.preset_load_aria', 'Load group preset {name}', { name: preset.name })}
                              className="allo-live-share-soft-btn min-h-11 rounded-lg border border-emerald-400 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-950 hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                            >
                              {tr('live_share.preset_load_btn', 'Load')}
                            </button>
                            <button
                              type="button"
                              data-live-share-preset-delete={preset.id}
                              onClick={() => handleDeleteGroupPreset(preset)}
                              aria-label={tr('live_share.preset_delete_aria', 'Delete group preset {name}', { name: preset.name })}
                              className="allo-live-share-soft-btn min-h-11 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-rose-50 hover:text-rose-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
                            >
                              {tr('common.delete', 'Delete')}
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Real-Time Collaborative Group Workspaces */}
                <div data-live-share-workspace-box data-help-key="live_share_group_workspace" className="space-y-2 border-t border-indigo-200/80 pt-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong className="text-xs font-black text-indigo-950">
                      🤝 {tx('live_share.group_workspaces_heading', 'Real-Time Group Workspaces')}
                    </strong>
                    {hubState.activeGroupWorkspace && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span data-live-share-workspace-submitted-count className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-black text-emerald-950">
                          {hubState.activeGroupWorkspace.submittedCount}/{hubState.activeGroupWorkspace.groups.length} {tx('live_share.submitted_short', 'submitted')}
                        </span>
                        <button
                          type="button"
                          data-live-share-workspace-lock-all
                          aria-pressed={Boolean(hubState.activeGroupWorkspace.locked)}
                          onClick={() => hubRef.current && hubRef.current.setGroupWorkspaceLocked && hubRef.current.setGroupWorkspaceLocked(!hubState.activeGroupWorkspace.locked)}
                          className={`min-h-11 rounded-lg border px-2.5 py-0.5 text-xs font-bold ${hubState.activeGroupWorkspace.locked ? 'border-amber-500 bg-amber-400 text-amber-950' : 'allo-live-share-soft-btn border-indigo-300 bg-white text-indigo-900 hover:bg-indigo-100'}`}
                        >
                          {hubState.activeGroupWorkspace.locked ? tx('live_share.unlock_all_workspaces', '🔓 Unlock all') : tx('live_share.pause_all_workspaces', '🔒 Pause all')}
                        </button>
                        <button
                          type="button"
                          data-live-share-workspace-close
                          onClick={() => hubRef.current && hubRef.current.closeGroupWorkspace && hubRef.current.closeGroupWorkspace()}
                          className="allo-live-share-soft-btn min-h-11 rounded-lg border border-rose-300 bg-white px-2.5 py-0.5 text-xs font-bold text-rose-900 hover:bg-rose-50"
                        >
                          {tx('live_share.close_workspaces_btn', 'Close workspaces')}
                        </button>
                      </div>
                    )}
                  </div>

                  {!hubState.activeGroupWorkspace ? (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <input dir="auto"
                        type="text"
                        data-live-share-workspace-prompt-input
                        maxLength={180}
                        value={workspacePromptInput}
                        onChange={(e) => setWorkspacePromptInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229) return;
                          if (e.key === 'Enter' && !e.shiftKey && p2pGroups.length > 0) {
                            e.preventDefault();
                            handleOpenGroupWorkspace();
                          }
                        }}
                        placeholder={tx('live_share.workspace_prompt_placeholder', 'Group prompt (e.g., Gather 2 pieces of evidence and draft one shared answer)…')}
                        aria-label={tx('live_share.workspace_prompt_aria', 'Collaborative group workspace prompt')}
                        className="allo-live-share-input min-h-11 flex-1 min-w-[200px] rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-900"
                      />
                      {targetResource && targetResource.id && (
                        <span data-live-share-workspace-attach className="inline-flex max-w-[14rem] items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-xs font-bold text-indigo-950">
                          <span aria-hidden="true">📄</span>
                          <span className="truncate">{targetResource.title || targetResource.type}</span>
                        </span>
                      )}
                      <button
                        type="button"
                        data-live-share-workspace-open
                        disabled={p2pGroups.length === 0}
                        onClick={handleOpenGroupWorkspace}
                        className="min-h-11 rounded-lg bg-emerald-700 px-3 py-1 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-50"
                      >
                        {tx('live_share.open_workspaces_btn', 'Open Group Workspaces')}
                      </button>
                    </div>
                  ) : (
                    <div data-live-share-workspace-monitor className="space-y-2">
                      <p className="text-xs font-semibold text-slate-700">
                        {tx('live_share.workspace_active_prompt', 'Prompt:')} {hubState.activeGroupWorkspace.prompt}
                      </p>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {hubState.activeGroupWorkspace.groups.map((gb) => {
                          const boardColor = gb.color || gb.groupColor || '';
                          return (
                          <div key={gb.groupId} data-live-share-workspace-board={gb.groupId} className="allo-live-share-card space-y-1.5 rounded-xl border border-indigo-200 bg-white p-2.5">
                            <div className="flex flex-wrap items-center justify-between gap-1.5">
                              <div className="inline-flex flex-wrap items-center gap-1.5 font-black text-slate-900">
                                {boardColor && (
                                  <span
                                    data-live-share-workspace-board-color={boardColor}
                                    aria-hidden="true"
                                    className="allo-live-share-color-dot inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                                    style={{ backgroundColor: boardColor }}
                                  />
                                )}
                                <span><bdi>{gb.groupName}</bdi> <span className="font-semibold text-slate-500">({gb.memberCount})</span></span>
                                {gb.resourceTitle && (
                                  <span data-live-share-workspace-board-resource={gb.groupId} className="ms-1.5 font-semibold text-indigo-900"><span aria-hidden="true">📄</span> {gb.resourceTitle}</span>
                                )}
                              </div>
                              <div className="flex items-center gap-1">
                                {gb.submittedAt > 0 && (
                                  <span data-live-share-workspace-board-submitted={gb.groupId} className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-black text-emerald-950">
                                    ✓ {tx('live_share.submitted_badge', 'Submitted')}
                                  </span>
                                )}
                                <button
                                  type="button"
                                  data-live-share-workspace-lock-group={gb.groupId}
                                  aria-pressed={Boolean(gb.groupLocked)}
                                  onClick={() => hubRef.current && hubRef.current.setGroupWorkspaceLocked && hubRef.current.setGroupWorkspaceLocked(!gb.groupLocked, gb.groupId)}
                                  className="allo-live-share-soft-btn min-h-11 rounded-md border border-slate-300 bg-slate-50 px-2 py-0.5 text-xs font-bold text-slate-800 hover:bg-slate-100"
                                >
                                  {gb.groupLocked ? '🔓' : '🔒'}
                                </button>
                              </div>
                            </div>
                            {gb.cards.length === 0 ? (
                              <p className="text-xs italic text-slate-500">{tx('live_share.workspace_no_cards', 'Waiting for group ideas…')}</p>
                            ) : (
                              <ul className="max-h-32 space-y-1 overflow-y-auto">
                                {gb.cards.map((card) => (
                                  <li key={card.id} data-live-share-workspace-card={card.id} className={`flex items-start justify-between gap-1.5 rounded-lg border px-2 py-1 text-xs ${card.quarantined ? 'border-rose-300 bg-rose-50 text-rose-900' : 'border-slate-200 bg-slate-50 text-slate-800'}`}>
                                    <div className="min-w-0 flex-1">
                                      <span className="font-black text-indigo-900">[{_lsColumnLabel(card.column, tx)}]</span>{' '}
                                      <strong>{card.author}:</strong>{' '}
                                      <span>{card.quarantined ? tx('live_share.workspace_quarantined', '⚠️ Held for private teacher safety review (hidden from teammates)') : card.text}</span>
                                      {card.votes && card.votes.length > 0 && <span className="ms-1 font-bold text-emerald-800">👍{card.votes.length}</span>}
                                    </div>
                                    <button
                                      type="button"
                                      data-live-share-workspace-remove-card={card.id}
                                      onClick={() => hubRef.current && hubRef.current.removeWorkspaceCard && hubRef.current.removeWorkspaceCard(gb.groupId, card.id)}
                                      aria-label={tx('live_share.remove_named_card', 'Remove card from {group}', { group: gb.groupName })}
                                      className="shrink-0 rounded px-1.5 py-0.5 text-xs font-bold text-slate-500 hover:bg-rose-100 hover:text-rose-800"
                                    >
                                      ✕
                                    </button>
                                  </li>
                                ))}
                              </ul>
                            )}
                            {gb.draft && (
                              <div data-live-share-workspace-draft-preview={gb.groupId} className="rounded-lg border border-emerald-200 bg-emerald-50/70 px-2 py-1.5 text-xs text-emerald-950">
                                <strong>{tx('live_share.group_draft_label', 'Shared draft:')}</strong> {gb.draft}
                              </div>
                            )}
                          </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Connection & Roster Panel */}
              <div data-live-share-roster data-help-key="live_share_roster" className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-700">
                    {tx('live_share.connected_students', 'Connected Students')} ({hubState.peers.length})
                  </h3>
                  <div className="flex flex-wrap items-center gap-2">
                    {selectedVerifiedPeerIds.length > 0 && (
                      <button
                        type="button"
                        data-live-share-clear-selection
                        onClick={handleClearRecipientSelection}
                        className="allo-live-share-soft-btn min-h-11 rounded-lg border border-indigo-300 bg-indigo-50 px-2 py-0.5 text-xs font-bold text-indigo-900 hover:bg-indigo-100"
                      >
                        {tx('live_share.clear_selected', 'Clear selected')} ({selectedVerifiedPeerIds.length})
                      </button>
                    )}
                    {needsMoreTimeCount > 0 && (
                      <button
                        type="button"
                        data-live-share-clear-all-pace
                        onClick={() => hubRef.current && hubRef.current.clearAllNeedsMoreTime && hubRef.current.clearAllNeedsMoreTime()}
                        className="allo-live-share-soft-btn min-h-11 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-950 hover:bg-amber-100"
                      >
                        {tx('live_share.clear_all_pace', 'Clear all pace signals ({count})', { count: needsMoreTimeCount })}
                      </button>
                    )}
                    {raisedCount > 0 && (
                      <button
                        type="button"
                        data-live-share-lower-all-hands
                        onClick={() => hubRef.current && hubRef.current.lowerAllHands && hubRef.current.lowerAllHands()}
                        className="allo-live-share-soft-btn min-h-11 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-950 hover:bg-amber-100"
                      >
                        {tx('live_share.lower_all_hands', 'Lower all hands')} ({raisedCount})
                      </button>
                    )}
                    <span className="text-xs font-semibold text-slate-500">
                      {tx('live_share.direct', 'Direct')}: {hubState.peers.filter(p => p.transport === 'direct').length} · {tx('live_share.relayed', 'Relayed')}: {hubState.peers.filter(p => p.transport === 'relayed').length}
                    </span>
                  </div>
                </div>
                {bulkAssignPeerIds.length > 0 && (
                  <div data-live-share-bulk-assign-bar className="allo-live-share-card flex flex-wrap items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/60 px-3 py-2 text-xs">
                    <span className="font-black text-indigo-950">
                      {tx('live_share.bulk_assign_heading', 'Assign selected ({count}):', { count: bulkAssignPeerIds.length })}
                    </span>
                    {p2pGroups.length > 0 && p2pGroups.length <= 5 && (
                      <div role="group" aria-label={tx('live_share.bulk_assign_select_aria', 'Choose group for selected students')} className="flex flex-wrap items-center gap-1">
                        {p2pGroups.map((grp) => (
                          <button
                            key={grp.id}
                            type="button"
                            data-live-share-bulk-assign-pill={grp.id}
                            onClick={() => handleBulkAssignGroup(bulkAssignPeerIds, grp.id)}
                            className="allo-live-share-soft-btn min-h-11 rounded-full border border-indigo-300 bg-white px-2.5 py-0.5 text-xs font-bold text-indigo-950 hover:bg-indigo-100"
                          >
                            → <bdi>{grp.name}</bdi>
                          </button>
                        ))}
                      </div>
                    )}
                    {p2pGroups.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1">
                        <select
                          data-live-share-bulk-assign-select
                          value={effectiveBulkAssignGroupId}
                          onChange={(e) => setBulkAssignGroupId(e.target.value)}
                          aria-label={tx('live_share.bulk_assign_select_aria', 'Choose group for selected students')}
                          className="allo-live-share-input min-h-11 rounded-lg border border-indigo-300 bg-white px-2 py-0.5 text-xs font-bold text-indigo-950"
                        >
                          {p2pGroups.map((grp) => (
                            <option key={grp.id} value={grp.id}>{grp.name}</option>
                          ))}
                        </select>
                        <button
                          type="button"
                          data-live-share-bulk-assign-btn
                          disabled={!effectiveBulkAssignGroupId}
                          onClick={() => handleBulkAssignGroup(bulkAssignPeerIds, effectiveBulkAssignGroupId)}
                          className="min-h-11 rounded-lg bg-indigo-700 px-2.5 py-0.5 text-xs font-bold text-white hover:bg-indigo-800 disabled:opacity-50"
                        >
                          {tx('live_share.bulk_assign_apply', 'Assign')}
                        </button>
                      </div>
                    )}
                    {p2pGroups.length > 0 && (
                      <button
                        type="button"
                        data-live-share-bulk-clear-group
                        onClick={() => handleBulkAssignGroup(bulkAssignPeerIds, '')}
                        className="allo-live-share-soft-btn min-h-11 rounded-lg border border-slate-300 bg-white px-2.5 py-0.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                      >
                        {tx('live_share.bulk_assign_clear', 'Clear group')}
                      </button>
                    )}
                    {selectedVerifiedPeerIds.length > 0 && targetResource && (
                      <button
                        type="button"
                        data-live-share-push-selected
                        onClick={() => handlePushToSelected(selectedVerifiedPeerIds)}
                        className="min-h-11 rounded-lg bg-emerald-700 px-2.5 py-0.5 text-xs font-bold text-white hover:bg-emerald-800"
                      >
                        {tx('live_share.send_to_selected', 'Send to selected')} ({selectedVerifiedPeerIds.length})
                      </button>
                    )}
                  </div>
                )}
                {hubState.peers.length >= 6 && (
                  <div className="relative flex items-center gap-2">
                    <input dir="auto"
                      type="search"
                      data-live-share-roster-filter
                      value={rosterFilter}
                      onChange={(e) => setRosterFilter(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
                        if (e.key === 'Escape' && rosterFilter) {
                          e.preventDefault();
                          e.stopPropagation();
                          if (e.nativeEvent && typeof e.nativeEvent.stopPropagation === 'function') e.nativeEvent.stopPropagation();
                          setRosterFilter('');
                        }
                      }}
                      placeholder={tx('live_share.filter_students', 'Filter students by codename or name…')}
                      aria-label={tx('live_share.filter_students_label', 'Filter students')}
                      className="allo-live-share-input w-full min-h-11 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-900"
                    />
                    {rosterFilter && (
                      <button
                        type="button"
                        data-live-share-roster-filter-clear
                        onClick={(e) => { const prev = e.currentTarget.previousElementSibling; setRosterFilter(''); try { prev && typeof prev.focus === 'function' && prev.focus(); } catch (_) {} }}
                        aria-label={tx('common.clear', 'Clear filter')}
                        className="allo-live-share-soft-btn min-h-11 min-w-11 shrink-0 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                      >{tx('common.clear', 'Clear')}</button>
                    )}
                  </div>
                )}
                {hubState.peers.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-slate-300 p-3 text-center text-xs text-slate-500">
                    {tx('live_share.waiting_students', 'Waiting for students to scan the QR code or open the link…')}
                  </p>
                ) : (
                  <ul className="space-y-1.5">
                    {hubState.peers
                      .filter((peer) => {
                        if (effectiveGroupFilter === 'unassigned' && peer.groupId) return false;
                        if (effectiveGroupFilter !== 'all' && effectiveGroupFilter !== 'unassigned' && peer.groupId !== effectiveGroupFilter) return false;
                        const q = rosterFilter.trim().toLowerCase();
                        return !q || String(peer.codename || '').toLowerCase().includes(q);
                      })
                      .slice()
                      .sort((a, b) => (Number(Boolean(b.handRaised)) * 2 + Number(Boolean(b.needsMoreTime))) - (Number(Boolean(a.handRaised)) * 2 + Number(Boolean(a.needsMoreTime))))
                      .map((peer) => {
                      const badge = transportBadge(peer);
                      const isSelected = selectedPeerIds.includes(peer.peerId);
                      return (
                        <li key={peer.peerId} data-live-share-roster-peer={peer.peerId} className="allo-live-share-card flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs">
                          <div className="flex flex-wrap items-center gap-2 font-bold text-slate-900">
                            {verifiedCount >= 1 && peer.verified && (
                              <input
                                type="checkbox"
                                data-live-share-select-peer={peer.peerId}
                                aria-label={tx('live_share.select_student_aria', 'Select student for private group send') + ': ' + peer.codename}
                                checked={isSelected}
                                onChange={() => togglePeerSelected(peer.peerId)}
                              />
                            )}
                            {peer.handRaised && <span role="img" aria-label={tx('live_share.hand_raised_aria', 'Hand raised')}>✋</span>}
                            <span><bdi>{peer.codename}</bdi></span>
                            {peer.needsMoreTime && (
                              <span data-live-share-peer-needs-time={peer.peerId} className="inline-flex items-center gap-1 rounded-full border border-amber-400 bg-amber-100 px-2 py-0.5 text-xs font-black text-amber-950">
                                <span>{tx('live_share.needs_more_time_badge', '⏳ Needs more time')}</span>
                                <button
                                  type="button"
                                  data-live-share-clear-pace={peer.peerId}
                                  onClick={() => hubRef.current && hubRef.current.clearNeedsMoreTime && hubRef.current.clearNeedsMoreTime(peer.peerId)}
                                  aria-label={tx('live_share.clear_pace_aria', 'Clear need more time signal for {name}', { name: peer.codename })}
                                  className="ms-1 rounded px-1 py-0.5 text-xs font-black text-amber-950 hover:bg-amber-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
                                >
                                  {tx('common.clear', 'Clear')}
                                </button>
                              </span>
                            )}
                            {peer.lastResourceTitle && (
                              <span
                                data-live-share-peer-resource={peer.peerId}
                                title={peer.lastResourceTitle}
                                className="max-w-[130px] truncate rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700"
                              >
                                📄 {peer.lastResourceTitle}
                              </span>
                            )}
                            {peer.answerCount > 0 && (
                              <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-black text-indigo-900">
                                {peer.answerCount} {tx('live_share.ans_short', 'ans')}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {p2pGroups.length > 0 && peer.verified && (
                              <select
                                data-live-share-peer-group={peer.peerId}
                                value={peer.groupId || ''}
                                onChange={(e) => hubRef.current && hubRef.current.assignPeerToGroup && hubRef.current.assignPeerToGroup(peer.peerId, e.target.value)}
                                aria-label={tx('live_share.assign_named_student', 'Assign group for {name}', { name: peer.codename })}
                                className="allo-live-share-input min-h-11 rounded-lg border border-indigo-300 bg-white px-2 py-0.5 text-xs font-bold text-indigo-950"
                              >
                                <option value="">{tx('live_share.no_group_option', 'No group')}</option>
                                {p2pGroups.map((grp) => (
                                  <option key={grp.id} value={grp.id}>{grp.name}</option>
                                ))}
                              </select>
                            )}
                            {peer.verified && targetResource && (
                              <button
                                type="button"
                                data-live-share-send-peer={peer.peerId}
                                onClick={() => handlePushToPeer(peer)}
                                title={tx('live_share.send_peer_title', 'Send the selected lesson privately to this student only')}
                                className="allo-live-share-soft-btn min-h-11 rounded-lg border border-emerald-300 bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-950 hover:bg-emerald-100"
                              >
                                {tx('live_share.send_one_btn', 'Send')}
                              </button>
                            )}
                            {peer.handRaised && (
                              <button
                                type="button"
                                data-live-share-lower-hand={peer.peerId}
                                onClick={() => hubRef.current && hubRef.current.lowerHand && hubRef.current.lowerHand(peer.peerId)}
                                className="allo-live-share-soft-btn min-h-11 rounded-lg border border-amber-300 bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-950 hover:bg-amber-100"
                              >
                                {tx('live_share.lower_hand', 'Lower hand')}
                              </button>
                            )}
                            <span className={`rounded-full border px-2 py-0.5 text-xs font-black ${badge.cls}`}>
                              {badge.label}
                            </span>
                            <button
                              type="button"
                              onClick={() => hubRef.current && hubRef.current.removePeer(peer.peerId)}
                              className="allo-live-share-soft-btn min-h-11 rounded-lg border border-slate-200 px-2 py-0.5 text-xs font-bold text-slate-600 hover:bg-rose-50 hover:text-rose-800"
                            >
                              {tx('live_share.remove_peer', 'Remove')}
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {hubState.responses.length > 0 && (
                <details data-live-share-responses-feed className="allo-live-share-card rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs">
                  <summary className="cursor-pointer font-black text-slate-800">
                    {tx('live_share.recent_responses', 'Recent student responses')} ({hubState.responses.length})
                  </summary>
                  <ul className="mt-2 max-h-40 space-y-1 overflow-y-auto">
                    {hubState.responses.slice(-15).reverse().map((row, idx) => (
                      <li key={row.id || idx} className="allo-live-share-card flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs">
                        <div className="min-w-0 flex-1">
                          <strong className="text-slate-900">{row.codename || tx('live_share.learner_label', 'Learner')}</strong>
                          <span className="ms-1 text-slate-700">{_lsFormatAnswerPreview(row.payload)}</span>
                        </div>
                        {(row.receivedAt || row.at) && (
                          <span className="shrink-0 font-mono text-xs text-slate-500">
                            {new Date(row.receivedAt || row.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </details>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    data-live-share-export-csv
                    data-help-key="live_share_export_data"
                    disabled={hubState.responses.length === 0}
                    onClick={handleExportResponsesCsv}
                    className="allo-live-share-soft-btn min-h-11 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  >
                    {tx('live_share.export_csv', 'Export CSV')} ({hubState.responses.length})
                  </button>
                  <button
                    type="button"
                    data-live-share-export-responses
                    data-help-key="live_share_export_data"
                    disabled={hubState.responses.length === 0}
                    onClick={handleExportResponsesJson}
                    className="allo-live-share-soft-btn min-h-11 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  >
                    {tx('live_share.save_json', 'Save JSON')}
                  </button>
                  <button
                    type="button"
                    data-live-share-clear-data
                    data-help-key="live_share_export_data"
                    onClick={handleClearData}
                    className="min-h-11 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-950 hover:bg-amber-100"
                  >
                    {tx('live_share.clear_class_data', 'Clear class data')}
                  </button>
                </div>
                {!confirmEndClass ? (
                  <button
                    type="button"
                    data-live-share-end
                    data-help-key="live_share_end_class"
                    onClick={() => {
                      if (verifiedCount > 0 || hubState.responses.length > 0) setConfirmEndClass(true);
                      else handleEnd();
                    }}
                    className="min-h-11 rounded-xl bg-rose-700 px-4 py-1.5 text-xs font-bold text-white hover:bg-rose-800"
                  >
                    {tx('live_share.end_class', 'End class')}
                  </button>
                ) : (
                  <div data-live-share-end-confirm role="alert" className="flex flex-wrap items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-950">
                    <span>
                      {hubState.responses.length > 0
                        ? tx('live_share.end_confirm_with_responses', 'End class? Export CSV first to keep {count} response(s).', { count: hubState.responses.length })
                        : tx('live_share.end_confirm_students', 'End class and disconnect {count} student(s)?', { count: verifiedCount })}
                    </span>
                    <button
                      type="button"
                      data-live-share-end-yes
                      onClick={handleEnd}
                      className="min-h-11 rounded-lg bg-rose-700 px-3 py-1 text-white hover:bg-rose-800"
                    >
                      {tx('live_share.yes_end_class', 'Yes, end class')}
                    </button>
                    <button
                      type="button"
                      data-live-share-end-cancel
                      onClick={() => setConfirmEndClass(false)}
                      className="allo-live-share-soft-btn min-h-11 rounded-lg border border-rose-300 bg-white px-2.5 py-1 text-rose-900 hover:bg-rose-100"
                    >
                      {tx('common.cancel', 'Cancel')}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

const _lsFallbackLangCtx = typeof React !== 'undefined' && React.createContext ? React.createContext(null) : null;

// ── Student Live Share Join & Fallback UI ───────────────────────────────────
function LiveShareStudentJoin(props) {
  const {
    params,
    onResource = () => {},
    onFollowTeacherChange = null,
    onOpenLessonFileFallback = null,
    onExit = () => {},
    createClient = createLiveShareStudentClient,
    t: propT = null
  } = props || {};

  const langCtx = (typeof window !== 'undefined' && window.AlloLanguageContext) || _lsFallbackLangCtx;
  const ctxVal = langCtx && typeof React.useContext === 'function' ? React.useContext(langCtx) : null;
  const t = typeof propT === 'function'
    ? propT
    : (ctxVal && typeof ctxVal.t === 'function' ? ctxVal.t : (() => ''));

  const tx = _lsTranslate(t);
  const tr = tx;

  const rememberedJoin = React.useMemo(() => _lsLoadStudentJoinMemory(params?.code), [params?.code]);
  const codenameLists = React.useMemo(() => {
    let rawAdj = null;
    let rawAnim = null;
    try {
      rawAdj = typeof t === 'function' ? t('codenames.adjectives', { returnObjects: true }) : null;
      rawAnim = typeof t === 'function' ? t('codenames.animals', { returnObjects: true }) : null;
    } catch (_) {}
    const choices = (raw, fallback) => {
      const words = Array.isArray(raw) ? raw.filter(word => typeof word === 'string').map(word => word.trim()).filter(Boolean) : [];
      return words.length ? [...new Set(words)] : fallback;
    };
    const adjectives = choices(rawAdj, LIVE_SHARE_CODENAME_ADJECTIVES);
    const animals = choices(rawAnim, LIVE_SHARE_CODENAME_ANIMALS);
    let initialAdj = '';
    let initialAnim = '';
    let initialFirstName = '';
    const rem = String(rememberedJoin?.codename || '').trim();
    if (rem) {
      // Either half can contain spaces. New entries remember the separator
      // position. Older ones can usually be matched against the active pack.
      const saved = rememberedJoin.adjectiveLength;
      const matchWords = (adjList, animalList) => adjList.find(adj =>
        rem.startsWith(adj + ' ') && animalList.includes(rem.slice(adj.length + 1)));
      let match = matchWords(adjectives, animals);
      if (!match && saved == null) {
        const previous = t('codenames', { returnObjects: true })?.previous;
        if (previous) match = matchWords(choices(previous.adjectives, []), choices(previous.animals, []));
      }
      const split = Number.isInteger(saved) && saved > 0 && rem[saved] === ' '
        ? saved : (match?.length || rem.indexOf(' '));
      if (saved !== 0 && split > 0) {
        initialAdj = rem.slice(0, split);
        initialAnim = rem.slice(split + 1);
      } else if (params?.allowFirstNames) {
        initialFirstName = rem.slice(0, 24);
      }
    }
    return { adjectives, animals, initialAdj, initialAnim, initialFirstName };
  }, [t, rememberedJoin, params?.allowFirstNames]);

  // An unconfirmed pick follows the current language pack. A remembered
  // name stays verbatim for reconnects and is never mixed into random picks.
  const { adjectives, animals, initialAdj, initialAnim } = codenameLists;
  const [pick, setPick] = React.useState(() => {
    const rb = _lsRandomBytes(2);
    return { adj: initialAdj ? -1 : rb[0], animal: initialAnim ? -1 : rb[1] };
  });
  const selectedAdj = pick.adj === -1 && initialAdj ? initialAdj : adjectives[Math.max(0, pick.adj) % adjectives.length];
  const selectedAnimal = pick.animal === -1 && initialAnim ? initialAnim : animals[Math.max(0, pick.animal) % animals.length];
  const selectedCodename = [selectedAdj, selectedAnimal].join(' ');
  const randomizeCodename = () => {
    const rb = _lsRandomBytes(2);
    setPick({ adj: rb[0], animal: rb[1] });
  };
  const [firstNameInput, setFirstNameInput] = React.useState(() => codenameLists.initialFirstName || '');
  const [pinInput, setPinInput] = React.useState(() => rememberedJoin?.pin || '');
  const [studentShortcutsOpen, setStudentShortcutsOpen] = React.useState(false);
  const [studentAnnouncement, setStudentAnnouncement] = React.useState({ text: '', seq: 0 });
  const studentShortcutHandlersRef = React.useRef(null);
  const announceStudentPolite = React.useCallback((text) => {
    const clean = String(text || '').trim();
    if (!clean) return;
    setStudentAnnouncement(prev => ({ text: clean, seq: prev.seq + 1 }));
  }, []);
  const [pulseTextDraft, setPulseTextDraft] = React.useState('');
  const [workspaceOpen, setWorkspaceOpen] = React.useState(false);
  const [workspaceColumn, setWorkspaceColumn] = React.useState('Ideas');
  const [workspaceCardDraft, setWorkspaceCardDraft] = React.useState('');
  const [workspaceDraftText, setWorkspaceDraftText] = React.useState('');
  const lastWorkspaceIdRef = React.useRef('');
  const lastWorkspaceResourceRef = React.useRef('');
  const [clientState, setClientState] = React.useState(null);
  const [receivedItems, setReceivedItems] = React.useState([]);
  const [activeItemId, setActiveItemId] = React.useState('');
  const [unreadIds, setUnreadIds] = React.useState([]);
  const [recentReceivedTitle, setRecentReceivedTitle] = React.useState('');
  const studentTimerNow = useLiveShareTimerNow(clientState?.activeTimer);
  const [barCollapsed, setBarCollapsed] = React.useState(false);
  const clientRef = React.useRef(null);
  const receivedItemsRef = React.useRef([]);
  const receivedTimerRef = React.useRef(null);

  React.useEffect(() => {
    receivedItemsRef.current = receivedItems;
  }, [receivedItems]);

  React.useEffect(() => {
    const ws = clientState?.groupWorkspace;
    if (!ws) {
      lastWorkspaceIdRef.current = '';
      lastWorkspaceResourceRef.current = '';
      setWorkspaceOpen(false);
      return;
    }
    // The workspace is attached to a resource: open that resource underneath, once per attachment.
    // (A resource this device does not hold yet opens when the teacher's push arrives.)
    const attachKey = ws.resourceId ? ws.id + '|' + ws.resourceId : '';
    if (attachKey !== lastWorkspaceResourceRef.current) {
      lastWorkspaceResourceRef.current = attachKey;
      if (attachKey) handleFocusResource(String(ws.resourceId), String(ws.resourceTitle || ''));
    }
    if (lastWorkspaceIdRef.current !== ws.id) {
      lastWorkspaceIdRef.current = ws.id;
      setWorkspaceOpen(true);
      setWorkspaceColumn((ws.columns && ws.columns[0]) || 'Ideas');
      setWorkspaceDraftText(ws.draft || '');
    } else if (typeof ws.draft === 'string' && ws.draftAuthor && ws.draftAuthor !== clientState.codename) {
      setWorkspaceDraftText(ws.draft);
    }
  }, [clientState?.groupWorkspace?.id, clientState?.groupWorkspace?.resourceId, clientState?.groupWorkspace?.draft, clientState?.groupWorkspace?.draftAuthor, clientState?.codename]);

  React.useEffect(() => () => {
    if (receivedTimerRef.current) {
      clearTimeout(receivedTimerRef.current);
      receivedTimerRef.current = null;
    }
    if (clientRef.current) {
      clientRef.current.disconnect();
      clientRef.current = null;
    }
  }, []);

  const handleIncomingResource = (item, flags) => {
    if (item && item.id) {
      const title = item.title || item.type || tx('live_share.lesson_fallback', 'Lesson');
      setReceivedItems((prev) => {
        const idx = prev.findIndex(x => x.id === item.id);
        const rec = { id: item.id, title, type: item.type || '', item };
        const next = idx >= 0 ? prev.map((x, i) => (i === idx ? rec : x)) : [...prev, rec];
        receivedItemsRef.current = next;
        return next;
      });
      if (flags?.open !== false) {
        setActiveItemId(item.id);
        setUnreadIds((prev) => prev.filter(id => id !== item.id));
      } else {
        setUnreadIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]));
      }
      setRecentReceivedTitle(title);
      if (receivedTimerRef.current) clearTimeout(receivedTimerRef.current);
      receivedTimerRef.current = setTimeout(() => {
        setRecentReceivedTitle('');
        receivedTimerRef.current = null;
      }, 5000);
    }
    onResource(item, flags);
  };

  const handleFocusResource = (resourceId, fallbackTitle) => {
    const rec = (receivedItemsRef.current || []).find(x => x.id === resourceId);
    if (!rec) return;
    setActiveItemId(rec.id);
    setUnreadIds((prev) => prev.filter(id => id !== rec.id));
    setRecentReceivedTitle(fallbackTitle || rec.title);
    if (receivedTimerRef.current) clearTimeout(receivedTimerRef.current);
    receivedTimerRef.current = setTimeout(() => {
      setRecentReceivedTitle('');
      receivedTimerRef.current = null;
    }, 5000);
    onResource(rec.item, { open: true, quiet: false });
  };

  const canJoinNow = Boolean(
    clientState?.status !== 'connecting' && (!params?.pinRequired || pinInput.trim().length >= 4)
  );

  React.useEffect(() => {
    setPulseTextDraft('');
  }, [clientState?.activePulse?.id]);

  const joinRoom = () => {
    if (clientRef.current) clientRef.current.disconnect();
    const cleanedFirst = params?.allowFirstNames ? firstNameInput.trim().slice(0, 24) : '';
    const chosenName = cleanedFirst || selectedCodename;
    const cleanedPin = pinInput.trim();
    _lsSaveStudentJoinMemory(params?.code, { codename: chosenName, adjectiveLength: cleanedFirst ? 0 : selectedAdj.length, pin: cleanedPin });
    const client = createClient({
      code: params.code,
      secret: params.secret,
      teacherPublicKey: params.teacherPublicKey || '',
      codename: chosenName,
      pin: cleanedPin,
      matchmakerUrl: params.matchmakerUrl,
      onStateChange: (snap) => setClientState(snap),
      onResource: handleIncomingResource,
      onFocusResource: handleFocusResource
    });
    clientRef.current = client;
    setClientState(client.getSnapshot());
    client.connect();
  };

  const handleJoinInputKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && canJoinNow) {
      e.preventDefault();
      joinRoom();
    }
  };

  const showStickyStudentBar = Boolean(
    clientState && (
      clientState.status === 'connected' ||
      (clientState.hasConnectedOnce && (clientState.status === 'reconnecting' || clientState.status === 'teacher_offline'))
    )
  );

  React.useEffect(() => {
    if (typeof onFollowTeacherChange !== 'function') return undefined;
    const locked = Boolean(showStickyStudentBar && clientState?.followTeacher);
    onFollowTeacherChange(locked);
    return () => {
      try { onFollowTeacherChange(false); } catch (_) {}
    };
  }, [showStickyStudentBar, clientState?.followTeacher, onFollowTeacherChange]);

  React.useEffect(() => {
    if (showStickyStudentBar || typeof onExit !== 'function') return undefined;
    const onKeyDown = (e) => {
      if (e.defaultPrevented) return;
      if (e.key === 'Escape' && !e.ctrlKey && !e.metaKey && !e.altKey && !(e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229)) {
        if (typeof document !== 'undefined' && document.querySelector('[data-allo-reading-settings]')) return;
        try { if (e.target && typeof e.target.matches === 'function' && e.target.matches('select:open')) return; } catch (_) {}
        e.preventDefault();
        onExit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showStickyStudentBar, onExit]);

  // Strict WCAG 2.1.4 input-safe student keyboard shortcuts (Alt+Shift+H/N/B/Slash)
  React.useEffect(() => {
    if (!showStickyStudentBar) return undefined;
    const onStudentShortcutKey = (ev) => {
      if (ev.defaultPrevented) return;
      if (ev.isComposing || (ev.nativeEvent && ev.nativeEvent.isComposing) || ev.keyCode === 229) return;
      if (ev.key === 'Escape' && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
        const handlers = studentShortcutHandlersRef.current;
        if (handlers && handlers.closeShortcutsIfOpen()) {
          ev.preventDefault();
        }
        return;
      }
      if (!ev.altKey || !ev.shiftKey || ev.ctrlKey || ev.metaKey) return;
      if (isLiveShareEditableTarget(ev)) return;
      const handlers = studentShortcutHandlersRef.current;
      if (!handlers) return;
      const k = String(ev.key || '').toLowerCase();
      const code = String(ev.code || '');
      if (k === 'h' || code === 'KeyH') {
        ev.preventDefault();
        handlers.toggleHand();
      } else if (k === 'n' || code === 'KeyN') {
        ev.preventDefault();
        handlers.togglePace();
      } else if (k === 'b' || code === 'KeyB') {
        ev.preventDefault();
        handlers.toggleBar();
      } else if (k === '/' || k === '?' || code === 'Slash') {
        ev.preventDefault();
        handlers.toggleShortcutsHelp();
      }
    };
    window.addEventListener('keydown', onStudentShortcutKey);
    return () => window.removeEventListener('keydown', onStudentShortcutKey);
  }, [showStickyStudentBar]);

  if (showStickyStudentBar) {
    const isReconnecting = clientState.status === 'reconnecting' || clientState.status === 'teacher_offline';
    const isFollowingTeacher = Boolean(clientState.followTeacher);
    const transportTooltip = clientState.transport === 'relayed'
      ? tx('live_share.relayed', 'Relayed')
      : tx('live_share.direct_encrypted', 'Direct encrypted');
    studentShortcutHandlersRef.current = {
      closeShortcutsIfOpen: () => {
        if (!studentShortcutsOpen) return false;
        setStudentShortcutsOpen(false);
        return true;
      },
      toggleHand: () => {
        if (isReconnecting || !clientRef.current || typeof clientRef.current.setHandRaised !== 'function') return;
        const nextHand = !Boolean(clientState.handRaised);
        clientRef.current.setHandRaised(nextHand);
        announceStudentPolite(
          nextHand
            ? tr('live_share.hand_raised_aria', 'Hand raised')
            : tr('live_share.shortcut_hand_lowered', 'Hand lowered.')
        );
      },
      togglePace: () => {
        if (isReconnecting || !clientRef.current || typeof clientRef.current.setNeedsMoreTime !== 'function') return;
        const nextPace = !Boolean(clientState.needsMoreTime);
        clientRef.current.setNeedsMoreTime(nextPace);
        announceStudentPolite(
          nextPace
            ? tr('live_share.shortcut_pace_on', 'Private need more time status turned on.')
            : tr('live_share.shortcut_pace_off', 'Private need more time status cleared.')
        );
      },
      toggleBar: () => {
        if (isReconnecting) return;
        const nextCollapsed = !barCollapsed;
        setBarCollapsed(nextCollapsed);
        announceStudentPolite(
          nextCollapsed
            ? tr('live_share.collapse_student_bar', 'Collapse Live Share bar')
            : tr('live_share.expand_student_bar', 'Expand Live Share bar')
        );
      },
      toggleShortcutsHelp: () => {
        setStudentShortcutsOpen(prev => !prev);
        announceStudentPolite(tr('live_share.shortcuts_heading', 'Keyboard shortcuts'));
      }
    };
    const studentAnnouncerNode = (
      <div
        data-live-share-student-live-announce
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {studentAnnouncement.text}
      </div>
    );
    const studentShortcutsPopover = studentShortcutsOpen ? (
      <div
        data-live-share-student-shortcuts-popover
        role="dialog"
        aria-label={tr('live_share.shortcuts_heading', 'Keyboard shortcuts')}
        data-ls-end="3" className="allo-live-share-dialog fixed end-3 top-14 z-[10070] w-80 max-w-[calc(100vw-1.5rem)] rounded-2xl border-2 border-emerald-400 bg-white p-4 text-xs text-slate-900 shadow-2xl no-print"
      >
        <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-2">
          <h3 className="text-sm font-black text-emerald-950">{tr('live_share.shortcuts_heading', 'Keyboard shortcuts')}</h3>
          <button
            type="button"
            data-live-share-student-shortcuts-close
            onClick={() => setStudentShortcutsOpen(false)}
            aria-label={tr('common.close', 'Close')}
            className="allo-live-share-soft-btn inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-2 text-xs font-bold text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            ✕
          </button>
        </div>
        <ul className="mt-2.5 space-y-1.5">
          {[
            { keys: 'Alt+Shift+H', desc: tr('live_share.shortcut_student_hand_desc', 'Toggle raise hand') },
            { keys: 'Alt+Shift+N', desc: tr('live_share.shortcut_student_pace_desc', 'Toggle private need more time status') },
            { keys: 'Alt+Shift+B', desc: tr('live_share.shortcut_student_bar_desc', 'Toggle student Live Share bar') },
            { keys: 'Alt+Shift+/', desc: tr('live_share.shortcut_help_desc', 'Toggle keyboard shortcuts help') }
          ].map((row) => (
            <li key={row.keys} className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 allo-live-share-card">
              <span className="font-semibold text-slate-800">{row.desc}</span>
              <kbd dir="ltr" className="shrink-0 rounded-md border border-emerald-300 bg-white px-1.5 py-0.5 font-mono text-xs font-black text-emerald-950 allo-live-share-soft-btn">
                {row.keys}
              </kbd>
            </li>
          ))}
        </ul>
        <p className="mt-2.5 text-xs text-slate-600 leading-relaxed">
          {tr('live_share.shortcuts_input_guard_note', 'Shortcuts pause automatically while typing in text fields, menus, or editors.')}
        </p>
      </div>
    ) : null;
    return (
      <>
        <style>{LIVE_SHARE_THEME_CSS}</style>
        {studentAnnouncerNode}
        {studentShortcutsPopover}
        {barCollapsed && !isReconnecting ? (
          <div data-live-share-student-bar data-live-share-student-bar-collapsed="true" className="no-print">
            <div data-ls-end="3" className="fixed top-2 end-3 z-40 flex items-center gap-1 rounded-full border border-emerald-400 bg-emerald-50/95 px-2 py-1 text-xs font-bold text-emerald-950 shadow-md backdrop-blur-sm allo-live-share-student-strip">
              <span
                className="inline-block h-2 w-2 rounded-full bg-emerald-600"
                title={`${tx('live_share.room_label', 'Room')} ${clientState.code} · ${transportTooltip}`}
                aria-hidden="true"
              />
              {isFollowingTeacher && <span title={tx('live_share.following_teacher_short', 'Following teacher')} role="img" aria-label={tx('live_share.following_teacher_short', 'Following teacher')}>📌</span>}
              <span className="font-mono font-black"><bdi dir="ltr">{clientState.code}</bdi></span>
              {(clientState.activeTimer?.endsAt > 0 || clientState.activeTimer?.paused) && (
                <span
                  data-live-share-student-timer
                  role="timer"
                  aria-live="off"
                  className={`rounded-full px-1.5 py-0.5 font-mono text-xs font-black ${clientState.activeTimer.endsAt - studentTimerNow <= 30000 ? 'bg-amber-200 text-amber-950' : 'bg-indigo-100 text-indigo-950'}`}
                >
                  ⏱ {_lsTimerLabel(clientState.activeTimer, studentTimerNow, tx)}
                </span>
              )}
              <button
                type="button"
                data-live-share-raise-hand
                aria-pressed={clientState.handRaised}
                onClick={() => clientRef.current && clientRef.current.setHandRaised(!clientState.handRaised)}
                title={clientState.handRaised ? tx('live_share.hand_raised_btn', '✋ Hand raised') : tx('live_share.raise_hand_btn', '✋ Raise hand')}
                aria-label={clientState.handRaised ? tx('live_share.hand_raised_btn', '✋ Hand raised') : tx('live_share.raise_hand_btn', '✋ Raise hand')}
                className={`min-h-11 rounded-full border px-2 py-0.5 text-xs font-bold ${clientState.handRaised ? 'border-amber-500 bg-amber-400 text-amber-950' : 'allo-live-share-student-chip border-emerald-300 bg-white text-emerald-900 hover:bg-emerald-100'}`}
              >
                ✋
              </button>
              <button
                type="button"
                data-live-share-need-time-btn
                aria-pressed={Boolean(clientState.needsMoreTime)}
                onClick={() => clientRef.current && clientRef.current.setNeedsMoreTime && clientRef.current.setNeedsMoreTime(!clientState.needsMoreTime)}
                title={clientState.needsMoreTime ? tx('live_share.need_more_time_active', '⏳ Needing time') : tx('live_share.need_more_time_btn', '⏳ Need more time')}
                aria-label={clientState.needsMoreTime ? tx('live_share.need_more_time_active', '⏳ Needing time') : tx('live_share.need_more_time_btn', '⏳ Need more time')}
                className={`min-h-10 min-w-10 rounded-full border px-2 py-0.5 text-xs font-bold ${clientState.needsMoreTime ? 'border-amber-500 bg-amber-400 text-amber-950' : 'allo-live-share-student-chip border-emerald-300 bg-white text-emerald-900 hover:bg-emerald-100'}`}
              >
                ⏳
              </button>
              <button
                type="button"
                data-live-share-student-bar-uncollapse
                aria-expanded="false"
                onClick={() => setBarCollapsed(false)}
                title={tx('live_share.expand_student_bar', 'Expand Live Share bar')}
                aria-label={tx('live_share.expand_student_bar', 'Expand Live Share bar')}
                className="allo-live-share-student-chip min-h-11 min-w-11 inline-flex items-center justify-center rounded-full border border-emerald-300 bg-white px-1.5 text-xs font-black text-emerald-900 hover:bg-emerald-100"
              >
                <span aria-hidden="true">▾</span>
              </button>
            </div>
            {clientState.activePulse && (
              <div className="sticky top-0 z-30 shadow-sm">
                <div
                  data-live-share-student-pulse
                  role="region"
                  aria-label={tx('live_share.quick_checkin_aria', 'Teacher quick check-in')}
                  className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs text-indigo-950"
                >
                  <strong className="font-black">
                    {tx('live_share.quick_checkin_prefix', 'Quick check-in:')}{' '}
                    {clientState.activePulse.questionKey
                      ? tx(clientState.activePulse.questionKey, clientState.activePulse.question)
                      : clientState.activePulse.question}
                  </strong>
                  {clientState.activePulse.responseType === 'text' ? (
                    <div className="flex flex-1 min-w-[200px] max-w-md items-center gap-1.5">
                      <input dir="auto"
                        type="text"
                        data-live-share-pulse-text-input
                        maxLength={240}
                        value={pulseTextDraft}
                        onChange={(e) => setPulseTextDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey && pulseTextDraft.trim()) {
                            e.preventDefault();
                            clientRef.current && clientRef.current.sendPulseReply && clientRef.current.sendPulseReply(pulseTextDraft);
                            setPulseTextDraft('');
                          }
                        }}
                        placeholder={clientState.myPulseChoice ? tx('live_share.short_answer_sent_placeholder', 'Sent! Type again to update your reply…') : tx('live_share.short_answer_placeholder', 'Type your 1-sentence answer…')}
                        aria-label={tx('live_share.short_answer_aria', 'Short answer response')}
                        className="allo-live-share-input min-h-11 flex-1 rounded-xl border border-indigo-300 bg-white px-2.5 py-1 text-xs text-slate-900"
                      />
                      <button
                        type="button"
                        data-live-share-pulse-text-send
                        disabled={!pulseTextDraft.trim()}
                        onClick={() => {
                          if (!pulseTextDraft.trim()) return;
                          clientRef.current && clientRef.current.sendPulseReply && clientRef.current.sendPulseReply(pulseTextDraft);
                          setPulseTextDraft('');
                        }}
                        className="min-h-11 rounded-xl bg-indigo-700 px-3 py-1 font-bold text-white hover:bg-indigo-800 disabled:opacity-50"
                      >
                        {clientState.myPulseChoice ? tx('live_share.update_reply', 'Update') : tx('live_share.send_reply', 'Send')}
                      </button>
                      {clientState.myPulseChoice && (
                        <span data-live-share-pulse-sent-badge className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-black text-emerald-950">
                          ✓ {tx('live_share.sent_short', 'Sent')}
                        </span>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {clientState.activePulse.options.map((opt, idx) => {
                        const optKey = Array.isArray(clientState.activePulse.optionKeys) ? clientState.activePulse.optionKeys[idx] : '';
                        const displayOpt = optKey ? tx(optKey, opt) : opt;
                        const chosen = (typeof clientState.myPulseOptionIndex === 'number' && clientState.myPulseOptionIndex >= 0)
                          ? clientState.myPulseOptionIndex === idx
                          : clientState.myPulseChoice === opt;
                        return (
                          <button
                            key={idx}
                            type="button"
                            data-live-share-pulse-choice={opt}
                            data-live-share-pulse-index={idx}
                            aria-pressed={chosen}
                            onClick={() => clientRef.current && clientRef.current.sendPulseReply && (clientState.activePulse.options.indexOf(opt) === idx ? clientRef.current.sendPulseReply(opt) : clientRef.current.sendPulseReply(opt, idx))}
                            className={`min-h-11 rounded-xl border px-2.5 py-0.5 font-bold transition-colors ${chosen ? 'border-indigo-700 bg-indigo-700 text-white' : 'allo-live-share-student-chip border-indigo-300 bg-white text-indigo-950 hover:bg-indigo-100'}`}
                          >
                            {chosen ? '✓ ' : ''}{displayOpt}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
        <div data-live-share-student-bar className="sticky top-0 z-30 shadow-sm no-print">
          <div className={`flex flex-wrap items-center justify-between gap-1.5 border-b px-3 py-1 text-xs ${isReconnecting ? 'allo-live-share-student-strip-warn border-amber-300 bg-amber-50 text-amber-950' : 'allo-live-share-student-strip border-emerald-200 bg-emerald-50 text-emerald-950'}`}>
            <div className="flex flex-wrap items-center gap-1.5 font-bold">
              <span
                className={`inline-block h-2 w-2 rounded-full ${isReconnecting ? 'bg-amber-500 animate-pulse motion-reduce:animate-none' : 'bg-emerald-600'}`}
                title={transportTooltip}
                aria-hidden="true"
              />
              <span>{tx('live_share.room_label', 'Room')} <bdi dir="ltr">{clientState.code}</bdi></span>
              <span className="allo-live-share-student-chip rounded-full bg-white px-2 py-0.5 text-xs font-black text-emerald-900 border border-emerald-200">
                <bdi>{clientState.codename}</bdi>
              </span>
              {clientState.groupName && (
                <span
                  data-live-share-student-group-badge
                  className="allo-live-share-student-chip inline-flex items-center gap-1 rounded-full border border-indigo-300 bg-indigo-50 px-2 py-0.5 text-xs font-black text-indigo-950"
                >
                  {clientState.groupColor ? (
                    <span
                      data-live-share-student-group-color={clientState.groupColor}
                      aria-hidden="true"
                      className="allo-live-share-color-dot inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: clientState.groupColor }}
                    />
                  ) : (
                    <span aria-hidden="true">👥</span>
                  )}
                  <bdi>{clientState.groupName}</bdi>
                </span>
              )}
              {clientState.groupWorkspace && !isReconnecting && (
                <button
                  type="button"
                  data-live-share-student-workspace-toggle
                  aria-expanded={workspaceOpen}
                  onClick={() => setWorkspaceOpen(v => !v)}
                  className={`min-h-11 rounded-full border px-2.5 py-0.5 text-xs font-black ${workspaceOpen ? 'border-indigo-700 bg-indigo-700 text-white' : 'allo-live-share-student-chip border-indigo-400 bg-indigo-50 text-indigo-950 hover:bg-indigo-100'}`}
                >
                  🤝 {tx('live_share.group_workspace_btn', 'Group Workspace')} ({(clientState.groupWorkspace.cards || []).length})
                </button>
              )}
              {isReconnecting && (
                <span className="text-xs font-semibold">
                  {clientState.status === 'reconnecting'
                    ? tx('live_share.student_reconnecting', 'Reconnecting to teacher… your open work stays safe')
                    : tx('live_share.student_teacher_offline', 'Teacher appears offline — your open work stays safe')}
                </span>
              )}
              {isFollowingTeacher && !isReconnecting && (
                <span
                  data-live-share-student-following
                  className="allo-live-share-student-chip rounded-full border border-indigo-300 bg-indigo-50 px-2 py-0.5 text-xs font-bold text-indigo-950"
                >
                  📌 {tx('live_share.following_teacher_short', 'Following teacher')}
                </span>
              )}
              {recentReceivedTitle && !isReconnecting && (
                <span
                  data-live-share-received-pill
                  role="status"
                  aria-live="polite"
                  className="allo-live-share-student-chip rounded-full border border-indigo-300 bg-indigo-50 px-2 py-0.5 text-xs font-bold text-indigo-950"
                >
                  📥 {tx('live_share.received_prefix', 'Teacher sent:')} {recentReceivedTitle.slice(0, 32)}
                </span>
              )}
              {!isReconnecting && receivedItems.length === 0 && !recentReceivedTitle && (
                <span data-live-share-student-waiting className="text-xs font-semibold opacity-80">
                  ⏳ {tx('live_share.waiting_for_teacher_page', 'Waiting for teacher to send a page…')}
                </span>
              )}
              {(clientState.activeTimer?.endsAt > 0 || clientState.activeTimer?.paused) && !isReconnecting && (
                <>
                  <span
                    data-live-share-student-timer
                    role="timer"
                    aria-live="off"
                    className={`rounded-full border px-2 py-0.5 font-mono text-xs font-black ${clientState.activeTimer.endsAt - studentTimerNow <= 30000 ? 'border-amber-400 bg-amber-100 text-amber-950' : 'allo-live-share-student-chip border-indigo-300 bg-white text-indigo-950'}`}
                  >
                    ⏱ {_lsTimerLabel(clientState.activeTimer, studentTimerNow, tx)}
                  </span>
                  {clientState.activeTimer.endsAt <= studentTimerNow && (
                    <span role="status" aria-live="polite" className="sr-only">
                      {tx('live_share.times_up_sr', 'Classroom timer finished.')}
                    </span>
                  )}
                </>
              )}
              {receivedItems.length > 1 && !isFollowingTeacher && (
                <div data-live-share-student-pack-switcher className="flex flex-wrap items-center gap-1 ps-1">
                  {receivedItems.map((rec) => {
                    const isActive = rec.id === activeItemId;
                    const isUnread = !isActive && unreadIds.includes(rec.id);
                    return (
                      <button
                        key={rec.id}
                        type="button"
                        data-live-share-student-pack-chip={rec.id}
                        aria-current={isActive ? 'page' : undefined}
                        onClick={() => {
                          setActiveItemId(rec.id);
                          setUnreadIds((prev) => prev.filter(id => id !== rec.id));
                          onResource(rec.item, { open: true, quiet: false });
                        }}
                        className={`inline-flex min-h-11 max-w-[150px] items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-bold ${isActive ? 'border-indigo-600 bg-indigo-700 text-white' : isUnread ? 'border-emerald-500 bg-emerald-100 text-emerald-950 hover:bg-emerald-200' : 'allo-live-share-student-chip border-emerald-300 bg-white text-emerald-950 hover:bg-emerald-100'}`}
                      >
                        {isUnread && (
                          <span data-live-share-student-unread={rec.id} className="inline-block h-2 w-2 shrink-0 rounded-full bg-emerald-600 animate-pulse motion-reduce:animate-none" role="img" aria-label={tx('live_share.new_badge', 'New')} />
                        )}
                        <span className="truncate">{rec.title}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              {isReconnecting && (
                <button
                  type="button"
                  data-live-share-reconnect-now
                  onClick={() => clientRef.current && clientRef.current.reconnectNow && clientRef.current.reconnectNow()}
                  className="allo-live-share-student-chip min-h-11 rounded-lg border border-amber-500 bg-white px-2.5 py-0.5 font-bold text-amber-950 hover:bg-amber-100"
                >
                  {tx('live_share.reconnect_now', 'Reconnect now')}
                </button>
              )}
              <button
                type="button"
                data-live-share-raise-hand
                aria-pressed={clientState.handRaised}
                disabled={isReconnecting}
                onClick={() => clientRef.current && clientRef.current.setHandRaised(!clientState.handRaised)}
                className={`min-h-11 rounded-lg border px-2.5 py-0.5 font-bold disabled:opacity-50 ${clientState.handRaised ? 'border-amber-500 bg-amber-400 text-amber-950' : 'allo-live-share-student-chip border-emerald-300 bg-white text-emerald-900 hover:bg-emerald-100'}`}
              >
                {clientState.handRaised ? tx('live_share.hand_raised_btn', '✋ Hand raised') : tx('live_share.raise_hand_btn', '✋ Raise hand')}
              </button>
              <button
                type="button"
                data-live-share-need-time-btn
                aria-pressed={Boolean(clientState.needsMoreTime)}
                disabled={isReconnecting}
                onClick={() => clientRef.current && clientRef.current.setNeedsMoreTime && clientRef.current.setNeedsMoreTime(!clientState.needsMoreTime)}
                title={tx('live_share.need_more_time_aria', 'Privately let your teacher know you need more time')}
                className={`min-h-10 rounded-lg border px-2.5 py-0.5 font-bold disabled:opacity-50 ${clientState.needsMoreTime ? 'border-amber-500 bg-amber-400 text-amber-950' : 'allo-live-share-student-chip border-emerald-300 bg-white text-emerald-900 hover:bg-emerald-100'}`}
              >
                {clientState.needsMoreTime ? tx('live_share.need_more_time_active', '⏳ Needing time') : tx('live_share.need_more_time_btn', '⏳ Need more time')}
              </button>
              <button
                type="button"
                onClick={() => { clientRef.current && clientRef.current.disconnect(); onExit(); }}
                className="allo-live-share-student-chip min-h-11 rounded-lg border border-slate-300 bg-white px-2.5 py-0.5 font-bold text-slate-700 hover:bg-slate-100"
              >
                {tx('live_share.leave_btn', 'Leave')}
              </button>
              {!isReconnecting && (
                <>
                  <button
                    type="button"
                    data-live-share-student-shortcuts-btn
                    aria-expanded={studentShortcutsOpen}
                    onClick={() => setStudentShortcutsOpen(v => !v)}
                    title={tr('live_share.shortcuts_heading', 'Keyboard shortcuts')}
                    aria-label={tr('live_share.shortcuts_heading', 'Keyboard shortcuts')}
                    className="allo-live-share-student-chip inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-emerald-300 bg-white px-2 font-black text-emerald-900 hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                  >
                    ?
                  </button>
                  <button
                    type="button"
                    data-live-share-student-bar-collapse
                    aria-expanded="true"
                    onClick={() => setBarCollapsed(true)}
                    title={tx('live_share.collapse_student_bar', 'Collapse Live Share bar')}
                    aria-label={tx('live_share.collapse_student_bar', 'Collapse Live Share bar')}
                    className="allo-live-share-student-chip min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg border border-emerald-300 bg-white px-1.5 font-black text-emerald-900 hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                  >
                    <span aria-hidden="true">▴</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {clientState.groupWorkspace && workspaceOpen && !isReconnecting && (
            <div
              data-live-share-student-workspace
              role="region"
              aria-label={tx('live_share.student_workspace_aria', 'Real-time collaborative group workspace')}
              className="border-b-2 border-indigo-300 bg-indigo-50/95 px-3 py-3 text-xs text-slate-900"
            >
              <div className="mx-auto max-w-4xl space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <strong className="text-sm font-black text-indigo-950">
                      🤝 <bdi>{clientState.groupWorkspace.groupName || clientState.groupName}</bdi> — {tx('live_share.group_workspace_title', 'Group Workspace')}
                    </strong>
                    {Array.isArray(clientState.groupWorkspace.members) && clientState.groupWorkspace.members.length > 0 && (
                      <span className="rounded-full bg-white px-2 py-0.5 text-xs font-bold text-slate-700 border border-indigo-200 allo-live-share-student-chip">
                        {tx('live_share.teammates_prefix', 'Team:')} {clientState.groupWorkspace.members.join(', ')}
                      </span>
                    )}
                    {clientState.groupWorkspace.locked && (
                      <span data-live-share-student-workspace-locked role="status" aria-live="polite" aria-atomic="true" className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-black text-amber-950 border border-amber-400">
                        🔒 {tx('live_share.workspace_paused_badge', 'Paused by teacher')}
                      </span>
                    )}
                    {clientState.groupWorkspace.submittedAt > 0 && (
                      <span data-live-share-student-workspace-submitted role="status" aria-live="polite" className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-black text-emerald-950 border border-emerald-400">
                        ✓ {tx('live_share.workspace_submitted_badge', 'Submitted by')} {clientState.groupWorkspace.submittedBy}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setWorkspaceOpen(false)}
                    className="allo-live-share-soft-btn min-h-11 rounded-lg border border-indigo-300 bg-white px-2.5 py-0.5 text-xs font-bold text-indigo-900 hover:bg-indigo-100"
                  >
                    {tx('live_share.hide_workspace_btn', 'Hide workspace')}
                  </button>
                </div>

                {clientState.groupWorkspace.resourceId && (receivedItems.some(x => x.id === clientState.groupWorkspace.resourceId) ? (
                  <button
                    type="button"
                    data-live-share-student-workspace-resource={clientState.groupWorkspace.resourceId}
                    onClick={() => {
                      setWorkspaceOpen(false);
                      handleFocusResource(String(clientState.groupWorkspace.resourceId), String(clientState.groupWorkspace.resourceTitle || ''));
                    }}
                    className="allo-live-share-soft-btn inline-flex min-h-11 max-w-full items-center gap-1.5 rounded-xl border border-indigo-400 bg-white px-3 py-1 text-xs font-black text-indigo-900 hover:bg-indigo-100"
                  >
                    <span aria-hidden="true">📄</span>
                    <span className="truncate">{clientState.groupWorkspace.resourceTitle || tx('live_share.lesson_fallback', 'Lesson')}</span>
                    <span className="shrink-0 font-bold">· {tx('lesson_map.view_resource', 'View resource →')}</span>
                  </button>
                ) : (
                  <span data-live-share-student-workspace-resource-pending className="allo-live-share-student-chip inline-flex max-w-full items-center gap-1.5 rounded-full border border-indigo-200 bg-white px-2.5 py-0.5 text-xs font-bold text-slate-700">
                    <span aria-hidden="true">📄</span>
                    <span className="truncate">{clientState.groupWorkspace.resourceTitle}</span>
                  </span>
                ))}

                <p className="font-bold text-indigo-950">{clientState.groupWorkspace.prompt}</p>

                {!clientState.groupWorkspace.locked && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <select
                      data-live-share-student-workspace-col
                      value={workspaceColumn}
                      onChange={(e) => setWorkspaceColumn(e.target.value)}
                      aria-label={tx('live_share.workspace_column_aria', 'Contribution category')}
                      className="allo-live-share-input min-h-11 rounded-xl border border-indigo-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-900"
                    >
                      {(clientState.groupWorkspace.columns || ['Ideas', 'Evidence', 'Draft Response']).map((col) => (
                        <option key={col} value={col}>{_lsColumnLabel(col, tx)}</option>
                      ))}
                    </select>
                    <input dir="auto"
                      type="text"
                      data-live-share-student-workspace-card-input
                      maxLength={280}
                      value={workspaceCardDraft}
                      onChange={(e) => setWorkspaceCardDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229) return;
                        if (e.key === 'Enter' && !e.shiftKey && workspaceCardDraft.trim()) {
                          e.preventDefault();
                          clientRef.current && clientRef.current.addWorkspaceCard && clientRef.current.addWorkspaceCard(workspaceColumn, workspaceCardDraft);
                          setWorkspaceCardDraft('');
                        }
                      }}
                      placeholder={tx('live_share.workspace_add_card_placeholder', 'Add an idea, evidence, or sentence for your group…')}
                      aria-label={tx('live_share.workspace_add_card_aria', 'Add a card to your group workspace')}
                      className="allo-live-share-input min-h-11 flex-1 min-w-[200px] rounded-xl border border-indigo-300 bg-white px-3 py-1 text-xs text-slate-900"
                    />
                    <button
                      type="button"
                      data-live-share-student-workspace-card-add
                      disabled={!workspaceCardDraft.trim()}
                      onClick={() => {
                        if (!workspaceCardDraft.trim()) return;
                        clientRef.current && clientRef.current.addWorkspaceCard && clientRef.current.addWorkspaceCard(workspaceColumn, workspaceCardDraft);
                        setWorkspaceCardDraft('');
                      }}
                      className="min-h-11 rounded-xl bg-indigo-700 px-3.5 py-1 font-bold text-white hover:bg-indigo-800 disabled:opacity-50"
                    >
                      + {tx('live_share.add_card_btn', 'Add')}
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                  <div className="allo-live-share-card space-y-1.5 rounded-xl border border-indigo-200 bg-white p-2.5">
                    <div className="text-xs font-black uppercase tracking-wider text-indigo-900">
                      {tx('live_share.group_board_heading', 'Group Board')} ({(clientState.groupWorkspace.cards || []).length})
                    </div>
                    {(!clientState.groupWorkspace.cards || clientState.groupWorkspace.cards.length === 0) ? (
                      <p className="text-xs italic text-slate-500">
                        {tx('live_share.student_workspace_empty', 'No group ideas yet — add the first card above!')}
                      </p>
                    ) : (
                      <ul className="max-h-44 space-y-1.5 overflow-y-auto">
                        {clientState.groupWorkspace.cards.map((card) => {
                          const voted = Array.isArray(card.votes) && card.votes.includes(clientState.codename);
                          const isMine = card.author === clientState.codename;
                          return (
                            <li key={card.id} data-live-share-student-workspace-card={card.id} className="allo-live-share-card flex items-start justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs">
                              <div className="min-w-0 flex-1">
                                <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-xs font-black text-indigo-900">{_lsColumnLabel(card.column, tx)}</span>{' '}
                                <strong className="text-slate-900"><bdi>{card.author}</bdi>:</strong>{' '}
                                <span className="text-slate-800">{card.text}</span>
                              </div>
                              {!clientState.groupWorkspace.locked && (
                                <div className="flex shrink-0 items-center gap-1">
                                  <button
                                    type="button"
                                    data-live-share-student-workspace-vote={card.id}
                                    aria-pressed={voted}
                                    onClick={() => clientRef.current && clientRef.current.toggleWorkspaceCardVote && clientRef.current.toggleWorkspaceCardVote(card.id)}
                                    className={`min-h-11 rounded-md border px-2 py-0.5 text-xs font-bold ${voted ? 'border-emerald-700 bg-emerald-700 text-white' : 'allo-live-share-soft-btn border-slate-300 bg-white text-slate-800'}`}
                                  >
                                    👍 {(card.votes || []).length}
                                  </button>
                                  {isMine && (
                                    <button
                                      type="button"
                                      data-live-share-student-workspace-delete={card.id}
                                      onClick={() => clientRef.current && clientRef.current.removeOwnWorkspaceCard && clientRef.current.removeOwnWorkspaceCard(card.id)}
                                      aria-label={tx('live_share.remove_own_card_aria', 'Remove my card')}
                                      className="allo-live-share-soft-btn min-h-11 rounded-md border border-slate-300 bg-white px-2 py-0.5 text-xs font-bold text-slate-600 hover:text-rose-800"
                                    >
                                      ✕
                                    </button>
                                  )}
                                </div>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>

                  <div className="allo-live-share-card flex flex-col justify-between gap-2 rounded-xl border border-indigo-200 bg-white p-2.5">
                    <label className="block space-y-1">
                      <span className="flex items-center justify-between text-xs font-black uppercase tracking-wider text-indigo-900">
                        <span>{tx('live_share.shared_group_response_label', 'Shared Group Response')}</span>
                        {clientState.groupWorkspace.draftAuthor && (
                          <span className="font-semibold normal-case text-slate-500">
                            {tx('live_share.last_edited_by', 'Edited by')} {clientState.groupWorkspace.draftAuthor}
                          </span>
                        )}
                      </span>
                      <textarea dir="auto"
                        rows={3}
                        data-live-share-student-workspace-draft
                        disabled={Boolean(clientState.groupWorkspace.locked)}
                        maxLength={1200}
                        value={workspaceDraftText}
                        onChange={(e) => setWorkspaceDraftText(e.target.value)}
                        placeholder={tx('live_share.shared_group_response_placeholder', 'Combine your group’s best ideas into one shared response here…')}
                        className="allo-live-share-input w-full rounded-xl border border-indigo-300 bg-white p-2 text-xs text-slate-900 disabled:opacity-60"
                      />
                    </label>
                    {!clientState.groupWorkspace.locked && (
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <button
                          type="button"
                          data-live-share-student-workspace-save-draft
                          onClick={() => clientRef.current && clientRef.current.updateWorkspaceDraft && clientRef.current.updateWorkspaceDraft(workspaceDraftText)}
                          className="allo-live-share-soft-btn min-h-11 rounded-xl border border-indigo-300 bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-950 hover:bg-indigo-100"
                        >
                          {tx('live_share.sync_draft_btn', 'Sync draft to group')}
                        </button>
                        <button
                          type="button"
                          data-live-share-student-workspace-submit
                          disabled={!workspaceDraftText.trim() && (!clientState.groupWorkspace.cards || clientState.groupWorkspace.cards.length === 0)}
                          onClick={() => {
                            if (workspaceDraftText !== (clientState.groupWorkspace.draft || '')) {
                              clientRef.current && clientRef.current.updateWorkspaceDraft && clientRef.current.updateWorkspaceDraft(workspaceDraftText);
                            }
                            clientRef.current && clientRef.current.submitGroupWorkspaceResponse && clientRef.current.submitGroupWorkspaceResponse();
                          }}
                          className="min-h-11 rounded-xl bg-emerald-700 px-3.5 py-1 text-xs font-black text-white hover:bg-emerald-800 disabled:opacity-50"
                        >
                          ✓ {tx('live_share.submit_group_response_btn', 'Submit group response')}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {clientState.activePulse && !isReconnecting && (
            <div
              data-live-share-student-pulse
              role="region"
              aria-label={tx('live_share.quick_checkin_aria', 'Teacher quick check-in')}
              className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs text-indigo-950"
            >
              <strong className="font-black">
                {tx('live_share.quick_checkin_prefix', 'Quick check-in:')}{' '}
                {clientState.activePulse.questionKey
                  ? tx(clientState.activePulse.questionKey, clientState.activePulse.question)
                  : clientState.activePulse.question}
              </strong>
              {clientState.activePulse.responseType === 'text' ? (
                <div className="flex flex-1 min-w-[220px] max-w-md items-center gap-1.5">
                  <input dir="auto"
                    type="text"
                    data-live-share-pulse-text-input
                    maxLength={240}
                    value={pulseTextDraft}
                    onChange={(e) => setPulseTextDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey && pulseTextDraft.trim()) {
                        e.preventDefault();
                        clientRef.current && clientRef.current.sendPulseReply && clientRef.current.sendPulseReply(pulseTextDraft);
                        setPulseTextDraft('');
                      }
                    }}
                    placeholder={clientState.myPulseChoice ? tx('live_share.short_answer_sent_placeholder', 'Sent! Type again to update your reply…') : tx('live_share.short_answer_placeholder', 'Type your 1-sentence answer…')}
                    aria-label={tx('live_share.short_answer_aria', 'Short answer response')}
                    className="allo-live-share-input min-h-11 flex-1 rounded-xl border border-indigo-300 bg-white px-3 py-1 text-xs text-slate-900"
                  />
                  <button
                    type="button"
                    data-live-share-pulse-text-send
                    disabled={!pulseTextDraft.trim()}
                    onClick={() => {
                      if (!pulseTextDraft.trim()) return;
                      clientRef.current && clientRef.current.sendPulseReply && clientRef.current.sendPulseReply(pulseTextDraft);
                      setPulseTextDraft('');
                    }}
                    className="min-h-11 rounded-xl bg-indigo-700 px-3 py-1 font-bold text-white hover:bg-indigo-800 disabled:opacity-50"
                  >
                    {clientState.myPulseChoice ? tx('live_share.update_reply', 'Update') : tx('live_share.send_reply', 'Send')}
                  </button>
                  {clientState.myPulseChoice && (
                    <span data-live-share-pulse-sent-badge className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-black text-emerald-950">
                      ✓ {tx('live_share.sent_short', 'Sent')}
                    </span>
                  )}
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-1.5">
                  {clientState.activePulse.options.map((opt, idx) => {
                    const optKey = Array.isArray(clientState.activePulse.optionKeys) ? clientState.activePulse.optionKeys[idx] : '';
                    const displayOpt = optKey ? tx(optKey, opt) : opt;
                    const chosen = (typeof clientState.myPulseOptionIndex === 'number' && clientState.myPulseOptionIndex >= 0)
                      ? clientState.myPulseOptionIndex === idx
                      : clientState.myPulseChoice === opt;
                    return (
                      <button
                        key={idx}
                        type="button"
                        data-live-share-pulse-choice={opt}
                        data-live-share-pulse-index={idx}
                        aria-pressed={chosen}
                        onClick={() => clientRef.current && clientRef.current.sendPulseReply && (clientState.activePulse.options.indexOf(opt) === idx ? clientRef.current.sendPulseReply(opt) : clientRef.current.sendPulseReply(opt, idx))}
                        className={`min-h-11 rounded-xl border px-3 py-1 font-bold transition-colors ${chosen ? 'border-indigo-700 bg-indigo-700 text-white' : 'allo-live-share-student-chip border-indigo-300 bg-white text-indigo-950 hover:bg-indigo-100'}`}
                      >
                        {chosen ? '✓ ' : ''}{displayOpt}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
        )}
        {clientState.attentionPaused && !isReconnecting && (
          <div
            data-live-share-attention-overlay
            role="status"
            aria-live="polite"
            className="fixed inset-0 z-[10045] flex items-center justify-center bg-slate-950/85 p-6 backdrop-blur-sm no-print"
          >
            <div className="allo-live-share-dialog max-w-md w-full rounded-3xl border-2 border-indigo-400 bg-white p-8 text-center shadow-2xl space-y-3">
              <div className="text-4xl" aria-hidden="true">👀</div>
              <h2 className="text-xl font-black text-slate-900">
                {clientState.attentionMessage || tx('live_share.eyes_up_default', 'Eyes up — teacher is speaking')}
              </h2>
              <p className="text-xs leading-relaxed text-slate-600">
                {tx('live_share.eyes_up_safe_note', 'Your lesson and answers stay safe underneath and will return automatically when your teacher resumes.')}
              </p>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <>
      <style>{LIVE_SHARE_THEME_CSS}</style>
      <div
        data-live-share-student-join
        role="dialog"
        aria-modal="true"
        aria-labelledby="live-share-student-join-title"
        aria-describedby="live-share-student-join-desc"
        className="fixed inset-0 z-[10050] flex items-center justify-center bg-slate-950/80 p-4 no-print"
      >
        <div className="allo-live-share-dialog w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
          <div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-black uppercase tracking-wider text-indigo-900">
                {tx('live_share.room_label', 'Room')} <bdi dir="ltr">{params?.code}</bdi>
              </span>
              {rememberedJoin?.codename && (initialAdj || codenameLists.initialFirstName) && (
                <span data-live-share-welcome-back className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-950">
                  {tx('live_share.welcome_back', 'Welcome back')}, <bdi>{rememberedJoin.codename}</bdi>
                </span>
              )}
            </div>
            <h2 id="live-share-student-join-title" className="mt-1.5 text-xl font-black text-slate-900">{tx('live_share.student_join_title', 'Join Live Class Share')}</h2>
            <p id="live-share-student-join-desc" className="mt-0.5 text-xs text-slate-600">
              {tx('live_share.student_join_sub', "Pick a codename to connect directly to your teacher's device. No account needed.")}
            </p>
          </div>

          {clientState?.status === 'blocked' ? (
            <div data-live-share-blocked role="alert" className="space-y-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
              <strong className="block text-sm">{tx('live_share.blocked_title', 'This network blocked direct class connection')}</strong>
              <p className="leading-relaxed">
                {tx('live_share.blocked_body', 'Some school Wi-Fi networks keep devices separate. You can retry, or ask your teacher to share this lesson as a file instead.')}
              </p>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={joinRoom} className="min-h-11 rounded-xl bg-indigo-700 px-3.5 py-1.5 font-bold text-white hover:bg-indigo-800">
                  {tx('live_share.retry_direct', 'Try direct link again')}
                </button>
                {typeof onOpenLessonFileFallback === 'function' && (
                  <button type="button" data-live-share-get-file onClick={onOpenLessonFileFallback} className="min-h-11 rounded-xl border border-amber-400 bg-white px-3.5 py-1.5 font-bold text-amber-950 hover:bg-amber-100">
                    {tx('live_share.get_as_file', 'Get this as a file')}
                  </button>
                )}
              </div>
            </div>
          ) : clientState?.status === 'not_found' ? (
            <div data-live-share-not-found role="alert" className="space-y-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
              <strong className="block text-sm">{tx('live_share.not_found_title', 'We could not find this class')}</strong>
              <p className="leading-relaxed">
                {tx('live_share.not_found_body', 'The class may have ended, or this code may be old. Ask your teacher for a new code, or scan the QR code again. If that does not work, one device may have an older version of AlloFlow: close AlloFlow on both devices, open it again, and accept any update it offers.')}
              </p>
              <div className="flex flex-wrap gap-2">
                <button type="button" data-live-share-retry-not-found onClick={joinRoom} className="min-h-11 rounded-xl bg-indigo-700 px-3.5 py-1.5 font-bold text-white hover:bg-indigo-800">
                  {tx('live_share.try_again', 'Try again')}
                </button>
                <button type="button" onClick={onExit} className="allo-live-share-soft-btn min-h-11 rounded-xl border border-slate-300 bg-white px-3 py-1.5 font-bold text-slate-700">
                  {tx('common.cancel', 'Cancel')}
                </button>
              </div>
            </div>
          ) : clientState?.status === 'room_locked' ? (
            <div data-live-share-room-locked role="alert" className="space-y-2.5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
              <strong className="block text-sm">🔒 {tx('live_share.room_locked_title', 'This room is currently locked by your teacher')}</strong>
              <p className="leading-relaxed">
                {tx('live_share.room_locked_body', 'Ask your teacher to unlock the room for a moment, then tap Try again.')}
              </p>
              <div className="flex flex-wrap gap-2">
                <button type="button" data-live-share-retry-locked onClick={joinRoom} className="min-h-11 rounded-xl bg-indigo-700 px-3.5 py-1.5 font-bold text-white hover:bg-indigo-800">
                  {tx('live_share.try_again', 'Try again')}
                </button>
                <button type="button" onClick={onExit} className="allo-live-share-soft-btn min-h-11 rounded-xl border border-slate-300 bg-white px-3 py-1.5 font-bold text-slate-700">
                  {tx('common.cancel', 'Cancel')}
                </button>
              </div>
            </div>
          ) : clientState?.status === 'teacher_offline' ? (
            <div role="status" aria-live="polite" aria-atomic="true" className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs font-semibold text-amber-950">
              {tx('live_share.offline_device', 'Teacher appears offline — your open work stays safe on this device.')}
            </div>
          ) : clientState?.status === 'ended' ? (
            <div role="status" aria-live="polite" aria-atomic="true" className="space-y-2 rounded-xl border border-slate-300 bg-slate-50 p-3 text-xs text-slate-800">
              <strong>{tx('live_share.session_ended', 'Class session ended.')}</strong>
              <div>
                <button type="button" onClick={onExit} className="mt-1 min-h-11 rounded-lg bg-indigo-700 px-3 py-1 font-bold text-white">{tx('live_share.return_home', 'Return to AlloFlow')}</button>
              </div>
            </div>
          ) : (
            <>
              {clientState?.status === 'pin_rejected' && (
                <div role="alert" className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-900">
                  {tx('live_share.pin_wrong', 'That PIN did not match. Ask your teacher for the 4-digit PIN.')}
                </div>
              )}
              <div className="space-y-2.5 rounded-xl border border-indigo-100 bg-indigo-50/70 p-3.5 allo-live-share-card">
                <div className="text-xs font-bold text-indigo-950">{tx('live_share.choose_codename', 'Choose your codename')}</div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <label className="text-start text-xs font-bold text-indigo-900">
                    <span className="mb-1 block">{tx('modals.entry.select_adjective', 'Select adjective')}</span>
                    <select
                      data-live-share-codename-adj
                      value={selectedAdj}
                      onChange={(e) => {
                        const index = adjectives.indexOf(e.target.value);
                        setPick(prev => ({ ...prev, adj: index }));
                      }}
                      aria-label={tx('modals.entry.select_adjective', 'Select adjective')}
                      className="allo-live-share-input w-full min-h-11 rounded-xl border border-indigo-200 bg-white px-2.5 py-2 text-sm font-bold text-indigo-950 cursor-pointer"
                    >
                      {initialAdj && !adjectives.includes(initialAdj) && <option value={initialAdj}>{initialAdj}</option>}
                      {adjectives.map((adj) => (
                        <option key={adj} value={adj}>{adj}</option>
                      ))}
                    </select>
                  </label>
                  <label className="text-start text-xs font-bold text-indigo-900">
                    <span className="mb-1 block">{tx('modals.entry.select_animal', 'Select animal')}</span>
                    <select
                      data-live-share-codename-animal
                      value={selectedAnimal}
                      onChange={(e) => {
                        const index = animals.indexOf(e.target.value);
                        setPick(prev => ({ ...prev, animal: index }));
                      }}
                      aria-label={tx('modals.entry.select_animal', 'Select animal')}
                      className="allo-live-share-input w-full min-h-11 rounded-xl border border-indigo-200 bg-white px-2.5 py-2 text-sm font-bold text-indigo-950 cursor-pointer"
                    >
                      {initialAnim && !animals.includes(initialAnim) && <option value={initialAnim}>{initialAnim}</option>}
                      {animals.map((anim) => (
                        <option key={anim} value={anim}>{anim}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <div className="flex items-center justify-between gap-2 rounded-xl border border-indigo-100 bg-white px-3 py-2 shadow-sm allo-live-share-input">
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-slate-600">{tx('modals.entry.your_codename', 'Your codename')}</div>
                    <div
                      data-live-share-codename-preview
                      role="status"
                      aria-live="polite"
                      aria-atomic="true"
                      dir="auto"
                      className="break-words text-base font-black text-indigo-800"
                    >
                      {selectedCodename}
                    </div>
                  </div>
                  <button
                    type="button"
                    data-live-share-randomize-codename
                    onClick={randomizeCodename}
                    title={tx('modals.entry.randomize_codename', 'Randomize codename')}
                    aria-label={tx('modals.entry.randomize_codename', 'Randomize codename')}
                    className="allo-live-share-soft-btn min-h-11 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-900 hover:bg-indigo-100 shrink-0"
                  >
                    🎲 {tx('live_share.randomize_short', 'Randomize')}
                  </button>
                </div>
              </div>

              {params?.allowFirstNames && (
                <label className="block text-xs font-bold text-slate-700">
                  {tx('live_share.first_name_label', 'Or type your first name (optional — sent directly to teacher only)')}
                  <input dir="auto"
                    type="text"
                    data-live-share-first-name-input
                    maxLength={24}
                    value={firstNameInput}
                    onChange={(e) => setFirstNameInput(e.target.value)}
                    onKeyDown={handleJoinInputKeyDown}
                    placeholder={tx('live_share.first_name_placeholder', 'First name only (leave blank to use codename)')}
                    className="allo-live-share-input mt-1 w-full min-h-11 rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  />
                </label>
              )}

              {params?.pinRequired && (
                <label className="block text-xs font-bold text-slate-700">
                  {tx('live_share.pin_label', '4-digit class PIN')}
                  <input dir="ltr"
                    type="text"
                    data-live-share-pin-input
                    inputMode="numeric"
                    maxLength={6}
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                    onKeyDown={handleJoinInputKeyDown}
                    placeholder="1234"
                    className="allo-live-share-input mt-1 w-full min-h-11 rounded-xl border border-slate-300 px-3 py-2 font-mono text-base tracking-widest text-slate-900"
                  />
                </label>
              )}

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  data-live-share-join-btn
                  disabled={!canJoinNow}
                  onClick={joinRoom}
                  className="min-h-11 flex-1 rounded-xl bg-indigo-700 px-4 py-2 text-sm font-black text-white hover:bg-indigo-800 disabled:opacity-50"
                >
                  {clientState?.status === 'connecting' ? tx('live_share.connecting_direct', 'Connecting directly…') : tx('live_share.join_class_btn', 'Join class')}
                </button>
                <button
                  type="button"
                  onClick={onExit}
                  className="allo-live-share-soft-btn min-h-11 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  {tx('common.cancel', 'Cancel')}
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
  createLiveShareHttpSignalSocket,
  buildLiveShareUrl,
  buildLiveShareRelaySetupUrl,
  parseLiveShareParams,
  parseLiveShareRelaySetupParam,
  generateLiveShareCode,
  generateLiveShareSecret,
  generateLiveSharePin,
  listLiveShareCodenameChoices,
  LIVE_SHARE_CODENAME_ADJECTIVES,
  LIVE_SHARE_CODENAME_ANIMALS,
  LIVE_SHARE_GROUP_COLORS,
  LIVE_SHARE_GROUP_COLOR_META,
  LIVE_SHARE_GROUP_PRESETS_KEY,
  normalizeLiveShareGroupColor,
  getLiveShareGroupColorLabel,
  isLiveShareNonPiiCodename,
  readLiveShareGroupPresets,
  saveLiveShareGroupPreset,
  deleteLiveShareGroupPreset,
  isLiveShareEditableTarget,
  getLiveShareRtcConfig,
  sanitizeLiveShareMatchmakerUrl,
  isDefaultMatchmakerDisabled,
  getStoredLiveShareMatchmakerUrl,
  checkLiveShareRelay,
  detectPeerTransportKind,
  formatLiveShareResponsesCsv,
  runLiveShareSelfTest,
  formatLiveShareSelfTestReport,
  optimizePackMediaForP2P,
  getSavedLiveShareRoomState,
  decodeLiveSharePack: _lsDefaultDecodePack,
  ensureA11yCss: ensureLiveShareA11yCss,
  ensureStatusRegion: ensureLiveShareStatusRegion,
  announceStatus: announceLiveShareStatus,
  LIVE_SHARE_THEME_CSS
};
