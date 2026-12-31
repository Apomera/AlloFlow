import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { sliceBetween } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const act = React.act || require(resolve('desktop/web-app/node_modules/react-dom/test-utils')).act;
const source = readFileSync('view_directions_result_module.js', 'utf8');
const host = readFileSync('AlloFlowANTI.txt', 'utf8');
const markdown = sliceBetween(host, '// BEGIN SHARED DIRECTIONS MARKDOWN',
  '// END SHARED DIRECTIONS MARKDOWN', { file: 'AlloFlowANTI.txt' });
const renderMarkdown = new Function(markdown + '\nreturn _alloParsePreviewMarkdown;')();
const part = (from, to) => sliceBetween(host, from, to, { file: 'AlloFlowANTI.txt' });
const buildView = new Function('window', 'sanitizeHtml', [
  part('function t(key, paramsOrFallback, maybeParams) {', '\nfunction _upgradeAIBackend() {'),
  part('const TEACHER_ONLY_TYPES = [', 'let globalAudioCtx'),
  part('function _alloBuildDirectionsResultAdapter(', 'let globalMuteEnabled'),
  'return _alloBuildDirectionsResultAdapter;'
].join('\n'))({ AlloModules: {} }, value => String(value));
const starters = [
  'shapes_sorting_size_grade_k', 'counting_making_ten_grade_k',
  'letter_sounds_rhyming_grade_k', 'community_helpers_grade_k',
  'living_things_needs_grade_k', 'maps_globes_places_grade_k',
  'story_characters_setting_grade_k', 'weather_seasons_sunlight_grade_k',
  'fractions_number_line_grade4', 'photosynthesis_grade7',
  'day_night_sky_grade1', 'sound_vibration_grade1', 'word_families_grade1',
  'making_ten_grade1', 'rules_and_fairness_grade1', 'story_retell_grade2',
  'place_value_grade2', 'then_and_now_grade2', 'habitats_diversity_grade2', 'materials_grade2',
  'sel_classroom_agreements_grade_k_2', 'needs_wants_economics_grade1_3',
  'informational_text_features_grade1_3', 'time_money_measurement_grade1_3',
  'sel_big_feelings_tools_grade_k_3', 'sel_repair_mistakes_grade2_5', 'sel_asking_help_upstander_grade3_5',
  'equal_groups_grade3', 'forces_motion_grade3', 'map_skills_grade3', 'context_clues_grade3',
  'plant_needs_grade3', 'area_perimeter_grade4',
];

function forLesson(slug) {
  const pack = JSON.parse(readFileSync('allopacks/current/' + slug + '.allopack.json', 'utf8'));
  const start = pack.history.find(item => item.type === 'directions');
  const goal = start.data.objectives[0];
  const picture = pack.history.find(item => item.id === goal.resourceRef);
  expect(picture.type).toBe('image');
  expect(pack.allopack.workflowRevision.coreResourceIds).toEqual([start.id, picture.id]);
  const { viewProps } = buildView({
    item: start, history: pack.history, progress: {}, signals: {},
    t: () => '', parseMarkdownToHTML: renderMarkdown
  });
  const linked = viewProps.stationViews.find(s => s.id === picture.id);
  expect(linked.isPicture).toBe(true);
  expect(viewProps.goalViews[0].id).toBe(goal.id);
  expect(viewProps.stationViews.filter(s => s.isPicture).every(
    s => pack.history.some(row => row.id === s.id && row.type === 'image'))).toBe(true);
  return { ...viewProps, onTravel: vi.fn(), onToggleManual: vi.fn() };
}

describe('short picture lesson in student directions', () => {
  let root, parent, win, render;
  beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    parent = document.createElement('div');
    document.body.appendChild(parent);
    root = createRoot(parent);
    win = Object.assign(new EventTarget(), {
      React, AlloModules: {}, sanitizeHtml: value => value,
      speechSynthesis: { speak: vi.fn(), cancel: vi.fn() },
      SpeechSynthesisUtterance: class { constructor(text) { this.text = text; } }
    });
    new Function('window', source)(win);
    render = async props => act(async () => {
      root.render(React.createElement(win.AlloModules.DirectionsResult.DirectionsResultView, props));
    });
  });
  afterEach(async () => {
    await act(async () => root.unmount());
    parent.remove();
    vi.unstubAllGlobals();
  });

  it.each(starters)('puts the task before the map and retains every later step in %s', async slug => {
    const props = forLesson(slug), doc = document.createElement('template');
    doc.innerHTML = props.bodyHtml;
    await render({ ...props, showQuestMap: true });
    const lead = parent.querySelector('[data-directions-start]');
    const map = parent.querySelector('[data-quest-map-card]');
    const rest = parent.querySelector('[data-directions-body]');
    expect(lead.querySelector('h2').textContent).toBe(doc.content.querySelector('h2').textContent);
    expect(lead.textContent).toContain('Your turn');
    expect(lead.textContent).toContain('Check your thinking');
    expect(lead.compareDocumentPosition(map) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(rest.textContent).toContain('More practice');
    expect(rest.textContent).not.toContain('Your turn');
    expect(rest.querySelectorAll('li')).toHaveLength(doc.content.querySelectorAll('li').length);
    await act(async () => lead.querySelector('[data-start-picture]').click());
    expect(props.onTravel).toHaveBeenCalledExactlyOnceWith(props.goalViews[0].resourceRef);
    expect(props.onToggleManual).not.toHaveBeenCalled();
    await act(async () => lead.querySelector('[data-start-goal]').click());
    expect(props.onToggleManual).toHaveBeenCalledExactlyOnceWith(props.goalViews[0].id);
    await render({ ...props, goalViews: [{ ...props.goalViews[0], done: true }] });
    expect(parent.querySelector('[data-start-goal]').checked).toBe(true);
    expect(parent.querySelector('[data-lesson-objective] input').checked).toBe(true);
  });

  it('offers a short read-aloud without losing the full directions', async () => {
    const props = forLesson(starters[0]);
    await render(props);
    await act(async () => parent.querySelector('[data-start-listen]').click());
    const first = win.speechSynthesis.speak.mock.calls[0][0];
    expect(first.text).toContain('Your turn');
    expect(first.text).toContain('Check your thinking');
    expect(first.text).not.toContain('More practice');
    await act(async () => first.onend());
    await act(async () => parent.querySelector('[data-directions-listen]').click());
    expect(win.speechSynthesis.speak.mock.calls.at(-1)[0].text).toContain('More practice');
  });

  it('explains disabled speech next to the chosen control without unmuting', async () => {
    win.__alloIsGlobalMuted = vi.fn(() => true);
    await render(forLesson(starters[0]));
    const button = parent.querySelector('[data-start-listen]');
    const status = parent.querySelector('[data-start-task] [role="status"]');
    await act(async () => button.click());
    expect(status.textContent).toContain('Sound is off');
    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(win.speechSynthesis.speak).not.toHaveBeenCalled();
    expect(win.speechSynthesis.cancel).not.toHaveBeenCalled();
    win.__alloIsGlobalMuted.mockReturnValue(false);
    await act(async () => win.dispatchEvent(new Event('alloflow-mute-changed')));
    expect(status.textContent).toBe('');
    delete win.speechSynthesis;
    await act(async () => button.click());
    expect(status.textContent).toContain('Read-aloud');
    win.AlloSpeechPlayer = { speak: vi.fn().mockRejectedValueOnce(new Error('Unavailable')) };
    await act(async () => button.click());
    expect(status.textContent).toContain('Read-aloud');
    expect(button.getAttribute('aria-pressed')).toBe('false');
  });

  it('ignores delayed completion of stopped audio when a new task is playing', async () => {
    await render(forLesson(starters[1]));
    const task = parent.querySelector('[data-start-listen]');
    const full = parent.querySelector('[data-directions-listen]');
    await act(async () => full.click());
    const first = win.speechSynthesis.speak.mock.calls[0][0];
    await act(async () => full.click());
    await act(async () => task.click());
    await act(async () => first.onerror({ error: 'interrupted' }));
    expect(task.getAttribute('aria-pressed')).toBe('true');
    await act(async () => win.speechSynthesis.speak.mock.calls.at(-1)[0].onend());
    expect(task.getAttribute('aria-pressed')).toBe('false');
    expect(parent.querySelector('[data-start-task] [role="status"]').textContent).toBe('');
  });

  it('keeps ordinary, edited or unlinked directions intact', async () => {
    const props = forLesson(starters[0]);
    for (const change of [
      { goalViews: [] }, { stationViews: [] },
      { stationViews: props.stationViews.map(s => ({ ...s, isPicture: false })) },
      { stationViews: props.stationViews.map(s => ({ ...s, isPicture: undefined })) },
      { goalViews: [{ ...props.goalViews[0], resourceRef: props.stationViews.find(s => !s.isPicture).id }] },
      { goalViews: [{ ...props.goalViews[0], kind: 'visited' }] },
      { goalViews: [{ ...props.goalViews[0], unavailable: true }] },
      { directionGuide: { pace: 2 } },
      { bodyHtml: props.bodyHtml.replace('Your turn', 'Choose a topic') },
      { bodyHtml: props.bodyHtml.replace('Your turn', '<a href="#task">Your turn</a>') },
      { bodyHtml: '<p>Try a different example.</p><h2>More practice</h2><p>Use a partner.</p>' }
    ]) {
      await render({ ...props, ...change });
      expect(parent.querySelector('[data-directions-start]')).toBeNull();
      expect(parent.querySelector('[data-directions-body]').textContent).toContain('More practice');
    }
    win.sanitizeHtml = () => '<p>Filtered directions</p>';
    await render({ ...props, title: 'Edited directions' });
    expect(parent.querySelector('[data-directions-start]')).toBeNull();
    expect(parent.querySelector('[data-directions-body]').textContent).toBe('Filtered directions');
  });
});
