import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';

const ROOT = process.cwd();
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

function storyTrailJson(overrides = {}) {
  return JSON.stringify({
    kind: 'alloflow-take-home-result',
    schemaVersion: 3,
    player: 'alloflow-story-trail/1',
    packet: { id: 'story-trail-phonics-2401', version: 'seed-2401', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
    lessonId: 'story-trail-phonics-2401',
    revision: 'seed-2401',
    lessonTitle: 'Digraphs (sh, ch, th)',
    learner: 'CedarOwl',
    startedAt: '2026-12-28T10:00:00.000Z',
    finishedAt: '2026-12-28T10:03:00.000Z',
    durationMs: 180000,
    sessionId: 'st-wave24-1',
    ...overrides,
  });
}

function mountResultsPage() {
  const dom = new JSDOM(read('packets-results.html'), {
    url: 'http://127.0.0.1/packets-results.html',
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
  return { dom, window, doc: window.document, downloads };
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

describe('Story Trail Wave 24 — Grouped Printable Toolbars in Results Reader & Teacher Setup', () => {
  it('organizes all 14 Results Reader print/export buttons into 3 clearly labeled visual groups and preserves Wave 16 filtering', async () => {
    const { doc, window, downloads } = mountResultsPage();
    const p1 = storyTrailJson({
      learner: 'CedarOwl',
      sessionId: 'st-w24-1',
      items: [
        { n: 1, itemId: 'i1', activity: 'blending', word: 'shell', target: 'shell', responses: ['sell'], attempts: 2, firstTry: false, correct: false, done: true, ms: 3000, supports: { hint: 1 }, scored: true },
      ],
    });
    const p2 = storyTrailJson({
      learner: 'MapleFox',
      sessionId: 'st-w24-2',
      packet: { id: 'story-trail-math-2402', version: 'seed-2402', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
      lessonId: 'story-trail-math-2402',
      lessonTitle: 'Bridge to 10',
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

    const toolbar = doc.querySelector('[data-st-results-toolbar-groups="1"]');
    expect(toolbar).not.toBeNull();

    const dataGrp = toolbar.querySelector('[data-st-action-group="data"]');
    const instrGrp = toolbar.querySelector('[data-st-action-group="instruction"]');
    const keepsakeGrp = toolbar.querySelector('[data-st-action-group="keepsakes"]');
    expect(dataGrp).not.toBeNull();
    expect(instrGrp).not.toBeNull();
    expect(keepsakeGrp).not.toBeNull();

    expect(dataGrp.querySelector('.st-action-group-title').textContent).toBe('Data & MTSS Reports');
    expect(instrGrp.querySelector('.st-action-group-title').textContent).toBe('Small-Group Instruction');
    expect(keepsakeGrp.querySelector('.st-action-group-title').textContent).toBe('Student & Family Keepsakes');

    // Verify all 7 Data & MTSS buttons
    const dataSelectors = [
      '[data-st-print-exec-brief="1"]',
      '[data-st-print-class-overview="1"]',
      '[data-st-print-trend-wall="1"]',
      '[data-st-print-udl-log="1"]',
      '[data-st-print-progress="1"]',
      '[data-st-export-matrix-csv="1"]',
      '[data-st-export-sessions-csv="1"]',
    ];
    dataSelectors.forEach((sel) => expect(dataGrp.querySelector(sel)).not.toBeNull());
    expect(dataGrp.querySelectorAll('button')).toHaveLength(7);

    // Verify all 3 Small-Group Instruction buttons
    const instrSelectors = [
      '[data-st-print-rotation="1"]',
      '[data-st-print-reteach-lesson="1"]',
      '[data-st-print-tracker="1"]',
    ];
    instrSelectors.forEach((sel) => expect(instrGrp.querySelector(sel)).not.toBeNull());
    expect(instrGrp.querySelectorAll('button')).toHaveLength(3);

    // Verify all 4 Student & Family Keepsakes buttons
    const keepsakeSelectors = [
      '[data-st-print-certificates="1"]',
      '[data-st-print-conference="1"]',
      '[data-st-print-caregiver="1"]',
      '[data-st-print-home-menu="1"]',
    ];
    keepsakeSelectors.forEach((sel) => expect(keepsakeGrp.querySelector(sel)).not.toBeNull());
    expect(keepsakeGrp.querySelectorAll('button')).toHaveLength(4);
    expect(toolbar.querySelectorAll('button')).toHaveLength(14);

    // Verify Wave 9 skill-groups card rotation button still exists too
    expect(doc.querySelector('[data-st-skill-groups="1"] [data-st-print-rotation="1"]')).not.toBeNull();

    // Filter to math and click grouped rotation button -> honors active Wave 16 filter
    const subjSel = doc.querySelector('[data-st-filter-subject="1"]');
    subjSel.value = 'math';
    subjSel.dispatchEvent(new window.Event('change'));

    const filteredToolbar = doc.querySelector('[data-st-results-toolbar-groups="1"]');
    filteredToolbar.querySelector('[data-st-action-group="instruction"] [data-st-print-rotation="1"]').click();
    expect(downloads).toHaveLength(1);
    expect(downloads[0].filename).toMatch(/^Packets-story-trail-rotation-plan-.*\.html$/);
    const rotHtml = await downloads[0].blob.text();
    expect(rotHtml).toContain('8 + 5');
    expect(rotHtml).not.toContain('shell');
  });

  it('organizes all 10 Teacher Setup printable buttons into 2 clearly labeled visual groups and keeps click handlers working', async () => {
    const { doc, downloads } = mountTeacherPage();
    doc.getElementById('st-words').value = 'sunset, rabbit, ship, thin';

    const groups = doc.querySelector('[data-st-setup-print-groups="1"]');
    expect(groups).not.toBeNull();

    const planningGrp = groups.querySelector('[data-st-setup-group="planning"]');
    const centersGrp = groups.querySelector('[data-st-setup-group="centers"]');
    expect(planningGrp).not.toBeNull();
    expect(centersGrp).not.toBeNull();

    expect(planningGrp.querySelector('.st-action-group-title').textContent).toBe('Planning & Desk Reference');
    expect(centersGrp.querySelector('.st-action-group-title').textContent).toBe('Centers & Take-Home Practice');

    // Verify all 4 Planning & Desk Reference buttons
    const planningSelectors = [
      '[data-st-print-station-slip="1"]',
      '[data-st-print-weekly-plan="1"]',
      '[data-st-print-sound-wall="1"]',
      '[data-st-print-sound-box-mat="1"]',
    ];
    planningSelectors.forEach((sel) => expect(planningGrp.querySelector(sel)).not.toBeNull());
    expect(planningGrp.querySelectorAll('button')).toHaveLength(4);

    // Verify all 6 Centers & Take-Home Practice buttons
    const centerSelectors = [
      '[data-st-print-flashcards="1"]',
      '[data-st-print-word-ring="1"]',
      '[data-st-print-bingo="1"]',
      '[data-st-print-roll-read="1"]',
      '[data-st-print-word-sort="1"]',
      '[data-st-print-ladder="1"]',
    ];
    centerSelectors.forEach((sel) => expect(centersGrp.querySelector(sel)).not.toBeNull());
    expect(centersGrp.querySelectorAll('button')).toHaveLength(6);
    expect(groups.querySelectorAll('button')).toHaveLength(10);

    // Clicking one from each group downloads cleanly
    planningGrp.querySelector('[data-st-print-sound-wall="1"]').click();
    centersGrp.querySelector('[data-st-print-ladder="1"]').click();
    expect(downloads).toHaveLength(2);
    expect(downloads[0].filename).toMatch(/^Packets-story-trail-sound-wall-poster-.*\.html$/);
    expect(downloads[1].filename).toMatch(/^Packets-story-trail-ladder-.*\.html$/);
  });
});
