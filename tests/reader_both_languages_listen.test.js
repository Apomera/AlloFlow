// Both view with a bilingual adaptation shown in both languages: the translation pane has its own audio
// controls. It reads through the adapted resource's player, with the same call the adapted pane already makes
// when the translation alone is chosen, and only the pane being read is marked.
// Same harness as reader_both_view_listen_scroll_width.test.js; the bilingual splitter is the host's own.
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

const SOURCE = 'Plants need sunlight to grow. Roots take up water from the soil.\n\nBees carry pollen between flowers.';
const SPANISH = 'Las plantas necesitan luz para crecer. Las raíces toman agua del suelo.\n\nLas abejas llevan polen de flor en flor.';
const ENGLISH = 'Plants need light to grow. Roots take water from the soil.\n\nBees carry pollen from flower to flower.';
const split = text => pure.splitTextToSentences(text, {});
const units = text => text.split(/\n{2,}/).flatMap(split);
function pair() {
  const original = api.createSupportedReading(SOURCE, { id: 'original', sourceFamilyId: 'plants', config: { language: 'English' } });
  const adapted = { id: 'adapted', type: 'simplified', data: SPANISH + '\n\n--- ENGLISH TRANSLATION ---\n\n' + ENGLISH, sourceSnapshot: original.sourceSnapshot, sourceFamilyId: 'plants',
    instructionalText: { form: 'adapted', role: 'supplemental' }, config: { language: 'Spanish' } };
  return { original, adapted };
}
function mount(extra = {}) {
  const { original, adapted } = pair(), noop = () => {};
  props = { ComplexityGauge: () => null, t: key => key, generatedContent: adapted, history: [original, adapted], isTeacherMode: false, isZenMode: false,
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
const find = selector => host.querySelector(selector);
const languageChoice = () => Array.from(host.querySelectorAll('select')).find(select => select.querySelector('option[value="both"]'));
const choose = value => act(() => { const select = languageChoice(); select.value = value; select.dispatchEvent(new Event('change', { bubbles: true })); });
const marked = pane => Array.from(host.querySelectorAll('[data-compare-version="' + pane + '"] mark[data-reading-now]')).map(mark => mark.textContent).join('');

describe('Both view, both languages: listening to the translation pane', () => {
  it('reads the translation as its own sequence through the adapted resource, in its own language', () => {
    mount();
    choose('both');
    expect(find('[data-comparison-listen="translation"]').getAttribute('aria-label')).toBe('Listen: English Translation');
    act(() => find('[data-comparison-listen="translation"]').click());
    const [text, id, start, restart, language] = props.handleSpeak.mock.calls.at(-1);
    expect([id, start, restart, language]).toEqual(['simplified-main', 0, true, 'English']);
    expect(units(text)).toEqual(units(ENGLISH));
    rerender({ isPlaying: true, playingContentId: 'simplified-main', playbackState: { currentIdx: 1, sentences: units(text) } });
    expect(marked('translation')).toBe('Roots take water from the soil.');
    expect(marked('adapted')).toBe('');
    expect(marked('source')).toBe('');
    expect(find('[data-comparison-listen="translation"]').getAttribute('aria-label')).toBe('Stop: English Translation');
    expect(find('[data-comparison-listen="translation"]').textContent).toBe('Stop');
    // The adapted pane shares the player but is not the one playing.
    expect(find('[data-comparison-listen="adapted"]').getAttribute('aria-label')).toBe('Listen here to the adapted text');
    // The same button stops it; it does not start a second read.
    act(() => find('[data-comparison-listen="translation"]').click());
    expect(props.stopPlayback).toHaveBeenCalled();
    expect(props.handleSpeak).toHaveBeenCalledTimes(1);
  });

  it('makes the same call the adapted pane makes when the translation alone is chosen', () => {
    mount();
    choose('english');
    act(() => find('[data-comparison-listen="adapted"]').click());
    const alone = props.handleSpeak.mock.calls.at(-1);
    choose('both');
    act(() => find('[data-comparison-listen="translation"]').click());
    expect(props.handleSpeak.mock.calls.at(-1)).toEqual(alone);
  });

  it('still reads the adapted pane in the adapted language, and marks only that pane', () => {
    mount();
    choose('both');
    act(() => find('[data-comparison-listen="adapted"]').click());
    const [text, id, , , language] = props.handleSpeak.mock.calls.at(-1);
    expect([id, language]).toEqual(['simplified-main', 'Spanish']);
    expect(units(text)).toEqual(units(SPANISH));
    rerender({ isPlaying: true, playingContentId: 'simplified-main', playbackState: { currentIdx: 2, sentences: units(text) } });
    expect(marked('adapted')).toBe('Las abejas llevan polen de flor en flor.');
    expect(marked('translation')).toBe('');
    expect(find('[data-comparison-listen="translation"]').getAttribute('aria-label')).toBe('Listen: English Translation');
  });

  it('starts from a sentence chosen in the translation pane', () => {
    mount();
    choose('both');
    const sentences = Array.from(host.querySelectorAll('[data-compare-version="translation"] [data-exact-sentence]'));
    expect(sentences.length).toBe(units(ENGLISH).length);
    act(() => sentences[2].click());
    const [text, id, start, , language] = props.handleSpeak.mock.calls.at(-1);
    expect([id, start, language]).toEqual(['simplified-main', 2, 'English']);
    expect(units(text)).toEqual(units(ENGLISH));
  });

  it('opens Audio Read-Along on the translation text, in the translation language', () => {
    let overlay = null;
    mount({ KaraokeReaderOverlay: given => { overlay = given; return null; } });
    choose('both');
    expect(find('[data-comparison-karaoke="translation"]').getAttribute('aria-label')).toBe('Audio Read-Along: English Translation');
    act(() => find('[data-comparison-karaoke="translation"]').click());
    expect(overlay).not.toBeNull();
    expect(overlay.text).toBe(ENGLISH);
    expect(overlay.sentenceList).toEqual(units(ENGLISH));
    expect(new Set(overlay.sentenceLanguages)).toEqual(new Set(['en']));
  });

  it('turns the controls off in a student preview, like the other panes', () => {
    mount({ isStudentPreview: true });
    choose('both');
    expect(find('[data-comparison-listen="translation"]').disabled).toBe(true);
    expect(find('[data-comparison-karaoke="translation"]').disabled).toBe(true);
    expect(find('[data-comparison-listen="adapted"]').disabled).toBe(true);
  });
});
