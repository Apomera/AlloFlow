// 2026-12-09 (owner): RAN timing. A RAN check runs to the end of the grid (seconds) or stops at a set time
// (items named correctly per minute, kept apart from the seconds scores).
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const PC = require(path.join(ROOT, 'packet_check_builder.js'));
const RR = require(path.join(ROOT, 'packets_results_reader.js'));

const bankWindow = { window: {} };
vm.runInNewContext(read('psychometric_literacy_probes.js'), bankWindow, { filename: 'psychometric_literacy_probes.js' });
const banks = { RAN_PROBE_BANKS: bankWindow.window.RAN_PROBE_BANKS };
const items = PC.getLiteracyCbmFormData({ kind: 'RAN', grade: 'K', form: 'A', banks }).items;
const score = (o) => PC.scoreLiteracyCbmTapState({ kind: 'RAN', items, missedMap: {}, ...o });
const result = (o) => PC.buildLiteracyCbmResultJson({ kind: 'RAN', grade: 'K', form: 'A', banks, learner: 'Kit', errors: 0, ...o });

function openPage() {
  const dom = new JSDOM(read('packets-literacy-cbm.html'), { url: 'https://packets.test/packets-literacy-cbm.html', runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window, d = w.document;
  const timers = new Map();
  let next = 1;
  w.setInterval = (fn) => { timers.set(next, fn); return next++; };
  w.clearInterval = (id) => { timers.delete(id); };
  for (const s of d.querySelectorAll('script[src]')) w.eval(read(s.getAttribute('src')));
  const pick = (id, value) => { const n = d.getElementById(id); n.value = value; n.dispatchEvent(new w.Event('change', { bubbles: true })); };
  return { w, d, pick, tick: (n) => { for (let i = 0; i < n; i++) Array.from(timers.values()).forEach((fn) => fn()); }, text: (id) => d.getElementById(id).textContent };
}

describe('RAN timing: the score', () => {
  it('a finished grid is scored in seconds, with or without a stop time', () => {
    expect(score({ elapsedSec: 48 })).toMatchObject({ rate: 48, unit: 'seconds' });
    expect(score({ elapsedSec: 52, stopAtS: 60 })).toMatchObject({ rate: 52, unit: 'seconds', stoppedEarly: false });
    expect(score({ elapsedSec: 60, stopAtS: 60, lastAttemptedIndex: 49 })).toMatchObject({ rate: 60, unit: 'seconds', stoppedEarly: false });
  });

  it('a grid the clock stopped is items named correctly per minute', () => {
    expect(score({ elapsedSec: 60, stopAtS: 60, lastAttemptedIndex: 29, missedMap: { 3: true } })).toMatchObject({ rate: 29, unit: 'items_per_min', stoppedEarly: true });
    expect(score({ elapsedSec: 120, stopAtS: 120, lastAttemptedIndex: 39 })).toMatchObject({ rate: 20, unit: 'items_per_min' });
  });

  it('a grid the student gave up on is no seconds score: it would look fast', async () => {
    expect(score({ elapsedSec: 40, lastAttemptedIndex: 29 })).toMatchObject({ rate: null, noScoreReason: 'stopped_early' });
    expect(score({ elapsedSec: 40, lastAttemptedIndex: 29, stopAtS: 60 })).toMatchObject({ rate: null, noScoreReason: 'stopped_early' });
    const f = result({ attempted: 30, errors: 2, elapsedS: 40, date: '2026-12-09' });
    expect(f.summary).toMatchObject({ score: null, noScoreReason: 'stopped_early', correct: 28 });
    const back = (await RR.read(f.json, { name: f.filename })).sessions[0];
    expect([back.integrity, back.measure, back.value, back.score.noScore]).toEqual(['ok', 'cbm_ran_sec', null, 'stopped_early']);
    expect(back.items[0].responses.join('')).toBe('28 items named correctly');
  });

  it('a score at the stop time is not said to be no score', async () => {
    const f = result({ attempted: 30, elapsedS: 60, stopAtS: 60, date: '2026-12-09' });
    const back = (await RR.read(f.json, { name: f.filename })).sessions[0];
    expect(back.value).toBe(30);
    expect(back.flags).toContain('ran_set_time');
    expect(back.flags).not.toContain('stopped_early');
    expect(read('packets-results.js')).toContain("ran_set_time: 'the clock stopped before the end of the grid, so the score is items named correctly per minute'");
  });

  it('stopped by the clock with no last item marked is no score, never a finished grid', () => {
    expect(score({ elapsedSec: 60, stopAtS: 60 })).toMatchObject({ rate: null, noScoreReason: 'needs_last_item', attempted: 0 });
    expect(() => result({ attempted: 0, elapsedS: 60, stopAtS: 60 })).toThrow('Tap the last item the student named to score RAN.');
  });

  it('Add up results keeps the two kinds of score in two series', async () => {
    const files = [
      result({ attempted: 50, elapsedS: 47, stopAtS: 60, date: '2026-12-08' }),
      result({ attempted: 30, elapsedS: 60, stopAtS: 60, date: '2026-12-09' }),
    ];
    const sessions = [];
    for (const f of files) {
      const back = await RR.read(f.json, { name: f.filename });
      expect(back.sessions).toHaveLength(1);
      expect(back.sessions[0].integrity).toBe('ok');
      sessions.push(...back.sessions);
    }
    expect(sessions.map((s) => s.measure)).toEqual(['cbm_ran_sec', 'cbm_ran_ipm']);
    expect(sessions.map((s) => s.value)).toEqual([47, 30]);
    const model = RR.addUp(sessions);
    const series = RR.learnerSeries(model.learners[0], model).filter((s) => /cbm_ran/.test(s.key));
    expect(series).toHaveLength(2);
  });
});

describe('RAN timing: the page', () => {
  it('asks only for RAN, and starts as the standard', () => {
    const p = openPage();
    const sel = p.d.getElementById('f-lit-ran-stop');
    expect(sel.hidden).toBe(true);
    p.pick('f-lit-kind', 'RAN');
    expect(sel.hidden).toBe(false);
    expect(sel.value).toBe('');
    p.pick('f-lit-kind', 'ORF');
    expect(sel.hidden).toBe(true);
    p.w.close();
  });

  it('stops the stopwatch at 1 minute, asks for the last item, then scores it', () => {
    const p = openPage();
    p.pick('f-lit-kind', 'RAN');
    p.pick('f-lit-ran-stop', '60');
    expect(p.text('lit-cbm-timer-display')).toBe('00:00');
    p.d.getElementById('lit-cbm-timer-start').click();
    p.tick(75);
    expect(p.text('lit-cbm-timer-display')).toBe('01:00');
    expect(p.d.getElementById('lit-cbm-timer-display').getAttribute('data-timer-state')).toBe('done');
    expect(p.text('lit-cbm-timer-alert')).toContain('Tap the last item the student named.');
    expect(p.text('lit-cbm-live-summary')).toContain('No score yet (tap the last item the student named)');
    expect(p.text('lit-cbm-score-preview')).toBe('Tap the last item the student named to score RAN.');
    p.d.querySelectorAll('#lit-cbm-live-grid button[data-lit-idx]')[29].click();
    expect(p.text('lit-cbm-live-summary')).toContain('30 items per minute (stopped early)');
    expect(p.text('lit-cbm-score-preview')).toContain('30 items per minute (stopped early)');
    p.w.close();
  });

  it('says why there is no score when the student gives up', () => {
    const p = openPage();
    p.pick('f-lit-kind', 'RAN');
    p.d.getElementById('lit-cbm-timer-start').click();
    p.tick(40);
    p.d.getElementById('lit-cbm-timer-pause').click();
    p.d.querySelectorAll('#lit-cbm-live-grid button[data-lit-idx]')[29].dispatchEvent(new p.w.MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
    expect(p.text('lit-cbm-live-summary')).toContain('No score (the grid was not finished)');
    expect(p.text('lit-cbm-score-preview')).toContain('No score (the grid was not finished)');
    p.w.close();
  });

  it('with no stop time the stopwatch keeps going', () => {
    const p = openPage();
    p.pick('f-lit-kind', 'RAN');
    p.d.getElementById('lit-cbm-timer-start').click();
    p.tick(130);
    expect(p.text('lit-cbm-timer-display')).toBe('02:10');
    expect(p.text('lit-cbm-live-summary')).toContain('130 seconds');
    p.w.close();
  });
});

describe('RAN timing: the printed sheet', () => {
  it('says when to stop, only when a stop time was picked', () => {
    expect(PC.buildLiteracyCbmExaminerHtml('RAN', 'K-A', { banks, stopAtS: 120 }).html).toContain('stop at 2 minutes if not done');
    expect(PC.buildLiteracyCbmExaminerHtml('RAN', 'K-A', { banks }).html).not.toContain('if not done');
    expect(PC.buildLiteracyCbmExaminerHtml('ORF', '1-A', { banks: { ORF_SCREENING_PASSAGES: require(path.join(ROOT, 'psychometric_probes.js')).ORF_SCREENING_PASSAGES }, stopAtS: 120 }).html).not.toContain('if not done');
  });
});
