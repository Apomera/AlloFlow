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
    targetBehaviors: [{ id: 'tb-1', label: 'Pushes worksheet away', measurement: 'count', active: true }],
    abcEntries: [
      { id: 'e1', timestamp: daysAgoIso(2, 9), occurredAt: daysAgoIso(2, 9), setting: 'Math block', antecedent: 'Independent worksheet given', behavior: 'Pushes worksheet away', consequence: 'Assignment delayed', function: 'Escape', intensity: 4 },
      { id: 'e2', timestamp: daysAgoIso(1, 10), occurredAt: daysAgoIso(1, 10), setting: 'Math block', antecedent: 'Independent worksheet given', behavior: 'Pushes worksheet away', consequence: 'Prompted break card', function: 'Escape', intensity: 4 }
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
        antecedentStrategies: ['Chunk worksheet into 3 items'],
        goals: [],
        reviewDate: '2026-12-20'
      },
      dbrRatings: [
        { id: 'dbr-1', occurredAt: daysAgoIso(1, 10), localDate: daysAgoIso(1, 10).slice(0, 10), periodLabel: 'Math', targetId: 'tb-1', targetLabel: 'Pushes worksheet away', rating: 6, dimension: 'target_behavior', phase: 'Intervention', notes: '' }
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
      dashboardData: [{ studentNickname: 'Brave Otter' }, { studentNickname: 'Clever Fox' }],
      callGemini: null,
      ...extra
    })
  )));
  await tick(40);
}

describe('BehaviorLens Waves 12–13 offline parsers, IEP goals, caseload, op-def rubric & learning static CSS', () => {
  it('parseNotesToAbcOffline + NaturalLanguageABC parse narrative & A/B/C notes offline without AI', async () => {
    const parser = window.AlloModules.BehaviorLensNotesParser;
    expect(parser).toBeTruthy();

    const parsed = parser.parseNotesToAbcOffline(
      'At 9:15 am during math class, when given independent worksheet, pushed paper off desk. Teacher offered a 2-minute break. Intensity 4/5.\n\nA: Transition to reading | B: Put head down | C: Peer laughed'
    );
    expect(parsed.length).toBe(2);
    expect(parsed[0].clock).toBe('09:15');
    expect(parsed[0].setting.toLowerCase()).toContain('math');
    expect(parsed[0].intensity).toBe(4);
    expect(parsed[0].function).toBe('escape');
    expect(parsed[1].antecedent).toContain('Transition to reading');
    expect(parsed[1].behavior).toContain('Put head down');
    expect(parsed[1].function).toBe('attention');

    await mount();
    await openToolViaQuickJump('Natural Language ABC');
    await setField(host.querySelector('textarea[aria-label="Raw behavior observation text"]'), 'At 10:20 am during math block, when asked to start quiz, tapped pencil loudly. Teacher paused work for a break. 3/5');
    await click(host.querySelector('[data-bl-nlabc-parse-offline]'));
    expect(host.textContent).toContain('Parsed Entries (1)');
    expect(host.textContent).toContain('ESCAPE');
    expect(host.textContent).toContain('Intensity: 3/5');
  });

  it('VoiceToABC parses a transcript offline when AI consent is off', async () => {
    await mount();
    await openToolViaQuickJump('Voice-to-ABC');

    await setField(host.querySelector('textarea[aria-label="Observation transcript"]'), 'A: Independent math prompt | B: Stood up and walked to bookshelf | C: Given 2-minute break');
    const parseBtn = host.querySelector('[data-bl-voice-parse-offline]');
    expect(parseBtn).toBeTruthy();
    await click(parseBtn);

    expect(host.textContent).toContain('Review 1 Parsed Entries');
    expect(host.textContent).toContain('Stood up and walked to bookshelf');
  });

  it('IEPGoalGenerator drafts compliant IEP goals offline and syncs them into Unified BIP', async () => {
    await mount();
    await openToolViaQuickJump('IEP Goal');

    const draftBtn = host.querySelector('[data-bl-iepgoals-draft-offline]');
    expect(draftBtn).toBeTruthy();
    await click(draftBtn);

    expect(host.textContent).toContain('Present Level of Performance');
    expect(host.textContent).toContain('Requests a 2-minute break card');
    expect(host.textContent).toContain('DBR mean 6/10');

    await click(host.querySelector('[data-bl-iepgoals-sync-bip]'));
    await tick(360);
    const saved = JSON.parse(localStorage.getItem('behaviorLens_workspace_otter') || '{}');
    expect((saved.toolState?.bipDocument?.goals || []).length).toBeGreaterThan(0);
  });

  it('CaseloadDashboard generates an Offline Brief and exposes Sort & CSV Export', async () => {
    await mount();
    await openToolViaQuickJump('Caseload Dashboard');

    const briefBtn = host.querySelector('[data-bl-caseload-offline-brief]');
    expect(briefBtn).toBeTruthy();
    await click(briefBtn);

    expect(host.textContent).toContain('CASELOAD SNAPSHOT');
    expect(host.textContent).toContain('Brave Otter');
    expect(host.querySelector('[data-bl-caseload-export-csv]')).toBeTruthy();
    expect(host.querySelector('select[aria-label="Sort caseload by"]')).toBeTruthy();
  });

  it('OperationalDefinitionBuilder displays live offline Stranger Test & Dead Mans Test rubric feedback', async () => {
    await mount();
    await openToolViaQuickJump('Operational Definition');

    const defBox = host.querySelector('#bl-definition-text');
    await setField(defBox, 'Student is angry and disrespectful and not working.');
    const warnRubric = host.querySelector('[data-bl-opdef-rubric]');
    expect(warnRubric).toBeTruthy();
    expect(warnRubric.textContent).toContain('Replace subjective wording');
    expect(warnRubric.textContent).toContain("Dead Man's Test");

    await setField(defBox, 'Pushes worksheet off desk with one or both hands and leaves assigned seat for more than 10 seconds.');
    const passRubric = host.querySelector('[data-bl-opdef-rubric]');
    expect(passRubric.textContent).toContain('Observable Definition Check: Ready');
  });

  it('EnvironmentAudit syncs low-scoring gaps to Unified BIP and DataSheetGenerator loads BIP target with accurate caption', async () => {
    await mount();
    await openToolViaQuickJump('Environment Audit');

    await click(findButton(b => b.getAttribute('aria-label') === 'Visual Schedule: 1 of 5'));
    const syncBtn = host.querySelector('[data-bl-audit-sync-bip]');
    expect(syncBtn).toBeTruthy();
    await click(syncBtn);
    await tick(360);
    const saved = JSON.parse(localStorage.getItem('behaviorLens_workspace_otter') || '{}');
    expect((saved.toolState?.bipDocument?.antecedentStrategies || []).join('\n')).toContain('Strengthen visual schedule');

    await openToolViaQuickJump('Data Sheet');
    expect(host.querySelector('table caption')?.textContent).toBe('Frequency Count data sheet');
    await click(host.querySelector('[data-bl-datasheet-load-target]'));
    expect(host.querySelector('input[aria-label="Behavior label"]')?.value).toBe('Pushes worksheet away');
  });

  it('has zero dynamic Tailwind class interpolations across both BehaviorLens modules', () => {
    const mainSrc = readFileSync(resolve('behavior_lens_module.js'), 'utf8');
    const learnSrc = readFileSync(resolve('behavior_lens_learning_module.js'), 'utf8');
    const dynPattern = /\b(?:bg|text|border|from|to|via|ring|fill|stroke)-\$\{[^}]+\}/g;
    expect(mainSrc.match(dynPattern) || []).toEqual([]);
    expect(learnSrc.match(dynPattern) || []).toEqual([]);
  });
});
