import { afterEach, describe, expect, it } from 'vitest';
import { createLab, source } from './helpers/aquaculture_lab_helpers.js';

const lab = createLab();
afterEach(() => lab.unmount());
const defaults = (id) => Function('return ' + source.match(new RegExp('\\n    ' + id + ': \\{[^\\n]*defaults: (\\{[^}]*\\})'))[1])();
const farm = (environmentId, organisms, water = {}, disturbanceId = 'none') => ({ environmentId, organisms, water: { ...defaults(environmentId), ...water }, disturbanceId });
const RAS = { salmon: 2, nitrifiers: 3, 'sea-cucumber': 1, dulse: 1 };

describe('Water chemistry', () => {
  it('matches published oxygen saturation and ammonia values', async () => {
    const H = await lab.mount('ecosystem');
    // Fresh water at sea level: 14.6 mg/L at 0 °C, 9.1 mg/L at 20 °C. Sea water (35 ppt) at 20 °C: about 7.4 mg/L.
    expect(H.oxygenSaturationMgL(0, 0)).toBeCloseTo(14.6, 0);
    expect(H.oxygenSaturationMgL(20, 0)).toBeCloseTo(9.1, 1);
    expect(H.oxygenSaturationMgL(20, 35)).toBeCloseTo(7.4, 1);
    const share = (pH, temperature) => H.unionizedAmmoniaFraction(temperature, pH).fraction;
    // Emerson et al. 1975: about 3.8% of total ammonia is NH3 at pH 8 and 20 °C.
    expect(share(8, 20)).toBeCloseTo(.038, 2);
    expect(share(9, 20)).toBeGreaterThan(share(8, 20) * 5);
    expect(share(8, 25)).toBeGreaterThan(share(8, 10));
  });
});

describe('Ecosystem model', () => {
  it('scores more filter bacteria as better, never worse', async () => {
    const H = await lab.mount('ecosystem');
    const ammonia = [0, 1, 2, 3, 4, 5].map((nitrifiers) => H.calculateEcosystem(farm('ras', { ...RAS, nitrifiers })).ammonia);
    for (let i = 1; i < ammonia.length; i++) expect(ammonia[i]).toBeLessThanOrEqual(ammonia[i - 1]);
    expect(ammonia[5]).toBeLessThan(ammonia[0]);
  });

  it('shows less nitrite as the filter grows, and more when low pH slows it', async () => {
    const H = await lab.mount('ecosystem');
    const share = (nitrifiers, water) => { const model = H.calculateEcosystem(farm('ras', { ...RAS, nitrifiers }, water)); return model.nitrite / (model.nitrite + model.nitrate); };
    for (const pH of [6.6, 6.8, 7.6, 8.4, 8.8]) {
      const byFilter = [1, 2, 3, 4, 5].map((nitrifiers) => share(nitrifiers, { pH })), mgL = [1, 2, 3, 4, 5].map((nitrifiers) => H.calculateEcosystem(farm('ras', { ...RAS, nitrifiers }, { pH })).nitrite);
      for (let i = 1; i < byFilter.length; i++) { expect(byFilter[i]).toBeLessThan(byFilter[i - 1]); expect(mgL[i]).toBeLessThan(mgL[i - 1]); }
    }
    expect(share(3, { pH: 6.6 })).toBeGreaterThan(share(3, { pH: 7.6 }));
  });

  it('leaves unfed crops alone when the feed changes', async () => {
    const H = await lab.mount('ecosystem');
    const calm = H.calculateEcosystem(farm('longline', { mussel: 2, kelp: 2 })), fed = H.calculateEcosystem(farm('longline', { mussel: 2, kelp: 2 }, {}, 'feed'));
    expect(fed.disturbanceApplies).toBe(false);
    expect([fed.oxygen, fed.ammonia]).toEqual([calm.oxygen, calm.ammonia]);
    expect(H.calculateEcosystem(farm('netpen', { salmon: 2 }, {}, 'feed')).disturbanceApplies).toBe(true);
    // What matters is the stock, not the kind of farm.
    expect(H.calculateEcosystem(farm('netpen', { mussel: 2, kelp: 2 }, {}, 'feed')).disturbanceApplies).toBe(false);
    expect(H.calculateEcosystem(farm('longline', { mussel: 2, salmon: 2 }, {}, 'feed')).disturbanceApplies).toBe(true);
  });

  it('makes the same ammonia more dangerous at a higher pH', async () => {
    const H = await lab.mount('ecosystem');
    const survival = [7.2, 8, 8.5, 9].map((pH) => H.simulateEcosystemYear(farm('netpen', { salmon: 3 }, { pH, ammonia: 1.2 })).summary.survival);
    for (let i = 1; i < survival.length; i++) expect(survival[i]).toBeLessThanOrEqual(survival[i - 1]);
    expect(survival[3]).toBeLessThan(survival[0]);
  });

  it('kills a cold-water fish that is held far too warm', async () => {
    const H = await lab.mount('ecosystem');
    expect(H.simulateEcosystemYear(farm('raceway', { trout: 1 }, { temperature: 32 })).summary.survival).toBeLessThan(10);
  });

  it('keeps every value finite and in range at the edges of the controls', async () => {
    const H = await lab.mount('ecosystem');
    for (const environmentId of ['longline', 'ras', 'bottom', 'raceway', 'netpen'])
      for (const temperature of [0, 32]) for (const salinity of [0, 38]) for (const exchange of [0, 100]) for (const oxygen of [2, 14]) {
        // Some of these kill every animal; the year still has to finish.
        const scenario = farm(environmentId, { salmon: 5, mussel: 5, kelp: 5 }, { temperature, salinity, exchange, oxygen, pH: 9, ammonia: 2 }, 'heatwave');
        const model = H.calculateEcosystem(scenario), year = H.simulateEcosystemYear(scenario);
        [model.oxygen, model.ammonia, model.clarity, model.habitat, model.resilience, year.summary.survival, year.summary.endingBiomass].forEach((value) => { expect(Number.isFinite(value)).toBe(true); expect(value).toBeGreaterThanOrEqual(0); });
        expect(year.summary.survival).toBeLessThanOrEqual(100);
      }
  });

  it('starts every ready-made farm in a stable year', async () => {
    const H = await lab.mount('ecosystem');
    for (const id of ['stocking-tradeoff', 'oxygen-buffer', 'flow-response']) expect(H.ecosystemInvestigation(id)).toBeTruthy();
    expect(H.calculateEcosystem(farm('ras', RAS)).status).toBe('Stable');
    expect(H.calculateEcosystem(farm('longline', { oyster: 2, mussel: 2, kelp: 2, phytoplankton: 1 })).status).toBe('Stable');
  });

  // A saved record says which model made it, so changing the equations must change the version too.
  it('ties the version label to the numbers it produces', async () => {
    const H = await lab.mount('ecosystem');
    const print = [farm('ras', RAS), farm('raceway', { trout: 3, nitrifiers: 2 }, {}, 'pump'), farm('longline', { mussel: 2, kelp: 2 }, {}, 'heatwave')].map((scenario) => {
      const model = H.calculateEcosystem(scenario), year = H.simulateEcosystemYear(scenario).summary;
      return [model.oxygen, model.ammonia, year.survival, year.endingBiomass];
    });
    expect({ version: H.ecosystemModelVersion, print }).toMatchInlineSnapshot(`
      {
        "print": [
          [
            7.54,
            0.41,
            96,
            10.2,
          ],
          [
            5.04,
            0.43,
            94,
            10.2,
          ],
          [
            7.8,
            0.03,
            86,
            3.7,
          ],
        ],
        "version": "2026.12-gas-nitrogen",
      }
    `);
  });
});

describe('Limits are stated beside the control', () => {
  it('promises the seaweed oxygen lift only where the model gives it', async () => {
    const state = (salinity, organisms) => ({ ecosystemWorkspace: { ...farm('longline', organisms, { temperature: 13, salinity, oxygen: 9 }), exchange: 50 } });
    for (const [salinity, organisms, lifted] of [[30, { kelp: 2 }, true], [5, { kelp: 2 }, false], [30, { mussel: 2 }, false]]) {
      lab.unmount();
      const H = await lab.mount('ecosystem', state(salinity, organisms));
      expect(H.calculateEcosystem(state(salinity, organisms).ecosystemWorkspace).hasProducers).toBe(lifted);
      expect(/Seaweed can lift that by about 4%/.test(lab.host.querySelector('#aq-eco-oxygen-ceiling').textContent)).toBe(lifted);
    }
  });

  it('says filter feeders never run out of food here and links to the page where they do', async () => {
    await lab.mount('ecosystem');
    expect(lab.host.querySelector('#aq-eco-shellfish-note').textContent).toContain('do not run out of food');
    await lab.click('Open Grow-Out Season');
    expect(lab.host.querySelector('.aq-grow-lab')).toBeTruthy();
  });
});
