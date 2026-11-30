// Probability Lab visuals pass (2026-11-29): the experiment stage.
//
// The stage is a replay of results the tool already drew. These tests pin the
// rules that keep the picture honest:
//   - geometry comes from the model (wheel slices = probabilities, bag = what is left),
//   - a replay always ends on the recorded tallies, however it is interrupted,
//   - reduced motion shows the final state at once,
//   - hostile saved values cap what is drawn, never what is counted.
import fs from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadTool, renderTool, resetStemLab, React, ReactDOMClient } from './helpers/stem_widgets_smoke_harness.js';

// PROB_VISUALS_SRC lets the same file be pointed at an older copy of the tool, to show
// which of these tests fail there (fail-first check). Normal runs use the repo file.
const SOURCE_PATH = process.env.PROB_VISUALS_SRC || 'stem_lab/stem_tool_probability.js';
const SRC = fs.readFileSync(SOURCE_PATH, 'utf8');
const stage = () => window.__ProbabilityCore.stage;
const render = (probability) => renderTool('probability', { probability });
const svgOf = (html, attr) => {
  const at = html.indexOf(attr);
  if (at < 0) return '';
  // The stage nests the coin / die / wheel glyphs as inner <svg>s: find the matching close.
  const start = html.lastIndexOf('<svg', at);
  let depth = 0;
  const re = /<svg\b|<\/svg>/g;
  re.lastIndex = start;
  for (let m = re.exec(html); m; m = re.exec(html)) {
    depth += m[0] === '</svg>' ? -1 : 1;
    if (depth === 0) return html.slice(start, m.index + 6);
  }
  return '';
};
const stageSvg = (html) => svgOf(html, 'data-probability-stage="');
const chartSvg = (html) => svgOf(html, 'data-probability-chart="true"');
const tally = (results) => results.reduce((m, r) => { m[r] = (m[r] || 0) + 1; return m; }, {});

beforeEach(() => {
  resetStemLab();
  loadTool(SOURCE_PATH, 'probability');
});

describe('stage geometry comes from the model', () => {
  it('sizes every wheel slice by its probability', () => {
    const sectors = stage().wheelSectors([
      { key: 'Make', label: 'Make', prob: 0.77 },
      { key: 'Miss', label: 'Miss', prob: 0.23 },
    ]);
    expect(sectors[0].a0).toBe(0);
    expect(sectors[0].a1).toBeCloseTo(0.77 * 360, 9);
    expect(sectors[1].a1).toBeCloseTo(360, 9);
    expect(sectors[1].a1 - sectors[1].a0).toBeCloseTo(0.23 * 360, 9);
  });

  it('rests the pointer inside the slice that was drawn, for every trial number', () => {
    const outcomes = [
      { key: 'A', prob: 0.05 }, { key: 'B', prob: 0.6 }, { key: 'C', prob: 0.35 }, { key: 'Z', prob: 0 },
    ];
    const sectors = stage().wheelSectors(outcomes);
    for (let trial = 1; trial <= 500; trial++) {
      for (const s of sectors.filter((x) => x.prob > 0)) {
        const a = stage().wheelAngle(sectors, s.key, trial);
        expect(a).toBeGreaterThan(s.a0);
        expect(a).toBeLessThan(s.a1);
      }
    }
    // An outcome the model cannot produce has no slice to point at.
    expect(stage().wheelAngle(sectors, 'Z', 3)).toBeNull();
    // Same trial, same spot: a re-render must not move the pointer.
    expect(stage().wheelAngle(sectors, 'B', 7)).toBe(stage().wheelAngle(sectors, 'B', 7));
  });

  it('draws the sports wheel with the sport model, not four equal slices', () => {
    const html = render({ mode: 'sports', sportType: 'hockey', results: ['Save'], trials: 1, lastResult: 'Save' });
    const svg = stageSvg(html);
    expect(svg).toContain('data-probability-stage="wheel"');
    // Hockey is 10% Goal / 90% Save: the big slice is a large-arc path.
    const paths = [...svg.matchAll(/<path d="M 52 52 L [^"]* A 42 42 0 ([01]) 1 [^"]*Z"/g)].map((m) => m[1]);
    expect(paths).toEqual(['0', '1']);
    expect(svg).toContain('Spinner showing Save');
  });

  it('shows exactly the marbles that can still be drawn', () => {
    const outcomes = [{ label: 'Red', count: 3, color: '#ef4444' }, { label: 'Blue', count: 2, color: '#3b82f6' }];
    const full = stage().bag(outcomes, null, true);
    expect(full.total).toBe(5);
    expect(full.left).toBe(5);
    expect(full.slots.filter((s) => s.present)).toHaveLength(5);

    const afterTwo = stage().bag(outcomes, ['Red', 'Blue', 'Red'], true);
    expect(afterTwo.left).toBe(3);
    expect(afterTwo.slots).toHaveLength(5);
    expect(afterTwo.slots.filter((s) => s.present && s.key === 'Red')).toHaveLength(2);
    expect(afterTwo.slots.filter((s) => s.present && s.key === 'Blue')).toHaveLength(1);
    expect(afterTwo.slots.filter((s) => !s.present)).toHaveLength(2);

    const empty = stage().bag(outcomes, [], true);
    expect(empty.empty).toBe(true);
    expect(empty.slots.filter((s) => s.present)).toHaveLength(0);

    // With replacement the remaining list is ignored: the bag is always full.
    const replaced = stage().bag(outcomes, ['Red'], false);
    expect(replaced.left).toBe(5);
    // Slots never reshuffle between draws.
    expect(afterTwo.slots.map((s) => s.key)).toEqual(full.slots.map((s) => s.key));
  });

  it('renders the bag with the remaining marbles, where the old picture always drew a full bag', () => {
    const state = {
      mode: 'marbleBag', mbWithoutReplacement: true,
      customOutcomes: [{ label: 'Red', count: 3, color: '#ef4444' }, { label: 'Blue', count: 2, color: '#3b82f6' }],
      results: ['Red', 'Blue'], trials: 2, lastResult: 'Blue', _mbRemaining: ['Red', 'Red', 'Blue'],
    };
    const svg = stageSvg(render(state));
    expect(svg).toContain('data-probability-stage="bag"');
    expect(svg).toContain('3 of 5 left in bag');
    const marbles = [...svg.matchAll(/<circle cx="[\d.]+" cy="[\d.]+" r="[\d.]+" fill="(#ef4444|#3b82f6)" stroke="#475569" stroke-width="0.9"/g)].map((m) => m[1]);
    expect(marbles.filter((c) => c === '#ef4444')).toHaveLength(2);
    expect(marbles.filter((c) => c === '#3b82f6')).toHaveLength(1);
    expect((svg.match(/stroke-dasharray="2 2"/g) || [])).toHaveLength(2);
  });
});

describe('the pile is the tally', () => {
  it('draws one token per trial while they fit, in the column of their outcome', () => {
    const results = ['H', 'T', 'T', 'H', 'T', 'T', 'T'];
    const svg = stageSvg(render({ mode: 'coin', results, trials: results.length, lastResult: 'T' }));
    expect(svg).toContain('data-stage-shown="7"');
    expect((svg.match(/fill="#fbbf24" stroke="#475569" stroke-width="0.8"/g) || [])).toHaveLength(2);
    expect((svg.match(/fill="#94a3b8" stroke="#475569" stroke-width="0.8"/g) || [])).toHaveLength(5);
    expect(svg).toContain('Heads 2, Tails 5');
    expect(svg).toContain('Flip 7: Tails');
  });

  it('switches to bars on one shared scale when a column no longer fits, and still states the true counts', () => {
    const results = [];
    for (let i = 0; i < 1000; i++) results.push(i % 10 < 6 ? 'H' : 'T');
    const svg = stageSvg(render({ mode: 'coin', results, trials: 1000, lastResult: 'T' }));
    const layout = stage().tallyLayout(2, 600);
    expect(layout.mode).toBe('bars');
    const bars = [...svg.matchAll(/<rect x="[\d.]+" y="[\d.]+" width="[\d.]+" height="([\d.]+)" fill="(#fbbf24|#94a3b8)"/g)];
    expect(bars).toHaveLength(2);
    const heights = Object.fromEntries(bars.map((m) => [m[2], Number(m[1])]));
    // Bar length is proportional to the count: 600 vs 400.
    expect(heights['#fbbf24'] / heights['#94a3b8']).toBeCloseTo(600 / 400, 6);
    expect(heights['#fbbf24']).toBeCloseTo(stage().heightFor(layout, 600), 6);
    expect(svg).toContain('Heads 600, Tails 400');
  });

  it('places the expected mark with the same scale as the pile', () => {
    const layout = stage().tallyLayout(2, 30);
    expect(layout.mode).toBe('tokens');
    // 30 tokens in rows of perRow: the expected mark for 15 sits at half that height.
    expect(stage().heightFor(layout, 15)).toBeCloseTo(stage().heightFor(layout, 30) / 2, 9);
    const first = stage().tokenXY(layout, 0, 0);
    const nextRow = stage().tokenXY(layout, 0, layout.perRow);
    expect(first.y - nextRow.y).toBe(layout.size);
  });
});

describe('a replay only reveals recorded results and ends on the true tallies', () => {
  it('never shows more than the batch holds and lands the last trial exactly at the end', () => {
    for (const [from, to] of [[0, 1], [3, 4], [0, 10], [10, 510], [0, 10000]]) {
      const { dur, flight } = stage().schedule(from, to, false);
      expect(dur).toBeGreaterThan(0);
      expect(dur).toBeLessThanOrEqual(1800);
      let prev = from;
      for (let tau = 0; tau <= dur + 50; tau += 7) {
        const shown = stage().shownAt(from, to, dur, flight, tau);
        const launched = stage().launchedAt(from, to, dur, flight, tau);
        expect(shown).toBeGreaterThanOrEqual(prev);
        expect(shown).toBeLessThanOrEqual(to);
        expect(launched).toBeGreaterThanOrEqual(shown);
        expect(launched).toBeLessThanOrEqual(to);
        if (tau < dur) expect(shown).toBeLessThan(to);
        prev = shown;
      }
      expect(stage().shownAt(from, to, dur, flight, dur)).toBe(to);
    }
  });

  it('skips the replay entirely under reduced motion', () => {
    expect(stage().schedule(0, 500, true)).toEqual({ dur: 0, flight: 0 });
    expect(stage().shownAt(0, 500, 0, 0, 0)).toBe(500);
  });

  it('turns the coin an odd number of half turns only when the face changes, and never faster than the flash limit', () => {
    for (const dur of [700, 1000, 1520]) {
      for (const [prev, face] of [['H', 'T'], ['T', 'H'], ['H', 'H'], ['T', 'T'], [null, 'H']]) {
        const turns = stage().halfTurns(prev, face, dur);
        expect(turns % 2).toBe(prev != null && prev !== face ? 1 : 0);
        expect(turns).toBeGreaterThanOrEqual(1);
        // Face changes per second stay at or under 3 (2 is the floor for a same-face flip).
        expect(turns).toBeLessThanOrEqual(Math.max(2, Math.floor(3 * dur / 1000)));
      }
    }
  });

  describe('mounted in a browser-like DOM', () => {
    let host, root, frames, clock;
    const flushFrames = (advanceMs) => {
      clock += advanceMs;
      const due = frames.splice(0, frames.length);
      React.act(() => { due.forEach((fn) => fn(clock)); });
    };
    const mount = (probability, reducedMotion) => {
      frames = []; clock = 1000;
      let frameId = 0;
      vi.stubGlobal('requestAnimationFrame', (fn) => { fn.frameId = ++frameId; frames.push(fn); return fn.frameId; });
      vi.stubGlobal('cancelAnimationFrame', (id) => { frames = frames.filter((fn) => fn.frameId !== id); });
      vi.spyOn(performance, 'now').mockImplementation(() => clock);
      // A real MediaQueryList is live: .matches changes when the setting does.
      window.matchMedia = () => ({ get matches() { return !!reducedMotion.on; }, addEventListener() {}, removeEventListener() {} });
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      resetStemLab();
      loadTool(SOURCE_PATH, 'probability');
      const store = { probability };
      const cfg = window.StemLab._registry.probability;
      let bump;
      const setter = (fn) => { const next = typeof fn === 'function' ? fn(store) : fn; Object.assign(store, next); if (bump) bump(); };
      const icons = new Proxy({}, { get: () => () => React.createElement('span') });
      const noop = () => {};
      const ctx = { React, toolData: store, setToolData: setter, setStemLabTool: noop, setStemLabTab: noop, addToast: noop, announceToSR: noop, awardXP: noop, beep: noop, celebrate: noop, canvasNarrate: noop, icons, t: (k, fb) => fb || k, getXP: () => 0, props: {}, toolSnapshots: [] };
      function Comp() { const s = React.useState(0); bump = () => s[1]((v) => v + 1); return cfg.render(ctx); }
      host = document.createElement('div');
      document.body.appendChild(host);
      root = ReactDOMClient.createRoot(host);
      React.act(() => { root.render(React.createElement(Comp)); });
      return { store, click: (label) => {
        const btn = [...host.querySelectorAll('button')].find((b) => b.getAttribute('aria-label') === label);
        expect(btn, 'button ' + label).toBeTruthy();
        React.act(() => { btn.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
      } };
    };
    const stageNode = () => host.querySelector('[data-probability-stage]');
    afterEach(() => {
      if (root) React.act(() => { root.unmount(); });
      if (host) host.remove();
      root = null; host = null;
      vi.unstubAllGlobals();
      vi.restoreAllMocks();
      delete window.matchMedia;
    });

    it('reveals a +500 batch step by step and ends on exactly the recorded counts', () => {
      const app = mount({ mode: 'dice', diceSides: 6, results: [], trials: 0 }, { on: false });
      app.click('Run 500 trials');
      const recorded = app.store.probability.results.slice();
      expect(recorded).toHaveLength(500);
      // The click's own render must not flash the finished pile.
      expect(stageNode().getAttribute('data-stage-playing')).toBe('true');
      expect(Number(stageNode().getAttribute('data-stage-shown'))).toBe(0);
      const seen = [];
      for (let i = 0; i < 400 && stageNode().getAttribute('data-stage-playing') === 'true'; i++) {
        flushFrames(16);
        seen.push(Number(stageNode().getAttribute('data-stage-shown')));
      }
      expect(stageNode().getAttribute('data-stage-playing')).toBe('false');
      expect(seen.some((v) => v > 0 && v < 500), 'no intermediate frame was drawn').toBe(true);
      expect(seen[seen.length - 1]).toBe(500);
      // 1800 ms ceiling at 16 ms a frame.
      expect(seen.length).toBeLessThanOrEqual(Math.ceil(1800 / 16) + 2);
      const counts = tally(recorded);
      const label = stageNode().getAttribute('aria-label');
      expect(label).toContain('500 trials so far: ' + [1, 2, 3, 4, 5, 6].map((f) => f + ' ' + (counts[f] || 0)).join(', '));
      // Nothing new was drawn by the animation.
      expect(app.store.probability.results).toEqual(recorded);
    });

    it('queues trials that arrive mid-replay instead of restarting, and still ends exact', () => {
      const app = mount({ mode: 'coin', results: [], trials: 0 }, { on: false });
      app.click('Run 1 trial');
      flushFrames(16); flushFrames(200);
      app.click('Run 10 trials');
      expect(Number(stageNode().getAttribute('data-stage-total'))).toBe(11);
      let guard = 0;
      while (stageNode().getAttribute('data-stage-playing') === 'true' && guard++ < 600) flushFrames(16);
      expect(stageNode().getAttribute('data-stage-shown')).toBe('11');
      const counts = tally(app.store.probability.results);
      expect(stageNode().getAttribute('aria-label')).toContain('Heads ' + (counts.H || 0) + ', Tails ' + (counts.T || 0));
    });

    it('shows the final state at once under reduced motion', () => {
      const app = mount({ mode: 'spinner', results: [], trials: 0 }, { on: true });
      app.click('Run 100 trials');
      expect(stageNode().getAttribute('data-stage-playing')).toBe('false');
      expect(stageNode().getAttribute('data-stage-shown')).toBe('100');
      expect(frames).toHaveLength(0);
    });

    it('ends a replay on the spot when reduced motion is switched on part way', () => {
      const motion = { on: false };
      const app = mount({ mode: 'coin', results: [], trials: 0 }, motion);
      app.click('Run 100 trials');
      flushFrames(16); flushFrames(100);
      expect(stageNode().getAttribute('data-stage-playing')).toBe('true');
      motion.on = true;
      flushFrames(16);
      expect(stageNode().getAttribute('data-stage-playing')).toBe('false');
      expect(stageNode().getAttribute('data-stage-shown')).toBe('100');
    });

    it('drops the replay when the run is reset and leaves no frame scheduled after unmount', () => {
      const app = mount({ mode: 'coin', results: [], trials: 0 }, { on: false });
      app.click('Run 100 trials');
      flushFrames(16); flushFrames(100);
      app.click('Reset current run');
      expect(stageNode().getAttribute('data-stage-shown')).toBe('0');
      expect(stageNode().getAttribute('data-stage-playing')).toBe('false');
      app.click('Run 50 trials');
      flushFrames(16);
      expect(frames.length).toBe(1);
      React.act(() => { root.unmount(); });
      root = null;
      // Unmount cancels the pending frame, and nothing schedules a new one.
      expect(frames.length).toBe(0);
      flushFrames(16);
      expect(frames.length).toBe(0);
    });
  });
});

describe('running share chart (law of large numbers)', () => {
  it('plots the true share after every trial', () => {
    const results = ['H', 'T', 'T', 'H', 'H', 'H', 'T', 'H'];
    const cum = stage().cumulative(results, 'H');
    expect(cum).toEqual([1, 1, 1, 2, 3, 4, 4, 5]);
    const pts = stage().series(cum, results.length, results.length);
    expect(pts.map((p) => p.t)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(pts[7].pct).toBeCloseTo(62.5, 9);
    expect(pts[2].pct).toBeCloseTo(100 / 3, 9);
  });

  it('always ends on the last trial and caps the points it draws', () => {
    const results = Array.from({ length: 10007 }, (_, i) => (i % 3 === 0 ? 'H' : 'T'));
    const cum = stage().cumulative(results, 'H');
    const pts = stage().series(cum, results.length, results.length);
    expect(pts.length).toBeLessThanOrEqual(stage().geometry.MAX_CHART_POINTS + 1);
    expect(pts[pts.length - 1].t).toBe(10007);
    expect(pts[pts.length - 1].pct).toBeCloseTo(cum[10006] / 10007 * 100, 9);
  });

  it('appears from the first trial, where the old chart needed two button presses', () => {
    const html = render({ mode: 'coin', results: ['H'], trials: 1, lastResult: 'H', convergenceHistory: [{ t: 1, pct: 100 }] });
    const svg = chartSvg(html);
    expect(svg).toContain('observed 100.0 percent, expected 50.0 percent after 1 trial"');
    expect(svg).toContain('50.0% expected');
    expect(svg).toContain('now 100.0%');
  });

  it('labels the chart in text at least 12 px tall on a 390 px phone', () => {
    const svg = chartSvg(render({ mode: 'dice', results: [1, 2, 3], trials: 3, lastResult: 3 }));
    const sizes = [...svg.matchAll(/font-size:(\d+(?:\.\d+)?)px/g)].map((m) => Number(m[1]));
    expect(sizes.length).toBeGreaterThan(3);
    // 340-unit viewBox in a card about 330 px wide on a 390 px phone.
    for (const s of sizes) expect(s * 330 / 340).toBeGreaterThanOrEqual(12);
  });
});

describe('hostile or extreme saved state', () => {
  it('caps the columns and wheel slices it draws for a huge custom model, without touching the counts', () => {
    const customOutcomes = Array.from({ length: 300 }, (_, i) => ({ label: 'o' + i, prob: 1 / 300, color: '#ef4444' }));
    const results = Array.from({ length: 900 }, (_, i) => 'o' + (i % 300));
    const html = render({ mode: 'custom', customSubMode: 'slider', customOutcomes, results, trials: 900, lastResult: 'o299' });
    const svg = stageSvg(html);
    expect((svg.match(/<path d="M 52 52/g) || []).length).toBeLessThanOrEqual(stage().geometry.MAX_SECTORS);
    expect((svg.match(/<rect x=/g) || []).length).toBeLessThanOrEqual(stage().geometry.MAX_COLS + 1);
    expect(svg).toContain('more)');
    expect(html).toContain('900');
  });

  it('draws a huge bag as one mix bar instead of thousands of marbles', () => {
    const bag = stage().bag([{ label: 'Red', count: 900000, color: '#ef4444' }, { label: 'Blue', count: 100000, color: '#3b82f6' }], null, false);
    expect(bag.capped).toBe(true);
    expect(bag.slots).toHaveLength(0);
    expect(bag.total).toBe(1000000);
  });

  it('does not crash on results that are not valid faces, and shows no invented face', () => {
    for (const mode of ['dice', 'dice2']) {
      const html = render({ mode, diceSides: 6, results: ['x', 99, null], trials: 3, lastResult: null });
      const svg = stageSvg(html);
      expect(svg, mode).toContain('Die rolling');
      expect(svg, mode).not.toMatch(/d6 showing/);
    }
  });

  it('rejects colors that are not plain hex or hsl', () => {
    expect(stage().safeColor('#ef4444')).toBe('#ef4444');
    expect(stage().safeColor('hsl(220, 70%, 55%)')).toBe('hsl(220, 70%, 55%)');
    expect(stage().safeColor('url(#x)', '#000000')).toBe('#000000');
    expect(stage().safeColor({ evil: true })).toBe('#6366f1');
  });
});

describe('accessibility and layout contract', () => {
  it('gives every stage a text alternative with the current values', () => {
    const svg = stageSvg(render({ mode: 'dice2', diceSides: 6, results: [7, 4], trials: 2, lastResult: 4, _lastPair: [1, 3] }));
    expect(svg).toMatch(/role="img" aria-label="Rolling two 6-sided dice and adding them\. Last result: 4\. 2 trials so far: /);
    expect(svg).toContain('1 + 3 = 4');
  });

  it('shows no result before the first trial', () => {
    for (const mode of ['coin', 'dice', 'dice2', 'spinner', 'sports', 'custom', 'marbleBag']) {
      const svg = stageSvg(render({ mode }));
      expect(svg, mode).toContain('No trials yet.');
      expect(svg, mode).not.toMatch(/Coin showing|d6 showing|Spinner showing/);
    }
  });

  it('puts the run buttons inside the stage card, above the long statistics', () => {
    const html = render({ mode: 'marbleBag', results: ['Red'], trials: 1, lastResult: 'Red' });
    const card = html.indexOf('data-probability-stage-card');
    const run = html.indexOf('aria-label="Run 10 trials"');
    const setup = html.indexOf('Marble Bag Setup');
    const bars = html.indexOf('Observed vs Expected Frequencies');
    expect(card).toBeGreaterThan(-1);
    expect(run).toBeGreaterThan(card);
    expect(run).toBeLessThan(setup);
    expect(setup).toBeLessThan(bars);
  });

  it('keeps the stage out of modes that have their own simulation', () => {
    for (const mode of ['tree', 'birthday', 'monty', 'galton', 'volume3d']) {
      expect(render({ mode, results: ['inside'], trials: 1 }), mode).not.toContain('data-probability-stage-card');
    }
  });

  it('rings the exact pair that was rolled in the two-dice sample space', () => {
    const html = render({ mode: 'dice2', diceSides: 6, results: [7], trials: 1, lastResult: 7, _lastPair: [4, 3] });
    const grid = svgOf(html, 'sample space grid for two-dice sums');
    // Row 4 (die 1), column 3 (die 2) of a 32px grid with a 22px margin.
    expect(grid).toContain('<circle cx="101.5" cy="133.5"');
    expect(html).toContain('The ring marks the pair you rolled: 4 and 3.');
    // A pair that does not add up to the recorded sum is not drawn.
    const stale = render({ mode: 'dice2', diceSides: 6, results: [7], trials: 1, lastResult: 7, _lastPair: [1, 1] });
    expect(svgOf(stale, 'sample space grid for two-dice sums')).not.toContain('<circle');
  });

  it('keeps what is behind a closed Monty Hall door out of the page', () => {
    const closed = render({ mode: 'monty', monty: { stage: 'pick', prizeDoor: 1, picked: null, revealed: null, finalChoice: null, won: false } });
    expect(closed).not.toContain('Prize!');
    expect(closed).not.toContain('<polygon points="55.0,42.0');
    expect(closed).not.toContain('Goat');
    const choice = render({ mode: 'monty', monty: { stage: 'choice', prizeDoor: 1, picked: 0, revealed: 2, finalChoice: null, won: false } });
    expect(choice).not.toContain('Prize!');
    expect((choice.match(/>Goat</g) || [])).toHaveLength(1);
    const reveal = render({ mode: 'monty', monty: { stage: 'reveal', prizeDoor: 1, picked: 0, revealed: 2, finalChoice: 1, won: true } });
    expect((reveal.match(/>Prize!</g) || [])).toHaveLength(1);
    expect((reveal.match(/>Goat</g) || [])).toHaveLength(2);
    expect(reveal).toContain('<polygon points="55.0,42.0');
  });

  it('survives a saved result that is not a string in a label mode', () => {
    // labelText() read .length on null and took the whole tool down.
    for (const mode of ['spinner', 'sports', 'custom', 'marbleBag', 'dice2']) {
      expect(() => render({ mode, results: ['Red', null, 7], trials: 3, lastResult: 'Red' }), mode).not.toThrow();
    }
  });

  it('labels the pi board corners in readable text and gives no invalid svg height', () => {
    const html = render({ mode: 'pi', results: ['inside'], trials: 1, _piPoints: [{ x: 0.2, y: 0.2, inside: true }], _piTotal: 1, _piInside: 1 });
    const board = svgOf(html, 'Monte Carlo pi scatter plot');
    expect(board).toMatch(/font-size:12px[^>]*>\(0,1\)</);
    expect(board).not.toContain('font-size:7px');
    // height="auto" is not a valid SVG length; the browser logged an error on every render.
    expect(html).not.toContain('height="auto"');
    // The board now sits in the stage card, above the run buttons.
    expect(html.indexOf('Monte Carlo pi scatter plot')).toBeLessThan(html.indexOf('aria-label="Run 10 trials"'));
    expect(html.indexOf('data-probability-stage-card')).toBeLessThan(html.indexOf('Monte Carlo pi scatter plot'));
  });

  it('draws the top panel\'s "expected" marks from the model, on the same scale as its bars', () => {
    // It used to be one fixed dashed line at 65% of the tallest bar, whatever the model was:
    // a fair coin at 5 heads / 5 tails drew both bars far above "expected".
    const even = render({ mode: 'coin', results: ['H', 'T', 'H', 'T', 'H', 'T', 'H', 'T', 'H', 'T'], trials: 10, lastResult: 'T' });
    const deck = svgOf(even, 'Probability bars showing observed results');
    const barTops = [...deck.matchAll(/<rect x="\d+" y="(\d+(?:\.\d+)?)" width="\d+" height="(\d+)" rx="6"/g)].map((m) => [Number(m[1]), Number(m[2])]);
    expect(barTops).toEqual([[48, 74], [48, 74]]);
    const marks = [...deck.matchAll(/<line x1="[\d.]+" y1="([\d.]+)" x2="[\d.]+" y2="[\d.]+"[^>]*stroke-dasharray="5 3"/g)].map((m) => Number(m[1]));
    expect(marks).toEqual([48, 48]);

    // Hockey: 10% Goal, 90% Save. After 1 goal in 10 the marks sit at 1 and 9 of a 9-high scale.
    const results = ['Save', 'Save', 'Goal', 'Save', 'Save', 'Save', 'Save', 'Save', 'Save', 'Save'];
    const hockey = svgOf(render({ mode: 'sports', sportType: 'hockey', results, trials: 10, lastResult: 'Save' }), 'Probability bars showing observed results');
    const hockeyMarks = [...hockey.matchAll(/<line x1="[\d.]+" y1="([\d.]+)" x2="[\d.]+" y2="[\d.]+"[^>]*stroke-dasharray="5 3"/g)].map((m) => Number(m[1]));
    // Buckets appear in first-seen order: Save, then Goal.
    expect(hockeyMarks[0]).toBeCloseTo(122 - 74, 6);
    expect(hockeyMarks[1]).toBeCloseTo(122 - (1 / 9) * 74, 6);
  });

  it('keeps new helpers at file scope, outside render', () => {
    const renderAt = SRC.indexOf("window.StemLab.registerTool('probability'");
    for (const name of ['function ProbStage(', 'function probStageBag(', 'function probStageWheelSectors(', 'function probStageTallyLayout(']) {
      const at = SRC.indexOf(name);
      expect(at, name).toBeGreaterThan(-1);
      expect(at, name).toBeLessThan(renderAt);
    }
  });
});
