import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

let createTTS;
let realFastApi;

beforeAll(() => {
  loadAlloModule('tts_module.js');
  loadAlloModule('kokoro_fast_tts_loader.js');
  createTTS = window.AlloModules.createTTS;
  realFastApi = window._kokoroFastTTS;
  if (!createTTS) throw new Error('createTTS did not register');
  if (!realFastApi) throw new Error('_kokoroFastTTS did not register');
});

afterEach(() => {
  vi.unstubAllGlobals();
  for (const key of [
    '__ttsGeminiAuthFailed',
    '__ttsGeminiQuotaFailed',
    '__kokoroOfferShown',
    '__kokoroOfferDeclined',
    '__kokoroTTSDownloading',
    '__kokoroFastTTSDownloading',
    '_kokoroTTS',
    '_kokoroFastTTS',
    '_piperTTS',
    '__loadKokoroTTS',
    '__loadKokoroFastTTS',
    '__alloStudentAiDisabled',
    '_isDesktopBundledApp',
  ]) {
    delete window[key];
  }
  if (window.AlloModules) delete window.AlloModules.AlloCommands;
  window.__alloTtsTrace = [];
});

const freshState = () => ({ queue: [], botQueue: [], urlCache: new Map(), rateLimitedUntil: 0 });
const okAudio = () => ({
  ok: true,
  status: 200,
  json: async () => ({ candidates: [{ content: { parts: [{ inlineData: { data: 'AQI=' } }] } }] }),
});
const stubBlobUrl = (value) => {
  vi.stubGlobal('URL', Object.assign(Object.create(URL), {
    createObjectURL: vi.fn(() => value),
    revokeObjectURL: vi.fn(),
  }));
};

function makeCanvasTTS(state, overrides = {}) {
  return createTTS({
    state,
    apiKey: 'canvas-injected-key',
    GEMINI_MODELS: { tts: 'test-tts-model' },
    AVAILABLE_VOICES: ['Kore', 'Puck'],
    _isCanvasEnv: true,
    languageToTTSCode: (lang) => (String(lang || 'English').toLowerCase().startsWith('span') ? 'es' : 'en'),
    isGlobalMuted: () => false,
    warnLog: () => {},
    debugLog: () => {},
    getLeveledTextLanguage: () => 'English',
    getCurrentUiLanguage: () => 'English',
    getAiUserConfig: () => ({ ttsProvider: 'auto' }),
    getAi: () => null,
    setShowKokoroOfferModal: () => {},
    ...overrides,
  });
}

describe('Heart Fast loader K-12 text normalizer & asset integrity', () => {
  it('normalizes K-12 acronyms, abbreviations, fractions, math, and ranges without mangling dates or prose', () => {
    const norm = realFastApi.normalizeText;
    expect(typeof norm).toBe('function');

    expect(norm('Students with IEPs receive UDL supports in ELA and SEL.')).toBe(
      'Students with I E Ps receive U D L supports in E L A and S E L.'
    );
    expect(norm('STEM labs and NASA missions stay natural.')).toBe(
      'STEM labs and NASA missions stay natural.'
    );
    expect(norm('In WWII (1939-1945), Lt. Cdr. Jones read pp. 12-14.')).toBe(
      'In World War Two (1939 to 1945), Lieutenant Commander Jones read pages 12 to 14.'
    );
    expect(norm('Solve 3/4 + 1/2 = 1.25 and 6 × 2 ÷ 3 ≠ 5.')).toBe(
      'Solve three fourths plus one half equals 1.25 and 6 times 2 divided by 3 does not equal 5.'
    );
    expect(norm('Date: 12/22/2026. Here is the word... cat.')).toBe(
      'Date: 12/22/2026. Here is the word... cat.'
    );
    expect(norm('Dr. Martin Luther King Jr. spoke in Washington.')).toBe(
      'Dr. Martin Luther King Junior spoke in Washington.'
    );
    expect(norm('Speech by Dr. Martin Luther King Jr.')).toBe(
      'Speech by Dr. Martin Luther King Junior.'
    );
  });

  it('ships exact pinned Apache-2.0 assets (all 10 voices + lexicon + tokenizer) with SHA-256 and desktop mirror parity', () => {
    const assets = realFastApi.assets;
    expect(realFastApi.voices).toHaveLength(10);
    expect(Object.keys(assets.voices)).toHaveLength(10);
    for (const spec of [assets.model, assets.lexicon, assets.tokenizer, ...Object.values(assets.voices)]) {
      const rootFile = path.join(ROOT, spec.path);
      const mirrorFile = path.join(ROOT, 'desktop', 'web-app', 'public', spec.path);
      expect(fs.existsSync(rootFile), spec.path).toBe(true);
      expect(fs.existsSync(mirrorFile), 'mirror ' + spec.path).toBe(true);
      const bytes = fs.readFileSync(rootFile);
      expect(bytes.byteLength, spec.path + ' bytes').toBe(spec.bytes);
      const sha256 = createHash('sha256').update(bytes).digest('hex');
      expect(sha256, spec.path + ' sha256').toBe(spec.sha256);
      expect(fs.readFileSync(mirrorFile).equals(bytes), 'mirror bytes ' + spec.path).toBe(true);
    }
    expect(fs.existsSync(path.join(ROOT, 'runtime_assets', 'tts', 'NOTICE.txt'))).toBe(true);
    expect(fs.readFileSync(path.join(ROOT, 'desktop', 'web-app', 'public', 'kokoro_fast_tts_loader.js')).equals(
      fs.readFileSync(path.join(ROOT, 'kokoro_fast_tts_loader.js'))
    )).toBe(true);
  });

  it('registers all 10 fast voices at the top of the frozen KOKORO_VOICES catalog', () => {
    if (window.AlloModules) delete window.AlloModules.VoiceConfig;
    loadAlloModule('voice_config_module.js');
    expect(window.AlloModules.VoiceConfig.FAST_KOKORO_VOICE_ID).toBe('af_heart_fast');
    expect(window.AlloModules.VoiceConfig.FAST_KOKORO_VOICE_IDS).toHaveLength(10);
    expect(window.KOKORO_VOICES[0].id).toBe('af_heart_fast');
    expect(window.KOKORO_VOICES.filter((v) => /_fast$/i.test(v.id))).toHaveLength(10);
    expect(Object.isFrozen(window.KOKORO_VOICES)).toBe(true);
    expect(Object.isFrozen(window.KOKORO_VOICES[0])).toBe(true);
  });
});

describe('Choice B routing in tts_module.js', () => {
  it('keeps Gemini Cloud first in Canvas Auto when quota is healthy', async () => {
    const state = freshState();
    stubBlobUrl('blob:gemini-healthy');
    const fetchMock = vi.fn().mockResolvedValueOnce(okAudio());
    vi.stubGlobal('fetch', fetchMock);
    const fastSpeak = vi.fn(async () => 'blob:heart-fast-unused');
    window._kokoroFastTTS = { ready: true, speak: fastSpeak };

    const { callTTS } = makeCanvasTTS(state);
    const url = await callTTS('Read this story with expression.', 'Kore', 1, 2, 'English');

    expect(url).toBe('blob:gemini-healthy');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fastSpeak).not.toHaveBeenCalled();
  });

  it('routes explicit af_heart_fast directly to Heart Fast in Canvas (skipping Gemini)', async () => {
    const state = freshState();
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const fastSpeak = vi.fn(async () => 'blob:heart-fast-explicit');
    window.__loadKokoroFastTTS = vi.fn(async () => {
      window._kokoroFastTTS = { ready: true, speak: fastSpeak, ownsUrl: (u) => u === 'blob:heart-fast-explicit', invalidateUrl: vi.fn(() => true) };
      return true;
    });

    let resolvedProfile = null;
    const { callTTS } = makeCanvasTTS(state);
    const url = await callTTS('Photosynthesis happens in chloroplasts.', 'af_heart_fast', 1, {
      language: 'English',
      onResolvedProfile: (p) => { resolvedProfile = p; },
    });

    expect(url).toBe('blob:heart-fast-explicit');
    expect(fetchMock).not.toHaveBeenCalled();
    expect(window.__loadKokoroFastTTS).toHaveBeenCalledTimes(1);
    expect(fastSpeak).toHaveBeenCalledTimes(1);
    expect(resolvedProfile?.engine).toBe('kokoro-fast-browser');
    expect(resolvedProfile?.voice).toBe('af_heart_fast');
    expect(window.__alloTtsCacheOwnsUrl('blob:heart-fast-explicit')).toBe(true);
  });

  it('defers af_heart_fast to Gemini Cloud for non-English passages', async () => {
    const state = freshState();
    stubBlobUrl('blob:gemini-spanish');
    const fetchMock = vi.fn().mockResolvedValueOnce(okAudio());
    vi.stubGlobal('fetch', fetchMock);
    const fastSpeak = vi.fn(async () => 'blob:should-not-speak-spanish');
    window._kokoroFastTTS = { ready: true, speak: fastSpeak };

    const { callTTS } = makeCanvasTTS(state);
    const url = await callTTS('Hola estudiantes, bienvenidos a la clase.', 'af_heart_fast', 1, 2, 'Spanish');

    expect(url).toBe('blob:gemini-spanish');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fastSpeak).not.toHaveBeenCalled();
  });

  it('uses ready Heart Fast on Canvas 429 cooldown before full Kokoro or browser fallback', async () => {
    const state = freshState();
    state.rateLimitedUntil = Date.now() + 60000;
    const fastSpeak = vi.fn(async () => 'blob:heart-fast-quota-rescue');
    const fullSpeak = vi.fn(async () => 'blob:full-kokoro');
    window._kokoroFastTTS = { ready: true, speak: fastSpeak };
    window._kokoroTTS = { ready: true, speak: fullSpeak };
    const offerModal = vi.fn();

    const { callTTS } = makeCanvasTTS(state, { setShowKokoroOfferModal: offerModal });
    const url = await callTTS('Quota hit rescue sentence.', 'Kore', 1, 2, 'English');

    expect(url).toBe('blob:heart-fast-quota-rescue');
    expect(fastSpeak).toHaveBeenCalledTimes(1);
    expect(fullSpeak).not.toHaveBeenCalled();
    expect(offerModal).not.toHaveBeenCalled();
  });

  it('never starts a download under Student AI-Off, but uses already-cached Heart Fast locally', async () => {
    window.__alloStudentAiDisabled = true;
    const state = freshState();
    const loader = vi.fn(async () => {
      window._kokoroFastTTS = { ready: true, speak: vi.fn(async () => 'blob:student-cached-fast') };
      return true;
    });
    window.__loadKokoroFastTTS = loader;
    window.AlloModules.AlloCommands = { modelCache: { hasKokoroFast: async () => false, hasKokoro: async () => false } };

    const { callTTS } = makeCanvasTTS(state);
    const miss = await callTTS('No surprise download for students.', 'af_heart_fast', 1, 2, 'English');
    expect(miss).toBeNull();
    expect(loader).not.toHaveBeenCalled();

    // Now mark as already saved on device — waking cached local weights is allowed.
    window.AlloModules.AlloCommands = { modelCache: { hasKokoroFast: async () => true, hasKokoro: async () => false } };
    const hit = await callTTS('Already cached local read aloud.', 'af_heart_fast', 1, 2, 'English');
    expect(hit).toBe('blob:student-cached-fast');
    expect(loader).toHaveBeenCalledTimes(1);
  });

  it('streams explicit af_heart_fast through callTTSDirect for AlloBot', async () => {
    const state = freshState();
    const speakStreaming = vi.fn(async () => 'blob:heart-fast-stream');
    window._kokoroFastTTS = { ready: true, speakStreaming };

    const { callTTSDirect } = makeCanvasTTS(state);
    const url = await callTTSDirect('Hello! Let us check the next question together.', 'af_heart_fast', 1, { language: 'English' });
    expect(url).toBe('blob:heart-fast-stream');
    expect(speakStreaming).toHaveBeenCalledTimes(1);
  });
});

describe('KokoroOfferModal Heart Fast upgrade', () => {
  it('offers Heart Fast (~2.3 MB) and selects af_heart_fast when __loadKokoroFastTTS is available', async () => {
    const React = require(path.resolve(ROOT, 'desktop/web-app/node_modules/react'));
    const { createRoot } = require(path.resolve(ROOT, 'desktop/web-app/node_modules/react-dom/client'));
    globalThis.React = window.React = React;
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    loadAlloModule('view_kokoro_offer_modal_module.js');
    const { KokoroOfferModal } = window.AlloModules.KokoroOfferModal;

    const toasts = [];
    const setSelectedVoice = vi.fn();
    const close = vi.fn();
    window.__loadKokoroFastTTS = vi.fn(async () => {
      window._kokoroFastTTS = { ready: true };
      return true;
    });

    const host = document.createElement('div');
    document.body.append(host);
    const root = createRoot(host);
    await React.act(async () => {
      root.render(React.createElement(KokoroOfferModal, {
        setShowKokoroOfferModal: close,
        setSelectedVoice,
        addToast: (m, k) => toasts.push([k, m]),
      }));
    });

    expect(host.textContent).toContain('~2.3 MB');
    const downloadBtn = [...host.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Download Voice');
    await React.act(async () => {
      downloadBtn.click();
      await Promise.resolve();
      await Promise.resolve();
    });
    await React.act(async () => root.unmount());
    host.remove();

    expect(close).toHaveBeenCalledWith(false);
    expect(window.__loadKokoroFastTTS).toHaveBeenCalledTimes(1);
    expect(setSelectedVoice).toHaveBeenCalledWith('af_heart_fast');
    expect(toasts.map(([k]) => k)).toEqual(['info', 'success']);
    expect(toasts[0][1]).toMatch(/2\.3 MB/);
  });
});

describe('Packets voice engine, i18n keys & CDN verification polish', () => {
  it('supports Heart Fast (en-fast / af_heart_fast) in packets_voice_engine.js without breaking Kokoro default', async () => {
    const vm = require('node:vm');
    const engineSrc = fs.readFileSync(path.join(ROOT, 'packets_voice_engine.js'), 'utf8');
    const wavHeader = new Uint8Array(64);
    wavHeader.set([0x52, 0x49, 0x46, 0x46, 56, 0, 0, 0, 0x57, 0x41, 0x56, 0x45]);
    const loadedScripts = [];
    let fastInitCalls = 0;
    const fastSpeakCalls = [];
    const fakeWin = {
      document: {
        head: {
          appendChild(el) {
            loadedScripts.push(el.src);
            if (el.src === 'packets_audio_kit.js') {
              fakeWin.AlloPacketAudioKit = { wavInfo: () => ({ size: 20, byteRate: 48000 }) };
            } else if (el.src === 'runtime_graph_host.js') {
              fakeWin._alloInstallRuntimeGraphHost = () => {
                fakeWin.__alloCreateVerifiedWorker = () => {};
              };
            } else if (el.src === 'kokoro_fast_tts_loader.js') {
              fakeWin._kokoroFastTTS = {
                ready: true,
                init: async () => { fastInitCalls++; return true; },
                speak: async (text, voice, speed, opts) => {
                  fastSpeakCalls.push({ text, voice, speed, opts });
                  return 'blob:packets-heart-fast-word';
                },
              };
            }
            queueMicrotask(() => el.onload && el.onload());
          },
        },
        createElement() { return {}; },
      },
      fetch: async (url) => {
        if (url === 'engine_runtime_integrity.json') return { ok: true, json: async () => ({ graphs: { ort121: {} } }) };
        if (url === 'blob:packets-heart-fast-word') return { ok: true, headers: { get: () => String(wavHeader.byteLength) }, arrayBuffer: async () => wavHeader.buffer };
        return { ok: false };
      },
      setTimeout,
      clearTimeout,
    };
    vm.runInNewContext(engineSrc, { window: fakeWin, setTimeout, clearTimeout, Promise, Uint8Array, Error, Number, String, RegExp, Object, isFinite });
    const api = fakeWin.AlloPacketVoiceEngine;
    expect(api.isReady('en-fast')).toBe(false);
    await api.get(null, 'en-fast');
    expect(api.isReady('en-fast')).toBe(true);
    expect(api.isReady('af_heart_fast')).toBe(true);
    expect(fastInitCalls).toBe(1);
    expect(loadedScripts).toContain('kokoro_fast_tts_loader.js');
    expect(loadedScripts).not.toContain('kokoro_tts_loader.js');

    const bytes = await api.speak('backpack', 'af_heart_fast', { word: true });
    expect(bytes).toBeInstanceOf(Uint8Array);
    expect(bytes.length).toBe(64);
    expect(fastSpeakCalls).toHaveLength(1);
    expect(fastSpeakCalls[0].voice).toBe('af_heart_fast');
    expect(fastSpeakCalls[0].opts.wordRecipe).toEqual({ id: 'v1' });
  });

  it('registers all Heart Fast English keys in ui_strings_core.js and CDN release verification', () => {
    const core = fs.readFileSync(path.join(ROOT, 'ui_strings_core.js'), 'utf8');
    for (const key of [
      'kokoro_fast_fact_size',
      'kokoro_fast_offer_description',
      'kokoro_fast_preparing',
      'kokoro_fast_ready',
      'voice_kokoro_fast_group',
      'voice_kokoro_fast_ready_group',
      'voice_fast_model_ready',
      'voice_fast_model_get',
      'compact_audio_fast_tip',
      'compact_audio_use_fast',
    ]) {
      expect(core, key).toContain(`"${key}"`);
    }
    const cdnVerifier = require(path.join(ROOT, 'dev-tools', 'verify_live_cdn_release.cjs'));
    expect(cdnVerifier.DEFAULT_MODULES).toContain('kokoro_fast_tts_loader.js');
    expect(cdnVerifier.DEFAULT_MODULES).toContain('runtime_assets/tts/heart_v2g_noint8.onnx');
    expect(cdnVerifier.DEFAULT_MODULES).toContain('runtime_assets/tts/us.plx2');
    expect(cdnVerifier.DEFAULT_MODULES).toContain('runtime_assets/tts/tokenizer.json');
  });
});

