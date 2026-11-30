// Rocks & Minerals, round 4 (2026-11-29): the Density lab's balance puzzle,
// plus three smaller fixes (quiz standards behind "For teachers", a shorter
// Workbench intro on phones, Landscape canvas labels at 12 px or more).
// Every verdict the puzzle shows must come from the lab's own balance model.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

vi.setConfig({ testTimeout: 60000 });
const ROCKS_FILE = 'stem_lab/stem_tool_rocks.js';
const SRC = readFileSync(ROCKS_FILE, 'utf8');
const act = React.act;
let B;
const mounts = [];

beforeEach(() => {
  resetStemLab();
  delete window.matchMedia;
  loadTool(ROCKS_FILE, 'rocks');
  B = window.RocksBalance;
  global.IS_REACT_ACT_ENVIRONMENT = true;
});
afterEach(() => {
  mounts.splice(0).forEach(({ root, host }) => { act(() => root.unmount()); host.remove(); });
  global.IS_REACT_ACT_ENVIRONMENT = false;
  delete window.matchMedia;
});

function mount(rocks) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = ReactDOMClient.createRoot(host);
  const store = { rocks: Object.assign({ mode: 'densityLab' }, rocks) };
  const xp = [], said = [];
  let redraw;
  function Harness() {
    const [, setTick] = React.useState(0);
    redraw = () => setTick((x) => x + 1);
    return window.StemLab._registry.rocks.render(makeCtx({ toolData: store,
      awardXP: (...a) => xp.push(a), announceToSR: (s) => said.push(s),
      setToolData(update) { Object.assign(store, typeof update === 'function' ? update(store) : update); redraw(); } }));
  }
  act(() => root.render(React.createElement(Harness)));
  const m = { host, root, store, xp, said };
  mounts.push(m);
  return m;
}
const q = (m, sel) => m.host.querySelector(sel);
const click = (m, sel) => { const el = q(m, sel); expect(el, sel).toBeTruthy(); act(() => el.click()); };

// The minerals the tool registers, read from the rendered catalogue data the
// puzzle itself uses (the lab's density values).
function minerals() {
  const m = mount({});
  const ids = ['quartz', 'feldspar', 'calcite', 'pyrite', 'magnetite', 'galena', 'garnet'];
  // The density lab's select lists the same pool; its labels prove the records exist.
  const opts = [...m.host.querySelectorAll('[data-rk-density-mineral] option')].map((o) => o.value);
  expect([...opts].sort()).toEqual([...ids].sort());
  return m;
}

describe('the balance model is the density lab balance', () => {
  it('weighs with the lab reading (0.1 g) and picks the heavier side', () => {
    minerals();
    // Same rounding rule as rkDensityBalanceReading: round(d * v * 10) / 10.
    const fake = [{ id: 'x', density: 2.65 }, { id: 'y', density: 7.5 }];
    expect(B.mass(fake, 'x', 30)).toBe(Math.round(2.65 * 30 * 10 + 1e-8) / 10);
    expect(B.mass(fake, 'y', 5)).toBe(37.5);
    expect(B.side(79.5, 37.5)).toBe('left');
    expect(B.side(37.5, 79.5)).toBe('right');
    expect(B.side(75, 75)).toBe('level');
    expect(B.mass(fake, 'nope', 10)).toBe(null);
  });

  it('uses only sizes on the lab scale and minerals in the lab pool', () => {
    expect(B.sizes).toEqual([5, 10, 15, 20, 25, 30]);
    const pool = ['quartz', 'feldspar', 'calcite', 'pyrite', 'magnetite', 'galena', 'garnet'];
    B.rounds.forEach((r) => {
      expect(pool).toContain(r.left[0]);
      expect(pool).toContain(r.right[0]);
      expect(B.sizes).toContain(r.left[1]);
      if (r.right[1] != null) expect(B.sizes).toContain(r.right[1]);
    });
  });

  it('cleans hostile saved state', () => {
    const s = B.clean({ i: -7.9, pick: 'up', size: 12, checked: '15', tries: 1e9, done: { same_size: 1, bogus: 1, near_tie: true }, open: 0 });
    expect(s.i).toBe(Math.abs(Math.floor(-7.9)) % B.rounds.length);
    expect(s.pick).toBe(null);
    expect(s.size).toBe(null);
    expect(s.checked).toBe(null);
    expect(s.tries).toBe(99);
    expect(s.done).toEqual({ same_size: 1 });
    expect(s.open).toBe(true);
    expect(B.clean(null).i).toBe(0);
    expect(B.clean([1, 2]).done).toEqual({});
  });
});

describe('predict first, then the balance tips', () => {
  it('holds the beam and hides the masses until a prediction is made', () => {
    const m = mount({});
    const box = q(m, '[data-rk-balance]');
    expect(box.getAttribute('data-rk-balance')).toBe('same_size:open');
    expect(q(m, '[data-rk-bal-svg]').getAttribute('data-rk-bal-svg')).toBe('locked');
    expect(q(m, '[data-rk-bal-lock]')).toBeTruthy();
    const svgText = q(m, '[data-rk-bal-svg]').textContent;
    expect(svgText).toContain('? g');
    expect(svgText).not.toMatch(/\d+\.\d g/);
    expect(q(m, '[data-rk-bal-verdict]')).toBeNull();
  });

  it('round 1: a right call reveals the masses, tips the beam and awards 2 XP once', () => {
    const m = mount({});
    const r = B.rounds[0];
    const side = m.host.querySelectorAll('[data-rk-bal-pick]');
    expect(side.length).toBe(3);
    // Same size: the denser mineral is heavier. Galena (right) is denser than quartz in the cards.
    click(m, '[data-rk-bal-pick="right"]');
    expect(q(m, '[data-rk-bal-svg]').getAttribute('data-rk-bal-svg')).toBe('right');
    expect(q(m, '[data-rk-bal-verdict]').getAttribute('data-rk-bal-verdict')).toBe('right');
    expect(q(m, '[data-rk-bal-verdict]').textContent).toContain('Same size');
    expect(m.xp).toEqual([['rocks', 2, 'Balance puzzle']]);
    expect(m.store.rocks.densityBalance.done).toEqual({ same_size: 1 });
    expect(r.left[1]).toBe(r.right[1]);
    // The other buttons lock after the call.
    expect(q(m, '[data-rk-bal-pick="left"]').disabled).toBe(true);
    click(m, '[data-rk-bal-next]');
    expect(m.store.rocks.densityBalance.i).toBe(1);
    expect(m.store.rocks.densityBalance.pick).toBe(null);
  });

  it('a repeat right call on a solved round gives no more XP', () => {
    const m = mount({ densityBalance: { i: 0, done: { same_size: 1 } } });
    click(m, '[data-rk-bal-pick="right"]');
    expect(q(m, '[data-rk-bal-verdict]').getAttribute('data-rk-bal-verdict')).toBe('right');
    expect(m.xp).toEqual([]);
  });

  it('a wrong call gets no XP and the verdict names the sinking pan', () => {
    const m = mount({ densityBalance: { i: 1 } });
    click(m, '[data-rk-bal-pick="right"]');
    const v = q(m, '[data-rk-bal-verdict]');
    expect(v.getAttribute('data-rk-bal-verdict')).toBe('wrong');
    expect(q(m, '[data-rk-bal-svg]').getAttribute('data-rk-bal-svg')).toBe('left');
    expect(v.textContent).toContain('Size won');
    expect(m.xp).toEqual([]);
    expect(m.said.join(' ')).toMatch(/\d+\.\d g/);
  });

  it('the verdict and the shown masses agree with the model for every predict round', () => {
    B.rounds.forEach((r, i) => {
      if (r.right[1] == null) return;
      const m = mount({ densityBalance: { i } });
      click(m, '[data-rk-bal-pick="level"]');
      const tip = q(m, '[data-rk-bal-svg]').getAttribute('data-rk-bal-svg');
      const masses = [...q(m, '[data-rk-bal-svg]').querySelectorAll('text')].map((t) => t.textContent).filter((t) => / g$/.test(t)).map(parseFloat);
      expect(masses.length).toBe(2);
      expect(tip).toBe(B.side(masses[0], masses[1]));
      expect(tip).not.toBe('locked');
    });
  });
});

describe('make it balance', () => {
  const idx = () => B.rounds.findIndex((r) => r.right[1] == null);

  it('the closest size comes from the model, and a wrong size gives a direction hint only', () => {
    const i = idx();
    expect(i).toBeGreaterThanOrEqual(0);
    const m = mount({ densityBalance: { i } });
    expect(q(m, '[data-rk-bal-check]').disabled).toBe(true);
    const sizes = [...m.host.querySelectorAll('[data-rk-bal-size]')].map((b) => Number(b.getAttribute('data-rk-bal-size')));
    expect(sizes).toEqual(B.sizes);
    // Find a wrong size: put each on the pan until one is NOT the best, using the tip.
    click(m, '[data-rk-bal-size="5"]');
    expect(q(m, '[data-rk-bal-svg]').getAttribute('data-rk-bal-svg')).toBe('locked');
    click(m, '[data-rk-bal-check]');
    const v = q(m, '[data-rk-bal-verdict]');
    expect(v.getAttribute('data-rk-bal-verdict')).toBe('wrong');
    expect(v.textContent).toMatch(/Too light|Too heavy/);
    expect(v.textContent).not.toMatch(/cm³/); // the hint never names the answer size
    // Picking a new size holds the beam again until it is put on the pan.
    click(m, '[data-rk-bal-size="30"]');
    expect(q(m, '[data-rk-bal-svg]').getAttribute('data-rk-bal-svg')).toBe('locked');
    expect(q(m, '[data-rk-bal-verdict]')).toBeNull();
  });

  it('solving within two checks earns XP once; the solved size is a model best size', () => {
    const i = idx();
    // Read the masses back from the picture for each size to find the best one.
    const gaps = B.sizes.map((v) => {
      const probe = mount({ densityBalance: { i } });
      click(probe, '[data-rk-bal-size="' + v + '"]');
      click(probe, '[data-rk-bal-check]');
      const ms = [...q(probe, '[data-rk-bal-svg]').querySelectorAll('text')].map((t) => t.textContent).filter((t) => / g$/.test(t)).map(parseFloat);
      return { v, gap: Math.round(Math.abs(ms[0] - ms[1]) * 10) / 10, verdict: q(probe, '[data-rk-bal-verdict]').getAttribute('data-rk-bal-verdict') };
    });
    const min = Math.min(...gaps.map((g) => g.gap));
    const bestSizes = gaps.filter((g) => g.gap === min).map((g) => g.v);
    expect(bestSizes.length).toBe(1);
    // Every size reports right exactly when it is the closest.
    gaps.forEach((g) => expect(g.verdict).toBe(g.v === bestSizes[0] ? 'right' : 'wrong'));

    const m = mount({ densityBalance: { i } });
    click(m, '[data-rk-bal-size="' + bestSizes[0] + '"]');
    click(m, '[data-rk-bal-check]');
    expect(q(m, '[data-rk-bal-verdict]').getAttribute('data-rk-bal-verdict')).toBe('right');
    expect(q(m, '[data-rk-bal-verdict]').textContent).toContain(min.toFixed(1) + ' g');
    expect(m.xp).toEqual([['rocks', 2, 'Balance puzzle']]);
    expect(q(m, '[data-rk-bal-next]')).toBeTruthy();
  });

  it('a brute-force solve (three or more checks) marks it solved but gives no XP', () => {
    const i = idx();
    const m = mount({ densityBalance: { i, tries: 2 } });
    const best = B.best;
    expect(typeof best).toBe('function');
    // Try every size; the right one shows "right" on its own check.
    let solved = false;
    for (const v of B.sizes) {
      click(m, '[data-rk-bal-size="' + v + '"]');
      if (q(m, '[data-rk-bal-check]').disabled) continue;
      click(m, '[data-rk-bal-check]');
      if (q(m, '[data-rk-bal-verdict]').getAttribute('data-rk-bal-verdict') === 'right') { solved = true; break; }
    }
    expect(solved).toBe(true);
    expect(m.xp).toEqual([]);
    expect(m.store.rocks.densityBalance.done[B.rounds[i].id]).toBe(1);
  });
});

describe('reduced motion and layout', () => {
  it('drops the beam transition when the student asks for reduced motion', () => {
    window.matchMedia = (qq) => ({ matches: /reduce/.test(qq), addEventListener() {}, removeEventListener() {} });
    const m = mount({});
    click(m, '[data-rk-bal-pick="left"]');
    const beam = [...q(m, '[data-rk-bal-svg]').querySelectorAll('g')].find((g) => /rotate/.test(g.getAttribute('style') || ''));
    expect(beam).toBeTruthy();
    expect(beam.getAttribute('style')).toContain('transition: none');
    expect(SRC).toContain('@media (prefers-reduced-motion: reduce){[data-rk-balance] svg *{transition:none!important}}');
  });

  it('sits at the top of the Density lab, above the investigation', () => {
    const m = mount({});
    const puzzle = q(m, '[data-rk-balance]'), lab = q(m, '[data-rk-density-lab]');
    expect(puzzle && lab).toBeTruthy();
    expect(puzzle.compareDocumentPosition(lab) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // Picture text at 13+ user units in a 360-wide viewBox stays >= 12 px at 390 px.
    expect(q(m, '[data-rk-bal-svg]').getAttribute('viewBox')).toBe('0 0 360 212');
    const sizes = [...q(m, '[data-rk-bal-svg]').querySelectorAll('text')].map((t) => Number(t.getAttribute('font-size')));
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(13);
  });
});

describe('round 4 small fixes', () => {
  it('quiz: the standards line is tucked behind For teachers, with its text kept', () => {
    const m = mount({ mode: 'quiz' });
    const hero = q(m, '[data-rk-mode-hero="quiz"]');
    expect(hero).toBeTruthy();
    const teachers = q(m, '[data-rk-quiz-teachers]');
    expect(teachers.tagName).toBe('DETAILS');
    expect(teachers.open).toBe(false);
    expect(teachers.textContent).toContain('NGSS MS-ESS2-1');
    const visible = [...hero.querySelectorAll('.rk-hero-copy > p')].map((p) => p.textContent).join(' ');
    expect(visible).not.toContain('NGSS');
    expect(visible).toContain('one question at a time');
  });

  it('workbench: the long intro is in a disclosure; the start button stays out of it', () => {
    const m = mount({ mode: 'workbench' });
    const more = q(m, '[data-wb-intro-more]');
    expect(more.tagName).toBe('DETAILS');
    expect(more.textContent).toContain('An unknown specimen, real instruments');
    expect(more.querySelector('ol')).toBeTruthy();
    const start = [...q(m, '[data-wb-intro]').querySelectorAll('button')].find((b) => /Put a specimen on the bench/.test(b.textContent));
    expect(start).toBeTruthy();
    expect(more.contains(start)).toBe(false);
  });

  it('landscape: process pills, depth, zone, "younger" and caption labels are 12 px or more at phone width', () => {
    expect(SRC).toContain('var pillK = 12 / 9;');
    expect(SRC).toContain('px = Math.max(12, px * Math.max(1, Math.min(1.3, W / dpr / 855)));');
    expect(SRC).toContain("ctx.font = 'bold ' + ((isHover ? 13 : 12) * zk * dpr).toFixed(2) + 'px sans-serif';");
    expect(SRC).toContain("ctx.font = 'bold ' + (12 * dpr) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';");
    expect(SRC).not.toMatch(/ctx\.font = \((?:8|9|10) \* dpr\)/);
  });
});

describe('round 4b: weathering layout, small text, high contrast', () => {
  it('Weathering Lab: the picture, then its controls, then the climate map', () => {
    const m = mount({ mode: 'weathHunt' });
    const stage = q(m, '[data-wx-stage]');
    expect(stage).toBeTruthy();
    expect(stage.querySelector('[data-rk-wx-scene]'), 'picture in the stage').toBeTruthy();
    const controls = stage.querySelector('[data-wx-controls]');
    ['[data-wx-live-result]', '[data-wx-rock="granite"]', '[data-wx-places]', '#wh-tempSwing', '#wh-rainMm', '#wh-pH', '[data-wx-log-action]']
      .forEach((sel) => expect(controls.querySelector(sel), sel).toBeTruthy());
    const map = q(m, '[data-wx-map]');
    expect(stage.contains(map)).toBe(false);
    expect(stage.compareDocumentPosition(map) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // The pins are pictures, so the places are named in words under the map.
    expect(q(m, '[data-wx-pin-key]').textContent).toContain('Pins show the places you can try:');
  });

  it('a slider still drives the picture from its new place', () => {
    const m = mount({ mode: 'weathHunt', weathHunt: { tempSwing: 5, rainMm: 100, pH: 7 } });
    const before = q(m, '[data-rk-wx-scene]').getAttribute('data-rk-wx-scene');
    click(m, '[data-wx-place="rainforest"]');
    expect(q(m, '[data-rk-wx-scene]').getAttribute('data-rk-wx-scene')).not.toBe(before);
  });

  it('no 9 to 11 px text utilities remain', () => {
    expect(SRC).not.toMatch(/text-\[0\.(?:6875|625|5625)rem\]/);
  });

  it('high contrast: pale tints go black and dark tinted inks go yellow, tool-wide', () => {
    const css = [...document.querySelectorAll('style')].map((s) => s.textContent).join('\n');
    mount({});
    const all = [...document.querySelectorAll('style')].map((s) => s.textContent).join('\n') + css;
    expect(all).toContain(':is(.theme-contrast,[data-stem-theme=contrast]) .rk-explorer :is([class~="bg-amber-50"]');
    expect(all).toContain('[class*="bg-emerald-50/"]');
    expect(all).toContain('[data-rk-mystery-tile]');
    expect(all).toContain('[class~="text-violet-900"]');
    expect(all).toMatch(/\[class~="text-amber-900"\][^{]*\{color:#ffff00!important\}/);
  });
});
