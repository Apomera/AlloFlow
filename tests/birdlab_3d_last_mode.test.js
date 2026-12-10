// BirdLab woodland reopens in the observation mode the student last chose. The
// choice is kept in the saved woodland record (no new storage key, no new text);
// a first visit, or one after choosing Guided study, still starts in Guided study.
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient } from './helpers/stem_widgets_smoke_harness.js';
import { sliceBetween } from './helpers/anchored_slice.js';

const { act } = React;
const toolSource = readFileSync('stem_lab/stem_tool_birdlab.js', 'utf8');
const componentSource = sliceBetween(toolSource, '  function BirdlabResidentStudio(', '  // ── Reduced motion CSS', { file: 'stem_tool_birdlab.js' });
const lightNames = sliceBetween(toolSource, '  var BIRDLAB_LIGHT_NAMES', '  function birdLabCallLevel(', { file: 'stem_tool_birdlab.js' });
const ready = { ready: true, paused: false, mode: 'guided', camera: 'orbit', lighting: 'daylight', speed: 1, phase: 'gliding', label: 'Gliding', altitude: 6, airspeed: 8.3, wingbeat: 0, time: 12 };
let root, host, previousMedia;
// Any controller method the view calls is a no-op spy.
function controller() { return new Proxy({}, { get: (target, key) => target[key] || (target[key] = vi.fn()) }); }
function button(label) { return [...host.querySelectorAll('button')].find((el) => el.textContent === label); }
async function mount(progress, first = ready) {
  let publish, engine;
  window.BirdLab3D = { mount: vi.fn((canvas, options) => { publish = options.onState; engine = controller(); options.onState(first); return engine; }) };
  const View = new Function('loadBirdlab3D', lightNames + componentSource + '\nreturn Birdlab3DObservatory;')(() => Promise.resolve());
  await act(async () => root.render(React.createElement(View, { React, onBack: vi.fn(), onMenu: vi.fn(), progress })));
  return { engine, publish: (next) => act(async () => publish(next)) };
}
const modeCalls = (engine) => engine.setMode.mock.calls.map((call) => call[0]);

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true; previousMedia = window.matchMedia;
  window.matchMedia = vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  host = document.createElement('div'); document.body.appendChild(host); root = ReactDOMClient.createRoot(host);
});
afterEach(async () => {
  if (root) await act(async () => root.unmount());
  host.remove(); window.matchMedia = previousMedia; delete window.BirdLab3D; delete globalThis.IS_REACT_ACT_ENVIRONMENT;
});

describe('BirdLab woodland remembers the last observation mode', () => {
  it('starts a first visit in Guided study', async () => {
    const { engine } = await mount({ woodland: {}, saveWoodland: vi.fn() });
    expect(modeCalls(engine)).toEqual([]);
    expect(button('Guided study').getAttribute('aria-pressed')).toBe('true');
  });

  it('saves the mode the student picks, keeping the rest of the woodland record', async () => {
    const saveWoodland = vi.fn(), tallies = { clear: { moving: 2 } };
    const { engine, publish } = await mount({ woodland: { tallies, surveyAnswer: 'x' }, saveWoodland });
    await act(async () => button('Free roam').click());
    expect(modeCalls(engine)).toEqual(['free']);
    expect(saveWoodland).toHaveBeenLastCalledWith({ tallies, surveyAnswer: 'x', lastMode: 'free' });
    await publish({ mode: 'free' });
    // Pressing the mode already chosen saves nothing new.
    const saves = saveWoodland.mock.calls.length;
    await act(async () => button('Free roam').click());
    expect(saveWoodland.mock.calls.length).toBe(saves);
    await act(async () => button('Guided study').click());
    expect(saveWoodland).toHaveBeenLastCalledWith({ tallies, surveyAnswer: 'x', lastMode: 'guided' });
  });

  it('reopens in Free roam once the scene is ready, and only then', async () => {
    const saveWoodland = vi.fn();
    const { engine, publish } = await mount({ woodland: { lastMode: 'free' }, saveWoodland }, { ...ready, ready: false });
    expect(modeCalls(engine)).toEqual([]);
    await publish({ ready: true });
    expect(modeCalls(engine)).toEqual(['free']);
    await publish({ mode: 'free', time: 13 });
    expect(modeCalls(engine)).toEqual(['free']);
    // Restoring is not a new choice, so the record is left alone.
    expect(saveWoodland).not.toHaveBeenCalled();
  });

  it('stays in Guided study when that was the last choice, and with no saved record at all', async () => {
    let { engine } = await mount({ woodland: { lastMode: 'guided' }, saveWoodland: vi.fn() });
    expect(modeCalls(engine)).toEqual([]);
    await act(async () => root.unmount());
    root = ReactDOMClient.createRoot(host);
    ({ engine } = await mount(undefined));
    expect(modeCalls(engine)).toEqual([]);
    // Without a host record the toggle still works.
    await act(async () => button('Free roam').click());
    expect(modeCalls(engine)).toEqual(['free']);
  });
});
