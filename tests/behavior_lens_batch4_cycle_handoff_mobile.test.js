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
const setField = async (el, value) => {
  const proto = el.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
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
  new Function(readFileSync(resolve('identifier_redaction_module.js'), 'utf8'))();
});

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem('bl_onboarded', '1');
  localStorage.setItem('bl_ai_consent_v1', '1');
  localStorage.setItem('bl_student_roster', JSON.stringify([{ id: 'otter', name: 'Brave Otter' }]));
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
    abcEntries: [1, 2, 3].map(i => ({
      id: 'e' + i,
      timestamp: `2026-09-1${i}T14:00:00.000Z`,
      antecedent: 'Independent math worksheet',
      behavior: 'Leaves seat during math',
      consequence: 'Task paused briefly',
      intensity: 2
    })),
    toolState: {
      bipDocument: {
        version: 1,
        status: 'active',
        teamOwner: 'Ms. Rivera',
        reviewDate: '2026-10-30',
        targetBehaviors: ['Leaves seat during math'],
        hypothesis: { functionLabel: 'Escape from independent math', antecedent: 'Multi-step worksheet', consequence: 'Task paused', teamConfirmed: true },
        replacementBehavior: { skill: 'Hands teacher a 2-minute break card', teachingPlan: 'Model before math for Brave Otter (J.R.)' },
        antecedentStrategies: ['Chunk math into 3 problems for Brave Otter (J.R.)', 'Visual first/then card'],
        reinforcementPlan: { reinforcers: 'Immediate 2-minute break + praise', schedule: 'FR1 during acquisition' },
        responseProtocol: 'Calmly point to break card',
        crisisSteps: ['Clear area and call support'],
        goals: [{ id: 'g1', text: 'Use break card in 4/5 math periods' }]
      },
      privateStudentLabel: 'J.R.'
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
  await tick(300);
}

describe('BehaviorLens Batch 4: 5-Step Cycle, Unified Recorder, Outbound BIP Handoff, Mobile ABC, Private Label, Readability', () => {
  it('Item 1 & Item 8: navigates all 5 behavior cycle workspaces and launches the unified target-aware recorder', async () => {
    await mount();
    for (const [tab, stage] of [['1. Record', 'record'], ['2. Review', 'review'], ['3. Plan', 'plan'], ['4. Monitor', 'monitor'], ['5. Share', 'share']]) {
      await click(findButton(b => b.textContent.trim() === tab));
      expect(host.querySelector(`[data-bl-cycle-stage="${stage}"]`)).toBeTruthy();
      expect(host.textContent).toContain('More specialist tools for this step');
    }

    // Back to 1. Record -> unified recorder knows target is measured by count
    await click(findButton(b => b.textContent.trim() === '1. Record'));
    const recorder = host.querySelector('[data-bl-unified-recorder]');
    expect(recorder).toBeTruthy();
    expect(recorder.textContent).toContain('Leaves seat during math');
    expect(recorder.textContent).toContain('Count occurrences');
  });

  it('Item 3: sends de-identified classroom accommodations (names stripped) and clinical Report Writer transfer inside SensitiveWorkspace', async () => {
    const transferSpy = vi.fn();
    const receivedEvents = [];
    const listener = (e) => receivedEvents.push(e.detail);
    window.addEventListener('alloflow:behavior-accommodations-applied', listener);
    const origBoundary = window.AlloModules.SensitiveWorkspace.Boundary;
    window.AlloModules.SensitiveWorkspace.Boundary = ({ children }) => origBoundary({
      children: (session) => children({ ...session, transfer: transferSpy })
    });
    try {
      await mount();

      await click(findButton(b => b.textContent.trim() === '5. Share'));
      const card = host.querySelector('[data-bl-outbound-handoff]');
      expect(card).toBeTruthy();

      // Send to Classroom Lesson Tools -> names & private label stripped!
      await click(findButton(b => b.textContent.includes('Send accommodations to Classroom Lesson Tools')));
      expect(receivedEvents.length).toBe(1);
      const preset = receivedEvents[0];
      expect(preset.source).toBe('behavior-lens-deidentified');
      expect(JSON.stringify(preset)).not.toContain('Brave Otter');
      expect(JSON.stringify(preset)).not.toContain('J.R.');
      expect(preset.antecedentSupports.join(' ')).toContain('Chunk math into 3 problems');
      expect(preset.replacementCue).toContain('2-minute break card');

      // Send to Report Writer -> delivered through SensitiveWorkspace.transfer('report-writer', payload)
      await click(findButton(b => b.textContent.includes('Send behavior section to Report Writer')));
      expect(transferSpy).toHaveBeenCalledTimes(1);
      const [dest, payload] = transferSpy.mock.calls[0];
      expect(dest).toBe('report-writer');
      expect(payload.targetSectionName).toBe('Behavioral Assessment & Support Plan');
      expect(payload.factChunks.length).toBeGreaterThanOrEqual(4);
      expect(payload.prePopulatedSection).not.toContain('Brave Otter');
      expect(payload.prePopulatedSection).not.toContain('J.R.');
    } finally {
      window.AlloModules.SensitiveWorkspace.Boundary = origBoundary;
      window.removeEventListener('alloflow:behavior-accommodations-applied', listener);
    }
  });

  it('Item 9: ABC entry surfaces adaptive per-student quick chips and converts minute presets to seconds', async () => {
    await mount();
    await click(findButton(b => b.textContent.trim() === 'Add observation'));

    // Usual per-student antecedent chip appears directly (no accordion needed)
    const antChips = host.querySelector('[data-bl-student-chips="antecedent"]');
    expect(antChips).toBeTruthy();
    expect(antChips.textContent).toContain('Independent math worksheet');

    // Quick minute pill (2 min) sets Duration in seconds to 120
    const twoMinBtn = [...host.querySelectorAll('[data-bl-duration-minutes] button')].find(b => b.textContent.trim() === '2 min');
    await click(twoMinBtn);
    const durInput = host.querySelector('input[aria-label="Duration in seconds"]');
    expect(durInput.value).toBe('120');
  });

  it('Item 11 & Item 15: keeps private student initials encrypted-only, strips them before AI, raises text readability, and uses emoji-free category aria-labels', async () => {
    await mount();
    // Private label badge visible next to codename on Today (NOT stored in bl_student_roster)
    expect(host.querySelector('[data-bl-private-label-badge]').textContent).toBe('J.R.');
    expect(localStorage.getItem('bl_student_roster')).not.toContain('J.R.');

    // Readability CSS injected
    const styleEl = document.getElementById('bl-mobile-css');
    expect(styleEl && styleEl.textContent).toContain('.bl-root .text-xs');
    expect(styleEl && styleEl.textContent).toContain('0.8125rem');

    // All tools category chips have emoji-free aria-labels
    await click(findButton(b => b.textContent.trim() === 'All tools'));
    const dataChip = host.querySelector('button[aria-label="Data Collection"]');
    expect(dataChip).toBeTruthy();

    // Private label is stripped before AI review dialog
    await click(findButton(b => b.textContent.includes('Full Student Summary')));
    const reviewDialog = host.querySelector('[role="dialog"][aria-label="Review what AI receives"]');
    expect(reviewDialog).toBeTruthy();
    expect(reviewDialog.querySelector('textarea').value).not.toContain('J.R.');
  });

  it('wires Report Writer to consume BehaviorLens transfers and keeps all 4 mirrors byte-identical', () => {
    const rwSrc = readFileSync(resolve('report_writer_module.js'), 'utf8');
    expect(rwSrc).toContain("sensitiveWorkspace.consumeTransfer('behavior-lens')");
    expect(rwSrc).toContain('data-rw-behaviorlens-handoff');

    for (const file of ['behavior_lens_workspace_module.js', 'behavior_lens_module.js', 'report_writer_module.js']) {
      const rootSrc = readFileSync(resolve(file), 'utf8');
      for (const mirror of presentCopies([
        `desktop/web-app/public/${file}`,
        `desktop/web-app/build/${file}`,
        `desktop/app-build/${file}`
      ])) {
        expect(readFileSync(resolve(mirror), 'utf8')).toBe(rootSrc);
      }
    }
  });
});
