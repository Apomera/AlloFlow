// The saved narration voice reset to Kore on every Canvas refresh.
// Root cause: the Canvas validator accepted a saved voice only if it matched a
// LOADED catalog, and the catalogs fill from a CDN module — so in the window
// where the Gemini list has loaded and the Kokoro list has not, a saved
// af_/am_ voice matched neither branch and fell through to the default.
// The desktop branch already reasoned correctly about this; Canvas did not.
import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { loadAlloModule } from './setup.js';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const COPIES = ['AlloFlowANTI.txt', 'desktop/web-app/src/AlloFlowANTI.txt'];
const read = (f) => readFileSync(f, 'utf-8');
const header = read('view_header_source.jsx');
const voiceHelpers = header.slice(indexOfOrThrow(header, 'const _hdrVoiceSamples'), indexOfOrThrow(header, 'function _hdrHardAiPolicyBlocked'));
const previewCode = header.slice(indexOfOrThrow(header, '  const requestVoicePreviewAudio'), indexOfOrThrow(header, '  const piperIsSaved ='));
// 2026-12-14: 47369aed58 sends the preview toasts through the header's own tr(key, fallback, params),
// so the harness runs the real tr with a t() that has no translation (it echoes the key).
const trStart = header.indexOf('  const tr = (key, fallback, params) => {');
const trEnd = indexOfOrThrow(header, '  const chooseVoiceInputEngine', { from: trStart });
if (trStart === -1 || trEnd < trStart) throw new Error('missing header tr helper');
const trCode = header.slice(trStart, trEnd);

function previewHarness(overrides = {}) {
  const speechSynthesis = { speak: vi.fn(), getVoices: () => [] };
  const scope = {
    win: { speechSynthesis },
    speechProvider: 'auto',
    voicePreviewRef: { current: null },
    setPreviewingVoice: vi.fn(),
    loadPiper: vi.fn(),
    kokoroSavedOnDevice: false,
    _hdrHardAiPolicyBlocked: () => false,
    _hdrIsGlobalMuted: () => false,
    voiceText: (_, fallback) => fallback,
    t: (key) => key,
    addToast: vi.fn(),
    voiceSpeed: 1.5,
    voiceVolume: .7,
    voiceLocalOnly: false,
    finishVoicePreview(preview, cancel) {
      clearTimeout(preview.timer);
      if (cancel) preview.controller.abort();
      scope.voicePreviewRef.current = null;
    },
    Audio: class {
      constructor(url) { this.src = url; scope.audio.push(this); }
      async play() { this.onplaying(); this.onended(); }
    },
    ...overrides,
  };
  const previewVoice = new Function(...Object.keys(scope), voiceHelpers + trCode + previewCode + '\nreturn previewVoice;')(...Object.values(scope));
  scope.audio = [];
  return { ...scope, previewVoice };
}

describe('saved narration voice survives a refresh', () => {
  it('a Kokoro voice is valid in Canvas without consulting a catalog', () => {
    for (const f of COPIES) {
      const app = read(f);
      const canvas = app.slice(indexOfOrThrow(app, 'if (_isCanvasEnv) {'), indexOfOrThrow(app, "return 'Kore'; // Gemini TTS default"));
      // Shape test, not catalog test: the engine is local and needs no backend.
      expect(canvas, f).toContain('if (/^(af_|am_|bf_|bm_)/.test(saved)) return saved;');
      // And it must be checked BEFORE the catalog lookups that were the bug.
      expect(canvas.indexOf('/^(af_|am_|bf_|bm_)/')).toBeLessThan(canvas.indexOf('KOKORO_VOICES.some'));
    }
  });

  it('a partially-loaded catalog never discards a stored preference', () => {
    for (const f of COPIES) {
      const app = read(f);
      const canvas = app.slice(indexOfOrThrow(app, 'if (_isCanvasEnv) {'), indexOfOrThrow(app, "return 'Kore'; // Gemini TTS default"));
      expect(canvas, f).toContain('if (AVAILABLE_VOICES.length === 0 || KOKORO_VOICES.length === 0) return saved;');
    }
  });

  it('the persistence effect cannot overwrite a real preference with a transient default', () => {
    // Without this guard the reset became PERMANENT: the validator returned
    // 'Kore' while catalogs loaded, and the effect immediately wrote 'Kore'
    // over the stored pick, so even a later correct load had nothing to read.
    for (const f of COPIES) {
      const app = read(f);
      expect(app, f).toContain("const storedVoice = safeGetItem('allo_voice_preference');");
      expect(app, f).toContain('if (storedVoice && storedVoice !== selectedVoice && !catalogsReady) return;');
    }
  });

  it('a cached Kokoro model is not described as downloading', () => {
    for (const f of COPIES) {
      const app = read(f);
      expect(app, f).toContain('_mc.hasKokoro()');
      // Hydrating a cached model is intentionally silent. The progress
      // takeover is reserved for a genuine model download.
      expect(app, f).toContain('if (_kokoroCached) return;');
      expect(app, f).not.toMatch(/_kokoroCached && progress && typeof progress\.stage === 'string' && \/download\/i\.test\(progress\.stage\)/);
    }
  });

  it('accepts a saved browser/device voice on refresh in both Canvas and non-Canvas modes', () => {
    for (const f of [...COPIES, 'desktop/web-app/src/App.jsx']) {
      const app = read(f);
      const canvas = app.slice(indexOfOrThrow(app, 'if (_isCanvasEnv) {'), indexOfOrThrow(app, "return 'Kore'; // Gemini TTS default"));
      const nonCanvas = app.slice(indexOfOrThrow(app, "const isLocalBackend = !!(cfg?.backend && cfg.backend !== 'gemini');"), indexOfOrThrow(app, "if (_isDesktopBundledApp) return 'af_heart';"));
      expect(canvas, f).toContain("if (saved === 'browser') return saved;");
      expect(nonCanvas, f).toContain("if (saved === 'browser') return saved;");
    }
  });

  it('does not clobber allo_voice_preference on Canvas before prefs hydration and restores on late hydration', () => {
    for (const f of [...COPIES, 'desktop/web-app/src/App.jsx']) {
      const app = read(f);
      expect(app, f).toContain('if (_isCanvasEnv && !window.__alloPrefsHydrated && !userPickedVoiceRef.current) return;');
      expect(app, f).toContain("window.addEventListener('allo-prefs-hydrated', onPrefsHydrated);");
    }
    expect(header).toContain("win.addEventListener('allo-prefs-hydrated', syncPiperPrefs);");
    expect(header).toContain("win.addEventListener('alloflow:tts-config-updated', syncPiperPrefs);");
  });

  it('does not activate the Kokoro WASM runtime inside iPhone Canvas', () => {
    for (const f of COPIES) {
      const app = read(f);
      expect(app, f).toContain('const _isIOSCanvasEnv = (() => {');
      const loader = app.slice(indexOfOrThrow(app, 'window.__loadKokoroTTS = async'), indexOfOrThrow(app, 'window.__loadPiperTTS = async'));
      expect(loader, f).toContain("window.__kokoroTTSUnavailableReason = 'ios-canvas'");
      expect(loader.indexOf('if (_isIOSCanvasEnv)')).toBeLessThan(loader.indexOf('window._kokoroTTS?.ready'));
    }
    const directLoader = read('kokoro_tts_loader.js');
    expect(directLoader).toContain('function isIosCanvasRuntime()');
    expect(directLoader.indexOf('if (isIosCanvasRuntime())')).toBeLessThan(directLoader.indexOf('window.__kokoroTTSLoading'));
  });
});

describe('voice output diagnostics', () => {
  const french = { code: 'fr', label: 'French', locale: 'fr-FR' };
  const english = { code: 'en', label: 'English', locale: 'en-US' };

  it('previews a named Kokoro voice and reports which voice played', async () => {
    const speak = vi.fn(async () => 'blob:lily');
    const voice = previewHarness({ win: { _kokoroTTS: { ready: true, speak } } });
    await voice.previewVoice('kokoro', 'bf_lily', 'Kokoro · Lily', english);
    expect(speak).toHaveBeenCalledWith(expect.any(String), 'bf_lily', 1, { signal: expect.any(AbortSignal) });
    expect(voice.audio[0]).toMatchObject({ src: 'blob:lily', playbackRate: 1.5, volume: .7 });
    expect(voice.addToast).toHaveBeenCalledWith('Playing Kokoro · Lily', 'info');
  });

  it('reports a failed Piper preview and never substitutes browser speech', async () => {
    const speak = vi.fn(async () => null);
    const voice = previewHarness({ loadPiper: async () => ({ speak }) });
    await voice.previewVoice('piper', 'fr', 'Piper · Siwis', french);
    expect(speak).toHaveBeenCalledWith(expect.stringContaining('Bonjour'), 'fr', 1, { signal: expect.any(AbortSignal) });
    expect(voice.win.speechSynthesis.speak).not.toHaveBeenCalled();
    expect(voice.addToast).toHaveBeenCalledWith('Could not preview Piper · Siwis.', 'error');
  });

  it('respects global mute and AI policy on the preview path', async () => {
    const cloud = vi.fn();
    const local = vi.fn();
    const muted = previewHarness({ loadPiper: local, _hdrIsGlobalMuted: () => true });
    await muted.previewVoice('piper', 'fr', 'Piper · Siwis', french);
    expect(local).not.toHaveBeenCalled();
    const blocked = previewHarness({ ai: { textToSpeech: cloud }, _hdrHardAiPolicyBlocked: () => true });
    await blocked.previewVoice('edge', 'fr', 'Edge · Denise', french);
    expect(cloud).not.toHaveBeenCalled();
    expect(blocked.win.speechSynthesis.speak).not.toHaveBeenCalled();
  });

  it('lists concrete language selections once per Piper model', () => {
    const extras = read('module_scope_extras_source.jsx');
    const extrasCode = extras.slice(indexOfOrThrow(extras, 'const getSpeechLangCode'), indexOfOrThrow(extras, 'const isRtlLang'));
    const list = new Function(voiceHelpers + extrasCode + '\nreturn (values) => _hdrVoiceLanguages(values, languageToTTSCode, getSpeechLangCode);')();
    expect(list(['All Selected Languages', 'French (Canadian)', 'French', 'English', 'Catalan', 'Icelandic', 'Kazakh', 'Klingon'])).toEqual([
      { code: 'fr', locale: 'fr-CA', label: 'French (Canadian)' },
      english,
      { code: 'ca', locale: 'ca-ES', label: 'Catalan' },
      { code: 'is', locale: 'is-IS', label: 'Icelandic' },
      { code: 'kk', locale: 'kk-KZ', label: 'Kazakh' },
    ]);
  });

  it('limits Edge preview requests to the Edge endpoints', async () => {
    loadAlloModule('voice_config_module.js');
    loadAlloModule('ai_backend_module.js');
    const transport = vi.fn(async () => ({ ok: false, status: 503 }));
    vi.stubGlobal('fetch', transport);
    try {
      const ai = new window.AIProvider({ backend: 'ollama', ttsProvider: 'local', debugLog: () => {}, warnLog: () => {} });
      await expect(ai.textToSpeech('Bonjour', { voice: 'fr', language: 'French', edgeOnly: true })).resolves.toBeNull();
      expect(transport.mock.calls.map(([url]) => url)).toEqual(['http://localhost:5001/v1/audio/speech', 'http://localhost:5500/v1/audio/speech']);
      expect(JSON.parse(transport.mock.calls[0][1].body).voice).toBe('fr');
    } finally { vi.unstubAllGlobals(); }
  });

  it('persists bot voice and effects independently', () => {
    for (const f of COPIES) {
      const app = read(f);
      expect(app, f).toContain("safeGetItem('alloflow-effects-enabled') !== 'false'");
      expect(app, f).toContain("safeGetItem('alloflow-bot-voice-enabled') !== 'false'");
      expect(app, f).toContain('setBotVoiceEnabled(prev =>');
      expect(app, f).toContain('soundEnabled={botVoiceEnabled}');
    }
  });
});
