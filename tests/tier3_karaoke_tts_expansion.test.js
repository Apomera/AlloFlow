// @vitest-environment jsdom
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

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
  loadAlloModule('phase_k_helpers_module.js');
  loadAlloModule('instructional_context_module.js');
  loadAlloModule('view_math_module.js');
  loadAlloModule('view_analysis_module.js');
  loadAlloModule('view_image_module.js');
});

beforeEach(() => {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = ReactDOMClient.createRoot(host);
  window.__alloPrepareReadAloud = vi.fn().mockResolvedValue({ ok: true, remaining: 0 });
  window.__alloRegenerateSentenceAudio = vi.fn().mockResolvedValue('blob:regen');
  window.__alloInspectReadAloudAudio = vi.fn().mockReturnValue({ status: 'missing' });
  window.AlloSpeechPlayer = { speak: vi.fn().mockResolvedValue(true), stop: vi.fn() };
});

afterEach(async () => {
  if (root) {
    await act(async () => { root.unmount(); });
    root = null;
  }
  host?.remove();
  delete window.__alloPrepareReadAloud;
  delete window.__alloRegenerateSentenceAudio;
  delete window.__alloInspectReadAloudAudio;
  delete window.__alloCancelPrepareReadAloud;
  delete window.__alloFormatMathQuestion;
  delete window.AlloSpeechPlayer;
  vi.restoreAllMocks();
});

const renderIntoHost = async (element) => {
  await act(async () => { root.render(element); });
};

describe('Karaoke controls polish', () => {
  it('injects one shared theme stylesheet covering Dark, High Contrast, tinted themes, and forced colors', async () => {
    const KR = window.AlloModules.KaraokeResourceReadAloud;
    document.getElementById('allo-karaoke-theme-css')?.remove();
    KR.ensureThemeCss();
    KR.ensureThemeCss();
    const sheets = document.querySelectorAll('#allo-karaoke-theme-css');
    expect(sheets.length).toBe(1);
    const css = sheets[0].textContent;
    expect(css).toContain('.theme-dark');
    expect(css).toContain('[data-reading-theme="highContrast"]');
    expect(css).toContain('--allo-rt-control');
    expect(css).toContain('forced-colors: active');
    expect(css).toContain('[data-karaoke-active="true"]');
    expect(css).toContain('[data-karaoke-edit-audio-panel="true"]');
  });

  it('shows Stop saving while saving, wires it to the host cancel, and reports a cancelled save', async () => {
    const KR = window.AlloModules.KaraokeResourceReadAloud;
    let finishPrepare;
    window.__alloPrepareReadAloud = vi.fn((sentences, onProgress) => new Promise((res) => {
      onProgress(1, sentences.length);
      finishPrepare = res;
    }));
    window.__alloCancelPrepareReadAloud = vi.fn();
    const Harness = () => {
      const model = React.useMemo(() => KR.buildEntries([{ prefix: 'x', text: 'One. Two. Three.', groupKey: 'g' }], {}), []);
      const audio = KR.useKaraokeResourceAudio({ contentId: 'quiz-active', entries: model.entries });
      return React.createElement(KR.KaraokeAudioControls, { audio, isTeacherMode: true, t });
    };
    await renderIntoHost(React.createElement(Harness));
    await act(async () => { host.querySelector('[data-karaoke-save-audio="true"]').click(); });
    const cancel = host.querySelector('[data-karaoke-cancel-save="true"]');
    expect(cancel).toBeTruthy();
    expect(cancel.textContent).toContain('Stop saving');
    await act(async () => { cancel.click(); });
    expect(window.__alloCancelPrepareReadAloud).toHaveBeenCalledTimes(1);
    await act(async () => { finishPrepare({ ok: true, cancelled: true, remaining: 2 }); });
    expect(host.querySelector('[data-karaoke-cancel-save="true"]')).toBeNull();
    const status = host.querySelector('[data-karaoke-save-error="cancelled"]');
    expect(status).toBeTruthy();
    expect(status.getAttribute('role')).toBe('status');
    await act(async () => { host.querySelector('[data-karaoke-dismiss-save-error="true"]').click(); });
    expect(host.querySelector('[data-karaoke-save-error]')).toBeNull();
  });

  it('reports partial and failed saves instead of silently succeeding', async () => {
    const KR = window.AlloModules.KaraokeResourceReadAloud;
    const Harness = () => {
      const model = React.useMemo(() => KR.buildEntries([{ prefix: 'x', text: 'One. Two.', groupKey: 'g' }], {}), []);
      const audio = KR.useKaraokeResourceAudio({ contentId: 'quiz-active', entries: model.entries });
      return React.createElement(KR.KaraokeAudioControls, { audio, isTeacherMode: true, t });
    };
    window.__alloPrepareReadAloud = vi.fn().mockResolvedValue({ ok: false, remaining: 1, failure: { reason: 'limit' } });
    await renderIntoHost(React.createElement(Harness));
    await act(async () => { host.querySelector('[data-karaoke-save-audio="true"]').click(); });
    expect(host.querySelector('[data-karaoke-save-error="partial"]')).toBeTruthy();

    window.__alloPrepareReadAloud = vi.fn().mockRejectedValue(new Error('boom'));
    await act(async () => { host.querySelector('[data-karaoke-dismiss-save-error="true"]').click(); });
    await act(async () => { host.querySelector('[data-karaoke-save-audio="true"]').click(); });
    expect(host.querySelector('[data-karaoke-save-error="failed"]')).toBeTruthy();
  });
});

describe('Tier 3 adapters', () => {
  it('registers math, analysis, and image contentIds', () => {
    const KR = window.AlloModules.KaraokeResourceReadAloud;
    for (const id of ['math-active', 'analysis-active', 'image-active']) {
      expect(KR.READ_ALOUD_STORE_CONTENT_IDS.has(id)).toBe(true);
    }
  });

  it('math: speaks stems only (one clip each, decimals intact), never answers or steps', () => {
    const KR = window.AlloModules.KaraokeResourceReadAloud;
    const res = {
      type: 'math',
      data: {
        problems: [
          { question: 'Add 3.5 + 2.25', answer: 'SECRET_5_75', steps: [{ explanation: 'SECRET_STEP' }], hint: 'SECRET_HINT' },
          { question: '', problem: '' },
          { question: '\\frac{1}{2} \\times 4', correct_answer: 'SECRET_TWO', taskType: 'evaluate' },
        ],
      },
    };
    const segs = KR.enumerateSegments(res);
    const texts = segs.map(s => s.text);
    expect(texts).toHaveLength(2);
    expect(texts[0]).toBe('Problem 1: Add 3.5 + 2.25');
    // Spoken LaTeX via MathView.toSpokenText; empty problem is skipped so numbering matches the view.
    expect(texts[1]).toContain('Problem 2:');
    expect(texts[1]).toContain('1 over 2');
    expect(texts[1]).toContain('times');
    const joined = texts.join(' ');
    expect(joined).not.toContain('SECRET');
  });

  it('math: uses the host directive formatter when available so saved clips match the view', () => {
    const KR = window.AlloModules.KaraokeResourceReadAloud;
    window.__alloFormatMathQuestion = (p) => (p.taskType === 'simplify' ? 'Simplify: ' : '') + (p.question || '');
    const segs = KR.enumerateSegments({ type: 'math', data: { problems: [{ question: '4/6', taskType: 'simplify' }] } });
    expect(segs[0].text).toBe('Problem 1: Simplify: 4/6');
  });

  it('analysis: reads the source passage by paragraph and never the accuracy audit', () => {
    const KR = window.AlloModules.KaraokeResourceReadAloud;
    const segs = KR.enumerateSegments({
      type: 'analysis',
      data: {
        originalText: 'Rivers carve valleys.\n\nGlaciers move slowly.',
        accuracy: { discrepancies: ['SECRET_AUDIT'] },
        grammar: ['SECRET_GRAMMAR'],
      },
    });
    const joined = segs.map(s => s.text).join(' ');
    expect(joined).toContain('Rivers carve valleys.');
    expect(joined).toContain('Glaciers move slowly.');
    expect(joined).not.toContain('SECRET');
  });

  it('image: reads a single readable description, and skips decorative, stale, and panel-grid pictures', () => {
    const KR = window.AlloModules.KaraokeResourceReadAloud;
    expect(KR.enumerateSegments({ type: 'image', data: { imageUrl: 'data:x', altText: 'A heron stands in shallow water.' } }).map(s => s.text))
      .toEqual(['A heron stands in shallow water.']);
    expect(KR.enumerateSegments({ type: 'image', data: { altText: 'Hidden', decorative: true } })).toEqual([]);
    expect(KR.enumerateSegments({ type: 'image', data: { altText: 'Old words', altSource: 'stale' } })).toEqual([]);
    expect(KR.enumerateSegments({ type: 'image', data: { altText: 'Grid', visualPlan: { panels: [{ caption: 'a' }, { caption: 'b' }] } } })).toEqual([]);
  });
});

describe('Tier 3 view integrations', () => {
  const mathContent = {
    id: 'math-t3',
    type: 'math',
    data: { problems: [{ question: 'What is 2 + 2?', answer: '4' }, { question: 'What is 3.5 + 1?', answer: '4.5' }] },
  };

  it('MathView: Listen jumps into the math-active queue, highlights the problem, and shows teacher Save audio', async () => {
    const MathView = window.AlloModules.MathView;
    const handleSpeak = vi.fn();
    await renderIntoHost(React.createElement(MathView, {
      t, generatedContent: mathContent, isTeacherMode: true, mathResourceId: 'math-t3',
      handleSpeak, stopPlayback: vi.fn(), isPlaying: false, playingContentId: null, playbackState: { currentIdx: -1 },
    }));
    expect(host.querySelector('[data-karaoke-save-audio="true"]')).toBeTruthy();
    const listen2 = host.querySelector('[data-math-listen="1"]');
    expect(listen2).toBeTruthy();
    await act(async () => { listen2.click(); });
    expect(handleSpeak).toHaveBeenCalledTimes(1);
    const [sentences, contentId, startIdx] = handleSpeak.mock.calls[0];
    expect(contentId).toBe('math-active');
    expect(startIdx).toBe(1);
    expect(sentences[1].text).toBe('Problem 2: What is 3.5 + 1?');
    expect(sentences.map(s => s.text).join(' ')).not.toContain('4.5');

    await renderIntoHost(React.createElement(MathView, {
      t, generatedContent: mathContent, isTeacherMode: false, mathResourceId: 'math-t3',
      handleSpeak, stopPlayback: vi.fn(), isPlaying: true, playingContentId: 'math-active', playbackState: { currentIdx: 1 },
    }));
    expect(host.querySelector('#math-problem-1')?.getAttribute('data-karaoke-active')).toBe('true');
    expect(host.querySelector('#math-problem-0')?.getAttribute('data-karaoke-active')).toBeNull();
    expect(host.querySelector('[data-math-listen="1"]').getAttribute('aria-pressed')).toBe('true');
    expect(host.querySelector('[data-karaoke-save-audio="true"]')).toBeNull();
  });

  it('MathView: keeps the one-shot speech fallback when no host handleSpeak is provided', async () => {
    const MathView = window.AlloModules.MathView;
    await renderIntoHost(React.createElement(MathView, { t, generatedContent: mathContent, isTeacherMode: false, mathResourceId: 'math-t3' }));
    await act(async () => { host.querySelector('[data-math-listen="0"]').click(); });
    expect(window.AlloSpeechPlayer.speak).toHaveBeenCalledTimes(1);
    expect(String(window.AlloSpeechPlayer.speak.mock.calls[0][0])).toContain('What is 2 + 2?');
  });

  it('AnalysisView: passage Listen routes to analysis-active and teacher gets Save/Edit audio', async () => {
    const AnalysisView = window.AlloModules.AnalysisView;
    const handleSpeak = vi.fn();
    const props = {
      generatedContent: { id: 'an-t3', type: 'analysis', data: {
        analysisSourceVersion: 1, originalText: 'Rivers carve valleys. Glaciers move slowly.', sourceLanguage: 'English', reportLanguage: 'English',
        readingLevel: { range: '5th Grade', explanation: 'x' }, concepts: [], localStats: { words: 6, sentences: 2, syllables: 9, score: 4 },
        accuracy: { rating: 'High', reason: 'ok', discrepancies: [], verifiedFacts: [], citations: '' }, grammar: [],
      } },
      isTeacherMode: true, isProcessing: false, isEditingAnalysis: false, sourceRefineInstruction: '', downloadingContentId: null, selectedDiscrepancies: new Set(), selectedGrammarErrors: new Set(),
      analysisEditorRef: { current: null }, t: key => key, formatInlineText: s => s, renderFormattedText: s => s,
      splitReferencesFromBody: text => ({ body: text, references: '' }),
      BilingualFieldRenderer: p => React.createElement('span', null, p.text), SourceReferencesPanel: () => null,
      addToast: vi.fn(), warnLog: vi.fn(), onUpdateResource: vi.fn(), handleDownloadAudio: vi.fn(),
      handleSpeak, stopPlayback: vi.fn(), isPlaying: false, playingContentId: null, playbackState: { currentIdx: -1 },
    };
    await renderIntoHost(React.createElement(AnalysisView, props));
    const listen = host.querySelector('[data-analysis-listen]');
    expect(listen).toBeTruthy();
    await act(async () => { listen.click(); });
    expect(handleSpeak).toHaveBeenCalledTimes(1);
    expect(handleSpeak.mock.calls[0][1]).toBe('analysis-active');
    expect(handleSpeak.mock.calls[0][0].map(s => s.text)).toEqual(['Rivers carve valleys.', 'Glaciers move slowly.']);
    expect(host.querySelector('[data-karaoke-save-audio="true"]')).toBeTruthy();

    await renderIntoHost(React.createElement(AnalysisView, { ...props, isPlaying: true, playingContentId: 'analysis-active', playbackState: { currentIdx: 0 } }));
    expect(host.querySelector('#analysis-sec-source')?.getAttribute('data-karaoke-active')).toBe('true');
    expect(host.querySelector('[data-analysis-listen]').getAttribute('aria-pressed')).toBe('true');
  });

  it('ImageView: description Listen routes to image-active with retained audio', async () => {
    const ImageView = window.AlloModules.ImageView;
    const handleSpeak = vi.fn();
    const props = {
      t: key => key,
      generatedContent: { id: 'img-t3', type: 'image', data: { imageUrl: 'data:image/png;base64,AAAA', altText: 'A heron stands in shallow water.', altSource: 'teacher' } },
      isTeacherMode: true, leveledTextLanguage: 'English', singleImageFileRef: { current: null },
      handleSpeak, stopPlayback: vi.fn(), isPlaying: false, playingContentId: null, playbackState: { currentIdx: -1 },
      VisualPanelGrid: () => null, addToast: vi.fn(),
    };
    await renderIntoHost(React.createElement(ImageView, props));
    const listen = host.querySelector('[data-visual-listen]');
    expect(listen).toBeTruthy();
    await act(async () => { listen.click(); });
    expect(handleSpeak).toHaveBeenCalledTimes(1);
    expect(handleSpeak.mock.calls[0][1]).toBe('image-active');
    expect(handleSpeak.mock.calls[0][0].map(s => s.text)).toEqual(['A heron stands in shallow water.']);
    expect(host.querySelector('[data-karaoke-save-audio="true"]')).toBeTruthy();

    await renderIntoHost(React.createElement(ImageView, { ...props, isTeacherMode: false, isPlaying: true, playingContentId: 'image-active', playbackState: { currentIdx: 0 } }));
    expect(host.querySelector('[data-visual-listen]').getAttribute('aria-pressed')).toBe('true');
  });
});
