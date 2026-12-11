import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';
const require = createRequire(import.meta.url);
let React, createRoot, act, View, root, host, pure, phase;
beforeAll(() => {
  React = require(resolve('desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client')));
  act = React.act;
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloIcons = new Proxy({}, { get: () => () => null });
  loadAlloModule('instructional_context_module.js'); loadAlloModule('pure_helpers_module.js'); loadAlloModule('phase_n_misc_helpers_module.js'); loadAlloModule('view_simplified_module.js');
  pure = window.AlloModules.PureHelpers; phase = window.AlloModules.PhaseNHelpers; View = window.AlloModules.SimplifiedView;
});
const setWidth = (slider, value) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(slider, value); slider.dispatchEvent(new Event('input', { bubbles: true })); };
afterEach(() => { localStorage.removeItem('alloflow_reading_width'); localStorage.removeItem('alloflow_reading_show_changes'); if (root) act(() => root.unmount()); host?.remove(); root = null; });
const splitParts = text => {
  const parts = String(text).split('--- ENGLISH TRANSLATION ---');
  return parts.length < 2 ? null : { source: parts[0].trim().split(/\n{2,}/), target: parts[1].trim().split(/\n{2,}/), sourceFull: parts[0].trim(), targetFull: parts[1].trim() };
};
function mount(extra = {}) {
  const noop = () => {}, handleSpeak = vi.fn(), handleWordClick = vi.fn(), handleQuickAddGlossary = vi.fn();
  const props = { ComplexityGauge: () => null, setComplexityLevel: vi.fn(), setSaveOriginalOnAdjust: vi.fn(), setReadingTheme: vi.fn(), setSelectionMenu: vi.fn(), setIsCustomReviseOpen: vi.fn(), setInteractionMode: vi.fn(), setIsCompareMode: vi.fn(), setIsFluencyMode: vi.fn(), stopPlayback: vi.fn(), closeDefinition: vi.fn(), closePhonics: vi.fn(), closeRevision: vi.fn(), handleToggleIsEditingLeveledText: vi.fn(), t: k => k, generatedContent: { id: 'reading', type: 'simplified', data: '## Water\n\nWater is **important**.\n\n1. Watch.\n2. Explain.' }, inputText: '', gradeLevel: '5', leveledTextLanguage: 'English', studentInterests: [], selectedVoice: 'Kore', voiceSpeed: 1, isTeacherMode: false, isEditingLeveledText: false, isImmersiveReaderActive: false, isCompareMode: false, isSideBySide: false, isZenMode: true, isProcessing: false, isPlaying: false, interactionMode: 'read', history: [], textEditorRef: React.createRef(), splitTextToSentences: s => pure.splitTextToSentences(s, {}), getSideBySideContent: splitParts, handleFormatText: noop, handleSimplifiedTextChange: noop, callTTS: noop, handleSpeak, handleWordClick, handleQuickAddGlossary, handlePhonicsClick: vi.fn(), isLineFocusMode: false, focusedParagraphIndex: null, setFocusedParagraphIndex: noop, cursorStyles: { read: '', define: '', 'add-glossary': '', revise: '' }, getContentDirection: lang => lang === 'Arabic' ? 'rtl' : 'ltr', isRtlLang: lang => lang === 'Arabic', renderFormattedText: text => React.createElement('div', { 'data-table-fixture': true }, text), formatInteractiveText: (text, cloze) => phase.formatInteractiveText(text, cloze, false, { highlightGlossaryTerms: x => x, latestGlossary: [], MathSymbol: ({ text }) => text }), SourceReferencesPanel: () => null, playbackState: { currentIdx: -1 }, handleTextMouseUp: noop, highlightGlossaryTerms: x => x, latestGlossary: [], ...extra };
  host = document.createElement('div'); document.body.append(host); root = createRoot(host);
  act(() => root.render(React.createElement(View, props)));
  return { props, handleSpeak, handleWordClick, handleQuickAddGlossary, body: host.querySelector('[data-simplified-reading-body]') };
}
const key = (element, value) => act(() => element.dispatchEvent(new KeyboardEvent('keydown', { key: value, bubbles: true })));
const content = data => ({ id: 'reading', type: 'simplified', data });
describe('Adapted reading structure and content retention', () => {
  it('renders semantic headings, ordered lists and inline emphasis', () => {
    const { body } = mount();
    expect(body.querySelector('h2').textContent.trim()).toBe('Water');
    expect(body.querySelector('strong').textContent).toBe('important');
    expect([...body.querySelectorAll('ol > li')].map(x => x.textContent.trim())).toEqual(['Watch.', 'Explain.']);
    expect(body.textContent).not.toContain('**');
  });
  it('keeps nested lists, explicit numbering and following paragraphs in order', () => {
    const { body } = mount({ generatedContent: content('3. Observe\n  - Ice\n  - Steam\n7. Explain\n\nFinish here.') });
    expect(body.querySelector('ol').start).toBe(3);
    expect(body.querySelectorAll('ol > li')).toHaveLength(2);
    expect([...body.querySelectorAll('ol > li')].map(x => x.value)).toEqual([3, 7]);
    expect(body.querySelectorAll('ol > li > ul > li')).toHaveLength(2);
    expect(body.textContent.indexOf('Observe')).toBeLessThan(body.textContent.indexOf('Ice'));
    expect(body.textContent.indexOf('Explain')).toBeLessThan(body.textContent.indexOf('Finish'));
  });
  it.each(['revise', 'explain', 'define', 'phonics', 'add-glossary'])('preserves structure in %s', interactionMode => {
    const { body } = mount({ interactionMode, isTeacherMode: ['revise', 'add-glossary'].includes(interactionMode) });
    expect(body.querySelector('h2')).not.toBeNull(); expect(body.querySelector('ol')).not.toBeNull(); expect(body.querySelector('strong')).not.toBeNull();
  });
  it.each([false, true])('retains both tables with side-by-side=%s', isSideBySide => {
    const table = '| State | Example |\n| --- | --- |\n| Solid | TABLE_VALUE |';
    const { body } = mount({ isSideBySide, generatedContent: content('First.\n\n' + table + '\n\n--- ENGLISH TRANSLATION ---\n\nSecond.\n\n' + table) });
    expect(body.querySelectorAll('[data-reading-table]')).toHaveLength(2);
    expect(body.textContent.match(/TABLE_VALUE/g)).toHaveLength(2);
    expect([...body.querySelectorAll('[data-reading-sentence]')].map(x => Number(x.dataset.readingSentence))).toEqual([0, 1]);
  });
  it('changes reading width without changing content', () => {
    const { body } = mount(); const before = body.querySelector('section').textContent;
    // Reading width lives in the Display (Aa) panel above the passage (2026-09-24).
    const select = host.querySelector('input[aria-label="Reading width"]'); act(() => { setWidth(select, '40'); });
    expect(body.style.maxWidth).toContain('40ch'); expect(body.querySelector('section').textContent).toBe(before);
  });
});
describe('Adapted reading keyboard and multilingual parity', () => {
  it.each([false, true])('activates bilingual sentences with keyboard, side-by-side=%s', isSideBySide => {
    const { handleSpeak } = mount({ isSideBySide, generatedContent: content('Uno.\n\n--- ENGLISH TRANSLATION ---\n\nOne.') });
    const sentences = host.querySelectorAll('[data-reading-sentence]');
    expect(sentences).toHaveLength(2); key(sentences[1], 'Enter');
    // A sentence click restarts from that sentence; bilingual passages pass undefined
    // so each side speaks in its own language (view_simplified_source.jsx).
    expect(handleSpeak).toHaveBeenCalledWith(expect.any(String), 'simplified-main', 1, true, undefined);
    expect(sentences[1].tabIndex).toBe(0);
  });
  it('uses roving word focus and keyboard glossary activation in stacked bilingual reading', () => {
    const { handleQuickAddGlossary } = mount({ isTeacherMode: true, interactionMode: 'add-glossary', generatedContent: content('Dos palabras.\n\n--- ENGLISH TRANSLATION ---\n\nTwo words.') });
    const paragraph = host.querySelector('[data-reading-paragraph]'), words = paragraph.querySelectorAll('[data-reading-word]');
    expect([...words].filter(x => x.tabIndex === 0)).toHaveLength(1);
    act(() => words[0].focus()); key(words[0], 'ArrowRight'); expect(document.activeElement).toBe(words[1]);
    key(words[1], ' '); expect(handleQuickAddGlossary).toHaveBeenCalledWith('palabras', true);
  });
  it('segments unspaced words without changing punctuation or text', () => {
    const text = '水变成水蒸气。它升到空中。';
    const { body } = mount({ interactionMode: 'define', generatedContent: { ...content(text), config: { language: 'Chinese' } } });
    expect(body.querySelectorAll('[data-reading-word]').length).toBeGreaterThan(2);
    expect(body.querySelector('[data-reading-paragraph]').textContent).toBe(text);
    expect(body.querySelector('[data-reading-paragraph]').lang).toBe('zh');
  });
  it('uses the saved language and marks unmatched paragraphs', () => {
    const { body } = mount({ isSideBySide: true, leveledTextLanguage: 'French', generatedContent: { ...content('واحد.\n\nاثنان.\n\n--- ENGLISH TRANSLATION ---\n\nOne.'), config: { language: 'Arabic' } } });
    expect(body.textContent).toContain('Arabic'); expect(body.textContent).not.toContain('French');
    expect(body.querySelector('[data-reading-paragraph]').dir).toBe('rtl');
    expect(body.textContent).toContain('No corresponding paragraph');
  });
  it('keeps multilingual, list and paragraph sentence enumeration consistent', () => {
    const text = '## 水\n\n1. 水变成蒸气。它升高。\n2. 雨落下。\n\n> Think\n\nDr. Smith explains. [⁽¹⁾](https://example.com/a.b)';
    mount({ generatedContent: content(text) });
    const expected = pure.splitTextToSentences(text, {});
    expect([...host.querySelectorAll('[data-reading-sentence]')].map(x => Number(x.dataset.readingSentence))).toEqual(expected.map((_, i) => i));
    expect(expected).toContain('Dr. Smith explains. [⁽¹⁾](https://example.com/a.b)');
    expect(pure.splitTextToSentences('水变成水蒸气。它升到空中。', {})).toHaveLength(2);
  });
  it.each(['> Think\nMore thought', '1. Observe\nNext paragraph', 'Intro without stop\n- List item', '## Title\nBody', '1. Observe\n  Continue here\n2. Explain'])('keeps structural sentence boundaries consistent: %s', text => {
    mount({ generatedContent: content(text) });
    expect(host.querySelectorAll('[data-reading-sentence]').length).toBe(pure.splitTextToSentences(text, {}).length);
  });
  it('has a safe segmentation fallback with exact text retention', () => {
    const descriptor = Object.getOwnPropertyDescriptor(Intl, 'Segmenter');
    try { Object.defineProperty(Intl, 'Segmenter', { value: undefined, configurable: true });
      const text = '水、ไทย! café'; expect(View.wordSegments(text, 'invalid language').map(x => x.text).join('')).toBe(text);
    } finally { Object.defineProperty(Intl, 'Segmenter', descriptor); }
  });
});
describe('Teacher comparison', () => {
  it('defaults to a comparable saved language and preserves newline text', () => {
    mount({ isTeacherMode: true, isCompareMode: true, history: [{ id: 'source', type: 'analysis', data: 'Agua.\n\nMás agua.', config: { language: 'Spanish' } }], generatedContent: { ...content('Agua.\n\nOtra agua.\n\n--- ENGLISH TRANSLATION ---\n\nWater.'), config: { language: 'Spanish' }, instructionalText: { sourceArtifactId: 'source' } } });
    expect(host.querySelector('[data-compare-version="adapted"]').textContent).toBe('Agua.\n\nOtra agua.');
    expect(host.querySelector('[data-compare-version="source"]').textContent).toBe('Agua.\n\nMás agua.');
  });
  it('preserves complete long text without allocating an unbounded comparison matrix', () => {
    const text = ('Water flows.\n\n').repeat(1800);
    mount({ isTeacherMode: true, isCompareMode: true, inputText: 'Different current input', history: [{ id: 'long-source', type: 'analysis', data: { originalText: text } }], generatedContent: { ...content(text + 'FINAL_SENTINEL'), instructionalText: { sourceArtifactId: 'long-source' } } });
    expect(host.textContent).toContain('without word change highlighting'); expect(host.querySelector('[data-compare-version="adapted"]').textContent).toBe(text + 'FINAL_SENTINEL');
  });
});


describe('Student reading workflow and teacher boundaries', () => {
  it.each(['revise', 'add-glossary'])('keeps stale %s state out of student view', interactionMode => {
    const { props } = mount({ interactionMode, isZenMode: false, isCompareMode: true, isEditingLeveledText: true, revisionData: { type: 'simplify', result: 'TEACHER_REVISION', x: 10, y: 10 }, generatedContent: { ...content('Student passage.'), levelCheck: { feedback: 'TEACHER_LEVEL' }, alignmentCheck: { rigorReport: 'TEACHER_RIGOR' } } });
    expect(host.querySelector('[data-reading-comparison]')).not.toBeNull();
    expect(host.querySelector('textarea')).toBeNull();
    expect(host.querySelector('[data-reading-comparison]')).not.toBeNull();
    expect(host.querySelector('[data-instructional-role]')).not.toBeNull();
    expect(host.textContent).not.toMatch(/TEACHER_|Instructional use|Primary replacement/);
    expect(props.setInteractionMode).toHaveBeenCalledWith('read');
    expect(host.querySelector('select[aria-label="Set instructional text role"]')).toBeNull();
    expect(props.handleToggleIsEditingLeveledText).toHaveBeenCalledTimes(1);
  });
  it('removes authoring UI on a live teacher-to-student role switch', () => {
    const { props } = mount({ isTeacherMode: true, isCompareMode: true });
    expect(host.querySelector('[data-reading-comparison]')).not.toBeNull();
    act(() => root.render(React.createElement(View, { ...props, isTeacherMode: false })));
    expect(host.querySelector('[data-reading-comparison]')).not.toBeNull();
    expect(host.querySelector('select[aria-label="Set instructional text role"]')).toBeNull();
  });
  it('clears previous help and stops passage audio when the resource changes', () => {
    const { props } = mount({ isPlaying: true, playingContentId: 'simplified-main' });
    act(() => root.render(React.createElement(View, { ...props, generatedContent: { ...content('New reading.'), id: 'new-reading' } })));
    expect(props.closeDefinition).toHaveBeenCalled(); expect(props.closePhonics).toHaveBeenCalled(); expect(props.closeRevision).toHaveBeenCalled();
    expect(props.stopPlayback).toHaveBeenCalled(); expect(props.setSelectionMenu).toHaveBeenCalledWith(null);
  });
  it('starts paragraph focus with a readable first paragraph', () => {
    mount({ isLineFocusMode: true });
    expect(host.querySelector('[data-reading-paragraph]').className).toContain('opacity-100');
  });
  it('skips controls to the start of the passage', () => {
    mount();
    const skip = [...host.querySelectorAll('button')].find(el => el.textContent === 'Skip reading controls');
    act(() => skip.click());
    expect(document.activeElement).toBe(host.querySelector('[data-reading-passage]'));
    expect(document.activeElement.textContent).toContain('Water');
  });
  it('starts and stops whole-passage listening through shared playback', () => {
    const { props } = mount();
    act(() => host.querySelector('[data-reader-listen]').click());
    expect(props.handleSpeak).toHaveBeenCalledWith(props.generatedContent.data, 'simplified-main', 0, false, 'English');
    act(() => root.render(React.createElement(View, { ...props, isPlaying: true, playingContentId: 'simplified-main' })));
    act(() => host.querySelector('[data-reader-listen]').click());
    expect(props.stopPlayback).toHaveBeenCalledTimes(1);
  });
  it('does not highlight passage sentences while a popup is speaking', () => {
    mount({ playingContentId: 'simplified-define-popup', isPlaying: true, playbackState: { currentIdx: 0 } });
    expect(host.querySelector('[data-reading-sentence][aria-current]')).toBeNull();
  });
  it('keeps practice collapsed and exposes its expanded state', () => {
    mount(); const button = host.querySelector('[aria-controls^="simplified-practice-tools-"]');
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(host.querySelector('[id^="simplified-practice-tools-"]').hidden).toBe(true);
    act(() => button.click());
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(host.querySelector('[id^="simplified-practice-tools-"]').hidden).toBe(false);
  });
  it('clears old help, comparison and editing when choosing a reading mode', () => {
    const { props } = mount({ isTeacherMode: true, isEditingLeveledText: true });
    act(() => host.querySelector('[data-reading-mode="define"]').click());
    expect(props.setInteractionMode).toHaveBeenCalledWith('define');
    expect(props.setSelectionMenu).toHaveBeenCalledWith(null);
    expect(props.closeDefinition).toHaveBeenCalled(); expect(props.closeRevision).toHaveBeenCalled();
    expect(props.handleToggleIsEditingLeveledText).toHaveBeenCalledTimes(1);
  });
  it('offers sentence explanation by keyboard with segment language', () => {
    const { props } = mount({ interactionMode: 'explain', generatedContent: { ...content('Agua.\n\n--- ENGLISH TRANSLATION ---\n\nWater.'), config: { language: 'Spanish' } } });
    const sentence = host.querySelectorAll('[data-reading-sentence]')[1]; key(sentence, 'Enter');
    expect(props.setSelectionMenu).toHaveBeenCalledWith(expect.objectContaining({ text: 'Water.', language: 'English' }));
    expect(props.handleSpeak).not.toHaveBeenCalled();
  });
  it('contains selection-menu focus and dismisses with Escape', () => {
    const { props } = mount({ interactionMode: 'explain', selectionMenu: { text: 'Water.', x: 1, y: 1 } });
    const dialog = host.querySelector('[role="dialog"]');
    expect(dialog.contains(document.activeElement)).toBe(true);
    key(document.activeElement, 'Escape');
    expect(props.setSelectionMenu).toHaveBeenCalledWith(null);
  });
  it('requires an explicit apply action and exposes the keep-original checkbox', () => {
    const adjust = vi.fn();
    const { props } = mount({ isTeacherMode: true, isZenMode: false, complexityLevel: 5, saveOriginalOnAdjust: true, handleComplexityAdjustment: adjust });
    expect(host.querySelector('[data-apply-complexity]').disabled).toBe(true);
    const slider = host.querySelector('input[type="range"]');
    act(() => { slider.value = '3'; slider.dispatchEvent(new Event('change', { bubbles: true })); slider.dispatchEvent(new MouseEvent('mouseup', { bubbles: true })); });
    expect(adjust).not.toHaveBeenCalled();
    act(() => root.render(React.createElement(View, { ...props, complexityLevel: 3 })));
    act(() => host.querySelector('[data-apply-complexity]').click());
    expect(adjust).toHaveBeenCalledTimes(1);
    expect(host.querySelector('input[type="checkbox"]').className).not.toContain('hidden');
  });
});

// The reading theme is app-wide (it colors every resource), so the reader opens the
// shared reading settings for it. Only Student preview keeps a local picker (10-29).
describe('Adapted reader theme selection', () => {
  it.each([false, true])('keeps the shared reading settings in reach in focused view with teacher=%s', isTeacherMode => {
    const open = vi.fn(() => ({ close: vi.fn() }));
    window.AlloModules.UIFontLibrary = { readingSettingsAvailable: () => true, openReadingSettings: open };
    try {
      mount({ isTeacherMode, isZenMode: true, readingTheme: 'warm' });
      expect(host.querySelector('[data-adapted-theme-picker]')).toBeNull();
      expect(host.querySelector('[data-help-key="simplified_immersive_reader"]')).not.toBeNull();
      expect(host.querySelector('[data-help-key="simplified_teacher_tools"]')).toBeNull();
      expect(host.querySelector('[data-help-key="simplified_edit"]')).toBeNull();
      const settings = host.querySelector('[data-reader-settings-button]');
      act(() => settings.click());
      expect(open).toHaveBeenCalledWith(expect.objectContaining({ opener: settings }));
    } finally { delete window.AlloModules.UIFontLibrary; }
  });
  it.each(['light', 'dark', 'contrast'])('keeps every reading palette selectable in Student preview under the %s app theme', theme => {
    const { props } = mount({ theme, readingTheme: 'dark', isZenMode: false, isStudentPreview: true });
    const select = host.querySelector('[data-adapted-theme-picker]');
    expect(select.value).toBe('dark');
    expect([...select.options].map(option => option.value)).toEqual(['default', 'warm', 'sepia', 'dark', 'dim', 'highContrast', 'blue', 'green', 'rose', 'dyslexia']);
    expect(select.options[0].textContent).toBe('Use app theme');
    act(() => { select.value = 'dim'; select.dispatchEvent(new Event('change', { bubbles: true })); });
    expect(props.setReadingTheme).toHaveBeenCalledWith('dim');
  });
  it('preserves reading content, width, practice, and open help when only the theme changes', () => {
    const { props } = mount({ isZenMode: false, readingTheme: 'warm', definitionData: { word: 'water', text: 'A liquid.', x: 10, y: 10 } });
    const passage = host.querySelector('[data-reading-passage]');
    const width = host.querySelector('input[aria-label="Reading width"]');
    act(() => { setWidth(width, '40'); host.querySelector('[aria-controls^="simplified-practice-tools-"]').click(); });
    act(() => root.render(React.createElement(View, { ...props, theme: 'dark', readingTheme: 'dim' })));
    expect(host.querySelector('[data-reading-passage]')).toBe(passage);
    expect(width.value).toBe('40');
    expect(host.querySelector('[aria-controls^="simplified-practice-tools-"]').getAttribute('aria-expanded')).toBe('true');
    expect(host.querySelector('[role="dialog"]')).not.toBeNull();
    expect(props.closeDefinition).not.toHaveBeenCalled();
    expect(props.stopPlayback).not.toHaveBeenCalled();
  });
});


describe('Discoverable Focus view', () => {
  it.each([false, true])('lets a reader enter and exit with teacher=%s without losing reading state', isTeacherMode => {
    const onFocusViewChange = vi.fn();
    const { props } = mount({ isTeacherMode, isZenMode: false, onFocusViewChange, readingTheme: 'warm', isPlaying: true, playingContentId: 'simplified-main' });
    const toggle = host.querySelector('[data-reader-focus-view]');
    const passage = host.querySelector('[data-reading-passage]');
    const width = host.querySelector('input[aria-label="Reading width"]');
    expect(toggle.textContent).toBe('Full-page');
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(document.getElementById(toggle.getAttribute('aria-describedby')).textContent).toContain('header and sidebar');
    act(() => { setWidth(width, '40'); toggle.focus(); toggle.click(); });
    expect(onFocusViewChange).toHaveBeenLastCalledWith(true);
    act(() => root.render(React.createElement(View, { ...props, isZenMode: true })));
    expect(host.querySelector('[data-reader-focus-view]')).toBe(toggle);
    expect(document.activeElement).toBe(toggle);
    expect(toggle.textContent).toBe('Exit full-page');
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    expect(host.querySelector('[data-reading-passage]')).toBe(passage);
    expect(width.value).toBe('40');
    expect(props.stopPlayback).not.toHaveBeenCalled();
    act(() => toggle.click());
    expect(onFocusViewChange).toHaveBeenLastCalledWith(false);
    act(() => root.render(React.createElement(View, props)));
    expect(document.activeElement).toBe(toggle);
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
  });
  it('restores reader focus when the global exit control disappears', () => {
    const { props } = mount({ isZenMode: true, onFocusViewChange: vi.fn() });
    const exit = document.createElement('button');document.body.append(exit);exit.focus();exit.remove();
    act(() => root.render(React.createElement(View, { ...props, isZenMode: false })));
    expect(document.activeElement).toBe(host.querySelector('[data-reader-focus-view]'));
  });
  it('keeps focus on an existing reader control when focus view is exited elsewhere', () => {
    const { props } = mount({ isZenMode: true, onFocusViewChange: vi.fn() });
    const width = host.querySelector('input[aria-label="Reading width"]');width.focus();
    act(() => root.render(React.createElement(View, { ...props, isZenMode: false })));
    expect(document.activeElement).toBe(width);
  });
});


describe('Novak source-preserving reading', () => {
  const captured = (source, adapted = 'Upon the open land.') => ({ ...content(adapted), instructionalText: { role: 'supplemental', form: 'adapted' }, sourceSnapshot: window.AlloModules.InstructionalContext.createSourceSnapshot(source, { language: 'English' }) });
  it('lets students toggle red/green changes without changing either text', () => {
    const original = 'Upon the heath.\n\nAnon!';
    const adapted = 'Upon the open land.\n\nSoon!';
    mount({ isCompareMode: true, generatedContent: captured(original, adapted) });
    const source = () => host.querySelector('[data-compare-version="source"]').textContent;
    const target = () => host.querySelector('[data-compare-version="adapted"]').textContent;
    const toggle = host.querySelector('input[aria-label="Show changes"]');
    expect(toggle.checked).toBe(false); expect(host.querySelector('del,ins')).toBeNull();
    expect(source()).toBe(original); expect(target()).toBe(adapted);
    act(() => toggle.click());
    expect(host.querySelector('del')).not.toBeNull(); expect(host.querySelector('ins')).not.toBeNull();
    expect(source()).toBe(original); expect(target()).toBe(adapted);
    act(() => toggle.click());
    expect(host.querySelector('del,ins')).toBeNull(); expect(source()).toBe(original); expect(target()).toBe(adapted);
  });
  it('never substitutes unrelated history when the captured source is missing', () => {
    mount({ isCompareMode: true, inputText: 'WRONG INPUT', history: [{ id: 'other', type: 'analysis', data: { originalText: 'WRONG LESSON' } }], generatedContent: { ...content('Adapted passage.'), instructionalText: { sourceArtifactId: 'missing' } } });
    expect(host.querySelector('[data-compare-version="source"]').textContent).toBe('');
    expect(host.textContent).toContain('Original not captured');
    expect(host.querySelector('input[aria-label="Show changes"]').disabled).toBe(true);
  });
  it('keeps exact original text and additive glosses separate, including CRLF', () => {
    const api = window.AlloModules.InstructionalContext;
    const original = 'THIRD WITCH\r\nUpon the heath.\r\n\r\nAnon!';
    const item = api.createSupportedReading(original, { id: 'original' });
    const start = original.indexOf('heath');
    item.readingSupports = api.validateReadingSupports(item.sourceSnapshot, [{ id: 'heath', start, end: start + 5, quote: 'heath', text: 'Open land with low shrubs.' }]);
    mount({ generatedContent: item, isTeacherMode: true, isZenMode: false, isEditingLeveledText: true });
    expect(host.querySelector('textarea')).toBeNull();
    expect(host.querySelector('[data-reading-gloss]').textContent).toContain('Open land');
    const select = host.querySelector('[data-original-support-settings] select[data-word-help-level]');
    act(() => { select.value = 'off'; select.dispatchEvent(new Event('change', { bubbles: true })); });
    expect(host.querySelector('[data-original-source]').textContent).toBe(original);
    expect(item.data).toBe(original); expect(api.isSupportedOriginal(item)).toBe(true);
  });
  it('keeps a supported original form on role changes without replacement authorization', () => {
    const api = window.AlloModules.InstructionalContext;
    const item = api.createSupportedReading('Upon the heath.', { id: 'original' });
    const updated = View.updateInstructionalRole(item, 'primary');
    expect(updated.instructionalText.form).toBe('same-text-supported');
    expect(updated.instructionalText.replacementAuthorization.authorized).toBe(false);
  });
  it('uses the selected comparison pane for word meaning context', () => {
    const item = captured('Upon the heath.');
    const { handleWordClick } = mount({ isCompareMode: true, interactionMode: 'define', generatedContent: item });
    const word = host.querySelector('[data-compare-version="source"] [data-exact-word]');
    act(() => word.click());
    expect(handleWordClick.mock.calls[0][2]).toEqual({ text: 'Upon the heath.', language: 'English' });
  });
});

describe('Paired reader playback and supported original continuity', () => {
  const api = () => window.AlloModules.InstructionalContext;
  function pair() {
    const original = api().createSupportedReading('Upon the heath.\r\nAnon!', { id: 'original', language: 'English' });
    const start = original.data.indexOf('heath');
    original.readingSupports = api().validateReadingSupports(original.sourceSnapshot, [{ id: 'heath', start, end: start + 5, quote: 'heath', text: 'Open land with low shrubs.' }]);
    const adapted = { ...content('Upon the open land.\nSoon!'), sourceSnapshot: original.sourceSnapshot, config: { language: 'English' }, instructionalText: { form: 'adapted', role: 'supplemental' } };
    return { original, adapted };
  }
  it('keeps the currently selected adapted version when another companion is newer', () => {
    const { original, adapted } = pair(), onOpenReadingArtifact = vi.fn();
    const newer = { ...adapted, id: 'newer', data: 'Another adaptation.' };
    mount({ generatedContent: adapted, history: [original, adapted, newer], onOpenReadingArtifact });
    const both = [...host.querySelectorAll('[data-reading-versions] button')].find(node => node.textContent === 'Both');
    act(() => both.click());
    expect(onOpenReadingArtifact).toHaveBeenCalledWith(adapted, true);
  });
  it('shows matching original glosses in Both and preserves clean/redline toggle behavior', () => {
    const { original, adapted } = pair();
    mount({ isCompareMode: true, generatedContent: adapted, history: [original, adapted] });
    expect(host.querySelector('[data-compare-version="source"] [data-reading-gloss]').textContent).toContain('Open land');
    expect(host.querySelector('[data-compare-version="adapted"] [data-reading-gloss]')).toBeNull();
    const glossSelect = host.querySelector('select[data-word-help-level]');
    act(() => { glossSelect.value = 'off'; glossSelect.dispatchEvent(new Event('change', { bubbles: true })); });
    expect(host.querySelector('[data-compare-version="source"]').textContent).toBe(original.data);
    act(() => { glossSelect.value = 'all'; glossSelect.dispatchEvent(new Event('change', { bubbles: true })); });
    const changes = host.querySelector('input[aria-label="Show changes"]');
    act(() => changes.click());
    expect(host.querySelector('[data-reading-gloss]')).toBeNull();
    expect(glossSelect.value).toBe('off');
    expect(host.querySelector('[data-compare-version="source"]').textContent).toBe(original.data);
    act(() => changes.click());
    expect(host.querySelector('[data-reading-gloss]')).not.toBeNull();
    expect(original.data).toBe(original.sourceSnapshot.text);
  });
  it('opens the existing karaoke reader for the chosen original and stops competing playback', () => {
    const { original, adapted } = pair(); let overlay;
    const KaraokeReaderOverlay = props => { overlay = props; return React.createElement('button', { onClick: props.onClose }, 'Close comparison karaoke'); };
    const { props } = mount({ isCompareMode: true, generatedContent: adapted, history: [original], KaraokeReaderOverlay });
    act(() => host.querySelector('[data-comparison-karaoke="source"]').click());
    expect(overlay.isOpen).toBe(true); expect(overlay.text).toBe(original.data);
    expect(overlay.sentenceList.join(' ')).toContain('Upon the heath.');
    expect(props.stopPlayback).toHaveBeenCalledTimes(1);
    expect(props.handleSpeak).not.toHaveBeenCalled();
    act(() => overlay.onClose());
    expect([...host.querySelectorAll('button')].some(button => button.textContent === 'Close comparison karaoke')).toBe(false);
  });
  it('provides a Stop action in the original-only reader', () => {
    const { original } = pair();
    // The original plays through the sentence player; a remounted reader knows its own playback.
    const { props } = mount({ generatedContent: original, isPlaying: true, playingContentId: 'simplified-main', playbackState: { currentIdx: 0, sentences: pure.splitTextToSentences(original.data, {}) } });
    expect(host.querySelector('[data-reader-listen]').textContent).toBe('Stop original');
    act(() => host.querySelector('[data-reader-listen]').click());
    expect(props.stopPlayback).toHaveBeenCalledTimes(1);
    expect(props.handleSpeak).not.toHaveBeenCalled();
  });
  it('uses the source pane language for phonics alongside a translated companion', () => {
    const { original, adapted } = pair();
    const { props } = mount({ generatedContent: { ...adapted, config: { language: 'Spanish' } }, history: [original], isCompareMode: true, interactionMode: 'phonics' });
    act(() => host.querySelector('[data-compare-version="source"] [data-exact-word]').click());
    expect(props.handlePhonicsClick.mock.calls[0][2]).toEqual({ language: 'English', audioPlayback: 'reader' });
  });
  it('reports unavailable gloss generation without claiming the supports are ready', async () => {
    const { original } = pair();
    mount({ generatedContent: original, isTeacherMode: true, onGenerateReadingSupports: async () => ({ status: 'unavailable', annotations: [] }) });
    const button = [...host.querySelectorAll('button')].find(node => ['Add word helps', 'Refresh word help'].includes(node.textContent));
    await act(async () => button.click());
    expect(host.textContent).toContain('Word help could not be generated. The original is unchanged.');
    expect(host.textContent).not.toContain('Word help is ready.');
  });
});

describe('Show changes on an ordinary-length passage (2026-12-10)', () => {
  const words = (count, name) => Array.from({ length: count }, (_, i) => (i % 3 ? 'shared' + i : name + i) + (i % 12 === 11 ? '.' : '')).join(' ');
  const adaptedFrom = (text, data, extra = {}) => ({ ...content(data), sourceSnapshot: window.AlloModules.InstructionalContext.createSourceSnapshot(text, { language: 'English' }), config: { language: 'English' }, instructionalText: { form: 'adapted', role: 'supplemental' }, ...extra });
  it('can be turned on for 633 original words and 789 adapted words, and keeps both texts whole', () => {
    const original = words(633, 'old'), data = words(789, 'new');
    mount({ isTeacherMode: true, isCompareMode: true, generatedContent: adaptedFrom(original, data) });
    const box = host.querySelector('input[aria-label="Show changes"]');
    expect(box.disabled).toBe(false);
    const started = performance.now();
    if (!box.checked) act(() => box.click());
    expect(performance.now() - started).toBeLessThan(5000);
    expect(host.querySelectorAll('del').length).toBeGreaterThan(0);
    expect(host.querySelectorAll('ins').length).toBeGreaterThan(0);
    const bare = value => value.replace(/\s+/g, '');
    const removed = [...host.querySelectorAll('del')].map(node => node.textContent).join(' ');
    expect(removed).not.toContain('shared');
    expect(bare(host.querySelector('[data-compare-version="source"]').textContent)).toBe(bare(original));
    expect(bare(host.querySelector('[data-compare-version="adapted"]').textContent)).toBe(bare(data));
  });
  it('still declines a pair that is too long to compare', () => {
    mount({ isTeacherMode: true, isCompareMode: true, generatedContent: adaptedFrom(words(3200, 'old'), words(3200, 'new')) });
    expect(host.querySelector('input[aria-label="Show changes"]').disabled).toBe(true);
  });
  it('lists a saved source only when it reads differently from the linked original', () => {
    const original = 'Upon the heath.\n\nAnon!';
    const options = data => {
      mount({ isTeacherMode: true, isCompareMode: true, generatedContent: adaptedFrom(original, 'Upon the open land.'), history: [{ id: 'a1', type: 'analysis', title: 'Analyzed source', data: { originalText: data } }] });
      const found = [...host.querySelectorAll('select option')].map(node => node.value);
      act(() => root.unmount()); host.remove(); root = null;
      return found;
    };
    expect(options('Upon the heath. Anon!')).not.toContain('a1');
    expect(options('Upon the moor. Anon!')).toContain('a1');
  });
});

it('disables change highlighting across languages and retains RTL source direction', () => {
  const api = window.AlloModules.InstructionalContext;
  const sourceSnapshot = api.createSourceSnapshot('على التل.\nقريبا!', { language: 'Arabic' });
  localStorage.setItem('alloflow_reading_show_changes', 'on');
  mount({ isCompareMode: true, generatedContent: { ...content('Upon the heath.\nSoon!'), sourceSnapshot, config: { language: 'English' }, instructionalText: { form: 'adapted', role: 'supplemental' } } });
  expect(host.querySelector('input[aria-label="Show changes"]').disabled).toBe(true);
  expect(host.querySelector('del,ins')).toBeNull();
  const sourcePane = host.querySelector('[data-compare-version="source"]');
  expect(sourcePane.dir).toBe('rtl');
  expect(sourcePane.lang).toBe('ar');
  expect(sourcePane.textContent).toBe(sourceSnapshot.text);
});

it('keeps a captured bilingual original complete when the adapted comparison language changes', () => {
  const original = 'Texto original.\r\n\r\n--- ENGLISH TRANSLATION ---\r\n\r\nOriginal text.\r\n';
  const sourceSnapshot = window.AlloModules.InstructionalContext.createSourceSnapshot(original, { language: 'Spanish' });
  mount({ isTeacherMode: true, isCompareMode: true, generatedContent: { ...content('Texto más fácil.\n\n--- ENGLISH TRANSLATION ---\n\nEasier text.'), sourceSnapshot, config: { language: 'Spanish' }, instructionalText: { form: 'adapted', role: 'supplemental' } } });
  const sourcePane = () => host.querySelector('[data-compare-version="source"]').textContent;
  expect(sourcePane()).toBe(original);
  const languageChoice = [...host.querySelectorAll('select')].find(node => [...node.options].some(option => option.value === 'english'));
  act(() => { languageChoice.value = 'english'; languageChoice.dispatchEvent(new Event('change', { bubbles: true })); });
  expect(host.querySelector('[data-compare-version="adapted"]').textContent).toBe('Easier text.');
  expect(sourcePane()).toBe(original);
});


it('original reader describes its actual listen control and does not offer in-place cloze', () => {
  const api = window.AlloModules.InstructionalContext;
  const item = api.createSupportedReading('The original stays intact.', { id: 'original-hint' });
  mount({ generatedContent: item, interactionMode: 'cloze' });
  expect(host.textContent).toContain('Use Listen to hear the original.');
  expect(host.textContent).not.toContain('Choose any sentence to listen from there.');
  expect(host.querySelector('[data-help-key="simplified_cloze_mode"]')).toBeNull();
  expect(host.querySelector('[data-original-source]').textContent).toBe(item.data);
});


describe('Remembered reading width', () => {
  it('restores the last width when reopening the reader without changing text or playback', () => {
    const { props } = mount();const passage = host.querySelector('[data-reading-passage]');const text = passage.textContent;
    const select = host.querySelector('input[aria-label="Reading width"]');
    act(() => { setWidth(select, '40'); });
    expect(localStorage.getItem('alloflow_reading_width')).toBe('40');expect(passage.textContent).toBe(text);expect(props.stopPlayback).not.toHaveBeenCalled();
    act(() => root.unmount());host.remove();root = null;mount();
    expect(host.querySelector('input[aria-label="Reading width"]').value).toBe('40');
    expect(host.querySelector('[data-simplified-reading-body]').style.maxWidth).toContain('40ch');
  });
  it('falls back to a valid width if saved settings are damaged', () => {
    localStorage.setItem('alloflow_reading_width', 'unexpected');mount();
    expect(host.querySelector('input[aria-label="Reading width"]').value).toBe('72');
  });
  it('allows changing width when browser storage is blocked', () => {
    const getItem = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('Blocked'); });
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Blocked'); });
    try {
      mount();const select = host.querySelector('input[aria-label="Reading width"]');
      expect(select.value).toBe('72');act(() => { setWidth(select, '56'); });
      expect(select.value).toBe('56');expect(host.querySelector('[data-simplified-reading-body]').style.maxWidth).toContain('56ch');
    } finally { getItem.mockRestore();setItem.mockRestore(); }
  });
});


describe('Comparison Markdown and karaoke regression', () => {
  function fixture(originalText, adaptedText = '## Adapted reading\n\nAn **adapted** explanation.', language = 'English') {
    const api = window.AlloModules.InstructionalContext;
    const original = api.createSupportedReading(originalText, { id: 'original-markdown', language: 'English' });
    const adapted = { ...content(adaptedText), sourceSnapshot: original.sourceSnapshot, config: { language }, instructionalText: { form: 'adapted', role: 'supplemental' } };
    return { original, adapted };
  }
  it('formats long original/adapted readings without changing the stored source', () => {
    const originalText = '**The Process of Dreaming**\r\n\r\n' + 'Dreams can be vivid.\r\n\r\n'.repeat(800) + 'ORIGINAL_END';
    const { original, adapted } = fixture(originalText, '## Dreams\n\n' + 'Dreams happen during sleep.\n\n'.repeat(800) + 'ADAPTED_END');
    const saved = JSON.stringify(original);
    mount({ isCompareMode: true, generatedContent: adapted, history: [original] });
    const source = host.querySelector('[data-compare-version="source"]'), target = host.querySelector('[data-compare-version="adapted"]');
    expect(source.querySelector('strong').textContent).toBe('The Process of Dreaming');
    expect(target.querySelector('h2').textContent).toBe('Dreams');
    expect(source.textContent).not.toContain('**'); expect(target.textContent).not.toContain('##');
    expect(source.textContent.endsWith('ORIGINAL_END')).toBe(true); expect(target.textContent.endsWith('ADAPTED_END')).toBe(true);
    expect(JSON.stringify(original)).toBe(saved); expect(host.textContent).toContain('without word change highlighting');
  });
  it('renders nested lists, quotations and safe links as structure', () => {
    const { original, adapted } = fixture('## Reading\n\n3. Observe\n  - Ice\n  - Steam\n7. Explain\n\n> Look **closely**.\n\n[Source](https://example.com/reading)');
    mount({ isCompareMode: true, generatedContent: adapted, history: [original] });
    const pane = host.querySelector('[data-compare-version="source"]');
    expect(pane.querySelector('ol').start).toBe(3);
    expect([...pane.querySelectorAll('ol > li')].map(node => node.value)).toEqual([3, 7]);
    expect(pane.querySelectorAll('ol > li > ul > li')).toHaveLength(2);
    expect(pane.querySelector('blockquote strong').textContent).toBe('closely');
    expect(pane.querySelector('a').href).toBe('https://example.com/reading');
    expect(pane.textContent).not.toMatch(/##|\*\*|\[Source\]/);
  });
  it('keeps gloss positions and keyboard word help correct around Markdown', () => {
    const { original, adapted } = fixture('## Place\r\n\r\nUpon the **heath** we wait.');
    const start = original.data.indexOf('heath');
    original.readingSupports = window.AlloModules.InstructionalContext.validateReadingSupports(original.sourceSnapshot, [{ id: 'heath', start, end: start + 5, quote: 'heath', text: 'Open land.' }]);
    const { handleWordClick } = mount({ isCompareMode: true, generatedContent: adapted, history: [original], interactionMode: 'define' });
    const pane = host.querySelector('[data-compare-version="source"]');
    const word = pane.querySelector('strong [data-exact-word]');
    expect(word.textContent).toBe('heath'); expect(pane.querySelector('[data-reading-gloss]').textContent).toContain('Open land.');
    const line = word.closest('[data-reading-offset-start]');
    expect(original.data.slice(Number(line.dataset.readingOffsetStart), Number(line.dataset.readingOffsetEnd))).toBe('Upon the **heath** we wait.');
    act(() => word.click()); expect(handleWordClick).toHaveBeenCalledWith('heath', expect.anything(), { text: original.data, language: 'English' });
    act(() => word.focus()); key(word, 'ArrowRight'); expect(document.activeElement.textContent).toBe('we');
  });
  it('compares readable words without showing Markdown delimiters in redlines', () => {
    const { original, adapted } = fixture('## Dreams\n\nDreams are **vivid**.', '## Dreams\n\nDreams are **bright**.');
    mount({ isCompareMode: true, generatedContent: adapted, history: [original] });
    act(() => host.querySelector('input[aria-label="Show changes"]').click());
    expect(host.querySelector('[data-compare-version="source"]').textContent).toBe('Dreams\n\nDreams are vivid.');
    expect(host.querySelector('[data-compare-version="adapted"]').textContent).toBe('Dreams\n\nDreams are bright.');
    expect(host.querySelector('del').textContent).toBe('vivid.'); expect(original.data).toContain('**vivid**');
  });
  it('uses each pane language and clean sentence text for karaoke audio', async () => {
    const { original, adapted } = fixture('## Dreams\n\nDreams are **vivid**.', '## Sueños\n\nLos sueños son **vívidos**.', 'Spanish');
    let overlay; const resolveAudio = vi.fn(async () => 'blob:comparison-audio');
    window.__alloResolveReadAloudAudio = resolveAudio;
    try {
      const { props } = mount({ isCompareMode: true, generatedContent: adapted, history: [original], leveledTextLanguage: 'Spanish', KaraokeReaderOverlay: value => { overlay = value; return React.createElement('div', { 'data-karaoke-fixture': true }); } });
      act(() => host.querySelector('[data-comparison-karaoke="source"]').click());
      expect(overlay.sentenceList.join(' ')).not.toMatch(/##|\*\*/);
      expect(overlay).toMatchObject({ language: 'en', playbackOnly: true });
      expect(overlay.sentenceLanguages.every(language => language === 'en')).toBe(true);
      await overlay.getAudioUrl(overlay.sentenceList[0], { occurrence: 0 });
      expect(resolveAudio.mock.calls.at(-1)[1]).toMatchObject({ language: 'English', profile: { language: 'English', voice: 'Kore' } });
      act(() => overlay.onClose()); act(() => host.querySelector('[data-comparison-karaoke="adapted"]').click());
      await overlay.getAudioUrl(overlay.sentenceList[0], { occurrence: 0 });
      expect(resolveAudio.mock.calls.at(-1)[1]).toMatchObject({ language: 'Spanish', profile: { language: 'Spanish' } });
      expect(overlay.text).toContain('Los sueños');
      expect(overlay.language).toBe('es');
      expect(overlay.sentenceLanguages.every(language => language === 'es')).toBe(true);
      act(() => root.render(React.createElement(View, { ...props, generatedContent: { ...adapted, data: 'A different reading.' } })));
      expect(host.querySelector('[data-karaoke-fixture]')).toBeNull();
    } finally { delete window.__alloResolveReadAloudAudio; }
  });
});
