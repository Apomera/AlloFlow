// Both view, language menu: with no choice made a bilingual adaptation opens in both of its languages, the
// choice is remembered for the next text and visit, and a choice made for one pair still belongs to that pair.
// Same harness as reader_both_languages_listen.test.js; the bilingual splitter is the host's own.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';
const require = createRequire(import.meta.url);
let React, createRoot, act, View, api, pure, phase, root, host, props, getSideBySideContent;
beforeAll(() => {
  React = require(resolve('desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client')));
  act = React.act; global.React = window.React = React; global.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloIcons = new Proxy({}, { get: () => () => null });
  for (const file of ['instructional_context_module.js', 'pure_helpers_module.js', 'phase_n_misc_helpers_module.js']) loadAlloModule(file);
  loadAlloModule(process.env.ALLO_VIEW_CANDIDATE || 'view_simplified_module.js');
  View = window.AlloModules.SimplifiedView; api = window.AlloModules.InstructionalContext;
  pure = window.AlloModules.PureHelpers; phase = window.AlloModules.PhaseNHelpers;
  const hostSource = readFileSync(resolve('AlloFlowANTI.txt'), 'utf8');
  const start = hostSource.indexOf('const getSideBySideContent = (text) => {');
  expect(start, 'host bilingual splitter not found').toBeGreaterThan(-1);
  getSideBySideContent = new Function(hostSource.slice(start, indexOfOrThrow(hostSource, 'const pcmToWav = ', { from: start })) + '\nreturn getSideBySideContent;')();
});
afterEach(() => { if (root) act(() => root.unmount()); host?.remove(); root = null; host = null; localStorage.clear(); vi.restoreAllMocks(); });

const KEY = 'alloflow_reading_compare_language';
const TEXTS = {
  plants: { source: 'Plants need sunlight to grow. Roots take up water from the soil.', spanish: 'Las plantas necesitan luz para crecer. Las raíces toman agua del suelo.', english: 'Plants need light to grow. Roots take water from the soil.' },
  rivers: { source: 'Rivers carry fresh water to the sea. Rain fills them each spring.', spanish: 'Los ríos llevan agua dulce al mar. La lluvia los llena cada primavera.', english: 'Rivers take fresh water to the sea. Rain fills them every spring.' },
};
function pair(name, bilingual = true) {
  const text = TEXTS[name];
  const original = api.createSupportedReading(text.source, { id: name + '-original', sourceFamilyId: name, config: { language: 'English' } });
  const adapted = { id: name + '-adapted', type: 'simplified', data: bilingual ? text.spanish + '\n\n--- ENGLISH TRANSLATION ---\n\n' + text.english : text.spanish,
    sourceSnapshot: original.sourceSnapshot, sourceFamilyId: name, instructionalText: { form: 'adapted', role: 'supplemental' }, config: { language: 'Spanish' } };
  return { generatedContent: adapted, history: [original, adapted] };
}
function mount(extra = {}) {
  const noop = () => {}, split = text => pure.splitTextToSentences(text, {});
  props = { ComplexityGauge: () => null, t: key => key, ...pair('plants'), isTeacherMode: false, isZenMode: false,
    isCompareMode: true, isEditingLeveledText: false, interactionMode: 'read', readingLearnerKey: 'student', leveledTextLanguage: 'Spanish', selectedVoice: 'Kore', voiceSpeed: 1,
    textEditorRef: React.createRef(), splitTextToSentences: split, getSideBySideContent, cursorStyles: {}, getContentDirection: () => 'ltr', isRtlLang: () => false,
    renderFormattedText: text => text, formatInteractiveText: (text, cloze) => phase.formatInteractiveText(text, cloze, false, { highlightGlossaryTerms: value => value, latestGlossary: [], MathSymbol: () => null }),
    SourceReferencesPanel: () => null, playbackState: { currentIdx: -1 }, highlightGlossaryTerms: text => text, latestGlossary: [], setFocusedParagraphIndex: noop,
    onReadOriginal: vi.fn(), onOpenReadingArtifact: vi.fn(), setIsCompareMode: vi.fn(), setInteractionMode: vi.fn(), setReadingTheme: vi.fn(),
    handleSpeak: vi.fn(), stopPlayback: vi.fn(), closeDefinition: noop, closePhonics: noop, closeRevision: noop, setGeneratedContent: noop, setHistory: noop, ...extra };
  host = document.createElement('div'); document.body.append(host); root = createRoot(host);
  act(() => root.render(React.createElement(View, props)));
}
const rerender = extra => { Object.assign(props, extra); act(() => root.render(React.createElement(View, props))); };
const remount = extra => { act(() => root.unmount()); host.remove(); mount(extra); };
const languageChoice = () => Array.from(host.querySelectorAll('select')).find(select => select.querySelector('option[value="both"]'));
const choose = value => act(() => { const select = languageChoice(); select.value = value; select.dispatchEvent(new Event('change', { bubbles: true })); });
const panes = () => Array.from(host.querySelectorAll('[data-compare-version]')).map(pane => pane.getAttribute('data-compare-version'));
const paneText = name => host.querySelector('[data-compare-version="' + name + '"]').textContent;

describe('Both view: which languages a bilingual adaptation opens in', () => {
  it('opens in both languages when no choice has been made', () => {
    mount();
    expect(languageChoice().value).toBe('both');
    expect(panes()).toEqual(['source', 'adapted', 'translation']);
    expect(paneText('adapted')).toContain('Las plantas necesitan luz');
    expect(paneText('adapted')).not.toContain('Plants need light');
    expect(paneText('translation')).toContain('Plants need light to grow.');
    // Nothing is stored until someone chooses.
    expect(localStorage.getItem(KEY)).toBeNull();
  });

  it('leaves a one-language adaptation as two panes with no language menu', () => {
    mount(pair('plants', false));
    expect(panes()).toEqual(['source', 'adapted']);
    expect(languageChoice()).toBeUndefined();
    expect(paneText('adapted')).toContain('Las plantas necesitan luz');
  });

  it('remembers the choice for the next text and the next visit', () => {
    mount();
    choose('english');
    expect(localStorage.getItem(KEY)).toBe('english');
    expect(panes()).toEqual(['source', 'adapted']);
    expect(paneText('adapted')).toContain('Plants need light to grow.');
    // A different text, in a newly opened reader.
    remount(pair('rivers'));
    expect(languageChoice().value).toBe('english');
    expect(panes()).toEqual(['source', 'adapted']);
    expect(paneText('adapted')).toContain('Rivers take fresh water to the sea.');
    expect(paneText('adapted')).not.toContain('Los ríos');
  });

  it('keeps a choice made for one pair with that pair', () => {
    mount();
    choose('english');
    rerender(pair('rivers'));
    expect(languageChoice().value).toBe('english');
    choose('adapted');
    expect(paneText('adapted')).toContain('Los ríos llevan agua dulce');
    rerender(pair('plants'));
    expect(languageChoice().value).toBe('english');
    expect(paneText('adapted')).toContain('Plants need light to grow.');
    // The most recent choice is the one a new text starts from.
    expect(localStorage.getItem(KEY)).toBe('adapted');
  });

  it('still honours "match the source language" when that is the remembered choice', () => {
    localStorage.setItem(KEY, 'auto');
    mount();
    expect(languageChoice().value).toBe('auto');
    expect(panes()).toEqual(['source', 'adapted']);
    // The original is English, so the adapted pane shows the English translation.
    expect(paneText('adapted')).toContain('Plants need light to grow.');
  });

  it('ignores a stored value it does not know', () => {
    localStorage.setItem(KEY, 'klingon');
    mount();
    expect(languageChoice().value).toBe('both');
    expect(panes()).toEqual(['source', 'adapted', 'translation']);
  });

  it('does not store a choice made inside a student preview', () => {
    mount({ isStudentPreview: true });
    choose('english');
    expect(languageChoice().value).toBe('english');
    expect(localStorage.getItem(KEY)).toBeNull();
  });

  it('still works when storage is unavailable', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked'); });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked'); });
    mount();
    expect(languageChoice().value).toBe('both');
    choose('adapted');
    expect(languageChoice().value).toBe('adapted');
    expect(panes()).toEqual(['source', 'adapted']);
  });
});
