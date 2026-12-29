import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';

const source = readFileSync('stem_lab/stem_tool_dissection.js', 'utf8');
const between = (start, end) => {
  const a = source.indexOf(start), b = source.indexOf(end, a);
  if (a < 0 || b <= a) throw Error('Missing production block: ' + start);
  return source.slice(a, b);
};
// The whole module-level painter library runs as shipped.
const library = between('  // ── Deep anatomy painter ──', '  function dissectionSentenceExcerpt(value, limit) {');
const names = ['drawDissectionDeepLayer', 'composeDissectionDeepLayer', 'traceDissectionDeepOpening', 'dissectionDeepTarget', 'hasDissectionDeepLayer',
  'dissectionSeeThroughLayers', 'DISSECTION_DEEP_LAYERS', 'DISSECTION_DEEP_TARGETS', 'dissectionDeepCache'];
const load = () => new Function(library + '\nreturn {' + names.join(',') + '};')();
const deep = load();
function production(name, bindings = {}) {
  const match = source.match(new RegExp('^([ \\t]*)function ' + name + '\\(', 'm'));
  const start = match.index + match[1].length, end = source.indexOf('\n' + match[1] + '}', start);
  return new Function(...Object.keys(bindings), 'return (' + source.slice(start, end) + '\n});')(...Object.values(bindings));
}
const centerline = production('earthwormCenterlinePoint');
const wormFrame = production('earthwormAnatomyFrame', { earthwormCenterlinePoint: centerline });

const layers = Object.entries(deep.DISSECTION_DEEP_LAYERS).flatMap(([shape, set]) => Object.keys(set).map(layer => [shape, layer]));
const sizes = [[500, 600], [320, 384], [1000, 1200]];

// Records every painted shape as a polygon, so a pin can be checked against real tissue.
class Recorder {
  constructor() { this.shapes = []; this.stack = []; this.path = []; this.gradients = 0; this.numbers = []; this.globalAlpha = 1; this.lineWidth = 1; }
  note(...values) { values.forEach(value => { if (!Number.isFinite(value)) throw Error('Non-finite drawing coordinate'); }); }
  save() { this.stack.push({ globalAlpha: this.globalAlpha, lineWidth: this.lineWidth }); }
  restore() { if (!this.stack.length) throw Error('Unbalanced restore'); Object.assign(this, this.stack.pop()); }
  beginPath() { this.path = []; }
  moveTo(x, y) { this.note(x, y); this.path.push([[x, y]]); }
  lineTo(x, y) { this.note(x, y); if (!this.path.length) this.path.push([]); this.path.at(-1).push([x, y]); }
  bezierCurveTo(a, b, c, d, x, y) {
    this.note(a, b, c, d, x, y); const line = this.path.at(-1), [px, py] = line.at(-1);
    for (let i = 1; i <= 12; i++) { const t = i / 12, u = 1 - t; line.push([u ** 3 * px + 3 * u * u * t * a + 3 * u * t * t * c + t ** 3 * x, u ** 3 * py + 3 * u * u * t * b + 3 * u * t * t * d + t ** 3 * y]); }
  }
  quadraticCurveTo(a, b, x, y) {
    this.note(a, b, x, y); const line = this.path.at(-1), [px, py] = line.at(-1);
    for (let i = 1; i <= 12; i++) { const t = i / 12, u = 1 - t; line.push([u * u * px + 2 * u * t * a + t * t * x, u * u * py + 2 * u * t * b + t * t * y]); }
  }
  arc(x, y, r, a, b) { this.ellipse(x, y, r, r, 0, a, b); }
  ellipse(x, y, rx, ry, rotation, a, b) {
    this.note(x, y, rx, ry, rotation, a, b); if (rx < 0 || ry < 0) throw Error('Negative radius');
    const line = []; for (let i = 0; i <= 32; i++) { const t = a + (b - a) * i / 32, u = Math.cos(t) * rx, v = Math.sin(t) * ry; line.push([x + u * Math.cos(rotation) - v * Math.sin(rotation), y + u * Math.sin(rotation) + v * Math.cos(rotation)]); }
    this.path.push(line);
  }
  rect(x, y, w, h) { this.path.push([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]); }
  closePath() {} clip() {} setLineDash() {} translate() {} rotate() {} scale() {} fillRect() {} strokeRect() {}
  createLinearGradient(...v) { this.note(...v); this.gradients++; return { addColorStop: p => { if (!(p >= 0 && p <= 1)) throw Error('Bad gradient stop'); } }; }
  createRadialGradient(...v) { return this.createLinearGradient(...v); }
  fill() { this.shapes.push({ kind: 'fill', lines: this.path.map(l => l.slice()) }); }
  stroke() { this.shapes.push({ kind: 'stroke', width: this.lineWidth, lines: this.path.map(l => l.slice()) }); }
}
function inside([x, y], line) {
  let hit = false;
  for (let i = 0, j = line.length - 1; i < line.length; j = i++) {
    const [ax, ay] = line[i], [bx, by] = line[j];
    if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) hit = !hit;
  }
  return hit;
}
const paint = (shape, layer, options = {}) => {
  const ctx = new Recorder(), [width, height] = options.size || sizes[0];
  const drawn = deep.drawDissectionDeepLayer(ctx, shape, layer, { width, height, detailed: true, lightDirection: 'overhead', view: 'dorsal', frame: t => wormFrame(t, width, height), ...options });
  return { ctx, drawn, width, height };
};
// Structures painted only from the belly side in this artwork.
const ventral = new Set(['pectoralis', 'rectus_abd', 'sartorius']);
const layerOf = { frog: { muscle: ['pectoralis', 'rectus_abd', 'deltoid', 'triceps_fem', 'sartorius', 'gastrocnemius'] }, worm: { muscle: ['circular_m', 'septa', 'longitudinal_m'] },
  pig: { muscle: ['diaphragm_p', 'masseter_p', 'ext_oblique_p'], nervous: ['brain_p', 'spinal_p', 'vagus_p'] }, fish: { muscle: ['myomeres', 'epaxial'] },
  crayfish: { muscle: ['flexor_m', 'extensor_m', 'cheliped_m'], nervous: ['brain_c', 'ventral_c', 'antennae_n'] } };
// The same table also places skin and chamber pins; tests/dissection_surfaces.test.js checks those.
const surfacePins = new Set(['dorsal_skin', 'ventral_skin', 'tympanum', 'nictitating', 'prostomium', 'clitellum', 'cuticle', 'epidermis_p', 'umbilical', 'mammary', 'scales', 'lat_line', 'operculum', 'fins_ext', 'carapace', 'telson', 'chelipeds', 'compound_eye']);
const targets = Object.entries(deep.DISSECTION_DEEP_TARGETS).filter(([shape]) => layerOf[shape]).flatMap(([shape, ids]) => Object.keys(ids).filter(id => !surfacePins.has(id)).map(id => {
  const found = Object.entries(layerOf[shape]).find(([, list]) => list.includes(id));
  return [shape, id, found ? found[0] : 'skeleton'];
}));

afterEach(() => { vi.restoreAllMocks(); });

describe('deep muscle, bone and nerve artwork', () => {
  it('covers all twelve layers below the skin that used to be simple strokes', () => {
    expect(layers.map(pair => pair.join('/'))).toEqual(['frog/muscle', 'frog/skeleton', 'frog/nervous', 'worm/muscle', 'worm/nervous',
      'pig/muscle', 'pig/skeleton', 'pig/nervous', 'fish/muscle', 'fish/skeleton', 'crayfish/muscle', 'crayfish/nervous']);
    expect(deep.hasDissectionDeepLayer('frog', 'organs')).toBe(false); expect(deep.hasDissectionDeepLayer('eye', 'skin')).toBe(false);
  });

  it.each(layers)('paints %s/%s with finite coordinates and restores the canvas in every view and style', (shape, layer) => {
    for (const size of sizes) for (const view of ['dorsal', 'ventral', 'lateral', 'internal']) for (const accessible of [false, true]) {
      const { ctx, drawn } = paint(shape, layer, { size, view, accessible, lightDirection: 'raking' });
      expect(drawn).toBe(true); expect(ctx.stack).toEqual([]); expect(ctx.shapes.length).toBeGreaterThan(8);
      if (accessible) expect(ctx.gradients, 'flat fills keep high contrast').toBe(0);
    }
  });

  it.each(targets)('keeps the %s %s pin on painted %s tissue', (shape, id, layer) => {
    for (const size of sizes) {
      const { ctx, width, height } = paint(shape, layer, { size, view: ventral.has(id) ? 'ventral' : 'dorsal' });
      const target = deep.dissectionDeepTarget(shape, id, centerline), point = [target.x * width, target.y * height];
      expect(ctx.shapes.some(s => s.kind === 'fill' && s.lines.some(line => inside(point, line))), id).toBe(true);
    }
  });

  it('refuses unusable input without touching the canvas', () => {
    const ctx = new Recorder();
    expect(deep.drawDissectionDeepLayer(ctx, 'frog', 'muscle', { width: 0, height: 600 })).toBe(false);
    expect(deep.drawDissectionDeepLayer(ctx, 'worm', 'muscle', { width: 500, height: 600 })).toBe(false);
    expect(deep.drawDissectionDeepLayer(null, 'frog', 'muscle', { width: 500, height: 600 })).toBe(false);
    expect(deep.dissectionDeepTarget('frog', 'heart')).toBeNull(); expect(deep.dissectionDeepTarget('worm', 'septa')).toBeNull();
    expect(ctx.shapes).toEqual([]);
  });

  it.each(layers)('gives %s/%s one closed opening that keeps every pin inside the retracted skin', (shape, layer) => {
    const path = new Recorder(), [W, H] = sizes[0];
    path.closePath = vi.fn();
    expect(deep.traceDissectionDeepOpening(path, shape, layer, W, H, t => wormFrame(t, W, H))).toBe(true);
    expect(path.path).toHaveLength(1); expect(path.closePath).toHaveBeenCalledTimes(1);
  });
});

describe('deep layer bitmap cache', () => {
  function surface(scale = 1) {
    return Object.assign(new Recorder(), { getTransform: () => ({ a: scale, b: 0, c: 0, d: scale }), drawImage: vi.fn(), setTransform: vi.fn() });
  }
  function withCanvas(run) {
    const made = [];
    vi.spyOn(document, 'createElement').mockImplementation(() => { const bitmap = { width: 0, height: 0, context: surface(), getContext() { return this.context; } }; made.push(bitmap); return bitmap; });
    return run(made);
  }
  const options = extra => ({ width: 500, height: 600, view: 'dorsal', detailed: true, lightDirection: 'overhead', ...extra });

  it('paints a layer once and then only copies it while nothing visible changes', () => withCanvas(made => {
    const lib = load(), ctx = surface();
    for (let frame = 0; frame < 30; frame++) expect(lib.composeDissectionDeepLayer(ctx, 'frog', 'muscle', options())).toBe(true);
    expect(made).toHaveLength(1); expect(ctx.drawImage).toHaveBeenCalledTimes(30); expect(ctx.shapes).toEqual([]);
    lib.composeDissectionDeepLayer(ctx, 'frog', 'muscle', options({ view: 'ventral' })); expect(made).toHaveLength(2);
    lib.composeDissectionDeepLayer(ctx, 'frog', 'muscle', options({ lightDirection: 'left' })); expect(made).toHaveLength(3);
  }));

  it('never keeps more than six bitmaps or an unbounded one', () => withCanvas(made => {
    const lib = load(), ctx = surface(40);
    layers.filter(([shape]) => shape !== 'worm').forEach(([shape, layer]) => lib.composeDissectionDeepLayer(ctx, shape, layer, options()));
    expect(lib.dissectionDeepCache).toHaveLength(6);
    made.forEach(bitmap => expect(bitmap.width * bitmap.height).toBeLessThanOrEqual(6.01e6));
  }));

  it('draws an overlay at its own opacity and restores the caller state', () => withCanvas(() => {
    const lib = load(), ctx = surface(); let alpha = null; ctx.globalAlpha = 0.8; ctx.drawImage = vi.fn(() => { alpha = ctx.globalAlpha; });
    lib.composeDissectionDeepLayer(ctx, 'frog', 'skeleton', options({ overlay: true, opacity: 0.5 }));
    expect(alpha).toBeCloseTo(0.4, 10); expect(ctx.globalAlpha).toBe(0.8);
    ctx.drawImage.mockClear(); lib.composeDissectionDeepLayer(ctx, 'frog', 'skeleton', options({ overlay: true, opacity: 0 })); expect(ctx.drawImage).not.toHaveBeenCalled();
  }));

  it('falls back to direct painting where bitmaps are unavailable', () => {
    const ctx = new Recorder(); expect(load().composeDissectionDeepLayer(ctx, 'pig', 'skeleton', options())).toBe(true);
    expect(ctx.shapes.length).toBeGreaterThan(20); expect(ctx.stack).toEqual([]);
  });
});

describe('see-through layer choices', () => {
  const stack = ['skin', 'muscle', 'organs', 'skeleton', 'nervous'].map(id => ({ id }));
  const ids = (...args) => deep.dissectionSeeThroughLayers(...args).map(layer => layer.id);
  it('offers only other layers that are already revealed and have aligned artwork', () => {
    expect(ids('frog', stack, 'organs', { skin: true, muscle: true })).toEqual(['muscle']);
    expect(ids('frog', stack, 'muscle', { skin: true, muscle: true })).toEqual([]);
    expect(ids('frog', stack, 'nervous', { skin: true, muscle: true, organs: true, skeleton: true })).toEqual(['muscle', 'skeleton']);
    expect(ids('worm', stack, 'organs', { muscle: true, nervous: true })).toEqual(['muscle']);
    expect(ids('eye', stack, 'organs', { skin: true })).toEqual([]); expect(ids('frog', null, 'skin', null)).toEqual([]);
  });
});
