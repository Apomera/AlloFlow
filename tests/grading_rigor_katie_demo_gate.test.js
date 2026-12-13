import { describe, it, expect, beforeAll } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
const AdventureRubric = require(path.resolve(process.cwd(), 'adventure_rubric_module.js'));
const StandardsProvider = require(path.resolve(process.cwd(), 'standards_provider_module.js'));

let ccssProvider = null;

beforeAll(() => {
  const ccssJson = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'standards_snapshots/ccss-ela.json'), 'utf8'));
  ccssProvider = StandardsProvider.createLocalProvider(ccssJson);
});

describe('Grading Rigor Phase 1 — Katie demo regression gate (Adventure A1–A5)', () => {
  const sourceReading = [
    'In 1889, heavy silt accumulation blocked the lower spillway gates of the Mill Creek reservoir.',
    'Engineers found that reinforcing the masonry buttresses reduced lateral water pressure by forty percent, whereas draining the basin too rapidly caused downstream embankment collapse.',
    'Historical records confirm that gradual controlled release paired with silt dredging prevented flooding in three neighboring towns.'
  ].join('\n\n');

  const sourceBundle = AdventureRubric.formatNumberedSource(sourceReading, 28000);

  const storyScene = 'Captain Elena bangs her fist on the council map. "Listen to me," she warns. "Heavy spring rain could crack the valley dam if the reservoir fills up fast. We have to act tonight." The mayor turns to you and asks what the council should do.';

  const writingTask = {
    archetype: 'constrained_decision',
    prompt: 'Recommend a specific plan for the town council using evidence from the reading, and explain why it is safer than an alternative.',
    requiredMoves: [
      { id: 'claim', label: 'State your specific plan' },
      { id: 'evidence', label: 'Cite accurate evidence from the reading' },
      { id: 'warrant', label: 'Explain why it is safer than an alternative' }
    ]
  };

  it('A5/A2: flags Katie-style one-sentence paraphrase of a character line and caps at Not Yet (0 XP) even if LLM inflates scores', () => {
    const rubric = AdventureRubric.buildActiveRubric({ gradeLevel: '8th Grade', provider: ccssProvider });
    const katieParaphrase = 'I agree with Captain Elena that the town council needs to act tonight because heavy spring rain could crack the valley dam if the reservoir fills up fast.';

    const echo = AdventureRubric.detectSceneEchoOverlap(katieParaphrase, storyScene, writingTask.prompt, sourceReading);
    expect(echo.isSceneEcho).toBe(true);
    expect(echo.sourceOnlyHits).toBe(0);
    expect(echo.sceneOverlapRatio).toBeGreaterThanOrEqual(0.7);

    // Even if a lenient model attempts to award 3s/4s, the deterministic gate locks Not Yet & 0 XP.
    const scored = AdventureRubric.scoreRubricEvaluation({
      relevanceStatus: 'on_task',
      rubricScores: {
        taskAndClaim: { level: 3, note: 'Picked a direction.' },
        textualEvidence: { level: 3, note: 'Mentioned the dam.' },
        reasoningAndThinking: { level: 3, note: 'Mentioned rain.' }
      },
      evidenceChecks: [{ studentClaim: 'heavy spring rain could crack the valley dam', status: 'partial', note: 'From scene.' }]
    }, {
      rubric,
      writingTask,
      studentResponse: katieParaphrase,
      sceneText: storyScene,
      sourceText: sourceReading,
      sourceBundle
    });

    expect(scored.band).toBe('not_yet');
    expect(scored.xpBase).toBe(0);
    expect(scored.weightedScore).toBeLessThan(1.75);
    expect(scored.capsApplied).toContain('scene_echo_cap');
    expect(scored.sceneEchoWarning).toBe(true);
    expect(scored.revisionDirective).toMatch(/cite a specific fact from the reading/i);
  });

  it('A2 UDL/RACE guardrail: does NOT falsely cap a RACE response that restates 6+ scene words and adds reading evidence + reasoning', () => {
    const rubric = AdventureRubric.buildActiveRubric({ gradeLevel: '8th Grade', provider: ccssProvider });
    const raceResponse = 'I agree with Captain Elena that the town council must act before heavy spring rain fills the reservoir, so we should pair gradual controlled release with silt dredging. Paragraph 2 and 3 explain that draining rapidly causes embankment collapse, while controlled release prevented flooding in three towns.';

    const echo = AdventureRubric.detectSceneEchoOverlap(raceResponse, storyScene, writingTask.prompt, sourceReading);
    expect(echo.isSceneEcho).toBe(false);
    expect(echo.sourceOnlyHits).toBeGreaterThanOrEqual(3);

    const scored = AdventureRubric.scoreRubricEvaluation({
      relevanceStatus: 'on_task',
      rubricScores: {
        taskAndClaim: { level: 4, note: 'Clear plan.' },
        textualEvidence: { level: 4, note: 'Cited ¶2 and ¶3 accurately.' },
        reasoningAndThinking: { level: 3, note: 'Connected evidence to safety.' }
      },
      requiredMovesStatus: [
        { id: 'claim', status: 'met' },
        { id: 'evidence', status: 'met' },
        { id: 'warrant', status: 'met' }
      ],
      evidenceChecks: [{ studentClaim: 'gradual controlled release with silt dredging prevented flooding', status: 'accurate', paragraphRef: '¶3', note: 'Matches.' }]
    }, {
      rubric,
      writingTask,
      studentResponse: raceResponse,
      sceneText: storyScene,
      sourceText: sourceReading,
      sourceBundle
    });

    expect(scored.capsApplied).not.toContain('scene_echo_cap');
    expect(scored.band).toBe('exemplary');
    expect(scored.xpBase).toBe(100);
  });

  it('A1: drops "or scene" from K–2 textualEvidence level 4 and enforces SCENE-ECHO RULE in Pass 1 & Single-Pass prompts', () => {
    expect(AdventureRubric.GRADE_BANDS.k2.descriptors.textualEvidence[4]).not.toMatch(/or scene/i);
    expect(AdventureRubric.GRADE_BANDS.k2.descriptors.textualEvidence[4]).toMatch(/directly from the reading/i);

    const rubricWithSource = AdventureRubric.buildActiveRubric({ gradeLevel: '2nd Grade', hasSourceText: true, provider: ccssProvider });
    expect(rubricWithSource.criteria.find(c => c.id === 'textualEvidence').levels[4]).not.toMatch(/or scene/i);

    const rubricTopicOnly = AdventureRubric.buildActiveRubric({ gradeLevel: '2nd Grade', hasSourceText: false, provider: ccssProvider });
    expect(rubricTopicOnly.criteria.find(c => c.id === 'textualEvidence').levels[4]).toMatch(/beyond repeating the prompt/i);

    const pass1 = AdventureRubric.buildPass1EvaluationPrompt({
      rubric: rubricWithSource,
      sourceBundle,
      sourceText: sourceReading,
      sceneText: storyScene,
      writingTask,
      studentResponse: 'Heavy spring rain could crack the valley dam if the reservoir fills fast.'
    });
    expect(pass1).toContain('SCENE-ECHO RULE:');
    expect(pass1).toContain('SCENE ECHO ALERT:');

    const singlePass = AdventureRubric.buildSinglePassRubricDirective(rubricWithSource, writingTask, {
      sceneEchoAlert: 'SCENE ECHO ALERT: test'
    });
    expect(singlePass.promptBlock).toContain('SCENE-ECHO RULE:');
    expect(singlePass.promptBlock).toContain('SCENE ECHO ALERT: test');
  });

  it('A3: alerts Pass 1 on brief drafts and caps bypassed ultra-brief fragments without punishing concise proficient answers', () => {
    const rubric = AdventureRubric.buildActiveRubric({ gradeLevel: '8th Grade', provider: ccssProvider }); // minWords=14, ultraBriefFloor=7

    const ultraBrief = 'Dredge silt first.';
    const pass1Brief = AdventureRubric.buildPass1EvaluationPrompt({
      rubric,
      sourceBundle,
      sourceText: sourceReading,
      sceneText: storyScene,
      writingTask,
      studentResponse: ultraBrief,
      bypassedBriefWarning: true
    });
    expect(pass1Brief).toContain('BRIEF DRAFT ALERT:');

    const scoredUltraBrief = AdventureRubric.scoreRubricEvaluation({
      relevanceStatus: 'on_task',
      rubricScores: { taskAndClaim: 3, textualEvidence: 3, reasoningAndThinking: 3 }
    }, {
      rubric,
      writingTask,
      studentResponse: ultraBrief,
      sceneText: storyScene,
      sourceText: sourceReading,
      sourceBundle,
      bypassedBriefWarning: true
    });
    expect(scoredUltraBrief.capsApplied).toContain('ultra_brief_cap');
    expect(scoredUltraBrief.band).toBe('developing');
    expect(scoredUltraBrief.xpBase).toBe(0);

    // Concise 11-word high-precision response (below 14 minWords, above 7 ultraBriefFloor) is NOT deterministically capped
    const conciseProficient = 'Dredge silt and reinforce masonry buttresses (¶2) to cut pressure 40%.';
    const scoredConcise = AdventureRubric.scoreRubricEvaluation({
      relevanceStatus: 'on_task',
      rubricScores: { taskAndClaim: 3, textualEvidence: 4, reasoningAndThinking: 3 },
      evidenceChecks: [{ studentClaim: 'reinforce buttresses cuts pressure 40%', status: 'accurate', paragraphRef: '¶2', note: 'Matches.' }]
    }, {
      rubric,
      writingTask,
      studentResponse: conciseProficient,
      sceneText: storyScene,
      sourceText: sourceReading,
      sourceBundle,
      bypassedBriefWarning: true
    });
    expect(scoredConcise.capsApplied).not.toContain('ultra_brief_cap');
    expect(scoredConcise.band).toBe('proficient');
    expect(scoredConcise.xpBase).toBe(50);
  });

  it('A4: awards fair partial credit (20 XP) for honest uncapped Developing drafts, keeps capped/Not Yet at 0 XP, and closes the missing-rubric XP fallback leak in handlers', () => {
    const stdRubric = AdventureRubric.buildActiveRubric({ gradeLevel: '7th Grade', rigorMode: 'standards', provider: ccssProvider });
    // 2026-12-12 calibration: honest, uncapped Developing attempts earn 20 XP partial credit
    // (while ultra-brief, scene-echo, verbatim-copy, fabricated-only, strict-grammar-capped, and Not Yet stay at 0 XP).
    const devScored = AdventureRubric.scoreRubricEvaluation({
      relevanceStatus: 'partial_task',
      rubricScores: { taskAndClaim: 2, textualEvidence: 2, reasoningAndThinking: 2 }
    }, { rubric: stdRubric, writingTask });
    expect(devScored.band).toBe('developing');
    expect(devScored.xpBase).toBe(20);
    expect(devScored.shouldOfferRevision).toBe(true);

    const cappedDev = AdventureRubric.scoreRubricEvaluation({
      relevanceStatus: 'on_task',
      rubricScores: { taskAndClaim: 3, textualEvidence: 1, reasoningAndThinking: 3 }
    }, { rubric: stdRubric, writingTask });
    expect(cappedDev.capsApplied).toContain('missing_evidence_cap');
    expect(cappedDev.band).toBe('developing');
    expect(cappedDev.xpBase).toBe(0);

    const expRubric = AdventureRubric.buildActiveRubric({ gradeLevel: '7th Grade', rigorMode: 'exploratory', provider: ccssProvider });
    const expScored = AdventureRubric.scoreRubricEvaluation({
      relevanceStatus: 'partial_task',
      rubricScores: { taskAndClaim: 2, textualEvidence: 2, reasoningAndThinking: 2 }
    }, { rubric: expRubric, writingTask });
    expect(expScored.band).toBe('developing');
    expect(expScored.xpBase).toBe(25);

    const handlerSource = fs.readFileSync(path.resolve(process.cwd(), 'adventure_handlers_source.jsx'), 'utf8');
    expect(handlerSource).toContain('} else if (isRigorousMode && adventureFreeResponseEnabled) {');
    expect(handlerSource).toContain('data.needsTeacherReview = true;');
    expect(handlerSource).toContain("data.rubricFallbackReason = 'missing_rubric_scores';");

    const sessionSource = fs.readFileSync(path.resolve(process.cwd(), 'adventure_session_handlers_source.jsx'), 'utf8');
    expect(sessionSource).toContain('data.needsTeacherReview === true ? { needsTeacherReview: true');

    const viewSource = fs.readFileSync(path.resolve(process.cwd(), 'view_adventure_source.jsx'), 'utf8');
    expect(viewSource).toContain('data-adventure-needs-teacher-review');
    expect(viewSource).toContain('data-adventure-scene-echo-notice');
  });
});
