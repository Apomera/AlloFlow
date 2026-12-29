// "Build your own universe" in the Universe time-lapse (2026-12-26): learners change dark matter,
// dark energy and the starting ripples, predict, and compare a real gravity run with ours.
//
// UNIVERSE_TOOL_UNDER_TEST points the suite at another copy, for mutation checks.
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const TOOL = process.env.UNIVERSE_TOOL_UNDER_TEST || 'stem_lab/stem_tool_universe.js';
let pure;
function load() { resetStemLab(); const config = loadTool(TOOL, 'universe'); pure = window.__universePure; return config; }
const recipe = (key) => pure.universeRecipe(pure.universeMixFromKey(key));
const grow = (mix) => { const keys = []; for (const step of pure.universeGravitySim(32, 42, mix)) if (step && step.kind === 'key') keys.push(step); return keys; };
const parse = (html) => { const host = document.createElement('div'); host.innerHTML = html; return host; };
const show = (data) => parse(renderTool('universe', { universe: { tutorialDismissed: true, cosmicTime: 13.8, ...data } }));

beforeEach(() => { vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null); load(); });
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe('The recipes', () => {
  it('leaves our own universe exactly as it was', () => {
    const ours = recipe('ours-ours-ours');
    expect(ours.sizeAt(13.8)).toBeCloseTo(1, 3);
    expect(ours.firstStars).toBeCloseTo(0.2, 2);
    const plain = grow(undefined)[8], mixed = grow(ours.sim)[8];
    let apart = 0; for (let i = 0; i < plain.data.length; i++) apart = Math.max(apart, Math.abs(plain.data[i] - mixed.data[i]) / (i % 4 === 3 ? Math.max(1, plain.data[i]) : 1));
    expect(apart, 'the same recipe gives the same universe').toBeLessThan(0.02);
  });

  it('makes a bigger universe with more dark energy and a smaller one with none', () => {
    const size = (key) => recipe(key).sizeAt(13.8);
    expect(size('ours-none-ours')).toBeCloseTo(0.861, 2);
    expect(size('ours-ours-ours')).toBeLessThan(size('ours-three-ours'));
    expect(size('ours-three-ours')).toBeLessThan(size('ours-ten-ours'));
    expect(size('ours-ten-ours')).toBeGreaterThan(2);
    // The starting ripples change what grows, not how space expands.
    expect(size('ours-ours-strong')).toBeCloseTo(size('ours-ours-faint'), 6);
  });

  it('matches the exact answer for a universe with matter and no dark energy', () => {
    // Matter alone: size grows as age to the power 2/3. sizeAt is relative to ours, so ours is put back in.
    const none = recipe('ours-none-ours'), size = (age) => none.sizeAt(age) * pure.universeScaleFactor(age);
    expect(size(10) / size(5)).toBeCloseTo(Math.pow(2, 2 / 3), 2);
    expect(size(12) / size(1.5)).toBeCloseTo(4, 1);
  });

  it('lights the first stars earlier with more dark matter, and not at all without it', () => {
    const stars = (key) => recipe(key).firstStars;
    expect(stars('none-ours-ours')).toBe(null);
    expect(stars('double-ours-ours')).toBeLessThan(stars('ours-ours-ours'));
    expect(stars('half-ours-ours')).toBeGreaterThan(stars('ours-ours-ours'));
    expect(stars('ours-ours-strong')).toBeLessThan(stars('ours-ours-ours'));
    expect(stars('ours-ours-faint')).toBeGreaterThan(5);
  });

  it('names an outcome for every recipe a learner can pick', () => {
    const { dark, push, ripple } = pure.UNIVERSE_LAB_CHOICES, seen = new Set();
    dark.forEach(([a]) => push.forEach(([b]) => ripple.forEach(([c]) => {
      const made = recipe([a, b, c].join('-'));
      expect([made.sizeAt(13.8), made.clumps, made.sim.end].every((n) => Number.isFinite(n) && n > 0), made.key).toBe(true);
      seen.add(pure.universeOutcome(made));
    })));
    expect([...seen].sort()).toEqual(['crowded', 'few', 'late', 'like', 'none']);
    expect(pure.universeOutcome(recipe('ours-ours-ours'))).toBe('like');
  });

  it('gives every challenge an answer, and none away for our own recipe', () => {
    const solved = (key) => pure.UNIVERSE_LAB_MISSIONS.filter((m) => m.test(recipe(key))).map((m) => m.id);
    expect(solved('ours-ours-ours')).toEqual([]);
    expect(solved('none-ours-ours')).toEqual(['dark']);
    expect(solved('ours-ten-ours')).toContain('big');
    expect(solved('ours-ours-strong')).toEqual(['early']);
    expect(solved('double-ten-ours')).toContain('cancel');
    expect(solved('double-ours-ours'), 'one change is not two').not.toContain('cancel');
  });
});

describe('The runs', () => {
  let dense;
  beforeAll(() => { load(); dense = {}; ['ours-ours-ours', 'none-ours-ours', 'double-ours-ours', 'ours-ten-ours', 'double-ten-ours'].forEach((key) => { dense[key] = grow(recipe(key).sim).map((k) => k.dense); }); }, 60000);
  const word = (key) => pure.universeClumpWord(dense[key][8], dense['ours-ours-ours'][8]);

  it('stay smooth with no dark matter, and pile up with more', () => {
    expect(dense['none-ours-ours'][8]).toBe(0);
    expect(word('none-ours-ours')).toBe('less');
    expect(word('double-ours-ours')).toBe('more');
    expect(word('ours-ten-ours')).toBe('less');
  });

  it('let two changes cancel out, as the puzzle promises', () => { expect(word('double-ten-ours')).toBe('same'); });

  it('start with no dense knots anywhere and never lose them later', () => {
    Object.entries(dense).forEach(([key, share]) => { expect(share[0], key).toBe(0); share.forEach((s, i) => { expect(s).toBeLessThan(1); if (i) expect(s, key + ' snapshot ' + i).toBeGreaterThanOrEqual(share[i - 1] - 0.005); }); });
  });
});

describe('The panel', () => {
  // Runs the coarse simulation on this thread, as a device without workers would.
  async function withPanel(data, check, options = {}) {
    const { act } = React, said = []; let latest;
    vi.stubGlobal('Worker', options.Worker || class { constructor() { throw new Error('blocked'); } });
    const config = load(), host = document.createElement('div'); document.body.appendChild(host);
    const root = ReactDOMClient.createRoot(host); globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    function Harness() { const [toolData, setToolData] = React.useState({ universe: { tutorialDismissed: true, cosmicTime: 5, labOpen: true, ...data } }); latest = toolData.universe; return config.render(makeCtx({ toolData, setToolData, announceToSR: (text) => said.push(text) })); }
    const button = (name) => [...host.querySelectorAll('button')].find((b) => b.textContent === name);
    const press = (el) => act(async () => { el.click(); });
    const until = async (test, ms = 120000) => { const end = Date.now() + ms; while (!test()) { if (Date.now() > end) throw new Error('waited too long for: ' + test); await act(async () => { await new Promise((r) => setTimeout(r, 40)); }); } };
    try { await act(async () => root.render(React.createElement(Harness))); await check({ host, said, button, press, until, data: () => latest }); }
    finally { await act(async () => root.unmount()); host.remove(); }
  }
  const pick = (host, name, value) => host.querySelector('input[name="universe-lab-' + name + '"][value="' + value + '"]');

  it('goes from recipe, to prediction, to a finished universe, and keeps the result', async () => {
    await withPanel({}, async ({ host, said, button, press, until, data }) => {
      expect(button('Grow this universe').disabled, 'nothing to compare yet').toBe(true);
      await press(pick(host, 'dark', 'none'));
      await press(pick(host, 'guess', 'more'));
      await press(button('Grow this universe'));
      expect(data().cosmicTime).toBe(13.8);
      expect(pick(host, 'guess', 'less').disabled, 'no changing the prediction once it runs').toBe(true);
      await until(() => host.querySelector('.uni-lab-result'));
      const result = host.querySelector('.uni-lab-result').textContent;
      expect(result).toContain('No galaxies.'); expect(result).toContain('Not yet'); expect(result).toContain('0.54×');
      expect(result).toContain('You predicted “More clumped than ours”. The run shows: less clumped than ours.');
      expect(result, 'the coarser run says so').toContain('smaller simulation');
      expect(host.querySelectorAll('.uni-lab-maps canvas[aria-label]').length).toBe(2);
      expect(data().labDone).toEqual(['dark']);
      expect(data().labLog).toEqual([{ k: 'none-ours-ours', dense: 0, guess: 'more' }]);
      expect(said.filter((text) => text.startsWith('Your universe is ready.')).length, 'announced once').toBe(1);
      await press(button('Stop comparing'));
      expect(host.querySelector('.uni-lab-result')).toBe(null);
      expect(data().labLog.length, 'the record stays').toBe(1);
    });
  }, 240000);

  it('says so when a run fails, instead of comparing a coarse universe with a detailed one', async () => {
    // Ours finishes in detail in its worker; the second worker is refused.
    let made = 0;
    class Once { constructor() { if (made++) throw new Error('blocked'); } terminate() {} postMessage() { setTimeout(() => { this.onmessage({ data: { kind: 'seeds', N: 64 } }); for (let i = 0; i < 9; i++) this.onmessage({ data: { kind: 'key', index: i, a: (i + 1) / 9, dense: i / 40, growth: 1, data: new Float32Array(4) } }); }, 0); } }
    const revoke = vi.fn();
    let urlId = 0;
    vi.stubGlobal('URL', class extends URL {
      static createObjectURL() { return 'blob:test' + (++urlId); }
      static revokeObjectURL(url) { revoke(url); }
    });
    await withPanel({ labMix: { dark: 'double' } }, async ({ host, button, press, until, data }) => {
      await press(button('Grow this universe'));
      await until(() => /could not finish that universe/.test(host.querySelector('[aria-labelledby="universe-lab-title"]').textContent), 5000);
      expect(host.querySelector('.uni-lab-result')).toBe(null);
      expect(data().labLog || []).toEqual([]);
      expect(button('Grow this universe').disabled, 'they can try again').toBe(false);
      expect(revoke).toHaveBeenCalledWith('blob:test2');
    }, { Worker: Once });
  });

  it('survives damaged saved work', () => {
    const host = show({ labOpen: true, labMix: 'junk', labShown: { a: 1 }, labLog: [null, 7, { k: 'x-y-z', dense: 1 }, { k: 'none-ours-ours', dense: 0 }, { k: 'half-ours-ours', dense: 0.028 }], labDone: ['dark', 'bogus', null], labSplit: 'wide', labGuess: {} });
    expect(host.querySelectorAll('.uni-lab-log tbody tr').length).toBe(2);
    expect(host.querySelector('.uni-lab-goals h4').textContent).toBe('Challenges: 1 of 4 done');
    expect([...host.querySelectorAll('.uni-lab-dials input[checked]')].map((i) => i.value)).toEqual(['ours', 'ours', 'ours']);
    ['labLog', 'labDone', 'labMix', 'labSplit'].forEach((field) => [null, 3, 'x', [], {}].forEach((value) => expect(() => show({ labOpen: true, [field]: value }), field).not.toThrow()));
  }, 240000);

  it('starts closed, so the time-lapse opens as before', () => {
    const host = show({});
    expect(host.querySelector('[aria-controls="universe-lab-body"]').getAttribute('aria-expanded')).toBe('false');
    expect(host.querySelector('.uni-lab-body, .uni-split')).toBe(null);
  });
});

describe('The soundtrack', () => {
  it('is off until asked for, whatever was saved', () => {
    const button = (data) => [...show(data).querySelectorAll('.uni-scene-toolbar button')].find((b) => b.textContent === 'Soundtrack');
    expect(button({}).getAttribute('aria-pressed')).toBe('false');
    expect(button({ soundStamp: 5, sound: true }).getAttribute('aria-pressed')).toBe('false');
  });

  it('follows the story: fog first, bells for the first stars, wind only near Earth', () => {
    const at = pure.universeSoundMix;
    expect(at(0.2, 0).fog).toBeGreaterThan(0.9); expect(at(0.45, 0).fog).toBe(0);
    expect(at(0.45, 0).bells).toBe(0); expect(at(1, 0).bells).toBeGreaterThan(0.9); expect(at(4, 0).bells).toBe(0);
    expect(at(4.6, 0).wind).toBe(0); expect(at(4.6, 3).wind).toBe(1);
    expect(at(13.9, 0).end).toBe(1); expect(at(13.9, 0).pad).toBe(0);
    for (let t = 0; t < 14; t += 0.05) Object.values(at(t, t % 3)).forEach((v) => { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(1); });
  });
});
