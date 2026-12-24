import { beforeAll, beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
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
    { id: 'otter', name: 'Brave Otter', mtssTier: 1 }
  ]));
  const now = new Date();
  const iso = (d) => { const x = new Date(now); x.setDate(x.getDate() - d); return x.toISOString(); };
  localStorage.setItem('behaviorLens_workspace_otter', JSON.stringify({
    version: 4,
    student: 'Brave Otter',
    targetBehaviors: [{ id: 'tb-1', label: 'Pushes worksheet away', measurement: 'count', active: true }],
    abcEntries: [
      { id: 'e1', timestamp: iso(3), occurredAt: iso(3), setting: 'Math', antecedent: 'Independent worksheet', behavior: 'Pushes worksheet away', consequence: 'Delayed task', function: 'Escape', intensity: 4 },
      { id: 'e2', timestamp: iso(2), occurredAt: iso(2), setting: 'Math', antecedent: 'Independent worksheet', behavior: 'Pushes worksheet away', consequence: 'Delayed task', function: 'Escape', intensity: 4 },
      { id: 'e3', timestamp: iso(1), occurredAt: iso(1), setting: 'Math', antecedent: 'Independent worksheet', behavior: 'Pushes worksheet away', consequence: 'Delayed task', function: 'Escape', intensity: 5 }
    ],
    toolState: {
      bipDocument: {
        hypothesis: { functionLabel: 'Escape / Avoidance' },
        replacementBehavior: { skill: 'Requests 2-minute break card' },
        antecedentStrategies: ['Chunk assignments']
      },
      dbrRatings: [
        { id: 'd1', occurredAt: iso(2), localDate: iso(2).slice(0, 10), periodLabel: 'Math', targetId: 'tb-1', targetLabel: 'Pushes worksheet away', rating: 7, dimension: 'target_behavior', phase: 'Intervention', notes: 'Used break card' }
      ],
      smartGoals: [{ id: 'g1', text: 'Use break card 4/5 opportunities' }],
      fidelityHistory: { [iso(1).slice(0, 10)]: { step1: true, step2: true } }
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

describe('BehaviorLens Wave 15 MTSS offline rules, DBR/Progress copy, SelfReg/Momentum BIP sync & zero dynamic Tailwind', () => {
  it('MTSSTierManager runs offline threshold rules, applies recommendation, and copies roster', async () => {
    await mount();
    await openToolViaQuickJump('MTSS');

    await click(host.querySelector('[data-bl-mtss-offline-check]'));
    expect(host.textContent).toContain('Offline MTSS Review');
    expect(host.textContent).toContain('Tier 3 intensive review threshold');

    await click(findButton(b => /Apply: Brave Otter to Tier 3/i.test(b.getAttribute('aria-label') || '')));
    await click(host.querySelector('[data-bl-mtss-copy]'));
    expect(copiedText).toContain('MTSS/RTI TIER ROSTER');
    expect(copiedText).toContain('Brave Otter');
  });

  it('DirectBehaviorRatingPanel copies a formatted DBR summary and ProgressReportGenerator copies full plain-text summary', async () => {
    await mount();
    await openToolViaQuickJump('Direct Behavior Rating');
    await click(host.querySelector('[data-bl-dbr-copy]'));
    expect(copiedText).toContain('DIRECT BEHAVIOR RATING (0–10)');
    expect(copiedText).toContain('Mean: 7/10');

    await openToolViaQuickJump('Progress Report');
    await setField(host.querySelector('input[aria-label="BCBA or preparer name (optional)"]'), 'Ms. Rivera, BCBA');
    await click(host.querySelector('[data-bl-pr-copy-text]'));
    expect(copiedText).toContain('BEHAVIORAL PROGRESS SUMMARY');
    expect(copiedText).toContain('Ms. Rivera, BCBA');
    expect(copiedText).toContain('Direct Behavior Rating (0–10): Mean 7/10');
    expect(copiedText).toContain('Plan Implementation Fidelity');
    expect(copiedText).toContain('Active SMART Goals (1)');
  });

  it('SelfRegulationToolkit fixes strategy aria-label bug and syncs chosen options into Unified BIP', async () => {
    await mount();
    await openToolViaQuickJump('Self-Regulation');

    await click(findButton(b => /High Energy — Upset/i.test(b.textContent || '')));
    const stratBtn = findButton(b => /Noise-canceling headphones/i.test(b.textContent || ''));
    expect(stratBtn).toBeTruthy();
    expect(stratBtn.getAttribute('aria-label')).not.toBe('Add Custom');
    await click(stratBtn);
    expect(stratBtn.getAttribute('aria-pressed')).toBe('true');

    await click(findButton(b => /Back to all feelings/i.test(b.textContent || '')));
    await click(host.querySelector('[data-bl-selfreg-sync-bip]'));
    await tick(360);
    const saved = JSON.parse(localStorage.getItem('behaviorLens_workspace_otter') || '{}');
    expect((saved.toolState?.bipDocument?.antecedentStrategies || []).join('\n')).toContain('Noise-canceling headphones');
  });

  it('has ZERO dynamic Tailwind classes (both template-literal and string-concatenation) across both BehaviorLens modules', () => {
    const mainSrc = readFileSync(resolve('behavior_lens_module.js'), 'utf8');
    const learnSrc = readFileSync(resolve('behavior_lens_learning_module.js'), 'utf8');
    const tplPattern = /\b(?:bg|text|border|from|to|via|ring|fill|stroke)-\$\{[^}]+\}/g;
    const concatPattern = /['"](?:[^'"]*\s)?(?:bg|text|border|from|to|via|ring)-['"]\s*\+/g;
    expect(mainSrc.match(tplPattern) || []).toEqual([]);
    expect(learnSrc.match(tplPattern) || []).toEqual([]);
    expect(mainSrc.match(concatPattern) || []).toEqual([]);
    expect(learnSrc.match(concatPattern) || []).toEqual([]);
  });
});
