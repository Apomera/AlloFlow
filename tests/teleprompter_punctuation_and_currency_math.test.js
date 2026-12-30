import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
let React, createRoot, renderToStaticMarkup, act;
let View, phaseK, phaseN, pure, textPipeline;
let host, root;

beforeAll(() => {
  React = require(resolve('desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client')));
  ({ renderToStaticMarkup } = require(resolve('desktop/web-app/node_modules/react-dom/server')));
  act = React.act;
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloIcons = new Proxy({}, { get: () => () => null });

  loadAlloModule('instructional_context_module.js');
  loadAlloModule('text_pipeline_helpers_module.js');
  loadAlloModule('pure_helpers_module.js');
  loadAlloModule('phase_k_helpers_module.js');
  loadAlloModule('phase_n_misc_helpers_module.js');
  loadAlloModule('view_simplified_module.js');

  textPipeline = window.AlloModules.TextPipelineHelpers;
  pure = window.AlloModules.PureHelpers;
  phaseK = window.AlloModules.PhaseKHelpers;
  phaseN = window.AlloModules.PhaseNHelpers;
  View = window.AlloModules.SimplifiedView;
});

afterEach(() => {
  if (root) act(() => root.unmount());
  host?.remove();
  root = null;
});

describe('Teleprompter & Karaoke overlay punctuation spacing', () => {
  function mountOverlays(passage) {
    const seen = {};
    const Crawl = (props) => { seen.crawl = props.text; return null; };
    const Karaoke = (props) => { seen.karaoke = props.text; return null; };
    const noop = () => {};
    const tagged = textPipeline.parseTaggedContent(passage);
    const content = {
      id: 'r-punct',
      type: 'simplified',
      data: passage,
      immersiveData: tagged,
      immersiveSource: passage,
      posEnriched: true,
    };
    const props = {
      ComplexityGauge: () => null,
      setComplexityLevel: vi.fn(),
      setSaveOriginalOnAdjust: vi.fn(),
      setReadingTheme: vi.fn(),
      setSelectionMenu: vi.fn(),
      setIsCustomReviseOpen: vi.fn(),
      setInteractionMode: vi.fn(),
      setIsCompareMode: vi.fn(),
      setIsFluencyMode: vi.fn(),
      stopPlayback: vi.fn(),
      closeDefinition: vi.fn(),
      closePhonics: vi.fn(),
      closeRevision: vi.fn(),
      handleToggleIsEditingLeveledText: vi.fn(),
      t: (k) => k,
      generatedContent: content,
      inputText: '',
      gradeLevel: '5',
      leveledTextLanguage: 'English',
      studentInterests: [],
      selectedVoice: 'Kore',
      voiceSpeed: 1,
      isTeacherMode: false,
      isEditingLeveledText: false,
      isImmersiveReaderActive: true,
      isCompareMode: false,
      isSideBySide: false,
      isZenMode: true,
      isProcessing: false,
      isPlaying: false,
      interactionMode: 'read',
      history: [],
      textEditorRef: React.createRef(),
      splitTextToSentences: (s) => pure.splitTextToSentences(s, {}),
      getSideBySideContent: () => null,
      handleFormatText: noop,
      handleSimplifiedTextChange: noop,
      callTTS: noop,
      handleSpeak: vi.fn(),
      handleWordClick: vi.fn(),
      handleQuickAddGlossary: vi.fn(),
      handlePhonicsClick: vi.fn(),
      isLineFocusMode: false,
      focusedParagraphIndex: null,
      setFocusedParagraphIndex: noop,
      cursorStyles: { read: '', define: '', 'add-glossary': '', revise: '' },
      getContentDirection: () => 'ltr',
      isRtlLang: () => false,
      renderFormattedText: (text) => text,
      formatInteractiveText: (text, cloze) => phaseN.formatInteractiveText(text, cloze, false, {
        highlightGlossaryTerms: (x) => x,
        latestGlossary: [],
        MathSymbol: ({ text }) => text,
      }),
      SourceReferencesPanel: () => null,
      playbackState: { currentIdx: -1 },
      handleTextMouseUp: noop,
      highlightGlossaryTerms: (x) => x,
      latestGlossary: [],
      PerspectiveCrawlOverlay: Crawl,
      KaraokeReaderOverlay: Karaoke,
      isCrawlReaderActive: true,
      ErrorBoundary: ({ children }) => children,
      FocusReaderOverlay: () => null,
      ImmersiveToolbar: () => null,
      ImmersiveWord: () => null,
      ConfettiExplosion: () => null,
      immersiveSettings: {},
    };
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
    act(() => root.render(React.createElement(View, props)));
    return seen;
  }

  it('does not insert stray spaces before commas/periods or around apostrophes', () => {
    const passage = "Companies might reuse representations that other models have already learned, maybe a little bit like distilling. It's probably why we're getting smaller models.\n\nSecond paragraph, too.";
    const seen = mountOverlays(passage);
    expect(seen.crawl).toBe(passage);
    expect(seen.crawl).not.toContain(' ,');
    expect(seen.crawl).not.toContain(' .');
    expect(seen.crawl).not.toContain(" ' ");
    expect(seen.karaoke).toBe("Companies might reuse representations that other models have already learned, maybe a little bit like distilling. It's probably why we're getting smaller models. Second paragraph, too.");
  });
});

describe('Inline math vs currency guards in formatInlineText and formatInteractiveText', () => {
  function renderPhaseK(text) {
    const mathCalls = [];
    const html = renderToStaticMarkup(React.createElement('div', null, phaseK.formatInlineText(text, false, false, {
      history: [],
      latestGlossary: [],
      highlightGlossaryTerms: (v) => v,
      toFocusText: (v) => v,
      t: (k) => k,
      warnLog: () => {},
      MathSymbol: ({ text: m }) => {
        mathCalls.push(m);
        return React.createElement('span', { 'data-math': 'true' }, m);
      },
    })));
    const div = document.createElement('div');
    div.innerHTML = html;
    return { text: div.textContent, mathCalls };
  }

  function renderPhaseN(text) {
    const mathCalls = [];
    const html = renderToStaticMarkup(React.createElement('div', null, phaseN.formatInteractiveText(text, false, false, {
      latestGlossary: [],
      highlightGlossaryTerms: (v) => v,
      toFocusText: (v) => v,
      MathSymbol: ({ text: m }) => {
        mathCalls.push(m);
        return React.createElement('span', { 'data-math': 'true' }, m);
      },
    })));
    const div = document.createElement('div');
    div.innerHTML = html;
    return { text: div.textContent, mathCalls };
  }

  it.each([
    ['formatInlineText', renderPhaseK],
    ['formatInteractiveText', renderPhaseN],
  ])('%s keeps currency amounts out of MathSymbol', (_name, renderFn) => {
    const cases = [
      'It costs $15 per million tokens and $20 for the larger model.',
      'Line one costs $15.\nLine two costs $20 in USD$.',
      'Pricing is $15 ($USD) or $15/$hr depending on tier.',
      'Training dropped from $100 million to $15 million, which is huge ($B market).',
    ];
    for (const sample of cases) {
      const res = renderFn(sample);
      expect(res.mathCalls).toEqual([]);
      expect(res.text).toBe(sample);
    }
  });

  it.each([
    ['formatInlineText', renderPhaseK],
    ['formatInteractiveText', renderPhaseN],
  ])('%s preserves real math even alongside currency', (_name, renderFn) => {
    const mixed = renderFn('It costs $15 ($x + 1$) to run $a+b$ and $$E=mc^2$$.');
    expect(mixed.mathCalls).toEqual(['$x + 1$', '$a+b$', '$$E=mc^2$$']);
    expect(mixed.text).toBe('It costs $15 ($x + 1$) to run $a+b$ and $$E=mc^2$$.');

    const latex = renderFn('Compute $\\frac{1}{2}$ and $5 + 3 = 8$ for $x$.');
    expect(latex.mathCalls).toEqual(['$\\frac{1}{2}$', '$5 + 3 = 8$', '$x$']);
  });

  it('splitTextToSentences does not swallow periods between currency amounts', () => {
    const sentences = pure.splitTextToSentences('OpenAI charges $15 per million tokens. Anthropic charges $20 per million tokens.', {});
    expect(sentences).toEqual([
      'OpenAI charges $15 per million tokens.',
      'Anthropic charges $20 per million tokens.',
    ]);
  });
});
