import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

let root, tool, state;
const get = selector => document.querySelector(selector);
const click = selector => React.act(async () => { get(selector).click(); });
const key = (selector, value, options = {}) => React.act(async () => {
  get(selector).dispatchEvent(new KeyboardEvent('keydown', { key: value, bubbles: true, cancelable: true, ...options }));
});

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  resetStemLab();
  tool = loadTool('stem_lab/stem_tool_wheelandfire.js', 'wheelAndFire');
});
afterEach(async () => {
  if (root) await React.act(async () => root.unmount());
  root = null;
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

async function mount(saved = {}) {
  function App() {
    const [data, setData] = React.useState({ wheelAndFire: saved });
    state = data.wheelAndFire;
    return tool.render(makeCtx({ toolData: data, setToolData: setData }));
  }
  root = ReactDOMClient.createRoot(document.body.appendChild(document.createElement('div')));
  await React.act(async () => root.render(React.createElement(App)));
}

function point(node, type, { ring, x = 260, dy = 0, kind = 'touch' }) {
  const y = 406 - (ring / 35) * (state.vessel?.heightCm || 14.5) * 322 / 38;
  const event = new MouseEvent(type, { bubbles: true, button: 0, buttons: type === 'pointerup' ? 0 : 1,
    clientX: 80 + x * .75, clientY: 30 + y * .75 + dy });
  Object.defineProperties(event, { pointerType: { value: kind }, pointerId: { value: 4 }, isPrimary: { value: true } });
  return React.act(async () => { node.dispatchEvent(event); });
}

describe('Wheel & Fire studio', () => {
  it('pairs the prediction with one real move, keeping its measurements through undo and redo', async () => {
    await mount();
    const value = () => get('.wf-reading').dataset.wfNow;
    const start = value(), forecast = get('.wf-values span:last-child strong').textContent;
    expect(state.vessel).toBeUndefined();
    expect(start).not.toBe(forecast);
    await click('#wf-shape-action');
    expect(value()).toBe(forecast);
    expect(get('.wf-reading progress').value).toBeCloseTo(state.vessel.centered);
    expect([...document.querySelectorAll('.wf-profiles strong')].map(n => n.textContent)).toEqual(['Previous', 'Now', 'Predicted']);
    await click('.wf-actions button:nth-child(2)');
    expect(value()).toBe(start);
    await click('.wf-actions button:nth-child(3)');
    expect(value()).toBe(forecast);
  });

  it('respects the displayed clay, ignoring background taps, scrolling and cancelled pointers', async () => {
    await mount({ activeTool: 'pull' });
    const clay = get('.wf-pot');
    clay.getScreenCTM = () => ({ a: .75, d: .75, e: 80, f: 30 });
    await point(clay, 'pointerdown', { ring: 8, x: 20 });
    await point(clay, 'pointerup', { ring: 8, x: 20 });
    await point(clay, 'pointerdown', { ring: 8 });
    await point(clay, 'pointerup', { ring: 8, dy: 24 });
    await point(clay, 'pointerdown', { ring: 8 });
    await point(clay, 'pointercancel', { ring: 8 });
    await point(clay, 'pointerup', { ring: 8 });
    expect(state.vessel).toBeUndefined();
    await point(clay, 'pointerdown', { ring: 8 });
    await point(clay, 'pointerup', { ring: 8 });
    expect(state.workRing).toBe(8);
    expect(state.history).toHaveLength(1);
  });

  it('groups a mouse stroke into one edit and ignores pointer moves begun off the clay', async () => {
    await mount({ activeTool: 'belly' });
    const clay = get('.wf-pot');
    clay.getScreenCTM = () => ({ a: .75, d: .75, e: 80, f: 30 });
    await point(clay, 'pointermove', { ring: 18, kind: 'mouse' });
    expect(state.vessel).toBeUndefined();
    await point(clay, 'pointerdown', { ring: 7, kind: 'mouse' });
    await point(clay, 'pointermove', { ring: 20, kind: 'mouse' });
    await point(clay, 'pointerup', { ring: 20, kind: 'mouse' });
    expect(state.history).toHaveLength(1);
    expect(state.workRing).toBe(20);
    expect(state.dragging).toBe(false);
  });

  it('makes a single keyboard change and keeps tabs and the mobile selector in sync', async () => {
    await mount({ view: 'missing', activeTool: 'missing' });
    expect(get('[data-wf-tool=center]').getAttribute('aria-pressed')).toBe('true');
    await click('[data-wf-tool=pull]');
    await key('.wf-pot', 'ArrowUp');
    expect(state.workRing).toBe(23);
    await key('.wf-pot', 'Enter', { repeat: true });
    expect(state.vessel).toBeUndefined();
    await key('.wf-pot', 'Enter');
    expect(state.history).toHaveLength(1);
    await key('.wf-pot', 'z', { ctrlKey: true });
    expect(state.future).toHaveLength(1);
    await key('.wf-pot', 'z', { ctrlKey: true, shiftKey: true });
    expect(state.future).toHaveLength(0);
    await key('#wheel-fire-tab-shape', 'End');
    expect(get('.wf-jump').value).toBe('journal');
    expect(document.activeElement.id).toBe('wheel-fire-tab-journal');
    await React.act(async () => {
      get('.wf-jump').value = 'shape';
      get('.wf-jump').dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(get('#wheel-fire-tab-shape').getAttribute('aria-selected')).toBe('true');
    expect(state.history).toHaveLength(1);
  });

  it('remembers the working speed after handbuilding and shows moisture settings for a new coil', async () => {
    await mount({ rpm: 63 });
    await click('.wf-method button:last-child');
    expect(get('#wheel-fire-rpm').disabled).toBe(true);
    expect(get('#wheel-fire-rpm').value).toBe('0');
    expect(get('#wheel-fire-coil-moisture')).toBeTruthy();
    await click('.wf-method button:first-child');
    expect(get('#wheel-fire-rpm').value).toBe('63');
    expect(get('#wheel-fire-coil-moisture')).toBeNull();
    expect(get('#wheel-fire-pressure').getAttribute('aria-valuetext')).toBe('48%');
  });
});
