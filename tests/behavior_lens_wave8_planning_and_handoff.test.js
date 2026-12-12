import { beforeAll, beforeEach, afterEach, describe, expect, it } from 'vitest';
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
      label: 'Pushes worksheet away',
      measurement: 'count',
      active: true,
      operationalDefinition: 'Pushes math paper off desk during independent work.'
    }],
    abcEntries: [
      { id: 'e1', timestamp: daysAgoIso(3, 9), occurredAt: daysAgoIso(3, 9), setting: 'Math block', antecedent: 'Independent worksheet given', behavior: 'Pushes worksheet away', consequence: 'Assignment delayed', function: 'Escape', intensity: 4 },
      { id: 'e2', timestamp: daysAgoIso(2, 10), occurredAt: daysAgoIso(2, 10), setting: 'Math block', antecedent: 'Independent worksheet given', behavior: 'Pushes worksheet away', consequence: 'Assignment delayed', function: 'Escape', intensity: 4 },
      { id: 'e3', timestamp: daysAgoIso(1, 9), occurredAt: daysAgoIso(1, 9), setting: 'Math block', antecedent: 'Independent worksheet given', behavior: 'Pushes worksheet away', consequence: 'Prompted break card', function: 'Escape', intensity: 3 }
    ],
    toolState: {
      bipDocument: {
        targetBehaviors: ['Pushes worksheet away'],
        hypothesis: {
          settingEvents: 'After loud hallway transitions',
          antecedent: 'Independent worksheet given',
          behavior: 'Pushes worksheet away',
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
        responseProtocol: 'Gesture to break card calmly and pause verbal demands',
        antecedentStrategies: ['Chunk worksheet into 3 items', 'Offer visual timer'],
        goals: ['Uses break card in 4/5 opportunities'],
        reviewDate: '2026-12-20'
      },
      dbrRatings: [
        { id: 'dbr-1', occurredAt: daysAgoIso(1, 10), localDate: daysAgoIso(1, 10).slice(0, 10), periodLabel: 'Math', targetId: 'tb-1', targetLabel: 'Pushes worksheet away', rating: 7, dimension: 'target_behavior', phase: 'Intervention', notes: '' }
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

describe('BehaviorLens Wave 8 offline planning, fidelity, IEP prep & BCBA handoff', () => {
  it('SmartGoalBuilder suggests function-matched SMART goals offline and applies one to the form', async () => {
    await mount();
    await openToolViaQuickJump('SMART Goal');

    const suggestBtn = host.querySelector('[data-bl-smartgoal-offline-suggest]');
    expect(suggestBtn).toBeTruthy();
    await click(suggestBtn);

    const drawer = host.querySelector('[data-bl-smartgoal-suggestions]');
    expect(drawer).toBeTruthy();
    expect(drawer.textContent).toContain('Requests a 2-minute break card');

    const firstSuggestion = drawer.querySelector('button');
    await click(firstSuggestion);
    expect(host.textContent).toContain('2026-12-20');
  });

  it('FidelityChecklist builds steps from Unified BIP, supports custom add/remove, and computes 7-day avg', async () => {
    await mount();
    await openToolViaQuickJump('Fidelity');

    await click(host.querySelector('[data-bl-fidelity-from-bip]'));
    expect(host.textContent).toContain('Chunk worksheet into 3 items');
    expect(host.textContent).toContain('Requests a 2-minute break card');

    // Add a custom step and verify it renders
    await setField(host.querySelector('[data-bl-fidelity-add-input]'), 'Preview transition 2 minutes early');
    await click(host.querySelector('[data-bl-fidelity-add-btn]'));
    expect(host.textContent).toContain('Preview transition 2 minutes early');

    // Check first checkbox and Save Today -> 7-day avg badge appears
    const firstCheck = host.querySelector('input[type="checkbox"]');
    await click(firstCheck);
    await click(findButton(b => /Save Today/i.test(b.textContent || '')));
    const avgBadge = host.querySelector('[data-bl-fidelity-7d-avg]');
    expect(avgBadge).toBeTruthy();
    expect(avgBadge.textContent).toContain('7-Day Avg:');

    // Remove the first checklist item
    const beforeCount = host.querySelectorAll('input[type="checkbox"]').length;
    await click(findButton(b => b.getAttribute('aria-label') === 'Remove checklist item 1'));
    expect(host.querySelectorAll('input[type="checkbox"]').length).toBe(beforeCount - 1);
  });

  it('IEPPrepGenerator builds a complete editable 6-section IEP Meeting Prep Packet offline', async () => {
    await mount();
    await openToolViaQuickJump('IEP Meeting Prep');

    const buildBtn = host.querySelector('[data-bl-iep-draft-offline]');
    expect(buildBtn).toBeTruthy();
    expect(buildBtn.disabled).toBe(false);
    await click(buildBtn);

    const textarea = host.querySelector('textarea[aria-label="Editable IEP meeting prep packet"]');
    expect(textarea).toBeTruthy();
    expect(textarea.value).toContain('DATA SUMMARY');
    expect(textarea.value).toContain('Escape / Avoidance');
    expect(textarea.value).toContain('Requests a 2-minute break card');
    expect(textarea.value).toContain('PARENT-FRIENDLY OVERVIEW');
    expect(textarea.value).not.toContain('Brave Otter');
  });

  it('BCBAHandoff auto-fills the referral template and compiles an editable handoff packet offline', async () => {
    await mount();
    await openToolViaQuickJump('BCBA');

    // Switch to Template tab
    await click(findButton(b => /Template/i.test(b.textContent || '')));

    const autoFillBtn = host.querySelector('[data-bl-bcba-autofill]');
    expect(autoFillBtn).toBeTruthy();
    await click(autoFillBtn);

    const compileBtn = host.querySelector('[data-bl-bcba-compile-offline]');
    expect(compileBtn).toBeTruthy();
    expect(compileBtn.disabled).toBe(false);
    await click(compileBtn);

    const packetTextarea = host.querySelector('textarea[aria-label="Editable BCBA handoff packet"]');
    expect(packetTextarea).toBeTruthy();
    expect(packetTextarea.value).toContain('BCBA / SPECIALIST CONSULTATION HANDOFF PACKET');
    expect(packetTextarea.value).toContain('Pushes worksheet away');
    expect(packetTextarea.value).toContain('RECENT ABC LOGS');
    expect(packetTextarea.value).toContain('[Student]');
  });
});
