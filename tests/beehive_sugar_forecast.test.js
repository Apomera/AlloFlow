import { beforeAll, describe, expect, it } from 'vitest';
import { loadTool, renderTool, resetStemLab } from './helpers/stem_widgets_smoke_harness.js';

beforeAll(() => {
  resetStemLab();
  loadTool('stem_lab/stem_tool_beehive.js', 'beehive');
});

const colony = (patch = {}) => ({
  viewMode: 'beekeeper', beeView: 'scene', day: 40, tutorialDone: true, autoAdvance: false, soundOn: false,
  queenHealth: 88, workers: 28000, honey: 42, syrup: 0, pollen: 18, brood: 9000, morale: 78, varroaLevel: 6,
  habitat: 70, supersAdded: 1, actionPoints: 3, colonySurvived: true, ...patch
});

describe('Beehive simulation forecasts', () => {
  function cards(patch) {
    const el = document.createElement('div');
    el.innerHTML = renderTool('beehive', { beehive: colony({ showTreatModal: true, ...patch }) });
    return Object.fromEntries([...el.querySelectorAll('[data-treatment-id]')].map(card => [card.dataset.treatmentId, card]));
  }

  it('keeps the sugar forecast within the range printed on its card', () => {
    const card = cards({ varroaLevel: 30 }).sugar_dust;
    const [, low, high] = card.textContent.match(/~(\d+)\D+(\d+)% of mites/).map(Number);
    const projection = Number(card.textContent.match(/Kills ~(\d+)%/)[1]);
    expect(projection).toBeGreaterThanOrEqual(low);
    expect(projection).toBeLessThanOrEqual(high);
    expect(card.dataset.treatmentForecast).toBe('30-to-27');
  });

  it('keeps the supplemental option available without recommending it by itself', () => {
    const marked = [];
    for (const day of [10, 40, 70, 100]) for (const brood of [800, 2500, 9000]) {
      const all = cards({ day, brood, varroaLevel: 40 });
      const best = Object.keys(all).filter(id => all[id].querySelector('[data-treatment-recommended]'));
      expect(Object.keys(all)).toHaveLength(5);
      expect(all.sugar_dust).toBeDefined();
      expect(best.length).toBeLessThanOrEqual(1);
      expect(best).not.toContain('sugar_dust');
      marked.push(day + '/' + brood + ' ' + (best[0] || 'none'));
    }
    expect(marked).toContain('100/800 oxalic');
    expect(marked).toContain('100/2500 none');
  });
});
