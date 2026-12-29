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
const handoff = require('../packets_handoff.js');
const checks = require('../packet_check_builder.js');
const cards = require('../packets-print-cards.js');

const URL_RE = /(?:https?:|wss?:)?\/\/[a-z0-9.-]+\.[a-z]{2,}[^\s"'<>)]*/gi;
const BRITISH = /practis|standardis|licence|colour|\bmarking\b|\bmarked\b|\btick(?:ed|s)?\b|USB stick|\bwhilst\b|\bmaths\b|favour|behaviour|\bcentre\b/i;
const JUDGING = /at grade level|at[- ]risk|\bnormal\b|below benchmark|\bnorms?\b|\bnormed\b|\bnational(?:ly)?\b|percentile|\bproficien|\bdeficit|\bfailing\b/i;

const doms = [];
afterEach(() => {
  while (doms.length) {
    try { doms.pop().window.close(); } catch (_) {}
  }
});

const bankBox = {};
bankBox.window = bankBox;
new Function('window', read('psychometric_literacy_probes.js') + '\n' + read('psychometric_probes.js')).call(bankBox, bankBox);
const makeCbm = (opts) => checks.buildLiteracyCbmResultJson({ ...opts, banks: bankBox }).result;

async function readSession(rawObj, name = 'session.json') {
  const parsed = await reader.read(JSON.stringify(rawObj), { name });
  expect(parsed.ok, name + ': ' + parsed.why).toBe(true);
  expect(parsed.sessions).toHaveLength(1);
  return parsed.sessions[0];
}

function makeMazeJson({
  sid = 'mz-1',
  learner = 'CedarJay4',
  date = '2026-11-10',
  form = 'A',
  title = 'CBM-Maze Reading',
  items = [
    { word: 'habitat', correct: true },
    { word: 'erosion', correct: false, response: 'erasure' },
    { word: 'canopy', correct: false, response: 'canary' },
    { word: 'glacier', correct: false, response: 'glaze' },
    { word: 'valley', correct: true },
  ],
}) {
  const correct = items.filter((it) => it.correct).length;
  return {
    kind: 'alloflow-take-home-result',
    schemaVersion: 3,
    sessionId: sid,
    packet: { id: 'maze-g3', version: 'r1', form, mode: 'probe' },
    lessonId: 'maze-g3',
    revision: 'r1',
    lessonTitle: title,
    activityTitles: { maze_reading: 'Maze Reading' },
    learner,
    learnerName: learner,
    startedLocal: `${date}T09:00:00-05:00`,
    finishedLocal: `${date}T09:03:00-05:00`,
    durationMs: 180000,
    score: {
      measure: 'maze_correct_3m',
      score: correct,
      scoreUnit: 'items_correct',
      itemsCorrect: correct,
      itemsAttempted: items.length,
      timeLimitS: 180,
      elapsedS: 180,
      hiddenS: 0,
      completion: 'time',
      prorated: false,
      scoringVersion: 1,
      formVersion: '1',
      attempt: 1,
      flags: [],
      tools: [],
    },
    items: items.map((it, idx) => ({
      n: idx + 1,
      itemId: 'maze-' + idx,
      activity: 'maze_reading',
      word: it.word,
      target: it.word,
      responses: [it.correct ? it.word : (it.response || 'wrong')],
      attempts: 1,
      firstTry: !!it.correct,
      correct: !!it.correct,
      done: true,
      ms: 4000,
      supports: {},
      practice: null,
      flag: '',
    })),
  };
}

function openResultsPage() {
  const dom = new JSDOM(read('packets-results.html'), {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    url: 'https://packets.test/packets-results.html',
  });
  doms.push(dom);
  const w = dom.window;
  const d = w.document;
  const redirects = [];
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  Object.defineProperty(w.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
  w.HTMLElement.prototype.scrollIntoView = function () {};
  for (const script of d.querySelectorAll('script[src]')) {
    w.eval(read(script.getAttribute('src')));
  }
  // Exercise redirectDraft directly in JSDOM where window.open tab handoff cannot open a real browser tab.
  w.AlloPacketHandoff.followup = null;
  w.AlloPacketHandoff.redirectDraft = (draft, href, openNewTab) => {
    const clean = handoff.sanitizeDraft(draft);
    if (!clean) return Promise.reject(new Error('Invalid draft payload.'));
    redirects.push({ draft: clean, href, openNewTab });
    return Promise.resolve(true);
  };
  return { w, d, redirects };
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

describe('Wave 57: Closed-Loop Follow-Up Routing for Literacy CBM, CBM-Maze & Audio Companion', () => {
  it('routes Literacy CBM NWF (cbm_nwf_cls and nwf) with errors or low CLS to packets-make.html with blending/mapping hint', async () => {
    // Low accuracy (76%) + 8 errors -> recommends 'mapping' activity hint
    const nwfRaw = makeCbm({
      kind: 'NWF',
      grade: '1',
      form: 'A',
      learner: 'PineWren2',
      examiner: 'Ms. Rivera',
      date: '2026-11-12',
      attempted: 34,
      errors: 8,
      elapsedS: 60,
    });
    const nwfSession = await readSession(nwfRaw, 'nwf-g1-a.json');
    const model = reader.addUp([nwfSession], {});
    const analysis = followup.analyzeFollowup({ scope: 'student', learner: model.learners[0] }, { reader });

    expect(analysis.hasAny).toBe(true);
    const spec = analysis.targets.cbm_nwf;
    expect(spec).toBeTruthy();
    expect(spec.href).toBe('packets-make.html');
    expect(spec.activityHint).toBe('mapping');
    expect(spec.activities).toEqual(['mapping', 'blending']);
    expect(spec.studentCodes).toEqual(['PineWren2']);
    expect(spec.focusSummary).toContain('CVC Blending / Sound Mapping');
    expect(spec.focusSummary).toContain('26 CLS/min');
    expect(spec.focusSummary).toContain('76% accuracy');

    const cleanDraft = handoff.sanitizeDraft(spec.draft);
    expect(cleanDraft).toMatchObject({
      kind: 'cbm_nwf',
      activityHint: 'mapping',
      activities: ['mapping', 'blending'],
      studentCodes: ['PineWren2'],
    });

    // Short measure alias 'nwf' with below-target CLS and 0 errors -> recommends 'blending' hint
    const nwfAlias = await readSession({
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'nwf-alias-1',
      packet: { id: 'nwf-g1', version: 'r1', form: 'B', mode: 'probe' },
      lessonTitle: 'NWF Form B',
      learner: 'MapleFinch3',
      startedLocal: '2026-11-14T09:00:00-05:00',
      finishedLocal: '2026-11-14T09:01:00-05:00',
      durationMs: 60000,
      score: { measure: 'nwf', score: 38, scoreUnit: 'cls_per_min', timeLimitS: 60, elapsedS: 60, completion: 'complete', attempt: 1, flags: [] },
      items: [{ n: 1, itemId: 'nwf-1', activity: 'nwf', word: 'NWF Form B', target: '150', responses: ['38 CLS/min'], attempts: 1, firstTry: true, correct: true, done: true, ms: 60000 }],
    }, 'nwf-alias.json');
    const aliasAnalysis = followup.analyzeFollowup({ scope: 'student', learner: reader.addUp([nwfAlias], {}).learners[0] }, { reader });
    expect(aliasAnalysis.targets.cbm_nwf).toBeTruthy();
    expect(aliasAnalysis.targets.cbm_nwf.activityHint).toBe('blending');
    expect(aliasAnalysis.targets.cbm_nwf.href).toBe('packets-make.html');

    // Strong NWF (68 CLS/min, 0 errors, 100% accuracy) does NOT emit follow-up card
    const nwfStrong = await readSession(makeCbm({
      kind: 'NWF',
      grade: '1',
      form: 'A',
      learner: 'SwiftHawk1',
      date: '2026-11-14',
      attempted: 68,
      errors: 0,
      elapsedS: 60,
    }), 'nwf-strong.json');
    const strongAnalysis = followup.analyzeFollowup({ scope: 'student', learner: reader.addUp([nwfStrong], {}).learners[0] }, { reader });
    expect(strongAnalysis.targets.cbm_nwf).toBeNull();
  });

  it('routes Literacy CBM LNF (cbm_lnf_lpm / lnf) and RAN (cbm_ran_sec / ran) to packets-symbol-runner.html with student codes and pace/accuracy summary', async () => {
    const lnfRaw = makeCbm({
      kind: 'LNF',
      grade: 'K',
      form: 'A',
      learner: 'BirchOwl1',
      date: '2026-11-12',
      attempted: 36,
      errors: 4,
      elapsedS: 60,
    });
    const ranRaw = makeCbm({
      kind: 'RAN',
      grade: '1',
      form: 'A',
      learner: 'RiverFox2',
      date: '2026-11-12',
      attempted: 50,
      errors: 2,
      elapsedS: 58,
    });

    const lnfSession = await readSession(lnfRaw, 'lnf.json');
    const ranSession = await readSession(ranRaw, 'ran.json');

    // Individual LNF
    const lnfOnly = followup.analyzeFollowup({ scope: 'student', learner: reader.addUp([lnfSession], {}).learners[0] }, { reader });
    expect(lnfOnly.targets.cbm_lnf_ran).toBeTruthy();
    expect(lnfOnly.targets.cbm_lnf_ran.href).toBe('packets-symbol-runner.html');
    expect(lnfOnly.targets.cbm_lnf_ran.measures).toEqual(['lnf']);
    expect(lnfOnly.targets.cbm_lnf_ran.paceSummary).toContain('32 LPM');
    expect(lnfOnly.targets.cbm_lnf_ran.paceSummary).toContain('89% accuracy');
    expect(lnfOnly.targets.cbm_lnf_ran.draft.studentCodes).toEqual(['BirchOwl1']);

    // Individual RAN
    const ranOnly = followup.analyzeFollowup({ scope: 'student', learner: reader.addUp([ranSession], {}).learners[0] }, { reader });
    expect(ranOnly.targets.cbm_lnf_ran).toBeTruthy();
    expect(ranOnly.targets.cbm_lnf_ran.href).toBe('packets-symbol-runner.html');
    expect(ranOnly.targets.cbm_lnf_ran.measures).toEqual(['ran']);
    expect(ranOnly.targets.cbm_lnf_ran.paceSummary).toContain('58 s');
    expect(ranOnly.targets.cbm_lnf_ran.draft.studentCodes).toEqual(['RiverFox2']);

    // Combined group LNF + RAN
    const groupModel = reader.addUp([lnfSession, ranSession], {});
    const groupAnalysis = followup.analyzeFollowup({ scope: 'group', learners: groupModel.learners }, { reader });
    const combined = groupAnalysis.targets.cbm_lnf_ran;
    expect(combined).toBeTruthy();
    expect(combined.href).toBe('packets-symbol-runner.html');
    expect(combined.measures).toEqual(['lnf', 'ran']);
    expect(combined.studentCodes).toEqual(['BirchOwl1', 'RiverFox2']);
    expect(combined.paceSummary).toContain('LNF');
    expect(combined.paceSummary).toContain('RAN');
    const cleanDraft = handoff.sanitizeDraft(combined.draft);
    expect(cleanDraft).toMatchObject({
      kind: 'cbm_lnf_ran',
      measures: ['lnf', 'ran'],
      studentCodes: ['BirchOwl1', 'RiverFox2'],
    });
  });

  it('routes Literacy CBM ORF (cbm_orf_wcpm / orf) to packets-read-along.html with WCPM/accuracy summary and top miscue pattern', async () => {
    const orfRaw = makeCbm({
      kind: 'ORF',
      grade: '3-5',
      form: 'A',
      learner: 'GoldFinch5',
      examiner: 'Ms. Rivera',
      date: '2026-11-15',
      attempted: 78,
      substitutions: 5,
      omissions: 2,
      insertions: 1,
      selfCorrections: 2,
      told: 1,
      elapsedS: 60,
    });
    const orfSession = await readSession(orfRaw, 'orf-g3-a.json');
    const model = reader.addUp([orfSession], {});
    const analysis = followup.analyzeFollowup({ scope: 'student', learner: model.learners[0] }, { reader });

    const spec = analysis.targets.cbm_orf;
    expect(spec).toBeTruthy();
    expect(spec.href).toBe('packets-read-along.html');
    expect(spec.studentCodes).toEqual(['GoldFinch5']);
    expect(spec.wcpmSummary).toContain('69 WCPM');
    expect(spec.wcpmSummary).toContain('88% accuracy');
    expect(spec.topMiscuePattern).toBe('Substitutions (5)');
    expect(spec.miscues).toMatchObject({ substitutions: 5, omissions: 2, insertions: 1, selfCorrections: 2, told3s: 1 });

    const cleanDraft = handoff.sanitizeDraft(spec.draft);
    expect(cleanDraft).toMatchObject({
      kind: 'cbm_orf',
      activityHint: 'repeated_reading',
      studentCodes: ['GoldFinch5'],
      topMiscuePattern: 'Substitutions (5)',
    });
  });

  it('routes CBM-Maze to packets-maze.html in Practice mode recommending the deterministic next parallel form (A->B, ..., D->E, Z->AA, DD->A, unknown->B)', async () => {
    expect(followup.nextMazeParallelForm('A')).toBe('D');
    expect(followup.nextMazeParallelForm('Form B')).toBe('D');
    expect(followup.nextMazeParallelForm('C')).toBe('D');
    expect(followup.nextMazeParallelForm('D')).toBe('E');
    expect(followup.nextMazeParallelForm('Form Z')).toBe('AA');
    expect(followup.nextMazeParallelForm('Form DD')).toBe('D');
    expect(followup.nextMazeParallelForm('')).toBe('D');
    expect(followup.nextMazeParallelForm('custom')).toBe('D');

    // Case 1: Form A -> recommends Form B (and preserves Vocabulary follow-up from missed Maze content words!)
    const mazeA = await readSession(makeMazeJson({ sid: 'mz-a', learner: 'CedarJay4', date: '2026-11-05', form: 'A' }), 'maze-a.json');
    const anaA = followup.analyzeFollowup({ scope: 'student', learner: reader.addUp([mazeA], {}).learners[0] }, { reader });
    expect(anaA.targets.cbm_maze).toBeTruthy();
    expect(anaA.targets.cbm_maze.href).toBe('packets-maze.html');
    expect(anaA.targets.cbm_maze.mode).toBe('probe');
    expect(anaA.targets.cbm_maze.lastForm).toBe('A');
    expect(anaA.targets.cbm_maze.recommendedForm).toBe('D');
    expect(anaA.targets.cbm_maze.ceilingFlagged).toBe(true);
    expect(anaA.targets.cbm_maze.draft).toMatchObject({
      kind: 'cbm_maze',
      mode: 'probe',
      lastForm: 'A',
      recommendedForm: 'D',
      form: 'Form D',
    });
    expect(handoff.sanitizeDraft(anaA.targets.cbm_maze.draft).recommendedForm).toBe('D');
    // Existing Maze -> Vocabulary handoff stays intact
    expect(anaA.targets.vocab).toBeTruthy();
    expect(anaA.targets.vocab.fromMaze).toBe(true);
    expect(anaA.targets.vocab.missedItems).toEqual(['canopy', 'erosion', 'glacier']);

    // Case 2: Most recent session is Form D -> recommends Form E; Form DD wraps cleanly to Form A (never repeats!)
    const mazeD = await readSession(makeMazeJson({ sid: 'mz-d', learner: 'CedarJay4', date: '2026-11-18', form: 'D' }), 'maze-d.json');
    const anaD = followup.analyzeFollowup({ scope: 'student', learner: reader.addUp([mazeA, mazeD], {}).learners[0] }, { reader });
    expect(anaD.targets.cbm_maze.lastForm).toBe('D');
    expect(anaD.targets.cbm_maze.recommendedForm).toBe('E');
    expect(anaD.targets.cbm_maze.draft.form).toBe('Form E');

    const mazeDD = await readSession(makeMazeJson({ sid: 'mz-dd', learner: 'CedarJay4', date: '2026-11-25', form: 'DD' }), 'maze-dd.json');
    const anaDD = followup.analyzeFollowup({ scope: 'student', learner: reader.addUp([mazeA, mazeD, mazeDD], {}).learners[0] }, { reader });
    expect(anaDD.targets.cbm_maze.lastForm).toBe('DD');
    expect(anaDD.targets.cbm_maze.recommendedForm).toBe('D');
    expect(anaDD.targets.cbm_maze.draft.form).toBe('Form D');

    // Case 3: Unknown/custom form -> recommends Form D (first weekly monitoring form)
    const mazeUnknown = await readSession(makeMazeJson({ sid: 'mz-u', learner: 'OakLeaf9', date: '2026-11-19', form: 'custom', title: 'Teacher Passage' }), 'maze-u.json');
    const anaU = followup.analyzeFollowup({ scope: 'student', learner: reader.addUp([mazeUnknown], {}).learners[0] }, { reader });
    expect(anaU.targets.cbm_maze.lastForm).toBe('unknown');
    expect(anaU.targets.cbm_maze.recommendedForm).toBe('D');
  });

  it('routes Audio Companion missed phonological words (and activity hint) into packets-make.html reusing the Word Sounds draft contract', async () => {
    // 1) Real Audio Companion export from packets-print-cards.js
    const plan = cards.buildWordSoundsAudioPlan({
      title: 'CTOPP Blending & Isolation',
      words: ['ship', 'chat', 'thin', 'cat', 'dog'],
      activities: ['blending', 'isolation'],
    });
    const audioRaw = cards.buildAudioResultsJson(plan, {
      studentName: 'SilverJay4',
      examiner: 'Dr. Patel',
      startedAt: Date.parse('2026-11-26T15:00:00Z'),
      finishedAt: Date.parse('2026-11-26T15:02:00Z'),
      items: {
        '0': { score: 0, repeats: 0 }, // ship (blending) missed
        '1': { score: 0, repeats: 0 }, // chat (blending) missed
        '2': { score: 1, repeats: 0 }, // thin mastered
        '3': { score: 1, repeats: 0 }, // cat mastered
        '4': { score: 1, repeats: 0 }, // dog mastered
        '5': { score: 0, repeats: 0 }, // ship (isolation) missed
        '6': { score: 1, repeats: 0 }, // chat mastered in isolation
        '7': { score: 1, repeats: 0 },
        '8': { score: 1, repeats: 0 },
        '9': { score: 1, repeats: 0 },
      },
    }, { mode: 'probe', slow: true });

    const audioSession = await readSession(audioRaw, 'ctopp-audio.json');
    expect(audioSession.measure).toBe('audio_companion');
    const analysis = followup.analyzeFollowup({ scope: 'student', learner: reader.addUp([audioSession], {}).learners[0] }, { reader });

    const ws = analysis.targets.word_sounds;
    expect(ws).toBeTruthy();
    expect(ws.href).toBe('packets-make.html');
    expect(ws.fromAudioCompanion).toBe(true);
    expect(ws.missedItems).toEqual(['ship', 'chat']);
    expect(ws.reviewItems.length).toBeGreaterThanOrEqual(2);
    expect(ws.activityHint).toBe('blending');
    expect(ws.activities).toContain('blending');

    // Exact Word Sounds draft contract passes packets_handoff.sanitizeDraft
    const cleanWs = handoff.sanitizeDraft(ws.draft);
    expect(cleanWs).toMatchObject({
      kind: 'word_sounds',
      activities: ['blending', 'isolation'],
    });
    expect(cleanWs.words).toContain('ship');
    expect(cleanWs.words).toContain('chat');

    // 2) Direct audio_companion item activity (e.g. elision/phoneme deletion) also maps cleanly
    const directAudio = await readSession({
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'ac-elision-1',
      packet: { id: 'audio-ctopp-elision', version: '1', form: 'Paper+Audio', mode: 'probe' },
      lessonTitle: 'CTOPP Elision Probe',
      learner: 'GreenOwl8',
      startedLocal: '2026-11-26T10:00:00-05:00',
      finishedLocal: '2026-11-26T10:02:00-05:00',
      durationMs: 120000,
      score: { measure: 'audio_companion', score: 2, scoreUnit: 'items_correct', itemsCorrect: 2, itemsAttempted: 4, completion: 'complete', attempt: 1, flags: [] },
      items: [
        { n: 1, itemId: 'ws-audio-1', activity: 'audio_companion', activityTitle: 'Elision', word: 'flame', target: 'lame', responses: ['fame'], attempts: 1, firstTry: false, correct: false, done: true },
        { n: 2, itemId: 'ws-audio-2', activity: 'audio_companion', activityTitle: 'Elision', word: 'brick', target: 'rick', responses: ['bick'], attempts: 1, firstTry: false, correct: false, done: true },
        { n: 3, itemId: 'ws-audio-3', activity: 'audio_companion', activityTitle: 'Elision', word: 'cat', target: 'at', responses: ['at'], attempts: 1, firstTry: true, correct: true, done: true },
        { n: 4, itemId: 'ws-audio-4', activity: 'audio_companion', activityTitle: 'Elision', word: 'sun', target: 'un', responses: ['un'], attempts: 1, firstTry: true, correct: true, done: true },
      ],
    }, 'ac-elision.json');
    const directAna = followup.analyzeFollowup({ scope: 'student', learner: reader.addUp([directAudio], {}).learners[0] }, { reader });
    expect(directAna.targets.word_sounds).toBeTruthy();
    expect(directAna.targets.word_sounds.fromAudioCompanion).toBe(true);
    expect(directAna.targets.word_sounds.missedItems).toEqual(['brick', 'flame']);
    expect(directAna.targets.word_sounds.activityHint).toBe('manipulation');
    expect(directAna.targets.word_sounds.draft.kind).toBe('word_sounds');
    expect(directAna.targets.word_sounds.draft.words).toContain('flame');
    expect(directAna.targets.word_sounds.draft.words).toContain('brick');
  });

  it('integrates all 5 new assessment types into MTSS Tier Follow-Up (buildTierFollowupSpecs) and RAN lower-is-better tiering', async () => {
    const sessions = [
      // Tier 1 strong students across ORF + RAN
      await readSession(makeCbm({ kind: 'ORF', grade: '3-5', form: 'A', learner: 'HighHawk1', date: '2026-11-10', attempted: 115, errors: 0, elapsedS: 60 }), 't1-orf.json'),
      await readSession(makeCbm({ kind: 'RAN', grade: '1', form: 'A', learner: 'HighHawk1', date: '2026-11-10', attempted: 50, errors: 0, elapsedS: 26 }), 't1-ran.json'),
      // Tier 2 student: moderate ORF (72 WCPM) + NWF + Maze Form B (75% acc)
      await readSession(makeCbm({ kind: 'ORF', grade: '3-5', form: 'A', learner: 'MidWren2', date: '2026-11-10', attempted: 76, substitutions: 4, elapsedS: 60 }), 't2-orf.json'),
      await readSession(makeCbm({ kind: 'NWF', grade: '1', form: 'A', learner: 'MidWren2', date: '2026-11-10', attempted: 42, errors: 4, elapsedS: 60 }), 't2-nwf.json'),
      await readSession(makeMazeJson({
        sid: 't2-mz',
        learner: 'MidWren2',
        date: '2026-11-10',
        form: 'B',
        items: [
          { word: 'habitat', correct: true },
          { word: 'erosion', correct: false, response: 'erasure' },
          { word: 'canopy', correct: true },
          { word: 'valley', correct: true },
        ],
      }), 't2-maze.json'),
      // Tier 3 student: slow RAN (78s) + low LNF (22 LPM) + Audio Companion misses
      await readSession(makeCbm({ kind: 'RAN', grade: '1', form: 'A', learner: 'LowFinch3', date: '2026-11-10', attempted: 50, errors: 4, elapsedS: 78 }), 't3-ran.json'),
      await readSession(makeCbm({ kind: 'LNF', grade: 'K', form: 'A', learner: 'LowFinch3', date: '2026-11-10', attempted: 26, errors: 4, elapsedS: 60 }), 't3-lnf.json'),
      await readSession({
        kind: 'alloflow-take-home-result',
        schemaVersion: 3,
        sessionId: 't3-ac',
        packet: { id: 'worksheet-audio-word-sounds-t3', version: '1', form: 'Paper+Audio', mode: 'probe' },
        lessonTitle: 'CTOPP Blending',
        learner: 'LowFinch3',
        startedLocal: '2026-11-10T10:00:00-05:00',
        finishedLocal: '2026-11-10T10:02:00-05:00',
        durationMs: 120000,
        score: { measure: 'audio_companion', score: 1, scoreUnit: 'items_correct', itemsCorrect: 1, itemsAttempted: 3, completion: 'complete', attempt: 1, flags: [] },
        items: [
          { n: 1, itemId: 'ws-audio-1', activity: 'blending', word: 'frog', target: 'frog', responses: ['fog'], attempts: 1, firstTry: false, correct: false, done: true },
          { n: 2, itemId: 'ws-audio-2', activity: 'blending', word: 'sled', target: 'sled', responses: ['sed'], attempts: 1, firstTry: false, correct: false, done: true },
          { n: 3, itemId: 'ws-audio-3', activity: 'blending', word: 'cat', target: 'cat', responses: ['cat'], attempts: 1, firstTry: true, correct: true, done: true },
        ],
      }, 't3-ac.json'),
    ];

    const model = reader.addUp(sessions, {});
    const triage = followup.buildMtssTriageExport(model, { reader, today: '2026-11-26' });

    // RAN dataset uses lower-is-better (higherBetter: false, tier3Cut > tier2Cut)
    const ranDs = triage.datasets.find((ds) => /Rapid Automatized Naming/i.test(ds.label));
    expect(ranDs).toBeTruthy();
    expect(ranDs.cutpoints.higherBetter).toBe(false);
    expect(ranDs.cutpoints.tier3Cut).toBeGreaterThan(ranDs.cutpoints.tier2Cut);

    const byCode = Object.fromEntries(triage.students.map((st) => [st.studentCode, st]));
    expect(byCode.HighHawk1.suggestedTier).toBe(1);
    expect(byCode.MidWren2.suggestedTier).toBe(2);
    expect(byCode.LowFinch3.suggestedTier).toBe(3);

    const tierSpecs = followup.buildTierFollowupSpecs(triage, model.learners, { reader });
    const t3Group = triage.suggestedGroups.find((g) => g.name.includes('Tier 3'));
    const t2Group = triage.suggestedGroups.find((g) => g.name.includes('Tier 2'));
    expect(t3Group).toBeTruthy();
    expect(t2Group).toBeTruthy();

    // Tier 3 specs include Audio Companion -> word_sounds and LNF/RAN -> cbm_lnf_ran
    const t3Targets = tierSpecs[t3Group.id].map((sp) => sp.target);
    expect(t3Targets).toContain('word_sounds');
    expect(t3Targets).toContain('cbm_lnf_ran');
    const t3LnfRan = tierSpecs[t3Group.id].find((sp) => sp.target === 'cbm_lnf_ran');
    expect(t3LnfRan.href).toBe('packets-symbol-runner.html');
    expect(t3LnfRan.draft.studentCodes).toEqual(['LowFinch3']);

    // Tier 2 specs include NWF -> cbm_nwf, ORF -> cbm_orf, and Maze Form B -> cbm_maze recommending Form C
    const t2Targets = tierSpecs[t2Group.id].map((sp) => sp.target);
    expect(t2Targets).toContain('cbm_nwf');
    expect(t2Targets).toContain('cbm_orf');
    expect(t2Targets).toContain('cbm_maze');
    const t2Maze = tierSpecs[t2Group.id].find((sp) => sp.target === 'cbm_maze');
    expect(t2Maze.href).toBe('packets-maze.html');
    expect(t2Maze.recommendedForm).toBe('D');
    expect(t2Maze.buttonLabel).toContain('Form D');
    expect(t2Maze.draft.studentCodes).toEqual(['MidWren2']);
  });

  it('renders all 5 new follow-up routes live via renderFollowupCard and packets-results.html click-to-launch bridge', async () => {
    const { w, d, redirects } = openResultsPage();
    const nwfRaw = makeCbm({ kind: 'NWF', grade: '1', form: 'A', learner: 'RiverWren9', date: '2026-11-12', attempted: 32, errors: 5, elapsedS: 60 });
    const lnfRaw = makeCbm({ kind: 'LNF', grade: 'K', form: 'A', learner: 'RiverWren9', date: '2026-11-12', attempted: 35, errors: 3, elapsedS: 60 });
    const orfRaw = makeCbm({ kind: 'ORF', grade: '3-5', form: 'A', learner: 'RiverWren9', date: '2026-11-12', attempted: 72, omissions: 4, elapsedS: 60 });
    const mazeRaw = makeMazeJson({ sid: 'live-mz-a', learner: 'RiverWren9', date: '2026-11-12', form: 'A' });
    const audioPlan = cards.buildWordSoundsAudioPlan({ title: 'Audio Probe', words: ['ship', 'cat', 'dog'], activities: ['blending'] });
    const audioRaw = cards.buildAudioResultsJson(audioPlan, {
      studentName: 'RiverWren9',
      items: { '0': { score: 0, repeats: 0 }, '1': { score: 1, repeats: 0 }, '2': { score: 1, repeats: 0 } },
    }, { mode: 'probe' });

    await uploadJsonFiles(w, d, [
      { name: 'nwf.json', data: nwfRaw },
      { name: 'lnf.json', data: lnfRaw },
      { name: 'orf.json', data: orfRaw },
      { name: 'maze.json', data: mazeRaw },
      { name: 'audio.json', data: audioRaw },
    ]);

    // Switch to Individual Student view
    const rad = d.querySelector('input[name="view"][value="learner"]');
    rad.checked = true;
    rad.dispatchEvent(new w.Event('change', { bubbles: true }));

    const card = d.getElementById('learner-followup-card');
    expect(card).not.toBeNull();
    expect(card.textContent).toContain('Nonsense Word Fluency (NWF)');
    expect(card.textContent).toContain('Letter Naming Fluency (LNF)');
    expect(card.textContent).toContain('Oral Reading Fluency (ORF)');
    expect(card.textContent).toContain('Omissions (4)');
    expect(card.textContent).toContain('Form D');

    const btns = [...card.querySelectorAll('button.followup-launch')];
    const targetIds = btns.map((b) => b.getAttribute('data-followup-target'));
    expect(targetIds).toEqual(['word_sounds', 'vocab', 'cbm_nwf', 'cbm_lnf_ran', 'cbm_orf', 'cbm_maze']);

    // Click every follow-up button and verify href + sanitized draft payload
    for (const btn of btns) {
      btn.click();
    }
    await new Promise((r) => setTimeout(r, 25));
    expect(redirects).toHaveLength(6);
    const byKind = Object.fromEntries(redirects.map((r) => [r.draft.kind, r]));
    expect(byKind.word_sounds.href).toBe('packets-make.html');
    expect(byKind.word_sounds.draft.words).toContain('ship');
    expect(byKind.cbm_nwf.href).toBe('packets-make.html');
    expect(byKind.cbm_nwf.draft.studentCodes).toEqual(['RiverWren9']);
    expect(byKind.cbm_lnf_ran.href).toBe('packets-symbol-runner.html');
    expect(byKind.cbm_orf.href).toBe('packets-read-along.html');
    expect(byKind.cbm_orf.draft.topMiscuePattern).toBe('Omissions (4)');
    expect(byKind.cbm_maze.href).toBe('packets-maze.html');
    expect(byKind.cbm_maze.draft.mode).toBe('probe');
    expect(byKind.cbm_maze.draft.recommendedForm).toBe('D');

    // Quick-links section also links to all makers cleanly
    const quickHrefs = [...d.querySelectorAll('#learner-body .next-practice a.nav-new-tab')].map((a) => a.getAttribute('href'));
    expect(quickHrefs).toContain('packets-read-along.html');
    expect(quickHrefs).toContain('packets-maze.html');
    expect(quickHrefs).toContain('packets-symbol-runner.html');
  });

  it('keeps packets_followup.js and packets-results.js free of raw URLs, innerHTML, British spelling, and judging copy', () => {
    for (const file of ['packets_followup.js', 'packets-results.js']) {
      const text = read(file);
      expect(text.match(URL_RE) || [], file + ' raw URLs').toEqual([]);
      expect(BRITISH.exec(text), file + ' British spelling').toBeNull();
      expect(JUDGING.exec(text), file + ' judging copy').toBeNull();
      expect(text, file + ' no benchmark').not.toMatch(/benchmark/i);
      expect(text, file + ' no innerHTML').not.toMatch(/\b(?:innerHTML|outerHTML|insertAdjacentHTML|document\.write)\b/);
    }
  });
});
