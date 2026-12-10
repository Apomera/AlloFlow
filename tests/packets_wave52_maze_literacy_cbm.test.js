import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

require(path.join(ROOT, 'word_sounds_take_home_loader.js'));
const TH = globalThis.AlloWordSoundsTakeHome;
const MZ = require(path.join(ROOT, 'packet_maze_builder.js'));
const PC = require(path.join(ROOT, 'packet_check_builder.js'));
const V = require(path.join(ROOT, 'packets_verify_core.js'));
const RR = require(path.join(ROOT, 'packets_results_reader.js'));
const SB = require(path.join(ROOT, 'packets_station_bilingual.js'));

function loadLiteracyBanks() {
  const ctx = { window: {} };
  vm.runInNewContext(read('psychometric_literacy_probes.js'), ctx, { filename: 'psychometric_literacy_probes.js' });
  const probesMod = require(path.join(ROOT, 'psychometric_probes.js'));
  return {
    NWF_PROBE_BANKS: ctx.window.NWF_PROBE_BANKS,
    LNF_PROBE_BANKS: ctx.window.LNF_PROBE_BANKS,
    RAN_PROBE_BANKS: ctx.window.RAN_PROBE_BANKS,
    ORF_SCREENING_PASSAGES: probesMod.ORF_SCREENING_PASSAGES,
  };
}

describe('Wave 52 — CBM-Maze Form D, 3-Consecutive-Error Ceiling, Early-Finish Proration & Paper Parity', () => {
  it('provides parallel passages across all 5 bands (150 total, Forms A-DD) that build verified Check & Practice packets', async () => {
    const bands = MZ.benchmarkBands();
    // 2026-11-28: expanded to 5 bands x 30 forms (A-DD) including hilo-6-12 easier reading band.
    expect(bands.map((b) => b.bandKey)).toEqual(['2-3', '4-5', '6-8', '9-12', 'hilo-6-12']);
    expect(MZ.passages()).toHaveLength(150);

    const gradeInTitle = /\b(?:kindergarten|grade\s*\d|g[k1-9]|grades?\s*\d)/i;
    for (const band of bands) {
      expect(band.forms).toHaveLength(30);
      expect(band.forms[0].form).toBe('A');
      expect(band.forms[band.forms.length - 1].form).toBe('DD');
      const counts = [];
      for (const p of band.forms) {
        counts.push(MZ.generateMaze(p.passage, { everyN: p.everyN }).items.length);
      }
      expect(Math.max(...counts) - Math.min(...counts), band.bandKey).toBeLessThanOrEqual(6);

      const formD = band.forms.find((f) => f.form === 'D');
      expect(formD).toBeTruthy();
      expect(formD.title).not.toMatch(gradeInTitle);

      // Check mode packet with optional discontinueAfter3Errors flag
      const builtCheck = MZ.buildMazePacket({
        title: formD.title,
        passage: formD.passage,
        everyN: formD.everyN,
        mode: 'probe',
        form: formD.form,
        discontinueAfter3Errors: true,
        loader: TH,
      });
      expect(builtCheck.lesson.lessonId).toBe(band.canonicalId);
      expect(builtCheck.lesson.form).toBe('D');
      expect(builtCheck.lesson.check.grade).toBe(band.bandKey);
      expect(builtCheck.lesson.check.discontinueAfter3Errors).toBe(true);
      expect(builtCheck.itemCount).toBeGreaterThanOrEqual(18);

      const checkRep = await V.verifyPacket(builtCheck.html);
      expect(checkRep.ok, formD.id + ' check').toBe(true);
      expect(checkRep.result, formD.id + ' check').toBe('closed');
      expect(checkRep.counts.look).toBe(0);
      expect(checkRep.counts.notExpected).toBe(0);

      // Reopen restores canonical Form D passage & discontinueAfter3Errors cleanly
      const reopened = MZ.readMazePacket(builtCheck.html, V);
      expect(reopened.ok).toBe(true);
      expect(reopened.passageId).toBe(formD.id);
      expect(reopened.discontinueAfter3Errors).toBe(true);
      expect(reopened.passage).toBe(formD.passage);

      // Practice mode packet
      const builtPractice = MZ.buildMazePacket({
        title: formD.title,
        passage: formD.passage,
        everyN: formD.everyN,
        mode: 'practice',
        loader: TH,
      });
      const practiceRep = await V.verifyPacket(builtPractice.html);
      expect(practiceRep.ok, formD.id + ' practice').toBe(true);
      expect(practiceRep.result, formD.id + ' practice').toBe('closed');
      expect(practiceRep.counts.look).toBe(0);
      expect(practiceRep.counts.notExpected).toBe(0);
    }
  });

  it('detects 3-consecutive-error ceiling non-destructively and computes early-finish proration with 20s floor', () => {
    const makeItems = (pattern) => pattern.map((ok, i) => ({
      itemId: 'mz-' + (i + 1),
      practice: false,
      done: true,
      attempts: 1,
      correct: ok,
      flag: '',
    }));

    // 3 consecutive errors on blanks 3, 4, 5 -> ceilingItem === 5, raw net preserved (6 right - 3 wrong = 3)
    const ceilingRes = MZ.scoreMazeResult({
      items: makeItems([true, true, false, false, false, true, true, true, true]),
      score: { measure: 'maze_correct_3m', scoreUnit: 'items_correct', timeLimitS: 180, elapsedS: 180, completion: 'time' },
    }, { discontinueAfter3Errors: true });
    expect(ceilingRes.three_consecutive_errors).toBe(true);
    expect(ceilingRes.ceilingItem).toBe(5);
    expect(ceilingRes.ceilingItemIndex).toBe(4);
    expect(ceilingRes.ceilingItemId).toBe('mz-5');
    expect(ceilingRes.maxConsecutiveErrors).toBe(3);
    expect(ceilingRes.correct).toBe(6);
    expect(ceilingRes.incorrect).toBe(3);
    expect(ceilingRes.netScore).toBe(3);
    expect(ceilingRes.netBeforeCeiling).toBe(0);
    expect(ceilingRes.flags).toContain('three_consecutive_errors');
    expect(ceilingRes.prorated).toBe(false);

    // Non-consecutive errors (2 wrong, 1 right, 2 wrong) -> no 3-consecutive-error ceiling
    const noCeilingRes = MZ.scoreMazeResult({
      items: makeItems([false, false, true, false, false, true]),
      score: { measure: 'maze_correct_3m', scoreUnit: 'items_correct', timeLimitS: 180, elapsedS: 180, completion: 'time' },
    });
    expect(noCeilingRes.three_consecutive_errors).toBe(false);
    expect(noCeilingRes.ceilingItem).toBeNull();
    expect(noCeilingRes.maxConsecutiveErrors).toBe(2);
    expect(noCeilingRes.flags).not.toContain('three_consecutive_errors');

    // Early finish before 180s with elapsedS = 90s (>= 20s) -> prorated 3-minute net = 2x raw net
    const earlyRes = MZ.scoreMazeResult({
      items: makeItems(Array(20).fill(true).map((_, idx) => idx !== 0 && idx !== 5)), // 18 right, 2 wrong -> net 16
      score: { measure: 'maze_correct_3m', scoreUnit: 'items_correct', timeLimitS: 180, elapsedS: 90, completion: 'complete' },
    });
    expect(earlyRes.netScore).toBe(16);
    expect(earlyRes.prorated).toBe(true);
    expect(earlyRes.proratedNetScore).toBe(32);
    expect(earlyRes.proratedCorrect).toBe(36);
    expect(earlyRes.proratedRatePerMin).toBe(10.7);
    expect(earlyRes.flags).toContain('prorated_early_finish');

    // Too fast (< 20s floor): blocks proration and flags early_finish_too_fast
    const tooFastRes = MZ.scoreMazeResult({
      items: makeItems(Array(10).fill(true)),
      score: { measure: 'maze_correct_3m', scoreUnit: 'items_correct', timeLimitS: 180, elapsedS: 15, completion: 'complete' },
    });
    expect(tooFastRes.netScore).toBe(10);
    expect(tooFastRes.prorated).toBe(false);
    expect(tooFastRes.proratedNetScore).toBeNull();
    expect(tooFastRes.proratedBlockedReason).toBe('too_fast');
    expect(tooFastRes.flags).toContain('early_finish_too_fast');

    // Untimed accommodation: never prorates
    const untimedRes = MZ.scoreMazeResult({
      items: makeItems(Array(12).fill(true)),
      score: { measure: 'maze_correct_3m', scoreUnit: 'items_correct', timeLimitS: null, elapsedS: 90, untimed: true, completion: 'complete' },
    });
    expect(untimedRes.prorated).toBe(false);
    expect(untimedRes.proratedNetScore).toBeNull();
  });

  it('exposes Form D, 3-error ceiling toggle, and Form A-D / Letter-A4 paper parity in packets-maze.html', () => {
    const dom = new JSDOM(read('packets-maze.html'), {
      url: 'https://packets.test/packets-maze.html',
      runScripts: 'outside-only',
      pretendToBeVisual: true,
    });
    const w = dom.window;
    const d = w.document;
    w.AlloPacketMaze = MZ;
    w.AlloWordSoundsTakeHome = TH;
    w.AlloPacketStationBilingual = SB;
    w.AlloPacketVerify = V;
    w.URL.createObjectURL = () => 'blob:maze-wave52';
    w.URL.revokeObjectURL = () => {};
    w.eval(read('packets-maze.js'));
    if (d.readyState === 'loading') d.dispatchEvent(new w.Event('DOMContentLoaded'));

    // Opens cleanly on one readability band (30 passages) instead of dumping all 150 at once; clicking All shows all 150.
    expect(d.querySelectorAll('#passage-list .template-card')).toHaveLength(30);
    const allPill = Array.from(d.querySelectorAll('#passage-band-bar .band-pill')).find((b) => /All \(150\)/.test(b.textContent));
    expect(allPill).toBeTruthy();
    allPill.click();
    expect(d.querySelectorAll('#passage-list .template-card')).toHaveLength(150);
    const formDCard = d.querySelector('[data-passage-id="g4_5_night_owls"]');
    expect(formDCard).toBeTruthy();
    formDCard.click();
    expect(d.getElementById('f-form').value).toBe('D');

    const discCb = d.getElementById('f-discontinue-3');
    expect(discCb).toBeTruthy();
    discCb.checked = true;
    discCb.dispatchEvent(new w.Event('change', { bubbles: true }));

    d.getElementById('next-1').click();
    d.getElementById('next-2').click();

    expect(d.getElementById('summary-rows').textContent).toContain('3 consecutive errors');

    // Paper parity: Form D + A4 page size reflected cleanly on #paper-maze-sheet
    const pageSizeSel = d.getElementById('f-paper-page-size');
    const paperFormSel = d.getElementById('f-paper-form');
    const paperFormVals = [...paperFormSel.options].map((o) => o.value);
    expect(paperFormVals).toHaveLength(30);
    expect(paperFormVals.slice(0, 5)).toEqual(['Form A', 'Form B', 'Form C', 'Form D', 'Form E']);
    expect(paperFormVals.slice(-4)).toEqual(['Form AA', 'Form BB', 'Form CC', 'Form DD']);
    pageSizeSel.value = 'a4';
    pageSizeSel.dispatchEvent(new w.Event('change', { bubbles: true }));

    const sheet = d.getElementById('paper-maze-sheet');
    expect(sheet.getAttribute('data-page-size')).toBe('a4');
    expect(sheet.getAttribute('data-form')).toBe('Form D');
    expect(sheet.textContent).toContain('Form D');
    expect(sheet.textContent).toContain('A4');
    expect(sheet.textContent).toContain('3-in-a-row error point');
    expect(sheet.textContent).toContain('Early-finish proration');
    w.close();
  });

  it('keeps all 150 Maze starter passages long enough to prevent 3-minute ceilings, warns on short custom passages, and gives Symbol Runner 1-minute checks >= 100 cards', () => {
    // 2026-11-28: calibrated against Spichtig 95th-percentile 3-minute targets across all 5 bands (30 forms A-DD each).
    const minByBand = { '2-3': 51, '4-5': 57, '6-8': 67, '9-12': 79, 'hilo-6-12': 86 };
    for (const band of MZ.benchmarkBands()) {
      for (const p of band.forms) {
        const gen = MZ.generateMaze(p.passage, { everyN: p.everyN });
        expect(gen.stats.targetCount, p.id).toBeGreaterThanOrEqual(minByBand[band.bandKey]);
        expect(MZ.checkLengthRisk(gen.stats.targetCount, 180).short, p.id).toBe(false);
      }
    }
    expect(MZ.MAX_ITEMS).toBeGreaterThanOrEqual(120);
    expect(MZ.checkLengthRisk(22, 180).short).toBe(true);
    expect(MZ.checkLengthRisk(60, 180).short).toBe(false);

    // Live warning on packets-maze.html when a short custom passage is entered in timed Check mode
    const dom = new JSDOM(read('packets-maze.html'), {
      url: 'https://packets.test/packets-maze.html',
      runScripts: 'outside-only',
      pretendToBeVisual: true,
    });
    const w = dom.window;
    const d = w.document;
    w.AlloPacketMaze = MZ;
    w.AlloWordSoundsTakeHome = TH;
    w.AlloPacketStationBilingual = SB;
    w.AlloPacketVerify = V;
    w.eval(read('packets-maze.js'));
    if (d.readyState === 'loading') d.dispatchEvent(new w.Event('DOMContentLoaded'));
    // Default starter passage is long enough -> warning hidden
    expect(d.getElementById('passage-length-warn').hidden).toBe(true);
    // Short custom passage in timed 3-min check -> warning shown
    const ta = d.getElementById('f-passage');
    ta.value = 'First intact sentence opens the story. The small brown dog ran across the sunny park beside the quiet pond while children tossed red balls near the tall green trees.';
    ta.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(d.getElementById('passage-length-warn').hidden).toBe(false);
    expect(d.getElementById('passage-length-warn').textContent).toContain('Short for a 3-minute check');
    // Switching to untimed clears the timed-ceiling warning
    const untimed = d.getElementById('f-untimed');
    untimed.checked = true;
    untimed.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(d.getElementById('passage-length-warn').hidden).toBe(true);
    w.close();

    // Symbol Runner default 1-minute digital check generates >= 100 scored cards so fluent students do not finish early
    const SR = require(path.join(ROOT, 'packet_symbol_runner_builder.js'));
    const srPlan = SR.planSymbolRunner({ mode: 'letters_lower', packetMode: 'check', seed: 'anti-ceiling-1' });
    const scoredCards = srPlan.cards.filter((c) => !c.practice);
    expect(scoredCards.length).toBeGreaterThanOrEqual(100);
  });
});

describe('Wave 52 — Main App Fixed-Form Literacy CBM Examiner Sheets (NWF, LNF, RAN, ORF) & Results JSON Bridge', () => {
  const banks = loadLiteracyBanks();

  it('lists all 4 Literacy CBM fixed-form banks and renders monochrome Student + Examiner sheets with cumulative counts and miscue tallies', () => {
    const catalog = PC.listLiteracyCbmForms(banks);
    expect(catalog.NWF.available).toBe(true);
    expect(catalog.NWF.grades).toEqual(['K', '1']);
    expect(catalog.LNF.available).toBe(true);
    expect(catalog.LNF.grades).toEqual(['K']);
    expect(catalog.RAN.available).toBe(true);
    expect(catalog.RAN.grades).toEqual(['K', '1', '2']);
    expect(catalog.ORF.available).toBe(true);
    // 2026-12-01 (Wave 67): Added middle-school Grade 6-8 ORF Forms A, B, and C.
    expect(catalog.ORF.grades).toEqual(['K', '1', '2', '3-5', '6-8']);

    const cases = [
      { kind: 'NWF', formId: 'K-A', expectedMax: 150, expectedUnit: 'CLS/min', expectSample: 'sig' },
      // 2026-12-01 (Phase 1 NWF sanitization): Grade 1 Form B cleaned of offensive/real words; first clean pseudoword is 'fron'.
      { kind: 'NWF', formId: '1-B', expectedMax: 200, expectedUnit: 'CLS/min', expectSample: 'fron' },
      { kind: 'LNF', formId: 'K-C', expectedMax: 100, expectedUnit: 'LPM', expectSample: 'T' },
      { kind: 'RAN', formId: 'K-A', expectedMax: 50, expectedUnit: 'seconds', expectSample: 'fish' },
      { kind: 'RAN', formId: '2-B', expectedMax: 50, expectedUnit: 'seconds', expectSample: '7' },
      { kind: 'ORF', formId: 'K-C', expectedMax: 30, expectedUnit: 'WCPM', expectSample: 'bird' },
      { kind: 'ORF', formId: '2-A', expectedMax: 103, expectedUnit: 'WCPM', expectSample: 'Maya' },
      { kind: 'ORF', formId: '3-5-C', expectedMax: 170, expectedUnit: 'WCPM', expectSample: 'Mariana' },
    ];

    for (const c of cases) {
      const sheet = PC.buildLiteracyCbmExaminerHtml(c.kind, c.formId, { banks, pageSize: 'a4', learner: 'BlueJay4', examiner: 'Ms. Rivera' });
      expect(sheet.totalCount, c.kind + ' ' + c.formId).toBe(c.expectedMax);
      expect(sheet.unitLabel).toBe(c.expectedUnit);
      expect(sheet.html).toContain('size:A4 portrait');
      expect(sheet.html).toContain("script-src 'none'");
      expect(sheet.html).toContain("connect-src 'none'");
      expect(sheet.html).not.toMatch(/https?:\/\//i);

      const doc = new JSDOM(sheet.html).window.document;
      const student = doc.querySelector('[data-cbm-page="student"]');
      const examiner = doc.querySelector('[data-cbm-page="examiner"]');
      expect(student, c.kind + ' student page').toBeTruthy();
      expect(examiner, c.kind + ' examiner page').toBeTruthy();
      // 2026-12-09: Kindergarten RAN shows pictures, so the name is the picture's label.
      expect(student.textContent + [...student.querySelectorAll('svg')].map((n) => n.getAttribute('aria-label')).join(' ')).toContain(c.expectSample);
      expect(student.textContent).not.toMatch(/Grade\s*[K1-5]/i);

      // Examiner page carries line-by-line cumulative counts ending at exact totalCount
      const cums = [...examiner.querySelectorAll('.ex-cum')].map((td) => Number(td.textContent));
      expect(cums.length).toBeGreaterThanOrEqual(3);
      expect(cums[cums.length - 1]).toBe(c.expectedMax);
      for (let i = 1; i < cums.length; i++) {
        expect(cums[i]).toBeGreaterThan(cums[i - 1]);
      }

      // Running-record miscue tally boxes + 60s timer / hesitation cues
      // 2026-12-09: not on RAN, which is timed with a stopwatch and has no reading errors.
      for (const cue of ['60-second', '3-second hesitation', 'Substitutions', 'Omissions', 'Insertions', 'Self-Corrections']) {
        if (c.kind === 'RAN') expect(examiner.textContent).not.toContain(cue);
        else expect(examiner.textContent).toContain(cue);
      }

      if (c.kind === 'RAN') {
        expect(student.querySelector('.ran-practice')).toBeTruthy();
      }
      if (c.kind === 'ORF') {
        expect(examiner.querySelectorAll('.ex-comp li')).toHaveLength(3);
      }
    }
  });

  it('exports scored Literacy CBM JSON files that verify with integrity ok in packets_results_reader.js', async () => {
    const orfExport = PC.buildLiteracyCbmResultJson({
      kind: 'ORF',
      grade: '2',
      form: 'A',
      learner: 'CedarOwl9',
      examiner: 'Mr. Chen',
      attempted: 92,
      errors: 4,
      elapsedS: 60,
      substitutions: 2,
      omissions: 1,
      insertions: 0,
      selfCorrections: 3,
      told: 1,
      date: '2026-11-26',
      banks,
    });
    expect(orfExport.summary.score).toBe(88);
    expect(orfExport.summary.accuracyPct).toBe(96);

    const readBack = await RR.read(orfExport.json, { name: orfExport.filename });
    expect(readBack.ok).toBe(true);
    expect(readBack.sessions).toHaveLength(1);
    expect(readBack.sessions[0].integrity).toBe('ok');
    expect(readBack.sessions[0].learner).toBe('CedarOwl9');
    expect(readBack.sessions[0].examiner).toBe('Mr. Chen');
    expect(readBack.sessions[0].score.measure).toBe('cbm_orf_wcpm');
    expect(readBack.sessions[0].score.score).toBe(88);
    expect(readBack.sessions[0].score.unit).toBe('wcpm');

    // Early-finish proration for NWF (finished all 150 CLS in 45s with 5 errors -> round(145*60/45) = 193)
    const nwfEarly = PC.buildLiteracyCbmResultJson({
      kind: 'NWF',
      grade: 'K',
      form: 'B',
      learner: 'Finch2',
      attempted: 150,
      errors: 5,
      elapsedS: 45,
      banks,
    });
    expect(nwfEarly.summary.prorated).toBe(true);
    expect(nwfEarly.summary.score).toBe(193);
    const readNwf = await RR.read(nwfEarly.json, { name: nwfEarly.filename });
    expect(readNwf.ok).toBe(true);
    expect(readNwf.sessions[0].integrity).toBe('ok');
    expect(readNwf.sessions[0].score.score).toBe(193);
  });

  it('wires Literacy CBM Examiner Sheets download & JSON export cleanly in packets-check.html UI', async () => {
    const dom = new JSDOM(read('packets-check.html'), {
      url: 'https://packets.test/packets-check.html',
      runScripts: 'outside-only',
      pretendToBeVisual: true,
    });
    const w = dom.window;
    const d = w.document;
    const blobs = [];
    const downloads = [];
    w.Blob = class { constructor(parts, opts) { this.body = parts.join(''); this.type = opts && opts.type; this.size = Buffer.byteLength(this.body); } };
    w.URL.createObjectURL = (b) => { blobs.push(b); return 'blob:check-lit-' + blobs.length; };
    w.URL.revokeObjectURL = () => {};
    w.HTMLAnchorElement.prototype.click = function () { downloads.push({ name: this.getAttribute('download'), body: blobs[blobs.length - 1].body }); };

    for (const s of d.querySelectorAll('script[src]')) {
      w.eval(read(s.getAttribute('src')));
    }

    const fold = d.getElementById('literacy-cbm-sheets');
    expect(fold).toBeTruthy();
    expect(fold.hidden).toBe(false);

    // Switch to ORF Grade 2 Form A and download printable examiner sheet
    const kindSel = d.getElementById('f-lit-kind');
    kindSel.value = 'ORF';
    kindSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    const gradeSel = d.getElementById('f-lit-grade');
    gradeSel.value = '2';
    gradeSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(d.getElementById('lit-cbm-info').textContent).toContain('The Lost Kitten');

    d.getElementById('lit-cbm-download').click();
    expect(downloads.at(-1).name).toBe('cbm-orf-g2-A-examiner-sheet.html');
    expect(downloads.at(-1).body).toContain('The Lost Kitten');
    expect(downloads.at(-1).body).toContain('Cum. Words');

    // Enter paper scores and export Results JSON
    d.getElementById('f-lit-learner').value = 'Wren7';
    d.getElementById('f-lit-attempted').value = '80';
    d.getElementById('f-lit-errors').value = '3';
    d.getElementById('f-lit-seconds').value = '60';
    d.getElementById('f-lit-attempted').dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(d.getElementById('lit-cbm-score-preview').textContent).toContain('77 WCPM');

    d.getElementById('lit-cbm-export-json').click();
    expect(downloads.at(-1).name).toBe('cbm-orf-g2-A__wren7.json');
    const verified = await RR.read(downloads.at(-1).body, { name: downloads.at(-1).name });
    expect(verified.ok).toBe(true);
    expect(verified.sessions[0].integrity).toBe('ok');
    expect(verified.sessions[0].score.score).toBe(77);
    w.close();
  });
});
