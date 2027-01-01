import { describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = file => readFileSync(file, 'utf8');
const methods = [
  'storyTrailReport', 'buildStoryTrailReteachDraft', 'buildStoryTrailSkillGroups',
  'buildStoryTrailMasteryMatrix', 'exportStoryTrailMatrixCsv', 'buildStoryTrailTrendSummary',
  'buildPrintableStoryTrailReportHtml', 'buildPrintableRotationPlanHtml', 'buildPrintableCertificateHtml',
  'buildProgressNoteDrafts', 'buildPrintableCaregiverNoteHtml', 'buildPrintableUdlSupportsLogHtml',
  'buildPrintableClassOverviewHtml', 'buildPrintableConferenceSheetHtml', 'filterStoryTrailSessions',
  'buildStoryTrailSummaryCsv', 'buildSkillGrowthComparison', 'buildReteachMiniLessonHtml',
  'buildExecutiveBriefHtml', 'buildPrintableProgressTrackerHtml', 'buildCohortTrendSheetHtml',
  'buildHomePracticeMenuHtml', 'buildRecommendedNextSteps'
];

function sample(index) {
  const word = 'shell';
  return JSON.stringify({
    kind: 'alloflow-take-home-result', schemaVersion: 3, player: 'alloflow-story-trail/1',
    packet: { id: 'story-trail-phonics-601', version: 'seed-601', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
    lessonId: 'story-trail-phonics-601', revision: 'seed-601', lessonTitle: 'Digraphs',
    learner: 'Example' + index, sessionId: 'example-story-session-' + index,
    startedAt: '2026-12-30T10:00:00.000Z', finishedAt: '2026-12-30T10:00:18.000Z', durationMs: 18000,
    items: [{ n: 1, itemId: 'item1', activity: 'blending', word, target: word,
      responses: index ? [word] : ['sell', word], attempts: index ? 1 : 2, firstTry: !!index,
      correct: true, done: true, ms: 2000, supports: {}, scored: true }]
  });
}

describe('Story Trail on the public Results Reader page', () => {
  it('ships the Story Trail reporting functions with the browser runtime', () => {
    const source = require('../packets_results_reader.js');
    const runtime = require('../packets_runtime/packets_results_reader.js');
    for (const key of methods) {
      expect(typeof runtime[key], key).toBe('function');
      expect(runtime[key].toString().replace(/\r/g, ''), key).toBe(source[key].toString().replace(/\r/g, ''));
    }
  });

  it('imports real File objects and navigates from the overview to filtered skills and exports', async () => {
    const { window: w } = new JSDOM(read('packets-results.html'), {
      url: 'https://example.test/packets-results.html', runScripts: 'outside-only'
    });
    const d = w.document, one = selector => d.querySelector(selector);
    const errors = [];
    w.addEventListener('error', event => errors.push(event.error?.stack || event.message));
    try {
      w.HTMLElement.prototype.scrollIntoView = () => {};
      w.URL.createObjectURL = () => 'blob:download';
      w.URL.revokeObjectURL = () => {};
      w.HTMLAnchorElement.prototype.click = () => {};
      expect(one('script[src="packets_runtime/packets_results_reader.js"]')).toBeTruthy();
      for (const script of d.querySelectorAll('script[src]')) w.eval(read(script.getAttribute('src')));
      d.dispatchEvent(new w.Event('DOMContentLoaded'));
      const files = [0, 1].map(i => new w.File([sample(i)], 'story' + i + '.json', { type: 'application/json' }));
      Object.defineProperty(one('#files'), 'files', { value: files });
      one('#files').dispatchEvent(new w.Event('change'));
      await vi.waitFor(() => expect(one('#state-results').hidden && one('#state-check').hidden).toBe(false), { timeout: 5000 });
      if (!one('#state-check').hidden) one('#show-results').click();
      await vi.waitFor(() => expect(one('#story-trail-reports-link')).toBeTruthy(), { timeout: 5000 });
      one('#story-trail-reports-link').click();
      expect(one('#view-group').dataset.groupTab).toBe('skills');
      expect(d.activeElement.id).toBe('group-st-skill-groups-heading');
      expect(one('[data-st-skill-groups]').hidden).toBe(false);
      expect(one('[data-st-filter-count]').textContent).toMatch(/2 of 2/);
      expect(one('details[data-st-action-group] [data-st-export-sessions-csv]')).toBeTruthy();
      const filter = '[data-st-filter-subject]';
      one(filter).value = 'math';
      one(filter).dispatchEvent(new w.Event('change'));
      expect(d.activeElement).toBe(one(filter));
      expect(one('[data-st-filter-count]').textContent).toMatch(/0 of 2/);
      expect(one('[data-st-skill-groups]').hidden).toBe(true);
      one('[data-st-filter-reset]').click();
      expect(one('[data-st-filter-count]').textContent).toMatch(/2 of 2/);
      expect(one('[data-st-skill-groups]').hidden).toBe(false);
      expect(errors, errors.join('\n')).toEqual([]);
    } finally {
      w.close();
    }
  }, 30000);
});
