// Game Design Studio: exported files and share codes (with rules and levels), older formats, undoing an
// import, and damaged or hostile saves. GS_FILE=<path> runs everything against another copy of the tool.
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

const A = ['######', '#PkDF#', '#gggg#', '######'];
const B = ['#######', '#PgSgG#', '#ggcgF#', '#######'];
const rule = { trigger: 'onCollide', param: 'flag', action: 'stop', actionParam: '', cond: { k: 'coinsLeft' } };
const encode = (d) => btoa(unescape(encodeURIComponent(JSON.stringify(d))));
const decode = (c) => JSON.parse(decodeURIComponent(escape(atob(c))));
const lv = (id, a, extra) => Object.assign({ id, name: '', gridW: a[0].length, gridH: a.length, gameType: 'topdown', tiles: rows(a), events: {}, rules: {} }, extra || {});
const strip = (l) => ({ name: l.name, gridW: l.gridW, gridH: l.gridH, gameType: l.gameType, tiles: l.tiles, events: l.events, rules: l.rules });
async function shareCode() {
  let code = null;
  window.StemLab.writeClipboard = (v) => { code = v; return Promise.resolve(); };
  await click(btn(/Share Code/));
  await act(async () => { await Promise.resolve(); });
  return code;
}
async function load(code) {
  const box = host.querySelector('#gs-share-import');
  box.value = code;
  await click(btn(/^Load$/));
}

describe('a file holds the whole game', () => {
  it('share code to an empty studio and back: levels, rules, conditions, lives and carry-over all survive', async () => {
    const list = [lv('lv1', A, { rules: { lives: 2, chase: 5 } }), lv('lv2', B, { name: 'Gates é', gameType: 'puzzle', events: { player: [rule] } })];
    await mount(Object.assign({ tab: 'projects', projectName: 'Trip' }, G.levelsPatch(list, 1), { levels: list, levelIdx: 1, carryLives: true, tab: 'projects', looks: { player: { '1,1': '#ff0000' } } }));
    const code = await shareCode();
    expect(decode(code)).toMatchObject({ version: 3, name: 'Trip', carryLives: true, rules: { lives: 2, chase: 5 } });
    await act(async () => { root.unmount(); }); root = ReactDOMClient.createRoot(host);
    await mount({ tab: 'projects' });
    await load(code);
    const got = G.readLevels(latest, latest);
    expect(got.cur).toBe(0);
    expect(got.list.map(strip)).toEqual(list.map(strip).map((l) => Object.assign(l, { events: Object.assign({}, l.events) })));
    expect([latest.projectName, latest.carryLives]).toEqual(['Trip', true]);
    expect(latest.looks.player['1,1']).toBe('#ff0000');
    expect(latest.levels[1].events.player[0].cond).toEqual({ k: 'coinsLeft' });
  });

  it('one level: rules are in the file (they used to be left out), and there is no level list to read', async () => {
    await mount({ tab: 'projects', projectName: 'Solo', gridW: 6, gridH: 4, tiles: rows(A), rules: { lives: 1, chase: 0 } });
    const d = decode(await shareCode());
    expect(d.rules).toEqual({ lives: 1, chase: 0 });
    expect(d.levels).toBeUndefined();
    await load(encode(d));
    expect(latest.rules).toEqual({ lives: 1, chase: 0 });
    expect(latest.tiles).toEqual(rows(A));
    expect(latest.levels || null).toBeNull();
  });

  it('the top of a many-level file is level 1, so an older reader still opens a game', () => {
    const d = G.toFile({ name: 'x', list: [lv('lv1', A), lv('lv2', B)], looks: {}, sprites: {}, carryLives: false });
    expect(d.tiles).toEqual(rows(A));
    expect(d.levels.length).toBe(2);
    expect(d.levels[1].rows).toEqual(B);
  });
});

describe('older files still open', () => {
  it('version 2: one level with events and looks, no rules', async () => {
    await mount({ tab: 'projects', gridW: 8, gridH: 6, tiles: { '0,0': 'player' }, rules: { lives: 9 } });
    await load(encode({ version: 2, name: 'Old', gridW: 6, gridH: 4, gameType: 'topdown', tiles: rows(A), events: { player: [{ trigger: 'onCollide', param: 'coin', action: 'loseLife', actionParam: '' }] }, looks: { player: { '2,2': '#00ff00' } }, sprites: {} }));
    expect([latest.projectName, latest.gridW, latest.gridH]).toEqual(['Old', 6, 4]);
    expect(latest.tiles).toEqual(rows(A));
    expect(latest.events.player.length).toBe(1);
    // Rules of the game that was open must not leak into the one that was opened.
    expect(latest.rules).toEqual({});
    expect(E.settings({ lives: latest.rules.lives, chase: latest.rules.chase }).lives).toBe(3);
  });

  it('version 1 and unversioned: just a map', async () => {
    await mount({ tab: 'projects' });
    await load(encode({ name: 'First', gridW: 6, gridH: 4, tiles: rows(A) }));
    expect(latest.tiles).toEqual(rows(A));
    expect(latest.gameType).toBe('topdown');
  });
});

describe('an import can be undone', () => {
  const mine = () => ({ tab: 'projects', projectName: 'Mine', gridW: 7, gridH: 4, tiles: rows(B), rules: { lives: 4 } });
  const other = () => encode({ version: 2, name: 'Other', gridW: 6, gridH: 4, tiles: rows(A) });

  it('Undo import brings the old game back; Keep the new game puts the offer away', async () => {
    await mount(mine());
    await load(other());
    expect(latest.projectName).toBe('Other');
    await click(btn(/Undo import/));
    expect([latest.projectName, latest.gridW, latest.rules.lives]).toEqual(['Mine', 7, 4]);
    expect(latest.tiles).toEqual(rows(B));
    expect(host.querySelector('[data-gs-import-undo]')).toBeNull();
    await load(other());
    await click(btn(/Keep the new game/));
    expect(host.querySelector('[data-gs-import-undo]')).toBeNull();
    expect(latest.tiles).toEqual(rows(A));
  });

  it('a file that is not a game changes nothing', async () => {
    await mount(mine());
    for (const bad of ['not base64!', encode([1, 2]), encode({ hello: 1 }), encode(null), encode({ tiles: 'x' })]) {
      await load(bad);
      expect(latest.tiles).toEqual(rows(B));
      expect(host.querySelector('[data-gs-import-undo]')).toBeNull();
    }
  });
});

describe('damaged and hostile data', () => {
  it('fromFile clamps sizes, drops unknown tiles, caps levels and rules, and keeps one player', () => {
    const evil = { version: 3, name: 'x'.repeat(500), carryLives: 'yes', levels: Array.from({ length: 30 }, () => ({ gridW: 1e9, gridH: -4, gameType: 'constructor', name: { a: 1 }, rows: ['PPzz#', 5, null], events: { player: Array.from({ length: 50 }, () => ({ trigger: 'onKey', param: {}, action: 'move', cond: { k: '__proto__' } })), hacker: [1] }, rules: { lives: 1e9, chase: 'x' } })) };
    const g = G.fromFile(evil);
    expect(g.list.length).toBe(8);
    expect(new Set(g.list.map((l) => l.id)).size).toBe(8);
    const l = g.list[0];
    expect([l.gridW, l.gridH, l.gameType, l.name]).toEqual([24, 4, 'topdown', '']);
    expect(l.tiles).toEqual({ '0,0': 'player', '4,0': 'wall' });
    expect(l.events.player.length).toBe(8);
    expect(l.events.hacker).toBeUndefined();
    expect(l.rules).toEqual({ lives: 9 });
    expect([g.name.length, g.carryLives]).toEqual([80, false]);
  });

  it('names from Object.prototype are not tiles', () => {
    expect(G.cleanTiles({ '0,0': 'constructor', '1,0': 'toString', '2,0': '__proto__', '3,0': 'wall', '99,99': 'wall', 'x': 'wall' }, 8, 6)).toEqual({ '3,0': 'wall' });
  });

  const BAD = [null, 7, 'x', [], {}, [null, 3, 'a'], { runs: 'x', vers: 3, notes: {} }];
  const FIELDS = ['tiles', 'events', 'rules', 'levels', 'levelIdx', 'gameRun', 'deletedLevel', 'lab', 'levelCurve', 'mapHeat', 'heatVer', 'replay', 'noteDraft', 'importBackup', 'looks', 'sprites', 'playWorld', 'levelCheck', 'cmpA', 'cmpB', 'playScope', 'carryLives', 'brushTool', 'selectedTile', 'gridW', 'gameType'];
  it.each(['map', 'play', 'events', 'diffHunt', 'challenges', 'projects', 'sprite'])('no bad value in any saved field breaks the %s tab', async (tab) => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    for (const bad of BAD) {
      // Every field broken the same way at once, then the level list alone over a good map.
      await mount(Object.assign({}, ...FIELDS.map((k) => ({ [k]: bad })), { tab, heatOpen: true, labOpen: true }));
      expect(host.querySelector('#allo-game-studio'), tab + ' ' + JSON.stringify(bad)).toBeTruthy();
      await act(async () => { root.unmount(); }); root = ReactDOMClient.createRoot(host);
      await mount({ tab, gridW: 6, gridH: 4, tiles: rows(A), levels: [bad, lv('lv1', A), { id: 'lv1', tiles: bad, events: { player: bad } }], levelIdx: bad, lab: { runs: [bad, { v: 'h1', in: 'RR', r: 'won' }], vers: { h1: bad, __proto__: 1 }, notes: [bad] }, isPlaying: true, playWorld: bad, gameRun: { done: [bad] }, replay: 1, labOpen: true });
      expect(host.querySelector('#allo-game-studio'), tab).toBeTruthy();
      await act(async () => { root.unmount(); }); root = ReactDOMClient.createRoot(host);
    }
    const thrown = errors.mock.calls.filter((c) => /TypeError|RangeError|ReferenceError|not valid as a React child|Cannot read/.test(String(c[0]) + String(c[1])));
    expect(thrown).toEqual([]);
  });

  it('a save cut off in the middle of a game starts that level again instead of crashing', async () => {
    await mount({ tab: 'play', gridW: 6, gridH: 4, tiles: rows(A), isPlaying: true, playWorld: { W: 6, H: 4, base: {}, px: 'a' } });
    await click(btn(/Start Game/) || btn(/Restart/));
    await press([R]);
    expect(latest.playWorld.keys).toBe(1);
  });
});
