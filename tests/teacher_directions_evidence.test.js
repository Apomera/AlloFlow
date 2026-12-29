// Only self-reported fields belong to an uploaded directions checklist.
import { describe, it, beforeAll, afterEach, expect, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const modules = resolve(process.cwd(), 'desktop/web-app/node_modules');
const React = require(resolve(modules, 'react'));
const { createRoot } = require(resolve(modules, 'react-dom/client'));
const { act } = require(resolve(modules, 'react-dom/test-utils'));
let helpers, audit;
const mounts = [];

beforeAll(() => {
  globalThis.React = window.React = React;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloLanguageContext = React.createContext({ t: key => key });
  window.__alloT = key => key;
  window.AlloIcons = {};
  loadAlloModule('teacher_module.js');
  helpers = window.AlloModules.TeacherAdventureWritingInternals;
  audit = helpers.auditDirections;
});
afterEach(() => {
  while (mounts.length) mounts.pop()();
  vi.restoreAllMocks();
});

const assignment = (n = 1) => ({
  id: 'directions', type: 'directions', title: 'Compare amounts',
  data: {
    body: 'Compare two fractions using the same whole.',
    objectives: [
      { kind: 'choice', id: 'allo-board-access', boardGoal: true, required: n, refs: ['picture', 'text', 'cards'], label: 'Choose ' + n },
      { kind: 'manual', id: 'allo-board-response', boardGoal: true, label: 'Explain the comparison' },
      { kind: 'manual', id: 'reflect', label: 'Reflect with a partner' },
      { kind: 'visited', id: 'visited', label: 'Open the example', resourceRef: 'example' }
    ],
    choiceBoard: {
      enabled: true, rule: n === 1 ? 'one' : n === 3 ? 'all' : 'count',
      choices: [{ resourceRef: 'picture', label: 'Diagram' }, { resourceRef: 'text', label: 'Reading' }, { resourceRef: 'cards', label: 'Cards' }]
    }
  }
});
const student = (item, entry) => ({
  id: 'student-a', studentNickname: 'Reader A', timestamp: '2026-02-03T12:00:00Z',
  history: [item], responses: {}, directionChecklists: entry ? { [item.id]: entry } : {}
});
const entry = {
  choiceAccess: ['cards'], reportedChoices: ['picture', 'picture', 'unrelated'], paperChoices: ['text', 'picture'],
  manual: { reflect: true, visited: true, 'allo-board-response': true },
  boardResponse: { mode: 'written', answer: 'I compared equal strips.', shared: true }
};

describe('Teacher review of portable Lesson Directions', () => {
  it.each([['one', 1, 2], ['count', 2, 2], ['all', 3, 1]])('restores a saved %s choice board without precomputed goals in teacher review', (rule, required, reported) => {
    const source = readFileSync(resolve('AlloFlowANTI.txt'), 'utf8');
    const part = (a, b) => {
      const from = source.indexOf(a), to = source.indexOf(b, from + 1);
      if (from < 0 || to < 0) throw new Error('Missing host helper ' + a);
      return source.slice(from, to);
    };
    const host = new Function('window',
      part('function _alloNormalizeDirectionsData(', 'let globalAudioCtx') +
      part('function _alloDirectionChecklists(', 'let globalMuteEnabled') +
      part('// BEGIN ALLO_ARTIFACT_INSTANCE_IDENTITY', '// END ALLO_ARTIFACT_INSTANCE_IDENTITY') +
      '\nreturn { api: window.AlloArtifactIdentity, save: _alloDirectionChecklists };')({});
    const item = assignment(required);
    item.data.objectives = [];
    Object.assign(item.data.choiceBoard, { rule, requiredCount: required, explanation: 'How did you compare the two strips?' });
    if (rule === 'one') item.data = JSON.stringify(item.data);
    const resources = ['picture', 'text', 'cards'].map(id => ({ id, type: 'simplified' }));
    const history = [...resources, item];
    const snapshot = JSON.stringify(history);
    const directionChecklists = host.save(history, { directions: {
      choiceAccess: ['text'], paperChoices: ['picture'], boardResponse: entry.boardResponse
    } });
    expect(directionChecklists.directions).toEqual({
      reportedChoices: ['text'], paperChoices: ['picture'], boardResponse: entry.boardResponse
    });
    const previous = window.AlloArtifactIdentity;
    try {
      window.AlloArtifactIdentity = host.api;
      const result = audit(item, { history, directionChecklists });
      expect(result).toMatchObject({ totalGoals: 2, reportedGoals: reported, completionPct: null, doneGoals: null });
      expect(result.goals[0].detail).toContain('Paper self-check');
      expect(result.goals[1]).toMatchObject({ label: 'How did you compare the two strips?', answer: entry.boardResponse.answer });
      expect(audit(item, { history, directionChecklists: {} }).reportedGoals).toBe(0);
      expect(JSON.stringify(history)).toBe(snapshot);
    } finally {
      if (previous === undefined) delete window.AlloArtifactIdentity;
      else window.AlloArtifactIdentity = previous;
    }
  });

  it('shows the assignment without manufacturing any progress, including from flags on the assignment', () => {
    const item = assignment();
    item.data.objectives.forEach(goal => { goal.done = true; });
    item.data.completedGoals = ['reflect'];
    const result = audit(item);
    expect(result).toMatchObject({ totalGoals: 4, reportedGoals: 0, doneGoals: null, completionPct: null });
    expect(result.goals.every(goal => goal.done === null && !goal.reported)).toBe(true);
    expect(result.bodyText).toContain('same whole');
    expect(result.summary).toContain('Assignment only');
    const html = helpers.buildStudentMasterPortfolioHtml(student(item), {});
    expect(html).toContain('Reflect with a partner');
    expect(html).not.toContain('0/4 goals');
  });

  it.each([[1, true, '1/1'], [2, true, '2/2'], [3, false, '2/3']])('counts a grouped requirement once, with %s activities required', (n, complete, count) => {
    const item = assignment(n);
    const result = audit(item, student(item, entry));
    expect(result.completionPct).toBeNull();
    expect(result.goals[0].reported).toBe(complete);
    expect(result.goals[0].detail).toContain(count);
    expect(result.goals[0].detail).toContain('Paper self-check');
    expect(result.goals[0].detail).not.toMatch(/Cards|unrelated/);
    expect(result.goals[1]).toMatchObject({ reported: true, answer: 'I compared equal strips.' });
    expect(result.goals[2].reported).toBe(true);
    expect(result.goals[3].reported).toBe(false);
    expect(result.reportedGoals).toBe(complete ? 3 : 2);
  });

  it.each(['spoken', 'paper', 'visual'])('shows only the self-reported %s mode and ignores stray written text', mode => {
    const item = assignment();
    const data = student(item, { boardResponse: { mode, shared: true, answer: 'unshared' } });
    expect(audit(item, data).goals[1].reported).toBe(true);
    expect(JSON.stringify(audit(item, data))).not.toContain('unshared');
  });

  it('does not infer an explanation from a manual flag, a saved draft, unsupported method or blank', () => {
    const item = assignment();
    for (const boardResponse of [null, { mode: 'other', shared: true }, { mode: 'written', answer: '', shared: true },
      { mode: 'written', answer: 'unshared', shared: 'true' }, { mode: 'spoken', shared: false }]) {
      const data = student(item, { ...entry, boardResponse });
      expect(audit(item, data).goals[1].reported).toBe(false);
      expect(JSON.stringify(audit(item, data))).not.toContain('unshared');
    }
  });

  it('checks the learner and exact assignment owner and rejects ambiguous, malformed and inherited entries', () => {
    const item = assignment(), data = student(item, entry);
    expect(audit(assignment(), data).reportedGoals).toBe(0);
    expect(audit(item, { ...data, history: [item, assignment()] }).reportedGoals).toBe(0);
    expect(audit(item, { ...data, directionChecklists: Object.create(data.directionChecklists) }).reportedGoals).toBe(0);
    const scoped = { ...item, _learnerResponseId: 'directions::artifact:artifact-instance001', _artifactInstanceId: 'artifact-instance001' };
    const paired = { ...data, history: [item, scoped], directionChecklists: { [scoped._learnerResponseId]: entry } };
    expect(audit(item, paired).reportedGoals).toBe(0);
    expect(audit(scoped, paired).reportedGoals).toBe(3);
    scoped._learnerResponseId = 'directions::artifact:artifact-forged';
    expect(audit(scoped, paired).reportedGoals).toBe(0);
    const malformed = student(item, { reportedChoices: { picture: true }, manual: { reflect: 'true' }, choiceAccess: ['text'] });
    expect(audit(item, malformed).reportedGoals).toBe(0);
  });

  it('retains string directions, serialized modern data and the legacy checklist percentage', () => {
    const item = assignment();
    expect(audit({ ...item, data: 'Open the book.' }).bodyText).toBe('Open the book.');
    expect(audit({ ...item, data: JSON.stringify(item.data) }).totalGoals).toBe(4);
    expect(audit({ ...item, data: { goals: ['Read', 'Write'], completedGoals: [1] } })).toMatchObject({ doneGoals: 1, totalGoals: 2, completionPct: 50 });
  });

  it('renders a shared written response in Student Detail and exports only the safe checklist and report labels', () => {
    const item = assignment(2);
    item.data.objectives[3].label = 'Example <img src="bad" data-injected>';
    const data = student(item, { ...entry, teacherNote: 'Do not export', teacherScore: '99%' });
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    mounts.push(() => { act(() => root.unmount()); host.remove(); });
    const noop = () => {};
    act(() => root.render(React.createElement(window.AlloModules.TeacherDashboard, {
      dashboardData: [data], dashboardView: 'detail', selectedStudentId: data.id, setDashboardData: noop,
      onClose: noop, addToast: noop, generateResourceHTML: () => '', onOpenBehaviorLens: noop, callGemini: noop
    })));
    const card = host.querySelector('[data-testid="teacher-directions-review"]');
    const list = host.querySelector('[data-td-work-list]');
    const jump = host.querySelector('[data-td-jump-work]');
    const scroll = host.querySelector('[data-td-scroll]');
    expect(list.contains(card) && scroll.contains(list)).toBe(true);
    expect(list.className).not.toMatch(/overflow-y-auto/);
    expect(host.querySelector('[data-td-detail]').classList.contains('h-full')).toBe(false);
    expect(host.textContent).not.toContain('Assessment & Research Data');
    act(() => jump.click());
    expect(document.activeElement).toBe(list);
    const graded = host.querySelector('[data-td-detail] label input[type=checkbox]');
    expect(graded.hidden || graded.classList.contains('hidden')).toBe(false);
    expect(graded.getAttribute('aria-label') || graded.labels[0].textContent).toMatch(/mark[ _]graded|mark as graded/i);
    expect(card.textContent).toContain('3 of 4 goals self-reported');
    expect(card.textContent).toContain('I compared equal strips.');
    expect(host.textContent).not.toContain('Invalid Date');
    expect(card.textContent).not.toMatch(/Do not export|99%|Completed:/);
    expect(card.querySelector('[data-injected]')).toBeNull();
    let html;
    const BlobCtor = window.Blob;
    vi.spyOn(window, 'Blob').mockImplementation(function (parts, options) {
      html = parts.join('');
      return new BlobCtor(parts, options);
    });
    if (!URL.createObjectURL) URL.createObjectURL = () => 'blob:test';
    if (!URL.revokeObjectURL) URL.revokeObjectURL = noop;
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:test');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(noop);
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(noop);
    act(() => card.querySelector('[data-testid="teacher-directions-export-html"]').click());
    expect(html).toContain("default-src 'none'");
    expect(html).toContain('Paper self-check');
    expect(html).toContain('3 of 4 goals self-reported');
    expect(html).toContain('&lt;img');
    expect(html).not.toMatch(/Do not export|99%|I compared equal strips|<img|0\/4|Teacher Grade/);
  });
});
