// Geometry Sandbox visuals pass, 2026-11-29 (single-solid mode, the screen students land on):
// a connected, to-scale net whose face areas add up to the surface-area readout; a side view with
// the cut plus the slice from above at one shared scale; a slice-stack (Cavalieri) simulation whose
// slabs come from the same cross-section model; a predict-first "What if it grows?" explorer; and a
// unit-aware real-world size (27 cm³ is not 27 litres).
// Every picture must equal the numbers beside it, and both come from calcMeasurements /
// geoCrossSection / geoShapeNet. Run against the pre-pass file with
//   GEO_VIS_CANDIDATE=C:/tmp/steam_visuals_1129/geosandbox/start.js
// to see the fail-first state.
import { beforeEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import axe from 'axe-core';
import { renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const FILE = process.env.GEO_VIS_CANDIDATE || 'stem_lab/stem_tool_geosandbox.js';
const SRC = readFileSync(resolve(process.cwd(), FILE), 'utf8');

let P;
beforeEach(() => {
  resetStemLab();
  new Function(SRC)();
  P = window.StemLab.geoPure;
});

const SHAPES = [
  ['box', { w: 2, h: 3, d: 4 }], ['box', { w: 10, h: 0.5, d: 7.3 }],
  ['cylinder', { rTop: 1.5, rBot: 1.5, h: 3 }], ['cylinder', { rTop: 1, rBot: 3, h: 4 }], ['cylinder', { rTop: 4.9, rBot: 0.1, h: 0.5 }], ['cylinder', { rTop: 1.5, rBot: 1.4, h: 10 }],
  ['cone', { r: 1.5, h: 3 }], ['cone', { r: 5, h: 0.5 }],
  ['pyramid', { r: 1.5, h: 3 }], ['pyramid', { r: 0.5, h: 10 }],
  ['prism', { w: 3, h: 3, d: 3 }], ['prism', { w: 10, h: 0.5, d: 1 }],
  ['sphere', { r: 1.5 }], ['torus', { r: 1.5, tube: 0.5 }], ['torus', { r: 5, tube: 2 }],
];
const norm = (shape, dims) => P.geoNormalizeShapeDims(shape, dims);
const shoelace = (pts) => Math.abs(pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
const drawnArea = (f) => f.kind === 'poly' ? shoelace(f.points) : f.kind === 'circle' ? Math.PI * f.r * f.r : 0.5 * (f.a1 - f.a0) * (f.r1 * f.r1 - f.r0 * f.r0);
const rel = (a, b) => Math.abs(a - b) / Math.max(1, Math.abs(b));

function html(geo, overrides) {
  return renderTool('geoSandbox', { _threeLoaded: true, geoSandbox: Object.assign({ mode: 'single', workspacePanel: 'learn' }, geo) }, overrides);
}
function dom(markup) { const root = document.createElement('div'); root.innerHTML = markup; return root; }

describe('connected net: exactly the faces the solid has, drawn to scale, adding up to the SA readout', () => {
  it('every unfoldable shape: face count, each drawn area = its listed area, total = surface area', () => {
    expect(typeof P.geoNetLayout).toBe('function');
    for (const [shape, raw] of SHAPES) {
      const dims = norm(shape, raw), m = P.calcMeasurements(shape, dims), net = P.geoNetLayout(shape, dims);
      if (shape === 'sphere' || shape === 'torus') { expect(net.unfoldable).toBe(false); continue; }
      expect(net.faces.length, shape).toBe(m.faces);
      for (const f of net.faces) expect(rel(drawnArea(f), f.area), shape + ' ' + f.label).toBeLessThan(1e-9);
      expect(rel(net.total, m.sa), shape).toBeLessThan(1e-12);
      expect(net.width).toBeGreaterThan(0); expect(net.height).toBeGreaterThan(0);
    }
  });
  it('the box net is a cross whose hinge edges match (front shares its top edge with the top face)', () => {
    const net = P.geoNetLayout('box', norm('box', { w: 2, h: 3, d: 4 }));
    const front = net.faces[0].points, top = net.faces[4].points;
    expect(front[0]).toEqual(top[3]); expect(front[1]).toEqual(top[2]);
    expect(net.width).toBeCloseTo(2 * 2 + 2 * 4, 9); expect(net.height).toBeCloseTo(3 + 2 * 4, 9);
  });
  it('frustum and cone: the curved side’s arcs are exactly as long as the circles they wrap', () => {
    for (const [rTop, rBot] of [[1, 3], [3, 1], [1.5, 1.4]]) {
      const net = P.geoNetLayout('cylinder', norm('cylinder', { rTop, rBot, h: 4 }));
      const side = net.faces[2];
      expect(side.kind).toBe('sector');
      expect(side.r1 * (side.a1 - side.a0)).toBeCloseTo(2 * Math.PI * Math.max(rTop, rBot), 9);
      expect(side.r0 * (side.a1 - side.a0)).toBeCloseTo(2 * Math.PI * Math.min(rTop, rBot), 9);
      const big = net.faces[rTop >= rBot ? 0 : 1];
      expect(big.cy - big.r).toBeCloseTo(side.r1, 9);   // tangent to the outer arc
    }
    const cone = P.geoNetLayout('cone', norm('cone', { r: 1.5, h: 3 }));
    expect(cone.faces[1].r1 * (cone.faces[1].a1 - cone.faces[1].a0)).toBeCloseTo(2 * Math.PI * 1.5, 9);
  });
});

describe('side view, slice and stack come from the readout’s own cross-section', () => {
  it('profile widths equal geoCrossSection at each height; height and widest point match the dims', () => {
    const cases = [['box', { w: 2, h: 3, d: 4 }, 3, 1], ['sphere', { r: 1.5 }, 3, 1.5], ['torus', { r: 1.5, tube: 0.5 }, 1, 2], ['cone', { r: 2, h: 5 }, 5, 2], ['cylinder', { rTop: 1, rBot: 3, h: 4 }, 4, 3]];
    for (const [shape, raw, height, half] of cases) {
      const dims = norm(shape, raw), prof = P.geoSideProfile(shape, dims, 64);
      expect(prof.height).toBeCloseTo(height, 9);
      expect(prof.maxHalf).toBeCloseTo(half, 6);
      for (const row of prof.rows) {
        const xs = P.geoCrossSection(shape, dims, row.t);
        const outer = xs.r != null ? xs.r : xs.rOuter != null ? xs.rOuter : xs.w / 2;
        expect(row.outer).toBeCloseTo(outer, 12);
      }
    }
    expect(P.geoProfilePolygons(P.geoSideProfile('torus', norm('torus', {}), 16)).length).toBe(2);
    expect(P.geoProfilePolygons(P.geoSideProfile('cone', norm('cone', {}), 16)).length).toBe(1);
  });
  it('the slab stack adds slice area × thickness and closes in on the volume readout', () => {
    for (const [shape, raw] of SHAPES) {
      const dims = norm(shape, raw), exact = P.calcMeasurements(shape, dims).vol;
      const s40 = P.geoSliceStack(shape, dims, 40), s4 = P.geoSliceStack(shape, dims, 4);
      expect(s40.exact).toBe(exact);
      expect(s40.slabs.length).toBe(40);
      const sum = s4.slabs.reduce((a, sl) => a + P.geoCrossSection(shape, dims, sl.tMid).area * s4.dh, 0);
      expect(s4.sum).toBeCloseTo(sum, 9);
      expect(Math.abs(s40.error), shape).toBeLessThan(0.006);
      expect(Math.abs(s40.error)).toBeLessThanOrEqual(Math.abs(s4.error) + 1e-12);
    }
    expect(P.geoSliceStack('box', norm('box', {}), 1).error).toBeCloseTo(0, 12);   // a box is exact with one slab
    expect(P.geoSliceStack('cone', norm('cone', {}), 'junk').count).toBe(1);
    expect(P.geoSliceStack('cone', norm('cone', {}), 999).count).toBe(40);
  });
  it('only a slice that never changes earns "volume = slice area × height"', () => {
    expect(P.geoSliceIsConstant('box', norm('box', {}))).toBe(true);
    expect(P.geoSliceIsConstant('cylinder', norm('cylinder', {}))).toBe(true);
    for (const s of ['cone', 'pyramid', 'sphere', 'torus', 'prism']) expect(P.geoSliceIsConstant(s, norm(s, {})), s).toBe(false);
    expect(P.geoSliceIsConstant('cylinder', norm('cylinder', { rTop: 1, rBot: 3 }))).toBe(false);
  });
});

describe('What if it grows? (predict first)', () => {
  it('growing every length by k multiplies SA by k² and volume by k³ for every shape', () => {
    for (const [shape, raw] of SHAPES) for (const k of [2, 3, 0.5]) {
      const st = P.geoScaleStudy(shape, norm(shape, raw), 'all', k);
      expect(st.valid).toBe(true);
      expect(st.saRatio).toBeCloseTo(k * k, 9); expect(st.volRatio).toBeCloseTo(k * k * k, 9);
      expect(st.saAnswer).toBe('p2'); expect(st.volAnswer).toBe('p3');
    }
  });
  it('one length: the answer is whichever option equals the measured ratio, else "other"', () => {
    expect(P.geoScaleStudy('box', norm('box', {}), 'h', 2).volAnswer).toBe('p1');
    expect(P.geoScaleStudy('cone', norm('cone', {}), 'r', 3).volAnswer).toBe('p2');
    expect(P.geoScaleStudy('box', norm('box', { w: 2, h: 3, d: 4 }), 'h', 2).saAnswer).toBe('other');
    expect(P.geoScaleStudy('torus', norm('torus', { r: 1.5, tube: 0.5 }), 'tube', 3).valid).toBe(false);
    expect(P.geoScaleStudy('torus', norm('torus', { r: 1.5, tube: 0.5 }), 'r', 0.5).valid).toBe(true);
  });
});

describe('real-world size uses the chosen unit', () => {
  it('27 cm³ is 0.027 L, not 27 L; plain units keep 1 u³ = 1 L', () => {
    expect(P.geoRealWorldScale(27, 0.001).litres).toBeCloseTo(0.027, 12);
    expect(P.geoRealWorldScale(8).litres).toBe(8);
  });
  it('the readout for a 3 cm cube says mL, not 27.0 L', () => {
    const markup = html({ shape: 'box', dims: { w: 3, h: 3, d: 3 }, unitId: 'cm' });
    expect(markup).toContain('27 mL');
    expect(markup).not.toContain('27.0 L');
  });
});

describe('rendered single-solid pictures', () => {
  it('draws section, stack, net and growth figures, and the net total equals the SA readout', () => {
    const markup = html({ shape: 'pyramid', dims: { r: 1.5, h: 3 } });
    const root = dom(markup);
    for (const f of ['section', 'stack', 'net', 'grow']) expect(root.querySelector('[data-geo-fig="' + f + '"]'), f).toBeTruthy();
    const m = P.calcMeasurements('pyramid', norm('pyramid', { r: 1.5, h: 3 }));
    const net = root.querySelector('[data-geo-fig="net"]');
    expect(net.querySelectorAll('.geo-net-face').length).toBe(5);
    expect(root.querySelector('.geo-net-legend').textContent).toContain('= 9.00 u²');
    expect(markup).toContain(m.sa.toFixed(2) + ' u² = Surface Area ✓');
    expect(root.querySelector('[data-geo-fig="stack"]').querySelectorAll('rect.geo-fig-slab').length).toBe(4);
    expect(markup).not.toContain('geo-slab-in');                   // nothing animates until Build is pressed
  });
  it('lead fix: when the rounded parts do not add to the rounded total, a note says what they add to', () => {
    // Cone r 1.5, h 3: base 7.07 + curved 15.81 = 22.88 as shown, but the total is 22.87.
    const cone = dom(html({ shape: 'cone', dims: { r: 1.5, h: 3 } }));
    const note = cone.querySelector('[data-geo-net-rounding]');
    expect(note).toBeTruthy();
    expect(note.textContent).toContain('22.88');
    expect(cone.textContent).toContain('22.87 u² = Surface Area ✓');
    // A cube's parts add exactly, so no note.
    expect(dom(html({ shape: 'box', dims: { w: 3, h: 3, d: 3 } })).querySelector('[data-geo-net-rounding]')).toBeNull();
  });
  it('the slice label in the picture is the readout’s slice', () => {
    const dims = norm('cone', { r: 2, h: 5 }), xs = P.geoCrossSection('cone', dims, 0.3);
    const root = dom(html({ shape: 'cone', dims, xsT: 0.3 }));
    expect(root.querySelector('[data-geo-fig="section"]').textContent).toContain('r = ' + xs.r.toFixed(2));
    expect(root.textContent).toContain('area = ' + xs.area.toFixed(2) + ' u²');
    expect(root.textContent).toContain('not just slice area');
    expect(root.textContent).not.toContain('that is why volume = cross-section area × height');
  });
  it('does not reveal the growth answer before the student checks, and does after', () => {
    const before = dom(html({ shape: 'box' }));
    const grow = before.querySelector('[data-geo-grow]');
    expect(grow.querySelector('.geo-grow-result')).toBeNull();
    expect(grow.textContent).not.toContain('✓');
    expect(grow.textContent).not.toContain('×4.00');
    const after = dom(html({ shape: 'box', singleScalePred: { sig: 'box|all|2', sa: 'p2', vol: 'p1', shown: true } }));
    const g2 = after.querySelector('[data-geo-grow]');
    expect(g2.querySelector('.geo-grow-result')).toBeTruthy();
    expect(g2.textContent).toContain('×4.00'); expect(g2.textContent).toContain('×8.00');
    expect(g2.textContent).toContain('You said ×2.');
    // a stored prediction for another setup does not leak into this one
    const other = dom(html({ shape: 'box', singleScaleK: 3, singleScalePred: { sig: 'box|all|2', sa: 'p2', vol: 'p3', shown: true } }));
    expect(other.querySelector('.geo-grow-result')).toBeNull();
  });
  it('survives hostile saved state and keeps the pictures out of challenge mode', () => {
    for (const bad of [{ singleScalePred: [] }, { singleScalePred: 'x' }, { singleScalePred: null }, { singleStackN: 'abc', xsT: 'oops', singleScaleK: 7, singleScaleWhich: 'segs' }, { singleStackN: -5, xsT: 9 }]) {
      const root = dom(html(Object.assign({ shape: 'sphere' }, bad)));
      expect(root.querySelector('[data-geo-fig="stack"]')).toBeTruthy();
    }
    const ch = dom(html({ shape: 'cone', challengeMode: true }));
    for (const f of ['section', 'stack', 'net', 'grow']) expect(ch.querySelector('[data-geo-fig="' + f + '"]'), f).toBeNull();
  });
  it('the new figures pass axe (names, roles, labels)', async () => {
    const host = document.createElement('div');
    host.innerHTML = html({ shape: 'cylinder', dims: { rTop: 1, rBot: 3, h: 4 } });
    document.body.appendChild(host);
    const targets = [...host.querySelectorAll('[data-geo-fig], [data-geo-grow], [data-geo-stack], #geo-single-net-panel')];
    expect(targets.length).toBeGreaterThanOrEqual(4);
    const res = await axe.run(targets, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });
    host.remove();
    expect(res.violations.map((v) => v.id + ': ' + v.nodes.slice(0, 2).map((n) => n.html.slice(0, 90)).join(' | '))).toEqual([]);
  });
});
