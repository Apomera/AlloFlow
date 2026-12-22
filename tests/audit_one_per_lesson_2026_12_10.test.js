// Lesson Audit: reviewers see the whole lesson, the rating stays steady, a check that did not run is
// shown, and a re-run replaces the lesson's earlier audit, which can be brought back (2026-12-10).
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { indexOfOrThrow, sliceBetween } from './helpers/anchored_slice.js';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const read = (file) => readFileSync(resolve(process.cwd(), file), 'utf8');
const dispatcher = read('generate_dispatcher_source.jsx');
const h = new Function(dispatcher.slice(0, indexOfOrThrow(dispatcher, 'const handleGenerate')) + `
  return { replaceLessonAudit, isSameLessonAudit, shareAuditBudget, buildAuditPriorNotes, normalizeStandardsDimension };`)();

const audit = (id, ids, extra = {}) => ({ id, type: 'alignment-report', data: { comprehensive: { auditScope: { includedArtifactIds: ids }, ...extra } } });
const res = (id, unitId, type = 'quiz') => ({ id, type, unitId, data: {} });

describe('one audit per lesson', () => {
  const before = [res('a'), res('b'), audit('A', ['a', 'b']), res('c')];

  it('replaces the lesson\'s audit and keeps it, whole, inside the new one', () => {
    const old = before[2];
    old.auditChanges = { runId: 'r1', changes: [{ id: 'r1:a' }] };
    old.data.comprehensive.alignmentMapGraph = { nodes: ['edited'] };
    const next = h.replaceLessonAudit(before, audit('B', ['a', 'b', 'c']));
    expect(next.map((i) => i.id)).toEqual(['a', 'b', 'c', 'B']);
    expect(next[3].auditTrail).toEqual([old]);
    expect(next[3].auditTrail[0].data.comprehensive.alignmentMapGraph.nodes).toEqual(['edited']);
    expect(before).toHaveLength(4);
  });

  it('never touches an audit of another lesson, or one that does not say what it covered', () => {
    const list = [res('a', 'u1'), res('b', 'u2'), audit('A', ['a']), audit('B', ['b']), { id: 'old', type: 'alignment-report', data: { reports: [] } }];
    expect(h.replaceLessonAudit(list, audit('B2', ['b'])).map((i) => i.id)).toEqual(['a', 'b', 'A', 'old', 'B2']);
    // An audit of every unit at once is not the audit of one of them.
    expect(h.replaceLessonAudit(list, audit('all', ['a', 'b'])).map((i) => i.id)).toEqual(['a', 'b', 'A', 'B', 'old', 'all']);
    expect(h.replaceLessonAudit(list, audit('none', [])).map((i) => i.id)).toContain('A');
  });

  it('keeps three earlier audits at most, newest first', () => {
    let list = [res('a')];
    ['1', '2', '3', '4', '5'].forEach((id) => { list = h.replaceLessonAudit(list, audit(id, ['a'])); });
    expect(list.map((i) => i.id)).toEqual(['a', '5']);
    expect(list[1].auditTrail.map((i) => i.id)).toEqual(['4', '3', '2']);
    expect(list[1].auditTrail.some((i) => i.auditTrail)).toBe(false);
  });

  it('is what a finished audit does, and nothing else does it', () => {
    expect(dispatcher).toContain("type === 'alignment-report' ? replaceLessonAudit(prev, newItem) : [...prev, newItem]");
    expect(dispatcher.split('replaceLessonAudit(').length).toBe(3);
  });
});

describe('what the reviewers see', () => {
  it('gives room a short resource does not need to the long ones, and never starves one', () => {
    expect(h.shareAuditBudget([100, 5000, 5000], [1, 1, 1], 6100)).toEqual([100, 3000, 3000]);
    expect(h.shareAuditBudget([10, 20], [1, 1], 1000)).toEqual([10, 20]);
    const shares = h.shareAuditBudget(Array(19).fill(9000), Array(19).fill(1), 24000);
    expect(Math.min(...shares)).toBeGreaterThan(1000);
    expect(shares.reduce((a, b) => a + b)).toBeLessThanOrEqual(24000);
  });

  it('no reviewer reads only the start of the lesson', () => {
    expect(dispatcher).not.toMatch(/comprehensiveContext \|\| ''\)\.slice\(0, 3000\)/);
    expect(dispatcher).not.toContain('artifact(s) omitted to fit audit window');
    expect(dispatcher.match(/auditExcerpts/g).length).toBeGreaterThanOrEqual(6);
  });

  it('reviewers may say there is nothing to fix', () => {
    expect(sliceBetween(dispatcher, 'const vocabTask =', 'await Promise.all([vocabTask')).not.toMatch(/array of [1-9]-\d/);
  });
});

describe('standards reports', () => {
  const report = (standard, status) => ({ standard, analysis: { textAlignment: { status }, activityAlignment: { status }, assessmentAlignment: { status } } });
  const status = (out) => out.reports.map((r) => r.status);

  it('go with the standard they name, whatever the order', () => {
    expect(status(h.normalizeStandardsDimension([report('RI.5.10', 'Not Aligned'), report('RI.5.1', 'Aligned')], ['RI.5.1', 'RI.5.10']))).toEqual(['Aligned', 'Not Aligned']);
    expect(status(h.normalizeStandardsDimension([report('rl.5.2', 'Aligned')], ['RI.5.1', 'RL.5.2: Find the theme']))).toEqual(['Not evaluated', 'Aligned']);
    expect(status(h.normalizeStandardsDimension([report('RI.5.10', 'Aligned')], ['RI.5.1', 'RI.5.10']))).toEqual(['Not evaluated', 'Aligned']);
  });

  it('fall back to their place when the name does not match', () => {
    expect(status(h.normalizeStandardsDimension([report('the first one', 'Aligned')], ['RI.5.1']))).toEqual(['Aligned']);
  });
});

describe('the last audit\'s verdict', () => {
  const last = audit('A', ['a', 'b'], {
    auditMetadata: { gradeLevel: '5th Grade' },
    auditScope: { includedArtifactIds: ['a', 'b'], artifactFingerprints: { a: '1', b: '2' }, includedArtifacts: [{ id: 'b', title: 'Old Quiz' }] },
    engagement: { status: 'Partially Aligned', reviewedStatus: 'Partially Aligned', llmReview: { status: 'Partially Aligned', narrative: 'Only one format.' } },
    accuracy: { status: 'Aligned', reviewFailed: true },
    udl: { status: 'Compute failed', computeFailed: true },
  });

  it('is shown to the reviewer, with what changed since', () => {
    const note = h.buildAuditPriorNotes(last, '5th Grade', { a: '9', c: '3' }, { a: 'Reading', c: 'Timeline' })('engagement');
    expect(note).toContain('"Partially Aligned"');
    expect(note).toContain('Only one format.');
    expect(note).toContain('changed: "Reading"');
    expect(note).toContain('added: "Timeline"');
    expect(note).toContain('taken out: "Old Quiz"');
    expect(h.buildAuditPriorNotes(last, '5th Grade', { a: '1', b: '2' }, {})('engagement')).toContain('No resource has changed');
  });

  it('is left out when there was none, or it was for another grade', () => {
    const notes = h.buildAuditPriorNotes(last, '5th Grade', {}, {});
    expect(notes('accuracy')).toBe('');
    expect(notes('udl')).toBe('');
    expect(notes('vocabulary')).toBe('');
    expect(h.buildAuditPriorNotes(last, '8th Grade', {}, {})('engagement')).toBe('');
    expect(h.buildAuditPriorNotes(null, '5th Grade', {}, {})('engagement')).toBe('');
  });
});

describe('fixes after the audit was replaced', () => {
  let api;
  beforeAll(() => {
    const React = createRequire(resolve(process.cwd(), 'desktop/web-app/package.json'))('react');
    window.React = React;
    new Function(read('audit_remediator_module.js'))();
    api = window.AlloModules.AuditRemediator._internals;
  });
  const fixed = () => {
    let list = [{ id: 'q', type: 'quiz', title: 'Quiz', data: { v: 'new' } }, audit('A', ['q'])];
    list = api.recordChange(list, 'A', 'run1', { kind: 'changed', itemId: 'q', type: 'quiz', title: 'Quiz', before: { data: { v: 'old' } } });
    list = h.replaceLessonAudit(list, audit('B', ['q']));
    return list.map((i) => (i.id === 'B' ? { ...i, auditTrail: i.auditTrail.map((a) => ({ ...a, auditChanges: { ...a.auditChanges, afterAuditId: 'B' } })) } : i));
  };

  it('are still listed, and can be undone one at a time without changing audits', () => {
    const list = fixed();
    const [run] = api.changeRuns(list);
    expect(run).toMatchObject({ runId: 'run1', auditId: 'A', afterAuditId: 'B' });
    const undone = api.flipChange(list, 'A', 'run1:q');
    expect(undone.find((i) => i.id === 'q').data).toEqual({ v: 'old' });
    expect(undone.map((i) => i.id)).toEqual(['q', 'B']);
    expect(api.changeRuns(undone)[0].changes[0].undone).toBe(true);
  });

  it('undoing all of them brings the earlier audit back, and redoing returns the newer one', () => {
    const undone = api.flipRun(fixed(), 'A', 'run1', true);
    expect(undone.map((i) => i.id)).toEqual(['q', 'A']);
    expect(undone[0].data).toEqual({ v: 'old' });
    expect(undone[1].auditTrail.map((a) => a.id)).toEqual(['B']);
    const redone = api.flipRun(undone, 'A', 'run1', false);
    expect(redone.map((i) => i.id)).toEqual(['q', 'B']);
    expect(redone[0].data).toEqual({ v: 'new' });
    expect(redone[1].auditTrail.map((a) => a.id)).toEqual(['A']);
  });
});

describe('the report', () => {
  const modules = resolve(process.cwd(), 'desktop/web-app/node_modules');
  const require = createRequire(import.meta.url);
  let React, createRoot, act, host, root, View;
  beforeAll(() => {
    React = require(resolve(modules, 'react'));
    ({ createRoot } = require(resolve(modules, 'react-dom/client')));
    ({ act } = require(resolve(modules, 'react-dom/test-utils')));
    global.React = window.React = React;
    global.IS_REACT_ACT_ENVIRONMENT = true;
    window.AlloIcons = {};
    new Function(read('view_alignment_report_module.js'))();
    View = window.AlloModules.AlignmentReportView;
  });
  afterEach(() => { if (root) act(() => root.unmount()); root = null; host?.remove(); });
  const scored = (id, score, at, areas = {}) => audit(id, ['a'], {
    auditMetadata: { generatedAt: at }, overall: { score, dimensionsEvaluated: 9, totalDimensions: 9, dimensionsApplicable: 9, label: 'x', dimensionScores: {}, blockingIssues: [], incompleteIssues: [] }, ...areas,
  });
  const show = (item, props = {}) => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    act(() => root.render(React.createElement(View, { t: (k) => k, generatedContent: item, history: [item], ...props })));
    return host;
  };
  const older = scored('A', 62, '2026-12-09T20:00:00Z', { engagement: { status: 'Partially Aligned' }, accuracy: { status: 'Aligned' } });
  const newer = scored('B', 78, '2026-12-10T20:00:00Z', { engagement: { status: 'Aligned' }, accuracy: { status: 'Partially Aligned' } });

  it('shows how the score changed, which areas moved, and offers the earlier audit', () => {
    let asked = null;
    const el = show({ ...newer, auditTrail: [older] }, { onSwitchAudit: (id) => { asked = id; } });
    const note = el.querySelector('[data-audit-change-note="earlier"]');
    expect(note.textContent).toContain('62 → 78');
    expect(note.textContent).toContain('Went up: Variety of activities');
    expect(note.textContent).toContain('Went down: Facts');
    act(() => note.querySelector('button').click());
    expect(asked).toBe('A');
  });

  it('says so when the earlier audit is the one on screen', () => {
    const el = show({ ...older, auditTrail: [newer] });
    expect(el.querySelector('[data-audit-change-note="newer"]').textContent).toMatch(/This is an earlier audit\..*scored 78/);
  });

  it('says nothing for a lesson audited once', () => {
    expect(show(newer).querySelector('[data-audit-change-note]')).toBeNull();
  });

  it('swapping loses neither audit', () => {
    const list = [res('a'), { ...newer, auditTrail: [older] }];
    const swapped = View.helpers.swapAudit(list, 'A');
    expect(swapped[1]).toMatchObject({ id: 'A', auditTrail: [{ id: 'B' }] });
    expect(View.helpers.swapAudit(swapped, 'B')).toEqual(list);
    expect(View.helpers.swapAudit(list, 'missing')).toEqual(list);
  });

  it('names the AI checks that did not run', () => {
    const el = show(scored('C', 100, '2026-12-10T20:00:00Z', { accuracy: { status: 'Aligned', reviewFailed: true }, vocabulary: { status: 'Aligned' } }));
    const notice = el.querySelector('[data-audit-failed-reviews]');
    expect(notice.textContent).toContain('1 AI check');
    expect(notice.textContent).toContain('Facts');
    expect(notice.textContent).not.toContain('Words to learn');
  });

  it('every reviewer that fails is marked', () => {
    for (const key of ['vocabulary', 'engagement', 'accessibility', 'accuracy', 'differentiation', 'cognitiveLoad']) expect(dispatcher).toContain("auditReviewFailed('" + key + "'");
  });

  it('all three shells can switch audits', () => {
    for (const file of ['AlloFlowANTI.txt', 'desktop/web-app/src/AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx']) expect(read(file).includes('onSwitchAudit: (auditId) =>')).toBe(true);
  });
});

describe('the rubric check in Writing Scaffolds', () => {
  it('does not present the AI as the grader', () => {
    const strings = JSON.parse(read('ui_strings.js'));
    expect(strings.scaffolds.auto_grader).toBe('AI Rubric Check');
    expect(strings.scaffolds.rubric_check_note).toMatch(/read the work yourself before you decide on a grade/);
    expect(read('view_sentence_frames_source.jsx')).toContain("label('scaffolds.rubric_check_note'");
  });
});
