// Regression coverage for the Adapted Text & Immersive Reader clarity redesign:
// 1. Synced global Reading Settings (font, size, theme, Bionic Reading, syllables) into Immersive Reader
// 2. Immersive Reader 3-group toolbar + contextual Sentence stepper bar + shared Reading Settings opener
// 3. Single Exit full-page button on Adapted Text (no duplicate host floating button)
// 4. Unified Audio Read-Along (student recording enabled on single passage, playbackOnly on Both)
// 5. Flattened Teacher setup (<details data-teacher-reading-review open> by default)
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import vm from 'node:vm';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
let React, createRoot, act, axe, SimplifiedView, ImmersiveToolbar, ImmersiveWord, root, host, pure, phase, api;

beforeAll(() => {
  React = require(resolve('desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client')));
  axe = require(resolve('desktop/web-app/node_modules/axe-core'));
  act = React.act;
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloIcons = new Proxy({}, { get: () => () => null });
  window.AlloLanguageContext = React.createContext({ t: k => k });
  loadAlloModule('ui_font_library_module.js');
  loadAlloModule('immersive_reader_module.js');
  loadAlloModule('instructional_context_module.js');
  loadAlloModule('pure_helpers_module.js');
  loadAlloModule('phase_n_misc_helpers_module.js');
  loadAlloModule('view_simplified_module.js');
  pure = window.AlloModules.PureHelpers;
  phase = window.AlloModules.PhaseNHelpers;
  api = window.AlloModules.InstructionalContext;
  SimplifiedView = window.AlloModules.SimplifiedView;
  ImmersiveToolbar = window.AlloModules.ImmersiveToolbar;
  ImmersiveWord = window.AlloModules.ImmersiveWord;
}, 30000);

beforeEach(() => {
  try { localStorage.clear(); } catch (_) {}
  delete window.__alloReadingSettings;
});

afterEach(() => {
  if (root) { act(() => root.unmount()); root = null; }
  if (host) { host.remove(); host = null; }
  delete window.__alloReadingSettings;
  try { window.__alloSetSyllables?.(false); } catch (_) {}
});

function mountView(extra = {}) {
  const text = 'Photosynthesis helps plants make energy.';
  const snapshot = api.createSourceSnapshot(text, { language: 'English', sourceArtifactId: 'src', selection: 'input' });
  const original = api.createSupportedReading(snapshot, { id: 'orig' });
  const adapted = {
    id: 'adapted',
    type: 'simplified',
    data: text,
    sourceSnapshot: snapshot,
    instructionalText: { role: 'supplemental', form: 'adapted' },
    config: { language: 'English', grade: '5' },
    immersiveData: text.split(/\s+/).map((w, i) => ({ id: i, text: w, pos: i === 0 ? 'noun' : 'none', syllables: i === 0 ? ['Pho', 'to', 'syn', 'the', 'sis'] : [w] })),
    immersiveSource: text,
  };
  const props = {
    ComplexityGauge: () => null,
    t: k => k,
    generatedContent: adapted,
    leveledTextLanguage: 'English',
    isTeacherMode: false,
    isZenMode: false,
    interactionMode: 'read',
    history: [original, adapted],
    textEditorRef: React.createRef(),
    splitTextToSentences: s => pure.splitTextToSentences(s, {}),
    getSideBySideContent: () => null,
    handleSpeak: vi.fn(),
    cursorStyles: {},
    getContentDirection: () => 'ltr',
    isRtlLang: () => false,
    renderFormattedText: x => x,
    formatInteractiveText: (x, c) => phase.formatInteractiveText(x, c, false, { highlightGlossaryTerms: y => y, latestGlossary: [], MathSymbol: () => null }),
    SourceReferencesPanel: () => null,
    playbackState: { currentIdx: -1 },
    highlightGlossaryTerms: y => y,
    latestGlossary: [],
    setFocusedParagraphIndex: vi.fn(),
    onReadOriginal: () => {},
    onOpenReadingArtifact: () => {},
    onFocusViewChange: vi.fn(),
    setIsCompareMode: vi.fn(),
    setInteractionMode: vi.fn(),
    setReadingTheme: vi.fn(),
    setIsImmersiveReaderActive: vi.fn(),
    setImmersiveSettings: vi.fn(),
    handleToggleIsTeacherToolbarExpanded: vi.fn(),
    ImmersiveToolbar,
    ImmersiveWord,
    FocusReaderOverlay: () => null,
    PerspectiveCrawlOverlay: () => null,
    KaraokeReaderOverlay: () => null,
    ErrorBoundary: ({ children }) => children,
    immersiveSettings: { textSize: 18, bgColor: '#fdfbf7', fontColor: '#1e293b', wideText: false, showSyllables: false },
    lineHeight: 1.6,
    letterSpacing: 0,
    ...extra,
  };
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => root.render(React.createElement(SimplifiedView, props)));
  return props;
}

describe('Adapted Text & Immersive Reader clarity redesign', () => {
  it('syncs global Reading Settings (theme, size, font, Bionic Reading, syllables) live into Immersive Reader', () => {
    const listeners = new Set();
    let state = {
      fontId: 'lexend',
      fontFamily: "'Lexend', sans-serif",
      baseFontSize: 26,
      lineHeight: 1.9,
      letterSpacing: 0.04,
      readingTheme: 'dark',
      bionic: true,
      colorOverlay: 'none',
      readingRuler: false,
      rulerLines: 3,
      readingThemes: ['default', 'warm', 'sepia', 'dark', 'highContrast', 'blue', 'green', 'rose', 'dyslexia', 'dim'],
      fonts: [{ id: 'lexend', label: 'Lexend' }],
    };
    window.__alloReadingSettings = {
      get: () => state,
      set: (patch) => { state = { ...state, ...patch }; listeners.forEach(fn => fn(state)); },
      subscribe: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    };

    mountView({ isImmersiveReaderActive: true });

    const dialog = host.querySelector('[role="dialog"][data-immersive-reader="true"]');
    expect(dialog).not.toBeNull();
    expect(dialog.getAttribute('data-allow-reading-ruler')).toBe('true');
    expect(dialog.getAttribute('data-immersive-theme-tone')).toBe('dark');
    expect(dialog.style.backgroundColor).toBe('rgb(26, 26, 46)');

    const passageInner = host.querySelector('[data-immersive-passage]').firstElementChild;
    expect(passageInner.style.fontSize).toBe('26px');
    expect(passageInner.style.fontFamily).toContain('Lexend');
    expect(passageInner.style.lineHeight).toBe('1.9');
    expect(host.querySelectorAll('[data-allo-bionic-word="1"]').length).toBeGreaterThan(0);

    // Live update from shared Reading Settings propagates immediately without reopening
    act(() => {
      window.__alloReadingSettings.set({ readingTheme: 'sepia', baseFontSize: 32, bionic: false });
    });
    expect(dialog.getAttribute('data-immersive-theme-tone')).toBe('light');
    expect(dialog.style.backgroundColor).toBe('rgb(243, 234, 219)');
    expect(passageInner.style.fontSize).toBe('32px');
    expect(host.querySelectorAll('[data-allo-bionic-word="1"]').length).toBe(0);

    // Clicking Aa Reading settings in ImmersiveToolbar opens the shared global dialog
    const rsBtn = host.querySelector('[data-immersive-reading-settings]');
    expect(rsBtn.getAttribute('aria-haspopup')).toBe('dialog');
    act(() => rsBtn.click());
    expect(document.querySelector('[data-allo-reading-settings="true"]')).not.toBeNull();
  });

  it('organizes ImmersiveToolbar into 3 menus with contextual Sentence stepper bar and Escape focus return', () => {
    const onToggleChunk = vi.fn();
    const onToggleKaraoke = vi.fn();
    const onToggleFocus = vi.fn();
    const onToggleCrawl = vi.fn();
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    act(() => root.render(React.createElement(ImmersiveToolbar, {
      settings: { textSize: 20, bgColor: '#ffffff', fontColor: '#1e293b', wideText: false, showSyllables: false },
      setSettings: vi.fn(),
      onClose: vi.fn(),
      isChunkReaderActive: true,
      onToggleChunkReader: onToggleChunk,
      chunkReaderIdx: 0,
      setChunkReaderIdx: vi.fn(),
      chunkReaderAutoPlay: false,
      setChunkReaderAutoPlay: vi.fn(),
      chunkReaderSpeed: 3000,
      setChunkReaderSpeed: vi.fn(),
      totalSentences: 4,
      chunkReaderReadAlong: false,
      onToggleChunkReaderReadAlong: vi.fn(),
      chunkReaderMood: 'highlight',
      setChunkReaderMood: vi.fn(),
      onToggleKaraokeOverlay: onToggleKaraoke,
      onToggleFocusReader: onToggleFocus,
      onToggleCrawlReader: onToggleCrawl,
      interactionMode: 'read',
      setInteractionMode: vi.fn(),
    })));

    // Only one h2 heading, zero raw color inputs
    expect(host.querySelectorAll('h2')).toHaveLength(1);
    expect(host.querySelectorAll('input[type="color"]')).toHaveLength(0);

    // Contextual Sentence stepper bar shows Sync audio & Reveal style
    const stepperBar = host.querySelector('[data-immersive-stepper-bar]');
    expect(stepperBar).not.toBeNull();
    expect(stepperBar.textContent).toContain('Sync audio');
    expect(stepperBar.textContent).toContain('Reveal style');

    // Reading mode menu opens, shows all 5 modes, and Escape closes & restores focus
    const modeBtn = host.querySelector('[data-immersive-menu="mode"]');
    const modePanel = host.querySelector('#immersive-reading-mode-panel');
    expect(modePanel.hidden).toBe(true);
    act(() => modeBtn.click());
    expect(modePanel.hidden).toBe(false);
    expect(modePanel.textContent).toContain('Full page');
    expect(modePanel.textContent).toContain('Sentence stepper');
    expect(modePanel.textContent).toContain('Audio Read-Along');
    expect(modePanel.textContent).toContain('Word Pacer');
    expect(modePanel.textContent).toContain('Teleprompter');

    const pacerOption = modePanel.querySelector('[data-help-key="immersive_focus_mode"]');
    act(() => pacerOption.focus());
    act(() => pacerOption.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })));
    expect(modePanel.hidden).toBe(true);
    expect(document.activeElement).toBe(modeBtn);
  });

  it('suppresses the duplicate host floating Exit full-page button on Adapted Text', () => {
    const anti = readFileSync('AlloFlowANTI.txt', 'utf8');
    expect(anti).toMatch(/\{isZenMode && (?:!walkthroughActive && )?activeView !== 'simplified' && \(/);
  });

  it('defaults Review & adjust text open inside Teacher tools to reduce click depth', () => {
    mountView({ isTeacherMode: true, isTeacherToolbarExpanded: true });
    const details = host.querySelector('details[data-teacher-reading-review]');
    expect(details).not.toBeNull();
    expect(details.open).toBe(true);
  });

  it('adapts ImmersiveToolbar to dark and high-contrast themes with zero axe violations', async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);

    for (const [readingTheme, bgColor, fontColor, expectedTone] of [
      ['dark', '#1a1a2e', '#e2e8f0', 'dark'],
      ['highContrast', '#000000', '#ffff00', 'high-contrast'],
    ]) {
      await act(async () => {
        root.render(React.createElement(ImmersiveToolbar, {
          settings: { textSize: 20, bgColor, fontColor, wideText: false, showSyllables: false },
          setSettings: vi.fn(),
          readingTheme,
          onClose: vi.fn(),
          onToggleChunkReader: vi.fn(),
          onToggleKaraokeOverlay: vi.fn(),
          onToggleFocusReader: vi.fn(),
          onToggleCrawlReader: vi.fn(),
          interactionMode: 'define',
          setInteractionMode: vi.fn(),
        }));
      });
      const bar = host.querySelector('[data-immersive-toolbar]');
      expect(bar.getAttribute('data-toolbar-theme')).toBe(expectedTone);
      expect(bar.className).not.toContain('bg-white');

      // Open Word & grammar and Reading settings fallback panels and verify axe passes
      await act(async () => { bar.querySelector('[data-immersive-menu="aids"]').click(); });
      const resAids = await axe.run(host, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });
      expect(resAids.violations).toEqual([]);

      await act(async () => { bar.querySelector('[data-immersive-reading-settings]').click(); });
      const resAppearance = await axe.run(host, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });
      expect(resAppearance.violations).toEqual([]);
    }
  });

  it('shows a clickable active tap-mode pill when Word & grammar is closed and active-aids badge on Aa Reading settings', () => {
    const setInteractionMode = vi.fn();
    window.__alloReadingSettings = {
      get: () => ({ bionic: true, readingRuler: true, colorOverlay: 'yellow', readingTheme: 'default', baseFontSize: 18 }),
      subscribe: () => () => {},
    };
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    act(() => root.render(React.createElement(ImmersiveToolbar, {
      settings: { textSize: 20, bgColor: '#ffffff', fontColor: '#1e293b', wideText: false, showSyllables: false },
      setSettings: vi.fn(),
      onClose: vi.fn(),
      interactionMode: 'phonics',
      setInteractionMode,
    })));

    // Tap-mode pill is visible while Word & grammar is closed and resets to Listen on click
    const pill = host.querySelector('[data-immersive-active-tap-pill="phonics"]');
    expect(pill).not.toBeNull();
    expect(pill.textContent).toContain('Word sounds');
    act(() => pill.click());
    expect(setInteractionMode).toHaveBeenCalledWith('read');

    // Opening Word & grammar hides the pill so it doesn't duplicate the active chip inside the panel
    act(() => host.querySelector('[data-immersive-menu="aids"]').click());
    expect(host.querySelector('[data-immersive-active-tap-pill]')).toBeNull();

    // Aa Reading settings displays the active global aids count badge and tooltip
    const rsBtn = host.querySelector('[data-immersive-reading-settings]');
    expect(rsBtn.getAttribute('data-reading-settings-active-count')).toBe('3');
    expect(rsBtn.textContent).toContain('3');
    expect(rsBtn.getAttribute('title')).toContain('Bionic Reading');
    expect(rsBtn.getAttribute('title')).toMatch(/Reading ruler/i);
    expect(rsBtn.getAttribute('title')).toMatch(/Color overlay/i);

    // All 3 top-level menus carry data-help-key attributes for Help Mode
    expect(host.querySelector('[data-immersive-menu="mode"]').getAttribute('data-help-key')).toBe('immersive_reading_mode');
    expect(host.querySelector('[data-immersive-menu="aids"]').getAttribute('data-help-key')).toBe('immersive_word_grammar');
    expect(rsBtn.getAttribute('data-help-key')).toBe('immersive_reading_settings');
  });

  it('keeps Help Mode strings, Adapted Text buttons, and output bar sidebar toggle synced with clarified terminology', () => {
    const help = vm.runInNewContext('(' + readFileSync('help_strings.js', 'utf8') + ')');
    expect(help).toBeTruthy();

    for (const key of [
      'tool_phonics_mode',
      'simplified_paragraph_spotlight',
      'simplified_full_page',
      'immersive_reading_mode',
      'immersive_word_grammar',
      'immersive_reading_settings',
      'simplified_read_along',
      'immersive_focus_mode',
      'immersive_karaoke_overlay',
      'immersive_chunk_reader',
      'immersive_perspective_crawl',
    ]) {
      expect(typeof help[key], `missing help_strings key ${key}`).toBe('string');
      expect(help[key]).not.toMatch(/Focus Mode|Focus Reader|Chunk Read|Record my reading/i);
    }

    // Adapted Text uses short Listen label and Help Mode keys for Full-page & Paragraph spotlight
    mountView({ setIsLineFocusMode: vi.fn(), isLineFocusMode: false });
    expect(host.querySelector('[data-reader-listen]').textContent).toContain('Listen');
    expect(host.querySelector('[data-reader-listen]').textContent).not.toContain('Listen from the beginning');
    expect(host.querySelector('[data-reader-focus-view]').getAttribute('data-help-key')).toBe('simplified_full_page');
    expect(host.querySelector('[data-reader-paragraph-spotlight]').getAttribute('data-help-key')).toBe('simplified_paragraph_spotlight');

    // Output bar clarifies Hide sidebar / Show sidebar and omits redundant sidebar toggle for students on Adapted Text
    const anti = readFileSync('AlloFlowANTI.txt', 'utf8');
    expect(anti).toMatch(/\{!isZenMode && (?:!\(isTeacherMode && lessonMapMode\) && )?\(isTeacherMode \|\| activeView !== 'simplified' \|\| isFullscreen\) && \(/);
    const uiStrings = JSON.parse(readFileSync('ui_strings.js', 'utf8'));
    expect(uiStrings.common.maximize_view).toBe('Hide sidebar');
    expect(uiStrings.common.restore_view).toBe('Show sidebar');
  });

  it('themes and organizes the shared Reading settings dialog for dark and high-contrast modes with zero axe violations', async () => {
    const listeners = new Set();
    let state = {
      fontId: 'default',
      baseFontSize: 18,
      lineHeight: 1.6,
      letterSpacing: 0,
      readingTheme: 'dark',
      bionic: false,
      colorOverlay: 'none',
      readingRuler: false,
      rulerLines: 3,
      readingThemes: ['default', 'warm', 'dark', 'highContrast'],
      fonts: [{ id: 'default', label: 'Default' }],
    };
    window.__alloReadingSettings = {
      get: () => ({ ...state }),
      set: (patch) => { state = { ...state, ...patch }; listeners.forEach(fn => fn({ ...state })); },
      subscribe: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    };
    const opener = document.createElement('button');
    document.body.appendChild(opener);
    const handle = window.AlloModules.UIFontLibrary.openReadingSettings({ opener });
    const panel = handle.element;
    try {
      expect(panel.getAttribute('data-rs-theme')).toBe('dark');
      expect(panel.querySelector('[data-rs-section="text"]').textContent).toBe('Text & spacing');
      expect(panel.querySelector('[data-rs-section="colors"]').textContent).toBe('Colors & theme');
      expect(panel.querySelector('[data-rs-section="aids"]').textContent).toBe('Reading aids');
      expect(panel.textContent).toContain('Applies across Adapted Text and Immersive Reader.');

      // Switching to highContrast updates the panel theme live
      window.__alloReadingSettings.set({ readingTheme: 'highContrast' });
      expect(panel.getAttribute('data-rs-theme')).toBe('high-contrast');

      const res = await axe.run(panel, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });
      expect(res.violations).toEqual([]);
    } finally {
      handle.close(false);
      opener.remove();
    }
  });

  it('supports High-Contrast theme, live theme sync, and plain-language copy across Word Pacer, Audio Read-Along, and Listening Place', () => {
    const { FocusReaderOverlay, KaraokeReaderOverlay } = window.AlloModules;
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);

    // Word Pacer starts in highContrast and uses plain-language pace copy (not RSVP jargon)
    act(() => root.render(React.createElement(FocusReaderOverlay, {
      text: 'Sunlight helps green plants grow strong.',
      readingTheme: 'highContrast',
      isOpen: true,
      onClose: vi.fn(),
    })));
    const pacerDialog = host.querySelector('[role="dialog"]');
    expect(pacerDialog.getAttribute('data-immersive-theme-tone')).toBe('high-contrast');
    expect(pacerDialog.textContent).toContain('1 word at a time');
    expect(pacerDialog.querySelector('select[aria-label="Theme"] option[value="highContrast"]')).not.toBeNull();

    // Changing global readingTheme syncs live when user has not saved a local override
    act(() => root.render(React.createElement(FocusReaderOverlay, {
      text: 'Sunlight helps green plants grow strong.',
      readingTheme: 'dark',
      isOpen: true,
      onClose: vi.fn(),
    })));
    expect(host.querySelector('[role="dialog"]').getAttribute('data-immersive-theme-tone')).toBe('dark');

    // Audio Read-Along resume modal ("Your listening place") respects highContrast theme
    act(() => root.render(React.createElement(KaraokeReaderOverlay, {
      sentenceList: ['First sentence.', 'Second sentence.', 'Third sentence.'],
      readingTheme: 'highContrast',
      listeningPlace: { key: 'lp-1', read: () => 1, write: vi.fn() },
      isOpen: true,
      onClose: vi.fn(),
    })));
    expect(host.querySelector('[data-listening-place-theme="high-contrast"]')).not.toBeNull();
  });

  it('shows active cues on Practice & Display and a 1-click Paragraph spotlight exit pill on Adapted Text', () => {
    const setIsLineFocusMode = vi.fn();
    const setFocusedParagraphIndex = vi.fn();
    mountView({
      isLineFocusMode: true,
      setIsLineFocusMode,
      setFocusedParagraphIndex,
      isFluencyMode: true,
    });

    const displayBtn = host.querySelector('[data-reader-display]');
    expect(displayBtn.getAttribute('data-display-spotlight-active')).toBe('true');
    expect(displayBtn.querySelector('[data-display-spotlight-dot]')).not.toBeNull();
    expect(displayBtn.querySelector('[data-reader-tool-label]').textContent).toBe('Display');

    const practiceBtn = host.querySelector('[data-reader-practice]');
    expect(practiceBtn.getAttribute('data-practice-active')).toBe('true');
    expect(practiceBtn.querySelector('[data-practice-active-dot]')).not.toBeNull();

    const pill = host.querySelector('[data-paragraph-spotlight-pill]');
    expect(pill).not.toBeNull();
    expect(pill.textContent).toContain('Paragraph spotlight');
    act(() => pill.click());
    expect(setIsLineFocusMode).toHaveBeenCalledWith(false);
    expect(setFocusedParagraphIndex).toHaveBeenCalledWith(null);
  });

  it('shows a Grammar color key when POS highlights are active, a Sentence stepper shortcut hint, a live Display settings summary, and Mic check in FluencyModePanel', async () => {
    // 1. ImmersiveToolbar: Grammar color key + Sentence stepper keyboard hint (with 0 axe violations on dark theme)
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    await act(async () => {
      root.render(React.createElement(ImmersiveToolbar, {
        settings: { textSize: 20, bgColor: '#1a1a2e', fontColor: '#e2e8f0', showNouns: true, showVerbs: true, showAdjectives: false, showAdverbs: true },
        setSettings: vi.fn(),
        readingTheme: 'dark',
        onClose: vi.fn(),
        isChunkReaderActive: true,
        onToggleChunkReader: vi.fn(),
        chunkReaderIdx: 0,
        setChunkReaderIdx: vi.fn(),
        chunkReaderAutoPlay: false,
        setChunkReaderAutoPlay: vi.fn(),
        chunkReaderSpeed: 3000,
        setChunkReaderSpeed: vi.fn(),
        totalSentences: 3,
      }));
    });
    const legend = host.querySelector('[data-immersive-grammar-legend]');
    expect(legend).not.toBeNull();
    expect(legend.querySelector('[data-grammar-legend-item="noun"]')).not.toBeNull();
    expect(legend.querySelector('[data-grammar-legend-item="verb"]')).not.toBeNull();
    expect(legend.querySelector('[data-grammar-legend-item="adj"]')).toBeNull();
    expect(legend.querySelector('[data-grammar-legend-item="adv"]')).not.toBeNull();
    expect(host.querySelector('[data-immersive-stepper-hint]').textContent).toContain('Esc exits');
    const axeRes = await axe.run(host, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });
    expect(axeRes.violations).toEqual([]);

    // Opening Word & grammar hides the duplicate legend strip
    await act(async () => { host.querySelector('[data-immersive-menu="aids"]').click(); });
    expect(host.querySelector('[data-immersive-grammar-legend]')).toBeNull();
    act(() => root.unmount());
    root = null;
    host.remove();
    host = null;

    // 2. Adapted Text Aa Display panel shows live Reading Settings summary underneath button
    window.__alloReadingSettings = {
      get: () => ({ readingTheme: 'dark', baseFontSize: 22, bionic: true, readingRuler: true, colorOverlay: 'none' }),
      set: vi.fn(),
      subscribe: () => () => {},
    };
    mountView();
    const settingsBtn = host.querySelector('[data-reader-settings-button]');
    expect(settingsBtn.textContent).toBe('AaReading settings');
    const summary = host.querySelector('[data-reader-settings-summary]');
    expect(summary).not.toBeNull();
    expect(summary.textContent).toContain('Dark');
    expect(summary.textContent).toContain('22px');
    expect(summary.textContent).toContain('Bionic Reading');
    expect(summary.textContent).toContain('Reading ruler');

    // 3. FluencyModePanel separates Mic check vs Partner check cleanly (no duplicate "Fluency check" tab)
    const miscSrc = readFileSync('view_misc_panels_source.jsx', 'utf8');
    expect(miscSrc).toContain("flText('mic_check', 'Mic check')");
    expect(miscSrc).not.toContain("t('simplified.record_my_reading') || 'Record my reading'");
    const uiStrings = JSON.parse(readFileSync('ui_strings.js', 'utf8'));
    expect(uiStrings.fluency.mic_check).toBe('Mic check');
  });
});
