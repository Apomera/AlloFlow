// Two switches that had no working control:
//  1. the translation-beside-text layout of a bilingual reading (ordinary reading view) had no on-screen switch;
//  2. the command "Compare with the original" switched that layout instead of opening the Original | Adapted view.
// The reader, the command context and the command list are the real built modules.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';
const require = createRequire(import.meta.url);
let React, createRoot, act, View, api, pure, phase, root, host, props, getSideBySideContent, buildContext, commands;
beforeAll(() => {
  React = require(resolve('desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client')));
  act = React.act; global.React = window.React = React; global.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloIcons = new Proxy({}, { get: () => () => null });
  for (const file of ['instructional_context_module.js', 'pure_helpers_module.js', 'phase_n_misc_helpers_module.js', 'allo_command_context_module.js', 'allo_commands_module.js']) loadAlloModule(file);
  loadAlloModule(process.env.ALLO_VIEW_CANDIDATE || 'view_simplified_module.js');
  View = window.AlloModules.SimplifiedView; api = window.AlloModules.InstructionalContext;
  pure = window.AlloModules.PureHelpers; phase = window.AlloModules.PhaseNHelpers;
  buildContext = window.AlloModules.AlloCommandContext; commands = window.AlloModules.AlloCommands;
  const hostSource = readFileSync(resolve('AlloFlowANTI.txt'), 'utf8');
  const start = hostSource.indexOf('const getSideBySideContent = (text) => {');
  expect(start, 'host bilingual splitter not found').toBeGreaterThan(-1);
  getSideBySideContent = new Function(hostSource.slice(start, indexOfOrThrow(hostSource, 'const pcmToWav = ', { from: start })) + '\nreturn getSideBySideContent;')();
});
afterEach(() => { if (root) act(() => root.unmount()); host?.remove(); root = null; host = null; document.body.innerHTML = ''; localStorage.clear(); vi.restoreAllMocks(); });

const SOURCE = 'Plants need sunlight to grow. Roots take up water from the soil.\n\nBees carry pollen between flowers.';
const SPANISH = 'Las plantas necesitan luz para crecer. Las raíces toman agua del suelo.\n\nLas abejas llevan polen de flor en flor.';
const ENGLISH = 'Plants need light to grow. Roots take water from the soil.\n\nBees carry pollen from flower to flower.';
function pair(bilingual = true, withOriginal = true) {
  const original = api.createSupportedReading(SOURCE, { id: 'original', sourceFamilyId: 'plants', config: { language: 'English' } });
  const adapted = { id: 'adapted', type: 'simplified', data: bilingual ? SPANISH + '\n\n--- ENGLISH TRANSLATION ---\n\n' + ENGLISH : SPANISH,
    instructionalText: { form: 'adapted', role: 'supplemental' }, config: { language: 'Spanish' } };
  if (withOriginal) Object.assign(adapted, { sourceSnapshot: original.sourceSnapshot, sourceFamilyId: 'plants' });
  return { generatedContent: adapted, history: withOriginal ? [original, adapted] : [adapted] };
}
function mount(extra = {}) {
  const noop = () => {}, split = text => pure.splitTextToSentences(text, {});
  props = { ComplexityGauge: () => null, t: key => key, ...pair(), isTeacherMode: false, isZenMode: false,
    isCompareMode: false, isEditingLeveledText: false, interactionMode: 'read', readingLearnerKey: 'student', leveledTextLanguage: 'Spanish', selectedVoice: 'Kore', voiceSpeed: 1,
    textEditorRef: React.createRef(), splitTextToSentences: split, getSideBySideContent, cursorStyles: {}, getContentDirection: () => 'ltr', isRtlLang: () => false,
    renderFormattedText: text => text, formatInteractiveText: (text, cloze) => phase.formatInteractiveText(text, cloze, false, { highlightGlossaryTerms: value => value, latestGlossary: [], MathSymbol: () => null }),
    SourceReferencesPanel: () => null, playbackState: { currentIdx: -1 }, highlightGlossaryTerms: text => text, latestGlossary: [], setFocusedParagraphIndex: noop,
    onReadOriginal: vi.fn(), onOpenReadingArtifact: vi.fn(), setIsCompareMode: vi.fn(), setInteractionMode: vi.fn(), setReadingTheme: vi.fn(),
    handleSpeak: vi.fn(), stopPlayback: vi.fn(), closeDefinition: noop, closePhonics: noop, closeRevision: noop, setGeneratedContent: noop, setHistory: noop, ...extra };
  host = document.createElement('div'); document.body.append(host); root = createRoot(host);
  act(() => root.render(React.createElement(View, props)));
}
const rerender = extra => { Object.assign(props, extra); act(() => root.render(React.createElement(View, props))); };
const find = selector => host.querySelector(selector);
const columnsSwitch = () => find('[data-reading-translation-columns]');
// Side by side, each language sits in its own bordered card inside a two-column grid; otherwise the
// translation follows the text under its own heading.
const layout = () => {
  const passage = find('[data-reading-passage]');
  return { cards: passage.querySelectorAll('.grid > section[data-reading-language]').length, heading: !!Array.from(passage.querySelectorAll('h2')).find(h => h.textContent === 'English Translation') };
};
function commandContext() {
  return buildContext({ __live: {}, _alloCmdCtxRef: { current: null }, _contextualSuggestionRef: { current: null }, _alloStudentSafeResources: () => [], _alloIsStudentSafeResource: () => true, _alloVoiceInputAvailable: () => false,
    studentProjectSettings: {}, isTeacherMode: true, t: () => '', activeSidebarTab: 'create', activeView: 'simplified', inputText: '', hasSourceOrAnalysis: true, addToast: vi.fn(),
    generatedContent: props ? props.generatedContent : { type: 'simplified' }, setIsSideBySide: vi.fn() });
}

describe('Bilingual reading: translation beside the text', () => {
  it('has an on-screen switch that puts the translation beside the text and back', () => {
    mount();
    expect(columnsSwitch().textContent).toBe('Spanish + English side by side');
    expect(columnsSwitch().getAttribute('title')).toBe('Toggle Side-by-Side Translation View');
    expect(columnsSwitch().getAttribute('aria-pressed')).toBe('false');
    expect(layout()).toEqual({ cards: 0, heading: true });
    act(() => columnsSwitch().click());
    expect(columnsSwitch().getAttribute('aria-pressed')).toBe('true');
    // Two paragraphs in each language: four cards, Spanish and English alternating.
    expect(layout()).toEqual({ cards: 4, heading: false });
    const cards = Array.from(find('[data-reading-passage]').querySelectorAll('.grid > section[data-reading-language]'));
    expect(cards.map(card => card.getAttribute('data-reading-language'))).toEqual(['Spanish', 'English', 'Spanish', 'English']);
    expect(cards[0].textContent).toContain('Las plantas necesitan luz');
    expect(cards[1].textContent).toContain('Plants need light to grow.');
    act(() => columnsSwitch().click());
    expect(columnsSwitch().getAttribute('aria-pressed')).toBe('false');
    expect(layout()).toEqual({ cards: 0, heading: true });
  });

  it('marks off the translation with a labelled section below the text', () => {
    mount();
    const sections = find('[data-reading-passage]').querySelectorAll('[data-reading-translation-section]');
    expect(sections).toHaveLength(1);
    expect(sections[0].getAttribute('data-reading-language')).toBe('English');
    expect(sections[0].querySelector('h2[data-reading-translation-heading]').textContent).toBe('English Translation');
    expect(sections[0].textContent).toContain('Plants need light to grow.');
    expect(sections[0].textContent).not.toContain('Las plantas');
    act(() => columnsSwitch().click());
    expect(find('[data-reading-translation-section]')).toBeNull();
  });

  it('is not offered for a one-language reading', () => {
    mount(pair(false));
    expect(columnsSwitch()).toBeNull();
  });

  it('starts from the host setting, and the host setting wins whenever it changes', () => {
    mount({ isSideBySide: true });
    expect(columnsSwitch().getAttribute('aria-pressed')).toBe('true');
    expect(layout().cards).toBe(4);
    act(() => columnsSwitch().click());
    expect(layout().cards).toBe(0);
    // The host turns it off and on again (for example by voice): the reader follows.
    rerender({ isSideBySide: false });
    expect(layout().cards).toBe(0);
    rerender({ isSideBySide: true });
    expect(columnsSwitch().getAttribute('aria-pressed')).toBe('true');
    expect(layout().cards).toBe(4);
  });

  it('hands the change to the host when the host supplies a setter', () => {
    const setIsSideBySide = vi.fn();
    mount({ isSideBySide: false, setIsSideBySide });
    act(() => columnsSwitch().click());
    expect(setIsSideBySide).toHaveBeenCalledExactlyOnceWith(true);
    // The host owns the setting, so nothing changes until it says so.
    expect(layout().cards).toBe(0);
    rerender({ isSideBySide: true });
    expect(layout().cards).toBe(4);
    act(() => columnsSwitch().click());
    expect(setIsSideBySide).toHaveBeenLastCalledWith(false);
  });
});

describe('"Compare with the original" command', () => {
  const run = ctx => commands.runCommandById({ t: (key, fallback) => fallback || key, isTeacherMode: true, contentLoaded: true, contentIsSimplified: true, ...ctx }, 'toggle_side_by_side', {}, {});

  it('opens the Original | Adapted view through the reader\'s own switch', () => {
    mount();
    const ctx = commandContext();
    expect(ctx.compareWithOriginal()).toBe('on');
    expect(props.onOpenReadingArtifact).toHaveBeenCalledOnce();
    const [item, compare] = props.onOpenReadingArtifact.mock.calls[0];
    expect([item.id, compare]).toEqual(['adapted', true]);
    // The translation layout is a different setting and is left alone.
    expect(columnsSwitch().getAttribute('aria-pressed')).toBe('false');
  });

  it('goes back to the adapted text when the comparison is already open', () => {
    mount({ isCompareMode: true });
    expect(commandContext().compareWithOriginal()).toBe('off');
    const [item, compare] = props.onOpenReadingArtifact.mock.calls[0];
    expect([item.id, compare]).toEqual(['adapted', false]);
  });

  it('omits unavailable student versions and reports the missing source to the compare command', () => {
    mount(pair(true, false));
    expect(find('[data-reading-versions]')).toBeNull();
    expect(columnsSwitch()).not.toBeNull();
    expect(commandContext().compareWithOriginal()).toBe('unavailable');
    expect(props.onOpenReadingArtifact).not.toHaveBeenCalled();
    expect(props.setIsCompareMode).not.toHaveBeenCalled();
  });

  it('reports unavailable when no reader is on screen', () => {
    props = null;
    expect(commandContext().compareWithOriginal()).toBe('unavailable');
  });

  it('runs the comparison, not the translation layout, from the command list', () => {
    const compareWithOriginal = vi.fn(() => 'on'), toggleSideBySide = vi.fn();
    const result = run({ compareWithOriginal, toggleSideBySide });
    expect(result.handled).toBe(true);
    expect(compareWithOriginal).toHaveBeenCalledOnce();
    expect(toggleSideBySide).not.toHaveBeenCalled();
    expect(result.narration).toBe('Side-by-side comparison toggled.');
    expect(result.ok).not.toBe(false);
  });

  it('reports a failed step when there is nothing to compare', () => {
    const result = run({ compareWithOriginal: () => 'unavailable', toggleSideBySide: vi.fn() });
    expect(result.handled).toBe(true);
    expect(result.ok).toBe(false);
    expect(result.narration).toBe('This command is not available in the current context.');
  });

  it('still works with an older command context that has only the layout switch', () => {
    const toggleSideBySide = vi.fn();
    const result = run({ toggleSideBySide });
    expect(result.handled).toBe(true);
    expect(toggleSideBySide).toHaveBeenCalledOnce();
  });

  it('end to end: the command from the list presses the real reader\'s switch', () => {
    mount();
    const result = run(commandContext());
    expect(result.ok).not.toBe(false);
    expect(props.onOpenReadingArtifact.mock.calls[0][1]).toBe(true);
  });
});
