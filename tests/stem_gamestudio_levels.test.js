// Game Design Studio: games with several levels. Pure list helpers, the Map tab's level strip, Undo that
// stays inside one level, and playing the whole game with lives that do or do not carry over.
// GS_FILE=<path> runs everything against another copy of the tool.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const toolPath = process.env.GS_FILE || 'stem_lab/stem_tool_gamestudio.js';
let host; let root; let latest; let cfg; let E; let G;
const { act } = React;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
beforeEach(() => {
  resetStemLab();
  window.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
  vi.spyOn(window.HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => null);
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation(() => 1);
  host = document.createElement('div'); document.body.appendChild(host);
  root = ReactDOMClient.createRoot(host);
  cfg = loadTool(toolPath, 'gameStudio'); E = cfg._engine; G = cfg._game;
});
afterEach(async () => { await act(async () => root.unmount()); host.remove(); vi.restoreAllMocks(); delete document.elementFromPoint; });
async function mount(initial, ctxExtra) {
  function Harness() {
    const [data, setData] = React.useState({ gameStudio: initial });
    latest = data.gameStudio;
    return cfg.render(makeCtx(Object.assign({ toolData: data, setToolData: setData, labToolData: data, setLabToolData: setData }, ctxExtra || {})));
  }
  await act(async () => { root.render(React.createElement(Harness)); await Promise.resolve(); });
}
const btn = (re) => [...host.querySelectorAll('button')].find((b) => re.test(b.textContent.trim()) || re.test(b.getAttribute('aria-label') || ''));
async function click(el) { expect(el).toBeTruthy(); await act(async () => { el.click(); await Promise.resolve(); }); }
async function key(el, k) { await act(async () => { el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })); await Promise.resolve(); }); }
async function setValue(el, v) {
  await act(async () => {
    const proto = el.tagName === 'SELECT' ? HTMLSelectElement : el.tagName === 'TEXTAREA' ? HTMLTextAreaElement : HTMLInputElement;
    Object.getOwnPropertyDescriptor(proto.prototype, 'value').set.call(el, v);
    el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })); await Promise.resolve();
  });
}
const grid = () => host.querySelector('[aria-label^="Level map"]');
const stage = () => host.querySelector('[role="application"]');
const press = async (keys) => { for (const k of keys) await key(stage(), k); };
const R = 'ArrowRight'; const L = 'ArrowLeft'; const D = 'ArrowDown';
const rows = (a) => G.fromRows(a, a[0].length, a.length);

const HALL = ['######', '#PggF#', '######'];
const SPIKY = ['######', '#P^^F#', '######'];
const lv = (id, a, extra) => Object.assign({ id, name: '', gridW: a[0].length, gridH: a.length, gameType: 'topdown', tiles: rows(a), events: {}, rules: {} }, extra || {});
const save = (list, cur, extra) => Object.assign({ tab: 'map' }, G.levelsPatch(list, cur), { levels: list, levelIdx: cur }, extra || {});
const names = () => G.readLevels(latest, latest).list.map((l) => l.name || l.id);

describe('level list (pure)', () => {
  const three = () => ({ list: [lv('lv1', HALL, { name: 'A' }), lv('lv2', SPIKY, { name: 'B' }), lv('lv3', HALL, { name: 'C' })], cur: 1 });
  const order = (g) => g.list.map((l) => l.name).join('') + g.cur;

  it('adds after the open level: same size, type and rules, empty map', () => {
    const g = three(); g.list[1].rules = { lives: 5 }; g.list[1].gameType = 'puzzle';
    const a = G.addLevel(g, G.newId(g.list));
    expect([a.cur, a.list.map((l) => l.name)]).toEqual([2, ['A', 'B', '', 'C']]);
    expect(a.list.length).toBe(4);
    expect(a.list[2]).toMatchObject({ id: 'lv4', gridW: 6, gridH: 3, gameType: 'puzzle', rules: { lives: 5 }, tiles: {} });
  });

  it('copies, moves, deletes and puts back', () => {
    const c = G.copyLevel(three(), 'lv9', 'B copy');
    expect(c.list.map((l) => l.name)).toEqual(['A', 'B', 'B copy', 'C']);
    expect(c.list[2].tiles).toEqual(c.list[1].tiles);
    expect(order(G.moveLevel(three(), -1))).toBe('BAC0');
    expect(order(G.moveLevel(three(), 1))).toBe('ACB2');
    expect(G.moveLevel({ list: three().list, cur: 0 }, -1)).toBeNull();
    const d = G.dropLevel(three());
    expect(order(d)).toBe('AC1');
    expect(order(G.putBack({ list: d.list, cur: d.cur }, d.gone))).toBe('ABC1');
    expect(G.dropLevel({ list: [three().list[0]], cur: 0 })).toBeNull();
  });

  it('stops at 8 levels, and never hands out an id a playtest already used', () => {
    const g = { list: Array.from({ length: 8 }, (_, i) => lv('lv' + (i + 1), HALL)), cur: 0 };
    expect(G.addLevel(g, 'lv9')).toBeNull();
    expect(G.copyLevel(g, 'lv9', '')).toBeNull();
    expect(G.newId([lv('lv1', HALL)], ['lv7'])).toBe('lv8');
  });

  it('a save with no list reads as one level: the live fields', () => {
    const live = lv('x', HALL);
    const g = G.readLevels({}, live);
    expect([g.list.length, g.cur, g.list[0].id]).toEqual([1, 0, 'lv1']);
    expect(g.list[0].tiles).toBe(live.tiles);
  });

  it('the live fields always stand in for the open level, whatever the list says', () => {
    const live = Object.assign(lv('x', SPIKY));
    const g = G.readLevels({ levels: [lv('lv1', HALL), lv('lv2', HALL, { name: 'Two' })], levelIdx: 1 }, live);
    expect(g.list[1].tiles).toBe(live.tiles);
    expect([g.list[1].id, g.list[1].name]).toEqual(['lv2', 'Two']);
  });
});

describe('level strip (mounted)', () => {
  it('a one-level game shows one quiet button; adding a level opens an empty one and keeps the first', async () => {
    await mount({ tab: 'map', gridW: 6, gridH: 3, tiles: rows(HALL) });
    expect(host.querySelector('[data-gs-levels]')).toBeNull();
    await click(btn(/Add a level/));
    expect(names().length).toBe(2);
    expect(latest.levelIdx).toBe(1);
    expect(latest.tiles).toEqual({});
    await click(btn(/^Level 1$/));
    expect(latest.tiles).toEqual(rows(HALL));
    expect(host.querySelector('#gs-level-open').getAttribute('aria-pressed')).toBe('true');
  });

  it('painting changes only the open level', async () => {
    await mount(save([lv('lv1', HALL), lv('lv2', SPIKY)], 1, { selectedTile: 'coin' }));
    await click(grid().children[0]);
    expect(latest.tiles['0,0']).toBe('coin');
    await click(btn(/^Level 1$/));
    expect(latest.tiles).toEqual(rows(HALL));
    await click(btn(/^Level 2$/));
    expect(latest.tiles['0,0']).toBe('coin');
  });

  it('Undo stays inside a level: after switching it cannot paint the other map over this one', async () => {
    await mount(save([lv('lv1', HALL), lv('lv2', SPIKY)], 0, { selectedTile: 'coin' }));
    await click(grid().children[0]);
    await click(btn(/^Level 2$/));
    expect(btn(/^Undo map change$/).disabled).toBe(true);
    expect(latest.tiles).toEqual(rows(SPIKY));
    // The first level still remembers its own change.
    await click(btn(/^Level 1$/));
    await click(btn(/^Undo map change$/));
    expect(latest.tiles).toEqual(rows(HALL));
    await click(btn(/^Level 2$/));
    expect(latest.tiles).toEqual(rows(SPIKY));
  });

  it('delete offers the level back, and it returns to its place with its map', async () => {
    await mount(save([lv('lv1', HALL, { name: 'One' }), lv('lv2', SPIKY, { name: 'Two' }), lv('lv3', HALL, { name: 'Three' })], 1));
    await click(btn(/Delete this level/));
    expect(names()).toEqual(['One', 'Three']);
    expect(host.querySelector('[data-gs-deleted]').textContent).toContain('Two');
    await click(host.querySelector('#gs-level-undo'));
    expect(names()).toEqual(['One', 'Two', 'Three']);
    expect(latest.tiles).toEqual(rows(SPIKY));
    expect(host.querySelector('[data-gs-deleted]')).toBeNull();
  });

  it('move changes the order of play, and the name box renames the open level', async () => {
    await mount(save([lv('lv1', HALL, { name: 'One' }), lv('lv2', SPIKY, { name: 'Two' })], 0));
    await click(btn(/Move later/));
    expect(names()).toEqual(['Two', 'One']);
    expect(latest.levelIdx).toBe(1);
    const box = [...host.querySelectorAll('[data-gs-levels] input[type="text"]')][0];
    await setValue(box, 'Last');
    expect(names()).toEqual(['Two', 'Last']);
  });
});

describe('playing the whole game', () => {
  const two = (extra) => save([lv('lv1', SPIKY), lv('lv2', SPIKY)], 1, Object.assign({ tab: 'play' }, extra));

  it('starts at level 1 whichever level was open, goes on after a win, and ends with a result for each level', async () => {
    await mount(two());
    await click(btn(/Start Game/));
    expect(latest.levelIdx).toBe(0);
    await press([R, R, R]);
    expect(latest.playWon).toBe(true);
    expect(host.querySelector('[data-gs-game-result]')).toBeNull();
    await click(host.querySelector('#gs-next-level'));
    expect([latest.levelIdx, latest.playWon]).toEqual([1, false]);
    await press([R, R, R]);
    const cells = [...host.querySelectorAll('[data-gs-game-result] tbody tr')].map((tr) => [...tr.children].map((c) => c.textContent));
    expect(cells.length).toBe(2);
    expect(cells.map((c) => [c[1], c[2], c[4]])).toEqual([['3', '2', '1'], ['3', '2', '1']]);
    expect(latest.gameRun.done.reduce((a, d) => a + d.s, 0)).toBe(Number(cells[0][3]) + Number(cells[1][3]));
  });

  it('lives start fresh in every level by default', async () => {
    await mount(two());
    await click(btn(/Start Game/));
    await press([R, R, R]);
    expect(latest.playWorld.lives).toBe(1);
    await click(host.querySelector('#gs-next-level'));
    expect(latest.playWorld.lives).toBe(3);
  });

  it('with "carry over", the lives you have left go with you, and a retry gives back that number', async () => {
    await mount(two({ carryLives: true }));
    await click(btn(/Start Game/));
    await press([R, R, R]);
    await click(host.querySelector('#gs-next-level'));
    expect(latest.playWorld.lives).toBe(1);
    await press([R]);
    expect(latest.playDead).toBe(true);
    await click(btn(/Try this level again/));
    expect([latest.levelIdx, latest.playWorld.lives, latest.playDead]).toEqual([1, 1, false]);
    expect(latest.gameRun.done.length).toBe(1);
    expect(latest.gameRun.tries).toBe(2);
  });

  it('Enter goes on to the next level after a win, and "Only Level 2" plays just the open one', async () => {
    await mount(two());
    await click(btn(/Start Game/));
    await press([R, R, R, 'Enter']);
    expect(latest.levelIdx).toBe(1);
    await click(btn(/Stop/));
    await click(btn(/^Only Level 2$/));
    await click(btn(/Start Game/));
    expect([latest.levelIdx, latest.gameRun || null]).toEqual([1, null]);
    await press([R, R, R]);
    expect(latest.playWon).toBe(true);
    expect(host.querySelector('#gs-next-level')).toBeNull();
  });
});

describe('difficulty across the levels', () => {
  it('measures only when asked, and the table and the reading say the same as the solver', async () => {
    const long = ['##########', '#PggggggF#', '##########'];
    await mount(save([lv('lv1', HALL), lv('lv2', long), lv('lv3', ['######', '#Pg#F#', '######'])], 0, { tab: 'diffHunt' }));
    const box = host.querySelector('[data-gs-curve]');
    expect(box.querySelector('table')).toBeNull();
    await click([...box.querySelectorAll('button')].find((b) => /Measure all/.test(b.textContent)));
    // One level is measured per tick, so let each tick finish.
    for (let i = 0; i < 6; i++) await act(async () => { await new Promise((r) => setTimeout(r, 40)); });
    const cells = [...host.querySelectorAll('[data-gs-curve] tbody tr')].map((tr) => [...tr.children].map((c) => c.textContent));
    expect(cells.map((c) => c[2])).toEqual(['3', '7', '-']);
    expect(cells[2][1]).toMatch(/Cannot be won/);
    expect(host.querySelector('[data-gs-curve-reading]').textContent).toMatch(/Level 3.*cannot be won/);
  });

  it('names a jump, a drop, a flat line and a steady climb', () => {
    const read = (a, big = 8) => G.curveRead(a.map((v) => (v === null ? { win: false } : { win: true, v })), big).map((r) => r.k + (r.i === undefined ? '' : r.i));
    expect(read([10, 12, 40])).toEqual(['spike2']);
    expect(read([10, 40, 12])).toEqual(['spike1', 'dip2']);
    expect(read([10, 12, 14])).toEqual(['climb']);
    expect(read([14, 12, 10])).toEqual(['fall']);
    expect(read([10, 10, 10])).toEqual(['flat']);
    // Doubling a tiny number is not a jump, and a level nobody can win is named, not drawn into the slope.
    expect(read([2, 5, 6])).toEqual(['climb']);
    expect(read([10, null, 40])).toEqual(['stuck1']);
  });
});
