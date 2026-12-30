import { beforeAll, beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { React, baseProps, setupBehaviorLens } from './helpers/behavior_lens_harness.js';

const require = createRequire(import.meta.url);
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));

let host, root, copiedText;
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
  copiedText = '';
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText: vi.fn(async (txt) => { copiedText = String(txt || ''); }) }
  });
  localStorage.clear();
  localStorage.setItem('bl_onboarded', '1');
  localStorage.setItem('bl_student_roster', JSON.stringify([
    { id: 'otter', name: 'Brave Otter' }
  ]));
  const nowIso = new Date().toISOString();
  localStorage.setItem('behaviorLens_workspace_otter', JSON.stringify({
    version: 4,
    student: 'Brave Otter',
    targetBehaviors: [{ id: 'tb-1', label: 'Pushes worksheet away', measurement: 'count', active: true }],
    abcEntries: [
      { id: 'e1', timestamp: nowIso, occurredAt: nowIso, setting: 'Math', antecedent: 'Independent worksheet', behavior: 'Pushes worksheet away', consequence: 'Delayed task', function: 'Escape', intensity: 4 },
      { id: 'e2', timestamp: nowIso, occurredAt: nowIso, setting: 'Math', antecedent: 'Independent worksheet', behavior: 'Pushes worksheet away', consequence: 'Delayed task', function: 'Escape', intensity: 3 }
    ],
    observationSessions: [
      { id: 'obs-1', timestamp: nowIso, method: 'frequency', behavior: 'Pushes worksheet away', duration: 600, data: { count: 3 } }
    ],
    toolState: {
      bipDocument: {
        hypothesis: { settingEvents: '', functionLabel: 'Escape / Avoidance' },
        replacementBehavior: { skill: 'Requests 2-minute break card' },
        antecedentStrategies: [],
        goals: ['Use break card in 4/5 independent work opportunities']
      },
      fbaInterviews: [
        { id: 'iv-1', role: 'teacher', respondentRole: 'teacher', triggers: 'Math worksheet' },
        { id: 'iv-2', role: 'parent', respondentRole: 'parent', triggers: 'Long homework' }
      ],
      dbrRatings: [
        { id: 'dbr-1', occurredAt: nowIso, localDate: nowIso.slice(0, 10), periodLabel: 'Math', targetId: 'tb-1', targetLabel: 'Pushes worksheet away', rating: 7, dimension: 'target_behavior', phase: 'Intervention', notes: '' }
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

async function mount() {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  await React.act(async () => root.render(React.createElement(
    window.AlloModules.BehaviorLens,
    baseProps({
      isTeacherMode: true,
      studentNickname: 'Brave Otter',
      dashboardData: [{ studentNickname: 'Brave Otter' }],
      callGemini: null
    })
  )));
  await tick(40);
}

describe('BehaviorLens Wave 16 Family Voice BIP sync, 4-source Triangulation, GAS offline & Feasibility copy', () => {
  it('FamilyVoiceCollector syncs strengths & home context into Unified BIP and copies summary', async () => {
    await mount();
    await openToolViaQuickJump('Family Voice');

    await setField(host.querySelector('textarea[aria-label="Parent observation or family voice entry"]'), 'Loves drawing comics after finishing short tasks');
    await click(findButton(b => /Share Your Voice/i.test(b.textContent || '')));

    await click(findButton(b => /Home Context/i.test(b.textContent || '')));
    await setField(host.querySelector('textarea[aria-label="Parent observation or family voice entry"]'), 'Mornings are harder after late soccer nights');
    await click(findButton(b => /Share Your Voice/i.test(b.textContent || '')));

    await click(host.querySelector('[data-bl-family-copy]'));
    expect(copiedText).toContain('FAMILY VOICE SUMMARY');
    expect(copiedText).toContain('Loves drawing comics');

    await click(host.querySelector('[data-bl-family-sync-bip]'));
    await tick(360);
    const saved = JSON.parse(localStorage.getItem('behaviorLens_workspace_otter') || '{}');
    expect((saved.toolState?.bipDocument?.antecedentStrategies || []).join('\n')).toContain('Loves drawing comics');
    expect(saved.toolState?.bipDocument?.hypothesis?.settingEvents || '').toContain('late soccer nights');
  });

  it('TriangulationCheck analyzes 4 independent sources offline and copies convergence summary', async () => {
    await mount();
    await openToolViaQuickJump('Data Triangulation');

    expect(host.textContent).toContain('4 of 4 independent data sources available');
    await click(host.querySelector('[data-bl-triangulation-offline]'));

    expect(host.textContent).toContain('Convergent Themes');
    expect(host.textContent).toContain('Multi-voice indirect input collected across 2 perspectives');
    expect(host.textContent).toContain('Direct Behavior Ratings (n=1)');

    await click(host.querySelector('[data-bl-triangulation-copy]'));
    expect(copiedText).toContain('DATA TRIANGULATION SUMMARY');
    expect(copiedText).toContain('Sources: 4/4 independent');
  });

  it('GasRubric builds 5-level scale offline from Unified BIP goal and FeasibilityCheck copies contextual fit summary', async () => {
    await mount();
    await openToolViaQuickJump('GAS Rubric');

    await click(host.querySelector('[data-bl-gas-draft-offline]'));
    expect(host.querySelector('textarea[aria-label="Behavioral goal to scale"]')?.value).toContain('Use break card');
    await click(host.querySelector('[data-bl-gas-copy]'));
    expect(copiedText).toContain('GOAL ATTAINMENT SCALE (GAS)');
    expect(copiedText).toContain('+2 (Much more than expected)');
    expect(copiedText).toContain('-2 (Much less than expected)');

    await openToolViaQuickJump('Feasibility');
    await click(findButton(b => b.getAttribute('aria-label') === 'Staff Skill: 4 of 5'));
    await click(host.querySelector('[data-bl-feasibility-copy]'));
    expect(copiedText).toContain('CONTEXTUAL FIT / FEASIBILITY CHECK');
    expect(copiedText).toContain('Staff Skill: 4/5');
  });
});
