import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const source = readFileSync('stem_lab/stem_tool_solarsystem.js', 'utf8');
const start = indexOfOrThrow(source, 'const SOLAR_SATURN_RADIUS_KM =');
const end = indexOfOrThrow(source, 'function SolarRingControls(', { from: start });
if (start < 0 || end < 0) throw new Error('Cannot locate the ring motion model');
// Exercise the same closed-form model used in the WebGL scene and the map.
const { trial, read, advance } = new Function(source.slice(start, end) +
  'return { trial: solarRingTrial, read: solarRingReading, advance: solarRingAdvance };')();

const boundaries = { C: [74658, 91975], B: [91975, 117507], A: [122340, 136780] };

describe('Saturn ring particle motion', () => {
  it.each([['CA', 25.4], ['CB', 15.3], ['BA', 10.1], ['gap', 4.2]])(
    '%s samples two different occupied bands and compares the same hour', (key, gain) => {
      const run = trial(key);
      expect(run.pair).toBe(key);
      expect(read(run)).toEqual({ inner: 0, outer: 0, lead: 0 });
      const [a, b] = run.tracks;
      expect(a.km).toBeLessThan(b.km);
      expect(a.speed).toBeGreaterThan(b.speed);
      expect(a.period).toBeLessThan(b.period);
      for (const p of run.tracks) {
        const [inside, outside] = boundaries[p.ring];
        expect(p.km).toBeGreaterThan(inside);
        expect(p.km).toBeLessThan(outside);
        expect(p.radius).toBeCloseTo(p.km / 60268, 10);
        expect(p.speed ** 2 * p.km).toBeCloseTo(37931206.23, 5);
        expect(p.speed * p.period).toBeCloseTo(2 * Math.PI * p.km, 6);
      }
      expect((a.period / b.period) ** 2).toBeCloseTo((a.km / b.km) ** 3, 11);
      run.seconds = 3600;
      expect(+read(run).lead.toFixed(1)).toBe(gain);
      run.seconds = a.period;
      expect(read(run).inner).toBe(1);
      expect(read(run).outer).toBeCloseTo((a.km / b.km) ** 1.5, 11);
      expect(read(run).lead).toBeLessThan(360);
    });

  it('uses elapsed time, ignores suspension gaps and stops exactly on the inner lap', () => {
    for (const fps of [15, 30, 60, 120]) {
      const run = trial('CA');
      advance(run, 1);
      expect(run.seconds).toBe(0);
      run.playing = true;
      for (let i = 0; i <= fps * 2; i++) advance(run, i * 1000 / fps);
      expect(run.seconds).toBeCloseTo(3600, 7);
      advance(run, 60000);
      expect(run.seconds).toBeCloseTo(3600, 7);
      for (let i = 1; i <= fps * 16; i++) advance(run, 60000 + i * 1000 / fps);
      expect(run.seconds).toBe(run.tracks[0].period);
      expect(run.playing).toBe(false);
      expect(run.tick).toBeNull();
    }
  });

  it('treats an unknown or inherited key as a fresh C and A comparison', () => {
    for (const key of [null, 'unknown', '__proto__', 'constructor']) {
      const run = trial(key);
      expect(run.pair).toBe('CA');
      expect(run.tracks.map(t => t.ring)).toEqual(['C', 'A']);
      expect(run.seconds).toBe(0);
      expect(run.playing).toBe(false);
    }
  });
});
