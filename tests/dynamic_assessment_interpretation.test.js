// Synthetic item outcomes only. No learner data, credentials, network, or device storage.
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import axe from 'axe-core';
import { loadAlloModule } from './setup.js';
import { createDaWorkspaceFixture } from './helpers/dynamic_assessment_workspace_fixture.js';

const require = createRequire(import.meta.url);
let React, createRoot, act, DA, M, fixture, root, container;
const key = 'alloflow_dynamic_assessment_v1';
const ids = ['math-e-01', 'math-e-02', 'math-e-03'];
beforeAll(() => {
  React = require(resolve(process.cwd(), 'desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve(process.cwd(), 'desktop/web-app/node_modules/react-dom/client')));
  ({ act } = React);
  globalThis.React = window.React = React;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule('dynamic_assessment_module.js');
  DA = window.AlloModules.DynamicAssessment;
  M = DA._meta;
});
beforeEach(() => {
  fixture = createDaWorkspaceFixture(React);
  window.AlloModules.SensitiveWorkspace = fixture.api;
});
afterEach(async () => {
  if (root) await act(async () => { root.unmount(); });
  container?.remove();
  root = container = null;
  delete window.AlloModules.IdentifierRedaction;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function outcome(itemId, phase, correct, level = 0) {
  return {
    phase, itemId, responseStatus: correct ? 'correct' : 'incorrect', finalCorrect: correct,
    scoreAwarded: correct ? 5 - level : 0, promptLevelReached: level,
    supportType: ['none', 'cue', 'leading', 'model', 'directTeach'][level],
    studentResponseText: 'DO-NOT-TRANSFER-RESPONSE', examinerObservation: 'DO-NOT-TRANSFER-NOTE',
    observationTags: [], attemptedAt: '2026-12-01T16:03:00Z'
  };
}
function complete(pre, post, updates = {}) {
  return {
    id: 'synthetic-' + pre + '-' + post, domain: 'math', difficulty: 'easy', mode: 'clinician',
    studentNickname: 'Test Finch', dateStarted: '2026-12-01T16:00:00Z', sessionNote: '',
    currentPhase: 'summary', currentItemIdx: 0, sessionItemIds: ids.slice(), posttestForm: 'same-item',
    itemResults: [
      ...ids.map((id, i) => outcome(id, 'pretest', 5 * i < pre)),
      ...ids.map((id, i) => outcome(id, 'mediation', true, 5 * i < pre ? 0 : i)),
      ...ids.map((id, i) => outcome(id, 'posttest', 5 * i < post)),
    ],
    ...updates
  };
}
function versioned(s) {
  const { probeVersion, itemManifest } = M.buildSessionVersionMetadata(s);
  return { ...s, probeVersion, itemVersionManifest: itemManifest };
}
function allosheet(s) {
  const result = M.buildDynamicAssessmentAlloSheetEnvelope({ sessions: [s] }, { mode: 'detailed' });
  return {
    header: result.tables.find(t => t.id === 'da-session-summary').rows[0].values,
    probes: result.tables.find(t => t.id === 'da-probe-results').rows.map(r => r.values),
    progress: result.tables.find(t => t.id === 'da-progress-summary').rows.map(r => r.values)
  };
}
function csvRow(s) {
  const [header, row] = M.buildSessionStatsCsv([s]).split('\n');
  const cells = row.split(',').map(cell => cell.replace(/^"|"$/g, ''));
  expect(cells).toHaveLength(header.split(',').length);
  return Object.fromEntries(header.split(',').map((name, i) => [name, cells[i]]));
}
async function mount(activeSession, sessions = [], view = 'start', props = {}) {
  fixture.session.storage.setItem(key, JSON.stringify({ sessions, activeSession, onboardingSeen: true, savedProbeTemplates: [] }));
  fixture.session.storage.setItem('alloflow_da_session_state_v1', JSON.stringify({ startScreenView: view }));
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  await act(async () => {
    root.render(React.createElement(DA, {
      React, onClose: vi.fn(), addToast: vi.fn(), t: k => k, studentNickname: '', outputLanguage: 'English', ...props
    }));
  });
}
async function click(button) {
  expect(button).toBeTruthy();
  await act(async () => { button.click(); });
}
async function typeValue(control, value) {
  expect(control).toBeTruthy();
  await act(async () => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(control), 'value').set.call(control, value);
    control.dispatchEvent(new window.Event('input', { bubbles: true }));
  });
}

const buttonWith = text => Array.from(container.querySelectorAll('button')).find(button => button.textContent.includes(text));
const familyDraft = JSON.stringify({
  opener: 'Earlier draft', what_we_learned: 'You got every question right the first time.', strengths: 'Explained subtraction.',
  growth_areas: 'Practice a harder problem.', what_helps: 'A new example may help.', next_steps: 'Try another example.',
  questions_for_team: ['What works well at home?']
});
function mockReview() {
  window.AlloModules.IdentifierRedaction = {
    SensitivePromptReview: () => null,
    createSensitivePromptGate: () => ({ request: async prompt => ({ prompt, searchQuery: '' }), cancelAll() {} })
  };
}

describe('Gain interpretation is independent of coverage', () => {
  it('covers every pretest and retry pattern on a three-item session', () => {
    const sessions = [];
    for (let initial = 0; initial < 8; initial += 1) {
      for (let retry = 0; retry < 8; retry += 1) {
        const s = complete(0, 0, { id: initial + '-' + retry });
        let pre = 0, post = 0;
        ids.forEach((id, i) => {
          const first = Boolean(initial & (1 << i)), last = Boolean(retry & (1 << i));
          s.itemResults[i] = outcome(id, 'pretest', first);
          s.itemResults[6 + i] = outcome(id, 'posttest', last);
          if (first) pre += 5;
          if (last) post += 5;
        });
        const expected = pre === 15 ? null : Math.max(-1, Math.round(100 * (post - pre) / (15 - pre)) / 100);
        expect(M.interpretSession(s)).toMatchObject({ pretestSum: pre, posttestSum: post, growth: post - pre, index: expected });
        expect(M.itemComparison(s).map(row => [row.before, row.after])).toEqual(
          ids.map((_, i) => [Boolean(initial & (1 << i)), Boolean(retry & (1 << i))])
        );
        sessions.push(s);
      }
    }
    expect(M.aggregateSessionStatistics(sessions)).toMatchObject({ n: 56, ceilingCount: 8, insufficientCount: 0 });
  });

  it.each([
    [15, 15, 'ceiling', null, 'ceiling'],
    [15, 10, 'ceiling', null, 'ceiling'],
    [5, 5, 'measurable', 0, 'low'],
    [5, 15, 'measurable', 1, 'high'],
    [10, 5, 'measurable', -1, 'regression']
  ])('routes %i → %i through the same facts, prompts, CSV and spreadsheet', (pre, post, status, index, tier) => {
    const s = complete(pre, post);
    const p = M.interpretSession(s);
    expect(p).toMatchObject({
      pretestSum: pre, posttestSum: post, maxScore: 15, status, index,
      growth: post - pre, tier: { id: tier }, evidence: { sufficient: true }
    });
    expect(M.isSufficientSession(s)).toBe(index !== null);
    const payload = M.exportSessionToReportWriter(s, 'Test Finch', fixture.session);
    expect(payload).toMatchObject({ modifiabilityIndex: index, modifiabilityTier: { id: tier }, interpretationStatus: status });
    const chunks = payload.factChunks;
    const miChunk = chunks.find(c => c.field === 'Modifiability Index');
    expect(chunks.some(c => c.field === 'Posttest form' && c.value === 'Repeated items')).toBe(true);
    expect(chunks.filter(c => c.classification === 'observed')).toHaveLength(3);
    const narrative = payload.prePopulatedSection;
    const family = M.buildFamilySummaryPrompt(s);
    const teacher = M.buildTeacherHandoffPrompt(s);
    const sheet = allosheet(s);
    const csv = csvRow(s);
    expect(sheet.header).toMatchObject({
      modifiability_index: index, modifiability_tier: tier, gain_status: status,
      pretest_sum: pre, posttest_sum: post, growth_points: post - pre, transfer_sum: null, posttest_form: 'same-item'
    });
    expect(csv).toMatchObject({
      modifiability_index: index === null ? '' : index.toFixed(4), modifiability_tier: tier,
      gain_status: status, growth_points: (post - pre).toFixed(4), transfer_sum: '', evidence_sufficient: 'true'
    });
    expect(JSON.stringify([chunks, narrative, family, teacher, sheet, csv])).not.toContain('DO-NOT-TRANSFER');
    if (index === null) {
      expect(miChunk).toBeUndefined();
      expect(narrative).toContain('Started at the ceiling');
      expect(narrative).toContain('posttest ' + post + '/15');
      expect(teacher).toContain('gain cannot be estimated');
      expect(family).toContain('answered every item correctly at the start');
      expect(family).toContain('No successful instructional prompt was recorded');
      expect(JSON.stringify([chunks, narrative, family, teacher])).not.toMatch(/limited modifiability|low responsiveness|Modifiability Index: 0\.00/i);
      if (post === 10) {
        expect(narrative).toContain('fell by 5 points');
        expect(family).toContain('-5 points');
      }
    } else {
      expect(miChunk.value).toBe(index.toFixed(2));
      expect(teacher).toContain('Modifiability Index: ' + index.toFixed(2));
    }
  });

  it.each(['skipped', 'refused', 'not-administered', 'withheld', 'pending-review', 'missing', 'blank-score', 'duplicate'])(
    'gives %s precedence over a perfect start and a stale cached tier', issue => {
      const s = complete(15, 15, { modifiabilityIndex: 0, modifiabilityTier: { id: 'low' }, evidenceStatus: { sufficient: true } });
      if (issue === 'missing') s.itemResults.pop();
      else if (issue === 'duplicate') s.itemResults.push({ ...s.itemResults.at(-1) });
      else if (issue === 'blank-score') s.itemResults.at(-1).scoreAwarded = null;
      else Object.assign(s.itemResults.at(-1), { responseStatus: issue, finalCorrect: false, scoreAwarded: 0 });
      const p = M.interpretSession(s);
      expect(p).toMatchObject({ status: 'insufficient', index: null, tier: { id: 'insufficient' }, posttestSum: null });
      expect(M.buildFamilySummaryPrompt(s)).toBe('');
      expect(M.buildTeacherHandoffPrompt(s)).toBe('');
      expect(M.nextChecks(s)).toEqual([]);
      expect(M.buildDaNarrativeSection(s)).not.toMatch(/ceiling|Modifiability Index was/);
      expect(M.buildDaFactChunks(s).map(c => c.field)).toEqual(['Evidence status']);
      expect(csvRow(s)).toMatchObject({ modifiability_index: '', posttest_sum: '', growth_points: '', gain_status: 'insufficient' });
      const sheet = allosheet(s);
      expect(sheet.header).toMatchObject({ modifiability_index: null, posttest_sum: null, growth_points: null, gain_status: 'insufficient' });
      if (!['duplicate', 'missing'].includes(issue)) {
        expect(sheet.probes.at(-1)).toMatchObject({ final_correct: null, score_awarded: null, prompt_level: null });
        expect(sheet.progress.at(-1).posttest_n).toBe(0);
      }
    });

  it('recovers a historical summary from known raw scores without inventing item evidence', () => {
    const s = Object.freeze({ pretestSum: 15, posttestSum: 10, maxScore: 15, modifiabilityIndex: 0 });
    const report = M.exportSessionToReportWriter(s, 'Test Finch', fixture.session);
    expect(report).toMatchObject({ interpretationStatus: 'ceiling', modifiabilityIndex: null });
    expect(report.prePopulatedSection).toContain('score fell by 5 points');
    expect(report.prePopulatedSection).toContain('lacks the item records');
    expect(report.factChunks).toHaveLength(1);
    expect(report.factChunks[0]).toMatchObject({ field: 'Historical summary', classification: 'ceiling' });
    expect(M.buildFamilySummaryPrompt(s)).toBe('');
    expect(M.interpretSession({ ...s, posttestSum: null }).status).toBe('insufficient');
    expect(M.interpretSession({ ...s, posttestSum: 17 }).status).toBe('insufficient');
    expect(M.interpretSession({ ...s, pretestSum: 5, posttestSum: 5 })).toMatchObject({ status: 'measurable', index: 0 });
  });

  it('preserves the signed original and recalculates stale tiers before aggregating', () => {
    const old = complete(15, 10, {
      recordStatus: 'complete', reviewStatus: 'reviewed', reviewedAt: '2026-12-02T12:00:00Z',
      modifiabilityIndex: 0, modifiabilityTier: M.modifiabilityTier(0),
      familySummary: { opener: 'old misleading interpretation' }
    });
    const low = complete(5, 5, { modifiabilityIndex: 1, modifiabilityTier: M.modifiabilityTier(1) });
    const high = complete(5, 15, { modifiabilityIndex: 0 });
    const partial = complete(15, 15, { recordStatus: 'incomplete' });
    const originals = JSON.stringify([old, low, high, partial]);
    const stats = M.aggregateSessionStatistics([old, low, high, partial]);
    expect(stats).toMatchObject({
      n: 2, ceilingCount: 1, insufficientCount: 1, miMean: 0.5, miMedian: 0.5,
      allMIs: [0, 1], tierCounts: { high: 1, low: 1, regression: 0, moderate: 0 }
    });
    expect(stats.miDistribution.reduce((total, bin) => total + bin.count, 0)).toBe(2);
    expect(M.computeLongitudinalTrend([old, high]).label).toBe('Insufficient data');
    expect(M.computeLongitudinalTrend([low, old, high])).toMatchObject({ slope: 1 });
    expect(M.aggregateSessionStatistics([old])).toMatchObject({ n: 0, miMean: null, tierCounts: {}, allMIs: [] });
    fixture.session.storage.setItem(key, JSON.stringify({ sessions: [old] }));
    const before = fixture.entries.get(key);
    expect(M.getSessionsByStudent('Test Finch')).toEqual([]);
    expect(M.getSessionsByStudent('Test Finch', fixture.session)[0]).toMatchObject({
      pretestSum: 15, posttestSum: 10, maxScore: 15, modifiabilityIndex: null, modifiabilityTier: { id: 'ceiling' }, familySummary: null
    });
    expect(M.redactSessionForExport(old)).toMatchObject({ modifiabilityIndex: null, modifiabilityTier: { id: 'ceiling' } });
    expect(M.exportSessionToReportWriter(old, '', fixture.session).familySummary).toBeNull();
    expect(fixture.entries.get(key)).toBe(before);
    expect(JSON.stringify([old, low, high, partial])).toBe(originals);
  });

  it('keeps unavailable gain out of construct progress rates even with five ceiling sessions', () => {
    function rates(ceiling, eligible) {
      const sessions = [
        ...Array.from({ length: ceiling }, (_, i) => complete(15, 15, { id: 'ceiling-' + i })),
        ...Array.from({ length: eligible }, (_, i) => complete(5, 10, { id: 'eligible-' + i }))
      ];
      const tables = M.buildDynamicAssessmentAlloSheetEnvelope({ sessions }, { mode: 'summary' }).tables;
      return tables.find(t => t.id === 'da-progress-summary').rows.map(r => r.values.modifiability_sensitivity);
    }
    expect(rates(5, 0)).toEqual([null, null, null]);
    expect(rates(4, 1)).toEqual([null, null, null]);
    expect(rates(2, 5)).toEqual([null, 1, 0]);
  });
});

describe('Item comparisons keep observed prompts, access and transfer distinct', () => {
  it('shows a successful cue separately from access and never infers transfer from a repeated gain', () => {
    const s = complete(5, 10);
    Object.assign(s.itemResults[4], { accessReadAloudHelped: true, accessSimplifiedHelped: true });
    Object.assign(s.itemResults[7], { accessL1Helped: true });
    const [first, second, third] = M.itemComparison(s);
    expect(first).toMatchObject({ before: true, after: true, leastPrompt: 0 });
    expect(second).toMatchObject({
      before: false, after: true, leastPrompt: 1, mediation: 'Correct · 4/5 · L1 a cue',
      form: 'Repeated item', transfer: 'New example still to try',
      access: ['mediation · read-aloud, simplified wording', 'posttest · home language']
    });
    expect(second.next).toMatch(/new example.*access supports/i);
    expect(third.next).toMatch(/a leading question.*fade it/i);
    const narrative = M.buildDaNarrativeSection(s);
    expect(narrative).toMatch(/No separate transfer check/);
    expect(narrative).toContain('posttest · home language');
    const probes = allosheet(s).probes;
    expect(probes[4]).toMatchObject({ least_successful_prompt: 1, access_read_aloud_helped: true, access_simplified_helped: true });
    expect(probes[7]).toMatchObject({ retry_form: 'Repeated item', access_l1_helped: true, least_successful_prompt: null });
    expect(M.buildFamilySummaryPrompt(s)).toContain('small hints or reminders');
  });

  it('does not promote an answer-revealing or unsuccessful prompt to an effective strategy', () => {
    const s = complete(5, 10);
    Object.assign(s.itemResults[4], { scaffoldLeaked: true, scoreAwarded: 3 });
    s.itemResults[5] = outcome(ids[2], 'mediation', false, 4);
    const [, second, third] = M.itemComparison(s);
    expect(second.leastPrompt).toBeNull();
    expect(second.mediation).toContain('Answer revealed');
    expect(third.leastPrompt).toBeNull();
    expect(allosheet(s).probes[4]).toMatchObject({ least_successful_prompt: null, answer_revealed: true });
    expect(M.buildFamilySummaryPrompt(s)).toContain('No successful instructional prompt was recorded');
    expect(M.buildDaNarrativeSection(s)).not.toContain('items solved with a declarative cue');
  });

  it('labels a mixed retry from the actual snapshots and reserves transfer for its own rows', () => {
    const s = complete(5, 10, {
      posttestForm: 'mixed', posttestItemSnapshot: [{ _isParallelPosttest: true }, null, { _isParallelPosttest: true }]
    });
    expect(M.itemComparison(s).map(r => r.form)).toEqual(['Matched parallel item', 'Repeated item', 'Matched parallel item']);
    expect(M.itemComparison(M.redactSessionForExport(s)).map(r => r.form)).toEqual(M.itemComparison(s).map(r => r.form));
    expect(M.buildDaNarrativeSection(s)).toContain('Mixed repeated and matched parallel items');
    expect(allosheet(s).header.transfer_sum).toBeNull();
    const matched = complete(5, 10, { posttestForm: 'matched-parallel' });
    expect(M.interpretSession(matched).formLabel).toBe('Matched parallel items');
    expect(M.itemComparison(matched).every(r => r.form === 'Matched parallel item')).toBe(true);
    expect(M.buildDaFactChunks(matched).some(c => c.field === 'Transfer probe score')).toBe(false);
    s.itemResults.push(...ids.map((id, i) => outcome(id, 'transfer', i === 0)));
    expect(M.itemComparison(s)[1].transfer).toBe('Incorrect · 0/5');
    expect(M.buildDaNarrativeSection(s)).toContain('5 of 15 on the transfer probe');
    expect(allosheet(s).header).toMatchObject({ transfer_sum: 5, transfer_max: 15 });
  });
});

describe('Next teaching checks from coded, scored observations', () => {
  it('supplies a distinct unscored example, criterion and cue across all built-in domains and difficulties', () => {
    const tasks = new Set();
    const source = readFileSync('dynamic_assessment_module.js', 'utf8');
    const bank = source.slice(source.indexOf('var MATH_ITEMS = ['), source.indexOf('var DA_CHECK_EXAMPLES = {'));
    for (const [domain, prefix] of Object.entries({ math: 'math', reading: 'read', 'working-memory': 'wm', language: 'lang' })) {
      for (const difficulty of ['easy', 'medium', 'hard']) {
        const sessionItemIds = Array.from({ length: 6 }, (_, i) => prefix + '-' + difficulty[0] + '-0' + (i + 1));
        const itemResults = ['pretest', 'mediation', 'posttest'].flatMap(phase =>
          sessionItemIds.map(id => outcome(id, phase, phase !== 'pretest', phase === 'mediation' ? 1 : 0))
        );
        const s = versioned(complete(0, 30, { sessionItemIds, itemResults, domain, difficulty }));
        const initial = JSON.stringify(s);
        const plans = M.nextChecks(s);
        expect(plans).toHaveLength(6);
        expect(plans.filter(p => p.suggested)).toHaveLength(1);
        plans.forEach((p, i) => {
          expect(p.hasExample, sessionItemIds[i]).toBe(true);
          expect(p.learnerPage, sessionItemIds[i]).toBe(domain !== 'working-memory');
          expect(p.task.length).toBeGreaterThan(18);
          expect(p.lookFor.length).toBeGreaterThan(18);
          expect(p.cue.length).toBeGreaterThan(12);
          expect(bank.includes(JSON.stringify(p.task))).toBe(false);
          tasks.add(p.task);
        });
        expect(JSON.stringify(s)).toBe(initial);
      }
    }
    expect(tasks.size).toBe(72);
  });

  it('starts with a retry decline, then checks separate transfer evidence and uncertain independence', () => {
    const s = versioned(complete(15, 10));
    expect(M.nextChecks(s).find(p => p.suggested)).toMatchObject({ position: 3, focus: expect.stringContaining('missed on the retry') });
    const repeated = versioned(complete(5, 15));
    expect(M.nextChecks(repeated)[1].focus).toMatch(/repeated retry.*check transfer/i);
    const matched = { ...repeated, posttestForm: 'matched-parallel' };
    expect(M.nextChecks(matched)[1].focus).toMatch(/matched retry.*different setting/i);
    repeated.itemResults.push(...ids.map((id, i) => outcome(id, 'transfer', i !== 2)));
    const plans = M.nextChecks(repeated);
    expect(plans[1].focus).toContain('separate example was correct without a prompt');
    expect(plans[2]).toMatchObject({ suggested: true, focus: expect.stringContaining('separate transfer check was missed') });
    delete repeated.itemResults.at(-2).promptLevelReached;
    delete repeated.itemResults.at(-2).supportType;
    expect(M.nextChecks(repeated)[1].focus).toContain('independent use is unclear');
  });

  it.each([
    [0, /wait time/], [1, /one cue.*omit/], [2, /one question.*step down/],
    [3, /Model one step.*question.*cue.*none/], [4, /Teach one step.*model less.*none/]
  ])('uses the observed level %i only after a separate first attempt and holds access steady', (level, fade) => {
    const s = versioned(complete(5, 5));
    s.itemResults[4] = { ...outcome(ids[1], 'mediation', true, level), accessReadAloudHelped: true, accessL1Helped: true };
    Object.assign(s.itemResults[1], { accessReadAloudHelped: true, accessSimplifiedHelped: true });
    const plan = M.nextChecks(s)[1];
    expect(plan.first).toMatch(/without a teaching prompt.*before helping/);
    expect(plan.access).toContain('read-aloud, simplified wording, home language');
    expect(plan.access.match(/read-aloud/g)).toHaveLength(1);
    expect(plan.teaching).toMatch(fade);
    expect(plan.teaching).not.toMatch(/language|wording|read-aloud/);
    expect(plan.recheck).toContain('skip cues');
  });

  it('never treats a leaked, conflicting or unsuccessful prompt as a successful teaching strategy', () => {
    const s = versioned(complete(0, 15));
    Object.assign(s.itemResults[3], { scaffoldLeaked: true });
    Object.assign(s.itemResults[4], { supportType: 'model' });
    s.itemResults[5] = outcome(ids[2], 'mediation', false, 4);
    const [leaked, conflict, failed] = M.nextChecks(s);
    expect(leaked.focus).toContain('answer was revealed');
    expect(leaked.teaching).toContain('uncertain');
    expect(conflict.teaching).toContain('uncertain');
    expect(failed.teaching).toContain('No successful prompt');
    expect(M.itemComparison(s)[1].leastPrompt).toBeNull();
    expect(allosheet(s).probes[4]).toMatchObject({ prompt_level: 1, least_successful_prompt: null });
    expect(M.buildFamilySummaryPrompt(s)).toContain('No successful instructional prompt was recorded');
    Object.assign(s.itemResults[4], { supportType: 'cue', scoreAwarded: 5 });
    expect(M.nextChecks(s)[1].teaching).toContain('uncertain');
    expect(M.nextChecks(complete(15, 15, { recordStatus: 'incomplete' }))).toEqual([]);
    expect(M.nextChecks({ pretestSum: 15, posttestSum: 15, maxScore: 15 })).toEqual([]);
  });

  it('requires a verified match and never interpolates protected custom or stale content into the sheet', () => {
    const s = versioned(complete(5, 10));
    const untrusted = { id: ids[0], construct: 'PRIVATE TARGET', prompt: 'PRIVATE QUESTION', correctAnswer: 'PRIVATE ANSWER' };
    const changed = { ...s.itemVersionManifest[0], itemFingerprint: 'PRIVATE OLD FINGERPRINT' };
    const altered = [changed, ...s.itemVersionManifest.slice(1)];
    for (const candidate of [
      complete(5, 10), { ...s, probeVersion: 'different' }, { ...s, domain: 'reading' },
      { ...s, itemVersionManifest: altered }, { ...s, isCustomBank: true },
      { ...s, customBankSnapshot: [untrusted] }
    ]) {
      const plan = M.nextChecks(candidate)[0];
      expect(plan).toMatchObject({ hasExample: false, learnerPage: false, skill: 'Confirm the original skill' });
      expect(plan.task).toContain('Review the original item privately');
      expect(JSON.stringify(plan)).not.toMatch(/Test Finch|DO-NOT-TRANSFER|PRIVATE|synthetic|Subtraction/);
    }
    const samples = M.nextChecks(s);
    const shared = JSON.stringify([M.buildDaFactChunks(s), M.buildDaNarrativeSection(s), M.buildFamilySummaryPrompt(s), allosheet(s)]);
    for (const { task } of samples) expect(shared.includes(task)).toBe(false);
  });

  it('downloads only the new example and blank work space, with no hidden assessment or answer fields', async () => {
    const downloads = [];
    vi.stubGlobal('URL', class extends URL {
      static createObjectURL(b) { downloads.push(b); return 'blob:practice'; }
      static revokeObjectURL() {}
    });
    const names = [];
    vi.spyOn(window.HTMLAnchorElement.prototype, 'click').mockImplementation(function () { names.push(this.download); });
    const s = versioned(complete(5, 10, { sessionNote: 'PRIVATE STAFF NOTES', recordStatus: 'signed' }));
    await mount(s);
    const before = fixture.entries.get(key);
    const picker = container.querySelector('#da-next-check-item');
    await act(async () => {
      picker.value = '2';
      picker.dispatchEvent(new window.Event('change', { bubbles: true }));
    });
    const selected = M.nextChecks(s)[1];
    const download = container.querySelector('[data-da-learner-page]');
    await click(download);
    expect(fixture.session.assertCanExport).toHaveBeenCalledWith('print');
    expect(names).toEqual(['practice.html']);
    const html = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsText(downloads[0]);
    });
    const doc = new DOMParser().parseFromString(html, 'text/html');
    expect(doc.documentElement.lang).toBe('en');
    expect(doc.querySelector('p').textContent).toBe(selected.task);
    expect(doc.body.textContent).toBe('Practice' + selected.task + 'Space for your work');
    expect(doc.querySelector('script, input, form, [src], [href]')).toBeNull();
    for(const omit of [selected.cue, selected.lookFor, selected.access, selected.observed, selected.skill, s.studentNickname, s.id]) {
      expect(html).not.toContain(omit);
    }
    expect(html).not.toMatch(/DO-NOT-TRANSFER|PRIVATE|17 kites|promptLevel|[0-9] WCPM/);
    expect(fixture.entries.get(key)).toBe(before);
    fixture.control.exportAllowed = false;
    await click(download);
    expect(downloads).toHaveLength(1);
    expect(names).toHaveLength(1);
  });

  it('keeps a working-memory sequence off the learner page and still gives the teacher an example', async () => {
    const sessionItemIds = ['wm-e-01','wm-e-02','wm-e-03'];
    const itemResults = ['pretest','mediation','posttest'].flatMap(phase =>
      sessionItemIds.map(id => outcome(id, phase, phase !== 'pretest')));
    await mount(versioned(complete(0, 15, { sessionItemIds, itemResults, domain: 'working-memory' })));
    expect(container.querySelector('[data-da-next-check]').textContent).toContain('printed prompt could reveal');
    expect(container.querySelector('[data-da-check-task]')).toBeTruthy();
    expect(container.querySelector('[data-da-learner-page]')).toBeNull();
  });

  it('selects a focus from a comparison row and copies and prints only that check through workspace controls', async () => {
    const copy = vi.fn().mockResolvedValue(true);
    vi.stubGlobal('alloCopyText', copy);
    let printed;
    const print = vi.spyOn(window, 'print').mockImplementation(() => {
      printed = [document.body.dataset.daPrintMode, container.querySelector('.da-next-check-print').textContent];
      window.dispatchEvent(new window.Event('beforeprint'));
      window.dispatchEvent(new window.Event('afterprint'));
    });
    const s = versioned(complete(5, 10, { sessionNote: 'PRIVATE NOTES' }));
    const provider = vi.fn();
    await mount(s, [], 'start', { callGemini: provider });
    const original = fixture.entries.get(key);
    const picker = container.querySelector('#da-next-check-item');
    expect(picker.value).toBe('3');
    await click(container.querySelector('button[aria-controls="da-next-check-item"]'));
    expect(document.activeElement).toBe(picker);
    expect(picker.value).toBe('1');
    await act(async () => {
      picker.value = '2';
      picker.dispatchEvent(new window.Event('change', { bubbles: true }));
    });
    const plan = M.nextChecks(s)[1];
    expect(container.querySelector('[data-da-check-task]').textContent).toBe(plan.task);
    await click(buttonWith('Copy check'));
    await click(buttonWith('Print check'));
    const text = copy.mock.calls[0][0];
    expect(printed).toEqual(['next-check', text]);
    const teachingSheet = container.querySelector('.da-next-check-print');
    expect(teachingSheet.querySelector('h1').textContent).toContain('Teacher check');
    expect(teachingSheet.querySelector('.da-check-example').textContent).toContain(plan.task);
    expect(teachingSheet.querySelectorAll('.da-check-record p')).toHaveLength(4);
    expect(teachingSheet.querySelector('.da-check-record').textContent).toContain('No observation');
    expect(document.body.hasAttribute('data-da-print-mode')).toBe(false);
    for (const part of [plan.task, plan.lookFor, plan.cue, plan.access, plan.observed, 'No observation', 'Date ____']) expect(text).toContain(part);
    expect(text.indexOf(plan.first)).toBeLessThan(text.indexOf(plan.teaching));
    expect(text).not.toMatch(/DO-NOT-TRANSFER|PRIVATE|Test Finch|synthetic|Item 1|Item 3|Modifiability/);
    expect(fixture.session.assertCanExport).toHaveBeenCalledWith('print');
    expect(fixture.session.assertCanExport).toHaveBeenCalledWith('clipboard');
    fixture.control.exportAllowed = false;
    await click(buttonWith('Copy check'));
    await click(buttonWith('Print check'));
    expect(copy).toHaveBeenCalledTimes(1);
    expect(print).toHaveBeenCalledTimes(1);
    expect(provider).not.toHaveBeenCalled();
    expect(fixture.entries.get(key)).toBe(original);
  });

  it('drops a chosen focus when the scored retry is reopened and corrected', async () => {
    const s = versioned(complete(15, 10, { posttestForm: 'matched-parallel' }));
    await mount(s);
    await click(container.querySelector('button[aria-controls="da-next-check-item"][aria-label$="item 2"]'));
    expect(container.querySelector('#da-next-check-item').value).toBe('2');
    await click(buttonWith('Reopen last item'));
    expect(container.querySelector('[data-da-next-check]')).toBeNull();
    await click(buttonWith('Mark correct'));
    expect(container.querySelector('#da-next-check-item').value).toBe('1');
    expect(container.querySelector('[data-da-next-check]').textContent).toContain('Both attempts were correct');
  });

  it('never retries a blocked copy in a later workspace epoch', async () => {
    let finish;
    vi.stubGlobal('alloCopyText', vi.fn(() => new Promise(resolve => { finish = resolve; })));
    const fallback = vi.fn();
    const original = document.execCommand;
    document.execCommand = fallback;
    try {
      await mount(versioned(complete(15, 15)));
      await click(buttonWith('Copy check'));
      fixture.control.epoch++;
      await act(async () => { finish(false); });
      expect(fallback).not.toHaveBeenCalled();
    } finally {
      if (original) document.execCommand = original;
      else delete document.execCommand;
    }
  });
});

describe('Rendered workflows and saved records', () => {
  it.each([[15, 10], [5, 5]])('checks the rendered comparison and spoken summary with axe for %i → %i', async (pre, post) => {
    await mount(complete(pre, post));
    const comparison = container.querySelector('[data-da-comparison="screen"]');
    const summary = container.querySelector('[data-da-gain-status]');
    expect(comparison.querySelectorAll('dl')).toHaveLength(3);
    expect(summary).toBeTruthy();
    // jsdom has no painted pixels. Match the existing DA axe suite for embedded content.
    const { violations } = await axe.run([comparison, summary, container.querySelector('[data-da-next-check]')], {
      rules: { 'color-contrast': { enabled: false }, region: { enabled: false } }
    });
    expect(violations.map(v => [v.id, v.nodes.map(n => n.target)])).toEqual([]);
  });

  it.each(['clinician', 'ai'])('records access separately and preserves the actual delivered rung in %s mode', async mode => {
    const s = complete(5, 10, { mode, currentPhase: 'mediation' });
    s.itemResults = s.itemResults.slice(0, 3);
    await mount(s);
    const flags = container.querySelectorAll('input[type="checkbox"][aria-describedby="da-access-help"]');
    expect(Array.from(flags, box => box.getAttribute('aria-label'))).toEqual(['Read aloud', 'Simplified wording', 'Home language']);
    await click(flags[0]);
    await click(flags[2]);
    await click(buttonWith('Mark correct'));
    const current = () => JSON.parse(fixture.session.storage.getItem(key)).activeSession;
    expect(current().itemResults.at(-1)).toMatchObject({
      accessReadAloudHelped: true, accessL1Helped: true, accessSimplifiedHelped: false,
      promptLevelReached: 0, supportType: 'none', scoreAwarded: 5
    });
    expect(container.querySelector('[aria-label="Read aloud"][type="checkbox"]').checked).toBe(false);
    await click(buttonWith('Mark wrong'));
    expect(current().itemResults.at(-1)).toMatchObject({ promptLevelReached: 0, supportType: 'none', scoreAwarded: 0 });
  });

  it('leaves a late simplification with its own item and keeps the next one usable', async () => {
    mockReview();
    let finish;
    const callGemini = vi.fn(() => new Promise(resolve => { finish = resolve; }));
    await mount(complete(5, 10, { currentPhase: 'pretest', itemResults: [] }), [], 'start', { callGemini });
    await click(buttonWith('Show simpler-language version'));
    expect(callGemini).toHaveBeenCalledTimes(1);
    await click(buttonWith('Mark correct'));
    await act(async () => { finish('A question for the first item'); });
    expect(container.textContent).not.toContain('A question for the first item');
    expect(buttonWith('Show simpler-language version').disabled).toBe(false);
  });

  it('clears the previous translation and support observation on a change of language', async () => {
    mockReview();
    let finish;
    const callGemini = vi.fn(() => new Promise(resolve => { finish = resolve; }));
    await mount(complete(5, 10, { currentPhase: 'pretest', itemResults: [] }), [], 'start', { callGemini });
    const input = container.querySelector('input[placeholder^="Home language"]');
    await typeValue(input, 'French');
    await click(buttonWith('Show in French'));
    expect(callGemini).toHaveBeenCalledTimes(1);
    const check = container.querySelector('input[aria-label="Home language"]');
    await click(check);
    await typeValue(input, 'Spanish');
    await act(async () => { finish('Previous translation'); });
    expect(container.textContent).not.toContain('Previous translation');
    expect(check.checked).toBe(false);
    expect(buttonWith('Show in Spanish').disabled).toBe(false);
  });

  it('leaves a cancelled mediation attempt open for examiner review instead of self-scoring it', async () => {
    mockReview();
    const callGemini = vi.fn(async () => { throw Object.assign(new Error('cancelled'), { name: 'AbortError' }); });
    const session = complete(5, 10, { currentPhase: 'mediation', mode: 'ai' });
    session.itemResults = session.itemResults.slice(0, 3);
    await mount(session, [], 'start', { callGemini });
    const response = container.querySelector('#da-ai-response');
    await typeValue(response, '6');
    await click(buttonWith('Submit to AI mediator'));
    expect(callGemini).toHaveBeenCalledTimes(1);
    expect(response.value).toBe('6');
    expect(response.disabled).toBe(false);
    expect(container.textContent).not.toContain('AI scaffold delivered');
    expect(JSON.parse(fixture.session.storage.getItem(key)).activeSession.itemResults).toHaveLength(3);
  });

  it('keeps an unprompted retry and a revealed answer out of the observed teaching prompt counts', async () => {
    const s = complete(5, 10);
    s.itemResults[4] = outcome(ids[1], 'mediation', true, 0);
    s.itemResults[5].scaffoldLeaked = true;
    s.itemResults[5].scoreAwarded = 2;
    const report = M.buildDaNarrativeSection(s);
    expect(report).toContain('1 solved without a prompt during teaching');
    expect(report).toContain('1 to recheck after an answer was revealed');
    expect(report).toContain('0 solved during mediation with level 1–3 scaffolds');
    await mount(s);
    expect(container.textContent).toContain('Unprompted retry');
    expect(container.textContent).toContain('Prompt effectiveness unknown');
  });

  it('does not keep a letter generated for the previous scores after an item is reopened', async () => {
    mockReview();
    const callGemini = vi.fn(async () => familyDraft);
    await mount(complete(15, 10, { posttestForm: 'matched-parallel' }), [], 'start', { callGemini });
    await click(container.querySelector('[aria-label="Open the family-facing summary panel"]'));
    await click(container.querySelector('[aria-label="Generate family summary"]'));
    expect(callGemini).toHaveBeenCalledTimes(1);
    expect(callGemini.mock.calls[0][0]).toContain('answered every item correctly at the start');
    expect(container.querySelector('[aria-label="Regenerate family summary"]')).toBeTruthy();
    await click(buttonWith('Reopen last item'));
    expect(container.querySelector('[role="alertdialog"]').textContent).toContain('clear drafts and edits');
    await click(buttonWith('Reopen and clear drafts'));
    await click(buttonWith('Mark correct'));
    expect(container.querySelector('[data-da-gain-status="ceiling"]').textContent).toContain('posttest 15/15');
    expect(container.querySelector('[aria-label="Regenerate family summary"]')).toBeNull();
    await click(buttonWith('Save session'));
    expect(JSON.parse(fixture.session.storage.getItem(key)).sessions.at(-1).familySummary).toBeNull();
  });

  it('discards an outstanding model response after changing the final score', async () => {
    mockReview();
    let finish;
    const callGemini = vi.fn(() => new Promise(resolve => { finish = resolve; }));
    await mount(complete(15, 10, { posttestForm: 'matched-parallel' }), [], 'start', { callGemini });
    await click(container.querySelector('[aria-label="Open the family-facing summary panel"]'));
    await click(container.querySelector('[aria-label="Generate family summary"]'));
    expect(callGemini).toHaveBeenCalledTimes(1);
    await click(buttonWith('Reopen last item'));
    await click(buttonWith('Mark correct'));
    await act(async () => { finish(familyDraft); await Promise.resolve(); });
    await click(container.querySelector('[aria-label="Open the family-facing summary panel"]'));
    expect(container.querySelector('[aria-label="Generate family summary"]').disabled).toBe(false);
    expect(container.textContent).not.toContain('Earlier draft');
    await click(buttonWith('Save session'));
    expect(JSON.parse(fixture.session.storage.getItem(key)).sessions.at(-1).familySummary).toBeNull();
  });

  it('saves a complete ceiling decline, preserves raw scores in print, and reopens without a fake index', async () => {
    const current = complete(15, 10);
    const older = Array.from({ length: 5 }, (_, i) => complete(5, 15, { id: 'old-' + i, modifiabilityIndex: 1 }));
    await mount(current, older);
    const comparison = container.querySelector('[data-da-comparison="screen"]');
    const index = container.querySelector('[data-da-gain-status="ceiling"]');
    expect(comparison.compareDocumentPosition(index) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const counts = comparison.querySelector('[data-da-item-counts]');
    expect(counts.textContent).toBe('3 of 3 independent before teaching. 2 of 3 independent on the retry.');
    expect(counts.compareDocumentPosition(comparison.querySelector('dl')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(comparison.textContent).toContain('Lower on retry');
    expect(index.getAttribute('aria-label')).toMatch(/15\/15.*10\/15.*fell by 5 points/);
    expect(container.querySelector('[aria-label^="Modifiability Index gauge"]')).toBeNull();
    expect(container.querySelector('[aria-label*="across 6 sessions"]')).toBeNull();
    const print = container.querySelector('.da-print-packet');
    expect(print.textContent).toContain('gain cannot be estimated');
    expect(print.textContent).toContain('15 / 15');
    expect(print.textContent).toContain('10 / 15');
    expect(print.querySelector('[data-da-comparison="print"]').textContent).toBe(comparison.textContent);
    expect(container.textContent).not.toMatch(/Limited modifiability|Sensitivity:|\+0\.00/);
    const save = Array.from(container.querySelectorAll('button')).find(b => b.textContent.includes('Save session'));
    await click(save);
    const saved = JSON.parse(fixture.session.storage.getItem(key)).sessions.at(-1);
    expect(saved).toMatchObject({
      recordStatus: 'complete', interpretationStatus: 'ceiling', modifiabilityIndex: null,
      modifiabilityTier: { id: 'ceiling' }, pretestSum: 15, posttestSum: 10
    });
    expect(M.validateImportedSession(saved)).toMatchObject({ valid: true, recordStatus: 'complete' });
    expect(M.validateImportedSession({ ...complete(5, 10), modifiabilityIndex: null })).toMatchObject({ valid: false, reason: 'invalid-index' });
    expect(container.textContent).toContain('Ceiling');
  });

  it('does not claim independence for correctly answered items with support or an unknown prompt level', async () => {
    const s = complete(5, 15);
    Object.assign(s.itemResults[0], { promptLevelReached: 1, supportType: 'cue', scoreAwarded: 4 });
    const retry = s.itemResults.at(-1);
    delete retry.promptLevelReached;
    delete retry.supportType;
    await mount(s);
    const comparison = container.querySelector('[data-da-comparison="screen"]');
    expect(comparison.querySelector('[data-da-item-counts]').textContent).toBe('1 of 3 correct before teaching. 3 of 3 correct on the retry.');
  });

  it('renders a real zero at the center of the gauge and labels parallel trials correctly', async () => {
    await mount(complete(5, 5, { posttestForm: 'matched-parallel' }));
    const gauge = container.querySelector('[aria-label^="Modifiability Index gauge"]');
    expect(gauge.getAttribute('aria-label')).toContain('+0.00');
    expect(container.querySelector('[data-da-comparison="screen"]').textContent).toContain('Matched parallel item');
    expect(container.querySelector('.da-print-packet').textContent).not.toContain('re-test on the same items');
  });

  it('shows incomplete outcomes as pending without publishing a profile, explanation or draft', async () => {
    const s = complete(15, 15);
    Object.assign(s.itemResults.at(-1), { finalCorrect: false, responseStatus: 'skipped', scoreAwarded: 0 });
    await mount(s);
    expect(container.querySelector('[data-da-gain-status="insufficient"]')).toBeTruthy();
    expect(container.querySelector('[data-da-comparison="screen"]').textContent).toContain('Skipped');
    expect(container.querySelector('[data-da-item-counts]')).toBeNull();
    expect(container.querySelector('[data-da-comparison="screen"]').textContent).not.toContain('Try next');
    expect(container.querySelector('[data-da-next-check]')).toBeNull();
    expect(container.querySelector('.da-next-check-print')).toBeNull();
    expect(container.querySelector('.da-print-packet')).toBeNull();
    expect(container.textContent).not.toMatch(/started at the ceiling|limited modifiability|Sensitivity:|\+0\.00/i);
  });

  it('displays stale saved ceiling evidence in history without rewriting the reviewed record', async () => {
    const old = complete(15, 10, { recordStatus: 'complete', reviewStatus: 'reviewed', modifiabilityIndex: 0,
      modifiabilityTier: M.modifiabilityTier(0), dateCompleted: '2026-12-01T16:15:00Z' });
    await mount(null, [old], 'sessions');
    expect(container.textContent).toContain('15/15 → 10/15');
    expect(container.textContent).not.toMatch(/limited modifiability|\+0\.00/i);
    await click(container.querySelector('button[title="View detail"]'));
    expect(container.textContent).toContain('The saved record is unchanged');
    expect(container.textContent).toContain('fell by 5 points');
    expect(container.querySelector('[data-da-comparison="screen"]')).toBeTruthy();
    await click(container.querySelector('button[aria-controls="da-next-check-item"]'));
    expect(container.querySelector('[data-da-next-check="1"] [data-da-check-task]').textContent).toContain('Review the original item privately');
    expect(container.querySelector('input[aria-label*="Independent Modifiability"]')).toBeNull();
    expect(JSON.parse(fixture.session.storage.getItem(key)).sessions[0]).toEqual(old);
  });

  it('explains the population exclusions and retains CSV access with only a ceiling session', async () => {
    await mount(null, [complete(15, 15, { recordStatus: 'complete', modifiabilityIndex: 0 })], 'sessions');
    await click(container.querySelector('[aria-label^="Open population statistics"]'));
    expect(container.textContent).toContain('Excluded 1 at the starting ceiling');
    expect(container.textContent).toContain('No saved sessions have an estimable index');
    expect(container.querySelector('[aria-label="Download all session statistics as CSV"]')).toBeTruthy();
    expect(container.querySelector('[aria-label^="Histogram"]')).toBeNull();
  });
});
