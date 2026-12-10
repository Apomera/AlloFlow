import { beforeAll, beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { React, baseProps, setupBehaviorLens } from './helpers/behavior_lens_harness.js';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));

let host, root;
const tick = async (ms = 25) => React.act(async () => { await new Promise(r => setTimeout(r, ms)); });
const click = async (el) => {
  expect(el).toBeTruthy();
  await React.act(async () => { el.click(); });
  await tick();
};
const findButton = (predicate) => [...host.querySelectorAll('button')].find(predicate);
const typeInput = async (input, value) => {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
  await React.act(async () => {
    setter.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await tick();
};

beforeAll(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  setupBehaviorLens();
});

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem('bl_onboarded', '1');
  localStorage.setItem('bl_student_roster', JSON.stringify([{ id: 'otter', name: 'Brave Otter' }]));
  localStorage.setItem('behaviorLens_workspace_otter', JSON.stringify({
    version: 4,
    student: 'Brave Otter',
    abcEntries: [1, 2, 3].map(i => ({
      id: 'e' + i,
      timestamp: `2026-09-1${i}T14:00:00.000Z`,
      antecedent: 'Independent math',
      behavior: 'Leaves seat',
      consequence: 'Teacher prompts',
      intensity: 2
    }))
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
  await tick(300);
}

describe('BehaviorLens Batch 1 UX improvements (Items 5, 10, 12, 13, 14)', () => {
  it('Item 5: surfaces the FBA-to-BIP guide on Today, fixes step 1 to opdef, adds consent + indirect steps, works without AI, and ends on the progress graph', async () => {
    await mount();
    const todayGuide = host.querySelector('[data-bl-today-workflow]');
    expect(todayGuide).toBeTruthy();
    const openGuideBtn = findButton(b => b.textContent.includes('Open FBA guide'));
    await click(openGuideBtn);

    // Track opens directly on Full FBA with all 8 standard steps
    const text = host.textContent;
    expect(text).toContain('Consent & Team Setup');
    expect(text).toContain('Define Target Behavior');
    expect(text).toContain('Indirect Assessment & Interviews');
    expect(text).toContain('Collect Baseline Data');
    expect(text).toContain('Identify Patterns');
    expect(text).toContain('Monitor & Adjust');

    // Expand Define Target Behavior -> opens Operational Definition Builder (not ABC)
    await click(findButton(b => b.textContent.includes('Define Target Behavior')));
    expect(host.textContent).toContain('Open Operational Definition Builder');

    // Expand Identify Patterns with AI OFF -> opens Behavior Overview + offline tools (no AI-only coach button)
    await click(findButton(b => b.textContent.includes('Identify Patterns')));
    expect(host.textContent).toContain('Open Behavior Overview');
    expect(host.textContent).toContain('Conditional Probability');
    expect(host.textContent).not.toContain('What Should I Do Next?');

    // Expand Monitor & Adjust -> opens ABA Graph Engine (progress graph, not narrative)
    await click(findButton(b => b.textContent.includes('Monitor & Adjust')));
    expect(host.textContent).toContain('Open ABA Graph Engine');
  });

  it('Item 10: calms the top header with a consolidated workspace status menu and removes the permanent import banner from active tool panels', async () => {
    await mount();
    // On Today, the import button lives in the calm bottom footer (accessible without opening menus)
    expect(host.querySelector('[data-bl-import-footer]')).toBeTruthy();
    expect(findButton(b => b.textContent === 'Import other-tool references')).toBeTruthy();

    // Consolidated status button expands to show workspace status details
    const statusBtn = host.querySelector('button[aria-label="Workspace status"]');
    expect(statusBtn).toBeTruthy();
    expect(statusBtn.getAttribute('aria-expanded')).toBe('false');
    await click(statusBtn);
    expect(statusBtn.getAttribute('aria-expanded')).toBe('true');
    expect(host.textContent).toContain('Import references');

    // Opening a tool panel hides the import footer so no permanent banner sits above clinical work
    await click(findButton(b => b.textContent.includes('Open FBA guide')));
    expect(host.querySelector('[data-bl-import-footer]')).toBeNull();
  });

  it('Item 13: provides a unified Teacher / Specialist / Family role switcher in the header while preserving Family Mode accessibility', async () => {
    await mount();
    const switcher = host.querySelector('[data-bl-role-switcher]');
    expect(switcher).toBeTruthy();
    const buttons = [...switcher.querySelectorAll('button')];
    expect(buttons.map(b => b.textContent.trim())).toEqual(['Teacher', 'Specialist', 'Family']);

    const specialistBtn = buttons.find(b => b.textContent.trim() === 'Specialist');
    await click(specialistBtn);
    expect(specialistBtn.getAttribute('aria-pressed')).toBe('true');

    const familyBtn = switcher.querySelector('button[aria-label="Family Mode"]');
    expect(familyBtn).toBeTruthy();
    await click(familyBtn);
    expect(familyBtn.getAttribute('aria-pressed')).toBe('true');
    expect(host.textContent).toContain('Family workspace');
  });

  it('Item 12 & Item 14: clarifies Works without AI, filters offline tools, surfaces plain-language hints, and matches everyday search synonyms', async () => {
    await mount();
    await click(findButton(b => b.textContent.trim() === 'All tools'));

    // Full Student Summary shows clear AI-off explanation instead of broken Generate button
    const summaryCard = host.querySelector('[data-bl-full-summary-card]');
    expect(summaryCard).toBeTruthy();
    expect(summaryCard.textContent).toContain('Full Student Summary');
    expect(summaryCard.textContent).toContain('AI is off');
    expect(summaryCard.textContent).toContain('Turn on AI');

    // Search placeholder reflects real tool count and plain-language examples (not stale "80+")
    const search = host.querySelector('input[aria-label="Search BehaviorLens tools"]');
    expect(search).toBeTruthy();
    expect(search.placeholder).not.toContain('80+');
    expect(search.placeholder).toContain('how often');

    // Plain-language synonym search: "two observers agree" finds IOA Calculator
    await typeInput(search, 'two observers agree');
    expect(host.querySelector('[aria-labelledby="bl-tool-ioacalc-title"]')).toBeTruthy();
    expect(host.textContent).toContain('Check if two observers agree');

    // Plain-language synonym search: "how often it happens and when" finds Conditional Probability
    await typeInput(search, 'how often it happens');
    expect(host.querySelector('[aria-labelledby="bl-tool-condprob-title"]')).toBeTruthy();

    // Clear search and test "Works without AI" filter chip excludes AI-only tools
    await typeInput(search, '');
    const offlineFilter = host.querySelector('[data-bl-offline-filter]');
    expect(offlineFilter).toBeTruthy();
    await click(offlineFilter);
    expect(offlineFilter.getAttribute('aria-pressed')).toBe('true');
    expect(host.querySelectorAll('article[data-bl-ai-mode="ai-only"]').length).toBe(0);
    expect(host.querySelectorAll('article[data-bl-ai-mode="offline"]').length).toBeGreaterThan(20);
  });

  it('keeps all 4 BehaviorLens deployment mirrors byte-identical', () => {
    const rootSrc = readFileSync(resolve('behavior_lens_module.js'), 'utf8');
    for (const mirror of presentCopies([
      'desktop/web-app/public/behavior_lens_module.js',
      'desktop/web-app/build/behavior_lens_module.js',
      'desktop/app-build/behavior_lens_module.js'
    ])) {
      expect(readFileSync(resolve(mirror), 'utf8')).toBe(rootSrc);
    }
  });
});
