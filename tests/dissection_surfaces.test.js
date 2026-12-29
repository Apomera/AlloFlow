import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

const paths = ['stem_lab/stem_tool_dissection.js', 'desktop/web-app/public/stem_lab/stem_tool_dissection.js'];
const source = readFileSync(paths[0], 'utf8'), W = 500, H = 600;
const start = source.indexOf('  // ── Deep anatomy painter ──'), end = source.indexOf('  function dissectionSentenceExcerpt(value, limit) {', start);
if (start < 0 || end <= start) throw Error('Missing painter library');
const lib = new Function(source.slice(start, end) + '\nreturn { DISSECTION_SURFACES, createDissectionSurfaceBrush, hasDissectionSurface, composeDissectionSurface, traceFrogWindow, DISSECTION_FROG_WINDOW, DISSECTION_DEEP_TARGETS };')();
const frameStart = source.indexOf('function earthwormAnatomyFrame('), frameEnd = source.indexOf('\n          }', frameStart) + 12;
const deps = source.slice(source.indexOf('function earthwormCenterlinePoint('), source.indexOf('\n          }', source.indexOf('function earthwormCenterlinePoint(')) + 12);
const wormFrame = new Function(deps + '\n' + source.slice(frameStart, frameEnd) + '\nreturn earthwormAnatomyFrame;')();

// Records every filled region in canvas pixels, with its real transform, so a pin can be tested against the painted tissue.
class Recorder {
  constructor() { this.m = [1, 0, 0, 1, 0, 0]; this.stack = []; this.path = []; this.fills = []; this.gradients = 0; this.styles = new Set(); this.globalAlpha = 1; this.fillStyle = '#000'; this.strokeStyle = '#000'; this.lineWidth = 1; }
  at(x, y) { if (!Number.isFinite(x) || !Number.isFinite(y)) throw Error('Non-finite point'); const m = this.m; return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }
  by(n) { const m = this.m; this.m = [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]]; }
  save() { this.stack.push([this.m, this.globalAlpha]); }
  restore() { if (!this.stack.length) throw Error('Unbalanced restore'); [this.m, this.globalAlpha] = this.stack.pop(); }
  translate(x, y) { this.at(x, y); this.by([1, 0, 0, 1, x, y]); } scale(x, y) { this.by([x, 0, 0, y, 0, 0]); } rotate(a) { this.by([Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0]); }
  beginPath() { this.path = []; } closePath() {}
  moveTo(x, y) { this.path.push([this.at(x, y)]); this.last = [x, y]; } lineTo(x, y) { if (!this.path.length) this.path.push([]); this.path.at(-1).push(this.at(x, y)); this.last = [x, y]; }
  curve(points) { const from = this.last || points[0], all = [from, ...points], n = all.length - 1; for (let i = 1; i <= 12; i++) { const t = i / 12, c = n === 3 ? [1, 3, 3, 1] : [1, 2, 1]; let x = 0, y = 0; all.forEach((p, k) => { const w = c[k] * (1 - t) ** (n - k) * t ** k; x += p[0] * w; y += p[1] * w; }); this.lineTo(x, y); } }
  bezierCurveTo(a, b, c, d, e, f) { this.curve([[a, b], [c, d], [e, f]]); } quadraticCurveTo(a, b, c, d) { this.curve([[a, b], [c, d]]); }
  ellipse(x, y, rx, ry, turn, from, to) { for (let i = 0; i <= 24; i++) { const a = from + (to - from) * i / 24, u = Math.cos(a) * rx, v = Math.sin(a) * ry, p = [x + u * Math.cos(turn) - v * Math.sin(turn), y + u * Math.sin(turn) + v * Math.cos(turn)]; if (i) this.lineTo(...p); else this.moveTo(...p); } }
  arc(x, y, r, from, to) { this.ellipse(x, y, r, r, 0, from, to); } rect(x, y, w, h) { this.moveTo(x, y); this.lineTo(x + w, y); this.lineTo(x + w, y + h); this.lineTo(x, y + h); }
  fillRect(x, y, w, h) { const keep = this.path; this.path = []; this.rect(x, y, w, h); this.fill(); this.path = keep; } clip() {} setLineDash() {} stroke() { this.styles.add(this.strokeStyle); }
  fill() { this.styles.add(this.fillStyle); this.fills.push({ style: this.fillStyle, path: this.path }); }
  createLinearGradient(...n) { n.forEach(v => { if (!Number.isFinite(v)) throw Error('Non-finite gradient'); }); this.gradients++; const stops = []; return { stops, addColorStop(at, color) { if (!(at >= 0 && at <= 1) || /undefined|NaN/.test(color)) throw Error('Bad stop ' + at + ' ' + color); stops.push(color); } }; }
  createRadialGradient(...n) { return this.createLinearGradient(...n); }
}
const inside = ([x, y], polygon) => polygon.reduce((odd, p, i) => { const q = polygon[(i + polygon.length - 1) % polygon.length]; return (p[1] > y) !== (q[1] > y) && x < (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]) + p[0] ? !odd : odd; }, false);
function paint(shape, layer, options = {}) {
  const ctx = new Recorder(), settings = { width: W, height: H, detailed: true, accessible: false, realistic: false, lightDirection: 'overhead', view: 'dorsal', frame: t => wormFrame(t, W, H), layer, ...options };
  lib.DISSECTION_SURFACES[shape][layer](lib.createDissectionSurfaceBrush(ctx, settings), settings);
  expect(ctx.stack, shape + '/' + layer).toHaveLength(0);
  return ctx;
}
const covered = (ctx, point, color) => ctx.fills.some(fill => (fill.style === color || (fill.style.stops || []).includes(color)) && fill.path.some(ring => inside([point[0] * W, point[1] * H], ring)));
const every = Object.entries(lib.DISSECTION_SURFACES).flatMap(([shape, set]) => Object.keys(set).map(layer => [shape, layer]));

describe('repainted specimens', () => {
  it('covers the skin of every specimen and the opened organs of all seven', () => {
    const has = (shape, ...layers) => layers.forEach(layer => expect(lib.hasDissectionSurface(shape, layer), shape + '/' + layer).toBe(true));
    for (const shape of ['frog', 'worm', 'pig', 'fish', 'crayfish', 'eye', 'heart']) has(shape, 'skin');
    has('frog', 'cavity', 'viscera'); has('pig', 'cavity', 'viscera'); has('fish', 'cavity', 'viscera'); has('crayfish', 'cavity', 'viscera'); has('worm', 'viscera'); has('eye', 'fundus', 'optics'); has('heart', 'organs', 'cutaway');
    expect(lib.hasDissectionSurface('frog', 'missing')).toBe(false); expect(lib.hasDissectionSurface('missing', 'skin')).toBe(false);
  });

  it.each(every)('paints %s %s in every view, light and mode with finite, balanced drawing', (shape, layer) => {
    for (const patch of [{}, { realistic: true }, { detailed: false }, { view: 'ventral', lightDirection: 'left' }, { lightDirection: 'raking', view: 'lateral' }, { accessible: true, detailed: false }]) {
      const ctx = paint(shape, layer, patch);
      for (const style of ctx.styles) if (typeof style === 'string') expect(style, shape + '/' + layer).not.toMatch(/undefined|NaN|null/);
      if (!patch.accessible) expect(ctx.fills.length, shape + '/' + layer).toBeGreaterThan(layer === 'cavity' ? 0 : 5);
    }
  });

  it('leaves the plain teaching drawing alone in accessible and high-contrast modes', () => {
    for (const [shape, layer] of every.filter(([, layer]) => layer === 'viscera' || layer === 'cavity')) expect(paint(shape, layer, { accessible: true, detailed: false }).fills, shape).toHaveLength(0);
  });

  it('draws the same picture every time, so cached bitmaps never flicker', () => {
    for (const [shape, layer] of every) expect(JSON.stringify(paint(shape, layer).fills.length), shape + '/' + layer).toBe(JSON.stringify(paint(shape, layer).fills.length));
  });
});

describe('pins rest on the tissue they name', () => {
  // [pin, a color only that organ uses]
  it.each([
    ['frog', { stomach: [.441, .530, '#ffe0cc'], liver: [.500, .468, '#c96a50'], spleen: [.408, .565, '#cd5a66'], heart: [.5, .36, '#f28b76'], lungs: [.571, .35, '#ffcabb'], gallbladder: [.527, .468, '#b6e07c'], sm_intestine: [.4706, .6094, '#eaa684'], lg_intestine: [.507, .665, '#bd8652'], fat_bodies: [.581, .508, '#f6b93a'], kidneys: [.543, .637, '#8c332f'] }],
    ['pig', { liver_p: [.526, .455, '#b9584a'], stomach_p: [.560, .505, '#ffd6c6'], spleen_p: [.517, .506, '#742038'], lungs_p: [.385, .425, '#f7beb2'], heart_p: [.432, .450, '#e2695a'], kidneys_p: [.653, .390, '#dd7a66'], bladder_p: [.668, .528, '#ecd9a4'] }],
    ['worm', { crop: [...point(.315), '#dfbe84'], gizzard: [...point(.37), '#c8786f'], pharynx: [...point(.105), '#d8705f'], intestine: [...point(.6), '#cd943c'] }]
  ])('%s', (shape, pins) => {
    const ctx = paint(shape, 'viscera', { view: 'ventral' });
    for (const [id, [x, y, color]] of Object.entries(pins)) expect(covered(ctx, [x, y], color), shape + '/' + id).toBe(true);
  });

  it.each([['frog', 'skin', ['dorsal_skin', 'tympanum', 'nictitating']], ['worm', 'skin', ['prostomium', 'clitellum', 'cuticle']], ['pig', 'skin', ['epidermis_p', 'umbilical', 'mammary']], ['fish', 'skin', ['scales', 'lat_line', 'operculum', 'fins_ext']],
    ['crayfish', 'skin', ['carapace', 'telson', 'chelipeds', 'compound_eye']], ['eye', 'skin', ['cornea', 'sclera', 'optic_nerve', 'ext_muscles', 'conjunctiva', 'fat_pad']], ['heart', 'skin', ['pericardium', 'aorta_h', 'pulm_trunk', 'coronary_aa', 'sup_vena_h', 'inf_vena_h', 'apex']],
    ['heart', 'cutaway', ['ra', 'la', 'rv', 'lv', 'septum']]])('%s %s pins sit on painted tissue', (shape, layer, ids) => {
    const ctx = paint(shape, layer);
    for (const id of ids) {
      const at = lib.DISSECTION_DEEP_TARGETS[shape][id], [x, y] = typeof at === 'number' ? point(at) : at;
      expect(ctx.fills.some(fill => fill.path.some(ring => inside([x * W, y * H], ring))), shape + '/' + id).toBe(true);
    }
  });

  it('keeps the bladder, large intestine and cloaca inside the frog opening', () => {
    const path = new Recorder(); lib.traceFrogWindow(path, W, H);
    for (const point of [[.5, .72], [.5, .66], [.525, .695], [.475, .695], [.5, .28]]) expect(inside([point[0] * W, point[1] * H], path.path[0]), String(point)).toBe(true);
    expect(inside([.64 * W, .70 * H], path.path[0])).toBe(false);
  });
});
function point(t) { const f = wormFrame(t, W, H); return [f.point.x / W, f.point.y / H]; }

it('keeps the served mirror identical', () => { expect(readFileSync(paths[1]).equals(readFileSync(paths[0]))).toBe(true); });
