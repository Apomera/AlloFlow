import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';

const require2 = createRequire(import.meta.url);
const MODULES_DIR = resolve(process.cwd(), 'desktop/web-app/node_modules');
const React = require2(resolve(MODULES_DIR, 'react'));
const ReactDOMClient = require2(resolve(MODULES_DIR, 'react-dom/client'));
const act = React.act;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let AnchorChartView;
let AnchorChartHelpers;
let MemoryAidView;
let MemoryAidHelpers;
let TeacherHelpers;

const mountedRoots = [];

function mountEl(element) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = ReactDOMClient.createRoot(container);
  mountedRoots.push({ root, container });
  act(() => root.render(element));
  return container;
}

beforeAll(() => {
  window.React = React;
  globalThis.React = React;
  window.AlloModules = window.AlloModules || {};
  window.AlloLanguageContext = React.createContext({ t: (k) => k });
  window.__alloT = (k) => k;
  window.AlloIcons = window.AlloIcons || {};
  if (!window.URL.createObjectURL) window.URL.createObjectURL = () => 'blob:wave56';
  if (!window.URL.revokeObjectURL) window.URL.revokeObjectURL = () => {};

  new Function(readFileSync(resolve(process.cwd(), 'anchor_charts_module.js'), 'utf8'))();
  AnchorChartView = window.AlloModules.AnchorChartView;
  AnchorChartHelpers = window.AlloModules.AnchorChartHelpers;

  new Function(readFileSync(resolve(process.cwd(), 'memory_aid_module.js'), 'utf8'))();
  MemoryAidView = window.AlloModules.MemoryAidView;
  MemoryAidHelpers = window.AlloModules.MemoryAidHelpers;

  new Function(readFileSync(resolve(process.cwd(), 'teacher_module.js'), 'utf8'))();
  TeacherHelpers = window.AlloModules.TeacherAdventureWritingInternals;
});

afterEach(async () => {
  vi.restoreAllMocks();
  while (mountedRoots.length) {
    const { root, container } = mountedRoots.pop();
    await act(async () => root.unmount());
    container.remove();
  }
});

const MITOSIS_SRC = 'Mitosis divides a parent cell into two genetically identical daughter cells so multicellular organisms can grow and repair damaged tissues.';

describe('Wave 56A: Anchor Charts Interactive Grading & AI-Off Completion XP Rigor', () => {
  it('blocks non-effort answers on BOTH AI submit and AI-off Finish Chart while protecting ELL & science terms', async () => {
    expect(AnchorChartHelpers.isNonEffort('idk asdf')).toBe(true);
    expect(AnchorChartHelpers.isNonEffort('😂😂😂')).toBe(true);
    expect(AnchorChartHelpers.isNonEffort('有丝分裂产生两个相同的子细胞')).toBe(false);
    expect(AnchorChartHelpers.isNonEffort('DNA RNA ATP')).toBe(false);

    // Live AI-on non-effort block: 0 Gemini calls, 0 XP
    const callGemini = vi.fn();
    const addXp = vi.fn();
    const addToast = vi.fn();
    const fillerChart = {
      id: 'ac-filler',
      type: 'anchor-chart',
      data: {
        title: 'Mitosis',
        chartType: 'process',
        interactive: { armed: true, rubric: 'Explain how mitosis creates identical cells.' },
        sections: [{ id: 's1', label: 'Purpose', bullets: ['Growth', 'Repair'] }],
        studentAnswers: { s1: { 's1-bullet-0': 'idk', 's1-bullet-1': 'asdf' } }
      }
    };
    const hostAi = mountEl(React.createElement(AnchorChartView, {
      generatedContent: fillerChart,
      isTeacherMode: false,
      allowRuntimeAi: true,
      callGemini,
      handleNoteUpdate: vi.fn(),
      addXp,
      addToast,
      t: () => ''
    }));
    const submitBtn = [...hostAi.querySelectorAll('button')].find(b => b.textContent.includes('Submit for AI feedback'));
    await act(async () => submitBtn.click());
    expect(callGemini).not.toHaveBeenCalled();
    expect(addXp).not.toHaveBeenCalled();
    expect(addToast).toHaveBeenCalledWith(expect.stringMatching(/own words/i));

    // Live AI-off completion XP block on non-effort filler
    const addXpOff = vi.fn();
    const addToastOff = vi.fn();
    const hostOff = mountEl(React.createElement(AnchorChartView, {
      generatedContent: fillerChart,
      isTeacherMode: false,
      allowRuntimeAi: false,
      callGemini: null,
      handleNoteUpdate: vi.fn(),
      addXp: addXpOff,
      addToast: addToastOff,
      t: () => ''
    }));
    await act(async () => hostOff.querySelector('[data-anchor-finish="true"]').click());
    expect(addXpOff).not.toHaveBeenCalled();
    expect(addToastOff).toHaveBeenCalledWith(expect.stringMatching(/real answers/i));
  });

  it('reconciles accuracyScore/thoughtfulnessScore, partial completion, and verbatim copy caps with UDL prompt policy', () => {
    const prompt = AnchorChartHelpers.buildGradingPrompt({
      title: 'Mitosis',
      sectionList: '1. Purpose',
      rubric: 'Explain identical daughter cells.',
      answerBlock: 'Section: Purpose\n  1. Cells copy DNA.'
    });
    expect(prompt).toContain('UDL CONVENTIONS POLICY');
    expect(prompt).toContain('SEPARATE SCORE FROM TONE');

    // Accuracy floor cap: 20% accurate answer cannot earn 95 XP
    const lowAcc = AnchorChartHelpers.lockGrading(
      { strength: 'Nice effort.', growthNudge: 'Review mitosis.', accuracyScore: 20, thoughtfulnessScore: 25, suggestedXP: 95 },
      { totalPrompts: 2, filledCount: 2, answersText: 'Rocks melt underground.' }
    );
    expect(lowAcc.xp).toBe(0);
    expect(lowAcc.capsApplied).toContain('accuracy_floor_cap');

    // Partial completion + verbatim copy cap
    const copiedPartial = AnchorChartHelpers.lockGrading(
      { strength: 'Accurate terms.', growthNudge: 'Complete other sections.', accuracyScore: 85, thoughtfulnessScore: 80, suggestedXP: 110 },
      { totalPrompts: 4, filledCount: 1, answersText: MITOSIS_SRC, sourceText: MITOSIS_SRC }
    );
    expect(copiedPartial.verbatimCopyWarning).toBe(true);
    expect(copiedPartial.xp).toBeLessThanOrEqual(20);
    expect(copiedPartial.capsApplied).toEqual(expect.arrayContaining(['partial_completion_cap', 'verbatim_source_copy_cap']));
    expect(copiedPartial.growthNudge).toMatch(/own words/i);
  });

  it('renders anchor-feedback-integrity-notice when feedback carries verbatimCopyWarning', () => {
    const host = mountEl(React.createElement(AnchorChartView, {
      generatedContent: {
        id: 'ac-notice',
        type: 'anchor-chart',
        data: {
          title: 'Mitosis',
          chartType: 'reference',
          interactive: { armed: true, rubric: 'Explain mitosis.' },
          sections: [{ id: 's1', label: 'Overview', bullets: ['Division'] }],
          studentAnswers: { s1: { 's1-bullet-0': MITOSIS_SRC } },
          feedback: {
            strength: 'Focused on mitosis.',
            growthNudge: 'Summarize in your own words.',
            xpAwarded: 20,
            verbatimCopyWarning: true,
            capsApplied: ['verbatim_source_copy_cap']
          }
        }
      },
      isTeacherMode: false,
      allowRuntimeAi: false,
      callGemini: null,
      handleNoteUpdate: vi.fn(),
      t: () => ''
    }));
    const notice = host.querySelector('[data-testid="anchor-feedback-integrity-notice"]');
    expect(notice).not.toBeNull();
    expect(notice.textContent).toContain('Originality check');
  });
});

describe('Wave 56B: Memory Aid Feedback Rigor Gates (Pass-0, Acronym Protection, Verbatim Downgrade)', () => {
  const TAXONOMY_SRC = 'Biological classification orders organisms from broadest to most specific: Kingdom, Phylum, Class, Order, Family, Genus, and Species.';

  it('blocks filler drafts/reasoning while protecting consonant-only acronym mnemonics like KPCOFGS and non-Latin ELL', () => {
    expect(MemoryAidHelpers.isNonEffort('idk')).toBe(true);
    expect(MemoryAidHelpers.isNonEffort('???')).toBe(true);
    expect(MemoryAidHelpers.isNonEffort('😂😂😂')).toBe(true);
    expect(MemoryAidHelpers.isNonEffort('KPCOFGS')).toBe(false);
    expect(MemoryAidHelpers.isNonEffort('PEMDAS')).toBe(false);
    expect(MemoryAidHelpers.isNonEffort('植物利用阳光')).toBe(false);

    const fillerCard = { id: 'c1', target: 'Taxonomy', essentialFacts: ['7 ranks'], studentDraft: 'idk', studentReasoning: '' };
    expect(MemoryAidHelpers.feedbackReady(fillerCard, false).ok).toBe(false);

    const badReasoningCard = { id: 'c2', target: 'Taxonomy', essentialFacts: ['7 ranks'], studentDraft: 'KPCOFGS', studentReasoning: 'asdf' };
    expect(MemoryAidHelpers.feedbackReady(badReasoningCard, true).ok).toBe(false);

    const goodAcronymCard = { id: 'c3', target: 'Taxonomy', essentialFacts: ['7 ranks'], studentDraft: 'KPCOFGS', studentReasoning: 'First letters match Kingdom to Species.' };
    expect(MemoryAidHelpers.feedbackReady(goodAcronymCard, true)).toEqual({ ok: true, reason: '' });
  });

  it('injects UDL & SEPARATE STATUS FROM TONE in prompt and downgrades verbatim copy from aligned to needs-check', () => {
    const copiedCard = {
      id: 'c-copy',
      target: 'Taxonomy',
      essentialFacts: ['Kingdom, Phylum, Class, Order, Family, Genus, and Species.'],
      studentDraft: TAXONOMY_SRC,
      studentReasoning: ''
    };
    const prompt = MemoryAidHelpers.buildFeedbackPrompt(copiedCard, { gradeLevel: '7th Grade', sourceExcerpt: TAXONOMY_SRC });
    expect(prompt).toContain('UDL CONVENTIONS POLICY');
    expect(prompt).toContain('SEPARATE STATUS FROM TONE');

    const locked = MemoryAidHelpers.lockFeedback(
      { strength: 'Lists all ranks.', accuracyCheck: 'Exact match.', nextStep: 'Study tonight.', question: 'Which is broadest?', status: 'aligned' },
      copiedCard,
      { sourceExcerpt: TAXONOMY_SRC }
    );
    expect(locked.status).toBe('needs-check');
    expect(locked.verbatimCopyWarning).toBe(true);
    expect(locked.capsApplied).toContain('verbatim_source_copy_cap');
    expect(locked.nextStep).toMatch(/retrieval cue|acronym|own words/i);

    // Live MemoryAidView renders originality notice when feedback carries verbatimCopyWarning
    const host = mountEl(React.createElement(MemoryAidView, {
      generatedContent: {
        id: 'ma-view-1',
        type: 'memory-aid',
        data: {
          title: 'Taxonomy',
          sourceExcerpt: TAXONOMY_SRC,
          cards: [
            {
              ...copiedCard,
              factLocked: true,
              factVerified: true,
              feedback: { ...locked, createdAt: '2026-12-06T00:00:00Z' }
            }
          ]
        }
      },
      isTeacherMode: false,
      allowRuntimeAi: false,
      handleNoteUpdate: vi.fn(),
      addToast: vi.fn()
    }));
    const notice = host.querySelector('[data-testid="memory-aid-feedback-integrity-notice"]');
    expect(notice).not.toBeNull();
    expect(notice.textContent).toContain('Originality check');
  });
});

describe('Wave 56C: Teacher Dashboard Anchor Chart & Memory Aid Rollups + 60-Item Benchmark', () => {
  it('rolls Anchor Chart and Memory Aid verbatim-copy & needs-check flags into triage, integrity flags, and class summary', () => {
    const student = {
      id: 'stu-ac-ma',
      studentNickname: 'Riley',
      history: [
        {
          id: 'ac-1',
          type: 'anchor-chart',
          title: 'Mitosis Anchor',
          data: {
            sections: [{ id: 's1', label: 'Purpose', bullets: ['Growth'] }],
            feedback: { verbatimCopyWarning: true, capsApplied: ['verbatim_source_copy_cap'] }
          }
        },
        {
          id: 'ma-1',
          type: 'memory-aid',
          title: 'Plate Tectonics Aid',
          data: {
            cards: [
              {
                id: 'card-1',
                target: 'Plate tectonics',
                feedback: { status: 'needs-check', verbatimCopyWarning: true, capsApplied: ['verbatim_source_copy_cap'] }
              }
            ]
          }
        }
      ],
      responses: {}
    };

    const triage = TeacherHelpers.buildSupportTriage([student]);
    expect(triage.flagged).toHaveLength(1);
    expect(triage.flagged[0].reasons).toEqual(expect.arrayContaining([
      'Anchor Chart verbatim copy',
      'Memory Aid verbatim copy',
      'Memory Aid needs-check'
    ]));

    const flags = TeacherHelpers.collectStudentIntegrityFlags(student);
    expect(flags).toEqual(expect.arrayContaining(['Anchor Chart verbatim copy', 'Memory Aid verbatim copy']));

    const summary = TeacherHelpers.aggregateClassCrossTool([student]);
    expect(summary.verbatimCopyStudentCount).toBe(1);
  });

  it('passes all deterministic checks across all 60 items (14 surfaces) in offline benchmark JSON mode', () => {
    const out = execFileSync(process.execPath, [resolve(process.cwd(), 'dev-tools/grade_calibration_benchmark.cjs'), '--offline', '--json'], {
      encoding: 'utf8'
    });
    const parsed = JSON.parse(out);
    expect(parsed.summary.itemCount).toBeGreaterThanOrEqual(60);
    expect(parsed.summary.deterministicPassed).toBe(parsed.summary.deterministicTotal);
    const acRows = parsed.rows.filter(r => r.surface === 'anchor_chart');
    const maRows = parsed.rows.filter(r => r.surface === 'memory_aid');
    expect(acRows).toHaveLength(3);
    expect(maRows).toHaveLength(3);
    [...acRows, ...maRows].forEach(r => {
      expect(r.deterministicFailures).toEqual([]);
      expect(r.predictedBand).toBe(r.teacherBand);
    });
  });
});
