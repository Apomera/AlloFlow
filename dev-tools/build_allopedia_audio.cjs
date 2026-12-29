#!/usr/bin/env node
'use strict';

/**
 * AlloPedia K–3 — Build-Time Studio Multilingual Audio Generator & Verifier
 *
 * Generates 624 compact, loudness-normalized mono MP3 read-aloud clips
 * (all 104 K–3 articles × all 6 PPS languages: en, es, fr, pt, ar via
 * Google Cloud TTS Chirp3-HD, plus Somali `so` via Vertex AI Gemini TTS
 * `gemini-3.8-flash-tts` for 100% 6-language studio audio parity)
 * into `allopedia_audio/`, writes `allopedia_audio/manifest.json` with
 * SHA-256 integrity hashes, and mirrors deliverables 3-way into
 * `desktop/web-app/public/allopedia_audio/` and
 * `desktop/web-app/build/allopedia_audio/` via `dev-tools/mirror_deliverables.cjs`.
 *
 * Security invariants:
 * - Reads GCP Service Account JSON strictly at runtime from
 *   `process.env.GOOGLE_APPLICATION_CREDENTIALS` or `~/.alloflow/vertex-sa.json`.
 * - Never copies, logs, embeds, or persists private keys, JWTs, project IDs,
 *   local paths, or tokens.
 * - `--check` mode performs zero network/API calls and needs no credentials.
 *
 * Usage:
 *   node dev-tools/build_allopedia_audio.cjs                  # generate missing/changed + mirror
 *   node dev-tools/build_allopedia_audio.cjs --check          # offline verify 624 MP3s + manifest + 3-way mirror parity
 *   node dev-tools/build_allopedia_audio.cjs --mirror         # mirror allopedia_audio/ 3-way without synthesizing
 *   node dev-tools/build_allopedia_audio.cjs --force          # regenerate all 624 clips
 *   node dev-tools/build_allopedia_audio.cjs --concurrency 3  # set parallel synthesis workers (1-8)
 *   node dev-tools/build_allopedia_audio.cjs --no-mirror      # skip mirroring to desktop/
 */

const crypto = require('node:crypto');
const dns = require('node:dns');
const fs = require('node:fs');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');
const execFileAsync = promisify(execFile);

// Avoid Windows/Node 20+ Happy Eyeballs IPv6 ETIMEDOUT against Google APIs.
try { dns.setDefaultResultOrder('ipv4first'); } catch (_) {}
try { if (typeof net.setDefaultAutoSelectFamily === 'function') net.setDefaultAutoSelectFamily(false); } catch (_) {}

const ROOT = path.resolve(__dirname, '..');
const SOURCE_DIR = path.join(ROOT, 'allopedia');
const AUDIO_DIR = path.join(ROOT, 'allopedia_audio');
const MANIFEST_PATH = path.join(AUDIO_DIR, 'manifest.json');
const PUBLIC_MIRROR_DIR = path.join(ROOT, 'desktop', 'web-app', 'public', 'allopedia_audio');
const BUILD_MIRROR_DIR = path.join(ROOT, 'desktop', 'web-app', 'build', 'allopedia_audio');
const APP_BUILD_MIRROR_DIR = path.join(ROOT, 'desktop', 'app-build', 'allopedia_audio');

const TTS_API_BASE = 'https://texttospeech.googleapis.com/v1';
const VERTEX_API_VERSION = 'v1beta1';
const VERTEX_LOCATION = 'global';
const VERTEX_TTS_MODEL = 'gemini-3.8-flash-tts';
const BITRATE = '32k';
const SAMPLE_RATE = 24000;
const LOUDNORM_FILTER = 'loudnorm=I=-16:TP=-1.5:LRA=11';
const MIN_MP3_BYTES = 1025; // strictly > 1 KB
const CONCURRENCY = 6;

const OAUTH_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const ALLOWED_OAUTH_HOSTS = new Set(['oauth2.googleapis.com', 'www.googleapis.com']);
const CLOUD_TTS_SCOPE = 'https://www.googleapis.com/auth/cloud-platform';
const DEFAULT_SA_PATHS = [
  path.join(os.homedir(), '.alloflow', 'vertex-sa.json'),
];

// All 104 K–3 articles across all 7 AlloPedia categories (100% PebbleGo studio audio parity).
const ALL_ARTICLE_IDS = Object.freeze(
  Object.keys(JSON.parse(fs.readFileSync(path.join(SOURCE_DIR, 'index.json'), 'utf8')))
);
// Retained as alias for backward compatibility with scripts/tests importing CORE_ARTICLE_IDS.
const CORE_ARTICLE_IDS = ALL_ARTICLE_IDS;

// Multilingual studio TTS mapping across all 6 PPS languages:
// - en, es, fr, pt, ar: Google Cloud TTS Chirp3-HD
// - so (Somali): Vertex AI Gemini TTS (gemini-3.8-flash-tts)
const LANGUAGE_TTS_CONFIG = Object.freeze({
  en: { provider: 'google-cloud-tts', languageCode: 'en-US', tier: 'Chirp3-HD', fallbacks: ['en-US-Neural2-F', 'en-US-Wavenet-F', 'en-US-Standard-F'] },
  es: { provider: 'google-cloud-tts', languageCode: 'es-US', tier: 'Chirp3-HD', fallbacks: ['es-US-Neural2-A', 'es-US-Wavenet-A', 'es-US-Standard-A'] },
  fr: { provider: 'google-cloud-tts', languageCode: 'fr-FR', tier: 'Chirp3-HD', fallbacks: ['fr-FR-Neural2-A', 'fr-FR-Wavenet-A', 'fr-FR-Standard-A'] },
  pt: { provider: 'google-cloud-tts', languageCode: 'pt-BR', tier: 'Chirp3-HD', fallbacks: ['pt-BR-Neural2-A', 'pt-BR-Wavenet-A', 'pt-BR-Standard-A'] },
  ar: { provider: 'google-cloud-tts', languageCode: 'ar-XA', tier: 'Chirp3-HD', fallbacks: ['ar-XA-Wavenet-A', 'ar-XA-Standard-A'] },
  so: { provider: 'vertex-gemini', languageCode: 'so-SO', model: VERTEX_TTS_MODEL, tier: 'Gemini-3.8-Flash-TTS', fallbacks: [] },
});

const SUPPORTED_LANGS = Object.freeze(Object.keys(LANGUAGE_TTS_CONFIG));
const UNSUPPORTED_LANGS = Object.freeze({});

// Warm, clear narrator casting by category across Chirp3-HD (en/es/fr/pt/ar) and Gemini 3.8 Flash TTS (so).
const CATEGORY_VOICE_ACTOR = Object.freeze({
  maine: 'Leda',
  animals: 'Aoede',
  science: 'Puck',
  'earth-space': 'Orus',
  biographies: 'Kore',
  communities: 'Zephyr',
  health: 'Leda',
});

const EXPECTED_CLIP_COUNT = ALL_ARTICLE_IDS.length * SUPPORTED_LANGS.length; // 104 × 6 = 624

function sha256Hex(data) {
  return crypto.createHash('sha256').update(data).digest('hex');
}

function sha256File(filePath) {
  return sha256Hex(fs.readFileSync(filePath));
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, Math.max(0, ms)));
}

function base64Url(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(String(input), 'utf8');
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function writeAtomic(targetPath, data) {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  const tmp = `${targetPath}.${process.pid}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  try {
    fs.writeFileSync(tmp, data);
    fs.renameSync(tmp, targetPath);
  } catch (err) {
    try { fs.unlinkSync(tmp); } catch (_) {}
    throw err;
  }
}

function isValidMp3Buffer(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < MIN_MP3_BYTES) return false;
  // MPEG audio frame sync (11 set bits: 0xFF followed by 0xE0..0xFF)
  if (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0) return true;
  // Or ID3v2 header followed by audio bytes
  if (buf.length > 10 && buf.toString('ascii', 0, 3) === 'ID3') return true;
  return false;
}

function wrapPcm16MonoToWav(pcmBytes, sampleRate = 24000) {
  let pcm = Buffer.isBuffer(pcmBytes) ? pcmBytes : Buffer.from(pcmBytes || []);
  if (pcm.length % 2 === 1) pcm = pcm.subarray(0, pcm.length - 1);
  const rate = Number.isFinite(sampleRate) && sampleRate > 0 ? Math.round(sampleRate) : 24000;
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(pcm.length + 36, 4);
  header.write('WAVEfmt ', 8);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(1, 22); // mono
  header.writeUInt32LE(rate, 24);
  header.writeUInt32LE(rate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}

function computeSourceHash(clip) {
  if (clip.provider === 'vertex-gemini') {
    return sha256Hex([
      'vertex-gemini-tts-v1beta1',
      clip.model || VERTEX_TTS_MODEL,
      clip.languageCode,
      clip.voice,
      BITRATE,
      String(SAMPLE_RATE),
      LOUDNORM_FILTER,
      clip.text,
    ].join('\n'));
  }
  return sha256Hex([
    'google-cloud-tts-v1',
    clip.languageCode,
    clip.voice,
    BITRATE,
    String(SAMPLE_RATE),
    LOUDNORM_FILTER,
    clip.text,
  ].join('\n'));
}

function buildNarrationText(article) {
  const title = String(article.title || '').trim().replace(/[.!?؟]+$/u, '');
  const body = String((article.tabs && article.tabs[0]) || '').trim();
  if (!title || !body) {
    throw new Error('Missing title or overview text for narration');
  }
  return `${title}. ${body}`;
}

function buildClipCatalog() {
  const index = JSON.parse(fs.readFileSync(path.join(SOURCE_DIR, 'index.json'), 'utf8'));
  const editions = {};
  for (const lang of SUPPORTED_LANGS) {
    editions[lang] = JSON.parse(fs.readFileSync(path.join(SOURCE_DIR, `${lang}.json`), 'utf8'));
  }

  const clips = [];
  const seenIds = new Set();

  for (const articleId of ALL_ARTICLE_IDS) {
    const meta = index[articleId];
    if (!meta) {
      throw new Error(`Article not found in allopedia/index.json: ${articleId}`);
    }
    const actor = CATEGORY_VOICE_ACTOR[meta.category] || 'Leda';
    for (const lang of SUPPORTED_LANGS) {
      const cfg = LANGUAGE_TTS_CONFIG[lang];
      const article = editions[lang][articleId];
      if (!article) {
        throw new Error(`Missing ${lang} edition for article: ${articleId}`);
      }
      const audioId = `${articleId}-${lang}`;
      if (seenIds.has(audioId)) {
        throw new Error(`Duplicate audioId in catalog: ${audioId}`);
      }
      seenIds.add(audioId);
      const voice = `${cfg.languageCode}-${cfg.tier}-${actor}`;
      const text = buildNarrationText(article);
      const clip = {
        audioId,
        file: `${audioId}.mp3`,
        articleId,
        category: meta.category,
        lang,
        provider: cfg.provider,
        model: cfg.model || '',
        languageCode: cfg.languageCode,
        voiceActor: actor,
        voice,
        fallbacks: cfg.fallbacks,
        text,
        textSha256: sha256Hex(text),
      };
      clip.sourceHash = computeSourceHash(clip);
      clips.push(clip);
    }
  }

  if (clips.length !== EXPECTED_CLIP_COUNT) {
    throw new Error(`Expected ${EXPECTED_CLIP_COUNT} clips, got ${clips.length}.`);
  }
  return clips;
}

function loadServiceAccount() {
  const candidates = [
    process.env.GOOGLE_APPLICATION_CREDENTIALS || '',
    ...DEFAULT_SA_PATHS,
  ].filter(Boolean);

  for (const filePath of candidates) {
    if (!fs.existsSync(filePath)) continue;
    const ls = fs.lstatSync(filePath);
    if (ls.isSymbolicLink() || !ls.isFile() || ls.size < 200 || ls.size > 32768) {
      continue;
    }
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    if (
      parsed &&
      parsed.type === 'service_account' &&
      typeof parsed.project_id === 'string' &&
      typeof parsed.client_email === 'string' &&
      typeof parsed.private_key === 'string'
    ) {
      return {
        projectId: parsed.project_id,
        clientEmail: parsed.client_email,
        privateKey: parsed.private_key,
        tokenUri: parsed.token_uri || OAUTH_TOKEN_URL,
      };
    }
  }
  throw new Error(
    'Authorized GCP service account JSON not found. Set GOOGLE_APPLICATION_CREDENTIALS or place key at ~/.alloflow/vertex-sa.json.'
  );
}

function assertAllowedTokenUri(rawUri) {
  const parsed = new URL(String(rawUri || OAUTH_TOKEN_URL).trim());
  if (parsed.protocol !== 'https:' || (parsed.port && parsed.port !== '443')) {
    throw new Error('OAuth2 token_uri must use HTTPS port 443.');
  }
  const host = parsed.hostname.toLowerCase().replace(/\.+$/, '');
  if (!ALLOWED_OAUTH_HOSTS.has(host)) {
    throw new Error(`Untrusted OAuth2 token_uri host: ${host}`);
  }
  return parsed.toString();
}

let cachedOAuth = { token: '', expiresAtMs: 0, inflight: null };

async function getAccessToken(sa) {
  const now = Date.now();
  if (cachedOAuth.token && now < cachedOAuth.expiresAtMs - 120000) {
    return cachedOAuth.token;
  }
  if (cachedOAuth.inflight) return cachedOAuth.inflight;

  cachedOAuth.inflight = (async () => {
    const iat = Math.floor(Date.now() / 1000);
    const exp = iat + 3600;
    const tokenUri = assertAllowedTokenUri(sa.tokenUri);
    const header = base64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
    const claim = base64Url(JSON.stringify({
      iss: sa.clientEmail,
      scope: CLOUD_TTS_SCOPE,
      aud: tokenUri,
      iat,
      exp,
    }));
    const signingInput = `${header}.${claim}`;
    const signer = crypto.createSign('RSA-SHA256');
    signer.update(signingInput);
    signer.end();
    const assertion = `${signingInput}.${base64Url(signer.sign(sa.privateKey))}`;

    let lastErr = null;
    try {
      for (let attempt = 1; attempt <= 4; attempt += 1) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(new Error('OAuth2 token exchange timed out')), 20000);
        try {
          const res = await fetch(tokenUri, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: `grant_type=${encodeURIComponent('urn:ietf:params:oauth:grant-type:jwt-bearer')}&assertion=${encodeURIComponent(assertion)}`,
            redirect: 'error',
            credentials: 'omit',
            signal: controller.signal,
          });
          const text = await res.text();
          let data = {};
          try { data = text ? JSON.parse(text) : {}; } catch (_) {}
          if (!res.ok || !data.access_token) {
            const err = new Error(`OAuth2 token exchange failed (HTTP ${res.status}): ${data.error_description || data.error || 'unknown error'}`);
            err.status = res.status;
            throw err;
          }
          cachedOAuth.token = data.access_token;
          cachedOAuth.expiresAtMs = Date.now() + (Number(data.expires_in) || 3600) * 1000;
          return cachedOAuth.token;
        } catch (err) {
          lastErr = err;
          const status = err && err.status;
          const retryable = !status || status === 429 || status >= 500;
          if (!retryable || attempt >= 4) throw err;
          await sleep(1000 * Math.pow(2, attempt - 1));
        } finally {
          clearTimeout(timer);
        }
      }
      throw lastErr;
    } finally {
      cachedOAuth.inflight = null;
    }
  })();

  return cachedOAuth.inflight;
}

// Smooth request pacer + shared 429 cooldown so parallel workers never burst quotas.
let pacerNextAllowedMs = 0;
let pacerChain = Promise.resolve();
const MIN_REQUEST_INTERVAL_MS = 320;

function acquirePaceSlot() {
  const prev = pacerChain;
  let release;
  pacerChain = new Promise((r) => { release = r; });
  return prev.then(async () => {
    try {
      const wait = pacerNextAllowedMs - Date.now();
      if (wait > 0) await sleep(wait);
      pacerNextAllowedMs = Math.max(pacerNextAllowedMs, Date.now()) + MIN_REQUEST_INTERVAL_MS;
    } finally {
      release();
    }
  });
}

function recordGlobalCooldown(ms) {
  const until = Date.now() + Math.max(2000, Math.min(60000, Number(ms) || 12000));
  if (until > pacerNextAllowedMs) pacerNextAllowedMs = until;
}

async function fetchAvailableVoiceNames(sa) {
  const token = await getAccessToken(sa);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new Error('Cloud TTS /v1/voices timed out')), 25000);
  try {
    const res = await fetch(`${TTS_API_BASE}/voices`, {
      headers: { Authorization: `Bearer ${token}` },
      redirect: 'error',
      credentials: 'omit',
      signal: controller.signal,
    });
    const data = await res.json();
    if (!res.ok || !Array.isArray(data.voices)) {
      throw new Error(`Cloud TTS /v1/voices failed (HTTP ${res.status})`);
    }
    return new Set(data.voices.map((v) => v && v.name).filter(Boolean));
  } finally {
    clearTimeout(timer);
  }
}

async function synthesizeCloudTtsWav(sa, clip, voiceName) {
  const url = `${TTS_API_BASE}/text:synthesize`;

  async function requestOnce() {
    await acquirePaceSlot();
    const token = await getAccessToken(sa);
    const body = {
      input: { text: clip.text },
      voice: {
        languageCode: clip.languageCode,
        name: voiceName,
      },
      audioConfig: {
        audioEncoding: 'LINEAR16',
        sampleRateHertz: SAMPLE_RATE,
      },
    };
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(new Error('Cloud TTS request timed out')), 45000);
    try {
      const res = await fetch(url, {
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
      const raw = await res.text();
      let data = null;
      try { data = raw ? JSON.parse(raw) : null; } catch (_) {}
      if (!res.ok) {
        const msg = (data && data.error && data.error.message) || raw.slice(0, 300) || `HTTP ${res.status}`;
        const err = new Error(`Cloud TTS synthesize failed (HTTP ${res.status}): ${msg}`);
        err.status = res.status;
        const retryAfter = res.headers.get('retry-after');
        if (retryAfter && Number.isFinite(Number(retryAfter))) {
          err.retryAfterMs = Math.min(60000, Math.round(Number(retryAfter) * 1000));
        }
        throw err;
      }
      if (!data || typeof data.audioContent !== 'string' || !data.audioContent) {
        const err = new Error('Cloud TTS returned empty audioContent.');
        err.code = 'NO_AUDIO';
        throw err;
      }
      let bytes = Buffer.from(data.audioContent, 'base64');
      if (bytes.length >= 4 && bytes.toString('ascii', 0, 4) !== 'RIFF') {
        bytes = wrapPcm16MonoToWav(bytes, SAMPLE_RATE);
      }
      return bytes;
    } finally {
      clearTimeout(timer);
    }
  }

  let lastErr = null;
  for (let attempt = 1; attempt <= 6; attempt += 1) {
    try {
      return await requestOnce();
    } catch (err) {
      lastErr = err;
      const status = err && err.status;
      const msg = String((err && err.message) || err);
      const retryable =
        status === 429 ||
        status === 500 ||
        status === 502 ||
        status === 503 ||
        status === 504 ||
        (err && err.code === 'NO_AUDIO') ||
        /timeout|aborted|ECONNRESET|ETIMEDOUT|EAI_AGAIN|socket|fetch failed|terminated/i.test(msg);
      if (!retryable || attempt >= 6) {
        throw err;
      }
      const jitter = Math.floor(Math.random() * 800);
      const waitMs = err.retryAfterMs != null
        ? err.retryAfterMs + jitter
        : (status === 429
            ? Math.min(45000, Math.round(5000 * Math.pow(1.6, attempt - 1)) + jitter)
            : Math.min(20000, Math.round(1500 * Math.pow(2, attempt - 1)) + jitter));
      if (status === 429 || status === 503) {
        recordGlobalCooldown(waitMs);
      }
      await sleep(waitMs);
    }
  }
  throw lastErr;
}

// Smooth adaptive pacer + shared 429 cooldown for Vertex AI Gemini TTS
// so parallel workers share Vertex AI quota cleanly with sibling builders.
let vertexPacerNextAllowedMs = 0;
let vertexPacerChain = Promise.resolve();
let vertexPaceIntervalMs = 1400;
let vertexConsecutiveOk = 0;

function acquireVertexPaceSlot() {
  const prev = vertexPacerChain;
  let release;
  vertexPacerChain = new Promise((r) => { release = r; });
  return prev.then(async () => {
    try {
      const wait = vertexPacerNextAllowedMs - Date.now();
      if (wait > 0) await sleep(wait);
      vertexPacerNextAllowedMs = Math.max(vertexPacerNextAllowedMs, Date.now()) + vertexPaceIntervalMs;
    } finally {
      release();
    }
  });
}

function recordVertexPacerSuccess() {
  vertexConsecutiveOk += 1;
  if (vertexConsecutiveOk >= 6 && vertexPaceIntervalMs > 900) {
    vertexPaceIntervalMs = Math.max(900, Math.round(vertexPaceIntervalMs * 0.9));
    vertexConsecutiveOk = 0;
  }
}

function recordVertexGlobalCooldown(ms) {
  vertexConsecutiveOk = 0;
  vertexPaceIntervalMs = Math.min(3500, Math.round(vertexPaceIntervalMs * 1.25));
  const until = Date.now() + Math.max(3000, Math.min(60000, Number(ms) || 15000));
  if (until > vertexPacerNextAllowedMs) vertexPacerNextAllowedMs = until;
}

async function synthesizeVertexGeminiWav(sa, clip) {
  const model = clip.model || VERTEX_TTS_MODEL;
  const url = `https://aiplatform.googleapis.com/${encodeURIComponent(VERTEX_API_VERSION)}/projects/${encodeURIComponent(sa.projectId)}/locations/${encodeURIComponent(VERTEX_LOCATION)}/publishers/google/models/${encodeURIComponent(model)}:generateContent`;

  async function requestOnce(promptText) {
    await acquireVertexPaceSlot();
    const token = await getAccessToken(sa);
    const body = {
      contents: [{ role: 'user', parts: [{ text: promptText }] }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: clip.voiceActor },
          },
        },
      },
    };
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(new Error('Vertex Gemini TTS request timed out')), 60000);
    try {
      const res = await fetch(url, {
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
      const raw = await res.text();
      let data = null;
      try { data = raw ? JSON.parse(raw) : null; } catch (_) {}
      if (!res.ok) {
        const msg = (data && data.error && data.error.message) || raw.slice(0, 300) || `HTTP ${res.status}`;
        const err = new Error(`Vertex Gemini TTS failed (HTTP ${res.status}): ${msg}`);
        err.status = res.status;
        const retryAfter = res.headers.get('retry-after');
        if (retryAfter && Number.isFinite(Number(retryAfter))) {
          err.retryAfterMs = Math.min(60000, Math.round(Number(retryAfter) * 1000));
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
        const rate = rm ? Number(rm[1]) : SAMPLE_RATE;
        bytes = wrapPcm16MonoToWav(bytes, rate);
      }
      recordVertexPacerSuccess();
      return bytes;
    } finally {
      clearTimeout(timer);
    }
  }

  let lastErr = null;
  for (let attempt = 1; attempt <= 16; attempt += 1) {
    // Gemini TTS speaks the input text directly in natural Somali without reading English prefixes aloud.
    const promptText = (attempt >= 4 && lastErr && lastErr.code === 'NO_AUDIO')
      ? `${clip.text} `
      : clip.text;
    try {
      return await requestOnce(promptText);
    } catch (err) {
      lastErr = err;
      const status = err && err.status;
      const msg = String((err && err.message) || err);
      const retryable =
        status === 429 ||
        status === 500 ||
        status === 502 ||
        status === 503 ||
        status === 504 ||
        (err && err.code === 'NO_AUDIO') ||
        /timeout|aborted|ECONNRESET|ETIMEDOUT|EAI_AGAIN|socket|fetch failed|terminated/i.test(msg);
      if (!retryable || attempt >= 16) {
        throw err;
      }
      const jitter = Math.floor(Math.random() * 1500);
      const waitMs = err.retryAfterMs != null
        ? err.retryAfterMs + jitter
        : (status === 429
            ? Math.min(60000, Math.round(6000 * Math.pow(1.4, attempt - 1)) + jitter)
            : Math.min(30000, Math.round(2000 * Math.pow(1.8, attempt - 1)) + jitter));
      if (status === 429 || status === 503) {
        recordVertexGlobalCooldown(waitMs);
      }
      await sleep(waitMs);
    }
  }
  throw lastErr;
}

async function encodeNormalizedMp3(wavBuf, tmpDir, audioId) {
  const inWav = path.join(tmpDir, `${audioId}.wav`);
  const outMp3 = path.join(tmpDir, `${audioId}.mp3`);
  fs.writeFileSync(inWav, wavBuf);
  try {
    await execFileAsync(
      'ffmpeg',
      [
        '-y',
        '-loglevel', 'error',
        '-nostdin',
        '-i', inWav,
        '-af', LOUDNORM_FILTER,
        '-map_metadata', '-1',
        '-id3v2_version', '0',
        '-ac', '1',
        '-ar', String(SAMPLE_RATE),
        '-codec:a', 'libmp3lame',
        '-b:a', BITRATE,
        outMp3,
      ],
      { windowsHide: true, maxBuffer: 4 * 1024 * 1024 }
    );
    const mp3Buf = fs.readFileSync(outMp3);
    if (!isValidMp3Buffer(mp3Buf)) {
      throw new Error(`Encoded MP3 failed validity check for ${audioId} (${mp3Buf.length} bytes).`);
    }
    return mp3Buf;
  } finally {
    try { fs.unlinkSync(inWav); } catch (_) {}
    try { fs.unlinkSync(outMp3); } catch (_) {}
  }
}

function readExistingManifest() {
  if (!fs.existsSync(MANIFEST_PATH)) return null;
  try {
    return JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  } catch (_) {
    return null;
  }
}

function buildManifestObject(catalog, clipMetaMap) {
  const clipsObj = {};
  const byArticle = {};
  const categoryCounts = {};
  let totalBytes = 0;
  const voices = new Set();

  for (const clip of catalog) {
    const meta = clipMetaMap.get(clip.audioId);
    if (!meta) continue;
    const actualVoice = meta.voice || clip.voice;
    clipsObj[clip.audioId] = {
      file: clip.file,
      articleId: clip.articleId,
      category: clip.category,
      lang: clip.lang,
      languageCode: clip.languageCode,
      voice: actualVoice,
      textSha256: clip.textSha256,
      sourceHash: meta.sourceHash || clip.sourceHash,
      bytes: meta.bytes,
      sha256: meta.sha256,
    };
    if (!byArticle[clip.articleId]) {
      byArticle[clip.articleId] = [];
      categoryCounts[clip.category] = (categoryCounts[clip.category] || 0) + 1;
    }
    byArticle[clip.articleId].push(clip.lang);
    totalBytes += meta.bytes;
    voices.add(actualVoice);
  }

  return {
    schemaVersion: 1,
    generator: 'dev-tools/build_allopedia_audio.cjs',
    provider: 'google-cloud-tts+vertex-gemini',
    providers: {
      'en,es,fr,pt,ar': 'google-cloud-tts (Chirp3-HD)',
      so: `vertex-gemini (${VERTEX_TTS_MODEL})`,
    },
    voiceTier: 'Chirp3-HD + Gemini-3.8-Flash-TTS',
    audioFormat: {
      codec: 'mp3',
      bitrate: BITRATE,
      channels: 1,
      sampleRateHz: SAMPLE_RATE,
      normalization: LOUDNORM_FILTER,
    },
    generatedAt: new Date().toISOString(),
    supportedLanguages: [...SUPPORTED_LANGS],
    unsupportedLanguages: { ...UNSUPPORTED_LANGS },
    articleIds: [...ALL_ARTICLE_IDS],
    categoryCounts,
    clipCount: Object.keys(clipsObj).length,
    totalBytes,
    voicesUsed: [...voices].sort(),
    byArticle,
    clips: clipsObj,
  };
}

function mirrorAudioDeliverables(catalog) {
  const { mirrorDeliverables } = require(path.join(ROOT, 'dev-tools', 'mirror_deliverables.cjs'));
  const relFiles = [
    ...catalog.map((c) => `allopedia_audio/${c.file}`),
    'allopedia_audio/manifest.json',
  ];
  const copied = mirrorDeliverables(relFiles, { rootDir: ROOT });
  console.log(`Mirrored ${relFiles.length} AlloPedia audio deliverables (${copied.length} destination copies, SHA-256 verified).`);
}

function runCheck(catalog) {
  const errors = [];
  if (!fs.existsSync(AUDIO_DIR)) {
    errors.push(`Missing audio directory: ${AUDIO_DIR}`);
  }
  const manifest = readExistingManifest();
  if (!manifest || !manifest.clips || typeof manifest.clips !== 'object') {
    errors.push(`Missing or invalid manifest: ${MANIFEST_PATH}`);
  }

  const expectedFiles = new Set(['manifest.json']);
  let totalBytes = 0;
  const voices = new Set();

  for (const clip of catalog) {
    expectedFiles.add(clip.file);
    const mp3Path = path.join(AUDIO_DIR, clip.file);
    if (!fs.existsSync(mp3Path)) {
      errors.push(`Missing MP3: allopedia_audio/${clip.file}`);
      continue;
    }
    const buf = fs.readFileSync(mp3Path);
    if (!isValidMp3Buffer(buf)) {
      errors.push(`Invalid or undersized MP3 (<=1 KB or bad header): allopedia_audio/${clip.file} (${buf.length} bytes)`);
      continue;
    }
    totalBytes += buf.length;
    const actualSha = sha256Hex(buf);
    const mEntry = manifest && manifest.clips && manifest.clips[clip.audioId];
    if (!mEntry) {
      errors.push(`Missing manifest entry for ${clip.audioId}`);
    } else {
      voices.add(mEntry.voice || clip.voice);
      if (mEntry.sha256 !== actualSha) {
        errors.push(`SHA-256 mismatch for allopedia_audio/${clip.file}: manifest=${mEntry.sha256} actual=${actualSha}`);
      }
      if (mEntry.bytes !== buf.length) {
        errors.push(`Byte-length mismatch for allopedia_audio/${clip.file}: manifest=${mEntry.bytes} actual=${buf.length}`);
      }
      if (mEntry.sourceHash !== clip.sourceHash) {
        errors.push(`Source hash stale for ${clip.audioId} (article text or voice changed since audio build)`);
      }
    }
  }

  if (manifest && manifest.clips) {
    const manifestKeys = Object.keys(manifest.clips);
    if (manifestKeys.length !== catalog.length) {
      errors.push(`Manifest clip count mismatch: expected ${catalog.length}, got ${manifestKeys.length}`);
    }
    if (manifest.clipCount !== catalog.length) {
      errors.push(`Manifest clipCount field mismatch: expected ${catalog.length}, got ${manifest.clipCount}`);
    }
  }

  if (fs.existsSync(AUDIO_DIR)) {
    for (const ent of fs.readdirSync(AUDIO_DIR)) {
      if (!expectedFiles.has(ent)) {
        errors.push(`Unexpected extra file in allopedia_audio/: ${ent}`);
      }
    }
  }

  // 3-way mirror parity verification: allopedia_audio/ <-> desktop/web-app/public/allopedia_audio/ <-> desktop/web-app/build/allopedia_audio/ (and desktop/app-build/ if present)
  const mirrorTargets = [
    { label: 'desktop/web-app/public/allopedia_audio', dir: PUBLIC_MIRROR_DIR, required: true },
    { label: 'desktop/web-app/build/allopedia_audio', dir: BUILD_MIRROR_DIR, required: fs.existsSync(path.join(ROOT, 'desktop', 'web-app', 'build')) },
    { label: 'desktop/app-build/allopedia_audio', dir: APP_BUILD_MIRROR_DIR, required: fs.existsSync(path.join(ROOT, 'desktop', 'app-build')) },
  ];
  const mirrorSummary = [];

  for (const target of mirrorTargets) {
    if (!target.required && !fs.existsSync(target.dir)) continue;
    if (!fs.existsSync(target.dir)) {
      errors.push(`Missing mirror directory: ${target.label}`);
      continue;
    }
    let matched = 0;
    for (const relFile of expectedFiles) {
      const srcPath = path.join(AUDIO_DIR, relFile);
      const dstPath = path.join(target.dir, relFile);
      if (!fs.existsSync(srcPath)) continue;
      if (!fs.existsSync(dstPath)) {
        errors.push(`Missing mirrored file: ${target.label}/${relFile}`);
        continue;
      }
      const srcHash = sha256File(srcPath);
      const dstHash = sha256File(dstPath);
      if (srcHash !== dstHash) {
        errors.push(`Mirror SHA-256 mismatch: ${target.label}/${relFile}`);
      } else {
        matched += 1;
      }
    }
    for (const ent of fs.readdirSync(target.dir)) {
      if (!expectedFiles.has(ent)) {
        errors.push(`Unexpected extra file in ${target.label}/: ${ent}`);
      }
    }
    mirrorSummary.push(`${target.label}=${matched}/${expectedFiles.size}`);
  }

  if (errors.length > 0) {
    console.error(`[FAIL] AlloPedia audio check found ${errors.length} issue(s):`);
    for (const e of errors.slice(0, 30)) console.error(`  - ${e}`);
    if (errors.length > 30) console.error(`  ... and ${errors.length - 30} more`);
    process.exit(1);
  }

  const totalMB = (totalBytes / (1024 * 1024)).toFixed(2);
  console.log(
    `[PASS] AlloPedia audio check OK: ${catalog.length}/${EXPECTED_CLIP_COUNT} valid MP3s (${totalMB} MB, ${BITRATE} mono 24kHz), ` +
    `langs=[${SUPPORTED_LANGS.join(',')}] (6/6 PPS studio audio parity), ` +
    `manifest SHA-256 verified, mirrors: ${mirrorSummary.join(', ')}, voices: ${voices.size}`
  );
}

async function runGenerate(catalog, { force = false, concurrency = CONCURRENCY, mirror = true } = {}) {
  fs.mkdirSync(AUDIO_DIR, { recursive: true });
  const existingManifest = readExistingManifest();
  const clipMetaMap = new Map();
  const toGenerate = [];

  for (const clip of catalog) {
    const mp3Path = path.join(AUDIO_DIR, clip.file);
    const prev = existingManifest && existingManifest.clips && existingManifest.clips[clip.audioId];
    if (!force && prev && prev.sourceHash === clip.sourceHash && fs.existsSync(mp3Path)) {
      const buf = fs.readFileSync(mp3Path);
      const actualSha = sha256Hex(buf);
      if (isValidMp3Buffer(buf) && prev.sha256 === actualSha && prev.bytes === buf.length) {
        clipMetaMap.set(clip.audioId, {
          bytes: buf.length,
          sha256: actualSha,
          voice: prev.voice || clip.voice,
          sourceHash: prev.sourceHash,
          cached: true,
        });
        continue;
      }
    }
    toGenerate.push(clip);
  }

  console.log(
    `AlloPedia Audio Build: ${catalog.length} total clips (${ALL_ARTICLE_IDS.length} articles × ${SUPPORTED_LANGS.length} langs) | ` +
    `${clipMetaMap.size} valid cached | ${toGenerate.length} to synthesize ` +
    `(bitrate=${BITRATE}, concurrency=${concurrency})`
  );

  if (toGenerate.length > 0) {
    const sa = loadServiceAccount();
    await getAccessToken(sa);
    const needsCloudVoices = toGenerate.some((c) => c.provider === 'google-cloud-tts');
    const availableVoices = needsCloudVoices ? await fetchAvailableVoiceNames(sa) : new Set();
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'allopedia-tts-'));
    let cursor = 0;
    let completed = 0;
    const t0 = Date.now();

    try {
      async function worker() {
        while (cursor < toGenerate.length) {
          const idx = cursor;
          cursor += 1;
          const clip = toGenerate[idx];
          let chosenVoice = clip.voice;
          let wavBuf;
          if (clip.provider === 'vertex-gemini') {
            wavBuf = await synthesizeVertexGeminiWav(sa, clip);
          } else {
            if (!availableVoices.has(chosenVoice)) {
              const fallback = (clip.fallbacks || []).find((v) => availableVoices.has(v));
              if (!fallback) {
                throw new Error(`No available Google Cloud TTS voice for ${clip.audioId} (tried ${clip.voice})`);
              }
              chosenVoice = fallback;
            }
            wavBuf = await synthesizeCloudTtsWav(sa, clip, chosenVoice);
          }
          const mp3Buf = await encodeNormalizedMp3(wavBuf, tmpDir, clip.audioId);
          const mp3Path = path.join(AUDIO_DIR, clip.file);
          writeAtomic(mp3Path, mp3Buf);
          clipMetaMap.set(clip.audioId, {
            bytes: mp3Buf.length,
            sha256: sha256Hex(mp3Buf),
            voice: chosenVoice,
            sourceHash: clip.sourceHash,
            cached: false,
          });
          completed += 1;
          // Persist progress after every completed clip so interrupted runs resume cleanly
          const partialManifest = buildManifestObject(catalog, clipMetaMap);
          writeAtomic(MANIFEST_PATH, JSON.stringify(partialManifest, null, 2) + '\n');
          if (completed === 1 || completed % 10 === 0 || completed === toGenerate.length) {
            const elapsedSec = ((Date.now() - t0) / 1000).toFixed(1);
            console.log(`  [${completed}/${toGenerate.length}] ${clip.audioId} (${chosenVoice}, ${(mp3Buf.length / 1024).toFixed(1)} KB, ${elapsedSec}s)`);
          }
        }
      }

      const workerCount = Math.min(Math.max(1, concurrency), toGenerate.length);
      await Promise.all(Array.from({ length: workerCount }, () => worker()));
    } finally {
      try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
    }
  }

  const finalManifest = buildManifestObject(catalog, clipMetaMap);
  writeAtomic(MANIFEST_PATH, JSON.stringify(finalManifest, null, 2) + '\n');

  if (mirror) {
    mirrorAudioDeliverables(catalog);
  }

  const totalMB = (finalManifest.totalBytes / (1024 * 1024)).toFixed(2);
  console.log(`Done: ${finalManifest.clipCount} clips (${totalMB} MB), ${finalManifest.voicesUsed.length} voices`);
}

function parseArgs(argv) {
  const opts = { check: false, mirrorOnly: false, force: false, mirror: true, concurrency: CONCURRENCY };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--check') opts.check = true;
    else if (a === '--mirror') opts.mirrorOnly = true;
    else if (a === '--force') opts.force = true;
    else if (a === '--no-mirror') opts.mirror = false;
    else if (a === '--concurrency' && argv[i + 1]) {
      const n = Number(argv[i + 1]);
      if (Number.isInteger(n) && n >= 1 && n <= 8) opts.concurrency = n;
      i += 1;
    }
  }
  return opts;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const catalog = buildClipCatalog();
  if (opts.check) {
    runCheck(catalog);
    return;
  }
  if (opts.mirrorOnly) {
    mirrorAudioDeliverables(catalog);
    return;
  }
  await runGenerate(catalog, opts);
}

if (require.main === module) {
  main().catch((err) => {
    const causeInfo = err && err.cause
      ? ` (cause: ${err.cause.code || err.cause.name || ''} ${err.cause.message || ''})`.trimEnd()
      : '';
    console.error(`[ERROR] ${err && err.message ? err.message : err}${causeInfo}`);
    process.exitCode = 1;
  });
}

module.exports = {
  buildClipCatalog,
  ALL_ARTICLE_IDS,
  CORE_ARTICLE_IDS,
  SUPPORTED_LANGS,
  UNSUPPORTED_LANGS,
  EXPECTED_CLIP_COUNT,
  CONCURRENCY,
  BITRATE,
  SAMPLE_RATE,
};
