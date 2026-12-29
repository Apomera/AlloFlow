import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

// The surface views were washed out, the rover was a grey box, site names were too small
// to read, and a red "alarm" strip stated things that are not so (Mercury does have a
// magnetic field; Mars had a storm "approaching" on every visit). These tests run the
// drawing helpers and check the numbers and sentences a student reads.
const PATHS = process.env.SOLAR_SOURCE ? [process.env.SOLAR_SOURCE] : [
  'stem_lab/stem_tool_solarsystem.js',
  'desktop/web-app/public/stem_lab/stem_tool_solarsystem.js',
];

function sliceFunction(source, name) {
  const start = source.indexOf('function ' + name + '(');
  expect(start, `${name} must exist`).toBeGreaterThan(-1);
  let depth = 0;
  for (let j = source.indexOf('{', start); j < source.length; j++) {
    if (source[j] === '{') depth++;
    else if (source[j] === '}' && --depth === 0) return source.slice(start, j + 1);
  }
  throw new Error('unbalanced ' + name);
}

// The translator, answering in English.
const SAY = `const __alloT = (key, english) => english, __alloFillExact = (text, values) => text.replace(/\\{(\\w+)\\}/g, (m, name) => values[name]);\n`;

// Runs the path-ahead panel over a made-up hill and returns the sentence it shows.
function readPath(source, heightAt, yaw = 0) {
  const reading = { textContent: '' };
  const noop = () => {};
  const ctx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : noop), set: (t, k, v) => { t[k] = v; return true; } });
  // eslint-disable-next-line no-new-func
  new Function('roverPathCtx', 'roverPathReading', '_terrainHeightAt', 'yaw', `${SAY}
    var isFluid = false, hud = { offsetWidth: 290 }, scaleFactor = 50, playerPos = { x: 0, z: 0 }, roverPathText = '';
    ${sliceFunction(source, 'updateRoverPathProfile')}
    updateRoverPathProfile();`)(ctx, reading, heightAt, yaw);
  return reading.textContent;
}

describe('rover view clarity', () => {
  for (const path of PATHS) {
    const source = readFileSync(path, 'utf8');

    it(path + ': the path-ahead sentence matches the ground in front of the rover', () => {
      const rise = (degrees) => Math.tan(degrees * Math.PI / 180);
      expect(readPath(source, () => 3)).toBe('Gentle ground, under 10\u00B0');
      // Forward is -z at yaw 0, so height that grows with -z is a climb.
      expect(readPath(source, (x, z) => -z * rise(15))).toBe('Moderate 15\u00B0 climb right ahead');
      expect(readPath(source, (x, z) => z * rise(25))).toBe('Steep 25\u00B0 drop right ahead');
      // Flat, then a 30 degree wall that starts 6 units (300 m) out.
      expect(readPath(source, (x, z) => Math.max(0, -z - 6) * rise(30))).toMatch(/^Steep 30\u00B0 climb, 3[0-4]0 m ahead$/);
      // Turning a quarter left (yaw +90 degrees) looks along -x.
      expect(readPath(source, (x) => -x * rise(15), Math.PI / 2)).toBe('Moderate 15\u00B0 climb right ahead');
    });

    it(path + ': the slope reading comes from the ground, not from the capped model tilt', () => {
      const line = source.match(/var slopeDegrees = roverGroup \? ([^;]+) : 0;/)[1];
      // eslint-disable-next-line no-new-func
      const slope = new Function('roverTerrainState', 'return ' + line);
      expect(slope({ forwardGrade: 0.411, crossSlope: 0 })).toBeCloseTo(22.3, 1);
      expect(slope({ forwardGrade: 0.3, crossSlope: 0.4 })).toBeCloseTo(26.6, 1);
      expect(slope({ forwardGrade: 0, crossSlope: 0 })).toBe(0);
    });

    it(path + ': field notes are factual and never pose as a live emergency', () => {
      const notes = source.slice(source.indexOf('var fieldNoteBackground'), source.indexOf('var hazardTimer = setInterval(showFieldNote'));
      expect(notes).toContain('magnetic field is about 1% as strong');
      expect(notes).not.toMatch(/no magnetic shield|APPROACHING|exceeds hull tolerance|20 Sv|LETHAL|lethal|storm system ahead|Whale song detected/);
      expect(notes).not.toContain('220,38,38'); // the old red alarm fill
      // Eight seconds is long enough to read the longest note at a slow 120 words a minute.
      const stay = Number(notes.match(/opacity = '0'; \}, (\d+)\);/)[1]);
      const longest = Math.max(...[...notes.matchAll(/'((?:\\u[0-9A-Fa-f]{4})[^']+)'/g)].map((m) => m[1].split(/\s+/).length));
      expect(longest).toBeGreaterThan(5);
      expect(stay).toBeGreaterThanOrEqual(longest / 120 * 60000);
    });

    it(path + ': a live hull or shield message shows while it lasts, then clears at once', () => {
      // The sub is built for the deepest trench, so its hull line is information and stays blue. A failing probe shield is an alarm.
      for (const [timer, text, health, low, high] of [['oceanWarningTimer', 'oceanWarningText', 'oceanHullHP', '#075985', '#075985'], ['gasWarningTimer', 'gasWarningText', 'gasShieldHP', '#991b1b', '#92400e']]) {
        const start = source.indexOf(`if (${timer} > 0 && hazardEl) {`);
        const end = source.indexOf('}', source.indexOf('hazardEl._liveWarning = false', start)) + 1;
        // eslint-disable-next-line no-new-func
        const frame = new Function(timer, text, health, 'hazardEl', source.slice(start, end));
        const strip = { style: { opacity: '0' } };
        frame(3, 'Shield at 20%', 20, strip);
        expect([strip.style.opacity, strip.textContent, strip.style.background]).toEqual(['1', 'Shield at 20%', low]);
        frame(3, 'Shield at 90%', 90, strip);
        expect(strip.style.background).toBe(high);
        frame(0, '', 20, strip);
        expect(strip.style.opacity).toBe('0');
        strip.style.opacity = '1'; // an ordinary field note is left alone
        frame(0, '', 20, strip);
        expect(strip.style.opacity).toBe('1');
      }
    });

    it(path + ': nothing veils the view, and phones keep their short panel', () => {
      expect(source).not.toContain('scanline-fx');
      expect(source).toContain('@media(max-width:640px){.solar-cosmos #hud-path-profile{display:none!important}}');
    });

    it(path + ': site names draw large, with a live distance, and ignore the fog', () => {
      const label = source.slice(source.indexOf('labelCv.width = 640;'), source.indexOf('drawPoiLabel(labelMesh'));
      expect(label).toMatch(/fog: false, toneMapped: false/);
      const drawn = [];
      const ctx = new Proxy({ measureText: (s) => ({ width: s.length * parseInt(ctx.font.match(/(\d+)px/)[1], 10) * 0.55 }), fillText: (s) => drawn.push([s, ctx.font]) },
        { get: (t, k) => (k in t ? t[k] : () => {}), set: (t, k, v) => { t[k] = v; return true; } });
      const mesh = { _labelCtx: ctx, material: { map: {} } };
      // eslint-disable-next-line no-new-func
      const draw = new Function(SAY + sliceFunction(source, 'drawPoiLabel') + '\nreturn drawPoiLabel;')();
      draw(mesh, 'Olympus Mons Base Camp', '780 m away', false);
      draw(mesh, 'Olympus Mons Base Camp', '20 m away', true);
      expect(drawn.map((d) => d[0])).toEqual(['Olympus Mons Base Camp', '780 m away', 'Olympus Mons Base Camp', '\u2713 Visited \u2022 20 m away']);
      // 640 canvas pixels show at 168 screen pixels, so 38 px of canvas is 10 px on screen.
      drawn.forEach((d) => expect(parseInt(d[1].match(/(\d+)px/)[1], 10)).toBeGreaterThanOrEqual(30));
      expect(mesh.material.map.needsUpdate).toBe(true);
    });

    it(path + ': each world has its own sky, repeatable and in range', () => {
      const fill = sliceFunction(source, 'solarDroneSurfaceHash') + sliceFunction(source, 'solarDroneSurfaceNoise') + source.slice(source.indexOf('function solarRoverSkyPalette('), source.indexOf('function solarCreateTerrainOverlay('));
      // eslint-disable-next-line no-new-func
      const sky = new Function(fill + '\nreturn solarFillRoverSky;')();
      const paint = (world) => { const d = new Uint8ClampedArray(64 * 32 * 4); sky(d, 64, 32, world, { x: 0.8, y: 0.5, z: 0.3 }); return d; };
      const mean = (d, row) => { let s = 0; for (let x = 0; x < 64; x++) s += d[(row * 64 + x) * 4] + d[(row * 64 + x) * 4 + 1] + d[(row * 64 + x) * 4 + 2]; return s / 192; };
      const mars = paint('desert');
      expect([...paint('desert')]).toEqual([...mars]);
      expect(mean(mars, 12), 'dusty Mars has a lit sky').toBeGreaterThan(70);
      expect(mean(paint('cratered'), 4), 'airless Mercury has a black one').toBeLessThan(12);
      expect(mean(paint('iceworld'), 4), 'and Pluto is nearly black overhead').toBeLessThan(40);
    });
  }
});
