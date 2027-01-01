import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';

const reader = createRequire(import.meta.url)('../packets_results_reader.js');

function storyTrailJson(overrides = {}) {
  return JSON.stringify({
    kind: 'alloflow-take-home-result',
    schemaVersion: 3,
    player: 'alloflow-story-trail/1',
    packet: { id: 'story-trail-math-101', version: 'seed-101', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
    lessonId: 'story-trail-math-101',
    revision: 'seed-101',
    lessonTitle: 'Story Trail Practice',
    learner: 'RiverFox',
    startedAt: '2026-12-28T10:00:00.000Z',
    finishedAt: '2026-12-28T10:03:00.000Z',
    durationMs: 180000,
    sessionId: 'st-wave1-test-1',
    ...overrides,
  });
}

describe('packets_results_reader Story Trail Wave 1 fixes', () => {
  it('maps math_fraction and math_equivalent into visual_math with clear labels', async () => {
    const res = await reader.read(storyTrailJson({
      lessonTitle: 'Ferry Signal Flags',
      items: [
        { n: 1, itemId: 'math_fraction-0', activity: 'math_fraction', word: '1/2', target: '1/2', responses: ['1/2'], attempts: 1, firstTry: true, correct: true, done: true, ms: 3200, supports: {}, scored: true },
        { n: 2, itemId: 'math_equivalent-1', activity: 'math_equivalent', word: '1/2', target: '2/4', responses: ['1/4', '2/4'], attempts: 2, firstTry: false, correct: true, done: true, ms: 5400, supports: {}, scored: true },
      ],
    }), { name: 'fractions.json' });

    expect(res.ok).toBe(true);
    const session = res.sessions[0];
    expect(session.byActivity).toEqual([
      expect.objectContaining({ activity: 'math_fraction', name: 'Name a fraction', strand: 'visual_math', graded: 1, correct: 1, firstTry: 1 }),
      expect.objectContaining({ activity: 'math_equivalent', name: 'Build equivalent fractions', strand: 'visual_math', graded: 1, correct: 1, firstTry: 0 }),
    ]);
    expect(session.byStrand).toEqual([
      expect.objectContaining({ strand: 'visual_math', name: 'Visual math', graded: 2, correct: 2, firstTry: 1 }),
    ]);
  });

  it('preserves Guided Math Pathway steps 14 through 20 in storyTrailReport and bundle re-reads', async () => {
    for (const step of [14, 15, 16, 17, 18, 19, 20]) {
      const res = await reader.read(storyTrailJson({
        sessionId: 'st-math-step-' + step,
        trailMeta: { step },
        items: [
          { n: 1, itemId: 'math_rehearsal-0', activity: 'math_rehearsal', word: '14 + 25', target: '39', responses: ['39'], attempts: 1, firstTry: true, correct: true, done: true, ms: 2800, supports: {}, scored: true },
        ],
      }), { name: 'math-step-' + step + '.json' });

      expect(res.ok).toBe(true);
      const session = res.sessions[0];
      expect(session.trailStep).toBe(step);
      expect(session.summary.storyTrail.step).toBe(step);

      const cleaned = reader.cleanSession(session);
      expect(cleaned.trailStep).toBe(step);
      expect(cleaned.summary.storyTrail.step).toBe(step);
    }

    const outOfRange = await reader.read(storyTrailJson({
      sessionId: 'st-math-step-21',
      trailMeta: { step: 21 },
      items: [
        { n: 1, itemId: 'math_rehearsal-0', activity: 'math_rehearsal', word: '6 + 4', target: '10', responses: ['10'], attempts: 1, firstTry: true, correct: true, done: true, ms: 2000, supports: {}, scored: true },
      ],
    }), { name: 'math-step-21.json' });
    expect(outOfRange.sessions[0].trailStep).toBeUndefined();
    expect(outOfRange.sessions[0].summary.storyTrail.step).toBe(0);
  });

  it('preserves full vocabulary definitions and choices up to 200 chars for vocab_meaning, vocab_apply, and vocab_context', async () => {
    const defEvap = 'to change from a liquid to a gas at the surface of water when warmed by sunlight';
    const defLiquid = 'a state of matter that flows and takes the shape of its container without keeping its own shape';
    const applyChoice = 'A puddle shrinks on a sunny sidewalk because warm air turns the liquid water into invisible vapor.';
    const contextChoice = 'The natural home where a plant or animal finds food, water, and shelter through every season.';

    const res = await reader.read(storyTrailJson({
      packet: { id: 'story-trail-vocab-202', version: 'seed-202', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
      lessonId: 'story-trail-vocab-202',
      lessonTitle: 'Gr 3-5 Science Vocab',
      sessionId: 'st-vocab-long-1',
      items: [
        { n: 1, itemId: 'vocab_meaning-0', activity: 'vocab_meaning', word: 'evaporate', target: defEvap, responses: [defLiquid, defEvap], attempts: 2, firstTry: false, correct: true, done: true, ms: 6100, supports: {}, scored: true },
        { n: 2, itemId: 'vocab_apply-1', activity: 'vocab_apply', word: 'evaporate', target: applyChoice, responses: [applyChoice], attempts: 1, firstTry: true, correct: true, done: true, ms: 4300, supports: {}, scored: true },
        { n: 3, itemId: 'vocab_context-2', activity: 'vocab_context', word: 'habitat', target: contextChoice, responses: [contextChoice], attempts: 1, firstTry: true, correct: true, done: true, ms: 4100, supports: {}, scored: true },
      ],
    }), { name: 'vocab-long.json' });

    expect(res.ok).toBe(true);
    const [meaning, apply, context] = res.sessions[0].items;
    expect(meaning.target).toBe(defEvap);
    expect(meaning.responses).toEqual([defLiquid, defEvap]);
    expect(apply.target).toBe(applyChoice);
    expect(apply.responses).toEqual([applyChoice]);
    expect(context.target).toBe(contextChoice);
    expect(context.responses).toEqual([contextChoice]);

    // Still enforces the 200-char upper bound on oversized inputs.
    const oversized = 'x'.repeat(250);
    const bounded = await reader.read(storyTrailJson({
      packet: { id: 'story-trail-vocab-203', version: 'seed-203', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
      lessonId: 'story-trail-vocab-203',
      sessionId: 'st-vocab-long-2',
      items: [
        { n: 1, itemId: 'vocab_meaning-0', activity: 'vocab_meaning', word: 'habitat', target: oversized, responses: [oversized], attempts: 1, firstTry: true, correct: true, done: true, ms: 3000, supports: {}, scored: true },
      ],
    }), { name: 'vocab-bounded.json' });
    expect(bounded.sessions[0].items[0].target.length).toBe(200);
    expect(bounded.sessions[0].items[0].responses[0].length).toBe(200);
  });
});
