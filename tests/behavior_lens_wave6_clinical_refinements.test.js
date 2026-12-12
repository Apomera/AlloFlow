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
      { id: 'e1', timestamp: daysAgoIso(1, 9), occurredAt: daysAgoIso(1, 9), setting: 'Math block', antecedent: 'Independent worksheet given', behavior: 'Put head down and pushed paper away', consequence: 'Teacher paused assignment for 5 minutes', function: 'Escape', intensity: 3 },
      { id: 'e2', timestamp: daysAgoIso(0, 10), occurredAt: daysAgoIso(0, 10), setting: 'Math block', antecedent: 'Independent worksheet given', behavior: 'Put head down and pushed paper away', consequence: 'Teacher paused assignment for 5 minutes', function: 'Escape', intensity: 4 }
    ],
    toolState: {
      bipDocument: {
        targetBehaviors: ['Task avoidance during math'],
        hypothesis: {
          settingEvents: 'After transitions',
          antecedent: 'Independent worksheet given',
          behavior: 'Pushes paper away',
          consequence: 'Assignment delayed',
          functionLabel: 'Escape / Avoidance'
        },
        replacementBehavior: {
          skill: 'Requests a 2-minute break card',
          teachingPlan: 'Model and prompt before independent work'
        },
        reinforcementPlan: {
          reinforcers: 'Choice of math partner or 2-min drawing',
          schedule: 'After every 3 completed problems'
        },
        responseProtocol: 'Stay calm, gesture to break card, offer 1 chunk at a time',
        crisisSteps: ['Ensure quiet space', 'Reduce verbal demands'],
        antecedentStrategies: ['Chunk worksheet into 3 items'],
        goals: ['Uses break card in 4/5 opportunities'],
        reviewDate: '2026-12-20'
      },
      dbrRatings: [
        { id: 'dbr-1', occurredAt: daysAgoIso(1, 10), localDate: daysAgoIso(1, 10).slice(0, 10), periodLabel: 'Math', targetId: 'tb-1', targetLabel: 'Leaves seat during math', rating: 8, dimension: 'target_behavior', phase: 'Intervention', notes: 'Good focus' }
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
      callGemini: vi.fn(async () => 'Summary'),
      ...extra
    })
  )));
  await tick(40);
}

describe('BehaviorLens Wave 6 clinical workflow refinements', () => {
  it('StructuredFbaInterview supports edit/delete and Multi-Voice Triangulation sync to Unified BIP', async () => {
    await mount();
    await openToolViaQuickJump('FBA Interview');

    await setField(host.querySelector('#bl-iv-triggers'), 'Timed independent math');
    await setField(host.querySelector('#bl-iv-whatHelps'), 'Chunking into 2 problems');
    await setField(host.querySelector('#bl-iv-preferredBreaks'), 'Hallway water walk');
    await click(findButton(b => b.textContent.trim() === 'Save interview'));

    const familyTab = findButton(b => /Family Interview/i.test(b.textContent || ''));
    await click(familyTab);
    await setField(host.querySelector('#bl-iv-triggers'), 'Long homework pages');
    await setField(host.querySelector('#bl-iv-whatHelps'), 'Short timer and checklist');
    await setField(host.querySelector('#bl-iv-preferredBreaks'), 'Drawing break');
    await click(findButton(b => b.textContent.trim() === 'Save interview'));

    const tri = host.querySelector('[data-bl-interview-triangulation]');
    expect(tri).toBeTruthy();
    expect(tri.textContent).toContain('Timed independent math');
    expect(tri.textContent).toContain('Long homework pages');

    await click(host.querySelector('[data-bl-sync-all-voices]'));
    expect(host.textContent).toContain('Synced all 2 interview perspectives');

    const editBtn = findButton(b => b.getAttribute('aria-label') === 'Edit family interview');
    await click(editBtn);
    await setField(host.querySelector('#bl-iv-triggers'), 'Long math packets at home');
    await click(findButton(b => b.textContent.trim() === 'Update interview'));
    expect(host.textContent).toContain('Long math packets at home');

    const removeBtn = findButton(b => b.getAttribute('aria-label') === 'Remove family interview');
    await click(removeBtn);
    expect(host.querySelectorAll('[data-bl-saved-interview]').length).toBe(1);
    expect(host.querySelector('[data-bl-interview-triangulation]')).toBeNull();
  });

  it('HypothesisDiagram drafts offline from ABC data and builds a live plain-English FBA statement', async () => {
    await mount();
    await openToolViaQuickJump('Hypothesis');

    const draftBtn = host.querySelector('[data-bl-hyp-offline-draft]');
    expect(draftBtn).toBeTruthy();
    expect(draftBtn.disabled).toBe(false);
    await click(draftBtn);

    const stmt = host.querySelector('[data-bl-hyp-statement]');
    expect(stmt).toBeTruthy();
    expect(stmt.textContent).toContain('Independent worksheet given');
    expect(stmt.textContent).toContain('Put head down and pushed paper away');
    expect(stmt.textContent).toContain('Escape');
  });

  it('PocketBip fills offline from Unified BIP & ABC data and exposes Copy Card', async () => {
    await mount();
    await openToolViaQuickJump('Pocket BIP');

    const fillBtn = host.querySelector('[data-bl-pocket-fill-offline]');
    expect(fillBtn).toBeTruthy();
    await click(fillBtn);

    const values = [...host.querySelectorAll('[data-bl-pocket-bip] textarea')].map(t => t.value).join('\n');
    expect(values).toContain('Task avoidance during math');
    expect(values).toContain('Escape / Avoidance');
    expect(values).toContain('Requests a 2-minute break card');
    expect(values).toContain('Choice of math partner');
    expect(values).toContain('Stay calm');
    expect(host.querySelector('[data-bl-pocket-copy]')).toBeTruthy();
  });

  it('FrequencyCounter supports eyes-free keyboard shortcuts (1 tally, Z undo) and ignores keys inside inputs', async () => {
    await mount();
    await openToolViaQuickJump('Frequency');

    const dialog = document.querySelector('[role="dialog"]');
    expect(dialog).toBeTruthy();

    await React.act(async () => { window.dispatchEvent(new KeyboardEvent('keydown', { key: '1', bubbles: true })); });
    await React.act(async () => { window.dispatchEvent(new KeyboardEvent('keydown', { key: '1', bubbles: true })); });
    await tick();

    expect(document.querySelector('[data-bl-freq-undo]')).toBeTruthy();
    expect(document.querySelector('[data-freq-announcement]')?.textContent).toContain(': 2');

    await React.act(async () => { window.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', bubbles: true })); });
    await tick();
    expect(document.querySelector('[data-freq-announcement]')?.textContent).toContain(': 1');

    const labelInput = dialog.querySelector('input');
    expect(labelInput).toBeTruthy();
    await React.act(async () => { labelInput.dispatchEvent(new KeyboardEvent('keydown', { key: '1', bubbles: true })); });
    await tick();
    expect(document.querySelector('[data-freq-announcement]')?.textContent).toContain(': 1');
  });

  it('OverviewPanel renders Unified BIP and DBR cross-link pills with static-safe color classes', async () => {
    await mount();
    await openToolViaQuickJump('Overview');

    const bipBtn = host.querySelector('[data-bl-overview-bip-btn]');
    const dbrBtn = host.querySelector('[data-bl-overview-dbr-btn]');
    expect(bipBtn).toBeTruthy();
    expect(bipBtn.textContent).toContain('Unified BIP (7/7)');
    expect(dbrBtn).toBeTruthy();
    expect(dbrBtn.textContent).toContain('DBR Mean: 8/10');
  });
});
