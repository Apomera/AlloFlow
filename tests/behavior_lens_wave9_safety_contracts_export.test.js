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
      active: true
    }],
    abcEntries: [
      { id: 'e1', timestamp: daysAgoIso(2, 9), occurredAt: daysAgoIso(2, 9), setting: 'Math block', antecedent: 'Independent worksheet given', behavior: 'Pushes worksheet away', consequence: 'Assignment delayed', function: 'Escape', intensity: 4 },
      { id: 'e2', timestamp: daysAgoIso(1, 10), occurredAt: daysAgoIso(1, 10), setting: 'Math block', antecedent: 'Timed quiz announced', behavior: 'Puts head down', consequence: 'Prompted break card', function: 'Escape', intensity: 2 }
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
        crisisSteps: ['Clear immediate hazards', 'Call designated admin support'],
        antecedentStrategies: ['Chunk worksheet into 3 items', 'Offer visual timer'],
        goals: ['Uses break card in 4/5 opportunities'],
        reviewDate: '2026-12-20'
      },
      smartGoals: [{ id: 'g1', specific: 'Uses break card', preview: 'Brave Otter will use break card in 4/5 blocks.', status: 'active' }],
      fidelityHistory: { '2026-12-10': { score: 4, total: 5, pct: 80, checks: { 0: true, 1: true, 2: true, 3: true } } }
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

describe('BehaviorLens Wave 9 contracts, escalation cycle, crisis plan & exports', () => {
  it('BehaviorContract auto-drafts offline from Unified BIP with distinct accessible signature labels and Copy button', async () => {
    await mount();
    await openToolViaQuickJump('Behavior Contract');

    await click(host.querySelector('[data-bl-contract-draft-offline]'));
    expect(host.querySelector('textarea[aria-label="Target behavior"]')?.value).toContain('Pushes worksheet away');
    expect(host.querySelector('textarea[aria-label="Student agreements"]')?.value).toContain('Requests a 2-minute break card');
    expect(host.querySelector('textarea[aria-label="Teacher supports"]')?.value).toContain('Chunk worksheet into 3 items');
    expect(host.querySelector('textarea[aria-label="Rewards"]')?.value).toContain('Drawing break');
    expect(host.querySelector('input[aria-label="Student signature full name"]')).toBeTruthy();
    expect(host.querySelector('input[aria-label="Teacher signature full name"]')).toBeTruthy();
    expect(host.querySelector('[data-bl-contract-copy]')).toBeTruthy();
  });

  it('EscalationCycle personalizes offline from ABC & Unified BIP and renders theme-safe phase cards + Copy', async () => {
    await mount();
    await openToolViaQuickJump('Escalation Cycle');

    await click(host.querySelector('[data-bl-cycle-personalize-offline]'));
    expect(host.textContent).toContain('Independent worksheet given');
    expect(host.textContent).toContain('Requests a 2-minute break card');
    expect(host.querySelector('.bl-escalation-phase')).toBeTruthy();
    expect(host.querySelector('[data-bl-cycle-copy]')).toBeTruthy();
  });

  it('CrisisIntervention pre-fills empty tiers non-destructively offline from Unified BIP and preserves teacher edits', async () => {
    await mount();
    await openToolViaQuickJump('Crisis');

    // Type a custom teacher note into Prevention Staff Actions first
    const prevStaff = host.querySelector('textarea[aria-label="Staff actions for Prevention"]');
    await setField(prevStaff, 'Teacher custom prevention note');

    await click(host.querySelector('[data-bl-crisis-fill-offline]'));

    // Teacher's existing text is preserved while empty fields are populated offline
    expect(host.querySelector('textarea[aria-label="Staff actions for Prevention"]')?.value).toBe('Teacher custom prevention note');
    expect(host.querySelector('textarea[aria-label="Staff actions for De-escalation"]')?.value).toContain('Gesture to break card calmly');
    expect(host.querySelector('textarea[aria-label="Staff actions for Emergency"]')?.value).toContain('Clear immediate hazards');
    expect(host.querySelector('.bl-crisis-tier')).toBeTruthy();
    expect(host.querySelector('[data-bl-crisis-copy]')).toBeTruthy();
  });

  it('ExportPanel previews SMART goals & fidelity history and provides 1-click Copy Text Report', async () => {
    await mount();
    await openToolViaQuickJump('Export');

    const preview = host.querySelector('[data-bl-export-preview]');
    expect(preview).toBeTruthy();
    expect(preview.textContent).toContain('1 SMART behavior goal');
    expect(preview.textContent).toContain('1 fidelity log day');
    const copyBtn = host.querySelector('[data-bl-export-copy-text]');
    expect(copyBtn).toBeTruthy();
    expect(copyBtn.disabled).toBe(false);
  });
});
