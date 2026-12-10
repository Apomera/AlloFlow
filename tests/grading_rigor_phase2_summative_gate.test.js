import { describe, it, expect, beforeAll } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { loadAlloModule } from './setup.js';

let Strategies;
let Q;

beforeAll(() => {
  loadAlloModule('adventure_rubric_module.js');
  loadAlloModule('quiz_mode_strategies.js');
  loadAlloModule('quiz_ai_helpers.js');
  Strategies = window.AlloModules.QuizModeStrategies;
  Q = window.AlloModules.QuizAIHelpers;
});

describe('Grading Rigor Phase 2 — Summative mode, passage-gated EBSR, shared rubrics, exemplars, conventions (Fixes 5–9)', () => {
  it('Fix 9: exposes a real summative mode defaulting written responses to teacher-review with no AI fail explainer or IDK', () => {
    const modes = Strategies.listModes().map(m => m.key);
    expect(modes).toContain('summative');

    const sum = Strategies.getStrategy('summative');
    expect(sum.render.aiExplainerOnFail).toBe(false);
    expect(sum.render.allowIDontKnow).toBe(false);
    expect(sum.aggregation).toBe('gradebook');

    expect(Strategies.getDefaultScoringPolicy('summative')).toEqual({
      accuracy: true,
      confidence: false,
      partialCredit: true,
      writtenResponseMode: 'teacher-review',
      conventionsPolicy: 'coaching_0',
    });
    expect(Strategies.getDefaultScoringPolicy('exit-ticket').writtenResponseMode).toBe('ai-provisional');
  });

  it('Fix 5: includes answer-evidence in exit-ticket & summative defaults when a source passage exists, and substitutes MCQ when passage-less', () => {
    const exitWithPassage = Strategies.resolveMixForContext('exit-ticket', { hasSourceText: true });
    expect(exitWithPassage['answer-evidence']).toBe(1);
    expect(exitWithPassage.mcq).toBe(2);

    const exitTopicOnly = Strategies.resolveMixForContext('exit-ticket', { hasSourceText: false });
    expect(exitTopicOnly['answer-evidence']).toBeUndefined();
    expect(exitTopicOnly.mcq).toBe(3);

    const sumWithPassage = Strategies.resolveMixForContext('summative', { hasSourceText: true });
    expect(sumWithPassage['answer-evidence']).toBe(1);
    const sumTopicOnly = Strategies.resolveMixForContext('summative', { hasSourceText: false });
    expect(sumTopicOnly['answer-evidence']).toBeUndefined();
    expect(sumTopicOnly.mcq).toBe(4);
  });

  it('Fix 6, 7 & 8: reuses Adventure grade-band rubric descriptors, passes proficientExemplar, locks weak rubricScores, and respects 0/15/35/50% conventions policy', async () => {
    let capturedPrompt = '';
    const lockedNotYet = await Q.gradeFreeformAnswer({
      question: 'How did irrigation canals reshape Mesopotamian agriculture?',
      expectedAnswer: 'Canals controlled seasonal flooding and expanded crop yields.',
      exemplarAnswer: 'According to paragraph 1, irrigation canals diverted Tigris floodwater onto dry fields, which stabilized barley harvests and allowed villages to grow into cities.',
      studentResponse: 'Canals are made of water.',
      gradeLevel: '6th Grade',
      conventionsPolicy: 'strict_35',
      callGemini: async (prompt) => {
        capturedPrompt = prompt;
        // Model returns lenient status "partially-correct" but rubricScores average 1.33 (< 1.75) => deterministically locked to incorrect / not_yet
        return JSON.stringify({
          status: 'partially-correct',
          rubricScores: { taskAndClaim: 2, textualEvidence: 1, reasoningAndThinking: 1, grammarConventions: 2 },
          feedback: 'Explain how canals changed farming using a detail from the reading.'
        });
      }
    });

    expect(capturedPrompt).toContain('proficientExemplar');
    expect(capturedPrompt).toContain('gradeBandRubric');
    expect(capturedPrompt).toContain('STRICT GRAMMAR & MECHANICS — 35% WEIGHT');
    expect(lockedNotYet.status).toBe('incorrect');
    expect(lockedNotYet.band).toBe('not_yet');
    expect(lockedNotYet.rubricScores).toEqual({ taskAndClaim: 2, textualEvidence: 1, reasoningAndThinking: 1, grammarConventions: 2 });

    // Default UDL conventions policy remains 0%
    let defaultPrompt = '';
    await Q.gradeFreeformAnswer({
      question: 'Explain evaporation.',
      expectedAnswer: 'Liquid water absorbs heat and turns into water vapor.',
      studentResponse: 'water heats up and turns into gas',
      gradeLevel: '4th Grade',
      callGemini: async (prompt) => {
        defaultPrompt = prompt;
        return JSON.stringify({ status: 'correct', feedback: 'Great explanation of heat turning liquid water into gas!' });
      }
    });
    expect(defaultPrompt).toContain('UDL CONVENTIONS RULE');
    expect(defaultPrompt).toContain('0% weight or penalty');
  });

  it('UI & Dispatcher contracts: Summative option, Conventions selector, editable Exemplar editor, and student key-stripping', () => {
    const sidebar = fs.readFileSync(path.resolve(process.cwd(), 'view_sidebar_panels_source.jsx'), 'utf8');
    expect(sidebar).toContain('value="summative"');
    // 674ad195a5: ids carry the panel prefix (pfx) so an embedded copy does not duplicate them.
    expect(sidebar).toContain("id={pfx + 'quiz-conventions-policy'}");
    expect(sidebar).toContain("htmlFor={pfx + 'quiz-conventions-policy'}");
    expect(sidebar).toContain('Coaching only (0% — UDL default)');
    expect(sidebar).toContain('setScoringPolicy(_defaultScoringForMode(nextMode))');

    const dispatcher = fs.readFileSync(path.resolve(process.cwd(), 'generate_dispatcher_source.jsx'), 'utf8');
    expect(dispatcher).toContain('answer-evidence (topic-only, no passage)');
    expect(dispatcher).toContain('base.exemplarAnswer =');
    expect(dispatcher).toContain('content.gradeLevel = effectiveGrade');
    expect(dispatcher).toContain('content.targetStandards =');
    expect(dispatcher).toContain('conventionsPolicy:');

    const quizView = fs.readFileSync(path.resolve(process.cwd(), 'view_quiz_source.jsx'), 'utf8');
    expect(quizView).toContain('data-quiz-exemplar-input');
    // Confirm exemplarAnswer remains stripped from student-safe payloads
    expect(quizView).toContain("'exemplarAnswer'");
  });
});
