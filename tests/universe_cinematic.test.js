// The Universe time-lapse's cinematic 3D view (2026-12-26).
//
// The picture itself needs a GPU, so these tests pin what can be checked without
// one: the gravity simulation behaves like gravity, the camera and Earth logic
// match the story, and a device that cannot draw 3D always ends up on the diagram.
//
// UNIVERSE_TOOL_UNDER_TEST points the suite at another copy, for mutation checks.
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const TOOL = process.env.UNIVERSE_TOOL_UNDER_TEST || 'stem_lab/stem_tool_universe.js';
let pure;

// A WebGL2 context that passes the capability check but cannot draw anything.
function stubWebGL() {
  vi.stubGlobal('WebGL2RenderingContext', class {});
  const gl = { createVertexArray() {}, getExtension: () => ({ loseContext() {} }), getParameter: () => 16, MAX_VERTEX_TEXTURE_IMAGE_UNITS: 1 };
  const flat = new Proxy({}, { get: (_t, prop) => prop === 'createImageData' ? (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : /^create(Linear|Radial)Gradient$/.test(prop) ? () => ({ addColorStop() {} }) : () => {}, set: () => true });
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation((type) => type === 'webgl2' ? gl : flat);
}
function load() { resetStemLab(); const config = loadTool(TOOL, 'universe'); pure = window.__universePure; return config; }
const show = (data) => renderTool('universe', { universe: { tutorialDismissed: true, ...data } });
const parse = (html) => { const host = document.createElement('div'); host.innerHTML = html; return host; };

beforeEach(() => { load(); });
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); document.documentElement.classList.remove('theme-contrast'); });

describe('The gravity simulation', () => {
  let seeds, keys;
  beforeAll(() => {
    load(); keys = [];
    for (const step of pure.universeGravitySim(32, 42)) { if (step && step.kind === 'seeds') seeds = step; else if (step) keys.push(step); }
  });
  const spread = (key) => { let sum = 0; for (let i = 0; i < key.data.length; i += 4) sum += key.data[i] ** 2 + key.data[i + 1] ** 2 + key.data[i + 2] ** 2; return Math.sqrt(sum / (key.data.length / 4)); };

  it('runs from the young universe to today without losing or breaking anything', () => {
    expect(seeds.linear.length).toBe(32 ** 3);
    expect(keys.map((key) => key.index)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    expect(keys[8].a).toBeCloseTo(1, 6);
    keys.forEach((key) => { expect(key.data.length).toBe(4 * 32 ** 3); expect(key.data.every(Number.isFinite), 'snapshot ' + key.index).toBe(true); });
  });

  // Movement should track the growth factor. The 64³ run learners normally see holds that
  // within 5%; the 32³ fallback's coarser grid softens small-scale gravity and lags by 17%.
  const drift = (run) => { const rates = run.map((key) => spread(key) / key.growth); return Math.max(...rates) / Math.min(...rates); };
  it('spreads matter at the rate theory predicts, at full size', () => {
    const full = [];
    for (const step of pure.universeGravitySim(64, 42)) if (step && step.kind === 'key') full.push(step);
    expect(drift(full)).toBeLessThan(1.07);
  }, 60000);

  it('piles matter into dense knots, even in the coarser fallback', () => {
    const peak = (key) => { let top = 0; for (let i = 3; i < key.data.length; i += 4) top = Math.max(top, key.data[i]); return top; };
    expect(drift(keys)).toBeLessThan(1.2);
    expect(peak(keys[0])).toBeLessThan(5);
    expect(peak(keys[8]) / peak(keys[0]), 'knots today against the start').toBeGreaterThan(8);
  });

  it('gives every device the same universe', () => {
    let again = null;
    for (const step of pure.universeGravitySim(32, 42)) if (step && step.kind === 'key') { again = step; break; }
    expect(Array.from(again.data.slice(0, 400))).toEqual(Array.from(keys[0].data.slice(0, 400)));
  });

  it('grows structure in step with the size of the universe', () => {
    expect(pure.universeGrowthAt(1)).toBe(1);
    // While matter dominated, growth followed the scale factor; dark energy slowed it later.
    expect(pure.universeGrowthAt(0.2) / pure.universeGrowthAt(0.1)).toBeCloseTo(2, 1);
    expect(pure.universeGrowthAt(0.5)).toBeGreaterThan(0.55);
  });
});

describe('Where the camera looks', () => {
  const clock = (age) => pure.universeSceneClock(age), at = (lens, age) => pure.universeLensScale(lens, clock(age), age);

  it('follows the story from the web to our galaxy, the young Sun, Earth and back out', () => {
    expect([0, 0.2, 2, 5, 9.2, 12, 13.8, 13.81].map((age) => at('auto', age))).toEqual([0, 0, 0, 1, 2, 3, 0, 0]);
  });

  it('refuses a place that does not exist yet, and says which way it is out of reach', () => {
    expect(pure.universeLensBlocked('galaxy', clock(0.05), 0.05)).toBe('early');
    expect(pure.universeLensBlocked('world', clock(5), 5)).toBe('early');
    expect(pure.universeLensBlocked('world', clock(13.81), 13.81)).toBe('late');
    expect(pure.universeLensBlocked('web', clock(0), 0)).toBe('');
    expect(at('world', 5), 'a blocked lens falls back to the story').toBe(1);
    expect(at('galaxy', 13.8)).toBe(1);
  });

  it('knows which view holds each object it sends the camera to', () => {
    const lenses = pure.UNIVERSE_LENSES.map((lens) => lens.id);
    Object.entries(pure.UNIVERSE_KIND_LENS).forEach(([kind, lens]) => { expect(pure.UNIVERSE_SCENE_KINDS[kind], kind).toBeTruthy(); expect(lenses).toContain(lens); });
    Object.keys(pure.UNIVERSE_CINEMATIC_MODEL).forEach((kind) => expect(pure.UNIVERSE_SCENE_KINDS[kind], kind).toBeTruthy());
  });

  it('reports a believable width for each view', () => {
    const frame = [1, 1, 1, 1], wide = (zoom, planets) => pure.universeViewWidth(zoom, frame, 1, planets);
    expect(wide(0)).toBeCloseTo(578e6, -6);
    expect(wide(3) * 9.4607e12, 'Earth radius in km').toBeCloseTo(6371, 0);
    expect(wide(2, 1) * 63241, 'the outer planets, in Earth–Sun distances').toBeCloseTo(31, 0);
    expect(wide(0.5)).toBeLessThan(wide(0)); expect(wide(0.5)).toBeGreaterThan(wide(1));
    expect(pure.universeWidthLabel(460e6)).toBe('460 million light-years');
    expect(pure.universeWidthLabel(100000)).toBe('100,000 light-years');
    expect(pure.universeWidthLabel(22000 / 9.4607e12)).toBe('22,000 km');
    expect(pure.universeWidthLabel(0)).toBe('');
  });
});

describe('Earth through time', () => {
  it('leaves the plates in place today and gathers them into Pangaea', () => {
    const today = pure.universePlateMatrices(1, new Float32Array(72)), then = pure.universePlateMatrices(0, new Float32Array(72));
    const lonLat = (m, plate, lon, lat) => {
      // The shader turns a point on the globe back to the plate's own map, so undo that here.
      const r = Math.PI / 180, p = [Math.cos(lat * r) * Math.sin(lon * r), Math.sin(lat * r), Math.cos(lat * r) * Math.cos(lon * r)], o = plate * 9;
      const v = [0, 1, 2].map((c) => m[o + c * 3] * p[0] + m[o + c * 3 + 1] * p[1] + m[o + c * 3 + 2] * p[2]);
      return [Math.atan2(v[0], v[2]) / r, Math.asin(Math.max(-1, Math.min(1, v[1]))) / r];
    };
    for (let plate = 0; plate < 8; plate++) for (let k = 0; k < 9; k++) expect(today[plate * 9 + k]).toBeCloseTo(k % 4 === 0 ? 1 : 0, 5);
    // Every plate only turns: lengths and angles survive.
    for (let plate = 0; plate < 8; plate++) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
      let sum = 0; for (let k = 0; k < 3; k++) sum += then[plate * 9 + a * 3 + k] * then[plate * 9 + b * 3 + k];
      expect(sum).toBeCloseTo(a === b ? 1 : 0, 5);
    }
    // The Atlantic closes: some pair of plates now an ocean apart sat side by side.
    expect(lonLat(today, 0, 20, 5)[0]).toBeCloseTo(20, 3);
    expect(Math.abs(lonLat(then, 0, 20, 5)[1] - 5) + Math.abs(lonLat(then, 0, 20, 5)[0] - 20)).toBeGreaterThan(5);
  });

  it('is molten first, freezes over once, turns green late and lights up last', () => {
    const look = pure.universeEarthLook;
    expect(look(9.28).molten).toBeGreaterThan(0.9); expect(look(10).molten).toBe(0);
    expect(look(13.1).ice).toBeLessThan(0.1); expect(look(13.3).ice).toBeGreaterThan(0.9);
    expect(look(12).green).toBe(0); expect(look(13.6).green).toBe(1);
    expect(look(13.73).hit).toBe(0); expect(look(13.7345).hit).toBeGreaterThan(0.8); expect(look(13.79).hit).toBeLessThan(0.01);
    expect(look(13.79).city).toBe(0); expect(look(13.8).city).toBe(1);
    expect(look(13.8).plates).toBe(1);
  });
});

describe('Choosing between 3D and the diagram', () => {
  it('shows the diagram, with no 3D controls, where WebGL is missing', () => {
    expect(pure.universeCosmosSupported()).toBe(false);
    const host = parse(show({ cosmicTime: 13.8, sceneView: 'cinematic' }));
    expect(host.querySelector('[data-universe-canvas]').dataset.view).toBe('diagram');
    expect(host.querySelector('.uni-cosmos, .uni-camera, .uni-view-toggle, .uni-cinematic')).toBe(null);
  });

  it('opens in 3D where it can, and says plainly what is simulated and what is artwork', () => {
    stubWebGL(); load();
    const host = parse(show({ cosmicTime: 13.8 })), note = host.querySelector('#universe-model-note').textContent;
    expect(host.querySelector('[data-universe-canvas]').dataset.view).toBe('cinematic');
    expect(host.querySelector('.uni-cosmos').getAttribute('aria-hidden')).toBe('true');
    ['262,144', 'gravity only', 'illustrative', 'artwork', 'not telescope footage'].forEach((words) => expect(note).toContain(words));
  });

  it('keeps the diagram for a learner who chose it, and in high contrast until 3D is asked for', () => {
    stubWebGL(); load();
    const view = (data) => parse(show(data)).querySelector('[data-universe-canvas]').dataset.view;
    expect(view({ sceneView: 'diagram' })).toBe('diagram');
    document.documentElement.classList.add('theme-contrast');
    expect(view({})).toBe('diagram');
    expect(view({ sceneView: 'cinematic' })).toBe('cinematic');
  });

  it('gives every mouse move a named button, in the page and in full screen', () => {
    stubWebGL(); load();
    const host = parse(show({ cosmicTime: 13.8 })), bars = [...host.querySelectorAll('.uni-camera')];
    expect(bars.length).toBe(2);
    expect(bars.filter((bar) => bar.closest('#universe-scene')).length).toBe(1);
    expect(new Set(bars.map((bar) => bar.getAttribute('aria-label'))).size, 'each bar has its own name').toBe(2);
    bars.forEach((bar) => ['Turn left', 'Turn right', 'Look from higher', 'Look from lower', 'Move closer', 'Move farther away'].forEach((name) => expect(bar.querySelector('[aria-label="' + name + '"]'), name).toBeTruthy()));
  });

  it('switches off places that have not formed, with the reason in words', () => {
    stubWebGL(); load();
    const bar = parse(show({ cosmicTime: 0.05, sceneLens: 'world' })).querySelector('.uni-camera'), off = [...bar.querySelectorAll('button:disabled')];
    expect(off.map((button) => button.textContent)).toEqual(['Our galaxyNot formed yet', 'Our worldNot formed yet']);
    expect(bar.querySelector('[aria-pressed="true"]').textContent).toBe('Follow the story');
  });

  it('describes objects as this picture draws them', () => {
    const card = (data) => parse(show({ cosmicTime: 13.8, sceneInspect: { kind: 'earth', id: 'earth:zoom' }, ...data })).querySelector('.uni-scene-card').textContent;
    expect(card({})).toContain('zoom window');
    stubWebGL(); load();
    expect(card({})).toContain('The camera has zoomed in');
    expect(card({ sceneView: 'diagram' })).toContain('zoom window');
  });
});

describe('When the 3D view cannot run after all', () => {
  async function withScene(check) {
    const { act } = React, frames = [], restore = [], said = [];
    stubWebGL();
    vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => frames.push(cb));
    [['offsetWidth', 640], ['offsetHeight', 360]].forEach(([prop, size]) => {
      const before = Object.getOwnPropertyDescriptor(HTMLElement.prototype, prop);
      Object.defineProperty(HTMLElement.prototype, prop, { configurable: true, get() { return size; } });
      restore.push(() => Object.defineProperty(HTMLElement.prototype, prop, before));
    });
    vi.spyOn(Element.prototype, 'getClientRects').mockReturnValue([{}]);
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ top: 0, left: 0, right: 640, bottom: 360, width: 640, height: 360 });
    const config = load(), host = document.createElement('div');
    document.body.appendChild(host);
    const root = ReactDOMClient.createRoot(host);
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    try {
      function Harness() { const [toolData, setToolData] = React.useState({ universe: { tutorialDismissed: true, cosmicTime: 13.8 } }); return config.render(makeCtx({ toolData, setToolData, announceToSR: (text) => said.push(text) })); }
      await act(async () => root.render(React.createElement(Harness)));
      expect(host.querySelector('[data-universe-canvas]').dataset.view).toBe('cinematic');
      await check(host, said, (i) => act(async () => { frames.splice(0).forEach((cb) => cb(i * 16)); }));
    } finally { await act(async () => root.unmount()); host.remove(); restore.forEach((undo) => undo()); }
  }

  it('drops to the diagram and tells the learner', async () => {
    await withScene(async (host, said, frame) => {
      for (let i = 0; i < 6; i++) await frame(i);
      expect(host.querySelector('[data-universe-canvas]').dataset.view).toBe('diagram');
      expect(host.querySelector('.uni-cosmos, .uni-view-toggle')).toBe(null);
      expect(host.querySelector('#universe-model-note').textContent).toContain('The 3D view stopped on this device');
      expect(said.some((text) => text.includes('3D view stopped'))).toBe(true);
    });
  });

  it('frees the old picture before starting again when the graphics card drops it', async () => {
    await withScene(async (host, _said, frame) => {
      // A view that was running, and now has no frame to give: a lost graphics context.
      const el = host.querySelector('[data-universe-canvas]'), glass = document.createElement('canvas'), dispose = vi.fn();
      host.querySelector('.uni-cosmos').appendChild(glass);
      el._cosmos = { canvas: glass, dispose, view: {}, frame: () => null };
      await frame(0);
      expect(dispose).toHaveBeenCalledTimes(1);
      expect(glass.isConnected).toBe(false);
      expect(el._cosmos).toBe(null);
      expect(el.dataset.view, 'one lost context is worth another try').toBe('cinematic');
    });
  });
});
