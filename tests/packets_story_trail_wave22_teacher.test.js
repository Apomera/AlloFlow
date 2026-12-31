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
    packet: { id: 'story-trail-phonics-2201', version: 'seed-2201', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
    lessonId: 'story-trail-phonics-2201',
    revision: 'seed-2201',
    lessonTitle: 'Digraphs (sh, ch, th)',
    learner: 'PrivateStudentAlpha',
    startedAt: '2026-12-20T10:00:00.000Z',
    finishedAt: '2026-12-20T10:03:00.000Z',
    durationMs: 180000,
    sessionId: 'st-wave22-1',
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

describe('Story Trail Wave 22 — Cohort RTI Sparkline Trend Wall & Pocket-Chart Word Sort Kit', () => {
  it('builds strict-CSP zero-PII Cohort RTI Sparkline Trend Wall with class-styled inline SVG sparklines and empty fallback', async () => {
    expect(typeof reader.buildCohortTrendSheetHtml).toBe('function');

    // Empty fallback
    const emptyHtml = reader.buildCohortTrendSheetHtml([]);
    expect(emptyHtml).toContain("default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'");
    expect(emptyHtml).toContain('data-st-trend-empty="1"');
    expect(emptyHtml).not.toMatch(/<script\b/i);

    // Learner 1: 2 chronological sessions (50% -> 100%, Stretch Transfer)
    const s1a = await reader.read(storyTrailJson({
      learner: 'PrivateStudentAlpha',
      sessionId: 'st-tw-1a',
      lessonTitle: 'Digraphs <img src=x onerror=alert(1)>',
      startedAt: '2026-12-20T10:00:00.000Z',
      finishedAt: '2026-12-20T10:03:00.000Z',
      items: [
        { n: 1, itemId: 'p1', activity: 'blending', word: 'ship', target: 'ship', responses: ['ship'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1500, supports: {}, scored: true },
        { n: 2, itemId: 'p2', activity: 'blending', word: 'shell', target: 'shell', responses: ['sell'], attempts: 2, firstTry: false, correct: false, done: true, ms: 3100, supports: { hint: 1 }, scored: true },
      ],
    }), { name: 'tw1a.json' });
    const s1b = await reader.read(storyTrailJson({
      learner: 'PrivateStudentAlpha',
      sessionId: 'st-tw-1b',
      lessonTitle: 'Digraphs <img src=x onerror=alert(1)>',
      startedAt: '2026-12-28T10:00:00.000Z',
      finishedAt: '2026-12-28T10:03:00.000Z',
      items: [
        { n: 1, itemId: 'p1', activity: 'blending', word: 'ship', target: 'ship', responses: ['ship'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1400, supports: {}, scored: true },
        { n: 2, itemId: 'p2', activity: 'blending', word: 'shell', target: 'shell', responses: ['shell'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1500, supports: {}, scored: true },
      ],
    }), { name: 'tw1b.json' });

    // Learner 2: 1 session (0%, Foundations Reteach)
    const s2 = await reader.read(storyTrailJson({
      learner: 'PrivateStudentBeta',
      sessionId: 'st-tw-2a',
      items: [
        { n: 1, itemId: 'p3', activity: 'blending', word: 'thin', target: 'thin', responses: ['tin'], attempts: 2, firstTry: false, correct: false, done: true, ms: 3000, supports: { hint: 1 }, scored: true },
      ],
    }), { name: 'tw2a.json' });

    const html = reader.buildCohortTrendSheetHtml([...s1b.sessions, ...s1a.sessions, ...s2.sessions]);
    expect(html).toContain("default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'");
    expect(html).toContain('name="referrer" content="no-referrer"');
    expect(html).not.toMatch(/<script\b/i);
    expect(html).not.toMatch(/<[^>]*\son[a-z]+\s*=/i);
    expect(html).not.toMatch(/<(?:svg|line|polyline|circle|path|rect)[^>]*\sstyle=/i);
    expect(html).not.toContain('PrivateStudentAlpha');
    expect(html).not.toContain('PrivateStudentBeta');
    expect(html).toContain('Digraphs &lt;img src=x onerror=alert(1)&gt;');

    const tDom = new JSDOM(html);
    const tDoc = tDom.window.document;
    const cards = tDoc.querySelectorAll('[data-st-trend-card]');
    expect(cards).toHaveLength(2);
    expect(cards[0].textContent).toContain('Learner 1');
    expect(cards[0].textContent).toContain('50% → 100% (+50 pts)');
    expect(cards[0].textContent).toContain('Stretch Transfer');
    expect(cards[0].querySelectorAll('svg.spark-svg polyline.spark-line')).toHaveLength(1);
    expect(cards[0].querySelectorAll('svg.spark-svg circle.spark-dot')).toHaveLength(2);
    expect(cards[1].textContent).toContain('Learner 2');
    expect(cards[1].textContent).toContain('Foundations Reteach');
    expect(cards[1].querySelectorAll('svg.spark-svg circle.spark-dot')).toHaveLength(1);
  });

  it('wires Print Trend Wall (.html) in Results Reader and honors active Wave 16 filters', async () => {
    const { doc, window, downloads } = mountResultsPage();
    const p1 = storyTrailJson({
      learner: 'CedarPrivateName',
      sessionId: 'st-ui-tw-1',
      items: [
        { n: 1, itemId: 'i1', activity: 'blending', word: 'shell', target: 'shell', responses: ['sell'], attempts: 2, firstTry: false, correct: false, done: true, ms: 3000, supports: { hint: 1 }, scored: true },
      ],
    });
    const p2 = storyTrailJson({
      learner: 'MaplePrivateName',
      sessionId: 'st-ui-tw-2',
      packet: { id: 'story-trail-math-2204', version: 'seed-2204', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
      lessonId: 'story-trail-math-2204',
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

    // Filter to math only -> Trend Wall shows ONLY 1 learner card
    const subjSel = doc.querySelector('[data-st-filter-subject="1"]');
    subjSel.value = 'math';
    subjSel.dispatchEvent(new window.Event('change'));

    const twBtn = doc.querySelector('[data-st-print-trend-wall="1"]');
    expect(twBtn).not.toBeNull();
    expect(twBtn.textContent).toContain('Print Trend Wall (.html)');
    twBtn.click();

    expect(downloads).toHaveLength(1);
    expect(downloads[0].filename).toMatch(/^Packets-story-trail-trend-wall-\d{4}-\d{2}-\d{2}\.html$/);
    const html = await downloads[0].blob.text();
    const tDom = new JSDOM(html);
    expect(tDom.window.document.querySelectorAll('[data-st-trend-card]')).toHaveLength(1);
    expect(html).not.toMatch(/<(?:svg|line|polyline|circle)[^>]*\sstyle=/i);
    expect(html).not.toContain('CedarPrivateName');
    expect(html).not.toContain('MaplePrivateName');
  });

  it('wires Print Word Sort Cards (.html) in Teacher Setup for phonics and math pocket-chart modes with XSS/PII safety', async () => {
    const { doc, window, downloads } = mountTeacherPage();
    expect(typeof window.__stBuildPrintableWordSortCardsHtml).toBe('function');

    doc.getElementById('st-title').value = 'Sort Kit <img src=x onerror=alert(1)>';
    doc.getElementById('st-learner').value = 'PrivateCodeName22';
    doc.getElementById('st-words').value = 'sunset, rabbit, ship, thin';

    const sortBtn = doc.querySelector('[data-st-print-word-sort="1"]');
    expect(sortBtn).not.toBeNull();
    expect(sortBtn.textContent).toContain('Print Word Sort Cards (.html)');
    sortBtn.click();

    expect(downloads).toHaveLength(1);
    expect(downloads[0].filename).toMatch(/^Packets-story-trail-word-sort-.*-\d{4}-\d{2}-\d{2}\.html$/);
    const phHtml = await downloads[0].blob.text();

    // Strict CSP, offline, zero script / event / inline SVG style / zero PII
    expect(phHtml).toContain("default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'");
    expect(phHtml).toContain('name="referrer" content="no-referrer"');
    expect(phHtml).not.toMatch(/<script\b/i);
    expect(phHtml).not.toMatch(/<[^>]*\son[a-z]+\s*=/i);
    expect(phHtml).not.toMatch(/<svg[^>]*\sstyle=/i);
    expect(phHtml).toContain('Sort Kit &lt;img src=x onerror=alert(1)&gt;');
    expect(phHtml).not.toContain('PrivateCodeName22');

    const pDom = new JSDOM(phHtml);
    const pDoc = pDom.window.document;
    expect(pDoc.querySelector('[data-st-sort-header="A"]').textContent).toContain('1 Syllable');
    expect(pDoc.querySelector('[data-st-sort-header="B"]').textContent).toContain('2+ Syllables');
    const cards = pDoc.querySelectorAll('[data-st-sort-card]');
    expect(cards).toHaveLength(4);
    expect(cards[0].textContent).toContain('sunset');
    expect(cards[3].textContent).toContain('thin');

    // Math mode check
    const mathHtml = window.__stBuildPrintableWordSortCardsHtml({
      subject: 'math',
      title: 'Fact Sort',
      words: '8 + 5, 13 - 6, 4 * 3',
    });
    expect(mathHtml).not.toMatch(/<script\b/i);
    const mDom = new JSDOM(mathHtml);
    const mDoc = mDom.window.document;
    expect(mDoc.querySelector('[data-st-sort-header="A"]').textContent).toContain('Add / Multiply');
    expect(mDoc.querySelector('[data-st-sort-header="B"]').textContent).toContain('Subtract / Divide');
    expect(mDoc.querySelectorAll('[data-st-sort-card]')).toHaveLength(3);
  });
});
