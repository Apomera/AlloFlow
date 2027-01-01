/**
 * The Moon and the splashdown.
 *
 * The Moon was random polka-dot craters over four faint ovals, and the lunar-orbit
 * view put "Tranquility Base" at a fixed offset nowhere near the 0.674 N, 23.473 E
 * printed underneath it. It is now the real near side, so these pin its geography
 * against where the Apollo crews actually landed, and the marker against the
 * coordinates the student is shown.
 *
 * The splashdown hopped the capsule between three fixed heights, "splashed" it in
 * mid-air well above the sea, and froze on that frame. These pin the waterline, the
 * Apollo 11 recovery that now follows, and that it runs on real time.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { loadTool, makeCtx, newStore, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';
import { readFileSync } from 'node:fs';
import * as acorn from 'acorn';

// Overridable so a mutation can run against a COPY; other sessions edit this file.
const FILE = process.env.MM_SOURCE || 'stem_lab/stem_tool_moonmission.js';
const ID = 'moonMission';
let P;

beforeEach(() => {
  resetStemLab();
  loadTool(FILE, ID);
  P = window.MoonMissionPure;
});

const inside = (pt, poly) => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};

describe('Moon map', () => {
  it('puts each Apollo landing on the terrain it really landed on', () => {
    const maria = P.moonMaria(0, 0, 100);
    const seaOf = (m) => {
      const s = P.moonSites().find((x) => x.m === m);
      const p = P.moonProject(s.lon, s.lat, 0, 0, 100);
      return maria.filter((sea) => inside(p, sea.pts)).map((sea) => sea.name);
    };
    expect(seaOf(11), 'Apollo 11 landed in the Sea of Tranquility').toEqual(['Mare Tranquillitatis']);
    expect(seaOf(12), 'Apollo 12 landed in the Ocean of Storms').toEqual(['Oceanus Procellarum']);
    expect(seaOf(14), 'Fra Mauro is highland, not mare').toEqual([]);
    expect(seaOf(16), 'Descartes is highland, not mare').toEqual([]);
  });

  it('draws every sea on the near side, inside the disc', () => {
    let worst = 0;
    for (const sea of P.moonMaria(0, 0, 100)) for (const [x, y] of sea.pts) worst = Math.max(worst, Math.hypot(x, y));
    expect(worst).toBeGreaterThan(60);
    expect(worst).toBeLessThanOrEqual(100);
  });
});

describe('launch sky', () => {
  it('darkens with the air overhead: blue at the pad, black by 50 km, the horizon never darker than the zenith', () => {
    expect(P.airAbove(0)).toBeCloseTo(1, 5);
    expect(P.airAbove(5), 'ISA: 54,048 Pa').toBeCloseTo(0.5334, 3);   // the troposphere branch
    expect(P.airAbove(10.999), 'no step where the branches meet').toBeCloseTo(0.2234, 3);
    expect(P.airAbove(11), 'ISA: 22,632 of 101,325 Pa').toBeCloseTo(0.2234, 3);
    expect(P.airAbove(20), 'ISA: 5,475 Pa').toBeCloseTo(0.0540, 3);
    const rgb = (s) => s.match(/\d+/g).map(Number);
    const lum = (s) => { const [r, g, b] = rgb(s); return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; };
    const [r, g, b] = rgb(P.skyAt(0).top);
    expect(b > g && g > r, 'blue overhead at the pad').toBe(true);
    let above = Infinity;
    for (const km of [0, 5, 10, 20, 30, 40, 50, 80, 185]) {
      const s = P.skyAt(km);
      expect(lum(s.top), km + ' km: no brighter than lower down').toBeLessThanOrEqual(above);
      expect(lum(s.bottom), km + ' km: horizon vs zenith').toBeGreaterThanOrEqual(lum(s.top));
      above = lum(s.top);
    }
    expect(lum(P.skyAt(20).top), 'dark blue by 20 km').toBeLessThan(0.15);
    expect(lum(P.skyAt(50).top), 'black by 50 km').toBeLessThan(0.03);
    expect(P.skyAt(10).stars, 'no stars in a blue sky').toBe(0);
    expect(P.skyAt(60).stars).toBe(1);
    // A plume spreads to the pressure around it: no wider at the pad, twice by Max Q.
    expect(P.plumeGrow(0)).toBe(1);
    expect(P.plumeGrow(11)).toBeGreaterThan(2);
    expect(P.plumeGrow(185)).toBeGreaterThan(3.3);
  });
});

// A 2D context that records the calls these tests read and accepts the rest.
function recordingCtx() {
  const frame = { text: [], arcs: [], rects: [], grads: [], rots: [], lines: [], fills: [], images: [] };
  const grad = () => { const g = { stops: [], addColorStop: (o, c) => g.stops.push(String(c)) }; frame.grads.push(g); return g; };
  const state = {};
  const known = {
    createLinearGradient: grad,
    createRadialGradient: grad,
    drawImage: (img, x, y, w, h) => frame.images.push({ img, x, y, w, h, uploaded: img && img.uploaded }),
    fillText: (s, x, y) => frame.text.push({ s: String(s), x, y }),
    fillRect: (x, y, w, h) => frame.rects.push({ x, y, w, h, fill: state.fillStyle }),
    rotate: (a) => frame.rots.push(a),
    lineTo: (x, y) => frame.lines.push([x, y]),
    fill: () => frame.fills.push(state.fillStyle),
    arc: (x, y, r) => frame.arcs.push({ x, y, r }),
    measureText: (s) => ({ width: String(s).length * 6 }),
    getImageData: () => ({ data: new Uint8ClampedArray(4) }),
  };
  const ctx = new Proxy(state, {
    get: (t, k) => (k in known ? known[k] : k in t ? t[k] : () => {}),
    set: (t, k, v) => { t[k] = v; return true; },
  });
  return { ctx, frame };
}

function findRef(node, test) {
  if (node == null || typeof node !== 'object') return null;
  if (Array.isArray(node)) { for (const n of node) { const hit = findRef(n, test); if (hit) return hit; } return null; }
  if (node.type === 'canvas' && node.props && test(node.props)) return node.ref || node.props.ref;   // React keeps ref off props
  return findRef(node.props && node.props.children, test);
}

describe('Moon Mission loops', () => {
  let queue;
  beforeEach(() => {
    queue = [];
    vi.stubGlobal('requestAnimationFrame', (cb) => { queue.push(cb); return queue.length; });
  });
  afterEach(() => { vi.unstubAllGlobals(); document.body.innerHTML = ''; });

  // Run a phase's real canvas loop for `n` frames painted `dt` ms apart.
  // `canvas` exposes ctx.canvas so offscreen raster layers can attach to it.
  function run(state, pick, n, dt = 1000 / 60, width, { canvas = false } = {}) {
    queue = [];
    document.body.innerHTML = '';
    const store = newStore({ moonMission: Object.assign({ animPaused: false, lunarSamples: [] }, state) });
    const tree = window.StemLab._registry[ID].render(makeCtx({ toolData: store.toolData }, store));
    const ref = findRef(tree, pick);
    expect(typeof ref, 'canvas ref').toBe('function');
    const rec = recordingCtx();
    const el = document.createElement('canvas');
    if (width) Object.defineProperty(el, 'offsetWidth', { value: width });   // jsdom lays nothing out
    if (canvas) rec.ctx.canvas = el;
    el.getContext = () => rec.ctx;
    document.body.appendChild(el);
    const frames = [];
    const snap = () => {
      frames.push({ text: rec.frame.text.slice(), arcs: rec.frame.arcs.slice(), rects: rec.frame.rects.slice(), grads: rec.frame.grads.slice(), rots: rec.frame.rots.slice(), lines: rec.frame.lines.slice(), fills: rec.frame.fills.slice(), images: rec.frame.images.slice(), dataset: Object.assign({}, el.dataset), mm: Object.assign({}, store.toolData.moonMission) });
      rec.frame.text.length = 0; rec.frame.arcs.length = 0; rec.frame.rects.length = 0; rec.frame.grads.length = 0; rec.frame.rots.length = 0; rec.frame.lines.length = 0; rec.frame.fills.length = 0; rec.frame.images.length = 0;
    };
    ref(el);
    snap();
    for (let i = 1; i < n && queue.length; i++) {
      const q = queue; queue = [];
      q.forEach((cb) => cb(i * dt));
      snap();
    }
    return { frames, stopped: queue.length === 0 };
  }
  const orbitCanvas = (p) => !!p['data-lunar-atlas'];
  const reentryCanvas = (p) => /re-entry and recovery/i.test(String(p['aria-label']));

  it('lights the Moon as on landing day: sunrise just west of the site, a six-day crescent from Earth', () => {
    // The Moon was drawn full. Apollo 11 landed with the Sun 10.8 degrees up.
    const site = P.moonSites()[0], term = P.terminatorLon();
    expect(site.lon - term, 'Sun elevation at the site').toBeCloseTo(10.8, 5);
    expect((1 - Math.sin(term * Math.PI / 180)) / 2, 'fraction lit, seen from Earth (six-day Moon ~38%)').toBeCloseTo(0.38, 1);
    const note = document.createElement('div');
    note.innerHTML = renderTool(ID, { moonMission: { missionPhase: 4 } });
    const text = note.querySelector('[data-moonmission-lunar-morning]').textContent;
    expect(text).toContain('about ' + Math.round(site.lon - term) + ' degrees');
    // The shadow falls west (left), the Sun is east (right); in a real 110 km orbit
    // about 39% of each 2 h orbit is dark, Apollo's ~47 minutes of lunar night.
    expect(P.craftInShadow(Math.PI, 1.2, term), 'west of the Moon').toBe(true);
    expect(P.craftInShadow(0, 1.2, term), 'east of the Moon').toBe(false);
    const k = (1737.4 + 110) / 1737.4, n = 3600;
    let dark = 0;
    for (let i = 0; i < n; i++) if (P.craftInShadow((i / n) * 2 * Math.PI, k, term)) dark++;
    expect(dark / n * 120, 'minutes of darkness per 2 h orbit').toBeGreaterThan(44);
    expect(dark / n * 120).toBeLessThan(50);
    // The geographic atlas keeps the landing-day terminator while the separate
    // insertion diagram uses measured Cartesian positions for its trajectory.
    const { frames } = run({ missionPhase: 4 }, orbitCanvas, 3);
    const f = frames.find(frame => frame.text.some(t => t.s === 'Tranquility Base'));
    const moon = f.arcs.reduce((a, b) => (b.r > a.r ? b : a));
    expect(f.fills, 'the night side remains shaded').toContain('rgba(4,7,18,0.9)');
    const eq = P.moonProject(term, 0, moon.x, moon.y, moon.r);
    expect(f.lines.some(([x, y]) => Math.abs(x - eq[0]) < 0.01 && Math.abs(y - eq[1]) < 0.01), 'terminator on the equator').toBe(true);
  }, 60_000);

  it('marks Tranquility Base at the coordinates printed under the lunar-orbit view', () => {
    const html = renderTool(ID, { moonMission: { missionPhase: 4 } });
    const m = /([\d.]+)\u00B0N, ([\d.]+)\u00B0E/.exec(html);
    expect(m, 'the view states the landing coordinates').toBeTruthy();
    const { frames } = run({ missionPhase: 4 }, orbitCanvas, 3);
    const f = frames.find(frame => frame.text.some(t => t.s === 'Tranquility Base'));
    const moon = f.arcs.reduce((a, b) => (b.r > a.r ? b : a));
    const label = f.text.find((t) => t.s === 'Tranquility Base');
    expect(label, 'the site is labelled').toBeTruthy();
    const want = P.moonProject(Number(m[2]), Number(m[1]), moon.x, moon.y, moon.r);
    // The label sits 6px left of the dot and 4px below its centre line.
    expect(Math.abs(label.x + 6 - want[0]), 'marker x vs 23.473 E').toBeLessThan(0.5);
    expect(Math.abs(label.y - 4 - want[1]), 'marker y vs 0.674 N').toBeLessThan(0.5);
  });

  it('names the seas and every Apollo site only when the student asks', () => {
    // The atlas marks each sea with a letter and names it in the legend below, so
    // close neighbours stay legible on a phone. A letter must sit on its own sea.
    const d = document.createElement('div');
    d.innerHTML = renderTool(ID, { moonMission: { missionPhase: 4, moonLabels: true } });
    expect(d.querySelector('[data-moonmission-moon-labels]').getAttribute('aria-pressed')).toBe('true');
    expect(d.querySelectorAll('[data-moonmission-moon-sites] li').length).toBe(6);
    const legend = [...d.querySelectorAll('[data-lunar-atlas-seas] li')].map((li) => li.textContent);
    const { frames } = run({ missionPhase: 4, moonLabels: true }, orbitCanvas, 3);
    const painted = frames.find((f) => f.dataset.atlasRadius);
    expect(painted, 'the atlas painted').toBeTruthy();
    const [cx, cy, r] = ['atlasX', 'atlasY', 'atlasRadius'].map((k) => Number(painted.dataset[k]));
    const on = frames.flatMap((f) => f.text);
    const keys = [];
    for (const [sea, mare] of [['Sea of Tranquility', 'Mare Tranquillitatis'], ['Ocean of Storms', 'Oceanus Procellarum']]) {
      const entry = legend.find((s) => s.includes(sea));
      expect(entry, sea + ' is named in the legend').toBeTruthy();
      const key = entry.split(' ')[0];
      keys.push(key);
      const mark = on.find((t) => t.s === key);
      expect(mark, sea + ': key ' + key + ' is on the map').toBeTruthy();
      const outline = P.moonMaria(cx, cy, r).find((m) => m.name === mare).pts;
      expect(inside([mark.x, mark.y - 4], outline), key + ' sits on ' + mare).toBe(true);   // drawn 4px below its point
    }
    ['12', '17'].forEach((s) => expect(on.map((t) => t.s), s).toContain(s));
    const off = run({ missionPhase: 4, moonLabels: false }, orbitCanvas, 3).frames.flatMap(f => f.text.map((t) => t.s));
    keys.forEach((key) => expect(off, 'no sea key ' + key).not.toContain(key));
    expect(off).not.toContain('17');
    d.innerHTML = renderTool(ID, { moonMission: { missionPhase: 4 } });
    expect(d.querySelector('[data-moonmission-moon-labels]').getAttribute('aria-pressed')).toBe('false');
    expect(d.querySelector('[data-moonmission-moon-sites]')).toBeNull();
    expect(d.querySelector('[data-lunar-atlas-seas]')).toBeNull();
  });

  it('lunar ascent reaches computed insertion without claiming a docking or Earthrise', () => {
    const ascentCanvas = (p) => !!p['data-ascent-canvas'];
    const { frames } = run({ missionPhase: 7 }, ascentCanvas, 1000);
    const inserted = frames.filter((f) => f.dataset.ascentPhase === 'orbit');
    expect(inserted.length, 'the integrated ascent should reach insertion within the frames run').toBeGreaterThan(20);
    inserted.forEach((f) => {
      expect(f.dataset.ascentEngine).toBe('off');
      expect(Number(f.dataset.ascentThrust)).toBe(0);
      expect(f.mm.ascentResult.outcome).toBe('orbit');
      expect(f.mm.dockingResult).toBeFalsy();
    });
    const all = frames.flatMap((f) => f.text.map((t) => t.s));
    expect(all).not.toContain('Earthrise');
    expect(all).not.toContain('HARD DOCK CONFIRMED');
  }, 60_000);   // a thousand real loop frames; slow under load, not wrong

  it('trans-lunar coast: fast off Earth, slowest where the Moon takes over, faster again after', () => {
    // The craft used to slide across at one steady speed with distance a straight
    // function of time. The model it now flies is the energy equation.
    const at = (f) => P.coastAt(f);
    expect(at(0).v).toBeCloseTo(10.84, 2);                        // the TLI burn
    expect(at(1).r, 'arrives 110 km above the Moon').toBeCloseTo(384400 - 1737.4 - 110, 0);
    expect(at(0.1).r / 384400, 'a quarter of the way in the first tenth of the time').toBeGreaterThan(0.2);
    let vmin = Infinity, rAtMin = 0;
    for (let i = 0; i <= 400; i++) { const c = at(i / 400); if (c.v < vmin) { vmin = c.v; rAtMin = c.r; } }
    expect(Math.abs(rAtMin - P.equalPull()) / 384400, 'slowest where the pulls balance').toBeLessThan(0.01);
    expect(vmin).toBeGreaterThan(0.8);
    expect(vmin).toBeLessThan(1.5);                                // Apollo 11 was near 1 km/s there
    expect(Math.round(384400 / 12742), 'the true-scale note says 30 Earths fit in the gap').toBe(30);
  });

  it('the live coast uses the same measured trajectory at every viewport and scale', () => {
    const coastCanvas = (p) => !!p['data-transit-canvas'], profile = P.transitProfile(), time = 36 * 3600;
    const expected = P.transitSample(profile, time);
    for (const width of [300, 1014]) for (const trueScale of [false, true]) {
      const { frames } = run({ missionPhase: 3, animPaused: true, trueScale,
        transitRun: { version: 1, time, recorded: false } }, coastCanvas, 3, 1000 / 60, width);
      const frame = frames.at(-1), data = frame.dataset;
      expect(Number(data.transitTime)).toBe(time);
      for (const [key, field] of [['EarthDistance', 'earthDistance'], ['MoonDistance', 'moonDistance'], ['EarthSpeed', 'earthSpeed'], ['MoonSpeed', 'moonSpeed']]) {
        expect(Number(data['transit' + key]), width + 'px / ' + trueScale).toBeCloseTo(expected[field], 6);
      }
      expect(data.transitEngine).toBe('off'); expect(data.transitPlume).toBe('off');
      // The canvas retains its last image. A paused coast paints its labels
      // on the first frame, then skips work until time, size or view changes.
      expect(frames.filter(f => f.text.length > 0)).toHaveLength(1);
      expect(frames.flatMap(f => f.text).map(t => t.s)).toContain('Earth');
      expect(frame.text).toEqual([]);
    }
    const d = document.createElement('div'); d.innerHTML = renderTool(ID, { moonMission: { missionPhase: 3, trueScale: true } });
    expect(d.querySelector('[data-moonmission-true-scale]').getAttribute('aria-pressed')).toBe('true');
    expect(d.querySelector('[data-moonmission-true-scale-note]').textContent).toContain('one distance scale');
    expect(d.querySelector('[data-transit-readouts]').textContent).toContain('Earth-relative speed');
    expect(d.querySelector('[data-transit-readouts]').textContent).toContain('Moon-relative speed');
    expect(d.querySelector('[data-coast-model-note]').textContent).toContain('does not simulate capture or guarantee a return');
  });

  it('Earth orbit: the globe fits the new diagram and physical illumination is independent of viewport size', () => {
    const leoCanvas = (p) => p['aria-describedby'] === 'mm-earth-orbit-description';
    const time = P.orbitSnapshot(0, 360).period * 0.75;
    for (const width of [500, 1014]) {
      const state = { missionPhase: 2, animPaused: true, orbitRun: { version: 1, time } };
      const { frames } = run(state, leoCanvas, 1, 1000 / 60, width);
      const f = frames[frames.length - 1];
      const eR = Math.min(320 * 0.22, width * 0.17), eX = width * (width < 520 ? 0.40 : 0.34), eY = 320 * 0.53;
      expect(f.arcs.some((a) => Math.abs(a.x - eX) < 1e-6 && Math.abs(a.y - eY) < 1e-6 && Math.abs(a.r - eR) < 1e-6), width + 'px: Earth radius').toBe(true);
      expect(f.dataset.orbitShadow, width + 'px: far-side craft is in shadow').toBe('true');
      expect(Number(f.dataset.orbitTime)).toBe(time);
      expect(f.dataset.orbitEngine, 'being near the burn window does not ignite the engine').toBe('off');
      const page = document.createElement('div'); page.innerHTML = renderTool(ID, { moonMission: state });
      expect(page.querySelector('[data-orbit-value="light"]').textContent).toBe('Earth shadow');
      expect(page.querySelector('[data-orbit-value="engine"]').textContent).toBe('Coasting — engine off');
    }
  });

  it('Earth orbit: a sunrise every orbit, and the TLI window opens on the same clock at any frame rate', () => {
    // The sunrise and shadow state follow the physical orbital angle, not the
    // enlarged ellipse on screen or the number of frames that were painted.
    const leoCanvas = (p) => p['aria-describedby'] === 'mm-earth-orbit-description';
    const first = P.orbitSnapshot(0, 360), period = first.period, omega = 2 * Math.PI / period;
    const shadowHalf = Math.asin(P.orbit.radius / (P.orbit.radius + P.orbit.altitude));
    const sunrise = (1.5 * Math.PI + shadowHalf) / omega;
    // Restore immediately before two successive sunrises, then cross each one
    // using the actual renderer's clock. Pure tests cover the intervening orbit.
    for (const lap of [0, 1]) {
      const time = sunrise + lap * period - 15;
      const { frames } = run({ missionPhase: 2, orbitPlaybackRate: 30, orbitRun: { version: 1, time } }, leoCanvas, 64);
      const counts = frames.map(f => Number(f.dataset.orbitSunrises));
      expect(counts[0]).toBe(lap);
      expect(counts.at(-1), 'one sunrise is counted at this crossing').toBe(lap + 1);
      expect(frames[0].dataset.orbitShadow).toBe('true');
      expect(frames.at(-1).dataset.orbitShadow).toBe('false');
      for (let i = 1; i < counts.length; i++) expect(counts[i] - counts[i - 1]).toBeGreaterThanOrEqual(0);
      frames.forEach(f => {
        const expected = P.orbitSnapshot(Number(f.dataset.orbitTime), 30);
        expect(Number(f.dataset.orbitSunrises)).toBe(expected.sunrises);
        expect(f.dataset.orbitShadow).toBe(String(expected.inShadow));
      });
    }
    const orbitSamples = Array.from({ length: 16 }, (_, i) => run({ missionPhase: 2, animPaused: true, orbitRun: { version: 1, time: i * period / 16 } }, leoCanvas, 1).frames[0]);
    const shadowFraction = orbitSamples.filter(f => f.dataset.orbitShadow === 'true').length / orbitSamples.length;
    expect(shadowFraction, 'part of each orbit is in shadow').toBeGreaterThan(0.1);
    expect(shadowFraction).toBeLessThan(0.5);
    // The window (and the whole orbit) used to run twice as fast on a 120 Hz screen.
    const opening = first.nextWindowTime - P.orbit.windowHalfWidth / omega;
    const goAt = {};
    for (const fps of [30, 60, 120]) {
      const dt = 1000 / fps;
      const r = run({ missionPhase: 2, orbitPlaybackRate: 360, orbitRun: { version: 1, time: opening - 180 } }, leoCanvas, Math.ceil(1200 / dt), dt);
      const i = r.frames.findIndex((f) => f.dataset.orbitWindow === 'go');
      expect(i, fps + ' fps: the window never opened').toBeGreaterThan(0);
      goAt[fps] = { t: i * dt, dt };
      expect(Math.abs(goAt[fps].t - 500), fps + ' fps: opens after half a real second').toBeLessThanOrEqual(2 * dt + 1);
    }
    for (const fps of [30, 120]) expect(Math.abs(goAt[fps].t - goAt[60].t), fps + ' fps vs 60 fps').toBeLessThanOrEqual(2 * goAt[fps].dt + 1);
  }, 60_000);

  it('trans-Earth geometry follows the selected interface angle in the same orbital model', () => {
    const teiCanvas = (props) => props['data-teicoast-canvas'] === 'true';
    for (const angle of [-4.5, -6.5, -8.5]) {
      const p = P.returnProfile(angle);
      const { frames } = run({ missionPhase: 8, animPaused: true, entryAngle: angle,
        returnRun: { version: 1, angle, time: p.summary.duration, recorded: false } }, teiCanvas, 2);
      expect(Number(frames[1].dataset.returnAngle)).toBeCloseTo(angle, 8);
      expect(Number(frames[1].dataset.returnAltitude)).toBeCloseTo(122, 5);
      expect(Number(frames[1].dataset.returnSpeed)).toBeCloseTo(11030, 6);
      expect(frames[1].dataset.returnSeparated).toBe('true');
      expect(frames[1].mm.returnRun.recorded).toBe(true);
      expect(frames[1].mm.returnResult.angle).toBe(angle);
    }
  });

  it('trans-lunar prediction waits for a recorded nominal trajectory and uses its measured speed minimum', () => {
    const page = (st) => { const d = document.createElement('div'); d.innerHTML = renderTool(ID, { moonMission: Object.assign({ missionPhase: 3 }, st) }); return d; };
    const before = page({});
    const card = before.querySelector('[data-moonmission-predict="coast_speed"]');
    expect(card, 'the prediction card').toBeTruthy();
    expect(card.querySelectorAll('[data-moonmission-predict-option]').length).toBe(3);
    expect(before.textContent, 'the answer is not on the page before the flight shows it').not.toMatch(/speed(s)? up again|a tenth as fast/i);
    const p = P.transitProfile(), coastCanvas = (props) => !!props['data-transit-canvas'];
    const { frames } = run({ missionPhase: 3, transitRun: { version: 1, time: p.summary.duration - 120, recorded: false } }, coastCanvas, 8);
    expect(frames[0].mm.transitResult).toBeNull();
    const seen = frames.find(frame => frame.mm.transitRun && frame.mm.transitRun.recorded);
    expect(seen, 'the completed coast publishes its measured result').toBeTruthy();
    expect(seen.mm.transitResult.minimumEarthSpeed).toBe(p.events.minimumEarthSpeed.earthSpeed);
    expect(seen.mm.transitResult.minimumEarthSpeedTime).toBe(p.events.minimumEarthSpeed.time);
    const after = page({ ...seen.mm, predictions: { coast_speed: 'dip' } });
    const revealed = after.querySelector('[data-moonmission-predict="coast_speed"]').textContent;
    expect(revealed).toMatch(/matched the flight/);
    expect(revealed).toContain('Measured minimum Earth-relative speed: ' + (p.summary.minimumEarthSpeed / 1000).toFixed(3) + ' km/s');
    expect(revealed).toContain('equal gravitational pulls do not define a universal speed minimum');
    const wrong = page({ ...seen.mm, predictions: { coast_speed: 'steady' } });
    expect(wrong.querySelector('[data-moonmission-predict="coast_speed"]').textContent).toMatch(/The flight showed: Slows down, then speeds up near the Moon/);
    const legacy = page({ coastSlowest: { v: 1, toMoonKm: 38000 }, predictions: { coast_speed: 'dip' } });
    expect(legacy.querySelector('[data-moonmission-predict="coast_speed"]').textContent).not.toContain('matched the flight');
    const changed = P.transitProfile({ speedError: 1 });
    const other = page({ transitPlan: changed.controls, transitRun: { version: 1, time: changed.summary.duration, recorded: true },
      transitResult: { version: 1, ...changed.summary }, predictions: { coast_speed: 'dip' } });
    expect(other.querySelector('[data-moonmission-predict="coast_speed"]').textContent).not.toContain('matched the flight');
  });

  it('ascent altitude and velocity stay identical across narrow and wide views', () => {
    const ascentCanvas = (p) => !!p['data-ascent-canvas'];
    const observations = [300, 1014].map((width) => {
      const { frames } = run({ missionPhase: 7 }, ascentCanvas, 550, 1000 / 60, width);
      return [1, 89, 150, 449, 520].map((index) => {
        const data = frames[index].dataset;
        return { altitude: data.ascentAltitude, speed: data.ascentSpeed, mass: data.ascentMass };
      });
    });
    expect(observations[0]).toEqual(observations[1]);
    expect(new Set(observations[0].map((frame) => frame.speed)).size).toBeGreaterThan(3);
  }, 60_000);   // 1,100 real loop frames (~3.5 s alone); slow under load, not wrong

  it('a restored entry without an outcome uses the default angle to calculate peak g', () => {
    const { frames } = run({ missionPhase: 9 }, reentryCanvas, 4);
    const labels = frames.flatMap((frame) => frame.text.map((item) => item.s));
    // With no saved run or plan the canvas flies the default guided entry.
    const peakG = P.entryProfile(-6.5, { plan: P.entryPlan() }).summary.peakG;
    const header = labels.find((label) => label.includes('ENTRY -6.5°'));
    expect(header, 'the default entry angle').toBeTruthy();
    const shown = /PEAK ([\d.]+) g/.exec(header);
    expect(shown, 'peak g is shown').toBeTruthy();
    expect(Math.abs(Number(shown[1]) - peakG), 'peak g of the flown trajectory').toBeLessThanOrEqual(0.05);
    expect(labels).toContain('HEAT FLUX');
    expect(labels.some((label) => /°C$/.test(label))).toBe(false);
    expect(Number(frames[0].dataset.entryTime)).toBe(0);
  });

  it('lunar ascent inserts below Columbia and the prediction waits for a validated docking exercise', () => {
    const ascentCanvas = (p) => !!p['data-ascent-canvas'];
    const { frames } = run({ missionPhase: 7 }, ascentCanvas, 1000);
    const last = frames[frames.length - 1], result = last.mm.ascentResult;
    expect(result.outcome).toBe('orbit');
    expect(result.perilune).toBeGreaterThan(0);
    expect(result.apolune).toBeLessThan(110000);
    expect(Number(last.dataset.ascentAltitude)).toBeCloseTo(result.cutoffAltitude, 6);
    expect(last.mm.dockingRun).toBeFalsy();
    const page = (st) => { const d = document.createElement('div'); d.innerHTML = renderTool(ID, { moonMission: Object.assign({ missionPhase: 7 }, st) }); return d; };
    const closing = page({ ascentStatus: 'rendezvous' });
    expect(closing.querySelectorAll('[data-moonmission-predict="rendezvous_catch"] [data-moonmission-predict-option]').length).toBe(3);
    let docking = P.dockingState();
    for (let i = 0; i < 200 && docking.status === 'flying'; i++) docking = P.dockingStep(docking, 10, 'guided');
    expect(docking.status).toBe('docked');
    const done = page({ ascentRun: last.mm.ascentRun, ascentResult: result, dockingRun: docking, predictions: { rendezvous_catch: 'chase' } });
    const card = done.querySelector('[data-moonmission-predict="rendezvous_catch"]').textContent;
    expect(card).toMatch(/The flight showed: Stay in a lower orbit, which goes around faster/);
    expect(card).toContain('final approach was a separate 110 km exercise');
  }, 120_000);   // a thousand real loop frames; slow under load, not wrong

  it('launch: Max Q is asked in the briefing and answered by the flight, at the height the HUD shows', () => {
    const page = (st) => { const d = document.createElement('div'); d.innerHTML = renderTool(ID, { moonMission: st }); return d; };
    const briefing = page({ missionPhase: 0 });
    expect(briefing.querySelectorAll('[data-moonmission-predict="launch_maxq"] [data-moonmission-predict-option]').length, 'asked before launch').toBe(3);
    const profile = P.launchProfile();
    const count = Math.ceil((5 + (profile.events.maxQ.time + 20) / 30) * 60) + 2;
    const { frames } = run({ missionPhase: 1 }, (p) => !!p['data-launch-canvas'], count);
    const call = frames.findIndex((f) => f.text.some((t) => /^MAX Q/.test(t.s)));
    expect(call, 'a MAX Q call').toBeGreaterThan(0);
    const rec = frames[call].mm.launchMaxQ;
    expect(rec, 'the launch reports it').toBeTruthy();
    expect(frames[call - 1].mm.launchMaxQ, 'not before the call').toBeFalsy();
    const callTime = Number(frames[call].dataset.launchTime);
    expect(callTime, 'the event is observed before revealing the answer').toBeGreaterThanOrEqual(profile.events.maxQ.time - 1e-6);
    expect(callTime - profile.events.maxQ.time).toBeLessThanOrEqual(0.51);
    expect(rec.altKm, 'the record stores the true pressure peak, not the first falling sample').toBeCloseTo(profile.events.maxQ.altitude / 1000, 1);
    expect(rec.velMs, 'Max Q uses air-relative speed').toBeCloseTo(profile.events.maxQ.airSpeed, 0);
    const card = page({ missionPhase: 1, launchMaxQ: rec, predictions: { launch_maxq: 'minute' } }).querySelector('[data-moonmission-predict="launch_maxq"]').textContent;
    expect(card).toMatch(/matched the flight/);
    expect(card).toContain('Max Q on this flight: ' + rec.altKm.toFixed(1) + ' km up');
  }, 60_000);

  it('launch: the air-push gauge uses air-relative speed, and "now" gives way to "passed" after the peak', () => {
    // The banner said "pushing hardest now" for the whole first stage, still at
    // 60 km with the push under 1% of its peak.
    const profile = P.launchProfile();
    const count = Math.ceil((5 + profile.events.stage1.time / 30) * 60) + 2;
    const { frames } = run({ missionPhase: 1 }, (p) => !!p['data-launch-canvas'], count);
    const hud = (f) => {
      return { km: Number(f.dataset.launchAltitude) / 1000, ms: Number(f.dataset.launchAirSpeed) };
    };
    const bar = (f) => { const r = f.rects.find((x) => x.fill === '#fbbf24' && x.h === 8 && x.y === 84); return r ? r.w : null; };
    const peakTick = (f) => { const r = f.rects.find((x) => x.fill === '#ffffff' && x.w === 2 && x.h === 14); return r ? r.x + 1 : null; };
    const stage1 = (f) => f.text.some((t) => t.s === 'STAGE 1/3');
    const flying = frames.map((f, i) => i).filter((i) => stage1(frames[i]) && bar(frames[i]) != null && hud(frames[i]).ms > 0);
    expect(flying.length).toBeGreaterThan(100);
    // Air rotates with Earth: the inertial speed is already about 408 m/s on the
    // pad, while aerodynamic pressure must start from zero air-relative speed.
    // The gauge is half rho times air speed squared, with a 60 kPa full scale.
    flying.forEach((i) => {
      const h = hud(frames[i]);
      expect(Math.abs(bar(frames[i]) - 130 * Math.min(1, P.dynamicPressure(h.km, h.ms) / 60000)), 'frame ' + i).toBeLessThan(2.5);
    });
    // It peaks at the MAX Q call and falls after; the white tick stays at the peak.
    const call = frames.findIndex((f) => f.text.some((t) => /^MAX Q/.test(t.s)));
    const widths = flying.map((i) => bar(frames[i])), top = Math.max(...widths);
    expect(Math.abs(flying[widths.indexOf(top)] - call), 'the bar tops out at the call').toBeLessThanOrEqual(1);
    const late = flying.filter((i) => Number(frames[i].dataset.launchTime) > profile.events.maxQ.time + 20 && Number(frames[i].dataset.launchPressure) < profile.summary.peakQ * 0.6);
    expect(late.length).toBeGreaterThan(20);
    late.forEach((i) => {
      expect(bar(frames[i]), 'falling').toBeLessThan(top * 0.6);
      expect(Math.abs(peakTick(frames[i]) - (500 - 148 + 130 * Math.min(1, profile.summary.peakQ / 60000))), 'the tick holds the physical peak').toBeLessThan(0.01);
    });
    // "now" only right at the peak, then "passed" at the height the card reports.
    const rec = frames[call].mm.launchMaxQ;
    const nowAt = frames.map((f, i) => (f.text.some((t) => /hardest now/.test(t.s)) ? i : -1)).filter((i) => i >= 0);
    expect(nowAt[0]).toBe(call);
    expect(nowAt.length, 'the peak notice lasts briefly, not the rest of the stage').toBeLessThanOrEqual(60);
    late.forEach((i) => {
      const t = frames[i].text.map((x) => x.s);
      expect(t).toContain('MAX Q passed at ' + rec.altKm.toFixed(1) + ' km');
      expect(t).toContain('peak at ' + rec.altKm.toFixed(1) + ' km');
    });
    // Before the peak nothing on the canvas says where it will be.
    frames.slice(0, call).forEach((f) => expect(f.text.some((t) => /^peak at|^MAX Q/.test(t.s))).toBe(false));
  }, 60_000);

  it('launch: the loop paints the sky for the height on the HUD, sinks the horizon by the dip angle, and swells the plume', () => {
    // The sky was three fixed gradients switched on a raw counter: still mid-blue
    // at 160 km, with no horizon at all from 4 km to over 100 km.
    const count = Math.ceil((5 + P.launchProfile().summary.duration / 30) * 60) + 2;
    // jsdom has no 2D raster. Offscreen sky canvases record each image they receive,
    // and drawImage keeps the image a canvas held when it was drawn.
    const raster = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function () {
      const canvas = this;
      return { canvas, createImageData: (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }),
        putImageData: (image) => { canvas.uploaded = { width: image.width, height: image.height, data: image.data.slice() }; } };
    });
    let frames;
    try { ({ frames } = run({ missionPhase: 1 }, (p) => !!p['data-launch-canvas'], count, 1000 / 60, undefined, { canvas: true })); }
    finally { raster.mockRestore(); }
    const hudKm = (f) => Number(f.dataset.launchAltitude) / 1000;
    // Find a tangent by bisecting the independent ray/sphere discriminant.
    // The default test canvas is 500 x 400, with eye level at 0.6 H.
    const tangentY = (km, x) => {
      if (km <= 0) return 240;
      const distance = 1 + km / 6371, focal = 200 * Math.sqrt(3);
      const dx = (x - 250) / focal;
      let above = 240, below = 2000;
      for (let j = 0; j < 60; j++) {
        const middle = (above + below) / 2, dy = -(middle - 240) / focal;
        const a = dx * dx + dy * dy + 1, b = 2 * distance * dy;
        const discriminant = b * b - 4 * a * (distance * distance - 1);
        if (discriminant < 0) above = middle; else below = middle;
      }
      return (above + below) / 2;
    };
    const flying = frames.filter((f) => f.text.some((t) => t.s === 'ALTITUDE'));
    expect(flying.length).toBeGreaterThan(300);
    let checked = 0;
    flying.forEach((f, i) => {
      if (i % 20) return;
      // The sky is the spherical-atmosphere raster for the HUD height, drawn over the
      // whole canvas. Compare what is composited (color x opacity, and opacity) for
      // every pixel: exact above the reuse ceiling, within 3 levels of a fresh build
      // where a held raster may be shown. One wrong unit (km for m) moves them all.
      const km = hudKm(f);
      const sky = f.images.find((im) => im.x === 0 && im.y === 0 && im.uploaded);
      expect(sky, km + ' km: a sky').toBeTruthy();
      const want = P.launchAtmosphereGeometry(km * 1000, sky.w, sky.h, Number(f.dataset.launchDetail));
      expect([sky.uploaded.width, sky.uploaded.height], km + ' km sky raster size').toEqual([want.columns, want.rows]);
      const shown = sky.uploaded.data, composited = (p, k, c) => c === 3 ? p[k + 3] : p[k + c] * p[k + 3] / 255;
      let worst = 0;
      for (let k = 0; k < want.pixels.length; k += 4) for (let c = 0; c < 4; c++) worst = Math.max(worst, Math.abs(composited(shown, k, c) - composited(want.pixels, k, c)));
      if (km * 1000 >= P.launchSkyReuseTop) expect(worst, km + ' km sky pixels').toBe(0);
      else expect(worst, km + ' km sky within 3 levels').toBeLessThanOrEqual(3);
      // Overhead air: opaque blue low down, nearly clear (space shows) by 50 km.
      const zenithAlpha = sky.uploaded.data[(sky.uploaded.width >> 1) * 4 + 3] / 255;
      if (km < 5) expect(zenithAlpha, km + ' km zenith').toBeGreaterThan(0.9);
      if (km > 50) expect(zenithAlpha, km + ' km zenith').toBeLessThan(0.1);
      // The ground follows tangent rays at the center and padded right edge.
      // A huge decorative circle cannot supply the correct camera projection.
      expect(f.arcs.some((a) => a.r > 1000), km + ' km: no giant Earth circle').toBe(false);
      for (const x of [250, 520]) {
        const expected = tangentY(km, x);
        const error = f.lines.filter((point) => Math.abs(point[0] - x) < 1e-8)
          .reduce((best, point) => Math.min(best, Math.abs(point[1] - expected)), Infinity);
        expect(error, km + ' km horizon at x=' + x).toBeLessThan(2);
      }
      // The Vehicle Assembly Building is on the pad view, not seen from 6 km up.
      const vab = f.rects.some((r) => r.fill === '#d6d3ce');
      if (km > 6.5) expect(vab, km + ' km: no VAB').toBe(false);
      checked++;
    });
    expect(checked).toBeGreaterThan(15);
    expect(frames[0].rects.some((r) => r.fill === '#d6d3ce'), 'the VAB stands on the horizon at the pad').toBe(true);
    // The outer F-1 jet uses the physical sample's ambient pressure and per-engine
    // thrust. Center-engine cutoff changes the projected center column only.
    const plumeProfile = P.launchProfile();
    const plume = flying.filter((f) => f.text.some((t) => t.s === 'STAGE 1/3'))
      .map((f) => ({ sample: P.launchSample(plumeProfile, Number(f.dataset.launchTime)),
        g: f.grads.find((g) => /^rgba\(255,120,0,/.test(g.stops[0])) })).filter((x) => x.g);
    expect(plume.length).toBeGreaterThan(80);
    const alpha = (g) => Number(g.stops[0].split(',')[3].replace(')', ''));
    plume.forEach(({ sample, g }) => {
      const ambient = Math.max(0, Math.min(1, sample.pressure / 101325));
      const expansion = 1 + 2.5 * (1 - Math.sqrt(ambient));
      const perEnginePower = (sample.thrust / sample.engineCount) / (P.launch.stages[0].vacuumThrust / 5);
      expect(Math.abs(alpha(g) - 0.46 * perEnginePower / Math.sqrt(expansion)), sample.time + ' s plume').toBeLessThan(1e-9);
    });
    expect(alpha(plume[0].g) - alpha(plume[plume.length - 1].g), 'the outer jet thins as ambient pressure falls').toBeGreaterThan(0.1);
  }, 120_000);

  it('launch: on a narrow canvas the Mach / Max Q banner sits clear of both HUD boxes', () => {
    for (const width of [300, 500]) {
      const time = P.launchProfile().events.maxQ.time + 20;
      const state = { missionPhase: 1, animPaused: true, launchRun: { version: 1, time, recorded: false } };
      const { frames } = run(state, (p) => !!p['data-launch-canvas'], 1, 1000 / 60, width);
      const f = frames.find((x) => x.text.some((t) => /^MAX Q passed/.test(t.s)));
      expect(f, width + 'px: the banner is up').toBeTruthy();
      // Panels are the dark translucent backings that hold the telemetry readouts:
      // two corner boxes on a wide canvas, one strip along the bottom on a phone.
      const holds = (r, t) => t.x >= r.x && t.x <= r.x + r.w && t.y >= r.y && t.y <= r.y + r.h;
      const backing = (r) => { const m = /^rgba\(\d+,\d+,\d+,([\d.]+)\)$/.exec(String(r.fill)); return !!m && Number(m[1]) >= 0.5; };
      const bannerText = f.text.find((t) => /^MAX Q passed/.test(t.s));
      const banner = f.rects.find((r) => backing(r) && holds(r, bannerText));
      expect(banner, width + 'px: the banner has a backing').toBeTruthy();
      const readouts = f.text.filter((t) => /^(ALTITUDE|VELOCITY|STAGE|PITCH|G-FORCE|AIR PUSH)/.test(t.s));
      expect(readouts.length, width + 'px: telemetry is drawn').toBeGreaterThanOrEqual(5);
      const boxes = f.rects.filter((r) => r !== banner && backing(r) && readouts.some((t) => holds(r, t)));
      readouts.forEach((t) => expect(boxes.some((b) => holds(b, t)), width + 'px: ' + t.s + ' sits on a panel').toBe(true));
      boxes.forEach((b) => {
        const apart = banner.y >= b.y + b.h || b.y >= banner.y + banner.h || banner.x >= b.x + b.w || b.x >= banner.x + banner.w;
        expect(apart, width + 'px: banner ' + JSON.stringify(banner) + ' vs box ' + JSON.stringify(b)).toBe(true);
      });
    }
  }, 60_000);

  it('launch: a climb painted at 30 fps drops to half-detail sky and ground at the first check; 60 fps keeps full detail', () => {
    const raster = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function () {
      const canvas = this;
      return { canvas, createImageData: (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }),
        putImageData: (image) => { canvas.uploaded = { width: image.width, height: image.height, data: image.data.slice() }; } };
    });
    try {
      const launchCanvas = (p) => !!p['data-launch-canvas'];
      // 60 fps first: a slow launch makes later launches in the session start at half detail.
      const fast = run({ missionPhase: 1 }, launchCanvas, 5 * 60 + 60, 1000 / 60, undefined, { canvas: true }).frames;
      expect(fast.filter((f) => Number(f.dataset.launchTime) > 0).length, '60 fps climbing frames').toBeGreaterThan(50);
      expect(fast.every((f) => f.dataset.launchDetail === '1'), '60 fps stays at full detail').toBe(true);
      const slow = run({ missionPhase: 1 }, launchCanvas, 5 * 30 + 45, 1000 / 30, undefined, { canvas: true }).frames;
      const liftoff = slow.findIndex((f) => Number(f.dataset.launchTime) > 0);
      const switched = slow.findIndex((f) => f.dataset.launchDetail === '0.5');
      expect(liftoff, 'lifted off').toBeGreaterThan(0);
      expect(switched - liftoff, 'switches after 30 climbing frames, not before').toBeGreaterThanOrEqual(29);
      expect(slow.slice(switched).every((f) => f.dataset.launchDetail === '0.5'), 'stays at half detail').toBe(true);
      const last = slow[slow.length - 1], sky = last.images.find((im) => im.x === 0 && im.y === 0 && im.uploaded);
      const want = P.launchAtmosphereGeometry(Number(last.dataset.launchAltitude), sky.w, sky.h, 0.5);
      expect([sky.uploaded.width, sky.uploaded.height], 'half-detail sky raster').toEqual([want.columns, want.rows]);
    } finally { raster.mockRestore(); }
  }, 120_000);

  it('launch: the cloud layer takes on the horizon haze, farther clouds more than near ones', () => {
    const time = 20, state = { missionPhase: 1, animPaused: true, launchRun: { version: 1, time, recorded: false } };
    const frame = run(state, (p) => !!p['data-launch-canvas'], 2).frames[1];
    const body = frame.grads.filter((g) => g.stops.length === 4 && g.stops.every((c) => /,0\.98\)$/.test(c)));
    expect(body.length, 'clouds on screen').toBeGreaterThanOrEqual(3);
    const limb = P.skyAt(Number(frame.dataset.launchAltitude) / 1000).limb.match(/\d+/g).map(Number);
    const lit = body.map((g) => g.stops[0].match(/[\d.]+/g).map(Number));
    expect(new Set(lit.map((c) => c.join())).size, 'clouds at different distances differ').toBeGreaterThan(1);
    // Each lit side lies between the original white and the horizon haze, channel by channel.
    lit.forEach((c) => [255, 253, 244].forEach((white, k) => {
      expect(c[k]).toBeGreaterThanOrEqual(Math.min(white, limb[k])); expect(c[k]).toBeLessThanOrEqual(Math.max(white, limb[k]));
    }));
  }, 60_000);

  it('Fly Another Mission clears what revealed the coast and launch cards', () => {
    // Reset only needs a valid compact save. Reintegrating the entire launch here
    // adds cost without testing any further reset behavior.
    const result = { version: 1, outcome: 'orbit', duration: 648.4, cutoffAltitude: 185000, cutoffSpeed: 7800,
      perigee: 180000, apogee: 190000, eccentricity: 0.0008, period: 5300,
      peakG: 4, peakQ: 35000, propellantRemaining: 74000 };
    const store = newStore({ moonMission: { missionPhase: 10, lunarSamples: [], coastSlowest: { v: 1.13, toMoonKm: 38376 }, launchMaxQ: { altKm: 10.9, velMs: 539 }, launchRun: { version: 1, time: result.duration, recorded: true }, launchResult: result, predictions: { coast_speed: 'dip' } } });
    const tree = window.StemLab._registry[ID].render(makeCtx({ toolData: store.toolData }, store));
    const btns = [];
    const walk = (n) => { if (n == null || typeof n !== 'object') return; if (Array.isArray(n)) { n.forEach(walk); return; } if (n.type === 'button') btns.push(n.props); walk(n.props && n.props.children); };
    walk(tree);
    const again = btns.find((b) => /Reset and start a new Moon mission/.test(String(b.title || '')));
    expect(again, 'Fly Another Mission').toBeTruthy();
    again.onClick();
    const mm = store.toolData.moonMission;
    expect(mm.coastSlowest, 'coast record cleared').toBeNull();
    expect(mm.launchMaxQ, 'launch record cleared').toBeNull();
    expect(mm.launchRun, 'launch playback clock cleared').toBeNull();
    expect(mm.launchResult, 'insertion result cleared').toBeNull();
    expect(mm.predictions).toBeNull();
  });

  it('splashes down in the water, not above it, and is righted after capsizing', () => {
    const HR = 300;
    const pose = (t) => P.splashPose(t, HR);
    // The body runs from 10.5 px above its centre (apex) to 10 px below (heat shield).
    expect(pose(560).capsuleY + 10, 'still in the air 40 steps out').toBeLessThan(pose(560).waterY);
    const splash = pose(601);
    expect(splash.afloat).toBe(true);
    expect(splash.capsuleY + 10, 'heat shield in the water at splashdown').toBeGreaterThan(splash.waterY);
    expect(splash.capsuleY - 10.5, 'apex above the water at splashdown').toBeLessThan(splash.waterY);
    expect(splash.oceanTop, 'the sea is up to the waterline by then').toBeLessThanOrEqual(splash.waterY + 1e-9);
    for (let t = 361; t <= 600; t++) expect(pose(t).capsuleY, 'descends steadily').toBeGreaterThanOrEqual(pose(t - 1).capsuleY);
    expect(Math.abs(pose(700).angle - Math.PI), 'Stable 2: nose down').toBeLessThan(0.01);
    expect(pose(750).bags, 'bags full before it rolls back').toBeGreaterThan(0.99);
    expect(Math.abs(pose(860).angle), 'Stable 1: upright again').toBeLessThan(0.01);
  });

  it('trans-Earth crew window follows measured distance and the fixed Sun preset', () => {
    const p = P.returnProfile(), teiCanvas = props => props['data-teicoast-canvas'] === 'true';
    for (const fraction of [0, 0.5, 0.9, 1]) {
      const { frames } = run({ missionPhase: 8, animPaused: true,
        returnRun: { version: 1, angle: -6.5, time: fraction * p.summary.duration, recorded: false } }, teiCanvas, 2);
      const frame = frames[1], view = P.returnView(Number(frame.dataset.returnAltitude));
      const text = frame.text.map(item => item.s).join(' ');
      // The percentage under the fixed Sun preset is Earth's lit phase from the craft.
      const phase = /Fixed Sun preset\D*([\d.]+)%/.exec(text);
      expect(phase, 'Earth phase under the fixed Sun preset').toBeTruthy();
      expect(phase[1]).toBe((view.lit * 100).toFixed(1));
      expect(text).toContain((2 * view.angRadiusDeg).toFixed(2) + '°');
    }
  });

  it('entry: the compatibility helper samples physical heating and motion without forcing a saved outcome', () => {
    const profile = P.entryProfile(-6.5), drogue = profile.events.drogue;
    for (const tick of [0, 60, 150, 250, 360]) {
      const legacy = P.entryState(tick, 'nominal', -6.5);
      const physical = P.entrySample(profile, tick / 360 * drogue.time);
      expect(legacy.h).toBeCloseTo(physical.altitude / 1000, 9);
      expect(legacy.gamma).toBeCloseTo(-physical.gamma * 180 / Math.PI, 9);
      expect(legacy.speed).toBe(physical.speed);
      expect(legacy.heatFlux).toBe(physical.heatFlux);
      expect(legacy.tempC, 'no unsupported heat-shield temperature prediction').toBeUndefined();
      expect(P.entryState(tick, 'skip', -6.5), 'a stale saved label cannot change the trajectory').toEqual(legacy);
    }
    expect(P.entryState(0, 'nominal', -5.8).gamma).toBeCloseTo(5.8, 5);
    const skip = P.entryState(360, 'nominal', -4.5);
    expect(skip.stage).toBe('skip');
    expect(skip.gamma, 'positive physical gamma means climbing out').toBeLessThan(0);
    expect(skip.h).toBe(P.entry.interfaceAltitude / 1000);
    const steep = P.entryProfile(-8.5);
    expect(steep.summary.peakHeatFlux).toBeGreaterThan(profile.summary.peakHeatFlux);
    expect(steep.summary.peakHeatTime).toBeLessThan(profile.summary.peakHeatTime);
  });

  it('entry: the canvas heat flux, shield-first attitude and chute timing follow its physical playhead', () => {
    const profile = P.entryProfile(-6.5), dt = 1000 / 60;
    const { frames } = run({ missionPhase: 9 }, reentryCanvas, Math.ceil(profile.events.drogue.time / 30 * 60) + 5, dt);
    let matched = 0;
    for (const frame of frames) {
      const seconds = Number(frame.dataset.entryTime), physical = P.entrySample(profile, seconds);
      if (physical.stage !== 'entry') continue;
      const flux = frame.text.find((text) => /^\d+\.\d{2} MW\/m²$/.test(text.s));
      expect(flux, seconds + ' s: flux readout').toBeTruthy();
      expect(Math.abs(parseFloat(flux.s) - physical.heatFlux / 1e6)).toBeLessThanOrEqual(0.0051);
      expect(frame.rots.some((angle) => Math.abs(angle - (Math.PI / 2 + physical.gamma)) < 0.0001),
        seconds + ' s: shield faces the relative flow').toBe(true);
      matched++;
    }
    expect(matched).toBeGreaterThan(800);
    const firstDrogue = frames.find((frame) => frame.mm.reentryStatus === 2);
    expect(firstDrogue, 'drogues become visible at the model deployment event').toBeTruthy();
    expect(Number(firstDrogue.dataset.entryTime)).toBeGreaterThanOrEqual(profile.events.drogue.time);
    expect(Number(firstDrogue.dataset.entryTime) - profile.events.drogue.time).toBeLessThanOrEqual(30 * dt / 1000 + 0.001);
  }, 60_000);

  it('entry: 30x playback advances in real time at different frame rates and preserves a paused playhead', () => {
    const finalTimes = [];
    for (const fps of [20, 60, 120]) {
      const { frames } = run({ missionPhase: 9 }, reentryCanvas, fps * 5 + 2, 1000 / fps);
      expect(Number(frames[0].dataset.entryTime)).toBe(0);
      const time = Number(frames.at(-1).dataset.entryTime);
      expect(Math.abs(time - 150)).toBeLessThanOrEqual(30 / fps + 0.001);
      expect(Math.abs(frames.at(-1).mm.entryRun.time - time), '4 Hz persistence stays close to the visible playhead').toBeLessThanOrEqual(7.5 + 30 / fps);
      finalTimes.push(time);
    }
    expect(Math.max(...finalTimes) - Math.min(...finalTimes)).toBeLessThanOrEqual(1.5);
    const paused = run({ missionPhase: 9, animPaused: true,
      entryRun: { version: 1, angle: -6.5, time: 123, recovery: 0, recorded: false } }, reentryCanvas, 20);
    expect(paused.stopped, 'paused view remains available for resize and review').toBe(false);
    for (const frame of paused.frames) expect(Number(frame.dataset.entryTime)).toBe(123);
  }, 60_000);

  it('entry: splashdown follows the model duration, then recovery finishes while repaint stays available', () => {
    const profile = P.entryProfile(-6.5), fps = 30, dt = 1000 / fps;
    const order = ['Splashdown in the Pacific.', 'Stable 2:', 'Three uprighting bags', 'Stable 1:', 'Recovery swimmers'];
    const { frames, stopped } = run({ missionPhase: 9 }, reentryCanvas, Math.ceil((profile.summary.duration / 30 + 12) * fps), dt);
    expect(stopped, 'the finished view still responds to resize and timeline review').toBe(false);
    const first = order.map((caption) => frames.findIndex((frame) => frame.text.some((text) => text.s.includes(caption))));
    first.forEach((index, i) => expect(index, 'never showed ' + order[i]).toBeGreaterThan(0));
    for (let i = 1; i < first.length; i++) expect(first[i], order[i] + ' follows ' + order[i - 1]).toBeGreaterThan(first[i - 1]);
    const splashIndex = frames.findIndex((frame) => frame.mm.reentryStatus === 4);
    expect(Math.abs(splashIndex * dt / 1000 - profile.summary.duration / 30)).toBeLessThanOrEqual(2 / fps + 0.001);
    for (const frame of frames.slice(splashIndex)) {
      expect(Number(frame.dataset.entryTime)).toBeCloseTo(profile.summary.duration, 3);
      expect(frame.mm.entryOutcome.terminal).toBe('splash');
      expect(frame.mm.entryOutcome.completed).toBe(true);
    }
    expect(frames.at(-1).mm.entryRun.recovery).toBeGreaterThanOrEqual(580 / 60 - 0.01);
  }, 60_000);

});

describe('one scope, many models', () => {
  it('the trans-Earth coast keeps its calibrated start speed separate from the outbound model', () => {
    // The trans-lunar model once re-declared MM_R0 and MM_V0 in the same module scope;
    // the return coast then read 6,712 km and 10.84 km/s at call time. Its entry speed
    // came out within 0.1% by coincidence, so only the start gives it away.
    const initialSpeed = Math.sqrt(11030 ** 2 - 2 * P.entry.mu * (1 / (P.entry.radius + P.entry.interfaceAltitude) - 1 / 384400000)) / 1000;
    expect(P.returnCoast(0).speedKmh).toBeCloseTo(initialSpeed * 3600, 7);
  });

  it('declares no variable twice in one function scope', () => {
    // A second `var` of the same name in the same scope silently overwrites the first
    // for everything that reads it later, which is how the clash above happened.
    const dupsIn = (src) => {
      const ast = acorn.parse(src, { ecmaVersion: 2020, locations: true });
      const dups = [];
      let scopes = 0;
      const scan = (fn, label) => {
        scopes++;
        const seen = new Map();
        const walk = (n) => {
          if (Array.isArray(n)) { n.forEach(walk); return; }
          if (!n || typeof n.type !== 'string') return;
          if (n !== fn && /Function/.test(n.type)) { scan(n, (n.id && n.id.name) || 'function@' + n.loc.start.line); return; }
          if (n.type === 'VariableDeclaration' && n.kind === 'var') {
            n.declarations.forEach((d) => { if (d.id.type === 'Identifier') seen.set(d.id.name, (seen.get(d.id.name) || []).concat(d.loc.start.line)); });
          }
          for (const k of Object.keys(n)) if (k !== 'loc') walk(n[k]);
        };
        walk(fn.body);
        seen.forEach((lines, name) => { if (lines.length > 1) dups.push(label + ': ' + name + ' at lines ' + lines.join(', ')); });
      };
      scan(ast, 'top level');
      return { dups, scopes };
    };
    // The scan must be able to fail: an early version read nothing and reported clean.
    expect(dupsIn('(function(){ var a = 1; function g(){ var b; } var a = 2; })();').dups).toEqual(['function@1: a at lines 1, 1']);
    const tool = dupsIn(readFileSync(FILE, 'utf8'));
    expect(tool.scopes, 'function scopes scanned in the tool').toBeGreaterThan(200);
    expect(tool.dups).toEqual([]);
  }, 30_000);   // parses the complete mission source; allow for concurrent browser QA
});

describe('canvas text alternatives', () => {
  it('describe what is drawn now, and never state an answer a prediction is still waiting for', () => {
    // A blind student hears only this. The labels had fallen behind the pictures
    // (the ascent one still said "over 60 kilometers"), and a label is also the
    // easiest place for a prediction's answer to leak.
    const tree = (phase) => window.StemLab._registry[ID].render(makeCtx({ toolData: newStore({ moonMission: { missionPhase: phase } }).toolData }, newStore({ moonMission: { missionPhase: phase } })));
    const label = (phase) => {
      const found = [];
      const walk = (n) => {
        if (n == null || typeof n !== 'object') return;
        if (Array.isArray(n)) { n.forEach(walk); return; }
        if (n.type === 'canvas' && n.props && n.props['aria-label']) found.push(String(n.props['aria-label']));
        walk(n.props && n.props.children);
      };
      walk(tree(phase));
      return found.join(' | ');
    };
    const must = {
      1: [/real proportions/, /Mach 1/, /Max Q/, /stages each drop away/],
      2: [/shadow/, /sunrises/, /S-IVB/, /gravity toward Earth/, /engine stays off/],
      3: [/moving Moon/, /Earth-centered/, /Moon-relative/, /engine status/],
      4: [/Near-side lunar atlas/, /Tranquility Base/, /Apollo landing sites/, /sunrise/, /measured spacecraft path/, /geometric radio contact/],
      7: [/computed altitude/, /downrange/, /engine burn/, /insertion orbit/, /Measurements are listed/],
      8: [/Measured curved Earth-return trajectory/, /velocity arrow/, /Service Module separates/],
      9: [/just before sunrise/, /uprighting bags/, /flotation collar/],
    };
    Object.entries(must).forEach(([phase, pats]) => {
      const l = label(Number(phase));
      expect(l, 'phase ' + phase + ' has a canvas label').not.toBe('');
      pats.forEach((re) => expect(l, 'phase ' + phase).toMatch(re));
    });
    // Open predictions: TLI (fire on the far side), coast (slows then speeds up),
    // rendezvous (a lower orbit is faster).
    expect(label(1)).not.toMatch(/then Max Q|minute|still thick|rises and falls|rising and falling/i);
    expect(label(2)).not.toMatch(/far side|opposite/i);
    expect(label(3)).not.toMatch(/slow|speeds? up|a tenth/i);
    expect(label(7)).not.toMatch(/faster|lower orbit|below Columbia/i);
    expect(label(7)).not.toMatch(/60 kilometers/);
  });
});
