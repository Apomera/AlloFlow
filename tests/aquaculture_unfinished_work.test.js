// Work that is not finished yet must survive a reload, and one learner's work must never reach the next one by accident.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { KEY, act, createLab, saved } from './helpers/aquaculture_lab_helpers.js';

const lab = createLab();
afterEach(() => lab.unmount());
const $ = (selector) => lab.host.querySelector(selector);
const $$ = (selector) => [...lab.host.querySelectorAll(selector)];
const withText = (text, selector = 'button') => $$(selector).find((item) => item.textContent.includes(text));
const wait = () => act(async () => { await new Promise((done) => setTimeout(done, 20)); });
const spoken = async () => { await act(async () => { await new Promise((done) => setTimeout(done, 60)); }); return document.getElementById('allo-live-aq').textContent; };
// A reload: the saved record goes into a new page.
const reload = async (topic) => { const { lastTopic, ...state } = saved(); lab.unmount(); await lab.mount(topic, state); };

describe('Drafts', () => {
  it('drops a draft that no longer fits the lab', async () => {
    const H = await lab.mount('home');
    const empty = { guided: null, decisions: {}, quiz: {}, captain: null };
    for (const bad of [null, 4, 'x', [], { guided: 4, decisions: [1], quiz: 'x', captain: { note: 'No run' } }]) expect(H.sanitizeDrafts(bad)).toEqual(empty);
    expect(H.sanitizeDrafts({ guided: { scenarioId: 'no-such-day', step: 3 } }).guided).toBeNull();
    expect(H.sanitizeDrafts({ decisions: { 'mission-3': { choiceIndex: 9, reflection: '' }, 'mission-99': { choiceIndex: 1 }, constructor: { choiceIndex: 1 } } }).decisions).toEqual({});
    const stamp = H.quizStamp('checkpoint-2');
    expect(H.sanitizeDrafts({ quiz: { 'checkpoint-2': { idx: 40, answers: { 0: 1, 1: 9, 2: 'x', 77: 1 }, mix: 3, stamp } } }).quiz['checkpoint-2']).toEqual({ idx: 9, answers: { 0: 1 }, mix: 3, stamp });
    expect(H.sanitizeDrafts({ quiz: { 'checkpoint-2': { idx: 4, answers: { 0: 1 }, stamp: stamp + 1 } } }).quiz).toEqual({});
  });

  it('never puts a learner past a step whose evidence is missing', async () => {
    const H = await lab.mount('home');
    const scenarioId = H.fieldMissionScenario('').id, read = (depth) => H.missionScenarioProbeReading(scenarioId, depth, 'guided');
    const guided = (draft) => H.sanitizeDrafts({ guided: { scenarioId, ...draft } }).guided;
    expect(guided({ step: 0 })).toBeNull();
    expect(guided({ step: 5, droppers: 5 }).step).toBe(4);
    expect(guided({ step: 5, droppers: 2 }).step).toBe(3);
    const both = { surfaceReading: read('surface'), cropDepthReading: read('crop') };
    expect(guided({ step: 5, droppers: 5, ...both })).toMatchObject({ step: 5, surfaceSampled: true, cropDepthSampled: true, active: true });
    expect(guided({ step: 7, droppers: 5, ...both, decisionId: 'made-up' }).step).toBe(5);
    const decisionId = H.recommendedMissionDecisionId(scenarioId, both.surfaceReading, both.cropDepthReading);
    expect(guided({ step: 7, droppers: 5, ...both, decisionId })).toMatchObject({ step: 7, decisionId, marksChecked: true });
  });

  it('brings the boat mission back at the same step', async () => {
    await lab.mount('sim');
    await lab.click($('#aq-guided-start'));
    expect(saved().drafts?.guided || null).toBeNull();
    await lab.click(withText('Depart'));
    const step = saved().drafts.guided.step;
    expect(step).toBeGreaterThan(0);
    await reload('home');
    expect(lab.host.textContent).toContain('Carry on with your boat mission');
    await reload('sim');
    expect($('.aq-guided-draft').textContent).toContain('step ' + (step + 1) + ' of 7');
    await lab.click($('.aq-guided-resume'));
    expect($('.aq-guided-draft')).toBeNull();
    expect(await spoken()).toContain('Your earlier steps were kept');
    expect(saved().drafts.guided.step).toBe(step);
  });

  it('keeps a draft that another open tab saved', async () => {
    await lab.mount('home');
    localStorage.setItem(KEY, JSON.stringify({ ...saved(), drafts: { decisions: { 'mission-3': { choiceIndex: 1, reflection: 'From the other tab' } } } }));
    await lab.click([...$('#aq-mission-card-mission-4').querySelectorAll('button')].find((item) => item.hasAttribute('aria-expanded')));
    await lab.click($('#aq-mission-card-mission-4 .aq-scenario-choice'));
    expect(Object.keys(saved().drafts.decisions).sort()).toEqual(['mission-3', 'mission-4']);
  });

  it('puts drafts in the backup, and never lets a file reopen finished work', async () => {
    const H = await lab.mount('home'), stamp = H.quizStamp('checkpoint-2'), topics = [{ id: 'g', label: 'g', tabs: [{ id: 'water', label: 'Water' }] }];
    const drafts = { decisions: { 'mission-3': { choiceIndex: 1, reflection: 'Half done' } }, quiz: { 'checkpoint-2': { idx: 2, answers: { 0: 1 }, mix: 3, stamp } } };
    const file = JSON.parse(JSON.stringify(H.buildLearningPortfolio({ drafts }, topics, [], 1)));
    expect(file.learning.drafts.decisions['mission-3'].reflection).toBe('Half done');
    const into = (state) => H.mergeLearningPortfolio(state, file, ['water']).drafts;
    expect(into({}).decisions['mission-3'].reflection).toBe('Half done');
    expect(into({}).quiz['checkpoint-2'].answers).toEqual({ 0: 1 });
    expect(into({ drafts: { decisions: { 'mission-3': { choiceIndex: 0, reflection: 'Mine' } } } }).decisions['mission-3'].reflection).toBe('Mine');
    const finished = into({ completedMissions: { 'mission-3': { completedAt: 9, choiceIndex: 0, reflection: 'Done here' } }, quizCheckpointResults: { 'checkpoint-2': { bestScore: 8, latestScore: 8, total: 10, completedAt: 9 } } });
    expect(finished.decisions).toEqual({}); expect(finished.quiz).toEqual({});
  });

  it('asks before a new boat trip replaces a stopped one', async () => {
    const H = await lab.mount('home'), scenarioId = H.fieldMissionScenario('').id; lab.unmount();
    await lab.mount('sim', { drafts: { guided: { scenarioId, step: 3, droppers: 2, marksChecked: true } } });
    const kept = saved().drafts.guided;
    await lab.click($('#aq-guided-start')); await wait();
    expect($$('.aq-guided-replay')).toHaveLength(1);
    expect(document.activeElement.id).toBe('aq-guided-replay-no');
    await lab.click('Keep this run'); await wait();
    expect($('.aq-guided-replay')).toBeNull(); expect(document.activeElement.id).toBe('aq-guided-start');
    expect(saved().drafts.guided).toEqual(kept);
    await lab.click($('#aq-guided-start')); await lab.click('Start this day again');
    expect($('.aq-guided-replay')).toBeNull(); expect(withText('Depart')).toBeTruthy();
  });

  it('keeps a half-written decision through a reload, and forgets it when it is saved', async () => {
    await lab.mount('home');
    const card = () => $('#aq-mission-card-mission-3'), open = () => [...card().querySelectorAll('button')].find((item) => item.hasAttribute('aria-expanded'));
    await lab.click(open());
    await lab.click(card().querySelector('.aq-scenario-choice'));
    await lab.type(card().querySelector('textarea'), 'Only 45 of the 100');
    expect(saved().drafts.decisions['mission-3'].reflection).toBe('Only 45 of the 100');
    expect(card().textContent).toContain('Draft kept on this device');
    await reload('home');
    expect(open().textContent).toContain('Carry on with your draft');
    expect(lab.host.textContent).toContain('Finish your decision');
    await lab.click(withText('Finish your decision'));
    expect(card().querySelector('textarea').value).toBe('Only 45 of the 100');
    await wait();
    await lab.type(card().querySelector('textarea'), 'Only 45 of the 100 mussels are big enough.');
    await lab.click([...card().querySelectorAll('button')].find((item) => item.textContent === 'Complete mission'));
    expect(saved().drafts.decisions).toEqual({});
    expect(saved().completedMissions['mission-3'].reflection).toContain('big enough');
  });

  it('does not keep a card that was only opened', async () => {
    await lab.mount('home');
    await lab.click([...$('#aq-mission-card-mission-3').querySelectorAll('button')].find((item) => item.hasAttribute('aria-expanded')));
    expect(saved().drafts?.decisions || {}).toEqual({});
  });

  it('carries on with a quiz in the same order, and clears it at the end', async () => {
    await lab.mount('quiz');
    await lab.click($$('.aq-checkpoint-card button')[0]);
    const options = () => $$('[role="group"] button').filter((item) => /^[A-D]\. /.test(item.textContent));
    const order = () => options().map((item) => item.textContent);
    await lab.click(options()[1]);
    await lab.click(withText('Next'));
    await lab.click(options()[2]);
    const second = order();
    await reload('quiz');
    expect($$('.aq-checkpoint-card')[0].textContent).toContain('question 2 of 10');
    await lab.click($('.aq-quiz-resume'));
    expect(order()).toEqual(second);
    expect(Object.keys(saved().drafts.quiz['checkpoint-1'].answers)).toEqual(['0', '1']);
    for (let n = 1; n < 9; n++) await lab.click(withText(n === 1 ? 'Next' : 'Skip for now'));
    await lab.click('Finish checkpoint');
    expect(saved().drafts.quiz).toEqual({});
    expect(saved().quizCheckpointResults['checkpoint-1'].total).toBe(10);
  });

  it('keeps the drafts on this device when a file without drafts is merged', async () => {
    const H = await lab.mount('home', { drafts: { decisions: { 'mission-3': { choiceIndex: 0, reflection: 'Mine' } } } });
    const backup = H.buildLearningPortfolio({ topicNotes: { water: 'From the backup' } }, [], []);
    delete backup.learning.drafts;
    expect(H.planLearningPortfolioImport(saved(), backup, ['water']).state.drafts.decisions['mission-3'].reflection).toBe('Mine');
  });
});

describe('A clean record for the next learner', () => {
  const work = { region: 'chesapeake', comfortableReading: true, topicNotes: { water: 'Private note' }, completedTopics: { water: 1 }, stockHunt: { hypothesis: 'More fish need more water.', log: [{ d: 20, x: 50, f: 3 }] }, drafts: { decisions: { 'mission-3': { choiceIndex: 0, reflection: 'Private draft' } } } };
  const openPanel = async () => { await lab.click($('#aq-clean-open')); await wait(); };

  it('asks first, says what goes, and Cancel changes nothing', async () => {
    await lab.mount('home', work);
    const before = localStorage.getItem(KEY);
    await openPanel();
    expect(document.activeElement.id).toBe('aq-clean-heading');
    expect($('.aq-clean-record').textContent).toContain('completed topics (1), notes (1)');
    await lab.click('Cancel'); await wait();
    expect(document.activeElement.id).toBe('aq-clean-open');
    expect(localStorage.getItem(KEY)).toBe(before);
  });

  it('clears work, drafts and the screen, keeps region and text size, and can be undone', async () => {
    const H = await lab.mount('home', work);
    await openPanel();
    await lab.click('Clear without a backup');
    expect(JSON.stringify(localStorage)).not.toContain('Private');
    expect(saved()).toMatchObject({ region: 'chesapeake', comfortableReading: true });
    expect(H.sanitizeStocking(saved().stockHunt).log).toHaveLength(0);
    expect(lab.host.textContent).not.toContain('Carry on with your draft');
    expect(await spoken()).toContain('ready for the next learner');
    await lab.click('Undo: put the old record back');
    expect(saved().topicNotes.water).toBe('Private note');
    expect(saved().drafts.decisions['mission-3'].reflection).toBe('Private draft');
    expect(lab.host.textContent).toContain('Carry on with your draft');
  });

  it('asks before the old record replaces newer work', async () => {
    await lab.mount('home', work);
    await openPanel(); await lab.click('Clear without a backup');
    await lab.click([...$('#aq-mission-card-mission-4').querySelectorAll('button')].find((item) => item.hasAttribute('aria-expanded')));
    await lab.click($('#aq-mission-card-mission-4 .aq-scenario-choice'));
    await lab.click('Undo: put the old record back'); await wait();
    expect(document.activeElement.id).toBe('aq-clean-heading');
    expect($('.aq-clean-record').textContent).toContain('that newer work is deleted');
    expect(Object.keys(saved().drafts.decisions)).toEqual(['mission-4']);
    await lab.click('Keep the newer work');
    expect(Object.keys(saved().drafts.decisions)).toEqual(['mission-4']);
    await lab.click('Undo: put the old record back');
    await lab.click('Delete the newer work and put the old record back');
    expect(saved().topicNotes.water).toBe('Private note');
    expect(Object.keys(saved().drafts.decisions)).toEqual(['mission-3']);
  });

  it('says that the damaged copy goes too, also after the banner was hidden, and puts it back', async () => {
    await lab.mount('home', work);
    // The banner is gone from the screen, but the copy is still on the device.
    localStorage.setItem(KEY + '.damaged', '{"topicNotes":{"water":"Half a rec');
    await openPanel();
    expect($('.aq-clean-record').textContent).toContain('The copy of the damaged record is deleted too');
    await lab.click('Clear without a backup');
    expect(localStorage.getItem(KEY + '.damaged')).toBeNull();
    await lab.click('Undo: put the old record back');
    expect(localStorage.getItem(KEY + '.damaged')).toContain('Half a rec');
  });

  it('follows when another tab clears the record', async () => {
    await lab.mount('home', work);
    const before = localStorage.getItem(KEY), next = JSON.stringify({ region: 'chesapeake', lastTopic: 'home', replacedAt: 5 });
    localStorage.setItem(KEY, next);
    await act(async () => { window.dispatchEvent(new StorageEvent('storage', { key: KEY, oldValue: before, newValue: next })); });
    expect(lab.host.textContent).not.toContain('Carry on with your draft');
    expect(await spoken()).toContain('changed in another tab');
    await lab.click([...$('#aq-mission-card-mission-4').querySelectorAll('button')].find((item) => item.hasAttribute('aria-expanded')));
    await lab.click($('#aq-mission-card-mission-4 .aq-scenario-choice'));
    expect(JSON.stringify(localStorage)).not.toContain('Private');
  });

  it('does not bring the old work back when the next learner starts to work', async () => {
    await lab.mount('home', work);
    await openPanel(); await lab.click('Clear without a backup');
    await lab.click('Close, and forget the old record');
    await lab.click([...$('#aq-mission-card-mission-4').querySelectorAll('button')].find((item) => item.hasAttribute('aria-expanded')));
    await lab.click($('#aq-mission-card-mission-4 .aq-scenario-choice'));
    expect(Object.keys(saved().drafts.decisions)).toEqual(['mission-4']);
    expect(JSON.stringify(localStorage)).not.toContain('Private');
  });

  it('clears nothing when the backup cannot be made or the browser cannot save', async () => {
    await lab.mount('home', work);
    const make = window.URL.createObjectURL; window.URL.createObjectURL = () => { throw new Error('blocked'); };
    await openPanel(); await lab.click('Download a backup, then clear');
    expect(saved().topicNotes.water).toBe('Private note');
    window.URL.createObjectURL = make;
    const set = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('full'); });
    await lab.click('Clear without a backup');
    set.mockRestore();
    expect(saved().topicNotes.water).toBe('Private note');
    expect(await spoken()).toContain('Nothing was changed');
  });
});

describe('A saved record that cannot be read', () => {
  const DAMAGED = 'aquacultureLab.state.v1.damaged';
  const open = async (text) => { await lab.mount('home'); lab.unmount(); const real = Storage.prototype.setItem; const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (key, value) { return real.call(this, key, key === KEY && !spy.used ? (spy.used = true, text) : value); }); return lab.mount('home'); };
  it('keeps the broken text, offers it as a file, and deletes it only after that', async () => {
    await open('{"topicNotes":{"water":"Half a rec');
    const kept = Object.keys(localStorage).find((key) => /damaged/.test(key));
    expect(kept, DAMAGED).toBeTruthy();
    expect(localStorage.getItem(kept)).toContain('Half a rec');
    expect($('.aq-damaged-record')).toBeTruthy();
    expect(withText('Delete the copy')).toBeFalsy();
    window.URL.createObjectURL = vi.fn(() => 'blob:x'); window.URL.revokeObjectURL = vi.fn();
    await lab.click($('.aq-damaged-download'));
    await lab.click(withText('Delete the copy'));
    expect(localStorage.getItem(kept)).toBeNull();
    expect($('.aq-damaged-record')).toBeNull();
  });
});
