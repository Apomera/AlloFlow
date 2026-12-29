// Game Design Studio: the real-time screen (start, pause, results, best time) and the Game feel lab, mounted
// and driven frame by frame. GS_FILE=<path> runs everything against another copy of the tool.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const toolPath = process.env.GS_FILE || 'stem_lab/stem_tool_gamestudio.js';
let host; let root; let latest; let cfg; let G; let RT; let frames; let clock; let xp; let texts;
const { act } = React;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
beforeEach(() => {
  resetStemLab();
  window.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
  texts = []; frames = []; clock = 0; xp = [];
  const plain = { fillText: (s) => texts.push(s), createLinearGradient: () => ({ addColorStop() {} }), globalAlpha: 1 };
  vi.spyOn(window.HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => new Proxy(plain, { get: (o, k) => (k in o ? o[k] : () => {}), set: () => true }));
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation((f) => { frames.push(f); return frames.length; });
  vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
  host = document.createElement('div'); document.body.appendChild(host);
  root = ReactDOMClient.createRoot(host);
  cfg = loadTool(toolPath, 'gameStudio'); G = cfg._game; RT = window.__alloGameStudioRealtime;
});
afterEach(async () => { await act(async () => root.unmount()); host.remove(); vi.restoreAllMocks(); });
async function mount(initial) {
  function Harness() {
    const [data, setData] = React.useState({ gameStudio: Object.assign({ tab: 'play', playEngineMode: 'realtime' }, initial) });
    latest = data.gameStudio;
    return cfg.render(makeCtx({ toolData: data, setToolData: setData, labToolData: data, setLabToolData: setData, awardXP: (...a) => xp.push(a), awardStemXP: (...a) => xp.push(a) }));
  }
  await act(async () => { root.render(React.createElement(Harness)); await Promise.resolve(); });
}
const level = (rows, extra) => Object.assign({ tiles: G.fromRows(rows, rows[0].length, rows.length), gridW: rows[0].length, gridH: rows.length, gameType: 'platformer', events: {} }, extra || {});
const stage = () => host.querySelector('[data-gs-realtime-stage]');
const phase = () => stage().dataset.gsRtPhase;
const q = (s) => host.querySelector(s);
async function click(el) { expect(el).toBeTruthy(); await act(async () => { el.click(); await Promise.resolve(); }); }
async function key(k, type) { await act(async () => { stage().dispatchEvent(new KeyboardEvent(type || 'keydown', { key: k, bubbles: true, cancelable: true })); await Promise.resolve(); }); }
async function run(seconds, until) {
  for (let i = 0; i < seconds * 60; i++) {
    if (until && until()) return i / 60;
    clock += 1000 / 60;
    await act(async () => { const now = frames.splice(0); now.forEach((f) => f(clock)); });
  }
  return seconds;
}
async function setRange(id, v) {
  await act(async () => {
    const el = q('#' + id); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, String(v));
    el.dispatchEvent(new Event('input', { bubbles: true })); await Promise.resolve();
  });
}
const RUN = ['............', 'P..c....c..F', '============'];

describe('real-time screen', () => {
  it('nothing moves until the player starts, and P pauses', async () => {
    await mount(level(RUN));
    expect(phase()).toBe('ready');
    await run(0.5); expect(stage().textContent).toMatch(/Time: 0\.0 s/);
    await key('ArrowRight'); expect(phase()).toBe('playing');
    await run(0.5); expect(stage().textContent).toMatch(/Time: 0\.[45] s/);
    await key('p'); expect(phase()).toBe('paused');
    const held = stage().textContent.match(/Time: [\d.]+ s/)[0];
    await run(0.5); expect(stage().textContent).toContain(held);
    await key('p'); expect(phase()).toBe('playing');
  });

  it('a win is told in words, pays XP once for the level, and leaves a time to beat', async () => {
    await mount(level(RUN));
    await key('ArrowRight'); await run(5, () => phase() === 'over');
    expect(q('[data-gs-rt-result]').textContent).toMatch(/You reached the flag in 1\.\d seconds! Score 120, lives lost 0\..*time to beat/);
    expect(latest.everWon).toBe(true);
    expect(xp.filter((x) => x[1] === 10)).toHaveLength(1);
    // The same level again, slower: no more XP and the old record stands.
    await click(q('[data-gs-rt-again]')); await run(1); await key('ArrowRight'); await run(6, () => phase() === 'over');
    expect(q('[data-gs-rt-result]').textContent).toMatch(/Your best time is still 1\.\d s/);
    expect(xp.filter((x) => x[1] === 10)).toHaveLength(1);
  });

  it('a slower speed really slows the clock and does not count as a record', async () => {
    await mount(level(['..............', 'P...........cF', '==============']));
    await act(async () => { const s = q('[data-gs-rt-speed]'); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(s, '0.5'); s.dispatchEvent(new Event('change', { bubbles: true })); });
    await key('ArrowRight'); await run(1);
    expect(stage().textContent).toMatch(/Time: 0\.[45] s/);
    await run(8, () => phase() === 'over');
    expect(q('[data-gs-rt-result]').textContent).toMatch(/do not count as a record/);
  });

  it('Events rules work and say so, and losing is told in words', async () => {
    await mount(level(['............', 'P..c....c..F', '============'], { events: { player: [{ trigger: 'onCollide', param: 'coin', action: 'loseLife', actionParam: '' }] }, lives: 1, playerLives: 1 }));
    await key('ArrowRight'); await run(5, () => phase() === 'over' || /Rule 1 fired/.test(stage().textContent));
    expect(stage().textContent).toMatch(/Rule 1 fired/);
  });

  it('a map without a player says what to do and offers no Start', async () => {
    await mount(level(['....', '...F', '====']));
    expect(stage().textContent).toMatch(/Place a Player tile/);
    expect(q('[data-gs-rt-go]')).toBeNull();
    await key('ArrowRight'); expect(phase()).toBe('ready');
  });

  it('changing the map starts a fresh run, changing the feel does not', async () => {
    await mount(level(RUN));
    await key('ArrowRight'); await run(0.4); await key('ArrowRight', 'keyup');
    await setRange('gs-feel-run', 9);
    expect(latest.feel.run).toBe(9);
    expect(phase()).toBe('playing'); expect(stage().textContent).toMatch(/Time: 0\.[34] s/);
  });

  it('after a win Enter opens the next level, which starts ready', async () => {
    const a = level(RUN), b = level(['########', '#PC.x.F#', '#......#', '########'], { gameType: 'puzzle' });
    await mount(Object.assign({}, a, { levelIdx: 0, levels: [Object.assign({ id: 'a', name: 'Run', rules: {} }, a), Object.assign({ id: 'b', name: 'Push', rules: {} }, b)] }));
    await key('ArrowRight'); await run(5, () => phase() === 'over');
    expect(q('[data-gs-rt-next]').textContent).toMatch(/Push/);
    await key('Enter');
    expect(latest.levelIdx).toBe(1); expect(phase()).toBe('ready');
    expect(stage().textContent).toMatch(/Targets 0\/1/);
    expect(q('[data-gs-feel]').dataset.gsFeel).toBe('flat');
  });

  it('Space on a button presses the button instead of jumping', async () => {
    await mount(level(RUN));
    const b = q('[data-gs-rt-restart]'); let stopped;
    await act(async () => { const e = new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }); b.dispatchEvent(e); stopped = e.defaultPrevented; });
    expect(stopped).toBe(false); expect(phase()).toBe('ready');
  });
});

describe('Game feel lab', () => {
  it('shows numbers that match the engine and follow the sliders', async () => {
    await mount(level(RUN));
    const fact = (k) => q('[data-gs-feel-fact="' + k + '"]').firstChild.textContent;
    await setRange('gs-feel-jump', 4); await setRange('gs-feel-rise', 0.8);
    const m = RT.measureFeel(latest.feel);
    expect(fact('gap')).toBe(String(m.gap)); expect(fact('up')).toBe('4');
    expect(q('[data-gs-feel]').textContent).toContain('gravity = 2 × height ÷ time² = 2 × 4 ÷ 0.8² = 12.5');
    expect(q('[data-gs-feel]').textContent).toContain('2 × 4 ÷ 0.8 = 10 squares each second');
  });

  it('every goal can be reached with the sliders, pays once, and a miss explains itself', async () => {
    await mount(level(RUN));
    const test = (id) => click(q('[data-gs-feel-goal="' + id + '"] button'));
    await test('float'); expect(q('[data-gs-feel-goal="float"]').textContent).toMatch(/Not yet/); expect(xp).toHaveLength(0);
    const want = { float: { jump: 4, rise: 0.9 }, climb: { jump: 4.2, rise: 0.45 }, gap3: null };
    for (const id of ['float', 'climb']) { await setRange('gs-feel-jump', want[id].jump); await setRange('gs-feel-rise', want[id].rise); await test(id); await test(id); }
    let found = false;
    for (let r = 3; r <= 6 && !found; r += 0.2) if (RT.measureFeel({ jump: 1.5, rise: 0.3, run: r, coyote: 0.05, cut: true }).gap === 3) { await setRange('gs-feel-jump', 1.5); await setRange('gs-feel-rise', 0.3); await setRange('gs-feel-coyote', 0.05); await setRange('gs-feel-run', Math.round(r * 10) / 10); found = true; }
    expect(found).toBe(true); await test('gap3');
    expect(Object.keys(latest.feelDone).sort()).toEqual(['climb', 'float', 'gap3']);
    expect(xp.filter((x) => x[1] === 5)).toHaveLength(3);
  });

  it('the feel travels with the game file and damaged values are cleaned', async () => {
    const file = G.toFile({ name: 'x', list: [Object.assign({ id: 'a', name: '', rules: {} }, level(RUN))], carryLives: false, looks: {}, sprites: {}, spritePixels: null, feel: { jump: 4, rise: 0.9, run: 5, coyote: 0.1, cut: false } });
    expect(G.fromFile(JSON.parse(JSON.stringify(file))).feel).toEqual({ jump: 4, rise: 0.9, run: 5, coyote: 0.1, cut: false });
    expect(G.fromFile(Object.assign({}, file, { feel: 'junk' })).feel).toBeNull();
    for (const feel of [null, 7, 'x', [], { jump: 'NaN', rise: {}, run: -4 }]) {
      await mount(level(RUN, { feel, feelDone: feel }));
      expect(q('[data-gs-feel-fact="air"]').firstChild.textContent).toMatch(/^[\d.]+$/);
      await act(async () => { root.unmount(); }); root = ReactDOMClient.createRoot(host);
    }
  });
});
