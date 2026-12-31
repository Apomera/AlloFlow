import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const passage = 'Wind carries pollen between flowers. Bees also carry pollen when they gather nectar.';
let React, act, createRoot, host, root;

beforeAll(() => {
  React = require(resolve('desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client')));
  act = React.act;
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule('view_lesson_map_module.js');
  loadAlloModule('quiz_mode_strategies.js');
  loadAlloModule('view_sidebar_panels_module.js');
  loadAlloModule('view_sidebar_practice_module.js');
  loadAlloModule('memory_aid_module.js');
});

afterEach(() => {
  if (root) act(() => root.unmount());
  host?.remove();
  root = host = null;
});

function mount(overrides = {}) {
  localStorage.removeItem('alloflow_lesson_map_work_draft');
  localStorage.removeItem('alloflow_lesson_map_pack_run');
  const props = {
    aiTextAvailable: true, gradeLevel: '5th Grade', handleGenerate: vi.fn(async () => true),
    onOpenViewer: vi.fn(), addToast: vi.fn(), ...overrides,
  };
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  act(() => root.render(React.createElement(window.AlloModules.LessonMapView, props)));
  return props;
}

const find = selector => host.querySelector(selector);
const click = selector => act(() => { find(selector).click(); });
const build = selector => act(async () => { find(selector).click(); });
const quick = id => {
  click('[data-lesson-map-branch="grab"]');
  click('[data-lesson-map-grab-tool="' + id + '"]');
  click('[data-lesson-map-options-toggle="' + id + '"]');
};
function change(selector, value) {
  const input = find(selector);
  const setValue = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), 'value').set;
  act(() => {
    setValue.call(input, value);
    input.dispatchEvent(new Event(input.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  });
}
const previewTargets = () => act(async () => {
  const buttons = host.querySelectorAll('[data-memory-aid-panel] button');
  Array.from(buttons).find(button => button.textContent.includes('Preview and edit targets')).click();
});

describe('Lesson Map activity settings', () => {
  it('keeps both Quick Math fields in sync and sends the edited problem without replacing connected Math', async () => {
    const setMathInput = vi.fn();
    const { handleGenerate } = mount({ toolOptions: { mathInput: 'Keep this connected problem', setMathInput } });
    quick('math');
    const main = '#lesson-map-grab-input';
    const expanded = '#lm-grab-math-problem-input';
    expect(find(expanded).value).toBe('');
    change(main, 'Area of triangles');
    expect(find(expanded).value).toBe('Area of triangles');
    change(expanded, 'Perimeter of rectangles');
    change('#lm-grab-math-quantity-input', '7');
    expect(find(main).value).toBe('Perimeter of rectangles');
    click('[data-lesson-map-options-done="math"]');
    expect(document.activeElement).toBe(find('[data-lesson-map-options-toggle="math"]'));
    await build('[data-lesson-map-grab-run]');
    expect(handleGenerate).toHaveBeenCalledWith('math', null, false, 'Perimeter of rectangles',
      expect.objectContaining({ mathInput: 'Perimeter of rectangles', mathQuantity: 7 }));
    expect(setMathInput).not.toHaveBeenCalled();
  });

  it('uses one Quick Math problem even when the full panel is unavailable', async () => {
    const panel = window.AlloModules.MathPanel;
    try {
      delete window.AlloModules.MathPanel;
      const { handleGenerate } = mount();
      quick('math');
      change('[data-lesson-map-opt-input="math-input"]', 'Estimate 436 + 271');
      expect(find('[data-lesson-map-grab-run]').disabled).toBe(false);
      await build('[data-lesson-map-grab-run]');
      expect(handleGenerate.mock.calls[0][4].mathInput).toBe('Estimate 436 + 271');
    } finally {
      window.AlloModules.MathPanel = panel;
    }
  });

  it('uses the Quick vocabulary list, its chosen definition settings and the separate dictionary switch', async () => {
    const { handleGenerate } = mount();
    quick('glossary');
    change('#lesson-map-grab-input', 'pollen, nectar');
    expect(find('[data-lesson-map-grab-options="glossary"]').hasAttribute('data-lesson-map-exact-terms')).toBe(true);
    change('[data-help-key="glossary_definition_level"] select', '3rd Grade');
    click('[data-help-key="glossary_etymology_info"] input');
    click('[data-help-key="glossary_example_sentence_info"] input');
    click('[data-lesson-map-options-done="glossary"]');
    await build('[data-lesson-map-grab-run]');
    expect(handleGenerate.mock.calls[0][4]).toMatchObject({
      glossaryDefinitionLevel: '3rd Grade', includeEtymology: true, includeExampleSentence: true,
      seed: { kind: 'word-list', terms: ['pollen', 'nectar'] },
    });
    expect(handleGenerate.mock.calls[0][4].builtInDictionary).toBeUndefined();
    click('[data-lesson-map-grab-dict-toggle]');
    expect(find('[data-lesson-map-grab-options="glossary"]')).toBeNull();
    await build('[data-lesson-map-grab-run]');
    expect(handleGenerate.mock.calls[1][4]).toMatchObject({
      builtInDictionary: true, seed: { dictionary: true, terms: ['pollen', 'nectar'] },
    });
  });

  it('keeps offline Quick Vocabulary on the built-in dictionary without offering unavailable AI controls', async () => {
    const { handleGenerate } = mount({ aiTextAvailable: false });
    click('[data-lesson-map-branch="grab"]');
    expect(find('[data-lesson-map-grab-dict-toggle]').disabled).toBe(true);
    expect(find('[data-lesson-map-options-toggle="glossary"]')).toBeNull();
    change('#lesson-map-grab-input', 'cloud, rain');
    await build('[data-lesson-map-grab-run]');
    expect(handleGenerate.mock.calls[0][4].seed).toMatchObject({ dictionary: true, terms: ['cloud', 'rain'] });
  });

  it('matches compact quiz presets to the sidebar and resets a previous scoring policy on mode changes', async () => {
    const { handleGenerate } = mount({ inputText: passage });
    const mode = '[data-lesson-map-subtype="quiz"]';
    change(mode, 'formative');
    await build('[data-lesson-map-generate="quiz"]');
    expect(handleGenerate.mock.calls[0][4]).toMatchObject({
      quizMode: 'formative', quizMcqCount: 1, quizReflectionCount: 0,
      itemTypes: { mcq: 1, 'multi-select': 1 },
    });
    click('[data-lesson-map-options-toggle="quiz"]');
    click('[data-help-key="quiz_scoring_section"]');
    change('#lm-quiz-conventions-policy', 'strict_35');
    change(mode, 'summative');
    expect(find('#lm-quiz-mode-select').value).toBe('summative');
    click('[data-lesson-map-options-done="quiz"]');
    await build('[data-lesson-map-generate="quiz"]');
    expect(handleGenerate.mock.calls[1][4]).toMatchObject({
      quizMode: 'summative', quizMcqCount: 3, quizReflectionCount: 0,
      scoringPolicy: { writtenResponseMode: 'teacher-review', conventionsPolicy: 'coaching_0' },
    });
  });

  it('reveals a selected pack activity hidden by search, opens its real settings and uses them in the pack', async () => {
    const { handleGenerate } = mount({ inputText: passage });
    click('[data-lesson-map-mode="pack"]');
    click('[data-lesson-map-more-activities-toggle]');
    change('[data-lesson-map-activity-search]', 'nomatchingactivityxyz');
    expect(find('[data-lesson-map-box="quiz"]')).toBeNull();
    const more = '[data-lesson-map-more-settings="pack"]';
    expect(find(more).getAttribute('aria-expanded')).toBe('false');
    click(more);
    click('[data-lesson-map-pack-customize="quiz"]');
    expect(find('[data-lesson-map-activity-search]').value).toBe('');
    expect(find('[data-lesson-map-options-toggle="quiz"]').getAttribute('aria-expanded')).toBe('true');
    change('#lm-quiz-mode-select', 'formative');
    click('[data-lesson-map-options-done="quiz"]');
    await build('[data-lesson-map-build-pack]');
    const calls = handleGenerate.mock.calls.filter(call => call[0] === 'quiz');
    expect(calls).toHaveLength(1);
    expect(calls[0][4]).toMatchObject({ quizMode: 'formative', quizMcqCount: 1, quizReflectionCount: 0 });
  });

  it('rebuilds only the edited activity when otherwise matching versions would be skipped', async () => {
    const history = ['quiz', 'simplified'].map(type => ({
      type, id: type + '-old', gradeLevel: '5th Grade', language: 'English',
      config: type === 'quiz' ? { quizMode: 'exit-ticket' } : {},
    }));
    const { handleGenerate } = mount({ inputText: passage, history });
    click('[data-lesson-map-mode="pack"]');
    click('[data-lesson-map-pack-skip-built]');
    click('[data-lesson-map-options-toggle="quiz"]');
    click('[data-help-key="quiz_scoring_section"]');
    change('#lm-quiz-conventions-policy', 'strict_35');
    act(() => {
      find('#lm-quiz-conventions-policy').dispatchEvent(new KeyboardEvent('keydown', {
        key: 'Escape', bubbles: true, cancelable: true,
      }));
    });
    expect(document.activeElement).toBe(find('[data-lesson-map-options-toggle="quiz"]'));
    await build('[data-lesson-map-build-pack]');
    expect(handleGenerate.mock.calls.map(call => call[0])).toEqual(['glossary', 'quiz']);
    expect(handleGenerate.mock.calls[1][4].scoringPolicy.conventionsPolicy).toBe('strict_35');
  });

  it('previews the same Quick Memory Aid seed that it builds and clears edited targets for another list', async () => {
    const { handleGenerate, onOpenViewer } = mount({
      handleGenerate: vi.fn(async (_type, _lang, _retry, _text, cfg) =>
        cfg.memoryAidPreviewOnly ? { source: '', targets: ['pollen', 'nectar'] } : true),
    });
    quick('memory-aid');
    change('#lesson-map-grab-input', 'pollen, nectar');
    await previewTargets();
    expect(onOpenViewer).not.toHaveBeenCalled();
    const preview = handleGenerate.mock.calls[0];
    expect(preview[4]).toMatchObject({ memoryAidPreviewOnly: true, seed: { kind: 'word-list', terms: ['pollen', 'nectar'] } });
    expect(preview[5]).toBe(false);
    const target = '[data-memory-aid-panel] input[aria-label="Proposed target 1"]';
    change(target, 'flower pollen');
    click('[data-lesson-map-options-done="memory-aid"]');
    click('[data-lesson-map-options-toggle="memory-aid"]');
    expect(find(target).value).toBe('flower pollen');
    await build('[data-lesson-map-grab-run]');
    expect(handleGenerate.mock.calls[1][4]).toMatchObject({
      seed: preview[4].seed, memoryAidTargets: ['flower pollen', 'nectar'], memoryAidPreviewSource: '',
    });
    change('#lesson-map-grab-input', 'crust, mantle');
    expect(find(target)).toBeNull();
    await build('[data-lesson-map-grab-run]');
    expect(handleGenerate.mock.calls[2][4].memoryAidTargets).toBeUndefined();
  });

  it('keeps the map open if the dispatcher rejects a stale Memory Aid preview', async () => {
    const { handleGenerate, onOpenViewer, addToast } = mount({
      inputText: passage,
      handleGenerate: vi.fn(async (_type, _lang, _retry, _text, cfg) => cfg.memoryAidPreviewOnly
        ? { source: passage, targets: ['pollination'] }
        : cfg.memoryAidTargets ? { memoryAidPreviewExpired: true } : true),
    });
    click('[data-lesson-map-more-activities-toggle]');
    click('[data-lesson-map-options-toggle="memory-aid"]');
    await previewTargets();
    await build('[data-lesson-map-generate="memory-aid"]');
    expect(onOpenViewer).not.toHaveBeenCalled();
    expect(addToast).toHaveBeenCalledWith(expect.stringContaining('Preview its targets again'), 'warning');
    await build('[data-lesson-map-generate="memory-aid"]');
    expect(handleGenerate.mock.calls[2][4].memoryAidTargets).toBeUndefined();
    expect(onOpenViewer).toHaveBeenCalledOnce();
  });
});
