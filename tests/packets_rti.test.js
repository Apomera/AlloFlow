import { describe, it, expect } from 'vitest';
import { atob, btoa } from 'node:buffer';
import { webcrypto } from 'node:crypto';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';

const require = createRequire(import.meta.url);
const read = file => fs.readFileSync(file, 'utf8');
// Use the site's own word list. Missing it changes Maze distractors.
const ctx = { ...require('../psychometric_math_probes.json'), ...require('../psychometric_literacy_probes.json'),
  TextEncoder, TextDecoder, crypto: webcrypto, btoa, atob, console, setTimeout, clearTimeout };
vm.createContext(ctx);
const html = read('packets-rti.html');
const eagerScripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
const lazyRtiScripts = ['word_sounds_wordlist_en.js', 'word_sounds_take_home_loader.js', 'packet_maze_builder.js', 'packets_qr_crypto.js'];
for (const file of [...new Set([...lazyRtiScripts, ...eagerScripts])]) {
  if (/^(?:packets-page|packets-rti|psychometric_.*)\.js$/.test(file)) continue;
  vm.runInContext(read(file), ctx, { filename: file });
}
const F = ctx.AlloRTIForms, T = ctx.AlloRTI, S = ctx.AlloRTIStats;
const { play } = require('./fixtures/packets_rti_player.cjs');
const issued = db => ({ packet: form => F.packet(form, '', db.config) });
function cohort(measure = 'maze', grade = '9', n = 120, site = 'EAST', offset = 0) {
  const db = T.study({ measure, grade, study: 'TEST', year: 2027, windows: T.defaults(2027) });
  const rows = Array.from({ length: n }, (_, i) => 'P' + String(i + 1 + offset).padStart(3, '0') + ',' + site);
  T.setRoster(db, 'code,site\r\n' + rows.join('\r\n'));
  return db;
}
function sample(db, i, letter = 'A', date = '2027-09-10', condition = 'Standard') {
  const f = T.canonical(db, letter), code = db.roster[i].code, score = i % 45;
  return { code, date, letter, condition, fp: f.fp, score, correct: score, digits: null, attempted: score + 2,
    seconds: f.limit, sid: F.digest([date, code, letter]), flag: '' };
}
function populate(db, n = db.roster.length) {
  T.append(db, Array.from({ length: n }, (_, i) => sample(db, i)));
  return db;
}
describe('Packets RTI fixed forms', () => {
  it('builds every registered form, keeps unique sequences and reads the packaged banks', () => {
    let count = 0;
    for (const [m, s] of Object.entries(F.specs)) {
      for (const g of s.grades) {
        const sequences = new Set();
        for (const l of F.list(m)) {
          const f = F.get(m, g, l);
          expect(f.fp).toMatch(/^[a-f0-9]{64}$/);
          const raw = f.items || f.lit.data.lines.map(r => r.items);
          sequences.add(F.digest(raw));
          if (m === 'ran') {
            expect(raw.every(r => new Set(r).size === 5)).toBe(true);
            expect(raw.flat().some((v, i, a) => a[i - 1] === v)).toBe(false);
          }
          if (m === 'arithmetic') {
            const rows = f.items.filter(i => !i.practice);
            // 2026-12-25 / Wave 11: G6-8 computation (90 CBM digits, '333243'.repeat(5) on magnitude; slots 0-1 include 40% negative answers).
            expect(rows.map(i => String(i.answer).replace('-', '').length).join('')).toBe('333243'.repeat(5));
            expect(new Set(rows.map(i => i.word)).size).toBe(30);
          }
          if (!s.digital) expect(F.oral(f, 'P012', '2027-09-14', f.total, 1, 60).result.score.score).toBe(m === 'ran' ? 60 : f.total - 1);
          count++;
        }
        expect(sequences.size).toBe(F.list(m).length);
        expect(sequences.size).toBeGreaterThanOrEqual(23);
      }
    }
    expect(count).toBe(1236);
    expect(F.get('maze', '9', 'A').fp).not.toBe(F.get('maze', '10', 'A').fp);
    expect(() => F.get('maze', '9', 'custom')).toThrow();
    expect(() => F.get('math', '9', 'A')).toThrow();
  }, 120000);
  it.each(['maze', 'math', 'arithmetic', 'quantity', 'missing'])('reads and independently scores real %s CSV and JSON player returns exactly once', async m => {
    const g = F.specs[m].grades.at(-1), d = cohort(m, g);
    const { json, csv } = play(issued(d), F.get(m, g, 'A'));
    const a = await T.digitalRecord(d, json, 'Standard');
    const b = await T.digitalRecord(d, csv, 'Standard');
    expect(a.correct).toBe(6);
    expect(a.date).toBe('2027-09-14');
    expect(a).toEqual(b);
    expect(T.append(d, [a, b])).toEqual({ added: 1, copies: 1 });
    expect(T.summary(d, 0).n).toBe(1);
    const wrong = JSON.parse(json);
    wrong.score.score++;
    await expect(T.digitalRecord(d, JSON.stringify(wrong), 'Standard')).rejects.toThrow();
    const altered = JSON.parse(json);
    altered.items[4].responses = ['changed'];
    await expect(T.digitalRecord(d, JSON.stringify(altered), 'Standard')).rejects.toThrow();
    const custom = JSON.parse(json);
    custom.packet.id = 'custom';
    await expect(T.digitalRecord(d, JSON.stringify(custom), 'Standard')).rejects.toThrow();
    if (m === 'maze') {
      await expect(T.digitalRecord(cohort('maze', '9'), json, 'Standard')).rejects.toThrow();
      expect(T.summary(d, 1).n).toBe(0);
    }
  }, 60000);
  it('isolates hands-on staff practice in both directions even with the same codes, grade and dates', async () => {
    for (const [date, index] of [['2027-08-01', 0], ['2027-11-30', 0], ['2027-12-01', 1],
      ['2028-02-29', 1], ['2028-04-01', 2], ['2028-07-31', 2]]) {
      const d = T.rehearsal(date);
      expect(d.config.year).toBe(2027);
      expect(d.roster).toHaveLength(12);
      expect(T.roomSummary(d, index).planned).toBe(2);
      expect(T.summary(d, index).blocked).toContain('Staff rehearsal');
      expect(() => T.setRoster(d, 'code,site\nP001,EAST')).toThrow();
      expect(T.open(T.save(d))).toEqual(d);
    }
    const reading = T.rehearsal('2027-09-14');
    for (const d of [reading, T.companion(reading, 'arithmetic')]) {
      const field = T.study({ ...d.config, rehearsal: false });
      T.setRoster(field, 'code,site\n' + d.roster.map(r => r.code + ',PRACTICE').join('\n'));
      const form = T.canonical(d, 'A'), id = form.lesson.lessonId;
      const practice = play(issued(d), form, 'H001');
      const real = play(issued(field), form, 'H001');
      expect(form.lesson.lessonId).toBe(id);
      expect(JSON.parse(practice.json).packet.id).toBe(id + '-staff-rehearsal');
      const row = await T.digitalRecord(d, practice.json, 'Standard');
      expect(await T.digitalRecord(d, practice.csv, 'Standard')).toEqual(row);
      expect(T.append(d, [row, row])).toEqual({ added: 1, copies: 1 });
      await expect(T.digitalRecord(field, practice.json, 'Standard')).rejects.toThrow(/rehearsal/);
      await expect(T.digitalRecord(d, real.json, 'Standard')).rejects.toThrow(/rehearsal/);
      expect(() => T.merge(field, T.save(d))).toThrow(/Rehearsal/);
      expect(() => T.reconcile(field, T.save(T.companion(d, d === reading ? 'arithmetic' : 'maze')), 0)).toThrow();
      expect(() => T.reference(d, {}, 0)).toThrow(/practice/);
    }
  }, 60000);
  it('makes coded rosters without identities and rotates past held and used checks', () => {
    const d = cohort();
    T.setRoster(d, T.makeRoster(200, 'EAST', 'R'));
    expect(new Set(d.roster.map(r => r.code)).size).toBe(200);
    expect(d.roster.every(r => /^R\d{8}$/.test(r.code) && r.site === 'EAST')).toBe(true);
    expect(() => T.makeRoster(0, 'EAST', 'P')).toThrow();
    expect(() => T.makeRoster(10, 'John Smith', 'P')).toThrow();
    const e = cohort();
    const order = T.rotation(e, 'P001').order;
    expect(order).toHaveLength(27);
    expect(T.rotation(e, 'P002').next).toBe(order[1]);
    T.append(e, [sample(e, 0, order[0], '2027-09-22', 'Modified')]);
    expect(T.rotation(e, 'P001').next).toBe(order[1]);
    T.append(e, order.slice(1).map(l => sample(e, 0, l)));
    expect(T.rotation(e, 'P001').next).toBeNull();
  });
  it('retains attainable early-finish rates after the player rounds the duration to tenths', async () => {
    const d = cohort('arithmetic'), f = T.canonical(d, 'A');
    const { json } = play(issued(d), f, 'P001', '2027-09-14', f.total, 1044);
    const r = await T.digitalRecord(d, json, 'Standard');
    expect(r.attempted).toBe(30);
    expect(r.score).toBe(JSON.parse(json).score.score);
    expect(() => T.append(d, [{ ...r, score: r.score + 3 }])).toThrow();
    expect(T.append(d, [r]).added).toBe(1);
  }, 60000);
  it('offers makeups for absences and holds previous exposure even without a score file', () => {
    const d = cohort('maze', '9', 3);
    T.miss(d, { code: 'P001', date: '2027-09-01', letter: 'A', reason: 'Absent' });
    const exposure = { code: 'P002', date: '2027-09-01', letter: 'A', reason: 'Exposed without score' };
    T.miss(d, exposure);
    T.miss(d, { ...exposure, letter: 'F' });
    expect(() => T.miss(d, exposure)).toThrow();
    expect(() => T.miss(d, { ...exposure, letter: 'Z', reason: 'Unknown' })).toThrow();
    expect(() => T.setRoster(d, 'code,site\nP009,WEST')).toThrow();
    expect(T.rotation(d, 'P002').next).toBe('G');
    expect(T.summary(d, 0).makeup.map(r => r.code)).toEqual(['P001', 'P003']);
    T.append(d, [sample(d, 0), sample(d, 1)]);
    expect(T.summary(d, 0)).toMatchObject({ eligible: 3, n: 1, held: 1 });
    expect(T.summary(d, 0).makeup.map(r => r.code)).toEqual(['P003']);
    expect(T.audit(d).held[0].why).toContain('Repeated form');
    expect(T.merge(d, T.save(d)).unscored).toHaveLength(3);
    expect(T.open(T.save(d))).toEqual(d);
  });
  it('checks participation against the full coded roster and withholds small-group comparisons', () => {
    const coded = (n, k) => {
      const d = cohort('maze', '9', n);
      T.setRoster(d, 'code,site,group\n' + d.roster.map((r, i) => r.code + ',EAST,' + (i < k ? 'G1' : 'G2')).join('\n'));
      return populate(d, n - 1);
    };
    const d = coded(20, 10), s = T.summary(d, 0);
    expect(s.groups.map(g => g.n)).toEqual([10, 9]);
    expect(s.gap).toBeCloseTo(0.10);
    expect(T.summary(T.open(T.save(d)), 0).groups).toEqual(s.groups);
    expect(T.summary(coded(19, 10), 0)).toMatchObject({ suppressed: true, groups: [], gap: null });
    expect(() => T.setRoster(cohort(), 'code,site,group\nP001,EAST,A name')).toThrow();
    expect(JSON.stringify(T.freeze(coded(120, 60), 0, 'V02', '2027-10-19', true))).not.toMatch(/G1|G2|group/);
  });
  it('estimates usable cases and uncertainty without treating multiple forms as extra students', () => {
    const p = S.planSample(200, 90, 90, 15, 80);
    expect(p).toMatchObject({ n: 180, paired: 162, positive: 24, found: { k: 19 } });
    expect(p.found.lo).toBeCloseTo(0.5953, 4);
    expect(p.found.hi).toBeCloseTo(0.90755, 4);
    expect(p.targets[1]).toEqual({ margin: 5, cases: 246, matched: 1640, invite: 2025 });
    expect(S.planSample(100, 100, 100, 0, 100).targets).toEqual([]);
    expect(S.planSample(100, 90, 0, 15, 80).found).toBeNull();
    expect(() => S.planSample(100, 101, 50, 20, 90)).toThrow();
    expect(S.distribution(Array.from({ length: 100 }, (_, i) => i + 1)).ranges).toEqual([[5, 17], [17, 35], [40, 61], [66, 84], [84, 96]]);
    expect(S.distribution([1, 1, 1, 1, 1, 1]).ranges).toEqual([null, null, [1, 1], null, null]);
    expect(S.distribution(Array(4998).fill(0)).ranges.every(x => x[0] === 0 && x[1] === 0)).toBe(true);
  });
  it('separates holdout planning from local counts and approximates both accuracy targets', () => {
    const full = S.planSample(200, 90, 90, 15, 80, 80, 100);
    expect(full).toMatchObject({ localMinimum: 160, evaluated: 162, negative: 138, cleared: { k: 110 } });
    expect(full.specificityTargets[1]).toMatchObject({ cases: 246, matched: 290, invite: 359 });
    const held = S.planSample(200, 90, 90, 15, 80, 80, 30);
    expect(held).toMatchObject({ localMinimum: 160, n: 180, paired: 162, evaluated: 49, positive: 7, negative: 42, found: { k: 6 } });
    expect(held.targets[1].matched).toBe(5467);
    expect(S.planSample(40, 90, 90, 15, 80, 80, 0)).toMatchObject({ localMinimum: 100, evaluated: 0, found: null, cleared: null, targets: [] });
    expect(() => S.planSample(200, 90, 90, 15, 80, 101, 30)).toThrow();
    expect(() => S.planSample(200, 90, 90, 15, 80, 70, -1)).toThrow();
  });
  it('shows extreme missingness without imputing observations or altering releases', () => {
    const scores = Array.from({ length: 180 }, (_, i) => i + 1);
    const high = S.missingScenarios(scores, 200);
    expect(high).toMatchObject({ missing: 20, weaker: [null, 30.75, 80.5, 130.25, 160.1], stronger: [20.9, 50.75, 100.5, 150.25, null] });
    const low = S.missingScenarios(scores, 200, true);
    expect(low.weaker).toEqual(high.stronger.slice().reverse());
    expect(low.stronger).toEqual(high.weaker.slice().reverse());
    expect(S.missingScenarios(scores, 180).weaker).toEqual(S.distribution(scores).marks);
    expect(() => S.missingScenarios(scores, 179)).toThrow();
    const db = populate(cohort(), 110);
    const ref = T.freeze(db, 0, 'V11', '2027-11-01', true);
    expect(ref.data.marks).toEqual(T.summary(db, 0).marks);
    expect(JSON.stringify(ref)).not.toMatch(/stronger|weaker|bindReturns/);
    expect(db.rows).toHaveLength(110);
  });
  it('refuses a mixed study, invalid date, identifiers, conflicting sessions, and modified files', () => {
    const d = cohort();
    expect(() => T.study({ ...d.config, windows: [['2027-09-31', '2027-10-31'], ...d.config.windows.slice(1)] })).toThrow();
    expect(() => T.study({ ...d.config, windows: [d.config.windows[0], ...d.config.windows.slice(0, 2)] })).toThrow();
    expect(() => T.setRoster(d, 'code,site\nJohn Smith,EAST')).toThrow();
    expect(() => T.setRoster(d, 'code,site\nP001,EAST\np001,WEST')).toThrow();
    const first = sample(d, 0);
    T.append(d, [first]);
    expect(() => T.append(d, [sample(d, 1), { ...first, condition: 'Modified' }])).toThrow();
    expect(d.rows).toHaveLength(1);
    expect(() => T.append(d, [{ ...first, fp: 'unknown' }])).toThrow();
    const file = JSON.parse(JSON.stringify(T.save(d)));
    file.data.rows[0].score++;
    expect(() => T.open(file)).toThrow();
    expect(() => T.merge(d, T.save(cohort('orf')))).toThrow();
    expect(() => T.merge(d, T.save(cohort('maze', '9', 10, 'WEST')))).toThrow();
    expect(T.merge(d, T.save(d)).rows).toHaveLength(1);
    const joined = T.merge(d, T.save(populate(cohort('maze', '9', 50, 'WEST', 120))));
    expect(joined.roster).toHaveLength(170);
    expect(T.summary(joined, 0).n).toBe(51);
  });
  it('separates timing, supports, same-day collisions, repeat exposure and changed testing conditions', () => {
    const d = cohort();
    T.append(d, [sample(d, 0), sample(d, 0, 'A', '2027-10-11'), sample(d, 1, 'A', '2027-11-20'),
      sample(d, 2, 'A', undefined, 'Modified'), sample(d, 3, 'A', undefined, 'Access'),
      sample(d, 4, 'D'), sample(d, 4, 'E'), sample(d, 5, 'D'), { ...sample(d, 6), flag: 'Repeat' }]);
    const a = T.audit(d);
    expect(a.held).toHaveLength(7);
    expect(a.monitor).toHaveLength(1);
    expect(T.summary(d, 0)).toMatchObject({ access: 1, n: 1, held: 5 });
  });
  it('exports a coarse reference only with review and checks study, time, unique N and coverage', () => {
    const db = populate(cohort(), 99);
    expect(T.summary(db, 0)).toMatchObject({ minimum: 100, shortfall: 1 });
    const large = populate(cohort('maze', '9', 201), 158);
    expect(T.summary(large, 0)).toMatchObject({ minimum: 161, shortfall: 3 });
    for (const r of large.roster.slice(158, 199)) T.miss(large, { code: r.code, letter: 'A', reason: 'Exposed without score', date: '2027-09-15' });
    expect(T.summary(large, 0).makeup).toHaveLength(2);
    expect(T.summary(large, 0).shortfall).toBe(3);
    const freeze = () => T.freeze(db, 0, 'V01', '2027-11-01', true);
    expect(() => freeze()).toThrow();
    T.append(db, [sample(db, 99)]);
    expect(() => T.freeze(db, 0, 'V01', '2027-10-01', true)).toThrow();
    expect(() => T.freeze(db, 0, 'V01', '2027-10-15', true)).toThrow();
    expect(() => T.freeze(db, 0, 'V01', '2027-11-01', false)).toThrow();
    const file = freeze();
    expect(JSON.stringify(file)).not.toMatch(/P001|EAST|sid|outcomes|rows|roster/);
    const ref = T.reference(db, file, 0);
    expect(ref.marks).toHaveLength(5);
    expect(T.band(ref, db.rows[0])).toBe('Below P10');
    expect(() => T.reference(db, file, 1)).toThrow();
    expect(() => T.reference(cohort('maze', '10'), file, 0)).toThrow();
    T.append(db, [sample(db, 100)]);
    expect(ref.n).toBe(100);
    expect(T.summary(db, 0).n).toBe(101);
    file.data.marks[0] = 17;
    expect(() => T.reference(db, file, 0)).toThrow();
    expect(() => T.freeze(populate(cohort('maze', '9', 140), 100), 0, 'V01', '2027-11-01', true)).toThrow();
    expect(() => T.freeze(T.demo(), 0, 'V01', '2027-11-01', true)).toThrow();
    expect(() => T.save(T.demo())).toThrow();
  });
  it('reports strict and inclusive percentages at tied scores and suppresses small site checks', () => {
    const rows = Array.from({ length: 20 }, (_, i) => ({ site: i < 10 ? 'EAST' : 'WEST', score: i < 10 ? 5 : 15 }));
    const before = JSON.stringify(rows);
    const result = S.landmarkReview(rows, ['EAST', 'WEST']);
    expect(result.rows[0]).toMatchObject({ score: 5, weaker: 0, equal: 10, inclusive: 10 });
    expect(result.rows[2]).toMatchObject({ score: 10, weaker: 10, equal: 0, inclusive: 10 });
    expect(result.ranges).toEqual(Array(5).fill([5, 15]));
    expect(JSON.stringify(result)).not.toMatch(/WEST|EAST/);
    expect(S.landmarkReview(rows, ['EAST', 'WEST'], true).rows[0]).toMatchObject({ score: 15, weaker: 0, equal: 10 });
    expect(S.landmarkReview(rows.slice(1), ['EAST', 'WEST']).ranges).toBeNull();
    expect(S.landmarkReview(rows, ['EAST', 'WEST', 'SOUTH']).ranges).toBeNull();
    expect(S.landmarkReview(rows.slice(0, 9), ['EAST', 'WEST'])).toBeNull();
    expect(() => S.landmarkReview(rows, ['EAST'])).toThrow();
    expect(JSON.stringify(rows)).toBe(before);
  });
  it('compares matching frozen years without applying earlier scores or accessing student records', () => {
    const current = populate(cohort()), f = T.freeze(current, 0, 'REF27', '2027-10-20', true);
    const ref = T.reference(current, f, 0);
    const prior = T.study({ ...current.config, study: 'EARLIER', year: 2026, windows: T.defaults(2026) });
    T.setRoster(prior, 'code,site\n' + current.roster.slice(0, 100).map(r => r.code + ',NORTH').join('\n'));
    T.append(prior, prior.roster.map((r, i) => sample(prior, i, 'A', '2026-09-14')));
    const priorFile = T.freeze(prior, 0, 'REF26', '2026-10-20', true);
    const before = T.save(current).checksum, band = T.band(ref, current.rows[11]);
    const result = T.compareYears(current, 0, ref, priorFile);
    expect(result).toMatchObject({ prior: { year: 2026, n: 100 }, current: { year: 2027, n: 120 } });
    expect(result.changes).toHaveLength(5);
    result.changes.forEach((v, i) => expect(v).toBeCloseTo(f.data.marks[i] - priorFile.data.marks[i], 7));
    expect(JSON.stringify(result)).not.toMatch(/P001|NORTH|EAST|roster|sid|fp|outcome/);
    expect(() => T.band(result.prior, current.rows[0])).toThrow();
    expect(() => T.reference(current, priorFile, 0)).toThrow();
    expect(() => T.compareYears(current, 0, ref, f)).toThrow();
    expect(() => T.compareYears(current, 0, T.reference(prior, priorFile, 0), priorFile)).toThrow();
    expect(() => T.compareYears(current, 1, ref, priorFile)).toThrow();
    expect(() => T.compareYears(current, 0, ref, T.save(prior))).toThrow();
    expect(() => T.compareYears(T.demo(), 0, ref, priorFile)).toThrow();
    for (const bad of [{ grade: '10' }, { measure: 'arithmetic' }, { n: 80 }, { season: 1 }, { fp: 'revised' },
      { protocol: 'old' }, { date: '2026-09-11' }, { windows: T.defaults(2025) }, { marks: [1, 1, 1, 1, 1] }]) {
      const data = { ...priorFile.data, ...bad };
      expect(() => T.compareYears(current, 0, ref, { kind: priorFile.kind, data, checksum: F.digest(['reference', data]) })).toThrow();
    }
    expect(T.save(current).checksum).toBe(before);
    expect(T.band(ref, current.rows[11])).toBe(band);
  });
  it('matches the split and date, includes zero and keeps optional outcomes missing', () => {
    const d = populate(cohort());
    const header = T.columns.join(',') + '\n';
    T.setOutcomes(d, 0, header + 'P001,2027-09-15,REF,0,1,development,AA,,\nP002,2027-09-14,REF,45,0,holdout,,,\nP003,2028-01-21,REF,24,,development,,,');
    const e = T.evidence(d, 0, 'development', 12, 'near');
    expect(e.n).toBe(1);
    expect(e.unpaired).toBe(1);
    expect(e.classification.tp).toBe(1);
    expect(e.classification.specificity).toBeNull();
    expect(e.second).toBeNull();
    expect(() => T.evidence(d, 0, 'holdout', 12, 'near')).toThrow(/Holdout classification/);
    expect(T.evidence(d, 0, 'holdout', null, 'near')).toMatchObject({ n: 1, classification: null });
    expect(T.evidence(d, 0, 'development', 12, 'later').classification.n).toBe(0);
    expect(() => T.setOutcomes(d, 1, header + 'P001,2028-01-21,REF,80,0,holdout,,,')).toThrow();
    expect(() => T.setOutcomes(d, 0, header + 'P001,2028-01-21,REF,,0,development,,,')).toThrow();
    expect(d.outcomes).toHaveLength(3);
    expect(T.open(T.save(d)).outcomes).toEqual(d.outcomes);
  });
  it('carries only the roster into a companion and never pools the two measures', () => {
    const d = cohort('maze', '9', 6);
    T.setRoster(d, 'code,site,group\n' + d.roster.map(r => r.code + ',EAST,G1').join('\n'));
    T.append(d, [sample(d, 0), sample(d, 1), sample(d, 2, 'A', undefined, 'Modified')]);
    T.miss(d, { code: 'P004', date: '2027-09-21', letter: 'A', reason: 'Exposed without score' });
    T.miss(d, { code: 'P004', date: '2027-09-22', letter: 'A', reason: 'Absent' });
    T.log(d, 'plans', T.demo().plans[0]);
    T.planRooms(d, 0, 'EAST', 2);
    const prior = T.save(d).checksum;
    expect(T.companionMeasures(d)).toEqual(['arithmetic']);
    expect(() => T.companion(d, 'orf')).toThrow();
    expect(() => T.companion(T.demo(), 'arithmetic')).toThrow();
    const b = T.companion(d, 'arithmetic');
    expect(b.roster).toEqual(d.roster);
    expect(b.roster[0]).not.toBe(d.roster[0]);
    expect(b.config.windows[0]).not.toBe(d.config.windows[0]);
    for (const key of ['rows', 'unscored', 'plans', 'outcomes', 'rooms', 'schedule']) expect(b[key]).toEqual([]);
    for (const i of [0, 2]) T.append(b, [{ ...sample(b, i), correct: 0, score: 0, attempted: 1, digits: 0 }]);
    T.miss(b, { code: 'P005', date: '2027-09-12', letter: 'A', reason: 'Absent' });
    const stats = T.reconcile(d, T.save(b), 0);
    expect(stats).toMatchObject({ both: 1, first: 1, second: 1, neither: 3, partner: { n: 2, eligible: 6 } });
    expect(stats.pending.map(r => [r.code, r.a, r.b])).toEqual([
      ['P002', 'Included', 'No record'], ['P003', 'Held', 'Included'], ['P004', 'Exposed', 'No record'],
      ['P005', 'No record', 'Absent'], ['P006', 'No record', 'No record']
    ]);
    expect(JSON.stringify(stats)).not.toMatch(/"score"|"sid"|G1|strategy|baseline/);
    expect(T.reconcile(d, T.save(b), 1).neither).toBe(6);
    expect(T.save(d).checksum).toBe(prior);
    expect(() => T.reconcile(d, T.save(d), 0)).toThrow();
    const wrong = T.companion(d, 'arithmetic');
    wrong.roster[0].group = 'G2';
    expect(() => T.reconcile(d, T.save(wrong), 0)).toThrow(/rosters differ/);
    wrong.config.windows[0][0] = '2027-09-05';
    expect(() => T.reconcile(d, T.save(wrong), 0)).toThrow(/windows/);
    expect(T.reconcile(T.demo(), null, 0).partner.n).toBe(119);
    expect(() => T.reconcile(T.demo(), T.save(b), 0)).toThrow();
  });
  it('binds new player files to a study and calendar while preserving the original legacy return path', async () => {
    const d = cohort('maze', '9', 4), f = T.canonical(d, 'A');
    const fresh = play(issued(d), f), original = play(F, f);
    const token = JSON.parse(fresh.json).packet.id;
    expect(token).toMatch(/^rti1-maze-g9-a-s[a-f0-9]{16}$/);
    expect(f.lesson.lessonId).toBe('rti1-maze-g9-a');
    await expect(T.digitalRecord(T.open(T.save(d)), fresh.json, 'Standard')).resolves.toMatchObject({ code: 'P001' });
    const other = cohort('maze', '9', 4);
    other.config.study = 'ANOTHER';
    await expect(T.digitalRecord(other, fresh.json, 'Standard')).rejects.toThrow(/study/);
    other.config.study = d.config.study;
    other.config.windows[2][0] = '2028-04-16';
    await expect(T.digitalRecord(other, fresh.csv, 'Standard')).rejects.toThrow(/calendar/);
    await expect(T.digitalRecord(d, original.json, 'Standard')).rejects.toThrow(/study/);
    const oldData = JSON.parse(JSON.stringify(T.save(d).data));
    for (const k of ['rooms', 'schedule', 'assignments']) delete oldData[k];
    delete oldData.config.bindReturns;
    const old = T.open({ kind: 'packets-rti-study/1', data: oldData, checksum: F.digest(['study', oldData]) });
    expect(old.config.bindReturns).toBe(false);
    const restored = T.open(T.save(old));
    await expect(T.digitalRecord(restored, original.json, 'Standard')).resolves.toMatchObject({ code: 'P001' });
    await expect(T.digitalRecord(restored, fresh.json, 'Standard')).rejects.toThrow(/study/);
    expect(() => T.merge(restored, T.save(d))).toThrow();
  }, 60000);
  it('reads a legacy staff file and verifies a saved copy without replacing in-memory edits', () => {
    const d = populate(cohort('maze', '9', 3));
    d.config.bindReturns = false;
    const current = JSON.parse(JSON.stringify(T.save(d)));
    const { instruction, allocation, rules, ...previous } = current.data;
    const v2 = { kind: 'packets-rti-study/2', data: previous, checksum: F.digest(['study/2', previous]) };
    expect(T.open(v2)).toEqual(d);
    expect(T.verifyCopy(d, v2)).toBe(true);
    const { rooms, schedule, assignments, ...legacy } = previous;
    legacy.config = { ...legacy.config };
    delete legacy.config.bindReturns;
    const old = { kind: 'packets-rti-study/1', data: legacy, checksum: F.digest(['study', legacy]) };
    expect(T.open(old)).toEqual(d);
    expect(T.verifyCopy(d, old)).toBe(true);
    expect(current.kind).toBe('packets-rti-study/3');
    expect(() => T.open({ ...current, kind: old.kind })).toThrow();
    T.planRooms(d, 0, 'EAST', 1);
    expect(() => T.verifyCopy(d, current)).toThrow(/does not match/);
    expect(d.rooms).toHaveLength(1);
    expect(T.verifyCopy(d, JSON.parse(JSON.stringify(T.save(d))))).toBe(true);
    expect(() => T.verifyCopy(d, T.save(T.companion(d, 'arithmetic')))).toThrow();
  });
  it('tracks pending, missed and completed class periods once with atomic checklist imports', () => {
    const d = cohort();
    T.planRooms(d, 0, 'EAST', 4);
    expect(T.rosterLocked(d)).toBe(true);
    expect(() => T.planRooms(d, 0, 'EAST', 3)).toThrow();
    expect(() => T.planRooms(d, 0, 'WEST', 5)).toThrow();
    const header = T.roomTemplate(d, 0, 'EAST').split('\r\n')[0];
    const upload = [header, 'EAST,A,R001,Complete,2027-09-10,20,Yes,As planned,Reconciled,None',
      'EAST,A,R002,Complete,2027-09-10,21,No,Changed,Review,Device', 'EAST,A,R003,Missed,2027-09-10,,,,,Schedule'].join('\n');
    for (const bad of [upload.replace('21,No', ',No'), upload.replace('R003', 'R002'), upload.replace('R003', 'R005'),
      upload.replace('Schedule', 'None'), upload.replace('2027-09-10', '2027-08-01'), upload.replace('Reconciled', 'unknown')]) {
      expect(() => T.importRooms(d, 0, 'EAST', bad)).toThrow();
      expect(T.roomSummary(d, 0).pending).toBe(4);
    }
    expect(() => T.importRooms(d, 1, 'EAST', upload)).toThrow();
    expect(T.importRooms(d, 0, 'EAST', upload)).toEqual({ added: 3, copies: 0 });
    expect(T.importRooms(d, 0, 'EAST', T.roomTemplate(d, 0, 'EAST'))).toEqual({ added: 0, copies: 4 });
    expect(T.roomSummary(d, 0)).toMatchObject({ planned: 4, complete: 2, missed: 1, pending: 1, observed: 1, onTime: 1,
      review: 1, changed: 1, barriers: [['Device', 1], ['Schedule', 1]] });
    expect(() => T.importRooms(d, 0, 'EAST', upload.replace('21,No', '22,No'))).toThrow();
    const prior = JSON.parse(JSON.stringify(T.save(d)));
    T.recordRooms(d, 0, 'EAST', [{ ...d.rooms[1], minutes: 18 }], true);
    expect(T.roomSummary(d, 0).onTime).toBe(2);
    expect(() => T.merge(d, prior)).toThrow();
    const other = cohort('maze', '9', 12, 'WEST', 150);
    T.planRooms(other, 0, 'WEST', 3);
    const combined = T.merge(d, T.save(other));
    expect(T.roomSummary(combined, 0)).toMatchObject({ planned: 7, pending: 4, unplannedSites: 0 });
    expect(T.roomSummary(combined, 1).unplannedSites).toBe(2);
    expect(T.open(T.save(combined))).toEqual(combined);
  });
  it('keeps comparison series and splits separate and reports exactly why links are missing', () => {
    const d = populate(cohort('maze', '9', 5), 4), header = T.columns.join(',') + '\n';
    const near = header + 'P001,2027-09-10,READ_A,75,1,development,,,\nP002,2027-10-11,READ_A,84,0,development,,,\n' +
      'P003,2027-10-10,READ_A,82,,development,,,\nP004,2027-09-10,READ_A,67,1,holdout,,,\nP005,2027-09-10,READ_A,45,1,development,,,';
    const later = header + 'P001,2028-02-10,READ_B,93,0,development,,,';
    T.setOutcomes(d, 0, near);
    T.setOutcomes(d, 0, later);
    expect(T.criteria(d, 0)).toEqual(['READ_A', 'READ_B']);
    expect(() => T.evidence(d, 0, 'development', 6, 'near')).toThrow(/comparison/);
    const evidence = (name, timing) => T.evidence(d, 0, 'development', 6, timing, undefined, name);
    expect(evidence('READ_A', 'near')).toMatchObject({ n: 2, available: 4, outside: 1, noBenchmark: 1, unpaired: 2, unlabeled: 1, withoutOutcome: 0 });
    expect(evidence('READ_B', 'later')).toMatchObject({ n: 1, available: 1, outside: 0, noBenchmark: 0, unpaired: 0, unlabeled: 0, withoutOutcome: 3 });
    expect(evidence('READ_B', 'near').n).toBe(0);
    expect(() => evidence('UNKNOWN', 'near')).toThrow();
    const replacement = T.outcomeBatch(d, 0, near.replace('75,1', '79,0'));
    expect(replacement).toMatchObject({ replaced: 5, added: 5, criterion: 'READ_A' });
    expect(d.outcomes[0].value).toBe(75);
    expect(() => T.setOutcomes(d, 0, near.replace('holdout', 'development'))).toThrow(/split/);
    expect(() => T.setOutcomes(d, 0, near.replace('READ_A', 'READ_B'))).toThrow();
    expect(d.outcomes).toHaveLength(6);
    d.outcomes = replacement.outcomes;
    expect(T.merge(d, T.save(d)).outcomes).toEqual(d.outcomes);
    expect(T.open(T.save(d)).outcomes.find(r => r.criterion === 'READ_A').value).toBe(79);
    const template = T.outcomeTemplate(d);
    expect(template).toContain('P004,,,,,holdout,,,');
    expect(template).not.toMatch(/READ_A|READ_B|2027-|2028-/);
    T.setOutcomes(d, 0, header + 'P001,2027-09-10,READ_A,75,1,development,,,');
    const restored = T.open(T.save(d));
    expect(T.outcomeTemplate(restored)).toBe(template);
    expect(() => T.setOutcomes(restored, 2, header + 'P004,2028-05-10,OTHER,75,1,development,,,')).toThrow(/split/);
  });
  it('assigns a reproducible opening roster once with proportionate site counts and portable codes', () => {
    const a = cohort('maze', '9', 35), b = cohort('maze', '9', 28, 'WEST', 35);
    const d = T.merge(a, T.save(b));
    T.allocate(d, 30);
    expect(d.splits).toHaveLength(63);
    expect(d.splits.filter(r => r.split === 'holdout')).toHaveLength(19);
    for (const site of ['EAST', 'WEST']) {
      const codes = new Set(d.roster.filter(r => r.site === site).map(r => r.code));
      const n = d.splits.filter(r => r.split === 'holdout' && codes.has(r.code)).length;
      expect(Math.abs(n - codes.size * .3)).toBeLessThan(1);
    }
    const csv = T.allocationCsv(d), other = T.companion(d, 'arithmetic');
    expect(csv).not.toMatch(/WEST|EAST|score|risk/);
    expect(() => T.allocate(d, 30)).toThrow();
    expect(() => T.setRoster(d, 'code,site\nP001,EAST')).toThrow();
    expect(() => T.allocate(other, csv.split('\r\n').slice(0, -1).join('\n'))).toThrow();
    expect(() => T.allocate(other, csv.replace('P002', 'P001'))).toThrow();
    expect(() => T.allocate(other, csv.replace('P002', 'P999'))).toThrow();
    expect(other.splits).toHaveLength(0);
    T.allocate(other, csv);
    expect(other.splits).toEqual(d.splits);
    expect(T.reconcile(d, T.save(other), 0).splitConflict).toBe(false);
    const different = T.companion(d, 'arithmetic');
    T.allocate(different, 0);
    const comparison = T.reconcile(d, T.save(different), 0);
    expect(comparison.splitConflict).toBe(true);
    expect(JSON.stringify(comparison)).not.toMatch(/holdout|development/);
    expect(T.allocationCsv(T.open(T.save(d)))).toBe(csv);
    expect(T.allocationCsv(T.merge(d, T.save(d)))).toBe(csv);
    expect(() => T.allocate(a, 0.5)).toThrow();
    expect(() => T.allocate(a, 101)).toThrow();
    expect(() => T.allocate(T.demo(), 0)).toThrow();
  });
  it('fixes threshold and timing before any criterion import, including correlation-only studies', () => {
    const d = cohort('maze', '9', 4), plan = { season: 0, criterion: 'REF', plan: 'PR01', timing: 'near', cut: 0 };
    expect(() => T.registerRule(d, plan)).toThrow();
    T.allocate(d, 'code,split\nP001,holdout\nP002,holdout\nP003,development\nP004,development');
    T.registerRule(d, plan);
    T.registerRule(d, { ...plan, criterion: 'FUTURE', timing: 'later', cut: null });
    expect(() => T.registerRule(d, { ...plan, cut: 99 })).toThrow();
    expect(() => T.registerRule(d, { ...plan, criterion: 'BAD', cut: NaN })).toThrow();
    expect(() => T.registerRule(d, { ...plan, criterion: 'BAD', plan: 'with spaces' })).toThrow();
    populate(d);
    const header = T.columns.join(',') + '\n';
    T.setOutcomes(d, 0, header + 'P001,2027-09-11,REF,90,0,holdout,,,\nP002,2027-09-11,REF,10,1,holdout,,,');
    T.setOutcomes(d, 0, header + 'P001,2028-02-03,FUTURE,80,1,holdout,,,');
    expect(() => T.setOutcomes(d, 1, header + 'P001,2028-02-03,FUTURE,80,1,development,,,')).toThrow();
    expect(() => T.registerRule(d, { ...plan, criterion: 'ANOTHER' })).toThrow();
    const f = T.open(T.save(d)), run = (cut, timing, name = 'REF') => T.evidence(f, 0, 'holdout', cut, timing, undefined, name);
    expect(run(0, 'near')).toMatchObject({ rule: plan, n: 2, classification: { fp: 1, fn: 1 } });
    expect(run(null, 'later', 'FUTURE')).toMatchObject({ n: 1, classification: null, groups: [] });
    expect(() => run(1, 'near')).toThrow(/recorded/);
    expect(() => run(0, 'later')).toThrow(/recorded/);
    expect(() => run(0, 'later', 'FUTURE')).toThrow(/recorded/);
    expect(() => T.merge(f, T.save(cohort('maze', '9', 4, 'NORTH', 4)))).toThrow(/comparison plans/);
    const file = JSON.parse(JSON.stringify(T.save(d)));
    file.data.rules[0].fp = 'old';
    file.checksum = F.digest(['study/3', file.data]);
    expect(() => T.open(file)).toThrow(/version/);
    expect(T.verifyCopy(f, T.save(d))).toBe(true);
  });
  it('accounts for unmatched assigned students even with neither record and withholds small comparison medians', () => {
    const d = cohort('maze', '9', 24);
    T.allocate(d, 0);
    populate(d, 22);
    const lines = [T.columns.join(','), ...d.roster.slice(0, 10).map(r => r.code + ',2027-09-11,READ,80,,development,,,'),
      'P011,2028-02-03,READ,80,0,development,,,', 'P023,2027-09-10,READ,60,1,development,,,'];
    T.setOutcomes(d, 0, lines.join('\n'));
    const a = T.evidence(d, 0, 'development', null, 'near');
    expect(a).toMatchObject({ n: 10, unlabeled: 10, linkage: { assigned: 24, unlinked: 12, matchedMedian: 4.5, unlinkedMedian: 15.5 } });
    expect(a.linkage.missing).toHaveLength(14);
    expect(a.linkage.missing.map(r => r.status)).toEqual(['Outside date range', ...Array(11).fill('No outcome'), 'No usable benchmark', 'Neither record usable']);
    expect(JSON.stringify(a.linkage.missing)).not.toMatch(/risk|score|value|group|split/);
    T.setOutcomes(d, 0, lines.slice(0, 10).join('\n'));
    const b = T.evidence(d, 0, 'development', null, 'near');
    expect(b.linkage).toMatchObject({ assigned: 24, matchedMedian: null, unlinkedMedian: null });
  });
  it('matches each scheduled probe on its actual date and preserves missed and future slots', () => {
    const d = cohort(), plan = T.demo().plans[0];
    T.log(d, 'plans', plan);
    const draft = T.scheduleTemplate(d, '2027-09-23', 11, 14);
    expect(draft.split('\r\n')).toHaveLength(12);
    expect(d.schedule).toEqual([]);
    const rows = draft.split('\r\n');
    expect(rows[2]).toBe('P001,2027-10-07,');
    expect(() => T.scheduleBatch(d, draft + '\n' + rows[1])).toThrow();
    expect(() => T.scheduleBatch(d, draft.replace('P001', 'P002'))).toThrow();
    expect(() => T.scheduleBatch(d, draft.replace('2027-09-23,', '2027-09-23,2027-10-07'))).toThrow();
    expect(() => T.scheduleBatch(d, draft.replace('2027-09-23,', '2027-09-01,'))).toThrow();
    expect(() => T.scheduleTemplate(d, '2028-07-01', 10, 14)).toThrow();
    d.schedule = T.scheduleBatch(d, draft).schedule;
    expect(T.scheduleBatch(d, draft)).toMatchObject({ copies: 11, added: 0, moved: 0 });
    T.append(d, [sample(d, 0, 'D', '2027-09-14'), sample(d, 0, 'E', '2027-09-23'), sample(d, 0, 'F', '2027-10-08'),
      sample(d, 0, 'G', '2027-10-21', 'Interrupted')]);
    T.miss(d, { code: 'P001', letter: 'H', date: '2027-11-04', reason: 'Absent' });
    T.miss(d, { code: 'P001', letter: 'I', date: '2027-11-18', reason: 'Exposed without score' });
    expect(T.monitoring(d, '2027-09-21').due).toBe(0);
    expect(T.monitoring(d, '2027-11-19')).toMatchObject({ due: 5, usable: 1, counts: { Held: 1, 'No record': 1, Absent: 1, Exposed: 1, Upcoming: 6 } });
    const file = JSON.parse(JSON.stringify(T.save(d)));
    const shift = T.scheduleBatch(d, rows[0] + '\n' + rows[2] + '2027-10-08');
    expect(shift).toMatchObject({ added: 0, moved: 1 });
    d.schedule = shift.schedule;
    expect(T.monitoring(d, '2027-11-19')).toMatchObject({ due: 5, usable: 2, moved: 1 });
    T.log(d, 'plans', { ...plan, code: 'P002' });
    expect(T.monitoring(d, '2027-11-19')).toMatchObject({ started: 2, unscheduled: ['P002'] });
    expect(T.open(T.save(d))).toEqual(d);
    expect(() => T.merge(d, file)).toThrow();
    expect(T.merge(d, T.save(d)).schedule).toHaveLength(11);
  });
  it('randomizes once within sites and keeps the assigned extra form out of instructional trends', () => {
    const d = T.merge(cohort('maze', '9', 21), T.save(cohort('maze', '9', 19, 'WEST', 21)));
    const source = 'code\n' + d.roster.map(r => r.code).join('\n');
    T.assignForms(d, 0, 'D', source);
    const a = T.comparisonStatus(d, 0);
    expect(a).toMatchObject({ benchmarkFirst: 20, missing: 40, asAssigned: 0 });
    for (const site of ['EAST', 'WEST']) {
      const ids = new Set(d.roster.filter(r => r.site === site).map(r => r.code));
      const n = a.rows.filter(r => ids.has(r.code) && r.first === 'A').length;
      expect(Math.abs(2 * n - ids.size)).toBe(1);
    }
    expect(() => T.assignForms(d, 0, 'E', source)).toThrow();
    expect(() => T.assignForms(d, 1, 'D', source)).toThrow();
    expect(T.rotation(d, 'P027').next).toBe('E');
    expect(T.rotation(d, 'P027').reserved.has('D')).toBe(true);
    expect(T.rosterLocked(d)).toBe(true);
    expect(T.open(JSON.parse(JSON.stringify(T.save(d)))).assignments).toEqual(d.assignments);
    T.log(d, 'plans', { ...T.demo().plans[0], date: '2027-09-01' });
    const observations = [];
    for (const [i, r] of a.rows.entries()) {
      observations.push(sample(d, i, 'A', '2027-09-15'));
      if (!i) continue;
      const first = r.first === 'D';
      const when = i === 1 ? '2027-09-15' : i === 2 ? '2027-09-24' :
        (i === 3 ? !first : first) ? '2027-09-08' : '2027-09-22';
      observations.push(sample(d, i, 'D', when, i === 4 ? 'Modified' : 'Standard'));
      observations.push(sample(d, i, 'G', '2027-09-13'));
    }
    T.append(d, observations);
    const status = T.comparisonStatus(d, 0);
    expect(status).toMatchObject({ asAssigned: 35, reversed: 1, sameDay: 1, late: 1, held: 1, missing: 1 });
    const e = T.evidence(d, 0, 'development', 10, 'near');
    expect(e.forms).toHaveLength(1);
    expect(e.forms[0]).toMatchObject({ letter: 'D', n: 36 });
    expect(T.audit(d).monitor).toHaveLength(39);
    expect(T.audit(d).comparison[0]).toHaveLength(38);
    T.append(d, [sample(d, 0, 'D', '2027-09-10')]);
    expect(T.progress(d, 'P001')[0].n).toBe(0);
    d.schedule = T.scheduleBatch(d, 'code,scheduled,rescheduled\nP001,2027-09-10,').schedule;
    expect(T.monitoring(d, '2027-09-20').usable).toBe(0);
    expect(T.merge(d, T.save(d)).assignments).toEqual(d.assignments);
    const conflict = T.open(T.save(d));
    conflict.assignments[0].order = conflict.assignments[0].order === 'probe' ? 'benchmark' : 'probe';
    expect(() => T.merge(d, T.save(conflict))).toThrow();
  });
  it('rejects intervention students, exposure, duplicates, unknown codes and reused comparison forms', () => {
    const d = cohort(), pair = 'code\nP001\nP002';
    expect(() => T.assignForms(d, 0, 'A', pair)).toThrow();
    expect(() => T.assignForms(d, 0, 'D', pair + '\nP002')).toThrow();
    expect(() => T.assignForms(d, 0, 'D', pair + '\nX999')).toThrow();
    T.miss(d, { code: 'P002', date: '2027-09-15', letter: 'D', reason: 'Exposed without score' });
    expect(() => T.assignForms(d, 0, 'D', pair)).toThrow();
    T.log(d, 'plans', T.demo().plans[0]);
    expect(() => T.assignForms(d, 0, 'F', pair)).toThrow();
    T.append(d, [sample(d, 2)]);
    expect(() => T.assignForms(d, 0, 'E', 'code\nP002\nP003')).toThrow();
    expect(d.assignments).toHaveLength(0);
    expect(T.comparisonStatus(d, 0)).toBeNull();
  });
  it('keeps intervention phases distinct and carries logged attendance through a file', () => {
    const d = T.demo(), plan = d.plans[0];
    expect(T.progress(d, 'P001')[0]).toMatchObject({ n: 11, regular: true, delivered: 10, minutes: 200, planned: 220 });
    T.log(d, 'plans', { ...plan, date: '2027-11-01' });
    const phases = T.progress(d, 'P001');
    expect(phases).toHaveLength(2);
    expect(phases[0].n + phases[1].n).toBe(11);
    expect(phases[0].fit).toBeNull();
    expect(() => T.log(d, 'plans', plan)).toThrow();
    expect(() => T.log(d, 'visits', { ...d.visits[0], date: '2027-09-11' })).toThrow();
    const actual = cohort();
    T.log(actual, 'plans', plan);
    T.log(actual, 'visits', d.visits[0]);
    T.log(actual, 'reviews', { code: 'P001', date: '2027-09-30', next: '2027-10-28', action: 'Continue', note: 'Review transfer task.' });
    expect(T.open(T.save(actual))).toEqual(actual);
  });
  it('ends the trend on a conclusion, preserves later observations and detects missing dates in a new phase', () => {
    const d = cohort(), p = T.demo().plans[0];
    T.log(d, 'plans', p);
    T.log(d, 'reviews', { code: p.code, date: '2027-10-07', action: 'Conclude', next: '2027-10-21', note: 'Team review' });
    const visit = { code: p.code, minutes: 20, attendance: 'Present', fidelity: 'As planned', note: '' };
    for (const date of ['2027-10-07', '2027-10-08']) T.log(d, 'visits', { ...visit, date });
    T.append(d, [sample(d, 0, 'D', '2027-10-07'), sample(d, 0, 'E', '2027-10-08'), sample(d, 0, 'F', '2027-10-15')]);
    expect(T.scheduleTemplate(d, '2027-10-07', 2, 1)).toBe('code,scheduled,rescheduled\r\nP001,2027-10-07,');
    expect(() => T.visitTemplate(d, '2027-10-09')).toThrow();
    T.log(d, 'plans', { ...p, date: '2027-10-14' });
    d.schedule = T.scheduleBatch(d, 'code,scheduled,rescheduled\nP001,2027-10-06,2027-10-07\nP001,2027-10-08,').schedule;
    expect(() => T.scheduleTemplate(d, '2027-10-07', 1, 1)).toThrow();
    const restored = T.open(T.save(d));
    const [a, b] = T.progress(restored, p.code);
    expect(a).toMatchObject({ n: 1, closed: '2027-10-07', minutes: 20, delivered: 1 });
    expect(a.afterPoints.map(r => r.letter)).toEqual(['E']);
    expect(a.afterVisits.map(r => r.date)).toEqual(['2027-10-08']);
    expect(b).toMatchObject({ n: 1, closed: null, minutes: 0, afterPoints: [] });
    const coverage = T.monitoring(restored, '2027-10-21');
    expect(coverage).toMatchObject({ started: 1, phases: 2, gaps: [{ code: p.code, date: '2027-10-14' }], due: 2 });
    expect(coverage.rows.map(r => r.check)).toEqual(['', 'After conclusion']);
    expect(T.visitTemplate(restored, '2027-10-15')).toContain('P001');
  });
  it('drafts instruction by weekday, selected code and active phase and accepts only an intact calendar', () => {
    const d = cohort(), p = T.demo().plans[0];
    T.log(d, 'plans', p);
    T.log(d, 'plans', { ...p, code: 'P002', date: '2027-09-22', target: '2027-09-23' });
    T.log(d, 'plans', { ...p, code: 'P001', date: '2027-09-28', minutes: 25 });
    T.log(d, 'reviews', { code: p.code, date: '2027-09-30', action: 'Conclude', next: '2027-10-04', note: 'Team follow-up' });
    const draft = T.instructionTemplate(d, '2027-09-20', '2027-10-08', [2, 4]);
    expect(draft.split('\r\n')).toEqual(['code,date,minutes', 'P001,2027-09-21,20', 'P001,2027-09-23,20', 'P002,2027-09-23,20',
      'P001,2027-09-28,25', 'P001,2027-09-30,25']);
    expect(T.instructionTemplate(d, '2027-09-20', '2027-10-08', [4], ['P002'])).toBe('code,date,minutes\r\nP002,2027-09-23,20');
    expect(() => T.instructionTemplate(d, '2027-09-20', '2027-10-08', [2], ['P003'])).toThrow();
    expect(() => T.instructionTemplate(d, '2027-09-20', '2027-10-08', [])).toThrow();
    expect(() => T.instructionBatch(d, draft + '\r\nP001,2027-09-21,20')).toThrow();
    expect(() => T.instructionBatch(d, draft + '\r\nP001,2027-09-20,20')).toThrow();
    expect(() => T.instructionBatch(d, draft.replace('P001', 'P099'))).toThrow();
    expect(() => T.instructionBatch(d, draft.replace('25', '0'))).toThrow();
    const batch = T.instructionBatch(d, draft);
    expect(batch).toMatchObject({ added: 5, copies: 0, check: 0, minutes: 110 });
    expect(d.instruction).toHaveLength(0);
    d.instruction = batch.instruction;
    expect(T.instructionBatch(d, draft)).toMatchObject({ added: 0, copies: 5 });
    expect(() => T.instructionBatch(d, draft.replace('25', '26'))).toThrow(/Different minutes/);
    expect(() => T.instructionTemplate(d, '2027-09-20', '2027-10-08', [2, 4])).toThrow(/No new/);
    expect(T.instructionCsv(T.open(T.save(d)).instruction)).toBe(draft);
    expect(T.merge(d, T.save(d)).instruction).toHaveLength(5);
    expect(T.delivery(d, '2027-10-05').unscheduled).toEqual([]);
    const extra = T.instructionBatch(d, 'code,date,minutes\nP001,2027-10-06,25');
    expect(extra.check).toBe(1);
    expect(extra.instruction).toHaveLength(6);
  });
  it('keeps missing logs, extra days and excess minutes distinct from verified instructional delivery', () => {
    const d = cohort(), plan = T.demo().plans[0];
    T.log(d, 'plans', plan);
    T.log(d, 'plans', { ...plan, code: 'P002' });
    d.instruction = T.instructionBatch(d, T.instructionTemplate(d, '2027-09-21', '2027-09-29', [1,2,3,4,5], ['P001'])).instruction;
    T.importVisits(d, 'code,date,attendance,minutes,fidelity\nP001,2027-09-21,Present,50,As planned\nP001,2027-09-22,Absent,0,Not delivered\n' +
      'P001,2027-09-23,Canceled,0,Not delivered\nP001,2027-09-24,Present,10,Partial\nP002,2027-09-24,Present,20,As planned\nP001,2027-09-29,Present,20,As planned');
    const audit = T.delivery(d, '2027-09-27');
    expect(audit).toMatchObject({ due: 5, logged: 4, delivered: 2, asPlanned: 1, missing: 1, absent: 1, canceled: 1,
      upcoming: 2, actualMinutes: 60, plannedMinutes: 100, creditedMinutes: 30, missingMinutes: 20, unscheduled: [{ code: 'P002', date: '2027-09-21' }] });
    expect(audit.rows[4]).toMatchObject({ status: 'Missing log', actual: null });
    expect(audit.rows[6]).toMatchObject({ status: 'Upcoming', actual: null });
    expect(audit.extra).toHaveLength(1);
    expect(T.delivery(d, '2027-09-27', 'P001').extra).toHaveLength(0);
    expect(() => T.delivery(d, '2027-09-35')).toThrow();
    expect(T.monitoring(d, '2027-09-28').due).toBe(0);
    const follow = T.missingLogs(d, '2027-09-27');
    expect(follow).toBe('code,date,attendance,minutes,fidelity\r\nP001,2027-09-27,,,');
    expect(T.visitTemplate(d, '2027-09-27')).toBe(follow);
    expect(T.visitTemplate(d, '2027-09-27', false)).toContain('P002');
    expect(() => T.visitTemplate(d, '2027-09-23')).toThrow();
    T.importVisits(d, follow.replace(/,,,$/, ',Present,20,As planned'));
    expect(T.delivery(d, '2027-09-27')).toMatchObject({ logged: 5, delivered: 3, missing: 0, creditedMinutes: 50 });
    expect(() => T.missingLogs(d, '2027-09-27')).toThrow();
  });
  it('round-trips the proposed year with two distinct studies, 1,080 usable benchmarks, 330 probes and 1,200 daily logs', () => {
    const d = T.study({ study: 'PILOT27', grade: '9', measure: 'maze', year: 2027, windows: [
      ['2027-09-13', '2027-09-24'], ['2028-01-10', '2028-01-21'], ['2028-05-08', '2028-05-19']
    ] });
    T.setRoster(d, 'code,site\n' + Array.from({ length: 200 }, (_, i) => 'P' + String(i + 1).padStart(3, '0') + ',EAST').join('\n'));
    const m = T.companion(d, 'arithmetic');
    T.allocate(d, 0);
    T.allocate(m, T.allocationCsv(d));
    T.registerRule(d, { season: 0, plan: 'R01', criterion: 'OUTCOME', timing: 'near', cut: 12 });
    T.registerRule(d, { season: 0, plan: 'R01', criterion: 'OUTCOME_SPRING', timing: 'later', cut: 12 });
    T.assignForms(d, 0, 'D', 'code\n' + d.roster.slice(30, 70).map(r => r.code).join('\n'));
    const codeAt = i => d.roster[i].code;
    const day = i => new Date(Date.UTC(2027, 9, 4 + i)).toISOString().slice(0, 10);
    const bench = ['2027-09-16', '2028-01-12', '2028-05-09'];
    for (const [s, date] of bench.entries()) {
      const letter = 'ABC'[s];
      T.planRooms(d, s, 'EAST', 10);
      const checklists = T.roomTemplate(d, s, 'EAST').split('\r\n').map((row, i) => !i ? row :
        row.replace('Pending,,,,,,', ['Complete', date, i === 10 ? 21 : 19, i < 3 ? 'Yes' : 'No', 'As planned', 'Reconciled', 'None'].join(',')));
      expect(T.importRooms(d, s, 'EAST', checklists.join('\n')).added).toBe(10);
      T.append(d, Array.from({ length: 180 }, (_, i) => sample(d, i, letter, date)));
      T.append(m, Array.from({ length: 180 }, (_, i) => {
        const a = sample(m, i, letter, date);
        const correct = i % 29, digits = F.get('arithmetic', '9', letter).items.filter(v => !v.practice)
          .slice(0, correct).reduce((n, item) => n + item.answer.length, 0);
        return { ...a, correct, attempted: 29, score: Math.round(digits / 2), digits };
      }));
    }
    T.setOutcomes(d, 0, [T.columns.join(','), ...Array.from({ length: 162 }, (_, i) =>
      [codeAt(i), '2027-09-20', 'OUTCOME', i + 1, i < 24 ? 1 : 0, 'development', '', '', ''].join(','))].join('\n'));
    T.setOutcomes(d, 0, [T.columns.join(','), ...Array.from({ length: 150 }, (_, i) =>
      [codeAt(i), '2028-05-16', 'OUTCOME_SPRING', i + 11, i < 21 ? 1 : 0, 'development', '', '', ''].join(','))].join('\n'));
    const orders = new Map(d.assignments.map(r => [r.code, r.order]));
    T.append(d, Array.from({ length: 40 }, (_, i) => sample(d, i + 30, 'D', orders.get(codeAt(i + 30)) === 'probe' ? '2027-09-14' : '2027-09-20')));
    for (const person of d.roster.slice(0, 30)) {
      T.log(d, 'plans', { code: person.code, date: day(0), target: day(145), minutes: 20, frequency: 2,
        size: 5, focus: 'Reading', strategy: 'Model main idea', baseline: 14, goal: 20 });
    }
    d.schedule = T.scheduleBatch(d, T.scheduleTemplate(d, day(0), 11, 14)).schedule;
    for (let k = 0; k < 11; k++) {
      T.append(d, Array.from({ length: 30 }, (_, i) => sample(d, i, T.rotation(d, codeAt(i)).next, day(14 * k))));
    }
    d.instruction = T.instructionBatch(d, T.instructionTemplate(d, day(0), day(139), [1, 3])).instruction;
    expect(T.delivery(d, day(139))).toMatchObject({ missing: 1200, due: 1200, logged: 0, plannedMinutes: 24000 });
    const lines = ['code,date,attendance,minutes,fidelity'];
    for (let k = 0; k < 40; k++) {
      const date = day(Math.floor(k / 2) * 7 + k % 2 * 2);
      for (const r of T.visitTemplate(d, date).split('\r\n').slice(1)) lines.push(r.replace(/,,,$/, ',Present,20,As planned'));
    }
    const data = lines.join('\r\n');
    expect(() => T.importVisits(d, data + '\nP031,2027-10-04,Absent,0,Not delivered')).toThrow();
    expect(d.visits).toHaveLength(0);
    expect(T.importVisits(d, data)).toEqual({ added: 1200, copies: 0 });
    expect(T.importVisits(d, data)).toEqual({ added: 0, copies: 1200 });
    expect(() => T.importVisits(d, data.replace('Present,20', 'Absent,20'))).toThrow();
    expect(() => T.importVisits(d, data.replace('Present,20', 'Present,18'))).toThrow();
    const restored = T.open(JSON.parse(JSON.stringify(T.save(d))));
    expect(restored.visits).toHaveLength(1200);
    expect(T.delivery(restored, day(139))).toMatchObject({ due: 1200, delivered: 1200, missing: 0, extra: [], creditedMinutes: 24000 });
    expect(T.audit(restored).good.flat()).toHaveLength(540);
    expect(T.audit(T.open(T.save(m))).good.flat()).toHaveLength(540);
    expect(T.summary(restored, 0)).toMatchObject({ n: 180, eligible: 200, held: 0 });
    for (let i = 0; i < 3; i++) {
      expect(T.reconcile(restored, T.save(m), i)).toMatchObject({ both: 180, neither: 20, first: 0, second: 0 });
      expect(T.roomSummary(restored, i)).toMatchObject({ planned: 10, complete: 10, observed: 2, onTime: 9, pending: 0 });
    }
    const e = T.evidence(restored, 0, 'development', 12, 'near', undefined, 'OUTCOME');
    expect(T.evidence(restored, 0, 'development', 12, 'later', undefined, 'OUTCOME_SPRING')).toMatchObject({ n: 150, withoutOutcome: 30 });
    expect(e).toMatchObject({ n: 162, unpaired: 0 });
    expect(e.planned).toMatchObject({ asAssigned: 40, reversed: 0, missing: 0, late: 0 });
    expect(e.forms[0]).toMatchObject({ n: 40, before: { n: 20 }, after: { n: 20 } });
    const ag = T.audit(restored);
    expect(ag.monitor).toHaveLength(330);
    expect(ag.comparison[0]).toHaveLength(40);
    expect(T.monitoring(restored, '2028-05-19')).toMatchObject({ due: 330, usable: 330, started: 30, unscheduled: [] });
    for (let i = 0; i < 30; i++) expect(T.progress(restored, codeAt(i), ag)[0]).toMatchObject({ n: 11, regular: true, minutes: 800 });
    expect(T.reference(restored, T.freeze(restored, 0, 'R01', '2027-10-21', true), 0).n).toBe(180);
  }, 60000);
  it('checks tied ROC ranks, zero variance, intervals and direction of improvement', () => {
    const rows = [{ score: 1, risk: 1 }, { score: 2, risk: 0 }, { score: 2, risk: 1 }, { score: 3, risk: 0 }];
    const c = S.classification(rows, 2, false);
    expect(c).toMatchObject({ auc: 0.875, tp: 2, tn: 1, fn: 0, fp: 1 });
    expect(c.sensitivity.lo).toBeCloseTo(0.34238, 4);
    expect(c.aucCI[0]).toBeCloseTo(0.875 - 1.95996398454 * Math.sqrt(1 / 32), 8);
    expect(c.aucCI[1]).toBe(1);
    expect(S.classification([{ score: 0, risk: 0 }, { score: 1, risk: 1 }], 1, true).aucCI).toBeNull();
    expect(S.classification(rows, 2, true).auc).toBe(0.125);
    expect(S.distribution([0, 10, 20, 30, 40], true).marks).toEqual([36, 30, 20, 10, 4]);
    expect(S.agreement([[1, 2], [2, 3], [3, 4]]).concordance).toBeCloseTo(4 / 7);
    expect(S.regression([[1, 0], [2, 0]]).r).toBeNull();
    expect(S.regression([[1, 2], [1, 5]])).toBeNull();
    expect(S.regression([[1, 2], [2, 4], [4, 8]]).slope).toBe(2);
  });
  it('exposes the page on the hub and in Results and includes the assets in standalone delivery', () => {
    const p = require('../dev-tools/build_packets_site.cjs').plan({ pages: ['packets.html', 'packets-results.html', 'packets-rti.html'] });
    for (const page of ['packets.html', 'packets-results.html', 'packets-page.js']) expect(read(page)).toContain('packets-rti.html');
    for (const file of [...html.matchAll(/(?:src|href)="([^"]+\.(?:css|js))"/g)].map(m => m[1])) {
      expect(p.files.has(file)).toBe(true);
      if (file.includes('rti')) expect(read(file)).not.toMatch(/innerHTML|localStorage|sessionStorage|fetch\(|XMLHttpRequest/);
    }
    expect(html).toContain("connect-src 'none'");
    expect(html).not.toMatch(/<form\b|<script(?! src)|\son\w+=/);
    expect(path.basename(p.pages.find(s => s.includes('rti')))).toBe('packets-rti.html');
  });
  it('Phase B hardening: neutralizes CSV formulas in packets-rti.js, revives last 3 JSON.parse sites, and guards packets-open download cleanup', () => {
    const rtiJs = read('packets-rti.js');
    const fnMatch = rtiJs.match(/const csvCell = v => \{[\s\S]*?\n  \};/);
    expect(fnMatch).toBeTruthy();
    const csvCell = new Function(fnMatch[0] + '\nreturn csvCell;')();
    expect(csvCell('=HYPERLINK("x")')).toBe('"\'=HYPERLINK(""x"")"');
    expect(csvCell('+1+1')).toBe('"\'+1+1"');
    expect(csvCell('-2+3')).toBe('"\'-2+3"');
    expect(csvCell('@SUM(A1)')).toBe('"\'@SUM(A1)"');
    expect(csvCell('\t=1')).toBe('"\'\t=1"');
    expect(csvCell('\r=1')).toBe('"\'\r=1"');
    expect(csvCell('  =1')).toBe('"\'  =1"');
    expect(csvCell('P001,EAST')).toBe('"P001,EAST"');
    expect(csvCell(null)).toBe('""');
    expect(rtiJs).toContain('[r.code, r.site].map(csvCell).join');
    expect(rtiJs).toContain('rows.map(row => row.map(csvCell).join');
    expect(rtiJs).toContain('rows.map(r => r.map(csvCell).join');

    const diOut = require('../packets_di_audio_refresher.js').buildStudentChainRefresherHtml({
      title: 'T', steps: [{ word: 'cat', change: 'Start' }, { word: 'hat', change: 'c->h' }], includeModel: true
    });
    const diScript = diOut.match(/<script>([\s\S]*?)<\/script>/)[1];
    expect(() => new Function(diScript)).not.toThrow();
    expect(diScript).toContain('chain-data").textContent, function(k, v)');
    expect(diScript).toContain('__proto__');

    expect(read('packets_sound_teach_studio.js')).toContain('sts-data").textContent, function(k, v)');
    expect(read('packets_qr_crypto.js')).toContain('JSON.parse(packed(), function (k, v)');
    const openJs = read('packets-open.js');
    expect(openJs).toMatch(/try\s*\{\s*a\.click\(\);\s*\}\s*finally\s*\{\s*if \(a\.parentNode\) a\.parentNode\.removeChild\(a\);/);
  });
});
