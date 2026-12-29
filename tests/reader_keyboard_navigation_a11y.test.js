import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const PASSAGE = '## Leaves\n\nLeaves collect light. They make food.\n\n## Roots\n\nRoots take in water. They hold the plant in place.\n\n## Stems\n\nStems support the plant.';

let React, createRoot, act, View, pure, phase, contract;
const mounted = [];

beforeAll(() => {
  React = require(resolve('desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client')));
  act = React.act;
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloIcons = new Proxy({}, { get: () => () => null });
  loadAlloModule('text_pipeline_helpers_module.js');
  loadAlloModule('instructional_context_module.js');
  loadAlloModule('pure_helpers_module.js');
  loadAlloModule('phase_n_misc_helpers_module.js');
  contract = window.AlloModules.InstructionalContext;
  pure = window.AlloModules.PureHelpers;
  phase = window.AlloModules.PhaseNHelpers;
});

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem('alloflow_reading_show_changes', 'off');
  delete window.AlloModules.SimplifiedView;
  new Function(readFileSync('view_simplified_module.js', 'utf8'))();
  View = window.AlloModules.SimplifiedView;
});

afterEach(async () => {
  for (const item of mounted.splice(0).reverse()) {
    await act(async () => item.root.unmount());
    item.host.remove();
  }
  vi.restoreAllMocks();
});

async function settle() {
  await act(async () => { for (let i = 0; i < 6; i++) await Promise.resolve(); });
}

async function mountReader(overrides = {}) {
  const noop = () => {};
  const content = {
    id: 'reader-kbd-1',
    type: 'simplified',
    data: PASSAGE,
    instructionalText: { form: 'adapted', role: 'supplemental' },
    config: { language: 'English' },
    sourceFamilyId: 'plants',
    sourceSnapshot: contract.createSourceSnapshot(PASSAGE, { language: 'English' }),
    ...(overrides.generatedContent || {}),
  };
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = createRoot(host);
  mounted.push({ root, host });
  const props = {
    ComplexityGauge: () => null,
    t: (key, fb) => fb || key,
    generatedContent: content,
    history: [content],
    selectedVoice: 'Kore',
    voiceSpeed: 1,
    leveledTextLanguage: 'English',
    readingLearnerKey: 'kbd-learner',
    isTeacherMode: false,
    isZenMode: false,
    interactionMode: 'read',
    textEditorRef: React.createRef(),
    isPlaying: false,
    playingContentId: null,
    stopPlayback: vi.fn(),
    handleSpeak: vi.fn(),
    splitTextToSentences: text => pure.splitTextToSentences(text, {}),
    getSideBySideContent: () => null,
    cursorStyles: {},
    getContentDirection: () => 'ltr',
    isRtlLang: () => false,
    renderFormattedText: text => text,
    formatInteractiveText: (text, cloze) => phase.formatInteractiveText(text, cloze, false, {
      highlightGlossaryTerms: value => value,
      latestGlossary: [],
      MathSymbol: ({ text: value }) => value,
    }),
    SourceReferencesPanel: () => null,
    playbackState: { currentIdx: -1 },
    highlightGlossaryTerms: text => text,
    latestGlossary: [],
    setFocusedParagraphIndex: noop,
    setComplexityLevel: noop,
    setSaveOriginalOnAdjust: noop,
    handleToggleIsEditingLeveledText: noop,
    handleSimplifiedTextChange: noop,
    handleFormatText: noop,
    handleWordClick: noop,
    handleQuickAddGlossary: noop,
    handlePhonicsClick: noop,
    setSelectionMenu: noop,
    setReadingTheme: noop,
    setInteractionMode: noop,
    setIsCompareMode: noop,
    setIsFluencyMode: noop,
    closeDefinition: noop,
    closePhonics: noop,
    closeRevision: noop,
    onReadOriginal: vi.fn(),
    ...overrides,
  };
  await act(async () => { root.render(React.createElement(View, props)); });
  await settle();
  return { host, root };
}

describe('Reader keyboard navigation & Escape focus continuity (Round 6)', () => {
  it('closes [data-section-prompts] on Escape and restores focus to its toggle button', async () => {
    const { host } = await mountReader();
    const inlineToggle = host.querySelector('[data-section-think="0"] [data-section-think-toggle]');
    expect(inlineToggle).toBeTruthy();
    await act(async () => { inlineToggle.focus(); inlineToggle.click(); });
    await settle();
    const promptTextarea = host.querySelector('[data-section-prompts] [data-section-prompt="mainIdea"]');
    expect(promptTextarea).toBeTruthy();
    await act(async () => {
      promptTextarea.focus();
      promptTextarea.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    });
    await settle();
    expect(host.querySelector('[data-section-prompts]')).toBeNull();
    expect(document.activeElement).toBe(host.querySelector('[data-section-think="0"] [data-section-think-toggle]'));

    // Also works for the end-of-passage prompts button.
    const endToggle = host.querySelector('[data-section-prompts-toggle]');
    expect(endToggle).toBeTruthy();
    await act(async () => { endToggle.focus(); endToggle.click(); });
    await settle();
    const endTextarea = host.querySelector('[data-section-prompts] [data-section-prompt="mainIdea"]');
    expect(endTextarea).toBeTruthy();
    await act(async () => {
      endTextarea.focus();
      endTextarea.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    });
    await settle();
    expect(host.querySelector('[data-section-prompts]')).toBeNull();
    expect(document.activeElement).toBe(host.querySelector('[data-section-prompts-toggle]'));
  });

  it('supports ArrowDown/ArrowUp/Home/End across [data-reading-outline] sections and Escape close', async () => {
    const { host } = await mountReader();
    const outlineToggle = host.querySelector('[data-reading-outline-toggle]');
    expect(outlineToggle).toBeTruthy();
    await act(async () => { outlineToggle.focus(); outlineToggle.click(); });
    await settle();
    const sectionBtns = [...host.querySelectorAll('[data-reading-outline] ol button')];
    expect(sectionBtns).toHaveLength(3);
    await act(async () => { sectionBtns[0].focus(); });
    await act(async () => { sectionBtns[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(sectionBtns[1]);
    await act(async () => { sectionBtns[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(sectionBtns[2]);
    await act(async () => { sectionBtns[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(sectionBtns[0]);
    await act(async () => { sectionBtns[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })); });
    await settle();
    expect(host.querySelector('[data-reading-outline]')).toBeNull();
    expect(document.activeElement).toBe(host.querySelector('[data-reading-outline-toggle]'));
  });

  it('supports Arrow/Home/End across [data-reading-version-switch] and [data-reader-mode-buttons]', async () => {
    const { host } = await mountReader();
    const versionBtns = [...host.querySelectorAll('[data-reading-version-switch] button[data-reading-version]:not([disabled])')];
    expect(versionBtns).toHaveLength(3);
    await act(async () => { versionBtns[0].focus(); });
    await act(async () => { versionBtns[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(versionBtns[1]);
    await act(async () => { versionBtns[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(versionBtns[2]);
    await act(async () => { versionBtns[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(versionBtns[0]);

    const modeBtns = [...host.querySelectorAll('[data-reader-mode-buttons] button:not([disabled])')];
    expect(modeBtns.length).toBeGreaterThanOrEqual(4);
    await act(async () => { modeBtns[0].focus(); });
    await act(async () => { modeBtns[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(modeBtns[1]);
    await act(async () => { modeBtns[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(modeBtns[0]);
    await act(async () => { modeBtns[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(modeBtns[modeBtns.length - 1]);
  });

  it('closes [data-compare-options] on Escape and returns focus to [data-compare-options-toggle]', async () => {
    const { host } = await mountReader({ isCompareMode: true });
    const toggle = host.querySelector('[data-compare-options-toggle]');
    expect(toggle).toBeTruthy();
    await act(async () => { toggle.focus(); toggle.click(); });
    await settle();
    const scrollBox = host.querySelector('[data-compare-options] [data-compare-scroll-together]');
    expect(scrollBox).toBeTruthy();
    await act(async () => {
      scrollBox.focus();
      scrollBox.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    });
    await settle();
    expect(host.querySelector('[data-compare-options]').hidden).toBe(true);
    expect(document.activeElement).toBe(host.querySelector('[data-compare-options-toggle]'));
  });
});
