// Teacher setup stays out of the reading flow without hiding unresolved work
// or leaving narration recovery focused inside a collapsed panel.
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const TEXT = 'Plants need light. Roots take in water.';
let React, createRoot, act, View, contract, pure, phase, root, host;
let originalMediaDevices;

beforeAll(() => {
  React = require(resolve('desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client')));
  act = React.act;
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloIcons = new Proxy({}, { get: () => () => null });
  window.AlloLanguageContext = React.createContext({ t: key => key });
  loadAlloModule('instructional_context_module.js');
  loadAlloModule('pure_helpers_module.js');
  loadAlloModule('phase_n_misc_helpers_module.js');
  loadAlloModule(process.env.ALLO_VIEW_CANDIDATE || 'view_simplified_module.js');
  contract = window.AlloModules.InstructionalContext;
  pure = window.AlloModules.PureHelpers;
  phase = window.AlloModules.PhaseNHelpers;
  View = window.AlloModules.SimplifiedView;
});

beforeEach(() => {
  localStorage.clear();
  originalMediaDevices = Object.getOwnPropertyDescriptor(navigator, 'mediaDevices');
  window.__alloGetReadAloudAudioSummary = texts => ({ total: texts.length, ready: texts.length, stale: 0, corrupt: 0, missing: 0 });
});

afterEach(() => {
  if (root) act(() => root.unmount());
  host?.remove(); root = null; host = null;
  vi.restoreAllMocks(); vi.unstubAllGlobals();
  if (originalMediaDevices) Object.defineProperty(navigator, 'mediaDevices', originalMediaDevices);
  else delete navigator.mediaDevices;
  for (const key of ['__alloGetReadAloudAudioSummary', '__alloGetReadAloudReadiness', '__alloPrepareReadAloud', '__alloStoreRecordedSentenceAudio', '__alloInspectReadAloudAudio']) delete window[key];
});

function pair(id = 'setup-reading') {
  const sourceSnapshot = contract.createSourceSnapshot(TEXT, { language: 'English', sourceArtifactId: id + '-source', selection: 'input' });
  const original = contract.createSupportedReading(sourceSnapshot, { id: id + '-original' });
  const adapted = { id, type: 'simplified', data: TEXT, sourceSnapshot, instructionalText: { form: 'adapted', role: 'supplemental' }, config: { language: 'English', grade: '5' } };
  return { original, adapted };
}

function mount(extra = {}) {
  const { original, adapted } = pair();
  const noop = () => {};
  let props = {
    ComplexityGauge: () => null, t: key => key, generatedContent: adapted,
    gradeLevel: '5', leveledTextLanguage: 'English', selectedVoice: 'Kore', voiceSpeed: 1,
    isTeacherMode: true, isZenMode: false, isStudentPreview: false, isProcessing: false,
    isTeacherToolbarExpanded: false, isEditingLeveledText: false, interactionMode: 'read',
    inputText: '', history: [original, adapted], studentInterests: [], textEditorRef: React.createRef(),
    splitTextToSentences: text => pure.splitTextToSentences(text, {}), getSideBySideContent: () => null,
    handleSpeak: vi.fn(), stopPlayback: vi.fn(), cursorStyles: {}, getContentDirection: () => 'ltr', isRtlLang: () => false,
    renderFormattedText: text => text,
    formatInteractiveText: (text, cloze) => phase.formatInteractiveText(text, cloze, false, { highlightGlossaryTerms: value => value, latestGlossary: [], MathSymbol: ({ text: value }) => value }),
    SourceReferencesPanel: () => null, playbackState: { currentIdx: -1 }, highlightGlossaryTerms: text => text, latestGlossary: [],
    setFocusedParagraphIndex: noop, setComplexityLevel: noop, setSaveOriginalOnAdjust: noop,
    handleToggleIsEditingLeveledText: vi.fn(), handleSimplifiedTextChange: vi.fn(), handleFormatText: noop,
    handleWordClick: noop, handleQuickAddGlossary: noop, handlePhonicsClick: noop, setSelectionMenu: noop,
    onReadOriginal: noop, onOpenReadingArtifact: noop, onFocusViewChange: vi.fn(),
    setIsCompareMode: vi.fn(), setInteractionMode: vi.fn(), setReadingTheme: vi.fn(),
    handleToggleIsTeacherToolbarExpanded: vi.fn(), ...extra,
  };
  host = document.createElement('div'); document.body.append(host); root = createRoot(host);
  const render = next => { props = { ...props, ...next }; act(() => root.render(React.createElement(View, props))); };
  render({});
  return { render, get props() { return props; } };
}

const find = selector => host.querySelector(selector);
const setup = () => find('section[data-teacher-setup]');
const toggle = () => find('[data-teacher-setup-toggle]');
const panel = () => find('[data-teacher-setup-panel]');
const manage = () => find('[data-manage-narration]');
const narration = () => find('[role="region"][aria-label="Manage narration"]');
const click = node => act(() => { expect(node).not.toBeNull(); node.click(); });
const expanded = () => toggle().getAttribute('aria-expanded') === 'true';
const shown = node => !!node && !node.closest('[hidden]') && !node.closest('[style*="display: none"]');

describe('original Lesson Map reading', () => {
  it('shows the verified passage title once and keeps access to the reader and teacher controls', () => {
    const title = 'How plants grow';
    const passage = '## ' + title + '\n\n' + TEXT;
    const original = contract.createSupportedReading(passage, { id: 'reading', title, sourceArtifactId: 'fact-check' });
    const page = mount({ inLessonMapViewer: true, generatedContent: original, history: [original], sourceTopic: 'Plants' });
    expect(find('[data-original-source]').textContent).toContain(TEXT);
    expect(find('[data-original-lesson-heading] h3')).toBeNull();
    expect(find('[data-reading-source-warning]')).toBeNull();
    expect(shown(find('[data-reader-listen]'))).toBe(true);
    expect(shown(find('[data-original-tools-toggle]'))).toBe(true);
    expect(shown(toggle())).toBe(true);
    page.render({ isTeacherMode: false, isZenMode: true, inLessonMapViewer: false });
    expect(find('[data-reader-quick-tools]')).not.toBeNull();
    expect(find('[data-reader-mode-toggle]')).not.toBeNull();
    expect(find('[data-reader-metadata] h4')).toBeNull();
    expect(find('[data-original-source]').textContent).toContain(TEXT);
    expect(find('[data-student-role-note]').textContent).toBe('This is the original text.');
    expect(setup()).toBeNull();
  });

  it('uses the authored diagram only for the exact sample and follows real sentence boundaries', () => {
    loadAlloModule('view_lesson_map_module.js');
    const MapView = window.AlloModules.LessonMapView;
    const setInputText = vi.fn();
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
    act(() => root.render(React.createElement(MapView, {
      isTeacherMode: true, t: k => k, addToast: vi.fn(), aiTextAvailable: false,
      inputText: '', setInputText, setSourceTopic: vi.fn(), setGradeLevel: vi.fn(), history: [],
    })));
    click(find('[data-lesson-map-branch="lesson"]'));
    click(find('[data-lesson-map-starter="photosynthesis"]'));
    const text = setInputText.mock.calls.at(-1)[0];
    expect(text).toMatch(/^Photosynthesis is the process/);
    expect(MapView.readingGuideFor(text + ' More.')).toBeNull();
    act(() => root.unmount());
    host.remove();
    // A target-language setting can travel with the original even when the sample text is unchanged.
    const snapshot = contract.createSourceSnapshot(text, { language: 'Arabic', sourceArtifactId: 'sample-guide', selection: 'input' });
    const original = contract.createSupportedReading(snapshot, { id: 'sample-reading' });
    const page = mount({ inLessonMapViewer: true, generatedContent: original, history: [original], sourceTopic: 'Photosynthesis' });
    const passage = find('[data-original-source]');
    expect(passage.dir).toBe('auto');
    expect(passage.lang).toBe('en');
    expect(find('[data-reader-metadata]').textContent).not.toContain('Arabic');
    const read = find('[data-guide-toggle]');
    const points = () => find('[data-plant-point][aria-pressed="true"]');
    const active = () => [...passage.querySelectorAll('[data-exact-sentence-stop]')].filter(shown);
    expect(passage.textContent).toBe(text);
    expect(active()).toHaveLength(6);
    expect(find('[data-lesson-term]').textContent).toBe('sunlight');
    expect(points().dataset.plantPoint).toBe('light');
    click(read);
    expect(active()).toHaveLength(1);
    click(find('[data-guide-next]'));
    click(find('[data-guide-next]'));
    expect(active()[0].textContent).toContain('carbon dioxide');
    expect(points().dataset.plantPoint).toBe('air');
    click(find('[data-plant-point="water"]'));
    expect(active()[0].querySelector('mark').textContent).toBe('water');
    click(find('[data-plant-point="oxygen"]'));
    expect(active()[0].textContent).toContain('oxygen');
    click(find('[data-plant-find]'));
    expect(document.activeElement).toBe(active()[0]);
    click(find('[data-guide-next]'));
    click(find('[data-guide-next]'));
    expect(document.activeElement).toBe(read);
    expect(active()).toHaveLength(6);
    expect(passage.textContent).toBe(text);
    click(find('[data-original-tools-toggle]'));
    expect(shown(find('[data-diagram-toggle]'))).toBe(true);
    click(find('[data-diagram-toggle]'));
    expect(shown(find('[data-lesson-diagram]'))).toBe(false);
    expect(find('[data-lesson-term]')).toBeNull();
    expect(passage.textContent).toBe(text);
    page.render({ isZenMode: true });
    expect(find('[data-original-source]')).toBe(passage);
    expect(find('[data-lesson-diagram]')).toBeNull();
  });

  it('pins one local word tool, toggles back to reading and removes the shortcut without changing the source', () => {
    const { original } = pair();
    const page = mount({ inLessonMapViewer: true, generatedContent: original, history: [original] });
    const passage = find('[data-original-source]');
    const menu = find('[data-original-tools-toggle]');
    const choose = mode => act(() => {
      const input = find('[data-original-shortcut-picker] select');
      input.value = mode;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(find('[data-original-shortcut]')).toBeNull();
    click(menu);
    choose('define');
    click(menu);
    expect(shown(find('[data-original-shortcut-picker]'))).toBe(false);
    const shortcut = find('[data-original-shortcut="define"]');
    expect(shown(shortcut)).toBe(true);
    expect(localStorage.getItem('alloflow_original_reading_shortcut')).toBe('define');
    click(shortcut);
    expect(page.props.setInteractionMode).toHaveBeenCalledWith('define');
    page.render({ interactionMode: 'define' });
    expect(shortcut.getAttribute('aria-pressed')).toBe('true');
    click(shortcut);
    expect(page.props.setInteractionMode).toHaveBeenCalledWith('read');
    page.render({ interactionMode: 'read' });
    click(menu);
    choose('display');
    click(menu);
    const displayPin = find('[data-original-shortcut="display"]');
    click(displayPin);
    const width = find('[data-reader-display-panel] input');
    expect(shown(width)).toBe(true);
    act(() => width.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
    expect(document.activeElement).toBe(displayPin);
    expect(displayPin.getAttribute('aria-expanded')).toBe('false');
    expect(menu.getAttribute('aria-expanded')).toBe('false');
    click(menu);
    choose('');
    expect(localStorage.getItem('alloflow_original_reading_shortcut')).toBeNull();
    expect(find('[data-original-shortcut]')).toBeNull();
    expect(find('[data-original-source]')).toBe(passage);
    expect(passage.textContent).toBe(TEXT);
  });

  it.each([false, true])('puts the exact text before setup and restores tools focus (family = %s)', isParentMode => {
    const { original } = pair();
    const page = mount({ inLessonMapViewer: true, isParentMode, generatedContent: original, history: [original], sourceTopic: 'Plants' });
    const passage = find('[data-original-source]');
    const menu = find('[data-original-tools-toggle]');
    const primary = find('[data-reader-primary-tools]');
    expect(find('[data-original-lesson-heading] h3').textContent).toBe('Plants');
    expect(setup().textContent).toContain(isParentMode ? 'Reading settings' : 'Teacher setup');
    expect(passage.textContent).toBe(TEXT);
    expect(passage.compareDocumentPosition(setup()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(find('[data-reading-version="original"]')).toBeNull();
    expect(shown(find('[data-reader-listen]'))).toBe(true);
    expect(shown(primary)).toBe(false);
    expect(document.getElementById(menu.getAttribute('aria-controls')).contains(primary)).toBe(true);
    act(() => menu.click());
    expect(shown(primary)).toBe(true);
    const focus = find('[data-reader-focus-view]');
    act(() => { focus.focus(); focus.click(); });
    page.render({ isZenMode: true });
    expect(find('[data-original-source]')).toBe(passage);
    page.render({ isZenMode: false });
    expect(find('[data-original-source]')).toBe(passage);
    expect(find('[data-reader-focus-view]')).toBe(focus);
    // JSDOM does not lay out the visible tools toggle.
    const restored = find('[data-original-tools-toggle]');
    expect(restored).toBe(menu);
    expect(shown(restored)).toBe(true);
    restored.getClientRects = () => [restored.getBoundingClientRect()];
    act(() => focus.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
    expect(document.activeElement).toBe(restored);
    expect(shown(primary)).toBe(false);
    expect(passage.textContent).toBe(TEXT);
  });
});

describe('one teacher setup panel', () => {
  it('distinguishes a saved link from an owned capture and routes Original to its verified reading', () => {
    const { original, adapted } = pair();
    delete adapted.sourceSnapshot;
    adapted.instructionalText.sourceArtifactId = original.id;
    adapted.sourceFamilyId = original.sourceFamilyId;
    const onReadOriginal = vi.fn();
    mount({ inLessonMapViewer: true, generatedContent: adapted, history: [adapted, original], onReadOriginal });
    expect(find('[data-teacher-setup-attention]').textContent).toContain('A saved original is linked');
    expect(find('[data-reading-version="both"]').disabled).toBe(false);
    click(find('[data-reading-version="original"]'));
    expect(onReadOriginal).toHaveBeenCalledWith(original);
    click(toggle());
    expect(find('[data-reading-source-review]').textContent).toBe('Compare with original');
    expect(adapted.sourceSnapshot).toBeUndefined();
  });

  it('offers explicit review of repeated IDs without selecting a source or changing the saved adaptation', () => {
    const { adapted } = pair();
    delete adapted.sourceSnapshot;
    adapted.instructionalText.sourceArtifactId = 'linked';
    const a = { id: 'linked', type: 'analysis', title: 'Plants', data: { originalText: 'First saved reading.' } };
    const b = { ...a, data: { originalText: 'Second saved reading.' } };
    const before = JSON.stringify([adapted, a, b]);
    const page = mount({ inLessonMapViewer: true, generatedContent: adapted, history: [a, b, adapted],
      setIsCompareMode: value => page.render({ isCompareMode: value }) });
    expect(find('[data-teacher-setup-attention]').textContent).toContain('More than one source');
    click(toggle());
    expect(find('[data-reading-version="original"]').disabled).toBe(true);
    click(find('[data-reading-source-review]'));
    const choices = find('[data-compare-reading-choice]');
    expect(shown(choices)).toBe(true);
    expect(document.activeElement).toBe(choices);
    expect(choices.options[0].text).toBe('Choose a saved reading');
    expect(new Set([...choices.options].map(option => option.value)).size).toBe(3);
    const source = () => find('[data-compare-version="source"]').textContent;
    expect(source()).not.toContain('saved reading.');
    act(() => { choices.selectedIndex = 2; choices.dispatchEvent(new Event('change', { bubbles: true })); });
    expect(source()).toContain('Second saved reading.');
    page.render({ history: [b, a, adapted] });
    expect(source()).toContain('Second saved reading.');
    page.render({ history: [a, adapted] });
    expect(find('[data-compare-reading-choice]')).toBeNull();
    expect(JSON.stringify([adapted, a, b])).toBe(before);
  });

  it('keeps failed verification and recovery instructions teacher-only', () => {
    const { original } = pair();
    original.data = 'A changed passage.';
    const page = mount({ inLessonMapViewer: true, generatedContent: original, history: [original] });
    expect(find('[data-reading-source-warning]').textContent).toContain('could not be verified');
    expect(find('[data-reading-version="original"]').disabled).toBe(true);
    expect(find('[data-instructional-role]').textContent).toContain('Open the matching reading');
    expect(find('[data-reading-passage]').textContent).toContain(original.data);
    page.render({ isTeacherMode: false, inLessonMapViewer: false });
    expect(find('[data-reading-source-warning]')).toBeNull();
    expect(host.textContent).not.toMatch(/before sharing|could not be verified|This is the original text/);
    expect(find('[data-reading-passage]').textContent).toContain(original.data);
  });

  it('keeps original word help authoring in setup while reading controls stay visible', () => {
    const { original, adapted } = pair();
    original.readingSupports = contract.upsertReadingSupport(original, undefined, { id: 'plants', start: 0, end: 6, quote: 'Plants', text: 'Living things that grow.', origin: 'educator' });
    mount({ generatedContent: original, history: [original, adapted], onGenerateReadingSupports: vi.fn(), onUpdateReadingSupports: vi.fn() });
    expect(expanded()).toBe(false);
    for (const selector of ['[data-original-generate-supports]', '[data-auto-word-supports]', '[data-original-support-editor]']) {
      expect(panel().contains(find(selector)), selector).toBe(true);
      expect(shown(find(selector)), selector).toBe(false);
    }
    for (const selector of ['[data-reader-listen]', '[data-original-support-settings] select', '[data-reading-passage]']) {
      expect(panel().contains(find(selector)), selector).toBe(false);
      expect(shown(find(selector)), selector).toBe(true);
    }
    const editor = find('[data-reading-gloss-editor]');
    const passage = find('[data-reading-passage]');
    click(toggle());
    expect(shown(editor)).toBe(true);
    click(toggle());
    expect(shown(editor)).toBe(false);
    expect(find('[data-reading-gloss-editor]')).toBe(editor);
    expect(find('[data-reading-passage]')).toBe(passage);
  });

  it('starts collapsed for a linked, designated reading and groups its mounted controls', () => {
    mount();
    expect(setup()).not.toBeNull();
    expect(expanded()).toBe(false);
    expect(toggle().getAttribute('aria-controls')).toBe(panel().id);
    expect(panel().hidden).toBe(true);
    expect(panel().style.display).toBe('none');
    for (const selector of ['[data-teacher-editing-tools]', '[data-teacher-review-summary]', '[data-narration-tools]', '[data-instructional-role]', '[data-reader-purpose]']) {
      const control = find(selector);
      expect(control, selector).not.toBeNull();
      expect(panel().contains(control), selector).toBe(true);
      expect(shown(control), selector).toBe(false);
    }
    const summary = find('[data-companion-summary]');
    expect(summary.textContent).toBe('Use alongside the original.');
    expect(panel().contains(summary)).toBe(false);
    expect(shown(summary)).toBe(true);
    const guidance = find('[data-companion-note]');
    expect(panel().contains(guidance)).toBe(true);
    expect(shown(guidance)).toBe(false);
    click(toggle());
    expect(shown(guidance)).toBe(true);
    expect(shown(find('[data-reader-purpose]'))).toBe(true);
  });

  it('opens and closes without remounting controls, and restores focus to its toggle', () => {
    mount();
    const role = find('[data-instructional-role]');
    const narrationToggle = manage();
    click(toggle());
    expect(expanded()).toBe(true);
    expect(panel().hidden).toBe(false);
    expect(shown(role)).toBe(true);
    act(() => narrationToggle.focus());
    click(toggle());
    expect(expanded()).toBe(false);
    expect(find('[data-instructional-role]')).toBe(role);
    expect(manage()).toBe(narrationToggle);
    expect(document.activeElement).toBe(toggle());
    click(toggle());
    expect(manage()).toBe(narrationToggle);
  });

  it.each(['unspecified role', 'missing original'])('opens when the teacher must resolve %s', reason => {
    const { adapted } = pair();
    if (reason === 'unspecified role') adapted.instructionalText.role = 'unspecified';
    else delete adapted.sourceSnapshot;
    mount({ generatedContent: adapted, history: [] });
    expect(expanded()).toBe(true);
    expect(shown(find('[data-instructional-role]'))).toBe(true);
  });

  it('keeps the missing-source warning visible above the Lesson Map passage and lets teachers resolve it', () => {
    const { adapted } = pair();
    delete adapted.sourceSnapshot;
    const { render } = mount({ inLessonMapViewer: true, generatedContent: adapted, history: [] });
    expect(expanded()).toBe(false);
    const warning = find('[data-teacher-setup-attention]');
    expect(shown(warning)).toBe(true);
    expect(warning.textContent).toContain('Original not captured. Check the matching source before sharing.');
    expect(find('[data-reader-passage-actions] [data-reading-versions]')).toBeNull();
    expect(shown(find('[data-reader-listen]'))).toBe(true);
    render({ inLessonMapViewer: false });
    expect(expanded()).toBe(true);
    render({ inLessonMapViewer: true });
    click(toggle());
    expect(shown(find('[data-instructional-role]'))).toBe(true);
    expect(find('[data-reading-version="original"]').disabled).toBe(true);
    click(toggle());
    render({ isTeacherToolbarExpanded: true });
    expect(expanded()).toBe(true);
  });

  it('keeps real version choices available and opens an unconfirmed replacement in the Lesson Map', () => {
    const { original, adapted } = pair();
    const { render } = mount({ inLessonMapViewer: true, generatedContent: adapted, history: [original, adapted] });
    expect(expanded()).toBe(false);
    expect(find('[data-reading-version="original"]').disabled).toBe(false);
    expect(find('[data-reading-version="both"]').disabled).toBe(false);
    const main = { ...adapted, instructionalText: { ...adapted.instructionalText, role: 'primary' } };
    render({ generatedContent: main, history: [original, main] });
    expect(expanded()).toBe(true);
  });

  it('shows the student title once when it is already the opening heading and keeps a distinct title', () => {
    const { adapted } = pair();
    const item = { ...adapted, title: 'Green leaves', data: '## Green leaves\n\n' + TEXT };
    const { render } = mount({ isTeacherMode: false, generatedContent: item, history: [item] });
    expect(find('[data-reader-metadata] h4')).toBeNull();
    expect(find('[data-reading-passage]').textContent).toContain('Green leaves');
    render({ generatedContent: { ...item, title: 'A plant study' } });
    expect(find('[data-reader-metadata] h4').textContent).toBe('A plant study');
  });

  it.each([{ isTeacherMode: false }, { isStudentPreview: true }])('omits setup for %j', extra => {
    mount(extra);
    expect(setup()).toBeNull();
    expect(toggle()).toBeNull();
  });

  it('keeps setup mounted but inaccessible in Focus view', () => {
    mount({ isZenMode: true });
    expect(setup()).not.toBeNull();
    expect(setup().hidden).toBe(true);
    expect(setup().style.display).toBe('none');
    expect(shown(toggle())).toBe(false);
  });

  it('resets a manually opened panel when moving to another linked reading', () => {
    const view = mount(); click(toggle());
    const next = pair('second-reading');
    view.render({ generatedContent: next.adapted, history: [next.original, next.adapted] });
    expect(expanded()).toBe(false);
    expect(panel().hidden).toBe(true);
  });

  it('keeps changed-text attention visible in the collapsed toggle', () => {
    const view = mount();
    view.render({ generatedContent: { ...view.props.generatedContent, data: TEXT + ' Leaves capture sunlight.' } });
    if (expanded()) click(toggle());
    expect(expanded()).toBe(false);
    expect(toggle().textContent).toContain('Text changed');
    expect(shown(toggle())).toBe(true);
    expect(find('[data-review-state="text"]').getAttribute('data-review-tone')).toBe('attention');
  });
});

describe('narration access across the setup boundary', () => {
  it('opens the parent when Manage narration is activated programmatically', () => {
    mount();
    expect(expanded()).toBe(false);
    // Recovery paths can activate this mounted control while setup is closed.
    click(manage());
    expect(expanded()).toBe(true);
    expect(manage().getAttribute('aria-expanded')).toBe('true');
    expect(shown(narration())).toBe(true);
  });

  it('cancels a pending microphone request when setup is collapsed', async () => {
    let resolveMic;
    const stop = vi.fn();
    window.__alloStoreRecordedSentenceAudio = vi.fn(async () => true);
    vi.stubGlobal('MediaRecorder', class { static isTypeSupported() { return true; } });
    Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: { getUserMedia: vi.fn(() => new Promise(resolve => { resolveMic = resolve; })) } });
    mount(); click(toggle()); click(manage());
    // 7a763f7390: labels go through _simplifiedSafeT, which treats a key echoed back by t() as missing and uses the
    // English fallback, so this key-echo t() yields "Record".
    await act(async () => narration().querySelector('button[aria-label="Record 1"]').click());
    expect(resolveMic).toBeTypeOf('function');
    click(toggle());
    expect(expanded()).toBe(false);
    expect(manage().getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(toggle());
    await act(async () => resolveMic({ getTracks: () => [{ stop }] }));
    expect(stop).toHaveBeenCalled();
    expect(window.__alloStoreRecordedSentenceAudio).not.toHaveBeenCalled();
  });

  it('expands setup before focusing a failed narration sentence', async () => {
    window.__alloGetReadAloudAudioSummary = () => ({ total: 2, ready: 0, stale: 0, corrupt: 0, missing: 2 });
    window.__alloPrepareReadAloud = vi.fn(async () => ({ remaining: 2, failures: [{ index: 1, text: 'Roots take in water.', code: 'human-recording-protected', action: 'review-recording' }] }));
    mount();
    if (!expanded()) click(toggle());
    await act(async () => find('[data-review-action="audio"]').click());
    const recovery = find('[data-audio-recovery-index="1"] button');
    expect(recovery).not.toBeNull();
    click(toggle());
    expect(expanded()).toBe(false);
    // The recovery action remains mounted; its handler must reveal the new target.
    click(recovery);
    expect(expanded()).toBe(true);
    expect(shown(narration())).toBe(true);
    expect(document.activeElement.closest('[data-audio-sentence-index]')?.getAttribute('data-audio-sentence-index')).toBe('1');
    expect(shown(document.activeElement)).toBe(true);
  });
});

it('keeps the Focus view control and passage mounted while teacher setup is hidden', () => {
  const view = mount();
  const focus = find('[data-reader-focus-view]');
  const passage = find('[data-reading-passage]');
  const teacherSection = setup();
  expect(panel().contains(focus)).toBe(false);
  act(() => { focus.focus(); focus.click(); });
  expect(view.props.onFocusViewChange).toHaveBeenLastCalledWith(true);
  view.render({ isZenMode: true });
  expect(setup()).toBe(teacherSection);
  expect(shown(setup())).toBe(false);
  expect(find('[data-reader-focus-view]')).toBe(focus);
  expect(find('[data-reading-passage]')).toBe(passage);
  expect(document.activeElement).toBe(focus);
  view.render({ isZenMode: false });
  expect(setup()).toBe(teacherSection);
  expect(shown(setup())).toBe(true);
  expect(find('[data-reader-focus-view]')).toBe(focus);
  expect(find('[data-reading-passage]')).toBe(passage);
  expect(view.props.stopPlayback).not.toHaveBeenCalled();
});
