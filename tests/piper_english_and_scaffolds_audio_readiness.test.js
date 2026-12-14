// @vitest-environment jsdom
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';
import { validAudioBase64 } from './lib/audio_fixtures.js';

const require = createRequire(import.meta.url);
const modulesDir = resolve(process.cwd(), 'desktop/web-app/node_modules');

let React;
let ReactDOMClient;
let act;
let root;
let host;

const t = (key, fallback) => (typeof fallback === 'string' ? fallback : key);

beforeAll(() => {
  React = require(resolve(modulesDir, 'react'));
  ReactDOMClient = require(resolve(modulesDir, 'react-dom/client'));
  act = React.act;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.React = React;
  window.ReactDOM = ReactDOMClient;
  window.AlloIcons = new Proxy({}, {
    get: () => (props) => React.createElement('span', { 'data-icon': 'true', className: props?.className || '' }),
  });

  loadAlloModule('tts_module.js');
  loadAlloModule('karaoke_audio_store_module.js');
  loadAlloModule('read_aloud_audio_service_module.js');
  loadAlloModule('phase_k_helpers_module.js');
  loadAlloModule('view_sentence_frames_module.js');
});

beforeEach(() => {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = ReactDOMClient.createRoot(host);
  localStorage.removeItem('alloflow_ai_config');
  window.languageToTTSCode = (lang) => {
    const k = String(lang || '').trim().toLowerCase();
    if (k.startsWith('fr')) return 'fr';
    if (k.startsWith('es') || k.startsWith('span')) return 'es';
    return 'en';
  };
  window.AlloSpeechPlayer = { speak: vi.fn().mockResolvedValue(true), stop: vi.fn() };
  let blobCounter = 0;
  vi.spyOn(URL, 'createObjectURL').mockImplementation(() => `blob:test-clip-${++blobCounter}`);
  vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
});

afterEach(async () => {
  if (root) {
    await act(async () => { root.unmount(); });
    root = null;
  }
  host?.remove();
  localStorage.removeItem('alloflow_ai_config');
  delete window._piperTTS;
  delete window._kokoroTTS;
  delete window.__alloPrepareReadAloud;
  delete window.__alloRegenerateSentenceAudio;
  delete window.__alloInspectReadAloudAudio;
  delete window.__alloCaptureKaraokeAudio;
  delete window.AlloSpeechPlayer;
  delete window.languageToTTSCode;
  if (window.AlloModules?.KaraokeAudioStore) {
    window.AlloModules.KaraokeAudioStore.current = null;
  }
  vi.restoreAllMocks();
});

const renderIntoHost = async (element) => {
  await act(async () => { root.render(element); });
};

describe('Opt-in English Piper routing and header wiring', () => {
  function makeTts({ isCanvas = false, config = {}, selectedVoice = 'Kore' } = {}) {
    const createTTS = window.AlloModules.createTTS;
    const state = {
      queue: Promise.resolve(),
      interactiveQueue: Promise.resolve(),
      botQueue: Promise.resolve(),
      urlCache: new Map(),
      rateLimitedUntil: 0,
    };
    return createTTS({
      state,
      apiKey: '',
      GEMINI_MODELS: { tts: 'gemini-tts-test' },
      AVAILABLE_VOICES: ['Kore', 'af_heart'],
      _isCanvasEnv: isCanvas,
      getSelectedVoice: () => selectedVoice,
      languageToTTSCode: (lang) => (String(lang || '').toLowerCase().startsWith('fr') ? 'fr' : 'en'),
      isGlobalMuted: () => false,
      warnLog: () => {},
      debugLog: () => {},
      getLeveledTextLanguage: () => 'English',
      getCurrentUiLanguage: () => 'English',
      getAiUserConfig: () => config,
      getAi: () => null,
      setShowKokoroOfferModal: () => {},
    });
  }

  it('keeps English off Piper when only preferOfflineNonEnglishVoice is set, but routes to Piper when piperOutputLanguages.en is explicitly enabled', async () => {
    const piperSpeak = vi.fn(async (_text, lang) => `blob:piper-${lang}`);
    const kokoroSpeak = vi.fn(async () => 'blob:kokoro-en');
    window._piperTTS = {
      ready: true,
      supportsLanguage: (code) => code === 'en' || code === 'fr',
      voiceMap: { en: { voiceId: 'en_US-lessac-medium' }, fr: { voiceId: 'fr_FR-siwis-medium' } },
      speak: piperSpeak,
    };
    window._kokoroTTS = {
      ready: true,
      resolveVoice: (v) => v,
      speak: kokoroSpeak,
    };

    // 1. preferOfflineNonEnglishVoice alone MUST NOT hijack English from Kokoro
    localStorage.setItem('alloflow_ai_config', JSON.stringify({ preferOfflineNonEnglishVoice: true }));
    const nonOptIn = makeTts({ isCanvas: true, config: { preferOfflineNonEnglishVoice: true }, selectedVoice: 'af_heart' });
    await expect(nonOptIn.callTTS('Hello class.', 'af_heart', 1, { language: 'English' })).resolves.toBe('blob:kokoro-en');
    expect(piperSpeak).not.toHaveBeenCalled();
    expect(kokoroSpeak).toHaveBeenCalledTimes(1);

    // 2. Explicit piperOutputLanguages.en === true routes English to Piper even if Kokoro voice was previously chosen (Canvas)
    piperSpeak.mockClear();
    kokoroSpeak.mockClear();
    localStorage.setItem('alloflow_ai_config', JSON.stringify({ piperOutputLanguages: { en: true } }));
    const canvasOptIn = makeTts({ isCanvas: true, config: { piperOutputLanguages: { en: true } }, selectedVoice: 'af_heart' });
    await expect(canvasOptIn.callTTS('Fast English sentence.', 'af_heart', 1, { language: 'English' })).resolves.toBe('blob:piper-en');
    expect(piperSpeak).toHaveBeenCalledWith('Fast English sentence.', 'en', 1, expect.any(Object));
    expect(kokoroSpeak).not.toHaveBeenCalled();

    // 3. Explicit piperOutputLanguages.en === true also works in non-Canvas / web mode ahead of Kokoro
    piperSpeak.mockClear();
    kokoroSpeak.mockClear();
    const webOptIn = makeTts({ isCanvas: false, config: { piperOutputLanguages: { en: true } }, selectedVoice: 'af_heart' });
    await expect(webOptIn.callTTS('Fast web English.', 'af_heart', 1, { language: 'English' })).resolves.toBe('blob:piper-en');
    expect(piperSpeak).toHaveBeenCalledWith('Fast web English.', 'en', 1, expect.any(Object));
    expect(kokoroSpeak).not.toHaveBeenCalled();

    // 4. Explicit 'piper:en' voice selection overrides browser voice
    piperSpeak.mockClear();
    const browserOptIn = makeTts({ isCanvas: true, config: { piperOutputLanguages: { en: true } }, selectedVoice: 'browser' });
    await expect(browserOptIn.callTTS('Browser override test.', 'browser', 1, { language: 'English' })).resolves.toBe('blob:piper-en');
    expect(piperSpeak).toHaveBeenCalledWith('Browser override test.', 'en', 1, expect.any(Object));
  });

  it('exposes English Piper download/selection in view_header_source.jsx and emits alloflow:tts-config-updated', () => {
    const headerSrc = readFileSync(resolve(process.cwd(), 'view_header_source.jsx'), 'utf8');
    expect(headerSrc).toMatch(/_hdrPiperLanguageCodes\s*=\s*new Set\(\[[\s\S]*?'en'/);
    expect(headerSrc).not.toContain("if (!langCode || langCode === 'en' || piperDownloadingLang");
    expect(headerSrc).not.toContain("if (!langCode || langCode === 'en' || piperRemovingLang");
    expect(headerSrc).toContain("alloflow:tts-config-updated");
    expect(headerSrc).toContain("code !== 'en' && preferOfflineNonEnglish");
  });
});

describe('Writing Scaffolds saved-audio visualization with Piper & non-1x speed', () => {
  it('shows Audio saved (N/N) immediately after saving French Piper audio regardless of voiceSpeed, and updates when Piper toggles', async () => {
    const KS = window.AlloModules.KaraokeAudioStore;
    const KR = window.AlloModules.KaraokeResourceReadAloud;
    const SentenceFramesView = window.AlloModules.SentenceFramesView;
    const createBridge = window.AlloModules.createReadAloudLegacyBridge;

    const sfContent = {
      id: 'sf-fr-piper-1',
      type: 'sentence-frames',
      config: { language: 'French', translationTarget: 'English' },
      data: {
        mode: 'list',
        wordBank: ['énergie', 'chaleur'],
        items: [
          { text: "L'auteur explique ___.", text_en: 'The author explains ___.' },
          { text: 'Cela compte parce que ___.', text_en: 'This matters because ___.' },
        ],
      },
    };

    localStorage.setItem('alloflow_ai_config', JSON.stringify({ piperOutputLanguages: { fr: true } }));

    const store = KS.createStore();
    KS.current = store;

    const readPiperVoice = () => {
      const cfg = JSON.parse(localStorage.getItem('alloflow_ai_config') || '{}');
      return cfg.piperOutputLanguages?.fr === true ? 'piper:fr' : 'Kore';
    };

    const bridge = createBridge({
      getResource: () => sfContent,
      getStore: () => store,
      getProfile: () => {
        const v = readPiperVoice();
        return {
          voice: v,
          language: 'French',
          speed: 0.8,
          synthesisRate: 0.8,
          voiceResolverVersion: 2,
          requestedProvider: v.startsWith('piper:') ? 'piper' : 'auto:gemini',
        };
      },
      synthesize: vi.fn(async ({ text }) => ({
        url: 'blob:synth-' + encodeURIComponent(text),
        provenance: { provider: 'local', engine: 'piper-browser' },
      })),
      encode: vi.fn(async () => ({ b64: validAudioBase64(192, 70), mime: 'audio/mpeg' })),
      persist: vi.fn(async () => {
        window.dispatchEvent(new CustomEvent('alloflow:karaoke-audio-updated', { detail: { resourceId: sfContent.id } }));
        return { status: 'attached' };
      }),
      normalize: window.AlloModules.PhaseKHelpers.toSpokenText,
      enumerateResourceSegments: (res) => KR.enumerateSegments(res, { language: 'French' }),
      enumerationAuthoritative: true,
    });

    window.__alloPrepareReadAloud = (sentences, onProgress, opts) => bridge.prepare(sentences, onProgress, opts);
    window.__alloInspectReadAloudAudio = (sentence, lane, opts) => bridge.inspect(sentence, lane, opts);
    window.__alloRegenerateSentenceAudio = (sentence, opts) => bridge.regenerate(sentence, opts);

    const props = {
      t,
      generatedContent: sfContent,
      isTeacherMode: true,
      leveledTextLanguage: 'French',
      effectiveLanguage: 'French',
      selectedVoice: 'Kore',
      voiceSpeed: 0.8, // Non-1x speed used to break profile compatibility!
      studentResponses: {},
      handleStudentInput: vi.fn(),
      handleSpeak: vi.fn(),
      stopPlayback: vi.fn(),
      isPlaying: false,
      playingContentId: null,
      playbackState: { currentIdx: -1 },
    };

    await renderIntoHost(React.createElement(SentenceFramesView, props));

    const saveBtnBefore = host.querySelector('[data-karaoke-save-audio="true"]');
    expect(saveBtnBefore).toBeTruthy();
    expect(saveBtnBefore.textContent).toContain('0/3');
    expect(saveBtnBefore.getAttribute('data-karaoke-audio-saved')).toBeNull();

    // Click Save audio -> all 3 French segments saved under piper:fr @ 1x and immediately reflected as Audio saved (3/3)
    await act(async () => { saveBtnBefore.click(); });

    const saveBtnAfter = host.querySelector('[data-karaoke-save-audio="true"]');
    expect(saveBtnAfter.textContent).toContain('Audio saved (3/3)');
    expect(saveBtnAfter.getAttribute('data-karaoke-audio-saved')).toBe('true');

    // Verify Edit audio panel shows ✓ checkmarks on all 3 saved French segments
    await act(async () => { host.querySelector('[data-karaoke-edit-audio-toggle="true"]').click(); });
    const editPanel = host.querySelector('[data-karaoke-edit-audio-panel="true"]');
    const checkedRows = Array.from(editPanel.querySelectorAll('button')).filter(b => b.textContent.startsWith('✓ '));
    expect(checkedRows).toHaveLength(3);

    // Toggling French Piper OFF emits alloflow:tts-config-updated -> saved status drops to 0/3 because stored clips are piper:fr, not Kore
    await act(async () => {
      localStorage.setItem('alloflow_ai_config', JSON.stringify({ piperOutputLanguages: { fr: false } }));
      window.dispatchEvent(new CustomEvent('alloflow:tts-config-updated'));
    });
    expect(host.querySelector('[data-karaoke-save-audio="true"]').textContent).toContain('0/3');
    expect(host.querySelector('[data-karaoke-save-audio="true"]').getAttribute('data-karaoke-audio-saved')).toBeNull();

    // Toggling French Piper back ON immediately restores Audio saved (3/3)
    await act(async () => {
      localStorage.setItem('alloflow_ai_config', JSON.stringify({ piperOutputLanguages: { fr: true } }));
      window.dispatchEvent(new CustomEvent('alloflow:tts-config-updated'));
    });
    expect(host.querySelector('[data-karaoke-save-audio="true"]').textContent).toContain('Audio saved (3/3)');
    expect(host.querySelector('[data-karaoke-save-audio="true"]').getAttribute('data-karaoke-audio-saved')).toBe('true');
  });

  it('keeps companion English translations out of Save/Read Aloud, while providing an on-demand listen button gated on !translationsHidden', async () => {
    const KR = window.AlloModules.KaraokeResourceReadAloud;
    const SentenceFramesView = window.AlloModules.SentenceFramesView;
    window.__alloPrepareReadAloud = vi.fn().mockResolvedValue({ ok: true, remaining: 0 });
    window.__alloInspectReadAloudAudio = vi.fn().mockReturnValue({ status: 'missing' });

    const sfContent = {
      id: 'sf-fr-trans-1',
      type: 'sentence-frames',
      config: { language: 'French', translationTarget: 'English' },
      data: {
        mode: 'list',
        items: [
          { text: "L'énergie change de forme quand ___.", text_en: 'Energy changes form when ___.' },
        ],
      },
    };

    // Canonical Read Aloud parts NEVER include English companion text
    const parts = KR.collectParts(sfContent, { language: 'French' });
    expect(parts.map(p => p.text).join(' ')).not.toContain('Energy changes form');

    // Visible translations render an on-demand listen button that speaks in English (companion language)
    await renderIntoHost(React.createElement(SentenceFramesView, {
      t,
      generatedContent: sfContent,
      isTeacherMode: false,
      leveledTextLanguage: 'French',
      effectiveLanguage: 'French',
      studentResponses: {},
      handleStudentInput: vi.fn(),
      handleSpeak: vi.fn(),
      stopPlayback: vi.fn(),
      isPlaying: false,
      playingContentId: null,
      playbackState: { currentIdx: -1 },
    }));

    const transBtn = host.querySelector('[data-scaffolds-listen-translation="0"]');
    expect(transBtn).toBeTruthy();
    await act(async () => { transBtn.click(); });
    expect(window.AlloSpeechPlayer.speak).toHaveBeenCalledWith(
      'Energy changes form when blank .',
      { language: 'English' },
    );

    // When teacher locks hideTranslations, the on-demand companion listen button disappears for students
    const lockedContent = {
      ...sfContent,
      data: { ...sfContent.data, deliverySettings: { hideTranslations: true } },
    };
    await renderIntoHost(React.createElement(SentenceFramesView, {
      t,
      generatedContent: lockedContent,
      isTeacherMode: false,
      leveledTextLanguage: 'French',
      effectiveLanguage: 'French',
      studentResponses: {},
      handleStudentInput: vi.fn(),
      handleSpeak: vi.fn(),
      stopPlayback: vi.fn(),
      isPlaying: false,
      playingContentId: null,
      playbackState: { currentIdx: -1 },
    }));
    expect(host.querySelector('[data-scaffolds-listen-translation="0"]')).toBeNull();
  });

  it('localizes spoken read-aloud cues for non-English Writing Scaffolds, Quiz, and Math while keeping English unchanged', () => {
    const KR = window.AlloModules.KaraokeResourceReadAloud;

    const frScaffold = {
      type: 'sentence-frames',
      config: { language: 'French' },
      data: {
        mode: 'list',
        wordBank: ['énergie', 'chaleur'],
        items: [{ text: "L'auteur explique ___." }],
      },
    };
    const frParts = KR.collectParts(frScaffold, { language: 'French' });
    expect(frParts[0].text).toBe('Banque de mots: énergie, chaleur');
    expect(frParts[1].text).toBe("L'auteur explique blanc.");

    const enScaffold = {
      type: 'sentence-frames',
      config: { language: 'English' },
      data: {
        mode: 'list',
        wordBank: ['energy'],
        items: [{ text: 'The author explains ___.' }],
      },
    };
    const enParts = KR.collectParts(enScaffold, { language: 'English' });
    expect(enParts[0].text).toBe('Word bank: energy');
    expect(enParts[1].text).toBe('The author explains blank.');

    const esQuiz = {
      type: 'quiz',
      config: { language: 'Spanish' },
      data: {
        questions: [
          { type: 'fill-blank', question: 'El agua hierve a ___ grados.' },
          { type: 'likert', question: 'Confianza', scaleMin: 1, scaleMax: 5 },
        ],
      },
    };
    const esParts = KR.collectParts(esQuiz, { language: 'Spanish' });
    expect(esParts[0].text).toBe('Pregunta 1: El agua hierve a espacio en blanco grados.');
    expect(esParts.some(p => p.text === 'Califica de 1 a 5')).toBe(true);

    const frMath = {
      type: 'math',
      config: { language: 'French' },
      data: { problems: [{ question: '2 + 3' }] },
    };
    const frMathParts = KR.collectParts(frMath, { language: 'French' });
    expect(frMathParts[0].text).toBe('Problème 1: 2 + 3');
  });

  it('wires Piper saved-audio parity across FAQ, Anchor Charts, Glossary, and Student AI-Off Header', () => {
    const faqSrc = readFileSync(resolve(process.cwd(), 'view_faq_source.jsx'), 'utf8');
    expect(faqSrc).toContain("audioProfile.voice = 'piper:' + code;");
    expect(faqSrc).toContain("'alloflow:tts-config-updated'");

    const acSrc = readFileSync(resolve(process.cwd(), 'anchor_charts_source.jsx'), 'utf8');
    expect(acSrc).toContain("voice = 'piper:' + code;");
    expect(acSrc).toContain('voiceResolverVersion: 2');
    expect(acSrc).toContain("'alloflow:tts-config-updated'");

    const glossarySrc = readFileSync(resolve(process.cwd(), 'view_glossary_source.jsx'), 'utf8');
    expect(glossarySrc).toContain("'alloflow:tts-config-updated'");

    const headerSrc = readFileSync(resolve(process.cwd(), 'view_header_source.jsx'), 'utf8');
    expect(headerSrc).toContain('allPiperLanguages.filter(({ code }) => piperIsSaved(code)');
    expect(headerSrc).toContain('if (studentDeviceVoiceOnly && !saved) return;');
    expect(headerSrc).toContain("voiceText('voice_piper_ready_group', 'Piper · saved on this device')");
  });
});
