// Volume (3D Volume Explorer) visuals pass, 2026-11-29.
// Pins the pictures to the numbers they draw:
//  - Count by layers: the running count is (layers shown) x (l x w), the layer count is h,
//    and the last frame of "Stack the layers" is the whole box (= l x w x h).
//  - Pour test: cone/cylinder and pyramid/box levels come from the volume formulas
//    (three full pointed solids fill the container), volumes hidden until it is full.
//  - Cross-section picture: the cut cubes are the voxel layer the cut slider names.
//  - Displacement: the drawn rise equals final - baseline at 2.5 px per mL; 1 cm cubes = mL.
//  - Answer integrity: nothing prints an open question's volume (word stories, slider
//    challenges, the predictor), including the 3D label and the same-volume panel.
//  - Hostile saved state (junk / zero / huge dimensions, junk cut layer) still renders.
// VOLUME_VISUALS_SRC=<path> runs the suite against another copy (fail-first on start.js).
import fs from 'node:fs';
import vm from 'node:vm';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const SOURCE = process.env.VOLUME_VISUALS_SRC || 'stem_lab/stem_tool_volume.js';
const CODE = fs.readFileSync(SOURCE, 'utf8');

const mounted = [];
let latest = null;
let xp = [];
let said = [];
let fonts = [];

beforeEach(() => { resetStemLab(); loadTool(SOURCE, 'volume'); latest = null; xp = []; said = []; fonts = []; });
afterEach(async () => {
  while (mounted.length) {
    const { root, container } = mounted.pop();
    await React.act(async () => root.unmount());
    container.remove();
  }
  vi.useRealTimers();
  vi.restoreAllMocks();
  delete window.matchMedia;
});

function stubCanvas() {
  window.HTMLCanvasElement.prototype.getContext = function () {
    const noop = function () {};
    const c = {
      scale: noop, fillRect: noop, save: noop, translate: noop, rotate: noop,
      beginPath: noop, moveTo: noop, lineTo: noop, closePath: noop,
      rect: noop, arc: noop, ellipse: noop, fill: noop, stroke: noop,
      restore: noop, fillText: noop, setTransform: noop, clearRect: noop,
      measureText: function () { return { width: 0 }; },
    };
    Object.defineProperty(c, 'font', { set(v) { fonts.push(v); }, get() { return ''; } });
    return c;
  };
  globalThis.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
}
function reducedMotion(on) {
  window.matchMedia = function (q) {
    return { matches: !!on && /reduce/.test(q), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} };
  };
}

async function mountVolume(initial) {
  stubCanvas();
  const cfg = window.StemLab._registry.volume;
  const container = document.createElement('div');
  document.body.appendChild(container);
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  function Host() {
    const [toolData, setToolData] = React.useState({ _volume: initial });
    latest = toolData._volume || {};
    return cfg.render(makeCtx({
      toolData, setToolData,
      awardXP: function (id, amt, why) { xp.push(why); },
      announceToSR: function (m) { said.push(String(m)); },
    }));
  }
  const root = ReactDOMClient.createRoot(container);
  await React.act(async () => { root.render(React.createElement(Host)); });
  mounted.push({ root, container });
  return container;
}
async function click(el) { expect(el, 'element to click').toBeTruthy(); await React.act(async () => { el.click(); }); }
const text = (c) => c.textContent.replace(/\s+/g, ' ');
const byText = (c, t) => [...c.querySelectorAll('button')].find((b) => b.textContent.includes(t));
const allLabels = (c) => [...c.querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label')).join(' | ');
const pure = () => window.__alloVolumePure || {};

// The tool's own voxelizer, sliced from the source the same way bug_sweep_wave11 does.
function voxelizer() {
  const m = CODE.match(/function voxelizeShape\(s, l, w, h\)[\s\S]*?\n      \}/);
  const box = {};
  vm.runInNewContext(m[0] + '\nthis.voxelizeShape = voxelizeShape;', box);
  return box.voxelizeShape;
}

describe('count by layers: the picture counts what the formula multiplies', () => {
  it('running count = layers shown x (l x w); the layer count is h; total = l x w x h = prism cube count', () => {
    const P = pure();
    expect(typeof P.volumeLayerStack).toBe('function');
    const vox = voxelizer();
    for (let l = 1; l <= 10; l += 3) for (let w = 1; w <= 10; w += 2) for (let h = 1; h <= 10; h += 4) {
      const full = P.volumeLayerStack(l, w, h);
      expect(full.layers).toBe(h);
      expect(full.total).toBe(l * w * h);
      expect(full.total).toBe(vox('prism', l, w, h).length);
      for (let n = 0; n <= h; n++) {
        const m = P.volumeLayerStack(l, w, h, n);
        expect(m.running).toBe(n * l * w);
        expect(m.running).toBe(vox('prism', l, w, h).filter((v) => v.z < n).length);
        expect(m.complete).toBe(n === h);
      }
    }
  });

  it('the Stack run shows layers 1..h and ends on the whole box; reduced motion shows only the end', () => {
    const P = pure();
    expect(P.volumeStackSequence(4, false)).toEqual([1, 2, 3, 4]);
    expect(P.volumeStackSequence(4, true)).toEqual([4]);
    expect(P.volumeStackSequence(10, false).length).toBe(10);
    expect(P.volumeStackSequence(0, false)).toEqual([]);
    expect(P.volumeStackSequence(1e9, false).length).toBe(10);
  });

  it('hostile inputs: half units and out-of-range sides are not drawn as whole cubes', () => {
    const P = pure();
    expect(P.volumeLayerStack(2.5, 2, 2).whole).toBe(false);
    expect(P.volumeLayerStack(0, 2, 2).whole).toBe(false);
    expect(P.volumeLayerStack(11, 2, 2).whole).toBe(false);
    expect(P.volumeLayerStack(3, 2, 4, NaN).shown).toBe(0);
    expect(P.volumeLayerStack(3, 2, 4, 99).shown).toBe(4);
  });

  it('renders the count beside the Layers slider, and it follows the slider', async () => {
    const c = await mountVolume({ mode: 'slider', shape: 'prism', dims: { l: 3, w: 2, h: 4 } });
    const fig = c.querySelector('[data-vol-fig="layers"]');
    expect(fig).toBeTruthy();
    expect(fig.querySelector('#volume-visible-layers'), 'the Layers slider lives in the figure').toBeTruthy();
    expect(text(fig)).toContain('4 of 4 layers × 6 cubes each = 24');
    expect(text(fig)).toContain('3 × 2 × 4 = 24');
    const c2 = await mountVolume({ mode: 'slider', shape: 'prism', dims: { l: 3, w: 2, h: 4 }, showLayers: 2 });
    expect(text(c2.querySelector('[data-vol-fig="layers"]'))).toContain('2 of 4 layers × 6 cubes each = 12');
  });

  it('Stack the layers steps the shared showLayers 1..h, gives no XP or badge, and announces the product', async () => {
    reducedMotion(false);
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const c = await mountVolume({ mode: 'slider', shape: 'prism', dims: { l: 3, w: 2, h: 4 }, badges: {} });
    const seen = [];
    await click(c.querySelector('[data-volume-stack-run]'));
    seen.push(latest.showLayers);
    for (let i = 0; i < 4; i++) {
      await React.act(async () => { vi.advanceTimersByTime(700); });
      seen.push(latest.showLayers);
    }
    expect(seen.slice(0, 4)).toEqual([1, 2, 3, 4]);
    expect(latest.showLayers).toBe(4);
    expect(xp).toEqual([]);
    expect(latest.badges.layerMaster).toBeFalsy();
    expect(said.join(' ')).toContain('4 × 6 = 24');
  });

  it('reduced motion: one step straight to the whole box', async () => {
    reducedMotion(true);
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const c = await mountVolume({ mode: 'slider', shape: 'prism', dims: { l: 3, w: 2, h: 4 }, showLayers: 1 });
    await click(c.querySelector('[data-volume-stack-run]'));
    expect(latest.showLayers).toBe(4);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('a run stops when the picture leaves the page (no writes after unmount)', async () => {
    reducedMotion(false);
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const c = await mountVolume({ mode: 'slider', shape: 'prism', dims: { l: 3, w: 2, h: 4 } });
    await click(c.querySelector('[data-volume-stack-run]'));
    expect(latest.showLayers).toBe(1);
    await click(c.querySelector('#stem-volume-tab-freeform'));
    await React.act(async () => { vi.advanceTimersByTime(5000); });
    expect(latest.showLayers).toBe(1);
  });
});

describe('pour test: the one-third relationship from the tool’s own formulas', () => {
  it('3 full cones fill the cylinder and 3 pyramids fill the box, for any base and height', () => {
    const P = pure();
    for (const [l, w, h] of [[4, 4, 6], [3, 2, 5], [10, 1, 10], [0.5, 0.5, 0.5], [7, 3, 2]]) {
      for (const shape of ['cone', 'cylinder', 'pyramid', 'prism']) {
        const m = P.volumeThirdPour(shape, l, w, h, 0);
        expect(m.valid).toBe(true);
        expect(m.pointedVolume).toBeCloseTo(P.volumeAnalyticVolume(m.pointed, l, w, h), 10);
        expect(m.containerVolume).toBeCloseTo(P.volumeAnalyticVolume(m.container, l, w, h), 10);
        expect(m.pointedVolume * 3).toBeCloseTo(m.containerVolume, 9);
        expect(m.poursToFill).toBe(3);
        expect(P.volumeThirdPour(shape, l, w, h, 2).full).toBe(false);
        const three = P.volumeThirdPour(shape, l, w, h, 3);
        expect(three.full).toBe(true);
        expect(three.levels.map((x) => Math.round(x * 1e9) / 1e9)).toEqual([0.333333333, 0.666666667, 1]);
      }
    }
    expect(P.volumeAnalyticVolume('cylinder', 4, 4, 6)).toBeCloseTo(Math.PI * 4 * 6, 10);
    expect(P.volumeAnalyticVolume('cone', 4, 4, 6)).toBeCloseTo(Math.PI * 4 * 6 / 3, 10);
    expect(P.volumeAnalyticVolume('pyramid', 3, 2, 5)).toBeCloseTo(10, 10);
    expect(P.volumeAnalyticVolume('prism', 3, 2, 5)).toBe(30);
  });

  it('hostile: zero or junk sides give no pour picture; pours are capped', () => {
    const P = pure();
    expect(P.volumeThirdPour('cone', 0, 4, 6, 1).valid).toBe(false);
    expect(P.volumeThirdPour('cone', 'x', 4, 6, 1).valid).toBe(false);
    expect(P.volumeThirdPour('cone', 4, 4, 6, 1e9).pours).toBe(6);
    expect(P.volumeThirdPour('cone', 4, 4, 6, 1e9).fraction).toBe(1);
  });

  it('predict first, then pour; the drawn level is the model fraction; volumes wait for a full container; no XP', async () => {
    const c = await mountVolume({ mode: 'slider', shape: 'cone', dims: { l: 4, w: 4, h: 6 }, score: { correct: 0, total: 0 } });
    const fig = () => c.querySelector('[data-vol-fig="pour"]');
    expect(fig()).toBeTruthy();
    const pourBtn = () => fig().querySelector('[data-volume-pour]');
    expect(pourBtn().disabled, 'pour locked before a prediction').toBe(true);
    expect(text(fig())).not.toContain('25.13');
    await click([...fig().querySelectorAll('[role="radio"]')].find((b) => b.textContent === '3'));
    const fractions = [];
    for (let i = 0; i < 3; i++) {
      await click(pourBtn());
      fractions.push(Number(fig().querySelector('[data-vol-pour-fraction]').getAttribute('data-vol-pour-fraction')));
      if (i < 2) expect(text(fig()), 'volumes stay hidden mid-test').not.toContain('75.4');
    }
    expect(fractions).toEqual([0.333333, 0.666667, 1]);
    expect(pourBtn().disabled).toBe(true);
    expect(text(fig())).toContain('Full after 3 pours');
    expect(text(fig())).toContain('Your prediction matched');
    expect(text(fig())).toContain('cone = 25.13');
    expect(text(fig())).toContain('cylinder = 75.4');
    expect(xp).toEqual([]);
    expect(latest.score).toEqual({ correct: 0, total: 0 });
  });

  it('changing a dimension starts a fresh pour test', async () => {
    const c = await mountVolume({ mode: 'slider', shape: 'pyramid', dims: { l: 3, w: 3, h: 3 }, pourKey: 'square:3x3x2', pourN: 3, pourPred: 3 });
    const fig = c.querySelector('[data-vol-fig="pour"]');
    expect(fig.querySelector('[data-vol-pour-fraction]').getAttribute('data-vol-pour-fraction')).toBe('0');
    expect(fig.querySelector('[data-volume-pour]').disabled).toBe(true);
  });
});

describe('cross-section picture matches the cut slider', () => {
  it('outline scale: prism/cylinder 1, cone/pyramid 1 - (layer + 0.5) / h; junk layers clamp', () => {
    const P = pure();
    expect(P.volumeSliceOutline('prism', 4, 3, 5, 2).scale).toBe(1);
    expect(P.volumeSliceOutline('cylinder', 4, 3, 5, 2).round).toBe(true);
    expect(P.volumeSliceOutline('cone', 4, 4, 6, 2).scale).toBeCloseTo(1 - 2.5 / 6, 12);
    expect(P.volumeSliceOutline('pyramid', 4, 4, 6, 99).layer).toBe(5);
    expect(P.volumeSliceOutline('pyramid', 4, 4, 6, -3).layer).toBe(0);
    expect(P.volumeSliceOutline('pyramid', 4, 4, 6, 'abc').layer).toBe(0);
  });

  it('the filled cells are the voxel layer named by the slider, counted from 1', async () => {
    const vox = voxelizer();
    const c = await mountVolume({ mode: 'slider', shape: 'cone', dims: { l: 4, w: 4, h: 6 }, showCrossSection: true, crossSectionLayer: 2 });
    const fig = c.querySelector('[data-vol-fig="slice"]');
    expect(fig).toBeTruthy();
    const filled = [...fig.querySelectorAll('rect')].filter((r) => r.getAttribute('fill') === '#fb7185').length;
    expect(filled).toBe(vox('cone', 4, 4, 6).filter((v) => v.z === 2).length);
    expect(fig.getAttribute('aria-label')).toContain('layer 3 of 6');
    expect(text(c)).toContain('The cut face at layer 3 has area');
  });

  it('a junk saved cut layer renders the top or bottom layer instead of NaN', async () => {
    const c = await mountVolume({ mode: 'slider', shape: 'prism', dims: { l: 3, w: 3, h: 4 }, showCrossSection: true, crossSectionLayer: 'abc' });
    expect(text(c)).not.toContain('NaN');
    const c2 = await mountVolume({ mode: 'slider', shape: 'prism', dims: { l: 3, w: 3, h: 4 }, showCrossSection: true, crossSectionLayer: 99 });
    expect(c2.querySelector('[data-vol-fig="slice"]').getAttribute('aria-label')).toContain('layer 4 of 4');
    expect(text(c2)).not.toContain('NaN');
  });
});

describe('folding net closes into the box it came from', () => {
  it('Back hangs on Bottom, which hangs on Front; the six faces are the prism’s faces and sum to its surface area', async () => {
    const c = await mountVolume({ mode: 'slider', shape: 'prism', dims: { l: 3, w: 2, h: 4 }, showNet: true, netInteractive: true, netFold: 1 });
    const f = (n) => c.querySelector('[data-volume-net-face="' + n + '"]');
    for (const n of ['Front', 'Top', 'Bottom', 'Back', 'Left', 'Right']) expect(f(n), n).toBeTruthy();
    for (const n of ['Top', 'Bottom', 'Left', 'Right']) expect(f(n).parentElement, n + ' hinged on Front').toBe(f('Front'));
    expect(f('Back').parentElement, 'Back hinged on Bottom').toBe(f('Bottom'));
    const u = parseFloat(f('Front').style.width) / 3;
    const size = (n) => [Math.round(parseFloat(f(n).style.width) / u * 1000) / 1000, Math.round(parseFloat(f(n).style.height) / u * 1000) / 1000];
    expect(size('Front')).toEqual([3, 4]);
    expect(size('Back')).toEqual([3, 4]);
    expect(size('Top')).toEqual([3, 2]);
    expect(size('Bottom')).toEqual([3, 2]);
    expect(size('Left')).toEqual([2, 4]);
    expect(size('Right')).toEqual([2, 4]);
    const area = ['Front', 'Top', 'Bottom', 'Back', 'Left', 'Right'].reduce((s, n) => s + size(n)[0] * size(n)[1], 0);
    expect(area).toBe(2 * (3 * 2 + 3 * 4 + 2 * 4));
    // Fully folded: every hinge is at 90 degrees.
    expect(f('Top').style.transform).toBe('rotateX(90.0deg)');
    expect(f('Back').style.transform).toBe('rotateX(-90.0deg)');
    expect(f('Left').style.transform).toBe('rotateY(-90.0deg)');
    // Fits a 300 px phone frame.
    expect((2 * 2 + 3) * u).toBeLessThanOrEqual(300.001);
  });
});

describe('displacement: the drawn rise is the reading change', () => {
  it('level y moves 2.5 px per mL, so the rise in the picture = final - initial for every specimen', () => {
    const P = pure();
    for (const o of P.displacementObjects.filter((x) => !x.floats)) {
      for (const cond of ['careful', 'bubble', 'partial', 'parallax']) {
        const t = P.calculateDisplacementTrial(o.initial, o.volume, cond);
        expect(P.volumeCylinderLevelY(t.initial) - P.volumeCylinderLevelY(t.final)).toBeCloseTo(t.measuredVolume * 2.5, 9);
      }
    }
    expect(P.volumeCylinderLevelY('junk')).toBe(310);
    expect(P.volumeCylinderLevelY(1e9)).toBe(60);
  });

  it('unit cubes: one per mL, ten to a row, capped', () => {
    const P = pure();
    expect(P.volumeUnitCubeRows(18).length).toBe(18);
    expect(P.volumeUnitCubeRows(18)[10]).toEqual({ col: 0, row: 1 });
    expect(P.volumeUnitCubeRows(1e9).length).toBe(100);
    expect(P.volumeUnitCubeRows('x').length).toBe(0);
  });

  it('after lowering: water drawn at the final level, the rise band = measured volume, its number waits for Check', async () => {
    const c = await mountVolume({ mode: 'displacement' });
    await click(byText(c, 'Lower object into water'));
    const ys = [...c.querySelectorAll('[data-vol-water-y]')].map((g) => Number(g.getAttribute('data-vol-water-y')));
    expect(ys).toEqual([310 - 42 * 2.5, 310 - 60 * 2.5]);
    const band = c.querySelector('[data-vol-rise]');
    expect(Number(band.getAttribute('data-vol-rise'))).toBe(18);
    expect(band.textContent).toBe('rise = ?');
    expect(c.querySelector('[data-vol-fig="unit-cubes"]')).toBeNull();
    const box = c.querySelector('input[aria-label="Calculated displaced volume in cubic centimeters"]');
    await React.act(async () => {
      Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(box, '18');
      box.dispatchEvent(new window.Event('input', { bubbles: true }));
    });
    await click(byText(c, 'Check'));
    expect(c.querySelector('[data-vol-rise]').textContent).toBe('rise = 18 mL');
    const cubes = c.querySelector('[data-vol-fig="unit-cubes"]');
    expect(cubes.querySelectorAll('svg > g').length).toBe(18);
  });
});

describe('answer integrity: nothing prints an open question’s volume', () => {
  it('word problem (lunchbox 4 x 3 x 2): no 24 anywhere, even with the compare panel and a real unit on', async () => {
    const c = await mountVolume({ mode: 'word', wpCtxIdx: 0, dims: { l: 4, w: 3, h: 2 }, showCompare: true, unitId: 'cm' });
    expect(text(c)).not.toMatch(/\b24\b/);
    expect(allLabels(c)).not.toMatch(/\b24\b/);
    expect(c.querySelector('[data-vol-fig="layers"]').textContent).toContain('= ?');
  });

  it('fish tank story (5 x 3 x 4): the hint no longer prints 60', async () => {
    const c = await mountVolume({ mode: 'word', wpCtxIdx: 1, dims: { l: 5, w: 3, h: 4 } });
    expect(text(c)).not.toMatch(/\b60\b/);
  });

  it('slider challenge 9 x 3 x 4: no 108 in text or labels before Check (3D label, compare, units)', async () => {
    const c = await mountVolume({ mode: 'slider', shape: 'prism', dims: { l: 9, w: 3, h: 4 }, challenge: { l: 9, w: 3, h: 4, answer: 108 }, answer: '', showCompare: true, unitId: 'cm' });
    expect(text(c)).not.toMatch(/\b108\b/);
    expect(allLabels(c)).not.toMatch(/\b108\b/);
  });

  it('predictor armed on a cone: the pour volumes and the voxel note stay hidden', async () => {
    const c = await mountVolume({ mode: 'slider', shape: 'cone', dims: { l: 4, w: 4, h: 6 }, _volPred: { phase: 'armed' }, pourKey: 'round:4x4x6', pourPred: 3, pourN: 3 });
    expect(text(c)).not.toContain('25.13');
    expect(allLabels(c)).not.toContain('25.13');
  });

  it('L-block question: the 3D label does not count the cubes for the student', async () => {
    const positions = ['0-0-0', '1-0-0', '0-1-0', '1-1-0', '0-0-1'];
    const c = await mountVolume({ mode: 'freeform', positions, builderChallenge: { type: 'volume', answer: 5, shape: 'L-Block' }, answer: '' });
    const gl = c.querySelector('[data-volume-gl]');
    expect(gl.getAttribute('aria-label')).not.toMatch(/\b5\b/);
  });
});

describe('hostile saved state', () => {
  it('junk, zero and huge dimensions render a clamped box with numbers, never NaN', async () => {
    const c = await mountVolume({ mode: 'slider', shape: 'prism', dims: { l: 'abc', w: 0, h: 1e9 } });
    expect(text(c)).not.toContain('NaN');
    expect(text(c.querySelector('[data-vol-fig="layers"]'))).toContain('10 of 10 layers × 1 cubes each = 10');
  });

  it('a string side ("3") is read as the number 3', async () => {
    const c = await mountVolume({ mode: 'slider', shape: 'prism', dims: { l: '3', w: 2, h: 2 } });
    expect(text(c.querySelector('[data-vol-fig="layers"]'))).toContain('3 × 2 = 6 cubes');
    expect(text(c)).not.toContain('32 ×');
  });
});

describe('formula reference canvas', () => {
  it('every label is drawn at 12 px or larger', async () => {
    await mountVolume({ mode: 'slider' });
    expect(fonts.length).toBeGreaterThan(0);
    for (const f of fonts) {
      const px = Number((/(\d+(?:\.\d+)?)px/.exec(f) || [])[1]);
      expect(px, f).toBeGreaterThanOrEqual(12);
    }
  });
});
