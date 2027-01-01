import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

// Lesson Map, Step 3 progress. Without a Blueprint the bar counts the role's recommended boxes (six for a teacher).
// Once a Blueprint has been built it counts the plan's own steps, so a finished plan fills the bar. The rail badge
// counts the same way. Every case mounts the built module.

const require = createRequire(import.meta.url);
const SOURCE = 'Photosynthesis is how plants turn sunlight and water into glucose and oxygen inside their leaves.';
let React, createRoot, act, host, root, Mod;

beforeAll(() => {
  React = require(resolve('desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client')));
  act = React.act;
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule('view_lesson_map_module.js');
  Mod = window.AlloModules;
  if (!Mod.LessonMapView || !Mod.LessonMapRail) throw new Error('Lesson Map module failed to load');
});
afterEach(() => {
  if (root) act(() => root.unmount());
  host?.remove();
  root = null;
  host = null;
  localStorage.clear();
});

function mount(Component, props) {
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  act(() => { root.render(React.createElement(Component, props)); });
}
const Card = () => null;
const HISTORY = [
  { id: 'a1', type: 'simplified', title: 'Adapted Reading' },
  { id: 'g1', type: 'glossary', title: 'Glossary' },
  { id: 't1', type: 'timeline', title: 'Timeline' },
];
const landed = (tool, id, over = {}) => ({ tool, status: 'landed', resourceId: id, resourceIds: [id], ...over });
const viewProps = (rows, history = HISTORY) => ({
  inputText: SOURCE,
  history,
  aiTextAvailable: true,
  addToast: vi.fn(),
  blueprint: rows ? { activeBlueprint: { title: 'Plan', steps: [] }, InteractiveBlueprintCard: Card, blueprintExecutionResult: { done: true, status: 'completed', rows } } : null,
});
const bar = () => host.querySelector('[data-lesson-map-step="3"] [role="progressbar"]');
const caption = () => host.querySelector('[data-lesson-map-step3-count]');
const fill = () => bar().firstElementChild.style.width;

describe('Step 3 progress in the Lesson Map', () => {
  it('counts the recommended boxes when there is no Blueprint', () => {
    mount(Mod.LessonMapView, viewProps(null));
    expect(bar().getAttribute('aria-valuenow')).toBe('2');
    expect(bar().getAttribute('aria-valuemax')).toBe('6');
    expect(caption().getAttribute('data-lesson-map-step3-count')).toBe('boxes');
    expect(caption().textContent).toContain('2 of 6 recommended ready (+1 extra)');
  });

  it('names a last offline blocker beside progress and clears it when AI or the resource is available', () => {
    const history = ['simplified', 'glossary', 'quiz', 'sentence-frames', 'faq'].map(type => ({ id: type, type }));
    const offline = { ...viewProps(null, history), aiTextAvailable: false };
    mount(Mod.LessonMapView, offline);
    const hint = () => host.querySelector('#lesson-map-remaining-tool');
    expect(hint().textContent).toBe('Lesson Plan (Needs AI)');
    expect(bar().getAttribute('aria-describedby')).toBe(hint().id);
    expect(bar().getAttribute('aria-valuenow')).toBe('5');
    const update = props => act(() => root.render(React.createElement(Mod.LessonMapView, props)));
    update({ ...offline, aiTextAvailable: true });
    expect(hint()).toBeNull();
    expect(bar().hasAttribute('aria-describedby')).toBe(false);
    update({ ...offline, history: [...history, { id: 'plan', type: 'lesson-plan' }] });
    expect(hint()).toBeNull();
    expect(fill()).toBe('100%');
  });

  it('keeps an offline dictionary action available when only the glossary is missing', () => {
    const history = ['simplified', 'quiz', 'sentence-frames', 'faq', 'lesson-plan'].map(type => ({ id: type, type }));
    mount(Mod.LessonMapView, { ...viewProps(null, history), aiTextAvailable: false });
    expect(bar().getAttribute('aria-valuenow')).toBe('5');
    expect(host.querySelector('#lesson-map-remaining-tool')).toBeNull();
    expect(host.querySelector('[data-lesson-map-next-coach]').textContent).toContain('Built-in Dictionary');
  });

  it('fills the bar when every step of a built Blueprint is ready', () => {
    mount(Mod.LessonMapView, viewProps({ s1: landed('simplified', 'a1'), s2: landed('glossary', 'g1'), s3: landed('timeline', 't1') }));
    expect(bar().getAttribute('aria-valuenow')).toBe('3');
    expect(bar().getAttribute('aria-valuemax')).toBe('3');
    expect(fill()).toBe('100%');
    expect(caption().getAttribute('data-lesson-map-step3-count')).toBe('blueprint');
    expect(caption().textContent).toContain('3 of 3 Blueprint steps ready');
    expect(caption().textContent).not.toContain('more)');
  });

  it('leaves the bar short while a Blueprint step has failed or lost its resource', () => {
    mount(Mod.LessonMapView, viewProps({
      s1: landed('simplified', 'a1'),
      s2: { tool: 'quiz', status: 'failed', resourceId: null, resourceIds: [] },
      s3: landed('glossary', 'g1', { resourceMissing: true }),
      s4: landed('timeline', 't1', { variantResults: [{ status: 'landed', resourceId: 't1' }, { status: 'failed' }] }),
    }));
    expect(bar().getAttribute('aria-valuenow')).toBe('1');
    expect(bar().getAttribute('aria-valuemax')).toBe('4');
    expect(fill()).toBe('25%');
    expect(caption().textContent).toContain('1 of 4 Blueprint steps ready');
  });

  it('says how many boxes were built outside the plan', () => {
    mount(Mod.LessonMapView, viewProps({ s1: landed('simplified', 'a1'), s2: landed('glossary', 'g1') }));
    expect(bar().getAttribute('aria-valuemax')).toBe('2');
    expect(fill()).toBe('100%');
    expect(caption().textContent).toContain('2 of 2 Blueprint steps ready (+1 more)');
  });

  it('goes back to counting boxes when none of the Blueprint resources is in this lesson', () => {
    mount(Mod.LessonMapView, viewProps({ s1: landed('simplified', 'gone-1'), s2: landed('glossary', 'gone-2') }));
    expect(bar().getAttribute('aria-valuemax')).toBe('6');
    expect(bar().getAttribute('aria-valuenow')).toBe('2');
    expect(caption().getAttribute('data-lesson-map-step3-count')).toBe('boxes');
  });
});

describe('adding to a Blueprint that has been built', () => {
  const label = () => host.querySelector('[data-lesson-map-blueprint-refine] label').textContent;
  const withRevise = (rows) => {
    const props = viewProps(rows || {});
    props.blueprint.onCreateBlueprint = vi.fn(async () => ({ ok: true }));
    props.blueprint.onReviseBlueprint = vi.fn(async () => ({ ok: true }));
    if (!rows) props.blueprint.blueprintExecutionResult = null;
    return props;
  };
  const openPanel = () => act(() => host.querySelector('[data-lesson-map-mode="blueprint"]').click());

  it('says steps can be added and the plan run again, with finished resources kept', () => {
    mount(Mod.LessonMapView, withRevise({ s1: landed('simplified', 'a1'), s2: landed('glossary', 'g1') }));
    openPanel();
    expect(label()).toContain('Add to this Blueprint');
    expect(label()).toContain('Run plan again');
    expect(label()).toContain('finished resources are kept');
    expect(host.querySelector('[data-lesson-map-blueprint-refine-input]').placeholder).toContain('add a Timeline');
  });

  it('keeps the plain refine wording before the Blueprint is built', () => {
    mount(Mod.LessonMapView, withRevise(null));
    openPanel();
    expect(label()).toContain('Refine this Blueprint with AlloBot');
    expect(label()).not.toContain('Run plan again');
  });
});

describe('the rail badge', () => {
  const railProps = (blueprintRun) => ({ history: HISTORY, activeResourceId: 'a1', aiTextAvailable: true, blueprintRun });

  it('counts Blueprint steps once a Blueprint has been built', () => {
    mount(Mod.LessonMapRail, railProps({ done: true, rows: { s1: landed('simplified', 'a1'), s2: landed('glossary', 'g1'), s3: landed('timeline', 't1') } }));
    expect(host.querySelector('[data-lesson-map-rail-progress]').textContent).toBe('3 of 3 steps ready');
  });

  it('uses a singular label for one completed Blueprint step', () => {
    mount(Mod.LessonMapRail, railProps({ done: true, rows: { s1: landed('simplified', 'a1') } }));
    expect(host.querySelector('[data-lesson-map-rail-progress]').textContent).toBe('Step ready');
  });

  it('counts recommended boxes when the host passes no Blueprint run', () => {
    mount(Mod.LessonMapRail, railProps(undefined));
    expect(host.querySelector('[data-lesson-map-rail-progress]').textContent).toBe('2 of 6 suggestions ready');
  });

  it('keeps an empty assessment accessible without counting it as ready', () => {
    const original = Mod.GenDispatcher;
    const blank = { id: 'q1', type: 'quiz', lessonPath: { seed: { kind: 'blank' } }, data: { questions: [] } };
    const filled = { ...blank, id: 'q0', data: { questions: [{ question: 'Which part absorbs light?' }] } };
    const props = { activeResourceId: 'q1', aiTextAvailable: true };
    try {
      Mod.GenDispatcher = { hasMinimumContent: (type, data) => type === 'quiz' && data.questions.some(q => q.question) };
      mount(Mod.LessonMapRail, { ...props, history: [blank] });
      expect(host.querySelector('[data-lesson-map-rail-picker="quiz"]')).not.toBeNull();
      expect(host.querySelector('[data-lesson-map-rail-progress]')).toBeNull();
      act(() => root.render(React.createElement(Mod.LessonMapRail, { ...props, history: [filled, blank] })));
      expect(host.querySelector('[data-lesson-map-rail-progress]').textContent).toBe('1 of 6 suggestions ready');
    } finally {
      if (original) Mod.GenDispatcher = original;
      else delete Mod.GenDispatcher;
    }
  });
});
