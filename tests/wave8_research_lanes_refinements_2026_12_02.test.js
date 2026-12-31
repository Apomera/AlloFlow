// @vitest-environment jsdom
// Wave 8 regression tests for AlloFlow's three Research Hub Lanes:
//   1. Scientific Research Lane (research_lane_scientific_module.js)
//   2. Engineering Research Lane (research_lane_engineering_module.js)
//   3. Humanities Research Lane (research_lane_humanities_module.js)

import { describe, it, expect, beforeAll, afterEach, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { setupLane, laneConfig, laneInternals, renderLaneStage } from './helpers/research_lane_harness.js';
import { internals as hubInternals } from './helpers/research_hub_harness.js';

const require = createRequire(import.meta.url);
const MODULES_DIR = resolve(process.cwd(), 'desktop/web-app/node_modules');
const React = require(resolve(MODULES_DIR, 'react'));
const ReactDOMClient = require(resolve(MODULES_DIR, 'react-dom/client'));
const { act } = React;
let axe;
try { axe = require(resolve(MODULES_DIR, 'axe-core')); } catch (_) { axe = require('axe-core'); }

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

async function runAxe(container) {
  const res = await axe.run(container, {
    rules: {
      'color-contrast': { enabled: false },
      region: { enabled: false },
    },
  });
  return res.violations;
}

function setInputValue(el, value) {
  const proto = el.tagName === 'TEXTAREA'
    ? window.HTMLTextAreaElement.prototype
    : el.tagName === 'SELECT'
      ? window.HTMLSelectElement.prototype
      : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
  if (setter) setter.call(el, value);
  else el.value = value;
  const evtType = el.tagName === 'SELECT' ? 'change' : 'input';
  el.dispatchEvent(new Event(evtType, { bubbles: true }));
  if (evtType === 'input') el.dispatchEvent(new Event('change', { bubbles: true }));
}

const StubPrimitive = (props) => React.createElement('div', { 'data-stub': 'true' }, props?.children);

function makeBaseCtx(laneName, journal, setJournal, overrides = {}) {
  const lane = laneConfig(laneName);
  return Object.assign({
    t: () => '',
    lane,
    journal,
    setJournal,
    ask: async () => ({ ok: true, data: {} }),
    addToast: vi.fn(),
    primitives: {
      SuggestionBadge: StubPrimitive,
      ExemplarPair: StubPrimitive,
      VoiceNoteBlock: StubPrimitive,
      CostMeter: StubPrimitive,
      aiScalarText: hubInternals().aiScalarText,
    },
    constants: { MAX_AI_CALLS_PER_SESSION: 8, ANSWER_HARD_CAP: 1200, VOICE_NOTE_MAX_SECONDS: 60 },
    onExitLane: vi.fn(),
  }, overrides);
}

let mountEl = null;
let root = null;
let errorSpy = null;

function mountLane(laneName, initialOverrides = {}, ctxOverrides = {}) {
  const lane = laneConfig(laneName);
  let latestJournal = null;
  function Harness() {
    const [journal, setJournal] = React.useState(() =>
      Object.assign(hubInternals().emptyJournal(), { activeLane: laneName }, initialOverrides),
    );
    latestJournal = journal;
    return lane.render(makeBaseCtx(laneName, journal, setJournal, ctxOverrides));
  }
  mountEl = document.createElement('div');
  document.body.appendChild(mountEl);
  root = ReactDOMClient.createRoot(mountEl);
  act(() => {
    root.render(React.createElement(Harness));
  });
  return {
    el: mountEl,
    getJournal: () => latestJournal,
  };
}

beforeAll(() => {
  setupLane('scientific');
  setupLane('engineering');
  setupLane('humanities');
});

afterEach(() => {
  if (root) {
    act(() => { root.unmount(); });
    root = null;
  }
  if (mountEl) {
    mountEl.remove();
    mountEl = null;
  }
  if (errorSpy) {
    errorSpy.mockRestore();
    errorSpy = null;
  }
  delete window.__alloStudentAiDisabled;
});

// ═════════════════════════════════════════════════════════════════════════
// 1. Scientific Research Lane — Wave 8
// ═════════════════════════════════════════════════════════════════════════
describe('Wave 8 · Scientific Research Lane', () => {
  it('injects dark/contrast/forced-colors CSS and exports a Markdown Lab Notebook', async () => {
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { el } = mountLane('scientific', {
      activeStage: 'notice_wonder',
      questionTitle: 'Why does pond algae double after heavy fertilizer runoff?',
    });
    const styleEl = document.getElementById('rls-a11y-css');
    expect(styleEl).toBeTruthy();
    expect(styleEl.textContent).toContain('.theme-dark');
    expect(styleEl.textContent).toContain('.theme-contrast');
    expect(styleEl.textContent).toContain('forced-colors');

    const exportLink = el.querySelector('a[download="scientific-inquiry-notebook.md"]');
    expect(exportLink).toBeTruthy();
    expect(decodeURIComponent(exportLink.getAttribute('href'))).toContain('pond algae double');

    const tabpanel = el.querySelector('[role="tabpanel"]');
    expect(tabpanel).toBeTruthy();
    expect(await runAxe(el)).toEqual([]);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('renders model token diff, v1→vN table, numeric evidence statistics, surprise meter, and claim substrate badge', async () => {
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const sharedJournal = {
      questionTitle: 'How does nitrate concentration drive pond eutrophication?',
      modelSnapshots: [
        { v: 1, ts: 1700000000000, text: 'Sunlight causes algae blooms when nutrients accumulate.', confidence: 2 },
        { v: 2, ts: 1700003600000, text: 'Excess nitrate triggers rapid cyanobacteria growth that depletes dissolved oxygen.', confidence: 4 },
      ],
      evidenceCards: [
        { id: 'ev1', type: 'measurement', text: 'Site A nitrate measured 12.4 mg/L after storm runoff', surprise: false, ts: 1700001000000 },
        { id: 'ev2', type: 'measurement', text: 'Site B nitrate measured 18.6 mg/L downstream', surprise: true, ts: 1700002000000 },
        { id: 'ev3', type: 'measurement', text: 'Site C control measured 4.0 mg/L upstream', surprise: false, ts: 1700003000000 },
      ],
      claims: [
        { id: 'cl1', text: 'Runoff spikes downstream nitrate above 15 mg/L', linkedEvidenceIds: ['ev1', 'ev2'], label: 'supported', reasoning: 'Because Site B doubled compared to upstream control.' },
      ],
    };

    const htmlModel = renderLaneStage('scientific', 'model_it', sharedJournal);
    expect(htmlModel).toContain('v1');
    expect(htmlModel).toContain('v2');
    expect(htmlModel).toContain('<table');

    const htmlPlan = renderLaneStage('scientific', 'plan', sharedJournal);
    expect(htmlPlan).toContain('role="tabpanel"');

    const htmlGather = renderLaneStage('scientific', 'gather', sharedJournal);
    expect(htmlGather).toContain('<meter');
    expect(htmlGather).toContain('11.67'); // mean of (12.4 + 18.6 + 4.0) / 3

    const htmlShare = renderLaneStage('scientific', 'revise_share', sharedJournal);
    expect(htmlShare).toContain('data-claim-substrate-link="linked"');

    const { el } = mountLane('scientific', Object.assign({ activeStage: 'gather' }, sharedJournal));
    expect(await runAxe(el)).toEqual([]);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('rejects duplicate indices and out-of-bounds indices in wonderSorterValidate while allowing voice-note items', () => {
    const lane = laneConfig('scientific');
    const tp = lane.touchpoints.find((x) => x.id === 'wonder_sorter');
    expect(tp).toBeTruthy();
    const journal = {
      devLevel: '6_8',
      wonderings: [
        { id: 'w1', text: 'Why do algae blooms peak after heavy spring rain?' },
        { id: 'w2', text: '', audioBase64: 'AAAA', durationS: 8 },
      ],
    };
    const dupRes = tp.validate({
      sorted: [
        { index: 1, verbatim: 'Why do algae blooms peak after heavy spring rain?', bucket: 'investigable' },
        { index: 1, verbatim: 'Why do algae blooms peak after heavy spring rain?', bucket: 'not_yet' },
      ],
    }, journal);
    expect(dupRes.__rejected).toBe(true);
    expect(dupRes.rejectReason).toBe('sorted_duplicate_index');

    const oobRes = tp.validate({
      sorted: [
        { index: 1, verbatim: 'Why do algae blooms peak after heavy spring rain?', bucket: 'investigable' },
        { index: 5, verbatim: '[voice note 8s]', bucket: 'not_yet' },
      ],
    }, journal);
    expect(oobRes.__rejected).toBe(true);
    expect(oobRes.rejectReason).toBe('sorted_index_out_of_range');

    const okRes = tp.validate({
      sorted: [
        { index: 1, verbatim: 'Why do algae blooms peak after heavy spring rain?', bucket: 'investigable' },
        { index: 2, verbatim: '[voice note 8s]', bucket: 'not_yet' },
      ],
    }, journal);
    expect(okRes.__rejected).toBeFalsy();
  });

  it('keeps honestUncertaintyValidate aligned when claims contain falsy entries', () => {
    const S = laneInternals('scientific');
    const res = S.honestUncertaintyValidate({
      per_claim: [
        { student_label: 'supported', calibration_flag: 'over-confident', evidence_cited: [] },
      ],
    }, { claims: [null, { text: 'Nitrate drives blooms.', label: 'supported' }], evidenceCards: [] });
    expect(res.__rejected).toBeFalsy();
  });
});

// ═════════════════════════════════════════════════════════════════════════
// 2. Engineering Research Lane — Wave 8
// ═════════════════════════════════════════════════════════════════════════
describe('Wave 8 · Engineering Research Lane', () => {
  it('injects dark/contrast CSS, exports Markdown Design Brief, and links tabpanel cleanly with 0 axe violations', async () => {
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { el } = mountLane('engineering', {
      activeStage: 'define_problem',
      stakeholderProfile: {
        name: 'Nurse Rosa Delgado',
        group: 'Rural clinic health workers needing portable solar-powered water filtration',
      },
    });
    const styleEl = document.getElementById('allo-research-lane-engineering-a11y-css');
    expect(styleEl).toBeTruthy();
    expect(styleEl.textContent).toContain('.theme-dark');
    expect(styleEl.textContent).toContain('.theme-contrast');

    const exportLink = el.querySelector('a[download="engineering-design-brief.md"]');
    expect(exportLink).toBeTruthy();
    expect(decodeURIComponent(exportLink.getAttribute('href'))).toContain('Nurse Rosa Delgado');

    const tabpanel = el.querySelector('[role="tabpanel"]#eng-stage-panel');
    expect(tabpanel).toBeTruthy();
    expect(await runAxe(el)).toEqual([]);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('renders Pareto ±1 weight sensitivity analyzer, what-if preview, and Build v1→vN delta table', async () => {
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const engJournal = {
      stakeholderProfile: { name: 'Clinic water team', group: 'Community clinic technicians' },
      criteria: [
        { id: 'c1', name: 'Cost', kind: 'constraint', category: 'cost', target: 0, unit: 'USD', direction: 'at_most', weight: 3 },
        { id: 'c2', name: 'Turbidity safety', kind: 'constraint', category: 'physical_safety', target: 0.05, unit: 'NTU', direction: 'meet', weight: 5 },
        { id: 'c3', name: 'Flow rate', kind: 'criterion', category: 'performance', target: 10, unit: 'L/min', direction: 'at_least', weight: 4 },
      ],
      candidateConcepts: [
        { id: 'cand1', name: 'Ceramic Dome', mechanism: 'Gravity micro-porous ceramic dome filter element', sketches: [] },
        { id: 'cand2', name: 'Bio-Sand Bed', mechanism: 'Multi-layer silica sand and activated charcoal bed', sketches: [] },
      ],
      decisionMatrix: [
        { candidateId: 'cand1', criterionId: 'c1', score: 4 },
        { candidateId: 'cand1', criterionId: 'c2', score: 5 },
        { candidateId: 'cand1', criterionId: 'c3', score: 3 },
        { candidateId: 'cand2', criterionId: 'c1', score: 5 },
        { candidateId: 'cand2', criterionId: 'c2', score: 4 },
        { candidateId: 'cand2', criterionId: 'c3', score: 4 },
      ],
      buildLog: [
        { v: 1, candidateId: 'cand1', notes: 'Initial bench assembly', ts: 1700001000000 },
        { v: 2, candidateId: 'cand1', notes: 'Increased head pressure', ts: 1700002000000 },
      ],
      testRun: [
        { id: 'tr1', buildLogV: 1, criterionId: 'c2', measured: 0.051, pass: true, ts: 1700001100000 },
        { id: 'tr2', buildLogV: 1, criterionId: 'c3', measured: 8.5, pass: false, ts: 1700001200000 },
        { id: 'tr3', buildLogV: 2, criterionId: 'c2', measured: 0.050, pass: true, ts: 1700002100000 },
        { id: 'tr4', buildLogV: 2, criterionId: 'c3', measured: 11.2, pass: true, ts: 1700002200000 },
      ],
    };

    const htmlDevelop = renderLaneStage('engineering', 'develop_candidates', engJournal);
    expect(htmlDevelop).toContain('Pareto frontier');
    expect(htmlDevelop).toContain('What-if');

    const htmlBuild = renderLaneStage('engineering', 'build_test', engJournal);
    expect(htmlBuild).toContain('0.051');

    const htmlOpt = renderLaneStage('engineering', 'optimize', engJournal);
    expect(htmlOpt).toContain('data-build-delta-table="true"');
    expect(htmlOpt).toContain('11.2');
    expect(htmlOpt).toContain('<table');

    const { el } = mountLane('engineering', Object.assign({ activeStage: 'develop_candidates' }, engJournal));
    expect(await runAxe(el)).toEqual([]);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('surfaces AI unavailable errors visibly via BlockedNote alert instead of failing silently', async () => {
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    window.__alloStudentAiDisabled = true;
    const { el } = mountLane('engineering', { activeStage: 'define_problem' });
    const aiBtn = Array.from(el.querySelectorAll('button')).find((b) => /Surface constraints/i.test(b.textContent));
    expect(aiBtn).toBeTruthy();
    await act(async () => {
      aiBtn.click();
      await Promise.resolve();
    });
    const alerts = Array.from(el.querySelectorAll('[role="alert"]'));
    expect(alerts.some((a) => /unavailable/i.test(a.textContent))).toBe(true);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('evaluates small-target meet direction accurately via relative tolerance check in source', () => {
    const src = readFileSync('research_lane_engineering_source.jsx', 'utf8');
    expect(src).toContain("crit.direction === 'meet'");
    expect(src).toContain('Math.abs(measured - crit.target) / Math.abs(crit.target) <= 0.1');
  });
});

// ═════════════════════════════════════════════════════════════════════════
// 3. Humanities Research Lane — Wave 8
// ═════════════════════════════════════════════════════════════════════════
describe('Wave 8 · Humanities Research Lane', () => {
  it('injects dark/contrast CSS, exports Markdown Inquiry Outline, and wires tabpanel with 0 axe violations', async () => {
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { el } = mountLane('humanities', {
      activeStage: 'frame_question',
      questionTitle: 'Should our municipal archive restrict public access to 1968 protest photographs?',
    });
    const styleEl = document.getElementById('allo-research-lane-humanities-a11y-css');
    expect(styleEl).toBeTruthy();
    expect(styleEl.textContent).toContain('.theme-dark');
    expect(styleEl.textContent).toContain('.theme-contrast');

    const exportLink = el.querySelector('a[download="humanities-inquiry-outline.md"]');
    expect(exportLink).toBeTruthy();
    expect(decodeURIComponent(exportLink.getAttribute('href'))).toContain('municipal archive restrict');

    const tabpanel = el.querySelector('[role="tabpanel"]#hum-stage-panel');
    expect(tabpanel).toBeTruthy();
    expect(el.querySelector('[data-frame-readiness="true"]')).toBeTruthy();
    expect(await runAxe(el)).toEqual([]);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('unlocks SIFT Find independent corroboration for non-URL books/archives while still blocking same-host URLs', async () => {
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { el } = mountLane('humanities', {
      activeStage: 'sift_triage',
      sources: [
        {
          id: 's_book1',
          kind: 'primary_document',
          citation: 'City Council Minutes, Box 14 Folder 3, 1968',
          provenance: { publishingOrg: 'Municipal Archives' },
          sift: { tier: 'unvetted', stop: { firstReactionText: 'Initial reading suggests city officials anticipated controversy over street closures.' }, investigate: { whoMadeItFacts: [] }, find: { independentCoverageSourceIds: [] }, trace: {} },
          humanitiesContext: { relationshipType: 'primary_record', inquiryRelationship: 'supports' },
        },
        {
          id: 's_book2',
          kind: 'archival',
          citation: 'Neighborhood Oral History Transcript #42 (1971)',
          provenance: { publishingOrg: 'Community Memory Project' },
          sift: { tier: 'unvetted', stop: { firstReactionText: 'Eyewitness accounts emphasize unrecorded community meetings prior to the vote.' }, investigate: { whoMadeItFacts: [] }, find: { independentCoverageSourceIds: [] }, trace: {} },
          humanitiesContext: { relationshipType: 'testimony', inquiryRelationship: 'complicates' },
        },
        {
          id: 's_web1',
          kind: 'web_article',
          citation: 'https://www.example.org/story-a',
          provenance: {},
          sift: { tier: 'unvetted', stop: { firstReactionText: 'Summary article from example.org citing unnamed municipal staff.' }, investigate: { whoMadeItFacts: [] }, find: { independentCoverageSourceIds: [] }, trace: {} },
        },
        {
          id: 's_web2',
          kind: 'web_article',
          citation: 'https://example.org/story-b',
          provenance: {},
          sift: { tier: 'unvetted', stop: { firstReactionText: 'Second post on the exact same domain without outside citations.' }, investigate: { whoMadeItFacts: [] }, find: { independentCoverageSourceIds: [] }, trace: {} },
        },
      ],
    });

    expect(el.querySelector('[data-sheg-sift-dashboard="true"]')).toBeTruthy();
    expect(el.querySelector('[data-corroboration-matrix="true"]')).toBeTruthy();

    // Open Find gate on first archival book source — second archival source MUST be enabled!
    const findButtons = Array.from(el.querySelectorAll('button')).filter((b) => /Find — independent coverage/i.test(b.textContent));
    expect(findButtons.length).toBe(4);
    await act(async () => {
      findButtons[0].click();
      await Promise.resolve();
    });
    const book1FindPanel = document.getElementById('sift-panel-s_book1-find');
    expect(book1FindPanel).toBeTruthy();
    const book2Chip = Array.from(book1FindPanel.querySelectorAll('button')).find((b) => b.textContent.includes('Neighborhood Oral History'));
    expect(book2Chip).toBeTruthy();
    expect(book2Chip.disabled).toBe(false);

    // Open Find gate on www.example.org — bare example.org MUST remain disabled (same normalized host)!
    await act(async () => {
      findButtons[2].click();
      await Promise.resolve();
    });
    const web1FindPanel = document.getElementById('sift-panel-s_web1-find');
    expect(web1FindPanel).toBeTruthy();
    const sameHostChip = Array.from(web1FindPanel.querySelectorAll('button')).find((b) => b.textContent.includes('https://example.org/story-b'));
    expect(sameHostChip).toBeTruthy();
    expect(sameHostChip.disabled).toBe(true);

    expect(await runAxe(el)).toEqual([]);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('links WarrantLab position validation to Stage 5 snapshots, enforces NO-AI Stage 5, and clears staleLabel on snapshot save', async () => {
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { el, getJournal } = mountLane('humanities', {
      activeStage: 'positionality_reckoning',
      devLevel: '3_5',
      positionality: { text: 'My aunt taught at this school in 1979 and remembers the archive policy debate.', staleLabel: true },
      positionalitySnapshots: [],
    });

    // Stage 5 is structurally NO-AI: zero AI buttons and explicit NO-AI alert
    const noAiAlert = Array.from(el.querySelectorAll('[role="alert"]')).find((a) => /NO-AI STAGE/i.test(a.textContent));
    expect(noAiAlert).toBeTruthy();
    expect(el.querySelector('[data-reckoning-readiness="true"]')).toBeTruthy();

    const textareas = Array.from(el.querySelectorAll('textarea'));
    expect(textareas.length).toBeGreaterThanOrEqual(5);
    const select = el.querySelector('select');
    await act(async () => {
      setInputValue(textareas[1], 'I see how alumni families read digitized yearbooks as personal harm.');
      setInputValue(textareas[2], 'I miss how professional archivists balance legal retention rules daily.');
      setInputValue(select, 'kin');
      await Promise.resolve();
    });
    const saveSnapBtn = Array.from(el.querySelectorAll('button')).find((b) => /Save positionality snapshot/i.test(b.textContent));
    expect(saveSnapBtn).toBeTruthy();
    expect(saveSnapBtn.disabled).toBe(false);
    await act(async () => {
      saveSnapBtn.click();
      await Promise.resolve();
    });
    expect(getJournal().positionalitySnapshots.length).toBe(1);
    expect(getJournal().positionality.staleLabel).toBe(false);

    // WarrantLab recognizes Stage 5 snapshot phrases for positionalityLinkText
    const htmlWarrant = renderLaneStage('humanities', 'warrant_lab', {
      positionality: { text: '' },
      positionalitySnapshots: [{ v: 1, visibilityField: 'professional archivists balance legal retention rules', obscuringField: 'unrecorded student voices' }],
      claimEvidenceLinks: [{ id: 'cel1', evidenceIds: [], warrant: '', qualifier: '', rebuttal: '' }],
    });
    expect(htmlWarrant).toContain('data-position-readiness="true"');
    expect(htmlWarrant).toContain('data-toulmin-strength="true"');

    // Stage 6 renders word-count progressbar & 3-point Foreclosure Coda checklist
    const htmlCompose = renderLaneStage('humanities', 'genre_composition', {
      stakesAudience: { chip: 'school_community', label: 'My school community' },
      genreChoice: { genre: 'op_ed' },
      positionalitySnapshots: [{ v: 1, obscuringField: 'My standpoint misses archivist staffing limits.' }],
      humanitiesPosition: { whatThisClaimDoesNotSpeakTo: 'This does not settle district-wide legal liability.' },
      absentVoices: [{ id: 'av1', whoseVoiceText: 'Non-alumni families newly enrolled in the district' }],
    });
    expect(htmlCompose).toContain('data-composition-word-progress="true"');
    expect(htmlCompose).toContain('data-foreclosure-checklist="true"');

    expect(await runAxe(el)).toEqual([]);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('surfaces Humanities AI unavailable error via BlockedNote alert', async () => {
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    window.__alloStudentAiDisabled = true;
    const { el } = mountLane('humanities', { activeStage: 'frame_question' });
    const aiBtn = Array.from(el.querySelectorAll('button')).find((b) => /Probe my question/i.test(b.textContent));
    expect(aiBtn).toBeTruthy();
    await act(async () => {
      aiBtn.click();
      await Promise.resolve();
    });
    const alerts = Array.from(el.querySelectorAll('[role="alert"]'));
    expect(alerts.some((a) => /unavailable/i.test(a.textContent))).toBe(true);
    expect(errorSpy).not.toHaveBeenCalled();
  });
});
