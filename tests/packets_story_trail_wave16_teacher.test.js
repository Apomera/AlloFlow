import { describe, it, expect } from 'vitest';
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
    packet: { id: 'story-trail-phonics-1601', version: 'seed-1601', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
    lessonId: 'story-trail-phonics-1601',
    revision: 'seed-1601',
    lessonTitle: 'Digraphs (sh, ch, th)',
    learner: 'RiverFox',
    startedAt: '2026-12-28T10:00:00.000Z',
    finishedAt: '2026-12-28T10:03:00.000Z',
    durationMs: 180000,
    sessionId: 'st-wave16-1',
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
  const downloads = [];
  window.URL.createObjectURL = (blob) => {
    downloads._lastBlob = blob;
    return 'blob:mock-' + downloads.length;
  };
  window.URL.revokeObjectURL = () => {};
  window.HTMLAnchorElement.prototype.click = function () {
    downloads.push({ filename: this.download, href: this.href, blob: downloads._lastBlob });
  };
  window.eval(read('packets_mailbox_lite_turnin.js'));
  window.eval(read('packets_di_example_builder.js'));
  window.eval(read('packets_story_trail.js'));
  window.eval(read('qrcode.js'));
  window.eval(read('packets-story-trail.js'));
  window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
  return { dom, window, doc: window.document, downloads };
}

describe('Story Trail Wave 16 — Results Reader Session Filter & Cut-and-Fold Classroom Flashcards', () => {
  it('filters Story Trail sessions by subject, companion, and date window without mutating input', async () => {
    const nowMs = Date.parse('2026-12-30T12:00:00.000Z');
    const r1 = await reader.read(storyTrailJson({
      learner: 'StudentA',
      sessionId: 'st-f-1',
      finishedAt: '2026-12-28T10:00:00.000Z',
      startedAt: '2026-12-28T09:57:00.000Z',
      trailMeta: { companion: 'pip' },
      items: [
        { n: 1, itemId: 'p1', activity: 'blending', word: 'ship', target: 'ship', responses: ['ship'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1600, supports: {}, scored: true },
      ],
    }), { name: 'f1.json' });

    const r2 = await reader.read(storyTrailJson({
      learner: 'StudentB',
      sessionId: 'st-f-2',
      packet: { id: 'story-trail-math-1602', version: 'seed-1602', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
      lessonId: 'story-trail-math-1602',
      lessonTitle: 'Bridge to 10',
      finishedAt: '2026-12-15T10:00:00.000Z',
      startedAt: '2026-12-15T09:57:00.000Z',
      trailMeta: { companion: 'bram' },
      items: [
        { n: 1, itemId: 'm1', activity: 'math_rehearsal', word: '8 + 5', target: '13', responses: ['13'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1900, supports: {}, scored: true },
      ],
    }), { name: 'f2.json' });

    const r3 = await reader.read(storyTrailJson({
      learner: 'StudentC',
      sessionId: 'st-f-3',
      packet: { id: 'story-trail-vocab-1603', version: 'seed-1603', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
      lessonId: 'story-trail-vocab-1603',
      lessonTitle: 'Science Vocab',
      finishedAt: '2026-11-01T10:00:00.000Z',
      startedAt: '2026-11-01T09:57:00.000Z',
      trailMeta: { visitor: 'mina' },
      items: [
        { n: 1, itemId: 'v1', activity: 'vocab_meaning', word: 'habitat', target: 'home', responses: ['home'], attempts: 1, firstTry: true, correct: true, done: true, ms: 2100, supports: {}, scored: true },
      ],
    }), { name: 'f3.json' });

    const all = [...r1.sessions, ...r2.sessions, ...r3.sessions];
    const snapshotIds = all.map((s) => s.sessionId);

    expect(reader.filterStoryTrailSessions(all, { subject: 'math' }).map((s) => s.sessionId)).toEqual(['st-f-2']);
    expect(reader.filterStoryTrailSessions(all, { companion: 'mina' }).map((s) => s.sessionId)).toEqual(['st-f-3']);
    expect(reader.filterStoryTrailSessions(all, { days: 7, nowMs }).map((s) => s.sessionId)).toEqual(['st-f-1']);
    expect(reader.filterStoryTrailSessions(all, { days: 30, nowMs }).map((s) => s.sessionId)).toEqual(['st-f-1', 'st-f-2']);
    expect(reader.filterStoryTrailSessions(all, { subject: 'math', companion: 'bram', days: 30, nowMs }).map((s) => s.sessionId)).toEqual(['st-f-2']);
    expect(reader.filterStoryTrailSessions(all, { subject: 'vocab', companion: 'pip' })).toEqual([]);
    // Non-mutation guarantee
    expect(all.map((s) => s.sessionId)).toEqual(snapshotIds);
  });

  it('wires interactive Story Trail session filter bar in Results Reader and resets cleanly', async () => {
    const { doc, window } = mountResultsPage();
    const p1 = storyTrailJson({
      learner: 'CedarOwl',
      sessionId: 'st-ui-flt-1',
      trailMeta: { companion: 'pip' },
      items: [
        { n: 1, itemId: 'i1', activity: 'blending', word: 'shell', target: 'shell', responses: ['sell'], attempts: 2, firstTry: false, correct: false, done: true, ms: 3400, supports: {}, scored: true },
      ],
    });
    const p2 = storyTrailJson({
      learner: 'MapleFox',
      sessionId: 'st-ui-flt-2',
      packet: { id: 'story-trail-math-1604', version: 'seed-1604', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
      lessonId: 'story-trail-math-1604',
      lessonTitle: 'Bridge to 10',
      trailMeta: { companion: 'bram' },
      items: [
        { n: 1, itemId: 'm1', activity: 'math_rehearsal', word: '8 + 5', target: '13', responses: ['13'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1900, supports: {}, scored: true },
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

    const bar = doc.querySelector('[data-st-results-filter="1"]');
    expect(bar).not.toBeNull();
    expect(doc.querySelector('[data-st-filter-count="1"]').textContent).toContain('Showing 2 of 2');

    // Filter to math -> shows 1 of 2 sessions and only '8 + 5'
    const subjSel = doc.querySelector('[data-st-filter-subject="1"]');
    subjSel.value = 'math';
    subjSel.dispatchEvent(new window.Event('change'));
    expect(doc.querySelector('[data-st-filter-count="1"]').textContent).toContain('Showing 1 of 2');
    expect(doc.querySelector('[data-st-mastery-matrix="1"]').textContent).toContain('8 + 5');
    expect(doc.querySelector('[data-st-mastery-matrix="1"]').textContent).not.toContain('shell');

    // Filter companion to 'cora' -> 0 matches with helpful empty message + Reset button enabled
    const compSel = doc.querySelector('[data-st-filter-companion="1"]');
    compSel.value = 'cora';
    compSel.dispatchEvent(new window.Event('change'));
    expect(doc.querySelector('[data-st-filter-count="1"]').textContent).toContain('Showing 0 of 2');

    const resetBtn = doc.querySelector('[data-st-filter-reset="1"]');
    expect(resetBtn.disabled).toBe(false);
    resetBtn.click();
    expect(doc.querySelector('[data-st-filter-count="1"]').textContent).toContain('Showing 2 of 2');
    expect(doc.querySelector('[data-st-mastery-matrix="1"]').textContent).toContain('shell');
    expect(doc.querySelector('[data-st-mastery-matrix="1"]').textContent).toContain('8 + 5');
  });

  it('wires Print Flashcards (.html) in Teacher Setup and generates strict-CSP cut-and-fold flashcards', async () => {
    const { doc, window, downloads } = mountTeacherPage();
    expect(typeof window.__stBuildPrintableFlashcardsHtml).toBe('function');

    doc.getElementById('st-title').value = 'Classroom Cards <img src=x onerror=alert(1)>';
    doc.getElementById('st-learner').value = 'PrivateCodeName77';
    doc.getElementById('st-words').value = 'sunset, rabbit, ship, thin';

    const fcBtn = doc.querySelector('[data-st-print-flashcards="1"]');
    expect(fcBtn).not.toBeNull();
    expect(fcBtn.textContent).toContain('Print Flashcards (.html)');
    fcBtn.click();

    expect(downloads).toHaveLength(1);
    expect(downloads[0].filename).toMatch(/^Packets-story-trail-flashcards-.*\.html$/);
    const fcHtml = await downloads[0].blob.text();
    expect(fcHtml).toContain("default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'");
    expect(fcHtml).toContain('name="referrer" content="no-referrer"');
    expect(fcHtml).not.toMatch(/<script\b/i);
    expect(fcHtml).not.toMatch(/<[^>]*\son[a-z]+\s*=/i);
    expect(fcHtml).toContain('Classroom Cards &lt;img src=x onerror=alert(1)&gt;');
    expect(fcHtml).toContain('data-st-flashcard="1"');
    expect(fcHtml).toContain('data-st-flashcard="4"');
    expect(fcHtml).toContain('sunset');
    expect(fcHtml).toContain('fold here');
    expect(fcHtml).toContain('border:2px dashed');
    expect(fcHtml).not.toContain('PrivateCodeName77');
  });
});
