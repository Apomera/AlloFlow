// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const React = require('../desktop/web-app/node_modules/react');
const { createRoot } = require('../desktop/web-app/node_modules/react-dom/client');
const { act } = React;

let DirectionsResultView;

beforeAll(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.React = React;
  window.AlloModules = window.AlloModules || {};
  window.AlloIcons = new Proxy({}, {
    get: (_t, name) => (props) => React.createElement('span', { 'data-icon': String(name), ...(props || {}) }),
  });
  window.sanitizeHtml = (h) => String(h || '');
  delete window.AlloModules.DirectionsResult;
  new Function(readFileSync('view_directions_result_module.js', 'utf8'))();
  DirectionsResultView = window.AlloModules.DirectionsResult?.DirectionsResultView || window.AlloModules.DirectionsResultView || window.AlloModules.DirectionsResult;
});

let host, root;
afterEach(() => {
  act(() => { root?.unmount(); });
  host?.remove();
  host = null;
  root = null;
  vi.restoreAllMocks();
});

describe('DirectionsResultView keyboard navigation and RTL arrow parity (Round 9)', () => {
  it('supports Arrow/Home/End on Quest Map stations, Choice Board cards, Goal filters, Step Guide, and sets data-rtl-flip on directional arrows', () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);

    const stations = [
      { id: 's1', title: 'Read Passage', typeLabel: 'Reading', icon: '📖', shape: 'circle', fill: '#eef2ff', stroke: '#4f46e5', visited: false },
      { id: 's2', title: 'Explore Diagram', typeLabel: 'Visual', icon: '🖼️', shape: 'square', fill: '#ecfdf5', stroke: '#059669', visited: false },
      { id: 's3', title: 'Write Response', typeLabel: 'Writing', icon: '✏️', shape: 'diamond', fill: '#fff1f2', stroke: '#e11d48', visited: false },
    ];
    const goals = [
      { id: 'g1', label: 'Finish reading', kind: 'auto', done: true, resourceRef: 's1' },
      { id: 'g2', label: 'Explore the diagram', kind: 'auto', done: false, resourceRef: 's2' },
      { id: 'g3', label: 'Write your explanation', kind: 'manual', done: false, resourceRef: 's3' },
    ];
    const choiceBoardView = {
      title: 'Choose an Activity',
      prompt: 'Pick one option below.',
      items: [
        { resourceId: 's1', label: 'Read Passage', typeLabel: 'Reading', icon: '📖' },
        { resourceId: 's2', label: 'Explore Diagram', typeLabel: 'Visual', icon: '🖼️' },
        { resourceId: 's3', label: 'Write Response', typeLabel: 'Writing', icon: '✏️' },
      ],
    };

    act(() => {
      root.render(React.createElement(DirectionsResultView, {
        title: 'Lesson Directions',
        bodyHtml: '<ol><li>Read the passage.</li><li>Explore the diagram.</li><li>Write your explanation.</li></ol>',
        showQuestMap: true,
        stationViews: stations,
        orderedIds: ['s1', 's2', 's3'],
        goalViews: goals,
        choiceBoardView,
        recommendationView: { nextId: 's2', nextGoalLabel: 'Explore the diagram' },
        directionGuide: { pace: 1 },
        t: (_k, fb) => fb || '',
      }));
    });

    // 1. Quest Map SVG stations: ArrowRight / End / Home navigation.
    const mapNodes = [...host.querySelectorAll('[data-quest-station]')];
    expect(mapNodes).toHaveLength(3);
    act(() => { mapNodes[0].focus(); });
    act(() => { mapNodes[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(mapNodes[1]);
    act(() => { mapNodes[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(mapNodes[2]);
    act(() => { mapNodes[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(mapNodes[0]);

    // 2. Choice Board cards: ArrowRight / ArrowDown / Home / End navigation.
    const choiceBtns = [...host.querySelectorAll('button[data-choice-card]')];
    expect(choiceBtns).toHaveLength(3);
    act(() => { choiceBtns[0].focus(); });
    act(() => { choiceBtns[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(choiceBtns[1]);
    act(() => { choiceBtns[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(choiceBtns[2]);
    act(() => { choiceBtns[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(choiceBtns[0]);

    // 3. Goal Filter buttons: ArrowRight / Home navigation.
    const filterBtns = [...host.querySelectorAll('button[data-directions-goal-filter]')];
    expect(filterBtns).toHaveLength(2);
    act(() => { filterBtns[0].focus(); });
    act(() => { filterBtns[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(filterBtns[1]);
    act(() => { filterBtns[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(filterBtns[0]);

    // 4. DirectionsStepGuide: ArrowRight advances to Step 2, ArrowLeft returns to Step 1.
    const guide = host.querySelector('[data-directions-guide]');
    expect(guide?.textContent).toContain('Step 1 of 3');
    const nextStepBtn = guide.querySelector('[data-step-next]');
    act(() => { nextStepBtn.focus(); nextStepBtn.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true })); });
    expect(guide.textContent).toContain('Step 2 of 3');
    act(() => { nextStepBtn.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true })); });
    expect(guide.textContent).toContain('Step 1 of 3');

    // 5. Directional arrows carry data-rtl-flip="true".
    const nextStationArrows = host.querySelectorAll('[data-directions-station-links] [data-rtl-flip="true"]');
    expect(nextStationArrows.length).toBeGreaterThanOrEqual(1);
    const goalJumpArrow = host.querySelector('[data-directions-goal-jump="g2"] [data-rtl-flip="true"]');
    expect(goalJumpArrow).toBeTruthy();
  });
});
