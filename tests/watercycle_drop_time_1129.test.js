// "Where will your drop be?" - the reservoir residence-time model and its
// predict-then-run screen in Explore > Follow one droplet.
//
// The model is pure and exposed on window.WaterCycleDropTime, so these tests
// RUN it instead of trusting hand arithmetic. Residence times come from the UC
// Berkeley UGC water-cycle table; the rain split and the land return-to-air
// share come from Trenberth et al. 2007 (J. Hydrometeorology 8:758-769, Fig. 1).
import { readFileSync } from 'node:fs';
import { sliceBetween } from './helpers/anchored_slice.js';
import { resolve } from 'node:path';
import { describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest';
import { React, ReactDOMServer, ReactDOMClient, loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

const FILE = 'stem_lab/stem_tool_watercycle.js';
const YEAR = 365.25;
let M;

beforeAll(() => {
  resetStemLab();
  loadTool(FILE, 'waterCycle');
  M = window.WaterCycleDropTime;
});

const t = (k, fb) => fb;
function ssr(saved, extra) {
  const html = ReactDOMServer.renderToStaticMarkup(React.createElement(M.Component, Object.assign({
    React, t, saved, onSave: () => {}, isDark: false, isContrast: false, announce: () => {}, awardXP: () => {}
  }, extra || {})));
  const host = document.createElement('div');
  host.innerHTML = html;
  return host;
}
function dotCounts(host) {
  const out = {};
  M.PLACES.forEach(p => { out[p.id] = host.querySelectorAll('[data-wcdt-dot="' + p.id + '"]').length; });
  return out;
}

describe('drop-time model: sourced numbers', () => {
  it('pins each mean residence time to the Berkeley UGC table (midpoint of each range; 9 days for air)', () => {
    const tau = Object.fromEntries(M.PLACES.map(p => [p.id, p.tau]));
    expect(tau.ocean / YEAR).toBe(3250);      // 3,000 to 3,500 years
    expect(tau.air).toBe(9);                  // "about nine days"
    expect(tau.river / (YEAR / 12)).toBeCloseTo(4, 9);   // 2 to 6 months
    expect(tau.lake / YEAR).toBe(75);         // 50 to 100 years
    expect(tau.snow / (YEAR / 12)).toBeCloseTo(4, 9);    // winter snow 2 to 6 months
    expect(tau.plants).toBe(1);               // hours to days
    expect(tau.soil / (YEAR / 12)).toBeCloseTo(1.5, 9);  // 1 to 2 months
    expect(tau.shallow / YEAR).toBe(150);     // 100 to 200 years
    expect(tau.deep / YEAR).toBe(6500);       // 3,000 to 10,000 years
  });

  it('routes every place with shares that sum to 1, and the sourced shares match Trenberth 2007', () => {
    for (const [from, routes] of Object.entries(M.ROUTES)) {
      const sum = routes.reduce((s, r) => s + r[1], 0);
      expect(sum, from).toBeCloseTo(1, 12);
      routes.forEach(r => expect(M.PLACES.some(p => p.id === r[0]), from + '->' + r[0]).toBe(true));
    }
    const air = Object.fromEntries(M.ROUTES.air);
    expect(air.ocean).toBeCloseTo(373 / 486, 12);
    expect(air.soil).toBeCloseTo(113 / 486, 12);
    const soil = Object.fromEntries(M.ROUTES.soil);
    expect(soil.air + soil.plants).toBeCloseTo(73 / 113, 12);
  });
});

describe('drop-time model: behaviour', () => {
  it('residence-time means converge to tau over many samples', () => {
    const rng = M.rng(20261129);
    for (const p of M.PLACES) {
      let sum = 0; const n = 40000;
      for (let i = 0; i < n; i++) {
        const log = M.simulateDrop(p.id, 0, rng);
        expect(log.length).toBe(1);
        sum += log[0].leave - log[0].enter;
      }
      // Exponential: sd of the mean = tau / sqrt(n) = 0.5% of tau. Allow 2.5%.
      expect(Math.abs(sum / n / p.tau - 1), p.id).toBeLessThan(0.025);
    }
  });

  it('the counts always sum to N, at every jump and at odd times, for every start', () => {
    for (const s of M.STARTS) {
      for (const n of [1, 1000]) {
        const run = M.run(s.id, n, 77);
        const times = [0, 0.3, 2.5, 400, 12345.6].concat(M.JUMPS.map(j => j.days));
        for (const days of times) {
          const c = M.counts(run, days);
          expect(Object.values(c).reduce((a, b) => a + b, 0), s.id + ' n=' + n + ' t=' + days).toBe(n);
        }
      }
    }
  });

  it('the same seed gives the same result, and a new seed gives a different one', () => {
    const a = JSON.stringify(M.run('cloud', 1000, 4242).paths);
    M.run('cloud', 1000, 1); M.run('snow', 1000, 2); M.run('lake', 1000, 3); M.run('well', 1000, 5); // push it out of the cache
    const b = JSON.stringify(M.run('cloud', 1000, 4242).paths);
    expect(b).toBe(a);
    const fresh1 = M.simulateDrop('air', M.HORIZON, M.rng(99));
    const fresh2 = M.simulateDrop('air', M.HORIZON, M.rng(99));
    expect(fresh2).toEqual(fresh1);
    expect(JSON.stringify(M.run('cloud', 1000, M.nextSeed(4242)).paths)).not.toBe(a);
    expect(M.nextSeed(4242)).toBe(M.nextSeed(4242));
  });

  it('each event log is continuous, follows only allowed routes and reaches the horizon', () => {
    const run = M.run('snow', 1000, 31);
    for (const path of run.paths) {
      expect(path[0].enter).toBe(0);
      for (let i = 1; i < path.length; i++) {
        expect(path[i].enter).toBe(path[i - 1].leave);
        expect(M.ROUTES[path[i - 1].place].map(r => r[0])).toContain(path[i].place);
      }
      expect(path[path.length - 1].leave).toBeGreaterThan(M.HORIZON);
    }
  });

  it('the diary agrees with the event log', () => {
    const run = M.run('cloud', 1, 8);
    const path = run.paths[0];
    for (const days of [0.5, 40, 3 * YEAR, 100 * YEAR, M.HORIZON]) {
      const rows = M.diary(path, days);
      const begun = path.filter((e, i) => i === 0 || e.enter <= days);
      expect(rows.map(r => r.place)).toEqual(begun.map(e => e.place));
      rows.forEach((r, i) => {
        if (r.now) { expect(i).toBe(rows.length - 1); expect(r.days).toBeCloseTo(days - begun[i].enter, 9); }
        else expect(r.days).toBeCloseTo(begun[i].leave - begun[i].enter, 9);
      });
      expect(rows.reduce((s, r) => s + r.days, 0)).toBeCloseTo(days, 6);
      expect(rows[rows.length - 1].place).toBe(M.placeAt(path, days));
    }
  });

  it('the verdict is the model answer: the biggest group at 100 years, or where the drop is at 10 years', () => {
    const many = M.run('well', 1000, 1129);
    const v = M.verdict(many, 'ground');
    const groups = M.groupCounts(M.counts(many, 100 * YEAR));
    const best = Math.max(...groups.map(g => g.count));
    expect(v.groups).toEqual(groups);
    expect(groups.find(g => g.id === v.answer).count).toBe(best);
    expect(v.matched).toBe(v.winners.includes('ground'));
    const one = M.run('lake', 1, 6);
    const v1 = M.verdict(one, 'yes');
    expect(v1.where).toBe(M.placeAt(one.paths[0], 10 * YEAR));
    expect(v1.answer).toBe(v1.where === 'ocean' ? 'yes' : 'no');
    expect(v1.matched).toBe(v1.answer === 'yes');
  });

  it('normalizes old or hostile saved state', () => {
    const n = M.normalize({ start: '<img onerror=x>', n: '1000', seed: -5, pick: { a: 1 }, locked: 'yes', tIdx: 99, xpRuns: 1e9, awardedSeed: 'x' });
    expect(n).toEqual({ v: 1, start: 'gulf', n: 1000, seed: 1129, pick: null, locked: false, tIdx: -1, xpRuns: 99, awardedSeed: null });
    expect(M.normalize(null).locked).toBe(false);
    expect(M.normalize([1, 2]).start).toBe('gulf');
    // A lock without a guess is not a lock; a guess from the other question is dropped.
    expect(M.normalize({ locked: true, tIdx: 3 }).tIdx).toBe(-1);
    expect(M.normalize({ n: 1, pick: 'ocean', locked: true }).locked).toBe(false);
    expect(M.normalize({ n: 1, pick: 'yes', locked: true, tIdx: 2.5 }).tIdx).toBe(-1);
  });
});

describe('drop-time screen', () => {
  it('locks the prediction before any result is visible', () => {
    // Hostile: a far time index and a guess, but not locked.
    const host = ssr({ start: 'lake', n: 1000, seed: 5, pick: 'ocean', locked: false, tIdx: 6 });
    const svg = host.querySelector('[data-wcdt-picture]');
    expect(svg.getAttribute('data-wcdt-days')).toBe('0');
    expect(host.querySelector('[data-wcdt-result]')).toBeNull();
    expect(host.querySelector('[data-wcdt-jump]')).toBeNull();
    expect(host.querySelector('[data-wcdt-play]')).toBeNull();
    expect(host.querySelector('[data-wcdt-diary]')).toBeNull();
    expect(host.querySelector('[data-wcdt-step="predict"]')).not.toBeNull();
    expect(dotCounts(host).lake).toBe(1000);
    // With no guess the lock button is disabled.
    const blank = ssr({ start: 'lake', n: 1000 });
    expect(blank.querySelector('[data-wcdt-lock]').hasAttribute('disabled')).toBe(true);
    // Locked but before the check time: still no verdict.
    const early = ssr({ start: 'lake', n: 1000, seed: 5, pick: 'ocean', locked: true, tIdx: 3 });
    expect(early.querySelector('[data-wcdt-result]')).toBeNull();
    const late = ssr({ start: 'lake', n: 1000, seed: 5, pick: 'ocean', locked: true, tIdx: 4 });
    expect(late.querySelector('[data-wcdt-result]')).not.toBeNull();
  });

  it("the picture's dot counts equal the model counts, with labels to match", () => {
    for (const start of ['gulf', 'cloud', 'snow', 'well', 'lake']) {
      for (const tIdx of [-1, 0, 2, 4, 6]) {
        const saved = { start, n: 1000, seed: 11, pick: 'ocean', locked: true, tIdx };
        const host = ssr(saved);
        const run = M.run(start, 1000, 11);
        const days = tIdx < 0 ? 0 : M.JUMPS[tIdx].days;
        const want = days > 0 ? M.counts(run, days) : Object.fromEntries(M.PLACES.map(p => [p.id, p.id === run.place ? 1000 : 0]));
        expect(dotCounts(host), start + ' @' + tIdx).toEqual(want);
        for (const p of M.PLACES) {
          const label = host.querySelector('[data-wcdt-label="' + p.id + '"]');
          expect(label.textContent.replace(/,/g, '')).toContain(String(want[p.id]));
        }
        expect(host.querySelector('[data-wcdt-picture]').getAttribute('aria-label')).toContain('Time:');
      }
    }
  });

  it('dots stay inside the 360 x 320 picture', () => {
    const counts = Object.fromEntries(M.PLACES.map(p => [p.id, 1000]));
    for (const d of M.dots(counts)) {
      const f = M.FIELDS[d.place];
      expect(d.x).toBeGreaterThanOrEqual(f.x); expect(d.x).toBeLessThanOrEqual(f.x + f.w);
      expect(d.y).toBeGreaterThanOrEqual(f.y); expect(d.y).toBeLessThanOrEqual(f.y + f.h);
    }
  });

  describe('mounted', () => {
    let root, host, origMM, origRaf, rafCalls;
    beforeEach(() => {
      host = document.createElement('div'); document.body.appendChild(host);
      root = ReactDOMClient.createRoot(host);
      origMM = window.matchMedia; origRaf = window.requestAnimationFrame; rafCalls = 0;
      window.requestAnimationFrame = () => { rafCalls++; return 1; };
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    });
    afterEach(() => {
      React.act(() => root.unmount());
      host.remove();
      window.matchMedia = origMM; window.requestAnimationFrame = origRaf;
    });
    function mount(initial, extra) {
      const store = { saved: initial, saves: [] };
      function Wrap() {
        const [saved, setSaved] = React.useState(initial);
        return React.createElement(M.Component, Object.assign({ React, t, saved, isDark: false, isContrast: false, announce: () => {},
          onSave: next => { store.saves.push(next); store.saved = next; setSaved(next); } }, extra || {}));
      }
      React.act(() => root.render(React.createElement(Wrap)));
      return store;
    }

    it('with reduced motion, Play shows the complete final state at once', () => {
      window.matchMedia = q => ({ matches: /reduce/.test(q), media: q, addEventListener() {}, removeEventListener() {} });
      const store = mount({ start: 'well', n: 1000, seed: 3, pick: 'ground', locked: true, tIdx: -1 });
      React.act(() => host.querySelector('[data-wcdt-play]').click());
      expect(rafCalls).toBe(0);
      expect(store.saved.tIdx).toBe(M.JUMPS.length - 1);
      const svg = host.querySelector('[data-wcdt-picture]');
      expect(svg.getAttribute('data-wcdt-days')).toBe(String(Math.round(M.HORIZON)));
      expect(dotCounts(host)).toEqual(M.counts(M.run('well', 1000, 3), M.HORIZON));
      expect(host.querySelector('[data-wcdt-result]')).not.toBeNull();
    });

    it('awards XP once for a finished predict-then-run, and not past the cap', () => {
      const calls = [];
      const awardXP = (...a) => calls.push(a);
      const store = mount({ start: 'gulf', n: 1000, seed: 9, pick: 'ocean', locked: true, tIdx: 3 }, { awardXP });
      expect(calls.length).toBe(0); // locked, but not yet at the check time
      React.act(() => host.querySelector('[data-wcdt-jump="4"]').click());
      expect(calls.length).toBe(1);
      expect(calls[0][0]).toBe('waterCycle');
      expect(calls[0][1]).toBe(5);
      expect(store.saved.awardedSeed).toBe(9);
      React.act(() => host.querySelector('[data-wcdt-jump="6"]').click());
      expect(calls.length).toBe(1);
      // Opening an unlocked screen earns nothing.
      React.act(() => root.unmount());
      root = ReactDOMClient.createRoot(host);
      const calls2 = [];
      mount({ start: 'gulf', n: 1000, seed: 10, pick: 'ocean', locked: true, tIdx: 6, xpRuns: 5 }, { awardXP: (...a) => calls2.push(a) });
      expect(calls2.length).toBe(0);
    });

    it('New run clears the guess and picks a new seed; changing the start before locking clears the guess', () => {
      const store = mount({ start: 'cloud', n: 1000, seed: 21, pick: 'air', locked: true, tIdx: 5 });
      const newRun = [...host.querySelectorAll('button')].find(b => b.textContent === 'New run');
      React.act(() => newRun.click());
      expect(store.saved.locked).toBe(false);
      expect(store.saved.pick).toBe(null);
      expect(store.saved.seed).toBe(M.nextSeed(21));
      expect(host.querySelector('[data-wcdt-picture]').getAttribute('data-wcdt-days')).toBe('0');
      const radio = host.querySelector('input[value="ocean"]');
      React.act(() => radio.click());
      expect(store.saved.pick).toBe('ocean');
      const snow = [...host.querySelectorAll('button')].find(b => b.textContent === 'Mountain snowfield');
      React.act(() => snow.click());
      expect(store.saved.start).toBe('snow');
      expect(store.saved.pick).toBe(null);
    });

    it('an animated run shows the verdict on the way, ends at 10,000 years and keeps the XP record', () => {
      window.matchMedia = q => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} });
      const frames = [];
      window.requestAnimationFrame = cb => { frames.push(cb); return frames.length; };
      const calls = [];
      const store = mount({ start: 'well', n: 1000, seed: 12, pick: 'ground', locked: true, tIdx: -1 }, { awardXP: (...a) => calls.push(a) });
      React.act(() => host.querySelector('[data-wcdt-play]').click());
      React.act(() => frames.shift()(0));
      React.act(() => frames.shift()(4500)); // about 190 years on the log clock: past the 100-year check
      const midDays = Number(host.querySelector('[data-wcdt-picture]').getAttribute('data-wcdt-days'));
      expect(midDays).toBeGreaterThan(100 * YEAR);
      expect(midDays).toBeLessThan(M.HORIZON);
      expect(host.querySelector('[data-wcdt-stop]')).not.toBeNull();
      expect(host.querySelector('[data-wcdt-result]')).not.toBeNull();
      expect(calls.length).toBe(1);
      React.act(() => frames.shift()(6100));
      expect(store.saved.tIdx).toBe(M.JUMPS.length - 1);
      expect(store.saved.awardedSeed).toBe(12);
      expect(store.saved.xpRuns).toBe(1);
      expect(host.querySelector('[data-wcdt-play]')).not.toBeNull();
      expect(dotCounts(host)).toEqual(M.counts(M.run('well', 1000, 12), M.HORIZON));
    });

    it('reads reduced motion live: switching it on mid-run jumps to the complete end state', () => {
      let reduce = false;
      window.matchMedia = q => ({ matches: reduce && /reduce/.test(q), media: q, addEventListener() {}, removeEventListener() {} });
      const frames = [];
      window.requestAnimationFrame = cb => { frames.push(cb); return frames.length; };
      const store = mount({ start: 'cloud', n: 1000, seed: 4, pick: 'ocean', locked: true, tIdx: -1 });
      React.act(() => host.querySelector('[data-wcdt-play]').click());
      React.act(() => frames.shift()(0));
      reduce = true;
      React.act(() => frames.shift()(200));
      expect(frames.length).toBe(0);
      expect(store.saved.tIdx).toBe(M.JUMPS.length - 1);
      expect(dotCounts(host)).toEqual(M.counts(M.run('cloud', 1000, 4), M.HORIZON));
    });

    it('stops its animation frame loop on unmount', () => {
      window.matchMedia = q => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} });
      let cancelled = 0; const origCancel = window.cancelAnimationFrame;
      window.cancelAnimationFrame = () => { cancelled++; };
      mount({ start: 'gulf', n: 1, seed: 2, pick: 'yes', locked: true, tIdx: -1 });
      React.act(() => host.querySelector('[data-wcdt-play]').click());
      expect(rafCalls).toBe(1);
      React.act(() => root.unmount());
      root = ReactDOMClient.createRoot(host);
      expect(cancelled).toBeGreaterThan(0);
      window.cancelAnimationFrame = origCancel;
    });
  });
});

describe('placement in the Water Cycle tool', () => {
  beforeEach(() => { resetStemLab(); loadTool(FILE, 'waterCycle'); });

  it('sits at the top of Follow one droplet, above Journey Mode', () => {
    const html = renderTool('waterCycle', { waterCycle: { wcSection: 'journey' } });
    const at = html.indexOf('id="wcDropTimeLab"');
    expect(at).toBeGreaterThan(-1);
    expect(at).toBeLessThan(html.indexOf('data-watercycle-journey="true"'));
    expect(html).toContain('Where will your drop be?');
  });

  it('has one entry line and button on the Explore first screen, and no sixth mode tab', () => {
    const html = renderTool('waterCycle', { waterCycle: {} });
    const host = document.createElement('div'); host.innerHTML = html;
    expect(host.querySelectorAll('[data-wcdt-entry]').length).toBe(1);
    expect(host.querySelector('#wcDropTimeLab')).toBeNull();
    const entryAt = html.indexOf('data-wcdt-entry');
    expect(entryAt).toBeLessThan(html.indexOf('id="wcCanvas"'));
    const src = readFileSync(resolve(process.cwd(), FILE), 'utf8');
    const tabs = sliceBetween(src, 'var WC_MODE_TABS = [', '];', { file: FILE });
    expect((tabs.match(/\{ id: '/g) || []).length).toBe(5);
  });

  it('every droptime string carries its English fallback', () => {
    const src = readFileSync(resolve(process.cwd(), FILE), 'utf8');
    const calls = src.match(/\bt\('stem\.watercycle\.droptime_[a-z0-9_]+'\s*[,)]/g) || [];
    expect(calls.length).toBeGreaterThan(40);
    calls.forEach(c => expect(c.trim().endsWith(','), c).toBe(true));
  });
});
