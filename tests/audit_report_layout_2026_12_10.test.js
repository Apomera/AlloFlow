// The shorter Lesson Audit report (2026-12-10): the score and the first fixes on top, the nine
// checks folded underneath, everything else in folds at the bottom, and plain words throughout.
import { beforeAll, afterEach, describe, it, expect, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const require = createRequire(import.meta.url);
let React, createRoot, act, View, host, root;
beforeAll(() => {
  React = require(resolve('desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client')));
  act = React.act;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.React = React;
  new Function(readFileSync('view_alignment_report_module.js', 'utf8'))();
  View = window.AlloModules.AlignmentReportView;
});
afterEach(() => { if (root) act(() => root.unmount()); root = null; host?.remove(); vi.restoreAllMocks(); });

const audit = (extra = {}, overall = {}) => ({
  id: 'A', type: 'alignment-report', timestamp: '2026-12-10T20:00:00Z',
  data: { reports: [], comprehensive: {
    auditMetadata: { generatedAt: '2026-12-10T20:00:00Z' },
    auditScope: { includedArtifactIds: ['r1', 'q1'], includedArtifacts: [{ id: 'r1', title: 'The reading', type: 'simplified' }, { id: 'q1', title: 'The quiz', type: 'quiz' }], excludedArtifactCount: 3, warnings: ['The AI read the first half of The reading.'] },
    overall: { score: 80, status: 'Pass with notes', label: 'Pass with notes — minor improvements suggested', dimensionsEvaluated: 8, dimensionsApplicable: 8, totalDimensions: 9, dimensionScores: {}, perDimensionPercent: {}, blockingIssues: [], incompleteIssues: [], scoreBasis: 'Equal weighting across all applicable dimensions.', ...overall },
    standards: { status: 'Not applicable', notApplicable: true, reason: 'No standard was picked.' },
    vocabulary: { status: 'Aligned', recommendations: [], llmReview: { narrative: 'The words fit the grade. They are used in the reading.' }, notes: 'Deterministic heuristic.' },
    engagement: { status: 'Partially Aligned', distinctTypeCount: 4, totalArtifacts: 4, recommendations: ['Ask why, not only what.', 'Add a picture task.'], llmReview: { narrative: 'The quiz stays at recall.', formatGaps: ['Add a sorting task.'] } },
    accessibility: { status: 'Partially Aligned', totalImages: 2, recommendations: ['Describe two pictures.'] },
    udl: { status: 'Aligned', overallNarrative: 'Many ways in.', representation: { status: 'Aligned' }, engagement: { status: 'Aligned' }, actionExpression: { status: 'Aligned' } },
    accuracy: { status: 'Aligned', totalAnalyses: 1 },
    differentiation: { status: 'Aligned', flags: {} },
    cognitiveLoad: { status: 'Partially Aligned', recommendations: ['Cut ten minutes.'] },
    culturalResponsiveness: { status: 'Aligned', narrative: 'Names from several places.' },
    ...extra,
  } },
});
const show = (item, props = {}) => {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => root.render(React.createElement(View, { t: (k) => k, history: [], generatedContent: item, ...props })));
  return host;
};
// What a teacher reads before opening anything.
const atRest = (el) => {
  const copy = el.cloneNode(true);
  copy.querySelectorAll('details:not([open])').forEach((fold) => [...fold.children].forEach((child) => { if (child.tagName !== 'SUMMARY') child.remove(); }));
  return copy.textContent;
};

describe('the top of the report', () => {
  it('says what the score means in plain words', () => {
    const top = show(audit()).querySelector('[data-audit-top]');
    expect(top.querySelector('h2').textContent).toBe('Ready to teach, with small fixes');
    expect(top.textContent).toContain('8 of 8 checks done');
  });

  it.each([
    [{ status: 'Pass', score: 95 }, 'Ready to teach'],
    [{ status: 'Revise', blockingIssues: [{ dimension: 'Content accuracy', issue: 'Wrong date.' }] }, 'Fix these before teaching'],
    [{ status: 'Incomplete', score: null, provisionalScore: 80 }, 'Some checks are missing'],
    [{ score: null, provisionalScore: null, dimensionsEvaluated: 0 }, 'Not enough to check yet'],
  ])('reads %j as "%s"', (overall, expected) => {
    expect(show(audit({}, overall)).querySelector('[data-audit-top] h2').textContent).toBe(expected);
  });

  it('lists at most three fixes, one from each check before a second from any', () => {
    const list = [...show(audit()).querySelectorAll('[data-audit-fix-first] ol > li')];
    expect(list).toHaveLength(3);
    expect(list.map((li) => li.querySelector('a').textContent)).toEqual(['Variety of activities', 'Accessibility', 'Time and pacing']);
    expect(host.querySelector('[data-audit-fix-first]').textContent).toContain('more ideas in the checks below');
  });

  it('a check that must be fixed comes before one that could be better', () => {
    const el = show(audit({ accuracy: { status: 'Not Aligned', totalAnalyses: 1, recommendations: ['The date is wrong.'] } }));
    expect(el.querySelector('[data-audit-fix-first] li').textContent).toContain('The date is wrong.');
    expect(el.querySelector('[data-audit-check]').dataset.auditCheck).toBe('accuracy');
  });

  it('does not say a lesson needs fixing when no check does', () => {
    const good = { status: 'Aligned' };
    const el = show(audit({ engagement: good, accessibility: good, cognitiveLoad: good }, { score: 100, status: 'Pass' }), { onApplyFixes: () => {} });
    const card = el.querySelector('[data-audit-fix-first]');
    expect(card.querySelector('h2').textContent).toBe('Nothing to fix');
    expect(card.querySelector('ol')).toBeNull();
    expect(card.textContent).not.toContain('Fix these for me');
    expect(card.textContent).toContain('See suggestions');
  });

  it('keeps every action', () => {
    const asked = [];
    const item = audit();
    const changed = { id: 'q1', type: 'quiz', data: {}, auditChanges: { changes: [{ id: 'x' }] } };
    const el = show(item, { history: [item, changed], onApplyFixes: (v) => asked.push(v === 'changes' ? 'changes' : 'fix'), onGeneratePreCheck: () => asked.push('quiz') });
    const press = (text) => act(() => [...el.querySelectorAll('[data-audit-fix-first] button')].find((b) => b.textContent === text).click());
    press('Fix these for me'); press('What changed'); press('Make a pre-check quiz');
    expect(asked).toEqual(['fix', 'changes', 'quiz']);
    for (const hook of ['copy-summary', 'print-report', 'download-html']) expect(el.querySelector('[data-audit-share] [data-alignment-' + hook + ']')).not.toBeNull();
  });

  it('the share menu closes after a choice', async () => {
    const writeText = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    const el = show(audit());
    const menu = el.querySelector('[data-audit-share]');
    menu.open = true;
    await act(async () => { el.querySelector('[data-alignment-copy-summary]').click(); });
    expect(menu.open).toBe(false);
    const text = writeText.mock.calls[0][0];
    expect(text).toContain('Score: 80/100. Ready to teach, with small fixes');
    expect(text).toContain('Standards: Doesn’t apply');
    expect(text).not.toMatch(/Aligned|Dimension|Readiness/);
  });
});

describe('the checks', () => {
  it('are nine folded rows with a name, one sentence and a result', () => {
    const rows = [...show(audit()).querySelectorAll('[data-audit-check]')];
    expect(rows).toHaveLength(9);
    expect(rows.every((row) => !row.open)).toBe(true);
    const words = rows.find((row) => row.dataset.auditCheck === 'vocabulary').querySelector('summary');
    expect(words.querySelector('h3').textContent).toBe('Words to learn');
    expect(words.querySelector('.allo-audit-one').textContent).toBe('The words fit the grade.');
    expect(words.querySelector('.allo-audit-pill').textContent).toBe('Good');
  });

  it('open to what the reviewer said and what to do; the counts are in the last fold', () => {
    const el = show(audit());
    const row = el.querySelector('#audit-engagement');
    expect(row.textContent).toContain('The quiz stays at recall.');
    expect(row.textContent).toContain('Ask why, not only what.');
    expect(row.textContent).not.toContain('Distinct artifact types');
    const numbers = el.querySelector('[data-audit-fold="numbers"]');
    expect(numbers.querySelector('[data-audit-numbers="engagement"]').textContent).toContain('Distinct artifact types');
    expect(numbers.textContent).not.toContain('Ask why, not only what.');
  });

  it('a check with nothing to say still says so', () => {
    expect(show(audit()).querySelector('#audit-accuracy').textContent).toBe('Nothing to fix here.');
  });

  it('a saved value of the wrong type still renders', () => {
    const el = show(audit({ vocabulary: { status: { text: 'odd' } }, udl: 'odd', engagement: { status: 'Partially Aligned', recommendations: [{ fix: 'Add a task.' }] } }));
    expect(el.querySelectorAll('[data-audit-check]')).toHaveLength(9);
    expect(el.querySelector('[data-audit-check="vocabulary"]').dataset.auditResult).toBe('none');
    expect(el.textContent).not.toContain('[object Object]');
  });

  it('never claims to be a WCAG test', () => {
    expect(show(audit()).querySelector('[data-audit-check="accessibility"]').textContent).toContain('not a WCAG conformance assessment');
  });
});

describe('the rest', () => {
  it('says how much was checked, and when part of it was left out', () => {
    const fold = show(audit()).querySelector('[data-audit-fold="scope"]');
    expect(fold.querySelector('summary').textContent).toBe('What was checked: 2 resources · some parts were left out');
    expect(fold.textContent).toContain('The reading · The quiz');
    expect(fold.textContent).toContain('3 other resources were not part of this audit.');
  });

  it('uses no specialist words until something is opened', () => {
    const text = atRest(show(audit()));
    expect(text).not.toMatch(/ready to deploy|dimension|deterministic|heuristic|comprehensive|artifact|Aligned|truncated|Heuristic/i);
    expect(text.length).toBeLessThan(1500);
  });

  it('prints with every fold open, then closes them again', () => {
    const el = show(audit());
    act(() => { window.dispatchEvent(new Event('beforeprint')); });
    expect([...el.querySelectorAll('[data-audit-check], [data-audit-fold]')].every((fold) => fold.open)).toBe(true);
    expect(el.querySelector('[data-audit-share]').open).toBe(false);
    act(() => { window.dispatchEvent(new Event('afterprint')); });
    expect([...el.querySelectorAll('details')].some((fold) => fold.open)).toBe(false);
  });

  it('the fixes window names the checks the same way', () => {
    const strings = JSON.parse(readFileSync('ui_strings.js', 'utf8')).audit_report;
    const remediator = readFileSync('audit_remediator_module.js', 'utf8');
    for (const word of ['Good', 'Could be better', 'Fix before teaching']) expect(remediator).toContain(": '" + word + "'");
    for (const key of ['standards', 'vocabulary', 'engagement', 'accessibility', 'udl', 'accuracy', 'differentiation', 'cognitiveLoad', 'culturalResponsiveness']) {
      expect(remediator, key).toContain(key + ": '" + strings['dim_' + key] + "'");
    }
  });
});
