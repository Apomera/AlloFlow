// 2026-12-09 (owner): RAN round. Pictures in Kindergarten, a practice row that is not the first timed row, a choice of what to
// name, a caution when many items are wrong, and follow-up advice with no made-up target time.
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
const F = require(path.join(ROOT, 'packets_followup.js'));
const DX = require(path.join(ROOT, 'packets_docx.js'));
const Z = require(path.join(ROOT, 'packets_zip.js'));

const bankWindow = { window: {} };
vm.runInNewContext(read('psychometric_literacy_probes.js'), bankWindow, { filename: 'psychometric_literacy_probes.js' });
const banks = { RAN_PROBE_BANKS: bankWindow.window.RAN_PROBE_BANKS };
const form = (grade, f, ranType) => PC.getLiteracyCbmFormData({ kind: 'RAN', grade, form: f, banks, ranType });
const sheet = (id, ranType) => new JSDOM(PC.buildLiteracyCbmExaminerHtml('RAN', id, { banks, ranType }).html).window.document;
const result = (o) => PC.buildLiteracyCbmResultJson({ kind: 'RAN', grade: 'K', form: 'A', banks, learner: 'Kit', attempted: 50, errors: 0, elapsedS: 50, date: '2026-12-09', ...o });
const session = async (o) => { const f = result(o); return (await RR.read(f.json, { name: f.filename })).sessions[0]; };
const followup = (s, opts) => F.analyzeFollowup({ scope: 'student', learner: { key: 'kit', label: 'Kit', sessions: [s] } }, { reader: RR, ...opts }).targets.cbm_lnf_ran;

function openPage(file) {
  const dom = new JSDOM(read(file), { url: 'https://packets.test/' + file, runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window, d = w.document;
  for (const s of d.querySelectorAll('script[src]')) w.eval(read(s.getAttribute('src')));
  const pick = (id, value, type = 'change') => { const n = d.getElementById(id); n.value = value; n.dispatchEvent(new w.Event(type, { bubbles: true })); };
  return { w, d, pick, text: (id) => d.getElementById(id).textContent };
}

describe('what the student names', () => {
  it('follows the grade, and never asks a kindergartner to read words', () => {
    expect(['K', '1', '2'].map((g) => form(g, 'A').ranType)).toEqual(['pictures', 'letters', 'numbers']);
    for (const f of ['A', 'B', 'C']) {
      const d = sheet('K-' + f);
      const student = d.querySelector('[data-cbm-page="student"]');
      const cells = [...student.querySelectorAll('.stim-cell')];
      expect(cells).toHaveLength(55);
      expect(cells.every((c) => c.querySelector('svg[role="img"][aria-label]') && c.textContent === '')).toBe(true);
      expect(student.textContent).not.toMatch(/\b(red|blue|green|yellow|black)\b/);
    }
  });

  it('keeps 50 items, 10 of each, whichever kind is picked', () => {
    for (const t of ['pictures', 'letters', 'numbers']) for (const f of ['A', 'B', 'C']) {
      const fd = form('1', f, t);
      expect(fd.ranType).toBe(t);
      const counts = {};
      fd.items.forEach((it) => { counts[it.label] = (counts[it.label] || 0) + 1; });
      expect(Object.values(counts)).toEqual([10, 10, 10, 10, 10]);
    }
  });

  it('the teacher sheet names the pictures, and the Word sheet shows them', () => {
    expect(sheet('K-A').querySelector('[data-cbm-page="examiner"]').textContent).toContain('fish');
    const res = DX.buildLiteracyCbmDocx({ kind: 'RAN', grade: 'K', form: 'A', formData: form('K', 'A') }, { zip: Z });
    const bytes = Buffer.from(res.bytes).toString('latin1');
    expect((bytes.match(/PK\x03\x04[\s\S]{26}word\/media\/image\d\.png/g) || []).length).toBe(5);
    const plain = DX.buildLiteracyCbmDocx({ kind: 'RAN', grade: '1', form: 'A', formData: form('1', 'A') }, { zip: Z });
    expect(Buffer.from(plain.bytes).toString('latin1')).not.toContain('word/media/');
  });

  it('leaves the app\'s own color bank alone', () => {
    expect(banks.RAN_PROBE_BANKS.K.A.type).toBe('colors');
    expect(banks.RAN_PROBE_BANKS.K.A.items[0]).toBe('red');
  });
});

describe('the practice row', () => {
  it('has all five items, in an order no timed row uses', () => {
    for (const g of ['K', '1', '2']) for (const f of ['A', 'B', 'C']) {
      const fd = form(g, f);
      expect([...fd.practiceItems].sort()).toEqual([...fd.lines[0].items].sort());
      expect(fd.lines.map((l) => l.items.join(' '))).not.toContain(fd.practiceItems.join(' '));
      fd.practiceItems.forEach((it, i) => expect(it).not.toBe(fd.lines[0].items[i]));
      const printed = [...sheet(g + '-' + f).querySelectorAll('.ran-practice .stim-cell')].map((c) => (c.querySelector('svg') ? c.querySelector('svg').getAttribute('aria-label') : c.textContent));
      expect(printed).toEqual(fd.practiceItems);
    }
  });

  it('says what to do when the student cannot name them', () => {
    const rule = 'If the student cannot name all five, stop and do not score this check.';
    expect(sheet('2-B').querySelector('[data-cbm-page="examiner"]').textContent).toContain(rule);
    for (const file of ['packets-literacy-cbm.html', 'packets-check.html']) {
      const p = openPage(file);
      p.pick('f-lit-kind', 'RAN');
      expect(p.text('lit-cbm-timer-hint'), file).toContain(rule);
      p.w.close();
    }
  });
});

describe('many errors', () => {
  it('gets a caution past 1 in 10, and the score does not change', async () => {
    expect(result({ errors: 5 }).summary).toMatchObject({ score: 50, manyErrors: false });
    expect(result({ errors: 6 }).summary).toMatchObject({ score: 50, manyErrors: true });
    const s = await session({ errors: 6 });
    expect([s.integrity, s.value]).toEqual(['ok', 50]);
    expect(s.flags).toContain('ran_many_errors');
    expect(read('packets-results.js')).toContain('ran_many_errors:');
  });

  it('says so beside the score on both pages', () => {
    for (const file of ['packets-literacy-cbm.html', 'packets-check.html']) {
      const p = openPage(file);
      p.pick('f-lit-kind', 'RAN');
      p.pick('f-lit-seconds', '48', 'input');
      p.pick('f-lit-errors', '5', 'input');
      expect(p.text('lit-cbm-score-preview'), file).not.toContain('Caution');
      p.pick('f-lit-errors', '6', 'input');
      expect(p.text('lit-cbm-score-preview'), file).toContain('Caution: more than 1 in 10 were named wrong');
      p.w.close();
    }
  });

  it('is not said for the other measures', () => {
    const lnf = { LNF_PROBE_BANKS: bankWindow.window.LNF_PROBE_BANKS };
    expect(PC.buildLiteracyCbmResultJson({ kind: 'LNF', grade: 'K', form: 'A', banks: lnf, attempted: 40, errors: 20, elapsedS: 60 }).result.score.flags).not.toContain('ran_many_errors');
  });
});

describe('Add up results', () => {
  it('follows one kind from grade to grade and keeps the kinds apart', async () => {
    const ss = [];
    for (const o of [{ grade: 'K', ranType: 'letters' }, { grade: '1' }, { grade: '2', ranType: 'letters' }, { grade: '2' }, { grade: 'K' }]) ss.push(await session(o));
    const model = RR.addUp(ss);
    const series = RR.learnerSeries(model.learners[0], model);
    expect(series.map((s) => [s.name, s.points.length]).sort()).toEqual([
      ['Rapid Automatized Naming (RAN) (letters)', 3],
      ['Rapid Automatized Naming (RAN) (numbers)', 1],
      ['Rapid Automatized Naming (RAN) (pictures)', 1],
    ]);
  });

  it('older files still match their goals, and the old color words stay on their own', async () => {
    const s = await session({ grade: '1' });
    const key = (pid) => RR.learnerSeries(RR.addUp([{ ...s, packetId: pid }]).learners[0], RR.addUp([{ ...s, packetId: pid }]))[0].key;
    expect(key('cbm-ran-letters-g1')).toBe(key('cbm-ran-g1'));
    expect(key('cbm-ran-letters-g1')).toBe('check\tcbm_ran_sec\tcbm-ran-g1');
    expect(key('cbm-ran-numbers-gk')).toBe(key('cbm-ran-g2'));
    expect(key('cbm-ran-pictures-gk')).not.toBe(key('cbm-ran-gk'));
  });
});

describe('follow-up advice', () => {
  it('has no target time of its own', async () => {
    expect(read('packets_followup.js')).not.toContain('RAN_TARGET_SEC');
    expect(followup(await session({ elapsedS: 95 }))).toBeFalsy();
    expect(followup(await session({ elapsedS: 25, errors: 8 }))).toBeTruthy();
  });

  it('a goal the teacher set counts, the right way round for each kind of score', async () => {
    const opts = (goal, measure) => ({ goals: { ['kit\ncheck\t' + measure + '\tcbm-ran-pictures']: goal } });
    const sec = (s, goal) => !!followup(s, opts(goal, 'cbm_ran_sec'));
    const slow = await session({ elapsedS: 70 });
    const fast = await session({ elapsedS: 40 });
    expect([sec(slow, 50), sec(fast, 50)]).toEqual([true, false]);
    const few = await session({ attempted: 20, elapsedS: 60, stopAtS: 60 });
    const many = await session({ attempted: 48, elapsedS: 60, stopAtS: 60 });
    const perMin = (s, goal) => !!followup(s, opts(goal, 'cbm_ran_ipm'));
    expect([perMin(few, 35), perMin(many, 35)]).toEqual([true, false]);
  });

  it('names items per minute as items per minute', async () => {
    const t = followup(await session({ attempted: 30, errors: 6, elapsedS: 60, stopAtS: 60 }));
    expect(t.paceSummary).toContain('24 items per minute');
    expect(t.paceSummary).not.toMatch(/\d s\b/);
  });
});

describe('the page', () => {
  it('follows the grade until the teacher picks, then stays', () => {
    const p = openPage('packets-literacy-cbm.html');
    const type = p.d.getElementById('f-lit-ran-type');
    expect(type.hidden).toBe(true);
    p.pick('f-lit-kind', 'RAN');
    expect([type.hidden, type.value]).toEqual([false, 'pictures']);
    p.pick('f-lit-grade', '1');
    expect(type.value).toBe('letters');
    p.pick('f-lit-ran-type', 'numbers');
    p.pick('f-lit-grade', '2');
    p.pick('f-lit-grade', 'K');
    expect(type.value).toBe('numbers');
    expect(p.text('lit-cbm-info')).toContain('50 numbers');
    expect(p.d.querySelector('#lit-cbm-live-grid button[data-lit-idx="0"]').textContent).toBe('2');
    p.w.close();
  });

  it('shows the reading error boxes for ORF only', () => {
    for (const file of ['packets-literacy-cbm.html', 'packets-check.html']) {
      const p = openPage(file);
      const hidden = () => ['f-lit-sub', 'f-lit-om', 'f-lit-ins', 'f-lit-sc', 'f-lit-told'].map((id) => p.d.getElementById(id).closest('.field').hidden);
      p.pick('f-lit-kind', 'ORF');
      expect(hidden(), file).toEqual([false, false, false, false, false]);
      p.pick('f-lit-kind', 'RAN');
      expect(hidden(), file).toEqual([true, true, true, true, true]);
      expect(p.d.getElementById('f-lit-errors').closest('.field').hidden).toBe(false);
      p.w.close();
    }
  });

  it('makes no claim the files do not keep', () => {
    expect(read('packets-literacy-cbm.html')).not.toMatch(/SHA-256|signed result/);
  });
});
