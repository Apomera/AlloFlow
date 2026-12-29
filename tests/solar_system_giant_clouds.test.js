import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

// The giant-planet flights used to cross flat painted discs, with wrong gas shares and a storm that
// pulled the probe the wrong way. The clouds are now lit heaps, and the numbers are the measured ones.
const PATHS = process.env.SOLAR_SOURCE ? [process.env.SOLAR_SOURCE] : [
  'stem_lab/stem_tool_solarsystem.js',
  'desktop/web-app/public/stem_lab/stem_tool_solarsystem.js',
];
const GIANTS = ['Jupiter', 'Saturn', 'Uranus', 'Neptune'];
const slice = (source, from, to) => { const a = source.indexOf(from), b = source.indexOf(to, a); if (a < 0 || b < 0) throw new Error('missing ' + (a < 0 ? from : to)); return source.slice(a, b); };
const seeded = (seed) => () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
const LIGHT = [0.5, 0.6, 0.62];

for (const path of PATHS) {
  const source = readFileSync(path, 'utf8');
  const kit = new Function(slice(source, 'var SOLAR_CLOUD_WORLDS = {', '// ═══ Solid-world sites ═══') + // eslint-disable-line no-new-func
    '\nreturn { looks: SOLAR_CLOUDSCAPES, air: SOLAR_GIANT_AIR, prompts: SOLAR_CLOUD_LOOKS, plan: solarCloudPlan, puff: solarFillCloudPuff, layer: solarGiantLayer, panel: solarGiantAirPanel, noise: solarCloudNoiseMap };')();

  describe('giant-planet clouds: ' + path, () => {
    it('shows the measured gas shares, which add up to about 100%', () => {
      for (const world of GIANTS) {
        const total = kit.air[world].reduce((sum, gas) => sum + gas[1], 0);
        expect(total, world).toBeGreaterThan(98); expect(total, world).toBeLessThan(102.5);
        expect(kit.air[world].map((gas) => gas[0])).toEqual(['H₂', 'He', 'CH₄']);
      }
      expect(kit.air.Jupiter[1][1]).toBe(10.2); expect(kit.air.Neptune[1][1]).toBe(19);
      const panel = kit.panel('Saturn', 0);
      expect(panel.bars).toContain('96.3%'); expect(panel.note).toContain('ammonia ice');
      expect(kit.panel('Saturn', 3).bars, 'no invented shares for the unmeasured deep').toBe('');
    });
    it('gets hotter and denser on the way down, with a science line for every layer', () => {
      for (const world of GIANTS) {
        const layers = [0, 1, 2, 3, 4].map((n) => kit.layer(world, n));
        const degrees = layers.map((layer) => Number(layer.temp.replace(/[^\d−-]/g, '').replace('−', '-')));
        for (let n = 1; n < 5; n++) expect(degrees[n], world + ' layer ' + n).toBeGreaterThan(degrees[n - 1]);
        for (const layer of layers) { expect(layer.science.length).toBeGreaterThan(30); expect(layer.gases.length).toBeGreaterThan(1); expect(layer.pressure).toMatch(/bar/); }
        expect(kit.prompts[world].length).toBeGreaterThanOrEqual(3);
      }
      expect(Math.max(...[0, 1, 2, 3, 4].map((n) => kit.layer('Neptune', n).windSpeed)), 'the fastest winds measured').toBe(2100);
      expect(kit.layer('Uranus', 2).science, 'only the gas giants have metallic hydrogen').not.toMatch(/metallic/i);
    });
    it('builds the same sky from the same seed, and a lighter one on slow computers', () => {
      for (const world of GIANTS) {
        const full = kit.plan(world, -0.4, LIGHT, seeded(41), false), again = kit.plan(world, -0.4, LIGHT, seeded(41), false), few = kit.plan(world, -0.4, LIGHT, seeded(41), true);
        expect(again).toEqual(full); expect(few.length).toBeLessThan(full.length); expect(full.length).toBeLessThan(1600);
        for (const [x, y, z, size, lit, , stretch, tint] of full) {
          for (const value of [x, y, z, size]) expect(Number.isFinite(value)).toBe(true);
          expect(size).toBeGreaterThan(0); expect(lit).toBeGreaterThanOrEqual(0); expect(lit).toBeLessThanOrEqual(1); expect(stretch).toBeGreaterThanOrEqual(1); expect([0, 1]).toContain(tint);
        }
      }
    });
    it('puts the storm rim round the storm: an oval on Jupiter, six straight sides on Saturn', () => {
      const rim = (world) => { const [, sx, sz, w, d] = kit.looks[world].storm; return kit.plan(world, -0.4, LIGHT, seeded(7), false).filter((puff) => puff[7] === 1).map(([x, , z]) => [(x - sx) / w, (z - sz) / d]); };
      for (const [x, z] of rim('Jupiter')) { expect(Math.hypot(x, z)).toBeGreaterThan(0.9); expect(Math.hypot(x, z)).toBeLessThan(1.1); }
      const sides = rim('Saturn').map(([x, z]) => ({ turn: ((Math.atan2(z, x) % (Math.PI / 3)) + Math.PI / 3) % (Math.PI / 3) - Math.PI / 6, far: Math.hypot(x, z) }));
      const mean = (list) => list.reduce((sum, side) => sum + side.far, 0) / list.length;
      expect(mean(sides.filter((side) => Math.abs(side.turn) < 0.12)) / mean(sides.filter((side) => Math.abs(side.turn) > 0.42)), 'a side is nearer than a corner').toBeLessThan(0.93);
      expect(kit.looks.Uranus.storm[0], 'no storm is claimed for Uranus').toBe(0);
    });
    it('keeps the near side of Neptune’s dark oval open, so it can be seen', () => {
      const [, sx, sz, w, d] = kit.looks.Neptune.storm, wall = kit.plan('Neptune', -0.4, LIGHT, seeded(7), false).filter(([x, y, z, , , , stretch]) => stretch === 2.2 && y < 2 && Math.abs(Math.hypot((x - sx) / w, (z - sz) / d) - 1) < 0.12);
      expect(wall.length).toBeGreaterThan(8); expect(wall.length).toBeLessThan(60); expect(Math.max(...wall.map((puff) => puff[1])), 'low clouds').toBeLessThan(0.9);
    });
    it('turns the storms counterclockwise from above, calm in the middle', () => {
      const code = slice(source, 'var stormReach = gasClouds ?', 'if (!gasStormInside').replace(/if \($/, '');
      const carry = (x, z) => new Function('gasClouds', 'playerPos', code + '}\nreturn playerPos;')({ storm: [1, 0, 0, 20, 20], reachAt: (a, b) => Math.hypot(a, b) / 20 }, { x, y: 0, z }); // eslint-disable-line no-new-func
      const east = carry(12, 0), north = carry(0, -12);
      expect(east.z, 'from the east side toward north').toBeLessThan(0); expect(east.x).toBeCloseTo(12, 6);
      expect(north.x, 'from the north side toward west').toBeLessThan(0); expect(north.z).toBeCloseTo(-12, 6);
      expect(Math.abs(carry(1, 0).z)).toBeLessThan(Math.abs(east.z) / 10);
      expect(carry(25, 0), 'outside, no pull').toEqual({ x: 25, y: 0, z: 0 });
    });
    it('gives the shader each corner with its neighbours, and lets the memory go again', () => {
      let seen = null; const THREE = { DataTexture: function (pixels, w, h) { seen = { pixels, w, h }; } };
      kit.noise(THREE, seeded(3)); const { pixels, w } = seen, at = (x, y, part) => pixels[(((y + 128) % 128) * w + ((x + 128) % 128)) * 4 + part];
      for (const [x, y] of [[0, 0], [5, 9], [127, 3], [64, 127], [127, 127]]) { expect(at(x, y, 1)).toBe(at(x + 1, y, 0)); expect(at(x, y, 2)).toBe(at(x, y + 1, 0)); expect(at(x, y, 3)).toBe(at(x + 1, y + 1, 0)); }
      expect(source).toMatch(/gasClouds\.release\(\)/);
      expect(slice(source, 'release: function() {\n      decks', '\n    }')).toMatch(/deck\.geometry\.dispose\(\); deck\.material\.dispose\(\).*noise\.dispose\(\)/s);
      const pic = new Uint8ClampedArray(32 * 32 * 4); kit.puff(pic, 32, seeded(5));
      expect(pic[3], 'clear corner').toBe(0); expect(pic[(16 * 32 + 16) * 4 + 3], 'solid middle').toBeGreaterThan(200);
    });
    it('marks heights below the start with a minus sign, and clears the red warning on the way back up', () => {
      const code = slice(source, "var gaugeFill = document.getElementById('depth-gauge-fill');", '// Atmospheric science HUD');
      const parts = { 'depth-gauge-fill': { style: { background: 'calm' } }, 'depth-gauge-marker': { style: {} }, 'depth-gauge-val': {} };
      const read = (y, altitude, isOcean) => { new Function('document', 'playerPos', 'altitude', 'isOcean', 'isGas', code)({ getElementById: (id) => parts[id] }, { y }, String(altitude), isOcean, !isOcean); return [parts['depth-gauge-val'].textContent, parts['depth-gauge-fill'].style.background]; }; // eslint-disable-line no-new-func
      expect(read(5, 500, false)).toEqual(['500m', 'calm']);
      expect(read(-14, -1400, false)[0]).toBe('−1400m'); expect(read(-14, -1400, false)[1]).toMatch(/dc2626/);
      expect(read(-4.5, -450, false)).toEqual(['−450m', 'calm']);
      expect(read(0, 0, true)[0]).toBe('0m'); expect(read(-6, 60, true)[0], 'ocean depth counts down').toBe('−60m');
    });
    it('sizes a site name by its depth into the picture, so it stops at the buttons', () => {
      const code = slice(source, 'var lDepth = -poiLabelPoint', ' // world units per screen pixel here');
      const unit = (z) => new Function('poiLabelPoint', 'lm', 'camera', 'lDist', 'lHeight', code + '\nreturn lUnit;')({ copy: () => ({ applyMatrix4: () => ({ z }) }) }, {}, { fov: 60 }, 40, 700); // eslint-disable-line no-new-func
      expect(unit(-30) / unit(-40)).toBeCloseTo(0.75, 6);
      expect(unit(12), 'behind the camera, fall back to plain distance').toBeCloseTo(unit(-40), 9);
    });
    it('keeps a site name whole at the side of the screen', () => {
      const code = slice(source, 'if (lX > 0 && lX < lWidth) lSlide =', '\n'), slide = (lX) => new Function('lX', 'lWidth', 'lHalf', 'let lSlide = 0; ' + code + '; return lSlide;')(lX, 370, 84); // eslint-disable-line no-new-func
      expect(slide(30)).toBe(58); expect(slide(360)).toBe(-78); expect(slide(185)).toBe(0); expect(slide(-40), 'a site out of view is left alone').toBe(0);
    });
    it('shrinks the air panel on phones, but still explains a layer nobody has measured', () => {
      const phone = slice(source, '.solar-cosmos [data-drone-depth-gauge]{top:60px', '.solar-cosmos [data-drone-action-dock]');
      expect(phone).toMatch(/#hud-spectrometer\{[^}]*bottom:164px!important;width:138px!important/);
      expect(phone).toMatch(/:is\(#spectro-note,#spectro-science\)\{display:none\}/); expect(phone).toMatch(/#spectro-bars:empty\+#spectro-note\{display:block/);
    });
    it('holds the clouds still when the student asked for reduced motion, and has no random flashing', () => {
      expect(source).toMatch(/gasClouds\.update\(camera\.position, droneReduceMotion \? 0 : droneFrameDt, gasLightning\)/);
      expect(source).not.toMatch(/Lightning flashes in Deep Troposphere/);
    });
  });
}
