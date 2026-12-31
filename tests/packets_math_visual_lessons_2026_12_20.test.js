import { afterEach, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readdirSync, readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { TextEncoder } from 'node:util';
const require = createRequire(import.meta.url);
const bank = require('../packets_math_routines.js');
const api = require('../packets-math-routines.js');
const verifier = require('../packets_verify_core.js');
const reader = require('../packets_results_reader.js');
const read = file => readFileSync(file, 'utf8');
const open = [];
afterEach(async () => {
  // Re-render the covered figure on any queued details toggle before closing the DOM.
  if (open.length) await new Promise(resolve => setTimeout(resolve, 0));
  while (open.length) open.pop().close();
});

function ui(id, student, review = false, slot = '', framed = false) {
  const file = 'packets-math-routines.html';
  const html = !student ? read(file) : Array.isArray(id) ? api.mixStudentFile(id, review) : api.studentFile(id, review);
  const w = new JSDOM(html, {
    beforeParse(view) { if (framed) view.parent = {}; },
    url: 'https://packets.test/' + file + '#routine=' + id + (slot ? '&problem=' + slot : ''), runScripts: student ? 'dangerously' : 'outside-only'
  }).window;
  open.push(w);
  const d = w.document;
  let saved;
  w.TextEncoder = TextEncoder;
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.Blob = class { constructor(parts) { saved = parts.join(''); } };
  w.HTMLAnchorElement.prototype.click = () => {};
  w.URL.createObjectURL = () => 'blob:local';
  w.URL.revokeObjectURL = () => {};
  if (!student) for (const script of d.querySelectorAll('script[src]')) w.eval(read(script.getAttribute('src')));
  function press(text) {
    const btn = Array.from(d.querySelectorAll('button')).find(b => b.textContent === text && !b.closest('[hidden]'));
    expect(btn, 'Missing control ' + text + ' in ' + id).toBeTruthy();
    btn.click();
  }
  function type(value) { d.querySelector('#mr-board input').value = value; press('Check my answer'); }
  function number(value) {
    d.querySelector('#mr-board .mr-part input').value = value;
    press('Check this step');
  }
  function model() {
    if (!student) press('Teach this lesson');
    for (let n = 1; n <= 3; n++) {
      press('Show step ' + n + ' of 3');
      expect(d.querySelectorAll('.mr-steps li')).toHaveLength(n);
    }
    press('Solve one together');
    const current = bank.routines.find(r => r.items[1].prompt === d.querySelector(student ? '#mr-board h2' : '#mr-board h1').textContent);
    const step = current.items[1].step;
    expect(d.querySelector('#mr-step-question').textContent).toBe(step.question);
    expect(d.querySelector('#mr-board input, .mr-answer')).toBeNull();
    press(step.choices.find(c => c !== step.answer));
    expect(d.querySelector('.mr-step-note').textContent).toContain(step.why);
    expect(d.querySelector('#mr-board input, .mr-answer')).toBeNull();
    press(step.answer);
  }
  function results() {
    d.querySelector('.mr-code').value = 'Test07';
    press('Save results CSV');
    const out = reader.readCsv(saved);
    expect(out.ok).toBe(true);
    expect(out.sessions).toHaveLength(1);
    expect(out.sessions[0].items).toHaveLength(2);
    return { sessions: out.sessions, rows: out.sessions[0].items, evidence: reader.mathTeachingReport(out.sessions).evidence, csv: reader.mathTeachingCsv(out.sessions, 'Test07') };
  }
  return { d, press, type, number, model, results, saved: () => saved };
}

// Derive all four numbers directly from the representation, independently
// of the response parser, question builders and printed keys.
function expectedAnswers(s) {
  const dots = str => str.replace(/0/g, '').length;
  switch (s.kind) {
    case 'frame': {
      const count = dots(s.pattern), left = dots(s.pattern.slice(0, s.pattern.length === 5 ? 2 : 5));
      return [count, left, count - left, s.pattern.length - count];
    }
    case 'pairs': {
      const sum = s.top + s.bottom, pairs = Math.min(s.top, s.bottom);
      return [sum, pairs, sum % 2 ? sum - 1 : sum - 2, Math.floor(sum / 2)];
    }
    case 'line': {
      const n = s.start + s.distance;
      return s.ones ? [n, s.distance, s.start + 1, s.start] :
        [n, Math.abs(10 - s.start), Math.abs(10 - n), s.start];
    }
    case 'groups': {
      const whole = Math.floor(s.total / s.size), left = s.total % s.size;
      if (s.mode === 'share') return [whole, s.size, s.total - s.size, s.total];
      if (s.mode === 'group') return [whole, s.total - s.size, s.total - 2 * s.size, s.total];
      if (s.mode === 'full') return [whole, s.total - left, left, left];
      return [Math.ceil(s.total / s.size), s.total - left, left, (s.size - left) % s.size];
    }
    case 'bars': {
      const [[a, b], second] = s.bars, first = a * s.parts / b;
      if (!second) return [first + '/' + s.parts, s.parts / b, first, s.parts - first];
      const [c, d] = second, other = c * s.parts / d;
      const top = (a * d + (s.subtract ? -c : c) * b) * s.parts / (d * b);
      return [top + '/' + s.parts, b === d ? s.parts : first, other, first];
    }
    case 'grid': {
      const [a, b] = s.given.replace('%', '').split('/').map(Number);
      const count = s.mode === 'percent' ? a : Math.round(100 * a / (b || 1));
      const answer = s.mode === 'percent' ? a / 100 : count + '%';
      return [answer, b ? 100 / b : Math.floor(count / 10), b ? a : count % 10, 100 - count];
    }
    case 'story': {
      const [a, b, c] = s.values;
      return s.share ? [(a + b) / c, a + b, c, a + b] : [a * b - c, a * b, c, a * b];
    }
    case 'reverse': {
      const [a, b] = s.changes;
      return [s.end - (a + b), s.end - b, Math.abs(a), s.end];
    }
    case 'coordinate': {
      const x = s.p2[0], y = s.p2[1], dm = s.m[0] - s.m2, db = s.b2 - s.b;
      return [x, dm, db, y];
    }
    case 'distributive': {
      const mid = s.a + s.b, cst = s.a * s.b;
      return s.askConst ? [cst, mid, cst, mid] : [mid, mid, cst, cst];
    }
    case 'data_plot': {
      const sorted = s.values.slice().sort((u, v) => u - v);
      const sum = sorted.reduce((acc, v) => acc + v, 0);
      const mid = Math.floor(sorted.length / 2);
      const median = sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
      const mean = Math.round((sum / sorted.length) * 100) / 100;
      return s.measure === 'mean'
        ? [mean, sorted[0], sum, sum]
        : [median, sorted[0], sorted[sorted.length - 1], sorted[sorted.length - 1] - sorted[0]];
    }
    default: throw Error(s.kind);
  }
}

describe('Visual math reviews across days', () => {
  const routines = bank.routines;
  const el = (u, key) => u.d.getElementById('mr-' + key);
  function change(u, key, value) {
    const control = el(u, key);
    control.value = value;
    control.dispatchEvent(new u.d.defaultView.Event('change'));
  }
  function printing(u) {
    const w = u.d.defaultView, copies = [];
    w.print = () => {
      w.dispatchEvent(new w.Event('beforeprint'));
      copies.push(el(u, 'printout').innerHTML);
      w.dispatchEvent(new w.Event('afterprint'));
    };
    return copies;
  }
  async function upload(u, csv) {
    el(u, 'return').open = true;
    const files = [csv].flat().map(data => ({ size: data.length, text: async () => data }));
    Object.defineProperty(el(u, 'file'), 'files', { configurable: true, value: files });
    el(u, 'file').dispatchEvent(new u.d.defaultView.Event('change'));
    await new Promise(resolve => setTimeout(resolve, 0));
  }

  it('recalculates each whole answer, both intermediate numbers and the unscored check across all activities', () => {
    const seen = new Set(routines.flatMap(r => r.items.concat(r.compare.items, r.review, r.extra, r.reason.item)).map(i => i.prompt));
    let count = 0;
    for (const r of routines) {
      expect(r.rounds).toHaveLength(9);
      for (const [k, item] of r.rounds.entries()) {
        expect(item.id).toBe(r.id + '-' + (15 + k));
        expect(seen.has(item.prompt), item.id).toBe(false);
        seen.add(item.prompt);
        expect(api.accepts(item, item.step.match), item.id).toBe(false);
        expect(api.errorCue(item, item.step.match)).toBe(item.step.cue);
      }
      for (const item of r.items.concat(r.compare.items, r.review, r.extra, r.reason.item, r.rounds, r.practice.items)) {
        const check = api.anotherWay(item);
        expect([item.answer, ...item.work.map(w => w.answer), check.answer], item.id).toEqual(expectedAnswers(item.build).map(String));
        expect(check.answer).toMatch(/^\d+$/);
        expect(JSON.stringify(check)).not.toMatch(/NaN|undefined|\[object/);
        if (item.build.kind === 'groups') {
          expect(item.prompt.toLowerCase()).toContain(item.contents);
          expect(check.question).toContain(item.contents);
          if (item.build.mode === 'fit' && item.unit === 'cars') expect(check.question).toContain('seats are empty');
        }
        expect(api.accepts(item, item.answer)).toBe(true);
        count++;
      }
    }
    expect(count).toBe(621);
  });

  it('gives every skill a separate unscored example, guided item and transfer with matching paper keys', () => {
    const prompts = new Set(routines.flatMap(r => r.items.concat(r.extra, r.review, r.rounds, r.compare.items, r.reason.item)).map(i => i.prompt));
    const result = new Set();
    for (const r of routines) {
      const { focus, blocks } = api.compile(r.id, 'focus');
      expect(focus.names).toHaveLength(3);
      const file = api.studentFile(r.id, 'focus');
      const report = verifier.verifyPacket(file);
      expect(report.result, r.id).toBe('closed');
      expect(report.script.verdict).toBe('agree');
      expect(file).not.toMatch(/Save results CSV|Try three new problems|alloflow-packet-result/);
      const sheet = api.printFile(r.id, false, 'focus');
      const key = api.printFile(r.id, true, 'focus');
      expect(sheet).not.toMatch(/<script|Listen for|First try|If you hear/);
      expect(sheet).not.toContain(focus.listen);
      expect(key).toContain(focus.listen);
      expect(key).toContain(focus.ask);
      expect(blocks[0].items).toHaveLength(3);
      for (const [i, item] of blocks[0].items.entries()) {
        expect(prompts.has(item.prompt), item.id).toBe(false);
        prompts.add(item.prompt);
        result.add(item.id);
        expect(sheet).toContain(item.prompt);
        expect(key).toContain(item.explanation);
        expect(sheet).not.toContain(item.explanation);
        for (const part of item.work) {
          if (i < 2) expect(sheet).toContain(part.question);
          expect(sheet).not.toContain(part.model);
        }
      }
      for (const item of r.items.concat(r.extra, r.review, r.rounds, r.compare.items)) {
        expect(file).not.toContain('"' + item.id + '"');
      }
    }
    expect(result.size).toBe(69);
    const frame = api.compile('ten-frame', 'focus').blocks[0].items[0];
    expect(frame.drawing.working).toContain('in the top row');
    expect(frame.drawing.working).not.toContain('on the left');
    const combined = api.printFile('all', false, 'focus', true);
    expect(combined.match(/<main /g)).toHaveLength(46);
    expect(combined.match(/class="mr-sheet mr-practice"/g)).toHaveLength(23);
  });

  it('starts at a chosen step and covers worked quantities for the last problem, even during printing', () => {
    const r = routines[5], [model, guided, solo] = r.practice.items;
    const u = ui(r.id, true, 'focus'), board = el(u, 'board'), copies = printing(u);
    const picker = board.querySelector('select');
    picker.value = '1';
    picker.dispatchEvent(new u.d.defaultView.Event('change'));
    expect(board.textContent).toContain(model.work[0].model);
    expect(board.textContent).not.toContain(model.work[1].model);
    u.press('Show step B');
    expect(board.textContent).toContain(model.work[1].model);
    u.press('Cover this step');
    expect(board.textContent).not.toContain(model.work[1].model);
    u.press('Show step B'); u.press('Finish the example'); u.press('Show the answer');
    expect(board.textContent).toContain(model.explanation);
    u.press('Practice with new numbers');
    expect(board.textContent).toContain(guided.work[1].question);
    u.number('91');
    expect(board.textContent).toContain(guided.work[1].cue);
    u.press('Show this step');
    expect(board.textContent).toContain(guided.work[1].model);
    u.press('Cover and try this step'); u.number(guided.work[1].answer);
    u.press('Finish the problem'); u.type(guided.answer);
    u.press('Try one without steps');
    expect(board.textContent).toContain(solo.prompt);
    expect(board.textContent).not.toContain(solo.finish);
    expect(board.querySelector('svg,.mr-previous,.mr-answer')).toBeNull();
    u.type('93');
    u.press('Work in steps');
    u.press('Back to the problem');
    expect(board.querySelector('input').value).toBe('93');
    u.type(solo.answer);
    expect(board.textContent).toContain('Correct after practice');
    expect(board.querySelector('details').open).toBe(false);
    expect(board.querySelector('details').textContent).toContain(r.practice.listen);
    u.d.defaultView.print();
    expect(copies[0]).toContain(guided.prompt);
    expect(copies[0]).not.toContain(solo.explanation);
    expect(copies[0]).not.toContain(r.practice.listen);
    u.press('Cover and solve again');
    expect(board.querySelector('input').value).toBe('');
    expect(board.textContent).not.toContain(solo.explanation);
  });

  it('suggests the part that needed a cue, preserves the CSV and plans from the same skill privately', async () => {
    const r = routines[5], u = ui(r.id, true, 'extra'), first = r.extra[0];
    const printed = printing(u);
    u.press('Show a hint'); u.press('Work in steps');
    u.number(first.work[0].answer); u.press('Next step');
    u.number('7791'); u.number(first.work[1].answer); u.press('Finish the problem');
    for (const item of [...r.extra, first]) { u.type(item.answer); u.press('Continue'); }
    u.d.querySelector('.mr-code').value = 'Example17';
    u.press('Save results CSV');
    const saved = u.saved();
    expect(saved).toContain('math_step_b_cue');
    u.press('Practice · ' + r.title);
    expect(el(u, 'board').querySelector('select').value).toBe('1');
    expect(u.d.querySelector('.mr-code')).toBeNull();
    u.press('Build a model'); u.press('Print a blank work mat');
    expect(printed[0]).toContain('Build a model · Mat 6');
    u.press('Back to this step'); u.press('Show step B');
    u.d.defaultView.print();
    expect(printed[1]).toContain(r.practice.items[0].prompt);
    expect(printed[1]).not.toMatch(/Example17|7791|First try/);
    u.press('Back to results');
    expect(u.d.activeElement.textContent).toBe('Practice · ' + r.title);
    u.press('Save results CSV');
    expect(u.saved()).toBe(saved);
    u.d.defaultView.print();
    expect(printed[2]).toContain(first.prompt);
    expect(printed[2]).not.toContain(r.practice.items[0].prompt);
    const teacher = ui('doubles', false), copies = printing(teacher);
    await upload(teacher, saved);
    teacher.press('Print step practice for these skills');
    expect(copies[0].match(/<main /g)).toHaveLength(1);
    expect(copies[0]).toContain(r.practice.items[2].prompt);
    expect(copies[0]).not.toMatch(/Example17|First response|worked model|First try/);
    teacher.press('Save matching teacher keys');
    expect(teacher.saved()).toContain(r.practice.listen);
    expect(teacher.saved()).not.toMatch(/Example17|7791|First response/);
    teacher.press('Practice this problem'); teacher.press('Reteach step B');
    expect(el(teacher, 'plan').textContent).toBe('');
    expect(el(teacher, 'board').querySelector('select').value).toBe('1');
    expect(teacher.d.body.textContent).not.toMatch(/Example17|7791|First response/);
    teacher.press('Back to lesson choices');
    expect(el(teacher, 'question').textContent).toBe(first.prompt);
    expect(el(teacher, 'model').open).toBe(false);
  });

  it('keeps paper and interactive choices separate and respects the selected starting point', () => {
    const r = routines[13], u = ui(r.id, false), prints = printing(u);
    el(u, 'save-focus').click();
    change(u, 'focus-part', '2');
    expect(el(u, 'step-files').hidden).toBe(true);
    el(u, 'add-mat').click(); change(u, 'range', 'all');
    el(u, 'offline').click();
    expect(u.saved()).toBe(api.studentFile(r.id, 'focus', 2));
    el(u, 'print').click();
    expect(prints[0].match(/<main /g)).toHaveLength(46);
    el(u, 'guide').click();
    expect(u.saved()).toBe(api.printFile('all', true, 'focus'));
    u.press('Reteach a step');
    const board = el(u, 'board');
    expect(board.textContent).toContain(r.practice.items[0].work[1].model);
    u.press('Show the answer'); u.press('Practice with new numbers');
    expect(board.textContent).toContain(r.practice.items[1].finish);
    u.press('Show the solution'); u.press('Try one without steps'); u.press('Print step practice');
    expect(prints[1].match(/<main /g)).toHaveLength(1);
    expect(prints[1]).toContain(r.practice.items[2].prompt);
    expect(prints[1]).not.toContain(r.practice.listen);
    u.press('Back to lesson choices');
    expect(u.d.activeElement.id).toBe('mr-practice');
  });

  it('prints one large problem at a time and pairs mats in order without a key or a cue', () => {
    const u = ui('five-frame', false), copies = printing(u);
    el(u, 'save-extra').click(); change(u, 'layout', '2');
    expect(el(u, 'print').textContent).toContain('1 page)');
    el(u, 'print').click();
    expect(copies[0]).toContain(routines[0].extra[1].prompt);
    expect(copies[0]).not.toContain(routines[0].extra[0].prompt);
    expect(copies[0]).toContain('<svg');
    el(u, 'paper').click();
    expect(u.saved()).toBe(api.largeFile('five-frame', '2'));
    change(u, 'range', 'all'); change(u, 'layout', 'all'); el(u, 'add-mat').click();
    expect(el(u, 'print').textContent).toContain('138 pages');
    el(u, 'paper').click();
    const file = u.saved();
    expect(file).not.toMatch(/<script|If you hear|Teacher key/);
    const pages = file.match(/<main [^]*?<\/main>/g);
    expect(pages).toHaveLength(138);
    for (const [n, r] of routines.entries()) {
      r.extra.forEach((item, i) => {
        const k = 6 * n + 2 * i;
        expect(pages[k]).toContain(item.prompt);
        expect(pages[k]).not.toContain(item.hint);
        expect(pages[k]).not.toContain(item.explanation);
        expect(pages[k].includes('<svg')).toBe(item.build.kind === 'frame');
        expect(pages[k + 1]).toContain('Build a model · Mat ' + (n + 1) + '<');
      });
    }
    el(u, 'save-review').click();
    expect(el(u, 'extra-layout').hidden).toBe(true);
    el(u, 'print').click();
    expect(copies[1].match(/<main /g)).toHaveLength(46);
    expect(copies[1]).not.toContain('mr-large');
    expect(() => api.largeFile('all', '0')).toThrow();
  });

  it('saves only blank paper in the embedded viewer and preserves results until a repeat is confirmed', () => {
    const u = ui('make-ten', true, false, '', true);
    const copies = printing(u);
    const r = routines[5];
    u.model(); u.type('14'); u.press('Try one independently');
    for (const answer of ['16', '12']) { u.type(answer); u.press('Continue'); }
    u.d.querySelector('.mr-code').value = 'Example37';
    u.press('Save results CSV');
    const csv = u.saved();
    u.press('Save extra practice to print');
    expect(u.saved()).toContain("script-src 'none'");
    expect(u.saved()).not.toMatch(/Example37|<script|<form|First try|Teacher key/i);
    expect(u.saved().split('<body>')[1]).toBe(api.printFile(r.id, false, 'extra').split('<body>')[1]);
    expect(u.d.body.textContent).toContain('Downloads');
    u.press('Repeat this set'); u.press('Keep these results');
    expect(u.d.activeElement.textContent).toBe('Repeat this set');
    u.press('Save results CSV');
    expect(u.saved()).toBe(csv);
    u.press('Try three new problems');
    const input = el(u, 'board').querySelector('input');
    input.value = '77883';
    u.press('Save this problem in large type to print');
    expect(u.saved()).toContain(r.extra[0].prompt);
    expect(u.saved()).not.toContain(r.extra[1].prompt);
    expect(u.saved()).not.toMatch(/Example37|77883/);
    expect(input.value).toBe('77883');
    u.press('Save a blank copy to print');
    expect(u.saved()).toContain(r.extra[1].prompt);
    expect(u.saved()).not.toMatch(/Example37|77883/);
    for (const item of r.extra) { u.type(item.answer); u.press('Continue'); }
    u.press('Repeat this set'); u.press('Start again');
    expect(el(u, 'board').querySelector('h2').textContent).toBe(r.extra[0].prompt);
    expect(u.d.querySelector('.mr-code')).toBeNull();
    expect(copies).toEqual([]);
  });

  it('saves the active practice sheet and work mat inside the viewer without exposing a solution', () => {
    const r = routines[13], u = ui(r.id, true, 'focus', '', true);
    const copies = printing(u);
    u.press('Show step A'); u.press('Save a blank copy to print');
    expect(u.saved().split('<body>')[1]).toBe(api.printFile(r.id, false, 'focus').split('<body>')[1]);
    expect(u.saved()).not.toContain(r.practice.items[0].work[0].model);
    expect(u.saved()).not.toMatch(/<script|<input|<form|Teacher key/);
    u.press('Build a model'); u.press('Save a work mat to print');
    expect(u.saved()).toContain('Build a model · Mat 14');
    u.press('Back to this step'); u.press('Save a blank copy to print');
    expect(u.saved()).toContain(r.practice.items[2].prompt);
    expect(u.saved()).not.toContain(r.practice.listen);
    expect(copies).toEqual([]);
  });

  it('adds single-problem large-print support across step practice on the board and in standalone viewer files', () => {
    const r = routines[5], u = ui(r.id, false), prints = printing(u);
    u.press('Reteach a step');
    u.press('Print this problem in large type');
    expect(prints[0]).toContain('Step practice');
    expect(prints[0]).toContain(r.practice.items[0].prompt);
    expect(prints[0]).not.toContain(r.practice.items[0].work[0].model);
    expect(prints[0]).not.toMatch(/<script|Listen for/);
    u.press('Show step A');
    u.press('Go to step B');
    u.press('Show step B');
    u.press('Finish the example');
    u.press('Show the answer');
    u.press('Practice with new numbers');
    u.press('Print this problem in large type');
    expect(prints[1]).toContain(r.practice.items[1].prompt);
    expect(prints[1]).toContain('Problem 2');
    expect(prints[1]).not.toContain(r.practice.items[1].work[0].model);

    const frame = routines[0];
    const standalone = ui(frame.id, true, 'focus', '', true);
    const report = verifier.verifyPacket(api.studentFile(frame.id, 'focus', 0));
    expect(report.result).toBe('closed');
    expect(report.script.verdict).toBe('agree');
    standalone.press('Show step A');
    standalone.press('Save this problem in large type to print');
    const saved1 = standalone.saved();
    expect(saved1).toContain("script-src 'none'");
    expect(saved1).toContain('Step practice');
    expect(saved1).toContain(frame.practice.items[0].prompt);
    expect(saved1).toContain('<svg');
    expect(saved1).not.toContain(frame.practice.items[0].work[0].model);
    standalone.press('Go to step B');
    standalone.press('Show step B');
    standalone.press('Finish the example');
    standalone.press('Show the answer');
    standalone.press('Practice with new numbers');
    standalone.press('Save this problem in large type to print');
    expect(standalone.saved()).toContain(frame.practice.items[1].prompt);
    expect(standalone.saved()).toContain('Problem 2');
    standalone.number(frame.practice.items[1].work[0].answer);
    standalone.press('Next step');
    standalone.number(frame.practice.items[1].work[1].answer);
    standalone.press('Finish the problem');
    standalone.type(frame.practice.items[1].answer);
    standalone.press('Try one without steps');
    const draft = el(standalone, 'board').querySelector('input');
    draft.value = '88442';
    standalone.press('Save this problem in large type to print');
    const saved3 = standalone.saved();
    expect(saved3).toContain(frame.practice.items[2].prompt);
    expect(saved3).toContain('Problem 3');
    expect(saved3).not.toMatch(/88442|<script|Listen for/);
    expect(draft.value).toBe('88442');
  });

  it('saves blank step practice sheets and toggles large print cleanly in CSV plans', async () => {
    const r = routines[13], student = ui(r.id, true, 'extra');
    for (const item of r.extra) {
      if (item === r.extra[0]) { student.press('Show a hint'); student.press('Work in steps'); student.number('999'); student.number(item.work[0].answer); student.press('Next step'); student.number(item.work[1].answer); student.press('Finish the problem'); }
      student.type(item.answer);
      student.press('Continue');
    }
    student.type(r.extra[0].answer);
    student.press('Continue');
    student.d.querySelector('.mr-code').value = 'Synth42';
    student.press('Save results CSV');
    const csv = student.saved();

    const teacher = ui('doubles', false), copies = printing(teacher);
    await upload(teacher, csv);
    teacher.press('Save step practice sheets');
    const standard = teacher.saved();
    expect(standard).toContain("script-src 'none'");
    expect(standard.match(/<main /g)).toHaveLength(1);
    expect(standard).toContain(r.practice.items[2].prompt);
    expect(standard).not.toMatch(/Synth42|999|Listen for|Teacher key/);

    const largeBox = el(teacher, 'plan').querySelector('input[type="checkbox"]');
    largeBox.click();
    teacher.press('Print step practice for these skills (3 pages)');
    expect(copies[0].match(/<main /g)).toHaveLength(3);
    expect(copies[0]).toContain('Step practice');
    expect(copies[0]).not.toMatch(/Synth42|999|Listen for|Teacher key/);
    teacher.press('Save large-print step practice');
    expect(teacher.saved()).toBe(api.largeFile(r.id, 'all', false, 'focus'));
    expect(teacher.saved()).not.toMatch(/Synth42|999|<script/);

    teacher.press('Clear results');
    expect(el(teacher, 'plan').children).toHaveLength(0);
    await upload(teacher, csv);
    teacher.press('Print step practice for these skills');
    expect(copies[1].match(/<main /g)).toHaveLength(1);
  });

  it('supports large-print sheets for mixed reviews and non-extra sets without exposing extra-layout on review', () => {
    const u = ui('make-ten', false), copies = printing(u);
    el(u, 'save-review').click();
    expect(el(u, 'extra-layout').hidden).toBe(true);
    expect(el(u, 'large-wrap').hidden).toBe(false);
    el(u, 'large-toggle').click();
    expect(el(u, 'print').textContent).toContain('3 pages');
    el(u, 'print').click();
    expect(copies[0].match(/mr-large/g)).toHaveLength(3);
    expect(copies[0]).toContain(routines[5].review[0].prompt);
    el(u, 'paper').click();
    expect(u.saved()).toBe(api.largeFile('make-ten', 'all', false, true));

    el(u, 'save-focus').click();
    el(u, 'paper').click();
    expect(u.saved()).toBe(api.largeFile('make-ten', 'all', false, 'focus'));

    el(u, 'save-lesson').click();
    el(u, 'paper').click();
    expect(u.saved()).toBe(api.largeFile('make-ten', 'all', false, false));
    expect(u.saved().match(/<main /g)).toHaveLength(3);
    expect(u.saved()).not.toContain(routines[5].items[0].prompt);

    el(u, 'mix').open = true;
    change(u, 'mix-preset', '5');
    change(u, 'mix-round', 'A');
    el(u, 'mix-large').click();
    expect(el(u, 'mix-print').textContent).toContain('3 pages');
    el(u, 'mix-print').click();
    expect(copies[1].match(/mr-large/g)).toHaveLength(3);
    el(u, 'mix-paper').click();
    expect(u.saved()).toBe(api.mixFile(api.mixes[4].ids, 'A', 'large', false));
    el(u, 'mix-all').click();
    expect(el(u, 'mix-print').textContent).toContain('9 pages');
    el(u, 'mix-paper').click();
    expect(u.saved()).toBe(api.mixFile(api.mixes[4].ids, 'A', 'large', true));

    const allMixLarge = api.mixFile('all', 'A', 'large', true);
    expect(allMixLarge.match(/<main /g)).toHaveLength(81);
    expect(allMixLarge).not.toMatch(/<script|Teacher key|If you hear/);
  });

  it('uses inline confirmation when leaving a scored live lesson without invoking window.confirm', () => {
    const u = ui('count-on', false);
    let confirmCalls = 0;
    u.d.defaultView.confirm = () => { confirmCalls++; return true; };
    u.model();
    u.press('Show the solution');
    u.press('Try one independently');
    u.press('Correct independently');
    u.press('End lesson');
    expect(confirmCalls).toBe(0);
    expect(el(u, 'board').hidden).toBe(false);
    expect(u.d.body.textContent).toContain('Leave this lesson?');
    u.press('Keep this lesson');
    expect(el(u, 'board').hidden).toBe(false);
    expect(u.d.activeElement.textContent).toBe('End lesson');
    u.press('End lesson');
    u.press('Leave and discard marks');
    expect(confirmCalls).toBe(0);
    expect(el(u, 'board').hidden).toBe(true);
    expect(el(u, 'picker').hidden).toBe(false);
  });

  it('pairs skill-matched work mats with large-print mixed reviews and CSV plans', async () => {
    const u = ui('full-groups', false), copies = printing(u);
    el(u, 'mix').open = true;
    change(u, 'mix-preset', '5');
    change(u, 'mix-round', 'A');
    expect(el(u, 'mix-mat-wrap').hidden).toBe(true);
    el(u, 'mix-large').click();
    expect(el(u, 'mix-mat-wrap').hidden).toBe(false);
    el(u, 'mix-add-mat').click();
    expect(el(u, 'mix-print').textContent).toContain('with mats (6 pages)');
    el(u, 'mix-print').click();
    const dayPages = copies[0].match(/<main [^]*?<\/main>/g);
    expect(dayPages).toHaveLength(6);
    const itemsA = api.mixLesson(api.mixes[4].ids, 'A').blocks[0].items;
    itemsA.forEach((item, i) => {
      expect(dayPages[2 * i]).toContain(item.prompt);
      expect(dayPages[2 * i + 1]).toContain('Build a model · Mat ' + item.skill.number);
    });
    expect(copies[0]).not.toMatch(/<script|Teacher key|If you hear/);
    el(u, 'mix-all').click();
    expect(el(u, 'mix-print').textContent).toContain('with mats (18 pages)');
    el(u, 'mix-paper').click();
    expect(u.saved()).toBe(api.mixFile(api.mixes[4].ids, 'A', 'large', true, true));

    // Multi-day mixed review CSV plan offers both Compare and Reteach a step, plus duplex mats
    const ids = api.mixes[4].ids;
    const csvs = [];
    for (const letter of ['A', 'B']) {
      const s = ui(ids, true, letter);
      const items = api.mixLesson(ids, letter).blocks[0].items;
      for (const item of items) {
        if (letter === 'B' && item === items[0]) s.press('Show a hint');
        s.type(item.answer);
        s.press('Continue');
      }
      if (letter === 'B') { s.type(items[0].answer); s.press('Continue'); }
      s.d.querySelector('.mr-code').value = 'MixLab7';
      s.press('Save results CSV');
      csvs.push(s.saved());
    }
    const teacher = ui('doubles', false), planCopies = printing(teacher);
    await upload(teacher, csvs);
    const boxes = el(teacher, 'plan').querySelectorAll('input[type="checkbox"]');
    boxes[1].click();
    teacher.press('Print step practice for these skills with mat (2 pages)');
    expect(planCopies[0].match(/<main /g)).toHaveLength(2);
    expect(planCopies[0]).toContain('Build a model · Mat ');
    boxes[0].click();
    teacher.press('Save large-print step practice with mats');
    expect(teacher.saved().match(/<main /g)).toHaveLength(6);
    expect(teacher.saved()).not.toMatch(/MixLab7|<script|Teacher key|Listen for/);
    teacher.press('Reteach a step for this skill');
    expect(el(teacher, 'plan').textContent).toBe('');
    expect(el(teacher, 'board').dataset.practice).toBeTruthy();
    expect(teacher.d.body.textContent).not.toContain('MixLab7');
    teacher.press('Back to lesson choices');
    expect(teacher.d.activeElement.id).toBe('mr-practice');
  });

  it('cancels inline End lesson and Repeat this set confirmations with Escape', () => {
    const teacher = ui('count-on', false);
    teacher.model();
    teacher.press('Show the solution');
    teacher.press('Try one independently');
    teacher.press('Correct independently');
    teacher.press('End lesson');
    teacher.d.activeElement.dispatchEvent(new teacher.d.defaultView.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(el(teacher, 'board').hidden).toBe(false);
    expect(el(teacher, 'board').textContent).not.toContain('Leave this lesson?');
    expect(teacher.d.activeElement.textContent).toBe('End lesson');

    const student = ui('make-ten', true, 'extra');
    for (const item of routines[5].extra) { student.type(item.answer); student.press('Continue'); }
    student.d.querySelector('.mr-code').value = 'EscCheck';
    student.press('Save results CSV');
    const csv = student.saved();
    student.press('Repeat this set');
    student.d.activeElement.dispatchEvent(new student.d.defaultView.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(el(student, 'board').textContent).not.toContain('Start this set again?');
    expect(student.d.activeElement.textContent).toBe('Repeat this set');
    student.press('Save results CSV');
    expect(student.saved()).toBe(csv);
  });

  it('filters lessons instantly by number or keyword and resets cleanly on Escape or topic switch', () => {
    const u = ui('five-frame', false);
    const find = el(u, 'find');
    find.value = '14';
    find.dispatchEvent(new u.d.defaultView.Event('input'));
    expect(el(u, 'category').textContent).toBe('Search results (1)');
    expect(el(u, 'lessons').textContent).toContain('common denominator');
    expect(el(u, 'find-status').textContent).toContain('1 of 23');
    expect(el(u, 'find-clear').hidden).toBe(false);

    find.value = 'leftovers';
    find.dispatchEvent(new u.d.defaultView.Event('input'));
    expect(el(u, 'lessons').children.length).toBeGreaterThanOrEqual(1);
    expect(el(u, 'find-status').textContent).toContain('of 23 lessons');

    find.value = 'zzzz-none';
    find.dispatchEvent(new u.d.defaultView.Event('input'));
    expect(el(u, 'lessons').children).toHaveLength(0);
    expect(el(u, 'find-status').textContent).toContain('No lesson matches');

    find.dispatchEvent(new u.d.defaultView.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(find.value).toBe('');
    expect(el(u, 'find-clear').hidden).toBe(true);
    expect(el(u, 'category').textContent).toBe('Number sense');
    expect(el(u, 'lessons').children).toHaveLength(2);
  });

  it('runs small-group mode with per-learner marks, multi-session CSV output, and clean print isolation', () => {
    const u = ui('make-ten', false), copies = printing(u);
    el(u, 'group').open = true;
    const input = el(u, 'group-codes');
    input.value = 'Red1, Blue2, blue2, Green3';
    input.dispatchEvent(new u.d.defaultView.Event('input'));
    expect(el(u, 'group-status').textContent).toContain('3 learner codes: Red1, Blue2, Green3');

    u.model();
    u.press('Show the solution');
    u.press('Try one independently');
    expect(el(u, 'board').textContent).toContain('3-second think time');
    u.press('3-second think time');
    expect(el(u, 'board').querySelector('.mr-wait').hidden).toBe(false);
    // Cycle Blue2 to Not yet, keep Red1 & Green3 Got it
    u.press('Blue2 · Got it');
    expect(u.d.querySelector('[data-learner-chip="Blue2"]').textContent).toBe('Blue2 · Not yet');
    u.press('Record group marks');
    u.press('Cover and try together');
    // Finish the remaining checks cleanly (fix -> apply -> unscored recall -> recheck)
    for (let guard = 0; guard < 15 && !u.d.querySelector('.mr-group-summary'); guard++) {
      const visible = text => Array.from(u.d.querySelectorAll('#mr-board button')).find(b => b.textContent === text && !b.closest('[hidden]'));
      if (u.d.querySelector('#mr-board .mr-group-chips')) u.press('Record group marks');
      else if (visible('Continue after practicing')) u.press('Continue after practicing');
      else if (visible('Show the solution')) u.press('Show the solution');
      else if (visible('Return to the check')) u.press('Return to the check');
      else {
        const firstStep = u.d.querySelector('#mr-board .mr-choices button:not(:disabled)');
        if (firstStep) firstStep.click();
        else break;
      }
    }
    const summaryText = u.d.querySelector('.mr-group-summary').textContent;
    expect(summaryText).toContain('Red1 — Independent');
    expect(summaryText).toContain('Blue2 — Corrected');
    expect(summaryText).toContain('Green3 — Independent');

    // Blank print must never expose learner codes
    u.d.defaultView.print();
    expect(copies[0]).not.toMatch(/Red1|Blue2|Green3/);

    u.press('Save results CSV');
    const parsed = reader.readCsv(u.saved());
    expect(parsed.ok).toBe(true);
    expect(parsed.sessions).toHaveLength(3);
    expect(parsed.sessions.map(s => s.learner)).toEqual(['Red1', 'Blue2', 'Green3']);
    expect(parsed.sessions[0].items.every(i => i.firstTry)).toBe(true);
    expect(parsed.sessions[1].items[0].firstTry).toBe(false);
    expect(new Set(parsed.sessions.map(s => s.sid)).size).toBe(3);

    u.press('Choose another lesson');
    el(u, 'group').open = false;
    el(u, 'group').dispatchEvent(new u.d.defaultView.Event('toggle'));
    expect(input.value).toBe('');
    expect(el(u, 'group-status').textContent).toBe('');
  });

  it('round-trips a multi-learner group CSV into Plan from a returned CSV and prints blank group records without codes', async () => {
    const u = ui('make-ten', false), copies = printing(u);
    el(u, 'group').open = true;
    el(u, 'group-codes').value = 'Sky1, Mint2, Oak3';
    el(u, 'group-codes').dispatchEvent(new u.d.defaultView.Event('input'));

    // Blank printable/saved group record must never include typed codes
    el(u, 'group-print').click();
    expect(copies[0]).toContain('Small-group record');
    expect(copies[0].match(/<th scope="row">/g)).toHaveLength(6);
    expect(copies[0]).not.toMatch(/Sky1|Mint2|Oak3/);
    el(u, 'group-save').click();
    expect(u.saved()).toContain("script-src 'none'");
    expect(u.saved()).not.toMatch(/Sky1|Mint2|Oak3|<script/);

    // Verify Show a hint preserves Mint2 · Not yet and flips Got-it chips to With help (hint honesty)
    const hintCheck = ui('make-ten', false);
    el(hintCheck, 'group').open = true;
    el(hintCheck, 'group-codes').value = 'Sky1, Mint2, Oak3';
    el(hintCheck, 'group-codes').dispatchEvent(new hintCheck.d.defaultView.Event('input'));
    hintCheck.model();
    hintCheck.press('Show the solution');
    hintCheck.press('Try one independently');
    hintCheck.press('Mint2 · Got it');
    hintCheck.press('Show a hint');
    expect(hintCheck.d.querySelector('[data-learner-chip="Mint2"]').textContent).toBe('Mint2 · Not yet');
    expect(hintCheck.d.querySelector('[data-learner-chip="Sky1"]').textContent).toBe('Sky1 · With help');
    hintCheck.press('Reveal answer');
    expect(hintCheck.d.querySelector('[data-learner-chip="Mint2"]').textContent).toBe('Mint2 · Not yet');

    u.model();
    u.press('Show the solution');
    u.press('Try one independently');
    expect(el(u, 'board').textContent).toContain('1 of 2');
    expect(el(u, 'board').textContent).toContain('Print blank group record');
    u.press('Mint2 · Got it');
    // Toggling Reveal answer must preserve per-learner chip selections without tainting independence
    u.press('Reveal answer');
    expect(u.d.querySelector('[data-learner-chip="Mint2"]').textContent).toBe('Mint2 · Not yet');
    expect(u.d.querySelector('[data-learner-chip="Sky1"]').textContent).toBe('Sky1 · Got it');
    u.press('Record group marks');
    u.press('Cover and try together');
    for (let guard = 0; guard < 15 && !u.d.querySelector('.mr-group-summary'); guard++) {
      const visible = text => Array.from(u.d.querySelectorAll('#mr-board button')).find(b => b.textContent === text && !b.closest('[hidden]'));
      if (u.d.querySelector('#mr-board .mr-group-chips')) u.press('Record group marks');
      else if (visible('Continue after practicing')) u.press('Continue after practicing');
      else if (visible('Show the solution')) u.press('Show the solution');
      else if (visible('Return to the check')) u.press('Return to the check');
      else {
        const firstStep = u.d.querySelector('#mr-board .mr-choices button:not(:disabled)');
        if (firstStep) firstStep.click();
        else break;
      }
    }
    const perProblem = Array.from(u.d.querySelectorAll('.mr-problem-group')).map(p => p.textContent).join(' | ');
    expect(perProblem).toContain('Sky1: Independent');
    expect(perProblem).toContain('Mint2: Corrected');
    expect(perProblem).toContain('Oak3: Independent');
    u.press('Save results CSV');
    const groupCsv = u.saved();

    const planner = ui('doubles', false), planPrints = printing(planner);
    await upload(planner, groupCsv);
    expect(el(planner, 'return-status').textContent).toContain('3 learners');
    const roster = el(planner, 'plan').querySelector('.mr-group-roster').textContent;
    expect(roster).toContain('Next-step groups');
    expect(roster).toContain('Ready to move on: Sky1, Oak3');
    expect(roster).toContain('1 of 3 learners');
    expect(roster).toContain('Mint2');
    expect(el(planner, 'plan').textContent).toContain('Sky1');
    expect(el(planner, 'plan').textContent).toContain('Mint2');
    expect(el(planner, 'plan').textContent).toContain('Oak3');
    expect(el(planner, 'plan').textContent).toContain('Plan a mixed review');
    planner.press('Print step practice for these skills');
    expect(planPrints[0].match(/<main /g)).toHaveLength(1);
    expect(planPrints[0]).not.toMatch(/Sky1|Mint2|Oak3|Listen for/);
    planner.press('Save step practice sheets');
    expect(planner.saved()).not.toMatch(/Sky1|Mint2|Oak3|<script/);
    planner.press('Save matching teacher keys');
    expect(planner.saved()).toContain('Teacher key');
    expect(planner.saved()).not.toMatch(/Sky1|Mint2|Oak3/);

    // Verify Packets Results groupMathTeachingReport + CSV surface Visual Math Lessons cleanly (no codes in href)
    const parsedGroup = reader.readCsv(groupCsv);
    const learners = ['Sky1', 'Mint2', 'Oak3'].map(label => ({
      label,
      sessions: parsedGroup.sessions.filter(s => s.learner === label)
    }));
    const gmRep = reader.groupMathTeachingReport(learners);
    expect(gmRep.hasData).toBe(true);
    expect(gmRep.studentCount).toBe(1);
    expect(gmRep.routineRows).toHaveLength(1);
    expect(gmRep.routineRows[0].id).toBe('make-ten');
    expect(gmRep.routineRows[0].students).toEqual(['Mint2']);
    expect(gmRep.routineRows[0].href).toBe('packets-math-routines.html#routine=make-ten&problem=3');
    expect(gmRep.routineRows[0].href).not.toMatch(/Sky1|Mint2|Oak3/);
    expect(gmRep.summaryLine).toContain('visual math lesson');
    const gmCsv = reader.groupMathTeachingCsv(learners);
    expect(gmCsv).toContain('Visual Math Lesson');
    expect(gmCsv).toContain('Mint2');
    const resultsJs = read('packets-results.js');
    expect(resultsJs).toContain('data-group-routine-reteach');
    expect(resultsJs).toContain('groupMathDi.routineRows');

    // Verify Small-Group DI Huddle also surfaces Visual Math Lessons without codes in href
    const huddle = reader.smallGroupDiHuddleReport(learners);
    const routineStation = huddle.stations.find(st => st.key === 'routine:make-ten');
    expect(routineStation).toBeTruthy();
    expect(routineStation.domain).toBe('Visual Math Lesson');
    expect(routineStation.students).toEqual(['Mint2']);
    expect(routineStation.href).toBe('packets-math-routines.html#routine=make-ten');
    expect(reader.smallGroupDiHuddleCsv(learners)).toContain('Visual Math Lesson');
  });

  it('removes deprecated unload listeners from packets_handoff.js and clears wait timers on pagehide across all 8 math studios', () => {
    const handoffSrc = read('packets_handoff.js');
    expect(handoffSrc).not.toContain("addEventListener('unload'");
    expect(handoffSrc).toContain("addEventListener('pagehide', close)");
    for (const file of [
      'packets_math_teach_studio.js', 'packets_place_value_teach_studio.js',
      'packets_area_model_teach_studio.js', 'packets_word_problem_teach_studio.js',
      'packets_fraction_teach_studio.js', 'packets_balance_teach_studio.js',
      'packets_time_teach_studio.js', 'packets_number_line_teach_studio.js',
      'packets-math-routines.js'
    ]) {
      expect(read(file), file).toContain("addEventListener('pagehide'");
    }
  });

  it('gives all 8 math teaching studios distinct dashed amber mixed (With help) chip styles in light, dark, and forced colors', () => {
    for (const css of [
      'packets-math-teach.css', 'packets-place-value-teach.css', 'packets-area-model-teach.css',
      'packets-word-problem-teach.css', 'packets-fraction-teach.css', 'packets-balance-teach.css',
      'packets-time-teach.css', 'packets-number-line-teach.css'
    ]) {
      const text = read(css);
      expect(text, css).toContain('[aria-pressed="mixed"]');
      expect(text, css).toContain('#fffbeb');
      expect(text, css).toContain('#3b2606');
      expect(text, css).toContain('border-style: dashed');
    }
    const mtCss = read('packets-math-teach.css');
    expect(mtCss).toContain('html[data-theme="dark"] .mt-student-chip[aria-pressed="false"]');
    expect(mtCss).toContain('html[data-theme="dark"] .mt-cross');
    expect(mtCss).toContain('#fca5a5');
    const frCss = read('packets-fraction-teach.css');
    expect(frCss).toContain('html[data-theme="dark"] .fr-visual-wrap');
    expect(frCss).toContain('forced-color-adjust: none');
  });

  it('links all 8 math teaching studios and Math Intervention Studio (with noscript) to Visual Math Lessons', () => {
    for (const html of [
      'packets-math-teach.html', 'packets-place-value-teach.html',
      'packets-area-model-teach.html', 'packets-word-problem-teach.html',
      'packets-fraction-teach.html', 'packets-balance-teach.html',
      'packets-time-teach.html', 'packets-number-line-teach.html'
    ]) {
      const text = read(html);
      expect(text, html).toContain('<noscript');
      expect(text, html).toContain('packets-math-routines.html#routine=');
    }
    const studioHub = read('packets-math-studio.html');
    expect(studioHub).toContain('<noscript');
    expect(studioHub).toContain('Visual Math Lessons (23)');
    for (const litHtml of [
      'packets-chain-teach.html', 'packets-fluency-teach.html',
      'packets-morphology-teach.html', 'packets-sentence-teach.html',
      'packets-spelling-teach.html', 'packets-vocab-teach.html'
    ]) {
      expect(read(litHtml), litHtml).toContain('<noscript');
    }
    for (const litJs of [
      'packets_fluency_teach_studio.js', 'packets_sentence_teach_studio.js',
      'packets_spelling_teach_studio.js', 'packets_vocab_teach_studio.js'
    ]) {
      expect(read(litJs), litJs).toContain("addEventListener('pagehide'");
    }
  });

  it('keeps <noscript> on all packets-*.html pages and wires privacy-safe Visual Math Lessons into Lesson Block and Week Planner with pagehide timer cleanup', () => {
    const pages = readdirSync('.').filter(f => /^packets-.+\.html$/.test(f)).sort();
    expect(pages.length).toBeGreaterThanOrEqual(58);
    for (const page of pages) {
      expect(read(page), page).toContain('<noscript');
    }
    const lb = require('../packets_lesson_block.js');
    // 2026-12-25: Visual Math Lessons now supports #learners= & #problems= handoff from Lesson Block and Week Planner.
    expect(lb.STUDIO_CATALOG.visual_math).toEqual({
      label: 'Visual Math Lessons (23)',
      href: 'packets-math-routines.html',
      supportsWords: false,
      supportsLearners: true,
      supportsProblems: true
    });
    expect(lb.resolveStudioHref('visual_math', ['BlueFox'], ['half'])).toEqual({
      label: 'Visual Math Lessons (23)',
      href: 'packets-math-routines.html'
    });
    const dirHtml = lb.buildStudioDirectoryHtml({});
    expect(dirHtml).toContain('packets-math-routines.html');
    expect(dirHtml).toContain("script-src 'none'");
    expect(dirHtml).not.toContain('<script');
    expect(read('packets_lesson_block.js')).toContain("addEventListener('pagehide', stopTimer)");

    const wp = require('../packets_week_planner.js');
    expect(wp.STUDIO_MAP.visual_math).toEqual({
      label: 'Visual Math Lessons (23)',
      href: 'packets-math-routines.html',
      learners: true,
      words: false,
      problems: true,
      firmKey: ''
    });
    expect(wp.resolveCellAction('visual_math', ['BlueFox'], ['half'])).toMatchObject({
      key: 'visual_math',
      href: 'packets-math-routines.html#learners=BlueFox',
      firmKey: ''
    });
    expect(read('packets-present-export.js')).toContain('data-awp-shell-theme');
    expect(read('packets_mailbox_lite_turnin.js')).toContain("addEventListener('pagehide', stopPolling)");
    expect(read('packets-results.js')).toContain("btn btn-small no-print nav-new-tab");
    const timerGaps = readdirSync('.').filter(f => /^packets.*\.js$/.test(f)).filter(f => {
      const src = read(f);
      return /\bsetInterval\s*\(/.test(src) && !/addEventListener\s*\(\s*['"]pagehide['"]/.test(src);
    });
    expect(timerGaps).toEqual([]);
    expect(read('packets-make.css')).not.toMatch(/:is\([^)]*\.math-mode-tab[^)]*#lit-cbm-timer-display/);
    expect(read('packets-story-trail.css')).toContain('.st-page .proof {');
    for (const st of ['math', 'place-value', 'area-model', 'word-problem', 'fraction', 'balance', 'time', 'number-line', 'chain', 'fluency', 'morphology', 'sentence', 'spelling', 'vocab']) {
      expect(read(`packets-${st}-teach.css`), st).toContain('html[data-theme="contrast"]');
    }
    expect(read('packets-math-teach.css')).toContain(':is(.mt-cross, .mt-nl-arc-sub) {\n  stroke: #ff8080;');
    expect(read('packets-fraction-teach.css')).toContain('.fr-visual-wrap { background: #ffffff; color: #000000; border-color: #ffff00; }');
    for (const prCss of [
      'packets-lesson-block.css', 'packets-week-planner.css',
      'packets-math-teach.css', 'packets-place-value-teach.css', 'packets-area-model-teach.css',
      'packets-word-problem-teach.css', 'packets-fraction-teach.css', 'packets-balance-teach.css',
      'packets-time-teach.css', 'packets-number-line-teach.css',
      'packets-chain-teach.css', 'packets-fluency-teach.css', 'packets-morphology-teach.css',
      'packets-sentence-teach.css', 'packets-spelling-teach.css', 'packets-vocab-teach.css'
    ]) {
      const cssText = read(prCss);
      expect(cssText, prCss).toContain('@media print');
      expect(cssText, prCss).toContain('[data-studio-kbd-ref]');
    }
    expect(read('packets-math-routines.css')).toContain('border-inline-start:4px solid var(--accent)');
    expect(read('packets-math-routines.css')).toContain('header.top, #mr-return');
    for (const rtlCss of [
      'packets-lesson-block.css', 'packets-week-planner.css',
      'packets-math-teach.css', 'packets-place-value-teach.css', 'packets-area-model-teach.css',
      'packets-word-problem-teach.css', 'packets-fraction-teach.css', 'packets-balance-teach.css',
      'packets-time-teach.css', 'packets-number-line-teach.css',
      'packets-chain-teach.css', 'packets-fluency-teach.css', 'packets-morphology-teach.css',
      'packets-sentence-teach.css', 'packets-spelling-teach.css', 'packets-vocab-teach.css'
    ]) {
      expect(read(rtlCss), rtlCss).not.toMatch(/border-(left|right)\s*:/);
    }
    expect(read('packets.css')).toContain('.note { margin-top: 1rem; padding: 0.85rem 1rem; background: var(--note); border-inline-start: 4px solid var(--line-strong);');
    expect(read('packets.css')).toContain('.note-problem { border-inline-start-color: var(--ink); }');
    expect(read('packets-results.css')).toContain('#group-table .data tbody th { position: sticky; inset-inline-start: 0; min-width: 9rem; border-inline-end: 1px solid var(--line); }');
    expect(read('packets-results.css')).toContain('.note { border: 1px solid #000000; border-inline-start-width: 4px; color: #000000; }');
    expect(read('packets-results.css')).toContain('.honest { border: 1px solid #000000; border-inline-start-width: 4px; }');
    expect(read('packets-manipulatives.css')).toContain('.paper-manip-seg { border-inline-end: 1px solid var(--line-strong); }');
    for (const fullRtlCss of [
      'packets-class.css', 'packets-district-setup.css',
      'packets-open.css', 'packets-qr.css', 'packets-rti.css', 'packets-sound-check.css',
      'packets-vocab.css', 'packets-words.css'
    ]) {
      expect(read(fullRtlCss), fullRtlCss).not.toMatch(/border-(left|right)(?:-(?:color|width|style))?\s*:/);
    }
    expect(read('packets-choice.css')).toContain('.paper-choice-goal { background: #ffffff; border-inline-start: 3pt solid #000000; }');
    expect(read('packets-maze.css')).toContain('.paper-maze-bilingual[dir="rtl"] { direction: rtl; text-align: start; }');
    expect(read('packets-playlist.css')).toContain('.paper-pl-intro { background: #ffffff; border-inline-start: 3pt solid #000000; }');
    expect(read('packets-print-cards.css')).toContain('.pc-di-say { border-inline-start: 4px solid var(--accent); padding-inline-start: 0.75rem;');
    expect(read('packets-verify.css')).toContain('.limits { border: 1px solid #000000; border-inline-start-width: 4px; border-radius: 0; max-width: none; }');
    expect(read('packets-verify.css')).toContain('.verdict { border-inline-start-color: #000000; }');
    expect(read('packets-aac.css')).toContain('.print-cell-role { font-size: 0.75rem;');
    expect(read('packets_balance_teach_studio.js')).toContain("'font-size': 11, 'font-weight': 800");
    expect(read('packets_balance_teach_studio.js')).not.toMatch(/'font-size':\s*10\b/);
    expect(read('packets.css')).toContain('.btn[aria-pressed="true"] { border: 3px double Highlight; outline: 2px solid Highlight; outline-offset: -4px; }');
    expect(read('packets-lesson-block.css')).toContain('.lb-band-btn[aria-pressed="true"] {');
    expect(read('packets-present-export.css')).toContain('#present-export-host button[aria-pressed="true"] {');
    for (const [studioJs, id] of [
      ['packets_math_teach_studio.js', 'mt-text-size'],
      ['packets_area_model_teach_studio.js', 'am-text-size'],
      ['packets_balance_teach_studio.js', 'bs-text-size'],
      ['packets_chain_teach_studio.js', 'wc-text-size'],
      ['packets_fluency_teach_studio.js', 'ft-text-size'],
      ['packets_fraction_teach_studio.js', 'fr-text-size'],
      ['packets_morphology_teach_studio.js', 'mt-text-size'],
      ['packets_number_line_teach_studio.js', 'nl-text-size'],
      ['packets_place_value_teach_studio.js', 'pv-text-size'],
      ['packets_sentence_teach_studio.js', 'se-text-size'],
      ['packets_spelling_teach_studio.js', 'st-text-size'],
      ['packets_time_teach_studio.js', 'tm-text-size'],
      ['packets_vocab_teach_studio.js', 'vt-text-size'],
      ['packets_word_problem_teach_studio.js', 'wp-text-size'],
    ]) {
      expect(read(studioJs), studioJs).toContain(`if (k === 'a' && $('${id}'))`);
    }
    const famJs = read('packets_family_note.js');
    expect(famJs).toContain('function isSingleKeyOff(doc)');
    expect((famJs.match(/if \(isSingleKeyOff\(doc\)\) return;/g) || []).length).toBeGreaterThanOrEqual(3);
    expect(famJs).toContain("appendKey('A', 'Text size')");
    const tryJs = read('packets-try.js');
    expect(tryJs).toContain('if (!ev || closed || !diDeck || !diDeck.items.length || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;');
    expect(tryJs).toContain('if (ke.isComposing || ke.keyCode === 229) return;');
    const mbLite = read('packets_mailbox_lite_turnin.js');
    expect(mbLite).toContain('async function copyTextSafe(text)');
    // Check the two setup files as well as each web and student-link copy action.
    expect(Array.from(mbLite.matchAll(/await copyTextSafe\(([^)]+)\)/g), m => m[1]).sort()).toEqual([
      'state.generatedCode', 'state.generatedManifest', 'studentLinkInput.value', 'text', 'url',
    ]);
    expect(tryJs).toContain("copyTryBtn.textContent = ok ? 'Copied tally' : 'Copy unavailable';");
    expect(tryJs).toContain('setCopyState(okFb2);');
    expect(tryJs).toContain("copyBtn.textContent = okFb1 ? 'Tally copied' : 'Copy unavailable';");
    const audioRefJs = read('packets_di_audio_refresher.js');
    expect(audioRefJs).toContain("root.addEventListener('pagehide', stopAudio);");
    expect(audioRefJs).toContain('window.addEventListener("pagehide", function(){');
    const aacJs = read('packets-aac.js');
    expect(aacJs).toContain('var safeJsonParse = function (raw)');
    expect((aacJs.match(/!isFileWithinLimit\([^,]+,\s*10 \* 1024 \* 1024\)/g) || []).length).toBe(3);
    expect(aacJs).not.toMatch(/typeof rawText === 'string' \? JSON\.parse\(rawText\)/);
    for (const studioJs of [
      'packets_area_model_teach_studio.js', 'packets_balance_teach_studio.js',
      'packets_fraction_teach_studio.js', 'packets_number_line_teach_studio.js',
      'packets_place_value_teach_studio.js', 'packets_sentence_teach_studio.js',
      'packets_spelling_teach_studio.js', 'packets_time_teach_studio.js',
      'packets_vocab_teach_studio.js', 'packets_word_problem_teach_studio.js',
    ]) {
      expect(read(studioJs), studioJs).toContain('isFileWithinLimit(f, 2 * 1024 * 1024)');
    }
  });

  it('uses balanced 4- and 5-column blank group record markup and live-board group printing without leaking codes', () => {
    const u = ui('make-ten', false), copies = printing(u);
    el(u, 'group').open = true;
    el(u, 'group-codes').value = 'Alpha1, Beta2';
    el(u, 'group-codes').dispatchEvent(new u.d.defaultView.Event('input'));
    el(u, 'group-print').click();
    expect(copies[0]).toContain('mr-group-record mr-cols-4');
    expect(copies[0]).toContain('mr-opt');
    expect(copies[0]).not.toMatch(/Alpha1|Beta2/);
    change(u, 'save-review', '');
    el(u, 'save-review').click();
    el(u, 'group-print').click();
    expect(copies[1]).toContain('mr-group-record mr-cols-5');
    expect(copies[1]).not.toMatch(/Alpha1|Beta2/);
    // Live-board Print blank group record must match the active lesson, not the hidden picker radio
    u.model();
    u.press('Show the solution');
    u.press('Try one independently');
    u.press('Print blank group record');
    expect(copies[2]).toContain('mr-group-record mr-cols-4');
    expect(copies[2]).toContain('#3');
    expect(copies[2]).not.toContain('Review 1');
    expect(copies[2]).not.toMatch(/Alpha1|Beta2/);
  });

  it('supports teacher keyboard shortcuts R/G/N/H/W including helped G and post-reveal legend while ignoring Ctrl combos and student mode', () => {
    const teacher = ui('count-on', false);
    const key = (k, opts = {}) => teacher.d.dispatchEvent(new teacher.d.defaultView.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...opts }));
    teacher.model();
    teacher.press('Show the solution');
    teacher.press('Try one independently');
    key('r', { ctrlKey: true });
    expect(teacher.d.querySelector('.mr-answer')).toBeNull();
    key('w');
    expect(el(teacher, 'board').querySelector('.mr-wait').hidden).toBe(false);
    key('h');
    expect(el(teacher, 'board').textContent).toContain('A hint was used');
    expect(el(teacher, 'board').querySelector('.mr-keys').textContent).toContain('G with help');
    key('r');
    expect(teacher.d.querySelector('.mr-answer')).not.toBeNull();
    expect(el(teacher, 'board').querySelector('.mr-keys').textContent).toBe('Keys: G with help · N not yet');
    key('n');
    expect(teacher.d.querySelector('.mr-coach')).not.toBeNull();
    teacher.press('Cover and try together');
    teacher.press(routines[2].items[2].step.answer);
    teacher.press('Continue after practicing');
    // Unhelped apply turn: legend stays visible after reveal and G marks Correct independently
    key('r');
    expect(el(teacher, 'board').querySelector('.mr-keys').textContent).toBe('Keys: G correct · N not yet');
    key('g');
    expect(el(teacher, 'board').textContent).toContain('Try again without help · Return check');
    key('h');
    // Helped turn: G marks Correct with help (matching the other math studios)
    key('g');
    expect(el(teacher, 'board').textContent).toContain('Lesson complete');
    expect(el(teacher, 'board').textContent).toContain('Prompted');

    // Standalone student file must not trigger teacher shortcuts
    const student = ui('count-on', true, true);
    student.d.dispatchEvent(new student.d.defaultView.KeyboardEvent('keydown', { key: 'r', bubbles: true }));
    expect(student.d.querySelector('.mr-answer')).toBeNull();
  });

  it('can enlarge only the current question from a mixed review or an appended practice set', () => {
    const ids = api.mixes[4].ids, u = ui(ids, true, 'B'), copies = printing(u);
    const [item, next] = api.mixLesson(ids, 'B').blocks[0].items;
    u.press('Show a hint');
    el(u, 'board').querySelector('input').value = '7192';
    u.press('Print this problem in large type');
    expect(copies[0]).toContain('Mixed review B');
    expect(copies[0]).toContain(item.prompt);
    expect(copies[0]).not.toContain(next.prompt);
    expect(copies[0]).not.toContain(item.hint);
    expect(copies[0]).not.toMatch(/7192|Correct|<svg/);
    expect(el(u, 'board').querySelector('input').value).toBe('7192');
    u.d.defaultView.print();
    expect(copies[1]).toContain(next.prompt);
    const lesson = ui('make-ten', true), extraCopies = printing(lesson);
    lesson.model(); lesson.type('14'); lesson.press('Try one independently');
    for (const answer of ['16', '12']) { lesson.type(answer); lesson.press('Continue'); }
    lesson.press('Try three new problems');
    lesson.press('Print this problem in large type');
    expect(extraCopies[0]).toContain(routines[5].extra[0].prompt);
    expect(extraCopies[0]).not.toContain(routines[5].items[0].prompt);
  });

  it('rotates the story, uses nine different problems for a single skill and rejects invalid choices', () => {
    expect(new Set(api.mixes.flatMap(x => x.ids))).toEqual(new Set(routines.map(r => r.id)));
    for (const ids of [...api.mixes.map(x => x.ids), ['five-frame', 'enough-space'], ...routines.map(r => [r.id])]) {
      const stories = [], seen = new Set();
      for (const [n, letter] of ['A', 'B', 'C'].entries()) {
        const lesson = api.mixLesson(ids, letter), items = lesson.blocks[0].items;
        expect(items).toHaveLength(3);
        expect(lesson.lessonId).toBe('math-mix-' + letter.toLowerCase() + '-' + lesson.number);
        expect(lesson.followup).toBeUndefined();
        stories.push(items[2].skill.id);
        items.forEach((item, i) => {
          expect(item.skill.id).toBe(ids[(i + n) % ids.length]);
          expect(item.id).toBe(item.skill.id + '-' + (15 + 3 * n + i));
          expect(item.drawing.question).toContain('<svg');
          seen.add(item.prompt);
        });
      }
      expect(new Set(stories)).toEqual(new Set(ids));
      expect(seen.size).toBe(9);
    }
    for (const ids of [[], ['unknown'], ['doubles', 'doubles'], routines.map(r => r.id)]) {
      expect(() => api.mixLesson(ids, 'A')).toThrow();
    }
    expect(() => api.mixLesson(['doubles'], 'D')).toThrow();
  });

  it('keeps a different answer available before a final retry, even for a custom set with three matching answers', () => {
    const ids = ['full-groups', 'equal-groups', 'enough-space'];
    const lesson = api.mixLesson(ids, 'A');
    const items = lesson.blocks[0].items;
    expect(lesson.number).toBe('10-09-11');
    expect(items.map(i => i.id)).toEqual(['equal-groups-15', 'full-groups-16', 'enough-space-17']);
    expect(items.map(i => i.answer)).toEqual(['4', '6', '5']);
    const u = ui(ids, true, 'A');
    for (const [i, item] of items.entries()) {
      if (i === 2) u.press('Show a hint');
      u.type(item.answer);
      u.press('Continue');
    }
    expect(el(u, 'board').textContent).toContain('One other problem');
    expect(el(u, 'board').textContent).toContain(items[0].prompt);
    u.type('4'); u.press('Return to the check');
    expect(el(u, 'board').querySelector('h2').textContent).toBe(items[2].prompt);
    u.type('5'); u.press('Continue'); u.press('Save results CSV');
    const report = reader.mathTeachingReport(reader.readCsv(u.saved()).sessions);
    expect(report.reviewLessons[0].mixId).toBe(lesson.lessonId);
    expect(report.reviewLessons[0].problems[0].slot).toBe(17);
  });

  it('sends just one review at a time and keeps self-check answers, strips and keys in separate files', () => {
    for (const group of api.mixes) {
      for (const round of 'ABC') {
        const file = api.mixStudentFile(group.ids, round);
        const report = verifier.verifyPacket(file);
        expect(report.result).toBe('closed');
        expect(report.script.verdict).toBe('agree');
        expect(report.counts.notExpected + report.counts.look).toBe(0);
        const ids = api.mixLesson(group.ids, round).blocks[0].items.map(i => i.id);
        for (const id of group.ids) {
          for (const item of routines.find(r => r.id === id).rounds) {
            expect(file.includes('"' + item.id + '"'), item.id).toBe(ids.includes(item.id));
          }
        }
      }
    }
    for (const kind of ['paper', 'strips', 'guide', 'strips-key', 'checks']) {
      const html = kind === 'checks' ? api.checkFile('all') : api.mixFile('all', 'A', kind, true);
      expect(html).not.toMatch(/<script|<iframe|<form/i);
      expect(html).toContain("script-src 'none'");
      expect(html.match(/<main /g)).toHaveLength(kind === 'checks' ? 23 : 27);
      if (kind === 'checks') expect(html.match(/Unfold to check/g)).toHaveLength(69);
      if (kind === 'paper' || kind === 'strips') expect(html).not.toMatch(/Teacher key|If you hear|Unfold to check|Whole answer|Independent &nbsp;/);
      if (kind === 'strips') expect(html.match(/<div class="strip-grid">/g)).toHaveLength(81);
      if (kind === 'guide') expect(html.match(/If you hear/g)).toHaveLength(81);
    }
  });

  it('keeps single-day and all-day print choices distinct from downloads and the regular extra practice', () => {
    const u = ui('full-groups', false), copies = printing(u);
    el(u, 'mix').open = true;
    expect(el(u, 'mix-first').value).toBe('full-groups');
    change(u, 'mix-second', 'full-groups');
    expect(el(u, 'mix-preview').textContent).toContain('Choose each skill once');
    expect(el(u, 'mix-start').disabled).toBe(true);
    change(u, 'mix-preset', '5');
    change(u, 'mix-round', 'B');
    expect(el(u, 'mix-preview').textContent).toContain('Set 09-10-11');
    el(u, 'mix-print').click();
    expect(copies[0].match(/mr-mix-sheet/g)).toHaveLength(1);
    expect(copies[0]).toContain('Mixed review B');
    el(u, 'mix-all').click();
    el(u, 'mix-print-steps').click();
    u.d.defaultView.print();
    expect(copies[1].match(/strip-grid/g)).toHaveLength(9);
    expect(copies[2].match(/mr-mix-sheet/g)).toHaveLength(3);
    expect(copies[2]).not.toContain('strip-grid');
    for (const kind of ['paper', 'guide', 'strips', 'strips-key']) {
      el(u, 'mix-' + kind).click();
      expect(u.saved()).toBe(api.mixFile(api.mixes[4].ids, 'B', kind, true));
    }
    el(u, 'mix-offline').click();
    expect(u.saved()).toBe(api.mixStudentFile(api.mixes[4].ids, 'B'));
    el(u, 'mix-record').click();
    expect(u.saved().match(/<table>/g)).toHaveLength(3);
    expect(u.saved().match(/<th scope="row">/g)).toHaveLength(9);
    expect(u.saved().match(/Listen for/g)).toHaveLength(3);
    expect(u.saved()).not.toMatch(/<script|<iframe|<form/i);
    expect(api.mixFile('all', 'A', 'record').match(/Three-day review · Set/g)).toHaveLength(8);
    el(u, 'save-extra').click();
    u.press('Save self-check cards');
    expect(u.saved()).toBe(api.checkFile('full-groups'));
    el(u, 'print').click();
    expect(copies[3]).toContain('Extra practice · Set 10');
    expect(copies[3]).not.toMatch(/Mixed review|Unfold to check/);
    el(u, 'mix-start').click();
    u.d.defaultView.print();
    expect(copies[4]).toBe(copies[0]);
    expect(el(u, 'printout')).toBeNull();
  });

  it('prints the correct mat for each new skill and keeps a second method separate from the first score', () => {
    const ids = api.mixes[4].ids;
    const u = ui(ids, true, 'A'), copies = printing(u);
    const items = api.mixLesson(ids, 'A').blocks[0].items;
    for (const [index, item] of items.entries()) {
      expect(el(u, 'board').querySelector('h2').textContent).toBe(item.prompt);
      u.press('Show a hint');
      u.press('Build a model');
      u.press('Print a blank work mat');
      expect(copies[index]).toContain('Build a model · Mat ' + item.skill.number);
      u.press('Back to the problem');
      u.type(item.answer);
      u.press('Continue');
    }
    for (const item of items) { u.type(item.answer); u.press('Continue'); }
    const complete = () => el(u, 'board').querySelector('.mr-outcomes');
    expect(complete().children).toHaveLength(3);
    u.d.querySelector('.mr-code').value = 'Sample08';
    u.press('Save results CSV');
    const csv = u.saved();
    const rows = reader.readCsv(csv).sessions[0].items;
    expect(rows.map(x => x.activityTitle)).toEqual(items.map(i => i.skill.title));
    expect(rows.map(x => x.responses)).toEqual([['4', '4'], ['6', '6'], ['5', '5']]);
    expect(reader.mathTeachingReport(reader.readCsv(csv).sessions).reviewLessons.map(r => r.id)).toEqual(ids);
    u.press('Check problem 3 another way');
    const last = api.anotherWay(items[2]);
    expect(el(u, 'board').textContent).toContain(last.question);
    expect(el(u, 'board').textContent).not.toContain(last.model);
    u.type('846');
    expect(el(u, 'board').textContent).toContain(last.hint);
    u.type(last.answer);
    expect(el(u, 'board').textContent).toContain(last.model);
    u.d.defaultView.print();
    expect(copies[3]).toContain(items[2].prompt);
    expect(copies[3]).not.toMatch(/846|Sample08|5 × 6|After the first/);
    u.press('Cover and try again');
    expect(el(u, 'board').textContent).not.toContain(last.model);
    u.press('Back to results');
    expect(u.d.activeElement.textContent).toBe('Check problem 3 another way');
    u.press('Save results CSV');
    expect(u.saved()).toBe(csv);
  });

  it('links each missed skill to the original covered question, then prepares the next form without personal responses', async () => {
    const ids = api.mixes[4].ids, u = ui(ids, true, 'A');
    const items = api.mixLesson(ids, 'A').blocks[0].items;
    u.type('2');
    u.press(items[0].step.answer);
    u.type('4'); u.press('Continue');
    u.press('Show a hint'); u.type('6'); u.press('Continue');
    u.type('5'); u.press('Continue');
    u.type('4'); u.press('Continue');
    u.type('6'); u.press('Continue');
    u.d.querySelector('.mr-code').value = 'Sample77';
    u.press('Save results CSV');
    const csv = u.saved(), sessions = reader.readCsv(csv).sessions;
    expect(sessions[0].items.map(i => i.responses)).toEqual([['2', '4'], ['6', '6'], ['5']]);
    const report = reader.mathTeachingReport(sessions);
    expect(report.reviewLessons.map(r => r.id)).toEqual(ids.slice(0, 2));
    expect(report.reviewLessons.map(r => r.problems[0].slot)).toEqual([15, 16]);
    expect(report.reviewLessons[1].mixId).toBe('math-mix-a-09-10-11');
    expect(report.reviewLessons[1].problems[0].number).toBe('Mix A · Problem 2');
    const teacher = ui('doubles', false);
    const copies = printing(teacher);
    for (const tampered of [csv.replaceAll('mix-a-', 'mix-c-'), csv.replaceAll('09-10-11', '09-09-11'),
      csv.replace('equal-groups-15', 'five-frame-15'), csv.replaceAll('09-10-11', '11-10-09')]) {
      await upload(teacher, tampered);
      expect(el(teacher, 'return-status').textContent).toContain('complete CSV');
      expect(el(teacher, 'plan').children).toHaveLength(0);
    }
    await upload(teacher, csv);
    const plan = el(teacher, 'plan');
    expect(plan.querySelectorAll('section')).toHaveLength(2);
    expect(plan.textContent).toContain('First response 2 · Last response 4');
    expect(plan.textContent).toContain(items[0].step.cue);
    expect(plan.textContent).not.toContain('Sample77');
    plan.querySelectorAll('section button')[1].click();
    expect(plan.children).toHaveLength(0);
    expect(el(teacher, 'return').open).toBe(false);
    expect(el(teacher, 'question').textContent).toBe(items[1].prompt);
    expect(el(teacher, 'model').open).toBe(false);
    teacher.press('Work in steps');
    teacher.d.defaultView.print();
    expect(copies[0]).toContain('Mixed review A · Set 09-10-11');
    expect(copies[0]).not.toMatch(/First response|Sample77/);
    const planner = ui('make-ten', false);
    await upload(planner, csv);
    planner.press('Prepare review B');
    expect(el(planner, 'mix').open).toBe(true);
    expect(el(planner, 'mix-round').value).toBe('B');
    expect(el(planner, 'mix-preset').value).toBe('5');
    expect(el(planner, 'plan').children).toHaveLength(0);
    el(planner, 'mix-start').click();
    expect(el(planner, 'board').textContent).toContain(api.mixLesson(ids, 'B').blocks[0].items[0].prompt);
    expect(planner.d.body.textContent).not.toMatch(/First response|Sample77/);
  });

  it('reprints only the original form from a matching Results link', () => {
    const link = '16&mix=math-mix-a-09-10-11';
    const t = ui('full-groups', false, false, link);
    const copies = printing(t);
    t.press('Print original review');
    expect(copies[0]).toContain('Mixed review A · Set 09-10-11');
    expect(copies[0]).toContain('27 jars');
    expect(copies[0]).not.toContain('If you hear');
    t.press('Work in steps');
    t.d.defaultView.print();
    expect(copies[1]).toBe(copies[0]);
    const other = ui('equal-groups', false, false, link);
    expect(el(other, 'reprint').hidden).toBe(true);
    expect(el(other, 'question').textContent).toBe(routines[8].rounds[1].prompt);
  });

  it('compares first tries by skill across three reviews, regardless of file order, and rejects unrelated or duplicate files', async () => {
    const ids = api.mixes[4].ids;
    const files = ['A', 'B', 'C'].map((round, day) => {
      const u = ui(ids, true, round);
      const items = api.mixLesson(ids, round).blocks[0].items;
      const index = items.findIndex(i => i.skill.id === 'full-groups');
      // On A and B, the same skill occurs in different positions and needs a cue.
      for (const [i, item] of items.entries()) {
        if (day < 2 && index === i) u.press('Show a hint');
        u.type(item.answer); u.press('Continue');
      }
      if (day < 2) { u.type(items[index].answer); u.press('Continue'); }
      u.d.querySelector('.mr-code').value = 'Example11';
      u.press('Save results CSV');
      const date = new Date(Date.UTC(2026, 9, day + 2, 15)).toISOString();
      return u.saved().replace(/\d{4}-\d\d-\d\dT[\d:.]+Z/g, date);
    });
    const [a, b, c] = files;
    const t = ui('doubles', false), plan = el(t, 'plan');
    for (const bad of [[a, a], [a, b.replaceAll('Example11', 'Example22')], [a, c.replaceAll('09-10-11', '10-11-09')], [a, b, c, c]]) {
      await upload(t, bad);
      expect(plan.children).toHaveLength(0);
      expect(el(t, 'return-status').textContent).toMatch(/same set|three files/);
    }
    await upload(t, [b.replaceAll('2026-10-03', '2026-10-02'), a]);
    expect(plan.textContent).toContain('same-day tries');
    expect(plan.textContent).toContain('more than one review');
    expect(plan.textContent).toContain('Prepare review C');
    expect(plan.textContent).not.toContain('Example11');
    await upload(t, [c, a, b]);
    expect(plan.textContent).toContain('Listed by the date');
    expect(plan.textContent).not.toContain('same-day tries');
    expect(el(t, 'return-status').textContent).toContain('A, B, C');
    expect(plan.querySelectorAll('.mr-history')).toHaveLength(3);
    const history = [...plan.querySelectorAll('.mr-history')[1].querySelectorAll('li')].map(li => li.textContent);
    expect(history[0]).toMatch(/Review A.*Problem 2 · Corrected/);
    expect(history[1]).toMatch(/Review B.*Problem 1 · Corrected/);
    expect(history[2]).toMatch(/Review C.*Problem 3 · Transferred/);
    expect(plan.textContent).not.toMatch(/Practice this problem|Prepare review/);
    expect(plan.textContent).toContain('The latest review was independent');
    await upload(t, [a, b]);
    t.press('Compare examples for this skill');
    expect(el(t, 'return').open).toBe(false);
    expect(plan.children).toHaveLength(0);
    expect(el(t, 'board').textContent).toContain(routines[9].compare.items[0].prompt);
  });

  it('handles single-skill returns and opens the exact later problem from Results', async () => {
    const ids = ['unlike-denominators'], u = ui(ids, false);
    change(u, 'mix-round', 'C');
    el(u, 'mix-start').click();
    for (let i = 0; i < 3; i++) u.press('Correct with help');
    for (let i = 0; i < 3; i++) u.press('Correct independently');
    u.press('Check problem 2 another way');
    u.press('Give a cue');
    u.press('Show the check');
    u.press('Back to results');
    u.press('Save results CSV');
    const sessions = reader.readCsv(u.saved()).sessions;
    const report = reader.mathTeachingReport(sessions);
    expect(report.reviewLessons).toHaveLength(1);
    expect(report.reviewLessons[0].problems.map(p => p.slot)).toEqual([21, 22, 23]);
    const t = ui('count-on', false);
    await upload(t, u.saved());
    expect(el(t, 'plan').textContent).toContain('last review');
    expect(el(t, 'plan').textContent).not.toMatch(/First response|Prepare review/);
    const back = ui('unlike-denominators', false, false, '23');
    expect(el(back, 'model').open).toBe(false);
    expect(el(back, 'question').textContent).toBe(routines[13].rounds[8].prompt);
    const invalid = ui('unlike-denominators', false, false, '24');
    expect(el(invalid, 'reteach').hidden).toBe(true);
  });
});

describe('Visual math lessons from the picker to Packets Results', () => {
  it('makes offline files the verifier recognizes and separate script-free printouts for every lesson', () => {
    for (const r of bank.routines) {
      for (const review of [false, true, 'extra']) {
        const file = api.studentFile(r.id, review);
        const included = review === 'extra' ? r.extra : review ? r.review : r.items.concat(r.extra);
        const excluded = review === 'extra' ? r.items.concat(r.review) : review ? r.items.concat(r.extra) : r.review;
        for (const item of included) expect(file).toContain('"' + item.id + '"');
        for (const item of excluded) expect(file).not.toContain('"' + item.id + '"');
        if (review) {
          expect(file).not.toContain(r.explain.listen);
          expect(file).not.toContain(r.warmup.prompt);
          expect(file).not.toContain(r.reason.item.prompt);
          expect(file).not.toContain(r.reason.why);
        }
        const report = verifier.verifyPacket(file);
        expect(report.result, r.id).toBe('closed');
        expect(report.counts.notExpected + report.counts.look, r.id).toBe(0);
        expect(report.script.verdict).toBe('agree');
      }
      const blank = api.printFile(r.id, false);
      const guide = api.printFile(r.id, true);
      const fresh = api.printFile(r.id, false, true);
      const key = api.printFile(r.id, true, true);
      const extra = api.printFile(r.id, false, 'extra');
      const extraKey = api.printFile(r.id, true, 'extra');
      const cards = api.hintFile(r.id);
      for (const html of [blank, guide, fresh, key, extra, extraKey, cards]) {
        expect(html).not.toMatch(/<script|<iframe|<form/i);
        expect(html).toContain("script-src 'none'");
      }
      expect(blank.match(/<section>/g)).toHaveLength(3);
      expect(guide.match(/<section>/g)).toHaveLength(4);
      expect(blank).not.toContain('Watch for');
      expect(fresh).not.toContain(r.title.replace(/&/g, '&amp;'));
      expect(fresh.match(/<section class="review">/g)).toHaveLength(3);
      expect(fresh.includes('<svg')).toBe(/-frame$/.test(r.id));
      expect(key.match(/<b>Listen for<\/b>/g)).toHaveLength(3);
      expect(guide).toContain(r.explain.question);
      expect(guide).toContain(r.explain.listen);
      expect(guide).toContain(r.warmup.prompt);
      expect(guide).toContain(r.warmup.model);
      expect(blank).not.toContain(r.warmup.model);
      expect(extraKey).toContain(r.explain.listen);
      expect(extra.match(/<section class="review">/g)).toHaveLength(3);
      expect(extra.includes('<svg')).toBe(/-frame$/.test(r.id));
      expect(extra).not.toContain('Listen for');
      expect(cards.match(/<svg/g)).toHaveLength(3);
      for (const item of r.extra) {
        for (const html of [extra, extraKey, cards]) expect(html).toContain(item.prompt);
        for (const html of [extra, cards]) {
          expect(html).not.toContain(item.explanation);
          expect(html).not.toContain(item.correction);
          expect(html).not.toContain(r.explain.listen);
        }
        expect(extra).not.toContain(item.step.question);
        expect(cards).toContain(item.step.question);
        expect(cards).toContain(item.hint);
        expect(extraKey).toContain('If you hear ' + item.step.match);
        expect(extraKey).toContain(item.step.cue);
        expect(extraKey).toContain(item.explanation);
      }
      for (const item of r.review) {
        expect(fresh).toContain(item.prompt);
        expect(extra).not.toContain(item.prompt);
        expect(cards).not.toContain(item.prompt);
        expect(key).toContain(item.step.question);
        expect(fresh).not.toContain(item.explanation);
        expect(api.accepts(item, item.answer)).toBe(true);
      }
      for (const item of r.items) {
        expect(guide).toContain(item.correction.replace(/&/g, '&amp;'));
        expect(blank).not.toContain(item.explanation);
        expect(api.accepts(item, item.answer)).toBe(true);
        expect(api.accepts(item, '')).toBe(false);
      }
    }
  }, 30000);

  it('offers individual or full-class paper files and keeps interactive downloads on one lesson', () => {
    const u = ui('unlike-denominators', false);
    const el = key => u.d.getElementById('mr-' + key);
    expect(el('cards').hidden).toBe(true);
    el('save-extra').click();
    expect(el('cards').hidden).toBe(false);
    u.press('Save printable extra practice');
    expect(u.saved()).toEqual(api.printFile('unlike-denominators', false, 'extra'));
    el('range').value = 'all';
    el('range').dispatchEvent(new u.d.defaultView.Event('change'));
    u.press('Save printable extra practice');
    expect(u.saved().match(/<main class="mr-sheet">/g)).toHaveLength(23);
    expect(u.saved().match(/<section class="review">/g)).toHaveLength(69);
    u.press('Save hint cards');
    expect(u.saved().match(/<main class="mr-hints">/g)).toHaveLength(23);
    expect(u.saved().match(/<svg/g)).toHaveLength(69);
    u.press('Save extra practice key');
    expect(u.saved().match(/If you hear /g)).toHaveLength(69);
    u.press('Save interactive extra practice');
    expect(u.saved()).toEqual(api.studentFile('unlike-denominators', 'extra'));
    el('save-review').click();
    expect(el('cards').hidden).toBe(true);
    u.press('Save review key');
    expect(u.saved()).not.toContain('If you hear');
    expect(u.saved().match(/<main>/g)).toHaveLength(23);
    el('save-lesson').click();
    u.press('Save teacher guide');
    expect(u.saved().match(/Page 2 of 2/g)).toHaveLength(23);
  });

  it('pairs every cut-apart strip with its own diagram, two blank steps and a separate cue key', () => {
    for (const set of [false, 'extra', true]) {
      const empty = api.stepFile('all', false, set);
      const guide = api.stepFile('all', true, set);
      for (const file of [empty, guide]) {
        expect(file.match(/<main /g)).toHaveLength(23);
        expect(file.match(/<section>/g)).toHaveLength(69);
        expect(file).not.toMatch(/<script|<form|<iframe/);
      }
      expect(empty.match(/<svg/g)).toHaveLength(69);
      expect(empty.match(/<span><\/span>/g)).toHaveLength(138);
      expect(guide.match(/<b>Cue<\/b>/g)).toHaveLength(138);
      expect(empty).not.toContain('Whole answer');
      for (const r of bank.routines) {
        const items = set === 'extra' ? r.extra : set ? r.review : r.items.slice(1);
        const blank = api.stepFile(r.id, false, set);
        const key = api.stepFile(r.id, true, set);
        for (const i of items) {
          expect(blank).toContain(i.prompt);
          expect(blank).toContain(i.finish);
          expect(key).toContain(i.explanation);
          expect(blank).not.toContain(i.explanation);
          for (const part of i.work) {
            expect(blank).toContain(part.question);
            expect(blank).not.toContain(part.model);
            expect(key).toContain(part.model);
            expect(key).toContain(part.cue);
          }
        }
      }
    }
  }, 20000);

  it('prints just the selected strips and resets the next native print to a blank worksheet', () => {
    const u = ui('unlike-denominators', false);
    const w = u.d.defaultView;
    const printouts = [];
    w.print = () => {
      w.dispatchEvent(new w.Event('beforeprint'));
      printouts.push(u.d.getElementById('mr-printout').innerHTML);
      w.dispatchEvent(new w.Event('afterprint'));
    };
    u.d.getElementById('mr-save-extra').click();
    u.press('Print step strips');
    w.print();
    expect(printouts[0]).toContain('Work in steps · Set 14');
    expect(printouts[0]).toContain('Each whole has 6 equal parts.');
    for (const s of printouts) {
      expect(s).toContain('1/3 + 1/6');
      expect(s).not.toContain('3/6');
    }
    expect(printouts[1]).not.toContain('Work in steps');
    u.press('Save step strips');
    expect(u.saved()).toBe(api.stepFile('unlike-denominators', false, 'extra'));
    u.press('Save step key');
    expect(u.saved()).toContain('This is also 1/2.');
    expect(u.d.querySelector('#mr-printout')).toBeNull();
  });

  it('prints every blank model mat and includes the whole range of strip sizes and reusable pieces', () => {
    const all = new JSDOM(api.matFile('all')).window;
    open.push(all);
    const sheets = all.document.querySelectorAll('.mr-mat');
    expect(sheets).toHaveLength(24);
    expect(all.document.querySelector('script,button,input,form')).toBeNull();
    expect(sheets[23].textContent).toContain('Counters and signs');
    expect(sheets[23].querySelectorAll('svg rect')).toHaveLength(72);
    for (const [i, r] of bank.routines.entries()) {
      const mat = sheets[i];
      expect(mat.querySelector('h1').textContent).toBe(r.title);
      expect(mat.querySelector('svg[role=img]').getAttribute('aria-label')).toBeTruthy();
      const file = api.matFile(r.id);
      expect(file).toContain("script-src 'none'");
      expect(file.match(/<main /g)).toHaveLength(1);
      expect(file).not.toMatch(/<script|NaN|undefined/);
      for (const item of r.items.concat(r.extra, r.review, r.reason.item)) {
        expect(file).not.toContain(item.prompt);
        expect(file).not.toContain(item.explanation);
        if (item.build.kind === 'bars') {
          const sizes = Array.from(mat.querySelectorAll('text'), t => Number(t.textContent));
          for (const piece of [item.build.parts, ...item.build.bars.map(b => b[1])]) expect(sizes).toContain(piece);
        }
      }
    }
    const t = ui('like-denominators', false);
    t.d.getElementById('mr-save-reason').click();
    t.press('Save work mat'); expect(t.saved()).toBe(api.matFile('like-denominators'));
    t.press('Save counters and signs'); expect(t.saved()).toBe(api.matFile('pieces'));
    const range = t.d.getElementById('mr-range');
    range.value = 'all'; range.dispatchEvent(new t.d.defaultView.Event('change'));
    t.press('Save 23 mats and counters'); expect(t.saved()).toBe(api.matFile('all'));
  });

  it('keeps the optional back of each sheet aligned without attaching mats to keys or offline files', () => {
    const u = ui('unlike-denominators', false);
    const d = u.d, w = d.defaultView;
    const get = key => d.getElementById('mr-' + key);
    const pages = html => new w.DOMParser().parseFromString(html, 'text/html').querySelectorAll('main');
    let printed;
    w.print = () => {
      w.dispatchEvent(new w.Event('beforeprint'));
      printed = get('printout').innerHTML;
      w.dispatchEvent(new w.Event('afterprint'));
    };
    expect(get('add-mat').checked).toBe(false);
    get('save-extra').click(); get('add-mat').click();
    expect(get('pair-note').hidden).toBe(false);
    u.press('Print sheet and mat (2 pages)');
    expect(pages(printed)).toHaveLength(2);
    expect(printed).toContain('Extra practice · Set 14');
    expect(printed).toContain('Build a model · Mat 14');
    u.press('Save printable extra practice with mat');
    expect(u.saved()).toBe(api.printFile('unlike-denominators', false, 'extra', true));
    expect(get('status').textContent).toContain('worksheet-with-mat.html');
    u.press('Save extra practice key');
    expect(u.saved()).toBe(api.printFile('unlike-denominators', true, 'extra'));
    u.press('Save interactive extra practice');
    expect(u.saved()).toBe(api.studentFile('unlike-denominators', 'extra'));
    get('range').value = 'all'; get('range').dispatchEvent(new w.Event('change'));
    for (const [radio, set] of [['lesson', false], ['reason', 'reason'], ['extra', 'extra'], ['review', true]]) {
      get('save-' + radio).click();
      u.press('Print 23 sheets and mats (46 pages)');
      const sheets = pages(printed);
      expect(sheets).toHaveLength(46);
      const fronts = pages(api.printFile('all', false, set));
      for (const [i, r] of bank.routines.entries()) {
        expect(sheets[i * 2].outerHTML).toBe(fronts[i].outerHTML);
        expect(sheets[i * 2 + 1].querySelector('h1').textContent).toBe(r.title);
        expect(sheets[i * 2 + 1].classList.contains('mr-mat')).toBe(true);
      }
      expect(printed).not.toContain('Counters and signs');
    }
    get('add-mat').click();
    expect(get('pair-note').hidden).toBe(true);
    u.press('Print 20 student sheets');
    expect(pages(printed)).toHaveLength(23);
    expect(printed).not.toContain('mr-mat');
  });

  it('keeps a draft and a model separate, with only check notes in the CSV and no model state in the printout', () => {
    const u = ui('unlike-denominators', true);
    const d = u.d, w = d.defaultView, board = d.getElementById('mr-board');
    const first = () => board.querySelector('.mr-move button:last-child');
    const second = () => board.querySelectorAll('.mr-move button:last-child')[1];
    const note = () => board.querySelector('.mr-build .mr-step');
    const printouts = [];
    w.print = () => {
      w.dispatchEvent(new w.Event('beforeprint'));
      printouts.push(d.getElementById('mr-printout').innerHTML);
      w.dispatchEvent(new w.Event('afterprint'));
    };
    u.model(); u.type('1/6'); u.press('Try one independently');
    expect(board.textContent).not.toContain('Build a model');
    board.querySelector('input').value = '997/';
    u.press('Show a hint'); u.press('Build a model');
    expect(board.querySelector('.mr-answer,input,details')).toBeNull();
    first().click(); first().click();
    u.press('Check my model');
    expect(note().textContent).toContain('too short');
    expect(note().querySelector('details')).toBeNull();
    u.press('Watch one move');
    expect(board.querySelector('.mr-progress').textContent).toContain('1/12');
    expect(board.querySelector('.mr-coach').textContent).toContain('left edges');
    expect(first().disabled).toBe(true);
    expect(board.querySelector('.mr-build .mr-choices').hidden).toBe(true);
    u.press('Cover and try the move');
    expect(board.querySelector('.mr-progress').textContent).toContain('2/12');
    expect(first().disabled).toBe(false);
    u.press('Check my model');
    u.press('Keep building'); expect(d.activeElement.closest('.mr-move')).toBeTruthy();
    first().click(); first().click(); second().click(); second().click(); second().click();
    expect(d.activeElement).toBe(second());
    u.press('Clear model'); expect(board.querySelector('.mr-progress').textContent).toContain('0/12');
    u.press('Undo move'); u.press('Check my model');
    expect(note().textContent).toContain('Your model works');
    expect(note().querySelector('details').open).toBe(false);
    expect(note().textContent).toContain('4/12 + 3/12 = ?/12');
    expect(board.textContent).not.toContain('7/12');
    u.press('Print a blank work mat'); w.print();
    expect(printouts[0]).toContain('Build a model · Mat 14');
    expect(printouts[1]).not.toContain('mr-mat');
    expect(printouts[1]).toContain('1/3 + 1/4');
    for (const html of printouts) expect(html).not.toMatch(/997\/|Your model works|4\/12 \+ 3\/12/);
    const fresh = new w.DOMParser().parseFromString(api.matFile('unlike-denominators'), 'text/html');
    expect(printouts[0]).toBe(fresh.querySelector('main').outerHTML);
    u.press('Back to the problem'); expect(board.querySelector('input').value).toBe('997/');
    expect(d.activeElement.textContent).toBe('Build a model');
    u.press('Build a model'); expect(board.querySelector('.mr-progress').textContent).toContain('3/12');
    u.press('Back to the problem');
    u.type('7/12'); u.press('Continue'); u.type('5/8'); u.press('Continue');
    expect(board.textContent).toContain('Try again without help');
    expect(board.textContent).not.toContain('Build a model');
    u.type('7/12'); u.press('Continue');
    const { rows, sessions, evidence, csv } = u.results();
    expect(rows[0]).toMatchObject({ firstTry: false, tries: 2, responses: ['7/12', '7/12'] });
    expect(evidence[0]).toMatchObject({ key: 'corrected', helped: 1 });
    expect(rows[0].supports).toBe('math_corrected;math_hint;math_build_cue;math_build_match');
    expect(rows[1].supports).not.toContain('math_build');
    expect(u.saved()).not.toMatch(/997\/|too short|4\/12 \+ 3\/12/);
    expect(csv).toContain('A model check gave a cue. A model matched the problem.');
    const old = reader.readCsv(u.saved().replace(';math_build_cue;math_build_match', '')).sessions;
    expect(reader.mathTeachingReport(old).evidence).toEqual(reader.mathTeachingReport(sessions).evidence);
    expect(reader.mathTeachingReport(old).reviewLessons[0].problems[0].modelNote).toBe('');
  });

  it('restores a step draft, excludes unchecked moves and keeps a model cue during correction separate from scored help', () => {
    const u = ui('enough-space', true, 'extra');
    u.type('3'); u.press('Room for everyone or everything'); u.press('Work in steps');
    u.d.querySelector('.mr-part input').value = '981';
    u.press('Build a model'); u.press('New group of 5'); u.press('Check my model');
    u.press('Back to this step');
    expect(u.d.querySelector('.mr-part input').value).toBe('981');
    u.press('Back to the problem'); u.type('4'); u.press('Continue');
    u.press('Show a hint'); u.press('Build a model'); u.press('New group of 4'); u.press('Back to the problem');
    u.type('3'); u.press('Continue'); u.type('6'); u.press('Continue');
    u.type('4'); u.press('Continue'); u.type('3'); u.press('Continue'); u.press('Save results CSV');
    const sessions = reader.readCsv(u.saved()).sessions;
    const [a, b] = sessions[0].items;
    expect(a.supports).toBe('math_corrected;math_build_cue');
    expect(b.supports).toBe('math_corrected;math_hint');
    expect(a.responses).toEqual(['3', '4']);
    const csvLines = u.saved().replace(/^\uFEFF/, '').trim().split(/\r?\n/);
    const csvCols = csvLines[0].split(',').map(c => c.replace(/^"|"$/g, ''));
    const timingCols = new Set(['session_id', 'started_local', 'finished_local', 'duration_s', 'time_ms']);
    for (const line of csvLines.slice(1)) {
      const cells = line.match(/"(?:[^"]|"")*"/g) || [];
      expect(cells).toHaveLength(csvCols.length);
      cells.forEach((cell, idx) => {
        if (!timingCols.has(csvCols[idx])) expect(cell, csvCols[idx]).not.toContain('981');
      });
    }
    const report = reader.mathTeachingReport(sessions);
    expect(report.reviewLessons[0].problems[0].modelNote).toContain('Work in steps, then Build a model');
    expect(report.evidence[0].helped).toBe(1);
  });

  it('lets a teacher cover and rebuild the dots on the exact returned problem', () => {
    const t = ui('five-frame', false, false, 10);
    const b = t.d.querySelector('#mr-board');
    t.press('Work in steps'); t.press('Build a model');
    const item = bank.routines[0].extra[2];
    expect(b.querySelector('h2').textContent).toBe(item.prompt);
    t.press('Cover the pattern');
    expect(b.querySelector('.mr-art').hidden).toBe(true);
    const cells = b.querySelectorAll('.mr-tools button');
    expect(cells).toHaveLength(5);
    for (const [i, bit] of [...item.build.pattern].entries()) {
      if (bit === '1') b.querySelectorAll('.mr-tools button')[i].click();
    }
    t.press('Check my model');
    expect(b.textContent).toContain('Your model works');
    t.press('Back to this step'); t.press('Back to the problem');
    expect(b.hidden).toBe(true);
    expect(t.d.getElementById('mr-model').open).toBe(false);
  });

  it('waits for a solution before showing the claims, then separates checking the work from the scored items', () => {
    const u = ui('equal-sharing', true);
    const b = u.d.getElementById('mr-board');
    const reason = bank.routines.find(r => r.id === 'equal-sharing').reason;
    u.model(); u.type('3'); u.press('Check the reasoning');
    expect(b.textContent).toContain(reason.item.prompt);
    expect(b.textContent).not.toContain(reason.lines[0]);
    u.press('Compare the steps');
    expect(b.textContent).not.toContain(reason.lines[0]);
    b.querySelector('input').value = '4';
    u.press('Compare the steps');
    expect(b.textContent).toContain(reason.lines[1]);
    expect(b.textContent).not.toContain(reason.why);
    u.press('Both work');
    expect(b.textContent).toContain(reason.cue);
    expect(b.textContent).not.toContain(reason.why);
    u.press('Step A');
    expect(b.textContent).toContain(reason.why);
    expect(b.textContent).toContain('Your answer checks out');
    expect(b.querySelector('details').open).toBe(false);
    expect(b.textContent).toContain(reason.reply);
    u.press('Work in steps');
    expect(b.textContent).not.toContain(reason.lines[0]);
    u.number('5'); u.press('Next step'); u.number('15'); u.press('Finish the problem');
    expect(b.textContent).toContain(reason.item.finish);
    b.querySelector('input').value = '4'; u.press('Compare the steps'); u.press('Step A');
    u.press('Cover and solve again');
    expect(b.textContent).not.toContain(reason.why);
    expect(b.querySelector('input').value).toBe('');
    u.press('Back to the lesson');
    u.press('Try one independently');
    u.type('5'); u.press('Continue'); u.type('2'); u.press('Continue');
    expect(u.results().rows.map(r => r.responses)).toEqual([['5'], ['2']]);
    expect(u.saved()).not.toContain(reason.item.prompt);
  });

  it('keeps the reasoning sheet free of the verdict, explanations, and any typed answer during a reveal', () => {
    const u = ui('unlike-denominators', true);
    const w = u.d.defaultView;
    const b = u.d.getElementById('mr-board');
    const reason = bank.routines.find(r => r.id === 'unlike-denominators').reason;
    u.model(); u.type('1/6'); u.press('Check the reasoning');
    b.querySelector('input').value = '901/987';
    u.press('Compare the steps'); u.press('Step B'); u.press('Both work');
    expect(b.textContent).toContain('Step A is the first step to fix');
    expect(b.textContent).toContain('901/987');
    w.dispatchEvent(new w.Event('beforeprint'));
    const text = u.d.querySelector('#mr-printout').textContent;
    expect(text).toContain(reason.lines[0]);
    expect(text).not.toMatch(/901\/987|8\/15|step to fix\.|One explanation/);
    expect(text).not.toContain(reason.why);
    w.dispatchEvent(new w.Event('afterprint'));
    expect(b.textContent).toContain('901/987');
    u.press('Back to the lesson');
    expect(b.dataset.set).toBe('lesson');
    expect(b.textContent).not.toContain('901/987');
  });

  it('allows a separate teacher discussion and exports only the requested reasoning pages', () => {
    const u = ui('enough-space', false);
    const get = name => u.d.getElementById('mr-' + name);
    get('save-reason').click();
    expect(get('step-files').hidden).toBe(true);
    u.press('Save lesson with reasoning');
    expect(u.saved()).toBe(api.studentFile('enough-space'));
    get('range').value = 'all';
    u.press('Save reasoning sheet');
    const blanks = u.saved();
    u.press('Save discussion key');
    const key = u.saved();
    for (const html of [key, blanks]) {
      expect(html).not.toMatch(/<script|<form|<iframe/);
      expect(html.match(/<main /g)).toHaveLength(23);
    }
    for (const { reason } of bank.routines) {
      for (const text of [reason.item.prompt, ...reason.lines]) expect(blanks).toContain(text);
      for (const text of [reason.why, reason.ask, reason.reply]) {
        expect(blanks).not.toContain(text);
        expect(key).toContain(text);
      }
    }
    u.press('Check the reasoning'); u.press('Compare the steps'); u.press('Both work');
    expect(get('board').textContent).toContain('Both steps work.');
    u.press('Back to the lesson');
    expect(get('picker').hidden).toBe(false);
    expect(get('board').textContent).toBe('');
    get('save-extra').click();
    expect(get('step-files').hidden).toBe(false);
  });

  it('keeps an optional warm-up, its model and its retries outside the scored checks', () => {
    for (const student of [false, true]) {
      const u = ui('unlike-denominators', student);
      const card = u.d.getElementById('mr-board');
      if (!student) u.press('Teach this lesson');
      u.press('Warm up first');
      expect(card.textContent).toContain('How many sixths make one half?');
      expect(card.querySelector('.mr-answer')).toBeNull();
      if (student) u.type('2'); else u.press('Show warm-up answer');
      expect(card.querySelector('.mr-answer').textContent).toBe('3');
      expect(card.textContent).toContain('two equal groups');
      u.press(student ? 'Cover and try again' : 'Cover and ask again');
      expect(card.textContent).not.toContain('two equal groups');
      expect(card.querySelector('.mr-answer')).toBeNull();
      if (student) u.type('3');
      u.press('Back to the lesson');
      expect(card.querySelector('.mr-steps').children).toHaveLength(0);
      expect(card.textContent).not.toContain('Undo last mark');
      if (student) {
        u.model(); u.type('1/6'); u.press('Try one independently');
        u.type('7/12'); u.press('Continue'); u.type('5/8'); u.press('Continue');
        expect(u.results().rows.map(it => it.responses)).toEqual([['7/12'], ['5/8']]);
      }
    }
  });

  it('covers the worked example and allows rehearsal without giving independent credit', () => {
    for (const student of [false, true]) {
      const u = ui('unlike-denominators', student);
      const d = u.d;
      const card = d.getElementById('mr-board');
      const r = bank.routines.find(row => row.id === 'unlike-denominators');
      const solve = () => student ? u.type('1/6') : u.press('Show the solution');
      u.model(); solve();
      expect(d.querySelector('.mr-answer').textContent).toContain('1/6');
      expect(card.querySelector('.mr-step h3').textContent).toBe(r.explain.question);
      u.press('Cover and explain');
      expect(d.querySelector('.mr-answer')).toBeNull();
      expect(card.querySelector('.mr-art').textContent).not.toContain('1/6');
      expect(card.querySelector('.mr-step details').open).toBe(false);
      expect(card.querySelector('.mr-step details p').textContent).toBe(r.explain.listen);
      u.press('Work this one again');
      expect(card.querySelector('.mr-step details, .mr-answer')).toBeNull();
      u.press('6'); solve();
      u.press('Cover and explain'); u.press('Try one independently');
      expect(d.querySelector('#mr-board h1, #mr-board h2').textContent).toBe(r.items[2].prompt);
      expect(card.querySelector('.mr-step, .mr-coach')).toBeNull();
      for (const item of r.items.slice(2)) {
        if (student) { u.type(item.answer); u.press('Continue'); }
        else u.press('Correct independently');
      }
      expect(u.results().rows.map(row => row.tries)).toEqual([1, 1]);
    }
  });

  it('prints blanks from the current set or the next practice without exposing responses or changing the lesson', () => {
    const u = ui('unlike-denominators', true);
    const d = u.d;
    const view = d.defaultView;
    let paper;
    view.print = () => {
      view.dispatchEvent(new view.Event('beforeprint'));
      paper = d.querySelector('#mr-printout').innerHTML;
      view.dispatchEvent(new view.Event('afterprint'));
    };
    u.model(); u.type('1/6');
    u.press('Print a blank copy of this set');
    expect(paper).toContain('First step');
    expect(paper).not.toContain('mr-answer');
    expect(paper).not.toContain('1/6');
    expect(d.querySelector('#mr-printout')).toBeNull();
    expect(d.querySelector('.mr-answer').textContent).toContain('1/6');
    u.press('Try one independently');
    u.type('7/12'); u.press('Continue');
    u.type('5/8'); u.press('Continue');
    d.querySelector('.mr-code').value = 'Private09';
    u.press('Print extra practice');
    expect(paper).toContain('Extra practice · Set 14');
    expect(paper).not.toContain('Private09');
    expect(paper).not.toContain('1/3 + 1/4');
    expect(d.querySelector('.mr-code').value).toBe('Private09');
    u.press('Try three new problems');
    u.type('1/2');
    expect(d.querySelector('.mr-coach').textContent).toContain('1/2 and 3/6');
    u.press('Print a blank copy of this set');
    expect(paper).toContain('Extra practice · Set 14');
    expect(paper).not.toContain('3/6');
    expect(d.querySelector('.mr-answer').textContent).toContain('3/6');
  });

  it('lets a learner rehearse the model and build a guided response before earning any marks', () => {
    const u = ui('make-ten', true);
    for (let n = 1; n <= 3; n++) u.press('Show step ' + n + ' of 3');
    u.press('Work in steps');
    expect(u.d.querySelector('#mr-board').textContent).not.toContain('= 13');
    u.number('2'); u.press('Next step');
    expect(u.d.querySelector('.mr-art svg').getAttribute('aria-label')).toContain('lands on 10');
    u.number('3'); u.press('Finish the problem');
    expect(u.d.querySelector('.mr-answer')).toBeNull();
    u.type('13'); u.press('Back to the lesson');
    u.press('Solve one together'); u.press('4'); u.press('Work in steps');
    u.number('4'); u.press('Next step'); u.number('4'); u.press('Finish the problem');
    expect(u.d.querySelector('.mr-recap details').open).toBe(false);
    u.type('14'); u.press('Try one independently');
    u.type('16'); u.press('Continue'); u.type('12'); u.press('Continue');
    const { rows } = u.results();
    expect(rows.map(r => r.responses)).toEqual([['16'], ['12']]);
    expect(rows.every(r => r.firstTry)).toBe(true);
  });

  it('preserves a draft, offers a single-step model after a miss and keeps an assisted check out of first-try credit', () => {
    const u = ui('unlike-denominators', true);
    const item = bank.routines.find(r => r.id === 'unlike-denominators').items[2];
    const card = () => u.d.querySelector('.mr-card');
    u.model(); u.type('1/6'); u.press('Try one independently');
    expect(card().textContent).not.toContain('Work in steps');
    card().querySelector('input').value = '7/';
    u.press('Show a hint'); u.press('Work in steps'); u.press('Back to the problem');
    expect(card().querySelector('input').value).toBe('7/');
    expect(u.d.activeElement.textContent).toBe('Work in steps');
    u.press('Work in steps');
    u.number(''); expect(card().textContent).toContain('Type a number');
    expect(card().textContent).not.toContain('Show this step');
    u.number('97');
    expect(card().textContent).toContain(item.work[0].cue);
    expect(card().textContent).not.toContain(item.work[0].model);
    u.press('Show this step');
    expect(card().textContent).toContain(item.work[0].model);
    expect(card().textContent).not.toContain('7/12');
    expect(card().textContent).not.toContain('Next step');
    u.press('Cover and try this step');
    expect(card().textContent).not.toContain(item.work[0].model);
    expect(card().querySelector('input').value).toBe('');
    u.number('4'); u.press('Next step');
    expect(card().textContent).toContain(item.work[1].question);
    u.number('3'); u.press('Finish the problem');
    expect(card().querySelector('input').value).toBe('7/');
    expect(card().textContent).toContain(item.finish);
    expect(card().querySelector('.mr-answer')).toBeNull();
    u.type('7/12'); u.press('Continue'); u.type('5/8'); u.press('Continue');
    expect(card().textContent).toContain('Try again without help');
    expect(card().querySelector('.mr-recap,.mr-coach')).toBeNull();
    u.type('7/12'); u.press('Continue');
    const { rows, evidence } = u.results();
    expect(rows[0]).toMatchObject({ firstTry: false, tries: 2, responses: ['7/12', '7/12'] });
    expect(evidence[0]).toMatchObject({ key: 'corrected', helped: 1 });
    expect(rows[0].supports).toBe('math_corrected;math_hint;math_step_a_model');
    expect(rows[1].supports).not.toContain('math_step_');
    expect(u.d.querySelector('.mr-outcomes').textContent).toContain('Help on the first try. Correct without help on the retry.');
    expect(u.saved()).not.toContain('"97"');
  });

  it('carries only observed step support into a combined return and clears its private teaching prompts before projection', async () => {
    const s = ui('make-ten', true);
    s.model(); s.press('Work in steps'); s.number('72'); s.press('Show this step');
    s.press('Back to the problem'); s.type('14'); s.press('Try one independently');
    s.type('16'); s.press('Continue'); s.type('12'); s.press('Continue');
    s.press('Try three new problems');
    s.press('Show a hint'); s.press('Work in steps'); s.number('85'); s.number('1'); s.press('Next step');
    s.number('93'); s.press('Show this step'); s.press('Cover and try this step'); s.number('83'); s.number('3');
    s.press('Finish the problem');
    for (const value of ['13', '16', '12', '13']) { s.type(value); s.press('Continue'); }
    s.press('Save results CSV');
    const source = s.saved();
    const sessions = reader.readCsv(source).sessions;
    expect(sessions).toHaveLength(2);
    expect(sessions[0].items.every(i => !i.supports.includes('math_step_'))).toBe(true);
    const row = sessions[1].items[0];
    expect(row.supports).toBe('math_corrected;math_hint;math_step_a_cue;math_step_b_model');
    expect(row.responses).toEqual(['13', '13']);
    expect(source).not.toMatch(/"(?:72|85|93|83)"/);
    const report = reader.mathTeachingReport(sessions);
    expect(report.reviewLessons[0].problems[0].stepHelp).toEqual([
      { index: 0, note: 'Step A showed a cue.' }, { index: 1, note: 'Step B showed a worked model.' }
    ]);
    const exportText = reader.mathTeachingCsv(sessions, 'Demo');
    expect(exportText).toContain('Step A showed a cue. · Step B showed a worked model.');
    expect(exportText).toContain('First response 13 · Last response 13 · Help on the first try. Correct without help on the retry.');
    expect(exportText.match(/math_revisit/g)).toHaveLength(1);
    const old = reader.readCsv(source.replace(';math_step_a_cue;math_step_b_model', '')).sessions;
    const older = reader.mathTeachingReport(old);
    expect(older.reviewLessons[0].problems[0].stepHelp).toEqual([]);
    expect(older.evidence).toEqual(report.evidence);
    const teacher = ui('five-frame', false);
    const el = name => teacher.d.getElementById('mr-' + name);
    el('return').open = true;
    Object.defineProperty(el('file'), 'files', { value: [{ size: source.length, text: async () => source }] });
    el('file').dispatchEvent(new teacher.d.defaultView.Event('change'));
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(el('plan').textContent).toContain('Step A showed a cue');
    expect(el('plan').textContent).toContain('Step B showed a worked model');
    for (const p of bank.routines.find(r => r.id === 'make-ten').extra[0].work) expect(el('plan').textContent).toContain(p.question);
    teacher.press('Practice this problem'); teacher.press('Work in steps');
    expect(el('plan').textContent).toBe('');
    expect(teacher.d.body.textContent).not.toMatch(/showed a cue|showed a worked model|First response 13/);
    expect(el('board').textContent).toContain('Start at 9');
  });

  it('can build the missing amounts during a correction without replacing the original attempt', () => {
    const u = ui('enough-space', true, 'extra');
    u.type('3'); u.press('Room for everyone or everything'); u.type('9');
    expect(u.d.querySelector('.mr-answer').textContent).toBe('4 cars');
    u.press('Cover and practice again');
    expect(u.d.querySelector('.mr-answer')).toBeNull();
    u.press('Room for everyone or everything'); u.press('Work in steps');
    u.number('15'); u.press('Next step'); u.number('1'); u.press('Finish the problem');
    u.type('4'); u.press('Continue');
    u.type('3'); u.press('Continue'); u.type('6'); u.press('Continue');
    u.type('4'); u.press('Continue'); u.press('Save results CSV');
    const report = reader.readCsv(u.saved());
    expect(report.sessions[0].items[0]).toMatchObject({ firstTry: false, tries: 2, responses: ['3', '4'] });
  });

  it('keeps a returned problem covered during oral rehearsal and when the teacher exits the two steps', () => {
    const u = ui('missing-start', false, false, 10);
    const get = key => u.d.getElementById('mr-' + key);
    const item = bank.routines.find(r => r.id === 'missing-start').extra[2];
    get('model').open = true;
    u.press('Work in steps');
    expect(get('model').open).toBe(false);
    expect(get('board').dataset.set).toBe('extra');
    expect(get('board').textContent).not.toContain(item.work[0].model);
    u.press('Give a cue');
    expect(get('board').textContent).toContain(item.work[0].cue);
    u.press('Show this step'); u.press('Cover and try this step');
    expect(get('board').textContent).not.toContain(item.work[0].model);
    u.press('Show this step'); u.press('Next step'); u.press('Show this step'); u.press('Finish the problem');
    expect(get('board').hidden).toBe(true);
    expect(get('finish').textContent).toBe(item.finish);
    expect(get('model').open).toBe(false);
    expect(get('picture').querySelector('svg').getAttribute('aria-label')).not.toContain(item.explanation);
    u.press('Find a total, then share it');
    expect(get('finish').textContent).toBe('');
  });

  it('helps a teacher choose by observable work without changing the current question or sending examples to students', () => {
    const u = ui('equal-sharing', false, false, '13');
    const byId = name => u.d.getElementById('mr-' + name);
    const selected = () => byId('lessons').querySelector('[aria-pressed=true]');
    const prompt = byId('question').textContent;
    expect(selected().querySelector('.mr-observe')).toBeNull();
    byId('when').click();
    expect(byId('question').textContent).toBe(prompt);
    expect(selected().textContent).toContain('one share');
    expect(byId('lessons').textContent).toContain('number of groups');
    for (const topic of byId('topics').children) {
      topic.click();
      for (const btn of byId('lessons').children) {
        const r = bank.routines.find(r => r.id === btn.dataset.lesson);
        expect(btn.querySelector('.mr-observe').textContent).toBe(r.when);
        btn.click();
        expect(selected()).toBe(btn);
        expect(byId('choice').textContent).toBe(r.title);
        expect(api.studentFile(r.id, 'compare')).not.toContain(r.when);
        expect(api.printFile(r.id, false, 'compare')).not.toContain(r.when);
      }
    }
    byId('when').click();
    expect(byId('lessons').querySelector('.mr-observe')).toBeNull();
  });

  it('keeps comparison checks distinct from the original, extra and review sets and prints only the student prompts', () => {
    const keys = [
      '2 3 4 3', '6 7 8 9', '10 11 13 15', '10 12 26 24', '9 9 15 25',
      '14 15 11 15', '8 7 6 8', '6 3 3 6', '3 2 4 3', '3 4 4 3', '4 5 6 5',
      '4/8 6/12 4/12 4/8', '4/7 2/7 2/9 7/8', '4/6 2/6 11/12 3/10',
      '4% 40% 3% 72%', '0.02 0.2 0.08 0.54', '50% 25% 55% 90%', '8 4 8 7', '14 19 28 27', '16 18 24 25',
      '2 4 2 3', '5 12 20 9', '8 12 7 6'
    ];
    const positions = [];
    bank.routines.forEach((r, n) => {
      const { predict, explain, items } = r.compare;
      const lesson = api.compile(r.id, 'compare');
      const student = api.studentFile(r.id, 'compare');
      const blank = api.printFile(r.id, false, 'compare');
      const guide = api.printFile(r.id, true, 'compare');
      const report = verifier.verifyPacket(student);
      expect(report.result, r.id).toBe('closed');
      expect(report.script.verdict).toBe('agree');
      expect(report.counts.look + report.counts.notExpected).toBe(0);
      expect(lesson.blocks[0].items.map(x => x.id)).toEqual([11, 12, 13, 14].map(i => r.id + '-' + i));
      expect(items.map(x => x.answer).join(' '), r.id).toBe(keys[n]);
      expect(new Set(predict.choices).size).toBe(2);
      expect(predict.choices).toContain(predict.answer);
      positions.push(predict.choices.indexOf(predict.answer));
      expect(blank).not.toContain('<script');
      expect(blank).toContain(predict.question);
      expect(blank).not.toContain(predict.why);
      expect(blank).not.toContain(explain.listen);
      expect(guide).toContain(explain.listen);
      expect(guide).toContain(predict.cue);
      expect(student).not.toContain('If you hear ');
      for (const item of [...r.items, ...r.review, ...r.extra, r.reason.item]) expect(student).not.toContain('"' + item.id + '"');
      for (const item of items) {
        expect(student).toContain('"' + item.id + '"');
        expect(blank).toContain(item.prompt);
        expect(blank).not.toContain(item.explanation);
        expect(guide).toContain(item.prompt);
        expect([...r.items, ...r.extra, ...r.review].map(i => i.prompt)).not.toContain(item.prompt);
      }
      const cues = Array.from(guide.matchAll(/If you hear (.*?)<\/b>/g), m => m[1]);
      expect(cues).toHaveLength(2);
      cues.forEach((value, j) => {
        const item = items[j + 2];
        expect(api.accepts(item, value)).toBe(false);
        const cue = api.errorCue(item, value);
        expect(cue).not.toBe(item.hint);
        expect(guide).toContain(cue);
      });
      const strips = api.stepFile(r.id, false, 'compare');
      expect(strips).not.toContain(items[0].prompt);
      items.slice(1).forEach((i, j) => {
        expect(strips).toContain('Problem ' + 'BCD'[j]);
        expect(strips).toContain(i.prompt);
      });
    });
    expect(positions.filter(Boolean)).toHaveLength(12);
    const stack = api.printFile('all', false, 'compare', true);
    expect(stack.match(/<main /g)).toHaveLength(46);
    expect(stack.match(/class="mr-sheet mr-compare-sheet"/g)).toHaveLength(23);
    expect(stack).not.toContain('If you hear ');
  });

  it('offers a check tied to the response without treating a correct, partial or assisted answer as a mistake', () => {
    for (const r of bank.routines) {
      for (const i of [...r.items, ...r.extra, ...r.review, ...r.compare.items, r.reason.item]) {
        for (const value of [i.answer, '', undefined, '4/0', 'not_yet']) expect(api.errorCue(i, value)).toBe(i.hint);
        expect(api.errorCue(i, i.step.match), i.id).toBe(i.step.cue);
      }
    }
    const examples = [
      ['five-frame', 3, '1', 'divider'], ['count-on', 2, '14', 'spaces between'],
      ['near-doubles', 3, '26', 'longer row'], ['make-ten', 3, '10', 'unused'],
      ['bridge-ten', 3, '12', 'direction'], ['equal-sharing', 3, '5', 'first round'],
      ['enough-space', 3, '1', 'left over'], ['unlike-denominators', 2, '9/12', 'first strip'],
      ['unlike-denominators', 2, '5/12', 'second strip'], ['unlike-denominators', 3, '13/10', 'minus sign'],
      ['equivalent-fractions', 3, '1 / 2', 'same amount'], ['decimal-to-percent', 3, '0,72%', 'decimal'],
      ['percent-to-decimal', 3, '54', 'out of 100'], ['fraction-to-percent', 3, '10%', 'one group'],
      ['combine-and-share', 3, '30', 'shares'], ['groups-then-change', 3, '45', 'more or fewer'],
      ['missing-start', 3, '35', 'backward']
    ];
    for (const [id, index, value, text] of examples) {
      const item = bank.routines.find(r => r.id === id).compare.items[index];
      expect(api.errorCue(item, value), id + ' ' + value).toContain(text);
    }
  });

  it('cues the recipients when the last number in a story is an unrelated detail', () => {
    const r = bank.routines.find(r => r.id === 'combine-and-share');
    const example = r.compare.items[1];
    expect(example.build.clues.at(-1)).toBe('5 flags');
    for (const item of r.items.concat(r.review, r.extra, r.compare.items)) {
      const [a, b, groups] = item.build.values;
      for (const incorrect of [a + b + groups, a + b - groups]) {
        const cue = api.errorCue(item, incorrect);
        expect(cue).toContain('Who gets a share');
        expect(cue).not.toContain('last number');
      }
    }
  });

  it('covers the pair, holds back both checks, excludes prediction errors and returns to the exact comparison problem', async () => {
    const id = 'enough-space';
    const { items, predict, explain } = bank.routines.find(r => r.id === id).compare;
    const u = ui(id, true, 'compare');
    const board = u.d.getElementById('mr-board');
    for (let n = 1; n <= 3; n++) u.press('Show step ' + n + ' of 3');
    u.press('Solve one together');
    expect(board.querySelectorAll('.mr-compare svg')).toHaveLength(2);
    expect(board.querySelector('input, .mr-answer')).toBeNull();
    u.press(predict.choices.find(c => c !== predict.answer));
    expect(board.textContent).toContain(predict.cue);
    expect(board.textContent).not.toContain(predict.why);
    u.press(predict.answer);
    u.type('4');
    expect(board.textContent).toContain(items[1].step.cue);
    u.type('5');
    expect(board.textContent).toContain(explain.question);
    u.press('Cover and explain');
    expect(board.textContent).toContain(explain.listen);
    expect(board.querySelector('.mr-answer')).toBeNull();
    u.press('Try one independently');
    expect(board.querySelector('svg')).toBeNull();
    u.press('Show a hint');
    u.press('Work in steps');
    expect(board.textContent).toContain('Problem C · Step 1 of 2');
    u.number('72'); u.press('Back to the problem');
    u.type('6'); u.press('Continue');
    expect(board.querySelector('svg')).toBeNull();
    u.type('5'); u.press('Continue');
    u.type('6'); u.press('Continue');
    const { rows, sessions } = u.results();
    expect(rows.map(row => row.itemId)).toEqual([id + '-13', id + '-14']);
    expect(rows.map(row => row.responses)).toEqual([['6', '6'], ['5']]);
    const { problems } = reader.mathTeachingReport(sessions).reviewLessons[0];
    expect(problems.map(p => [p.number, p.slot])).toEqual([['Compare C', 13]]);
    expect(problems[0].stepHelp[0].note).toBe('Problem C · Step 1 showed a cue.');
    const t = ui('five-frame', false);
    const el = name => t.d.getElementById('mr-' + name);
    el('return').open = true;
    const source = u.saved();
    Object.defineProperty(el('file'), 'files', { value: [{ size: source.length, text: async () => source }] });
    el('file').dispatchEvent(new t.d.defaultView.Event('change'));
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(el('plan').textContent).toContain(items[2].prompt);
    expect(el('plan').textContent).not.toContain('Start comparison');
    t.press('Practice this problem');
    expect(el('plan').textContent).toBe('');
    expect(el('question').textContent).toBe(items[2].prompt);
    t.press('Work in steps');
    expect(el('board').dataset.set).toBe('compare');
    t.d.defaultView.dispatchEvent(new t.d.defaultView.Event('beforeprint'));
    expect(el('printout').querySelectorAll('.mr-compare-sheet')).toHaveLength(1);
    expect(el('printout').querySelector('.mr-pair')).toBeNull();
    expect(el('printout').textContent).not.toContain('Test07');
  });

  it('acknowledges an equivalent value but still teaches the requested denominator', () => {
    const u = ui('equivalent-fractions', true, 'extra');
    u.type('1/2');
    expect(u.d.querySelector('.mr-coach').textContent).toContain('same amount');
    expect(u.d.querySelector('.mr-coach').textContent).toContain('bottom number needs to be 6');
    expect(u.d.querySelector('.mr-answer')).toBeNull();
  });

  it('accepts equivalent sums, requires a specified denominator, and distinguishes percentages from decimals', () => {
    const last = id => api.compile(id).blocks[0].items[3];
    expect(api.accepts(last('unlike-denominators'), '10 / 16')).toBe(true);
    expect(api.accepts(last('unlike-denominators'), '0/0')).toBe(false);
    expect(api.accepts(last('equivalent-fractions'), '3/4')).toBe(false);
    expect(api.accepts(last('decimal-to-percent'), '45')).toBe(true);
    expect(api.accepts(last('decimal-to-percent'), '0.45')).toBe(false);
    expect(api.accepts(last('percent-to-decimal'), '.920')).toBe(true);
    expect(api.accepts(last('percent-to-decimal'), '92%')).toBe(false);
    expect(() => api.studentFile('<img>')).toThrow();
  });

  it('moves from guided work to an independent check, then folds a corrected retry into its original CSV row', () => {
    const u = ui('unlike-denominators', true);
    u.model();
    u.type('1/6');
    u.press('Try one independently');
    expect(u.d.querySelector('.mr-answer')).toBeNull();
    expect(u.d.querySelector('.mr-coach')).toBeNull();
    for (const invalid of ['1/', '2/0']) {
      u.type(invalid);
      expect(u.d.querySelector('[role="status"]').textContent).toContain('bottom number');
      expect(u.d.querySelector('.mr-answer')).toBeNull();
    }
    u.type('2/7');
    expect(u.d.querySelector('.mr-coach').textContent).toMatch(/equal parts/);
    expect(u.d.querySelector('#mr-board').textContent).not.toContain('7/12');
    expect(u.d.querySelector('.mr-art svg').getAttribute('aria-label')).not.toContain('7/12');
    u.press('7');
    expect(u.d.querySelector('.mr-step-note').textContent).toContain('multiple of both');
    expect(u.d.querySelector('input')).toBeNull();
    u.press('12');
    expect(u.d.querySelector('.mr-answer')).toBeNull();
    u.type('7/12');
    u.press('Continue');
    expect(u.d.querySelector('h2').textContent).toBe(bank.routines.find(r => r.id === 'unlike-denominators').items[3].prompt);
    u.type('5/8');
    u.press('Continue');
    expect(u.d.querySelector('.mr-coach')).toBeNull();
    u.type('7/12');
    u.press('Continue');
    const { sessions, rows, evidence, csv } = u.results();
    expect(rows[0]).toMatchObject({ correct: true, firstTry: false, tries: 2, responses: ['2/7', '7/12'] });
    expect(rows[0].word).toContain('1/3');
    expect(rows[1].word).toContain('What length is left in meters?');
    expect(csv).toContain('What length is left in meters?');
    expect(csv).toContain('First response 2/7 · Last response 7/12');
    expect(reader.mathTeachingReport(sessions).reviewLessons).toMatchObject([{ id: 'unlike-denominators', title: 'Find a common denominator' }]);
    const later = { ...sessions[0], startedLocal: '2099-01-01', items: rows.map(row => ({ ...row, firstTry: true, supports: 'math_independent' })) };
    expect(reader.mathTeachingReport([later, ...sessions]).reviewLessons).toEqual([]);
    expect(reader.mathTeachingReport([{ ...sessions[0], packetId: 'math-unlike-denominators&learner=X' }]).reviewLessons).toEqual([]);
    expect(evidence.map(e => e.key)).toEqual(['corrected', 'transferred']);
    expect(csv).toContain('"math_response","Corrected"');
    expect(csv).toContain('"math_response","Transferred"');
  });

  it('retains a prompted result after a second prompt, without giving independent credit', () => {
    const u = ui('enough-space', true);
    u.model();
    u.type('3');
    u.press('Try one independently');
    u.press('Show a hint');
    u.type('6');
    u.press('Continue');
    u.type('5');
    u.press('Continue');
    u.press('Show a hint');
    u.type('6');
    u.press('Continue');
    const { rows, evidence } = u.results();
    expect(rows[0]).toMatchObject({ correct: true, firstTry: false, tries: 2 });
    expect(evidence[0]).toMatchObject({ key: 'prompted', helped: 1 });
    expect(u.d.querySelector('.mr-outcomes').textContent).not.toContain('Correct without help on the retry');
  });

  it('loads all six topics through the real page, supports undo and saves the chosen file', () => {
    const u = ui('missing-start', false);
    expect(u.d.querySelectorAll('#mr-topics button')).toHaveLength(7);
    expect(u.d.querySelector('#mr-choice').textContent).toBe('Find the missing start');
    u.press('Number sense');
    u.press('Save student practice');
    expect(verifier.verifyPacket(u.saved()).result).toBe('closed');
    u.model();
    u.press('Show the solution');
    u.press('Try one independently');
    u.press('Not yet');
    u.press('Undo last mark');
    u.press('Reveal answer');
    u.press('Correct independently');
    u.press('Correct with help');
    expect(u.d.querySelector('#mr-board .mr-eyebrow').textContent).toContain('unscored');
    u.press('Show the solution');
    u.press('Return to the check');
    u.press('Correct independently');
    const { rows, evidence } = u.results();
    expect(rows[0]).toMatchObject({ correct: true, firstTry: true, tries: 1 });
    expect(rows[1]).toMatchObject({ correct: true, firstTry: false, tries: 2 });
    expect(evidence.map(r => r.key)).toEqual(['corrected', 'independent']);
    u.press('Choose another lesson');
    expect(u.d.querySelector('#mr-board').children.length).toBe(0);
  });

  it('puts a different example between a final assisted answer and a covered return without counting that example', () => {
    const u = ui('count-on', true, true);
    u.type('11'); u.press('Continue');
    u.type('7'); u.press('Continue');
    u.press('Show a hint');
    u.type('13'); u.press('Continue');
    expect(u.d.querySelector('h2').textContent).toBe('What is 8 + 3?');
    expect(u.d.querySelector('.mr-eyebrow').textContent).toContain('unscored');
    u.type('9'); u.press('Return to the check');
    expect(u.d.querySelector('h2').textContent).toContain('green cards');
    expect(u.d.querySelector('.mr-coach, .mr-answer, .mr-art')).toBeNull();
    u.type('13'); u.press('Continue');
    u.press('Save results CSV');
    const rows = reader.readCsv(u.saved()).sessions[0].items;
    expect(rows).toHaveLength(3);
    expect(rows[0]).toMatchObject({ tries: 1, firstTry: true, responses: ['11'] });
    expect(rows[2]).toMatchObject({ tries: 2, firstTry: false, responses: ['13', '13'] });
  });

  it('keeps the initial session in a combined file and lets clean extra practice clear the revisit link', () => {
    const u = ui('make-ten', true);
    u.model();
    u.type('10');
    expect(u.d.querySelector('.mr-answer')).toBeNull();
    u.type('14');
    u.press('Try one independently');
    u.type('17');
    expect(u.d.querySelector('.mr-coach').textContent).toContain('second jump');
    u.press('1');
    u.type('16'); u.press('Continue');
    u.type('12'); u.press('Continue');
    u.type('16'); u.press('Continue');
    const first = u.results();
    expect(first.rows[0].responses).toEqual(['17', '16']);
    u.press('Try three new problems');
    expect(u.d.querySelector('h1').textContent).toBe('More practice · Set 6');
    for (const n of ['13', '16', '12']) {
      expect(u.d.querySelector('.mr-answer, .mr-step, .mr-art')).toBeNull();
      u.type(n); u.press('Continue');
    }
    expect(u.d.querySelector('.mr-code').value).toBe('Test07');
    u.press('Save results CSV');
    const combined = reader.readCsv(u.saved());
    expect(combined.sessions.map(s => s.items.length)).toEqual([2, 3]);
    expect(combined.sessions[0].items).toEqual(first.rows);
    expect(combined.sessions[1].items.map(i => i.itemId)).toEqual(['make-ten-8', 'make-ten-9', 'make-ten-10']);
    const report = reader.mathTeachingReport(combined.sessions);
    expect(report.reviewLessons).toEqual([]);
    expect(report.evidence.reduce((n, r) => n + r.count, 0)).toBe(5);
    expect(combined.sessions[1].items.every(i => i.modeledFirst === false)).toBe(true);
  });

  it('reopens the third extra problem from its two-digit ID without exposing the reserved review', () => {
    const u = ui('make-ten', true);
    u.model();
    u.type('14'); u.press('Try one independently');
    u.type('16'); u.press('Continue');
    u.type('12'); u.press('Continue');
    u.press('Try three new problems');
    u.type('13'); u.press('Continue');
    u.type('16'); u.press('Continue');
    u.type('14'); u.press('2');
    u.type('12'); u.press('Continue');
    u.type('13'); u.press('Return to the check');
    u.type('12'); u.press('Continue');
    u.press('Save results CSV');
    const parsed = reader.readCsv(u.saved());
    const [lesson] = reader.mathTeachingReport(parsed.sessions).reviewLessons;
    expect(lesson.problems).toMatchObject([
      { slot: 10, number: 'Practice 3', response: 'First response 14 · Last response 12' }
    ]);
    const teacher = ui(lesson.id, false, false, lesson.problems[0].slot);
    expect(teacher.d.getElementById('mr-question').textContent).toContain('8 stickers');
    expect(teacher.d.getElementById('mr-model').open).toBe(false);
    const invalid = ui(lesson.id, false, false, '11');
    expect(invalid.d.getElementById('mr-reteach').hidden).toBe(true);
  });

  it('starts review-only files with no worked solution and returns a missed problem after the two new ones', () => {
    const u = ui('enough-space', true, true);
    expect(u.d.querySelector('#mr-board h2').textContent).toContain('13 riders');
    expect(u.d.querySelector('.mr-art, .mr-answer')).toBeNull();
    u.type('4');
    expect(u.d.querySelector('.mr-coach').textContent).toContain('without space');
    u.press('Room for everyone or everything');
    u.type('5'); u.press('Continue');
    u.type('3'); u.press('Continue');
    u.type('4'); u.press('Continue');
    expect(u.d.querySelector('#mr-board h2').textContent).toContain('13 riders');
    u.type('5'); u.press('Continue');
    u.press('Save results CSV');
    const readBack = reader.readCsv(u.saved());
    expect(readBack.sessions[0].items[0]).toMatchObject({ firstTry: false, tries: 2, responses: ['4', '5'] });
    expect(reader.mathTeachingReport(readBack.sessions).reviewLessons[0].problems).toMatchObject([
      { slot: 5, response: 'First response 4 · Last response 5' }
    ]);
  });

  it('opens the missed example with its solution covered and can switch to another lesson or a review-only file', () => {
    const u = ui('enough-space', false, false, 5);
    expect(u.d.getElementById('mr-question').textContent).toContain('13 riders');
    expect(u.d.getElementById('mr-model').open).toBe(false);
    expect(u.d.getElementById('mr-ask').textContent).toBe('What do you need to find?');
    u.d.getElementById('mr-model').open = true;
    u.press('Cover and ask again');
    expect(u.d.getElementById('mr-model').open).toBe(false);
    u.press('Count only complete groups');
    expect(u.d.getElementById('mr-reteach').hidden).toBe(true);
    u.d.getElementById('mr-save-review').click();
    u.press('Save student review');
    expect(verifier.verifyPacket(u.saved()).result).toBe('closed');
    expect(u.saved()).not.toContain('14 beads');
    u.press('Start a fresh review');
    expect(u.d.querySelector('#mr-board h1, #mr-board h2').textContent).toContain('13 beads');
    u.press('Not yet');
    u.press('Cover and try together');
    u.press('Only complete groups');
    u.press('Continue after practicing');
    u.press('Correct independently'); u.press('Correct independently'); u.press('Correct independently');
    expect(u.d.querySelector('.mr-outcomes').textContent).toContain('Corrected');
  });

  it('uses the actual CSV to plan a private reteach, discards old reads and clears the record before projecting', async () => {
    const student = ui('near-doubles', true, true);
    student.type('6');
    student.press('1');
    student.type('7'); student.press('Continue');
    student.type('9'); student.press('Continue');
    student.type('19'); student.press('Continue');
    student.type('7'); student.press('Continue');
    student.d.querySelector('.mr-code').value = 'Demo05';
    student.press('Save results CSV');
    const csv = student.saved();
    const teacher = ui('make-ten', false);
    const el = key => teacher.d.getElementById('mr-' + key);
    // File.text() resolves across the test and JSDOM windows. Let both drain
    // their microtasks before checking the rendered plan or a discarded read.
    const afterRead = () => new Promise(resolve => setTimeout(resolve, 0));
    const upload = async (read, size = 1024) => {
      Object.defineProperty(el('file'), 'files', { configurable: true, value: [{ size, text: read }] });
      el('file').dispatchEvent(new teacher.d.defaultView.Event('change'));
      await afterRead();
    };
    el('return').open = true;
    await upload(async () => csv);
    expect(el('plan').textContent).toContain('First response 6 · Last response 7');
    expect(el('plan').textContent).toContain('a dot without a partner');
    expect(el('return').textContent).not.toContain('Demo05');
    teacher.press('Practice this problem');
    expect(el('return').open).toBe(false);
    expect(el('plan').children).toHaveLength(0);
    expect(el('return-status').textContent).toBe('');
    expect(el('question').textContent).toBe('What is 3 + 4?');
    expect(el('model').open).toBe(false);
    el('return').open = true;
    await upload(async () => 'not a result');
    expect(el('return-status').textContent).toContain('complete CSV');
    await upload(async () => csv, 3000000);
    expect(el('return-status').textContent).toContain('2 MB');
    let finish;
    await upload(() => new Promise(resolve => { finish = resolve; }));
    teacher.press('Clear results');
    finish(csv);
    await afterRead();
    expect(el('plan').children).toHaveLength(0);
    expect(el('return-status').textContent).toBe('');
  });

  it('caps uploaded file sizes in lesson block, district setup, and RTI pickers before reading', () => {
    const lb = read('packets_lesson_block.js');
    expect(lb).toContain('if (f.size > 2 * 1024 * 1024) {\n          $(\'lb-setup-status\').textContent = \'That roster file is over 2 MB.');
    expect(lb).toContain('if (f.size > 5 * 1024 * 1024) {\n          $(\'lb-setup-status\').textContent = \'That firm-up backup is over 5 MB.');
    expect(lb).toContain('if (f.size > 2 * 1024 * 1024) {\n        $(\'lb-setup-status\').textContent = \'That plan file is over 2 MB.');

    const ds = read('packets_district_setup.js');
    expect(ds).toContain('!fileWithinLimit(f, 5 * 1024 * 1024)) {\n          if ($(\'ds-multi-status\')) $(\'ds-multi-status\').textContent = \'That roster JSON file is over 5 MB.');
    expect(ds).toContain('!fileWithinLimit(f, 2 * 1024 * 1024)) {\n          if ($(\'ds-load-status\')) $(\'ds-load-status\').textContent = \'That config JSON file is over 2 MB.');
    expect(ds).toContain('!fileWithinLimit(f, 10 * 1024 * 1024)) {\n          $(\'ds-out-status\').textContent = \'That manifest file is over 10 MB.');
    expect(ds).toContain('!fileWithinLimit(f, 10 * 1024 * 1024)) {\n          $(\'ds-out-status\').textContent = \'That checksum file is over 10 MB.');

    const rti = read('packets-rti.js');
    expect(rti).toContain('if (files.length > 500 || files.some(f => !fileWithinLimit(f, 16777216)) ||');
    expect(rti).toContain('Each file must be at most 16 MiB.');
    expect(rti).not.toContain('($(\'pick-file\').multiple && files.some(f => f.size > 16777216))');
  });

  it('caps remaining Packets reopen, JSON, roster, connection, and quiz-bank file reads before reading', () => {
    expect(read('packets-aac.js')).toContain('That board file is over 10 MB.');
    expect(read('packets-cat.js')).toContain('That file is over 10 MB. Choose a smaller activity HTML file.');
    expect(read('packets-class.js')).toContain('That connection file is over 1 MB. Choose a Mailbox connection JSON file.');
    const comp = read('packets-compile.js');
    expect(comp).toContain('That JSON file is over 10 MB. Choose a smaller activity JSON file.');
    expect(comp).toContain('That packet file is over 10 MB. Choose a smaller compiled packet HTML file.');
    expect(read('packets-sound-check.js')).toContain('That file is over 10 MB. Choose a smaller sound-check HTML file.');
    expect(read('packets_family_note.js')).toContain('if (typeof f.size === \'number\' && f.size > 2 * 1024 * 1024)');
    const mlt = read('packets_mailbox_lite_turnin.js');
    expect(mlt).toContain('if (typeof f.size === \'number\' && f.size > 16 * 1024 * 1024) continue;');
    expect(mlt).toContain('That connection file is over 1 MB. Choose a Mailbox Lite connection JSON file.');
    const qe = read('packets_quiz_export.js');
    expect(qe).toContain('That quiz bank file is over 2 MB.');
    expect(qe).toContain('That HTML packet file is over 10 MB.');
    expect(qe).toContain('That draft JSON file is over 2 MB.');
    expect(qe).toContain('That roster JSON file is over 2 MB.');
  });

  it('adds prefers-contrast, prefers-reduced-motion, RTL logical styles, and print-hidden read-aloud/language controls', () => {
    const css = read('packets-math-routines.css');
    expect(css).toContain('@media (prefers-contrast: more)');
    expect(css).toContain('@media (prefers-reduced-motion: reduce)');
    expect(css).toContain('@media (forced-colors:active)');
    expect(css).toContain('border-inline-start');
    expect(css).toMatch(/@media print \{[^}]*\.mr-listen-bar[^}]*\.mr-lang-bar/);
    const html = read('packets-math-routines.html');
    expect(html).toContain('id="mr-home-lang"');
    expect(html).toContain('id="mr-listen-status"');
  });

  it('supports offline localService-only Read-Aloud with graceful fallback, aria-pressed, and pagehide cancel', () => {
    // 1. Unavailable speechSynthesis: with Wave 4 Vertex AI Kore MP3 clips embedded, Listen stays available
    //    for on-device MP3 playback; without embedded clips it hides the button gracefully.
    // 2026-12-25 Wave 4/5: packets_read_aloud_math_routines.js now ships 891/891 recorded MP3 clips.
    const noSpeech = ui('make-ten', true, 'focus');
    const hasEmbeddedMp3 = api.studentFile('make-ten', 'focus').includes('data:audio/mpeg;base64,');
    expect(noSpeech.d.querySelector('.mr-listen-bar').hidden).toBe(!hasEmbeddedMp3);

    // 2. Remote-only voices keep Listen disabled and never call speak()
    const remoteHtml = api.studentFile('make-ten', 'focus');
    const spoken = [];
    let cancelled = 0;
    const remoteWin = new JSDOM(remoteHtml, {
      url: 'https://packets.test/packets-math-routines.html',
      runScripts: 'dangerously',
      beforeParse(view) {
        view.TextEncoder = TextEncoder;
        view.scrollTo = () => {};
        view.HTMLElement.prototype.scrollIntoView = () => {};
        view.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
        view.speechSynthesis = {
          getVoices: () => [{ lang: 'en-US', localService: false, default: true }],
          speak: u => spoken.push(u.text),
          cancel: () => { cancelled++; },
          addEventListener: () => {}
        };
      }
    }).window;
    open.push(remoteWin);
    const remoteBtn = remoteWin.document.querySelector('.mr-listen-btn');
    expect(remoteBtn.disabled).toBe(true);
    expect(remoteWin.document.querySelector('.mr-listen-note').hidden).toBe(false);
    remoteBtn.click();
    expect(spoken).toHaveLength(0);

    // 3. Local voice enables Listen/Stop toggle, reads prompt & step & explanation invitation, and cancels on pagehide
    const localUtterances = [];
    let lastUtterance = null;
    let localCancels = 0;
    const liveHtml = read('packets-math-routines.html');
    const liveWin = new JSDOM(liveHtml, {
      url: 'https://packets.test/packets-math-routines.html#routine=make-ten',
      runScripts: 'outside-only',
      beforeParse(view) {
        view.TextEncoder = TextEncoder;
        view.scrollTo = () => {};
        view.HTMLElement.prototype.scrollIntoView = () => {};
        view.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; lastUtterance = this; } };
        view.speechSynthesis = {
          getVoices: () => [{ lang: 'en-US', localService: true, default: true }],
          speak: u => localUtterances.push(u),
          cancel: () => { localCancels++; },
          addEventListener: () => {}
        };
      }
    }).window;
    open.push(liveWin);
    for (const s of liveWin.document.querySelectorAll('script[src]')) liveWin.eval(read(s.getAttribute('src')));
    const previewBtn = liveWin.document.querySelector('#mr-preview-listen .mr-listen-btn');
    expect(previewBtn.disabled).toBe(false);
    expect(previewBtn.getAttribute('aria-pressed')).toBe('false');
    previewBtn.click();
    expect(localUtterances).toHaveLength(1);
    expect(previewBtn.textContent).toBe('Stop');
    expect(previewBtn.getAttribute('aria-pressed')).toBe('true');
    expect(liveWin.document.getElementById('mr-listen-status').textContent).toContain('Reading aloud');
    previewBtn.click();
    expect(previewBtn.textContent).toBe('Listen');
    expect(previewBtn.getAttribute('aria-pressed')).toBe('false');
    const cancelsBeforeHide = localCancels;
    previewBtn.click();
    liveWin.dispatchEvent(new liveWin.Event('pagehide'));
    expect(localCancels).toBeGreaterThan(cancelsBeforeHide);
    expect(previewBtn.getAttribute('aria-pressed')).toBe('false');
    // Check onend resets state cleanly
    previewBtn.click();
    lastUtterance.onend();
    expect(previewBtn.textContent).toBe('Listen');
    expect(previewBtn.getAttribute('aria-pressed')).toBe('false');
    // Standalone student step practice reads worked step & explanation invitation without learner responses
    const stuHtml = api.studentFile('make-ten', 'focus');
    const stuSpoken = [];
    const stuWin = new JSDOM(stuHtml, {
      url: 'https://packets.test/packets-math-routines.html',
      runScripts: 'dangerously',
      beforeParse(view) {
        view.TextEncoder = TextEncoder;
        view.scrollTo = () => {};
        view.HTMLElement.prototype.scrollIntoView = () => {};
        view.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
        view.speechSynthesis = {
          getVoices: () => [{ lang: 'en-US', localService: true, default: true }],
          speak: u => stuSpoken.push(u.text),
          cancel: () => {},
          addEventListener: () => {}
        };
      }
    }).window;
    open.push(stuWin);
    const stuListen = stuWin.document.querySelector('#mr-board .mr-listen-btn');
    expect(stuListen).toBeTruthy();
    stuListen.click();
    expect(stuSpoken[0]).toMatch(/^A\. /);
    expect(stuSpoken[0]).not.toContain('Test07');
    // Step transitions A -> B -> Finish cancel active speech and never leave aria-pressed="true"
    const stepCancelWin = new JSDOM(api.studentFile('make-ten', 'focus'), {
      url: 'https://packets.test/packets-math-routines.html',
      runScripts: 'dangerously',
      beforeParse(view) {
        view.TextEncoder = TextEncoder;
        view.scrollTo = () => {};
        view.HTMLElement.prototype.scrollIntoView = () => {};
        view.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
        view.__c = 0;
        view.speechSynthesis = {
          getVoices: () => [{ lang: 'en-US', localService: true, default: true }],
          speak: () => {},
          cancel: () => { view.__c++; },
          addEventListener: () => {}
        };
      }
    }).window;
    open.push(stepCancelWin);
    const clickText = t => Array.from(stepCancelWin.document.querySelectorAll('button')).find(b => b.textContent === t && !b.closest('[hidden]')).click();
    let lb = stepCancelWin.document.querySelector('#mr-board .mr-listen-btn');
    lb.click();
    expect(lb.getAttribute('aria-pressed')).toBe('true');
    const c0 = stepCancelWin.__c;
    clickText('Show step A');
    expect(stepCancelWin.__c).toBeGreaterThan(c0);
    expect(stepCancelWin.document.querySelector('#mr-board .mr-listen-btn').getAttribute('aria-pressed')).toBe('false');
    stepCancelWin.document.querySelector('#mr-board .mr-listen-btn').click();
    const c1 = stepCancelWin.__c;
    clickText('Go to step B');
    expect(stepCancelWin.__c).toBeGreaterThan(c1);
    expect(stepCancelWin.document.querySelector('#mr-board .mr-listen-btn').getAttribute('aria-pressed')).toBe('false');
    stepCancelWin.document.querySelector('#mr-board .mr-listen-btn').click();
    const c2 = stepCancelWin.__c;
    clickText('Build a model');
    expect(stepCancelWin.__c).toBeGreaterThan(c2);
    clickText('Back to this step');
    clickText('Show step B');
    stepCancelWin.document.querySelector('#mr-board .mr-listen-btn').click();
    const c3 = stepCancelWin.__c;
    clickText('Finish the example');
    expect(stepCancelWin.__c).toBeGreaterThan(c3);
    expect(stepCancelWin.document.querySelector('#mr-board .mr-listen-btn').getAttribute('aria-pressed')).toBe('false');
  });

  it('supports optional zero-network homeLang glossaries and family notes (including RTL Arabic) without leaking learner data', () => {
    // None default leaves printable sheets clean
    expect(api.printFile('make-ten', false, 'extra')).not.toContain('class="mr-lang-print"');
    expect(api.langGlossary('make-ten', '__proto__')).toBeNull();
    // All 20 lessons produce glossary entries across all 6 bundled languages
    for (const code of Object.keys(api.homeLangs)) {
      for (const r of bank.routines) {
        const g = api.langGlossary(r.id, code);
        expect(g.terms.length, r.id + ':' + code).toBeGreaterThanOrEqual(4);
      }
    }
    // Live selector updates preview box & RTL dir for Arabic
    const u = ui('fraction-to-percent', false);
    const sel = u.d.getElementById('mr-home-lang');
    expect(sel.value).toBe('');
    expect(u.d.getElementById('mr-lang-box').hidden).toBe(true);
    sel.value = 'es';
    sel.dispatchEvent(new u.d.defaultView.Event('change'));
    expect(u.d.querySelector('#mr-lang-box .mr-lang-box').getAttribute('lang')).toBe('es');
    expect(u.d.querySelector('#mr-lang-box').textContent).toContain('porcentaje');
    sel.value = 'ar';
    sel.dispatchEvent(new u.d.defaultView.Event('change'));
    const arBox = u.d.querySelector('#mr-lang-box .mr-lang-box');
    expect(arBox.getAttribute('dir')).toBe('rtl');
    expect(arBox.getAttribute('lang')).toBe('ar');
    // Printable Extra Practice sheets (standard & large) include family note & key terms with zero scripts/codes
    const esExtra = api.printFile('make-ten', false, 'extra', false, 'es');
    expect(esExtra).toContain('class="mr-lang-print"');
    expect(esExtra).toContain('Nota para la familia');
    expect(esExtra).toContain('decenas');
    expect(esExtra).not.toMatch(/<script|Listen for|First try|If you hear|Test07/);
    const arLarge = api.largeFile('equivalent-fractions', '1', false, 'extra', 'ar');
    expect(arLarge).toContain('dir="rtl"');
    expect(arLarge).toContain('كسر');
    expect(arLarge).not.toMatch(/<script|Listen for|First try|If you hear/);
    // Standalone files with homeLang verify cleanly as closed with matching script SHA-256
    const esStudent = api.studentFile('make-ten', false, 0, 'es');
    const esReport = verifier.verifyPacket(esStudent);
    expect(esReport.result).toBe('closed');
    expect(esReport.script.verdict).toBe('agree');
    expect(esReport.counts.notExpected).toBe(0);
    expect(esReport.counts.look).toBe(0);
    expect(esReport.about.homeLanguages).toEqual(['es']);
    const arMix = api.mixStudentFile(api.mixes[5].ids, 'A', 'ar');
    const arReport = verifier.verifyPacket(arMix);
    expect(arReport.result).toBe('closed');
    expect(arReport.script.verdict).toBe('agree');
    expect(arReport.about.homeLanguages).toEqual(['ar']);
  });

  it('Rev 50: adds Print huddle plan + CSV export, mixFile homeLang, #lang= hash persistence, es/ar cues, and Alt+L shortcut with opt-out', async () => {
    // 1. es & ar step-cue/prompt templates with matching dir & speech hints
    const esMix = api.mixFile(api.mixes[0].ids, 'A', 'paper', false, false, 'es');
    expect(esMix).toContain('Frases de apoyo');
    expect(esMix).toContain('Paso A:');
    expect(esMix).toContain('Alt+L');
    expect(esMix).not.toMatch(/<script|Listen for|First try|If you hear/);
    const arMix = api.mixFile(api.mixes[0].ids, 'A', 'large', false, false, 'ar');
    expect(arMix).toContain('dir="rtl"');
    expect(arMix).toContain('خطوات مساعدة');
    expect(arMix).toContain('الخطوة أ:');
    expect(arMix).not.toMatch(/<script|Listen for|First try|If you hear/);

    // 2. #lang= hash persistence + Alt+L shortcut + opt-out + Stop aria-live announcement
    const liveHtml = read('packets-math-routines.html');
    const spoken = [];
    let cancels = 0;
    const w = new JSDOM(liveHtml, {
      url: 'https://packets.test/packets-math-routines.html#routine=make-ten&lang=ar',
      runScripts: 'outside-only',
      beforeParse(view) {
        view.TextEncoder = TextEncoder;
        view.scrollTo = () => {};
        view.HTMLElement.prototype.scrollIntoView = () => {};
        view.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
        view.speechSynthesis = {
          getVoices: () => [{ lang: 'en-US', localService: true, default: true }],
          speak: u => spoken.push(u.text),
          cancel: () => { cancels++; },
          addEventListener: () => {}
        };
      }
    }).window;
    open.push(w);
    let savedCsv = '';
    w.Blob = class { constructor(parts) { savedCsv = parts.join(''); } };
    w.HTMLAnchorElement.prototype.click = () => {};
    w.URL.createObjectURL = () => 'blob:local';
    w.URL.revokeObjectURL = () => {};
    for (const s of w.document.querySelectorAll('script[src]')) w.eval(read(s.getAttribute('src')));
    const d = w.document;
    expect(d.getElementById('mr-home-lang').value).toBe('ar');
    expect(d.querySelector('#mr-lang-box .mr-lang-box').getAttribute('dir')).toBe('rtl');
    expect(d.querySelector('#mr-lang-box').textContent).toContain('الخطوة أ:');
    d.getElementById('mr-home-lang').value = 'es';
    d.getElementById('mr-home-lang').dispatchEvent(new w.Event('change'));
    expect(w.location.hash).toContain('lang=es');
    expect(w.location.hash).toContain('routine=make-ten');
    // Alt+L toggles read-aloud, stops with polite status, ignores input focus, and honors opt-out
    const altL = target => {
      const ev = new w.KeyboardEvent('keydown', { key: 'l', altKey: true, bubbles: true, cancelable: true });
      target.dispatchEvent(ev);
    };
    altL(d.getElementById('mr-find'));
    expect(spoken).toHaveLength(0);
    altL(d.body);
    expect(spoken).toHaveLength(1);
    altL(d.body);
    expect(cancels).toBeGreaterThan(0);
    expect(d.getElementById('mr-listen-status').textContent).toContain('Stopped reading aloud');
    d.getElementById('mr-alt-l').checked = false;
    altL(d.body);
    expect(spoken).toHaveLength(1);

    // 3. #mr-plan Print huddle plan + CSV export (code names only, formula-injection safe, clears on collapse)
    const r = bank.routines[5];
    const stu = ui(r.id, true, false);
    stu.model();
    stu.type(r.items[1].answer);
    stu.press('Try one independently');
    stu.type(r.items[2].answer);
    stu.press('Continue');
    stu.type(r.items[3].answer);
    stu.press('Continue');
    stu.results();
    const csv = stu.saved();
    let printed = '';
    w.print = () => {
      w.dispatchEvent(new w.Event('beforeprint'));
      printed = d.getElementById('mr-printout').innerHTML;
      w.dispatchEvent(new w.Event('afterprint'));
    };
    const ret = d.getElementById('mr-return');
    ret.open = true;
    const files = [{ size: csv.length, text: async () => csv }];
    Object.defineProperty(d.getElementById('mr-file'), 'files', { configurable: true, value: files });
    d.getElementById('mr-file').dispatchEvent(new w.Event('change'));
    await new Promise(resolve => setTimeout(resolve, 0));
    const printBtn = Array.from(d.querySelectorAll('#mr-plan button')).find(b => b.textContent === 'Print huddle plan');
    const csvBtn = Array.from(d.querySelectorAll('#mr-plan button')).find(b => b.textContent === 'Save huddle plan CSV');
    expect(printBtn).toBeTruthy();
    expect(csvBtn).toBeTruthy();
    printBtn.click();
    expect(printed).toContain('mr-huddle-plan');
    expect(printed).toContain('Test07');
    expect(printed).toContain('code names only');
    expect(printed).not.toMatch(/<script/i);
    csvBtn.click();
    expect(savedCsv).toContain('packet_title,learner_code,skill_id,skill_title,status,step_help,problem_slot');
    expect(savedCsv).toContain('"Test07"');
    // Collapsing #mr-return clears plan & huddle snapshot
    ret.open = false;
    ret.dispatchEvent(new w.Event('toggle'));
    expect(d.getElementById('mr-plan').children).toHaveLength(0);
    printed = '';
    printBtn.click();
    expect(printed).toContain('Open a returned CSV first');
  });

  it('Rev 51: gives all 6 homeLang packs cues/speechHint/voiceLang parity plus Copy family note and Copy huddle summary with focus preservation', async () => {
    // 1. All 6 languages carry complete cues, speechHint, voiceLang, and accurate dir
    const expectedDirs = { es: 'ltr', pt: 'ltr', fr: 'ltr', ar: 'rtl', vi: 'ltr', zh: 'ltr' };
    for (const [code, dir] of Object.entries(expectedDirs)) {
      const pack = api.homeLangs[code];
      expect(pack, code).toBeTruthy();
      expect(pack.dir, code).toBe(dir);
      expect(pack.voiceLang, code).toBe(code);
      expect(pack.cuesHeading, code).toBeTruthy();
      for (const k of ['promptCue', 'stepA', 'stepB', 'finishCue', 'speechHint']) {
        expect(pack.cues && pack.cues[k], code + '.' + k).toBeTruthy();
      }
      const printable = api.printFile('make-ten', false, 'extra', false, code);
      expect(printable, code).toContain('class="mr-lang-cues"');
      expect(printable, code).toContain(pack.cues.stepA);
      expect(printable, code).toContain(pack.cues.speechHint);
      expect(printable, code).not.toMatch(/<script|Copy family note/i);
    }

    // 2. Live Copy family note (uses AlloPacketStudioHelpers.copyTextSafe, preserves focus, PII-free)
    const liveHtml = read('packets-math-routines.html');
    const copied = [];
    const w = new JSDOM(liveHtml, {
      url: 'https://packets.test/packets-math-routines.html#routine=make-ten&lang=fr',
      runScripts: 'outside-only',
      beforeParse(view) {
        view.TextEncoder = TextEncoder;
        view.scrollTo = () => {};
        view.HTMLElement.prototype.scrollIntoView = () => {};
        Object.defineProperty(view.navigator, 'clipboard', {
          configurable: true,
          value: { writeText: async (text) => { copied.push(text); } }
        });
      }
    }).window;
    open.push(w);
    for (const s of w.document.querySelectorAll('script[src]')) w.eval(read(s.getAttribute('src')));
    const d = w.document;
    const copyNoteBtn = d.querySelector('#mr-lang-box .mr-copy-note');
    expect(copyNoteBtn).toBeTruthy();
    copyNoteBtn.focus();
    copyNoteBtn.click();
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(copied[0]).toContain('Étape A');
    expect(copied[0]).toContain('Mots clés (Français)');
    expect(copied[0]).not.toMatch(/Test07|Sample77/);
    expect(d.activeElement).toBe(copyNoteBtn);
    expect(d.querySelector('#mr-lang-box .mr-copy-status').textContent).toContain('Copied family note');

    // 3. Copy huddle summary (code names only, preserves focus, clears on collapse)
    const r = bank.routines[5];
    const stu = ui(r.id, true, false);
    stu.model();
    stu.type(r.items[1].answer);
    stu.press('Try one independently');
    stu.type(r.items[2].answer);
    stu.press('Continue');
    stu.type(r.items[3].answer);
    stu.press('Continue');
    stu.results();
    const csv = stu.saved();
    const ret = d.getElementById('mr-return');
    ret.open = true;
    Object.defineProperty(d.getElementById('mr-file'), 'files', { configurable: true, value: [{ size: csv.length, text: async () => csv }] });
    d.getElementById('mr-file').dispatchEvent(new w.Event('change'));
    await new Promise(resolve => setTimeout(resolve, 0));
    const huddleCopyBtn = Array.from(d.querySelectorAll('#mr-plan button')).find(b => b.textContent === 'Copy huddle summary');
    expect(huddleCopyBtn).toBeTruthy();
    huddleCopyBtn.focus();
    huddleCopyBtn.click();
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(copied[1]).toContain('code names only');
    expect(copied[1]).toContain('Test07');
    expect(d.activeElement).toBe(huddleCopyBtn);
    expect(d.getElementById('mr-return-status').textContent).toContain('Copied huddle summary');
    ret.open = false;
    ret.dispatchEvent(new w.Event('toggle'));
    expect(d.getElementById('mr-plan').children).toHaveLength(0);
    expect(d.getElementById('mr-return-status').textContent).toBe('');
  });

  it('Hardening pass: hashchange sync, matPage escaping, rehearse focus restore, DI audio CSV neutralization + revoke, and voice meanings reviver', async () => {
    // 1. hashchange updates #mr-home-lang, RTL dir, and lesson selection dynamically
    const w = new JSDOM(read('packets-math-routines.html'), {
      url: 'https://packets.test/packets-math-routines.html#routine=make-ten&lang=es',
      runScripts: 'outside-only',
      beforeParse(view) { view.TextEncoder = TextEncoder; view.scrollTo = () => {}; view.HTMLElement.prototype.scrollIntoView = () => {}; }
    }).window;
    open.push(w);
    for (const s of w.document.querySelectorAll('script[src]')) w.eval(read(s.getAttribute('src')));
    expect(w.document.getElementById('mr-home-lang').value).toBe('es');
    w.location.hash = '#routine=equivalent-fractions&lang=ar';
    w.dispatchEvent(new w.Event('hashchange'));
    expect(w.document.getElementById('mr-home-lang').value).toBe('ar');
    expect(w.document.querySelector('#mr-lang-box .mr-lang-box').getAttribute('dir')).toBe('rtl');
    expect(w.document.getElementById('mr-choice').textContent).toContain('Rename');

    // 2. matPage & matArt escape full HTML attrs & add focusable="false"
    const models = require('../packets_math_models.js')();
    const xssMat = models.matPage({
      lessonId: 'math-five-frame', number: 1, title: 'Test "<script>&\'',
      blocks: [{ items: [{ build: { kind: 'frame', pattern: '10100' } }] }]
    });
    expect(xssMat).toContain('Test &quot;&lt;script&gt;&amp;&#39;');
    expect(xssMat).toContain('focusable="false"');

    // 3. rehearse modal sets role/aria-modal and restores focus on close (fallback non-showModal path)
    const mi = require('../packets_math_instruction.js');
    const mw = new JSDOM('<button id="trig">Open</button><button id="nl-fix-continue"></button><div id="nl-coach"></div>', { url: 'https://packets.test/' }).window;
    open.push(mw);
    const md = mw.document;
    const session = mi.createModelSession([{ id: 'x', a: 3, b: 4, op: 'add', expr: '3 + 4' }], { learner: 'A' }, {
      model: 'model', guided: 'guided', check: 'check', parseLearners: () => ['A']
    });
    session.advancePhase(); session.advancePhase(); session.mark(false);
    mi.renderSupport(md, 'nl', session, () => {}, () => {});
    const cue = md.querySelector('#nl-coach p[role="status"]');
    expect(cue.getAttribute('aria-live')).toBe('polite');
    const retryBtn = Array.from(md.querySelectorAll('#nl-coach button')).find(b => b.textContent === 'Cover and try together');
    retryBtn.focus();
    retryBtn.click();
    const dlg = md.querySelector('dialog.math-retry');
    expect(dlg.getAttribute('role')).toBe('dialog');
    expect(dlg.getAttribute('aria-modal')).toBe('true');
    dlg.dispatchEvent(new mw.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(md.querySelector('dialog.math-retry')).toBeNull();
    expect(md.activeElement).toBe(retryBtn);

    // 4. packets_di_audio_refresher standalone CSV export emits valid JS, neutralizes formulas, and revokes blob URLs
    const refresherApi = require('../packets_di_audio_refresher.js');
    const outHtml = refresherApi.buildStudentChainRefresherHtml({ title: '=HYPERLINK("x")', steps: [{ word: 'cat', change: 'Start' }, { word: 'hat', change: 'c -> h' }], includeModel: true });
    const inlineScript = outHtml.match(/<script>([\s\S]*?)<\/script>/)[1];
    expect(() => new Function(inlineScript)).not.toThrow();
    expect(inlineScript).toContain('URL.revokeObjectURL(url)');
    expect(inlineScript).toContain('/^[\\s\\uFEFF]*[=+\\-@|]/.test(s)');

    // 5. packets_voice_meanings.js revives untrusted JSON hash input cleanly
    const vmSrc = read('packets_voice_meanings.js');
    expect(vmSrc).toContain("k === '__proto__' || k === 'constructor' || k === 'prototype'");
    const vbSrc = read('packets_vocab_bank_en.js');
    expect(vbSrc).toContain("k === '__proto__' || k === 'constructor' || k === 'prototype'");
  });

  it('Round 2 hardening: all 20 lessons SVGs have focusable=false + role=img + aria-label, offerStepPractice restores __mrLesson, quiz_export revives snapEl JSON, and open-sw checks origin', () => {
    const routinesBank = require('../packets_math_routines.js');
    expect(routinesBank.routines).toHaveLength(23);
    let checked = 0;
    for (const r of routinesBank.routines) {
      const items = [].concat(r.items || [], r.review || [], r.extra || [], (r.compare && r.compare.items) || [], r.rounds || []);
      for (const it of items) {
        for (const stage of ['question', 'hint', 'working', 'model']) {
          const svg = routinesBank.visual(it, stage);
          if (!svg) continue;
          checked++;
          const tag = svg.match(/<svg\b[^>]*>/i)[0];
          expect(tag).toContain('role="img"');
          expect(tag).toMatch(/aria-label="[^"]+"/);
          expect(tag).toContain('focusable="false"');
        }
      }
    }
    expect(checked).toBe(2116);

    const mrSrc = read('packets-math-routines.js');
    expect(mrSrc).toContain('var prevLesson = panel.__mrLesson;');
    expect(mrSrc).toContain('panel.__mrLesson = prevLesson;');

    const qzSrc = read('packets_quiz_export.js');
    expect(qzSrc).toContain('var safeRev=function(k,v){return(k==="__proto__"||k==="constructor"||k==="prototype")?undefined:v;};');
    expect(qzSrc).toContain('JSON.parse(snapEl.textContent||"{}",safeRev)');
    expect(qzSrc).toContain('stored=snap&&snap.items&&snap.items[storeKey]');
    expect(qzSrc).toContain('typeof stored==="string"&&stored?JSON.parse(stored,safeRev):null');

    const swSrc = read('packets-open-sw.js');
    expect(swSrc).toContain('event.origin !== sw.location.origin');
  });
});
