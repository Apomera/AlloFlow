import { beforeAll, beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { React, baseProps, setupBehaviorLens } from './helpers/behavior_lens_harness.js';
import { loadAlloModule } from './setup.js';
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

beforeAll(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  setupBehaviorLens();
  loadAlloModule('view_misc_modals_module.js');
  loadAlloModule('view_educator_hub_modal_module.js');
});

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem('bl_onboarded', '1');
  localStorage.setItem('bl_student_roster', JSON.stringify([{ id: 'otter', name: 'Brave Otter' }]));
  localStorage.setItem('behaviorLens_workspace_otter', JSON.stringify({
    version: 4,
    student: 'Brave Otter',
    targetBehaviors: [{ id: 'tb-1', label: 'Leaves seat during math', measurement: 'count', active: true }],
    abcEntries: [{
      id: 'e1',
      timestamp: '2026-09-12T14:00:00.000Z',
      antecedent: 'Math worksheet',
      behavior: 'Leaves seat during math',
      consequence: 'Task paused',
      intensity: 3
    }],
    toolState: {
      bipDocument: {
        version: 1,
        status: 'active',
        teamOwner: 'Ms. Rivera',
        reviewDate: '2026-11-15',
        hypothesis: { functionLabel: 'Escape from multi-step math', teamConfirmed: true },
        replacementBehavior: { skill: '2-minute break card' },
        antecedentStrategies: ['Chunk math into 3 items', 'Visual first/then card'],
        reinforcementPlan: { reinforcers: 'Immediate 2-minute break' },
        goals: [{ id: 'g1', text: 'Use break card in 4/5 periods' }]
      },
      dbrRatings: [
        { id: 'd1', occurredAt: '2026-09-10T14:00:00.000Z', localDate: '2026-09-10', periodLabel: 'Math', targetId: 'tb-1', targetLabel: 'Leaves seat during math', rating: 7, phase: 'Baseline' },
        { id: 'd2', occurredAt: '2026-09-12T14:00:00.000Z', localDate: '2026-09-12', periodLabel: 'Math', targetId: 'tb-1', targetLabel: 'Leaves seat during math', rating: 3, phase: 'Intervention' }
      ],
      fbaInterviews: [
        { id: 'iv1', respondentRole: 'family', respondentLabel: 'Parent', interviewDate: '2026-09-09', settingEvents: 'Late bedtime', triggers: 'Timed worksheets', whatHelps: 'Visual timer' }
      ]
    }
  }));
});

afterEach(async () => {
  if (root) await React.act(async () => root.unmount());
  host?.remove();
  host = null;
  root = null;
  vi.restoreAllMocks();
});

async function mountBehaviorLens() {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  await React.act(async () => root.render(React.createElement(
    window.AlloModules.BehaviorLens,
    baseProps({ isTeacherMode: true, studentNickname: 'Brave Otter', dashboardData: [{ studentNickname: 'Brave Otter' }] })
  )));
  await tick(300);
}

describe('BehaviorLens Follow-ups #1, #2, and #3', () => {
  it('surfaces unified DBR (0-10) and BIP summary cards inside OverviewPanel', async () => {
    await mountBehaviorLens();
    await click(findButton(b => b.textContent.trim() === 'Review observations'));
    expect(host.querySelector('[data-bl-overview-unified]')).toBeTruthy();
    expect(host.querySelector('[data-bl-overview-dbr]').textContent).toContain('2 ratings');
    expect(host.querySelector('[data-bl-overview-dbr]').textContent).toContain('Mean 5/10');
    expect(host.querySelector('[data-bl-overview-bip]').textContent).toContain('Escape from multi-step math');
    expect(host.querySelector('[data-bl-overview-bip]').textContent).toContain('2-minute break card');
  });

  it('includes Unified BIP, DBR ratings, and FBA interviews in Export Reports preview and downloads', async () => {
    const blobs = [];
    const origBlob = globalThis.Blob;
    const origCreate = URL.createObjectURL;
    const origRevoke = URL.revokeObjectURL;
    const origClick = HTMLAnchorElement.prototype.click;
    globalThis.Blob = function (parts) { blobs.push(parts.join('')); };
    URL.createObjectURL = () => 'blob:test';
    URL.revokeObjectURL = () => {};
    HTMLAnchorElement.prototype.click = () => {};
    try {
      await mountBehaviorLens();
      await click(findButton(b => b.textContent.trim() === '5. Share'));
      await click(findButton(b => b.textContent.includes('Open Export Reports')));

      const preview = host.querySelector('[data-bl-export-preview]');
      expect(preview).toBeTruthy();
      expect(preview.textContent).toContain('Unified Behavior Plan (BIP) included');
      expect(preview.textContent).toContain('2 Direct Behavior Ratings');
      expect(preview.textContent).toContain('1 Structured FBA Interviews included');

      // JSON export contains all three unified datasets
      await click(findButton(b => b.textContent.includes('Download Export')));
      const jsonOut = JSON.parse(blobs.pop());
      expect(jsonOut.bipDocument.replacementBehavior.skill).toBe('2-minute break card');
      expect(jsonOut.dbrRatings).toHaveLength(2);
      expect(jsonOut.fbaInterviews).toHaveLength(1);

      // Text export contains all three unified sections
      await click(findButton(b => b.textContent.includes('Text')));
      await click(findButton(b => b.textContent.includes('Download Export')));
      const textOut = blobs.pop();
      expect(textOut).toContain('UNIFIED BEHAVIOR PLAN (BIP)');
      expect(textOut).toContain('DIRECT BEHAVIOR RATINGS (0-10)');
      expect(textOut).toContain('STRUCTURED FBA INTERVIEWS');
    } finally {
      globalThis.Blob = origBlob;
      URL.createObjectURL = origCreate;
      URL.revokeObjectURL = origRevoke;
      HTMLAnchorElement.prototype.click = origClick;
    }
  });

  it('exposes direct Learn & Practice shortcut in EducatorHubModal and classroom accommodations receiver in host shells', async () => {
    const EducatorHubModal = window.AlloModules.EducatorHubModal.EducatorHubModal;
    const openPractice = vi.fn();
    const setShowHub = vi.fn();
    const noop = vi.fn();
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    await React.act(async () => root.render(React.createElement(EducatorHubModal, {
      showEducatorHub: true,
      isTeacherMode: true,
      setShowEducatorHub: setShowHub,
      setShowBehaviorLens: noop,
      openBehaviorLensPractice: openPractice,
      t: () => ''
    })));
    await tick();

    const practiceBtn = host.querySelector('[data-hub-behavior-lens-practice="true"]');
    expect(practiceBtn).toBeTruthy();
    await click(practiceBtn);
    expect(setShowHub).toHaveBeenCalledWith(false);
    expect(openPractice).toHaveBeenCalledTimes(1);

    // Host shells (AlloFlowANTI.txt and desktop/web-app/src/App.jsx) listen to classroom accommodations and pass initialMode
    for (const hostFile of ['AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx']) {
      const src = readFileSync(resolve(hostFile), 'utf8');
      expect(src).toContain('alloflow:behavior-accommodations-applied');
      expect(src).toContain('data-alloflow-classroom-supports="true"');
      expect(src).toContain('openBehaviorLensPractice=');
      expect(src).toContain('initialMode: behaviorLensInitialMode || undefined');
    }
  });

  it('keeps all 4 deployment mirrors byte-identical for behavior_lens_module.js and view_educator_hub_modal_module.js', () => {
    for (const file of ['behavior_lens_module.js', 'view_educator_hub_modal_module.js']) {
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

  it('provides mobile-friendly DBR grid, Undo last rating, pre-loaded Learn & Practice DBR/BIP/Interview data, and live BIP sync from all planning tools', async () => {
    await mountBehaviorLens();
    await click(findButton(b => b.textContent.includes('Quick daily rating')));
    const panel = host.querySelector('[data-bl-dbr-panel]');
    expect(panel).toBeTruthy();
    const tapGrid = panel.querySelector('[aria-label="Choose a rating from 0 to 10"]');
    expect(tapGrid.className).toContain('grid-cols-6');
    expect(tapGrid.className).toContain('sm:grid-cols-11');
    expect(panel.textContent).toContain('2 ratings');
    await click(findButton(b => b.textContent.trim() === 'Undo last'));
    expect(panel.textContent).toContain('1 ratings');

    // Learn & Practice pre-loads Maya's synthetic DBR graph, FBA interview, and Unified BIP
    await React.act(async () => root.unmount());
    host.remove();
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    await React.act(async () => root.render(React.createElement(
      window.AlloModules.BehaviorLensLearnPractice,
      { t: () => '', addToast: () => {}, onClose: () => {} }
    )));
    await tick();
    await click(findButton(b => b.textContent.includes('Open Direct Behavior Rating')));
    expect(host.textContent).toContain('4 ratings');
    await click(host.querySelector('button[aria-label="Back to Learn and Practice tools"]'));
    await click(findButton(b => b.textContent.includes('Open Structured FBA Interview')));
    expect(host.textContent).toContain('4th Grade Math Teacher (Synthetic)');

    // Source verification: all planning tools sync live into bipDocument and PrintReadyReport includes BIP + DBR
    const blSrc = readFileSync(resolve('behavior_lens_module.js'), 'utf8');
    expect(blSrc).toContain("mergeBipDocumentPatch(bipDocument, { goals: mergedGoals }, 'goals')");
    expect(blSrc).toContain("mergeBipDocumentPatch(bipDocument, { crisisSteps: steps }, 'crisis')");
    expect(blSrc).toContain("mergeBipDocumentPatch(bipDocument, patch, 'replacebehavior')");
    expect(blSrc).toContain("mergeBipDocumentPatch(bipDocument, { antecedentStrategies: Array.from(new Set([label, ...existing])) }, 'antecedentmod')");
    expect(blSrc).toContain('Unified Behavior Support Plan (BIP)');
  });
});
