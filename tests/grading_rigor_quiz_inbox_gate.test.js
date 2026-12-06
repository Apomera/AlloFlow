import { describe, it, expect, beforeAll } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { loadAlloModule } from './setup.js';

let Q;
let Agg;

beforeAll(() => {
  loadAlloModule('adventure_rubric_module.js');
  loadAlloModule('quiz_ai_helpers.js');
  loadAlloModule('quiz_live_aggregators.js');
  Q = window.AlloModules.QuizAIHelpers;
  Agg = window.AlloModules.QuizLiveAggregators;
});

describe('Grading Rigor Phase 1 — Quiz Short-Answer, Submission Inbox & EBSR gates (Fixes 1–4)', () => {
  it('Fix 1 & 2: gradeFreeformAnswer sends gradeLevel, targetStandards, sourceExcerpt, and objective assessor rules (not kind-teacher inflation)', async () => {
    let capturedPrompt = '';
    const res = await Q.gradeFreeformAnswer({
      question: 'Why did the Roman Republic struggle after the Punic Wars?',
      expectedAnswer: 'Wealthy landowners bought small farms with enslaved labor, displacing citizen-soldiers.',
      studentResponse: 'The Punic Wars were a big historical event.',
      gradeLevel: '10th Grade',
      standards: ['CCSS RH.9-10.1: Cite specific textual evidence', 'CCSS WHST.9-10.1: Write arguments'],
      sourceExcerpt: 'After 146 BCE, latifundia estates worked by enslaved captives displaced small Roman farmers.',
      studentCriteria: ['Name an economic shift', 'Cite a detail from the reading'],
      callGemini: async (prompt) => {
        capturedPrompt = prompt;
        return JSON.stringify({ status: 'incorrect', feedback: 'Name a specific economic shift from the reading.' });
      }
    });

    expect(capturedPrompt).toContain('objective, grade-calibrated assessor');
    expect(capturedPrompt).toContain('SEPARATE SCORE FROM TONE');
    expect(capturedPrompt).not.toContain('kind, accurate teacher');
    expect(capturedPrompt).toContain('10th Grade');
    expect(capturedPrompt).toContain('CCSS RH.9-10.1');
    expect(capturedPrompt).toContain('latifundia estates');
    expect(capturedPrompt).toContain('SOURCE VERIFICATION RULE');
    expect(capturedPrompt).toContain('UDL CONVENTIONS RULE');
    expect(res.status).toBe('incorrect');
    expect(res.band).toBe('not_yet');
  });

  it('Fix 1, 2 & 3: gradeFreeformAnswerWithCalibration respects class gradeLevel (no silent middle-school default), drops tangential=40, and clamps <50 partial / incorrect=0', async () => {
    let capturedPrompt = '';
    const highSchoolRes = await Q.gradeFreeformAnswerWithCalibration({
      rubric: 'Analyze how federalist checks limit executive overreach using Federalist No. 51.',
      context: 'AP Gov Exit Ticket',
      studentResponse: 'The government has branches.',
      gradeLevel: '11th Grade',
      standards: 'CCSS RH.11-12.1',
      sourceExcerpt: 'Ambition must be made to counteract ambition.',
      callGemini: async (prompt) => {
        capturedPrompt = prompt;
        // Simulate a lenient model attempting to return tangential partial credit of 40
        return JSON.stringify({ status: 'partially-correct', score: 40, feedback: 'Needs specific evidence.' });
      }
    });

    expect(capturedPrompt).toContain('11th Grade');
    expect(capturedPrompt).toContain('CCSS RH.11-12.1');
    expect(capturedPrompt).not.toContain('40=tangential');
    expect(capturedPrompt).toContain('0=Not Yet');
    // Score < 50 with partially-correct without teacher calibration clamps to incorrect / 0
    expect(highSchoolRes.status).toBe('incorrect');
    expect(highSchoolRes.band).toBe('not_yet');
    expect(highSchoolRes.score).toBe(0);

    // Omitting gradeLevel does NOT silently force "middle school"
    let noGradePrompt = '';
    const absentScoreIncorrect = await Q.gradeFreeformAnswerWithCalibration({
      rubric: 'Explain photosynthesis.',
      studentResponse: 'Plants are green.',
      callGemini: async (prompt) => {
        noGradePrompt = prompt;
        return JSON.stringify({ status: 'incorrect', feedback: 'Explain the energy conversion.' });
      }
    });
    expect(noGradePrompt).not.toContain('"gradeLevel":"middle school"');
    expect(absentScoreIncorrect.score).toBe(0);
    expect(absentScoreIncorrect.band).toBe('not_yet');
  });

  it('Fix 4 (live aggregator): Answer + Evidence awards Part B credit ONLY when Part A is correct (state EBSR scoring)', () => {
    const question = {
      type: 'answer-evidence',
      answerOptions: ['Wetlands reduce flooding', 'Dams stop all rain'],
      correctAnswer: 'Wetlands reduce flooding',
      evidenceOptions: ['Paragraph 2 states wetlands absorb 1.5 million gallons per acre.', 'Rain falls in spring.'],
      correctEvidence: 'Paragraph 2 states wetlands absorb 1.5 million gallons per acre.'
    };
    const partialPolicy = Agg.normalizeLiveScoringPolicy({ partialCredit: true });

    // Part A WRONG + Part B RIGHT => 0/2 (incorrect), NOT half credit!
    const wrongClaimRightEvidence = Agg.gradePresentationResponse(
      { itemType: 'answer-evidence', answer: { answerIdx: 1, evidenceIdx: 0 } },
      question,
      partialPolicy
    );
    expect(wrongClaimRightEvidence.answerCorrect).toBe(false);
    expect(wrongClaimRightEvidence.evidenceCorrect).toBe(true);
    expect(wrongClaimRightEvidence.score).toBe(0);
    expect(wrongClaimRightEvidence.scoreFraction).toBe(0);
    expect(wrongClaimRightEvidence.status).toBe('incorrect');

    // Part A RIGHT + Part B WRONG => 1/2 (partially-correct) when partialCredit=true
    const rightClaimWrongEvidence = Agg.gradePresentationResponse(
      { itemType: 'answer-evidence', answer: { answerIdx: 0, evidenceIdx: 1 } },
      question,
      partialPolicy
    );
    expect(rightClaimWrongEvidence.score).toBe(1);
    expect(rightClaimWrongEvidence.status).toBe('partially-correct');

    // Part A RIGHT + Part B RIGHT => 2/2 (correct)
    const bothRight = Agg.gradePresentationResponse(
      { itemType: 'answer-evidence', answer: { answerIdx: 0, evidenceIdx: 0 } },
      question,
      partialPolicy
    );
    expect(bothRight.score).toBe(2);
    expect(bothRight.status).toBe('correct');
  });

  it('Fix 1, 3 & 4 wiring: QuizView, SubmissionInbox, and host files wire standards/grade/criteria/source and Inbox EBSR Part-A gate + 50% floor', () => {
    const quizSrc = fs.readFileSync(path.resolve(process.cwd(), 'view_quiz_source.jsx'), 'utf8');
    expect(quizSrc).toContain('studentCriteria: item.q.studentCriteria || []');
    expect(quizSrc).toContain('standards: effectiveStandards');
    expect(quizSrc).toContain('sourceExcerpt: item.q.sourceEvidence || effectiveSourceExcerpt');
    expect(quizSrc).toContain('targetStandards={generatedContent?.data?.targetStandards || props.standardsInput}');

    const inboxSrc = fs.readFileSync(path.resolve(process.cwd(), 'view_submission_inbox_source.jsx'), 'utf8');
    expect(inboxSrc).toContain('function siScoreToStatus(score)');
    expect(inboxSrc).toContain("n >= 50 ? 'partially-correct' : 'incorrect'");
    expect(inboxSrc).toContain('Part B supporting evidence requires a correct Part A answer for credit');
    expect(inboxSrc).toContain('submission-inbox-grade-level');
    expect(inboxSrc).toContain('submission-inbox-target-standards');
    expect(inboxSrc).toContain('gradeLevel: effectiveGrade');
    expect(inboxSrc).toContain('standards: effectiveStandards');

    for (const hostPath of ['AlloFlowANTI.txt', 'desktop/web-app/src/AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx']) {
      const hostSrc = fs.readFileSync(path.resolve(process.cwd(), hostPath), 'utf8');
      expect(hostSrc, hostPath).toContain('gradeLevel={gradeLevel}');
      expect(hostSrc, hostPath).toContain('standardsInput={standardsInput}');
    }
  });
});
