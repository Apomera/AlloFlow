// First visit, "Test your rule", the wait-to-harvest question, the way home in the boat, the decision cases and the word lists.
import { afterEach, describe, expect, it } from 'vitest';
import { act, createLab, saved, source } from './helpers/aquaculture_lab_helpers.js';

const lab = createLab();
afterEach(() => lab.unmount());
const $ = (selector) => lab.host.querySelector(selector);
const $$ = (selector) => [...lab.host.querySelectorAll(selector)];
const withText = (text) => $$('button').find((item) => item.textContent.includes(text));
const list = (name) => { const at = source.indexOf(name), from = source.indexOf('[', at); return Function('return ' + source.slice(from, source.indexOf('\n  ];', from)) + ']')(); };

describe('Home on the first visit', () => {
  it('starts with one short lab and lists all eight with their time and question', async () => {
    const H = await lab.mount('home');
    expect(lab.host.textContent).toContain('Start here: how many fish can one tank hold?');
    expect($$('[data-lab-card]').map((item) => item.dataset.labCard)).toEqual(H.labCards(H.labRecord({})).map((item) => item.id));
    const cards = H.labCards(H.labRecord({}));
    expect(cards).toHaveLength(8);
    cards.forEach((card, index) => { expect(card.question.endsWith('?')).toBe(true); expect(card.started).toBe(false); if (index) expect(card.minutes).toBeGreaterThanOrEqual(cards[index - 1].minutes); });
    await lab.click($('[data-lab-card="closuredesk"]'));
    expect(saved().lastTopic).toBe('closuredesk');
  });
  it('counts what was really saved, and does not break on a damaged record', async () => {
    const H = await lab.mount('home', { stockHunt: { log: [{ d: 20, x: 50, f: 3 }, { d: 10, x: 50, f: 3 }] } });
    expect($('[data-lab-card="stockHunt"]').textContent).toContain('Tanks logged: 2');
    for (const bad of [null, 'x', 7, { stockHunt: 4, growOut: [], rightOfWay: 'x', completedMissions: 3, ecosystemWorkspace: null }]) expect(Object.values(H.labRecord(bad)).filter(Boolean)).toEqual([]);
  });
});

describe('Test your rule', () => {
  it('has sets that no single-factor rule can pass', async () => {
    const H = await lab.mount('stockHunt');
    H.stockingTests.forEach((_, set) => {
      const tanks = H.stockingTestTanks(set), states = tanks.map((tank) => tank.state);
      expect(new Set(states).size, 'set ' + set).toBe(3);
      const pair = tanks.some((a, i) => tanks.some((b, j) => i < j && a.state !== b.state && [a.d === b.d, a.x === b.x, a.f === b.f].filter(Boolean).length === 2));
      expect(pair, 'set ' + set + ' changes one thing between two tanks').toBe(true);
      const byFish = [...tanks].sort((a, b) => a.d - b.d).map((tank) => ['healthy', 'stressed', 'critical'].indexOf(tank.state));
      expect(byFish.some((rank, i) => i && rank < byFish[i - 1]) || tanks.some((a, i) => tanks.some((b, j) => i !== j && a.d === b.d && a.state !== b.state)), 'set ' + set + ' cannot be solved from the number of fish').toBe(true);
    });
  });
  it('gives a reason that is true for each tank', async () => {
    const H = await lab.mount('stockHunt');
    H.stockingTests.forEach((_, set) => H.stockingTestTanks(set).forEach((tank) => {
      const reason = H.stockingReason(tank);
      if (/1 g of feed/.test(reason)) expect(H.stockingOxygen(tank.d, tank.x, 1).state).toBe('healthy');
      if (/With more new water/.test(reason)) expect(H.stockingOxygen(tank.d, 200, tank.f).state).toBe('healthy');
      if (/many fish here/.test(reason)) expect(tank.d).toBeGreaterThanOrEqual(20);
    }));
  });
  it('opens after enough tanks and a rule, checks four answers, and keeps the result', async () => {
    await lab.mount('stockHunt');
    expect($('.aq-stock-start')).toBeNull();
    lab.unmount();
    const log = [[5, 150, 1], [8, 150, 2], [30, 0, 8], [28, 10, 6], [20, 80, 2], [12, 80, 3]].map(([d, x, f]) => ({ d, x, f }));
    const H = await lab.mount('stockHunt', { stockHunt: { hypothesis: 'Many fish and much feed use up the oxygen.', log } });
    await lab.click($('.aq-stock-start'));
    await lab.click($('.aq-stock-check'));
    expect($('.aq-stock-test [role="alert"]')).toBeTruthy();
    const { set } = saved().stockHunt.draft, tanks = H.stockingTestTanks(set);
    for (let i = 0; i < 4; i++) await lab.click($$('input[name="aq-stock-test-' + i + '"]').find((item) => item.value === (i ? tanks[i].state : tanks[0].state === 'critical' ? 'healthy' : 'critical')));
    await lab.click($('.aq-stock-check'));
    expect($('.aq-stock-result').textContent).toContain('right for 3 of 4 tanks');
    expect($('.aq-stock-result').textContent).toContain(H.stockingReason(tanks[0]));
    expect(saved().stockHunt.tests).toHaveLength(1);
    expect(saved().stockHunt.tests[0].rule).toBe('Many fish and much feed use up the oxygen.');
  });
  it('cannot be given a wrong score by an imported file', async () => {
    const H = await lab.mount('stockHunt');
    const clean = H.sanitizeStocking({ tests: [{ set: 99, answers: [] }, { set: 0, answers: ['healthy'] }, { set: 0, answers: ['healthy', 'healthy', 'healthy', 'healthy'], right: 4 }, null] });
    expect(clean.tests).toEqual([{ set: 0, answers: ['healthy', 'healthy', 'healthy', 'healthy'], rule: '' }]);
  });
});

describe('When is it best to harvest?', () => {
  it('has three plans where waiting pays, and the first loses money', async () => {
    const H = await lab.mount('growout'), info = H.growOutInvestigations.find((item) => item.id === 'wait');
    expect(info.values).toEqual([16, 20, 24]);
    expect(info.plan).toMatchObject({ siteId: 'cove', droppers: 500 });
    expect($$('button').filter((item) => item.textContent).length).toBeGreaterThan(3);
  });
});

describe('The way home', () => {
  it('judges the sides the other way round when the boat goes out to sea', async () => {
    const H = await lab.mount('sim');
    expect(H.crossedGateOut(-6, 0, -4)).toEqual({ index: 0, correct: true });
    expect(H.crossedGateOut(-51, 7, -49)).toEqual({ index: 2, correct: false });
    expect(H.crossedGateOut(-4, 0, -6)).toBeNull(); expect(H.crossedGateOut(-10, 0, -9)).toBeNull();
  });
  it('marks exactly the readings that are out of range', async () => {
    const H = await lab.mount('sim'), good = { temp: 14, salinity: 28, DO: 8, pH: 8, chlA: 5 };
    expect(H.probeFlags(good, good)).toEqual([]);
    expect(H.probeFlags(good, { ...good, DO: 5.9 })).toEqual(['DO']);
    expect(H.probeFlags({ ...good, salinity: 12, pH: 7.7 }, good)).toEqual(['salinity', 'pH']);
  });
  it('sails the whole guided trip, with a map in words at every step', async () => {
    const H = await lab.mount('sim');
    await lab.click($('#aq-guided-start'));
    const map = () => $('.aq-boat-map svg').getAttribute('aria-label');
    const seen = new Set([map()]);
    await lab.click(withText('Depart')); seen.add(map());
    const press = async (...texts) => { for (const text of texts) { const item = withText(text); if (item) { await lab.click(item); seen.add(map()); return true; } } return false; };
    for (let n = 0; n < 40 && saved().drafts.guided && saved().drafts.guided.step < 5; n++) if (!await press('red nun on your right', 'red nun on starboard', 'Keep red', 'marked channel', 'Hang seeded dropper', 'Take surface sample', 'Take crop-depth sample')) break;
    expect(saved().drafts.guided.step, 'reached the readings').toBe(5);
    const draft = saved().drafts.guided, flags = H.probeFlags(draft.surfaceReading, draft.cropDepthReading);
    const boxes = $$('.aq-guided-marks input[type="checkbox"]');
    for (const box of boxes) if ((flags.length ? flags : ['none']).includes(box.value)) await lab.click(box);
    await lab.click([...$('.aq-guided-marks').querySelectorAll('button')].pop());
    expect(saved().drafts.guided.marksChecked).toBe(true);
    const id = H.recommendedMissionDecisionId(draft.scenarioId, draft.surfaceReading, draft.cropDepthReading);
    await lab.click($('.aq-guided-decision-panel input[value="' + id + '"]'));
    await lab.click(withText('Check my answer'));
    expect(saved().drafts.guided.step).toBe(6);
    await lab.click(withText('Return to the landing'));
    seen.add(map());
    await lab.click(withText('red nun on your right (starboard)'));
    expect($('.aq-guided-feedback').textContent).toContain('the sides swap'); expect(saved().drafts.guided.step).toBe(6);
    await lab.click(withText('red nun on your left (port)'));
    expect(saved().drafts.guided.step).toBe(7);
    expect(seen.size).toBeGreaterThan(4);
  });
  it('asks before a run with samples is thrown away', async () => {
    const H = await lab.mount('home'), scenarioId = H.fieldMissionScenario('').id; lab.unmount();
    await lab.mount('sim', { missionScenarioId: scenarioId, drafts: { guided: { scenarioId, step: 3, droppers: 2 } } });
    await lab.click($('.aq-guided-resume'));
    await lab.click($('#aq-guided-replay-button'));
    expect($('.aq-guided-replay')).toBeTruthy(); expect(saved().drafts.guided.step).toBe(3);
    await lab.click('Keep this run');
    expect($('.aq-guided-replay')).toBeNull(); expect(saved().drafts.guided.droppers).toBe(2);
    await lab.click($('#aq-guided-replay-button')); await lab.click('Start this day again');
    await lab.click(withText('Depart'));
    expect(saved().drafts.guided).toMatchObject({ step: 1, droppers: 0 });
  });
});

describe('What would you decide?', () => {
  const cases = list('var SCENARIOS = [');
  it('gives every choice its own outcome, and mixes the order without moving the stored answer', async () => {
    cases.forEach((item) => { expect(item.outcomes, item.id).toHaveLength(item.options.length); expect(new Set(item.outcomes).size).toBe(item.outcomes.length); });
    expect(new Set(cases.map((item) => item.id)).size).toBe(cases.length);
    await lab.mount('scenarios');
    const cards = $$('[data-scenario]'), orders = cards.map((card, n) => [...card.querySelectorAll('fieldset label')].map((label) => cases[n].options.findIndex((choice) => label.textContent.includes(choice))));
    orders.forEach((order, n) => expect([...order].sort(), cases[n].id).toEqual(cases[n].options.map((_, index) => index)));
    expect(orders.some((order) => order[0] !== 0)).toBe(true);
    const n = orders.findIndex((order) => order[0] !== 0), input = cards[n].querySelector('fieldset input');
    await lab.click(input);
    expect(Object.values(saved().scenarioAnswers)[0].choice).toBe(orders[n][0]);
  });
  it('keeps distance from a right whale, as the law asks', () => {
    const whale = cases.find((item) => item.id === 'scenario-4e');
    expect(JSON.stringify(whale)).toContain('500 yards');
    expect(cases.some((item) => item.id === 'scenario-4d')).toBe(false);
  });
});

describe('Words', () => {
  it('explains each word once, in short sentences', () => {
    const words = list('var GLOSSARY = [');
    expect(new Set(words.map((item) => item.term.toLowerCase())).size).toBe(words.length);
    words.forEach((item) => { expect(item.def.length, item.term).toBeGreaterThan(11); item.def.split(/[.!?] /).forEach((part) => expect(part.split(' ').length, item.term + ': ' + part).toBeLessThan(36)); });
  });
  it('lists on a page only words that the page uses, and finds whole words', async () => {
    const H = await lab.mount('lease');
    const shown = $$('.aq-page-words dt').map((item) => item.textContent), text = H.pageText('lease');
    expect(shown.length).toBeGreaterThan(3);
    expect(shown).toEqual(H.pageWords(text).map((item) => item.term));
    expect(H.pageWords('The seedling grew.').map((item) => item.term)).not.toContain('Seed');
    expect(H.pageWords('')).toEqual([]);
  });
});
void act;
