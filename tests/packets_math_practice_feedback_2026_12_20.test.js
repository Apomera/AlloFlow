import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const practice = require('../packet_math_practice_builder.js');
const read = (name) => readFileSync(name, 'utf8');
const host = {};
host.window = host;
new Function('window', read('word_sounds_take_home_loader.js')).call(host, host);
const loader = host.AlloWordSoundsTakeHome;
const open = [];
afterEach(() => { while (open.length) open.pop().close(); });

function play(options) {
  const lesson = practice.lessonFromMathPractice({ loader, mode: 'ccc', ...options });
  if (options.check) lesson.helpPlan = { mode: 'check' };
  const packet = practice.buildMathPracticePacket({ loader, lesson, repeatMissed: !!options.repeatMissed });
  const w = new JSDOM(packet.html, {
    runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://packet.test/math.html',
  }).window;
  open.push(w);
  let saved;
  w.Blob = class { constructor(parts) { this.body = parts.join(''); } };
  w.URL.createObjectURL = (blob) => { saved = blob.body; return 'blob:results'; };
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = () => {};
  const q = (selector) => w.document.querySelector(selector);
  const click = (selector) => {
    const button = q(selector);
    if (!button || button.closest('[hidden]')) throw Error('Unavailable button ' + selector);
    button.click();
  };
  q('#learner-name').value = 'BlueFin';
  [...w.document.querySelectorAll('#app button')].find((b) => b.textContent === 'Start').click();
  return {
    q, click,
    type: (value) => [...String(value), 'next'].forEach((key) => click('[data-key="' + key + '"]')),
    slot: () => q('[data-slot]').textContent,
    save: () => { click('[data-save-json]'); return JSON.parse(saved); },
  };
}

describe('Math Fact Practice correction and recall', () => {
  it('records a correct response with an optional worked example as prompted and offers a covered return', () => {
    const t = play({ facts: '7 x 8, 3 + 4', recallFirst: true, repeatMissed: true });
    t.click('[data-mf-example-btn]');
    t.click('[data-mf-example-btn]');
    t.type(56);
    t.click('[data-next]');
    t.type(7);
    t.click('[data-next]');
    expect(t.slot()).toBe('?');
    t.type(56);
    t.click('[data-next]');
    const saved = t.save();
    expect(saved.items[0]).toMatchObject({ correct: true, firstTry: false, supports: { workedExample: 1 } });
    expect(saved.items[1]).toMatchObject({ correct: true, firstTry: true });
    expect(saved.items[2]).toMatchObject({ practice: 'practice', firstTry: true });
  });

  it('shows an array or trade at the error, removes supports on retry, then asks again with the answer covered', () => {
    const t = play({ facts: '7 x 8, 28 + 15, 3 + 4', repeatMissed: true });
    expect(t.slot()).toBe('56');
    t.click('[data-mf-example-btn]');
    t.click('[data-cover]');
    expect(t.q('[data-mf-example]').hidden).toBe(true);
    t.type(15);
    const fix = t.q('[data-math-correction]');
    expect(fix.hidden).toBe(false);
    expect(fix.textContent).toContain('7 equal rows of 8');
    expect(fix.textContent).toContain('5 rows (40)');
    expect(fix.querySelectorAll('span')).toHaveLength(7);
    expect([...fix.querySelectorAll('span')].every((row) => row.textContent.length === 8)).toBe(true);
    expect(t.q('[data-pad-input]').getAttribute('aria-describedby')).toBe(fix.id);
    t.type(56);
    expect(t.slot()).toBe('?');
    expect(fix.textContent).toBe('');
    expect(t.q('[data-feedback]').textContent).toBe('');
    expect(t.q('[data-pad-input]').hasAttribute('aria-describedby')).toBe(false);
    t.type(15);
    t.type(56);
    t.type(56);
    t.click('[data-next]');
    t.click('[data-cover]');
    t.type(33);
    expect(t.q('[data-math-correction]').textContent).toContain('Trade 10 ones for 1 ten');
    t.type(43);
    t.type(43);
    t.click('[data-next]');
    t.click('[data-cover]');
    t.type(7);
    t.click('[data-next]');
    for (const answer of [56, 43]) {
      expect(t.slot()).toBe('?');
      expect(t.q('[data-cover]').hidden).toBe(true);
      t.type(answer);
      t.click('[data-next]');
    }
    const result = t.save();
    expect(loader.parseResult(result).integrity).toBe('ok');
    expect(result.items[0]).toMatchObject({ firstTry: false, correct: true,
      supports: { diag_add_not_mul: 1, copied: 2, workedExample: 1 } });
    expect(result.items[1]).toMatchObject({ firstTry: false, supports: { diag_regroup_trade: 1, copied: 1 } });
    expect(result.items.slice(3)).toHaveLength(2);
    for (const item of result.items.slice(3)) {
      expect(item).toMatchObject({ practice: 'practice', firstTry: true, correct: true });
      expect(item.itemId).toMatch(/-again$/);
    }
  });

  it('matches a specific response and avoids guessing a cause for unrelated answers', () => {
    const t = play({ facts: '52 - 38, 7 x 8, 6 x 0, 24 / 4, 6 x 7', recallFirst: true });
    for (const [wrong, answer, text] of [
      [26, 14, 'Trade one ten'], [48, 56, 'Add one row of 8'], [6, 0, 'no objects'],
      [96, 6, 'groups of 4 make 24'], [41, 42, ''],
    ]) {
      expect(t.slot()).toBe('?');
      t.type(wrong);
      const fix = t.q('[data-math-correction]');
      expect(fix.hidden).toBe(!text);
      if (text) expect(fix.textContent).toContain(text);
      t.type(answer);
      t.type(answer);
      t.click('[data-next]');
    }
    const codes = t.save().items.map((item) => Object.keys(item.supports).filter((key) => key.startsWith('diag_')));
    expect(codes).toEqual([['diag_regroup_trade'], ['diag_group_count'], ['diag_zero_rule'], ['diag_wrong_operation'], []]);
  });

  it('supports rehearsal and keeps the teacher opt-out and check mode free of new help', () => {
    const rehearsal = play({ mode: 'rehearsal', factSet: 'mul-7', recallFirst: true });
    expect(rehearsal.slot()).toBe('?');
    rehearsal.type(15);
    expect(rehearsal.q('[data-math-correction]').textContent).toContain('7 equal rows of 8');
    const off = play({ facts: '7 x 8', teachMissed: false });
    off.click('[data-cover]');
    off.type(15);
    expect(off.q('[data-math-correction]')).toBeNull();
    const check = play({ facts: '7 x 8', check: true });
    expect(check.slot()).toBe('?');
    check.type(15);
    expect(check.q('[data-mf-example], [data-math-correction], [data-math-teach]')).toBeNull();
    expect(check.q('[data-fact]').textContent).not.toContain('56');
    expect(check.q('[data-feedback]').textContent).not.toContain('56');
  });

  it('models before asking in the printable routine and includes guided, delayed and transfer prompts', () => {
    const file = 'packets-math-practice.html';
    const w = new JSDOM(read(file), { runScripts: 'outside-only', url: 'https://packet.test/' + file }).window;
    open.push(w);
    for (const script of w.document.querySelectorAll('script[src]')) w.eval(read(script.getAttribute('src')));
    const sheet = w.AlloMathWorksheet;
    const plan = practice.planMathPractice({ mode: 'ccc', facts: '7 x 8, 28 + 15' });
    const facts = sheet.routineFacts(plan.cards);
    const doc = new w.DOMParser().parseFromString(sheet.buildMathRoutineHtml({ plan, facts, cardOn: true }), 'text/html');
    const steps = [...doc.querySelectorAll('ol li')].map((node) => node.textContent);
    expect(steps[0]).toContain('40 + 16 = 56');
    expect(doc.querySelectorAll('.model circle')).toHaveLength(56);
    expect(doc.querySelector('.model rect ~ line')).toBeTruthy();
    expect(steps[1]).toContain('below the first five rows');
    expect(steps[2]).toContain('Cover the answer and model');
    expect(steps[4]).toContain('without hints');
    expect(steps[5]).toContain('Transfer');
    expect(facts[1].strategy).toContain('20 + 10 + 10 + 3 = 43');
    const allDemos = ['4 + 4', '3 + 3', '7 + 7', '11 + 11', '13 + 13'];
    const examples = sheet.workedExamplesForMathFacts(allDemos);
    for (const fact of allDemos) expect(examples.some((ex) => ex.text.includes(fact + ' ='))).toBe(false);
  });
});
