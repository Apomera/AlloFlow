import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';
const require = createRequire(import.meta.url);
const bridge = require('../packets_plaafp.js');
const family = require('../packets_iep_family.js');
const reader = require('../packets_results_reader.js');
const code = 'CCSS.MATH.K.CC.B.5';
const item = (correct, supports = '', extras = {}) => ({ activity: 'exit_ticket', correct, firstTry: correct,
  scored: true, attempted: true, supports, target: 'DO-NOT-COPY', responses: ['DO-NOT-COPY'], ...extras });
const session = (id, items, extras = {}) => ({ sessionId: id, date: '2026-10-11', learner: 'DO-NOT-COPY',
  packetId: 'DO-NOT-COPY', title: 'DO-NOT-COPY', form: 'A', mode: 'practice', sourceFile: 'DO-NOT-COPY.csv', items, ...extras });
const probe = (id, v, date) => session(id, [], { measure: 'orf', unit: 'wcpm', mode: 'probe', score: { score: v }, value: v, date });
const reading = { activity: 'pathway_oral_wcpm', practice: true, scored: false, firstTry: false, oral_confirmed: true,
  recordedAt: '2025-10-10T08:00:00Z', passage_words: 85, self_corrections: 0, accuracy_pct: 95,
  oral_use: 'first', oral_rule: 'oral-reading/2', oral_timing: 'watch', words_read: 80, oral_errors: 4, oral_seconds: 60, wcpm: 76 };
const make = (sessions, options = {}) => bridge.summary({ sessions, reader, ordinal: 24, ...options });

describe('Plain-language present levels and family preparation', () => {
  it('loads multiple local files in the live Console script order, drops duplicate returns and clears stale learner evidence', async () => {
    const dom = new JSDOM(readFileSync('packets-district-console.html', 'utf8'), {
      url: 'https://school.test/packets-district-console.html', runScripts: 'outside-only'
    });
    const w = dom.window, doc = w.document;
    try {
      for (const tag of doc.querySelectorAll('script[src]')) w.eval(readFileSync(tag.getAttribute('src'), 'utf8'));
      if (doc.readyState === 'loading') await new Promise(resolve => doc.addEventListener('DOMContentLoaded', resolve, { once: true }));
      const files = [];
      for (let i = 0; i < 10; i++) for (const [j, date] of ['2026-09-10', '2027-01-10', '2027-05-10'].entries()) {
        const result = { kind: 'alloflow-take-home-result', schemaVersion: 3, sessionId: 'obs-' + i + '-' + j, learner: 'Q' + (100 + i),
          startedLocal: date + 'T11:00:00', finishedLocal: date + 'T11:02:00', packet: { id: 'demo', mode: 'probe', form: 'ABC'[j], grade: '3' },
          items: [], score: { measure: 'orf', score: 44 + i + j, scoreUnit: 'wcpm', completion: 'complete' } };
        files.push({ name: 'DO-NOT-COPY.json', text: async () => JSON.stringify(result) });
      }
      files.push(files[0]);
      const input = doc.getElementById('dc-drop-files');
      Object.defineProperty(input, 'files', { value: files });
      input.dispatchEvent(new w.Event('change'));
      for (let i = 0; i < 30 && !doc.querySelector('[data-inspect-student]'); i++) await new Promise(resolve => setTimeout(resolve, 5));
      expect(doc.getElementById('dc-local-status').textContent).toContain('Loaded 30 sessions');
      const tabs = [...doc.querySelectorAll('.dc-tabs [role="tab"]')];
      const move = (key, name) => {
        doc.activeElement.dispatchEvent(new w.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
        expect(doc.activeElement.id).toBe('dc-tab-' + name);
        expect(tabs.filter(t => t.tabIndex === 0)).toEqual([doc.activeElement]);
        for (const t of tabs) {
          expect(t.getAttribute('aria-selected')).toBe(String(t === doc.activeElement));
          expect(doc.getElementById(t.getAttribute('aria-controls')).hidden).toBe(t !== doc.activeElement);
        }
      };
      tabs[0].focus();
      move('ArrowLeft', 'growth');
      move('ArrowRight', 'class');
      move('End', 'growth');
      move('Home', 'class');
      expect(doc.querySelectorAll('#dc-pilot-growth tbody tr')).toHaveLength(3);
      expect(doc.querySelector('#dc-pilot-growth tbody td:nth-child(3)').textContent).toBe('10');
      doc.querySelector('[data-inspect-student="Q100"]').click();
      const text = doc.querySelector('#dc-student-drawer .af-iep textarea').value;
      expect(text).toContain('44 words correct per minute at the first observation and 46 at the last');
      expect(text).not.toMatch(/Q100|DO-NOT-COPY|placement is step/);
      const cohort = doc.querySelector('#dc-student-drawer .af-pilot');
      cohort.querySelector('input').value = 'G1';
      cohort.querySelector('button').click();
      expect(doc.getElementById('dc-pilot-growth').textContent).toContain('Cohorts withheld');
      expect(doc.querySelector('#dc-pilot-growth tbody').textContent).not.toContain('G1');
      doc.querySelector('[data-inspect-student="Q100"]').click();
      expect(doc.querySelector('#dc-student-drawer .af-pilot input').value).toBe('G1');
      expect(doc.querySelector('#dc-student-drawer .af-iep textarea').value).toBe(text);
      const sheet = doc.getElementById('dc-badges-sheet');
      sheet.hidden = false;
      sheet.textContent = 'PRIVATE PRINT PREVIEW';
      tabs[0].focus();
      move('End', 'growth');
      expect(doc.querySelector('#dc-student-drawer').closest('[role=tabpanel]').hidden).toBe(true);
      expect(sheet.hidden).toBe(true);
      expect(sheet.textContent).toBe('');
      move('Home', 'class');
      expect(doc.querySelector('#dc-student-drawer .af-pilot input').value).toBe('G1');
      doc.getElementById('dc-load-demo').click();
      expect(doc.getElementById('dc-student-drawer').hasAttribute('data-drawer-student')).toBe(false);
      expect(doc.querySelector('#dc-student-drawer textarea')).toBeNull();
      expect(doc.querySelector('#dc-student-drawer .af-pilot')).toBeNull();
      expect(doc.querySelector('#dc-pilot-growth').textContent).toContain('SAMPLE ONLY');
    } finally { w.close(); }
  });
  it('uses an ordinal, trusted skills and first attempts only, ignoring unscored work, raw prompts and unknown tags', () => {
    const first = session('s1', [item(true, 'std:' + code), item(true, 'std:' + code), item(false, 'std:CCSS.MATH.K.OA.A.2'),
      item(false, 'std:DO-NOT-COPY'), item(true, 'std:' + code, { practice: true }), item(false, '', { attempted: false }),
      item(false, '', { scored: false }), item(true, '', { firstTry: false })]);
    const report = make([first, first, session('s2', [item(true)], { integrity: 'changed' })]);
    const text = report.text();
    expect(text).toContain('Learner 024');
    expect(text).toContain('2 of 5 (40%)');
    expect(text).toContain('Counting groups (' + code + ') 2 of 2 (100%)');
    expect(text).toContain('Specific skill need\nCheck Addition and subtraction stories within 10');
    expect(text).toContain('Excluded 2');
    expect(text).not.toMatch(/DO-NOT-COPY|undefined|NaN/);
    expect(text.indexOf('Baseline')).toBeLessThan(text.indexOf('Strengths'));
    expect(text.indexOf('Specific skill need')).toBeLessThan(text.indexOf('Tested accommodations'));
    expect(report.standards).toHaveLength(2);
    expect(make([session('x', [item(true)], { integrity: 'changed' })], { district: { firstTryPct: 100 } }).text()).not.toContain('100%');
  });
  it('counts keyed single submissions only, keeping stopped checks and missing timing out', () => {
    const submitted = item(true, 'std:' + code, { tries: 1 });
    const quiz = session('q', [submitted, { ...submitted, practice: true }, { ...submitted, target: '' },
      { ...submitted, tries: 2 }, { ...submitted, activity: 'pathway_oral_wcpm', wcpm: 70 }],
      { mode: 'probe', measure: 'exit_ticket', score: { noScore: 'no_score_line' } });
    const report = make([quiz, { ...quiz, sessionId: 'ended', score: { noScore: 'stopped_early' } },
      { ...quiz, sessionId: 'timed', measure: 'orf' }]);
    expect(report.data.practice).toEqual({right:1, total:1});
    expect(report.standards[0].total).toBe(1);
    expect(report.data.wcpm).toBeNull();
  });
  it('separates WCPM observations, real first-try math counts and teacher-scored comprehension', () => {
    const s = session('read', [
      item(true, '', { activity: 'math_ccc', word: '3 + 4' }),
      item(false, '', { activity: 'math_ccc', word: '3 + 3' }),
      reading,
      item(false, '', { activity: 'read_along', questionMeta: [{ n: 1, id: 'q', kind: 'open', prompt: 'DO-NOT-COPY' }] })
    ], { readAlong: { byPage: [{ page: 1, answers: [{ question: 1, text: 'DO-NOT-COPY' }] }] } });
    const sessions = [probe('later', 80, '2026-11-12'), s, probe('earlier', 61, '2026-10-02')];
    expect(make(sessions).data.comprehension.total).toBe(0);
    const out = make(sessions, { openMarks: { [reader.openMarkKey('read', 1, 1, 'q')]: 'right' } });
    expect(out.data).toMatchObject({ wcpm: 80, comprehension: { right: 1, total: 1 }, math: { right: 1, total: 2 } });
    expect(out.text()).toContain('61 words correct per minute at the first observation and 80 at the last');
    expect(out.text()).toContain('Guided oral reading · 76');
    expect(out.text()).not.toMatch(/DO-NOT-COPY/);
  });
  it('orders same-day fluency checks by the recorded time even when the latest file was imported first', async () => {
    const read = async (time, score) => {
      const recorded = '2026-10-08T' + time + ':00';
      const result = await reader.read(JSON.stringify({
        kind: 'alloflow-take-home-result', schemaVersion: 3, sessionId: 'check-' + score, learner: 'Maple',
        startedLocal: recorded, finishedLocal: recorded, packet: { id: 'demo', mode: 'probe', form: 'A', grade: '3' },
        items: [], score: { measure: 'orf', score, scoreUnit: 'wcpm', completion: 'complete' }
      }), { name: 'practice.json' });
      expect(result.ok).toBe(true);
      return result.sessions[0];
    };
    const late = await read('11:20', 84), early = await read('09:15', 62);
    for (const rows of [[late, early], [early, late], [late, early].map(s => ({ ...s, start: 0 }))]) {
      const report = make(rows);
      expect(report.text()).toContain('62 words correct per minute at the first observation and 84 at the last');
      expect(report.data.wcpm).toBe(84);
    }
    for (const second of [{ ...late, dateFromFile: true }, { ...late, start: early.start }]) {
      const report = make([early, second]);
      expect(report.text()).toContain('2 observations ranged from 62 to 84');
      expect(report.text()).not.toContain('at the last');
      expect(report.data.wcpm).toBeNull();
    }
    expect(make([{ ...early, untimed: true }, { ...late, score: { ...late.score, untimed: true } }]).data.wcpm).toBeNull();
  });
  it('uses singular and plural wording on small classroom checks', () => {
    const one = session('once', [item(true)]);
    expect(make([one, one]).text()).toContain('Excluded 1 duplicate or changed result.');
    expect(make([one]).text()).toContain('1 item correctly');
    for (const count of [1, 2]) {
      const set = [true, true, ...Array(count).fill(false)].map(ok => item(ok, 'std:' + code));
      expect(make([session('unit', set)]).text()).toContain(count === 1 ? 'Review the missed item together.' : 'Review the 2 missed items together.');
    }
  });
  it('includes a measured zero and holds unverified observations, untimed work, rereads and written reflections apart', () => {
    const held = [{ activity: reading.activity, wcpm: 60 }, { ...reading, oral_use: 'earlier' }, { ...reading, wcpm: 105 },
      { ...reading, oral_timing: 'untimed' }, { ...reading, untimed: true }, { ...reading, oral_use: 'reread' },
      { ...reading, oral_confirmed: false }, { ...reading, oral_seconds: 0 }, item(true, '', { activity: 'pathway_cer_write' })];
    const first = make([session('x', held)]);
    expect(first.data.wcpm).toBeNull();
    expect(first.data.practice.total).toBe(0);
    const zero = make([session('x', [{ ...reading, oral_timing: 'timer', oral_errors: 80, wcpm: 0, accuracy_pct: 0 }, ...held])]);
    expect(zero.data.wcpm).toBe(0);
    expect(zero.text()).toContain('Guided oral reading · 0 words correct per minute in one observation');
  });
  it('orders actual imported first reads by recording time and omits invalid and practice records from reports', async () => {
    const record = { ...reading, done: true, tries: 1, untimed: false };
    const result = await reader.read(JSON.stringify({
      kind: 'alloflow-take-home-result', schemaVersion: 3, sessionId: 'two-reads', learner: 'DO-NOT-COPY',
      packet: { id: 'guidance', mode: 'practice' }, items: [
        { ...record, oral_timing: 'timer', recordedAt: '2025-10-10T10:00:00Z', oral_errors: 80, accuracy_pct: 0, wcpm: 0 },
        record,
        { ...record, recordedAt: '2025-10-10T11:00:00Z', oral_use: 'reread', wcpm: undefined, practice_wcpm: 76 },
        { ...record, oral_use: 'untimed', untimed: true, oral_seconds: undefined, wcpm: undefined, oral_timing: 'none' },
        { ...record, wcpm: 220 }, { ...record, passage_words: 50 }, { ...record, recordedAt: '' }
      ]
    }));
    expect(result.ok).toBe(true);
    const imported = result.sessions.map(s => reader.cleanSession(s));
    expect(imported[0].items.map(it => it.oral_use)).toEqual(['first', 'first', 'reread', 'untimed', 'earlier', 'earlier', 'earlier']);
    const summary = make(imported);
    expect(summary.data.wcpm).toBe(0);
    expect(summary.data.practice.total).toBe(0);
    expect(summary.text()).toContain('76 words correct per minute at the first observation and 0 at the last (2 observations)');
    expect(summary.text()).not.toMatch(/DO-NOT-COPY|2025-10|220/);
  });
  it('does not infer a benefit from availability, unmatched forms or missing observation data', () => {
    const without = [item(false, 'read_aloud'), item(true, 'read_aloud')];
    const withAudio = [item(true, 'read_aloud;quiz_audio_started:1'), item(true, 'read_aloud;quiz_audio_started:1')];
    expect(make([session('a', without.concat(without))]).text()).toContain('No matched support');
    expect(make([session('a', without), session('b', withAudio, { form: 'B' })]).text()).toContain('No matched support');
    const out = make([session('a', without.concat(withAudio))]);
    expect(out.text()).toContain('Quiz read-aloud playback · 2 of 2 (100%)');
    expect(out.text()).toContain('compared with 1 of 2 (50%)');
    expect(out.text()).toContain('Item difficulty or selection');
    const empty = make([]);
    const trial = { index: 2, total: 10, before: 3, after: 8 };
    expect(empty.text(trial)).not.toContain('Visual model');
    expect(empty.text({ ...trial, confirmed: true })).toContain('Accuracy was higher');
    expect(empty.text({ ...trial, confirmed: true })).not.toContain('No matched support');
    expect(empty.text({ ...trial, confirmed: true, after: 3 })).toContain('did not increase');
    expect(() => empty.text({ ...trial, confirmed: true, after: 12 })).toThrow();
  });
  it('limits district summaries to numeric measurements and never substitutes typing for reading', () => {
    const out = make([], { sample: true, district: { displayAlias: 'DO-NOT-COPY', currentStep: 4 },
      detail: { sixWeekWcpm: [null, 44, null, 53], recentSessions: [{ measure: 'typing_drill', itemsFirstTry: 30, itemsTotal: 30 },
        { title: 'DO-NOT-COPY', itemsFirstTry: 8, itemsTotal: 10 }] } });
    expect(out.text()).toContain('SAMPLE');
    expect(out.text()).toContain('8 of 10 (80%)');
    expect(out.text()).toContain('step 4');
    expect(out.text()).not.toContain('DO-NOT-COPY');
    expect(out.data.wcpm).toBe(53);
    expect(family.build(out.data, 'ar')).toContain('SAMPLE');
  });
  it('prepares twenty-three language choices with paired English, RTL languages, questions and no identifiers or executable code', () => {
    expect(family.languages.map(l => l.code)).toEqual(['en', 'es', 'fr', 'pt', 'ar', 'so', 'sw', 'ht', 'vi', 'zh', 'ln', 'rw', 'fa', 'rn', 'ps', 'uk', 'ru', 'hi', 'bn', 'ur', 'ne', 'ko', 'tl']);
    const data = { ...make([session('a', [item(true), item(false)])]).data, learner: 'DO-NOT-COPY', wcpm: '<script>bad()</script>' };
    const titles = new Set();
    const rtlSet = new Set(['ar', 'fa', 'ps', 'ur']);
    for (const { code: lang } of family.languages) {
      const html = family.build(data, lang);
      const doc = new DOMParser().parseFromString(html, 'text/html');
      titles.add(doc.title);
      expect(doc.documentElement.lang).toBe(lang);
      expect(doc.querySelector('h1').dir).toBe(rtlSet.has(lang) ? 'rtl' : 'ltr');
      expect(doc.querySelectorAll('.question')).toHaveLength(5);
      expect(doc.querySelectorAll('.question [lang=en]')).toHaveLength(5);
      expect(doc.querySelectorAll('.question [lang=' + lang + ']')).toHaveLength(5);
      expect(doc.querySelector('.row b').textContent).toBe('1 / 2');
      expect(html).toContain("connect-src 'none'");
      expect(html).not.toMatch(/DO-NOT-COPY|Learner 024|<script|https?:|undefined|bad\(\)/);
    }
    expect(titles.size).toBe(23);
    expect(family.build(data, '__proto__')).toContain('<html lang="en">');
  });
  it('blocks copying invalid counts and falls back to selected text on a clipboard-restricted device', () => {
    const el = document.createElement('main');
    document.body.appendChild(el);
    try {
      bridge.mount(el, { reader, sessions: [], ordinal: 1 });
      const draft = el.querySelector('textarea'), box = el.querySelector('[type=checkbox]'), copy = el.querySelector('button');
      const saveDraft = [...el.querySelectorAll('button')].find(b => b.textContent.includes('Save PLAAFP draft'));
      expect(saveDraft).toBeTruthy();
      box.click();
      expect(copy.disabled).toBe(true);
      expect(saveDraft.disabled).toBe(true);
      expect([...el.querySelectorAll('[type=number]')].every(n => n.getAttribute('aria-invalid') === 'true')).toBe(true);
      expect(draft.value).toBe('');
      el.querySelectorAll('[type=number]').forEach((n, i) => { n.value = [8, 2, 5][i]; });
      box.dispatchEvent(new Event('change', { bubbles: true }));
      expect(copy.disabled).toBe(false);
      expect(saveDraft.disabled).toBe(false);
      expect([...el.querySelectorAll('[type=number]')].every(n => !n.hasAttribute('aria-invalid'))).toBe(true);
      copy.click();
      expect(draft.value).toContain('2 of 8 (25%)');
      expect(draft.selectionEnd).toBe(draft.value.length);
      let savedText = '';
      const origCreate = URL.createObjectURL, origRevoke = URL.revokeObjectURL;
      URL.createObjectURL = blob => { blob.text().then(t => { savedText = t; }); return 'blob:plaafp'; };
      URL.revokeObjectURL = () => {};
      try { saveDraft.click(); } finally { URL.createObjectURL = origCreate; URL.revokeObjectURL = origRevoke; }
      expect(el.querySelector('[role=status]').textContent).toContain('PLAAFP draft saved');
    } finally { el.remove(); }
    for (const file of ['packets-results', 'packets-district-console']) {
      const html = readFileSync(file + '.html', 'utf8');
      for (const name of ['packets_plaafp.js', 'packets_iep_family.js']) {
        expect(html).toContain('src="' + name + '" defer');
        expect(html.indexOf(name)).toBeLessThan(html.indexOf(file + '.js'));
      }
    }
  });
});
