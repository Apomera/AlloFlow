import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';

const require = createRequire(import.meta.url);
const { routines, visual } = require('../packets_math_routines.js');
const all = routines.flatMap(r => r.items.concat(r.review, r.extra));
const byId = id => routines.find(r => r.id === id).items;
const answers = id => byId(id).map(i => i.answer);
const draw = (item, stage) => new DOMParser().parseFromString(visual(item, stage), 'image/svg+xml').documentElement;

describe('Packets short math lessons', () => {
  it('loads as a standalone classic script and provides distinct examples for all seven areas', () => {
    const browser = {};
    const source = readFileSync(require.resolve('../packets_math_routines.js'), 'utf8');
    new Function('window', 'module', source)(browser, undefined);
    expect(browser.AlloPacketMathRoutines.routines).toEqual(routines);
    expect(new Set(routines.map(r => r.category)).size).toBe(7);
    expect(new Set(all.map(i => i.id)).size).toBe(all.length);
    for (const routine of routines) {
      expect(new Set(routine.items.map(i => i.prompt)).size).toBeGreaterThanOrEqual(4);
      expect(routine.title && routine.goal).toBeTruthy();
      for (const i of routine.items.concat(routine.review, routine.extra)) {
        expect(i.steps).toHaveLength(3);
        expect([i.answer, ...i.steps, i.hint, i.misconception, i.correction, i.explanation]
          .every(s => typeof s === 'string' && s.trim())).toBe(true);
      }
    }
  });

  it('checks the prerequisites and units on real-world applications', () => {
    const warmups = [2, 5, 4 + 1, 4, 4 + 4, 10 - 6, 12 - 10, 6 / 2, 6 / 2, 2 * 3, 5 - 4,
      2 * 2, 6, 6 / 2, 10 * 10, 4, 100 / 25, 8 + 7, 3 * 5, 10 - 4, 2 * 3 + 1, 8, 7];
    expect(routines.map(r => r.warmup.answer)).toEqual(warmups.map(String));
    expect(new Set(routines.map(r => r.explain.question)).size).toBe(routines.length);
    for (const r of routines) {
      expect(r.warmup.prompt && r.warmup.model && r.explain.listen).toBeTruthy();
      if (['equivalent-fractions', 'decimal-to-percent', 'percent-to-decimal', 'fraction-to-percent'].includes(r.id)) continue;
      for (const example of [r.items[3], r.extra[2], r.review[2]]) {
        if (r.id === 'quadratic-area-factor' && !example.build.askConst) {
          expect(example.prompt).toMatch(/coefficient/);
          expect(example.unit).toBe('');
        } else expect(example.unit, example.id).toBeTruthy();
      }
    }
  });

  it('keeps solutions out of questions and hints, including the accessible labels', () => {
    for (const item of all.concat(routines.flatMap(r => r.rounds))) {
      const solution = visual(item, 'model');
      expect(visual(item, 'other')).toBe(visual(item, 'question'));
      for (const stage of ['question', 'hint', 'working']) {
        const image = draw(item, stage);
        expect(image.localName).toBe('svg');
        expect(image.getAttribute('role')).toBe('img');
        expect(image.getAttribute('aria-label')).toBeTruthy();
        expect(visual(item, stage)).not.toBe(solution);
        const visible = [item.hint, item.step.question, ...item.step.choices, item.step.why, item.step.cue, image.getAttribute('aria-label'),
          ...Array.from(image.querySelectorAll('text'), t => t.textContent)].join(' ');
        const exact = new RegExp('(?:^|[^0-9.])' + item.answer.replace('.', '\\.') + '(?![0-9%])');
        // A median is in the list, and a coefficient or intercept can equal
        // the answer. Keep the givens and reject a solved expression or marker.
        if (item.build.kind === 'coordinate') {
          expect(visible).not.toMatch(/intersecting at|(?:^|\s)x\s*=\s*[-0-9]/i);
          expect(image.querySelector('circle')).toBeNull();
        } else if (item.build.kind === 'data_plot') {
          expect(visible).not.toMatch(/(?:median|mean)\s*(?:=|is|:)\s*\d/i);
          expect(image.querySelector('[stroke-dasharray]')).toBeNull();
          expect(image.querySelectorAll('circle')).toHaveLength(item.build.values.length);
        } else if (item.build.kind === 'distributive') {
          expect(visible).not.toMatch(/x²\s*\+|(?:term|coefficient)\s*(?:=|is|:)\s*\d/i);
          expect(image.getAttribute('aria-label')).not.toContain(' showing ');
        } else expect(visible, item.id + ' ' + stage).not.toMatch(exact);
      }
      expect(draw(item, 'model').localName).toBe('svg');
      expect(solution).not.toMatch(/NaN|undefined|Infinity|<script|href=|<foreignObject/);
    }
    expect(visual({ id: '__proto__' }, 'model')).toBe('');
    expect(visual({ id: all[0].id, answer: '<script>' }, 'model')).toBe(visual(all[0], 'model'));
  });

  it('builds two intermediate quantities that lead to the correct whole answer for every strategy', () => {
    for (const item of all.concat(routines.map(r => r.reason.item))) {
      expect(item.work).toHaveLength(2);
      for (const part of item.work) {
        expect(part.answer).toMatch(/^\d+$/);
        expect([part.question, part.cue, part.model, item.finish].every(Boolean)).toBe(true);
        expect(Object.values(part).join(' ')).not.toMatch(/NaN|undefined|Infinity/);
      }
      const [a, b] = item.work.map(p => Number(p.answer));
      const art = draw(item, 'working');
      const labels = Array.from(art.querySelectorAll('text'), t => t.textContent);
      const strategy = item.id.replace(/-(?:reason|\d+)$/, '');
      let expected;
      switch (strategy) {
        case 'five-frame': case 'ten-frame': expected = a + b; break;
        case 'count-on': expected = b + a - 1; break;
        case 'doubles':
          expect(art.querySelectorAll('circle')).toHaveLength(b);
          expect(b + 2).toBe(2 * a);
          expected = b + 2; break;
        case 'near-doubles': expect(2 * a).toBe(b); expected = b + 1; break;
        case 'make-ten': case 'bridge-ten':
          expect(Number(item.step.answer)).toBe(a);
          expected = strategy === 'make-ten' ? 10 + b : 10 - b; break;
        case 'equal-sharing': case 'equal-groups': case 'full-groups': case 'enough-space': {
          const total = art.querySelectorAll('circle').length;
          const loose = art.querySelectorAll('circle[fill="#ffffff"]').length;
          const groups = art.querySelectorAll('rect[fill="#e2f5ee"]').length;
          if (strategy === 'equal-groups') {
            expect(loose).toBe(a);
            expect(a - b).toBe(total - a);
            expected = total / (a - b);
          } else {
            expect(loose).toBe(b);
            expect(total).toBe(a + b);
            if (strategy === 'equal-sharing') {
              expect(groups).toBe(a);
              expected = total / a;
            } else {
              expect(b).toBeLessThan(a / groups);
              expected = groups + Number(strategy === 'enough-space' && b > 0);
            }
          }
          break;
        }
        case 'equivalent-fractions': {
          const [n, d] = labels[0].split('/').map(Number);
          expect(a * n).toBe(b);
          expected = b + '/' + (d * a); break;
        }
        case 'like-denominators': case 'unlike-denominators': {
          const [[n, d], [m, e]] = labels.slice(0, 2).map(s => s.match(/\d+/g).map(Number));
          const unit = strategy === 'like-denominators' ? a : Number(item.step.answer);
          const first = strategy === 'like-denominators' ? n : a;
          expect(first * d).toBe(n * unit);
          expect(b * e).toBe(m * unit);
          expected = (labels[1].includes('−') ? first - b : first + b) + '/' + unit;
          break;
        }
        case 'decimal-to-percent': expected = (10 * a + b) + '%'; break;
        case 'percent-to-decimal': expected = (10 * a + b) / 100; break;
        case 'fraction-to-percent': {
          const groups = art.querySelectorAll('rect[stroke-width="5"]');
          expect(groups.length * a).toBe(100);
          expect(art.querySelectorAll('rect[fill="#9ce1c9"]')).toHaveLength(b);
          for (const rect of groups) expect(Number(rect.getAttribute('width')) * Number(rect.getAttribute('height'))).toBe(a * 400);
          expected = (a * b) + '%'; break;
        }
        case 'combine-and-share': expected = a / b; break;
        case 'groups-then-change': expected = a - b; break;
        case 'missing-start': expected = labels[2].includes('+') ? a - b : a + b; break;
        case 'linear-systems-intersect': {
          const { m, m2, b: left, b2: right } = item.build;
          expect([a, b]).toEqual([m[0] - m2, right - left]);
          expected = b / a;
          expect(m[0] * expected + left).toBe(m2 * expected + right);
          break;
        }
        case 'quadratic-area-factor': {
          const spec = item.build;
          expect([a, b]).toEqual([spec.a + spec.b, spec.a * spec.b]);
          expected = spec.askConst ? b : a;
          break;
        }
        case 'data-center-outlier': {
          const sorted = [...item.build.values].sort((x, y) => x - y);
          const n = sorted.length;
          expect(a).toBe(sorted[0]);
          if (item.build.measure === 'mean') {
            expect(b).toBe(sorted.reduce((sum, v) => sum + v, 0));
            expected = b / n;
          } else {
            expect(b).toBe(sorted[n - 1]);
            expected = (sorted[Math.floor((n - 1) / 2)] + sorted[Math.floor(n / 2)]) / 2;
          }
          break;
        }
        default: throw Error('Add the step check for ' + strategy);
      }
      expect(String(expected), item.id).toBe(item.answer);
    }
  });

  it('lets learners construct every model with the offered moves before seeing an unfinished equation', () => {
    const models = require('../packets_math_models.js')();
    const items = all.concat(routines.flatMap(r => [r.reason.item, ...r.compare.items, ...r.rounds, ...r.practice.items]));
    expect(items).toHaveLength(621);
    for (const item of items) {
      const spec = item.build;
      let state = [], view = models.task(spec, state);
      const demo = models.firstMove(spec);
      expect(demo.explain, item.id).toBeTruthy();
      expect(demo.state, item.id).toBeTruthy();
      expect(view.rows[0].moves.map(m => m.next)).toContainEqual(demo.state);
      expect(models.task(spec, demo.state).readout, item.id).not.toBe(view.readout);
      expect(view.cue, item.id).toBeTruthy();
      expect(view.equation).toBe('');
      function act(row, index, times = 1) {
        for (let i = 0; i < times; i++) {
          const change = view.rows[row].moves[index];
          expect(change.next, item.id + ' ' + change.title).toBeTruthy();
          const previous = change.next.slice();
          state = change.next;
          view = models.task(spec, state);
          expect(state).toEqual(previous);
          expect(view.readout).not.toMatch(/undefined|NaN/);
        }
      }
      let answer;
      switch (spec.kind) {
        case 'frame':
          [...spec.pattern].forEach((bit, i) => { if (bit === '1') act(Math.floor(i / 5), i % 5); });
          answer = state.reduce((a, b) => a + b, 0);
          break;
        case 'pairs':
          act(0, 0, Math.min(spec.top, spec.bottom));
          if (spec.top !== spec.bottom) act(spec.top > spec.bottom ? 1 : 2, 1);
          expect(models.task(spec, state.slice().reverse()).cue).toBe('');
          answer = state[0] + state[1];
          break;
        case 'line': {
          const direction = spec.distance > 0 ? 1 : 0;
          const first = spec.ones ? spec.distance : Math.abs(10 - spec.start);
          act(0, direction, first);
          if (!spec.ones) {
            expect(view.cue).toContain('stop');
            act(0, 2);
            act(0, direction, Math.abs(spec.distance) - first);
          }
          answer = spec.start + state.reduce((a, b) => a + b, 0);
          break;
        }
        case 'groups': {
          const { total, size, mode } = spec;
          if (mode === 'share') act(0, 0, total / size);
          else {
            act(0, 1, Math.floor(total / size));
            if (mode === 'fit' && total % size) {
              expect(view.cue).toContain('space');
              act(0, 0);
              act(state.length, 1, total % size - 1);
            }
          }
          expect(view.rows.reduce((n, row) => n + row.dots, 0)).toBe(total);
          answer = mode === 'share' ? state[0] : state.length;
          break;
        }
        case 'bars':
          spec.bars.forEach(([n, d], i) => act(i, 1, n * spec.parts / d));
          expect(!!view.joined).toBe(spec.bars.length === 2);
          answer = state.reduce((a, b) => spec.subtract ? a - b : a + b) + '/' + spec.parts;
          break;
        case 'grid':
          if (spec.groups) act(0, 1, Number(spec.given.split('/')[0]));
          else {
            act(0, 3, Math.floor(spec.amount / 10));
            act(0, 2, spec.amount % 10);
          }
          expect(view.drawing.match(/<circle /g)).toHaveLength(spec.amount);
          answer = spec.mode === 'percent' ? spec.amount / 100 : spec.amount + '%';
          break;
        case 'story': {
          act(0, spec.skip); act(1, spec.last);
          act(2, spec.share ? 0 : 2); act(3, spec.share ? 3 : 1);
          const [a, b, c] = spec.values;
          expect(parseInt(spec.clues[spec.last], 10)).toBe(c);
          expect(spec.clues.filter((_, i) => i !== spec.skip && i !== spec.last).map(s => parseInt(s, 10))).toEqual([a, b]);
          answer = spec.share ? (a + b) / c : a * b - c;
          break;
        }
        case 'reverse':
          act(0, spec.changes[1] > 0 ? 3 : 2);
          act(1, spec.changes[0] > 0 ? 1 : 0);
          answer = spec.end - spec.changes[1] - spec.changes[0];
          break;
        case 'coordinate':
          answer = (spec.b2 - spec.b) / (spec.m[0] - spec.m2);
          expect(view.guide).not.toContain('(' + answer + ',');
          act(0, 1, answer);
          expect(view.equation).toContain('x = ?');
          break;
        case 'distributive': {
          const term = n => (n === 1 ? '' : n) + 'x';
          const boxes = ['x²', term(spec.b), term(spec.a), String(spec.a * spec.b)];
          boxes.forEach((value, row) => act(row, view.rows[row].moves.findIndex(move => move.title === value)));
          answer = spec.askConst ? spec.a * spec.b : spec.a + spec.b;
          expect(view.equation).toContain(spec.askConst ? 'constant term' : '?x');
          break;
        }
        case 'data_plot': {
          const sorted = [...spec.values].sort((x, y) => x - y);
          const n = sorted.length;
          const total = sorted.reduce((sum, v) => sum + v, 0);
          const mid = (sorted[Math.floor((n - 1) / 2)] + sorted[Math.floor(n / 2)]) / 2;
          const mean = spec.measure === 'mean';
          act(0, 1);
          act(1, view.rows[1].moves.findIndex(move => Number(move.title) === (mean ? total : mid)));
          answer = mean ? total / n : mid;
          expect(view.equation).toContain(mean ? '÷' : 'Median');
          break;
        }
        default: throw Error(item.id);
      }
      expect(view.cue, item.id).toBe('');
      expect(view.talk).toBeTruthy();
      expect(view.equation).toMatch(/^[^?]+\?[^?]*$|^\?[^?]+$/);
      expect(view.equation).not.toMatch(/NaN|undefined|Infinity/);
      expect(String(answer), item.id).toBe(item.answer);
    }
  });

  it('checks mathematical constraints and accepts different efficient packing arrangements', () => {
    const models = require('../packets_math_models.js')();
    const check = (id, state) => models.task(byId(id)[0].build, state);
    expect(check('equal-sharing', [5, 4, 3]).cue).toContain('largest');
    expect(check('equal-sharing', [3, 3, 3]).cue).toContain('pile');
    expect(check('full-groups', [4, 4, 4, 2]).cue).toContain('short group');
    expect(check('full-groups', [4, 4, 4]).equation).toBe('? × 4 + 2 = 14');
    expect(check('enough-space', [5, 5, 5]).cue).toContain('space');
    expect(check('enough-space', [5, 5, 5, 3]).cue).toBe('');
    expect(check('enough-space', [5, 4, 4, 5]).cue).toBe('');
    expect(check('enough-space', [6, 4, 4, 4]).cue).toContain('limit');
    expect(check('enough-space', [4, 4, 4, 3, 3]).cue).toContain('smallest');
    expect(check('make-ten', [3, 2]).cue).toContain('stop');
    expect(check('bridge-ten', [-3, 2]).cue).toContain('left');
    expect(check('unlike-denominators', [1, 1]).cue).toContain('too short');
    expect(check('unlike-denominators', [2, 2]).cue).toContain('too long');
    expect(check('missing-start', [4, 2]).cue).toContain('opposite');
    expect(check('combine-and-share', [2, 3, 1, 4]).cue).toContain('set aside');
    expect(check('combine-and-share', [4, 3, 1, 3]).cue).toContain('sharing');
  });

  it('uses separate reasoning examples including valid solutions and a correct number with a flawed method', () => {
    expect(routines.map(r => r.reason.item.answer)).toEqual([
      '3', '7', '8', '24', '25', '13', '7', '4', '7', '4', '5', '9/12', '6/9', '8/15',
      '6%', '0.09', '15%', '8', '15', '9', '4', '21', '8'
    ]);
    expect(routines.map(r => r.reason.verdict)).toEqual([
      'A', 'Both', 'B', 'A', 'Both', 'B', 'Both', 'A', 'B', 'B', 'Both', 'A', 'Both', 'A',
      'B', 'Both', 'B', 'Both', 'A', 'B', 'B', 'B', 'A'
    ]);
    for (const r of routines) {
      const reason = r.reason;
      expect(reason.lines).toHaveLength(2);
      expect([reason.cue, reason.ask, reason.why, reason.reply, ...reason.lines].every(Boolean)).toBe(true);
      expect(r.items.concat(r.extra, r.review).map(i => i.prompt)).not.toContain(reason.item.prompt);
      expect(visual(reason.item, 'question')).not.toBe(visual(reason.item, 'model'));
      expect(draw(reason.item, 'model').getAttribute('aria-label')).toBeTruthy();
    }
    expect(routines[20].reason.reply).toContain('(4, 13)');
    expect(routines[21].reason.reply).toContain('3 × 7 = 21');
    expect(routines[7].reason.why).toContain('right number');
    for (const i of [9, 10]) expect(draw(routines[i].reason.item, 'question').querySelectorAll('circle')).toHaveLength(14);
  });

  it('separates teaching, extra practice and later review with an unscored strategy decision for each task', () => {
    expect(all).toHaveLength(230);
    expect(all.filter(i => i.step.choices[0] === i.step.answer)).toHaveLength(115);
    for (const r of routines) {
      expect(r.review).toHaveLength(3);
      expect(r.extra).toHaveLength(3);
      const examples = r.items.concat(r.review, r.extra);
      expect(new Set(examples.map(item => item.prompt)).size, r.id).toBe(10);
      expect(examples.map(i => i.id)).toEqual(examples.map((_, n) => r.id + '-' + (n + 1)));
      for (const i of examples) {
        expect(i.step.choices).toContain(i.step.answer);
        expect(new Set(i.step.choices).size).toBe(2);
        expect(i.step.cue && i.step.question && i.step.why).toBeTruthy();
        expect(i.step.match).not.toBe(i.answer);
      }
    }
  });

  it('builds each demonstration in three visible steps and preserves the mathematical action in the labels', () => {
    for (const r of routines) {
      const diagrams = ['question', 'first', 'second', 'model'].map(stage => visual(r.items[0], stage));
      expect(new Set(diagrams).size, r.id).toBe(4);
      for (const svg of diagrams) expect(svg).not.toMatch(/NaN|undefined|Infinity|<script|href=|<foreignObject/);
    }
    const first = (name, stage) => draw(byId(name)[0], stage).getAttribute('aria-label');
    expect(first('linear-systems-intersect', 'first')).toContain('equal');
    expect(first('linear-systems-intersect', 'second')).toContain('Collect');
    expect(first('data-center-outlier', 'second')).toContain('each end');
    expect(first('make-ten', 'first')).toContain('+2 lands on 10');
    expect(first('make-ten', 'second')).toContain('5 = 2 + 3');
    expect(first('make-ten', 'second')).not.toContain('13');
    expect(first('make-ten', 'model')).toContain('+3 lands on 13');
    expect(first('unlike-denominators', 'second')).toContain('2/4 + 1/4 = ?');
    expect(first('groups-then-change', 'first')).toContain('Set aside 2 racks');
    expect(first('missing-start', 'second')).toContain('18 + 5 = 23');
  });

  it('checks all 69 review answers including cases where nobody needs an additional car', () => {
    const keys = {
      'five-frame': [3, 4, 2], 'ten-frame': [8, 7, 9],
      'count-on': [8 + 3, 2 + 5, 4 + 9], doubles: [4 * 2, 7 * 2, 9 * 2],
      'near-doubles': [3 + 4, 5 + 4, 9 + 10], 'make-ten': [7 + 6, 8 + 7, 9 + 5],
      'bridge-ten': [12 - 5, 16 - 7, 13 - 9], 'equal-sharing': [18 / 3, 8 / 4, 15 / 3],
      'equal-groups': [15 / 3, 10 / 5, 18 / 3],
      'full-groups': [13 / 4, 20 / 5, 17 / 6].map(Math.floor),
      'enough-space': [13 / 3, 18 / 6, 23 / 6].map(Math.ceil),
      'equivalent-fractions': ['6/9', '3/12', '6/10'],
      'like-denominators': ['5/7', '3/6', '5/8'], 'unlike-denominators': ['5/6', '1/10', '5/12'],
      'decimal-to-percent': ['42%', '5%', '80%'], 'percent-to-decimal': ['0.65', '0.07', '0.4'],
      'fraction-to-percent': ['25%', '60%', '70%'],
      'combine-and-share': [(16 + 12) / 4, (17 + 13) / 3, (12 + 8) / 5],
      'groups-then-change': [4 * 7 - 5, 3 * 8 - 6, 5 * 6 - 11],
      'missing-start': [16 + 3 - 5, 15 - 4 + 6, 31 + 8 - 12],
      'linear-systems-intersect': [4, 3, 4], 'quadratic-area-factor': [10, 7, 24], 'data-center-outlier': [7, 8, 8]
    };
    for (const r of routines) expect(r.review.map(i => i.answer), r.id).toEqual(keys[r.id].map(String));
    const exact = routines.find(r => r.id === 'enough-space').review[1];
    expect(exact.explanation).toContain('No extra group');
    expect(draw(exact, 'model').querySelectorAll('circle')).toHaveLength(18);
  });

  it('checks all 69 additional practice answers separately from the later review', () => {
    const keys = {
      'five-frame': [4, 2, 3], 'ten-frame': [6, 9, 7],
      'count-on': [7 + 2, 3 + 10, 8 + 4], doubles: [2 * 2, 10 * 2, 11 * 2],
      'near-doubles': [3 + 2, 10 + 11, 12 + 11], 'make-ten': [9 + 4, 7 + 9, 8 + 4],
      'bridge-ten': [11 - 4, 14 - 9, 15 - 7], 'equal-sharing': [10 / 2, 12 / 4, 24 / 6],
      'equal-groups': [8 / 2, 24 / 4, 15 / 5],
      'full-groups': [21 / 4, 18 / 3, 11 / 4].map(Math.floor),
      'enough-space': [16 / 5, 12 / 4, 26 / 5].map(Math.ceil),
      'equivalent-fractions': ['3/6', '8/12', '2/10'],
      'like-denominators': ['5/9', '5/6', '4/8'], 'unlike-denominators': ['3/6', '7/12', '7/10'],
      'decimal-to-percent': ['30%', '9%', '56%'], 'percent-to-decimal': ['0.5', '0.06', '0.83'],
      'fraction-to-percent': ['80%', '30%', '45%'],
      'combine-and-share': [(15 + 9) / 3, (14 + 16) / 5, (19 + 17) / 4],
      'groups-then-change': [5 * 7 - 9, 4 * 8 - 11, 6 * 4 - 7],
      'missing-start': [17 + 4 - 6, 21 - 8 + 5, 23 - 3 + 9],
      'linear-systems-intersect': [3, 2, 3], 'quadratic-area-factor': [7, 14, 11], 'data-center-outlier': [6, 9, 9]
    };
    for (const r of routines) expect(r.extra.map(i => i.answer), r.id).toEqual(keys[r.id].map(String));
  });

  it('represents every dot and lands on the right number after each strategy', () => {
    for (const name of ['five-frame', 'ten-frame', 'doubles', 'near-doubles']) {
      for (const item of byId(name)) {
        for (const stage of ['question', 'model']) {
          expect(draw(item, stage).querySelectorAll('circle').length).toBe(Number(item.answer));
        }
      }
    }
    expect(answers('count-on')).toEqual(['8', '9', '11', '12']);
    expect(answers('make-ten')).toEqual(['13', '14', '16', '12']);
    expect(answers('bridge-ten')).toEqual(['8', '6', '9', '5']);
    for (const name of ['count-on', 'make-ten', 'bridge-ten']) {
      for (const item of byId(name)) {
        expect(draw(item, 'model').getAttribute('aria-label')).toContain('lands on ' + item.answer + '.');
      }
    }
  });

  it('distinguishes equal shares, equal groups, full groups and space needed for a remainder', () => {
    const examples = {
      'equal-sharing': [[12, 3], [15, 5], [20, 4], [12, 6]],
      'equal-groups': [[12, 3], [18, 6], [20, 4], [12, 2]],
      'full-groups': [[14, 4], [12, 5], [19, 3], [23, 5]],
      'enough-space': [[18, 5], [11, 5], [22, 4], [19, 4]]
    };
    for (const [name, pairs] of Object.entries(examples)) {
      byId(name).forEach((item, i) => {
        const [total, size] = pairs[i];
        const rounding = name === 'enough-space' ? Math.ceil : Math.floor;
        expect(Number(item.answer)).toBe(rounding(total / size));
        const model = draw(item, 'model');
        expect(model.querySelectorAll('circle').length).toBe(total);
        expect(model.querySelectorAll('rect[stroke]').length).toBe(name === 'equal-sharing' ? size : Math.ceil(total / size));
        expect(item.unit).toBeTruthy();
      });
    }
  });

  it('keeps fractional pieces proportional and connects the grid to exact hundredths', () => {
    expect(answers('equivalent-fractions')).toEqual(['2/4', '3/9', '4/10', '6/8']);
    expect(answers('like-denominators')).toEqual(['3/5', '3/8', '5/9', '3/10']);
    expect(answers('unlike-denominators')).toEqual(['3/4', '1/6', '7/12', '5/8']);
    for (const name of ['equivalent-fractions', 'like-denominators', 'unlike-denominators']) {
      for (const item of byId(name)) {
        const [n, d] = item.answer.split('/').map(Number);
        const cells = Array.from(draw(item, 'model').querySelectorAll('rect[stroke]')).slice(-d);
        expect(cells.filter(c => c.getAttribute('fill') !== '#ffffff')).toHaveLength(n);
        expect(new Set(cells.map(c => c.getAttribute('width'))).size).toBe(1);
      }
    }
    expect(answers('decimal-to-percent')).toEqual(['25%', '60%', '8%', '45%']);
    expect(answers('percent-to-decimal')).toEqual(['0.35', '0.7', '0.04', '0.92']);
    expect(answers('fraction-to-percent')).toEqual(['50%', '75%', '20%', '40%']);
  });

  it('solves two-step stories with extra facts and verifies unknown starting amounts forward', () => {
    expect(answers('combine-and-share')).toEqual(['6', '5', '9', '8']);
    expect(answers('groups-then-change')).toEqual(['17', '28', '19', '16']);
    expect(answers('missing-start')).toEqual(['16', '19', '21', '33']);
    for (const item of byId('missing-start')) {
      expect(item.explanation).toContain(item.answer + ' ' + item.unit);
      expect(item.steps[2]).toContain('check forward');
    }
  });
});
