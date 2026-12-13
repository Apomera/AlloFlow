import { describe, it, expect, beforeAll } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
const AdventureRubric = require(path.resolve(process.cwd(), 'adventure_rubric_module.js'));
const StandardsProvider = require(path.resolve(process.cwd(), 'standards_provider_module.js'));
const StandardsContext = require(path.resolve(process.cwd(), 'standards_context_module.js'));

let ccssProvider = null;

beforeAll(() => {
  const ccssJson = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'standards_snapshots/ccss-ela.json'), 'utf8'));
  ccssProvider = StandardsProvider.createLocalProvider(ccssJson);
});

describe('AdventureRubric — defaults, grade bands, and CCSS resolution', () => {
  it('defaults Free Response to Standards-Aligned Workshop, Coaching-only (0%) grammar, and 2-pass grading', () => {
    const cfg = AdventureRubric.normalizeRigorConfig({});
    expect(cfg.rigorMode).toBe('standards');
    expect(cfg.rubricPreset).toBe('auto');
    expect(cfg.conventionsPolicy).toBe('coaching_0');
    expect(cfg.executionMode).toBe('two_pass');
    expect(cfg.allowRevision).toBe(true);
    expect(cfg.showSourceDrawer).toBe(true);
    expect(cfg.strictEvidenceCheck).toBe(true);
  });

  it('supports Casual/Exploratory Creative Play and Mastery Check modes', () => {
    const exp = AdventureRubric.normalizeRigorConfig({ rigorMode: 'exploratory' });
    expect(exp.allowRevision).toBe(false);
    expect(exp.strictEvidenceCheck).toBe(false);
    const mast = AdventureRubric.normalizeRigorConfig({ rigorMode: 'mastery' });
    expect(mast.allowRevision).toBe(true);
    expect(mast.strictEvidenceCheck).toBe(true);
  });

  it('normalizes K-12, College, and legacy grade strings accurately', () => {
    expect(AdventureRubric.normalizeGradeBand('Kindergarten').band).toBe('k2');
    expect(AdventureRubric.normalizeGradeBand('2nd Grade').band).toBe('k2');
    expect(AdventureRubric.normalizeGradeBand('5th Grade').band).toBe('35');
    expect(AdventureRubric.normalizeGradeBand('8th Grade').band).toBe('68');
    expect(AdventureRubric.normalizeGradeBand('11th Grade').band).toBe('912');
    expect(AdventureRubric.normalizeGradeBand('College').band).toBe('college');
    expect(AdventureRubric.normalizeGradeBand('Graduate Level').band).toBe('college');
  });

  it('resolves live CCSS-ELA W/RI/WHST/L standards from the shipped snapshot', () => {
    const std8 = AdventureRubric.resolveWritingStandards({
      gradeLevel: '8th Grade',
      inputMode: 'debate',
      conventionsPolicy: 'strict_35',
      provider: ccssProvider,
      standardsContextModule: StandardsContext
    });
    const codes = std8.allStandards.map(s => s.code);
    expect(codes).toContain('W.8.1');
    expect(codes).toContain('RI.8.1');
    expect(codes).toContain('L.8.1');
    expect(codes).toContain('L.8.2');
    expect(codes).toContain('L.8.3');
    expect(std8.allStandards.find(s => s.code === 'RI.8.1').source).toBe('ccss-snapshot');

    const sys10 = AdventureRubric.resolveWritingStandards({
      gradeLevel: '10th Grade',
      inputMode: 'system',
      conventionsPolicy: 'coaching_0',
      provider: ccssProvider,
      standardsContextModule: StandardsContext
    });
    const sysCodes = sys10.allStandards.map(s => s.code);
    expect(sysCodes).toContain('WHST.9-10.1');
    expect(sysCodes).toContain('RST.9-10.1');
    expect(sysCodes).not.toContain('L.9-10.1');
  });

  it('prioritizes teacher-provided standardsContext and preserves cognitive verbs', () => {
    const teacherCtx = StandardsContext.normalize({
      standards: [{
        code: 'NGSS MS-LS2-4',
        text: 'Construct an argument supported by empirical evidence that changes to physical or biological components of an ecosystem affect populations.'
      }]
    });
    const rubric = AdventureRubric.buildActiveRubric({
      gradeLevel: '7th Grade',
      inputMode: 'choice',
      standardsContext: teacherCtx,
      standardsContextModule: StandardsContext,
      provider: ccssProvider
    });
    expect(rubric.teacherStandards[0].code).toBe('NGSS MS-LS2-4');
    expect(rubric.resourceDirective).toContain('STANDARDS FIDELITY');
    expect(rubric.cognitiveVerbs.length).toBeGreaterThan(0);
  });
});

describe('AdventureRubric — 4-tier Grammar & Conventions weighting and anti-inflation gates', () => {
  const sampleTask = {
    archetype: 'constrained_decision',
    prompt: 'Choose Plan A or Plan B, cite two details from the reading, and explain why the other plan is riskier.',
    requiredMoves: [
      { id: 'claim', label: 'Choose Plan A or Plan B' },
      { id: 'evidence', label: 'Cite two reading details' },
      { id: 'warrant', label: 'Explain risk of rejected plan' }
    ]
  };

  it('never penalizes grammar in coaching_0 mode (UDL default)', () => {
    const rubric = AdventureRubric.buildActiveRubric({
      gradeLevel: '5th Grade',
      conventionsPolicy: 'coaching_0',
      provider: ccssProvider
    });
    const scored = AdventureRubric.scoreRubricEvaluation({
      relevanceStatus: 'on_task',
      rubricScores: {
        taskAndClaim: { level: 4, note: 'Clear choice.' },
        textualEvidence: { level: 4, note: 'Accurate quotes.' },
        reasoningAndThinking: { level: 4, note: 'Strong causal link.' },
        grammarConventions: { level: 1, note: 'Dictated run-on without periods.' }
      },
      requiredMovesStatus: [
        { id: 'claim', status: 'met' },
        { id: 'evidence', status: 'met' },
        { id: 'warrant', status: 'met' }
      ],
      evidenceChecks: [{ studentClaim: 'wetlands filter nitrates', status: 'accurate', paragraphRef: '¶2', note: 'Exact match.' }]
    }, { rubric, writingTask: sampleTask });

    expect(scored.weightedScore).toBe(4);
    expect(scored.band).toBe('exemplary');
    expect(scored.xpBase).toBe(100);
    expect(scored.capsApplied).not.toContain('strict_grammar_cap');
  });

  it('strictly caps weak grammar in strict_35 (35%) and language_50 (50%) modes', () => {
    const strictRubric = AdventureRubric.buildActiveRubric({
      gradeLevel: '8th Grade',
      conventionsPolicy: 'strict_35',
      provider: ccssProvider
    });
    const scoredStrict = AdventureRubric.scoreRubricEvaluation({
      relevanceStatus: 'on_task',
      rubricScores: {
        taskAndClaim: { level: 4, note: 'Clear.' },
        textualEvidence: { level: 4, note: 'Cited.' },
        reasoningAndThinking: { level: 4, note: 'Solid.' },
        grammarConventions: { level: 1, note: 'Severe fragments and tense breakdown.' }
      },
      requiredMovesStatus: [
        { id: 'claim', status: 'met' },
        { id: 'evidence', status: 'met' },
        { id: 'warrant', status: 'met' }
      ],
      evidenceChecks: [{ studentClaim: 'fact', status: 'accurate', paragraphRef: '¶1', note: 'Matches.' }]
    }, { rubric: strictRubric, writingTask: sampleTask });

    expect(scoredStrict.capsApplied).toContain('strict_grammar_cap');
    expect(scoredStrict.band).toBe('developing');
    expect(scoredStrict.score20).toBeLessThanOrEqual(11);
    expect(scoredStrict.shouldOfferRevision).toBe(true);

    const langRubric = AdventureRubric.buildActiveRubric({
      gradeLevel: '10th Grade',
      languageMode: 'Spanish',
      conventionsPolicy: 'language_50',
      provider: ccssProvider
    });
    expect(langRubric.criteria.find(c => c.id === 'grammarConventions').name).toContain('Spanish');
    const scoredLang = AdventureRubric.scoreRubricEvaluation({
      relevanceStatus: 'on_task',
      rubricScores: {
        taskAndClaim: { level: 4 },
        textualEvidence: { level: 4 },
        reasoningAndThinking: { level: 4 },
        grammarConventions: { level: 2, note: 'Multiple verb conjugation errors.' }
      },
      requiredMovesStatus: [
        { id: 'claim', status: 'met' },
        { id: 'evidence', status: 'met' },
        { id: 'warrant', status: 'met' }
      ],
      evidenceChecks: [{ studentClaim: 'fact', status: 'accurate', paragraphRef: '¶1', note: 'Matches.' }]
    }, { rubric: langRubric, writingTask: sampleTask });
    expect(scoredLang.capsApplied).toContain('language_focus_grammar_cap');
    expect(scoredLang.band).toBe('developing');
  });

  it('caps fabricated evidence (not_in_source) even when claim and reasoning are 4/4', () => {
    const rubric = AdventureRubric.buildActiveRubric({ gradeLevel: '7th Grade', provider: ccssProvider });
    const scored = AdventureRubric.scoreRubricEvaluation({
      relevanceStatus: 'on_task',
      rubricScores: {
        taskAndClaim: { level: 4 },
        textualEvidence: { level: 3 },
        reasoningAndThinking: { level: 4 },
        grammarConventions: { level: 4 }
      },
      evidenceChecks: [{ studentClaim: 'reading says 90% vanished', status: 'not_in_source', note: 'No such statistic in text.' }]
    }, { rubric, writingTask: sampleTask });

    expect(scored.capsApplied).toContain('fabricated_evidence_cap');
    expect(scored.band).toBe('developing');
    expect(scored.outcomeType).toBe('partial_success');
    expect(scored.xpBase).toBe(0);
  });

  it('2026-12-12 calibration: softens single citation mismatch when verified accurate evidence is also present, gives honest Developing +20 XP, includes FAIR CALIBRATION RULE and right-sized lengths', () => {
    const rubric = AdventureRubric.buildActiveRubric({ gradeLevel: '7th Grade', provider: ccssProvider });

    // 1. Mixed accurate + not_in_source evidence withholds Exemplary (<= 2.95) instead of collapsing to 2.40 / 0 XP.
    const mixed = AdventureRubric.scoreRubricEvaluation({
      relevanceStatus: 'on_task',
      rubricScores: {
        taskAndClaim: { level: 4 },
        textualEvidence: { level: 3 },
        reasoningAndThinking: { level: 4 },
        grammarConventions: { level: 4 }
      },
      evidenceChecks: [
        { studentClaim: 'wetlands filter nitrates', status: 'accurate', paragraphRef: '¶2', note: 'Matches.' },
        { studentClaim: 'extra detail', status: 'not_in_source', paragraphRef: '¶9', note: 'Not in ¶9.' }
      ]
    }, { rubric, writingTask: sampleTask });
    expect(mixed.capsApplied).toContain('partial_citation_mismatch_cap');
    expect(mixed.capsApplied).not.toContain('fabricated_evidence_cap');
    expect(mixed.weightedScore).toBe(2.95);
    expect(mixed.band).toBe('proficient');
    expect(mixed.xpBase).toBe(50);

    // 2. Honest uncapped Developing (3/3/2 = 2.60) earns 20 XP partial credit while still offering revision for 50–100 XP.
    const solidDev = AdventureRubric.scoreRubricEvaluation({
      relevanceStatus: 'on_task',
      rubricScores: { taskAndClaim: 3, textualEvidence: 3, reasoningAndThinking: 2 },
      evidenceChecks: [{ studentClaim: 'wetlands filter nitrates', status: 'accurate', paragraphRef: '¶2' }]
    }, { rubric, writingTask: sampleTask });
    expect(solidDev.weightedScore).toBe(2.6);
    expect(solidDev.band).toBe('developing');
    expect(solidDev.xpBase).toBe(20);
    expect(solidDev.shouldOfferRevision).toBe(true);

    // 3. Pass 1 & Single-Pass prompts carry fair-calibration guidance and Single-Pass includes the 3= Proficient descriptor.
    const pass1 = AdventureRubric.buildPass1EvaluationPrompt({
      rubric,
      sourceText: 'Wetlands filter agricultural runoff and cut nitrates by forty percent.',
      sceneText: 'Choose a watershed plan.',
      studentResponse: 'Protect the wetlands because the reading says they cut nitrates by forty percent.'
    });
    expect(pass1).toContain('FAIR CALIBRATION RULE:');
    expect(pass1).toContain('accurate outside background knowledge');

    const singlePass = AdventureRubric.buildSinglePassRubricDirective(rubric, sampleTask);
    expect(singlePass.promptBlock).toContain('| 3=');
    expect(singlePass.promptBlock).toMatch(/DO award Proficient \(3\)/);

    // 4. Right-sized per-turn suggestedLength for game pacing.
    expect(AdventureRubric.GRADE_BANDS['35'].suggestedLength).toContain('2–4 sentences');
    expect(AdventureRubric.GRADE_BANDS['68'].suggestedLength).toContain('3–5 sentences');
    expect(AdventureRubric.GRADE_BANDS['912'].suggestedLength).toContain('4–6 sentences');
  });

  it('awards 0 XP for off-task/refusal responses and enforces mandatory revision only on attempt 0 in Mastery Check', () => {
    const masteryRubric = AdventureRubric.buildActiveRubric({ gradeLevel: '6th Grade', rigorMode: 'mastery', provider: ccssProvider });
    const first = AdventureRubric.scoreRubricEvaluation({ relevanceStatus: 'refusal', rubricScores: {} }, { rubric: masteryRubric, writingTask: sampleTask, revisionAttempt: 0 });
    expect(first.xpBase).toBe(0);
    expect(first.outcomeType).toBe('misconception');
    expect(first.requireRevision).toBe(true);

    const second = AdventureRubric.scoreRubricEvaluation({ relevanceStatus: 'partial_task', rubricScores: { taskAndClaim: 2, textualEvidence: 1, reasoningAndThinking: 2 } }, { rubric: masteryRubric, writingTask: sampleTask, revisionAttempt: 1 });
    expect(second.requireRevision).toBe(false); // escape hatch prevents soft-lock!
    expect(second.shouldOfferRevision).toBe(true);
  });
});

describe('AdventureRubric — close-ended task validation, source numbering, preflight, and dashboard analytics', () => {
  it('replaces vague "What do you do?" tasks with close-ended structured fallbacks and rotates archetypes', () => {
    const normalized = AdventureRubric.validateAndNormalizeWritingTask({ prompt: 'What do you do?' }, 'The dam is leaking fast.', { dokLevel: 3 });
    expect(normalized.synthesizedFallback).toBe(true);
    expect(normalized.prompt.toLowerCase()).not.toBe('what do you do?');
    expect(normalized.requiredMoves.length).toBeGreaterThanOrEqual(2);

    const a1 = AdventureRubric.pickNextTaskArchetype({ inputMode: 'choice', gradeBand: '68', turnCount: 1, recentArchetypes: [] });
    const a2 = AdventureRubric.pickNextTaskArchetype({ inputMode: 'choice', gradeBand: '68', turnCount: 2, recentArchetypes: [a1.id] });
    expect(a2.id).not.toBe(a1.id);
  });

  it('numbers source paragraphs [¶1]..[¶N] and flags truncation honestly', () => {
    const src = 'Paragraph one about watersheds.\n\nParagraph two about nitrates.\n\nParagraph three about wetlands.';
    const bundle = AdventureRubric.formatNumberedSource(src, 28000);
    expect(bundle.paragraphs).toHaveLength(3);
    expect(bundle.formatted).toContain('[¶2] Paragraph two about nitrates.');
    expect(bundle.truncated).toBe(false);

    const huge = AdventureRubric.formatNumberedSource('A'.repeat(2500), 1200);
    expect(huge.truncated).toBe(true);
    expect(huge.formatted).toContain('Reading truncated');
  });

  it('catches non-effort inputs in Standards/Mastery modes but allows creative play in Exploratory mode', () => {
    expect(AdventureRubric.checkPreflightEffort('idk', { gradeLevel: '7th Grade', rigorMode: 'standards' }).ok).toBe(false);
    expect(AdventureRubric.checkPreflightEffort('I go left', { gradeLevel: '7th Grade', rigorMode: 'standards' }).warningCode).toBe('too_brief');
    expect(AdventureRubric.checkPreflightEffort('I go left', { gradeLevel: '7th Grade', rigorMode: 'exploratory' }).ok).toBe(true);
  });

  it('aggregates student portfolio, class insights, and XSS-safe HTML report', () => {
    const mkStudent = (name, evScore, misc, draft1Score, draft2Score) => ({
      studentNickname: name,
      history: [{
        type: 'adventure',
        title: 'Watershed Investigation',
        data: {
          snapshot: {
            level: 2,
            turnCount: 2,
            activeRubric: { gradeLabel: '7th Grade', rigorMode: 'standards', conventionsPolicy: 'coaching_0', standards: [{ code: 'RI.7.1' }] },
            history: [
              { type: 'scene', text: 'Scene 1', writingTask: { archetype: 'error_diagnosis', archetypeLabel: 'Spot & Fix the Flaw', prompt: 'Identify <script>alert(1)</script> flaw.' } },
              { type: 'choice', text: 'Fertilizer causes algae blooms.', source: 'freetext' },
              {
                type: 'feedback',
                text: 'Feedback',
                drafts: [{ attempt: 1, text: 'Draft 1', weightedScore: draft1Score }, { attempt: 2, text: 'Draft 2', weightedScore: draft2Score }],
                rubricEvaluation: {
                  weightedScore: draft2Score,
                  bandLabel: draft2Score >= 3 ? 'Proficient' : 'Developing',
                  outcomeType: draft2Score >= 3 ? 'strategic_success' : 'partial_success',
                  criteria: [
                    { id: 'taskAndClaim', name: 'Task & Claim', level: 3, weight: 0.25, coachingOnly: false },
                    { id: 'textualEvidence', name: 'Textual Evidence', level: evScore, weight: 0.35, coachingOnly: false }
                  ],
                  evidenceChecks: [{ studentClaim: 'algal blooms', status: evScore >= 3 ? 'accurate' : 'misread', paragraphRef: '¶2', note: 'Checked' }],
                  misconceptions: misc ? [misc] : [],
                  conceptsDemonstrated: ['eutrophication'],
                  revisionDirective: 'Cite paragraph 2.'
                }
              }
            ]
          }
        }
      }]
    });

    const s1 = mkStudent('Maya', 4, null, 2.2, 3.6);
    const s2 = mkStudent('Leo', 2, 'Confuses nitrates with oxygen', 1.8, 2.4);
    const s3 = mkStudent('Zoe', 2, 'Confuses nitrates with oxygen', 2.0, 2.0);
    const cls = AdventureRubric.aggregateClassAdventureAnalytics([s1, s2, s3]);
    expect(cls.studentsWithWriting).toBe(3);
    expect(cls.classMisconceptions[0].text).toBe('Confuses nitrates with oxygen');
    expect(cls.classMisconceptions[0].count).toBe(2);
    expect(cls.revisionImprovementRate).toBe(67);

    const html = AdventureRubric.renderAdventurePortfolioHtml(s1.history[0], { isTeacher: true, studentName: 'Maya' });
    expect(html).not.toContain('<script>');
    expect(html).toContain('Watershed Investigation');
    expect(html).toContain('3.60 / 4');
    expect(html).toContain('RI.7.1');
  });
});
