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
    packet: { id: 'story-trail-phonics-1001', version: 'seed-1001', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
    lessonId: 'story-trail-phonics-1001',
    revision: 'seed-1001',
    lessonTitle: 'Digraphs (sh, ch, th)',
    learner: 'RiverFox',
    startedAt: '2026-12-30T10:00:00.000Z',
    finishedAt: '2026-12-30T10:03:00.000Z',
    durationMs: 180000,
    sessionId: 'st-wave10-1',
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

describe('Story Trail Wave 10 — Printable Student Achievement Certificates', () => {
  it('builds strict-CSP, XSS-safe, zero-PII certificates with write-in lines and CSS-styled SVG ribbon seals', async () => {
    // Learner A completes 2 trails -> should collapse into 1 certificate card with 2 trails completed
    const a1 = await reader.read(storyTrailJson({
      learner: 'PrivateChildAlpha',
      sessionId: 'st-cert-a1',
      lessonTitle: 'Digraphs & Blends <img src=x onerror=alert(1)>',
      items: [
        { n: 1, itemId: 'c1', activity: 'blending', word: 'shell', target: 'shell', responses: ['shell'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1800, supports: {}, scored: true },
        { n: 2, itemId: 'c2', activity: 'orthography', word: 'chin', target: 'chin', responses: ['chin'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1900, supports: {}, scored: true },
      ],
    }), { name: 'a1.json' });

    const a2 = await reader.read(storyTrailJson({
      learner: 'PrivateChildAlpha',
      sessionId: 'st-cert-a2',
      lessonTitle: 'Vowel Teams',
      items: [
        { n: 1, itemId: 'c3', activity: 'blending', word: 'rain', target: 'rain', responses: ['rain'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1700, supports: {}, scored: true },
      ],
    }), { name: 'a2.json' });

    const b1 = await reader.read(storyTrailJson({
      learner: 'PrivateChildBeta',
      sessionId: 'st-cert-b1',
      packet: { id: 'story-trail-math-1002', version: 'seed-1002', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
      lessonId: 'story-trail-math-1002',
      lessonTitle: 'Bridge to 10',
      items: [
        { n: 1, itemId: 'm1', activity: 'math_rehearsal', word: '8 + 5', target: '13', responses: ['12', '13'], attempts: 2, firstTry: false, correct: true, done: true, ms: 3100, supports: {}, scored: true },
        { n: 2, itemId: 'm2', activity: 'math_rehearsal', word: '6 + 4', target: '10', responses: ['10'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1800, supports: {}, scored: true },
      ],
    }), { name: 'b1.json' });

    const html = reader.buildPrintableCertificateHtml(
      [...a1.sessions, ...a2.sessions, ...b1.sessions],
      { groupLabel: 'Morning Reading Table <b>1</b>' }
    );

    expect(html).toContain("default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'");
    expect(html).toContain('name="referrer" content="no-referrer"');
    expect(html).not.toMatch(/<script\b/i);
    expect(html).not.toMatch(/<[^>]*\son[a-z]+\s*=/i);

    // Inline SVG cottage ribbon seal uses CSS classes only (zero inline style=)
    const svgs = html.match(/<svg[\s\S]*?<\/svg>/gi) || [];
    expect(svgs.length).toBe(2);
    for (const svg of svgs) {
      expect(svg).not.toMatch(/\sstyle\s*=/i);
      expect(svg).toContain('class="cert-seal"');
      expect(svg).toContain('class="cert-star"');
    }

    // 2 learners -> 2 certificate cards, zero student PII, anonymous write-in line
    expect(html).toContain('data-st-cert-card="1"');
    expect(html).toContain('data-st-cert-card="2"');
    expect(html).not.toContain('data-st-cert-card="3"');
    expect(html).toContain('Awarded to:');
    expect(html).toContain('____________________');
    expect(html).toContain('Trails completed');
    expect(html).toContain('shell, chin, rain');
    expect(html).not.toContain('PrivateChildAlpha');
    expect(html).not.toContain('PrivateChildBeta');

    // Escaped XSS payloads
    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;');
    expect(html).toContain('Morning Reading Table &lt;b&gt;1&lt;/b&gt;');

    // Empty sessions graceful fallback
    const emptyHtml = reader.buildPrintableCertificateHtml([]);
    expect(emptyHtml).toContain("script-src 'none'");
    expect(emptyHtml).toContain('No Story Trail sessions loaded yet');
  });

  it('wires Print Achievement Certificates (.html) button in Results Reader and downloads strict-CSP certificates', async () => {
    const { doc, window, downloads } = mountResultsPage();
    const payload = storyTrailJson({
      learner: 'HiddenStarling',
      sessionId: 'st-ui-cert-1',
      items: [
        { n: 1, itemId: 'p1', activity: 'blending', word: 'ship', target: 'ship', responses: ['ship'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1800, supports: {}, scored: true },
      ],
    });
    const enc = new TextEncoder();
    const fileInput = doc.getElementById('files');
    Object.defineProperty(fileInput, 'files', {
      value: [{ name: 'starling.json', size: payload.length, _bytes: enc.encode(payload) }],
      configurable: true,
    });
    fileInput.dispatchEvent(new window.Event('change'));
    await new Promise((r) => setTimeout(r, 120));
    const showBtn = doc.getElementById('show-results');
    if (showBtn && !showBtn.hidden) showBtn.click();
    await new Promise((r) => setTimeout(r, 40));

    const certBtn = doc.querySelector('[data-st-print-certificates="1"]');
    expect(certBtn).not.toBeNull();
    expect(certBtn.textContent).toContain('Print Achievement Certificates (.html)');

    certBtn.click();
    expect(downloads).toHaveLength(1);
    expect(downloads[0].filename).toMatch(/^Packets-story-trail-certificates-.*\.html$/);
    const certHtml = await downloads[0].blob.text();
    expect(certHtml).toContain("script-src 'none'");
    expect(certHtml).toContain('Certificate of Trail Achievement');
    expect(certHtml).toContain('Awarded to:');
    expect(certHtml).not.toContain('HiddenStarling');
  });
});
