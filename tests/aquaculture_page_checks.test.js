// Questions for a single page: the answer must stand on that page. And claims we removed must not come back.
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { createLab, saved, source } from './helpers/aquaculture_lab_helpers.js';

const lab = createLab();
let H;
beforeAll(async () => { H = await lab.mount('home'); lab.unmount(); });
afterEach(() => lab.unmount());
const $ = (selector) => lab.host.querySelector(selector);
const $$ = (selector) => [...lab.host.querySelectorAll(selector)];
const LABS = ['ecosystem', 'sim', 'growout', 'stockHunt', 'musseldeep', 'rightofway', 'hatcherycount', 'closuredesk'];
// Page → words on that page that hold the answer. A new question needs a row here.
const PROOF = {
  agencies: 'separate step from the state lease', mroenforcement: 'Do not confront anyone', certifications: 'Fish and shellfish raised for food are left out', regframework: 'agreement, not a federal law', globalperspectives: 'when the tiny algae that mussels eat ran short',
  techdeep: 'Hang the ropes too early and other sea life covers them', kelpdeep2: 'spoil in two days', climproj: 'It says what is likely if something else happens', aqlawsuits: 'Clean Water Act permits', profiles: 'called seed', coopdeep: 'Members run the co-op and share what it earns', success: 'switched to the native American oyster',
  intlmarkets: 'competes with Maine salmon', aqtimeline: 'sent mud and sawdust into the river', events: 'without a full lease', familydeep: 'needs approval from the state marine resources commissioner', mainetowns: 'Most of Maine\'s farmed oysters come from this river', waterfront2: 'high property and repair costs threaten small wharves',
  indgroups: 'The state, not this group, runs the lobster apprentice program', notablepeople: 'Jobs change, so follow the links', aqconferences: 'look at each website before you plan a trip', researchstations: 'keeps living algae and sends them to scientists', hatcherydeep: 'the cultch is finely ground shell',
  weatheraq: 'Rivers pour fresh water into the bay, so the salt level drops', wqthresh: '14-30 PSU. It can live with big changes', watercol: 'Kelp gets the most light here', boats: 'can go into shallow water', knots: 'loop that does not slip', hatchwf: 'this feels like spring', hatcherygear: 'If the algae die, the larvae have nothing to eat', scallopdeep: 'about 3 to 4 years to reach market size', businessplan: 'little or no income until the first harvest',
  advecon: 'Pay the 600 hours', aqloans: 'If you pledge your home, you could lose it', aqinsurance: 'sales lost to a closure', aqsoftware: 'which shellfish to stop selling', community: 'Growers depend on one buyer', workforce: 'You are paid for 2,000 hours of farm work', studcareer: 'Spend a day on a farm', mentorship: 'A good mentor explains why, not only how', training: 'cooking does not make red-tide shellfish safe', failures: 'sell to more than one kind of buyer',
  dailyops: 'who, where and when before you land', mistakes: 'before you send in the application', regsdetail: 'Standard leases require a public hearing', aqchemicals: 'Never mix bleach with acids, ammonia or peroxide', aqlaboratory: 'cuts a very thin slice of the animal', procedures: 'Visit the site at different stages of the tide', maintenance: 'flush the motor with fresh water',
  permitsbystate: 'so check before you apply', chefs: 'replace it', culinary: 'kelp salads', voices: 'Do not quote as a real person', aqfacts: 'depends on one river',
};

describe('Questions for one page', () => {
  it('has the answer on the page, and a row of proof for every question', () => {
    expect(H.pageChecks.flatMap((item) => item.pages).sort()).toEqual(Object.keys(PROOF).sort());
    const gaps = Object.entries(PROOF).filter(([id, words]) => !H.pageText(id).includes(words)).map(([id]) => id);
    expect(gaps).toEqual([]);
  });
  it('is built fairly: four different answers, and length does not point at the right one', () => {
    H.pageChecks.forEach((item) => {
      expect(new Set(item.a).size, item.q).toBe(4); expect(item.a[item.correct], item.q).toBeTruthy(); expect(item.explain.length, item.q).toBeGreaterThan(40);
      expect(item.pages, item.q).toHaveLength(1); expect(LABS).not.toContain(item.pages[0]);
    });
    const longest = H.pageChecks.filter((item) => item.a.every((answer, index) => index === item.correct || answer.length < item.a[item.correct].length));
    expect(longest.length).toBeLessThan(H.pageChecks.length / 4);
    [0, 1, 2, 3].forEach((spot) => expect(H.pageChecks.filter((item) => item.correct === spot).length).toBeLessThan(H.pageChecks.length * 0.4));
  });
  it('stays out of the quiz, so each checkpoint still has ten questions', () => {
    expect(H.quizQuestions).toHaveLength(70);
    const quiz = new Set(H.quizQuestions.map((item) => item.q));
    H.pageChecks.forEach((item) => expect(quiz.has(item.q), item.q).toBe(false));
  });
  it('shows the question on its page, hides the answer after a wrong pick, and saves a right one', async () => {
    for (const id of ['knots', 'climproj', 'mroenforcement']) {
      await lab.mount(id);
      const item = H.pageQuestions(id)[0];
      expect($('#aq-check-question').textContent, id).toBe(item.q);
      const pick = (text) => lab.click($$('.aq-check-option').find((button) => button.textContent.includes(text)));
      await pick(item.a[(item.correct + 1) % 4]);
      expect($('.aq-topic-end').textContent).not.toContain(item.explain);
      expect(saved().checkedTopics?.[id]).toBeUndefined();
      await pick(item.a[item.correct]);
      expect($('.aq-topic-end').textContent).toContain(item.explain);
      expect(saved().checkedTopics[id]).toBeTypeOf('number');
      lab.unmount();
    }
  });
});

describe('Claims that were checked and removed', () => {
  // Each of these stood in the tool once and could not be supported.
  const GONE = [/Best Choice["”]? (on|for)\b/i, /PCB \+ dioxin from sea-bottom/i, /Storm Prediction Center/i, /closures \+ gear modifications apply to aquaculture/i, /Maine requires sinking rope/i, /24 US states/, /Maine lobster fishery substantially diminished/i];
  it('does not say them again anywhere in the tool', () => {
    expect(GONE.filter((pattern) => pattern.test(source)).map(String)).toEqual([]);
  });
  it('does not say that the closed kelp company still buys kelp', () => {
    const now = source.split('\n').filter((line) => /Atlantic Sea Farms (buys|supplies|provides)\b/i.test(line));
    expect(now.map((line) => line.trim().slice(0, 160))).toEqual([]);
  });
});

// The right answers, read against page and explanation by a person.
const RIGHT = [
  ['agencies', 'The U.S. Army Corps of Engineers'],
  ['mroenforcement', 'Note the time and place, then call Marine Patrol'],
  ['certifications', 'No, the seal leaves out fish and shellfish'],
  ['regframework', 'An agreement on shellfish safety that states use to write their rules'],
  ['globalperspectives', 'The tiny algae that mussels eat ran short'],
  ['techdeep', 'Other sea life covers them first'],
  ['kelpdeep2', 'Fresh kelp can spoil in about two days'],
  ['climproj', 'It says what is likely if something else happens'],
  ['aqlawsuits', 'They ran salmon pens without Clean Water Act permits'],
  ['profiles', 'Young oysters, called seed'],
  ['coopdeep', 'Members run the co-op and share what it earns'],
  ['success', 'They switched to the native American oyster'],
  ['intlmarkets', 'Both sell salmon in the United States'],
  ['aqtimeline', 'Mud and sawdust from mills, dams and cleared land'],
  ['events', 'Trying a small farm without a full lease'],
  ['familydeep', 'A state official, the commissioner, must approve it'],
  ['mainetowns', 'The Damariscotta River'],
  ['waterfront2', 'High property and repair costs'],
  ['indgroups', 'The state'],
  ['notablepeople', 'People change jobs'],
  ['aqconferences', 'Check the date on the group\'s own website'],
  ['researchstations', 'Scientists and fish and shellfish growers'],
  ['hatcherydeep', 'Tiny grains of ground shell'],
  ['weatheraq', 'Salinity, because fresh water stresses shellfish'],
  ['wqthresh', 'Eastern oyster'],
  ['watercol', 'Kelp needs light to grow'],
  ['boats', 'An open working skiff'],
  ['knots', 'A bowline'],
  ['hatchwf', 'So they become ready to release eggs and sperm'],
  ['hatcherygear', 'They starve, because algae are their food'],
  ['scallopdeep', 'They need about three to four years to reach market size'],
  ['businessplan', 'There is little or no income until the first harvest'],
  ['dailyops', 'A tag that says who harvested it, where and when'],
  ['mistakes', 'Before you send in the application'],
  ['regsdetail', 'A standard lease'],
  ['aqchemicals', 'Bleach and ammonia'],
  ['aqlaboratory', 'Studies thin slices of the animal under a microscope'],
  ['procedures', 'Visit it at different stages of the tide'],
  ['maintenance', 'Flush it with fresh water'],
  ['permitsbystate', 'Check the facts with the state agency'],
  ['chefs', 'Be honest and replace it'],
  ['culinary', 'Kelp'],
  ['voices', 'No, the speakers are invented for this lesson'],
  ['aqfacts', 'Trouble in that river would hurt most of the crop'],
  ['advecon', 'Worn gear and the farmer\'s own time are not counted yet'],
  ['aqloans', 'You can lose the home'],
  ['aqinsurance', 'No, it does not cover a closure'],
  ['aqsoftware', 'The harvest log and tags'],
  ['community', 'Depending on one buyer is risky'],
  ['workforce', 'You are paid for farm work while you learn'],
  ['studcareer', 'Spend a day on a farm'],
  ['mentorship', 'Explains why, not only how'],
  ['training', 'No, cooking does not remove the toxin'],
  ['failures', 'Keeping savings and more than one buyer']
];
describe('The marked answers', () => {
  it('marks the reviewed answer as right', () => {
    const start = source.indexOf('var AQ_PAGE_CHECKS'), list = Function('return [' + source.slice(source.indexOf('[', start) + 1, source.indexOf('\n  ];', start)) + ']')();
    expect(list.map((item) => [item.pages[0], item.a[item.correct]])).toEqual(RIGHT);
  });
});
