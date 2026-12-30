// Physics visuals pass (2026-11-29, round 9): position / velocity / acceleration
// graphs, the live "forces on the ball now" figure, reduced-motion settling and
// the flag fly-over fix. Every picture is checked against the tool's own model.
// PHYSICS_VISUALS_SRC=<path> runs the same checks against another copy (fail-first).
import { beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const SRC_PATH = process.env.PHYSICS_VISUALS_SRC || 'stem_lab/stem_tool_physics.js';
const source = readFileSync(SRC_PATH, 'utf8');
let P;

beforeAll(() => {
  new Function(source)();
  P = window.StemLab._physics;
});

const close = (a, b, tol = 1e-9) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol * Math.max(1, Math.abs(b)));

// The canvas launch, written out by hand: same start state, PHYS_DT steps, recorder.
function steppedFlight({ angle, velocity, gravity = 9.8, mass = 1, launchHeight = 0, drag = false }) {
  const rad = angle * Math.PI / 180;
  const body = { mX: 0, mY: launchHeight, mVx: velocity * Math.cos(rad), mVy: velocity * Math.sin(rad), grav: gravity, drag: drag ? P.DRAG_K : 0, mass, t: 0 };
  const trail = [{ mX: body.mX, mY: body.mY, mVx: body.mVx, mVy: body.mVy, t: 0 }];
  trail.parameters = Object.freeze({ angle, velocity, gravity, drag, mass, launchHeight });
  trail.modelVersion = P.MODEL_VERSION;
  for (let i = 0; !body.landed && i < 20000; i++) { P.step(body, P.DT); P.recordSample(trail, body); }
  return trail;
}

// Minimal tree renderer: the tool's render with a fake React.
function walk(node, visit) {
  if (Array.isArray(node)) { node.forEach((n) => walk(n, visit)); return; }
  if (!node || typeof node !== 'object' || !node.props) return;
  visit(node);
  (node.children || []).forEach((c) => walk(c, visit));
}
function find(tree, pred) { const out = []; walk(tree, (n) => { if (pred(n)) out.push(n); }); return out; }
function text(node) {
  if (node == null || node === false) return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(text).join('');
  return (node.children || []).map(text).join('');
}
function renderWith(physics, trail) {
  document.body.innerHTML = '';
  const outer = document.createElement('div'); outer.id = 'physics-fs-outer';
  const cv = document.createElement('canvas'); cv.id = 'physicsCanvas';
  cv._trails = trail ? [trail] : [];
  outer.appendChild(cv); document.body.appendChild(outer);
  const React = { createElement: (type, props, ...children) => ({ type, props: props || {}, children }), Fragment: 'fragment' };
  return window.StemLab._registry.physics.render({
    React, icons: {}, toolData: { physics: Object.assign({ workspaceTab: 'all', showGraphs: true, showFlightData: true, showVectors: true }, physics) },
    setToolData() {}, gradeLevel: '5th Grade', t: (_k, fb) => fb, props: {}, toolSnapshots: [],
  });
}
function pathPoints(d) {
  return d.split(' ').map((seg) => seg.slice(1).split(',').map(Number));
}

describe('hand-worked cases from the tool model', () => {
  it('a 2 kg mass at 3 m/s has 9 J of kinetic energy', () => {
    const trail = [{ mX: 0, mY: 0, mVx: 3, mVy: 0, t: 0 }];
    trail.parameters = { angle: 0, velocity: 3, gravity: 9.8, mass: 2, launchHeight: 0, drag: false };
    trail.modelVersion = P.MODEL_VERSION;
    close(P.inspectSample(trail, 0).ke, 9);
  });
  it('a recorded vacuum flight lands at v² sin(2θ) / g', () => {
    for (const [angle, velocity, gravity] of [[45, 25, 9.8], [30, 20, 9.8], [60, 20, 9.8], [40, 30, 1.6]]) {
      const trail = P.recordFlight({ angle, velocity, gravity, mass: 1, launchHeight: 0, drag: false });
      const end = trail[trail.length - 1];
      close(end.mX, velocity * velocity * Math.sin(2 * angle * Math.PI / 180) / gravity, 1e-9);
      expect(end.mY).toBe(0);
    }
  });
});

describe('graphs equal the stepped model', () => {
  it('recordFlight is the canvas stepping, sample for sample', () => {
    for (const p of [{ angle: 45, velocity: 25 }, { angle: 35, velocity: 30, mass: 2, launchHeight: 10, drag: true }, { angle: 70, velocity: 12, gravity: 3.7, drag: true }]) {
      const a = steppedFlight(p);
      const b = P.recordFlight(Object.assign({ gravity: 9.8, mass: 1, launchHeight: 0, drag: false }, p));
      expect(b.length).toBe(a.length);
      a.forEach((pt, i) => expect(b[i]).toEqual(pt));
    }
  });
  it('vacuum series: x = vx0·t, y = h + vy0·t − g t²/2, ax = 0, ay = −g at every sample', () => {
    const p = { angle: 40, velocity: 22, gravity: 9.8, mass: 3, launchHeight: 5, drag: false };
    const trail = P.recordFlight(p);
    const series = P.motionSeries(trail, trail.map((_, i) => i));
    const rad = p.angle * Math.PI / 180, vx0 = p.velocity * Math.cos(rad), vy0 = p.velocity * Math.sin(rad);
    series.forEach((s) => {
      close(s.x, vx0 * s.t, 1e-9);
      close(s.y, p.launchHeight + vy0 * s.t - 0.5 * p.gravity * s.t * s.t, 1e-9);
      expect(s.ax === 0).toBe(true); // -0 from a zero drag factor counts as zero
      close(s.ay, -p.gravity, 1e-12);
    });
  });
  it('drag series: acceleration matches the slope of the recorded velocity, and ay = −g at the apex', () => {
    const trail = P.recordFlight({ angle: 50, velocity: 30, gravity: 9.8, mass: 1, launchHeight: 0, drag: true });
    const series = P.motionSeries(trail, trail.map((_, i) => i));
    for (let i = 2; i < series.length - 3; i++) {
      const a = series[i - 1], b = series[i + 1];
      if (b.t - a.t < P.DT * 1.5) continue; // skip the shortened apex slice
      expect(Math.abs((b.vx - a.vx) / (b.t - a.t) - series[i].ax)).toBeLessThan(0.02);
      expect(Math.abs((b.vy - a.vy) / (b.t - a.t) - series[i].ay)).toBeLessThan(0.02);
    }
    const apex = series.find((s) => s.vy === 0 && s.t > 0);
    expect(apex).toBeTruthy();
    close(apex.ay, -9.8, 1e-12);
    series.forEach((s) => expect(s.ax).toBeLessThan(0));
  });
  it('graph axes always include zero and every plotted value', () => {
    const cases = [[0, 0, 0], [3, 7, 12.5], [-9.8, -9.8], [-11.57, -8.43], [-4, 6], [0.001]];
    cases.forEach((vals) => {
      const dom = P.graphDomain(vals);
      expect(dom.min).toBeLessThanOrEqual(0);
      expect(dom.max).toBeGreaterThanOrEqual(0);
      vals.forEach((v) => { expect(v).toBeGreaterThanOrEqual(dom.min); expect(v).toBeLessThanOrEqual(dom.max); });
      expect(dom.ticks).toContain(0);
    });
    expect(P.graphDomain([-11.57, -8.43])).toEqual({ min: -20, max: 0, ticks: [-20, -10, 0] });
    expect(P.graphDomain([NaN, Infinity, 'x'])).toEqual({ min: 0, max: 1, ticks: [0, 0.5, 1] });
  });
  it('the drawn y(t) and ay(t) curves map back to the recorded samples', () => {
    const trail = P.recordFlight({ angle: 45, velocity: 25, gravity: 9.8, mass: 1, launchHeight: 0, drag: true });
    trail.run = 1;
    for (const [qty, field, key] of [['position', 'y', 'y'], ['position', 'x', 'x'], ['acceleration', 'ay', 'ay'], ['acceleration', 'ax', 'ax']]) {
      const tree = renderWith({ motionGraphQty: qty }, trail);
      const svg = find(tree, (n) => n.props['data-physics-graph'] === field)[0];
      expect(svg, field).toBeTruthy();
      const indices = svg.props['data-plotted-indices'].split(',').map(Number);
      const series = P.motionSeries(trail, indices);
      const curve = find(svg, (n) => n.type === 'path' && n.props.d && /^M/.test(n.props.d) && n.props.strokeWidth === 2.8)[0];
      const pts = pathPoints(curve.props.d);
      expect(pts.length).toBe(series.length);
      const dom = P.graphDomain(series.map((s) => s[key]));
      const tMax = series[series.length - 1].t;
      // Same frame as the existing Vx/Vy cards: 260 × 210, pads 48 / 12 / 18 / 52.
      const innerW = 260 - 48 - 12, innerH = 210 - 18 - 52;
      pts.forEach(([px, py], i) => {
        expect(Math.abs(px - (48 + series[i].t / tMax * innerW))).toBeLessThanOrEqual(0.051);
        const value = dom.max - (py - 18) / innerH * (dom.max - dom.min);
        expect(Math.abs(value - series[i][key])).toBeLessThanOrEqual((dom.max - dom.min) / innerH * 0.051 + 1e-9);
      });
    }
  });
  it('velocity stays the default and hostile saved choices fall back to it', () => {
    const trail = P.recordFlight({ angle: 45, velocity: 25, gravity: 9.8, mass: 1, launchHeight: 0, drag: false });
    for (const bad of [undefined, null, '__proto__', 'constructor', { a: 1 }, ['position'], 'Position', 42, 'position ']) {
      expect(P.motionQuantity(bad)).toBe('velocity');
      const tree = renderWith({ motionGraphQty: bad }, trail);
      const graphs = find(tree, (n) => n.props['data-physics-graph'] && n.props['data-physics-graph'] !== 'range').map((n) => n.props['data-physics-graph']);
      expect(graphs).toEqual(['vx', 'vy']);
    }
    expect(P.motionQuantity('position')).toBe('position');
    expect(P.motionQuantity('acceleration')).toBe('acceleration');
    const buttons = find(renderWith({}, trail), (n) => n.props['data-physics-motion-qty-btn']);
    expect(buttons.map((b) => b.props['aria-pressed'])).toEqual([false, true, false]);
    buttons.forEach((b) => expect(b.props.style.minHeight).toBeGreaterThanOrEqual(44));
  });
  it('with no recorded flight there are no graphs and no quantity switch', () => {
    const tree = renderWith({ motionGraphQty: 'position' }, null);
    expect(find(tree, (n) => n.props['data-physics-graph'] && n.props['data-physics-graph'] !== 'range')).toEqual([]);
    expect(find(tree, (n) => n.props['data-physics-motion-qty-btn'])).toEqual([]);
  });
});

describe('force arrows are drawn to one scale', () => {
  it('hand case: 2 kg under 9.8 m/s² is 19.6 N; drag at 20 m/s is 0.004 × 400 = 1.6 N', () => {
    const trail = [{ mX: 0, mY: 10, mVx: 12, mVy: 16, t: 1 }];
    trail.parameters = { angle: 45, velocity: 25, gravity: 9.8, mass: 2, launchHeight: 10, drag: true };
    trail.modelVersion = P.MODEL_VERSION;
    const s = P.inspectSample(trail, 0);
    close(s.gravityForce, 19.6); close(s.dragForce, 1.6);
    const geo = P.forceGeometry(s, 20, 100, 100, 50);
    close(geo.gravity.length, 19.6 * 50 / 20);
    close(geo.drag.length, 1.6 * 50 / 20);
    close(geo.net.length, Math.hypot(s.fx, s.fy) * 50 / 20);
    // Head to tail: drag starts where gravity ends; net ends where drag ends.
    expect([geo.drag.x1, geo.drag.y1]).toEqual([geo.gravity.x2, geo.gravity.y2]);
    close(geo.net.x2, geo.drag.x2); close(geo.net.y2, geo.drag.y2);
    // Screen y points down: gravity arrow points down the page.
    expect(geo.gravity.y2).toBeGreaterThan(geo.gravity.y1);
  });
  it('every sample of a flight: length / newtons is the same constant and nothing leaves the circle', () => {
    const trail = P.recordFlight({ angle: 30, velocity: 45, gravity: 9.8, mass: 1, launchHeight: 20, drag: true });
    const peak = P.forcePeak(trail);
    const box = P.LIVE_FORCE_BOX;
    trail.forEach((_, i) => {
      const geo = P.forceGeometry(P.inspectSample(trail, i), peak, box.cx, box.cy, box.r);
      ['gravity', 'drag', 'net'].forEach((k) => close(geo[k].length, geo[k].newtons * box.r / peak, 1e-9));
      expect(Math.hypot(geo.net.x2 - box.cx, geo.net.y2 - box.cy)).toBeLessThanOrEqual(box.r + 1e-9);
      expect(geo.gravity.length).toBeLessThanOrEqual(box.r + 1e-9);
    });
  });
  it('a flight in the air uses its replayed peak, which equals the landed recording, so the scale never jumps', () => {
    const full = P.recordFlight({ angle: 55, velocity: 40, gravity: 9.8, mass: 1, launchHeight: 15, drag: true });
    const live = full.slice(0, 12); live.parameters = full.parameters; live.modelVersion = full.modelVersion;
    expect(P.trailForcePeak(live)).toBe(P.forcePeak(full));
    expect(P.trailForcePeak(full)).toBe(P.forcePeak(full));
    // The scale the Analyze > Forces view uses: max over every recorded sample.
    let manual = 0;
    full.forEach((_, i) => { const s = P.inspectSample(full, i); manual = Math.max(manual, s.gravityForce, s.dragForce, Math.hypot(s.fx, s.fy)); });
    expect(P.forcePeak(full)).toBe(manual);
    // A frozen restored recording still gets a scale.
    const frozen = full.slice(); frozen.parameters = full.parameters; frozen.modelVersion = full.modelVersion; Object.freeze(frozen);
    expect(P.trailForcePeak(frozen)).toBe(P.forcePeak(full));
    expect(() => P.trailForcePeak(frozen)).not.toThrow();
  });
  it('the painted live figure: arrows to scale, readings and a filled text alternative', () => {
    document.body.innerHTML = '<div id="root"><figure data-physics-live-forces data-aria-template="t={t} g={g} d={d} n={n} s={s}">' +
      '<span data-physics-live-force-time>—</span><svg role="img">' +
      ['gravity', 'drag', 'net'].map((k) => '<line data-physics-live-force-arrow="' + k + '"></line><path data-physics-live-force-head="' + k + '"></path><text data-physics-live-force-value="' + k + '">—</text>').join('') +
      '<text><tspan data-physics-live-force-scale>—</tspan></text></svg></figure></div>';
    const root = document.getElementById('root');
    const trail = P.recordFlight({ angle: 45, velocity: 25, gravity: 9.8, mass: 1, launchHeight: 0, drag: true });
    const peak = P.trailForcePeak(trail);
    const s = P.inspectSample(trail, 20);
    expect(P.paintLiveForces(root, s, peak)).toBe(true);
    const fig = root.querySelector('figure');
    expect(fig.getAttribute('data-state')).toBe('live');
    ['gravity', 'drag', 'net'].forEach((k) => {
      const line = fig.querySelector('[data-physics-live-force-arrow="' + k + '"]');
      const len = Math.hypot(line.getAttribute('x2') - line.getAttribute('x1'), line.getAttribute('y2') - line.getAttribute('y1'));
      const newtons = Number(line.getAttribute('data-newtons'));
      expect(Math.abs(len - newtons * P.LIVE_FORCE_BOX.r / peak)).toBeLessThan(0.01);
      expect(fig.querySelector('[data-physics-live-force-value="' + k + '"]').textContent).toBe(P.formatSampleValue(newtons) + ' N');
    });
    expect(fig.querySelector('[data-physics-live-force-scale]').textContent).toBe(P.formatSampleValue(peak) + ' N');
    expect(fig.querySelector('svg').getAttribute('aria-label')).toBe('t=' + s.t.toFixed(2) + ' g=9.80 d=' + P.formatSampleValue(s.dragForce) + ' n=' + P.formatSampleValue(Math.hypot(s.fx, s.fy)) + ' s=' + P.formatSampleValue(peak));
    // A template with $ patterns is filled literally.
    expect(P.liveForceLabel("$& $' {g}", s, P.forceGeometry(s, peak, 0, 0, 1))).toBe("$& $' 9.80");
  });
  it('the rendered figure starts from the same picture the loop paints', () => {
    const trail = P.recordFlight({ angle: 45, velocity: 25, gravity: 9.8, mass: 2, launchHeight: 0, drag: true });
    trail.run = 1;
    const tree = renderWith({}, trail);
    const fig = find(tree, (n) => n.props['data-physics-live-forces'])[0];
    expect(fig).toBeTruthy();
    const peak = P.trailForcePeak(trail);
    expect(fig.props['data-peak']).toBe(peak);
    const s = P.inspectSample(trail, trail.length - 1);
    const geo = P.forceGeometry(s, peak, P.LIVE_FORCE_BOX.cx, P.LIVE_FORCE_BOX.cy, P.LIVE_FORCE_BOX.r);
    ['gravity', 'drag', 'net'].forEach((k) => {
      const line = find(fig, (n) => n.props['data-physics-live-force-arrow'] === k)[0];
      expect([line.props.x1, line.props.y1, line.props.x2, line.props.y2]).toEqual([geo[k].x1, geo[k].y1, geo[k].x2, geo[k].y2]);
    });
    const svg = find(fig, (n) => n.type === 'svg')[0];
    expect(svg.props.role).toBe('img');
    expect(svg.props['aria-label']).toContain('19.60 N');
  });
});

describe('nothing is drawn before there is a flight', () => {
  it('no recorded flight: the figure is empty, has no numbers and says to launch', () => {
    const tree = renderWith({}, null);
    const fig = find(tree, (n) => n.props['data-physics-live-forces'])[0];
    expect(fig.props['data-state']).toBe('empty');
    find(fig, (n) => n.props['data-physics-live-force-arrow']).forEach((l) => expect(l.props.visibility).toBe('hidden'));
    expect(text(fig)).not.toMatch(/\d+\.\d+ N/);
    expect(find(fig, (n) => n.type === 'svg')[0].props['aria-label']).toMatch(/Launch/);
  });
  it('painting without a sample or with a hostile scale clears the arrows', () => {
    document.body.innerHTML = '<div id="r"><figure data-physics-live-forces><svg role="img"><line data-physics-live-force-arrow="net"></line></svg></figure></div>';
    const r = document.getElementById('r');
    for (const [sample, peak] of [[null, 10], [{}, NaN], [P.inspectSample(P.recordFlight({ angle: 45, velocity: 20, gravity: 9.8, mass: 1, launchHeight: 0, drag: false }), 3), 0], [undefined, -1]]) {
      expect(P.paintLiveForces(r, sample, peak)).toBe(false);
      expect(r.querySelector('figure').getAttribute('data-state')).toBe('empty');
      expect(r.querySelector('line').getAttribute('visibility')).toBe('hidden');
    }
    expect(P.paintLiveForces(null, null, null)).toBe(false);
  });
});

describe('energy bars always add up to the launch energy', () => {
  it('KE + PE (+ energy given to the air) equals the initial energy at every recorded sample', () => {
    for (const drag of [false, true]) {
      const trail = P.recordFlight({ angle: 50, velocity: 28, gravity: 9.8, mass: 2, launchHeight: 12, drag });
      trail.forEach((_, i) => {
        const s = P.inspectSample(trail, i);
        if (!drag) { close(s.ke + s.pe, s.initialEnergy, 1e-9); expect(s.dragLoss).toBe(0); }
        else close(s.ke + s.pe + s.dragLoss, s.initialEnergy, 1e-9);
      });
    }
  });
});

describe('energy audit lab bars', () => {
  it('each stacked bar is KE + PE + drag work at one scale, and every bar reaches the launch energy line', () => {
    for (const [angle, vel, mass, height] of [[45, 30, 2, 0], [30, 40, 1, 0], [60, 30, 2, 0], [25, 25, 2, 20]]) {
      const audit = P.energyDragAudit(angle, vel, 9.8, mass, height, P.DRAG_K);
      const bars = P.energyAuditBars(audit, 30, 170);
      expect(bars.rows).toHaveLength(6);
      bars.rows.forEach((r) => {
        const c = audit[r.group][r.stage];
        close(r.ke, c.ke); close(r.pe, c.pe); close(r.wDrag, c.wDrag);
        const stacked = r.segments.reduce((s, seg) => s + seg.height, 0);
        close(stacked, r.total * bars.scale, 1e-9);
        close(r.segments[0].y + r.segments[0].height, bars.base, 1e-12); // KE sits on the axis
        // Energy only changes form or goes to the air: the top meets E0.
        expect(Math.abs(r.top - bars.e0Y)).toBeLessThan(0.5);
      });
      expect(bars.rows.filter((r) => r.group === 'vacuum').every((r) => r.wDrag === 0)).toBe(true);
    }
  });
  it('hand case: 2 kg at 30 m/s and 45° starts with 900 J, half of it still kinetic at the top without drag', () => {
    const audit = P.energyDragAudit(45, 30, 9.8, 2, 0, P.DRAG_K);
    close(audit.initialEnergy, 900);
    close(audit.vacuum.apex.ke, 450, 1e-3);
  });
  it('refuses a hostile audit', () => {
    expect(P.energyAuditBars(null, 0, 100)).toBeNull();
    expect(P.energyAuditBars({ initialEnergy: NaN, vacuum: {}, drag: {} }, 0, 100)).toBeNull();
    expect(P.energyAuditBars({ initialEnergy: 10, vacuum: {}, drag: {} }, 0, 0)).toBeNull();
    const odd = P.energyAuditBars({ initialEnergy: 10, vacuum: { launch: { ke: -5, pe: 'x' } }, drag: {} }, 0, 100);
    odd.rows.forEach((r) => r.segments.forEach((s) => expect(s.height).toBeGreaterThanOrEqual(0)));
  });
});

describe('forecast labs reveal nothing before a forecast', () => {
  const svgOf = (tree, attr) => find(tree, (n) => n.props[attr]);
  it('energy audit: bars appear only after a forecast is chosen', () => {
    const trail = null;
    let tree = renderWith({}, trail);
    expect(svgOf(tree, 'data-physics-energy-svg')).toEqual([]);
    expect(svgOf(tree, 'data-physics-energy-chart-locked')).toHaveLength(1);
    const energyPanel = find(tree, (n) => n.props['data-physics-wave27-panel'] === 'energy-drag-audit')[0];
    expect(find(energyPanel, (n) => n.type === 'table')).toEqual([]); // the screen-reader table waits too
    for (const bad of ['__proto__', 'nope', 7]) {
      tree = renderWith({ energyAuditLab: { angle: 45, vel: 30, mass: 2, height: 0, dragK: 0.004, forecast: bad, revealed: true } }, trail);
      expect(svgOf(tree, 'data-physics-energy-svg')).toEqual([]);
    }
    tree = renderWith({ energyAuditLab: { angle: 45, vel: 30, mass: 2, height: 0, dragK: 0.004, forecast: 'apex-zero', revealed: true } }, trail);
    expect(svgOf(tree, 'data-physics-energy-svg')).toHaveLength(1);
    expect(svgOf(tree, 'data-physics-energy-bar')).toHaveLength(6);
  });
  it('complementary angles: ranges, optimum and paths appear only after a forecast', () => {
    let tree = renderWith({}, null);
    const panel = find(tree, (n) => n.props['data-physics-wave27-panel'] === 'complementary-drag')[0];
    expect(panel).toBeTruthy();
    expect(svgOf(panel, 'data-physics-comp-svg')).toEqual([]);
    expect(svgOf(panel, 'data-physics-comp-badge')).toEqual([]);
    // No range in any text, including the screen-reader table, and the intro no longer states the answer.
    expect(text(panel)).not.toMatch(/\d+\.\d+ ?m\b|\d{2,}\.\d{2}/);
    expect(text(panel)).not.toMatch(/peak shifts below 45/);
    expect(find(panel, (n) => n.type === 'table')).toEqual([]);
    tree = renderWith({ compLab: { theta: 30, vel: 35, mass: 1, dragK: 0.004, forecast: 'steeper-wins', revealed: true } }, null);
    const open = find(tree, (n) => n.props['data-physics-wave27-panel'] === 'complementary-drag')[0];
    expect(svgOf(open, 'data-physics-comp-svg')).toHaveLength(1);
    expect(svgOf(open, 'data-physics-comp-path-label').map((n) => text(n))).toEqual(['30°', '60°']);
  });
});

describe('hostile input stays safe', () => {
  it.each([null, {}, { angle: 200, velocity: 10, gravity: 9.8, mass: 1, launchHeight: 0, drag: false },
    { angle: 45, velocity: NaN, gravity: 9.8, mass: 1, launchHeight: 0, drag: false },
    { angle: 45, velocity: 10, gravity: 9.8, mass: 1, launchHeight: 0, drag: 'yes' },
    { angle: 45, velocity: 10, gravity: 9.8, mass: -1, launchHeight: 0, drag: false }])('recordFlight rejects %o', (p) => {
    expect(P.recordFlight(p)).toBeNull();
  });
  it('series, peaks and geometry refuse broken recordings', () => {
    expect(P.motionSeries(null, [0])).toBeNull();
    expect(P.motionSeries([{ mX: 0, mY: 0, mVx: 1, mVy: 1, t: 0 }], [0])).toBeNull(); // no parameters
    expect(P.forcePeak([])).toBeNull();
    expect(P.trailForcePeak('x')).toBeNull();
    expect(P.forceGeometry(null, 10, 0, 0, 10)).toBeNull();
    expect(P.arrowHead(null, 9)).toBe('');
  });
});

describe('canvas loop changes (source level)', () => {
  it('reduced motion, read in the frame, settles the flight at once with the same steps', () => {
    const at = indexOfOrThrow(source, "physMotionReduced = !!(motionQuery && motionQuery.matches) || !!canvasEl.closest('.reduce-motion');\n              tick += physMotionReduced ? 0 : 1;");
    expect(at).toBeGreaterThan(0);
    const loop = source.slice(at, at + 1600);
    expect(loop).toContain('var finishNow = physMotionReduced && _ss > 0');
    expect(loop).toContain('while (!ball.landed && (finishNow ||');
    expect(loop).toContain('physStep(ball, PHYS_DT);');
    // The settled flight is the same flight the model records.
    const settled = P.recordFlight({ angle: 40, velocity: 30, gravity: 9.8, mass: 1, launchHeight: 0, drag: true });
    const end = settled[settled.length - 1];
    const sim = P.simulate(40, 30, 9.8, true, 1, 0);
    close(end.mX, sim.range, 1e-12); close(end.t, sim.time, 1e-12);
  });
  it('a target flag lights for a landing near it, not for a fly-over', () => {
    expect(source).toContain('if (ball.landed && !tgt.hit && Math.abs(ball.mX - tgt.dist) < 8) tgt.hit = true;');
  });
  it('the live force figure is painted inside the frame only while the vectors view is on', () => {
    expect(source).toContain("if (canvasEl.dataset.showVectors === 'true' && canvasEl.closest) {");
    expect(source).toMatch(/physPaintLiveForces\(canvasEl\.closest\('#physics-fs-outer'\)/);
  });
});
