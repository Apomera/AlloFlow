// In the app, a lesson plan list shows its own language first, then one translation block.
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const MARK = '--- ENGLISH TRANSLATION ---';
let React, createRoot, act, PlanView, root, host;
beforeAll(() => {
  React = require(resolve('desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client')));
  act = React.act;
  window.React = globalThis.React = React;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule('view_lesson_plan_module.js');
  PlanView = window.AlloModules.LessonPlanView;
}, 30000);
afterEach(() => { if (root) act(() => root.unmount()); root = null; host?.remove(); host = null; });

const pair = word => 'FR ' + word + '\n\n' + MARK + '\n\nEN ' + word;
// Stands in for the app's renderer: the part before the marker, then a labelled box.
const Bilingual = ({ text }) => {
  const [source, translation] = String(text || '').split(MARK).map(part => part.trim());
  return React.createElement('div', null, React.createElement('span', { 'data-source': true }, source),
    translation ? React.createElement('div', { 'data-box': true }, translation) : null);
};
function mount(data, props = {}) {
  host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host);
  act(() => root.render(React.createElement(PlanView, { generatedContent: { id: 'p', type: 'lesson-plan', data }, history: [], isTeacherMode: true,
    t: () => '', getRows: () => 2, handleLessonPlanChange: () => {}, BilingualFieldRenderer: Bilingual, ...props })));
}
const boxes = scope => [...scope.querySelectorAll('[data-box]')].map(node => node.textContent);
const section = id => host.querySelector('#lp-section-' + id);

describe('lesson plan translations in the app', () => {
  it('gives each list one block, in the same order, and no box inside a line', () => {
    mount({ materialsNeeded: [pair('one'), 'FR only', pair('two')], objectives: [pair('three'), pair('four')] });
    expect(boxes(section('materials'))).toEqual(['- EN one\n- EN two']);
    expect([...section('materials').querySelectorAll('li')].map(li => li.textContent)).toEqual(['FR one', 'FR only', 'FR two']);
    expect(section('materials').querySelectorAll('[data-lesson-material-check]')).toHaveLength(3);
    expect(boxes(section('objectives'))).toContain('- EN three\n- EN four');
    expect(host.querySelector('li [data-box]')).toBeNull();
  });
  it('covers success criteria, the overview and extension ideas', () => {
    mount({ objectives: [], successCriteria: [{ id: 'a', statement: pair('five') }, { id: 'b', statement: pair('six') }],
      extensions: [{ title: pair('title'), description: pair('idea') }] });
    expect(boxes(host.querySelector('[data-success-criteria]'))).toEqual(['- EN five\n- EN six']);
    expect(boxes(host.querySelector('[data-lesson-overview]'))).toEqual(['- EN five\n- EN six']);
    expect(boxes(host)).toContain('**EN title**\n\nEN idea');
    expect(host.querySelector('h4 [data-box]')).toBeNull();
  });
  it('reads { fr, en } items the same way, and adds nothing to a one-language plan', () => {
    mount({ objectives: [{ fr: 'FR seven', en: 'EN seven' }, { fr: 'FR eight', en: 'EN eight' }] });
    expect(boxes(section('objectives'))).toContain('- EN seven\n- EN eight');
    act(() => root.unmount()); host.remove();
    mount({ materialsNeeded: ['Paper'], objectives: ['Compare'] });
    expect(host.querySelector('[data-lesson-translations]')).toBeNull();
    expect(boxes(host)).toEqual([]);
  });
});
