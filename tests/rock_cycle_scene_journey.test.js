// A rock's journey, now in Rocks & Minerals (moved from the Rock Cycle tool
// 2026-11-29). Each run's product becomes the rock you hold, and the strip
// records the trip: each step's kind, a full trip, the shortcuts.
// (The animated cross-section diagram was retired: Landscape has one.)
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, ReactDOMServer, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

vi.setConfig({ testTimeout: 60000 });
const act = React.act;
const mounts = [];
beforeEach(() => { resetStemLab(); delete window.matchMedia; loadTool('stem_lab/stem_tool_rocks.js', 'rocks'); global.IS_REACT_ACT_ENVIRONMENT = true; });
afterEach(() => { mounts.splice(0).forEach(({ root, host }) => { act(() => root.unmount()); host.remove(); }); global.IS_REACT_ACT_ENVIRONMENT = false; });
function mount(rocks) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = ReactDOMClient.createRoot(host);
  const store = { rocks: Object.assign({ mode: 'journey' }, rocks) };
  let redraw;
  function Harness() {
    const [, s] = React.useState(0); redraw = () => s((x) => x + 1);
    return window.StemLab._registry.rocks.render(makeCtx({ toolData: store, setToolData(u) { Object.assign(store, typeof u === 'function' ? u(store) : u); redraw(); } }));
  }
  act(() => root.render(React.createElement(Harness)));
  const m = { host, root, store };
  mounts.push(m);
  return m;
}
const q = (m, s) => m.host.querySelector(s);
const click = (m, s) => { const el = q(m, s); expect(el, s).toBeTruthy(); act(() => el.click()); };
const runAs = (m, a, pred) => { click(m, '[data-rk-journey-act="' + a + '"]'); click(m, '[data-rk-journey-pred="' + pred + '"]'); click(m, '[data-rk-journey-run]'); };
const html = (rocks) => ReactDOMServer.renderToStaticMarkup(React.createElement(() => window.StemLab._registry.rocks.render(makeCtx({ toolData: { rocks: Object.assign({ mode: 'journey' }, rocks) } }))));

describe('a rock\'s journey', () => {
  it('puts the product in your hand and extends the journey', () => {
    const m = mount({ journey: { sample: 'granite', dist: 0.5 } });
    runAs(m, 'weather', 'sedimentary');
    expect(m.store.rocks.journey.sample).toBe('sandstone');
    runAs(m, 'bury', 'metamorphic');
    expect(m.store.rocks.journey.sample).toBe('quartzite');
    expect(m.store.rocks.journey.steps).toEqual([{ from: 'granite', act: 'weather', to: 'sandstone' }, { from: 'sandstone', act: 'bury', to: 'quartzite' }]);
    // Igneous, then sedimentary, then metamorphic: a full trip in two steps.
    expect(q(m, '[data-rc-journey]').getAttribute('data-rc-journey')).toBe('2:full');
    // The rock in hand is on the shelf even when it is not one of the eight.
    expect(q(m, '[data-rk-journey-pick="quartzite"]').getAttribute('aria-pressed')).toBe('true');
  });

  it('draws the trail with each step\'s kind, and notices a full trip and its shortcuts', () => {
    const h = html({ journey: { sample: 'granite', steps: [
      { from: 'granite', act: 'weather', to: 'sandstone' }, { from: 'sandstone', act: 'bury', to: 'quartzite' }, { from: 'quartzite', act: 'melt', to: 'granite' }, { from: 'granite', act: 'melt', to: 'granite' }] } });
    expect(h).toContain('data-rc-journey="4:full"');
    expect(h).toContain('granite&gt;weather&gt;sandstone:loop');
    expect(h).toContain('quartzite&gt;melt&gt;granite:loop');
    expect(h).toContain('granite&gt;melt&gt;granite:stay');
    expect(h).not.toContain('data-rc-journey-shortcuts');
  });

  it('ends no step when no catalogue rock comes out', () => {
    const m = mount({ journey: { sample: 'basalt', speed: 'rapid' } });
    runAs(m, 'melt', 'igneous');
    expect(m.store.rocks.journey.result.to).toBeNull();
    expect(m.store.rocks.journey.steps).toEqual([]);
    expect(m.store.rocks.journey.sample).toBe('basalt');
    expect(q(m, '[data-rk-journey-result]').textContent).toContain('No rock from this catalogue came out');
  });

  it('keeps only the part of a saved journey that is still a chain', () => {
    const h = html({ journey: { sample: 'slate', steps: [{ from: 'shale', act: 'bury', to: 'slate' }, { from: 'granite', act: 'melt', to: 'granite' }, { from: 'slate', act: 'bury', to: 'phyllite' }] } });
    expect(h).toContain('data-rc-journey="1:part"');
  });

  it('starts a new journey on request', () => {
    const m = mount({ journey: { sample: 'slate', steps: [{ from: 'shale', act: 'bury', to: 'slate' }] } });
    click(m, '[data-rc-journey-reset]');
    expect(m.store.rocks.journey.steps).toEqual([]);
    expect(q(m, '[data-rc-journey]')).toBeNull();
  });
});
