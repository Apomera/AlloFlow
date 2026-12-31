// Exercises the delivered views with a synchronous module gate. Passage generation,
// dictation, the document library and all text in these tests are synthetic.
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const { act, createElement: h, useState } = React;
const t = key => key;
const find = selector => host.querySelector(selector);
const click = node => act(() => node.click());
const enter = (node, value) => act(() => {
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(node), 'value').set.call(node, value);
  node.dispatchEvent(new Event(node.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
});
let host, root, Review, pure;

beforeAll(() => {
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule(process.env.ALLO_COMPARE_CANDIDATE || 'view_misc_panels_module.js');
  loadAlloModule('view_lesson_map_module.js');
  Review = window.AlloModules.TextChangeReview;
  pure = window.AlloModules.PureHelpers;
});
beforeEach(() => {
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  window.AlloModules.PureHelpers = pure;
  vi.unstubAllGlobals();
});

describe('shared text review', () => {
  const render = rows => act(() => root.render(h(Review, { t, rows })));
  const side = (id, name) => find('[data-text-change-row="' + id + '"] [data-change-side="' + name + '"] [data-change-text]');

  it('highlights edited words without rewriting spaces, RTL text, literal markup or paragraph breaks', () => {
    expect(typeof Review).toBe('function');
    expect(typeof Review.Dialog).toBe('function');
    const before = '  نصّ\tقديم  هنا\n\n<img src=x>  ';
    const after = '  نصّ\tجديد  هنا\n\n<img src=x>  ';
    render([{ id: 'reading', label: 'Reading', before, after }]);
    const old = side('reading', 'before'), next = side('reading', 'after');
    expect(old.textContent).toBe(before);
    expect(next.textContent).toBe(after);
    expect(old.querySelector('del').textContent).toBe('قديم');
    expect(next.querySelector('ins').textContent).toBe('جديد');
    for (const text of [old, next]) {
      expect(text.getAttribute('dir')).toBe('auto');
      expect(text.style.whiteSpace).toBe('pre-wrap');
    }
    expect(find('img, button, textarea')).toBeNull();
  });

  it('distinguishes whitespace edits from empty and unchanged fields', () => {
    render([
      { id: 'spacing', before: 'A B', after: ' A\n  B\t' },
      { id: 'removed', before: 'An explanation.', after: null },
      { id: 'added', after: 'A new explanation.' },
      { id: 'same', before: 'C', after: 'C' },
    ]);
    expect(side('spacing', 'before').textContent).toBe('A B');
    expect(side('spacing', 'after').textContent).toBe(' A\n  B\t');
    expect(host.textContent).toContain('Only spacing or line breaks changed.');
    expect(side('removed', 'before').querySelector('del').textContent).toBe('An explanation.');
    expect(side('removed', 'after').querySelector('em').textContent).toBe('No text');
    expect(side('added', 'before').querySelector('em').textContent).toBe('No text');
    expect(side('added', 'after').querySelector('ins').textContent).toBe('A new explanation.');
    expect(side('same', 'before')).toBeNull();
    render([{ id: 'same', before: 'C', after: 'C' }, null]);
    expect(host.textContent).toContain('The text is unchanged.');
    expect(find('ins, del, [data-text-change-row]')).toBeNull();
  });

  it('keeps far apart edits paired, then expands to the exact original and proposal', () => {
    const same = 'The tiny willow tree. '.repeat(28);
    const old = same + 'old ' + same + 'damp ' + same;
    const next = same + 'new ' + same + 'wet ' + same;
    render([{ id: 'reading', before: old, after: next }]);
    const button = find('[data-change-expand]');
    expect(button.textContent).toBe('Show full text');
    expect(button.getAttribute('aria-expanded')).toBe('false');
    const pairs = Array.from(host.querySelectorAll('[data-change-pair]'));
    expect(pairs).toHaveLength(2);
    expect(pairs.map(pair => Array.from(pair.querySelectorAll('del, ins'), node => node.textContent)))
      .toEqual([['old', 'new'], ['damp', 'wet']]);
    for (const pair of pairs) {
      expect(pair.querySelectorAll('[data-change-side]')).toHaveLength(2);
      expect(pair.textContent.length).toBeLessThan(360);
    }
    click(button);
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(side('reading', 'before').textContent).toBe(old);
    expect(side('reading', 'after').textContent).toBe(next);
    expect(button.textContent).toBe('Show excerpts');
    click(button);
    expect(host.querySelectorAll('[data-change-pair]')).toHaveLength(2);
    expect(host.querySelectorAll('ins, del')).toHaveLength(4);
  });

  it.each(['insert', 'delete'])('preserves context on the untouched side of a long %s', change => {
    const lead = 'هذه فقرة قصيرة. '.repeat(35) + 'قبل ';
    const tail = 'بعد ' + 'هذه فقرة أخرى. '.repeat(35);
    const extra = '<خطوة>🪴';
    const before = lead + (change === 'delete' ? extra + ' ' : '') + tail;
    const after = lead + (change === 'insert' ? extra + ' ' : '') + tail;
    render([{ id: 'reading', before, after }]);
    for (const name of ['before', 'after']) {
      const excerpt = side('reading', name);
      expect(excerpt.textContent).toContain('قبل');
      expect(excerpt.textContent).toContain('بعد');
      expect(excerpt.textContent.length).toBeLessThan(180);
      expect(excerpt.getAttribute('dir')).toBe('auto');
    }
    expect(find(change === 'insert' ? 'ins' : 'del').textContent).toBe(extra);
    expect(find(change === 'insert' ? 'del' : 'ins')).toBeNull();
    click(find('[data-change-expand]'));
    expect(side('reading', 'before').textContent).toBe(before);
    expect(side('reading', 'after').textContent).toBe(after);
  });

  it('never shortens a changed line break or the only differing whitespace', () => {
    const lead = 'Every plant needs water. '.repeat(45);
    const tail = 'Light is necessary. '.repeat(45);
    const before = lead + 'First. Second. ' + tail;
    const after = lead + 'First.\n\nSecond. ' + tail;
    render([{ id: 'layout', before, after }]);
    expect(host.textContent).toContain('Only spacing or line breaks changed.');
    expect(side('layout', 'before').textContent).toContain('First. Second.');
    expect(side('layout', 'after').textContent).toContain('First.\n\nSecond.');
    click(find('[data-change-expand]'));
    expect(side('layout', 'after').textContent).toBe(after);
  });

  it('never hides new text when the whole passage was replaced or highlighting is unavailable', () => {
    const old = 'Imagine a tree. '.repeat(60);
    const next = 'Visit our forest. '.repeat(60);
    render([{ id: 'reading', before: old, after: next }]);
    expect(find('[data-change-expand]')).toBeNull();
    expect(side('reading', 'before').textContent).toBe(old);
    expect(side('reading', 'after').textContent).toBe(next);
    click(find('[data-change-jump="after"]'));
    expect(document.activeElement).toBe(side('reading', 'after').parentElement);
    click(find('[data-change-jump="before"]'));
    expect(document.activeElement).toBe(side('reading', 'before').parentElement);
    window.AlloModules.PureHelpers = undefined;
    render([{ id: 'reading', before: old, after: old + 'End.' }]);
    expect(find('[data-change-expand]')).toBeNull();
    expect(side('reading', 'after').textContent).toBe(old + 'End.');
  });

  it.each([
    ['absent', undefined],
    ['throwing', () => { throw Error('unavailable'); }],
    ['not an array', () => 'A'],
    ['null token', () => [null]],
    ['invalid value', () => [{ type: 'same', value: {} }]],
    ['unknown type', () => [
      { type: 'unknown', value: 'A' },
      { type: 'del', value: '<script>old</script>' }, { type: 'add', value: '<b>new</b>' },
    ]],
    ['incomplete prefix', () => [{ type: 'same', value: 'A' }]],
  ])('shows exact, inert full values when the diff helper fails (%s)', (_, diffWords) => {
    window.AlloModules.PureHelpers = diffWords ? { diffWords } : undefined;
    const before = '  A <script>old</script>\n', after = '  A <b>new</b>\t';
    render([{ id: 'field', before, after }]);
    expect(side('field', 'before').querySelector('del').textContent).toBe(before);
    expect(side('field', 'after').querySelector('ins').textContent).toBe(after);
    expect(find('b, script')).toBeNull();
  });
});

describe('Lesson Map with the full source writer', () => {
  it('sends the selected source-only grade and retained customization through the shared research panel', async () => {
    localStorage.removeItem('alloflow_lesson_map_work_draft');
    localStorage.removeItem('alloflow_lesson_map_pack_run');
    vi.stubGlobal('AlloOwnSources', { listSources: async () => [], acceptAttribute: () => '.txt,.pdf' });
    vi.stubGlobal('AlloDictationButton', ({ language, onTranscript }) =>
      h('button', { type: 'button', 'data-test-dictate': language, onClick: () => onTranscript('Miniatures') }, 'Dictate'));
    const handleGenerateSource = vi.fn(async () => ({}));
    const setGradeLevel = vi.fn();
    const Gate = vi.fn(({ moduleKey, children }) => children(window.AlloModules[moduleKey]));
    function Host() {
      const [sourceTopic, setSourceTopic] = useState('');
      const [sourceLength, setSourceLength] = useState('250');
      const [sourceTone, setSourceTone] = useState('Informative');
      const [sourceLevel, setSourceLevel] = useState('8th Grade');
      const [includeSourceCitations, setIncludeSourceCitations] = useState(false);
      const [sourceVocabulary, setSourceVocabulary] = useState('');
      const [sourceCustomInstructions, setSourceCustomInstructions] = useState('');
      const [standardInputValue, setStandardInputValue] = useState('');
      const [targetStandards, setTargetStandards] = useState([]);
      return h(window.AlloModules.LessonMapView, {
        t, aiTextAvailable: true, inputText: '', gradeLevel: '8th Grade', setGradeLevel, leveledTextLanguage: 'English',
        sourceTopic, setSourceTopic, sourceLength, setSourceLength, sourceTone, setSourceTone,
        includeSourceCitations, setIncludeSourceCitations, handleGenerateSource,
        sourceWriter: {
          Gate, sourceLevel, setSourceLevel, sourceVocabulary, setSourceVocabulary, sourceCustomInstructions, setSourceCustomInstructions,
          standardMode: 'manual', standardInputValue, setStandardInputValue, targetStandards, setTargetStandards,
          handleAddStandard: () => { setTargetStandards(prev => [...prev, standardInputValue]); setStandardInputValue(''); },
        },
      });
    }
    act(() => root.render(h(Host)));
    click(find('[data-lesson-map-branch="lesson"]'));
    await act(async () => { find('[data-lesson-map-source="write_ai"]').click(); });
    expect(Gate.mock.lastCall[0]).toMatchObject({ moduleKey: 'SourceGenPanel', loaderName: '__alloLazyMiscPanels', size: 'inline' });
    const form = find('[data-lesson-map-write-ai]');
    const go = form.querySelector('[data-lesson-map-write-ai-go]');
    const more = form.querySelector('[data-lesson-map-more-settings="writer"]');
    const options = form.querySelector('[data-lesson-map-settings="writer"]');
    expect(go.disabled).toBe(true);
    expect(more.getAttribute('aria-controls')).toBe(options.id);
    expect(more.getAttribute('aria-expanded')).toBe('false');
    expect(options.hidden).toBe(true);
    click(form.querySelector('[data-test-dictate="English"]'));
    expect(form.querySelector('input[type="text"]').value).toBe('Miniatures');
    click(form.querySelector('[data-lesson-map-source-length-preset="1200"]'));
    enter(form.querySelector('[data-lesson-map-source-tone]'), 'Narrative');
    click(more);
    expect(more.getAttribute('aria-expanded')).toBe('true');
    expect(options.hidden).toBe(false);
    const vocab = options.querySelector('[data-help-key="source_settings_vocab"]');
    const instructions = options.querySelector('[data-help-key="source_settings_instructions"] textarea');
    enter(vocab, 'scale, portrait');
    enter(instructions, 'Start with a question.\nUse two examples.');
    const standards = options.querySelector('[data-help-key="source_settings_standards"]');
    click(standards.querySelector('summary'));
    enter(standards.querySelector('input'), 'RI.5.1');
    click(standards.querySelector('button[aria-label="common.add"]'));
    expect(standards.textContent).toContain('RI.5.1');
    click(options.querySelector('input[type="checkbox"]'));
    enter(form.querySelector('[data-lesson-map-write-ai-grade-select]'), '5th Grade');
    expect(form.querySelector('[data-lesson-map-write-ai-grade-select]').value).toBe('5th Grade');
    expect(setGradeLevel).not.toHaveBeenCalled();
    click(more);
    expect(options.hidden).toBe(true);
    click(more);
    expect(options.querySelector('[data-help-key="source_settings_vocab"]').value).toBe('scale, portrait');
    click(more);

    // Use the same dialog as the full workflow, including mixed sources and the optional review switches.
    const research = form.querySelector('[data-lesson-map-research-toggle]');
    click(research.querySelector('[data-help-key="source_research_settings_btn"]'));
    const dialog = document.querySelector('[role="dialog"][aria-label="Research settings"]');
    const modes = [...dialog.querySelectorAll('[name="source-research-mode"]')];
    expect(modes.map(input => input.value)).toEqual(['off', 'web', 'sources', 'combined']);
    click(modes.find(input => input.value === 'combined'));
    enter(dialog.querySelector('#source-research-urls'), 'https://example.org/art');
    expect(dialog.querySelector('#documentsOnly')).toBeTruthy();
    expect(dialog.textContent).toContain('Review sources before writing');
    click([...dialog.querySelectorAll('button')].find(btn => btn.textContent === 'Apply settings'));
    expect(research.querySelector('[data-research-summary]').textContent).toContain('Web and my sources');
    expect(form.querySelectorAll('[data-lesson-map-write-ai-go]')).toHaveLength(1);
    expect(go.disabled).toBe(false);
    expect(handleGenerateSource).not.toHaveBeenCalled();
    await act(async () => { go.click(); });
    expect(handleGenerateSource).toHaveBeenCalledTimes(1);
    expect(handleGenerateSource).toHaveBeenCalledWith(expect.objectContaining({
      topic: 'Miniatures', grade: '5th Grade', length: '1200', tone: 'Narrative',
      vocabulary: 'scale, portrait', standards: 'RI.5.1', customInstructions: 'Start with a question.\nUse two examples.',
      includeCitations: true, researchConfig: expect.objectContaining({
        enabled: true, mode: 'combined', urls: ['https://example.org/art'], reviewBeforeWriting: false,
      }),
    }), false);
  });
});

describe('Lesson Map passage replacement', () => {
  it('compares the latest draft, keeps it on cancel and offers undo only until a newer edit', async () => {
    localStorage.clear();
    const before = 'My original lesson passage has a few ideas about building miniatures. '.repeat(5);
    const edited = before + 'I revised it while the writer was working.';
    const after = 'A model maker measures a small house.\n\nNext they cut the walls. '.repeat(6);
    const Gate = ({ moduleKey, children }) => children(window.AlloModules[moduleKey]);
    let publish, change, current;
    function Host() {
      const [inputText, setInputText] = useState(before);
      const [sourceReplacement, setSourceReplacement] = useState(null);
      change = setInputText;
      current = inputText;
      publish = () => setSourceReplacement({ previous: before, status: 'review', reason: 'edited', text: after });
      return h(window.AlloModules.LessonMapView, {
        t, aiTextAvailable: true, inputText, setInputText, gradeLevel: '5th Grade',
        leveledTextLanguage: 'English', sourceWriter: { Gate, sourceLevel: '5th Grade', sourceReplacement, setSourceReplacement },
      });
    }
    act(() => root.render(h(Host)));
    if (find('[data-lesson-map-branch="lesson"]')) click(find('[data-lesson-map-branch="lesson"]'));
    act(() => { change(edited); publish(); });
    const side = id => find('[data-text-change-row="passage"] [data-change-side="' + id + '"] [data-change-text]').textContent;
    expect(side('before')).toBe(edited);
    expect(side('after')).toBe(after);
    expect(current).toBe(edited);
    click(find('[data-lesson-map-keep-passage]'));
    expect(current).toBe(edited);
    expect(find('[data-lesson-map-passage-review]')).toBeNull();
    act(() => publish());
    click(find('[data-lesson-map-apply-passage]'));
    expect(current).toBe(after);
    click(find('[data-lesson-map-undo-passage]'));
    expect(current).toBe(edited);
    click(find('[data-lesson-map-undo-passage]'));
    expect(current).toBe(after);
    act(() => change('A later edit that Undo should never overwrite.'));
    expect(find('[data-lesson-map-undo-passage]')).toBeNull();
  });
});


// The synthetic publisher
// follows the content engine's live-text guard and holds completion until requested.
describe('Lesson Map planned source and queued activities', () => {
  const original = 'In our town, students grow native flowers and vegetables in raised beds.';
  const edited = 'The teacher revised the garden notes while the passage was being written.';
  const proposed = 'A class planted carrots and marigolds, then measured growth over six weeks.';
  const unrelated = 'A different lesson compares the planets and their distances from the Sun.';

  async function startPlan(initial, replaceSource = false) {
    localStorage.removeItem('alloflow_lesson_map_work_draft');
    localStorage.removeItem('alloflow_lesson_map_pack_run');
    const state = {};
    const callGemini = vi.fn(async () => JSON.stringify({
      branch: 'lesson', sourceMode: 'write_ai', topic: 'Town gardens', boxes: ['glossary'],
      replaceSource, summary: 'A passage and glossary about town gardens.',
    }));
    const handleGenerate = vi.fn(async (tool, language, silent, override) => {
      state.builtFrom = override ?? state.text;
    });
    const handleGenerateSource = vi.fn(request => {
      const submitted = state.text;
      state.busy(true);
      return new Promise(resolve => {
        state.cancel = () => { state.busy(false); resolve(); };
        state.finish = () => {
          const previous = state.text;
          const change = { previous, text: proposed, topic: request.topic, at: Date.now() };
          if (previous !== submitted || (previous.trim() && request.replaceConfirmed !== true)) {
            request.onSourceResult({ ...change, status: 'review' });
            state.record({ ...change, status: 'review', reason: previous !== submitted ? 'edited' : 'unconfirmed' });
          } else {
            state.edit(proposed);
            request.onSourceResult({ ...change, status: 'published' });
            state.record(previous ? { ...change, status: 'replaced' } : null);
          }
          state.busy(false);
          resolve();
        };
      });
    });
    // The plan, review buttons and queue use the real LessonMapView.
    // These tests enter through AlloBot, so the compact form need not load.
    const Gate = () => null;
    function Host() {
      const [inputText, setInputText] = useState(initial);
      const [isGeneratingSource, setIsGeneratingSource] = useState(false);
      const [sourceReplacement, setSourceReplacement] = useState(null);
      Object.assign(state, { text: inputText, edit: setInputText, record: setSourceReplacement, busy: setIsGeneratingSource });
      return h(window.AlloModules.LessonMapView, {
        t, inputText, setInputText, isGeneratingSource, aiTextAvailable: true, callGemini, handleGenerate, handleGenerateSource,
        sourceWriter: { Gate, sourceLevel: '5th Grade', sourceReplacement, setSourceReplacement },
      });
    }
    act(() => root.render(h(Host)));
    enter(find('#lesson-map-bot-input'), 'A passage and glossary about town gardens');
    await act(async () => { find('[data-lesson-map-bot-submit]').click(); });
    await act(async () => { find('[data-lesson-map-bot-apply-build]').click(); });
    expect(handleGenerateSource).toHaveBeenCalledTimes(1);
    expect(handleGenerate).not.toHaveBeenCalled();
    return { state, handleGenerate, request: handleGenerateSource.mock.calls[0][0] };
  }

  it('does not authorize replacing a short nonempty draft just because Step 1 calls it incomplete', async () => {
    const draft = 'Garden notes';
    const { state, request, handleGenerate } = await startPlan(draft);
    expect(request.replaceConfirmed).not.toBe(true);
    await act(async () => { state.finish(); });
    expect(state.text).toBe(draft);
    expect(find('[data-lesson-map-apply-passage]')).toBeTruthy();
    expect(handleGenerate).not.toHaveBeenCalled();
  });

  it('does not start a queued activity on a later edit when generation produced nothing', async () => {
    const { state, handleGenerate } = await startPlan('');
    await act(async () => { state.cancel(); });
    act(() => state.edit(unrelated));
    expect(handleGenerate).not.toHaveBeenCalled();
  });

  it('builds an activity from a completed new passage exactly once', async () => {
    const { state, handleGenerate } = await startPlan('');
    await act(async () => { state.finish(); });
    expect(handleGenerate).toHaveBeenCalledTimes(1);
    expect(state.builtFrom).toBe(proposed);
    act(() => state.edit(unrelated));
    expect(handleGenerate).toHaveBeenCalledTimes(1);
  });

  it.each(['keep', 'apply'])('holds the queued glossary for an in-flight edit and respects %s', async decision => {
    const { state, handleGenerate } = await startPlan(original, true);
    act(() => state.edit(edited));
    await act(async () => { state.finish(); });
    expect(state.text).toBe(edited);
    expect(find('[data-lesson-map-passage-review="review"]')).toBeTruthy();
    expect(handleGenerate).not.toHaveBeenCalled();
    await act(async () => { find('[data-lesson-map-' + decision + '-passage]').click(); });
    if (decision === 'apply') {
      expect(state.text).toBe(proposed);
      expect(handleGenerate).toHaveBeenCalledTimes(1);
      expect(handleGenerate.mock.calls[0][0]).toBe('glossary');
      expect(state.builtFrom).toBe(proposed);
    } else {
      expect(state.text).toBe(edited);
      expect(handleGenerate).not.toHaveBeenCalled();
    }
    await act(async () => { state.edit(unrelated); });
    expect(handleGenerate).toHaveBeenCalledTimes(decision === 'apply' ? 1 : 0);
  });
});
