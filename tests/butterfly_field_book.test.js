import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

let root, tool, saved;
const get = sel => document.querySelector(sel);
const click = sel => React.act(async () => { get(sel).click(); });
const route = '[data-bf-action] button';
const current = () => get('[data-bf-activity]').dataset.bfActivity;
const choose = (value, sel = '[data-bf-picker]') => React.act(async () => {
  const field = get(sel);
  field.value = value;
  field.dispatchEvent(new Event('change', { bubbles: true }));
});

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
  vi.stubGlobal('requestAnimationFrame', vi.fn(() => 1));
  vi.stubGlobal('cancelAnimationFrame', vi.fn());
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  resetStemLab();
  window.StemLab.ensureThree = () => Promise.reject(new Error('Use the map'));
  tool = loadTool('stem_lab/stem_tool_butterfly.js', 'butterfly');
});

afterEach(async () => {
  if (root) await React.act(async () => root.unmount());
  root = null;
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

async function mount(hostOwnsBack = true, data = {}) {
  function App() {
    const [all, setAll] = React.useState({ butterfly: data });
    saved = all.butterfly;
    return tool.render(makeCtx({ hostOwnsBack, embedded: false, toolData: all, setToolData: setAll, reduceMotion: true }));
  }
  root = ReactDOMClient.createRoot(document.body.appendChild(document.createElement('div')));
  await React.act(async () => root.render(React.createElement(App)));
  get('.bf-stage').scrollIntoView = vi.fn();
}

describe('Butterfly field book', () => {
  it('guides the first three visits without giving credit for merely arriving or landing', async () => {
    await mount();
    expect(current()).toBe('explore');
    expect(get('.bf-design').hidden).toBe(true);
    const action = get(route);
    action.focus();
    for (let i = 0; i < 3; i++) {
      for (const step of ['visit', 'land', 'record']) {
        expect(get('[data-bf-action]').dataset.bfAction).toBe(step);
        expect(saved.observations || []).toHaveLength(i);
        await click(route);
        expect(document.activeElement).toBe(action);
      }
      expect(saved.observations).toHaveLength(i + 1);
      expect(document.querySelectorAll('.bf-aside [data-bf-observed]')).toHaveLength(i + 1);
    }
    expect(new Set(saved.observations).size).toBe(3);
    await click(route);
    expect(current()).toBe('design');
    expect(document.activeElement).toBe(get('.bf-design'));
    await choose('notebook');
    expect(document.querySelectorAll('.bf-notebook [data-bf-observed]')).toHaveLength(3);
    await choose('cycle');
    expect([...get('#bf-egg-site').options].slice(1).map(n => n.value)).toEqual(expect.arrayContaining(saved.observations));
  });

  it('keeps previously visited stations and written notes available when switching activities', async () => {
    await mount();
    const stage = get('.bf-stage');
    await choose('notebook');
    const edit = get('#bf-notebook-reasoning');
    await React.act(async () => {
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(edit, 'Milkweed leaves were present.');
      edit.dispatchEvent(new Event('input', { bubbles: true }));
    });
    for (const id of ['facts', 'cases', 'report', 'guide', 'explore']) {
      await choose(id);
      expect(current()).toBe(id);
      expect(get('.bf-layout').hidden).toBe(id !== 'explore');
    }
    expect(get('.bf-stage')).toBe(stage);
    await choose('notebook');
    expect(get('#bf-notebook-reasoning').value).toBe('Milkweed leaves were present.');
    expect(saved.notebook.reasoning).toBe('Milkweed leaves were present.');
  });

  it('offers a route from locked experiments back to the meadow and counts restoration trials separately', async () => {
    await mount();
    await choose('season');
    await click('.bf-season .bf-route button');
    expect(current()).toBe('explore');
    await choose('design');
    await click('.bf-design-choices button:last-child');
    await choose(get('#bf-design-guess').options[1].value, '#bf-design-guess');
    await click('.bf-design-actions button:first-child');
    await click('.bf-design-actions button:nth-child(2)');
    expect(current()).toBe('explore');
    expect(get('[data-bf-action]').dataset.bfAction).toBe('land');
    await click(route);
    await click(route);
    expect(saved.restoration.trials).toHaveLength(1);
    expect(saved.observations).toHaveLength(0);
    await choose('cycle');
    expect(get('.bf-cycle .bf-route')).toBeNull();
  });

  it('opens the complete workbook in standalone mode and preserves its flight controls', async () => {
    await mount(false);
    expect(current()).toBe('all');
    expect(get('.bf-options').open).toBe(true);
    expect(get('.bf-layout').hidden).toBe(false);
    expect(get('.bf-cycle').hidden).toBe(false);
    expect(get('.bf-report').hidden).toBe(false);
    expect(get(route)).toBeNull();
    await choose('explore');
    expect(get('.bf-options').open).toBe(false);
    expect(get('.bf-report').hidden).toBe(true);
  });
});
