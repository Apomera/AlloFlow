// Path detective (2026-09-28), now the challenge of Rocks & Minerals'
// "Rock's journey" mode (moved from the Rock Cycle tool 2026-11-29).
//
// A named rock's story; the student names the path it took. A wrong pick gets
// a hint aimed at THAT pick, and the answer shows only once earned: right, or
// "Show me" after two misses. Solving it marks the clue words in the story.
//
// The cases are checked against the tool's own tables: each answer must start
// at the rock's real family, every path must be somebody's answer (the summary
// says so), and a story whose answer is metamorphic must say the rock did NOT
// melt, the misconception this whole challenge is fighting.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { React, ReactDOMClient, ReactDOMServer, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

vi.setConfig({ testTimeout: 60000 });
const ROCKS_FILE = 'stem_lab/stem_tool_rocks.js';
const SRC = readFileSync(ROCKS_FILE, 'utf8');
function lit(marker, open, close) {
  const at = SRC.indexOf(marker), st = SRC.indexOf(open, at);
  let d = 0, q = null;
  for (let i = st; i < SRC.length; i++) {
    const c = SRC[i];
    if (q) { if (c === '\\') { i++; continue; } if (c === q) q = null; continue; }
    if (c === "'" || c === '"' || c === '`') { q = c; continue; }
    if (c === open) d++;
    else if (c === close && --d === 0) return new Function('return (' + SRC.slice(st, i + 1) + ')')();
  }
  throw new Error('unbalanced ' + marker);
}
const CASES = lit('var RC_PATH_CASES = [', '[', ']');
const RK = lit('var RK_ROCKS = [', '[', ']');
const FAM = Object.fromEntries(RK.map((s) => [s.id, s.type]));
// The six paths in RC_PROCESSES order.
const ARROWS = [
  ['igneous', 'sedimentary'], ['sedimentary', 'metamorphic'], ['metamorphic', 'igneous'],
  ['igneous', 'metamorphic'], ['sedimentary', 'igneous'], ['metamorphic', 'sedimentary'],
];
const act = React.act;
const mounts = [];

beforeEach(() => {
  resetStemLab();
  delete window.matchMedia;
  loadTool(ROCKS_FILE, 'rocks');
  global.IS_REACT_ACT_ENVIRONMENT = true;
});
afterEach(() => {
  mounts.splice(0).forEach(({ root, host }) => { act(() => root.unmount()); host.remove(); });
  global.IS_REACT_ACT_ENVIRONMENT = false;
});

// Mount the journey mode with this saved case; clicks change real state.
function mount(path) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = ReactDOMClient.createRoot(host);
  const store = { rocks: { mode: 'journey', journeyPath: path } };
  const xp = [], said = [];
  let redraw;
  function Harness() {
    const [, setTick] = React.useState(0);
    redraw = () => setTick((x) => x + 1);
    return window.StemLab._registry.rocks.render(makeCtx({ toolData: store, awardXP: (...a) => xp.push(a), announceToSR: (s) => said.push(s),
      setToolData(u) { Object.assign(store, typeof u === 'function' ? u(store) : u); redraw(); } }));
  }
  act(() => root.render(React.createElement(Harness)));
  const m = { host, root, store, xp, said, get path() { return store.rocks.journeyPath; } };
  mounts.push(m);
  return m;
}
function press(m, sel) { const el = m.host.querySelector(sel); expect(el, sel).toBeTruthy(); act(() => el.click()); return m; }
const pickSel = (k) => '[data-rc-path-pick^="' + k + '"]';
function render(path) {
  return ReactDOMServer.renderToStaticMarkup(React.createElement(() => window.StemLab._registry.rocks.render(makeCtx({ toolData: { rocks: { mode: 'journey', journeyPath: path } } }))));
}
const open = (o) => Object.assign({ on: true, i: 0, picks: [], shown: false, log: {}, done: false }, o);
const text = (m) => m.replace(/<[^>]+>/g, '').replace(/&#x27;/g, "'").replace(/&amp;/g, '&');
const attr = (m, name) => { const x = new RegExp(name + '="([^"]*)"').exec(m); return x && x[1]; };

describe('the cases', () => {
  it('start each answer at the rock\'s own family, with a rock the tool can draw', () => {
    expect(CASES.length).toBe(8);
    expect(new Set(CASES.map((c) => c.id)).size).toBe(8);
    CASES.forEach((c) => {
      expect(FAM[c.rock], c.id + ' is not a catalogue rock').toBeTruthy();
      expect(ARROWS[c.ans][0], c.id).toBe(FAM[c.rock]);
    });
  });

  it('use every path, shortcuts included, as the summary claims', () => {
    expect([...new Set(CASES.map((c) => c.ans))].sort()).toEqual([0, 1, 2, 3, 4, 5]);
    expect(SRC).toContain("'Every arrow was used, the shortcuts too.");
  });

  it('hold their clues, and never name the answer outright', () => {
    CASES.forEach((c) => {
      const clues = c.clues.split('|');
      expect(clues.length, c.id).toBeGreaterThan(0);
      clues.forEach((cl) => expect(c.story.toLowerCase(), c.id + ': ' + cl).toContain(cl.toLowerCase()));
      expect(c.story, c.id).not.toMatch(/igneous|sedimentary|metamorphi|weathering|erosion/i);
    });
  });

  it('say what the destination needs: metamorphic ones did NOT melt', () => {
    CASES.forEach((c) => {
      const to = ARROWS[c.ans][1], s = c.story.toLowerCase();
      if (to === 'metamorphic') expect(s, c.id).toMatch(/never melts|does not melt|stays solid/);
      if (to === 'igneous') expect(s, c.id).toMatch(/melts/);
      if (to === 'sedimentary') expect(s, c.id).toMatch(/settle|layers/);
      if (to !== 'igneous') expect(s.replace(/never melts|does not melt/g, ''), c.id).not.toMatch(/melt/);
    });
    CASES.filter((c) => c.trap != null).forEach((c) => {
      expect(c.trap).not.toBe(c.ans);
      expect(ARROWS[c.trap][0]).toBe(ARROWS[c.ans][0]);
      expect(c.trapMsg.length).toBeGreaterThan(20);
    });
  });
});

describe('solving a case', () => {
  it('starts from the intro and shows the first rock\'s story', () => {
    const intro = render(undefined);
    expect(attr(intro, 'data-rc-path')).toBe('intro');
    const m = press(mount(undefined), '[data-rc-path-start]');
    expect(m.path).toMatchObject({ on: true, i: 0, picks: [], done: false });
    const h = render(m.path);
    expect(attr(h, 'data-rc-path')).toBe('0:open');
    expect(text(h)).toContain(CASES[0].story);
    // Before any pick the clues are not marked: finding them is the task.
    expect(h).not.toContain('data-rc-path-clue');
  });

  it('marks a right first pick, awards it and marks the clues', () => {
    const c = CASES[0];
    const m = press(mount(open({})), pickSel(c.ans));
    expect(m.path).toMatchObject({ picks: [c.ans], solved: true, log: { 0: 1 } });
    expect(m.xp).toEqual([['rocks', 5, 'Path detective']]);
    expect(m.said[0]).toContain(c.why);
    const h = render(m.path);
    expect(attr(h, 'data-rc-path')).toBe('0:solved');
    expect(attr(h, 'data-rc-path-feedback')).toBe('right');
    expect(text(h)).toContain('First try.');
    expect(text(h)).toContain(c.why);
    expect((h.match(/data-rc-path-clue/g) || []).length).toBe(c.clues.split('|').length);
    expect(h).toContain('data-rc-path-next');
  });

  it('answers a wrong start by asking, then by telling', () => {
    const c = CASES[0]; // granite: the answer leaves igneous
    const wrongStart = ARROWS.map((a, k) => k).filter((k) => ARROWS[k][0] !== 'igneous');
    const m = press(mount(open({})), pickSel(wrongStart[0]));
    expect(m.path.picks).toEqual([wrongStart[0]]);
    expect(m.xp).toEqual([]);
    const h1 = render(m.path);
    expect(attr(h1, 'data-rc-path-feedback')).toBe('hint');
    expect(text(h1)).toContain('Which family does Granite belong to?');
    expect(text(h1)).not.toContain('belongs to the');
    press(m, pickSel(wrongStart[1]));
    const h2 = render(m.path);
    expect(text(h2)).toContain('Granite belongs to the Igneous family, so its arrow starts at Igneous.');
    expect(h2).toContain('data-rc-path-pick="' + wrongStart[0] + ':wrong"');
    expect(attr(h2, 'data-rc-path')).toBe('0:open');
    expect(c.ans).not.toBe(wrongStart[0]);
  });

  it('answers a right start with the wrong ending by what that ending needs', () => {
    expect(text(render(open({ i: 1, picks: [4] })))).toContain('That arrow means the rock MELTED and then cooled into new rock. Does the story say it melted?');
    expect(text(render(open({ i: 0, picks: [3] })))).toContain('That arrow means the rock changed while still SOLID');
    expect(text(render(open({ i: 2, picks: [5] })))).toContain('broken into bits that were carried, settled in layers and hardened');
  });

  it('answers the tempting trap with its own explanation', () => {
    const i = CASES.findIndex((c) => c.trap != null);
    expect(text(render(open({ i, picks: [CASES[i].trap] })))).toContain(CASES[i].trapMsg);
  });

  it('ignores a repeat pick and anything after the case is over', () => {
    const m = press(mount(open({ picks: [1] })), pickSel(1));
    expect(m.path.picks).toEqual([1]);
    const done = press(mount(open({ picks: [0], log: { 0: 1 } })), pickSel(2));
    expect(done.path).toEqual(open({ picks: [0], log: { 0: 1 } }));
  });

  it('offers "Show me" only after two misses, and counts it as not first-try', () => {
    expect(render(open({ picks: [1] }))).not.toContain('data-rc-path-show');
    const two = open({ i: 3, picks: [0, 1] });
    expect(render(two)).toContain('data-rc-path-show');
    const m = press(mount(two), '[data-rc-path-show]');
    expect(m.path).toMatchObject({ shown: true, log: { 3: 0 } });
    const h = render(m.path);
    expect(attr(h, 'data-rc-path-feedback')).toBe('shown');
    expect(text(h)).toContain('It took Igneous → Metamorphic, by Heat & Pressure.');
    expect(h).toContain('data-rc-path-pick="3:answer"');
    expect((h.match(/data-rc-path-clue/g) || []).length).toBe(CASES[3].clues.split('|').length);
    // A late right answer is solved but not first-try, and earns nothing.
    const late = press(mount(open({ picks: [1] })), pickSel(0));
    expect(late.path).toMatchObject({ solved: true, log: { 0: 0 } });
    expect(late.xp).toEqual([]);
  });

  it('moves case to case, then sums up and can start again', () => {
    const next = press(mount(open({ picks: [0], log: { 0: 1 } })), '[data-rc-path-next]');
    expect(next.path).toMatchObject({ i: 1, picks: [], shown: false, log: { 0: 1 } });
    const log = { 0: 1, 1: 1, 2: 0, 3: 1, 4: 0, 5: 1, 6: 1 };
    const last = press(mount(open({ i: 7, picks: [5], log: Object.assign({ 7: 1 }, log) })), '[data-rc-path-next]');
    expect(last.path.done).toBe(true);
    const h = render(last.path);
    expect(attr(h, 'data-rc-path')).toBe('done');
    expect(text(h)).toContain('You traced all 8 paths, 6 on the first try.');
    expect(attr(h, 'data-rc-path-score')).toBe('6/8');
    expect([...h.matchAll(/data-rc-path-dot="(\w+)"/g)].map((x) => x[1])).toEqual(['first', 'first', 'later', 'first', 'later', 'first', 'first', 'first']);
    press(last, '[data-rc-path-again]');
    expect(last.path).toEqual({ on: true, i: 0, picks: [], shown: false, log: {}, done: false });
  });
});

describe('the quest', () => {
  it('counts cases worked through, shown ones too, from a clean read of the save', () => {
    const hook = window.StemLab._registry.rockCycle.questHooks.find((q) => q.id === 'path_detective_4');
    expect(hook).toBeTruthy();
    expect(hook.check({})).toBe(false);
    expect(hook.progress({})).toBe('0/4 cases');
    expect(hook.check({ journeyPath: open({ log: { 0: 1, 1: 0, 2: 1 } }) })).toBe(false);
    expect(hook.check({ journeyPath: open({ log: { 0: 1, 1: 0, 2: 1, 3: 0 } }) })).toBe(true);
    expect(hook.progress({ journeyPath: open({ log: { 0: 1, 1: 0, 2: 1, 3: 0 } }) })).toBe('4/4 cases');
    expect(hook.check({ journeyPath: open({ log: { 0: 1, 1: 5, 99: 1, x: 1 } }) })).toBe(false);
    expect(hook.check({ journeyPath: 'x' })).toBe(false);
    expect(hook.check(null)).toBe(false);
  });
});

describe('a saved case is input', () => {
  it('keeps what it can use and renders whatever it was given', () => {
    ['x', 5, [], { on: 'yes' }, null].forEach((bad) => {
      expect(attr(render(bad), 'data-rc-path'), JSON.stringify(bad)).toBe('intro');
    });
    const h = render({ on: true, i: 99, picks: ['a', 1, 1, 9, 2.5, -1], log: { 0: 5, 99: 1, 1: 1, x: 0 }, solved: true });
    expect(attr(h, 'data-rc-path')).toBe('0:open');
    expect(h).toContain('data-rc-path-pick="1:wrong"');
    expect((h.match(/:wrong"/g) || []).length).toBe(1);
    expect(attr(h, 'data-rc-path-score')).toBe('1/1');
    // "solved" comes from the picks, never from a saved flag.
    expect(h).not.toContain('data-rc-path-next');
    // A repeated miss in a save is still one miss: "Show me" waits for a second.
    expect(render(open({ picks: [1, 1] }))).not.toContain('data-rc-path-show');
  });
});

describe('the answer buttons', () => {
  it('say which path each is, and which ones were wrong', () => {
    const h = render(open({ picks: [1] }));
    const labels = [...h.matchAll(/<button[^>]*data-rc-path-pick="(\d)[^"]*"[^>]*>/g)].map((x) => attr(x[0], 'aria-label').replace(/&amp;/g, '&'));
    expect(labels.length).toBe(6);
    expect(labels[1]).toContain('Sedimentary → Metamorphic, Heat & Pressure');
    expect(labels[1]).toContain('Not this one.');
    expect(labels[0]).not.toContain('Not this one.');
    expect(h).toMatch(/role="group" aria-label="The six arrows"/);
    expect(h).toMatch(/aria-live="polite" data-rc-path-feedback="hint"/);
  });

  it('are real buttons a keyboard reaches, never only a picture', () => {
    const m = mount(open({}));
    const picks = [...m.host.querySelectorAll('[data-rc-path-pick]')];
    expect(picks.length).toBe(6);
    picks.forEach((b) => { expect(b.tagName).toBe('BUTTON'); expect(b.getAttribute('type')).toBe('button'); expect(b.tabIndex).not.toBe(-1); });
  });
});
