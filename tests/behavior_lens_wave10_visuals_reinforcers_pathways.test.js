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

// The workspace is written to localStorage by a debounced scheduler (LOCAL_WORKSPACE_SAVE_DELAY_MS, 300 ms),
// so a test that reads the stored workspace has to wait that long first. The first version of this file
// read it 25 ms after the click and so saw the seeded values.
const workspaceSaved = async () => {
  const delay = window.AlloModules.BehaviorLensWorkspace.LOCAL_WORKSPACE_SAVE_DELAY_MS;
  expect(delay).toBeGreaterThan(0);
  await tick(delay + 100);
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
    targetBehaviors: [{ id: 'tb-1', label: 'Pushes worksheet away', measurement: 'count', active: true }],
    abcEntries: [
      { id: 'e1', timestamp: daysAgoIso(2, 9), occurredAt: daysAgoIso(2, 9), setting: 'Math block', antecedent: 'Independent worksheet given', behavior: 'Pushes worksheet away', consequence: 'Assignment delayed', function: 'Escape', intensity: 4 }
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
      reinforcerRatings: { 'Drawing time': 5 }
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

describe('BehaviorLens Wave 10 reinforcers, token board, traffic light & competing pathways', () => {
  it('ReinforcerAssessment adds custom student motivators and syncs top reinforcers to Unified BIP & Token Board', async () => {
    await mount();
    await openToolViaQuickJump('Reinforcer');

    await setField(host.querySelector('[data-bl-reinf-custom-input]'), 'LEGO robotics time');
    await click(host.querySelector('[data-bl-reinf-custom-btn]'));

    const customList = host.querySelector('[data-bl-reinf-custom-list]');
    expect(customList).toBeTruthy();
    expect(customList.textContent).toContain('LEGO robotics time');

    const syncBtn = host.querySelector('[data-bl-reinf-sync-bip]');
    expect(syncBtn).toBeTruthy();
    await click(syncBtn);
    await workspaceSaved();

    // Persisted workspace now has LEGO robotics time in both BIP reinforcers and Token Board reward
    const saved = JSON.parse(localStorage.getItem('behaviorLens_workspace_otter') || '{}');
    expect(saved.toolState?.bipDocument?.reinforcementPlan?.reinforcers || '').toContain('LEGO robotics time');
    expect(saved.toolState?.tokenBoardReward || '').toContain('LEGO robotics time');
  });

  it('TokenBoard loads target replacement skill and preferred reward offline from BIP & Preferences', async () => {
    await mount();
    await openToolViaQuickJump('Token Board');

    const loadBtn = host.querySelector('[data-bl-token-load-bip]');
    expect(loadBtn).toBeTruthy();
    await click(loadBtn);

    expect(host.querySelector('input[aria-label="Target behavior"]')?.value).toContain('Requests a 2-minute break card');
    expect(host.querySelector('input[aria-label="Reward description"]')?.value).toContain('Drawing time');
  });

  it('TrafficLightVisual personalizes Green/Yellow/Red expectations offline from Unified BIP with theme-safe cards', async () => {
    await mount();
    await openToolViaQuickJump('Traffic Light');

    const fillBtn = host.querySelector('[data-bl-traffic-fill-offline]');
    expect(fillBtn).toBeTruthy();
    await click(fillBtn);

    expect(host.querySelector('.bl-traffic-zone')).toBeTruthy();
    expect(host.textContent).toContain('Requests a 2-minute break card');
    expect(host.textContent).toContain('Chunk worksheet into 3 items');
    expect(host.textContent).toContain('Gesture to break card calmly');
  });

  it('CompetingPathways auto-fills offline from ABC & BIP, opens SVG diagram, and syncs back to Unified BIP', async () => {
    await mount();
    await openToolViaQuickJump('Competing Pathways');

    const fillBtn = host.querySelector('[data-bl-pathways-fill-offline]');
    expect(fillBtn).toBeTruthy();
    await click(fillBtn);

    expect(host.querySelector('svg[role="img"]')).toBeTruthy();
    expect(host.querySelector('input[aria-label="Target Behavior *"]')?.value).toContain('Pushes worksheet away');
    expect(host.querySelector('input[aria-label="Replacement Behavior *"]')?.value).toContain('Requests a 2-minute break card');

    // Edit replacement behavior and sync back to Unified BIP
    await setField(host.querySelector('input[aria-label="Replacement Behavior *"]'), 'Taps desk break icon quietly');
    const syncBtn = host.querySelector('[data-bl-pathways-sync-bip]');
    expect(syncBtn).toBeTruthy();
    await click(syncBtn);
    await workspaceSaved();

    const saved = JSON.parse(localStorage.getItem('behaviorLens_workspace_otter') || '{}');
    expect(saved.toolState?.bipDocument?.replacementBehavior?.skill).toBe('Taps desk break icon quietly');
  });
});
