import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const P = require('../packets_pilot.js');
const T = require('../packets_rti_study.js');
const header = 'code,cohort,fall,winter,spring\n';
const csv = (n, row) => header + Array.from({ length: n }, (_, i) => ['Q' + (100 + i), ...row(i)].join(',')).join('\n');
const year = 2026;

describe('District and RTI seasonal pilot evaluation', () => {
  it('pairs on each interval, counts a zero, omits missing checks, and matches independent effect-size calculations', () => {
    const r = P.fromCsv(csv(11, i => ['', i, i === 10 ? '' : i + 2, i + 4]), 'orf', year);
    expect(r.cells.map(c => c.n)).toEqual([10, 10, 11]);
    const c = r.cells[0];
    expect(c).toMatchObject({ from: 'Fall', to: 'Winter', pre: 4.5, post: 6.5, change: 2 });
    expect(c.sd).toBeCloseTo(Math.sqrt(82.5 / 9), 10);
    expect(c.g).toBeCloseTo(0.60395726544, 9);
    expect(c.index).toBeCloseTo(22.7064, 4);
    expect(r.cells[2].change).toBeCloseTo(4, 9);
  });

  it('orients time measures, preserves raw change and withholds indices for a flat baseline', () => {
    const scores = csv(10, i => ['G1', i + 3, i + 1, i + 1]);
    const r = P.fromCsv(scores, 'ran', year);
    expect(r.cells[0].change).toBe(-2);
    expect(r.cells[0].g).toBeGreaterThan(0);
    expect(P.fromCsv(scores, 'math', year).cells[0].index).toBeCloseTo(-22.7064, 4);
    expect(r.cells[1].index).toBe(0);
    const flat = P.fromCsv(csv(12, i => ['', 0, i, '']), 'math', year);
    expect(flat.cells[0]).toMatchObject({ sd: 0, g: null, index: null, n: 12 });
    expect(P.csv(flat)).toContain('zero baseline variance');
    expect(P.brief(flat)).not.toMatch(/NaN|Infinity|undefined:/);
  });

  it('withholds small cells and every sibling for that contrast, including a small uncoded remainder', () => {
    const report = P.fromCsv(csv(20, i => [i < 10 ? 'G1' : 'G3', i, i === 1 ? '' : i + 1, i + 2]), 'orf', year);
    expect(report.cells.map(c => c.cohort)).toEqual(['All', 'All', 'All', 'G1', 'G3']);
    expect(report.hiddenSplits).toEqual(['Fall → Winter', 'Winter → Spring']);
    expect(P.csv(report)).not.toMatch(/"Winter","G1"/);
    const uncoded = P.fromCsv(csv(26, i => [i === 25 ? '' : i < 12 ? 'G1' : 'G3', i, i + 1, i + 2]), 'orf', year);
    expect(uncoded.cells).toHaveLength(3);
    expect(P.csv(uncoded)).not.toMatch(/G1|G3|Uncoded/);
    const tooSmall = P.fromCsv(csv(9, i => ['', 12, i, i + 1]), 'math', year);
    expect(tooSmall.cells).toEqual([]);
    expect(() => P.csv(tooSmall)).toThrow(/10 pairs/);
    expect(() => P.brief(tooSmall)).toThrow(/10 pairs/);
    expect(JSON.stringify(tooSmall)).not.toContain('Q100');
  });

  it('rejects identifiers, free text, formula cells, duplicate codes and the wrong schema', () => {
    for (const line of ['Alice,G1,1,2,3', 'X222,Site,1,2,3', 'X222,G1,=2+2,4,9', 'x123,,3,2,0\nX123,,1,2,2',
      'X222,G1,1e8,0,4', 'X222,G1,99,100,101', 'X222,G1,,4', 'X222,G2,-2,0,1']) {
      expect(() => P.fromCsv(header + line, 'percent', year), line).toThrow();
    }
    expect(() => P.fromCsv('initial_step,current_step\n1,3', 'math', year)).toThrow();
    expect(() => P.fromCsv(header + 'X222,G1,5,7,9', 'constructor', year)).toThrow();
    expect(() => P.fromCsv(header + 'X222,G1,5,7,9', 'ran', NaN)).toThrow();
  });

  it('uses the actual RTI audit, never the exposed, repeated, outside-window, monitoring or modified scores', () => {
    const windows = T.defaults(year);
    const db = { config: { year, measure: 'maze', grade: '7', study: 'PRIVATE', windows }, unscored: [], assignments: [], rows: [], roster: [] };
    for (let i = 0; i < 27; i++) {
      const code = 'Q' + (200 + i);
      db.roster.push({ code, site: 'PRIVATE', group: i < 15 ? 'G1' : 'G2' });
      db.rows.push({ code, letter: 'A', condition: i === 0 ? 'Modified' : 'Access', date: windows[0][0], score: i });
      db.rows.push({ code, letter: 'B', condition: 'Standard', date: i === 1 ? '2027-06-01' : windows[1][1], score: i + 2 });
      db.rows.push({ code, letter: 'D', condition: 'Standard', date: windows[2][0], score: 99 });
    }
    db.rows.push({ ...db.rows[6] });
    db.unscored.push({ code: 'Q203', letter: 'B', reason: 'Exposed without score' });
    const r = P.fromStudy(db, T.audit(db));
    expect(r.cells.map(c => c.n)).toEqual([23, 11, 12]);
    expect(r.cells[0].change).toBeCloseTo(2);
    expect(r.withheld).toHaveLength(2);
    const full = P.csv(r) + P.brief(r) + JSON.stringify(r);
    expect(full).not.toMatch(/Q2\d\d|PRIVATE|<script|<iframe|https?:\/\//);
    expect(full).toContain('ESSA Tier III');
    expect(full).toContain('descriptive only');
  });

  it('keeps school years, units, timing and series apart, even when files are out of order', () => {
    const scores = [];
    for (let i = 0; i < 14; i++) {
      const s = { mode: 'probe', unit: 'wcpm', measure: 'orf', grade: '3', learner: 'PRIVATE' + i,
        packetId: 'PRIVATE-A', score: { timeLimitS: 60 }, date: '2026-09-01', value: i };
      scores.push({ ...s, date: '2027-02-15', value: i + 3 }, s,
        { ...s, unit: 'percent' }, { ...s, packetId: 'PRIVATE-B' }, { ...s, date: '2027-03-01' },
        { ...s, score: { timeLimitS: 90 } }, { ...s, date: '2027-09-20' });
    }
    scores[0].dateFromFile = true;
    scores[7].integrity = 'changed';
    scores[14].untimed = true;
    scores.push({ ...scores[21] });
    const out = P.fromSessions(scores);
    expect(out).toHaveLength(4);
    expect(out.flatMap(r => r.cells)).toHaveLength(1);
    expect(out[0].cells[0]).toMatchObject({ n: 10, change: 3 });
    expect(P.csv(out[0])).not.toContain('PRIVATE');
    expect(P.brief(out[0])).toContain('2026–2027');
  });

  it('excludes flagged, interrupted or repeated returns and never combines paper with digital administrations', () => {
    const scores = [];
    const conditions = [
      { flags: ['prior_exposure'] }, { completion: 'ended_early' }, { hiddenS: 1 }, { pauses: 1 },
      { attempt: 2 }, { recounted: true }, { untimed: true }, { flags: ['paper_examiner'] },
      { deliveryMode: 'different' }, { scoringVersion: 'different' }
    ];
    for (let i = 0; i < 10 + conditions.length; i++) {
      const row = { learner: 'PRIVATE' + i, packetId: 'internal', mode: 'probe', measure: 'orf', unit: 'wcpm', grade: '3' };
      const score = { timeLimitS: 60, completion: 'complete', flags: [], scoringVersion: '2026' };
      scores.push({ ...row, date: '2026-09-01', value: i, score },
        { ...row, date: '2027-01-12', value: i + 1, score: { ...score, ...conditions[i] } });
    }
    const reports = P.fromSessions(scores);
    expect(reports.flatMap(x => x.cells)).toHaveLength(1);
    expect(reports[0].cells[0]).toMatchObject({ n: 10, change: 1, pre: 14.5 });
    expect(JSON.stringify(reports)).not.toMatch(/internal|PRIVATE|different|prior_exposure/);
  });

  it('refreshes local cohort comparisons without exporting the key, changing original results or replacing a separate sheet', () => {
    const sessions = [];
    const cohorts = new Map();
    for (let i = 0; i < 20; i++) {
      const s = { learner: 'PRIVATE' + i, packetId: 'internal', mode: 'probe', measure: 'orf', unit: 'wcpm', grade: '3',
        score: { timeLimitS: 60 } };
      sessions.push({ ...s, date: '2026-09-11', value: i }, { ...s, date: '2027-02-02', value: i + 3 });
      if (i < 19) cohorts.set(s.learner, i < 10 ? 'G1' : 'G2');
    }
    const host = document.createElement('div'), drawer = document.createElement('div');
    const edit = P.mount(host, { sessions, cohorts });
    expect(host.querySelectorAll('tbody tr')).toHaveLength(1);
    edit(drawer, 'PRIVATE19');
    const input = drawer.querySelector('input'), apply = drawer.querySelector('button');
    input.value = 'Site name';
    apply.click();
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(cohorts.has('PRIVATE19')).toBe(false);
    input.value = 'g2';
    apply.click();
    expect(input.hasAttribute('aria-invalid')).toBe(false);
    expect(cohorts.get('PRIVATE19')).toBe('G2');
    expect(host.querySelectorAll('tbody tr')).toHaveLength(3);
    const r = P.fromSessions(sessions, cohorts)[0];
    expect(r.cells.map(c => c.cohort)).toEqual(['All','G1','G2']);
    expect(host.textContent + P.csv(r) + P.brief(r)).not.toMatch(/PRIVATE|Site name|internal/);
    expect(JSON.stringify(sessions)).not.toMatch(/G1|G2/);
    const select = host.querySelector('select');
    select.value = 'sheet';
    select.dispatchEvent(new Event('change'));
    input.value = '';
    apply.click();
    expect(cohorts.has('PRIVATE19')).toBe(false);
    expect(select.value).toBe('sheet');
    expect(host.querySelector('table')).toBeNull();
    select.value = '0';
    select.dispatchEvent(new Event('change'));
    expect(host.querySelectorAll('tbody tr')).toHaveLength(1);
    input.value = 'G2';
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    expect(cohorts.get('PRIVATE19')).toBe('G2');
    input.value = '';
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    expect(cohorts.has('PRIVATE19')).toBe(false);
    P.mount(host, { demo: true });
    input.value = 'G3';
    apply.click();
    expect(cohorts.has('PRIVATE19')).toBe(false);
  });

  it('labels the example in every row, uses accessible table headers in the brief, avoids stale output and keeps exports on the device', () => {
    const r = P.example();
    expect(P.csv(r).trim().split(/\r?\n/).slice(1).every(line => line.includes('SAMPLE ONLY'))).toBe(true);
    const briefHtml = P.brief(r);
    expect(briefHtml).toContain('<caption>Paired means and improvement index in percentile points</caption>');
    expect(briefHtml).toContain('<th scope="col">Window</th>');
    expect(briefHtml).toContain('<th scope="row">Fall → Winter</th>');
    expect(briefHtml).toContain('@media (forced-colors:active)');
    const host = document.createElement('div');
    P.mount(host, { demo: true });
    expect(host.querySelectorAll('tbody tr')).toHaveLength(9);
    const select = host.querySelector('select');
    select.value = 'sheet';
    select.dispatchEvent(new Event('change'));
    expect(host.textContent).not.toContain('Save summary CSV');
    expect(host.querySelector('details').open).toBe(true);
    const script = readFileSync('packets_pilot.js', 'utf8');
    expect(script).not.toMatch(/fetch\s*\(|XMLHttpRequest|localStorage|sessionStorage|indexedDB|innerHTML/);
    for (const p of ['packets-rti', 'packets-district-console']) {
      const html = readFileSync(p + '.html', 'utf8');
      expect(html.indexOf('packets_pilot.js" defer')).toBeGreaterThan(0);
      expect(html.indexOf('packets_pilot.js" defer')).toBeLessThan(html.indexOf(p + '.js" defer'));
      expect(readFileSync(p + '.js', 'utf8')).toContain('pilot-growth');
    }
  });
});
