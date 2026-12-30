import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { sliceBetween } from './helpers/anchored_slice.js';

// Exercise the exact model and clue data shipped in the lazy-loaded scripts.
// Neither the route planner nor a renderer is duplicated in this test.
const flight = 'stem_lab/stem_tool_raptorhunt.js';
const raptorSource = readFileSync(flight, 'utf8');
const model = sliceBetween(raptorSource,
  'var RAPTOR_RIDGE_COURSES = [', 'function raptorRidgeChart(', { file: flight });
const { courses, trace } = new Function(model +
  '\nreturn { courses:RAPTOR_RIDGE_COURSES, trace:raptorRidgeTrace };')();

it('scores kinetic energy in flight independently of energy transferred at impact', () => {
  const bank = sliceBetween(raptorSource, 'var QUIZ_QUESTIONS = [', '// PELLET LAB DATA', { file: flight });
  const questions = new Function(bank + '\nreturn QUIZ_QUESTIONS;')();
  const item = questions.find(q => q.id === 'q40');
  expect(item.q).toMatch(/0\.95 kg.*108 m\/s/);
  const energy = 0.5 * 0.95 * 108 ** 2;
  // Use the remapped index after the runtime has rotated each answer set.
  expect(item.options[item.correctIdx]).toBe('~' + 100 * Math.round(energy / 100) + ' J');
  expect(item.explanation).toContain(Math.round(energy).toLocaleString('en-US') + ' J');
  expect(item.explanation).toMatch(/transferred.*evidence/i);
});

describe('Ridge Run', () => {
  it('models wind as horizontal motion, lift as net climb and one burst per trip', () => {
    const pine = courses.find(c => c.id === 'pine');
    const pass = courses.find(c => c.id === 'pass');
    const moves = Object.freeze(['glide', 'circle', 'glide']);
    expect(trace(pine, moves).steps.map(s => [s.duration, s.to])).toEqual([[10, 50], [10, 70], [10, 60]]);
    expect(trace(pass, moves).steps.map(s => [s.duration, s.to])).toEqual([[8, 56], [10, 66], [15, 51]]);
    expect(trace(pine, ['flap', 'flap'])).toEqual(trace(pine, ['flap']));
    expect(trace(pine, ['glide', 'circle', 'circle'])).toEqual(trace(pine, ['glide', 'circle']));
    for (const invalid of [null, {}, 'glide', ['circle'], ['power'], ['↶']]) {
      expect(trace(pine, invalid)).toEqual(trace(pine, []));
    }
  });

  it('includes the safety line and ring edges, stopping partway through a blocked leg', () => {
    const base = { start: 60, wind: [0], ground: [40, 45], lift: [0], rings: [54] };
    expect(trace(base, ['glide'])).toMatchObject({ blocked: false, rings: 1, finished: true });
    expect(trace({ ...base, rings: [46] }, ['glide'])).toMatchObject({ rings: 1 });
    expect(trace({ ...base, rings: [45] }, ['glide'])).toMatchObject({ rings: 0 });
    // A 15 m gap closes halfway through this 120 m leg. The bird and the
    // interpolated terrain are at 55 m and 50 m, respectively.
    const stopped = trace({ ...base, ground: [40, 60] }, ['glide', 'flap']);
    expect(stopped).toMatchObject({ z: 55, leg: 0, seconds: 5, rings: 0, blocked: true, finished: false });
    expect(stopped.steps).toHaveLength(1);
    expect(stopped.steps[0].at).toBeCloseTo(.5);
  });

  for (const route of courses) {
    it(route.id + ' has a safe all-ring route and reversible choices at every branch', () => {
      const legs = route.wind.length;
      expect(route.lift).toHaveLength(legs);
      expect(route.ground).toHaveLength(legs + 1);
      expect(route.rings).toHaveLength(legs);
      let perfect = 0;
      let blocked = 0;
      function explore(path) {
        const run = trace(route, path);
        expect(run.steps).toHaveLength(path.length);
        expect(run.z).toBeGreaterThanOrEqual(0);
        expect(run.rings).toBe(run.steps.filter(s => s.ring).length);
        if (path.length) {
          const s = run.steps.at(-1);
          const fraction = s.at - s.start;
          const floor = route.ground[s.start] + fraction * (route.ground[s.start + 1] - route.ground[s.start]);
          expect(s.to - floor).toBeGreaterThanOrEqual(5 - 1e-8);
          if (run.blocked) expect(s.to).toBeCloseTo(floor + 5);
          expect(trace(route, path.slice(0, -1)).steps).toEqual(run.steps.slice(0, -1));
        }
        if (run.finished || run.blocked) {
          expect(trace(route, [...path, 'glide'])).toEqual(run);
          if (run.blocked) blocked++;
          if (run.finished && run.rings === legs) perfect++;
          return;
        }
        expect(path.length).toBeLessThan(legs * 2);
        explore([...path, 'glide']);
        if (run.burst) explore([...path, 'flap']);
        if (!run.circled && route.lift[run.leg] > 0) explore([...path, 'circle']);
      }
      explore([]);
      expect(perfect).toBeGreaterThan(0);
      expect(blocked).toBeGreaterThan(0);
    });
  }
});

describe('Bird Detective', () => {
  const file = 'stem_lab/stem_tool_birdlab.js';
  const source = readFileSync(file, 'utf8');
  const cases = sliceBetween(source, 'function BirdDetective() {', 'var habitats = Object.keys(routes);', { file });
  const { routes, notes } = new Function('__alloT', cases.replace(/^function BirdDetective\(\) \{/, '') +
    '\nreturn {routes, notes};')((_, fallback) => fallback);

  it('matches 20 unique cases to actual field populations', () => {
    expect(Object.keys(routes)).toHaveLength(5);
    const keys = Object.values(routes).flat();
    expect(new Set(keys).size).toBe(20);
    expect(keys.sort()).toEqual(Object.keys(notes).sort());
    const habitats = source.slice(source.indexOf('var HABITATS = {'));
    for (const [habitat, ids] of Object.entries(routes)) {
      const start = habitats.indexOf('\n    ' + habitat + ': {');
      expect(start).toBeGreaterThan(0);
      const birds = habitats.slice(start).split('\n    }')[0];
      expect(ids).toHaveLength(4);
      for (const id of ids) expect(birds).toContain("species: '" + id + "'");
    }
  });

  it('supplies a visual contrast, a shared feature and nonvisual clues for every case', () => {
    for (const ids of Object.values(routes)) {
      for (const id of ids) {
        const note = notes[id];
        expect(ids).toContain(note.other);
        expect(note.other).not.toBe(id);
        expect(['head', 'body']).toContain(note.mark);
        expect(note.crop).toHaveLength(6);
        expect(note.crop.every(Number.isFinite)).toBe(true);
        const claim = note.mark === 'head' ? 'claimHead' : 'claimBody';
        for (const text of [note.habit, note.body, note.head, note.shared, note[claim], notes[note.other][claim]]) {
          expect(typeof text, id).toBe('string');
          expect(text.trim().length).toBeGreaterThan(10);
        }
        expect(new Set([note[claim], note.shared, notes[note.other][claim]]).size).toBe(3);
      }
    }
  });
});
