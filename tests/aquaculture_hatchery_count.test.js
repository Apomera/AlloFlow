// Hatchery Count: the sampling must behave like real counting, and the learner's math must be judged on their own samples.
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { createLab, saved } from './helpers/aquaculture_lab_helpers.js';

const lab = createLab();
let C;
beforeAll(async () => { C = (await lab.mount('hatcherycount')).hatcheryCount; lab.unmount(); });
afterEach(() => lab.unmount());
const many = (sample, count) => Array.from({ length: count }, () => ({ stirred: true, depth: 1, ...sample }));
const TANK = { place: 'tank', ml: 1 }, STIRRED = { place: 'bucket', ml: .5 }, still = (depth) => ({ place: 'bucket', stirred: false, depth, ml: .5 });
const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
const spread = (list) => Math.sqrt(mean(list.map((value) => (value / mean(list) - 1) ** 2)));
const button = (text) => [...lab.host.querySelectorAll('.aq-hatchery-count button')].find((item) => item.textContent.includes(text));
const text = () => lab.host.querySelector('.aq-hatchery-count').textContent;

describe('Hatchery Count sampling', () => {
  it('scatters by one over the square root of the animals counted, and is right on average when stirred', () => {
    const ratio = (sample) => Array.from({ length: 600 }, (_, n) => { const batch = C.batch(n % 1000); return C.groups(batch, many(sample, 3))[0].estimate / batch.larvae; });
    const tank = ratio(TANK), stirred = ratio(STIRRED);
    expect(mean(tank)).toBeCloseTo(1, 1); expect(mean(stirred)).toBeCloseTo(1, 1);
    // About 22 animals from the tank and 560 from the bucket.
    expect(spread(tank)).toBeGreaterThan(.18); expect(spread(tank)).toBeLessThan(.26);
    expect(spread(stirred)).toBeGreaterThan(.035); expect(spread(stirred)).toBeLessThan(.05);
  });

  it('gives a 95% range that really holds the true total about 95% of the time', () => {
    for (const sample of [TANK, STIRRED]) {
      let held = 0;
      for (let n = 0; n < 600; n++) { const batch = C.batch(n), group = C.groups(batch, many(sample, 3))[0]; if (group.low <= batch.larvae && batch.larvae <= group.high) held++; }
      expect(held / 600).toBeGreaterThan(.92); expect(held / 600).toBeLessThanOrEqual(.985);
    }
  });

  it('misleads in still water, however many samples come from one depth', () => {
    for (let n = 0; n < 100; n++) {
      const batch = C.batch(n), top = C.groups(batch, many(still(0), 20))[0], bottom = C.groups(batch, many(still(2), 20))[0];
      expect(top.high).toBeLessThan(batch.larvae); expect(bottom.low).toBeGreaterThan(batch.larvae);
    }
  });

  it('keeps samples taken in different ways apart', () => {
    const groups = C.groups(C.batch(3), [...many(TANK, 2), ...many(STIRRED, 2), ...many(still(0), 1), ...many(still(2), 1)]);
    expect(groups.map((group) => group.counts.length)).toEqual([2, 2, 1, 1]);
  });
});

describe('Hatchery Count answers', () => {
  it('accepts math that fits the samples, even when bad luck put it far from the truth', () => {
    let far = 0;
    for (let n = 0; n < 200; n++) {
      const batch = C.batch(n), samples = many(TANK, 3), estimate = C.groups(batch, samples)[0].estimate;
      expect(C.check(batch, samples, estimate).ok).toBe(true);
      if (Math.abs(estimate / batch.larvae - 1) > .25) far++;
      expect(C.check(batch, samples, estimate * 1.1).ok).toBe(false);
      expect(C.check(batch, samples, estimate / 1000)).toMatchObject({ ok: false, slip: true });
      expect(C.check(batch, samples, 0).ok).toBe(false);
    }
    expect(far).toBeGreaterThan(10);
  });

  it('works out stocking and food by the published densities', () => {
    // 5 larvae per mL × 1,000,000 mL = 5 million larvae, out of 8 million in 20 L.
    expect(C.pour(8e6)).toBeCloseTo(12.5, 6);
    // 25,000 cells per mL × 1,000,000 mL ÷ 5 million per mL = 5,000 mL.
    expect(C.food({ culture: 5 })).toBeCloseTo(5, 6);
    for (let n = 0; n < 1000; n++) { const litersToPour = C.pour(C.batch(n).larvae * .85); expect(litersToPour).toBeLessThan(20); }
  });

  it('offers a right sieve, a leaky one and a too fine one for every size', () => {
    for (const item of C.sieves) {
      const results = C.meshes.map((mesh) => C.sieve(item, mesh));
      expect(new Set(results)).toEqual(new Set(['right', 'lost', 'fine']));
      // Finer to coarser: too fine, right, lost.
      expect(results.join(' ')).toMatch(/^(fine )+(right ?)+( ?lost)+$/);
    }
  });

  it('reads decimal points and decimal commas, and refuses anything unclear', () => {
    expect(['6.04', '6,04', ' .5 '].map(C.number)).toEqual([6.04, 6.04, .5]);
    for (const bad of ['', 'six', '6e3', '-3', '6,040,000', null, undefined]) expect(C.number(bad)).toBeNaN();
  });

  it('settles later in cooler water', () => {
    expect(C.settingDay(27)).toBeCloseTo(14.5, 1);
    for (let t = 24; t <= 28; t++) expect(C.settingDay(t)).toBeLessThan(C.settingDay(t - 1));
  });
});

describe('Hatchery Count on the page', () => {
  it('runs from the first drop to the next batch', async () => {
    await lab.mount('hatcherycount');
    expect(lab.host.querySelector('.aq-hc-check').disabled).toBe(true);
    await lab.click(button('A bucket')); await lab.click(button('0.5 mL'));
    for (let i = 0; i < 3; i++) await lab.click(lab.host.querySelector('.aq-hc-sample'));
    const samples = saved().hatcheryCount.samples, estimate = C.groups(C.batch(0), samples)[0].estimate / 1e6;
    expect(samples).toHaveLength(3);
    await lab.type(lab.host.querySelector('#aq-hc-guess'), (estimate / 1000).toFixed(6)); await lab.click(lab.host.querySelector('.aq-hc-check'));
    expect(text()).toContain('the size does not');
    expect(lab.host.querySelector('.aq-hc-use')).toBeNull();
    await lab.type(lab.host.querySelector('#aq-hc-guess'), estimate.toFixed(2)); await lab.click(lab.host.querySelector('.aq-hc-check'));
    await lab.click(lab.host.querySelector('.aq-hc-use'));
    expect(text()).toContain('How close were you?');
    expect(saved().hatcheryCount.log).toHaveLength(1);
    expect(saved().hatcheryCount.log[0]).toMatchObject({ b: 0, m: 'mixed' });
    await lab.type(lab.host.querySelector('#aq-hc-pour'), '3'); await lab.click(lab.host.querySelector('.aq-hc-check-pour'));
    expect(lab.host.querySelector('#aq-hc-pour-result').textContent).toMatch(/^Not yet/);
    await lab.type(lab.host.querySelector('#aq-hc-pour'), (100 / estimate).toFixed(1)); await lab.click(lab.host.querySelector('.aq-hc-check-pour'));
    expect(lab.host.querySelector('#aq-hc-pour-result').textContent).toMatch(/^Right/);
    await lab.click(lab.host.querySelector('.aq-hc-next'));
    expect(saved().hatcheryCount).toMatchObject({ batch: 1, samples: [], guess: '', used: false });
    expect(saved().hatcheryCount.log).toHaveLength(1);
  });

  it('asks for a second sample before it accepts an estimate', async () => {
    await lab.mount('hatcherycount', { hatcheryCount: { samples: [TANK, { ...still(0) }] } });
    expect(lab.host.querySelector('.aq-hc-check').disabled).toBe(true);
    expect(text()).toContain('at least two samples the same way');
  });
});

describe('Hatchery Count records', () => {
  it('repairs damaged saves and drops an estimate that does not fit its samples', () => {
    for (const bad of [null, 7, 'x', [], { batch: 1e9 }, { samples: 'no', log: {} }, { samples: [null, { place: 'sea' }], estimate: 5e6, used: true }, { log: [{ b: 1 }, { b: -1, e: 1, t: 1 }, null] }]) {
      const clean = C.sanitize(bad);
      expect(clean).toMatchObject({ samples: [], estimate: 0, used: false, log: [] });
      expect(clean.batch).toBeLessThanOrEqual(999);
    }
    expect(C.sanitize({ samples: many(TANK, 200) }).samples).toHaveLength(24);
  });

  it('keeps this device\'s batches when a backup is imported, and reaches the report', async () => {
    const entry = (b, e) => ({ b, e, t: 400, m: 'mixed' });
    const merged = C.merge(C.sanitize({ batch: 2, note: 'Stir first', log: [entry(0, 7e6)] }), C.sanitize({ batch: 9, note: 'Count more', log: [entry(0, 1e6), entry(5, 8e6)] }));
    expect(merged.batch).toBe(2);
    expect(merged.log.find((item) => item.b === 0).e).toBe(7e6);
    expect(merged.log).toHaveLength(2);
    expect(merged.note).toBe('Count more / Stir first');
    const H = await lab.mount('achievements', { hatcheryCount: merged });
    const html = H.portfolioToHtml(H.buildLearningPortfolio({ hatcheryCount: { ...merged, note: '<b>Stir</b>' } }, [], [], 1));
    expect(html).toContain('Batch 6: 400 larvae counted'); expect(html).toContain('&lt;b&gt;Stir'); expect(html).not.toContain('<b>Stir');
    expect(lab.host.textContent).toContain('Careful Counter');
  });
});
