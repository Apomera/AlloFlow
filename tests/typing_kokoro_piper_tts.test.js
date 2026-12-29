import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

vi.setConfig({ testTimeout: 30000 });

const ROOT = process.cwd();
const require = createRequire(resolve(ROOT, 'tests/x.js'));
const React = require(resolve(ROOT, 'desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve(ROOT, 'desktop/web-app/node_modules/react-dom/client'));
const { act } = React;

const sha256 = (rel) => createHash('sha256').update(readFileSync(resolve(ROOT, rel))).digest('hex');

const typingSource = readFileSync(resolve(ROOT, 'stem_lab/stem_tool_typingpractice.js'), 'utf8');
const stemHubSource = readFileSync(resolve(ROOT, 'stem_lab/stem_lab_module.js'), 'utf8');

const Icon = () => null;
const flush = async () => {
  for (let i = 0; i < 4; i++) {
    await act(async () => { await new Promise((r) => setTimeout(r, 0)); });
  }
};

function langToCode(lang) {
  const raw = String(lang || 'English').trim().toLowerCase().replace(/_/g, '-');
  const map = {
    english: 'en',
    spanish: 'es',
    french: 'fr',
    portuguese: 'pt',
    arabic: 'ar',
    vietnamese: 'vi',
    chinese: 'zh',
    mandarin: 'zh',
    ukrainian: 'uk',
    somali: 'so',
  };
  if (map[raw]) return map[raw];
  return raw.split('-')[0] || 'en';
}

const PIPER_LANGS = new Set(['ar', 'de', 'es', 'fr', 'it', 'pt', 'ru', 'uk', 'vi', 'zh']);

function makeCreateTTS(overrides = {}) {
  const state = { queue: Promise.resolve(), botQueue: Promise.resolve(), urlCache: new Map(), rateLimitedUntil: 0 };
  const config = overrides.config || { ttsProvider: 'auto' };
  return window.AlloModules.createTTS({
    state,
    apiKey: 'canvas-injected-key',
    GEMINI_MODELS: { tts: 'test-tts-model' },
    AVAILABLE_VOICES: ['Kore', 'Puck'],
    _isCanvasEnv: true,
    languageToTTSCode: langToCode,
    isGlobalMuted: () => false,
    warnLog: () => {},
    debugLog: () => {},
    getLeveledTextLanguage: () => 'English',
    getCurrentUiLanguage: () => 'English',
    getAiUserConfig: () => config,
    getAi: () => null,
    getSelectedVoice: () => overrides.selectedVoice || 'Kore',
    setShowKokoroOfferModal: () => {},
    ...overrides,
    state,
  });
}

let createTTS;
let root;
let host;
let toolCtx;
let hubRawTTS;
let playedAudio;
let spokenUtterances;
let synthMock;

function HubHarness() {
  const [stemLabTool, setStemLabTool] = React.useState('base10');
  const [stemLabTab, setStemLabTab] = React.useState('explore');
  const [labToolData, setLabToolData] = React.useState({});
  const base = {
    labToolData,
    setLabToolData,
    toolSnapshots: [],
    addToast: () => {},
    t: () => undefined,
    stemLabTool,
    setStemLabTool,
    stemLabTab,
    setStemLabTab,
    setShowStemLab: () => {},
    showStemLab: true,
    activeStation: null,
    callGemini: null,
    callTTS: hubRawTTS,
    isTeacherMode: false,
  };
  const props = new Proxy(base, {
    get(target, key) {
      if (key in target) return target[key];
      if (typeof key === 'string' && /^[A-Z]/.test(key)) return Icon;
      if (typeof key === 'string' && /^(set|handle|on)[A-Z]/.test(key)) return () => {};
      return undefined;
    },
  });
  return window.AlloModules.StemLab(props);
}

async function mountHub() {
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  await act(async () => root.render(React.createElement(HubHarness)));
  await flush();
  expect(toolCtx && typeof toolCtx.callTTS).toBe('function');
}

beforeAll(() => {
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloModules = window.AlloModules || {};
  window.__alloT = (k, fb) => fb || k;
  if (!Element.prototype.scrollTo) Element.prototype.scrollTo = () => {};
  loadAlloModule('tts_module.js');
  createTTS = window.AlloModules.createTTS;
  if (typeof createTTS !== 'function') throw new Error('createTTS did not register');
  new Function(stemHubSource)();
  window.StemLab.registerTool('base10', {
    label: 'Typing TTS Probe',
    icon: 'x',
    desc: 'Test probe',
    category: 'ela',
    render: (ctx) => {
      toolCtx = ctx;
      return React.createElement('div', null, 'Typing TTS Probe');
    },
  });
});

beforeEach(() => {
  localStorage.clear();
  playedAudio = [];
  spokenUtterances = [];
  toolCtx = null;
  window.__alloTtsTrace = [];
  synthMock = {
    speaking: false,
    pending: false,
    cancel: vi.fn(),
    speak: vi.fn((u) => spokenUtterances.push(u)),
    getVoices: vi.fn(() => []),
    addEventListener() {},
    removeEventListener() {},
  };
  window.speechSynthesis = synthMock;
  window.SpeechSynthesisUtterance = function Utterance(text) {
    this.text = text;
  };
  vi.stubGlobal('Audio', function FakeAudio(src) {
    this.src = src;
    this.play = vi.fn(() => Promise.resolve());
    this.pause = vi.fn();
    playedAudio.push(src);
  });
});

afterEach(async () => {
  if (root) await act(async () => root.unmount());
  host?.remove();
  root = null;
  host = null;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  for (const key of [
    '__alloStudentAiDisabled',
    '_kokoroTTS',
    '_kokoroFastTTS',
    '_piperTTS',
    '__loadKokoroTTS',
    '__loadKokoroFastTTS',
    '__loadPiperTTS',
    'getWordShardAudio',
    'getSpeechLangCode',
    '_isDesktopBundledApp',
    '__kokoroTTSDownloading',
    '__kokoroFastTTSDownloading',
    '__ttsGeminiAuthFailed',
    '__ttsGeminiQuotaFailed',
    '__ttsLastRoute',
    '_alloGlobalMute',
    '__alloIsGlobalMuted',
  ]) {
    delete window[key];
  }
  if (window.AlloModules) delete window.AlloModules.AlloCommands;
  localStorage.clear();
});

describe('Typing Lab call sites & mirror parity', () => {
  it('passes word:true, speed 1.0, and preferLocalNeural on speakWordsOnSpace, and allowLocalNeuralLoad on Listen first', () => {
    expect(typingSource).toContain(
      'ctx.callTTS(result.lastCompletedWord, null, 1.0, { force: false, word: true, language: activeTargetLanguage, preferLocalNeural: true })'
    );
    expect(typingSource).toContain(
      'ctx.callTTS(targetStr, null, 1.0, { force: true, language: activeTargetLanguage, preferLocalNeural: true, allowLocalNeuralLoad: true })'
    );
  });

  it('keeps tts_module.js, stem_lab_module.js, and stem_tool_typingpractice.js byte-aligned across desktop mirrors', () => {
    const mirrorDirs = ['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']
      .filter((dir) => existsSync(resolve(ROOT, dir)));
    expect(mirrorDirs.length).toBeGreaterThanOrEqual(2);
    for (const rel of ['tts_module.js', 'stem_lab/stem_lab_module.js', 'stem_lab/stem_tool_typingpractice.js']) {
      const rootHash = sha256(rel);
      for (const dir of mirrorDirs) {
        expect(sha256(`${dir}/${rel}`), `${dir}/${rel}`).toBe(rootHash);
      }
    }
    const stemHash = sha256('stem_lab/stem_lab_module.js');
    for (const dir of mirrorDirs) {
      expect(sha256(`${dir}/stem_lab_module.js`), `${dir}/stem_lab_module.js flat alias`).toBe(stemHash);
    }
  });
});

describe('Typing Lab speakWordsOnSpace routing (Word Shards -> Kokoro Fast EN, Piper non-EN)', () => {
  it.each([true, false])('English word hits 32K Word-Shard Bank first with zero Gemini cloud calls (studentAiOff=%s)', async (studentAiOff) => {
    if (studentAiOff) window.__alloStudentAiDisabled = true;
    localStorage.setItem('alloflow_canvas_narrate', 'on');
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    window.getWordShardAudio = vi.fn(async (token) => (token === 'apple' ? 'blob:shard-apple' : null));
    const fastSpeak = vi.fn(async () => 'blob:fast-unused');
    window._kokoroFastTTS = { ready: true, speak: fastSpeak };

    const { callTTS } = makeCreateTTS();
    hubRawTTS = vi.fn((...args) => callTTS(...args));
    await mountHub();

    const url = await toolCtx.callTTS('apple', null, 1.0, {
      force: false,
      word: true,
      language: 'en',
      preferLocalNeural: true,
    });

    expect(url).toBe('blob:shard-apple');
    expect(window.getWordShardAudio).toHaveBeenCalledWith('apple', undefined);
    expect(fastSpeak).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(playedAudio).toEqual(['blob:shard-apple']);
    expect(hubRawTTS.mock.calls[0][3]).toEqual({
      word: true,
      language: 'en',
      preferLocalNeural: true,
    });
  });

  it('English word falls through from missed Word Shard to Kokoro Fast when ready (student AI off, voice=null)', async () => {
    window.__alloStudentAiDisabled = true;
    localStorage.setItem('alloflow_canvas_narrate', 'on');
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    window.getWordShardAudio = vi.fn(async () => null);
    const fastSpeak = vi.fn(async () => 'blob:fast-xylophone');
    window._kokoroFastTTS = { ready: true, speak: fastSpeak };

    const { callTTS } = makeCreateTTS();
    hubRawTTS = vi.fn((...args) => callTTS(...args));
    await mountHub();

    const url = await toolCtx.callTTS('xylophone', null, 1.0, {
      force: false,
      word: true,
      language: 'en',
      preferLocalNeural: true,
    });

    expect(url).toBe('blob:fast-xylophone');
    expect(fastSpeak).toHaveBeenCalledWith('xylophone', 'af_heart_fast', 1.0, { signal: null, word: true });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(window.__ttsLastRoute).toMatchObject({ route: 'student-on-device-kokoro-fast' });
  });

  it.each([
    ['es', 'hola'],
    ['fr', 'bonjour'],
    ['ar', 'مرحبا'],
  ])('Non-English word (%s) routes to ready Piper WASM with zero Gemini cloud calls', async (lang, word) => {
    window.__alloStudentAiDisabled = true;
    localStorage.setItem('alloflow_canvas_narrate', 'on');
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const piperSpeak = vi.fn(async (txt, code) => `blob:piper-${code}-${txt}`);
    window._piperTTS = {
      ready: true,
      supportsLanguage: (l) => PIPER_LANGS.has(l),
      isLanguageReady: (l) => l === lang,
      speak: piperSpeak,
    };

    const { callTTS } = makeCreateTTS();
    hubRawTTS = vi.fn((...args) => callTTS(...args));
    await mountHub();

    const url = await toolCtx.callTTS(word, null, 1.0, {
      force: false,
      word: true,
      language: lang,
      preferLocalNeural: true,
    });

    expect(url).toBe(`blob:piper-${lang}-${word}`);
    expect(piperSpeak).toHaveBeenCalledWith(word, lang, 1.0, { signal: null });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(window.__ttsLastRoute).toMatchObject({ route: 'student-on-device-piper' });
  });
});

describe('Typing Lab "Listen first" explicit on-demand local neural loading', () => {
  it('loads tiny Kokoro Fast (~2.3 MB) on explicit student click with zero Gemini calls and never downloads 88 MB full Kokoro', async () => {
    window.__alloStudentAiDisabled = true;
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const fullKokoroLoader = vi.fn(async () => true);
    window.__loadKokoroTTS = fullKokoroLoader;
    const fastSpeak = vi.fn(async () => 'blob:listen-first-fast');
    window.__loadKokoroFastTTS = vi.fn(async () => {
      window._kokoroFastTTS = { ready: true, speak: fastSpeak };
      return true;
    });
    window.AlloModules.AlloCommands = {
      modelCache: { hasKokoroFast: async () => false, hasKokoro: async () => false },
    };

    const { callTTS } = makeCreateTTS();
    hubRawTTS = vi.fn((...args) => callTTS(...args));
    await mountHub();

    const url = await toolCtx.callTTS('The quick brown fox jumps over the lazy dog.', null, 1.0, {
      force: true,
      language: 'en',
      preferLocalNeural: true,
      allowLocalNeuralLoad: true,
    });

    expect(url).toBe('blob:listen-first-fast');
    expect(window.__loadKokoroFastTTS).toHaveBeenCalledTimes(1);
    expect(window.__loadKokoroFastTTS).toHaveBeenCalledWith(null, 'af_heart_fast');
    expect(fastSpeak).toHaveBeenCalledTimes(1);
    expect(fullKokoroLoader).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(playedAudio).toEqual(['blob:listen-first-fast']);
    expect(hubRawTTS.mock.calls[0][3]).toEqual({
      language: 'en',
      preferLocalNeural: true,
      allowLocalNeuralLoad: true,
    });
  });

  it.each([
    ['es', 'El perro corre en el parque.'],
    ['fr', 'Le chat dort sur le tapis.'],
    ['ar', 'مرحبا بكم في درس الطباعة.'],
    ['pt', 'O aluno pratica todos os dias.'],
    ['vi', 'Xin chào các bạn học sinh.'],
    ['zh-Hans', '今天我们练习打字。'],
    ['uk', 'Привіт, сьогодні ми тренуємо друк.'],
  ])('loads Piper on explicit Listen first click for %s under Student AI-Off with zero Gemini calls', async (langTag, passage) => {
    window.__alloStudentAiDisabled = true;
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const expectedCode = langToCode(langTag);
    const piperSpeak = vi.fn(async (_txt, code) => `blob:piper-loaded-${code}`);
    window.__loadPiperTTS = vi.fn(async () => {
      window._piperTTS = {
        ready: false,
        supportsLanguage: (l) => PIPER_LANGS.has(l),
        isLanguageReady: () => false,
        isLanguageStored: async () => false,
        speak: piperSpeak,
      };
      return true;
    });

    const { callTTS } = makeCreateTTS();
    hubRawTTS = vi.fn((...args) => callTTS(...args));
    await mountHub();

    const url = await toolCtx.callTTS(passage, null, 1.0, {
      force: true,
      language: langTag,
      preferLocalNeural: true,
      allowLocalNeuralLoad: true,
    });

    expect(url).toBe(`blob:piper-loaded-${expectedCode}`);
    expect(window.__loadPiperTTS).toHaveBeenCalledTimes(1);
    expect(piperSpeak).toHaveBeenCalledWith(passage, expectedCode, 1.0, { signal: null });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('also routes Teacher/Canvas Listen first to Kokoro Fast (EN) and Piper (ES) without burning Gemini quota', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const fastSpeak = vi.fn(async () => 'blob:teacher-fast-en');
    window.__loadKokoroFastTTS = vi.fn(async () => {
      window._kokoroFastTTS = { ready: true, speak: fastSpeak };
      return true;
    });
    const piperSpeak = vi.fn(async () => 'blob:teacher-piper-es');
    window._piperTTS = {
      ready: false,
      supportsLanguage: (l) => PIPER_LANGS.has(l),
      isLanguageReady: () => false,
      isLanguageStored: async () => false,
      speak: piperSpeak,
    };

    const { callTTS } = makeCreateTTS({ _isCanvasEnv: true });
    const enUrl = await callTTS('Practice typing smoothly.', null, 1.0, {
      language: 'en',
      preferLocalNeural: true,
      allowLocalNeuralLoad: true,
    });
    const esUrl = await callTTS('Practica escribir con calma.', null, 1.0, {
      language: 'es',
      preferLocalNeural: true,
      allowLocalNeuralLoad: true,
    });

    expect(enUrl).toBe('blob:teacher-fast-en');
    expect(esUrl).toBe('blob:teacher-piper-es');
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('_studentOnDeviceVoice policy invariants', () => {
  it('routes default/null Gemini voice (Kore) to ready or cached Kokoro Fast for English instead of bailing out', async () => {
    window.__alloStudentAiDisabled = true;
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const fastSpeak = vi.fn(async () => 'blob:fast-from-kore');
    window.__loadKokoroFastTTS = vi.fn(async () => {
      window._kokoroFastTTS = { ready: true, speak: fastSpeak };
      return true;
    });
    window.AlloModules.AlloCommands = {
      modelCache: { hasKokoroFast: async () => true, hasKokoro: async () => false },
    };

    const { callTTS } = makeCreateTTS({ selectedVoice: 'Kore' });
    const url = await callTTS('Default voice resolves to Kokoro Fast.', null, 1, { language: 'English' });

    expect(url).toBe('blob:fast-from-kore');
    expect(window.__loadKokoroFastTTS).toHaveBeenCalledTimes(1);
    expect(fastSpeak).toHaveBeenCalledWith('Default voice resolves to Kokoro Fast.', 'af_heart_fast', 1, { signal: null });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('never auto-downloads Kokoro Fast or Piper unasked when allowLocalNeuralLoad is not set (QR/phone safe)', async () => {
    window.__alloStudentAiDisabled = true;
    window._isDesktopBundledApp = false;
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const fastLoader = vi.fn(async () => true);
    window.__loadKokoroFastTTS = fastLoader;
    const piperSpeak = vi.fn(async () => 'blob:should-not-download');
    window._piperTTS = {
      ready: false,
      supportsLanguage: (l) => PIPER_LANGS.has(l),
      isLanguageReady: () => false,
      isLanguageStored: async () => false,
      speak: piperSpeak,
    };
    window.AlloModules.AlloCommands = {
      modelCache: { hasKokoroFast: async () => false, hasKokoro: async () => false },
    };

    const { callTTS } = makeCreateTTS();
    const enMiss = await callTTS('Unasked download must stay off.', null, 1, { language: 'en', preferLocalNeural: true });
    const esMiss = await callTTS('Sin descarga automática.', null, 1, { language: 'es', preferLocalNeural: true });

    expect(enMiss).toBeNull();
    expect(esMiss).toBeNull();
    expect(fastLoader).not.toHaveBeenCalled();
    expect(piperSpeak).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each(['browser', 'off'])('respects ttsProvider === %s and never invokes Kokoro Fast, Piper, or Gemini', async (provider) => {
    window.__alloStudentAiDisabled = true;
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const fastSpeak = vi.fn(async () => 'blob:fast-blocked');
    window._kokoroFastTTS = { ready: true, speak: fastSpeak };
    const piperSpeak = vi.fn(async () => 'blob:piper-blocked');
    window._piperTTS = {
      ready: true,
      supportsLanguage: () => true,
      isLanguageReady: () => true,
      speak: piperSpeak,
    };

    const { callTTS } = makeCreateTTS({ config: { ttsProvider: provider } });
    await expect(callTTS('English line.', null, 1, { language: 'en', preferLocalNeural: true, allowLocalNeuralLoad: true })).resolves.toBeNull();
    await expect(callTTS('Línea en español.', null, 1, { language: 'es', preferLocalNeural: true, allowLocalNeuralLoad: true })).resolves.toBeNull();
    expect(fastSpeak).not.toHaveBeenCalled();
    expect(piperSpeak).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('_stemStudentDeviceVoice language propagation on browser fallback', () => {
  it.each([
    ['so', 'so', 'Subax wanaagsan ardayda.'],
    ['es', 'es', 'Buenos días estudiantes.'],
    ['ar', 'ar', 'صباح الخير يا طلاب.'],
    ['zh-hans', 'zh-Hans', '早上好同学们。'],
    ['Spanish', 'es', 'Hola clase.'],
    ['Somali', 'so', 'Iska warran.'],
  ])('forwards opts.language (%s -> %s) to SpeechSynthesisUtterance.lang when callTTS falls back to device voice', async (inputLang, expectedLang, sampleText) => {
    window.__alloStudentAiDisabled = true;
    const piperSpeak = vi.fn(async () => 'blob:should-not-run');
    window._piperTTS = {
      ready: false,
      supportsLanguage: (l) => PIPER_LANGS.has(l),
      isLanguageReady: () => false,
      isLanguageStored: async () => false,
      speak: piperSpeak,
    };

    const { callTTS } = makeCreateTTS();
    hubRawTTS = vi.fn((...args) => callTTS(...args));
    await mountHub();

    const url = await toolCtx.callTTS(sampleText, null, 1.0, {
      force: true,
      language: inputLang,
      preferLocalNeural: true,
      allowLocalNeuralLoad: inputLang === 'so', // Somali is unsupported by Piper even with allowLocalNeuralLoad
    });

    expect(url).toBeNull();
    expect(piperSpeak).not.toHaveBeenCalled();
    expect(spokenUtterances).toHaveLength(1);
    expect(spokenUtterances[0].text).toBe(sampleText);
    expect(spokenUtterances[0].lang).toBe(expectedLang);
  });

  it('picks a matching localService voice when speechSynthesis.getVoices() provides one', async () => {
    window.__alloStudentAiDisabled = true;
    const esRemote = { name: 'Google Español', lang: 'es-ES', localService: false, default: false };
    const esLocal = { name: 'Paulina', lang: 'es-MX', localService: true, default: false };
    synthMock.getVoices = vi.fn(() => [esRemote, esLocal]);

    hubRawTTS = vi.fn(async () => null);
    await mountHub();

    await toolCtx.callTTS('Hola mundo', null, 1.0, { force: true, language: 'es' });

    expect(spokenUtterances).toHaveLength(1);
    expect(spokenUtterances[0].voice).toBe(esLocal);
    expect(spokenUtterances[0].lang).toBe('es-MX');
  });
});
