import { beforeAll, beforeEach, afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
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
  document.documentElement.className = '';
  document.documentElement.removeAttribute('data-reading-theme');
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
      { id: 'e1', timestamp: daysAgoIso(3, 9), occurredAt: daysAgoIso(3, 9), setting: 'Math block', antecedent: 'Independent worksheet given', behavior: 'Pushes worksheet away', consequence: 'Assignment delayed', function: 'Escape', intensity: 4 },
      { id: 'e2', timestamp: daysAgoIso(2, 9), occurredAt: daysAgoIso(2, 9), setting: 'Math block', antecedent: 'Independent worksheet given', behavior: 'Pushes worksheet away', consequence: 'Assignment delayed', function: 'Escape', intensity: 4 },
      { id: 'e3', timestamp: daysAgoIso(1, 10), occurredAt: daysAgoIso(1, 10), setting: 'Math block', antecedent: 'Independent worksheet given', behavior: 'Pushes worksheet away', consequence: 'Prompted break card', function: 'Escape', intensity: 3 }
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
      }
    }
  }));
});

afterEach(async () => {
  if (root) await React.act(async () => root.unmount());
  host?.remove();
  host = null;
  root = null;
  document.documentElement.className = '';
  document.documentElement.removeAttribute('data-reading-theme');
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

describe('BehaviorLens Wave 11 offline resilience, static Tailwind safety & theme polish', () => {
  it('BIPGenerator drafts a complete 5-section BIP offline with an always-visible Edit button', async () => {
    await mount();
    await openToolViaQuickJump('BIP Generator');

    const draftBtn = host.querySelector('[data-bl-bipgen-draft-offline]');
    expect(draftBtn).toBeTruthy();
    await click(draftBtn);

    expect(host.textContent).toContain('1. TARGET BEHAVIOR DEFINITION');
    expect(host.textContent).toContain('Pushes worksheet away');
    expect(host.textContent).toContain('Escape / Avoidance');
    expect(host.textContent).toContain('Requests a 2-minute break card');

    const editBtn = findButton(b => b.getAttribute('aria-label') === 'Edit');
    expect(editBtn).toBeTruthy();
    expect(editBtn.className).not.toContain('opacity-0');
  });

  it('FCTTemplate builds a 6-section FCT plan offline and syncs the replacement skill to Unified BIP', async () => {
    await mount();
    await openToolViaQuickJump('FCT Template');

    const escBtn = findButton(b => /Escape\/Avoidance/i.test(b.textContent || ''));
    const pecsBtn = findButton(b => /PECS\/Picture Card/i.test(b.textContent || ''));
    await click(escBtn);
    await click(pecsBtn);
    expect(escBtn.getAttribute('aria-pressed')).toBe('true');
    expect(pecsBtn.getAttribute('aria-pressed')).toBe('true');

    const buildBtn = host.querySelector('[data-bl-fct-draft-offline]');
    expect(buildBtn).toBeTruthy();
    expect(buildBtn.disabled).toBe(false);
    await click(buildBtn);

    const textarea = host.querySelector('textarea[aria-label="Editable FCT implementation plan"]');
    expect(textarea).toBeTruthy();
    expect(textarea.value).toContain('1. TEACHING PROCEDURE');
    expect(textarea.value).toContain('I need a break');
    expect(textarea.value).toContain('PECS/Picture Card');

    await click(host.querySelector('[data-bl-fct-sync-bip]'));
    await tick(360);
    const saved = JSON.parse(localStorage.getItem('behaviorLens_workspace_otter') || '{}');
    expect(saved.toolState?.bipDocument?.replacementBehavior?.skill).toContain('I need a break');
  });

  it('InterventionPlanGenerator drafts a scaled multi-week offline plan and activates Word Garden FCT readiness', async () => {
    await mount();
    await openToolViaQuickJump('Support strategies');

    const detailsEl = host.querySelector('details');
    expect(detailsEl).toBeTruthy();
    detailsEl.open = true;
    await tick();

    await click(findButton(b => b.textContent.trim() === '6w'));
    const draftBtn = host.querySelector('[data-bl-interv-draft-offline]');
    expect(draftBtn).toBeTruthy();
    expect(draftBtn.textContent).toContain('6-Week');
    await click(draftBtn);

    const textarea = host.querySelector('textarea[aria-label="Behavior intervention plan"]');
    expect(textarea).toBeTruthy();
    expect(textarea.value).toContain('6-WEEK BEHAVIOR INTERVENTION PLAN');
    expect(textarea.value).toContain('Week 6:');
    expect(textarea.value).toContain('Escape / Avoidance');
    expect(host.textContent).toContain('FCT Replacement Vocabulary');
  });

  it('PredictiveInsights detects peak setting + repeating chain and renders Offline Proactive Prevention Brief', async () => {
    await mount();
    await openToolViaQuickJump('Predictive Insights');

    expect(host.textContent).toContain('Peak environment: Math block');
    expect(host.textContent).toContain('Repeating chain');
    const brief = host.querySelector('[data-bl-predict-offline-brief]');
    expect(brief).toBeTruthy();
    expect(brief.textContent).toContain('Independent worksheet given');
    expect(brief.textContent).toContain('Math block');
  });

  it('contains zero dynamic Tailwind class interpolations in behavior_lens_module.js', () => {
    const src = readFileSync(resolve('behavior_lens_module.js'), 'utf8');
    const matches = src.match(/\b(?:bg|text|border|from|to|via|ring|fill|stroke)-\$\{[^}]+\}/g) || [];
    expect(matches).toEqual([]);
  });
});
