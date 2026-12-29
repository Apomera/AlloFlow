'use strict';

/**
 * Opt-in Gemini TTS provider for AlloFlow MCP (narration_provider: 'gemini').
 * Uses the user's existing GEMINI_API_KEY (via env var, ALLOFLOW_MCP_ENV_PATH, or MCPB config).
 * Never invoked by default ('auto' stays strictly local-first with Kokoro/Piper).
 */

const DEFAULT_GEMINI_TTS_MODEL = 'gemini-3.8-flash-tts';
const DEFAULT_GEMINI_TTS_VOICE = 'Kore';
const GEMINI_INTERACTIONS_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/interactions';

const GEMINI_TTS_VOICES = Object.freeze([
  'Kore', 'Puck', 'Charon', 'Fenrir', 'Aoede', 'Leda', 'Orus', 'Zephyr',
]);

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

async function synthesizeGeminiTtsWav(opts = {}) {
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
  const fetchImpl = typeof opts.fetchImpl === 'function' ? opts.fetchImpl : fetch;
  const timeoutMs = Number.isFinite(opts.timeoutMs) ? Math.max(2000, opts.timeoutMs) : 45000;

  if(opts.containsStudentRecords===true)throw Error('Student records require local narration');
  const {spokenCodes,languageInfo}=require('./remediation_spoken_codes.cjs');
  const speech=spokenCodes(text,opts.languageHint);
  const direction=[languageInfo(opts.languageHint).name,style,speech.direction].filter(Boolean).join('. ');
  const textPart = { type: 'text', text:speech.text };
  if (direction) {
    textPart.annotations = [{ type: 'speech_metadata', style:direction }];
  }

  const body = {
    model,
    input: [{ type: 'user_input', content: [textPart] }],
    response_format: { type: 'audio' },
    generation_config: {
      speech_config: [{ voice }],
    },
  };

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
  if (!b64) {
    throw new Error('Gemini TTS response did not contain an audio payload.');
  }

  let audioBytes = Buffer.from(b64, 'base64');
  if (!audioBytes.length) {
    throw new Error('Gemini TTS response contained an empty audio payload.');
  }
  // If the endpoint returns raw L16 PCM (audio/L16;rate=24000 or audio/pcm), wrap it in a standard WAV header.
  if (/^audio\/(?:l16|pcm)\b/i.test(String(mimeType || '')) && audioBytes.toString('ascii', 0, 4) !== 'RIFF') {
    const rateM = /rate=(\d+)/i.exec(String(mimeType));
    const rate = rateM ? Number(rateM[1]) : 24000;
    audioBytes = wrapPcm16MonoToWav(audioBytes, rate);
    mimeType = 'audio/wav';
  }
  return {
    provider: 'gemini',
    model,
    voice,
    mimeType,
    bytes: audioBytes,
  };
}

module.exports = {
  DEFAULT_GEMINI_TTS_MODEL,
  DEFAULT_GEMINI_TTS_VOICE,
  GEMINI_INTERACTIONS_ENDPOINT,
  GEMINI_TTS_VOICES,
  wrapPcm16MonoToWav,
  synthesizeGeminiTtsWav,
};
