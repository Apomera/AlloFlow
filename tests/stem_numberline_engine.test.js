import fs from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

// Machine verification for the Number Line's challenge engine. genChallenge
// and checkAnswer are render-scope closures, so they are executed from a
// source slice with every dependency passed as a stub parameter; upd() is
// captured to observe the state patches (feedback, score, range).

const src = fs.readFileSync('stem_lab/stem_tool_numberline.js', 'utf8');
const publicSrc = () => fs.readFileSync('desktop/web-app/public/stem_lab/stem_tool_numberline.js', 'utf8');

let NLE;
beforeAll(() => {
  resetStemLab();
  NLE = loadTool('stem_lab/stem_tool_numberline.js', 'numberline')._engine;
});

function harness(overrides) {
  const start = src.indexOf('var entryHelp = function(raw, format)');
  const end = src.indexOf('// ═══ AI TUTOR ═══', start);
  expect(start).toBeGreaterThan(-1);
  expect(end).toBeGreaterThan(start);
  const env = Object.assign({
    difficulty: 'medium',
    range: { min: -5, max: 20 },
    challenge: null,
    answer: '',
    streak: 0,
    bestStreak: 0,
    score: { correct: 0, total: 0 },
    roundingSolved: 0, fractionSolved: 0, negativeSolved: 0, placeSolved: 0,
    challengeTypesUsed: {},
    _n: {}
  }, overrides);
  const patches = [];
  const noop = () => {};
  const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const pickFn = (arr) => arr[Math.floor(Math.random() * arr.length)];
  // eslint-disable-next-line no-new-func
  const built = new Function(
    'NLE', 'upd', 't', 'pick', 'randInt',
    'sfxNewChallenge', 'sfxCorrect', 'sfxWrong', 'sfxStreak', 'announceToSR', 'awardXP', 'checkBadges',
    'difficulty', 'range', 'challenge', 'answer',
    'streak', 'bestStreak', 'score',
    'roundingSolved', 'fractionSolved', 'negativeSolved', 'placeSolved',
    'challengeTypesUsed', '_n', 'young', 'band', 'ppMissed', 'allowReveal',
    src.slice(start, end) + '\nreturn { genChallenge: genChallenge, checkAnswer: checkAnswer };'
  )(
    NLE, (patch) => patches.push(patch), (k, fb) => fb, pickFn, randInt,
    noop, noop, noop, noop, noop, noop, noop,
    env.difficulty, env.range, env.challenge, env.answer,
    env.streak, env.bestStreak, env.score,
    env.roundingSolved, env.fractionSolved, env.negativeSolved, env.placeSolved,
    env.challengeTypesUsed, env._n, !!env.young, env.band || 'b45', env._n.ppMissed || [], env.allowReveal !== false
  );
  return { engine: built, patches };
}

const gradeOf = (patches) => {
  const withFeedback = patches.filter((p) => p.feedback);
  expect(withFeedback.length).toBe(1);
  return withFeedback[0];
};

function grade(challenge, answer, range) {
  const { engine, patches } = harness({ challenge, answer: String(answer), range: range || { min: 0, max: 20 } });
  engine.checkAnswer();
  return gradeOf(patches);
}

describe('declarative grading (serialization-safe regression pins)', () => {
  const between = { type: 'between', low: 3, high: 6, answer: 4, question: '' };

  it('between accepts EVERY integer strictly inside the bounds, without _checkFn', () => {
    // Grading previously lived in a function stored in React state; after any
    // state serialization it vanished, and 5 would be marked wrong here.
    expect(between._checkFn).toBeUndefined();
    expect(grade(between, 4).feedback.correct).toBe(true);
    expect(grade(between, 5).feedback.correct).toBe(true);
    expect(grade(between, 3).feedback.correct).toBe(false);
    expect(grade(between, 6).feedback.correct).toBe(false);
    expect(grade(between, 4.5).feedback.correct).toBe(false);
  });

  it('fraction grades against the exact value with tolerance', () => {
    const frac = { type: 'fraction', exact: 1 / 3, answer: 0.3, question: '' };
    expect(grade(frac, 0.3).feedback.correct).toBe(true);
    expect(grade(frac, 0.33).feedback.correct).toBe(true);
    expect(grade(frac, 0.5).feedback.correct).toBe(false);
    // Legacy state without exact still grades against the rounded answer.
    expect(grade({ type: 'fraction', answer: 0.3, question: '' }, 0.31).feedback.correct).toBe(true);
  });

  it('identify is exact; estimate and place use their tolerances', () => {
    expect(grade({ type: 'identify', answer: 7, question: '' }, 7).feedback.correct).toBe(true);
    expect(grade({ type: 'identify', answer: 7, question: '' }, 8).feedback.correct).toBe(false);
    expect(grade({ type: 'estimate', answer: 10, question: '' }, 11, { min: 0, max: 20 }).feedback.correct).toBe(true);
    expect(grade({ type: 'estimate', answer: 10, question: '' }, 13, { min: 0, max: 20 }).feedback.correct).toBe(false);
    // Legacy "place" questions are graded from the MARKER position (2026-11-03): a typed
    // number with no marker grades nothing; a marker within tolerance is correct.
    const placeRun = harness({ challenge: { type: 'place', answer: 10, question: '' }, answer: '11', range: { min: 0, max: 20 } });
    placeRun.engine.checkAnswer();
    expect(placeRun.patches).toEqual([]);
    const placed = harness({ challenge: { type: 'place', answer: 10, question: '' }, answer: '', range: { min: 0, max: 20 }, _n: { markers: [{ value: 11 }] } });
    placed.engine.checkAnswer();
    expect(gradeOf(placed.patches).feedback.correct).toBe(true);
    expect(grade({ type: 'rounding', answer: 40, question: '' }, 40).feedback.correct).toBe(true);
    expect(grade({ type: 'rounding', answer: 40, question: '' }, 30).feedback.correct).toBe(false);
  });

  it('streak, score, and per-type counters update on the same patch', () => {
    const result = grade({ type: 'identify', answer: -3, question: '' }, -3);
    expect(result.score).toEqual({ correct: 1, total: 1 });
    expect(result.streak).toBe(1);
    expect(result.negativeSolved).toBe(1);
  });
});

describe('generated challenges are self-consistent', () => {
  it('keeps the whole-number prompt and both endpoints on the displayed line at every difficulty', () => {
    for (const difficulty of ['easy', 'medium', 'hard']) {
      for (let i = 0; i < 50; i++) {
        const { engine, patches } = harness({ difficulty });
        engine.genChallenge('between');
        const { challenge, range } = patches.find(p => p.challenge);
        expect(challenge.type).toBe('between');
        expect(challenge.low).toBeGreaterThanOrEqual(Math.max(0, range.min));
        expect(challenge.high).toBeLessThanOrEqual(range.max);
        expect(challenge.high - challenge.low).toBeGreaterThanOrEqual(2);
        expect(grade(challenge, challenge.answer).feedback.correct).toBe(true);
      }
    }
  });

  it('grades a new estimate against the visible mark and the stated interval', () => {
    for (const difficulty of ['easy', 'medium', 'hard']) {
      const { engine, patches } = harness({ difficulty });
      engine.genChallenge('estimate');
      const { challenge: ch, range } = patches.find(p => p.challenge);
      expect(ch.estimateTolerance).toBe(difficulty === 'hard' ? 2 : 1);
      expect(ch.question).toContain('within ' + ch.estimateTolerance);
      expect(grade(ch, ch.answer, range).feedback.correct).toBe(true);
      const mark = { ...ch, _arrowValue: 5.8, answer: 6, estimateTolerance: 1 };
      expect(grade(mark, 5, range).feedback.correct).toBe(true);
      expect(grade(mark, 7, range).feedback.correct).toBe(false);
      expect(grade(mark, 5.6, range).feedback.correct).toBe(false);
      expect(grade({ ...mark, _arrowValue: 0, answer: 0 }, -1, { min: 0, max: 10 }).feedback.correct).toBe(false);
    }
  });

  it('rejects a wrong rounded tenth on new decimal questions while accepting more accurate decimals', () => {
    const { engine, patches } = harness({ difficulty: 'medium' });
    engine.genChallenge('fraction');
    const { challenge: ch } = patches.find(p => p.challenge);
    expect(ch.roundPlaces).toBe(1);
    expect(ch.question).toContain('tenths');
    const quarter = { ...ch, num: 1, den: 4, answer: 0.3, exact: 0.25, question: 'The arrow points to 1/4.' };
    for (const n of [0.2, 0.22, 0.26, 0.29]) expect(grade(quarter, n).feedback.correct).toBe(false);
    for (const n of [0.25, 0.3, '0.2500']) expect(grade(quarter, n).feedback.correct).toBe(true);
    expect(grade(quarter, 0.2).feedback.msg).toMatch(/hundredths/);
    const third = { ...ch, num: 1, den: 3, answer: 0.3, exact: 1 / 3, question: 'The arrow points to 1/3.' };
    for (const n of [0.3, 0.33, 0.333, 1/3]) expect(grade(third, n).feedback.correct).toBe(true);
    expect(grade(third, 0.36).feedback.correct).toBe(false);
  });

  it('every generated challenge is provably answerable from its own data', () => {
    for (let i = 0; i < 300; i++) {
      const { engine, patches } = harness({ difficulty: ['easy', 'medium', 'hard'][i % 3] });
      engine.genChallenge();
      const ch = patches.filter((p) => p.challenge)[0].challenge;
      expect(ch._checkFn, ch.type + ': functions must not be stored in state').toBeUndefined();
      if (ch.type === 'rounding') {
        const m = ch.question.match(/Round (\d+) to the nearest (\d+)\./);
        expect(m, ch.question).toBeTruthy();
        expect(ch.answer).toBe(Math.round(Number(m[1]) / Number(m[2])) * Number(m[2]));
      } else if (ch.type === 'between') {
        expect(ch.answer).toBeGreaterThan(ch.low);
        expect(ch.answer).toBeLessThan(ch.high);
        expect(ch.high - ch.low).toBeGreaterThanOrEqual(2);
      } else if (ch.type === 'fraction') {
        const m = ch.question.match(/points to (\d+)\/(\d+)\./);
        expect(m, ch.question).toBeTruthy();
        expect(ch.exact).toBeCloseTo(Number(m[1]) / Number(m[2]), 9);
        expect(Math.abs(ch.answer - ch.exact)).toBeLessThan(0.06);
      } else if (ch.type === 'identify' || ch.type === 'estimate' || ch.type === 'place') {
        expect(isFinite(ch.answer)).toBe(true);
      }
    }
  });

  it('easy difficulty never serves fraction challenges', () => {
    for (let i = 0; i < 120; i++) {
      const { engine, patches } = harness({ difficulty: 'easy' });
      engine.genChallenge();
      const ch = patches.filter((p) => p.challenge)[0].challenge;
      expect(ch.type).not.toBe('fraction');
    }
  });
});

describe('UI contracts (source pins)', () => {
  it('all nine tabs have number-key shortcuts and the hint says 1-9', () => {
    // Stage B (2026-11-03 pm) added Decimal zoom, Order numbers, Ruler & line plot and
    // Integers in context as tabs 6-9; the hint moved to a new key (kbd_hint_v2).
    // Stage C (2026-11-03 evening): 1-9 follow the tabs AS SHOWN, which are ordered by
    // grade band (core activities first); numberline_deep_c_ui tests the live mapping.
    expect(src).toContain("var ti = '123456789'.indexOf(key);");
    expect(src).toContain("upd({ tab: tabs[ti].id })");
    expect(src).toContain('1-9: tabs');
    expect(src).not.toContain('1-5: tabs');
    expect(src).not.toContain('1-4: tabs');
  });

  it('distinguishes exact, repeating and nearby values in the text given to the slider', () => {
    const textStart = src.indexOf('var pointSpeech = function(pt)');
    const textEnd = src.indexOf('var cmpDraft = ', textStart);
    expect(textStart).toBeGreaterThan(0);
    expect(textEnd).toBeGreaterThan(textStart);
    const speak = new Function('NLE', 't', src.slice(textStart, textEnd) + '\nreturn pointSpeech;')(NLE, (_key, fallback) => fallback);
    expect(speak(NLE.fractionPoint(0.375, 4))).toBe('0.375, which is 3 over 8');
    expect(speak(NLE.fractionPoint(1 / 3, 4))).toBe('1 over 3 is about 0.3333. The decimal repeats.');
    expect(speak(NLE.fractionPoint(Math.SQRT1_2, 4))).toBe('The value is approximately 0.7071.');
  });

  it('the research claim is stated without embellishment', () => {
    expect(src).not.toContain('better than rote facts');
    expect(src).toContain('links number-line estimation precision to later math achievement');
  });
});

describe('deployment copies', () => {
  it('public mirror is byte-identical to the root copy', () => {
    expect(publicSrc()).toBe(src);
  });
});
