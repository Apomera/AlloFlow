// Wave 50 Track A regression gate:
// 1. DBQ Studio grading rigor parity (Pass-0 non-effort = 0 LLM calls / 0 XP,
//    not_yet tier = 0 XP, Developing = 0 XP, deterministic essay caps for
//    fabricated evidence / zero citations / rubric-average mismatch / unquoted
//    verbatim copying, quoted-citation non-penalty, standardsInput wiring,
//    grade-scoped elementary examples, UDL 0% + opt-in conventions selector).
// 2. Socratic rigor NaN fail-closed fix (scoreToProficiencyBand(NaN) -> 'Beginning').
// 3. Expanded 30-item Teacher Calibration Benchmark contract.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import { readFileSync } from 'node:fs';
import { loadAlloModule } from './setup.js';
import { React, ReactDOMClient, act } from './helpers/games_live_harness.js';

const HOST_FILES = ['AlloFlowANTI.txt', 'desktop/web-app/src/AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx'];

const SAMPLE_DOCS = [
  {
    id: 'A',
    title: 'Lowell Mill Rules, 1848',
    author: 'Hamilton Manufacturing Co.',
    date: '1848',
    excerpt: 'All operatives must begin work at five in the morning and remain at their looms until seven in the evening, with thirty minutes allowed for the midday meal.',
    questions: ['What hours did mill operatives work?'],
  },
  {
    id: 'B',
    title: 'Harriet Robinson Memoir',
    author: 'Harriet Hanson Robinson',
    date: '1898',
    excerpt: 'When the company announced a fifteen percent wage cut in 1836, more than a thousand young women marched out of the textile mills demanding fair pay.',
    questions: ['Why did workers walk out in 1836?'],
  },
];

let DbqView;
let DbqHelpers;
let SocraticRigor;
const mounts = [];

function mountComp(Comp, props) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = ReactDOMClient.createRoot(host);
  act(() => { root.render(React.createElement(Comp, props)); });
  mounts.push({ root, host });
  return { host, root };
}

beforeAll(() => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.React = React;
  window.AlloModules = window.AlloModules || {};
  loadAlloModule('socratic_rigor_module.js');
  loadAlloModule('view_dbq_module.js');
  DbqView = window.AlloModules.DbqView;
  DbqHelpers = DbqView && DbqView.helpers;
  SocraticRigor = window.AlloModules.SocraticRigor;
});

afterEach(() => {
  mounts.splice(0).forEach(({ root, host }) => {
    act(() => root.unmount());
    host.remove();
  });
});

describe('Wave 50 Track A: DBQ deterministic grading rigor helpers', () => {
  it('flags non-effort responses without false-flagging genuine or non-Latin text', () => {
    for (const bad of ['', '   ', 'idk', "I don't know", 'dunno', 'n/a', 'asdfasdf', 'qwerty', '???']) {
      expect(DbqHelpers.dbqIsNonEffortResponse(bad), JSON.stringify(bad)).toBe(true);
    }
    expect(DbqHelpers.dbqIsNonEffortResponse('Document A shows long 14-hour workdays.')).toBe(false);
    expect(DbqHelpers.dbqIsNonEffortResponse('光合作用将阳光转化为化学能。')).toBe(false);
    expect(DbqHelpers.dbqIsNonEffortResponse('La Revolución Industrial cambió el trabajo.')).toBe(false);
  });

  it('normalizes target standards and renders UDL 0% + opt-in conventions policy notes', () => {
    const stds = DbqHelpers.dbqNormalizeStandardsList('CCSS RH.9-10.1; CCSS W.9-10.1\nCCSS RH.9-10.1');
    expect(stds).toEqual(['CCSS RH.9-10.1', 'CCSS W.9-10.1']);
    expect(DbqHelpers.dbqConventionsPolicyNote('coaching_0', '10th Grade')).toContain('0% weight');
    expect(DbqHelpers.dbqConventionsPolicyNote('balanced_15', '10th Grade')).toContain('15% WEIGHT');
    expect(DbqHelpers.dbqConventionsPolicyNote('strict_35', '10th Grade')).toContain('35% WEIGHT');
    expect(DbqHelpers.dbqConventionsPolicyNote('language_50', '10th Grade')).toContain('50% WEIGHT');
  });

  it('catches unquoted verbatim excerpt copying while rewarding properly quoted evidence', () => {
    const copied = 'Document A says all operatives must begin work at five in the morning and remain at their looms until seven in the evening, with thirty minutes allowed for the midday meal. Document B says when the company announced a fifteen percent wage cut in 1836, more than a thousand young women marched out of the textile mills demanding fair pay.';
    const copyRes = DbqHelpers.dbqDetectExcerptCopyOverlap(copied, SAMPLE_DOCS);
    expect(copyRes.isExcessiveCopy).toBe(true);
    expect(copyRes.unquotedCopiedRatio).toBeGreaterThanOrEqual(0.7);

    const quoted = 'Lowell workers protested strict discipline and wage cuts. Document A states that operatives worked from "five in the morning" until "seven in the evening" with only thirty minutes for lunch, showing grueling control. Document B adds that after a fifteen percent pay cut, "more than a thousand young women marched out" to demand fair pay.';
    const quotedRes = DbqHelpers.dbqDetectExcerptCopyOverlap(quoted, SAMPLE_DOCS);
    expect(quotedRes.isExcessiveCopy).toBe(false);
  });

  it('applies deterministic essay caps and XP rules (4=40, 3=30, 2/1=0)', () => {
    // 1. Fabricated evidence (not_in_document) -> cap at 2, 0 XP
    const fabText = 'Document A proves mill owners paid college tuition for every worker while Document B proves loyalty.';
    const fabLocked = DbqHelpers.dbqLockEssayEvaluation(
      { overallScore: 4, rubricScores: { Thesis: 3, Evidence: 3 }, evidenceChecks: [{ doc: 'A', status: 'not_in_document', note: 'Not in Doc A' }] },
      { essayText: fabText, docs: SAMPLE_DOCS, gradeLevel: '10th Grade', liveQuotes: DbqHelpers.dbqVerifyEssayQuotes(fabText, SAMPLE_DOCS) }
    );
    expect(fabLocked.overallScore).toBe(2);
    expect(fabLocked.band).toBe('developing');
    expect(fabLocked.xpAwarded).toBe(0);
    expect(fabLocked.capsApplied).toContain('fabricated_doc_evidence_cap');

    // 2. Brief high-school essay citing zero documents -> cap at 1, 0 XP
    const briefText = 'Factory work was hard and workers wanted higher wages.';
    const briefLocked = DbqHelpers.dbqLockEssayEvaluation(
      { overallScore: 3, rubricScores: { Thesis: 3, Evidence: 3 }, evidenceChecks: [] },
      { essayText: briefText, docs: SAMPLE_DOCS, gradeLevel: '10th Grade', liveQuotes: DbqHelpers.dbqVerifyEssayQuotes(briefText, SAMPLE_DOCS) }
    );
    expect(briefLocked.overallScore).toBe(1);
    expect(briefLocked.band).toBe('not_yet');
    expect(briefLocked.xpAwarded).toBe(0);
    expect(briefLocked.capsApplied).toContain('no_doc_brief_not_yet_cap');

    // 3. Rubric-scores average mismatch -> lock overallScore
    const avgLocked = DbqHelpers.dbqLockEssayEvaluation(
      { overallScore: 4, rubricScores: { Thesis: 2, Evidence: 2, Analysis: 2 }, evidenceChecks: [{ doc: 'A', status: 'accurate' }] },
      { essayText: 'Document A shows long hours in Lowell textile mills.', docs: SAMPLE_DOCS, gradeLevel: '10th Grade', liveQuotes: DbqHelpers.dbqVerifyEssayQuotes('Document A shows long hours in Lowell textile mills.', SAMPLE_DOCS) }
    );
    expect(avgLocked.overallScore).toBe(2);
    expect(avgLocked.xpAwarded).toBe(0);
    expect(avgLocked.capsApplied).toContain('rubric_average_developing_cap');

    // 4. Unquoted verbatim copy -> cap at 2, verbatimCopyWarning = true, 0 XP
    const copied = 'Document A says all operatives must begin work at five in the morning and remain at their looms until seven in the evening, with thirty minutes allowed for the midday meal. Document B says when the company announced a fifteen percent wage cut in 1836, more than a thousand young women marched out of the textile mills demanding fair pay.';
    const copyLocked = DbqHelpers.dbqLockEssayEvaluation(
      { overallScore: 4, rubricScores: { Thesis: 4, Evidence: 4 }, evidenceChecks: [{ doc: 'A', status: 'accurate' }, { doc: 'B', status: 'accurate' }] },
      { essayText: copied, docs: SAMPLE_DOCS, gradeLevel: '8th Grade', liveQuotes: DbqHelpers.dbqVerifyEssayQuotes(copied, SAMPLE_DOCS) }
    );
    expect(copyLocked.overallScore).toBe(2);
    expect(copyLocked.xpAwarded).toBe(0);
    expect(copyLocked.verbatimCopyWarning).toBe(true);
    expect(copyLocked.capsApplied).toContain('verbatim_excerpt_copy_cap');

    // 5. Grounded multi-doc essay -> 3/4 (+30 XP) and 4/4 (+40 XP)
    const goodText = 'Workers struck because long hours and pay cuts threatened their rights. Document A shows shifts ran from "five in the morning" to "seven in the evening," while Document B explains that "more than a thousand young women marched out" after an 1836 wage cut.';
    const profLocked = DbqHelpers.dbqLockEssayEvaluation(
      { overallScore: 3, rubricScores: { Thesis: 3, Evidence: 3 }, evidenceChecks: [{ doc: 'A', status: 'accurate' }, { doc: 'B', status: 'accurate' }] },
      { essayText: goodText, docs: SAMPLE_DOCS, gradeLevel: '10th Grade', liveQuotes: DbqHelpers.dbqVerifyEssayQuotes(goodText, SAMPLE_DOCS) }
    );
    expect(profLocked.overallScore).toBe(3);
    expect(profLocked.xpAwarded).toBe(30);
    expect(profLocked.capsApplied).toEqual([]);

    const exempLocked = DbqHelpers.dbqLockEssayEvaluation(
      { overallScore: 4, rubricScores: { Thesis: 4, Evidence: 4 }, evidenceChecks: [{ doc: 'A', status: 'accurate' }, { doc: 'B', status: 'accurate' }] },
      { essayText: goodText, docs: SAMPLE_DOCS, gradeLevel: '10th Grade', liveQuotes: DbqHelpers.dbqVerifyEssayQuotes(goodText, SAMPLE_DOCS) }
    );
    expect(exempLocked.overallScore).toBe(4);
    expect(exempLocked.xpAwarded).toBe(40);
    expect(exempLocked.capsApplied).toEqual([]);

    // 6. dbqCheckedFeedback permits not_yet rating tier
    expect(DbqHelpers.dbqCheckedFeedback({ overallRating: 'not_yet', analysisFeedback: 'Try again.' }, '_docFeedback_A').overallRating).toBe('not_yet');
  });
});

describe('Wave 50 Track A: Mounted DbqView Pass-0, standards injection, grade-scoping & conventions UI', () => {
  function mountDbq({ essayText = '', isTeacherMode = false, callGemini = vi.fn(), handleScoreUpdate = vi.fn(), onUpdateResource = vi.fn() } = {}) {
    const resId = 'dbq-w50';
    let responses = { [resId]: { _essayText: essayText } };
    function Harness() {
      const [sr, setSr] = React.useState(responses);
      responses = sr;
      return React.createElement(DbqView, {
        generatedContent: {
          id: resId,
          type: 'dbq',
          title: 'Lowell Mill Workers DBQ',
          data: {
            essentialQuestion: 'Why did Lowell textile workers organize protests in the 1830s?',
            backgroundContext: 'Early industrialization reshaped New England textile labor.',
            documents: SAMPLE_DOCS,
            synthesisPrompt: 'Using at least two documents, explain why Lowell mill workers protested.',
            rubric: [
              { criteria: 'Thesis', 1: 'No claim', 2: 'Partial claim', 3: 'Clear claim', 4: 'Nuanced claim' },
              { criteria: 'Evidence', 1: 'No docs', 2: 'One doc', 3: 'Two docs', 4: 'Multiple corroborated docs' },
            ],
          },
        },
        studentResponses: sr,
        handleStudentInput: (id, key, val) => setSr(prev => ({ ...prev, [id]: { ...(prev[id] || {}), [key]: val } })),
        callGemini,
        cleanJson: (s) => s,
        addToast: vi.fn(),
        handleScoreUpdate,
        gradeLevel: '10th Grade',
        standardsInput: 'CCSS RH.9-10.1; CCSS W.9-10.1',
        t: () => '',
        isTeacherMode,
        onUpdateResource,
      });
    }
    const { host } = mountComp(Harness, {});
    return { host, callGemini, handleScoreUpdate, onUpdateResource };
  }

  it('short-circuits non-effort essay ("idk") with 0 LLM calls and 0 XP', async () => {
    const callGemini = vi.fn(async () => '{}');
    const handleScoreUpdate = vi.fn();
    const { host } = mountDbq({ essayText: 'idk', callGemini, handleScoreUpdate });
    const essayTab = [...host.querySelectorAll('button[role="tab"]')].find(b => /Essay/i.test(b.textContent || ''));
    act(() => essayTab.click());
    const gradeBtn = [...host.querySelectorAll('button')].find(b => /Get AI Feedback/i.test(b.textContent || ''));
    await act(async () => { gradeBtn.click(); });
    expect(callGemini).not.toHaveBeenCalled();
    expect(handleScoreUpdate).not.toHaveBeenCalled();
    expect(host.textContent).toContain('1/4');
    expect(host.textContent).toContain('Revise to reach Proficient');
  });

  it('wires standardsInput, strips elementary leniency anchor on 10th Grade, caps fabricated evidence to 2/4 (0 XP), and awards +30 XP for proficient essays', async () => {
    let capturedPrompt = '';
    const callGeminiFab = vi.fn(async (prompt) => {
      capturedPrompt = prompt;
      return JSON.stringify({
        overallScore: 4,
        rubricScores: { Thesis: 3, Evidence: 3 },
        strengths: ['Attempted thesis'],
        improvements: ['Verify Document A'],
        thesisFeedback: 'Clear claim.',
        evidenceFeedback: 'Check Document A carefully.',
        evidenceChecks: [{ doc: 'A', status: 'not_in_document', note: 'Doc A does not mention vacation.' }],
        nextSteps: 'Cite Document A accurately.',
      });
    });
    const scoreFab = vi.fn();
    const { host: hFab } = mountDbq({
      essayText: 'Document A proves owners gave paid vacation and Document B shows workers stayed loyal.',
      callGemini: callGeminiFab,
      handleScoreUpdate: scoreFab,
    });
    act(() => [...hFab.querySelectorAll('button[role="tab"]')].find(b => /Essay/i.test(b.textContent || '')).click());
    await act(async () => { [...hFab.querySelectorAll('button')].find(b => /Get AI Feedback/i.test(b.textContent || '')).click(); });

    expect(callGeminiFab).toHaveBeenCalledTimes(1);
    expect(capturedPrompt).toContain('CCSS RH.9-10.1');
    expect(capturedPrompt).toContain('SEPARATE SCORE FROM TONE');
    expect(capturedPrompt).toContain('UDL CONVENTIONS POLICY');
    expect(capturedPrompt).not.toContain('2nd grader');
    expect(scoreFab).not.toHaveBeenCalled();
    expect(hFab.textContent).toContain('2/4');

    const callGeminiGood = vi.fn(async () => JSON.stringify({
      overallScore: 3,
      rubricScores: { Thesis: 3, Evidence: 3 },
      strengths: ['Strong two-document synthesis'],
      improvements: ['Add sourcing context'],
      thesisFeedback: 'Clear historical thesis.',
      evidenceFeedback: 'Accurately cites Doc A and Doc B.',
      evidenceChecks: [{ doc: 'A', status: 'accurate', note: 'Accurate.' }, { doc: 'B', status: 'accurate', note: 'Accurate.' }],
      nextSteps: 'Discuss author perspective.',
    }));
    const scoreGood = vi.fn();
    const { host: hGood } = mountDbq({
      essayText: 'Lowell workers organized strikes because long hours and pay cuts harmed workers. Document A records shifts from "five in the morning" to "seven in the evening," while Document B explains that "more than a thousand young women marched out" after the 1836 wage cut.',
      callGemini: callGeminiGood,
      handleScoreUpdate: scoreGood,
    });
    act(() => [...hGood.querySelectorAll('button[role="tab"]')].find(b => /Essay/i.test(b.textContent || '')).click());
    await act(async () => { [...hGood.querySelectorAll('button')].find(b => /Get AI Feedback/i.test(b.textContent || '')).click(); });
    expect(scoreGood).toHaveBeenCalledWith(30, 'DBQ Synthesis Essay', 'dbq-essay-dbq-w50');
    expect(hGood.textContent).toContain('3/4');
  });

  it('renders teacher-only Writing conventions weight selector in Rubric tab and persists changes', () => {
    const onUpdateResource = vi.fn();
    const { host } = mountDbq({ isTeacherMode: true, onUpdateResource });
    const rubricTab = [...host.querySelectorAll('button[role="tab"]')].find(b => /Rubric/i.test(b.textContent || ''));
    act(() => rubricTab.click());
    const select = host.querySelector('[data-dbq-conventions-select]');
    expect(select).toBeTruthy();
    expect(select.className).toContain('min-h-11');
    expect(select.value).toBe('coaching_0');
    act(() => {
      select.value = 'strict_35';
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(onUpdateResource).toHaveBeenCalledTimes(1);
    const [calledId, updater] = onUpdateResource.mock.calls[0];
    expect(calledId).toBe('dbq-w50');
    const updated = updater({ id: 'dbq-w50', type: 'dbq', data: { documents: SAMPLE_DOCS } });
    expect(updated.data.conventionsPolicy).toBe('strict_35');
  });
});

describe('Wave 50 Track A: Socratic NaN fail-closed, 3-host DbqView standardsInput wiring & 30-item benchmark', () => {
  it('Socratic scoreToProficiencyBand fails closed to Beginning for non-finite inputs', () => {
    expect(SocraticRigor.scoreToProficiencyBand(NaN)).toBe('Beginning');
    expect(SocraticRigor.scoreToProficiencyBand('not-a-number')).toBe('Beginning');
    expect(SocraticRigor.scoreToProficiencyBand(undefined)).toBe('Beginning');
    expect(SocraticRigor.scoreToProficiencyBand(51)).toBe('Beginning');
    expect(SocraticRigor.scoreToProficiencyBand(52)).toBe('Developing');
    expect(SocraticRigor.scoreToProficiencyBand(72)).toBe('Proficient');
    expect(SocraticRigor.scoreToProficiencyBand(88)).toBe('Exemplary');
  });

  it('wires standardsInput into DbqView across all 3 host files and maintains 30-item calibration dataset', () => {
    for (const hostPath of HOST_FILES) {
      const src = readFileSync(hostPath, 'utf8');
      const idx = indexOfOrThrow(src, 'window.AlloModules.DbqView, {', { file: hostPath });
      expect(idx, hostPath).toBeGreaterThan(0);
      const propsSlice = src.slice(idx, idx + 450);
      expect(propsSlice, hostPath).toContain('gradeLevel, standardsInput, t');
    }

    const sample = JSON.parse(readFileSync('tests/fixtures/grading_calibration_sample.json', 'utf8'));
    expect(sample.items.length).toBeGreaterThanOrEqual(30);
    expect(sample.items.filter(x => x.surface === 'dbq_essay').length).toBe(5);
    expect(sample.items.filter(x => x.surface === 'socratic_band').length).toBe(1);
  });
});
