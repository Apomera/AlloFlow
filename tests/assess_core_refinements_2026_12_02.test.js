// Core Assess & Presentation Refinements (2026-12-02)
// Covers:
//   1. Sequence Sense optional bonus principle parity in quiz_live_aggregators.js
//   2. Static JIT-safe status maps + authored explanation fallback + disputed-key suppression
//   3. Deferred evaluation parity (fill-blank, displayed-order sequence-sense, normalized multi-select)
//   4. 2x2 metacognitive calibration (fragile mastery, jump links, Concept Study Focus, saved reflections)
//   5. Presentation keyboard modal guard, stale-async explainer guards, TTS helper, and WCAG AA polish
import { beforeAll, describe, expect, it } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const ROOT = process.cwd();
const viewQuizSource = readFileSync(resolve(ROOT, 'view_quiz_source.jsx'), 'utf8');
const viewQuizModule = readFileSync(resolve(ROOT, 'view_quiz_module.js'), 'utf8');
let aggregators;

beforeAll(() => {
  loadAlloModule('quiz_live_aggregators.js');
  aggregators = window.AlloModules.QuizLiveAggregators;
});

describe('Sequence Sense optional bonus principle parity', () => {
  const seqQuestion = {
    type: 'sequence-sense',
    question: 'Check the water cycle order.',
    items: ['Evaporation', 'Condensation', 'Precipitation'],
    presentedOrder: [0, 2, 1],
    intentionallyWrongIndex: 1,
    orderingPrinciple: 'process',
    principleOptions: ['chronological', 'process'],
  };

  it('grades core steps as 100% correct when optional bonus principle is skipped', () => {
    const grade = aggregators.gradePresentationResponse({
      itemType: 'sequence-sense',
      answer: {
        verifyAnswer: 'no',
        clickedIdx: 2,
        orderAnswer: [0, 1, 2],
        principleAnswer: null,
      },
    }, seqQuestion);
    expect(grade.evaluable).toBe(true);
    expect(grade.status).toBe('correct');
    expect(grade.isCorrect).toBe(true);
    expect(grade.scoreFraction).toBe(1);
    expect(grade.bonusScore).toBe(0);
    expect(grade.step3Skipped).toBe(true);
  });

  it('awards +1 bonus without penalizing core scoreFraction when principle is answered correctly or incorrectly', () => {
    const withRightBonus = aggregators.gradePresentationResponse({
      itemType: 'sequence-sense',
      answer: {
        verifyAnswer: 'no',
        clickedIdx: 1,
        orderAnswer: [0, 1, 2],
        principleAnswer: 'process',
      },
    }, seqQuestion);
    expect(withRightBonus.status).toBe('correct');
    expect(withRightBonus.scoreFraction).toBe(1);
    expect(withRightBonus.bonusScore).toBe(1);
    expect(withRightBonus.step3Skipped).toBe(false);

    const withWrongBonus = aggregators.gradePresentationResponse({
      itemType: 'sequence-sense',
      answer: {
        verifyAnswer: 'no',
        clickedIdx: 1,
        orderAnswer: [0, 1, 2],
        principleAnswer: 'chronological',
      },
    }, seqQuestion);
    expect(withWrongBonus.status).toBe('correct');
    expect(withWrongBonus.scoreFraction).toBe(1);
    expect(withWrongBonus.bonusScore).toBe(0);
    expect(withWrongBonus.step3Skipped).toBe(false);
  });

  it('grades arrange-explain mode cleanly when optional principle is skipped', () => {
    const arrangeQ = { ...seqQuestion, sequenceMode: 'arrange-explain' };
    const grade = aggregators.gradePresentationResponse({
      itemType: 'sequence-sense',
      answer: { orderAnswer: [0, 1, 2], principleAnswer: '' },
    }, arrangeQ);
    expect(grade.evaluable).toBe(true);
    expect(grade.status).toBe('correct');
    expect(grade.scoreFraction).toBe(1);
    expect(grade.step3Skipped).toBe(true);
  });
});

describe('Core Assess source & compiled module invariants', () => {
  it('uses static Tailwind status maps instead of runtime dynamic bg-statusColor classes', () => {
    expect(viewQuizSource).toContain('_QUIZ_STATUS_CARD_CLS');
    expect(viewQuizSource).toContain('_QUIZ_STATUS_BADGE_CLS');
    expect(viewQuizSource).toContain('_QUIZ_STATUS_TEXT_CLS');
    expect(viewQuizSource).not.toMatch(/['"]bg-['"]\s*\+\s*statusColor\s*\+\s*['"]-50['"]/);
    expect(viewQuizModule).not.toMatch(/['"]bg-['"]\s*\+\s*statusColor\s*\+\s*['"]-50['"]/);
  });

  it('renders authored explanations after check on non-MCQ cards while suppressing disputed/stale keys', () => {
    expect(viewQuizSource).toContain('data-assessment-card-explanation');
    expect(viewQuizSource).toContain('q.explanation || q.rationale');
    expect(viewQuizSource).toContain('_quizIsAnswerKeyDisputed(q)');
    // Released keys restore explanation across all item types
    const releaseIdx = indexOfOrThrow(viewQuizSource, 'function _quizApplyReleasedKeys');
    const releaseBlock = viewQuizSource.slice(releaseIdx, releaseIdx + 2500);
    expect(releaseBlock).toContain('next.explanation = entry.explanation');
  });

  it('ships 2x2 metacognitive calibration, Concept Study Focus, distractor feedback, and saved reflections', () => {
    expect(viewQuizSource).toContain('data-assessment-fragile-mastery');
    expect(viewQuizSource).toContain('data-assessment-concept-focus');
    expect(viewQuizSource).toContain('data-assessment-debrief-option-feedback');
    expect(viewQuizSource).toContain('data-assessment-saved-reflections');
    expect(viewQuizSource).toContain('#assessment-feedback-item-');
  });

  it('supports deferred MCQ confidence selector, deferred numeric preview, and compact stepper for >25 items', () => {
    expect(viewQuizSource).toContain('data-assessment-mcq-deferred-confidence');
    expect(viewQuizSource).toContain('data-assessment-numeric-preview');
    expect(viewQuizSource).toContain('data-assessment-stepper-select');
  });

  it('guards Presentation keyboard shortcuts against open dialogs and adds stale-async explainer guards', () => {
    expect(viewQuizSource).toContain("[role='dialog'], [role='alertdialog']");
    expect(viewQuizSource).toContain('explainerReqRef');
    expect(viewQuizSource).toContain('conceptExplainReqRef');
    expect(viewQuizSource).toContain('_quizSpeakAloud');
    expect(viewQuizSource).not.toContain('outline-none');
  });
});
