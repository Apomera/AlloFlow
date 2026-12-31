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
    packet: { id: 'story-trail-phonics-901', version: 'seed-901', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
    lessonId: 'story-trail-phonics-901',
    revision: 'seed-901',
    lessonTitle: 'Digraphs (sh, ch, th)',
    learner: 'RiverFox',
    startedAt: '2026-12-30T10:00:00.000Z',
    finishedAt: '2026-12-30T10:03:00.000Z',
    durationMs: 180000,
    sessionId: 'st-wave9-1',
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

describe('Story Trail Wave 9 — Printable Group Rotation Sheet', () => {
  it('builds a strict-CSP, XSS-safe, zero-PII 1-page printable rotation sheet with UDL settings and 5-minute scripts', async () => {
    const rFound = await reader.read(storyTrailJson({
      learner: 'PrivateStudentFound',
      sessionId: 'st-rot-1',
      items: [
        { n: 1, itemId: 'f1', activity: 'blending', word: '<script>evil()</script>', target: 'x', responses: ['y'], attempts: 2, firstTry: false, correct: false, done: true, ms: 4000, supports: {}, scored: true },
        { n: 2, itemId: 'f2', activity: 'orthography', word: 'thin', target: 'thin', responses: ['fin'], attempts: 2, firstTry: false, correct: false, done: true, ms: 3800, supports: { hint: 1 }, scored: true },
      ],
    }), { name: 'found.json' });

    const rPrac = await reader.read(storyTrailJson({
      learner: 'PrivateStudentPrac',
      sessionId: 'st-rot-2',
      items: [
        { n: 1, itemId: 'p1', activity: 'blending', word: 'chop', target: 'chop', responses: ['shop', 'chop'], attempts: 2, firstTry: false, correct: true, done: true, ms: 3100, supports: { hint: 1 }, scored: true },
        { n: 2, itemId: 'p2', activity: 'blending', word: 'chat', target: 'chat', responses: ['chat'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1800, supports: {}, scored: true },
        { n: 3, itemId: 'p3', activity: 'blending', word: 'shop', target: 'shop', responses: ['shop'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1700, supports: {}, scored: true },
        { n: 4, itemId: 'p4', activity: 'orthography', word: 'ship', target: 'ship', responses: ['ship'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1900, supports: {}, scored: true },
      ],
    }), { name: 'prac.json' });

    const rStretch = await reader.read(storyTrailJson({
      learner: 'PrivateStudentStretch',
      sessionId: 'st-rot-3',
      items: [
        { n: 1, itemId: 's1', activity: 'blending', word: 'chat', target: 'chat', responses: ['chat'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1500, supports: {}, scored: true },
        { n: 2, itemId: 's2', activity: 'orthography', word: 'ship', target: 'ship', responses: ['ship'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1600, supports: {}, scored: true },
      ],
    }), { name: 'stretch.json' });

    const html = reader.buildPrintableRotationPlanHtml([...rFound.sessions, ...rPrac.sessions, ...rStretch.sessions]);
    expect(html).toContain("default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'");
    expect(html).toContain('name="referrer" content="no-referrer"');
    expect(html).not.toMatch(/<script\b/i);
    expect(html).not.toMatch(/<[^>]*\son[a-z]+\s*=/i);
    // Escaped XSS & zero PII
    expect(html).toContain('&lt;script&gt;evil()&lt;/script&gt;');
    expect(html).not.toContain('PrivateStudentFound');
    expect(html).not.toContain('PrivateStudentPrac');
    expect(html).not.toContain('PrivateStudentStretch');
    // All 3 groups + UDL settings + 5-Minute Coaching Scripts
    expect(html).toContain('data-st-rotation-group="foundations"');
    expect(html).toContain('data-st-rotation-group="practice"');
    expect(html).toContain('data-st-rotation-group="stretch"');
    expect(html).toContain('0.8× pace');
    expect(html).toContain('Kokoro voice');
    expect(html).toContain('Classic multiple-choice');
    expect(html).toContain('Bridge → Lighthouse');
    expect(html).toContain('5-Minute Teacher-Table Coaching Script');

    // Empty sessions fallback stays valid strict-CSP HTML
    const emptyHtml = reader.buildPrintableRotationPlanHtml([]);
    expect(emptyHtml).toContain("script-src 'none'");
    expect(emptyHtml).toContain('No Story Trail small groups loaded yet');
  });

  it('wires Print Group Rotation Sheet (.html) button inside Small-Group Skill Clustering card in Results Reader', async () => {
    const { doc, window, downloads } = mountResultsPage();
    const p1 = storyTrailJson({
      learner: 'CedarOwl',
      sessionId: 'st-ui-rot-1',
      items: [
        { n: 1, itemId: 'r1', activity: 'blending', word: 'shell', target: 'shell', responses: ['sell'], attempts: 2, firstTry: false, correct: false, done: true, ms: 4200, supports: {}, scored: true },
        { n: 2, itemId: 'r2', activity: 'orthography', word: 'chin', target: 'chin', responses: ['chin'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1900, supports: {}, scored: true },
      ],
    });
    const p2 = storyTrailJson({
      learner: 'MapleFox',
      sessionId: 'st-ui-rot-2',
      items: [
        { n: 1, itemId: 'r3', activity: 'blending', word: 'shell', target: 'shell', responses: ['shell'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1600, supports: {}, scored: true },
        { n: 2, itemId: 'r4', activity: 'orthography', word: 'chin', target: 'chin', responses: ['chin'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1700, supports: {}, scored: true },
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

    const groupCard = doc.querySelector('[data-st-skill-groups="1"]');
    expect(groupCard).not.toBeNull();
    expect(groupCard.hidden).toBe(false);
    const rotBtn = groupCard.querySelector('[data-st-print-rotation="1"]');
    expect(rotBtn).not.toBeNull();
    expect(rotBtn.textContent).toContain('Print Group Rotation Sheet (.html)');

    rotBtn.click();
    expect(downloads).toHaveLength(1);
    expect(downloads[0].filename).toMatch(/^Packets-story-trail-rotation-plan-.*\.html$/);
    const rotHtml = await downloads[0].blob.text();
    expect(rotHtml).toContain("script-src 'none'");
    expect(rotHtml).toContain('Story Trail Small-Group Rotation Sheet');
    expect(rotHtml).not.toContain('CedarOwl');
    expect(rotHtml).not.toContain('MapleFox');
  });
});
