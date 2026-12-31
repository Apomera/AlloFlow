import { describe, it, expect, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const ROOT = process.cwd();
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const reader = createRequire(import.meta.url)('../packets_results_reader.js');

function storyTrailJson(overrides = {}) {
  return JSON.stringify({
    kind: 'alloflow-take-home-result',
    schemaVersion: 3,
    player: 'alloflow-story-trail/1',
    packet: { id: 'story-trail-phonics-1101', version: 'seed-1101', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
    lessonId: 'story-trail-phonics-1101',
    revision: 'seed-1101',
    lessonTitle: 'Digraphs (sh, ch, th)',
    learner: 'RiverFox',
    startedAt: '2026-12-30T10:00:00.000Z',
    finishedAt: '2026-12-30T10:03:00.000Z',
    durationMs: 180000,
    sessionId: 'st-wave11-1',
    ...overrides,
  });
}

function mountResultsPage() {
  const dom = new JSDOM(read('packets-results.html'), {
    url: 'http://127.0.0.1/packets-results.html',
    runScripts: 'outside-only',
  });
  const { window } = dom;
  window.URL.createObjectURL = () => 'blob:mock';
  window.URL.revokeObjectURL = () => {};
  window.eval(read('packets-page.js'));
  window.eval(read('packets_handoff.js'));
  window.eval(read('packets_station_bilingual.js'));
  window.eval(read('packets_results_reader.js'));
  window.eval(read('packets_math_instruction.js'));
  window.eval(read('packets_results_math_ui.js'));
  window.eval(read('packets_followup.js'));
  window.eval(read('packets_studio_helpers.js'));
  window.eval(read('packets_at_report.js'));
  window.eval(read('packets_iep_family.js'));
  window.eval(read('packets_plaafp.js'));
  window.eval(read('packets-results.js'));
  window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
  return { dom, window, doc: window.document };
}

function mountTeacherPage() {
  const dom = new JSDOM(read('packets-story-trail.html'), {
    url: 'http://127.0.0.1/packets-story-trail.html',
    runScripts: 'outside-only',
  });
  const { window } = dom;
  window.URL.createObjectURL = () => 'blob:mock';
  window.URL.revokeObjectURL = () => {};
  window.HTMLAnchorElement.prototype.click = function () {};
  window.eval(read('packets_mailbox_lite_turnin.js'));
  window.eval(read('packets_di_example_builder.js'));
  window.eval(read('packets_story_trail.js'));
  window.eval(read('qrcode.js'));
  window.eval(read('packets-story-trail.js'));
  window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
  return { dom, window, doc: window.document };
}

describe('Story Trail Wave 11 — Strengths-First Progress / IEP Note Drafts & Custom List Quick-Import Counter', () => {
  it('builds strengths-first zero-PII progress/IEP observation note drafts across subjects and handles empty sessions', async () => {
    const rPhonics = await reader.read(storyTrailJson({
      learner: 'PrivateChildOne',
      sessionId: 'st-iep-1',
      trailMeta: { step: 3, udl: { readAloud: true, slowAudio: true } },
      items: [
        { n: 1, itemId: 'p1', activity: 'blending', word: 'ship', target: 'ship', responses: ['ship'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1800, supports: {}, scored: true },
        { n: 2, itemId: 'p2', activity: 'orthography', word: 'thin', target: 'thin', responses: ['fin'], attempts: 2, firstTry: false, correct: false, done: true, ms: 4200, supports: { hint: 1 }, scored: true },
      ],
    }), { name: 'phonics.json' });

    const rMath = await reader.read(storyTrailJson({
      learner: 'PrivateChildTwo',
      sessionId: 'st-iep-2',
      packet: { id: 'story-trail-math-1102', version: 'seed-1102', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
      lessonId: 'story-trail-math-1102',
      lessonTitle: 'Bridge to 10',
      trailMeta: { step: 6, cpaFade: true },
      items: [
        { n: 1, itemId: 'm1', activity: 'math_rehearsal', word: '8 + 5', target: '13', responses: ['13'], attempts: 1, firstTry: true, correct: true, done: true, ms: 2000, supports: {}, scored: true },
        { n: 2, itemId: 'm2', activity: 'math_rehearsal', word: '6 + 4', target: '10', responses: ['10'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1900, supports: {}, scored: true },
      ],
    }), { name: 'math.json' });

    const drafts = reader.buildProgressNoteDrafts([...rPhonics.sessions, ...rMath.sessions]);
    expect(drafts).toHaveLength(2);

    expect(drafts[0].subject).toBe('phonics');
    expect(drafts[0].independentPct).toBe(50);
    expect(drafts[0].text).toContain('The student completed 1 Phonics & Reading trail');
    expect(drafts[0].text).toContain('50% independent accuracy');
    expect(drafts[0].text).toContain('responded positively to visual/audio supports');
    expect(drafts[0].text).toContain('next-step practice on thin');
    expect(drafts[0].text).not.toContain('PrivateChildOne');

    expect(drafts[1].subject).toBe('math');
    expect(drafts[1].independentPct).toBe(100);
    expect(drafts[1].text).toContain('The student completed 1 Math trail');
    expect(drafts[1].text).toContain('100% independent accuracy');
    expect(drafts[1].text).toContain('visual-to-abstract CPA math fade');
    expect(drafts[1].text).not.toContain('PrivateChildTwo');
    expect(JSON.stringify(drafts)).not.toContain('PrivateChild');

    expect(reader.buildProgressNoteDrafts([])).toEqual([]);
  });

  it('renders Progress / IEP Note Drafts collapsible card in Results Reader and copies individual & all notes cleanly', async () => {
    const { doc, window } = mountResultsPage();
    const writeTextSpy = vi.fn(() => Promise.resolve());
    Object.defineProperty(window.navigator, 'clipboard', {
      value: { writeText: writeTextSpy },
      configurable: true,
    });

    const p1 = storyTrailJson({
      learner: 'CedarOwl',
      sessionId: 'st-ui-iep-1',
      trailMeta: { udl: { readAloud: true } },
      items: [
        { n: 1, itemId: 'i1', activity: 'blending', word: 'shell', target: 'shell', responses: ['shell'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1900, supports: {}, scored: true },
        { n: 2, itemId: 'i2', activity: 'orthography', word: 'chin', target: 'chin', responses: ['shin'], attempts: 2, firstTry: false, correct: false, done: true, ms: 3800, supports: { hint: 1 }, scored: true },
      ],
    });
    const p2 = storyTrailJson({
      learner: 'MapleFox',
      sessionId: 'st-ui-iep-2',
      items: [
        { n: 1, itemId: 'i3', activity: 'blending', word: 'shop', target: 'shop', responses: ['shop'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1700, supports: {}, scored: true },
      ],
    });

    const enc = new TextEncoder();
    const fileInput = doc.getElementById('files');
    Object.defineProperty(fileInput, 'files', {
      value: [
        { name: 'cedar.json', size: p1.length, _bytes: enc.encode(p1) },
        { name: 'maple.json', size: p2.length, _bytes: enc.encode(p2) },
      ],
      configurable: true,
    });
    fileInput.dispatchEvent(new window.Event('change'));
    await new Promise((r) => setTimeout(r, 120));
    const showBtn = doc.getElementById('show-results');
    if (showBtn && !showBtn.hidden) showBtn.click();
    await new Promise((r) => setTimeout(r, 40));

    const notesCard = doc.querySelector('[data-st-iep-notes="1"]');
    expect(notesCard).not.toBeNull();
    expect(notesCard.textContent).toContain('Progress / IEP Note Drafts');
    expect(notesCard.textContent).not.toContain('CedarOwl');
    expect(notesCard.textContent).not.toContain('MapleFox');

    const copyOne = notesCard.querySelector('[data-st-copy-iep-note="st-note-1"]');
    const copyAll = notesCard.querySelector('[data-st-copy-all-iep-notes="1"]');
    expect(copyOne).not.toBeNull();
    expect(copyAll).not.toBeNull();

    copyOne.click();
    await new Promise((r) => setTimeout(r, 20));
    expect(writeTextSpy).toHaveBeenCalledTimes(1);
    expect(writeTextSpy.mock.calls[0][0]).toContain('The student completed');
    expect(writeTextSpy.mock.calls[0][0]).not.toContain('CedarOwl');

    copyAll.click();
    await new Promise((r) => setTimeout(r, 20));
    expect(writeTextSpy).toHaveBeenCalledTimes(2);
    expect(writeTextSpy.mock.calls[1][0]).toContain('Explorer #1');
    expect(writeTextSpy.mock.calls[1][0]).toContain('Explorer #2');
    expect(notesCard.querySelector('[data-st-iep-notes-status="1"]').textContent).toContain('Copied all 2');
  });

  it('shows live custom list preview counter with valid item count and duplicate trimming in Teacher Setup', () => {
    const { doc, window } = mountTeacherPage();
    const preview = doc.querySelector('[data-st-import-preview="1"]');
    expect(preview).not.toBeNull();
    expect(preview.getAttribute('data-st-valid-count')).toBe('8');
    expect(preview.getAttribute('data-st-dupes-trimmed')).toBe('0');

    // Enter phonics list with duplicates
    const wordsEl = doc.getElementById('st-words');
    wordsEl.value = 'ship, chip, ship, chat, chip, shop';
    wordsEl.dispatchEvent(new window.Event('input'));
    expect(preview.getAttribute('data-st-valid-count')).toBe('4');
    expect(preview.getAttribute('data-st-dupes-trimmed')).toBe('2');
    expect(preview.textContent).toContain('4 valid');
    expect(preview.textContent).toContain('2 duplicates trimmed');

    // Switch to math with duplicate facts and one invalid token
    const subjEl = doc.getElementById('st-subject');
    subjEl.value = 'math';
    subjEl.dispatchEvent(new window.Event('change'));
    wordsEl.value = '6 + 4, 7 + 3, 6 + 4, notafact';
    wordsEl.dispatchEvent(new window.Event('input'));
    expect(preview.getAttribute('data-st-valid-count')).toBe('2');
    expect(preview.getAttribute('data-st-dupes-trimmed')).toBe('1');
    expect(preview.textContent).toContain('2 valid');
    expect(preview.textContent).toContain('1 duplicate trimmed');
  });
});
