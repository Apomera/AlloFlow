import { beforeAll, beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { React, baseProps, setupBehaviorLens } from './helpers/behavior_lens_harness.js';

const require = createRequire(import.meta.url);
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));

let host, root;
const tick = async (ms = 25) => React.act(async () => { await new Promise(r => setTimeout(r, ms)); });
const click = async (el) => {
  expect(el).toBeTruthy();
  await React.act(async () => { el.click(); });
  await tick();
};
const setField = async (el, value) => {
  expect(el).toBeTruthy();
  const proto = el.tagName === 'TEXTAREA'
    ? window.HTMLTextAreaElement.prototype
    : el.tagName === 'SELECT'
      ? window.HTMLSelectElement.prototype
      : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
  await React.act(async () => {
    setter.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await tick();
};
const findButton = (predicate) => [...document.querySelectorAll('button')].find(predicate);

async function openToolViaQuickJump(query) {
  await click(host.querySelector('[data-bl-quick-jump-trigger]'));
  const input = host.querySelector('[data-bl-quick-jump-modal] input[type="search"]');
  await setField(input, query);
  const match = [...host.querySelectorAll('[data-bl-quick-jump-modal] [role="option"]')]
    .find(el => new RegExp(query, 'i').test(el.textContent || ''));
  await click(match);
  await tick(80);
}

beforeAll(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  setupBehaviorLens();
});

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem('bl_onboarded', '1');
  localStorage.setItem('bl_student_roster', JSON.stringify([{ id: 'otter', name: 'Brave Otter' }]));
  const now = new Date();
  const daysAgoIso = (n, hr = 10) => {
    const d = new Date(now);
    d.setDate(d.getDate() - n);
    d.setHours(hr, 15, 0, 0);
    return d.toISOString();
  };
  localStorage.setItem('behaviorLens_workspace_otter', JSON.stringify({
    version: 4,
    student: 'Brave Otter',
    targetBehaviors: [{
      id: 'tb-1',
      label: 'Leaves seat during math',
      measurement: 'count',
      active: true,
      operationalDefinition: 'Walks away from desk during independent math.'
    }],
    abcEntries: [
      { id: 'e1', timestamp: daysAgoIso(10, 9), occurredAt: daysAgoIso(10, 9), setting: 'Math block', antecedent: 'Independent worksheet given', behavior: 'Put head down', consequence: 'Assignment delayed', function: 'Escape', intensity: 4 },
      { id: 'e2', timestamp: daysAgoIso(9, 10), occurredAt: daysAgoIso(9, 10), setting: 'Math block', antecedent: 'Independent worksheet given', behavior: 'Put head down', consequence: 'Assignment delayed', function: 'Escape', intensity: 4 },
      { id: 'e3', timestamp: daysAgoIso(1, 9), occurredAt: daysAgoIso(1, 9), setting: 'Math block', antecedent: 'Independent worksheet given', behavior: 'Put head down', consequence: 'Prompted break card', function: 'Escape', intensity: 2 }
    ],
    toolState: {
      bipDocument: {
        targetBehaviors: ['Put head down'],
        hypothesis: {
          settingEvents: 'After transitions',
          antecedent: 'Independent worksheet given',
          behavior: 'Put head down',
          consequence: 'Assignment delayed',
          functionLabel: 'Escape / Avoidance'
        },
        replacementBehavior: {
          skill: 'Requests a 2-minute break card',
          teachingPlan: 'Model before independent work'
        },
        reinforcementPlan: {
          reinforcers: 'Drawing break or partner math',
          schedule: 'Every 3 completed problems'
        },
        antecedentStrategies: ['Chunk worksheet into 3 items', 'Offer visual timer'],
        goals: ['Uses break card in 4/5 opportunities'],
        reviewDate: '2026-12-20'
      },
      dbrRatings: [
        { id: 'dbr-1', occurredAt: daysAgoIso(10, 10), localDate: daysAgoIso(10, 10).slice(0, 10), periodLabel: 'Math', targetId: 'tb-1', targetLabel: 'Leaves seat during math', rating: 8, dimension: 'target_behavior', phase: 'Baseline', notes: '' },
        { id: 'dbr-2', occurredAt: daysAgoIso(1, 10), localDate: daysAgoIso(1, 10).slice(0, 10), periodLabel: 'Math', targetId: 'tb-1', targetLabel: 'Leaves seat during math', rating: 3, dimension: 'target_behavior', phase: 'Intervention', notes: '' }
      ]
    }
  }));
});

afterEach(async () => {
  if (root) await React.act(async () => root.unmount());
  host?.remove();
  host = null;
  root = null;
});

async function mount(extra = {}) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  await React.act(async () => root.render(React.createElement(
    window.AlloModules.BehaviorLens,
    baseProps({
      isTeacherMode: true,
      studentNickname: 'Brave Otter',
      dashboardData: [{ studentNickname: 'Brave Otter' }],
      callGemini: null,
      ...extra
    })
  )));
  await tick(40);
}

describe('BehaviorLens Wave 7 live observation ergonomics & offline report builders', () => {
  it('HomeNoteGenerator drafts a codename-free restorative family note offline across tones', async () => {
    await mount();
    await openToolViaQuickJump('Home Note');

    const draftBtn = host.querySelector('[data-bl-homenote-draft-offline]');
    expect(draftBtn).toBeTruthy();
    await click(draftBtn);

    const textarea = host.querySelector('textarea[aria-label="Progress note"]');
    expect(textarea).toBeTruthy();
    expect(textarea.value).toContain('Hi Family,');
    expect(textarea.value).toContain('Requests a 2-minute break card');
    expect(textarea.value).toContain('5.5/10');
    // FERPA check: codename must not leak into family home note
    expect(textarea.value).not.toContain('Brave Otter');

    // Switch to Formal tone and re-draft -> shows Undo button to recover previous edit
    const formalBtn = findButton(b => /Professional, structured/i.test(b.textContent || ''));
    await click(formalBtn);
    await click(draftBtn);
    expect(textarea.value).toContain('Dear Parent/Guardian,');
    expect(findButton(b => b.getAttribute('aria-label') === 'Undo AI')).toBeTruthy();
  });

  it('ProgressNarrativeGenerator drafts offline IEP narratives (Detailed & Brief) and persists durably', async () => {
    await mount();
    await openToolViaQuickJump('Progress Narrative');

    const draftBtn = host.querySelector('[data-bl-progress-draft-offline]');
    expect(draftBtn).toBeTruthy();
    await click(draftBtn);

    const textarea = host.querySelector('textarea[aria-label="FBA narrative"]');
    expect(textarea).toBeTruthy();
    expect(textarea.value).toContain('IEP BEHAVIORAL PROGRESS MONITORING NARRATIVE');
    expect(textarea.value).toContain('decreased from 2 to 1');
    expect(textarea.value).toContain('Baseline mean of 8.0/10 to an Intervention mean of 3.0/10');
    expect(textarea.value).toContain('Escape / Avoidance');
    expect(textarea.value).toContain('Requests a 2-minute break card');

    // Brief style produces concise summary
    const briefBtn = findButton(b => /Brief/i.test(b.textContent || ''));
    await click(briefBtn);
    await click(draftBtn);
    expect(textarea.value).toContain('IEP Behavioral Progress Summary');
    expect(textarea.value).toContain('Baseline mean of 8.0/10');
  });

  it('LiveObsOverlay shows live episode stopwatch in Duration mode and supports P / Space keyboard shortcuts', async () => {
    await mount();
    await openToolViaQuickJump('Live Observation');

    const dialog = document.querySelector('[role="dialog"]');
    expect(dialog).toBeTruthy();

    // Switch to Duration before starting
    const durBtn = findButton(b => /Duration/i.test(b.textContent || ''));
    await click(durBtn);

    // Move focus to dialog body so P / Space shortcuts work eyes-free
    dialog.focus();
    await React.act(async () => { window.dispatchEvent(new KeyboardEvent('keydown', { key: 'p', bubbles: true })); });
    await tick();

    // Press Space to start a behavior episode -> live episode timer appears
    await React.act(async () => { window.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true })); });
    await tick();
    expect(document.querySelector('[data-bl-live-episode-timer]')).toBeTruthy();
    expect(document.querySelector('[data-obs-announcement]')?.textContent).toContain('Episode started');

    // Press Space again to end the episode -> summary updates with Avg
    await React.act(async () => { window.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true })); });
    await tick();
    expect(document.querySelector('[data-bl-live-episode-timer]')).toBeNull();
    expect(dialog.textContent).toContain('1 episode');
    expect(dialog.textContent).toContain('Avg:');
  });

  it('IntervalGrid shows live interval countdown, supports M keyboard marking, and accepts quick session notes', async () => {
    await mount();
    await openToolViaQuickJump('Interval Recording');

    const dialog = document.querySelector('[role="dialog"]');
    expect(dialog).toBeTruthy();

    const notesInput = dialog.querySelector('[data-bl-interval-notes]');
    expect(notesInput).toBeTruthy();
    await setField(notesInput, 'Math block with substitute teacher');

    const startBtn = findButton(b => b.getAttribute('aria-label') === 'Start recording');
    await click(startBtn);

    const countdown = dialog.querySelector('[data-bl-interval-countdown]');
    expect(countdown).toBeTruthy();
    expect(countdown.textContent).toContain('Interval #1');

    // Focus dialog and press 'm' to mark current interval as occurred
    dialog.focus();
    await React.act(async () => { window.dispatchEvent(new KeyboardEvent('keydown', { key: 'm', bubbles: true })); });
    await tick();

    const occurredBtn = dialog.querySelector('.bl-occurred-btn');
    expect(occurredBtn?.getAttribute('aria-pressed')).toBe('true');
  });
});
