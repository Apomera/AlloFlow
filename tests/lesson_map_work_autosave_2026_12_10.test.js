import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

// Lesson Map work draft, 2026-12-10 (view_lesson_map_source.jsx). The Blueprint panel already kept its draft; this is
// the rest of what a teacher sets or types on the map and lost by leaving it:
// 1. what was typed to AlloBot, and a plan AlloBot proposed that is not approved yet;
// 2. the boxes picked for a pack (and that the map was on Build a Pack);
// 3. a pack that did not finish: the page closed mid-run, or it stopped while the map was away;
// 4. the list typed for a Quick Single Tool.
// Kept in this browser when it allows storage. Text that trips the crisis check is never written, and a stored plan is
// checked field by field again, as a plan from the model is. Every case mounts the built module and drives it.

const require = createRequire(import.meta.url);
const WORK = 'alloflow_lesson_map_work_draft';
const RUN = 'alloflow_lesson_map_pack_run';
const SOURCE = 'Photosynthesis is how plants turn sunlight and water into glucose and oxygen inside their leaves.';
const CRISIS = 'I want to kill myself';
let React, createRoot, act, host, root, LM;

beforeAll(() => {
  React = require(resolve('desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client')));
  act = React.act;
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule('view_lesson_map_module.js');
  LM = window.AlloModules.LessonMapView;
  if (!LM) throw new Error('Lesson Map module failed to load');
});
beforeEach(() => { localStorage.clear(); });
afterEach(() => {
  leave();
  localStorage.clear();
});

function open(props = {}) {
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  act(() => { root.render(React.createElement(LM, { aiTextAvailable: true, callGemini: vi.fn(), addToast: vi.fn(), onOpenViewer: vi.fn(), ...props })); });
}
function leave() {
  if (root) act(() => root.unmount());
  host?.remove();
  root = null;
  host = null;
}
const $ = (selector) => host.querySelector(selector);
const text = (node) => node.textContent.replace(/\s+/g, ' ').trim();
const press = (selector) => act(async () => { $(selector).click(); });
function type(el, value) {
  const proto = el.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
  act(() => { setter.call(el, value); el.dispatchEvent(new Event('input', { bubbles: true })); });
}
const stored = (key) => JSON.parse(localStorage.getItem(key) || 'null');
const settle = () => act(async () => { for (let i = 0; i < 6; i += 1) await Promise.resolve(); });
const packToggle = (id) => $('[data-lesson-map-box="' + id + '"] button[aria-pressed]');
const run = (over = {}) => ({ v: 1, ids: ['simplified', 'glossary', 'quiz'], done: ['simplified'], failed: [], remaining: [], ended: false, startedAt: Date.now() - 60000, ...over });

describe('a pack that did not finish', () => {
  // These come first: a later case leaves a pack's loop running in this page, which the map can tell from one cut off
  // by the page closing.
  it('cut off by the page closing, it comes back as "Pack paused" and Resume builds only what was left', async () => {
    localStorage.setItem(RUN, JSON.stringify(run()));
    const built = [];
    open({ inputText: SOURCE, handleGenerate: vi.fn(async (kind) => { built.push(kind); }) });
    const paused = $('[data-lesson-map-pack-paused]');
    expect(text(paused)).toContain('Pack paused — 1 finished, 2 remaining.');
    expect(text($('[data-lesson-map-pack-restored]'))).toBe('It was still unfinished when you left the map.');
    expect(text($('[data-lesson-map-pack-resume]'))).toBe('Resume remaining (2)');
    await press('[data-lesson-map-pack-resume]');
    await settle();
    expect(built).toEqual(['glossary', 'quiz']);
    // Finished: nothing is left to offer, here or on the next visit.
    expect($('[data-lesson-map-pack-paused]')).toBeNull();
    expect(localStorage.getItem(RUN)).toBeNull();
  });

  it('a box that failed is offered again, a box built since is not, and Dismiss puts the row away', async () => {
    localStorage.setItem(RUN, JSON.stringify(run({ done: ['simplified'], failed: ['glossary'], remaining: ['quiz'], ended: true })));
    open({ inputText: SOURCE, history: [{ id: 'q1', type: 'quiz', title: 'Quick check' }] });
    // The quiz was built one at a time in the meantime: nothing is left to resume, only the failed box to retry.
    expect($('[data-lesson-map-pack-paused]')).toBeNull();
    expect(text(host)).toContain('1 box(es) did not finish');
    leave();

    localStorage.setItem(RUN, JSON.stringify(run()));
    open({ inputText: SOURCE });
    await press('[data-lesson-map-pack-restored-dismiss]');
    expect($('[data-lesson-map-pack-paused]')).toBeNull();
    expect(localStorage.getItem(RUN)).toBeNull();
  });

  it('a record that is old, damaged or names no known box is ignored', () => {
    for (const bad of [JSON.stringify(run({ startedAt: Date.now() - 25 * 60 * 60 * 1000 })), '{not json', JSON.stringify(run({ ids: ['no-such-box', 7], done: [] })), JSON.stringify(run({ done: ['simplified', 'glossary', 'quiz'] }))]) {
      localStorage.setItem(RUN, bad);
      open({ inputText: SOURCE });
      expect($('[data-lesson-map-pack-paused]'), bad).toBeNull();
      expect($('[data-lesson-map-pack-away]'), bad).toBeNull();
      leave();
    }
  });

  it('is written down as it runs, and a pack still building after the map was left says so until it ends', async () => {
    let release = () => {};
    const built = [];
    const slow = vi.fn((kind) => {
      built.push(kind);
      return kind === 'glossary' ? new Promise((done) => { release = done; }) : Promise.resolve();
    });
    open({ inputText: SOURCE, handleGenerate: slow });
    act(() => $('[data-lesson-map-mode="pack"]').click());
    act(() => { $('[data-lesson-map-build-pack]').click(); });
    await settle();
    expect(built).toEqual(['simplified', 'glossary']);
    const during = stored(RUN);
    expect([during.ids, during.done, during.failed, during.ended]).toEqual([['simplified', 'glossary', 'quiz'], ['simplified'], [], false]);
    // The map that started it draws its own progress, not the "in the background" line.
    expect($('[data-lesson-map-pack-away]')).toBeNull();

    // The map is left while the glossary is still being written. The loop goes on in the page.
    leave();
    open({ inputText: SOURCE, handleGenerate: slow });
    expect(text($('[data-lesson-map-pack-away]'))).toContain('still building in the background: 1 of 3 finished so far');
    expect($('[data-lesson-map-pack-paused]')).toBeNull();

    // It finishes: the line goes, and nothing is left to offer.
    await act(async () => { release(); for (let i = 0; i < 8; i += 1) await Promise.resolve(); });
    expect(built).toEqual(['simplified', 'glossary', 'quiz']);
    expect($('[data-lesson-map-pack-away]')).toBeNull();
    expect($('[data-lesson-map-pack-paused]')).toBeNull();
    expect(localStorage.getItem(RUN)).toBeNull();
  });

  it('a pack that stops with a failed box while the map is away brings its retry row back', async () => {
    let fail = () => {};
    const gen = vi.fn((kind) => (kind === 'glossary' ? new Promise((_, reject) => { fail = () => reject(new Error('nope')); }) : Promise.resolve()));
    open({ inputText: SOURCE, handleGenerate: gen });
    act(() => $('[data-lesson-map-mode="pack"]').click());
    act(() => { $('[data-lesson-map-build-pack]').click(); });
    await settle();
    leave();
    open({ inputText: SOURCE, handleGenerate: gen });
    expect($('[data-lesson-map-pack-away]')).not.toBeNull();
    await act(async () => { fail(); for (let i = 0; i < 8; i += 1) await Promise.resolve(); });
    expect($('[data-lesson-map-pack-away]')).toBeNull();
    expect(text(host)).toContain('1 box(es) did not finish');
    const after = stored(RUN);
    expect([after.done, after.failed, after.ended]).toEqual([['simplified', 'quiz'], ['glossary'], true]);
  });
});

describe('the boxes picked for a pack', () => {
  it('are kept with the Build a Pack mode, and the map reopens on them', () => {
    open({ inputText: SOURCE });
    expect(localStorage.getItem(WORK)).toBeNull();
    act(() => $('[data-lesson-map-mode="pack"]').click());
    expect(packToggle('faq').getAttribute('aria-pressed')).toBe('false');
    act(() => packToggle('faq').click());
    act(() => packToggle('quiz').click());
    const saved = stored(WORK);
    expect(saved.packMode).toBe(true);
    expect(saved.packIds).toEqual(['simplified', 'glossary', 'faq']);

    leave();
    open({ inputText: SOURCE });
    expect($('[data-lesson-map-mode="pack"]').getAttribute('aria-pressed')).toBe('true');
    expect(['simplified', 'glossary', 'faq', 'quiz'].map((id) => packToggle(id).getAttribute('aria-pressed'))).toEqual(['true', 'true', 'true', 'false']);

    // Back to one at a time with the usual three boxes: there is nothing left worth keeping.
    act(() => packToggle('faq').click());
    act(() => packToggle('quiz').click());
    act(() => $('[data-lesson-map-mode="step"]').click());
    expect(localStorage.getItem(WORK)).toBeNull();
  });

  it('a stored box the map does not know is dropped', () => {
    localStorage.setItem(WORK, JSON.stringify({ v: 1, packIds: ['glossary', 'no-such-box', '__proto__', 'faq'], packMode: true, savedAt: Date.now() }));
    open({ inputText: SOURCE });
    expect(['glossary', 'faq', 'simplified'].map((id) => packToggle(id).getAttribute('aria-pressed'))).toEqual(['true', 'true', 'false']);
    expect(stored(WORK).packIds).toEqual(['glossary', 'faq']);
  });
});

describe('AlloBot', () => {
  const PLAN = { branch: 'lesson', sourceMode: 'keep', topic: 'Water cycle', gradeLevel: '5th Grade', language: 'Spanish', buildMode: 'pack', boxes: ['simplified', 'glossary'], summary: 'Spanish water cycle set.' };

  it('what was typed is kept, except text that may be a crisis disclosure', () => {
    open({ inputText: SOURCE });
    type($('#lesson-map-bot-input'), 'vocab cards and a 4-question check');
    expect(stored(WORK).botInput).toBe('vocab cards and a 4-question check');
    leave();
    open({ inputText: SOURCE });
    expect($('#lesson-map-bot-input').value).toBe('vocab cards and a 4-question check');

    type($('#lesson-map-bot-input'), CRISIS);
    expect(localStorage.getItem(WORK) || '').not.toContain('kill');
    leave();
    open({ inputText: SOURCE });
    expect($('#lesson-map-bot-input').value).toBe('');
  });

  it('a plan it proposed is still waiting for approval after the map was left', async () => {
    const callGemini = vi.fn(async () => JSON.stringify(PLAN));
    const handleGenerate = vi.fn(async () => {});
    open({ inputText: SOURCE, callGemini, handleGenerate });
    type($('#lesson-map-bot-input'), 'water cycle in Spanish with vocab');
    await press('[data-lesson-map-bot-submit]');
    await settle();
    expect($('[data-lesson-map-bot-preview]')).not.toBeNull();
    expect(stored(WORK).botPlan.boxes).toEqual(['simplified', 'glossary']);

    leave();
    open({ inputText: SOURCE, callGemini: vi.fn(), handleGenerate });
    const preview = $('[data-lesson-map-bot-preview]');
    expect(preview).not.toBeNull();
    expect(text(preview)).toContain('Spanish water cycle set.');
    expect($('[data-lesson-map-bot-lang-select]').value).toBe('Spanish');
    // Nothing ran on the way back: the plan is still only a proposal.
    expect(handleGenerate).not.toHaveBeenCalled();
    // Approving it puts it away.
    await press('[data-lesson-map-bot-apply]');
    await settle();
    expect($('[data-lesson-map-bot-preview]')).toBeNull();
    expect((stored(WORK) || {}).botPlan || null).toBeNull();
  });

  it('a stored plan is checked again field by field, and one that is not a plan is ignored', () => {
    localStorage.setItem(WORK, JSON.stringify({ v: 1, savedAt: Date.now(), botPlan: { ...PLAN, boxes: ['glossary', 'no-such-box', '<img onerror=x>'], gradeLevel: 'Grade 999 <b>', followUpAction: 'delete-everything', summary: 'x'.repeat(2000) } }));
    open({ inputText: SOURCE });
    const preview = $('[data-lesson-map-bot-preview]');
    expect(preview).not.toBeNull();
    expect(host.querySelectorAll('[data-lesson-map-bot-box-toggle]').length).toBeGreaterThan(0);
    expect($('[data-lesson-map-bot-box-toggle="no-such-box"]')).toBeNull();
    expect(host.innerHTML).not.toContain('onerror');
    expect($('[data-lesson-map-bot-followup-pill]')).toBeNull();
    // The 2,000-character summary is cut to 260. (This was a total-length limit of 1,500, which the panel's own labels outgrew.)
    expect(text(preview)).toMatch(/x{200}/);
    expect(text(preview)).not.toMatch(/x{261}/);
    leave();

    for (const bad of ['{not json', JSON.stringify({ v: 1, savedAt: Date.now(), botPlan: ['simplified'] }), JSON.stringify({ v: 1, savedAt: Date.now() - 31 * 24 * 60 * 60 * 1000, botPlan: PLAN, botInput: 'old' })]) {
      localStorage.setItem(WORK, bad);
      open({ inputText: SOURCE });
      expect($('[data-lesson-map-bot-preview]'), bad).toBeNull();
      expect($('#lesson-map-bot-input').value, bad).toBe('');
      leave();
    }
  });
});

describe('the list typed for a Quick Single Tool', () => {
  it('is kept with the tool, and the map reopens on it', () => {
    open();
    act(() => $('[data-lesson-map-branch="grab"]').click());
    act(() => $('[data-lesson-map-grab-tool="quiz"]').click());
    type($('#lesson-map-grab-input'), 'magnet, pole, attract, repel');
    const saved = stored(WORK);
    expect([saved.grabInput, saved.grabId, saved.grabBranch]).toEqual(['magnet, pole, attract, repel', 'quiz', true]);

    leave();
    open();
    expect($('[data-lesson-map-branch="grab"]').getAttribute('aria-pressed')).toBe('true');
    expect($('#lesson-map-grab-input').value).toBe('magnet, pole, attract, repel');
    expect($('[data-lesson-map-grab-tool="quiz"]').getAttribute('aria-pressed')).toBe('true');
    expect(document.activeElement).not.toBe($('#lesson-map-grab-input'));
    const card = $('[data-lesson-map-branch="grab"]');
    expect(card.querySelector('[data-lesson-map-draft-resume="quiz"]')).toBeTruthy();
    expect(card.textContent).not.toContain('magnet');
    act(() => card.click());
    expect(document.activeElement).toBe($('#lesson-map-grab-input'));
    act(() => $('[data-lesson-map-change-tool]').click());
    expect(document.activeElement).toBe($('[data-lesson-map-grab] h3'));
    expect($('#lesson-map-grab-input').value).toBe('magnet, pole, attract, repel');
  });

  it('is not written when it may be a crisis disclosure, and an empty list does not pull the map onto the tool', () => {
    open();
    act(() => $('[data-lesson-map-branch="grab"]').click());
    type($('#lesson-map-grab-input'), CRISIS);
    expect(localStorage.getItem(WORK) || '').not.toContain('kill');
    leave();
    open();
    expect($('[data-lesson-map-branch="grab"]').getAttribute('aria-pressed')).toBe('false');
  });
});
