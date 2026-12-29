// Game Design Studio: the line and box tools on the Map tab (mouse, touch, keyboard, preview, one Undo step),
// Undo after a size change, and engine bugs found while deepening the tool.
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

const W = 10; const H = 8;
// jsdom has no layout: every cell is a 10 px square, so elementFromPoint can find it.
function stubLayout() { document.elementFromPoint = (x, y) => (x < 0 || y < 0 || x >= W * 10 ? null : grid().children[Math.floor(y / 10) * W + Math.floor(x / 10)] || null); }
async function pointer(type, i, pointerType) {
  const g = grid();
  await act(async () => {
    const ev = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: (i % W) * 10 + 5, clientY: Math.floor(i / W) * 10 + 5, button: 0, buttons: type === 'pointerup' ? 0 : 1 });
    Object.defineProperty(ev, 'pointerId', { value: 7 }); Object.defineProperty(ev, 'pointerType', { value: pointerType });
    g.dispatchEvent(ev); await Promise.resolve();
  });
}
const previews = () => grid().querySelectorAll('[data-gs-preview]').length;
const painted = () => Object.keys(latest.tiles).map((k) => { const [x, y] = k.split(',').map(Number); return y * W + x; }).sort((a, b) => a - b);
const map = (extra) => Object.assign({ tab: 'map', gridW: W, gridH: H, tiles: {}, selectedTile: 'wall' }, extra || {});

describe('which squares a shape covers', () => {
  it('lines join their two ends with no gaps, whichever end comes first', () => {
    expect(G.shapeCells('line', 0, 4, W)).toEqual([0, 1, 2, 3, 4]);
    expect(G.shapeCells('line', 0, 33, W)).toEqual([0, 11, 22, 33]);
    for (const [a, b] of [[3, 71], [78, 2], [40, 49], [9, 70], [55, 55]]) {
      const c = G.shapeCells('line', a, b, W);
      expect([c[0], c[c.length - 1]]).toEqual([a, b]);
      for (let i = 1; i < c.length; i++) expect(Math.max(Math.abs(c[i] % W - c[i - 1] % W), Math.abs(Math.floor(c[i] / W) - Math.floor(c[i - 1] / W)))).toBe(1);
    }
  });
  it('a box outline is the edge of the filled box, from any corner', () => {
    expect(G.shapeCells('box', 11, 33, W).length).toBe(9);
    expect(G.shapeCells('rect', 11, 33, W)).toEqual([11, 12, 13, 21, 23, 31, 32, 33]);
    expect(G.shapeCells('rect', 33, 11, W).sort((a, b) => a - b)).toEqual([11, 12, 13, 21, 23, 31, 32, 33]);
  });
});

describe('drawing shapes', () => {
  it('mouse: drag shows a preview without changing the map; letting go paints it in one Undo step', async () => {
    await mount(map({ brushTool: 'box' })); stubLayout();
    await pointer('pointerdown', 11, 'mouse'); await pointer('pointermove', 22, 'mouse'); await pointer('pointermove', 33, 'mouse');
    expect(previews()).toBe(9);
    expect(painted()).toEqual([]);
    await pointer('pointerup', 33, 'mouse');
    expect(painted()).toEqual([11, 12, 13, 21, 22, 23, 31, 32, 33]);
    expect(previews()).toBe(0);
    await click(btn(/^Undo map change$/));
    expect(painted()).toEqual([]);
    await click(btn(/^Redo map change$/));
    expect(painted().length).toBe(9);
  });

  it('touch: a finger drag draws only in Paint mode, and scrolls the page otherwise', async () => {
    window.matchMedia = (q) => ({ matches: /pointer:\s*coarse/.test(q), addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    await mount(map({ brushTool: 'line' })); stubLayout();
    const go = async () => { await pointer('pointerdown', 0, 'touch'); await pointer('pointermove', 3, 'touch'); await pointer('pointerup', 3, 'touch'); };
    await go();
    expect(painted()).toEqual([]);
    await click(btn(/Paint$/));
    await go();
    expect(painted()).toEqual([0, 1, 2, 3]);
  });

  it('keyboard: Enter, arrows, Enter; Escape cancels', async () => {
    await mount(map({ brushTool: 'rect' }));
    const at = () => document.activeElement;
    await act(async () => { grid().children[0].focus(); });
    await key(at(), 'Enter');
    for (const k of [R, R, D, D]) await key(at(), k);
    expect(previews()).toBe(8);
    expect(painted()).toEqual([]);
    await key(at(), 'Escape');
    expect(previews()).toBe(0);
    await act(async () => { grid().children[0].focus(); });
    await key(at(), 'Enter');
    for (const k of [R, R, R]) await key(at(), k);
    await key(at(), 'Enter');
    expect(painted().length).toBeGreaterThan(1);
    const n = painted().length;
    await click(btn(/^Undo map change$/));
    expect(painted().length).toBe(0);
    expect(n).toBeGreaterThan(1);
  });

  it('a box of players leaves one player', async () => {
    await mount(map({ brushTool: 'box', selectedTile: 'player' })); stubLayout();
    await pointer('pointerdown', 0, 'mouse'); await pointer('pointermove', 22, 'mouse'); await pointer('pointerup', 22, 'mouse');
    expect(Object.values(latest.tiles).filter((t) => t === 'player').length).toBe(1);
  });
});

describe('Undo and size', () => {
  it('Undo after Quick-Load brings back the old map with its own size and type', async () => {
    await mount(map({ tiles: { '9,7': 'flag' }, gameType: 'puzzle' }));
    await click(btn(/^🏃 Sky Jumper$|Sky Jumper/));
    expect([latest.gridW, latest.gameType]).toEqual([16, 'platformer']);
    await click(btn(/^Undo map change$/));
    expect([latest.gridW, latest.gridH, latest.gameType]).toEqual([W, H, 'puzzle']);
    expect(latest.tiles).toEqual({ '9,7': 'flag' });
  });
});

describe('engine bugs that must stay fixed', () => {
  const play = (t, w, h, keys, o) => { const S = E.settings(o || {}); let x = E.init(t, w, h, o || {}); for (const k of keys) x = E.step(x, k, S); return x; };

  it('a "touches wall: jump" rule under a low ceiling ends (it used to overflow the stack)', () => {
    const o = { gravity: true, events: { player: [{ trigger: 'onCollide', param: 'wall', action: 'jump', actionParam: '3' }] } };
    const t = rows(['######', '#Pgg##', '######']);
    expect(() => play(t, 6, 3, ['ArrowUp', R, R, R, 'Space'], o)).not.toThrow();
    expect(() => E.solve(t, 6, 3, o)).not.toThrow();
  });

  it('a "touches enemy" rule really runs, as the Events tab says', () => {
    const o = { chase: 0, events: { player: [{ trigger: 'onCollide', param: 'enemy', action: 'winGame', actionParam: '' }], enemy: [{ trigger: 'onStart', param: '', action: 'stop', actionParam: '' }] } };
    const w = play(rows(['#####', '#PgE#', '#####']), 5, 3, [R, R], o);
    expect(w.won).toBe(true);
    expect(w.fired).toContain('player:0');
  });

  it('coming out of a portal onto a coin or the flag counts', () => {
    const t = { '0,0': 'player', '1,0': 'portal', '5,2': 'portal', '6,2': 'flag', '4,2': 'flag', '5,1': 'flag', '5,3': 'flag' };
    const w = play(t, 8, 5, [R]);
    // Wherever the exit puts you, a flag under your feet wins.
    expect(E.tileAt(E.init(t, 8, 5, {}), w.px, w.py) === 'flag').toBe(w.won);
  });
});
