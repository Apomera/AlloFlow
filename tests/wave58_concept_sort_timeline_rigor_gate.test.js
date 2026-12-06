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

let ConceptSortView;
let TimelineView;
let ConceptSortReviewCard;
let TimelineReviewCard;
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
  if (!window.URL.createObjectURL) window.URL.createObjectURL = () => 'blob:wave58';
  if (!window.URL.revokeObjectURL) window.URL.revokeObjectURL = () => {};

  new Function(readFileSync(resolve(process.cwd(), 'view_concept_sort_module.js'), 'utf8'))();
  ConceptSortView = window.AlloModules.ConceptSortView;

  new Function(readFileSync(resolve(process.cwd(), 'view_timeline_module.js'), 'utf8'))();
  TimelineView = window.AlloModules.TimelineView;

  new Function(readFileSync(resolve(process.cwd(), 'teacher_module.js'), 'utf8'))();
  ConceptSortReviewCard = window.AlloModules.ConceptSortReviewCard;
  TimelineReviewCard = window.AlloModules.TimelineReviewCard;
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

const CS_DATA = {
  categories: [
    { id: 'm', label: 'Mammals' },
    { id: 'a', label: 'Amphibians' }
  ],
  items: [
    { id: 'i1', content: 'Whale', categoryId: 'm' },
    { id: 'i2', content: 'Bat', categoryId: 'm' },
    { id: 'i3', content: 'Dolphin', categoryId: 'm' },
    { id: 'i4', content: 'Frog', categoryId: 'a' },
    { id: 'i5', content: 'Salamander', categoryId: 'a' },
    { id: 'i6', content: 'Toad', categoryId: 'a' }
  ]
};

const TL_ITEMS = [
  { date: '1765', event: 'Parliament enacted the Stamp Act taxing printed colonial legal papers and newspapers, which caused immediate boycotts.' },
  { date: '1773', event: 'Boston colonists protested British tea taxes by dumping tea chests into the harbor, which led to strict port closures.' }
];

describe('Wave 58A: Concept Sort & Timeline Non-Effort, Card/Event Echo & Portfolio Notices', () => {
  it('blocks filler with rule keywords and pure card-list echo in ConceptSortView while preserving ELL & genuine rules', () => {
    const filler = ConceptSortView.helpers.conceptSortAuditReasoning('idk because rule asdf', CS_DATA);
    expect(filler.isNonEffort).toBe(true);
    expect(filler.hasRuleOrPattern).toBe(false);
    expect(filler.band).toBe('not_yet');
    expect(filler.capsApplied).toContain('non_effort_cap');

    const echo = ConceptSortView.helpers.conceptSortAuditReasoning('Mammals: Whale, Bat, Dolphin. Amphibians: Frog, Salamander, Toad.', CS_DATA);
    expect(echo.isNonEffort).toBe(false);
    expect(echo.verbatimCopyWarning).toBe(true);
    expect(echo.hasRuleOrPattern).toBe(false);
    expect(echo.band).toBe('developing');
    expect(echo.capsApplied).toContain('verbatim_source_copy_cap');

    const good = ConceptSortView.helpers.conceptSortAuditReasoning(
      'Whale and Bat belong to Mammals because both nurse their young, whereas Frog and Salamander are Amphibians that start life in water.',
      CS_DATA
    );
    expect(good.isNonEffort).toBe(false);
    expect(good.verbatimCopyWarning).toBe(false);
    expect(good.hasRuleOrPattern).toBe(true);
    expect(good.band).toBe('proficient');

    const ell = ConceptSortView.helpers.conceptSortAuditReasoning('哺乳动物用母乳喂养幼崽', CS_DATA);
    expect(ell.isNonEffort).toBe(false);

    const html = ConceptSortView.helpers.conceptSortBuildPortfolioHtml({
      title: 'Vertebrates Sort',
      data: CS_DATA,
      reasoningText: 'Mammals: Whale, Bat, Dolphin. Amphibians: Frog, Salamander, Toad.'
    });
    expect(html).toContain('Originality Notice');
  });

  it('blocks filler with sequence words and unquoted event copy-paste in TimelineView while preserving quoted & own-words causation', () => {
    const filler = TimelineView.helpers.timelineAuditReasoning('idk first then asdf', TL_ITEMS);
    expect(filler.isNonEffort).toBe(true);
    expect(filler.hasCausalOrOrderReasoning).toBe(false);
    expect(filler.band).toBe('not_yet');
    expect(filler.capsApplied).toContain('non_effort_cap');

    const copiedText = TL_ITEMS.map(it => it.event).join(' ');
    const copied = TimelineView.helpers.timelineAuditReasoning(copiedText, TL_ITEMS);
    expect(copied.isNonEffort).toBe(false);
    expect(copied.verbatimCopyWarning).toBe(true);
    expect(copied.hasCausalOrOrderReasoning).toBe(false);
    expect(copied.band).toBe('developing');
    expect(copied.capsApplied).toContain('verbatim_source_copy_cap');

    const good = TimelineView.helpers.timelineAuditReasoning(
      'First, the 1765 tax angered colonists because they lacked representation, which built protest groups that later drove the 1773 Boston harbor demonstration.',
      TL_ITEMS
    );
    expect(good.isNonEffort).toBe(false);
    expect(good.verbatimCopyWarning).toBe(false);
    expect(good.hasCausalOrOrderReasoning).toBe(true);
    expect(good.band).toBe('proficient');

    const html = TimelineView.helpers.timelineBuildPortfolioHtml({
      title: 'Road to Revolution',
      items: TL_ITEMS,
      reasoningText: copiedText
    });
    expect(html).toContain('Originality Notice');
  });
});

describe('Wave 58B: Teacher Dashboard ConceptSortReviewCard, TimelineReviewCard & Integrity Rollups', () => {
  it('renders verbatim-copy and non-effort badges on ConceptSortReviewCard & TimelineReviewCard and rolls into integrity flags', () => {
    const csItem = { id: 'cs-1', type: 'concept-sort', title: 'Vertebrates', data: CS_DATA };
    const tlItem = { id: 'tl-1', type: 'timeline', title: 'Revolution', data: TL_ITEMS };
    const copiedTl = TL_ITEMS.map(it => it.event).join(' ');

    const csContainer = mountEl(React.createElement(ConceptSortReviewCard, {
      item: csItem,
      studentName: 'Morgan',
      studentId: 'stu-morgan',
      studentResponses: { 'cs-1': { reasoning: 'Mammals: Whale, Bat, Dolphin. Amphibians: Frog, Salamander, Toad.' } },
      gameCompletions: {},
      teacherOverride: null,
      onSaveOverride: vi.fn(),
      addToast: vi.fn()
    }));
    expect(csContainer.querySelector('[data-testid="teacher-concept-sort-verbatim-badge"]')?.textContent).toContain('Verbatim');

    const tlContainer = mountEl(React.createElement(TimelineReviewCard, {
      item: tlItem,
      studentName: 'Morgan',
      studentId: 'stu-morgan',
      studentResponses: { 'tl-1': { reasoning: 'idk first then asdf' } },
      teacherOverride: null,
      onSaveOverride: vi.fn(),
      addToast: vi.fn()
    }));
    expect(tlContainer.querySelector('[data-testid="teacher-timeline-noneffort-badge"]')?.textContent).toContain('Non-effort');

    const student = {
      id: 'stu-morgan',
      studentNickname: 'Morgan',
      history: [csItem, tlItem],
      responses: {
        'cs-1': { reasoning: 'Mammals: Whale, Bat, Dolphin. Amphibians: Frog, Salamander, Toad.' },
        'tl-1': { reasoning: copiedTl }
      }
    };
    const flags = TeacherHelpers.collectStudentIntegrityFlags(student);
    expect(flags).toEqual(expect.arrayContaining(['Concept Sort verbatim copy', 'Timeline verbatim copy']));
    const summary = TeacherHelpers.aggregateClassCrossTool([student]);
    expect(summary.verbatimCopyStudentCount).toBe(1);
  });
});

describe('Wave 58C: 70-Item, 17-Surface Grading Calibration Benchmark', () => {
  it('passes all deterministic checks across all 70 items including concept_sort and timeline', () => {
    const out = execFileSync(process.execPath, [resolve(process.cwd(), 'dev-tools/grade_calibration_benchmark.cjs'), '--offline', '--json'], {
      encoding: 'utf8'
    });
    const parsed = JSON.parse(out);
    expect(parsed.summary.itemCount).toBeGreaterThanOrEqual(70);
    expect(parsed.summary.deterministicPassed).toBe(parsed.summary.deterministicTotal);
    const csRows = parsed.rows.filter(r => r.surface === 'concept_sort');
    const tlRows = parsed.rows.filter(r => r.surface === 'timeline');
    expect(csRows).toHaveLength(3);
    expect(tlRows).toHaveLength(3);
    [...csRows, ...tlRows].forEach(r => {
      expect(r.deterministicFailures).toEqual([]);
      expect(r.predictedBand).toBe(r.teacherBand);
    });
  });
});
