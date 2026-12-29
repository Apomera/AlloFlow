// Path Finder: the searches keep their promises on hundreds of random maps, the sample maps show what the
// words say, the drawing follows the steps, and the building goals are paid once, only on the student's own map.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { React, ReactDOMClient, loadTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const { act } = React;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let cfg; let P; let G;

beforeEach(() => {
  resetStemLab();
  cfg = loadTool('stem_lab/stem_tool_gamestudio.js', 'gameStudio');
  P = cfg._path; G = cfg._game;
});

const tilesOf = (rows) => G.fromRows(rows, rows[0].length, rows.length);
const gridOf = (rows) => P.grid(tilesOf(rows), rows[0].length, rows.length);

// An independent answer: flood outward in rings and count them.
function shortest(rows) {
  const H = rows.length; const W = rows[0].length;
  let ring = []; const seen = new Set();
  rows.forEach((row, y) => [...row].forEach((c, x) => { if (c === 'P') { ring.push([x, y]); seen.add(x + ',' + y); } }));
  for (let n = 0; ring.length; n++) {
    if (ring.some(([x, y]) => rows[y][x] === 'F')) return { steps: n };
    const next = [];
    for (const [x, y] of ring) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx; const ny = y + dy; const k = nx + ',' + ny;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H || '#w=LCDG^N'.includes(rows[ny][nx]) || seen.has(k)) continue;
      seen.add(k); next.push([nx, ny]);
    }
    ring = next;
  }
  return { steps: -1, reached: seen.size };
}
function randomMap(seed) {
  let s = seed * 7919;
  const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  const W = 4 + Math.floor(rnd() * 12); const H = 4 + Math.floor(rnd() * 10); const dense = rnd() * 0.5;
  const rows = Array.from({ length: H }, () => Array.from({ length: W }, () => (rnd() < dense ? '#wLD^=C'[Math.floor(rnd() * 7)] : '.gcEk'[Math.floor(rnd() * 5)])));
  const a = Math.floor(rnd() * W * H); let b = Math.floor(rnd() * W * H); if (b === a) b = (a + 1) % (W * H);
  rows[Math.floor(a / W)][a % W] = 'P'; rows[Math.floor(b / W)][b % W] = 'F';
  return rows.map((r) => r.join(''));
}

describe('the three searches', () => {
  it('spread and smart always find a shortest way, and every way is walkable', () => {
    let fooled = 0; let blocked = 0;
    for (let seed = 1; seed <= 400; seed++) {
      const rows = randomMap(seed); const g = gridOf(rows); const race = P.race(g); const truth = shortest(rows);
      for (const kind of P.KINDS) {
        const r = race[kind]; const note = seed + ' ' + kind;
        expect(new Set(r.order).size, note).toBe(r.order.length); // no square is checked twice
        expect(r.found, note).toBe(truth.steps >= 0);
        if (!r.found) { expect(r.checked, note).toBe(truth.reached); continue; }
        expect(r.path[0], note).toBe(g.start);
        r.path.forEach((k, i) => {
          expect(g.wall[k], note).toBeUndefined();
          if (i) { const [x, y] = k.split(',').map(Number); const [u, v] = r.path[i - 1].split(',').map(Number); expect(Math.abs(x - u) + Math.abs(y - v), note).toBe(1); }
        });
        if (kind !== 'rush') expect(P.len(r), note).toBe(truth.steps);
        else expect(P.len(r), note).toBeGreaterThanOrEqual(truth.steps);
      }
      if (truth.steps < 0) blocked++;
      else {
        if (P.len(race.rush) > truth.steps) fooled++;
        expect(race.smart.checked, 'smart ' + seed).toBeLessThanOrEqual(race.spread.checked);
      }
    }
    // The random maps really covered both cases.
    expect(fooled).toBeGreaterThan(10); expect(blocked).toBeGreaterThan(10);
  });

  it('the sample maps show what the words promise', () => {
    const race = (id) => P.race(gridOf(P.MAPS[id]));
    const goals = (r) => P.GOALS.filter((goal) => goal.ok(r)).map((goal) => goal.id);
    const open = race('open'); const trap = race('trap'); const maze = race('maze');
    expect(open.smart.checked * 3).toBeLessThan(open.spread.checked);
    expect(P.len(open.rush)).toBe(P.len(open.spread));
    expect(P.len(trap.rush)).toBeGreaterThan(P.len(trap.spread));
    expect(maze.spread.found).toBe(true);
    expect(goals(trap)).toContain('fool');
    expect(goals(P.race(gridOf(['P.........F', '###########', '...........', '...........'])))).toEqual(['tie']);
  });

  it('a map without a player or a flag gives an empty search, not a crash', () => {
    for (const rows of [['....', '....', '....', '....'], ['P...', '....', '....', '....'], ['F...', '....', '....', '....']]) {
      expect(P.race(gridOf(rows)).smart).toMatchObject({ found: false, checked: 0 });
    }
  });
});

describe('Path Finder on screen', () => {
  let root; let host; let data; let xp;
  function mount(rows, extra) {
    data = { tab: 'pathLab', tiles: tilesOf(rows), gridW: rows[0].length, gridH: rows.length, gameType: 'topdown', ...extra }; xp = [];
    host = document.createElement('div'); document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);
    function Host() {
      const [toolData, setToolData] = React.useState({ gameStudio: data });
      data = toolData.gameStudio;
      return cfg.render({ React, toolData, setToolData, t: (key, fallback) => fallback, announceToSR() {}, awardXP: (...args) => xp.push(args), addToast() {}, a11yClick: (f) => ({ onClick: f }) });
    }
    act(() => { root.render(React.createElement(Host)); });
  }
  afterEach(() => { if (root) act(() => root.unmount()); if (host) host.remove(); root = host = null; });
  const click = (el) => { expect(el).toBeTruthy(); act(() => { el.dispatchEvent(new MouseEvent('click', { bubbles: true })); }); };
  const byLabel = (label) => host.querySelector(`button[aria-label="${label}"]`);
  const cells = (kind) => host.querySelectorAll(`[data-gs-path-cell="${kind}"]`).length;
  const type = (el, value) => act(() => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, String(value)); el.dispatchEvent(new Event('input', { bubbles: true })); });
  const text = () => host.querySelector('[data-gs-path-text]').textContent;
  const TRAP = ['............', '..########..', 'P...#...#.F.', '....#.#.#...', '......#.#...', '......#.#...', '......#.....', '..########..'];

  it('opens from Learn & Goals and steps through a search', () => {
    mount(['P..F', '....', '....', '....'], { tab: 'learn' });
    click(host.querySelector('#gs-tab-pathLab'));
    expect(data.tab).toBe('pathLab'); expect(data.lastGoal).toBe('pathLab');
    expect(cells('checked')).toBe(0);
    click(byLabel('Next check'));
    expect(text()).toMatch(/Check 1 of \d+: column 1, row 1\. It is 0 steps from the start and at least 3 from the flag\. Squares waiting: 2\./);
    expect([cells('checked'), cells('waiting')]).toEqual([1, 2]);
    click(byLabel('Last'));
    expect(text()).toMatch(/Flag found! \d+ squares checked\. The way is 3 steps long\./);
    expect(cells('path')).toBe(4);
    click(host.querySelector('[data-gs-path-kind="smart"]'));
    expect(host.querySelector('[data-gs-path-board]').dataset.gsPathBoard).toBe('0'); // a new search starts at the beginning
    click(byLabel('Last')); expect(text()).toMatch(/Flag found! 4 squares checked/);
  });

  it('pays each building goal once, and only for the own level', () => {
    mount(TRAP);
    click(host.querySelector('[data-gs-path-map="trap"]')); click(host.querySelector('[data-gs-path-race]'));
    expect(xp).toEqual([]); expect(host.querySelectorAll('[data-gs-path-row]')).toHaveLength(3);
    click(host.querySelector('[data-gs-path-map="mine"]')); click(host.querySelector('[data-gs-path-race]'));
    expect(host.querySelector('[data-gs-path-verdict]').textContent).toMatch(/was fooled/);
    expect(host.querySelector('[data-gs-path-goal="fool"]').dataset.done).toBe('yes');
    const paid = xp.length; expect(paid).toBeGreaterThan(0); expect(Object.keys(data.pathDone)).toHaveLength(paid);
    click(host.querySelector('[data-gs-path-race]')); expect(xp).toHaveLength(paid);
  });

  it('checks a count without giving the answer away', () => {
    mount(TRAP);
    const input = host.querySelector('#gs-path-count'); const said = () => host.querySelector('[data-gs-path-said]').dataset.gsPathSaid;
    click(host.querySelector('[data-gs-path-check]')); expect(said()).toBe('empty');
    type(input, 9); click(host.querySelector('[data-gs-path-check]')); expect(said()).toBe('less');
    type(input, 40); click(host.querySelector('[data-gs-path-check]')); expect(said()).toBe('more');
    expect(xp).toEqual([]);
    type(input, shortest(TRAP).steps); click(host.querySelector('[data-gs-path-check]')); expect(said()).toBe('right');
    expect(xp).toEqual([['gameStudio', 5, 'path finder: count']]);
    expect(input.value).toBe(String(shortest(TRAP).steps)); // saving the goal does not start the page again
  });

  it('works without a player or a flag, and says when there is no way', () => {
    mount(['....', '....', '....', '....']);
    expect(host.querySelector('[data-gs-path-map="mine"]')).toBeNull();
    expect(host.textContent).toMatch(/put a Player and a Flag on the map first/);
    act(() => root.unmount()); host.remove();
    mount(['P#.F', '##..', '....', '....']);
    click(byLabel('Last')); expect(text()).toMatch(/No way to the flag\. All 1 squares/);
    click(host.querySelector('[data-gs-path-race]')); expect(host.querySelector('[data-gs-path-verdict]').textContent).toMatch(/no way to the flag/);
    click(host.querySelector('[data-gs-path-engine]')); expect(host.textContent).toMatch(/It cannot be won yet/);
  });

  it('survives damaged saves', () => {
    for (const bad of [null, 5, 'x', [], { fool: 'x' }]) {
      mount(TRAP, { pathDone: bad });
      click(host.querySelector('[data-gs-path-race]'));
      expect(host.textContent).not.toMatch(/NaN|undefined/);
      act(() => root.unmount()); host.remove(); root = null;
    }
  });
});
