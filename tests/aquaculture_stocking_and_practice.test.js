import { afterEach, describe, expect, it } from 'vitest';
import { createLab, saved } from './helpers/aquaculture_lab_helpers.js';

const lab = createLab();
afterEach(() => lab.unmount());

describe('Stocking discovery', () => {
  it('uses oxygen in proportion to fish and feed, and gains it from new water', async () => {
    const H = await lab.mount('stockHunt');
    const at = (...args) => H.stockingOxygen(...args).oxygen;
    expect(at(10, 80, 2.5)).toBeGreaterThan(at(20, 80, 2.5));
    expect(at(10, 80, 2)).toBeGreaterThan(at(10, 80, 6));
    expect(at(20, 150, 2.5)).toBeGreaterThan(at(20, 50, 2.5));
    expect(at(30, 0, 8)).toBe(0);
    const seen = new Set();
    for (let d = 2; d <= 30; d++) for (let x = 0; x <= 200; x += 5) for (const f of [.5, 2.5, 5, 8]) {
      const now = H.stockingOxygen(d, x, f);
      expect(now.oxygen).toBeGreaterThanOrEqual(0);
      expect(now.oxygen).toBeLessThanOrEqual(9);
      expect(now.state).toBe(now.oxygen >= 6 ? 'healthy' : now.oxygen >= 4 ? 'stressed' : 'critical');
      seen.add(now.state);
    }
    expect(seen.size).toBe(3);
  });

  it('works out a logged state again instead of trusting an imported one', async () => {
    const H = await lab.mount('stockHunt');
    const clean = H.sanitizeStocking({ density: 'x', log: [{ d: 30, x: 0, f: 8, doL: 9, state: 'healthy' }, null, 4] });
    expect(clean.density).toBe(12);
    expect(clean.log).toEqual([{ d: 30, x: 0, f: 8, doL: 0, state: 'critical', was: 9 }]);
    // The old reading stays beside the corrected one, however often the work is saved.
    expect(H.sanitizeStocking(H.sanitizeStocking(clean)).log).toEqual(clean.log);
    expect(H.sanitizeStocking({ log: [{ d: 12, x: 80, f: 2.5, doL: H.stockingOxygen(12, 80, 2.5).oxygen }] }).log[0].was).toBeUndefined();
    const mine = { log: Array.from({ length: 20 }, (_, i) => ({ d: 2 + i, x: 80, f: 2.5 })) };
    const merged = H.mergeStocking(mine, { log: [{ d: 30, x: 200, f: 1 }] });
    expect(merged.log).toHaveLength(20);
    expect(merged.log.map((item) => item.d)).toEqual(mine.log.map((item) => item.d));
  });

  it('can undo a clear after a second clear, another log or a new explanation', async () => {
    const work = { stockHunt: { hypothesis: 'First idea.', log: [{ d: 20, x: 50, f: 3 }] } };
    await lab.mount('stockHunt', work);
    await lab.click('Clear everything');
    await lab.click('Clear everything');
    await lab.click(lab.host.querySelector('.aq-stock-log'));
    await lab.click(lab.host.querySelector('#sh-und'));
    await lab.type(lab.host.querySelector('#sh-explain'), 'Fish use oxygen and new water brings it back.');
    await lab.click('Undo');
    expect(saved().stockHunt).toMatchObject({ hypothesis: 'First idea.', explanation: 'Fish use oxygen and new water brings it back.', understood: true });
    expect(saved().stockHunt.log.map((item) => item.d)).toEqual([20, 12]);
    expect(lab.host.querySelector('#sh-explain').value).toBe('Fish use oxygen and new water brings it back.');
  });

  it('keeps the old reading when the same tank was logged again', async () => {
    const H = await lab.mount('stockHunt');
    const mine = { log: [{ d: 10, x: 0, f: 2.5, doL: 7.6 }, { d: 10, x: 0, f: 2.5 }] }, merged = H.mergeStocking(mine, { log: [{ d: 5, x: 100, f: 1 }] });
    expect(merged.log).toHaveLength(2);
    expect(merged.log.find((item) => item.d === 10).was).toBe(7.6);
  });

  it('keeps a long answer from the first version of the page', async () => {
    const answer = 'More fish need more new water. '.repeat(60).trim();
    await lab.mount('stockHunt', { stockHunt: { hypothesis: answer, explanation: answer, understood: true, log: [{ d: 20, x: 50, f: 3, doL: 7.7, state: 'healthy' }] } });
    expect(lab.host.querySelector('#sh-hypo').value).toBe(answer);
    expect(lab.host.querySelector('#sh-explain').value).toBe(answer);
    expect(lab.host.querySelector('.aq-stock-recalculated')).not.toBeNull();
    expect(lab.host.textContent).toContain('(was 7.7)');
    await lab.click(lab.host.querySelector('.aq-stock-log'));
    expect(saved().stockHunt.hypothesis).toBe(answer);
    expect(saved().stockHunt.log[0].was).toBe(7.7);
  });

  it('logs a tank, clears everything, and undoes the clear', async () => {
    await lab.mount('stockHunt');
    await lab.click(lab.host.querySelector('.aq-stock-log'));
    expect(saved().stockHunt.log).toHaveLength(1);
    await lab.click('Clear everything');
    expect(saved().stockHunt.log).toHaveLength(0);
    await lab.type(lab.host.querySelector('#sh-hypo'), 'Written after clearing.');
    await lab.click('Undo');
    expect(saved().stockHunt.log).toHaveLength(1);
    expect(saved().stockHunt.hypothesis).toBe('Written after clearing.');
  });
});

describe('Decision practice', () => {
  it('asks for a choice before it shows one view, and keeps the answer', async () => {
    await lab.mount('scenarios');
    const card = lab.host.querySelector('[data-scenario]');
    const compare = card.querySelector('.aq-decide-compare');
    expect(compare.disabled).toBe(true);
    expect(card.textContent).not.toContain('One experienced view');
    const pick = [...card.querySelectorAll('fieldset label')].find((item) => item.textContent.includes('tank of clean water'));
    await lab.click(pick.querySelector('input'));
    await lab.type(card.querySelector('textarea'), 'I would lose a day but keep my buyers.');
    await lab.click(card.querySelector('.aq-decide-compare'));
    expect(card.textContent).toContain('One experienced view');
    expect(card.querySelector('.aq-decide-outcome').textContent).toContain('Harvesting in a closed area is against the law.');
    expect(card.querySelectorAll('details li')).toHaveLength(3);
    const answers = Object.values(saved().scenarioAnswers);
    expect(answers).toEqual([{ choice: 1, reason: 'I would lose a day but keep my buyers.', revealed: true }]);
  });

  it('keeps a reason written before the choice', async () => {
    await lab.mount('scenarios');
    const card = lab.host.querySelector('[data-scenario]'), id = card.getAttribute('data-scenario');
    await lab.type(card.querySelector('textarea'), 'I would check the closure map first.');
    expect(saved().scenarioAnswers[id]).toMatchObject({ choice: null, reason: 'I would check the closure map first.', revealed: false });
    lab.unmount();
    const state = { scenarioAnswers: { [id]: { choice: null, reason: 'I would check the closure map first.', revealed: true } } };
    const H = await lab.mount('scenarios', state);
    expect(lab.host.querySelector('[data-scenario] textarea').value).toBe('I would check the closure map first.');
    expect(lab.host.querySelector('[data-scenario] .aq-decide-compare').disabled).toBe(true);
    expect(H.sanitizeScenarioAnswers(state.scenarioAnswers)[id].revealed).toBe(false);
  });

  it('keeps both texts when a half-written reason meets a finished one', async () => {
    const H = await lab.mount('scenarios');
    const id = lab.host.querySelector('[data-scenario]').getAttribute('data-scenario');
    const mine = { scenarioAnswers: { [id]: { choice: null, reason: 'Because' } } }, theirs = { scenarioAnswers: { [id]: { choice: 1, reason: 'The closure map was red.', revealed: true } } };
    const merged = H.mergeLearningPortfolio(mine, { kind: 'aquaculture-learning-portfolio', version: 1, learning: theirs }, ['lease']);
    expect(merged.scenarioAnswers[id]).toEqual({ choice: 1, reason: 'The closure map was red. / Because', revealed: true });
  });

  it('leaves room for two joined answers but not for one endless one', async () => {
    await lab.mount('scenarios');
    const box = lab.host.querySelector('[data-scenario] textarea');
    expect(box.maxLength).toBe(300);
    await lab.type(box, 'y'.repeat(400));
    expect(Object.values(saved().scenarioAnswers)[0].reason).toHaveLength(300);
  });

  it('returns focus to the reason after Think again', async () => {
    await lab.mount('scenarios');
    const card = lab.host.querySelector('[data-scenario]');
    await lab.click(card.querySelector('input[type="radio"]'));
    await lab.click(card.querySelector('.aq-decide-compare'));
    await lab.click([...card.querySelectorAll('button')].find((item) => item.textContent === 'Think again'));
    await new Promise((resolve) => setTimeout(resolve, 5));
    expect(document.activeElement).toBe(card.querySelector('textarea'));
  });

  it('drops answers it cannot match to a question', async () => {
    const H = await lab.mount('scenarios');
    expect(H.sanitizeScenarioAnswers({ nope: { choice: 0 }, __proto__: { choice: 0 } })).toEqual({});
    expect(H.sanitizeScenarioAnswers('text')).toEqual({});
  });
});
