'use strict';

/**
 * Opt-in Gemini TTS provider for AlloFlow MCP (narration_provider: 'gemini').
 * Uses the user's existing GEMINI_API_KEY (via env var, ALLOFLOW_MCP_ENV_PATH, or MCPB config).
 * Never invoked by default ('auto' stays strictly local-first with Kokoro/Piper).
 */

const GEMINI_TTS_MODELS = Object.freeze([
  'gemini-3.8-flash-tts',
  'gemini-3.8-flash-lite-tts',
]);
const DEFAULT_GEMINI_TTS_MODEL = GEMINI_TTS_MODELS[0];
const DEFAULT_GEMINI_TTS_VOICE = 'Kore';
const GEMINI_INTERACTIONS_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/interactions';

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

function buildSpeechRequestBody({ text, model, voice, style, languageHint }) {
  const textPart = { type: 'text', text };
  // Gemini 3.8 Interactions API speech_metadata accepts `style` (not `language_code`).
  // Fold languageHint cleanly into `style` when provided so multilingual pronunciation stays guided.
  const baseStyle = String(style || '').trim();
  const langCode = String(languageHint || '').trim().toLowerCase().split(/[-_]/)[0];
  const langLabel = langCode ? (LANG_HINT_NAMES[langCode] || languageHint) : '';
  const mergedStyle = baseStyle && langLabel
    ? `${baseStyle}; spoken clearly in ${langLabel}`
    : (baseStyle || (langLabel ? `clear natural speech in ${langLabel}` : ''));
  if (mergedStyle) {
    textPart.annotations = [{ type: 'speech_metadata', style: mergedStyle }];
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
  const voice = (!opts.voice || opts.voice === 'auto') ? DEFAULT_GEMINI_TTS_VOICE : String(opts.voice).trim();
  const style = opts.style ? String(opts.style).trim() : '';
  const languageHint = opts.languageHint ? String(opts.languageHint).trim().slice(0, 32) : '';
  const fetchImpl = typeof opts.fetchImpl === 'function' ? opts.fetchImpl : fetch;
  const timeoutMs = Number.isFinite(opts.timeoutMs) ? Math.max(2000, opts.timeoutMs) : 45000;

  const body = buildSpeechRequestBody({ text, model, voice, style, languageHint });

  const res = await fetchImpl(GEMINI_INTERACTIONS_ENDPOINT, {
    method: 'POST',
    headers: {
      'x-goog-api-key': apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
    redirect: 'error',
    signal: buildRequestSignal(timeoutMs, opts.signal),
  });

  if (!res || !res.ok) {
    const rawErr = res && typeof res.text === 'function' ? (await res.text()).slice(0, 400) : '';
    const errText = rawErr
      .split(apiKey).join('[REDACTED_KEY]')
      .replace(/\bAIza[A-Za-z0-9_-]{20,}\b/g, '[REDACTED_KEY]');
    throw new Error(`Gemini TTS request failed (HTTP ${res ? res.status : 0}): ${errText}`);
  }

  const data = await res.json();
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
};
