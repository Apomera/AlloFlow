// Multiplication Table: the Torn table tab. A few products of a torn piece are left;
// the headings and the empty boxes follow from them. The puzzles are generated, so an
// independent solver (it knows only "box = row heading × column heading" and the rule
// printed above the puzzle) proves each one has exactly one answer.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const FILE = 'stem_lab/stem_tool_multtable.js';
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root = null, E = null, errors = [];
beforeEach(() => {
  resetStemLab();
  E = loadTool(FILE, 'multtable')._engine;
  errors = [];
  vi.spyOn(console, 'error').mockImplementation((...a) => { errors.push(a.map(String).join(' ').slice(0, 300)); });
});
afterEach(async () => {
  if (root) await React.act(async () => { root.unmount(); });
  root = null;
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

async function mount(ext, extra) {
  const out = { lab: null, awards: [], said: [] };
  function App() {
    const [lab, setLab] = React.useState({ _multExt: Object.assign({ mtTab: 'torn', muted: true }, ext) });
    out.lab = lab._multExt;
    return window.StemLab._registry.multtable.render(makeCtx(Object.assign({ labToolData: lab, setLabToolData: setLab,
      awardXP: (...a) => out.awards.push(a), announceToSR: (m) => out.said.push(String(m)), addToast: () => {}, gradeLevel: '4th Grade' }, extra)));
  }
  if (root) await React.act(async () => { root.unmount(); });
  document.body.innerHTML = '<div id="root"></div>';
  root = ReactDOMClient.createRoot(document.getElementById('root'));
  await React.act(async () => { root.render(React.createElement(App)); });
  return out;
}
const q = (sel) => document.querySelector(sel);
const qa = (sel) => [...document.querySelectorAll(sel)];
const box = (id) => q(`[data-mt-torn-input="${id}"]`);
const click = (sel) => React.act(async () => { const b = typeof sel === 'string' ? q(sel) : sel; expect(b, String(sel)).toBeTruthy(); expect(b.disabled).toBeFalsy(); b.click(); });
async function type(el, value) {
  const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
  await React.act(async () => { set.call(el, String(value)); el.dispatchEvent(new Event('input', { bubbles: true })); });
}
const press = (el, key) => React.act(async () => { el.focus(); el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })); });
const headings = (T) => E.tornIds(T).filter((id) => !id.includes(','));
async function fill(T, ids, wrong = {}) { for (const id of ids) await type(box(id), wrong[id] == null ? E.tornValue(T, id) : wrong[id]); }

// Every set of headings that makes the printed products, from the rule alone.
function solutions(T) {
  const nums = []; for (let v = T.lo; v <= T.hi; v++) nums.push(v);
  const given = Object.keys(T.open).map((k) => { const [r, c] = k.split(',').map(Number); return { r, c, p: T.rows[r] * T.cols[c] }; });
  const lines = (n, okAt) => { let sets = [[]]; for (let i = 0; i < n; i++) sets = sets.flatMap((s) => nums.filter((v) => (T.near ? !i || v === s[i - 1] + 1 : !s.includes(v)) && okAt(i, v)).map((v) => [...s, v])); return sets; };
  const found = [];
  for (const rows of lines(T.rows.length, (i, v) => given.every((g) => g.r !== i || (g.p % v === 0 && nums.includes(g.p / v))))) {
    for (const cols of lines(T.cols.length, (j, v) => given.every((g) => g.c !== j || rows[g.r] * v === g.p))) found.push([rows, cols]);
  }
  return found;
}

describe('torn table puzzles', () => {
  it('have exactly one answer, reachable step by step, and are the same every time', () => {
    for (const L of E.TORN_LEVELS) {
      const different = new Set();
      for (let n = 1; n <= 150; n++) {
        const T = E.tornGen(L, n), found = solutions(T);
        expect(found, `level ${L}, number ${n}`).toEqual([[T.rows, T.cols]]);
        different.add(JSON.stringify([T.rows, T.cols, T.open]));
        const have = {}; let st;
        while ((st = E.tornNext(T, have))) { expect(have[st.id]).toBeFalsy(); have[st.id] = true; }
        expect(Object.keys(have).sort()).toEqual(E.tornIds(T).sort());
        E.tornGen(L, n + 1);
        expect(E.tornGen(L, n)).toEqual(T);
      }
      expect(different.size, 'level ' + L).toBeGreaterThan(100);
    }
  });
  it('keep to the rule they print: neighbouring headings at levels 1 and 2, each used once at 3 and 4', () => {
    for (let n = 1; n <= 60; n++) {
      for (const L of [1, 2]) for (const side of [E.tornGen(L, n).rows, E.tornGen(L, n).cols]) side.forEach((v, i) => { if (i) expect(v).toBe(side[i - 1] + 1); });
      for (const L of [3, 4]) for (const side of [E.tornGen(L, n).rows, E.tornGen(L, n).cols]) expect(new Set(side).size).toBe(side.length);
    }
  });
  it('take a damaged level or number without breaking', () => {
    for (const bad of [null, undefined, 'x', NaN, -4, 1e9, {}]) { const T = E.tornGen(bad, bad); expect(T.rows.length).toBeGreaterThan(1); expect(E.TORN_LEVELS).toContain(T.level); }
  });
});

describe('naming a wrong entry', () => {
  it('never marks a right number wrong, and never says the answer', () => {
    for (const L of E.TORN_LEVELS) for (let n = 1; n <= 40; n++) {
      const T = E.tornGen(L, n), right = Object.fromEntries(E.tornIds(T).map((id) => [id, E.tornValue(T, id)]));
      for (const id of E.tornIds(T)) {
        expect(E.tornDiagnose(T, id, right[id], right)).toBeNull();
        for (const x of [right[id] + 1, right[id] - 1, 1, 144, 2.5, null]) if (x !== right[id]) expect(E.tornDiagnose(T, id, x, right).kind).toMatch(/^torn[A-Z]/);
      }
      for (const id of headings(T)) for (let x = 1; x <= 13; x++) {
        const d = E.tornDiagnose(T, id, x, {});
        if (x === right[id]) expect(d).toBeNull();
        // The numbers a message may use are printed, typed, the range, or follow from the wrong entry.
        else if (d.kind === 'tornNotInto') { expect(d.p % x).not.toBe(0); expect(d.p % right[id]).toBe(0); }
        else if (d.kind === 'tornClash') { expect(x * d.y).toBe(d.p); expect(d.p2 % d.y).not.toBe(0); }
        else if (d.kind === 'tornStep') expect(d.land).not.toBe(d.p2);
      }
    }
  });
  it('names the slip in a box', () => {
    const T = E.tornGen(3, 1), id = E.tornIds(T).find((x) => x.includes(',')), [r, c] = id.split(',').map(Number), a = T.rows[r], b = T.cols[c];
    const heads = { ['r' + r]: a, ['c' + c]: b };
    expect(E.tornDiagnose(T, id, a + b, heads).kind).toBe('tornAdded');
    expect(E.tornDiagnose(T, id, a * b + a, heads)).toMatchObject({ kind: 'tornGroupOff', g: a, more: false });
    expect(E.tornDiagnose(T, id, a * b - b, heads)).toMatchObject({ kind: 'tornGroupOff', g: b, more: true });
    expect(E.tornDiagnose(T, id, a * b + 1, heads).kind).toBe('tornFact');
    expect(E.tornDiagnose(T, id, 5, {}).kind).toBe('tornHeadFirst');
    expect(E.tornDiagnose(T, id, (a + 1) * b, { ['r' + r]: a + 1, ['c' + c]: b }).kind).toBe('tornFromHead');
    expect(E.tornDiagnose(T, id, 1000, { ['r' + r]: a + 1, ['c' + c]: b }).kind).toBe('tornHeadCheck');
  });
});

describe('the Torn table tab', () => {
  it('opens at the level for the grade, with every missing number labelled and no answer on the page', async () => {
    for (const [grade, level] of [['2nd Grade', 1], ['4th Grade', 2], ['6th Grade', 3]]) {
      await mount({}, { gradeLevel: grade });
      expect(q('[data-mt-torn]').getAttribute('data-mt-torn')).toBe(`torn:${level}:1`);
      const T = E.tornGen(level, 1);
      expect(qa('[data-mt-torn-input]').map((i) => i.getAttribute('data-mt-torn-input')).sort()).toEqual(E.tornIds(T).sort());
      expect(qa('[data-mt-torn-given]').map((g) => Number(g.textContent)).sort()).toEqual(Object.keys(T.open).map((k) => E.tornValue(T, k)).sort());
      expect(new Set(qa('[data-mt-torn-input]').map((i) => i.getAttribute('aria-label'))).size).toBe(E.tornIds(T).length);
      expect(qa('[data-mt-torn-input]').every((i) => i.value === '')).toBe(true);
    }
    expect(errors).toEqual([]);
  });

  it('checks a part-done table, keeps what is right and explains what is not', async () => {
    const T = E.tornGen(2, 7), out = await mount({ torn: { level: 2, num: 7, key: 'torn:2:7' } });
    await click('[data-mt-torn-check]');
    expect(q('[data-mt-torn-count]')).toBeNull();
    expect(out.said.at(-1)).toContain('Type a number');
    await fill(T, ['c0', 'r0'], { r0: 8 }); // 42 is in row 1, and 8 does not go into it
    await click('[data-mt-torn-check]');
    expect(q('[data-mt-torn-count]').getAttribute('data-mt-torn-count')).toBe(`1/1/${E.tornIds(T).length - 2}`);
    expect(box('c0').readOnly).toBe(true);
    expect(box('r0').getAttribute('aria-invalid')).toBe('true');
    expect(document.getElementById(box('r0').getAttribute('aria-describedby')).textContent).toBe('Heading of row 1: 8 does not go into 42, and 42 is in this line.');
    await type(box('r0'), T.rows[0]);
    expect(box('r0').getAttribute('aria-invalid')).toBeNull(); // changed: the old note goes
    expect(q('[data-mt-torn-notes]')).toBeNull();
    expect(out.awards).toEqual([]);
    expect(errors).toEqual([]);
  });

  it('pays once for a table, less after a miss, and not again when it is reopened', async () => {
    const T = E.tornGen(1, 5), out = await mount({ torn: { level: 1, num: 5 } });
    await fill(T, E.tornIds(T));
    await click('[data-mt-torn-check]');
    expect(q('[data-mt-torn-done]').getAttribute('data-mt-torn-done')).toBe('solved');
    expect(q('[data-mt-torn-map]').getAttribute('aria-label')).toBe(`It fits rows ${T.rows[0]} to ${T.rows.at(-1)} and columns ${T.cols[0]} to ${T.cols.at(-1)} of the whole table.`);
    expect(out.awards).toEqual([['multtable', 5, 'torn table']]);
    expect(out.lab.tornSolved).toBe(1);
    // The same table again, by its number.
    await type(q('#mt-torn-num'), '5');
    await click('[data-mt-torn-open]');
    expect(qa('[data-mt-torn-input]').every((i) => i.value === '')).toBe(true);
    await fill(T, E.tornIds(T));
    await press(box('r0'), 'Enter');
    expect(q('[data-mt-torn-done]').textContent).toContain('already earned points');
    expect(out.awards).toHaveLength(1);
    expect(out.lab.tornSolved).toBe(1);
    // Another table, right after one miss.
    const T2 = E.tornGen(1, 6);
    await type(q('#mt-torn-num'), '6');
    await click('[data-mt-torn-open]');
    await fill(T2, E.tornIds(T2), { r0: 144 });
    await click('[data-mt-torn-check]');
    await type(box('r0'), T2.rows[0]);
    await click('[data-mt-torn-check]');
    expect(out.awards.at(-1)).toEqual(['multtable', 3, 'torn table']);
    expect(out.lab.tornSolved).toBe(2);
    expect(errors).toEqual([]);
  });

  it('gives three hints for the next number, and shows a number only after two misses, for no points', async () => {
    const T = E.tornGen(3, 4), out = await mount({ torn: { level: 3, num: 4 } });
    const first = E.tornNext(T, {});
    for (let i = 1; i <= 3; i++) { await click('[data-mt-torn-hint]'); expect(q('[data-mt-torn-hints]').getAttribute('data-mt-torn-hints')).toBe(String(i)); }
    expect(q('[data-mt-torn-hint]').disabled).toBe(true);
    expect(q('[data-mt-torn-hints]').textContent).not.toMatch(/\{\w+\}/);
    expect(q('[data-mt-torn-show]')).toBeNull();
    for (let i = 0; i < 2; i++) { await type(box(first.id), 20 + i); await click('[data-mt-torn-check]'); }
    await click('[data-mt-torn-show]');
    expect(box(first.id).value).toBe(String(E.tornValue(T, first.id)));
    expect(q('[data-mt-torn-why]').textContent).not.toMatch(/\{\w+\}/);
    expect(q('[data-mt-torn-hints]')).toBeNull(); // hints belonged to the number just shown
    await fill(T, E.tornIds(T).filter((id) => id !== first.id));
    await click('[data-mt-torn-check]');
    expect(q('[data-mt-torn-done]').getAttribute('data-mt-torn-done')).toBe('shown');
    expect(out.awards).toEqual([]);
    expect(out.lab.tornSolved || 0).toBe(0);
    expect(errors).toEqual([]);
  });

  it('keeps "Show one number" away when the teacher has turned answers off', async () => {
    await mount({ teacher: { showAnswer: false }, torn: { level: 1, num: 5, key: 'torn:1:5', misses: 4 } });
    expect(q('[data-mt-torn-show]')).toBeNull();
    expect(q('[data-mt-torn-check]')).toBeTruthy();
  });

  it('fills every hint and reason with numbers, at every level', async () => {
    for (const [L, N] of [[1, 5], [2, 7], [3, 4], [4, 9]]) {
      const T = E.tornGen(L, N); let vals = {}, have = {}, st;
      while ((st = E.tornNext(T, have))) {
        await mount({ torn: { level: L, num: N, key: T.key, vals, misses: 2, hints: 3, hintFor: st.id } });
        const said = q('[data-mt-torn-hints]').textContent;
        expect(said, `${L}:${N} ${st.id} ${st.how}`).not.toMatch(/\{\w+\}|undefined|NaN/);
        await click('[data-mt-torn-show]');
        const why = q('[data-mt-torn-why]');
        if (why) expect(why.textContent).not.toMatch(/\{\w+\}|undefined|NaN/);
        vals = { ...vals, [st.id]: String(E.tornValue(T, st.id)) }; have = { ...have, [st.id]: true };
      }
    }
    expect(errors).toEqual([]);
  });

  it('moves between the numbers with the arrow keys', async () => {
    await mount({ torn: { level: 2, num: 7 } }); // 42 and 56 are printed in column 3
    await press(box('c2'), 'ArrowDown');
    expect(document.activeElement).toBe(box('1,2')); // steps over the printed 42
    await press(box('1,2'), 'ArrowLeft');
    expect(document.activeElement).toBe(box('1,1'));
    await type(box('1,1'), '42');
    box('1,1').setSelectionRange(0, 0);
    await press(box('1,1'), 'ArrowRight');
    expect(document.activeElement).toBe(box('1,1')); // the cursor is still inside what was typed
    await press(box('1,1'), 'ArrowUp');
    expect(document.activeElement).toBe(box('0,1'));
  });

  it('gives the badge for five tables', async () => {
    const T = E.tornGen(1, 9), out = await mount({ tornSolved: 4, torn: { level: 1, num: 9 } });
    await fill(T, E.tornIds(T));
    await click('[data-mt-torn-check]');
    expect(out.lab.badges.tableMender).toBeTruthy();
  });

  it('renders damaged saves and every theme without an error', async () => {
    const saves = [null, 5, 'x', [], { level: 9, num: 'q' }, { level: 2, num: 7, key: 'torn:2:7', vals: 3, marks: 'x', shown: null, hints: 'many', hintFor: 'r0' },
      { level: 2, num: 7, key: 'torn:2:7', vals: { r0: {}, c0: null }, marks: { r0: {}, c0: 'ok', r1: { kind: 'nope' } } }];
    for (const theme of ['light', 'dark', 'contrast']) for (const torn of saves) {
      await mount({ torn }, { theme });
      expect(q('[data-mt-torn-table]'), theme + JSON.stringify(torn)).toBeTruthy();
    }
    expect(errors).toEqual([]);
  });
});

it('the rectangle studio has one plain heading', async () => {
  await mount({ mtTab: 'visual' });
  const h = q('[data-multtable-area-visualizer] h3');
  if (h) expect(h.textContent).toBe('One fact as rectangles');
  expect(document.body.textContent).not.toContain('smaller facts · Rectangles found');
});
