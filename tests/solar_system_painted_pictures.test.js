// The mini labs' painted pictures: the science they show, and the promises a screenshot cannot prove.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const PATHS = process.env.SOLAR_SOURCE ? [process.env.SOLAR_SOURCE] : [
  'stem_lab/stem_tool_solarsystem.js',
  'desktop/web-app/public/stem_lab/stem_tool_solarsystem.js',
];
const PAINTED = ['aurora', 'black-hole', 'impact', 'moon-phase', 'craters', 'cepheid', 'landing', 'debris-earth', 'defended-earth', 'saturn-hexagon', 'light-walk', 'local-group', 'tuning-fork', 'world-aurora', 'built-planet', 'old-light', 'big-bang', 'eclipse'];

// Enough of a 2D canvas to run every painter and see the pixels it writes.
function fakeCanvas(w, h) {
  const data = new Uint8ClampedArray(w * h * 4); let bad = 0;
  const check = (...n) => { if (n.some((v) => typeof v === 'number' && !Number.isFinite(v))) bad++; };
  const gradient = () => ({ addColorStop: (at) => { if (!(at >= 0 && at <= 1)) bad++; } });
  const ctx = new Proxy({
    createImageData: (iw, ih) => ({ width: iw, height: ih, data: new Uint8ClampedArray(iw * ih * 4) }),
    getImageData: (x, y, iw, ih) => { const out = new Uint8ClampedArray(iw * ih * 4); for (let j = 0; j < ih; j++) for (let i = 0; i < iw * 4; i++) out[j * iw * 4 + i] = data[(y + j) * w * 4 + x * 4 + i]; return { width: iw, height: ih, data: out }; },
    putImageData: (image, x, y, dx = 0, dy = 0, dw = image.width, dh = image.height) => { check(x, y, dx, dy, dw, dh); for (let j = dy; j < dy + dh; j++) for (let i = dx * 4; i < (dx + dw) * 4; i++) data[(y + j) * w * 4 + x * 4 + i] = image.data[j * image.width * 4 + i]; },
    createLinearGradient: (...n) => { check(...n); return gradient(); }, createRadialGradient: (...n) => { check(...n); return gradient(); },
  }, { get: (t, k) => (k in t ? t[k] : (...n) => check(...n)), set: (t, k, v) => { check(v); t[k] = v; return true; } });
  return { ctx, data, bad: () => bad, at: (x, y) => [...data.slice((y * w + x) * 4, (y * w + x) * 4 + 3)] };
}

describe.each(PATHS)('painted pictures: %s', (path) => {
  const source = readFileSync(path, 'utf8');
  const start = source.indexOf('// ── Painted pictures for the mini labs ──'), end = source.indexOf('function solarDivePressure(depth) {', start);
  const relief = source.slice(source.indexOf('function solarEarthRelief() {'), source.indexOf('function solarPaintEarthEquirect('));
  const sheets = []; // canvases the painters make for themselves
  // Paint in one go: no timers in a test.
  const paint = new Function('setTimeout', 'document', relief + source.slice(start, end)
    + ';solarReliefSource = solarEarthRelief;return { solarPaintInterior, solarPaintDescent, solarProbeLimitAt, solarPressureFeel, solarHeatFeel, solarPaintExpedition, SOLAR_EXPEDITIONS, solarPicture, solarPaintWorlds, solarPaintImpact, solarPaintCraters, solarPaintLanding, solarPaintHexagon, solarPaintGalaxies, solarBuilderSkin, solarGrowLabels, solarPaintBigBang, solarBangStretch, solarPaintLunarEclipse, solarShadowMiss };')((f) => f(), { createElement: () => { const sheet = fakeCanvas(200, 130); sheets.push(sheet); return { setAttribute() {}, getContext: () => sheet.ctx }; } });
  const show = (state) => renderTool('solarSystem', { solarSystem: { tutorialDismissed: true, selectedPlanet: 'Earth', ...state } });
  beforeEach(() => {
    resetStemLab(); loadTool(path, 'solarSystem');
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} })));
  });
  afterEach(() => { vi.unstubAllGlobals(); });

  it('hides every painting from screen readers and keeps the words in the drawing', () => {
    const html = show({ showAurora: true, showBlackHole: true, showImpact: true, showMoonPhase: true, showCrater: true, showPVar: true, showLander: true, showJunk: true, showDefender: true, showHex: true, showLY: true, showLG: true, showGT: true, showAuSS: true, showCustomBuilder: true, showCMB: true });
    const found = [...html.matchAll(/<canvas[^>]*data-solar-picture="([^"]+)"[^>]*>/g)];
    for (const [tag] of found) expect(tag).toContain('aria-hidden="true"');
    expect(found.length).toBeGreaterThan(9);
    for (const [, id] of found) if (!id.startsWith('trip-')) expect(PAINTED.concat('hexagon-earth')).toContain(id);
  });

  it('digs a crater only when the rock reaches the ground', () => {
    const burst = show({ showImpact: true, impSize: 20, impComp: 'stony' }), iron = show({ showImpact: true, impSize: 50, impComp: 'iron' });
    expect(burst).toContain('data-imp-picture="airburst"'); expect(burst).toContain('No crater: it breaks up in the air'); expect(burst).not.toMatch(/Crater: [\d.]+ km/);
    expect(iron).toContain('data-imp-picture="crater"'); expect(iron).toMatch(/Crater: [\d.]+ km wide/);
    expect(show({ showImpact: true, impSize: 0.5, impComp: 'stony' })).toContain('data-imp-picture="meteor"');
  });

  it('brightens a Cepheid quickly and fades it slowly, and is not largest when brightest', () => {
    const html = show({ showPVar: true, pvPer: 10, pvT: 0 });
    const curves = [...html.matchAll(/<polyline[^>]*points="([^"]+)"/g)].map((m) => m[1].split(' ').map((p) => p.split(',').map(Number))).filter((c) => c.length === 61);
    expect(curves).toHaveLength(2);
    const size = curves[0].map((p) => p[1]), light = curves[1].map((p) => p[1]); // smaller y is higher on the graph
    const brightest = light.indexOf(Math.min(...light)), faintest = light.indexOf(Math.max(...light)), largest = size.indexOf(Math.min(...size));
    const rise = (brightest - faintest + 60) % 60;
    expect(rise).toBeLessThan(22); expect(largest).toBeGreaterThan(brightest + 10);
  });

  it('paints every world, impact, landscape and galaxy without a bad number', () => {
    const live = () => true, runs = [];
    for (const kind of ['earth', 'moon', 'mars', 'jupiter', 'pluto', 'saturn', 'uranus']) runs.push((c) => paint.solarPaintWorlds(c, 80, 64, [{ kind, x: 200, y: 160, r: 120, air: kind === 'earth' }], 12));
    for (const mode of ['meteor', 'airburst', 'crater']) runs.push((c) => paint.solarPaintImpact(c, 80, 64, { mode, reach: 80, power: 0.6 }, live));
    for (const terrain of ['maria', 'highlands', 'mars', 'europa']) runs.push((c) => paint.solarPaintCraters(c, 80, 64, { terrain, craters: [{ id: 1, x: 200, y: 160, r: 60 }] }, live));
    for (const world of ['moon', 'europa', 'titan', 'mars', 'mercury']) runs.push((c) => paint.solarPaintLanding(c, 80, 64, { world, top: 54 }, live));
    for (const sides of [4, 5, 6, 7]) runs.push((c) => paint.solarPaintHexagon(c, 80, 64, { sides, season: 'summer', turn: 0 }, live));
    for (const kind of ['elliptical', 'smooth', 'spiral', 'barred', 'irregular', 'dwarf', 'burst']) runs.push((c) => paint.solarPaintGalaxies(c, 80, 64, [{ x: 200, y: 160, r: 100, kind, flat: 0.7, lean: 0.4, tight: 3, bulge: 0.2 }], 12));
    for (const surface of ['rock', 'ice', 'water', 'vegetation']) for (const atmo of ['none', 'co2', 'methane']) runs.push((c) => paint.solarPaintWorlds(c, 80, 64, [{ skin: paint.solarBuilderSkin({ surface, atmo, life: true }), x: 200, y: 160, r: 120, air: atmo !== 'none' }], 12));
    for (const offset of [-30, -6, 0, 2, 9, 30]) runs.push((c) => paint.solarPaintLunarEclipse(c, 80, 64, { offset }));
    for (const run of runs) { const canvas = fakeCanvas(80, 64); run(canvas.ctx); expect(canvas.bad()).toBe(0); expect(Math.max(...canvas.data.filter((_, i) => i % 4 < 3))).toBeGreaterThan(60); }
  });

  it('hands the coastline grid to the painters, and survives a picture that fails', () => {
    expect(source.indexOf('solarReliefSource = solarEarthRelief;')).toBeGreaterThan(source.indexOf('render: function(ctx) {'));
    expect(source.slice(start, end)).not.toContain('solarEarthRelief(');
    const canvas = fakeCanvas(80, 64); const seen = new Set();
    paint.solarPaintWorlds(canvas.ctx, 80, 64, [{ kind: 'earth', x: 200, y: 160, r: 150, light: [0, 0, 1] }], 0);
    for (let x = 14; x < 66; x += 2) { const [r, , b] = canvas.at(x, 40); seen.add(b > r * 1.6 ? 'sea' : r > b ? 'land' : 'cloud'); }
    expect([...seen]).toEqual(expect.arrayContaining(['sea']));
    const host = document.createElement('canvas'); host.getContext = () => ({ createImageData() {}, createRadialGradient() {} });
    const quiet = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(() => paint.solarPicture({ createElement: (_, props) => props }, 'x', 'y', 4, 4, () => { throw new Error('no'); }).ref(host)).not.toThrow();
    expect(quiet).toHaveBeenCalled(); quiet.mockRestore();
  });

  it('stretches space without a centre, and keeps the lunar eclipse in step with its caption', () => {
    for (let t = 1; t <= 10; t++) expect(paint.solarBangStretch(t)).toBeGreaterThan(paint.solarBangStretch(t - 1));
    // Hot space glows from corner to corner; it is not a ball in the middle. After the fog clears it goes dark.
    const glow = (time) => { const canvas = fakeCanvas(80, 64); sheets.length = 0; paint.solarPaintBigBang(canvas.ctx, 80, 64, { time }); expect(canvas.bad() + sheets[0].bad()).toBe(0); const red = (x0, y0) => { let sum = 0; for (let y = 0; y < 20; y++) for (let x = 0; x < 20; x++) sum += sheets[0].at(x0 + x, y0 + y)[0]; return sum / 400; }; return [red(0, 0), red(90, 55), red(180, 110)]; };
    for (const time of [0, 1, 2, 3, 4]) { const spots = glow(time); expect(Math.min(...spots)).toBeGreaterThan(90); expect(Math.max(...spots) / Math.min(...spots)).toBeLessThan(1.35); }
    for (const time of [4.5, 6, 7, 8.5, 10]) glow(time);
    expect(Math.max(...glow(5))).toBeLessThan(70);
    const early = show({ showBigBang: true, bbTime: 3 }), late = show({ showBigBang: true, bbTime: 9 });
    expect(early).toContain('No centre and no edge: the glow filled all of space.'); expect(early).not.toContain('url(#bb)');
    expect(late).toContain('Galaxies ride along and keep their size.');
    // Earth's shadow is 2.65 Moons wide, so the Moon is fully inside only within 0.62 shadow radii and misses it past 1.38.
    expect(Math.abs(paint.solarShadowMiss(2.9))).toBeLessThan(1 - 1 / 2.65); expect(paint.solarShadowMiss(3.6)).toBeGreaterThan(1 - 1 / 2.65);
    expect(paint.solarShadowMiss(11.4)).toBeLessThan(1 + 1 / 2.65); expect(paint.solarShadowMiss(12.6)).toBeGreaterThan(1 + 1 / 2.65); expect(paint.solarShadowMiss(-6)).toBe(-paint.solarShadowMiss(6));
    const total = show({ showEclipse: true, eclipseType: 'lunar', eclipseAlign: 50 });
    expect(total).toContain('From Earth'); expect(total).toContain('TOTAL LUNAR ECLIPSE'); expect(total).not.toContain("fill:'#22c55e'");
  });

  it('explains each pressure and temperature on the way down in everyday terms', () => {
    const feel = paint.solarPressureFeel, heat = paint.solarHeatFeel;
    expect(feel('~0 atm')).toContain('vacuum');
    expect(feel('0.006 atm')).toContain('pressure suit'); // Mars is below the 0.062 atm Armstrong limit
    expect(feel('0.2 atm')).toContain('Everest');
    expect(feel('1 atm')).toContain('sea level');
    expect(feel('90 atm')).toBe('Like being 890 m under the sea on Earth.'); // Venus: 10 m of sea adds 1 atm
    expect(feel('1,000 atm')).toBe('Like being 10 km under the sea on Earth.');
    expect(feel('10,000 atm')).toBe('About 9 times the push in the deepest ocean trench.'); // Mariana Trench: 1,071 atm
    expect(feel('2,000,000 atm')).toBe('More than 1,000 times the push in the deepest ocean trench.');
    expect(heat('-90 to 1500°C')).toContain('too few to warm you');
    expect(heat('-220°C')).toContain('air into liquid'); expect(heat('0°C')).toContain('freezing point'); expect(heat('15°C')).toContain('Mild');
    expect(heat('230°C')).toContain('boil water'); expect(heat('462°C')).toContain('melt lead'); expect(heat('10,000°C')).toContain('surface of the Sun');
  });

  it('stops a falling probe where Galileo lost its signal, and on the ground of rocky worlds', () => {
    const at = (pressures, deep) => paint.solarProbeLimitAt(pressures.map((pressure, i) => ({ pressure, alt: i === pressures.length - 1 ? deep : 100 - i })));
    const jupiter = at(['0.01 atm', '1 atm', '5 atm', '100 atm', '10,000 atm', '2,000,000 atm'], -20000);
    expect(jupiter * 6).toBeGreaterThan(2.5); expect(jupiter * 6).toBeLessThan(3.5); // between the 5 atm and 100 atm layers
    expect(at(['0.001 atm', '1 atm', '90 atm'], 0)).toBeNull();
    const view = show({ selectedPlanet: 'Jupiter', viewTab: 'descent', _descentProbeY: 0.9 });
    expect(view).toContain('data-solar-descent-lost="true"'); expect(view).toContain('Drop the probe');
    expect(show({ selectedPlanet: 'Jupiter', viewTab: 'descent', _descentProbeY: 0.1 })).not.toContain('data-solar-descent-lost');
    expect(show({ selectedPlanet: 'Venus', viewTab: 'descent', _descentProbeY: 1 })).not.toContain('data-solar-descent-lost');
  });

  it('paints every descent and every launch card without a bad number', () => {
    const layers = (n, giant) => Array.from({ length: n }, (_, i) => ({ alt: giant ? 200 - i * 300 : 100 * (n - 1 - i), color: ['#e0c080', '#4080d0', '#1a0a2a', '#b04020', '#60a040', '#ffffff'][i] }));
    for (const [world, count, giant] of [['Venus', 5], ['Earth', 4], ['Mars', 4], ['Jupiter', 6, true], ['Saturn', 5, true], ['Uranus', 5, true], ['Neptune', 5, true]]) {
      const canvas = fakeCanvas(120, 48); let finished = 0;
      paint.solarPaintDescent(canvas.ctx, 120, 48, world, layers(count, giant), () => true, () => finished++);
      expect(canvas.bad(), world).toBe(0); expect(finished, world).toBe(1);
      expect(new Set(canvas.data).size, world).toBeGreaterThan(40);
    }
    expect(paint.SOLAR_EXPEDITIONS).toHaveLength(6);
    for (const trip of paint.SOLAR_EXPEDITIONS) { const canvas = fakeCanvas(114, 60); paint.solarPaintExpedition(canvas.ctx, 114, 60, trip, () => true); expect(canvas.bad(), trip.world).toBe(0); }
    // The cut face of a planet: hottest in the middle, nothing drawn outside the globe.
    const core = fakeCanvas(60, 60); paint.solarPaintInterior(core.ctx, 60, [{ r: 1, color: '#8a7060' }, { r: 0.6, color: '#b0562c' }, { r: 0.3, color: '#d8b04a' }], () => true);
    expect(core.bad()).toBe(0); expect(core.at(0, 0)).toEqual([0, 0, 0]); expect(core.at(30, 30)[0]).toBeGreaterThan(core.at(4, 30)[0]);
    const home = show({ selectedPlanet: null });
    for (const trip of paint.SOLAR_EXPEDITIONS) expect(home).toContain('data-solar-expedition="' + trip.world + '"');
    expect(show({ selectedPlanet: null, mode: 'quiz' })).not.toContain('data-solar-expeditions');
    expect(show({ selectedPlanet: null, orreryMode: true })).not.toContain('data-solar-expeditions'); // they would push the Orrery stage down
  });

  it('lights the side of the Moon that faces the Sun', () => {
    const canvas = fakeCanvas(80, 64), lit = ([r, g, b]) => r + g + b;
    paint.solarPaintWorlds(canvas.ctx, 80, 64, [{ kind: 'moon', x: 200, y: 160, r: 120, light: [1, 0, 0] }], 0);
    expect(lit(canvas.at(58, 32))).toBeGreaterThan(200); expect(lit(canvas.at(22, 32))).toBeLessThan(120);
  });

  it('grows small lettering on narrow screens, but never past the edge or into a neighbour', () => {
    const label = (left, top, width, size, anchor) => ({ style: {}, getAttribute: (k) => (k === 'font-size' ? String(size) : anchor), getBoundingClientRect: () => ({ left, right: left + width, top, bottom: top + 9 }) });
    const alone = label(150, 40, 40, 9, 'middle'), wide = label(4, 80, 322, 9, 'middle'), left = label(20, 120, 60, 9, 'start'), right = label(82, 120, 60, 9, 'start');
    const svg = { viewBox: { baseVal: { width: 400 } }, getBoundingClientRect: () => ({ left: 0, right: 330, top: 0, width: 330 }), querySelectorAll: () => [alone, wide, left, right] };
    paint.solarGrowLabels({ querySelectorAll: () => [svg] });
    expect(parseFloat(alone.style.fontSize) * 330 / 400).toBeCloseTo(11, 0);
    expect(wide.style.fontSize || '').toBe(''); expect(left.style.fontSize || '').toBe('');
    expect(right.style.fontSize).toBeTruthy();
  });

  it('keeps every card label at 12 pixels or more', () => {
    expect(source).toContain('.text-\\\\[0\\\\.5625rem\\\\]){font-size:.75rem');
  });
});
