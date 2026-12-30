'use strict';

/**
 * Opt-in Gemini TTS provider for AlloFlow MCP (narration_provider: 'gemini').
 * Uses the user's existing GEMINI_API_KEY (via env var, ALLOFLOW_MCP_ENV_PATH, or MCPB config).
 * Never invoked by default ('auto' stays strictly local-first with Kokoro/Piper).
 */

const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');

const GEMINI_TTS_MODELS = Object.freeze([
  'gemini-3.8-flash-tts',
  'gemini-3.8-flash-lite-tts',
]);
const GLOBAL_ONLY_VERTEX_TTS_MODELS = new Set(GEMINI_TTS_MODELS);
const VERTEX_OAUTH_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const VERTEX_CLOUD_SCOPE = 'https://www.googleapis.com/auth/cloud-platform';
const DEFAULT_GEMINI_TTS_MODEL = GEMINI_TTS_MODELS[0];
const DEFAULT_GEMINI_TTS_VOICE = 'Kore';
const GEMINI_INTERACTIONS_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/interactions';
let _cachedVertexToken = { accessToken: '', expiresAtMs: 0, tokenKey: '' };

const GEMINI_TTS_VOICES = Object.freeze([
  'Kore', 'Puck', 'Charon', 'Fenrir', 'Aoede', 'Leda', 'Orus', 'Zephyr',
]);

function assertCloudTtsPermitted(opts = {}) {
  if (opts && opts.containsStudentRecords === true) {
    const err = new Error('Gemini cloud TTS is blocked when containsStudentRecords === true. Use offline local Piper TTS for student records (FERPA fail-closed).');
    err.code = 'FERPA_CLOUD_TTS_BLOCKED';
    throw err;
  }
}

function extractPcm16FromWav(wavBuf) {
  const buf = Buffer.isBuffer(wavBuf) ? wavBuf : Buffer.from(wavBuf || []);
  if (buf.length < 44 || buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WAVE') {
    throw new Error('Expected a valid RIFF/WAVE PCM buffer.');
  }
  let offset = 12;
  let sampleRate = 24000;
  let pcmData = null;
  while (offset + 8 <= buf.length) {
    const chunkId = buf.toString('ascii', offset, offset + 4);
    const chunkSize = buf.readUInt32LE(offset + 4);
    const bodyStart = offset + 8;
    const bodyEnd = Math.min(buf.length, bodyStart + chunkSize);
    if (chunkId === 'fmt ' && chunkSize >= 16 && bodyEnd >= bodyStart + 16) {
      sampleRate = buf.readUInt32LE(bodyStart + 4) || 24000;
    } else if (chunkId === 'data') {
      pcmData = buf.subarray(bodyStart, bodyEnd);
    }
    offset = bodyStart + chunkSize + (chunkSize % 2);
  }
  if (!pcmData) throw new Error('WAV buffer did not contain a data chunk.');
  return { pcmData, sampleRate };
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

function buildRequestSignal(timeoutMs, externalSignal) {
  const signals = [];
  if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
    signals.push(AbortSignal.timeout(timeoutMs));
  }
  if (externalSignal && typeof externalSignal.aborted === 'boolean') {
    signals.push(externalSignal);
  }
  if (!signals.length) return undefined;
  if (signals.length === 1) return signals[0];
  if (typeof AbortSignal.any === 'function') return AbortSignal.any(signals);
  return externalSignal;
}

const LANG_HINT_NAMES = Object.freeze({
  en: 'English', es: 'Spanish', fr: 'French', pt: 'Portuguese', ar: 'Arabic', fa: 'Persian',
  so: 'Somali', km: 'Khmer', vi: 'Vietnamese', ln: 'Lingala', rw: 'Kinyarwanda', ach: 'Acholi',
  he: 'Hebrew', ur: 'Urdu', zh: 'Chinese',
});

function buildSpeechRequestBody(opts = {}) {
  const { text, model, voice, style, languageHint, containsStudentRecords } = opts;
  if (containsStudentRecords === true) throw Error('Student records require local narration');
  const { spokenCodes, languageInfo } = require('./remediation_spoken_codes.cjs');
  const speech = spokenCodes(text, languageHint);
  // Gemini 3.8 Interactions API speech_metadata accepts `style` (not `language_code`).
  // Fold languageHint cleanly into `style` when provided so multilingual pronunciation stays guided.
  const baseStyle = String(style || '').trim();
  const langCode = String(languageHint || '').trim().toLowerCase().split(/[-_]/)[0];
  const langLabel = languageInfo(languageHint).name || (langCode ? (LANG_HINT_NAMES[langCode] || languageHint) : '');
  const direction = [langLabel, baseStyle, speech.direction].filter(Boolean).join('. ');
  const textPart = { type: 'text', text: speech.text };
  if (direction) {
    textPart.annotations = [{ type: 'speech_metadata', style: direction }];
  }
  return {
    model,
    input: [{ type: 'user_input', content: [textPart] }],
    response_format: { type: 'audio' },
    generation_config: {
      speech_config: [{ voice }],
    },
  };
}

function extractAudioPayload(data) {
  let b64 = data && data.output_audio && data.output_audio.data ? data.output_audio.data : '';
  let mimeType = (data && data.output_audio && data.output_audio.mime_type) || 'audio/wav';
  if (!b64 && Array.isArray(data && data.outputs)) {
    for (let i = data.outputs.length - 1; i >= 0; i -= 1) {
      const part = data.outputs[i];
      if (part && part.type === 'audio' && typeof part.data === 'string' && part.data.length > 0) {
        b64 = part.data;
        if (part.mime_type) mimeType = part.mime_type;
        break;
      }
    }
  }
  if (!b64 && Array.isArray(data && data.steps)) {
    for (let i = data.steps.length - 1; i >= 0; i -= 1) {
      const step = data.steps[i];
      if (!step || step.type !== 'model_output' || !Array.isArray(step.content)) continue;
      for (let j = step.content.length - 1; j >= 0; j -= 1) {
        const part = step.content[j];
        if (part && part.type === 'audio' && typeof part.data === 'string' && part.data.length > 0) {
          b64 = part.data;
          if (part.mime_type) mimeType = part.mime_type;
          break;
        }
      }
      if (b64) break;
    }
  }
  if (!b64) return null;
  let audioBytes = Buffer.from(b64, 'base64');
  if (!audioBytes.length) return null;
  if (/^audio\/(?:l16|pcm)\b/i.test(String(mimeType || '')) && audioBytes.toString('ascii', 0, 4) !== 'RIFF') {
    const rateM = /rate=(\d+)/i.exec(String(mimeType));
    const rate = rateM ? Number(rateM[1]) : 24000;
    audioBytes = wrapPcm16MonoToWav(audioBytes, rate);
    mimeType = 'audio/wav';
  }
  return { audioBytes, mimeType };
}

function buildGeminiTtsBatchJsonl(requests, opts = {}) {
  assertCloudTtsPermitted(opts);
  if (!Array.isArray(requests) || requests.length === 0) {
    throw new Error('buildGeminiTtsBatchJsonl requires a non-empty requests array.');
  }
  const defaultModel = String(opts.model || DEFAULT_GEMINI_TTS_MODEL).trim();
  if (!GEMINI_TTS_MODELS.includes(defaultModel)) {
    throw new Error(`Unsupported Gemini TTS batch model: ${defaultModel}`);
  }
  const seenKeys = new Set();
  const keys = [];
  const lines = [];
  for (let i = 0; i < requests.length; i += 1) {
    const req = requests[i] && typeof requests[i] === 'object' ? requests[i] : {};
    assertCloudTtsPermitted(req);
    const text = String(req.text || '').trim();
    if (!text) throw new Error(`Batch row ${i + 1} requires non-empty text.`);
    const key = String(req.key || req.id || req.custom_id || `row-${i + 1}`).trim();
    if (!key || seenKeys.has(key)) {
      throw new Error(`Duplicate or empty batch key: ${key}`);
    }
    seenKeys.add(key);
    const model = String(req.model || defaultModel).trim();
    if (!GEMINI_TTS_MODELS.includes(model)) {
      throw new Error(`Unsupported Gemini TTS batch model on row ${key}: ${model}`);
    }
    const voice = (!req.voice || req.voice === 'auto') ? (opts.defaultVoice || DEFAULT_GEMINI_TTS_VOICE) : String(req.voice).trim();
    const style = req.style ? String(req.style).trim() : (opts.style ? String(opts.style).trim() : '');
    const languageHint = req.languageHint
      ? String(req.languageHint).trim().slice(0, 32)
      : (opts.languageHint ? String(opts.languageHint).trim().slice(0, 32) : '');
    const body = buildSpeechRequestBody({ text, model, voice, style, languageHint });
    keys.push(key);
    lines.push(JSON.stringify({ key, request: body }));
  }
  return {
    jsonl: lines.join('\n') + '\n',
    lineCount: lines.length,
    model: defaultModel,
    estimatedDiscountPct: 50,
    containsStudentRecords: false,
    keys,
  };
}

function parseGeminiTtsBatchOutput(jsonlText) {
  const rawLines = String(jsonlText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const items = [];
  let okCount = 0;
  let errorCount = 0;
  for (let i = 0; i < rawLines.length; i += 1) {
    let row;
    try {
      row = JSON.parse(rawLines[i], (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v);
    } catch (err) {
      errorCount += 1;
      items.push({ key: `line-${i + 1}`, ok: false, mimeType: null, bytes: null, error: `Invalid JSONL line: ${err.message}` });
      continue;
    }
    const key = String((row && (row.key || row.custom_id || row.id)) || `line-${i + 1}`);
    const errObj = (row && row.error) || (row && row.response && row.response.error) || null;
    if (errObj) {
      errorCount += 1;
      items.push({ key, ok: false, mimeType: null, bytes: null, error: String(errObj.message || errObj) });
      continue;
    }
    const payload = (row && row.response) ? row.response : row;
    const extracted = extractAudioPayload(payload);
    if (!extracted) {
      errorCount += 1;
      items.push({ key, ok: false, mimeType: null, bytes: null, error: 'Batch response did not contain an audio payload.' });
      continue;
    }
    okCount += 1;
    items.push({ key, ok: true, mimeType: extracted.mimeType, bytes: extracted.audioBytes, error: null });
  }
  return { total: items.length, okCount, errorCount, items };
}

async function synthesizeGeminiTtsWav(opts = {}) {
  assertCloudTtsPermitted(opts);
  const text = String(opts.text || '').trim();
  if (!text) throw new Error('synthesizeGeminiTtsWav requires non-empty text.');
  if (opts.signal && opts.signal.aborted) {
    throw opts.signal.reason || new Error('Gemini TTS request cancelled.');
  }
  const apiKey = String(opts.apiKey || process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is required when narration_provider is "gemini". Set GEMINI_API_KEY in your environment, ALLOFLOW_MCP_ENV_PATH, or Claude Desktop MCPB settings.');
  }
  const model = String(opts.model || DEFAULT_GEMINI_TTS_MODEL).trim();
  if (!GEMINI_TTS_MODELS.includes(model) && opts.allowCustomModel !== true) {
    throw new Error(`Unsupported Gemini TTS model "${model}". Supported models: ${GEMINI_TTS_MODELS.join(', ')}.`);
  }
  const voice = (!opts.voice || opts.voice === 'auto') ? DEFAULT_GEMINI_TTS_VOICE : String(opts.voice).trim();
  const style = opts.style ? String(opts.style).trim() : '';
  const languageHint = opts.languageHint ? String(opts.languageHint).trim().slice(0, 32) : '';
  const fetchImpl = typeof opts.fetchImpl === 'function' ? opts.fetchImpl : fetch;
  const timeoutMs = Number.isFinite(opts.timeoutMs) ? Math.max(2000, opts.timeoutMs) : 45000;
  const maxRetries = Number.isInteger(opts.maxRetries) ? Math.max(0, Math.min(5, opts.maxRetries)) : 2;
  const baseRetryMs = Number.isFinite(Number(opts.baseRetryMs)) ? Math.max(10, Number(opts.baseRetryMs)) : 800;

  const body = buildSpeechRequestBody({ text, model, voice, style, languageHint });
  let res = null;
  let lastErr = null;
  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    if (opts.signal && opts.signal.aborted) {
      throw opts.signal.reason || new Error('Gemini TTS request cancelled.');
    }
    res = await fetchImpl(GEMINI_INTERACTIONS_ENDPOINT, {
      method: 'POST',
      headers: {
        'x-goog-api-key': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      redirect: 'error',
      signal: buildRequestSignal(timeoutMs, opts.signal),
    });
    if (res && res.ok) {
      lastErr = null;
      break;
    }
    const status = res ? res.status : 0;
    const rawErr = res && typeof res.text === 'function' ? (await res.text()).slice(0, 400) : '';
    const errText = rawErr
      .split(apiKey).join('[REDACTED_KEY]')
      .replace(/\bAIza[A-Za-z0-9_-]{20,}\b/g, '[REDACTED_KEY]');
    const err = new Error(`Gemini TTS request failed (HTTP ${status}): ${errText}`);
    err.status = status;
    lastErr = err;
    if ((status === 429 || status === 500 || status === 502 || status === 503 || status === 504) && attempt < maxRetries) {
      const jitter = Math.floor(Math.random() * Math.max(15, Math.round(baseRetryMs * 0.4)));
      await _sleepMs(Math.min(30000, baseRetryMs * Math.pow(2, attempt) + jitter), opts.signal || null);
      continue;
    }
    throw err;
  }
  if (lastErr) throw lastErr;

  let data;
  try {
    data = await res.json();
  } catch (err) {
    throw new Error(`Gemini TTS returned invalid JSON: ${err && err.message ? err.message : String(err)}`);
  }
  const extracted = extractAudioPayload(data);
  if (!extracted) {
    throw new Error('Gemini TTS response did not contain an audio payload.');
  }
  const { audioBytes, mimeType } = extracted;
  return {
    provider: 'gemini',
    model,
    voice,
    languageHint: languageHint || null,
    containsStudentRecords: false,
    mimeType,
    bytes: audioBytes,
  };
}

/**
 * Synthesizes a 2-speaker executive Q&A dialogue briefing into a single mono PCM16 WAV.
 * Fail-closed under FERPA (`containsStudentRecords === true` throws before any call).
 */
async function synthesizeGeminiDialogueWav(turns, opts = {}) {
  assertCloudTtsPermitted(opts);
  if (!Array.isArray(turns) || turns.length < 2) {
    throw new Error('synthesizeGeminiDialogueWav requires at least 2 turns.');
  }
  const normalizedTurns = turns.map((t, idx) => {
    const text = String((t && t.text) || '').trim();
    if (!text) throw new Error(`Dialogue turn ${idx + 1} requires non-empty text.`);
    const speaker = String((t && t.speaker) || (idx % 2 === 0 ? 'Host' : 'Analyst')).trim();
    const voice = t && t.voice ? String(t.voice).trim() : '';
    const style = t && t.style ? String(t.style).trim() : (opts.style ? String(opts.style).trim() : '');
    const languageHint = t && t.languageHint
      ? String(t.languageHint).trim().slice(0, 32)
      : (opts.languageHint ? String(opts.languageHint).trim().slice(0, 32) : '');
    return { speaker, text, voice, style, languageHint };
  });

  const speakerVoiceMap = new Map();
  const defaultVoices = [
    String(opts.voiceA || 'Kore').trim(),
    String(opts.voiceB || 'Charon').trim(),
  ];
  for (const t of normalizedTurns) {
    if (t.voice) {
      if (!speakerVoiceMap.has(t.speaker)) speakerVoiceMap.set(t.speaker, t.voice);
    } else if (!speakerVoiceMap.has(t.speaker)) {
      const idx = speakerVoiceMap.size;
      if (idx >= 2) {
        throw new Error('synthesizeGeminiDialogueWav supports at most 2 distinct speakers.');
      }
      speakerVoiceMap.set(t.speaker, defaultVoices[idx]);
    }
  }
  if (speakerVoiceMap.size < 2) {
    throw new Error('synthesizeGeminiDialogueWav requires 2 distinct speakers.');
  }

  const pauseMs = Number.isFinite(Number(opts.pauseMs)) ? Math.max(0, Math.min(2000, Number(opts.pauseMs))) : 280;
  const pcmChunks = [];
  let sampleRate = 24000;
  let totalPcmBytes = 0;
  const model = String(opts.model || DEFAULT_GEMINI_TTS_MODEL).trim();

  for (let i = 0; i < normalizedTurns.length; i++) {
    const t = normalizedTurns[i];
    const voice = t.voice || speakerVoiceMap.get(t.speaker);
    const res = await synthesizeGeminiTtsWav({
      apiKey: opts.apiKey,
      model,
      voice,
      text: t.text,
      style: t.style,
      languageHint: t.languageHint,
      fetchImpl: opts.fetchImpl,
      timeoutMs: opts.timeoutMs,
      signal: opts.signal,
      containsStudentRecords: false,
    });
    const extracted = extractPcm16FromWav(res.bytes);
    if (i === 0) {
      sampleRate = extracted.sampleRate;
    } else if (extracted.sampleRate !== sampleRate) {
      throw new Error(`Dialogue sample rate mismatch (${extracted.sampleRate} vs ${sampleRate}).`);
    }
    pcmChunks.push(extracted.pcmData);
    totalPcmBytes += extracted.pcmData.length;
    if (i < normalizedTurns.length - 1 && pauseMs > 0) {
      const silenceSamples = Math.round((sampleRate * pauseMs) / 1000);
      const silenceBuf = Buffer.alloc(silenceSamples * 2, 0);
      pcmChunks.push(silenceBuf);
      totalPcmBytes += silenceBuf.length;
    }
  }

  const wavBytes = wrapPcm16MonoToWav(Buffer.concat(pcmChunks, totalPcmBytes), sampleRate);
  const speakers = Array.from(speakerVoiceMap.entries()).map(([name, voice]) => ({ name, voice }));
  return {
    provider: 'gemini',
    mode: 'dialogue',
    model,
    speakers,
    turnCount: normalizedTurns.length,
    sampleRate,
    durationSec: +(totalPcmBytes / (sampleRate * 2)).toFixed(2),
    languageHint: opts.languageHint ? String(opts.languageHint).trim().slice(0, 32) : null,
    containsStudentRecords: false,
    mimeType: 'audio/wav',
    bytes: wavBytes,
  };
}

function _sleepMs(ms, signal) {
  const wait = Math.max(0, Math.floor(Number(ms) || 0));
  if (wait === 0) return Promise.resolve();
  return new Promise((resolve, reject) => {
    if (signal && signal.aborted) return reject(signal.reason || new Error('Gemini TTS cancelled.'));
    const timer = setTimeout(() => {
      if (signal) signal.removeEventListener('abort', onAbort);
      resolve();
    }, wait);
    // Keep timer ref'd: standalone CLI callers awaiting retry backoff may have no other open handle.
    const onAbort = () => {
      clearTimeout(timer);
      reject(signal.reason || new Error('Gemini TTS cancelled.'));
    };
    if (signal) signal.addEventListener('abort', onAbort, { once: true });
  });
}

function _base64Url(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(String(input), 'utf8');
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function resolveVertexTtsLocation(model, location, strictLocation = false) {
  const m = String(model || DEFAULT_GEMINI_TTS_MODEL).trim();
  const loc = String(location || 'global').trim() || 'global';
  if (GLOBAL_ONLY_VERTEX_TTS_MODELS.has(m) && loc !== 'global') {
    if (strictLocation) {
      throw new Error(`Vertex TTS model ${m} requires location "global" (got "${loc}").`);
    }
    return 'global';
  }
  return loc;
}

function buildVertexTtsEndpoint(projectId, location, model = DEFAULT_GEMINI_TTS_MODEL, apiVersion = 'v1beta1', opts = {}) {
  const loc = resolveVertexTtsLocation(model, location, opts && opts.strictLocation === true);
  const ver = String(apiVersion || 'v1beta1').trim();
  const host = loc === 'global' ? 'aiplatform.googleapis.com' : `${loc}-aiplatform.googleapis.com`;
  return `https://${host}/${encodeURIComponent(ver)}/projects/${encodeURIComponent(projectId)}/locations/${encodeURIComponent(loc)}/publishers/google/models/${encodeURIComponent(model)}:generateContent`;
}

// Strict MCPB-safe loader: checks ONLY explicit path, GOOGLE_APPLICATION_CREDENTIALS,
// or ~/.alloflow/vertex-sa.json with O_NOFOLLOW + 32 KiB bound (never scans Downloads/Desktop).
function loadVertexServiceAccountStrict(explicitPath) {
  const candidates = [
    explicitPath ? String(explicitPath).trim() : '',
    process.env.GOOGLE_APPLICATION_CREDENTIALS ? String(process.env.GOOGLE_APPLICATION_CREDENTIALS).trim() : '',
    path.join(os.homedir(), '.alloflow', 'vertex-sa.json'),
  ].filter(Boolean);
  for (const candidate of candidates) {
    if (!fs.existsSync(candidate)) continue;
    const ls = fs.lstatSync(candidate);
    if (ls.isSymbolicLink() || !ls.isFile() || ls.size < 200 || ls.size > 32768) {
      throw new Error('Vertex service account key must be a regular non-symlink JSON file (200B-32KB).');
    }
    const fd = fs.openSync(candidate, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
    let parsed;
    try {
      const st = fs.fstatSync(fd);
      if (!st.isFile() || st.size < 200 || st.size > 32768) {
        throw new Error('Vertex service account key failed post-open size/type validation.');
      }
      parsed = JSON.parse(fs.readFileSync(fd, 'utf8'), (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v);
    } finally {
      try { fs.closeSync(fd); } catch (_) {}
    }
    if (parsed && parsed.type === 'service_account' && typeof parsed.private_key === 'string' && typeof parsed.client_email === 'string' && typeof parsed.project_id === 'string') {
      return {
        filePath: candidate,
        projectId: parsed.project_id,
        clientEmail: parsed.client_email,
        privateKey: parsed.private_key,
        tokenUri: parsed.token_uri || VERTEX_OAUTH_TOKEN_URL,
      };
    }
  }
  throw new Error('No Vertex GCP Service Account JSON key found. Pass serviceAccountPath, set GOOGLE_APPLICATION_CREDENTIALS, or save to ~/.alloflow/vertex-sa.json.');
}

async function getVertexAccessToken(sa, fetchImpl = fetch, signal = null) {
  const now = Date.now();
  const tokenKey = `${sa.clientEmail}|${sa.tokenUri || VERTEX_OAUTH_TOKEN_URL}`;
  if (_cachedVertexToken.accessToken && _cachedVertexToken.tokenKey === tokenKey && now < _cachedVertexToken.expiresAtMs - 120000) {
    return _cachedVertexToken.accessToken;
  }
  const iat = Math.floor(now / 1000);
  const exp = iat + 3600;
  const header = _base64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = _base64Url(JSON.stringify({
    iss: sa.clientEmail,
    scope: VERTEX_CLOUD_SCOPE,
    aud: sa.tokenUri,
    iat,
    exp,
  }));
  const signingInput = `${header}.${claim}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(signingInput);
  signer.end();
  const assertion = `${signingInput}.${_base64Url(signer.sign(sa.privateKey))}`;
  const res = await fetchImpl(sa.tokenUri, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=${encodeURIComponent('urn:ietf:params:oauth:grant-type:jwt-bearer')}&assertion=${encodeURIComponent(assertion)}`,
    redirect: 'error',
    credentials: 'omit',
    signal: buildRequestSignal(30000, signal),
  });
  const data = await res.json().catch(() => ({}));
  if (!res || !res.ok || !data.access_token) {
    throw new Error(`Vertex OAuth2 token exchange failed (HTTP ${res ? res.status : 0}): ${data.error_description || data.error || 'unknown error'}`);
  }
  _cachedVertexToken = {
    accessToken: data.access_token,
    expiresAtMs: now + (Number(data.expires_in) || 3600) * 1000,
    tokenKey,
  };
  return _cachedVertexToken.accessToken;
}

// Opt-in Vertex AI Gemini 3.8 TTS inside the packaged MCPB (strictly blocks student records,
// enforces location:'global' for gemini-3.8-*, retries 429/503 with jittered backoff).
async function synthesizeVertexGeminiTtsWav(opts = {}) {
  assertCloudTtsPermitted(opts);
  const text = String(opts.text || '').trim();
  if (!text) throw new Error('synthesizeVertexGeminiTtsWav requires non-empty text.');
  if (opts.signal && opts.signal.aborted) {
    throw opts.signal.reason || new Error('Vertex Gemini TTS request cancelled.');
  }
  const model = String(opts.model || DEFAULT_GEMINI_TTS_MODEL).trim();
  const voice = (!opts.voice || opts.voice === 'auto') ? DEFAULT_GEMINI_TTS_VOICE : String(opts.voice).trim();
  const location = resolveVertexTtsLocation(model, opts.location || 'global', opts.strictLocation === true);
  const fetchImpl = typeof opts.fetchImpl === 'function' ? opts.fetchImpl : fetch;
  const timeoutMs = Number.isFinite(opts.timeoutMs) ? Math.max(2000, opts.timeoutMs) : 60000;
  const maxRetries = Number.isInteger(opts.maxRetries) ? Math.max(0, Math.min(8, opts.maxRetries)) : 3;
  const baseRetryMs = Number.isFinite(Number(opts.baseRetryMs)) ? Math.max(10, Number(opts.baseRetryMs)) : 1200;
  const languageHint = opts.languageHint ? String(opts.languageHint).trim().slice(0, 32) : '';
  const langCode = languageHint.toLowerCase().split(/[-_]/)[0];
  const langLabel = langCode ? (LANG_HINT_NAMES[langCode] || languageHint) : '';

  const sa = opts.serviceAccount && typeof opts.serviceAccount === 'object'
    ? opts.serviceAccount
    : loadVertexServiceAccountStrict(opts.serviceAccountPath);
  const token = await getVertexAccessToken(sa, fetchImpl, opts.signal || null);
  const url = buildVertexTtsEndpoint(sa.projectId, location, model, opts.apiVersion || 'v1beta1', { strictLocation: opts.strictLocation === true });

  const callOnce = async (promptText) => {
    let lastErr = null;
    for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
      if (opts.signal && opts.signal.aborted) throw opts.signal.reason || new Error('Vertex Gemini TTS request cancelled.');
      const res = await fetchImpl(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: promptText }] }],
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } },
          },
        }),
        redirect: 'error',
        credentials: 'omit',
        signal: buildRequestSignal(timeoutMs, opts.signal),
      });
      const raw = res && typeof res.text === 'function' ? await res.text() : '';
      let data = null;
      try { data = raw ? JSON.parse(raw, (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v) : null; } catch (_) {}
      if (!res || !res.ok) {
        const status = res ? res.status : 0;
        const msg = (data && data.error && data.error.message) || raw.slice(0, 300) || `HTTP ${status}`;
        const err = new Error(`Vertex Gemini TTS failed (HTTP ${status}): ${msg}`);
        err.status = status;
        lastErr = err;
        if ((status === 429 || status === 500 || status === 502 || status === 503 || status === 504) && attempt < maxRetries) {
          const jitter = Math.floor(Math.random() * Math.max(25, Math.round(baseRetryMs * 0.4)));
          await _sleepMs(Math.min(60000, baseRetryMs * Math.pow(2, attempt) + jitter), opts.signal || null);
          continue;
        }
        throw err;
      }
      const parts = (data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];
      const audioPart = parts.find((p) => p && p.inlineData && typeof p.inlineData.data === 'string' && p.inlineData.data);
      if (!audioPart) {
        const err = new Error('Vertex Gemini TTS returned no audio payload.');
        err.code = 'NO_AUDIO';
        throw err;
      }
      let bytes = Buffer.from(audioPart.inlineData.data, 'base64');
      const mimeType = String(audioPart.inlineData.mimeType || 'audio/L16;rate=24000');
      if (bytes.length >= 4 && bytes.toString('ascii', 0, 4) !== 'RIFF') {
        const rm = /rate=(\d{4,6})/i.exec(mimeType);
        bytes = wrapPcm16MonoToWav(bytes, rm ? Number(rm[1]) : 24000);
      }
      return bytes;
    }
    throw lastErr || new Error('Vertex Gemini TTS failed.');
  };

  let bytes;
  try {
    bytes = await callOnce(text);
  } catch (err) {
    if (err && err.code === 'NO_AUDIO') {
      bytes = await callOnce(`Read aloud clearly${langLabel ? ` in ${langLabel}` : ''}, speaking only these exact words: ${text}`);
    } else {
      throw err;
    }
  }
  return {
    provider: 'vertex-gemini',
    projectId: sa.projectId,
    location,
    model,
    voice,
    languageHint: languageHint || null,
    containsStudentRecords: false,
    mimeType: 'audio/wav',
    bytes,
  };
}

module.exports = {
  GEMINI_TTS_MODELS,
  DEFAULT_GEMINI_TTS_MODEL,
  DEFAULT_GEMINI_TTS_VOICE,
  GEMINI_INTERACTIONS_ENDPOINT,
  GEMINI_TTS_VOICES,
  assertCloudTtsPermitted,
  wrapPcm16MonoToWav,
  extractPcm16FromWav,
  synthesizeGeminiTtsWav,
  synthesizeGeminiDialogueWav,
  buildGeminiTtsBatchJsonl,
  parseGeminiTtsBatchOutput,
  resolveVertexTtsLocation,
  buildVertexTtsEndpoint,
  loadVertexServiceAccountStrict,
  synthesizeVertexGeminiTtsWav,
};
