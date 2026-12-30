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
const findButton = (predicate) => [...document.querySelectorAll('button')].find(predicate);

beforeAll(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  setupBehaviorLens();
});

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem('bl_onboarded', '1');
  localStorage.setItem('bl_student_roster', JSON.stringify([
    { id: 'otter', name: 'Brave Otter' }
  ]));
  const nowIso = new Date().toISOString();
  localStorage.setItem('behaviorLens_workspace_otter', JSON.stringify({
    version: 4,
    student: 'Brave Otter',
    targetBehaviors: [{ id: 'tb-1', label: 'Requests break card', measurement: 'count', active: true }],
    abcEntries: [
      { id: 'e1', timestamp: nowIso, occurredAt: nowIso, setting: 'Math', antecedent: 'Independent work', behavior: 'Requests break card', consequence: '2-minute break', function: 'Escape', intensity: 2 }
    ],
    toolState: {}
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

describe('BehaviorLens Wave 14 simplified & calm UX (zero functionality loss)', () => {
  it('renders segmented hub navigation and balanced Today 2-column grid with all core actions intact', async () => {
    await mount();
    expect(host.querySelector('[data-bl-hub-nav]')).toBeTruthy();
    expect(host.querySelector('[data-bl-today-grid]')).toBeTruthy();
    expect(host.textContent).toContain('What are you observing?');
    expect(host.textContent).toContain('Review and follow through');
    expect(host.textContent).toContain('Unified BIP');
    expect(host.textContent).toContain('Quick daily rating (0–10)');
  });

  it('places the tool directory before secondary workspace extras and supports Compact/Detailed density & Collapse/Expand all', async () => {
    await mount();
    await click(findButton(b => b.textContent?.trim() === 'All tools'));

    const densityGroup = host.querySelector('[data-bl-card-density]');
    expect(densityGroup).toBeTruthy();
    expect(host.querySelectorAll('[data-bl-card-mode="detailed"]').length).toBeGreaterThan(20);

    // Switch to Compact mode and verify persistence
    const compactBtn = [...densityGroup.querySelectorAll('button')].find(b => b.textContent?.trim() === 'Compact');
    await click(compactBtn);
    expect(localStorage.getItem('bl_card_density')).toBe('compact');
    expect(host.querySelectorAll('[data-bl-card-mode="compact"]').length).toBeGreaterThan(20);

    // Collapse all categories -> 0 visible cards -> Expand all -> cards restored
    const toggleAllBtn = host.querySelector('[data-bl-tools-expand-all]');
    expect(toggleAllBtn).toBeTruthy();
    await click(toggleAllBtn);
    expect(host.querySelectorAll('[data-bl-card-mode]').length).toBe(0);
    expect(toggleAllBtn.textContent).toContain('Expand all');
    await click(toggleAllBtn);
    expect(host.querySelectorAll('[data-bl-card-mode="compact"]').length).toBeGreaterThan(20);

    // Secondary workspace extras (Student Profile, 4-Week Activity, Backups) are preserved inside collapsible <details> AFTER tools
    const extras = host.querySelector('[data-bl-tools-workspace-extras]');
    expect(extras).toBeTruthy();
    expect(extras.textContent).toContain('4-Week Activity');
    expect(extras.textContent).toContain('Download backup');
    expect(extras.textContent).toContain('Load Workspace');
    expect(extras.textContent).toContain('Import other-tool references');

    const firstCategory = host.querySelector('#bl-category-data');
    expect(firstCategory).toBeTruthy();
    expect(Boolean(firstCategory.compareDocumentPosition(extras) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
  });
});
