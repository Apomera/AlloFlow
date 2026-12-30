import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, afterEach, describe, expect, it, vi } from 'vitest';
import { act, React, ReactDOMClient } from './helpers/games_live_harness.js';

let root, host;
const sort = {
  id: 'sort', type: 'concept-sort', title: 'Habitats',
  data: { categories: [{ id: 'a', label: 'Land' }, { id: 'b', label: 'Sea' }],
    items: [{ id: 'owl', content: 'Owl', categoryId: 'a' }, { id: 'seal', content: 'Seal', categoryId: 'b' }] },
};
const timeline = { id: 'order', type: 'timeline', data: { items: [{ id: 'a', event: 'Plant' }, { id: 'b', event: 'Harvest' }] } };
const missed = { itemText: 'Owl', placedCategoryLabel: 'Sea', correctCategoryLabel: 'Land' };
const checked = { resourceId: 'sort', completedAt: '2026-01-01T12:00:00Z', score: 15, correctPlacements: 1, totalItems: 2, incorrectPlacements: [missed] };
const fixed = {
  ...checked, completedAt: '2026-01-01T12:05:00Z', score: 20, firstCheck: { correct: 1, total: 2 },
  correctPlacements: 2, attempts: 2, isPerfect: false, placementReasons: { owl: 'Uses a tree <img src=x> & a nest.' },
};
const sequence = { resourceId: 'order', firstCheck: { correct: 0, total: 2, hintsUsed: 0, answerRevealed: false },
  eventsOrdered: 2, totalEvents: 2, hintsUsed: 0, sessionHintsUsed: 1, answerRevealed: true, attempts: 2,
  stepReasons: { b: 'Needs time <script>alert(0)</script> to grow.' } };

beforeAll(() => {
  window.AlloLanguageContext = React.createContext({ t: k => k });
  window.__alloT = k => k;
  window.AlloIcons = {};
  window.AlloModules = {};
  for (const name of ['view_concept_sort', 'view_timeline', 'teacher']) {
    new Function(readFileSync(resolve(process.cwd(), process.env.ALLO_REVIEW_DIR || '.', name + '_module.js'), 'utf8'))();
  }
});
afterEach(() => {
  if (root) act(() => root.unmount());
  if (host) host.remove();
  root = host = null;
  vi.restoreAllMocks();
});

function show(item, gameCompletions, history = [item]) {
  const Component = item.type === 'timeline' ? window.AlloModules.TimelineReviewCard : window.AlloModules.ConceptSortReviewCard;
  host = document.createElement('div');
  document.body.appendChild(host);
  root = ReactDOMClient.createRoot(host);
  act(() => root.render(React.createElement(Component, { item, studentName: 'Demo', studentId: 's', studentResponses: {}, gameCompletions, history })));
  return [...host.querySelectorAll('[data-organizer-check]')].map(row => row.textContent);
}

function download(item) {
  let blob;
  if (!window.URL.createObjectURL) window.URL.createObjectURL = () => '';
  vi.spyOn(window.URL, 'createObjectURL').mockImplementation(value => { blob = value; return 'blob:local'; });
  vi.spyOn(window.HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  const btn = host.querySelector('[data-testid="teacher-' + item.type + '-export-portfolio"]');
  act(() => btn.click());
  return new Promise((resolve, reject) => {
    const reader = new window.FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsText(blob);
  });
}

describe('Teacher review of learning activities', () => {
  it('orders both event streams and distinguishes corrections from later errors', () => {
    const rows = show(sort, {
      conceptSort: [fixed],
      conceptSortAttempt: [
        { ...checked, completedAt: '2026-01-01T12:15:00Z', incorrectPlacements: [{ itemText: 'Seal' }] }, checked,
        { ...checked, resourceId: 'unrelated' }, { ...checked, resourceId: undefined }, null,
      ],
    });
    expect(rows).toHaveLength(3);
    expect(rows[0]).toContain('Misplaced: Owl');
    expect(rows[1]).toMatch(/first check 1\/2.*final check 2\/2/i);
    expect(rows[1]).toMatch(/corrected.*Owl.*Sea.*Land/i);
    expect(rows[1]).not.toContain('Misplaced');
    expect(rows[2]).toContain('Misplaced: Seal');
  });

  it('shows hints, example use and the exact note even if the scored round followed a reset', () => {
    const rows = show(timeline, { timeline: [sequence, { ...sequence, resourceId: 'other' }] });
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatch(/first check 0\/2.*final check 2\/2/i);
    expect(rows[0]).toMatch(/hint moves.*1/i);
    expect(rows[0]).toMatch(/example/i);
    expect(rows[0]).toContain('Harvest');
    expect(rows[0]).toContain('Needs time');
    expect(host.querySelector('script')).toBeNull();
  });

  it('does not assign unlinked evidence to both imported copies', () => {
    const first = { ...sort, _artifactInstanceId: 'first' };
    const second = { ...sort, _artifactInstanceId: 'second' };
    const rows = show(first, { conceptSort: [
      { ...fixed, resourceInstanceId: 'first' },
      { ...fixed, resourceInstanceId: 'second' }, fixed,
    ] }, [first, second]);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toContain('Owl');
  });

  it('does not infer perfect performance from a legacy score or corrupt counts', () => {
    show(sort, { conceptSort: [{ resourceId: 'sort', score: 5, firstCheck: { correct: 9, total: 3 } }] });
    expect(host.textContent).not.toMatch(/All placements accurate|9\/3|first try|perfect/i);
    expect(host.textContent).toContain('5');
  });

  for (const item of [sort, timeline]) {
    for (const lazy of [false, true]) {
      it('exports safe review evidence for ' + item.type + (lazy ? ' before the activity is loaded' : ''), async () => {
        const key = item.type === 'timeline' ? 'TimelineView' : 'ConceptSortView';
        const original = window.AlloModules[key];
        try {
          if (lazy) delete window.AlloModules[key];
          show(item, { timeline: [sequence], conceptSort: [fixed] });
          const html = await download(item);
          const doc = new DOMParser().parseFromString(html, 'text/html');
          expect(doc.body.textContent).toMatch(/First check.*Final check/i);
          expect(doc.body.textContent).toContain(item.type === 'timeline' ? sequence.stepReasons.b : fixed.placementReasons.owl);
          expect(doc.querySelector('script, img')).toBeNull();
          expect(html).toContain("default-src 'none'");
        } finally { window.AlloModules[key] = original; }
      });
    }
  }

  it('keeps teacher progress and corrections out of learner portfolios', () => {
    const data = { teacherProgress: { heading: 'Teacher-only', rows: ['PRIVATE EXAMPLE'] }, attempts: [fixed] };
    for (const html of [
      window.AlloModules.TimelineView.helpers.timelineBuildPortfolioHtml({ ...data, items: timeline.data.items }),
      window.AlloModules.ConceptSortView.helpers.conceptSortBuildPortfolioHtml({ ...data, data: sort.data }),
    ]) expect(html).not.toMatch(/PRIVATE EXAMPLE|Teacher-only|Recorded Sort Attempts|Uses a tree/);
  });
});
