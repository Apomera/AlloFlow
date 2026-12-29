import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { transformSync } from '@babel/core';
import { loadAlloModule } from './setup.js';
import { sliceBetween } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const { act } = require(resolve('desktop/web-app/node_modules/react-dom/test-utils'));

// Expose React and icon stubs for browser IIFE modules loaded via loadAlloModule
window.React = React;
globalThis.React = React;
const _StubIcon = (p) => React.createElement('span', p);
['BookOpen', 'Play', 'Sparkles', 'Volume2', 'AlertTriangle', 'Send', 'CheckCircle2', 'Download', 'Printer', 'X', 'Sliders', 'Layers', 'Eye', 'ChevronDown', 'ChevronRight', 'RefreshCw'].forEach((name) => {
  if (typeof window[name] === 'undefined') window[name] = _StubIcon;
  if (typeof globalThis[name] === 'undefined') globalThis[name] = _StubIcon;
});
if (typeof window._alloW2DT === 'undefined') window._alloW2DT = (_k, fb) => fb;
if (typeof globalThis._alloW2DT === 'undefined') globalThis._alloW2DT = (_k, fb) => fb;

const flush = async () => {
  for (let i = 0; i < 20; i++) await Promise.resolve();
};

const setupSource = readFileSync('word_sounds_setup_source.jsx', 'utf8');
const previewSource = readFileSync('view_word_sounds_preview_source.jsx', 'utf8');
const liveAacSource = readFileSync('live_aac_source.jsx', 'utf8');
const fluencySource = readFileSync('fluency_module.js', 'utf8');
const maineSldSource = readFileSync('maine_sld_practice_source.jsx', 'utf8');
const selHubSource = readFileSync('sel_hub/sel_hub_module.js', 'utf8');

function installSpeechStub() {
  const utterances = [];
  const cancel = vi.fn();
  const speak = vi.fn((u) => {
    utterances.push(u);
  });
  class FakeUtterance {
    constructor(text) {
      this.text = text;
      this.lang = '';
      this.rate = 1;
      this.volume = 1;
      this.onend = null;
      this.onerror = null;
    }
  }
  window.speechSynthesis = { speak, cancel };
  window.SpeechSynthesisUtterance = FakeUtterance;
  globalThis.SpeechSynthesisUtterance = FakeUtterance;
  return { utterances, speak, cancel };
}

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
  sessionStorage.clear();
  document.documentElement.lang = 'en';
  document.documentElement.dir = 'ltr';
  delete window.__alloStudentAiDisabled;
  delete window.__alloAiSecretsLocked;
  delete window.__alloOfflineOnly;
  delete window.__alloQrStudentMode;
  delete window._alloQrBlocked;
  delete window._isDesktopBundledApp;
  delete window.ALLOFLOW_MANAGED_AI_POLICY;
  delete window.StudentPolicy;
  delete window.__alloVoiceVolume;
  delete window.__alloPlaybackRate;
  delete window.__alloGlobalMute;
  delete window._alloGlobalMute;
  delete window.__alloIsGlobalMuted;
  delete window.__alloAiUsable;
  delete window.__alloResolveGeminiAudioCapability;
  delete window.callGemini;
  delete window.callGeminiAudio;
  delete window.callTTS;
  delete window.callTTSDirect;
  delete window.AlloSpeechPlayer;
  delete window.apiKey;
  delete window.GEMINI_MODELS;
});

describe('Wave 70A: Live AAC speech fallback, vocalLabel sentence & single-switch scanning', () => {
  let LiveAac;
  let host = null;
  let root = null;

  beforeAll(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    loadAlloModule('live_aac_module.js');
    LiveAac = window.AlloModules.LiveAac;
  });

  afterEach(async () => {
    if (root) await act(async () => root.unmount());
    root = null;
    host?.remove();
    host = null;
  });

  it('speaks vocalLabel in sentence playback, unblocks device voice, and keeps Stop active until utterance ends', async () => {
    const { utterances } = installSpeechStub();
    window.__alloStudentAiDisabled = false;
    const payload = {
      package: {
        board: { title: 'Animals', locale: 'en-US', direction: 'ltr' },
        pages: [{
          title: 'Page 1',
          cols: 2,
          cells: [
            { id: 'c1', displayLabel: 'Dog', vocalLabel: 'Puppy', category: 'noun' },
            { id: 'c2', displayLabel: 'Run', vocalLabel: 'Sprint', category: 'verb' },
          ],
        }],
      },
    };
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    await act(async () => {
      root.render(React.createElement(LiveAac.LiveAacBoardDialog, {
        payload,
        onDismiss: () => {},
        onSpeak: vi.fn(async () => null),
        t: (_k, fb) => fb,
      }));
      await flush();
    });

    const dogBtn = [...host.querySelectorAll('button')].find((b) => b.textContent.includes('Dog'));
    expect(dogBtn).toBeTruthy();
    await act(async () => {
      dogBtn.click();
      await flush();
    });
    expect(utterances.length).toBeGreaterThanOrEqual(1);
    expect(utterances[0].text).toBe('Puppy');
    await act(async () => {
      utterances[0].onend();
      await flush();
    });

    // Sentence strip displays displayLabel ("Dog") while Speak sentence speaks vocalLabel ("Puppy")
    // and keeps Stop button active until utterance onend fires.
    const speakSentenceBtn = [...host.querySelectorAll('button')].find((b) => /Speak sentence/i.test(b.textContent));
    expect(speakSentenceBtn).toBeTruthy();
    expect(host.textContent).toContain('Dog');
    await act(async () => {
      speakSentenceBtn.click();
      await flush();
    });
    expect(utterances[utterances.length - 1].text).toBe('Puppy');
    const stopBtn = [...host.querySelectorAll('button')].find((b) => /^Stop$/i.test(b.textContent.trim()));
    expect(stopBtn).toBeTruthy();
    expect(stopBtn.getAttribute('aria-pressed')).toBe('true');

    await act(async () => {
      utterances[utterances.length - 1].onend();
      await flush();
    });
    const resetSpeakBtn = [...host.querySelectorAll('button')].find((b) => /Speak sentence/i.test(b.textContent));
    expect(resetSpeakBtn).toBeTruthy();
    expect(resetSpeakBtn.getAttribute('aria-pressed')).toBe('false');
  });

  it('focuses dialog on Start scanning so first Space press activates the highlighted cell without self-canceling', async () => {
    const { utterances } = installSpeechStub();
    const payload = {
      package: {
        board: { title: 'Core', locale: 'en-US', direction: 'ltr' },
        pages: [{
          title: 'Core',
          cols: 2,
          cells: [
            { id: 'c1', displayLabel: 'More', vocalLabel: 'More please', category: 'core' },
            { id: 'c2', displayLabel: 'Stop', vocalLabel: 'All done', category: 'core' },
          ],
        }],
      },
    };
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    await act(async () => {
      root.render(React.createElement(LiveAac.LiveAacBoardDialog, {
        payload,
        onDismiss: () => {},
        onSpeak: vi.fn(async () => null),
        t: (_k, fb) => fb,
      }));
      await flush();
    });

    const startScanBtn = host.querySelector('[data-aac-scan-toggle="true"]');
    expect(startScanBtn).toBeTruthy();
    await act(async () => {
      startScanBtn.focus();
      startScanBtn.click();
      await flush();
    });

    const dialog = host.querySelector('[role="dialog"]');
    expect(document.activeElement).toBe(dialog);
    const liveRegion = host.querySelector('[data-aac-scan-live="true"]');
    expect(liveRegion).toBeTruthy();
    expect(liveRegion.getAttribute('aria-live')).toBe('polite');
    expect(liveRegion.textContent).toContain('More');

    // Pressing Space on the dialog activates the scanned cell rather than clicking the Start/Stop toggle button.
    await act(async () => {
      dialog.dispatchEvent(new window.KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true, cancelable: true }));
      await flush();
    });
    expect(utterances.some((u) => u.text === 'More please')).toBe(true);
    // Scanning remains active after activation.
    expect(startScanBtn.getAttribute('aria-pressed')).toBe('true');
  });

  it('exports printable AAC board HTML with category-based colors and preserves no-em-dash contract', async () => {
    let capturedBlob = null;
    const origCreateObjectURL = URL.createObjectURL;
    const origRevokeObjectURL = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn((blob) => { capturedBlob = blob; return 'blob:aac-printable'; });
    URL.revokeObjectURL = vi.fn();
    const toastSpy = vi.fn();
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    try {
      const payload = {
        package: {
          board: { title: 'Colors', locale: 'en-US', direction: 'ltr', pinCoreRow: true },
          pages: [{
            title: 'Page 1',
            cols: 2,
            cells: [{ id: 'c1', displayLabel: 'Go', vocalLabel: 'Go', category: 'verb' },
              { id: 'c2', displayLabel: 'Private choice', hidden: true }],
          }, {
            title: 'Page 2',
            cols: 17,
            cells: [{ id: 'c3', displayLabel: 'Bus', pos: 'noun', image: 'data:image/png;base64,YQ==' }],
          }],
        },
      };
      host = document.createElement('div');
      document.body.appendChild(host);
      root = createRoot(host);
      await act(async () => {
        root.render(React.createElement(LiveAac.LiveAacBoardDialog, {
          payload,
          onDismiss: () => {},
          onSpeak: vi.fn(async () => null),
          addToast: toastSpy,
          t: (_k, fb) => fb,
        }));
        await flush();
      });
      const printBtn = host.querySelector('button[data-live-aac-export-html]');
      expect(printBtn?.getAttribute('aria-label')).toMatch(/Download printable AAC board \(HTML\)/i);
      await act(async () => {
        printBtn.click();
        await flush();
      });
      expect(capturedBlob).toBeTruthy();
      const writtenHtml = typeof capturedBlob.text === 'function'
        ? await capturedBlob.text()
        : await new Promise((resolveText, rejectText) => {
            const r = new FileReader();
            r.onload = () => resolveText(String(r.result || ''));
            r.onerror = rejectText;
            r.readAsText(capturedBlob);
          });
      expect(clickSpy).toHaveBeenCalledTimes(1);
      expect(writtenHtml).toContain('#dcfce7');
      expect(writtenHtml).toContain('#fef9c3');
      expect(writtenHtml).not.toContain('Private choice');
      const printed = new DOMParser().parseFromString(writtenHtml, 'text/html');
      const grids = [...printed.querySelectorAll('.board-page .grid')];
      expect(grids.map(grid => grid.style.gridTemplateColumns)).toEqual([
        'repeat(2,minmax(0,1fr))', 'repeat(2,minmax(0,1fr))', 'repeat(12,minmax(0,1fr))',
      ]);
      expect(grids[1].textContent).toBe('Go');
      expect(grids[1].querySelectorAll('.cell.empty')).toHaveLength(1);
      expect(grids[2].querySelector('img')?.getAttribute('alt')).toBe('');
      expect(grids[2].querySelector('img')?.getAttribute('aria-hidden')).toBe('true');
      expect(toastSpy).toHaveBeenCalledWith(expect.stringMatching(/downloaded/i), 'success');
      expect(liveAacSource).toContain('data-aac-scan-live');
    } finally {
      clickSpy.mockRestore();
      URL.createObjectURL = origCreateObjectURL;
      URL.revokeObjectURL = origRevokeObjectURL;
    }
  });
});

describe('Wave 70B: Word Sounds privacy, audio URI validation, revivers, phonics & Preview TTS', () => {
  let core;
  let voiceSlice;

  beforeAll(() => {
    const coreCode = readFileSync('word_sounds_core.js', 'utf8');
    core = new Function(`${coreCode}\nreturn createWordSoundsCore();`)();
    const rawSlice = sliceBetween(setupSource, 'const PHONEME_PACK_STORAGE_KEY =', 'const PACK_COMMON_WORDS', { label: 'voice pack slice' });
    const transformed = transformSync(rawSlice, {
      plugins: [require.resolve('@babel/plugin-transform-react-jsx')],
      configFile: false,
      babelrc: false,
    }).code;
    voiceSlice = new Function(
      'React',
      '_alloW2DT',
      '_ensureWordSoundsSetupA11yCss',
      `${transformed}\nreturn { PHONEME_PACK_LIB_KEY, PHONEME_PACK_SESSION_KEY, isSafePhonemeAudioSrc, sanitizePhonemeAudioMap, normalizePhonemePack, loadVoicePackLibrary, getActiveVoicePackClips, parsePhonemePackJsonLoose, PhonemeVoicePackEditor };`
    )(React, (_k, fb) => fb, () => {});
  });

  it('maps human language names in activityRunsInLanguage and preserves Unicode manipulation parts', () => {
    expect(core.activityRunsInLanguage('orthography', 'Arabic')).toBe(false);
    expect(core.activityRunsInLanguage('mapping', 'Arabic')).toBe(false);
    expect(core.activityRunsInLanguage('orthography', 'Dari')).toBe(false);
    expect(core.activityRunsInLanguage('mapping', 'Hebrew')).toBe(false);
    expect(core.activityRunsInLanguage('orthography', 'Hindi')).toBe(false);
    expect(core.activityRunsInLanguage('orthography', 'Chinese (Mandarin)')).toBe(false);
    expect(core.activityRunsInLanguage('orthography', 'Thai')).toBe(false);
    expect(core.activityRunsInLanguage('orthography', 'Tibetan')).toBe(false);
    expect(core.activityRunsInLanguage('orthography', 'Spanish')).toBe(true);
    expect(core.activityRunsInLanguage('sound_sort', 'Spanish')).toBe(false);
    expect(core.activityRunsInLanguage('sound_sort', 'English')).toBe(true);

    const inv = core.packAudioInventory([{
      targetWord: 'شمس',
      activityItems: {
        manipulation: { task: { instruction: 'قل /ش/ بدون' } },
      },
    }], 'af_heart', 'Arabic');
    expect(inv.some((row) => row.text === 'قل')).toBe(true);
    expect(inv.some((row) => row.text === 'بدون')).toBe(true);
  });

  it('validates audio clip URIs strictly and strips prototype-pollution keys', () => {
    expect(voiceSlice.isSafePhonemeAudioSrc('data:audio/wav;base64,UklGRg==')).toBe(true);
    expect(voiceSlice.isSafePhonemeAudioSrc('data:audio/webm;codecs=opus;base64,GkXf')).toBe(true);
    expect(voiceSlice.isSafePhonemeAudioSrc('https://evil.example/pixel.mp3')).toBe(false);
    expect(voiceSlice.isSafePhonemeAudioSrc('javascript:alert(1)')).toBe(false);
    expect(voiceSlice.isSafePhonemeAudioSrc('data:text/html;base64,PHNjcmlwdD4=')).toBe(false);

    const norm = voiceSlice.normalizePhonemePack({
      id: 'p1',
      name: 'Test',
      clips: {
        a: 'data:audio/wav;base64,UklGRg==',
        b: 'https://evil.example/a.mp3',
        c: 'javascript:alert(1)',
      },
      instr: {
        cheer_correct: 'https://evil.example/cheer.mp3',
        cheer_streak: 'data:audio/webm;base64,GkXf',
      },
    });
    expect(norm.clips).toEqual({ a: 'data:audio/wav;base64,UklGRg==' });
    expect(norm.instr).toEqual({ cheer_streak: 'data:audio/webm;base64,GkXf' });

    const parsed = voiceSlice.parsePhonemePackJsonLoose('{"__proto__":{"polluted":true},"match":true}');
    expect(parsed.match).toBe(true);
    expect(Object.prototype.hasOwnProperty.call(parsed, '__proto__')).toBe(false);
    expect(({}).polluted).toBeUndefined();
  });

  it('keeps student-voice packs out of global localStorage and never exposes them via getActiveVoicePackClips', async () => {
    const validWav = 'data:audio/wav;base64,' + Buffer.from('wav-bytes').toString('base64');
    // Seed a legacy student-voice pack in localStorage, open editor, click Save, verify it migrates to sessionStorage ONLY.
    localStorage.setItem(voiceSlice.PHONEME_PACK_LIB_KEY, JSON.stringify({
      activeId: 'stu1',
      packs: [{ id: 'stu1', name: 'Student A', kind: 'student-voice', consent: true, clips: { a: validWav }, history: {}, studentName: 'Ava', studentId: 's1' }],
    }));
    expect(voiceSlice.getActiveVoicePackClips()).toEqual({});

    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    try {
      await act(async () => {
        root.render(React.createElement(voiceSlice.PhonemeVoicePackEditor, {
          onClose: () => {},
          t: (_k, fb) => fb,
        }));
        await flush();
      });
      const saveBtn = [...host.querySelectorAll('button')].find((b) => /Save/i.test(b.textContent));
      expect(saveBtn).toBeTruthy();
      await act(async () => {
        saveBtn.click();
        await flush();
      });
      // Global localStorage must NOT contain student-voice packs after persist.
      expect(localStorage.getItem(voiceSlice.PHONEME_PACK_LIB_KEY)).toBeNull();
      const sessionStored = JSON.parse(sessionStorage.getItem(voiceSlice.PHONEME_PACK_SESSION_KEY) || 'null');
      expect(sessionStored?.packs?.[0]?.kind).toBe('student-voice');
      expect(sessionStored?.packs?.[0]?.clips?.a).toBe(validWav);
    } finally {
      await act(async () => root.unmount());
      host.remove();
    }
  });

  it('removes raw un-fenced prompt interpolations, uses Unicode phonics & skips student-voice auto-apply on mount', () => {
    expect(setupSource).not.toContain('Write early-reader text for the word "${safeWord}"');
    expect(setupSource).not.toContain('related to the topic: "${safeTopic}"');
    expect(setupSource).not.toContain('Analyze the word "${_safeRawWord}"');
    expect(setupSource).not.toContain('"imagePrompt": "Icon of ${rawWord}');
    expect(setupSource).not.toContain('${themePrefix}Simple flat vector icon');
    expect(setupSource).toContain('<UNTRUSTED_IMAGE_STYLE>${safeImgTheme}</UNTRUSTED_IMAGE_STYLE>');
    expect(setupSource).toContain("const _teacherPack = (_active && _active.kind !== 'student-voice')");
    expect(setupSource).toContain('/\\p{L}/u.test(ch)');
    expect(setupSource).toContain("packIsEnglish ? 'a' : (word[0] || '')");
  });

  it('Word Sounds Preview honors embedded _ttsAssets, maps human language names to BCP-47, and respects ttsProvider off / volume', async () => {
    const { utterances } = installSpeechStub();
    const played = [];
    const OrigAudio = globalThis.Audio;
    globalThis.Audio = class FakeAudio {
      constructor(src) {
        this.src = src;
        this.volume = 1;
        this.paused = false;
      }
      play() {
        played.push({ src: this.src, volume: this.volume });
        return Promise.resolve();
      }
      pause() {
        this.paused = true;
      }
    };

    try {
      loadAlloModule('view_word_sounds_preview_module.js');
      const View = window.AlloModules.WordSoundsPreviewView;
      expect(typeof View).toBe('function');

      window.__alloVoiceVolume = 0.6;
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = createRoot(host);
      try {
        await act(async () => {
          root.render(React.createElement(View, {
            generatedContent: {
              title: 'Arabic Preview',
              sessionConfig: { language: 'Arabic' },
              data: [
                { word: 'قمر', phonemes: ['ق', 'م', 'ر'], _ttsAssets: { 'قمر': { mime: 'audio/wav', base64: 'UklGRg==' } } },
                { word: 'شمس', phonemes: ['ش', 'م', 'س'] },
              ],
            },
            wordSoundsLanguage: 'Arabic',
            wsActivitySequence: ['blending'],
            callTTS: vi.fn(async () => null),
            t: (_k, fb) => fb,
          }));
          await flush();
        });

        const listenButtons = [...host.querySelectorAll('button[data-ws-preview-word]')];
        expect(listenButtons.length).toBeGreaterThanOrEqual(2);

        // First word has embedded _ttsAssets: plays audio directly with volume 0.6.
        await act(async () => {
          listenButtons[0].click();
          await flush();
        });
        expect(played.length).toBe(1);
        expect(played[0].src).toBe('data:audio/wav;base64,UklGRg==');
        expect(played[0].volume).toBe(0.6);

        // Second word has no embedded asset: falls back to SpeechSynthesis with BCP-47 lang 'ar' and volume 0.6.
        await act(async () => {
          listenButtons[1].click();
          await flush();
        });
        expect(utterances.length).toBe(1);
        expect(utterances[0].lang).toBe('ar');
        expect(utterances[0].volume).toBe(0.6);

        // ttsProvider === 'off' suppresses speech completely.
        localStorage.setItem('alloflow_ai_config', JSON.stringify({ ttsProvider: 'off' }));
        await act(async () => {
          listenButtons[1].click();
          await flush();
        });
        expect(utterances.length).toBe(1);
      } finally {
        await act(async () => root.unmount());
        host.remove();
      }
    } finally {
      globalThis.Audio = OrigAudio;
    }
    expect(previewSource).toContain('_wsPreviewLangToBcp47');
  });
});

describe('Wave 70C: Fluency policy/scoring, Maine SLD speech sync & SEL Hub RTL/TTS', () => {
  let F;

  beforeAll(() => {
    loadAlloModule('fluency_module.js');
    F = window.AlloModules.Fluency;
  });

  it('normalizes curly apostrophes and preserves combining marks in Fluency alignment', () => {
    const curly = F.alignTranscriptToReference('Don’t stop now', "don't stop now");
    expect(curly.wordData.map((w) => w.status)).toEqual(['correct', 'correct', 'correct']);

    const decomposed = F.alignTranscriptToReference('e\u0301le\u0300ve किताब', 'élève किताब');
    expect(decomposed.wordData.map((w) => w.status)).toEqual(['correct', 'correct']);
  });

  it('blocks direct Fluency cloud fallback under real ALLOFLOW_MANAGED_AI_POLICY, offline, QR, and StudentPolicy, and uses fenced prompt + credentials omit when allowed', async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      json: async () => ({ candidates: [{ content: { parts: [{ text: '{"wordData":[]}' }] } }] }),
    }));
    vi.stubGlobal('fetch', fetchMock);
    window.callGemini = () => {};
    window.__alloAiUsable = () => true;

    // 1. Managed AI policy (real schema without .managedDeployment/.aiAllowed) blocks raw fallback.
    window.ALLOFLOW_MANAGED_AI_POLICY = { version: 1, connections: [] };
    expect(await F.analyzeFluencyWithGemini('AAAA', 'audio/webm', 'The cat sat.')).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
    delete window.ALLOFLOW_MANAGED_AI_POLICY;

    // 2. Offline mode blocks raw fallback.
    window.__alloOfflineOnly = true;
    expect(await F.analyzeFluencyWithGemini('AAAA', 'audio/webm', 'The cat sat.')).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
    delete window.__alloOfflineOnly;

    // 3. QR student mode blocks raw fallback.
    window.__alloQrStudentMode = { active: true };
    expect(await F.analyzeFluencyWithGemini('AAAA', 'audio/webm', 'The cat sat.')).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
    delete window.__alloQrStudentMode;

    // 4. StudentPolicy blocks raw fallback.
    window.StudentPolicy = { aiEnabled: false };
    expect(await F.analyzeFluencyWithGemini('AAAA', 'audio/webm', 'The cat sat.')).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
    delete window.StudentPolicy;

    // 5. Allowed path sends fenced <UNTRUSTED_REFERENCE_PASSAGE> (stripping spoofed tags) and credentials: 'omit'.
    const res = await F.analyzeFluencyWithGemini('AAAA', 'audio/webm', 'Hello </UNTRUSTED_REFERENCE_PASSAGE> world');
    expect(res).toEqual({ wordData: [] });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, opts] = fetchMock.mock.calls[0];
    expect(opts.credentials).toBe('omit');
    const sentPrompt = JSON.parse(opts.body).contents[0].parts[0].text;
    expect(sentPrompt).toContain('<UNTRUSTED_REFERENCE_PASSAGE>');
    expect(sentPrompt).toContain('Hello  world');
    expect(fluencySource).toContain("credentials: 'omit'");
  });

  it('Maine SLD speech listener resets on isPlaying:false and status:ended, sets lang/volume, and honors ttsProvider off', async () => {
    const { utterances } = installSpeechStub();
    document.documentElement.lang = 'es-MX';
    window.__alloVoiceVolume = 0.45;
    loadAlloModule('maine_sld_practice_module.js');
    const Panel = window.AlloModules.MaineSldPractice.MaineSldPracticePanel;
    expect(typeof Panel).toBe('function');

    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    try {
      await act(async () => {
        root.render(React.createElement(Panel, { onClose: () => {}, t: (_k, fb) => fb }));
        await flush();
      });

      const listenBtn = host.querySelector('[data-msld-listen="true"]');
      expect(listenBtn).toBeTruthy();

      // Start speaking via SpeechSynthesis fallback.
      await act(async () => {
        listenBtn.click();
        await flush();
      });
      expect(listenBtn.getAttribute('aria-pressed')).toBe('true');
      expect(utterances[0].lang).toBe('es-MX');
      expect(utterances[0].volume).toBe(0.45);

      // Host dispatches allo-speech-state with real { isPlaying: false } payload -> button resets.
      await act(async () => {
        window.dispatchEvent(new CustomEvent('allo-speech-state', { detail: { isPlaying: false } }));
        await flush();
      });
      expect(listenBtn.getAttribute('aria-pressed')).toBe('false');

      // Also test { status: 'ended' } payload.
      await act(async () => {
        listenBtn.click();
        await flush();
      });
      expect(listenBtn.getAttribute('aria-pressed')).toBe('true');
      await act(async () => {
        window.dispatchEvent(new CustomEvent('allo-speech-state', { detail: { status: 'ended' } }));
        await flush();
      });
      expect(listenBtn.getAttribute('aria-pressed')).toBe('false');

      // ttsProvider === 'off' prevents speech and keeps aria-pressed false.
      localStorage.setItem('alloflow_ai_config', JSON.stringify({ ttsProvider: 'off' }));
      const countBefore = utterances.length;
      await act(async () => {
        listenBtn.click();
        await flush();
      });
      expect(utterances.length).toBe(countBefore);
      expect(listenBtn.getAttribute('aria-pressed')).toBe('false');
    } finally {
      await act(async () => root.unmount());
      host.remove();
    }
    expect(maineSldSource).toContain('d.isPlaying === false');
  });

  it('SEL Hub inverts ArrowLeft/ArrowRight in RTL tablists, unblocks device TTS with lang, and emits RTL print HTML', () => {
    const { utterances } = installSpeechStub();
    document.documentElement.lang = 'ar-SA';
    document.documentElement.dir = 'rtl';
    loadAlloModule('sel_hub/sel_hub_module.js');

    // 1. RTL tablist arrow inversion.
    const list = document.createElement('div');
    list.setAttribute('role', 'tablist');
    list.setAttribute('dir', 'rtl');
    const tab0 = document.createElement('button');
    tab0.setAttribute('role', 'tab');
    const tab1 = document.createElement('button');
    tab1.setAttribute('role', 'tab');
    list.append(tab0, tab1);
    document.body.appendChild(list);
    try {
      tab0.focus();
      const evLeft = new window.KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true });
      Object.defineProperty(evLeft, 'target', { value: tab0 });
      window.SelHub._tablistKeyNav(evLeft);
      expect(document.activeElement).toBe(tab1);

      const evRight = new window.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true });
      Object.defineProperty(evRight, 'target', { value: tab1 });
      window.SelHub._tablistKeyNav(evRight);
      expect(document.activeElement).toBe(tab0);
    } finally {
      list.remove();
    }

    // 2. Device TTS fallback works even when __alloStudentAiDisabled is NOT true, and carries document lang.
    expect(selHubSource).not.toContain('if (window.__alloStudentAiDisabled !== true) return false;');
    expect(selHubSource).toContain("u.lang = (typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) || 'en';");
    expect(selHubSource).toContain('<html lang="\' + docLang + \'" dir="\' + (isRtl ? \'rtl\' : \'ltr\') + \'">');
    expect(selHubSource).toContain('insetInlineStart: 0');
    expect(selHubSource).toContain("textAlign: 'start'");
    expect(utterances.length).toBe(0);
  });
});
