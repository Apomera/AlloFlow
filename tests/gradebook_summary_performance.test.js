import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const source = readFileSync('view_submission_inbox_source.jsx', 'utf8');
const start = source.indexOf('function siBuildGradebookSummary(');
const end = source.indexOf('// Keep edits cheap:', start);
if (start < 0 || end < 0) throw Error('Missing gradebook summary helper');
const summarize = Function(source.slice(start, end) + '\nreturn siBuildGradebookSummary;')();
const entry = (nickname, scores, extra = {}) => ({ nickname, grades: Object.fromEntries(scores.map((score, i) => ['q' + i, { score }])), ...extra });

describe('Saved gradebook summaries', () => {
  it('preserves numeric-score filtering, per-entry rounding, and ungraded values', () => {
    const entries = [entry('A', [0, 100, '80', null]), entry('B', [70, 71]), entry('C', [])];
    const result = summarize(entries, false);
    expect(entries.map(e => result.averages.get(e))).toEqual([50, 71, null]);
    expect(result.students).toEqual([]);
  });

  it('averages rounded submission averages rather than weighting by response count', () => {
    const entries = [entry('A', [0, 0, 0]), entry('a', [100]), entry('A', [])];
    const result = summarize(entries, true);
    expect(result.students).toHaveLength(1);
    expect(result.students[0].avgOfAvgs).toBe(50);
    expect(result.students[0].entries).toEqual(entries);
  });

  it('groups case-insensitive nicknames in the same class while preserving first display metadata and ordering', () => {
    const entries = [entry('Zoe', [60], { className: 'First class', gradedAt: '2026-09-01' }), entry('Amy', [90]), entry('ZOE', [80], { className: 'First class', gradedAt: '2026-09-19' })];
    const result = summarize(entries, true);
    expect(result.students.map(s => s.nickname)).toEqual(['Amy', 'Zoe']);
    expect(result.students[1]).toMatchObject({ className: 'First class', avgOfAvgs: 70, lastGraded: '2026-09-19', entries: [entries[0], entries[2]] });
  });

  it('saves different learner or class identifiers without overwriting a legacy namesake', () => {
    const storageKey = Function(source.slice(start, end) + '\nreturn siGradebookWriteKey;')();
    const one = { nickname: 'Fox', className: 'Blue', docTitle: 'Plants', submittedAt: '2026-08-22', identity: { classId: 'A', learnerId: '1' } };
    const primary = 'Blue|Fox|Plants|2026-08-22';
    const saved = { [primary]: one };
    const other = { ...one, identity: { classId: 'B', learnerId: '1' } };
    const second = storageKey(saved, primary, other);
    expect(storageKey(saved, primary, one)).toBe(primary);
    expect(second).not.toBe(primary);
    saved[second] = other;
    const third = storageKey(saved, primary, { ...one, identity: { classId: 'A', learnerId: '2' } });
    expect(new Set([primary, second, third]).size).toBe(3);
    delete saved[primary];
    expect(storageKey(saved, primary, other)).toBe(second);
  });

  it('keeps namesakes separate across classes, resolved learner IDs and ambiguous records', () => {
    const entries = [
      entry('Finch', [60], { className: 'Blue' }),
      entry('FINCH', [80], { className: 'Gold' }),
      entry('Finch', [30], { className: 'Blue', identity: { classId: 'A', learnerId: '1' } }),
      entry('Finch', [90], { className: 'Blue', identity: { classId: 'B', learnerId: '1' } }),
      entry('Finch', [40], { className: 'Blue', identity: { classId: 'A', learnerId: '2' } }),
      entry('Other label', [50], { className: 'Blue', identity: { classId: 'A', learnerId: '1' } }),
      entry('unknown', [0]), entry('unknown', [100]), entry('', [20]), entry('', [50]),
    ];
    const groups = summarize(entries, true).students;
    expect(groups).toHaveLength(9);
    const blue = groups.filter(group => group.className === 'Blue');
    expect(blue.map(g => g.sharedLabel)).toEqual([1, 2, 3, 4].map(n => ({ n, total: 4 })));
    expect(groups.find(group => group.className === 'Gold').sharedLabel).toBeUndefined();
    expect(groups.find(g => g.entries.includes(entries[0])).avgOfAvgs).toBe(60);
    expect(groups.find(g => g.entries.includes(entries[1])).avgOfAvgs).toBe(80);
    expect(groups.find(g => g.entries.includes(entries[2]))).toMatchObject({
      entries: [entries[2], entries[5]], avgOfAvgs: 40,
    });
    expect(new Set(groups.map(g => g.key)).size).toBe(9);
  });

  it('keeps untrusted display strings as text and uses the same class boundaries in both summaries', () => {
    const start = source.indexOf('function siBuildGradebookSummary(');
    const helpers = Function(source.slice(start, end) + '\nreturn [siBuildGradebookSummaryHtml, siBuildLmsGradebookCsv];')();
    const entries = [
      entry('A|B', [70], { className: 'C', docTitle: 'Lab' }),
      entry('A', [90], { className: 'B|C', docTitle: 'Lab' }),
      entry('A', [20], { className: 'Blue', docTitle: 'Lab' }),
      entry('<img>', [0], { className: 'Blue', docTitle: 'Lab' }),
    ];
    const groups = summarize(entries, true).students;
    expect(new Set(groups.map(g => g.key)).size).toBe(4);
    const html = helpers[0](entries, { groupBy: 'student' });
    expect(html).toContain('&lt;img&gt;');
    expect(html).not.toContain('<img>');
    const namesakes = ['SYNTH_ONE', 'SYNTH_TWO'].map(learnerId => entry('Finch', [80], { className: 'Blue', identity: { learnerId } }));
    const names = helpers[0](namesakes, { groupBy: 'student' });
    expect(names).toContain('Same name, group 1 of 2');
    expect(names).toContain('Same name, group 2 of 2');
    expect(names).not.toContain('SYNTH_');
    expect(html).toContain('<strong>A</strong></td><td>Blue</td><td>1</td>');
    for (const format of ['alloflow', 'canvas', 'schoology', 'google-classroom']) {
      const csv = helpers[1](entries, format).csv;
      expect(csv.trim().split('\n')).toHaveLength(5);
    }
  });

  it('does not mutate saved entries and supports nicknames matching object property names', () => {
    const entries = [entry('__proto__', [90]), entry('constructor', [70]), entry('', [])];
    const before = JSON.stringify(entries);
    entries.forEach(e => { Object.freeze(e.grades); Object.freeze(e); });
    const result = summarize(Object.freeze(entries), true);
    expect(result.students).toHaveLength(3);
    expect(result.students.find(s => s.nickname === '').avgOfAvgs).toBeNull();
    expect(JSON.stringify(entries)).toBe(before);
  });

  it('recomputes averages and groups from a replacement saved snapshot', () => {
    const old = entry('A', [20]);
    const replacement = entry('A', [90]);
    expect(summarize([old], true).students[0].avgOfAvgs).toBe(20);
    expect(summarize([replacement], true).students[0].avgOfAvgs).toBe(90);
    expect(summarize([], true).students).toEqual([]);
  });
});
