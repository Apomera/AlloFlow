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
});

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem('bl_onboarded', '1');
  localStorage.setItem('bl_student_roster', JSON.stringify([{ id: 'otter', name: 'Brave Otter' }]));
  localStorage.setItem('behaviorLens_workspace_otter', JSON.stringify({
    version: 4,
    student: 'Brave Otter',
    targetBehaviors: [{ id: 'tb-1', label: 'Leaves seat during math', measurement: 'count', active: true, operationalDefinition: 'Walks away from desk during independent math.' }],
    abcEntries: [1, 2, 3].map(i => ({
      id: 'e' + i,
      timestamp: `2026-09-1${i}T14:00:00.000Z`,
      antecedent: 'Math worksheet',
      behavior: 'Leaves seat during math',
      consequence: 'Task paused',
      intensity: 2
    })),
    toolState: {
      replacementPlans: [{ id: 'rp-1', targetBehavior: 'Leaves seat during math', function: 'escape', replacement: 'Hands teacher a 2-minute break card', teachingStrategy: 'Model and role-play before math', reinforcement: 'Immediate 2-minute break + praise' }],
      supportStrategies: [{ id: 'ss-1', targetId: 'tb-1', targetLabel: 'Leaves seat during math', strategy: 'Chunk worksheet into 3 items', owner: 'Ms. Rivera', reviewDate: '2026-10-15', status: 'active' }]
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
    baseProps({ isTeacherMode: true, studentNickname: 'Brave Otter', dashboardData: [{ studentNickname: 'Brave Otter' }] })
  )));
  await tick(300);
}

describe('BehaviorLens Batch 3: Unified BIP, Direct Behavior Rating (0-10), and Structured FBA Interview', () => {
  it('Workspace runtime helpers normalize and aggregate canonical BIP, DBR series, and FBA interviews cleanly', () => {
    const ws = window.AlloModules.BehaviorLensWorkspace;
    const bip = ws.buildCanonicalBipDocument({
      replacementPlans: [{ replacement: 'Ask for a break card', teachingStrategy: 'Pre-teach before math', reinforcement: 'Immediate break' }],
      supportStrategies: [{ strategy: 'Visual first/then card', owner: 'Ms. Lee', reviewDate: '2026-11-01' }],
      crisisPlan: { emergency: { staffActions: 'Clear area and call support' } },
      smartGoals: [{ text: 'Use break card in 4/5 math periods' }]
    }, [{ id: 't1', label: 'Leaves seat', active: true, operationalDefinition: 'Stands and leaves desk' }], null);
    expect(bip.replacementBehavior.skill).toBe('Ask for a break card');
    expect(bip.antecedentStrategies).toContain('Visual first/then card');
    expect(bip.teamOwner).toBe('Ms. Lee');
    expect(bip.reviewDate).toBe('2026-11-01');
    expect(bip.crisisSteps[0]).toContain('Clear area');
    expect(bip.goals[0].text).toContain('break card');

    const patched = ws.mergeBipDocumentPatch(bip, { status: 'active', responseProtocol: 'Calmly point to break card' }, 'bipdoc');
    expect(patched.status).toBe('active');
    expect(patched.sources.responseProtocol.toolId).toBe('bipdoc');

    // DBR normalization clamps 0..10 and computes trend cleanly
    const dbrSeries = ws.summarizeDbrSeries([
      { occurredAt: '2026-09-01T10:00:00Z', targetId: 't1', targetLabel: 'Leaves seat', rating: 8 },
      { occurredAt: '2026-09-02T10:00:00Z', targetId: 't1', targetLabel: 'Leaves seat', rating: 7 },
      { occurredAt: '2026-09-03T10:00:00Z', targetId: 't1', targetLabel: 'Leaves seat', rating: 3 },
      { occurredAt: '2026-09-04T10:00:00Z', targetId: 't1', targetLabel: 'Leaves seat', rating: 2 }
    ], 't1');
    expect(dbrSeries.count).toBe(4);
    expect(dbrSeries.mean).toBe(5);
    expect(dbrSeries.trend).toBe('down');
  });

  it('Item 4: Unified BIP aggregates existing planning tools offline, persists edits, and opens from Today', async () => {
    await mount();
    await click(findButton(b => b.textContent.trim() === 'Unified BIP'));
    const panel = host.querySelector('[data-bl-bip-document]');
    expect(panel).toBeTruthy();
    // Auto-populated from replacementPlans and supportStrategies in workspace
    expect(host.querySelector('#bl-bip-rep-skill').value).toBe('Hands teacher a 2-minute break card');
    expect(host.querySelector('#bl-bip-ant-list').value).toContain('Chunk worksheet into 3 items');
    expect(host.querySelector('#bl-bip-owner').value).toBe('Ms. Rivera');

    await setField(host.querySelector('#bl-bip-fn'), 'Escape from multi-step math');
    await setField(host.querySelector('#bl-bip-resp'), 'Calmly prompt the break card without verbal debate');
    await click(findButton(b => b.textContent.trim() === 'Save Unified BIP'));
    expect(panel.textContent).toContain('Unified Behavior Support Plan saved');
  });

  it('Item 6: Direct Behavior Rating logs 0-10 ratings in one tap and graphs them separately from ABC counts', async () => {
    await mount();
    await click(findButton(b => b.textContent.includes('Quick daily rating')));
    const panel = host.querySelector('[data-bl-dbr-panel]');
    expect(panel).toBeTruthy();
    const slider = panel.querySelector('#bl-dbr-slider');
    expect(slider.getAttribute('aria-valuetext')).toBe(`${slider.value} / 10`);

    // Tap rating 3 and save
    const tap3 = [...panel.querySelectorAll('[aria-label="Choose a rating from 0 to 10"] button')].find(b => b.textContent.trim() === '3');
    await click(tap3);
    expect(panel.querySelector('[data-bl-dbr-value]').textContent).toContain('3 / 10');
    expect(slider.value).toBe('3');
    expect(slider.getAttribute('aria-valuetext')).toBe('3 / 10');
    await click(findButton(b => b.textContent.trim() === 'Save rating'));
    expect(panel.textContent).toContain('Saved rating 3/10');
    expect(panel.querySelector('[data-bl-dbr-chart] svg')).toBeTruthy();
    expect(panel.querySelector('[data-bl-dbr-chart] table').textContent).toContain('3/10');
  });

  it('Item 7: Structured FBA Interview captures staff/family/student perspectives offline and syncs to Unified BIP', async () => {
    await mount();
    await click(findButton(b => b.textContent.includes('Open FBA guide')));
    await click(findButton(b => b.textContent.includes('Indirect Assessment & Interviews')));
    await click(findButton(b => b.textContent.includes('Open Structured FBA Interview')));

    const panel = host.querySelector('[data-bl-fba-interview]');
    expect(panel).toBeTruthy();

    // Switch to Family Interview tab
    await click(findButton(b => b.textContent.trim() === 'Family Interview'));
    await setField(host.querySelector('#bl-iv-settingEvents'), 'Late bedtime on Mondays');
    await setField(host.querySelector('#bl-iv-triggers'), 'Timed math worksheets');
    await setField(host.querySelector('#bl-iv-whatHelps'), '2-minute visual timer and headphones');
    await click(findButton(b => b.textContent.trim() === 'Save interview'));
    expect(panel.textContent).toContain('Saved Family Interview');
    expect(panel.querySelectorAll('[data-bl-saved-interview]').length).toBe(1);

    // Sync findings directly into Unified BIP
    await click(findButton(b => b.textContent.includes('Sync summary to Unified BIP')));
    expect(panel.textContent).toContain('Synced interview findings into the Unified BIP Document');
    await click(findButton(b => b.textContent.includes('Open Unified BIP Document')));
    expect(host.querySelector('#bl-bip-setting').value).toContain('Late bedtime on Mondays');
  });

  it('keeps all 4 deployment mirrors byte-identical for behavior_lens_workspace_module.js and behavior_lens_module.js', () => {
    for (const file of ['behavior_lens_workspace_module.js', 'behavior_lens_module.js']) {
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
