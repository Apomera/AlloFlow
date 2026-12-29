// Game Design Studio: the playtest lab. Logged games, replay that gives the same game again, marks on the map,
// a plan tied to a version of the map, and before / after numbers.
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

const MAP = ['########', '#Pg^gsF#', '#gggEgg#', '#gggggg#', '########'];
const level = (extra) => Object.assign({ id: 'lv1', gridW: 8, gridH: 5, gameType: 'topdown', tiles: rows(MAP), events: {}, rules: {} }, extra || {});
// Play keys the way the tool does, keeping what addRun needs.
function game(l, keys, startLives) {
  const o = G.optsOf(l.gameType, l.events, l.rules); if (startLives) o.startLives = startLives;
  const S = E.settings(o); let w = E.init(l.tiles, l.gridW, l.gridH, o); w.inp = ''; w.sl = w.lives; const all = [w];
  for (const k of keys) { const n = E.step(w, k, S); if (n === w) break; n.inp = w.inp + G.KEY_CH[k]; n.sl = w.sl; w = n; all.push(w); }
  return all;
}
const last = (a) => a[a.length - 1];
const picture = (w) => [w.px, w.py, w.lives, w.keys, w.score, w.coins, w.moves, w.won, w.dead, !!w.flip, JSON.stringify(w.en), JSON.stringify(w.chg)];
const empty = () => G.cleanLab(null);

describe('replay is the same game again', () => {
  const setups = [
    ['top-down with a chasing enemy', () => level(), [R, R, R, D, R, R, R, 'ArrowUp']],
    ['side view with gravity and a jump rule', () => level({ gameType: 'platformer', gridW: 8, gridH: 6, tiles: rows(['........', '.Pc.....', '========', '...E....', '========', '......F.']), events: { player: [{ trigger: 'onKey', param: 'Space', action: 'jump', actionParam: '3' }] } }), [R, 'Space', R, R, L, 'Space', R, R, R, R]],
    ['random enemies, a switch, a gate and a rule with a condition', () => level({ tiles: rows(['########', '#PgSgGF#', '#ggEggg#', '#gcgggg#', '########']), rules: { lives: 5, chase: 0 }, events: { enemy: [{ trigger: 'onStart', param: '', action: 'move', actionParam: 'random' }], player: [{ trigger: 'onTimer', param: '3', action: 'loseLife', actionParam: '', cond: { k: 'livesMin', n: 2 } }] } }), [R, R, L, D, R, R, 'ArrowUp', R, R, D, L]],
    ['crates', () => level({ gameType: 'puzzle', tiles: rows(['########', '#PCgxgF#', '#gggggg#', '#gggggg#', '########']) }), [R, R, D, R, R, R, 'ArrowUp']]
  ];
  it.each(setups)('%s: every step matches, twice, from the saved keys alone', (_, make, keys) => {
    const l = make();
    const real = game(l, keys);
    expect(real.length).toBeGreaterThan(5);
    const lab = G.addRun(empty(), l, last(real), 'quit', 'me');
    // Through JSON, as a save would.
    const back = G.cleanLab(JSON.parse(JSON.stringify(lab)));
    const run = back.runs[0];
    const once = G.replay(G.verLevel(back.vers[run.v]), run.in, run.sl);
    const twice = G.replay(G.verLevel(back.vers[run.v]), run.in, run.sl);
    expect(once.map(picture)).toEqual(real.map(picture));
    expect(twice.map(picture)).toEqual(once.map(picture));
  });

  it('replays with the lives the game started with (carried over from the level before)', () => {
    const l = level({ rules: { lives: 3 } });
    const real = game(l, [R, R], 1);
    expect(last(real).dead).toBe(true);
    const lab = G.addRun(empty(), l, last(real), 'dead', 'me');
    expect(lab.runs[0].sl).toBe(1);
    expect(last(G.replay(G.verLevel(lab.vers[lab.runs[0].v]), lab.runs[0].in, lab.runs[0].sl)).dead).toBe(true);
  });
});

describe('the log', () => {
  it('keeps the last 30 games, drops versions nobody uses, and a game with no moves is not a playtest', () => {
    let lab = empty();
    const base = level();
    expect(G.addRun(lab, base, last(game(base, [])), 'quit', 'me').runs.length).toBe(0);
    for (let i = 0; i < 40; i++) {
      const l = level({ rules: { lives: 1 + (i % 9), chase: i % 4 } });
      lab = G.addRun(lab, l, last(game(l, [R])), 'quit', 'me');
    }
    expect(lab.runs.length).toBe(30);
    expect(lab.runs[29].n).toBe(40);
    expect(Object.keys(lab.vers).every((s) => lab.runs.some((r) => r.v === s))).toBe(true);
    expect(JSON.stringify(lab).length).toBeLessThan(40000);
  });

  it('the same layout is the same version; one changed square, rule or life is a new one', () => {
    const sig = G.verSig(level());
    expect(G.verSig(level({ name: 'renamed' }))).toBe(sig);
    expect(G.verSig(level({ rules: { lives: 3 } }))).toBe(sig);
    expect(G.verSig(level({ rules: { lives: 4 } }))).not.toBe(sig);
    expect(G.verSig(level({ tiles: Object.assign(rows(MAP), { '1,3': 'coin' }) }))).not.toBe(sig);
    expect(G.verSig(level({ events: { player: [{ trigger: 'onCollide', param: 'coin', action: 'loseLife', actionParam: '' }] } }))).not.toBe(sig);
  });

  it('two levels with the same map keep their playtests apart', () => {
    const a = level(); const b = level({ id: 'lv2' });
    let lab = G.addRun(empty(), a, last(game(a, [R])), 'quit', 'me');
    lab = G.addRun(lab, b, last(game(b, [R, R])), 'quit', 'me');
    expect(G.versionsOf(lab, 'lv1').length).toBe(1);
    expect(G.versionsOf(lab, 'lv2').length).toBe(1);
    expect(G.stats(lab, G.sigIn(lab, b)).runs).toBe(1);
  });
});

describe('totals', () => {
  it('heat and numbers add up to what happened in the games', () => {
    const l = level({ rules: { lives: 5, chase: 0 }, events: { enemy: [{ trigger: 'onStart', param: '', action: 'stop', actionParam: '' }] } });
    let lab = empty();
    const a = last(game(l, [R, R, R, R, R])); // over the spikes, wins in 5
    const b = last(game(l, [R, R, L, R])); // the spikes twice, then stops
    expect([a.won, a.hurts, b.hurts]).toEqual([true, 1, 2]);
    lab = G.addRun(lab, l, a, 'won', 'other');
    lab = G.addRun(lab, l, b, 'quit', 'me');
    const sig = G.sigIn(lab, l); const h = G.heat(lab, sig);
    expect(h.runs).toBe(2);
    expect(h.hurt).toEqual({ '3,1': 3 });
    expect(h.what['3,1']).toEqual({ spikes: 3 });
    expect(Object.values(h.walk).reduce((x, y) => x + y, 0)).toBe(a.moves + b.moves);
    expect(h.walk['3,1']).toBe(3);
    const s = G.stats(lab, sig);
    expect([s.runs, s.won, s.quit, s.dead, s.others]).toEqual([2, 1, 1, 0, 1]);
    expect([s.lost, s.moves]).toEqual([1.5, 5]);
    expect([s.worst.x, s.worst.y, s.worst.n]).toEqual([3, 1, 3]);
  });
});

describe('mounted lab', () => {
  const start = (extra) => Object.assign({ tab: 'play', gridW: 8, gridH: 5, tiles: rows(MAP), rules: { lives: 5, chase: 0 } }, extra || {});
  const says = () => host.querySelector('[data-gs-replay-text]').textContent;

  it('a finished game is logged once, and Stop logs an unfinished one', async () => {
    await mount(start());
    await click(btn(/Start Game/));
    await press([R, R, R, R, R]);
    expect(latest.playWon).toBe(true);
    expect(latest.lab.runs.map((r) => [r.r, r.m, r.in])).toEqual([['won', 5, 'RRRRR']]);
    await press([R, R]);
    expect(latest.lab.runs.length).toBe(1);
    await click(btn(/Play Again/));
    await press([D, R]);
    await click(btn(/Stop/));
    expect(latest.lab.runs.map((r) => r.r)).toEqual(['won', 'quit']);
  });

  it('replay steps first, next, back, last and by slider, with the words for each step', async () => {
    await mount(start());
    await click(btn(/Start Game/));
    await press([R, R, R, R, R]);
    await click(host.querySelector('#gs-lab-summary'));
    await click(btn(/^Replay playtest 1$/));
    expect(says()).toMatch(/^Start: column 2, row 2\. Lives 5\./);
    await click(btn(/^Next move$/)); await click(btn(/^Next move$/));
    expect(says()).toMatch(/Move 2 of 5: right\. Now at column 4, row 2\. Lives 4/);
    await click(btn(/^Back one move$/));
    expect(says()).toMatch(/Move 1 of 5/);
    await click(btn(/^Last$/));
    expect(says()).toMatch(/Move 5 of 5.*You win/);
    expect(btn(/^Next move$/).disabled || btn(/^Next move$/).getAttribute('aria-disabled') === 'true').toBe(true);
    await setValue(host.querySelector('[data-gs-replay] input[type="range"]'), '3');
    expect(says()).toMatch(/Move 3 of 5/);
  });

  it('"Play slowly" moves by itself, stops at the end, and leaves no timer behind', async () => {
    vi.useFakeTimers();
    try {
      await mount(start());
      await click(btn(/Start Game/));
      await press([R, R, R, R, R]);
      await click(host.querySelector('#gs-lab-summary'));
      await act(async () => { vi.advanceTimersByTime(5000); });
      const before = vi.getTimerCount();
      await click(btn(/^Replay playtest 1$/));
      await act(async () => { vi.advanceTimersByTime(200); });
      await click(btn(/^Play slowly$/));
      expect(vi.getTimerCount()).toBeGreaterThan(before);
      await act(async () => { vi.advanceTimersByTime(1500); });
      expect(says()).toMatch(/Move [12] of 5/);
      for (let i = 0; i < 12; i++) await act(async () => { vi.advanceTimersByTime(1500); });
      expect(says()).toMatch(/Move 5 of 5/);
      expect(btn(/^Pause$/)).toBeUndefined();
      // Closing while it plays must stop it too.
      await click(btn(/^First$/));
      await click(btn(/^Play slowly$/));
      await click(btn(/^Close replay$/));
      await act(async () => { vi.advanceTimersByTime(200); });
      expect(vi.getTimerCount()).toBeLessThanOrEqual(before);
    } finally { vi.useRealTimers(); }
  });

  it('a plan belongs to the version it was written for, and comparing shows both versions and the changed square', async () => {
    await mount(start({ selectedTile: 'grass' }));
    await click(btn(/Start Game/));
    await press([R, R, R, R, R]);
    await click(host.querySelector('#gs-lab-summary'));
    await setValue(host.querySelector('[data-gs-lab] textarea'), 'Move the spikes');
    await click(btn(/Save the plan/));
    expect(latest.lab.notes).toEqual([{ v: latest.lab.runs[0].v, lv: 'lv1', t: 'Move the spikes' }]);
    expect(host.querySelector('[data-gs-compare]')).toBeNull();
    await click(host.querySelector('#gs-tab-map'));
    await click(grid().children[8 + 3]);
    await click(btn(/^▶️ Play this level$|Play this level/));
    await press([R, R, R, R, R]);
    const cmp = host.querySelector('[data-gs-compare]');
    expect(cmp.textContent).toContain('Move the spikes');
    expect(cmp.textContent).toMatch(/Column 4, row 2: Spikes became Grass/);
    const row = [...cmp.querySelectorAll('tbody tr')].find((tr) => /Lives lost per playtest/.test(tr.textContent));
    expect([...row.children].slice(1).map((c) => c.textContent)).toEqual(['1', '0']);
    expect(cmp.textContent).toMatch(/only 1 playtest/);
  });

  it('marks on the map have a number, a pattern and words, and never share the map with the Danger Map numbers', async () => {
    await mount(start({ tab: 'play' }));
    await click(btn(/Start Game/));
    await press([R, R, R, R, R]);
    await click(host.querySelector('#gs-lab-summary'));
    await click(btn(/Show them on the map/));
    const cell = () => grid().children[8 + 3];
    expect(latest.tab).toBe('map');
    expect(cell().querySelector('.gs-danger-num').textContent).toBe('✕1');
    expect(cell().style.backgroundImage).toMatch(/repeating-linear-gradient/);
    expect(cell().getAttribute('aria-label')).toMatch(/lives lost here/);
    await click(btn(/Where players walked/));
    const total = [...grid().querySelectorAll('.gs-danger-num')].reduce((a, e) => a + Number(e.textContent), 0);
    expect(total).toBe(5);
    const danger = [...host.querySelectorAll('label')].find((l) => /Danger Map/.test(l.textContent)).querySelector('input');
    await click(danger);
    expect([latest.showDanger, latest.mapHeat]).toEqual([true, null]);
    await click(btn(/Where lives were lost/));
    expect([latest.showDanger, latest.mapHeat]).toEqual([false, 'lost']);
    // Both on in an old save: only the playtest marks are drawn.
    await act(async () => { root.unmount(); }); root = ReactDOMClient.createRoot(host);
    await mount(Object.assign({}, latest, { showDanger: true, rules: { lives: 5, chase: 3 } }));
    expect([...grid().querySelectorAll('.gs-danger-num')].every((e) => /^✕?\d+$/.test(e.textContent))).toBe(true);
    expect(host.textContent).not.toContain('Red = an enemy can chase you there');
  });

  it('gives no XP for playing the same version again and again', async () => {
    const awardStemXP = vi.fn();
    await mount(start(), { awardStemXP });
    await click(btn(/Start Game/));
    await press([R, R, R, R, R]);
    const once = awardStemXP.mock.calls.length;
    for (let i = 0; i < 3; i++) { await click(btn(/Play Again/)); await press([R, R, R, R, R]); }
    expect(awardStemXP.mock.calls.length).toBe(once);
  });
});
