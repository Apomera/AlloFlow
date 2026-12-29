// Closure Desk: the lesson it states must be true in its own seasons, and health and cost must never be mixed.
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { createLab, saved } from './helpers/aquaculture_lab_helpers.js';

const lab = createLab();
let D;
beforeAll(async () => { D = (await lab.mount('closuredesk')).closureDesk; lab.unmount(); });
afterEach(() => lab.unmount());
const SEASONS = 300, ALL = 7;
const everyWeek = (order) => Array.from({ length: 20 }, () => order);
const over = (line) => line.map((value, day) => (value >= 80 ? day : -1)).filter((day) => day >= 0);
const text = () => lab.host.querySelector('.aq-closure-desk').textContent;
const sign = () => lab.click(lab.host.querySelector('.aq-cd-sign'));
const order = (species, closed) => lab.click(lab.host.querySelectorAll(`[data-species="${species}"] button`)[closed ? 1 : 0]);

describe('Closure Desk seasons', () => {
  it('follows the uptake and loss equation', () => {
    const season = D.season(0);
    // One day by hand for mussels: T × e^-0.15 + 0.03 × cells ÷ 0.15 × (1 − e^-0.15)
    for (const day of [20, 35, 60]) {
      const keep = Math.exp(-.15);
      expect(season.truth[0][day]).toBeCloseTo(season.truth[0][day - 1] * keep + .03 * season.cells[day] / .15 * (1 - keep), 6);
    }
    expect(Math.abs(Math.max(...season.truth[0]) - 215)).toBeLessThan(1);
  });

  it('always lets the surf clams clear last, and keeps oysters below the mussels', () => {
    let both = 0;
    for (let n = 0; n < SEASONS; n++) {
      const [mussel, oyster, clam] = D.season(n).truth;
      if (over(mussel).length && over(clam).length) { both++; expect(over(clam).at(-1)).toBeGreaterThan(over(mussel).at(-1)); }
      expect(Math.max(...oyster)).toBeLessThan(Math.max(...mussel));
    }
    expect(both).toBeGreaterThan(200);
  });

  it('shows late and patchy numbers, within the stated limits', () => {
    for (let n = 0; n < SEASONS; n++) for (const week of D.season(n).weeks) {
      expect(week.day).toBe(week.week * 7 + 2);
      week.meat.forEach((value, species) => {
        const truth = D.season(n).truth[species][week.week * 7];
        if (value) { expect(value).toBeGreaterThanOrEqual(40); expect(value / truth).toBeGreaterThan(.58); expect(value / truth).toBeLessThan(1.62); } else expect(truth).toBeLessThan(40 / .59);
      });
    }
  });

  it('proves its main lesson: watching the plankton prevents most unsafe days', () => {
    let meat = 0, both = 0, mussels = 0;
    for (let n = 0; n < SEASONS; n++) {
      const season = D.season(n), careful = D.robot(season, 'both');
      const waits = D.score(season, D.robot(season, 'meat')), watches = D.score(season, careful);
      expect(waits.breaks).toHaveLength(0); expect(watches.breaks).toHaveLength(0);
      meat += waits.unsafeDays; both += watches.unsafeDays;
      mussels += D.score(season, careful.map((item) => (item & 1 ? ALL : 0))).unsafeDays;
    }
    expect(meat / SEASONS).toBeGreaterThan(5);
    expect(both).toBeLessThan(meat / 20);
    expect(mussels).toBeGreaterThan(meat);
  });
});

describe('Closure Desk scoring', () => {
  it('counts unsafe days and needless days apart', () => {
    const season = D.season(0), open = D.score(season, everyWeek(0)), shut = D.score(season, everyWeek(ALL));
    // Counted straight from the true levels, for the days the orders cover.
    const byHand = season.truth.map((line) => over(line).filter((day) => day >= 2).length);
    expect(open.unsafe).toEqual(byHand); expect(open.needlessDays).toBe(0); expect(open.closedDays).toBe(0);
    expect(shut.unsafeDays).toBe(0); expect(shut.closedDays).toBe(420); expect(shut.needlessDays).toBeGreaterThan(100);
  });

  it('never rewards closing everything all season', () => {
    for (let n = 0; n < 1000; n++) expect(D.safe({ s: n, o: everyWeek(ALL) }), `season ${n + 1}`).toBe(false);
    let earned = 0;
    for (let n = 0; n < SEASONS; n++) if (D.safe({ s: n, o: D.robot(D.season(n), 'both') })) earned++;
    expect(earned / SEASONS).toBeGreaterThan(.8);
  });

  it('asks for two clean results in a row, and closes for two orders after heavy rain', () => {
    let second = 0, rain = 0;
    for (let n = 0; n < 60; n++) {
      const season = D.season(n);
      season.weeks.forEach((week, w) => [0, 1, 2].forEach((species) => {
        const now = week.meat[species] >= 80, last = w > 0 && season.weeks[w - 1].meat[species] >= 80, wet = week.rain >= 50 || (w > 0 && season.weeks[w - 1].rain >= 50);
        expect(!!D.must(season, [], w, species)).toBe(now || last || wet);
        if (last && !now) second++; if (wet) rain++;
      }));
    }
    expect(second).toBeGreaterThan(20); expect(rain).toBeGreaterThan(20);
  });
});

describe('Closure Desk on the page', () => {
  it('stops a rule break once, then lets the learner decide', async () => {
    await lab.mount('closuredesk', { closureDesk: { orders: [0, 0, 0] } });
    expect(text()).toContain('85 (over the limit)');
    await sign();
    expect(lab.host.querySelector('.aq-cd-warning').textContent).toContain("Surf clams: this week's result is 80 or more");
    expect(saved().closureDesk?.orders ?? [0, 0, 0]).toHaveLength(3);
    await order('clam', true);
    expect(lab.host.querySelector('.aq-cd-warning')).toBeNull();
    await sign();
    expect(saved().closureDesk).toMatchObject({ orders: [0, 0, 0, 4], draft: 4 });
    // Week 5: mussels are over too. Signing twice goes ahead and is counted as a broken rule.
    await sign(); await sign();
    expect(saved().closureDesk.orders).toEqual([0, 0, 0, 4, 4]);
    expect(D.score(D.season(0), saved().closureDesk.orders).breaks).toEqual([{ week: 4, species: 0, rule: 'limit' }]);
  });

  it('keeps the true levels hidden until the season ends', async () => {
    const orders = D.robot(D.season(0), 'both');
    await lab.mount('closuredesk', { closureDesk: { orders: orders.slice(0, 19), draft: orders[19] } });
    expect(text()).not.toContain('What was really in the water');
    await sign();
    expect(text()).toContain('What was really in the water');
    expect(text()).toContain('nothing over the toxin limit could be harvested');
    expect(text()).toContain('Surf clams: safe again from week 18');
    expect(saved().closureDesk.log).toEqual([{ s: 0, o: orders }]);
    await lab.click(lab.host.querySelector('.aq-cd-next'));
    expect(saved().closureDesk).toMatchObject({ season: 1, orders: [], draft: 0 });
    expect(saved().closureDesk.log).toHaveLength(1);
  });

  it('needs two presses to throw a season away', async () => {
    await lab.mount('closuredesk', { closureDesk: { orders: [0, 0] } });
    await lab.click(lab.host.querySelector('.aq-cd-restart'));
    expect(text()).toContain('week 3 of 20');
    await lab.click(lab.host.querySelector('.aq-cd-restart'));
    expect(saved().closureDesk.orders).toEqual([]);
  });

  it('never tells anyone that cooking or clean water makes toxic shellfish safe', async () => {
    await lab.mount('closuredesk', { closureDesk: { orders: everyWeek(0) } });
    expect(text()).toContain('Cooking does not destroy this toxin');
    expect(text()).toContain('It is not a fix for this toxin');
    expect(text()).toContain('This lab cannot tell you if real shellfish are safe');
  });
});

describe('Closure Desk records', () => {
  it('repairs damaged saves', () => {
    for (const bad of [null, 3, 'x', [], { season: -5, orders: 'no', draft: 9 }, { orders: [8, 1] }, { orders: [1.5] }, { log: [{ s: 1, o: [0] }, null, { s: 1.5, o: everyWeek(0) }] }]) expect(D.sanitize(bad)).toMatchObject({ season: 0, orders: [], draft: 0, log: [] });
    expect(D.sanitize({ orders: [1, 2, 'x', 3] }).orders).toEqual([1, 2]);
    expect(D.sanitize({ log: Array.from({ length: 40 }, (_, s) => ({ s, o: everyWeek(1) })) }).log).toHaveLength(12);
  });

  it('keeps a safe season when a replay goes worse, and does not repeat an imported note', async () => {
    const safe = D.robot(D.season(0), 'both'); expect(D.safe({ s: 0, o: safe })).toBe(true);
    await lab.mount('closuredesk', { closureDesk: { log: [{ s: 0, o: safe }], orders: everyWeek(0).slice(0, 19), draft: 0 } });
    await sign(); if (saved().closureDesk.orders.length < 20) await sign();
    expect(saved().closureDesk.orders).toHaveLength(20); expect(saved().closureDesk.log).toEqual([{ s: 0, o: safe }]);
    const mine = D.sanitize({ note: 'Mine' }), theirs = D.sanitize({ note: 'Theirs' }), once = D.merge(mine, theirs);
    expect(once.note).toBe('Theirs / Mine'); expect(D.merge(once, theirs).note).toBe('Theirs / Mine');
  });

  it('takes a safe season from a backup instead of an unsafe one, also when the list is full', () => {
    const safe = { s: 0, o: D.robot(D.season(0), 'both') }, unsafe = (s) => ({ s, o: everyWeek(0) }), kept = (log) => log.filter((item) => D.safe(item));
    const file = D.sanitize({ log: [safe] });
    expect(kept(D.merge(D.sanitize({ log: [unsafe(0)] }), file).log)).toEqual([safe]);
    const full = D.sanitize({ log: Array.from({ length: 12 }, (_, s) => unsafe(s + 1)) }); expect(kept(full.log)).toHaveLength(0);
    const merged = D.merge(full, file); expect(merged.log).toHaveLength(12); expect(kept(merged.log)).toEqual([safe]); expect(D.merge(merged, file).log).toEqual(merged.log);
    const here = D.merge(D.sanitize({ log: [safe] }), D.sanitize({ log: [unsafe(0)] })); expect(here.log).toEqual([safe]);
  });

  it('keeps this device\'s seasons when a backup is imported, and reaches the report', async () => {
    const mine = D.sanitize({ season: 1, note: 'Closed', log: [{ s: 0, o: everyWeek(7) }] }), theirs = D.sanitize({ season: 4, log: [{ s: 0, o: everyWeek(0) }, { s: 3, o: everyWeek(1) }] });
    const merged = D.merge(mine, theirs);
    expect(merged.season).toBe(1); expect(merged.log).toHaveLength(2); expect(merged.log.find((item) => item.s === 0).o[0]).toBe(7);
    const careful = { log: [{ s: 0, o: D.robot(D.season(0), 'both') }], note: '<i>Closed</i>' };
    const H = await lab.mount('achievements', { closureDesk: careful });
    const html = H.portfolioToHtml(H.buildLearningPortfolio({ closureDesk: careful }, [], [], 1));
    expect(html).toContain('Season 1: 0 unsafe days, 0 rule breaks, 14 days closed without need'); expect(html).not.toContain('<i>Closed');
    expect(lab.host.textContent).toContain('Steady Hand');
  });
});
