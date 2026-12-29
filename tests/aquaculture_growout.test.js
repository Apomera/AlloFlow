import { afterEach, describe, expect, it } from 'vitest';
import { createLab, saved } from './helpers/aquaculture_lab_helpers.js';

const lab = createLab();
afterEach(() => lab.unmount());
const plan = (patch = {}) => ({ siteId: 'narrows', droppers: 300, density: 600, startMonth: 9, code: 'TIDE', prediction: '', ...patch });

describe('Grow-out model', () => {
  it('gives the same season for the same code and shares weather between sites', async () => {
    const H = await lab.mount('growout');
    expect(H.runGrowOut(plan(), [], 18)).toEqual(H.runGrowOut(plan(), [], 18));
    const one = H.runGrowOut(plan(), [], 20).history, two = H.runGrowOut(plan({ droppers: 700, siteId: 'outer' }), [], 20).history;
    expect(one.map((row) => row.storm)).toEqual(two.map((row) => row.storm));
    expect(one.map((row) => row.heat)).toEqual(two.map((row) => row.heat));
  });

  it('meets the same calendar weather whichever month the seed goes in', async () => {
    const H = await lab.mount('growout');
    for (const code of ['TIDE', 'KELP', 'WAVE']) {
      const autumn = H.runGrowOut(plan({ code }), [], 24).history, spring = H.runGrowOut(plan({ code, startMonth: 4 }), [], 17).history;
      spring.slice(1).forEach((row, i) => {
        const same = autumn[i + 8];
        expect(row.month).toBe(same.month);
        expect([row.storm, row.heat, row.closed]).toEqual([same.storm, same.heat, same.closed]);
        expect(row.temperature).toBeCloseTo(same.temperature, 9);
        expect(row.siteFood).toBeCloseTo(same.siteFood, 9);
      });
    }
  });

  it('names every factor that tied, and how much food the farm itself removed', async () => {
    const H = await lab.mount('growout');
    let ties = 0, thin = 0;
    for (const siteId of ['cove', 'narrows', 'outer']) for (const droppers of [50, 300, 800]) for (const density of [200, 600, 1400]) for (const months of [6, 12, 16, 18]) {
      const review = H.growOutReview(H.runGrowOut(plan({ siteId, droppers, density }), [], months));
      const most = Math.max(...Object.values(review.limiterMonths));
      expect(review.limiters).toEqual(Object.keys(review.limiterMonths).filter((key) => review.limiterMonths[key] === most));
      expect(review.limiters).toContain(review.limiter);
      expect(review.foodLeft).toBeGreaterThan(0);
      expect(review.foodLeft).toBeLessThanOrEqual(1);
      if (review.limiters.length > 1) ties++;
      if (review.limiters.includes('food') && review.foodLeft > .85) thin++;
    }
    expect(ties).toBeGreaterThan(0);
    expect(thin).toBeGreaterThan(0);
  });

  it('charges for the second year in the month it starts', async () => {
    const H = await lab.mount('growout');
    const rows = H.runGrowOut(plan(), [], 14).history;
    expect(rows[12].cost - rows[11].cost).toBeGreaterThanOrEqual(6000);
    expect(rows[12].events).toContain('year');
    expect(rows.filter((row) => row.events.includes('year'))).toHaveLength(1);
  });

  it('never makes mussels from nothing, and every loss is accounted for', async () => {
    const H = await lab.mount('growout');
    for (const siteId of ['cove', 'narrows', 'outer']) for (const droppers of [50, 400, 800]) for (const density of [200, 1400]) {
      const result = H.runGrowOut(plan({ siteId, droppers, density }), [{ month: 9, type: 'thin' }], 24);
      let before = density;
      result.history.forEach((row) => {
        const lost = Object.values(row.loss).reduce((sum, value) => sum + value, 0);
        expect(row.count + lost).toBeCloseTo(before, 6);
        expect(row.growth).toBeGreaterThanOrEqual(0);
        expect(row.foodLeft).toBeGreaterThan(0);
        expect(row.foodLeft).toBeLessThanOrEqual(1);
        before = row.count;
      });
      expect(result.state.length).toBeLessThan(90);
    }
  });

  it('shows food running short when more rope is added, so a bigger farm is not always better', async () => {
    const H = await lab.mount('growout');
    const at = [100, 300, 500, 800].map((droppers) => H.runGrowOut(plan({ siteId: 'cove', droppers }), [], 14));
    const length = at.map((item) => item.state.length), food = at.map((item) => item.history[13].foodLeft);
    for (let i = 1; i < 4; i++) { expect(length[i]).toBeLessThan(length[i - 1]); expect(food[i]).toBeLessThan(food[i - 1]); }
    const market = at.map((item) => H.growOutHarvest(item).marketKg);
    expect(market[3]).toBeLessThan(Math.max(...market));
  });

  it('makes each job do what it says', async () => {
    const H = await lab.mount('growout');
    const base = H.runGrowOut(plan({ density: 1200 }), [], 10);
    const thinned = H.runGrowOut(plan({ density: 1200 }), [{ month: 9, type: 'thin' }], 10);
    expect(thinned.state.count).toBeLessThan(base.state.count);
    expect(thinned.cost).toBeGreaterThan(base.cost);
    const bare = H.runGrowOut(plan(), [], 6), netted = H.runGrowOut(plan(), [{ month: 0, type: 'net' }], 6);
    const ducks = (item) => item.history.reduce((sum, row) => sum + row.loss.ducks, 0);
    expect(ducks(netted)).toBe(0);
    expect(ducks(bare)).toBeGreaterThan(0);
  });

  it('will not harvest during a closure', async () => {
    const H = await lab.mount('growout');
    let checked = 0;
    for (const code of ['TIDE', 'KELP', 'WAVE', 'SALT', 'GULL', 'BUOY']) for (let months = 6; months < 24; months++) {
      const result = H.runGrowOut(plan({ code, siteId: 'cove' }), [], months);
      if (!result.history[months - 1].closed) continue;
      checked++;
      expect(H.growOutHarvest(result).allowed).toBe(false);
    }
    expect(checked).toBeGreaterThan(5);
  });

  it('repairs damaged saves and refuses to drop trials on import', async () => {
    const H = await lab.mount('growout');
    const clean = H.sanitizeGrowOut({ plan: { siteId: '__proto__', droppers: 'lots', density: 9e9, startMonth: 7, code: '<b>' }, run: 4, trials: [null, { id: 'x' }, 'no'] });
    expect(clean.plan).toMatchObject({ siteId: 'narrows', droppers: 300, density: 1400, startMonth: 9, code: 'B' });
    expect(clean.trials).toEqual([]);
    const trial = (id) => ({ id, savedAt: 1, modelVersion: 'x', plan: plan(), actions: [], months: 18, guess: 'food', explanation: 'text', result: { length: 50, kg: 10, marketKg: 5, marketShare: .5, kgPerMetre: 5, survival: .5, revenue: 10, cost: 5, firstMarketMonth: 12, limiter: 'food', limiterMonths: {} } });
    const twelve = Array.from({ length: 12 }, (_, i) => trial('a' + i));
    expect(() => H.mergeGrowOut({ trials: twelve }, { trials: [trial('b')] })).toThrow('grow-trial-capacity');
    expect(H.mergeGrowOut({ trials: twelve }, { trials: twelve }).trials).toHaveLength(12);
    // A season still growing here needs its own place in the log.
    const growing = { run: { plan: plan(), months: 3, actions: [] }, trials: twelve.slice(0, 11) };
    expect(() => H.mergeGrowOut(growing, { trials: [trial('b')] })).toThrow('grow-trial-capacity');
    expect(H.mergeGrowOut(growing, { trials: twelve.slice(0, 11) }).trials).toHaveLength(11);
  });
});

describe('Grow-out page', () => {
  it('runs one whole season: predict, grow, harvest, explain, save', async () => {
    await lab.mount('growout');
    await lab.click(lab.host.querySelector('.aq-grow-start'));
    expect(lab.host.querySelector('.aq-grow-notice').textContent).toContain('Choose a prediction first');
    expect(saved().growOut?.run || null).toBeNull();
    await lab.click(lab.host.querySelector('input[name="aq-grow-prediction"][value="mid"]'));
    await lab.click(lab.host.querySelector('.aq-grow-start'));
    expect(saved().growOut.run.months).toBe(0);
    const press = (name) => lab.click(lab.host.querySelector('.aq-grow-' + name));
    expect(lab.host.querySelector('.aq-grow-harvest').disabled).toBe(true);
    while (saved().growOut.run.months < 14) await press('one');
    while (lab.host.querySelector('.aq-grow-harvest').disabled) await press('one');
    await press('harvest');
    expect(saved().growOut.run.harvested).toBe(true);
    expect(lab.host.querySelector('.aq-grow-check').disabled).toBe(true);
    await lab.click(lab.host.querySelector('input[name="aq-grow-guess"][value="food"]'));
    await press('check');
    expect(saved().growOut.run.checked).toBe(true);
    expect(lab.host.querySelector('.aq-grow-save').disabled).toBe(true);
    await lab.type(lab.host.querySelector('#aq-grow-explanation'), 'Growth slowed in winter because the water was cold.');
    await press('save');
    expect(saved().growOut.trials).toHaveLength(1);
    expect(saved().growOut.trials[0].modelVersion).toBe(window.AquacultureLearningHelpers.growOutModelVersion);
    expect(lab.host.querySelector('.aq-grow-fair').textContent).toContain('same plan');
  });

  it('explains slow growth with a sentence that is true for that season', async () => {
    const H = await lab.mount('growout');
    const cases = { eaten: null, site: null, cold: null, hot: null };
    for (const siteId of ['cove', 'narrows', 'outer']) for (const startMonth of [9, 4]) for (const code of ['TIDE', 'ELPG']) for (const droppers of [100, 800]) for (const months of [3, 5, 16]) {
      const season = plan({ siteId, startMonth, code, droppers }), result = H.runGrowOut(season, [], months), review = H.growOutReview(result);
      if (review.limiters.length > 1) continue;
      const slow = result.history.filter((row) => row.limiter === 'temperature'), hot = slow.filter((row) => row.temperature > 18).length * 2 > slow.length;
      const kind = review.limiter === 'food' ? (review.foodLeft < .85 ? 'eaten' : 'site') : review.limiter === 'temperature' ? (hot ? 'hot' : 'cold') : null;
      if (kind && !cases[kind]) cases[kind] = { season, months, review };
    }
    const says = { eaten: /when food was slowest, the farm ate about \d+% of the plankton the tide brought/, site: /when food was slowest, the farm ate only about \d+% of the plankton, so fewer droppers would hardly help/, cold: /Cold water slowed/, hot: /Very warm water slowed/ };
    for (const kind of Object.keys(says)) {
      expect(cases[kind], kind).not.toBeNull();
      lab.unmount();
      await lab.mount('growout', { growOut: { plan: cases[kind].season, run: { plan: { ...cases[kind].season, prediction: 'mid' }, months: cases[kind].months, actions: [], harvested: true, guess: 'food', checked: true }, trials: [] } });
      expect(lab.host.textContent).toMatch(says[kind]);
      Object.keys(says).filter((other) => other !== kind).forEach((other) => expect(lab.host.textContent).not.toMatch(says[other]));
      expect(lab.host.textContent).not.toMatch(/faster than the tide brought it/);
    }
  });

  it('stops the three-month button at the new farm year', async () => {
    await lab.mount('growout', { growOut: { plan: plan(), run: { plan: plan({ prediction: 'mid' }), months: 12, actions: [] }, trials: [] } });
    await lab.click(lab.host.querySelector('.aq-grow-three'));
    expect(saved().growOut.run.months).toBe(13);
    expect(lab.host.querySelector('.aq-grow-notice').textContent).toContain('A new farm year: $6,000');
  });

  it('undoes a harvest, but not after the answer has been shown', async () => {
    await lab.mount('growout', { growOut: { plan: plan(), run: { plan: plan({ prediction: 'mid' }), months: 1, actions: [] }, trials: [] } });
    const press = (name) => lab.click(lab.host.querySelector('.aq-grow-' + name));
    const undo = () => [...lab.host.querySelectorAll('.aq-grow-notice button')][0];
    await press('harvest');
    expect(saved().growOut.run.harvested).toBe(true);
    await lab.click(undo());
    expect(saved().growOut.run).toMatchObject({ harvested: false, months: 1 });
    await new Promise((resolve) => setTimeout(resolve, 5));
    expect(document.activeElement).toBe(lab.host.querySelector('.aq-grow-stage-heading'));
    await press('harvest');
    await lab.click(lab.host.querySelector('input[name="aq-grow-guess"][value="temperature"]'));
    await press('check');
    expect(undo()).toBeUndefined();
    await lab.click('Leave this season unsaved');
    expect(saved().growOut.run).toBeNull();
    expect(saved().growOut.trials).toEqual([]);
  });

  it('lets the learner clear the season code and retype it', async () => {
    await lab.mount('growout');
    const input = lab.host.querySelector('#aq-grow-code');
    await lab.type(input, '');
    expect(input.value).toBe('');
    expect(saved().growOut?.plan?.code || 'TIDE').toBe('TIDE');
    await lab.type(input, 'ke-lp');
    expect(saved().growOut.plan.code).toBe('KELP');
  });
});
