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
    packet: { id: 'story-trail-phonics-1201', version: 'seed-1201', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
    lessonId: 'story-trail-phonics-1201',
    revision: 'seed-1201',
    lessonTitle: 'Digraphs (sh, ch, th)',
    learner: 'RiverFox',
    startedAt: '2026-12-30T10:00:00.000Z',
    finishedAt: '2026-12-30T10:03:00.000Z',
    durationMs: 180000,
    sessionId: 'st-wave12-1',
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

describe('Story Trail Wave 12 — Printable Caregiver Home-Link Note & Teacher Setup Station Launch Slip', () => {
  it('builds strict-CSP, XSS-safe, zero-PII caregiver notes in English and Spanish/English bilingual framing', async () => {
    const res = await reader.read(storyTrailJson({
      learner: 'PrivateStudentOne',
      sessionId: 'st-cg-1',
      items: [
        { n: 1, itemId: 'g1', activity: 'blending', word: 'shell', target: 'shell', responses: ['shell'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1800, supports: {}, scored: true },
        { n: 2, itemId: 'g2', activity: 'orthography', word: '<img src=x onerror=alert(1)>', target: 'x', responses: ['y'], attempts: 2, firstTry: false, correct: false, done: true, ms: 3400, supports: {}, scored: true },
      ],
    }), { name: 'cg.json' });

    const enHtml = reader.buildPrintableCaregiverNoteHtml(res.sessions);
    expect(enHtml).toContain("default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'");
    expect(enHtml).toContain('name="referrer" content="no-referrer"');
    expect(enHtml).not.toMatch(/<script\b/i);
    expect(enHtml).not.toMatch(/<[^>]*\son[a-z]+\s*=/i);
    const svgMatch = enHtml.match(/<svg[\s\S]*?<\/svg>/i);
    expect(svgMatch).not.toBeNull();
    expect(svgMatch[0]).not.toMatch(/\sstyle\s*=/i);
    expect(enHtml).toContain('Dear Family of ____________________,');
    expect(enHtml).toContain('3-Minute Kitchen-Table Practice Tip');
    expect(enHtml).toContain('shell');
    expect(enHtml).toContain('&lt;img src=x onerror=alert(1)&gt;');
    expect(enHtml).not.toContain('PrivateStudentOne');

    // Bilingual Spanish/English framing
    const esHtml = reader.buildPrintableCaregiverNoteHtml(res.sessions, { lang: 'es' });
    expect(esHtml).toContain('<html lang="es">');
    expect(esHtml).toContain('Estimada familia de ____________________ / Dear Family of ____________________,');
    expect(esHtml).toContain('Nota para el hogar');
    expect(esHtml).toContain('En español:');
    expect(esHtml).not.toContain('PrivateStudentOne');

    // Empty sessions fallback
    const emptyHtml = reader.buildPrintableCaregiverNoteHtml([]);
    expect(emptyHtml).toContain("script-src 'none'");
    expect(emptyHtml).toContain('No Story Trail sessions loaded yet');
  });

  it('wires Print Caregiver Note (.html) button in Results Reader and honors Spanish report language', async () => {
    const { doc, window, downloads } = mountResultsPage();
    const payload = storyTrailJson({
      learner: 'QuietRobin',
      sessionId: 'st-ui-cg-1',
      items: [
        { n: 1, itemId: 'p1', activity: 'blending', word: 'chin', target: 'chin', responses: ['chin'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1700, supports: {}, scored: true },
      ],
    });
    const enc = new TextEncoder();
    const fileInput = doc.getElementById('files');
    Object.defineProperty(fileInput, 'files', {
      value: [{ name: 'robin.json', size: payload.length, _bytes: enc.encode(payload) }],
      configurable: true,
    });
    fileInput.dispatchEvent(new window.Event('change'));
    await new Promise((r) => setTimeout(r, 120));
    const showBtn = doc.getElementById('show-results');
    if (showBtn && !showBtn.hidden) showBtn.click();
    await new Promise((r) => setTimeout(r, 40));

    const langSelect = doc.getElementById('f-report-lang');
    if (langSelect) langSelect.value = 'es';

    const cgBtn = doc.querySelector('[data-st-print-caregiver="1"]');
    expect(cgBtn).not.toBeNull();
    expect(cgBtn.textContent).toContain('Print Caregiver Note (.html)');
    cgBtn.click();
    expect(downloads).toHaveLength(1);
    expect(downloads[0].filename).toMatch(/^Packets-story-trail-caregiver-note-.*\.html$/);
    const cgHtml = await downloads[0].blob.text();
    expect(cgHtml).toContain("script-src 'none'");
    expect(cgHtml).toContain('Estimada familia de');
    expect(cgHtml).not.toContain('QuietRobin');
  });

  it('wires Print Station Slip (.html) in Teacher Setup and generates a strict-CSP, zero-PII 1-page desk card', async () => {
    const { doc, window, downloads } = mountTeacherPage();
    doc.getElementById('st-title').value = 'Morning Digraphs <script>x()</script>';
    doc.getElementById('st-learner').value = 'PrivateCodeName99';
    // Toggle Calm paper & Vowel tint via quick-preview bar so they show as UDL pills
    doc.querySelector('[data-st-accom-toggle="calm"]').click();
    doc.querySelector('[data-st-accom-toggle="vowelTint"]').click();

    const slipBtn = doc.querySelector('[data-st-print-station-slip="1"]');
    expect(slipBtn).not.toBeNull();
    expect(slipBtn.textContent).toContain('Print Station Slip (.html)');
    slipBtn.click();

    expect(downloads).toHaveLength(1);
    expect(downloads[0].filename).toMatch(/^Packets-story-trail-station-slip-.*\.html$/);
    const slipHtml = await downloads[0].blob.text();
    expect(slipHtml).toContain("default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'");
    expect(slipHtml).toContain('name="referrer" content="no-referrer"');
    expect(slipHtml).not.toMatch(/<script\b/i);
    expect(slipHtml).not.toMatch(/<[^>]*\son[a-z]+\s*=/i);
    expect(slipHtml).toContain('Morning Digraphs &lt;script&gt;x()&lt;/script&gt;');
    expect(slipHtml).toContain('Calm paper');
    expect(slipHtml).toContain('Vowel tint');
    expect(slipHtml).toContain('3-Stop Trail Preview');
    expect(slipHtml).toContain('3 Kid-Friendly Launch Steps');
    expect(slipHtml).toContain('Pip the Robin');
    expect(slipHtml).not.toContain('PrivateCodeName99');
  });
});
