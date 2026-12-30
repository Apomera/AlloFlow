import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const passage = 'Plants turn sunlight and water into food and release oxygen through their leaves.';
const defaults = 'alloflow_lesson_map_defaults';
const all = 'All Selected Languages';
let React, act, createRoot, root, host, api, matrix, getDifferentiationGrades;

beforeAll(() => {
  React = require(resolve('desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client')));
  act = React.act;
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule('text_pipeline_helpers_module.js');
  loadAlloModule('generation_matrix_module.js');
  loadAlloModule(process.env.ALLO_LESSON_MAP_CANDIDATE || 'view_lesson_map_module.js');
  api = window.AlloModules.TextPipelineHelpers;
  matrix = window.AlloModules.GenerationMatrix;
  const source = readFileSync('AlloFlowANTI.txt', 'utf8');
  const helper = source.match(/const getDifferentiationGrades = [\s\S]*?\n};/)[0];
  getDifferentiationGrades = new Function('GRADE_ORDER', helper + '\nreturn getDifferentiationGrades;')(matrix.GRADE_ORDER);
});
function close() {
  if (root) act(() => root.unmount());
  root = null;
  host?.remove();
}
afterEach(() => {
  close();
  localStorage.clear();
});

const $ = selector => host.querySelector(selector);
const press = selector => act(() => $(selector).click());
const more = '[data-lesson-map-more-tune]';
const range = '[data-lesson-map-step2-range]';
const output = '[data-lesson-map-step2-output]';
const translation = '[data-lesson-map-step2-translation-mode]';
const values = selector => Array.from($(selector).options, option => option.value);
function choose(selector, value) {
  act(() => {
    const field = $(selector);
    field.value = value;
    field.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

// Re-render with the same controlled props as the host, including app-language inheritance.
function open(overrides = {}) {
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  const props = {
    inputText: passage, gradeLevel: '5th Grade', currentUiLanguage: 'English',
    outputLanguagePreference: { mode: 'app' }, selectedLanguages: [], translationMode: 'auto',
    languageInput: '', addLanguage: vi.fn(), removeLanguage: vi.fn(),
    resolveTranslationPolicy: api.resolveTranslationPolicy, isTranslationControlRelevant: api.isTranslationControlRelevant,
    translationTargetChoices: api.translationTargetChoices,
    differentiationRange: 'None', differentiationTypes: ['simplified'], differentiationCustomGrades: [],
    getDifferentiationGrades, lessonMapGenerateRef: { current: null }, handleGenerate: vi.fn(async () => {}),
    aiTextAvailable: true, ...overrides,
  };
  const render = () => {
    props.leveledTextLanguage = api.resolveOutputLanguagePreference(props.outputLanguagePreference, props.currentUiLanguage);
    root.render(React.createElement(window.AlloModules.LessonMapView, props));
  };
  for (const name of ['gradeLevel', 'outputLanguagePreference', 'languageInput', 'selectedLanguages',
    'translationMode', 'differentiationRange', 'differentiationCustomGrades', 'differentiationTypes']) {
    props['set' + name[0].toUpperCase() + name.slice(1)] = next => {
      props[name] = typeof next === 'function' ? next(props[name]) : next;
      render();
    };
  }
  act(render);
  return props;
}

describe('Lesson Map Quick Tune and the shared settings', () => {
  it('uses the shared ranges, keeps the target locked and sends grade fan-out through the host', async () => {
    const props = open();
    expect($(range)).toBeNull();
    press(more);
    expect(values(range)).toEqual(['None', '1', '2', 'Both', 'Custom']);
    choose(range, 'Custom');
    expect($('[data-lesson-map-step2-grade="5th Grade"]').disabled).toBe(true);
    press('[data-lesson-map-step2-grade="2nd Grade"]');
    press('[data-lesson-map-step2-grade="8th Grade"]');
    expect(props.differentiationCustomGrades).toEqual(['2nd Grade', '8th Grade']);
    expect(Array.from(host.querySelectorAll('[data-lesson-map-step2-tool]'), button => button.dataset.lessonMapStep2Tool))
      .toEqual([...matrix.DIFFERENTIABLE_TYPES]);
    press('[data-lesson-map-step2-tool="quiz"]');
    press('[data-lesson-map-step2-tool="simplified"]');
    expect(props.differentiationTypes).toEqual(['quiz']);
    press(more);
    expect($('[data-lesson-map-diff-active]').textContent).toContain('2nd Grade, 5th Grade, 8th Grade');
    expect($('[data-lesson-map-extra-active]').textContent).toContain('1 active');
    await act(async () => { await props.lessonMapGenerateRef.current('quiz'); });
    expect(props.handleGenerate.mock.calls[0][0]).toBe('quiz');
    expect(props.handleGenerate.mock.calls[0][4].grade).toBeUndefined();
    expect(props.handleGenerate.mock.calls[0][4].skipDifferentiation).not.toBe(true);
    press(more);
    expect($(range).value).toBe('Custom');
    press('[data-lesson-map-reset-extras]');
    expect(props.differentiationRange).toBe('None');
    expect($('[data-lesson-map-diff-active]')).toBeNull();
  });

  it('uses the host grade boundary and allows adding an activity after clearing the selection', () => {
    const props = open({ gradeLevel: 'Kindergarten' });
    press(more);
    choose(range, 'Both');
    const preview = $('[data-lesson-map-diff-active]');
    expect(preview.textContent).toContain(getDifferentiationGrades('Kindergarten', 'Both', []).join(', '));
    press('[data-lesson-map-step2-tool="simplified"]');
    expect(preview.textContent).toContain('Choose an activity');
    press('[data-lesson-map-step2-tool="glossary"]');
    expect(props.differentiationTypes).toEqual(['glossary']);
    press('[data-lesson-map-diff-reset]');
    expect($(range).value).toBe('None');
  });

  it.each(['isParentMode', 'isIndependentMode'])('preserves the single-grade escape hatch for %s', mode => {
    const props = open({ [mode]: true, differentiationRange: '1' });
    press(more);
    expect($(range)).toBeNull();
    expect($('[data-lesson-map-step2-standards]')).toBeNull();
    press('[data-lesson-map-diff-reset]');
    expect(props.differentiationRange).toBe('None');
  });

  it('shows the actual translation target and keeps explicit output separate from the four added languages', () => {
    const props = open({ currentUiLanguage: 'French', selectedLanguages: ['Twi', 'Arabic', 'Spanish', 'Hindi'] });
    expect($(output).value).toBe('__app__');
    expect(values(output)).toContain('Twi');
    choose(output, 'German');
    expect(props.outputLanguagePreference).toEqual({ mode: 'language', language: 'German' });
    expect(props.selectedLanguages).toEqual(['Twi', 'Arabic', 'Spanish', 'Hindi']);
    press(more);
    expect($(translation).selectedOptions[0].textContent).toContain('French');
    expect(values(translation)).toEqual(['auto', 'off', 'French', 'English', 'Twi', 'Arabic', 'Spanish', 'Hindi']);
    choose(translation, 'Arabic');
    expect(props.translationMode).toBe('Arabic');
    expect($('[data-lesson-map-step2-add-language]').disabled).toBe(true);
    press('[data-lesson-map-step2-remove-language="Twi"]');
    expect(props.removeLanguage).toHaveBeenCalledWith('Twi');
    choose(output, '__app__');
    expect(props.outputLanguagePreference).toEqual({ mode: 'app' });
    expect($(translation).value).toBe('Arabic');
  });

  it('uses the shared add handler and waits for composition to finish before accepting Enter', () => {
    const props = open({ languageInput: 'Twi' });
    press(more);
    const input = $('[data-lesson-map-step2-language-input]');
    const enter = isComposing => act(() => {
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', isComposing, bubbles: true }));
    });
    enter(true);
    expect(props.addLanguage).not.toHaveBeenCalled();
    enter(false);
    expect(props.addLanguage).toHaveBeenCalledOnce();
    expect(props.handleGenerate).not.toHaveBeenCalled();
  });

  it('keeps the all-language placeholder out of single-tool dispatch and bilingual companion picks', async () => {
    const props = open({ selectedLanguages: ['Arabic', 'Twi'] });
    choose(output, all);
    expect(props.outputLanguagePreference).toEqual({ mode: 'all-selected' });
    expect($(output).selectedOptions[0].textContent).toContain('(3)');
    expect($('[data-lesson-map-bilingual-pair="All Selected Languages"]')).toBeNull();
    await act(async () => { await props.lessonMapGenerateRef.current('simplified'); });
    expect(props.handleGenerate.mock.calls[0].slice(0, 2)).toEqual(['simplified', null]);
    press(more);
    expect(values(translation)).toEqual(['auto', 'off', 'English', 'Arabic', 'Twi']);
  });

  it('marks a pack activity ready only after all requested grade and language variants exist', () => {
    const history = ['2nd Grade', '5th Grade'].flatMap(gradeLevel => ['English', 'Spanish'].map(language => ({
      id: gradeLevel + language, gradeLevel, language, type: 'simplified', title: 'Reading', data: 'A reading',
    })));
    const shared = { history: history.slice(1), selectedLanguages: ['Spanish'], outputLanguagePreference: { mode: 'all-selected' },
      differentiationRange: 'Custom', differentiationCustomGrades: ['2nd Grade'] };
    open(shared);
    press('[data-lesson-map-mode="pack"]');
    expect($('[data-lesson-map-pack-skip-built]')).toBeNull();
    close();
    localStorage.removeItem('alloflow_lesson_map_work_draft');
    open({ ...shared, history });
    press('[data-lesson-map-mode="pack"]');
    expect($('[data-lesson-map-pack-skip-built]')).toBeTruthy();
  });

  it.each([
    ['__app__', { mode: 'app' }],
    ['Twi', { mode: 'language', language: 'Twi' }],
    [all, { mode: 'all-selected' }],
  ])('restores the saved %s preference after the app language changes', (value, preference) => {
    open({ currentUiLanguage: 'French', selectedLanguages: ['Twi'] });
    choose(output, value);
    press(more);
    press('[data-lesson-map-save-defaults]');
    expect(JSON.parse(localStorage.getItem(defaults))).not.toHaveProperty('selectedLanguages');
    close();
    const props = open({ currentUiLanguage: 'Arabic', outputLanguagePreference: { mode: 'language', language: 'Spanish' } });
    expect(props.outputLanguagePreference).toEqual(preference);
    expect($(output).value).toBe(value);
    if (value === '__app__') expect(props.leveledTextLanguage).toBe('Arabic');
  });

  it('does not apply saved defaults over an existing lesson when an empty unit is active', () => {
    localStorage.setItem(defaults, JSON.stringify({ gradeLevel: '8th Grade', language: 'Spanish' }));
    const props = open({ units: [{ id: 'u1' }, { id: 'u2' }], activeUnitId: 'u2',
      history: [{ id: 'old', type: 'simplified', unitId: 'u1', data: 'Saved reading' }] });
    expect(props.gradeLevel).toBe('5th Grade');
    expect(props.outputLanguagePreference.mode).toBe('app');
  });
});
