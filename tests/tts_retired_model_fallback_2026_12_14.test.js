// gemini-2.5-flash-preview-tts can be shut down as early as 2026-12-18. The voice
// code sent one model name with no second name to try, so a shutdown would have
// dropped every read-aloud to on-device or browser voices. A 404 now moves the
// session to the successor name once.
import { beforeAll, beforeEach, afterEach, describe, it, expect, vi } from 'vitest';
import { loadAlloModule } from './setup.js';

const OLD = 'gemini-2.5-flash-preview-tts';
const NEW = 'gemini-3.8-flash-tts';
let M;
beforeAll(() => { loadAlloModule('tts_module.js'); M = window.AlloModules; });
beforeEach(() => {
  vi.spyOn(console, 'log').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals(); vi.restoreAllMocks();
  for (const name of ['_kokoroTTS', '_piperTTS', '__ttsGeminiAuthFailed', '__ttsGeminiQuotaFailed']) delete window[name];
});

const newState = () => ({ queue: Promise.resolve(), botQueue: Promise.resolve(), urlCache: new Map(), rateLimitedUntil: 0 });
const audio = () => ({ ok: true, status: 200, json: async () => ({ candidates: [{ content: { parts: [{ inlineData: { data: 'AQI=', mimeType: 'audio/L16;rate=24000' } }] } }] }) });
const gone = () => ({ ok: false, status: 404, text: async () => '{"error":{"status":"NOT_FOUND"}}' });
function tts(state, model = OLD) {
  return M.createTTS({
    state, apiKey: 'test-key', GEMINI_MODELS: { tts: model },
    AVAILABLE_VOICES: ['Kore'], _isCanvasEnv: false, languageToTTSCode: () => 'en',
    isGlobalMuted: () => false, warnLog: () => {}, debugLog: () => {},
    getLeveledTextLanguage: () => 'English', getCurrentUiLanguage: () => 'English',
    getAiUserConfig: () => ({}), getAi: () => null, setShowKokoroOfferModal: () => {},
  });
}
// Answers each request by the model named in its address.
function stubFetch(byModel) {
  const asked = [];
  vi.stubGlobal('fetch', vi.fn(async (url) => {
    const model = String(url).match(/models\/([^:]+):generateContent/)[1];
    asked.push(model);
    return byModel[model] ? byModel[model]() : gone();
  }));
  return asked;
}

describe('cloud voice: a retired model name falls back to its successor', () => {
  it('keeps using the current model while it still answers', async () => {
    const state = newState();
    const asked = stubFetch({ [OLD]: audio });
    expect((await tts(state).fetchTTSBytes('Hello there.', 'Kore')).bytes.length).toBe(2);
    expect(asked).toEqual([OLD]);
    expect(state.ttsModelSwap).toBeUndefined();
  });

  it('on a 404 retries the same request once on the successor and returns its audio', async () => {
    const state = newState();
    const asked = stubFetch({ [NEW]: audio });
    expect((await tts(state).fetchTTSBytes('Hello there.', 'Kore')).bytes.length).toBe(2);
    expect(asked).toEqual([OLD, NEW]);
    expect(state.ttsModelSwap).toEqual({ from: OLD, to: NEW });
  });

  it('sends later requests in the session straight to the successor', async () => {
    const state = newState();
    const asked = stubFetch({ [NEW]: audio });
    const api = tts(state);
    await api.fetchTTSBytes('First sentence.', 'Kore');
    await api.fetchTTSBytes('Second sentence.', 'Kore');
    expect(asked).toEqual([OLD, NEW, NEW]);
  });

  it('goes back to the original name when the successor also answers 404, and does not loop', async () => {
    const state = newState();
    const asked = stubFetch({});
    const api = tts(state);
    await expect(api.fetchTTSBytes('Hello there.', 'Kore')).rejects.toThrow('API Error: 404');
    expect(asked).toEqual([OLD, NEW]);
    expect(state.ttsModelSwap).toEqual({ from: OLD, to: '' });
    await expect(api.fetchTTSBytes('Again.', 'Kore')).rejects.toThrow('API Error: 404');
    expect(asked).toEqual([OLD, NEW, OLD]);
  });

  it('does not swap a model name that has no listed successor', async () => {
    const state = newState();
    const asked = stubFetch({});
    await expect(tts(state, 'custom-tts-model').fetchTTSBytes('Hello there.', 'Kore')).rejects.toThrow('API Error: 404');
    expect(asked).toEqual(['custom-tts-model']);
    expect(state.ttsModelSwap).toBeUndefined();
  });

  it('does not swap on other failures such as a server error', async () => {
    const state = newState();
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 500, text: async () => 'server error' })));
    await expect(tts(state).fetchTTSBytes('Hello there.', 'Kore')).rejects.toThrow('API Error: 500');
    expect(state.ttsModelSwap).toBeUndefined();
  });
});
