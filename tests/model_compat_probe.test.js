// AI Model Diagnostics → "Run checks" (2026-12-14).
//
// Gemini Canvas blocks ListModels and has no usable DevTools, so the only way to
// learn what that host accepts is to ask from inside the app. probeModelCompat
// (gemini_api_source.jsx) sends fixed test requests and reports, per row, the
// HTTP status, the model Google says it served, thinking tokens and (for voice
// models) the audio container. These tests pin the verdict logic, the request
// shapes it claims to mirror, and the gates that must stop a request.

import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const key = 'synthetic-compat-key';
let createApi;

const json = (status, data) => ({ ok: status >= 200 && status < 300, status, text: async () => JSON.stringify(data) });
const b64 = (bytes) => Buffer.from(bytes).toString('base64');
const WAV = b64(Buffer.concat([Buffer.from('RIFF\x24\x00\x00\x00WAVEfmt '), Buffer.alloc(32)]));
const PCM = b64(Buffer.alloc(48));
const audioReply = (data, mimeType) => json(200, { modelVersion: 'served-voice', candidates: [{ content: { parts: [{ inlineData: { mimeType, data } }] } }] });
const modelOf = (url) => /\/models\/([^:]+):generateContent$/.exec(url)[1];

function harness(respond, extra = {}) {
  const calls = [];
  const fetchMock = vi.fn(async (url, options) => {
    const body = JSON.parse(options.body);
    const call = { url, model: modelOf(url), body, options };
    calls.push(call);
    return respond(call, calls);
  });
  vi.stubGlobal('fetch', fetchMock);
  const api = createApi({
    apiKey: key, _isCanvasEnv: false,
    GEMINI_MODELS: { default: 'synthetic-default', fallback: 'synthetic-fallback', tts: 'synthetic-voice-tts' },
    fetchWithExponentialBackoff: async () => { throw new Error('the probe must use fetch directly'); },
    optimizeImage: async (value) => value, debugLog() {}, warnLog() {}, getAbortSignal: () => null, canvasAuthBackoffMs: [],
    ...extra
  });
  return { api, calls, fetchMock };
}

// A host that honours the thinking level, accepts every name and returns raw PCM.
const friendly = (thoughts = { default: 800, minimal: 0, high: 900 }) => (call) => {
  if (call.body.generationConfig.responseModalities) return audioReply(PCM, 'audio/L16;codec=pcm;rate=24000');
  const level = call.body.generationConfig.thinkingConfig && call.body.generationConfig.thinkingConfig.thinkingLevel;
  const isThinkingRow = call.body.generationConfig.maxOutputTokens === 8192;
  const count = isThinkingRow ? thoughts[level || 'default'] : undefined;
  return json(200, { modelVersion: call.model, usageMetadata: { candidatesTokenCount: 40, ...(count == null ? {} : { thoughtsTokenCount: count }) } });
};

beforeAll(() => { loadAlloModule('gemini_api_module.js'); createApi = window.AlloModules.createGeminiAPI; });
beforeEach(() => { delete window.__alloGeminiModelUsage; });
afterEach(() => {
  vi.restoreAllMocks(); vi.unstubAllGlobals();
  for (const name of ['ALLOFLOW_MANAGED_AI_POLICY', '__alloIsTtsOff', '__alloOfflineOnly', '__alloStudentAiDisabled', '__alloQrStudentMode', '__alloStudentAiCapabilities']) delete window[name];
  localStorage.clear();
});

describe('probeModelCompat: what it sends', () => {
  it('runs thinking, model-name and voice rows in order and exposes itself to the panel', async () => {
    const h = harness(friendly());
    expect(window.probeGeminiModelCompat).toBe(h.api.probeModelCompat);
    const result = await h.api.probeModelCompat();
    expect(result.rows.map((row) => [row.group, row.level, row.model])).toEqual([
      ['thinking', 'default', 'synthetic-default'],
      ['thinking', 'minimal', 'synthetic-default'],
      ['thinking', 'high', 'synthetic-default'],
      ['model', null, 'gemini-3.5-flash-lite'],
      ['model', null, 'gemini-3.6-flash'],
      ['model', null, 'gemini-3.8-flash'],
      ['speech', null, 'synthetic-voice-tts'],
      ['speech', null, 'gemini-3.8-flash-tts'],
      ['speech', null, 'gemini-3.8-flash-lite-tts'],
    ]);
    expect(result.total).toBe(9);
    expect(result.stoppedEarly).toBe(false);
    expect(result.rows[6].control).toBe(true);
  });

  it('sends the thinking level where generateContent expects it, and none on the baseline row', async () => {
    const h = harness(friendly());
    await h.api.probeModelCompat();
    expect(h.calls[0].body.generationConfig.thinkingConfig).toBeUndefined();
    expect(h.calls[1].body.generationConfig.thinkingConfig).toEqual({ thinkingLevel: 'minimal' });
    expect(h.calls[2].body.generationConfig.thinkingConfig).toEqual({ thinkingLevel: 'high' });
    // Same prompt on all three, or the token comparison means nothing.
    expect(new Set(h.calls.slice(0, 3).map((call) => call.body.contents[0].parts[0].text)).size).toBe(1);
  });

  it('sends voice rows in the shape tts_source.jsx uses', async () => {
    const h = harness(friendly());
    await h.api.probeModelCompat();
    const voice = h.calls.find((call) => call.model === 'gemini-3.8-flash-tts');
    expect(voice.body.generationConfig).toEqual({ responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } } });
    expect(voice.options).toMatchObject({ credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error' });
    // The app's own read-aloud source still sends these fields; if it changes, this probe must follow.
    const ttsSource = require('node:fs').readFileSync(resolve(process.cwd(), 'tts_source.jsx'), 'utf8');
    expect(ttsSource).toContain('responseModalities: ["AUDIO"]');
    expect(ttsSource).toContain('prebuiltVoiceConfig: { voiceName: safeVoice }');
  });

  it('keeps the key in a header and out of every URL', async () => {
    const h = harness(friendly());
    await h.api.probeModelCompat();
    for (const call of h.calls) {
      expect(call.url).not.toContain(key);
      expect(call.url).not.toContain('?');
      expect(call.options.headers['x-goog-api-key']).toBe(key);
    }
  });

  it('adds typed names to the right group, without duplicates', async () => {
    const h = harness(friendly());
    const result = await h.api.probeModelCompat({ extraModels: ['models/extra-text', 'gemini-3.6-flash', 'extra-tts', 'synthetic-default'] });
    expect(result.rows.filter((row) => row.group === 'model').map((row) => row.model)).toEqual(['gemini-3.5-flash-lite', 'gemini-3.6-flash', 'gemini-3.8-flash', 'extra-text']);
    expect(result.rows.filter((row) => row.group === 'speech').map((row) => row.model)).toContain('extra-tts');
  });

  it('reports a malformed name without sending it', async () => {
    const h = harness(friendly());
    const result = await h.api.probeModelCompat({ extraModels: ['bad name/../x'] });
    const row = result.rows.find((r) => r.model === 'bad name/../x');
    expect(row).toMatchObject({ note: 'invalid-name', status: null });
    expect(h.calls.some((call) => call.url.includes('bad'))).toBe(false);
  });
});

describe('probeModelCompat: thinking verdict', () => {
  const verdict = async (thoughts) => (await harness(friendly(thoughts)).api.probeModelCompat()).thinking;

  it('says honoured when "high" clearly out-thinks "minimal"', async () => {
    expect(await verdict({ default: 700, minimal: 0, high: 900 })).toBe('honoured');
    expect(await verdict({ default: 700, minimal: undefined, high: 900 })).toBe('honoured');
  });

  it('says no-difference when both levels think about the same', async () => {
    expect(await verdict({ default: 30, minimal: 30, high: 34 })).toBe('no-difference');
    expect(await verdict({ default: 500, minimal: 480, high: 560 })).toBe('no-difference');
  });

  it('says unreported when Google returns no thinking token counts at all', async () => {
    expect(await verdict({ default: undefined, minimal: undefined, high: undefined })).toBe('unreported');
  });

  it('says rejected on HTTP 400 and keeps Google\'s message for the panel', async () => {
    const h = harness((call) => {
      if (call.body.generationConfig.thinkingConfig) return json(400, { error: { message: 'Invalid JSON payload received. Unknown name "thinkingLevel" at \'generation_config.thinking_config\': Cannot find field.' } });
      return friendly()(call);
    });
    const result = await h.api.probeModelCompat();
    expect(result.thinking).toBe('rejected');
    expect(result.rows[1]).toMatchObject({ status: 400, note: 'rejected' });
    expect(result.rows[1].error).toContain('Unknown name "thinkingLevel"');
    // The baseline row and the rest still ran.
    expect(result.rows[0].status).toBe(200);
    expect(result.rows).toHaveLength(9);
  });

  it('says inconclusive when a thinking row fails for another reason', async () => {
    const h = harness((call) => (call.body.generationConfig.thinkingConfig && call.body.generationConfig.thinkingConfig.thinkingLevel === 'high' ? json(503, { error: { message: 'overloaded' } }) : friendly()(call)));
    expect((await h.api.probeModelCompat()).thinking).toBe('inconclusive');
  });
});

describe('probeModelCompat: model names and voice results', () => {
  it('marks a rerouted name and records requested → served in the session ledger', async () => {
    const h = harness((call) => (call.model === 'gemini-3.6-flash' ? json(200, { modelVersion: 'gemini-3.5-flash-lite' }) : friendly()(call)));
    const result = await h.api.probeModelCompat();
    expect(result.rows.find((row) => row.model === 'gemini-3.6-flash')).toMatchObject({ note: 'rerouted', served: 'gemini-3.5-flash-lite' });
    expect(result.rows.find((row) => row.model === 'gemini-3.8-flash')).toMatchObject({ note: 'ok', served: 'gemini-3.8-flash' });
    expect(window.__alloGeminiModelUsage['gemini-3.6-flash → gemini-3.5-flash-lite']).toMatchObject({ divergent: true, count: 1 });
  });

  it('marks 403 and 404 as unavailable on this connection', async () => {
    const h = harness((call) => {
      if (call.model === 'gemini-3.8-flash') return json(404, { error: { message: 'models/gemini-3.8-flash is not found for API version v1beta' } });
      if (call.model === 'gemini-3.8-flash-tts') return json(403, { error: { message: 'Permission denied' } });
      return friendly()(call);
    });
    const result = await h.api.probeModelCompat();
    expect(result.rows.find((row) => row.model === 'gemini-3.8-flash')).toMatchObject({ status: 404, note: 'unavailable' });
    expect(result.rows.find((row) => row.model === 'gemini-3.8-flash-tts')).toMatchObject({ status: 403, note: 'unavailable' });
  });

  it('tells a complete WAV file from raw PCM, which decides whether read-aloud may wrap it', async () => {
    const h = harness((call) => {
      if (call.model === 'gemini-3.8-flash-tts') return audioReply(WAV, 'audio/wav');
      if (call.model === 'gemini-3.8-flash-lite-tts') return json(200, { candidates: [{ content: { parts: [{ text: 'no audio here' }] } }] });
      return friendly()(call);
    });
    const result = await h.api.probeModelCompat();
    expect(result.rows.find((row) => row.model === 'synthetic-voice-tts')).toMatchObject({ note: 'pcm', wavHeader: false, audioMime: 'audio/L16;codec=pcm;rate=24000' });
    expect(result.rows.find((row) => row.model === 'gemini-3.8-flash-tts')).toMatchObject({ note: 'wav', wavHeader: true, audioMime: 'audio/wav' });
    expect(result.rows.find((row) => row.model === 'gemini-3.8-flash-lite-tts')).toMatchObject({ note: 'no-audio', status: 200 });
  });

  it('stops asking once the quota is spent', async () => {
    const h = harness((call, calls) => (calls.length === 2 ? json(429, { error: { message: 'Quota exceeded' } }) : friendly()(call)));
    const result = await h.api.probeModelCompat();
    expect(h.fetchMock).toHaveBeenCalledTimes(2);
    expect(result.rows).toHaveLength(2);
    expect(result.rows[1]).toMatchObject({ status: 429, note: 'quota' });
    expect(result.stoppedEarly).toBe(true);
    expect(result.thinking).toBe('not-run');
  });

  it('redacts a key that Google echoes back in an error', async () => {
    const h = harness((call) => (call.model === 'gemini-3.6-flash' ? json(400, { error: { message: 'API key AIzaSyA-synthetic-synthetic-synthetic-1234 is not valid' } }) : friendly()(call)));
    const row = (await h.api.probeModelCompat()).rows.find((r) => r.model === 'gemini-3.6-flash');
    expect(row.error).not.toContain('AIzaSyA-synthetic');
  });

  it('survives a network failure on one row', async () => {
    const h = harness((call) => { if (call.model === 'gemini-3.6-flash') throw new TypeError('Failed to fetch'); return friendly()(call); });
    const result = await h.api.probeModelCompat();
    expect(result.rows.find((row) => row.model === 'gemini-3.6-flash')).toMatchObject({ note: 'network', status: null });
    expect(result.rows).toHaveLength(9);
  });

  it('reports progress after every row', async () => {
    const seen = [];
    const h = harness(friendly());
    await h.api.probeModelCompat({ onRow: (rows, total) => seen.push([rows.length, total]) });
    expect(seen).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => [n, 9]));
  });

  it('retries one Canvas 401 so a rotating token is not read as "model not allowed"', async () => {
    let first = true;
    const h = harness((call) => {
      if (call.model === 'gemini-3.6-flash' && first) { first = false; return json(401, { error: { message: 'token expired' } }); }
      return friendly()(call);
    }, { _isCanvasEnv: true });
    const result = await h.api.probeModelCompat();
    expect(result.rows.find((row) => row.model === 'gemini-3.6-flash')).toMatchObject({ status: 200, note: 'ok' });
    expect(h.calls.filter((call) => call.model === 'gemini-3.6-flash')).toHaveLength(2);
  }, 10000);
});

describe('probeModelCompat: gates that must stop a request', () => {
  it('sends nothing without a key outside Canvas', async () => {
    const h = harness(friendly(), { apiKey: '' });
    expect(await h.api.probeModelCompat()).toMatchObject({ skipped: 'no-api-key', rows: [] });
    expect(h.fetchMock).not.toHaveBeenCalled();
  });

  it('sends nothing in offline-only mode', async () => {
    window.__alloOfflineOnly = true;
    const h = harness(friendly());
    expect(await h.api.probeModelCompat()).toMatchObject({ skipped: 'offline', rows: [] });
    expect(h.fetchMock).not.toHaveBeenCalled();
  });

  it('refuses outright when student AI is off', async () => {
    window.__alloStudentAiDisabled = true;
    const h = harness(friendly());
    await expect(h.api.probeModelCompat()).rejects.toMatchObject({ code: 'allo/ai-disabled' });
    expect(h.fetchMock).not.toHaveBeenCalled();
  });

  it('refuses outright on a managed deployment that has not approved this connection', async () => {
    window.ALLOFLOW_MANAGED_AI_POLICY = { version: 1, connections: [{ backend: 'gemini', baseUrl: 'https://generativelanguage.googleapis.com/v1beta', apiKeySha256: [createHash('sha256').update('some-other-key').digest('hex')] }] };
    const h = harness(friendly());
    await expect(h.api.probeModelCompat()).rejects.toMatchObject({ code: 'managed-ai-blocked' });
    expect(h.fetchMock).not.toHaveBeenCalled();
  });

  it('runs text rows but no voice rows on a managed deployment, which approves text only', async () => {
    window.ALLOFLOW_MANAGED_AI_POLICY = { version: 1, connections: [{ backend: 'gemini', baseUrl: 'https://generativelanguage.googleapis.com/v1beta', apiKeySha256: [createHash('sha256').update(key).digest('hex')] }] };
    const h = harness(friendly());
    const result = await h.api.probeModelCompat();
    const speech = result.rows.filter((row) => row.group === 'speech');
    expect(speech).toHaveLength(3);
    for (const row of speech) expect(row).toMatchObject({ note: 'blocked', error: 'policy', status: null });
    expect(h.calls.some((call) => call.body.generationConfig.responseModalities)).toBe(false);
    expect(result.rows.filter((row) => row.group !== 'speech').every((row) => row.status === 200)).toBe(true);
  });

  it.each([
    ['voice is turned off', () => { window.__alloIsTtsOff = () => true; }, 'voice-off'],
    ['a student QR session', () => { window.__alloQrStudentMode = true; }, 'student-mode'],
    ['a student without the audio capability', () => { window.__alloStudentAiCapabilities = { text: true, audio: false }; }, 'student-mode'],
  ])('sends no voice request when %s', async (_label, arrange, reason) => {
    arrange();
    const h = harness(friendly());
    const result = await h.api.probeModelCompat();
    for (const row of result.rows.filter((r) => r.group === 'speech')) expect(row).toMatchObject({ note: 'blocked', error: reason, status: null });
    expect(h.calls.some((call) => call.body.generationConfig.responseModalities)).toBe(false);
  });
});

describe('AI Model Diagnostics panel: Run checks', () => {
  const MODULES_DIR = resolve(process.cwd(), 'desktop/web-app/node_modules');
  let React, ReactDOMClient, act, Section, container, root;

  const mount = async () => {
    await act(async () => { root.render(React.createElement(Section, { t: () => '', _isCanvasEnv: true, GEMINI_MODELS: { default: 'synthetic-default' } })); });
  };
  const runButton = () => container.querySelector('#ai-model-compat-checks button');
  const click = async (el) => { await act(async () => { el.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true })); }); };
  const row = (over) => ({ group: 'model', level: null, model: 'm', control: false, status: 200, served: 'm', thoughtTokens: null, outputTokens: null, ms: 1234, audioMime: null, audioBytes: null, wavHeader: null, note: 'ok', error: '', ...over });

  beforeAll(() => {
    React = require(resolve(MODULES_DIR, 'react'));
    ReactDOMClient = require(resolve(MODULES_DIR, 'react-dom/client'));
    ({ act } = require(resolve(MODULES_DIR, 'react-dom/test-utils')));
    global.React = window.React = React;
    global.IS_REACT_ACT_ENVIRONMENT = true;
    loadAlloModule('view_misc_modals_module.js');
    Section = window.AlloModules.ModelDiagnosticsSection;
    if (!Section) throw new Error('ModelDiagnosticsSection did not register');
  });
  beforeEach(() => { container = document.createElement('div'); document.body.appendChild(container); root = ReactDOMClient.createRoot(container); });
  afterEach(async () => { await act(async () => root.unmount()); container.remove(); delete window.probeGeminiModelCompat; });

  it('shows the verdict, one table row per check, and a copyable text version', async () => {
    const rows = [
      row({ group: 'thinking', level: 'default', model: 'synthetic-default', served: 'gemini-3.5-flash-lite', thoughtTokens: 12, note: 'rerouted' }),
      row({ group: 'thinking', level: 'minimal', model: 'synthetic-default', served: 'gemini-3.5-flash-lite', thoughtTokens: 0, note: 'rerouted' }),
      row({ group: 'thinking', level: 'high', model: 'synthetic-default', served: 'gemini-3.5-flash-lite', thoughtTokens: 1450, ms: 9870, note: 'rerouted' }),
      row({ model: 'gemini-3.8-flash', status: 404, served: null, note: 'unavailable', error: 'models/gemini-3.8-flash is not found' }),
      row({ group: 'speech', model: 'gemini-3.8-flash-tts', served: null, audioMime: 'audio/wav', wavHeader: true, note: 'wav' }),
    ];
    const probe = vi.fn(async (options) => { options.onRow(rows.slice(0, 2), 5); return { skipped: null, rows, thinking: 'honoured', total: 5 }; });
    window.probeGeminiModelCompat = probe;
    await mount();
    expect(container.querySelector('#ai-model-compat-checks table')).toBeNull();
    container.querySelector('#ai-model-compat-extra').value = '';
    await click(runButton());
    expect(probe).toHaveBeenCalledOnce();
    expect(probe.mock.calls[0][0].extraModels).toEqual([]);
    const status = container.querySelector('#ai-model-compat-checks [role="status"]');
    expect(status.getAttribute('aria-live')).toBe('polite');
    expect(status.textContent).toContain('Thinking level is honoured here');
    expect(status.textContent).toContain('1450');
    const bodyRows = container.querySelectorAll('#ai-model-compat-checks tbody tr');
    expect(bodyRows).toHaveLength(5);
    expect(bodyRows[2].textContent).toContain('Thinking: high');
    expect(bodyRows[2].textContent).toContain('1,450');
    expect(bodyRows[2].textContent).toContain('9.9s');
    expect(bodyRows[3].textContent).toContain('Not available on this connection');
    expect(bodyRows[3].textContent).toContain('is not found');
    expect(bodyRows[4].textContent).toContain('complete WAV file (audio/wav)');
    expect(container.querySelectorAll('#ai-model-compat-checks thead th[scope="col"]')).toHaveLength(7);
    expect(container.querySelector('#ai-model-compat-checks caption')).toBeTruthy();
    const text = container.querySelector('#ai-model-compat-text').value;
    expect(text.split('\n')).toHaveLength(6);
    expect(text).toContain('gemini-3.8-flash | HTTP 404');
    expect(runButton().disabled).toBe(false);
  });

  it('passes typed model names through, trimmed and capped', async () => {
    const probe = vi.fn(async () => ({ skipped: null, rows: [], thinking: 'not-run' }));
    window.probeGeminiModelCompat = probe;
    await mount();
    const input = container.querySelector('#ai-model-compat-extra');
    await act(async () => {
      Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, ' a-1, b-2  c-3,,d,e,f,g ');
      input.dispatchEvent(new window.Event('input', { bubbles: true }));
    });
    await click(runButton());
    expect(probe.mock.calls[0][0].extraModels).toEqual(['a-1', 'b-2', 'c-3', 'd', 'e', 'f']);
  });

  it.each([
    ['rejected', 'The thinking level setting was rejected'],
    ['no-difference', 'appears to ignore the thinking level'],
    ['unreported', 'did not report thinking tokens'],
    ['inconclusive', 'there is no verdict'],
  ])('words the %s verdict plainly', async (thinking, expected) => {
    window.probeGeminiModelCompat = async () => ({ skipped: null, rows: [row({ group: 'thinking', level: 'minimal' }), row({ group: 'thinking', level: 'high' })], thinking });
    await mount();
    await click(runButton());
    expect(container.querySelector('#ai-model-compat-checks [role="status"]').textContent).toContain(expected);
  });

  it('says so when nothing was sent', async () => {
    window.probeGeminiModelCompat = async () => ({ skipped: 'no-api-key', rows: [], thinking: 'not-run' });
    await mount();
    await click(runButton());
    expect(container.querySelector('#ai-model-compat-checks [role="status"]').textContent).toContain('nothing was sent');
    expect(container.querySelector('#ai-model-compat-checks table')).toBeNull();
  });

  it('shows a redacted error when the probe refuses, and recovers the button', async () => {
    window.probeGeminiModelCompat = async () => { throw new Error('blocked for key AIzaSyA-synthetic-synthetic-synthetic-1234'); };
    await mount();
    await click(runButton());
    const section = container.querySelector('#ai-model-compat-checks');
    expect(section.textContent).toContain('blocked for key');
    expect(section.textContent).not.toContain('AIzaSyA-synthetic');
    expect(runButton().disabled).toBe(false);
  });

  it('explains itself when the probe has not loaded', async () => {
    await mount();
    await click(runButton());
    expect(container.querySelector('#ai-model-compat-checks').textContent).toContain('not loaded yet');
  });
});
