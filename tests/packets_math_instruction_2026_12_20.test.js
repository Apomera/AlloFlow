import { describe, it, expect, afterEach } from 'vitest';
import { JSDOM } from 'jsdom';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const di = require('../packets_math_instruction.js');
const quiz = require('../packets_quiz_export.js');
const reader = require('../packets_results_reader.js');
const mt = require('../packets_math_teach_studio.js');
const facts = require('../packet_math_practice_builder.js');
const read = f => readFileSync(f, 'utf8');
const studios = [
  ['math', 'mt', '7 x 8', 'cue-toggle', 'Added the factors (15)'],
  ['balance', 'bs', 'x + 5 = 12', 'toggle-inverse', 'Changed one side only'],
  ['fraction', 'fr', '1/8 vs 1/4', 'help-visual', 'Used the bigger denominator'],
  ['area_model', 'am', '4 x 23', 'toggle-partials', 'Missed a box'],
  ['place_value', 'pv', '28 + 15', 'toggle-trade', 'Missed the new ten (33)'],
  ['number_line', 'nl', '28 + 15', 'toggle-jumps', 'Jumped the wrong way'],
  ['time', 'tm', '2:50', 'toggle-scaffold', 'Read the next hour'],
  ['word_problem', 'wp', '', 'help-visual', 'Chose by a keyword']
];
const open = [];
afterEach(() => { while (open.length) open.pop().close(); });
function studio(name) {
  const m = require('../packets_' + name + '_teach_studio.js');
  const get = re => m[Object.keys(m).find(k => re.test(k))];
  const presets = m.PRESETS || m.MIXED_SCREENER_SETS;
  const items = p => p.facts?.slice(0, 8) || p.entries || get(/^parse.*Lines$/)(Array.isArray(p.lines) ? p.lines.join('\n') : p.lines);
  return { m, presets, items, create: get(/^create.*Session$/), csv: get(/ResultCsv$/), lines: get(/FormLines$/) };
}
function live(name, code, sample, setup) {
  const file = 'packets-' + name.replace(/_/g, '-') + '-teach.html';
  const w = new JSDOM(read(file), { url: 'https://packets.test/' + file, runScripts: 'outside-only' }).window;
  open.push(w);
  const d = w.document;
  const get = id => d.getElementById(code + '-' + id);
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  for (const script of d.querySelectorAll('script[src]')) w.eval(read(script.getAttribute('src').split('?')[0]));
  if (sample) {
    const ta = get('setup').querySelector('textarea');
    ta.value = sample;
    ta.dispatchEvent(new w.Event('input', { bubbles: true }));
  }
  if (setup) setup(get);
  const click = id => {
    expect(get(id).closest('[hidden]'), name + ' ' + id).toBeNull();
    get(id).click();
  };
  click('start');
  return { w, d, get, click };
}

describe('Teacher-led math across eight Packets studios', () => {
  it('balances both paper keys, preserves correct options and leaves manually entered Form A unchanged', () => {
    let total = 0, count = 0;
    for (const [name] of studios) {
      const { m, presets, items, lines } = studio(name);
      for (const preset of presets) {
        const examples = items(preset);
        const text = lines(examples);
        expect(lines(examples)).toBe(text);
        const title = name === 'math' ? 'Math Facts Quick Check: ' + preset.title : preset.title + ' Exit Ticket';
        const url = new URL(m.buildOfflineQuizHandoffHref(title, text), 'https://packets.test');
        const draft = quiz.parseFormDraftHash(url.hash);
        expect(draft.items).toHaveLength(examples.length);
        count++;
        total += examples.length;
        for (const shuffleChoices of [false, true]) {
          const paper = quiz.buildPrintableFormQuizHtml(title, draft.items, { shuffleChoices });
          const doc = new DOMParser().parseFromString(paper, 'text/html');
          const key = Array.from(doc.querySelectorAll('.key-page tbody tr'), r => r.lastElementChild.textContent.trim());
          const questions = Array.from(doc.querySelectorAll('.q-item'));
          expect(key).toHaveLength(examples.length);
          expect(new Set(key.map(k => k[0])).size, name + ' ' + preset.title).toBeGreaterThan(1);
          for (let i = 0; i < key.length; i++) {
            const options = Array.from(questions[i].querySelectorAll('.opt'));
            const target = options[key[i].charCodeAt(0) - 65];
            expect(target.textContent.endsWith(key[i])).toBe(true);
            expect(key[i].slice(3)).toBe(draft.items[i].correct);
            expect(new Set(draft.items[i].options).size).toBe(options.length);
          }
        }
      }
    }
    expect([count, total]).toEqual([24, 126]);
    const manual = 'First | *1 | 2 | 3\nSecond | *4 | 5 | 6';
    expect(quiz.parseFormLines(manual).map(it => it.options[0])).toEqual(['1', '4']);
    const follow = reader.mathFamilyFocusOfflineQuizHref({ focusBuckets: [{ sampleMissed: ['7 x 8', '8 x 9', '8 + 4', '20 - 3'] }] });
    const draft = quiz.parseFormDraftHash(follow.slice(indexOfOrThrow(follow, '#')));
    expect(new Set(draft.items.map(it => it.options.indexOf(it.correct))).size).toBe(4);
  }, 25000);

  it.each(studios)('%s keeps learner records separate through prompts, undo, rechecks, CSV and later review', name => {
    const { m, presets, items, create, csv } = studio(name);
    const entries = items(presets[0]).slice(0, 3);
    const s = create(entries, { learners: ['A1', 'A2'] });
    const check = () => { s.advancePhase(); s.advancePhase(); };
    check();
    s.markGroup({ A1: true, A2: false });
    expect(s.phase()).toBe('fix');
    expect(s.undo()).toBe(true);
    expect(s.summary().outcomes).toHaveLength(0);
    s.markGroup({ A1: true, A2: 'prompted' });
    const first = s.summary();
    expect(di.evidence(first.outcomesByLearner.A2[0])).toBe('prompted');
    for (let i = 1; i <= 2; i++) {
      expect(s.current().isRecheck).toBe(false);
      check();
      s.mark(true);
    }
    expect(s.current().isRecheck).toBe(true);
    expect(s.revealed()).toBe(false);
    s.mark(true);
    expect(s.isDone()).toBe(true);
    const done = s.summary();
    expect(di.evidence(first.outcomesByLearner.A2[0])).toBe('prompted');
    expect(done.needFirmUp).toHaveLength(1);
    const parsed = reader.readCsv(csv(done));
    expect(parsed.ok).toBe(true);
    expect(parsed.sessions).toHaveLength(2);
    expect(parsed.sessions[0].items[0]).toMatchObject({ firstTry: true, correct: true });
    expect(parsed.sessions[1].items[0]).toMatchObject({ firstTry: false, correct: true });
    const report = reader.mathTeachingReport([parsed.sessions[1]]);
    expect(report.evidence[0]).toMatchObject({ key: 'corrected', count: 1, helped: 1 });
    const store = m.applyOutcomesToFirmUp(null, done.outcomes, { day: '2026-12-01' });
    for (const [day, outcome] of [['2026-12-01', 'independent'], ['2026-12-02', 'retained']]) {
      const review = create([], {
        firmUpFacts: [entries[0]], firmUpEntries: [entries[0]], day,
        firmUpStore: m.normalizeFirmUpStore(JSON.parse(JSON.stringify(store)))
      });
      review.mark(true);
      expect(di.evidence(review.summary().outcomes[0])).toBe(outcome);
    }
  });

  it.each(studios)('%s keeps the answer covered, teaches the selected error and supports an unscored retry', (name, code, sample, hint, title) => {
    const { d, get, click } = live(name, code, sample);
    click('next-phase');
    if (code === 'mt') {
      expect(get('visual').querySelectorAll('.mt-dot-b')).toHaveLength(16);
      for (const key of ['equation', 'prompt', 'cue']) expect(get(key).textContent).not.toContain('56');
    }
    click('next-phase');
    if (code === 'tm') {
      expect(get('visual').textContent).not.toMatch(/2:50|[Hh]our zone|[Ss]hort hand/);
      expect(get('visual').querySelector('svg').getAttribute('aria-label')).toContain('long hand is at 10');
    }
    if (code === 'nl') expect(get('visual').textContent).not.toMatch(/RIGHT|LEFT|43/);
    if (code === 'fr') expect(get('visual').hidden).toBe(true);
    if (code === 'wp') expect(get('diagram').hidden).toBe(true);
    if (code === 'bs') expect(get('visual').textContent).not.toMatch(/x\s*=\s*7\b/);
    click(hint);
    expect(get('help-note').textContent).toContain('prompted');
    expect(get('prompted').hidden).toBe(true);
    if (code === 'mt') expect(get('cue').textContent).not.toContain('56');
    if (code === 'bs') expect(get('visual').textContent).not.toMatch(/x\s*=\s*7\b/);
    click(hint);
    expect(get('help-note').textContent).toContain('prompted');
    click('not-yet');
    const choices = Array.from(get('coach').querySelectorAll('button'));
    choices.find(b => b.textContent === title).click();
    expect(get('coach').querySelector('[role=status]').hidden).toBe(false);
    choices.find(b => b.textContent === 'Cover and try together').click();
    const retry = d.querySelector('dialog');
    expect(retry.querySelector('h2').textContent.length).toBeGreaterThan(3);
    if (code === 'tm') expect(retry.querySelector('svg')).toBeTruthy();
    retry.querySelector('button').click();
    if (sample) {
      click('got-it');
      expect(get('evidence').textContent).toContain('Corrected 1');
    }
  }, 15000);

  it('models five rows plus two more, and gives a new transfer problem before the return', () => {
    const f = { a: 7, b: 8, op: 'mul' };
    const s = mt.createTeachingSession([f], { transfer: true });
    expect(s.current().cue).toContain('5 × 8 = 40. 2 × 8 = 16');
    s.advancePhase(); s.advancePhase();
    s.noteHint(); s.mark(true);
    expect(s.current()).toMatchObject({ isTransfer: true, fact: { a: 7, b: 6, op: 'mul' } });
    expect(s.phase()).toBe('ask');
    s.mark(true);
    s.mark(true);
    const out = s.summary();
    expect(out.outcomes.map(di.evidence)).toEqual(['corrected', 'transferred']);
    const report = reader.mathTeachingReport(reader.readCsv(mt.buildTeachingResultCsv(out)).sessions);
    expect(report.taughtFacts.map(row => row.fact)).toEqual(['7 × 8']);
    expect(report.evidence.find(row => row.key === 'transferred').examples).toEqual(['7 × 6']);
    expect(out.firstTryRight).toHaveLength(1);
    expect(out.needFirmUp).toHaveLength(1);
    expect(mt.transferFact([f], [{ a: 6, b: 7, op: 'mul' }])).not.toEqual({ a: 7, b: 6, op: 'mul' });
    for (const raw of ['9 x 12', '7 x 8', '3 + 7', '4 + 4', '5 + 6', '15 - 9', '28 + 15', '9 x 999', '24 / 4']) {
      const source = facts.parseFacts(raw);
      const fresh = mt.transferFact(source);
      if (fresh) {
        expect(() => facts.checkFact(fresh, 1)).not.toThrow();
        expect(fresh).not.toEqual(source[0]);
      }
    }
  });

  it('hides equivalence and the answer on every starter balance equation before reveal', () => {
    const { d, get, click } = live('fraction', 'fr', '2/3 vs 4/6');
    click('next-phase'); click('next-phase');
    expect(get('tag').textContent).toBe('Your turn');
    expect(get('rel-box').textContent).toBe('?');
    expect(get('cue-box').textContent).toBe('');
    expect(get('visual').hidden).toBe(true);
    click('reveal');
    expect(get('rel-box').textContent).toBe('=');
    const bs = studio('balance');
    for (const entry of bs.items(bs.presets[0])) {
      for (const stage of ['start', 'inverse']) {
        const svg = bs.m.buildBalanceScaleSvg(d, entry, stage, { revealAnswer: false });
        const all = svg.textContent + ' ' + svg.getAttribute('aria-label');
        expect(all).not.toContain('x = ' + entry.x);
      }
    }
    const fr = studio('fraction');
    expect(new Set(fr.items(fr.presets[0]).map(p => p.rel)).size).toBeGreaterThan(1);
  });

  it('counts a practice error once and keeps an aided first answer out of family mastery', () => {
    const original = { itemId: 'mt1', activity: 'math_ccc', word: '7 × 8', attempted: true, correct: false, firstTry: false, supports: { diag_add_not_mul: 1, copied: 1 } };
    const repeat = { ...original, itemId: 'mt1-again', practice: true, correct: true, firstTry: true, supports: 'afterTeaching:1' };
    const aided = { ...original, itemId: 'mt2', correct: true, firstTry: true, supports: 'workedExample:1' };
    const practice = [{ mode: 'practice', items: [original, repeat, aided] }];
    const report = reader.mathTeachingReport(practice);
    expect(report.evidence.map(r => [r.key, r.count])).toEqual([['prompted', 1], ['corrected', 1]]);
    expect(report.misconceptions).toMatchObject([{ code: 'diag_add_not_mul', count: 1 }]);
    expect(reader.mathFamilyMasteryReport(practice).buckets[0]).toMatchObject({ items: 2, firstTryRight: 0 });
    expect(reader.mathTeachingReport([{ mode: 'probe', items: [original] }]).evidence).toEqual([]);
  });
});
