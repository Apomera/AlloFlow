import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
let React, act, createRoot, root, host;
const more = '[data-lesson-map-more-settings="delivery"]';
const print = '[data-lesson-map-step4-print]';
const link = '[data-lesson-map-step4-student-link]';
const shelf = '[data-lesson-map-shelf-deliver]';
const feedback = '[data-lm-delivery-feedback]';
const item = id => '[data-lm-delivery-item="' + id + '"]';
const $ = selector => host.querySelector(selector);
const press = selector => act(() => $(selector).click());
const publish = () => act(async () => { $(link).click(); });
const row = (id, unitId = 'plants', type = 'simplified') => ({
  id, type, unitId, title: 'Resource ' + id, data: type === 'simplified' ? 'Leaves use sunlight.' : {},
});

beforeAll(() => {
  React = require(resolve('desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client')));
  act = React.act;
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule(process.env.ALLO_LESSON_MAP_CANDIDATE || 'view_lesson_map_module.js');
});
afterEach(() => {
  if (root) act(() => root.unmount());
  host?.remove();
  localStorage.clear();
});

// All synthetic. Only the host may decide what to project and publish.
function open(overrides = {}) {
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  const props = {
    inputText: 'Plants turn light and water into sugar and oxygen inside their leaves.',
    history: [row('old'), row('other', 'rocks'), row('new'), row('audit', 'plants', 'alignment-report')],
    units: [{ id: 'plants', name: 'Plant science' }, { id: 'rocks', name: 'Geology' }],
    activeUnitId: 'all', lessonOwnerKey: 'test-only', lessonGeneration: 1,
    lessonMapDeliveryRef: { current: null }, lessonMapVoiceSurfaceRef: { current: null },
    openExportPreview: vi.fn(), createGuidedHomeworkShare: vi.fn(),
    getExportableHistory: vi.fn(rows => rows.filter(resource => resource.type !== 'adventure')),
    getStudentSafeResources: vi.fn(rows => rows.filter(resource => resource.type !== 'alignment-report' && !resource.data?.submissionCopy)),
    resolveAssignmentResources: vi.fn(ids => ids.map(id => props.history.find(resource => resource.id === id))),
    onShareLessonResources: vi.fn(async () => null), setShowSessionStartOptions: vi.fn(),
    aiTextAvailable: false, addToast: vi.fn(), ...overrides,
  };
  const update = patch => act(() => {
    Object.assign(props, patch);
    root.render(React.createElement(window.AlloModules.LessonMapView, props));
  });
  update({});
  return { props, update };
}

describe('Lesson Map delivery review', () => {
  it('keeps default and guided delivery unchanged until the resource selection changes', async () => {
    const { props } = open({ onShareLessonResources: null });
    expect($(more).getAttribute('aria-expanded')).toBe('false');
    expect($('[data-lm-delivery-item]')).toBeNull();
    press(more);
    expect(props.createGuidedHomeworkShare).not.toHaveBeenCalled();
    expect(props.openExportPreview).not.toHaveBeenCalled();
    press(print);
    press('[data-lm-delivery-preview="html"]');
    press('[data-lm-delivery-preview="slides"]');
    expect(props.openExportPreview.mock.calls).toEqual([['print'], ['html'], ['slides']]);
    await publish();
    expect(props.createGuidedHomeworkShare.mock.calls).toEqual([[]]);
    press(item('other'));
    expect($(link).disabled).toBe(true);
    press('[data-lm-delivery-reset]');
    expect($(link).disabled).toBe(false);
    press(shelf);
    expect(props.openExportPreview).toHaveBeenLastCalledWith('print');
  });

  it('routes unit previews through all entry points and projects only safe resources for links', async () => {
    const { props } = open({ activeUnitId: 'plants' });
    press(shelf);
    press(print);
    act(() => { props.lessonMapDeliveryRef.current('print'); });
    await act(async () => { await props.lessonMapVoiceSurfaceRef.current.invoke('deliver', { destination: 'export' }); });
    expect(props.openExportPreview.mock.calls).toEqual(Array.from({ length: 4 }, () => ['print', ['old', 'new', 'audit']]));
    await publish();
    expect(props.createGuidedHomeworkShare).not.toHaveBeenCalled();
    expect(props.onShareLessonResources).toHaveBeenCalledWith(['old', 'new'], expect.any(Function));
    press(more);
    expect($(item('other'))).toBeNull();
    expect($('[data-lm-delivery-count]').textContent).toContain('3 of 3 selected');
    press('[data-lm-delivery-students]');
    expect($(item('audit')).checked).toBe(false);
    press('[data-lm-delivery-preview="html"]');
    expect(props.openExportPreview).toHaveBeenLastCalledWith('html', ['old', 'new']);
  });

  it('keeps every version, uses the displayed order, and never treats an empty selection as the whole lesson', async () => {
    const { props } = open();
    press(more);
    expect(Array.from(host.querySelectorAll('[data-lm-delivery-item]'), el => el.dataset.lmDeliveryItem))
      .toEqual(['old', 'other', 'new', 'audit']);
    press('[data-lm-delivery-none]');
    expect($(print).disabled).toBe(true);
    expect($(shelf).disabled).toBe(true);
    expect($(link).disabled).toBe(true);
    expect(props.lessonMapDeliveryRef.current('print')).toBe(false);
    expect(props.openExportPreview).not.toHaveBeenCalled();
    press(item('new'));
    press(item('old'));
    press('[data-lm-delivery-preview="slides"]');
    expect(props.openExportPreview).toHaveBeenCalledWith('slides', ['old', 'new']);
    press(more);
    await publish();
    expect(props.onShareLessonResources.mock.calls[0][0]).toEqual(['old', 'new']);
    expect(props.createGuidedHomeworkShare).not.toHaveBeenCalled();
  });

  it('shows the original attached by the host and sends only the requested identifiers', async () => {
    const original = row('original');
    const adapted = row('adapted');
    const { props } = open({
      history: [adapted], activeUnitId: 'plants',
      getStudentSafeResources: () => [original, adapted],
      resolveAssignmentResources: () => [original, adapted],
    });
    expect($(feedback).textContent).toContain('Resource original');
    expect($(link).textContent).toContain('(2)');
    await publish();
    expect(props.onShareLessonResources.mock.calls[0][0]).toEqual(['adapted']);
  });

  it('blocks a linked resource from another unit without exposing its title', async () => {
    const guide = row('guide', 'plants', 'directions');
    const elsewhere = row('private', 'rocks');
    const { props } = open({
      activeUnitId: 'plants', history: [guide, elsewhere],
      resolveAssignmentResources: () => [guide, elsewhere],
    });
    expect($(feedback).textContent).toContain('Switch to All units');
    expect($(feedback).textContent).not.toContain(elsewhere.title);
    expect($(link).disabled).toBe(true);
    await publish();
    expect(props.createGuidedHomeworkShare).not.toHaveBeenCalled();
    expect(props.onShareLessonResources).not.toHaveBeenCalled();
    press(print);
    expect(props.openExportPreview).toHaveBeenCalledWith('print', ['guide']);
  });

  it('limits student links after companion expansion and keeps document batches available', () => {
    const rows = Array.from({ length: 26 }, (_, index) => row('r' + index));
    const { props } = open({ activeUnitId: 'plants', history: rows,
      resolveAssignmentResources: ids => ids.length === 25 ? rows : rows.filter(resource => ids.includes(resource.id)) });
    expect($(link).disabled).toBe(true);
    expect($(feedback).textContent).toContain('25');
    press(print);
    expect(props.openExportPreview.mock.calls[0][1]).toHaveLength(26);
    press(more);
    press(item('r0'));
    expect($(link).disabled).toBe(true);
    press(item('r1'));
    expect($(link).disabled).toBe(false);
  });

  it('requires review after removal, replacement, duplicate IDs or an unavailable unit', () => {
    const { props, update } = open();
    press(more);
    press('[data-lm-delivery-students]');
    update({ history: props.history.filter(entry => entry.id !== 'old') });
    expect($(feedback).textContent).toContain('lesson changed');
    expect($(link).disabled).toBe(true);
    expect($(print).disabled).toBe(true);
    press('[data-lm-delivery-all]');
    expect($(link).disabled).toBe(false);
    update({ history: props.history.map(entry => entry.id === 'new' ? row('new') : entry) });
    expect($(link).disabled).toBe(true);
    update({ activeUnitId: 'plants', history: [row('a'), row('a', 'rocks')] });
    expect($(link).disabled).toBe(true);
    expect($(print).disabled).toBe(true);
    update({ units: [] });
    expect($(link).disabled).toBe(true);
    expect($(shelf).disabled).toBe(true);
    expect(props.onShareLessonResources).not.toHaveBeenCalled();
  });

  it('invalidates a queued share when its unit, user, selection or lesson changes', async () => {
    const { props, update } = open({ activeUnitId: 'plants' });
    for (const patch of [{ activeUnitId: 'rocks' }, { lessonOwnerKey: 'second' }, { lessonGeneration: 2 }]) {
      await publish();
      const isCurrent = props.onShareLessonResources.mock.calls.at(-1)[1];
      const priorPreview = props.lessonMapDeliveryRef.current;
      expect(isCurrent()).toBe(true);
      update(patch);
      expect(isCurrent()).toBe(false);
      expect(priorPreview('print')).toBe(false);
    }
    await publish();
    const isCurrent = props.onShareLessonResources.mock.calls.at(-1)[1];
    press(more);
    press('[data-lm-delivery-none]');
    expect(isCurrent()).toBe(false);
    update({ activeUnitId: 'all' });
    press(print);
    expect(props.openExportPreview.mock.calls).toEqual([['print']]);
  });

  it('keeps student-only, teacher-only and submission resources on their intended paths', async () => {
    const review = { ...row('review'), data: { submissionCopy: true } };
    const { props } = open({ history: [row('activity', 'plants', 'adventure'), row('teacher', 'plants', 'alignment-report'), review] });
    press(more);
    press('[data-lm-delivery-students]');
    expect($(item('review')).checked).toBe(false);
    expect($(item('teacher')).checked).toBe(false);
    expect($(print).disabled).toBe(true);
    await publish();
    expect(props.onShareLessonResources.mock.calls[0][0]).toEqual(['activity']);
    press('[data-lm-delivery-none]');
    press(item('teacher'));
    expect($(link).disabled).toBe(true);
    expect($(print).disabled).toBe(false);
  });

  it('requires another review when the resolved link changes between preview and click', async () => {
    const guide = row('guide', 'plants', 'directions');
    const original = row('original');
    let includeOriginal = false;
    const { props } = open({ history: [guide], activeUnitId: 'plants',
      getStudentSafeResources: () => [guide, original],
      resolveAssignmentResources: () => includeOriginal ? [guide, original] : [guide] });
    includeOriginal = true;
    await publish();
    expect(props.onShareLessonResources).not.toHaveBeenCalled();
    expect($(feedback).textContent).toContain(original.title);
    await publish();
    expect(props.onShareLessonResources).toHaveBeenCalledTimes(1);
  });

  it('retains independent and family permissions and works with a source-free history', async () => {
    const { props, update } = open({ inputText: '', isIndependentMode: true, activeUnitId: 'plants' });
    press(more);
    expect($(link)).toBeNull();
    expect($('[data-lesson-map-step4-live]')).toBeNull();
    expect($('[data-lm-delivery-students]')).toBeNull();
    expect(props.getStudentSafeResources).not.toHaveBeenCalled();
    press('[data-lm-delivery-preview="html"]');
    expect(props.openExportPreview).toHaveBeenCalledWith('html', ['old', 'new', 'audit']);
    update({ isIndependentMode: false, isParentMode: true });
    expect($('[data-lesson-map-step4-live]')).toBeNull();
    await publish();
    expect(props.onShareLessonResources.mock.calls[0][0]).toEqual(['old', 'new']);
  });
});
