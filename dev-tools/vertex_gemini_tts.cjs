'use strict';

/**
 * AlloFlow — Zero-Dependency Vertex AI Gemini TTS Adapter (Wave 58).
 *
 * Uses a local GCP Service Account JSON key (RSA-SHA256 JWT -> OAuth2 access token)
 * to call Vertex AI Gemini TTS endpoints (`aiplatform.googleapis.com`) so usage draws
 * from Google Cloud credits (GCP Free Credit + Google Developer Program monthly credits)
 * instead of AI Studio cash balance.
 *
 * Security invariants:
 * - Never prints or logs private_key / access_token values.
 * - Hard-blocks student records (`containsStudentRecords === true` -> FERPA_CLOUD_TTS_BLOCKED).
 * - Advisory helper only (`complianceClaim: false`).
 */

const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const GeminiTts = require(path.join(__dirname, '..', 'desktop', 'mcp', 'remediation_gemini_tts.cjs'));

const OAUTH_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const ALLOWED_OAUTH_TOKEN_HOSTS = new Set(['oauth2.googleapis.com', 'www.googleapis.com']);
const MAX_OAUTH_RESPONSE_BYTES = 1024 * 1024;
const MAX_VERTEX_TTS_RESPONSE_BYTES = 64 * 1024 * 1024;
const MAX_PACE_FILE_BYTES = 64 * 1024;
const VERTEX_SCOPE = 'https://www.googleapis.com/auth/cloud-platform';

function safeJsonReviver(key, value) {
  if (key === '__proto__' || key === 'constructor' || key === 'prototype') return undefined;
  return value;
}

function readSmallUtf8NoFollow(filePath, maxBytes = MAX_PACE_FILE_BYTES) {
  const ls = fs.lstatSync(filePath);
  if (ls.isSymbolicLink() || !ls.isFile() || ls.size > maxBytes) {
    throw new Error('Refusing symlink, non-regular, or oversized file.');
  }
  const fd = fs.openSync(filePath, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
  try {
    const st = fs.fstatSync(fd);
    if (!st.isFile() || st.size > maxBytes) {
      throw new Error('Refusing non-regular or oversized file after open.');
    }
    return fs.readFileSync(fd, 'utf8');
  } finally {
    try { fs.closeSync(fd); } catch (_) {}
  }
}

function assertAllowedTokenUri(rawUri) {
  let parsed;
  try {
    parsed = new URL(String(rawUri || OAUTH_TOKEN_URL).trim());
  } catch (_) {
    throw new Error('Invalid Vertex OAuth2 token_uri.');
  }
  if (parsed.protocol !== 'https:') {
    throw new Error('Vertex OAuth2 token_uri must use https://.');
  }
  if (parsed.username || parsed.password) {
    throw new Error('Vertex OAuth2 token_uri must not contain embedded credentials.');
  }
  if (parsed.port && parsed.port !== '443') {
    throw new Error('Vertex OAuth2 token_uri must use default HTTPS port 443.');
  }
  const host = parsed.hostname.toLowerCase().replace(/\.+$/, '');
  if (!ALLOWED_OAUTH_TOKEN_HOSTS.has(host)) {
    throw new Error(`Refusing untrusted Vertex OAuth2 token_uri host: ${host}`);
  }
  return parsed.toString();
}

async function readBoundedResponseText(res, maxBytes) {
  const contentLen = res && res.headers && typeof res.headers.get === 'function'
    ? Number(res.headers.get('content-length') || 0)
    : 0;
  if (Number.isFinite(contentLen) && contentLen > maxBytes) {
    throw new Error(`Vertex HTTP response exceeded ${maxBytes} byte limit.`);
  }
  if (res && res.body && typeof res.body.getReader === 'function') {
    const reader = res.body.getReader();
    const chunks = [];
    let total = 0;
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const piece = Buffer.from(value);
        total += piece.length;
        if (total > maxBytes) {
          try { await reader.cancel(); } catch (_) {}
          throw new Error(`Vertex HTTP response exceeded ${maxBytes} byte limit.`);
        }
        chunks.push(piece);
      }
    } finally {
      try { reader.releaseLock(); } catch (_) {}
    }
    return Buffer.concat(chunks, total).toString('utf8');
  }
  const raw = res && typeof res.text === 'function'
    ? await res.text()
    : (res && typeof res.json === 'function' ? JSON.stringify(await res.json()) : '');
  if (Buffer.byteLength(String(raw || ''), 'utf8') > maxBytes) {
    throw new Error(`Vertex HTTP response exceeded ${maxBytes} byte limit.`);
  }
  return String(raw || '');
}
const GLOBAL_ONLY_TTS_MODELS = new Set(['gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts']);
const DEFAULT_PACE_DIR = path.join(os.tmpdir(), 'alloflow-vertex-tts-pace');
const STALE_PACE_LOCK_MS = 90000;

const LANG_NAMES = {
  en: 'English', es: 'Spanish', fr: 'French', pt: 'Portuguese', ar: 'Arabic', fa: 'Persian',
  so: 'Somali', km: 'Khmer', vi: 'Vietnamese', ln: 'Lingala', rw: 'Kinyarwanda', ach: 'Acholi',
};

let cachedToken = { accessToken: '', expiresAtMs: 0, clientEmail: '' };

function sleepMs(ms, signal) {
  const wait = Math.max(0, Math.floor(Number(ms) || 0));
  if (wait === 0) return Promise.resolve();
  return new Promise((resolve, reject) => {
    if (signal && signal.aborted) return reject(signal.reason || new Error('Vertex TTS cancelled.'));
    const timer = setTimeout(() => {
      if (signal) signal.removeEventListener('abort', onAbort);
      resolve();
    }, wait);
    // Keep timer ref'd: standalone CLI scripts awaiting pace/backoff may have no other open handle.
    const onAbort = () => {
      clearTimeout(timer);
      reject(signal.reason || new Error('Vertex TTS cancelled.'));
    };
    if (signal) signal.addEventListener('abort', onAbort, { once: true });
  });
}

function isPidAlive(pid) {
  const n = Number(pid);
  if (!Number.isSafeInteger(n) || n <= 0) return false;
  try {
    process.kill(n, 0);
    return true;
  } catch (err) {
    return Boolean(err && err.code === 'EPERM');
  }
}

function readBoundedServiceAccountJson(filePath) {
  const ls = fs.lstatSync(filePath);
  if (ls.isSymbolicLink() || !ls.isFile() || ls.size < 200 || ls.size > 32768) {
    throw new Error('Service account key must be a regular non-symlink JSON file (200B-32KB).');
  }
  const fd = fs.openSync(filePath, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
  try {
    const st = fs.fstatSync(fd);
    if (!st.isFile() || st.size < 200 || st.size > 32768) {
      throw new Error('Service account key failed post-open size/type validation.');
    }
    return JSON.parse(fs.readFileSync(fd, 'utf8'), (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v);
  } finally {
    try { fs.closeSync(fd); } catch (_) {}
  }
}

function resolveVertexLocation(model, location, strictLocation = false) {
  const m = String(model || 'gemini-3.8-flash-tts').trim();
  const loc = String(location || 'global').trim() || 'global';
  if (GLOBAL_ONLY_TTS_MODELS.has(m) && loc !== 'global') {
    if (strictLocation) {
      throw new Error(`Vertex TTS model ${m} requires location "global" (got "${loc}"; regional endpoints return HTTP 404).`);
    }
    return 'global';
  }
  return loc;
}

function parseRetryAfterMs(headers) {
  if (!headers || typeof headers.get !== 'function') return null;
  const raw = headers.get('retry-after');
  if (!raw) return null;
  const sec = Number(raw);
  if (Number.isFinite(sec) && sec >= 0) return Math.min(60000, Math.round(sec * 1000));
  const at = Date.parse(raw);
  if (Number.isFinite(at)) return Math.max(0, Math.min(60000, at - Date.now()));
  return null;
}

// Cross-process pacing lockfile so >2 parallel synthesis workers share one smooth call cadence
// and propagate HTTP 429 cooldown windows instead of hammering Vertex AI simultaneously.
async function withVertexTtsPaceSlot(fn, opts = {}) {
  if (opts.pace === false) return fn({ recordCooldown: () => {} });
  const paceDir = String(opts.paceDir || process.env.ALLOFLOW_VERTEX_TTS_PACE_DIR || DEFAULT_PACE_DIR);
  const envMin = Number(process.env.ALLOFLOW_VERTEX_TTS_MIN_INTERVAL_MS);
  const minIntervalMs = Number.isFinite(Number(opts.minIntervalMs))
    ? Math.max(0, Number(opts.minIntervalMs))
    : (Number.isFinite(envMin) && envMin >= 0 ? envMin : 1200);
  const lockTimeoutMs = Number.isFinite(Number(opts.lockTimeoutMs)) ? Math.max(1000, Number(opts.lockTimeoutMs)) : 90000;
  const signal = opts.signal || null;

  fs.mkdirSync(paceDir, { recursive: true });
  const lockPath = path.join(paceDir, 'pace.lock');
  const statePath = path.join(paceDir, 'pace-state.json');

  const readNextAllowed = () => {
    try {
      const parsed = JSON.parse(readSmallUtf8NoFollow(statePath), safeJsonReviver);
      return Number.isFinite(Number(parsed && parsed.nextAllowedAtMs)) ? Number(parsed.nextAllowedAtMs) : 0;
    } catch (_) { return 0; }
  };
  const writeNextAllowed = (ts) => {
    const tmp = `${statePath}.${process.pid}.${Date.now()}.${crypto.randomBytes(6).toString('hex')}.tmp`;
    let renamed = false;
    try {
      const fd = fs.openSync(tmp, fs.constants.O_WRONLY | fs.constants.O_CREAT | fs.constants.O_EXCL | (fs.constants.O_NOFOLLOW || 0), 0o600);
      try {
        fs.writeSync(fd, JSON.stringify({ nextAllowedAtMs: ts, updatedAt: new Date().toISOString(), pid: process.pid }));
        fs.fsyncSync(fd);
      } finally {
        fs.closeSync(fd);
      }
      fs.renameSync(tmp, statePath);
      renamed = true;
    } catch (_) {
      // non-fatal pace hint write failure
    } finally {
      if (!renamed) {
        try { fs.unlinkSync(tmp); } catch (_) {}
      }
    }
  };

  let lockFd = null;
  const deadline = Date.now() + lockTimeoutMs;
  while (lockFd === null) {
    if (signal && signal.aborted) throw signal.reason || new Error('Vertex TTS cancelled.');
    try {
      lockFd = fs.openSync(lockPath, fs.constants.O_CREAT | fs.constants.O_EXCL | fs.constants.O_WRONLY | (fs.constants.O_NOFOLLOW || 0), 0o600);
      fs.writeSync(lockFd, JSON.stringify({ pid: process.pid, acquiredAt: Date.now() }));
      fs.fsyncSync(lockFd);
    } catch (err) {
      if (!err || err.code !== 'EEXIST') throw err;
      let stale = false;
      try {
        const st = fs.lstatSync(lockPath);
        if (st.isSymbolicLink() || !st.isFile()) {
          throw new Error('Refusing symlink or non-regular Vertex TTS pace lock.');
        }
        let holderPid = null;
        try { holderPid = JSON.parse(readSmallUtf8NoFollow(lockPath), safeJsonReviver).pid; } catch (_) {}
        if ((Date.now() - st.mtimeMs) > STALE_PACE_LOCK_MS || (holderPid && !isPidAlive(holderPid))) {
          stale = true;
        }
      } catch (e2) {
        if (e2 && e2.code === 'ENOENT') continue;
        if (e2 && /Refusing symlink/.test(String(e2.message || ''))) throw e2;
      }
      if (stale) {
        try { fs.unlinkSync(lockPath); } catch (_) {}
        continue;
      }
      if (Date.now() >= deadline) {
        throw new Error('Timed out waiting for cross-process Vertex TTS pacing slot.');
      }
      await sleepMs(60 + Math.floor(Math.random() * 60), signal);
    }
  }

  let released = false;
  const release = () => {
    if (released) return;
    released = true;
    try { if (lockFd !== null) fs.closeSync(lockFd); } catch (_) {}
    try { fs.unlinkSync(lockPath); } catch (_) {}
  };

  try {
    const waitMs = readNextAllowed() - Date.now();
    if (waitMs > 0) await sleepMs(waitMs, signal);
    // Reserve the next slot before releasing the lock so sibling workers stagger smoothly
    // while our HTTP synthesis runs in flight.
    writeNextAllowed(Date.now() + minIntervalMs);
  } finally {
    release();
  }

  return fn({
    recordCooldown: (ms) => {
      const until = Date.now() + Math.max(0, Math.min(60000, Number(ms) || 0));
      const cur = readNextAllowed();
      if (until > cur) writeNextAllowed(until);
    },
  });
}

function base64Url(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(String(input), 'utf8');
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function isServiceAccountFile(filePath) {
  try {
    if (!fs.existsSync(filePath)) return false;
    const obj = readBoundedServiceAccountJson(filePath);
    return obj && obj.type === 'service_account' && typeof obj.private_key === 'string' && typeof obj.client_email === 'string' && typeof obj.project_id === 'string';
  } catch (_) {
    return false;
  }
}

function findServiceAccountPath(explicitPath) {
  const direct = [
    explicitPath || '',
    process.env.GOOGLE_APPLICATION_CREDENTIALS || '',
    path.join(os.homedir(), '.alloflow', 'vertex-sa.json'),
    path.join(os.homedir(), 'OneDrive', 'Desktop', 'vertex-sa.json'),
  ].filter(Boolean);
  for (const p of direct) {
    if (isServiceAccountFile(p)) return p;
  }
  // Scan Downloads and Desktop for the most recently downloaded GCP service account JSON
  const scanDirs = [
    path.join(os.homedir(), 'Downloads'),
    path.join(os.homedir(), 'OneDrive', 'Desktop'),
    path.join(os.homedir(), 'Desktop'),
  ];
  const matches = [];
  for (const dir of scanDirs) {
    if (!fs.existsSync(dir)) continue;
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (!ent.isFile() || !ent.name.toLowerCase().endsWith('.json')) continue;
      const full = path.join(dir, ent.name);
      if (isServiceAccountFile(full)) {
        try {
          const ls = fs.lstatSync(full);
          if (!ls.isSymbolicLink() && ls.isFile()) matches.push({ full, mtimeMs: ls.mtimeMs });
        } catch (_) {}
      }
    }
  }
  matches.sort((a, b) => b.mtimeMs - a.mtimeMs);
  return matches.length ? matches[0].full : '';
}

function loadServiceAccount(explicitPath) {
  const filePath = findServiceAccountPath(explicitPath);
  if (!filePath) {
    throw new Error('No GCP Service Account JSON key found. Save it to ~/.alloflow/vertex-sa.json or set GOOGLE_APPLICATION_CREDENTIALS.');
  }
  const sa = readBoundedServiceAccountJson(filePath);
  return { filePath, projectId: sa.project_id, clientEmail: sa.client_email, privateKey: sa.private_key, tokenUri: sa.token_uri || OAUTH_TOKEN_URL };
}

async function getAccessToken(sa, fetchImpl = globalThis.fetch) {
  const now = Date.now();
  if (cachedToken.accessToken && cachedToken.clientEmail === sa.clientEmail && now < cachedToken.expiresAtMs - 120000) {
    return cachedToken.accessToken;
  }
  const iat = Math.floor(now / 1000);
  const exp = iat + 3600;
  const header = base64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const safeTokenUri = assertAllowedTokenUri(sa.tokenUri);
  const claim = base64Url(JSON.stringify({
    iss: sa.clientEmail,
    scope: VERTEX_SCOPE,
    aud: safeTokenUri,
    iat,
    exp,
  }));
  const signingInput = `${header}.${claim}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(signingInput);
  signer.end();
  const sig = base64Url(signer.sign(sa.privateKey));
  const assertion = `${signingInput}.${sig}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new Error('Vertex OAuth2 token exchange timed out')), 20000);
  if (timer.unref) timer.unref();
  let res;
  let data = {};
  try {
    res = await fetchImpl(safeTokenUri, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `grant_type=${encodeURIComponent('urn:ietf:params:oauth:grant-type:jwt-bearer')}&assertion=${encodeURIComponent(assertion)}`,
      redirect: 'error',
      credentials: 'omit',
      signal: controller.signal,
    });
    const rawText = await readBoundedResponseText(res, MAX_OAUTH_RESPONSE_BYTES);
    try { data = rawText ? (JSON.parse(rawText, safeJsonReviver) || {}) : {}; } catch (_) { data = {}; }
  } finally {
    clearTimeout(timer);
  }
  if (!res.ok || !data.access_token) {
    throw new Error(`Vertex OAuth2 token exchange failed (HTTP ${res.status}): ${data.error_description || data.error || 'unknown error'}`);
  }
  cachedToken = {
    accessToken: data.access_token,
    expiresAtMs: now + (Number(data.expires_in) || 3600) * 1000,
    clientEmail: sa.clientEmail,
  };
  return cachedToken.accessToken;
}

function buildVertexEndpoint(projectId, location, model, apiVersion = 'v1beta1', opts = {}) {
  const loc = resolveVertexLocation(model, location, opts && opts.strictLocation === true);
  const ver = String(apiVersion || 'v1beta1').trim();
  const host = loc === 'global' ? 'aiplatform.googleapis.com' : `${loc}-aiplatform.googleapis.com`;
  return `https://${host}/${encodeURIComponent(ver)}/projects/${encodeURIComponent(projectId)}/locations/${encodeURIComponent(loc)}/publishers/google/models/${encodeURIComponent(model)}:generateContent`;
}

async function synthesizeVertexGeminiTtsWav({
  text,
  model = 'gemini-3.8-flash-tts',
  voice = 'Kore',
  style = '',
  languageHint = '',
  location = 'global',
  strictLocation = false,
  apiVersion = 'v1beta1',
  serviceAccountPath = '',
  containsStudentRecords = false,
  timeoutMs = 60000,
  maxRetries = 4,
  baseRetryMs = 1500,
  pace = true,
  paceDir = '',
  minIntervalMs = undefined,
  signal = null,
  fetchImpl = globalThis.fetch,
} = {}) {
  GeminiTts.assertCloudTtsPermitted({ containsStudentRecords });
  const clean = String(text || '').trim();
  if (!clean) throw new Error('synthesizeVertexGeminiTtsWav requires non-empty text.');

  const resolvedLocation = resolveVertexLocation(model, location, strictLocation);
  const sa = loadServiceAccount(serviceAccountPath);
  const token = await getAccessToken(sa, fetchImpl);
  const url = buildVertexEndpoint(sa.projectId, resolvedLocation, model, apiVersion, { strictLocation });

  const langLabel = languageHint ? (LANG_NAMES[String(languageHint).toLowerCase().split(/[-_]/)[0]] || languageHint) : '';
  const retryLimit = Number.isInteger(maxRetries) ? Math.max(0, Math.min(8, maxRetries)) : 4;
  const retryBase = Number.isFinite(Number(baseRetryMs)) ? Math.max(10, Number(baseRetryMs)) : 1500;

  async function callOnceWithRetry(promptText) {
    let lastErr = null;
    for (let attempt = 0; attempt <= retryLimit; attempt += 1) {
      if (signal && signal.aborted) throw signal.reason || new Error('Vertex TTS cancelled.');
      try {
        return await withVertexTtsPaceSlot(async ({ recordCooldown }) => {
          const body = {
            contents: [{ role: 'user', parts: [{ text: promptText }] }],
            generationConfig: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: voice },
                },
              },
            },
          };
          const controller = new AbortController();
          const onExtAbort = () => controller.abort(signal.reason);
          if (signal) {
            if (signal.aborted) controller.abort(signal.reason);
            else signal.addEventListener('abort', onExtAbort, { once: true });
          }
          const timer = setTimeout(() => controller.abort(new Error('Vertex Gemini TTS timed out')), timeoutMs);
          if (timer.unref) timer.unref();
          try {
            const res = await fetchImpl(url, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify(body),
              redirect: 'error',
              credentials: 'omit',
              signal: controller.signal,
            });
            const raw = await readBoundedResponseText(res, MAX_VERTEX_TTS_RESPONSE_BYTES);
            let data = null;
            try { data = raw ? JSON.parse(raw, safeJsonReviver) : null; } catch (_) {}
            if (!res.ok) {
              const msg = (data && data.error && data.error.message) || raw.slice(0, 300) || `HTTP ${res.status}`;
              const err = new Error(`Vertex Gemini TTS failed (HTTP ${res.status}): ${msg}`);
              err.status = res.status;
              err.retryAfterMs = parseRetryAfterMs(res.headers);
              if (res.status === 429 || res.status === 503) {
                const cool = err.retryAfterMs != null ? err.retryAfterMs : Math.min(30000, retryBase * Math.pow(2, attempt));
                recordCooldown(cool);
              }
              throw err;
            }
            const parts = (data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];
            const audioPart = parts.find((p) => p && p.inlineData && typeof p.inlineData.data === 'string' && p.inlineData.data);
            if (!audioPart) {
              const err = new Error('Vertex Gemini TTS returned no audio inlineData.');
              err.code = 'NO_AUDIO';
              throw err;
            }
            let bytes = Buffer.from(audioPart.inlineData.data, 'base64');
            const mimeType = String(audioPart.inlineData.mimeType || 'audio/L16;rate=24000');
            if (bytes.length >= 4 && bytes.toString('ascii', 0, 4) !== 'RIFF') {
              const rm = /rate=(\d{4,6})/i.exec(mimeType);
              const rate = rm ? Number(rm[1]) : 24000;
              bytes = GeminiTts.wrapPcm16MonoToWav(bytes, rate);
            }
            return bytes;
          } finally {
            clearTimeout(timer);
            if (signal) signal.removeEventListener('abort', onExtAbort);
          }
        }, { pace, paceDir, minIntervalMs, signal });
      } catch (err) {
        lastErr = err;
        const status = err && err.status;
        const retryable = status === 429 || status === 500 || status === 502 || status === 503 || status === 504;
        if (!retryable || attempt >= retryLimit) throw err;
        const jitter = Math.floor(Math.random() * Math.max(50, Math.round(retryBase * 0.4)));
        const backoff = err.retryAfterMs != null
          ? err.retryAfterMs + jitter
          : Math.min(60000, retryBase * Math.pow(2, attempt) + jitter);
        await sleepMs(backoff, signal);
      }
    }
    throw lastErr || new Error('Vertex Gemini TTS failed.');
  }

  // Send clean verbatim text first (avoids directive bleed); if NO_AUDIO on tiny clips, retry with explicit read-aloud framing
  let bytes;
  try {
    bytes = await callOnceWithRetry(clean);
  } catch (err) {
    if (err && err.code === 'NO_AUDIO') {
      const framed = `Read aloud clearly${langLabel ? ` in ${langLabel}` : ''}, speaking only these exact words: ${clean}`;
      bytes = await callOnceWithRetry(framed);
    } else {
      throw err;
    }
  }
  return {
    provider: 'vertex-gemini',
    projectId: sa.projectId,
    location: resolvedLocation,
    model,
    voice,
    mimeType: 'audio/wav',
    bytes,
  };
}

// 1-call-per-track synthesizer: batches narration segments into the minimum number of
// paced Vertex TTS requests (1 call whenever total text fits within maxCharsPerCall)
// and stitches chunks cleanly into a single mono PCM16 WAV when a long track must split.
async function synthesizeVertexGeminiTrackWav({
  segments,
  text,
  maxCharsPerCall = 3500,
  pauseMs = 240,
  ...opts
} = {}) {
  GeminiTts.assertCloudTtsPermitted({ containsStudentRecords: opts.containsStudentRecords === true });
  const rawSegments = Array.isArray(segments)
    ? segments.map((s) => String(typeof s === 'string' ? s : (s && s.text) || '').trim()).filter(Boolean)
    : [String(text || '').trim()].filter(Boolean);
  if (!rawSegments.length) {
    throw new Error('synthesizeVertexGeminiTrackWav requires non-empty segments or text.');
  }
  const budget = Math.max(200, Math.min(8000, Number(maxCharsPerCall) || 3500));
  const chunks = [];
  let current = '';
  for (const seg of rawSegments) {
    if (!current) {
      current = seg;
    } else if ((current.length + 2 + seg.length) <= budget) {
      current += '\n\n' + seg;
    } else {
      chunks.push(current);
      current = seg;
    }
  }
  if (current) chunks.push(current);

  if (chunks.length === 1) {
    const res = await synthesizeVertexGeminiTtsWav({ ...opts, text: chunks[0] });
    return { ...res, apiCalls: 1, segmentCount: rawSegments.length };
  }

  const gapMs = Number.isFinite(Number(pauseMs)) ? Math.max(0, Math.min(2000, Number(pauseMs))) : 240;
  const pcmParts = [];
  let sampleRate = 24000;
  let totalBytes = 0;
  let meta = null;
  for (let i = 0; i < chunks.length; i += 1) {
    const res = await synthesizeVertexGeminiTtsWav({ ...opts, text: chunks[i] });
    meta = res;
    const { pcmData, sampleRate: sr } = GeminiTts.extractPcm16FromWav(res.bytes);
    if (i === 0) sampleRate = sr;
    else if (sr !== sampleRate) throw new Error(`Vertex track sample rate mismatch (${sr} vs ${sampleRate}).`);
    pcmParts.push(pcmData);
    totalBytes += pcmData.length;
    if (i < chunks.length - 1 && gapMs > 0) {
      const silenceBytes = Math.round((sampleRate * gapMs) / 1000) * 2;
      pcmParts.push(Buffer.alloc(silenceBytes, 0));
      totalBytes += silenceBytes;
    }
  }
  const bytes = GeminiTts.wrapPcm16MonoToWav(Buffer.concat(pcmParts, totalBytes), sampleRate);
  return {
    ...(meta || {}),
    bytes,
    mimeType: 'audio/wav',
    apiCalls: chunks.length,
    segmentCount: rawSegments.length,
  };
}

module.exports = {
  GLOBAL_ONLY_TTS_MODELS,
  assertAllowedTokenUri,
  resolveVertexLocation,
  withVertexTtsPaceSlot,
  findServiceAccountPath,
  loadServiceAccount,
  getAccessToken,
  buildVertexEndpoint,
  synthesizeVertexGeminiTtsWav,
  synthesizeVertexGeminiTrackWav,
};
