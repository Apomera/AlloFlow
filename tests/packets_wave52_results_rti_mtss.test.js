// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { webcrypto } from 'node:crypto';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (file) => readFileSync(file, 'utf8');
const reader = require('../packets_results_reader.js');
const followup = require('../packets_followup.js');

const doms = [];
afterEach(() => {
  while (doms.length) {
    try { doms.pop().window.close(); } catch (_) {}
  }
});

function openResultsPage() {
  const dom = new JSDOM(read('packets-results.html'), {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    url: 'https://packets.test/packets-results.html',
  });
  doms.push(dom);
  const w = dom.window;
  const d = w.document;
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  Object.defineProperty(w.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
  w.HTMLElement.prototype.scrollIntoView = function () {};
  for (const script of d.querySelectorAll('script[src]')) {
    w.eval(read(script.getAttribute('src')));
  }
  return { w, d };
}

async function uploadJsonFiles(w, d, entries) {
  const files = entries.map(({ name, data }) => new w.File([JSON.stringify(data)], name, {
    type: 'application/json',
    lastModified: Date.now(),
  }));
  const input = d.getElementById('files');
  Object.defineProperty(input, 'files', { configurable: true, value: files });
  input.dispatchEvent(new w.Event('change', { bubbles: true }));
  for (let i = 0; i < 80 && d.getElementById('state-results').hidden && d.getElementById('state-check').hidden; i++) {
    await new Promise((r) => setTimeout(r, 15));
  }
  if (!d.getElementById('state-check').hidden) {
    d.getElementById('show-results').click();
  }
}

function selectLearner(w, d, labelPrefix) {
  const radio = d.querySelector('input[name="view"][value="learner"]');
  radio.checked = true;
  radio.dispatchEvent(new w.Event('change', { bubbles: true }));
  const pick = d.getElementById('pick-learner');
  const opt = [...pick.options].find((o) => o.textContent.startsWith(labelPrefix));
  expect(opt, 'learner option ' + labelPrefix).toBeDefined();
  pick.value = opt.value;
  pick.dispatchEvent(new w.Event('change', { bubbles: true }));
}

function makeMathCheckJson({
  sid,
  learner = 'BlueHeron7',
  date = '2026-10-06',
  form = 'A',
  packetId = 'math-computation-g3',
  title = 'Math Fluency check (3A)',
  items = [],
  elapsedS = 120,
  timeLimitS = 120,
  untimed = false,
  scoreVal = null,
}) {
  const builtItems = items.map((it, i) => ({
    n: i + 1,
    itemId: 'math_computation-' + i,
    activity: 'math_computation',
    word: it.word,
    target: String(it.target),
    responses: it.responses !== undefined ? it.responses : (it.skipped ? ['SKIP'] : [String(it.answered != null ? it.answered : it.target)]),
    attempts: it.attempts != null ? it.attempts : (it.unattempted ? 0 : 1),
    firstTry: it.correct === true,
    correct: it.correct === true,
    done: it.done !== undefined ? it.done : !it.unattempted,
    ms: it.ms != null ? it.ms : 3000,
    supports: {},
    practice: null,
    flag: it.flag || '',
    digitsCorrect: it.digitsCorrect != null ? it.digitsCorrect : (it.correct ? String(it.target).length : 0),
    digitsPossible: it.digitsPossible != null ? it.digitsPossible : String(it.target).length,
  }));
  const digitsCorrect = builtItems.reduce((sum, it) => sum + (it.digitsCorrect || 0), 0);
  const computedDcpm = scoreVal != null ? scoreVal : Math.round(digitsCorrect / (elapsedS / 60));
  return {
    kind: 'alloflow-take-home-result',
    schemaVersion: 3,
    sessionId: sid,
    packet: { id: packetId, version: 'r1', form, mode: 'check' },
    lessonId: packetId,
    revision: 'r1',
    lessonTitle: title,
    activityTitles: { math_computation: 'Math Fluency' },
    learner,
    learnerName: learner,
    startedLocal: date + 'T09:00:00-05:00',
    finishedLocal: date + 'T09:02:00-05:00',
    durationMs: elapsedS * 1000,
    activeMs: elapsedS * 1000,
    score: {
      measure: 'math_dcpm',
      score: untimed ? null : computedDcpm,
      scoreUnit: 'digits_correct_per_minute',
      digitsCorrect,
      digitsPossible: builtItems.reduce((sum, it) => sum + (it.digitsPossible || 0), 0),
      itemsCorrect: builtItems.filter((it) => it.correct).length,
      itemsAttempted: builtItems.filter((it) => it.done).length,
      timeLimitS: untimed ? null : timeLimitS,
      elapsedS,
      hiddenS: 0,
      completion: 'time',
      prorated: false,
      scoringVersion: 3,
      formVersion: 2,
      attempt: 1,
      flags: [],
      tools: [],
      untimed,
    },
    items: builtItems,
  };
}

function makeMazeJson({
  sid = 'maze-1',
  learner = 'CedarJay4',
  date = '2026-10-15',
  outcomes = [true, true, false, false, false, true],
  elapsedS = 180,
  timeLimitS = 180,
  completion = 'time',
  prorated = false,
  score = null,
}) {
  const items = outcomes.map((ok, i) => ({
    n: i + 1,
    itemId: 'maze-' + i,
    activity: 'maze_reading',
    word: 'word' + (i + 1),
    target: 'right' + (i + 1),
    responses: [ok ? 'right' + (i + 1) : 'wrong' + (i + 1)],
    attempts: 1,
    firstTry: ok,
    correct: ok,
    done: true,
    ms: 4000,
    supports: {},
    practice: null,
    flag: '',
  }));
  const correct = items.filter((it) => it.correct).length;
  return {
    kind: 'alloflow-take-home-result',
    schemaVersion: 3,
    sessionId: sid,
    packet: { id: 'maze-g3', version: 'r1', form: 'A', mode: 'check' },
    lessonId: 'maze-g3',
    revision: 'r1',
    lessonTitle: 'CBM-Maze Reading (3A)',
    activityTitles: { maze_reading: 'Maze Reading' },
    learner,
    learnerName: learner,
    startedLocal: date + 'T10:00:00-05:00',
    finishedLocal: date + 'T10:03:00-05:00',
    durationMs: elapsedS * 1000,
    score: {
      measure: 'maze_correct_3m',
      score: score != null ? score : correct,
      scoreUnit: 'items_correct',
      itemsCorrect: correct,
      itemsAttempted: items.length,
      timeLimitS,
      elapsedS,
      hiddenS: 0,
      completion,
      prorated,
      scoringVersion: 1,
      formVersion: 1,
      attempt: 1,
      flags: [],
      tools: [],
    },
    items,
  };
}

describe('Wave 52 Task 1: 3 RTI Aimline Decision Rules (packets-results.js)', () => {
  it('evaluates insufficient, ok, warning, and critical thresholds across 4-point, Median-of-3, and Trend-line ROI rules', () => {
    const { w } = openResultsPage();
    const { evaluateAimlineRules } = w.AlloPacketResultsUi;
    expect(typeof evaluateAimlineRules).toBe('function');

    // <3 points -> all three rules return 'insufficient'
    const twoPts = [
      { date: '2026-10-01', value: 10 },
      { date: '2026-10-08', value: 11 },
    ];
    const r2 = evaluateAimlineRules(twoPts, 30, '2026-12-10');
    expect(r2.disclaimer).toBe('Decision aid, not a determination');
    expect(r2.four_point.alert).toBe('insufficient');
    expect(r2.median_3.alert).toBe('insufficient');
    expect(r2.trend_line.alert).toBe('insufficient');

    // 4 consecutive points below aimline -> four_point = 'warning', median_3 = 'critical' (3/3 below), trend_line = 'insufficient' (<6 pts)
    const fivePtsWarn = [
      { date: '2026-10-01', value: 10 }, // baseline = 10; target 30 in 10 wks -> +2/wk
      { date: '2026-10-08', value: 10 }, // expected 12 (below #1)
      { date: '2026-10-15', value: 11 }, // expected 14 (below #2)
      { date: '2026-10-22', value: 12 }, // expected 16 (below #3)
      { date: '2026-10-29', value: 13 }, // expected 18 (below #4)
    ];
    const rWarn = evaluateAimlineRules(fivePtsWarn, 30, '2026-12-10');
    expect(rWarn.four_point.alert).toBe('warning');
    expect(rWarn.four_point.consecutiveBelow).toBe(4);
    expect(rWarn.median_3.alert).toBe('critical');
    expect(rWarn.median_3.medianLast3).toBe(12);
    expect(rWarn.trend_line.alert).toBe('insufficient');

    // 6 consecutive points below aimline with flat/declining slope -> four_point = 'critical', trend_line = 'critical'
    const sevenPtsCrit = [
      { date: '2026-10-01', value: 10 },
      { date: '2026-10-08', value: 10 },
      { date: '2026-10-15', value: 10 },
      { date: '2026-10-22', value: 9 },
      { date: '2026-10-29', value: 9 },
      { date: '2026-11-05', value: 8 },
      { date: '2026-11-12', value: 8 },
    ];
    const rCrit = evaluateAimlineRules(sevenPtsCrit, 30, '2026-12-10');
    expect(rCrit.four_point.alert).toBe('critical');
    expect(rCrit.four_point.consecutiveBelow).toBe(6);
    expect(rCrit.median_3.alert).toBe('critical');
    expect(rCrit.trend_line.alert).toBe('critical');
    expect(rCrit.trend_line.trendSlope).toBeLessThanOrEqual(0);

    // 6+ points growing positively but slower than aimSlope -> trend_line = 'warning'
    const sixSlow = [
      { date: '2026-10-01', value: 10 },
      { date: '2026-10-08', value: 11 },
      { date: '2026-10-15', value: 12 },
      { date: '2026-10-22', value: 13 },
      { date: '2026-10-29', value: 14 },
      { date: '2026-11-05', value: 15 },
    ];
    const rSlow = evaluateAimlineRules(sixSlow, 40, '2026-12-10'); // aimSlope = +3/wk, observed = +1/wk
    expect(rSlow.trend_line.alert).toBe('warning');
    expect(rSlow.trend_line.trendSlope).toBeCloseTo(1, 1);

    // 6+ points growing faster than aimSlope -> all 3 rules = 'ok'
    const sixFast = [
      { date: '2026-10-01', value: 10 },
      { date: '2026-10-08', value: 14 },
      { date: '2026-10-15', value: 18 },
      { date: '2026-10-22', value: 22 },
      { date: '2026-10-29', value: 26 },
      { date: '2026-11-05', value: 30 },
    ];
    const rOk = evaluateAimlineRules(sixFast, 30, '2026-12-10');
    expect(rOk.four_point.alert).toBe('ok');
    expect(rOk.median_3.alert).toBe('ok');
    expect(rOk.trend_line.alert).toBe('ok');

    // All 6 points on same date -> trend_line = 'insufficient'
    const sameDay = Array.from({ length: 6 }, (_, i) => ({ date: '2026-10-01', value: 10 + i }));
    const rSame = evaluateAimlineRules(sameDay, 30, '2026-12-10');
    expect(rSame.trend_line.alert).toBe('insufficient');
  });

  it('renders calm decision-aid badges with "Decision aid, not a determination" when Goal & Goal date are set', async () => {
    const { w, d } = openResultsPage();
    const dates = ['2026-10-01', '2026-10-08', '2026-10-15', '2026-10-22', '2026-10-29', '2026-11-05'];
    const entries = dates.map((date, idx) => ({
      name: 'math-' + idx + '.json',
      data: makeMathCheckJson({
        sid: 'rti-m-' + idx,
        learner: 'BlueHeron7',
        date,
        items: [
          { word: '7 + 8', target: '15', correct: true, ms: 2500 },
          { word: '9 + 6', target: '15', correct: true, ms: 2500 },
          { word: '8 + 7', target: '15', correct: idx >= 4, answered: idx >= 4 ? '15' : '14', ms: 2500 },
        ],
        elapsedS: 120,
      }),
    }));
    await uploadJsonFiles(w, d, entries);
    selectLearner(w, d, 'BlueHeron7');

    const card = d.querySelector('.measure');
    expect(card.querySelector('.rti-decision-aids').hidden).toBe(true);

    const goalInput = card.querySelector('input.goal-input:not(.goal-date)');
    const dateInput = card.querySelector('input.goal-date');
    goalInput.value = '25';
    goalInput.dispatchEvent(new w.Event('input', { bubbles: true }));
    dateInput.value = '2026-12-10';
    dateInput.dispatchEvent(new w.Event('change', { bubbles: true }));

    const aidBox = card.querySelector('.rti-decision-aids');
    expect(aidBox.hidden).toBe(false);
    expect(aidBox.textContent).toContain('Decision aid, not a determination');
    expect(aidBox.querySelector('[data-rti-rule="four_point"]')).not.toBeNull();
    expect(aidBox.querySelector('[data-rti-rule="median_3"]')).not.toBeNull();
    expect(aidBox.querySelector('[data-rti-rule="trend_line"]')).not.toBeNull();
  });
});

describe('Wave 52 Task 2: Window-over-Window MTSS Tier Movement (packets_followup.js)', () => {
  it('computes less_intensive, same, more_intensive, and single_window movement and surfaces counts in summary, CSV, and print huddle', async () => {
    // 4 students on same math check measure across two windows (Oct 6 -> Nov 10):
    // Goal set to 20 -> local cuts: tier2Cut = 16, tier3Cut = 12.
    // ImpHawk1: 4 -> 20 (Tier 3 -> Tier 1 => less_intensive)
    // SteadyOwl2: 14 -> 14 (Tier 2 -> Tier 2 => same)
    // IntFox3: 20 -> 4 (Tier 1 -> Tier 3 => more_intensive)
    // SingleJay4: 18 on Nov 10 only (single_window)
    const makeScoreSession = async (sid, learner, date, digits) => {
      const items = Array.from({ length: digits }, (_, i) => ({
        word: '1 + 1',
        target: '2',
        correct: true,
        digitsCorrect: 1,
        digitsPossible: 1,
        ms: 2000,
      }));
      const raw = makeMathCheckJson({ sid, learner, date, items, elapsedS: 60, timeLimitS: 60 });
      const res = await reader.read(JSON.stringify(raw), { name: sid + '.json' });
      expect(res.ok).toBe(true);
      return res.sessions[0];
    };

    const sessions = [
      await makeScoreSession('ih-1', 'ImpHawk1', '2026-10-06', 4),
      await makeScoreSession('ih-2', 'ImpHawk1', '2026-11-10', 20),
      await makeScoreSession('so-1', 'SteadyOwl2', '2026-10-06', 14),
      await makeScoreSession('so-2', 'SteadyOwl2', '2026-11-10', 14),
      await makeScoreSession('if-1', 'IntFox3', '2026-10-06', 20),
      await makeScoreSession('if-2', 'IntFox3', '2026-11-10', 4),
      await makeScoreSession('sj-1', 'SingleJay4', '2026-11-10', 18),
    ];

    const model = reader.addUp(sessions, {});
    const seriesKey = model.checks[0].key;
    const goals = { ['imphawk1\n' + seriesKey]: 20 };
    const triage = followup.buildMtssTriageExport(model, { reader, goals, today: '2026-11-12' });

    // Existing summary shape preserved verbatim
    expect(triage.summary).toEqual({ totalStudents: 4, tier1: 2, tier2: 1, tier3: 1, unscored: 0 });
    expect(triage.movementSummary).toEqual({
      improved: 1,
      steady: 1,
      intensified: 1,
      singleWindow: 1,
      multiWindow: 3,
    });

    const byCode = Object.fromEntries(triage.students.map((st) => [st.studentCode, st]));
    expect(byCode.ImpHawk1).toMatchObject({ movement: 'less_intensive', firstWindowTier: 3, latestWindowTier: 1 });
    expect(byCode.SteadyOwl2).toMatchObject({ movement: 'same', firstWindowTier: 2, latestWindowTier: 2 });
    expect(byCode.IntFox3).toMatchObject({ movement: 'more_intensive', firstWindowTier: 1, latestWindowTier: 3 });
    expect(byCode.SingleJay4).toMatchObject({ movement: 'single_window', firstWindowTier: null, latestWindowTier: null });

    // CSV includes window_movement, first_window_tier, latest_window_tier
    const csv = followup.buildMtssCsv(triage);
    expect(csv).toContain('window_movement,first_window_tier,latest_window_tier');
    expect(csv).toContain('less_intensive,Tier 3,Tier 1');
    expect(csv).toContain('more_intensive,Tier 1,Tier 3');
    expect(csv).toContain('single_window,,');

    // Print/copy huddle text & rendered DOM card include movement counts
    const huddleText = followup.formatMtssHuddleText(triage);
    expect(huddleText).toContain('Window-over-window movement: 1 improved | 1 steady | 1 intensified');
    expect(huddleText).toContain('Tier 3->1');

    const { d } = openResultsPage();
    const card = followup.renderMtssHuddleCard(d, triage, {});
    expect(card.textContent).toContain('1 improved');
    expect(card.textContent).toContain('1 steady');
    expect(card.textContent).toContain('1 intensified');
  });
});

describe('Wave 52 Task 3: Math Error Taxonomy, >6000ms Automaticity & Skip Frustration (packets-results.js)', () => {
  it('analyzes operation errors (+/-/x/div), skips > 3 frustration flag, and >6000ms slow-accurate facts and feeds follow-up link', async () => {
    const { w, d } = openResultsPage();
    const raw = makeMathCheckJson({
      sid: 'math-diag-1',
      learner: 'GoldFinch5',
      date: '2026-10-12',
      items: [
        { word: '7 + 8', target: '15', correct: true, ms: 2200 },                  // accurate fluent
        { word: '4 + 5', target: '9', correct: true, ms: 2100 },                   // accurate fluent
        { word: '3 + 6', target: '9', correct: true, ms: 1900 },                   // accurate fluent
        { word: '6 + 8', target: '14', correct: true, ms: 8400 },                  // accurate but slow (>6000ms)
        { word: '14 \u2212 6', target: '8', answered: '9', correct: false, ms: 4200 }, // sub error
        { word: '15 \u2212 8', target: '7', answered: '6', correct: false, ms: 4100 }, // sub error
        { word: '6 \u00d7 7', target: '42', answered: '48', correct: false, ms: 5000 }, // mul error
        { word: '24 \u00f7 6', target: '4', answered: '3', correct: false, ms: 5100 },  // div error
        { word: '9 + 7', target: '16', skipped: true, correct: false, ms: 1000 },       // skip 1
        { word: '8 + 9', target: '17', skipped: true, correct: false, ms: 1000 },       // skip 2
        { word: '13 \u2212 5', target: '8', skipped: true, correct: false, ms: 1000 },  // skip 3
        { word: '12 \u2212 7', target: '5', skipped: true, correct: false, ms: 1000 },  // skip 4 -> >3 frustration!
      ],
    });
    const parsed = await reader.read(JSON.stringify(raw), { name: 'math-diag.json' });
    expect(parsed.ok).toBe(true);

    const diag = w.AlloPacketResultsUi.analyzeMathCheckErrors(parsed.sessions);
    expect(diag.opErrors).toEqual({ add: 0, sub: 2, mul: 1, div: 1 });
    expect(diag.skips).toBe(4);
    expect(diag.skipFrustration).toBe(true);
    expect(diag.skipFlagMessage).toContain('4 problems skipped');
    expect(diag.quadrants).toEqual({ accurateFluent: 3, accurateSlow: 1, inaccurate: 4, skipped: 4 });
    expect(diag.slowAccurateFacts).toHaveLength(1);
    expect(diag.slowAccurateFacts[0]).toMatchObject({
      text: '6 + 8',
      timeMs: 8400,
      label: 'accurate \u2014 build automaticity',
    });
    expect(diag.practiceFacts).toContain('6 + 8');
    expect(diag.practiceFacts).toContain('14 \u2212 6');

    // Live UI rendering + follow-up link integration
    await uploadJsonFiles(w, d, [{ name: 'math-diag.json', data: raw }]);
    selectLearner(w, d, 'GoldFinch5');

    const fold = d.querySelector('.math-error-fold');
    expect(fold).not.toBeNull();
    expect(fold.textContent).toContain('Subtraction: 2');
    expect(fold.textContent).toContain('Multiplication: 1');
    expect(fold.textContent).toContain('Division: 1');
    expect(fold.textContent).toContain('4 problems skipped');
    expect(fold.textContent).toContain('6 + 8');
    expect(fold.textContent).toContain('accurate \u2014 build automaticity');

    const mathLink = [...d.querySelectorAll('a.nav-new-tab')].find((a) => a.textContent.includes('Practice missed facts in Math fact practice'));
    expect(mathLink).toBeDefined();
    const decodedHref = decodeURIComponent(mathLink.getAttribute('href'));
    expect(decodedHref).toContain('6 + 8');
    expect(decodedHref).toContain('14 \u2212 6');
    // Slow fact must NOT be placed into fluent &known= list
    const knownPart = decodedHref.split('&known=')[1] || '';
    expect(knownPart).not.toContain('6 + 8');
  });
});

describe('Wave 52 Task 4: CBM-Maze 3-Error Ceiling, Proration & Literacy CBM JSON Imports (packets_results_reader.js)', () => {
  it('flags three_consecutive_errors with ceilingItem non-destructively and supports Maze early-finish proration', async () => {
    const mazeCeilingRaw = makeMazeJson({
      sid: 'maze-ceil-1',
      outcomes: [true, false, false, false, true, true],
    });
    const parsed = await reader.read(JSON.stringify(mazeCeilingRaw), { name: 'maze-ceil.json' });
    expect(parsed.ok).toBe(true);
    const s = parsed.sessions[0];
    expect(s.flags).toContain('three_consecutive_errors');
    expect(s.mazeCeiling).toEqual({ ceilingItem: 4, itemId: 'maze-3', word: 'word4' });
    // Non-destructive: score stays 3 correct
    expect(s.value).toBe(3);
    expect(s.mazeNet).toEqual({ correct: 3, incorrect: 3, net: 0 });

    // Bundle round-trip preserves mazeCeiling and flag
    const bundle = reader.makeBundle({ sessions: [s], savedLocal: '2026-10-15T10:10:00-05:00' });
    const reread = reader.readBundle(bundle);
    expect(reread.ok).toBe(true);
    expect(reread.sessions[0].flags).toContain('three_consecutive_errors');
    expect(reread.sessions[0].mazeCeiling.ceilingItem).toBe(4);

    // 2 consecutive errors broken by a right answer does NOT trigger ceiling flag
    const noCeil = await reader.read(JSON.stringify(makeMazeJson({
      sid: 'maze-ok-1',
      outcomes: [true, false, false, true, false, false],
    })), { name: 'maze-ok.json' });
    expect(noCeil.sessions[0].flags).not.toContain('three_consecutive_errors');
    expect(noCeil.sessions[0].mazeCeiling).toBeNull();

    // Early-finish proration: 12 correct in 90s out of 180s -> prorated to 24
    const proratedRaw = makeMazeJson({
      sid: 'maze-pro-1',
      outcomes: Array(12).fill(true),
      elapsedS: 90,
      timeLimitS: 180,
      completion: 'complete',
      prorated: true,
      score: 24,
    });
    const proratedRes = await reader.read(JSON.stringify(proratedRaw), { name: 'maze-pro.json' });
    expect(proratedRes.ok).toBe(true);
    expect(proratedRes.sessions[0].value).toBe(24);
    expect(proratedRes.sessions[0].score.prorated).toBe(true);
    expect(proratedRes.sessions[0].flags).toContain('finished_early');
  });

  it('imports NWF, LNF, RAN, and ORF Literacy CBM JSON files cleanly into reader and packets-results.html', async () => {
    const litFiles = [
      {
        name: 'nwf-g1.json',
        measure: 'nwf',
        unit: 'cls_per_min',
        expectedUnitName: 'correct letter sounds per minute',
        score: 42,
        packetId: 'nwf-g1',
        title: 'NWF Form A',
      },
      {
        name: 'lnf-gk.json',
        measure: 'lnf',
        unit: 'lpm',
        expectedUnitName: 'letters per minute',
        score: 38,
        packetId: 'lnf-gk',
        title: 'LNF Form A',
      },
      {
        name: 'ran-g1.json',
        measure: 'ran',
        unit: 'seconds',
        expectedUnitName: 'seconds',
        score: 44,
        packetId: 'ran-g1',
        title: 'RAN Objects Form A',
      },
      {
        name: 'orf-g3.json',
        measure: 'orf',
        unit: 'wcpm',
        expectedUnitName: 'words correct per minute',
        score: 91,
        packetId: 'orf-g3',
        title: 'ORF Passage 3A',
      },
    ];

    const payloads = litFiles.map((f, idx) => ({
      name: f.name,
      data: {
        kind: 'alloflow-take-home-result',
        schemaVersion: 3,
        sessionId: 'lit-' + idx,
        packet: { id: f.packetId, version: 'r1', form: 'A', mode: 'probe', grade: f.packetId.slice(-1).toUpperCase(), administration: 'educator' },
        lessonTitle: f.title,
        learner: 'RiverWren2',
        examiner: 'Ms. Rivera',
        startedLocal: '2026-10-10T09:00:00-05:00',
        finishedLocal: '2026-10-10T09:01:00-05:00',
        durationMs: 60000,
        score: {
          measure: f.measure,
          score: f.score,
          scoreUnit: f.unit,
          timeLimitS: 60,
          elapsedS: 60,
          completion: 'complete',
          attempt: 1,
          flags: [],
        },
        items: [
          { n: 1, itemId: f.measure + '-1', activity: f.measure, word: f.title, target: String(f.score), responses: [String(f.score)], attempts: 1, firstTry: true, correct: true, done: true, ms: 60000 },
        ],
      },
    }));

    for (let i = 0; i < litFiles.length; i++) {
      const got = await reader.read(JSON.stringify(payloads[i].data), { name: payloads[i].name });
      expect(got.ok, litFiles[i].name).toBe(true);
      const s = got.sessions[0];
      expect(s.measure).toBe(litFiles[i].measure);
      expect(s.unit).toBe(litFiles[i].unit);
      expect(s.unitName).toBe(litFiles[i].expectedUnitName);
      expect(s.value).toBe(litFiles[i].score);
      expect(s.examiner).toBe('Ms. Rivera');
    }

    const { w, d } = openResultsPage();
    await uploadJsonFiles(w, d, payloads);
    selectLearner(w, d, 'RiverWren2');
    const txt = d.getElementById('learner-body').textContent;
    expect(txt).toContain('Nonsense Word Fluency (NWF)');
    expect(txt).toContain('Letter Naming Fluency (LNF)');
    expect(txt).toContain('Rapid Automatized Naming (RAN)');
    expect(txt).toContain('Oral Reading Fluency (ORF)');

    // Also verify canonical cbm_* measure IDs from Literacy CBM Examiner Sheets (packet_check_builder.js)
    const cbmOrfRaw = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'cbm-orf-bridge-1',
      packet: { id: 'cbm-orf-g3', version: 'cbm-1', form: 'A', mode: 'probe' },
      lessonTitle: 'Passage 3A (ORF Form A)',
      learner: 'RiverWren2',
      startedLocal: '2026-10-12T09:00:00-05:00',
      finishedLocal: '2026-10-12T09:01:00-05:00',
      durationMs: 60000,
      score: { measure: 'cbm_orf_wcpm', score: 95, scoreUnit: 'wcpm', timeLimitS: 60, elapsedS: 60, completion: 'complete', attempt: 1, flags: ['paper_examiner'] },
      items: [{ n: 1, itemId: 'cbm-orf-g3-a', activity: 'cbm_orf', word: 'ORF Form A', target: '120', responses: ['95 WCPM'], attempts: 1, firstTry: true, correct: true, done: true, ms: 60000 }],
    };
    const cbmParsed = await reader.read(JSON.stringify(cbmOrfRaw), { name: 'cbm-orf-g3.json' });
    expect(cbmParsed.ok).toBe(true);
    expect(cbmParsed.sessions[0].measureName).toBe('Oral Reading Fluency (ORF)');
    expect(cbmParsed.sessions[0].unitName).toBe('words correct per minute');
    expect(cbmParsed.sessions[0].value).toBe(95);
    expect(w.AlloPacketResultsUi.getInstructionalReference({
      mode: 'probe',
      measure: 'cbm_orf_wcpm',
      packetId: 'cbm-orf-g3',
      date: '2026-10-12',
      educatorAdministered: true,
    }).value).toBe(83);
  });
});

describe('Wave 52 Task 5: Honest Instructional Reference Goal Pre-fill (packets-results.js)', () => {
  it('blocks take-home practice, unproctored ORF, custom sets, and untimed checks; pre-fills labeled reference target on 1 click for eligible checks', async () => {
    const { w, d } = openResultsPage();
    const { getInstructionalReference } = w.AlloPacketResultsUi;

    // Strictly blocked cases
    expect(getInstructionalReference({ mode: 'practice', measure: 'orf', grade: '3', season: 'fall', educatorAdministered: true })).toBeNull();
    expect(getInstructionalReference({ mode: 'probe', measure: 'orf', grade: '3', season: 'fall', educatorAdministered: false })).toBeNull();
    expect(getInstructionalReference({ mode: 'probe', measure: 'orf', grade: '3', season: 'fall', educatorAdministered: true, takeHome: true })).toBeNull();
    expect(getInstructionalReference({ mode: 'probe', measure: 'math_dcpm', grade: '2', season: 'fall', form: 'custom' })).toBeNull();
    expect(getInstructionalReference({ mode: 'probe', measure: 'math_dcpm', grade: '2', season: 'fall', packetId: 'math-custom-123' })).toBeNull();
    expect(getInstructionalReference({ mode: 'probe', measure: 'math_dcpm', grade: '2', season: 'fall', untimed: true })).toBeNull();

    // Educator-administered ORF (Hasbrouck & Tindal 2017, 50th pct, Grade 3 Fall = 83)
    const orfRef = getInstructionalReference({ mode: 'probe', measure: 'orf', grade: '3', season: 'fall', educatorAdministered: true });
    expect(orfRef).not.toBeNull();
    expect(orfRef.value).toBe(83);
    expect(orfRef.source).toContain('Hasbrouck & Tindal (2017)');
    expect(orfRef.notice).toContain('Instructional reference');
    expect(orfRef.notice).toContain('not a screening cutoff');

    // Classroom fixed-grade Math DCPM (Grade 2 Fall add = 20)
    const mathRef = getInstructionalReference({ mode: 'probe', measure: 'math_dcpm', grade: '2', season: 'fall', operation: 'add' });
    expect(mathRef).not.toBeNull();
    expect(mathRef.value).toBe(20);
    expect(mathRef.notice).toContain('Instructional reference');

    // Live UI test: educator-administered ORF shows 1-click button; clicking sets goal; unproctored ORF shows NO button
    const orfEd = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'orf-ed-1',
      packet: { id: 'orf-g3', version: 'r1', form: 'A', mode: 'probe', grade: '3', administration: 'educator' },
      lessonTitle: 'ORF Grade 3 Passage A',
      learner: 'PineJay1',
      examiner: 'Ms. Rivera',
      startedLocal: '2026-10-12T09:00:00-05:00',
      finishedLocal: '2026-10-12T09:01:00-05:00',
      durationMs: 60000,
      score: { measure: 'orf', score: 74, scoreUnit: 'wcpm', timeLimitS: 60, elapsedS: 60, completion: 'complete', attempt: 1, flags: [] },
      items: [{ n: 1, itemId: 'orf-1', activity: 'orf', word: 'Passage A', target: '74', responses: ['74'], attempts: 1, firstTry: true, correct: true, done: true, ms: 60000 }],
    };
    const orfUnproctored = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'orf-home-1',
      packet: { id: 'orf-g4', version: 'r1', form: 'A', mode: 'probe', grade: '4' },
      lessonTitle: 'ORF Grade 4 Passage A',
      learner: 'PineJay1',
      startedLocal: '2026-10-12T10:00:00-05:00',
      finishedLocal: '2026-10-12T10:01:00-05:00',
      durationMs: 60000,
      score: { measure: 'orf', score: 88, scoreUnit: 'wcpm', timeLimitS: 60, elapsedS: 60, completion: 'complete', attempt: 1, flags: [] },
      items: [{ n: 1, itemId: 'orf-1', activity: 'orf', word: 'Passage A', target: '88', responses: ['88'], attempts: 1, firstTry: true, correct: true, done: true, ms: 60000 }],
    };

    await uploadJsonFiles(w, d, [
      { name: 'orf-ed.json', data: orfEd },
      { name: 'orf-home.json', data: orfUnproctored },
    ]);
    selectLearner(w, d, 'PineJay1');

    const cards = [...d.querySelectorAll('.measure')];
    const g3Card = cards.find((c) => c.querySelector('h4').textContent.includes('grade 3'));
    const g4Card = cards.find((c) => c.querySelector('h4').textContent.includes('grade 4'));
    expect(g3Card).toBeDefined();
    expect(g4Card).toBeDefined();

    // Unproctored ORF has NO reference pre-fill button
    expect(g4Card.querySelector('.goal-ref-btn')).toBeNull();

    // Educator-administered ORF has labeled 1-click Reference target button (83 WCPM)
    const refBtn = g3Card.querySelector('.goal-ref-btn');
    expect(refBtn).not.toBeNull();
    expect(refBtn.textContent).toContain('Reference target (83 WCPM)');
    expect(g3Card.querySelector('.goal-ref-note').textContent).toContain('Instructional reference');
    expect(g3Card.querySelector('.goal-ref-note').textContent).toContain('Local group median stays the primary comparison');

    refBtn.click();
    expect(g3Card.querySelector('input.goal-input').value).toBe('83');
    expect(g3Card.querySelector('.goal-line').textContent).toContain('83 words correct per minute');
  });
});
