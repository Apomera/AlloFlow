// The Rock Cycle transformation machine became Rocks & Minerals' "Rock's
// journey" mode on 2026-11-29. These are the machine's behaviours, ported to
// the mode: a run completes and names a real product, the controls come back,
// runs are counted, carbonates carry their caveat, old saves are read.
// (The machine's own SVG scene and its specimen swatches were retired with it.)
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { React, ReactDOMClient, ReactDOMServer, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

vi.setConfig({ testTimeout: 60000 });
const ROCKS_FILE = 'stem_lab/stem_tool_rocks.js';
const SRC = readFileSync(ROCKS_FILE, 'utf8');
const act = React.act;
const mounts = [];
beforeEach(() => { resetStemLab(); delete window.matchMedia; loadTool(ROCKS_FILE, 'rocks'); global.IS_REACT_ACT_ENVIRONMENT = true; });
afterEach(() => {
  mounts.splice(0).forEach(({ root, host }) => { act(() => root.unmount()); host.remove(); });
  vi.useRealTimers(); delete window.matchMedia; global.IS_REACT_ACT_ENVIRONMENT = false;
});
function mount(rocks, extra) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = ReactDOMClient.createRoot(host);
  const store = Object.assign({ rocks: Object.assign({ mode: 'journey' }, rocks) }, extra || {});
  const toasts = [];
  let redraw;
  function Harness() {
    const [, s] = React.useState(0); redraw = () => s((x) => x + 1);
    return window.StemLab._registry.rocks.render(makeCtx({ toolData: store, addToast: (...a) => toasts.push(a),
      setToolData(u) { Object.assign(store, typeof u === 'function' ? u(store) : u); redraw(); } }));
  }
  act(() => root.render(React.createElement(Harness)));
  const m = { host, root, store, toasts };
  mounts.push(m);
  return m;
}
const q = (m, s) => m.host.querySelector(s);
const click = (m, s) => { const el = q(m, s); expect(el, s).toBeTruthy(); act(() => el.click()); };
const html = (rocks) => ReactDOMServer.renderToStaticMarkup(React.createElement(() => window.StemLab._registry.rocks.render(makeCtx({ toolData: { rocks: Object.assign({ mode: 'journey' }, rocks) } }))));

describe('Rock\'s journey (was the transformation machine)', () => {
  it('registers both tool ids from one file', () => {
    expect(window.StemLab._registry.rocks).toBeTruthy();
    expect(window.StemLab._registry.rockCycle).toBeTruthy();
  });

  it('renders without throwing on a fresh state', () => {
    const m = html({});
    expect(m).toContain('data-rk-journey="ready"');
    expect(m).toContain('data-rk-journey-run="locked"');
  });

  it('completes a run and names a specific, real product', () => {
    const m = mount({ journey: { sample: 'limestone', act: 'bury', grade: 0.5, pred: 'metamorphic' } });
    click(m, '[data-rk-journey-run]');
    expect(m.store.rocks.journey.result.to).toBe('marble');
    expect(q(m, '[data-rk-journey-result]').textContent).toContain('Limestone became Marble.');
    expect(q(m, '[data-rk-journey-open="marble"]')).toBeTruthy();
  });

  it('gives the controls back after a run (the stuck-forever regression)', () => {
    const m = mount({ journey: { sample: 'shale', act: 'bury', grade: 0.3, pred: 'metamorphic' } });
    click(m, '[data-rk-journey-run]');
    expect(q(m, '[data-rk-journey-act="melt"]').disabled).toBe(false);
    click(m, '[data-rk-journey-act="melt"]');
    click(m, '[data-rk-journey-pred="igneous"]');
    expect(q(m, '[data-rk-journey-run]').disabled).toBe(false);
  });

  it('can be run repeatedly and counts each run', () => {
    const m = mount({ journey: { sample: 'granite', act: 'weather', dist: 0.5, pred: 'sedimentary' } });
    for (let i = 0; i < 3; i++) {
      if (i) { click(m, '[data-rk-journey-act="weather"]'); click(m, '[data-rk-journey-pred="sedimentary"]'); }
      click(m, '[data-rk-journey-run]');
    }
    expect(m.store.rocks.journeyRuns).toBe(3);
    expect(m.store.rocks.journey.n).toBe(3);
  });

  it('ignores another run while one is being revealed', () => {
    window.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {} });
    vi.useFakeTimers();
    const m = mount({ journey: { sample: 'shale', act: 'bury', grade: 0.3, pred: 'metamorphic' } });
    click(m, '[data-rk-journey-run]');
    expect(q(m, '[data-rk-journey-run]').disabled).toBe(true);
    act(() => q(m, '[data-rk-journey-run]').click());
    expect(m.store.rocks.journeyRuns).toBe(1);
    act(() => { vi.advanceTimersByTime(2600); });
  });

  it('flags the carbonate melting simplification instead of asserting it', () => {
    const m = html({ journey: { sample: 'marble', result: { from: 'marble', act: 'melt', n: 1, pred: 'igneous', set: { speed: 'slow' } } } });
    expect(m).toContain('data-rk-journey-caveat');
    expect(m).toContain('Model limit:');
    expect(m).toContain('CO₂');
  });

  it('a new setup clears the last result', () => {
    const m = mount({ journey: { sample: 'shale', act: 'bury', grade: 0.3, pred: 'metamorphic' } });
    click(m, '[data-rk-journey-run]');
    expect(q(m, '[data-rk-journey-result]')).toBeTruthy();
    click(m, '[data-rk-journey-pick="basalt"]');
    expect(q(m, '[data-rk-journey-result]')).toBeNull();
    expect(m.store.rocks.journey.sample).toBe('basalt');
    expect(m.store.rocks.journey.steps).toEqual([]);
  });

  it('reads old machine saves into the journey, never printing undefined', () => {
    const m = mount({}, { rockCycle: { startingRock: 'igneous', transformationResult: { id: 'x', desc: 'old' }, transformsRun: 2 } });
    expect(m.host.textContent).not.toContain('undefined');
  });

  it('passes toast messages as strings, never objects', () => {
    const m = mount({ cycleInteractions: 2, journey: { sample: 'granite', act: 'weather', dist: 0.5, pred: 'sedimentary' } });
    vi.useFakeTimers();
    click(m, '[data-rk-journey-run]');
    act(() => { vi.advanceTimersByTime(10); });
    expect(m.toasts.length).toBeGreaterThan(0);
    m.toasts.forEach((t) => expect(typeof t[0]).toBe('string'));
  });

  it('the cards a result opens are the catalogue\'s own', () => {
    const m = mount({ journey: { sample: 'limestone', act: 'bury', grade: 0.5, pred: 'metamorphic' } });
    click(m, '[data-rk-journey-run]');
    click(m, '[data-rk-journey-open="marble"]');
    expect(m.store.rocks.mode).toBe('rocks');
    expect(m.store.rocks.selectedRock).toBe('marble');
    expect(SRC).not.toContain("registerTool('rockCycle', {\n    // 🔬");
  });
});
