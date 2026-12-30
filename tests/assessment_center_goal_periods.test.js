// Synthetic records exercise the same goal window in the detail view,
// decision rules, local reports and pseudonymous spreadsheet copy.
import { beforeAll, afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const modules = resolve(process.cwd(), 'desktop/web-app/node_modules');
const React = require(resolve(modules, 'react'));
const { createRoot } = require(resolve(modules, 'react-dom/client'));
const { act } = React;
const name = 'Wren17';
const sample = { id: 'w17', name, nickname: name, data: {}, stats: {}, screeningHistory: [], safetyFlags: [] };
const store = 'alloflow_rti_goals';
const readGoal = () => JSON.parse(localStorage.getItem(store) || '{}')[name];
const asOf = new Date(2026, 2, 25, 14).getTime();
const period = { metric: 'wcpm', baseline: 60, target: 100, baselineDate: '2026-01-05', targetDate: '2026-03-16' };
const orf = (date, wcpm, extra = {}) => ({ activity: 'orf', date, wcpm, ...extra });
const old = [42, 43, 45, 47, 48, 49].map((n, i) => orf('2025-12-' + (20 + i), n));
const current = [55, 57, 60, 66].map((n, i) => orf(['2026-01-05','2026-01-12','2026-01-19','2026-01-26'][i], n));
let Panel, review, records, meta, root, host;

beforeAll(() => {
  window.React = globalThis.React = React;
  window.X = globalThis.X = () => null;
  window.ReactDOM = require(resolve(modules, 'react-dom'));
  loadAlloModule('allo_sheet/transfer_adapter.js');
  loadAlloModule('student_analytics_module.js');
  Panel = window.AlloModules.StudentAnalytics;
  meta = Panel._meta;
  review = window.AlloModules.StudentAnalyticsInternals.reviewGoal;
  records = window.AlloModules.StudentAnalyticsInternals.goalRecords;
});
beforeEach(() => {
  vi.spyOn(Date, 'now').mockReturnValue(asOf);
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
});
async function closePanel() {
  if (root) await act(async () => { root.unmount(); });
  host?.remove();
  host = null;
  root = null;
}
afterEach(async () => {
  await closePanel();
  delete window.AlloModules.DynamicAssessment;
  localStorage.clear();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('comparable checks in a goal period', () => {
  it('keeps old data visible and leaves the rule pending until its own minimum', () => {
    const mixed = old.concat(current.slice(0, 3));
    for (const rows of [mixed, mixed.slice().reverse()]) {
      const result = review(period, rows);
      expect(result.counts).toEqual({ before: 6 });
      expect(result.eligible.map(p => p.value)).toEqual([55, 57, 60]);
      expect(result.aimline).toMatchObject({ pointCount: 3, alert: 'insufficient', minPoints: 4 });
      expect(result.countsText).toBe('3 of 4 current readings');
      expect(review({ ...period, method: 'median_3' }, rows).aimline).toMatchObject({ pointCount: 3, minPoints: 3, alert: 'critical' });
      expect(review({ ...period, method: 'trend_line' }, rows).aimline).toMatchObject({ minPoints: 6, alert: 'insufficient' });
      expect(review({ ...period, threshold: 5 }, rows).aimline.minPoints).toBe(5);
      expect(review(period, [current[3], ...rows]).aimline).toMatchObject({ alert: 'warning', consecutiveBelow: 4 });
    }
  });

  it('preserves zero and both boundary days while accounting for every rejected reading', () => {
    const zero = { ...period, baseline: 0, target: 20 };
    const start = new Date(2026, 0, 5, 0, 1).toISOString();
    const end = new Date(2026, 2, 16, 23, 59).toISOString();
    const list = [
      orf('2026-01-04', 5), orf(start, 0), orf('2026-01-06', ' '), orf(null, 17),
      orf('2026-02-30', 37), orf('2026-01-08', 12, { invalid: true }),
      orf('2026-01-08', 0, { noScore: true }), orf('2026-01-09', 38, { home: true }),
      orf('2026-01-10', 48, { unit: 'percent' }), orf('2026-01-11', 200, { untimed: true }),
      { activity: 'math_dcpm', dcpm: 19, date: '2026-01-08' }, orf(end, 20),
      orf('2026-03-17', 5), orf('2026-03-26', 12),
    ];
    const r = review(zero, list);
    expect(r.counts).toEqual({ before: 1, missing: 2, date: 2, invalid: 1, home: 1, unit: 1, untimed: 1, measure: 1, after: 1, future: 1 });
    expect(r.eligible.map(point => [point.date, point.value, point.expected])).toEqual([['2026-01-05', 0, 0], ['2026-03-16', 20, 20]]);
    expect(r.aimline.slope).toBeCloseTo(2, 6);
    expect(review({ ...period, target: 0 }, []).period.error).toBe('');
    expect(r.rows).toHaveLength(list.length);
  });

  it.each([
    { baselineDate: undefined }, { baselineDate: 'invalid' }, { targetDate: '2026-01-04' },
    { targetDate: '2026-01-05' }, { target: '' }, { baseline: null }, { baseline: false },
    { metric: 'mystery' }, { baselineDate: '2026-01-05T12:12:00.000Z', updatedAt: '2026-01-05T12:12:00.010Z' },
  ])('does not issue a decision with an incomplete or unconfirmed plan %j', patch => {
    const result = review({ ...period, ...patch }, current);
    expect(result.aimline).toBeNull();
    expect(result.period.error).toBeTruthy();
    expect(result.eligible).toHaveLength(0);
  });

  it('separates count and rate measures and ignores a blank rate even if there is an item count', () => {
    const goal = { ...period, metric: 'math_dcpm' };
    const result = review(goal, [
      { activity: 'math', correct: 3, date: '2026-01-05' },
      { activity: 'math_dcpm', correct: 9, dcpm: 0, date: '2026-01-06' },
      { activity: 'math_fluency', correct: 5, dcpm: 19, date: '2026-01-07' },
      { activity: 'math_dcpm', dcpm: ' ', itemsPerMin: 20, date: '2026-01-08' },
      { activity: 'math_dcpm', dcpm: 12, unit: 'items correct', date: '2026-01-09' },
    ]);
    expect(result.eligible.map(row => row.value)).toEqual([0, 19]);
    expect(result.period.unit).toBe('DCPM');
    expect(result.counts).toEqual({ measure: 1, missing: 1, unit: 1 });
    const nwf = review({ ...period, metric: 'nwf' }, [
      { type: 'nwf', date: '2026-01-05', cls: 0, correctWords: 9 },
      { type: 'nwf', date: '2026-01-06', correctWords: 8 },
    ]);
    expect(nwf.eligible.map(row => row.value)).toEqual([0]);
  });

  it('recognizes older home, validity and timing flags before a reading can affect the decision', () => {
    const rows = [{ source: 'home' }, { source: 'take_home_file' }, { invalidReason: 'noise' },
      { validForComparison: false }, { timed: false }, { timing: 'untimed' }, {}]
      .map((flags, index) => orf('2026-01-06', 40 + index, flags));
    const result = review(period, rows);
    expect(result.counts).toEqual({ home: 2, invalid: 2, untimed: 2 });
    expect(result.eligible.map(p => p.value)).toEqual([46]);
    expect(result.aimline.alert).toBe('insufficient');
  });

  it('counts each mirrored administration once, without collapsing separate attempts on the same day', () => {
    const first = orf('2026-01-06T12:00:00.000Z', 61);
    const student = { ...sample, screeningHistory: [first, orf('2026-01-09', 62)], data: { fluencyAssessments: [
      { date: '2026-01-09', wcpm: 62 }, { date: '2026-01-08', wcpm: 61, recordId: 'copy' }
    ] } };
    const observations = records(student, [first, orf('2026-01-08', 61, { recordId: 'copy' })]);
    const result = review(period, observations);
    expect(result.eligible.map(r => r.value)).toEqual([61, 61, 62, 62]);
    expect(result.counts).toEqual({ duplicate: 2 });
    expect(first).not.toHaveProperty('_goalOrigin');
  });
});

async function mount(student = sample, probes = [], logs = [], researchSuiteOnly = false, { openRow = true, role = {}, students = [student] } = {}) {
  localStorage.setItem('alloflow_ac_imported_students', JSON.stringify(students));
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  function Host() {
    const [goals, setGoals] = React.useState(() => JSON.parse(localStorage.getItem(store) || '{}'));
    return React.createElement(Panel, { isOpen: true, researchSuiteOnly, theme: 'light', t: key => key, onClose: vi.fn(),
      ...role, rtiGoals: goals, setRtiGoals: setGoals, addToast: vi.fn(), loadProbeBanks: async () => {},
      interventionLogs: { [name]: logs }, probeHistory: { [name]: probes }, externalCBMScores: {} });
  }
  await act(async () => { root.render(React.createElement(Host)); });
  if (researchSuiteOnly) await fill(document.querySelector('select[aria-label="Select student"]'), name);
  else if (openRow) await press(document.querySelector('[data-help-key="dashboard_student_row"]'));
}
const inPlan = selector => document.querySelector('[aria-label="Progress monitoring plan"] ' + selector);
const field = key => document.getElementById('rti-' + key + '-' + name);
const summary = () => inPlan('[data-goal-summary]');
const action = label => Array.from(document.querySelectorAll('button')).find(button => button.textContent.trim() === label);
async function press(node) {
  expect(node).toBeTruthy();
  await act(async () => { node.click(); });
}
async function fill(node, value) {
  expect(node).toBeTruthy();
  await act(async () => {
    const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(node), 'value').set;
    setter.call(node, value);
    node.dispatchEvent(new window.Event(node.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  });
}
async function complete(fields) {
  for (const [key, value] of Object.entries(fields)) await fill(field(key), value);
}

describe('student detail and history', () => {
  it('shows unavailable activity counts separately from a measured zero on older imports', async () => {
    await mount(sample);
    const classify = value => window.AlloModules.StudentAnalyticsInternals.classifyRTITier({ totalActivities: value }, { engagementMin: 2 });
    expect(host.textContent).not.toContain('NaN');
    for (const missing of [undefined, null, ' ', -1, 'unknown', false, 1.5]) {
      expect(classify(missing).reasons.join()).not.toContain('Very low engagement');
    }
    expect(classify(0).reasons.join()).toContain('Very low engagement');
    expect(classify('7').reasons.join()).toContain('Good engagement level');
  });

  it('rejects empty and reversed fields, then keeps a zero, a correction, the chosen rule and scheduled check across a reload', async () => {
    await mount(sample, old.concat(current.slice(0, 3)));
    await press(action('Save Goal'));
    expect(inPlan('[role=alert]').textContent).toContain('measured baseline');
    expect(readGoal()).toBeUndefined();
    await complete({ baseline: '0', target: '100', start: '2026-01-05', date: '2026-01-04' });
    await press(action('Save Goal'));
    expect(inPlan('[role=alert]').textContent).toContain('after the start');
    await complete({ date: '2026-03-16', review: '2026-02-10', check: '2026-01-26', support: 'Picture cue' });
    await press(action('Save Goal'));
    expect(readGoal()).toMatchObject({ baseline: 0, baselineDate: '2026-01-05', metric: 'wcpm', unit: 'wcpm' });
    expect(summary().getAttribute('role')).toBe('status');
    expect(summary().textContent).toContain('3 of 4 current readings');
    expect(summary().textContent).toContain('6 excluded');
    expect(summary().textContent).toContain('No decision yet');
    expect(inPlan('[data-goal-exclusions] li').textContent).toContain('Before this plan began');
    await complete({ target: '90', support: 'Picture cues', threshold: '5' });
    await press(action('Save Goal'));
    expect(readGoal()).toMatchObject({ target: 90, baselineDate: '2026-01-05', threshold: 5, support: 'Picture cues' });
    expect(readGoal().revisions[0]).toMatchObject({ support: 'Picture cue', target: 100 });
    await closePanel();
    await mount(sample, current.slice(0, 3).concat(old).reverse());
    expect(field('baseline').value).toBe('0');
    expect(field('start').value).toBe('2026-01-05');
    expect(field('threshold').value).toBe('5');
    expect(summary().textContent).toContain('3 of 5 current readings');
    expect(summary().textContent).toContain('Review · 2026-02-10');
    expect(summary().textContent).toContain('Next check · 2026-01-26');
    await fill(field('rule'), 'median_3');
    await press(action('Save Goal'));
    expect(summary().textContent).toContain('Median of last three');
    expect(readGoal()).toMatchObject({ method: 'median_3', threshold: 5 });
  });

  it('keeps instructions and evidence on one timeline, separates a new period and retains the earlier plan', async () => {
    localStorage.setItem(store, JSON.stringify({ [name]: { ...period, support: 'Think aloud' } }));
    const math = { activity: 'math_dcpm', dcpm: 19, date: '2026-02-10' };
    await mount(sample, [...current, math], [{ id: '1', program: 'Worked example', startDate: '2026-01-09' }]);
    expect(summary().getAttribute('data-goal-summary')).toBe('warning');
    const events = inPlan('[data-goal-timeline] select');
    expect(events.options).toHaveLength(5);
    await fill(events, events.options[1].value);
    expect(inPlan('[data-goal-timeline] [role=status]').textContent).toContain('Worked example');
    await press(inPlan('[data-goal-timeline] button:last-of-type'));
    expect(inPlan('[data-goal-timeline] [role=status]').textContent).toContain('2026-01-12');
    const support = Array.from(document.querySelectorAll('details')).find(item => item.querySelector('summary')?.textContent.includes('support availability'));
    await press(support.querySelector('summary'));
    await fill(support.querySelector('input[type=date]'), '2026-01-12');
    await fill(support.querySelector('select'), 'changed');
    await fill(support.querySelector('input[type=text]'), 'New model');
    await press(action('Save support record'));
    expect(summary().textContent).toContain('Changed or unavailable on 2026-01-12');
    expect(inPlan('[data-goal-timeline]').textContent).toContain('New model');
    await press(action('Start new period'));
    expect(field('metric').disabled).toBe(false);
    await complete({ metric: 'math_dcpm', baseline: '0', target: '29', start: '2026-02-01', date: '2026-03-16' });
    expect(field('target').closest('label').textContent).toContain('DCPM');
    await press(action('Save new period'));
    expect(readGoal().periodHistory[0]).toMatchObject({ support: 'Think aloud', endedBefore: '2026-02-01', supportChecks: { '2026-01-12': { status: 'changed', note: 'New model' } } });
    expect(summary().textContent).toContain('Latest 19 DCPM');
    expect(summary().textContent).toContain('1 of 4 current readings');
    expect(summary().textContent).not.toContain('Think aloud');
    const history = Array.from(document.querySelectorAll('details')).find(item => item.querySelector('summary')?.textContent === 'Plan history');
    await press(history.querySelector('summary'));
    await fill(history.querySelector('select'), '0');
    expect(history.querySelector('[data-goal-summary]').textContent).toContain('Think aloud');
    expect(history.querySelector('[data-goal-summary]').textContent).toContain('4 current readings');
    expect(history.querySelector('[data-goal-summary]').textContent).toContain('superseded 2026-02-01');
    expect(history.querySelector('input')).toBeNull();
  });

  it('withholds the decision on an older undated plan until a teacher confirms the start', async () => {
    localStorage.setItem(store, JSON.stringify({ [name]: { ...period, baselineDate: undefined } }));
    await mount(sample, current);
    expect(summary()).toBeNull();
    expect(field('start').value).toBe('');
    expect(inPlan('[role=status]').textContent).toContain('Confirm when');
    await fill(field('start'), period.baselineDate);
    await press(action('Save Goal'));
    expect(summary().getAttribute('data-goal-summary')).toBe('warning');
    expect(readGoal().startConfirmed).toBe(true);
  });

  it('carries a change at the boundary as context and never assumes the new support was provided', async () => {
    localStorage.setItem(store, JSON.stringify({ [name]: { ...period, supportChecks: {
      '2026-01-19': { status: 'changed', note: 'Transition to a new approach' }
    } } }));
    await mount(sample, current);
    await press(action('Start new period'));
    await complete({ baseline: '60', target: '86', start: '2026-01-19', date: '2026-03-16' });
    await press(action('Save new period'));
    expect(summary().textContent).toContain('Previous plan · Support changed');
    expect(summary().textContent).toContain('Support availability unrecorded');
    expect(summary().textContent).toContain('2 of 4 current readings');
    expect(inPlan('[data-goal-readings]').querySelectorAll('li')).toHaveLength(2);
    expect(readGoal().supportChecks).toEqual({});
    expect(readGoal().periodHistory[0].supportChecks['2026-01-19'].note).toContain('Transition');
  });

  it('keeps edits on screen and reports a failed local save', async () => {
    await mount();
    await complete({ baseline: '0', target: '70', start: '2026-01-05', date: '2026-03-16' });
    const setter = window.Storage.prototype.setItem;
    vi.spyOn(window.Storage.prototype, 'setItem').mockImplementation(function(key, value) {
      if (key === store) throw new Error('Simulation: quota reached');
      setter.call(this, key, value);
    });
    await press(action('Save Goal'));
    expect(inPlan('[role=alert]').textContent).toContain('could not be saved');
    expect(field('target').value).toBe('70');
    expect(readGoal()).toBeUndefined();
    expect(summary()).toBeNull();
  });
});

describe('scheduled checks, reviews and support context', () => {
  const scheduled = {
    ...period, targetDate: '2026-04-20', nextCheckDate: '2026-03-23', reviewDate: '2026-03-25',
    supportChecks: {
      '2026-03-23': { status: 'missing', comparison: 'hold', note: 'PRIVATE CHALLENGE' },
      '2026-03-24': { status: 'same' }
    }
  };
  const observations = [
    orf('2026-03-22', 55), orf('2026-03-23', 85), orf('2026-03-23', 77, { invalid: true }),
    orf('2026-03-24', '0', { recordId: 'R01', form: 'A' }), orf('2026-03-25', ' ', { correct: 6 }),
    orf('2026-03-25', 64, { home: true }), orf('2026-03-26', 61)
  ];
  const saveGoals = (goal, other = {}) => localStorage.setItem(store, JSON.stringify({ [name]: goal, ...other }));
  const openData = async () => {
    await press(Array.from(document.querySelectorAll('button')).find(button => button.textContent.includes('Student Data')));
    const agenda = document.querySelector('[data-goal-agenda]');
    await press(agenda?.querySelector('summary'));
    return agenda;
  };
  const followField = selector => inPlan('[data-goal-follow] ' + selector);

  it('distinguishes calendar days, invalid dates, post-period meetings and archived schedules', () => {
    const plan = { ...scheduled, nextCheckDate: scheduled.targetDate, reviewDate: '2026-04-21' };
    const midnight = new Date(2026, 3, 20, 0, 0).getTime();
    expect(review(plan, [], midnight - 1).schedule.check.state).toBe('Upcoming');
    expect(review(plan, [], midnight).schedule.check.state).toBe('Today');
    const after = review(plan, [], new Date(2026, 3, 21, 0, 1).getTime());
    expect(after.schedule.check.state).toBe('Past due');
    expect(after.schedule.review.state).toBe('Today');
    expect(review({ ...plan, endedBefore: '2026-02-02' }, []).schedule.review.state).toBe('Archived');
    for (const invalid of ['2026-02-29', '2026-01-06 10', '2026-03-23T24:00:00', '2026-04-21', ' ', '2026-01-01', true]) {
      const result = review({ ...plan, nextCheckDate: invalid }, []);
      expect(result.schedule.check).toMatchObject({ state: 'Confirm date', date: '' });
      expect(result.summary).not.toContain('Next check');
    }
  });

  it('rejects malformed score strings and treats a mirrored numeric ID as its string equivalent', () => {
    const rows = ['0', ' 2.5 ', '0x10', '0b11', '12 words', 'Infinity', '1e90', true, [], ''].map(value => orf('2026-03-24', value));
    expect(review(scheduled, rows).eligible.map(row => row.value)).toEqual([0, 2.5]);
    expect(review({ ...period, baseline: '0x10' }, []).period.error).toContain('measured baseline');
    const record = { ...observations[3], recordId: 31 };
    const captured = records({ ...sample, screeningHistory: [{ ...record, recordId: '31' }] }, [record]);
    expect(review(scheduled, captured).counts).toEqual({ duplicate: 1 });
  });

  it('uses teacher-selected holds for progress, retains the observation and keeps private fields off exports', () => {
    const goal = { ...scheduled, followUps: [{ note: 'PRIVATE STAFF', decision: 'collect', kind: 'review' }] };
    const source = { importedStudents: [sample], probeHistory: { [name]: observations }, rtiGoals: { [name]: goal } };
    saveGoals(goal);
    localStorage.setItem('alloflow_probe_history', JSON.stringify(source.probeHistory));
    const result = review(goal, records(sample, observations));
    expect(result.counts).toEqual({ support: 1, invalid: 1, missing: 1, future: 1 });
    expect(result.context.same.map(row => row.value)).toEqual([0]);
    expect(result.context.unknown.map(row => row.value)).toEqual([55]);
    expect(result.context.missing).toHaveLength(0);
    expect(result.summary).not.toContain('PRIVATE');
    const report = meta.buildReportWriterExport(name, { emit: false });
    expect(report.trendSeries[0].points.map(row => row.value)).toEqual([55, 0]);
    expect(JSON.stringify(report.factChunks)).not.toContain('PRIVATE');
    const envelope = meta.buildAlloSheetEnvelope(source, {
      scope: 'active-student', activeLearner: name, dateRange: 'all', createdAt: asOf,
      pseudonymFactory: prefix => prefix + '-CODE0000'
    });
    expect(envelope.tables.find(table => table.id === 'goal_progress').rows[0].values).toMatchObject({
      measurement_count: 2, excluded_count: 4, latest_value: 0
    });
    const held = envelope.tables.find(table => table.id === 'probe_trends').rows.find(row => row.values.goal_relation === 'support');
    expect(held.values.score_value).toBe(85);
    expect(JSON.stringify(envelope)).not.toMatch(/PRIVATE|R01|Wren17/);
  });

  it('keeps Student Data, filters and focus when opening a regular row, returning, or pressing Escape', async () => {
    saveGoals(scheduled);
    await mount(sample, observations, [], false, { openRow: false });
    const agenda = await openData();
    await fill(agenda.querySelector('select'), 'due');
    const row = document.querySelector('button[aria-label="View detail profile for Wren17"]');
    const back = () => document.querySelector('[data-help-key="dashboard_detail_back"]');
    await press(row);
    expect(document.activeElement).toBe(back());
    expect(agenda.closest('[inert]')).toBeTruthy();
    expect(back().closest('[inert]')).toBeNull();
    await press(back());
    expect(document.activeElement).toBe(row);
    expect(row.isConnected).toBe(true);
    expect(agenda.open).toBe(true);
    expect(agenda.querySelector('select').value).toBe('due');
    expect(agenda.closest('[inert]')).toBeNull();
    await press(row);
    await act(async () => {
      back().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    });
    expect(back()).toBeNull();
    expect(document.activeElement).toBe(row);
    expect(agenda.isConnected).toBe(true);
    expect(document.querySelector('button[aria-pressed="true"]').textContent).toContain('Student Data');
  });

  it('returns to the original Administer list when the detail profile started there', async () => {
    await mount(sample);
    const original = document.querySelector('[data-help-key="dashboard_student_row"]');
    expect(original.closest('[inert]')).toBeTruthy();
    await press(document.querySelector('[data-help-key="dashboard_detail_back"]'));
    expect(document.activeElement).toBe(original);
    expect(original.closest('[inert]')).toBeNull();
  });

  it('shows a full reading with the actual time for equal scores on one day and keeps the chosen time on reload', async () => {
    const times = [new Date(2026, 2, 24, 9, 15), new Date(2026, 2, 24, 11, 45)];
    const probes = times.map((time, i) => orf(time.toISOString(), 49, { recordId: 'test-' + i, form: 'B' }));
    saveGoals(scheduled);
    await mount(sample, probes);
    await press(action('Open check · 2026-03-23'));
    await fill(followField('select'), 'complete');
    const options = followField('label:nth-of-type(2) select');
    expect(options.options).toHaveLength(3);
    const preview = followField('[data-goal-reading-preview]');
    expect(preview.textContent).toBe('');
    for (let i = 0; i < times.length; i++) {
      await fill(options, String(i));
      expect(preview.textContent).toContain('49 WCPM');
      expect(preview.textContent).toContain(times[i].toLocaleTimeString());
      expect(preview.textContent).toContain('Available as planned');
      expect(preview.textContent).toContain('form B');
      expect(preview.textContent).not.toMatch(/test-|PRIVATE/);
    }
    await fill(options, '');
    expect(preview.textContent).toBe('');
    await fill(options, '0');
    await press(action('Save check'));
    expect(readGoal().followUps[0].reading.time).toBe(times[0].getTime());
    await closePanel();
    await mount(sample, [...probes].reverse());
    expect(inPlan('[data-goal-follow-history]').textContent).toContain(times[0].toLocaleTimeString());
    expect(inPlan('[data-goal-follow-history]').textContent).not.toContain('no longer counted');
    await closePanel();
    await mount(sample, [{ ...probes[0], date: new Date(2026, 2, 24, 9, 22).toISOString() }, probes[1]]);
    expect(inPlan('[data-goal-follow-history]').textContent).toContain('no longer counted');
  });

  it('opens dated work directly from Student Data, filters and restores focus after saving a linked zero', async () => {
    const other = { ...sample, name: 'Robin5', nickname: 'Robin5', id: 'r5' };
    saveGoals(scheduled, { Robin5: { ...period, reviewDate: '2026-03-29' }, Unknown: { ...scheduled } });
    await mount(sample, observations, [], false, { openRow: false, students: [other, sample] });
    const agenda = await openData();
    expect(agenda.textContent).not.toMatch(/PRIVATE|Unknown/);
    const items = () => Array.from(agenda.querySelectorAll('li')).map(li => li.textContent);
    expect(items()).toEqual([expect.stringContaining('Past due'), expect.stringContaining('Today'), expect.stringContaining('Upcoming')]);
    await fill(agenda.querySelector('select'), 'upcoming');
    expect(items()).toHaveLength(1);
    await fill(agenda.querySelector('select'), 'due');
    expect(items()).toHaveLength(2);
    await press(agenda.querySelector('button'));
    expect(followField('select')).toBe(document.activeElement);
    expect(followField('select').closest('[style*="display: none"]')).toBeNull();
    expect(readGoal()).toEqual(scheduled);
    await press(action('Save check'));
    expect(followField('[role=alert]').textContent).toContain('Select an outcome');
    await fill(followField('select'), 'complete');
    const options = followField('label:nth-of-type(2) select');
    expect(options.options).toHaveLength(2);
    expect(options.options[1].textContent).toContain('0 WCPM');
    await press(action('Save check'));
    expect(followField('[role=alert]').textContent).toContain('Choose an available reading');
    await fill(options, '0');
    const preview = followField('[data-goal-reading-preview]');
    expect(preview.textContent).toContain('0 WCPM · 2026-03-24');
    expect(preview.textContent).not.toMatch(/00:00|PRIVATE/);
    expect(preview.getAttribute('role')).toBe('status');
    await fill(followField('textarea'), 'PRIVATE FOLLOW-UP');
    await fill(followField('input[type=date]'), '2026-03-25');
    await press(action('Save check'));
    expect(followField('[role=alert]').textContent).toContain('future date');
    await fill(followField('input[type=date]'), '2026-04-21');
    await press(action('Save check'));
    expect(followField('[role=alert]').textContent).toContain('within this plan');
    await fill(followField('input[type=date]'), '2026-03-31');
    const setter = window.Storage.prototype.setItem;
    const fail = vi.spyOn(window.Storage.prototype, 'setItem').mockImplementation(function(key, value) {
      if (key === store) throw new Error('Mock quota failure');
      setter.call(this, key, value);
    });
    await press(action('Save check'));
    expect(followField('[role=alert]').textContent).toContain('could not be saved');
    expect(followField('textarea').value).toBe('PRIVATE FOLLOW-UP');
    expect(readGoal()).toEqual(scheduled);
    fail.mockRestore();
    await press(action('Save check'));
    expect(readGoal()).toMatchObject({ nextCheckDate: '2026-03-31', reviewDate: '2026-03-25',
      followUps: [{ kind: 'check', decision: 'complete', scheduledDate: '2026-03-23', nextDate: '2026-03-31',
        counted: 2, asPlanned: 1, held: 1, reading: { date: '2026-03-24', value: 0, unit: 'WCPM' } }] });
    expect(summary().textContent).toContain('2 of 4 current readings');
    expect(inPlan('[data-goal-follow-history]').textContent).toContain('PRIVATE FOLLOW-UP');
    await press(document.querySelector('[data-help-key="dashboard_detail_back"]'));
    expect(document.activeElement).toBe(agenda.querySelector('summary'));
    expect(items()).toHaveLength(1);
    expect(items()[0]).toContain('Review');
    await closePanel();
    await mount(sample, observations);
    expect(field('check').value).toBe('2026-03-31');
    expect(inPlan('[data-goal-follow-history]').textContent).toContain('Reading linked');
    await complete({ check: '2026-03-23' });
    await press(action('Save Goal'));
    await press(action('Open check · 2026-03-23'));
    expect(followField('option[value=complete]').disabled).toBe(true);
    expect(inPlan('[data-goal-follow]').textContent).toContain('No unused reading');
    await press(action('Cancel follow-up'));
    expect(document.activeElement).toBe(action('Open check · 2026-03-23'));
    await closePanel();
    const corrected = observations.map(row => row.recordId ? { ...row, wcpm: 9 } : row);
    await mount(sample, corrected);
    expect(inPlan('[data-goal-follow-history]').textContent).toContain('no longer counted');
    expect(readGoal().followUps[0].reading.value).toBe(0);
    expect(summary().textContent).toContain('Latest 9 WCPM');
  });

  it('reschedules upcoming work and records missed checks without inventing a score', async () => {
    saveGoals({ ...scheduled, nextCheckDate: '2026-03-31' });
    await mount();
    await press(action('Open check · 2026-03-31'));
    expect(followField('option[value=complete]')).toBeNull();
    await fill(followField('select'), 'reschedule');
    await fill(followField('input[type=date]'), '2026-03-31');
    await press(action('Save check'));
    expect(followField('[role=alert]').textContent).toContain('different date');
    await fill(followField('input[type=date]'), '2026-03-25');
    await press(action('Save check'));
    expect(readGoal().nextCheckDate).toBe('2026-03-25');
    await press(action('Open check · 2026-03-25'));
    await fill(followField('select'), 'missed');
    await fill(followField('textarea'), '  ');
    await press(action('Save check'));
    expect(followField('[role=alert]').textContent).toContain('brief reason');
    await fill(followField('textarea'), 'Schedule conflict');
    await press(action('Save check'));
    expect(readGoal()).toMatchObject({ nextCheckDate: '', followUps: [
      { decision: 'reschedule', scheduledDate: '2026-03-31', nextDate: '2026-03-25' },
      { decision: 'missed', note: 'Schedule conflict', counted: 0 }
    ] });
    expect(readGoal().followUps[1]).not.toHaveProperty('reading');
    expect(summary().textContent).toContain('0 of 4 current readings');
  });

  it('records a teacher review without starting a period, then retains decisions and private notes in read-only history', async () => {
    saveGoals(scheduled);
    await mount(sample, observations);
    await complete({ support: 'Unsaved draft' });
    expect(action('Open review · 2026-03-25').disabled).toBe(true);
    await press(action('Discard edits'));
    await press(action('Open review · 2026-03-25'));
    await fill(followField('select'), 'change');
    await fill(followField('textarea'), 'PRIVATE TEACHER REVIEW');
    await fill(followField('input[type=date]'), '2026-04-28');
    await press(action('Save review'));
    expect(readGoal()).toMatchObject({ reviewDate: '2026-04-28', baselineDate: period.baselineDate,
      followUps: [{ decision: 'change', note: 'PRIVATE TEACHER REVIEW' }] });
    expect(readGoal().periodHistory).toBeUndefined();
    const write = vi.fn();
    vi.spyOn(window, 'open').mockImplementation(() => ({ document: { write, close: vi.fn() }, print: vi.fn() }));
    await press(document.querySelector('[data-help-key="dashboard_print_parent_report"]'));
    expect(write.mock.calls[0][0]).not.toMatch(/PRIVATE|Plan a change/);
    await press(action('Start new period'));
    await complete({ start: '2026-03-25', date: '2026-06-10', baseline: '60', target: '85' });
    await press(action('Save new period'));
    expect(readGoal().followUps).toBeUndefined();
    expect(inPlan('[data-goal-follow-history]')).toBeNull();
    const history = Array.from(document.querySelectorAll('details')).find(item => item.querySelector('summary')?.textContent === 'Plan history');
    await press(history.querySelector('summary'));
    await fill(history.querySelector('select'), '0');
    expect(history.querySelector('[data-goal-follow-history]').textContent).toContain('PRIVATE TEACHER REVIEW');
    expect(history.querySelector('[data-goal-summary]').textContent).toContain('Archived');
    expect(history.querySelector('[data-goal-follow]')).toBeNull();
  });

  it('holds all otherwise eligible readings on one date, restores them and keeps the original support correction', async () => {
    saveGoals({ ...scheduled, supportChecks: {} });
    const probes = [...observations, orf('2026-03-23', 64)];
    await mount(sample, probes);
    const support = inPlan('[data-goal-support]');
    await press(support.querySelector('summary'));
    await fill(support.querySelector('input[type=date]'), '2026-03-23');
    await fill(support.querySelector('select'), 'changed');
    await fill(support.querySelectorAll('select')[1], 'hold');
    await fill(support.querySelector('input[type=text]'), 'PRIVATE SETTING');
    expect(action('Save Goal').disabled).toBe(true);
    await press(action('Save support record'));
    expect(inPlan('[data-goal-context]').textContent).toContain('2 held out');
    expect(summary().textContent).toContain('2 of 4 current readings');
    expect(inPlan('[data-goal-exclusions]').textContent).toContain('Held out of this plan by the teacher');
    expect(inPlan('[data-goal-exclusions]').textContent).toContain('Marked invalid');
    await fill(support.querySelectorAll('select')[1], 'include');
    await fill(support.querySelector('input[type=text]'), 'Corrected conditions');
    await press(action('Save support record'));
    expect(inPlan('[data-goal-context]').textContent).toContain('Support changed · 2 counted');
    expect(summary().textContent).toContain('4 current readings');
    expect(inPlan('[data-goal-follow-history]').textContent).toContain('PRIVATE SETTING');
    expect(readGoal().supportHistory).toMatchObject([{ status: 'changed', comparison: 'hold', date: '2026-03-23' }]);
    expect(probes).toEqual([...observations, orf('2026-03-23', 64)]);
  });

  it('keeps newer edits to another learner and rejects a stale or unreadable same-learner save without losing the draft', async () => {
    saveGoals(scheduled, { Other: period });
    await mount();
    saveGoals(scheduled, { Other: { ...period, target: 130 } });
    await complete({ target: '91' });
    await press(action('Save Goal'));
    expect(JSON.parse(localStorage.getItem(store)).Other.target).toBe(130);
    await press(action('Open review · 2026-03-25'));
    await fill(followField('select'), 'continue');
    await fill(followField('textarea'), 'Keep this draft');
    saveGoals({ ...scheduled, target: 92 });
    await press(action('Save review'));
    expect(followField('[role=alert]').textContent).toContain('changed elsewhere');
    expect(readGoal().target).toBe(92);
    localStorage.setItem(store, '{');
    await press(action('Save review'));
    expect(followField('[role=alert]').textContent).toContain('could not be read');
    expect(followField('textarea').value).toBe('Keep this draft');
    expect(localStorage.getItem(store)).toBe('{');
    saveGoals({ ...scheduled, target: 92 });
    await press(action('Save review'));
    await press(action('Discard my draft and load the latest plan'));
    expect(field('target').value).toBe('92');
    expect(readGoal()).not.toHaveProperty('followUps');
    expect(inPlan('[data-goal-follow]')).toBeNull();
  });

  it('keeps an unsaved support correction when switching to an existing dated record', async () => {
    saveGoals(scheduled);
    await mount(sample, observations);
    const support = inPlan('[data-goal-support]');
    await press(support.querySelector('summary'));
    await fill(support.querySelector('input[type=date]'), '2026-03-23');
    await fill(support.querySelector('input[type=text]'), 'Draft correction');
    await fill(support.querySelector('input[type=date]'), '2026-03-24');
    expect(support.querySelector('[role=alert]').textContent).toContain('Save or discard');
    expect(support.querySelector('input[type=text]').value).toBe('Draft correction');
    expect(support.querySelector('input[type=date]').value).toBe('2026-03-23');
    await press(action('Discard support edits'));
    expect(support.querySelector('input[type=text]').value).toBe('PRIVATE CHALLENGE');
    expect(readGoal()).toEqual(scheduled);
  });

  it('does not guess which learner owns a scheduled plan when roster aliases overlap', async () => {
    const sameAlias = { ...sample, name: 'Other', id: 'other' };
    saveGoals(scheduled);
    await mount(sample, observations, [], false, { openRow: false, students: [sample, sameAlias] });
    const agenda = await openData();
    expect(agenda.textContent).toContain('more than one learner');
    expect(agenda.querySelector('button')).toBeNull();
    await press(Array.from(document.querySelectorAll('button')).find(button => button.getAttribute('aria-label') === 'View detail profile for ' + name));
    expect(document.querySelector('[aria-label="Progress monitoring plan"]')).toBeNull();
    expect(document.body.textContent).not.toContain('PRIVATE CHALLENGE');
  });

  it.each([{ isParentMode: true }, { isIndependentMode: true }])('keeps the agenda and private support fields out of restricted mode %j', async role => {
    saveGoals(scheduled);
    await mount(sample, observations, [], false, { openRow: false, role });
    const studentButton = document.querySelector('[data-help-key="dashboard_student_row"]');
    if (studentButton) await press(studentButton);
    expect(document.querySelector('[data-goal-agenda], [data-goal-follow], [data-goal-support], [aria-label="Progress monitoring plan"]')).toBeNull();
    expect(document.body.textContent).not.toContain('PRIVATE CHALLENGE');
  });
});

describe('goal snapshots in reports and AlloSheet', () => {
  it('prints the same count and unit for the family and team, keeps staff notes private and escapes team text', async () => {
    const goal = { ...period, support: 'PRIVATE STRATEGY', supportChecks: {
      '2026-01-12': { status: 'missing', note: '<img src=x> PRIVATE OBSERVATION' }
    } };
    localStorage.setItem(store, JSON.stringify({ [name]: goal }));
    const write = vi.fn();
    vi.spyOn(window, 'open').mockImplementation(() => ({ document: { write, close: vi.fn() }, print: vi.fn() }));
    await mount(sample, [...old, ...current]);
    await press(document.querySelector('[data-help-key="dashboard_print_parent_report"]'));
    const family = write.mock.calls[0][0];
    expect(family).toContain('4 current readings');
    expect(family).toContain('Latest 66 WCPM');
    expect(family).not.toContain('PRIVATE');
    await closePanel();
    window.AlloModules.DynamicAssessment = { _meta: { getSessionsByStudent: () => [
      { domain: 'reading', interpretationStatus: 'ceiling', pretestSum: 15, posttestSum: 10, maxScore: 15, modifiabilityIndex: 0 },
    ] } };
    await mount(sample, [...old, ...current], [], true);
    await press(Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Meeting Summary')));
    const team = write.mock.calls[1][0];
    expect(team).toContain('4 current readings');
    expect(team).toContain('Latest 66 WCPM');
    expect(team).toContain('PRIVATE STRATEGY');
    expect(team).toContain('&lt;img src=x&gt; PRIVATE OBSERVATION');
    expect(team).not.toContain('<img src=x>');
    expect(team).toContain('15 → 10 out of 15');
    expect(team).toContain('Unavailable');
  });

  it('uses the same eligible count, dates, units and target line in the panel, report and spreadsheet, withholding notes', async () => {
    const goal = { ...period, method: 'median_3', reviewDate: '2026-03-04', nextCheckDate: '2026-03-13', support: 'PRIVATE PLAN',
      supportChecks: { '2026-01-19': { status: 'changed', note: 'PRIVATE NOTE' } } };
    const student = { ...sample, screeningHistory: [current[1]], data: { fluencyAssessments: [{ date: '2026-01-19', wcpm: 60 }] } };
    const probes = [...old, current[0], orf('2026-03-14', 900, { invalid: true }), orf('2026-01-20', 110, { home: true }), orf('2026-03-18', 120)];
    const source = { importedStudents: [student], probeHistory: { [name]: probes }, rtiGoals: { [name]: goal } };
    localStorage.setItem(store, JSON.stringify(source.rtiGoals));
    localStorage.setItem('alloflow_probe_history', JSON.stringify(source.probeHistory));
    await mount(student, probes);
    expect(summary().textContent).toContain('3 current readings');
    expect(summary().textContent).toContain('8 excluded');
    expect(summary().textContent).toContain('Latest 60 WCPM');
    const out = meta.buildReportWriterExport(name, { emit: false });
    const text = out.prePopulatedSections['Progress Monitoring & Goal Progress'];
    expect(text).toContain('3 current readings');
    expect(text).toContain('8 excluded');
    expect(text).toContain('Latest 60 WCPM');
    expect(text).toContain('Support changed');
    expect(out.trendSeries[0].points.map(point => point.value)).toEqual([55, 57, 60]);
    expect(out.trendSeries[0].aimline.map(point => point.value)).toEqual([60, 64, 68]);
    const artifact = meta.buildAlloSheetEnvelope(source, {
      scope: 'active-student', activeLearner: name, dateRange: '30d', createdAt: asOf,
      pseudonymFactory: prefix => prefix + '-CODE0000'
    });
    const row = artifact.tables.find(table => table.id === 'goal_progress').rows[0].values;
    expect(row).toMatchObject({
      measurement_count: 3, excluded_count: 8, score_unit: 'wcpm', minimum_readings: 3, rule_method: 'median_3',
      latest_value: 60, latest_measurement_date: '2026-01-19', expected_at_latest: 68, difference_from_aimline: -8,
      support_days: 1, support_variation_days: 1, review_date: '2026-03-04', next_check_date: '2026-03-13'
    });
    expect(artifact.tables[0].rows.map(r => r.values.goal_relation)).toEqual(['after']);
    expect(JSON.stringify(artifact)).not.toMatch(/PRIVATE NOTE|PRIVATE PLAN|Wren17/);
  });

  it('does not silently infer progress on an undated goal or put a math line over reading data', () => {
    const goal = { ...period, baselineDate: '', metric: 'math_dcpm' };
    const probes = [...current, { activity: 'math_dcpm', dcpm: 23, date: '2026-02-13' }];
    const source = { rtiGoals: { [name]: goal }, probeHistory: { [name]: probes } };
    localStorage.setItem(store, JSON.stringify(source.rtiGoals));
    localStorage.setItem('alloflow_probe_history', JSON.stringify(source.probeHistory));
    expect(meta.getTrendSeries(name).every(series => series.aimline === null)).toBe(true);
    const artifact = meta.buildAlloSheetEnvelope(source, {
      scope: 'active-student', activeLearner: name, dateRange: 'all', createdAt: asOf,
      pseudonymFactory: prefix => prefix + '-CODE0000'
    });
    expect(artifact.tables.find(table => table.id === 'goal_progress').rows[0].values).toMatchObject({
      period_status: 'needs_confirmation', measurement_count: 0, score_unit: 'digits_correct_per_minute'
    });
    localStorage.setItem(store, JSON.stringify({ [name]: { ...goal, baselineDate: period.baselineDate } }));
    const output = meta.getTrendSeries(name);
    expect(output.find(s => s.activity === 'orf').aimline).toBeNull();
    expect(output.find(s => s.activity === 'math_dcpm').goal).toMatchObject({ measurementCount: 1, unit: 'digits_correct_per_minute' });
  });

  it('shows unavailable dynamic assessment gain and retains declines without using a cached low tier', () => {
    const session = { domain: 'reading', modifiabilityIndex: 0, modifiabilityTier: { id: 'limited', label: 'Limited' },
      interpretationStatus: 'ceiling', pretestSum: 15, posttestSum: 10, maxScore: 15 };
    window.AlloModules.DynamicAssessment = { _meta: { getSessionsByStudent: () => [session] } };
    const text = meta.buildReportWriterExport(name, { emit: false }).prePopulatedSections['Dynamic Assessment Findings'];
    expect(text).toContain('15 → 10 out of 15');
    expect(text).toContain('Review the decline of 5');
    expect(text).toContain('Index Unavailable');
    expect(text).not.toContain('Limited');
    expect(session.modifiabilityIndex).toBe(0);
  });
});
