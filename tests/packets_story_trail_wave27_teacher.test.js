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
    packet: { id: 'story-trail-phonics-2701', version: 'seed-2701', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
    lessonId: 'story-trail-phonics-2701',
    revision: 'seed-2701',
    lessonTitle: 'Digraphs (sh, ch, th)',
    learner: 'PrivateStudentAlpha',
    startedAt: '2026-12-28T10:00:00.000Z',
    finishedAt: '2026-12-28T10:03:00.000Z',
    durationMs: 180000,
    sessionId: 'st-wave27-1',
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

describe('Story Trail Wave 27 — Teacher 10-Second Workflows', () => {
  it('builds up to 3 zero-PII Recommended Next Steps tailored to cohort misses or independent mastery', async () => {
    expect(typeof reader.buildRecommendedNextSteps).toBe('function');
    expect(reader.buildRecommendedNextSteps([])).toEqual([]);

    const missed = await reader.read(storyTrailJson({
      learner: 'PrivateStudentAlpha',
      items: [
        { n: 1, itemId: 'p1', activity: 'blending', word: 'shell', target: 'shell', responses: ['sell'], attempts: 2, firstTry: false, correct: false, done: true, ms: 3100, supports: { hint: 1 }, scored: true },
      ],
    }), { name: 'm1.json' });
    const stepsMissed = reader.buildRecommendedNextSteps(missed.sessions);
    expect(stepsMissed).toHaveLength(3);
    expect(stepsMissed[0].id).toBe('reteach');
    expect(stepsMissed[0].title).toContain('shell');
    expect(stepsMissed[0].targetSelector).toBe('[data-st-print-reteach-lesson="1"]');
    expect(stepsMissed[1].targetSelector).toBe('[data-st-print-caregiver="1"]');
    expect(stepsMissed[2].targetSelector).toBe('[data-st-print-exec-brief="1"]');
    expect(JSON.stringify(stepsMissed)).not.toContain('PrivateStudentAlpha');

    const mastered = await reader.read(storyTrailJson({
      learner: 'PrivateStudentBeta',
      items: [
        { n: 1, itemId: 'p2', activity: 'blending', word: 'ship', target: 'ship', responses: ['ship'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1500, supports: {}, scored: true },
      ],
    }), { name: 'm2.json' });
    const stepsMastered = reader.buildRecommendedNextSteps(mastered.sessions);
    expect(stepsMastered).toHaveLength(3);
    expect(stepsMastered[0].id).toBe('rotation');
    expect(stepsMastered[0].targetSelector).toBe('[data-st-print-rotation="1"]');
    expect(JSON.stringify(stepsMastered)).not.toContain('PrivateStudentBeta');
  });

  it('renders Recommended Next Steps Today card in Results Reader with 1-click triggers honoring Wave 16 filters', async () => {
    const { doc, window, downloads } = mountResultsPage();
    const p1 = storyTrailJson({
      learner: 'CedarPrivateName',
      sessionId: 'st-ns-1',
      items: [
        { n: 1, itemId: 'i1', activity: 'blending', word: 'shell', target: 'shell', responses: ['sell'], attempts: 2, firstTry: false, correct: false, done: true, ms: 3000, supports: { hint: 1 }, scored: true },
      ],
    });
    const p2 = storyTrailJson({
      learner: 'MaplePrivateName',
      sessionId: 'st-ns-2',
      packet: { id: 'story-trail-math-2702', version: 'seed-2702', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
      lessonId: 'story-trail-math-2702',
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

    const nsCard = doc.querySelector('[data-st-next-steps-card="1"]');
    expect(nsCard).not.toBeNull();
    expect(nsCard.querySelectorAll('[data-st-next-step]')).toHaveLength(3);
    expect(nsCard.textContent).not.toContain('CedarPrivateName');
    expect(nsCard.textContent).not.toContain('MaplePrivateName');

    // Click Step 1 -> triggers Reteach Mini-Lesson download
    nsCard.querySelector('[data-st-next-step-btn="reteach"]').click();
    expect(downloads).toHaveLength(1);
    expect(downloads[0].filename).toMatch(/^Packets-story-trail-reteach-lesson-\d{4}-\d{2}-\d{2}\.html$/);

    // Filter to math (100% independent) -> Step 1 updates to rotation and honors filter
    const subjSel = doc.querySelector('[data-st-filter-subject="1"]');
    subjSel.value = 'math';
    subjSel.dispatchEvent(new window.Event('change'));

    const filteredCard = doc.querySelector('[data-st-next-steps-card="1"]');
    const rotStepBtn = filteredCard.querySelector('[data-st-next-step-btn="rotation"]');
    expect(rotStepBtn).not.toBeNull();
    rotStepBtn.click();
    expect(downloads).toHaveLength(2);
    expect(downloads[1].filename).toMatch(/^Packets-story-trail-rotation-plan-\d{4}-\d{2}-\d{2}\.html$/);
    const rotHtml = await downloads[1].blob.text();
    expect(rotHtml).toContain('8 + 5');
    expect(rotHtml).not.toContain('shell');
  });

  it('wires 4 Grade-Band Quick-Start buttons and collapsible Classroom Printables drawer in Teacher Setup', async () => {
    const { doc, downloads } = mountTeacherPage();

    const qsBar = doc.querySelector('[data-st-grade-quickstart="1"]');
    expect(qsBar).not.toBeNull();
    const k1Btn = qsBar.querySelector('[data-st-qs-band="k1-phonics"]');
    const g23Btn = qsBar.querySelector('[data-st-qs-band="g23-fluency"]');
    const g12Btn = qsBar.querySelector('[data-st-qs-band="g12-math"]');
    const g34Btn = qsBar.querySelector('[data-st-qs-band="g34-math"]');
    expect(k1Btn).not.toBeNull();
    expect(g23Btn).not.toBeNull();
    expect(g12Btn).not.toBeNull();
    expect(g34Btn).not.toBeNull();

    k1Btn.click();
    expect(k1Btn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.getElementById('st-subject').value).toBe('phonics');

    g34Btn.click();
    expect(g34Btn.getAttribute('aria-pressed')).toBe('true');
    expect(k1Btn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.getElementById('st-subject').value).toBe('math');

    // Collapsible Classroom Printables drawer wraps all 10 grouped print buttons cleanly
    const drawer = doc.querySelector('[data-st-printables-drawer="1"]');
    expect(drawer).not.toBeNull();
    expect(drawer.open).toBe(false);
    expect(drawer.querySelector('.st-printables-summary').textContent).toContain('Classroom Printables & Centers (10)');
    const printGroups = drawer.querySelector('[data-st-setup-print-groups="1"]');
    expect(printGroups).not.toBeNull();
    expect(printGroups.querySelectorAll('button')).toHaveLength(10);

    // Clicking a print button inside the drawer still triggers its download cleanly
    printGroups.querySelector('[data-st-print-sound-wall="1"]').click();
    expect(downloads).toHaveLength(1);
    expect(downloads[0].filename).toMatch(/^Packets-story-trail-sound-wall-poster-.*\.html$/);
  });
});
