import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const require = createRequire(import.meta.url);
const { act } = require(resolve('desktop/web-app/node_modules/react-dom/test-utils'));

const disposers = [];

function mountTool(filePath, toolId, ctxOverrides = {}) {
  resetStemLab();
  const config = loadTool(filePath, toolId);
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = ReactDOMClient.createRoot(host);
  let state = ctxOverrides.toolData || {};
  function Host() {
    const [toolData, setToolData] = React.useState(state);
    state = toolData;
    return config.render(makeCtx({ ...ctxOverrides, toolData, setToolData }));
  }
  act(() => {
    root.render(React.createElement(Host));
  });
  disposers.push(() => {
    act(() => root.unmount());
    host.remove();
  });
  return { config, host, getState: () => state };
}

afterEach(() => {
  while (disposers.length) disposers.pop()();
  vi.restoreAllMocks();
});

describe('Taxonomy Explorer (organismId) enhancements', () => {
  it('computes Lowest Common Ancestor, divergence split, and lookalike alerts accurately', () => {
    resetStemLab();
    const config = loadTool('stem_lab/stem_tool_organismid.js', 'organismId');
    expect(config.testHooks.photoIdEnabled()).toBe(false);

    const mushroomPair = config.testHooks.compareTaxaLineage('Agaricus', 'Amanita');
    expect(mushroomPair.valid).toBe(true);
    expect(mushroomPair.lca.name).toBe('Agaricales');
    expect(mushroomPair.divergenceRank).toBe('family');
    expect(mushroomPair.branchA.name).toBe('Agaricaceae');
    expect(mushroomPair.branchB.name).toBe('Amanitaceae');
    expect(mushroomPair.relationKind).toBe('close');
    expect(mushroomPair.lookalikeEdge).toBeTruthy();
    expect(mushroomPair.lookalikeEdge.tier).toBe('DEADLY');

    const crossKingdom = config.testHooks.compareTaxaLineage('Agaricus', 'Daucus');
    expect(crossKingdom.valid).toBe(true);
    expect(crossKingdom.lca.name).toBe('Life');
    expect(crossKingdom.divergenceRank).toBe('kingdom');
    expect(crossKingdom.relationKind).toBe('distant');

    const sameTaxon = config.testHooks.compareTaxaLineage('Danaus', 'Danaus');
    expect(sameTaxon.sameTaxon).toBe(true);
    expect(sameTaxon.relationKind).toBe('same');

    const invalid = config.testHooks.compareTaxaLineage('UnknownTaxon', 'Amanita');
    expect(invalid.valid).toBe(false);
  });

  it('renders Compare Two Taxa section, aria-live region, and @media print CSS', () => {
    const { host } = mountTool('stem_lab/stem_tool_organismid.js', 'organismId');
    expect(host.querySelector('[data-organism-compare-lab="true"]')).toBeTruthy();
    expect(host.querySelector('#oid-live-region[aria-live="polite"]')).toBeTruthy();

    const presetBtn = host.querySelector('[data-oid-compare-preset="daucus-conium"]');
    expect(presetBtn).toBeTruthy();
    act(() => { presetBtn.click(); });
    const resultText = host.querySelector('[data-oid-compare-result="true"]').textContent;
    expect(resultText).toContain('Apiaceae');
    expect(resultText).toContain('Daucus');
    expect(resultText).toContain('Conium');

    const styleEl = document.getElementById('organism-id-lab-styles');
    expect(styleEl && styleEl.textContent).toContain('@media print');
  });
});

describe('Time & Schedule Lab (timeSchedule) enhancements', () => {
  it('generates deterministic valid practice problems across all difficulty tiers', () => {
    resetStemLab();
    loadTool('stem_lab/stem_tool_timeschedule.js', 'timeSchedule');
    const P = window.TimeSchedulePure;
    expect(typeof P.generatePracticeProblem).toBe('function');

    for (const diff of ['foundation', 'practice', 'stretch']) {
      for (let seed = 1; seed <= 8; seed++) {
        const prob = P.generatePracticeProblem(diff, seed);
        expect(prob.difficulty).toBe(diff);
        expect(prob.prompt.length).toBeGreaterThan(10);
        const answerStr = prob.type === 'duration'
          ? String(prob.answer)
          : (prob.answerFormat === '24' ? P.time24(prob.answer) : P.time12(prob.answer));
        const check = P.checkAnswer(answerStr, prob.type, prob.answer, prob.answerFormat, false);
        expect(check.ok).toBe(true);
      }
    }
    expect(P.generatePracticeProblem('practice', 4)).toEqual(P.generatePracticeProblem('practice', 4));
  });

  it('analyzes routine transitions for executive-function planning and neutralizes CSV formulas', () => {
    resetStemLab();
    loadTool('stem_lab/stem_tool_timeschedule.js', 'timeSchedule');
    const P = window.TimeSchedulePure;

    const tightSchedule = [
      ['Wake up', 420, 450, '#0ea5e9'],
      ['Breakfast', 450, 480, '#10b981'],
      ['Bus walk', 485, 505, '#f59e0b']
    ];
    const health = P.analyzeRoutineTransitions(tightSchedule);
    expect(health.backToBackCount).toBe(1);
    expect(health.tightCount).toBe(1);
    expect(health.overlapCount).toBe(0);
    expect(health.longestBlock.duration).toBe(30);
    expect(health.notes.some(n => n.includes('Back-to-back'))).toBe(true);

    const csv = P.practiceLogToCsv([
      { id: 'gen-1', difficulty: 'foundation', kind: 'elapsed', prompt: 'Test "quote"', studentAnswer: '=CMD|1', expected: '10:00 AM', ok: false }
    ]);
    expect(csv).toContain("'=CMD|1");
    expect(csv).toContain('"Test ""quote"""');
  });

  it('renders Bonus Infinite Practice, Routine Health Check, and @media print CSS', () => {
    const { host } = mountTool('stem_lab/stem_tool_timeschedule.js', 'timeSchedule', {
      toolData: { _timeSchedule: { tab: 'challenge', challengeDifficulty: 'foundation' } }
    });
    expect(host.querySelector('[data-ts-infinite-practice="true"]')).toBeTruthy();
    expect(host.querySelector('[data-ts-export="print"]')).toBeTruthy();
    expect(host.textContent).toContain('Bonus Infinite Practice Generator');
    expect(host.querySelector('style').textContent).toContain('@media print');

    const { host: hostDay } = mountTool('stem_lab/stem_tool_timeschedule.js', 'timeSchedule', {
      toolData: { _timeSchedule: { tab: 'schedule', scheduleMode: 'custom' } }
    });
    expect(hostDay.querySelector('[data-ts-routine-health="true"]')).toBeTruthy();
    expect(hostDay.textContent).toContain('Executive-Function Transition & Buffer Check');
  });
});

describe('Zoom Gallery (zoomGallery) aria-live & print styles', () => {
  it('mounts a polite aria-live status region and @media print CSS', () => {
    const { host } = mountTool('stem_lab/stem_tool_zoomgallery.js', 'zoomGallery');
    const live = host.querySelector('#zg-live-region[aria-live="polite"]');
    expect(live).toBeTruthy();
    expect(host.innerHTML).toContain('@media print');
  });
});

describe('Circuit Shelf (circuitShelf) & Sim Shelf (simShelf) baseline contracts', () => {
  it('registers and renders Circuit Shelf across themes and handles blocked popups cleanly', () => {
    vi.spyOn(window, 'open').mockReturnValue(null);
    const { config, host } = mountTool('stem_lab/stem_tool_circuitshelf.js', 'circuitShelf', { isDark: true });
    expect(config.id).toBe('circuitShelf');
    expect(host.querySelector('[role="status"][aria-live="polite"]')).toBeTruthy();

    const launchBtn = [...host.querySelectorAll('button')].find(b => /Open Circuit Shelf|Launch Build/i.test(b.textContent));
    expect(launchBtn).toBeTruthy();
    act(() => { launchBtn.click(); });
    expect(host.querySelector('[role="status"][aria-live="polite"]').textContent.length).toBeGreaterThan(0);
  });

  it('registers and renders Sim Shelf with domain/grade filters and status live region', () => {
    vi.spyOn(window, 'open').mockReturnValue(null);
    const { config, host } = mountTool('stem_lab/stem_tool_simshelf.js', 'simShelf', { isContrast: true });
    expect(config.id).toBe('simShelf');
    expect(host.querySelector('[role="status"][aria-live="polite"]')).toBeTruthy();
    const gradeSelect = host.querySelector('#simshelf-grade-filter');
    expect(gradeSelect).toBeTruthy();
    act(() => {
      gradeSelect.value = '8';
      gradeSelect.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(gradeSelect.value).toBe('8');
  });
});

describe('Hidden-tab requestAnimationFrame battery-pause sweep', () => {
  const rafTools = [
    'stem_lab/stem_tool_coding.js',
    'stem_lab/stem_tool_money.js',
    'stem_lab/stem_tool_chembalance.js',
    'stem_lab/stem_tool_decomposer.js',
    'stem_lab/stem_tool_semiconductor.js',
    'stem_lab/stem_tool_organismid.js',
    'stem_lab/stem_tool_trajectorycomputing.js',
    'stem_lab/stem_tool_printlab.js',
    'stem_lab/stem_tool_probability.js',
    'stem_lab/stem_tool_playlab.js',
    'stem_lab/stem_tool_calculus.js',
    'stem_lab/stem_tool_fractions.js',
    'stem_lab/stem_tool_areamodel.js',
    'stem_lab/stem_tool_bikelab.js'
  ];

  it.each(rafTools)('%s guards animations against hidden browser tabs', (filePath) => {
    const src = readFileSync(resolve(filePath), 'utf8');
    expect(src).toMatch(/document\.hidden/);
  });
});

describe('Cell Atlas Lab (cellAtlasLab) deep enhancements', () => {
  it('computes tissue marker specificity matrix, safe CSV export, and offline Socratic CER coaching', () => {
    resetStemLab();
    loadTool('stem_lab/stem_tool_cellatlas.js', 'cellAtlasLab');
    const P = window.__alloCellAtlasPure;

    const mat = P.computeMarkerSpecificityMatrix('pancreas');
    expect(mat.genes.length).toBeGreaterThanOrEqual(8);
    expect(mat.rows.length).toBeGreaterThanOrEqual(8);
    const ins = mat.geneStats.find(g => g.geneId === 'INS');
    expect(ins.peakCellId).toBe('beta');
    expect(ins.margin).toBeGreaterThanOrEqual(60);
    expect(ins.specificity).toBe('specific');

    const csv = P.markerMatrixToCsv({
      tissueLabel: '=Injected',
      genes: ['INS'],
      rows: [{ label: 'Beta cell', canonicalMarker: 'INS', values: [100] }]
    });
    expect(csv).toContain("'=Injected");

    const draftCoach = P.coachCellAtlasCer({ claim: '', evidence: '', reasoning: '' }, 'hormone', '');
    expect(draftCoach.ready).toBe(false);
    expect(draftCoach.prompts.length).toBeGreaterThan(0);

    const strongCoach = P.coachCellAtlasCer({
      claim: 'Endocrine and secretory cells across pancreas, lung, and brain use distinct marker programs to coordinate tissue signaling.',
      evidence: 'In the displayed panels, INS peaks at 100 in pancreatic beta cells while SFTPC and SNAP25 distinguish lung and brain counterparts.',
      reasoning: 'These marker patterns support functional specialization across organs, though this teaching model cannot prove final protein activity or shared lineage.'
    }, 'secretion', 'cautious');
    expect(strongCoach.hasLimitWord).toBe(true);
    expect(strongCoach.strengths.length).toBeGreaterThanOrEqual(2);
  });

  it('renders Marker Specificity Dot-Plot, Offline CER Coach, dark/mobile/print CSS', () => {
    const { host } = mountTool('stem_lab/stem_tool_cellatlas.js', 'cellAtlasLab', {
      isDark: true,
      toolData: { cellAtlasLab: { view: 'compare' } }
    });
    expect(host.querySelector('[data-cal-specificity-matrix="true"]')).toBeTruthy();
    expect(host.querySelector('[data-cal-export-matrix="csv"]')).toBeTruthy();
    const css = document.getElementById('allo-cell-atlas-css')?.textContent || '';
    expect(css).toContain('@media print');
    expect(css).toContain('.theme-dark .cal-shell');
    expect(css).toContain('max-width:480px');

    const { host: crossHost } = mountTool('stem_lab/stem_tool_cellatlas.js', 'cellAtlasLab', {
      toolData: { cellAtlasLab: { view: 'cross' } }
    });
    expect(crossHost.querySelector('[data-cal-cer-coach="true"]')).toBeTruthy();
  });
});

describe('Game Design Studio (gameStudio) deep enhancements', () => {
  it('analyzes level balance, builds Markdown GDD, and generates zero-network playable HTML', () => {
    resetStemLab();
    loadTool('stem_lab/stem_tool_gamestudio.js', 'gameStudio');
    const P = window.StemLab.gameStudioPure;

    const level = {
      '1,1': 'player',
      '2,1': 'coin',
      '4,1': 'flag'
    };
    const audit = P.analyzeLevelDesign(level, 8, 6, { gameType: 'topdown' });
    expect(audit.hasPlayer).toBe(true);
    expect(audit.hasFlag).toBe(true);
    expect(audit.winnable).toBe(true);
    expect(audit.coinsReach).toBe(1);

    const unwinnable = P.analyzeLevelDesign({
      '0,0': 'player', '1,0': 'wall', '0,1': 'wall', '3,3': 'flag'
    }, 6, 6, { gameType: 'topdown' });
    expect(unwinnable.winnable).toBe(false);
    expect(unwinnable.verdict).toContain('unwinnable');

    const gdd = P.buildGameDesignDoc({ name: 'Dungeon Quest', gridW: 8, gridH: 6, gameType: 'topdown', tiles: level }, audit);
    expect(gdd).toContain('# Game Design Document: Dungeon Quest');
    expect(gdd).toContain('**Coins Reachable:** 1/1');

    const html = P.buildStandaloneGameHtml({ name: 'Test <Game>', gridW: 8, gridH: 6, gameType: 'topdown', lives: 3, chase: 2, tiles: level });
    expect(html).toContain('<!doctype html>');
    expect(html).toContain("connect-src 'none'");
    expect(html).toContain('Test &lt;Game&gt;');
    expect(html).not.toContain('<Game>');
  });

  it('renders Playable HTML export, Level Design Balance Inspector, and @media print CSS', () => {
    const { host } = mountTool('stem_lab/stem_tool_gamestudio.js', 'gameStudio', {
      toolData: { gameStudio: { tab: 'projects' } }
    });
    expect(host.querySelector('[data-gs-export-html="true"]')).toBeTruthy();
    expect(host.querySelector('[data-gs-design-audit="true"]')).toBeTruthy();
    const css = document.getElementById('allo-gamestudio-studio-css')?.textContent || '';
    expect(css).toContain('@media print');
  });
});

describe('Free Forms (freeForms) deep enhancements', () => {
  it('provides deterministic offline composition coaching and cross-group link helpers', () => {
    resetStemLab();
    loadTool('stem_lab/stem_tool_freeforms.js', 'freeForms');
    const P = window.StemLab.ffPure;

    let doc = P.ffNewDoc('Venn Diagram');
    doc.title = 'Ocean vs Desert';
    doc.groups[0].items.push({ id: 'n1', text: 'Coral reefs', note: 'High biodiversity in warm water' });
    doc.groups[1].items.push({ id: 'n2', text: 'Cacti', note: '' });
    doc.groups[2].items.push({ id: 'n3', text: 'Food webs', note: '' });

    doc = P.ffAddLink(doc, 'n1', 'n3', 'sustains');
    expect(doc.links.length).toBe(1);
    expect(doc.links[0].label).toBe('sustains');

    const feedback = P.ffOfflineAssess(doc);
    expect(feedback.source).toBe('offline');
    expect(feedback.strengths.length).toBeGreaterThanOrEqual(2);
    expect(feedback.questions.length).toBeGreaterThanOrEqual(1);
    expect(feedback.suggestions.length).toBeGreaterThanOrEqual(1);

    doc = P.ffRemoveLink(doc, doc.links[0].id);
    expect(doc.links.length).toBe(0);
  });

  it('exposes Offline Assess button and Cross-Group Links panel even when AI is disabled', () => {
    resetStemLab();
    loadTool('stem_lab/stem_tool_freeforms.js', 'freeForms');
    const doc = window.StemLab.ffPure.ffNewDoc('Venn Diagram');
    doc.groups[0].items.push({ id: 'n1', text: 'Idea A', note: '' });
    doc.groups[1].items.push({ id: 'n2', text: 'Idea B', note: '' });
    doc.groups[2].items.push({ id: 'n3', text: 'Idea C', note: '' });

    const { host } = mountTool('stem_lab/stem_tool_freeforms.js', 'freeForms', {
      callGemini: null,
      toolData: { freeForms: doc }
    });
    const assessBtn = host.querySelector('[data-ff-assess="true"]');
    expect(assessBtn).toBeTruthy();
    expect(assessBtn.textContent).toContain('(Offline)');
    expect(host.querySelector('[data-freeforms-links="true"]')).toBeTruthy();

    act(() => { assessBtn.click(); });
    expect(host.textContent).toContain('What is working');

    const css = document.getElementById('allo-freeforms-css')?.textContent || '';
    expect(css).toContain('@media print');
  });
});

describe('Trajectory Computing Lab (trajectoryComputing) Wave 3 enhancements', () => {
  it('computes multi-angle ballistic sweep, formula-safe CSV, and RK4 re-entry corridor window', () => {
    resetStemLab();
    loadTool('stem_lab/stem_tool_trajectorycomputing.js', 'trajectoryComputing');
    const P = window.__alloTrajectoryPure;
    expect(typeof P.computeAngleSweepTable).toBe('function');
    expect(typeof P.angleSweepToCsv).toBe('function');
    expect(typeof P.analyzeReentryCorridorSweep).toBe('function');

    const sweep = P.computeAngleSweepTable();
    expect(sweep.rows.length).toBeGreaterThanOrEqual(10);
    // Positive release height (30 m) shifts optimal launch angle slightly below 45 deg
    expect(sweep.optimalAngle).toBeLessThanOrEqual(45);
    expect(sweep.optimalAngle).toBeGreaterThanOrEqual(42);
    expect(sweep.inZoneCount).toBeGreaterThanOrEqual(1);

    const csv = P.angleSweepToCsv({
      missionName: '=SUM(A1:A2)',
      speed: 215,
      height: 30,
      rows: [{ angle: 38, flightTime: 27.1, peakHeight: 924.1, range: 4610.1, deltaFromBaseline: 0, inZone: true }]
    });
    expect(csv).toContain("'=SUM(A1:A2)");
    expect(csv).toContain('Landing Range (m)');

    const corridor = P.analyzeReentryCorridorSweep({ speedKmS: 7.8, altKm: 120, dragCoeff: 1.25 });
    expect(corridor.rows.length).toBe(10);
    expect(corridor.safeCount).toBeGreaterThanOrEqual(1);
    expect(corridor.safeMinDeg).toBeLessThanOrEqual(corridor.safeMaxDeg);
  });

  it('renders the interactive Re-Entry Corridor Window Sweep inside the Orbital Re-Entry Plotter', () => {
    const { host } = mountTool('stem_lab/stem_tool_trajectorycomputing.js', 'trajectoryComputing', {
      toolData: { _trajectoryComputing: { stage: 'briefing' } }
    });
    const sweepDetails = host.querySelector('[data-tc-corridor-sweep="true"]');
    expect(sweepDetails).toBeTruthy();
    expect(sweepDetails.textContent).toContain('Re-Entry Corridor Window Sweep');
  });
});

describe('Print Lab (printLab) Wave 3 enhancements', () => {
  it('plans classroom batch build-plate nesting with 90-degree rotation check and builds staff checklist', () => {
    resetStemLab();
    loadTool('stem_lab/stem_tool_printlab.js', 'printLab');
    const P = window.__alloPrintLabPure;
    expect(typeof P.planClassroomPrintBatch).toBe('function');
    expect(typeof P.buildPrintHandoffChecklist).toBe('function');

    // Rectangular part (95 x 40 mm) on 220 x 220 mm bed with 8 mm spacing
    const batch = P.planClassroomPrintBatch({
      partWidthMm: 95,
      partDepthMm: 40,
      partHeightMm: 20,
      bedWidthMm: 220,
      bedDepthMm: 220,
      bedHeightMm: 250,
      clearanceMm: 8,
      copyCount: 12,
      singlePartGrams: 15,
      singlePartMinutes: 30,
      spoolCostUsdPerKg: 20
    });
    expect(batch.advisoryOnly).toBe(true);
    expect(batch.fitsSinglePart).toBe(true);
    expect(batch.perPlateMax).toBe(8);
    expect(batch.platesNeeded).toBe(2);
    expect(batch.totalGrams).toBe(180);
    expect(batch.estimatedFilamentUsd).toBe(3.6);

    const oversized = P.planClassroomPrintBatch({ partWidthMm: 300, partDepthMm: 50, partHeightMm: 20, bedWidthMm: 220, bedDepthMm: 220 });
    expect(oversized.fitsSinglePart).toBe(false);
    expect(oversized.platesNeeded).toBe(0);

    const checklist = P.buildPrintHandoffChecklist({
      title: 'Cable Organizer Clip',
      reportStatus: 'PASS',
      fitsBed: true,
      materialName: 'PLA',
      aiUse: 'NONE',
      materialReviewed: true,
      profileReviewed: true
    });
    expect(checklist.readyCount).toBe(checklist.totalCount);
    expect(checklist.markdownSummary).toContain('Cable Organizer Clip');
  });

  it('renders Batch Nesting Planner in Materials tab, Print sheet button in Submit tab, and @media print CSS', () => {
    const { host: matHost } = mountTool('stem_lab/stem_tool_printlab.js', 'printLab', {
      toolData: { printLab: { activeTab: 'Materials' } }
    });
    expect(matHost.querySelector('[data-printlab-batch-planner="true"]')).toBeTruthy();
    expect(matHost.textContent).toContain('Classroom Batch & Build-Plate Nesting Planner');
    expect(matHost.innerHTML).toContain('@media print');

    const { host: subHost } = mountTool('stem_lab/stem_tool_printlab.js', 'printLab', {
      toolData: { printLab: { activeTab: 'Submit' } }
    });
    expect(subHost.querySelector('[data-printlab-print-sheet="true"]')).toBeTruthy();
  });
});

describe('Field Journeys (fieldJourneys) Wave 3 enhancements', () => {
  it('summarizes ecological decisions and generates Markdown + formula-safe CSV field reports', () => {
    resetStemLab();
    window.__RR_TEST_EXPORTS__ = window.__RR_TEST_EXPORTS__ || {};
    loadTool('stem_lab/stem_tool_fieldjourneys.js', 'fieldJourneys');
    const P = window.__alloFieldJourneysPure;
    expect(typeof P.summarizeFieldJournal).toBe('function');
    expect(typeof P.fieldJournalToMarkdown).toBe('function');
    expect(typeof P.fieldJournalToCsv).toBe('function');

    const sampleRun = {
      campaignId: 'watershed',
      seed: 'FIELD-01',
      commands: ['tech:bufferPlant:forestBuffer', 'end-year'],
      notes: [{ text: 'Riparian shade helped headwater stability.' }],
      responses: [{ revision: 1, text: 'Planted native buffer trees.' }]
    };
    const sampleView = {
      title: 'Year 2',
      period: 'Year 2 of 10',
      metrics: [{ label: 'Watershed health', value: 64, unit: '/100' }],
      locations: [
        { id: 'forestBuffer', name: 'Forest Buffer', value: 74 },
        { id: 'suburbanEdges', name: 'Town Streams', value: 48 }
      ],
      evidence: [{ label: '=FormulaTest', before: 58, after: 74, detail: 'Improved' }],
      receipts: [{ title: 'Year 1', text: 'Buffer planted', detail: '+16 quality' }]
    };

    const summary = P.summarizeFieldJournal(sampleRun, sampleView, { id: 'watershed', title: 'Watershed Steward' });
    expect(summary.decisionCount).toBe(2);
    expect(summary.strongestLocation.id).toBe('forestBuffer');
    expect(summary.mostVulnerableLocation.id).toBe('suburbanEdges');
    expect(summary.reflectionPrompt).toContain('Town Streams');

    const md = P.fieldJournalToMarkdown(summary, sampleRun, sampleView);
    expect(md).toContain('# Watershed Steward — Field Report');
    expect(md).toContain('Riparian shade helped headwater stability.');

    const csv = P.fieldJournalToCsv(summary, sampleView);
    expect(csv).toContain("'=FormulaTest");
    expect(csv).toContain('Forest Buffer');
  });
});

describe('Coordinate Grid Studio (coordinate) Wave 4 enhancements', () => {
  it('computes centroid, path length, Shoelace polygon area/perimeter, OLS regression, and formula-safe CSV', () => {
    resetStemLab();
    loadTool('stem_lab/stem_tool_coordgrid.js', 'coordinate');
    const P = window.__alloCoordGridPure;
    expect(typeof P.analyzePlottedGeometry).toBe('function');
    expect(typeof P.coordPointsToCsv).toBe('function');

    // 3-4-5 right triangle: area = 6, perimeter = 12
    const tri = P.analyzePlottedGeometry([{ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 0, y: 3 }]);
    expect(tri.count).toBe(3);
    expect(tri.polygon.area).toBe(6);
    expect(tri.polygon.perimeter).toBe(12);
    expect(tri.polygon.isCollinear).toBe(false);

    // Exact linear points: y = 2x + 1 -> slope 2, intercept 1, R^2 = 1
    const line = P.analyzePlottedGeometry([{ x: 0, y: 1 }, { x: 1, y: 3 }, { x: 2, y: 5 }]);
    expect(line.polygon.isCollinear).toBe(true);
    expect(line.regression.slope).toBe(2);
    expect(line.regression.intercept).toBe(1);
    expect(line.regression.r2).toBe(1);
    expect(line.regression.equation).toBe('y = 2x + 1');

    const csv = P.coordPointsToCsv([{ x: 1, y: 2 }, { x: 3, y: 6 }]);
    expect(csv).toContain('Line of Best Fit');
    expect(csv).toContain('y = 2x + 0');
  });

  it('renders Geometry & Trend Summary, CSV export, print button, and @media print CSS when Describe is open', () => {
    const { host } = mountTool('stem_lab/stem_tool_coordgrid.js', 'coordinate', {
      toolData: { _coordGrid: { cgTab: 'explore', descOpen: true, gridPoints: [{ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 0, y: 3 }] } }
    });
    expect(host.querySelector('[data-coordgrid-geometry-summary="true"]')).toBeTruthy();
    expect(host.querySelector('[data-coordgrid-export-csv="true"]')).toBeTruthy();
    expect(host.querySelector('[data-coordgrid-print="true"]')).toBeTruthy();
    const stylesText = [...document.head.querySelectorAll('style')].map(s => s.textContent || '').join('\n');
    expect(stylesText).toContain('@media print');
  });
});

describe('Echolocation Lab (echolocation) Wave 4 enhancements', () => {
  it('computes ISO 9613-1 ultrasonic frequency-vs-range tradeoff table and formula-safe CSV', () => {
    resetStemLab();
    loadTool('stem_lab/stem_tool_echolocation.js', 'echolocation');
    const P = window.__alloEcholocationPure;
    expect(typeof P.computeBioacousticTradeoffTable).toBe('function');
    expect(typeof P.bioacousticTableToCsv).toBe('function');

    const table = P.computeBioacousticTradeoffTable({ distM: 5, tempC: 20, relHumidityPct: 50 });
    expect(table.rows.length).toBe(6);
    // Higher frequency => shorter wavelength AND stronger air absorption in dB/m
    const low = table.rows[0];
    const high = table.rows[table.rows.length - 1];
    expect(high.wavelengthMm).toBeLessThan(low.wavelengthMm);
    expect(high.alphaDbPerM).toBeGreaterThan(low.alphaDbPerM);

    const csv = P.bioacousticTableToCsv({
      distM: 5,
      rows: [{ freqKhz: 40, wavelengthMm: 8.6, alphaDbPerM: 1.3, twoWayAbsorptionDb: 13, totalLossDb: 27, niche: '=Injected' }]
    });
    expect(csv).toContain("'=Injected");
  });

  it('renders Ultrasonic Frequency vs. Range Tradeoff Lab in Waves tab and injects @media print CSS', () => {
    const { host } = mountTool('stem_lab/stem_tool_echolocation.js', 'echolocation', {
      toolData: { echolocation: { tab: 'waves' } }
    });
    expect(host.querySelector('[data-echo-tradeoff-lab="true"]')).toBeTruthy();
    expect(host.querySelector('[data-echo-export-csv="true"]')).toBeTruthy();
    const stylesText = [...document.head.querySelectorAll('style')].map(s => s.textContent || '').join('\n');
    expect(stylesText).toContain('@media print');
  });
});

describe('Epidemic Modeling Lab (epidemicSim) Wave 4 enhancements', () => {
  it('compares unmitigated, current, and -30% transmission SIR scenarios and generates formula-safe CSV', () => {
    resetStemLab();
    loadTool('stem_lab/stem_tool_epidemic.js', 'epidemicSim');
    const P = window.__alloEpidemicPure;
    expect(typeof P.compareInterventionScenarios).toBe('function');
    expect(typeof P.epidemicSeriesToCsv).toBe('function');

    const comp = P.compareInterventionScenarios({ r0: 3.0, vaccRate: 25, infectPeriod: 7, popSize: 100000, simDays: 120, initialInfectedPct: 0.5 });
    expect(comp.advisoryOnly).toBe(true);
    expect(comp.rows.length).toBe(3);
    const [base, cur, comb] = comp.rows;
    expect(cur.peakI).toBeLessThan(base.peakI);
    expect(comb.peakI).toBeLessThan(cur.peakI);
    expect(comb.infectionsAverted).toBeGreaterThan(cur.infectionsAverted);

    const csv = P.epidemicSeriesToCsv([{ day: 0, S: 99.5, I: 0.5, R: 0 }], { label: '=EvilFormula' });
    expect(csv).toContain("'=EvilFormula");
    expect(csv).toContain('Susceptible (%)');
  });

  it('renders SIR CSV export, Print report, Scenario Impact Comparison, and @media print CSS', () => {
    const { host } = mountTool('stem_lab/stem_tool_epidemic.js', 'epidemicSim', {
      toolData: { epidemic: { tab: 'sir' } }
    });
    expect(host.querySelector('[data-epi-export-csv="true"]')).toBeTruthy();
    expect(host.querySelector('[data-epi-print="true"]')).toBeTruthy();
    expect(host.querySelector('[data-epi-scenario-compare="true"]')).toBeTruthy();
    expect(document.getElementById('ep-a11y-css')?.textContent || '').toContain('@media print');
  });
});

describe('Fire Ecology Lab (fireEcology) Wave 5 enhancements', () => {
  it('compares 50-year suppression, prescribed burn, and mixed strategies and exports formula-safe CSV', () => {
    resetStemLab();
    loadTool('stem_lab/stem_tool_fireecology.js', 'fireEcology');
    const P = window.__fireEcologyPure;
    expect(typeof P.compareFireStrategies).toBe('function');
    expect(typeof P.fireComparisonToCsv).toBe('function');

    const comp = P.compareFireStrategies({ year: 0, fuelLoad: 50, canopyCover: 65, understoryDensity: 40, biodiversity: 65, yearsSinceFire: 5 }, 5);
    expect(comp.advisoryOnly).toBe(true);
    expect(comp.decades).toBe(5);
    expect(comp.rows.length).toBe(3);
    const supp = comp.rows.find(r => r.id === 'suppression');
    const rx = comp.rows.find(r => r.id === 'prescribed');
    expect(rx.wildfiresTriggered).toBeLessThanOrEqual(supp.wildfiresTriggered);

    const csv = P.fireComparisonToCsv({
      decades: 5,
      rows: [{ label: '=Hyperlink("http://x")', finalFuelLoad: 25, finalCanopyCover: 70, finalBiodiversity: 82, wildfiresTriggered: 0 }]
    });
    expect(csv).toContain("'=Hyperlink");
    expect(csv).toContain('Final Biodiversity (%)');
  });

  it('renders 50-Year Strategy Comparison disclosure, CSV export, print button, and @media print CSS', () => {
    const { host } = mountTool('stem_lab/stem_tool_fireecology.js', 'fireEcology', {
      toolData: { fireEcology: { tab: 'simulator' } }
    });
    expect(host.querySelector('[data-fireecology-strategy-compare="true"]')).toBeTruthy();
    expect(host.querySelector('[data-fireecology-export-csv="true"]')).toBeTruthy();
    expect(host.querySelector('[data-fireecology-print="true"]')).toBeTruthy();
    const stylesText = [...document.head.querySelectorAll('style')].map(s => s.textContent || '').join('\n');
    expect(stylesText).toContain('@media print');
  });
});

describe('Nuclear Physics Lab (nuclearLab) Wave 5 enhancements', () => {
  it('computes multi-material gamma shielding HVL/TVL comparison and formula-safe CSV exports', () => {
    resetStemLab();
    loadTool('stem_lab/stem_tool_nuclearlab.js', 'nuclearLab');
    const P = window.__alloNuclearLabPure;
    expect(typeof P.computeShieldingComparison).toBe('function');
    expect(typeof P.shieldingTableToCsv).toBe('function');
    expect(typeof P.xenonTransientToCsv).toBe('function');

    const sh = P.computeShieldingComparison(5);
    expect(sh.thicknessCm).toBe(5);
    expect(sh.rows.length).toBeGreaterThanOrEqual(3);
    const lead = sh.rows.find(r => /lead/i.test(r.name));
    const water = sh.rows.find(r => /water/i.test(r.name));
    if (lead && water) {
      expect(lead.transmissionPct).toBeLessThan(water.transmissionPct);
      expect(lead.hvlCm).toBeLessThan(water.hvlCm);
    }

    const shCsv = P.shieldingTableToCsv({
      rows: [{ name: '=LeadFormula', thicknessCm: 5, transmissionPct: 3.1, hvlCm: 1.0, tvlCm: 3.3, cmFor99Pct: 6.6 }]
    });
    expect(shCsv).toContain("'=LeadFormula");

    const xeSim = P.simulateXenonTransient({ powerBeforePct: 100, powerAfterPct: 0, hours: 24 });
    const xeCsv = P.xenonTransientToCsv(xeSim);
    expect(xeCsv).toContain('Xenon Reactivity (pcm)');
    expect(xeCsv.split('\r\n').length).toBeGreaterThan(10);
  });

  it('injects @media print CSS for Nuclear Lab', () => {
    mountTool('stem_lab/stem_tool_nuclearlab.js', 'nuclearLab');
    const stylesText = [...document.head.querySelectorAll('style')].map(s => s.textContent || '').join('\n');
    expect(stylesText).toContain('@media print');
  });
});

describe('Economics Lab (economicsLab) Wave 5 enhancements', () => {
  it('computes Tax Incidence & Laffer Curve sweep and formula-safe CSV export', () => {
    resetStemLab();
    loadTool('stem_lab/stem_tool_economicslab.js', 'economicsLab');
    const P = window.__alloEconomicsLabPure;
    expect(typeof P.computeTaxIncidenceSweep).toBe('function');
    expect(typeof P.taxSweepToCsv).toBe('function');

    const sweep = P.computeTaxIncidenceSweep({ dShift: 0, sShift: 0, dSlope: 0.8, sSlope: 0.8 });
    expect(sweep.advisoryOnly).toBe(true);
    expect(sweep.rows.length).toBe(7);
    expect(sweep.lafferPeakTax).toBeGreaterThan(0);
    expect(sweep.maxGovRevenue).toBeGreaterThan(0);
    // Equal demand & supply slopes -> 50% buyer tax incidence
    const t10 = sweep.rows.find(r => r.tax === 10);
    expect(t10.buyerBurdenPct).toBeCloseTo(50, 0);
    expect(t10.deadweightLoss).toBeGreaterThan(0);

    const csv = P.taxSweepToCsv(sweep);
    expect(csv).toContain('Deadweight Loss ($)');
    expect(csv).toContain('Buyer Burden (%)');
  });

  it('renders Tax Incidence & Laffer Curve Sweep, CSV export, Print button, and @media print CSS', () => {
    const { host } = mountTool('stem_lab/stem_tool_economicslab.js', 'economicsLab', {
      toolData: { economicsLab: { tab: 'supply_demand' } }
    });
    expect(host.querySelector('[data-economicslab-tax-sweep="true"]')).toBeTruthy();
    expect(host.querySelector('[data-economicslab-export-csv="true"]')).toBeTruthy();
    expect(host.querySelector('[data-economicslab-print="true"]')).toBeTruthy();
    const stylesText = [...document.head.querySelectorAll('style')].map(s => s.textContent || '').join('\n');
    expect(stylesText).toContain('@media print');
  });
});

describe('Molecule Lab (molecule) Wave 6 enhancements', () => {
  it('computes elemental mass percent, empirical formula (Hill order), and formula-safe CSV', () => {
    resetStemLab();
    loadTool('stem_lab/stem_tool_molecule.js', 'molecule');
    const P = window.__alloMoleculePure;
    expect(typeof P.computeElementalComposition).toBe('function');
    expect(typeof P.compositionToCsv).toBe('function');

    // Glucose C6H12O6 -> empirical CH2O, molar mass ~180.156 g/mol
    const gluc = P.computeElementalComposition({ C: 6, H: 12, O: 6 });
    expect(gluc.empiricalFormula).toBe('CH2O');
    expect(gluc.gcdFactor).toBe(6);
    expect(gluc.totalMass).toBeCloseTo(180.156, 1);
    const pctSum = gluc.rows.reduce((s, r) => s + r.massPercent, 0);
    expect(pctSum).toBeCloseTo(100, 0);

    const csv = P.compositionToCsv(gluc, '=GlucoseFormula');
    expect(csv).toContain("'=GlucoseFormula");
    expect(csv).toContain('Mass Percent (%)');
  });

  it('renders Elemental Mass % disclosure, export/print buttons, and @media print CSS', () => {
    const { host } = mountTool('stem_lab/stem_tool_molecule.js', 'molecule');
    expect(host.querySelector('[data-molecule-composition-lab="true"]')).toBeTruthy();
    expect(host.querySelector('[data-molecule-export-csv="true"]')).toBeTruthy();
    expect(host.querySelector('[data-molecule-print="true"]')).toBeTruthy();
    const stylesText = [...document.head.querySelectorAll('style')].map(s => s.textContent || '').join('\n');
    expect(stylesText).toContain('@media print');
  });
});

describe('Logic Lab (logicLab) Wave 6 enhancements', () => {
  it('derives canonical DNF/CNF normal forms, minterms, and formula-safe truth-table CSV', () => {
    resetStemLab();
    loadTool('stem_lab/stem_tool_logiclab.js', 'logicLab');
    const E = window.LogicLabPure;
    expect(typeof E.deriveCanonicalForms).toBe('function');
    expect(typeof E.truthTableToCsv).toBe('function');

    const forms = E.deriveCanonicalForms('P ⊕ Q');
    expect(forms.rowCount).toBe(4);
    expect(forms.trueCount).toBe(2);
    expect(forms.classification).toBe('contingency');
    expect(forms.minterms.length).toBe(2);
    expect(forms.dnf).toContain('∨');
    expect(forms.cnf).toContain('∧');

    const taut = E.deriveCanonicalForms('P ∨ ¬P');
    expect(taut.classification).toBe('tautology');
    expect(taut.cnf).toContain('Tautology');

    const csv = E.truthTableToCsv('=P ∧ Q', E.genTable('P ∧ Q'));
    expect(csv).toContain("'=P ∧ Q");
  });

  it('injects @media print CSS for Logic Lab', () => {
    const { host } = mountTool('stem_lab/stem_tool_logiclab.js', 'logicLab');
    expect(host.innerHTML).toContain('@media print');
  });
});

describe('Baking Science Lab (bakingScience) Wave 6 enhancements', () => {
  it('computes Baker\'s Percentage formula scaling and formula-safe radial thermal bake CSV', () => {
    resetStemLab();
    loadTool('stem_lab/stem_tool_bakingscience.js', 'bakingScience');
    const P = window.__alloBakingSciencePure;
    expect(typeof P.computeBakersFormula).toBe('function');
    expect(typeof P.radialBakeToCsv).toBe('function');

    const formula = P.computeBakersFormula({ flourGrams: 500, hydrationPct: 70, saltPct: 2, leaveningPct: 1, fatPct: 0, sugarPct: 0, scaleFactor: 2 });
    expect(formula.flourGrams).toBe(1000);
    expect(formula.totalGrams).toBe(1730);
    expect(formula.hydrationClass).toContain('Artisan');

    const csv = P.radialBakeToCsv(P.simulateRadialBake({ ovenTempF: 400, bakeMinutes: 30 }));
    expect(csv).toContain('Crust Temp (F)');
    expect(csv.split('\r\n').length).toBeGreaterThan(10);
  });

  it('renders Baker\'s Percentage table, thermal CSV export, Print sheet button, and @media print CSS', () => {
    const { host } = mountTool('stem_lab/stem_tool_bakingscience.js', 'bakingScience', {
      toolData: { bakingScience: { subtool: 'oven' } }
    });
    expect(host.querySelector('[data-bk-export-csv="true"]')).toBeTruthy();
    expect(host.querySelector('[data-bk-print="true"]')).toBeTruthy();
    expect(host.querySelector('[data-bk-bakers-scaler="true"]')).toBeTruthy();
    const stylesText = [...document.head.querySelectorAll('style')].map(s => s.textContent || '').join('\n');
    expect(stylesText).toContain('@media print');
  });
});

describe('Brain Atlas (brainAtlas) Wave 7 enhancements', () => {
  it('builds neuroanatomy Markdown study sheets and formula-safe CSV exports', () => {
    resetStemLab();
    loadTool('stem_lab/stem_tool_brainatlas.js', 'brainAtlas');
    const P = window.__alloBrainAtlasPure;
    expect(typeof P.buildBrainStudySheet).toBe('function');
    expect(typeof P.brainRegionsToCsv).toBe('function');

    const sheet = P.buildBrainStudySheet([
      { id: 'hippocampus', name: 'Hippocampus', group: 'Limbic', fn: 'Memory consolidation and spatial maps.', clinical: 'Early target in Alzheimer disease.' },
      { id: 'cerebellum', name: '=FormulaTest', group: 'Hindbrain', fn: 'Motor timing and balance.' }
    ], 'Limbic & Hindbrain');
    expect(sheet.count).toBe(2);
    expect(sheet.markdown).toContain('# Limbic & Hindbrain — Neuroanatomy Study Sheet');
    expect(sheet.markdown).toContain('Hippocampus');

    const csv = P.brainRegionsToCsv(sheet);
    expect(csv).toContain("'=FormulaTest");
    expect(csv).toContain('Memory consolidation');
  });

  it('injects @media print CSS for Brain Atlas', () => {
    mountTool('stem_lab/stem_tool_brainatlas.js', 'brainAtlas');
    const stylesText = [...document.head.querySelectorAll('style')].map(s => s.textContent || '').join('\n');
    expect(stylesText).toContain('@media print');
  });
});

describe('Bike Physics Lab (bikeLab) Wave 7 enhancements', () => {
  it('computes Chainring x Cassette gear-inch & cadence matrix and formula-safe CSV', () => {
    resetStemLab();
    loadTool('stem_lab/stem_tool_bikelab.js', 'bikeLab');
    const P = window.__alloBikeLabPure;
    expect(typeof P.computeGearChartMatrix).toBe('function');
    expect(typeof P.gearChartToCsv).toBe('function');

    const mat = P.computeGearChartMatrix({ chainrings: [50, 34], cassette: [11, 15, 21, 28], speedMs: 6.5, gradePct: 4 });
    expect(mat.rows.length).toBe(8);
    expect(mat.rows[0].gearInches).toBeGreaterThan(mat.rows[7].gearInches);
    expect(mat.rows[0].cadenceRpm).toBeLessThan(mat.rows[7].cadenceRpm);

    const csv = P.gearChartToCsv({
      rows: [{ gearLabel: '=50x11', gearRatio: 4.55, gearInches: 122, developmentM: 9.7, cadenceRpm: 40, pedalForceN: 310, requiredPowerW: 260, inSweetSpot: false }]
    });
    expect(csv).toContain("'=50x11");
    expect(csv).toContain('Sweet Spot (75-95 RPM)');
  });

  it('renders Drivetrain Gear Matrix, CSV export, print button, and @media print CSS', () => {
    const { host } = mountTool('stem_lab/stem_tool_bikelab.js', 'bikeLab', {
      toolData: { bikeLab: { view: 'gearing' } }
    });
    expect(host.querySelector('[data-bikelab-gear-matrix="true"]')).toBeTruthy();
    expect(host.querySelector('[data-bikelab-export-csv="true"]')).toBeTruthy();
    expect(host.querySelector('[data-bikelab-print="true"]')).toBeTruthy();
    const stylesText = [...document.head.querySelectorAll('style')].map(s => s.textContent || '').join('\n');
    expect(stylesText).toContain('@media print');
  });
});

describe('Geography Explorer & Geometry Prover (geoQuiz / geometryProver) Wave 7 enhancements', () => {
  it('computes Great-Circle distances and Mercator area distortion table with formula-safe CSV', () => {
    resetStemLab();
    loadTool('stem_lab/stem_tool_geo.js', 'geoQuiz');
    const P = window.__alloGeoPure;
    expect(typeof P.computeGreatCircleTable).toBe('function');
    expect(typeof P.greatCircleTableToCsv).toBe('function');

    const rows = P.computeGreatCircleTable();
    expect(rows.length).toBe(4);
    const nycLon = rows.find(r => r.route.includes('New York'));
    expect(nycLon.distanceKm).toBeGreaterThan(5400);
    expect(nycLon.distanceKm).toBeLessThan(5700);
    // Reykjavik (~64 deg N) has much higher Mercator area distortion than Quito (~0 deg)
    const reykQuito = rows.find(r => r.route.includes('Reykjavik'));
    expect(reykQuito.mercatorScaleFrom).toBeGreaterThan(4);
    expect(reykQuito.mercatorScaleTo).toBeCloseTo(1, 1);

    const csv = P.greatCircleTableToCsv([{ route: '=InjectedRoute', distanceKm: 5570, distanceMiles: 3461, estFlightHours: 6.3, mercatorScaleFrom: 1.74, mercatorScaleTo: 2.58 }]);
    expect(csv).toContain("'=InjectedRoute");
  });

  it('injects @media print CSS for geoQuiz and geometryProver', () => {
    mountTool('stem_lab/stem_tool_geo.js', 'geoQuiz');
    const stylesText = [...document.head.querySelectorAll('style')].map(s => s.textContent || '').join('\n');
    expect(stylesText).toContain('@media print');
  });
});

describe('Machine Lab (machineLab) Wave 8 enhancements', () => {
  it('compares IMA, AMA, mechanical efficiency, and effort force across 6 simple machines with formula-safe CSV', () => {
    resetStemLab();
    loadTool('stem_lab/stem_tool_machinelab.js', 'machineLab');
    const P = window.__machineLabPure;
    expect(typeof P.compareSimpleMachinesTable).toBe('function');
    expect(typeof P.machineComparisonToCsv).toBe('function');

    const tbl = P.compareSimpleMachinesTable(300, 0.2);
    expect(tbl.rows.length).toBe(6);
    tbl.rows.forEach(r => {
      expect(r.ama).toBeLessThanOrEqual(r.ima);
      expect(r.effortForceN).toBeLessThan(300);
      expect(r.efficiencyPct + r.frictionLossPct).toBeCloseTo(100, 0);
    });

    const csv = P.machineComparisonToCsv({
      rows: [{ label: '=LeverFormula', loadN: 300, ima: 3, ama: 2.6, efficiencyPct: 87, effortForceN: 115, frictionLossPct: 13 }]
    });
    expect(csv).toContain("'=LeverFormula");
    expect(csv).toContain('Efficiency (%)');
  });

  it('injects @media print CSS for Machine Lab', () => {
    mountTool('stem_lab/stem_tool_machinelab.js', 'machineLab');
    const stylesText = [...document.head.querySelectorAll('style')].map(s => s.textContent || '').join('\n');
    expect(stylesText).toContain('@media print');
  });
});

describe('World Builder (worldBuilder) Wave 8 enhancements', () => {
  it('exports formula-safe orographic climate transect CSV and planetary Markdown biome sheet', () => {
    resetStemLab();
    loadTool('stem_lab/stem_tool_worldbuilder.js', 'worldBuilder');
    const P = window.__alloWorldBuilderPure;
    expect(typeof P.climateTransectToCsv).toBe('function');
    expect(typeof P.biomeSummaryMarkdown).toBe('function');

    const climate = P.simulateWorldClimateBiome({ latitudeDeg: 35, elevationM: 2200, oceanDistKm: 300, axialTiltDeg: 23.4 });
    const csv = P.climateTransectToCsv(climate);
    expect(csv).toContain('Elevation (m)');
    expect(csv).toContain('Whittaker Biome');
    expect(csv.split('\r\n').length).toBeGreaterThan(3);

    const md = P.biomeSummaryMarkdown(climate, 'Cascadia Prime');
    expect(md).toContain('# Cascadia Prime — Planetary Climate & Biome Sheet');
    expect(md).toContain('Rain Shadow Depletion');
  });

  it('injects @media print CSS for World Builder', () => {
    mountTool('stem_lab/stem_tool_worldbuilder.js', 'worldBuilder');
    const stylesText = [...document.head.querySelectorAll('style')].map(s => s.textContent || '').join('\n');
    expect(stylesText).toContain('@media print');
  });
});

describe('Cephalopod Lab (cephalopodLab) Wave 8 enhancements', () => {
  it('summarizes camouflage habitats and generates formula-safe CSV export', () => {
    resetStemLab();
    loadTool('stem_lab/stem_tool_cephalopodlab.js', 'cephalopodLab');
    const P = window.CephalopodLabPure;
    expect(typeof P.summarizeCamoTargets).toBe('function');
    expect(typeof P.camoTargetsToCsv).toBe('function');

    const targets = P.summarizeCamoTargets();
    expect(targets.length).toBeGreaterThanOrEqual(3);
    const csv = P.camoTargetsToCsv([{ id: 'reef', label: '=CoralFormula', hue: 30, brightness: 65, texture: 80, note: 'High papillae' }]);
    expect(csv).toContain("'=CoralFormula");
    expect(csv).toContain('Papillae / Texture');
  });

  it('injects @media print CSS for Cephalopod Lab', () => {
    mountTool('stem_lab/stem_tool_cephalopodlab.js', 'cephalopodLab');
    const stylesText = [...document.head.querySelectorAll('style')].map(s => s.textContent || '').join('\n');
    expect(stylesText).toContain('@media print');
  });
});

describe('Number Line Lab (numberline) Wave 9 enhancements', () => {
  it('computes benchmark conversions and generates formula-safe CSV export', () => {
    resetStemLab();
    loadTool('stem_lab/stem_tool_numberline.js', 'numberline');
    const P = window.NumberLinePure;
    expect(typeof P.buildNumberLineBenchmarks).toBe('function');
    expect(typeof P.numberLineBenchmarksToCsv).toBe('function');

    const rows = P.buildNumberLineBenchmarks(-1, 1, 4);
    expect(rows.length).toBe(5);
    expect(rows[0].decimal).toBe(-1);
    expect(rows[0].absoluteValue).toBe(1);
    expect(rows[0].opposite).toBe(1);
    expect(rows[1].decimal).toBe(-0.5);
    expect(rows[1].fraction).toBe('-1/2');
    expect(rows[1].percent).toBe(-50);
    expect(rows[2].decimal).toBe(0);
    expect(rows[3].decimal).toBe(0.5);
    expect(rows[3].fraction).toBe('1/2');

    const csv = P.numberLineBenchmarksToCsv(rows, '=LineFormula');
    expect(csv).toContain("'=LineFormula");
    expect(csv).toContain('Absolute Value |x|');
    expect(csv).toContain('-1/2');
  });

  it('injects @media print CSS for Number Line Lab', () => {
    mountTool('stem_lab/stem_tool_numberline.js', 'numberline');
    const stylesText = [...document.head.querySelectorAll('style')].map(s => s.textContent || '').join('\n');
    expect(stylesText).toContain('@media print');
  });
});

describe('Ratios & Proportions Lab (ratioLab) Wave 9 enhancements', () => {
  it('builds reduced ratio scale tables and generates formula-safe CSV export', () => {
    resetStemLab();
    loadTool('stem_lab/stem_tool_ratios.js', 'ratioLab');
    const P = window.__alloRatiosPure;
    expect(typeof P.buildRatioScaleTable).toBe('function');
    expect(typeof P.ratioTableToCsv).toBe('function');

    const tbl = P.buildRatioScaleTable(4, 6, 5);
    expect(tbl.reducedLabel).toBe('2:3');
    expect(tbl.unitRate).toBeCloseTo(1.5, 4);
    expect(tbl.rows.length).toBe(5);
    expect(tbl.rows[2].partA).toBe(6);
    expect(tbl.rows[2].partB).toBe(9);
    expect(tbl.rows[2].total).toBe(15);

    const csv = P.ratioTableToCsv(tbl, '=RatioInjection');
    expect(csv).toContain("'=RatioInjection");
    expect(csv).toContain('3x,6,9,15');
    expect(csv).toContain('Part A (%)');
  });

  it('injects @media print CSS for Ratios & Proportions Lab', () => {
    mountTool('stem_lab/stem_tool_ratios.js', 'ratioLab');
    const stylesText = [...document.head.querySelectorAll('style')].map(s => s.textContent || '').join('\n');
    expect(stylesText).toContain('@media print');
  });
});

describe('Area & Perimeter Lab (areaPerimeter) Wave 9 enhancements', () => {
  it('generates formula-safe fixed-perimeter optimization CSV export', () => {
    resetStemLab();
    loadTool('stem_lab/stem_tool_areaperimeter.js', 'areaPerimeter');
    const P = window.__alloAreaPerimPure;
    expect(typeof P.fixedPerimeterTableToCsv).toBe('function');

    const csv = P.fixedPerimeterTableToCsv(24, '=AreaFormula');
    expect(csv).toContain("'=AreaFormula");
    expect(csv).toContain('6,6,24,36,Yes');
  });

  it('injects @media print CSS for Area & Perimeter Lab', () => {
    mountTool('stem_lab/stem_tool_areaperimeter.js', 'areaPerimeter');
    const stylesText = [...document.head.querySelectorAll('style')].map(s => s.textContent || '').join('\n');
    expect(stylesText).toContain('@media print');
  });
});

describe('Oratory & Rhetoric Studio (oratory) Wave 10 enhancements', () => {
  it('generates formula-safe rhetoric CSV and Markdown reports', () => {
    resetStemLab();
    loadTool('stem_lab/stem_tool_oratory.js', 'oratory');
    const P = window.OratoryPure;
    expect(typeof P.rhetoricAnalysisToCsv).toBe('function');
    expect(typeof P.rhetoricReportToMarkdown).toBe('function');

    const draft = 'Have you ever noticed how much cleaner our campus becomes when everyone pitches in? As student council members, we tracked three weeks of cafeteria data and saw waste drop by 40% because clearly labeled bins worked. Imagine walking into a bright, welcoming lunchroom every single afternoon. Join us this Friday to expand the program across every hallway!';
    const csv = P.rhetoricAnalysisToCsv(draft, 140, '=SpeechFormula');
    expect(csv).toContain("'=SpeechFormula");
    expect(csv).toContain('Ethos Score (/100)');
    expect(csv).toContain('Overall Readiness (/100)');

    const md = P.rhetoricReportToMarkdown(draft, 140, 'Campus Green Initiative');
    expect(md).toContain('# Campus Green Initiative');
    expect(md).toContain('Persuasion Triad:');
  });

  it('injects @media print CSS for Oratory Studio', () => {
    mountTool('stem_lab/stem_tool_oratory.js', 'oratory');
    const stylesText = [...document.head.querySelectorAll('style')].map(s => s.textContent || '').join('\n');
    expect(stylesText).toContain('@media print');
  });
});

describe('Angles & Geometry Studio (protractor) Wave 10 enhancements', () => {
  it('exports formula-safe polygon angle-sum sweep and transversal CSV tables', () => {
    resetStemLab();
    loadTool('stem_lab/stem_tool_angles.js', 'protractor');
    const P = window.__alloAnglesPure;
    expect(typeof P.polygonSweepTableToCsv).toBe('function');
    expect(typeof P.transversalAnglesToCsv).toBe('function');

    const polyCsv = P.polygonSweepTableToCsv(6, '=PolyFormula');
    expect(polyCsv).toContain("'=PolyFormula");
    expect(polyCsv).toContain('3,1,0,180,60,120,360');
    expect(polyCsv).toContain('6,4,9,720,120,60,360');

    const transCsv = P.transversalAnglesToCsv(60, '+TransFormula');
    expect(transCsv).toContain("'+TransFormula");
    expect(transCsv).toContain('Angle 1');
    expect(transCsv).toContain('Acute');
    expect(transCsv).toContain('Obtuse');
  });

  it('injects @media print CSS for Angles Studio', () => {
    mountTool('stem_lab/stem_tool_angles.js', 'protractor');
    const stylesText = [...document.head.querySelectorAll('style')].map(s => s.textContent || '').join('\n');
    expect(stylesText).toContain('@media print');
  });
});

describe('3D Volume Lab (volume) Wave 10 enhancements', () => {
  it('exports formula-safe Square-Cube Law scaling CSV and injects @media print CSS', () => {
    resetStemLab();
    loadTool('stem_lab/stem_tool_volume.js', 'volume');
    const P = window.__alloVolumePure;
    expect(typeof P.cavalieriScalingToCsv).toBe('function');

    const csv = P.cavalieriScalingToCsv('cylinder', 3, 6, '=CubeFormula');
    expect(csv).toContain("'=CubeFormula");
    expect(csv).toContain('Scale Factor (k)');
    expect(csv).toContain(',2,4,8,');

    mountTool('stem_lab/stem_tool_volume.js', 'volume');
    const stylesText = [...document.head.querySelectorAll('style')].map(s => s.textContent || '').join('\n');
    expect(stylesText).toContain('@media print');
  });
});

describe('Rocks & Minerals Explorer (rocks) Wave 11 enhancements', () => {
  it('exports formula-safe Bowen crystallization sequence CSV and injects @media print CSS', () => {
    resetStemLab();
    loadTool('stem_lab/stem_tool_rocks.js', 'rocks');
    const P = window.__alloRocksPure;
    expect(typeof P.bowenCoolingToCsv).toBe('function');

    const csv = P.bowenCoolingToCsv({ magmaType: 'felsic', depthKm: 10, waterPct: 2 }, '=BowenFormula');
    expect(csv).toContain("'=BowenFormula");
    expect(csv).toContain('Quartz');
    expect(csv).toContain('Crystallization Temp (C)');

    mountTool('stem_lab/stem_tool_rocks.js', 'rocks');
    const stylesText = [...document.head.querySelectorAll('style')].map(s => s.textContent || '').join('\n');
    expect(stylesText).toContain('@media print');
  });
});

describe('Geology Explorer (geologyExplorer) Wave 11 enhancements', () => {
  it('exports formula-safe metamorphic P-T facies grid CSV and injects @media print CSS', () => {
    resetStemLab();
    loadTool('stem_lab/stem_tool_geologyexplorer.js', 'geologyExplorer');
    const P = window.__alloGeologyPure;
    expect(typeof P.metamorphicFaciesGridToCsv).toBe('function');

    const csv = P.metamorphicFaciesGridToCsv('=FaciesFormula');
    expect(csv).toContain("'=FaciesFormula");
    expect(csv).toContain('Subduction Blueschist');
    expect(csv).toContain('Geotherm (C/km)');

    mountTool('stem_lab/stem_tool_geologyexplorer.js', 'geologyExplorer');
    const stylesText = [...document.head.querySelectorAll('style')].map(s => s.textContent || '').join('\n');
    expect(stylesText).toContain('@media print');
  });
});

describe('Universe Explorer (universe) Wave 11 enhancements', () => {
  it('compares Friedmann cosmology presets and exports formula-safe a(t) expansion CSV', () => {
    resetStemLab();
    loadTool('stem_lab/stem_tool_universe.js', 'universe');
    const C = window.__alloUniverseCosmology;
    expect(typeof C.compareCosmologyPresets).toBe('function');
    expect(typeof C.friedmannSeriesToCsv).toBe('function');

    const cmp = C.compareCosmologyPresets();
    expect(cmp.length).toBe(4);
    const lcdm = cmp.find(c => c.id === 'lcdm');
    const crunch = cmp.find(c => c.id === 'crunch');
    expect(lcdm.ageGyr).toBeGreaterThan(12);
    expect(lcdm.fate).toBe('accelerating');
    expect(crunch.collapsed).toBe(true);

    const csv = C.friedmannSeriesToCsv({ omegaM: 0.315, omegaL: 0.685, H0: 67.4 }, '=HubbleFormula');
    expect(csv).toContain("'=HubbleFormula");
    expect(csv).toContain('Scale Factor a(t)');
    expect(csv).toContain('Redshift z');
  });

  it('injects @media print CSS for Universe Explorer', () => {
    mountTool('stem_lab/stem_tool_universe.js', 'universe');
    const stylesText = [...document.head.querySelectorAll('style')].map(s => s.textContent || '').join('\n');
    expect(stylesText).toContain('@media print');
  });
});







