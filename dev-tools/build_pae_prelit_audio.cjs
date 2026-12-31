#!/usr/bin/env node
'use strict';

/**
 * PAE Learning Lab — Build-Time Pre-Literate / SLIFE 11-Language Audio-By-Ear Gloss Generator & Verifier
 *
 * Generates 528 compact, loudness-normalized mono MP3 listening clips
 * (48 pre-literate items: 30 adult sight words + 18 survival signs × all 11 non-English PAE/PPS languages:
 * fr, pt, es, ar, so, sw, ht, vi, zh, ln, rw) into
 * `pae_prelit_audio/<lang>/<item-id>.mp3` using Vertex AI Gemini TTS
 * (`gemini-3.8-flash-tts`), writes `pae_prelit_audio/manifest.json` with
 * SHA-256 integrity hashes and per-language stats, and mirrors deliverables
 * 3-way into `desktop/web-app/public/`, `desktop/web-app/build/`, and
 * `desktop/app-build/` via `dev-tools/mirror_deliverables.cjs`.
 *
 * Security invariants:
 * - Reads GCP Service Account JSON strictly at runtime from
 *   `process.env.GOOGLE_APPLICATION_CREDENTIALS` or `~/.alloflow/vertex-sa.json`.
 * - Never copies, logs, embeds, or persists private keys, JWTs, project IDs,
 *   local paths, or tokens.
 * - `--check` mode performs zero network/API calls and needs no credentials.
 *
 * Usage:
 *   node dev-tools/build_pae_prelit_audio.cjs                  # generate missing/changed + mirror
 *   node dev-tools/build_pae_prelit_audio.cjs --check          # offline verify 528 MP3s + manifest + 3-way mirrors
 *   node dev-tools/build_pae_prelit_audio.cjs --mirror         # mirror pae_prelit_audio/ 3-way without synthesizing
 *   node dev-tools/build_pae_prelit_audio.cjs --force          # regenerate all 528 clips
 *   node dev-tools/build_pae_prelit_audio.cjs --concurrency 3  # set parallel synthesis workers (1-6, default 3)
 *   node dev-tools/build_pae_prelit_audio.cjs --pace-ms 750    # minimum ms between API requests (>=350)
 *   node dev-tools/build_pae_prelit_audio.cjs --no-mirror      # skip mirroring to desktop/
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
const DATA_DIR = path.join(ROOT, 'dev-tools', 'pae-study');
const AUDIO_DIR = path.join(ROOT, 'pae_prelit_audio');
const MANIFEST_PATH = path.join(AUDIO_DIR, 'manifest.json');

const SCHEMA = 'pae-prelit-audio-v1';
const MODEL = 'gemini-3.8-flash-tts';
const API_VERSION = 'v1beta1';
const LOCATION = 'global';
const BITRATE = '32k';
const SAMPLE_RATE = 24000;
const LOUDNORM_FILTER = 'loudnorm=I=-16:TP=-1.5:LRA=11';
const MIN_MP3_BYTES = 1025; // strictly > 1 KB

const EXPECTED_LANGUAGES = Object.freeze(['fr', 'pt', 'es', 'ar', 'so', 'sw', 'ht', 'vi', 'zh', 'ln', 'rw']);
const EXPECTED_LANG_COUNT = EXPECTED_LANGUAGES.length; // 11 non-English PAE languages
const EXPECTED_SIGHT_COUNT = 30;
const EXPECTED_SIGN_COUNT = 18;
const EXPECTED_ITEM_COUNT = EXPECTED_SIGHT_COUNT + EXPECTED_SIGN_COUNT; // 48
const EXPECTED_CLIP_COUNT = EXPECTED_LANG_COUNT * EXPECTED_ITEM_COUNT; // 528

const OAUTH_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const ALLOWED_OAUTH_HOSTS = new Set(['oauth2.googleapis.com', 'www.googleapis.com']);
const VERTEX_SCOPE = 'https://www.googleapis.com/auth/cloud-platform';
const DEFAULT_SA_PATHS = [
  path.join(os.homedir(), '.alloflow', 'vertex-sa.json'),
];

const MIRROR_REL_ROOTS = Object.freeze([
  path.join('desktop', 'web-app', 'public'),
  path.join('desktop', 'web-app', 'build'),
  path.join('desktop', 'app-build'),
]);

// Natural multilingual voice casting across sight words and survival sign categories.
const CATEGORY_VOICE_MAP = Object.freeze({
  'sight-word': 'Kore',
  safety: 'Orus',
  transit: 'Leda',
  building: 'Zephyr',
  health: 'Aoede',
});

const LANGUAGE_NAMES = Object.freeze({
  fr: 'French',
  pt: 'Portuguese',
  es: 'Spanish',
  ar: 'Arabic',
  so: 'Somali',
  sw: 'Swahili',
  ht: 'Haitian Creole',
  vi: 'Vietnamese',
  zh: 'Chinese',
  ln: 'Lingala',
  rw: 'Kinyarwanda',
});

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

function wrapPcm16MonoToWav(pcmBytes, sampleRate = SAMPLE_RATE) {
  let pcm = Buffer.isBuffer(pcmBytes) ? pcmBytes : Buffer.from(pcmBytes || []);
  if (pcm.length % 2 === 1) pcm = pcm.subarray(0, pcm.length - 1);
  const rate = Number.isFinite(sampleRate) && sampleRate > 0 ? Math.round(sampleRate) : SAMPLE_RATE;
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
  return sha256Hex([
    SCHEMA,
    MODEL,
    clip.lang,
    clip.voice,
    BITRATE,
    String(SAMPLE_RATE),
    LOUDNORM_FILTER,
    clip.text,
  ].join('\n'));
}

function loadJsonFile(filename) {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, filename), 'utf8'));
}

function buildClipCatalog() {
  const prelit = loadJsonFile('preliterate_phonics.json');
  const i18n = loadJsonFile('ui_i18n.json');

  const allLanguages = Array.isArray(prelit.translationLanguages) ? prelit.translationLanguages : [];
  const bankLanguages = allLanguages.filter((code) => EXPECTED_LANGUAGES.includes(code));
  for (const code of EXPECTED_LANGUAGES) {
    if (!bankLanguages.includes(code)) {
      throw new Error(`Missing required language "${code}" in preliterate_phonics.json translationLanguages.`);
    }
  }
  if (bankLanguages.length !== EXPECTED_LANG_COUNT) {
    throw new Error(`Expected ${EXPECTED_LANG_COUNT} PPS prelit audio languages in preliterate_phonics.json, got ${bankLanguages.length}.`);
  }
  if (!Array.isArray(prelit.sightWords) || prelit.sightWords.length !== EXPECTED_SIGHT_COUNT) {
    throw new Error(`Expected ${EXPECTED_SIGHT_COUNT} sightWords in preliterate_phonics.json, got ${prelit.sightWords?.length || 0}.`);
  }
  if (!Array.isArray(prelit.survivalSigns) || prelit.survivalSigns.length !== EXPECTED_SIGN_COUNT) {
    throw new Error(`Expected ${EXPECTED_SIGN_COUNT} survivalSigns in preliterate_phonics.json, got ${prelit.survivalSigns?.length || 0}.`);
  }

  const langMetaMap = {};
  for (const code of bankLanguages) {
    const info = i18n?.languages?.[code];
    langMetaMap[code] = {
      label: (info && info.label) || LANGUAGE_NAMES[code] || code,
      nativeName: (info && info.nativeName) || LANGUAGE_NAMES[code] || code,
      dir: (info && info.dir) || (code === 'ar' ? 'rtl' : 'ltr'),
    };
  }

  const items = [];
  for (const w of prelit.sightWords) {
    items.push({
      id: String(w.id || '').trim(),
      kind: 'sightWord',
      category: 'sight-word',
      enLabel: String(w.word || '').trim(),
      translations: w.translations || {},
    });
  }
  for (const s of prelit.survivalSigns) {
    items.push({
      id: String(s.id || '').trim(),
      kind: 'survivalSign',
      category: String(s.category || 'safety').trim(),
      enLabel: String(s.label || '').trim(),
      translations: s.translations || {},
    });
  }

  if (items.length !== EXPECTED_ITEM_COUNT) {
    throw new Error(`Expected ${EXPECTED_ITEM_COUNT} items in preliterate_phonics.json, got ${items.length}.`);
  }

  const clips = [];
  const seenKeys = new Set();

  for (const lang of bankLanguages) {
    if (!/^[a-z]{2}$/.test(lang)) {
      throw new Error(`Invalid language code in preliterate_phonics.json: ${lang}`);
    }
    for (const item of items) {
      if (!/^[a-z0-9][a-z0-9_-]*$/i.test(item.id)) {
        throw new Error(`Invalid item ID in preliterate_phonics.json: ${item.id}`);
      }
      const cleanText = String((item.translations && item.translations[lang]) || '').trim();
      if (!cleanText) {
        throw new Error(`Missing preliterate translation for ${lang}/${item.id}`);
      }
      const clipKey = `${lang}/${item.id}`;
      if (seenKeys.has(clipKey)) {
        throw new Error(`Duplicate clip key in catalog: ${clipKey}`);
      }
      seenKeys.add(clipKey);
      const voice = CATEGORY_VOICE_MAP[item.category] || 'Kore';
      const clip = {
        clipKey,
        file: `${lang}/${item.id}.mp3`,
        lang,
        itemId: item.id,
        kind: item.kind,
        category: item.category,
        enLabel: item.enLabel,
        voice,
        text: cleanText,
        textSha256: sha256Hex(cleanText),
      };
      clip.sourceHash = computeSourceHash(clip);
      clips.push(clip);
    }
  }

  if (clips.length !== EXPECTED_CLIP_COUNT) {
    throw new Error(`Expected ${EXPECTED_CLIP_COUNT} clips from preliterate_phonics.json, got ${clips.length}.`);
  }

  return {
    languages: bankLanguages.slice(),
    itemCount: items.length,
    sightWordCount: EXPECTED_SIGHT_COUNT,
    survivalSignCount: EXPECTED_SIGN_COUNT,
    langMetaMap,
    clips,
  };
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
      scope: VERTEX_SCOPE,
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

// Smooth adaptive pacer + shared 429 cooldown so parallel workers share Vertex AI quota cleanly.
let pacerNextAllowedMs = 0;
let pacerChain = Promise.resolve();
let basePaceIntervalMs = 750;
let currentPaceIntervalMs = 750;
let consecutiveOkCount = 0;

function configurePacer(paceMs) {
  basePaceIntervalMs = Math.max(350, Math.min(5000, Number(paceMs) || 750));
  currentPaceIntervalMs = basePaceIntervalMs;
  consecutiveOkCount = 0;
}

function acquirePaceSlot() {
  const prev = pacerChain;
  let release;
  pacerChain = new Promise((r) => { release = r; });
  return prev.then(async () => {
    try {
      const wait = pacerNextAllowedMs - Date.now();
      if (wait > 0) await sleep(wait);
      pacerNextAllowedMs = Math.max(pacerNextAllowedMs, Date.now()) + currentPaceIntervalMs;
    } finally {
      release();
    }
  });
}

function recordPacerSuccess() {
  consecutiveOkCount += 1;
  if (consecutiveOkCount >= 5 && currentPaceIntervalMs > basePaceIntervalMs) {
    currentPaceIntervalMs = Math.max(basePaceIntervalMs, Math.round(currentPaceIntervalMs * 0.88));
    consecutiveOkCount = 0;
  }
}

function recordGlobalCooldown(ms) {
  consecutiveOkCount = 0;
  currentPaceIntervalMs = Math.min(2200, Math.round(currentPaceIntervalMs * 1.2));
  const until = Date.now() + Math.max(2000, Math.min(45000, Number(ms) || 10000));
  if (until > pacerNextAllowedMs) pacerNextAllowedMs = until;
}

async function synthesizeVertexWav(sa, text, voice, lang) {
  const url = `https://aiplatform.googleapis.com/${encodeURIComponent(API_VERSION)}/projects/${encodeURIComponent(sa.projectId)}/locations/${encodeURIComponent(LOCATION)}/publishers/google/models/${encodeURIComponent(MODEL)}:generateContent`;

  async function requestOnce(promptText) {
    await acquirePaceSlot();
    const token = await getAccessToken(sa);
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
    const timer = setTimeout(() => controller.abort(new Error('Vertex TTS request timed out')), 60000);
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
        const finishReason = data && data.candidates && data.candidates[0] && data.candidates[0].finishReason;
        const err = new Error(`Vertex Gemini TTS returned no audio inlineData${finishReason ? ` (${finishReason})` : ''}.`);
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
      recordPacerSuccess();
      return bytes;
    } finally {
      clearTimeout(timer);
    }
  }

  let lastErr = null;
  let noAudioCount = 0;
  for (let attempt = 1; attempt <= 12; attempt += 1) {
    // Gemini TTS speaks the input text directly; if a very short gloss triggers a false-positive
    // NO_AUDIO/SAFETY response, quote-wrapping or adding punctuation resolves it cleanly.
    let promptText = text;
    if (noAudioCount === 1) {
      promptText = `"${text}"`;
    } else if (noAudioCount === 2) {
      promptText = `${text}.`;
    } else if (noAudioCount === 3) {
      promptText = `'${text}.'`;
    } else if (noAudioCount >= 4) {
      promptText = `— "${text}."`;
    }
    try {
      return await requestOnce(promptText);
    } catch (err) {
      lastErr = err;
      if (err && err.code === 'NO_AUDIO') noAudioCount += 1;
      const status = err && err.status;
      const msg = String((err && err.message) || err);
      const retryable =
        status === 429 ||
        status === 500 ||
        status === 502 ||
        status === 503 ||
        status === 504 ||
        (err && err.code === 'NO_AUDIO') ||
        (err && err.name === 'AbortError') ||
        /timed?\s*out|abort|ECONNRESET|ETIMEDOUT|EAI_AGAIN|socket|fetch failed|terminated/i.test(msg);
      if (!retryable || attempt >= 12) {
        throw err;
      }
      const jitter = Math.floor(Math.random() * 1200);
      const waitMs = err.retryAfterMs != null
        ? err.retryAfterMs + jitter
        : (status === 429
            ? Math.min(45000, Math.round(5000 * Math.pow(1.45, attempt - 1)) + jitter)
            : Math.min(25000, Math.round(2000 * Math.pow(1.8, attempt - 1)) + jitter));
      if (status === 429 || status === 503) {
        recordGlobalCooldown(waitMs);
      }
      await sleep(waitMs);
    }
  }
  throw lastErr;
}

async function runFfmpegMp3(inWav, outMp3, filterExpr) {
  await execFileAsync(
    'ffmpeg',
    [
      '-y',
      '-loglevel', 'error',
      '-nostdin',
      '-i', inWav,
      '-af', filterExpr,
      '-map_metadata', '-1',
      '-id3v2_version', '0',
      '-ac', '1',
      '-ar', String(SAMPLE_RATE),
      '-codec:a', 'libmp3lame',
      '-b:a', BITRATE,
      outMp3,
    ],
    { windowsHide: true }
  );
  return fs.readFileSync(outMp3);
}

async function encodeNormalizedMp3(wavBuf, tmpDir, safeTempName) {
  const inWav = path.join(tmpDir, `${safeTempName}.wav`);
  const outMp3 = path.join(tmpDir, `${safeTempName}.mp3`);
  fs.writeFileSync(inWav, wavBuf);
  try {
    let mp3Buf = await runFfmpegMp3(inWav, outMp3, LOUDNORM_FILTER);
    if (mp3Buf.length < MIN_MP3_BYTES) {
      // Very brief 1-syllable glosses (e.g. "wi", "tɛ") get a tiny 250ms quiet tail so they
      // never clip harshly on mobile audio players and stay strictly > 1 KB.
      mp3Buf = await runFfmpegMp3(inWav, outMp3, `${LOUDNORM_FILTER},apad=pad_dur=0.25`);
    }
    if (!isValidMp3Buffer(mp3Buf)) {
      throw new Error(`Encoded MP3 failed validity check for ${safeTempName} (${mp3Buf.length} bytes).`);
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

function buildManifestObject(catalogData, clipMetaMap) {
  const clipsObj = {};
  const languageStats = {};
  for (const lang of catalogData.languages) {
    const meta = catalogData.langMetaMap[lang] || { label: lang, nativeName: lang, dir: lang === 'ar' ? 'rtl' : 'ltr' };
    languageStats[lang] = {
      label: meta.label,
      nativeName: meta.nativeName,
      dir: meta.dir,
      clipCount: 0,
      bytes: 0,
    };
  }
  let totalBytes = 0;
  const voices = new Set();

  for (const clip of catalogData.clips) {
    const meta = clipMetaMap.get(clip.clipKey);
    if (!meta) continue;
    clipsObj[clip.clipKey] = {
      file: clip.file,
      lang: clip.lang,
      itemId: clip.itemId,
      kind: clip.kind,
      category: clip.category,
      enLabel: clip.enLabel,
      voice: clip.voice,
      text: clip.text,
      textSha256: clip.textSha256,
      sourceHash: clip.sourceHash,
      bytes: meta.bytes,
      sha256: meta.sha256,
    };
    totalBytes += meta.bytes;
    voices.add(clip.voice);
    if (languageStats[clip.lang]) {
      languageStats[clip.lang].clipCount += 1;
      languageStats[clip.lang].bytes += meta.bytes;
    }
  }

  return {
    schema: SCHEMA,
    schemaVersion: 1,
    generator: 'dev-tools/build_pae_prelit_audio.cjs',
    provider: 'vertex-gemini',
    model: MODEL,
    audioFormat: {
      codec: 'mp3',
      bitrate: BITRATE,
      channels: 1,
      sampleRateHz: SAMPLE_RATE,
      normalization: LOUDNORM_FILTER,
    },
    generatedAt: new Date().toISOString(),
    languages: catalogData.languages.slice(),
    itemCount: catalogData.itemCount,
    sightWordCount: catalogData.sightWordCount,
    survivalSignCount: catalogData.survivalSignCount,
    clipCount: Object.keys(clipsObj).length,
    totalBytes,
    languageStats,
    voicesUsed: [...voices].sort(),
    clips: clipsObj,
  };
}

function listAllRelFiles(baseDir, prefix = '') {
  const out = [];
  if (!fs.existsSync(baseDir)) return out;
  for (const ent of fs.readdirSync(baseDir, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${ent.name}` : ent.name;
    const full = path.join(baseDir, ent.name);
    if (ent.isDirectory()) {
      out.push(...listAllRelFiles(full, rel));
    } else {
      out.push(rel);
    }
  }
  return out;
}

function mirrorAllDeliverables(catalogData) {
  const { mirrorDeliverables } = require(path.join(ROOT, 'dev-tools', 'mirror_deliverables.cjs'));
  const relFiles = [
    ...catalogData.clips.map((c) => `pae_prelit_audio/${c.file}`),
    'pae_prelit_audio/manifest.json',
  ];
  const copied = mirrorDeliverables(relFiles, { rootDir: ROOT });
  console.log(`Mirrored ${relFiles.length} PAE pre-literate audio deliverables (${copied.length} destination copies, SHA-256 verified).`);
  return copied;
}

function runCheck(catalogData) {
  const errors = [];
  if (!fs.existsSync(AUDIO_DIR)) {
    errors.push(`Missing audio directory: ${AUDIO_DIR}`);
  }
  const manifest = readExistingManifest();
  if (!manifest || !manifest.clips || typeof manifest.clips !== 'object') {
    errors.push(`Missing or invalid manifest: ${MANIFEST_PATH}`);
  }

  const expectedFiles = new Set(['manifest.json']);
  const srcHashes = new Map();
  if (fs.existsSync(MANIFEST_PATH)) {
    srcHashes.set('manifest.json', sha256File(MANIFEST_PATH));
  }
  const langCounts = Object.create(null);
  let totalBytes = 0;
  const voices = new Set();

  for (const lang of catalogData.languages) langCounts[lang] = 0;

  for (const clip of catalogData.clips) {
    expectedFiles.add(clip.file);
    voices.add(clip.voice);
    const mp3Path = path.join(AUDIO_DIR, clip.file);
    if (!fs.existsSync(mp3Path)) {
      errors.push(`Missing MP3: pae_prelit_audio/${clip.file}`);
      continue;
    }
    const buf = fs.readFileSync(mp3Path);
    if (!isValidMp3Buffer(buf)) {
      errors.push(`Invalid or undersized MP3 (<=1 KB or bad header): pae_prelit_audio/${clip.file} (${buf.length} bytes)`);
      continue;
    }
    totalBytes += buf.length;
    langCounts[clip.lang] = (langCounts[clip.lang] || 0) + 1;
    const actualSha = sha256Hex(buf);
    srcHashes.set(clip.file, actualSha);
    const mEntry = manifest && manifest.clips && manifest.clips[clip.clipKey];
    if (!mEntry) {
      errors.push(`Missing manifest entry for ${clip.clipKey}`);
    } else {
      if (mEntry.sha256 !== actualSha) {
        errors.push(`SHA-256 mismatch for pae_prelit_audio/${clip.file}: manifest=${mEntry.sha256} actual=${actualSha}`);
      }
      if (mEntry.bytes !== buf.length) {
        errors.push(`Byte-length mismatch for pae_prelit_audio/${clip.file}: manifest=${mEntry.bytes} actual=${buf.length}`);
      }
      if (mEntry.sourceHash !== clip.sourceHash) {
        errors.push(`Source hash stale for ${clip.clipKey} (preliterate gloss/voice changed since audio build)`);
      }
    }
  }

  if (manifest && manifest.clips) {
    if (manifest.schema !== SCHEMA) {
      errors.push(`Manifest schema mismatch: expected ${SCHEMA}, got ${manifest.schema}`);
    }
    if (manifest.itemCount !== EXPECTED_ITEM_COUNT) {
      errors.push(`Manifest itemCount mismatch: expected ${EXPECTED_ITEM_COUNT}, got ${manifest.itemCount}`);
    }
    const manifestKeys = Object.keys(manifest.clips);
    if (manifestKeys.length !== catalogData.clips.length) {
      errors.push(`Manifest clip count mismatch: expected ${catalogData.clips.length}, got ${manifestKeys.length}`);
    }
    if (manifest.clipCount !== catalogData.clips.length) {
      errors.push(`Manifest clipCount field mismatch: expected ${catalogData.clips.length}, got ${manifest.clipCount}`);
    }
    if (manifest.totalBytes !== totalBytes) {
      errors.push(`Manifest totalBytes mismatch: expected ${totalBytes}, got ${manifest.totalBytes}`);
    }
    for (const lang of catalogData.languages) {
      const stat = manifest.languageStats && manifest.languageStats[lang];
      if (!stat || stat.clipCount !== EXPECTED_ITEM_COUNT) {
        errors.push(`Manifest languageStats count mismatch for ${lang}: expected ${EXPECTED_ITEM_COUNT}, got ${stat ? stat.clipCount : 'missing'}`);
      }
    }
  }

  if (fs.existsSync(AUDIO_DIR)) {
    for (const rel of listAllRelFiles(AUDIO_DIR)) {
      if (!expectedFiles.has(rel)) {
        errors.push(`Unexpected extra file in pae_prelit_audio/: ${rel}`);
      }
    }
  }

  // Mirror parity verification against all existing desktop mirror roots
  const mirrorSummary = [];
  for (const relRoot of MIRROR_REL_ROOTS) {
    const mirrorRootAbs = path.join(ROOT, relRoot);
    if (!fs.existsSync(mirrorRootAbs)) continue;
    const targetDir = path.join(mirrorRootAbs, 'pae_prelit_audio');
    const label = `${relRoot.split(path.sep).join('/')}/pae_prelit_audio`;
    if (!fs.existsSync(targetDir)) {
      errors.push(`Missing mirror directory: ${label}`);
      continue;
    }
    let matched = 0;
    for (const relFile of expectedFiles) {
      const srcSha = srcHashes.get(relFile);
      if (!srcSha) continue;
      const dstPath = path.join(targetDir, relFile);
      if (!fs.existsSync(dstPath)) {
        errors.push(`Missing mirrored file: ${label}/${relFile}`);
        continue;
      }
      if (srcSha !== sha256File(dstPath)) {
        errors.push(`Mirror SHA-256 mismatch: ${label}/${relFile}`);
      } else {
        matched += 1;
      }
    }
    mirrorSummary.push(`${label}=${matched}/${expectedFiles.size}`);
  }

  if (errors.length > 0) {
    console.error(`[FAIL] PAE pre-literate audio check found ${errors.length} issue(s):`);
    for (const e of errors.slice(0, 30)) console.error(`  - ${e}`);
    if (errors.length > 30) console.error(`  ... and ${errors.length - 30} more`);
    process.exit(1);
  }

  const totalMB = (totalBytes / (1024 * 1024)).toFixed(2);
  const perLang = catalogData.languages.map((l) => `${l}:${langCounts[l]}`).join(' ');
  console.log(
    `[PASS] PAE pre-literate audio check OK: ${catalogData.clips.length}/${EXPECTED_CLIP_COUNT} valid MP3s ` +
    `(${totalMB} MB, ${BITRATE} mono 24kHz) | ${perLang} | mirrors: ${mirrorSummary.join(', ')} | voices: ${[...voices].sort().join(', ')}`
  );
}

async function runGenerate(catalogData, { force = false, concurrency = 3, paceMs = 750, mirror = true, langFilter = null } = {}) {
  fs.mkdirSync(AUDIO_DIR, { recursive: true });
  configurePacer(paceMs);
  const existingManifest = readExistingManifest();
  const clipMetaMap = new Map();
  const toGenerate = [];

  for (const clip of catalogData.clips) {
    const mp3Path = path.join(AUDIO_DIR, clip.file);
    const prev = existingManifest && existingManifest.clips && existingManifest.clips[clip.clipKey];
    const shouldCheckFilter = !langFilter || clip.lang === langFilter;
    if ((!force || !shouldCheckFilter) && prev && prev.sourceHash === clip.sourceHash && fs.existsSync(mp3Path)) {
      const buf = fs.readFileSync(mp3Path);
      const actualSha = sha256Hex(buf);
      if (isValidMp3Buffer(buf) && prev.sha256 === actualSha && prev.bytes === buf.length) {
        clipMetaMap.set(clip.clipKey, { bytes: buf.length, sha256: actualSha, cached: true });
        continue;
      }
    }
    if (shouldCheckFilter) {
      toGenerate.push(clip);
    }
  }

  console.log(
    `PAE Pre-Literate 11-Language Audio Build: ${catalogData.clips.length} total clips | ${clipMetaMap.size} valid cached | ` +
    `${toGenerate.length} to synthesize (model=${MODEL}, bitrate=${BITRATE}, concurrency=${concurrency}, paceMs=${basePaceIntervalMs})`
  );

  if (toGenerate.length > 0) {
    const sa = loadServiceAccount();
    await getAccessToken(sa);
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pae-prelit-11lang-tts-'));
    let cursor = 0;
    let completed = 0;
    const t0 = Date.now();

    try {
      async function worker() {
        while (cursor < toGenerate.length) {
          const idx = cursor;
          cursor += 1;
          const clip = toGenerate[idx];
          const wavBuf = await synthesizeVertexWav(sa, clip.text, clip.voice, clip.lang);
          const safeTmp = `${clip.lang}_${clip.itemId}_${idx}`;
          const mp3Buf = await encodeNormalizedMp3(wavBuf, tmpDir, safeTmp);
          const mp3Path = path.join(AUDIO_DIR, clip.file);
          writeAtomic(mp3Path, mp3Buf);
          clipMetaMap.set(clip.clipKey, {
            bytes: mp3Buf.length,
            sha256: sha256Hex(mp3Buf),
            cached: false,
          });
          completed += 1;
          if (completed % 5 === 0 || completed === toGenerate.length) {
            const partialManifest = buildManifestObject(catalogData, clipMetaMap);
            writeAtomic(MANIFEST_PATH, JSON.stringify(partialManifest, null, 2) + '\n');
          }
          if (completed === 1 || completed % 25 === 0 || completed === toGenerate.length) {
            const elapsedSec = ((Date.now() - t0) / 1000).toFixed(1);
            console.log(`  [${completed}/${toGenerate.length}] ${clip.clipKey} (${clip.voice}, ${(mp3Buf.length / 1024).toFixed(1)} KB, pace=${currentPaceIntervalMs}ms, ${elapsedSec}s)`);
          }
        }
      }

      const workerCount = Math.min(Math.max(1, concurrency), toGenerate.length);
      await Promise.all(Array.from({ length: workerCount }, () => worker()));
    } finally {
      // Persist whatever completed before cleanup so interrupted runs resume cleanly
      if (clipMetaMap.size > 0) {
        const savedManifest = buildManifestObject(catalogData, clipMetaMap);
        writeAtomic(MANIFEST_PATH, JSON.stringify(savedManifest, null, 2) + '\n');
      }
      try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
    }
  }

  const finalManifest = buildManifestObject(catalogData, clipMetaMap);
  writeAtomic(MANIFEST_PATH, JSON.stringify(finalManifest, null, 2) + '\n');

  if (mirror && finalManifest.clipCount === EXPECTED_CLIP_COUNT) {
    mirrorAllDeliverables(catalogData);
  }

  const totalMB = (finalManifest.totalBytes / (1024 * 1024)).toFixed(2);
  const perLang = catalogData.languages
    .map((l) => `${l}:${finalManifest.languageStats[l]?.clipCount || 0}`)
    .join(' ');
  console.log(`Done: ${finalManifest.clipCount}/${EXPECTED_CLIP_COUNT} clips (${totalMB} MB) | ${perLang}`);
}

function parseArgs(argv) {
  const opts = { check: false, force: false, mirror: true, mirrorOnly: false, concurrency: 3, paceMs: 750, langFilter: null };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--check') opts.check = true;
    else if (a === '--force') opts.force = true;
    else if (a === '--no-mirror') opts.mirror = false;
    else if (a === '--mirror') opts.mirrorOnly = true;
    else if (a === '--concurrency' && argv[i + 1]) {
      const n = Number(argv[i + 1]);
      if (Number.isInteger(n) && n >= 1 && n <= 6) opts.concurrency = n;
      i += 1;
    } else if (a === '--pace-ms' && argv[i + 1]) {
      const n = Number(argv[i + 1]);
      if (Number.isFinite(n) && n >= 350 && n <= 5000) opts.paceMs = Math.round(n);
      i += 1;
    } else if (a === '--lang' && argv[i + 1]) {
      opts.langFilter = String(argv[i + 1]).trim().toLowerCase();
      i += 1;
    }
  }
  return opts;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const catalogData = buildClipCatalog();
  if (opts.check) {
    runCheck(catalogData);
    return;
  }
  if (opts.mirrorOnly) {
    mirrorAllDeliverables(catalogData);
    return;
  }
  await runGenerate(catalogData, opts);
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
  SCHEMA,
  EXPECTED_LANGUAGES,
  EXPECTED_LANG_COUNT,
  EXPECTED_SIGHT_COUNT,
  EXPECTED_SIGN_COUNT,
  EXPECTED_ITEM_COUNT,
  EXPECTED_CLIP_COUNT,
  MODEL,
  BITRATE,
  CATEGORY_VOICE_MAP,
};
