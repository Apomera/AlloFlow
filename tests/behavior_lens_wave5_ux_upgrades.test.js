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
const findButton = (predicate) => [...host.querySelectorAll('button')].find(predicate);

beforeAll(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  setupBehaviorLens();
});

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem('bl_onboarded', '1');
  localStorage.setItem('bl_student_roster', JSON.stringify([
    { id: 'otter', name: 'Brave Otter' },
    { id: 'fox', name: 'Clever Fox' }
  ]));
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
      { id: 'e1', timestamp: daysAgoIso(2, 9), occurredAt: daysAgoIso(2, 9), antecedent: 'Fraction worksheet', behavior: 'Leaves seat during math', consequence: 'Walked to calm corner', intensity: 3 },
      { id: 'e2', timestamp: daysAgoIso(1, 9), occurredAt: daysAgoIso(1, 9), antecedent: 'Fraction worksheet', behavior: 'Leaves seat during math', consequence: 'Walked to calm corner', intensity: 4 },
      { id: 'e3', timestamp: daysAgoIso(0, 14), occurredAt: daysAgoIso(0, 14), antecedent: 'Transition to reading', behavior: 'Verbal Protest', consequence: 'Visual timer offered', intensity: 2 }
    ],
    toolState: {
      privateStudentLabel: 'P2',
      dbrRatings: [
        { id: 'dbr-1', occurredAt: daysAgoIso(3, 10), localDate: daysAgoIso(3, 10).slice(0, 10), periodLabel: 'Math', targetId: 'tb-1', targetLabel: 'Leaves seat during math', rating: 8, dimension: 'target_behavior', phase: 'Baseline', notes: 'Tough morning' },
        { id: 'dbr-2', occurredAt: daysAgoIso(1, 10), localDate: daysAgoIso(1, 10).slice(0, 10), periodLabel: 'Math', targetId: 'tb-1', targetLabel: 'Leaves seat during math', rating: 3, dimension: 'target_behavior', phase: 'Intervention', notes: 'Used break card' }
      ],
      supportStrategies: [{ id: 'ss-1', targetId: 'tb-1', targetLabel: 'Leaves seat during math', strategy: 'Chunk math into 3 items', owner: 'Ms. Rivera', reviewDate: '2026-12-20', status: 'active' }]
    }
  }));
  localStorage.setItem('behaviorLens_workspace_fox', JSON.stringify({
    version: 4,
    student: 'Clever Fox',
    abcEntries: [
      { id: 'f1', timestamp: daysAgoIso(1, 11), occurredAt: daysAgoIso(1, 11), antecedent: 'Group work', behavior: 'Calls out', consequence: 'Peer laughed', intensity: 2 }
    ]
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
      dashboardData: [{ studentNickname: 'Brave Otter' }, { studentNickname: 'Clever Fox' }],
      callGemini: vi.fn(async () => 'Summary'),
      ...extra
    })
  )));
  await tick(300);
}

describe('BehaviorLens Wave 5 deep UI/UX & functionality upgrades', () => {
  it('renders 7-day SVG sparkline, 5-step case readiness progress strip, and offline Next Step CTA on Today', async () => {
    await mount();
    const glance = host.querySelector('[data-bl-clinical-glance]');
    expect(glance).toBeTruthy();

    const sparkline = glance.querySelector('[data-bl-7d-sparkline]');
    expect(sparkline).toBeTruthy();
    expect(sparkline.getAttribute('aria-label')).toContain('7-day daily ABC counts');
    expect(sparkline.querySelectorAll('rect').length).toBe(7);

    const progress = glance.querySelector('[data-bl-cycle-progress]');
    expect(progress).toBeTruthy();
    expect(progress.textContent).toContain('1. Record');
    expect(progress.textContent).toContain('3 ABC');
    expect(progress.textContent).toContain('3. Plan');
    expect(progress.textContent).toContain('4. Monitor');
    expect(progress.textContent).toContain('2 DBR');

    const nextBtn = glance.querySelector('[data-bl-next-step-btn]');
    expect(nextBtn).toBeTruthy();
    expect(nextBtn.textContent).toContain('→ Next:');

    // Clicking a stage pill navigates directly to that cycle stage
    const planStageBtn = [...progress.querySelectorAll('button')].find(b => b.textContent.includes('3. Plan'));
    await click(planStageBtn);
    expect(host.querySelector('[data-bl-cycle-stage="plan"]')).toBeTruthy();
  });

  it('shows persistent active-student bar with inline switcher & global Quick ABC inside active tools', async () => {
    await mount();
    await click(findButton(b => b.textContent.trim() === 'Unified BIP'));
    expect(host.querySelector('[data-bl-bip-document]')).toBeTruthy();

    // Persistent student context bar is visible inside the tool
    const bar = host.querySelector('[data-bl-active-student-bar]');
    expect(bar).toBeTruthy();
    expect(bar.textContent).toContain('P2');
    const switcher = bar.querySelector('#bl-inpanel-student-switch');
    expect(switcher).toBeTruthy();
    expect(switcher.value).toBe('Brave Otter');

    // Open Global Quick ABC directly from inside Unified BIP
    await click(bar.querySelector('[data-bl-global-quick-abc-trigger]'));
    const modal = host.querySelector('[data-bl-global-quick-abc-modal]');
    expect(modal).toBeTruthy();

    // Adaptive student-logged chips appear in Quick ABC
    expect(modal.textContent).toContain('Fraction worksheet');
    expect(modal.textContent).toContain('Walked to calm corner');

    // Fill custom antecedent, setting, function, note and save
    await setField(modal.querySelector('[aria-label="Quick ABC behavior"]'), 'Put head down');
    await setField(modal.querySelector('[aria-label="Quick ABC antecedent"]'), 'Timed quiz');
    await setField(modal.querySelector('[aria-label="Quick ABC consequence"]'), 'Offered 2-min break');
    await click([...modal.querySelectorAll('button')].find(b => b.textContent.trim() === 'Math'));
    await click([...modal.querySelectorAll('button')].find(b => b.textContent.trim() === 'Escape'));
    await setField(modal.querySelector('[aria-label="Quick ABC note"]'), 'First timed quiz this week');
    await click([...modal.querySelectorAll('button')].find(b => b.textContent.trim() === 'Save Quick ABC'));

    // Modal closes and global Undo banner appears inside the active panel
    expect(host.querySelector('[data-bl-global-quick-abc-modal]')).toBeNull();
    const undoBanner = host.querySelector('[data-bl-quick-abc-undo]');
    expect(undoBanner).toBeTruthy();
    expect(undoBanner.textContent).toContain('Put head down');
    expect(bar.textContent).toContain('4 ABC');

    // Inline student switcher swaps directly to Clever Fox without leaving the tool
    await setField(switcher, 'Clever Fox');
    await tick(250);
    expect(host.querySelector('#bl-inpanel-student-switch').value).toBe('Clever Fox');
    expect(host.querySelector('[data-bl-bip-document]')).toBeTruthy();
  });

  it('supercharges Quick Jump (Ctrl+K) with actions, student switching, stage badges, and keyboard navigation', async () => {
    await mount();
    await click(host.querySelector('[data-bl-quick-jump-trigger]'));
    const modal = host.querySelector('[data-bl-quick-jump-modal]');
    expect(modal).toBeTruthy();
    const input = modal.querySelector('input[type="search"]');
    expect(input.getAttribute('aria-activedescendant')).toBe('bl-qj-opt-0');

    // Default list surfaces Quick Action & stage badges
    expect(modal.textContent).toContain('Log Quick ABC');
    expect(modal.textContent).toContain('Ctrl+Shift+L');

    // Searching by student name surfaces instant student switch option
    await setField(input, 'Clever Fox');
    expect(modal.textContent).toContain('Switch student → Clever Fox');
    await click([...modal.querySelectorAll('[role="option"]')].find(b => b.textContent.includes('Clever Fox')));
    await tick(250);
    expect(host.textContent).toContain('Clever Fox');
  });

  it('adds 1-click behavior filter chips and offline pattern snapshot to ABCDataPanel', async () => {
    await mount();
    await click(host.querySelector('[data-bl-quick-jump-trigger]'));
    const input = host.querySelector('[data-bl-quick-jump-modal] input[type="search"]');
    await setField(input, 'ABC Data');
    await click([...host.querySelectorAll('[data-bl-quick-jump-modal] [role="option"]')].find(b => b.textContent.includes('ABC Data')));
    await tick(100);

    const patternStrip = host.querySelector('[data-bl-abc-pattern-strip]');
    expect(patternStrip).toBeTruthy();
    expect(patternStrip.textContent).toContain('Pattern Snapshot');
    expect(patternStrip.textContent).toContain('3 records');
    expect(patternStrip.textContent).toContain('Fraction worksheet → Walked to calm corner');

    // Click behavior summary chip to toggle filter
    const chip = [...host.querySelectorAll('[aria-label="Filter by top logged behaviors"] button')].find(b => b.textContent.includes('Verbal Protest'));
    expect(chip).toBeTruthy();
    expect(chip.getAttribute('aria-pressed')).toBe('false');
    await click(chip);
    expect(chip.getAttribute('aria-pressed')).toBe('true');
    expect(host.querySelector('[data-bl-abc-pattern-strip]').textContent).toContain('1 record');
  });

  it('adds interactive section jump pills, unsaved indicator, and 1-page Quick Card to UnifiedBipDocument', async () => {
    await mount();
    await click(findButton(b => b.textContent.trim() === 'Unified BIP'));
    const panel = host.querySelector('[data-bl-bip-document]');
    expect(panel).toBeTruthy();
    expect(panel.querySelector('[data-bl-bip-quickcard-btn]')).toBeTruthy();
    expect(panel.querySelector('[data-bl-bip-unsaved]')).toBeNull();

    // Edit hypothesis -> Unsaved edits badge appears
    await setField(panel.querySelector('#bl-bip-fn'), 'Escape from complex math');
    expect(panel.querySelector('[data-bl-bip-unsaved]')).toBeTruthy();

    // Completeness pills are interactive buttons that focus target fields
    const goalsJumpBtn = [...panel.querySelectorAll('[aria-label="Jump to BIP sections"] button')].find(b => b.textContent.includes('Goals'));
    expect(goalsJumpBtn).toBeTruthy();
    await click(goalsJumpBtn);
    expect(document.activeElement?.id).toBe('bl-bip-goals');
  });

  it('adds custom period, goal/aim line, phase comparison, and row delete to DirectBehaviorRatingPanel', async () => {
    await mount();
    await click(findButton(b => b.textContent.includes('Quick daily rating')));
    const panel = host.querySelector('[data-bl-dbr-panel]');
    expect(panel).toBeTruthy();

    // Baseline vs Intervention phase comparison appears automatically
    const phaseSummary = panel.querySelector('[data-bl-dbr-phase-summary]');
    expect(phaseSummary).toBeTruthy();
    expect(phaseSummary.textContent).toContain('Baseline: 8/10');
    expect(phaseSummary.textContent).toContain('Intervention: 3/10');

    // Set optional Goal / Aim line -> renders dashed goal line in SVG
    await setField(panel.querySelector('#bl-dbr-goal'), '2');
    expect(panel.querySelector('[data-bl-dbr-goal-line]')).toBeTruthy();
    expect(panel.querySelector('svg.bl-chart-svg')).toBeTruthy();

    // Enter custom period and save via Enter key in notes
    await setField(panel.querySelector('#bl-dbr-period-custom'), 'Science Lab');
    const notesInput = panel.querySelector('[aria-label="Optional short note for this rating"]');
    await setField(notesInput, 'Stayed seated whole lab');
    await React.act(async () => {
      notesInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    });
    await tick();
    expect(panel.textContent).toContain('Science Lab');

    // Delete that specific row via its per-row remove button
    const removeBtn = [...panel.querySelectorAll('table button')].find(b => (b.getAttribute('aria-label') || '').includes('Science Lab'));
    expect(removeBtn).toBeTruthy();
    await click(removeBtn);
    expect(panel.querySelector('table').textContent).not.toContain('Science Lab');
  });

  it('injects complete dark-mode, dim-theme, high-contrast, and SVG chart CSS overrides', () => {
    const styleText = document.getElementById('bl-a11y-css')?.textContent || '';
    expect(styleText).toContain('.bg-indigo-50\\/40');
    expect(styleText).toContain('.bg-indigo-50\\/60');
    expect(styleText).toContain('.bg-emerald-50\\/50');
    expect(styleText).toContain('.bg-red-50');
    expect(styleText).toContain('.bl-chart-svg text');
    expect(styleText).toContain('[data-reading-theme="dim"] .bl-root .bg-indigo-50\\/70');
  });
});
